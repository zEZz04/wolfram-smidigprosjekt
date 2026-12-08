import { useEffect, useState } from "react";
// Feilmeldingen og lasteteksten deles med Treff, match-stolpen og grunnene med MatchKort
import "./Treff.css";
import "../components/MatchKort/MatchKort.css";
import "./Bolig.css";
import Header from "../components/Header/Header.jsx";
import Galleri from "../components/Galleri/Galleri.jsx";
import Beliggenhet from "../components/Beliggenhet/Beliggenhet.jsx";
import Lanekalkulator from "../components/Lanekalkulator/Lanekalkulator.jsx";
import { Hake, Hjerte, Kryss, Skjold } from "../components/landing/Ikoner.jsx";
import { galleriFor } from "../boligbilder.js";
import { apneChat } from "../chat.js";
import { byttFavoritt, useFavoritter } from "../favoritter.js";
import { gaaTil, Lenke } from "../navigasjon.jsx";
import { hentSvar, kroner, solTider } from "../svar.js";
import { MIN_EGENKAPITAL, manedskostnad } from "../lan.js";

// Skjerm 4 i README: én bolig. Adressen er /bolig/<enhetsnummer>, for eksempel /bolig/L0302.
// Totalpris står øverst, sol vises med faste tidspunkter, og veien til megler er alltid synlig.
export default function Bolig({ enhet }) {
    const [svar] = useState(hentSvar);
    const [bolig, setBolig] = useState(null);
    const [treff, setTreff] = useState(null);
    const [status, setStatus] = useState("laster");
    const [forsok, setForsok] = useState(0);
    const favoritter = useFavoritter();

    useEffect(() => {
        const avbryt = new AbortController();
        const hent = (url, valg = {}) =>
            fetch(url, { ...valg, signal: avbryt.signal }).then((r) => {
                if (!r.ok) throw new Error(`Status ${r.status}`);
                return r.json();
            });

        setStatus("laster");
        const alle = hent("/api/boliger");
        // Har kjøperen svart på de tre spørsmålene, viser vi også hvor godt boligen passer
        const sok = svar
            ? hent("/api/sok", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ budsjett: svar.budsjett, soverom: svar.soverom, viktigst: svar.viktigst }),
              }).catch((e) => {
                  if (e.name === "AbortError") throw e;
                  return [];
              })
            : Promise.resolve([]);

        Promise.all([alle, sok])
            .then(([b, t]) => {
                const funnet = b.find((x) => x.enhetsnummer.toLowerCase() === enhet.toLowerCase());
                setBolig(funnet ?? null);
                setTreff(t.find((x) => x.bolig.enhetsnummer === funnet?.enhetsnummer) ?? null);
                setStatus(funnet ? "klar" : "finnes-ikke");
            })
            .catch((e) => e.name !== "AbortError" && setStatus("feil"));
        return () => avbryt.abort();
    }, [enhet, svar, forsok]);

    // Tilbake til siden kjøperen kom fra, eller til treffene hvis de kom rett hit
    function tilbake() {
        if (window.history.state && window.history.length > 1) window.history.back();
        else gaaTil(svar ? "/treff" : "/");
    }

    return (
        <>
            <Header alltidBakgrunn />
            <main className="bolig">
                <div className="beholder">
                    <button type="button" className="knapp knapp--lenke bolig__tilbake" onClick={tilbake}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M19 12H5M11 6l-6 6 6 6" />
                        </svg>
                        Tilbake
                    </button>

                    {status === "laster" && (
                        <p className="laster" aria-live="polite">
                            Henter boligen ...
                        </p>
                    )}

                    {status === "feil" && (
                        <div className="treff__feil" role="alert">
                            <p>Vi fikk ikke hentet boligen akkurat nå.</p>
                            <button type="button" className="knapp knapp--sekundar" onClick={() => setForsok((f) => f + 1)}>
                                Prøv igjen
                            </button>
                        </div>
                    )}

                    {status === "finnes-ikke" && (
                        <div className="bolig__ukjent">
                            <h1 className="bolig__tittel">Vi fant ikke bolig {enhet}</h1>
                            <p>Sjekk enhetsnummeret, eller se alle boligene som passer deg.</p>
                            <Lenke className="knapp knapp--primar" til={svar ? "/treff" : "/sporsmal"}>
                                {svar ? "Se boligene som passer deg" : "Start med tre spørsmål"}
                            </Lenke>
                        </div>
                    )}

                    {status === "klar" && bolig && (
                        <Innhold bolig={bolig} treff={treff} lagret={favoritter.includes(bolig.enhetsnummer)} />
                    )}
                </div>
            </main>
        </>
    );
}

function Innhold({ bolig, treff, lagret }) {
    const totalpris = bolig.pris + bolig.omkostninger;
    const soverom = Math.max(bolig.rom - 1, 1);
    const navn = bolig.boligtype === "Leilighet" ? `Leilighet ${bolig.enhetsnummer}` : `${bolig.boligtype} ${bolig.enhetsnummer}`;
    const m2 = String(bolig.m2).replace(".", ",");
    const kanKjopes = bolig.status === "Ledig";
    // Månedskostnad med 10 % egenkapital, 25 år og standard rente. Kjøperen kan regne videre i kalkulatoren.
    const perMaaned = manedskostnad({
        totalpris,
        felleskostnader: bolig.felleskostnader,
        egenkapital: totalpris * MIN_EGENKAPITAL,
    }).totalt;

    const fakta = [
        ["Boligtype", bolig.boligtype],
        ["Rom", `${bolig.rom} rom, ${soverom} soverom`],
        ["Areal", `${m2} m²`],
        ...(bolig.boligtype === "Leilighet" ? [["Etasje", `${bolig.etasje}. etasje`]] : []),
        ["Felleskostnader", `${kroner(bolig.felleskostnader)} per måned`],
        ["Status", bolig.status],
    ];

    return (
        <div className="bolig__oppsett">
            <div className="bolig__venstre">
                <Galleri bolig={bolig} bilder={galleriFor(bolig)} />

                <section className="bolig__seksjon">
                    <h2>Fakta</h2>
                    <dl className="bolig__fakta">
                        {fakta.map(([n, v]) => (
                            <div key={n}>
                                <dt>{n}</dt>
                                <dd>{v}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                {bolig.status !== "Solgt" && <Lanekalkulator totalpris={totalpris} felleskostnader={bolig.felleskostnader} />}

                <section className="bolig__seksjon">
                    <h2>Sol og utsikt</h2>
                    <p className="bolig__forklaring">Sol fra {bolig.sol.toLowerCase()}. Tidspunktene er regnet ut fra himmelretningen.</p>
                    <ul className="bolig__sol">
                        {solTider(bolig.sol).map((t) => (
                            <li key={t.navn} className={t.sol ? "har-sol" : ""}>
                                <span className="bolig__sol-prikk" aria-hidden="true" />
                                <strong>{t.navn}</strong>
                                <span>{t.sol ? "Sol" : "Lite sol"}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="bolig__utsikt">
                        <span className="badge badge--info">{bolig.utsikt}</span>
                    </p>
                </section>

                <Beliggenhet bolig={bolig} />

                {treff && (
                    <section className="bolig__seksjon">
                        <h2>Hvor godt passer den deg?</h2>
                        <div className="matchkort__match">
                            <div className="matchstolpe" aria-hidden="true">
                                <span style={{ width: `${treff.match}%` }} />
                            </div>
                            <span className="matchkort__prosent">{treff.match} % match</span>
                        </div>
                        <ul className="matchkort__grunner">
                            {treff.grunner.map((g) => (
                                <li key={g.tekst} className={g.oppfylt ? "er-oppfylt" : ""}>
                                    <span className="matchkort__ikon">{g.oppfylt ? <Hake /> : <Kryss />}</span>
                                    {g.tekst}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>

            <aside className="bolig__kort">
                <div className="bolig__kort-topp">
                    <h1 className="bolig__tittel">{navn}</h1>
                    {bolig.status === "Solgt" ? (
                        <span className="badge badge--solgt">Solgt</span>
                    ) : bolig.status === "Reservert" ? (
                        <span className="badge badge--reservert">Reservert</span>
                    ) : (
                        treff?.passer && <span className="badge badge--match">Passer deg</span>
                    )}
                </div>
                <p className="bolig__fakta-kort">
                    {soverom} soverom, {m2} m²{bolig.boligtype === "Leilighet" ? `, ${bolig.etasje}. etasje` : ""}
                </p>

                <p className="bolig__pris">
                    {kroner(totalpris)}
                    <span>totalpris med omkostninger</span>
                </p>
                <dl className="bolig__prisdeler">
                    <div>
                        <dt>Pris</dt>
                        <dd>{kroner(bolig.pris)}</dd>
                    </div>
                    <div>
                        <dt>Omkostninger</dt>
                        <dd>{kroner(bolig.omkostninger)}</dd>
                    </div>
                    <div>
                        <dt>Felleskostnader</dt>
                        <dd>{kroner(bolig.felleskostnader)} / mnd</dd>
                    </div>
                </dl>

                {bolig.status !== "Solgt" && (
                    <p className="bolig__maaned">
                        <strong>Om lag {kroner(perMaaned)} i måneden</strong> med 10 % egenkapital og felleskostnader.{" "}
                        <a href="#kalkulator">Regn på det selv</a>
                    </p>
                )}

                <div className="bolig__knapper">
                    <button
                        type="button"
                        className="matchkort__hjerte bolig__lagre"
                        aria-pressed={lagret}
                        onClick={() => byttFavoritt(bolig.enhetsnummer)}
                    >
                        <Hjerte />
                        {lagret ? "Lagret i favoritter" : "Lagre som favoritt"}
                    </button>
                    <button type="button" className="knapp knapp--sekundar" onClick={() => apneChat(bolig.enhetsnummer)}>
                        Spør om denne boligen
                    </button>
                    {kanKjopes && (
                        <Lenke className="knapp knapp--primar" til={`/visning?enhet=${bolig.enhetsnummer}`}>
                            Meld deg på visning
                        </Lenke>
                    )}
                    <Lenke className={`knapp ${kanKjopes ? "knapp--sekundar" : "knapp--primar"}`} til={`/megler?enhet=${bolig.enhetsnummer}`}>
                        Snakk med megler
                    </Lenke>
                </div>

                {kanKjopes ? (
                    <div className="trygghet">
                        <Skjold />
                        <p>
                            <strong>Helt uforpliktende.</strong> Å lagre boligen, spørre eller gå på visning binder deg ikke.
                            Du binder deg først når du signerer kjøpekontrakten.
                        </p>
                    </div>
                ) : (
                    <p className="bolig__ikke-ledig">
                        {bolig.status === "Solgt"
                            ? "Denne boligen er solgt og kan ikke kjøpes."
                            : "Denne boligen er holdt av for en annen kjøper. Megler kan si om den blir ledig igjen."}
                    </p>
                )}
            </aside>
        </div>
    );
}
