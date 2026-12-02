import useSynlig from "../../hooks/useSynlig.js";
import { Pil } from "./Ikoner.jsx";

export default function Oppfordring() {
    const ref = useSynlig(0.3);

    return (
        <section className="oppfordring" ref={ref}>
            <div className="beholder">
                <div className="oppfordring__boks vis">
                    <div className="oppfordring__tekst">
                        <p className="eyebrow">Klar når du er det</p>
                        <h2>Finn boligen som passer deg.</h2>
                        <p>Start med tre spørsmål. Du trenger ikke logge inn.</p>
                        {/* TODO: pek til siden med de tre spørsmålene når den er laget */}
                        <a className="knapp knapp--primar" href="#slik-fungerer-det">
                            Start med tre spørsmål <Pil />
                        </a>
                    </div>

                    <div className="oppfordring__monster" aria-hidden="true">
                        {Array.from({ length: 40 }, (_, i) => (
                            <span key={i} style={{ "--i": (i % 8) + Math.floor(i / 8) }} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}