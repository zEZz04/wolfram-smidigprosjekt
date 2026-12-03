package no.wolfram.boligvelgeren.sok;

import java.util.List;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import no.wolfram.boligvelgeren.bolig.BoligRepository;

@RestController
@RequestMapping("/api/sok")
public class SokController {

    private final BoligRepository repository;
    private final MatchBeregner beregner;

    public SokController(BoligRepository repository, MatchBeregner beregner) {
        this.repository = repository;
        this.beregner = beregner;
    }

    /** Tar imot svarene fra forsiden og gir tilbake boligene sortert etter match. */
    @PostMapping
    public List<Treff> sok(@Valid @RequestBody Svar svar) {
        return beregner.finnTreff(repository.alle(), svar);
    }
}
