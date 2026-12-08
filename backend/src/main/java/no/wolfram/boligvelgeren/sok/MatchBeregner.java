package no.wolfram.boligvelgeren.sok;

import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Component;

import no.wolfram.boligvelgeren.bolig.Bolig;
import no.wolfram.boligvelgeren.sok.Treff.Grunn;

/**
 * Regner ut hvor godt hver bolig passer svarene på forsiden.
 *
 * Match-prosenten er summen av tre deler:
 * budsjett 40 poeng, soverom 35 poeng og «hva er viktigst» 25 poeng.
 * En bolig regnes som «passer deg» når den er ledig, er innenfor budsjettet og har minst 75 % match.
 * Boliger som er inntil 5 % over budsjettet, får grunnen «Litt over budsjettet» og vises under «Andre boliger».
 * Solgte boliger tas ikke med.
 */
@Component
public class MatchBeregner {

    static final int POENG_BUDSJETT = 40;
    static final int POENG_SOVEROM = 35;
    static final int POENG_VIKTIGST = 25;
    static final int GRENSE_PASSER = 75;

    private static final NumberFormat KRONER = NumberFormat.getIntegerInstance(Locale.of("nb", "NO"));

    public List<Treff> finnTreff(List<Bolig> boliger, Svar svar) {
        return boliger.stream()
                .filter(b -> !b.erSolgt())
                .map(b -> beregn(b, svar))
                .sorted(Comparator.comparingInt(Treff::match).reversed()
                        .thenComparing(Treff::passer, Comparator.reverseOrder())
                        .thenComparingLong(Treff::totalpris))
                .toList();
    }

    Treff beregn(Bolig b, Svar svar) {
        var grunner = new ArrayList<Grunn>();
        int poeng = budsjett(b, svar.budsjett(), grunner)
                + soverom(b, svar.soverom(), grunner)
                + viktigst(b, svar.viktigstEllerTom(), grunner);
        boolean innenforBudsjett = svar.budsjett() == null || b.totalpris() <= svar.budsjett();
        boolean passer = "Ledig".equalsIgnoreCase(b.status()) && innenforBudsjett && poeng >= GRENSE_PASSER;
        return new Treff(b, b.totalpris(), b.soverom(), poeng, passer, List.copyOf(grunner));
    }

    private int budsjett(Bolig b, Long budsjett, List<Grunn> grunner) {
        if (budsjett == null) {
            return POENG_BUDSJETT;
        }
        long over = b.totalpris() - budsjett;
        if (over <= 0) {
            grunner.add(new Grunn("Innenfor budsjettet ditt", true));
            return POENG_BUDSJETT;
        }
        if (b.totalpris() <= budsjett * 1.05) {
            grunner.add(new Grunn("Litt over budsjettet ditt: " + kr(over), false));
            return POENG_BUDSJETT / 2;
        }
        grunner.add(new Grunn(kr(over) + " over budsjettet ditt", false));
        if (b.totalpris() <= budsjett * 1.10) {
            return POENG_BUDSJETT / 4;
        }
        return 0;
    }

    private int soverom(Bolig b, int onsket, List<Grunn> grunner) {
        int har = b.soverom();
        boolean riktig = onsket >= 4 ? har >= 4 : har == onsket;
        if (riktig) {
            grunner.add(new Grunn(har + " soverom, som du ønsket", true));
            return POENG_SOVEROM;
        }
        grunner.add(new Grunn(har + " soverom, du ønsket " + (onsket >= 4 ? "4 eller flere" : onsket), false));
        if (har == onsket + 1) {
            return 20;
        }
        if (har == onsket - 1) {
            return 10;
        }
        return 0;
    }

    private int viktigst(Bolig b, List<String> viktigst, List<Grunn> grunner) {
        if (viktigst.isEmpty()) {
            return POENG_VIKTIGST;
        }
        int per = POENG_VIKTIGST / viktigst.size();
        int sum = 0;
        for (String onske : viktigst) {
            Grunn g = vurder(b, onske);
            if (g == null) {
                continue;
            }
            grunner.add(g);
            if (g.oppfylt()) {
                sum += per;
            }
        }
        // Rundingen skal ikke gjøre at en bolig som oppfyller alt, får 99 %
        return sum == per * viktigst.size() ? POENG_VIKTIGST : sum;
    }

    private Grunn vurder(Bolig b, String onske) {
        String sol = b.sol().toLowerCase(Locale.ROOT);
        String utsikt = b.utsikt().toLowerCase(Locale.ROOT);
        boolean leilighet = "Leilighet".equalsIgnoreCase(b.boligtype());
        return switch (onske) {
            case "sol" -> sol.contains("sør") || sol.contains("vest")
                    ? new Grunn("Sol fra " + sol, true)
                    : new Grunn("Mest sol fra " + sol, false);
            case "utsikt" -> utsikt.contains("utsikt") || utsikt.contains("panorama")
                    ? new Grunn(b.utsikt(), true)
                    : new Grunn("Begrenset utsikt: " + utsikt, false);
            case "hoy-etasje" -> leilighet && b.etasje() >= 3
                    ? new Grunn(b.etasje() + ". etasje", true)
                    : new Grunn(leilighet ? b.etasje() + ". etasje" : "Bolig på bakkeplan", false);
            case "lave-felleskostnader" -> new Grunn(
                    "Felleskostnader " + kr(b.felleskostnader()) + " i måneden",
                    b.felleskostnader() <= 2500);
            case "hage" -> !leilighet || utsikt.contains("hage")
                    ? new Grunn("Egen hage", true)
                    : new Grunn("Ingen egen hage", false);
            default -> null;
        };
    }

    private static String kr(long belop) {
        return KRONER.format(belop).replace(' ', ' ') + " kr";
    }
}
