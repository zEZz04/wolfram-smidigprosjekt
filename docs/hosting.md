# Hosting: Boligvelgeren på nett, gratis

Siden ligger i to deler:

| Del | Hvor | Adresse |
|---|---|---|
| Frontend (React) | Cloudflare Workers | `https://<navn>.<konto>.workers.dev` |
| Backend (Spring Boot) | Render, gratisplan | `https://<navn>.onrender.com` |

Kall til `/api/...` sendes videre til Render av `frontend/worker/index.js`. Oppsettet står i `frontend/wrangler.jsonc`.
Derfor er frontend-koden lik lokalt og på nett.

Begge bygger på nytt av seg selv når noen pusher til `main` på GitHub.

## 1. Backend på Render

1. Logg inn på https://render.com med GitHub-kontoen.
2. Velg **New → Blueprint** og velg repoet `wolfram-smidigprosjekt`. Render finner `render.yaml`.
3. Render ber om `GEMINI_API_KEY`. Lim inn nøkkelen der. Uten nøkkel virker alt unntatt chatten.
4. Trykk **Apply**. Første bygging tar noen minutter.
5. Når den er ferdig, åpne `https://<navn>.onrender.com/api/helse`. Den skal svare at backend kjører.
   Kopier adressen uten `/api/helse`.

Gratisplanen sover etter ca. 15 minutter uten trafikk. Første kall etterpå tar 30–60 sekunder.
Før en demo: åpne siden et minutt før.

Alt som lagres (påmeldinger, valg, varsler) ligger bare i minnet og blir borte når backend sover.
Det er greit, fordi dataene er fiktive.

## 2. Frontend på Cloudflare Workers

1. Logg inn på https://dash.cloudflare.com.
2. Velg **Workers & Pages → Create application → Import a repository** og velg repoet.
3. Fyll inn:
   - Project name: `wolfram-smidigprosjekt` (må være likt `name` i `frontend/wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Advanced settings → Path: `/frontend`
4. API-token: la Cloudflare lage en ny automatisk.
5. Trykk **Deploy**.

Adressen til backenden står i `frontend/wrangler.jsonc` under `vars`. Bytter dere backend, endre den der.

## Brukere og database

Brukerne lagres i en database. Uten oppsett bruker backenden H2 i minnet. Det virker med en gang, men alle
brukere forsvinner når Render starter tjenesten på nytt, for eksempel etter en ny deploy.

Skal brukerne bli lagret, lag en Postgres-database (for eksempel gratis hos Neon eller Supabase) og legg inn
disse under `wolfram-backend` → **Environment** på Render:

- `SPRING_DATASOURCE_URL`: `jdbc:postgresql://<vert>:5432/<database>?sslmode=require`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

Tabellen lages av seg selv første gang backenden starter (`backend/src/main/resources/schema.sql`).
Innloggingen huskes i en informasjonskapsel. `COOKIE_SECURE=true` i `render.yaml` gjør at den bare sendes over https.

## Holde backenden våken

Workeren pinger `/api/helse` hvert 10. minutt (`scheduled` i `frontend/worker/index.js`), så backenden aldri sovner
og sensor slipper å vente.

Tidsplanen legges inn i Cloudflare, ikke i `wrangler.jsonc`, fordi forhåndsvisningen av PR-er feiler med cron i
konfigurasjonen: Workeren `wolfram-smidigprosjekt` → **Settings** → **Trigger events** → **Add** → **Cron triggers**
→ `*/10 * * * *`. Én tjeneste som kjører hele døgnet bruker ca. 744 av 750 gratis timer i måneden hos Render.

## Skru av siden etter vurderingen

1. **Render:** åpne `wolfram-backend` → **Settings** → helt nederst **Suspend Web Service**.
   Da stopper backenden og bruker ingen timer.
2. **Cloudflare:** åpne Workeren `wolfram-smidigprosjekt` → **Settings** → **Domains & Routes**
   og skru av `workers.dev`-adressen. Under **Settings → Trigger events** kan du slette pingen.

## Skru på igjen før siste innlevering

1. **Render:** åpne `wolfram-backend` → **Resume Web Service**. Vent til status er **Live**.
2. **Cloudflare:** skru på `workers.dev`-adressen igjen under **Domains & Routes**.
   Har du slettet pingen, legg den inn igjen under **Settings → Trigger events** (`*/10 * * * *`).
3. Sjekk at `https://<adresse>/api/helse` svarer.

## Lokalt

Ingenting er endret lokalt. `docker compose up --build` virker som før.
