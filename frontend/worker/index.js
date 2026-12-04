// Cloudflare Worker: serverer den ferdige React-appen (dist) og sender alle kall til /api/... videre
// til Spring Boot-backenden på Render. Da bruker frontend de samme relative adressene som lokalt med nginx.
// BACKEND_URL står i wrangler.jsonc.

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (url.pathname.startsWith("/api/")) {
            const maal = new URL(url.pathname + url.search, env.BACKEND_URL);
            return fetch(new Request(maal, request));
        }
        return env.ASSETS.fetch(request);
    },

    // Kjøres hvert 10. minutt (se «triggers» i wrangler.jsonc). Render sin gratisplan sovner etter
    // 15 minutter uten trafikk, så pingen holder backenden våken mens sensor kan åpne siden.
    // Skru av etter vurderingen: se docs/hosting.md.
    async scheduled(event, env, ctx) {
        ctx.waitUntil(fetch(new URL("/api/helse", env.BACKEND_URL)));
    },
};
