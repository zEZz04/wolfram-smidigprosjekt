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
