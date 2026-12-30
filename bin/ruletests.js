#!/usr/bin/env node
// Regeltests parallel:
//   node bin/ruletests.js            Quick-Test (Standard, nach jeder Gameplay-Änderung): ohne die langen Tests (SLOW),
//                                    Kartentest #89 nur mit jeder 8. Karte – die Stichprobe wechselt täglich, #90 vollständig
//   node bin/ruletests.js --full     Voller Test: alle Tests, alle Karten (alle paar Tage und nach großen Änderungen)
//   weitere Optionen: --workers N, --times (langsamste Tests), --only 89,90 (nur diese, vollständig)
// Jeder Worker lädt die Spieldateien einmal und holt sich Aufgaben aus einer Warteschlange:
// einzelne Testnummern bzw. Kartenanteile der großen Kartentests #89/#90/#92 (RULE_TEST_OPTS in tests.js).
// Ausgabe wie im Ein-Thread-Lauf: "bestanden/gesamt", danach FAIL-Zeilen.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..');
const FILES = ['i18n_en','i18n','utils', 'gamelog', 'cards','cards2','cards3','cards4','cards5','cards6','cards7','cards8','cards9','cards10','cards11','cards12','cards13','cards14','cards15','cards16','cards17','cards18', 'cards19','cards20', 'cards21','cards22', 'cards23','cards24','cards25', 'cards26', 'cards27', 'cards28', 'cards29', 'cards30', 'cards31', 'cards32', 'cards33', 'cards34','cards35', 'cards36','decks','cardblocks', 'customcards', 'state','engine','cardfx','cardfx2','cardfx3','cardfx4','cardfx5','cardfx6','cardfx7','cardfx8','cardfx9','cardfx10','cardfx11','cardfx12','cardfx13','cardfx14','cardfx15','cardfx16','cardfx17', 'cardfx19','cardfx20', 'cardfx21', 'cardfx22', 'cardfx23', 'cardfx24', 'cardfx25', 'cardfx26', 'cardfx27', 'cardfx28', 'cardfx29', 'cardfx30', 'cardfx31', 'cardfx32', 'cardfx33', 'cardfx34', 'cardfx35', 'cardfx36', 'raid', 'raid_mc', 'dungeon', 'raid_naxx', 'raid_bt', 'raid_mag', 'raid_ice', 'dungeon_sfk', 'dungeon_sm', 'dungeon_wc', 'dungeon_scholo', 'raid_cot', 'strand','warsong','agm','ai','matchresult','simcore','puzzles','coach','online','metadecks','starterdecks','raidrules', 'tests'];   // online: Spiegelung für den Gast (Regeltest #101 u. a.)
const CARD_TESTS = [89, 90, 92];   // gehen alle Karten durch, laufen deshalb in Teilen auf allen Workern

if (!isMainThread) {
    // Achtung: die Engine definiert eine globale Funktion "process" – Worker-API vorher sichern
    const port = parentPort, vm = require('vm');
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {};
    globalThis.localStorage = { getItem: () => null, setItem: () => {} };
    for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
    for (const f of fs.readdirSync(path.join(ROOT, 'js', 'coach'))) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', 'coach', f), 'utf8'), { filename: 'coach/' + f });   // Coach-Daten je Klasse (im Spiel erst bei Benutzung)
    const ids = Object.values(CARDS).filter(c => !c.isToken).map(c => c.id).sort((a, b) => a - b);
    port.on('message', task => {
        if (task.exit) { port.close(); return; }
        const pool = task.sample ? ids.filter((_, i) => i % task.sample[1] === task.sample[0]) : ids;
        globalThis.RULE_TEST_OPTS = { nums: task.nums, cardIds: task.chunk ? pool.filter((_, i) => i % task.chunk[1] === task.chunk[0]) : undefined };
        let res;
        try { res = runRuleTests(); } catch (e) { res = task.nums.map(num => ({ num, name: '?', ok: false, msg: 'Absturz: ' + e.message, ms: 0 })); }
        port.postMessage({ task, res });
    });
    port.postMessage({ ready: true });
    return;
}

// Changelog: jeder Eintrag vollständig (Deutsch, Englisch). Ein fehlendes Komma zwischen zwei Einträgen ergibt undefined – der Tab „Alle Änderungen“ stürzte ab
{ const C = require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'js', 'changelog.js'), 'utf8') + ';CHANGELOG'), bad = [];
  for (const [d, l] of C.days) for (let i = 0; i < l.length; i++) if (!l[i] || !l[i][0] || !l[i][1]) bad.push(`${d}, Eintrag ${i + 1}`);
  for (const k of ['top', 'fun']) for (let i = 0; i < C[k].length; i++) if (!C[k][i] || !C[k][i][1] || !C[k][i][2]) bad.push(`${k}, Eintrag ${i + 1}`);
  if (bad.length) { console.error('❌ js/changelog.js: leerer oder unvollständiger Eintrag (Komma vergessen?): ' + bad.join('; ')); process.exitCode = 1; } }
// Neuigkeiten-Punkt: changelog.js lädt im Spiel erst beim Klick, das Datum des neuesten Highlights steht deshalb in mainmenu.js (NEWS_LAST)
{ const top = (fs.readFileSync(path.join(ROOT, 'js', 'changelog.js'), 'utf8').match(/top:\s*\[\s*\['(\d{4}-\d\d-\d\d)'/) || [])[1];
  const nl = (fs.readFileSync(path.join(ROOT, 'js', 'mainmenu.js'), 'utf8').match(/const NEWS_LAST = '([^']*)'/) || [])[1];
  if (top !== nl) { console.error(`❌ NEWS_LAST in js/mainmenu.js ist '${nl}', neuestes Highlight in js/changelog.js ist '${top}' – bitte angleichen.`); process.exitCode = 1; } }
// Deutsche Kartentexte: gleiche Kosten, Zahlen und Symbole wie im englischen Text
{ const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'cardlangcheck.js')], { encoding: 'utf8' });
  if (r.status) { console.error('❌ js/cardlang_de.js:\n' + r.stdout + r.stderr); process.exitCode = 1; } }
// Kartenschmiede: jeder wählbare Rahmen und jedes Symbol hat seine Datei in forge/, jede Kombination übersteht CFD.fix
{ const vm = require('vm'), el = { getContext: () => ({ measureText: t => ({ width: t.length * 90 }) }) };
  const c = vm.createContext({ console, document: { createElement: () => el, fonts: { add() {} } }, Path2D: class {}, Image: class {}, FontFace: class {} });
  c.Uint8Array = Uint8Array; c.TextEncoder = TextEncoder;
  vm.runInContext(['cardforge_draw', 'cardforge_print'].map(f => fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8')).join('\n') + ';globalThis.CFD = CFD; globalThis.cpPdf = cpPdf;', c);
  const D = c.CFD, miss = new Set(), sym = [...D.DAMAGE, ...D.CLASSES_NEW, 'act', '->', 'basic', '3', 'X', 'health', 'armor', 'alliance', 'horde', 'both', 'monster', 'scourge'].map(x => '[' + x + ']').join(' ');
  for (const style of ['ud', 'cz']) for (const type of D.TYPES) for (const frame of [...D.FRAMES[style][type], 'quatsch']) for (const view of ['', 'ea', 'back']) for (const rail of D.RAILS[style]) for (const set of ['', ...D.SETS]) {
    const k = D.fix({ style, type, frame, view, rail, classes: [...(style === 'ud' ? D.CLASSES : D.CLASSES_NEW)], cost: '1', atk: '1', atkType: 'Chaos', hp: '1', armor: '', strike: '2', cap: '3', set, text: sym });
    if (!D.FRAMES[style][type].includes(k.frame)) miss.add('Rahmen ' + style + ' ' + type + ' ' + k.frame);
    for (const f of D.needs(k)) if (!fs.existsSync(path.join(ROOT, 'forge', f + '.webp'))) miss.add(f + '.webp');
  }
  // Kartenrand, Embleme, Wasserzeichen: Dateien da, Unpassendes fällt weg
  for (const style of ['ud', 'cz']) for (const type of D.TYPES) for (const frame of D.FRAMES[style][type]) for (const e of [...Object.keys(D.RAID), ...Object.keys(D.DUNGEON), 'quatsch']) {
    const k = D.fix({ style, type, frame, view: '', rail: 10, classes: [], cost: '', atk: '', hp: '1', armor: '', strike: '', cap: '', set: 'X', text: '', edge: e, emblem: e, mark: e });
    if (k.edge || k.emblem && !D.emblems(k).includes(k.emblem) || k.mark && !D.marks(k).includes(k.mark) || e === 'quatsch' && (k.emblem || k.mark)) miss.add('Emblem ' + [style, type, frame, e]);
    for (const f of D.needs(k)) if (!fs.existsSync(path.join(ROOT, 'forge', f + '.webp'))) miss.add(f + '.webp');
  }
  // Druckbogen: Verweistabelle des PDFs zeigt genau auf jedes Objekt, neun Karten je Seite
  for (const paper of ['a4', 'letter']) for (const n of [1, 9, 10, 28]) {
    const t = Buffer.from(c.cpPdf([1, 2].map(x => ({ data: new Uint8Array(50 * x).fill(65), w: 3, h: 4 })), Array.from({ length: n }, (_, i) => i % 2), paper, true)).toString('latin1');
    const xref = +/startxref\n(\d+)/.exec(t)[1], L = [...t.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map(m => +m[1]);
    if (!t.startsWith('xref', xref) || L.some((at, i) => !t.startsWith(`${i + 1} 0 obj`, at)) || +/\/Count (\d+)/.exec(t)[1] !== Math.ceil(n / 9) || (t.match(/ Do Q/g) || []).length !== n) miss.add('Druckbogen ' + paper + ' ' + n);
  }
  // Gedrehtes Artwork füllt sein Fenster immer ganz, auch am Anschlag
  for (const view of ['', 'ea']) for (const [iw, ih] of [[1600, 900], [600, 1400], [800, 800]]) for (let rot = -180; rot <= 180; rot += 15) for (const x of [-1, 0, 1]) for (const y of [-1, 1]) {
    const k = { style: 'ud', type: 'ally', view, art: { x, y, z: 1, rot } }, [bx, by, w, h] = D.artBox(k), f = D.artFit(k, iw, ih), co = Math.cos(f.r), si = Math.sin(f.r);
    for (const [px, py] of [[bx, by], [bx + w, by], [bx, by + h], [bx + w, by + h]]) { const dx = px - f.cx, dy = py - f.cy; if (Math.abs(dx * co + dy * si - f.ox) > f.dw / 2 + .01 || Math.abs(dy * co - dx * si - f.oy) > f.dh / 2 + .01) miss.add('leere Ecke bei Drehung ' + rot); }
  }
  if (miss.size) { console.error('❌ Kartenschmiede (fehlt in forge/ oder zeichnet falsch): ' + [...miss].join(', ')); process.exitCode = 1; } }
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const nW = Math.max(1, +(arg('--workers') || Math.max(1, os.cpus().length - 2)));
const src = fs.readFileSync(path.join(ROOT, 'js', 'tests.js'), 'utf8');
const body = src.slice(src.indexOf('function runRuleTests'), src.indexOf('\nfunction ', src.indexOf('function runRuleTests') + 10));
let nums = [...new Set([...body.matchAll(/\btest\((\d+),/g)].map(m => +m[1]))];   // doppelt vergebene Nummern (362–385, 460, 461) laufen gemeinsam
// Lange Tests (je > 10 s): laufen nur im vollen Test
const SLOW = [92, 63, 107, 96, 72, 41, 87];
const full = args.includes('--full') || !!arg('--only');
if (arg('--only')) { const o = arg('--only').split(',').map(Number); nums = nums.filter(n => o.includes(n)); }
else if (!full) nums = nums.filter(n => !SLOW.includes(n));
// Quick: #89 (Alle Karten spielen, mit Abstand der längste) nur als Stichprobe; Teil wechselt täglich, so sind nach 8 Tagen alle Karten dran
const SAMPLE = 8, sampleOff = Math.floor(Date.now() / 864e5) % SAMPLE;

// Aufgaben: lange Einzeltests zuerst (laufen sonst am Ende allein), dann die Kartentests in Teilen, dann der Rest
const parts = nW * 3, queue = [];
for (const n of SLOW) if (nums.includes(n) && !CARD_TESTS.includes(n)) queue.push({ nums: [n] });
for (const n of CARD_TESTS) if (nums.includes(n)) for (let k = 0; k < parts; k++) queue.push({ nums: [n], chunk: [k, parts], sample: !full && n === 89 ? [sampleOff, SAMPLE] : undefined });
for (const n of nums) if (!CARD_TESTS.includes(n) && !SLOW.includes(n)) queue.push({ nums: [n] });
const total = queue.length, t0 = Date.now(), out = [];
let done = 0, alive = 0;

const merge = () => {
    const by = new Map();
    for (const r of out) {
        const m = by.get(r.num);
        if (!m) { by.set(r.num, { ...r, fails: r.ok ? [] : [r.msg] }); continue; }
        m.ms += r.ms; if (!r.ok) { m.ok = false; m.fails.push(r.msg); }
    }
    return [...by.values()].sort((a, b) => a.num - b.num).map(r => ({ ...r, msg: r.ok ? 'OK' : r.fails.join(' | ') }));
};
const finish = () => {
    const r = merge();
    console.log(r.filter(t => t.ok).length + '/' + r.length + `   (${full ? 'voller Test' : `Quick-Test, #89 Karten-Stichprobe ${sampleOff + 1}/${SAMPLE}`}, ${((Date.now() - t0) / 1000).toFixed(1)} s, ${nW} Worker)`);
    r.filter(t => !t.ok).forEach(t => console.log('FAIL', t.num, t.name, t.msg));
    if (args.includes('--times')) r.slice().sort((a, b) => b.ms - a.ms).slice(0, 15).forEach(t => console.log(`${(t.ms / 1000).toFixed(1).padStart(7)} s  #${t.num} ${t.name.slice(0, 80)}`));
    process.exitCode = r.every(t => t.ok) && r.length === nums.length ? 0 : 1;
};
for (let i = 0; i < Math.min(nW, total); i++) {
    const w = new Worker(__filename); alive++;
    const next = () => { const t = queue.shift(); w.postMessage(t || { exit: true }); };
    w.on('message', m => {
        if (m.res) { out.push(...m.res); done++; if (process.stderr.isTTY) process.stderr.write(`\r${done}/${total} Aufgaben`); }
        next();
    });
    w.on('error', e => { console.error('Worker-Fehler:', e.message); process.exitCode = 1; });
    w.on('exit', () => { if (--alive === 0) { if (process.stderr.isTTY) process.stderr.write('\r'); finish(); } });
}
