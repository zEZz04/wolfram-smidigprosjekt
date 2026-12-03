import { useState } from "react";
import "./Megler.css";
import "./Bekreftelse.css";
import "../components/MeglerSkjema/MeglerSkjema.css";
import Header from "../components/Header/Header.jsx";
import { KVITTERING } from "../components/SendValg/SendValg.jsx";
import { Lenke } from "../navigasjon.jsx";
import { kroner } from "../svar.js";

// Skjerm 8 i README: «Bekreftelse». Vises etter at kjøperen har sendt valget, med «Hva skjer nå?» i tre steg.

const NESTE = [
    { tittel: "Megleren går gjennom valgene", tekst: "Når fristen er ute, ser megleren på alle valgene som er sendt inn." },
    {
        tittel: "Boligene fordeles etter prioritet",
        tekst: "Du får tilbud på den høyest rangerte boligen på listen din som fortsatt er ledig når det er din tur.",
    },
    { tittel: "Du bestemmer deg", tekst: "Megleren tar kontakt. Ingenting er bindende før du signerer kjøpekontrakten." },
];

export default function Bekreftelse() {
    const [kvittering] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem(KVITTERING));
        } catch {
            return null;
        }
    });

    return (
        <>
            <Header alltidBakgrunn />
            <main className="megler bekreftelse">
                <div className="beholder bekreftelse__beholder">
                    {!kvittering ? (
                        <div className="bekreftelse__tom">
                            <h1 className="megler__tittel">Ingen valg er sendt ennå</h1>
                            <p>Sett favorittene i prioritert rekkefølge og send valget fra favorittsiden.</p>
                            <Lenke className="knapp knapp--primar" til="/favoritter">
                                Til favorittene
                            </Lenke>
                        </div>
                    ) : (
                        <>
                            <div className="meglerskjema__sendt bekreftelse__topp" role="status">
                                <svg className="meglerskjema__hake" viewBox="0 0 52 52" aria-hidden="true">
                                    <circle className="meglerskjema__sirkel" cx="26" cy="26" r="24" />
                                    <path className="meglerskjema__strek" d="M15 27l7 7 15-16" />
                                </svg>
                                <h1 className="megler__tittel">Valget ditt er sendt</h1>
                                <p>
                                    Megleren har fått {kvittering.boliger.length} {kvittering.boliger.length === 1 ? "bolig" : "boliger"} i den rekkefølgen
                                    du valgte, og svarer deg på {kvittering.kontakt}.
                                </p>
                                <p className="meglerskjema__referanse">
                                    Referanse: {kvittering.referanse}
                                    {kvittering.mottatt &&
                                        `, sendt ${new Date(kvittering.mottatt).toLocaleString("nb-NO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}`}
                                </p>
                            </div>

                            <div className="bekreftelse__oppsett">
                                <section className="megler__kort" aria-labelledby="bekreftelse-valg">
                                    <h2 className="bekreftelse__undertittel" id="bekreftelse-valg">
                                        Din prioritering
                                    </h2>
                                    <ol className="sendvalg__liste bekreftelse__liste">
                                        {kvittering.boliger.map((b) => (
                                            <li key={b.enhet}>
                                                <Lenke til={`/bolig/${b.enhet}`}>
                                                    {b.type} {b.enhet}
                                                </Lenke>
                                                <span className="sendvalg__pris">{kroner(b.totalpris)}</span>
                                            </li>
                                        ))}
                                    </ol>
                                    <p className="bekreftelse__endre">
                                        Vil du endre rekkefølgen? <Lenke til="/favoritter">Gå til favorittene</Lenke> og send på nytt før fristen.
                                    </p>
                                </section>

                                <section aria-labelledby="bekreftelse-neste">
                                    <h2 className="bekreftelse__undertittel" id="bekreftelse-neste">
                                        Hva skjer nå?
                                    </h2>
                                    <ol className="bekreftelse__steg">
                                        {NESTE.map((s, i) => (
                                            <li key={s.tittel} style={{ "--i": i }}>
                                                <span className="slik__nr">{i + 1}</span>
                                                <div>
                                                    <h3>{s.tittel}</h3>
                                                    <p>{s.tekst}</p>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                    <Lenke className="knapp knapp--sekundar" til="/megler">
                                        Snakk med megler
                                    </Lenke>
                                </section>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </>
    );
}
