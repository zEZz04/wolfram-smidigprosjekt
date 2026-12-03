import { useEffect, useRef, useState } from "react";
import "./Nabolaget.css";
import Header from "../components/Header/Header.jsx";
import Chip from "../components/Chip/Chip.jsx";
import Nabolagskart from "../components/Nabolagskart/Nabolagskart.jsx";
import Nabolagskart3D from "../components/Nabolagskart/Nabolagskart3D.jsx";
import Kartbytte from "../components/Nabolagskart/Kartbytte.jsx";
import { Pil } from "../components/landing/Ikoner.jsx";
import { Lenke } from "../navigasjon.jsx";
import { useFavoritter } from "../favoritter.js";
import { adresseFor, avstandTekst, boligFraEnhet, gange, KATEGORIER, nesteAvganger, PROFILER, STEDER } from "../nabolag.js";

// Nabolagssiden (/nabolaget). Kartet er illustrert, og alle steder, avstander og rutetider er eksempeldata.
// /nabolaget?enhet=L0302 viser gangtiden fra døra til den boligen. Kjøperen kan også bytte mellom favorittene.
export default function Nabolaget() {
    const [profil, setProfil] = useState("alle");
    const [valgt, setValgt] = useState(null);
    const [tredje, setTredje] = useState(true);
    const kartRef = useRef(null);

    // Boligen fra lenken huskes som et valg selv om den ikke er lagret som favoritt
    const [fraLenke] = useState(() => boligFraEnhet(new URLSearchParams(window.location.search).get("enhet"))?.enhetsnummer ?? null);
    const [enhet, setEnhet] = useState(fraLenke);
    const favoritter = useFavoritter();
    const valg = [...new Set([fraLenke, ...favoritter].filter((e) => boligFraEnhet(e)))];
    const bolig = boligFraEnhet(enhet);

    // Holder adressen i nettleseren i takt, så siden kan deles og lastes på nytt med samme bolig
    function velgBolig(e) {
        setEnhet(e);
        window.history.replaceState(window.history.state, "", e ? `/nabolaget?enhet=${e}` : "/nabolaget");
    }

    // På mobil kan kartet dras sidelengs. Vi starter midt i kartet, der boligene ligger.
    useEffect(() => {
        const k = kartRef.current;
        if (k && k.scrollWidth > k.clientWidth) k.scrollLeft = (k.scrollWidth - k.clientWidth) * 0.45;
    }, []);
    const fremhevet = PROFILER.find((p) => p.id === profil)?.steder ?? null;

    // Viser de stedene profilen bryr seg mest om først, og så resten
    const sortert = [...STEDER].sort((a, b) => {
        const fa = fremhevet ? !fremhevet.includes(a.id) : 0;
        const fb = fremhevet ? !fremhevet.includes(b.id) : 0;
        return fa - fb || gange(a, bolig).minutter - gange(b, bolig).minutter;
    });
    const valgtSted = STEDER.find((s) => s.id === valgt) ?? null;

    return (
        <>
            <Header alltidBakgrunn />
            <main className="nabolag">
                <div className="beholder">
                    <p className="eyebrow">Nabolaget</p>
                    <h1 className="nabolag__tittel">Alt du trenger, i gangavstand</h1>
                    <p className="nabolag__ingress">
                        Trykk på et sted i kartet for å se gangveien {bolig ? `fra døra til ${bolig.enhetsnummer}` : "fra boligene"}, hvor lang tid
                        det tar å gå eller kjøre, og når bussen og toget går.
                    </p>

                    {bolig && <Fraboks bolig={bolig} />}

                    <div className="nabolag__valg">
                        <p className="nabolag__valgtittel" id="nabolag-fra">
                            Gangtid fra
                        </p>
                        <div className="nabolag__profiler" role="radiogroup" aria-labelledby="nabolag-fra">
                            <Chip valgt={!bolig} onClick={() => velgBolig(null)}>
                                Hele prosjektet
                            </Chip>
                            {valg.map((e) => (
                                <Chip key={e} valgt={enhet === e} onClick={() => velgBolig(e)}>
                                    {boligFraEnhet(e).boligtype} {e}
                                </Chip>
                            ))}
                        </div>
                        {valg.length === 0 && (
                            <p className="nabolag__hint">
                                Lagre boliger med hjertet, så kan du se gangtiden fra hver av dem her.{" "}
                                <Lenke til="/treff">Se boligene</Lenke>
                            </p>
                        )}
                    </div>

                    <p className="nabolag__valgtittel" id="nabolag-viktig">
                        Hva er viktigst for deg?
                    </p>
                    <div className="nabolag__profiler" role="radiogroup" aria-labelledby="nabolag-viktig">
                        {PROFILER.map((p) => (
                            <Chip key={p.id} valgt={profil === p.id} onClick={() => setProfil(p.id)}>
                                {p.navn}
                            </Chip>
                        ))}
                    </div>

                    <div className="nabolag__oppsett">
                        <div className="nabolag__kart" ref={kartRef}>
                            <Kartbytte tredje={tredje} onBytt={setTredje} />
                            {tredje ? (
                                <Nabolagskart3D steder={STEDER} valgt={valgt} onVelg={setValgt} fremhevet={fremhevet} bolig={bolig} />
                            ) : (
                                <Nabolagskart steder={STEDER} valgt={valgt} onVelg={setValgt} fremhevet={fremhevet} bolig={bolig} />
                            )}
                            <p className="nabolag__merknad">
                                Illustrasjon, ikke ekte kart. Steder, avstander og rutetider er eksempler.
                                <span className="nabolag__dra"> Dra i kartet for å se mer.</span>
                            </p>
                        </div>

                        <aside className="nabolag__panel" aria-live="polite">
                            {valgtSted ? (
                                <StedDetaljer key={valgtSted.id} sted={valgtSted} bolig={bolig} onTilbake={() => setValgt(null)} />
                            ) : (
                                <>
                                    <h2 className="nabolag__paneltittel">I nærheten{bolig ? ` av ${bolig.enhetsnummer}` : ""}</h2>
                                    <ul className="nabolag__liste">
                                        {sortert.map((s) => {
                                            const g = gange(s, bolig);
                                            const dempet = fremhevet && !fremhevet.includes(s.id);
                                            return (
                                                <li key={s.id} className={dempet ? "er-dempet" : ""}>
                                                    <button type="button" onClick={() => setValgt(s.id)}>
                                                        <span>
                                                            <strong>{s.navn}</strong>
                                                            <small>{KATEGORIER[s.kategori]}</small>
                                                        </span>
                                                        <span className="nabolag__tid">{g.minutter} min å gå</span>
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </>
                            )}
                        </aside>
                    </div>

                    <section className="nabolag__bilder" aria-label="Bilder fra nabolaget">
                        {[
                            ["park", "Dalparken rett nord for boligene"],
                            ["skole", "Dalen barneskole"],
                            ["stasjon", "Dalen stasjon og bussholdeplassen"],
                        ].map(([fil, tekst]) => (
                            <figure key={fil}>
                                <img src={`/bilder/nabolag/${fil}.jpg`} alt={`Illustrasjon: ${tekst.toLowerCase()}`} loading="lazy" />
                                <figcaption>
                                    <span>Illustrasjon</span>
                                    {tekst}
                                </figcaption>
                            </figure>
                        ))}
                    </section>

                    <div className="nabolag__videre">
                        <h2>Liker du nabolaget?</h2>
                        <p>Svar på tre spørsmål og se hvilke boliger som passer deg.</p>
                        <div>
                            <Lenke className="knapp knapp--primar" til="/sporsmal">
                                Start med tre spørsmål <Pil />
                            </Lenke>
                            <Lenke className="knapp knapp--sekundar" til={bolig ? `/megler?enhet=${bolig.enhetsnummer}` : "/megler"}>
                                Spør megler om området
                            </Lenke>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}

// Viser hvilken bolig gangtidene regnes fra, med vei tilbake til boligsiden
function Fraboks({ bolig }) {
    const adresse = adresseFor(bolig);
    return (
        <div className="nabolag__fra">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            <p>
                Du ser nabolaget fra <strong>{bolig.enhetsnummer}</strong>
                <span>
                    {adresse.gate}
                    {adresse.tillegg ? `, ${adresse.tillegg}` : ""}
                </span>
            </p>
            <Lenke className="knapp knapp--sekundar" til={`/bolig/${bolig.enhetsnummer}`}>
                Tilbake til {bolig.enhetsnummer}
            </Lenke>
        </div>
    );
}

function StedDetaljer({ sted, bolig, onTilbake }) {
    const g = gange(sted, bolig);
    const [naa, setNaa] = useState(() => new Date());

    // Oppdaterer «om X min» hvert halve minutt
    useEffect(() => {
        if (!sted.avganger) return;
        const t = setInterval(() => setNaa(new Date()), 30000);
        return () => clearInterval(t);
    }, [sted]);

    return (
        <div className="sted">
            <button type="button" className="knapp knapp--lenke sted__tilbake" onClick={onTilbake}>
                Alle steder
            </button>
            {sted.bilde && <img className="sted__bilde" src={sted.bilde} alt={`Illustrasjon av ${sted.navn}`} />}
            <p className="eyebrow">{KATEGORIER[sted.kategori]}</p>
            <h2 className="nabolag__paneltittel">{sted.navn}</h2>
            <p className="sted__tekst">{sted.tekst}</p>

            <dl className="sted__avstand">
                <div>
                    <dt>Gange{bolig ? ` fra ${bolig.enhetsnummer}` : ""}</dt>
                    <dd>
                        {g.minutter} min
                        <small>{avstandTekst(g.meter)}</small>
                    </dd>
                </div>
                <div>
                    <dt>Bil</dt>
                    <dd>
                        {sted.bil ? `${sted.bil} min` : "Ikke aktuelt"}
                        <small>{sted.bil ? "uten kø" : "kortere å gå"}</small>
                    </dd>
                </div>
            </dl>

            {sted.avganger && (
                <div className="avganger">
                    <h3>Neste avganger</h3>
                    <ul>
                        {sted.avganger.map((l) => {
                            const neste = nesteAvganger(l, naa);
                            return (
                                <li key={l.linje + l.mot}>
                                    <span className={`avganger__linje avganger__linje--${sted.kategori}`}>{l.linje}</span>
                                    <span className="avganger__mot">
                                        {l.mot}
                                        <small>
                                            Hvert {l.hvert}. min, {l.reisetid} min reisetid
                                        </small>
                                    </span>
                                    <span className="avganger__tider">
                                        {neste.map((n, i) => (
                                            <span key={i} className={i === 0 ? "er-forst" : ""}>
                                                {i === 0 && n.om <= 0 ? "Nå" : i === 0 && n.om <= 60 ? `${n.om} min` : n.klokke}
                                                {n.iMorgen && (i === 0 || !neste[i - 1].iMorgen) ? " i morgen" : ""}
                                            </span>
                                        ))}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}
