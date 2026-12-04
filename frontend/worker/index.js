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
};
