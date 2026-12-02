import { useState } from "react";
import { BOLIGER } from "../../data/boliger.js";
import Chip from "../Chip/Chip.jsx";

// Boligene fra boliger.csv. Leilighetene tegnes som bygget, resten som hus foran.
const LEILIGHETER = BOLIGER.filter((b) => b.type === "Leilighet");
const ETASJER = [...new Set(LEILIGHETER.map((b) => b.etasje))].sort((a, b) => b - a);
const HUSGRUPPER = ["Rekkehus", "Tomannsbolig", "Enebolig"]
    .map((type) => ({ type, boliger: BOLIGER.filter((b) => b.type === type) }))
    .filter((g) => g.boliger.length > 0);

// Valgene for antall rom. 5 betyr "5 eller flere".
const VALG = [2, 3, 4, 5];

function passerRom(bolig, rom) {
    return rom === 5 ? bolig.rom >= 5 : bolig.rom === rom;
}

function statusFor(bolig, rom) {
    if (bolig.status === "Solgt") return "solgt";
    if (bolig.status === "Reservert") return "reservert";
    return passerRom(bolig, rom) ? "treff" : "ledig";
}

function Vindu({ bolig, rom }) {
    return (
        <span
            // key-en (se under) gjør at animasjonen spilles av på nytt ved hvert valg
            className={`vindu vindu--${statusFor(bolig, rom)}`}
            style={{ "--i": bolig.id }}
            title={`${bolig.enhet} · ${bolig.type} · ${bolig.rom} rom · ${bolig.status}`}
        />
    );
}

export default function Fasade() {
    const [rom, setRom] = useState(3);

    const treff = BOLIGER.filter((b) => b.status === "Ledig" && passerRom(b, rom)).length;
    const romTekst = rom === 5 ? "5 eller flere" : rom;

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
                aria-label={`Illustrasjon av prosjektet med ${BOLIGER.length} boliger. ${treff} ledige boliger har ${romTekst} rom.`}
            >
                <div className="fasade__bygg">
                    <div className="fasade__tak" />
                    <div className="fasade__rutenett">
                        {ETASJER.map((etasje) =>
                            LEILIGHETER.filter((b) => b.etasje === etasje).map((b) => (
                                <Vindu key={`${b.id}-${rom}`} bolig={b} rom={rom} />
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
                                    <Vindu key={`${b.id}-${rom}`} bolig={b} rom={rom} />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <figcaption className="fasade__panel">
                <span className="fasade__sporsmal">Hvor mange rom trenger du?</span>

                <div className="fasade__valg" role="radiogroup" aria-label="Antall rom">
                    {VALG.map((v) => (
                        <Chip key={v} valgt={rom === v} onClick={() => setRom(v)}>
                            {v === 5 ? "5+" : v} rom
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