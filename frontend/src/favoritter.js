import { useSyncExternalStore } from "react";

// Favorittene lagres i nettleseren (localStorage) som en liste med enhetsnumre, for eksempel ["L0302", "R03"].
// useFavoritter() gir samme liste overalt, så tallet i Header oppdateres med en gang man trykker på et hjerte.

const NOKKEL = "boligvelgeren:favoritter";
const lyttere = new Set();
let liste = les();

function les() {
    try {
        const verdi = JSON.parse(localStorage.getItem(NOKKEL) ?? "[]");
        return Array.isArray(verdi) ? verdi : [];
    } catch {
        return [];
    }
}

function lagre(ny) {
    liste = ny;
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(ny));
    } catch {
        // Privat vindu eller blokkert lagring: favorittene huskes bare til siden lukkes
    }
    lyttere.forEach((l) => l());
}

export function byttFavoritt(enhet) {
    lagre(liste.includes(enhet) ? liste.filter((e) => e !== enhet) : [...liste, enhet]);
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
    // Hold flere faner i takt
    const vedLagring = (e) => {
        if (e.key === NOKKEL) {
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
