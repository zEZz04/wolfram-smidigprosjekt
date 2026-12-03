import useSynlig from "../../hooks/useSynlig.js";
import VarselBoks from "./VarselBoks.jsx";

const STEG = [
    {
        tittel: "Du får beskjed",
        tekst: "Når salget åpner, får du beskjed om at du kan velge bolig.",
    },
    {
        tittel: "Svar på tre spørsmål",
        tekst: "Faste valg i stedet for glidebrytere. Det tar ikke lang tid.",
        merke: "Uten innlogging",
    },
    {
        tittel: "Se og sammenlign",
        tekst: "Boligene som passer lyser opp i fasaden. Sammenlign bare det som skiller dem.",
    },
    {
        tittel: "Ranger og send",
        tekst: "Sett favorittene i prioritert rekkefølge og send valget. Boligene fordeles etter prioritet.",
        merke: "Innen fristen",
    },
];

export default function SlikFungerer() {
    const ref = useSynlig(0.25);

    return (
        <section className="slik" id="slik-fungerer-det" ref={ref}>
            <div className="beholder">
                <p className="eyebrow vis">Slik fungerer det</p>
                <h2 className="seksjon__tittel vis" style={{ "--i": 1 }}>
                    Fire steg fra interesse til valgt bolig.
                </h2>

                <div className="slik__spor">
                    <span className="slik__linje" aria-hidden="true" />
                    <ol className="slik__liste">
                        {STEG.map((s, i) => (
                            <li className="slik__steg vis" style={{ "--i": i + 1 }} key={s.tittel}>
                                <span className="slik__nr">{i + 1}</span>
                                <h3>{s.tittel}</h3>
                                <p>{s.tekst}</p>
                                {s.merke && <span className="slik__merke">{s.merke}</span>}
                            </li>
                        ))}
                    </ol>
                </div>

                <VarselBoks />
            </div>
        </section>
    );
}