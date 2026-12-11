import { lazy, Suspense, useState } from "react";
import "../Nabolagskart/Kartbytte.css";
import "./PlantegningVisning.css";
import Plantegning from "./Plantegning.jsx";
import { Feilgrense, harWebGL } from "../Prosjekt3D/treD.jsx";

// 3D-plantegningen lastes først når noen trykker på «3D».
const Plantegning3D = lazy(() => import("./Plantegning3D.jsx"));

// Plantegningen med bryteren «Tegning | 3D». Tegningen er Plantegning slik den er i dag, og vises først.
export default function PlantegningVisning({ bolig }) {
    const [visning, setVisning] = useState("tegning"); // "tegning" eller "3d"
    const [melding, setMelding] = useState("");

    const tegning = <Plantegning bolig={bolig} />;

    function vis3D() {
        if (!harWebGL()) {
            setMelding("3D virker ikke på denne enheten. Du ser tegningen.");
            return;
        }
        setMelding("");
        setVisning("3d");
    }

    function visTegning() {
        setMelding("");
        setVisning("tegning");
    }

    function treDFeilet() {
        setVisning("tegning");
        setMelding("3D kunne ikke lastes. Du ser tegningen.");
    }

    // Hindrer at galleriet blar videre når man drar i 3D-modellen
    const stopp = (e) => e.stopPropagation();

    return (
        <div className="planvisning">
            <div className="kartbytte planvisning__bryter" role="radiogroup" aria-label="Visning av plantegningen">
                <button type="button" role="radio" aria-checked={visning === "tegning"} onClick={visTegning}>
                    Tegning
                </button>
                <button type="button" role="radio" aria-checked={visning === "3d"} onClick={vis3D}>
                    3D
                </button>
            </div>

            {melding && (
                <p className="planvisning__melding" role="status">
                    {melding}
                </p>
            )}

            {visning === "tegning" ? (
                tegning
            ) : (
                <Feilgrense onFeil={treDFeilet} reserve={tegning}>
                    <Suspense fallback={tegning}>
                        <div
                            className="planvisning__3d"
                            role="img"
                            aria-label={`3D-illustrasjon av plantegningen: ${bolig.rom - 1} soverom, ${String(bolig.m2).replace(".", ",")} m², sol fra ${bolig.sol.toLowerCase()}`}
                            onPointerDown={stopp}
                            onPointerUp={stopp}
                            onKeyDown={stopp}
                        >
                            <Plantegning3D bolig={bolig} />
                            <span className="planvisning__hint" aria-hidden="true">
                                Dra for å snu · Illustrasjon, ikke ekte plantegning
                            </span>
                        </div>
                    </Suspense>
                </Feilgrense>
            )}
        </div>
    );
}