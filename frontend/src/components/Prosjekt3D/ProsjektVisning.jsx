import { lazy, Suspense, useState } from "react";
import "./Prosjekt3D.css";
import "../Nabolagskart/Kartbytte.css";
import "./ProsjektVisning.css";
import Prosjekt3D from "./Prosjekt3D.jsx";
import { Feilgrense, harWebGL } from "./treD.jsx";
import { gaaTil } from "../../navigasjon.jsx";

// 3D-modellen lastes først når noen trykker på «3D».
const ProsjektModell = lazy(() => import("./ProsjektModell.jsx"));

// Prosjektet på treffsiden og boligsiden, med bryteren «Tegning | 3D».
// «Tegning» er Prosjekt3D slik den er i dag (med etasjevelger), og er alltid det som vises først.
// «3D» er den samme 3D-modellen som på forsiden, der man kan snu og zoome.
// Tar imot de samme verdiene som Prosjekt3D: bolig, fremhev og onVelg.
export default function ProsjektVisning({ bolig = null, fremhev = null, onVelg = null }) {
    const [visning, setVisning] = useState("tegning"); // "tegning" eller "3d"
    const [melding, setMelding] = useState("");
    const valgtEnhet = bolig?.enhetsnummer ?? null;

    const tegning = <Prosjekt3D bolig={bolig} fremhev={fremhev} onVelg={onVelg} />;

    // Samme regler som i Prosjekt3D: solgt vises alltid som solgt, ellers lyser boligene som passer
    function statusFor(b) {
        if (b.enhet === valgtEnhet) return "valgt";
        if (b.status === "Solgt") return "solgt";
        if (fremhev?.includes(b.enhet)) return "treff";
        if (b.status === "Reservert") return "reservert";
        return "ledig";
    }

    // Trykk på en bolig: vis den i listen (treffsiden) eller gå til boligen (boligsiden)
    function apne(enhet) {
        if (onVelg) onVelg(enhet);
        else if (enhet !== valgtEnhet) gaaTil(`/bolig/${enhet}`);
    }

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

    const beskrivelse = [
        "3D-modell av prosjektet.",
        valgtEnhet && `${valgtEnhet} er markert med en nål.`,
        fremhev?.length && `${fremhev.length} boliger som passer deg lyser grønt.`,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div className="prosjektvisning">
            <div className="kartbytte prosjektvisning__bryter" role="radiogroup" aria-label="Visning av prosjektet">
                <button type="button" role="radio" aria-checked={visning === "tegning"} onClick={visTegning}>
                    Tegning
                </button>
                <button type="button" role="radio" aria-checked={visning === "3d"} onClick={vis3D}>
                    3D
                </button>
            </div>

            {melding && (
                <p className="prosjektvisning__melding" role="status">
                    {melding}
                </p>
            )}

            {visning === "tegning" ? (
                tegning
            ) : (
                <Feilgrense onFeil={treDFeilet} reserve={tegning}>
                    <Suspense fallback={tegning}>
                        <figure className="p3d prosjektvisning__3d">
                            <div className="prosjektvisning__lerret" role="img" aria-label={beskrivelse}>
                                <ProsjektModell statusFor={statusFor} onVelg={apne} />
                                <span className="prosjektvisning__hint" aria-hidden="true">
                                    Dra for å snu · scroll eller knip for å zoome
                                </span>
                            </div>

                            <figcaption className="p3d__tekst">
                                <span>
                                    Hele prosjektet i 3D. Trykk på en bolig for å {onVelg ? "vise den i listen" : "se den"}. Vil du se én
                                    etasje ovenfra, velg «Tegning».
                                </span>
                                <span className="p3d__forklaring" aria-hidden="true">
                                    {fremhev && (
                                        <>
                                            <i className="er-treff" /> Passer deg{" "}
                                        </>
                                    )}
                                    {bolig && (
                                        <>
                                            <i className="er-valgt" /> {onVelg ? "Valgt" : "Denne boligen"}{" "}
                                        </>
                                    )}
                                    <i className="er-ledig" /> Ledig <i className="er-reservert" /> Reservert{" "}
                                    <i className="er-solgt" /> Solgt
                                </span>
                            </figcaption>
                        </figure>
                    </Suspense>
                </Feilgrense>
            )}
        </div>
    );
}