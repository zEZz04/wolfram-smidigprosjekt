import { lazy, Suspense, useState } from "react";
import "./Kartbytte.css";
import "./NabolagModell.css";
import Nabolagskart from "./Nabolagskart.jsx";
import Nabolagskart3D from "./Nabolagskart3D.jsx";
import { Feilgrense, harWebGL } from "../Prosjekt3D/treD.jsx";

// 3D-modellen av nabolaget lastes først når noen trykker på «3D-modell».
const NabolagModell = lazy(() => import("./NabolagModell.jsx"));

// Nabolagskartet med tre visninger: «3D» (tegningen vi hadde), «Flatt kart» og «3D-modell» (ekte 3D).
// Brukes på nabolagssiden og på boligsiden. Alle tre bruker de samme stedene, rutene og gangtidene.
// Tar imot de samme verdiene som Nabolagskart og Nabolagskart3D.
export default function Kartvisning({ steder, valgt, onVelg, fremhevet, bolig = null }) {
    const [visning, setVisning] = useState("tegning"); // "tegning", "flat" eller "modell"
    const [melding, setMelding] = useState("");
    const kart = { steder, valgt, onVelg, fremhevet, bolig };
    const tegning = <Nabolagskart3D {...kart} />;

    function velg(ny) {
        setMelding("");
        setVisning(ny);
    }

    function visModell() {
        if (!harWebGL()) {
            setMelding("3D-modellen virker ikke på denne enheten. Du ser 3D-tegningen.");
            setVisning("tegning");
            return;
        }
        velg("modell");
    }

    function modellFeilet() {
        setVisning("tegning");
        setMelding("3D-modellen kunne ikke lastes. Du ser 3D-tegningen.");
    }

    return (
        <>
            {melding && (
                <p className="nm3d__melding" role="status">
                    {melding}
                </p>
            )}

            {/* Samme bryter som før, med «3D-modell» som tredje valg */}
            <div className="kartbytte" role="radiogroup" aria-label="Kartvisning">
                <button type="button" role="radio" aria-checked={visning === "tegning"} onClick={() => velg("tegning")}>
                    3D
                </button>
                <button type="button" role="radio" aria-checked={visning === "flat"} onClick={() => velg("flat")}>
                    Flatt kart
                </button>
                <button type="button" role="radio" aria-checked={visning === "modell"} onClick={visModell}>
                    3D-modell
                </button>
            </div>

            {visning === "flat" && <Nabolagskart {...kart} />}
            {visning === "tegning" && tegning}
            {visning === "modell" && (
                <Feilgrense onFeil={modellFeilet} reserve={tegning}>
                    <Suspense fallback={tegning}>
                        <NabolagModell {...kart} />
                    </Suspense>
                </Feilgrense>
            )}
        </>
    );
}