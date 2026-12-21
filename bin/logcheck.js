#!/usr/bin/env node
// Auswertung der Detail-Logs (js/gamelog.js): Regelverstöße, Fehler, verdächtige Karten, CPU-Schwächen.
//   node bin/logcheck.js                 alle gespeicherten Partien in reports/logs/ (gespielt im Browser über localhost)
//   node bin/logcheck.js --last [N]      nur die neuesten N Logs (Standard 1) – nach einer Bug-Meldung des Nutzers
//   node bin/logcheck.js --file <pfad>   eine bestimmte Datei
//   node bin/logcheck.js --dir <ordner>  alle Logs eines Ordners (z. B. nach mehreren parallelen --sim-Läufen)
//   --report <datei>                     Bericht woandershin schreiben (parallele Läufe überschreiben sich sonst)
//   --out <ordner>                       --sim: Logs dorthin statt nach reports/logs/sim/
//   --decks starter|tourney|mix|random   --sim: Deck-Pool – Starterdecks (GAME_DECKS, Standard), Turnier-Decks aller Sets
//                                        (js/tourneydecks.js), beide gemischt oder Zufallsdecks beliebiger Helden (alle Sets, simcore.js)
//   node bin/logcheck.js --sim N         N neue CPU-gegen-CPU-Partien in Node mit Detail-Log spielen (reports/logs/sim/) und auswerten
//                                        --search: volle CPU-Suche wie im Browser (langsam), sonst die schnelle Sim-KI
//                                        --seed S: Zufall festlegen (gleiche Partien reproduzieren)
// Bericht: reports/logcheck.md (alles), Konsole: Zusammenfassung. Exit-Code 1 bei Fehlern/Regelverstößen (für Skripte).
const ARGV = process.argv.slice(2), PROC = process;
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), LOGDIR = path.join(ROOT, 'reports', 'logs');
const arg = k => { const i = ARGV.indexOf(k); return i < 0 ? null : (ARGV[i + 1] && !ARGV[i + 1].startsWith('--') ? ARGV[i + 1] : ''); };
const out = s => PROC.stdout.write(s + '\n');

// ---------------------------------------------------------------- Partien in Node spielen (Detail-Log wie im Browser)
function simulate(n, seed0, search) {
    const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
    const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]);
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
    globalThis.localStorage = { getItem: () => null, setItem: () => {} };
    for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
    const dir = arg('--out') ? path.resolve(arg('--out')) : path.join(LOGDIR, 'sim'); fs.mkdirSync(dir, { recursive: true });
    const starter = GAME_DECKS.filter(d => d && d.hero && d.cards && d.cards.length >= 30), files = [];
    const pool = arg('--decks') || 'starter', decks = pool === 'starter' ? starter : pool === 'tourney' ? tourneyDecks() : pool === 'random' ? null : starter.concat(tourneyDecks());
    const heroes = pool === 'random' ? Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken && !c.masterHero && legalCardsFor(c.id).length >= 40) : null;
    const pickDeck = () => { if (decks) return decks[Math.floor(Math.random() * decks.length)]; const h = heroes[Math.floor(Math.random() * heroes.length)]; return { ...randomLegalDeck(h.id), id: 'random_' + h.id }; };
    for (let i = 0; i < n; i++) {
        const seed = seed0 + i; Math.random = seededRandom(seed);
        const a = pickDeck(), b = pickDeck();
        const s = newGameState(a.hero, a.cards, b.hero, b.cards); s.real = true; s.humans = [];
        globalThis.G = s;
        dealOpeningHands(s);
        for (const pid of [1, 2]) if (aiWantsMulligan(s, pid)) doMulligan(s, pid);
        s._batch = []; let guard = 0, turns = 0;
        const pick = pid => search ? searchBestAction(s, pid, 'normal') : fastAiAction(s, pid);
        try {
            while (!s.gameOver && turns < 40 && guard < 4000) {
                const pid = s.activePlayer; let steps = 0;
                while (!s.gameOver && steps < 25 && guard++ < 4000) {
                    if (s.pending) { autoResolve(s); continue; }
                    const dec = pick(pid); if (!dec || !dec.action) { if (search && typeof AI_LAST_PASS !== 'undefined' && AI_LAST_PASS && steps < 25) dlog(s, 'ai', `CPU P${pid} ends turn (no action better than passing)\n` + AI_LAST_PASS.map(x => `      ${x.s.toFixed(2).padStart(9)} (now ${x.now.toFixed(2)})  ${x.d}`).join('\n'), { pid }); break; }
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
        const g = DLOG.cur, name = `sim_${String(seed).padStart(5, '0')}_${a.id}_vs_${b.id}.txt`.replace(/[^A-Za-z0-9_.-]/g, '-');
        fs.writeFileSync(path.join(dir, name), dlogText(g, { full: true }));
        files.push(path.join(dir, name));
        PROC.stderr.write(`\rSim ${i + 1}/${n}`);
    }
    PROC.stderr.write('\n');
    return files;
}

// Turnier-Decks wie in der Deck-Rangliste (features.js tourneySimDecks): Parser aus features.js herauslösen (die Datei braucht das DOM)
function tourneyDecks() {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', 'tourneydecks.js'), 'utf8').replace(/^const TOURNEY_DECKS/m, 'globalThis.TOURNEY_DECKS'));
    const F = fs.readFileSync(path.join(ROOT, 'js', 'features.js'), 'utf8');
    const grab = name => {                                                      // eine Top-Level-Definition samt Rumpf
        const i = F.search(new RegExp('^(function|const|let) ' + name + '\\b', 'm')); if (i < 0) throw new Error('features.js: ' + name + ' fehlt');
        const nl = F.indexOf('\n', i), line = F.slice(i, nl);
        if (!/\{\s*$/.test(line) || /^const/.test(line) && !/=>\s*\{\s*$/.test(line) && /;\s*$/.test(line)) return line;
        const end = F.indexOf('\n}', i); return F.slice(i, end + 2);
    };
    const code = ['DB_SET_CODES', 'dbLegal', 'DB_NAME_IDX', 'DB_NORM_PLAIN', 'dbNameOk', 'dbNameIndex', 'dbParseList', 'TOURNEY_NAMES', 'tourneyMissing', 'tourneyHead', 'tourneySimDecks'].map(grab).join('\n')
        .replace(/^(const|let) /gm, 'var ');
    vm.runInThisContext('var currentDeckBuilder = null; var dbHero = () => null; var dbDeckSpec = () => null;\n' + code + '\nglobalThis.tourneySimDecks = tourneySimDecks;', { filename: 'features-extract.js' });
    return tourneySimDecks().filter(d => d.cards.length >= 30);
}

// ---------------------------------------------------------------- Text-Log einlesen
// Zeilenformat (gamelog.js dlRowText): "   12.3s T 4 main   act   P2 text…"; Folgezeilen ohne Kopf gehören zur Zeile davor
const ROW = /^\s*([\d.]+)s T\s*(\d+) (.{6}) (\S+)\s+(P\d+| {2}) (.*)$/;
function parse(file) {
    const txt = fs.readFileSync(file, 'utf8'), rows = [], head = [];
    let inHead = true;
    for (const line of txt.split(/\r?\n/)) {
        const m = ROW.exec(line);
        if (m) { inHead = false; rows.push({ t: +m[1], n: +m[2], ph: m[3].trim(), c: m[4], pid: m[5].trim() ? +m[5].slice(1) : 0, m: m[6], i: rows.length }); continue; }
        if (inHead) head.push(line); else if (rows.length && line.trim()) rows[rows.length - 1].m += '\n' + line;
    }
    return { file, name: path.basename(file), head: head.join('\n'), rows };
}
const noUid = s => s.replace(/#[a-z0-9_]{2,4}\b/gi, '');

// ---------------------------------------------------------------- Auswertungen
function analyze(games) {
    const R = { problems: [], bugs: [], effects: {}, cpu: { endTurns: 0, passPlayable: 0, noResource: 0, idleAttackers: 0, ex: [] }, attacks: { won: 0, lost: 0, traded: 0, none: 0, lostEx: [] }, slow: [], games: [] };
    const humanOf = g => { const h = g.head.match(/humans \[([^\]]*)\]/); return h ? h[1].split(',').filter(Boolean).map(Number) : []; };
    for (const gf of games) {                                                        // Pfade werden erst hier gelesen: 10 000 Logs passen nicht gleichzeitig in den Speicher
        const g = typeof gf === 'string' ? parse(gf) : gf;
        const rows = g.rows, humans = humanOf(g), end = rows.filter(r => r.c === 'end')[0];
        R.games.push({ name: g.name, turns: rows.length ? rows[rows.length - 1].n : 0, end: end ? end.m.split('\n')[0] : 'no end (aborted?)', mode: (g.head.match(/mode (\S+)/) || [])[1] || '?' });
        for (const r of rows) {
            const where = `${g.name} T${r.n}`;
            if (r.c === 'err' || r.c === 'rule!') R.problems.push({ kind: r.c === 'err' ? 'error' : 'rule', where, m: r.m.split('\n').slice(0, 4).join(' | ') });
            if (r.c === 'rej' && !humans.includes(r.pid)) R.problems.push({ kind: 'cpu-illegal', where, m: r.m });
            if (r.c === 'BUG') R.bugs.push({ where, m: r.m });
        }
        // Gespielte Karten / Kräfte / Auslöser ohne sichtbare Wirkung (Kandidaten für fehlerhafte Karten)
        for (let i = 0; i < rows.length; i++) {
            const r = rows[i]; if (r.c !== 'res') continue;
            const m = /RESOLVE link \d+: P\d+ (card|power|trigger|reward) (.*)$/.exec(r.m.split('\n')[0]); if (!m || /marked interrupted/.test(r.m)) continue;
            const key = m[1] + ' ' + noUid(m[2]).replace(/ -> .*$/, '').replace(/ X=\d+/, '').trim();
            let eff = false;
            for (let j = i + 1; j < rows.length; j++) {
                const x = rows[j];
                if (x.c === 'res' || x.c === 'act' || x.c === 'turn' || (x.c === 'prio' && j > i + 1) || x.c === 'phase') break;
                if (x.c === 'diff' || x.c === 'dmg' || x.c === 'ask' || x.c === 'pick' || x.c === 'chain' || (x.c === 'log' && !/^(▶|⚡)/.test(x.m)) || (x.c === 'evt' && !/^\s*(targeted|cardPlayed)/.test(x.m))) { eff = true; break; }
            }
            const e = R.effects[key] || (R.effects[key] = { n: 0, none: 0, ex: null });
            e.n++; if (!eff) { e.none++; if (!e.ex) e.ex = `${g.name} T${r.n}`; }
        }
        // CPU: Zugende mit ungenutzten Möglichkeiten
        for (const r of rows) {
            if (r.c !== 'act' || !/^CPU P\d+: END TURN/.test(r.m)) continue;
            R.cpu.endTurns++;
            const u = /ready res (\d+), playable (\d+), attacks (\d+)/.exec(r.m); if (!u) continue;
            const [rdy, play, att] = [+u[1], +u[2], +u[3]];
            const ni = /; non-instant (\d+)/.exec(r.m), sorc = ni ? +ni[1] : null;   // neuere Logs: nur Nicht-Instants zählen (Instants hält die CPU absichtlich zurück)
            if (sorc !== null ? sorc > 0 && rdy >= 1 : play > 0 && rdy >= 1) { R.cpu.passPlayable++; if (R.cpu.ex.length < 15) R.cpu.ex.push(`${g.name} T${r.n}: ${r.m.replace(/^.*unused: /, '')}`); }
            if (/resource not placed/.test(r.m)) R.cpu.noResource++;
            if (att > 0) R.cpu.idleAttackers++;
        }
        // Angriffe der CPU: Ausgang (Angreifer/Verteidiger verlassen das Spiel)
        for (let i = 0; i < rows.length; i++) {
            const r = rows[i]; const m = /^CPU P\d+: ATTACK (.+?) -> (.+)$/.exec(r.m); if (r.c !== 'act' || !m) continue;
            let aLeft = false, dLeft = false, def = m[2];
            for (let j = i + 1; j < rows.length && !(rows[j].c === 'act' && j > i); j++) {
                const x = rows[j], pr = x.c === 'log' && /^🛡 (.+) (protects|schützt)$/.exec(x.m);
                if (pr) { def = pr[1]; continue; }                                    // Protector fängt den Angriff ab: er ist der Verteidiger
                if (x.c !== 'diff') continue;
                if (x.m.startsWith('- ' + m[1] + ' left')) aLeft = true;
                if (noUid(x.m).startsWith('- ' + noUid(def) + ' left')) dLeft = true;
            }
            if (aLeft && dLeft) R.attacks.traded++; else if (dLeft) R.attacks.won++; else if (aLeft) { R.attacks.lost++; if (R.attacks.lostEx.length < 15) R.attacks.lostEx.push(`${g.name} T${r.n}: ${noUid(m[1])} -> ${noUid(m[2])}${def !== m[2] ? ' (Protector ' + noUid(def) + ')' : ''}`); } else R.attacks.none++;
        }
        // Lange Pausen (Browser-Logs: CPU-Denkzeit, hängende Animationen)
        for (let i = 1; i < rows.length; i++) if (rows[i].t - rows[i - 1].t > 8 && !humans.includes(rows[i].pid)) R.slow.push(`${g.name} T${rows[i].n}: ${(rows[i].t - rows[i - 1].t).toFixed(1)} s vor "${rows[i].m.split('\n')[0].slice(0, 90)}"`);
    }
    return R;
}

function report(R) {
    const L = [], pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
    L.push(`# Log-Auswertung (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, '', `${R.games.length} Partie(n). Erzeugt von \`node bin/logcheck.js ${ARGV.join(' ')}\`.`, '');
    L.push('## Fehler und Regelverstöße', '');
    if (!R.problems.length) L.push('Keine.');
    const byMsg = {}; for (const p of R.problems) { const k = p.kind + ' ' + noUid(p.m).replace(/\d+/g, 'N'); (byMsg[k] = byMsg[k] || []).push(p); }
    for (const k of Object.keys(byMsg).sort((a, b) => byMsg[b].length - byMsg[a].length)) { const l = byMsg[k]; L.push(`- **${l[0].kind}** ×${l.length}: ${l[0].m}  \n  z. B. ${l.slice(0, 3).map(p => p.where).join(', ')}`); }
    L.push('', '## Vom Spieler markierte Bugs (🐞)', '');
    if (!R.bugs.length) L.push('Keine.'); else R.bugs.forEach(b => L.push(`- ${b.where}: ${b.m.split('\n')[0]}`));
    L.push('', '## Karten/Kräfte ohne sichtbare Wirkung beim Auflösen', '', 'Kandidaten für falsch umgesetzte Karten (oder Wirkung ohne Ziel/Bedingung). Nur Einträge, die mindestens zweimal und überwiegend wirkungslos aufgelöst wurden.', '');
    const eff = Object.entries(R.effects).filter(([, e]) => e.n >= 2 && e.none / e.n >= 0.5).sort((a, b) => b[1].none - a[1].none);
    if (!eff.length) L.push('Keine.'); else eff.slice(0, 60).forEach(([k, e]) => L.push(`- ${k}: ${e.none}/${e.n} ohne Wirkung (z. B. ${e.ex})`));
    L.push('', '## CPU', '');
    const c = R.cpu, a = R.attacks, at = a.won + a.lost + a.traded + a.none;
    L.push(`- Zugenden: ${c.endTurns}; davon mit spielbarer Karte und bereiten Ressourcen: ${c.passPlayable} (${pct(c.passPlayable, c.endTurns)}); ohne gelegte Ressource: ${c.noResource} (${pct(c.noResource, c.endTurns)}); mit möglichem Angriff (ATK > 0): ${c.idleAttackers} (${pct(c.idleAttackers, c.endTurns)})`);
    L.push(`- Angriffe: ${at}; Verteidiger fällt: ${a.won} (${pct(a.won, at)}), Tausch: ${a.traded}, nur Angreifer fällt: ${a.lost} (${pct(a.lost, at)}), keiner fällt: ${a.none}`);
    if (c.ex.length) { L.push('', 'Zugende trotz spielbarer Karten (Beispiele – im Log die `ai`-Zeilen davor ansehen):'); c.ex.forEach(x => L.push('  - ' + x)); }
    if (a.lostEx.length) { L.push('', 'Verlorene Angriffe (Angreifer fällt, Verteidiger überlebt):'); a.lostEx.forEach(x => L.push('  - ' + x)); }
    if (R.slow.length) { L.push('', '## Lange Pausen (> 8 s)', ''); R.slow.slice(0, 20).forEach(x => L.push('- ' + x)); }
    L.push('', '## Partien', '');
    const odd = g => !/^GAME OVER/.test(g.end);                                             // viele Partien (--dir mit Simulationen): nur die ohne regulären Sieger
    if (R.games.length > 200) L.push(`${R.games.length} Partien, davon ohne regulären Sieger (Zeitlimit, Abbruch): ${R.games.filter(odd).length}`, '');
    (R.games.length > 200 ? R.games.filter(odd).slice(0, 200) : R.games).forEach(g => L.push(`- ${g.name} (${g.mode}, ${g.turns} Züge): ${g.end}`));
    return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- Ablauf
let files = [];
if (arg('--sim') !== null) files = simulate(+(arg('--sim') || 10), +(arg('--seed') || Date.now() % 100000), ARGV.includes('--search'));
else if (arg('--file')) files = [path.resolve(arg('--file'))];
else if (arg('--dir')) { const d = path.resolve(arg('--dir')); files = fs.readdirSync(d).filter(f => f.endsWith('.txt') && f !== 'progress.txt').map(f => path.join(d, f)); }
else {
    const all = fs.existsSync(LOGDIR) ? fs.readdirSync(LOGDIR).filter(f => f.endsWith('.txt')).map(f => path.join(LOGDIR, f)) : [];
    all.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    files = arg('--last') !== null ? all.slice(0, +(arg('--last') || 1)) : all;
}
if (!files.length) { out('Keine Logs gefunden (reports/logs/*.txt). Im Browser über localhost spielen oder --sim N.'); PROC.exit(0); }
const R = analyze(files);
const md = report(R);
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
const REP = arg('--report') ? path.resolve(arg('--report')) : path.join(ROOT, 'reports', 'logcheck.md');
fs.writeFileSync(REP, md);
const eff = Object.values(R.effects).filter(e => e.n >= 2 && e.none / e.n >= 0.5).length;
out(`${files.length} Partie(n): ${R.problems.filter(p => p.kind === 'error').length} Fehler, ${R.problems.filter(p => p.kind === 'rule').length} Regelverstöße, ${R.problems.filter(p => p.kind === 'cpu-illegal').length} unerlaubte CPU-Aktionen, ${R.bugs.length} markierte Bugs, ${eff} Karten ohne Wirkung, CPU-Zugende mit spielbaren Karten ${R.cpu.passPlayable}/${R.cpu.endTurns}`);
out('Bericht: ' + path.relative(ROOT, REP));
PROC.exitCode = R.problems.length ? 1 : 0;
