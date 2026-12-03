import { useId, useState } from "react";
import "./VarselBoks.css";
import "../MeglerSkjema/MeglerSkjema.css";

// Steg 1 i «Slik fungerer det»: kjøperen kan be om beskjed når salget åpner. Sendes til /api/varsel.
// Uten innlogging, og opplysningene brukes bare til denne beskjeden.
export default function VarselBoks() {
    const id = useId();
    const [felt, setFelt] = useState({ epost: "", telefon: "", samtykke: false });
    const [sender, setSender] = useState(false);
    const [feil, setFeil] = useState(null);
    const [ferdig, setFerdig] = useState(false);

    const sett = (navn) => (e) => setFelt((f) => ({ ...f, [navn]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

    function sjekk() {
        if (!felt.epost.trim() && !felt.telefon.trim()) return "Skriv inn e-post eller telefonnummer, så vi kan gi deg beskjed.";
        if (felt.epost.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(felt.epost.trim())) return "Sjekk at e-postadressen er riktig skrevet.";
        if (felt.telefon.trim() && !/^(\+47|0047)?\d{8}$/.test(felt.telefon.replace(/[\s-]/g, ""))) return "Telefonnummeret må ha 8 siffer.";
        if (!felt.samtykke) return "Du må godta at vi kan gi deg beskjed.";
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
            const svar = await fetch("/api/varsel", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ epost: felt.epost.trim() || null, telefon: felt.telefon.trim() || null, samtykke: felt.samtykke }),
            });
            const data = await svar.json().catch(() => ({}));
            if (!svar.ok) throw new Error(data.feil || "Vi fikk ikke lagret det. Prøv igjen om litt.");
            setFerdig(true);
        } catch (e) {
            setFeil(e.message);
        } finally {
            setSender(false);
        }
    }

    return (
        <div className="varsel" id="varsel">
            <div className="varsel__tekst">
                <span className="slik__nr" aria-hidden="true">
                    1
                </span>
                <div>
                    <h3>Få beskjed når salget åpner</h3>
                    <p>Vi sender deg én beskjed når du kan velge bolig. Ingen nyhetsbrev, og du trenger ikke logge inn.</p>
                </div>
            </div>

            {ferdig ? (
                <div className="meglerskjema__sendt er-kompakt varsel__ferdig" role="status">
                    <svg className="meglerskjema__hake" viewBox="0 0 52 52" aria-hidden="true">
                        <circle className="meglerskjema__sirkel" cx="26" cy="26" r="24" />
                        <path className="meglerskjema__strek" d="M15 27l7 7 15-16" />
                    </svg>
                    <h3>Du får beskjed</h3>
                    <p>Vi gir deg beskjed {felt.epost.trim() ? "på e-post" : "på SMS"} når salget åpner.</p>
                </div>
            ) : (
                <form className="meglerskjema er-kompakt varsel__skjema" onSubmit={send} noValidate>
                    <div className="varsel__felter">
                        <div className="meglerskjema__felt">
                            <label htmlFor={`${id}-epost`}>E-post</label>
                            <input id={`${id}-epost`} type="email" autoComplete="email" maxLength={200} value={felt.epost} onChange={sett("epost")} />
                        </div>
                        <div className="meglerskjema__felt">
                            <label htmlFor={`${id}-telefon`}>
                                eller telefon <span className="meglerskjema__valgfritt">(for SMS)</span>
                            </label>
                            <input id={`${id}-telefon`} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={felt.telefon} onChange={sett("telefon")} />
                        </div>
                    </div>
                    <label className="meglerskjema__samtykke">
                        <input type="checkbox" checked={felt.samtykke} onChange={sett("samtykke")} />
                        <span>Dere kan gi meg beskjed når salget åpner. Opplysningene brukes bare til dette.</span>
                    </label>
                    {feil && (
                        <p className="meglerskjema__feil" role="alert">
                            {feil}
                        </p>
                    )}
                    <button type="submit" className="knapp knapp--primar" disabled={sender}>
                        {sender ? "Lagrer ..." : "Gi meg beskjed"}
                    </button>
                </form>
            )}
        </div>
    );
}
