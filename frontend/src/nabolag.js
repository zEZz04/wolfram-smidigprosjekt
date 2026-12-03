// Eksempeldata for nabolagssiden (/nabolaget).
// Caset har ingen adresse, så alle steder, navn, avstander og rutetider er FIKTIVE.
// [FYLL INN: ekte steder, avstander og rutetider fra EIER AS når adressen er kjent]
//
// Kartet er 1000 × 640 enheter, og 1 enhet er omtrent 2 meter.
// Gangtiden regnes ut fra lengden på ruten fra døra til boligen (se ruteFor).

export const METER_PER_ENHET = 2;
const GANGFART = 80; // meter i minuttet, omtrent 5 km/t

export const KATEGORIER = {
    skole: "Skole",
    barnehage: "Barnehage",
    butikk: "Dagligvare",
    senter: "Kjøpesenter",
    buss: "Buss",
    tog: "Tog",
    park: "Park",
    tur: "Turområde",
    helse: "Helse",
};

// Gangveien gjennom prosjektet går øst-vest på y = 330. Alle ruter går fra døra til boligen, ned til gangveien,
// langs den til stedet der ruten forlater prosjektet (fraG), og videre langs punktene i vei.
export const GANGVEI_Y = 330;

export const STEDER = [
    {
        id: "barnehage",
        navn: "Tunet barnehage",
        kategori: "barnehage",
        pos: [375, 497],
        bygg: [330, 470, 90, 55],
        fraG: 415,
        vei: [[415, 470]],
        bil: 1,
        tekst: "Barnehage med fire avdelinger og stor uteplass.",
    },
    {
        id: "skole",
        navn: "Dalen barneskole",
        kategori: "skole",
        pos: [195, 175],
        bygg: [140, 140, 110, 70],
        fraG: 280,
        vei: [[280, 175], [250, 175]],
        bil: 3,
        tekst: "Barneskole for 1. til 7. trinn. Skoleveien har fortau og gangfelt hele veien.",
        bilde: "/bilder/nabolag/skole.jpg",
    },
    {
        id: "butikk",
        navn: "Nærbutikken",
        kategori: "butikk",
        pos: [760, 275],
        bygg: [720, 250, 80, 50],
        fraG: 700,
        vei: [[700, 275], [720, 275]],
        bil: 1,
        tekst: "Dagligvarebutikk med åpent til 23 på hverdager.",
    },
    {
        id: "senter",
        navn: "Torget kjøpesenter",
        kategori: "senter",
        pos: [835, 520],
        bygg: [760, 480, 150, 80],
        fraG: 700,
        vei: [[700, 520], [760, 520]],
        bil: 3,
        tekst: "Kjøpesenter med apotek, vinmonopol, frisør og rundt 40 butikker.",
    },
    {
        id: "helse",
        navn: "Dalen legesenter",
        kategori: "helse",
        pos: [835, 357],
        bygg: [790, 330, 90, 55],
        fraG: 700,
        vei: [[700, 357], [790, 357]],
        bil: 3,
        tekst: "Legesenter med fastleger og helsestasjon.",
    },
    {
        id: "buss",
        navn: "Dalveien holdeplass",
        kategori: "buss",
        pos: [640, 466],
        bygg: [620, 444, 40, 10],
        fraG: 610,
        vei: [[610, 430], [630, 430], [630, 444]],
        bil: null,
        tekst: "Holdeplass rett ved prosjektet, med leskur og sanntidsskjerm.",
        avganger: [
            { linje: "23", mot: "Sentrum", forste: "05:32", siste: "00:12", hvert: 10, reisetid: 22 },
            { linje: "23", mot: "Torget", forste: "05:37", siste: "00:17", hvert: 10, reisetid: 4 },
            { linje: "140", mot: "Sentrum ekspress", forste: "06:05", siste: "20:05", hvert: 30, reisetid: 14 },
        ],
    },
    {
        id: "tog",
        navn: "Dalen stasjon",
        kategori: "tog",
        pos: [835, 116],
        bygg: [780, 78, 110, 12],
        fraG: 700,
        vei: [[700, 116], [835, 116], [835, 92]],
        bil: 4,
        tekst: "Lokaltog og regiontog. Innfartsparkering og sykkelparkering ved stasjonen.",
        bilde: "/bilder/nabolag/stasjon.jpg",
        avganger: [
            { linje: "L1", mot: "Sentrum", forste: "05:08", siste: "00:38", hvert: 15, reisetid: 18 },
            { linje: "R10", mot: "Flyplassen", forste: "05:24", siste: "23:54", hvert: 30, reisetid: 41 },
        ],
    },
    {
        id: "park",
        navn: "Dalparken",
        kategori: "park",
        pos: [520, 160],
        bygg: null,
        fraG: 610,
        vei: [[610, 230], [560, 230], [560, 212]],
        bil: null,
        tekst: "Park med lekeplass, ballbinge og gangstier, rett nord for boligene.",
        bilde: "/bilder/nabolag/park.jpg",
    },
    {
        id: "tur",
        navn: "Skogkanten turområde",
        kategori: "tur",
        pos: [100, 300],
        bygg: null,
        fraG: 280,
        vei: [[280, 370], [160, 335], [112, 316]],
        bil: 3,
        tekst: "Turstier og lysløype inn i skogen. Fint for løping, sykling og ski om vinteren.",
    },
];

// Byggene i prosjektet. dor er der kjøperen går ut, og der fotsporene starter.
export const PROSJEKT = {
    sone: [300, 250, 384, 158],
    bygg: [
        { id: "leiligheter", navn: "Leiligheter", rekt: [430, 262, 160, 50] },
        ...[1, 2, 3, 4].map((n) => ({ id: `R0${n}`, rekt: [430 + (n - 1) * 41, 350, 37, 40] })),
        { id: "T01", rekt: [314, 266, 40, 40] },
        { id: "T02", rekt: [354, 266, 40, 40] },
        { id: "E01", rekt: [314, 350, 38, 40] },
        { id: "E02", rekt: [362, 350, 38, 40] },
    ],
    // Der ruten starter når ingen bolig er valgt: midt på gangveien
    midt: [510, GANGVEI_Y],
};

// Gjør om et enhetsnummer til en enkel bolig, så nabolagssiden ikke må hente alle boligene.
// L0302 er en leilighet, R04 et rekkehus, T01 en tomannsbolig og E02 en enebolig.
export function boligFraEnhet(enhet) {
    const e = String(enhet ?? "").toUpperCase();
    const typer = { L: "Leilighet", R: "Rekkehus", T: "Tomannsbolig", E: "Enebolig" };
    if (!/^(L0[1-4]0[1-6]|R0[1-4]|T0[12]|E0[12])$/.test(e)) return null;
    return { enhetsnummer: e, boligtype: typer[e[0]] };
}

// Hvilket bygg i kartet boligen ligger i
export function byggFor(bolig) {
    if (!bolig) return null;
    return bolig.boligtype === "Leilighet" ? "leiligheter" : bolig.enhetsnummer;
}

// Døra til boligen: oppgang A eller B for leilighetene, ellers inngangen til huset
export function dorFor(bolig) {
    if (!bolig) return null;
    const nr = Number(bolig.enhetsnummer.slice(-2));
    if (bolig.boligtype === "Leilighet") return nr <= 3 ? [470, 312] : [550, 312];
    const bygg = PROSJEKT.bygg.find((b) => b.id === bolig.enhetsnummer);
    const [x, y, b, h] = bygg.rekt;
    // Husene over gangveien har døra mot sør, husene under mot nord
    return y < GANGVEI_Y ? [x + b / 2, y + h] : [x + b / 2, y];
}

// Hele gangveien fra boligen (eller midt i prosjektet) til stedet
export function ruteFor(sted, bolig = null) {
    const dor = dorFor(bolig);
    const punkter = [
        ...(dor ? [dor, [dor[0], GANGVEI_Y]] : [PROSJEKT.midt]),
        [sted.fraG, GANGVEI_Y],
        ...sted.vei,
    ];
    return punkter.filter((p, i) => i === 0 || p[0] !== punkter[i - 1][0] || p[1] !== punkter[i - 1][1]);
}

// Faste valg i stedet for filtre (regel 5): hver profil markerer de stedene som betyr mest for den
export const PROFILER = [
    { id: "alle", navn: "Alt", steder: null },
    { id: "familie", navn: "Barnefamilie", steder: ["barnehage", "skole", "park", "helse"] },
    { id: "pendler", navn: "Pendler", steder: ["buss", "tog", "butikk"] },
    { id: "tur", navn: "Tur og natur", steder: ["park", "tur"] },
    { id: "hverdag", navn: "Hverdag", steder: ["butikk", "senter", "helse"] },
];

export function ruteLengde(rute) {
    let sum = 0;
    for (let i = 1; i < rute.length; i++) {
        sum += Math.hypot(rute[i][0] - rute[i - 1][0], rute[i][1] - rute[i - 1][1]);
    }
    return sum;
}

// Gange fra boligen (eller midt i prosjektet): meter og minutter, rundet til nærmeste 10 meter og hele minutter
export function gange(sted, bolig = null) {
    const meter = Math.round((ruteLengde(ruteFor(sted, bolig)) * METER_PER_ENHET) / 10) * 10;
    return { meter, minutter: Math.max(1, Math.round(meter / GANGFART)) };
}

export function avstandTekst(meter) {
    return meter >= 1000 ? `${String((meter / 1000).toFixed(1)).replace(".", ",")} km` : `${meter} m`;
}

const tilMinutter = (hhmm) => {
    const [t, m] = hhmm.split(":").map(Number);
    return t * 60 + m;
};

const tilKlokke = (min) => {
    const m = ((min % 1440) + 1440) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

// De neste avgangene for en linje, regnet ut fra første og siste avgang og hvor ofte den går
export function nesteAvganger(linje, naa = new Date(), antall = 3) {
    const forste = tilMinutter(linje.forste);
    let siste = tilMinutter(linje.siste);
    if (siste < forste) siste += 1440; // går over midnatt
    const klokkaNaa = naa.getHours() * 60 + naa.getMinutes();
    let m = klokkaNaa;
    if (m < forste && m + 1440 <= siste) m += 1440; // natt etter midnatt hører til gårsdagens rute
    const forskyvning = m - klokkaNaa;

    const resultat = [];
    let neste = m <= forste ? forste : forste + Math.ceil((m - forste) / linje.hvert) * linje.hvert;
    let dag = 0;
    while (resultat.length < antall) {
        if (neste > siste) {
            dag += 1;
            neste = forste;
        }
        const om = neste + dag * 1440 - m;
        // «i morgen» bare når avgangen er etter midnatt og det er lenge til
        const iMorgen = neste + dag * 1440 - forskyvning >= 1440 && om > 120;
        resultat.push({ klokke: tilKlokke(neste), om, iMorgen });
        neste += linje.hvert;
    }
    return resultat;
}

// Adresser til boligene. FIKTIVE, fordi caset ikke har adresse.
// [FYLL INN: ekte gateadresse, postnummer og sted fra EIER AS]
// Leilighetene får bruksenhetsnummer som på norske leiligheter: H + etasje + nummer, for eksempel H0302.
export const POSTSTED = "Dalen";

export function adresseFor(bolig) {
    const nr = Number(bolig.enhetsnummer.slice(-2));
    switch (bolig.boligtype) {
        case "Leilighet":
            return {
                gate: "Dalveien 12",
                tillegg: `oppgang ${nr <= 3 ? "A" : "B"}, leilighet H${bolig.enhetsnummer.slice(1)}`,
            };
        case "Rekkehus":
            return { gate: `Dalveien 14 ${"ABCD"[nr - 1] ?? ""}`.trim(), tillegg: null };
        case "Tomannsbolig":
            return { gate: `Skoleveien 3 ${"AB"[nr - 1] ?? ""}`.trim(), tillegg: null };
        default:
            return { gate: `Skoleveien ${3 + nr * 2}`, tillegg: null };
    }
}
