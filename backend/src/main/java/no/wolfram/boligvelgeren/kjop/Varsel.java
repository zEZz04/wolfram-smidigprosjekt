package no.wolfram.boligvelgeren.kjop;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import no.wolfram.boligvelgeren.megler.Henvendelse;

/**
 * «Gi meg beskjed når salget åpner» (steg 1). Kjøperen oppgir e-post eller telefon, og samtykker.
 */
public record Varsel(
        @Email(message = "Sjekk at e-postadressen er riktig skrevet.") @Size(max = 200) String epost,
        @Size(max = 20) String telefon,
        boolean samtykke) {

    @AssertTrue(message = "Skriv inn e-post eller telefonnummer, så vi kan gi deg beskjed.")
    public boolean isKontaktOppgitt() {
        return !Kontakt.tom(epost) || !Kontakt.tom(telefon);
    }

    @AssertTrue(message = "Telefonnummeret må ha 8 siffer.")
    public boolean isTelefonGyldig() {
        return Kontakt.tom(telefon) || Henvendelse.erNorskTelefon(telefon);
    }

    @AssertTrue(message = "Du må godta at vi kan gi deg beskjed.")
    public boolean isSamtykkeGitt() {
        return samtykke;
    }
}
