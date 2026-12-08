import { useState } from "react";
import "./Lanekalkulator.css";
import Chip from "../Chip/Chip.jsx";
import { Skjold } from "../landing/Ikoner.jsx";
import { kroner } from "../../svar.js";
import { AAR_VALG, MIN_EGENKAPITAL, RENTE_VALG, STANDARD_AAR, STANDARD_RENTE, manedskostnad } from "../../lan.js";

// «Hva koster boligen i måneden?» på boligsiden (skisse A).
// Egenkapital med glider (fra 10 % til 50 %), nedbetalingstid og rente med faste valg.
// Et anslag, ikke et lånetilbud.
const STEG = 25_000;

const prosent = (v) => String(v).replace(".", ",");

export default function Lanekalkulator({ totalpris, felleskostnader }) {
    const min = Math.ceil((totalpris * MIN_EGENKAPITAL) / STEG) * STEG;
    const maks = Math.round((totalpris * 0.5) / STEG) * STEG;
    const [egenkapital, setEgenkapital] = useState(min);
    const [aar, setAar] = useState(STANDARD_AAR);
    const [rente, setRente] = useState(STANDARD_RENTE);

    const ek = Math.min(Math.max(egenkapital, min), maks);
    const { lan, termin, totalt } = manedskostnad({ totalpris, felleskostnader, egenkapital: ek, rente, aar });

    return (
        <section className="bolig__seksjon lanekalkulator" id="kalkulator" aria-labelledby="kalkulator-tittel">
            <h2 id="kalkulator-tittel">Hva koster boligen i måneden?</h2>
            <p className="bolig__forklaring">Et anslag, så du vet hva du går til før du snakker med banken.</p>

            <div className="lanekalkulator__felt">
                <div className="lanekalkulator__rad">
                    <label htmlFor="egenkapital">Egenkapital</label>
                    <span className="lanekalkulator__verdi">
                        {kroner(ek)} <small>({Math.round((ek / totalpris) * 100)} %)</small>
                    </span>
                </div>
                <input
                    id="egenkapital"
                    type="range"
                    min={min}
                    max={maks}
                    step={STEG}
                    value={ek}
                    onChange={(e) => setEgenkapital(Number(e.target.value))}
                />
                <div className="lanekalkulator__grenser">
                    <span>{kroner(min)} (10 %)</span>
                    <span>{kroner(maks)} (50 %)</span>
                </div>
            </div>

            <div className="lanekalkulator__felt">
                <span className="lanekalkulator__etikett" id="aar-etikett">Nedbetalingstid</span>
                <div className="lanekalkulator__valg" role="radiogroup" aria-labelledby="aar-etikett">
                    {AAR_VALG.map((a) => (
                        <Chip key={a} valgt={aar === a} onClick={() => setAar(a)}>
                            {a} år
                        </Chip>
                    ))}
                </div>
            </div>

            <div className="lanekalkulator__felt">
                <span className="lanekalkulator__etikett" id="rente-etikett">Rente</span>
                <div className="lanekalkulator__valg" role="radiogroup" aria-labelledby="rente-etikett">
                    {RENTE_VALG.map((r) => (
                        <Chip key={r} valgt={rente === r} onClick={() => setRente(r)}>
                            {prosent(r)} %
                        </Chip>
                    ))}
                </div>
            </div>

            <dl className="lanekalkulator__resultat" aria-live="polite">
                <div>
                    <dt>Lån</dt>
                    <dd>{kroner(lan)}</dd>
                </div>
                <div>
                    <dt>Lån per måned</dt>
                    <dd>{kroner(termin)}</dd>
                </div>
                <div>
                    <dt>Totalt per måned</dt>
                    <dd className="lanekalkulator__totalt">{kroner(totalt)}</dd>
                    <small>med felleskostnader</small>
                </div>
            </dl>

            <div className="trygghet">
                <Skjold />
                <p>
                    <strong>Helt uforpliktende.</strong> Dette er et anslag, ikke et lånetilbud. Banken krever som hovedregel minst
                    10 % egenkapital, og ser på hele økonomien din før du får lån.
                </p>
            </div>
        </section>
    );
}
