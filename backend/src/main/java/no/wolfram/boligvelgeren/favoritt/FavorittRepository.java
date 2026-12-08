package no.wolfram.boligvelgeren.favoritt;

import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/** Favorittene til hver bruker, i rekkefølgen kjøperen har satt. */
@Repository
public class FavorittRepository {

    private final JdbcClient jdbc;

    public FavorittRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<String> hent(long brukerId) {
        return jdbc.sql("select enhet from favoritt where bruker_id = ? order by plass")
                .param(brukerId)
                .query(String.class)
                .list();
    }

    /** Bytter ut hele listen, så rekkefølgen alltid er den samme som i nettleseren. */
    @Transactional
    public void erstatt(long brukerId, List<String> enheter) {
        jdbc.sql("delete from favoritt where bruker_id = ?").param(brukerId).update();
        for (int plass = 0; plass < enheter.size(); plass++) {
            jdbc.sql("insert into favoritt (bruker_id, enhet, plass) values (?, ?, ?)")
                    .params(brukerId, enheter.get(plass), plass)
                    .update();
        }
    }
}
