package no.wolfram.boligvelgeren.megler;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Et spørsmål som kjøperen sender til megler.
 * Kjøperen må oppgi e-post eller telefon (minst ett av dem), og må samtykke til at megler kontakter dem.
 *
 * @param navn     valgfritt
 * @param epost    valgfritt hvis telefon er oppgitt
 * @param telefon  valgfritt hvis e-post er oppgitt. Norsk nummer med 8 siffer, gjerne med +47 foran
 * @param melding  spørsmålet til megler
 * @param enhet    boligen spørsmålet gjelder, hvis noen (for eksempel L0302)
 * @param samtykke må være true
 */
public record Henvendelse(
        @Size(max = 100) String navn,
        @Email(message = "Sjekk at e-postadressen er riktig skrevet.") @Size(max = 200) String epost,
        @Size(max = 20) String telefon,
        @NotBlank @Size(max = 2000) String melding,
        @Size(max = 10) String enhet,
        boolean samtykke) {

    @AssertTrue(message = "Skriv inn e-post eller telefonnummer, så megler kan svare deg.")
    public boolean isKontaktOppgitt() {
        return !tom(epost) || !tom(telefon);
    }

    @AssertTrue(message = "Telefonnummeret må ha 8 siffer.")
    public boolean isTelefonGyldig() {
        return tom(telefon) || erNorskTelefon(telefon);
    }

    @AssertTrue(message = "Du må godta at megler kan kontakte deg.")
    public boolean isSamtykkeGitt() {
        return samtykke;
    }

    public static boolean erNorskTelefon(String nummer) {
        String siffer = nummer.replaceAll("[\\s-]", "");
        if (siffer.startsWith("+47")) {
            siffer = siffer.substring(3);
        } else if (siffer.startsWith("0047")) {
            siffer = siffer.substring(4);
        }
        return siffer.matches("\\d{8}");
    }

    private static boolean tom(String s) {
        return s == null || s.isBlank();
    }
}
