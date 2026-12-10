import { useEffect, useState } from "react";
import "./Treff.css";
import Header from "../components/Header/Header.jsx";
import MatchKort from "../components/MatchKort/MatchKort.jsx";
import ProsjektVisning from "../components/Prosjekt3D/ProsjektVisning.jsx";
import Chip from "../components/Chip/Chip.jsx";
import { Lenke, gaaTil } from "../navigasjon.jsx";
import { BUDSJETT, SOVEROM, VIKTIGST, hentSvar, tekstFor } from "../svar.js";
import { EGENKAPITAL_VALG, STANDARD_AAR, STANDARD_RENTE, hentEgenkapitalAndel, lagreEgenkapitalAndel } from "../lan.js";

// Skjerm 3 i README: "Boliger som passer". Boligene som passer lyser opp i fasaden (Prosjekt3D).
// Valgt bolig markeres både i fasaden og i listen.
export default function Treff() {
    const [svar] = useState(hentSvar);
    const [treff, setTreff] = useState(null);
    const [feil, setFeil] = useState(false);
    const [forsok, setForsok] = useState(0);
    const [valgt, setValgt] = useState(null);
    const [egenkapital, setEgenkapital] = useState(hentEgenkapitalAndel);

    function velgEgenkapital(andel) {
        setEgenkapital(andel);
        lagreEgenkapitalAndel(andel);
    }

    useEffect(() => {
        if (!svar) {
            gaaTil("/sporsmal");
            return;
        }
        const avbryt = new AbortController();
        setFeil(false);
        fetch("/api/sok", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ budsjett: svar.budsjett, soverom: svar.soverom, viktigst: svar.viktigst }),
            signal: avbryt.signal,
        })
            .then((r) => {
                if (!r.ok) throw new Error(`Status ${r.status}`);
                return r.json();
            })
            .then(setTreff)
            .catch((e) => e.name !== "AbortError" && setFeil(true));
        return () => avbryt.abort();
    }, [svar, forsok]);

    if (!svar) return null;

    const passer = treff?.filter((t) => t.passer) ?? [];
    const andre = treff?.filter((t) => !t.passer) ?? [];
    const fremhev = passer.map((t) => t.bolig.enhetsnummer);
    const valgtBolig = treff?.find((t) => t.bolig.enhetsnummer === valgt)?.bolig ?? null;

    // Fra fasaden til kortet i listen
    function visIListen(enhet) {
        setValgt(enhet);
        requestAnimationFrame(() => document.getElementById(`kort-${enhet}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    }

    // Fra kortet til fasaden
    function visIFasaden(enhet) {
        setValgt(enhet);
        document.getElementById("fasaden")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    return (
        <>
            <Header alltidBakgrunn />
            <main className="treff">
                <div className="beholder">
                    <p className="eyebrow">Boliger som passer</p>
                    <h1 className="treff__tittel">
                        {treff ? `${passer.length} ledige boliger passer deg` : "Finner boligene som passer"}
                    </h1>

                    <div className="treff__svar">
                        <span className="treff__svar-tekst">Dine svar:</span>
                        <span className="badge badge--info">{tekstFor(BUDSJETT, svar.budsjett)}</span>
                        <span className="badge badge--info">{tekstFor(SOVEROM, svar.soverom)}</span>
                        {svar.viktigst.map((v) => (
                            <span className="badge badge--info" key={v}>
                                {tekstFor(VIKTIGST, v)}
                            </span>
                        ))}
                        <Lenke til="/sporsmal" className="knapp knapp--lenke">
                            Endre svarene
                        </Lenke>
                    </div>

                    {feil && (
                        <div className="treff__feil" role="alert">
                            <p>Vi fikk ikke hentet boligene akkurat nå.</p>
                            <button type="button" className="knapp knapp--sekundar" onClick={() => setForsok((f) => f + 1)}>
                                Prøv igjen
                            </button>
                        </div>
                    )}

                    {!treff && !feil && (
                        <p className="laster" aria-live="polite">
                            Henter boliger ...
                        </p>
                    )}

                    {treff && (
                        <>
                            {passer.length === 0 && (
                                <p className="treff__ingen">
                                    Ingen ledige boliger passer alle svarene dine. Under ser du de som er nærmest. Prøv gjerne
                                    å endre budsjettet eller antall soverom.
                                </p>
                            )}
                            <section className="treff__fasade" id="fasaden" aria-labelledby="fasaden-tittel">
                                <h2 className="treff__undertittel" id="fasaden-tittel">
                                    Her ligger boligene som passer
                                </h2>
                                <ProsjektVisning bolig={valgtBolig} fremhev={fremhev} onVelg={visIListen} />
                            </section>

                            <div className="treff__maaned">
                                <span className="treff__maaned-tittel" id="egenkapital-tittel">
                                    Vis pris per måned med egenkapital
                                </span>
                                <div className="treff__maaned-valg" role="radiogroup" aria-labelledby="egenkapital-tittel">
                                    {EGENKAPITAL_VALG.map((p) => (
                                        <Chip key={p} valgt={egenkapital === p} onClick={() => velgEgenkapital(p)}>
                                            {p} %
                                        </Chip>
                                    ))}
                                </div>
                                <span className="treff__maaned-merknad">
                                    {STANDARD_AAR} år og {String(STANDARD_RENTE).replace(".", ",")} % rente. Et anslag, ikke et lånetilbud.
                                </span>
                            </div>

                            <ul className="treff__liste">
                                {passer.map((t, i) => (
                                    <MatchKort
                                        key={t.bolig.id}
                                        treff={t}
                                        i={i}
                                        valgt={valgt === t.bolig.enhetsnummer}
                                        onVis={visIFasaden}
                                        egenkapitalAndel={egenkapital}
                                    />
                                ))}
                            </ul>

                            {andre.length > 0 && (
                                <>
                                    <h2 className="treff__undertittel">Andre boliger i prosjektet</h2>
                                    <p className="treff__forklaring">
                                        Disse passer ikke alt du svarte, eller er reservert av en annen kjøper.
                                    </p>
                                    <ul className="treff__liste">
                                        {andre.map((t, i) => (
                                            <MatchKort
                                                key={t.bolig.id}
                                                treff={t}
                                                i={Math.min(i, 8)}
                                                valgt={valgt === t.bolig.enhetsnummer}
                                                onVis={visIFasaden}
                                                egenkapitalAndel={egenkapital}
                                            />
                                        ))}
                                    </ul>
                                </>
                            )}
                        </>
                    )}
                </div>
            </main>
        </>
    );
}
