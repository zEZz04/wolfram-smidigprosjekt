import "./Landingsside.css";
import Meny from "../components/landing/Meny.jsx";
import Hero from "../components/landing/Hero.jsx";
import Maal from "../components/landing/Maal.jsx";
import FraTil from "../components/landing/FraTil.jsx";
import SlikFungerer from "../components/landing/SlikFungerer.jsx";
import Prinsipper from "../components/landing/Prinsipper.jsx";
import Oppfordring from "../components/landing/Oppfordring.jsx";
import Bunntekst from "../components/landing/Bunntekst.jsx";

export default function Landingsside() {
    return (
        <>
            <a className="hopp" href="#innhold">
                Hopp til innholdet
            </a>
            <Meny />
            <main id="innhold">
                <Hero />
                <Maal />
                <FraTil />
                <SlikFungerer />
                <Prinsipper />
                <Oppfordring />
            </main>
            <Bunntekst />
        </>
    );
}