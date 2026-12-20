#!/usr/bin/env node
// Daten für den Deck-Coach und das Auto-Auffüllen (js/coach/<klasse>.js, eine Datei je Klasse, nicht von Hand ändern):
// je Klasse, wie verbreitet eine Karte ist, und welche Karten auffällig oft mit ihr im selben Deck liegen.
// Quellen: die Constructed-Decks von wow.tcgbrowser.com (reports/tcgbrowser/decks.jsonl, Format laut formate.json aus
// bin/tcgbanalyze.js) und die Turnierdecks (js/tourneydecks.js, höheres Gewicht). Decks mit Fan-Karten (Epoche 2,
// setEra in utils.js) zählen nicht; Decks nach 2013 halb.
//   node bin/coachdata.js            schreibt js/coach/<klasse>.js (das Spiel lädt nur die Datei der gerade gebrauchten Klasse)
//   --min N    Karte braucht in der Klasse mindestens N (gewichtete) Decks (Standard 8)
//   --top N    höchstens N Karten je Klasse (nach Verbreitung, Standard 450)
//   --partner N  Partner je Karte (Standard 12)
// Partner-Wert = P(B | A im Deck) − P(B) innerhalb der Klasse: wie viel häufiger B neben A liegt als in einem beliebigen
// Deck dieser Klasse. So kommen echte Paare nach oben und nicht die Karten, die ohnehin überall liegen.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ARGV = process.argv.slice(2);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i >= 0 && ARGV[i + 1] != null ? ARGV[i + 1] : d; };
const MIN = +arg('--min', 8), TOP = +arg('--top', 450), NPART = +arg('--partner', 12);
const W_TOURNEY = 4, W_LATE = 0.5;

// Nur die Kartendateien laden (wie bin/ruletests.js, ohne Engine)
globalThis.window = globalThis; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const FILES = eval(fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]);
for (const f of FILES.filter(f => /^(i18n_en|i18n|utils|gamelog|cards\d*|decks|tourneydecks)$/.test(f)).concat(FILES.includes('tourneydecks') ? [] : ['tourneydecks']))
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });

// Spielkarten nach Namen (früheste Epoche, CR 100.4: Exemplare zählen nach Namen)
const BY_NAME = new Map();
for (const c of Object.values(CARDS)) {
    if (c.isToken) continue;
    const k = dbNorm(c.name);
    if (!BY_NAME.has(k)) BY_NAME.set(k, c);
}
const era = c => cardEra(c);

// Decks sammeln: { cls, w, cards: Map(name → Exemplare) }
const decks = [];
function addDeck(heroName, list, w) {
    const hero = BY_NAME.get(dbNorm(heroName || ''));
    if (!hero || hero.type !== 'Hero' || !hero.class) return false;
    const cards = new Map();
    for (const [name, n] of list) {
        if (!(n > 0)) continue;
        const c = BY_NAME.get(dbNorm(name)); if (!c) continue;
        if (era(c) >= 2) return false;                                     // Fan-Karten: Deck zählt nicht
        if (c.type === 'Hero') continue;
        cards.set(c.name, (cards.get(c.name) || 0) + n);
    }
    if (era(hero) >= 2 || cards.size < 10) return false;
    decks.push({ cls: hero.class, w, cards });
    return true;
}
const TB = path.join(ROOT, 'reports', 'tcgbrowser');
const TCARDS = JSON.parse(fs.readFileSync(path.join(TB, 'cards.json'), 'utf8'));
const FMT = JSON.parse(fs.readFileSync(path.join(TB, 'formate.json'), 'utf8'));
let nWeb = 0;
for (const line of fs.readFileSync(path.join(TB, 'decks.jsonl'), 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let o; try { o = JSON.parse(line); } catch { continue; }
    const f = FMT[String(o.id)]; if (!f || f.f !== 'Constructed') continue;
    const list = Object.entries(o.c || {}).map(([id, n]) => [(TCARDS[id] || {}).name, n]).filter(x => x[0]);
    if (addDeck(f.hero, list, (f.year || 2013) <= 2013 ? 1 : W_LATE)) nWeb++;
}
let nT = 0;
for (const t of TOURNEY_DECKS) {
    const list = t.split('\n').map(l => l.match(/^(\d+)\s+(.+)$/)).filter(Boolean).map(m => [m[2].trim(), +m[1]]);
    const hero = list.map(x => BY_NAME.get(dbNorm(x[0]))).find(c => c && c.type === 'Hero');
    if (hero && addDeck(hero.name, list, W_TOURNEY)) nT++;
}

// Auswertung je Klasse
const out = { gen: new Date().toISOString().slice(0, 10), names: [], cls: {} };
const idx = new Map(); const id = n => { if (!idx.has(n)) { idx.set(n, out.names.length); out.names.push(n); } return idx.get(n); };
for (const cls of [...new Set(decks.map(d => d.cls))].sort()) {
    const D = decks.filter(d => d.cls === cls), W = D.reduce((a, d) => a + d.w, 0);
    const cnt = new Map(), copies = new Map();
    for (const d of D) for (const [n, k] of d.cards) { cnt.set(n, (cnt.get(n) || 0) + d.w); copies.set(n, (copies.get(n) || 0) + d.w * Math.min(4, k)); }
    const keep = [...cnt].filter(([, v]) => v >= MIN).sort((a, b) => b[1] - a[1]).slice(0, TOP).map(([n]) => n);
    const kIdx = new Map(keep.map((n, i) => [n, i])), K = keep.length;
    const pair = new Float64Array(K * K);
    for (const d of D) {
        const ix = [...d.cards.keys()].map(n => kIdx.get(n)).filter(i => i !== undefined);
        for (const a of ix) for (const b of ix) if (a !== b) pair[a * K + b] += d.w;
    }
    const pop = {}, part = {};
    keep.forEach((n, a) => {
        const p = cnt.get(n) / W;
        pop[id(n)] = [Math.round(p * 1000) / 10, Math.round(copies.get(n) / cnt.get(n) * 10) / 10];   // % der Decks, Ø Exemplare
        const ps = [];
        for (let b = 0; b < K; b++) {
            if (b === a || pair[a * K + b] < 3) continue;
            const s = pair[a * K + b] / cnt.get(n) - cnt.get(keep[b]) / W;
            if (s >= 0.1) ps.push([b, s]);
        }
        ps.sort((x, y) => y[1] - x[1]);
        if (ps.length) part[id(n)] = ps.slice(0, NPART).flatMap(([b, s]) => [id(keep[b]), Math.round(s * 100)]);
    });
    out.cls[cls] = { decks: Math.round(W), pop, part };
}
const head = `// Coach-Daten: Verbreitung und Partner je Klasse aus ${nWeb} Constructed-Decks (wow.tcgbrowser.com) und ${nT} Turnierdecks.\n`
    + `// Erzeugt von \`node bin/coachdata.js\` am ${out.gen} – nicht von Hand ändern.\n`
    + `// names: Kartennamen; pop[i] = [% der Decks, Ø Exemplare]; part[i] = [j, Wert in %-Punkten, …] (P(j|i) − P(j)).\n`;
// Je Klasse eine Datei mit eigener Namensliste (coach.js coachLoad/coachData)
const CDIR = path.join(ROOT, 'js', 'coach'); fs.mkdirSync(CDIR, { recursive: true });
let bytes = 0;
for (const [cls, c] of Object.entries(out.cls)) {
    const ix = new Map(), names = [], nid = i => { const n = out.names[i]; if (!ix.has(n)) { ix.set(n, names.length); names.push(n); } return ix.get(n); };
    const pop = {}, part = {};
    for (const i in c.pop) pop[nid(+i)] = c.pop[i];
    for (const i in c.part) { const a = c.part[i], o = []; for (let k = 0; k < a.length; k += 2) o.push(nid(a[k]), a[k + 1]); part[nid(+i)] = o; }
    const slug = cls.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const txt = head + `// Nur Klasse ${cls} (coach.js coachLoad lädt die Datei erst bei Benutzung).\n`
        + `(globalThis.COACH_CLS = globalThis.COACH_CLS || {})[${JSON.stringify(cls)}] = ${JSON.stringify({ gen: out.gen, decks: c.decks, names, pop, part })};\n`;
    fs.writeFileSync(path.join(CDIR, slug + '.js'), txt); bytes += txt.length;
}
console.log(`${nWeb} Web-Decks, ${nT} Turnierdecks, ${out.names.length} Karten, ${Math.round(bytes / 1024)} KB → js/coach/ (${Object.keys(out.cls).length} Klassen)`);
for (const [c, v] of Object.entries(out.cls)) console.log(`  ${c}: ${v.decks} Decks, ${Object.keys(v.pop).length} Karten, ${Object.keys(v.part).length} mit Partnern`);
