package no.wolfram.boligvelgeren.megler;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedDeque;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

/**
 * Tar imot spørsmål til megler: POST /api/megler.
 *
 * Dette er en prototype. Henvendelsene sendes ikke videre til en ekte megler, og de lagres bare i minnet
 * til serveren starter på nytt. Personopplysningene skrives ikke til loggen og sendes aldri til chatboten.
 * I en ekte løsning sendes de til meglersystemet til EIER AS.
 */
@RestController
@RequestMapping("/api/megler")
public class MeglerController {

    /** Vi tar vare på maks 100 henvendelser, de eldste forsvinner først. */
    private static final int MAKS = 100;

    record Lagret(String referanse, Instant tidspunkt, Henvendelse henvendelse) {
    }

    private final ConcurrentLinkedDeque<Lagret> henvendelser = new ConcurrentLinkedDeque<>();

    @PostMapping
    public ResponseEntity<Map<String, String>> send(@Valid @RequestBody Henvendelse henvendelse) {
        String referanse = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        henvendelser.addFirst(new Lagret(referanse, Instant.now(), henvendelse));
        while (henvendelser.size() > MAKS) {
            henvendelser.pollLast();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("referanse", referanse));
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
