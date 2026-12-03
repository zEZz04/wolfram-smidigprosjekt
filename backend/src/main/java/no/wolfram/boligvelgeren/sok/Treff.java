package no.wolfram.boligvelgeren.sok;

import java.util.List;

import no.wolfram.boligvelgeren.bolig.Bolig;

/**
 * En bolig med match-prosent og en begrunnelse for hvorfor den passer eller ikke.
 */
public record Treff(Bolig bolig, long totalpris, int soverom, int match, boolean passer, List<Grunn> grunner) {

    /** En linje i begrunnelsen. oppfylt er true når boligen oppfyller ønsket. */
    public record Grunn(String tekst, boolean oppfylt) {
    }
}
