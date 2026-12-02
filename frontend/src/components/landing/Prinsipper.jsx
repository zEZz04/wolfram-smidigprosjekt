import useSynlig from "../../hooks/useSynlig.js";

// De fem reglene vi tok med oss fra brukertesten i designsprinten
const PRINSIPPER = [
    { tittel: "Totalpris først", tekst: "Prisen du faktisk skal betale står øverst og tydeligst, ikke gjemt i en PDF." },
    {
        tittel: "Bare forskjellene",
        tekst: "Når du sammenligner, viser vi det som skiller boligene, ikke alt som er likt.",
    },
    { tittel: "Si hva som binder", tekst: "Vi sier tydelig fra når et valg er bindende, og når du kan ombestemme deg." },
    { tittel: "Alltid vei til et menneske", tekst: "Står du fast, skal det alltid være lett å få snakke med noen." },
    {
        tittel: "Faste valg, ikke glidere",
        tekst: "Du velger mellom tydelige alternativer i stedet for å dra i glidebrytere.",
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
                    Vi testet prototypen med brukere i designsprinten. Hver regel under kommer fra noe de sa eller slet med.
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