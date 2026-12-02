// Små SVG-ikoner som brukes på landingssiden. Fargen følger teksten rundt (currentColor).

export function Pil() {
    return (
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
            <path
                d="M4 10h12m-5-5 5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function Hake() {
    return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
                d="m5 10.5 3.2 3L15 6.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function Kryss() {
    return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m6 6 8 8m0-8-8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
    );
}

export function LogoMerke() {
    return (
        <svg viewBox="0 0 40 40" aria-hidden="true">
            <rect width="40" height="40" rx="11" style={{ fill: "var(--fjord-900)" }} />
            <path
                d="M9 17 20 9l11 8"
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ stroke: "var(--sun-500)" }}
            />
            <rect x="12" y="19" width="7" height="6" rx="1.5" style={{ fill: "var(--fjord-500)" }} />
            <rect x="21" y="19" width="7" height="6" rx="1.5" style={{ fill: "var(--match-600)" }} />
            <rect x="12" y="27" width="7" height="6" rx="1.5" style={{ fill: "var(--fjord-500)" }} />
            <rect x="21" y="27" width="7" height="6" rx="1.5" style={{ fill: "var(--fjord-500)" }} />
        </svg>
    );
}