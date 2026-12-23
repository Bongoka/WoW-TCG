// ============================================================================
// RAID: Black Temple (DOM-frei). Regeln: Raid Rules R500–R505 (docs/wow_raid_rules.txt), Regelheft „You Are Not Prepared!“,
// Kartentexte docs/wow_ocr_black_temple_raid.txt. Set 101 "black temple raid": IDs 36600 + Kartennummer, Tokens 36700 + Token-Nummer (1–7).
// Die im normalen Spiel erlaubten Karten (11–19, 29–42) bleiben Set 33 (cards17.js/cardfx17.js: 3323–3331, 3341–3354).
// Ablauf: neun Bosse nacheinander, kein Zurücksetzen. Jeder Boss legt verdeckte Events in seine Ressourcenreihe, dazu jeden Zug einen Minion
// (mcMinion, raid_mc.js). Stirbt er (btBossDown): offene Events weg, verdeckte Events einzeln auf die Kette (btNextEvent), dann kommen die
// Minions als Allies zusammen mit dem nächsten Boss (btBossIn). Der besiegte Boss bleibt so lange als raidGone stehen ("your hero", R502.1a;
// Regeln dafür in raid_mc.js). Offene Events und Betrayer Events liegen in der Bonus-Zone p.strand (im Spiel, für Raider unerreichbar).
// Spieler merkt sich der Raid über Plätze oder Karten-uids, nie über Spieler-IDs (Hotseat/Online tauschen die IDs).
// ============================================================================
const BT = { SET: 101, BASE: 36600, TOK: 36700 };
const btId = n => BT.BASE + n, btTk = n => BT.TOK + n;
const BT_B = { NAJ: btId(1), SUP: btId(2), AKAMA: btId(3), TERON: btId(4), GURT: btId(5), SHRINE: btId(6), ESS: btId(7), SHAH: btId(8), COUNCIL: btId(9), BETR: btId(10) };
const BT_ORDER = [0, BT_B.NAJ, BT_B.SUP, BT_B.AKAMA, BT_B.TERON, BT_B.GURT, BT_B.SHRINE, BT_B.SHAH, BT_B.COUNCIL, BT_B.BETR];   // Index = Boss-Nummer
const BT_T = { CHAN: btTk(1), CONS: btTk(2), FRAG: btTk(3), GATH: btTk(4), ZER: btTk(5), MAL: btTk(6), VERAS: btTk(7) };
const BT_COUNCIL = [BT_T.GATH, BT_T.ZER, BT_T.MAL, BT_T.VERAS];
const BT_EVENTS_N = [0, 0, 1, 2, 2, 3, 3, 3, 4, 5];                                      // R502.2b: Events je Boss
const BT_THREAT = [0, 4, 5, 6, 7, 8, 9, 10, 0, 0];                                       // R504.2: Threat Level (0 = keiner)
const BT_TOKENS = { 3: Array(6).fill(BT_T.CHAN), 6: Array(3).fill(BT_T.FRAG), 8: BT_COUNCIL };   // Regelheft S. 8/11 (die Tabelle R502 ist verrutscht)
// "+N ATK while attacking" je Seite [vorn, hinten]; Gurtogg hinten und Essence of Anger: eigene Regeln (STAT_MODS)
const BT_ATK = { [BT_B.NAJ]: [0, 2], [BT_B.SUP]: [2, 0], [BT_B.AKAMA]: [0, 3], [BT_B.TERON]: [4, 2], [BT_B.GURT]: [5, 0], [BT_B.SHRINE]: [0, 15], [BT_B.ESS]: [5, 5], [BT_B.SHAH]: [4, 7], [BT_B.BETR]: [10, 10] };

// ---------------------------------------------------------------- Kartendaten (Texte wortgleich aus docs/wow_ocr_black_temple_raid.txt)
(function () {
    const R = { set: BT.SET, rarity: 'Uncommon', raidOnly: true, noTest: true, scanOnly: true };
    const put = (id, d) => Object.defineProperty(CARDS, id, { value: d, enumerable: false, writable: true, configurable: true });   // nicht im Deck-Builder, in Boostern, in den Kartentests
    const hide = id => { const v = CARDS[id]; delete CARDS[id]; put(id, v); };
    // [Nummer, Name, Kosten, Typzeile, Text, Rückseite]
    const DATA = [
        [1, "High Warlord Naj'entus", null, "Boss Hero 1 — Naga Traitor, Threat 4", "Immune (Can't be attacked, damaged, or targeted.) <p> At the end of your turn, put a spine counter on target opposing hero, and Naj'entus deals 2 melee damage to it. <p> (2), Exhaust a hero or ally in your party with no spine counters >>> Remove all spine counters from all characters and flip Naj'entus. Only an opponent can use this power, and only on his turn.", "When Naj'entus flips to this side, he deals 2 frost damage to each opposing hero. <p> Naj'entus has +2 ATK while attacking."],
        [2, "Supremus", null, "Boss Hero 2 — Abyssal Demon Traitor, 1 Event, Threat 5, 6 Health", "Supremus has +2 ATK while attacking. <p> When Supremus deals combat damage to a hero or ally, he may also deal that much melee damage to another target hero or ally. <p> At the end of your turn, flip Supremus.", "At the start of your turn, choose a random opponent, and Supremus deals 2 fire damage to each hero and ally in his party. <p> At the end of your turn, flip Supremus."],
        [3, "Shade of Akama", null, "Boss Hero 3 — Broken Traitor, 2 Events, Threat 6", "Immune (Can't be attacked, damaged, or targeted.) <p> At the start of your turn, Shade of Akama deals 1 melee damage to target opposing hero or ally for each Ashtongue Channeler in your party. <p> When the last Ashtongue Channeler leaves your party, flip Shade of Akama.", "Shade of Akama has +3 ATK while attacking. <p> At the start of your turn, choose an opposing hero. Shade of Akama has an additional +3 ATK while attacking that hero this turn. When that hero is destroyed this turn, destroy all opposing heroes."],
        [4, "Teron Gorefiend", null, "Boss Hero 4 — Undead Death Knight Traitor, 2 Events, Threat 7, 13 Health", "Teron has +4 ATK while attacking. <p> At the end of your turn, put four Shadowy Constructs into play and choose a non-ghost opponent. That player becomes a ghost until Teron flips or is destroyed. <p> When the last Shadowy Construct leaves your party, flip Teron. <p> At the start of your turn, you win the game if all opponents are ghosts. (See ghost rules.)", "Teron has +2 ATK while attacking. <p> At the end of your turn, choose a random opponent, and Teron deals 1 shadow damage to each hero and ally in that opponent's party for each of your resources."],
        [5, "Gurtogg Bloodboil", null, "Boss Hero 5 — Mutated Fel Orc Traitor, 3 Events, Threat 8, 15 Health", "Gurtogg has +5 ATK while attacking. <p> At the end of your turn, destroy up to five non-[Melee] allies and flip Gurtogg.", "Untargetable <p> At the start of your turn, choose a random opposing hero, and it heals 5 damage from itself. Gurtogg can attack only that hero and has +15 ATK while attacking this turn. <p> At the end of your turn, flip Gurtogg."],
        [6, "Shrine of Lost Souls", null, "Boss Hero 6 — Shrine Traitor, 3 Events, Threat 9", "Immune (Can't be attacked, damaged, or targeted.) <p> When the last Soul Fragment leaves your party, flip Shrine of Lost Souls.", "Essence of Suffering has +15 ATK while attacking. <p> Opposing heroes and allies are protectors. <p> If Essence of Suffering would be destroyed, swap it with Essence of Desire instead. (This is not a new hero.)"],
        [7, "Essence of Anger - Essence of Desire", null, "Boss Hero 6 — Essence Traitor, Threat 9, 10 Health", "At the start of your turn, put five anger counters on Essence of Anger. <p> Essence of Anger has +X ATK while attacking, where X is 5 plus the number of anger counters. <p> Remove an anger counter >>> Essence of Anger deals 1 melee damage to target ally.", "Essence of Desire has +5 ATK while attacking. <p> When Essence of Desire is dealt damage, it deals that much melee damage to its source. <p> If Essence of Desire would be destroyed, remove all damage from it and flip it instead."],
        [8, "Mother Shahraz", null, "Boss Hero 7 — Shivan Demon Traitor, 3 Events, Threat 10, 20 Health", "Shahraz has +4 ATK while attacking. <p> When Shahraz deals combat damage to a hero or ally, she also deals that much melee damage to each of up to two other target heroes and/or allies. <p> When Shahraz is dealt damage, flip her if she has 15 or more damage.", "Shahraz has +7 ATK while attacking. <p> (1) >>> Shahraz deals 1 shadow damage to each opposing hero and ally."],
        [9, "The Illidari Council", null, "Boss Hero 8 — Council Traitor, 4 Events", "Immune (Can't be attacked, damaged, or targeted.) <p> Council Members can't leave your party. <p> When the last Council Member is dealt fatal damage, flip The Illidari Council and remove all four Council Members from the game. <p> (4) >>> Destroy all opposing abilities.", "When The Illidari Council flips to this side, destroy it and say, \"YOU ARE NOT PREPARED!\""],
        [10, "The Betrayer", null, "Boss Hero 9 — Night Elf Demon Demonhunter Traitor, 5 Events, 50 Health", "The Betrayer has +10 ATK while attacking. <p> [Activate] >>> The Betrayer heals 15 damage from itself. <p> At the end of your turn, flip The Betrayer.", "The Betrayer has +10 ATK while attacking. <p> [Activate] >>> The Betrayer deals 3 shadow damage to each opposing hero and ally. <p> At the end of your turn, flip The Betrayer."],
        [20, "Aura of Desire", "1", "Ability — Black Temple, Aura (1)", "Ongoing: [Activate], Discard a card >>> Your hero deals 2 shadow damage to target ally. <p> [Activate], Discard two cards >>> Destroy target ability or equipment. <p> [Activate], Discard five cards >>> Destroy all opposing abilities, allies, and equipment."],
        [21, "Aura of Suffering", "2", "Ability — Black Temple, Aura (1)", "Ongoing: Opposing heroes and allies can't be healed."],
        [22, "Eye Blast", "1", "Ability — Black Temple", "Ongoing: Destroy Eye Blast >>> Destroy target ability, ally, or equipment."],
        [23, "Fel Rage", "2", "Instant Ability — Black Temple", "Choose one: Draw three cards; or discard your hand and draw five cards."],
        [24, "Fixate", "1", "Instant Ability — Black Temple", "Your hero has +3 ATK, and combat damage that it would deal is unpreventable this turn."],
        [25, "Parasitic Shadowfiend", "1", "Instant Ability — Black Temple", "Interrupt target ability, ally, or equipment card."],
        [26, "Prismatic Shield", "1", "Instant Ability — Black Temple", "This turn, if a hero or ally in your party would be dealt damage, prevent 3 of it."],
        [27, "Sinful Beam", "X", "Ability — Black Temple", "Your hero deals X shadow damage to target opposing hero or ally and each other opposing hero and ally with the same class as that character."],
        [28, "Wicked Beam", "X", "Ability — Black Temple", "Your hero deals X shadow damage to target opposing hero or ally and each other opposing hero and ally with the same race as that character."],
        [43, "You Are Not Prepared!", null, "Event 1", "Choose one: Destroy all opposing abilities, allies, and equipment with cost 2 or less; or destroy all opposing abilities, allies, and equipment with cost 6 or more."],
        [44, "You Are Not Prepared!", null, "Event 2", "Draw X cards, where X is the current Boss number."],
        [45, "You Are Not Prepared!", null, "Event 3", "Put the top two cards of the Minion deck into play face up."],
        [46, "You Are Not Prepared!", null, "Event 4", "Each opponent turns one of his face-up resources face down."],
        [47, "You Are Not Prepared!", null, "Event 5", "Choose \"ability,\" \"ally,\" or \"equipment.\" Target player destroys all cards of that kind he controls."],
        [48, "You Are Not Prepared!", null, "Event 6", "Target up to two opposing allies. Roll a die. If it's even, destroy the first of them. If it's odd, destroy both of them."],
        [49, "You Are Not Prepared!", null, "Event 7", "Ongoing: [Activate] >>> You pay (2) less to play your next ability this turn."],
        [50, "You Are Not Prepared!", null, "Event 8", "Ongoing: Each opposing weapon has -2 ATK. <p> Each opposing armor has -2 DEF."],
        [51, "You Are Not Prepared!", null, "Event 9", "Each opponent destroys an ability, ally, or equipment he controls."],
        [52, "You Are Not Prepared!", null, "Event 10", "Target up to two opposing equipment. Roll a die. If it's even, destroy the first of them. If it's odd, destroy both of them."],
        [53, "You Are Not Prepared!", null, "Event 11", "Target up to two opposing abilities. Roll a die. If it's even, destroy the first of them. If it's odd, destroy both of them."],
        [54, "You Are Not Prepared!", null, "Event 12", "Each opponent discards his hand, then draws a card for each card discarded this way."],
        [55, "You Are Not Prepared!", null, "Event 13", "Put up to two ability cards with different names from your graveyard into hand."],
        [56, "You Are Not Prepared!", null, "Event 14", "Ongoing: [Activate] >>> Exhaust target ally."],
        [57, "You Are Not Prepared!", null, "Event 15", "Remove all cards in opposing graveyards from the game."],
        [58, "You Are Not Prepared!", null, "Event 16", "Roll two dice. If you roll 6 or less, your hero deals that much melee damage to an opposing hero. If you roll 8 or more, your hero deals that much melee damage to an opposing ally."],
        [59, "You Are Not Prepared!", null, "Event 17", "Your hero deals 2 melee damage to each opposing hero and ally."],
        [60, "You Are Not Prepared!", null, "Event 18", "You may destroy target ability, ally, or equipment. <p> Ongoing: When an opponent plays an ability, ally, or equipment, interrupt it and destroy this event."],
        [61, "You Are Not Prepared!", null, "Event 19", "Ongoing: Opponents can't draw cards. <p> At the start of your turn, each opponent puts the top card of his deck into hand."],
        [62, "You Are Not Prepared!", null, "Event 20", "Ongoing: When any hero is destroyed, destroy target ability, ally, or equipment."],
        [63, "You Are Not Prepared!", null, "Event 21", "Target an opposing ability, ally, or equipment. Remove all opposing cards in play with the same name as that card from the game."],
        [64, "You Are Not Prepared!", null, "Event 22", "Ongoing: Opposing cards enter play exhausted."],
        [65, "You Are Not Prepared!", null, "Event 23", "Ongoing: Destroy this event >>> Put the top card of the Minion deck into your resource row face down and ready."],
        [66, "Demonic Fireball", null, "Betrayer Event 1", "Choose an opponent, and he chooses one: The Betrayer deals 5 fire damage to that player's hero; or The Betrayer deals 15 fire damage to a raiding hero of that player's choice. <p> Ongoing: (2) >>> The Betrayer deals 1 fire damage to target opposing hero."],
        [67, "Draw Soul", null, "Betrayer Event 2", "Each opponent destroys an ally in his party. <p> Ongoing: Opposing heroes have -5 health."],
        [68, "Flame Crash", null, "Betrayer Event 3", "Choose a number greater than 0, and destroy all opposing cards in play with that cost. <p> Ongoing: At the start of your turn, if you control five Betrayer events, The Betrayer deals 20 fire damage to each opposing hero."],
        [69, "Shadow Demons", null, "Betrayer Event 4", "Exhaust up to four target heroes and/or allies, and each of them can't ready during its controller's next ready step. <p> Ongoing: (3), [Activate] >>> You may put a Traitor ally card from your graveyard or collection into play."],
        [70, "Flames of Azzinoth", null, "Betrayer Event 5", "The Betrayer deals 5 fire damage to each of two target opposing heroes and/or allies. <p> Ongoing: [Activate] >>> Draw a card."],
    ];
    const HP = { 1: 5, 2: 6, 3: 7, 4: 13, 5: 15, 6: 10, 7: 10, 8: 20, 9: 0, 10: 50 };
    const X = { 6: { backName: 'Essence of Suffering' }, 7: { name: 'Essence of Anger', backName: 'Essence of Desire', imgName: 'Essence of Anger - Essence of Desire' } };
    const ONGOING_EV = new Set([49, 50, 56, 60, 61, 62, 64, 65]);
    for (const [num, name, cost, typeLine, text, back] of DATA) {
        const id = btId(num);
        if (num <= 10) {
            const race = /— (.*?) Traitor/.exec(typeLine)[1];
            H(id, name, HP[num], null, 'Neutral', 'Traitor', text);
            Object.assign(CARDS[id], { num, ...R, rarity: 'Rare', boss: true, bossNo: +/Boss Hero (\d)/.exec(typeLine)[1], race, heroTypes: race.split(' '), backText: back, atkType: 'Melee', typeLine, ...(X[num] || {}) });
        } else if (num < 43) {
            Ab(id, name, cost === 'X' ? 0 : +cost, null, null, text, { num, ...R, typeLine, instant: /^Instant/.test(typeLine), ongoing: /^Ongoing:/.test(text), ...(cost === 'X' ? { xCost: true } : {}), ...(/Aura \(1\)/.test(typeLine) ? { limitTags: { Aura: 1 } } : {}) });
        } else put(id, { id, name, type: 'Event', cost: 0, text, num, ...R, raidEvent: true, btBetrayer: num >= 66, btOngoing: num >= 66 || ONGOING_EV.has(num), typeLine });
        if (num < 43) hide(id);
    }
    // Ally-Tokens (Werte und Texte von den gedruckten Karten, Bilder: Scans Nr. 101–107; das Regelheft schreibt beim Channeler noch "can't attack", die Karte nicht)
    const tk = (n, name, atk, hp, atkType, race, klass, of, text, x = {}) => put(btTk(n), { id: btTk(n), name, type: 'Ally', cost: 0, atk, hp, atkType, faction: 'Neutral', race, allyClass: klass || null, allyTypes: [...race.split(' '), ...(klass ? [klass] : [])], text, num: 100 + n, ...R, rarity: 'Common', isToken: true, btTok: true, typeLine: `Ally Token — ${race}${klass ? ' ' + klass : ''}, ${of}`, ...x });
    tk(1, 'Ashtongue Channeler', 0, 1, 'Shadow', 'Broken', '', 'Shade of Akama: 6', "(1), Destroy Ashtongue Channeler >>> Draw a card.", { allyTypes: ['Broken', 'Channeler'] });
    tk(2, 'Shadowy Construct', 2, 1, 'Melee', 'Shadowy Construct', '', 'Ghost Construct', "When Teron Gorefiend is destroyed, destroy Shadowy Construct. <p> (This ally is a ghost, but it can attack only non-ghosts. See ghost rules.)");
    tk(3, 'Soul Fragment', 3, 1, 'Melee', 'Soul Fragment', '', 'Shrine of Lost Souls: 3', 'Ferocity <p> When Soul Fragment is destroyed, draw a card.', { ferocity: true });
    const C = 'Illidari Council Member: 4';
    tk(4, 'Gathios the Shatterer', 5, 3, 'Holy', 'Blood Elf', 'Paladin', C, 'Protector <p> If Gathios would be dealt damage, prevent all but 1 of it.', { protector: true, council: true });
    tk(5, 'High Nethermancer Zerevor', 4, 4, 'Arcane', 'Blood Elf', 'Mage', C, "At the start of your turn, Zerevor deals 3 arcane damage to each hero and ally in target player's party.", { council: true });
    tk(6, 'Lady Malande', 2, 5, 'Holy', 'Blood Elf', 'Priest', C, 'At the start of your turn, Malande heals 3 damage from target friendly ally.', { council: true });
    tk(7, 'Veras Darkshadow', 3, 2, 'Melee', 'Blood Elf', 'Rogue', C, 'Elusive, Untargetable <p> Veras must attack each turn if able.', { elusive: true, untargetable: true, council: true });
})();

// ---------------------------------------------------------------- Decks
// Standard: wie in der Box – 40 Main (18 Fähigkeiten), 28 Minions (14 × 2), 23 Events, 5 Betrayer Events. Stückzahlen im Main Deck
// vom Nutzer an der Box nachgezählt (22.12.2026): je 2×, die vier mit BT_MAIN3 (Nr. 22–25) je 3× (28 + 12 = 40); Minions je 2×.
const BT_AB = { GEYSER: 3323, NEEDLE: 3324, TIDAL: 3325, ANGER: 3326, CRUSH: 3327, HATEFUL: 3328, FELACID: 3329, DOOM: 3330, ARCING: 3331, DESIRE: btId(20), SUFFER: btId(21), EYE: btId(22), RAGE: btId(23), FIXATE: btId(24), PARA: btId(25), PRISM: btId(26), SINFUL: btId(27), WICKED: btId(28) };
const BT_MAIN3 = [BT_AB.EYE, BT_AB.RAGE, BT_AB.FIXATE, BT_AB.PARA];
const BT_ALL_MINIONS = []; for (let n = 29; n <= 42; n++) BT_ALL_MINIONS.push(3312 + n);
const btTimes = (o) => Object.entries(o).flatMap(([id, n]) => Array(n).fill(+id));
const BT_ALL_EVENTS = []; for (let n = 43; n <= 65; n++) BT_ALL_EVENTS.push(btId(n));
const BT_BETRAYER = [66, 67, 68, 69, 70].map(btId);
const BT_DECKS = {
    normal: { main: Object.values(BT_AB).flatMap(id => Array(BT_MAIN3.includes(id) ? 3 : 2).fill(id)), minion: BT_ALL_MINIONS.flatMap(id => [id, id]), event: BT_ALL_EVENTS.slice() },
    // Heroic Mode (Regelheft S. 13): Main bis 4× je Fähigkeit (mind. 40), Minions bis 4× (mind. 28), Events bis 2× (mind. 23)
    heroic: { main: [BT_AB.TIDAL, BT_AB.CRUSH, BT_AB.HATEFUL, BT_AB.FELACID, BT_AB.DOOM, BT_AB.EYE, BT_AB.RAGE, BT_AB.PARA, BT_AB.SINFUL, BT_AB.WICKED].flatMap(id => Array(4).fill(id)),
        minion: [3341, 3343, 3344, 3346, 3348, 3349, 3351].flatMap(id => Array(4).fill(id)),
        event: [43, 45, 47, 48, 51, 53, 59, 60, 63, 64, 65].flatMap(n => [btId(n), btId(n)]).concat(btId(44)) },
    // Epic Mode: beliebig viele Black-Temple-Karten und Traitor-Allies (Lady Vashj 5210, Prince Kael'thas 5213)
    epic: { main: [BT_AB.CRUSH, BT_AB.HATEFUL, BT_AB.EYE, BT_AB.RAGE, BT_AB.SINFUL, BT_AB.WICKED, BT_AB.PARA, BT_AB.TIDAL].flatMap(id => Array(5).fill(id)),
        minion: btTimes({ 5210: 4, 5213: 4, 3341: 6, 3343: 6, 3351: 6, 3346: 4 }), event: [43, 45, 47, 51, 59, 60, 63, 65].flatMap(n => Array(3).fill(btId(n))) },
};
const BT_MINION_SET = new Set([...BT_ALL_MINIONS, 5210, 5213]);

// ---------------------------------------------------------------- Zugriff
const isBt = s => !!(s && s.raid && s.raid.id === 'bt');
const btHero = s => bossP(s).hero;
const btLive = (s, id) => isBt(s) && !btHero(s).raidGone && btHero(s).id === id;
const btSide = (s, id, back) => btLive(s, id) && !!btHero(s).flipped === back;
const btFoe = (s, c) => { const p = c && ctrlOf(s, c); return !!p && isFoePid(s, s.raid.boss, p); };
const btRaiders = s => foePids(s, s.raid.boss);
const btReach = s => btRaiders(s).filter(i => !btApart(s, s.raid.boss, i));                // Gegner, mit denen der Boss-Spieler interagieren kann (keine Geister)
const btTokens = (s, id) => bossP(s).allies.filter(a => a.id === id);
const btFaceUp = s => (bossP(s).strand || []).filter(c => c.raidEvent);
const btEvN = (s, num) => isBt(s) ? btFaceUp(s).filter(c => c.id === btId(num)).length : 0;
const btImmuneNow = s => isBt(s) && !btHero(s).raidGone && !btHero(s).flipped && [BT_B.NAJ, BT_B.AKAMA, BT_B.SHRINE].includes(btHero(s).id) || btLive(s, BT_B.COUNCIL);
const btImmune = (s, c) => !!c && c.type === 'Hero' && isBt(s) && c === btHero(s) && btImmuneNow(s);
const btIsMinion = (s, c) => isBt(s) && !c.isToken && !c.btColl && c.owner === s.raid.boss && BT_MINION_SET.has(c.id);
const btRandPid = s => { const l = btReach(s); s._hidden = true; return l.length ? l[Math.floor(Math.random() * l.length)] : 0; };
const btQ = (s, k, a = {}) => q(s, { op: 'trig', k, a });
const btPlOk = (s, i) => !PLAYER_OPT_FILTER.some(f => f(s, i, s.raid.boss));
const btPlOpts = (s, ai) => btRaiders(s).filter(i => btPlOk(s, i)).map(i => nxPlOpt(s, i, ai(i)));
const btLeft = h => Math.max(0, (h.hp || 0) - (h.damage || 0));

RAIDS.bt = {
    id: 'bt', name: 'Black Temple', bossName: 'The Betrayer', order: 2.5, stages: 9, stageDraw: false, eventPhase: false, afterDraw: 'btAfterDraw', bossMulligan: true,
    bg: 'Darkmoon Faire Illidan 2009.webp', minRaiders: 1, maxRaiders: 5, recRaiders: 3,
    intro: "Neun Bosse von High Warlord Naj'entus bis zu Illidan, dem Betrayer – ohne Pause dazwischen: Jeder besiegte Boss deckt seine Events auf und lässt seine Minions als Allies frei. Threat Level: Mehr Ressourcen als erlaubt musst du am Zugende zerstören. Heroic: stärkere Boss-Decks, höchstens drei Raider. Epic: weder fair noch ausgewogen.",
    modes: { normal: { label: 'Normal', hint: 'Decks wie in der Box' }, heroic: { label: 'Heroic', hint: 'Stärkere Boss-Decks, höchstens drei Raider' }, epic: { label: 'Epic', hint: "Lady Vashj und Kael'thas als Minions" } },
    checkMode: (mode, n) => mode === 'heroic' && n > 3 ? tr('Heroic Mode: höchstens drei Raider.') : null,
    bossHero: () => BT_B.NAJ,
    get mainDeck() { return BT_DECKS.normal.main; },
    // R500: vier Decks mischen, Naj'entus im Spiel, der Raider links vom Boss beginnt, alle ziehen im ersten Draw-Step
    setup(s) {
        const p = bossP(s); s.raid.mode = this.modes[s.raid.mode] ? s.raid.mode : 'normal';
        const D = BT_DECKS[s.raid.mode];
        p.deck = shuffleDeck(D.main.slice());
        Object.assign(s.raid, { stage: 1, minion: shuffleDeck(D.minion.slice()), minionGy: [], events: shuffleDeck(D.event.slice()), eventGy: [], betrayer: shuffleDeck(BT_BETRAYER.slice()), ghosts: null, btNext: 0 });
        p.strand = []; p.hero.boss = true; p.hero.atkType = 'Melee';
        const first = s.pids.find(i => i !== s.raid.boss);
        s.activePlayer = first; s.lastTurnOf = { [first]: 1 }; s.pids.forEach(i => { if (i !== first) s.lastTurnOf[i] = 0; });
        s.firstDrawOk = true;                                                             // R500.4
    },
    begin(s) { s.phase = 'main'; drawCards(s, getPlayer(s, s.activePlayer), 1); },          // die Partie startet in der Aktionsphase des ersten Raiders
    // Restleben für die KI: aktueller Abschnitt ohne den sichtbaren Boss, dazu alle späteren Bosse
    hpReserve(s) {
        const h = btHero(s); let n = 0;
        for (let i = s.raid.stage + 1; i <= 9; i++) n += btStageHp(i);
        if (!h.raidGone) { if (h.id === BT_B.SHRINE) n += h.flipped ? 20 : 20 + 3 * btTokens(s, BT_T.FRAG).length; if (h.id === BT_B.ESS && h.flipped) n += 10;
            if (h.id === BT_B.COUNCIL) n += btCouncilLeft(s); if (h.id === BT_B.AKAMA && !h.flipped) n += btTokens(s, BT_T.CHAN).length; }
        return n;
    },
    status(s) {
        const h = btHero(s), t = BT_THREAT[s.raid.stage];
        return `${h.raidGone ? tr('Kein Boss') : h.name} (${s.raid.stage}/9)` + (t ? ` · Threat Level ${t}` : '') + (btLive(s, BT_B.COUNCIL) ? ` · ${tr`${bossP(s).allies.filter(a => a.council && a.btDown).length}/4 Council Members gefallen`}` : '')
            + ` · ${tr`${s.raid.events.length} Events`} · ${tr`${s.raid.minion.length} Minions`}`;
    },
    // "Bosses can be destroyed only by fatal damage."
    onBossFatal(s, p, fatal) {
        const h = p.hero;
        if (h.raidGone) return true;
        if (!fatal) { L(s, tr`${h.name} kann nur durch tödlichen Schaden zerstört werden.`, '', p.id); return true; }
        if (h.id === BT_B.SHRINE) { btToDesire(s); return true; }                              // R503.2b
        if (h.id === BT_B.ESS && h.flipped) { h.damage = 0; btFlip(s); return true; }
        if (h.id === BT_B.BETR) return false;
        btBossDown(s); return true;
    },
};
const btStageHp = n => n === 6 ? 30 : n === 8 ? 14 : CARDS[BT_ORDER[n]].hp;
const btCouncilLeft = s => bossP(s).allies.filter(a => a.council && !a.btDown).reduce((n, a) => n + Math.max(0, hpOf(s, a) - (a.damage || 0)), 0);

// ---------------------------------------------------------------- Boss umdrehen, wechseln, zerstören
function btFlip(s, to) {
    const h = btHero(s); if (!isBt(s) || h.raidGone) return;
    const back = to === undefined ? !h.flipped : to; if (!!h.flipped === back) return;
    const old = h.name, d = CARDS[h.id];
    h.flipped = back; if (d.backName) h.name = back ? d.backName : d.name;
    L(s, h.name === old ? tr`🔄 ${h.name} wird umgedreht.` : tr`🔄 ${old} wird zu ${h.name}.`, '', s.raid.boss);
    fxEvent(s, { t: 'flip', uid: h.uid, back });
    evt(s, 'heroFlipped', { pid: s.raid.boss, uid: h.uid });
    if (h.id === BT_B.TERON) btUnghost(s);                                                  // R503.1d: "As part of Teron flipping …"
    if (back && h.id === BT_B.NAJ) pushTrig(s, s.raid.boss, h.id, [{ op: 'call', k: 'E:btHeroDmg', a: { n: 2, dt: 'Frost' } }], h.uid);
}
EK.btFlip = (s, a) => { if (a.id === undefined || btLive(s, a.id)) btFlip(s, a.to); };
// R503.2: Essence of Suffering → andere Karte, Essence of Desire oben. Gleicher Boss: Anhänge, Bereitschaft und Modifikatoren bleiben (gleiche uid)
function btToDesire(s) {
    const h = btHero(s), d = CARDS[BT_B.ESS], old = h.name;
    Object.assign(h, { id: d.id, num: d.num, name: d.backName, text: d.text, backText: d.backText, race: d.race, heroTypes: d.heroTypes, typeLine: d.typeLine, imgName: d.imgName, backName: d.backName, hp: d.hp, damage: 0, flipped: true, b: { ...h.b, hp: d.hp } });
    L(s, tr`🔄 ${old} wird zu ${h.name}.`, 'log-turn', s.raid.boss);
    fxEvent(s, { t: 'flip', uid: h.uid, back: true });
}
function btUnghost(s) { if (!s.raid.ghosts) return; s.raid.ghosts = null; L(s, tr('👻 Alle Geister kehren zurück.'), 'log-turn', s.raid.boss); }
const btToGy = (s, c) => { const p = bossP(s), i = (p.strand || []).indexOf(c); if (i >= 0) p.strand.splice(i, 1); resetInst(c); s.raid.eventGy.push(c); };
// R502.1: Boss aus dem Spiel, offene Events zerstören, dann die verdeckten Events einzeln (STATE_FIX → btNextEvent: erst wenn alles davor abgehandelt ist)
function btBossDown(s) {
    const p = bossP(s), h = p.hero; if (h.raidGone) return;
    L(s, tr`☠ ${h.name} ist besiegt!`, 'log-turn', p.id);
    for (let i = btEvN(s, 62); i > 0; i--) btHeroFell(s);                                    // Event 20: "When any hero is destroyed" – auch der Boss
    if (s.battle && (s.battle.att === h.uid || s.battle.def === h.uid)) endBattle(s, tr('Boss besiegt'));
    for (const o of allPl(s).flatMap(x => x.ongoing).filter(x => x.attachedTo === h.uid)) leavePlay(s, o, 'graveyard', { cause: 'hostLeft' });
    h.raidGone = true; h.exhausted = true;
    fxEvent(s, { t: 'raidStage', stage: 0, uid: h.uid, name: h.name, down: true });
    if (h.id === BT_B.TERON) { btUnghost(s); for (const a of allPl(s).flatMap(x => x.allies).filter(a => a.id === BT_T.CONS)) destroy(s, a); }
    btFaceUp(s).filter(c => !c.btBetrayer).forEach(c => btToGy(s, c));                       // R502.1b
    s.raid.btNext = 1;
}
// Nächster Schritt des Boss-Wechsels, sobald Warteschlange, tödlicher Schaden usw. abgehandelt sind. btHold: KI-Vorausschau (btCalm)
STATE_FIX.push(s => { if (!isBt(s) || !s.raid.btNext || s.raid.btHold || s.chainPrep) return false; s.raid.btNext = 0; s.queue.push({ op: 'call', k: 'E:btNextEvent', a: {} }); return true; });
// R502.1c: eine verdeckte Event-Ressource aufdecken und auf die Kette legen; keine mehr da: Minions und nächster Boss
EK.btNextEvent = (s) => {
    const p = bossP(s); if (!p.hero.raidGone) return;
    const i = p.resources.findIndex(r => !r.faceUp && r.card && r.card.raidEvent);
    if (i >= 0) { const c = p.resources.splice(i, 1)[0].card; btPlayEvent(s, c, null); return; }
    const minions = p.resources.map(r => r.card).filter(Boolean); p.resources = [];           // R502.1d
    if (minions.length) L(s, tr`${minions.length} Minions verlassen die Ressourcenreihe.`, '', p.id);
    const no = s.raid.stage + 1, id = BT_ORDER[no];
    // R502.2: Effekt auf der Kette (nicht unterbrechbar), der Zugspieler bekommt Priorität
    s.chain.push({ kind: 'trigger', id: newUid('t_'), pl: p.id, srcId: id, srcName: CARDS[id].name, label: tr('Neuer Boss'), steps: [{ op: 'call', k: 'E:btBossIn', a: { no, cards: minions } }], mcNoInt: true });
    if (s.win) s.win = { ...s.win, prio: s.activePlayer, passes: 0 };
};
// Event auf die Kette; then = Schritte, die danach weiterlaufen (Betrayer Event Step), null = nächster Schritt über CHAIN_LEAVE
function btPlayEvent(s, c, then) {
    const p = bossP(s); resetInst(c);
    L(s, tr`📜 Event: ${c.name} (${c.typeLine})`, 'log-turn', p.id); s._logPid = p.id;
    fxEvent(s, { t: 'raidEvent', id: c.id, uid: c.uid });
    s.chainPrep = { kind: 'card', pl: p.id, card: c, x: null, mode: null, targets: null, extra: {}, firstTarget: null, altPaid: true, raidEvent: true };
    q(s, { op: 'call', k: 'E:prepItem', a: {} });
    q(s, { op: 'call', k: 'E:btQueued', a: { uid: c.uid, then } });
}
EK.btQueued = (s, a) => {
    const p = bossP(s), on = (s.chain || []).some(it => it.card && it.card.uid === a.uid);
    if (!on) {                                                                             // kein legales Ziel: das Event kommt nicht auf die Kette (abortPrep legt es auf die Hand)
        const i = p.hand.findIndex(c => c.uid === a.uid), c = i >= 0 ? p.hand.splice(i, 1)[0] : null;
        if (c) { L(s, tr`${c.name}: kein legales Ziel.`, '', p.id); if (c.btBetrayer) btEventEnters(s, c); else { resetInst(c); s.raid.eventGy.push(c); } }
        if (a.then) s.queue.unshift(...a.then); else s.raid.btNext = 1;
        return;
    }
    if (!a.then) return;
    if (s.win) { s.win.reason = s.win.reason || 'event'; s.win.after = [...(s.win.after || []), ...a.then]; } else s.queue.push(...a.then);
};
function btEventEnters(s, c) { const p = bossP(s); resetInst(c); c.joinedTurn = s.turn; p.strand = (p.strand || []).concat(c); }
// Aufgelöst: "Ongoing"-Events kommen offen ins Spiel (keine Ressource), die übrigen in den Event-Friedhof
CHAIN_LEAVE.unshift((s, it, dest) => {
    if (!isBt(s) || !it.card || !it.card.raidEvent) return false;
    const c = it.card;
    if (c.btOngoing && !it.interrupted && !it.intrTg) btEventEnters(s, c); else { resetInst(c); s.raid.eventGy.push(c); }
    if (!c.btBetrayer && btHero(s).raidGone) s.raid.btNext = 1;                              // R502.1c: "After each Event resolves, the Boss player turns over the next Event"
    return true;
});
// R502.2: Minions als Allies und der nächste Boss; R502.2b Events, R502.2c Tokens; R503.3a neue Hand für The Betrayer
EK.btBossIn = (s, a) => {
    btNewBoss(s, a.no);
    for (const c of a.cards || []) { resetInst(c); putIntoPlay(s, makeCardInst(c.id, false, s.raid.boss), s.raid.boss); }
};
function btNewBoss(s, no) {
    const p = bossP(s), d = CARDS[BT_ORDER[no]];
    s.raid.stage = no; s.raid.ghosts = null;
    p.hero = { ...d, uid: newUid('hero_'), isFoil: false, damage: 0, exhausted: false, weapons: [], armors: [], tm: [], counters: {}, owner: p.id, flipped: false, b: { atk: 0, hp: d.hp || 0, def: 0, strike: 0 } };
    L(s, tr`😈 ${d.name} betritt den Kampf!`, 'log-turn', p.id);
    fxEvent(s, { t: 'raidStage', stage: no, uid: p.hero.uid, name: d.name });
    for (let i = 0; i < BT_EVENTS_N[no]; i++) {
        if (!s.raid.events.length && s.raid.eventGy.length) { s.raid.events = shuffleDeck(s.raid.eventGy.map(c => deckId(c))); s.raid.eventGy = []; L(s, tr('Event-Deck leer: Der Event-Friedhof wird ins Deck gemischt.'), '', p.id); }
        if (s.raid.events.length) p.resources.push({ card: makeCardInst(s.raid.events.pop(), false, p.id), faceUp: false, exhausted: false });
    }
    for (const t of BT_TOKENS[no] || []) makeToken(s, t, p.id);
    if (no === 9) {
        fxEvent(s, { t: 'nxSay', text: 'You are not prepared!' });
        p.graveyard.push(...p.hand.splice(0)); drawCards(s, p, 7);
    }
}
// Minion-Deck: oberste Karte (leer: Friedhof hineinmischen)
function btTopMinion(s) {
    if (!s.raid.minion.length && s.raid.minionGy.length) { s.raid.minion = shuffleDeck(s.raid.minionGy.map(c => deckId(c))); s.raid.minionGy = []; L(s, tr('Minion-Deck leer: Der Minion-Friedhof wird ins Deck gemischt.'), '', s.raid.boss); }
    return s.raid.minion.length ? makeCardInst(s.raid.minion.pop(), false, s.raid.boss) : null;
}

// ---------------------------------------------------------------- Boss-Zug: Betrayer Event Step (R501.1b), Minion-Phase (raid_mc.js), Wrap-Up: Threat Level
TURN_STEP_FX.btAfterDraw = (s, p) => {
    const then = [{ op: 'turn', step: 'mcMinion' }];
    if (!btLive(s, BT_B.BETR) || !(s.raid.betrayer || []).length) { s.queue.push(...then); return; }
    s.phase = 'event';
    btPlayEvent(s, makeCardInst(s.raid.betrayer.pop(), false, p.id), then); flushBatch(s);
};
WRAP_UP.push((s, p) => { if (isBt(s) && !isBoss(s, p.id) && BT_THREAT[s.raid.stage]) q(s, { op: 'call', k: 'E:btThreat', a: { pid: p.id } }); });
const btThreatOf = (s, pid) => isBt(s) && !isBoss(s, pid) ? BT_THREAT[s.raid.stage] : 0;   // KI: wantResource (ai.js)
EK.btThreat = (s, a) => {
    const p = getPlayer(s, a.pid), t = BT_THREAT[s.raid.stage], n = p.resources.length - t; if (p.out || !t || n <= 0) return;
    // KI: verdeckte Ressourcen und erledigte (offene, aber verdeckbare) Quests zuletzt behalten – offene Quests sind noch Karten wert
    mustPick(s, a.pid, tr`Threat Level ${t}: Welche Ressource zerstörst du? (noch ${n})`, 'Threat Level', p.resources.map(r => r.card.uid), 'E:btThreatDo', a, u => { const r = p.resources.find(x => x.card.uid === u); return r && r.faceUp ? -2 : 1; });
};
EK.btThreatDo = (s, a, v) => { const p = getPlayer(s, a.pid), n = p.resources.length; if (v) destroyResource(s, v); if (p.resources.length < n) q(s, { op: 'call', k: 'E:btThreat', a }); };

// ---------------------------------------------------------------- Immune, Werte, Schlüsselwörter
CANT_ATTACK.push((s, c) => btImmune(s, c));
UNTARGET_BY.push((s, c, byPid) => isBt(s) && (btImmune(s, c) || c.type === 'Event' || btGhostSplit(s, c, byPid)));
INDESTR.push((s, c) => btImmune(s, c) || (isBt(s) && !!c.council && btLive(s, BT_B.COUNCIL)));
STAT_MODS.push((s, c, kind, ctx) => {
    if (!isBt(s)) return 0;
    if (kind === 'hp') return c.type === 'Hero' && btFoe(s, c) ? -5 * btEvN(s, 67) : 0;        // Draw Soul: "Opposing heroes have -5 health."
    if (kind !== 'atk' || c.type !== 'Hero' || c !== btHero(s) || c.raidGone || !ctx || !ctx.attacking) return 0;
    let v = (BT_ATK[c.id] || [0, 0])[c.flipped ? 1 : 0]; const t = ctx.target;
    if (c.id === BT_B.ESS && !c.flipped) v += (c.counters || {}).anger || 0;                 // "X is 5 plus the number of anger counters"
    if (c.id === BT_B.GURT && s.raid.gurt && s.raid.gurt.turn === s.turn) v += 15;            // "has +15 ATK while attacking this turn"
    if (s.raid.akama && s.raid.akama.turn === s.turn && t && t.uid === s.raid.akama.uid) v += 3;
    return v;
});
KW_GAIN.push((s, c, k) => {
    if (!isBt(s) || !c) return false;
    if (k === 'untargetable') return btSide(s, BT_B.GURT, true) && c === btHero(s);
    if (k === 'protector') return btSide(s, BT_B.SHRINE, true) && isChar(c) && btFoe(s, c);    // Essence of Suffering: "Opposing heroes and allies are protectors."
    if (k === 'cantProtect' && btGhosts(s) && s.battle) { const att = findCharacter(s, s.battle.att); return !!att && isChar(c) && btCGhost(s, att) !== btCGhost(s, c); }   // "Only ghost protectors can protect against ghost attackers"
    return false;
});
WATK_MODS.push((s, w) => isBt(s) && btFoe(s, w) ? -2 * btEvN(s, 50) : 0);                   // Event 8
DEF_MODS.push((s, a) => isBt(s) && a.type === 'Armor' && btFoe(s, a) ? -2 * btEvN(s, 50) : 0);
CANT_DRAW.push((s, pid) => isBt(s) && isFoePid(s, s.raid.boss, pid) && btEvN(s, 61) > 0);     // Event 19
HEAL_BLOCK.push((s, t) => isBt(s) && isChar(t) && ((btFoe(s, t) && !btGhostSplit(s, t, s.raid.boss) && unattachedOngoing(bossP(s), BT_AB.SUFFER).some(o => active(s, o))) || (!!s.resolvingPl && btGhostSplit(s, t, s.resolvingPl))));   // Aura of Suffering
DMG_PREVENT_N.push((s, t, tpid) => isBt(s) && isChar(t) ? 3 * pes(s, tpid, 'btPrism').length : 0);
DMG_FINAL.push((s, o, t, src, amt, sp) => {
    if (!isBt(s) || amt <= 0) return amt;
    if (btImmune(s, t)) return 0;
    if (btGhosts(s)) {
        const tg = btCGhost(s, t), sg = src && isChar(src) ? btCGhost(s, src) : btPlGhost(s, sp);
        if (src && src.id === BT_T.CONS ? tg : sg !== tg) return 0;                             // R503.1c: Constructs schaden nur Nicht-Geistern
    }
    return amt;
});
ATTACK_FILTER.push((s, att, list) => {
    if (!isBt(s)) return list;
    const h = btHero(s); list = list.filter(d => d !== h || !(h.raidGone || btImmuneNow(s)));
    if (btGhosts(s)) list = list.filter(d => { const g = btCGhost(s, d); return g === null || (att.id === BT_T.CONS ? !g : g === btCGhost(s, att)); });
    if (att === h && btSide(s, BT_B.GURT, true) && s.raid.gurt && s.raid.gurt.turn === s.turn) list = list.filter(d => d.uid === s.raid.gurt.uid);   // "can attack only that hero"
    return list;
});
// R504.1a: "If a Minion would otherwise leave play during a Raid, it's destroyed instead." Council Members gehen erst, wenn alle vier gefallen sind
LEAVE_BLOCK.push((s, c, dest, info) => {
    if (!isBt(s) || s.raid.force) return false;
    if (c.type === 'Event') return true;                                                     // "raiding players can't interact with that card in any way" (eigene Wege: btToGy)
    if (c.council && btLive(s, BT_B.COUNCIL)) return true;
    if (btGhosts(s) && !['damage', 'cost', 'limit', 'hostLeft'].includes(info.cause) && s.resolvingPl && btGhostSplit(s, c, s.resolvingPl)) return true;
    if (btIsMinion(s, c) && dest !== 'graveyard') { destroy(s, c); return true; }
    return false;
});
CTRL_BLOCK.push((s, c) => isBt(s) && ((!!c.council && btLive(s, BT_B.COUNCIL)) || (!!s.resolvingPl && btGhostSplit(s, c, s.resolvingPl))));
GY_ROUTE.push((s, c) => btIsMinion(s, c) ? s.raid.minionGy : null);
CANT_EXHAUST.push((s, c) => isBt(s) && !!btGhosts(s) && !s.battle && EX_PAID !== c.uid && !!s.resolvingPl && btGhostSplit(s, c, s.resolvingPl));

// ---------------------------------------------------------------- Geister (R503.1): Spieler (Plätze in s.raid.ghosts) und ihre Charaktere, dazu die Shadowy Constructs
function btGhosts(s) { return isBt(s) ? s.raid.ghosts || null : null; }
function btPlGhost(s, pid) { const g = btGhosts(s); return !!g && !!pid && !!g[s.raidSeat[pid]]; }
function btCGhost(s, c) { return !c || !isChar(c) ? null : c.id === BT_T.CONS ? true : btPlGhost(s, ctrlOf(s, c)); }   // null = weder noch (Ausrüstung, Fähigkeiten)
function btGhostSplit(s, c, pid) { if (!btGhosts(s)) return false; const g = btCGhost(s, c); return g !== null && g !== btPlGhost(s, pid); }
function btApart(s, a, b) { return !!btGhosts(s) && btPlGhost(s, a) !== btPlGhost(s, b); }    // auch cardfx17.js ("each opponent")
PLAYER_OPT_FILTER.push((s, pid, by) => !!by && isBt(s) && btApart(s, by, pid));
MOD_GATE.push((s, src, t) => { if (!btGhosts(s) || !isChar(t)) return true; const g = isChar(src) ? btCGhost(s, src) : btPlGhost(s, ctrlOf(s, src)); return g === btCGhost(s, t); });

// ---------------------------------------------------------------- Bosse
const btEot = (back, fn) => (s, c, d, pid) => { if (d.pid === pid && !!c.flipped === back) fn(s, c); };
const btFoeChars = s => [...oppHeroes(s, s.raid.boss), ...oppAllies(s, s.raid.boss)];
EK.btHeroDmg = (s, a) => oppHeroes(s, s.raid.boss).forEach(h => bossDmg(s, h.uid, a.n, a.dt));
EK.btAllDmg = (s, a) => btFoeChars(s).forEach(c => bossDmg(s, c.uid, a.n, a.dt));
EK.btDmg1 = (s, a, v) => { if (v) bossDmg(s, v, a.n, a.dt); };
const btEnemies = (s, x = { char: true }) => targetCands(s, s.raid.boss, { ...x, side: 'enemy' });
EK.btPartyDmg = (s, a) => { const i = btRandPid(s), p = i && getPlayer(s, i); if (!p) return; const n = a.perRes ? bossP(s).resources.length : a.n; L(s, tr`Zufällig gewählt: ${p.hero.name}`, '', s.raid.boss); if (n) partyOf(p).forEach(c => bossDmg(s, c.uid, n, a.dt)); };
// 1 – High Warlord Naj'entus
const btSpine = c => (c.counters || {}).spine > 0;
FX[BT_B.NAJ] = { on: { endOfTurn: btEot(false, s => btQ(s, 'btSpineAsk')) },
    powers: [{ key: 'spine', label: tr("Held oder Ally ohne Spine-Zähler erschöpfen: Naj'entus umdrehen"), anyPlayer: true, myTurn: true, cost: 2,
        canUse: (s, pid, src) => isBoss(s, pid) ? tr('Nur für Raider') : src.flipped ? tr('Nur auf der Vorderseite') : btSpineless(s, pid).length > 0 || tr('Niemand ohne Spine-Zähler ist bereit'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Wen erschöpfen (ohne Spine-Zähler)?'), "High Warlord Naj'entus", btSpineless(s, it.pl).map(c => c.uid), 'E:mcPayExhaust', {}, u => { const c = findCharacter(s, u); return c.type === 'Hero' ? 1 : -atkOf(s, c); }),
        resolve: s => { for (const p of allPl(s)) for (const c of partyOf(p)) if (c.counters) delete c.counters.spine; if (btLive(s, BT_B.NAJ)) btFlip(s, true); } }] };
const btSpineless = (s, pid) => partyOf(getPlayer(s, pid)).filter(c => !c.exhausted && !btSpine(c) && !cantPayExhaust(s, c));
EK.btSpineAsk = (s) => mustPick(s, s.raid.boss, tr("Naj'entus: Welcher Held bekommt einen Spine-Zähler und 2 Nahkampfschaden?"), "High Warlord Naj'entus", btEnemies(s, { hero: true }), 'E:btSpineDo', {}, u => { const h = findCharacter(s, u); return (btSpine(h) ? 0 : 20) - (hpOf(s, h) - h.damage) / 10; });
EK.btSpineDo = (s, a, v) => { const h = v && findCharacter(s, v); if (!h) return; addCounter(s, h, 'spine', 1); bossDmg(s, v, 2, 'Melee'); };
// 2 – Supremus
FX[BT_B.SUP] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) btQ(s, 'btFlip', { id: BT_B.SUP }); },
    startOfTurn: btEot(true, s => btQ(s, 'btPartyDmg', { n: 2, dt: 'Fire' })),
    damaged: (s, c, d) => { if (!c.flipped && d.combat && d.src === c.uid && d.amt > 0) btQ(s, 'btSupSplash', { tgt: d.tgt, n: d.amt }); } } };
EK.btSupSplash = (s, a) => mayPick(s, s.raid.boss, tr`Supremus: Wer bekommt auch ${a.n} Nahkampfschaden?`, 'Supremus', targetCands(s, s.raid.boss, { char: true }).filter(u => u !== a.tgt), 'E:btDmg1', { n: a.n, dt: 'Melee' });
// 3 – Shade of Akama
FX[BT_B.AKAMA] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) btQ(s, c.flipped ? 'btAkamaAsk' : 'btChanAsk'); } } };
EK.btChanAsk = (s) => { const n = btTokens(s, BT_T.CHAN).length; if (n) mustPick(s, s.raid.boss, tr`Shade of Akama: Wer bekommt ${n} Nahkampfschaden?`, 'Shade of Akama', btEnemies(s), 'E:btDmg1', { n, dt: 'Melee' }); };
const btHeroOpts = (s, ai) => btReach(s).map(i => { const h = getPlayer(s, i).hero; return { label: h.name, v: h.uid, heroUid: h.uid, ai: ai(h) }; });   // "choose an opposing hero" – gewählt, nicht anvisiert
EK.btAkamaAsk = (s) => { const o = btHeroOpts(s, h => -(hpOf(s, h) - h.damage)); if (o.length) ask(s, { pid: s.raid.boss, prompt: tr('Shade of Akama: Gegen welchen Helden +3 ATK? (Stirbt er in diesem Zug, sterben alle Helden)'), src: 'Shade of Akama', opts: o, k: 'E:btAkamaDo', a: {} }); };
EK.btAkamaDo = (s, a, v) => { s.raid.akama = { uid: v, turn: s.turn }; L(s, tr`Shade of Akama hat es auf ${nameOf(s, v)} abgesehen.`, 'log-turn', s.raid.boss); };
// 4 – Teron Gorefiend
FX[BT_B.TERON] = { on: { startOfTurn: btEot(false, s => btQ(s, 'btGhostWin')),
    endOfTurn: (s, c, d, pid) => { if (d.pid === pid) { if (c.flipped) btQ(s, 'btPartyDmg', { perRes: true, dt: 'Shadow' }); else btQ(s, 'btConstructs'); } } } };
EK.btConstructs = (s) => {
    for (let i = 0; i < 4; i++) makeToken(s, BT_T.CONS, s.raid.boss);
    const o = btRaiders(s).filter(i => !btPlGhost(s, i)).map(i => nxPlOpt(s, i, partyOf(getPlayer(s, i)).reduce((n, c) => n + atkOf(s, c), 0)));
    if (o.length && btSide(s, BT_B.TERON, false)) ask(s, { pid: s.raid.boss, prompt: tr('Teron Gorefiend: Wer wird zum Geist?'), src: 'Teron Gorefiend', opts: o, k: 'E:btGhostDo', a: {} });
};
EK.btGhostDo = (s, a, v) => { if (!v || !btSide(s, BT_B.TERON, false)) return; s.raid.ghosts = { ...(s.raid.ghosts || {}), [s.raidSeat[v]]: 1 }; L(s, tr`👻 ${getPlayer(s, v).hero.name} und seine Party werden zu Geistern.`, 'log-turn', v); };
EK.btGhostWin = (s) => { const l = btRaiders(s); if (!btSide(s, BT_B.TERON, false) || !l.length || !l.every(i => btPlGhost(s, i))) return;
    s.gameOver = true; s.winner = (s.teamLead || {}).boss || s.raid.boss; s.winnerTeam = 'boss'; L(s, tr('👻 Alle Raider sind Geister – Teron Gorefiend gewinnt!'), 'log-hit', s.raid.boss); };
// 5 – Gurtogg Bloodboil
FX[BT_B.GURT] = { on: { startOfTurn: btEot(true, s => btQ(s, 'btFelRage')), endOfTurn: (s, c, d, pid) => { if (d.pid !== pid) return; btQ(s, c.flipped ? 'btFlip' : 'btAcid', { id: BT_B.GURT }); } } };
EK.btAcid = (s) => { const l = livePids(s).flatMap(i => alliesOf(getPlayer(s, i))).filter(c => c.atkType !== 'Melee' && !btGhostSplit(s, c, s.raid.boss)).map(c => c.uid);
    if (l.length) pickN(s, s.raid.boss, tr('Gurtogg Bloodboil: Welchen Ally ohne [Melee] zerstören?'), 'Gurtogg Bloodboil', l, Math.min(5, l.length), 'E:btAcidDo', {}, null, { upTo: true, harm: true }); else btFlip(s); };
EK.btAcidDo = (s, a, v) => { (v || []).forEach(u => destroyIn(s, u)); q(s, { op: 'call', k: 'E:btFlip', a: { id: BT_B.GURT } }); };
EK.btFelRage = (s) => { const i = btRandPid(s), h = i && getPlayer(s, i).hero; if (!h) return; L(s, tr`Zufällig gewählt: ${h.name}`, 'log-turn', s.raid.boss); heal(s, h.uid, h.uid, 5); s.raid.gurt = { uid: h.uid, turn: s.turn }; };
// 6 – Reliquary of Souls: Shrine of Lost Souls / Essence of Suffering, Essence of Anger / Essence of Desire
FX[BT_B.SHRINE] = {};
FX[BT_B.ESS] = { on: { startOfTurn: btEot(false, s => btQ(s, 'btAnger')),
        damaged: (s, c, d) => { if (c.flipped && d.tgt === c.uid && d.amt > 0 && d.src && d.src !== c.uid) btQ(s, 'btDesire', { uid: d.src, n: d.amt }); } },
    powers: [{ key: 'anger', label: tr('Anger-Zähler entfernen: 1 Nahkampfschaden an Ziel-Ally'), cost: 0, canUse: (s, pid, src) => src.flipped ? tr('Nur auf der Vorderseite') : (src.counters || {}).anger > 0 || tr('Kein Anger-Zähler'),
        selfCost: (s, it, src) => { src.counters = { ...src.counters, anger: src.counters.anger - 1 }; },
        slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) bossDmg(s, t.uid, 1, 'Melee'); } }] };
EK.btAnger = (s) => { if (btSide(s, BT_B.ESS, false)) addCounter(s, btHero(s), 'anger', 5); };
EK.btDesire = (s, a) => { if (findCharacter(s, a.uid)) bossDmg(s, a.uid, a.n, 'Melee', { ability: false }); };
// 7 – Mother Shahraz
FX[BT_B.SHAH] = { on: { damaged: (s, c, d) => {
        if (!c.flipped && d.combat && d.src === c.uid && d.amt > 0) btQ(s, 'btBeams', { tgt: d.tgt, n: d.amt });
        if (!c.flipped && d.tgt === c.uid && d.amt > 0) btQ(s, 'btShahFlip'); } },
    powers: [{ key: 'shadow', label: tr('1 Schattenschaden an jedem gegnerischen Helden und Ally'), cost: 1, canUse: (s, pid, src) => !!src.flipped || tr('Nur auf der Rückseite'), resolve: s => EK.btAllDmg(s, { n: 1, dt: 'Shadow' }) }] };
EK.btBeams = (s, a) => { const l = targetCands(s, s.raid.boss, { char: true }).filter(u => u !== a.tgt); if (l.length) pickN(s, s.raid.boss, tr`Mother Shahraz: Wer bekommt auch ${a.n} Nahkampfschaden?`, 'Mother Shahraz', l, Math.min(2, l.length), 'E:btBeamsDo', a, null, { upTo: true, harm: true }); };
EK.btBeamsDo = (s, a, v) => (v || []).forEach(u => bossDmg(s, u, a.n, 'Melee'));
EK.btShahFlip = (s) => { if (btSide(s, BT_B.SHAH, false) && btHero(s).damage >= 15) btFlip(s, true); };
// 8 – The Illidari Council
FX[BT_B.COUNCIL] = { powers: [{ key: 'purge', label: tr('Alle gegnerischen Fähigkeiten zerstören'), cost: 4, aiSkip: s => !oppAbilities(s, s.raid.boss).length, resolve: s => oppAbilities(s, s.raid.boss).forEach(o => destroy(s, o)) }] };
onEvt('damaged', (s, d) => {
    if (!isBt(s) || !btLive(s, BT_B.COUNCIL) || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt);
    if (!t || !t.council || t.btDown || (t.damage || 0) < hpOf(s, t)) return;
    t.btDown = true; L(s, tr`⚔ ${t.name} hat tödlichen Schaden – der Rat kämpft weiter, bis alle vier gefallen sind.`, 'log-turn', s.raid.boss);
    if (bossP(s).allies.filter(a => a.council).every(a => a.btDown)) pushTrig(s, s.raid.boss, BT_B.COUNCIL, [{ op: 'call', k: 'E:btCouncilEnd', a: {} }], btHero(s).uid);
});
EK.btCouncilEnd = (s) => { if (!btLive(s, BT_B.COUNCIL)) return; btFlip(s, true); s.raid.force = true; try { for (const a of bossP(s).allies.filter(x => x.council)) removeFromGame(s, a); } finally { s.raid.force = false; } btBossDown(s); };
// 9 – The Betrayer
FX[BT_B.BETR] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) btQ(s, 'btFlip', { id: BT_B.BETR }); } },
    powers: [{ key: 'heal', label: tr('Aktivieren: The Betrayer heilt 15'), act: true, cost: 0, canUse: (s, pid, src) => !src.flipped || tr('Nur auf der Vorderseite'), aiSkip: (s, pid, src) => !(src.damage > 0), resolve: s => { const h = btHero(s); if (!h.raidGone) heal(s, h.uid, h.uid, 15); } },
        { key: 'burn', label: tr('Aktivieren: 3 Schattenschaden an jedem gegnerischen Helden und Ally'), act: true, cost: 0, canUse: (s, pid, src) => !!src.flipped || tr('Nur auf der Rückseite'), resolve: s => EK.btAllDmg(s, { n: 3, dt: 'Shadow' }) }] };

// ---------------------------------------------------------------- Tokens
// "When the last … leaves your party, flip …"
function btLastGone(s, id) {
    if (btTokens(s, id).length) return;
    const b = { [BT_T.CHAN]: BT_B.AKAMA, [BT_T.CONS]: BT_B.TERON, [BT_T.FRAG]: BT_B.SHRINE }[id];
    if (b && btSide(s, b, false)) pushTrig(s, s.raid.boss, b, [{ op: 'call', k: 'E:btFlip', a: { id: b, to: true } }], btHero(s).uid);
}
onEvt('left', (s, d) => { if (isBt(s) && d.snap && d.snap.wasCtrl === s.raid.boss) btLastGone(s, d.snap.id); });
const btCtrl = { ctrlChanged: (s, c, from) => { if (from === s.raid.boss) btLastGone(s, c.id); } };
FX[BT_T.CHAN] = { ...btCtrl, powers: [{ key: 'draw', label: tr('Zerstören: eine Karte ziehen'), cost: 1, selfCost: selfDestroyCost, resolve: (s, it) => drawCards(s, getPlayer(s, it.pl), 1) }] };
FX[BT_T.CONS] = { ...btCtrl };
FX[BT_T.FRAG] = { ...btCtrl, leave: (s, snap, dest, info) => { if (info.destroyed) trig(s, { k: 'draw', a: { pid: snap.wasCtrl, n: 1 } }); } };
FX[BT_T.GATH] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && amt > 1 ? amt - 1 : 0 } };
FX[BT_T.ZER] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) btQ(s, 'btZerevor', { uid: c.uid, pid }); } } };
EK.btZerevor = (s, a) => ask(s, { pid: a.pid, prompt: tr('High Nethermancer Zerevor: 3 Arkanschaden an jedem Charakter welcher Party?'), src: 'High Nethermancer Zerevor', opts: livePids(s).filter(i => !PLAYER_OPT_FILTER.some(f => f(s, i, a.pid))).map(i => nxPlOpt(s, i, isFoePid(s, a.pid, i) ? partyOf(getPlayer(s, i)).filter(c => hpOf(s, c) - (c.damage || 0) <= 3).length * 3 + partyOf(getPlayer(s, i)).length : -9)), k: 'E:btZerevorDo', a });
EK.btZerevorDo = (s, a, v) => { const p = getPlayer(s, v); if (p && !p.out) partyOf(p).forEach(c => dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: c.uid, amt: 3, dt: 'Arcane' })); };
FX[BT_T.MAL] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) btQ(s, 'btMalande', { uid: c.uid, pid }); } } };
EK.btMalande = (s, a) => mustPick(s, a.pid, tr('Lady Malande: Welcher Ally wird um 3 geheilt?'), 'Lady Malande', targetCands(s, a.pid, { ally: true, side: 'friendly' }), 'E:doHeal', { src: a.uid, amt: 3 }, u => { const c = findCharacter(s, u); return healValue(s, a.pid, u, 3) - (c.btDown ? 3 : 0); });
FX[BT_T.VERAS] = { aura: { mustAttack: (s, src, sp, c) => c.uid === src.uid } };

// ---------------------------------------------------------------- Main Deck (die neun „Black Temple“-Fähigkeiten; die übrigen in cardfx17.js)
const btDiscardPay = n => ({ canUse: (s, pid) => getPlayer(s, pid).hand.length >= n || tr('Zu wenige Handkarten'),
    payExtra: (s, it) => pickN(s, it.pl, tr('Welche Karte wirfst du ab?'), 'Aura of Desire', getPlayer(s, it.pl).hand.map(c => c.uid), n, 'E:btPayDiscards', {}) });
EK.btPayDiscards = (s, a, v) => { (v || []).forEach(u => EK.discardDo(s, {}, u)); q(s, { op: 'call', k: 'E:finishPrep', a: {} }); };
FX[BT_AB.DESIRE] = { powers: [
    { key: 'd1', label: tr('Aktivieren, 1 Karte abwerfen: 2 Schattenschaden an Ziel-Ally'), act: true, cost: 0, ...btDiscardPay(1), slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 2, 'Shadow'); } },
    { key: 'd2', label: tr('Aktivieren, 2 Karten abwerfen: Fähigkeit oder Ausrüstung zerstören'), act: true, cost: 0, ...btDiscardPay(2), slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit oder -Ausrüstung'), cands: targetCands(s, pid, { ability: true, equipment: true }), harm: true }], resolve: (s, it) => { const u = T(it)[0]; if (u) destroyIn(s, u); } },
    { key: 'd5', label: tr('Aktivieren, 5 Karten abwerfen: alle gegnerischen Fähigkeiten, Allies und Ausrüstungen zerstören'), act: true, cost: 0, ...btDiscardPay(5), resolve: (s, it) => btAllCards(s, it.pl).forEach(c => destroy(s, c)) }] };
const btAllCards = (s, pid) => [...oppAbilities(s, pid), ...oppAllies(s, pid), ...oppEquip(s, pid)];
FX[BT_AB.SUFFER] = {};                                                                    // HEAL_BLOCK oben
FX[BT_AB.EYE] = { powers: [{ key: 'eye', label: tr('Zerstören: Fähigkeit, Ally oder Ausrüstung zerstören'), cost: 0, selfCost: selfDestroyCost,
    slots: (s, pid) => [{ label: tr('Fähigkeit, Ally oder Ausrüstung'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true }), harm: true }], resolve: (s, it) => { const u = T(it)[0]; if (u) destroyIn(s, u); } }] };
FX[BT_AB.RAGE] = { modePrompt: tr('Fel Rage: Wie ziehst du Karten?'), modes: (s, pid) => { const n = getPlayer(s, pid).hand.length; return [{ label: tr('Drei Karten ziehen'), v: 0, ai: n > 1 ? 2 : 0 }, { label: tr('Hand abwerfen, fünf Karten ziehen'), v: 1, ai: 1 }]; },
    resolve: (s, it) => { const p = getPlayer(s, it.pl); if (it.mode === 1) [...p.hand].forEach(c => EK.discardDo(s, {}, c.uid)); q(s, { op: 'call', k: 'E:draw', a: { pid: it.pl, n: it.mode === 1 ? 5 : 3 } }); } };
FX[BT_AB.FIXATE] = { resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'atk', v: 3, turn: s.turn }); addTM(h, { k: 'nxUnprev', turn: s.turn }); L(s, tr`${h.name} hat in diesem Zug +3 ATK, sein Kampfschaden ist nicht verhinderbar.`, '', it.pl); } };
FX[BT_AB.PARA] = { slots: (s, pid) => [{ label: tr('Fähigkeit, Ally oder Ausrüstung auf der Kette'), cands: chainCards(s, x => ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(x.type)), harm: true, ai: u => { const i = s.chain.find(x => x.card && x.card.uid === u); return i && isFoePid(s, i.pl, pid) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0]; if (u) interruptUid(s, u); } };
FX[BT_AB.PRISM] = { resolve: (s, it) => { addPE(s, it.pl, { k: 'btPrism' }); L(s, tr('Prismatic Shield: In diesem Zug wird von jedem Schaden an der Party des Bosses 3 verhindert.'), '', it.pl); } };
// "same class/race as that character" – nur die zehn Klassen und Völker (Regelheft „Race and Class“); ohne Klasse bzw. Volk trifft es nur das Ziel
const BT_CLASSES = ['Death Knight', 'Druid', 'Hunter', 'Mage', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior'], BT_RACES = ['Blood Elf', 'Draenei', 'Dwarf', 'Gnome', 'Human', 'Night Elf', 'Orc', 'Tauren', 'Troll', 'Undead'];
const btClassesOf = c => BT_CLASSES.filter(k => c.type === 'Hero' ? hasHeroClass(c, k) : isClassAlly(c, k));
const btRacesOf = c => { const t = ' ' + (c.race || (CARDS[c.id] || {}).race || '') + ' '; return BT_RACES.filter(r => t.includes(' ' + r + ' ')); };
const btBeamFx = of => ({ slots: (s, pid) => [{ label: tr('Gegnerischer Held oder Ally'), cands: targetCands(s, pid, { char: true, side: 'enemy' }), harm: true, ai: u => { const t = findCharacter(s, u), k = of(t); return btBeamList(s, pid, t, k, of).reduce((n, c) => n + (c.type === 'Hero' ? 3 : 2), 0); } }],
    resolve: (s, it) => { const t = T1(s, it); if (t && it.x > 0) btBeamList(s, it.pl, t, of(t), of).forEach(c => heroDmg(s, it.pl, c.uid, it.x, 'Shadow')); } });
const btBeamList = (s, pid, t, k, of) => [t, ...opposingChars(s, pid).filter(c => c.uid !== t.uid && of(c).some(x => k.includes(x)))];
FX[BT_AB.SINFUL] = btBeamFx(btClassesOf);
FX[BT_AB.WICKED] = btBeamFx(btRacesOf);

// ---------------------------------------------------------------- Events
const btEv = (num, f) => { FX[btId(num)] = { noInterrupt: true, ...f }; };
const btVal = (s, l) => l.reduce((n, c) => n + cardValue(s, c), 0);
const btCost = (s, pid, ok) => btAllCards(s, pid).filter(c => ok(c.cost || 0));
btEv(43, { modePrompt: tr('Welche gegnerischen Karten zerstören?'), modes: (s, pid) => [{ label: tr('Alle gegnerischen Karten mit Kosten 2 oder weniger zerstören'), v: 0, ai: btVal(s, btCost(s, pid, n => n <= 2)) }, { label: tr('Alle gegnerischen Karten mit Kosten 6 oder mehr zerstören'), v: 1, ai: btVal(s, btCost(s, pid, n => n >= 6)) }],
    resolve: (s, it) => btCost(s, it.pl, it.mode ? n => n >= 6 : n => n <= 2).forEach(c => destroy(s, c)) });
btEv(44, { resolve: (s, it) => drawCards(s, me(s, it.pl), s.raid.stage) });                  // zwischen zwei Bossen: der zuletzt besiegte
btEv(45, { resolve: (s, it) => { for (let i = 0; i < 2; i++) { const c = btTopMinion(s); if (c) putIntoPlay(s, c, it.pl); } } });
btEv(46, { resolve: s => btReach(s).forEach(i => nxTurnOne(s, i, 'You Are Not Prepared!', false)) });
const BT_KIND = { ability: (p, s) => (p.ongoing || []).filter(o => ctrlOf(s, o) === p.id), ally: p => alliesOf(p), equipment: p => [...p.hero.weapons, ...p.hero.armors] };
btEv(47, { modePrompt: tr('Wer zerstört gleich alle Karten einer Art?'), modes: (s, pid) => livePids(s).filter(i => btPlOk(s, i)).map(i => nxPlOpt(s, i, isFoePid(s, pid, i) ? Math.max(...Object.values(BT_KIND).map(f => btVal(s, f(getPlayer(s, i), s)))) : -5)),
    addCost: (s, it) => { const p = getPlayer(s, it.mode); ask(s, { pid: it.pl, prompt: tr`Welche Karten zerstört ${p.hero.name}?`, src: 'You Are Not Prepared!', opts: [['ability', tr('Alle Fähigkeiten')], ['ally', tr('Alle Allies')], ['equipment', tr('Alle Ausrüstungen')]].map(([k, label]) => ({ label, v: k, ai: btVal(s, BT_KIND[k](p, s)) })), k: 'E:btKind', a: {}, auto: false }); },
    resolve: (s, it) => { const p = getPlayer(s, it.mode); if (p && !p.out) BT_KIND[it.extra.kind](p, s).forEach(c => destroy(s, c)); } });
EK.btKind = (s, a, v) => { s.chainPrep.extra.kind = v; finishPrep(s); };
// Events 6, 10, 11: zwei Ziele in Reihenfolge, würfeln
const btDieEv = (num, spec, l1) => btEv(num, { slots: (s, pid) => [{ label: l1, cands: targetCands(s, pid, { ...spec, side: 'enemy' }), min: 0, max: 2, harm: true, stopAi: -1 }], resolve: (s, it) => { const l = T(it); if (l.length) rollD6(s, 'You Are Not Prepared!', 'E:btDie', { l, pid: it.pl }); } });
EK.btDie = (s, a) => { L(s, tr`Gewürfelt: ${a.roll}`, 'log-turn', a.pid); (a.roll % 2 ? a.l : a.l.slice(0, 1)).forEach(u => destroyIn(s, u)); };
btDieEv(48, { ally: true }, tr('Bis zu zwei Allies zerstören (gerade: nur den ersten)'));
btDieEv(52, { equipment: true }, tr('Bis zu zwei Ausrüstungen zerstören (gerade: nur die erste)'));
btDieEv(53, { ability: true }, tr('Bis zu zwei Fähigkeiten zerstören (gerade: nur die erste)'));
btEv(49, { powers: [{ key: 'less', label: tr('Aktivieren: nächste Fähigkeit kostet (2) weniger'), act: true, cost: 0, aiSkip: (s, pid) => s.activePlayer !== pid || !me(s, pid).hand.some(c => c.type === 'Ability'), resolve: (s, it) => addPE(s, it.pl, { k: 'nextAbilityLess', v: 2 }) }] });
btEv(50, {});
btEv(51, { resolve: s => btReach(s).forEach(i => { const p = getPlayer(s, i), l = Object.values(BT_KIND).flatMap(f => f(p, s)).map(c => c.uid); if (l.length) mustPick(s, i, tr('Welche eigene Fähigkeit, welchen Ally oder welche Ausrüstung zerstörst du?'), 'You Are Not Prepared!', l, 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); }) });
btEv(54, { resolve: s => btReach(s).forEach(i => { const p = getPlayer(s, i), n = p.hand.length; [...p.hand].forEach(c => EK.discardDo(s, {}, c.uid)); const k = n - p.hand.length; if (k > 0) q(s, { op: 'call', k: 'E:draw', a: { pid: i, n: k } }); }) });
btEv(55, { resolve: (s, it) => q(s, { op: 'call', k: 'E:btRecall', a: { pid: it.pl, got: [] } }) });
EK.btRecall = (s, a) => { const seen = new Set(a.got), l = me(s, a.pid).graveyard.filter(c => c.type === 'Ability' && !seen.has(c.name) && seen.add(c.name)); if (a.got.length >= 2 || !l.length) return;
    ask(s, { pid: a.pid, prompt: tr`Welche Fähigkeit aus dem Friedhof auf die Hand? (${a.got.length + 1}/2)`, src: 'You Are Not Prepared!', opts: [...l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: 2 + (c.cost || 0) + (c.xCost ? 3 : 0) })), { label: tr('Fertig'), v: 0, ai: 0 }], k: 'E:btRecallDo', a, auto: false }); };
EK.btRecallDo = (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return; const nm = c.name; fromGyToHand(s, v); q(s, { op: 'call', k: 'E:btRecall', a: { pid: a.pid, got: [...a.got, nm] } }); };
btEv(56, { powers: [{ key: 'ex', label: tr('Aktivieren: Ziel-Ally erschöpfen'), act: true, cost: 0, slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true, ai: u => { const c = findCharacter(s, u); return ctrlOf(s, c) === pid ? -9 : c.exhausted ? -1 : 2 + atkOf(s, c); } }], resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }] });
btEv(57, { resolve: s => btReach(s).forEach(i => { const p = getPlayer(s, i); if (gyLocked(s, i) || !p.graveyard.length) return; L(s, tr`${p.graveyard.length} Karten aus dem Friedhof von ${p.hero.name} werden aus dem Spiel entfernt.`, '', i); p.removed.push(...p.graveyard); p.graveyard = []; }) });
btEv(58, { resolve: (s, it) => rollD6(s, 'You Are Not Prepared!', 'E:btDice1', { pid: it.pl }) });
EK.btDice1 = (s, a) => rollD6(s, 'You Are Not Prepared!', 'E:btDice2', { pid: a.pid, one: a.roll });
EK.btDice2 = (s, a) => { const n = a.one + a.roll; L(s, tr`Gewürfelt: ${a.one} + ${a.roll} = ${n}`, 'log-turn', a.pid); if (n === 7) return;
    const l = (n <= 6 ? btReach(s).map(i => getPlayer(s, i).hero) : btReach(s).flatMap(i => alliesOf(getPlayer(s, i)))).map(c => c.uid);   // "an opposing hero/ally": gewählt, kein Ziel
    mustPick(s, a.pid, n <= 6 ? tr`Welcher Held bekommt ${n} Nahkampfschaden?` : tr`Welcher Ally bekommt ${n} Nahkampfschaden?`, 'You Are Not Prepared!', l, 'E:btDmg1', { n, dt: 'Melee' }); };
btEv(59, { resolve: s => EK.btAllDmg(s, { n: 2, dt: 'Melee' }) });
const btCardSlot = (label, x = {}) => (s, pid) => [{ label, cands: targetCands(s, pid, { ally: true, ability: true, equipment: true, ...x }), harm: true }];
btEv(60, { slots: (s, pid) => [{ ...btCardSlot(tr('Fähigkeit, Ally oder Ausrüstung zerstören'))(s, pid)[0], min: 0 }], resolve: (s, it) => { const u = T(it)[0]; if (u) destroyIn(s, u); },
    on: { cardPlayed: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid) && !btApart(s, pid, d.pid) && d.card && ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(d.card.type)) btQ(s, 'btTrap', { uid: d.card.uid, ev: c.uid }); } } });
EK.btTrap = (s, a) => { interruptUid(s, a.uid); btDropEvent(s, a.ev); };
const btDropEvent = (s, uid) => { const c = btFaceUp(s).find(x => x.uid === uid); if (c) btToGy(s, c); return !!c; };
btEv(61, { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) btQ(s, 'btTop'); } } });
EK.btTop = (s) => btReach(s).forEach(i => { const p = getPlayer(s, i); if (!p.deck.length) return; s._hidden = true; p.hand.push(makeCardInst(p.deck.pop(), false, p.deckOwner || p.id)); L(s, tr`${p.hero.name} nimmt die oberste Karte des Decks auf die Hand.`, '', i); });   // kein "Ziehen"
btEv(62, {});
// Event 20 ("When any hero is destroyed …") und Shade of Akama ("When that hero is destroyed this turn …")
function btHeroFell(s) { pushTrig(s, s.raid.boss, btId(62), [{ op: 'call', k: 'E:btFellAsk', a: {} }]); }
EK.btFellAsk = (s) => mustPick(s, s.raid.boss, tr('Ein Held ist gefallen: Welche Fähigkeit, welchen Ally oder welche Ausrüstung zerstören?'), 'You Are Not Prepared!', targetCands(s, s.raid.boss, { ally: true, ability: true, equipment: true }), 'E:optDestroy', {});
EK.btAkamaAll = (s) => oppHeroes(s, s.raid.boss).forEach(h => destroy(s, h));
ELIM_HOOK.push((s, pid) => { if (!isBt(s) || isBoss(s, pid)) return false; const p = getPlayer(s, pid); if (p.decked) return false;
    for (let i = btEvN(s, 62); i > 0; i--) btHeroFell(s);
    const k = s.raid.akama; if (k && k.turn === s.turn && k.uid === p.hero.uid) { s.raid.akama = null; pushTrig(s, s.raid.boss, BT_B.AKAMA, [{ op: 'call', k: 'E:btAkamaAll', a: {} }]); }
    return false; });
btEv(63, { slots: btCardSlot(tr('Gegnerische Karte: alle mit diesem Namen aus dem Spiel entfernen'), { side: 'enemy' }), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const nm = t.name; btAllCards(s, it.pl).filter(c => c.name === nm).forEach(c => removeFromGame(s, c)); } });
btEv(64, {});
// Event 22: "Opposing cards enter play exhausted." – Ersatz beim Eintreten, auch für Ressourcen (Ressourcenreihe = Spielzone, CR 415.8a)
const btEnterEx = (s, d) => { if (!btEvN(s, 64) || !isFoePid(s, s.raid.boss, d.pid)) return; const l = locate(s, d.uid); if (l) (l.res || l.c).exhausted = true; };
for (const n of ['allyEnters', 'entersPlay', 'resEnters']) onEvt(n, btEnterEx);
btEv(65, { powers: [{ key: 'min', label: tr('Zerstören: oberste Minion-Karte bereit in die Ressourcenreihe'), cost: 0, selfCost: (s, it, src) => btDropEvent(s, src.uid),
    resolve: (s, it) => { const c = btTopMinion(s); if (c) { getPlayer(s, it.pl).resources.push({ card: c, faceUp: false, exhausted: false }); evt(s, 'resEnters', { pid: it.pl, faceUp: false, uid: c.uid, id: c.id }); } } }] });

// ---------------------------------------------------------------- Betrayer Events
btEv(66, { modePrompt: tr('Demonic Fireball: Wer muss wählen, wen das Feuer trifft?'), modes: (s, pid) => btPlOpts(s, i => { const h = getPlayer(s, i).hero; return 60 - (hpOf(s, h) - h.damage); }),
    resolve: (s, it) => { const p = getPlayer(s, it.mode); if (!p || p.out) return; const h = p.hero;
        const o = btReach(s).map(i => { const x = getPlayer(s, i).hero, left = hpOf(s, x) - x.damage; return { label: tr`15 Feuerschaden an ${x.name}`, v: x.uid, ai: left > 25 && i !== it.mode && hpOf(s, h) - h.damage <= 5 ? 5 : -10 }; });
        ask(s, { pid: it.mode, prompt: tr('Demonic Fireball: Wer nimmt den Schaden?'), src: 'Demonic Fireball', opts: [{ label: tr('5 Feuerschaden an meinem Helden'), v: 'me', ai: 0 }, ...o], k: 'E:btFireball', a: { me: h.uid }, auto: false }); },
    powers: [{ key: 'fire', label: tr('1 Feuerschaden an gegnerischem Helden'), cost: 2, slots: (s, pid) => [{ label: tr('Gegnerischer Held'), cands: targetCands(s, pid, { hero: true, side: 'enemy' }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) bossDmg(s, t.uid, 1, 'Fire'); } }] });
EK.btFireball = (s, a, v) => { if (v === 'me') bossDmg(s, a.me, 5, 'Fire'); else if (v) bossDmg(s, v, 15, 'Fire'); };
btEv(67, { resolve: s => btReach(s).forEach(i => { const l = alliesOf(getPlayer(s, i)).map(c => c.uid); if (l.length) mustPick(s, i, tr('Draw Soul: Welchen eigenen Ally zerstörst du?'), 'Draw Soul', l, 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); }) });
btEv(68, { addCost: (s, it) => { const max = Math.max(1, ...btAllCards(s, it.pl).map(c => c.cost || 0));
        ask(s, { pid: it.pl, prompt: tr('Flame Crash: Gegnerische Karten mit welchen Kosten zerstören?'), src: 'Flame Crash', opts: Array.from({ length: max }, (_, i) => ({ label: tr`Kosten ${i + 1}`, v: i + 1, ai: btVal(s, btCost(s, it.pl, n => n === i + 1)) })), k: 'E:btNumber', a: {}, number: true, auto: false }); },
    resolve: (s, it) => btCost(s, it.pl, n => n === it.extra.n).forEach(c => destroy(s, c)),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && btBetrN(s) >= 5) btQ(s, 'btCrash'); } } });
EK.btNumber = (s, a, v) => { s.chainPrep.extra.n = v; finishPrep(s); };
const btBetrN = s => btFaceUp(s).filter(x => x.btBetrayer).length;
EK.btCrash = (s) => { if (btBetrN(s) >= 5) EK.btHeroDmg(s, { n: 20, dt: 'Fire' }); };
btEv(69, { slots: (s, pid) => [{ label: tr('Bis zu vier Helden oder Allies erschöpfen'), cands: targetCands(s, pid, { char: true }), min: 0, max: 4, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) { exhaust(s, c); addTM(c, { k: 'noReady' }); } }),
    powers: [{ key: 'demon', label: tr('Aktivieren: Traitor-Ally aus Friedhof oder Sammlung ins Spiel'), act: true, cost: 3, resolve: (s, it) => { const ids = collectionOf(s, it.pl, traitorAllies15()); if (!ids.length) return;   // die Sammlung enthält jede Karte, auch die im Friedhof
        ask(s, { pid: it.pl, prompt: tr('Shadow Demons: Welchen Traitor-Ally ins Spiel bringen?'), src: 'Shadow Demons', opts: [{ label: tr('Nein'), v: 0, ai: 0 }, ...ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: 1 + (CARDS[id].cost || 0) }))], k: 'E:btDemonIn', a: { pid: it.pl } }); } }] });
EK.btDemonIn = (s, a, id) => { if (!id) return; const c = makeCardInst(id, false, a.pid); c.btColl = true; putIntoPlay(s, c, a.pid); };
btEv(70, { slots: (s, pid) => { const l = targetCands(s, pid, { char: true, side: 'enemy' }); return [{ label: tr('Zwei Gegner: je 5 Feuerschaden'), cands: l, min: Math.min(2, l.length), max: 2, harm: true }]; },
    resolve: (s, it) => T(it).forEach(u => bossDmg(s, u, 5, 'Fire')),
    powers: [{ key: 'draw', label: tr('Aktivieren: eine Karte ziehen'), act: true, cost: 0, resolve: (s, it) => drawCards(s, me(s, it.pl), 1) }] });

// ---------------------------------------------------------------- KI-Bewertung: Fortschritt und Boss-Mechaniken, die die normale Bewertung nicht sieht
const BT_W = { raid: 4, boss: 2, kill: 60, killBoss: 110, minion: 6 };   // minion: verdeckter Minion – kommt beim Boss-Tod als Ally, egal wann
function btDealt(s) {                                                                     // bisheriger Schaden an den Bossen (besiegte zählen voll)
    const h = btHero(s), st = s.raid.stage; let n = 0;
    for (let i = 1; i < st + (h.raidGone ? 1 : 0); i++) n += btStageHp(i);
    if (h.raidGone) return n;
    if (h.id === BT_B.COUNCIL) return n + 14 - btCouncilLeft(s);
    if (h.id === BT_B.ESS) n += h.flipped ? 10 : 20;
    return btImmuneNow(s) ? n : n + Math.max(0, Math.min(hpOf(s, h), h.damage || 0));
}
function btEval(s, pid) {
    const h = btHero(s), boss = isBoss(s, pid), rs = btRaiders(s).map(i => getPlayer(s, i)), own = p => boss || p.id === pid ? 1 : 0.6; let r = 0;
    // Verdeckte Minions zählen schon jetzt halb als Allies: sonst griff sich der Boss mit 1 Restleben selbst tot, um sie freizulassen
    r -= BT_W.minion * bossP(s).resources.filter(x => x.card && !x.card.raidEvent).length;
    r += (boss ? BT_W.killBoss : BT_W.kill) * (s.raid.stage - 1 + (h.raidGone ? 1 : 0)) + BT_W[boss ? 'boss' : 'raid'] * btDealt(s);
    r -= 5 * btFaceUp(s).length;
    // Dauerfähigkeiten des Bosses nach ihrer Wirkung im Raid: die allgemeine Bewertung (nach Kosten, hier nur 1–2) schätzte sie so niedrig, dass
    // die CPU Auren und Eye Blast mit reichlich Ressourcen auf der Hand behielt
    { const p = bossP(s), n = id => unattachedOngoing(p, id).length;
      r -= 3.5 * n(BT_AB.ANGER) + 4 * n(BT_AB.EYE) + (n(BT_AB.SUFFER) ? 5 : 0) + (n(BT_AB.DESIRE) ? 3.5 + Math.min(p.hand.length, 6) * 0.8 : 0)
        + (n(BT_AB.GEYSER) ? 1.5 * Math.min(4, rs.reduce((k, q0) => k + q0.resources.filter(x => x.faceUp && x.card && x.card.type === 'Quest').length, 0)) : 0); }
    if (h.raidGone) return boss ? -r : r;
    if (h.id === BT_B.NAJ) r += h.flipped ? 18 : 0;
    if (h.id === BT_B.AKAMA) r += h.flipped ? 12 : -2.5 * btTokens(s, BT_T.CHAN).length;
    if (h.id === BT_B.SHRINE) r += h.flipped ? 12 : -4 * btTokens(s, BT_T.FRAG).length;
    if (h.id === BT_B.TERON) {
        const g = rs.filter(p => btPlGhost(s, p.id)).length, k = btTokens(s, BT_T.CONS).length;
        if (h.flipped) r += 30; else r -= 14 * g + 9 * k * (g ? 1 : 0.2) + (g && g === rs.length ? 25 * k : 0);   // alle Geister: die Constructs müssen vor Terons Zug fallen
    }
    if (h.id === BT_B.COUNCIL) r += 12 * bossP(s).allies.filter(a => a.council && a.btDown).length;
    const t = BT_THREAT[s.raid.stage];
    if (t) for (const p of rs) r -= 4 * Math.max(0, p.resources.length - t) * own(p);          // muss am Zugende zerstört werden
    return boss ? -r : r;
}
// Boss-Wechsel wartet (Events, zufällige Minions, neuer Boss): Antworten der CPU zählen ohne ihn, sonst bewertet sie Zufälle (wie nxCalm)
function btCalm(s) { if (!isBt(s) || !btHero(s).raidGone || s.raid.btHold) return s; const c = cloneState(s); c.raid.btHold = 1; for (const it of c.chain || []) if (it.steps) it.steps = it.steps.filter(x => x.k !== 'E:btBossIn'); return c; }
{ const v0 = respondValue, s0 = respondStayValue; respondValue = (s, pid, act, later, endWin) => v0(btCalm(s), pid, act, later, endWin); respondStayValue = (s, pid) => s0(btCalm(s), pid); }
