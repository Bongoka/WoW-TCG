// Starterdecks fürs Spiel: liest docs/starter decks.txt (Decklisten von wowcards.info) und schreibt js/starterdecks.js.
// Aufruf: node bin/starterdecks.js   (meldet Karten, die es im Spiel nicht gibt)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const loose = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

const CATS = { 'CLASS STARTER 2013': 'class2013', 'CHAMPION DECKS': 'champion', 'CLASS STARTER 2011': 'class2011', 'CLASS STARTER 2010': 'class2010' };
const src = fs.readFileSync(path.join(ROOT, 'docs', 'starter decks.txt'), 'utf8').split(/\r?\n/);
const decks = []; let cat = null, d = null;
for (const l of src) {
    let m;
    if ((m = l.match(/^CATEGORY:\s*(.+)$/))) { cat = CATS[m[1].trim()]; if (!cat) throw new Error('Unbekannte Kategorie ' + m[1]); continue; }
    if ((m = l.match(/^Deck:\s*(.+?)\s*\(\d+ cards\)$/))) { decks.push(d = { cat, name: m[1], heroes: [], cards: [] }); continue; }
    if (d && (m = l.match(/^(\d+)x\s+(.+?)\s*\|\s*([^|]+?)\s*\|/))) {
        const name = m[2].replace(/"/g, '');                      // "Six-Shot" Salli Wolfstone → Six-Shot Salli Wolfstone
        if (/Hero$/.test(m[3])) d.heroes.push(name); else d.cards.push([+m[1], name]);
    }
}

// Spielkarten laden wie bin/ruletests.js (bis zu den Karteneffekten)
Object.assign(globalThis, { window: globalThis, alert: () => {}, addEventListener: () => {}, addLog: () => {}, localStorage: { getItem: () => null, setItem: () => {} } });
const files = JSON.parse(fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
for (const f of files.slice(0, files.indexOf('raid'))) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
const G = vm.runInThisContext('CARDS'), byName = new Map();
for (const c of Object.values(G)) if (!c.isToken) { const k = loose(c.name); (byName.get(k) || byName.set(k, []).get(k)).push(c); }

// Fremde Schreibweisen der Liste → Name im Spiel (Card Reference)
const ALIAS = { "Grak'tok": "Grag'tok", "Lu'ka the Wall": "Lu'ka de Wall" };
// Name im Spiel: „<Klasse> Starter <Jahr>“ bzw. „<Held> Champion“ (zum Finden per Suche); Fraktion steht auf der Box und im Filter
const DNAME = x => x.cat === 'champion' ? `${x.name} Champion` : `${x.name.replace(/^(Alliance|Horde) /, '')} Starter ${x.cat.slice(5)}`;
const fix = n => ALIAS[n] || n;
let miss = 0;
const out = [];
for (const x of decks) {
    // Class Starter 2010: zwei Helden, 31 Karten (halbes Deck) – je Held ein Deck
    for (const h of x.heroes) {
        const lost = [...(byName.has(loose(fix(h))) ? [] : [h]), ...x.cards.filter(([, n]) => !byName.has(loose(fix(n)))).map(([, n]) => n)];
        if (lost.length) { miss += lost.length; console.log(`${x.cat} ${x.name} (${h}): fehlt ${lost.join(', ')}`); }
        const key = `${x.cat}-${loose(x.heroes.length > 1 ? x.name + '-' + h : x.name)}`;
        out.push({ key, cat: x.cat, name: DNAME(x), hero: fix(h), cards: x.cards.map(([q, n]) => `${q} ${fix(n)}`).join('\n') });
    }
}
const js = ['// Starterdecks (Klassen-Starter 2010, 2011 und 2013, Champion-Decks) aus docs/starter decks.txt (wowcards.info).',
    `// Erzeugt von \`node bin/starterdecks.js\` am ${new Date().toISOString().slice(0, 10)}, nicht von Hand ändern.`,
    '// cards: Deckliste im Format des Deck-Builder-Imports. Class Starter 2010 sind halbe Decks (31 Karten) mit zwei Helden: je Held ein Eintrag.',
    'const STARTER_DECKS = [', ...out.map(o => '    ' + JSON.stringify(o) + ','), '];', ''];
fs.writeFileSync(path.join(ROOT, 'js', 'starterdecks.js'), js.join('\n'));
console.log(`${out.length} Decks -> js/starterdecks.js, ${miss} fehlende Karten`);
