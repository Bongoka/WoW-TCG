// ============================================================================
// DUNGEON: Wailing Caverns (Custom-Dungeon, DOM-frei, läuft auch in Node/Simulation) – lädt nach dungeon.js
// Allgemeiner Dungeon-Ablauf (Level Up, MARKED, Flip, Angriffe, Hand → Deck, Abwerfen → Millen, Boss-Allies) steht in dungeon.js.
// Quelle: Custom-Dungeon-Deck (Regeln + Deckliste "Rules and Decklist.txt", Kartenbilder) – Zusammenfassung in docs/wow_dungeon_rules.txt.
// Karten: Set 53 "wailing caverns dungeon", IDs 17800 + Kartennummer (1–40), Tokens 41–46 (eigene Nummern, auf den Karten "TOKEN").
// Zusätzliche Regeln dieses Dungeons:
//  - Raider dürfen nicht mit Dungeon-Deck und -Friedhof interagieren (RAIDS.wc.lockGy → GY_LOCK in raid.js)
//  - Dungeon-Charaktere mit 0 ATK greifen nicht an, solange sie kein Assault haben (CANT_ATTACK unten)
//  - Kosten: Allies 4, Boss-Allies 8, Tokens bis 3/3 kosten 0, größere Tokens 4 (Kartendaten); Flips kosten nichts
//  - Schwierigkeit Story / Normal / Heroic / Mythic / Mythic+ (RAIDS.wc.modes); Mythic+: im ersten Zug ein zufälliger Boss statt Flip
// "While X happens" auf den Karten bedeutet hier "When X happens" (ausgelöster Effekt), wie im Rest des Kartentexts.
// ============================================================================
const WC = { SET: 53, BASE: 17800 };
const wcId = n => WC.BASE + n;
const isWC = s => isDungeon(s) && s.raid.id === 'wc';
const WC_SERPENT = wcId(41), WC_RUNNER = wcId(42), WC_RAPTOR = wcId(43), WC_ANACONDA = wcId(44), WC_FORM = wcId(45), WC_SHIELD = wcId(46);
const WC_NARALEX = wcId(16), WC_MUYOH = wcId(15), WC_MAGGLISH = wcId(9), WC_PYTHAS = wcId(11), WC_COBRAHN = wcId(8);
const wcRaiderPls = s => turnOrder(s).filter(i => dgRaiders(s).includes(i)).map(i => getPlayer(s, i));
const wcRace = (c, r) => !!c && String((CARDS[c.id] || c).race || '').split(/\s+/).includes(r);
const wcDgAlly = (s, name) => dgAllies(s).some(a => a.name === name);                     // "If there is Dungeon ally named … in play"

// ---------------------------------------------------------------- Kartendaten (Werte und Texte nach den Kartenbildern)
(function () {
    const R = { set: WC.SET, rarity: 'Common', raidOnly: true, noTest: true, dungeonCard: true };
    const hero = (num, name, race, level, flip, levelUp, assault, text) => {
        H(wcId(num), name, 50, null, 'Neutral', null, text);
        Object.assign(CARDS[wcId(num)], { set: WC.SET, num, rarity: 'Rare', raidOnly: true, noTest: true, dungeonCard: true, atk: 0, atkType: 'Melee', race, heroTypes: [race],
            dgLevel: level, dgFlip: flip, dgLevelUp: levelUp, assault, dgKw: [], typeLine: `Dungeon Hero—${race}` });
    };
    hero(1, 'Lord Serpentis — Level 1', 'Night Elf Fanglord', 1, 1, 10, 3, 'Level Up: 10 (At the start of the Dungeon turn, before flipping any cards, Level Up Lord Serpentis if any Raiding hero has 10 or more damage.) <p> Flip 1 <p> Assault 3');
    hero(2, 'Lord Serpentis — Level 2', 'Night Elf Fanglord', 2, 2, 20, 5, 'Level Up: 20 <p> Flip 2, Assault 5 <p> When a Dungeon ability enters play, Lord Serpentis heals 3 damage from himself.');
    hero(3, 'Lord Serpentis — Level 3', 'Night Elf Fanglord', 3, 2, 'dead', 8, 'Level Up: Dead (At the start of the Dungeon turn, before flipping any cards, Level Up Lord Serpentis if any Raiding hero has been destroyed.) <p> Flip 2, Assault 8 <p> When a Dungeon ally enters play, put four 1 ATK / 1 Health Beast Dungeon Ally Tokens with Ferocity named "Serpent" into play.');
    hero(4, 'Mutanus the Devourer', 'Huge Murloc', 4, 3, null, 10, 'Flip 3, Assault 10 <p> When a Murloc Dungeon ally enters play, Mutanus deals 2 nature damage to the MARKED hero. <p> Murloc Dungeon allies have +1 / +1.');
    const al = (num, name, cost, atk, atkType, hp, race, text, x = {}) => A(wcId(num), name, cost, atk, atkType, hp, 'Neutral', race, '', text,
        { ...R, num, allyTypes: race.split(' '), typeLine: `Dungeon Ally—${race}`, ...x });
    const B = { dgBoss: true };                                                           // Boss: "The Dungeon hero can't be attacked."
    al(5, 'Lady Anacondra', 8, 1, 'Nature', 8, 'Night Elf Fanglord', 'Boss <p> Long-Range <p> Patron of the Fangs: When this Dungeon ally enters play, flip one Dungeon card; if it\'s a Dungeon ability, it doesn\'t resolve and is shuffled into Dungeon deck. If flipped card is Beast ally, flip one more Dungeon card. (Repeat until flipped card isn\'t Beast ally.)', { ...B, longRange: true });
    al(6, 'Kresh', 8, 0, 'Melee', 18, 'Beast', 'Boss <p> Assault 1 <p> Deathrattle: Put one Dungeon Equipment Token with 10 Armor named "Worn Turtle Shell Shield" into play under random Raiding player control.', { ...B, assault: 1 });
    al(7, 'Deviate Faerie Dragon', 4, 2, 'Nature', 3, 'Faerie Dragonkin', 'When this Dungeon ally enters play, reveal cards from the top of the Dungeon deck until you reveal an ally with Boss. Put that ally into play and put the rest of the bottom of the Dungeon deck in a random order.');
    al(8, 'Lord Cobrahn', 8, 3, 'Nature', 12, 'Night Elf Fanglord', 'Boss <p> Serpent Form: If Lord Cobrahn has 6 or more damage on him, put one 3 ATK / 12 Health Dungeon Ally Token into play with Ferocity and Boss named "Cobrahn\'s Serpent Form". Then put that much damage on it that Lord Cobrahn has on himself and destroy Lord Cobrahn.', B);
    al(9, 'Mad Magglish', 4, 3, 'Melee', 2, 'Goblin Fraud', 'Ferocity, Stealth <p> At the end of the Dungeon turn, remove Mad Magglish from the game.', { ferocity: true, stealth: true });
    al(10, 'Skum', 8, 2, 'Nature', 10, 'Beast', 'Boss <p> Favorite Pet: When this Dungeon ally enters play, search Dungeon deck for the Dungeon Ally named "Lord Pythas" and put it into play. <p> Chained Bolt: At the end of the Dungeon turn, deal 2 nature damage to NON-MARKED heroes.', B);
    al(11, 'Lord Pythas', 8, 2, 'Melee', 8, 'Night Elf Fanglord', 'Boss <p> Ferocity <p> Personal Guard: If the Dungeon hero has 10 or more damage on himself, this Dungeon ally gains Assault 6 and Smash.', { ...B, ferocity: true });
    al(12, 'Trigore the Lasher', 4, 9, 'Melee', 9, 'Beast', 'Conspicuous (Any opposing hero or ally may protect against this ally.)', { conspicuous: true });
    al(13, 'Verdan the Everliving', 8, 6, 'Nature', 12, 'Moss Elemental', 'Boss <p> Smash <p> Grasping Vines: While this Dungeon ally deals damage to a Raiding hero, exhaust all Raiding allies in his party. They can\'t ready during his next ready step.', { ...B, smash: true });
    al(14, 'Ebru', 4, 2, 'Nature', 6, 'Night Elf Druid Discipline', 'Mend 3 <p> When this Dungeon ally enters play, the MARKED hero\'s controller gains control of it. Flip another Dungeon card.', { mend: 3 });
    al(15, 'Muyoh', 4, 0, 'Nature', 8, 'Tauren Druid Discipline', 'Mend 5 <p> When this Dungeon ally enters play, the MARKED hero\'s controller gains control of it. Flip another Dungeon card. <p> While this Dungeon ally is in play, Naralex has Immune. <p> Starting from the start of the next Dungeon turn this Dungeon ally is always MARKED instead of all other characters.', { mend: 5 });
    al(16, 'Naralex', 4, 0, 'Nature', 18, 'Night Elf Archdruid', 'Dormant (This Dungeon ally can\'t attack, can\'t lose powers and can be destroyed only by taking fatal damage.) <p> When this Dungeon ally enters play, the MARKED hero\'s controller gains control of it, then starting from the start of the next Dungeon turn it is always MARKED instead of the Raiding players. <p> When this Dungeon ally is destroyed, destroy the Raiding hero of it\'s controller.', { cantAttack: true, dormant: true });
    al(17, 'Bog Beast', 4, 6, 'Nature', 6, 'Moss Elemental', 'Conspicuous (Any opposing hero or ally may protect against this ally.)', { conspicuous: true });
    al(18, 'Cavering Murloc', 4, 2, 'Frost', 1, 'Murloc', 'When this Dungeon ally enters play, put two 2 ATK / 1 Health Murloc Dungeon Ally Tokens named "Murloc Cavernrunner" into play.');
    al(19, 'Crawling Ooze', 4, 0, 'Nature', 4, 'Ooze', 'Assault 1 <p> While this Dungeon ally deals damage to the Raiding hero, destroy random equipment he controls.', { assault: 1 });
    al(20, 'Crocolisk', 4, 3, 'Melee', 4, 'Beast', 'Stealth (Opposing characters can\'t protect against it.)', { stealth: true });
    al(22, 'Devourer Acolyte', 4, 0, 'Frost', 4, 'Murloc', 'This Dungeon ally can\'t attack. <p> While a Dungeon ally is destroyed, put 2 ATK / 1 Health Murloc Dungeon Ally Token named "Murloc Cavernrunner" into play. <p> Murloc Dungeon allies have +2 Health.', { cantAttack: true });
    al(23, 'Druid of Fangs', 4, 3, 'Nature', 3, 'Night Elf Druid', 'When this Dungeon ally enters play, put two 1 ATK / 1 Health Beast Dungeon Ally Token with Ferocity named "Serpent" into play. <p> At the start of the Dungeon turn, heal 1 damage from Dungeon hero for each Dungeon Ally named "Serpent" in play.');
    al(27, 'Lasher', 4, 3, 'Nature', 1, 'Beast', 'Ferocity, Long-Range', { ferocity: true, longRange: true });
    al(33, 'Snake', 4, 3, 'Nature', 1, 'Beast', 'Ferocity <p> While this Dungeon ally deals damage to the Raiding ally, destroy that ally.', { ferocity: true });
    al(40, 'Turtle', 4, 0, 'Melee', 6, 'Beast', 'Assault 1 (This ally has +1 ATK while attacking.)', { assault: 1 });
    // Dungeon-Fähigkeiten
    const ab = (num, name, text, x = {}) => Ab(wcId(num), name, 0, null, null, text, { ...R, num, typeLine: 'Dungeon Ability', ...x });
    ab(21, 'Deviate Hides', 'Dungeon allies have Stealth this turn. <p> If Dungeon allies would deal damage while attacking this turn, they deal +2 damage instead.');
    ab(24, 'Druid\'s Slumber', 'Exhaust the MARKED hero, it can\'t ready during his next ready step. <p> While the Raiding player which hero was exhausted this way plays a card, Dungeon hero deals 3 nature damage to that hero. (Only until that hero readies.)');
    ab(25, 'Embrace the Wild', 'Put three 3 ATK / 2 Health Beast Dungeon Ally Tokens named "Raptor" into play. <p> Level 3+: Put five of them into play instead.');
    ab(26, 'Healing Touch', 'Dungeon hero heals 8 damage from itself. If there is Dungeon ally named "Druid of Fangs" in play, heal 3 damage from all allies controlled by the Dungeon as well.');
    ab(28, 'Lightning Bolt', 'Dungeon hero deals 5 nature damage to each Raiding hero. <p> Level 3+: Then, Dungeon hero heals damage from himself equal to the damage dealt this way.');
    ab(29, 'Naralex\'s Nightmare', 'Exhaust all opponent allies, they can\'t ready during their next ready step. <p> Level 3+: Allies exhausted this way stays exhausted until their controllers pay 2 resources for each of them instead. (They can pay for them individually.)');
    ab(30, 'Preemptive Methods', 'Put 10 damage, divided as Raiding players choose to any number of Raiding characters and 5 extra damage for each moss elemental in play.');
    ab(31, 'Shell Shield', 'Prevent all damage that would be dealt to the Dungeon hero until the next Dungeon turn. If there is Dungeon ally named "Turtle" or "Kresh" in play prevent all damage that would be dealt to any character controlled by the Dungeon until it\'s next turn instead.');
    ab(32, 'Sleep', 'Exhaust all Raiding allies in the MARKED hero party, they can\'t ready during his next ready step.');
    ab(34, 'SNAKESSSS!', 'Put two 1 ATK / 1 Health Beast Dungeon Ally Token with Ferocity named "Serpent" into play. If Dungeon ally named "Lady Anacondra" is in play, put two 3 ATK / 3 Health Beast Dungeon Ally Token named "Marsh Anaconda" into play instead.');
    ab(35, 'STRIKE!', 'Dungeon hero deals 5 melee damage to the MARKED hero. <p> Level 3+: Dungeon hero deals 10 melee damage to a random Raiding hero instead.');
    ab(36, 'Terrify', 'The MARKED player puts random ally he controls into his hand. <p> Level 3+: The MARKED player puts all allies he controls into his hand.');
    ab(37, 'Thorns Aura', 'Attach this ability to the MARKED hero. <p> Ongoing: At the start of Dungeon turn, attached hero deals 2 nature damage to other Raiding heroes and 1 nature damage to all allies in his party.', { ongoing: true, attach: true, typeLine: 'Dungeon Ability—Attachment' });
    ab(38, 'Thunderclap', 'Dungeon hero deals 5 nature damage to all MARKED allies. Allies dealt damage this way are exhausted and can\'t ready during their next ready step. <p> If there is Dungeon ally named "Lord Pythas" in play, damage and other effects from this ability are done to all opposing allies instead.');
    ab(39, 'Trouble at the Docks', 'The MARKED player chooses one card in play he controls, Dungeon takes control of it. <p> If there is Dungeon ally named "Mad Magglish" in play, take control of all cards in play controlled by the MARKED player. While Mad Magglish leaves play, remove all cards that were taked control this way from the game.');
    // Tokens (auf den Karten ohne Nummer: "WAILING CAVERNS TOKEN")
    const tok = (num, name, cost, atk, atkType, hp, race, text, x = {}) => { CARDS[wcId(num)] = { id: wcId(num), name, type: 'Ally', cost, atk, hp, atkType, faction: 'Neutral', race, allyTypes: race.split(' '),
        text, isToken: true, raidOnly: true, dungeonCard: true, set: WC.SET, num, typeLine: `Dungeon Ally Token—${race}`, ...x }; };
    tok(41, 'Serpent', 0, 1, 'Melee', 1, 'Beast', 'Ferocity', { ferocity: true });
    tok(42, 'Murloc Cavernrunner', 0, 2, 'Frost', 1, 'Murloc', '');
    tok(43, 'Raptor', 0, 3, 'Melee', 2, 'Beast', '');
    tok(44, 'Marsh Anaconda', 0, 3, 'Nature', 3, 'Beast', 'While this Dungeon ally deals damage to the Raiding ally, destroy that ally.');
    tok(45, 'Cobrahn\'s Serpent Form', 4, 3, 'Nature', 12, 'Serpent Form', 'Ferocity, Boss <p> Toxin: While this Dungeon ally deals damage to the Raiding hero, put one Venom counter on him. At the start of the Dungeon turn deal 1 nature damage to all Raiding heroes with Venom counter on them for each Venom counter in play.', { ferocity: true, dgBoss: true, allyTypes: ['Serpent'] });
    Ar(WC_SHIELD, 'Worn Turtle Shell Shield', 0, 10, null, null, '', '', { set: WC.SET, num: 46, isToken: true, raidOnly: true, dungeonCard: true, allowedClasses: null, slotMax: 99, typeLine: 'Dungeon Equipment Token—Armor' });
    // Nicht aufzählbar (wie die Raid-Karten: nicht im Deck-Builder, in Boostern, in den Kartentests #89/#90)
    for (let n = 1; n <= 46; n++) { const id = wcId(n), v = CARDS[id]; if (!v) continue; delete CARDS[id]; Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); }
})();
// Dungeon-Deck: 60 Karten (Deckliste "Rules and Decklist.txt")
const WC_COUNTS = { 17: 2, 18: 4, 19: 2, 20: 4, 22: 3, 23: 3, 25: 2, 26: 2, 27: 3, 28: 2, 31: 2, 33: 4, 34: 2, 35: 2, 40: 2 };
const WC_DECK = [];
for (let n = 5; n <= 40; n++) for (let i = 0; i < (WC_COUNTS[n] || 1); i++) WC_DECK.push(wcId(n));

// ---------------------------------------------------------------- Dungeon-Eintrag
RAIDS.wc = {
    ...RAIDS.deadmines,
    id: 'wc', name: 'Wailing Caverns', bossName: 'Lord Serpentis', order: 1, bg: 'Heroes of Azeroth.webp', lockGy: true,
    intro: 'Dungeon: Es gibt keinen Boss-Spieler – die Höhlen des Wehklagens spielen sich selbst. Jeden Dungeon-Zug wird ein Held zufällig MARKIERT, der Dungeon deckt Karten auf und führt sie aus, dann greifen Lord Serpentis (später Mutanus der Verschlinger) und seine Allies den markierten Helden an. Boss-Allies schützen den Dungeon-Helden vor Angriffen. Dungeon-Deck und -Friedhof sind für die Raider tabu.',
    bossHero: st => wcId(Math.min(4, st || 1)),
    get mainDeck() { return WC_DECK; },
    // Schwierigkeit (Regeln des Custom-Dungeons); gleiche Schlüssel wie DG_MODES, damit die gewählte Stufe zwischen Dungeons erhalten bleibt
    modes: {
        novice: { label: 'Story', level: 1, dungeonFirst: false, hint: 'Level 1 · Raider beginnen' },
        experienced: { label: 'Normal', level: 1, dungeonFirst: true, hint: 'Level 1 · Dungeon beginnt' },
        heroic: { label: 'Heroic', level: 2, dungeonFirst: true, hint: 'Level 2 · Dungeon beginnt' },
        legendary: { label: 'Mythic', level: 3, dungeonFirst: true, hint: 'Level 3 · Dungeon beginnt' },
        mythicplus: { label: 'Mythic+', level: 3, dungeonFirst: true, hint: 'Level 3 · Dungeon beginnt und spielt im ersten Zug einen zufälligen Boss statt zu flippen' },
    },
};

// ---------------------------------------------------------------- Werkzeuge
// "Flip another Dungeon card": in der Flip-Phase eine Karte mehr, sonst sofort eine
function wcFlipMore(s) {
    if (s.activePlayer === dgPid(s) && s.phase === 'dungeon') s.raid.flipLeft = (s.raid.flipLeft || 0) + 1;
    else q(s, { op: 'call', k: 'E:wcFlipOne', a: {} });
}
EK.wcFlipOne = (s) => { if (!isWC(s) || s.gameOver) return; const p = dgP(s); dgRefill(s); if (!p.deck.length) return;
    L(s, tr('Der Dungeon deckt eine weitere Karte auf.'), '', p.id); dgPlayFlipped(s, makeCardInst(p.deck.pop(), false, p.id), []); };
const wcTokens = (s, id, n, src) => { for (let i = 0; i < n; i++) makeToken(s, id, dgPid(s)); if (src) L(s, tr`${src}: ${n}× ${CARDS[id].name}`, '', dgPid(s)); };
// "can't ready during his next ready step"
const wcNoReady = c => addTM(c, { k: 'noReady' });
// MARKED-Charakter: der dauerhaft markierte Ally (Muyoh, Naralex), sonst der MARKED-Held
function wcMarkedAlly(s) { const u = s.raid.wcMarkedAlly; const c = u && findCharacter(s, u); return c && (locate(s, u) || {}).zone === 'party' ? c : null; }
function wcMarkedChar(s) { const a = wcMarkedAlly(s); if (a) return a; const m = dgMarkedP(s); return m ? m.hero : null; }
// Schaden einer Fähigkeit sammeln ("damage dealt this way", "Allies dealt damage this way"): Quelle merken, danach auswerten
function wcCollect(s, src) { s.raid.wcCol = { src, hits: [] }; }
onEvt('damaged', (s, d) => { if (isWC(s) && s.raid.wcCol && d.src === s.raid.wcCol.src && d.amt > 0) s.raid.wcCol.hits.push({ uid: d.tgt, amt: d.amt }); });
const wcTakeHits = s => { const c = s.raid.wcCol; s.raid.wcCol = null; return c ? c.hits : []; };
// Kontrolle übernehmen (Trouble at the Docks): Allies, Ausrüstung, Ongoing-Fähigkeiten
function wcSteal(s, c, toPid) {
    const l = locate(s, c.uid); if (!l || l.pid === toPid) return false;
    if (l.zone === 'party') { changeControl(s, c, toPid); return true; }
    if (l.zone === 'equip') { dgGiveEquip(s, c, toPid); return true; }
    if (l.zone === 'ongoing') { const p = getPlayer(s, l.pid), i = p.ongoing.indexOf(c); if (i < 0) return false; p.ongoing.splice(i, 1); getPlayer(s, toPid).ongoing.push(c); L(s, tr`🔀 ${c.name}`, '', toPid); return true; }
    return false;
}

// ---------------------------------------------------------------- Zusätzliche Regeln
// "Dungeon characters with 0 ATK doesn't attack at the end of Dungeon turn, until they have or would have Assault."
CANT_ATTACK.push((s, c) => isWC(s) && dgMine(s, c) && s.activePlayer === dgPid(s) && atkOf(s, c) <= 0);
// Mythic+: "plays random Boss from his deck, instead of flipping cards this turn" (erster Dungeon-Zug)
DG_FLIP_REPLACE.push((s, p) => {
    if (!isWC(s) || s.raid.mode !== 'mythicplus' || s.raid.wcMP) return false;
    s.raid.wcMP = true; s.raid.flipLeft = 0;
    const idx = p.deck.map((id, i) => (CARDS[id] || {}).dgBoss ? i : -1).filter(i => i >= 0);
    if (!idx.length) return false;
    const i = idx[Math.floor(Math.random() * idx.length)], id = p.deck.splice(i, 1)[0];
    L(s, tr`Mythic+: Der Dungeon spielt einen zufälligen Boss statt zu flippen – ${CARDS[id].name}.`, 'log-turn', p.id);
    dgPlayFlipped(s, makeCardInst(id, false, p.id), [{ op: 'turn', step: 'dgFlip' }]);
    return true;
});
// Muyoh / Naralex: "Starting from the start of the next Dungeon turn … is always MARKED" – ohne Würfel; bei beiden der zuletzt gekommene
DG_MARK.push(s => {
    s.raid.wcMarkedAlly = null;
    if (!isWC(s)) return false;
    const live = dgRaiders(s);
    const c = (s.raid.wcAlways || []).filter(e => e.turn < s.turn).map(e => findCharacter(s, e.uid))
        .filter(x => x && (locate(s, x.uid) || {}).zone === 'party' && live.includes(ctrlOf(s, x))).pop();
    if (!c) return false;
    const m = ctrlOf(s, c);
    s.raid.marked = m; s.raid.wcMarkedAlly = c.uid;
    L(s, tr`🎯 ${c.name} ist immer MARKED (Controller: ${getPlayer(s, m).hero.name}).`, 'log-turn', dgPid(s));
    fxEvent(s, { t: 'dgMarked', pid: m, uid: c.uid });
    dgMarkDone(s);
    return true;
});
// Angriffe richten sich gegen den dauerhaft markierten Ally
DG_TARGET.push((s, c, list) => { if (!isWC(s)) return null; const a = wcMarkedAlly(s); return a && list.includes(a) ? a : null; });

// ---------------------------------------------------------------- Dungeon-Helden
// Lord Serpentis Level 2: "When a Dungeon ability enters play" – wie bei Scarlet Monastery nach CR-Glossar "Ongoing": nur Ongoing-Fähigkeiten betreten das Spiel
onEvt('entersPlay', (s, d) => {
    if (!isWC(s) || d.pid !== dgPid(s) || dgHero(s).id !== wcId(2)) return;
    const c = findCharacter(s, d.uid); if (!c || c.type !== 'Ability' || !(CARDS[c.id] || {}).dungeonCard) return;
    pushTrig(s, dgPid(s), wcId(2), [{ op: 'call', k: 'E:wcHeal3', a: {} }], dgHero(s).uid);
});
EK.wcHeal3 = (s) => { const h = dgHero(s); heal(s, h.uid, h.uid, 3); };
onEvt('allyEnters', (s, d) => {
    if (!isWC(s) || d.pid !== dgPid(s)) return;
    const h = dgHero(s), c = findCharacter(s, d.uid); if (!c) return;
    // Lord Serpentis Level 3: vier Serpents je Dungeon-Ally – nur für Karten, nicht für Tokens (sonst lösten die Serpents sich endlos selbst aus)
    if (h.id === wcId(3) && !c.isToken) pushTrig(s, dgPid(s), wcId(3), [{ op: 'call', k: 'E:wcSerpents', a: { n: 4, src: h.name } }], h.uid);
    // Mutanus: "When a Murloc Dungeon ally enters play, Mutanus deals 2 nature damage to the MARKED hero."
    if (h.id === wcId(4) && wcRace(c, 'Murloc')) pushTrig(s, dgPid(s), wcId(4), [{ op: 'call', k: 'E:wcMutanus', a: {} }], h.uid);
});
EK.wcSerpents = (s, a) => wcTokens(s, WC_SERPENT, a.n, a.src);
EK.wcMutanus = (s) => { const t = wcMarkedChar(s); if (t) dgDmg(s, dgHero(s).uid, t.uid, 2, 'Nature'); };
// Mutanus: Murloc-Dungeon-Allies +1/+1; Devourer Acolyte: Murloc-Dungeon-Allies +2 Gesundheit (je Acolyte)
STAT_MODS.push((s, c, kind) => {
    if ((kind !== 'atk' && kind !== 'hp') || !c || !isWC(s) || !isAllyLike(c) || !wcRace(c, 'Murloc') || !dgMine(s, c)) return 0;
    let n = dgHero(s).id === wcId(4) ? 1 : 0;
    if (kind === 'hp') n += 2 * dgAllies(s).filter(a => a.id === wcId(22) && active(s, a)).length;
    return n;
});

// ---------------------------------------------------------------- Boss-Allies
// Lady Anacondra: Patron of the Fangs
FX[wcId(5)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:wcPatron', a: {} }) };
EK.wcPatron = (s) => {
    if (!isWC(s) || s.gameOver) return;
    const p = dgP(s); dgRefill(s); if (!p.deck.length) return;
    const id = p.deck.pop(), d = CARDS[id];
    if (d.type === 'Ability') { p.deck.push(id); p.deck = shuffleDeck(p.deck); L(s, tr`Patron of the Fangs: ${d.name} wird nicht aufgelöst und ins Dungeon-Deck gemischt.`, '', p.id); return; }
    const beast = d.type === 'Ally' && wcRace(d, 'Beast');
    L(s, beast ? tr`Patron of the Fangs: ${d.name} – Beast, eine weitere Karte` : tr`Patron of the Fangs: ${d.name}`, '', p.id);
    dgPlayFlipped(s, makeCardInst(id, false, p.id), beast ? [{ op: 'call', k: 'E:wcPatron', a: {} }] : []);
};
// Kresh: Deathrattle (CR Glossar "Death Rattle": wenn die Karte von irgendwoher auf einen Friedhof kommt)
FX[wcId(6)] = deathRattle((s, a) => { if (!isWC(s)) return; const r = dgRaiders(s); if (!r.length) return;
    const pid = r[Math.floor(Math.random() * r.length)]; makeToken(s, WC_SHIELD, pid); L(s, tr`Kresh: Worn Turtle Shell Shield geht an ${getPlayer(s, pid).hero.name}.`, '', pid); });
// Deviate Faerie Dragon: aufdecken bis zu einem Boss-Ally, der kommt ins Spiel; der Rest in zufälliger Reihenfolge unter das Deck
FX[wcId(7)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:wcFaerie', a: {} }) };
EK.wcFaerie = (s) => {
    if (!isWC(s)) return;
    const p = dgP(s), rest = []; let boss = null;
    while (p.deck.length) { const id = p.deck.pop(); if ((CARDS[id] || {}).type === 'Ally' && CARDS[id].dgBoss) { boss = id; break; } rest.push(id); }
    L(s, tr`Deviate Faerie Dragon deckt auf: ${[...rest, ...(boss ? [boss] : [])].map(id => CARDS[id].name).join(', ') || '–'}`, '', p.id); fxReveal(s, p.id, [...rest, ...(boss ? [boss] : [])], 'Deviate Faerie Dragon');
    p.deck.unshift(...shuffleDeck(rest));
    if (boss) putIntoPlay(s, makeCardInst(boss, false, p.id), p.id);
};
// Lord Cobrahn: Serpent Form
onEvt('damaged', (s, d) => {
    if (!isWC(s) || !d.amt) return;
    const t = findCharacter(s, d.tgt); if (!t || t.id !== WC_COBRAHN || (t.damage || 0) < 6 || t.wcForm || !active(s, t)) return;
    t.wcForm = true; pushTrig(s, ctrlOf(s, t), WC_COBRAHN, [{ op: 'call', k: 'E:wcForm', a: { uid: t.uid } }], t.uid);
});
EK.wcForm = (s, a) => {
    const c = findCharacter(s, a.uid); if (!c || (locate(s, a.uid) || {}).zone !== 'party' || (c.damage || 0) < 6) { if (c) delete c.wcForm; return; }
    const n = c.damage || 0;
    L(s, tr`Serpent Form: Lord Cobrahn verwandelt sich (${n} Schaden).`, '', dgPid(s));
    makeToken(s, WC_FORM, dgPid(s), { damage: n });
    destroy(s, c);
};
// Mad Magglish: am Ende des Dungeon-Zuges aus dem Spiel entfernen; Skum: Chained Bolt
onEvt('endOfTurn', (s, d) => {
    if (!isWC(s) || d.pid !== dgPid(s)) return;
    for (const p of allPl(s)) for (const c of p.allies) {
        if (c.id === WC_MAGGLISH && active(s, c)) pushTrig(s, p.id, WC_MAGGLISH, [{ op: 'call', k: 'E:wcMagglishOut', a: { uid: c.uid } }], c.uid);
        if (c.id === wcId(10) && active(s, c)) pushTrig(s, p.id, wcId(10), [{ op: 'call', k: 'E:wcChained', a: { uid: c.uid } }], c.uid);
    }
});
EK.wcMagglishOut = (s, a) => { const c = findCharacter(s, a.uid); if (c && (locate(s, a.uid) || {}).zone === 'party') { L(s, tr('Mad Magglish verschwindet aus dem Spiel.'), '', dgPid(s)); removeFromGame(s, c); } };
// "deal 2 nature damage to NON-MARKED heroes" – ist ein Ally dauerhaft MARKED, ist kein Held MARKED
EK.wcChained = (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const m = wcMarkedChar(s);
    wcRaiderPls(s).map(p => p.hero).filter(h => h !== m).forEach(h => dgDmg(s, c.uid, h.uid, 2, 'Nature')); };
// Skum: Favorite Pet – Lord Pythas aus dem Dungeon-Deck ins Spiel (danach mischen, CR 415.3b)
FX[wcId(10)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:wcPet', a: {} }) };
EK.wcPet = (s) => { const p = dgP(s), i = p.deck.lastIndexOf(WC_PYTHAS);
    if (i < 0) L(s, tr('Favorite Pet: Lord Pythas ist nicht im Dungeon-Deck.'), '', p.id);
    else { p.deck.splice(i, 1); L(s, tr('Favorite Pet: Lord Pythas kommt ins Spiel.'), '', p.id); putIntoPlay(s, makeCardInst(WC_PYTHAS, false, p.id), p.id); }
    p.deck = shuffleDeck(p.deck); };
// Lord Pythas: Personal Guard
const wcGuard = (s, c) => isWC(s) && !!c && c.id === WC_PYTHAS && active(s, c) && (dgHero(s).damage || 0) >= 10;
ASSAULT_EXTRA.push((s, c) => wcGuard(s, c) ? 6 : 0);
KW_GAIN.push((s, c, k) => k === 'smash' && wcGuard(s, c));
// Verdan (Grasping Vines), Crawling Ooze, Snake, Marsh Anaconda, Cobrahn's Serpent Form (Toxin): Schaden durch diesen Dungeon-Ally
onEvt('damaged', (s, d) => {
    if (!isWC(s) || !d.amt) return;
    const src = findCharacter(s, d.src), t = findCharacter(s, d.tgt); if (!src || !t || !dgRaiders(s).includes(ctrlOf(s, t))) return;
    const dp = ctrlOf(s, src); if (!dp || !active(s, src)) return;
    const hero = t.type === 'Hero';
    if (hero && src.id === wcId(13)) pushTrig(s, dp, src.id, [{ op: 'call', k: 'E:wcVines', a: { hero: t.uid } }], src.uid);
    if (hero && src.id === wcId(19)) pushTrig(s, dp, src.id, [{ op: 'call', k: 'E:wcOoze', a: { pid: ctrlOf(s, t) } }], src.uid);
    if (hero && src.id === WC_FORM) pushTrig(s, dp, src.id, [{ op: 'call', k: 'E:wcVenom', a: { hero: t.uid } }], src.uid);
    if (!hero && isAllyLike(t) && (src.id === wcId(33) || src.id === WC_ANACONDA)) pushTrig(s, dp, src.id, [{ op: 'call', k: 'E:wcPoison', a: { uid: t.uid } }], src.uid);
});
EK.wcVines = (s, a) => { const h = findCharacter(s, a.hero); if (!h) return; getPlayer(s, ctrlOf(s, h)).allies.forEach(x => { exhaust(s, x); wcNoReady(x); }); };
EK.wcOoze = (s, a) => { const p = getPlayer(s, a.pid); if (!p || p.out) return; const eq = [...p.hero.weapons, ...p.hero.armors]; if (!eq.length) return;
    const c = eq[Math.floor(Math.random() * eq.length)]; L(s, tr`Crawling Ooze: ${c.name} wird zerstört.`, '', a.pid); destroy(s, c); };
EK.wcPoison = (s, a) => { const c = findCharacter(s, a.uid); if (c && (locate(s, a.uid) || {}).zone === 'party') destroy(s, c); };
EK.wcVenom = (s, a) => { const h = findCharacter(s, a.hero); if (!h) return; h.counters = { ...(h.counters || {}), venom: ((h.counters || {}).venom || 0) + 1 }; L(s, tr`Toxin: ${h.name} erhält einen Venom-Counter.`, '', ctrlOf(s, h)); };

// ---------------------------------------------------------------- Allies
// Ebru, Muyoh, Naralex: gehen an den Controller des MARKED-Helden
const wcToMarked = (flip, always) => ({ enter: (s, c, pid) => q(s, { op: 'call', k: 'E:wcToMarked', a: { uid: c.uid, flip, always } }) });
EK.wcToMarked = (s, a) => {
    const c = findCharacter(s, a.uid), m = dgMarkedP(s);
    if (c && m && ctrlOf(s, c) !== m.id) changeControl(s, c, m.id);
    if (c && a.always) (s.raid.wcAlways || (s.raid.wcAlways = [])).push({ uid: c.uid, turn: s.turn });
    if (a.flip) wcFlipMore(s);
};
FX[wcId(14)] = wcToMarked(true, false);
FX[WC_MUYOH] = wcToMarked(true, true);
FX[WC_NARALEX] = wcToMarked(false, true);
// Muyoh: "While this Dungeon ally is in play, Naralex has Immune." – Immune steht nicht in den CR: allen Schaden an Naralex verhindern
DMG_PREVENT_ALL.push((s, t) => isWC(s) && !!t && t.id === WC_NARALEX && allPl(s).some(p => p.allies.some(a => a.id === WC_MUYOH && active(s, a))));
// Naralex Dormant: nur durch tödlichen Schaden zerstörbar (Zerstören durch Effekte bleibt ohne Wirkung)
LEAVE_BLOCK.push((s, c, dest, info) => {
    if (!isWC(s) || c.id !== WC_NARALEX || !info.destroyed || info.cause === 'damage') return false;
    L(s, tr('Naralex (Dormant) kann nur durch tödlichen Schaden zerstört werden.'), '', ctrlOf(s, c)); return true;
});
// Naralex: "When this Dungeon ally is destroyed, destroy the Raiding hero of it's controller."
onEvt('died', (s, d) => {
    if (!isWC(s) || d.snap.id !== WC_NARALEX || !dgRaiders(s).includes(d.snap.wasCtrl)) return;
    pushTrig(s, dgPid(s), WC_NARALEX, [{ op: 'call', k: 'E:wcNaralexDied', a: { pid: d.snap.wasCtrl } }]);
});
EK.wcNaralexDied = (s, a) => { const p = getPlayer(s, a.pid); if (!p || p.out || !livePids(s).includes(a.pid)) return; L(s, tr`Naralex ist gefallen – ${p.hero.name} wird zerstört.`, 'log-hit', a.pid); destroy(s, p.hero); };
// Cavering Murloc: zwei Murloc Cavernrunner
FX[wcId(18)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:wcRunners', a: { n: 2 } }) };
EK.wcRunners = (s, a) => wcTokens(s, WC_RUNNER, a.n, 'Cavering Murloc');
// Devourer Acolyte: "While a Dungeon ally is destroyed, put … Murloc Cavernrunner into play." (je Acolyte; der Acolyte sieht auch seinen eigenen Tod)
onEvt('died', (s, d) => {
    if (!isWC(s) || d.snap.wasCtrl !== dgPid(s) || !['Ally'].includes(d.snap.type)) return;
    const n = dgAllies(s).filter(a => a.id === wcId(22) && active(s, a)).length + (d.snap.id === wcId(22) ? 1 : 0);
    for (let i = 0; i < n; i++) pushTrig(s, dgPid(s), wcId(22), [{ op: 'call', k: 'E:wcRunners', a: { n: 1 } }]);
});
// Druid of Fangs: zwei Serpents; zu Beginn des Dungeon-Zuges je Serpent 1 heilen
FX[wcId(23)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:wcSerpents', a: { n: 2, src: 'Druid of Fangs' } }) };
// Zu Beginn des Dungeon-Zuges: Druid of Fangs, Thorns Aura, Toxin; Shell Shield endet ("until the next Dungeon turn")
onEvt('startOfTurn', (s, d) => {
    if (!isWC(s) || d.pid !== dgPid(s)) return;
    s.raid.wcShell = null;
    const dp = dgPid(s);
    dgAllies(s).filter(a => a.id === wcId(23) && active(s, a)).forEach(a => pushTrig(s, dp, a.id, [{ op: 'call', k: 'E:wcFangs', a: {} }], a.uid));
    for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === wcId(37) && o.attachedTo && active(s, o)) pushTrig(s, ctrlOf(s, o), o.id, [{ op: 'call', k: 'E:wcThorns', a: { hero: o.attachedTo } }], o.uid);
    for (const p of allPl(s)) for (const c of p.allies) if (c.id === WC_FORM && active(s, c)) pushTrig(s, p.id, c.id, [{ op: 'call', k: 'E:wcToxin', a: { uid: c.uid } }], c.uid);
});
EK.wcFangs = (s) => { const h = dgHero(s), n = dgAllies(s).filter(a => a.name === 'Serpent').length; if (n) heal(s, h.uid, h.uid, n); };
EK.wcThorns = (s, a) => { const h = findCharacter(s, a.hero); if (!h) return; const pid = ctrlOf(s, h); if (!livePids(s).includes(pid)) return;
    wcRaiderPls(s).filter(p => p.id !== pid).forEach(p => dgDmg(s, h.uid, p.hero.uid, 2, 'Nature'));
    getPlayer(s, pid).allies.slice().forEach(x => dgDmg(s, h.uid, x.uid, 1, 'Nature')); };
EK.wcToxin = (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
    const n = allPl(s).flatMap(p => [p.hero, ...p.allies]).reduce((k, x) => k + ((x.counters || {}).venom || 0), 0); if (!n) return;
    wcRaiderPls(s).filter(p => ((p.hero.counters || {}).venom || 0) > 0).forEach(p => dgDmg(s, c.uid, p.hero.uid, n, 'Nature')); };

// ---------------------------------------------------------------- Fähigkeiten
// Deviate Hides: Stealth in diesem Zug; "+2 damage" beim Angreifen (DMG_MODS, CR 716)
FX[wcId(21)] = { resolve: (s, it) => { dgAllyBuff(s, 0, 'stealth', 'Deviate Hides'); addPE(s, dgPid(s), { k: 'dmgMod', mod: 'wcHides' }); } };
DMG_MODS.wcHides = (s, m, src, t, o, amt, sp) => amt > 0 && src && isAllyLike(src) && sp === m.pid && s.battle && s.battle.att === src.uid ? amt + 2 : amt;
// Druid's Slumber
FX[wcId(24)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; const h = m.hero, was = !!h.exhausted;
    exhaust(s, h); wcNoReady(h);
    if (!was && h.exhausted) { (s.raid.wcSlumber || (s.raid.wcSlumber = [])).push({ pid: m.id, hero: h.uid }); L(s, tr`Druid's Slumber: ${h.name} schläft.`, '', m.id); } } };
onEvt('cardPlayed', (s, d) => {
    if (!isWC(s) || !s.raid.wcSlumber) return;
    for (const e of s.raid.wcSlumber) if (e.pid === d.pid) pushTrig(s, dgPid(s), wcId(24), [{ op: 'call', k: 'E:wcSlumberHit', a: { hero: e.hero } }]);
});
EK.wcSlumberHit = (s, a) => { const h = findCharacter(s, a.hero); if (h && livePids(s).includes(ctrlOf(s, h))) dgDmg(s, dgHero(s).uid, h.uid, 3, 'Nature'); };
onEvt('readied', (s, d) => { if (isWC(s) && s.raid.wcSlumber) s.raid.wcSlumber = s.raid.wcSlumber.filter(e => e.hero !== d.uid); });
// Embrace the Wild
FX[wcId(25)] = { resolve: (s, it) => wcTokens(s, WC_RAPTOR, dgLevel(s) >= 3 ? 5 : 3, 'Embrace the Wild') };
// Healing Touch
FX[wcId(26)] = { resolve: (s, it) => { const h = dgHero(s); heal(s, h.uid, h.uid, 8); if (wcDgAlly(s, 'Druid of Fangs')) dgAllies(s).forEach(a => heal(s, h.uid, a.uid, 3)); } };
// Lightning Bolt
FX[wcId(28)] = { resolve: (s, it) => { const h = dgHero(s);
    if (dgLevel(s) >= 3) wcCollect(s, h.uid);
    wcRaiderPls(s).forEach(p => dgDmg(s, h.uid, p.hero.uid, 5, 'Nature'));
    if (dgLevel(s) >= 3) q(s, { op: 'call', k: 'E:wcBoltHeal', a: {} }); } };
EK.wcBoltHeal = (s) => { const n = wcTakeHits(s).reduce((k, x) => k + x.amt, 0); const h = dgHero(s); if (n) heal(s, h.uid, h.uid, n); };
// Naralex's Nightmare
FX[wcId(29)] = { resolve: (s, it) => { const l3 = dgLevel(s) >= 3;
    for (const p of wcRaiderPls(s)) for (const x of p.allies.slice()) { const was = !!x.exhausted; exhaust(s, x);
        if (l3 && !was && x.exhausted) addTM(x, { k: 'wcNightmare', pid: p.id }); else wcNoReady(x); }
    L(s, tr`Naralex's Nightmare: Alle Raider-Allies sind erschöpft${l3 ? tr(' – bereit erst nach Zahlung von (2) je Ally') : ''}.`, '', it.pl); } };
READY_BLOCK.push((s, c) => !!c && !!c.tm && c.tm.some(m => m.k === 'wcNightmare'));
FX_GRANT.wcNightmare = { label: tr("(2): Naralex's Nightmare beenden und diesen Ally bereit machen"), cost: 2,
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (!c) return; c.tm = (c.tm || []).filter(m => m.k !== 'wcNightmare'); readyCard(s, c); } };
CARD_GRANTS.push((s, c, pid) => isWC(s) && c && c.tm && c.tm.some(m => m.k === 'wcNightmare') ? ['wcNightmare'] : null);
// Preemptive Methods: 10 (+5 je Moss Elemental im Spiel) Schaden legen, verteilt nach Wahl der Raider auf Raider-Charaktere (Charakter für Charakter)
FX[wcId(30)] = { resolve: (s, it) => {
    const n = 10 + 5 * allPl(s).flatMap(p => p.allies).filter(a => wcRace(a, 'Moss') && wcRace(a, 'Elemental')).length;
    const chars = wcRaiderPls(s).flatMap(p => [p.hero, ...p.allies]).map(c => c.uid);
    L(s, tr`Preemptive Methods: ${n} Schaden, verteilt von den Raidern.`, '', it.pl);
    q(s, { op: 'call', k: 'E:wcPreempt', a: { left: n, chars, done: {} } }); } };
EK.wcPreempt = (s, a) => {
    const cs = a.chars.filter(u => findCharacter(s, u) && !(u in a.done));
    if (!cs.length || a.left <= 0) { Object.entries(a.done).forEach(([u, v]) => { const c = findCharacter(s, u); if (c && v > 0) { putDamage(s, c, v); L(s, tr`Preemptive Methods: ${c.name} erhält ${v} Schaden.`, '', ctrlOf(s, c)); } }); return; }
    if (cs.length === 1) { q(s, { op: 'call', k: 'E:wcPreempt', a: { ...a, left: 0, done: { ...a.done, [cs[0]]: a.left } } }); return; }
    const who = raidChooser(s), c = findCharacter(s, cs[0]);
    // KI: alles auf Helden, nach verbleibender Gesundheit aufgeteilt; Allies bekommen nichts, solange ein Held übrig ist
    const heroes = cs.filter(u => findCharacter(s, u).type === 'Hero'), room = u => { const x = findCharacter(s, u); return Math.max(1, hpOf(s, x) - (x.damage || 0)); };
    const share = c.type !== 'Hero' ? (heroes.length ? 0 : a.left) : Math.round(a.left * room(cs[0]) / heroes.reduce((k, u) => k + room(u), 0));
    const opts = []; for (let v = 0; v <= a.left; v++) opts.push({ label: String(v), v, ai: -Math.abs(v - share) });
    ask(s, { pid: who, prompt: tr`Preemptive Methods: Wie viel der ${a.left} Schaden erhält ${c.name}?`, src: 'Preemptive Methods', opts, k: 'E:wcPreemptSet', a: { ...a, cur: cs[0] } });
};
EK.wcPreemptSet = (s, a, v) => q(s, { op: 'call', k: 'E:wcPreempt', a: { ...a, left: a.left - v, done: { ...a.done, [a.cur]: v } } });
// Shell Shield: bis zum nächsten Dungeon-Zug (endet zu Beginn des Dungeon-Zuges, siehe startOfTurn oben)
FX[wcId(31)] = { resolve: (s, it) => { const all = wcDgAlly(s, 'Turtle') || wcDgAlly(s, 'Kresh');
    s.raid.wcShell = { all }; L(s, all ? tr('Shell Shield: Aller Schaden an Dungeon-Charakteren wird bis zum nächsten Dungeon-Zug verhindert.') : tr('Shell Shield: Aller Schaden am Dungeon-Helden wird bis zum nächsten Dungeon-Zug verhindert.'), '', it.pl); } };
DMG_PREVENT_ALL.push((s, t) => isWC(s) && !!s.raid.wcShell && !!t && (t === dgHero(s) || (s.raid.wcShell.all && ctrlOf(s, t) === dgPid(s))));
// Sleep
FX[wcId(32)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; m.allies.forEach(x => { exhaust(s, x); wcNoReady(x); }); } };
// SNAKESSSS!
FX[wcId(34)] = { resolve: (s, it) => wcDgAlly(s, 'Lady Anacondra') ? wcTokens(s, WC_ANACONDA, 2, 'SNAKESSSS!') : wcTokens(s, WC_SERPENT, 2, 'SNAKESSSS!') };
// STRIKE!
FX[wcId(35)] = { resolve: (s, it) => { const h = dgHero(s);
    if (dgLevel(s) >= 3) { const r = wcRaiderPls(s); if (!r.length) return; const p = r[Math.floor(Math.random() * r.length)]; L(s, tr`STRIKE!: zufällig ${p.hero.name}`, '', it.pl); dgDmg(s, h.uid, p.hero.uid, 10, 'Melee'); return; }
    const t = wcMarkedChar(s); if (t) dgDmg(s, h.uid, t.uid, 5, 'Melee'); } };
// Terrify
FX[wcId(36)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m || !m.allies.length) return;
    const list = dgLevel(s) >= 3 ? m.allies.slice() : [m.allies[Math.floor(Math.random() * m.allies.length)]];
    list.forEach(c => bounce(s, c)); } };
// Thorns Aura: an den MARKED-Helden (bei dauerhaft markiertem Ally: an den Helden seines Controllers)
FX[wcId(37)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (m) { it.attachTo = m.hero.uid; L(s, tr`Thorns Aura → ${m.hero.name}`, '', it.pl); } } };
// Thunderclap
FX[wcId(38)] = { resolve: (s, it) => { const h = dgHero(s), m = dgMarkedP(s);
    const tg = wcDgAlly(s, 'Lord Pythas') ? wcRaiderPls(s).flatMap(p => p.allies) : (m ? m.allies.slice() : []); if (!tg.length) return;
    wcCollect(s, h.uid);
    tg.forEach(x => dgDmg(s, h.uid, x.uid, 5, 'Nature'));
    q(s, { op: 'call', k: 'E:wcThunder', a: {} }); } };
EK.wcThunder = (s) => { for (const x of wcTakeHits(s)) { const c = findCharacter(s, x.uid); if (c && isAllyLike(c) && (locate(s, c.uid) || {}).zone === 'party') { exhaust(s, c); wcNoReady(c); } } };
// Trouble at the Docks: eine Karte (Ally, Ausrüstung, Ongoing-Fähigkeit) – mit Mad Magglish alle; verlässt Magglish das Spiel, werden diese entfernt
const wcDocksCands = (s, pid) => { const p = getPlayer(s, pid); return [...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing.filter(o => ctrlOf(s, o) === pid)]; };
FX[wcId(39)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; const dp = dgPid(s);
    const mag = dgAllies(s).find(a => a.id === WC_MAGGLISH);
    if (mag) { const took = wcDocksCands(s, m.id).filter(c => wcSteal(s, c, dp)).map(c => c.uid);
        (s.raid.wcDocks || (s.raid.wcDocks = [])).push({ mag: mag.uid, cards: took });
        L(s, tr`Trouble at the Docks: Der Dungeon übernimmt ${took.length} Karte(n) von ${m.hero.name}.`, '', dp); return; }
    const c = wcDocksCands(s, m.id).map(x => x.uid); if (!c.length) return;
    mustPick(s, m.id, tr('Trouble at the Docks: Welche eigene Karte übernimmt der Dungeon?'), 'Trouble at the Docks', c, 'E:wcDocksTake', {}, u => -cardValue(s, findCharacter(s, u))); } };
EK.wcDocksTake = (s, a, u) => { const c = u && findCharacter(s, u); if (c) wcSteal(s, c, dgPid(s)); };
onEvt('left', (s, d) => {
    if (!isWC(s) || !s.raid.wcDocks || d.snap.id !== WC_MAGGLISH) return;
    const hit = s.raid.wcDocks.filter(e => e.mag === d.snap.uid); s.raid.wcDocks = s.raid.wcDocks.filter(e => e.mag !== d.snap.uid);
    hit.forEach(e => pushTrig(s, dgPid(s), wcId(39), [{ op: 'call', k: 'E:wcDocksGone', a: { cards: e.cards } }]));
});
EK.wcDocksGone = (s, a) => a.cards.forEach(u => { const c = findCharacter(s, u), l = c && locate(s, u); if (c && l && isInPlayZone(l.zone)) removeFromGame(s, c); });

// Übrige Karten ohne eigene Kräfte (Schlüsselwörter stehen in den Kartendaten)
for (const n of [11, 12, 13, 17, 19, 20, 22, 27, 33, 40, 41, 42, 43, 44, 45, 46]) FX[wcId(n)] = FX[wcId(n)] || {};
for (const n of [1, 2, 3, 4]) FX[wcId(n)] = FX[wcId(n)] || {};
