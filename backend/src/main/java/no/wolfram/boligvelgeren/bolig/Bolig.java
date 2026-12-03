package no.wolfram.boligvelgeren.bolig;

/**
 * En bolig i prosjektet, slik den står i data/boliger.csv.
 * Alle priser er i hele kroner. Totalpris er pris pluss omkostninger.
 */
public record Bolig(
        int id,
        String enhetsnummer,
        String boligtype,
        long pris,
        long omkostninger,
        long felleskostnader,
        int rom,
        double m2,
        int etasje,
        String sol,
        String utsikt,
        String status) {

    public long totalpris() {
        return pris + omkostninger;
    }

    /** Vi regner med at en av rommene er stue, resten er soverom. */
    public int soverom() {
        return Math.max(rom - 1, 1);
    }

    public boolean erSolgt() {
        return "Solgt".equalsIgnoreCase(status);
    }
}
