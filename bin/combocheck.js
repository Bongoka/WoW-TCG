#!/usr/bin/env node
// Spielt die CPU ihre Combos? Auswertung eines Laufs von bin/metasim.js --decks (auch --ab paired|mirror) aus den Detail-Logs.
//   node bin/combocheck.js <ordner> [--report datei.md]
//   node bin/combocheck.js --list [--report datei.md]   Combo-Decks laut aiComboProfile: Meta-Decks (js/metadecks.js) und eigene Decks
//                                                      (bin/decks-sync.json) mit Stärke, Art, Schlüsselkarten und Meta-Winrate (schnelle Sim-KI)
// Je Testdeck und CPU-Variante (neu/alt): Siege, je eigenem Zug gespielte Karten der Combo-Art (Fähigkeiten, Quests …, laut
// aiComboProfile in ai.js), längste Kette je Partie, Züge mit 3+/5+ Combo-Karten, Payoffs (gespielt / als Ressource gelegt /
// liegen geblieben), Mehrfachangriffe eines Allys in einem Zug (Cerrik Blooddawn & Co.) und je Zug abgeschlossene Quests.
const PROC = process;
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), ARGV = PROC.argv.slice(2);
const arg = k => { const i = ARGV.indexOf(k); return i < 0 ? null : ARGV[i + 1]; };
const DIR = path.resolve(ARGV[0] || '.');
{
    const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
    const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + ' %' : '–';
if (ARGV.includes('--list')) { listDecks(); PROC.exit(0); }
const decks = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(DIR, 'decks.json'), 'utf8')).map(d => [d.key, d]));
const run = fs.existsSync(path.join(DIR, 'run.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'run.json'), 'utf8')) : null;
if (!run) { console.error('run.json fehlt (Lauf noch nicht fertig?)'); PROC.exit(1); }
const kindOf = (k, c) => !c ? false : k === 'Ability' ? c.type === 'Ability' : k === 'Ally' ? c.type === 'Ally' : k === 'Equipment' ? ['Weapon', 'Armor', 'Item'].includes(c.type)
    : k === 'Quest' ? c.type === 'Quest' : k === 'Card' ? !['Quest', 'Location', 'Hero'].includes(c.type) : false;
const byName = {}; for (const id in CARDS) if (!byName[CARDS[id].name]) byName[CARDS[id].name] = CARDS[id];
const agg = {};
for (const g of run.games) {
    if (!g.test || !g.file) continue;
    const key = g.test === 1 ? g.a : g.b, d = decks[key]; if (!d) continue;
    const prof = typeof aiComboProfile === 'function' ? aiComboProfile(d.hero, d.cards) : null;
    const kind = prof && prof.main || 'Ability';
    const payNames = new Set(prof ? Object.keys(prof.roles).filter(id => prof.roles[id].payoff || prof.roles[id].engine).map(id => CARDS[id].name) : []);
    const variant = g.variant === 'mirror' ? 'neu (Spiegel)' : g.variant === 'old' ? 'alt' : 'neu';
    const A = agg[d.name + ' · ' + variant] || (agg[d.name + ' · ' + variant] = { deck: d.name, variant, kind, games: 0, wins: 0, turns: 0, chain: [], t3: 0, t5: 0, quests: 0, qTurns: 0, multi: 0, pay: {}, kindPlayed: 0 });
    A.games++; if (g.winner === g.test) A.wins++;
    let txt; try { txt = fs.readFileSync(path.join(DIR, g.file), 'utf8'); } catch (e) { continue; }
    const me = 'P' + g.test; let active = null, perTurn = 0, best = 0, qThis = 0, atk = {};
    const endTurn = () => { if (active !== me) return; A.turns++; if (perTurn >= 3) A.t3++; if (perTurn >= 5) A.t5++; best = Math.max(best, perTurn); if (qThis >= 2) A.qTurns++; if (Object.values(atk).some(n => n >= 2)) A.multi++; };
    const P = n => A.pay[n] || (A.pay[n] = { played: 0, res: 0, drawn: 0 });
    for (const line of txt.split('\n')) {
        const t = /===== TURN \d+ · (P\d)/.exec(line);
        if (t) { endTurn(); active = t[1]; perTurn = 0; qThis = 0; atk = {}; continue; }
        const m = / act +(P\d) CPU P\d: (PLAY|RESOURCE face (?:up|down):|COMPLETE QUEST|ATTACK) (.+)$/.exec(line);
        if (m && m[1] === me) {
            const what = m[2], rest = m[3], name = rest.replace(/#.*$/, '').trim();
            if (what === 'PLAY') {
                const id = +((/ id (\d+)\]/.exec(rest) || [])[1] || 0), c = CARDS[id];
                if (active === me && kindOf(kind, c)) { perTurn++; A.kindPlayed++; }
                if (c && payNames.has(c.name)) P(c.name).played++;
            } else if (what.startsWith('RESOURCE')) { if (payNames.has(name)) P(name).res++; }
            else if (what === 'COMPLETE QUEST') { if (active === me) { qThis++; A.quests++; if (kind === 'Quest') { perTurn++; A.kindPlayed++; } } }
            else if (what === 'ATTACK' && active === me) { const u = (/^(.+?#\w+)/.exec(rest) || [])[1]; if (u) atk[u] = (atk[u] || 0) + 1; }
        }
        const dr = / evt +(P\d) drew P\d: (.+)#/.exec(line);
        if (dr && dr[1] === me && payNames.has(dr[2].trim())) P(dr[2].trim()).drawn++;
    }
    endTurn(); A.chain.push(best);
}
const L = ['# Combo-Auswertung', '', `Ordner: \`${path.relative(ROOT, DIR).replace(/\\/g, '/')}\` · ${run.games.length} Partien. Erzeugt von \`node bin/combocheck.js\`.`, '',
    '| Deck · CPU | Partien | Siege | Combo-Art | je Zug | längste Kette (Median/Max) | Züge 3+ | Züge 5+ | Quests je Zug | Mehrfachangriff |', '|---|---|---|---|---|---|---|---|---|---|'];
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
for (const [k, A] of Object.entries(agg).sort()) {
    L.push(`| ${k} | ${A.games} | ${pct(A.wins, A.games)} | ${A.kind} | ${(A.kindPlayed / Math.max(1, A.turns)).toFixed(2)} | ${med(A.chain)} / ${Math.max(0, ...A.chain)} | ${pct(A.t3, A.turns)} | ${pct(A.t5, A.turns)} | ${(A.quests / Math.max(1, A.turns)).toFixed(2)} | ${pct(A.multi, A.turns)} |`);
}
L.push('', '## Payoffs und Motoren (gezogen = gezogen oder Starthand; gespielt; als Ressource gelegt)', '');
for (const [k, A] of Object.entries(agg).sort()) {
    const rows = Object.entries(A.pay).sort((a, b) => b[1].drawn - a[1].drawn);
    if (rows.length) L.push(`- **${k}**: ` + rows.map(([n, e]) => `${n} ${e.drawn}/${e.played}/${e.res}`).join(', '));
}
const out = L.join('\n') + '\n';
if (arg('--report')) fs.writeFileSync(path.resolve(arg('--report')), out);
console.log(out);

// Liste der Combo-Decks (Meta-Decks + eigene Decks), Winrate aus dem neuesten vollen Meta-Lauf (run.json mit ≥ 5000 Partien)
function listDecks() {
    const F = fs.readFileSync(path.join(ROOT, 'js', 'features.js'), 'utf8');
    const grab = name => { const i = F.search(new RegExp('^(function|const|let) ' + name + '\\b', 'm')); const nl = F.indexOf('\n', i), line = F.slice(i, nl);
        if (!/\{\s*$/.test(line) || /^const/.test(line) && !/=>\s*\{\s*$/.test(line) && /;\s*$/.test(line)) return line; return F.slice(i, F.indexOf('\n}', i) + 2); };
    const code = ['DB_SET_CODES', 'dbLegal', 'DB_NAME_IDX', 'DB_NORM_PLAIN', 'dbNameOk', 'dbNameIndex', 'dbParseList', 'metaDeckBuild'].map(grab).join('\n').replace(/^(const|let) /gm, 'var ');
    vm.runInThisContext('var currentDeckBuilder = null; var dbHero = () => null; var dbDeckSpec = () => null;\n' + code + '\nglobalThis.metaDeckBuild = metaDeckBuild;', { filename: 'features-extract.js' });
    const base = path.join(ROOT, 'reports', 'logs', 'meta'); let wr = {};
    try {
        for (const d of fs.readdirSync(base).sort().reverse()) {
            const f = path.join(base, d, 'run.json'); if (!fs.existsSync(f) || fs.statSync(f).size < 2e6) continue;
            const r = JSON.parse(fs.readFileSync(f, 'utf8')); if (r.games.length < 5000) continue;
            for (const g of r.games) for (const [k, p] of [[g.a, 1], [g.b, 2]]) { const e = wr[k] || (wr[k] = { g: 0, w: 0 }); e.g++; if (g.winner === p) e.w++; }
            break;
        }
    } catch (e) { wr = {}; }
    const rows = [];
    for (const m of META_DECKS) { const d = metaDeckBuild(m); if (d) rows.push({ src: 'Meta', key: m.key, name: `${m.cls}: ${m.name}`, hero: d.hero, cards: d.cards }); }
    try { for (const u of JSON.parse(fs.readFileSync(path.join(ROOT, 'bin', 'decks-sync.json'), 'utf8')).decks) if (u.cards.length >= 40 && CARDS[u.hero]) rows.push({ src: 'eigen', key: u.name, name: `${u.class || CARDS[u.hero].class || 'Neutral'}: ${u.name}`, hero: u.hero, cards: u.cards }); } catch (e) {}
    const L = ['| Stärke | Art | Quelle | Deck | Held | Meta-WR | Payoffs / Motoren / Ermöglicher |', '|---|---|---|---|---|---|---|'];
    const out = rows.map(r => ({ r, p: aiComboProfile(r.hero, r.cards) })).filter(x => x.p).sort((a, b) => b.p.score - a.p.score);
    for (const { r, p } of out) {
        const names = role => [...new Set(Object.keys(p.roles).filter(id => p.roles[id][role]).map(id => CARDS[id].name))].join(', ') || '–';
        const w = wr[r.key];
        L.push(`| ${p.score.toFixed(2)} | ${p.main} | ${r.src} | ${r.name} | ${CARDS[r.hero].name} | ${w ? pct(w.w, w.g) : '–'} | ${names('payoff')} / ${names('engine')} / ${names('enabler')} |`);
    }
    const txt = L.join('\n') + `\n\n${out.length} von ${rows.length} Decks gelten als Combo-Decks (Stärke ≥ ${AI_COMBO_MIN}).\n`;
    if (arg('--report')) fs.writeFileSync(path.resolve(arg('--report')), txt);
    console.log(txt);
}
