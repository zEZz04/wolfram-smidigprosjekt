package no.wolfram.boligvelgeren.bruker;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

/** Leser og lagrer brukere i databasen. E-post lagres alltid med små bokstaver. */
@Repository
public class BrukerRepository {

    private final JdbcClient jdbc;

    public BrukerRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<Bruker> finnMedEpost(String epost) {
        return jdbc.sql("select id, navn, epost, passord, opprettet from bruker where epost = ?")
                .param(normaliser(epost))
                .query((rs, i) -> new Bruker(rs.getLong("id"), rs.getString("navn"), rs.getString("epost"),
                        rs.getString("passord"), rs.getTimestamp("opprettet").toInstant()))
                .optional();
    }

    public Optional<Bruker> finnMedId(long id) {
        return jdbc.sql("select id, navn, epost, passord, opprettet from bruker where id = ?")
                .param(id)
                .query((rs, i) -> new Bruker(rs.getLong("id"), rs.getString("navn"), rs.getString("epost"),
                        rs.getString("passord"), rs.getTimestamp("opprettet").toInstant()))
                .optional();
    }

    /** Lagrer en ny bruker og gir tilbake id-en. Feiler hvis e-posten allerede er i bruk. */
    public long lagre(String navn, String epost, String passordHash) {
        GeneratedKeyHolder nokkel = new GeneratedKeyHolder();
        jdbc.sql("insert into bruker (navn, epost, passord, opprettet) values (?, ?, ?, ?)")
                .params(navn.trim(), normaliser(epost), passordHash, Timestamp.from(Instant.now()))
                .update(nokkel, "id");
        return nokkel.getKey().longValue();
    }

    static String normaliser(String epost) {
        return epost.trim().toLowerCase();
    }
}
