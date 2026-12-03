// De tre spørsmålene på forsiden, og lagring av svarene i nettleseren.
// Svarene sendes til backend (POST /api/sok), som regner ut hvilke boliger som passer.

export const BUDSJETT = [
    { verdi: 4_000_000, tekst: "Opptil 4 mill." },
    { verdi: 5_000_000, tekst: "Opptil 5 mill." },
    { verdi: 6_000_000, tekst: "Opptil 6 mill." },
    { verdi: 7_000_000, tekst: "Opptil 7 mill." },
    { verdi: 8_000_000, tekst: "Opptil 8 mill." },
    { verdi: null, tekst: "Over 8 mill." },
];

export const SOVEROM = [
    { verdi: 1, tekst: "1 soverom" },
    { verdi: 2, tekst: "2 soverom" },
    { verdi: 3, tekst: "3 soverom" },
    { verdi: 4, tekst: "4 eller flere" },
];

export const VIKTIGST = [
    { verdi: "sol", tekst: "Mye sol" },
    { verdi: "utsikt", tekst: "Utsikt" },
    { verdi: "hoy-etasje", tekst: "Høy etasje" },
    { verdi: "lave-felleskostnader", tekst: "Lave felleskostnader" },
    { verdi: "hage", tekst: "Egen hage" },
];

export const MAKS_VIKTIGST = 2;

const NOKKEL = "boligvelgeren:svar";

export function lagreSvar(svar) {
    try {
        localStorage.setItem(NOKKEL, JSON.stringify({ ...svar, lagret: new Date().toISOString() }));
    } catch {
        // Privat nettleservindu eller blokkert lagring: siden virker likevel, svarene huskes bare ikke
    }
}

export function hentSvar() {
    try {
        const tekst = localStorage.getItem(NOKKEL);
        if (!tekst) return null;
        const svar = JSON.parse(tekst);
        return typeof svar?.soverom === "number" ? svar : null;
    } catch {
        return null;
    }
}

export function tekstFor(liste, verdi) {
    return liste.find((v) => v.verdi === verdi)?.tekst ?? "";
}

export function kroner(belop) {
    return new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 0 }).format(belop) + " kr";
}

// Sol med faste tidspunkter (regel 5 i README): morgen, ettermiddag og kveld.
// Regnes ut fra himmelretningen i boligdataene, så det er et anslag, ikke en solstudie.
export function solTider(sol) {
    const s = sol.toLowerCase();
    const ost = s.includes("øst");
    const vest = s.includes("vest");
    const sor = s.includes("sør");
    return [
        { navn: "Morgen", sol: ost },
        { navn: "Ettermiddag", sol: sor },
        { navn: "Kveld", sol: vest },
    ];
}
