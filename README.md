# Boligvelgeren – team Wolfram

Nettside der boligkjøpere finner, sammenligner og velger riktig bolig i et nytt boligprosjekt, og føler seg trygge 
nok til å melde seg på visning. Laget for EIER AS i emnet PRO203 Smidig prosjekt, høsten 2026.

## Teknologi

| Del | Teknologi |
|---|---|
| Backend | Java 21 og Spring Boot (Maven) |
| Frontend | React med Vite |
| Kjøring | Docker og Docker Compose |
| Planlegging | Scrumwise |
| 3D | three.js med React Three Fiber og drei |
| Design | (docs/design/README Design% - Boligvelgeren.md) |

---

## 1. Dette må alle ha på plass

### Alle i gruppen

| Program | Hvorfor | Sjekk i Terminal | Last ned |
|---|---|---|---|
| **Git** | Hente og dele koden | `git --version` | Mac: `xcode-select --install` · Windows: git-scm.com |
| **Docker Desktop** | Kjøre hele løsningen | `docker -v` | docker.com/products/docker-desktop |
| **GitHub-konto** med tilgang til repoet | Pushe og lage pull requests | – | Be eieren av repoet om invitasjon |

Docker Desktop må være **åpnet** og vise **Engine running** før du starter løsningen.

### I tillegg, hvis du skriver backend-kode

| Program | Sjekk | Last ned |
|---|---|---|
| **JDK 21 eller nyere** | `java -version` | adoptium.net, eller i IntelliJ: File → Project Structure → SDK → Download JDK |
| **IntelliJ IDEA** (Ultimate er gratis for studenter) | – | jetbrains.com/student |

### I tillegg, hvis du skriver frontend-kode

| Program | Sjekk | Last ned |
|---|---|---|
| **Node.js 22 eller nyere** (npm følger med) | `node -v` og `npm -v` | nodejs.org (velg LTS) |
| **IntelliJ IDEA** eller **VS Code** | – | – |

---

## 2. Hent prosjektet (første gang)

```
git clone https://github.com/zEZz04/wolfram-smidigprosjekt.git
cd wolfram-smidigprosjekt
```

Åpne mappen `wolfram-smidigprosjekt` i IntelliJ. Spør IntelliJ om å laste Maven-prosjektet, trykker du **Load**.

---

## 3. Start løsningen

### Alt på én gang med Docker (enklest)

Kjør fra roten av prosjektet:

```
docker compose up --build
```

Første gang tar det noen minutter. Når det har roet seg:

- Nettsiden: http://localhost:3000
- Backend: http://localhost:8080/api/helse, som skal vise `{"status":"ok","app":"Boligvelgeren"}`

Stopp med `Ctrl + C`.

### Mens du utvikler

Kjør backend og frontend hver for seg. Da ser du endringene med en gang.

**Backend.** Åpne `backend/src/main/java/no/wolfram/boligvelgeren/BackendApplication.java` i IntelliJ og trykk ▶. Eller kjør:

```
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

**Frontend.** I en ny terminal:

```
cd frontend
npm install                   # bare første gang, eller når package.json er endret
npm run dev
```

Åpne http://localhost:5173. Kall til `/api` sendes automatisk videre til backend på port 8080, så backend må kjøre samtidig.

### Vanlige feil

| Feil | Løsning |
|---|---|
| `Cannot connect to the Docker daemon` | Åpne Docker Desktop og vent på **Engine running** |
| `port is already allocated` / `Port 8080 was already in use` | Noe kjører allerede. Stopp backend i IntelliJ (■) eller `npm run dev` (`Ctrl + C`) |
| `Could not read package.json` | Du står i feil mappe. Kjør `cd frontend` først |
| `permission denied: ./mvnw` | Kjør `chmod +x mvnw` i `backend` |
| `Found another Vite dev process` | `npm run dev` kjører allerede et annet sted. Bruk den, eller stopp den med `kill <PID>` (tallet står i feilmeldingen) |
| Treffsiden eller boligsiden står på «Henter boliger …» | Backend kjører ikke. Bruk `docker compose up --build`, eller start backend i tillegg til `npm run dev` |

---

## 4. Mappestruktur

```
wolfram-smidigprosjekt/
├── README.md
├── docker-compose.yml        Starter backend og frontend
├── backend/                  Spring Boot (Java)
│   └── src/main/java/no/wolfram/boligvelgeren/
├── frontend/                 React (Vite)
│   └── src/
│       └── styles/tokens.css Farger, skrifter og mål fra designet
└── docs/
    └── design/               Designvalg og regler
```

## 5. Slik jobber vi med Git

Hver person har sitt eget område for brancher: `navn/sak`. Hver sak i Scrumwise får sin egen branch.

1. Hent siste versjon: `git checkout main` og `git pull`
2. Lag branch: `git checkout -b navn/sak`
3. Små commits med `feat:`, `fix:`, `docs:` eller `chore:` foran meldingen
4. Push: `git push -u origin navn/sak`
5. Lag pull request til `main`. Minst én annen godkjenner før merge.
6. Slett branchen etter merge, og start på nytt fra punkt 1.

Ingen pusher direkte til `main`. Jobber du lenge på en branch, hent inn endringer fra main med `git pull origin main` minst én gang om dagen.

**Commit-meldinger**

| Start med | Når | Eksempel |
|---|---|---|
| `feat:` | Ny funksjon | `feat(frontend): legg til forsiden med tre spørsmål` |
| `fix:` | Retter en feil | `fix(backend): riktig totalpris for B-302` |
| `docs:` | Dokumentasjon | `docs: legg til risikovurdering` |
| `chore:` | Oppsett og verktøy | `chore: oppdater Docker-oppsett` |

