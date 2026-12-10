import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Shape } from "three";
import { BOLIGER } from "../../data/boliger.js";
import { GANGVEI_Y, PROSJEKT } from "../../nabolag.js";

// Ekte 3D-modell av prosjektet (three.js), laget fra boliger.csv.
// Brukes på forsiden (Fasade3D), på treffsiden og på boligsiden (ProsjektVisning), så modellen er lik overalt.
// Byggene står på samme plass som i nabolagskartet og Prosjekt3D (PROSJEKT i src/nabolag.js).
// Illustrasjon, ikke tegninger fra arkitekten.
//
// statusFor(bolig) sier hvordan hver bolig skal vises: "ledig", "reservert", "solgt", "treff" eller "valgt".
// onVelg(enhet) er valgfri. Gis den, kan man trykke på boligene.

const SKALA = 0.1; // 10 kartenheter blir 1 enhet i 3D
const ETASJE_H = 1.3;
const HUS_ETASJER = 2;
const TAK_H = 0.9;
const PLATE_KANT = 1.5; // hvor mye modellplaten går utenfor prosjektet

const [SONE_X, SONE_Y, SONE_B, SONE_D] = PROSJEKT.sone;
const MIDT_X = SONE_X + SONE_B / 2;
const MIDT_Y = SONE_Y + SONE_D / 2;

// Fra kartet (x mot øst, y mot sør) til 3D. Sør er mot kameraet.
const tilX = (x) => (x - MIDT_X) * SKALA;
const tilZ = (y) => (y - MIDT_Y) * SKALA;

// Gjør et rektangel fra kartet [x, y, bredde, dybde] om til midtpunkt og mål i 3D
function iRommet([x, y, b, d]) {
    return { x: tilX(x + b / 2), z: tilZ(y + d / 2), bredde: b * SKALA, dybde: d * SKALA };
}

const LEIL = iRommet(PROSJEKT.bygg.find((b) => b.id === "leiligheter").rekt);
const HUSENE = PROSJEKT.bygg.filter((b) => b.id !== "leiligheter").map((b) => ({ id: b.id, ...iRommet(b.rekt) }));

// Leilighet L0302 er i 3. etasje og nummer 2 fra vest. Nummer 1 til 6 ligger på rad fra vest mot øst.
const LEILIGHETER = BOLIGER.filter((b) => b.type === "Leilighet");
const ANTALL_ETASJER = Math.max(...LEILIGHETER.map((b) => b.etasje));
const PER_ETASJE = Math.max(...LEILIGHETER.map((b) => Number(b.enhet.slice(-2))));
const LEIL_BREDDE = LEIL.bredde / PER_ETASJE;

// Trær rundt prosjektet, i kartkoordinater
const TRAER = [
    [620, 268],
    [655, 300],
    [672, 372],
    [622, 395],
    [412, 258],
    [410, 398],
    [304, 322],
];

// Fargene hentes fra tokens.css, så 3D bruker nøyaktig de samme fargene som resten av siden.
function lesFarger() {
    const stil = getComputedStyle(document.documentElement);
    const hent = (navn) => stil.getPropertyValue(`--${navn}`).trim();
    return {
        fjord900: hent("fjord-900"),
        fjord700: hent("fjord-700"),
        fjord500: hent("fjord-500"),
        fjord100: hent("fjord-100"),
        mist: hent("mist"),
        hvit: hent("white"),
        linje: hent("line"),
        solgt: hent("sold"),
        treff: hent("match-600"),
        treffLys: hent("match-100"),
    };
}

// Saltak: en trekant som strekkes ut langs huset
function lagTakform(dybde) {
    const form = new Shape();
    form.moveTo(-(dybde + 0.3) / 2, 0);
    form.lineTo((dybde + 0.3) / 2, 0);
    form.lineTo(0, TAK_H);
    form.closePath();
    return form;
}

// Gjør en bolig klikkbar. Et trykk teller ikke hvis man egentlig dro for å snu modellen.
function lagKlikk(bolig, onVelg, setPeker) {
    if (!onVelg) return {};
    return {
        onClick: (e) => {
            e.stopPropagation();
            if (e.delta > 6) return;
            onVelg(bolig.enhet);
        },
        onPointerOver: (e) => {
            e.stopPropagation();
            setPeker(true);
        },
        onPointerOut: () => setPeker(false),
    };
}

// Et vindu som viser status: ledig (hvit), reservert (fjord-100 med kant), solgt (grå),
// passer deg (grønn) eller valgt (fjord-900).
function Vindu3D({ status, farger, posisjon, rotasjon = 0, bredde, hoyde, klikk }) {
    const farge = {
        ledig: farger.hvit,
        reservert: farger.fjord100,
        solgt: farger.solgt,
        treff: farger.treff,
        valgt: farger.fjord900,
    }[status];

    // Kanten rundt vinduet: lys grønn ring for treff, fjord-500 for reservert
    const kant = status === "treff" ? farger.treffLys : status === "reservert" ? farger.fjord500 : null;
    const kantBredde = status === "treff" ? 0.2 : 0.08;

    return (
        <group position={posisjon} rotation={[0, rotasjon, 0]}>
            {kant && (
                <mesh position={[0, 0, -0.004]}>
                    <planeGeometry args={[bredde + kantBredde, hoyde + kantBredde]} />
                    <meshBasicMaterial color={kant} />
                </mesh>
            )}
            <mesh {...klikk}>
                <planeGeometry args={[bredde, hoyde]} />
                <meshBasicMaterial color={farge} transparent={status === "solgt"} opacity={status === "solgt" ? 0.55 : 1} />
            </mesh>
        </group>
    );
}

// Kartnål over boligen som er valgt
function Nal({ posisjon, farger, storrelse = 1 }) {
    return (
        <group position={posisjon} scale={storrelse}>
            <mesh position={[0, 0.45, 0]} rotation={[Math.PI, 0, 0]} castShadow>
                <coneGeometry args={[0.3, 0.9, 16]} />
                <meshStandardMaterial color={farger.fjord900} />
            </mesh>
            <mesh position={[0, 1.05, 0]} castShadow>
                <sphereGeometry args={[0.38, 16, 16]} />
                <meshStandardMaterial color={farger.fjord900} />
            </mesh>
        </group>
    );
}

function Leilighetsbygg({ statusFor, onVelg, setPeker, farger }) {
    const hoyde = ANTALL_ETASJER * ETASJE_H;
    const vinduBredde = LEIL_BREDDE * 0.62;
    const vinduHoyde = ETASJE_H * 0.55;

    return (
        <group position={[LEIL.x, 0, LEIL.z]}>
            {/* Selve bygget */}
            <mesh position={[0, hoyde / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[LEIL.bredde, hoyde, LEIL.dybde]} />
                <meshStandardMaterial color={farger.fjord700} roughness={0.9} />
            </mesh>

            {/* Flatt tak */}
            <mesh position={[0, hoyde + 0.12, 0]} castShadow>
                <boxGeometry args={[LEIL.bredde + 0.3, 0.24, LEIL.dybde + 0.3]} />
                <meshStandardMaterial color={farger.fjord900} roughness={0.9} />
            </mesh>

            {/* Ett vindu mot sør og ett mot nord for hver leilighet */}
            {LEILIGHETER.map((bolig) => {
                const nr = Number(bolig.enhet.slice(-2));
                const x = -LEIL.bredde / 2 + (nr - 0.5) * LEIL_BREDDE;
                const y = (bolig.etasje - 1) * ETASJE_H + ETASJE_H / 2;
                const status = statusFor(bolig);
                const klikk = lagKlikk(bolig, onVelg, setPeker);
                return (
                    <group key={bolig.id}>
                        <Vindu3D
                            status={status}
                            farger={farger}
                            posisjon={[x, y, LEIL.dybde / 2 + 0.01]}
                            bredde={vinduBredde}
                            hoyde={vinduHoyde}
                            klikk={klikk}
                        />
                        <Vindu3D
                            status={status}
                            farger={farger}
                            posisjon={[x, y, -LEIL.dybde / 2 - 0.01]}
                            rotasjon={Math.PI}
                            bredde={vinduBredde}
                            hoyde={vinduHoyde}
                            klikk={klikk}
                        />
                        {status === "valgt" && (
                            <Nal posisjon={[x, y + vinduHoyde / 2 + 0.1, LEIL.dybde / 2 + 0.5]} farger={farger} storrelse={0.7} />
                        )}
                    </group>
                );
            })}
        </group>
    );
}

function Hus({ hus, bolig, statusFor, onVelg, setPeker, farger }) {
    const hoyde = HUS_ETASJER * ETASJE_H;
    const takform = useMemo(() => lagTakform(hus.dybde), [hus.dybde]);
    const status = bolig ? statusFor(bolig) : "ledig";
    const klikk = bolig ? lagKlikk(bolig, onVelg, setPeker) : {};

    return (
        <group position={[hus.x, 0, hus.z]}>
            <mesh position={[0, hoyde / 2, 0]} castShadow receiveShadow {...klikk}>
                <boxGeometry args={[hus.bredde, hoyde, hus.dybde]} />
                <meshStandardMaterial color={farger.fjord700} roughness={0.9} />
            </mesh>

            {/* Saltak. Snudd 90 grader så mønet går fra vest mot øst. */}
            <mesh position={[-hus.bredde / 2, hoyde, 0]} rotation={[0, Math.PI / 2, 0]} castShadow {...klikk}>
                <extrudeGeometry args={[takform, { depth: hus.bredde, bevelEnabled: false }]} />
                <meshStandardMaterial color={farger.fjord900} roughness={0.9} />
            </mesh>

            {/* Ett vindu per etasje mot sør og mot nord */}
            {bolig &&
                Array.from({ length: HUS_ETASJER }, (_, e) => {
                    const y = e * ETASJE_H + ETASJE_H / 2;
                    return (
                        <group key={e}>
                            <Vindu3D
                                status={status}
                                farger={farger}
                                posisjon={[0, y, hus.dybde / 2 + 0.01]}
                                bredde={hus.bredde * 0.55}
                                hoyde={ETASJE_H * 0.55}
                                klikk={klikk}
                            />
                            <Vindu3D
                                status={status}
                                farger={farger}
                                posisjon={[0, y, -hus.dybde / 2 - 0.01]}
                                rotasjon={Math.PI}
                                bredde={hus.bredde * 0.55}
                                hoyde={ETASJE_H * 0.55}
                                klikk={klikk}
                            />
                        </group>
                    );
                })}

            {status === "valgt" && <Nal posisjon={[0, hoyde + TAK_H + 0.3, 0]} farger={farger} />}
        </group>
    );
}

// Enkle trær. De er i fjordfarger, fordi grønt bare brukes for «passer deg».
function Tre({ x, z, farger }) {
    return (
        <group position={[x, 0, z]}>
            <mesh position={[0, 0.35, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.12, 0.7, 8]} />
                <meshStandardMaterial color={farger.fjord900} />
            </mesh>
            <mesh position={[0, 1.3, 0]} castShadow>
                <coneGeometry args={[0.7, 1.7, 12]} />
                <meshStandardMaterial color={farger.fjord500} roughness={0.9} />
            </mesh>
        </group>
    );
}

// Modellplaten med kant og gangveien gjennom prosjektet, som i nabolagskartet
function Tomt({ farger }) {
    const bredde = SONE_B * SKALA + PLATE_KANT * 2;
    const dybde = SONE_D * SKALA + PLATE_KANT * 2;

    return (
        <group>
            <mesh position={[0, -0.25, 0]} receiveShadow>
                <boxGeometry args={[bredde, 0.5, dybde]} />
                <meshStandardMaterial color={farger.fjord100} roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
                <planeGeometry args={[bredde, dybde]} />
                <meshStandardMaterial color={farger.mist} roughness={1} />
            </mesh>

            {/* Gangveien fra vest mot øst */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, tilZ(GANGVEI_Y)]} receiveShadow>
                <planeGeometry args={[bredde, 1]} />
                <meshStandardMaterial color={farger.linje} roughness={1} />
            </mesh>

            {TRAER.map(([x, y]) => (
                <Tre key={`${x}-${y}`} x={tilX(x)} z={tilZ(y)} farger={farger} />
            ))}
        </group>
    );
}

export default function ProsjektModell({ statusFor, onVelg = null }) {
    const farger = useMemo(lesFarger, []);
    const [peker, setPeker] = useState(false);
    // På smal skjerm står kameraet lenger unna, så hele prosjektet får plass
    const smal = typeof window !== "undefined" && window.innerWidth < 600;

    return (
        <Canvas
            shadows
            flat // ingen tonemapping, så fargene blir som i tokens.css
            frameloop="demand" // tegner bare på nytt når noe endres, sparer batteri
            dpr={[1, 2]}
            camera={{ position: smal ? [14, 26, 48] : [12, 20, 38], fov: 40 }}
            style={{ cursor: peker ? "pointer" : "grab" }}
        >
            <hemisphereLight args={[farger.hvit, farger.fjord100, 1.6]} />
            <directionalLight
                position={[14, 22, 16]}
                intensity={2.2}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-24}
                shadow-camera-right={24}
                shadow-camera-top={24}
                shadow-camera-bottom={-24}
            />

            <Tomt farger={farger} />
            <Leilighetsbygg statusFor={statusFor} onVelg={onVelg} setPeker={setPeker} farger={farger} />
            {HUSENE.map((hus) => (
                <Hus
                    key={hus.id}
                    hus={hus}
                    bolig={BOLIGER.find((b) => b.enhet === hus.id)}
                    statusFor={statusFor}
                    onVelg={onVelg}
                    setPeker={setPeker}
                    farger={farger}
                />
            ))}

            <OrbitControls
                target={[0, 1.5, 0]}
                enablePan={false}
                minDistance={18}
                maxDistance={70}
                maxPolarAngle={Math.PI / 2.15} // kameraet kan ikke gå under bakken
            />
        </Canvas>
    );
}