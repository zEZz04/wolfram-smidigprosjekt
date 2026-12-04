# Hosting: Boligvelgeren på nett, gratis

Siden ligger i to deler:

| Del | Hvor | Adresse |
|---|---|---|
| Frontend (React) | Cloudflare Pages | `https://<navn>.pages.dev` |
| Backend (Spring Boot) | Render, gratisplan | `https://<navn>.onrender.com` |

Kall til `/api/...` på Pages-adressen sendes videre til Render av `frontend/functions/api/[[sti]].js`.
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

## 2. Frontend på Cloudflare Pages

1. Logg inn på https://dash.cloudflare.com.
2. Velg **Workers & Pages → Create → Pages → Connect to Git**, og velg repoet.
3. Bygginnstillinger:
   - Framework preset: **Vite** (eller None)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `frontend`
4. Under **Environment variables** legger du til:
   - `BACKEND_URL` = adressen fra Render, for eksempel `https://wolfram-backend.onrender.com`
5. Trykk **Save and Deploy**.

## Lokalt

Ingenting er endret lokalt. `docker compose up --build` virker som før.
