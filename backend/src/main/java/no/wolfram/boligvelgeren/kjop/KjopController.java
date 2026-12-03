package no.wolfram.boligvelgeren.kjop;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedDeque;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import no.wolfram.boligvelgeren.bolig.Bolig;
import no.wolfram.boligvelgeren.bolig.BoligRepository;

/**
 * Steg 1 og 4 i kjøpet: POST /api/varsel («gi meg beskjed når salget åpner») og POST /api/valg (det rangerte valget).
 *
 * Dette er en prototype. Alt lagres bare i minnet til serveren starter på nytt, og sendes ikke til en ekte megler.
 * Personopplysningene skrives ikke til loggen og sendes aldri til chatboten.
 */
@RestController
public class KjopController {

    private static final int MAKS_LAGRET = 200;

    record Lagret(String referanse, Instant tidspunkt, Object innhold) {
    }

    private final ConcurrentLinkedDeque<Lagret> varsler = new ConcurrentLinkedDeque<>();
    private final ConcurrentLinkedDeque<Lagret> valg = new ConcurrentLinkedDeque<>();
    private final BoligRepository boliger;

    public KjopController(BoligRepository boliger) {
        this.boliger = boliger;
    }

    @PostMapping("/api/varsel")
    public ResponseEntity<Map<String, String>> varsel(@Valid @RequestBody Varsel varsel) {
        String referanse = lagre(varsler, varsel);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("referanse", referanse));
    }

    @PostMapping("/api/valg")
    public ResponseEntity<Map<String, Object>> sendValg(@Valid @RequestBody Valg innsendt) {
        List<Bolig> alle = boliger.alle();
        for (String enhet : innsendt.prioriteringer()) {
            Bolig bolig = alle.stream().filter(b -> b.enhetsnummer().equals(enhet)).findFirst().orElse(null);
            if (bolig == null) {
                return ResponseEntity.badRequest().body(Map.of("feil", "Vi finner ikke bolig " + enhet + "."));
            }
            if (bolig.erSolgt()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("feil", enhet + " er solgt. Fjern den fra listen og send på nytt."));
            }
        }
        String referanse = lagre(valg, innsendt);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "referanse", referanse,
                "mottatt", Instant.now().toString(),
                "prioriteringer", innsendt.prioriteringer()));
    }

    private static String lagre(ConcurrentLinkedDeque<Lagret> liste, Object innhold) {
        String referanse = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        liste.addFirst(new Lagret(referanse, Instant.now(), innhold));
        while (liste.size() > MAKS_LAGRET) {
            liste.pollLast();
        }
        return referanse;
    }

    /** Gir tilbake den første feilmeldingen på norsk, så skjemaet kan vise den. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> vedFeil(MethodArgumentNotValidException e) {
        String melding = e.getBindingResult().getAllErrors().stream()
                .map(f -> f.getDefaultMessage())
                .filter(m -> m != null && !m.isBlank() && !m.startsWith("must"))
                .findFirst()
                .orElse("Sjekk at skjemaet er fylt ut riktig.");
        return ResponseEntity.badRequest().body(Map.of("feil", melding));
    }
}
