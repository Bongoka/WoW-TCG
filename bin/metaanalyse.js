#!/usr/bin/env node
// Auswertung eines Laufs von bin/metasim.js: Balance (Klassen, Fraktionen, Decks, Startspieler), CPU-Bewertung
// (evaluateState zu Zugbeginn gegen den späteren Sieger), Karten (gezogen / gespielt / als Ressource / nie gespielt),
// Abstürze, Zeitlimits. Fehler, Regelverstöße, Karten ohne Wirkung und CPU-Zugenden prüft bin/logcheck.js --dir <ordner>.
//   node bin/metaanalyse.js [ordner]     Standard: neuester Ordner in reports/logs/meta/
//   --report <datei>                     Standard reports/meta_analyse.md
const PROC = process;
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), ARGV = PROC.argv.slice(2);
const arg = k => { const i = ARGV.indexOf(k); return i < 0 ? null : ARGV[i + 1]; };
const base = path.join(ROOT, 'reports', 'logs', 'meta');
const DIR = ARGV[0] && !ARGV[0].startsWith('--') ? path.resolve(ARGV[0]) : path.join(base, fs.readdirSync(base).filter(d => fs.existsSync(path.join(base, d, 'decks.json'))).sort().pop());
// Lauf noch nicht fertig (kein run.json): nur der Karten-Teil aus den schon geschriebenen Logs
const run = fs.existsSync(path.join(DIR, 'run.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'run.json'), 'utf8')) : { games: [], secs: 0, seed: '?', stopped: 'läuft noch – nur Karten aus den fertigen Logs' };
const decks = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(DIR, 'decks.json'), 'utf8')).map(d => [d.key, d]));
const G = run.games, N = G.length;
const pct = (a, b, d = 1) => b ? (100 * a / b).toFixed(d) + ' %' : '–';
const L = [];
L.push(`# Meta-Deck-Simulation – Auswertung`, '', `Ordner: \`${path.relative(ROOT, DIR).replace(/\\/g, '/')}\` · ${N} Partien${run.stopped ? ` (${run.stopped})` : ''} · ${(run.secs / 60).toFixed(0)} min · Seed ${run.seed}. Erzeugt von \`node bin/metaanalyse.js\`.`, '');

if (N) {
// ---------------------------------------------------------------- Überblick
const tmo = G.filter(g => g.timeout), crash = G.filter(g => g.crash), dropped = G.filter(g => g.dropped);
const turns = G.map(g => g.turns).sort((a, b) => a - b), med = a => a[Math.floor(a.length / 2)];
L.push('## Überblick', '');
L.push(`- Startspieler gewinnt: ${pct(G.filter(g => g.winner === 1).length, N)}`);
L.push(`- Züge je Partie: Median ${med(turns)}, 10 % ≤ ${turns[Math.floor(N * .1)]}, 90 % ≤ ${turns[Math.floor(N * .9)]}`);
L.push(`- Zeit-/Zuglimit (nach Leben gewertet): ${tmo.length} (${pct(tmo.length, N)})${tmo.length ? ' – z. B. ' + tmo.slice(0, 5).map(g => g.file).join(', ') : ''}`);
L.push(`- Abstürze: ${crash.length}${crash.length ? ' – ' + crash.slice(0, 5).map(g => `${g.file}: ${String(g.crash).split('\n')[0]}`).join('; ') : ''}`);
L.push(`- Logs mit abgeschnittenen Zeilen (> 60 000): ${dropped.length}`);
L.push(`- Rechenzeit je Partie: Median ${(med(G.map(g => g.ms).sort((a, b) => a - b)) / 1000).toFixed(1)} s, langsamste: ${[...G].sort((a, b) => b.ms - a.ms).slice(0, 3).map(g => `${g.file} (${(g.ms / 1000).toFixed(0)} s)`).join(', ')}`, '');

// ---------------------------------------------------------------- Balance
const side = []; for (const g of G) { side.push({ d: decks[g.a], won: g.winner === 1, g, pid: 1 }, { d: decks[g.b], won: g.winner === 2, g, pid: 2 }); }
const group = f => { const o = {}; for (const x of side) { const k = f(x); const e = o[k] || (o[k] = { g: 0, w: 0, t: 0 }); e.g++; if (x.won) e.w++; e.t += x.g.turns; } return Object.entries(o).sort((a, b) => b[1].w / b[1].g - a[1].w / a[1].g); };
L.push('## Balance', '');
L.push('### Klassen', '', '| Klasse | Spiele | Winrate | Ø Züge |', '|---|---|---|---|');
group(x => x.d.cls).forEach(([k, e]) => L.push(`| ${k} | ${e.g} | ${pct(e.w, e.g)} | ${(e.t / e.g).toFixed(1)} |`));
L.push('', '### Fraktionen', '', '| Fraktion | Spiele | Winrate |', '|---|---|---|');
group(x => x.d.faction).forEach(([k, e]) => L.push(`| ${k} | ${e.g} | ${pct(e.w, e.g)} |`));
const dk = group(x => x.d.key), wrs = dk.map(([, e]) => e.w / e.g), mean = wrs.reduce((a, b) => a + b, 0) / wrs.length;
const sd = Math.sqrt(wrs.reduce((a, b) => a + (b - mean) ** 2, 0) / wrs.length), gPer = dk.length ? dk[0][1].g : 0, noise = Math.sqrt(.25 / Math.max(1, gPer));
L.push('', `### Decks`, '', `Streuung der Deck-Winrates: ${(sd * 100).toFixed(1)} Prozentpunkte (reiner Zufall bei ${gPer} Spielen je Deck: ~${(noise * 100).toFixed(1)}). Echte Stärkeunterschiede ≈ ${(Math.sqrt(Math.max(0, sd * sd - noise * noise)) * 100).toFixed(1)} Punkte.`, '');
const row = ([k, e]) => `| ${decks[k].name} | ${decks[k].hero ? '' : ''}${e.g} | ${pct(e.w, e.g)} | ${(e.t / e.g).toFixed(1)} |`;
L.push('Beste 15:', '', '| Deck | Spiele | Winrate | Ø Züge |', '|---|---|---|---|', ...dk.slice(0, 15).map(row));
L.push('', 'Schwächste 15:', '', '| Deck | Spiele | Winrate | Ø Züge |', '|---|---|---|---|', ...dk.slice(-15).reverse().map(row), '');

// ---------------------------------------------------------------- CPU-Bewertung: sagt evaluateState den Sieger voraus?
// ev je Partie: [Zug, Zugspieler, Wert für P1, Wert für P2] zu jedem Zugbeginn. d = Wert P1 − Wert P2 (> 0: P1 vorn).
L.push('## CPU-Bewertung (evaluateState)', '', 'Zu jedem Zugbeginn bewerten beide Seiten die Lage. Liegt die Seite vorn, die später gewinnt? Trefferquote je Zug (50 % = Münzwurf). Partien mit Zeitlimit zählen nicht.', '');
const evAt = (g, t) => { for (const e of g.ev || []) if (e[0] >= t) return e; return null; };
const fair = G.filter(g => !g.timeout && g.ev && g.ev.length);
L.push('| ab Zug | Partien | Trefferquote | bei klarer Führung (oberes Drittel) |', '|---|---|---|---|');
for (const t of [2, 4, 6, 8, 10, 12, 15, 20]) {
    const xs = fair.map(g => { const e = evAt(g, t); return e && { d: e[2] - e[3], w: g.winner }; }).filter(Boolean).filter(x => x.d !== 0);
    if (xs.length < 30) continue;
    const hit = x => (x.d > 0) === (x.w === 1), cut = [...xs].map(x => Math.abs(x.d)).sort((a, b) => a - b)[Math.floor(xs.length * 2 / 3)];
    const big = xs.filter(x => Math.abs(x.d) >= cut);
    L.push(`| ${t} | ${xs.length} | ${pct(xs.filter(hit).length, xs.length)} | ${pct(big.filter(hit).length, big.length)} |`);
}
// Fehleinschätzungen: der spätere Verlierer lag zwei Züge vor dem Ende klar vorn – je Sieger-Deck gezählt (welche Pläne sieht die Bewertung nicht?)
const late = fair.map(g => { const ev = g.ev, end = ev[ev.length - 1][0], e = ev.filter(x => x[0] <= end - 2).pop(); return e && { g, d: e[2] - e[3] }; }).filter(Boolean);   // Zugnummern wie im Log (s.turn)
const scale = [...late].map(x => Math.abs(x.d)).sort((a, b) => a - b)[Math.floor(late.length / 2)] || 1;
const wrong = late.filter(x => (x.d > 0) !== (x.g.winner === 1) && Math.abs(x.d) >= scale);
L.push('', `Zwei Züge vor Spielende lag der spätere Verlierer deutlich vorn (|d| ≥ Median ${scale.toFixed(1)}): ${wrong.length} von ${late.length} Partien (${pct(wrong.length, late.length)}).`, '');
const byWin = {}; for (const x of wrong) { const k = x.g.winner === 1 ? x.g.a : x.g.b; byWin[k] = (byWin[k] || 0) + 1; }
const winsOf = {}; for (const g of fair) { const k = g.winner === 1 ? g.a : g.b; winsOf[k] = (winsOf[k] || 0) + 1; }
const surp = Object.entries(byWin).filter(([k]) => winsOf[k] >= 20).map(([k, n]) => [k, n, n / winsOf[k]]).sort((a, b) => b[2] - a[2]).slice(0, 15);
if (surp.length) {
    L.push('Siegerdecks, deren Siege die Bewertung am häufigsten nicht kommen sah (Anteil ihrer Siege):', '', '| Deck | überraschende Siege | Anteil |', '|---|---|---|');
    surp.forEach(([k, n, r]) => L.push(`| ${decks[k].name} | ${n} von ${winsOf[k]} | ${pct(r, 1, 0)} |`));
    L.push('', 'Beispiele: ' + wrong.sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 8).map(x => `${x.g.file} (d ${x.d.toFixed(1)}, Sieger P${x.g.winner})`).join(', '), '');
}

}
// ---------------------------------------------------------------- Karten: gezogen / gespielt / Ressource (aus den Logs)
// Kartentypen aus dem Spiel (Quests und Locations werden offen als Ressource gelegt, nicht „gespielt“)
{
    const vm = require('vm'), src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
    globalThis.window = globalThis; globalThis.localStorage = { getItem: () => null, setItem: () => {} }; globalThis.addEventListener = () => {};
    for (const f of eval(src.match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => /^(i18n_en|i18n|utils|cards\d*)$/.test(f))) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
}
const TYPE = {}; for (const c of Object.values(CARDS)) if (!TYPE[c.name]) TYPE[c.name] = c.type;
const C = {};   // Name → { drawn, played, res, resUp, quest, inDeck }
const card = n => C[n] || (C[n] = { drawn: 0, played: 0, res: 0, resUp: 0, quest: 0, inDeck: 0 });
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.txt') && f !== 'progress.txt');
const reDraw = / evt +P\d drew P\d: (.+)#[a-z0-9]{2,4}$/, rePlay = / act +P\d (?:CPU|human) P\d: PLAY (.+?)#[a-z0-9]{2,4} \[/, reRes = / act +P\d (?:CPU|human) P\d: RESOURCE face (up|down): (.+?)#[a-z0-9]{2,4}/, reQuest = / act +P\d (?:CPU|human) P\d: COMPLETE QUEST (.+?)#[a-z0-9]{2,4}/;
const reDeck = /^ {3}decklist \(hidden P\d\): (.*)$/;
let k = 0;
for (const f of files) {
    const txt = fs.readFileSync(path.join(DIR, f), 'utf8');
    for (const line of txt.split('\n')) {
        let m;
        if ((m = reDraw.exec(line.trimEnd()))) card(m[1]).drawn++;
        else if ((m = rePlay.exec(line))) card(m[1]).played++;
        else if ((m = reRes.exec(line))) { const e = card(m[2]); e.res++; if (m[1] === 'up') e.resUp++; }
        else if ((m = reQuest.exec(line))) card(m[1]).quest++;
        else if ((m = reDeck.exec(line))) for (const part of m[1].split(/, (?=\d+x )/)) { const q = /^(\d+)x (.+)$/.exec(part.trim()); if (q) card(q[2]).inDeck++; }
    }
    if (++k % 500 === 0) PROC.stderr.write(`\rLogs ${k}/${files.length}`);
}
PROC.stderr.write('\n');
const all = Object.entries(C).filter(([, e]) => e.inDeck), isRes = n => ['Quest', 'Location'].includes(TYPE[n]);
const list = all.filter(([n]) => !isRes(n));
L.push('## Karten', '', `Aus den Logs: gezogen (inkl. Starthand und Mulligan), gespielt (von der CPU ausgespielt), als Ressource gelegt. ${all.length} verschiedene Karten in den Decks, davon ${all.length - list.length} Quests/Locations (eigener Abschnitt).`, '');
const never = list.filter(([, e]) => e.drawn >= 10 && e.played === 0).sort((a, b) => b[1].drawn - a[1].drawn);
L.push(`### Nie gespielt (mindestens 10× gezogen) – ${never.length}`, '', 'Kandidaten für fehlende KI-Unterstützung, unspielbare Bedingungen oder Karten, die nur als Ressource taugen.', '', '| Karte | Decks | gezogen | als Ressource | sonst liegen geblieben |', '|---|---|---|---|---|');
never.forEach(([n, e]) => L.push(`| ${n} (${TYPE[n] || '?'}) | ${e.inDeck} | ${e.drawn} | ${e.res} | ${Math.max(0, e.drawn - e.res)} |`));
const rare = list.filter(([, e]) => e.drawn >= 40 && e.played > 0 && e.played / e.drawn < .12).sort((a, b) => a[1].played / a[1].drawn - b[1].played / b[1].drawn);
L.push('', `### Selten gespielt (< 12 % der gezogenen, mindestens 40× gezogen) – ${rare.length}`, '', '| Karte | gezogen | gespielt | als Ressource |', '|---|---|---|---|');
rare.slice(0, 60).forEach(([n, e]) => L.push(`| ${n} (${TYPE[n] || '?'}) | ${e.drawn} | ${e.played} (${pct(e.played, e.drawn, 0)}) | ${e.res} (${pct(e.res, e.drawn, 0)}) |`));
const neverDrawn = list.filter(([, e]) => e.drawn < 10 && e.played === 0 && e.inDeck >= 10);
if (neverDrawn.length) L.push('', `Selten gezogen und nie gespielt (zu wenig Daten): ${neverDrawn.map(([n]) => n).join(', ')}`);
// Quests: offen gelegt gegen abgeschlossen (CPU schließt sie nicht ab → Bedingung unerfüllbar, KI-Lücke oder Fehler)
const qs = all.filter(([n, e]) => TYPE[n] === 'Quest' && e.resUp >= 10).map(([n, e]) => [n, e, e.quest / e.resUp]).sort((a, b) => a[2] - b[2]);
L.push('', `### Quests: offen gelegt / abgeschlossen (mindestens 10× gelegt) – ${qs.length}`, '', 'Sortiert nach Abschlussquote, die niedrigsten zuerst.', '', '| Quest | offen gelegt | abgeschlossen | Quote |', '|---|---|---|---|');
qs.forEach(([n, e, r]) => L.push(`| ${n} | ${e.resUp} | ${e.quest} | ${pct(r, 1, 0)} |`));
// Quests: abgeschlossen (aus run.json)
const qc = {}; for (const g of G) for (const pid of [1, 2]) for (const [id, n] of Object.entries(g.completed[pid] || {})) qc[id] = (qc[id] || 0) + n;
if (N) L.push('', `Abgeschlossene Quests gesamt: ${Object.values(qc).reduce((a, b) => a + b, 0)} (${Object.keys(qc).length} verschiedene).`, '');

const REP = arg('--report') ? path.resolve(arg('--report')) : path.join(ROOT, 'reports', 'meta_analyse.md');
fs.writeFileSync(REP, L.join('\n') + '\n');
PROC.stdout.write(`Bericht: ${path.relative(ROOT, REP)} (${N || files.length} Partien, ${never.length} nie gespielte Karten)\n`);
