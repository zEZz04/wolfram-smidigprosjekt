import "./Megler.css";
import Header from "../components/Header/Header.jsx";
import MeglerSkjema from "../components/MeglerSkjema/MeglerSkjema.jsx";
import { gaaTil } from "../navigasjon.jsx";

// «Snakk med megler»: siden /megler. Med ?enhet=L0302 gjelder spørsmålet en bestemt bolig.
// Prinsippet «Alltid en vei til et menneske» (regel 4 i README).
export default function Megler() {
    const parametre = new URLSearchParams(window.location.search);
    const enhet = parametre.get("enhet")?.slice(0, 10) || null;
    // ?sporsmal= fyller inn spørsmålet, for eksempel når kjøperen ber om privat visning
    const sporsmal = parametre.get("sporsmal")?.slice(0, 500) ?? "";

    return (
        <>
            <Header alltidBakgrunn />
            <main className="megler">
                <div className="beholder megler__oppsett">
                    <div className="megler__tekst">
                        <p className="eyebrow">Snakk med megler</p>
                        <h1 className="megler__tittel">Spør megleren{enhet ? ` om ${enhet}` : ""}</h1>
                        <p>
                            Har du spørsmål om boligene, kontrakten, parkering eller frister? Send spørsmålet her, så tar megleren
                            for prosjektet kontakt med deg.
                        </p>
                        <ul className="megler__punkter">
                            <li>Du trenger ikke logge inn.</li>
                            <li>Det er helt uforpliktende å spørre.</li>
                            <li>Du velger selv om du vil bli kontaktet på e-post eller telefon.</li>
                        </ul>
                    </div>

                    <div className="megler__kort">
                        <MeglerSkjema
                            enhet={enhet}
                            sporsmal={sporsmal}
                            onFerdig={() => gaaTil(enhet ? `/bolig/${enhet}` : "/")}
                            ferdigTekst={enhet ? `Tilbake til ${enhet}` : "Til forsiden"}
                        />
                    </div>
                </div>
            </main>
        </>
    );
}
