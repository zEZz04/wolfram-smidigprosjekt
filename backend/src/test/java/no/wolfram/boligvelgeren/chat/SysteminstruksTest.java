package no.wolfram.boligvelgeren.chat;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import no.wolfram.boligvelgeren.bolig.BoligRepository;

class SysteminstruksTest {

    private final String tekst = new Systeminstruks(new BoligRepository()).tekst();

    @Test
    void alleBoligeneErMed() {
        assertTrue(tekst.contains("L0101"));
        assertTrue(tekst.contains("L0406"));
        assertTrue(tekst.contains("E02"));
    }

    @Test
    void totalprisStarMed() {
        // L0302: pris 6 030 000 + omkostninger 31 300
        assertTrue(tekst.contains("L0302 | Leilighet | Ledig"));
        assertTrue(tekst.contains("totalpris 6061300 kr"));
    }

    @Test
    void reglerFraDesignetErMed() {
        assertTrue(tekst.contains("Si alltid hvor et tall kommer fra"));
        assertTrue(tekst.contains("salgsoppgaven"));
    }

    @Test
    void berOmBoligLinjeSaaNettsidenKanViseKort() {
        assertTrue(tekst.contains("Avslutt alltid svaret med en egen linje som starter med BOLIGER:"));
    }

    @Test
    void merkerKveldssolOgMorgensol() {
        assertEquals(" (kveldssol)", Systeminstruks.solTid("Sør/Vest"));
        assertEquals(" (kveldssol)", Systeminstruks.solTid("Sørvest"));
        assertEquals(" (morgensol)", Systeminstruks.solTid("Nord/Øst"));
        assertEquals("", Systeminstruks.solTid("Sør"));
    }

    @Test
    void listerAlleLedigeMedKveldssol() {
        String tekst = Systeminstruks.lag(new BoligRepository().alle());
        assertTrue(tekst.contains("Ledige med kveldssol: L0105, L0203, L0206, L0305, R03, R04, E01"));
    }
}
