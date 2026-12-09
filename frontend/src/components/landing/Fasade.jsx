import { Component, lazy, Suspense, useState } from "react";
import { BOLIGER } from "../../data/boliger.js";
import Chip from "../Chip/Chip.jsx";
import "../Nabolagskart/Kartbytte.css";
import { ETASJER, HUSGRUPPER, LEILIGHETER, VALG, passerSoverom, soveromFor, statusFor } from "./fasadeData.js";

// 3D-modellen lastes først når noen trykker på «3D». Da slipper alle andre å laste ned three.js.
const Fasade3D = lazy(() => import("./Fasade3D.jsx"));

// Sjekker om nettleseren kan vise 3D (WebGL).
function harWebGL() {
    try {
        const lerret = document.createElement("canvas");
        return Boolean(lerret.getContext("webgl2") || lerret.getContext("webgl"));
    } catch {
        return false;
    }
}

// Fanger feil i 3D-delen. Da vises tegningen i stedet for en tom eller ødelagt side.
class Feilgrense extends Component {
    state = { feil: false };

    static getDerivedStateFromError() {
        return { feil: true };
    }

    componentDidCatch() {
        this.props.onFeil();
    }

    render() {
        return this.state.feil ? this.props.reserve : this.props.children;
    }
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

// Tegningen vi hadde fra før. Den er uendret og er alltid det som vises først.
function Tegning({ soverom, beskrivelse }) {
    return (
        <>
            <div className="fasade__himmel" aria-hidden="true">
                <span className="fasade__sol" />
                <span className="fasade__sky fasade__sky--1" />
                <span className="fasade__sky fasade__sky--2" />
            </div>

            <div className="fasade__prosjekt" role="img" aria-label={beskrivelse}>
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
        </>
    );
}

export default function Fasade() {
    const [soverom, setSoverom] = useState(2);
    const [visning, setVisning] = useState("tegning"); // "tegning" eller "3d"
    const [melding, setMelding] = useState("");

    const treff = BOLIGER.filter((b) => b.status === "Ledig" && passerSoverom(b, soverom)).length;
    const soveromTekst = soverom === 4 ? "4 eller flere" : soverom;
    const beskrivelse = `Illustrasjon av prosjektet med ${BOLIGER.length} boliger. ${treff} ledige boliger har ${soveromTekst} soverom.`;

    function visTegning() {
        setVisning("tegning");
        setMelding("");
    }

    function vis3D() {
        if (!harWebGL()) {
            setMelding("3D virker ikke på denne enheten. Du ser tegningen.");
            return;
        }
        setMelding("");
        setVisning("3d");
    }

    function treDFeilet() {
        setVisning("tegning");
        setMelding("3D kunne ikke lastes. Du ser tegningen.");
    }

    const tegning = <Tegning soverom={soverom} beskrivelse={beskrivelse} />;

    return (
        <figure className="fasade">
            {/* Samme bryter som «3D | Flatt kart» på nabolagskartet (Kartbytte) */}
            <div className="kartbytte fasade__visning" role="radiogroup" aria-label="Visning av prosjektet">
                <button type="button" role="radio" aria-checked={visning === "tegning"} onClick={visTegning}>
                    Tegning
                </button>
                <button type="button" role="radio" aria-checked={visning === "3d"} onClick={vis3D}>
                    3D
                </button>
            </div>

            {visning === "tegning" ? (
                tegning
            ) : (
                <Feilgrense onFeil={treDFeilet} reserve={tegning}>
                    <Suspense
                        fallback={
                            <>
                                {tegning}
                                <span className="fasade__melding" role="status">
                                    Laster 3D …
                                </span>
                            </>
                        }
                    >
                        <Fasade3D soverom={soverom} beskrivelse={beskrivelse} />
                    </Suspense>
                </Feilgrense>
            )}

            {melding && (
                <span className="fasade__melding" role="status">
                    {melding}
                </span>
            )}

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