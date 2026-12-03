package no.wolfram.boligvelgeren.kjop;

import java.util.HashSet;
import java.util.List;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import no.wolfram.boligvelgeren.megler.Henvendelse;

/**
 * Det rangerte valget kjøperen sender (steg 4). prioriteringer er enhetsnumre i prioritert rekkefølge,
 * for eksempel ["L0302", "R04", "L0105"]. Første bolig er førstevalget.
 */
public record Valg(
        @NotBlank(message = "Skriv navnet ditt, så megler vet hvem valget er fra.") @Size(max = 100) String navn,
        @Email(message = "Sjekk at e-postadressen er riktig skrevet.") @Size(max = 200) String epost,
        @Size(max = 20) String telefon,
        @NotEmpty(message = "Velg minst én bolig.")
        @Size(max = 5, message = "Du kan rangere opptil fem boliger.")
        List<@Pattern(regexp = "[LRTE]\\d{2,4}") String> prioriteringer,
        boolean samtykke) {

    public static final int MAKS = 5;

    @AssertTrue(message = "Skriv inn e-post eller telefonnummer, så megler kan nå deg.")
    public boolean isKontaktOppgitt() {
        return !Kontakt.tom(epost) || !Kontakt.tom(telefon);
    }

    @AssertTrue(message = "Telefonnummeret må ha 8 siffer.")
    public boolean isTelefonGyldig() {
        return Kontakt.tom(telefon) || Henvendelse.erNorskTelefon(telefon);
    }

    @AssertTrue(message = "Samme bolig kan bare stå én gang.")
    public boolean isUtenDobbelt() {
        return prioriteringer == null || new HashSet<>(prioriteringer).size() == prioriteringer.size();
    }

    @AssertTrue(message = "Du må godta at megler kan kontakte deg om valget.")
    public boolean isSamtykkeGitt() {
        return samtykke;
    }
}
