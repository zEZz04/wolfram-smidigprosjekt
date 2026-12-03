import { useEffect, useId, useState } from "react";
import "./Megler.css";
import "./Visning.css";
import "../components/MeglerSkjema/MeglerSkjema.css";
import Header from "../components/Header/Header.jsx";
import Chip from "../components/Chip/Chip.jsx";
import { Skjold } from "../components/landing/Ikoner.jsx";
import { gaaTil, Lenke } from "../navigasjon.jsx";
import { bildeFor } from "../boligbilder.js";
import { kroner } from "../svar.js";

// «Meld deg på visning»: siden /visning?enhet=L0302.
// Visningstidene og ledige plasser kommer fra /api/visning. Tidene er fiktive (se Visningstider.java).
// Påmeldingen går bare til megleren, aldri til chatboten.

const ANTALL = [1, 2, 3, 4];

// «søndag 6. desember» og «13.00–14.00», slik det skrives på norsk
const dato = (iso) =>
    new Date(iso).toLocaleDateString("nb-NO", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Oslo" });
const klokke = (iso) =>
    new Date(iso).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" }).replace(":", ".");
const stor = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Visning() {
    const enhet = new URLSearchParams(window.location.search).get("enhet")?.toUpperCase().slice(0, 10) ?? "";
    const [bolig, setBolig] = useState(undefined);
    const [visning, setVisning] = useState(null);
    const [lastFeil, setLastFeil] = useState(false);

    useEffect(() => {
        let aktiv = true;
        Promise.all([fetch("/api/boliger").then((r) => r.json()), fetch("/api/visning").then((r) => r.json())])
            .then(([boliger, v]) => {
                if (!aktiv) return;
                setBolig(boliger.find((b) => b.enhetsnummer === enhet) ?? null);
                setVisning(v);
            })
            .catch(() => aktiv && setLastFeil(true));
        return () => {
            aktiv = false;
        };
    }, [enhet]);

    const privat = `/megler?enhet=${enhet}&sporsmal=${encodeURIComponent(`Jeg vil gjerne avtale en privat visning av ${enhet}.`)}`;

    let innhold;
    if (lastFeil) {
        innhold = <p className="visning__melding">Vi fikk ikke hentet visningene. Prøv å laste siden på nytt.</p>;
    } else if (bolig === undefined) {
        innhold = <p className="visning__melding">Henter visninger ...</p>;
    } else if (bolig === null) {
        innhold = (
            <p className="visning__melding">
                Vi finner ikke boligen {enhet}. <Lenke til="/treff">Se boligene</Lenke>
            </p>
        );
    } else if (bolig.status !== "Ledig") {
        innhold = (
            <div className="visning__melding">
                <p>
                    {bolig.status === "Solgt"
                        ? `${enhet} er solgt, så det er ingen visning av den.`
                        : `${enhet} er holdt av for en annen kjøper.`}
                </p>
                <Lenke className="knapp knapp--sekundar" til={`/megler?enhet=${enhet}`}>
                    Spør megler om lignende boliger
                </Lenke>
            </div>
        );
    } else {
        innhold = <Skjema bolig={bolig} visning={visning} privat={privat} />;
    }

    return (
        <>
            <Header alltidBakgrunn />
            <main className="megler">
                <div className="beholder megler__oppsett">
                    <div className="megler__tekst">
                        <p className="eyebrow">Visning</p>
                        <h1 className="megler__tittel">Meld deg på visning{enhet ? ` av ${enhet}` : ""}</h1>
                        {bolig && (
                            <div className="visning__bolig">
                                {bildeFor(bolig) && <img src={bildeFor(bolig)} alt="" />}
                                <div>
                                    <strong>
                                        {bolig.boligtype} {bolig.enhetsnummer}
                                    </strong>
                                    <span>
                                        {Math.max(bolig.rom - 1, 1)} soverom, {String(bolig.m2).replace(".", ",")} m²
                                    </span>
                                    <span>{kroner(bolig.pris + bolig.omkostninger)} totalt</span>
                                </div>
                            </div>
                        )}
                        {bolig?.status !== "Ledig" ? null : (
                            <>
                                <p>
                                    Boligene er ikke ferdige ennå, så visningen er i visningsleiligheten. Der ser du materialer, kjøkken og
                                    bad, og megleren viser deg plantegningen for boligen du er interessert i.
                                </p>
                                <ul className="megler__punkter">
                                    <li>Det er gratis og helt uforpliktende å gå på visning.</li>
                                    <li>Megleren gir deg beskjed hvis visningen blir flyttet.</li>
                                    <li>
                                        Passer ingen av tidene? <Lenke til={privat}>Be om en privat visning</Lenke>
                                    </li>
                                </ul>
                            </>
                        )}
                    </div>

                    <div className="megler__kort">{innhold}</div>
                </div>
            </main>
        </>
    );
}

function Skjema({ bolig, visning, privat }) {
    const id = useId();
    const enhet = bolig.enhetsnummer;
    const [tid, setTid] = useState(null);
    const [antall, setAntall] = useState(1);
    const [felt, setFelt] = useState({ navn: "", epost: "", telefon: "", samtykke: false });
    const [sender, setSender] = useState(false);
    const [feil, setFeil] = useState(null);
    const [kvittering, setKvittering] = useState(null);

    const sett = (navn) => (e) => setFelt((f) => ({ ...f, [navn]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    const tider = visning?.tider ?? [];
    const valgtTid = tider.find((t) => t.id === tid);

    // Sjekker det viktigste i nettleseren først. Backend sjekker det samme.
    function sjekk() {
        if (!valgtTid) return "Velg en visning.";
        if (antall > valgtTid.ledige) return "Det er ikke nok plasser igjen på denne visningen. Velg en annen tid.";
        if (!felt.navn.trim()) return "Skriv navnet ditt, så megler vet hvem som kommer.";
        if (!felt.epost.trim() && !felt.telefon.trim())
            return "Skriv inn e-post eller telefonnummer, så megler kan gi beskjed hvis noe endres.";
        if (felt.epost.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(felt.epost.trim())) return "Sjekk at e-postadressen er riktig skrevet.";
        if (felt.telefon.trim() && !/^(\+47|0047)?\d{8}$/.test(felt.telefon.replace(/[\s-]/g, "")))
            return "Telefonnummeret må ha 8 siffer.";
        if (!felt.samtykke) return "Du må godta at megler kan kontakte deg om visningen.";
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
            const svar = await fetch("/api/visning", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    navn: felt.navn.trim(),
                    epost: felt.epost.trim() || null,
                    telefon: felt.telefon.trim() || null,
                    enhet,
                    tidspunkt: tid,
                    antall,
                    samtykke: felt.samtykke,
                }),
            });
            const data = await svar.json().catch(() => ({}));
            if (!svar.ok) throw new Error(data.feil || "Vi fikk ikke meldt deg på. Prøv igjen om litt.");
            setKvittering({ referanse: data.referanse, sted: data.sted });
        } catch (e) {
            setFeil(e.message);
        } finally {
            setSender(false);
        }
    }

    if (kvittering) {
        return (
            <div className="meglerskjema__sendt" role="status">
                <svg className="meglerskjema__hake" viewBox="0 0 52 52" aria-hidden="true">
                    <circle className="meglerskjema__sirkel" cx="26" cy="26" r="24" />
                    <path className="meglerskjema__strek" d="M15 27l7 7 15-16" />
                </svg>
                <h3>Du er påmeldt visning</h3>
                <dl className="visning__kvittering">
                    <div>
                        <dt>Når</dt>
                        <dd>
                            {stor(dato(valgtTid.start))}, {klokke(valgtTid.start)}–{klokke(valgtTid.slutt)}
                        </dd>
                    </div>
                    <div>
                        <dt>Hvor</dt>
                        <dd>{kvittering.sted}</dd>
                    </div>
                    <div>
                        <dt>Bolig</dt>
                        <dd>
                            {bolig.boligtype} {enhet}, {antall} {antall === 1 ? "person" : "personer"}
                        </dd>
                    </div>
                </dl>
                <p className="meglerskjema__referanse">Referanse: {kvittering.referanse}</p>
                <div className="visning__ferdig">
                    <button
                        type="button"
                        className="knapp knapp--primar knapp--liten"
                        onClick={() => lastNedKalender(valgtTid, kvittering.sted, bolig)}
                    >
                        Legg i kalenderen
                    </button>
                    <button type="button" className="knapp knapp--sekundar knapp--liten" onClick={() => gaaTil(`/bolig/${enhet}`)}>
                        Tilbake til {enhet}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <form className="meglerskjema" onSubmit={send} noValidate>
            <fieldset className="visning__tider">
                <legend>Velg visning</legend>
                {tider.length === 0 && (
                    <p className="visning__ingen">
                        Det er ingen fellesvisninger de neste ukene. <Lenke til={privat}>Be om en privat visning</Lenke>
                    </p>
                )}
                {tider.map((t) => {
                    const full = t.ledige === 0;
                    return (
                        <label key={t.id} className={`visning__tid${tid === t.id ? " er-valgt" : ""}${full ? " er-full" : ""}`}>
                            <input
                                type="radio"
                                name={`${id}-tid`}
                                value={t.id}
                                checked={tid === t.id}
                                disabled={full}
                                onChange={() => setTid(t.id)}
                            />
                            <span className="visning__dato">{stor(dato(t.start))}</span>
                            <span className="visning__klokke">
                                {klokke(t.start)}–{klokke(t.slutt)}
                            </span>
                            <span className="visning__plasser">
                                {full ? "Fullt" : t.ledige <= 5 ? `Bare ${t.ledige} plasser igjen` : `${t.ledige} plasser igjen`}
                            </span>
                        </label>
                    );
                })}
            </fieldset>

            <div className="meglerskjema__felt">
                <p className="visning__etikett" id={`${id}-antall`}>
                    Hvor mange kommer?
                </p>
                <div className="visning__antall" role="radiogroup" aria-labelledby={`${id}-antall`}>
                    {ANTALL.map((n) => (
                        <Chip key={n} valgt={antall === n} onClick={() => setAntall(n)}>
                            {n === 1 ? "Bare meg" : `${n} personer`}
                        </Chip>
                    ))}
                </div>
            </div>

            <div className="meglerskjema__felt">
                <label htmlFor={`${id}-navn`}>Navn</label>
                <input id={`${id}-navn`} autoComplete="name" maxLength={100} value={felt.navn} onChange={sett("navn")} />
            </div>

            <fieldset className="meglerskjema__kontakt">
                <legend>Hvor kan megler nå deg? Fyll inn minst én.</legend>
                <div className="meglerskjema__felt">
                    <label htmlFor={`${id}-epost`}>E-post</label>
                    <input
                        id={`${id}-epost`}
                        type="email"
                        autoComplete="email"
                        maxLength={200}
                        value={felt.epost}
                        onChange={sett("epost")}
                    />
                </div>
                <div className="meglerskjema__felt">
                    <label htmlFor={`${id}-telefon`}>Telefon</label>
                    <input
                        id={`${id}-telefon`}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        maxLength={20}
                        value={felt.telefon}
                        onChange={sett("telefon")}
                    />
                </div>
            </fieldset>

            <label className="meglerskjema__samtykke">
                <input type="checkbox" checked={felt.samtykke} onChange={sett("samtykke")} />
                <span>Megleren kan kontakte meg om visningen. Opplysningene brukes bare til denne visningen.</span>
            </label>

            {feil && (
                <p className="meglerskjema__feil" role="alert">
                    {feil}
                </p>
            )}

            <button type="submit" className="knapp knapp--primar" disabled={sender}>
                {sender ? "Melder på ..." : "Meld meg på visning"}
            </button>

            <div className="trygghet">
                <Skjold />
                <p>
                    <strong>Helt uforpliktende.</strong> Å gå på visning binder deg ikke til noe. Du binder deg først når du signerer
                    kjøpekontrakten.
                </p>
            </div>
        </form>
    );
}

// Lager en kalenderfil (.ics) i nettleseren, så kjøperen kan legge visningen i sin egen kalender
function lastNedKalender(tid, sted, bolig) {
    const utc = (iso) =>
        new Date(iso)
            .toISOString()
            .replace(/[-:]/g, "")
            .replace(/\.\d{3}/, "");
    const tekst = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Boligvelgeren//Visning//NO",
        "BEGIN:VEVENT",
        `UID:visning-${tid.id}-${bolig.enhetsnummer}@boligvelgeren`,
        `DTSTAMP:${utc(new Date().toISOString())}`,
        `DTSTART:${utc(tid.start)}`,
        `DTEND:${utc(tid.slutt)}`,
        `SUMMARY:Visning ${bolig.boligtype} ${bolig.enhetsnummer}`,
        `LOCATION:${sted.replace(/,/g, "\\,")}`,
        "END:VEVENT",
        "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([tekst], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `visning-${bolig.enhetsnummer}.ics`;
    a.click();
    URL.revokeObjectURL(url);
}
