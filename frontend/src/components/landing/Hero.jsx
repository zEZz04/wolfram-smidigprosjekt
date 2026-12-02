import Fasade from "./Fasade.jsx";
import { Pil } from "./Ikoner.jsx";

export default function Hero() {
    return (
        <section className="hero" id="topp">
            <div className="hero__bakgrunn" aria-hidden="true" />

            <div className="beholder hero__innhold">
                <div className="hero__tekst">
                    <p className="eyebrow hero__eyebrow">
                        <span className="puls" aria-hidden="true" />
                        For deg som skal kjøpe ny bolig
                    </p>

                    <h1 className="hero__tittel">
            <span className="linje">
              <span>Finn boligen</span>
            </span>
                        <span className="linje">
              <span>
                som <em>passer deg</em>,
              </span>
            </span>
                        <span className="linje">
              <span>ikke bare prislisten.</span>
            </span>
                    </h1>

                    <p className="hero__ingress">
                        Svar på tre spørsmål og se med en gang hvilke boliger i prosjektet som passer, markert rett i fasaden.
                        Sammenlign bare det som er forskjellig, og ta neste steg når du er klar.
                    </p>

                    <div className="hero__knapper">
                        {/* TODO: pek til siden med de tre spørsmålene når den er laget */}
                        <a className="knapp knapp--primar" href="#slik-fungerer-det">
                            Start med tre spørsmål <Pil />
                        </a>
                        <a className="knapp knapp--sekundar" href="#maal">
                            Les om målet
                        </a>
                    </div>

                    <ul className="hero__fakta">
                        <li>
                            <strong>3</strong> spørsmål
                        </li>
                        <li>
                            <strong>0</strong> innlogging for å starte
                        </li>
                        <li>
                            <strong>1</strong> totalpris, alltid først
                        </li>
                    </ul>
                </div>

                <Fasade />
            </div>

            <a href="#maal" className="hero__scroll" aria-label="Bla ned til målet">
                <span />
            </a>
        </section>
    );
}