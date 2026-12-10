import { useState } from "react";
import "./Beliggenhet.css";
import Nabolagskart from "../Nabolagskart/Nabolagskart.jsx";
import ProsjektVisning from "../Prosjekt3D/ProsjektVisning.jsx";
import Nabolagskart3D from "../Nabolagskart/Nabolagskart3D.jsx";
import Kartbytte from "../Nabolagskart/Kartbytte.jsx";
import { Lenke } from "../../navigasjon.jsx";
import { adresseFor, gange, KATEGORIER, POSTSTED, STEDER } from "../../nabolag.js";

// «Beliggenhet» på boligsiden: adresse, hvor i prosjektet boligen ligger (3D med etasjevelger), og nabolagskartet.
// Adressen og kartet er fiktive (se src/nabolag.js).

const NAERMEST = ["buss", "butikk", "barnehage", "skole"];

export default function Beliggenhet({ bolig }) {
    const [valgt, setValgt] = useState(null);
    const [tredje, setTredje] = useState(true);
    const adresse = adresseFor(bolig);

    return (
        <section className="bolig__seksjon beliggenhet">
            <h2>Beliggenhet</h2>

            <p className="beliggenhet__adresse">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                    <circle cx="12" cy="9.5" r="2.5" />
                </svg>
                <span>
                    <strong>
                        {adresse.gate}, {POSTSTED}
                    </strong>
                    {adresse.tillegg && <span>{adresse.tillegg}</span>}
                    <small>Fiktiv adresse i prototypen</small>
                </span>
            </p>

            <h3 className="beliggenhet__undertittel">Hvor i prosjektet {bolig.enhetsnummer} ligger</h3>
            <ProsjektVisning bolig={bolig} />

            <h3 className="beliggenhet__undertittel">Nærmeste steder</h3>
            <div className="beliggenhet__oppsett">
                <ul className="beliggenhet__naer" aria-label="Nærmeste steder">
                    {NAERMEST.map((id) => {
                        const sted = STEDER.find((s) => s.id === id);
                        return (
                            <li key={id}>
                                <button type="button" aria-pressed={valgt === id} onClick={() => setValgt(valgt === id ? null : id)}>
                                    <span>
                                        <strong>{KATEGORIER[sted.kategori]}</strong>
                                        <small>{sted.navn}</small>
                                    </span>
                                    <span className="beliggenhet__tid">{gange(sted, bolig).minutter} min</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className="beliggenhet__kart">
                <Kartbytte tredje={tredje} onBytt={setTredje} />
                {tredje ? (
                    <Nabolagskart3D steder={STEDER} valgt={valgt} onVelg={setValgt} fremhevet={null} bolig={bolig} />
                ) : (
                    <Nabolagskart steder={STEDER} valgt={valgt} onVelg={setValgt} fremhevet={null} bolig={bolig} />
                )}
            </div>
            <p className="beliggenhet__merknad">
                Trykk på et sted for å se gangveien fra døra di. Illustrasjon, ikke ekte kart.{" "}
                <Lenke til={`/nabolaget?enhet=${bolig.enhetsnummer}`} className="beliggenhet__lenke">
                    Se hele nabolaget med buss- og togtider
                </Lenke>
            </p>
        </section>
    );
}
