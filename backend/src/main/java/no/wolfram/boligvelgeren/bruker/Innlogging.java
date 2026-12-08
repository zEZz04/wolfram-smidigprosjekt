package no.wolfram.boligvelgeren.bruker;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** E-post og passord fra innloggingsskjemaet. */
public record Innlogging(
        @NotBlank(message = "Skriv e-postadressen din.") @Size(max = 200) String epost,
        @NotBlank(message = "Skriv passordet ditt.") @Size(max = 72) String passord) {
}
