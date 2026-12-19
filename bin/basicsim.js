#!/usr/bin/env node
// Grundlagen-Simulation für den Deck-Coach: Wie viele Quests und welche Durchschnittskosten bringen die beste Siegrate?
// Spiegel-Partien: ein veränderter Ableger eines Decks spielt gegen die unveränderte Fassung desselben Decks. Je Paar zwei
// Partien mit gleichem Seed, der Ableger einmal auf Sitz 1, einmal auf Sitz 2. Gemessen: Siegrate des Ablegers (50 % = gleich gut).
//   node bin/basicsim.js --test quests|curve      Test 1 (Quest-Zahl 0 … 2·Q) bzw. Test 2 (Ø-Kosten der Nicht-Quests −1.5 … +1.5)
//   --pairs N        Paare je Deck und Stufe (Standard 10 = 20 Partien)
//   --minutes M      nach M Minuten keine neuen Partien mehr starten, Bisheriges auswerten (Standard 55)
//   --workers W      parallele Threads (Standard: Hälfte der Kerne); der Prozess läuft mit niedriger Priorität
//   --pair0 P        erste Paar-Nummer (Folgeläufe: andere Seeds, z. B. --pair0 10)
//   --decks "A|B"    nur diese Decks (Schlüssel wie Hunter-1 oder T12 für TOURNEY_DECKS[12])
//   --dry            nur die Varianten bauen und ausgeben (reports/sim/basics/<test>_variants.txt), nichts simulieren
//   --limit K        nur die ersten K Partien (Probelauf)
// Rohdaten: reports/sim/basics/<test>_<Datum>/run.json (Varianten mit Kurve, je Partie Sieger, Züge und Zugmetriken je Seite).
// Auswertung: node bin/basicsanalyse.js
// Lade-Logik (loadGame) kommt unverändert aus bin/metasim.js.
const PROC = process;
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const ROOT = path.join(__dirname, '..');
const ARGV = PROC.argv.slice(2);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i < 0 ? d : (ARGV[i + 1] !== undefined && !ARGV[i + 1].startsWith('--') ? ARGV[i + 1] : d); };
// loadGame(withFeatures) aus bin/metasim.js übernehmen (dort nichts ändern)
eval(fs.readFileSync(path.join(__dirname, 'metasim.js'), 'utf8').match(/function loadGame[\s\S]*?\n}\n/)[0]);

// ---------------------------------------------------------------- Worker: eine Partie je Auftrag, mit Zugmetriken
if (!isMainThread) {
    loadGame(false);
    SIM_LOG.on = false;
    let CUR = null, M = null;
    const origNew = newGameState, origApply = applyAction;
    const played = p => { let n = 0; for (const k in p.stats.played) n += p.stats.played[k]; return n; };
    const done = p => { let n = 0; for (const k in p.stats.completed) n += p.stats.completed[k]; return n; };
    globalThis.newGameState = function (...a) { const s = origNew.apply(this, a); CUR = s; return s; };
    // Zugbeginn: Handgröße und Zähler des Zugspielers merken
    SIM_LOG.turn = s => {
        if (s !== CUR || !M) return;
        const pid = s.activePlayer, p = getPlayer(s, pid);
        if (M.cur[s.turn] && M.cur[s.turn].pid === pid) return;   // Zug geht nach einer Antwort weiter: Zugbeginn nicht neu setzen
        M.cur[s.turn] = { pid, hs: p.hand.length, pl: played(p), qc: done(p) };
    };
    // Zugende (END_TURN des Zugspielers im echten Spiel, nicht in KI-Vorausschau-Kopien): ungenutzte Ressourcen, Karten im Zug
    globalThis.applyAction = function (s, action, ...rest) {
        if (s === CUR && M && action && action.type === 'END_TURN') {
            const st = M.cur[s.turn], pid = s.activePlayer, p = getPlayer(s, pid);
            if (st && st.pid === pid) M.turns[s.turn] = { pid, res: p.resources.length, free: p.resources.filter(r => !r.exhausted).length,
                hs: st.hs, he: p.hand.length, n: played(p) - st.pl, q: done(p) - st.qc, al: p.allies.length };
        }
        return origApply.call(this, s, action, ...rest);
    };
    parentPort.on('message', job => {
        const t0 = Date.now(); let r = null, crash = null;
        M = { cur: {}, turns: {} }; CUR = null; globalThis.G = null;
        Math.random = seededRandom(job.seed);
        try { r = simulateOneGame(job.a, job.b); } catch (e) { crash = String(e && e.stack || e).slice(0, 600); }
        // je Seite: eigene Züge, Ø Ressourcen, ungenutzte Ressourcen je Zug, Züge ohne Karte, Züge mit leerer Hand am Ende, Züge mit ≤1 Handkarte zu Beginn
        const side = {};
        for (const pid of [1, 2]) {
            const T = Object.values(M.turns).filter(t => t.pid === pid);
            const sum = f => T.reduce((a, t) => a + f(t), 0);
            side[pid] = { t: T.length, res: sum(t => t.res), free: sum(t => t.free), idle: sum(t => t.n === 0 ? 1 : 0), empty: sum(t => t.he === 0 ? 1 : 0),
                low: sum(t => t.hs <= 1 ? 1 : 0), cards: sum(t => t.n), quests: sum(t => t.q),
                // frühe Züge (eigene Züge 1–4): Karten gespielt, ungenutzte Ressourcen
                e4n: T.slice(0, 4).reduce((a, t) => a + t.n, 0), e4free: T.slice(0, 4).reduce((a, t) => a + t.free, 0),
                stuck: sum(t => t.free >= 2 && t.he >= 2 && t.n === 0 ? 1 : 0),   // Hand voll, Ressourcen frei, nichts gespielt (zu teuer/unspielbar)
                flood: sum(t => t.free >= 3 && t.he === 0 ? 1 : 0) };              // Ressourcen frei, nichts mehr auf der Hand
        }
        parentPort.postMessage({ i: job.i, ms: Date.now() - t0, crash, winner: r ? r.winner : 0, turns: r ? r.turns : 0, timeout: r ? r.timeout : true,
            hp: r ? [r.p1Hp, r.p2Hp] : null, side });
        M = null; CUR = null;
    });
    return;
}

// ---------------------------------------------------------------- Hauptprozess: Decks, Varianten, Läufe
try { os.setPriority(PROC.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
loadGame(true);
if (typeof TOURNEY_DECKS === 'undefined') vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', 'tourneydecks.js'), 'utf8').replace(/^const TOURNEY_DECKS/m, 'globalThis.TOURNEY_DECKS'));
const TEST = arg('--test', 'quests');
if (!['quests', 'curve'].includes(TEST)) { PROC.stderr.write('--test quests|curve\n'); PROC.exit(1); }

// Epoche: Cryptozoic ab Worldbreaker (Blöcke 5–7 und deren Raid-Beute), sonst Upper Deck. Fan-Sets (≥ 96) nie.
const CZE_SETS = new Set([30, 55, 56, 57, 58, 59, 60, 61, 94, 62, 95, 63]);
const setOf = c => c.set || 1;
const isFan = c => setOf(c) >= 96;
const epochOf = ids => ids.some(id => CZE_SETS.has(setOf(CARDS[id]))) ? 'CZE' : 'UDE';
const cost = c => Math.max(0, c.cost || 0);
const isQ = c => c.type === 'Quest';
const BUCKETS = ['0-1', '2', '3', '4', '5', '6+'];
const bucket = c => { const k = cost(c); return k <= 1 ? 0 : k >= 6 ? 5 : k - 1; };
const issue = id => typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[id];

// Turnierdecks (Auswahl: je Archetyp ein Deck, verschiedene Helden/Jahre, keine Doppelung mit Meta-Helden)
const TOURNEY_PICK = [8, 1, 2, 3, 9, 12, 13, 14, 15, 17, 21, 22, 24, 30, 35, 40, 42, 49, 50, 51, 52, 53];
const all = [];
for (const m of META_DECKS.filter(m => m.rank <= 2)) {
    const d = metaDeckBuild(m); if (!d) continue;
    // Kernkarten = die ersten m.core Zeilen der Liste
    const core = new Set(dbParseList(`Hero: ${m.hero}\n` + m.cards.split('\n').slice(0, m.core).join('\n'), null).cards);
    all.push({ key: m.key, src: 'meta', name: `${d.class}: ${m.name}`, hero: d.hero, cls: d.class, cards: d.cards, side: d.side, core });
}
for (const i of TOURNEY_PICK) {
    const t = TOURNEY_DECKS[i], r = dbParseList(t, null), h = CARDS[r.heroId]; if (!h) continue;
    const cnt = {}; r.cards.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
    all.push({ key: 'T' + i, src: 'tourney', name: `${h.class}: ${h.name} (${t.split('\n')[0].replace(/^#\S+\s+/, '').replace(/World Championship/, 'Worlds').slice(0, 40)})`, hero: h.id, cls: h.class,
        cards: r.cards, side: [], core: new Set(Object.keys(cnt).filter(k => cnt[k] >= 4).map(Number)), bad: r.report.some(x => x.bad) });
}
// nur vollständige, regelkonforme 60er-Decks ohne Fan-Karten und ohne ⚠-Karten
const decks = all.filter(d => d.cards.length === 60 && !d.bad && !d.cards.some(id => isFan(CARDS[id]) || issue(id)));
for (const d of decks) {
    d.epoch = epochOf(d.cards); const nq = d.cards.filter(id => !isQ(CARDS[id]));
    d.Q = 60 - nq.length; d.avg = nq.reduce((a, id) => a + cost(CARDS[id]), 0) / nq.length;
    d.arch = d.avg < 2.25 ? 'Aggro' : d.avg <= 2.85 ? 'Midrange' : 'Control';
    d.reps = new Set(d.cards.map(id => CARDS[id].reputation).filter(Boolean));
    d.spec = d.cards.map(id => cardTalentSpec(CARDS[id])).find(Boolean) || null;
    d.maxSet = Math.max(...d.cards.map(id => setOf(CARDS[id])));
}
const skipped = all.filter(d => !decks.includes(d)).map(d => `${d.key} (${d.cards.length} Karten${d.bad ? ', fehlende Karten' : ''})`);

// Kartenpool: Häufigkeit in Meta-/Turnierlisten (Hauptdeck + side) je Epoche und Klasse
const POOL = {};
const addPool = (ep, cls, ids, w) => { for (const id of new Set(ids)) { const c = CARDS[id]; if (!c || c.isToken || c.type === 'Hero' || isFan(c) || issue(id)) continue;
    for (const k of [ep + '|' + cls, ep + '|*']) (POOL[k] = POOL[k] || new Map()).set(id, (POOL[k].get(id) || 0) + w); } };
for (const m of META_DECKS) { const d = metaDeckBuild(m); if (!d) continue; const ep = epochOf(d.cards); addPool(ep, d.class, d.cards, 1); addPool(ep, d.class, d.side, 0.5); }
TOURNEY_DECKS.forEach(t => { const r = dbParseList(t, null), h = CARDS[r.heroId]; if (h && r.cards.length) addPool(epochOf(r.cards), h.class, r.cards, 1); });
const legalFor = (d, c) => { const h = CARDS[d.hero];
    if (!c || c.isToken || c.type === 'Hero' || isFan(c) || issue(c.id)) return false;
    if (c.type === 'Location' && !d.cards.includes(c.id)) return false;   // Orte (0 Kosten, Dungeon) nicht als Füllkarten
    if (!cardMatchesPlayer(c, h) || !talentReqOk(c, h)) return false;
    const sp = cardTalentSpec(c); if (sp && d.spec && sp !== d.spec) return false;
    if (c.reputation && !d.reps.has(c.reputation)) return false;   // CR 100.2d: nur eine Reputation je Deck
    if (setOf(c) > d.maxSet && !(CZE_SETS.has(setOf(c)) === CZE_SETS.has(d.maxSet))) return false;   // keine Karten aus einer späteren Epoche
    return true; };
// Pool-Kandidaten eines Decks: gleiche Klasse doppelt gewichtet, dann alle Decks der Epoche
function poolFor(d) {
    if (d._pool) return d._pool;
    const sc = new Map(), A = POOL[d.epoch + '|' + d.cls] || new Map(), B = POOL[d.epoch + '|*'] || new Map();
    for (const [id, w] of B) sc.set(id, w); for (const [id, w] of A) sc.set(id, (sc.get(id) || 0) + 2 * w);
    return d._pool = [...sc].filter(([id]) => legalFor(d, CARDS[id])).sort((a, b) => b[1] - a[1]).map(([id, w]) => ({ id, w }));
}

// ---------------------------------------------------------------- Varianten
const counts = ids => { const m = new Map(); ids.forEach(id => m.set(id, (m.get(id) || 0) + 1)); return m; };
const toList = m => { const a = []; for (const [id, n] of m) for (let i = 0; i < n; i++) a.push(id); return a; };
const maxCopies = (d, id) => CARDS[id].unlimited ? 99 : d.cards.includes(id) ? 4 : CARDS[id].unique ? 2 : 3;   // neu hinzugenommene Karten: höchstens 3 (Unique 2)
// Behalte-Wert einer Karte im Deck: Kernkarte vor Nicht-Kern, mehr Kopien vor wenigen
const keep = (d, m, id) => (d.core.has(id) ? 100 : 0) + 10 * (m.get(id) || 0) + Math.min(9, (poolFor(d).find(x => x.id === id) || { w: 0 }).w);
const curveOf = m => { const b = [0, 0, 0, 0, 0, 0]; let n = 0, s = 0, q = 0;
    for (const [id, k] of m) { const c = CARDS[id]; if (isQ(c)) { q += k; continue; } b[bucket(c)] += k; n += k; s += k * cost(c); }
    return { q, n, avg: n ? s / n : 0, b }; };
// eine Kopie einer Nicht-Quest dazunehmen, die in den Kostenbereich passt: zuerst eigene Karten (mehr Kopien), dann side, dann Pool
function addNonQuest(d, m, okCost, tag) {
    const own = [...m.keys()].filter(id => !isQ(CARDS[id]) && okCost(CARDS[id]) && m.get(id) < maxCopies(d, id)).sort((a, b) => keep(d, m, b) - keep(d, m, a));
    let id = own[0];
    if (!id) id = d.side.find(x => !isQ(CARDS[x]) && legalFor(d, CARDS[x]) && okCost(CARDS[x]) && (m.get(x) || 0) < maxCopies(d, x));
    if (!id) { const p = poolFor(d).find(x => !isQ(CARDS[x.id]) && okCost(CARDS[x.id]) && (m.get(x.id) || 0) < maxCopies(d, x.id)); id = p && p.id; }
    if (!id) return false;
    m.set(id, (m.get(id) || 0) + 1); if (!d.cards.includes(id)) tag.add(id); return true;
}
// Test 1: genau T Quests, Deck bleibt bei 60, Form der Kurve der Nicht-Quests bleibt erhalten
function questVariant(d, T) {
    const m = counts(d.cards), c0 = curveOf(m), added = new Set();
    const Nt = 60 - T, target = b => c0.b[b] * Nt / c0.n;
    let guard = 0;
    while (curveOf(m).q < T && guard++ < 200) {          // Quests dazu: eigene Quests auf 4, dann gängige Quests der Klasse/Epoche
        const own = [...m.keys()].filter(id => isQ(CARDS[id]) && m.get(id) < 4).sort((a, b) => m.get(b) - m.get(a) || keep(d, m, b) - keep(d, m, a));
        let id = own[0];
        if (!id) { const p = d.side.find(x => isQ(CARDS[x]) && legalFor(d, CARDS[x]) && (m.get(x) || 0) < 4) || (poolFor(d).find(x => isQ(CARDS[x.id]) && (m.get(x.id) || 0) < 4) || {}).id; id = p; }
        if (!id) return null;
        m.set(id, (m.get(id) || 0) + 1); if (!d.cards.includes(id)) added.add(id);
    }
    while (curveOf(m).q > T && guard++ < 400) {          // Quests weg: schwächste zuerst (wenige Kopien, keine Kernkarte)
        const id = [...m.keys()].filter(id => isQ(CARDS[id])).sort((a, b) => keep(d, m, a) - keep(d, m, b))[0];
        m.set(id, m.get(id) - 1); if (!m.get(id)) m.delete(id);
    }
    while (curveOf(m).n > Nt && guard++ < 600) {         // Nicht-Quests weg: aus der Kostenstufe mit dem größten Überhang, schwächste Karte
        const cv = curveOf(m); let bb = -1, best = -1e9;
        for (let b = 0; b < 6; b++) if (cv.b[b] > 0 && cv.b[b] - target(b) > best) { best = cv.b[b] - target(b); bb = b; }
        const id = [...m.keys()].filter(id => !isQ(CARDS[id]) && bucket(CARDS[id]) === bb).sort((a, b) => keep(d, m, a) - keep(d, m, b))[0];
        m.set(id, m.get(id) - 1); if (!m.get(id)) m.delete(id);
    }
    while (curveOf(m).n < Nt && guard++ < 800) {         // Nicht-Quests dazu: Kostenstufe mit der größten Lücke, sonst Nachbarstufen
        const cv = curveOf(m), order = [0, 1, 2, 3, 4, 5].sort((a, b) => (target(b) - cv.b[b]) - (target(a) - cv.b[a]));
        let ok = false;
        for (const b0 of order) { for (const dd of [0, -1, 1, -2, 2]) { const b = b0 + dd; if (b < 0 || b > 5) continue; if (addNonQuest(d, m, c => bucket(c) === b, added)) { ok = true; break; } } if (ok) break; }
        if (!ok) return null;
    }
    return { m, added };
}
// Test 2: Quest-Zahl bleibt, Ø-Kosten der Nicht-Quests auf Ziel A* durch Tausch günstig ↔ teuer
function curveVariant(d, delta) {
    const m = counts(d.cards), added = new Set(), goal = curveOf(m).avg + delta;
    for (let guard = 0; guard < 200; guard++) {
        const cv = curveOf(m), gap = goal - cv.avg;
        if (Math.abs(gap) < 0.04) break;
        const up = gap > 0, A = cv.avg;
        // weg: billigste (bzw. teuerste) Karte, dabei Nicht-Kern / wenige Kopien zuerst
        const out = [...m.keys()].filter(id => !isQ(CARDS[id])).sort((a, b) => (up ? cost(CARDS[a]) - cost(CARDS[b]) : cost(CARDS[b]) - cost(CARDS[a])) || keep(d, m, a) - keep(d, m, b))[0];
        const co = cost(CARDS[out]);
        // dazu: deutlich teurer (bzw. billiger) als der Schnitt, aber nicht weiter als nötig
        const ranges = up ? [[Math.max(co + 1, Math.ceil(A + 1)), Math.ceil(A + 3)], [co + 1, 99]] : [[Math.max(0, Math.floor(A - 3)), Math.min(co - 1, Math.floor(A - 1))], [0, co - 1]];
        m.set(out, m.get(out) - 1); if (!m.get(out)) m.delete(out);
        let ok = false;
        for (const [lo, hi] of ranges) if (lo <= hi && addNonQuest(d, m, c => cost(c) >= lo && cost(c) <= hi, added)) { ok = true; break; }
        if (!ok) { m.set(out, (m.get(out) || 0) + 1); break; }
        const after = curveOf(m).avg;
        if (Math.abs(goal - after) > Math.abs(gap)) { break; }   // Überschießen schlechter als vorher: hier aufhören
    }
    return { m, added };
}
const QSTEPS = [0, 0.25, 0.5, 0.75, 1.25, 1.5, 2], CSTEPS = [-1.5, -1, -0.5, 0.5, 1, 1.5];
const variants = [], vlog = [];
const listText = m => [...m].sort((a, b) => cost(CARDS[a[0]]) - cost(CARDS[b[0]]) || CARDS[a[0]].name.localeCompare(CARDS[b[0]].name)).map(([id, n]) => `${n} ${CARDS[id].name}`).join(', ');
const decksArg = arg('--decks', null), want = decksArg ? new Set(decksArg.split('|')) : null;
for (const d of decks) {
    if (want && !want.has(d.key)) continue;
    const c0 = curveOf(counts(d.cards));
    vlog.push(`\n=== ${d.key} ${d.name} [${d.epoch}, ${d.arch}] Q=${d.Q} Ø=${d.avg.toFixed(2)} Kurve ${c0.b.join('/')}`);
    const seen = new Set([d.Q]);
    const steps = TEST === 'quests' ? QSTEPS.map(f => ({ f, T: Math.round(f * Math.max(d.Q, 4)) })) : CSTEPS.map(f => ({ f }));
    for (const st of steps) {
        let v;
        if (TEST === 'quests') { if (seen.has(st.T) || st.T > 40) continue; seen.add(st.T); v = questVariant(d, st.T); }
        else { if (d.avg + st.f < 0.7) continue; v = curveVariant(d, st.f); }
        if (!v) { vlog.push(`  Stufe ${st.f}: nicht baubar`); continue; }
        const cv = curveOf(v.m), cards = toList(v.m);
        if (cards.length !== 60) { vlog.push(`  Stufe ${st.f}: ${cards.length} Karten – verworfen`); continue; }
        if (TEST === 'curve' && Math.abs(cv.avg - d.avg) < 0.2) { vlog.push(`  Stufe ${st.f}: nur Ø ${cv.avg.toFixed(2)} erreichbar – verworfen`); continue; }
        const diff = []; const m0 = counts(d.cards);
        for (const id of new Set([...m0.keys(), ...v.m.keys()])) { const k = (v.m.get(id) || 0) - (m0.get(id) || 0); if (k) diff.push(`${k > 0 ? '+' : ''}${k} ${CARDS[id].name}`); }
        variants.push({ deck: d.key, step: st.f, Q: cv.q, avg: +cv.avg.toFixed(3), b: cv.b, cards, added: [...v.added].map(id => CARDS[id].name) });
        vlog.push(`  Stufe ${st.f}: Q=${cv.q} Ø=${cv.avg.toFixed(2)} Kurve ${cv.b.join('/')}  Änderung: ${diff.join(', ')}`);
    }
}
const BASE = path.join(ROOT, 'reports', 'sim', 'basics'); fs.mkdirSync(BASE, { recursive: true });
fs.writeFileSync(path.join(BASE, `${TEST}_variants.txt`), `Varianten Test ${TEST} (${variants.length}), Decks ${decks.length}` + (skipped.length ? `\nausgelassen: ${skipped.join(', ')}` : '') + vlog.join('\n') + '\n');
if (ARGV.includes('--dry')) { PROC.stderr.write(`${decks.length} Decks, ${variants.length} Varianten → reports/sim/basics/${TEST}_variants.txt\n`); PROC.exit(0); }

// ---------------------------------------------------------------- Läufe
const stamp = (() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; })();
const OUT = path.join(BASE, `${TEST}_${stamp}`); fs.mkdirSync(OUT, { recursive: true });
const pairs = +arg('--pairs', 10), pair0 = +arg('--pair0', 0), seed0 = +arg('--seed', 7331);
const byKey = Object.fromEntries(decks.map(d => [d.key, d]));
// Reihenfolge: Paar außen, dann Varianten gemischt – ein vorzeitig beendeter Lauf bleibt ausgewogen
let rs = (seed0 + pair0) >>> 0; const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
const jobs = [];
for (let p = pair0; p < pair0 + pairs; p++) {
    const vi = variants.map((_, k) => k); for (let i = vi.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [vi[i], vi[j]] = [vi[j], vi[i]]; }
    for (const k of vi) { const v = variants[k], d = byKey[v.deck];
        // gleicher Seed für alle Stufen eines Decks und beide Sitze eines Paars (gemeinsame Zufallszahlen)
        const seed = (seed0 * 7919 + decks.indexOf(d) * 100003 + p * 131) >>> 0;
        jobs.push({ v: k, pair: p, seat: 1, seed }, { v: k, pair: p, seat: 2, seed }); }
}
const total = Math.min(jobs.length, +arg('--limit', jobs.length));
const W = Math.max(1, Math.min(+arg('--workers', Math.max(1, Math.floor(os.cpus().length / 2))), total));
const maxMs = +arg('--minutes', 55) * 60000;
const results = []; let next = 0, ndone = 0, stop = false; const t0 = Date.now();
PROC.on('SIGINT', () => { if (stop) PROC.exit(1); stop = true; PROC.stderr.write('\nAbbruch – laufende Partien werden fertig gespielt …\n'); });
PROC.stderr.write(`Grundlagen-Simulation ${TEST}: ${decks.length} Decks, ${variants.length} Varianten, ${total} Partien geplant, ${W} Threads, höchstens ${maxMs / 60000} min → ${path.relative(ROOT, OUT)}\n`);
const finish = () => {
    const secs = (Date.now() - t0) / 1000;
    fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify({ test: TEST, date: new Date().toISOString(), seed: seed0, pairs, pair0, secs, planned: total, played: results.length,
        decks: decks.map(d => ({ key: d.key, src: d.src, name: d.name, cls: d.cls, epoch: d.epoch, arch: d.arch, Q: d.Q, avg: +d.avg.toFixed(3), b: curveOf(counts(d.cards)).b })),
        variants: variants.map(v => ({ ...v, cards: undefined })), games: results }));
    const w = results.filter(x => x.winner === x.vseat).length;
    PROC.stderr.write(`\nFertig: ${results.length} Partien in ${(secs / 60).toFixed(1)} min (${results.filter(x => x.timeout).length} Zeitlimit, ${results.filter(x => x.crash).length} Abstürze), Ableger gewinnt ${(100 * w / Math.max(1, results.length)).toFixed(1)} %. Auswertung: node bin/basicsanalyse.js\n`);
    PROC.exit(0);
};
let alive = W;
for (let k = 0; k < W; k++) {
    const wk = new Worker(__filename);
    const feed = () => {
        if (stop || next >= total || Date.now() - t0 > maxMs) { wk.terminate(); if (--alive === 0) finish(); return; }
        const i = next++, j = jobs[i], v = variants[j.v], d = byKey[v.deck];
        const V = { id: 'basic_v', hero: d.hero, cards: v.cards }, O = { id: 'basic_o', hero: d.hero, cards: d.cards };
        wk.postMessage({ i, seed: j.seed, a: j.seat === 1 ? V : O, b: j.seat === 1 ? O : V });
    };
    wk.on('message', x => {
        const j = jobs[x.i], v = variants[j.v];
        // Ableger-Seite (vs) und Original-Seite (os) getrennt ablegen
        results.push({ v: j.v, deck: v.deck, step: v.step, pair: j.pair, vseat: j.seat, winner: x.winner, turns: x.turns, timeout: x.timeout, crash: x.crash, ms: x.ms,
            vs: x.side[j.seat], os: x.side[j.seat === 1 ? 2 : 1] });
        ndone++;
        if (ndone % 20 === 0) { const el = (Date.now() - t0) / 1000; fs.writeFileSync(path.join(OUT, 'progress.log'), `${ndone}/${total} nach ${(el / 60).toFixed(1)} min, ${(el / ndone * W).toFixed(1)} s je Partie und Thread\n`); }
        feed();
    });
    wk.on('error', e => { PROC.stderr.write(`\nWorker-Fehler: ${e.stack || e}\n`); if (--alive === 0) finish(); });
    feed();
}
