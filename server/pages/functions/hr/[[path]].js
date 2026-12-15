// Pages-Funktion: High-Res-Zoom-Bilder aus dem R2-Bucket wowtcg-hr (Bindung HR, server/pages/wrangler.toml).
// /hr/<set> big/<Datei>.webp → R2-Schlüssel "<set> big/<Datei>.webp" (hochgeladen von bin/hrupload.js).
// Antworten kommen in den Edge-Cache (caches.default), die Browser cachen ein Jahr.
export async function onRequest({ request, env, waitUntil }) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('nur GET', { status: 405 });
    const url = new URL(request.url);
    let key; try { key = decodeURIComponent(url.pathname.replace(/^\/hr\//, '')); } catch (e) { return new Response('ungültig', { status: 400 }); }
    if (!/^[^/]+\/[^/]+\.webp$/.test(key)) return new Response('nicht gefunden', { status: 404 });   // "<set> big/…", "<set> small/…", "<set>/…"
    const cache = caches.default, hit = await cache.match(request);
    if (hit) return hit;
    const obj = await env.HR.get(key);
    if (!obj) return new Response('nicht gefunden', { status: 404, headers: { 'Cache-Control': 'public, max-age=3600' } });
    const res = new Response(obj.body, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000',
        'ETag': obj.httpEtag, 'Access-Control-Allow-Origin': '*' } });
    if (request.method === 'GET') waitUntil(cache.put(request, res.clone()));
    return res;
}
