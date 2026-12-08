import { useState } from "react";
import { BOLIGER } from "../../data/boliger.js";
import Chip from "../Chip/Chip.jsx";

// Boligene fra boliger.csv. Leilighetene tegnes som bygget, resten som hus foran.
const LEILIGHETER = BOLIGER.filter((b) => b.type === "Leilighet");
const ETASJER = [...new Set(LEILIGHETER.map((b) => b.etasje))].sort((a, b) => b - a);
const HUSGRUPPER = ["Rekkehus", "Tomannsbolig", "Enebolig"]
    .map((type) => ({ type, boliger: BOLIGER.filter((b) => b.type === type) }))
    .filter((g) => g.boliger.length > 0);

// Valgene for antall soverom, samme som spørsmål 2 (SOVEROM i svar.js). 4 betyr "4 eller flere".
// Soverom = antall rom minus stuen, likt som på boligsiden og i backend.
const VALG = [1, 2, 3, 4];

function soveromFor(bolig) {
    return Math.max(bolig.rom - 1, 1);
}

function passerSoverom(bolig, soverom) {
    return soverom === 4 ? soveromFor(bolig) >= 4 : soveromFor(bolig) === soverom;
}

function statusFor(bolig, soverom) {
    if (bolig.status === "Solgt") return "solgt";
    if (bolig.status === "Reservert") return "reservert";
    return passerSoverom(bolig, soverom) ? "treff" : "ledig";
}

function Vindu({ bolig, soverom }) {
    return (
        <span
            // key-en (se under) gjør at animasjonen spilles av på nytt ved hvert valg
            className={`vindu vindu--${statusFor(bolig, soverom)}`}
            style={{ "--i": bolig.id }}
            title={`${bolig.enhet} · ${bolig.type} · ${soveromFor(bolig)} soverom · ${bolig.status}`}
        />
    );
}

export default function Fasade() {
    const [soverom, setSoverom] = useState(2);

    const treff = BOLIGER.filter((b) => b.status === "Ledig" && passerSoverom(b, soverom)).length;
    const soveromTekst = soverom === 4 ? "4 eller flere" : soverom;

    return (
        <figure className="fasade">
            <div className="fasade__himmel" aria-hidden="true">
                <span className="fasade__sol" />
                <span className="fasade__sky fasade__sky--1" />
                <span className="fasade__sky fasade__sky--2" />
            </div>

            <div
                className="fasade__prosjekt"
                role="img"
                aria-label={`Illustrasjon av prosjektet med ${BOLIGER.length} boliger. ${treff} ledige boliger har ${soveromTekst} soverom.`}
            >
                <div className="fasade__bygg">
                    <div className="fasade__tak" />
                    <div className="fasade__rutenett">
                        {ETASJER.map((etasje) =>
                            LEILIGHETER.filter((b) => b.etasje === etasje).map((b) => (
                                <Vindu key={`${b.id}-${soverom}`} bolig={b} soverom={soverom} />
                            )),
                        )}
                    </div>
                    <div className="fasade__inngang" />
                </div>

                <div className="fasade__nabolag">
                    {HUSGRUPPER.map((gruppe) => (
                        <div className={`fasade__husgruppe fasade__husgruppe--${gruppe.type.toLowerCase()}`} key={gruppe.type}>
                            {gruppe.boliger.map((b) => (
                                <div className="fasade__hus" key={b.id}>
                                    <span className="fasade__hustak" />
                                    <Vindu key={`${b.id}-${soverom}`} bolig={b} soverom={soverom} />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <figcaption className="fasade__panel">
                <span className="fasade__sporsmal">Hvor mange soverom trenger du?</span>

                <div className="fasade__valg" role="radiogroup" aria-label="Antall soverom">
                    {VALG.map((v) => (
                        <Chip key={v} valgt={soverom === v} onClick={() => setSoverom(v)}>
                            {v === 4 ? "4+" : v} soverom
                        </Chip>
                    ))}
                </div>

                <span className="fasade__treff" aria-live="polite">
          <span className="prikk prikk--treff" />
                    {treff === 1 ? "1 ledig bolig passer" : `${treff} ledige boliger passer`}
        </span>
                <span className="fasade__forklaring">
          <span className="prikk prikk--ledig" /> Ledig
          <span className="prikk prikk--reservert" /> Reservert
          <span className="prikk prikk--solgt" /> Solgt
        </span>
            </figcaption>
        </figure>
    );
}