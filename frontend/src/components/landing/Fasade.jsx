import { useState } from "react";

// Eksempeldata kun for illustrasjonen på forsiden (6 etasjer x 4 boliger = 24).
// Ekte boligdata hentes fra backend når boligvelgeren er på plass.
const ANTALL_ROM = [2, 3, 4, 3, 2, 4, 3, 2, 3, 2, 4, 3, 4, 3, 2, 3, 2, 3, 3, 4, 3, 4, 2, 2];
const SOLGT = new Set([1, 6, 9, 14, 19, 22]);
const VALG = [2, 3, 4];

export default function Fasade() {
    const [rom, setRom] = useState(3);

    const boliger = ANTALL_ROM.map((antall, i) => ({
        nr: i,
        rom: antall,
        status: SOLGT.has(i) ? "solgt" : antall === rom ? "treff" : "ledig",
    }));
    const treff = boliger.filter((b) => b.status === "treff").length;

    return (
        <figure className="fasade">
            <div className="fasade__himmel" aria-hidden="true">
                <span className="fasade__sol" />
                <span className="fasade__sky fasade__sky--1" />
                <span className="fasade__sky fasade__sky--2" />
            </div>

            <div
                className="fasade__bygg"
                role="img"
                aria-label={`Illustrasjon av et bygg med 24 boliger. ${treff} ledige boliger har ${rom} rom.`}
            >
                <div className="fasade__tak" />
                <div className="fasade__rutenett">
                    {boliger.map((b) => (
                        // key med antall rom gjør at animasjonen spilles av på nytt ved hvert valg
                        <span key={`${b.nr}-${rom}`} className={`vindu vindu--${b.status}`} style={{ "--i": b.nr }} />
                    ))}
                </div>
                <div className="fasade__inngang" />
            </div>

            <figcaption className="fasade__panel">
                <span className="fasade__sporsmal">Hvor mange rom trenger du?</span>
                <span className="fasade__merknad">Eksempel</span>

                <div className="fasade__valg" role="group" aria-label="Antall rom">
                    {VALG.map((v) => (
                        <button key={v} type="button" className="valg" aria-pressed={rom === v} onClick={() => setRom(v)}>
                            {v} rom
                        </button>
                    ))}
                </div>

                <span className="fasade__treff" aria-live="polite">
          <span className="prikk prikk--treff" />
                    {treff} ledige boliger passer
        </span>
                <span className="fasade__forklaring">
          <span className="prikk prikk--ledig" /> Ledig
          <span className="prikk prikk--solgt" /> Solgt
        </span>
            </figcaption>
        </figure>
    );
}