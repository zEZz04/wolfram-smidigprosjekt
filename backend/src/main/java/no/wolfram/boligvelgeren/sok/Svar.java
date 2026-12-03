package no.wolfram.boligvelgeren.sok;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * Svarene fra de tre spørsmålene på forsiden.
 *
 * @param budsjett høyeste totalpris i kroner, eller null hvis budsjettet ikke spiller noen rolle
 * @param soverom  antall soverom, der 4 betyr «4 eller flere»
 * @param viktigst opptil to av: sol, utsikt, hoy-etasje, lave-felleskostnader, hage
 */
public record Svar(
        @Positive Long budsjett,
        @NotNull @Min(1) @Max(4) Integer soverom,
        @Size(max = 2) List<String> viktigst) {

    public List<String> viktigstEllerTom() {
        return viktigst == null ? List.of() : viktigst;
    }
}
