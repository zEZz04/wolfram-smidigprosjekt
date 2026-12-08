package no.wolfram.boligvelgeren.bruker;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Det kjøperen fyller ut for å opprette en bruker. */
public record NyBruker(
        @NotBlank(message = "Skriv navnet ditt.") @Size(max = 100, message = "Navnet er for langt.") String navn,
        @NotBlank(message = "Skriv e-postadressen din.") @Email(message = "Sjekk at e-postadressen er riktig skrevet.")
        @Size(max = 200, message = "E-postadressen er for lang.") String epost,
        @NotBlank(message = "Velg et passord.") @Size(min = 8, max = 72, message = "Passordet må ha minst 8 tegn.") String passord) {
}
