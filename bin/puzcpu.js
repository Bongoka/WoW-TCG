#!/usr/bin/env node
// Puzzles (js/puzzles.js) von der CPU spielen lassen: schnelle KI (fastAiAction) und schlaue KI (searchBestAction) als Spieler 1,
// der Gegner folgt wie immer dem Puzzle-Skript. Ergebnis je Puzzle und Zugfolge der CPU nach reports/puzzles_cpu.md.
//   node bin/puzcpu.js            alle Puzzles (ohne Fehlersuche), beide KIs
//   node bin/puzcpu.js L4 H13     nur diese
// Deckbau-Puzzles spielt die CPU mit der richtigen Auswahl (solPick) – gemessen wird das Spielen, nicht die Auswahl.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ARGS = process.argv.slice(2);                                                     // vor dem Laden sichern: die Engine überschreibt "process"
const OUT = path.join(ROOT, 'reports', 'puzzles_cpu.md');
const rt = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
const FILES = eval(rt.match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
if (!FILES.includes('puzzles')) FILES.push('puzzles');
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
LANG = 'de';

function describe(s, a) {
    if (!a) return 'Zugende';
    if (a.type === 'END_TURN') return 'Zugende';
    if (a.type === 'PASS') return 'Passen';
    if (a.desc) return a.desc;
    if (a.type === 'PLAY_CARD') { const c = s.p1.hand[a.handIdx]; return c ? c.name : 'Karte'; }
    if (a.type === 'ATTACK') return `${nameOf(s, a.attackerUid)} → ${nameOf(s, a.defenderUid)}`;
    if (a.type === 'ACTIVATE') return `${nameOf(s, a.srcUid)}: Kraft`;
    return a.type;
}
// Spieler 1 = CPU; Entscheidungen von Spieler 1 über aiPick, Züge über die gewählte KI
function play(pz, smart) {
    const s = buildPuzzleState(pz, pz.solPick); s.humans = []; s.real = false;
    const log = [], t0 = Date.now();
    for (let n = 0; n < 200 && !puzResult(s); n++) {
        puzSettle(s); if (puzResult(s)) break;
        const d = s.pending;
        if (d && d.pid === 1) {
            s.pending = null;
            if (d.kind === 'choose') { const v = aiPick(s, d); const o = (d.opts || []).find(x => x.v === v); log.push('Wahl: ' + (o ? o.label : v)); s.queue.unshift({ op: 'call', k: d.k, a: d.a, v }); process(s); }
            else { s.pending = d; if (!applyAction(s, { type: 'PASS', actorId: 1 }, true, 1)) break; }
            continue;
        }
        if (s.activePlayer !== 1 || !isIdle(s)) { if (!resumeStalled(s, 'puzcpu')) break; continue; }
        let a = null;
        try { a = smart ? searchBestAction(s, 1, 'hard') : fastAiAction(s, 1); } catch (e) { log.push('Fehler: ' + e.message); break; }
        if (a && a.action !== undefined) a = a.action;                                    // searchBestAction kann { action, alts } liefern
        log.push(describe(s, a));
        if (!a || !applyAction(s, { ...a, actorId: 1 }, true, 1)) applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
    }
    const r = puzResult(s) || { ok: false, why: 'kein Ergebnis' };
    return { ok: r.ok, why: r.why, log, ms: Date.now() - t0 };
}

const list = PUZZLES.filter(p => !p.shown && (!ARGS.length || ARGS.includes(p.id)));
const rows = [], detail = [];
let fastOk = 0, smartOk = 0;
for (const p0 of list) {
    const f = play(p0, false), m = play(p0, true);
    if (f.ok) fastOk++; if (m.ok) smartOk++;
    const line = `${p0.id.padEnd(4)} ${'★'.repeat(p0.stars).padEnd(5)} schnell ${f.ok ? 'gelöst' : 'NEIN  '}  schlau ${m.ok ? 'gelöst' : 'NEIN  '}  (${m.ms} ms)  ${p0.t}`;
    console.log(line);
    rows.push(`| ${p0.id} | ${p0.cat} | ${'★'.repeat(p0.stars)} | ${p0.t} | ${f.ok ? '✓' : '✗'} | ${m.ok ? '✓' : '✗'} | ${m.ms} |`);
    detail.push(`### ${p0.id} ${p0.t}\n- Lösung: ${(puzBase(p0).line || []).join(' · ')}\n- schnell (${f.ok ? 'gelöst' : f.why}): ${f.log.join(' · ')}\n- schlau (${m.ok ? 'gelöst' : m.why}): ${m.log.join(' · ')}\n`);
}
const sum = `schnelle KI ${fastOk}/${list.length}, schlaue KI ${smartOk}/${list.length}`;
console.log(sum);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `# Puzzles: CPU als Spieler (${new Date().toISOString().slice(0, 16)})\n\n${sum}\n\n| Puzzle | Art | Sterne | Titel | schnell | schlau | ms (schlau) |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\n## Zugfolgen\n\n${detail.join('\n')}`);
console.log('Bericht: reports/puzzles_cpu.md');
