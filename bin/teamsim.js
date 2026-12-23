#!/usr/bin/env node
// Team-Simulation ohne Browser: komplette Partien CPU gegen CPU in beliebiger Besetzung (findet Abstürze, Hänger, Zustandsfehler)
//   node bin/teamsim.js --teams 5v5 [--n 3] [--seed 1] [--maxms 50000] [--order alt|block] [--check] [--game] [--life 12] [--ki fast|random|search]
//   --teams AvB (1–5 je Seite); --order alt: Teams abwechselnd (teamSeats), block: erst alle A, dann alle B; --check: Invarianten nach jedem Zug;
//   --life: Restleben der Helden zu Beginn; --ki random: Zufallszüge (schnell, viele seltene Lagen), search: Spiel-KI der starken CPU (misst die Denkzeit)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const FILES = eval(fs.readFileSync(path.join(__dirname, 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]);
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const _proc = process; let errs = [];
const _err = console.error; console.error = (...a) => { errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 4).join(' | ') : String(x)).join(' ').slice(0, 400)); };
for (const f of FILES) {
    let t = fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8');
    if (f === 'engine' && args.includes('--game')) t = t.replace(/RESPOND_COUNT = typeof document === 'undefined' && typeof importScripts === 'undefined'/, 'RESPOND_COUNT = false');   // Zeitgrenzen wie im Spiel statt Rechenschritte
    vm.runInThisContext(t, { filename: f + '.js' });
}
if (typeof newTeamState === 'undefined') vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', 'online.js'), 'utf8').match(/function newTeamState[\s\S]*?\n}/)[0]);
const [A, B] = arg('--teams', '5v5').split('v').map(Number), N = +arg('--n', 3), SEED = +arg('--seed', 1), MAXMS = +arg('--maxms', 50000);
// Sitzreihenfolge: die Spieler des kleineren Teams gleichmäßig zwischen die des größeren
const seats = arg('--order', 'alt') === 'block' ? [...Array(A).fill('A'), ...Array(B).fill('B')]
    : [...Array(A).keys()].map(i => ({ t: 'A', k: (i + 0.5) / A - 1e-6 })).concat([...Array(B).keys()].map(i => ({ t: 'B', k: (i + 0.5) / B }))).sort((x, y) => x.k - y.k).map(x => x.t);
const heroes = Object.values(CARDS).filter(c => c.type === 'Hero' && (c.set || 1) <= 12 && !CARD_ISSUES[c.id]);
const cardCount = s => { const seen = new Map(), dup = [];
    for (const p of allPl(s)) for (const z of [p.hand, p.allies, p.graveyard, p.removed || [], p.ongoing || [], p.hero.weapons, p.hero.armors, p.resources.map(r => r.card)]) for (const c of z) { if (!c || !c.uid) continue; if (seen.has(c.uid)) dup.push(c.name); seen.set(c.uid, p.id); }
    return dup; };
const LIFE = +arg('--life', 0), KI = arg('--ki', 'fast'); let think = [];
const rndAct = (s, pid) => { const l = getLegalActions(s, pid).filter(a => a.type !== 'END_TURN'); if (!l.length || Math.random() < 0.08) return null; const at = l.filter(a => a.type === 'ATTACK'); const p = at.length && Math.random() < 0.5 ? at : l; return { action: p[Math.floor(Math.random() * p.length)] }; };
// Dauer jedes Antwortfensters (respondOptions) messen
const win = []; { const o = respondOptions; globalThis.respondOptions = (...a) => { const t = Date.now(); try { return o(...a); } finally { win.push(Date.now() - t); } }; }
let wins = {}, crash = 0, open = 0, bad = 0, turns = 0;
for (let g = 0; g < N; g++) {
    Math.random = seededRandom((SEED + g) * 7919); errs = [];
    let s, note = []; const t0 = Date.now(), turnsOf = {};
    try {
        const pool = heroes.slice().sort(() => Math.random() - 0.5).slice(0, A + B), decks = pool.map(h => randomLegalDeck(h.id));
        s = newTeamState(decks, seats, Math.floor(Math.random() * seats.length)).s; s.real = false; s.humans = [];
        dealOpeningHands(s); for (const pid of s.pids) if (aiWantsMulligan(s, pid)) doMulligan(s, pid);
        if (LIFE) for (const p of allPl(s)) p.hero.damage = Math.max(0, hpOf(s, p.hero) - LIFE);
        s._batch = []; let guard = 0, last = null;
        while (!s.gameOver && s.turn < 400 && guard++ < 40000 && Date.now() - t0 < MAXMS) {
            const pid = s.activePlayer; let steps = 0; const tt = Date.now(); if (s.turn !== last) { last = s.turn; turnsOf[pid] = (turnsOf[pid] || 0) + 1; if (getPlayer(s, pid).out) note.push(`Zug für Ausgeschiedenen P${pid}`); }
            while (!s.gameOver && steps < 30 && guard++ < 40000 && s.activePlayer === pid) {
                if (s.pending) { autoResolve(s); continue; }
                if (!isIdle(s)) { process(s); autoResolve(s); if (!isIdle(s)) break; }
                const dec = KI === 'random' ? rndAct(s, pid) : KI === 'search' ? searchBestAction(s, pid, 'hard') : fastAiAction(s, pid); if (!dec || !dec.action || !applyAction(s, dec.action, true, pid)) break;
                autoResolve(s); steps++;
            }
            think.push(Date.now() - tt);
            if (args.includes('--check')) { const d = cardCount(s); if (d.length) note.push(`Zug ${s.turn}: Karte doppelt: ${d.slice(0, 3)}`);
                for (const p of allPl(s)) if (p.out && (p.allies.length || p.hero.weapons.length || (p.ongoing || []).length)) note.push(`Zug ${s.turn}: P${p.id} ist raus, hat aber Karten im Spiel`); }
            if (s.gameOver || s.activePlayer !== pid) continue;
            const t = s.turn;
            if (!applyAction(s, { type: 'END_TURN', actorId: pid }, true, pid)) { const f = getAttackActions(s, pid)[0]; if (f && applyAction(s, f, true, pid)) { autoResolve(s); continue; } advanceTurn(s, true); }
            autoResolve(s); if (s.turn === t && !s.gameOver) continue;
        }
        const w = s.gameOver ? (s.winner ? teamOf(s, s.winner) : 'unentschieden') : 'offen'; wins[w] = (wins[w] || 0) + 1; if (w === 'offen') open++;
        if (s.gameOver && s.winner) { const alive = new Set(allPl(s).filter(p => !p.out && hpOf(s, p.hero) > (p.hero.damage || 0)).map(p => teamOf(s, p.id))); if (alive.size > 1) note.push('Spielende, obwohl beide Teams leben'); }
        turns += s.turn; note = [...new Set(note)]; if (note.length || errs.length) bad++;
        console.log(`${A}v${B} #${SEED + g}: Sieger ${w}, Zug ${s.turn}, ${Date.now() - t0} ms, Züge je Spieler ${s.pids.map(i => `${s.team[i]}${i}:${turnsOf[i] || 0}`).join(' ')}${note.length ? ' !! ' + note.slice(0, 4).join('; ') : ''}${errs.length ? ' FEHLER ' + [...new Set(errs)].slice(0, 3).join(' ## ') : ''}`);
    } catch (e) { crash++; console.log(`${A}v${B} #${SEED + g}: ABSTURZ ${e.stack.split('\n').slice(0, 7).join(' | ')}`); }
}
console.log(`== ${A}v${B}: ${N} Spiele, ${JSON.stringify(wins)}, Abstürze ${crash}, auffällig ${bad}, Ø Zug ${(turns / Math.max(1, N - crash)).toFixed(0)}, je Zug Ø ${Math.round(think.reduce((a, b) => a + b, 0) / Math.max(1, think.length))} ms, längster ${Math.max(0, ...think)} ms, Antwortfenster ${win.length}: über 1 s ${win.filter(x => x > 1000).length}, längstes ${win.reduce((a, b) => Math.max(a, b), 0)} ms`);
_proc.exitCode = crash || bad ? 1 : 0;
