#!/usr/bin/env node
// Erzeugt js/profanity.js: Schimpfwort-Filter für öffentliche Namen (Public Decks: Deckname, Ersteller), genutzt vom Spiel
// (js/pubdecks.js) und vom Server (server/net/worker.js importiert die Datei).
//   node bin/profanitygen.js <ordner>     Ordner mit en.txt und de.txt aus der Liste LDNOOBW
//     (https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words, Dateien "en" und "de", CC BY 4.0)
// Dazu eigene Ergänzungen (EXTRA_*), harmlose Einträge der Liste fliegen raus (DROP). Wörter, die in Kartennamen vorkommen
// (z. B. „Bastard Sword“), sind automatisch ausgenommen – nach neuen Sets das Skript erneut laufen lassen.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DIR = process.argv[2];
if (!DIR || !fs.existsSync(path.join(DIR, 'en.txt'))) { console.error('Aufruf: node bin/profanitygen.js <ordner mit en.txt, de.txt>'); process.exit(1); }
{
    const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
    const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => /^(i18n|utils|cards\d*)$|^i18n_en$/.test(f));
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
}
// Harmlose oder für ein Kartenspiel normale Einträge der Liste (Kampf, Spielbegriffe, Alltagswörter)
const DROP = new Set(['domination', 'escort', 'suck', 'sucks', 'butt', 'how to kill', 'how to murder', 'tied up', 'taste my', 'tongue in a', 'big black',
    'hot chick', 'huge fat', 'tight white', 'girl on', 'girl on top', 'hard core', 'hardcore', 'xx', 'sexy', 'grope', 'bdsm', 'goodpoop', 'jelly donut',
    'nackt', 'popel', 'pinkeln', 'bonze', 'mufti', 'fratze', 'lümmel', 'reudig', 'kimme', 'rosette', 'ische', 'schnackeln', 'kacke', 'kacken', 'vollpfosten',
    'dominatrix', 'swinger', 'voyeur', 'eunuch', 'lolita', 'santorum', 'bastinado', 'birdlock', 'domination', 'scat', 'skeet', 'snatch', 'snowballing',
    'shrimping', 'humping', 'kinky', 'bondage', 'undressing', 'topless', 'busty', 'juggs', 'tushy', 'twinkie', 'xxx', 'porn', 'porno', 'mong']);
// Eigene Ergänzungen: ganze Wörter (auch mit Plural-s) und Wortgruppen
const EXTRA_W = ['nazi', 'nazis', 'hitler', 'heil hitler', 'sieg heil', 'kkk', 'retard', 'retarded', 'missgeburt', 'spast', 'spasti', 'mongo', 'judensau',
    'kanacke', 'wixer', 'wixxer', 'fick dich', 'fickdich', 'hurensohn', 'scheiss', 'scheisse', 'drecksau', 'schlampe', 'nutte', 'penner', 'opfer',
    'fck', 'fuk', 'fucker', 'stfu', 'dickhead', 'cocksucker', 'shithead', 'dumbass', 'jackass', 'porn', 'porno', 'pornos', 'sex', 'sexx',
    'puta', 'puto', 'hijo de puta', 'pendejo', 'cabron', 'maricon', 'gilipollas', 'mierda', 'cono', 'verga', 'chupapollas',
    'putain', 'pute', 'salope', 'connard', 'connasse', 'encule', 'nique ta mere', 'fils de pute', 'merde', 'pede', 'negre',
    'zigeuner', 'schwuchtel', 'tunte', 'transe', 'kinderficker', 'vergewaltig', 'vergewaltigung', 'rapist', 'raper'];
// Eindeutige Wortteile: auch in zusammengesetzten Wörtern („Scheißdeck“) und mit Abstand/Punkten zwischen den Buchstaben
const EXTRA_S = ['fuck', 'cunt', 'nigger', 'nigga', 'faggot', 'motherfuck', 'cocksuck', 'asshole', 'bitch', 'whore', 'dildo', 'pussy', 'penis', 'hitler',
    'wichs', 'wichser', 'fotze', 'hurensohn', 'arschloch', 'schwuchtel', 'ficken', 'fick', 'scheiss', 'scheis', 'kanake', 'kanacke', 'titten', 'missgeburt',
    'retard', 'schlampe', 'nutte', 'kinderficker', 'vergewaltig', 'judensau', 'pimmel', 'blowjob', 'cumshot', 'gangbang', 'bukkake', 'jizz', 'wank',
    'slut', 'shit', 'nazi', 'pedophil', 'paedophil', 'hurenkind', 'spast', 'arschficker', 'schwanzlutscher', 'wixer', 'wixxer', 'gilipollas', 'chupapollas',
    'putain', 'salope', 'connard', 'enculé'];

// --- Laufzeit-Code (steht so in js/profanity.js; hier auch für die Prüfung gegen Kartennamen) ---
const RUNTIME = String.raw`
// Kleinbuchstaben, ß → ss, ohne Akzente, Leetspeak (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s), alles andere = Leerzeichen
function profNorm(s) {
    const L = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
    return String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[0134578@$!|]/g, c => L[c]).replace(/[^a-z]+/g, ' ').trim();
}
const profR2 = t => t.replace(/(.)\1\1+/g, '$1$1');              // „fuuuck“ → „fuuck“, „asssshole“ → „asshole“
const profR1 = t => t.replace(/(.)\1+/g, '$1');                 // „fuuck“ → „fuck“ (nur gegen Wörter ohne doppelte Buchstaben)
let PROF = null;
function profInit() {
    if (PROF) return PROF;
    const W = new Set(), W1 = new Set(), P = [], S = [], S1 = [];
    for (const raw of PROF_W) { const w = profNorm(raw); if (!w) continue; if (w.includes(' ')) P.push(w); else { W.add(w); if (profR1(w) === w) W1.add(w); } }
    for (const raw of PROF_S) { const w = profNorm(raw).replace(/ /g, ''); if (!w) continue; S.push(w); if (profR1(w) === w) S1.push(w); }
    return (PROF = { W, W1, P, S, S1 });
}
// Treffer im Text (das gefundene Wort) oder null. Einzelbuchstaben hintereinander („f u c k“, „f.u.c.k“) zählen als ein Wort.
function profanityHit(text) {
    const { W, W1, P, S, S1 } = profInit(), n = profNorm(text); if (!n) return null;
    const toks = [];
    for (const t of n.split(' ')) { if (t.length === 1 && toks.length && toks[toks.length - 1].single) toks[toks.length - 1].t += t; else toks.push({ t, single: t.length === 1 }); }
    const sp = ' ' + toks.map(x => x.t).join(' ') + ' ';
    for (const p of P) if (sp.includes(' ' + p + ' ')) return p;
    for (const { t } of toks) {
        const a = profR2(t), b = profR1(t);
        for (const v of [t, a]) { if (W.has(v)) return v; if (v.length > 3 && v.endsWith('s') && W.has(v.slice(0, -1))) return v; }
        if (W1.has(b) || (b.endsWith('s') && W1.has(b.slice(0, -1)))) return b;
        for (const w of S) if (t.includes(w) || a.includes(w)) return w;
        for (const w of S1) if (b.includes(w)) return w;
    }
    return null;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { profanityHit, profNorm };
`;
vm.runInThisContext(RUNTIME.replace(/^if \(typeof module.*$/m, ''), { filename: 'profanity-runtime.js' });

const read = f => fs.existsSync(path.join(DIR, f)) ? fs.readFileSync(path.join(DIR, f), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean) : [];
const list = [...read('en.txt'), ...read('de.txt')].filter(w => !DROP.has(w.toLowerCase()) && !/^\W+$/.test(w));
// Kartennamen (alle Karten inkl. Helden): Wörter und Wortgruppen daraus sind nie verboten
const names = [...new Set(Object.values(CARDS).map(c => profNorm(c.name)).filter(Boolean))];
const nameToks = new Set(names.flatMap(n => n.split(' ')));
const nameText = ' ' + names.join(' | ') + ' ';
const dropped = [];
const words = [...new Set([...list, ...EXTRA_W].map(w => w.toLowerCase()))].filter(w => {
    const n = profNorm(w); if (!n) return false;
    const bad = n.includes(' ') ? nameText.includes(' ' + n + ' ') : nameToks.has(n) || nameToks.has(n + 's');
    if (bad) dropped.push(w); return !bad;
}).sort();
const subs = [...new Set(EXTRA_S.map(w => w.toLowerCase()))].filter(w => {
    const n = profNorm(w).replace(/ /g, '');
    const bad = [...nameToks].some(t => t.includes(n) || profR1(t).includes(profR1(n)) && profR1(n) === n);
    if (bad) dropped.push(w + ' (Wortteil)'); return !bad;
}).sort();
const q = a => a.map(w => JSON.stringify(w)).join(', ').replace(/(.{1,150})(, |$)/g, '\n    $1$2').trimEnd();
const out = `// Schimpfwort-Filter für öffentliche Namen (Public Decks: Deckname, Ersteller). Genutzt vom Spiel (js/pubdecks.js) und vom
// Server (server/net/worker.js importiert diese Datei). ERZEUGT von bin/profanitygen.js – dort ändern, nicht hier.
// Quelle: LDNOOBW, List of Dirty, Naughty, Obscene and Otherwise Bad Words (en, de; CC BY 4.0,
// https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) plus eigene Ergänzungen;
// Wörter aus Kartennamen sind ausgenommen. PROF_W: ganze Wörter/Wortgruppen, PROF_S: eindeutige Wortteile.
var PROF_W = [${q(words)}
];
var PROF_S = [${q(subs)}
];
${RUNTIME.trim()}
`;
fs.writeFileSync(path.join(ROOT, 'js', 'profanity.js'), out);
console.log(`js/profanity.js: ${words.length} Wörter, ${subs.length} Wortteile. Wegen Kartennamen ausgenommen: ${dropped.join(', ') || '–'}`);
