import { Lenke } from "../../navigasjon.jsx";

export default function Bunntekst() {
    return (
        <footer className="bunn" id="om">
            <div className="beholder bunn__grid">
                <div className="bunn__om">
                    <a href="/" className="logo logo--lys">
            <span className="logo__e" aria-hidden="true">
              E
            </span>
                        <span>Boligvelgeren</span>
                    </a>
                    <p>
                        Boligvelgeren er en prototype laget av team Wolfram i emnet PRO203 Smidig prosjekt, høsten 2026. Casen er
                        gitt av EIER AS, som utvikler plattformen sammen med teknologipartneren Frostbyte Group AS.
                    </p>
                </div>

                <div>
                    <h3 className="bunn__tittel">Siden</h3>
                    <ul className="bunn__liste">
                        <li>
                            <a href="#maal">Målet</a>
                        </li>
                        <li>
                            <a href="#i-dag">Hvorfor</a>
                        </li>
                        <li>
                            <a href="#slik-fungerer-det">Slik fungerer det</a>
                        </li>
                        <li>
                            <a href="#prinsipper">Prinsipper</a>
                        </li>
                    </ul>
                </div>

                <div className="bunn__megler" id="megler">
                    <h3 className="bunn__tittel">Snakk med megler</h3>
                    {/* TODO: navn, telefon og e-post til megleren kommer fra EIER AS */}
                    <p>
                        Har du spørsmål om boligene, kan du alltid snakke med megleren for prosjektet. Kontaktinformasjonen kommer
                        her.
                    </p>
                    <Lenke className="knapp knapp--sekundar knapp--liten" til="/megler">
                        Send et spørsmål til megler
                    </Lenke>
                </div>
            </div>

            <div className="beholder bunn__linje">
                <span>© 2026 Team Wolfram</span>
                <span>Studentprototype, ikke en ekte salgsside</span>
            </div>
        </footer>
    );
}