import useSynlig from "../../hooks/useSynlig.js";

const DELMAAL = [
    {
        nr: "01",
        tittel: "Finne raskt",
        tekst: "Kjøperen ser med en gang hvilke boliger i prosjektet som er aktuelle for akkurat dem.",
    },
    {
        nr: "02",
        tittel: "Forstå forskjellene",
        tekst: "Etasje, sol, utsikt, plantegning og pris vist side om side, uten å lete gjennom PDF-er.",
    },
    {
        nr: "03",
        tittel: "Ta neste steg trygt",
        tekst: "Melde interesse eller rangere favorittene, og vite nøyaktig hva man har valgt.",
    },
];

export default function Maal() {
    const ref = useSynlig();

    return (
        <section className="maal" id="maal" ref={ref}>
            <div className="beholder">
                <p className="eyebrow vis">Hovedmålet med nettsiden</p>
                <h2 className="maal__sitat vis" style={{ "--i": 1 }}>
                    Vi vil gjøre det mulig for boligkjøpere å <mark>finne</mark>, <mark>sammenligne</mark> og{" "}
                    <mark>velge riktig bolig</mark> i et nytt prosjekt, og føle seg trygge nok til å ta neste steg.
                </h2>

                <div className="maal__grid">
                    {DELMAAL.map((d, i) => (
                        <div className="vis" style={{ "--i": i + 2 }} key={d.nr}>
                            <article className="maal__kort">
                                <span className="maal__nr">{d.nr}</span>
                                <h3>{d.tittel}</h3>
                                <p>{d.tekst}</p>
                            </article>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}