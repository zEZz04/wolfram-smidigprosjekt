import { Hake } from "../landing/Ikoner.jsx";

// Chip (valgknapp) etter README kapittel 7.
// flervalg = true gir aria-pressed (av/på), ellers er den en radioknapp.
export default function Chip({ valgt, flervalg = false, onClick, children }) {
    return (
        <button
            type="button"
            className="chip"
            role={flervalg ? undefined : "radio"}
            aria-checked={flervalg ? undefined : valgt}
            aria-pressed={flervalg ? valgt : undefined}
            onClick={onClick}
        >
            <Hake />
            {children}
        </button>
    );
}