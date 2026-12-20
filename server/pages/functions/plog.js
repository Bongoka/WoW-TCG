// Pages-Funktion /plog: Partie-Logs der Spieler (js/gamelog.js dlUpload, Option „Partie-Logs senden“).
// POST /plog?id=…&mode=…  gzip-Text → R2 (Bindung HR) unter "logs/<Datum>/<id>.txt.gz", Hinweis an ntfy (Monitor lädt es).
// GET  /plog?k=<NTFY_TOPIC>&key=logs/…  liefert das Log an den lokalen Monitor. Keine IP/Namen.
import { netTag } from './_net.js';
export async function onRequest({ request, env }) {
    const url = new URL(request.url), p = url.searchParams;
    if (!env.NTFY_TOPIC || !env.HR) return new Response(null, { status: 204 });
    if (request.method === 'GET') {
        const key = p.get('key') || '';
        if (p.get('k') !== env.NTFY_TOPIC || !/^logs\/\d{4}-\d{2}-\d{2}\/[a-z0-9]{4,24}\.txt\.gz$/.test(key)) return new Response('nein', { status: 403 });
        const obj = await env.HR.get(key);
        return obj ? new Response(obj.body, { headers: { 'Content-Type': 'application/gzip' } }) : new Response('weg', { status: 404 });
    }
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    const id = p.get('id') || '';
    if (!/^[a-z0-9]{4,24}$/.test(id)) return new Response(null, { status: 400 });
    const buf = await request.arrayBuffer();
    if (buf.byteLength < 20 || buf.byteLength > 4e6) return new Response(null, { status: 413 });
    const key = `logs/${new Date().toISOString().slice(0, 10)}/${id}.txt.gz`;
    await env.HR.put(key, buf, { httpMetadata: { contentType: 'application/gzip' } });
    const cut = v => String(v || '').replace(/[\r\n]/g, ' ').slice(0, 30);
    const bug = p.get('bug') === '1', title = bug ? 'BUG gemeldet: ' + cut(p.get('mode')) : 'Log: ' + cut(p.get('mode'));
    const message = `${p.get('end') === '1' ? 'beendet' : 'abgebrochen'} · Zug ${parseInt(p.get('turn')) || 0} · ${Math.round(buf.byteLength / 1024)} KB · Land: ${(request.cf && request.cf.country) || '?'} · Netz ${await netTag(request, env.NTFY_TOPIC)}\nLOG ${key}`;
    try { await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: env.NTFY_TOPIC, title, message, tags: [bug ? 'beetle' : 'scroll'] }) }); } catch (e) {}
    return new Response(null, { status: 204 });
}
