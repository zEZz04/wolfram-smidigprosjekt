package no.wolfram.boligvelgeren.visning;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import no.wolfram.boligvelgeren.megler.Henvendelse;

/**
 * Påmelding til visning. Megleren trenger navn og e-post eller telefon (minst ett av dem),
 * for å kunne gi beskjed hvis visningen blir flyttet.
 *
 * @param navn      navnet som står på visningslisten
 * @param epost     valgfritt hvis telefon er oppgitt
 * @param telefon   valgfritt hvis e-post er oppgitt
 * @param enhet     boligen kjøperen vil se, for eksempel L0302
 * @param tidspunkt id-en til visningen, for eksempel 2026-12-06T13:00
 * @param antall    hvor mange som kommer, 1 til 6
 * @param samtykke  må være true
 */
public record Pamelding(
        @NotBlank(message = "Skriv navnet ditt, så megler vet hvem som kommer.") @Size(max = 100) String navn,
        @Email(message = "Sjekk at e-postadressen er riktig skrevet.") @Size(max = 200) String epost,
        @Size(max = 20) String telefon,
        @NotBlank @Pattern(regexp = "[LRTE]\\d{2,4}") String enhet,
        @NotBlank(message = "Velg en visning.") @Size(max = 20) String tidspunkt,
        @Min(value = 1, message = "Velg hvor mange som kommer.") @Max(value = 6, message = "Maks 6 personer per påmelding.") int antall,
        boolean samtykke) {

    @AssertTrue(message = "Skriv inn e-post eller telefonnummer, så megler kan gi beskjed hvis noe endres.")
    public boolean isKontaktOppgitt() {
        return !tom(epost) || !tom(telefon);
    }

    @AssertTrue(message = "Telefonnummeret må ha 8 siffer.")
    public boolean isTelefonGyldig() {
        return tom(telefon) || Henvendelse.erNorskTelefon(telefon);
    }

    @AssertTrue(message = "Du må godta at megler kan kontakte deg om visningen.")
    public boolean isSamtykkeGitt() {
        return samtykke;
    }

    private static boolean tom(String s) {
        return s == null || s.isBlank();
    }
}
