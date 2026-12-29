// ============================================================================
// DUNGEON: The Deadmines (DOM-frei, läuft auch in Node/Simulation)
// Regeln: Dungeon Decks Official Rulebook (Zusammenfassung docs/wow_dungeon_rules.txt). Anders als im Raid gibt es keinen
// Boss-Spieler: der Dungeon (Spieler s.raid.boss, nie ein Mensch) spielt sich selbst. Sein Zug:
//   Ready → Level-Up-Prüfung → Würfel bestimmt den MARKED-Helden → Flip N Karten (jede einzeln auf die Kette) →
//   Dungeon-Held und Allies greifen in Eintrittsreihenfolge den MARKED-Helden an → Zugende.
// Der Dungeon zieht nie Karten und hat keine Hand: "in die Hand" → oben aufs Dungeon-Deck, "abwerfen" → oberste Karten
// auf den Friedhof. Alle Dungeon-Karten haben Kosten 0. Boss-Allies schützen den Dungeon-Helden vor Angriffen.
// Der Angriffsablauf läuft über die normale KI-Schnittstelle (AI_SCRIPT in ai.js) – so zeigt das Spiel Pfeile/Animationen.
// Karten: Set 49 "deadmines dungeon", IDs 17500 + Kartennummer (1–40; 41–46 sind Achievements, nicht im Spiel).
// ============================================================================
const DG = { SET: 49, BASE: 17500 };
const dgId = n => DG.BASE + n;
const isDungeon = s => !!(s && s.raid && RAIDS[s.raid.id] && RAIDS[s.raid.id].dungeon);
const dgPid = s => s.raid.boss;
const dgP = s => getPlayer(s, s.raid.boss);
const dgHero = s => dgP(s).hero;
const dgMine = (s, c) => !!c && isDungeon(s) && ctrlOf(s, c) === dgPid(s);
const dgRaiders = s => foePids(s, dgPid(s));
const dgMarkedP = s => { const m = s.raid && s.raid.marked; return m && livePids(s).includes(m) ? getPlayer(s, m) : null; };
const dgAllies = s => alliesOf(dgP(s));
const dgLevel = s => (CARDS[dgHero(s).id] || {}).dgLevel || 1;

// ---------------------------------------------------------------- Kartendaten (Werte nach den gedruckten Karten, Texte sinngemäß)
(function () {
    const R = { set: DG.SET, rarity: 'Common', raidOnly: true, noTest: true, dungeonCard: true };
    const hero = (num, name, atk, atkType, race, level, flip, levelUp, assault, text, x = {}) => {
        H(dgId(num), name, 50, null, 'Neutral', null, text);
        Object.assign(CARDS[dgId(num)], { set: DG.SET, num, rarity: 'Rare', raidOnly: true, noTest: true, dungeonCard: true, atk, atkType, race, heroTypes: [race],
            dgLevel: level, dgFlip: flip, dgLevelUp: levelUp, assault, dgKw: ['longRange'], typeLine: `Dungeon Hero—${race}` }, x);
    };
    hero(1, '"Captain" Cookie — Level 1', 0, 'Nature', 'Murloc Cook', 1, 2, 10, 3, 'Level Up: 10 (start of the Dungeon turn, before flipping: level up if any Raiding hero has 10 or more damage). <p> Flip 2 <p> Assault 3, Long-Range', { imgName: '"Captain" Cookie — Level 1' });
    hero(2, '"Captain" Cookie — Level 2', 0, 'Melee', 'Murloc Cook', 2, 2, 20, 10, 'Level Up: 20 (start of the Dungeon turn, before flipping: level up if any Raiding hero has 20 or more damage). <p> Flip 2 <p> Assault 10, Long-Range');
    hero(3, '"Captain" Cookie — Level 3', 0, 'Nature', 'Murloc Cook', 3, 3, 'dead', 10, 'Level Up: Dead (start of the Dungeon turn, before flipping: level up if a Raiding hero has been destroyed). <p> Flip 3 <p> Assault 10, Long-Range');
    hero(4, 'Vanessa VanCleef', 10, 'Melee', 'Human Rogue', 4, 4, null, 0, 'Flip 4 <p> Long-Range, Stealth', { dgKw: ['longRange', 'stealth'] });
    const al = (num, name, atk, atkType, hp, race, text, x = {}) => A(dgId(num), name, 0, atk, atkType, hp, 'Neutral', race, '', text, { ...R, num, allyTypes: [race], typeLine: `Dungeon Ally—${race}`, ...x });
    // Boss-Allies (je 1×): "The Dungeon hero can't be attacked."
    const B = { dgBoss: true, rarity: 'Common' };
    al(5, 'Admiral Ripsnarl', 6, 'Melee', 12, 'Worgen Admiral', 'Boss <p> Stealth <p> Thirst for Blood: Attacks the Raiding ally with the highest printed health if able; otherwise the MARKED hero.', { ...B, stealth: true });
    al(6, 'Foe Reaper 5000', 0, 'Melee', 10, 'Mechanical Golem', 'Boss <p> Assault 5, Ferocity <p> Overdrive: With 5 or more damage on him, he has an additional Assault 10.', { ...B, assault: 5, ferocity: true });
    al(7, 'Glubtok', 0, 'Arcane', 12, 'Ogre Mage', 'Boss <p> Arcane Power: When Glubtok attacks, roll two dice. He has Assault X this turn (X = sum of the rolls).', { ...B });
    al(8, 'Helix Gearbreaker', 6, 'Fire', 6, 'Goblin Rogue', 'Boss <p> Has Elusive, Ferocity and Untargetable while Lumbering Oaf is in play.', { ...B });
    al(9, 'Lumbering Oaf', 4, 'Melee', 8, 'Hobgoblin Warrior', 'Boss <p> Summon Helix: When Lumbering Oaf enters play, search the Dungeon deck for Helix Gearbreaker, reveal him and put him on top of the Dungeon deck.', { ...B });
    // Allies (je 4×)
    al(10, 'Defias Envoker', 5, 'Fire', 3, 'Human Mage', 'Long-Range', { longRange: true });
    al(11, 'Defias Pirate', 4, 'Melee', 1, 'Human Pirate', 'Ferocity', { ferocity: true });
    al(12, 'Defias Squallshaper', 3, 'Frost', 2, 'Human Mage', 'When this ally enters play, she deals 3 frost damage to each Raiding hero.');
    al(13, 'Defias Watcher', 5, 'Melee', 5, 'Mechanical Golem', 'When a Raiding hero or ally deals damage to this ally, if he then has exactly 4 damage, that character\'s controller gains control of him.');
    al(14, 'Kobold Digger', 2, 'Melee', 2, 'Kobold Miner', 'When this ally enters play, he deals 2 melee damage to each ally in the MARKED hero\'s party.');
    al(15, 'Mine Bunny', 3, 'Melee', 3, 'Goblin Waitress', 'When this ally enters play, each Raider discards a random card.');
    al(16, 'Ogre Bodyguard', 2, 'Melee', 4, 'Ogre Warrior', 'Prevent all damage dealt to this ally while he is ready.');
    al(17, 'Vapor', 4, 'Frost', 2, 'Vapor', 'Stealth <p> Untargetable', { stealth: true, untargetable: true });
    // Dungeon-Fähigkeiten (je 1×)
    const ab = (num, name, text, x = {}) => Ab(dgId(num), name, 0, null, null, text, { ...R, num, typeLine: 'Dungeon Ability', ...x });
    ab(18, 'A Potent Plan', 'Dungeon allies have +5 ATK this turn.');
    ab(19, 'Biding Her Time', 'Each Raider chooses a non-hero card he controls and puts it on top of its owner\'s deck.');
    ab(20, 'The Brotherhood Assembles', 'Reveal the top three cards of the Dungeon deck. Each revealed Dungeon ally enters play; the rest go to the graveyard.');
    ab(21, 'Building Her Forces', 'Attach to the Dungeon ally with the highest printed health. <p> Ongoing: Attached ally has +5 ATK / +5 health.', { ongoing: true, attach: true });
    ab(22, 'The Captain\'s Command', 'The Dungeon hero deals 3 melee damage to the MARKED hero for each Dungeon ally in play.');
    ab(23, 'The Casualties of War', 'Each Raider rolls a die, then chooses and destroys: 1-3 an ally, 4 an equipment, 5 an ability, 6 a resource he controls.');
    ab(24, 'Defias to the Core', 'Dungeon allies have +2 ATK and Ferocity this turn.');
    ab(25, 'The Die Is Cast', 'Ongoing: As this ability enters play, the MARKED hero\'s controller gains control of it. <p> (1), Destroy this ability >>> Interrupt target Dungeon ability.', { ongoing: true });
    ab(26, 'Do or Die', 'The MARKED hero\'s controller chooses: discard three random cards, or choose and destroy three allies he controls.');
    ab(27, '"Enjoy Your Fiery Deaths!"', 'Attach to the MARKED hero. <p> Ongoing: When a Dungeon ally enters play, it deals 3 fire damage to attached hero.', { ongoing: true, attach: true, imgName: 'Enjoy Your Fiery Deaths!' });
    ab(28, 'Hope Is Lost', 'The controller of each non-MARKED hero chooses and destroys an ability, ally or equipment he controls.');
    ab(29, '"I Always Excelled at Poisons . . ."', 'Each Raider chooses and destroys allies he controls until he controls exactly one.', { imgName: 'I Always Excelled at Poisons...' });
    ab(30, '"I\'m Taking You All With Me!"', 'Each Raider discards his hand. For each card discarded this way, he draws a card and the Dungeon hero deals 1 fire damage to his hero.', { imgName: 'I\'m Taking You All With Me!' });
    ab(31, 'Life . . . and Death', 'The Dungeon hero heals 10 damage from itself and from each Dungeon ally.', { imgName: 'Life... and Death' });
    ab(32, 'Marked for Death', 'Dungeon allies have +2 ATK and Long-Range this turn.');
    ab(33, '"MY FATE IS MY OWN!"', 'Attach to the Dungeon ally with the highest printed health. <p> Ongoing: When attached ally deals damage to a Raiding hero, that hero\'s controller discards two random cards.', { ongoing: true, attach: true, imgName: 'MY FATE IS MY OWN!' });
    ab(34, 'Nightmare Elixir', 'Attach to a Raiding hero of the Raiders\' choice. <p> Ongoing: Dungeon heroes and allies have Assault 5 while attacking attached hero.', { ongoing: true, attach: true });
    ab(35, 'Sneak Attack', 'Dungeon allies have +2 ATK and Stealth this turn.');
    ab(36, '"Your Tale Ends Here!"', 'The Dungeon hero deals 1 melee damage to each Raiding ally for each Dungeon ally in play.', { imgName: 'Your Tale Ends Here!' });
    // Ausrüstung (je 1×)
    It(dgId(37), 'Cookie\'s Cauldron', 0, null, 99, null, 'Dungeon allies have Assault 3.', { ...R, num: 37, typeLine: 'Equipment—Item' });
    It(dgId(38), 'Defias Gunpowder', 0, null, 99, null, 'When this item enters play, the MARKED hero\'s controller gains control of it. <p> On your turn: Roll a die, destroy this item >>> Your hero deals that much fire damage to target hero or ally.', { ...R, num: 38, typeLine: 'Equipment—Item' });
    It(dgId(39), 'Defias Cannon', 0, null, 99, null, 'When this item enters play, the MARKED hero\'s controller gains control of it. <p> When an ally enters play under your control, it may deal 2 fire damage to target Dungeon ally.', { ...R, num: 39, typeLine: 'Equipment—Item' });
    W(dgId(40), 'Cookie\'s Stirring Stick', 0, 3, 0, 'Wand', '1H', '', 'The Dungeon hero strikes with this weapon the first time it attacks each turn. <p> When this weapon enters play, the Dungeon hero heals 5 damage from itself.', { ...R, num: 40, atkType: 'Nature', allowedClasses: null, typeLine: 'Equipment—Weapon—Wand' });
    // Nicht aufzählbar (wie die Raid-Karten: nicht im Deck-Builder, in Boostern, in den Kartentests #89/#90)
    for (let n = 1; n <= 40; n++) { const id = dgId(n), v = CARDS[id]; if (!v) continue; delete CARDS[id]; Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); }
})();
// Dungeon-Deck: 60 Karten – 5 Boss-Allies und 19 Fähigkeiten und 4 Ausrüstungen je 1×, 8 Allies je 4× (Kartenliste der Box)
const DEADMINES_DECK = [];
for (let n = 5; n <= 40; n++) for (let i = 0; i < (n >= 10 && n <= 17 ? 4 : 1); i++) DEADMINES_DECK.push(dgId(n));

// ---------------------------------------------------------------- Dungeon-Eintrag
// Schwierigkeit (Regelheft "Dungeon Difficulty Modes"): Start-Level und wer beginnt
const DG_MODES = {
    novice: { label: 'Novice', level: 1, dungeonFirst: false },
    experienced: { label: 'Experienced', level: 1, dungeonFirst: true },
    heroic: { label: 'Heroic', level: 2, dungeonFirst: true },
    legendary: { label: 'Legendary', level: 3, dungeonFirst: true },
};
// Eigene Schwierigkeitsstufen eines Dungeons (RAIDS[id].modes, z. B. Wailing Caverns: Story … Mythic+) – sonst DG_MODES
const dgModesOf = id => (RAIDS[id] && RAIDS[id].modes) || DG_MODES;
const dgModeKey = (id, k) => dgModesOf(id)[k] ? k : Object.keys(dgModesOf(id))[0];
RAIDS.deadmines = {
    id: 'deadmines', name: 'The Deadmines', bossName: 'Vanessa VanCleef', dungeon: true, order: 2, stages: 4, stageDraw: false, eventPhase: false, afterDraw: 'dgLevel',
    bg: 'Continental Championship Edwin VanCleef 2012.webp', minRaiders: 1, maxRaiders: 5, recRaiders: 3, bossMulligan: false, noHumanBoss: true,
    intro: 'Dungeon ohne Boss-Spieler: Er spielt sich selbst. Jeden Dungeon-Zug wird ein Held zufällig MARKIERT, der Dungeon deckt Karten auf, führt sie aus und greift den markierten Helden an. Boss-Allies schützen den Dungeon-Helden vor Angriffen.',
    bossHero: st => dgId(Math.min(4, st || 1)),
    get mainDeck() { return DEADMINES_DECK; },
    setup(s) {
        const M = dgModesOf(s.raid.id), mode = M[s.raid.mode] || M[s.raid.mode = dgModeKey(s.raid.id, s.raid.mode)];
        const p = dgP(s), lvl = mode.level;
        if (lvl > 1) dgSwapHero(s, lvl, true);
        p.hand = [];
        s.raid.stage = lvl; s.raid.marked = null; s.raid.flipLeft = 0;
        if (!mode.dungeonFirst) {                                                         // Novice: der erste Raider beginnt
            const first = s.pids.find(i => i !== s.raid.boss);
            s.activePlayer = first; s.lastTurnOf = { [first]: 1 }; s.pids.forEach(i => { if (i !== first) s.lastTurnOf[i] = 0; });
        }
    },
    // Der Dungeon beginnt: auch im ersten Zug wird geflippt (Regelheft: "even on the very first Dungeon turn")
    begin(s) {
        dgP(s).hand = [];
        if (s.activePlayer === s.raid.boss) { s.phase = 'start'; s.queue.push({ op: 'turn', step: 'dgLevel' }); }
        else s.phase = 'main';
    },
    status(s) {
        const m = dgMarkedP(s), M = dgModesOf(s.raid.id), mode = M[s.raid.mode] || M[dgModeKey(s.raid.id, s.raid.mode)];
        return `${tr(mode.label)} · Level ${dgLevel(s)} · Flip ${(CARDS[dgHero(s).id] || {}).dgFlip || 0}` + (m ? ` · MARKED: ${m.hero.name}` : '') + ` · ${tr`${dgP(s).deck.length} Karten`}`;
    },
    hpReserve: () => 0,
    // Tödlicher Schaden am Dungeon-Helden: die Raider haben den Dungeon besiegt (keine Stufen, kein R101.3a)
    onBossFatal: () => false,
};

// ---------------------------------------------------------------- Allgemeine Dungeon-Regeln
// Der Dungeon zieht nie und hat keine Hand ("would put a Dungeon card into its owner's hand" → oben aufs Dungeon-Deck)
DRAW_STEP_N.push((s, p, n) => isDungeon(s) && p.id === dgPid(s) ? 0 : n);
DRAW_REPLACE.push((s, p) => isDungeon(s) && p.id === dgPid(s));
DEST_SWAP.push((s, c, dest, owner) => isDungeon(s) && dest === 'hand' && owner === dgPid(s) ? 'deckTop' : null);
// Andere Wege auf die Hand (Takara: "he puts it into his hand", unterbrochene Karte zurück auf die Hand …): ebenfalls oben aufs Deck
SB_RULES.push(s => { if (!isDungeon(s)) return false; const p = dgP(s); if (!p.hand.length) return false;
    for (const c of p.hand.splice(0)) if (!c.isToken) p.deck.push(deckId(c)); return true; });
// "If a card or effect would have the Dungeon discard cards, put that many cards from the top of the Dungeon deck into the graveyard instead."
DISCARD_SWAP.push((s, a) => {
    if (!isDungeon(s) || a.pid !== dgPid(s)) return false;
    dgMill(s, a.n || 1, a.src); return true;
});
function dgMill(s, n, src) {
    const p = dgP(s); let k = 0;
    for (let i = 0; i < n; i++) { dgRefill(s); if (!p.deck.length) break; p.graveyard.push(makeCardInst(p.deck.pop(), false, p.id)); k++; }
    if (k) L(s, raidDef(s).raidGroup ? tr`${src ? src + ': ' : ''}${k} Karte(n) vom Raid-Deck auf den Friedhof.` : tr`${src ? src + ': ' : ''}${k} Karte(n) vom Dungeon-Deck auf den Friedhof.`, '', p.id);
}
// Leeres Dungeon-Deck: das Regelheft sagt dazu nichts – wie beim Raid-Boss (R101.3c) wird der Friedhof neu gemischt
function dgRefill(s) { const p = dgP(s); if (!p.deck.length && p.graveyard.length) { p.deck = shuffleDeck(p.graveyard.map(c => deckId(c))); p.graveyard = []; L(s, raidDef(s).raidGroup ? tr('Raid-Deck leer: Der Friedhof wird ins Deck gemischt.') : tr('Dungeon-Deck leer: Der Friedhof wird ins Deck gemischt.'), '', p.id); } }
// Raid-Regeln R101.3b/c (Schutz von Ressourcenreihe und Friedhöfen des Bosses) gelten im Dungeon nicht: raid.js prüft raidDef(s).dungeon
// Boss-Allies: "While a Dungeon Boss ally is in play, Raiders can't attack the Dungeon hero" (Fähigkeiten dürfen ihn weiter treffen)
ATTACK_FILTER.push((s, att, list) => {
    if (!isDungeon(s) || raidDef(s).heroStack || ctrlOf(s, att) === dgPid(s) || !dgAllies(s).some(a => CARDS[a.id] && CARDS[a.id].dgBoss)) return list;
    const h = dgHero(s); return list.filter(d => d !== h);
});
// Schlüsselwörter der Dungeon-Helden (Long-Range auf allen Stufen, Vanessa Stealth) und von Helix Gearbreaker
KW_GAIN.push((s, c, k) => {
    if (!isDungeon(s) || !c) return false;
    const d = CARDS[c.id]; if (!d || !d.dungeonCard) return false;
    if (c.type === 'Hero') return (d.dgKw || []).includes(k);                             // Schlüsselwörter des Dungeon-Helden je Level (Kartendaten dgKw)
    if (c.id === dgId(8) && (k === 'elusive' || k === 'ferocity' || k === 'untargetable')) return allPl(s).some(p => p.allies.some(a => a.id === dgId(9)));
    return false;
});
// Assault: Foe Reaper (Overdrive), Cookie's Cauldron, Nightmare Elixir ("while attacking attached hero")
ASSAULT_EXTRA.push((s, c) => {
    if (!isDungeon(s) || !dgMine(s, c)) return 0;
    let n = 0;
    if (c.id === dgId(6) && (c.damage || 0) >= 5) n += 10;                                 // Overdrive
    if (isAllyLike(c)) n += dgHero(s).armors.filter(e => e.id === dgId(37)).length * 3;    // Cookie's Cauldron
    if (s.battle && s.battle.att === c.uid) n += allPl(s).flatMap(p => p.ongoing).filter(o => o.id === dgId(34) && o.attachedTo === s.battle.def).length * 5;   // Nightmare Elixir
    return n;
});
// Building Her Forces: +5 ATK / +5 health
STAT_MODS.push((s, c, kind) => (kind === 'atk' || kind === 'hp') && isDungeon(s) && c && isAllyLike(c) ? 5 * allPl(s).flatMap(p => p.ongoing).filter(o => o.id === dgId(21) && o.attachedTo === c.uid).length : 0);
// Gedruckter ATK-Wert des Dungeon-Helden (Vanessa VanCleef: 10 [Melee]) – Helden haben sonst keinen eigenen ATK (atkOf zählt bei
// Helden nur Waffen und Boni), Vanessa machte so im Kampf 0 Schaden. Die übrigen Dungeon-Helden haben 0 ATK und Assault.
STAT_MODS.push((s, c, kind) => kind === 'atk' && c && c.type === 'Hero' && isDungeon(s) && dgMine(s, c) ? (CARDS[c.id] || {}).atk || 0 : 0);
// Ogre Bodyguard: "While this ally is ready, prevent all damage that would be dealt to him."
DMG_PREVENT_ALL.push((s, t) => isDungeon(s) && !!t && t.id === dgId(16) && !t.exhausted && active(s, t));
// Cookie's Stirring Stick: der Dungeon-Held schlägt nur beim ersten Angriff jedes Zuges zu (nicht bei der Verteidigung)
STRIKE_BLOCK.push((s, pid) => {
    if (!isDungeon(s) || pid !== dgPid(s)) return false;
    const h = dgHero(s), b = s.battle;
    return !b || b.att !== h.uid || !(h.attackCount && h.attackCount.turn === s.turn && h.attackCount.n === 1);
});

// ---------------------------------------------------------------- Zug des Dungeons
// Nach dem (leeren) Draw-Step: Level-Up-Prüfung, MARKED, Flip – die Aktionsphase besteht nur aus den Angriffen (AI_SCRIPT)
TURN_STEP_FX.dgLevel = (s, p) => {
    s.phase = 'dungeon';
    // "If a Dungeon hero can level up multiple times at the start of a turn, it will do so."
    for (let g = 0; g < 4; g++) { const lu = (CARDS[dgHero(s).id] || {}).dgLevelUp; if (!lu || !dgLevelUpDue(s, lu)) break; dgSwapHero(s, dgLevel(s) + 1); }
    s.queue.push({ op: 'turn', step: 'dgMark' });
};
function dgLevelUpDue(s, lu) {
    const raiders = s.pids.filter(i => i !== dgPid(s)).map(i => getPlayer(s, i));
    if (lu === 'dead') return raiders.some(p => p.out);
    return raiders.some(p => !p.out && (p.hero.damage || 0) >= lu);
}
// Level Up: Schaden, Anhänge und Bereitschaft bleiben (Regelheft "Level Up Rules"); die Karte behält ihre uid
function dgSwapHero(s, level, quiet) {
    const p = dgP(s), h = p.hero, d = CARDS[raidDef(s).bossHero(level)];
    const keep = { uid: h.uid, weapons: h.weapons, armors: h.armors, tm: h.tm, counters: h.counters, exhausted: h.exhausted, owner: h.owner, damage: h.damage || 0, attackCount: h.attackCount, attackedTurn: h.attackedTurn, isFoil: h.isFoil };
    for (const k of Object.keys(h)) delete h[k];
    Object.assign(h, { ...d }, keep, { flipped: false, usedTurn: {}, b: { atk: d.atk || 0, hp: d.hp || 0, def: 0, strike: 0 } });
    s.raid.stage = level;
    if (quiet) return;
    L(s, tr`⬆ Level Up! ${h.name} (Level ${level})`, 'log-turn', p.id);
    fxEvent(s, { t: 'raidStage', stage: level, uid: h.uid, name: h.name });
}
// "Roll a die to randomly determine which of the Raiding heroes will be the MARKED hero for the turn."
// DG_MARK (s) => true: MARKED ohne Würfel festgelegt (Wailing Caverns: Muyoh/Naralex sind immer MARKED) – dann dgMarkDone selbst aufrufen
const DG_MARK = [];
TURN_STEP_FX.dgMark = (s, p) => {
    const live = dgRaiders(s);
    if (!live.length) return;
    if (DG_MARK.some(f => f(s))) return;
    rollD6(s, 'MARKED', 'E:dgMarked', { live });
};
EK.dgMarked = (s, a) => {
    const live = a.live.filter(i => livePids(s).includes(i)); if (!live.length) return;
    // Würfel 1–6 gleichmäßig auf die Raider verteilt (3 Raider: 1-2, 3-4, 5-6); bei anderer Anzahl neu würfeln, bis er passt
    let r = a.roll, k = Math.floor(6 / live.length) * live.length;
    while (r > k) r = 1 + Math.floor(Math.random() * 6);
    const m = live[Math.floor((r - 1) / (k / live.length))];
    s.raid.marked = m;
    L(s, tr`🎯 Gewürfelt ${a.roll}: ${getPlayer(s, m).hero.name} ist MARKED.`, 'log-turn', dgPid(s));
    fxEvent(s, { t: 'dgMarked', pid: m, uid: getPlayer(s, m).hero.uid, roll: r });
    if (!a.noFlip) dgMarkDone(s);                                                          // noFlip: Caverns of Time würfelt vor den Auslösern zu Zugbeginn (raid_cot.js)
};
function dgMarkDone(s) { s.raid.flipLeft = (CARDS[dgHero(s).id] || {}).dgFlip || 0; s.queue.push({ op: 'turn', step: 'dgFlip' }); }
// Hooks für weitere Dungeons: DG_TARGET (s, Angreifer, Zielliste) => Ziel | null; DG_PRE_ATTACK (s): nach dem letzten Flip, vor den Angriffen
// DG_FLIP_REPLACE (s, p) => true: dieser Flip-Schritt wird ersetzt (Wailing Caverns Mythic+: zufälliger Boss statt Flip im ersten Zug)
// DG_FLIPPED (s, Karte): eine Karte wurde aufgedeckt (Auslöser "when a card is flipped", Caverns of Time)
const DG_TARGET = [], DG_PRE_ATTACK = [], DG_FLIP_REPLACE = [], DG_FLIPPED = [];
// Flip: oberste Karte aufdecken und spielen; die nächste erst, wenn diese (mit allem, was darauf reagiert) aufgelöst ist
TURN_STEP_FX.dgFlip = (s, p) => {
    if (s.raid.flipLeft <= 0 || s.gameOver) { s.phase = 'main'; DG_PRE_ATTACK.forEach(f => f(s)); return; }   // danach: Angriffe (AI_SCRIPT), dann Zugende
    if (DG_FLIP_REPLACE.some(f => f(s, p))) return;
    s.raid.flipLeft--;
    dgRefill(s);
    if (!p.deck.length) { s.raid.flipLeft = 0; s.phase = 'main'; DG_PRE_ATTACK.forEach(f => f(s)); return; }
    const c = makeCardInst(p.deck.pop(), false, p.id);
    dgPlayFlipped(s, c, [{ op: 'turn', step: 'dgFlip' }]);
};
function dgPlayFlipped(s, c, then) {
    const p = dgP(s);
    L(s, tr`🃏 Flip: ${c.name}`, 'log-turn', p.id);
    if (s.raid.flipTurn !== s.turn) { s.raid.flipTurn = s.turn; s.raid.firstFlip = c.uid; }   // "the first Dungeon card flipped this turn" (Fairbanks, Scarlet Monastery)
    fxEvent(s, { t: 'raidEvent', id: c.id, uid: c.uid });
    DG_FLIPPED.forEach(f => f(s, c));
    s.chainPrep = { kind: 'card', pl: p.id, card: c, x: null, mode: null, targets: null, extra: {}, firstTarget: null, altPaid: true, dgFlip: true };
    q(s, { op: 'call', k: 'E:prepItem', a: {} });
    q(s, { op: 'call', k: 'E:dgFlipQueued', a: { uid: c.uid, then } });
}
EK.dgFlipQueued = (s, a) => {
    const onChain = (s.chain || []).some(it => it.card && it.card.uid === a.uid);
    if (!onChain) { s.queue.unshift(...(a.then || [])); return; }
    // Ohne Grund wäre das Fenster nach dem Auflösen weg (priorityStep) – mit Grund bleibt 'after' bis zum Schließen erhalten
    // Fenster der Aktionsphase eines Raiders (Entrance von Archimonde): das Zugende, auf das gerade gepasst wurde, fällt weg (CR 502.2)
    if (s.win && s.win.reason === 'action' && (a.then || []).length) { s.win.reason = 'dungeon'; s.win.after = []; }
    if (s.win) { s.win.reason = s.win.reason || 'dungeon'; s.win.after = [...(s.win.after || []), ...(a.then || [])]; }
    else s.queue.push(...(a.then || []));
};

// Angriffe: Dungeon-Held zuerst, dann die Allies in der Reihenfolge, in der sie ins Spiel kamen – jeder auf den MARKED-Helden
// (Admiral Ripsnarl: auf den Raider-Ally mit der höchsten gedruckten Gesundheit, wenn möglich). null = Zug beenden.
function dgNextAttack(s) {
    const p = dgP(s), m = dgMarkedP(s);
    for (const c of [p.hero, ...p.allies]) {
        // Schon angegriffen: nur erneut, wenn eine Karte ihn dafür bereit gemacht hat (c.dgAgain, z. B. Godfrey's Pistols)
        const again = c.dgAgain && c.dgAgain.turn === s.turn ? c.dgAgain.n : 0, done = c.attackCount && c.attackCount.turn === s.turn ? c.attackCount.n : (c.attackedTurn === s.turn ? 1 : 0);
        if (done > again || !canAttackNow(s, c, p)) continue;
        const list = attackTargets(s, c);
        let def = null;
        for (const f of DG_TARGET) { def = f(s, c, list) || null; if (def) break; }          // kartenbedingte Ziele (Scarlet Monastery: Scarlet Protector, Coordinated Attack, Loksey)
        if (!def && c.id === dgId(5)) {
            const al = list.filter(d => isAllyLike(d));
            if (al.length) { const top = Math.max(...al.map(d => (CARDS[d.id] || d).hp || 0)); def = al.find(d => ((CARDS[d.id] || d).hp || 0) === top); }
        }
        if (!def && m && list.includes(m.hero)) def = m.hero;
        // "must attack if able" (Curse of Frenzy, Vorn), MARKED-Held aber kein erlaubtes Ziel: ein erlaubtes, zuerst aus seiner Party (CR 600.2)
        if (!def && mustAttack(s, p.id).some(x => x.uid === c.uid)) def = (m && list.find(d => ctrlOf(s, d) === m.id)) || list[0] || null;
        if (!def) continue;
        return { type: 'ATTACK', attackerUid: c.uid, defenderUid: def.uid, actorId: p.id, desc: `${c.name} → ${def.name}` };
    }
    return null;
}
AI_SCRIPT.push((s, pid) => {
    if (!isDungeon(s) || pid !== dgPid(s)) return undefined;
    if (!canActMain(s, pid)) return null;
    const a = dgNextAttack(s);
    return a ? { action: a, score: 0, reason: a.desc } : null;
});

// ---------------------------------------------------------------- Werkzeuge
const dgDmg = (s, srcUid, tgtUid, amt, dt) => { if (amt > 0) dealDamage(s, { src: srcUid, tgt: tgtUid, amt, dt, ability: true }); };
// "this turn"-Boni für die Dungeon-Allies im Spiel
function dgAllyBuff(s, atk, kw, src) {
    for (const a of dgAllies(s)) { if (atk) addTM(a, { k: 'atk', v: atk, turn: s.turn }); if (kw) addTM(a, { k: kw, turn: s.turn }); }
    L(s, tr`${src}: Dungeon-Allies ${atk ? '+' + atk + ' ATK' : ''}${kw ? ' + ' + ({ ferocity: 'Ferocity', longRange: 'Long-Range', stealth: 'Stealth' }[kw] || kw) : ''} in diesem Zug.`, '', dgPid(s));
}
// Dungeon-Ally mit der höchsten gedruckten Gesundheit (bei Gleichstand: zufällig unter den gleich hohen – das Regelheft sagt nichts)
function dgTopAlly(s) {
    const al = dgAllies(s); if (!al.length) return null;
    const hp = a => (CARDS[a.id] || a).hp || 0, top = Math.max(...al.map(hp)), t = al.filter(a => hp(a) === top);
    return t[Math.floor(Math.random() * t.length)];
}
// Ausrüstung wechselt zum Helden eines anderen Spielers (Kontrollwechsel)
function dgGiveEquip(s, c, toPid) {
    const l = locate(s, c.uid); if (!l || l.zone !== 'equip' || l.pid === toPid) return;
    const from = getPlayer(s, l.pid).hero, to = getPlayer(s, toPid).hero;
    const arr = from.weapons.includes(c) ? from.weapons : from.armors; arr.splice(arr.indexOf(c), 1);
    (c.type === 'Weapon' ? to.weapons : to.armors).push(c); c.joinedTurn = s.turn;
    L(s, tr`🔀 ${c.name} → ${to.name}`, '', toPid);
}
// Zufällig abwerfen (n Karten)
function dgDiscardRandom(s, pid, n, src) {
    const p = getPlayer(s, pid);
    for (let i = 0; i < n && p.hand.length; i++) EK.discardDo(s, {}, p.hand[Math.floor(Math.random() * p.hand.length)].uid);
    if (n && !p.hand.length) L(s, tr`${src}: ${p.hero.name} hat keine Karten mehr.`, '', pid);
}
const dgOwnNonHero = (s, pid) => { const p = getPlayer(s, pid); return [...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing.filter(o => ctrlOf(s, o) === pid)]; };
const dgAbilEquipAlly = (s, pid) => dgOwnNonHero(s, pid).map(c => c.uid);

// ---------------------------------------------------------------- Karten-FX
// Boss-Allies und Allies
FX[dgId(5)] = {};
FX[dgId(6)] = {};
FX[dgId(7)] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: dgId(7), k: 'roll', a: { uid: c.uid } }); } },
    k: { roll: (s, a) => rollD6(s, 'Glubtok', `${dgId(7)}:roll2`, a),
         roll2: (s, a) => rollD6(s, 'Glubtok', `${dgId(7)}:set`, { ...a, r1: a.roll }),
         set: (s, a) => { const c = findCharacter(s, a.uid); const x = a.r1 + a.roll; L(s, tr`Arcane Power: gewürfelt ${a.r1} + ${a.roll} – Glubtok hat Assault ${x}.`, '', dgPid(s)); if (c) addTM(c, { k: 'assault', v: x, turn: s.turn }); } } };
FX[dgId(8)] = {};
FX[dgId(9)] = { enter: (s, c, pid) => q(s, { op: 'call', k: `${dgId(9)}:search`, a: { pid } }),
    k: { search: (s, a) => { const p = getPlayer(s, a.pid), i = p.deck.lastIndexOf(dgId(8));
        if (i < 0) { L(s, tr('Summon Helix: Helix Gearbreaker ist nicht im Dungeon-Deck.'), '', a.pid); return; }
        p.deck.splice(i, 1); p.deck.push(dgId(8)); L(s, tr('Summon Helix: Helix Gearbreaker kommt oben auf das Dungeon-Deck.'), '', a.pid); } } };
FX[dgId(10)] = {}; FX[dgId(11)] = {};
FX[dgId(12)] = { enter: (s, c, pid) => dgRaiders(s).forEach(i => dgDmg(s, c.uid, getPlayer(s, i).hero.uid, 3, 'Frost')) };
FX[dgId(13)] = {};
onEvt('damaged', (s, d) => {
    if (!isDungeon(s) || !d.amt) return;
    const t = findCharacter(s, d.tgt); if (!t || t.id !== dgId(13) || ctrlOf(s, t) !== dgPid(s)) return;
    const src = findCharacter(s, d.src), sp = src && ctrlOf(s, src);
    if (!src || !isChar(src) || !sp || !dgRaiders(s).includes(sp)) return;
    pushTrig(s, dgPid(s), dgId(13), [{ op: 'call', k: 'E:dgWatcher', a: { uid: t.uid, to: sp } }], t.uid);
});
EK.dgWatcher = (s, a) => { const t = findCharacter(s, a.uid); if (t && (t.damage || 0) === 4 && livePids(s).includes(a.to)) changeControl(s, t, a.to); };
FX[dgId(14)] = { enter: (s, c, pid) => { const m = dgMarkedP(s); if (m) m.allies.slice().forEach(a => dgDmg(s, c.uid, a.uid, 2, 'Melee')); } };
FX[dgId(15)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:dgBunny', a: {} }) };
EK.dgBunny = (s) => dgRaiders(s).forEach(i => dgDiscardRandom(s, i, 1, 'Mine Bunny'));
FX[dgId(16)] = {}; FX[dgId(17)] = {};

// Fähigkeiten
FX[dgId(18)] = { resolve: (s, it) => dgAllyBuff(s, 5, null, 'A Potent Plan') };
// Biding Her Time: jeder Raider (in Zugreihenfolge) wählt eine eigene Nicht-Helden-Karte im Spiel und legt sie oben auf das Deck ihres Besitzers
FX[dgId(19)] = { resolve: (s, it) => turnOrder(s).filter(i => dgRaiders(s).includes(i)).forEach(i => q(s, { op: 'call', k: `${dgId(19)}:pick`, a: { pid: i } })),
    k: { pick: (s, a) => { const cands = [...dgAbilEquipAlly(s, a.pid), ...getPlayer(s, a.pid).resources.map(r => r.card.uid)]; if (!cands.length) return;
            mustPick(s, a.pid, tr('Biding Her Time: Eigene Karte oben auf das Deck legen'), 'Biding Her Time', cands, `${dgId(19)}:do`, a, u => { const c = findCharacter(s, u); const l = locate(s, u); return l && l.zone === 'resource' ? -1 : -cardValue(s, c); }); },
         do: (s, a, u) => { const l = locate(s, u); if (!l) return;
            if (l.zone === 'resource') { const p = getPlayer(s, l.pid), r = l.res; p.resources.splice(p.resources.indexOf(r), 1); const c = r.card; resetInst(c); getPlayer(s, c.owner || l.pid).deck.push(deckId(c)); L(s, tr`Biding Her Time: Eine Ressource kommt oben auf das Deck.`, '', a.pid); return; }
            const c = l.c; L(s, tr`Biding Her Time: ${c.name} kommt oben auf das Deck.`, '', a.pid); leavePlay(s, c, 'deckTop', { destroyed: false }); } } };
// The Brotherhood Assembles: oberste drei aufdecken, Dungeon-Allies ins Spiel, Rest auf den Friedhof
FX[dgId(20)] = { resolve: (s, it) => { const p = dgP(s), ids = [];
    for (let i = 0; i < 3; i++) { dgRefill(s); if (!p.deck.length) break; ids.push(p.deck.pop()); }
    L(s, tr`The Brotherhood Assembles: ${ids.map(id => CARDS[id].name).join(', ') || '–'}`, '', p.id);
    for (const id of ids) { const c = makeCardInst(id, false, p.id); if (CARDS[id].type === 'Ally') putIntoPlay(s, c, p.id); else p.graveyard.push(c); } } };
FX[dgId(21)] = { resolve: (s, it) => { const t = dgTopAlly(s); if (t) { it.attachTo = t.uid; L(s, tr`Building Her Forces → ${t.name}`, '', it.pl); } } };
FX[dgId(22)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (m) dgDmg(s, dgHero(s).uid, m.hero.uid, 3 * dgAllies(s).length, 'Melee'); } };
// The Casualties of War: jeder Raider würfelt, dann wählt und zerstört er eine passende eigene Karte
FX[dgId(23)] = { resolve: (s, it) => turnOrder(s).filter(i => dgRaiders(s).includes(i)).forEach(i => q(s, { op: 'call', k: `${dgId(23)}:roll`, a: { pid: i } })),
    k: { roll: (s, a) => rollD6(s, 'The Casualties of War', `${dgId(23)}:pick`, a),
         pick: (s, a) => { const p = getPlayer(s, a.pid), r = a.roll;
            const kind = r <= 3 ? 'ally' : r === 4 ? 'equipment' : r === 5 ? 'ability' : 'resource';
            const cands = kind === 'ally' ? p.allies.map(c => c.uid) : kind === 'equipment' ? [...p.hero.weapons, ...p.hero.armors].map(c => c.uid)
                : kind === 'ability' ? p.ongoing.filter(o => ctrlOf(s, o) === a.pid).map(c => c.uid) : p.resources.map(x => x.card.uid);
            L(s, tr`The Casualties of War: ${p.hero.name} würfelt ${r}.`, '', a.pid);
            if (!cands.length) return;
            mustPick(s, a.pid, tr`The Casualties of War: Eigene Karte zerstören (${r})`, 'The Casualties of War', cands, `${dgId(23)}:do`, a, u => { const l = locate(s, u); return l && l.zone === 'resource' ? (l.res.exhausted ? 1 : 0) : -cardValue(s, l && l.c); }); },
         do: (s, a, u) => { const l = locate(s, u); if (!l) return; if (l.zone === 'resource') destroyResource(s, u); else destroy(s, l.c); } } };
FX[dgId(24)] = { resolve: (s, it) => dgAllyBuff(s, 2, 'ferocity', 'Defias to the Core') };
// The Die Is Cast: geht beim Eintreten an den Controller des MARKED-Helden; seine Kraft unterbricht eine Dungeon-Fähigkeit
FX[dgId(25)] = { entered: (s, c, pid) => { const m = dgMarkedP(s); if (!m) return; const p = getPlayer(s, pid); const i = p.ongoing.indexOf(c); if (i >= 0) { p.ongoing.splice(i, 1); m.ongoing.push(c); L(s, tr`The Die Is Cast: ${m.hero.name} erhält die Kontrolle.`, '', m.id); } },
    powers: [{ key: 'cast', label: tr('(1), zerstören: Dungeon-Fähigkeit unterbrechen'), cost: 1, selfCost: selfDestroyCost,
        slots: (s, pid) => [{ label: tr('Dungeon-Fähigkeit auf der Kette'), cands: isDungeon(s) ? (s.chain || []).filter(it => it.kind === 'card' && it.card.type === 'Ability' && it.pl === dgPid(s) && !it.interrupted).map(it => it.card.uid) : [], harm: true }],
        resolve: (s, it) => { const u = T(it)[0]; if (u) interruptUid(s, u); } }] };
// Do or Die: der Controller des MARKED-Helden wählt
FX[dgId(26)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return;
        ask(s, { pid: m.id, prompt: tr('Do or Die: Wähle'), src: 'Do or Die', opts: [{ label: tr('Drei zufällige Karten abwerfen'), v: 0, ai: 3 - Math.min(3, m.hand.length) + 1 }, { label: tr('Drei eigene Allies zerstören'), v: 1, ai: 4 - Math.min(3, m.allies.length) * 1.5 }], k: `${dgId(26)}:go`, a: { pid: m.id } }); },
    k: { go: (s, a, v) => { if (!v) { dgDiscardRandom(s, a.pid, 3, 'Do or Die'); return; } const p = getPlayer(s, a.pid);
            const n = Math.min(3, p.allies.length); if (!n) return;
            pickN(s, a.pid, tr`Do or Die: ${n} eigene Allies zerstören`, 'Do or Die', p.allies.map(c => c.uid), n, 'E:dgDestroyAll', {}, u => -cardValue(s, findCharacter(s, u))); } } };
EK.dgDestroyAll = (s, a, v) => { const list = Array.isArray(v) ? v : (a.list || []); list.forEach(u => { const c = findCharacter(s, u); if (c) destroy(s, c); }); };
FX[dgId(27)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (m) it.attachTo = m.hero.uid; } };
onEvt('allyEnters', (s, d) => {
    if (!isDungeon(s) || d.pid !== dgPid(s)) return;
    for (const o of allPl(s).flatMap(p => p.ongoing)) if (o.id === dgId(27) && o.attachedTo && active(s, o) && livePids(s).includes(ctrlOf(s, findCharacter(s, o.attachedTo)))) pushTrig(s, ctrlOf(s, o), dgId(27), [{ op: 'call', k: 'E:dgFiery', a: { ally: d.uid, hero: o.attachedTo } }], o.uid);
    // Defias Cannon: "When an ally enters play under your control" – hier nicht (Dungeon-Allies); siehe unten
});
EK.dgFiery = (s, a) => { const al = findCharacter(s, a.ally), h = findCharacter(s, a.hero); if (al && h && livePids(s).includes(ctrlOf(s, h))) dgDmg(s, al.uid, h.uid, 3, 'Fire'); };
FX[dgId(28)] = { resolve: (s, it) => { const m = s.raid.marked; turnOrder(s).filter(i => dgRaiders(s).includes(i) && i !== m).forEach(i => q(s, { op: 'call', k: `${dgId(28)}:pick`, a: { pid: i } })); },
    k: { pick: (s, a) => { const c = dgAbilEquipAlly(s, a.pid); if (!c.length) return; mustPick(s, a.pid, tr('Hope Is Lost: Eigene Fähigkeit, Ally oder Ausrüstung zerstören'), 'Hope Is Lost', c, 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); } } };
FX[dgId(29)] = { resolve: (s, it) => turnOrder(s).filter(i => dgRaiders(s).includes(i)).forEach(i => q(s, { op: 'call', k: `${dgId(29)}:keep`, a: { pid: i } })),
    k: { keep: (s, a) => { const p = getPlayer(s, a.pid); if (p.allies.length <= 1) return;
            mustPick(s, a.pid, tr('"I Always Excelled at Poisons": Welcher Ally bleibt? (alle anderen werden zerstört)'), 'I Always Excelled at Poisons', p.allies.map(c => c.uid), `${dgId(29)}:do`, a, u => cardValue(s, findCharacter(s, u))); },
         do: (s, a, u) => getPlayer(s, a.pid).allies.filter(c => c.uid !== u).forEach(c => destroy(s, c)) } };
FX[dgId(30)] = { resolve: (s, it) => { for (const i of turnOrder(s).filter(x => dgRaiders(s).includes(x))) { const p = getPlayer(s, i); const n = discardHand(s, p);
        if (n) { drawCards(s, p, n); dgDmg(s, dgHero(s).uid, p.hero.uid, n, 'Fire'); } } } };
FX[dgId(31)] = { resolve: (s, it) => { const h = dgHero(s); [h, ...dgAllies(s)].forEach(c => heal(s, h.uid, c.uid, 10)); } };
FX[dgId(32)] = { resolve: (s, it) => dgAllyBuff(s, 2, 'longRange', 'Marked for Death') };
FX[dgId(33)] = { resolve: (s, it) => { const t = dgTopAlly(s); if (t) { it.attachTo = t.uid; L(s, tr`"MY FATE IS MY OWN!" → ${t.name}`, '', it.pl); } } };
onEvt('damaged', (s, d) => {
    if (!isDungeon(s) || !d.amt) return;
    const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero' || !dgRaiders(s).includes(ctrlOf(s, t))) return;
    for (const o of allPl(s).flatMap(p => p.ongoing)) if (o.id === dgId(33) && o.attachedTo === d.src && active(s, o)) pushTrig(s, ctrlOf(s, o), dgId(33), [{ op: 'call', k: 'E:dgFate', a: { pid: ctrlOf(s, t) } }], o.uid);
});
EK.dgFate = (s, a) => { if (livePids(s).includes(a.pid)) dgDiscardRandom(s, a.pid, 2, 'MY FATE IS MY OWN!'); };
// Nightmare Elixir: die Raider wählen den Helden (raidChooser) – das Anhängen geschieht im folgenden placeAbility-Schritt
FX[dgId(34)] = { resolve: (s, it) => { const who = raidChooser(s), heroes = dgRaiders(s).map(i => getPlayer(s, i).hero.uid); if (!who || !heroes.length) return;
        mustPick(s, who, tr('Nightmare Elixir: An welchen Raider-Helden anhängen?'), 'Nightmare Elixir', heroes, `${dgId(34)}:at`, { item: it.id }, u => { const h = findCharacter(s, u); return h ? hpOf(s, h) - h.damage : 0; }); },
    k: { at: (s, a, u) => { const st = s.queue.find(x => x.op === 'call' && x.k === 'E:placeAbility' && x.a && x.a.it && x.a.it.id === a.item); if (st) st.a.it.attachTo = u; } } };
FX[dgId(35)] = { resolve: (s, it) => dgAllyBuff(s, 2, 'stealth', 'Sneak Attack') };
FX[dgId(36)] = { resolve: (s, it) => { const n = dgAllies(s).length, h = dgHero(s); if (!n) return; dgRaiders(s).flatMap(i => getPlayer(s, i).allies).forEach(a => dgDmg(s, h.uid, a.uid, n, 'Melee')); } };

// Ausrüstung
FX[dgId(37)] = {};
const dgToMarked = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:dgToMarked', a: { uid: c.uid } }) };
EK.dgToMarked = (s, a) => { const c = findCharacter(s, a.uid), m = dgMarkedP(s); if (c && m) dgGiveEquip(s, c, m.id); };
FX[dgId(38)] = { ...dgToMarked,
    powers: [{ key: 'gunpowder', label: tr('Würfeln, zerstören: so viel Feuerschaden'), cost: 0, myTurn: true, selfCost: selfDestroyCost,
        slots: (s, pid) => [{ label: tr('Held oder Ally'), cands: targetCands(s, pid, { char: true }), harm: true }],
        resolve: (s, it) => rollD6(s, 'Defias Gunpowder', 'E:dgGunpowder', { pid: it.pl, tgt: T(it)[0] }) }] };
EK.dgGunpowder = (s, a) => { const h = getPlayer(s, a.pid).hero; L(s, tr`Defias Gunpowder: gewürfelt ${a.roll}.`, '', a.pid); if (a.tgt && findCharacter(s, a.tgt)) dealDamage(s, { src: h.uid, tgt: a.tgt, amt: a.roll, dt: 'Fire', ability: true }); };
FX[dgId(39)] = { ...dgToMarked,
    on: { allyEnters: (s, c, d, pid) => { if (d.pid === pid && isDungeon(s) && pid !== dgPid(s)) trig(s, { id: dgId(39), k: 'ask', a: { pid, ally: d.uid } }); } },
    k: { ask: (s, a) => { const al = findCharacter(s, a.ally); if (!al) return;
            mayPick(s, a.pid, tr`Defias Cannon: ${al.name} fügt einem Dungeon-Ally 2 Feuerschaden zu?`, 'Defias Cannon', targetCands(s, a.pid, { ally: true, side: 'enemy' }).filter(u => dgMine(s, findCharacter(s, u))), `${dgId(39)}:hit`, a); },
         hit: (s, a, u) => { const al = findCharacter(s, a.ally); if (al && u) dgDmg(s, al.uid, u, 2, 'Fire'); } } };
FX[dgId(40)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:dgStickHeal', a: {} }) };
EK.dgStickHeal = (s) => { const h = dgHero(s); heal(s, h.uid, h.uid, 5); };
