// Utregninger for lånekalkulatoren (boligsiden), månedsprisen på treffkortene og «Hva har jeg råd til?».
// Alt er anslag: nominell rente, annuitetslån, uten gebyrer. Det er banken som avgjør hvor mye kjøperen kan låne.

export const RENTE_VALG = [4.5, 5.24, 6];
export const STANDARD_RENTE = 5.24;
export const AAR_VALG = [20, 25, 30];
export const STANDARD_AAR = 25;

// Hovedregelen i utlånsforskriften: minst 10 % egenkapital, og samlet gjeld inntil 5 ganger brutto årsinntekt.
// Gjelder alle som tar opp boliglån, ikke bare førstegangskjøpere.
export const MIN_EGENKAPITAL = 0.1;
export const GJELDSGRAD = 5;

// Faste valg for egenkapital på treffsiden (regel 5: faste valg i stedet for glidere)
export const EGENKAPITAL_VALG = [10, 15, 20, 25];

// Terminbeløp per måned for et annuitetslån
export function terminbelop(lan, rentePst = STANDARD_RENTE, aar = STANDARD_AAR) {
    if (lan <= 0) return 0;
    const r = rentePst / 100 / 12;
    const n = aar * 12;
    return (lan * r) / (1 - Math.pow(1 + r, -n));
}

// Hva boligen koster i måneden med lån og felleskostnader
export function manedskostnad({ totalpris, felleskostnader = 0, egenkapital, rente = STANDARD_RENTE, aar = STANDARD_AAR }) {
    const lan = Math.max(0, totalpris - egenkapital);
    const termin = terminbelop(lan, rente, aar);
    return { lan, termin, totalt: termin + felleskostnader };
}

// «Hva har jeg råd til?»: maks lån er 5 × inntekt minus annen gjeld.
// Kjøpesummen begrenses også av egenkapitalen, som må være minst 10 % av den.
export function maksKjopesum({ inntekt, gjeld = 0, egenkapital }) {
    const maksLan = Math.max(0, inntekt * GJELDSGRAD - gjeld);
    const egenkapitalGrense = egenkapital / MIN_EGENKAPITAL;
    return { maksLan, egenkapitalGrense, maksPris: Math.min(maksLan + egenkapital, egenkapitalGrense) };
}

// Det høyeste budsjettvalget (BUDSJETT i svar.js) som er innenfor maks kjøpesum.
// Over det høyeste beløpet gir «Over 8 mill.» (verdi null). Under det laveste gir det laveste.
export function budsjettFor(maksPris, budsjett) {
    const belop = budsjett.filter((b) => b.verdi !== null);
    const hoyeste = belop[belop.length - 1];
    if (maksPris > hoyeste.verdi) return budsjett.find((b) => b.verdi === null) ?? hoyeste;
    return belop.filter((b) => b.verdi <= maksPris).pop() ?? belop[0];
}

const NOKKEL = "boligvelgeren:egenkapital";

export function hentEgenkapitalAndel() {
    try {
        const v = Number(localStorage.getItem(NOKKEL));
        return EGENKAPITAL_VALG.includes(v) ? v : EGENKAPITAL_VALG[0];
    } catch {
        return EGENKAPITAL_VALG[0];
    }
}

export function lagreEgenkapitalAndel(andel) {
    try {
        localStorage.setItem(NOKKEL, String(andel));
    } catch {
        // Blokkert lagring: valget huskes bare ikke
    }
}
