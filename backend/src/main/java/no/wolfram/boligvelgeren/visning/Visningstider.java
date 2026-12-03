package no.wolfram.boligvelgeren.visning;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Fellesvisningene i prosjektet. FIKTIVE: søndager 13.00–14.00 og tirsdager 17.30–18.30 de neste to ukene.
 * Tidene regnes ut fra dagens dato, så prototypen aldri viser visninger som har vært.
 * [FYLL INN: ekte visningstider fra megleren i EIER AS]
 */
final class Visningstider {

    static final ZoneId OSLO = ZoneId.of("Europe/Oslo");

    /** Hvor mange personer som får plass på hver visning. */
    static final int PLASSER = 20;

    static final String STED = "Visningsleiligheten, Dalveien 12, oppgang A";

    record Tid(String id, ZonedDateTime start, ZonedDateTime slutt) {
    }

    private Visningstider() {
    }

    /** De fire neste visningene etter naa, sortert etter tid. id er for eksempel 2026-12-06T13:00. */
    static List<Tid> neste(ZonedDateTime naa) {
        List<Tid> tider = new ArrayList<>();
        LocalDate dag = naa.withZoneSameInstant(OSLO).toLocalDate();
        for (int uke = 0; uke < 3; uke++) {
            leggTil(tider, dag, DayOfWeek.SUNDAY, LocalTime.of(13, 0), uke);
            leggTil(tider, dag, DayOfWeek.TUESDAY, LocalTime.of(17, 30), uke);
        }
        return tider.stream()
                .filter(t -> t.start().isAfter(naa))
                .sorted(Comparator.comparing(Tid::start))
                .limit(4)
                .toList();
    }

    private static void leggTil(List<Tid> tider, LocalDate fra, DayOfWeek ukedag, LocalTime klokka, int uke) {
        LocalDate dato = fra.with(TemporalAdjusters.nextOrSame(ukedag)).plusWeeks(uke);
        ZonedDateTime start = ZonedDateTime.of(dato, klokka, OSLO);
        tider.add(new Tid(dato + "T" + klokka, start, start.plusHours(1)));
    }
}
