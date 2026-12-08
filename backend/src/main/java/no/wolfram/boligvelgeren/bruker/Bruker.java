package no.wolfram.boligvelgeren.bruker;

import java.time.Instant;

/**
 * En bruker slik den står i tabellen bruker. Passordet er alltid en BCrypt-hash, aldri passordet selv.
 */
public record Bruker(long id, String navn, String epost, String passord, Instant opprettet) {
}
