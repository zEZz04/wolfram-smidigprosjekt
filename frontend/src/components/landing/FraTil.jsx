import useSynlig from "../../hooks/useSynlig.js";
import { Hake, Kryss, Pil } from "./Ikoner.jsx";

const I_DAG = [
    "En prisliste i PDF",
    "Statiske plantegninger",
    "Vanskelig å se forskjellene på boligene",
    "Må ringe megler for enkle spørsmål",
    "En stor beslutning på usikkert grunnlag",
];

const MED_BOLIGVELGEREN = [
    "Tre spørsmål, og du ser hva som passer",
    "Boligene markert rett i fasaden",
    "Bare forskjellene, side om side",
    "Totalpris først, alltid",
    "En vei til et menneske når du trenger det",
];

export default function FraTil() {
    const ref = useSynlig();

    return (
        <section className="fratil" id="i-dag" ref={ref}>
            <div className="beholder">
                <div className="fratil__topp">
                    <div>
                        <p className="eyebrow vis">Hvorfor Boligvelgeren</p>
                        <h2 className="seksjon__tittel vis" style={{ "--i": 1 }}>
                            Fra PDF-jakt til et trygt valg.
                        </h2>
                    </div>
                    <p className="seksjon__ingress vis" style={{ "--i": 2 }}>
                        Kjøpere av nye boliger bruker mye tid på å forstå forskjellene mellom boligene. Vi samler alt på ett sted,
                        og viser bare det som betyr noe for deg.
                    </p>
                </div>

                <div className="fratil__grid">
                    <div className="vis" style={{ "--i": 2 }}>
                        <div className="fratil__kort fratil__kort--for">
                            <span className="fratil__etikett">I dag</span>
                            <ul className="fratil__liste">
                                {I_DAG.map((t, i) => (
                                    <li key={t} style={{ "--i": i }}>
                                        <span className="ikon ikon--kryss">
                                          <Kryss />
                                        </span>
                                        <span>
                                          <span className="stryk">{t}</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="fratil__pil vis" style={{ "--i": 3 }} aria-hidden="true">
                        <Pil />
                    </div>

                    <div className="vis" style={{ "--i": 4 }}>
                        <div className="fratil__kort fratil__kort--etter">
                            <span className="fratil__etikett">Med Boligvelgeren</span>
                            <ul className="fratil__liste">
                                {MED_BOLIGVELGEREN.map((t, i) => (
                                    <li key={t} style={{ "--i": i }}>
                                    <span className="ikon ikon--hake">
                                      <Hake />
                                    </span>
                                        <span>{t}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}