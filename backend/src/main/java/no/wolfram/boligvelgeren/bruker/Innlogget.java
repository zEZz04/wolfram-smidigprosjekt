package no.wolfram.boligvelgeren.bruker;

import java.util.Optional;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

/** Finner id-en til brukeren som er logget inn, hvis noen. Brukes av alt som lagres på kontoen. */
public final class Innlogget {

    private Innlogget() {
    }

    public static Optional<Long> brukerId(HttpServletRequest foresporsel) {
        HttpSession okt = foresporsel.getSession(false);
        Object id = okt == null ? null : okt.getAttribute(BrukerController.OKT_NOKKEL);
        return id instanceof Long l ? Optional.of(l) : Optional.empty();
    }
}
