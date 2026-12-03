package no.wolfram.boligvelgeren.megler;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class HenvendelseTest {

    private static Henvendelse med(String epost, String telefon, boolean samtykke) {
        return new Henvendelse(null, epost, telefon, "Er det parkering?", "L0302", samtykke);
    }

    @Test
    void godtarNorskeTelefonnumre() {
        assertTrue(Henvendelse.erNorskTelefon("91234567"));
        assertTrue(Henvendelse.erNorskTelefon("912 34 567"));
        assertTrue(Henvendelse.erNorskTelefon("+47 912 34 567"));
        assertFalse(Henvendelse.erNorskTelefon("1234"));
        assertFalse(Henvendelse.erNorskTelefon("abcdefgh"));
    }

    @Test
    void kreverEpostEllerTelefon() {
        assertFalse(med(null, " ", true).isKontaktOppgitt());
        assertTrue(med("kari@eksempel.no", null, true).isKontaktOppgitt());
        assertTrue(med(null, "91234567", true).isKontaktOppgitt());
    }

    @Test
    void kreverSamtykke() {
        assertFalse(med("kari@eksempel.no", null, false).isSamtykkeGitt());
        assertTrue(med("kari@eksempel.no", null, true).isSamtykkeGitt());
    }
}
