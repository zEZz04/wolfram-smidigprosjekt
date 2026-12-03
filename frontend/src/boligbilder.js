// Stemningsbilder per boligtype. Leiligheter av samme type (samme siste siffer i enhetsnummeret)
// er like i alle etasjer, så de deler bilde. Bildene ligger i public/bilder/boliger/.
// Alle bildene er illustrasjoner, ikke ekte bilder av boligene.

// Bildene er AI-generert i Figma (filen «Boligvelgeren – bilder») og er bare eksempler.
const NAVN = [
    "leilighet-1",
    "leilighet-2",
    "leilighet-3",
    "leilighet-4",
    "leilighet-5",
    "leilighet-6",
    "rekkehus",
    "tomannsbolig",
    "enebolig",
];
const BILDER = Object.fromEntries(NAVN.map((n) => [n, `/bilder/boliger/${n}.jpg`]));

export function typeNokkel(bolig) {
    if (bolig.boligtype === "Leilighet") return `leilighet-${bolig.enhetsnummer.slice(-1)}`;
    return bolig.boligtype.toLowerCase();
}

export function bildeFor(bolig) {
    return BILDER[typeNokkel(bolig)] ?? null;
}

// Flere bilder per boligtype til bildegalleriet på boligsiden. Romtypene deles mellom boliger av samme slag.
const EKSTRA = {
    leilighet: [
        ["leilighet-soverom", "Soverom"],
        ["leilighet-bad", "Bad"],
        ["leilighet-balkong", "Balkong"],
        ["leilighet-bygg", "Bygget og gårdsrommet"],
    ],
    rekkehus: [
        ["rekkehus-stue", "Stue og kjøkken"],
        ["hus-barnerom", "Soverom"],
        ["hus-bad", "Bad"],
        ["rekkehus-hage", "Hage og terrasse"],
    ],
    tomannsbolig: [
        ["tomannsbolig-stue", "Stue og kjøkken"],
        ["hus-barnerom", "Soverom"],
        ["hus-bad", "Bad"],
        ["tomannsbolig-hage", "Hage"],
    ],
    enebolig: [
        ["enebolig-stue", "Stue"],
        ["enebolig-kjokken", "Kjøkken"],
        ["hus-barnerom", "Soverom"],
        ["hus-bad", "Bad"],
    ],
};

// Alle bildene til en bolig: { src, tekst }. Det første er det samme som på MatchKort.
export function galleriFor(bolig) {
    const forste = bildeFor(bolig);
    const hovedtekst = bolig.boligtype === "Leilighet" ? "Stue og kjøkken" : "Huset sett utenfra";
    const ekstra = EKSTRA[bolig.boligtype.toLowerCase()] ?? [];
    return [
        ...(forste ? [{ src: forste, tekst: hovedtekst }] : []),
        ...ekstra.map(([navn, tekst]) => ({ src: `/bilder/boliger/${navn}.jpg`, tekst })),
    ];
}
