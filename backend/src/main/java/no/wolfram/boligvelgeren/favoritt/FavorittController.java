package no.wolfram.boligvelgeren.favoritt;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import no.wolfram.boligvelgeren.bolig.Bolig;
import no.wolfram.boligvelgeren.bolig.BoligRepository;
import no.wolfram.boligvelgeren.bruker.Innlogget;

/**
 * Favoritter lagret på kontoen.
 *
 * GET /api/favoritter gir listen med enhetsnumre, for eksempel ["L0302", "R03"]
 * PUT /api/favoritter bytter ut hele listen, i den rekkefølgen kjøperen har satt
 *
 * Begge krever at kjøperen er logget inn. Uten bruker ligger favorittene bare i nettleseren.
 */
@RestController
@RequestMapping("/api/favoritter")
public class FavorittController {

    private final FavorittRepository favoritter;
    private final Set<String> kjente;

    public FavorittController(FavorittRepository favoritter, BoligRepository boliger) {
        this.favoritter = favoritter;
        this.kjente = boliger.alle().stream().map(Bolig::enhetsnummer).collect(Collectors.toUnmodifiableSet());
    }

    @GetMapping
    public ResponseEntity<?> hent(HttpServletRequest foresporsel) {
        return Innlogget.brukerId(foresporsel)
                .<ResponseEntity<?>>map(id -> ResponseEntity.ok(favoritter.hent(id)))
                .orElseGet(FavorittController::ikkeInnlogget);
    }

    @PutMapping
    public ResponseEntity<?> lagre(@RequestBody List<String> enheter, HttpServletRequest foresporsel) {
        var id = Innlogget.brukerId(foresporsel);
        if (id.isEmpty()) {
            return ikkeInnlogget();
        }
        if (enheter == null || enheter.size() > kjente.size()) {
            return ResponseEntity.badRequest().body(Map.of("feil", "Listen med favoritter er ikke gyldig."));
        }
        // Bare boliger som finnes, uten dubletter, i samme rekkefølge
        List<String> rene = new LinkedHashSet<>(enheter).stream().filter(e -> e != null && kjente.contains(e)).toList();
        favoritter.erstatt(id.get(), rene);
        return ResponseEntity.ok(rene);
    }

    private static ResponseEntity<?> ikkeInnlogget() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("feil", "Du er ikke logget inn."));
    }
}
