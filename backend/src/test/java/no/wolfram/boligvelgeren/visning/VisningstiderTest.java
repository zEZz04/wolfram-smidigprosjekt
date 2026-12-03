package no.wolfram.boligvelgeren.visning;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.ZonedDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;

class VisningstiderTest {

    @Test
    void girFireKommendeVisningerSortert() {
        // Torsdag 3. desember 2026 klokka 12
        ZonedDateTime naa = ZonedDateTime.of(2026, 12, 3, 12, 0, 0, 0, Visningstider.OSLO);
        List<String> ider = Visningstider.neste(naa).stream().map(Visningstider.Tid::id).toList();
        assertEquals(List.of("2026-12-06T13:00", "2026-12-08T17:30", "2026-12-13T13:00", "2026-12-15T17:30"), ider);
    }

    @Test
    void hopperOverVisningSomHarStartet() {
        // Søndag 6. desember klokka 13.30: visningen samme dag har startet
        ZonedDateTime naa = ZonedDateTime.of(2026, 12, 6, 13, 30, 0, 0, Visningstider.OSLO);
        assertEquals("2026-12-08T17:30", Visningstider.neste(naa).get(0).id());
    }

    @Test
    void kreverNavnKontaktOgSamtykke() {
        Pamelding uten = new Pamelding("Kari", null, null, "L0302", "2026-12-06T13:00", 2, false);
        assertFalse(uten.isKontaktOppgitt());
        assertFalse(uten.isSamtykkeGitt());
        Pamelding med = new Pamelding("Kari", null, "912 34 567", "L0302", "2026-12-06T13:00", 2, true);
        assertTrue(med.isKontaktOppgitt());
        assertTrue(med.isTelefonGyldig());
        assertTrue(med.isSamtykkeGitt());
    }
}
