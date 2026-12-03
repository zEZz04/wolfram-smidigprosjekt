import { useMemo } from "react";
import "./Nabolagskart3D.css";
import { byggFor, dorFor, PROSJEKT, ruteFor } from "../../nabolag.js";
import { GANGFELT, IKONER, lagFotspor, NABOHUS, TRAER } from "./Nabolagskart.jsx";

// Nabolagskartet som isometrisk 3D, i samme stil som Prosjekt3D. Samme steder, ruter og gangtider som det flate kartet,
// men tegnet skrått ovenfra (fra sørøst) med bygg i høyden, trær og en «modell»-kant rundt.
// Illustrasjon, ikke ekte kart.

const [OX, OY] = [574, 70]; // flytter tegningen inn i viewBox
const KANT = 18; // tykkelsen på modellplaten

function pt(x, y, z = 0) {
    return [(x - y) * 0.866 + OX, (x + y) * 0.5 - z + OY];
}
const poly = (...p) => p.map((q) => pt(...q).map((v) => v.toFixed(1)).join(",")).join(" ");
const linje = (punkter) => punkter.map(([x, y]) => pt(x, y).map((v) => v.toFixed(1)).join(",")).join(" ");

function boks(x, y, b, d, z, h) {
    return {
        topp: poly([x, y, z + h], [x + b, y, z + h], [x + b, y + d, z + h], [x, y + d, z + h]),
        sor: poly([x, y + d, z], [x + b, y + d, z], [x + b, y + d, z + h], [x, y + d, z + h]),
        ost: poly([x + b, y, z], [x + b, y + d, z], [x + b, y + d, z + h], [x + b, y, z + h]),
    };
}

// Et rektangel på bakken langs en vei fra (x1, y1) til (x2, y2)
function strekning([x1, y1, x2, y2], bredde) {
    const h = bredde / 2;
    return x1 === x2 ? poly([x1 - h, y1, 0], [x1 + h, y1, 0], [x2 + h, y2, 0], [x2 - h, y2, 0]) : poly([x1, y1 - h, 0], [x2, y2 - h, 0], [x2, y2 + h, 0], [x1, y1 + h, 0]);
}

const BILVEIER = [
    [0, 430, 1000, 430],
    [280, 90, 280, 640],
    [700, 92, 700, 640],
    [280, 230, 1000, 230],
];
const STASJONSVEI = [700, 116, 835, 116];
const GANGVEIER = [
    [280, 330, 700, 330],
    [610, 230, 610, 430],
    [415, 330, 415, 430],
];

// Høyden på byggene til stedene, og om de har saltak
const HOYDE = {
    skole: { h: 30 },
    barnehage: { h: 16, tak: 10 },
    butikk: { h: 20 },
    senter: { h: 34 },
    helse: { h: 28 },
};
const STASJONSHUS = [805, 96, 60, 26];

// Skogen: samme omriss som i det flate kartet
const SKOG = [
    [0, 80],
    [200, 80],
    [170, 200],
    [210, 310],
    [160, 430],
    [200, 640],
    [0, 640],
];

function inniSkog(x, y) {
    let inni = false;
    for (let i = 0, j = SKOG.length - 1; i < SKOG.length; j = i++) {
        const [xi, yi] = SKOG[i];
        const [xj, yj] = SKOG[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inni = !inni;
    }
    return inni;
}

// Trærne i skogen står i et rutenett med litt tilfeldig forskyvning (alltid den samme, så kartet ikke hopper)
const SKOGTRAER = [];
for (let y = 100; y < 630; y += 34) {
    for (let x = 14; x < 205; x += 36) {
        const jx = ((x * 7 + y * 13) % 17) - 8;
        const jy = ((x * 11 + y * 5) % 13) - 6;
        if (inniSkog(x + jx, y + jy) && inniSkog(x + jx + 10, y + jy)) SKOGTRAER.push([x + jx, y + jy, 9 + ((x + y) % 4)]);
    }
}
const PARKTRAER = [
    [455, 132, 9],
    [585, 132, 8],
    [455, 196, 8],
    [500, 128, 7],
    [590, 186, 9],
];

// Bekken langs sørkanten, som punkter på kurven i det flate kartet
function bezier(p0, p1, p2, p3, n) {
    return Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        const u = 1 - t;
        return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]);
    });
}
const BEKK = [...bezier([0, 612], [180, 592], [360, 632], [560, 606], 16), ...bezier([560, 606], [760, 580], [860, 588], [1000, 602], 12).slice(1)];

const NAVN_PLASS = { butikk: "hoyre", helse: "hoyre", buss: "venstre" };

export default function Nabolagskart3D({ steder, valgt, onVelg, fremhevet, bolig = null }) {
    const valgtSted = steder.find((s) => s.id === valgt) ?? null;
    const rute = useMemo(() => (valgtSted ? ruteFor(valgtSted, bolig) : []), [valgtSted, bolig]);
    // Fotsporene regnes ut på bakken og flyttes så over i 3D. Retningen følger veien slik den ser ut på skjermen.
    const fotspor = useMemo(
        () =>
            lagFotspor(rute).map((f) => {
                const [sx, sy] = pt(f.x, f.y);
                const r = (f.vinkel * Math.PI) / 180;
                const [ex, ey] = pt(f.x + Math.cos(r), f.y + Math.sin(r));
                return { x: sx, y: sy, vinkel: (Math.atan2(ey - sy, ex - sx) * 180) / Math.PI };
            }),
        [rute],
    );
    const varighet = Math.min(2.2, fotspor.length * 0.045);
    const valgtBygg = byggFor(bolig);

    // Alt som står i høyden tegnes bakfra og fram, så det som står foran dekker det bak
    const ting = useMemo(() => {
        const liste = [];
        const hus = (id, [x, y, b, d], h, tak, klasse) => liste.push({ id, x, y, b, d, h, tak, klasse, dybde: x + b / 2 + y + d / 2 });
        NABOHUS.forEach((r, i) => hus(`nabo${i}`, r, 20, 10, "nabo"));
        steder.forEach((s) => {
            if (s.bygg && HOYDE[s.id]) hus(s.id, s.bygg, HOYDE[s.id].h, HOYDE[s.id].tak ?? 0, "sted");
        });
        hus("stasjon", STASJONSHUS, 20, 0, "sted");
        hus("plattform", [780, 78, 110, 10], 4, 0, "plattform");
        hus("leskur", [620, 444, 40, 9], 12, 0, "leskur");
        PROSJEKT.bygg.forEach((b) => hus(b.id, b.rekt, b.id === "leiligheter" ? 56 : 26, b.id === "leiligheter" ? 0 : 10, "prosjekt"));
        [...SKOGTRAER, ...PARKTRAER, ...TRAER].forEach(([x, y, r], i) => liste.push({ id: `tre${i}`, tre: true, x, y, r, dybde: x + y }));
        return liste.sort((a, b) => a.dybde - b.dybde);
    }, [steder]);

    // Markørene svever over bygget til stedet
    const markorer = steder
        .map((s) => {
            const h = s.id === "tog" ? 20 : s.id === "buss" ? 12 : (HOYDE[s.id]?.h ?? 0) + (HOYDE[s.id]?.tak ?? 0);
            return { s, bakke: pt(s.pos[0], s.pos[1], h), luft: pt(s.pos[0], s.pos[1], h + 46) };
        })
        .sort((a, b) => a.luft[1] - b.luft[1]);

    // «Du er her» over taket på boligen
    let her = null;
    if (bolig) {
        const b = PROSJEKT.bygg.find((x) => x.id === valgtBygg);
        const [x, y, bredde, d] = b.rekt;
        const dor = dorFor(bolig);
        const h = valgtBygg === "leiligheter" ? 56 : 36;
        her = pt(valgtBygg === "leiligheter" ? dor[0] : x + bredde / 2, y + d / 2, h + 4);
    }

    const [sx, sy, sb, sd] = PROSJEKT.sone;

    return (
        <svg className="kart3d" viewBox="280 130 1000 740" role="group" aria-label={bolig ? `Illustrert 3D-kart over nabolaget, med ${bolig.enhetsnummer} markert` : "Illustrert 3D-kart over nabolaget"}>
            {/* Modellplaten */}
            <polygon points={poly([0, 640, 0], [1000, 640, 0], [1000, 640, -KANT], [0, 640, -KANT])} className="kart3d__kant-sor" />
            <polygon points={poly([1000, 0, 0], [1000, 640, 0], [1000, 640, -KANT], [1000, 0, -KANT])} className="kart3d__kant-ost" />
            <polygon points={poly([0, 0, 0], [1000, 0, 0], [1000, 640, 0], [0, 640, 0])} className="kart3d__bakke" />

            {/* Skog, park og bekk */}
            <polygon points={linje(SKOG)} className="kart3d__skog" />
            <polygon points={poly([440, 118, 0], [600, 118, 0], [600, 212, 0], [440, 212, 0])} className="kart3d__park" />
            <polyline points={linje(BEKK)} className="kart3d__bekk" />
            <polyline points={linje(BEKK)} className="kart3d__bekk-glans" />

            {/* Jernbane */}
            <polyline points={linje([[0, 64], [1000, 64]])} className="kart3d__skinne" />
            <polyline points={linje([[0, 72], [1000, 72]])} className="kart3d__skinne" />
            <polyline points={linje([[0, 68], [1000, 68]])} className="kart3d__sviller" />
            <polygon points={poly([760, 92, 0], [910, 92, 0], [910, 132, 0], [760, 132, 0])} className="kart3d__plass" />

            {/* Prosjekttomta med gangveier */}
            <polygon points={poly([sx, sy, 0], [sx + sb, sy, 0], [sx + sb, sy + sd, 0], [sx, sy + sd, 0])} className="kart3d__tomt" />
            {GANGVEIER.map((g) => (
                <polygon key={g.join()} points={strekning(g, 8)} className="kart3d__gangvei" />
            ))}
            <polyline points={linje([[280, 370], [160, 335], [112, 316]])} className="kart3d__sti" />

            {/* Veier: kant, vei og stiplet midtlinje */}
            {BILVEIER.map((v) => (
                <polygon key={`k${v.join()}`} points={strekning(v, 24)} className="kart3d__veikant" />
            ))}
            <polygon points={strekning(STASJONSVEI, 16)} className="kart3d__veikant" />
            {BILVEIER.map((v) => (
                <polygon key={`v${v.join()}`} points={strekning(v, 20)} className="kart3d__vei" />
            ))}
            <polygon points={strekning(STASJONSVEI, 12)} className="kart3d__vei" />
            {BILVEIER.map((v) => (
                <polyline key={`m${v.join()}`} points={linje([v.slice(0, 2), v.slice(2)])} className="kart3d__midtlinje" />
            ))}
            {GANGFELT.map(([x, y, r]) => (
                <g key={`${x}-${y}`} className="kart3d__gangfelt">
                    {[-7.5, -2.5, 2.5, 7.5].map((d) => (
                        <polygon
                            key={d}
                            points={r === "v" ? poly([x + d - 1.5, y - 6, 0], [x + d + 1.5, y - 6, 0], [x + d + 1.5, y + 6, 0], [x + d - 1.5, y + 6, 0]) : poly([x - 6, y + d - 1.5, 0], [x + 6, y + d - 1.5, 0], [x + 6, y + d + 1.5, 0], [x - 6, y + d + 1.5, 0])}
                        />
                    ))}
                </g>
            ))}
            <Veinavn x={60} y={430} tekst="Dalveien" />
            <Veinavn x={870} y={430} tekst="Dalveien" />
            <Veinavn x={880} y={230} tekst="Parkveien" />
            <Veinavn x={280} y={560} tekst="Skoleveien" loddrett />
            <Veinavn x={700} y={580} tekst="Stasjonsveien" loddrett />

            {/* Bygg og trær */}
            {ting.map((t) =>
                t.tre ? <Tre key={t.id} x={t.x} y={t.y} r={t.r} /> : <Bygg key={t.id} {...t} valgt={t.klasse === "prosjekt" && t.id === valgtBygg} />,
            )}

            {/* Gangveien til valgt sted: et lyst bånd under fotsporene, så de synes også over mørke tak */}
            {valgtSted && (
                <g key={`${valgtSted.id}-${bolig?.enhetsnummer ?? "midt"}`}>
                    <polyline points={linje(rute)} className="kart3d__rutelinje" />
                    {fotspor.map((f, i) => (
                        <ellipse
                            key={i}
                            cx={f.x}
                            cy={f.y}
                            rx="3.6"
                            ry="6"
                            transform={`rotate(${f.vinkel + 90} ${f.x} ${f.y})`}
                            className="kart3d__fotspor"
                            style={{ animationDelay: `${(i * varighet) / Math.max(fotspor.length, 1)}s` }}
                        />
                    ))}
                </g>
            )}

            {her && (
                <g transform={`translate(${her[0]} ${her[1]})`} className="kart3d__her" aria-hidden="true">
                    <g className="kart3d__her-inn">
                        <path d="M0 0C-4-8-12-12-12-21A12 12 0 1 1 12-21C12-12 4-8 0 0Z" className="kart3d__nal" />
                        <circle cy="-21" r="4.5" className="kart3d__nal-hull" />
                        <rect x="-52" y="-68" width="104" height="28" rx="14" className="kart3d__her-lapp" />
                        <text y="-48" textAnchor="middle" className="kart3d__her-tekst">
                            Du er her
                        </text>
                    </g>
                </g>
            )}

            {/* Stedene svever over byggene sine. Hvert sted er en knapp, så kartet kan brukes med tastaturet. */}
            {markorer.map(({ s, bakke, luft }) => {
                const erValgt = s.id === valgt;
                const dempet = fremhevet && !fremhevet.includes(s.id);
                const plass = NAVN_PLASS[s.id] ?? "over";
                return (
                    <g
                        key={s.id}
                        className={`kart3d__sted${erValgt ? " er-valgt" : ""}${dempet ? " er-dempet" : ""}`}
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
                        <line x1={bakke[0]} y1={bakke[1]} x2={luft[0]} y2={luft[1]} className="kart3d__stang" />
                        <ellipse cx={bakke[0]} cy={bakke[1]} rx="6" ry="3" className="kart3d__fot" />
                        <g transform={`translate(${luft[0]} ${luft[1]})`}>
                            <circle r="27" className="kart3d__ring" />
                            <circle r="21" className="kart3d__markor" />
                            <g transform="translate(-12 -12)" className="kart3d__ikon">
                                {IKONER[s.kategori]}
                            </g>
                            {plass !== "over" ? (
                                <text x={plass === "hoyre" ? 30 : -30} y="7" textAnchor={plass === "hoyre" ? "start" : "end"} className="kart3d__navn">
                                    {s.navn}
                                </text>
                            ) : (
                                <text y="-32" textAnchor="middle" className="kart3d__navn">
                                    {s.navn}
                                </text>
                            )}
                        </g>
                    </g>
                );
            })}

            <Kompass />
        </svg>
    );
}

function Bygg({ x, y, b, d, h, tak, klasse, valgt }) {
    const f = boks(x, y, b, d, 0, h);
    const m = y + d / 2;
    return (
        <g className={`kart3d__bygg kart3d__bygg--${klasse}${valgt ? " er-valgt" : ""}`}>
            <polygon points={poly([x + 4, y + d, 0], [x + b + 6, y + d, 0], [x + b + 6, y + d + 6, 0], [x + 4, y + d + 6, 0])} className="kart3d__skygge" />
            <polygon points={f.ost} className="kart3d__ost" />
            <polygon points={f.sor} className="kart3d__sor" />
            {tak ? (
                <>
                    <polygon points={poly([x, y, h], [x + b, y, h], [x + b, m, h + tak], [x, m, h + tak])} className="kart3d__tak-nord" />
                    <polygon points={poly([x + b, y, h], [x + b, y + d, h], [x + b, m, h + tak])} className="kart3d__ost" />
                    <polygon points={poly([x, y + d, h], [x + b, y + d, h], [x + b, m, h + tak], [x, m, h + tak])} className="kart3d__tak-sor" />
                </>
            ) : (
                <polygon points={f.topp} className="kart3d__topp" />
            )}
        </g>
    );
}

function Tre({ x, y, r }) {
    const [sx, sy] = pt(x, y);
    return (
        <g className="kart3d__tre" transform={`translate(${sx} ${sy})`}>
            <ellipse cx="4" cy="1" rx={r} ry={r * 0.45} className="kart3d__skygge" />
            <rect x="-1.5" y={-r} width="3" height={r} />
            <circle cy={-r * 1.6} r={r} />
        </g>
    );
}

function Veinavn({ x, y, tekst, loddrett = false }) {
    const [sx, sy] = pt(x, y);
    return (
        <text x={sx} y={sy} transform={`rotate(${loddrett ? -30 : 30} ${sx} ${sy})`} textAnchor="middle" dy="5" className="kart3d__veinavn">
            {tekst}
        </text>
    );
}

// Nordpilen peker langs kartets nordretning, som i 3D går opp mot høyre
function Kompass() {
    const [x, y] = [1230, 190];
    const vinkel = (Math.atan2(-0.5, 0.866) * 180) / Math.PI + 90;
    return (
        <g className="kart3d__nord" transform={`translate(${x} ${y})`} aria-hidden="true">
            <g transform={`rotate(${vinkel})`}>
                <path d="M0 -30L9 4L0 -4L-9 4Z" />
                <text y="-38" textAnchor="middle" transform={`rotate(${-vinkel} 0 -38)`}>
                    N
                </text>
            </g>
        </g>
    );
}
