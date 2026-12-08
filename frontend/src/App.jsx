import Landingsside from "./pages/Landingsside.jsx";
import TreSporsmal from "./pages/TreSporsmal.jsx";
import Treff from "./pages/Treff.jsx";
import Favoritter from "./pages/Favoritter.jsx";
import Bolig from "./pages/Bolig.jsx";
import Megler from "./pages/Megler.jsx";
import Nabolaget from "./pages/Nabolaget.jsx";
import Visning from "./pages/Visning.jsx";
import Bekreftelse from "./pages/Bekreftelse.jsx";
import LoggInn from "./pages/LoggInn.jsx";
import Chat from "./components/Chat/Chat.jsx";
import FavorittTips from "./components/FavorittTips/FavorittTips.jsx";
import { useSti } from "./navigasjon.jsx";

// Enkel ruting: /sporsmal viser de tre spørsmålene, /treff viser boligene som passer, /favoritter viser lagrede boliger,
// /bolig/L0302 viser én bolig, /megler er skjemaet til megler, /visning er påmelding til visning, /bekreftelse vises etter at valget er sendt, /nabolaget viser nabolaget, /logg-inn og /opprett-bruker er innloggingen, alt annet viser forsiden.
// useSti() følger med på adressen, slik at sidene kan byttes med en myk overgang (se navigasjon.jsx).
// Chatten «Spør om boligene» ligger på alle sidene.
export default function App() {
    return (
        <>
            <Side />
            <Chat />
            <FavorittTips />
        </>
    );
}

function Side() {
    const sti = useSti().replace(/\/+$/, "");
    if (sti === "/sporsmal") return <TreSporsmal />;
    if (sti === "/treff") return <Treff />;
    if (sti === "/favoritter") return <Favoritter />;
    if (sti === "/nabolaget") return <Nabolaget />;
    if (sti === "/megler") return <Megler key={window.location.search} />;
    if (sti === "/visning") return <Visning key={window.location.search} />;
    if (sti === "/bekreftelse") return <Bekreftelse />;
    if (sti === "/logg-inn") return <LoggInn key="logg-inn" modus="logg-inn" />;
    if (sti === "/opprett-bruker") return <LoggInn key="opprett" modus="opprett" />;
    // /bolig/L0302 viser én bolig
    if (sti.startsWith("/bolig/")) return <Bolig key={sti} enhet={decodeURIComponent(sti.slice("/bolig/".length))} />;
    return <Landingsside />;
}
