import { useEffect, useRef, useState } from "react";
import "./TreSporsmal.css";
import Header from "../components/Header/Header.jsx";
import Chip from "../components/Chip/Chip.jsx";
import Raadkalkulator from "../components/Raadkalkulator/Raadkalkulator.jsx";
import { Pil, Skjold } from "../components/landing/Ikoner.jsx";
import { gaaTil } from "../navigasjon.jsx";
import { BUDSJETT, MAKS_VIKTIGST, SOVEROM, VIKTIGST, hentSvar, lagreSvar } from "../svar.js";

const SPORSMAL = [
    {
        tittel: "Hva er budsjettet ditt?",
        hjelp: "Totalpris med omkostninger. Velg det som er nærmest.",
    },
    {
        tittel: "Hvor mange soverom trenger du?",
        hjelp: "Vi viser også boliger med ett soverom mer eller mindre, men lenger ned.",
    },
    {
        tittel: "Hva er viktigst for deg?",
        hjelp: `Velg opptil ${MAKS_VIKTIGST}. Du kan også hoppe over.`,
    },
];

// Skjerm 2 i README: forside og tre spørsmål (adressen /sporsmal).
// Svarene lagres i nettleseren og sendes til backend på /treff.
export default function TreSporsmal() {
    const lagret = hentSvar();
    const [steg, setSteg] = useState(0);
    const [retning, setRetning] = useState("frem");
    const [budsjett, setBudsjett] = useState(lagret ? lagret.budsjett : undefined);
    const [soverom, setSoverom] = useState(lagret?.soverom);
    const [viktigst, setViktigst] = useState(lagret?.viktigst ?? []);
    const tittelRef = useRef(null);
    const forsteVisning = useRef(true);

    // Flytt fokus til spørsmålet når man bytter steg, så skjermlesere leser det opp
    useEffect(() => {
        if (forsteVisning.current) {
            forsteVisning.current = false;
            return;
        }
        tittelRef.current?.focus();
    }, [steg]);

    const besvart = [budsjett !== undefined, soverom !== undefined, true][steg];
    const sisteSteg = steg === SPORSMAL.length - 1;

    const byttViktig = (verdi) =>
        setViktigst((v) =>
            v.includes(verdi) ? v.filter((x) => x !== verdi) : v.length < MAKS_VIKTIGST ? [...v, verdi] : v,
        );

    const gaa = (nyttSteg) => {
        setRetning(nyttSteg > steg ? "frem" : "tilbake");
        setSteg(nyttSteg);
    };

    const neste = () => {
        if (!besvart) return;
        if (!sisteSteg) {
            gaa(steg + 1);
            return;
        }
        lagreSvar({ budsjett, soverom, viktigst });
        gaaTil("/treff");
    };

    const { tittel, hjelp } = SPORSMAL[steg];

    return (
        <>
            <Header alltidBakgrunn />
            <main className="tresporsmal">
                <div className="beholder tresporsmal__beholder">
                    <div className="tresporsmal__kort">
                        <p className="eyebrow">Finn boligen som passer deg</p>

                        <div className="fremdrift">
                            <span className="fremdrift__tekst">
                                Spørsmål {steg + 1} av {SPORSMAL.length}
                            </span>
                            <div
                                className="fremdrift__linje"
                                role="progressbar"
                                aria-label="Fremdrift"
                                aria-valuemin={1}
                                aria-valuemax={SPORSMAL.length}
                                aria-valuenow={steg + 1}
                            >
                                {SPORSMAL.map((_, i) => (
                                    <span key={i} className={i <= steg ? "er-fylt" : ""} />
                                ))}
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                neste();
                            }}
                        >
                            <fieldset className={`sporsmal sporsmal--${retning}`} key={steg}>
                                <legend className="sporsmal__tittel" tabIndex={-1} ref={tittelRef}>
                                    {tittel}
                                </legend>
                                <p className="sporsmal__hjelp">{hjelp}</p>

                                <div
                                    className="sporsmal__valg"
                                    role={steg === 2 ? "group" : "radiogroup"}
                                    aria-label={tittel}
                                >
                                    {steg === 0 &&
                                        BUDSJETT.map((v, i) => (
                                            <Valg key={v.tekst} i={i}>
                                                <Chip valgt={budsjett === v.verdi} onClick={() => setBudsjett(v.verdi)}>
                                                    {v.tekst}
                                                </Chip>
                                            </Valg>
                                        ))}
                                    {steg === 1 &&
                                        SOVEROM.map((v, i) => (
                                            <Valg key={v.verdi} i={i}>
                                                <Chip valgt={soverom === v.verdi} onClick={() => setSoverom(v.verdi)}>
                                                    {v.tekst}
                                                </Chip>
                                            </Valg>
                                        ))}
                                    {steg === 2 &&
                                        VIKTIGST.map((v, i) => {
                                            const valgt = viktigst.includes(v.verdi);
                                            const fullt = !valgt && viktigst.length >= MAKS_VIKTIGST;
                                            return (
                                                <Valg key={v.verdi} i={i} dempet={fullt}>
                                                    <Chip flervalg valgt={valgt} onClick={() => byttViktig(v.verdi)}>
                                                        {v.tekst}
                                                    </Chip>
                                                </Valg>
                                            );
                                        })}
                                </div>
                                {steg === 2 && (
                                    <p className="sporsmal__teller" aria-live="polite">
                                        {viktigst.length} av {MAKS_VIKTIGST} valgt
                                    </p>
                                )}
                            </fieldset>

                            <div className="tresporsmal__knapper">
                                {steg > 0 ? (
                                    <button type="button" className="knapp knapp--lenke" onClick={() => gaa(steg - 1)}>
                                        Tilbake
                                    </button>
                                ) : (
                                    <span />
                                )}
                                <button type="submit" className="knapp knapp--primar" disabled={!besvart}>
                                    {sisteSteg
                                        ? viktigst.length
                                            ? "Vis boligene som passer"
                                            : "Hopp over og vis boligene"
                                        : "Neste"}
                                    <Pil />
                                </button>
                            </div>
                        </form>

                        {/* Utenfor skjemaet, så Enter i tallfeltene ikke sender svarene */}
                        {steg === 0 && <Raadkalkulator onVelg={setBudsjett} />}

                        <div className="trygghet tresporsmal__trygghet">
                            <Skjold />
                            <p>
                                <strong>Helt uforpliktende.</strong> Du trenger ikke logge inn, og svarene lagres bare i
                                nettleseren din. Du kan endre dem når du vil.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}

// Pakker inn hver Chip, slik at valgene kan gli inn ett etter ett uten å endre Chip-komponenten
function Valg({ i, dempet = false, children }) {
    return (
        <span className={`sporsmal__chip${dempet ? " sporsmal__chip--dempet" : ""}`} style={{ "--i": i }}>
            {children}
        </span>
    );
}
