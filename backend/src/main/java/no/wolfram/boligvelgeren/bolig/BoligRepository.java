package no.wolfram.boligvelgeren.bolig;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;

/**
 * Leser de fiktive boligdataene fra src/main/resources/data/boliger.csv én gang ved oppstart.
 * Filen er UTF-8 med semikolon som skilletegn.
 */
@Repository
public class BoligRepository {

    private static final String FIL = "data/boliger.csv";

    private final List<Bolig> boliger;

    public BoligRepository() {
        this.boliger = List.copyOf(lesFil());
    }

    public List<Bolig> alle() {
        return boliger;
    }

    private static List<Bolig> lesFil() {
        var resultat = new ArrayList<Bolig>();
        try (var leser = new BufferedReader(
                new InputStreamReader(new ClassPathResource(FIL).getInputStream(), StandardCharsets.UTF_8))) {
            leser.readLine(); // overskriftsraden
            String linje;
            while ((linje = leser.readLine()) != null) {
                if (!linje.isBlank()) {
                    resultat.add(tilBolig(linje));
                }
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Fant ikke " + FIL, e);
        }
        return resultat;
    }

    private static Bolig tilBolig(String linje) {
        String[] f = linje.split(";", -1);
        return new Bolig(
                Integer.parseInt(f[0].trim()),
                f[1],
                f[2],
                Long.parseLong(f[3]),
                Long.parseLong(f[4]),
                Long.parseLong(f[5]),
                Integer.parseInt(f[6]),
                Double.parseDouble(f[7]),
                Integer.parseInt(f[8]),
                f[9],
                f[10],
                f[11]);
    }
}
