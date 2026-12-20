#!/usr/bin/env node
// Zufallsdecks aus einem Set oder einem ganzen Block (Standard: Mists = 98) und CPU-gegen-CPU-Partien mit Detail-Log.
// Jede Karte (außer Helden/Master-Held, die als Deckheld fungieren) kommt in mindestens einem Deck vor;
// alle Helden werden als Deckheld verwendet. Regeln: max. 4 Kopien, Standardgröße 60, Fraktions-/Talentbindung
// (Pandaren wählen eine Fraktion, Monster-Helden nur neutrale Karten usw. über legalCardsFor/cardMatchesPlayer).
//   node bin/setlogs.js --games 120 --seed 123 --out reports/logs/mists
//   node bin/setlogs.js --sets 30,55,56 --tag block5 --games 1200 --out reports/logs/block5
//   node bin/setlogs.js --games 0 --decks-file reports/logs/mists/decks.json   (nur Decks bauen)
//   node bin/setlogs.js --games 50 --seed 50000 --decks-file ... --out ...      (paralleler Lauf, gemeinsamer Ordner)
// Weitere Optionen: --set 98, --sets 30,55,56, --tag NAME, --max-copies 2, --search (volle CPU-Suche statt schneller Sim-KI), --deck-seed S
const ARGV = process.argv.slice(2), PROC = process;
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const arg = k => { const i = ARGV.indexOf(k); return i < 0 ? null : (ARGV[i + 1] && !ARGV[i + 1].startsWith('--') ? ARGV[i + 1] : ''); };
const out = s => PROC.stdout.write(s + '\n');

const SETS = String(arg('--sets') || arg('--set') || 98).split(',').map(s => +s.trim()).filter(Boolean);
if (!SETS.length || SETS.some(s => !Number.isFinite(s))) throw new Error('Ungültige Set-Liste: ' + arg('--sets'));
const SET = SETS[0];
const TAG = arg('--tag') || (SETS.length === 1 ? (SET === 98 ? 'mists' : 'set' + SET) : 'block' + SETS.join('-'));
const GAMES = +(arg('--games') || 120);
const SEED = +(arg('--seed') || 20261216);
const DECK_SEED = +(arg('--deck-seed') || SEED);
const MAX_COPIES = +(arg('--max-copies') || 2);
const OUT = path.resolve(arg('--out') || path.join(ROOT, 'reports', 'logs', TAG));
const DECKS_FILE = path.resolve(arg('--decks-file') || path.join(OUT, 'decks.json'));
const SEARCH = ARGV.includes('--search');

// Spieldateien laden wie bin/logcheck.js
const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]);
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });

const allSet = Object.values(CARDS).filter(c => SETS.includes(c.set) && !c.isToken);
const playableCards = allSet.filter(c => c.type !== 'Hero' && !c.masterHero);
const setHeroes = allSet.filter(c => c.type === 'Hero' && !c.masterHero).sort((a, b) => a.id - b.id);
const excluded = allSet.filter(c => c.masterHero || (!c.isToken && c.type === 'Hero'));

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Legal-Pool eines Helden für das Set, inkl. Fraktions-/Talentwahl bei Helden ohne festes Talent
function heroBuild(hero, rnd, opts = {}) {
    const legal = legalCardsFor(hero.id).filter(id => { const c = CARDS[id]; return c && SETS.includes(c.set) && c.type !== 'Hero' && !c.masterHero && !c.isToken; });
    let pool = legal, faction = null, spec = null;
    if (hero.factionChoice) {
        faction = opts.faction || (rnd() < 0.5 ? 'Alliance' : 'Horde');
        pool = pool.filter(id => { const c = CARDS[id]; const fs2 = [...(c.allowedFactions || []), c.factionReq].filter(Boolean); return !fs2.some(f => (f === 'Alliance' || f === 'Horde') && f !== faction); });
    }
    if (!hero.talent) {
        const specs = [...new Set(pool.map(id => cardTalentSpec(CARDS[id])).filter(Boolean))];
        if (opts.spec && specs.includes(opts.spec)) {
            spec = opts.spec;
            pool = pool.filter(id => { const sp = cardTalentSpec(CARDS[id]); return !sp || sp === spec; });
        } else if (specs.length > 1) {
            spec = specs[Math.floor(rnd() * specs.length)];
            pool = pool.filter(id => { const sp = cardTalentSpec(CARDS[id]); return !sp || sp === spec; });
        } else if (specs.length === 1) spec = specs[0];
    }
    return { hero, pool, faction, spec };
}

function buildDecks(seed) {
    const rnd = seededRandom(seed);
    const used = {};                                    // Karte -> Kopien über alle Decks
    const usedIds = new Set();
    const nextId = hero => { let id = TAG + '_' + hero.id, k = 1; while (usedIds.has(id)) id = TAG + '_' + hero.id + '_x' + (++k); usedIds.add(id); return id; };
    const makeDeck = (b, forcedId = null) => {
        const hero = b.hero;
        if (!b.pool.length) throw new Error('Kein legaler Kartenpool für Held ' + hero.id + ' ' + hero.name);
        const cnt = {}, cards = [];
        const maxOf = id => CARDS[id].unlimited ? 99 : MAX_COPIES;
        if (forcedId) { cnt[forcedId] = 1; used[forcedId] = (used[forcedId] || 0) + 1; cards.push(forcedId); }
        let guard = 0;
        while (cards.length < 60 && guard++ < 20000) {
            const cands = b.pool.filter(id => (cnt[id] || 0) < maxOf(id));
            if (!cands.length) break;
            let total = 0; const w = cands.map(id => { const u = used[id] || 0; const x = 1 + (u === 0 ? 12 : u === 1 ? 4 : 0); total += x; return x; });
            let r = rnd() * total, pick = cands[cands.length - 1];
            for (let i = 0; i < cands.length; i++) { r -= w[i]; if (r < 0) { pick = cands[i]; break; } }
            cnt[pick] = (cnt[pick] || 0) + 1; used[pick] = (used[pick] || 0) + 1; cards.push(pick);
        }
        if (cards.length < 60) throw new Error('Deck für Held ' + hero.id + ' ' + hero.name + ' unvollständig (' + cards.length + '/60, Pool ' + b.pool.length + ')');
        return { id: nextId(hero), hero: hero.id, name: TAG + ' Random ' + hero.name + (b.faction ? ' (' + b.faction + ')' : ''), cards, _b: b, _cnt: cnt };
    };
    const order = shuffle([...setHeroes], rnd);
    const decks = order.map(hero => makeDeck(heroBuild(hero, rnd)));

    // Abdeckung herstellen: fehlende Karten in ein passendes Deck tauschen (bevorzugt gegen doppelte Kopien);
    // gibt es kein passendes Deck (z. B. andere Fraktion/Talentwahl nötig), zusätzliches Deck für diese Variante bauen.
    for (const c of playableCards) {
        if ((used[c.id] || 0) > 0) continue;
        const options = decks.filter(d => d._b.pool.includes(c.id));
        let best = null, bestScore = -1;
        for (const d of options) {
            const removable = Object.keys(d._cnt).filter(id => +id !== c.id && d._cnt[id] > 0 && (d._cnt[id] >= 2 || (used[id] || 0) >= 2));
            if (!removable.length) continue;
            const sc = removable.reduce((m, id) => Math.max(m, (d._cnt[id] >= 2 ? 3 : 0) + (used[id] || 0)), 0) + rnd();
            if (sc > bestScore) { bestScore = sc; best = { d, removable }; }
        }
        if (best) {
            const d = best.d, rem = best.removable[Math.floor(rnd() * best.removable.length)];
            const i = d.cards.indexOf(+rem);   // Schlüssel sind Strings, Deckliste Zahlen (sonst -1 → splice entfernt die letzte Karte)
            d.cards.splice(i, 1); d._cnt[rem]--; used[rem]--;
            d.cards.push(c.id); d._cnt[c.id] = (d._cnt[c.id] || 0) + 1; used[c.id] = (used[c.id] || 0) + 1;
            continue;
        }
        // Zusatzdeck für eine Heldenvariante, deren Kartenpool c.id enthält
        let added = null;
        for (const h of shuffle([...setHeroes], rnd)) {
            const legal = legalCardsFor(h.id).filter(id => { const x = CARDS[id]; return x && SETS.includes(x.set) && x.type !== 'Hero' && !x.masterHero && !x.isToken; });
            if (!legal.includes(c.id)) continue;
            const fOpts = h.factionChoice ? ['Alliance', 'Horde'] : [null];
            const cSp = cardTalentSpec(c);
            const spOpts = !h.talent ? [...new Set([cSp, ...legal.map(id => cardTalentSpec(CARDS[id])).filter(Boolean)])] : [null];
            for (const faction of fOpts) for (const spec of spOpts) {
                const b = heroBuild(h, rnd, { faction, spec });
                if (!b.pool.includes(c.id) || b.pool.length < 30) continue;
                try { added = makeDeck(b, c.id); break; } catch (e) { /* Variante zu klein für 60 Karten */ }
            }
            if (added) break;
        }
        if (!added) throw new Error('Karte ' + c.id + ' ' + c.name + ' kann in kein Deck eingefügt werden');
        decks.push(added);
    }

    const uncovered = playableCards.filter(c => !used[c.id]);
    if (uncovered.length) throw new Error('Nicht abgedeckt: ' + uncovered.map(c => c.id + ' ' + c.name).join(', '));

    // Validierung der Deckbau-Regeln
    for (const d of decks) {
        const hero = CARDS[d.hero], legal = new Set(legalCardsFor(d.hero));
        if (d.cards.length !== 60) throw new Error(d.id + ': ' + d.cards.length + ' statt 60 Karten');
        const cnt = {}; for (const id of d.cards) { cnt[id] = (cnt[id] || 0) + 1; if (!legal.has(id)) throw new Error(d.id + ': Karte ' + id + ' nicht legal'); if (cnt[id] > (CARDS[id].unlimited ? 4 : 4)) throw new Error(d.id + ': >4 Kopien von ' + id); if (!d._b.pool.includes(id)) throw new Error(d.id + ': Karte ' + id + ' verletzt Fraktions-/Talentwahl'); }
        if (factionMixErr(hero, d.cards)) throw new Error(d.id + ': Fraktionen gemischt');
        if (talentMixErr(hero, d.cards)) throw new Error(d.id + ': Talente gemischt');
        shuffle(d.cards, rnd);
        delete d._b; delete d._cnt;
    }
    return decks;
}

let decks, deckSeedUsed = DECK_SEED;
if (fs.existsSync(DECKS_FILE)) {
    const j = JSON.parse(fs.readFileSync(DECKS_FILE, 'utf8'));
    decks = j.decks;
    if (!Array.isArray(decks) || !decks.length) throw new Error('Decks-Datei ungültig: ' + DECKS_FILE);
    if (j.deckSeed !== undefined) deckSeedUsed = j.deckSeed;
} else {
    decks = buildDecks(DECK_SEED);
    fs.mkdirSync(path.dirname(DECKS_FILE), { recursive: true });
    fs.writeFileSync(DECKS_FILE, JSON.stringify({ sets: SETS, deckSeed: DECK_SEED, decks }, null, 1));
}

// Abdeckungsbericht
{
    const inDecks = new Set(); const copies = {};
    for (const d of decks) for (const id of d.cards) { inDecks.add(+id); copies[id] = (copies[id] || 0) + 1; }
    const missing = playableCards.filter(c => !inDecks.has(c.id));
    out(`${SETS.length === 1 ? 'Set ' + SET : 'Sets ' + SETS.join(', ')}: ${allSet.length} Karten (${setHeroes.length} Helden als Deckheld, ${playableCards.length} spielbare Karten, ${excluded.length} ausgenommen: Helden + Master-Held${excluded.filter(c => c.masterHero).length ? ' ' + excluded.filter(c => c.masterHero).map(c => c.name).join(', ') : ''})`);
    out(`Decks: ${decks.length} (Deck-Seed ${deckSeedUsed}, max. ${MAX_COPIES} Kopien), Helden verwendet: ${new Set(decks.map(d => d.hero)).size}/${setHeroes.length}`);
    out(`Kartenabdeckung: ${playableCards.length - missing.length}/${playableCards.length}${missing.length ? ' FEHLT: ' + missing.map(c => c.id + ' ' + c.name).join(', ') : ' (alle Karten in mindestens einem Deck)'}`);
    if (SETS.length > 1) for (const s of SETS) {
        const pc = playableCards.filter(c => c.set === s), miss = pc.filter(c => !inDecks.has(c.id));
        out(`  Set ${s}: ${pc.length - miss.length}/${pc.length}${miss.length ? ' FEHLT: ' + miss.map(c => c.id + ' ' + c.name).join(', ') : ''}`);
    }
    out(`Kopien je Karte über alle Decks: min ${Math.min(...playableCards.map(c => copies[c.id] || 0))}, max ${Math.max(...playableCards.map(c => copies[c.id] || 0))}`);
    out(`Decks-Datei: ${path.relative(ROOT, DECKS_FILE)}`);
}

if (GAMES > 0) {
    fs.mkdirSync(OUT, { recursive: true });
    // Paarungen im Rundensystem (jeder Held/Deck kommt oft dran), Reihenfolge mit Seed gemischt
    const rnd = seededRandom(SEED ^ 0x9e3779b9);
    const n = decks.length, idx = shuffle([...Array(n).keys()], rnd);
    const slots = n % 2 ? [...idx, -1] : [...idx], m = slots.length, perRound = Math.floor(n / 2);
    const pairs = [];
    for (let round = 0; pairs.length < GAMES; round++) {
        const rot = slots.slice();
        for (let k = 0; k < round; k++) rot.splice(1, 0, rot.pop());
        for (let i = 0; i < m / 2 && pairs.length < GAMES; i++) {
            const a = rot[i], b = rot[m - 1 - i];
            if (a < 0 || b < 0) continue;
            pairs.push(rnd() < 0.5 ? [a, b] : [b, a]);
        }
    }
    const files = [];
    for (let i = 0; i < pairs.length; i++) {
        const seed = SEED + i; Math.random = seededRandom(seed);
        const a = decks[pairs[i][0]], b = decks[pairs[i][1]];
        const s = newGameState(a.hero, a.cards, b.hero, b.cards); s.real = true; s.humans = [];
        globalThis.G = s;
        dealOpeningHands(s);
        for (const pid of [1, 2]) if (aiWantsMulligan(s, pid)) doMulligan(s, pid);
        s._batch = []; let guard = 0, turns = 0;
        const pick = pid => SEARCH ? searchBestAction(s, pid, 'normal') : fastAiAction(s, pid);
        try {
            while (!s.gameOver && turns < 40 && guard < 4000) {
                const pid = s.activePlayer; let steps = 0;
                while (!s.gameOver && steps < 25 && guard++ < 4000) {
                    if (s.pending) { autoResolve(s); continue; }
                    const dec = pick(pid); if (!dec || !dec.action) {
                        if (SEARCH && typeof AI_LAST_PASS !== 'undefined' && AI_LAST_PASS && steps < 25) dlog(s, 'ai', `CPU P${pid} ends turn (no action better than passing)\n` + AI_LAST_PASS.map(x => `      ${x.s.toFixed(2).padStart(9)} (now ${x.now.toFixed(2)})  ${x.d}`).join('\n'), { pid });
                        break;
                    }
                    if (typeof dlog === 'function') dlog(s, 'ai', `CPU P${pid} chooses: ${dec.reason || ''}${typeof dec.score === 'number' ? ' (score ' + Math.round(dec.score * 100) / 100 + ')' : ''}${dec.alts ? '\n' + dec.alts.map(x => `      ${x.s.toFixed(2).padStart(9)} (now ${x.now.toFixed(2)})  ${x.d}`).join('\n') : ''}`, { pid });
                    if (!applyAction(s, dec.action, true, pid)) break;
                    autoResolve(s); steps++;
                }
                if (s.gameOver) break;
                const t = s.turn;
                if (!applyAction(s, { type: 'END_TURN', actorId: pid }, true, pid)) { const f = getAttackActions(s, pid)[0]; if (f && guard++ < 4000) { applyAction(s, f, true, pid); autoResolve(s); continue; } advanceTurn(s, true); }
                autoResolve(s); if (s.turn !== t) turns++;
            }
        } catch (e) { dlog(s, 'err', 'SIM CRASH: ' + (e.stack || e.message)); }
        if (!s.gameOver) dlog(s, 'end', `TIMEOUT after ${turns} turns (no winner)`);
        const g = DLOG.cur, name = `${TAG}_${String(seed).padStart(5, '0')}_${a.id}_vs_${b.id}.txt`.replace(/[^A-Za-z0-9_.-]/g, '-');
        fs.writeFileSync(path.join(OUT, name), dlogText(g, { full: true }));
        files.push(path.join(OUT, name));
        PROC.stderr.write(`\rPartie ${i + 1}/${pairs.length} (Seed ${seed}, ${a.id} vs ${b.id})   `);
    }
    PROC.stderr.write('\n');
    out(`${pairs.length} Partien gespielt, Logs in ${path.relative(ROOT, OUT)}`);
}
