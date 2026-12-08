import { useEffect, useId, useRef, useState } from "react";
import "./LoggInn.css";
import "../components/MeglerSkjema/MeglerSkjema.css";
import Header from "../components/Header/Header.jsx";
import { Skjold } from "../components/landing/Ikoner.jsx";
import { Lenke, gaaTil } from "../navigasjon.jsx";
import { fornavn, loggInn, opprettBruker, useBruker } from "../bruker.js";

// Sidene /logg-inn og /opprett-bruker. Innlogging er alltid valgfri: alt på siden virker uten bruker.
// ?neste=/favoritter sender kjøperen tilbake dit de kom fra etterpå.

function nesteSti() {
    const neste = new URLSearchParams(window.location.search).get("neste") ?? "/";
    // Bare stier på vår egen side, aldri en annen nettside
    return neste.startsWith("/") && !neste.startsWith("//") ? neste : "/";
}

export default function LoggInn({ modus }) {
    const opprett = modus === "opprett";
    const id = useId();
    const bruker = useBruker();
    const [felt, setFelt] = useState({ navn: "", epost: "", passord: "" });
    const [visPassord, setVisPassord] = useState(false);
    const [sender, setSender] = useState(false);
    const [feil, setFeil] = useState(null);
    const feilRef = useRef(null);
    const neste = nesteSti();
    const sporring = neste === "/" ? "" : `?neste=${encodeURIComponent(neste)}`;

    const sett = (navn) => (e) => setFelt((f) => ({ ...f, [navn]: e.target.value }));

    useEffect(() => {
        if (feil) feilRef.current?.focus();
    }, [feil]);

    // Sjekker det viktigste i nettleseren, så kjøperen får svar med en gang. Backend sjekker det samme.
    function sjekk() {
        if (opprett && !felt.navn.trim()) return "Skriv navnet ditt.";
        if (!felt.epost.trim()) return "Skriv e-postadressen din.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(felt.epost.trim())) return "Sjekk at e-postadressen er riktig skrevet.";
        if (!felt.passord) return opprett ? "Velg et passord." : "Skriv passordet ditt.";
        if (opprett && felt.passord.length < 8) return "Passordet må ha minst 8 tegn.";
        return null;
    }

    async function send(e) {
        e.preventDefault();
        const problem = sjekk();
        if (problem) {
            setFeil(problem);
            return;
        }
        setFeil(null);
        setSender(true);
        try {
            if (opprett) {
                await opprettBruker({ navn: felt.navn.trim(), epost: felt.epost.trim(), passord: felt.passord });
            } else {
                await loggInn({ epost: felt.epost.trim(), passord: felt.passord });
            }
            gaaTil(neste);
        } catch (e) {
            setFeil(e.message);
            setSender(false);
        }
    }

    return (
        <>
            <Header alltidBakgrunn />
            <main className="logginn">
                <div className="beholder logginn__oppsett">
                    <div className="logginn__tekst">
                        <p className="eyebrow">{opprett ? "Opprett bruker" : "Logg inn"}</p>
                        <h1 className="logginn__tittel">{opprett ? "Lag en bruker på Boligvelgeren" : "Velkommen tilbake"}</h1>
                        <p>
                            {opprett
                                ? "Med en bruker lagres favorittene og valgene dine på kontoen din, ikke bare i denne nettleseren."
                                : "Logg inn for å finne igjen favorittene og valgene dine."}
                        </p>
                        <ul className="logginn__punkter">
                            <li>Du trenger ikke bruker for å se boligene eller snakke med megler.</li>
                            <li>Vi lagrer bare navn, e-post og passordet ditt i kryptert form.</li>
                            <li>Dette er en studentprototype. Bruk et passord du ikke bruker andre steder.</li>
                        </ul>
                    </div>

                    <div className="logginn__kort">
                        {bruker ? (
                            <div className="logginn__allerede" role="status">
                                <h2>Du er logget inn som {fornavn(bruker)}</h2>
                                <p>{bruker.epost}</p>
                                <Lenke til={neste} className="knapp knapp--primar">
                                    Fortsett
                                </Lenke>
                            </div>
                        ) : (
                            <form className="meglerskjema" onSubmit={send} noValidate>
                                {opprett && (
                                    <div className="meglerskjema__felt">
                                        <label htmlFor={`${id}-navn`}>Navn</label>
                                        <input id={`${id}-navn`} autoComplete="name" maxLength={100} value={felt.navn} onChange={sett("navn")} />
                                    </div>
                                )}

                                <div className="meglerskjema__felt">
                                    <label htmlFor={`${id}-epost`}>E-post</label>
                                    <input id={`${id}-epost`} type="email" autoComplete="email" maxLength={200} value={felt.epost} onChange={sett("epost")} />
                                </div>

                                <div className="meglerskjema__felt">
                                    <label htmlFor={`${id}-passord`}>Passord</label>
                                    <div className="logginn__passord">
                                        <input
                                            id={`${id}-passord`}
                                            type={visPassord ? "text" : "password"}
                                            autoComplete={opprett ? "new-password" : "current-password"}
                                            maxLength={72}
                                            value={felt.passord}
                                            onChange={sett("passord")}
                                            aria-describedby={opprett ? `${id}-hint` : undefined}
                                        />
                                        <button type="button" className="logginn__vis" onClick={() => setVisPassord((v) => !v)} aria-pressed={visPassord}>
                                            {visPassord ? "Skjul" : "Vis"}
                                        </button>
                                    </div>
                                    {opprett && (
                                        <p id={`${id}-hint`} className="logginn__hint">
                                            Minst 8 tegn.
                                        </p>
                                    )}
                                </div>

                                {feil && (
                                    <p ref={feilRef} tabIndex={-1} className="meglerskjema__feil" role="alert">
                                        {feil}
                                    </p>
                                )}

                                <button type="submit" className="knapp knapp--primar" disabled={sender}>
                                    {sender ? (opprett ? "Oppretter ..." : "Logger inn ...") : opprett ? "Opprett bruker" : "Logg inn"}
                                </button>

                                <p className="logginn__bytt">
                                    {opprett ? "Har du allerede en bruker? " : "Har du ikke bruker? "}
                                    <Lenke til={`${opprett ? "/logg-inn" : "/opprett-bruker"}${sporring}`}>
                                        {opprett ? "Logg inn" : "Opprett bruker"}
                                    </Lenke>
                                </p>

                                <div className="trygghet">
                                    <Skjold />
                                    <p>
                                        <strong>Helt valgfritt.</strong> Å lage en bruker binder deg ikke til noe, og du kan bruke hele
                                        siden uten.
                                    </p>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
