import { useEffect, useMemo, useState } from "react";
import "./Prosjekt3D.css";
import { gaaTil } from "../../navigasjon.jsx";
import { PROSJEKT } from "../../nabolag.js";

// Isometrisk 3D-visning av prosjektet, tegnet i SVG. Byggene står på samme plass som i nabolagskartet
// (PROSJEKT i src/nabolag.js), så de to visningene henger sammen.
// Med etasjevelgeren løftes etasjene over bort, så kjøperen ser leilighetene i etasjen ovenfra.
// Hver bolig er en knapp som går til boligsiden. Illustrasjon, ikke tegninger fra arkitekten.

const ETASJE_H = 14; // høyden på en etasje i kartenheter (overdrevet litt, så etasjene synes)
const ETASJER = 4;
const HUS_ETASJER = 2;
const TAK_H = 9;
const [OX, OY] = [150, 82]; // flytter tegningen inn i viewBox
const [SONE_X, SONE_Y] = PROSJEKT.sone;
const LEIL = PROSJEKT.bygg.find((b) => b.id === "leiligheter").rekt;
const HUS = PROSJEKT.bygg.filter((b) => b.id !== "leiligheter");

// Fra kartet (x, y) og høyde z til punkt på skjermen. Vi ser prosjektet fra sørøst.
function pt(x, y, z = 0) {
    const X = x - SONE_X;
    const Y = y - SONE_Y;
    return [(X - Y) * 0.866 + OX, (X + Y) * 0.5 - z + OY];
}
const poly = (...punkter) => punkter.map((p) => pt(...p).map((v) => v.toFixed(1)).join(",")).join(" ");

// Sidene vi ser av en boks: toppen, sørveggen og østveggen
function boks(x, y, b, d, z, h) {
    return {
        topp: poly([x, y, z + h], [x + b, y, z + h], [x + b, y + d, z + h], [x, y + d, z + h]),
        sor: poly([x, y + d, z], [x + b, y + d, z], [x + b, y + d, z + h], [x, y + d, z + h]),
        ost: poly([x + b, y, z], [x + b, y + d, z], [x + b, y + d, z + h], [x + b, y, z + h]),
    };
}

// Leilighet L0302 er i 3. etasje og nummer 2 fra vest. Nummer 1 til 6 ligger på rad fra vest mot øst.
const enhetsnr = (etasje, nr) => `L${String(etasje).padStart(2, "0")}${String(nr).padStart(2, "0")}`;
const leilighetRekt = (nr) => {
    const b = LEIL[2] / 6;
    return [LEIL[0] + (nr - 1) * b, LEIL[1], b, LEIL[3]];
};

const STATUSTEKST = { Ledig: "ledig", Reservert: "reservert", Solgt: "solgt" };

// bolig: boligen som er valgt og får kartnål (valgfritt).
// fremhev: enhetsnumre som passer kjøperen. De lyser opp i match-farge, slik det står i «Slik fungerer det».
// onVelg: gis den, velger et trykk boligen (for eksempel i listen på treff-siden) i stedet for å åpne boligsiden.
export default function Prosjekt3D({ bolig = null, fremhev = null, onVelg = null }) {
    const erLeilighet = bolig?.boligtype === "Leilighet";
    const minEtasje = erLeilighet ? Number(bolig.enhetsnummer.slice(1, 3)) : null;
    const [etasje, setEtasje] = useState(minEtasje);
    const [status, setStatus] = useState({});

    // Velges en ny leilighet mens en etasje vises, bytter vi til etasjen den ligger i
    useEffect(() => {
        if (minEtasje) setEtasje((e) => (e ? minEtasje : e));
    }, [bolig?.enhetsnummer, minEtasje]);

    // Henter status for alle boligene, så solgte og reserverte kan vises
    useEffect(() => {
        let aktiv = true;
        fetch("/api/boliger")
            .then((r) => r.json())
            .then((liste) => aktiv && setStatus(Object.fromEntries(liste.map((b) => [b.enhetsnummer, b.status]))))
            .catch(() => {});
        return () => {
            aktiv = false;
        };
    }, []);

    const telling = useMemo(() => {
        if (!etasje) return null;
        const t = { Ledig: 0, Reservert: 0, Solgt: 0, passer: 0 };
        for (let nr = 1; nr <= 6; nr++) {
            const enhet = enhetsnr(etasje, nr);
            t[status[enhet] ?? "Ledig"] += 1;
            if (fremhev?.includes(enhet)) t.passer += 1;
        }
        return t;
    }, [etasje, status, fremhev]);

    const apne = (enhet) => (onVelg ? onVelg(enhet) : gaaTil(`/bolig/${enhet}`));

    const enhetProps = (enhet) => {
        const st = status[enhet] ?? "Ledig";
        const valgt = enhet === bolig?.enhetsnummer;
        const passer = st !== "Solgt" && fremhev?.includes(enhet);
        const handling = onVelg ? "Vis i listen" : "Gå til boligen";
        return {
            role: onVelg ? "button" : "link",
            tabIndex: 0,
            "aria-label": `${enhet}, ${STATUSTEKST[st] ?? st}${passer ? ", passer deg" : ""}${valgt ? ", valgt" : ""}. ${handling}`,
            className: `p3d__enhet er-${st.toLowerCase()}${passer ? " er-treff" : ""}${valgt ? " er-valgt" : ""}`,
            onClick: () => (onVelg || !valgt) && apne(enhet),
            onKeyDown: (e) => {
                if ((e.key === "Enter" || e.key === " ") && (onVelg || !valgt)) {
                    e.preventDefault();
                    apne(enhet);
                }
            },
        };
    };

    // Høyden der kartnålen står, og hvor
    let nal = null;
    if (erLeilighet && etasje === minEtasje) {
        const [x, y, b, d] = leilighetRekt(Number(bolig.enhetsnummer.slice(-2)));
        nal = pt(x + b / 2, y + d / 2, etasje * ETASJE_H);
    } else if (erLeilighet && !etasje) {
        const [x, , b] = leilighetRekt(Number(bolig.enhetsnummer.slice(-2)));
        nal = pt(x + b / 2, LEIL[1] + LEIL[3], minEtasje * ETASJE_H + 4);
    } else if (bolig && !erLeilighet) {
        const h = HUS.find((b) => b.id === bolig.enhetsnummer).rekt;
        nal = pt(h[0] + h[2] / 2, h[1] + h[3] / 2, HUS_ETASJER * ETASJE_H + TAK_H + 2);
    }

    return (
        <figure className="p3d">
            <div className="p3d__ramme">
                <svg viewBox="0 48 500 320" className="p3d__svg" role="group" aria-label={beskrivelse(bolig, etasje)}>
                    <Bakken />

                    {/* Husene bak leilighetsbygget (tomannsboligen) tegnes først, så leilighetsbygget, så husene foran */}
                    {HUS.filter((h) => h.rekt[1] < LEIL[1] + LEIL[3]).map((h) => (
                        <Hus key={h.id} rekt={h.rekt} {...enhetProps(h.id)} />
                    ))}

                    {etasje ? (
                        <Etasjesnitt etasje={etasje} enhetProps={enhetProps} />
                    ) : (
                        <HeleBygget enhetProps={enhetProps} />
                    )}

                    {HUS.filter((h) => h.rekt[1] >= LEIL[1] + LEIL[3]).map((h) => (
                        <Hus key={h.id} rekt={h.rekt} {...enhetProps(h.id)} />
                    ))}

                    {nal && (
                        <g key={`${etasje}`} transform={`translate(${nal[0]} ${nal[1]})`} className="p3d__nal" aria-hidden="true">
                            <g className="p3d__nal-inn">
                                <path d="M0 0C-3-6-9-9-9-16A9 9 0 1 1 9-16C9-9 3-6 0 0Z" />
                                <circle cy="-16" r="3.5" />
                            </g>
                        </g>
                    )}
                </svg>

                <div className="p3d__etasjer" role="radiogroup" aria-label="Velg etasje i leilighetsbygget">
                    {[4, 3, 2, 1].map((e) => (
                        <button key={e} type="button" role="radio" aria-checked={etasje === e} onClick={() => setEtasje(e)}>
                            {e}
                            {e === minEtasje && <span className="p3d__din" aria-label="din etasje" />}
                        </button>
                    ))}
                    <button type="button" role="radio" aria-checked={!etasje} onClick={() => setEtasje(null)} className="p3d__alle">
                        Alle
                    </button>
                </div>
            </div>

            <figcaption className="p3d__tekst">
                <span>
                    {etasje
                        ? `${etasje}. etasje: ${fremhev ? `${telling.passer} passer deg, ` : ""}${telling.Ledig} ledige${telling.Reservert ? `, ${telling.Reservert} reservert` : ""}${telling.Solgt ? `, ${telling.Solgt} solgt` : ""}. Trykk på en leilighet for å ${onVelg ? "vise den i listen" : "se den"}.`
                        : `Hele prosjektet. Velg en etasje for å se leilighetene ovenfra, eller trykk på en bolig${onVelg ? " for å vise den i listen" : ""}.`}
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
    );
}

// Tomta med gangveier og trær
function Bakken() {
    const [x, y, b, d] = PROSJEKT.sone;
    const sti = (x1, y1, x2, y2, bredde = 8) =>
        x1 === x2
            ? poly([x1 - bredde / 2, y1, 0], [x1 + bredde / 2, y1, 0], [x2 + bredde / 2, y2, 0], [x2 - bredde / 2, y2, 0])
            : poly([x1, y1 - bredde / 2, 0], [x2, y2 - bredde / 2, 0], [x2, y2 + bredde / 2, 0], [x1, y1 + bredde / 2, 0]);
    const traer = [
        [628, 270],
        [662, 286],
        [640, 300],
        [632, 372],
        [664, 360],
        [650, 395],
    ];
    return (
        <g aria-hidden="true">
            <polygon points={poly([x, y + d, 0], [x + b, y + d, 0], [x + b, y + d, -8], [x, y + d, -8])} className="p3d__kant-sor" />
            <polygon points={poly([x + b, y, 0], [x + b, y + d, 0], [x + b, y + d, -8], [x + b, y, -8])} className="p3d__kant-ost" />
            <polygon points={poly([x, y, 0], [x + b, y, 0], [x + b, y + d, 0], [x, y + d, 0])} className="p3d__tomt" />
            <polygon points={sti(x, 330, x + b, 330)} className="p3d__sti" />
            <polygon points={sti(610, y, 610, y + d)} className="p3d__sti" />
            <polygon points={sti(415, 330, 415, y + d)} className="p3d__sti" />
            {traer.map(([tx, ty]) => {
                const [sx, sy] = pt(tx, ty, 0);
                return (
                    <g key={`${tx}-${ty}`} transform={`translate(${sx} ${sy})`} className="p3d__tre">
                        <ellipse cx="3" cy="1" rx="8" ry="3.5" className="p3d__skygge" />
                        <rect x="-1" y="-8" width="2" height="8" />
                        <circle cy="-13" r="7.5" />
                    </g>
                );
            })}
        </g>
    );
}

// Leilighetsbygget i full høyde. Hver leilighet er et vindusfelt på sørveggen.
function HeleBygget({ enhetProps }) {
    const [x, y, b, d] = LEIL;
    const h = ETASJER * ETASJE_H;
    const f = boks(x, y, b, d, 0, h);
    const kolonne = b / 6;
    return (
        <g>
            <polygon points={f.ost} className="p3d__vegg-ost" />
            <polygon points={f.sor} className="p3d__vegg-sor" />
            <polygon points={f.topp} className="p3d__tak" />
            {[1, 2, 3, 4].flatMap((e) =>
                [1, 2, 3, 4, 5, 6].map((nr) => {
                    const x0 = x + (nr - 1) * kolonne + 3;
                    const z0 = (e - 1) * ETASJE_H + 3;
                    const enhet = enhetsnr(e, nr);
                    return (
                        <polygon
                            key={enhet}
                            points={poly([x0, y + d, z0], [x0 + kolonne - 6, y + d, z0], [x0 + kolonne - 6, y + d, z0 + ETASJE_H - 6], [x0, y + d, z0 + ETASJE_H - 6])}
                            {...enhetProps(enhet)}
                        />
                    );
                }),
            )}
        </g>
    );
}

// Etasjene under som én blokk, etasjen som er valgt som åpne leiligheter, og et omriss av etasjene over
function Etasjesnitt({ etasje, enhetProps }) {
    const [x, y, b, d] = LEIL;
    const under = (etasje - 1) * ETASJE_H;
    const blokk = under > 0 ? boks(x, y, b, d, 0, under) : null;
    const omriss = boks(x, y, b, d, under, ETASJER * ETASJE_H - under);
    return (
        <g>
            {blokk && (
                <>
                    <polygon points={blokk.ost} className="p3d__vegg-ost" />
                    <polygon points={blokk.sor} className="p3d__vegg-sor" />
                    <polygon points={blokk.topp} className="p3d__tak" />
                </>
            )}
            <g key={etasje} className="p3d__snitt">
                {[1, 2, 3, 4, 5, 6].map((nr) => {
                    const [ux, uy, ub, ud] = leilighetRekt(nr);
                    const enhet = enhetsnr(etasje, nr);
                    // Gulvet og to lave vegger, så leiligheten ser ut som et rom uten tak
                    const gulv = boks(ux + 1, uy + 1, ub - 2, ud - 2, under, 0).topp;
                    const vegg = boks(ux + 1, uy + 1, ub - 2, ud - 2, under, ETASJE_H * 0.55);
                    const [lx, ly] = pt(ux + ub / 2, uy + ud / 2, under);
                    return (
                        <g key={enhet} {...enhetProps(enhet)}>
                            <polygon points={vegg.ost} className="p3d__rom-vegg-ost" />
                            <polygon points={vegg.sor} className="p3d__rom-vegg-sor" />
                            <polygon points={gulv} className="p3d__gulv" />
                            <text x={lx} y={ly + 4} textAnchor="middle" className="p3d__enhetsnavn">
                                {enhet.slice(-2)}
                            </text>
                        </g>
                    );
                })}
            </g>
            <polygon points={omriss.topp} className="p3d__omriss" />
            <polygon points={omriss.sor} className="p3d__omriss" />
            <polygon points={omriss.ost} className="p3d__omriss" />
        </g>
    );
}

// Et hus med to etasjer og saltak med mønet øst-vest
function Hus({ rekt, ...props }) {
    const [x, y, b, d] = rekt;
    const z = HUS_ETASJER * ETASJE_H;
    const f = boks(x, y, b, d, 0, z);
    const m = y + d / 2;
    return (
        <g {...props}>
            <polygon points={f.ost} className="p3d__hus-ost" />
            <polygon points={f.sor} className="p3d__hus-sor" />
            <polygon points={poly([x, y, z], [x + b, y, z], [x + b, m, z + TAK_H], [x, m, z + TAK_H])} className="p3d__hustak-nord" />
            <polygon points={poly([x + b, y, z], [x + b, y + d, z], [x + b, m, z + TAK_H])} className="p3d__hus-ost" />
            <polygon points={poly([x, y + d, z], [x + b, y + d, z], [x + b, m, z + TAK_H], [x, m, z + TAK_H])} className="p3d__hustak-sor" />
        </g>
    );
}

function beskrivelse(bolig, etasje) {
    if (!bolig) return `3D-illustrasjon av prosjektet${etasje ? `, ${etasje}. etasje vist ovenfra` : ""}.`;
    const her = bolig.boligtype === "Leilighet"
        ? `${bolig.enhetsnummer} ligger i ${Number(bolig.enhetsnummer.slice(1, 3))}. etasje, nummer ${Number(bolig.enhetsnummer.slice(-2))} fra vest`
        : `${bolig.boligtype} ${bolig.enhetsnummer} er markert`;
    return `3D-illustrasjon av prosjektet${etasje ? `, ${etasje}. etasje vist ovenfra` : ""}. ${her}.`;
}
