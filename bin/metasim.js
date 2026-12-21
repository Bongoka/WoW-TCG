#!/usr/bin/env node
// Meta-Deck-Simulation in Node mit Detail-Log je Partie: alle Meta-Decks (js/metadecks.js, META_DECKS) gegeneinander,
// jede Paarung in beiden Reihenfolgen (wie „Meta-Deck-Simulation“ im Testmenü, dieselbe Schleife simulateOneGame).
//   node bin/metasim.js                   1 Spiel je Paarung (100 Decks = 10 000 Spiele)
//   --games N        Spiele je Paarung (Standard 1)
//   --workers W      parallele Threads (Standard: Hälfte der Kerne); der Prozess läuft mit niedriger Priorität
//   --limit K        nur die ersten K Spiele (Probelauf)
//   --seed S         Zufall festlegen (Spiel i bekommt Seed S + i)
//   --out <ordner>   Logs dorthin (Standard reports/logs/meta/<Datum>/)
//   --search         starke KI wie im Browser (searchBestAction, Stufe normal) statt der schnellen Simulations-KI; Zeitgrenze 15 min je Partie
//   --cards "A|B"    nur Decks mit einer dieser Karten, je Deck --per N Spiele (Standard 8) gegen zufällige andere Meta-Decks (Kartentest)
//   --decks "A|B"    Testdecks: Meta-Schlüssel (Hunter-6), Meta-Name (Kalecgos, Hunter: Kalecgos) oder eigenes Deck aus bin/decks-sync.json
//                    (Holy Combo 3); je Deck --per N Spiele (Standard 8) gegen zufällige Meta-Decks (--vs "X|Y": nur diese Gegner, self = Spiegel)
//   --ab paired      A/B alte gegen neue CPU: jede Partie zweimal mit gleichem Seed und Gegner – Testdeck einmal mit neuer, einmal mit alter
//                    CPU (AI_LEGACY-Merkmale --feat, Standard combo; Gegner immer neue CPU); Sitze wechseln je Paar ab
//   --ab mirror      Testdeck gegen sich selbst, neue gegen alte CPU in derselben Partie (wie bin/aicompare.js), Sitze wechseln ab
// Ergebnisse: reports/sim/<Datum>_Meta-Deck-Simulation-….json (wie die Browser-Simulation), reports/sim/metastats.json
// (Rangliste der Meta-Decks, im Spiel unter „Deck-Rangliste ansehen“ → Meta-Decks) und <ordner>/run.json (je Partie:
// Ergebnis, gespielte Karten, CPU-Bewertung je Zug – Grundlage für bin/metaanalyse.js). Abbruch mit Strg+C wertet das Bisherige aus.
const PROC = process;   // engine.js definiert eine globale Funktion process()
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const ROOT = path.join(__dirname, '..');
const ARGV = PROC.argv.slice(2);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i < 0 ? d : (ARGV[i + 1] && !ARGV[i + 1].startsWith('--') ? ARGV[i + 1] : d); };

function loadGame(withFeatures) {
    const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
    const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    if (typeof globalThis.performance === 'undefined') globalThis.performance = require('perf_hooks').performance;
    for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
    if (!withFeatures) return;
    // Deck-Aufbau wie im Spiel (features.js metaDeckBuild/dbParseList) – die Datei braucht das DOM, darum nur diese Definitionen
    const F = fs.readFileSync(path.join(ROOT, 'js', 'features.js'), 'utf8');
    const grab = name => {
        const i = F.search(new RegExp('^(function|const|let) ' + name + '\\b', 'm')); if (i < 0) throw new Error('features.js: ' + name + ' fehlt');
        const nl = F.indexOf('\n', i), line = F.slice(i, nl);
        if (!/\{\s*$/.test(line) || /^const/.test(line) && !/=>\s*\{\s*$/.test(line) && /;\s*$/.test(line)) return line;
        return F.slice(i, F.indexOf('\n}', i) + 2);
    };
    const code = ['DB_SET_CODES', 'dbLegal', 'DB_NAME_IDX', 'DB_NORM_PLAIN', 'dbNameOk', 'dbNameIndex', 'dbParseList', 'metaDeckBuild', 'getDeckFaction', 'getDeckClass'].map(grab).join('\n').replace(/^(const|let) /gm, 'var ');
    vm.runInThisContext('var currentDeckBuilder = null; var dbHero = () => null; var dbDeckSpec = () => null;\n' + code
        + '\nglobalThis.metaDeckBuild = metaDeckBuild; globalThis.getDeckFaction = getDeckFaction; globalThis.getDeckClass = getDeckClass;', { filename: 'features-extract.js' });
}

// ---------------------------------------------------------------- Worker: eine Partie je Auftrag
if (!isMainThread) {
    loadGame(false);
    const r2 = v => Math.round(v * 100) / 100;
    let ev = null;
    SIM_LOG.on = true;
    if (workerData.search) { SIM_LOG.pick = (s, pid) => searchBestAction(s, pid, 'normal'); SIM_LOG.maxMs = 15 * 60000; }
    SIM_LOG.turn = s => { if (ev) try { ev.push([s.turn, s.activePlayer, r2(evaluateState(s, 1)), r2(evaluateState(s, 2))]); } catch (e) {} };
    parentPort.on('message', job => {
        const t0 = Date.now(); let r = null, crash = null;
        ev = []; DLOG.cur = null; globalThis.G = null;
        Math.random = seededRandom(job.seed);
        // A/B: alte CPU je Sitz (AI_LEGACY, engine.js) nur für diese Partie
        AI_LEGACY[1] = (job.legacy && job.legacy[1]) || false; AI_LEGACY[2] = (job.legacy && job.legacy[2]) || false;
        try { r = simulateOneGame(job.a, job.b); } catch (e) { crash = String(e && e.stack || e); try { dlog(DLOG.cur && { real: true, logId: DLOG.cur.id, turn: 0 } || {}, 'err', 'SIM CRASH: ' + crash); } catch (x) {} }
        AI_LEGACY[1] = AI_LEGACY[2] = false;
        const g = DLOG.cur;
        if (g) try { fs.writeFileSync(path.join(workerData.out, job.file), dlogText(g, { full: true })); } catch (e) { crash = crash || 'log write: ' + e.message; }
        const st = pid => r && r.stats[pid] || {};
        parentPort.postMessage({ i: job.i, ms: Date.now() - t0, crash, rows: g ? g.rows.length : 0, dropped: g ? g.dropped : 0,
            winner: r ? r.winner : 0, turns: r ? r.turns : 0, timeout: r ? r.timeout : true, hp: r ? [r.p1Hp, r.p2Hp] : null,
            early: { 1: st(1).early || {}, 2: st(2).early || {} }, played: { 1: st(1).played || {}, 2: st(2).played || {} },
            completed: { 1: st(1).completed || {}, 2: st(2).completed || {} }, ev });
        DLOG.cur = null; ev = null;
    });
    return;
}

// ---------------------------------------------------------------- Hauptprozess
try { os.setPriority(PROC.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
loadGame(true);
const stamp = (() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; })();
const OUT = path.resolve(arg('--out', path.join(ROOT, 'reports', 'logs', 'meta', stamp)));
fs.mkdirSync(OUT, { recursive: true });
const decks = META_DECKS.map(m => { const d = metaDeckBuild(m); return d && { ...d, key: m.key, name: `${d.class}: ${d.name}` }; }).filter(d => d && d.cards.length >= 60);
const per = +arg('--games', 1), seed0 = +arg('--seed', Date.now() % 1e6);
// Paarungen in Runden (jede einmal je Runde), innerhalb einer Runde gemischt: ein abgebrochener Lauf bleibt ausgewogen
let rs = seed0 >>> 0; const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
const jobs = [], cardsArg = arg('--cards', null), decksArg = arg('--decks', null), AB = arg('--ab', null);
// Deck nach Meta-Schlüssel, Meta-Name ("Kalecgos" oder "Hunter: Kalecgos") oder eigenem Decknamen (bin/decks-sync.json)
let SYNC = null;
function findDeck(q) {
    const lq = q.trim().toLowerCase();
    const m = decks.find(d => d.key.toLowerCase() === lq) || decks.find(d => d.name.toLowerCase() === lq) || decks.find(d => d.name.toLowerCase().split(': ')[1] === lq);
    if (m) return m;
    if (!SYNC) try { SYNC = JSON.parse(fs.readFileSync(path.join(ROOT, 'bin', 'decks-sync.json'), 'utf8')).decks || []; } catch (e) { SYNC = []; }
    const u = SYNC.find(d => (d.name || '').trim().toLowerCase() === lq);
    if (!u || !CARDS[u.hero]) return null;
    const h = CARDS[u.hero];
    return { id: u.id, hero: u.hero, cards: u.cards.slice(), key: 'U-' + u.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''), name: `${u.class || h.class || 'Neutral'}: ${u.name}`, class: u.class || h.class, faction: u.faction || h.faction };
}
if (decksArg) {                                                                     // Testdecks (auch eigene) gegen zufällige Meta-Decks, optional A/B alt gegen neu
    const test = decksArg.split('|').map(q => { const d = findDeck(q); if (!d) { PROC.stderr.write(`Deck nicht gefunden: ${q}\n`); PROC.exit(1); } return d; });
    const vsArg = arg('--vs', null), nPer = +arg('--per', 8), feat = arg('--feat', 'combo');
    const vs = vsArg && vsArg !== 'self' ? vsArg.split('|').map(q => { const d = findDeck(q); if (!d) { PROC.stderr.write(`Gegner nicht gefunden: ${q}\n`); PROC.exit(1); } return d; }) : decks;
    const old = feat === 'all' ? true : Object.fromEntries(feat.split(',').map(f => [f, true]));
    for (const d of test) { if (!decks.includes(d)) decks.push(d); }
    let pairId = 0;
    for (let i = 0; i < nPer; i++) for (const d of test) {
        let o = d;
        if (AB !== 'mirror' && vsArg !== 'self') do o = vs[Math.floor(rnd() * vs.length)]; while (o === d && vs.length > 1);
        const tSeat = i % 2 ? 2 : 1, pair = t => (tSeat === 1 ? [d, o] : [o, d]).concat([t]);
        if (AB === 'paired') { pairId++; const k = jobs.length; jobs.push([...pair({ test: tSeat, variant: 'new', pairId, seedOff: k, legacy: {} })], [...pair({ test: tSeat, variant: 'old', pairId, seedOff: k, legacy: { [tSeat]: old } })]); }
        else if (AB === 'mirror') jobs.push([d, d, { test: tSeat, variant: 'mirror', legacy: { [tSeat === 1 ? 2 : 1]: old } }]);   // Testsitz = neue CPU, der andere alt
        else jobs.push(pair({ test: tSeat, variant: 'new', legacy: {} }));
    }
} else if (cardsArg) {                                                                     // Kartentest: Decks mit diesen Karten gegen zufällige Gegner
    const want = new Set(cardsArg.split('|').map(x => x.trim())), nPer = +arg('--per', 8);
    const has = d => d.cards.some(id => want.has((CARDS[id] || {}).name));
    for (const d of decks.filter(has)) for (let i = 0; i < nPer; i++) { let o; do o = decks[Math.floor(rnd() * decks.length)]; while (o === d); jobs.push(i % 2 ? [o, d] : [d, o]); }
} else for (let r = 0; r < per; r++) {
    const round = []; for (const a of decks) for (const b of decks) round.push([a, b]);
    for (let i = round.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [round[i], round[j]] = [round[j], round[i]]; }
    jobs.push(...round);
}
const total = Math.min(jobs.length, +arg('--limit', jobs.length));
const W = Math.max(1, Math.min(+arg('--workers', Math.max(1, Math.floor(os.cpus().length / 2))), total));
const strip = d => ({ id: d.id, hero: d.hero, cards: d.cards });
const results = new Array(total).fill(null);
let next = 0, done = 0, stop = false; const t0 = Date.now();
PROC.on('SIGINT', () => { if (stop) PROC.exit(1); stop = true; PROC.stderr.write('\nAbbruch – laufende Partien werden fertig gespielt, dann wird ausgewertet …\n'); });
fs.writeFileSync(path.join(OUT, 'decks.json'), JSON.stringify(decks.map(d => ({ key: d.key, id: d.id, name: d.name, hero: d.hero, cls: d.class, faction: d.faction, cards: d.cards })), null, 0));
PROC.stderr.write(`Meta-Deck-Simulation: ${decks.length} Decks, ${total} Spiele, ${W} Threads, Logs: ${path.relative(ROOT, OUT)}\n`);

const finish = () => {
    const res = results.filter(Boolean), secs = (Date.now() - t0) / 1000;
    // Zusammenfassung wie runSimulation (features.js)
    const bump = (o, k, won) => { const e = o[k] || (o[k] = { games: 0, wins: 0 }); e.games++; if (won) e.wins++; };
    const deckStats = {}, factionStats = {}, classStats = {}, cardStats = {}, pairs = {};
    let first = 0, timeouts = 0;
    for (const x of res) {
        const [a, b] = [jobs[x.i][0], jobs[x.i][1]];
        if (x.winner === 1) first++; if (x.timeout) timeouts++;
        bump(deckStats, a.name, x.winner === 1); bump(deckStats, b.name, x.winner === 2);
        bump(factionStats, getDeckFaction(a), x.winner === 1); bump(factionStats, getDeckFaction(b), x.winner === 2);
        bump(classStats, getDeckClass(a), x.winner === 1); bump(classStats, getDeckClass(b), x.winner === 2);
        const rr = { winner: x.winner, stats: { 1: { early: x.early[1] }, 2: { early: x.early[2] } } };
        recordCardStats(cardStats, a, 1, rr); recordCardStats(cardStats, b, 2, rr);
        // Rangliste wie drPairAdd: Schlüssel M:<key>, Paar aus Sicht des kleineren Schlüssels, Spiegel zählt fest 50 %
        const ka = 'M:' + a.key, kb = 'M:' + b.key;
        if (ka !== kb) { const pk = ka < kb ? ka + '|' + kb : kb + '|' + ka, p = pairs[pk] || (pairs[pk] = { g: 0, w: 0 }); p.g++; if ((x.winner === 1) === (ka < kb)) p.w++; }
    }
    const sorted = o => Object.entries(o).sort((a, b) => b[1].wins / b[1].games - a[1].wins / a[1].games);
    const tab = o => sorted(o).map(([k, v]) => ({ name: k, games: v.games, wins: v.wins, wr: +(v.wins / v.games).toFixed(4) }));
    const A = analyzeCardStats(cardStats, Math.max(6, Math.floor(res.length / 150)));
    const title = `Meta-Deck-Simulation (${decks.length} Decks)`, stopped = res.length < total ? `abgebrochen nach ${res.length} von ${total}` : null;
    const simDir = ARGV.includes('--limit') || ARGV.includes('--cards') || ARGV.includes('--decks') ? OUT : path.join(ROOT, 'reports', 'sim'); fs.mkdirSync(simDir, { recursive: true });   // Probelauf (--limit): nicht in die Ranglisten
    fs.writeFileSync(path.join(simDir, `${stamp}_${title.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}.json`), JSON.stringify({
        title, date: new Date().toISOString(), source: 'bin/metasim.js', logs: path.relative(ROOT, OUT).replace(/\\/g, '/'), games: res.length, planned: total, gamesPerMatchup: per, stopped, timeouts, secs: +secs.toFixed(1),
        firstPlayer: { wins: first, wr: +(first / Math.max(1, res.length)).toFixed(4) },
        decks: tab(deckStats), factions: tab(factionStats), classes: tab(classStats), cards: { byCost: A.byCost, quests: A.quests } }, null, 1));
    // Rangliste (Format wie deckstats.json; wr = Mittel der Winrates gegen jedes Deck, Spiegel 50 %)
    const out = {}, keys = decks.map(d => 'M:' + d.key), get = (a, b) => { const p = pairs[a < b ? a + '|' + b : b + '|' + a]; return p && (a < b ? p : { g: p.g, w: p.g - p.w }); };
    for (const d of decks) {
        const k = 'M:' + d.key; let s = 0, n = 0, g = 0, w = 0;
        for (const o of keys) { if (o === k) continue; const p = get(k, o); if (!p || !p.g) continue; s += p.w / p.g; n++; g += p.g; w += p.w; }
        if (n) out[k] = { name: d.name, g, w, wr: +((s + .5) / (n + 1)).toFixed(5), n: n + 1 };
    }
    if (!stopped || res.length >= total / 2) fs.writeFileSync(path.join(simDir, 'metastats.json'), JSON.stringify({ v: 1, field: keys.length, updated: new Date().toISOString(), source: title + (stopped ? ' – ' + stopped : ''), games: res.length, decks: out, pairs }, null, 1));
    // Rohdaten je Partie für die Auswertung (bin/metaanalyse.js)
    fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify({ title, seed: seed0, per, secs, stopped, games: res.map(x => ({ ...x, a: jobs[x.i][0].key, b: jobs[x.i][1].key, file: fileOf(x.i), ...(jobs[x.i][2] ? { test: jobs[x.i][2].test, variant: jobs[x.i][2].variant, pairId: jobs[x.i][2].pairId } : {}) })) }));
    if (decksArg) abSummary(res);
    PROC.stderr.write(`\nFertig: ${res.length} Spiele in ${(secs / 60).toFixed(1)} min (${timeouts} Zeitlimit, ${res.filter(x => x.crash).length} Abstürze). Startspieler gewinnt ${(100 * first / Math.max(1, res.length)).toFixed(1)} %.\n`);
    PROC.exit(0);
};
const fileOf = i => `${String(i).padStart(5, '0')}_${jobs[i][0].key}_vs_${jobs[i][1].key}${jobs[i][2] && jobs[i][2].variant !== 'new' ? '_' + jobs[i][2].variant : ''}.txt`.replace(/[^A-Za-z0-9_.-]/g, '-');
// Testdecks (--decks): Winrate je Deck, bei A/B neue gegen alte CPU (paired: gleiche Partie zweimal; mirror: neue CPU im Testsitz gegen alte)
function abSummary(res) {
    const by = {}, ci = (w, n) => n ? `${(100 * w / n).toFixed(1)} % ± ${(196 * Math.sqrt(Math.max(w / n * (1 - w / n), 0.25 / n) / n)).toFixed(1)}` : '–';
    for (const x of res) {
        const j = jobs[x.i], m = j[2]; if (!m) continue;
        const d = j[m.test - 1], e = by[d.name] || (by[d.name] = { new: [0, 0], old: [0, 0], mirror: [0, 0], pairs: {} });
        const won = x.winner === m.test ? 1 : 0;
        e[m.variant][0] += won; e[m.variant][1]++;
        if (m.pairId) (e.pairs[m.pairId] = e.pairs[m.pairId] || {})[m.variant] = won;
    }
    const L = [], tot = { new: [0, 0], old: [0, 0], mirror: [0, 0], better: 0, worse: 0 };
    for (const [name, e] of Object.entries(by)) {
        let better = 0, worse = 0; for (const p of Object.values(e.pairs)) if (p.new !== undefined && p.old !== undefined) { if (p.new > p.old) better++; else if (p.new < p.old) worse++; }
        for (const k of ['new', 'old', 'mirror']) { tot[k][0] += e[k][0]; tot[k][1] += e[k][1]; } tot.better += better; tot.worse += worse;
        if (AB === 'mirror') L.push(`${name}: neue CPU gewinnt ${e.mirror[0]}/${e.mirror[1]} (${ci(e.mirror[0], e.mirror[1])}) gegen die alte`);
        else if (AB === 'paired') L.push(`${name}: neu ${e.new[0]}/${e.new[1]} (${ci(e.new[0], e.new[1])}), alt ${e.old[0]}/${e.old[1]} (${ci(e.old[0], e.old[1])}); Paare neu besser ${better}, schlechter ${worse}`);
        else L.push(`${name}: ${e.new[0]}/${e.new[1]} (${ci(e.new[0], e.new[1])})`);
    }
    if (Object.keys(by).length > 1) {
        if (AB === 'mirror') L.push(`Gesamt: neue CPU gewinnt ${tot.mirror[0]}/${tot.mirror[1]} (${ci(tot.mirror[0], tot.mirror[1])})`);
        else if (AB === 'paired') L.push(`Gesamt: neu ${tot.new[0]}/${tot.new[1]} (${ci(tot.new[0], tot.new[1])}), alt ${tot.old[0]}/${tot.old[1]} (${ci(tot.old[0], tot.old[1])}); Paare neu besser ${tot.better}, schlechter ${tot.worse}`);
    }
    fs.writeFileSync(path.join(OUT, 'ab.txt'), L.join('\n') + '\n');
    PROC.stderr.write('\n' + L.join('\n') + '\n');
}
let alive = W;
for (let w = 0; w < W; w++) {
    const wk = new Worker(__filename, { workerData: { out: OUT, search: ARGV.includes('--search') } });
    const feed = () => {
        if (stop || next >= total) { wk.terminate(); if (--alive === 0) finish(); return; }
        const i = next++, m = jobs[i][2] || {}; wk.postMessage({ i, seed: seed0 + (m.seedOff !== undefined ? m.seedOff : i), a: strip(jobs[i][0]), b: strip(jobs[i][1]), file: fileOf(i), legacy: m.legacy || null });
    };
    wk.on('message', x => {
        results[x.i] = x; done++;
        if (done % 10 === 0 || done === total) {
            const el = (Date.now() - t0) / 1000, eta = el / done * (total - done);
            PROC.stderr.write(`\r${done}/${total}  ${(el / 60).toFixed(1)} min, noch ~${(eta / 60).toFixed(0)} min   `);
            fs.writeFileSync(path.join(OUT, 'progress.log'), `${done}/${total} nach ${(el / 60).toFixed(1)} min, noch ~${(eta / 60).toFixed(0)} min\n`);
        }
        feed();
    });
    wk.on('error', e => { PROC.stderr.write(`\nWorker-Fehler: ${e.stack || e}\n`); if (--alive === 0) finish(); });
    feed();
}
