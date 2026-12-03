package no.wolfram.boligvelgeren.kjop;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;

class ValgTest {

    @Test
    void avviserSammeBoligToGanger() {
        assertFalse(new Valg("Kari", "kari@eksempel.no", null, List.of("L0302", "L0302"), true).isUtenDobbelt());
        assertTrue(new Valg("Kari", "kari@eksempel.no", null, List.of("L0302", "R04"), true).isUtenDobbelt());
    }

    @Test
    void kreverKontaktOgSamtykke() {
        Valg uten = new Valg("Kari", null, " ", List.of("L0302"), false);
        assertFalse(uten.isKontaktOppgitt());
        assertFalse(uten.isSamtykkeGitt());
        assertTrue(new Valg("Kari", null, "+47 912 34 567", List.of("L0302"), true).isTelefonGyldig());
    }

    @Test
    void varselKreverKontakt() {
        assertFalse(new Varsel(null, null, true).isKontaktOppgitt());
        assertTrue(new Varsel("kari@eksempel.no", null, true).isKontaktOppgitt());
        assertFalse(new Varsel(null, "123", true).isTelefonGyldig());
    }
}
