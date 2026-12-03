package no.wolfram.boligvelgeren.kjop;

final class Kontakt {

    private Kontakt() {
    }

    static boolean tom(String s) {
        return s == null || s.isBlank();
    }
}
