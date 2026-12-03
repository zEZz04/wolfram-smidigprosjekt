import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

// En liten ruter uten ekstra bibliotek. Sidene ligger på vanlige stier (/sporsmal, /treff),
// og nginx sender alle ukjente stier til index.html (se nginx.conf).

const HENDELSE = "boligvelgeren:navigasjon";

function byttSide(sti) {
    window.history.pushState({}, "", sti);
    // flushSync gjør at React tegner den nye siden med en gang, så overgangen får riktig «etter»-bilde
    flushSync(() => window.dispatchEvent(new Event(HENDELSE)));
    window.scrollTo(0, 0);
}

export function gaaTil(sti) {
    if (sti === window.location.pathname) return;
    const roligBevegelse = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Myk overgang mellom sidene i nettlesere som støtter View Transitions, ellers bytter vi direkte
    if (document.startViewTransition && !roligBevegelse) {
        document.startViewTransition(() => byttSide(sti));
    } else {
        byttSide(sti);
    }
}

export function useSti() {
    const [sti, setSti] = useState(window.location.pathname);

    useEffect(() => {
        const oppdater = () => setSti(window.location.pathname);
        window.addEventListener("popstate", oppdater);
        window.addEventListener(HENDELSE, oppdater);
        return () => {
            window.removeEventListener("popstate", oppdater);
            window.removeEventListener(HENDELSE, oppdater);
        };
    }, []);

    return sti;
}

// Vanlig <a>, men bytter side uten å laste hele nettsiden på nytt
export function Lenke({ til, onClick, children, ...resten }) {
    const vedKlikk = (e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        gaaTil(til);
    };

    return (
        <a href={til} onClick={vedKlikk} {...resten}>
            {children}
        </a>
    );
}
