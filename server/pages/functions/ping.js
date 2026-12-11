// Pages-Funktion /ping: das Spiel meldet Partiestarts und gespeicherte Decks (js/gamelog.js wowPing), weiter an ntfy.sh.
// Gelesen vom lokalen Monitor des Betreibers (nicht im Repo). Thema = Secret NTFY_TOPIC
// (npx wrangler pages secret put NTFY_TOPIC --project-name wowtcg). Keine IP/IDs/Namen, nur Inhalt + Land.
export async function onRequestPost({ request, env }) {
    if (!env.NTFY_TOPIC) return new Response(null, { status: 204 });
    let d = {}; try { d = await request.json(); } catch (e) {}
    const cut = (v, n = 80) => String(v || '').replace(/[\r\n]/g, ' ').slice(0, n);
    const country = (request.cf && request.cf.country) || '?';
    let title, body;
    if (d.kind === 'deck') {
        title = 'Deck gespeichert: ' + cut(d.hero);
        const cards = (Array.isArray(d.cards) ? d.cards : []).slice(0, 80).map(c => cut(c, 60));
        body = `${cut(d.name)} · ${d.count | 0} Karten · Land: ${country}\n` + cards.join('\n');
    } else {
        title = 'Partie: ' + cut(d.mode, 30);
        body = `${(Array.isArray(d.heroes) ? d.heroes : []).slice(0, 6).map(h => cut(h)).join(' vs ') || '?'}\nLand: ${country}${d.lang ? ' · ' + cut(d.lang, 5) : ''}`;
    }
    await fetch('https://ntfy.sh/' + encodeURIComponent(env.NTFY_TOPIC), {
        method: 'POST', body: body.slice(0, 3900), headers: { Title: title, Tags: d.kind === 'deck' ? 'card_index' : 'crossed_swords' } }).catch(() => {});
    return new Response(null, { status: 204 });
}
