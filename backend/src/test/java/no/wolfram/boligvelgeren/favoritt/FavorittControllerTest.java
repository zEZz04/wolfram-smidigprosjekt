package no.wolfram.boligvelgeren.favoritt;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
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
class FavorittControllerTest {

    @Autowired
    private MockMvc mvc;

    private MockHttpSession nyBruker(String epost) throws Exception {
        MockHttpSession okt = new MockHttpSession();
        mvc.perform(post("/api/bruker").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"navn\": \"Test\", \"epost\": \"" + epost + "\", \"passord\": \"passord123\"}"))
                .andExpect(status().isCreated());
        return okt;
    }

    @Test
    void lagrerFavoritterIRekkefolge() throws Exception {
        MockHttpSession okt = nyBruker("fav1@eksempel.no");
        mvc.perform(get("/api/favoritter").session(okt)).andExpect(content().json("[]"));

        mvc.perform(put("/api/favoritter").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content("[\"R03\", \"L0302\", \"L0105\"]"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/favoritter").session(okt)).andExpect(content().json("[\"R03\", \"L0302\", \"L0105\"]", true));

        mvc.perform(put("/api/favoritter").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content("[\"L0105\", \"R03\"]"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/favoritter").session(okt)).andExpect(content().json("[\"L0105\", \"R03\"]", true));
    }

    @Test
    void hopperOverUkjenteBoligerOgDubletter() throws Exception {
        MockHttpSession okt = nyBruker("fav2@eksempel.no");
        mvc.perform(put("/api/favoritter").session(okt).contentType(MediaType.APPLICATION_JSON)
                        .content("[\"L0302\", \"L9999\", \"L0302\", null, \"E01\"]"))
                .andExpect(status().isOk())
                .andExpect(content().json("[\"L0302\", \"E01\"]", true));
    }

    @Test
    void hverBrukerHarSineEgneFavoritter() throws Exception {
        MockHttpSession kari = nyBruker("fav3@eksempel.no");
        MockHttpSession ola = nyBruker("fav4@eksempel.no");
        mvc.perform(put("/api/favoritter").session(kari).contentType(MediaType.APPLICATION_JSON).content("[\"L0302\"]"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/favoritter").session(ola)).andExpect(content().json("[]"));
    }

    @Test
    void kreverInnlogging() throws Exception {
        mvc.perform(get("/api/favoritter")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/favoritter").contentType(MediaType.APPLICATION_JSON).content("[\"L0302\"]"))
                .andExpect(status().isUnauthorized());
    }
}
