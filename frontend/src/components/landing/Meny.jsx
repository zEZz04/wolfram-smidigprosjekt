import { useEffect, useState } from "react";
import { LogoMerke } from "./Ikoner.jsx";

const LENKER = [
    { id: "maal", tekst: "Målet" },
    { id: "i-dag", tekst: "Hvorfor" },
    { id: "slik-fungerer-det", tekst: "Slik fungerer det" },
    { id: "prinsipper", tekst: "Prinsipper" },
    { id: "om", tekst: "Om prosjektet" },
];

export default function Meny() {
    const [scrollet, setScrollet] = useState(false);
    const [aapen, setAapen] = useState(false);
    const [aktiv, setAktiv] = useState("");

    // Menyen får bakgrunn når man har scrollet litt ned
    useEffect(() => {
        const oppdater = () => setScrollet(window.scrollY > 12);
        oppdater();
        window.addEventListener("scroll", oppdater, { passive: true });
        return () => window.removeEventListener("scroll", oppdater);
    }, []);

    // Marker lenken til seksjonen man ser på
    useEffect(() => {
        if (!("IntersectionObserver" in window)) return;
        const observer = new IntersectionObserver(
            (oppforinger) => {
                oppforinger.forEach((o) => {
                    if (o.isIntersecting) setAktiv(o.target.id);
                });
            },
            { rootMargin: "-45% 0px -50% 0px" },
        );
        LENKER.forEach(({ id }) => {
            const seksjon = document.getElementById(id);
            if (seksjon) observer.observe(seksjon);
        });
        return () => observer.disconnect();
    }, []);

    // Lås scrolling bak mobilmenyen, og lukk den med Escape
    useEffect(() => {
        document.body.style.overflow = aapen ? "hidden" : "";
        const vedTast = (e) => e.key === "Escape" && setAapen(false);
        window.addEventListener("keydown", vedTast);
        return () => window.removeEventListener("keydown", vedTast);
    }, [aapen]);

    const lukk = () => setAapen(false);

    return (
        <header className={`meny${scrollet ? " meny--scrollet" : ""}${aapen ? " meny--aapen" : ""}`}>
            <div className="beholder meny__rad">
                <a href="#topp" className="logo" onClick={lukk}>
                    <LogoMerke />
                    <span>Boligvelgeren</span>
                </a>

                <nav id="hovedmeny" className="meny__nav" aria-label="Hovedmeny">
                    <ul>
                        {LENKER.map(({ id, tekst }) => (
                            <li key={id}>
                                <a
                                    href={`#${id}`}
                                    className={`meny__lenke${aktiv === id ? " meny__lenke--aktiv" : ""}`}
                                    aria-current={aktiv === id ? "true" : undefined}
                                    onClick={lukk}
                                >
                                    {tekst}
                                </a>
                            </li>
                        ))}
                    </ul>
                    {/* TODO: pek til siden med de tre spørsmålene når den er laget */}
                    <a className="knapp knapp--primar knapp--liten" href="#slik-fungerer-det" onClick={lukk}>
                        Finn din bolig
                    </a>
                </nav>

                <button
                    type="button"
                    className="meny__burger"
                    aria-expanded={aapen}
                    aria-controls="hovedmeny"
                    onClick={() => setAapen((a) => !a)}
                >
                    <span />
                    <span />
                    <span />
                    <span className="sr-only">{aapen ? "Lukk meny" : "Åpne meny"}</span>
                </button>
            </div>
        </header>
    );
}