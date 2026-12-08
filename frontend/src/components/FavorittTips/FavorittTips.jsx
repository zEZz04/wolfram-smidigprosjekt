import { useEffect, useState } from "react";
import "./FavorittTips.css";
import { FAVORITT_TIPS, skjulTipsOmKonto } from "../../favoritter.js";
import { Kryss } from "../landing/Ikoner.jsx";
import { Lenke } from "../../navigasjon.jsx";

// En liten melding nede til venstre (chatten ligger til høyre):
//   etter første hjerte uten bruker, at favoritten bare ligger i denne nettleseren
//   etter innlogging, at favorittene fra nettleseren nå er lagret på kontoen
export default function FavorittTips() {
    const [type, setType] = useState(null);

    useEffect(() => {
        const vedTips = (e) => setType(e.detail?.type ?? null);
        window.addEventListener(FAVORITT_TIPS, vedTips);
        return () => window.removeEventListener(FAVORITT_TIPS, vedTips);
    }, []);

    // Bekreftelsen etter innlogging forsvinner av seg selv
    useEffect(() => {
        if (type !== "flyttet") return;
        const t = setTimeout(() => setType(null), 6000);
        return () => clearTimeout(t);
    }, [type]);

    if (!type) return null;

    const lukk = () => setType(null);
    const ikkeNaa = () => {
        skjulTipsOmKonto();
        lukk();
    };
    const her = window.location.pathname + window.location.search;

    return (
        <div className="favoritttips" role="status">
            <div className="favoritttips__innhold">
            {type === "flyttet" ? (
                <p className="favoritttips__tekst">
                    <strong>Favorittene dine er nå lagret på kontoen din.</strong>
                </p>
            ) : (
                <>
                    <p className="favoritttips__tekst">
                        <strong>Favoritten er lagret i denne nettleseren.</strong> Oppretter du en bruker, lagres favorittene på
                        kontoen din i stedet.
                    </p>
                    <div className="favoritttips__knapper">
                        <Lenke til={`/opprett-bruker?neste=${encodeURIComponent(her)}`} className="knapp knapp--primar knapp--liten" onClick={lukk}>
                            Opprett bruker
                        </Lenke>
                        <button type="button" className="knapp knapp--lenke" onClick={ikkeNaa}>
                            Ikke nå
                        </button>
                    </div>
                </>
            )}
            </div>
            <button type="button" className="favoritttips__lukk" onClick={lukk} aria-label="Lukk meldingen">
                <Kryss />
            </button>
        </div>
    );
}
