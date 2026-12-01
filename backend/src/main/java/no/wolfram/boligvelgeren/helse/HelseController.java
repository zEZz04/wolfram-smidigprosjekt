package no.wolfram.boligvelgeren.helse;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HelseController {

    @GetMapping("/helse")
    public Map<String, String> helse() {
        return Map.of("status", "ok", "app", "Boligvelgeren");
    }
}