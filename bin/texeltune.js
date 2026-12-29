/**
 * Texel-Tuning der KI-Gewichte (bin/texeltune.js)
 *
 * Zweck:
 *   Schätzt die Bewertungsgewichte der CPU (AI_W_DEF in js/ai.js) aus
 *   Selbstspiel-Partien nach dem Texel-Tuning-Verfahren (aus dem Schach).
 *   Ergebnis ist eine Gewichtstabelle und eine fertige --w-Zeile für
 *   bin/aicompare.js.
 *
 * Verfahren:
 *   1) --games N (Standard 200) Selbstspiel-Partien mit simulateOneGame,
 *      Decks wie aicompare --decks zufall (randomLegalDeck, seeded).
 *      Seeds: --seed S (Standard 1), je Partie seededRandom(sd) wie aicompare.
 *   2) Positionen: zu Beginn jedes Zuges (Hook auf fastAiAction, erkennt
 *      Zugwechsel) wird cloneState(s) gespeichert, für beide Spieler
 *      ausgewertet. Max. --perGame 30 Positionen je Partie. Positionen mit
 *      |evaluateState| > 1e5 (Sieg/Niederlage) oder gameOver werden verworfen.
 *   3) Label y = 1 wenn der Spieler gewonnen hat, 0 bei Niederlage;
 *      Remis/Timeout werden weggelassen.
 *   4) Merkmale je Position und Gewicht k:
 *      f_k = (V(w mit k um +10%) - V(w)) / (0.1 * w_k), V0 = Basiswert.
 *      Gewichte mit w_k = 0 werden übersprungen.
 *   5) Modell: P(y=1) = sigma(c * (V0 + Sum_k Δ_k * f_k)).
 *      Erst c allein fitten (Δ=0, 1-D-Suche, Log-Loss), dann Δ per
 *      Gradientenabstieg (Log-Loss + L2-Strafe λ * Sum(Δ_k / w_k)^2,
 *      --l2 Standard 0,02), Δ_k begrenzt auf ±50% von w_k.
 *   6) Kreuzvalidierung: 80/20 nach PARTIEN getrennt; Log-Loss und
 *      Trefferquote auf dem Testteil vorher/nachher.
 *   7) Ausgabe: Tabelle k | alt | neu | Änderung %, und eine fertige
 *      --w-Zeile für: node bin/aicompare.js --basis neu --decks zufall --w '...'
 *      Rohdaten optional mit --out datei.json.
 *
 * Aufrufbeispiel:
 *   node bin/texeltune.js --games 20
 *   node bin/texeltune.js --games 200 --seed 1 --perGame 30 --l2 0.02
 *   node bin/texeltune.js --games 200 --out reports/texel.json
 */

const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..');
const ARGV = process.argv.slice(2);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i < 0 ? d : ARGV[i + 1]; };
const has = k => ARGV.includes(k);
const out = (...a) => console.log(...a);
const errOut = process.stderr;
const exit = process.exit.bind(process); // die Engine definiert eine globale Funktion "process"
const tStart = Date.now();

// Engine-Lader 1:1 wie bin/aicompare.js
globalThis.window = globalThis; globalThis.alert = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of ['i18n_en','i18n','utils', 'gamelog', 'cards','cards2','cards3','cards4','cards5','cards6','cards7','cards8','cards9','cards10','cards11','cards12','cards13','cards14','cards15','cards16','cards17','cards18', 'cards19', 'cards20', 'cards21','cards22', 'cards23','cards24','cards25', 'cards26', 'cards27', 'cards28', 'cards29', 'cards30', 'cards31', 'cards32', 'cards33', 'cards34','cards35', 'cards36','decks','cardblocks', 'customcards', 'state','engine','cardfx','cardfx2','cardfx3','cardfx4','cardfx5','cardfx6','cardfx7','cardfx8','cardfx9','cardfx10','cardfx11','cardfx12','cardfx13','cardfx14','cardfx15','cardfx16','cardfx17', 'cardfx19', 'cardfx20', 'cardfx21', 'cardfx22', 'cardfx23', 'cardfx24', 'cardfx25', 'cardfx26', 'cardfx27', 'cardfx28', 'cardfx29', 'cardfx30', 'cardfx31', 'cardfx32', 'cardfx33', 'cardfx34', 'cardfx35', 'cardfx36', 'raid', 'raid_mc', 'dungeon', 'raid_naxx', 'raid_bt', 'raid_mag', 'raid_ice', 'dungeon_sfk', 'dungeon_sm', 'dungeon_wc', 'dungeon_scholo', 'raid_cot', 'strand','warsong','agm','ai','simcore','coach','tests'])
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });

const N = +arg('--games', 200);
const seed0 = +arg('--seed', 1);
const perGame = +arg('--perGame', 30);
const l2 = +arg('--l2', 0.02);   // Strafe je (Δ/w)²: bei 1 lohnte sich keine Änderung (Log-Loss-Gewinne liegen bei ~0,01)
const outFile = arg('--out', null);

const heroes = ctHeroes().filter(h => !h.set);
const WEIGHT_KEYS = Object.keys(AI_W_DEF).filter(k => AI_W_DEF[k] !== 0);

function sigmoid(x) { if (x > 30) return 1; if (x < -30) return 0; return 1 / (1 + Math.exp(-x)); }
function logLoss(samples, c, delta, keys, wDef) {
    // delta[k] is absolute delta for weight k
    let sum = 0, n = 0;
    for (const s of samples) {
        let v = s.v0;
        for (const k of keys) v += (delta[k] || 0) * s.f[k];
        const p = Math.min(1 - 1e-9, Math.max(1e-9, sigmoid(c * v)));
        sum += -(s.y * Math.log(p) + (1 - s.y) * Math.log(1 - p));
        n++;
    }
    let loss = n ? sum / n : 0;
    // L2 on relative delta
    let reg = 0;
    for (const k of keys) { const wk = wDef[k] || 1; const r = (delta[k] || 0) / wk; reg += r * r; }
    loss += l2 * reg;
    return loss;
}
function accuracy(samples, c, delta, keys) {
    let ok = 0;
    for (const s of samples) {
        let v = s.v0;
        for (const k of keys) v += (delta[k] || 0) * s.f[k];
        const pred = (c * v) >= 0 ? 1 : 0;
        if (pred === s.y) ok++;
    }
    return samples.length ? ok / samples.length : 0;
}

// --- Positions-Sammlung über Hook (ohne js/ zu ändern) ---
let collect = null; // { positions: [], perGame, lastTurn }
const _fastAiAction = fastAiAction;
fastAiAction = function(s, pid) {
    if (collect && s.turn !== collect.lastTurn && !s.gameOver && collect.positions.length < collect.perGame) {
        collect.positions.push(cloneState(s));
        collect.lastTurn = s.turn;
    }
    return _fastAiAction(s, pid);
};

function makeDeckForGame(sd) {
    const rnd = seededRandom(sd * 7919);
    const hero = heroes[Math.floor(rnd() * heroes.length)].id;
    const r0 = Math.random; Math.random = rnd;
    let deck;
    try { deck = { ...randomLegalDeck(hero) }; } finally { Math.random = r0; }
    return { hero, deck };
}

function runGame(sd, positionsOut) {
    const { deck } = makeDeckForGame(sd);
    collect = { positions: positionsOut, perGame, lastTurn: -999 };
    Math.random = seededRandom(sd);
    // Beide Seiten Standard-KI
    AI_W[1] = null; AI_W[2] = null;
    AI_LEGACY[1] = false; AI_LEGACY[2] = false;
    let res;
    try { res = simulateOneGame(deck, deck); } catch (e) { collect = null; return { err: e.message }; }
    collect = null;
    return res;
}

function evalAt(s, pid, key, bumped) {
    // Set weight for pid: bumped value for key, others default
    const prev = AI_W[pid];
    if (bumped === null) {
        AI_W[pid] = null;
    } else {
        AI_W[pid] = Object.assign({}, AI_W_DEF);
        AI_W[pid][key] = bumped;
    }
    const v = evaluateState(s, pid);
    AI_W[pid] = prev;
    return v;
}

function evalBase(s, pid) {
    const prev = AI_W[pid];
    AI_W[pid] = null;
    const v = evaluateState(s, pid);
    AI_W[pid] = prev;
    return v;
}

// --- Spiele spielen und Samples bauen ---
errOut.write(`Sammle ${N} Partien (Seed ${seed0}, max ${perGame} Positionen/Partie)...\n`);
const gameSamples = []; // array per game: array of samples
let skippedGames = 0, errGames = 0, posTotal = 0;

for (let i = 0; i < N; i++) {
    const sd = seed0 + i;
    const positions = [];
    const res = runGame(sd, positions);
    if (res.err) { errGames++; errOut.write(`\r${i + 1}/${N} (Fehler)`); continue; }
    if (res.timeout || !res.winner || res.winner === 0) { skippedGames++; errOut.write(`\r${i + 1}/${N}`); continue; }
    const winner = res.winner;

    const samples = [];
    for (const st of positions) {
        if (st.gameOver) continue;
        for (const pid of [1, 2]) {
            const v0 = evalBase(st, pid);
            if (Math.abs(v0) > 1e5) continue;
            const y = (winner === pid) ? 1 : 0;
            const f = {};
            for (const k of WEIGHT_KEYS) {
                const wk = AI_W_DEF[k];
                if (wk === 0) continue;
                const vb = evalAt(st, pid, k, wk * 1.1);
                f[k] = (vb - v0) / (0.1 * wk);
            }
            samples.push({ y, v0, f, game: i });
        }
    }
    if (samples.length) { gameSamples.push(samples); posTotal += samples.length; }
    errOut.write(`\r${i + 1}/${N} Partien, ${gameSamples.length} Spiele, ${posTotal} Samples`);
}
errOut.write('\n');

const allSamples = gameSamples.flat();
if (allSamples.length === 0) {
    out('Keine Samples gesammelt. Abbruch.');
    exit(1);
}

// --- 80/20 Split nach PARTIEN ---
const gameOrder = gameSamples.map((_, i) => i);
// deterministischer Shuffle
const rndSplit = seededRandom(seed0 * 1009 + 7);
for (let i = gameOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rndSplit() * (i + 1));
    [gameOrder[i], gameOrder[j]] = [gameOrder[j], gameOrder[i]];
}
const splitIdx = Math.max(1, Math.floor(gameOrder.length * 0.8));
const trainGames = new Set(gameOrder.slice(0, splitIdx));
const train = [], test = [];
for (let gi = 0; gi < gameSamples.length; gi++) {
    (trainGames.has(gi) ? train : test).push(...gameSamples[gi]);
}
// Fallback falls zu wenige Spiele
const trainSet = train.length ? train : allSamples;
const testSet = test.length ? test : allSamples;

// --- c fitten (1-D-Suche), Delta=0 ---
function fitC(samples) {
    let bestC = 1, bestL = Infinity;
    // grobe Suche
    for (let exp = -6; exp <= 2; exp += 0.25) {
        const c = Math.pow(10, exp);
        const l = logLoss(samples, c, {}, WEIGHT_KEYS, AI_W_DEF);
        if (l < bestL) { bestL = l; bestC = c; }
    }
    // Verfeinerung
    let lo = bestC / 3, hi = bestC * 3;
    for (let it = 0; it < 60; it++) {
        const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
        const l1 = logLoss(samples, m1, {}, WEIGHT_KEYS, AI_W_DEF);
        const l2v = logLoss(samples, m2, {}, WEIGHT_KEYS, AI_W_DEF);
        if (l1 < l2v) hi = m2; else lo = m1;
    }
    return (lo + hi) / 2;
}

const c = fitC(trainSet);
const zeroDelta = {};
for (const k of WEIGHT_KEYS) zeroDelta[k] = 0;

const baseTrainLoss = logLoss(trainSet, c, zeroDelta, WEIGHT_KEYS, AI_W_DEF);
const baseTestLoss = logLoss(testSet, c, zeroDelta, WEIGHT_KEYS, AI_W_DEF);
const baseTrainAcc = accuracy(trainSet, c, zeroDelta, WEIGHT_KEYS);
const baseTestAcc = accuracy(testSet, c, zeroDelta, WEIGHT_KEYS);

// --- Gradientenabstieg für Delta ---
const delta = {};
const bounds = {};
for (const k of WEIGHT_KEYS) { delta[k] = 0; bounds[k] = Math.abs(AI_W_DEF[k]) * 0.5; }

function clampDelta() {
    for (const k of WEIGHT_KEYS) {
        const b = bounds[k];
        if (delta[k] > b) delta[k] = b;
        if (delta[k] < -b) delta[k] = -b;
    }
}

function gradStep(samples, lr) {
    const grad = {};
    for (const k of WEIGHT_KEYS) grad[k] = 0;
    for (const s of samples) {
        let v = s.v0;
        for (const k of WEIGHT_KEYS) v += delta[k] * s.f[k];
        const p = sigmoid(c * v);
        const err = (p - s.y) * c; // d/dv logloss
        for (const k of WEIGHT_KEYS) grad[k] += err * s.f[k];
    }
    const n = samples.length || 1;
    for (const k of WEIGHT_KEYS) {
        const wk = AI_W_DEF[k] || 1;
        // L2 gradient: d/d(delta_k) l2 * (delta_k/wk)^2 = 2*l2*delta_k/(wk*wk)
        grad[k] = grad[k] / n + 2 * l2 * delta[k] / (wk * wk);
        delta[k] -= lr * grad[k];
    }
    clampDelta();
}

// Lernrate heuristisch
let lr = 0.01;
for (let it = 0; it < 800; it++) {
    gradStep(trainSet, lr);
    if (it % 200 === 199) lr *= 0.7;
}

const tunedTrainLoss = logLoss(trainSet, c, delta, WEIGHT_KEYS, AI_W_DEF);
const tunedTestLoss = logLoss(testSet, c, delta, WEIGHT_KEYS, AI_W_DEF);
const tunedTrainAcc = accuracy(trainSet, c, delta, WEIGHT_KEYS);
const tunedTestAcc = accuracy(testSet, c, delta, WEIGHT_KEYS);

// --- Ausgabe ---
const rows = [];
const wNew = {};
for (const k of Object.keys(AI_W_DEF)) {
    const old = AI_W_DEF[k];
    const d = (WEIGHT_KEYS.includes(k) ? (delta[k] || 0) : 0);
    const neu = old + d;
    wNew[k] = Math.round(neu * 1000) / 1000;
    const pct = old !== 0 ? ((d / old) * 100) : 0;
    rows.push({ k, old, neu: wNew[k], pct });
}

out('');
out(`Texel-Tuning: ${N} Partien (Seed ${seed0}), ${gameSamples.length} gewertete Spiele, ${allSamples.length} Samples (${trainSet.length} Train / ${testSet.length} Test)`);
out(`Fehler: ${errGames}, ausgelassen (Timeout/Remis): ${skippedGames}, c=${c.toExponential(4)}, l2=${l2}`);
out('');
out('Kreuzvalidierung (80/20 nach Partien):');
out(`  Log-Loss  vorher: Train ${baseTrainLoss.toFixed(5)}  Test ${baseTestLoss.toFixed(5)}`);
out(`  Log-Loss  nachher:Train ${tunedTrainLoss.toFixed(5)}  Test ${tunedTestLoss.toFixed(5)}`);
out(`  Treffer   vorher: Train ${(baseTrainAcc * 100).toFixed(2)}%  Test ${(baseTestAcc * 100).toFixed(2)}%`);
out(`  Treffer   nachher:Train ${(tunedTrainAcc * 100).toFixed(2)}%  Test ${(tunedTestAcc * 100).toFixed(2)}%`);
out('');
out('Gewicht                 alt        neu    Aenderung');
out('-----------------------------------------------------');
for (const r of rows) {
    const name = r.k.padEnd(16);
    const oldS = String(r.old).padStart(10);
    const newS = String(r.neu).padStart(10);
    const pctS = (r.pct >= 0 ? '+' : '') + r.pct.toFixed(2) + '%';
    out(`${name} ${oldS} ${newS}  ${pctS.padStart(10)}`);
}
out('');

const wLine = JSON.stringify(wNew);
out("Fertige Zeile fuer aicompare:");
out(`node bin/aicompare.js --basis neu --decks zufall --w '${wLine}'`);
out('');
out(`Laufzeit: ${((Date.now() - tStart) / 1000).toFixed(1)} s`);

if (outFile) {
    const data = {
        meta: { games: N, seed: seed0, perGame, l2, c, samples: allSamples.length, train: trainSet.length, test: testSet.length, errGames, skippedGames },
        before: { trainLoss: baseTrainLoss, testLoss: baseTestLoss, trainAcc: baseTrainAcc, testAcc: baseTestAcc },
        after: { trainLoss: tunedTrainLoss, testLoss: tunedTestLoss, trainAcc: tunedTrainAcc, testAcc: tunedTestAcc },
        weights: { old: { ...AI_W_DEF }, neu: wNew, delta: Object.fromEntries(WEIGHT_KEYS.map(k => [k, delta[k]])) },
    };
    fs.writeFileSync(outFile, JSON.stringify(data, null, 2));
    out(`Rohdaten: ${outFile}`);
}
