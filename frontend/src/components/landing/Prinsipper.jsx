import useSynlig from "../../hooks/useSynlig.js";

// De fem reglene fra brukertesten, ordrett fra README kapittel 2
const PRINSIPPER = [
    {
        tittel: "Totalpris først.",
        tekst:
            "Vis alltid totalpris med omkostninger øverst, aldri bare prisen. Fire av fem testpersoner lette etter totalprisen.",
    },
    {
        tittel: "Bare forskjellene.",
        tekst:
            "En sammenligning viser maks fem rader, skjuler like verdier og markerer den beste verdien med en grønn «Bedre»-etikett.",
    },
    {
        tittel: "Si hva som binder.",
        tekst:
            "Trygghetsboksen står ved hver knapp som kan føles forpliktende, og den sier tydelig at visning og interesse er uforpliktende.",
    },
    { tittel: "Alltid en vei til et menneske.", tekst: "«Snakk med megler» ligger i toppen på hver side." },
    {
        tittel: "Faste valg i stedet for glidere.",
        tekst: "Sol vises med faste tidspunkter (morgen, ettermiddag, kveld), fordi solglideren forvirret testpersonene.",
    },
];

// Lyskjegle som følger musen over kortet
function flyttLys(e) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export default function Prinsipper() {
    const ref = useSynlig();

    return (
        <section className="prinsipper" id="prinsipper" ref={ref}>
            <div className="beholder">
                <p className="eyebrow vis">Fem regler fra brukertesten</p>
                <h2 className="seksjon__tittel vis" style={{ "--i": 1 }}>
                    Det kjøperne sa, ble reglene våre.
                </h2>
                <p className="seksjon__ingress vis" style={{ "--i": 2 }}>
                    Disse reglene gjelder alle skjermer. Bryter en endring en av dem, skal det diskuteres i teamet først.
                </p>

                <div className="prinsipper__grid">
                    {PRINSIPPER.map((p, i) => (
                        <div
                            className={`vis prinsipper__celle prinsipper__celle--${i + 1}`}
                            style={{ "--i": i + 2 }}
                            key={p.tittel}
                        >
                            <article className="prinsipp" onMouseMove={flyttLys}>
                                <span className="prinsipp__nr">{String(i + 1).padStart(2, "0")}</span>
                                <h3>{p.tittel}</h3>
                                <p>{p.tekst}</p>
                            </article>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}