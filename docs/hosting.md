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

## Lokalt

Ingenting er endret lokalt. `docker compose up --build` virker som før.
