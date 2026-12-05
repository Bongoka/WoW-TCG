// Card Reference vom 05.03.2013 (alle Sets bis Timewalkers) → docs/wow_ocr_130305.txt im Zeilenformat, das bin/setgen.js liest
// (je Karte: Kopfzeile "Name, Kosten, Klassen (Codes)", Typzeile, Text mit <p>).
// Quelle: PDF "WOW TCG Official Card Reference 03-05-2013.pdf", mit pdftotext (ohne -layout) in Text gewandelt.
//   node bin/ocr2013.js <pdftotext.txt>      → schreibt die Datei und prüft gegen docs/wow_ocr_110329.txt (gleiche Karten)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const src = process.argv[2];
if (!src) { console.log('node bin/ocr2013.js <pdftotext.txt>'); process.exit(1); }

const TYPE_WORDS = '(?:(?:Arena|Scourge|Instant|Master|Monster|Basic)\\s+)*(?:Hero|Ally|Ability|Equipment|Quest|Location)\\b';
const CODE_PART = /^([A-Z][A-Za-z'’ ]*?)\s*-?\s*(\d+)\s*(EA|[A-Z])?$/;
const parseCodes = inner => {
    const out = [];
    // fehlendes Komma zwischen zwei Codes ("Alliance Hunter-2C Azeroth-36C")
    for (const p of inner.replace(/(-\s*\d+(?:\s*EA|[A-Z])?)\s+(?=[A-Z][a-z])/g, '$1, ').split(/,\s*/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean)) {
        const m = p.match(CODE_PART); if (!m) return null;
        if (m[3] === 'EA') continue;                                    // Extended Art = gleiche Karte
        out.push(`${m[1].trim()}-${m[2]}${m[3] || ''}`);
    }
    return out.length ? [...new Set(out)] : null;
};

// 1. Zeilen säubern und zu Einträgen verbinden
let lines = fs.readFileSync(src, 'utf8').split(/\r?\n/).map(l => l.replace(/\f/g, '').trim().replace(/(\([A-Z][^()\]]*-\d+[A-Z]?)\]/g, '$1)'))   // Druckfehler "(Dungeon Treasure-30E]"
    .filter(l => l && !/^WoW TCG OCR - /.test(l) && !/^\d+ \/ \d+$/.test(l) && !/^World of Warcraft Trading Card Game Official Card Reference$/.test(l) && !/^Updated March/.test(l));
const bal = l => (l.match(/\(/g) || []).length - (l.match(/\)/g) || []).length;
const merged = [];
for (let i = 0; i < lines.length; i++) {
    let l = lines[i];
    while (bal(l) > 0 && i + 1 < lines.length && bal(l) + bal(lines[i + 1]) >= 0 && !/\)\s*$/.test(l)) l += ' ' + lines[++i];
    merged.push(l);
}
// Zwei Karten in einer Zeile ("… hero or ally. Shock of the Elements, 2, Shaman (Throne-73C) Instant Ability--…"): nach Satzende bzw.
// Typzeile trennen, wenn dort ein gültiger Kopf (Name ohne Klammern/Symbole, gültige Codes) mit Typzeile beginnt
const MID_HEAD = new RegExp(`^([A-Z"][^()\\[\\]<>:—]{0,80}?)\\s*\\(([^()]*\\d[^()]*)\\)\\s*(?:${TYPE_WORDS}|See\\s)`);
for (let i = 0; i < merged.length; i++) {
    const l = merged[i], re = /(?:[.)"\]!?]|\bHealth|\bStrike|\bDEF) (?=[A-Z"])/g; let m;
    const own = l.match(MID_HEAD); if (own && parseCodes(own[2])) re.lastIndex = own[0].length;   // nie im eigenen Kopf ("Backstab" Bindo, Lt. Commander)
    while ((m = re.exec(l))) {
        const at = m.index + m[0].length, h = l.slice(at).match(MID_HEAD);
        if (h && /, /.test(h[1]) && !/--/.test(h[1]) && parseCodes(h[2])) { merged.splice(i, 1, l.slice(0, at).trim(), l.slice(at)); break; }
    }
}
// Kopfzeile allein, Typzeile erst in der nächsten Zeile ("Primal Strike, 1, Shaman (…, Twilight-83C)" / "Instant Ability--Enhancement …")
const HEAD_ONLY = /^(.+?)\s*\(([^()]*\d[^()]*)\)\s*$/, TYPE_START = new RegExp(`^${TYPE_WORDS}`);
for (let i = merged.length - 2; i >= 0; i--) { const m = merged[i].match(HEAD_ONLY); if (m && parseCodes(m[2]) && TYPE_START.test(merged[i + 1])) merged.splice(i, 2, merged[i] + ' ' + merged[i + 1]); }
const START = new RegExp(`^(.+?)\\s*\\(([^()]*\\d[^()]*)\\)\\s*(${TYPE_WORDS}|See\\s)`);
const isStart = l => { const m = l.match(START); return m && parseCodes(m[2]); };
const entries = [];
for (const l of merged) {
    if (isStart(l) || !entries.length) entries.push(l);
    else entries[entries.length - 1] += (/[A-Za-z]-$/.test(entries[entries.length - 1]) && /^[A-Z]/.test(l) ? '' : ' ') + l;
}

// 2. Untertypen der Fähigkeiten aus der alten Card Reference (Wörterbuch für das Ende der Typzeile)
const { parseOCR } = require('./setgen.js');
const old = parseOCR();
const SUB = new Set(['Combo', 'Poison', 'Totem', 'Trap', 'Aura', 'Seal', 'Blessing', 'Curse', 'Sting', 'Aspect', 'Form', 'Stance', 'Shout', 'Presence', 'Holy', 'Shadow', 'Discipline', 'Arcane', 'Fire', 'Frost', 'Feral', 'Balance', 'Restoration', 'Beast', 'Mastery', 'Marksmanship', 'Survival', 'Protection', 'Retribution', 'Combat', 'Assassination', 'Subtlety', 'Elemental', 'Enhancement', 'Affliction', 'Demonology', 'Destruction', 'Arms', 'Fury', 'Blood', 'Unholy']);
for (const c of old) { const m = c.typeLine.match(/Ability—(.*)$/); if (m) for (const w of m[1].split(/\s+/)) if (w) SUB.add(w); }

const warn = [];
// 3. Eintrag → Kopf / Codes / Typzeile / Text
function split(e) {
    e = e.replace(/\s+/g, ' ').replace(/--/g, '—');
    const m = e.match(START.source.replace('^(.+?)', '^(.+?)') && START); if (!m) return null;
    const head = m[1].trim(), codes = parseCodes(m[2]);
    let rest = e.slice(m.index + m[0].length - m[3].length).trim();
    if (/^See /.test(rest)) return { head, codes, see: true };
    let tl, mm;
    const upTo = re => { const x = rest.match(re); return x ? x[0] : null; };
    const pre = (rest.match(/^(?:(?:Arena|Scourge|Instant|Master|Monster|Basic)\s+)*/) || [''])[0], core = rest.slice(pre.length);
    if (/^(?:Hero|Ally|Ability Ally|Equipment Ally)—/.test(core)) tl = upTo(/^.*?\bHealth\b\]?/) || (/^Hero—/.test(core) && upTo(/^.*?, \d+(?= \[)/));
    else if (/^Equipment—(?:1H |2H )?Weapon—/.test(core)) { tl = upTo(/^.*?\bStrike\b/); const h = upTo(/^.*?\bHealth\b/); if (h && (!tl || h.length < tl.length)) tl = h, warn.push(head + ': Waffe mit «Health» (Druckfehler der Card Reference)'); }
    else if (/^Equipment—Armor/.test(core)) tl = upTo(/^.*?\bDEF\b/);
    else if (/^Equipment—Item/.test(core)) tl = upTo(/^.*?Equipment—Item[^()<]*?\(\d\)(?:, \d+ DEF)?/) || upTo(/^.*?Equipment—Item(?:—[A-Z][a-z]+)?(?:, [A-Z][a-z]+)*/);   // nicht über <p> hinweg (Throwing Starfish), Untertyp "—Potion"
    else if (/^Ability(?:—|\s|$)/.test(core)) {
        // erster Untertyp immer, weitere bis zum ersten Wort, das keiner ist ("Frost Talent", "Traitor (…)", "Finishing Move" beginnen schon den Text)
        const words = core.split(' ');
        let n = 1;
        if (/—/.test(words[0])) {
            const stop = i => !SUB.has(words[i].replace(/,$/, '')) || /^(Talent|Hero|Move|Reputation)$/.test(words[i + 1] || '') || /^\(/.test(words[i + 1] || '') || words[i] === 'Finishing' || /,$/.test(words[i - 1]);
            if (!/,$/.test(words[0])) while (n < words.length && !stop(n)) n++;
        }
        tl = pre + words.slice(0, n).join(' ');
        const lim = rest.slice(tl.length).match(/^,?\s*[A-Z][A-Za-z ]*? \(\d\)(?:, \d+ Health)?(?! *(?:,|>>>))/);   // ", Aspect (1)" / ", Earth Totem (1), 1 Health"
        if (lim && /,$/.test(tl) || lim && /^,/.test(lim[0])) tl = tl + lim[0];
        tl = tl.replace(/,$/, '');
    } else if (/^(?:Quest|Location)\b/.test(core)) tl = upTo(/^.*?(?:Quest|Location)(?:—[A-Z][a-z]+)?(?: \(\d\)(?! *(?:,|>>>)))?/);
    if (!tl) return { head, codes, bad: 'Typzeile' };
    return { head, codes, typeLine: tl.trim(), text: rest.slice(tl.length).replace(/^,\s*/, '').trim() };
}
const out = [], bad = [];
for (const e of entries) { const s = split(e); if (!s) { bad.push('kein Kopf: ' + e.slice(0, 90)); continue; } if (s.bad) { bad.push(s.bad + ': ' + e.slice(0, 90)); continue; } out.push(s); }

// 4. Gegenprobe mit der alten Card Reference (gleiche Namen): Typzeile und Text
const norm = t => (t || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/—|–/g, '—').replace(/\s+/g, ' ').replace(/\s*—\s*/g, '—').trim();
const nn = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
const byOld = new Map(old.map(c => [nn(c.name), c]));
let same = 0, tlDiff = [], txDiff = 0;
for (const s of out) {
    if (s.see) continue;
    const name = s.head.split(/,\s*/)[0], o = byOld.get(nn(name)); if (!o) continue;
    if (norm(o.typeLine) === norm(s.typeLine)) same++; else tlDiff.push(`${name}: alt «${o.typeLine}» neu «${s.typeLine}»`);
    if (norm(o.text) !== norm(s.text)) txDiff++;
}
const lines2 = ['Textfassung der Official Card Reference vom 05.03.2013 (alle Sets), erzeugt mit bin/ocr2013.js aus dem PDF (D:\\warcraft tcg\\Rules). Format wie docs/wow_ocr_110329.txt: Kopf, Typzeile, Text; Icons als [Name], Absatzwechsel als <p>.', ''];
for (const s of out) lines2.push(`${s.head} (${s.codes.join(', ')})`, s.see ? 'See ' : s.typeLine, ...(s.see ? [] : [s.text || '']));
fs.writeFileSync(path.join(ROOT, 'docs/wow_ocr_130305.txt'), lines2.join('\n') + '\n');
console.log(`Einträge ${entries.length}, Karten ${out.length}, nicht zerlegt ${bad.length}; alt vorhanden: Typzeile gleich ${same}, verschieden ${tlDiff.length}, Text verschieden ${txDiff}`);
fs.writeFileSync(path.join(ROOT, 'reports/ocr2013_check.txt'), ['# nicht zerlegt', ...bad, '', '# Warnungen', ...warn, '', '# Typzeile anders als 2011', ...tlDiff].join('\n'));
