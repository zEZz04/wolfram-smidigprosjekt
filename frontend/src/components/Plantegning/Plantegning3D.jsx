import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { B, lagRom, solRetninger } from "./Plantegning.jsx";

// Plantegningen reist opp i 3D, som et dukkehus uten tak.
// Rommene og størrelsene kommer fra lagRom i Plantegning.jsx, så 2D og 3D alltid viser det samme,
// og nye boliger i boliger.csv får 3D-plantegning automatisk. Sola står på solsiden fra CSV-en og
// lyser inn, så man ser hvilke rom som får sol. Illustrasjon, ikke ekte plantegning.

const SKALA = 1 / 32; // 320 SVG-enheter blir 10 enheter i 3D
const VEGG_H = 0.9;
const INNERVEGG = 0.06;
const YTTERVEGG = 0.16;
const SOL_AVSTAND = 8;

// Fargene hentes fra tokens.css. Oransje brukes bare for sola, som i designdokumentet.
function lesFarger() {
    const stil = getComputedStyle(document.documentElement);
    const hent = (navn) => stil.getPropertyValue(`--${navn}`).trim();
    return {
        fjord900: hent("fjord-900"),
        fjord700: hent("fjord-700"),
        fjord100: hent("fjord-100"),
        mist: hent("mist"),
        hvit: hent("white"),
        linje: hent("line"),
        ink600: hent("ink-600"),
        sol: hent("sun-500"),
    };
}

// En rett vegg fra ett punkt til et annet på gulvet
function Vegg({ fra, til, tykkelse, farge }) {
    const [x1, z1] = fra;
    const [x2, z2] = til;
    const lengde = Math.hypot(x2 - x1, z2 - z1);
    const vinkel = -Math.atan2(z2 - z1, x2 - x1);
    return (
        <mesh position={[(x1 + x2) / 2, VEGG_H / 2, (z1 + z2) / 2]} rotation={[0, vinkel, 0]} castShadow receiveShadow>
            <boxGeometry args={[lengde + tykkelse, VEGG_H, tykkelse]} />
            <meshStandardMaterial color={farge} roughness={0.9} />
        </mesh>
    );
}

// De fire sidene av et rektangel som vegger
function Vegger({ x, z, b, d, tykkelse, farge }) {
    return (
        <>
            <Vegg fra={[x, z]} til={[x + b, z]} tykkelse={tykkelse} farge={farge} />
            <Vegg fra={[x, z + d]} til={[x + b, z + d]} tykkelse={tykkelse} farge={farge} />
            <Vegg fra={[x, z]} til={[x, z + d]} tykkelse={tykkelse} farge={farge} />
            <Vegg fra={[x + b, z]} til={[x + b, z + d]} tykkelse={tykkelse} farge={farge} />
        </>
    );
}

function Rom({ rom, forskyv, farger }) {
    const x = rom.x * SKALA + forskyv[0];
    const z = rom.y * SKALA + forskyv[1];
    const b = rom.b * SKALA;
    const d = rom.h * SKALA;
    const gulv = rom.stue ? farger.fjord100 : rom.navn === "Bad" ? farger.mist : farger.hvit;

    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x + b / 2, 0.01, z + d / 2]} receiveShadow>
                <planeGeometry args={[b, d]} />
                <meshStandardMaterial color={gulv} roughness={1} />
            </mesh>
            <Vegger x={x} z={z} b={b} d={d} tykkelse={INNERVEGG} farge={farger.fjord700} />

            {/* Navn og størrelse midt i rommet */}
            <Html position={[x + b / 2, 0.05, z + d / 2]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
                <div className="plan3d__etikett">
                    <strong>{rom.navn}</strong>
                    <span>ca. {rom.m2} m²</span>
                </div>
            </Html>
        </group>
    );
}

// Sola utenfor veggen på solsiden. Lyset kaster skygger fra veggene, så man ser hvor sola kommer inn.
function Sol({ retning, farger, styrke }) {
    const [dx, dz] = retning;
    const posisjon = [dx * SOL_AVSTAND, 5, dz * SOL_AVSTAND];
    return (
        <group>
            <mesh position={posisjon}>
                <sphereGeometry args={[0.45, 24, 24]} />
                <meshBasicMaterial color={farger.sol} />
            </mesh>
            <directionalLight
                position={posisjon}
                intensity={styrke}
                castShadow
                shadow-mapSize={[1024, 1024]}
                shadow-camera-left={-8}
                shadow-camera-right={8}
                shadow-camera-top={8}
                shadow-camera-bottom={-8}
            />
        </group>
    );
}

// Nordpil i hjørnet, som på tegningen
function Nordpil({ posisjon, farger }) {
    return (
        <group position={posisjon}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <coneGeometry args={[0.18, 0.5, 3]} />
                <meshBasicMaterial color={farger.ink600} />
            </mesh>
            <Html position={[0, 0.05, -0.55]} center style={{ pointerEvents: "none" }}>
                <span className="plan3d__nord">N</span>
            </Html>
        </group>
    );
}

export default function Plantegning3D({ bolig }) {
    const farger = useMemo(lesFarger, []);
    const { rom, hoyde } = useMemo(() => lagRom(bolig), [bolig]);
    const sol = useMemo(() => solRetninger(bolig.sol), [bolig.sol]);

    const bredde = B * SKALA;
    const dybde = hoyde * SKALA;
    // Midt i boligen står i midten av scenen. Sør (nederst på tegningen) er mot kameraet.
    const forskyv = [-bredde / 2, -dybde / 2];

    return (
        <Canvas shadows flat frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 9, 9], fov: 40 }}>
            <hemisphereLight args={[farger.hvit, farger.linje, 1.4]} />
            {sol.map((retning, i) => (
                <Sol key={i} retning={retning} farger={farger} styrke={2 / sol.length} />
            ))}

            {/* Grunnplaten under boligen */}
            <mesh position={[0, -0.06, 0]} receiveShadow>
                <boxGeometry args={[bredde + 1, 0.12, dybde + 1]} />
                <meshStandardMaterial color={farger.linje} roughness={1} />
            </mesh>

            {rom.map((r) => (
                <Rom key={r.navn} rom={r} forskyv={forskyv} farger={farger} />
            ))}

            {/* Yttervegg */}
            <Vegger x={forskyv[0]} z={forskyv[1]} b={bredde} d={dybde} tykkelse={YTTERVEGG} farge={farger.fjord900} />

            <Nordpil posisjon={[bredde / 2 + 0.3, 0, -dybde / 2 - 0.1]} farger={farger} />

            <OrbitControls
                target={[0, 0, 0]}
                enablePan={false}
                minDistance={6}
                maxDistance={22}
                maxPolarAngle={Math.PI / 2.3} // kameraet kan ikke gå under gulvet
            />
        </Canvas>
    );
}