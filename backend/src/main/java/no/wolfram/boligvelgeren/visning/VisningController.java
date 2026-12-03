package no.wolfram.boligvelgeren.visning;

import java.time.Instant;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

/**
 * Visninger: GET /api/visning gir de neste visningene med ledige plasser, POST /api/visning melder på.
 *
 * Dette er en prototype. Påmeldingene lagres bare i minnet til serveren starter på nytt, og sendes ikke til
 * en ekte megler. Personopplysningene skrives ikke til loggen og sendes aldri til chatboten.
 */
@RestController
@RequestMapping("/api/visning")
public class VisningController {

    private static final int MAKS = 200;

    record Lagret(String referanse, Instant tidspunkt, Pamelding pamelding) {
    }

    private final ConcurrentLinkedDeque<Lagret> pameldinger = new ConcurrentLinkedDeque<>();
    private final Map<String, Integer> pameldte = new ConcurrentHashMap<>();

    @GetMapping
    public Map<String, Object> tider() {
        List<Map<String, Object>> tider = Visningstider.neste(ZonedDateTime.now(Visningstider.OSLO)).stream()
                .map(t -> Map.<String, Object>of(
                        "id", t.id(),
                        "start", t.start().toOffsetDateTime().toString(),
                        "slutt", t.slutt().toOffsetDateTime().toString(),
                        "ledige", ledige(t.id())))
                .toList();
        return Map.of("sted", Visningstider.STED, "tider", tider);
    }

    @PostMapping
    public synchronized ResponseEntity<Map<String, Object>> meldPa(@Valid @RequestBody Pamelding pamelding) {
        boolean finnes = Visningstider.neste(ZonedDateTime.now(Visningstider.OSLO)).stream()
                .anyMatch(t -> t.id().equals(pamelding.tidspunkt()));
        if (!finnes) {
            return ResponseEntity.badRequest().body(Map.of("feil", "Visningen finnes ikke lenger. Velg en annen tid."));
        }
        if (pamelding.antall() > ledige(pamelding.tidspunkt())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("feil", "Det er ikke nok plasser igjen på denne visningen. Velg en annen tid."));
        }
        pameldte.merge(pamelding.tidspunkt(), pamelding.antall(), Integer::sum);
        String referanse = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        pameldinger.addFirst(new Lagret(referanse, Instant.now(), pamelding));
        while (pameldinger.size() > MAKS) {
            pameldinger.pollLast();
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("referanse", referanse, "sted", Visningstider.STED));
    }

    private int ledige(String id) {
        return Math.max(0, Visningstider.PLASSER - pameldte.getOrDefault(id, 0));
    }

    /** Gir tilbake den første feilmeldingen på norsk, så skjemaet kan vise den. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> vedFeil(MethodArgumentNotValidException e) {
        String melding = e.getBindingResult().getAllErrors().stream()
                .map(f -> f.getDefaultMessage())
                .filter(m -> m != null && !m.isBlank())
                .findFirst()
                .orElse("Sjekk at skjemaet er fylt ut riktig.");
        return ResponseEntity.badRequest().body(Map.of("feil", melding));
    }
}
