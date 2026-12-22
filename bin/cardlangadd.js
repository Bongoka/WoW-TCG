// Deutsche Kartentexte eines Sets eintragen (js/cardlang_de_<Set>.js), mit Kürzeln für wiederkehrende Formulierungen.
// Sets unter 100 Karten (Raid-/Dungeon-Decks, Promos) stehen gemeinsam in js/cardlang_de_0.js.
// Teilen sich Karten eine Nummer (holiday, Klassen-Starter), heißt die zweite „1b“, die dritte „1c“ (Reihenfolge wie in CARDS).
// Aufruf: node bin/cardlangadd.js <Set> <Datei mit Zeilen „Nr|Name|Text“>   (vorhandene Nummern werden ersetzt)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const K = {
    a: '*Andauernd:*', L: 'Lege dies an einen Helden oder Verbündeten deiner Wahl an', m: 'Lege dies an einen Verbündeten deiner Wahl an', c: 'an den dies angelegt ist', d: 'dem Charakter, an den dies angelegt ist,',
    h: 'einem Helden oder Verbündeten deiner Wahl', k: 'einen Helden oder Verbündeten deiner Wahl', v: 'einem Verbündeten deiner Wahl', w: 'einen Verbündeten deiner Wahl',
    b: 'Am Beginn deines Zuges', e: 'Wenn dieser Verbündete das Spiel betritt,', z: 'zerstöre diese Fähigkeit', D: 'Dein Held fügt', f: 'fügt dein Held', i: 'In deinem Zug:', g: 'den du kontrollierst', G: 'die du kontrollierst',
    V: 'Dieser Verbündete', s: 'dieser Verbündete', q: 'um diese Quest abzuschließen.¶*Belohnung:*', x: 'aus dem Spiel',
    l: 'Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:*', n: 'Lege dies an einen Verbündeten deiner Wahl an.¶*Andauernd:*',
    t: '¶_(Totems sind im Spiel auch Verbündete und können nicht angreifen.)_',
    F: '*Falle* _(Du kannst deinen verteidigenden Helden erschöpfen, anstatt die Kosten dieser Karte zu bezahlen.)_¶',
    K: '*Andauernd:* Dein Held hat *Katzengestalt*. _(+1 ANG beim Angreifen. Zerstöre diese Karte, wenn du mit einer Waffe zuschlägst oder eine Fähigkeit ausspielst, die nicht Wilder Kampf ist.)_',
    B: '*Andauernd:* Dein Held hat *Bärengestalt*. _(Hat Beschützer. Zerstöre diese Karte, wenn du mit einer Waffe zuschlägst oder eine Fähigkeit ausspielst, die nicht Wilder Kampf ist.)_',
    u: '*Finishing-Move* _(Entferne X Combos in deinem Friedhof aus dem Spiel, um dies auszuspielen, wobei X 5 oder weniger ist.)_¶',
    P: '*Beschützer*', U: '*Unangreifbar*', W: '*Wildheit*', A: '*Als Ziel unwählbar*', N: '*Verstohlenheit*', S: '*Verstohlenheit* _(Vor diesem Verbündeten kann nicht beschützt werden.)_',
    R: '*Reichweite* _(Verteidiger fügen diesem Verbündeten keinen Kampfschaden zu.)_', o: 'Lege die oberste Karte deines Decks verdeckt und erschöpft in deine Ressourcenreihe',
    X: 'kannst du beides bestimmen.',
};
const [set, src] = process.argv.slice(2), f0 = `${R}/js/cardlang_de_0.js`, f1 = `${R}/js/cardlang_de_${set}.js`, T = {}, KL = {};
if (fs.existsSync(f0)) for (const m of fs.readFileSync(f0, 'utf8').matchAll(/sets\[(\d+)\] = `\n([\s\S]*?)\n`;/g)) KL[m[1]] = m[2];
const read = s => { for (const l of s.split(/\r?\n/)) { const m = /^(\d+[bc]?)\|/.exec(l); if (m) T[m[1]] = l; } };
if (KL[set]) read(KL[set]); else if (fs.existsSync(f1)) read(fs.readFileSync(f1, 'utf8'));
read(fs.readFileSync(src, 'utf8').replace(/§r([^;]+);/g, '*$1-Held erforderlich*¶').replace(/§([A-Za-z])/g, (m, k) => { if (!K[k]) throw Error('Kürzel ' + m); return K[k]; }));
for (const l of fs.readFileSync(`${__dirname}/cardlang_names.txt`, 'utf8').split(/\r?\n/)) {                          // gedruckte Namen gehen vor
    const [s, z, n] = l.split('|'); if (s !== set) continue; const a = +z.split('-')[0];
    n.split(';').forEach((x, i) => { const t = T[a + i]; if (t) T[a + i] = t.replace(/^(\d+)\|[^|]*/, (m, q) => q + '|' + x); });
}
// Form vereinheitlichen: Absatz nach Schlüsselwort-Zeilen, Klammertexte kursiv, Symbole ausgeschrieben
const SCH = 'Arkan|Feuer|Frost|Heilig|Natur|Schatten|Nahkampf|Distanz|Allianz|Horde|Monster';
const EN = { Arcane: 'Arkan', Fire: 'Feuer', Frost: 'Frost', Holy: 'Heilig', Nature: 'Natur', Shadow: 'Schatten', Melee: 'Nahkampf', Ranged: 'Distanz', Alliance: 'Allianz' };
const form = t => t.replace(/\[(\S+)\] \/ /g, '$1-ANG / ').replace(/\[Schlag\]-Kosten/g, 'Schlagkosten').replace(/(^|¶)([^*¶]{3,30}-Held erforderlich)\.?(?=¶|$)/g, '$1*$2*').replace(/ ?\(\[(?:Arcane|Fire|Frost|Holy|Nature|Shadow|Melee|Ranged|Arkan|Feuer|Heilig|Natur|Schatten|Nahkampf|Distanz)\]\)/g, '').replace(/\[(Arcane|Fire|Frost|Holy|Nature|Shadow|Melee|Ranged|Alliance)\]/g, (m, a) => EN[a]).replace(/\[Rogue\]-/g, 'Schurken-').replace(/\[Health\]/g, 'Gesundheit').replace(/\[Instant\]-/g, 'Sofort-').replace(/um zum Verteidiger zu werden/g, 'um Verteidiger zu werden')
    .replace(/\[(Gesundheit|VRT|ANG|Schlagkosten|Hexenmeister|Krieger|Todesritter|Jäger|Schurken?|Schamane|Paladin|Druide|Magier|Priester)\]/g, '$1').replace(/ ?¶ ?/g, '¶').replace(/erforderlich\*\.? (?=\S)/g, 'erforderlich*¶')
    .replace(new RegExp('\\[(' + SCH + ')\\]-', 'g'), '$1-').replace(new RegExp('\\[(' + SCH + ')\\]\\)', 'g'), '$1)')
    .replace(/(^|[^_])\(([A-ZÄÖÜ+][^()]*(?:\([\dX]+\)[^()]*)*[.!]|\+\d+ ANG in deinem Zug)\)(?!_)/g, '$1_($2)_')
    .replace(/\)_ (?=(?:Wenn|Am |Falls|In deinem|Dieser|Solange|Andere|Verbündete|Gegner|Dein|Du |\*|\((?:\d|X)\)|\{a\}))/g, ')_¶')
    .replace(/(^|¶)(\*(?:Beschützer|Wildheit|Unangreifbar|Verstohlenheit|Reichweite|Als Ziel unwählbar|Zähigkeit|Ruf: [^*]+)\*(?:, \*[^*]+\*)*) (?=[A-ZÄÖÜ({])/g, '$1$2¶');
for (const i in T) T[i] = T[i].replace(/^(\d+[bc]?\|[^|]*\|)(.*)$/, (m, a, b) => a + form(b));
const ids = Object.keys(T).sort((a, b) => parseInt(a) - parseInt(b) || (a < b ? -1 : 1)); for (const i of ids) if (T[i].split('|').length !== 3 || /[`\\]|\$\{/.test(T[i])) throw Error('Zeile ' + T[i]);
const kopf = x => `// Deutsche Kartentexte, ${x} (Aufbau wie cardlang_de.js; eintragen mit bin/cardlangadd.js)\nCARD_LANG.de.sets = CARD_LANG.de.sets || {};\n`, teil = (n, t) => `CARD_LANG.de.sets[${n}] = \`\n${t}\n\`;\n`, txt = ids.map(i => T[i]).join('\n');
if (ids.length < 100 && !fs.existsSync(f1)) { KL[set] = txt; fs.writeFileSync(f0, kopf('kleine Sets') + Object.keys(KL).map(n => teil(n, KL[n])).join('')); }
else { fs.writeFileSync(f1, kopf('Set ' + set) + teil(set, txt)); if (KL[set]) { delete KL[set]; fs.writeFileSync(f0, kopf('kleine Sets') + Object.keys(KL).map(n => teil(n, KL[n])).join('')); } }
console.log(`Set ${set}: ${ids.length} Karten`);
