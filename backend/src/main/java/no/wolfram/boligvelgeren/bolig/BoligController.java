package no.wolfram.boligvelgeren.bolig;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/boliger")
public class BoligController {

    private final BoligRepository repository;

    public BoligController(BoligRepository repository) {
        this.repository = repository;
    }

    /** Alle boligene i prosjektet, også de solgte (fasaden trenger dem). */
    @GetMapping
    public List<Bolig> alle() {
        return repository.alle();
    }
}
