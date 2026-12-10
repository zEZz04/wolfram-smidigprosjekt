import "./Plantegning.css";

// Enkel plantegning tegnet ut fra boligdataene: antall rom, kvadratmeter og solretning.
// Det er en illustrasjon, ikke en ekte tegning fra salgsoppgaven.

export const B = 320; // bredde i SVG-enheter
const VEGG = 3;

// Retningene vi kan finne i kolonnen "sol" i boliger.csv
const RETNINGER = {
    nord: [0, -1],
    sør: [0, 1],
    øst: [1, 0],
    vest: [-1, 0],
    sørvest: [-0.7, 0.7],
    sørøst: [0.7, 0.7],
};

export function solRetninger(sol) {
    const tekst = sol.toLowerCase();
    if (RETNINGER[tekst]) return [RETNINGER[tekst]];
    return tekst
        .split("/")
        .map((d) => RETNINGER[d.trim()])
        .filter(Boolean);
}

// Deler boligen i rom: stue og kjøkken til venstre, soverom til høyre, bad og entré nederst til høyre
export function lagRom(bolig) {
    const soverom = Math.max(bolig.rom - 1, 1);
    const hoyde = Math.round(B / (bolig.m2 > 120 ? 1.35 : 1.55));
    const stueB = Math.round(B * (soverom >= 3 ? 0.46 : 0.52));
    const hoyreB = B - stueB;
    const rom = [{ navn: "Stue og kjøkken", x: 0, y: 0, b: stueB, h: hoyde, stue: true }];

    const kolonner = soverom > 3 ? 2 : 1;
    const raderSoverom = Math.ceil(soverom / kolonner);
    const badH = Math.round(hoyde * (raderSoverom > 2 ? 0.24 : 0.3));
    const soveromH = (hoyde - badH) / raderSoverom;
    const kolB = hoyreB / kolonner;

    for (let i = 0; i < soverom; i++) {
        const k = i % kolonner;
        const r = Math.floor(i / kolonner);
        rom.push({ navn: `Soverom ${i + 1}`, x: stueB + k * kolB, y: r * soveromH, b: kolB, h: soveromH });
    }
    rom.push({ navn: "Bad", x: stueB, y: hoyde - badH, b: hoyreB * 0.5, h: badH });
    rom.push({ navn: "Entré", x: stueB + hoyreB * 0.5, y: hoyde - badH, b: hoyreB * 0.5, h: badH, entre: true });

    // Fordel kvadratmeterne etter areal på tegningen, så rommene får omtrentlige størrelser
    const total = B * hoyde;
    rom.forEach((r) => (r.m2 = Math.round(((r.b * r.h) / total) * bolig.m2)));
    return { rom, hoyde };
}

export default function Plantegning({ bolig, liten = false }) {
    const { rom, hoyde } = lagRom(bolig);
    const marg = 34;
    const solPiler = solRetninger(bolig.sol);
    const midtX = B / 2;
    const midtY = hoyde / 2;

    return (
        <figure className={`plantegning${liten ? " plantegning--liten" : ""}`}>
            <svg
                viewBox={`${-marg} ${-marg} ${B + marg * 2} ${hoyde + marg * 2}`}
                role="img"
                aria-label={`Illustrert plantegning: ${bolig.rom - 1} soverom, ${String(bolig.m2).replace(".", ",")} m², sol fra ${bolig.sol.toLowerCase()}`}
            >
                {/* Sola utenfor veggen på solsiden */}
                {solPiler.map(([dx, dy], i) => {
                    const sx = midtX + dx * (B / 2 + marg * 0.55);
                    const sy = midtY + dy * (hoyde / 2 + marg * 0.55);
                    return (
                        <g key={i} className="plantegning__sol" transform={`translate(${sx} ${sy})`}>
                            <circle r="9" />
                            {Array.from({ length: 8 }, (_, s) => {
                                const v = (s * Math.PI) / 4;
                                return (
                                    <line
                                        key={s}
                                        x1={Math.cos(v) * 12}
                                        y1={Math.sin(v) * 12}
                                        x2={Math.cos(v) * 16}
                                        y2={Math.sin(v) * 16}
                                    />
                                );
                            })}
                        </g>
                    );
                })}

                {rom.map((r) => (
                    <g key={r.navn}>
                        <rect
                            className={`plantegning__rom${r.stue ? " plantegning__rom--stue" : ""}`}
                            x={r.x}
                            y={r.y}
                            width={r.b}
                            height={r.h}
                        />
                        {!liten && (
                            <text className="plantegning__tekst" x={r.x + r.b / 2} y={r.y + r.h / 2 - 3}>
                                <tspan x={r.x + r.b / 2}>{r.navn}</tspan>
                                <tspan className="plantegning__m2" x={r.x + r.b / 2} dy="15">
                                    ca. {r.m2} m²
                                </tspan>
                            </text>
                        )}
                    </g>
                ))}

                {/* Yttervegg */}
                <rect className="plantegning__vegg" x="0" y="0" width={B} height={hoyde} strokeWidth={VEGG * 2} />

                {/* Nordpil */}
                <g className="plantegning__nord" transform={`translate(${B + marg * 0.5} ${-marg * 0.45})`}>
                    <path d="M0 -9 5 5 0 2 -5 5Z" />
                    <text y="-12">N</text>
                </g>
            </svg>
            <figcaption>Illustrasjon, ikke ekte plantegning</figcaption>
        </figure>
    );
}
