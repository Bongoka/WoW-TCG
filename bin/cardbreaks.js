// Absätze der gedruckten Karten für die Kartenschmiede: vergleicht jeden Kartentext mit der Card Reference (dort steht <p>)
// und schreibt js/cardforge_breaks.js. Nach neuen Sets erneut laufen lassen:  node bin/cardbreaks.js [--liste]
//   --liste   Karten zeigen, deren Absätze sich nicht zuordnen ließen
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..'), LIST = process.argv.includes('--liste');
globalThis.window = globalThis; globalThis.alert = globalThis.addEventListener = globalThis.addLog = () => {}; globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
for (const f of /const FILES = \[([^\]]*)\]/.exec(read('bin/ruletests.js'))[1].match(/'[^']+'/g).map(x => x.slice(1, -1)).filter(f => f !== 'tests')) vm.runInThisContext(read('js/' + f + '.js'), { filename: f + '.js' });

const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").replace(/[“”"]/g, '').toLowerCase().trim();
const words = s => [...s.matchAll(/[\p{L}\p{N}'’]+/gu)].map(m => ({ t: norm(m[0]), a: m.index, b: m.index + m[0].length }));

// Card Reference: Name → Texte
const REF = new Map(), HEAD = /^(.+?)(?:, [^()]*)? \([A-Z][^()]*-\s?\d+[A-Z]?[^()]*\)$/, TYPE = /^(?:(?:Arena|Scourge|Instant|Master|Monster|Basic) )*(?:Hero|Ally|Ability|Equipment|Quest|Location)\b/;
for (const f of ['docs/wow_ocr_130305.txt', 'docs/wow_ocr_110329.txt', 'docs/wow_ocr_magtheridon_raid.txt', 'docs/wow_ocr_black_temple_raid.txt', 'docs/wow_ocr_cot.txt']) {
    const L = read(f).split(/\r?\n/); let cur = null;
    const put = () => { if (cur && cur.text.length) { const t = cur.text.join(' ').replace(/\s+/g, ' ').trim(); for (const n of cur.names) { if (!REF.has(n)) REF.set(n, []); REF.get(n).push(t); } } cur = null; };
    for (let i = 0; i < L.length; i++) {
        const m = HEAD.exec(L[i]);
        if (m && TYPE.test(L[i + 1] || '')) { put(); const full = L[i].replace(/ \([^()]*\)$/, '').split(', '); cur = { names: full.map((x, k) => norm(full.slice(0, k + 1).join(', '))), text: [] }; i++; } else if (cur && L[i].trim()) cur.text.push(L[i].trim());
    }
    put();
}
// Karten ohne Eintrag in der Card Reference (Fan-Sets): Absätze nach dem Muster der gedruckten Karten
const KW = "(?:Protector|Elusive|Ferocity|Stealth|Untargetable|Long-Range|Diplomacy|Conspicuous|Assault|Mend|Smash|Sabotage|Inspire|Empower|Stash|Delve|Find Treasure|Shadowmeld|Berserking|War Stomp|Hardiness|Escape Artist|Will of the Forsaken|Dual[ -]Wield|Thrown|Vigilance|Harmonize|Paragon|Bloodrush|Time is Money|Spellshield|Inner Peace|Absorb|Preparation)", KWS = `${KW}(?: \\d+)?(?:, ${KW}(?: \\d+)?)*\\.?(?: \\([^()]*[a-z]{3}[^()]*\\))?`;
const REQ = String.raw`[^.:()]{2,60}(?:Hero Required|Reputation|Talent)\.?(?: \([^()]*[a-z]{3}[^()]*\))?`;
function guess(t) {
    const at = new Set(), add = re => { for (const m of t.matchAll(re)) at.add(m.index + m[0].length); };
    let i = 0; for (const re of [new RegExp(`^${REQ} (?=\\S)`), new RegExp(`^${KWS} (?=[A-Z\\[]|\\((?:\\d|X))`), new RegExp(`^${KWS} (?=[A-Z\\[]|\\((?:\\d|X))`)]) { const m = re.exec(t.slice(i)); if (m) at.add(i += m[0].length); }
    add(/\S (?=(?:Ongoing|Reward|Deckbuilding):)/g); add(/[.)] (?=\[Basic\])/g);
    add(/[.)] (?=(?:When|Whenever|At the (?:start|end) of)\b)/g); add(/\. (?=[^.]*? >>>)/g); add(/[.)] (?=\[[A-Z][\w ]+\] Hero:)/g);
    return [...at];
}
// Wörter beider Texte einander zuordnen (längste gemeinsame Folge)
function align(A, B) {
    const n = A.length, m = B.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), to = new Array(n).fill(-1);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = A[i].t === B[j].t ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    for (let i = 0, j = 0; i < n && j < m;) if (A[i].t === B[j].t && D[i][j] === D[i + 1][j + 1] + 1) to[i++] = j++; else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
    return { to, same: D[0][0] };
}
const dot = (c, W, j) => /\.\s/.test(c.text.slice(W[j - 1].b, W[j].a));
const out = [], miss = [], none = []; // Deutsche Kartentexte (¶ = Absatz) als zweite Quelle, wenn beide Fassungen gleich viele Sätze haben
const DE = {};
for (const m of read('js/cardlang_de_94.js').matchAll(/^(\w+)\|[^|\n]*\|(.*)$/gm)) DE['94:' + m[1]] = m[2].replace(/[*_]/g, '');
const SENT = /[.)“”"]\s+(?=[\p{Lu}\[({„“"])/gu;
function fromGerman(c) {
    const d = DE[(c.set || 1) + ':' + c.num]; if (!d || !d.includes('¶')) return [];
    const cut = s => [...s.matchAll(SENT)].map(m => m.index + m[0].length), D = cut(d.replace(/¶/g, ' ')), E = cut(c.text); if (D.length !== E.length) return [];
    return [...d.matchAll(/¶/g)].map(m => E[D.indexOf(m.index + 1)]).filter(x => x > 0);
}
function byGuess(c, de) {
    const W = words(c.text), key = new RegExp(`(?:^|\\W)${KW}(?: \\d+)?$`), g = [...new Set([...guess(c.text), ...(de ? fromGerman(c) : [])])].sort((a, b) => a - b).map(x => W.findIndex(w => w.a >= x)).filter(j => j > 0)
        .map(j => dot(c, W, j) && W[j - 1].b < 30 && key.test(c.text.slice(0, W[j - 1].b)) ? -j : j);
    if (g.length) out.push(c.id + ':' + [...new Set(g)].join(','));
}
const ex = []; let hit = 0, extra = 0, lost = 0, all = 0, withP = 0;
for (const c of Object.values(CARDS)) {
    if (c.isToken || !c.text) continue; all++;
    const refs = REF.get(norm(c.name)); if (!refs) { none.push(c); byGuess(c, true); continue; }
    const W = words(c.text); let best = null;
    for (const r of refs) { const R = words(r.replace(/<p>/g, '   ')), al = align(R, W), q = al.same * 2 / (R.length + W.length || 1); if (!best || q > best.q + .001) best = { q, same: al.same / (W.length || 1), r, R, to: al.to }; }
    if (!best || !best.r.includes('<p>')) continue; if (best.same < .6) { miss.push([c, best.r]); byGuess(c); continue; } withP++;
    const br = []; let bad = false;
    for (const m of best.r.matchAll(/<p>/g)) {
        const i = best.R.findIndex(w => w.a > m.index); if (i < 1) continue;
        const p = best.to[i - 1], n = best.to[i], end = k => /[.!)"”:]\s/.test(c.text.slice(W[k - 1].b, W[k].a + 0)) || /\s/.test(c.text.slice(W[k - 1].b, W[k].a));
        let j = n > 0 ? n : p >= 0 ? p + 1 : -1;
        if (n > 0 && p >= 0 && n !== p + 1 && !/[.!)]/.test(c.text.slice(W[n - 1].b, W[n].a))) j = p + 1;   // Erinnerungstext dazwischen
        if (j < 1 || j >= W.length || !end(j)) { bad = true; continue; }
        br.push(dot(c, W, j) && /[\w']\s*$/.test(best.r.slice(0, m.index)) ? -j : j);            // Minus: der Punkt davor ist nicht gedruckt
    }
    { const g = new Set(guess(c.text).map(x => W.findIndex(w => w.a >= x))), b = new Set(br.map(Math.abs)); for (const x of g) b.has(x) ? hit++ : (extra++, extra % 25 || ex.push('+ ' + c.name + ': ' + c.text.slice(0, W[x].a) + ' || ' + c.text.slice(W[x].a))); for (const x of b) if (!g.has(x)) { lost++; lost % 12 || ex.push('- ' + c.name + ': ' + c.text.slice(0, W[x].a) + ' || ' + c.text.slice(W[x].a)); } }
    if (bad) miss.push([c, best.r]); if (br.length) out.push(c.id + ':' + [...new Set(br)].join(',')); else byGuess(c);
}
const file = `// Erzeugt von bin/cardbreaks.js – nicht von Hand ändern. Kartennummer:Absatz vor Wort n (Minus = der Punkt davor entfällt)\nconst CF_BREAKS = '${out.join(';')}';\n`;
fs.writeFileSync(path.join(ROOT, 'js/cardforge_breaks.js'), file);
console.log(`${all} Karten mit Text, ${withP} laut Card Reference mit Absätzen, ${out.length} zugeordnet, ${miss.length} unklar, ${none.length} nicht in der Card Reference, ${(file.length / 1024).toFixed(0)} KB`);
if (LIST) { console.log('Muster', hit, extra, lost, ex.join('\n')); for (const [c, r] of miss) console.log(`\n${c.id} ${c.name}\n  Spiel: ${c.text}\n  Karte: ${r}`); console.log('\nNicht gefunden: ' + none.map(c => c.name + ' [' + (c.set || 1) + ']').join(' | ')); }
