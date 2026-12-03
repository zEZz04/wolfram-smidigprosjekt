import { useMemo } from "react";
import "./Nabolagskart.css";
import { byggFor, dorFor, PROSJEKT, ruteFor } from "../../nabolag.js";

// Illustrert kart over nabolaget, tegnet som en situasjonsplan (ikke et ekte kart). Trykk på et sted, så vises
// gangveien fra døra til boligen som fotspor som dukker opp ett etter ett. Steder og ruter kommer fra src/nabolag.js.

const STEG = 15; // avstand mellom fotsporene i kartenheter
const SIDE = 4.5; // hvor langt til siden venstre og høyre fot står

// Regner ut fotspor langs ruten: posisjon, retning og om det er venstre eller høyre fot
export function lagFotspor(rute) {
    const spor = [];
    let rest = STEG / 2;
    let fot = 1;
    for (let i = 1; i < rute.length; i++) {
        const [x1, y1] = rute[i - 1];
        const [x2, y2] = rute[i];
        const lengde = Math.hypot(x2 - x1, y2 - y1);
        const dx = (x2 - x1) / lengde;
        const dy = (y2 - y1) / lengde;
        const vinkel = (Math.atan2(dy, dx) * 180) / Math.PI;
        let d = rest;
        while (d <= lengde) {
            // Normalen (-dy, dx) peker til siden av gangretningen
            spor.push({ x: x1 + dx * d - dy * SIDE * fot, y: y1 + dy * d + dx * SIDE * fot, vinkel });
            fot = -fot;
            d += STEG;
        }
        rest = d - lengde;
    }
    return spor;
}

// Enkle linjeikoner, 24 × 24, tegnet rundt midten av markøren
export const IKONER = {
    skole: <path d="M4 10l8-5 8 5M6 9v9h12V9M10 18v-5h4v5" />,
    barnehage: (
        <>
            <circle cx="12" cy="12" r="7" />
            <path d="M9 13.5c1.5 1.5 4.5 1.5 6 0M9.5 10h0M14.5 10h0" />
        </>
    ),
    butikk: <path d="M6 8h12l-1 11H7L6 8zM9 8V6a3 3 0 0 1 6 0v2" />,
    senter: <path d="M4 19V9l8-4 8 4v10M9 19v-6h6v6M4 19h16" />,
    buss: (
        <>
            <rect x="6" y="4" width="12" height="13" rx="2" />
            <path d="M6 11h12M8 20v-3M16 20v-3M9 14h0M15 14h0" />
        </>
    ),
    tog: (
        <>
            <rect x="7" y="3" width="10" height="13" rx="3" />
            <path d="M7 10h10M9 20l1.5-4M15 20l-1.5-4M10 13h0M14 13h0" />
        </>
    ),
    park: <path d="M12 21v-6M12 15c-4 0-6-2.5-6-5.5S8.5 3 12 3s6 3.5 6 6.5-2 5.5-6 5.5z" />,
    tur: <path d="M3 19l6-10 4 6 3-4 5 8H3z" />,
    helse: <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" />,
};

// Veiene som SVG-stier. Bilveiene har stiplet midtlinje, gangveiene er smalere og uten.
const BILVEIER = "M0 430H1000 M280 90V640 M700 92V640 M280 230H1000";
const STASJONSVEI = "M700 116H835";
const GANGVEIER = "M280 330H700 M610 230V430 M415 330V430";
const STI = "M280 370L160 335L112 316";

// Gangfelt: [x, y, retning]. «v» ligger over en loddrett vei, «h» over en vannrett vei.
export const GANGFELT = [
    [280, 175, "v"],
    [280, 370, "v"],
    [415, 430, "h"],
    [630, 430, "h"],
    [560, 230, "h"],
    [700, 116, "v"],
    [700, 275, "v"],
    [700, 357, "v"],
    [700, 520, "v"],
];

// Trær på fellesarealet i prosjektet: [x, y, radius]
export const TRAER = [
    [628, 270, 9],
    [662, 286, 7],
    [640, 300, 6],
    [632, 372, 8],
    [664, 360, 7],
    [418, 272, 6],
    [418, 298, 5],
];

// Andre hus i området, bare for å gi kartet liv
export const NABOHUS = [
    [310, 104, 52, 40],
    [372, 104, 52, 40],
    [310, 160, 52, 44],
    [372, 160, 52, 44],
    [735, 160, 58, 44],
    [815, 160, 58, 44],
    [900, 160, 66, 44],
    [900, 250, 70, 50],
    [910, 330, 60, 55],
    [470, 470, 110, 52],
    [175, 470, 70, 50],
    [935, 470, 50, 70],
];

// Hvor navnet står i forhold til markøren
const NAVN_PLASS = {
    skole: "over",
    butikk: "over",
    tog: "hoyre",
};

export default function Nabolagskart({ steder, valgt, onVelg, fremhevet, bolig = null }) {
    const valgtSted = steder.find((s) => s.id === valgt) ?? null;
    const rute = useMemo(() => (valgtSted ? ruteFor(valgtSted, bolig) : []), [valgtSted, bolig]);
    const fotspor = useMemo(() => lagFotspor(rute), [rute]);
    const varighet = Math.min(2.2, fotspor.length * 0.045);
    const valgtBygg = byggFor(bolig);
    const dor = dorFor(bolig);
    const [sx, sy, sb, sh] = PROSJEKT.sone;

    return (
        <svg className="kart" viewBox="0 0 1000 640" role="group" aria-label={bolig ? `Illustrert kart over nabolaget, med ${bolig.enhetsnummer} markert` : "Illustrert kart over nabolaget"}>
            <defs>
                <pattern id="kart-traer" width="22" height="22" patternUnits="userSpaceOnUse">
                    <circle cx="6" cy="6" r="3.2" className="kart__tre" />
                    <circle cx="17" cy="16" r="2.6" className="kart__tre" />
                </pattern>
            </defs>

            {/* Bakgrunn, skog, park og bekk */}
            <rect width="1000" height="640" className="kart__bakgrunn" />
            <path d="M0 80h200l-30 120 40 110-50 120 40 210H0z" className="kart__skog" />
            <path d="M0 80h200l-30 120 40 110-50 120 40 210H0z" fill="url(#kart-traer)" />
            <rect x="440" y="118" width="160" height="94" rx="16" className="kart__park" />
            <rect x="440" y="118" width="160" height="94" rx="16" fill="url(#kart-traer)" />
            <path d="M0 612C180 592 360 632 560 606S860 588 1000 602" className="kart__bekk" />
            <path d="M0 612C180 592 360 632 560 606S860 588 1000 602" className="kart__bekk-glans" />

            {/* Jernbane og plattform */}
            <path d="M0 64h1000M0 72h1000" className="kart__bane" />
            <path d="M0 68h1000" className="kart__bane-sviller" />
            <rect x="760" y="92" width="150" height="40" rx="8" className="kart__plass" />

            {/* Tomta til prosjektet, med gangveier som ligger under bilveiene */}
            <rect x={sx} y={sy} width={sb} height={sh} rx="16" className="kart__sone" />
            <path d={GANGVEIER} className="kart__gangvei" />
            {TRAER.map(([x, y, r]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="kart__tre-fri" />
            ))}

            {/* Veier: kant, vei og stiplet midtlinje */}
            <path d={BILVEIER} className="kart__veikant" />
            <path d={STASJONSVEI} className="kart__veikant kart__veikant--smal" />
            <path d={BILVEIER} className="kart__vei" />
            <path d={STASJONSVEI} className="kart__vei kart__vei--smal" />
            <path d={BILVEIER} className="kart__midtlinje" />
            <path d={STI} className="kart__sti" />
            {GANGFELT.map(([x, y, r]) => (
                <g key={`${x}-${y}`} className="kart__gangfelt">
                    {[-7.5, -2.5, 2.5, 7.5].map((d) =>
                        r === "v" ? <rect key={d} x={x + d - 1.5} y={y - 6} width="3" height="12" /> : <rect key={d} x={x - 6} y={y + d - 1.5} width="12" height="3" />,
                    )}
                </g>
            ))}
            <text x="40" y="434" className="kart__veinavn">Dalveien</text>
            <text x="880" y="434" className="kart__veinavn">Dalveien</text>
            <text x="284" y="626" className="kart__veinavn" transform="rotate(-90 284 626)">Skoleveien</text>
            <text x="704" y="636" className="kart__veinavn" transform="rotate(-90 704 636)">Stasjonsveien</text>
            <text x="880" y="234" className="kart__veinavn">Parkveien</text>

            {/* Hus og bygg rundt. Skyggen litt forskjøvet gir litt dybde. */}
            {NABOHUS.map(([x, y, b, h]) => (
                <Bygg key={`${x}-${y}`} x={x} y={y} b={b} h={h} className="kart__bygg kart__bygg--nabo" />
            ))}
            {steder
                .filter((s) => s.bygg && s.kategori !== "buss" && s.kategori !== "tog")
                .map((s) => {
                    const [x, y, b, h] = s.bygg;
                    return <Bygg key={s.id} x={x} y={y} b={b} h={h} className="kart__bygg" />;
                })}
            <rect x="780" y="80" width="110" height="10" rx="2" className="kart__plattform" />
            <rect x="620" y="444" width="40" height="9" rx="2" className="kart__leskur" />

            {/* Prosjektet: byggene får egne farger, og boligen som er valgt er mørk */}
            <g className="kart__prosjekt">
                <rect x={sx + 12} y={sy + sh - 9} width="80" height="18" rx="9" className="kart__sone-lapp" />
                <text x={sx + 52} y={sy + sh + 4} textAnchor="middle" className="kart__sone-navn">
                    Prosjektet
                </text>
                {PROSJEKT.bygg.map((b) => {
                    const [x, y, bredde, h] = b.rekt;
                    const erValgt = valgtBygg === b.id;
                    return (
                        <g key={b.id} className={`kart__boligbygg${erValgt ? " er-valgt" : ""}`}>
                            <Bygg x={x} y={y} b={bredde} h={h} className="kart__bygg kart__bygg--prosjekt" />
                            {/* Navnet på leilighetsbygget gir plass til «Du er her» når bygget er valgt */}
                            {!(erValgt && b.navn) && (
                                <text x={x + bredde / 2} y={y + h / 2 + 4} textAnchor="middle" className="kart__byggnavn">
                                    {b.navn ?? b.id}
                                </text>
                            )}
                        </g>
                    );
                })}
                {/* Inngangene til leilighetsbygget */}
                {[
                    ["A", 470],
                    ["B", 550],
                ].map(([navn, x]) => (
                    <text key={navn} x={x} y="306" textAnchor="middle" className={`kart__oppgang${valgtBygg === "leiligheter" ? " er-valgt" : ""}`}>
                        {navn}
                    </text>
                ))}
            </g>

            {/* Gangveien til valgt sted: svak stiplet linje, så fotspor som dukker opp ett etter ett */}
            {valgtSted && (
                <g key={`${valgtSted.id}-${bolig?.enhetsnummer ?? "midt"}`} className="kart__rute">
                    <polyline points={rute.map((p) => p.join(",")).join(" ")} className="kart__rutelinje" style={{ "--varighet": `${varighet}s` }} pathLength="1" />
                    {fotspor.map((f, i) => (
                        <ellipse
                            key={i}
                            cx={f.x}
                            cy={f.y}
                            rx="2.4"
                            ry="4"
                            transform={`rotate(${f.vinkel + 90} ${f.x} ${f.y})`}
                            className="kart__fotspor"
                            style={{ animationDelay: `${(i * varighet) / Math.max(fotspor.length, 1)}s` }}
                        />
                    ))}
                </g>
            )}

            {/* Stedene. Hvert sted er en knapp, så kartet også kan brukes med tastaturet */}
            {steder.map((s) => {
                const erValgt = s.id === valgt;
                const dempet = fremhevet && !fremhevet.includes(s.id);
                const plass = NAVN_PLASS[s.id] ?? "under";
                return (
                    <g
                        key={s.id}
                        className={`kart__sted${erValgt ? " er-valgt" : ""}${dempet ? " er-dempet" : ""}`}
                        transform={`translate(${s.pos[0]} ${s.pos[1]})`}
                        role="button"
                        tabIndex={0}
                        aria-pressed={erValgt}
                        aria-label={`${s.navn}, vis veien hit`}
                        onClick={() => onVelg(erValgt ? null : s.id)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onVelg(erValgt ? null : s.id);
                            }
                        }}
                    >
                        <circle r="20" className="kart__ring" />
                        <circle r="15" className="kart__markor" />
                        <g transform="translate(-9 -9) scale(0.75)" className="kart__ikon">
                            {IKONER[s.kategori]}
                        </g>
                        {plass === "hoyre" ? (
                            <text x="22" y="5" className="kart__navn">{s.navn}</text>
                        ) : (
                            <text y={plass === "over" ? -22 : 33} textAnchor="middle" className="kart__navn">
                                {s.navn}
                            </text>
                        )}
                    </g>
                );
            })}

            {/* «Du er her» ved døra til boligen */}
            {dor && (
                <g transform={`translate(${dor[0]} ${dor[1]})`} className="kart__her" aria-hidden="true">
                    <g className="kart__her-inn">
                        <path d="M0 0C-3-6-9-9-9-16A9 9 0 1 1 9-16C9-9 3-6 0 0Z" className="kart__nal" />
                        <circle cy="-16" r="3.5" className="kart__nal-hull" />
                        <rect x="-38" y="-50" width="76" height="20" rx="10" className="kart__her-lapp" />
                        <text y="-36" textAnchor="middle" className="kart__her-tekst">Du er her</text>
                    </g>
                </g>
            )}

            <g className="kart__nord" transform="translate(965 36)">
                <path d="M0 -18l7 16h-14z" />
                <text y="13" textAnchor="middle">N</text>
            </g>
        </svg>
    );
}

// Et bygg sett ovenfra med en skygge forskjøvet ned og til høyre, så det ser litt tredimensjonalt ut
function Bygg({ x, y, b, h, className }) {
    return (
        <g className={className}>
            <rect x={x + 4} y={y + 5} width={b} height={h} rx="4" className="kart__skygge" />
            <rect x={x} y={y} width={b} height={h} rx="4" className="kart__tak" />
        </g>
    );
}
