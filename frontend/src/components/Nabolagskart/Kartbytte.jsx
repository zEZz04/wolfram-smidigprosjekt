import "./Kartbytte.css";

// Bytter mellom 3D-kartet og det flate kartet. Det flate kartet viser avstandene uten skjevhet.
export default function Kartbytte({ tredje, onBytt }) {
    return (
        <div className="kartbytte" role="radiogroup" aria-label="Kartvisning">
            <button type="button" role="radio" aria-checked={tredje} onClick={() => onBytt(true)}>
                3D
            </button>
            <button type="button" role="radio" aria-checked={!tredje} onClick={() => onBytt(false)}>
                Flatt kart
            </button>
        </div>
    );
}
