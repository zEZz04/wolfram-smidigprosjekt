// Cloudflare Pages Function: sender alle kall til /api/... videre til Spring Boot-backenden.
// Da kan frontend bruke de samme relative adressene som lokalt med nginx, og vi slipper CORS.
// BACKEND_URL settes i Cloudflare Pages under Settings → Variables, for eksempel
// https://wolfram-backend.onrender.com (uten skråstrek til slutt).

export async function onRequest({ request, env }) {
    if (!env.BACKEND_URL) {
        return new Response("BACKEND_URL er ikke satt i Cloudflare Pages.", { status: 500 });
    }
    const url = new URL(request.url);
    const maal = new URL(url.pathname + url.search, env.BACKEND_URL);
    return fetch(new Request(maal, request));
}
