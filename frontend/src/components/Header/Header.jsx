import { useEffect, useState } from "react";
import { Hjerte } from "../landing/Ikoner.jsx";
import { Lenke } from "../../navigasjon.jsx";
import { useFavoritter } from "../../favoritter.js";
import { fornavn, loggUt, useBruker } from "../../bruker.js";

// Header etter README kapittel 7. Står på alle sider.
const LENKER = [
    { href: "/sporsmal", tekst: "Boligene" },
    { href: "/nabolaget", tekst: "Nabolaget" },
    { href: "/#slik-fungerer-det", tekst: "Slik kjøper du nybygg" },
];

export default function Header({ alltidBakgrunn = false, antallFavoritter }) {
    // Uten tall fra siden viser vi antall favoritter som er lagret i nettleseren
    const lagrede = useFavoritter();
    const antall = antallFavoritter ?? lagrede.length;
    const [scrollet, setScrollet] = useState(false);
    const [aapen, setAapen] = useState(false);
    // undefined mens vi sjekker innloggingen, så knappen ikke blinker fra «Logg inn» til navnet
    const bruker = useBruker();
    const her = window.location.pathname;
    const tilInnlogging = her === "/" || her.startsWith("/logg-inn") || her.startsWith("/opprett-bruker")
        ? "/logg-inn"
        : `/logg-inn?neste=${encodeURIComponent(her + window.location.search)}`;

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
                                {/* Lenker til egne sider bytter med myk overgang. Lenker med # er vanlige ankerlenker. */}
                                {l.href.startsWith("/") && !l.href.includes("#") ? (
                                    <Lenke til={l.href} className="header__lenke" onClick={lukk}>
                                        {l.tekst}
                                    </Lenke>
                                ) : (
                                    <a href={l.href} className="header__lenke" onClick={lukk}>
                                        {l.tekst}
                                    </a>
                                )}
                            </li>
                        ))}
                    </ul>

                    <div className="header__hoyre">
                        <Lenke til="/favoritter" className="header__favoritter" onClick={lukk}>
                            <Hjerte />
                            Favoritter
                            <span className="header__antall" aria-label={`${antall} lagret`}>
                {antall}
              </span>
                        </Lenke>
                        {bruker === null && (
                            <Lenke til={tilInnlogging} className="header__favoritter" onClick={lukk}>
                                Logg inn
                            </Lenke>
                        )}
                        {bruker && (
                            <span className="header__bruker">
                                <span className="header__navn">Hei, {fornavn(bruker)}</span>
                                <button
                                    type="button"
                                    className="header__loggut"
                                    onClick={() => {
                                        lukk();
                                        loggUt();
                                    }}
                                >
                                    Logg ut
                                </button>
                            </span>
                        )}
                        <Lenke className="knapp knapp--primar knapp--liten" til="/megler" onClick={lukk}>
                            Snakk med megler
                        </Lenke>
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