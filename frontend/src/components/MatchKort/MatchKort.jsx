import { useState } from "react";
import "./MatchKort.css";
import Plantegning from "../Plantegning/Plantegning.jsx";
import { Hake, Hjerte, Kryss } from "../landing/Ikoner.jsx";
import { bildeFor } from "../../boligbilder.js";
import { byttFavoritt, useFavoritter } from "../../favoritter.js";
import { kroner } from "../../svar.js";
import { manedskostnad } from "../../lan.js";
import { apneChat } from "../../chat.js";
import { Lenke } from "../../navigasjon.jsx";

// MatchKort fra README kapittel 7. Brukes på Treff og Favoritter.
// treff = { bolig, totalpris, soverom, match, passer, grunner }. Uten svar fra de tre spørsmålene
// mangler match og grunner, og da vises bare fakta om boligen.
// valgt: markerer kortet (for eksempel når boligen er valgt i fasaden). onVis: viser knappen «Vis i fasaden».
// rang og onFlytt: brukes på favoritter, der kjøperen setter boligene i prioritert rekkefølge.
// egenkapitalAndel (f.eks. 10): viser «≈ X per måned» under totalprisen. Utelatt: vises ikke.
export default function MatchKort({ treff, i, valgt = false, onVis = null, rang = null, antall = 0, onFlytt = null, egenkapitalAndel = null }) {
    const { bolig, totalpris, soverom, match, passer = false, grunner = [] } = treff;
    const bilde = bildeFor(bolig);
    const [visning, setVisning] = useState(bilde ? "bilde" : "plan");
    const favoritter = useFavoritter();
    const lagret = favoritter.includes(bolig.enhetsnummer);
    const type = bolig.boligtype === "Leilighet" ? `Leilighet ${bolig.enhetsnummer}` : `${bolig.boligtype} ${bolig.enhetsnummer}`;
    const etasje = bolig.boligtype === "Leilighet" ? `, ${bolig.etasje}. etasje` : "";
    const lenke = `/bolig/${bolig.enhetsnummer}`;
    const perMaaned =
        egenkapitalAndel && bolig.status !== "Solgt"
            ? manedskostnad({ totalpris, felleskostnader: bolig.felleskostnader, egenkapital: (totalpris * egenkapitalAndel) / 100 }).totalt
            : null;

    return (
        <li
            id={`kort-${bolig.enhetsnummer}`}
            className={`matchkort${passer ? " matchkort--passer" : ""}${valgt ? " matchkort--valgt" : ""}`}
            style={{ "--i": i }}
        >
            {rang && (
                <div className="matchkort__rang">
                    <span className="matchkort__rangnr">{rang}. valg</span>
                    {onFlytt && (
                        <span className="matchkort__flytt">
                            <button type="button" aria-label={`Flytt ${bolig.enhetsnummer} opp`} disabled={rang === 1} onClick={() => onFlytt(bolig.enhetsnummer, -1)}>
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M6 15l6-6 6 6" />
                                </svg>
                            </button>
                            <button type="button" aria-label={`Flytt ${bolig.enhetsnummer} ned`} disabled={rang === antall} onClick={() => onFlytt(bolig.enhetsnummer, 1)}>
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </button>
                        </span>
                    )}
                </div>
            )}
            <div className="matchkort__media">
                {visning === "bilde" && bilde ? (
                    <Lenke til={lenke} className="matchkort__bildelenke" tabIndex={-1} aria-hidden="true">
                        <figure className="matchkort__bilde">
                            <img src={bilde} alt="" loading="lazy" />
                            <figcaption>Illustrasjon</figcaption>
                        </figure>
                    </Lenke>
                ) : (
                    <Plantegning bolig={bolig} />
                )}
            </div>

            {/* Under bildet, så knappene ikke dekker bildet eller plantegningen */}
            <div className="matchkort__verktoy">
                {bilde ? (
                    <div className="matchkort__bytt" role="group" aria-label="Vis bilde eller plantegning">
                        <button type="button" aria-pressed={visning === "bilde"} onClick={() => setVisning("bilde")}>
                            Bilde
                        </button>
                        <button type="button" aria-pressed={visning === "plan"} onClick={() => setVisning("plan")}>
                            Plantegning
                        </button>
                    </div>
                ) : (
                    <span />
                )}
                <button
                    type="button"
                    className="matchkort__hjerte"
                    aria-pressed={lagret}
                    aria-label={lagret ? `Fjern ${bolig.enhetsnummer} fra favoritter` : `Lagre ${bolig.enhetsnummer} som favoritt`}
                    onClick={() => byttFavoritt(bolig.enhetsnummer)}
                >
                    <Hjerte />
                    {lagret ? "Lagret" : "Lagre"}
                </button>
            </div>

            <div className="matchkort__topp">
                <div>
                    <h3 className="matchkort__navn">
                        <Lenke til={lenke}>{type}</Lenke>
                    </h3>
                    <p className="matchkort__fakta">
                        {soverom} soverom, {String(bolig.m2).replace(".", ",")} m²{etasje}
                    </p>
                </div>
                {bolig.status === "Solgt" ? (
                    <span className="badge badge--solgt">Solgt</span>
                ) : bolig.status === "Reservert" ? (
                    <span className="badge badge--reservert">Reservert</span>
                ) : (
                    passer && <span className="badge badge--match">Passer deg</span>
                )}
            </div>

            <p className="matchkort__pris">
                {kroner(totalpris)}
                <span>totalpris med omkostninger</span>
            </p>

            {perMaaned !== null && (
                <p className="matchkort__maaned">
                    ≈ {kroner(perMaaned)}
                    <span>per måned med lån og felleskostnader</span>
                </p>
            )}

            <div className="matchkort__merker">
                <span className="badge badge--sun">Sol fra {bolig.sol.toLowerCase()}</span>
                <span className="badge badge--info">{bolig.utsikt}</span>
            </div>

            {match !== undefined && (
            <div className="matchkort__match">
                <div className="matchstolpe" aria-hidden="true">
                    <span style={{ width: `${match}%` }} />
                </div>
                <span className="matchkort__prosent">{match} % match</span>
            </div>
            )}

            {grunner.length > 0 && (
            <ul className="matchkort__grunner" aria-label="Hvorfor">
                {grunner.map((g) => (
                    <li key={g.tekst} className={g.oppfylt ? "er-oppfylt" : ""}>
                        <span className="matchkort__ikon">{g.oppfylt ? <Hake /> : <Kryss />}</span>
                        {g.tekst}
                    </li>
                ))}
            </ul>
            )}

            <div className="matchkort__handling">
                <Lenke til={lenke} className="knapp knapp--primar knapp--liten" aria-label={`Se ${type}`}>
                    Se boligen
                </Lenke>
                <button type="button" className="knapp knapp--lenke matchkort__spor" onClick={() => apneChat(bolig.enhetsnummer)}>
                    Spør om boligen
                </button>
                {onVis && (
                    <button type="button" className="knapp knapp--lenke matchkort__spor" onClick={() => onVis(bolig.enhetsnummer)}>
                        Vis i fasaden
                    </button>
                )}
            </div>
        </li>
    );
}
