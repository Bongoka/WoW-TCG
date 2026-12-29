// ============================================================================
// RAID: Assault on Icecrown Citadel (DOM-frei). Regelheft: docs/wow_raid_icecrown.txt, Kartentexte von den Scans: docs/wow_ocr_icecrown_raid.txt.
// Set 102 "citadel raid": IDs 36800 + Kartennummer (1–38, die goldumrandeten Karten). Die Karten 39–93 sind Nachdrucke, die es im Spiel schon gibt.
// Kein Raid nach den Raid Rules R100–R505: Der Lich King spielt wie ein normaler Spieler (stdBoss: legt Ressourcen, normales Handlimit, verliert mit
// leerem Deck), beginnt und zieht auch im ersten Zug. Gegen ihn stehen Jaina, Sylvanas und Tirion mit den Decks aus der Box (boxDecks) –
// Allianz und Horde gemischt (anyFaction). "Lich King Events" sind ein eigener Kartentyp (resEvent, isQuestish in engine.js):
// gelegt, bezahlt und umgedreht wie Quests, aber keine Quests – Karten, die von Quests sprechen, betreffen sie nicht.
// Spieler merkt sich der Raid über Karten-uids oder Schlüssel aus NET_PID_KEYS, nie über nackte Spieler-IDs (Hotseat/Online tauschen die IDs).
// ============================================================================
const ICE = { SET: 102, BASE: 36800 };
const icId = n => ICE.BASE + n;
const IC = { LK: icId(1), SYL: icId(2), TIRION: icId(3), JAINA: icId(4), HELM: icId(5), FROST: icId(6), BOW: icId(7), ASH: icId(8), STAFF: icId(9), MARROW: icId(10), DEATHW: icId(11), SAUR: icId(12), ROT: icId(13), FESTER: icId(14),
    PUTR: icId(15), VAL: icId(16), KEL: icId(17), TAL: icId(18), LANA: icId(19), VALI: icId(20), SIND: icId(21), GHOUL: icId(22), HORROR: icId(23), VALKYR: icId(24), SPIRIT: icId(25), DEFILE: icId(26), INFEST: icId(27), PLAGUE: icId(28),
    PAIN: icId(29), QUAKE: icId(30), RAGING: icId(31), WINTER: icId(32), REAPER: icId(33), ASHES: icId(34), FALLEN: icId(35), JUSTICE: icId(36), KING: icId(37), SERVANTS: icId(38) };

// ---------------------------------------------------------------- Kartendaten (Texte wortgleich von den Scans)
(function () {
    const R = { set: ICE.SET, raidOnly: true, noTest: true, scanOnly: true };
    const done = (n, x) => { const id = icId(n), v = Object.assign(CARDS[id], { num: n, ...R, ...x }); delete CARDS[id];
        Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); };   // nicht im Deck-Builder, in Boostern, in den Kartentests
    const hero = (n, name, hp, cls, fac, race, typeLine, text, backText, x = {}) => { H(icId(n), name, hp, cls, fac, null, text); done(n, { rarity: 'Rare', race, typeLine, backText, atkType: 'Melee', ...x }); };
    hero(1, 'The Lich King', 60, null, 'Neutral', 'Lich King', 'Scourge Hero — Lich King, 60 Health',
        "Undeath's Armaments: At the start of your turn, if you control two or more resources, you may search your deck for a card named Frostmourne or Helm of Domination and put it into play. <p> On your turn: (10) >>> Flip the Lich King.",
        'Fury of Frostmourne: At the start of your turn, the Lich King deals 300,000 unpreventable shadow damage to each opposing hero.', { boss: true, scourge: true, heroTypes: ['Lich', 'King'] });
    hero(2, 'Dark Lady Sylvanas Windrunner', 35, 'Hunter', 'Horde', 'Undead', 'Hero — Undead Ranger, 35 Health',
        'Song of Sylvanas: Sylvanas and allies in her party have Assault 1. (They have +1 ATK on your turn.) <p> On your turn: (7) >>> Flip Sylvanas.',
        'Shriek of the Highborne: When Sylvanas flips to this side, she deals 7 shadow damage to target Scourge hero or ally. <p> Empowered Song of Sylvanas: Sylvanas and allies in her party have Assault 2.', { heroTypes: ['Undead', 'Ranger'] });
    hero(3, 'Highlord Tirion Fordring', 35, 'Paladin', 'Neutral', 'Human', 'Hero — Human Paladin, 35 Health',
        'Touch of the Light: Tirion has Mend 1. (At the start of your turn, he may heal 1 damage from target hero or ally.) <p> On your turn: (6) >>> Flip Tirion.',
        "The Light's Vengeance: When Tirion flips to this side, search your deck and/or graveyard for Ashbringer and put it into play. Then, he deals 2 unpreventable holy damage to target Scourge hero or ally for each friendly Paladin and Priest. <p> The Light's Blessing: Tirion has Mend 2.", { heroTypes: ['Human', 'Paladin'], reputation: 'Argent Crusade' });
    hero(4, 'Lady Jaina Proudmoore', 35, 'Mage', 'Alliance', 'Human', 'Hero — Human Mage, 35 Health',
        'Brilliance Aura: If Jaina would deal damage with an ability, she deals that much +1 instead. <p> On your turn: (8) >>> Flip Jaina.',
        'Teleport: When Jaina flips to this side, you may search your deck for up to two allies and put them into play. <p> Empowered Brilliance Aura: If Jaina would deal damage with an ability, she deals that much +2 instead.', { heroTypes: ['Human', 'Mage'] });
    const gear = (n, x) => done(n, { rarity: 'Epic', allowedClasses: null, ...x });
    Ar(icId(5), 'Helm of Domination', 1, 5, 'Plate', 'Head', '', 'Leader of the Scourge: Once per turn: (1) >>> Target ally has Ferocity this turn. <p> Death Rattle (When this enters your graveyard from anywhere): Put this armor into its owner\'s hand.');
    gear(5, { typeLine: 'Equipment — Armor — Plate, Head (1), 5 DEF' });
    W(icId(6), 'Frostmourne', 1, 4, 0, 'Sword', 'Melee', '', 'Harvest Soul: When the Lich King deals fatal damage to an opposing ally with Frostmourne, add a +1 ATK counter to it, and the Lich King deals 2 frost damage to each opposing hero. <p> Death Rattle (When this enters your graveyard from anywhere): Put Frostmourne into its owner\'s hand.');
    gear(6, { typeLine: 'Equipment — 2H Weapon — Sword, Melee (1), 4 [Frost] ATK, 0 Strike', dmgType: 'Frost', twoHanded: true });
    W(icId(7), 'Deathwhisper', 5, 3, 0, 'Bow', 'Ranged', '', 'Long-Range (When you strike with this weapon on your turn, defenders deal no combat damage to the attacker.) <p> Heartstrike: If Sylvanas would deal damage with this weapon to a damaged Scourge, she deals double that much instead.');
    gear(7, { typeLine: 'Equipment — Weapon — Bow, Ranged (1), 3 [Ranged] ATK, 0 Strike', dmgType: 'Ranged' });
    W(icId(8), 'Ashbringer', 4, 6, 0, 'Sword', 'Melee', '', "Invincible (This weapon can't leave play or be targeted.)");
    gear(8, { typeLine: 'Equipment — 2H Weapon — Sword, Melee (1), 6 [Holy] ATK, 0 Strike', dmgType: 'Holy', twoHanded: true, invincible: true });
    W(icId(9), 'Staff of Antonidas', 5, 1, 3, 'Staff', 'Melee', '', 'Courage of Antonidas: On your turn: Exhaust Jaina >>> Reveal the top card of your deck. This turn, you may put it into your hand, play it for free, or if it is a quest, place it as an additional resource.');
    gear(9, { typeLine: 'Equipment — 2H Weapon — Staff, Melee (1), 1 [Arcane] ATK, 3 Strike', dmgType: 'Arcane', twoHanded: true });
    // [Nummer, Name, Kosten, ATK, Schadensart, Leben, Typ, Klasse, Text, Extra]
    const ally = (n, name, cost, atk, dt, hp, race, klass, text, x = {}) => { A(icId(n), name, cost, atk, dt, hp, 'Neutral', race, klass, text);
        done(n, { rarity: n < 22 ? 'Epic' : 'Uncommon', scourge: true, allyTypes: [...race.split(' '), ...(klass ? [klass] : [])], typeLine: `Scourge Ally — ${race}${klass ? ' ' + klass : ''}, ${atk} [${dt}] / ${hp} Health`, ...x }); };
    ally(10, 'Lord Marrowgar', 3, 7, 'Melee', 7, 'Bone Wraith', '', "Bone Storm: When Lord Marrowgar is destroyed, he deals 1 melee damage to each opposing hero for each ally in its controller's graveyard.");
    ally(11, 'Lady Deathwhisper', 4, 3, 'Frost', 6, 'Lich', '', 'Frostbolt Volley: When Lady Deathwhisper enters play, she deals 2 frost damage to each opposing hero and ally.');
    ally(12, 'Deathbringer Saurfang', 5, 4, 'Melee', 16, 'Orc', 'Death Knight', 'Protector <p> Blood Power: Deathbringer Saurfang has +1 ATK for each damage on him.', { protector: true });
    ally(13, 'Rotface', 4, 5, 'Melee', 10, 'Mutated Abomination', '', "Protector <p> Slime Spray: At the start of each opponent's turn, Rotface deals 1 nature damage to each hero and ally that player controls.", { protector: true });
    ally(14, 'Festergut', 4, 5, 'Melee', 10, 'Mutated Abomination', '', 'Protector <p> Vile Gas: When Festergut enters play, he deals 5 shadow damage to each opposing hero.', { protector: true });
    ally(15, 'Professor Putricide', 6, 10, 'Melee', 15, 'Mad Scientist', '', 'Protector <p> Unstable Experiment: At the end of your turn, roll a die. When you roll a die this way, Professor Putricide deals that much nature damage to target hero or ally.', { protector: true });
    const prince = (a, b, c, kind) => `When Prince ${a} enters play, search your deck and/or hand for a card named Prince ${b} and a second card named Prince ${c} and put them into play. <p> Invocation of Blood: Opposing ${kind} lose and can't have powers.`;
    ally(16, 'Prince Valanar', 5, 5, 'Melee', 5, "San'layn Blood Prince", '', prince('Valanar', 'Keleseth', 'Taldaram', 'allies'));
    ally(17, 'Prince Keleseth', 5, 5, 'Shadow', 5, "San'layn Blood Prince", '', prince('Keleseth', 'Valanar', 'Taldaram', 'equipment'));
    ally(18, 'Prince Taldaram', 5, 5, 'Fire', 5, "San'layn Blood Prince", '', prince('Taldaram', 'Valanar', 'Keleseth', 'abilities'));
    ally(19, "Blood-Queen Lana'thel", 6, 8, 'Melee', 8, "San'layn Blood-Queen", '', "Vampiric Bite: When Blood-Queen Lana'thel enters play, each opponent chooses an ally he controls. Gain control of those allies.");
    ally(20, 'Valithria Dreamwalker', 2, 0, 'Melee', 10, 'Green Dragonkin', '', "Valithria Dreamwalker enters play with 3 damage. <p> Emerald Vigor: At the start of your turn, draw a card if Valithria Dreamwalker is damaged. <p> Valithria Dreamwalker can't attack or be attacked.", { typeLine: 'Ally — Green Dragonkin, 0 [Melee] / 10 Health' });
    delete CARDS[icId(20)].scourge;                                                        // die einzige Karte des Lich-King-Decks ohne "Scourge"
    ally(21, 'Sindragosa', 7, 10, 'Frost', 20, 'Frost Wyrm', '', 'Icy Grip: If an opposing hero or ally attacks, it must attack Sindragosa if able.');
    ally(22, 'Drudge Ghoul', 1, 4, 'Melee', 2, 'Ghoul', '', 'Servant of Undeath: You may play this ally from your graveyard.');
    ally(23, 'Shambling Horror', 2, 5, 'Melee', 5, 'Vrykul', '', 'Protector (This ally may exhaust to become the defender when an opposing hero or ally attacks.)', { protector: true });
    ally(24, "Val'kyr Shadowguard", 3, 6, 'Melee', 5, "Val'kyr", '', 'Grab and Drop: When this ally enters play, you may destroy target ally.');
    ally(25, 'Vile Spirit', 2, 5, 'Shadow', 1, 'Spirit', '', 'Spirit Burst: When this ally is destroyed, it deals 5 shadow damage to target hero or ally.');
    const abil = (n, name, cost, text, x = {}) => { Ab(icId(n), name, cost, null, null, text); done(n, { rarity: 'Rare', typeLine: `${x.instant ? 'Instant ' : ''}Lich King Ability`, ...x }); };
    abil(26, 'Defile', 2, 'Each opponent discards a card, turns a resource he controls face down, and destroys an ability and equipment he controls.');
    abil(27, 'Infest', 1, 'The Lich King deals 3 shadow damage to target ally. When that ally is destroyed this turn, its controller discards a card.');
    abil(28, 'Necrotic Plague', 1, "Attach to target hero. <p> Ongoing: At the start of the Lich King's turn, he deals 1 shadow damage to attached hero for each ally in its controller's graveyard.", { attach: true, ongoing: true });
    abil(29, 'Pain and Suffering', 2, 'Ongoing: Opposing heroes and allies have -2 ATK while attacking. <p> At the start of your turn, destroy this ability. If you do, the Lich King deals 4 shadow damage to each opposing hero.', { instant: true, ongoing: true });
    abil(30, 'Quake', 1, 'Exhaust all opposing cards.', { instant: true });
    abil(31, 'Raging Spirit', 2, 'Target opponent reveals his hand, and you put an ally from it into play under your control with this ability attached to it. <p> Ongoing: Attached ally has Assault 2 and is also a Scourge ally.', { attach: true, ongoing: true });
    abil(32, 'Remorseless Winter', 3, "Ongoing: This ability enters play with four frozen counters. <p> When an opponent plays a card, the Lich King deals 5 frost damage to that player's hero, then remove a frozen counter from this ability. If none remain, destroy this ability.", { ongoing: true });
    abil(33, 'Soul Reaper', 2, "Interrupt target card. If you do, the Lich King heals damage from himself equal to that card's cost.", { instant: true });
    const event = (n, name, cost, text) => { Q(icId(n), name, 'Neutral', cost, text); done(n, { type: 'Event', resEvent: true, rarity: 'Uncommon', typeLine: 'Lich King Event' }); };   // questCost: "Pay (N) to initiate"
    event(34, 'Ashes to Ashes', 1, 'Pay (1) to initiate this event. <p> Event: Draw a card for each ally that was destroyed this turn.');
    event(35, 'Fallen Champions', 2, 'Pay (2) to initiate this event. <p> Event: Draw a card for each opposing hero that was dealt damage this turn.');
    event(36, 'Justice of the Grave', 2, 'Pay (2) to initiate this event. <p> Event: Each opponent puts the top five cards of his deck into his graveyard. Draw two cards.');
    event(37, 'The One True King', 1, 'Pay (1) to initiate this event. <p> Event: Draw a card.');
    event(38, 'Servants of Undeath', 1, 'On your turn: Pay (1) to initiate this event. <p> Event: Put up to two target cards from your graveyard into your hand.');
})();

// ---------------------------------------------------------------- Decks
// Stückzahlen nach der Deckliste der Box (vom Nutzer, 2026-12-25): Lich King 60, Tirion, Jaina und Sylvanas je 61 Karten; die übergroßen Heldenkarten zählen nicht mit.
const icTimes = o => Object.entries(o).flatMap(([id, n]) => Array(n).fill(+id));
const ICE_LK_DECK = icTimes({   // 2 Ausrüstungen, 22 Allies, 20 Fähigkeiten, 16 Events
    [icId(5)]: 1, [icId(6)]: 1, [icId(10)]: 1, [icId(11)]: 1, [icId(12)]: 1, [icId(13)]: 1, [icId(14)]: 1, [icId(15)]: 1, [icId(16)]: 1, [icId(17)]: 1, [icId(18)]: 1, [icId(19)]: 1, [icId(20)]: 1, [icId(21)]: 1, [icId(22)]: 3, [icId(23)]: 2, [icId(24)]: 3, [icId(25)]: 2,
    [icId(26)]: 3, [icId(27)]: 3, [icId(28)]: 3, [icId(33)]: 3, [icId(29)]: 2, [icId(30)]: 2, [icId(31)]: 2, [icId(32)]: 2,
    [icId(36)]: 4, [icId(37)]: 4, [icId(34)]: 3, [icId(35)]: 3, [icId(38)]: 2 });
const ICE_BOX = [
    { id: 'raid_ice_jaina', name: 'Jaina Proudmoore', hero: IC.JAINA, cards: [IC.STAFF, ...icTimes({
        52: 4, 53: 3, 56: 3, 1053: 2, 8038: 2, 13045: 2, 51: 1, 55: 1,   // Fire Blast, Fireball, Frostbolt, Scorch, Sear, Whiteout, Counterspell, Frost Nova
        8096: 4, 12122: 4, 11151: 4, 13117: 4, 11138: 3, 13100: 2, 11150: 2, 8119: 2, 13111: 1,   // Elder Achillia, Lady Bancroft, Petreus Roffe, Tani Bixtix, Hulstom, Bronwyn Lightborn, Olaf Steelbreaker, Wynnd the Spry, Madrea Bluntbrew
        11254: 4, 7239: 4, 10196: 4, 360: 4 })] },   // Death's Gaze, Establishing New Outposts, Proving Grounds, Your Fortune Awaits You
    { id: 'raid_ice_sylvanas', name: 'Sylvanas Windrunner', hero: IC.SYL, cards: [IC.BOW, ...icTimes({
        33: 4, 14048: 4, 41: 2, 7033: 2,   // Arcane Shot, Steady Shot, Multi-Shot, Turn the Blade
        11166: 4, 11174: 4, 13137: 4, 4206: 4, 264: 4, 1242: 4, 12155: 3, 7175: 2, 7179: 2,   // Claemora Amberglare, Firewarden Wyland Kaslinth, Kuz'vun, Tyrennius Scatheblade, Vesh'ral, Waz'luk, Zugna, Johnny Rotten, Lifemender Dorn
        7242: 4, 10196: 4, 360: 4, 7243: 3, 10197: 2 })] },   // Bolstering Our Defenses, Proving Grounds, Your Fortune Awaits You, Enemies, Rise and Be Recognized
    { id: 'raid_ice_tirion', name: 'Tirion Fordring', hero: IC.TIRION, cards: [IC.ASH, ...icTimes({
        10040: 4, 69: 4, 11067: 4, 14063: 2, 68: 2, 2051: 2, 7044: 1,   // Blessed Defense, Holy Light, Vindictive Strike, Blessing of Defense, Hammer of Justice, Redemption, Blessing of Trials
        12157: 3, 12158: 3, 12160: 3, 12161: 3, 12163: 3, 12164: 3, 12165: 3, 12159: 2,   // Brother Keltan, Commander Falstaav, Crusade Engineer Spitzpatrick, Crusader Lord Dalfors, Father Gustav, Sister Colleen Tulley, Veteran Crusader Aliocha Segard, Crusade Commander Entari
        10196: 4, 13208: 4, 360: 4, 12216: 3, 12205: 3 })] },   // Proving Grounds, Tirion's Gambit, Your Fortune Awaits You, A Tale of Valor, Apply This Twice a Day
];
const iceBoxDeck = id => ICE_BOX.find(d => d.id === id) || null;                          // pickDeck (main.js)

// ---------------------------------------------------------------- Zugriff
const isIce = s => !!(s && s.raid && s.raid.id === 'ice');
const icFoes = (s, pid) => foePids(s, pid).filter(i => !getPlayer(s, i).out);
const icGyAllies = (s, pid) => getPlayer(s, pid).graveyard.filter(c => isAllyCard(CARDS[c.id])).length;
const icDmg = (s, src, pid, tgt, amt, dt, o = {}) => { if (amt > 0) dealDamage(s, { src, srcPl: pid, tgt, amt, dt, ...o }); };   // Schaden eines Allies (auch nach seinem Tod: srcPl)
SCOURGE_ALSO.push((s, c) => isAllyLike(c) && allPl(s).some(p => p.ongoing.some(o => o.id === IC.RAGING && o.attachedTo === c.uid && active(s, o))));   // Raging Spirit: "is also a Scourge ally"
const icScourge = (s, pid) => targetCands(s, pid, { char: true, filter: c => isScourge14(s, c) });

RAIDS.ice = {
    id: 'ice', name: 'Icecrown Citadel', bossName: 'The Lich King', order: 4, stages: 1, stageDraw: false, eventPhase: false, bossMulligan: true, stdBoss: true, stdHand: true, noRefill: true, anyFaction: true,
    bg: 'Darkmoon Faire Lich King.webp', minRaiders: 1, maxRaiders: 5, recRaiders: 3, boxDecks: ICE_BOX,
    intro: 'Drei Helden gegen einen Boss, jeder mit seinem festen Deck aus der Box. Alle spielen nach den normalen Regeln, der Boss beginnt.',
    bossHero: () => IC.LK,
    get mainDeck() { return ICE_LK_DECK; },
    setup(s) { s.firstDrawOk = true; },
    begin(s) { s.phase = 'main'; drawCards(s, bossP(s), 1); },                            // Regelheft: "starts the game and gets to draw a card on his first turn"
    status(s) {
        const p = bossP(s), n = p.resources.length;
        return `The Lich King · ${p.hero.flipped ? 'Fury of Frostmourne!' : tr`${n}/10 Ressourcen bis Fury of Frostmourne`}`;
    },
};

// ---------------------------------------------------------------- Helden: "On your turn: (N) >>> Flip …" – das Umdrehen ist die Wirkung, die Rückseite wirkt danach
function icFlip(id, cost, onFlip) {
    return { key: 'flipIce', label: tr`Umdrehen: ${CARDS[id].name}`, cost, myTurn: true, canUse: (s, pid, src) => !src.flipped || tr('Held wurde bereits umgedreht'),
        resolve: (s, it) => { const h = findCharacter(s, it.src); if (!h || h.flipped || h.type !== 'Hero') return; h.flipped = true; L(s, tr`🔄 ${h.name} wird umgedreht.`, 'log-turn', it.pl);
            fxEvent(s, { t: 'flip', uid: h.uid, back: true }); evt(s, 'heroFlipped', { pid: ctrlOf(s, h), uid: h.uid }); if (onFlip) onFlip(s, h, ctrlOf(s, h)); } };
}
// The Lich King
FX[IC.LK] = { backAura: true, powers: [icFlip(IC.LK, 10, (s, h) => fxEvent(s, { t: 'raidStage', stage: 2, uid: h.uid, name: 'Fury of Frostmourne', sub: 'The Lich King', final: true }))],
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid !== pid) return; if (c.flipped) trig(s, { id: IC.LK, k: 'fury', a: { pid, uid: c.uid } }); else if (icArms(s, pid).length) trig(s, { id: IC.LK, k: 'arms', a: { pid } }); } },
    k: { arms: (s, a) => { const l = icArms(s, a.pid); if (!l.length) return;
            ask(s, { pid: a.pid, prompt: tr("Undeath's Armaments: Welche Karte kommt aus dem Deck ins Spiel?"), src: 'The Lich King', opts: [...l.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: id === IC.FROST ? 6 : 5 })), { label: tr('Keine'), v: 0, ai: 0 }], k: IC.LK + ':armsDo', a, auto: false, noSim: true }); },
        armsDo: (s, a, v) => { if (v) icDeckToPlay(s, a.pid, [v]); shuffleInPlace(getPlayer(s, a.pid)); },
        fury: (s, a) => { const h = findCharacter(s, a.uid); if (h) oppHeroes(s, a.pid).forEach(x => icDmg(s, h.uid, a.pid, x.uid, 300000, 'Shadow', { unprev: true })); } } };
// "if you control two or more resources" – beim Auslösen und beim Auflösen
const icArms = (s, pid) => { const p = getPlayer(s, pid); return p.resources.length < 2 ? [] : [IC.FROST, IC.HELM].filter(id => p.deck.includes(id)); };
function icDeckToPlay(s, pid, ids) { const p = getPlayer(s, pid); for (const id of ids) { const i = p.deck.lastIndexOf(id); if (i < 0) continue; p.deck.splice(i, 1); putIntoPlay(s, makeCardInst(id, false, p.deckOwner || p.id), pid); } }
// Dark Lady Sylvanas Windrunner
FX[IC.SYL] = { backAura: true, aura: { assault: (s, src, sp, c) => c.uid === src.uid || (isAllyLike(c) && ctrlOf(s, c) === sp) ? (src.flipped ? 2 : 1) : 0 },
    powers: [icFlip(IC.SYL, 7, (s, h, pid) => trig(s, { id: IC.SYL, k: 'shriek', a: { pid, uid: h.uid } }))],
    k: { shriek: (s, a) => mustPick(s, a.pid, tr('Shriek of the Highborne: Wer bekommt 7 Schattenschaden?'), 'Dark Lady Sylvanas Windrunner', icScourge(s, a.pid), 'E:doDmg', { src: a.uid, pid: a.pid, amt: 7, dt: 'Shadow' }, u => icHitVal(s, a.pid, u, 7)) } };
// KI: Schaden an einem Ziel – Kill am besten, sonst der Lich King
const icHitVal = (s, pid, u, n) => { const c = findCharacter(s, u), foe = isFoePid(s, pid, ctrlOf(s, c)), left = hpOf(s, c) - (c.damage || 0); if (!foe) return -20 - n; return c.type === 'Hero' ? (left <= n ? 200 : 4 + n * 0.8) : left <= n ? 4 + cardValue(s, c) : n * 0.5; };
// Highlord Tirion Fordring
FX[IC.TIRION] = { backAura: true, mendN: (s, c) => c.flipped ? 2 : 1,
    powers: [icFlip(IC.TIRION, 6, (s, h, pid) => trig(s, { id: IC.TIRION, k: 'veng', a: { pid, uid: h.uid } }))],
    k: { veng: (s, a) => { const p = getPlayer(s, a.pid), i = p.deck.indexOf(IC.ASH), g = p.graveyard.find(c => c.id === IC.ASH);
            if (i >= 0) icDeckToPlay(s, a.pid, [IC.ASH]); else if (g) fromGyToPlay(s, g.uid, a.pid); else L(s, tr('Ashbringer ist weder im Deck noch im Friedhof.'), '', a.pid);
            shuffleInPlace(p); q(s, { op: 'call', k: IC.TIRION + ':smite', a }); },
        smite: (s, a) => { const n = 2 * icLight(s, a.pid); mustPick(s, a.pid, tr`The Light's Vengeance: Wer bekommt ${n} unverhinderbaren Heiligschaden?`, 'Highlord Tirion Fordring', icScourge(s, a.pid), 'E:doDmg', { src: a.uid, pid: a.pid, amt: n, dt: 'Holy', unprev: true }, u => icHitVal(s, a.pid, u, n)); } } };
// "each friendly Paladin and Priest": Helden und Allies des ganzen Teams, auch Tirion selbst (Glossar "Friendly")
const icLight = (s, pid) => friendParty(s, pid).filter(c => ['Paladin', 'Priest'].some(k => c.type === 'Hero' ? hasHeroClass(c, k) : isClassAlly(c, k))).length;
// Lady Jaina Proudmoore. Die beiden Kräfte ohne Kosten gehören zu Staff of Antonidas: "This turn, you may put it into your hand … or if it is a quest, place it …"
FX[IC.JAINA] = { backAura: true, aura: { dmgOut: (s, src, sp, from, t, o) => from && from.uid === src.uid && o.ability ? (src.flipped ? 2 : 1) : 0 },
    powers: [icFlip(IC.JAINA, 8, (s, h, pid) => trig(s, { id: IC.JAINA, k: 'port', a: { pid, got: [] } })),
        { key: 'antonHand', label: tr('Aufgedeckte Karte auf die Hand nehmen'), cost: 0, myTurn: true, aiSkip: () => true, canUse: (s, pid) => !!icAnton(s, pid) || tr('Keine aufgedeckte Karte (Staff of Antonidas)'), resolve: (s, it) => icAntonHand(s, it.pl) },
        { key: 'antonRes', label: tr('Aufgedeckte Quest als zusätzliche Ressource legen'), cost: 0, myTurn: true, aiSkip: () => true, canUse: (s, pid) => { const id = icAnton(s, pid); return !!id && CARDS[id].type === 'Quest' || tr('Keine aufgedeckte Quest (Staff of Antonidas)'); }, resolve: (s, it) => icAntonRes(s, it.pl) }],
    k: { port: (s, a) => { const p = getPlayer(s, a.pid), left = p.deck.slice(); a.got.forEach(id => left.splice(left.indexOf(id), 1));
            const l = [...new Set(left)].filter(id => isAllyCard(CARDS[id])); s._hidden = true;
            if (a.got.length >= 2 || !l.length) { icDeckToPlay(s, a.pid, a.got); shuffleInPlace(p); return; }
            ask(s, { pid: a.pid, prompt: tr`Teleport: Welcher Ally kommt aus dem Deck ins Spiel? (${a.got.length + 1}/2)`, src: 'Lady Jaina Proudmoore', opts: [...l.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: 1 + (CARDS[id].cost || 0) })), { label: tr('Fertig'), v: 0, ai: 0 }], k: IC.JAINA + ':portDo', a, auto: false, noSim: true }); },
        portDo: (s, a, v) => { if (v) { q(s, { op: 'call', k: IC.JAINA + ':port', a: { ...a, got: [...a.got, v] } }); return; } icDeckToPlay(s, a.pid, a.got); shuffleInPlace(getPlayer(s, a.pid)); } } };

// ---------------------------------------------------------------- Ausrüstung
FX[IC.HELM] = fxMix(deathRattle((s, a) => { if (gyCard(s, a.uid)) fromGyToHand(s, a.uid); }),
    { powers: [{ key: 'lead', label: tr('Ziel-Ally hat Ferocity'), cost: 1, once: 'turn', slots: (s, pid) => [{ label: tr('Welcher Ally bekommt Ferocity?'), cands: targetCands(s, pid, { ally: true }), harm: false, ai: u => { const c = findCharacter(s, u); return ctrlOf(s, c) !== pid ? -9 : c.exhausted || c.joinedTurn !== s.turn ? 0 : 1 + atkOf(s, c); } }],
        aiSkip: (s, pid) => s.activePlayer !== pid, resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } }] });
const icWith = (d, c) => d.weapon === c.uid || (d.weapons || []).includes(c.uid);          // "with this weapon"
FX[IC.FROST] = fxMix(deathRattle((s, a) => { if (gyCard(s, a.uid)) fromGyToHand(s, a.uid); }),
    { on: { damaged: (s, c, d, pid) => { const h = heroOf(s, pid), t = findCharacter(s, d.tgt); if (d.amt > 0 && d.src === h.uid && h.id === IC.LK && icWith(d, c) && t && isAllyLike(t) && isFoePid(s, pid, d.tpid) && t.damage >= hpOf(s, t)) trig(s, { id: IC.FROST, k: 'soul', a: { pid, uid: c.uid } }); } },
        k: { soul: (s, a) => { const w = findCharacter(s, a.uid); if (w) addCounter(s, w, 'atk1', 1); const h = heroOf(s, a.pid); if (h.id === IC.LK) oppHeroes(s, a.pid).forEach(x => icDmg(s, h.uid, a.pid, x.uid, 2, 'Frost')); } } });
FX[IC.BOW] = { aura: { dmgDbl: (s, src, sp, from, t, o) => from && from.id === IC.SYL && from.uid === heroOf(s, sp).uid && icWith(o, src) && (t.damage || 0) > 0 && isScourge14(s, t) ? 1 : 0 } };   // Long-Range: gedruckt (weaponPrintedLR)
FX[IC.ASH] = {};                                                                           // Invincible: CARDS.invincible (isInvincible, engine.js)
// Staff of Antonidas: Die Karte bleibt offen oben auf dem Deck; bis zum Zugende darf sie von dort ohne Kosten gespielt werden (DECKTOP_PLAY), auf die Hand oder
// (Quest) als zusätzliche Ressource. Merker gilt für genau diese Karte (deckTopMark). Die Frage gleich danach spart nur den Weg über Jainas Kräfte.
FX[IC.STAFF] = { powers: [{ key: 'anton', label: tr('Jaina erschöpfen: oberste Karte aufdecken'), cost: 0, myTurn: true, exhaustHero: true, canUse: (s, pid) => heroOf(s, pid).id === IC.JAINA ? getPlayer(s, pid).deck.length > 0 || tr('Dein Deck ist leer') : tr('Nur mit Jaina'),
        resolve: (s, it) => { const p = getPlayer(s, it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.pl, id, 'Staff of Antonidas');
            if (deckRevealedTop(s, it.pl, 1, 'Staff of Antonidas', { k: IC.STAFF + ':ask', a: { pid: it.pl } })) return; FX[IC.STAFF].k.ask(s, { pid: it.pl, ids: [id] }); } }],
    k: { ask: (s, a) => { const id = a.ids[0]; if (!id) return; const c = CARDS[id], p = getPlayer(s, a.pid); addPE(s, a.pid, { k: 'antonidas', id, n: p.deck.length });
            const quest = c.type === 'Quest', free = !quest && c.type !== 'Location', now = free && canPlayImmediately(s, a.pid, makeCardInst(id, false, p.id), { free: true }) === null;
            ask(s, { pid: a.pid, prompt: tr`Staff of Antonidas: Was machst du mit ${c.name}?`, src: 'Staff of Antonidas', show: [id], opts: [
                ...(free ? [{ label: tr('Offen liegen lassen: in diesem Zug ohne Kosten vom Deck spielbar'), v: 3, ai: now && (c.cost || 0) > 0 ? 3 : 0 }] : []), ...(quest ? [{ label: tr('Als zusätzliche Ressource legen'), v: 2, ai: 4 }] : []),
                { label: tr('Auf die Hand'), v: 1, ai: 2 }, ...(free ? [] : [{ label: tr('Liegen lassen'), v: 0, ai: -1 }])], k: IC.STAFF + ':do', a: { pid: a.pid }, auto: false }); },
        do: (s, a, v) => { if (v === 1) icAntonHand(s, a.pid); else if (v === 2) icAntonRes(s, a.pid); } } };
const icAnton = (s, pid) => { const p = getPlayer(s, pid), id = p.deck[p.deck.length - 1]; return id && deckTopMark(s, pid, pid, id, 'antonidas') ? id : 0; };
function icAntonHand(s, pid) { const id = icAnton(s, pid), p = getPlayer(s, pid); if (!id) return; p.deck.pop(); p.hand.push(makeCardInst(id, false, p.deckOwner || p.id)); L(s, tr`${p.hero.name} nimmt ${CARDS[id].name} auf die Hand.`, '', pid); }
function icAntonRes(s, pid) { const id = icAnton(s, pid); if (id && CARDS[id].type === 'Quest') q(s, { op: 'call', k: 'E:extraRes16', a: { pid, id, exh: false, src: 'Staff of Antonidas' }, v: 1 }); }
DECKTOP_PLAY.push((s, pid, owner, id) => deckTopMark(s, pid, owner, id, 'antonidas') && !['Quest', 'Location', 'Hero', 'Event'].includes(CARDS[id].type) ? { free: true } : null);

// ---------------------------------------------------------------- Allies des Lich King
const icEnter = (id, fn) => ({ enter: (s, c, pid) => trig(s, { id, k: 'go', a: { pid, uid: c.uid } }), k: { go: fn } });
FX[IC.MARROW] = { leave: (s, snap, dest, info) => { if (info.destroyed) trig(s, { id: IC.MARROW, k: 'storm', a: { pid: snap.wasCtrl, uid: snap.uid } }); },
    k: { storm: (s, a) => icFoes(s, a.pid).forEach(i => icDmg(s, a.uid, a.pid, heroOf(s, i).uid, icGyAllies(s, i), 'Melee')) } };   // "its controller's graveyard": Friedhof des jeweiligen Helden
FX[IC.DEATHW] = icEnter(IC.DEATHW, (s, a) => opposingChars(s, a.pid).forEach(c => icDmg(s, a.uid, a.pid, c.uid, 2, 'Frost')));
FX[IC.SAUR] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? src.damage || 0 : 0 } };
FX[IC.ROT] = { on: { startOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: IC.ROT, k: 'go', a: { pid, uid: c.uid, o: d.pid } }); } },
    k: { go: (s, a) => { const p = getPlayer(s, a.o); if (!p.out) partyOf(p).forEach(c => icDmg(s, a.uid, a.pid, c.uid, 1, 'Nature')); } } };
FX[IC.FESTER] = icEnter(IC.FESTER, (s, a) => oppHeroes(s, a.pid).forEach(h => icDmg(s, a.uid, a.pid, h.uid, 5, 'Shadow')));
// Würfeln und der Schaden sind zwei Auslöser ("When you roll a die this way, …")
FX[IC.PUTR] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: IC.PUTR, k: 'roll', a: { pid, uid: c.uid } }); } },
    k: { roll: (s, a) => rollD6(s, 'Professor Putricide', IC.PUTR + ':rolled', a, { [a.pid]: 6 }),
        rolled: (s, a) => { L(s, tr`Professor Putricide: gewürfelt ${a.roll}.`, '', a.pid); pushTrig(s, a.pid, IC.PUTR, [{ op: 'trig', id: IC.PUTR, k: 'hit', a: { pid: a.pid, uid: a.uid, n: a.roll } }], a.uid); },
        hit: (s, a) => mustPick(s, a.pid, tr`Professor Putricide: Wer bekommt ${a.n} Naturschaden?`, 'Professor Putricide', targetCands(s, a.pid, { char: true }), 'E:doDmg', { src: a.uid, pid: a.pid, amt: a.n, dt: 'Nature' }, u => icHitVal(s, a.pid, u, a.n)) } };
// Blood Prince Council: die beiden anderen aus Deck oder Hand; "lose and can't have powers" über NO_POWERS/KW_LOST (dürfen active() nicht aufrufen)
const icPrince = (id, others) => icEnter(id, (s, a) => { const p = getPlayer(s, a.pid); s._hidden = true;
    for (const o of others) { if (p.deck.includes(o)) { icDeckToPlay(s, a.pid, [o]); continue; }
        const c = p.hand.find(x => x.id === o); if (c) { p.hand.splice(p.hand.indexOf(c), 1); evt(s, 'handLeft', { pid: a.pid, uid: c.uid }); putIntoPlay(s, c, a.pid); } }
    shuffleInPlace(p); });
FX[IC.VAL] = icPrince(IC.VAL, [IC.KEL, IC.TAL]);
FX[IC.KEL] = icPrince(IC.KEL, [IC.VAL, IC.TAL]);
FX[IC.TAL] = icPrince(IC.TAL, [IC.VAL, IC.KEL]);
const icMute = (s, c) => {
    if (!isIce(s) || !c || c.type === 'Hero') return false;
    const id = isEquip(c) ? IC.KEL : c.type === 'Ability' ? IC.TAL : isAllyLike(c) ? IC.VAL : 0; if (!id) return false;
    if (!allPl(s).some(p => p.allies.some(a => a.id === id))) return false;
    const pid = ctrlOf(s, c); if (!pid) return false;
    return foePids(s, pid).some(i => getPlayer(s, i).allies.some(a => a.id === id && !polymorphed(s, a) && !hasTM(s, a, 'noPowers')));
};
NO_POWERS.push(icMute); KW_LOST.push(icMute);
// Blood-Queen Lana'thel: jeder Gegner wählt der Reihe nach, dann wechseln alle gewählten Allies zugleich
FX[IC.LANA] = icEnter(IC.LANA, (s, a) => q(s, { op: 'call', k: IC.LANA + ':next', a: { pid: a.pid, order: turnOrderFrom(s, a.pid).filter(i => isFoePid(s, a.pid, i) && alliesOf(getPlayer(s, i)).length), got: [] } }));
Object.assign(FX[IC.LANA].k, {
    next: (s, a) => { if (!a.order.length) { a.got.forEach(u => { const c = findCharacter(s, u); if (c) changeControl(s, c, a.pid); }); return; }
        const who = a.order[0], rest = { ...a, order: a.order.slice(1) }, l = alliesOf(getPlayer(s, who)).map(c => c.uid); if (!l.length) { FX[IC.LANA].k.next(s, rest); return; }
        mustPick(s, who, tr("Blood-Queen Lana'thel: Welchen deiner Allies bekommt der Lich King?"), "Blood-Queen Lana'thel", l, IC.LANA + ':took', rest, u => -cardValue(s, findCharacter(s, u))); },
    took: (s, a, v) => q(s, { op: 'call', k: IC.LANA + ':next', a: { ...a, got: v ? [...a.got, v] : a.got } }) });
FX[IC.VALI] = { enterDamage: 3, aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.uid, atkBlock: (s, src, sp, att, d) => d.uid === src.uid },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: IC.VALI, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.damage > 0) drawCards(s, getPlayer(s, a.pid), 1); } } };
FX[IC.SIND] = { aura: { attackOnlyAll: (s, src, sp, att) => isFoePid(s, sp, ctrlOf(s, att)) ? src.uid : 0 } };
FX[IC.GHOUL] = { playFromGySelf: true };
FX[IC.HORROR] = {};
FX[IC.VALKYR] = icEnter(IC.VALKYR, (s, a) => mayPick(s, a.pid, tr("Val'kyr Shadowguard: Welchen Ally zerstören?"), "Val'kyr Shadowguard", targetCands(s, a.pid, { ally: true }), 'E:optDestroy', {}, u => { const c = findCharacter(s, u); return isFoePid(s, a.pid, ctrlOf(s, c)) ? 1 + cardValue(s, c) : -5 - cardValue(s, c); }));
FX[IC.SPIRIT] = { leave: (s, snap, dest, info) => { if (info.destroyed) trig(s, { id: IC.SPIRIT, k: 'burst', a: { pid: snap.wasCtrl, uid: snap.uid } }); },
    k: { burst: (s, a) => mustPick(s, a.pid, tr('Vile Spirit: Wer bekommt 5 Schattenschaden?'), 'Vile Spirit', targetCands(s, a.pid, { char: true }), 'E:doDmg', { src: a.uid, pid: a.pid, amt: 5, dt: 'Shadow' }, u => icHitVal(s, a.pid, u, 5)) } };

// ---------------------------------------------------------------- Lich King Abilities ("the Lich King deals …": Held des Spielers der Fähigkeit)
FX[IC.DEFILE] = { resolve: (s, it) => icFoes(s, it.pl).forEach(i => { q(s, { op: 'call', k: 'E:discard', a: { pid: i, n: 1, src: 'Defile' } }); q(s, { op: 'call', k: 'E:icDown', a: { pid: i } });
    q(s, { op: 'call', k: 'E:playerDestroys', a: { pid: i, kind: 'ability', src: 'Defile' } }); q(s, { op: 'call', k: 'E:playerDestroys', a: { pid: i, kind: 'equipment', src: 'Defile' } }); }) };
EK.icDown = (s, a) => nxTurnOne(s, a.pid, 'Defile', false);
FX[IC.INFEST] = { slots: slotAlly(tr('Welcher Ally bekommt 3 Schattenschaden?'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'shadowBolt', turn: s.turn }); heroDmg(s, it.pl, t.uid, 3, 'Shadow'); } };   // TM wie Shadow Bolt
FX[IC.PLAGUE] = { slots: (s, pid) => [{ label: tr('Welcher Held bekommt Necrotic Plague?'), cands: targetCands(s, pid, { hero: true }), harm: true, ai: u => { const c = findCharacter(s, u), i = ctrlOf(s, c); return isFoePid(s, pid, i) ? 3 + icGyAllies(s, i) : -9; } }], resolve: (s, it) => { it.attachTo = T(it)[0]; },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: IC.PLAGUE, k: 'tick', a: { pid, uid: c.uid, h: c.attachedTo } }); } },
    k: { tick: (s, a) => { const h = findCharacter(s, a.h), n = h ? icGyAllies(s, ctrlOf(s, h)) : 0; if (n) heroDmg(s, a.pid, a.h, n, 'Shadow', { abilityId: IC.PLAGUE, abilityUid: a.uid }); } } };
FX[IC.PAIN] = { aura: { atk: (s, src, sp, c, ctx) => isChar(c) && ctx && ctx.attacking && isFoePid(s, sp, ctrlOf(s, c)) ? -2 : 0 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: IC.PAIN, k: 'end', a: { pid, uid: c.uid } }); } },
    k: { end: (s, a) => { const c = findCharacter(s, a.uid); if (c && destroy(s, c)) oppHeroes(s, a.pid).forEach(h => heroDmg(s, a.pid, h.uid, 4, 'Shadow', { abilityId: IC.PAIN, abilityUid: a.uid })); } } };
FX[IC.QUAKE] = { resolve: (s, it) => { icFoes(s, it.pl).forEach(i => { const p = getPlayer(s, i); [...partyOf(p), ...p.hero.weapons, ...p.hero.armors].forEach(c => exhaust(s, c)); p.resources.forEach(r => { r.exhausted = true; }); });
        oppAbilities(s, it.pl).forEach(o => exhaust(s, o)); } };
// Raging Spirit: der Wirt steht erst nach der Wahl fest – die Fähigkeit liegt so lange noch in E:placeAbility (ohne Ally: Friedhof)
FX[IC.RAGING] = { modePrompt: tr('Raging Spirit: Wer zeigt seine Hand?'), modes: (s, pid) => [{ label: tr('Gegner'), v: oppPid(s, pid), plFoe: true, ai: (s2, i) => Math.min(5, getPlayer(s2, i).hand.length) }],
    resolve: (s, it) => { const o = it.mode || oppPid(s, it.pl); showHand(s, it.pl, o, 'Raging Spirit'); q(s, { op: 'call', k: IC.RAGING + ':pick', a: { pid: it.pl, o, uid: it.card.uid } }); },
    aura: { assault: (s, src, sp, c) => src.attachedTo === c.uid ? 2 : 0 },
    k: { pick: (s, a) => { const l = getPlayer(s, a.o).hand.filter(c => isAllyCard(CARDS[c.id])); if (!l.length) return;
            ask(s, { pid: a.pid, prompt: tr('Raging Spirit: Welcher Ally kommt unter deiner Kontrolle ins Spiel?'), src: 'Raging Spirit', opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: (c.cost || 0) + (c.atk || 0) / 2 })), k: IC.RAGING + ':put', a }); },
        put: (s, a, v) => { const p = getPlayer(s, a.o), c = p.hand.find(x => x.uid === v); if (!c) return; p.hand.splice(p.hand.indexOf(c), 1); c.owner = c.owner || p.id; evt(s, 'handLeft', { pid: p.id, uid: c.uid });
            for (const st of [...(s.queue || []), ...(s._batch || [])]) if (st.k === 'E:placeAbility' && st.a.it.card.uid === a.uid) st.a.it.attachTo = c.uid;
            putIntoPlay(s, c, a.pid); } } };
FX[IC.WINTER] = { enterCounters: { frozen: 4 }, on: { cardPlayed: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: IC.WINTER, k: 'hit', a: { pid, uid: c.uid, o: d.pid } }); } },
    k: { hit: (s, a) => { const h = heroOf(s, a.o); if (!getPlayer(s, a.o).out) heroDmg(s, a.pid, h.uid, 5, 'Frost', { abilityId: IC.WINTER, abilityUid: a.uid });
        const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, 'frozen', 1); if (!((c.counters || {}).frozen > 0)) destroy(s, c); } } };
FX[IC.REAPER] = { slots: (s, pid) => [{ label: tr('Welche Karte unterbrechen?'), cands: chainCards(s, () => true), harm: true, ai: u => { const i = s.chain.find(x => x.card && x.card.uid === u); return i && isFoePid(s, pid, i.pl) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0], x = (s.chain || []).find(i => i.card && i.card.uid === u); if (!x || x.interrupted || (FX[x.card.id] || {}).noInterrupt || NO_INTERRUPT.some(f => f(s, x)) || !interruptUid(s, u)) return;
        const h = heroOf(s, it.pl); heal(s, h.uid, h.uid, (x.card.cost || 0) + (x.card.xCost ? x.x || 0 : 0)); } };   // X zählt auf der Kette zu den Kosten

// ---------------------------------------------------------------- Lich King Events
onEvt('died', (s, d) => { if (!isIce(s) || !d.snap || !isAllyCard(CARDS[d.snap.id] || d.snap)) return; const m = s.raid.icDied; s.raid.icDied = { turn: s.turn, n: m && m.turn === s.turn ? m.n + 1 : 1 }; });
onEvt('damaged', (s, d) => { if (!isIce(s) || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero') return; const m = s.raid.icHurt, l = m && m.turn === s.turn ? m.l : []; if (!l.includes(t.uid)) s.raid.icHurt = { turn: s.turn, l: [...l, t.uid] }; });
const icDiedN = s => { const m = (s.raid || {}).icDied; return m && m.turn === s.turn ? m.n : 0; };
const icHurtN = (s, pid) => { const m = (s.raid || {}).icHurt; return m && m.turn === s.turn ? oppHeroes(s, pid).filter(h => m.l.includes(h.uid)).length : 0; };
FX[IC.ASHES] = { reward: (s, pid) => { const n = icDiedN(s); if (n) drawCards(s, getPlayer(s, pid), n); } };
FX[IC.FALLEN] = { reward: (s, pid) => { const n = icHurtN(s, pid); if (n) drawCards(s, getPlayer(s, pid), n); } };
FX[IC.JUSTICE] = { reward: (s, pid) => { icFoes(s, pid).forEach(i => millN(s, i, 5)); drawCards(s, getPlayer(s, pid), 2); } };
FX[IC.KING] = { reward: (s, pid) => drawCards(s, getPlayer(s, pid), 1) };
FX[IC.SERVANTS] = { questCond: onMyTurnQ, reward: (s, pid) => EK.icServ(s, { pid, got: [] }) };
EK.icServ = (s, a) => { const l = getPlayer(s, a.pid).graveyard.filter(c => !a.got.includes(c.uid)); if (a.got.length >= 2 || !l.length) { a.got.forEach(u => fromGyToHand(s, u)); return; }
    ask(s, { pid: a.pid, prompt: tr`Servants of Undeath: Welche Karte aus dem Friedhof kommt auf die Hand? (${a.got.length + 1}/2)`, src: 'Servants of Undeath', opts: [...l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: c.id === IC.GHOUL ? 0.5 : 1 + (c.cost || 0) })), { label: tr('Fertig'), v: 0, ai: 0 }], k: 'E:icServDo', a, auto: false, noSim: true }); };
EK.icServDo = (s, a, v) => { if (v) { q(s, { op: 'call', k: 'E:icServ', a: { ...a, got: [...a.got, v] } }); return; } a.got.forEach(u => fromGyToHand(s, u)); };

// ---------------------------------------------------------------- KI-Bewertung: was die allgemeine Bewertung nicht sieht
const IC_W = { fury: 260, res: 7, flip: { [IC.SYL]: 14, [IC.TIRION]: 14, [IC.JAINA]: 12 }, race: 3 };
function iceEval(s, pid) {
    const lk = bossP(s), h = lk.hero, boss = isBoss(s, pid); let r = 0;                   // aus Sicht der Raider
    if (h.flipped) { r -= IC_W.fury; r -= IC_W.race * Math.max(0, hpOf(s, h) - (h.damage || 0)); }   // Fury of Frostmourne: ein Boss-Zug bleibt – nur noch sein Leben zählt
    else r -= IC_W.res * Math.max(0, Math.min(10, lk.resources.length) - 8);              // die allgemeine Bewertung zählt Ressourcen nur bis 8 voll
    for (const i of foePids(s, lk.id)) { const x = getPlayer(s, i).hero; if (x.flipped) r += IC_W.flip[x.id] || 0; }
    for (const o of lk.ongoing) if (o.id === IC.PLAGUE && o.attachedTo) { const t = findCharacter(s, o.attachedTo); if (t) r -= 2 * Math.min(6, icGyAllies(s, ctrlOf(s, t))); }
    return boss ? -r : r;
}
