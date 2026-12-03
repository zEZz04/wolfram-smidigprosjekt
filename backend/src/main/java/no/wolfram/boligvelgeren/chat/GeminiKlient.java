package no.wolfram.boligvelgeren.chat;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/**
 * Snakker med Gemini sitt REST-API (generateContent).
 * Nøkkelen leses fra miljøvariabelen GEMINI_API_KEY (se .env.example) og sendes aldri til nettleseren.
 */
@Component
public class GeminiKlient {

    private static final Logger LOGG = LoggerFactory.getLogger(GeminiKlient.class);

    private final RestClient klient;
    private final String nokkel;
    /** Modellene vi prøver, i rekkefølge. Er en opptatt (503) eller treg, går vi videre til neste. */
    private final List<String> modeller;

    public GeminiKlient(
            @Value("${gemini.api-key:}") String nokkel,
            @Value("${gemini.modell:gemini-flash-lite-latest}") String modell) {
        this.nokkel = nokkel == null ? "" : nokkel.trim();
        List<String> liste = new ArrayList<>();
        for (String m : List.of(modell, "gemini-flash-latest", "gemini-2.5-flash-lite")) {
            if (m != null && !m.isBlank() && !liste.contains(m.trim())) {
                liste.add(m.trim());
            }
        }
        this.modeller = List.copyOf(liste);
        // Svaret kan ta litt tid, men vi venter ikke lenger enn 20 sekunder per modell
        var fabrikk = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build());
        fabrikk.setReadTimeout(Duration.ofSeconds(20));
        this.klient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .requestFactory(fabrikk)
                .build();
    }

    public boolean erSattOpp() {
        return !nokkel.isBlank();
    }

    /**
     * Sender instruksen og samtalen til Gemini og gir tilbake svaret som tekst.
     *
     * @throws ChatFeil hvis nøkkelen mangler, kvoten er brukt opp eller Gemini svarer med en feil
     */
    public String svar(String systeminstruks, List<ChatForesporsel.Melding> samtale) {
        if (!erSattOpp()) {
            throw new ChatFeil(ChatFeil.Type.IKKE_SATT_OPP);
        }

        List<Map<String, Object>> innhold = new ArrayList<>();
        for (var m : samtale) {
            innhold.add(Map.of(
                    "role", "bot".equals(m.rolle()) ? "model" : "user",
                    "parts", List.of(Map.of("text", m.tekst()))));
        }

        Map<String, Object> kropp = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", systeminstruks))),
                "contents", innhold,
                "generationConfig", Map.of("temperature", 0.3, "maxOutputTokens", 800));

        ChatFeil sisteFeil = new ChatFeil(ChatFeil.Type.FEIL_FRA_GEMINI);
        for (String modell : modeller) {
            try {
                return spor(modell, kropp);
            } catch (ChatFeil e) {
                sisteFeil = e;
                if (!e.kanProveIgjen()) {
                    throw e;
                }
            }
        }
        throw sisteFeil;
    }

    private String spor(String modell, Map<String, Object> kropp) {
        try {
            Map<?, ?> svar = klient.post()
                    .uri("/models/{modell}:generateContent", modell)
                    .header("x-goog-api-key", nokkel)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(kropp)
                    .retrieve()
                    .body(Map.class);

            // Svaret ser slik ut: { candidates: [ { content: { parts: [ { text: "..." } ] } } ] }
            StringBuilder tekst = new StringBuilder();
            if (svar != null && svar.get("candidates") instanceof List<?> kandidater && !kandidater.isEmpty()
                    && kandidater.get(0) instanceof Map<?, ?> forste
                    && forste.get("content") instanceof Map<?, ?> innholdet
                    && innholdet.get("parts") instanceof List<?> deler) {
                for (Object del : deler) {
                    if (del instanceof Map<?, ?> d && d.get("text") instanceof String t) {
                        tekst.append(t);
                    }
                }
            }
            if (tekst.isEmpty()) {
                throw new ChatFeil(ChatFeil.Type.TOMT_SVAR);
            }
            return tekst.toString().trim();
        } catch (RestClientResponseException e) {
            int status = e.getStatusCode().value();
            // Nøkkelen står ikke i feilmeldingen, så den kan logges
            LOGG.warn("Gemini ({}) svarte {}: {}", modell, status, e.getResponseBodyAsString());
            if (status == 429) {
                throw new ChatFeil(ChatFeil.Type.KVOTE, true);
            }
            // 500, 503 og 504 betyr at modellen er opptatt, da prøver vi neste
            throw new ChatFeil(ChatFeil.Type.FEIL_FRA_GEMINI, status >= 500);
        } catch (ResourceAccessException e) {
            LOGG.warn("Fikk ikke kontakt med Gemini ({}): {}", modell, e.getMessage());
            throw new ChatFeil(ChatFeil.Type.FEIL_FRA_GEMINI, true);
        }
    }
}
