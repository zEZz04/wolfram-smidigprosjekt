package no.wolfram.boligvelgeren.chat;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Et spørsmål fra chatten.
 *
 * @param melding    det kjøperen skriver nå
 * @param historikk  de forrige meldingene i samtalen, eldste først
 * @param enhet      enhetsnummeret til boligen kjøperen ser på, hvis noen (for eksempel L0302)
 */
public record ChatForesporsel(
        @NotBlank @Size(max = 1000) String melding,
        @Valid @Size(max = 20) List<Melding> historikk,
        @Size(max = 10) String enhet) {

    public List<Melding> historikkEllerTom() {
        return historikk == null ? List.of() : historikk;
    }

    /** rolle er "bruker" eller "bot". */
    public record Melding(
            @NotBlank @Pattern(regexp = "bruker|bot") String rolle,
            @NotBlank @Size(max = 4000) String tekst) {
    }
}
