// Pages-Funktion: /pdeck und /pdeck/… (Öffentliche Decks, js/pubdecks.js) gehen an das Durable Object "Decks" des Workers wowtcg-net (server/net)
export async function onRequest({ request, env }) {
    if (!env.DECKS) return new Response('{"err":"off"}', { status: 503, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    return env.DECKS.get(env.DECKS.idFromName('pub')).fetch(request);
}
