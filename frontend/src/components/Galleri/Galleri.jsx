import { useRef, useState } from "react";
import "./Galleri.css";
import PlantegningVisning from "../Plantegning/PlantegningVisning.jsx";

// Bildegalleri på boligsiden. Bla med pilene, piltastene, ved å sveipe eller ved å trykke på et lite bilde.
// Plantegningen ligger sist, så kjøperen finner den på samme sted som bildene.
export default function Galleri({ bolig, bilder }) {
    const lysbilder = [...bilder, { plan: true, tekst: "Plantegning" }];
    const [valgt, setValgt] = useState(0);
    const [retning, setRetning] = useState(1);
    const startX = useRef(null);
    const antall = lysbilder.length;
    const naa = lysbilder[valgt];

    function ga(til) {
        const neste = (til + antall) % antall;
        setRetning(til > valgt ? 1 : -1);
        setValgt(neste);
    }

    function vedTast(e) {
        if (e.key === "ArrowRight") ga(valgt + 1);
        if (e.key === "ArrowLeft") ga(valgt - 1);
    }

    // Sveip på mobil: mer enn 40 px til siden bytter bilde
    function vedSlipp(e) {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 40) ga(valgt + (dx < 0 ? 1 : -1));
    }

    return (
        <section className="galleri" aria-roledescription="bildegalleri" aria-label={`Bilder av ${bolig.enhetsnummer}`}>
            <div
                className="galleri__scene"
                tabIndex={0}
                onKeyDown={vedTast}
                onPointerDown={(e) => (startX.current = e.clientX)}
                onPointerUp={vedSlipp}
                onPointerCancel={() => (startX.current = null)}
            >
                <figure key={valgt} className={`galleri__bilde${retning < 0 ? " galleri__bilde--tilbake" : ""}`}>
                    {naa.plan ? (
                        <div className="galleri__plan">
                            <PlantegningVisning bolig={bolig} />
                        </div>
                    ) : (
                        <img src={naa.src} alt={`Illustrasjon: ${naa.tekst.toLowerCase()} i en ${bolig.boligtype.toLowerCase()} av samme type som ${bolig.enhetsnummer}`} draggable="false" />
                    )}
                    {!naa.plan && <figcaption>Illustrasjon · {naa.tekst}</figcaption>}
                </figure>

                <button type="button" className="galleri__pil galleri__pil--forrige" onClick={() => ga(valgt - 1)} aria-label="Forrige bilde">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
                <button type="button" className="galleri__pil galleri__pil--neste" onClick={() => ga(valgt + 1)} aria-label="Neste bilde">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                </button>
                <span className="galleri__teller" aria-live="polite">
                    {valgt + 1} av {antall}
                </span>
            </div>

            <ul className="galleri__miniatyrer">
                {lysbilder.map((b, i) => (
                    <li key={i}>
                        <button
                            type="button"
                            className="galleri__miniatyr"
                            aria-current={i === valgt}
                            aria-label={`Vis ${b.tekst.toLowerCase()}`}
                            onClick={() => ga(i)}
                        >
                            {b.plan ? <span className="galleri__plan-ikon">Plan</span> : <img src={b.src} alt="" loading="lazy" />}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
