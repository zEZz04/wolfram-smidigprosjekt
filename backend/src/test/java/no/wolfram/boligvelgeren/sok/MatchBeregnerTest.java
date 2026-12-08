package no.wolfram.boligvelgeren.sok;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;

import no.wolfram.boligvelgeren.bolig.Bolig;
import no.wolfram.boligvelgeren.bolig.BoligRepository;

class MatchBeregnerTest {

    private final MatchBeregner beregner = new MatchBeregner();

    private static Bolig leilighet(String nr, long pris, int rom, int etasje, String sol, String status) {
        return new Bolig(1, nr, "Leilighet", pris, 0, 3000, rom, 74.6, etasje, sol, "Park og grøntareal", status);
    }

    @Test
    void boligSomOppfyllerAltFaarHundreProsent() {
        var b = leilighet("L0302", 6_000_000, 3, 3, "Sør", "Ledig");
        var t = beregner.beregn(b, new Svar(6_500_000L, 2, List.of("sol", "hoy-etasje")));
        assertEquals(100, t.match());
        assertTrue(t.passer());
    }

    @Test
    void overBudsjettGirLavereMatch() {
        var b = leilighet("L0302", 6_200_000, 3, 3, "Sør", "Ledig");
        var t = beregner.beregn(b, new Svar(6_000_000L, 2, List.of()));
        assertEquals(20 + 35 + 25, t.match());
        assertFalse(t.grunner().get(0).oppfylt());
    }

    @Test
    void boligLittOverBudsjettPasserIkkeSelvMedHoyMatch() {
        // 61 300 kr over 6 mill. (L0302 i boligdataene): 80 % match, men skal ikke telles som «passer deg»
        var b = leilighet("L0302", 6_061_300, 3, 3, "Sør", "Ledig");
        var t = beregner.beregn(b, new Svar(6_000_000L, 2, List.of()));
        assertEquals(80, t.match());
        assertFalse(t.passer());
        assertTrue(t.grunner().get(0).tekst().startsWith("Litt over budsjettet ditt"));
    }

    @Test
    void reservertBoligPasserIkke() {
        var b = leilighet("L0205", 5_000_000, 3, 2, "Vest", "Reservert");
        var t = beregner.beregn(b, new Svar(null, 2, List.of()));
        assertEquals(100, t.match());
        assertFalse(t.passer());
    }

    @Test
    void solgteBoligerTasIkkeMed() {
        var boliger = List.of(
                leilighet("A", 4_000_000, 2, 1, "Øst", "Ledig"),
                leilighet("B", 4_000_000, 2, 1, "Øst", "Solgt"));
        assertEquals(1, beregner.finnTreff(boliger, new Svar(null, 1, List.of())).size());
    }

    @Test
    void leserAlleBoligeneFraCsv() {
        assertEquals(32, new BoligRepository().alle().size());
    }
}
