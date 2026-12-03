// Leser boligdataene fra boliger.csv (laget av gruppa).
// "?raw" gjør at Vite gir oss filen som vanlig tekst.
// Senere kan dette byttes ut med et kall til backend, for eksempel fetch("/api/boliger").
import csv from "./boliger.csv?raw";

function lesCsv(tekst) {
    // Fjern eventuell BOM (usynlig tegn Excel legger først i filen)
    const [overskrift, ...rader] = tekst
        .replace(/^\uFEFF/, "")
        .trim()
        .split(/\r?\n/);
    const kolonner = overskrift.split(";");

    return rader.map((rad) => {
        const felt = rad.split(";");
        const b = Object.fromEntries(kolonner.map((k, i) => [k, felt[i]]));

        return {
            id: Number(b.id),
            enhet: b.enhetsnummer,
            type: b.boligtype,
            pris: Number(b.pris),
            omkostninger: Number(b.omkostninger),
            totalpris: Number(b.pris) + Number(b.omkostninger),
            felleskostnader: Number(b.felleskostnader),
            rom: Number(b.rom),
            m2: Number(b.m2),
            etasje: Number(b.etasje),
            sol: b.sol,
            utsikt: b.utsikt,
            status: b.status, // "Ledig", "Reservert" eller "Solgt"
        };
    });
}

export const BOLIGER = lesCsv(csv);
export const LEDIGE = BOLIGER.filter((b) => b.status === "Ledig");