import { useId, useState } from "react";
import "./SendValg.css";
import "../MeglerSkjema/MeglerSkjema.css";
import { Skjold } from "../landing/Ikoner.jsx";
import { gaaTil } from "../../navigasjon.jsx";
import { kroner } from "../../svar.js";

// Steg 4: «Ranger og send». Kjøperen sender favorittene i prioritert rekkefølge til /api/valg.
// Solgte boliger tas ikke med, og maks fem boliger sendes. Etterpå vises /bekreftelse.

export const MAKS_VALG = 5;
export const KVITTERING = "boligvelgeren:kvittering";

export default function SendValg({ lagrede }) {
    const id = useId();
    const kan = lagrede.filter((t) => t.bolig.status !== "Solgt");
    const sendes = kan.slice(0, MAKS_VALG);
    const solgte = lagrede.length - kan.length;
    const [felt, setFelt] = useState({ navn: "", epost: "", telefon: "", samtykke: false });
    const [sender, setSender] = useState(false);
    const [feil, setFeil] = useState(null);

    const sett = (navn) => (e) => setFelt((f) => ({ ...f, [navn]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

    function sjekk() {
        if (sendes.length === 0) return "Du har ingen ledige boliger å sende.";
        if (!felt.navn.trim()) return "Skriv navnet ditt, så megler vet hvem valget er fra.";
        if (!felt.epost.trim() && !felt.telefon.trim()) return "Skriv inn e-post eller telefonnummer, så megler kan nå deg.";
        if (felt.epost.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(felt.epost.trim())) return "Sjekk at e-postadressen er riktig skrevet.";
        if (felt.telefon.trim() && !/^(\+47|0047)?\d{8}$/.test(felt.telefon.replace(/[\s-]/g, ""))) return "Telefonnummeret må ha 8 siffer.";
        if (!felt.samtykke) return "Du må godta at megler kan kontakte deg om valget.";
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
            const svar = await fetch("/api/valg", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    navn: felt.navn.trim(),
                    epost: felt.epost.trim() || null,
                    telefon: felt.telefon.trim() || null,
                    prioriteringer: sendes.map((t) => t.bolig.enhetsnummer),
                    samtykke: felt.samtykke,
                }),
            });
            const data = await svar.json().catch(() => ({}));
            if (!svar.ok) throw new Error(data.feil || "Vi fikk ikke sendt valget. Prøv igjen om litt.");
            // Kvitteringen huskes bare i denne fanen, og uten navn og kontaktinfo
            sessionStorage.setItem(
                KVITTERING,
                JSON.stringify({
                    referanse: data.referanse,
                    mottatt: data.mottatt,
                    kontakt: felt.epost.trim() ? "e-post" : "telefon",
                    boliger: sendes.map((t) => ({ enhet: t.bolig.enhetsnummer, type: t.bolig.boligtype, totalpris: t.totalpris, status: t.bolig.status })),
                }),
            );
            gaaTil("/bekreftelse");
        } catch (e) {
            setFeil(e.message);
            setSender(false);
        }
    }

    return (
        <section className="sendvalg" aria-labelledby="sendvalg-tittel">
            <div className="sendvalg__oppsummering">
                <p className="eyebrow">Steg 4</p>
                <h2 className="sendvalg__tittel" id="sendvalg-tittel">
                    Send valget ditt
                </h2>
                <p className="sendvalg__ingress">
                    Boligene fordeles etter prioritet. Sett den du helst vil ha øverst med pilene, og send når du er klar.
                </p>
                <ol className="sendvalg__liste">
                    {sendes.map((t) => (
                        <li key={t.bolig.enhetsnummer}>
                            <span>
                                {t.bolig.boligtype} {t.bolig.enhetsnummer}
                                {t.bolig.status === "Reservert" && <span className="badge badge--reservert sendvalg__merke">Reservert</span>}
                            </span>
                            <span className="sendvalg__pris">{kroner(t.totalpris)}</span>
                        </li>
                    ))}
                </ol>
                {(solgte > 0 || kan.length > MAKS_VALG) && (
                    <p className="sendvalg__merknad">
                        {solgte > 0 ? `${solgte} solgt${solgte === 1 ? "" : "e"} bolig${solgte === 1 ? "" : "er"} tas ikke med. ` : ""}
                        {kan.length > MAKS_VALG ? `Bare de ${MAKS_VALG} øverste sendes.` : ""}
                    </p>
                )}
            </div>

            <form className="meglerskjema sendvalg__skjema" onSubmit={send} noValidate>
                <div className="meglerskjema__felt">
                    <label htmlFor={`${id}-navn`}>Navn</label>
                    <input id={`${id}-navn`} autoComplete="name" maxLength={100} value={felt.navn} onChange={sett("navn")} />
                </div>
                <fieldset className="meglerskjema__kontakt">
                    <legend>Hvor kan megler nå deg? Fyll inn minst én.</legend>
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
                    <span>Megleren kan kontakte meg om valget. Opplysningene brukes bare til salget av disse boligene.</span>
                </label>
                {feil && (
                    <p className="meglerskjema__feil" role="alert">
                        {feil}
                    </p>
                )}
                <button type="submit" className="knapp knapp--primar" disabled={sender || sendes.length === 0}>
                    {sender ? "Sender ..." : `Send valget (${sendes.length} ${sendes.length === 1 ? "bolig" : "boliger"})`}
                </button>
                <div className="trygghet">
                    <Skjold />
                    <p>
                        <strong>Ikke bindende.</strong> Å sende valget binder deg ikke. Du kan endre rekkefølgen og sende på nytt fram til
                        fristen, og du binder deg først når du signerer kjøpekontrakten.
                    </p>
                </div>
            </form>
        </section>
    );
}
