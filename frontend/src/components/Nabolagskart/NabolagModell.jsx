import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { Shape } from "three";
import { dorFor, ruteFor } from "../../nabolag.js";
import { GANGFELT, IKONER, lagFotspor, NABOHUS } from "./Nabolagskart.jsx";
import { KARTENHETER_PER_ENHET, lesFarger, PROSJEKT_MIDT, ProsjektScene, Tre } from "../Prosjekt3D/ProsjektModell.jsx";

// Hele nabolaget som ekte 3D-modell (three.js). Samme steder, veier, ruter og gangtider som det flate kartet
// og 3D-tegningen, fordi alt kommer fra src/nabolag.js og Nabolagskart.jsx. Prosjektet i midten er den samme
// modellen som på forsiden (ProsjektScene), så nye boliger i boliger.csv kommer med her også.
// Trykk på et sted for å se gangveien fra døra. Illustrasjon, ikke ekte kart.

// Alt inni kartet bygges i kartenheter (kartet er 1000 × 640), og skaleres ned til 3D til slutt
const S = 0.05;
const KART_B = 1000;
const KART_D = 640;

// Veiene, som i det flate kartet: [x1, y1, x2, y2]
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
const STI = [
    [280, 370],
    [160, 335],
    [112, 316],
];

// Høyden på byggene til stedene, og om de har saltak (som i 3D-tegningen)
const HOYDE = {
    skole: { h: 30 },
    barnehage: { h: 16, tak: 10 },
    butikk: { h: 20 },
    senter: { h: 34 },
    helse: { h: 28 },
};

// Skogen, parken og bekken: samme omriss som i det flate kartet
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

function bezier(p0, p1, p2, p3, n) {
    return Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        const u = 1 - t;
        return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]);
    });
}
const BEKK = [...bezier([0, 612], [180, 592], [360, 632], [560, 606], 16), ...bezier([560, 606], [760, 580], [860, 588], [1000, 602], 12).slice(1)];

// Gjør en liste med punkter om til strekninger [fra, til]
const strekninger = (punkter) => punkter.slice(1).map((p, i) => [punkter[i], p]);

// En flat eller høy boks langs en strekning på bakken, i hvilken som helst retning
function Strek({ fra, til, bredde, hoyde = 0.6, farge, gjennomsiktig = false }) {
    const [x1, y1] = fra;
    const [x2, y2] = til;
    const lengde = Math.hypot(x2 - x1, y2 - y1);
    const vinkel = -Math.atan2(y2 - y1, x2 - x1);
    return (
        <mesh position={[(x1 + x2) / 2, hoyde / 2, (y1 + y2) / 2]} rotation={[0, vinkel, 0]} receiveShadow>
            <boxGeometry args={[lengde + bredde, hoyde, bredde]} />
            <meshStandardMaterial color={farge} roughness={1} transparent={gjennomsiktig} opacity={gjennomsiktig ? 0.6 : 1} />
        </mesh>
    );
}

// Et bygg i kartet: [x, y, bredde, dybde], med høyde og eventuelt saltak med mønet øst-vest
function Bygning({ rekt, h, tak = 0, vegg, takfarge }) {
    const [x, y, b, d] = rekt;
    const takform = useMemo(() => {
        if (!tak) return null;
        const form = new Shape();
        form.moveTo(-d / 2, 0);
        form.lineTo(d / 2, 0);
        form.lineTo(0, tak);
        form.closePath();
        return form;
    }, [d, tak]);

    return (
        <group position={[x + b / 2, 0, y + d / 2]}>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={vegg} roughness={0.9} />
            </mesh>
            {takform ? (
                <mesh position={[-b / 2, h, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
                    <extrudeGeometry args={[takform, { depth: b, bevelEnabled: false }]} />
                    <meshStandardMaterial color={takfarge} roughness={0.9} />
                </mesh>
            ) : (
                <mesh position={[0, h + 0.5, 0]} castShadow>
                    <boxGeometry args={[b, 1, d]} />
                    <meshStandardMaterial color={takfarge} roughness={0.9} />
                </mesh>
            )}
        </group>
    );
}

// Et flatt område på bakken (skog), laget fra et omriss
function Flate({ punkter, hoyde, farge }) {
    const form = useMemo(() => {
        const f = new Shape();
        punkter.forEach(([x, y], i) => (i === 0 ? f.moveTo(x, -y) : f.lineTo(x, -y)));
        f.closePath();
        return f;
    }, [punkter]);
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, hoyde, 0]} receiveShadow>
            <shapeGeometry args={[form]} />
            <meshStandardMaterial color={farge} roughness={1} />
        </mesh>
    );
}

// Veier, gangveier, jernbane, bekk, skog og park
function Landskap({ farger }) {
    return (
        <group>
            {/* Bakken og modellplaten */}
            <mesh position={[KART_B / 2, -9, KART_D / 2]} receiveShadow>
                <boxGeometry args={[KART_B, 18, KART_D]} />
                <meshStandardMaterial color={farger.linje} roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[KART_B / 2, 0.05, KART_D / 2]} receiveShadow>
                <planeGeometry args={[KART_B, KART_D]} />
                <meshStandardMaterial color={farger.mist} roughness={1} />
            </mesh>

            <Flate punkter={SKOG} hoyde={0.3} farge={farger.fjord100} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[520, 0.3, 165]} receiveShadow>
                <planeGeometry args={[160, 94]} />
                <meshStandardMaterial color={farger.fjord100} roughness={1} />
            </mesh>

            {/* Bekken langs sørkanten */}
            {strekninger(BEKK).map(([fra, til], i) => (
                <Strek key={`bekk${i}`} fra={fra} til={til} bredde={22} hoyde={0.4} farge={farger.fjord100} />
            ))}

            {/* Jernbanen: to skinner og sviller */}
            {[64, 72].map((y) => (
                <Strek key={`skinne${y}`} fra={[0, y]} til={[KART_B, y]} bredde={1.5} hoyde={1.6} farge={farger.ink600} />
            ))}
            {Array.from({ length: 84 }, (_, i) => (
                <Strek key={`sville${i}`} fra={[i * 12, 62]} til={[i * 12, 74]} bredde={2} hoyde={0.8} farge={farger.noytral} />
            ))}
            <Strek fra={[760, 112]} til={[910, 112]} bredde={40} hoyde={0.6} farge={farger.hvit} />

            {/* Veiene: kant under og vei over, som i det flate kartet */}
            {[...BILVEIER, STASJONSVEI].map(([x1, y1, x2, y2], i) => {
                const smal = i === BILVEIER.length;
                return (
                    <group key={`vei${i}`}>
                        <Strek fra={[x1, y1]} til={[x2, y2]} bredde={smal ? 16 : 24} hoyde={0.6} farge={farger.linje} />
                        <Strek fra={[x1, y1]} til={[x2, y2]} bredde={smal ? 12 : 20} hoyde={0.9} farge={farger.hvit} />
                    </group>
                );
            })}
            {GANGVEIER.map(([x1, y1, x2, y2], i) => (
                <Strek key={`gangvei${i}`} fra={[x1, y1]} til={[x2, y2]} bredde={8} hoyde={0.7} farge={farger.mist} />
            ))}
            {strekninger(STI).map(([fra, til], i) => (
                <Strek key={`sti${i}`} fra={fra} til={til} bredde={3} hoyde={0.5} farge={farger.noytral} />
            ))}

            {/* Gangfelt over veiene */}
            {GANGFELT.flatMap(([x, y, r]) =>
                [-7.5, -2.5, 2.5, 7.5].map((d) =>
                    r === "v" ? (
                        <Strek key={`${x}-${y}-${d}`} fra={[x + d, y - 6]} til={[x + d, y + 6]} bredde={3} hoyde={1.1} farge={farger.noytral} />
                    ) : (
                        <Strek key={`${x}-${y}-${d}`} fra={[x - 6, y + d]} til={[x + 6, y + d]} bredde={3} hoyde={1.1} farge={farger.noytral} />
                    ),
                ),
            )}

            {[...SKOGTRAER, ...PARKTRAER].map(([x, y, r]) => (
                <Tre key={`tre${x}-${y}`} posisjon={[x, 0, y]} storrelse={r * 1.2} farger={farger} />
            ))}
        </group>
    );
}

// Husene rundt, byggene til stedene, stasjonen og holdeplassen
function Bygg({ steder, farger }) {
    return (
        <group>
            {NABOHUS.map((r) => (
                <Bygning key={r.join("-")} rekt={r} h={20} tak={10} vegg={farger.hvit} takfarge={farger.noytral} />
            ))}
            {steder
                .filter((s) => s.bygg && HOYDE[s.id])
                .map((s) => (
                    <Bygning key={s.id} rekt={s.bygg} h={HOYDE[s.id].h} tak={HOYDE[s.id].tak} vegg={farger.hvit} takfarge={farger.linje} />
                ))}
            <Bygning rekt={[805, 96, 60, 26]} h={20} vegg={farger.hvit} takfarge={farger.linje} />
            <Bygning rekt={[780, 78, 110, 10]} h={4} vegg={farger.hvit} takfarge={farger.linje} />
            <Bygning rekt={[620, 444, 40, 9]} h={12} vegg={farger.hvit} takfarge={farger.noytral} />
        </group>
    );
}

// Gangveien til valgt sted: en svak linje og fotspor som dukker opp ett etter ett fra døra
function Rute({ rute, farger }) {
    const fotspor = useMemo(() => lagFotspor(rute), [rute]);
    const refs = useRef([]);
    const start = useRef(null);
    const { invalidate } = useThree();
    const roligBevegelse = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const varighet = Math.min(2.2, fotspor.length * 0.045);

    useEffect(() => {
        start.current = null;
        invalidate();
    }, [rute, invalidate]);

    useFrame(({ clock }) => {
        if (start.current === null) start.current = clock.getElapsedTime();
        const andel = roligBevegelse ? 1 : (clock.getElapsedTime() - start.current) / varighet;
        refs.current.forEach((m, i) => m && (m.visible = i <= andel * fotspor.length));
        if (andel < 1) invalidate();
    });

    return (
        <group>
            {strekninger(rute).map(([fra, til], i) => (
                <Strek key={`rute${i}`} fra={fra} til={til} bredde={3} hoyde={1.3} farge={farger.fjord500} gjennomsiktig />
            ))}
            {fotspor.map((f, i) => {
                const r = (f.vinkel * Math.PI) / 180;
                return (
                    <mesh
                        key={i}
                        ref={(m) => (refs.current[i] = m)}
                        position={[f.x, 1.6, f.y]}
                        rotation={[0, Math.atan2(Math.cos(r), Math.sin(r)), 0]}
                        scale={[2.4, 0.4, 4]}
                        visible={false}
                    >
                        <cylinderGeometry args={[1, 1, 1, 16]} />
                        <meshBasicMaterial color={farger.fjord900} />
                    </mesh>
                );
            })}
        </group>
    );
}

// Stedene: en knapp som svever over bygget på en tynn stang, så de er lette å treffe (og virker med tastatur)
function Sted({ sted, valgt, dempet, onVelg, farger }) {
    const [x, y] = sted.pos;
    const topp = (HOYDE[sted.id]?.h ?? 0) + (HOYDE[sted.id]?.tak ?? 0) + 26;
    return (
        <group position={[x, 0, y]}>
            <mesh position={[0, topp / 2, 0]}>
                <cylinderGeometry args={[0.8, 0.8, topp, 8]} />
                <meshBasicMaterial color={farger.fjord900} transparent opacity={dempet ? 0.25 : 0.8} />
            </mesh>
            <Html position={[0, topp, 0]} center zIndexRange={[5, 0]}>
                <button
                    type="button"
                    className={`nm3d__sted${dempet ? " er-dempet" : ""}`}
                    aria-pressed={valgt}
                    aria-label={`${sted.navn}, vis veien hit`}
                    onClick={() => onVelg(valgt ? null : sted.id)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        {IKONER[sted.kategori]}
                    </svg>
                    {sted.navn}
                </button>
            </Html>
        </group>
    );
}

export default function NabolagModell({ steder, valgt, onVelg, fremhevet, bolig = null }) {
    const farger = useMemo(lesFarger, []);
    const valgtSted = steder.find((s) => s.id === valgt) ?? null;
    const rute = useMemo(() => (valgtSted ? ruteFor(valgtSted, bolig) : []), [valgtSted, bolig]);
    const dor = dorFor(bolig);
    const smal = typeof window !== "undefined" && window.innerWidth < 700;

    // Boligen man ser nabolaget fra, er mørk med nål. De andre viser bare om de er ledige, reserverte eller solgt.
    const statusFor = (b) => {
        if (b.enhet === bolig?.enhetsnummer) return "valgt";
        if (b.status === "Solgt") return "solgt";
        if (b.status === "Reservert") return "reservert";
        return "ledig";
    };

    return (
        <div
            className="nm3d"
            role="group"
            aria-label={bolig ? `3D-modell av nabolaget, med ${bolig.enhetsnummer} markert` : "3D-modell av nabolaget"}
        >
            <Canvas shadows flat frameloop="demand" dpr={[1, 2]} camera={{ position: smal ? [12, 40, 46] : [10, 28, 34], fov: 40 }}>
                <hemisphereLight args={[farger.hvit, farger.fjord100, 1.6]} />
                <directionalLight
                    position={[20, 30, 22]}
                    intensity={2}
                    castShadow
                    shadow-mapSize={[2048, 2048]}
                    shadow-camera-left={-32}
                    shadow-camera-right={32}
                    shadow-camera-top={32}
                    shadow-camera-bottom={-32}
                />

                <group scale={S} position={[(-KART_B / 2) * S, 0, (-KART_D / 2) * S]}>
                    <Landskap farger={farger} />
                    <Bygg steder={steder} farger={farger} />

                    {/* Prosjektet: samme modell som på forsiden, flyttet og skalert inn i kartet */}
                    <group position={[PROSJEKT_MIDT[0], 0.1, PROSJEKT_MIDT[1]]} scale={KARTENHETER_PER_ENHET}>
                        <ProsjektScene statusFor={statusFor} farger={farger} />
                    </group>

                    {valgtSted && <Rute key={`${valgtSted.id}-${bolig?.enhetsnummer ?? "midt"}`} rute={rute} farger={farger} />}

                    {steder.map((s) => (
                        <Sted
                            key={s.id}
                            sted={s}
                            valgt={s.id === valgt}
                            dempet={Boolean(fremhevet && !fremhevet.includes(s.id))}
                            onVelg={onVelg}
                            farger={farger}
                        />
                    ))}

                    {/* «Du er her» ved døra til boligen */}
                    {dor && (
                        <Html position={[dor[0], 46, dor[1]]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
                            <span className="nm3d__her">Du er her</span>
                        </Html>
                    )}

                    <Html position={[965, 0, 36]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
                        <span className="nm3d__nord">↑ N</span>
                    </Html>
                </group>

                <OrbitControls
                    target={[0, 0, 2]}
                    minDistance={12}
                    maxDistance={80}
                    maxPolarAngle={Math.PI / 2.2} // kameraet kan ikke gå under bakken
                    screenSpacePanning={false} // dra med høyre knapp eller to fingre flytter langs bakken
                />
            </Canvas>

            <span className="nm3d__hint" aria-hidden="true">
                Dra for å snu · scroll eller knip for å zoome · høyreklikk og dra for å flytte
            </span>
        </div>
    );
}