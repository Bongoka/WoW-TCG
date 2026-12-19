#!/usr/bin/env node
// Sammelt die geteilten Decks von wow.tcgbrowser.com als Rohdaten (nur sammeln, nicht filtern/zusammenfassen:
// Größenfilter, Duplikate und Ähnlichkeitsgruppen macht ein eigenes Auswerte-Skript, damit Schwellen später frei bleiben).
// robots.txt sperrt nur /DB, /export, /tools/autodeck – die genutzten Endpunkte (server/deck.php, dl/cards.dat) sind frei.
//
//   node bin/tcgbscrape.js --cards              Karten-Datenbank laden (dl/cards.dat, LZW) -> cards.json (ID -> Name, Typ, Set …)
//   node bin/tcgbscrape.js --list               Liste aller geteilten Decks (IDs + Held, Klasse, Fraktion, Datum, Besitzer) -> list.json
//                                               Der Server gibt pro Anfrage höchstens 500 Decks: geteilt wird nach Klasse × Fraktion,
//                                               zu große Stücke zusätzlich nach Heldennamen (Suche). Dauer: wenige Minuten.
//   node bin/tcgbscrape.js --decks [--limit N]  Kartenlisten laden (1 Anfrage/s) -> decks.jsonl, anhängend und fortsetzbar.
//                                               Holt nur neue Decks und solche, die seit dem letzten Laden geändert wurden.
//                                               --until 2013 / --from 2014: nur Decks bis bzw. ab diesem Jahr (Datum aus der Liste)
//   node bin/tcgbscrape.js --status             Stand: Abdeckung, Deckgrößen (ohne Held), exakte Duplikate, häufigste Helden
//   --delay S   Sekunden zwischen Anfragen (Standard 1)    --dir D   Datenordner (Standard reports/tcgbrowser)
// Strg+C ist jederzeit sicher: jedes Deck wird sofort als eigene Zeile gespeichert.
'use strict';
const fs = require('fs'), path = require('path');
const ARGV = process.argv.slice(2);
const has = k => ARGV.includes(k);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i >= 0 && ARGV[i + 1] != null ? ARGV[i + 1] : d; };
const DIR = path.resolve(arg('--dir', path.join(__dirname, '..', 'reports', 'tcgbrowser')));
const DELAY = Math.max(0.3, parseFloat(arg('--delay', '1'))) * 1000;
const F = { cards: path.join(DIR, 'cards.json'), list: path.join(DIR, 'list.json'), decks: path.join(DIR, 'decks.jsonl') };
const BASE = 'https://wow.tcgbrowser.com/';
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (deck research script; private use, 1 req/s)',
    'Accept': 'application/json, text/javascript, */*; q=0.01',
    'X-Requested-With': 'XMLHttpRequest',
    'Referer': BASE,
};
const CLASSES = ['DeathKnight', 'Druid', 'Hunter', 'Mage', 'Monk', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior'];
const FACTIONS = ['Alliance', 'Horde', 'Both', 'Neutral'];
const CAP = 500; // höchstens so viele Decks liefert getDecksList pro Anfrage

const sleep = ms => new Promise(r => setTimeout(r, ms));
let stop = false, lastReq = 0;
process.on('SIGINT', () => { if (stop) process.exit(1); stop = true; console.log('\nStoppe nach der laufenden Anfrage …'); });

// Höflich: feste Pause zwischen allen Anfragen, bei 429/5xx immer längere Pausen, nach vielen Fehlern in Folge Abbruch.
async function get(url, asText) {
    for (let attempt = 0; ; attempt++) {
        const wait = lastReq + DELAY + Math.random() * 300 - Date.now();
        if (wait > 0) await sleep(wait);
        lastReq = Date.now();
        let res, body;
        try {
            res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60000) });
            body = await res.text();
        } catch (e) { res = { status: 0, statusText: e.message }; }
        if (res.status === 200) {
            if (asText) return body;
            try { return JSON.parse(body); } catch { return { _invalid: body.slice(0, 200) }; }
        }
        if (res.status === 404 || res.status === 403) return { _http: res.status };
        if (attempt >= 5) throw new Error(`${url}: ${res.status} ${res.statusText || ''} nach ${attempt + 1} Versuchen`);
        const ra = res.headers && parseInt(res.headers.get('retry-after'), 10);
        const pause = (ra > 0 ? ra : 10 * 2 ** attempt) * 1000;
        console.log(`  HTTP ${res.status} ${res.statusText || ''} – neuer Versuch in ${pause / 1000}s`);
        await sleep(pause);
    }
}
const deckUrl = (action, params) => BASE + 'server/deck.php?' + new URLSearchParams({ action, ...params });
const readJson = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
const writeJson = (f, o) => { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); };

// ---------------------------------------------------------------- Karten-Datenbank
// Wie im Browser (wow.js lzw_decompress): Datei = Kommaliste von LZW-Codes, Ergebnis = JSON {id: Karte}.
function lzw(codes) {
    const dict = []; for (let i = 0; i < 256; i++) dict[i] = String.fromCharCode(i);
    let next = 256, prev = String.fromCharCode(codes[0]); const out = [prev];
    for (let i = 1; i < codes.length; i++) {
        const c = codes[i], cur = dict[c] != null ? dict[c] : prev + prev[0];
        out.push(cur); dict[next++] = prev + cur[0]; prev = cur;
    }
    return out.join('');
}
async function loadCards() {
    console.log('Lade dl/cards.dat …');
    const raw = await get(BASE + 'dl/cards.dat', true);
    const all = JSON.parse(lzw(raw.split(',').map(Number)));
    const keep = ['name', 'type', 'faction', 'clasa', 'setname', 'setcode', 'block', 'no', 'rarity', 'cost', 'race', 'health', 'reprintedid'];
    const out = {};
    for (const [id, c] of Object.entries(all)) { const o = {}; for (const k of keep) if (c[k] != null && c[k] !== '') o[k] = c[k]; out[id] = o; }
    writeJson(F.cards, out);
    const heroes = Object.values(out).filter(c => c.type === 'Hero').length;
    console.log(`${Object.keys(out).length} Karten (${heroes} Helden) -> ${F.cards}`);
}

// ---------------------------------------------------------------- Liste der geteilten Decks
async function loadList() {
    const cards = readJson(F.cards, null);
    if (!cards) { console.log('Erst --cards laden (die Heldennamen werden zum Aufteilen gebraucht).'); return; }
    const list = readJson(F.list, { decks: {} });
    const decks = {}; let req = 0;
    const query = async filters => {
        const p = { owned: 'false' };
        for (const [k, v] of Object.entries(filters)) {
            if (k === 'search') p['filters[search]'] = v; else p[`filters[${k}][]`] = v;
        }
        req++;
        const d = await get(deckUrl('getDecksList', p));
        const got = Array.isArray(d.decks) ? d.decks : [];
        for (const x of got) decks[x.deckid] = {
            owner: x.owner, user: x.username, name: x.name, hero: x.hero, faction: x.faction,
            cls: x.clasa, cls2: x.clasa2 || undefined, date: x.date, upd: +x.updated || 0,
        };
        return { total: +d.info || got.length, n: got.length };
    };
    const all = await query({});
    console.log(`Server meldet ${all.total} geteilte Decks`);
    // Heldennamen je Klasse aus der Karten-DB (Suche trifft Held und Deckname, Treffer werden ohnehin vereinigt).
    const heroesOf = {};
    for (const c of Object.values(cards)) if (c.type === 'Hero') {
        const k = (c.clasa || '').replace(/\s/g, '');
        (heroesOf[k] = heroesOf[k] || new Set()).add(c.name);
    }
    const capped = [];
    for (const cls of CLASSES) for (const faction of FACTIONS) {
        if (stop) break;
        const r = await query({ cls, faction });
        let line = `${cls}/${faction}: ${r.total}`;
        if (r.total > r.n) {
            let n = 0;
            for (const hero of heroesOf[cls] || []) {
                if (stop) break;
                const h = await query({ cls, faction, search: hero }); n++;
                if (h.total > h.n) capped.push(`${cls}/${faction}/${hero}: ${h.total} (nur ${h.n})`);
            }
            line += ` -> nach ${n} Heldennamen geteilt`;
        }
        console.log(`${line}  | gesammelt ${Object.keys(decks).length}`);
    }
    // Decks ohne Klasse (kein Held / klassenloser Held) über die Suche nach klassenlosen Helden.
    for (const hero of heroesOf[''] || []) { if (stop) break; const h = await query({ search: hero }); if (h.total > h.n) capped.push(`${hero}: ${h.total} (nur ${h.n})`); }
    const n = Object.keys(decks).length;
    list.decks = { ...list.decks, ...decks }; list.serverTotal = all.total; list.time = new Date().toISOString();
    writeJson(F.list, list);
    console.log(`${n} von ${all.total} Decks gefunden (${(100 * n / all.total).toFixed(1)} %), ${req} Anfragen -> ${F.list}`);
    if (capped.length) console.log('Noch über 500 (unvollständig):\n  ' + capped.join('\n  '));
    if (stop) console.log('Abgebrochen – Liste ist unvollständig, einfach erneut starten.');
}

// ---------------------------------------------------------------- Kartenlisten
function readDecks() {
    const m = new Map();
    if (!fs.existsSync(F.decks)) return m;
    for (const line of fs.readFileSync(F.decks, 'utf8').split('\n')) {
        if (!line.trim()) continue;
        try { const o = JSON.parse(line); m.set(String(o.id), o); } catch { /* abgebrochene letzte Zeile */ }
    }
    return m;
}
async function loadDecks() {
    const list = readJson(F.list, null);
    if (!list) { console.log('Erst --list laden.'); return; }
    const have = readDecks();
    let todo = Object.entries(list.decks).filter(([id, m]) => { const h = have.get(id); return !h || (m.upd && h.upd !== m.upd); })
        .map(([id]) => id).sort((a, b) => b - a);
    // --until 2013 / --from 2014: nur Decks mit Datum (laut Liste) bis bzw. ab diesem Jahr
    const until = arg('--until'), from = arg('--from'), year = id => (list.decks[id].date || '').slice(0, 4);
    if (until) todo = todo.filter(id => year(id) && year(id) <= until);
    if (from) todo = todo.filter(id => year(id) >= from);
    const limit = parseInt(arg('--limit', '0'), 10); if (limit > 0) todo = todo.slice(0, limit);
    const eta = h => `${Math.floor(h / 3600)} h ${Math.round(h % 3600 / 60)} min`;
    console.log(`${todo.length} Decks zu laden (${have.size} schon da), Dauer etwa ${eta(todo.length * (DELAY / 1000 + 0.3))}`);
    const st = {}; const t0 = Date.now();
    for (let i = 0; i < todo.length && !stop; i++) {
        const id = todo[i], meta = list.decks[id];
        const d = await get(deckUrl('listDeck', { deckid: id }));
        const c = {};
        if (d && d.cards && typeof d.cards === 'object') for (const [cid, x] of Object.entries(d.cards)) {
            const dd = +x.d || 0, sd = +x.sd || 0; if (dd || sd) c[cid] = sd ? [dd, sd] : dd;
        }
        const rec = { id: +id, upd: meta.upd, t: Math.floor(Date.now() / 1000), info: d.info || null, user: d.user || null, c };
        if (d._http || d._invalid) rec.err = d._http || 'invalid';
        fs.appendFileSync(F.decks, JSON.stringify(rec) + '\n');
        const k = rec.err ? 'Fehler' : Object.keys(c).length ? 'ok' : 'leer'; st[k] = (st[k] || 0) + 1;
        if ((i + 1) % 50 === 0 || i + 1 === todo.length) {
            const rate = (i + 1) / ((Date.now() - t0) / 1000);
            console.log(`${i + 1}/${todo.length}  ${JSON.stringify(st)}  noch ${eta((todo.length - i - 1) / rate)}`);
        }
    }
    console.log(stop ? 'Unterbrochen – erneut starten setzt fort.' : 'Fertig.', JSON.stringify(st));
}

// ---------------------------------------------------------------- Stand
function status() {
    const cards = readJson(F.cards, {}), list = readJson(F.list, { decks: {} }), decks = readDecks();
    const nList = Object.keys(list.decks).length;
    console.log(`Karten-DB: ${Object.keys(cards).length} Karten | Liste: ${nList} von ${list.serverTotal || '?'} | geladen: ${decks.size}`);
    if (!decks.size) return;
    const size = { 'ohne Held': 0, '<60': 0, '60': 0, '61-80': 0, '>80': 0, 'Fehler/leer': 0 };
    const exact = new Map(), heroes = {};
    for (const d of decks.values()) {
        const ids = Object.keys(d.c || {});
        if (d.err || !ids.length) { size['Fehler/leer']++; continue; }
        const hero = ids.filter(id => cards[id] && cards[id].type === 'Hero' && (Array.isArray(d.c[id]) ? d.c[id][0] : d.c[id]) > 0);
        const n = ids.reduce((s, id) => s + (hero.includes(id) ? 0 : (Array.isArray(d.c[id]) ? d.c[id][0] : d.c[id])), 0);
        if (hero.length !== 1) { size['ohne Held']++; continue; }
        size[n < 60 ? '<60' : n === 60 ? '60' : n <= 80 ? '61-80' : '>80']++;
        if (n >= 60 && n <= 80) {
            const key = ids.filter(id => (Array.isArray(d.c[id]) ? d.c[id][0] : d.c[id]) > 0).sort().map(id => id + 'x' + (Array.isArray(d.c[id]) ? d.c[id][0] : d.c[id])).join(',');
            exact.set(key, (exact.get(key) || 0) + 1);
            const hn = cards[hero[0]].name; heroes[hn] = (heroes[hn] || 0) + 1;
        }
    }
    const valid = size['60'] + size['61-80'];
    console.log('Hauptdeck ohne Held:', JSON.stringify(size));
    console.log(`Gültige Decks (60–80 + 1 Held): ${valid}, davon verschieden: ${exact.size} (${valid - exact.size} exakte Duplikate)`);
    console.log('Häufigste Helden: ' + Object.entries(heroes).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([h, n]) => `${h} ${n}`).join(', '));
}

(async () => {
    fs.mkdirSync(DIR, { recursive: true });
    if (has('--cards')) await loadCards();
    if (has('--list')) await loadList();
    if (has('--decks')) await loadDecks();
    if (has('--status') || !['--cards', '--list', '--decks'].some(has)) status();
})().catch(e => { console.error('Fehler:', e.message); process.exit(1); });
