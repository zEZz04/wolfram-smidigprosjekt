import { useState } from "react";
import "./Raadkalkulator.css";
import { LEDIGE } from "../../data/boliger.js";
import { BUDSJETT, kroner } from "../../svar.js";
import { budsjettFor, maksKjopesum } from "../../lan.js";

// «Usikker? Regn ut hva du har råd til» under budsjettvalgene i spørsmål 1 (skisse C).
// Foreslår et budsjettvalg, som kjøperen kan ta i bruk med én knapp. Ingenting sendes noe sted.
// onVelg(verdi): setter budsjettet i spørsmål 1.
export default function Raadkalkulator({ onVelg }) {
    const [inntekt, setInntekt] = useState("");
    const [gjeld, setGjeld] = useState("");
    const [egenkapital, setEgenkapital] = useState("");

    const tall = (v) => Math.max(0, Number(String(v).replace(/\s/g, "")) || 0);
    const klar = tall(inntekt) > 0 && tall(egenkapital) > 0;
    const { maksLan, egenkapitalGrense, maksPris } = maksKjopesum({
        inntekt: tall(inntekt),
        gjeld: tall(gjeld),
        egenkapital: tall(egenkapital),
    });
    const forslag = budsjettFor(maksPris, BUDSJETT);
    const antall = LEDIGE.filter((b) => b.totalpris <= maksPris).length;

    return (
        <details className="raad">
            <summary className="raad__tittel">Usikker? Regn ut hva du har råd til</summary>

            <div className="raad__innhold">
                <div className="raad__felter">
                    <Felt id="inntekt" etikett="Årsinntekt før skatt" verdi={inntekt} onEndre={setInntekt} />
                    <Felt id="gjeld" etikett="Annen gjeld" verdi={gjeld} onEndre={setGjeld} />
                    <Felt id="egenkapital-raad" etikett="Egenkapital" verdi={egenkapital} onEndre={setEgenkapital} />
                </div>
                <p className="raad__hjelp">Kjøper dere sammen? Legg sammen inntektene. Studielån, billån og forbrukslån er annen gjeld.</p>

                {klar && (
                    <div className="raad__resultat" aria-live="polite">
                        <p className="raad__overskrift">Du kan trolig kjøpe bolig for opptil</p>
                        <p className="raad__belop">{kroner(maksPris)}</p>
                        <dl className="raad__deler">
                            <div>
                                <dt>Maks lån (5 × inntekt − gjeld)</dt>
                                <dd>{kroner(maksLan)}</dd>
                            </div>
                            <div>
                                <dt>+ egenkapital</dt>
                                <dd>{kroner(tall(egenkapital))}</dd>
                            </div>
                            <div>
                                <dt>Grense med 10 % egenkapital</dt>
                                <dd>{kroner(egenkapitalGrense)}</dd>
                            </div>
                        </dl>
                        <p className="raad__antall">
                            <strong>
                                {antall === 1 ? "1 ledig bolig" : `${antall} ledige boliger`} i prosjektet er innenfor.
                            </strong>{" "}
                            Nærmeste budsjettvalg er «{forslag.tekst}».
                        </p>
                        <button type="button" className="knapp knapp--sekundar knapp--liten" onClick={() => onVelg(forslag.verdi)}>
                            Bruk «{forslag.tekst}» som budsjett
                        </button>
                        <p className="raad__merknad">
                            Et anslag, ikke et lånetilbud. Det er banken som avgjør hvor mye du kan låne. Tallene lagres ikke.
                        </p>
                    </div>
                )}
            </div>
        </details>
    );
}

function Felt({ id, etikett, verdi, onEndre }) {
    return (
        <div className="raad__felt">
            <label htmlFor={id}>{etikett}</label>
            <div className="raad__input">
                <input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="10000"
                    placeholder="0"
                    value={verdi}
                    onChange={(e) => onEndre(e.target.value)}
                />
                <span aria-hidden="true">kr</span>
            </div>
        </div>
    );
}
