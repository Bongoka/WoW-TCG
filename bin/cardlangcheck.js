// Prüft die deutschen Kartentexte (js/cardlang_de*.js) gegen den englischen Text: vollständig, gleiche Kosten, Aktivierungen, Pfeile und Zahlen.
// Aufruf: node bin/cardlangcheck.js
const vm = require('vm'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const c = vm.createContext({ console, window: {}, localStorage: { getItem() { return null; } } });
const h = fs.readFileSync(R + '/index.html', 'utf8');
vm.runInContext([...h.matchAll(/src="(js\/cards\d*\.js)/g)].map(m => fs.readFileSync(R + '/' + m[1], 'utf8')).join('\n;') + ';globalThis.__C=CARDS;' + [...fs.readdirSync(R + '/js')].filter(f => /^cardlang_de(_\d+|_namen)?\.js$/.test(f)).sort().map(f => fs.readFileSync(R + '/js/' + f, 'utf8')).join('\n;'), c);
const W = { one: 1, two: 2, three: 3, four: 4, ten: 10, eins: 1, zwei: 2, drei: 3, vier: 4, zehn: 10 };
const sig = (s, de) => { const costs = (s.match(/\((\d+|X)\)/g) || []).sort().join(' '), rest = s.replace(/\((\d+|X)\)/g, ' ');
    const words = de ? /\b(zwei|drei|vier|zehn)\b/g : /\b(two|three|four|ten)\b/g;
    return { Kosten: costs, Aktivieren: (s.match(de ? /\{a\}/g : /\[Activate\]/g) || []).length, Pfeile: (s.match(de ? />>/g : />>>/g) || []).length,
        Zahlen: (rest.match(/\d+/g) || []).concat((rest.match(words) || []).map(w => String(W[w]))).sort().join(' '), Vorzeichen: (rest.match(/[+-]\d+/g) || []).sort().join(' '),
        Schlüsselwort: ((rest.match(de ? /[*]?(Beschützer|Wildheit|[Uu]nangreifbar|Verstohlenheit|Reichweite)[*]|Hat Beschützer/g : /\b(Protector|Ferocity|Elusive|Stealth|Long-?Range)\b/g)) || []).length }; };
// Stil: Wendungen, die die gedruckten Karten anders schreiben (docs/kartentexte_deutsch.md)
const STIL = [[/ins Spiel komm|kommt [^.¶]* ins Spiel/, '„das Spiel betritt“'], [/auf (deine|seine|ihre|dessen|die) Hand\b|auf (deiner|der|seiner|ihrer) Hand\b/, '„in deine Hand legen“, „in deiner Hand“'], [/\b[Dd]ecks? [^.¶]*aufgedeckt|\b[Dd]eckt? [^.¶]* auf\b(?! diese Weise)/, '„vorzeigen“'],
    [/[Üü]bern(imm|ehme|immt) [^.¶]*Kontrolle/, '„Erhalte die Kontrolle über“'], [/\b(zu spielen|spielst|gespielt)\b/, '„ausspielen“'], [/mindestens aber/, '„bis zu einem Minimum von“'], [/zugefügt würde/, '„zugefügt werden würde“'], [/ebenso viel/, '„so viel Schaden +1“'],
    [/\bVER\b/, 'VRT'], [/(?<!an)statt die Kosten/, '„anstatt die Kosten“'], [/Zugende/, '„Ende des Zuges“'], [/\b[Ss]ieh dir/, '„Schaue dir“'], [/\b[Nn]enne\b/, '„Benenne“'], [/setze [^.¶]*Zug aus/i, '„Überspringe“'], [/Verbündeten-Spielstein/, '„-Verbündeter-Spielstein“'],
    [/(Menschen|Zwergen|Gnomen|Nachtelfen|Blutelfen|Untoten|Wilder-Kampf)-Held/, '„Mensch-Held“ usw.'], [/[a-zäöü]marken?\b/, 'Marken mit Bindestrich'], [/(?<!Ziel )unwählbar/i, '„als Ziel unwählbar“'], [/(?<!wobei X )(der|seiner|ihrer) (gesamten )?ANG/, 'der ANG ist männlich'], [/\[(Arkan|Feuer|Frost|Heilig|Natur|Schatten|Nahkampf|Distanz|Allianz|Horde|Monster)\]/, 'Symbol ausschreiben („Feuer-Verbündeter“)'], [/(^|[^_])\([A-ZÄÖÜ][a-zäöü]+ [^()]*\.\)/, 'Klammertext kursiv: _( … )_'], [/erforderlich\* \S/, 'Absatz nach „… erforderlich“'], [/in deinen Friedhof kommt|zum Verteidiger zu werden/, 'gedruckter Klammertext'], [/\*(Schürfen|Ewig|Vorrat|Abscheulichkeit|Schmettern|Ermächtigen|Angriff \d)/, 'gedrucktes Schlüsselwort (Graben, Unaufhörlich, Bunkern, Entartung, Zerkrachen, Machterfüllung, Sturmangriff)']];
// Geprüfte Ausnahmen: der englische Text hat dort einen Druckfehler oder schreibt das Schlüsselwort anders
const OK = new Set(['3:193', '7:22', '58:95']);
let bad = 0, n = 0; const L = c.CARD_LANG.de, miss = new Set(), known = Object.keys(L.typ).sort((a, b) => b.length - a.length);
const byKey = {}, count = {}; for (const id in c.__C) { const x = c.__C[id]; if (x.isToken) continue; const k = (x.set || 1) + ':' + (x.set ? x.num : +id); const d = byKey[k] && (x.set || 1) > 12 && byKey[k].name !== x.name ? (!byKey[k + 'b'] || byKey[k + 'b'].name === x.name ? k + 'b' : k + 'c') : k; if (!byKey[d]) { byKey[d] = x; count[x.set || 1] = (count[x.set || 1] || 0) + 1; } }
for (const [set, txt] of Object.entries({ 1: L.txt, ...L.sets })) {
    const seen = new Set();
    for (const l of txt.trim().split('\n')) {
        const [id, , t] = l.split('|'), e = byKey[set + ':' + id]; n++; if (l.split('|').length !== 3 || !e || seen.has(id)) { console.log('Zeile fehlerhaft:', set, l.slice(0, 60)); bad++; continue; } seen.add(id);
        const a = sig(e.text || '', false), b = sig(t, true);
        for (const k in a) if (a[k] !== b[k] && !OK.has(set + ':' + id)) { console.log(`${set}:${id} ${e.name} – ${k}: en „${a[k]}“, de „${b[k]}“`); bad++; }
        for (const [q, x] of STIL) if (q.test(t)) { console.log(`${set}:${id} ${e.name} – Stil: ${x}: „${q.exec(t)[0].slice(0, 60)}“`); bad++; }
        const rest = (e.typeLine || e.type).replace(/\[[^\]]*\]/g, '').replace(/, ([^,(]+) \(1\)/, (m, x) => e.name.includes(x) ? '' : m).replace(new RegExp('\\b(' + known.join('|') + ')\\b', 'g'), '').replace(/\b(Health|ATK|DEF|Strike|[12]H)\b/g, '');
        for (const w of rest.match(/[A-Z][A-Za-z']+/g) || []) miss.add(w);
    }
    if (process.argv.includes('--offen') || set === '1') { const fehlt = Object.keys(byKey).filter(k => k.startsWith(set + ':') && !seen.has(k.split(':')[1])); if (fehlt.length) { console.log('fehlt:', fehlt.join(' ')); bad += fehlt.length; } }
}
// Namen: jede englische Karte ein deutscher Name und umgekehrt (sonst ist der Import deutscher Decklisten nicht eindeutig)
{ const N = {}, back = {}; for (const l of L.names.trim().split('\n')) { const [a, b] = l.split('|'); N[a] = b; }
  for (const [set, txt] of Object.entries({ 1: L.txt, ...L.sets })) for (const l of txt.trim().split('\n')) { const [id, d] = l.split('|'), e = byKey[set + ':' + id]; if (!e) continue; const x = d || e.name; if (N[e.name] && N[e.name] !== x) { console.log(`${set}:${id} ${e.name} – Name: „${x}“ und „${N[e.name]}“`); bad++; } N[e.name] = x; }
  for (const e in N) (back[N[e].toLowerCase()] = back[N[e].toLowerCase()] || []).push(e);
  for (const d in back) if (back[d].length > 1) { console.log('Name doppelt:', d, '←', back[d].join(' / ')); bad++; } }
if (miss.size) { console.log('Typwörter ohne Übersetzung:', [...miss].join(', ')); bad += miss.size; }
console.log(`${n} Karten geprüft, ${bad} Abweichungen`); process.exitCode = bad ? 1 : 0;
