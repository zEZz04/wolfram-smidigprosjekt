import { useState } from "react";
import "./Sammenligning.css";
import { kroner } from "../../svar.js";

// Sammenligning av favorittene (README kapittel 3 og skjerm 7): maks fem rader, like verdier skjules,
// stolper viser forskjellen, og den beste verdien får en grønn «Bedre»-etikett.
// lagrede: [{ bolig, totalpris, soverom, match? }] i prioritert rekkefølge. Vi sammenligner de fire første.

const MAKS_RADER = 5;
const MAKS_BOLIGER = 4;

const RADER = [
    { id: "match", navn: "Match", verdi: (t) => t.match, tekst: (v) => `${v} %`, bedre: "hoy" },
    { id: "totalpris", navn: "Totalpris", verdi: (t) => t.totalpris, tekst: kroner, bedre: "lav" },
    { id: "areal", navn: "Areal", verdi: (t) => t.bolig.m2, tekst: (v) => `${String(v).replace(".", ",")} m²`, bedre: "hoy" },
    { id: "soverom", navn: "Soverom", verdi: (t) => t.soverom, tekst: (v) => String(v), bedre: "hoy" },
    { id: "felles", navn: "Felleskostnader", verdi: (t) => t.bolig.felleskostnader, tekst: (v) => `${kroner(v)} / mnd`, bedre: "lav" },
    { id: "sol", navn: "Sol", verdi: (t) => t.bolig.sol, tekst: (v) => `Fra ${String(v).toLowerCase()}`, bedre: null },
    { id: "utsikt", navn: "Utsikt", verdi: (t) => t.bolig.utsikt, tekst: (v) => v, bedre: null },
];

export default function Sammenligning({ lagrede }) {
    const [bareForskjeller, setBareForskjeller] = useState(true);
    const boliger = lagrede.slice(0, MAKS_BOLIGER);

    const alleRader = RADER.filter((r) => boliger.every((t) => r.verdi(t) !== undefined && r.verdi(t) !== null)).map((r) => {
        const verdier = boliger.map(r.verdi);
        const like = verdier.every((v) => v === verdier[0]);
        let best = null;
        if (r.bedre && !like) {
            const mal = r.bedre === "hoy" ? Math.max(...verdier) : Math.min(...verdier);
            // «Bedre» bare når én bolig er best alene
            if (verdier.filter((v) => v === mal).length === 1) best = verdier.indexOf(mal);
        }
        return { ...r, verdier, like, best, maks: r.bedre ? Math.max(...verdier) : null };
    });
    const kandidater = bareForskjeller ? alleRader.filter((r) => !r.like) : alleRader;
    const synlige = kandidater.slice(0, MAKS_RADER);
    const skjulte = alleRader.filter((r) => r.like).length;

    return (
        <section className="sammenligning" aria-labelledby="sammenligning-tittel">
            <div className="sammenligning__topp">
                <div>
                    <h2 className="treff__undertittel" id="sammenligning-tittel">
                        Sammenlign favorittene
                    </h2>
                    <p className="sammenligning__ingress">
                        {lagrede.length > MAKS_BOLIGER ? `De ${MAKS_BOLIGER} øverste i rekkefølgen din. ` : ""}
                        {bareForskjeller && skjulte > 0
                            ? `${skjulte} ${skjulte === 1 ? "rad" : "rader"} med like verdier er skjult.`
                            : kandidater.length > MAKS_RADER
                              ? `Viser de ${MAKS_RADER} første radene.`
                              : "Alle radene vises."}
                    </p>
                </div>
                <label className="sammenligning__bryter">
                    <input type="checkbox" checked={bareForskjeller} onChange={(e) => setBareForskjeller(e.target.checked)} />
                    <span>Bare forskjeller</span>
                </label>
            </div>

            {synlige.length === 0 ? (
                <p className="sammenligning__like">Boligene er like på alt vi sammenligner.</p>
            ) : (
                <div className="sammenligning__rull">
                    <table className="sammenligning__tabell">
                        <thead>
                            <tr>
                                <td />
                                {boliger.map((t, i) => (
                                    <th key={t.bolig.enhetsnummer} scope="col">
                                        <span className="sammenligning__nr">{i + 1}.</span> {t.bolig.boligtype} {t.bolig.enhetsnummer}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {synlige.map((r) => (
                                <tr key={r.id}>
                                    <th scope="row">{r.navn}</th>
                                    {r.verdier.map((v, i) => (
                                        <td key={i} className={r.best === i ? "er-bedre" : ""}>
                                            <span className="sammenligning__verdi">
                                                {r.tekst(v)}
                                                {r.best === i && <span className="badge badge--match sammenligning__bedre">Bedre</span>}
                                            </span>
                                            {r.maks ? (
                                                <span className="sammenligning__stolpe" aria-hidden="true">
                                                    <span style={{ width: `${Math.max(6, (v / r.maks) * 100)}%` }} />
                                                </span>
                                            ) : null}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
