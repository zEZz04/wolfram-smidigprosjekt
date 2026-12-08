package no.wolfram.boligvelgeren.bruker;

import java.util.Map;
import java.util.Optional;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

/**
 * Brukere og innlogging.
 *
 * POST /api/bruker opprett bruker og logg inn med en gang
 * POST /api/bruker/logg-inn
 * POST /api/bruker/logg-ut
 * GET  /api/bruker/meg gir navn og e-post, eller 401 hvis ingen er logget inn
 *
 * Innloggingen huskes i en økt (session) på serveren, med en informasjonskapsel som JavaScript ikke kan lese.
 * Passord lagres som BCrypt-hash og skrives aldri til loggen.
 */
@RestController
@RequestMapping("/api/bruker")
public class BrukerController {

    static final String OKT_NOKKEL = "brukerId";
    private static final String FEIL_INNLOGGING = "Feil e-post eller passord.";

    private final BrukerRepository brukere;
    private final BCryptPasswordEncoder kryptering = new BCryptPasswordEncoder();

    public BrukerController(BrukerRepository brukere) {
        this.brukere = brukere;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> opprett(@Valid @RequestBody NyBruker ny, HttpServletRequest foresporsel) {
        if (brukere.finnMedEpost(ny.epost()).isPresent()) {
            return finnesFraFor();
        }
        long id;
        try {
            id = brukere.lagre(ny.navn(), ny.epost(), kryptering.encode(ny.passord()));
        } catch (DuplicateKeyException e) {
            // To forespørsler samtidig med samme e-post
            return finnesFraFor();
        }
        Bruker bruker = brukere.finnMedId(id).orElseThrow();
        loggInn(foresporsel, bruker);
        return ResponseEntity.status(HttpStatus.CREATED).body(offentlig(bruker));
    }

    @PostMapping("/logg-inn")
    public ResponseEntity<Map<String, Object>> loggInn(@Valid @RequestBody Innlogging innlogging, HttpServletRequest foresporsel) {
        Optional<Bruker> bruker = brukere.finnMedEpost(innlogging.epost());
        // Samme melding enten e-posten finnes eller ikke, så ingen kan sjekke hvem som har bruker
        if (bruker.isEmpty() || !kryptering.matches(innlogging.passord(), bruker.get().passord())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("feil", FEIL_INNLOGGING));
        }
        loggInn(foresporsel, bruker.get());
        return ResponseEntity.ok(offentlig(bruker.get()));
    }

    @PostMapping("/logg-ut")
    public ResponseEntity<Void> loggUt(HttpServletRequest foresporsel) {
        HttpSession okt = foresporsel.getSession(false);
        if (okt != null) {
            okt.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/meg")
    public ResponseEntity<Map<String, Object>> meg(HttpServletRequest foresporsel) {
        HttpSession okt = foresporsel.getSession(false);
        Object id = okt == null ? null : okt.getAttribute(OKT_NOKKEL);
        Optional<Bruker> bruker = id instanceof Long l ? brukere.finnMedId(l) : Optional.empty();
        return bruker.map(b -> ResponseEntity.ok(offentlig(b)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("feil", "Du er ikke logget inn.")));
    }

    /** Ny økt-id ved innlogging, så en gammel økt-id ikke kan gjenbrukes av andre. */
    private static void loggInn(HttpServletRequest foresporsel, Bruker bruker) {
        foresporsel.getSession(true);
        foresporsel.changeSessionId();
        foresporsel.getSession().setAttribute(OKT_NOKKEL, bruker.id());
    }

    /** Det frontend får vite om brukeren. Aldri passordet. */
    private static Map<String, Object> offentlig(Bruker bruker) {
        return Map.of("navn", bruker.navn(), "epost", bruker.epost());
    }

    private static ResponseEntity<Map<String, Object>> finnesFraFor() {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("feil", "Det finnes allerede en bruker med denne e-postadressen. Prøv å logge inn i stedet."));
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
