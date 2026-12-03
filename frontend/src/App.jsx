import Landingsside from "./pages/Landingsside.jsx";

// Enkel ruting: /sporsmal viser de tre spørsmålene, alt annet viser forsiden.
export default function App() {
    const sti = window.location.pathname.replace(/\/+$/, "");
    if (sti === "/sporsmal") return <TreSporsmal />;
    return <Landingsside />;
}