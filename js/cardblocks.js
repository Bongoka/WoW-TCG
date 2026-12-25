// ============================================================================
// BAUSTEIN-KARTEN: neue Karten aus fertigen Auslösern und Effekten (Kartenschmiede). DOM-frei, läuft auch in den Workern.
//   Helden: hp, cls/cls2, talent, types, prof, kind, factions; Zeile 'flip' (umdrehen), b: true = Zeile der Rückseite. „¤“ steht intern für den Namen des Helden.
//   Quests: eine Zeile 'reward' { cost, w (Bedingung), x/xn (weitere Kosten), e (Belohnung) }. Orte: cap (Kapazität), Kräfte, Auslöser, Dauerwirkungen.
//   Karte (def): { v, name, type, cost, atk, atkType, hp, strike, def, instant, twoHanded, factions, classes, types, cls, slot, kw, lines, look }
//   lines: [{ t: Auslöser, cost, act, sac, w (Zeitpunkt), x, xn (weitere Kosten; nur Kraft), may („du darfst“), k (Klasse), e: [{ e: Effekt, n, dt, tg, who, kw, tok, what, pl (Spieler), c (Kosten bis), m (bis zu m Ziele), u (nicht verhinderbar), all, rc, rq, ex, h (Träger) }] }]
// CB.clean prüft und vereinheitlicht eine def (auch fremde: Namen ohne HTML, nur bekannte Bausteine, feste Grenzen), CB.text schreibt den
// Kartentext (englisch in der Sprache der Card Reference – die CPU liest Teile davon –, deutsch nach docs/kartentexte_deutsch.md),
// CB.fx baut daraus die Wirkung mit denselben Helfern wie die Originalkarten. Kennung und Speicher: customcards.js.
// ============================================================================
const CB = (() => {
    const DMG = ['Melee', 'Ranged', 'Arcane', 'Fire', 'Frost', 'Holy', 'Nature', 'Shadow'];
    const DMG_DE = { Melee: 'Nahkampf', Ranged: 'Distanz', Arcane: 'Arkan', Fire: 'Feuer', Frost: 'Frost', Holy: 'Heilig', Nature: 'Natur', Shadow: 'Schatten' };
    const CLASSES = ['Druid', 'Hunter', 'Mage', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior', 'Death Knight'];
    // Ziele: [englisch, dativ, akkusativ, nominativ, Suche für targetCands, Genus]
    const TG = {
        any: ['target hero or ally', 'einem Helden oder Verbündeten deiner Wahl', 'einen Helden oder Verbündeten deiner Wahl', 'ein Held oder Verbündeter deiner Wahl', { char: true }],
        ally: ['target ally', 'einem Verbündeten deiner Wahl', 'einen Verbündeten deiner Wahl', 'ein Verbündeter deiner Wahl', { ally: true }],
        hero: ['target hero', 'einem Helden deiner Wahl', 'einen Helden deiner Wahl', 'ein Held deiner Wahl', { hero: true }],
        foeAny: ['target opposing hero or ally', 'einem gegnerischen Helden oder Verbündeten deiner Wahl', 'einen gegnerischen Helden oder Verbündeten deiner Wahl', 'ein gegnerischer Held oder Verbündeter deiner Wahl', { char: true, side: 'enemy' }],
        foeAlly: ['target opposing ally', 'einem gegnerischen Verbündeten deiner Wahl', 'einen gegnerischen Verbündeten deiner Wahl', 'ein gegnerischer Verbündeter deiner Wahl', { ally: true, side: 'enemy' }],
        ownAlly: ['target ally you control', 'einem Verbündeten deiner Wahl, den du kontrollierst,', 'einen Verbündeten deiner Wahl, den du kontrollierst,', 'ein Verbündeter deiner Wahl, den du kontrollierst,', { ally: true, side: 'friendly' }],
        equip: ['target equipment', '', 'eine Ausrüstung deiner Wahl', '', { equipment: true }],
        weapon: ['target weapon', '', 'eine Waffe deiner Wahl', '', { weapon: true }],
        armor: ['target armor', '', 'eine Rüstung deiner Wahl', '', { armor: true, filter: c => c.type === 'Armor' }],
        ability: ['target ability', '', 'eine Fähigkeit deiner Wahl', '', { ability: true }],
        foeHero: ['target opposing hero', 'einem gegnerischen Helden deiner Wahl', 'einen gegnerischen Helden deiner Wahl', 'ein gegnerischer Held deiner Wahl', { hero: true, side: 'enemy' }],
        exAlly: ['target exhausted ally', 'einem erschöpften Verbündeten deiner Wahl', 'einen erschöpften Verbündeten deiner Wahl', 'ein erschöpfter Verbündeter deiner Wahl', { ally: true, exhausted: true }],
        dmgAlly: ['target damaged ally', 'einem Verbündeten deiner Wahl mit Schaden auf sich', 'einen Verbündeten deiner Wahl mit Schaden auf sich', 'ein Verbündeter deiner Wahl mit Schaden auf sich', { ally: true, damaged: true }],
        atkAlly: ['target attacking ally', 'einem angreifenden Verbündeten deiner Wahl', 'einen angreifenden Verbündeten deiner Wahl', 'ein angreifender Verbündeter deiner Wahl', s => ({ ally: true, filter: c => isAttackerNow(s, c) })],
        costAlly: [e => `target ally with cost ${e.c} or less`, e => `einem Verbündeten deiner Wahl mit Kosten von ${e.c} oder weniger`, e => `einen Verbündeten deiner Wahl mit Kosten von ${e.c} oder weniger`, e => `ein Verbündeter deiner Wahl mit Kosten von ${e.c} oder weniger`, (s, e) => ({ ally: true, filter: c => (c.cost || 0) <= e.c })],
        abEq: ['target ability or equipment', '', 'eine Fähigkeit oder Ausrüstung deiner Wahl', '', { ability: true, equipment: true }],
        any3: ['target ability, ally, or equipment', '', 'eine Fähigkeit, einen Verbündeten oder eine Ausrüstung deiner Wahl', '', { ability: true, ally: true, equipment: true }],
        allyWeapon: ['target ally or weapon', '', 'einen Verbündeten oder eine Waffe deiner Wahl', 'ein Verbündeter oder eine Waffe deiner Wahl', { ally: true, weapon: true }],
        foeEquip: ['target opposing equipment', '', 'eine gegnerische Ausrüstung deiner Wahl', '', { equipment: true, side: 'enemy' }],
    };
    // Träger einer angelegten Fähigkeit: [englisch, dativ, akkusativ, nominativ]
    const HOST = { ally: ['attached ally', 'dem Verbündeten, an den dies angelegt ist,', 'den Verbündeten, an den dies angelegt ist,', 'der Verbündete, an den dies angelegt ist,'], char: ['attached character', 'dem Charakter, an den dies angelegt ist,', 'den Charakter, an den dies angelegt ist,', 'der Charakter, an den dies angelegt ist,'],
        hero: ['attached hero', 'dem Helden, an den dies angelegt ist,', 'den Helden, an den dies angelegt ist,', 'der Held, an den dies angelegt ist,'] };
    const hostOf = tg => tg === 'any' ? 'char' : /hero/i.test(tg) ? 'hero' : 'ally';
    const tgt = (e, i) => { if (e.tg === 'attached') return HOST[e.h || 'ally'][i]; const t = TG[e.tg][i]; return typeof t === 'function' ? t(e) : t; };
    // Gruppen ohne Ziel
    const WHO = {
        foeHero: ['each opposing hero', 'jedem gegnerischen Helden', (s, pid) => foePids(s, pid).map(i => heroOf(s, i))],
        foeAllies: ['each opposing ally', 'jedem gegnerischen Verbündeten', (s, pid) => opposingChars(s, pid, true)],
        foes: ['each opposing hero and ally', 'jedem gegnerischen Helden und Verbündeten', (s, pid) => opposingChars(s, pid, false)],
        allies: ['each ally', 'jedem Verbündeten', s => allPl(s).flatMap(p => alliesOf(p))],
    };
    // Spieler: [englisch, deutsch, deutscher Genitiv]. target/targetOpp: Ziel, wird beim Ausspielen bzw. Auslösen gewählt; that: derselbe wie im Effekt davor
    const PL = {
        you: ['you', 'du', ''], target: ['target player', 'ein Spieler deiner Wahl', 'eines Spielers deiner Wahl'], targetOpp: ['target opponent', 'ein Gegner deiner Wahl', 'eines Gegners deiner Wahl'],
        each: ['each player', 'jeder Spieler', ''], eachOpp: ['each opponent', 'jeder Gegner', ''], that: ['that player', 'dieser Spieler', 'dieses Spielers'],
    };
    const plOf = e => e.pl || E[e.e].pl[0], isTgt = e => !!(E[e.e] || {}).pl && ['target', 'targetOpp'].includes(plOf(e));
    // „draw a card“ bzw. „target player draws a card“
    const act = (e, de, you, does, rYou, r) => { const p = plOf(e); return p === 'you' ? { v: you, r: rYou } : { s: PL[p][+de], v: does, r }; };
    const OWN_EN = { ally: 'an ally', equipment: 'an equipment', ability: 'an ability' }, OWN_DE = { ally: 'einen Verbündeten, den', equipment: 'eine Ausrüstung, die', ability: 'eine Fähigkeit, die' };
    const top = (n, de) => de ? (n > 1 ? `die obersten ${[, , 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'][n]} Karten` : 'die oberste Karte') : (n > 1 ? `the top ${[, , 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n]} cards` : 'the top card');
    const KW = { protector: ['Protector', 'Beschützer'], elusive: ['Elusive', 'Unangreifbar'], ferocity: ['Ferocity', 'Wildheit'], stealth: ['Stealth', 'Verstohlenheit'], longRange: ['Long-Range', 'Reichweite'], untargetable: ['Untargetable', 'Als Ziel unwählbar'] };
    // Weitere Schlüsselwörter, nur für Baustein-Karten (die Kennung angepasster Kopien kennt sie nicht)
    const KW2 = { smash: ['Smash', 'Zerkrachen'], sentinel: ['Sentinel', 'Schildwache'], conspicuous: ['Conspicuous', 'Auffällig'], dualWield: ['Dual Wield', 'Beidhändigkeit'] };
    const kwN = k => KW[k] || KW2[k];
    const RACE = { Human: 'Mensch', Dwarf: 'Zwerg', Gnome: 'Gnom', 'Night Elf': 'Nachtelf', Draenei: 'Draenei', Worgen: 'Worgen', Orc: 'Orc', Troll: 'Troll', Tauren: 'Tauren', Undead: 'Untoten', 'Blood Elf': 'Blutelf', Goblin: 'Goblin', Demon: 'Dämon', Elemental: 'Elementar', Murloc: 'Murloc' };
    const SPEC = { Affliction: 'Gebrechen', Arcane: 'Arkan', Arms: 'Waffen', Assassination: 'Meucheln', Balance: 'Gleichgewicht', 'Beast Mastery': 'Tierherrschaft', Blood: 'Blut', Combat: 'Kampf', Demonology: 'Dämonologie', Destruction: 'Zerstörung', Discipline: 'Disziplin', Elemental: 'Elementar', Enhancement: 'Verstärkung', Feral: 'Wilder Kampf', Fire: 'Feuer', Frost: 'Frost', Fury: 'Furor', Holy: 'Heilig', Marksmanship: 'Treffsicherheit', Protection: 'Schutz', Restoration: 'Wiederherstellung', Retribution: 'Vergeltung', Shadow: 'Schatten', Subtlety: 'Täuschung', Survival: 'Überleben', Unholy: 'Unheilig', Traitor: 'Verräter' };
    const RREQ = ['Human', 'Dwarf', 'Gnome', 'Night Elf', 'Draenei', 'Orc', 'Troll', 'Tauren', 'Undead', 'Blood Elf'], REP = { Aldor: 'Aldor', Scryer: 'Seher' };
    // Voraussetzung (eigene Zeile ganz oben): t Talent, r Volk, p Ruf
    const REQ = { ...Object.fromEntries(Object.keys(SPEC).map(k => ['t' + k, k])), ...Object.fromEntries(RREQ.map(k => ['r' + k, k])), pAldor: 'Aldor', pScryer: 'Scryer' };
    const reqText = (q, de) => { const k = REQ[q]; return q[0] === 'p' ? (de ? `**Ruf: ${REP[k]}**` : `${k} Reputation`) : de ? `**${q[0] === 't' ? SPEC[k] : k === 'Undead' ? 'Untoter' : RACE[k]}-Held erforderlich**` : `${k} Hero Required`; };
    const CLS_DE = { Druid: 'Druiden', Hunter: 'Jäger', Mage: 'Magier', Paladin: 'Paladin', Priest: 'Priester', Rogue: 'Schurken', Shaman: 'Schamanen', Warlock: 'Hexenmeister', Warrior: 'Krieger', 'Death Knight': 'Todesritter' };
    const ALL = { // Gruppen ohne Ziel, zum Zerstören oder Erschöpfen
        allies: ['all allies', 'alle Verbündeten', s => allPl(s).flatMap(p => alliesOf(p))], foeAllies: ['all opposing allies', 'alle gegnerischen Verbündeten', (s, pid) => opposingChars(s, pid, true)],
        foes: ['all opposing heroes and allies', 'alle gegnerischen Helden und Verbündeten', (s, pid) => opposingChars(s, pid, false)], equipment: ['all equipment', 'alle Ausrüstungen', s => allPl(s).flatMap(p => [...p.hero.weapons, ...p.hero.armors])], abilities: ['all abilities', 'alle Fähigkeiten', s => allPl(s).flatMap(p => playerDestroyList(s, p, 'ability'))],
    };
    const GY = { ally: ['target ally', 'einen Verbündeten deiner Wahl', c => isAllyCard(c)], ability: ['target ability', 'eine Fähigkeit deiner Wahl', c => c.type === 'Ability'], equipment: ['target equipment', 'eine Ausrüstung deiner Wahl', c => isEquip(c)] };
    // Spielsteine mit eigenem Bild: Kennung, englisch, deutsch
    const TOK = { treant: [9901, 'Treant', 'Treant'], boar: [9203, 'Boar', 'Eber'], bear: [9602, 'Bear', 'Bär'], snake: [9601, 'Snake', 'Schlange'], imp: [4999, 'Imp Demon', 'Wichtel-Dämon'], elemental: [28603, 'Fire Elemental', 'Feuerelementar'], ghoul: [11501, 'Ghoul', 'Ghul'] };
    const SEARCH = { ally: ['an ally', 'einem Verbündeten', 'ihn'], equipment: ['an equipment', 'einer Ausrüstung', 'sie'], weapon: ['a weapon', 'einer Waffe', 'sie'] };
    const num = (n, de) => de ? { 1: 'eine', 2: 'zwei', 3: 'drei', 4: 'vier' }[n] : { 1: 'a', 2: 'two', 3: 'three', 4: 'four' }[n];
    // „fünf Karten“ / „five cards“
    const cards = (n, de) => `${num(n, de) || [, , , , , ...(de ? ['fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'] : ['five', 'six', 'seven', 'eight', 'nine', 'ten'])][n]} ${de ? 'Karte' + (n > 1 ? 'n' : '') : 'card' + (n > 1 ? 's' : '')}`;
    const sg = n => (n > 0 ? '+' : '') + n;

    // ---------------------------------------------------------------- Effekte
    // n: Zahlenbereich, tg/who/…: erlaubte Werte (erster = Vorgabe), harm: schadet dem Ziel. en/de: { s: Subjekt, v: Verb, r: Rest }; ohne s = Aufforderung
    const E = {
        dmg: { n: [1, 10, 2], u: 1, dt: 1, tg: ['any', 'ally', 'hero', 'foeAny', 'foeAlly', 'foeHero', 'exAlly', 'dmgAlly', 'atkAlly', 'costAlly', 'attached'], harm: true, en: (e, x) => ({ s: x.sub, v: 'deals', r: `${e.n} ${e.u ? 'unpreventable ' : ''}${e.dt.toLowerCase()} damage to ${tgt(e, 0)}` }), de: (e, x) => ({ s: x.sub, v: 'fügt', r: `${tgt(e, 1)} ${e.n} ${e.u ? 'nicht verhinderbaren ' : ''}${DMG_DE[e.dt]}schaden zu` }) },
        dmgAll: { n: [1, 10, 1], u: 1, dt: 1, who: ['foeHero', 'foeAllies', 'foes', 'allies'], en: (e, x) => ({ s: x.sub, v: 'deals', r: `${e.n} ${e.u ? 'unpreventable ' : ''}${e.dt.toLowerCase()} damage to ${WHO[e.who][0]}` }), de: (e, x) => ({ s: x.sub, v: 'fügt', r: `${WHO[e.who][1]} ${e.n} ${e.u ? 'nicht verhinderbaren ' : ''}${DMG_DE[e.dt]}schaden zu` }) },
        heal: { n: [1, 15, 2], tg: ['any', 'ally', 'hero'], en: (e, x) => ({ s: x.sub, v: 'heals', r: `${e.n} damage from ${tgt(e, 0)}` }), de: (e, x) => ({ s: x.sub, v: 'heilt', r: `${e.n} Schaden von ${tgt(e, 1)}` }) },
        healHero: { n: [1, 15, 2], en: (e, x) => ({ s: x.sub, v: 'heals', r: `${e.n} damage from ${x.hero ? 'itself' : 'your hero'}` }), de: (e, x) => ({ s: x.sub, v: 'heilt', r: `${e.n} Schaden von ${x.hero ? 'sich selbst' : 'deinem Helden'}` }) },
        draw: { n: [1, 10, 1], pl: ['you', 'target', 'targetOpp', 'each', 'eachOpp', 'that'], en: e => { const r = cards(e.n); return act(e, 0, 'draw', 'draws', r, r); }, de: e => { const r = cards(e.n, 1); return act(e, 1, 'ziehe', 'zieht', r, r); } },
        discard: { n: [1, 10, 1], pl: ['eachOpp', 'target', 'targetOpp', 'each', 'you', 'that'], en: e => { const r = cards(e.n); return act(e, 0, 'discard', 'discards', r, r); }, de: e => { const r = cards(e.n, 1) + ' ab'; return act(e, 1, 'wirf', 'wirft', r, r); } },
        edict: { what: ['ally', 'equipment', 'ability'], pl: ['target', 'targetOpp', 'eachOpp', 'each', 'that'], en: e => act(e, 0, '', 'destroys', '', `${OWN_EN[e.what]} he controls`), de: e => act(e, 1, '', 'zerstört', '', `${OWN_DE[e.what]} er kontrolliert`) },
        recall: { pl: ['target', 'targetOpp', 'eachOpp', 'each', 'that'], en: e => act(e, 0, '', 'puts', '', "an ally he controls into its owner's hand"), de: e => act(e, 1, '', 'legt', '', 'einen Verbündeten, den er kontrolliert, in die Hand seines Besitzers') },
        exAll: { pl: ['target', 'targetOpp', 'that'], en: e => ({ v: 'exhaust', r: `all allies controlled by ${PL[plOf(e)][0]}` }), de: e => ({ v: 'erschöpfe', r: `alle Verbündeten, die ${PL[plOf(e)][1]} kontrolliert` }) },
        peek: { pl: ['target', 'targetOpp', 'that'], en: e => ({ v: 'look', r: `at ${PL[plOf(e)][0]}'s hand` }), de: e => ({ v: 'schaue', r: `dir die Hand ${PL[plOf(e)][2]} an` }) },
        take: { pl: ['target', 'targetOpp', 'that'], en: e => ({ v: 'look', r: `at ${PL[plOf(e)][0]}'s hand and choose a card. He discards that card` }), de: e => ({ v: 'schaue', r: `dir die Hand ${PL[plOf(e)][2]} an und bestimme eine Karte. Er wirft diese Karte ab` }) },
        mill: { n: [1, 10, 2], pl: ['target', 'targetOpp', 'eachOpp', 'each', 'you', 'that'], en: e => act(e, 0, 'put', 'puts', `${top(e.n)} of your deck into your graveyard`, `${top(e.n)} of his deck into his graveyard`), de: e => act(e, 1, 'lege', 'legt', `${top(e.n, 1)} deines Decks in deinen Friedhof`, `${top(e.n, 1)} seines Decks in seinen Friedhof`) },
        reshuffle: { pl: ['target', 'targetOpp', 'you', 'each', 'that'], en: e => act(e, 0, 'shuffle', 'shuffles', 'your graveyard into your deck', 'his graveyard into his deck'), de: e => act(e, 1, 'mische', 'mischt', 'deinen Friedhof in dein Deck', 'seinen Friedhof in sein Deck') },
        destroy: { tg: ['ally', 'foeAlly', 'equip', 'weapon', 'armor', 'ability', 'exAlly', 'dmgAlly', 'atkAlly', 'costAlly', 'abEq', 'any3', 'foeEquip', 'attached'], harm: true, en: e => ({ v: 'destroy', r: tgt(e, 0) }), de: e => ({ v: 'zerstöre', r: tgt(e, 2) }) },
        bounce: { tg: ['ally', 'foeAlly', 'ownAlly'], harm: true, en: e => ({ v: 'put', r: `${tgt(e, 0)} into its owner's hand` }), de: e => ({ v: 'lege', r: `${tgt(e, 2)} in die Hand seines Besitzers` }) },
        exhaust: { tg: ['any', 'ally', 'foeAlly', 'hero', 'foeAny', 'equip', 'weapon', 'armor'], harm: true, en: e => ({ v: 'exhaust', r: tgt(e, 0) }), de: e => ({ v: 'erschöpfe', r: tgt(e, 2) }) },
        ready: { tg: ['ownAlly', 'any', 'ally', 'self'], en: (e, x) => ({ v: 'ready', r: e.tg === 'self' ? x.self : tgt(e, 0) }), de: (e, x) => ({ v: 'mache', r: `${e.tg === 'self' ? x.selfA : tgt(e, 2)} bereit` }) },
        atk: { n: [-5, 5, 2], tg: ['ally', 'ownAlly', 'foeAlly', 'self', 'any', 'atkAlly', 'allyWeapon'], en: (e, x) => ({ s: e.tg === 'self' ? x.self : tgt(e, 0), v: 'has', r: `${sg(e.n)} ATK this turn` }), de: (e, x) => ({ s: e.tg === 'self' ? x.self : tgt(e, 3), v: 'hat', r: `in diesem Zug ${sg(e.n)} ANG` }) },
        kw: { kw: ['ferocity', 'protector', 'elusive', 'stealth', 'longRange', 'smash'], tg: ['ownAlly', 'ally', 'self'], en: (e, x) => ({ s: e.tg === 'self' ? x.self : tgt(e, 0), v: 'has', r: `${kwN(e.kw)[0]} this turn` }), de: (e, x) => ({ s: e.tg === 'self' ? x.self : tgt(e, 3), v: 'hat', r: `in diesem Zug **${kwN(e.kw)[1]}**` }) },
        counter: { n: [1, 5, 1], tg: ['self', 'ownAlly'], en: (e, x) => ({ v: 'put', r: `${num(e.n) || e.n} +1 / +1 counter${e.n > 1 ? 's' : ''} on ${e.tg === 'self' ? x.self : tgt(e, 0)}` }), de: (e, x) => ({ v: 'lege', r: `${num(e.n, 1) || e.n} +1 / +1-Marke${e.n > 1 ? 'n' : ''} auf ${e.tg === 'self' ? 'diesen Verbündeten' : tgt(e, 2)}` }) },
        token: { n: [1, 3, 1], tok: Object.keys(TOK), en: e => { const c = CARDS[TOK[e.tok][0]]; return { v: 'put', r: `${num(e.n)} ${c.atk} [${c.atkType}] / ${c.hp} [Health] ${TOK[e.tok][1]} ally token${e.n > 1 ? 's' : ''} into play` }; },
            de: e => { const c = CARDS[TOK[e.tok][0]], p = e.n > 1; return { v: 'lege', r: `${p ? num(e.n, 1) : 'einen'} ${TOK[e.tok][2]}-Verbündeter-Spielstein${p ? 'e' : ''} mit ${p ? 'jeweils ' : ''}${c.atk} ${DMG_DE[c.atkType]}-ANG / ${c.hp} Gesundheit ins Spiel` }; } },
        search: { what: ['ally', 'equipment', 'weapon'], en: e => ({ v: 'search', r: `your deck for ${SEARCH[e.what][0]}, reveal it, and put it into your hand` }), de: e => ({ v: 'durchsuche', r: `dein Deck nach ${SEARCH[e.what][1]}, zeige ${SEARCH[e.what][2]} vor und lege ${SEARCH[e.what][2]} in deine Hand` }) },
        regrow: { en: () => ({ v: 'put', r: 'an ally from your graveyard into your hand' }), de: () => ({ v: 'lege', r: 'einen Verbündeten aus deinem Friedhof in deine Hand' }) },
        dmgUp: { n: [1, 10, 2], u: 1, dt: 1, m: [2, 4, 2], slot: 1, harm: true, en: (e, x) => ({ s: x.sub, v: 'deals', r: `${e.n} ${e.u ? 'unpreventable ' : ''}${e.dt.toLowerCase()} damage to each of up to ${num(e.m)} target heroes and/or allies` }), de: (e, x) => ({ s: x.sub, v: 'fügt', r: `jedem von bis zu ${num(e.m, 1)} Helden und/oder Verbündeten deiner Wahl ${e.n} ${e.u ? 'nicht verhinderbaren ' : ''}${DMG_DE[e.dt]}schaden zu` }) },
        healTeam: { n: [1, 10, 1], en: (e, x) => ({ s: x.sub, v: 'heals', r: `${e.n} damage from each hero and ally you control` }), de: (e, x) => ({ s: x.sub, v: 'heilt', r: `${e.n} Schaden von jedem Helden und Verbündeten, den du kontrollierst` }) },
        stun: { tg: ['any', 'ally', 'foeAlly', 'foeAny'], harm: true, en: e => ({ v: 'exhaust', r: `${tgt(e, 0)}. It can't ready during its controller's next ready step` }), de: e => ({ v: 'erschöpfe', r: `${tgt(e, 2)}. Er kann im nächsten Bereitmach-Schritt seines Beherrschers nicht bereit gemacht werden` }) },
        noAtk: { tg: ['ally', 'foeAlly', 'any'], harm: true, en: e => ({ s: tgt(e, 0), v: "can't", r: 'attack this turn' }), de: e => ({ s: tgt(e, 3), v: 'kann', r: 'in diesem Zug nicht angreifen' }) },
        hpDown: { n: [1, 9, 1], tg: ['ally', 'foeAlly', 'any'], harm: true, en: e => ({ s: tgt(e, 0), v: 'has', r: `-${e.n} [Health] this turn` }), de: e => ({ s: tgt(e, 3), v: 'hat', r: `in diesem Zug -${e.n} Gesundheit` }) },
        assault: { n: [1, 9, 2], tg: ['ownAlly', 'ally', 'self'], en: (e, x) => ({ s: e.tg === 'self' ? x.self : tgt(e, 0), v: 'has', r: `Assault ${e.n} this turn` }), de: (e, x) => ({ s: e.tg === 'self' ? x.self : tgt(e, 3), v: 'hat', r: `in diesem Zug **Sturmangriff ${e.n}**` }) },
        rfg: { tg: ['ally', 'foeAlly', 'equip', 'ability', 'abEq', 'any3'], harm: true, en: e => ({ v: 'remove', r: `${tgt(e, 0)} from the game` }), de: e => ({ v: 'entferne', r: `${tgt(e, 2)} aus dem Spiel` }) },
        control: { tg: ['ally', 'atkAlly', 'costAlly', 'foeEquip'], harm: true, en: e => ({ v: 'gain', r: `control of ${tgt(e, 0)}` }), de: e => ({ v: 'erhalte', r: `die Kontrolle über ${tgt(e, 2)}` }) },
        interrupt: { tg: ['ability', 'ally', 'equip', 'abEq', 'any3'], harm: true, en: e => ({ v: 'interrupt', r: tgt(e, 0) }), de: e => ({ v: 'unterbrich', r: tgt(e, 2) }) },
        gyTake: { what: ['ally', 'ability', 'equipment'], slot: 1, en: e => ({ v: 'put', r: `${GY[e.what][0]} from your graveyard into your hand` }), de: e => ({ v: 'lege', r: `${GY[e.what][1]} aus deinem Friedhof in deine Hand` }) },
        raise: { slot: 1, en: () => ({ v: 'put', r: 'target ally from your graveyard into play if its cost is less than or equal to the number of resources you control' }), de: () => ({ v: 'lege', r: 'einen Verbündeten deiner Wahl aus deinem Friedhof ins Spiel, falls seine Kosten kleiner oder gleich der Anzahl der Ressourcen sind, die du kontrollierst' }) },
        wipe: { all: ['allies', 'foeAllies', 'equipment', 'abilities'], en: e => ({ v: 'destroy', r: ALL[e.all][0] }), de: e => ({ v: 'zerstöre', r: ALL[e.all][1] }) },
        exTeam: { all: ['foes', 'foeAllies', 'allies'], en: e => ({ v: 'exhaust', r: ALL[e.all][0] }), de: e => ({ v: 'erschöpfe', r: ALL[e.all][1] }) },
        teamAtk: { n: [1, 5, 1], en: e => ({ s: 'allies you control', v: 'have', r: `+${e.n} ATK this turn` }), de: e => ({ s: 'Verbündete, die du kontrollierst,', v: 'haben', r: `in diesem Zug +${e.n} ANG` }) },
        heroAtk: { n: [1, 9, 1], en: e => ({ s: 'your hero', v: 'has', r: `+${e.n} ATK this turn` }), de: e => ({ s: 'dein Held', v: 'hat', r: `in diesem Zug +${e.n} ANG` }) },
        heroKwT: { kw: ['protector', 'elusive', 'stealth', 'longRange'], en: e => ({ s: 'your hero', v: 'has', r: `${KW[e.kw][0]} this turn` }), de: e => ({ s: 'dein Held', v: 'hat', r: `in diesem Zug **${KW[e.kw][1]}**` }) },
        readyHero: { en: () => ({ v: 'ready', r: 'your hero' }), de: () => ({ v: 'mache', r: 'deinen Helden bereit' }) },
        selfDmg: { n: [1, 10, 2], en: e => ({ v: 'put', r: `${e.n} damage on your hero` }), de: e => ({ v: 'lege', r: `${e.n} Schaden auf deinen Helden` }) },
        topRes: { en: () => ({ v: 'put', r: 'the top card of your deck into your resource row face down and exhausted' }), de: () => ({ v: 'lege', r: 'die oberste Karte deines Decks verdeckt und erschöpft in deine Ressourcenreihe' }) },
        heroLR: { en: () => ({ s: 'your hero', v: 'has', r: 'Long-Range this combat' }), de: () => ({ s: 'dein Held', v: 'hat', r: 'in diesem Kampf **Reichweite**' }) },
        charge: { on: 'Location', n: [1, 5, 1], en: e => ({ v: 'add', r: `${num(e.n) || cards(e.n).split(' ')[0]} capture counter${e.n > 1 ? 's' : ''}` }), de: e => ({ v: 'lege', r: `${num(e.n, 1) || cards(e.n, 1).split(' ')[0]} Eroberungs-Marke${e.n > 1 ? 'n' : ''} darauf` }) },
        die: { no: ['Hero', 'Location', 'Quest'], en: (e, x) => ({ v: 'destroy', r: x.self }), de: (e, x) => ({ v: 'zerstöre', r: x.selfA }) },
    };
    // Anlegen (eigene Zeile, nur Fähigkeiten): wählt den Träger; die Wirkung steht in weiteren Zeilen
    const AT = { attach: { tg: ['ally', 'any', 'ownAlly', 'foeAlly', 'hero', 'foeHero'], ex: 1, n: [0, 10, 0], dt: 1, en: e => `Attach to ${tgt(e, 0)}${e.ex ? ' and exhaust it' : e.n ? `, and your hero deals ${e.n} ${e.dt.toLowerCase()} damage to it` : ''}`,
        de: e => `Lege dies an ${tgt(e, 2)} an${e.ex ? ' und erschöpfe ihn' : e.n ? `, und dein Held fügt ihm ${e.n} ${DMG_DE[e.dt]}schaden zu` : ''}` } };
    // Zusätzliche Kosten beim Ausspielen
    const AC = { cost: { xc: ['dmgHero', 'disc', 'sacAlly'], n: [1, 10, 2], en: e => `As an additional cost to play, ${low(XC[e.xc].en('Ability', e.n))}`, de: (e, t) => `Als zusätzliche Kosten, um ${t === 'Ability' ? 'dies' : SELF[t][2]} auszuspielen, ${XC[e.xc].de('Ability', e.n)}` } };
    const low = t => t.replace(/^\p{Lu}/u, m => m.toLowerCase());
    const RQ = { req: { rq: Object.keys(REQ), en: e => reqText(e.rq, false), de: e => reqText(e.rq, true) } };
    // Dauerwirkungen (eigene Zeile, kein Auslöser)
    const A = {
        allyAtk: { n: [1, 4, 1], en: (e, o) => `${o ? 'Other allies' : 'Allies'} you control have +${e.n} ATK`, de: (e, o) => `${o ? 'Andere Verbündete' : 'Verbündete'}, die du kontrollierst, haben +${e.n} ANG`, aura: { atk: (e, own) => (s, src, sp, c) => own(s, src, sp, c) ? e.n : 0 } },
        allyHp: { n: [1, 4, 1], en: (e, o) => `${o ? 'Other allies' : 'Allies'} you control have +${e.n} [Health]`, de: (e, o) => `${o ? 'Andere Verbündete' : 'Verbündete'}, die du kontrollierst, haben +${e.n} Gesundheit`, aura: { hp: (e, own) => (s, src, sp, c) => own(s, src, sp, c) ? e.n : 0 } },
        allyAss: { n: [1, 5, 1], en: (e, o) => `${o ? 'Other allies' : 'Allies'} you control have Assault ${e.n}`, de: (e, o) => `${o ? 'Andere Verbündete' : 'Verbündete'}, die du kontrollierst, haben **Sturmangriff ${e.n}**`, aura: { assault: (e, own) => (s, src, sp, c) => own(s, src, sp, c) ? e.n : 0 } },
        resist: { on: 'Ally', dt: ['Arcane', 'Fire', 'Frost', 'Nature', 'Shadow'], en: e => `${e.dt} Resistance`, de: e => `**${DMG_DE[e.dt]}widerstand**`, end: '', fx: e => resist(e.dt) },
        entersEx: { self: 1, no: ['Hero', 'Location'], en: (e, o, t) => `This ${t.toLowerCase()} enters play exhausted`, de: (e, o, t) => `${cap(SELF[t][1])} betritt das Spiel erschöpft`, fx: () => ({ entersExhausted: true }) },
        allyKw: { kw: ['ferocity', 'protector', 'elusive', 'stealth', 'longRange'], en: (e, o) => `${o ? 'Other allies' : 'Allies'} you control have ${KW[e.kw][0]}`, de: (e, o) => `${o ? 'Andere Verbündete' : 'Verbündete'}, die du kontrollierst, haben **${kwN(e.kw)[1]}**`, aura: { kw: (e, own) => (s, src, sp, c, k) => k === e.kw && own(s, src, sp, c) } },
        foeAtk: { n: [1, 4, 1], en: e => `Opposing allies have -${e.n} ATK`, de: e => `Gegnerische Verbündete haben -${e.n} ANG`, aura: { atk: e => (s, src, sp, c) => { const o = isAllyLike(c) && ctrlOf(s, c); return o && isFoePid(s, sp, o) ? -e.n : 0; } } },
        heroHp: { n: [1, 20, 5], en: e => `Your hero has +${e.n} [Health]`, de: e => `Dein Held hat +${e.n} Gesundheit`, aura: { hp: e => (s, src, sp, c) => c.type === 'Hero' && ctrlOf(s, c) === sp ? e.n : 0 } },
        allyBoth: { n: [1, 5, 1], en: (e, o) => `${o ? 'Other allies' : 'Allies'} you control have +${e.n} / +${e.n}`, de: (e, o) => `${o ? 'Andere Verbündete' : 'Verbündete'}, die du kontrollierst, haben +${e.n} / +${e.n}`, aura: { atk: (e, own) => (s, src, sp, c) => own(s, src, sp, c) ? e.n : 0, hp: (e, own) => (s, src, sp, c) => own(s, src, sp, c) ? e.n : 0 } },
        raceAtk: { rc: Object.keys(RACE), n: [1, 5, 1], en: (e, o) => `${o ? 'Other ' : ''}${e.rc} allies you control have +${e.n} ATK`, de: (e, o) => `${o ? 'Andere ' : ''}${RACE[e.rc]}-Verbündete, die du kontrollierst, haben +${e.n} ANG`, aura: { atk: (e, own) => (s, src, sp, c) => own(s, src, sp, c) && hasType(c, e.rc) ? e.n : 0 } },
        raceBoth: { rc: Object.keys(RACE), n: [1, 5, 1], en: (e, o) => `${o ? 'Other ' : ''}${e.rc} allies you control have +${e.n} / +${e.n}`, de: (e, o) => `${o ? 'Andere ' : ''}${RACE[e.rc]}-Verbündete, die du kontrollierst, haben +${e.n} / +${e.n}`, aura: { atk: (e, own) => (s, src, sp, c) => own(s, src, sp, c) && hasType(c, e.rc) ? e.n : 0, hp: (e, own) => (s, src, sp, c) => own(s, src, sp, c) && hasType(c, e.rc) ? e.n : 0 } },
        heroKw: { kw: ['protector', 'elusive', 'stealth', 'longRange', 'dualWield'], en: e => `Your hero has ${kwN(e.kw)[0]}`, de: e => `Dein Held hat **${kwN(e.kw)[1]}**`, aura: { kw: e => (s, src, sp, c, k) => k === e.kw && c.uid === heroOf(s, sp).uid } },
        heroAss: { n: [1, 5, 1], en: e => `Your hero has Assault ${e.n}`, de: e => `Dein Held hat **Sturmangriff ${e.n}**`, aura: { assault: e => (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? e.n : 0 } },
        weapAtk: { n: [1, 5, 1], en: e => `Weapons you control have +${e.n} ATK`, de: e => `Waffen, die du kontrollierst, haben +${e.n} ANG`, aura: { watk: e => (s, src, sp, w) => ctrlOf(s, w) === sp ? e.n : 0 } },
        strikeLess: { n: [1, 3, 1], en: e => `You pay (${e.n}) less to strike with weapons`, de: e => `Du bezahlst (${e.n}) weniger, um mit Waffen zuzuschlagen`, aura: { strike: e => (s, src, sp, pid) => pid === sp ? -e.n : 0 } },
        questLess: { n: [1, 3, 1], en: e => `You pay (${e.n}) less to complete quests`, de: e => `Du bezahlst (${e.n}) weniger, um Quests abzuschließen`, aura: { questLess: e => (s, src, sp, pid) => pid === sp ? e.n : 0 } },
        noAttack: { on: 'Ally', en: () => "This ally can't attack", de: () => 'Dieser Verbündete kann nicht angreifen', aura: { kw: () => (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.uid } },
        onlyHero: { on: 'Ally', en: () => 'This ally can attack only heroes', de: () => 'Dieser Verbündete kann nur Helden angreifen', aura: { atkBlock: () => (s, src, sp, att, d) => att.uid === src.uid && d.type !== 'Hero' } },
        noHero: { on: 'Ally', en: () => "This ally can't attack heroes", de: () => 'Dieser Verbündete kann keine Helden angreifen', aura: { atkBlock: () => (s, src, sp, att, d) => att.uid === src.uid && d.type === 'Hero' } },
        whileAtk: { on: 'Ally', n: [1, 9, 1], en: e => `This ally has +${e.n} ATK while attacking`, de: e => `Dieser Verbündete hat +${e.n} ANG, solange er angreift`, aura: { atk: e => (s, src, sp, c, ctx) => c.uid === src.uid && ctx && ctx.attacking ? e.n : 0 } },
        whileDef: { on: 'Ally', n: [1, 9, 1], en: e => `This ally has +${e.n} ATK while defending`, de: e => `Dieser Verbündete hat +${e.n} ANG, solange er verteidigt`, aura: { atk: e => (s, src, sp, c, ctx) => c.uid === src.uid && ctx && ctx.defending ? e.n : 0 } },
        // Träger der angelegten Fähigkeit
        atBoth: { att: 1, n: [-5, 9, 2], en: e => `${cap(HOST[e.h][0])} has ${sg(e.n)} / ${sg(e.n)}`, de: e => `${cap(HOST[e.h][3])} hat ${sg(e.n)} / ${sg(e.n)}`, aura: { atk: e => (s, src, sp, c) => c.uid === src.attachedTo ? e.n : 0, hp: e => (s, src, sp, c) => c.uid === src.attachedTo ? e.n : 0 } },
        atAtk: { att: 1, n: [-5, 9, 2], en: e => `${cap(HOST[e.h][0])} has ${sg(e.n)} ATK`, de: e => `${cap(HOST[e.h][3])} hat ${sg(e.n)} ANG`, aura: { atk: e => (s, src, sp, c) => c.uid === src.attachedTo ? e.n : 0 } },
        atHp: { att: 1, n: [-5, 10, 2], en: e => `${cap(HOST[e.h][0])} has ${sg(e.n)} [Health]`, de: e => `${cap(HOST[e.h][3])} hat ${sg(e.n)} Gesundheit`, aura: { hp: e => (s, src, sp, c) => c.uid === src.attachedTo ? e.n : 0 } },
        atKw: { att: 1, kw: ['ferocity', 'protector', 'elusive', 'stealth', 'longRange', 'untargetable'], en: e => `${cap(HOST[e.h][0])} has ${KW[e.kw][0]}`, de: e => `${cap(HOST[e.h][3])} hat **${KW[e.kw][1]}**`, aura: { kw: e => (s, src, sp, c, k) => k === e.kw && c.uid === src.attachedTo } },
        atAss: { att: 1, n: [1, 9, 2], en: e => `${cap(HOST[e.h][0])} has Assault ${e.n}`, de: e => `${cap(HOST[e.h][3])} hat **Sturmangriff ${e.n}**`, aura: { assault: e => (s, src, sp, c) => c.uid === src.attachedTo ? e.n : 0 } },
        atNoAtk: { att: 1, harm: true, en: e => `${cap(HOST[e.h][0])} can't attack`, de: e => `${cap(HOST[e.h][3])} kann nicht angreifen`, aura: { kw: () => (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.attachedTo } },
        atNoReady: { att: 1, harm: true, en: e => `${cap(HOST[e.h][0])} can't ready during its controller's ready step`, de: e => `${cap(HOST[e.h][3])} kann im Bereitmach-Schritt seines Beherrschers nicht bereit gemacht werden`, aura: { noReady: () => (s, src, sp, c) => c.uid === src.attachedTo } },
    };
    // ---------------------------------------------------------------- Auslöser. on: Kartentypen, self: Subjekt ist die Karte selbst (deutsch danach „er“)
    const SELF = { Ally: ['this ally', 'dieser Verbündete', 'diesen Verbündeten'], Weapon: ['this weapon', 'diese Waffe', 'diese Waffe'], Armor: ['this armor', 'diese Rüstung', 'diese Rüstung'], Item: ['this item', 'dieser Gegenstand', 'diesen Gegenstand'], Ability: ['this ability', 'diese Fähigkeit', 'diese Fähigkeit'], Hero: ['¤', '¤', '¤'], Quest: ['this quest', 'diese Quest', 'diese Quest'], Location: ['this location', 'dieser Ort', 'diesen Ort'] };
    const Tr = {
        play: { on: ['Ability'] },
        enter: { on: ['Ally', 'Weapon', 'Armor', 'Item'], self: 1, en: t => `When ${SELF[t][0]} enters play,`, de: t => `Wenn ${SELF[t][1]} das Spiel betritt,` },
        died: { on: ['Ally'], self: 1, en: () => 'When this ally is destroyed,', de: () => 'Wenn dieser Verbündete zerstört wird,' },
        attacks: { on: ['Ally'], self: 1, en: () => 'When this ally attacks,', de: () => 'Wenn dieser Verbündete angreift,', ev: ['attacks', (s, c, d) => d.att === c.uid] },
        defends: { on: ['Ally', 'Hero'], self: 1, en: t => `When ${SELF[t][0]} defends,`, de: t => `Wenn ${SELF[t][1]} verteidigt,`, ev: ['defends', (s, c, d) => d.def === c.uid] },
        hitHero: { on: ['Ally'], self: 1, en: () => 'When this ally deals combat damage to an opposing hero,', de: () => 'Wenn dieser Verbündete einem gegnerischen Helden Kampfschaden zufügt,', ev: ['dmg', (s, c, d, pid) => d.combat && d.amt > 0 && d.src === c.uid && foePids(s, pid).some(i => heroOf(s, i).uid === d.tgt)] },
        weaponHit: { on: ['Weapon'], en: () => 'When your hero deals combat damage with this weapon,', de: () => 'Wenn dein Held mit dieser Waffe Kampfschaden zufügt,', hero: 1, ev: ['dmg', (s, c, d, pid) => d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && cbStruck(s, c, d)] },
        turnStart: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'At the start of your turn,', de: () => 'Am Beginn deines Zuges', ev: ['startOfTurn', (s, c, d, pid) => d.pid === pid] },
        turnEnd: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'At the end of your turn,', de: () => 'Am Ende deines Zuges', ev: ['endOfTurn', (s, c, d, pid) => d.pid === pid] },
        ability: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When you play an ability,', de: () => 'Wenn du eine Fähigkeit ausspielst,', ev: ['cardPlayed', (s, c, d, pid) => d.pid === pid && d.card && d.card.type === 'Ability' && d.card.uid !== c.uid] },
        allyEnters: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: t => `When ${t === 'Ally' ? 'another' : 'an'} ally enters play under your control,`, de: t => `Wenn ein ${t === 'Ally' ? 'anderer ' : ''}Verbündeter unter deiner Kontrolle das Spiel betritt,`, ev: ['allyEnters', (s, c, d, pid) => d.pid === pid && d.uid !== c.uid] },
        strike: { on: ['Weapon'], hero: 1, en: () => 'When you strike with this weapon,', de: () => 'Wenn du mit dieser Waffe zuschlägst,', ev: ['strike', (s, c, d) => d.weapon === c.uid] },
        heroAttacks: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When your hero attacks,', de: () => 'Wenn dein Held angreift,', ev: ['attacks', (s, c, d, pid) => d.att === heroOf(s, pid).uid] },
        heroHit: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When your hero deals combat damage with a weapon,', de: () => 'Wenn dein Held mit einer Waffe Kampfschaden zufügt,', ev: ['dmg', (s, c, d, pid) => d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).length > 0] },
        damaged: { on: ['Ally', 'Hero'], en: t => `When ${SELF[t][0]} is dealt damage,`, de: t => `Wenn ${t === 'Hero' ? '¤' : 'diesem Verbündeten'} Schaden zugefügt wird,`, ev: ['damaged', (s, c, d) => d.tgt === c.uid && d.amt > 0] },
        readied: { on: ['Ally'], self: 1, en: () => 'When this ally readies,', de: () => 'Wenn dieser Verbündete bereit gemacht wird,', ev: ['readied', (s, c, d) => d.uid === c.uid] },
        leaves: { on: ['Ally'], self: 1, en: () => 'When this ally leaves play,', de: () => 'Wenn dieser Verbündete das Spiel verlässt,' },
        ownDied: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: t => `When ${t === 'Ally' ? 'another' : 'an'} ally you control is destroyed,`, de: t => `Wenn ein ${t === 'Ally' ? 'anderer ' : ''}Verbündeter, den du kontrollierst, zerstört wird,`, ev: ['died', (s, c, d, pid) => d.snap.wasCtrl === pid && d.snap.uid !== c.uid && isAllyCard(CARDS[d.snap.id])] },
        foeDied: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When an opposing ally is destroyed,', de: () => 'Wenn ein gegnerischer Verbündeter zerstört wird,', ev: ['died', (s, c, d, pid) => !!d.snap.wasCtrl && isFoePid(s, pid, d.snap.wasCtrl) && isAllyCard(CARDS[d.snap.id])] },
        foeEnters: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When an opposing ally enters play,', de: () => 'Wenn ein gegnerischer Verbündeter das Spiel betritt,', ev: ['allyEnters', (s, c, d, pid) => isFoePid(s, pid, d.pid)] },
        placed: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When you place a resource face up into your resource row,', de: () => 'Wenn du eine Ressource offen in deine Ressourcenreihe platzierst,', ev: ['resEnters', (s, c, d, pid) => d.pid === pid && !!d.placed && !!d.faceUp] },
        quest: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'When you complete a quest,', de: () => 'Wenn du eine Quest abschließt,', ev: ['questDone', (s, c, d, pid) => d.pid === pid] },
        clsAbility: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], k: 1, en: (t, l) => `When you play a [${l.k}] ability,`, de: (t, l) => `Wenn du eine ${CLS_DE[l.k]}-Fähigkeit ausspielst,`, ev: ['cardPlayed', (s, c, d, pid, l) => d.pid === pid && d.card && d.card.type === 'Ability' && d.card.uid !== c.uid && (d.card.allowedClasses || []).includes(l.k)] },
        eachStart: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => "At the start of each player's turn,", de: () => 'Am Beginn des Zuges jedes Spielers', ev: ['startOfTurn', () => true] },
        eachEnd: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], en: () => 'At the end of each turn,', de: () => 'Am Ende jedes Zuges', ev: ['endOfTurn', () => true] },
        attach: { on: ['Ability'], tab: AT }, choose: { on: ['Ability'] }, cost: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], tab: AC }, req: { on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'], tab: RQ },
        power: { on: ['Ally', 'Weapon', 'Armor', 'Item', 'Ability'] },
        aura: { tab: A, on: ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'] },
        flip: { on: ['Hero'] }, reward: { on: ['Quest'] },
    };
    for (const k of ['turnStart', 'turnEnd', 'eachStart', 'eachEnd', 'ability', 'clsAbility', 'allyEnters', 'ownDied', 'foeDied', 'foeEnters', 'heroAttacks', 'heroHit', 'quest', 'power', 'aura']) Tr[k].on.push('Hero', 'Location');
    Tr.placed.on.push('Hero'); Tr.req.on.push('Quest', 'Location');
    // Gilt ein Baustein (Effekt, Dauerwirkung, Kosten) für diesen Kartentyp?
    const onOk = (d, type) => !(d.on && d.on !== type) && !(d.no || []).includes(type);
    // Auf der Karte eines Helden steht sein Name statt „dein Held“ (¤, eingesetzt in fill)
    const heroize = (t, type) => type === 'Hero' && t ? t.replace(/\byour hero\b/gi, '¤').replace(/(?<!\p{L})dein(?:en|em)? Held(?:en)?(?!\p{L})/giu, '¤') : t;
    // Rufname: „Boris Brightbeard“ → Boris, „Lady Jaina Proudmoore“ → Lady Jaina
    const short = n => { const w = words(n, 50).split(/[ ,]+/).filter(Boolean); return w.length ? w.slice(0, /^(Lady|Lord|King|Queen|Prince|Princess|Captain|High|Grand|The|Der|Die|Das|König|Königin|Prinz|Prinzessin|Hauptmann|Sir)$/i.test(w[0]) && w[1] ? 2 : 1).join(' ') : ''; };
    const fill = (t, name, de) => { const s = short(name || ''); return s ? t.replace(/¤/g, s) : t.replace(/(^|[.:] |>>> |\n)¤/g, de ? '$1Dieser Held' : '$1This hero').replace(/¤/g, de ? 'dieser Held' : 'this hero'); };
    const cbStruck = (s, c, d) => (d.weapons || []).includes(c.uid) || d.weapon === c.uid;
    const MAX_LINES = 4, MAX_EFF = 2, ONGOING = t => !['play', 'attach', 'req', 'choose', 'cost'].includes(t);
    const tab = t => Tr[t].tab || E, TRIG = t => !['play', 'power', 'attach', 'req', 'aura', 'choose', 'cost', 'flip', 'reward'].includes(t);
    const MAIN = t => ['play', 'power', 'choose', 'flip', 'reward'].includes(t);                // Effekte in der Grundform („Draw a card.“)
    // Kombinationen, die sich selbst immer wieder auslösen: Spielsteine, die Spielsteine bringen; Angreifer, die sich nach jedem Angriff bereit machen
    const LOOP = { allyEnters: ['token'], attacks: ['ready'], hitHero: ['ready'], weaponHit: ['ready'], strike: ['ready', 'readyHero'], heroAttacks: ['ready', 'readyHero'], heroHit: ['ready', 'readyHero'], readied: ['ready'], ownDied: ['raise'], leaves: ['raise', 'bounce'], died: ['raise'], foeEnters: [], placed: [] };
    const SELF_ONLY = ['die'], PLAY_ONLY = ['interrupt'], SLOT_ONLY = ['dmgUp'];
    const effOk = (k, line, type) => E[k] && onOk(E[k], type) && !(k === 'charge' && !TRIG(line)) && !(k === 'selfDmg' && line === 'damaged') && !(LOOP[line] || []).includes(k) && !(PLAY_ONLY.includes(k) && !['play', 'power', 'flip'].includes(line)) && (k !== 'heroLR' || line === 'strike') && !(line === 'choose' && ['exAll', 'peek', 'take'].includes(k)) && !(SLOT_ONLY.includes(k) && !['play', 'power', 'choose', 'flip'].includes(line)) && !(SELF_ONLY.includes(k) && ['play', 'choose', 'died', 'leaves', 'power'].includes(line)) && !(E[k].tg && E[k].tg[0] === 'self' && type !== 'Ally' && E[k].tg.length < 2);

    // Weitere Kosten einer Kraft. xn: Zahl; pw: Felder der Kraft (dieselben Helfer wie bei den Originalkarten)
    const ownPick = (id, i, filt, prompt) => ({ canUse: (s, pid, src) => alliesOf(me(s, pid)).some(a => filt(s, a, src)) || tr('Kein passender Verbündeter'),
        payExtra: (s, it, src) => ask(s, { pid: it.pl, prompt: `${CARDS[id].name}: ${prompt()}`, src: CARDS[id].name, opts: alliesOf(me(s, it.pl)).filter(a => filt(s, a, src)).map(a => ({ label: targetLabel(s, a.uid, it.pl), v: a.uid, ai: -cardValue(s, a) })), k: `${id}:X${i}`, a: {} }) });
    const XC = {
        hero: { en: () => 'Exhaust your hero', de: () => 'erschöpfe deinen Helden', pw: () => ({ exhaustHero: true }) },
        disc: { en: () => 'Discard a card', de: () => 'wirf eine Karte ab', pw: id => ({ canUse: handN, payExtra: discardCost(id) }) },
        sacAlly: { en: t => `Destroy ${t === 'Ally' ? 'another' : 'an'} ally you control`, de: t => `zerstöre einen ${t === 'Ally' ? 'anderen ' : ''}Verbündeten, den du kontrollierst`, pw: (id, i) => ownPick(id, i, (s, a, src) => a.uid !== src.uid, () => tr('Welchen eigenen Verbündeten zerstören?')), pay: (s, c) => destroy(s, c, { cause: 'cost' }) },
        exAlly: { en: () => 'Exhaust an ally you control', de: () => 'erschöpfe einen Verbündeten, den du kontrollierst', pw: (id, i) => ownPick(id, i, (s, a) => !a.exhausted && !cantExhaust(s, a), () => tr('Welchen eigenen Verbündeten erschöpfen?')), pay: (s, c) => exhaust(s, c) },
        rem: { self: 1, no: ['Hero', 'Location', 'Quest'], en: t => `Remove ${SELF[t][0]} from the game`, de: t => `entferne ${SELF[t][2]} aus dem Spiel`, pw: () => ({ selfCost: selfRemoveCost }) },
        hand: { self: 1, on: 'Ally', en: () => "Put this ally into its owner's hand", de: () => 'lege diesen Verbündeten in die Hand seines Besitzers', pw: () => ({ selfCost: (s, it, src) => bounce(s, src) }) },
        dmgSelf: { on: 'Ally', n: [1, 9, 1], en: (t, n) => `Put ${n} damage on this ally`, de: (t, n) => `lege ${n} Schaden auf diesen Verbündeten`, pw: (id, i, n) => ({ selfCost: (s, it, src) => putDamage(s, src, n) }) },
        charge: { on: 'Location', n: [1, 10, 3], en: (t, n) => `Remove ${num(n) || cards(n).split(' ')[0]} capture counter${n > 1 ? 's' : ''}`, de: (t, n) => `entferne ${num(n, 1) || cards(n, 1).split(' ')[0]} Eroberungs-Marke${n > 1 ? 'n' : ''}`, pw: (id, i, n) => ({ canUse: (s, pid, src) => (src.counters || {}).capture >= n || tr`Braucht ${n} Eroberungs-Marken`, selfCost: (s, it, src) => removeCounter(s, src, 'capture', n) }) },
        dmgHero: { n: [1, 9, 2], en: (t, n) => `Put ${n} damage on your hero`, de: (t, n) => `lege ${n} Schaden auf deinen Helden`, pw: (id, i, n) => ({ selfCost: (s, it) => putDamage(s, heroOf(s, it.pl), n), aiSkip: (s, pid) => hpOf(s, heroOf(s, pid)) - heroOf(s, pid).damage <= 8 + n }) },
    };
    // Quests: wann bzw. unter welcher Bedingung [englisch, deutsch, Prüfung → true oder Grund], Wortlaut wie gedruckt
    const more = (s, pid, f) => foePids(s, pid).some(i => f(me(s, i)) > f(me(s, pid))), thisTurn = (s, pid, k) => pes(s, pid, k).length > 0;
    const QW = {
        my: ['On your turn: ', 'In deinem Zug: ', (s, pid) => s.activePlayer === pid || tr('Nur in deinem Zug')], opp: ["On an opponent's turn: ", 'Im Zug eines Gegners: ', (s, pid) => s.activePlayer !== pid || tr('Nur im Zug eines Gegners')],
        basic: ['[Basic] ', '[Basic] ', (s, pid) => canActMain(s, pid) || tr('[Basic]: nur in deiner Aktionsphase bei leerer Kette')],
        ally: ['If you control an ally: ', 'Falls du einen Verbündeten kontrollierst: ', (s, pid) => alliesOf(me(s, pid)).length > 0 || tr('Du brauchst einen Ally')], ally4: ['If you control four or more allies: ', 'Falls du vier oder mehr Verbündete kontrollierst: ', (s, pid) => alliesOf(me(s, pid)).length >= 4 || tr('Braucht 4 oder mehr Allies')],
        ability: ['If you control an ability: ', 'Falls du eine Fähigkeit kontrollierst: ', (s, pid) => playerDestroyList(s, me(s, pid), 'ability').length > 0 || tr('Du brauchst eine Fähigkeit')], equip: ['If you control an equipment: ', 'Falls du eine Ausrüstung kontrollierst: ', (s, pid) => playerDestroyList(s, me(s, pid), 'equipment').length > 0 || tr('Du brauchst eine Ausrüstung')],
        foeAllies: ['If an opponent controls more allies than you: ', 'Falls ein Gegner mehr Verbündete kontrolliert als du: ', (s, pid) => more(s, pid, p => alliesOf(p).length) || tr('Gegner muss mehr Allies haben')], foeRes: ['If an opponent controls more resources than you: ', 'Falls ein Gegner mehr Ressourcen kontrolliert als du: ', (s, pid) => more(s, pid, p => p.resources.length) || tr('Ein Gegner muss mehr Ressourcen haben')],
        pAlly: ['If you played an ally this turn: ', 'Falls du in diesem Zug einen Verbündeten ausgespielt hast: ', (s, pid) => playedThisTurn(s, pid, c => c.type === 'Ally') || tr('Du musst diesen Zug einen Ally gespielt haben')], pAbility: ['If you played an ability this turn: ', 'Falls du in diesem Zug eine Fähigkeit ausgespielt hast: ', (s, pid) => playedThisTurn(s, pid, c => c.type === 'Ability') || tr('Du musst diesen Zug eine Fähigkeit gespielt haben')], pEquip: ['If you played an equipment this turn: ', 'Falls du in diesem Zug eine Ausrüstung ausgespielt hast: ', (s, pid) => playedThisTurn(s, pid, c => isEquip(c)) || tr('Du musst diesen Zug eine Ausrüstung gespielt haben')],
        ownDied: ['If an ally you controlled was destroyed this turn: ', 'Falls in diesem Zug ein Verbündeter, den du kontrolliert hast, zerstört wurde: ', (s, pid) => thisTurn(s, pid, 'allyDied') || tr('Diesen Zug muss ein Ally zerstört worden sein, den du kontrolliert hast')], foeDied: ['If an opposing ally was destroyed this turn: ', 'Falls in diesem Zug ein gegnerischer Verbündeter zerstört wurde: ', (s, pid) => foePids(s, pid).some(i => thisTurn(s, i, 'allyDied')) || tr('Diesen Zug muss ein gegnerischer Ally zerstört worden sein')],
        hit: ['If an opposing hero was dealt damage by an ally you controlled this turn: ', 'Falls einem gegnerischen Helden in diesem Zug von einem Verbündeten, den du kontrolliert hast, Schaden zugefügt wurde: ', (s, pid) => thisTurn(s, pid, 'allyHitHero') || tr('Ein Ally muss diesen Zug den gegnerischen Helden verletzt haben')], done: ["If you've completed a quest this turn: ", 'Falls du in diesem Zug eine Quest abgeschlossen hast: ', (s, pid) => thisTurn(s, pid, 'questDone') || tr('Du musst in diesem Zug schon eine Quest abgeschlossen haben')],
    };
    // Weitere Kosten beim Abschließen (Texte aus XC): Kandidaten bzw. was sofort bezahlt wird; danach geht es mit E:questPay weiter
    const QX = { dmgHero: { do: (s, pid, n) => putDamage(s, heroOf(s, pid), n) }, hero: { ok: (s, pid) => !heroOf(s, pid).exhausted && !cantExhaust(s, heroOf(s, pid)) || tr('Held ist erschöpft'), do: (s, pid) => exhaust(s, heroOf(s, pid)) },
        disc: { ask: () => tr('Karte abwerfen'), c: (s, pid) => me(s, pid).hand, v: (s, pid, c) => -cardHandValue(s, me(s, pid), c), pay: (s, c) => EK.discardDo(s, {}, c.uid) },
        sacAlly: { ask: () => tr('Welchen eigenen Verbündeten zerstören?'), c: (s, pid) => alliesOf(me(s, pid)), v: (s, pid, c) => -cardValue(s, c), pay: (s, c) => destroy(s, c, { cause: 'cost' }) }, exAlly: { ask: () => tr('Welchen eigenen Verbündeten erschöpfen?'), c: (s, pid) => alliesOf(me(s, pid)).filter(a => !a.exhausted && !cantExhaust(s, a)), v: (s, pid, c) => -cardValue(s, c), pay: (s, c) => exhaust(s, c) } };
    const payText = (l, de) => { const x = l.x ? XC[l.x][de ? 'de' : 'en']('Quest', l.xn) : ''; return (l.w ? QW[l.w][+!!de] : '') + (de ? cap(x ? `${x}${/, d(?:en|ie|as) /.test(x) ? ',' : ''} und bezahle (${l.cost})` : `bezahle (${l.cost})`) + ', um diese Quest abzuschließen.' : cap(x ? `${x} and pay (${l.cost})` : `pay (${l.cost})`) + ' to complete this quest.'); };
    const WHEN = { my: ['On your turn: ', 'In deinem Zug: ', { myTurn: true }], once: ['Once per turn: ', 'Einmal pro Zug: ', { once: 'turn' }] };

    // ---------------------------------------------------------------- Prüfen und vereinheitlichen
    const int = (v, lo, hi, d) => Number.isFinite(+v) && v !== '' && v !== null ? Math.max(lo, Math.min(hi, Math.round(+v))) : d;
    const words = (v, n) => String(v === undefined || v === null ? '' : v).normalize('NFC').replace(/[^\p{L}\p{N} '’,.!?:&()\-–—]/gu, '').replace(/&/g, '+').replace(/\s+/g, ' ').trim().slice(0, n);
    const oneOf = (v, l) => l.includes(v) ? v : l[0];
    // Wählbare Spieler: „derselbe“ nur nach einem Ziel in derselben Zeile; no: die Karte hat schon ein Spieler-Ziel (nur eines je Ausspielen)
    const pls = (k, had, no) => (E[k].pl || []).filter(x => x === 'that' ? !!had : !(had || no) || !['target', 'targetOpp'].includes(x));
    function cleanEff(e, trig, type, had = false, no = false) {
        if (!e || !effOk(e.e, trig, type)) return null; const d = E[e.e], o = { e: e.e };
        if (d.n) { o.n = int(e.n, d.n[0], d.n[1], d.n[2]); if (!o.n) o.n = d.n[2]; } if (d.dt) o.dt = oneOf(e.dt, DMG);
        if (d.tg) { const l = d.tg.filter(x => (x !== 'self' || (type === 'Ally' || e.e === 'ready' && !['Ability', 'Hero', 'Quest', 'Location'].includes(type)) && !['died', 'leaves', 'play', 'choose'].includes(trig)) && (x !== 'attached' || type === 'Ability' && ONGOING(trig))); if (!l.length) return null; o.tg = oneOf(e.tg, l); if (o.tg === 'costAlly') o.c = int(e.c, 0, 15, 3); if (o.tg === 'attached') o.h = ['ally', 'char', 'hero'].includes(e.h) ? e.h : 'ally'; }
        if (d.m) o.m = int(e.m, d.m[0], d.m[1], d.m[2]); if (d.u && e.u) o.u = true;
        for (const k of ['who', 'kw', 'tok', 'what', 'all']) if (d[k]) o[k] = oneOf(e[k], d[k]);
        if (d.pl) { const l = pls(e.e, had, no); if (!l.length) return null; const v = oneOf(e.pl || d.pl[0], had && l.includes('that') && isTgt({ e: e.e, pl: e.pl }) && !l.includes(e.pl) ? ['that', ...l] : l); if (v !== d.pl[0]) o.pl = v; }   // Vorgabe bleibt weg: ältere Karten behalten ihre Kennung
        return o;
    }
    function cleanLine(l, type, no = false) {
        if (!l || !Tr[l.t] || !Tr[l.t].on.includes(type)) return null; const o = { t: l.t }, L = Array.isArray(l.e) ? l.e : [];
        if (l.t === 'aura') { const e = L[0], d = e && A[e.e]; if (!d) return null; const x = { e: e.e }; if (d.n) x.n = int(e.n, d.n[0], d.n[1], d.n[2]); if (d.n && !x.n) x.n = d.n[2]; if (d.kw) x.kw = oneOf(e.kw, d.kw); if (d.rc) x.rc = oneOf(e.rc, d.rc); if (d.dt) x.dt = oneOf(e.dt, d.dt); if (!onOk(d, type) || d.att && type !== 'Ability') return null; if (d.att) x.h = ['ally', 'char', 'hero'].includes(e.h) ? e.h : 'ally'; return { t: 'aura', ...(l.b && type === 'Hero' ? { b: true } : {}), e: [x] }; }
        if (l.t === 'attach') { const e = L[0] || {}, x = { e: 'attach', tg: oneOf(e.tg, AT.attach.tg) }; if (e.ex) x.ex = true; else { const n = int(e.n, 0, 10, 0); if (n) { x.n = n; x.dt = oneOf(e.dt, DMG); } } return { t: 'attach', e: [x] }; }
        if (l.t === 'cost') { const e = L[0] || {}, x = { e: 'cost', xc: oneOf(e.xc, AC.cost.xc) }; if (x.xc === 'dmgHero') x.n = int(e.n, 1, 10, 2); return { t: 'cost', e: [x] }; }
        if (l.t === 'choose') { o.e = [0, 1].map(i => cleanEff(L[i] || { e: i ? 'draw' : 'dmg' }, 'choose', type, false, true) || cleanEff({ e: 'draw' }, 'choose', type, false, true)); return o; }
        if (l.t === 'req') return { t: 'req', e: [{ e: 'req', rq: oneOf((L[0] || {}).rq, RQ.req.rq) }] };
        if (l.b && type === 'Hero' && l.t !== 'flip') o.b = true;
        if (l.t === 'flip') { o.cost = int(l.cost, 0, 15, 0); if (l.w === 'my') o.w = 'my'; const xc = XC[l.x]; if (xc && onOk(xc, type) && !xc.self) { o.x = l.x; if (xc.n) o.xn = int(l.xn, xc.n[0], xc.n[1], xc.n[2]); } }
        if (l.t === 'reward') { o.cost = int(l.cost, 1, 15, 2); if (QW[l.w]) o.w = l.w; if (QX[l.x]) { o.x = l.x; if (XC[l.x].n) o.xn = int(l.xn, XC[l.x].n[0], XC[l.x].n[1], XC[l.x].n[2]); } }
        if (Tr[l.t].k) o.k = CLASSES.includes(l.k) ? l.k : 'Mage';
        if (l.t === 'power') { o.cost = int(l.cost, 0, 15, 0); o.act = !!l.act; o.sac = !!l.sac && !['Hero', 'Location'].includes(type); if (WHEN[l.w]) o.w = l.w; const xc = XC[l.x]; if (xc && onOk(xc, type) && !(xc.self && o.sac)) { o.x = l.x; if (xc.n) o.xn = int(l.xn, xc.n[0], xc.n[1], xc.n[2]); }
            if (!o.act && !o.sac && !o.cost && !o.x) o.act = true;
            if (!o.cost && L.slice(0, MAX_EFF).some(e => e && ['ready', 'token', 'bounce', 'readyHero', 'control', 'topRes', 'raise', 'gyTake', 'regrow'].includes(e.e) && !(['gyTake', 'regrow'].includes(e.e) && (o.act || o.sac || o.x !== 'disc')))) o.cost = 1; }   // nie kostenlos beliebig oft
        o.e = []; for (const e of L.slice(0, MAX_EFF)) { const x = cleanEff(e, l.t, type, o.e.some(isTgt) || EACH.includes(l.t), no); if (x) o.e.push(x); } if (!o.e.length && l.t !== 'flip') return null; if (l.t === 'flip' && !o.e.length && !o.cost && !o.x) o.cost = 1; if (l.may && TRIG(l.t) && mayOk(o.e[0])) o.may = true; return o;
    }
    // „du darfst“ geht nur, wo du oder deine Karte etwas tut
    const EACH = ['eachStart', 'eachEnd'];                                              // hier ist „dieser Spieler“ der, dessen Zug es ist
    const MARK = { sub: '§', self: '§', selfA: '§' }, mayOk = e => !['take', 'stun'].includes(e.e) && (p => p.s === undefined || p.s === '§')(E[e.e].en(e, MARK));
    // Alle Zeilen: höchstens eine Voraussetzung und ein Träger; ohne Träger keine Wirkung auf ihn; beim Ausspielen wird höchstens ein Spieler als Ziel gewählt
    function cleanLines(L, type) { const out = []; for (const l of L) { const x = cleanLine(l, type, !!l && l.t === 'play' && (L.some(y => y && y.t === 'choose') || out.some(y => y.t === 'play' && y.e.some(isTgt)))); if (x && !(['req', 'attach', 'cost', 'choose', 'flip', 'reward'].includes(x.t) && out.some(y => y.t === x.t))) out.push(x); }
        const at = out.find(l => l.t === 'attach'), h = at && hostOf(at.e[0].tg), bad = e => e.tg === 'attached' || (A[e.e] || {}).att;
        if (!out.some(l => l.t === 'flip')) out.forEach(l => { delete l.b; });                 // ohne Umdrehen gibt es keine Rückseite
        return out.map(l => { const e = l.e.filter(x => at || l.t === 'attach' || !bad(x)); e.forEach(x => { if (bad(x)) x.h = h; }); return e.length || l.t === 'flip' ? { ...l, e } : null; }).filter(Boolean); }
    const LOOK = { style: ['ud', 'cz'], rarity: ['Common', 'Uncommon', 'Rare', 'Epic'], lang: ['en', 'de'] };
    // Kartenrand, Emblem, Wasserzeichen: stehen nur in der Kennung, wenn sie gesetzt sind (alte Kennungen bleiben gleich)
    const LOOK_X = { edge: ['g'], emblem: ['ony', 'mc', 'mag', 'naxx', 'dm', 'sm', 'sk', 'boss'], mark: ['ony', 'mc', 'mag', 'naxx', 'dm', 'sm', 'sk'] };
    // Bildbearbeitung der Kartenschmiede (Grenzen je Wert, 0 = unverändert); nur Geändertes bleibt stehen, damit alte Kennungen gleich bleiben
    const ART = { rot: [-180, 180], hue: [-180, 180], sat: [-100, 100], bri: [-100, 100], con: [-100, 100], warm: [-100, 100], vig: [0, 100] };
    function artFx(a) { const o = {}; for (const k in ART) { const v = Number.isFinite(a && a[k]) ? Math.max(ART[k][0], Math.min(ART[k][1], Math.round(a[k]))) : 0; if (v) o[k] = v; } for (const k of ['flip', 'flipV']) if (a && a[k] === true) o[k] = true; return o; }
    function cleanLook(l) {
        l = l && typeof l === 'object' ? l : {}; const o = {}; for (const k in LOOK) o[k] = oneOf(l[k], LOOK[k]);
        for (const [k, n] of [['frame', 2], ['side', 1], ['sub', 60], ['tag', 40], ['word', 30], ['flavor', 240], ['set', 30], ['num', 6], ['max', 6], ['block', 3], ['artist', 50], ['copy', 50]]) o[k] = k === 'flavor' ? String(l[k] || '').replace(/[<>]/g, '').slice(0, n) : words(l[k], n);
        o.rail = int(l.rail, 0, 12, 10); o.basic = !!l.basic; for (const k in LOOK_X) if (LOOK_X[k].includes(l[k])) o[k] = l[k]; for (const k of ['sub2', 'tag2']) if (l[k]) o[k] = words(l[k], 40); const a = l.art, f = v => Number.isFinite(+v) ? +(+v).toFixed(4) : 0;
        o.art = a && (typeof a.id === 'string' && /^a[\w-]{1,60}$/.test(a.id) || typeof a.src === 'string' && /^cards\/[^:\\"<>]+\.webp(\?v=\d+)?$/.test(a.src) && !a.src.includes('..')) ? { ...(a.id ? { id: a.id } : { src: a.src }), ...(Array.isArray(a.crop) && a.crop.length === 4 ? { crop: a.crop.map(f) } : {}), x: f(a.x), y: f(a.y), z: Math.max(1, Math.min(4, f(a.z) || 1)), ...artFx(a) } : null;
        return o;
    }
    // re: geänderte Originalkarte (gleicher Name und Kartentyp, neue Effekte); idt: Typzeile wie gedruckt, dann gelten Volk, Klasse, Platz, Unique … des Originals
    const reCard = d => { const b = Number.isInteger(d.re) && CARDS[d.re]; return b && !b.isToken && !b.cu && b.id === d.re && b.type === d.type ? b : null; };
    const IDENT = ['race', 'allyTypes', 'allyClass', 'unique', 'unlimited', 'limitTags', 'slotMax', 'slot', 'isPet', 'petType', 'arena', 'monster', 'scourge', 'school', 'subtypes', 'talentSpec', 'asub', 'wsub', 'itemSub', 'isub', 'twoHanded', 'armorSet'];
    const PROFS = ['Alchemy', 'Blacksmithing', 'Enchanting', 'Engineering', 'Herbalism', 'Inscription', 'Jewelcrafting', 'Leatherworking', 'Mining', 'Skinning', 'Tailoring'], NOCOST = ['Hero', 'Quest', 'Location'];
    const IDENT_X = { Hero: ['class', 'classes', 'faction', 'factionEither', 'factionChoice', 'talent', 'race', 'monster', 'scourge', 'traitorCards'], Location: ['locType'] };
    function clean(d) {
        if (!d || typeof d !== 'object' || !SELF[d.type]) return null; const T = d.type, re = d.re ? reCard(d) : null; if (d.re && !re) return null; const name = re ? re.name : words(d.name, 50); if (name.length < 2) return null;
        const o = { v: 1, name, type: T, cost: NOCOST.includes(T) ? 0 : int(d.cost, 0, 20, 1), instant: (!!d.instant || (Array.isArray(d.lines) ? d.lines : []).some(l => l && l.t === 'play' && Array.isArray(l.e) && l.e.some(e => e && e.e === 'interrupt'))) && ['Ally', 'Ability'].includes(T) };
        if (T === 'Ally') { o.atk = int(d.atk, 0, 30, 0); o.hp = int(d.hp, 1, 40, 1); o.atkType = oneOf(d.atkType, DMG); o.types = words(d.types, 40); o.cls = CLASSES.includes(d.cls) ? d.cls : ''; }
        if (T === 'Hero') { o.hp = int(d.hp, 1, 99, 28); o.cls = CLASSES.includes(d.cls) ? d.cls : ''; if (!o.cls && !(re && d.idt)) return null; if (CLASSES.includes(d.cls2) && d.cls2 !== o.cls) o.cls2 = d.cls2; o.talent = SPEC[d.talent] ? d.talent : ''; o.types = words(d.types, 40); o.prof = PROFS.filter(x => Array.isArray(d.prof) && d.prof.includes(x)); if (['m', 's'].includes(d.kind)) o.kind = d.kind; }
        if (T === 'Location') { o.types = words(d.types, 30); o.cap = int(d.cap, 0, 99, 0); }
        if (T === 'Weapon') { o.atk = int(d.atk, 0, 30, 0); o.strike = int(d.strike, 0, 20, 1); o.atkType = oneOf(d.atkType, DMG); o.twoHanded = !!d.twoHanded; o.types = words(d.types, 20); }
        if (T === 'Armor') { o.def = int(d.def, 0, 20, 1); o.types = words(d.types, 20); } if (T === 'Item') o.types = '';
        if (['Weapon', 'Armor', 'Item'].includes(T)) o.slot = words(d.slot, 20) || (T === 'Weapon' ? (o.atkType === 'Ranged' ? 'Ranged' : 'Melee') : T === 'Armor' ? 'Chest' : '');
        o.factions = ['Alliance', 'Horde'].filter(x => Array.isArray(d.factions) && d.factions.includes(x)); o.classes = CLASSES.filter(x => Array.isArray(d.classes) && d.classes.includes(x)); if (o.classes.length === CLASSES.length) o.classes = [];
        o.kw = {}; if (T === 'Ally') { for (const k in KW) if (d.kw && d.kw[k]) o.kw[k] = true; for (const k in KW2) if (k !== 'dualWield' && d.kw && d.kw[k]) o.kw[k] = true; for (const k of ['assault', 'mend']) { const n = int(d.kw && d.kw[k], 0, 10, 0); if (n) o.kw[k] = n; } }
        o.lines = cleanLines((Array.isArray(d.lines) ? d.lines : []).slice(0, MAX_LINES), T); if (['Ability', 'Location'].includes(T) && !o.lines.length || T === 'Quest' && !o.lines.some(l => l.t === 'reward')) return null;
        o.look = cleanLook(d.look); if (re) { o.re = re.id; if (d.idt) o.idt = true; o.look.nm = words(d.look && d.look.nm, 50); } return o;
    }

    // ---------------------------------------------------------------- Kartentext
    const cap = t => t.replace(/^(\**)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase()), tidy = t => t.replace(/,(?=[.,])/g, '').replace(/, (in die Hand|bereit)\b/g, ', $1');
    function sentence(e, type, trig, de, first) {
        const herosub = type !== 'Ally', self = SELF[type], T = Tr[trig];
        const x = { hero: herosub, sub: herosub ? (de ? 'dein Held' : 'your hero') : de ? (first && T.self ? 'er' : 'dieser Verbündete') : 'this ally', self: de ? (first && T.self ? 'er' : self[1]) : self[0], selfA: self[2] };
        const p = E[e.e][de ? 'de' : 'en'](e, x); if (type === 'Hero') { p.s = heroize(p.s, type); p.r = heroize(p.r, type); } return p;
    }
    const head = (l, type, de) => heroize(Tr[l.t][de ? 'de' : 'en'](type, l), type), costText = (x, type, n, de) => heroize(XC[x][de ? 'de' : 'en'](type, n), type);
    const main = p => cap([p.s, p.v, p.r].filter(Boolean).join(' ')), inv = (p, de) => (de ? [p.v, p.s, p.r] : [p.s, p.v, p.r]).filter(Boolean).join(' ');
    // Grundform für „you may …“ / „kannst du …“
    const INF = { ziehe: 'ziehen', 'zerstöre': 'zerstören', lege: 'legen', 'erschöpfe': 'erschöpfen', erhalte: 'erhalten', entferne: 'entfernen', mische: 'mischen', heilt: 'heilen' };
    function infinitive(p, de) {
        if (!de) return `${p.s ? p.v.replace(/s$/, '') : p.v} ${p.r}`; const cut = (a, w) => p.r.replace(new RegExp(' ' + a + '$'), '') + ' ' + w;
        if (p.v === 'wirf') return cut('ab', 'abwerfen'); if (p.v === 'fügt') return cut('zu', 'zufügen'); if (p.v === 'mache') return p.r + ' machen'; if (p.v === 'schaue') return cut('an', 'anschauen');
        if (p.v === 'durchsuche') return p.r.replace(/, zeige (ihn|sie) vor und lege (.+)$/, ' durchsuchen, $1 vorzeigen und $2 legen'); return p.r + ' ' + (INF[p.v] || p.v + 'n');
    }
    const mayText = (p, de) => de ? `kann${p.s ? ' ' + p.s : 'st du'} ${infinitive(p, 1)}` : `${p.s || 'you'} may ${infinitive(p, 0)}`;
    function lineText(l, type, de) {
        if (['attach', 'req', 'cost'].includes(l.t)) { const e = l.e[0], t = tab(l.t)[e.e][de ? 'de' : 'en'](e, type); return tidy(t) + (l.t === 'req' ? '' : '.'); }
        if (l.t === 'aura') { const e = l.e[0]; return tidy(heroize(A[e.e][de ? 'de' : 'en'](e, type === 'Ally', type), type) + (A[e.e].end === undefined ? '.' : '')); }
        if (l.t === 'choose') { const [a, b] = l.e.map(e => sentence(e, type, 'play', de, true)); return tidy(`${de ? 'Bestimme eins' : 'Choose one'}: ${main(a)}; ${de ? 'oder' : 'or'} ${[b.s, b.v, b.r].filter(Boolean).join(' ')}.`); }
        const P = l.e.map((e, i) => sentence(e, type, l.t, de, i === 0)), rest = P.slice(1).map(p => l.may ? (de ? 'Falls du dies tust, ' : 'If you do, ') + inv(p, de) : main(p)); let first;
        if (l.t === 'reward') return tidy(payText(l, de) + '\n' + (de ? '**Belohnung:** ' : 'Reward: ') + P.map(p => main(p) + '.').join(' '));
        if (l.t === 'flip') { const c = [l.cost ? `(${l.cost})` : '', P.length ? (de ? 'drehe ¤ um' : 'Flip ¤') : '', l.x ? costText(l.x, type, l.xn, de) : ''].filter(Boolean).map((t, i) => i && !de ? low(t) : t), pre = (l.w ? WHEN[l.w][+!!de] : '');
            return tidy(pre + (de ? cap(c.join(', ')) : c.join(', ').replace(', flip ¤', ', Flip ¤')) + ' >>> ' + (P.length ? P.map(p => main(p) + '.').join(' ') : de ? 'Drehe ¤ um.' : 'Flip ¤.')); }
        if (l.t === 'play' || l.t === 'power') first = main(P[0]); else first = head(l, type, de) + ' ' + (l.may ? mayText(P[0], de) : inv(P[0], de));
        let t = [first, ...rest].map(x => x + '.').join(' ');
        if (l.t === 'power') { const c = [l.cost ? `(${l.cost})` : '', l.act ? '[Activate]' : '', l.sac ? (de ? 'zerstöre ' + SELF[type][2] : 'Destroy ' + SELF[type][0]) : '', l.x ? costText(l.x, type, l.xn, de) : ''].filter(Boolean).join(', '); t = (l.w ? WHEN[l.w][+!!de] : '') + (de ? cap(c) : c) + ' >>> ' + t; }
        return tidy(t);
    }
    // Zeilen des Kartentexts; Ongoing-Fähigkeiten: erst was sofort passiert, dann „Ongoing:“
    // side (nur Helden): 0 Vorderseite, 1 Rückseite; ohne Angabe beide mit [Front]/[Back] wie in der Card Reference
    function text(d, de = false, br = ' ', side) {
        if (d.type === 'Hero' && !d.half) { const f = b => fill(text({ ...d, half: true, lines: d.lines.filter(l => !!l.b === b) }, de, br), d.name, de), a = side === 1 ? '' : f(false), b = side === 0 ? '' : f(true); return side !== undefined || !b ? a || b : `[Front]: ${a} [Back]: ${b}`; }
        const L = [], q = d.lines.find(l => l.t === 'req'); if (q) L.push(lineText(q, d.type, de)); const kws = [...Object.keys(KW).filter(k => d.kw && d.kw[k]).map(k => KW[k][+de]), ...Object.keys(KW2).filter(k => d.kw && d.kw[k]).map(k => KW2[k][+de]), ...['assault', 'mend'].filter(k => d.kw && d.kw[k]).map(k => ({ assault: ['Assault', 'Sturmangriff'], mend: ['Mend', 'Heilen'] })[k][+de] + ' ' + d.kw[k])];
        if (kws.length) L.push(kws.map(k => de ? `**${k}**` : k).join(', '));
        const ls = d.lines.filter(l => l.t !== 'req'), order = d.type === 'Ability' ? [...ls.filter(l => l.t === 'cost'), ...ls.filter(l => l.t === 'attach'), ...ls.filter(l => ['play', 'choose'].includes(l.t)), ...ls.filter(l => ONGOING(l.t))] : [...ls.filter(l => l.t === 'cost'), ...ls.filter(l => l.t !== 'cost')]; let on = d.type !== 'Ability';
        for (const l of order) { let t = lineText(l, d.type, de); if (!on && ONGOING(l.t)) { t = (de ? '**Andauernd:** ' : 'Ongoing: ') + t; on = true; } L.push(br === '\n' ? t : t.replace(/\n/g, br)); }
        return L.join(br);
    }

    // ---------------------------------------------------------------- Wirkung
    const HARM = e => e.e === 'atk' ? e.n < 0 : e.e === 'bounce' ? e.tg !== 'ownAlly' : !!E[e.e].harm;
    const needs = e => e.e === 'attach' || !!E[e.e] && (!!E[e.e].slot || !!E[e.e].tg && !['self', 'attached'].includes(e.tg));
    const chainOk = { ability: c => c.type === 'Ability', ally: c => c.type === 'Ally', equip: c => isEquip(c), abEq: c => c.type === 'Ability' || isEquip(c), any3: c => ['Ability', 'Ally'].includes(c.type) || isEquip(c) };
    const spec = (s, e) => typeof TG[e.tg][4] === 'function' ? TG[e.tg][4](s, e) : TG[e.tg][4];
    function cands(s, pid, e) {
        if (e.e === 'interrupt') return (s.chain || []).filter(it => it.kind === 'card' && it.card && !it.interrupted && chainOk[e.tg](it.card)).map(it => it.card.uid);
        if (e.e === 'gyTake') return gyLocked(s, pid) ? [] : gyCands(s, pid, GY[e.what][2]); if (e.e === 'raise') return gyLocked(s, pid) ? [] : gyCands(s, pid, c => isAllyCard(c));
        return targetCands(s, pid, e.e === 'dmgUp' ? { char: true } : spec(s, e));
    }
    // Wert eines Ziels für die CPU (wie bei den Originalkarten: schaden → Gegner, helfen → eigene, wo es etwas bringt)
    function aiV(s, pid, e) {
        return u => {
            if (e.e === 'interrupt') { const x = (s.chain || []).find(i => i.card && i.card.uid === u); return x && isFoePid(s, pid, x.pl) ? 5 : -10; }
            const c = findCharacter(s, u), l = locate(s, u); if (e.e === 'gyTake' || e.e === 'raise') { const g = gyCard(s, u); return g ? (e.e === 'raise' && (g.c.cost || 0) > me(s, pid).resources.length ? 0 : (g.c.cost || 0) + 1) : 0; }
            if (!c || !l) return 0; const foe = isFoePid(s, pid, l.pid);
            if (e.e === 'heal') return foe ? -3 : Math.min(c.damage || 0, e.n) + (c.type === 'Hero' ? .2 : 0);
            if (e.e === 'ready') return foe ? -3 : c.exhausted ? 3 + cardValue(s, c) * .3 : 0;
            if (e.e === 'exhaust') return foe ? (c.exhausted ? .1 : 2 + cardValue(s, c) * .4) : -3;
            if (['atk', 'kw', 'counter', 'assault'].includes(e.e) && !HARM(e)) {
                if (foe) return -3; const fresh = c.joinedTurn === s.turn && !hasFerocity(s, c), fer = e.e === 'kw' && e.kw === 'ferocity', def = e.e === 'kw' && ['protector', 'elusive'].includes(e.kw);
                return 1 + atkOf(s, c) * .3 + (def || e.e === 'counter' ? 0 : (c.exhausted ? -1.5 : 0) + (fer ? (fresh ? 3 : -1) : fresh ? -1.5 : 0));   // Bonus für den Angriff: nur, wer noch angreifen kann
            }
            const v = aiTargetValue(s, pid, u, HARM(e)); return !HARM(e) ? v : foe ? Math.max(v, .5) : Math.min(v, -.5);   // auch eine schwache gegnerische Karte ist besser als „Nein“
        };
    }
    const ask1 = (e, name) => ({ dmg: () => tr`Wer bekommt ${e.n} Schaden?`, heal: () => tr`Von wem wird ${e.n} Schaden geheilt?`, destroy: () => tr('Was wird zerstört?'), bounce: () => tr('Wer geht auf die Hand zurück?'), exhaust: () => tr('Wer wird erschöpft?'), ready: () => tr('Wer wird bereit gemacht?'), dmgUp: () => tr`Wer bekommt je ${e.n} Schaden? (bis zu ${e.m})`, stun: () => tr('Wer wird erschöpft und bleibt es?'), noAtk: () => tr('Wer kann in diesem Zug nicht angreifen?'), hpDown: () => tr`Wer bekommt −${e.n} Leben in diesem Zug?`, assault: () => tr`Wer bekommt Assault ${e.n} in diesem Zug?`, rfg: () => tr('Was wird aus dem Spiel entfernt?'), control: () => tr('Worüber übernimmst du die Kontrolle?'), interrupt: () => tr('Was wird unterbrochen?'), gyTake: () => tr('Welche Karte kommt aus dem Friedhof auf die Hand?'), raise: () => tr('Welcher Verbündete kommt aus dem Friedhof ins Spiel?'), attach: () => tr('Woran wird das angelegt?'), atk: () => tr`Wer bekommt ${sg(e.n)} ATK in diesem Zug?`, kw: () => tr`Wer bekommt ${kwN(e.kw)[0]} in diesem Zug?`, counter: () => tr`Wer bekommt ${e.n}× +1 / +1?` })[e.e]();
    // Spieler eines Effekts; „jeder“: der Spieler am Zug zuerst (CR 708.1a)
    function players(s, e, a) {
        const p = plOf(e); if (p === 'you') return [a.pid]; if (p === 'eachOpp') return foePids(s, a.pid);
        if (p === 'each') { const l = allPl(s).filter(x => !x.out).map(x => x.id), i = Math.max(0, l.indexOf(s.activePlayer)); return [...l.slice(i), ...l.slice(0, i)]; }
        return a.tp !== undefined && a.tp !== null && me(s, a.tp) ? [a.tp] : [];
    }
    const askP = e => ({ draw: () => e.n > 1 ? tr`Wer zieht ${e.n} Karten?` : tr('Wer zieht eine Karte?'), discard: () => e.n > 1 ? tr`Wer wirft ${e.n} Karten ab?` : tr('Wer wirft eine Karte ab?'), edict: () => ({ ally: tr('Wer zerstört einen eigenen Verbündeten?'), equipment: tr('Wer zerstört eine eigene Ausrüstung?'), ability: tr('Wer zerstört eine eigene Fähigkeit?') })[e.what],
        recall: () => tr('Wer nimmt einen eigenen Verbündeten auf die Hand?'), exAll: () => tr('Wessen Verbündete werden erschöpft?'), peek: () => tr('Wessen Hand ansehen?'), take: () => tr('Aus wessen Hand eine Karte abwerfen?'), mill: () => tr`Wer legt ${e.n} Karte(n) vom Deck in den Friedhof?`, reshuffle: () => tr('Wessen Friedhof kommt ins Deck?') })[e.e]();
    // Wert der Wahl für die CPU: Gutes für sich, Schlechtes für den Gegner – und nur, wo es etwas bewirkt
    function plVal(s, pid, e, i) {
        const p = me(s, i), foe = isFoePid(s, pid, i), any = l => l.length ? 1 : .05;
        const v = { draw: () => -1.7 * e.n, discard: () => 1.6 * e.n * any(p.hand), edict: () => 4 * any(playerDestroyList(s, p, e.what)), recall: () => 3 * any(alliesOf(p)), exAll: () => 4 * any(alliesOf(p).filter(c => !c.exhausted)), peek: () => 1, take: () => 3 * any(p.hand), mill: () => .3 * e.n, reshuffle: () => p.deck.length < 12 ? -2 : -.2 }[e.e]();
        return foe ? v : -v;
    }
    // Wahl des Spielers für eine Zeile: Gegner und bei „target player“ auch man selbst
    function plOpts(s, pid, L) {
        const t = L.find(isTgt), ai = (s2, i) => L.filter(e => E[e.e].pl && (e === t || plOf(e) === 'that')).reduce((n, e) => n + plVal(s2, pid, e, i), 0), opp = { label: tr('Gegner'), v: oppId(s, pid), plFoe: true, ai };
        return plOf(t) === 'target' ? [{ label: tr('Du selbst'), v: pid, plSelf: true, ai }, opp] : [opp];
    }
    // Einen Effekt ausführen. a: { pid, uid (Karte), hero: der Held ist die Quelle, id, tp: gewählter Spieler }, t: Ziel (uid)
    function run(s, e, a, t) {
        const p = me(s, a.pid), src = a.hero ? heroOf(s, a.pid).uid : a.uid, c = t && findCharacter(s, t), name = CARDS[a.id].name;
        const o = { ...(e.u ? { unprev: true } : {}), ...(a.att ? { abilityId: a.id, abilityUid: a.uid } : {}) }, hit = u => a.hero ? heroDmg(s, a.pid, u, e.n, e.dt, o) : dealDamage(s, { src, tgt: u, amt: e.n, dt: e.dt, ability: true, ...o });
        switch (e.e) {
            case 'dmg': if (t) hit(t); break;
            case 'dmgAll': WHO[e.who][2](s, a.pid).map(x => x.uid).forEach(hit); break;
            case 'dmgUp': (Array.isArray(t) ? t : [t]).filter(u => u && findCharacter(s, u)).forEach(hit); break;
            case 'healTeam': [p.hero, ...alliesOf(p)].forEach(x => heal(s, src, x.uid, e.n)); break;
            case 'heal': if (t) heal(s, src, t, e.n); break;
            case 'healHero': if (heroOf(s, a.pid).damage > 0) heal(s, src, heroOf(s, a.pid).uid, e.n); break;
            case 'draw': players(s, e, a).forEach(i => drawCards(s, me(s, i), e.n)); break;
            case 'discard': for (const i of players(s, e, a)) q(s, { op: 'call', k: 'E:discard', a: { pid: i, n: e.n, src: name } }); break;
            case 'edict': players(s, e, a).forEach(i => playerDestroys(s, i, e.what, name)); break;
            case 'recall': for (const i of players(s, e, a)) { const l = alliesOf(me(s, i)).filter(x => ctrlOf(s, x) === i); if (l.length) ask(s, { pid: i, prompt: tr`${name}: Welchen eigenen Verbündeten nimmst du auf die Hand?`, src: name, opts: l.map(x => ({ label: x.name, v: x.uid, ai: (x.cost || 0) - cardValue(s, x) })), k: `${a.id}:rec`, a: {} }); } break;
            case 'exAll': players(s, e, a).forEach(i => alliesOf(me(s, i)).forEach(x => exhaust(s, x))); break;
            case 'peek': players(s, e, a).filter(i => i !== a.pid).forEach(i => showHand(s, a.pid, i, name)); break;
            case 'take': for (const i of players(s, e, a)) { const o = me(s, i); if (i !== a.pid) showHand(s, a.pid, i, name); if (o.hand.length) ask(s, { pid: a.pid, prompt: tr`${name}: Welche Karte wird abgeworfen?`, src: name, opts: o.hand.map(x => ({ label: x.name, v: x.uid, card: x.id, ai: (i === a.pid ? -1 : 1) * cardHandValue(s, o, x) })), k: `${a.id}:take`, a: {} }); } break;
            case 'mill': players(s, e, a).forEach(i => millN(s, i, e.n)); s._hidden = true; break;
            case 'reshuffle': players(s, e, a).forEach(i => { const o = me(s, i); if (gyLocked(s, i)) return; o.deck.push(...o.graveyard.splice(0).map(deckId)); shuffleInPlace(o); }); break;
            case 'destroy': if (c) destroy(s, c); break;
            case 'bounce': if (c) bounce(s, c); break;
            case 'exhaust': if (c) exhaust(s, c); break;
            case 'ready': if (c) readyCard(s, c); break;
            case 'stun': if (c) { exhaust(s, c); addTM(c, { k: 'noReady' }); } break;
            case 'noAtk': if (c) addTM(c, { k: 'cantAttack', turn: s.turn }); break;
            case 'hpDown': if (c) addTM(c, { k: 'hp', v: -e.n, turn: s.turn }); break;
            case 'assault': if (c) addTM(c, { k: 'assault', v: e.n, turn: s.turn }); break;
            case 'rfg': if (c) removeFromGame(s, c); break;
            case 'control': if (c) { if (isEquip(c)) moveEquip(s, c, a.pid); else changeControl(s, c, a.pid); } break;
            case 'interrupt': if (t) interruptUid(s, t); break;
            case 'gyTake': if (t) fromGyToHand(s, t); break;
            case 'raise': { const g = t && gyCard(s, t); if (g && (g.c.cost || 0) <= p.resources.length) fromGyToPlay(s, t, a.pid); break; }
            case 'wipe': ALL[e.all][2](s, a.pid).forEach(x => destroy(s, x)); break;
            case 'exTeam': ALL[e.all][2](s, a.pid).forEach(x => exhaust(s, x)); break;
            case 'teamAtk': addGTM(s, a.pid, 'allies', { k: 'atk', v: e.n }); break;
            case 'heroAtk': addTM(heroOf(s, a.pid), { k: 'atk', v: e.n, turn: s.turn }); break;
            case 'heroKwT': addTM(heroOf(s, a.pid), { k: e.kw, turn: s.turn }); break;
            case 'readyHero': readyCard(s, heroOf(s, a.pid)); break;
            case 'selfDmg': putDamage(s, heroOf(s, a.pid), e.n); break;
            case 'topRes': topToResource(s, a.pid); break;
            case 'heroLR': if (s.battle) addTM(heroOf(s, a.pid), { k: 'longRange', combat: s.battle.id }); break;
            case 'die': { const x = findCharacter(s, a.uid); if (x) destroy(s, x); break; }
            case 'atk': if (c) addTM(c, { k: 'atk', v: e.n, turn: s.turn }); break;
            case 'kw': if (c) addTM(c, { k: e.kw, turn: s.turn }); break;
            case 'counter': if (c) addCounter(s, c, 'pp1', e.n); break;
            case 'charge': { const l = locate(s, a.uid); if (l && l.zone === 'resource' && l.res.faceUp) addCounter(s, l.c, 'capture', e.n); break; }
            case 'token': for (let i = 0; i < e.n; i++) makeToken(s, TOK[e.tok][0], a.pid); break;
            case 'search': searchDeck(s, a.pid, name, e.what); break;
            case 'regrow': { const l = gyCands(s, a.pid, x => isAllyCard(x)); if (l.length) ask(s, { pid: a.pid, prompt: tr`${name}: Welcher Verbündete kommt aus dem Friedhof auf die Hand?`, src: name, opts: l.map(u => { const x = gyCard(s, u).c; return { label: x.name, v: u, card: x.id, ai: (x.cost || 0) + 1 }; }), k: `${a.id}:grow`, a }); break; }
        }
    }
    // „du darfst“: geht es überhaupt, und will die CPU?
    const canDo = (s, e, a) => e.e === 'discard' && plOf(e) === 'you' ? me(s, a.pid).hand.length >= e.n : e.e === 'die' ? !!findCharacter(s, a.uid) : e.e === 'reshuffle' ? me(s, a.pid).graveyard.length > 0 : e.e !== 'mill' || plOf(e) !== 'you' || me(s, a.pid).deck.length > 0;
    const aiYes = (s, l, a) => !(['discard', 'mill'].includes(l.e[0].e) && plOf(l.e[0]) === 'you' || ['selfDmg', 'die'].includes(l.e[0].e)) || l.e.length > 1 && !(l.e[0].e === 'selfDmg' && hpOf(s, heroOf(s, a.pid)) - heroOf(s, a.pid).damage <= 8 + l.e[0].n);
    function fx(d, id) {
        const nm = t => fill(t, d.name, LANG === 'de'), isHero = d.type === 'Hero', sideOk = (l, c) => !isHero || !!(c || {}).flipped === !!l.b;   // Helden: Zeile gilt nur auf ihrer Seite
        const hero = d.type !== 'Ally', f = { k: { grow: (s, a, u) => { if (u) fromGyToHand(s, u); }, rec: (s, a, u) => { const c = u && findCharacter(s, u); if (c) bounce(s, c); }, take: (s, a, u) => { if (u) EK.discardDo(s, {}, u); } } }, base = (pid, uid) => ({ pid, uid, id, ...(hero ? { hero: true } : {}) }), aura = {}, on = {};
        // Ausgelöste Zeile i: jeder Effekt ein eigener Schritt, Ziele werden dabei gewählt
        const OR = ['kw', 'noReady', 'atkBlock'], bane = d.lines.some(l => l.e.some(e => e.tg === 'attached' && HARM(e) || e.e === 'attach' && (e.n || e.ex) || (A[e.e] || {}).att && (A[e.e].harm || e.n < 0)));
        d.lines.forEach((l, i) => {
            if (l.t === 'req') return;
            if (l.t === 'cost') { // wie bei den Originalkarten: f.addCost ruft danach finishPrep
                const { xc, n } = l.e[0], others = (s, pid, card) => me(s, pid).hand.filter(c => c.uid !== (card || {}).uid);
                if (xc === 'dmgHero') f.addCost = (s, it) => { putDamage(s, heroOf(s, it.pl), n); finishPrep(s); };
                if (xc === 'disc') { f.canPlay = (s, pid, card) => others(s, pid, card).length > 0 || tr('Du brauchst eine weitere Handkarte'); f.addCost = (s, it) => { const p = me(s, it.pl), o = others(s, it.pl, it.card); if (!o.length) return abortPrep(s, tr('Keine Karte zum Abwerfen')); ask(s, { pid: it.pl, prompt: tr`${d.name}: Karte abwerfen`, src: d.name, opts: o.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -cardHandValue(s, p, c) })), k: 'E:discardCostDo', a: {} }); }; }
                if (xc === 'sacAlly') { f.canPlay = (s, pid) => alliesOf(me(s, pid)).length > 0 || tr('Du brauchst einen eigenen Ally zum Zerstören'); f.addCost = (s, it) => chooseOwnAlly(s, it.pl, `${d.name}: ${tr('Welchen eigenen Verbündeten zerstören?')}`, d.name, `${id}:Y`, {}); f.k.Y = (s, a, u) => { const c = findCharacter(s, u); if (c) destroy(s, c, { cause: 'cost' }); finishPrep(s); }; }
                return;
            }
            if (l.t === 'choose') {
                const o = f._play = f._play || { slots: [], go: [] }, lab = e => main(sentence(e, d.type, 'play', LANG === 'de', true)).replace(/\*/g, '');
                o.pick = (s, pid, m) => { const e = l.e[m]; return e && needs(e) ? [{ label: ask1(e), cands: cands(s, pid, e), harm: HARM(e), ...(e.m ? { min: 0, max: e.m } : {}), ...(['ready', 'interrupt', 'gyTake', 'raise'].includes(e.e) ? { ai: aiV(s, pid, e) } : {}) }] : []; };
                f.modes = () => l.e.map((e, m) => ({ label: lab(e), v: m, ai: 1 })); f.modePrompt = `${d.name}: ${tr('Was soll passieren?')}`;
                o.go.push((s, it) => { const e = l.e[it.mode]; if (!e) return; const t = needs(e) ? T(it, o.n || 0) : []; run(s, e, base(it.pl, it.card && it.card.uid), e.m ? t : t[0]); }); return;
            }
            if (l.t === 'aura') {
                if (A[l.e[0].e].fx) { const x = A[l.e[0].e].fx(l.e[0]); if (x.aura) for (const h in x.aura) { const g = x.aura[h], old = aura[h]; aura[h] = !old ? g : (...y) => { const a = old(...y), b = g(...y); return typeof a === 'boolean' ? a || b : a + b; }; } for (const h in x) if (h !== 'aura') f[h] = x[h]; return; }
                const e = l.e[0], own = (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && (hero || c.uid !== src.uid);
                if (l.b) f.backAura = true;
                for (const [h, mk] of Object.entries(A[e.e].aura)) { const g0 = mk(e, own), g = isHero ? (s, src, ...x) => sideOk(l, src) ? g0(s, src, ...x) : 0 : g0, old = aura[h]; aura[h] = !old ? g : OR.includes(h) ? (...x) => old(...x) || g(...x) : (...x) => old(...x) + g(...x); }
                return;
            }
            const uidOf = (e, a) => e.tg === 'self' ? a.uid : e.tg === 'attached' ? (findCharacter(s0, a.uid) || {}).attachedTo : null; let s0 = null; const run1 = (s, e, a, t) => { s0 = s; run(s, e, e.tg === 'attached' ? { ...a, att: true } : a, t === undefined ? uidOf(e, a) : t); };
            if (['play', 'power', 'attach', 'flip'].includes(l.t)) {
                const tl = l.e.filter(needs), slots = tl.length ? (s, pid) => tl.map(e => ({ label: ask1(e), cands: cands(s, pid, e), harm: e.e === 'attach' ? bane : HARM(e), ...(e.m ? { min: 0, max: e.m } : {}), ...(['ready', 'interrupt', 'gyTake', 'raise'].includes(e.e) ? { ai: aiV(s, pid, e) } : {}) })) : undefined;
                const who = l.e.find(isTgt), modes = who && { modes: (s, pid) => plOpts(s, pid, l.e), modePrompt: `${d.name}: ${askP(who)}` };
                const go = (s, pid, uid, it) => { let n = 0; l.e.forEach(e => run1(s, e, { ...base(pid, uid), tp: it.mode }, needs(e) ? (e.m ? T(it, n++) : T(it, n++)[0]) : undefined)); };
                const flip = l.t === 'flip', lab = l.t !== 'power' && !flip ? '' : nm(l.e.map(e => main(sentence(e, d.type, 'power', LANG === 'de', true)) + '.').join(' ')).replace(/\*/g, '');
                if (l.t === 'power' || flip) { (f.powers = f.powers || []).push({ key: flip ? 'flip' : 'cb' + i, label: flip ? tr('Umdrehen') + (lab ? ': ' + lab : '') : lab, ...(flip ? { flip: true } : {}), ...(l.act ? { act: true } : {}), ...(l.cost ? { cost: l.cost } : {}), ...(l.w ? WHEN[l.w][2] : {}), ...(l.x ? XC[l.x].pw(id, i, l.xn) : {}), ...(l.e.some(e => e.tg === 'attached') ? { canUse: (s, pid, src) => !src.attachedTo ? tr('An nichts angelegt') : l.x && XC[l.x].pw(id, i, l.xn).canUse ? XC[l.x].pw(id, i, l.xn).canUse(s, pid, src) : true } : {}), ...(l.sac ? { selfCost: (s, it, src) => { selfDestroyCost(s, it, src); const x = l.x && XC[l.x].pw(id, i, l.xn).selfCost; if (x) x(s, it, src); } } : {}), ...(slots ? { slots } : {}), ...(modes || {}), ...(l.e.every(e => ['mill', 'discard'].includes(e.e) && plOf(e) === 'you') ? { aiSkip: () => true } : l.e.every(e => ['atk', 'assault'].includes(e.e) && e.tg === 'self' && e.n > 0) ? { aiSkip: (s, pid, c) => s.activePlayer !== pid || c.exhausted } : {}), resolve: (s, it) => go(s, it.pl, it.src, it) });   // die CPU leert sich nicht selbst Deck oder Hand
                    if (isHero && !flip) { const pw = f.powers[f.powers.length - 1], old = pw.canUse; pw.canUse = (s, pid, src) => !sideOk(l, src) ? (l.b ? tr('Erst nach dem Umdrehen des Helden') : tr('Held wurde bereits umgedreht')) : old ? old(s, pid, src) : true; } }
                else { const o = f._play = f._play || { slots: [], go: [] }, off = o.n || 0; o.n = off + tl.length; if (slots) o.slots.push(slots); if (modes) Object.assign(f, modes); o.go.push((s, it) => { let n = off; l.e.forEach(e => { const t = needs(e) ? (e.m ? T(it, n++) : T(it, n++)[0]) : null; if (e.e === 'attach') { it.attachTo = t; const c = e.ex && t && findCharacter(s, t); if (c) exhaust(s, c); if (e.n && t) heroDmg(s, it.pl, t, e.n, e.dt); } else run(s, e, { ...base(it.pl, it.card && it.card.uid), tp: it.mode }, t); }); }); }
                if ((l.t === 'power' || flip) && l.x && XC[l.x].pay) f.k['X' + i] = (s, a, u) => { const c = findCharacter(s, u); if (c) XC[l.x].pay(s, c); q(s, { op: 'call', k: 'E:finishPrep', a: {} }); };
                return;
            }
            const steps = (s, a) => l.e.forEach((e, j) => q(s, { op: 'call', k: `${id}:E${i}_${j}`, a })), who = l.e.find(isTgt);
            const may = l.may && ((s, a) => { const e = l.e[0]; if (!canDo(s, e, a)) return; if (needs(e)) mayPick(s, a.pid, `${d.name}: ${ask1(e)}`, d.name, cands(s, a.pid, e), `${id}:N${i}`, a, aiV(s, a.pid, e)); else yesNo(s, a.pid, `${d.name}: ${nm(main(sentence(e, d.type, l.t, LANG === 'de', false))).replace(/\*/g, '')}?`, d.name, `${id}:N${i}`, a, aiYes(s, l, a)); });
            if (may) f.k['N' + i] = (s, a, v) => { if (!v) return; run1(s, l.e[0], a, needs(l.e[0]) ? v : undefined); l.e.slice(1).forEach((e, j) => q(s, { op: 'call', k: `${id}:E${i}_${j + 1}`, a })); };
            const go2 = may || steps, no = may && isTgt(l.e[0]);
            f.k['L' + i] = who ? (s, a) => ask(s, { pid: a.pid, prompt: `${d.name}: ${askP(who)}`, src: d.name, opts: [...plOpts(s, a.pid, l.e), ...(no ? [{ label: tr('Nein'), v: 0, ai: 0 }] : [])], k: `${id}:P${i}`, a, ...(no ? { auto: false } : {}) }) : go2;
            if (who) f.k['P' + i] = (s, a, v) => { if (no) { if (v) steps(s, { ...a, tp: v }); } else go2(s, { ...a, tp: v }); };
            l.e.forEach((e, j) => {
                f.k[`E${i}_${j}`] = (s, a) => { if (!needs(e)) { run1(s, e, a); return; } mustPick(s, a.pid, `${d.name}: ${ask1(e)}`, d.name, cands(s, a.pid, e), `${id}:D${i}_${j}`, a, aiV(s, a.pid, e)); };
                f.k[`D${i}_${j}`] = (s, a, u) => { if (u) run(s, e, a, u); };
            });
            if (l.t === 'reward') {
                const w = l.w && QW[l.w][2], X = l.x && QX[l.x], pay = s => q(s, { op: 'call', k: 'E:questPay', a: {} });
                if (w || X && (X.ok || X.c)) f.questCond = (s, pid) => { const a = w ? w(s, pid) : true; if (a !== true) return a; const b = !X ? true : X.ok ? X.ok(s, pid) : !X.c || X.c(s, pid).length > 0 || (l.x === 'disc' ? tr('Keine Handkarte') : tr('Kein passender Verbündeter')); return b === true ? null : b; };
                if (X) f.questExtra = (s, pid) => { if (X.do) { X.do(s, pid, l.xn); pay(s); return; } ask(s, { pid, prompt: `${d.name}: ${X.ask()}`, src: d.name, opts: X.c(s, pid).map(c => ({ label: c.name, v: c.uid, ...(l.x === 'disc' ? { card: c.id } : {}), ai: X.v(s, pid, c) })), k: `${id}:QX`, a: {} }); };
                if (X && X.pay) f.k.QX = (s, a, u) => { const c = findCharacter(s, u); if (c) X.pay(s, c); pay(s); };
                f.reward = (s, pid, r) => f.k['L' + i](s, base(pid, r.card.uid)); return;
            }
            const fire = l.e.length === 1 && l.e[0].e === 'heroLR' ? (s, uid, pid) => run1(s, l.e[0], base(pid, uid)) : (s, uid, pid, more = {}) => trig(s, { id, k: 'L' + i, a: { ...base(pid, uid), ...more } });
            if (l.t === 'enter') { const old = f.enter; f.enter = (s, c, pid, it) => { if (old) old(s, c, pid, it); fire(s, c.uid, pid); }; }
            else if (l.t === 'leaves') { const old = f.leave; f.leave = (s, snap, dest, info) => { if (old) old(s, snap, dest, info); const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, id, [{ op: 'trig', id, k: 'L' + i, a: base(pid, snap.uid) }]); }; }
            else if (l.t === 'died') { const old = f.leave; f.leave = (s, snap, dest, info) => { if (old) old(s, snap, dest, info); if (info && info.destroyed) pushTrig(s, snap.wasCtrl, id, [{ op: 'trig', id, k: 'L' + i, a: base(snap.wasCtrl, snap.uid) }]); }; }
            else { const [ev, ok] = Tr[l.t].ev, old = on[ev]; on[ev] = (s, c, x, pid) => { if (old) old(s, c, x, pid); if (sideOk(l, c) && ok(s, c, x, pid, l)) fire(s, c.uid, pid, EACH.includes(l.t) ? { tp: x.pid } : {}); }; }
        });
        if (Object.keys(on).length) f.on = on; if (Object.keys(aura).length) f.aura = aura;
        if (f._play) { const o = f._play; delete f._play; if (o.slots.length || o.pick) f.slots = (s, pid, c, ctx) => [...o.slots.flatMap(g => g(s, pid)), ...(o.pick ? o.pick(s, pid, (ctx || {}).mode) : [])]; f.resolve = (s, it) => o.go.forEach(g => g(s, it)); }
        return f;
    }
    // Kartendaten wie bei den Originalkarten (cards.js A/Ab/Wp …)
    function card(d, id) {
        const T0 = d.type, one = d.factions.length === 1 ? d.factions[0] : null, c = { id, cu: id, own: true, name: d.name, type: T0, cost: d.cost, text: text(d), rarity: d.look.rarity, instant: !!d.instant, talentCard: false, limitTags: {}, allowedFactions: d.factions.length ? d.factions : null, allowedClasses: d.classes.length ? d.classes : null };
        if (T0 === 'Ally') { Object.assign(c, { atk: d.atk, hp: d.hp, atkType: d.atkType, faction: one || 'Neutral', race: d.types || null, allyClass: d.cls || null, allyTypes: [...d.types.split(' '), d.cls].filter(Boolean) }, d.kw); c.typeLine = `${d.instant ? 'Instant ' : ''}Ally—${[d.types, d.cls].filter(Boolean).join(' ')}, ${d.atk} [${d.atkType}] / ${d.hp} Health`; }
        else if (T0 === 'Hero') {
            Object.assign(c, { cost: 0, hp: d.hp, atk: 0, class: d.cls, faction: one || 'Neutral', talent: d.talent || null, race: d.types || null }, d.factions.length > 1 ? { factionChoice: true } : {}, d.cls2 ? { classes: [d.cls, d.cls2] } : {}, d.kind === 'm' ? { monster: true } : d.kind === 's' ? { scourge: true } : {}); c.allowedFactions = null;
            c.typeLine = `${{ m: 'Monster ', s: 'Scourge ' }[d.kind] || ''}Hero—${[d.types, d.cls, d.cls2].filter(Boolean).join(' ')}${d.talent ? ` (${d.talent})` : ''}, ${d.prof.length ? d.prof.join('/') + ', ' : ''}${d.hp} Health`;
        }
        else if (T0 === 'Quest') { c.questCost = d.lines.find(l => l.t === 'reward').cost; c.faction = one || 'Neutral'; c.typeLine = 'Quest'; }
        else if (T0 === 'Location') { c.faction = one || 'Neutral'; if (d.cap) c.capacity = d.cap; const lt = /^(City|Battleground|Arena|Objective|Raid|Faire)$/.exec(d.types); if (lt) c.locType = lt[1]; c.typeLine = 'Location' + (d.types ? '—' + d.types : '') + (d.cap ? ` (${d.cap})` : ''); }
        else if (T0 === 'Ability') { c.school = null; c.subtypes = []; if (d.lines.some(l => ONGOING(l.t))) c.ongoing = true; if (d.lines.some(l => l.t === 'attach')) c.attach = c.ongoing = true; c.typeLine = `${d.instant ? 'Instant ' : ''}Ability`; }
        else { if (d.slot) { c.slot = d.slot; c.limitTags = { [d.slot]: 1 }; c.slotMax = 1; }
            if (T0 === 'Weapon') { Object.assign(c, { atk: d.atk, strike: d.strike, wsub: d.types || 'Sword', dmgType: d.atkType }); if (d.twoHanded) c.twoHanded = true; c.typeLine = `Equipment—${d.twoHanded ? '2H' : '1H'} Weapon—${c.wsub}, ${d.slot} (1), ${d.atk} [${d.atkType}], ${d.strike} Strike`; }
            else if (T0 === 'Armor') { Object.assign(c, { def: d.def, asub: d.types || 'Cloth' }); c.typeLine = `Equipment—Armor—${c.asub}, ${d.slot} (1), ${d.def} DEF`; } else c.typeLine = 'Equipment—Item' + (d.slot ? `, ${d.slot} (1)` : ''); }
        const rq = d.lines.find(l => l.t === 'req'); if (rq) { const q = rq.e[0].rq; c[q[0] === 't' ? 'talentReq' : q[0] === 'r' ? 'raceReq' : 'reputation'] = REQ[q]; }
        const b = d.re && CARDS[d.re]; if (b) { c.reOf = d.re;
            if (d.idt) { for (const k of [...IDENT, ...(IDENT_X[T0] || [])]) { if (b[k] === undefined) delete c[k]; else c[k] = b[k] && typeof b[k] === 'object' ? JSON.parse(JSON.stringify(b[k])) : b[k]; }
                if (b.faction && T0 === 'Ally') c.faction = one || (d.factions.length ? b.faction : 'Neutral');
                c.typeLine = (b.typeLine || c.typeLine).replace(/^(Instant )?/, d.instant ? 'Instant ' : '').replace(/(, )\d+( (?:ATK|\[))/, `$1${d.atk}$2`).replace(/\d+ Health/, d.hp + ' Health').replace(/\d+ Strike/, d.strike + ' Strike').replace(/\d+( (?:\[)?DEF)/, d.def + '$1'); } }
        return c;
    }
    return { onOk, MAIN, QW, QX, PROFS, short, fill, head, costText, payText, heroize, ART, artFx, DMG, CLASSES, CLS_DE, KW2, RACE, SPEC, REQ, XC, WHEN, AT, RQ, tab, TRIG, mayOk, mayText, sentence, inv, main, hostOf, TG, WHO, PL, plOf, pls, isTgt, cleanLines, KW, TOK, E, A, T: Tr, SEARCH, MAX_LINES, MAX_EFF, clean, cleanLine, cleanEff, effOk, text, lineText, fx, card };
})();
