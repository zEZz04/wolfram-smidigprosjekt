import { Component } from "react";

// Felles hjelpere for 3D-visningene.

// Sjekker om nettleseren kan vise 3D (WebGL).
export function harWebGL() {
    try {
        const lerret = document.createElement("canvas");
        return Boolean(lerret.getContext("webgl2") || lerret.getContext("webgl"));
    } catch {
        return false;
    }
}

// Fanger feil i 3D-delen. Da vises tegningen (reserve) i stedet for en tom eller ødelagt side.
export class Feilgrense extends Component {
    state = { feil: false };

    static getDerivedStateFromError() {
        return { feil: true };
    }

    componentDidCatch() {
        this.props.onFeil?.();
    }

    render() {
        return this.state.feil ? this.props.reserve : this.props.children;
    }
}