package no.wolfram.boligvelgeren.bruker;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class BrukerControllerTest {

    @Autowired
    private MockMvc mvc;

    private static String json(String navn, String epost, String passord) {
        return """
                {"navn": "%s", "epost": "%s", "passord": "%s"}""".formatted(navn, epost, passord);
    }

    @Test
    void oppretterBrukerOgErLoggetInnEtterpaa() throws Exception {
        MockHttpSession okt = new MockHttpSession();
        mvc.perform(post("/api/bruker").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content(json("Kari Nordmann", "Kari@Eksempel.no", "hemmelig123")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.navn").value("Kari Nordmann"))
                .andExpect(jsonPath("$.epost").value("kari@eksempel.no"))
                .andExpect(content().string(not(containsString("hemmelig123"))));

        mvc.perform(get("/api/bruker/meg").session(okt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.navn").value("Kari Nordmann"));
    }

    @Test
    void sammeEpostToGangerGirFeil() throws Exception {
        mvc.perform(post("/api/bruker").contentType(MediaType.APPLICATION_JSON)
                        .content(json("Ola", "ola@eksempel.no", "passord123")))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/bruker").contentType(MediaType.APPLICATION_JSON)
                        .content(json("Ola igjen", "OLA@eksempel.no", "passord456")))
                .andExpect(status().isConflict());
    }

    @Test
    void forKortPassordGirNorskFeilmelding() throws Exception {
        mvc.perform(post("/api/bruker").contentType(MediaType.APPLICATION_JSON)
                        .content(json("Per", "per@eksempel.no", "kort")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.feil").value("Passordet må ha minst 8 tegn."));
    }

    @Test
    void loggInnMedRiktigOgFeilPassord() throws Exception {
        mvc.perform(post("/api/bruker").contentType(MediaType.APPLICATION_JSON)
                        .content(json("Lise", "lise@eksempel.no", "riktigpassord")))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/bruker/logg-inn").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"epost\": \"lise@eksempel.no\", \"passord\": \"feilpassord\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.feil").value("Feil e-post eller passord."));

        MockHttpSession okt = new MockHttpSession();
        mvc.perform(post("/api/bruker/logg-inn").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"epost\": \" LISE@eksempel.no \", \"passord\": \"riktigpassord\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.navn").value("Lise"));
    }

    @Test
    void ukjentEpostGirSammeFeilSomFeilPassord() throws Exception {
        mvc.perform(post("/api/bruker/logg-inn").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"epost\": \"finnes.ikke@eksempel.no\", \"passord\": \"hvasomhelst\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.feil").value("Feil e-post eller passord."));
    }

    @Test
    void ikkeLoggetInnGir401() throws Exception {
        mvc.perform(get("/api/bruker/meg")).andExpect(status().isUnauthorized());
    }

    @Test
    void loggUtGlemmerBrukeren() throws Exception {
        MockHttpSession okt = new MockHttpSession();
        mvc.perform(post("/api/bruker").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content(json("Nils", "nils@eksempel.no", "passord123")))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/bruker/logg-ut").session(okt)).andExpect(status().isNoContent());
        mvc.perform(get("/api/bruker/meg").session(new MockHttpSession())).andExpect(status().isUnauthorized());
    }
}
