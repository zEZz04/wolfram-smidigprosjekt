import { useState } from "react";
import "../MatchKort/MatchKort.css";
import { BOLIGER } from "../../data/boliger.js";
import { bildeFor } from "../../boligbilder.js";
import { delOppSvar, nevnteBoliger, skillUtBoliger } from "../../chat.js";
import { kroner } from "../../svar.js";
import { Lenke } from "../../navigasjon.jsx";

// Et svar fra boten. Boten skriver et kort svar og avslutter med «BOLIGER: L0105, L0203».
// Den linjen skjules, og i stedet vises et lite kort per bolig med bilde, navn, totalpris og status.
// Mangler linjen, lager vi kort av enhetsnumrene som står i teksten. Enhetsnumre i teksten blir også lenker.
// Bilde, pris og lenke hentes fra boligdataene på nettsiden, ikke fra AI-en, så de kan ikke bli feil.

const ETTER_ENHET = new Map(BOLIGER.map((b) => [b.enhet, b]));
const KJENTE = new Set(ETTER_ENHET.keys());
// Lister boten mange boliger, viser vi de første kortene og en knapp for resten
const FORST = 3;

const navn = (b) => (b.type === "Leilighet" ? `Leilighet ${b.enhet}` : `${b.type} ${b.enhet}`);

export default function ChatSvar({ tekst, onApne }) {
    const [alle, setAlle] = useState(false);
    const { tekst: svar, boliger: fraLinjen } = skillUtBoliger(tekst);
    const deler = delOppSvar(svar, KJENTE);
    const enheter = fraLinjen ? [...new Set(fraLinjen)].filter((e) => KJENTE.has(e)) : nevnteBoliger(deler);
    const boliger = enheter.map((e) => ETTER_ENHET.get(e));
    const synlige = alle ? boliger : boliger.slice(0, FORST);

    return (
        <>
            {deler.map((d, i) =>
                d.enhet ? (
                    <Lenke key={i} til={`/bolig/${d.enhet}`} className="chat__enhet" onClick={onApne}>
                        {d.enhet}
                    </Lenke>
                ) : (
                    d.tekst
                ),
            )}

            {boliger.length > 0 && (
                <div className="chat__boliger">
                    {synlige.map((b) => (
                        <BoligRad key={b.enhet} bolig={b} onApne={onApne} />
                    ))}
                    {boliger.length > FORST && (
                        <button type="button" className="knapp knapp--lenke chat__flere" onClick={() => setAlle(!alle)}>
                            {alle ? "Vis færre" : `Vis alle ${boliger.length} boligene`}
                        </button>
                    )}
                    <span className="chat__kilde">Bilde er illustrasjon. Tall fra boligdataene.</span>
                </div>
            )}
        </>
    );
}

function BoligRad({ bolig, onApne }) {
    const bilde = bildeFor({ boligtype: bolig.type, enhetsnummer: bolig.enhet });
    const soverom = Math.max(bolig.rom - 1, 1);

    return (
        <Lenke til={`/bolig/${bolig.enhet}`} className="chat__bolig" onClick={onApne} aria-label={`Se ${navn(bolig)}`}>
            {bilde && <img src={bilde} alt="" loading="lazy" className="chat__boligbilde" />}
            <span className="chat__boliginfo">
                <span className="chat__bolignavn">{navn(bolig)}</span>
                <span className="chat__boligfakta">
                    {soverom} soverom, {String(bolig.m2).replace(".", ",")} m²
                </span>
                <span className="chat__boligpris">{kroner(bolig.totalpris)} totalt</span>
            </span>
            {bolig.status !== "Ledig" && (
                <span className={`badge badge--${bolig.status.toLowerCase()} chat__boligstatus`}>{bolig.status}</span>
            )}
        </Lenke>
    );
}
