import { useSyncExternalStore } from "react";
import { naaverendeBruker, paBrukerEndring } from "./bruker.js";

// Favorittene er en liste med enhetsnumre, for eksempel ["L0302", "R03"]. Rekkefølgen er prioriteringen.
// Uten bruker lagres de i nettleseren (localStorage). Er kjøperen logget inn, lagres de på kontoen
// via /api/favoritter. useFavoritter() gir samme liste overalt, så tallet i Header oppdateres med en gang.
//
// Når kjøperen logger inn eller oppretter bruker, flyttes favorittene fra nettleseren over til kontoen,
// og nettleseren tømmes. Da ligger de ikke igjen på en delt datamaskin etter at man har logget ut.

const NOKKEL = "boligvelgeren:favoritter";
const TIPS_SKJULT = "boligvelgeren:favoritt-tips-skjult";
export const FAVORITT_TIPS = "boligvelgeren:favoritt-tips";

const lyttere = new Set();
let liste = les();
let paaKonto = false;
let tipsVist = false;

function les() {
    try {
        const verdi = JSON.parse(localStorage.getItem(NOKKEL) ?? "[]");
        return Array.isArray(verdi) ? verdi : [];
    } catch {
        return [];
    }
}

function skrivLokalt(ny) {
    try {
        if (ny.length) localStorage.setItem(NOKKEL, JSON.stringify(ny));
        else localStorage.removeItem(NOKKEL);
    } catch {
        // Privat vindu eller blokkert lagring: favorittene huskes bare til siden lukkes
    }
}

function sett(ny) {
    liste = ny;
    lyttere.forEach((l) => l());
}

async function lagreKonto(ny) {
    const svar = await fetch("/api/favoritter", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ny),
    });
    if (!svar.ok) throw new Error(`Status ${svar.status}`);
    return svar.json();
}

function lagre(ny) {
    sett(ny);
    if (paaKonto) {
        // Lagres i bakgrunnen. Feiler det, henter vi listen fra kontoen på nytt, så siden viser det som faktisk er lagret.
        lagreKonto(ny).catch(hentFraKonto);
    } else {
        skrivLokalt(ny);
    }
}

async function hentFraKonto() {
    try {
        const svar = await fetch("/api/favoritter");
        if (svar.ok) sett(await svar.json());
    } catch {
        // Beholder listen vi har
    }
}

// Kjøperen har logget inn eller opprettet bruker: slå sammen kontoen og nettleseren
async function kobleTilKonto() {
    try {
        const svar = await fetch("/api/favoritter");
        if (!svar.ok) return;
        const konto = await svar.json();
        const lokale = les();
        const nye = lokale.filter((e) => !konto.includes(e));
        let samlet = [...konto, ...nye];
        if (nye.length) samlet = await lagreKonto(samlet);
        paaKonto = true;
        skrivLokalt([]);
        sett(samlet);
        if (lokale.length) {
            window.dispatchEvent(new CustomEvent(FAVORITT_TIPS, { detail: { type: "flyttet" } }));
        }
    } catch {
        // Får vi ikke kontakt, bruker vi favorittene i nettleseren som før
    }
}

paBrukerEndring(() => {
    const bruker = naaverendeBruker();
    if (bruker && !paaKonto) {
        kobleTilKonto();
    } else if (bruker === null && paaKonto) {
        paaKonto = false;
        sett(les());
    }
});

// Etter første hjerte uten bruker: fortell at favoritten bare ligger i nettleseren. Én gang per besøk,
// og aldri igjen hvis kjøperen har trykket «Ikke nå».
function visTipsOmKonto() {
    if (tipsVist || paaKonto || naaverendeBruker() !== null) return;
    try {
        if (localStorage.getItem(TIPS_SKJULT)) return;
    } catch {
        return;
    }
    tipsVist = true;
    window.dispatchEvent(new CustomEvent(FAVORITT_TIPS, { detail: { type: "lagret-lokalt" } }));
}

export function skjulTipsOmKonto() {
    try {
        localStorage.setItem(TIPS_SKJULT, "1");
    } catch {
        // Da kan tipset komme igjen neste besøk, det er greit
    }
}

export function byttFavoritt(enhet) {
    const fjernes = liste.includes(enhet);
    lagre(fjernes ? liste.filter((e) => e !== enhet) : [...liste, enhet]);
    if (!fjernes) visTipsOmKonto();
}

// Flytter en favoritt opp (retning -1) eller ned (retning 1). Rekkefølgen er prioriteringen kjøperen sender inn.
export function flyttFavoritt(enhet, retning) {
    const i = liste.indexOf(enhet);
    const j = i + retning;
    if (i < 0 || j < 0 || j >= liste.length) return;
    const ny = [...liste];
    [ny[i], ny[j]] = [ny[j], ny[i]];
    lagre(ny);
}

function abonner(lytter) {
    lyttere.add(lytter);
    // Hold flere faner i takt når favorittene ligger i nettleseren
    const vedLagring = (e) => {
        if (e.key === NOKKEL && !paaKonto) {
            liste = les();
            lytter();
        }
    };
    window.addEventListener("storage", vedLagring);
    return () => {
        lyttere.delete(lytter);
        window.removeEventListener("storage", vedLagring);
    };
}

export function useFavoritter() {
    return useSyncExternalStore(abonner, () => liste);
}
