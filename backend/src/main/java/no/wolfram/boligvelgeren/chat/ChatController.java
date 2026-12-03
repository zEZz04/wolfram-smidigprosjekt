package no.wolfram.boligvelgeren.chat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    /** Vi sender bare de siste meldingene, så forespørselen holder seg liten. */
    private static final int MAKS_HISTORIKK = 10;

    private final GeminiKlient gemini;
    private final Systeminstruks instruks;

    public ChatController(GeminiKlient gemini, Systeminstruks instruks) {
        this.gemini = gemini;
        this.instruks = instruks;
    }

    /** Tar imot et spørsmål og gir tilbake svaret fra chatboten: { "svar": "..." }. */
    @PostMapping
    public Map<String, String> chat(@Valid @RequestBody ChatForesporsel foresporsel) {
        List<ChatForesporsel.Melding> samtale = new ArrayList<>();
        List<ChatForesporsel.Melding> historikk = foresporsel.historikkEllerTom();
        samtale.addAll(historikk.subList(Math.max(0, historikk.size() - MAKS_HISTORIKK), historikk.size()));
        // Gemini vil at samtalen starter med kjøperen, ikke med boten
        while (!samtale.isEmpty() && "bot".equals(samtale.get(0).rolle())) {
            samtale.remove(0);
        }

        String melding = foresporsel.melding();
        if (foresporsel.enhet() != null && !foresporsel.enhet().isBlank()) {
            melding = "(Kjøperen ser på bolig " + foresporsel.enhet() + ".) " + melding;
        }
        samtale.add(new ChatForesporsel.Melding("bruker", melding));

        return Map.of("svar", gemini.svar(instruks.tekst(), samtale));
    }

    @ExceptionHandler(ChatFeil.class)
    public ResponseEntity<Map<String, String>> vedFeil(ChatFeil feil) {
        return ResponseEntity.status(feil.type().status).body(Map.of("feil", feil.getMessage()));
    }
}
