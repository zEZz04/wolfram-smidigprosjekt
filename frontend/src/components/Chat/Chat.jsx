import { useEffect, useRef, useState } from "react";
import "./Chat.css";
import { CHAT_HENDELSE, renTekst } from "../../chat.js";
import { Kryss, Pil } from "../landing/Ikoner.jsx";
import MeglerSkjema from "../MeglerSkjema/MeglerSkjema.jsx";
import ChatSvar from "./ChatSvar.jsx";

// «Spør om boligen» (README kapittel 10, skjerm 5). Svarene kommer fra /api/chat, som bruker Gemini.
// Chatten erstatter ikke megler: «Send til megler» ligger alltid i panelet (prinsippet «Alltid en vei til et menneske»).
// Samtalen lagres ikke, den forsvinner når siden lastes på nytt.

const FORSLAG_GENERELT = [
    "Hvilke ledige leiligheter har kveldssol?",
    "Hva er forskjellen på totalpris og pris?",
    "Binder jeg meg hvis jeg melder interesse?",
];

const forslagFor = (enhet) => [
    `Hva koster ${enhet} totalt?`,
    `Hvilken sol og utsikt har ${enhet}?`,
    `Er det parkering til ${enhet}?`,
];

export default function Chat() {
    const [apen, setApen] = useState(false);
    const [enhet, setEnhet] = useState(null);
    const [meldinger, setMeldinger] = useState([]);
    const [tekst, setTekst] = useState("");
    const [venter, setVenter] = useState(false);
    const [feil, setFeil] = useState(null);
    // «Send til megler» bytter panelet til et skjema, med det siste spørsmålet fylt inn
    const [tilMegler, setTilMegler] = useState(false);
    const listeRef = useRef(null);
    const feltRef = useRef(null);
    const knappRef = useRef(null);

    // Åpnes fra andre komponenter med apneChat(enhet)
    useEffect(() => {
        const vedApne = (e) => {
            setEnhet(e.detail?.enhet ?? null);
            setTilMegler(false);
            setApen(true);
        };
        window.addEventListener(CHAT_HENDELSE, vedApne);
        return () => window.removeEventListener(CHAT_HENDELSE, vedApne);
    }, []);

    useEffect(() => {
        if (apen) feltRef.current?.focus();
    }, [apen]);

    // Esc lukker panelet og gir fokus tilbake til knappen
    useEffect(() => {
        if (!apen) return;
        const vedTast = (e) => {
            if (e.key !== "Escape") return;
            // Esc i skjemaet går tilbake til chatten, ellers lukkes panelet
            if (tilMegler) setTilMegler(false);
            else lukk();
        };
        window.addEventListener("keydown", vedTast);
        return () => window.removeEventListener("keydown", vedTast);
    }, [apen, tilMegler]);

    useEffect(() => {
        listeRef.current?.scrollTo({ top: listeRef.current.scrollHeight, behavior: "smooth" });
    }, [meldinger, venter]);

    // På mobil dekker chatten hele skjermen, så den lukkes når kjøperen åpner en bolig.
    // På større skjermer blir den stående, så kjøperen kan fortsette samtalen.
    function vedBoliglenke() {
        if (window.matchMedia("(max-width: 560px)").matches) setApen(false);
    }

    function lukk() {
        setApen(false);
        knappRef.current?.focus();
    }

    async function send(melding) {
        const sporsmal = melding.trim();
        if (!sporsmal || venter) return;
        const historikk = meldinger.map(({ rolle, tekst }) => ({ rolle, tekst }));
        setMeldinger((m) => [...m, { rolle: "bruker", tekst: sporsmal }]);
        setTekst("");
        setFeil(null);
        setVenter(true);
        try {
            const svar = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ melding: sporsmal, historikk, enhet }),
            });
            const data = await svar.json().catch(() => ({}));
            if (!svar.ok) throw new Error(data.feil || "Chatten svarer ikke akkurat nå. Prøv igjen, eller send spørsmålet til megler.");
            setMeldinger((m) => [...m, { rolle: "bot", tekst: renTekst(data.svar) }]);
        } catch (e) {
            setFeil(e.message);
        } finally {
            setVenter(false);
            feltRef.current?.focus();
        }
    }

    const forslag = enhet ? forslagFor(enhet) : FORSLAG_GENERELT;
    const sisteSporsmal = [...meldinger].reverse().find((m) => m.rolle === "bruker")?.tekst ?? "";

    return (
        <>
            <button
                ref={knappRef}
                type="button"
                className={`chat__apne${apen ? " er-skjult" : ""}`}
                onClick={() => setApen(true)}
                aria-expanded={apen}
                aria-controls="chat-panel"
            >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
                </svg>
                Spør om boligene
            </button>

            {apen && (
                <section id="chat-panel" className="chat" role="dialog" aria-label="Spør om boligene">
                    <header className="chat__topp">
                        <div>
                            <h2 className="chat__tittel">{tilMegler ? "Send til megler" : `Spør om ${enhet ?? "boligene"}`}</h2>
                            <p className="chat__undertittel">{tilMegler ? "Et menneske svarer deg" : "Svar fra boligdataene, laget av AI"}</p>
                        </div>
                        <button type="button" className="chat__lukk" onClick={lukk} aria-label="Lukk chatten">
                            <Kryss />
                        </button>
                    </header>

                    {tilMegler ? (
                        <div className="chat__megler">
                            <button type="button" className="knapp knapp--lenke chat__tilbake" onClick={() => setTilMegler(false)}>
                                Tilbake til chatten
                            </button>
                            <MeglerSkjema kompakt enhet={enhet} sporsmal={sisteSporsmal} onFerdig={() => setTilMegler(false)} ferdigTekst="Tilbake til chatten" />
                        </div>
                    ) : (
                    <>
                    <div className="chat__liste" ref={listeRef} aria-live="polite">
                        {meldinger.length === 0 && (
                            <div className="chat__start">
                                <p>
                                    Hei! Jeg svarer på spørsmål om boligene i prosjektet, med tall fra boligdataene.
                                    Det jeg ikke vet, sender du videre til megler.
                                </p>
                                <ul className="chat__forslag" aria-label="Forslag til spørsmål">
                                    {forslag.map((f) => (
                                        <li key={f}>
                                            <button type="button" className="chip" onClick={() => send(f)}>
                                                {f}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {meldinger.map((m, i) => (
                            <div key={i} className={`chat__boble chat__boble--${m.rolle}`}>
                                <span className="chat__hvem">{m.rolle === "bot" ? "Boligvelgeren" : "Du"}</span>
                                {m.rolle === "bot" ? <ChatSvar tekst={m.tekst} onApne={vedBoliglenke} /> : m.tekst}
                            </div>
                        ))}

                        {venter && (
                            <p className="chat__boble chat__boble--bot chat__skriver" aria-label="Svaret skrives">
                                <span /> <span /> <span />
                            </p>
                        )}

                        {feil && <p className="chat__feil" role="alert">{feil}</p>}
                    </div>

                    <form
                        className="chat__skjema"
                        onSubmit={(e) => {
                            e.preventDefault();
                            send(tekst);
                        }}
                    >
                        <label className="sr-only" htmlFor="chat-felt">Skriv spørsmålet ditt</label>
                        <input
                            id="chat-felt"
                            ref={feltRef}
                            className="chat__felt"
                            value={tekst}
                            onChange={(e) => setTekst(e.target.value)}
                            maxLength={1000}
                            placeholder="Skriv spørsmålet ditt"
                            autoComplete="off"
                        />
                        <button type="submit" className="knapp knapp--primar knapp--liten chat__send" disabled={!tekst.trim() || venter} aria-label="Send">
                            <Pil />
                        </button>
                    </form>

                    <footer className="chat__bunn">
                        <p>Svarene er laget av AI og kan være feil. Sjekk viktige ting med megler. Ikke skriv navn, telefonnummer eller andre personopplysninger.</p>
                        <button type="button" className="knapp knapp--sekundar knapp--liten" onClick={() => setTilMegler(true)}>
                            Send til megler
                        </button>
                    </footer>
                    </>
                    )}
                </section>
            )}
        </>
    );
}
