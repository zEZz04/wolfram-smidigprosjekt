// Linjeikoner, 24 × 24, strek 2 px, avrundede ender (README kapittel 6).
// Fargen følger teksten rundt (currentColor).

const felles = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
};

export function Pil() {
    return (
        <svg {...felles} width="18" height="18">
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

export function Hake() {
    return (
        <svg {...felles}>
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}

export function Kryss() {
    return (
        <svg {...felles}>
            <path d="M18 6 6 18M6 6l12 12" />
        </svg>
    );
}

export function Hjerte() {
    return (
        <svg {...felles}>
            <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
        </svg>
    );
}

export function Skjold() {
    return (
        <svg {...felles}>
            <path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.7 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1Z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}