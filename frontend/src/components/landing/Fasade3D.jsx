import ProsjektModell from "../Prosjekt3D/ProsjektModell.jsx";
import { statusFor } from "./fasadeData.js";

// 3D-visningen av fasaden på forsiden. Selve modellen ligger i ProsjektModell, så den er lik
// på forsiden, treffsiden og boligsiden. Her lyser boligene med valgt antall soverom grønt.
export default function Fasade3D({ soverom, beskrivelse }) {
    return (
        <div className="fasade__3d" role="img" aria-label={beskrivelse}>
            <ProsjektModell statusFor={(bolig) => statusFor(bolig, soverom)} />

            <span className="fasade__hint" aria-hidden="true">
                Dra for å snu · scroll eller knip for å zoome
            </span>
        </div>
    );
}