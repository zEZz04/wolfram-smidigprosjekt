import { useEffect, useState } from "react";
import { Hjerte } from "../landing/Ikoner.jsx";

// Header etter README kapittel 7. Står på alle sider.
const LENKER = [
    { href: "/sporsmal", tekst: "Boligene" },
    { href: "#", tekst: "Nabolaget" }, // TODO: egen side for nabolaget
    { href: "/#slik-fungerer-det", tekst: "Slik kjøper du nybygg" },
];

export default function Header({ alltidBakgrunn = false, antallFavoritter = 0 }) {
    const [scrollet, setScrollet] = useState(false);
    const [aapen, setAapen] = useState(false);

    // Headeren får bakgrunn når man har scrollet litt ned
    useEffect(() => {
        const oppdater = () => setScrollet(window.scrollY > 12);
        oppdater();
        window.addEventListener("scroll", oppdater, { passive: true });
        return () => window.removeEventListener("scroll", oppdater);
    }, []);

    // Lås scrolling bak mobilmenyen, og lukk den med Escape
    useEffect(() => {
        document.body.style.overflow = aapen ? "hidden" : "";
        const vedTast = (e) => e.key === "Escape" && setAapen(false);
        window.addEventListener("keydown", vedTast);
        return () => window.removeEventListener("keydown", vedTast);
    }, [aapen]);

    const lukk = () => setAapen(false);
    const klasser = ["header", scrollet && "header--scrollet", alltidBakgrunn && "header--fast", aapen && "header--aapen"]
        .filter(Boolean)
        .join(" ");

    return (
        <header className={klasser}>
            <div className="beholder header__rad">
                <a href="/" className="logo" onClick={lukk}>
          <span className="logo__e" aria-hidden="true">
            E
          </span>
                    <span>Boligvelgeren</span>
                </a>

                <nav id="hovedmeny" className="header__nav" aria-label="Hovedmeny">
                    <ul className="header__lenker">
                        {LENKER.map((l) => (
                            <li key={l.tekst}>
                                <a href={l.href} className="header__lenke" onClick={lukk}>
                                    {l.tekst}
                                </a>
                            </li>
                        ))}
                    </ul>

                    <div className="header__hoyre">
                        {/* TODO: egen side for favoritter */}
                        <a href="#" className="header__favoritter" onClick={lukk}>
                            <Hjerte />
                            Favoritter
                            <span className="header__antall" aria-label={`${antallFavoritter} lagret`}>
                {antallFavoritter}
              </span>
                        </a>
                        <a className="knapp knapp--primar knapp--liten" href="/#megler" onClick={lukk}>
                            Snakk med megler
                        </a>
                    </div>
                </nav>

                <button
                    type="button"
                    className="header__burger"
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