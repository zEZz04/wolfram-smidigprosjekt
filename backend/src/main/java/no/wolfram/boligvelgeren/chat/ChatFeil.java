package no.wolfram.boligvelgeren.chat;

/** En feil fra chatten, med en melding som kan vises til kjøperen. */
public class ChatFeil extends RuntimeException {

    public enum Type {
        IKKE_SATT_OPP(503, "Chatten er ikke satt opp ennå. Snakk med megler i stedet."),
        KVOTE(429, "Det er mange som spør akkurat nå. Prøv igjen om et minutt, eller send spørsmålet til megler."),
        TOMT_SVAR(502, "Jeg fant ikke et godt svar på det. Prøv å spørre på en annen måte, eller send spørsmålet til megler."),
        FEIL_FRA_GEMINI(502, "Chatten svarer ikke akkurat nå. Prøv igjen litt senere, eller send spørsmålet til megler.");

        final int status;
        final String melding;

        Type(int status, String melding) {
            this.status = status;
            this.melding = melding;
        }
    }

    private final Type type;
    private final boolean kanProveIgjen;

    public ChatFeil(Type type) {
        this(type, false);
    }

    /** kanProveIgjen betyr at en annen modell kanskje kan svare. */
    public ChatFeil(Type type, boolean kanProveIgjen) {
        super(type.melding);
        this.type = type;
        this.kanProveIgjen = kanProveIgjen;
    }

    public boolean kanProveIgjen() {
        return kanProveIgjen;
    }

    public Type type() {
        return type;
    }
}
