import { useSyncExternalStore } from "react";

// Hvem som er logget inn. Backenden husker innloggingen i en informasjonskapsel som JavaScript ikke kan lese,
// så vi spør /api/bruker/meg når siden lastes. useBruker() gir:
//   undefined mens vi sjekker, null hvis ingen er logget inn, eller { navn, epost }.

const lyttere = new Set();
let bruker;

function sett(ny) {
    bruker = ny;
    lyttere.forEach((l) => l());
}

// For kode utenfor React, for eksempel favoritter.js, som må vite når noen logger inn eller ut
export function paBrukerEndring(lytter) {
    lyttere.add(lytter);
    return () => lyttere.delete(lytter);
}

export function naaverendeBruker() {
    return bruker;
}

async function hentMeg() {
    try {
        const svar = await fetch("/api/bruker/meg");
        sett(svar.ok ? await svar.json() : null);
    } catch {
        sett(null);
    }
}

hentMeg();

// Sender skjemaet og gir tilbake brukeren, eller kaster en feil med norsk melding
async function send(sti, data, reserve) {
    let svar;
    try {
        svar = await fetch(sti, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
    } catch {
        throw new Error("Vi får ikke kontakt med serveren. Sjekk nettet og prøv igjen.");
    }
    const innhold = await svar.json().catch(() => ({}));
    if (!svar.ok) throw new Error(innhold.feil || reserve);
    sett(innhold);
    return innhold;
}

export function opprettBruker({ navn, epost, passord }) {
    return send("/api/bruker", { navn, epost, passord }, "Vi fikk ikke opprettet brukeren. Prøv igjen om litt.");
}

export function loggInn({ epost, passord }) {
    return send("/api/bruker/logg-inn", { epost, passord }, "Vi fikk ikke logget deg inn. Prøv igjen om litt.");
}

export async function loggUt() {
    await fetch("/api/bruker/logg-ut", { method: "POST" }).catch(() => {});
    sett(null);
}

export function useBruker() {
    return useSyncExternalStore(
        (l) => {
            lyttere.add(l);
            return () => lyttere.delete(l);
        },
        () => bruker,
    );
}

export function fornavn(b) {
    return b?.navn?.trim().split(/\s+/)[0] ?? "";
}
