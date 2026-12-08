// Åpner chatten fra hvor som helst på siden, for eksempel fra et MatchKort.
// enhet er enhetsnummeret til boligen kjøperen ser på (for eksempel "L0302"), eller null.
export const CHAT_HENDELSE = "boligvelgeren:apne-chat";

export function apneChat(enhet = null) {
    window.dispatchEvent(new CustomEvent(CHAT_HENDELSE, { detail: { enhet } }));
}

// Boten skal skrive ren tekst, men fjerner stjerner og # i tilfelle det kommer med noe markdown likevel.
export function renTekst(tekst) {
    return tekst
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/(^|\s)\*(\S.*?)\*(?=\s|$|[.,!?])/g, "$1$2")
        .replace(/^#+\s*/gm, "")
        .replace(/^\s*\*\s+/gm, "- ");
}

// Deler svaret fra boten i tekst og boliger, så enhetsnumrene (L0302, R03, E01 ...) kan bli lenker.
// Bare enhetsnumre som finnes i boligdataene blir lenker. Boten lager aldri lenker eller bilder selv.
// Gir tilbake [{ tekst }, { enhet }, { tekst }, ...].
const ENHETSNUMMER = /\b([LRTE]\d{2,4})\b/g;

export function delOppSvar(tekst, kjente) {
    const deler = [];
    let forrige = 0;
    for (const treff of tekst.matchAll(ENHETSNUMMER)) {
        const enhet = treff[1];
        if (!kjente.has(enhet)) continue;
        if (treff.index > forrige) deler.push({ tekst: tekst.slice(forrige, treff.index) });
        deler.push({ enhet });
        forrige = treff.index + enhet.length;
    }
    if (forrige < tekst.length) deler.push({ tekst: tekst.slice(forrige) });
    return deler;
}

// Boligene som er nevnt i svaret, i den rekkefølgen boten nevner dem, uten dubletter.
export function nevnteBoliger(deler) {
    return [...new Set(deler.filter((d) => d.enhet).map((d) => d.enhet))];
}

// Boten avslutter svaret med en linje «BOLIGER: L0105, L0203» når den foreslår boliger.
// Linjen vises ikke, den sier bare hvilke kort som skal vises under svaret.
// Gir tilbake { tekst, boliger }, der boliger er null hvis linjen mangler.
const BOLIGLINJE = /^\s*BOLIGER:\s*(.*)$/im;

export function skillUtBoliger(tekst) {
    const treff = tekst.match(BOLIGLINJE);
    if (!treff) return { tekst, boliger: null };
    const boliger = treff[1].split(/[\s,]+/).map((e) => e.trim().toUpperCase()).filter(Boolean);
    return { tekst: tekst.replace(BOLIGLINJE, "").trim(), boliger };
}
