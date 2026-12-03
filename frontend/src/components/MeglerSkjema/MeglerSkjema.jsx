import { useId, useState } from "react";
import "./MeglerSkjema.css";
import { Skjold } from "../landing/Ikoner.jsx";

// Skjema for å sende et spørsmål til megler. Brukes både i chatten og på siden /megler.
// Opplysningene går til /api/megler og aldri til chatboten.
// enhet: boligen spørsmålet gjelder (valgfritt). sporsmal: tekst som fylles inn på forhånd (valgfritt).
// kompakt: mindre oppsett til chatpanelet. onFerdig: vises som knapp etter at spørsmålet er sendt.
export default function MeglerSkjema({ enhet = null, sporsmal = "", kompakt = false, onFerdig, ferdigTekst = "Ferdig" }) {
    const id = useId();
    const [felt, setFelt] = useState({ navn: "", epost: "", telefon: "", melding: sporsmal, samtykke: false });
    const [sender, setSender] = useState(false);
    const [feil, setFeil] = useState(null);
    const [referanse, setReferanse] = useState(null);

    const sett = (navn) => (e) => setFelt((f) => ({ ...f, [navn]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

    // Sjekker det viktigste i nettleseren, så kjøperen får svar med en gang. Backend sjekker det samme.
    function sjekk() {
        if (!felt.melding.trim()) return "Skriv spørsmålet ditt til megler.";
        if (!felt.epost.trim() && !felt.telefon.trim()) return "Skriv inn e-post eller telefonnummer, så megler kan svare deg.";
        if (felt.epost.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(felt.epost.trim())) return "Sjekk at e-postadressen er riktig skrevet.";
        if (felt.telefon.trim() && !/^(\+47|0047)?\d{8}$/.test(felt.telefon.replace(/[\s-]/g, ""))) return "Telefonnummeret må ha 8 siffer.";
        if (!felt.samtykke) return "Du må godta at megler kan kontakte deg.";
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
            const svar = await fetch("/api/megler", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    navn: felt.navn.trim() || null,
                    epost: felt.epost.trim() || null,
                    telefon: felt.telefon.trim() || null,
                    melding: felt.melding.trim(),
                    enhet,
                    samtykke: felt.samtykke,
                }),
            });
            const data = await svar.json().catch(() => ({}));
            if (!svar.ok) throw new Error(data.feil || "Vi fikk ikke sendt spørsmålet. Prøv igjen om litt.");
            setReferanse(data.referanse);
        } catch (e) {
            setFeil(e.message);
        } finally {
            setSender(false);
        }
    }

    if (referanse) {
        return (
            <div className={`meglerskjema__sendt${kompakt ? " er-kompakt" : ""}`} role="status">
                <svg className="meglerskjema__hake" viewBox="0 0 52 52" aria-hidden="true">
                    <circle className="meglerskjema__sirkel" cx="26" cy="26" r="24" />
                    <path className="meglerskjema__strek" d="M15 27l7 7 15-16" />
                </svg>
                <h3>Spørsmålet er sendt til megler</h3>
                <p>
                    Megleren svarer deg {felt.epost.trim() && felt.telefon.trim() ? "på e-post eller telefon" : felt.epost.trim() ? "på e-post" : "på telefon"} så
                    snart som mulig{enhet ? `, om bolig ${enhet}` : ""}.
                </p>
                <p className="meglerskjema__referanse">Referanse: {referanse}</p>
                {onFerdig && (
                    <button type="button" className="knapp knapp--sekundar knapp--liten" onClick={onFerdig}>
                        {ferdigTekst}
                    </button>
                )}
            </div>
        );
    }

    return (
        <form className={`meglerskjema${kompakt ? " er-kompakt" : ""}`} onSubmit={send} noValidate>
            {enhet && (
                <p className="meglerskjema__gjelder">
                    Gjelder <span className="badge badge--info">{enhet}</span>
                </p>
            )}

            <div className="meglerskjema__felt">
                <label htmlFor={`${id}-melding`}>Spørsmålet ditt</label>
                <textarea id={`${id}-melding`} rows={kompakt ? 3 : 4} maxLength={2000} value={felt.melding} onChange={sett("melding")} />
            </div>

            <div className="meglerskjema__felt">
                <label htmlFor={`${id}-navn`}>
                    Navn <span className="meglerskjema__valgfritt">(valgfritt)</span>
                </label>
                <input id={`${id}-navn`} autoComplete="name" maxLength={100} value={felt.navn} onChange={sett("navn")} />
            </div>

            <fieldset className="meglerskjema__kontakt">
                <legend>Hvordan vil du bli kontaktet? Fyll inn minst én.</legend>
                <div className="meglerskjema__felt">
                    <label htmlFor={`${id}-epost`}>E-post</label>
                    <input id={`${id}-epost`} type="email" autoComplete="email" maxLength={200} value={felt.epost} onChange={sett("epost")} />
                </div>
                <div className="meglerskjema__felt">
                    <label htmlFor={`${id}-telefon`}>Telefon</label>
                    <input id={`${id}-telefon`} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={felt.telefon} onChange={sett("telefon")} />
                </div>
            </fieldset>

            <label className="meglerskjema__samtykke">
                <input type="checkbox" checked={felt.samtykke} onChange={sett("samtykke")} />
                <span>Megleren kan kontakte meg om dette spørsmålet. Opplysningene brukes bare til å svare meg.</span>
            </label>

            {feil && (
                <p className="meglerskjema__feil" role="alert">
                    {feil}
                </p>
            )}

            <button type="submit" className="knapp knapp--primar" disabled={sender}>
                {sender ? "Sender ..." : "Send til megler"}
            </button>

            <div className="trygghet">
                <Skjold />
                <p>
                    <strong>Helt uforpliktende.</strong> Å stille et spørsmål binder deg ikke til noe. Opplysningene går bare til
                    megleren, ikke til chatboten.
                </p>
            </div>
        </form>
    );
}
