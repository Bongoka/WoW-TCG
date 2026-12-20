// Pages-Funktion /ping: das Spiel meldet Partiestarts und gespeicherte Decks (js/gamelog.js wowPing), weiter an ntfy.sh.
// Gelesen vom lokalen Monitor des Betreibers (nicht im Repo). Thema = Secret NTFY_TOPIC
// (npx wrangler pages secret put NTFY_TOPIC --project-name wowtcg). Keine IP/IDs/Namen, nur Inhalt + Land + Netz-Kürzel (_net.js).
import { netTag } from './_net.js';
export async function onRequestPost({ request, env }) {
    if (!env.NTFY_TOPIC) return new Response(null, { status: 204 });
    let d = {}; try { d = await request.json(); } catch (e) {}
    const cut = (v, n = 80) => String(v || '').replace(/[\r\n]/g, ' ').slice(0, n);
    const country = ((request.cf && request.cf.country) || '?') + ' · Netz ' + await netTag(request, env.NTFY_TOPIC);
    let title, body;
    if (d.kind === 'deck') {
        title = 'Deck gespeichert: ' + cut(d.hero);
        const cards = (Array.isArray(d.cards) ? d.cards : []).slice(0, 80).map(c => cut(c, 60));
        body = `${cut(d.name)} · ${d.count | 0} Karten · Land: ${country}\n` + cards.join('\n');
    } else {
        title = 'Partie: ' + cut(d.mode, 30);
        body = `${(Array.isArray(d.heroes) ? d.heroes : []).slice(0, 6).map(h => cut(h)).join(' vs ') || '?'}\nLand: ${country}${d.lang ? ' · ' + cut(d.lang, 5) : ''}`;
    }
    // JSON-Veröffentlichung (UTF-8 in Titel und Text sicher, Header dürfen nur Latin-1)
    let st = 0;
    try { st = (await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: env.NTFY_TOPIC, title, message: body.slice(0, 3900), tags: [d.kind === 'deck' ? 'card_index' : 'crossed_swords'] }) })).status; } catch (e) {}
    return new Response(null, { status: 204, headers: { 'X-N': String(st) } });
}
