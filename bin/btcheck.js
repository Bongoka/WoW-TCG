#!/usr/bin/env node
// Black-Temple-Prüfung: komplette Raids CPU gegen CPU, zählt je Raid-Karte gezogen/gespielt/aufgelöst/Kraft genutzt, prüft Invarianten der
// Raid-Regeln nach jeder Aktion und misst die Schwierigkeit (Schaden je Raider und Boss). Ausgabe: JSON-Zeile je Partie (für bin-interne Auswertung).
//   node bin/btcheck.js --seed 1 --n 3 --raiders 3 --life 1000 --mode normal --decks own|game|random --ki fast|search --ms 50000 [--boss 5] [--log DATEI]
//   --human raid|boss|all: Zufallsmensch (zufällige legale Aktionen und Antworten, dazu Sitztausch wie bei Hotseat/Online) statt CPU
//   --life: Lebenspunkte der Raider (0 = gedruckte), --boss N: beginnt bei Boss N, --ms: Zeitgrenze des ganzen Laufs
const _av = process.argv.slice(2), fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const FILES = eval(fs.readFileSync(path.join(__dirname, 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]);
const arg = (k, d) => { const i = _av.indexOf(k); return i < 0 ? d : _av[i + 1]; };
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.localStorage = { getItem: () => null, setItem: () => {} };
globalThis.addLog = () => {}; const _err = console.error, errs = []; console.error = (...a) => errs.push(a.map(String).join(' ').slice(0, 300));
// --real 1: Antworten der CPU mit der Zeitgrenze des Browsers (sonst rechnet sie außerhalb des Browsers bis zu zehnmal so lange)
for (const f of FILES) { let t = fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'); if (f === 'engine' && arg('--real')) t = t.replace(/RESPOND_COUNT = typeof document === 'undefined' && typeof importScripts === 'undefined'/, 'RESPOND_COUNT = false'); vm.runInThisContext(t, { filename: f + '.js' }); }
let own = []; try { const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'decks-sync.json'), 'utf8')); own = (Array.isArray(d) ? d : d.decks || Object.values(d)).filter(e => e && e.cards && e.cards.length >= 60 && e.cards.every(id => CARDS[id])); } catch (e) {}
globalThis.BTC = { arg, own, errs, out: x => console.log(JSON.stringify(x)), log: arg('--log') ? l => fs.appendFileSync(arg('--log'), l + '\n') : null };
vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'btcheck_run.js'), 'utf8'), { filename: 'btcheck_run.js' });
