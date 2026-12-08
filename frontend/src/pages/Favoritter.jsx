import { useEffect, useState } from "react";
// Samme sideoppsett som Treff (tittel, liste, lasting og feilmelding)
import "./Treff.css";
import "./Favoritter.css";
import Header from "../components/Header/Header.jsx";
import MatchKort from "../components/MatchKort/MatchKort.jsx";
import Sammenligning from "../components/Sammenligning/Sammenligning.jsx";
import SendValg from "../components/SendValg/SendValg.jsx";
import { Hjerte, Pil } from "../components/landing/Ikoner.jsx";
import { flyttFavoritt, useFavoritter } from "../favoritter.js";
import { Lenke } from "../navigasjon.jsx";
import { useBruker } from "../bruker.js";
import { hentSvar, kroner } from "../svar.js";

// Skjerm 7 i README: "Favoritter og visning". Boligene kjøperen har lagret, i prioritert rekkefølge.
// Sammenligning («Bare forskjeller», stolper og «Bedre»), rangering med piler, og «Send valget» (steg 4).
export default function Favoritter() {
    const favoritter = useFavoritter();
    const bruker = useBruker();
    const [svar] = useState(hentSvar);
    const [boliger, setBoliger] = useState(null);
    const [treff, setTreff] = useState({});
    const [feil, setFeil] = useState(false);
    const [forsok, setForsok] = useState(0);

    useEffect(() => {
        const avbryt = new AbortController();
        const hent = (url, valg = {}) =>
            fetch(url, { ...valg, signal: avbryt.signal }).then((r) => {
                if (!r.ok) throw new Error(`Status ${r.status}`);
                return r.json();
            });

        setFeil(false);
        // Alle boligene, også solgte, så en favoritt ikke forsvinner hvis den blir solgt
        const alle = hent("/api/boliger");
        // Har kjøperen svart på de tre spørsmålene, viser vi også match-prosenten
        const sok = svar
            ? hent("/api/sok", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ budsjett: svar.budsjett, soverom: svar.soverom, viktigst: svar.viktigst }),
              }).catch((e) => {
                  if (e.name === "AbortError") throw e;
                  return [];
              })
            : Promise.resolve([]);

        Promise.all([alle, sok])
            .then(([b, t]) => {
                setBoliger(b);
                setTreff(Object.fromEntries(t.map((x) => [x.bolig.enhetsnummer, x])));
            })
            .catch((e) => e.name !== "AbortError" && setFeil(true));
        return () => avbryt.abort();
    }, [svar, forsok]);

    // Rekkefølgen i favorittlisten er prioriteringen. Kjøperen endrer den med pilene på kortene.
    const lagrede = boliger
        ? favoritter
              .map((enhet) => {
                  if (treff[enhet]) return treff[enhet];
                  const bolig = boliger.find((b) => b.enhetsnummer === enhet);
                  if (!bolig) return null;
                  return {
                      bolig,
                      totalpris: bolig.pris + bolig.omkostninger,
                      soverom: Math.max(bolig.rom - 1, 1),
                  };
              })
              .filter(Boolean)
        : [];

    const priser = lagrede.map((t) => t.totalpris);
    const tittel =
        lagrede.length === 0 ? "Dine favoritter" : lagrede.length === 1 ? "1 lagret bolig" : `${lagrede.length} lagrede boliger`;

    return (
        <>
            <Header alltidBakgrunn />
            <main className="treff">
                <div className="beholder">
                    <p className="eyebrow">Favoritter</p>
                    <h1 className="treff__tittel">{boliger ? tittel : "Henter favorittene dine"}</h1>

                    {bruker === null && (
                        <div className="favoritter__konto">
                            <p>
                                Favorittene dine er bare lagret i denne nettleseren. Oppretter du en bruker, lagres de på kontoen din.
                            </p>
                            <div className="favoritter__kontoknapper">
                                <Lenke className="knapp knapp--sekundar knapp--liten" til="/opprett-bruker?neste=%2Ffavoritter">
                                    Opprett bruker
                                </Lenke>
                                <span>
                                    Har du allerede en bruker? <Lenke til="/logg-inn?neste=%2Ffavoritter">Logg inn</Lenke>
                                </span>
                            </div>
                        </div>
                    )}

                    {feil && (
                        <div className="treff__feil" role="alert">
                            <p>Vi fikk ikke hentet boligene akkurat nå.</p>
                            <button type="button" className="knapp knapp--sekundar" onClick={() => setForsok((f) => f + 1)}>
                                Prøv igjen
                            </button>
                        </div>
                    )}

                    {!boliger && !feil && (
                        <p className="laster" aria-live="polite">
                            Henter boliger ...
                        </p>
                    )}

                    {boliger && lagrede.length === 0 && (
                        <div className="favoritter__tom">
                            <span className="favoritter__ikon">
                                <Hjerte />
                            </span>
                            <h2>Du har ikke lagret noen boliger ennå</h2>
                            <p>Trykk på «Lagre» på en bolig, så finner du den igjen her.</p>
                            <Lenke className="knapp knapp--primar" til={svar ? "/treff" : "/sporsmal"}>
                                {svar ? "Se boligene som passer deg" : "Start med tre spørsmål"} <Pil />
                            </Lenke>
                        </div>
                    )}

                    {lagrede.length > 0 && (
                        <>
                            <div className="favoritter__oppsummering">
                                <p>
                                    {lagrede.length > 1
                                        ? `Totalpris fra ${kroner(Math.min(...priser))} til ${kroner(Math.max(...priser))}.`
                                        : `Totalpris ${kroner(priser[0])}.`}{" "}
                                    {svar
                                        ? "Match-prosenten er regnet ut fra svarene dine."
                                        : "Svar på de tre spørsmålene for å se hvor godt boligene passer deg."}
                                </p>
                                <Lenke className="knapp knapp--lenke" til={svar ? "/treff" : "/sporsmal"}>
                                    {svar ? "Tilbake til boligene som passer" : "Start med tre spørsmål"}
                                </Lenke>
                            </div>

                            {lagrede.length > 1 && <Sammenligning lagrede={lagrede} viktigst={svar?.viktigst ?? []} />}

                            <h2 className="treff__undertittel">Din rekkefølge</h2>
                            <p className="treff__forklaring">
                                Øverst er boligen du helst vil ha. Bruk pilene for å flytte boligene opp og ned.
                            </p>
                            <ul className="treff__liste">
                                {lagrede.map((t, i) => (
                                    <MatchKort
                                        key={t.bolig.enhetsnummer}
                                        treff={t}
                                        i={Math.min(i, 8)}
                                        rang={i + 1}
                                        antall={lagrede.length}
                                        onFlytt={flyttFavoritt}
                                    />
                                ))}
                            </ul>

                            <SendValg lagrede={lagrede} />
                        </>
                    )}
                </div>
            </main>
        </>
    );
}
