// ============================================================================
// KARTENSCHMIEDE – BAUKASTEN: neue, spielbare Karten aus Auslösern und Effekten (Regeln und Texte: cardblocks.js, Kennung: customcards.js).
// Karte der Schmiede: c.blocks = Zeilen, c.kw = Schlüsselwörter. Der Kartentext entsteht daraus; wer ihn von Hand umschreibt, hat eine
// Karte nur zum Ansehen und Drucken (Warndreieck in der Schmiede, nie auf dem gespeicherten Bild).
// ============================================================================
const CFB_DE = { Druide: 'Druid', Jäger: 'Hunter', Magier: 'Mage', Paladin: 'Paladin', Priester: 'Priest', Schurke: 'Rogue', Schamane: 'Shaman', Hexenmeister: 'Warlock', Krieger: 'Warrior', Todesritter: 'Death Knight',
    Mensch: 'Human', Zwerg: 'Dwarf', Gnom: 'Gnome', Nachtelf: 'Night Elf', Untoter: 'Undead', Blutelf: 'Blood Elf', Dämon: 'Demon', Drachkin: 'Dragonkin', Elementar: 'Elemental', Mechanisch: 'Mechanical', Oger: 'Ogre', Geist: 'Spirit' };
const CFB_SLOT = { Nahkampf: 'Melee', Distanz: 'Ranged', Kopf: 'Head', Hals: 'Neck', Schulter: 'Shoulder', Rücken: 'Back', Brust: 'Chest', Handgelenk: 'Wrist', Hände: 'Hands', Taille: 'Waist', Beine: 'Legs', Füße: 'Feet', Ring: 'Ring', Schmuck: 'Trinket', Nebenhand: 'Off-Hand' };
// Namen in der Auswahl, nach Gruppen: [Überschrift, { Baustein: Name }]
const cfbTrigger = () => [[tr('Karte'), { play: tr('Beim Ausspielen'), enter: tr('Betritt das Spiel'), died: tr('Wird zerstört'), leaves: tr('Verlässt das Spiel'), power: tr('Kraft zum Aktivieren'), choose: tr('Eins von beiden'), cost: tr('Zusätzliche Kosten'), aura: tr('Dauerhaft'), flip: tr('Umdrehen'), reward: tr('Quest: Kosten und Belohnung'), attach: tr('Anlegen an …'), req: tr('Voraussetzung') }],
    [tr('Kampf'), { attacks: tr('Greift an'), defends: tr('Verteidigt'), hitHero: tr('Trifft gegnerischen Helden'), damaged: tr('Bekommt Schaden'), strike: tr('Du schlägst mit dieser Waffe zu'), weaponHit: tr('Held trifft mit dieser Waffe'), heroHit: tr('Held trifft mit einer Waffe'), heroAttacks: tr('Dein Held greift an') }],
    [tr('Zug'), { turnStart: tr('Beginn deines Zuges'), turnEnd: tr('Ende deines Zuges'), eachStart: tr('Beginn jedes Zuges'), eachEnd: tr('Ende jedes Zuges'), readied: tr('Wird bereit gemacht') }],
    [tr('Du tust etwas'), { ability: tr('Du spielst eine Fähigkeit'), clsAbility: tr('Du spielst eine Klassen-Fähigkeit'), placed: tr('Du legst eine Ressource offen'), quest: tr('Du schließt eine Quest ab') }],
    [tr('Verbündete'), { allyEnters: tr('Verbündeter kommt dazu'), ownDied: tr('Eigener Verbündeter zerstört'), foeEnters: tr('Gegnerischer Verbündeter kommt'), foeDied: tr('Gegnerischer Verbündeter zerstört') }]];
const cfbEffect = () => [[tr('Schaden und Heilung'), { dmg: tr('Schaden an ein Ziel'), dmgUp: tr('Schaden an mehrere Ziele'), dmgAll: tr('Schaden an alle'), selfDmg: tr('Schaden auf deinen Helden'), heal: tr('Ein Ziel heilen'), healHero: tr('Deinen Helden heilen'), healTeam: tr('Alle Eigenen heilen') }],
    [tr('Karten'), { draw: tr('Karten ziehen'), discard: tr('Karten abwerfen'), search: tr('Deck durchsuchen'), gyTake: tr('Ziel aus dem Friedhof holen'), regrow: tr('Aus dem Friedhof holen'), raise: tr('Verbündeten wiederbeleben'), mill: tr('Vom Deck in den Friedhof'), reshuffle: tr('Friedhof ins Deck mischen'), peek: tr('Hand ansehen'), take: tr('Hand ansehen, eine Karte abwerfen'), topRes: tr('Oberste Karte als Ressource') }],
    [tr('Loswerden'), { destroy: tr('Zerstören'), wipe: tr('Alle zerstören'), edict: tr('Eigene Karte zerstören lassen'), bounce: tr('Auf die Hand zurück'), recall: tr('Eigenen Verbündeten auf die Hand nehmen lassen'), rfg: tr('Aus dem Spiel entfernen'), control: tr('Kontrolle übernehmen'), interrupt: tr('Unterbrechen'), die: tr('Diese Karte zerstören') }],
    [tr('Bereit und erschöpft'), { exhaust: tr('Erschöpfen'), stun: tr('Erschöpfen und festhalten'), exTeam: tr('Alle erschöpfen'), exAll: tr('Alle Verbündeten eines Spielers erschöpfen'), noAtk: tr('Kann nicht angreifen'), ready: tr('Bereit machen'), readyHero: tr('Deinen Helden bereit machen') }],
    [tr('Stärken und schwächen'), { atk: tr('ATK in diesem Zug'), teamAtk: tr('Alle Eigenen: ATK in diesem Zug'), heroAtk: tr('Dein Held: ATK in diesem Zug'), assault: tr('Assault in diesem Zug'), hpDown: tr('Weniger Leben in diesem Zug'), kw: tr('Schlüsselwort in diesem Zug'), heroKwT: tr('Dein Held: Schlüsselwort in diesem Zug'), heroLR: tr('Dein Held: Reichweite in diesem Kampf'), counter: tr('+1 / +1-Marken'), charge: tr('Eroberungs-Marken'), token: tr('Spielsteine') }]];
const cfbAura = () => [[tr('Deine Verbündeten'), { allyAtk: tr('Deine Verbündeten: ATK'), allyHp: tr('Deine Verbündeten: Leben'), allyBoth: tr('Deine Verbündeten: ATK und Leben'), allyKw: tr('Deine Verbündeten: Schlüsselwort'), allyAss: tr('Deine Verbündeten: Assault'), raceAtk: tr('Ein Volk: ATK'), raceBoth: tr('Ein Volk: ATK und Leben'), foeAtk: tr('Gegnerische Verbündete: weniger ATK') }],
    [tr('Dein Held'), { heroHp: tr('Dein Held: Leben'), heroKw: tr('Dein Held: Schlüsselwort'), heroAss: tr('Dein Held: Assault'), weapAtk: tr('Deine Waffen: ATK'), strikeLess: tr('Zuschlagen kostet weniger'), questLess: tr('Quests kosten weniger') }],
    [tr('Diese Karte'), { resist: tr('Widerstand gegen eine Schadensart'), entersEx: tr('Betritt das Spiel erschöpft'), whileAtk: tr('ATK beim Angreifen'), whileDef: tr('ATK beim Verteidigen'), noAttack: tr('Kann nicht angreifen'), onlyHero: tr('Greift nur Helden an'), noHero: tr('Greift keine Helden an') }],
    [tr('Träger dieser Karte'), { atBoth: tr('Träger: ATK und Leben'), atAtk: tr('Träger: ATK'), atHp: tr('Träger: Leben'), atAss: tr('Träger: Assault'), atKw: tr('Träger: Schlüsselwort'), atNoAtk: tr('Träger kann nicht angreifen'), atNoReady: tr('Träger wird nicht bereit') }]];
const cfbOpt = k => ({ tg: { any: tr('Held oder Verbündeter'), ally: tr('Verbündeter'), hero: tr('Held'), foeAny: tr('Gegnerischer Held oder Verbündeter'), foeAlly: tr('Gegnerischer Verbündeter'), foeHero: tr('Gegnerischer Held'), ownAlly: tr('Eigener Verbündeter'), exAlly: tr('Erschöpfter Verbündeter'), dmgAlly: tr('Verbündeter mit Schaden'), atkAlly: tr('Angreifender Verbündeter'), costAlly: tr('Verbündeter bis Kosten …'), attached: tr('Träger dieser Karte'), self: tr('Diese Karte'),
        equip: tr('Ausrüstung'), foeEquip: tr('Gegnerische Ausrüstung'), weapon: tr('Waffe'), armor: tr('Rüstung'), ability: tr('Fähigkeit'), abEq: tr('Fähigkeit oder Ausrüstung'), any3: tr('Fähigkeit, Verbündeter oder Ausrüstung'), allyWeapon: tr('Verbündeter oder Waffe') },
    who: { foeHero: tr('Gegnerische Helden'), foeAllies: tr('Gegnerische Verbündete'), foes: tr('Alle Gegner'), allies: tr('Alle Verbündeten') }, what: { ally: tr('Verbündeter'), equipment: tr('Ausrüstung'), weapon: tr('Waffe'), ability: tr('Fähigkeit') },
    all: { allies: tr('Alle Verbündeten'), foeAllies: tr('Gegnerische Verbündete'), foes: tr('Alle Gegner'), equipment: tr('Alle Ausrüstungen'), abilities: tr('Alle Fähigkeiten') },
    pl: { you: tr('Du'), target: tr('Spieler deiner Wahl'), targetOpp: tr('Gegner deiner Wahl'), each: tr('Jeder Spieler'), eachOpp: tr('Jeder Gegner'), that: tr('Derselbe Spieler') },
    x: { '': tr('Keine weiteren Kosten'), hero: tr('Held erschöpfen'), disc: tr('Karte abwerfen'), sacAlly: tr('Eigenen Verbündeten zerstören'), exAlly: tr('Eigenen Verbündeten erschöpfen'), dmgSelf: tr('Schaden auf diese Karte'), dmgHero: tr('Schaden auf deinen Helden'), rem: tr('Karte aus dem Spiel entfernen'), charge: tr('Eroberungs-Marken entfernen'), hand: tr('Karte auf die Hand zurück') },
    xc: { dmgHero: tr('Schaden auf deinen Helden'), disc: tr('Karte abwerfen'), sacAlly: tr('Eigenen Verbündeten zerstören') },
    qw: { '': tr('Jederzeit'), my: tr('Nur in deinem Zug'), opp: tr('Nur im Zug eines Gegners'), basic: 'Basic', ally: tr('Du hast einen Verbündeten'), ally4: tr('Du hast vier Verbündete'), ability: tr('Du hast eine Fähigkeit'), equip: tr('Du hast eine Ausrüstung'), foeAllies: tr('Gegner hat mehr Verbündete'), foeRes: tr('Gegner hat mehr Ressourcen'), pAlly: tr('Verbündeten ausgespielt'), pAbility: tr('Fähigkeit ausgespielt'), pEquip: tr('Ausrüstung ausgespielt'), ownDied: tr('Eigener Verbündeter zerstört'), foeDied: tr('Gegnerischer Verbündeter zerstört'), hit: tr('Verbündeter traf gegnerischen Helden'), done: tr('Schon eine Quest abgeschlossen') },
    w: { '': tr('Jederzeit'), my: tr('Nur in deinem Zug'), once: tr('Einmal pro Zug') }, k: Object.fromEntries(CB.CLASSES.map(n => [n, cfClassName(n)])), rc: Object.fromEntries(Object.entries(CB.RACE).map(([x, n]) => [x, LANG === 'de' ? n : x])),
    rq: Object.fromEntries(Object.keys(CB.REQ).map(q => [q, CB.RQ.req[LANG === 'de' ? 'de' : 'en']({ rq: q }).replace(/\*/g, '')])),
    kw: Object.fromEntries(Object.entries({ ...CB.KW, ...CB.KW2 }).map(([x, n]) => [x, n[LANG === 'de' ? 1 : 0]])), tok: Object.fromEntries(Object.entries(CB.TOK).map(([x, n]) => [x, `${n[LANG === 'de' ? 2 : 1]} ${CARDS[n[0]].atk}/${CARDS[n[0]].hp}`])), dt: Object.fromEntries(CB.DMG.map(d => [d, cfDmgName(d)])) }[k]);

const cfbType = c => ({ ally: 'Ally', ability: 'Ability', hero: 'Hero', quest: 'Quest', location: 'Location' })[c.type] || (c.type === 'equip' ? (c.strike !== '' ? 'Weapon' : c.armor !== '' ? 'Armor' : c.hp !== '' ? null : 'Item') : null);
const cfbKw = c => { const o = {}; if (c.type === 'ally') for (const k of [...CU.KW, ...Object.keys(CB.KW2), ...CU.NUM]) if (c.kw && c.kw[k]) o[k] = c.kw[k]; return o; };
const cfbLines = c => { const T = cfbType(c); return CB.cleanLines(c.blocks || [], T); };
// Schreibweise der Schmiede: [act], [->], [2] statt [Activate], >>>, (2)
const cfbCodes = s => s.replace(/\s*>>>\s*/g, ' [->] ').replace(/\[Activate\]/g, '[act]').replace(/(^|[\s,])\((\d+)\)/g, '$1[$2]').replace(/\[([A-Z][a-z]+)\]/g, (m, k) => `[${k.toLowerCase()}]`).trim();
// back: Rückseite eines Helden (Zeilen mit b), steht in c.textB
const cfbText = (c, back) => { const type = cfbType(c); return type ? cfbCodes(CB.text({ type, name: c.name, kw: cfbKw(c), lines: cfbLines(c) }, c.lang === 'de', '\n', back ? 1 : 0)) : ''; };
const cfbTexts = c => ({ text: cfbText(c), ...(c.type === 'hero' ? { textB: cfbText(c, true) } : {}) });
const cfbSynced = c => { if (c.type === 'hero' && cfPlain(c.textB || '') !== cfPlain(cfbText(c, true))) return false; const t = cfbText(c); return cfPlain(c.text) === cfPlain(t) || CF.edit === 'text' && cfbNorm(c.text) === cfbNorm(t); };   // beim Tippen zählen Ziffern und Kleinschreibung nicht

// ---------------------------------------------------------------- Kartentext verstehen: getippter oder gedruckter Text → Bausteine
// Zu jedem Baustein steht der Text ohne Zahlen im Verzeichnis; Zahlen kommen aus dem Text. Gilt nur, wenn die Bausteine genau denselben Text ergeben
const CFB_WORD = Object.fromEntries('two three four five six seven eight nine ten|zwei drei vier fünf sechs sieben acht neun zehn'.split('|').flatMap(l => l.split(' ').map((w, i) => [w, i + 2])));
const CFB_NUMRE = new RegExp('\\b(' + Object.keys(CFB_WORD).join('|') + '|\\d+)\\b', 'g'), cfbKey = t => t.replace(CFB_NUMRE, '#');
const cfbNorm = t => cfPlain(cfbCodes(t)).replace(/\s*\([^()]*[a-zäöüß]{3}[^()]*\)/gi, '').replace(/[’‘]/g, "'").replace(/[−–](?=\d)/g, '-').toLowerCase().replace(CFB_NUMRE, w => CFB_WORD[w] || w).replace(/\s+/g, ' ').trim();   // ohne Erinnerungstexte; „fünf“ und „5“ gelten gleich
// Text eines Helden: sein Name gilt als ¤ (wie im Baukasten)
const cfbNm = (c, s) => { if (c.type !== 'hero') return s; const q = t => cfbNorm(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), r = (t, n) => n ? t.replace(new RegExp(`(?<![\\p{L}¤])${q(n)}(?!\\p{L})`, 'gu'), '¤') : t;
    return r(r(s, c.name.trim()), CB.short(c.name)).replace(/\b(himself|herself)\b/g, 'itself').replace(/\b(he|she) (?=deals|heals|has\b)/g, '¤ ').replace(/\bon (him|her)\b/g, 'on ¤').replace(/ face down(?=\.)/g, ''); };
const cfbLT = e => ['attach', 'req', 'cost'].includes(e.e) ? e.e : 'aura';                      // Zeilenart eines Bausteins aus dem Verzeichnis „line“
const CFB_IDX = {}, CFB_DT = { nahkampf: 'Melee', distanz: 'Ranged', arkan: 'Arcane', feuer: 'Fire', frost: 'Frost', heilig: 'Holy', natur: 'Nature', schatten: 'Shadow' };
const CFB_DTRE = /\b(melee|ranged|arcane|fire|frost|holy|nature|shadow)(?= damage)|\b(nahkampf|distanz|arkan|feuer|frost|heilig|natur|schatten)(?=schaden)/g;
const cfbKeyD = t => cfbKey(t).replace(CFB_DTRE, '~');
// Alle Formen eines Effekts: main („Draw a card.“), i0/i1 nach einem Auslöser (deutsch umgestellt), m0/m1 mit „you may“; Schadensart und Zahlen zählen als Platzhalter
function cfbIndex(T, de) {
    const id = T + de; if (CFB_IDX[id]) return CFB_IDX[id]; const I = CFB_IDX[id] = { main: new Map(), i0: new Map(), i1: new Map(), m0: new Map(), m1: new Map(), line: new Map(), trig: [] };
    const put = (m, t, x) => { const k = cfbKeyD(cfbNorm(t)); if (!m.has(k)) m.set(k, []); m.get(k).push(x); };
    const all = (e, d) => { let L = [{ e }]; const x = (k, v) => { L = L.flatMap(o => v.map(y => ({ ...o, [k]: y }))); }; if (d.n) x('n', d.n[0] === 0 ? [0, 1, 2] : d.n[0] < 0 ? [-2, 1, 2] : [1, 2]); if (d.dt) x('dt', Array.isArray(d.dt) ? d.dt : ['Fire']); if (d.xc) x('xc', d.xc); if (d.u) x('u', [undefined, true]); if (d.m) x('m', [2, 3, 4]); if (d.ex) x('ex', [undefined, true]);
        for (const k of ['tg', 'who', 'kw', 'tok', 'what', 'pl', 'all', 'rc', 'rq']) if (d[k]) x(k, d[k]); if (d.att) x('h', ['ally', 'char', 'hero']);
        return L.flatMap(o => o.tg === 'attached' ? ['ally', 'char', 'hero'].map(h => ({ ...o, h })) : o.tg === 'costAlly' ? [{ ...o, c: 3 }] : [o]); };
    for (const e in CB.E) if (CB.onOk(CB.E[e], T)) for (const o of all(e, CB.E[e])) {
        if (o.tg === 'self' && T !== 'Ally' && e !== 'ready' || o.tg === 'attached' && T !== 'Ability') continue; put(I.main, CB.main(CB.sentence(o, T, 'play', de, true)) + '.', o);
        for (const j of [0, 1]) { if (j && !(de && T === 'Ally')) break; const p = CB.sentence(o, T, j ? 'enter' : 'turnStart', de, true); put(I['i' + j], CB.inv(p, de) + '.', o); if (CB.mayOk(o)) put(I['m' + j], CB.mayText(p, de) + '.', o); }
    }
    for (const t of ['aura', 'attach', 'req', 'cost']) if (CB.T[t].on.includes(T)) { const D = CB.tab(t); for (const e in D) if (CB.onOk(D[e], T) && !(D[e].att && T !== 'Ability')) for (const o of all(e, D[e])) put(I.line, CB.lineText({ t, e: [o] }, T, de), { t, e: [o] }); }
    for (const t in CB.T) if (CB.TRIG(t) && CB.T[t].on.includes(T)) for (const k of CB.T[t].k ? CB.CLASSES : ['']) I.trig.push({ t, ...(k ? { k } : {}), s: cfbNorm(CB.head({ t, k }, T, de)), j: de && T === 'Ally' && CB.T[t].self ? 1 : 0 });
    I.trig.sort((a, b) => b.s.length - a.s.length); return I;
}
// Passender Baustein aus einem Verzeichnis; make(o) → Text zum Vergleichen
function cfbFind(m, s, make) {
    const N = [...new Set([1, ...[...s.matchAll(CFB_NUMRE)].map(x => CFB_WORD[x[1]] || +x[1])])], dt = [...s.matchAll(CFB_DTRE)].map(x => CFB_DT[x[1] || x[2]] || x[0][0].toUpperCase() + x[0].slice(1)), C = N.length > 1 ? N : [1, 3];
    for (const o0 of m.get(cfbKeyD(s)) || []) { const e0 = o0.t ? o0.e[0] : o0;
        for (const n of !e0.n ? [0] : [...N, ...N.map(x => -x)]) for (const c of e0.c === undefined ? [0] : [0, ...C]) for (const k of e0.m === undefined ? [0] : N) for (const d of e0.dt && dt.length ? [...new Set(dt)] : [e0.dt]) {
            const e = { ...e0, ...(e0.n === undefined ? {} : { n }), ...(e0.c === undefined ? {} : { c }), ...(e0.m === undefined ? {} : { m: k }), ...(d ? { dt: d } : {}) }; if (e0.m !== undefined && !(k >= 2 && k <= 4)) continue; if (cfbNorm(make(e)) === s) return o0.t ? { ...o0, e: [e] } : e; } }
    return null;
}
const cfbForm = (T, de, form, j) => e => { const p = CB.sentence(e, T, form === 'main' ? 'play' : j ? 'enter' : 'turnStart', de, true); return (form === 'main' ? CB.main(p) : form === 'may' ? CB.mayText(p, de) : CB.inv(p, de)) + '.'; };
// „On your turn: (2), [Activate], Discard a card >>> …“ → Kosten und Rest, oder null
function cfbPower(s, T, de) {
    const m = /^(.*?) ?\[->\] (.+)$/.exec(s); if (!m) return null; let c = m[1]; const o = { t: 'power', cost: 0, act: false, sac: false };
    for (const w in CB.WHEN) { const p = CB.WHEN[w][+de].trim().toLowerCase(); if (c.startsWith(p)) { o.w = w; c = c.slice(p.length).trim(); } }
    const X = Object.keys(CB.XC).filter(x => CB.onOk(CB.XC[x], T)), xt = (x, n) => cfbNorm(CB.costText(x, T, n, de)), flips = de ? 'drehe ¤ um' : 'flip ¤', self = T === 'Hero' || T === 'Location' ? '\n' : cfbNorm(CB.lineText({ t: 'power', sac: true, e: [{ e: 'readyHero' }] }, T, de)).replace(/ \[->\].*$/, '');
    for (; c;) { let k; if (k = /^\[(\d+)\](?:, |$)/.exec(c)) o.cost = +k[1]; else if (k = /^\[act\](?:, |$)/.exec(c)) o.act = true; else if (c.startsWith(self)) { o.sac = true; k = [self + ', ']; }
        else if (T === 'Hero' && c.startsWith(flips)) { o.t = 'flip'; k = [flips + ', ']; }
        else { const m = /\d+|\b(?:two|three|four|five|six|seven|eight|nine|ten|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\b/.exec(c), N = m ? CFB_WORD[m[0]] || +m[0] : 1, x = X.find(x => c.startsWith(xt(x, N))); if (!x || o.x) return null; o.x = x; if (CB.XC[x].n) o.xn = N; k = [xt(x, N) + ', ']; } c = c.slice(k[0].length).trim(); }
    if (T === 'Hero' && m[2] === flips + '.') { o.t = 'flip'; return { o, rest: '' }; }
    return { o, rest: m[2] };
}
// Quest: „… Pay (2) to complete this quest.“ und „Reward: …“ → eine Zeile. loose: Bedingung unbekannt, nur die Zahl zählt (Vorschlag beim Tippen)
const cfbQuestCut = s => { const m = /^(.*?)\s*(?:reward|belohnung): ?(.+)$/.exec(s); return m ? [m[1], m[2]] : null; };
function cfbPay(s, de, loose) {
    const N = [...s.matchAll(CFB_NUMRE)].map(m => CFB_WORD[m[1]] || +m[1]), cost = +(/\[(\d+)\]/.exec(s) || [0, 0])[1];
    if (cost) for (const w of ['', ...Object.keys(CB.QW)]) for (const x of ['', ...Object.keys(CB.QX)]) for (const xn of x && CB.XC[x].n ? N : [0]) { const l = { t: 'reward', cost, ...(w ? { w } : {}), ...(x ? { x } : {}), ...(xn ? { xn } : {}) }; if (cfbNorm(CB.payText(l, de)) === s) return l; }
    return loose ? { t: 'reward', cost: cost || N[0] || 2 } : null;
}
function cfbParseLine(s0, T, de) {
    const s = T === 'Ally' && !de ? s0.replace(/\b(he|she|it) (deals|heals|may deal|may heal)\b/g, 'this ally $2').replace(/\b(himself|herself|itself)\b/g, 'this ally') : s0;      // gedruckt oft „he deals“
    const I = cfbIndex(T, de), L = cfbFind(I.line, s, e => CB.lineText({ t: cfbLT(e), e: [e] }, T, de)); if (L) return L;
    const ch = T === 'Ability' && (de ? /^bestimme eins: (.+); oder (.+)$/ : /^choose one: (.+); or (.+)$/).exec(s); if (ch) { const F = cfbForm(T, de, 'main'), a = cfbFind(I.main, ch[1] + '.', F), b = cfbFind(I.main, ch[2], F); return a && b ? { t: 'choose', e: [a, b] } : null; }
    if (T === 'Quest') {
        const c = cfbQuestCut(s), l = c && cfbPay(c[0], de); if (!l) return null; const S = c[1].split(/(?<=\.) /), F = cfbForm(T, de, 'main');
        for (let i = S.length; i > 0; i--) { const a = cfbFind(I.main, S.slice(0, i).join(' '), F), r = S.slice(i).join(' '), b = r && cfbFind(I.main, r, F); if (a && (!r || b)) return { ...l, e: [a, ...(b ? [b] : [])] }; } return null;
    }
    const pw = cfbPower(s, T, de); if (/\[->\]/.test(s) && !pw) return null; if (pw && !pw.rest) return { ...pw.o, e: [] };
    const heads = pw ? [{ ...pw.o, body: pw.rest, f: 'main' }] : [...(T === 'Ability' ? [{ t: 'play', body: s, f: 'main' }] : []), ...I.trig.filter(x => s.startsWith(x.s + ' ')).map(({ s: p, j, ...x }) => ({ ...x, j, body: s.slice(p.length + 1), f: 'inv' }))];
    for (const { body, f, j, ...h } of heads) for (const may of f === 'inv' ? [false, true] : [false]) {
        const S = body.split(/(?<=\.) /), map = may ? I['m' + (j || 0)] : f === 'inv' ? I['i' + (j || 0)] : I.main;
        for (let i = S.length; i > 0; i--) {                                                    // längster Baustein zuerst (manche haben zwei Sätze), der Rest ist der zweite Effekt
            const a = cfbFind(map, S.slice(0, i).join(' '), cfbForm(T, de, may ? 'may' : f, j)); let rest = S.slice(i).join(' '), b = null; if (!a) continue;
            if (rest && may) { const p = de ? 'falls du dies tust, ' : 'if you do, '; if (!rest.startsWith(p)) continue; rest = rest.slice(p.length); b = cfbFind(I.i0, rest, cfbForm(T, de, 'inv', 0)); } else if (rest) b = cfbFind(I.main, rest, cfbForm(T, de, 'main'));
            if (rest && !b) continue; return { ...h, ...(may ? { may: true } : {}), e: [a, ...(b ? [b] : [])] };
        }
    }
    return null;
}
// Schlüsselwörter der ersten Zeile („Protector, Mend 2“) → { kw, L: übrige Zeilen }
function cfbKwText(c, text = c.text) {
    const L = text.split('\n').map(cfbNorm).filter(Boolean), kw = {}, de = c.lang === 'de', N = { ...(de ? CU.DE : CU.EN), ...Object.fromEntries(Object.entries(CB.KW2).filter(([k]) => k !== 'dualWield').map(([k, n]) => [k, n[+de]])) }; if (c.type !== 'ally' || !L.length) return { kw, L };
    const q = L.length > 1 && cfbFind(cfbIndex('Ally', de).line, L[0], e => CB.lineText({ t: cfbLT(e), e: [e] }, 'Ally', de)), at = q && q.t === 'req' ? 1 : 0;      // eine Voraussetzung steht noch davor
    const l = L[at].replace(/\.$/, '').split(/, ?/).map(w => { const m = /^(.*?)(?: (\d+))?$/.exec(w), k = Object.keys(N).find(x => N[x].toLowerCase() === m[1]); return k && CU.NUM.includes(k) === !!m[2] ? [k, m[2] ? +m[2] : true] : null; });
    return l.every(Boolean) ? { kw: Object.fromEntries(l), L: L.filter((x, i) => i !== at) } : { kw, L };
}
// → { blocks, kw } oder null
// Zeilen einer Karte: bei Quests gehören „Bezahle …“ und „Belohnung: …“ zusammen
function cfbJoin(c, L) { if (c.type !== 'quest') return L; const i = L.findIndex(s => /^(reward|belohnung):/.test(s)); return i > 0 ? [...L.slice(0, i - 1), L[i - 1] + ' ' + L.slice(i).join(' ')] : L; }
function cfbParse(c, text = c.text, textB = c.textB) {
    const T = cfbType(c), de = c.lang === 'de'; if (!T) return null; const { kw, L: L0 } = cfbKwText(c, text), L = cfbJoin(c, L0).map(s => cfbNm(c, s));
    if (T === 'Hero') {
        const one = (t, b) => t.split('\n').map(cfbNorm).filter(Boolean).map(s => cfbParseLine(cfbNm(c, s), T, de)).map(l => l && (b ? { ...l, b: true } : l)), out = [...one(text), ...one(textB || '', true)], n = out.every(Boolean) && CB.cleanLines(out, T); if (!n || n.length !== out.length) return null;
        const y = cfbTexts({ ...c, blocks: n }), eq = (p, q) => cfbNm(c, cfbNorm(p)) === cfbNm(c, cfbNorm(q)); return eq(y.text, text) && eq(y.textB, textB || '') ? { blocks: n, kw } : null;
    }
    if (!L.length) return { blocks: [], kw }; const out = L.map(s => cfbParseLine(s.replace(/^(ongoing|andauernd): /, ''), T, de)); if (!out.length || out.some(x => !x)) return null;
    const n = CB.cleanLines(out, T); return n.length === L.length && cfbNorm(cfbText({ ...c, kw, blocks: n })) === cfbNorm(text) ? { blocks: n, kw } : null;
}
// Selbst geschriebener Text, den es als Bausteine gibt: übernehmen, die Karte bleibt spielbar und der Baukasten passt wieder dazu
// live: beim Tippen, der Text bleibt dabei wie getippt
function cfbAdopt(c, live = false) {
    if (!cfbType(c)) return false; const b = cfPlayBase(c), take = n => { Object.assign(c, n); if (!live) Object.assign(c, cfbTexts(c)); return true; };
    const o = b || c.from && c.orig && CU.can(CARDS[c.from]) && cfOrigOf(c) === CARDS[c.from] && c.orig.lang === c.lang && CARDS[c.from], tpl = b ? c.tpl : c.orig;
    if (o) {
        const P = CU.props(o), same = kw => cfPlain(c.text) === cfPlain(cfPlayText({ tpl }, o, { ...P, ...kw })); if (b && same(c.kw)) return false;
        const K = o.type === 'Ally' ? cfbKwText(c).kw : null, kw = K ? Object.fromEntries([...CU.KW.map(k => [k, CU.locked(o).includes(k) ? P[k] : !!K[k]]), ...CU.NUM.map(k => [k, CU.locked(o).includes(k) ? P[k] : K[k] || 0])]) : {};
        if (same(kw)) { const n = { base: o.id, tpl, kw }; if (!b) { delete n.tpl; n.tpl = { ...tpl }; c.blocks = []; } Object.assign(c, n); return true; }      // wieder der Originaltext bzw. nur andere Schlüsselwörter
    }
    if (!b && (!(c.text + (c.type === 'hero' ? c.textB || '' : '')).trim() || cfbSynced(c))) return false; const n = cfbParse(c); if (!n) return false;
    return take(b ? { base: 0, tpl: null, ...n } : n);                                         // b: Originalkarte mit anderen Effekten
}

// ---------------------------------------------------------------- Erraten, welcher Baustein gemeint ist („draw cards“ → „Draw two cards.“)
// Verglichen werden Wörter mit dem Verzeichnis (cfbIndex): Wortanfänge, Beugungen, zusammengesetzte Wörter und ein Tippfehler zählen auch
const CFB_STOP = new Set('a an the of your in to this that it its from and with you he his them ein eine einen einem einer der die das den dem des und von mit du dein deine deinen deinem er sie es seine seinen seines im ins zu auf an when wenn beim have has haben hat for für up my mein meine meinen i ich may can kann kannst darfst darf he she er sie es is ist wird werden each jeder jedes jeden'.replace(/ each jeder jedes jeden$/, '').split(' '));
const CFB_SYN = { cannot: "can't", cant: "can't", power: 'atk', kill: 'destroy', deal: 'deals', life: 'health', hp: 'health', enemy: 'opposing', creature: 'ally', minion: 'ally', return: 'owner\'s', bounce: 'owner\'s', untap: 'ready', tap: 'exhaust', summon: 'token', angriff: 'ang', leben: 'gesundheit', töte: 'zerstöre', vernichte: 'zerstöre', kreatur: 'verbündeten', beschwöre: 'spielstein', gegner: 'gegner', feind: 'gegner', betreten: 'betritt', etb: 'enters', dies: 'destroyed', dying: 'destroyed', stirbt: 'zerstört', tod: 'zerstört', hits: 'combat', mill: 'top', silence: 'interrupt', counterspell: 'interrupt', steal: 'control', root: 'attack', stun: 'next', trash: 'discards', betäube: 'nächsten', stiehl: 'kontrolle', übernimm: 'kontrolle' };
// Woran man einen Effekt erkennt, außer am Verb: ohne eines davon gibt es keinen Vorschlag
const CFB_KEYW = { charge: /capture|eroberung/, dmg: /damage|schaden/, dmgAll: /damage|schaden/, bounce: /owner|besitzer/, recall: /owner|besitzer/, ready: /ready|bereit/, atk: /^(atk|ang)$/, kw: /ferocity|protector|elusive|stealth|long|wildheit|beschützer|unangreifbar|verstohlenheit|reichweite/, counter: /counter|marke/, token: /token|spielstein/, regrow: /graveyard|friedhof/, peek: /hand/, take: /hand/, mill: /top|oberste/, dmgUp: /damage|schaden/, noAtk: /^attack$|angreifen/, hpDown: /health|gesundheit/, assault: /assault|sturmangriff/, control: /control|kontrolle/, gyTake: /graveyard|friedhof/, raise: /graveyard|friedhof/, teamAtk: /^(atk|ang)$/, heroAtk: /^(atk|ang)$/, heroKwT: /protector|elusive|stealth|long|beschützer|unangreifbar|verstohlenheit|reichweite/, selfDmg: /damage|schaden/, topRes: /resource|ressourcen/, stun: /next|nächsten/ };
const cfbToks = t => (cfbKey(t).replace(/[[\]]/g, ' ').match(/[+-]?#|[\p{L}'’]+/gu) || []);
// Eindeutige Wendungen: diese Effekte bzw. Auslöser sind dann gemeint
const CFB_HINT = [[/up to|bis zu|\d targets|\d ziele/, 'dmgUp'], [/reviv|resurrect|beleb/, 'raise'], [/graveyard.*hand|friedhof.*hand/, 'gyTake'], [/can'?t attack|cannot attack|nicht angreifen/, 'noAtk'], [/^(all|alle)\b.*this turn|in diesem zug.*alle/, 'teamAtk']];
const CFB_HINT_T = [[/damaged|dealt damage|schaden (be|er)(komm|häl|leid)|(bekommt|erhält|erleidet) schaden/, 'damaged'], [/end of each|ende jedes/, 'eachEnd'], [/start of each|beginn jedes/, 'eachStart']];
function cfbSim(q, t) {
    if (q === t) return 1; if (/^hea?l/.test(q) && q !== 'health' && (t === 'health' || /^heilig/.test(t))) return 0; if (t.length > 5 && q.length > t.length && q.endsWith(t)) return .9;       // „heal“ ist nicht „health“; „feuerschaden“ zählt als „schaden“ if (q.endsWith('#') || t.endsWith('#')) return q === '#' && t.endsWith('#') || t === '#' && q.endsWith('#') ? .9 : 0; if (q.length < 3 || t.length < 3) return 0; if (t.startsWith(q) || t.length > 3 && q.startsWith(t)) return .92; if (q.length > 4 && t.includes(q)) return .88;
    let p = 0; while (p < q.length && q[p] === t[p]) p++; if (p >= 4 && p >= .6 * Math.max(q.length, t.length)) return .85;
    if (q.length < 5 || Math.abs(q.length - t.length) > 1) return 0; let e = 0; while (e < q.length - p && e < t.length - p && q[q.length - 1 - e] === t[t.length - 1 - e]) e++; return p + e >= Math.max(q.length, t.length) - 1 ? .8 : 0;
}
// Wörter aller Bausteine: E Effekte (Grundform), L ganze Zeilen (dauerhaft, anlegen …), H Auslöser
function cfbVoc(T, de) {
    const I = cfbIndex(T, de); if (I.voc) return I.voc; const W = new Map(), id = w => { if (!W.has(w)) W.set(w, W.size); return W.get(w); }, ids = t => [...new Set(cfbToks(t))].map(id);
    const E = [], L = []; for (const [k, l] of I.main) for (const e of l) { if (e.pl === 'that' || e.tg === 'attached') continue; const d = CB.E[e.e], toks = [...new Set(cfbToks(k))], verb = (d[de ? 'de' : 'en'](e, { sub: '', self: '', selfA: '' }).v || '').toLowerCase();
        E.push({ e, all: toks.map(id), eff: toks.filter(w => !CFB_STOP.has(w) && !w.endsWith('#')).map(id), key: toks.filter(w => w === verb && !/^(put|lege|has|hat|have|haben|kann)$/.test(w) || CFB_KEYW[e.e] && CFB_KEYW[e.e].test(w)).map(id), def: d.tg && e.tg === d.tg[0] ? 1 : 0, pos: (d.pl ? d.pl.indexOf(CB.plOf(e)) : 0) + (d.tg ? d.tg.indexOf(e.tg) * .4 : 0) + (e.u ? 1 : 0) + Object.keys(CB.E).indexOf(e.e) * .05 }); }
    for (const [k, l] of I.line) for (const x of l) L.push({ x, all: ids(k), eff: ids(k).filter(i => !CFB_STOP.has([...W.keys()][i])) });
    const H = I.trig.map((h, i) => ({ h, all: ids(h.s), eff: ids(h.s).filter(i => !CFB_STOP.has([...W.keys()][i])), i: Object.keys(CB.T).indexOf(h.t) })), df = new Float64Array(W.size); E.forEach(e => e.all.forEach(i => df[i]++)); H.forEach(e => e.all.forEach(i => df[i] += 8)); L.forEach(e => e.all.forEach(i => df[i]++));
    return I.voc = { W: [...W.keys()], E, L, H, idf: [...df].map(n => Math.log(1 + (E.length + L.length) / Math.max(1, n))) };
}
function cfbGuessOne(s, c, de, trig) {
    const T = cfbType(c), V = cfbVoc(T, de), dts = /damage|schaden/.test(s) ? /^(melee|ranged|arcane|fire|frost|holy|nature|shadow|nahkampf|distanz|arkan|feuer|heilig|natur|schatten)$/ : /^$/, Q = [...new Set(cfbToks(s).map(w => CFB_SYN[w] || (/^(attack|angriff)$/.test(w) && /[+−-] ?\d/.test(s) ? (de ? 'ang' : 'atk') : w)))].filter(w => !dts.test(w)), hint = (CFB_HINT.find(([r, e]) => r.test(s) && !(e === 'noAtk' && T === 'Ally' && !/target|enemy|opposing|deiner wahl|gegner/.test(s))) || [])[1], hintT = trig && (CFB_HINT_T.find(([r]) => r.test(s)) || [])[1]; if (!Q.some(w => !w.endsWith('#') && !CFB_STOP.has(w))) return null;
    const w = Q.map(q => { let idf = 0; const o = new Map(); V.W.forEach((t, i) => { const v = cfbSim(q, t); if (v) { o.set(i, v); idf = Math.max(idf, V.idf[i] * v); } }); return { o, w: CFB_STOP.has(q) ? .15 : o.size ? idf : 5, need: !CFB_STOP.has(q) }; }), sum = w.reduce((a, x) => a + x.w, 0);
    const many = /(^| )(allies|verbündete|others?|andere)( |$)/.test(s), anyT = !Q.some(q => /^(all(y|ies)|hero|verb|held)/.test(q)), m = all => { const v = new Float64Array(w.length), on = new Set(); w.forEach((x, k) => { let b = 0, bi = -1; for (const i of all) { const y = x.o.get(i); if (y > b) { b = y; bi = i; } } v[k] = b; if (b) on.add(bi); }); return { v, on, got: v.reduce((a, b, k) => a + b * w[k].w, 0) }; };
    const eh = (e, r) => e.eff.length ? e.eff.filter(i => r.on.has(i)).length / e.eff.length : 0; let best = null;
    const see = (sc, v, effHit, l) => { if (!best || sc > best.sc + 1e-9) best = { sc, cov: v.reduce((a, b, k) => a + b * w[k].w, 0) / sum, miss: w.filter((x, k) => x.need && !v[k]).length, effHit, l }; };
    if (trig) for (const e of V.L) { const r = m(e.all), h = eh(e, r); if (h >= .4) see(r.got / sum + h * .15 - .03 + (many && e.x.t === 'aura' && !/this turn|in diesem zug/.test(s) ? .05 : 0), r.v, h, e.x); }
    const E = V.E.filter(e => !trig || e.e.e !== 'interrupt' || T === 'Ability').map(e => ({ e, r: m(e.all) })).filter(x => x.e.key.some(i => x.r.on.has(i)) || x.e.e.e === hint).sort((a, b) => b.r.got - a.r.got).slice(0, 160);
    const H = !trig || T === 'Ability' ? [{ h: { t: 'play' }, v: null, i: 0, hit: 1 }] : []; if (trig) for (const x of V.H) { const r = m(x.all), h = eh(x, r); if (h >= .34 || x.h.t === hintT || T !== 'Ability' && x.h.t === (T === 'Ally' ? 'enter' : 'turnStart')) H.push({ h: x.h, v: r.v, i: x.i, hit: h }); }
    for (const { e, r } of E) for (const h of H) {
        if (trig && h.h.t !== 'play' && !CB.effOk(e.e.e, h.h.t, T)) continue; const v = h.v ? r.v.map((x, k) => Math.max(x, h.v[k])) : r.v, x = eh(e, r); let got = 0; v.forEach((a, k) => { got += a * w[k].w; }); const gain = h.v ? (got - r.got) / sum : 0;      // ein Auslöser muss Wörter erklären, die der Effekt nicht erklärt
        see(got / sum + x * .15 + (!h.v ? 0 : h.h.t === hintT ? .4 : gain > .04 ? h.hit * .06 : T === 'Ability' ? -.25 : 0) + (e.e.e === hint ? .45 : 0) + (anyT && e.def ? .1 : 0) - e.pos * .012 - h.i * .003, v, x, { t: h.h.t, ...(h.h.k ? { k: h.h.k } : {}), e: [e.e] });
    }
    if (!best || best.cov < .6) return null; const N = [...s.matchAll(CFB_NUMRE)].map(x => CFB_WORD[x[1]] || +x[1]), e = { ...best.l.e[0] }, d = CB.tab(best.l.t)[e.e], dt = /\b(melee|ranged|arcane|fire|frost|holy|nature|shadow|nahkampf|distanz|arkan|feuer|heilig|natur|schatten)/.exec(s);
    if (d.n && N.length) e.n = /[-−]\s*\d/.test(s) && d.n[0] < 0 ? -N[0] : N[0]; else if (d.n && d.n[0] < 0) e.n = Math.abs(e.n); if (d.dt) e.dt = dt ? CFB_DT[dt[1]] || dt[1][0].toUpperCase() + dt[1].slice(1) : c.atkType || e.dt; if (e.m !== undefined) e.m = N.length > 1 ? N[1] : 2; if (e.c !== undefined && N.length > (d.n ? 1 : 0)) e.c = N[d.n ? 1 : 0];
    return { l: { ...best.l, e: [e] }, sure: !best.miss && best.effHit >= .12, may: /\b(may|kann(st)?|darfst)\b/.test(s) };
}
// → { blocks, kw, sure } oder null; sure: jedes Wort passt, der Text darf ersetzt werden
function cfbGuess(c) {
    const T = cfbType(c), de = c.lang === 'de'; if (!T || !c.text.trim()) return null; const { kw, L: L0 } = cfbKwText(c), L = cfbJoin(c, L0).map(s => cfbNm(c, s)), out = []; let sure = true; if (!L.length || L.length > CB.MAX_LINES) return null;
    for (const s0 of L) {
        const s = s0.replace(/^(ongoing|andauernd): ?/, ''), x = cfbParseLine(s, T, de); if (x) { out.push(x); continue; }
        if (T === 'Quest') {
            const c0 = cfbQuestCut(s) || (/(complete|abzuschließen)/.test(s) ? null : ['', s]); if (!c0) return null; const l = { ...cfbPay(c0[0], de, true), e: [] };
            for (const p of c0[1].split(/(?<=\.) /).slice(0, CB.MAX_EFF)) { const g = cfbGuessOne(p, c, de, false); if (!g) break; l.e.push(g.l.e[0]); } if (!l.e.length) return null; sure = false; out.push(l); continue;
        }
        const pw = /^((?:\[(?:\d+|act)\](?:, ?)?)+|[^>]*?)(?:\[->\]|->|>>>?|→) ?(.+)$/.exec(s), S = (pw ? pw[2] : s).split(/(?<=\.) /).slice(0, CB.MAX_EFF); let l = null;
        for (const [i, p] of S.entries()) { const g = cfbGuessOne(p, c, de, !i && !pw); if (!g) { sure = false; if (!i) return null; break; } sure = sure && g.sure; if (l) l.e.push(g.l.e[0]); else { l = g.l; if (g.may && CB.TRIG(l.t)) l.may = true; } if (['aura', 'attach', 'req'].includes(l.t)) break; }
        if (pw) Object.assign(l, { t: T === 'Hero' && /flip|drehe/.test(pw[1]) ? 'flip' : 'power', cost: +(/\d+/.exec(pw[1]) || [0])[0], act: /\[act\]|activate|aktiv/.test(pw[1]), sac: /destroy|zerstör/.test(pw[1]) }); out.push(l);
    }
    if (T === 'Hero') out.push(...cfbLines(c).filter(l => l.b)); const n = CB.cleanLines(out, T); return n.length === out.length ? { blocks: n, kw, sure } : null;
}
// Nach einer kurzen Tipp-Pause: genau erkannt → übernehmen, sonst den besten Vorschlag rechts einstellen
function cfbLive() {
    const c = CF.c; if (CF.edit !== 'text' || !cfbType(c)) return; if (CFD.isBack(c)) { cfbAdopt(c, true); cfPlaySync(); return; } CF.guess = null;
    if (!cfbAdopt(c, true) && !(cfPlayBase(c) ? cfPlayState(c).id || cfPlayState(c).same : cfbSynced(c))) { const g = cfbGuess(c); if (g) { CF.guess = { text: c.text, ...g }; if (g.sure && cfPlayBase(c)) { c.base = 0; c.tpl = null; } if (!cfPlayBase(c)) { c.blocks = g.blocks; if (c.type === 'ally') c.kw = { ...g.kw }; } } }
    cfPlaySync(); cfPaint();
}
// Eingabe beendet: ein sicherer Vorschlag schreibt den Text gleich richtig hin
function cfbFinish() {
    const c = CF.c; clearTimeout(CF.liveT); if (cfbAdopt(c)) { CF.guess = null; return true; } if (CFD.isBack(c)) return false;
    if (!cfbType(c) || !c.text.trim() || (cfPlayBase(c) ? !cfPlayState(c).why : cfbSynced(c))) return false;
    const g = cfbGuess(c); CF.guess = g && { text: c.text, ...g }; if (!g) return false; if (!g.sure) { if (!cfPlayBase(c)) c.blocks = g.blocks; return true; }
    cfMark(); cfbTake(g); showToast(tr('Als Effekt erkannt. „Rückgängig“ holt deinen Text zurück.'), false, 3600); return true;
}
function cfbTake(g) { const c = CF.c; Object.assign(c, { base: 0, tpl: null, blocks: g.blocks }, c.type === 'ally' ? { kw: { ...g.kw } } : {}); Object.assign(c, cfbTexts(c)); CF.guess = null; }
// ---------------------------------------------------------------- Original oder neu? (Stempel)
// Originalkarte mit diesem Namen, englisch oder deutsch
function cfByName(name) {
    const n = name.trim().toLowerCase(), de = typeof CLANG !== 'undefined' && CLANG.ready; if (!n) return null;
    if (!CF.names || CF.namesDe !== de) { CF.namesDe = de; CF.names = new Map(); const D = de ? clNames() : {}; for (const x of Object.values(CARDS)) if (!x.isToken) for (const y of [x.name, D[x.name]]) if (y && !CF.names.has(y.toLowerCase())) CF.names.set(y.toLowerCase(), x); }
    return CF.names.get(n) || null;
}
function cfOrigOf(c) { const n = cfByName(c.name || ''), f = CARDS[c.from || c.base]; return n && f && (f.name === n.name) ? f : n; }
// Balance anders als das Original? Aussehen (Bild, Set, Spruch, Künstler, Stil …) zählt nicht
function cfRebalanced(c, cd) {
    const O = c.orig || c.tpl; if (!O || cd.id !== (c.from || c.base)) return true;
    return ['cost', 'atk', 'hp', 'armor', 'strike', 'atkType', 'type', 'instant', 'sub', 'tag', 'side', 'classes', ...(O.style && O.style !== c.style ? [] : ['frame', 'word'])].some(k => JSON.stringify(c[k] || '') !== JSON.stringify(O[k] || '')) || cfPlain(c.text) !== cfPlain(O.text || '') || O.textB !== undefined && cfPlain(c.textB || '') !== cfPlain(O.textB);
}
// 'custom': Name ohne Originalkarte oder Text, den das Spiel nicht versteht; 're': geändertes Original (auch mit gestrichenen Effekten); '' = unverändert
function cfStampOf(c) {
    const cd = cfOrigOf(c); if (!cd) return cfWorth(c) ? 'custom' : ''; if (!cfRebalanced(c, cd)) return '';
    const O = c.orig || c.tpl, b = cfPlayBase(c), L = t => (t || '').split('\n').map(cfbNorm).filter(Boolean), left = O ? L(O.text) : [];
    const known = !c.text.trim() || CF.guess && CF.guess.sure && CF.guess.text === c.text || (b ? cfPlain(c.text) === cfPlain(cfPlayText(c, b, { ...CU.props(b), ...c.kw })) : !!cfbType(c) && cfbSynced(c)) || L(c.text).every(x => left.includes(x)) || !!cfbParse(c);
    return known ? 're' : 'custom';
}

// Typzeile lesen, englisch oder deutsch: „Night Elf Druid“ → Volk und Klasse
function cfbWords(sub) {
    let t = ' ' + (sub || '').replace(/\(.*?\)/g, ' ').replace(/[—–,]/g, ' ') + ' '; for (const [de, en] of Object.entries(CFB_DE)) t = t.replace(new RegExp(`(?<=\\s)${de}(?=\\s)`, 'g'), en);
    t = t.replace(/\s+/g, ' ').trim(); const cls = CB.CLASSES.find(k => t === k || t.endsWith(' ' + k)) || ''; return { cls, types: cls ? t.slice(0, -cls.length).trim() : t };
}
// Beruf und Talent, englisch oder deutsch geschrieben
const CFB_PROF = { Alchimie: 'Alchemy', Schmiedekunst: 'Blacksmithing', Verzauberkunst: 'Enchanting', Ingenieurskunst: 'Engineering', Kräuterkunde: 'Herbalism', Inschriftenkunde: 'Inscription', Juwelenschleifen: 'Jewelcrafting', Lederverarbeitung: 'Leatherworking', Bergbau: 'Mining', Kürschnerei: 'Skinning', Schneiderei: 'Tailoring' };
const cfbProf = t => CB.PROFS.find(p => p.toLowerCase() === t.trim().toLowerCase()) || CFB_PROF[Object.keys(CFB_PROF).find(p => p.toLowerCase() === t.trim().toLowerCase())] || '';
const cfbTalent = t => Object.keys(CB.SPEC).find(k => [k, CB.SPEC[k]].some(x => x.toLowerCase() === t.trim().toLowerCase())) || '';
// Karte der Schmiede → Beschreibung für das Spiel: { def, id } oder { why }
function cfbState(c) {
    const T = cfbType(c); if (!T) return { why: c.type === 'equip' ? tr('Ausrüstung mit Lebenspunkten geht im Spiel nicht.') : tr('Meisterhelden sind nur zum Ansehen und Drucken.'), off: true };
    const bad = [], int = (k, n, lo, hi) => { if (!/^\d{1,2}$/.test(c[k]) || +c[k] < lo || +c[k] > hi) bad.push(n); return +c[k]; };
    const name = c.name.trim(), orig = cfOrigOf(c), re = orig && orig.type === T ? orig : null, taken = !re && !!cfByName(name);
    if (name.length < 2) return { why: tr('Gib der Karte zuerst einen Namen.') }; if (taken) return { why: tr`„${name}“ gibt es schon als Originalkarte. Gib deiner Karte einen eigenen Namen.` };
    if (!cfbSynced(c) && CF.guess && CF.guess.text === c.text && CF.guess.sure && CF.edit === 'text') return { why: tr`Erkannt: ${cfPlain(cfbText({ ...c, ...CF.guess }))}`, live: true };
    if (!cfbSynced(c) && CF.guess && CF.guess.text === c.text) return { why: tr`Meintest du „${cfPlain(cfbText({ ...c, ...CF.guess }))}“?`, free: true, guess: true };
    if (!cfbSynced(c) && c.orig && cfPlain(c.text) === cfPlain(c.orig.text || '')) return { why: tr('Diesen Originaltext gibt es nicht in Bausteinen. Bau rechts eigene Effekte, dann ist die Karte spielbar.'), free: true };
    if (!cfbSynced(c)) return { why: tr('Den Kartentext hast du selbst geschrieben. Freien Text versteht das Spiel nicht – diese Karte ist nur zum Ansehen und Drucken.'), free: true };
    if (re && !cfRebalanced(c, re)) return { same: true };
    if (T === 'Ability' && c.hp !== '') return { why: tr('Totems mit eigenen Effekten gehen im Spiel noch nicht.') };
    const O = re && c.orig, keep = k => !!O && JSON.stringify(c[k] || '') === JSON.stringify(O[k] || ''), idt = keep('sub') && keep('tag');
    if (c.type === 'ally' && !(keep('frame') && idt) && !['a', 'h', 'n', 'b', 'g'].includes(c.frame)) return { why: tr('Im Spiel gehen nur die Rahmen Allianz, Horde, Neutral und Dungeon.') };
    const side = c.type === 'ally' ? c.frame : c.side, w = cfbWords(c.sub), eq = c.type === 'equip';
    const def = { name, type: T, cost: ['Hero', 'Quest', 'Location'].includes(T) ? 0 : int('cost', tr('Kosten'), 0, 20), instant: c.instant, factions: { a: ['Alliance'], h: ['Horde'], b: ['Alliance', 'Horde'] }[side] || [], classes: c.classes, kw: cfbKw(c), lines: cfbLines(c), atkType: c.atkType };
    if (T === 'Ally') Object.assign(def, { atk: int('atk', tr('Angriff'), 0, 30), hp: int('hp', tr('Leben'), 1, 40), types: w.types, cls: w.cls });
    if (T === 'Hero') {
        const cl = [...c.classes, w.cls].filter((x, i, l) => CB.CLASSES.includes(x) && l.indexOf(x) === i), both = [c.tag, c.tag2].join('/').split(/\s*[\/,]\s*/).map(cfbProf), tal = cfbTalent(c.sub2 || (/\((.+?)\)/.exec(c.sub) || [])[1] || '');
        if (!cl.length && !(re && idt)) return { why: tr('Wähle links die Klasse des Helden: Sie bestimmt, welche Karten in sein Deck dürfen.') };
        Object.assign(def, { hp: int('hp', tr('Leben'), 1, 99), types: w.types, cls: cl[0], cls2: cl[1], prof: both.filter(Boolean), talent: /^t/.test(c.frame) ? 'Traitor' : tal, kind: { m: 'm', s: 's' }[c.frame] || '', factions: { a: ['Alliance'], ta: ['Alliance'], h: ['Horde'], th: ['Horde'], b: ['Alliance', 'Horde'] }[c.frame] || [] });
    }
    if (T === 'Location') { const need = Math.max(0, ...def.lines.filter(l => l.x === 'charge').map(l => l.xn)); Object.assign(def, { types: ({ Stadt: 'City', Schlachtfeld: 'Battleground', Ziel: 'Objective', Jahrmarkt: 'Faire' })[c.sub.trim()] || c.sub, cap: /^\d{1,2}$/.test(c.cap) ? +c.cap : 0 }); if (def.cap && def.cap < need) return { why: tr`Die Kapazität (${def.cap}) ist kleiner als die ${need} Marken, die deine Kraft braucht.` }; }
    if (T === 'Weapon') Object.assign(def, { atk: int('atk', tr('Angriff'), 0, 30), strike: int('strike', tr('Schlagkosten'), 0, 20) }); if (T === 'Armor') def.def = int('armor', tr('Rüstung'), 0, 20);
    if (eq) { const s = c.sub.split(/\s+[—–-]\s+/).pop(), slot = c.tag.replace(/\s*\(\d+\)\s*$/, '').trim(); def.types = /^(1H |2H |Two-Handed |Zweihand)?(Weapon|Armor|Item|Waffe|waffe|Rüstung|Gegenstand)$/.test(s) ? '' : s; def.slot = CFB_SLOT[slot] || slot; def.twoHanded = /2H|Two-Handed|Zweihand/i.test(c.sub); }
    if (T === 'Ability' && !def.lines.length) return { why: tr('Eine Fähigkeit braucht mindestens einen Effekt.') }; if (T === 'Quest' && !def.lines.some(l => l.t === 'reward')) return { why: tr('Eine Quest braucht eine Belohnung.') }; if (T === 'Location' && !def.lines.length) return { why: tr('Ein Ort braucht mindestens einen Effekt.') };
    if (bad.length) return { why: tr`Bitte eine Zahl einstellen: ${bad.join(', ')}` };
    if (re) { def.re = re.id; if (idt) def.idt = true; if (keep('frame') && keep('side')) def.factions = re.allowedFactions || []; if (keep('classes')) def.classes = re.allowedClasses || []; }
    const a = c.art; def.look = { sub2: c.sub2, tag2: c.tag2, style: c.style, frame: c.frame, side: c.side, sub: c.sub, tag: c.tag, word: c.word, flavor: c.flavor, set: c.set, num: c.num, max: c.max, block: c.block, artist: c.artist, copy: c.copy, rarity: c.rarity, lang: c.lang, rail: c.rail, basic: c.basic, edge: c.edge, emblem: c.emblem, mark: c.mark, art: a ? { id: a.id, src: a.src, crop: a.crop, x: a.x, y: a.y, z: a.z, ...CB.artFx(a) } : null, ...(re && name !== re.name ? { nm: name } : {}) };
    const id = CU.define(def); return id ? { id } : { why: tr('Diese Karte lässt sich so nicht bauen.') };
}
// Beschreibung → Karte der Schmiede (Kartenbild im Spiel)
function cfbCard(d) {
    const t = { Ally: 'ally', Ability: 'ability', Hero: 'hero', Quest: 'quest', Location: 'location' }[d.type] || 'equip', free = ['hero', 'quest', 'location'].includes(t), S = v => v === undefined ? '' : String(v), L = d.look, de = L.lang === 'de';
    return CFD.fix({ ...cfBlank(), ...L, id: 'cu', type: t, view: '', name: L.nm || d.name, cost: free ? '' : S(d.cost), cap: d.cap ? S(d.cap) : '', atk: S(d.atk), hp: S(d.hp), armor: S(d.def), strike: S(d.strike), atkType: d.atkType || 'Melee', classes: t === 'hero' ? [d.cls, d.cls2].filter(Boolean) : d.classes.length || t !== 'equip' ? [...d.classes] : [...CFD.CLASSES], instant: d.instant, text: cfbCodes(CB.text({ ...d, name: L.nm || d.name }, de, '\n', 0)), textB: t === 'hero' ? cfbCodes(CB.text({ ...d, name: L.nm || d.name }, de, '\n', 1)) : '' });
}

// ---------------------------------------------------------------- Bedienfeld
// opts: { Wert: Name } oder Gruppen [[Überschrift, { … }]]; ok(Wert) blendet aus, was hier nicht geht
function cfbSel(at, k, opts, v, ok = () => true) {
    const o = l => Object.entries(l).filter(([x]) => ok(x)).map(([x, n]) => `<option value="${x}"${x === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
    return `<select data-bl="${at}" data-bk="${k}">${Array.isArray(opts) ? opts.map(([n, l]) => { const h = o(l); return h && `<optgroup label="${esc(n)}">${h}</optgroup>`; }).join('') : o(opts)}</select>`;
}
const cfbNum = (at, k, v, lo, hi, label = '') => `<span class="cf-bn"${label ? ` title="${esc(label)}"` : ''}>${label ? `<small>${esc(label)}</small>` : ''}<button data-a="bn" data-at="${at}" data-v="${k}" data-d="-1" data-lo="${lo}" data-hi="${hi}">−</button><b>${v}</b><button data-a="bn" data-at="${at}" data-v="${k}" data-d="1" data-lo="${lo}" data-hi="${hi}">+</button></span>`;
const cfbTog = (at, k, on, n) => `<button class="cf-tog${on ? ' on' : ''}" data-a="bflag" data-at="${at}" data-v="${k}">${n}</button>`;
function cfbEffHtml(e, i, j, line, T, L) {
    const E = CB.TRIG(line.t) || CB.MAIN(line.t), had = E && (line.e.slice(0, j).some(CB.isTgt) || ['eachStart', 'eachEnd'].includes(line.t)), no = line.t === 'choose' || line.t === 'play' && (L.some(l => l.t === 'choose') || L.slice(0, i).some(l => l.t === 'play' && l.e.some(CB.isTgt))), at = i + '.' + j, d = CB.tab(line.t)[e.e], att = L.some(l => l.t === 'attach');   // nur ein Spieler-Ziel beim Ausspielen
    const pick = (k, l) => { const O = cfbOpt(k); return cfbSel(at, k, Object.fromEntries(l.map(x => [x, O[x]])), e[k]); }; let h = '<div class="cf-be">';
    if (E) h += cfbSel(at, 'e', cfbEffect(), e.e, k => CB.effOk(k, line.t, T) && !!CB.cleanEff({ e: k }, line.t, T, had, no)); else if (line.t === 'aura') h += cfbSel(at, 'e', cfbAura(), e.e, k => CB.onOk(CB.A[k], T) && (!CB.A[k].att || att));
    if (d.pl) { const O = cfbOpt('pl'); h += cfbSel(at, 'pl', Object.fromEntries(CB.pls(e.e, had, no).map(x => [x, O[x]])), CB.plOf(e)); }
    if (d.xc) h += pick('xc', d.xc); if (d.n && !(d.xc && e.xc !== 'dmgHero') && !e.ex) h += cfbNum(at, 'n', e.n > 0 && (['atk', 'teamAtk', 'heroAtk'].includes(e.e) || line.t === 'aura' && !/Less|Ass$/.test(e.e)) ? (e.e === 'foeAtk' ? '−' : '+') + e.n : e.e === 'hpDown' ? '−' + e.n : e.n || 0, d.n[0], d.n[1], line.t === 'attach' ? tr('Schaden') : ''); if (d.dt && (line.t !== 'attach' || e.n)) h += pick('dt', Array.isArray(d.dt) ? d.dt : CB.DMG);
    if (d.u) h += cfbTog(at, 'u', e.u, tr('Nicht verhinderbar')); if (d.m) h += cfbNum(at, 'm', e.m, d.m[0], d.m[1], tr('Ziele bis'));
    if (d.tg) h += pick('tg', d.tg.filter(x => (x !== 'attached' || att) && (!E || (CB.cleanEff({ e: e.e, tg: x }, line.t, T, had, no) || {}).tg === x))); if (e.c !== undefined) h += cfbNum(at, 'c', e.c, 0, 15, tr('Kosten bis')); if (d.ex) h += cfbTog(at, 'ex', e.ex, tr('Dabei erschöpfen'));
    for (const k of ['who', 'kw', 'tok', 'what', 'all', 'rc', 'rq']) if (d[k]) h += pick(k, d[k]);
    return h + ((j || line.t === 'flip') && line.t !== 'choose' ? `<button class="cf-bx" data-a="bdel" data-v="${at}" title="${tr('Entfernen')}">×</button>` : '') + '</div>';
}
function cfbHtml(c) {
    const T = cfbType(c), S = cfbState(c); if (!T) return `<p>${esc(S.why)}</p>`;
    const L = cfbLines(c), once = t => ['attach', 'req', 'cost', 'choose', 'flip', 'reward'].includes(t), flips = L.some(l => l.t === 'flip'); let h = ''; if (T === 'Ally') h += cfKwHtml(c.kw || {}, c.lang, []);
    h += L.map((l, i) => {
        const E = CB.TRIG(l.t) || CB.MAIN(l.t), xs = k => !k || CB.onOk(CB.XC[k], T);
        return `<div class="cf-bl">${cfbSel(i, 't', cfbTrigger(), l.t, k => CB.T[k].on.includes(T) && !(once(k) && k !== l.t && L.some(x => x.t === k)))}<button class="cf-bx" data-a="bdel" data-v="${i}" title="${tr('Entfernen')}">×</button>`
        + (l.k ? `<div class="cf-be">${cfbSel(i, 'k', cfbOpt('k'), l.k)}</div>` : '')
        + (T === 'Hero' && flips && l.t !== 'flip' ? `<div class="cf-be">${cfbTog(i, 'b', l.b, tr('Auf der Rückseite'))}<small>${l.b ? tr('gilt nach dem Umdrehen') : tr('gilt bis zum Umdrehen')}</small></div>` : '')
        + (l.t === 'flip' || l.t === 'reward' ? `<div class="cf-be">${cfbNum(i, 'cost', l.cost, l.t === 'reward' ? 1 : 0, 15, tr('Kosten'))}${cfbSel(i, 'w', cfbOpt(l.t === 'reward' ? 'qw' : 'w'), l.w || '', k => k !== 'once')}</div><div class="cf-be">${cfbSel(i, 'x', cfbOpt('x'), l.x || '', k => l.t === 'reward' ? !k || !!CB.QX[k] : xs(k) && !(k && CB.XC[k].self))}${l.xn ? cfbNum(i, 'xn', l.xn, CB.XC[l.x].n[0], CB.XC[l.x].n[1]) : ''}</div>` : '')
        + (l.t === 'reward' ? `<div class="cf-be"><small>${tr('Belohnung')}</small></div>` : '')
        + (l.t === 'power' ? `<div class="cf-be">${cfbNum(i, 'cost', l.cost, 0, 15, tr('Kosten'))}${cfbTog(i, 'act', l.act, tr('Erschöpfen'))}${['Hero', 'Location'].includes(T) ? '' : cfbTog(i, 'sac', l.sac, tr('Karte zerstören'))}</div><div class="cf-be">${cfbSel(i, 'x', cfbOpt('x'), l.x || '', k => xs(k) && !(k && CB.XC[k].self && l.sac))}${l.xn ? cfbNum(i, 'xn', l.xn, CB.XC[l.x].n[0], CB.XC[l.x].n[1]) : ''}${cfbSel(i, 'w', cfbOpt('w'), l.w || '')}</div>` : '')
        + (CB.TRIG(l.t) && CB.mayOk(l.e[0]) ? `<div class="cf-be">${cfbTog(i, 'may', l.may, tr('Du darfst'))}${l.may && l.e.length > 1 ? `<small>${tr('der zweite Effekt nur, wenn du es tust')}</small>` : ''}</div>` : '')
        + l.e.map((e, j) => cfbEffHtml(e, i, j, l, T, L)).join('') + (E && l.t !== 'choose' && l.e.length < CB.MAX_EFF ? `<button class="cf-badd" data-a="badd2" data-v="${i}">+ ${l.e.length ? tr('und noch ein Effekt') : tr('Effekt beim Umdrehen')}</button>` : '') + '</div>'; }).join('');
    if (L.length < (T === 'Quest' ? 2 : CB.MAX_LINES)) h += `<button class="cf-b cf-bnew" data-a="badd">+ ${tr('Effekt')}</button>`;
    return h;
}
// Zeilen ändern: der Kartentext folgt immer; ersetzt er einen selbst geschriebenen Text, sagt ein Hinweis, wie er zurückkommt
function cfbSet(fn, force) {
    const c = CF.c, lost = !force && c.text.trim() && !cfbSynced(c), n = { ...c, blocks: JSON.parse(JSON.stringify(cfbLines(c))) }; fn(n.blocks, n); n.blocks = cfbLines(n);
    cfSet({ blocks: n.blocks, kw: n.kw, ...(lost && !n.blocks.length ? {} : cfbTexts(n)) });
    if (lost && n.blocks.length) showToast(tr('Der Kartentext kommt jetzt aus dem Baukasten. „Rückgängig“ holt deinen Text zurück.'), false, 4200);
}
const cfbFirst = T => ({ Hero: { t: 'flip', cost: 3, e: [{ e: 'dmg' }] }, Quest: { t: 'reward', cost: 2, e: [{ e: 'draw' }] }, Location: { t: 'power', cost: 2, act: true, e: [{ e: 'draw' }] }, Ability: { t: 'play', e: [{ e: 'dmg' }] }, Ally: { t: 'enter', e: [{ e: 'dmg' }] } }[T] || { t: 'turnStart', e: [{ e: 'healHero' }] });
function cfbAction(a, b) {
    const T = cfbType(CF.c), v = b.dataset.v, [i, j] = String(b.dataset.at || v).split('.').map(Number);
    if (a === 'badd') cfbSet(L => { const more = { Hero: L.some(l => l.t === 'flip') && { t: 'turnStart', e: [{ e: 'healHero', n: 1 }] }, Quest: L.some(l => l.t === 'reward') && { t: 'req', e: [{ e: 'req', rq: 'rHuman' }] }, Location: L.some(l => l.t === 'power') && { t: 'turnStart', e: [{ e: 'healHero', n: 1 }] } }[T]; L.push(more || cfbFirst(T)); if (T === 'Ability' && L.filter(l => l.t !== 'req').length > 1) L[L.length - 1] = L.some(l => l.t === 'attach') ? { t: 'aura', e: [{ e: 'atBoth' }] } : { t: 'turnStart', e: [{ e: 'draw', n: 1 }] }; });
    if (a === 'badd2') cfbSet(L => L[i].e.push({ e: 'draw', n: 1 })); if (a === 'bdel') cfbSet(L => { if (/\./.test(v)) L[i].e.splice(j, 1); else L.splice(i, 1); });
    if (a === 'bflag') cfbSet(L => { const o = Number.isNaN(j) || j === undefined ? L[i] : L[i].e[j]; o[v] = !o[v]; }); if (a === 'bflag' && v === 'b') cfSet({ view: cfbLines(CF.c)[i].b ? 'back' : '' }); if (a === 'btext') { if (CF.guess && CF.guess.text === CF.c.text) { cfMark(); cfbTake(CF.guess); cfSync(); cfChanged(); } else cfbSet(() => {}, true); }
    if (a === 'bn') cfbSet(L => { const o = j === undefined || Number.isNaN(j) ? L[i] : L[i].e[j], d = +b.dataset.d; let n = (o[v] || 0) + d; if (v === 'n' && n === 0 && +b.dataset.lo < 0 && +b.dataset.lo !== 0) n += d; o[v] = Math.max(+b.dataset.lo, Math.min(+b.dataset.hi, n)); });
}
function cfbChange(s) {
    const [i, j] = s.dataset.bl.split('.').map(Number), k = s.dataset.bk, v = s.value, T = cfbType(CF.c);
    cfbSet(L => {
        if (['x', 'w', 'k'].includes(k)) { L[i][k] = v; return; }
        if (k === 't') { const old = L[i], own = { aura: [{ e: L.some(l => l.t === 'attach') ? 'atBoth' : 'allyAtk' }], attach: [{ e: 'attach', tg: 'ally' }], req: [{ e: 'req', rq: T === 'Ability' ? 'tFire' : 'rHuman' }], cost: [{ e: 'cost', xc: 'dmgHero' }] }[v]; L[i] = { t: v, cost: old.cost, act: old.act, sac: old.sac, x: old.x, w: old.w, may: old.may, b: old.b, xn: old.xn, e: own || old.e.filter(e => CB.E[e.e] && CB.cleanEff(e, v, T)) }; if (!L[i].e.length) L[i].e = [{ e: 'draw' }]; return; }
        const e = L[i].e[j]; if (k === 'e') L[i].e[j] = { e: v, n: CB.tab(L[i].t)[v].n && CB.tab(L[i].t)[e.e].n ? e.n : undefined, dt: e.dt, tg: e.tg, u: e.u, c: e.c, ...(CB.E[v] && CB.E[v].pl && e.pl ? { pl: e.pl } : {}) }; else e[k] = v;
    });
}
// Effekte einer Originalkarte bearbeiten: Name, Bild und Werte bleiben, der Text wird zu Bausteinen, soweit es sie gibt. Mit neuem Namen wird daraus eine ganz neue Karte
function cfbDetach() { const c = CF.c, n = cfbParse(c) || cfbParse(c, c.tpl.text) || { blocks: [], kw: { ...(c.kw || {}) } }; cfSet({ base: 0, tpl: null, text: '', ...n }); cfbSet(() => {}, true); }
