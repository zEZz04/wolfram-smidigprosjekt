import { BOLIGER } from "../../data/boliger.js";

// Felles data og regler for fasaden. Brukes både av tegningen (Fasade.jsx) og 3D-modellen (Fasade3D.jsx),
// slik at de alltid viser det samme.

// Leilighetene står i bygget, resten står som hus foran.
export const LEILIGHETER = BOLIGER.filter((b) => b.type === "Leilighet");
export const ETASJER = [...new Set(LEILIGHETER.map((b) => b.etasje))].sort((a, b) => b - a);
export const HUSGRUPPER = ["Rekkehus", "Tomannsbolig", "Enebolig"]
    .map((type) => ({ type, boliger: BOLIGER.filter((b) => b.type === type) }))
    .filter((g) => g.boliger.length > 0);

// Valgene for antall soverom, samme som spørsmål 2 (SOVEROM i svar.js). 4 betyr "4 eller flere".
// Soverom = antall rom minus stuen, likt som på boligsiden og i backend.
export const VALG = [1, 2, 3, 4];

export function soveromFor(bolig) {
    return Math.max(bolig.rom - 1, 1);
}

export function passerSoverom(bolig, soverom) {
    return soverom === 4 ? soveromFor(bolig) >= 4 : soveromFor(bolig) === soverom;
}

export function statusFor(bolig, soverom) {
    if (bolig.status === "Solgt") return "solgt";
    if (bolig.status === "Reservert") return "reservert";
    return passerSoverom(bolig, soverom) ? "treff" : "ledig";
}