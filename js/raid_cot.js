// ============================================================================
// RAID: Caverns of Time (DOM-frei). Regelheft: docs/wow_raid_caverns.txt, Kartentexte von den Scans: docs/wow_ocr_caverns_raid.txt.
// Set 103 "caverns raid": IDs 36900 + Kartennummer (1–39), Tokens 36951 Doomguard und 36952 Ghoul (Bilder Nr. 101/102).
// Läuft wie ein Dungeon ohne Boss-Spieler (Ablauf, MARKED, Flip, Angriffe, Hand → Deck, Abwerfen → Millen: dungeon.js), steht in der Auswahl
// aber bei den Raids (raidGroup). Statt Level Up gibt es einen verdeckten Heldenstapel (heroStack): Fällt der Caverns-Held, kommt der nächste mit
// Entrance ins Spiel, ohne den alten Schaden und mit neuer uid. Unterschiede zu den Dungeons:
//  - MARKED wird zu Beginn des Caverns-Zuges bestimmt, vor den Auslösern "At the start of …" (Giant Infernal trifft den MARKED-Helden)
//  - Events sind ein eigener Kartentyp (keine Fähigkeit, keine Quest). Die beiden Raid Warnings bleiben im Spiel (Bonus-Zone p.strand des Bosses)
//  - "While a Boss ally is in play": Boss-Allies schützen den Helden, egal wer sie kontrolliert, und geben beim Tod durch Schaden jedem Raider eine Karte
// Spieler merkt sich der Raid über uids oder NET_PID_KEYS, nie über nackte Spieler-IDs (Hotseat/Online tauschen die IDs).
// ============================================================================
const COT = { SET: 103, BASE: 36900 };
const ctId = n => COT.BASE + n;
const CTC = { AEONUS: ctId(1), ARCH: ctId(2), SYLV: ctId(3), TYR: ctId(4), MAL: ctId(5), MANN: ctId(6), MURO: ctId(7), AZSH: ctId(8), SWARM: ctId(9), BOMB: ctId(10), DOOM: ctId(11), DFIRE: ctId(12), FELB: ctId(13), HOWL: ctId(14), MARK: ctId(15),
    ANETH: ctId(16), EPOCH: ctId(17), KAZ: ctId(18), MEAT: ctId(19), PERO: ctId(20), SALR: ctId(21), DEVA: ctId(22), STALK: ctId(23), FELG: ctId(24), INFERNAL: ctId(25), SUPP: ctId(26), WARDEN: ctId(27), FOOT: ctId(28), HUNT: ctId(29),
    CALL: ctId(30), DEVOUR: ctId(31), DREAD: ctId(32), ECHO: ctId(33), LORD: ctId(34), MOON: ctId(35), QUEEN: ctId(36), ANNI: ctId(37), DARK: ctId(38), TIME: ctId(39), DGUARD: ctId(51), GHOUL: ctId(52) };

// ---------------------------------------------------------------- Kartendaten (Texte wortgleich von den Scans)
(function () {
    const R = { set: COT.SET, raidOnly: true, noTest: true, scanOnly: true, dungeonCard: true };
    const done = (n, x) => { const id = ctId(n), v = Object.assign(CARDS[id], { num: n, ...R, ...x }); delete CARDS[id];
        Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); };   // nicht im Deck-Builder, in Boostern, in den Kartentests
    const hero = (n, name, dt, hp, types, flip, assault, kw, text) => { H(ctId(n), name, hp, null, 'Neutral', null, text);
        done(n, { rarity: 'Rare', atk: 0, atkType: dt, boss: true, race: types.join(' '), heroTypes: types, dgFlip: flip, assault, dgKw: kw, typeLine: `Caverns Hero — ${types.join(' ')}` }); };
    const LR = ['longRange'];
    hero(1, 'Aeonus', 'Melee', 25, ['Infinite', 'Dragonkin'], 2, 3, LR, 'Flip 2, Assault 3, Long-Range <p> Entrance: A random Raider skips their next turn. <p> When Aeonus flips the second Caverns card on his turn, if it does not share a type with the first Caverns card flipped this turn, flip an additional Caverns card.');
    hero(2, 'Archimonde the Defiler', 'Shadow', 30, ['Eredar', 'Demon', 'Warlock'], 1, 4, LR, 'Flip 1, Assault 4, Long-Range <p> Entrance: Flip a Caverns card for each Caverns hero that has been defeated. <p> When a Caverns card is flipped, do the following: <p> Ally: Each Raider chooses and destroys an ally he controls. <p> Ability: Each Raider chooses and discards a card. <p> Event: Each Raider chooses two face up resources he controls and turns them face down.');
    hero(3, 'Echo of Sylvanas', 'Shadow', 25, ['Undead', 'Echo'], 2, 3, LR, "Flip 2, Assault 3, Long-Range <p> Entrance: Put a 3 [Melee] / 3 [Health] Ghoul ally token into play for each Caverns hero that has been defeated. <p> At the start of Sylvanas' turn, put a 3 [Melee] / 3 [Health] Ghoul ally token into play. Then, if she controls five or more Ghouls, she deals 10 shadow damage to each Raiding hero.");
    hero(4, 'Echo of Tyrande', 'Arcane', 25, ['Night Elf', 'Echo'], 2, 4, LR, 'Flip 2, Assault 4, Long-Range <p> Entrance: Tyrande deals 3 arcane damage to each Raiding hero for each Caverns hero that has been defeated. <p> When Tyrande deals damage to a Raiding hero, if she has dealt 10 or more damage to that hero this turn, reveal cards from the top of the Caverns deck until a Boss ally is revealed. Put that ally into play and shuffle the other revealed cards into the Caverns deck. This power triggers only once per turn for each Raiding hero.');
    hero(5, "Mal'Ganis", 'Shadow', 25, ['Dreadlord', 'Demon'], 2, 3, [], "Flip 2, Assault 3 <p> Entrance: Mal'Ganis deals 1 shadow damage to each Raiding hero and ally for each Caverns hero that has been defeated. <p> Mal'Ganis has an additional Assault 5 while attacking a Raiding hero with less damage on it than Mal'Ganis.");
    hero(6, 'Mannoroth the Destructor', 'Melee', 30, ['Pit Lord', 'Demon', 'Warrior'], 1, 8, ['smash'], 'Flip 1, Assault 8, Smash <p> Mannoroth has +5 [Health] and an additional Assault 2 for each Caverns hero that has been defeated. <p> Mannoroth must attack the ally with the lowest remaining health if able.');
    hero(7, 'Murozond', 'Arcane', 30, ['Infinite', 'Dragonkin', 'Aspect'], 0, 0, LR, "Long-Range <p> If Murozond is the first Caverns hero, put him on the bottom of the Caverns hero pile. <p> Entrance: Put a time counter on Murozond for each Caverns hero that has been defeated. <p> At the start of Murozond's turn, put a time counter on him. <p> Murozond has Flip X and Assault X, where X is the number of time counters on him.");
    hero(8, 'Queen Azshara', 'Arcane', 25, ['Night Elf', 'Mage'], 2, 0, [], "Flip 2 <p> Azshara enters play with six guard counters on her. <p> If Azshara would be dealt damage, remove a guard counter from her instead. Then, if none remain, she is defeated. <p> At the start of Azshara's turn, each Raider puts the top two cards of his deck into his graveyard. Put a guard counter on Azshara for each raider that put cards into his graveyard with a combined cost of 8 or higher. <p> While Azshara has twelve or more guard counters on her, she has an additional Flip 2, and Caverns allies have Assault 2.");
    const abil = (n, name, text, x = {}) => { Ab(ctId(n), name, 0, null, null, text); done(n, { rarity: 'Uncommon', typeLine: 'Caverns Ability' + (x.attach ? ' — Attachment' : ''), ...x }); };
    abil(9, 'Carrion Swarm', "The Caverns hero deals 4 shadow damage to each Raiding hero, and 2 shadow damage to each Raiding ally. <p> Ongoing: Raiding heroes and allies can't be healed. <p> When a Caverns hero is defeated, destroy this ability.", { ongoing: true });
    abil(10, 'Distortion Bomb', 'Choose one of the following at random: Destroy all Raiding abilities, allies, and equipment with an even cost; or destroy all Raiding abilities, allies, and equipment with an odd cost.');
    abil(11, 'Doom', "Attach to the MARKED hero. <p> Ongoing: At the start of the Caverns hero's turn, put the top card of attached hero's controller's deck into his graveyard. If an ally was put into a graveyard this way, put a 5 [Shadow] / 5 [Health] Doomguard Demon Monster ally token into play.", { ongoing: true, attach: true });
    abil(12, 'Doomfire', "Attach to the MARKED hero and put a flame counter on this ability. <p> Ongoing: At the start of the Caverns hero's turn, choose one at random: Put a flame counter on this ability; or the Caverns hero deals fire damage to attached hero equal to the number of flame counters on this ability.", { ongoing: true, attach: true });
    abil(13, 'Felblade', 'The Caverns hero has Assault 2 this turn. <p> Ongoing: When the Caverns hero deals combat damage to the MARKED hero, the Caverns hero deals that much fire damage to each other Raiding hero. <p> When a Caverns hero is defeated, destroy this ability.', { ongoing: true });
    abil(14, 'Howl of Azgalor', "Ongoing: Raiders can't play abilities. <p> When a Caverns hero is defeated, destroy this ability.", { ongoing: true });
    abil(15, "Mark of Kaz'rogal", "Attach to the MARKED hero. <p> Ongoing: At the start of the Caverns hero's turn, attached hero's controller chooses one: the Caverns hero deals 6 shadow damage to attached hero; or the Caverns hero deals 3 shadow damage to each other Raiding hero.", { ongoing: true, attach: true });
    // [Nummer, Name, ATK, Schadensart, Leben, Typen, Klasse, Text, Extra]
    const ally = (n, name, atk, dt, hp, types, klass, text, x = {}) => { A(ctId(n), name, 0, atk, dt, hp, 'Neutral', types[0], klass, text);
        done(n, { rarity: 'Common', allyTypes: [...types, ...(klass ? [klass] : [])], typeLine: `Caverns Ally — ${types.join(' ')}${klass ? ' ' + klass : ''}, ${atk} [${dt}] / ${hp} Health`, ...x }); };
    const B = { dgBoss: true, rarity: 'Rare' }, BT0 = "Boss (The Caverns hero can't be attacked, and when this ally is dealt fatal damage, each Raider may draw a card.) <p> ";
    ally(16, 'Anetheron', 1, 'Melee', 10, ['Dreadlord', 'Demon'], '', BT0 + 'Absorb <p> Caverns Hero 2+: Anetheron has Assault 1 for each Caverns hero that has been defeated.', { ...B, absorb: true });
    ally(17, 'Epoch Hunter', 1, 'Melee', 12, ['Infinite', 'Dragonkin'], '', BT0 + "When Epoch Hunter enters play, the Caverns hero has +3 ATK this turn. <p> Caverns Hero 2+: Each Raid ability attached to a Raiding hero triggers an additional time at the start of the Caverns hero's turn.", B);
    ally(18, "Kaz'rogal", 1, 'Melee', 12, ['Doomguard', 'Demon'], '', BT0 + "When Kaz'rogal enters play, he deals 4 shadow damage to the hero of each Raider that controls no ready resources. <p> Caverns Hero 2+: Kaz'rogal has Assault 1 for each exhausted resource the MARKED hero controls.", B);
    ally(19, 'Meathook', 2, 'Melee', 11, ['Abomination'], '', BT0 + 'When Meathook enters play, exhaust all Raiding heroes and allies. <p> Caverns Hero 2+: Raiding allies that can attack must attack Meathook if able.', B);
    ally(20, "Peroth'arn", 1, 'Shadow', 11, ['Satyr', 'Demon'], 'Warlock', BT0.replace('The Caverns hero', 'The Raid hero') + "When a Raiding hero would be dealt damage, it's dealt that much +1 instead. <p> Caverns Hero 2+: Flip 1.", B);
    ally(21, 'Salramm the Fleshcrafter', 2, 'Shadow', 10, ['Necromancer'], '', BT0 + 'Salramm attacks the ally with the lowest remaining health if able. <p> Caverns Hero 2+: When Salramm deals fatal damage to a defending ally, put a 3 [Melee] / 3 [Health] Ghoul ally token into play.', B);
    ally(22, 'Doomguard Devastator', 5, 'Melee', 4, ['Doomguard', 'Demon'], '', 'When this ally enters play, exhaust all opposing heroes and allies with Protector.');
    ally(23, 'Fel Stalker', 3, 'Shadow', 2, ['Felhunter', 'Demon'], '', 'This ally has +3 ATK while attacking a Raiding hero with no ready resources.');
    ally(24, 'Felguard', 7, 'Melee', 3, ['Felguard', 'Demon'], '', 'This ally attacks the Raiding ally with the highest remaining health if able.');
    ally(25, 'Giant Infernal', 4, 'Fire', 1, ['Infernal', 'Demon'], '', "At the start of the Caverns hero's turn, this ally deals 10 fire damage to the MARKED hero.");
    ally(26, 'Infinite Suppressor', 1, 'Arcane', 5, ['Infinite', 'Dragonkin'], '', "Raiding allies lose and can't have powers.");
    ally(27, 'Infinite Warden', 2, 'Melee', 3, ['Infinite', 'Dragonkin'], '', 'This ally attacks the Raiding ally with the lowest remaining health if able.');
    ally(28, 'Time-Twisted Footman', 3, 'Melee', 2, ['Human', 'Echo'], '', 'Prevent all damage that would be dealt to this ally by Raiding allies with an odd cost.');
    ally(29, 'Time-Twisted Huntress', 3, 'Ranged', 2, ['Night Elf', 'Echo'], '', 'Prevent all damage that would be dealt to this ally by Raiding allies with an even cost.');
    // Events: eigener Kartentyp – weder Fähigkeit noch Quest (ctStay: bleibt als "Ongoing" im Spiel)
    const event = (n, name, of, text, x = {}) => { CARDS[ctId(n)] = { id: ctId(n), name, type: 'Event', cost: 0, text, faction: 'Neutral' }; done(n, { rarity: 'Uncommon', cotEvent: true, typeLine: 'Caverns Event' + (of ? ' — ' + of : ''), ...x }); };
    event(30, 'Call of the Legion', 'Archimonde', 'Each Raider chooses and discards two cards. <p> If Archimonde is the Caverns hero, flip two additional Caverns cards.');
    event(31, 'Devourer of Time', 'Aeonus', "Each Raider puts an ability, ally, and equipment he controls into their owner's hands. <p> If Aeonus is the Caverns hero, each Raider puts all abilities, allies, and equipment he controls into their owner's hands.");
    event(32, 'Dread Force', "Mal'Ganis", "Exhaust all Raiding heroes and allies. <p> If Mal'Ganis is the Caverns hero, double his ATK this turn.");
    event(33, 'Echo of Death', 'Echo of Sylvanas', 'Put two 3 [Melee] / 3 [Health] Ghoul ally tokens into play. <p> If Sylvanas is the Caverns hero, put four into play instead.');
    event(34, 'Lord of the Pit', 'Mannoroth', 'The first time the Caverns hero attacks this turn, ready him. <p> If Mannoroth is the Caverns hero, when he deals combat damage to an opposing hero this turn, put a 5 [Shadow] / 5 [Health] Doomguard Demon Monster ally token into play.');
    event(35, 'Moonstrike', 'Echo of Tyrande', 'The Caverns hero deals 10 arcane damage to the Raiding heroes divided as the Raiders choose. <p> If Tyrande is the Caverns hero, she deals 30 arcane damage to the Raiding heroes divided as the Raiders choose instead.');
    event(36, 'Queen of Madness', 'Azshara', 'Flip an additional Caverns card for each Caverns hero that has been defeated. <p> If Azshara is the Caverns hero, put four guard counters on her.');
    const W0 = 'Exhaust two friendly allies that share a [Horde] or [Alliance] race >>> Destroy this event. Any Raider may use this power.';
    event(37, 'Raid Warning: Annihilation', '', "Ongoing: At the start of the Caverns hero's next turn, a random Raider destroys all abilities, allies, and equipment he controls, then remove this event from the game. <p> " + W0, { ctStay: true, imgName: 'Raid Warning Annihilation' });
    event(38, 'Raid Warning: Dark Summoning', '', "Ongoing: At the start of the Caverns hero's next turn, flip two additional Caverns cards, then remove this event from the game. <p> " + W0, { ctStay: true, imgName: 'Raid Warning Dark Summoning' });
    event(39, 'Time Fracture', 'Murozond', 'Switch the ATK and Health of each Raiding ally this turn. <p> If Murozond is the Caverns hero, double the number of time counters on him.');
    const token = (n, num, name, atk, dt, hp, types, typeLine) => { A(ctId(n), name, 0, atk, dt, hp, 'Neutral', types[0], '', ''); done(n, { rarity: 'Common', isToken: true, allyTypes: types, typeLine, num }); };
    token(51, 101, 'Doomguard', 5, 'Shadow', 5, ['Doomguard', 'Demon'], 'Monster Token Ally — Doomguard Demon, 5 [Shadow] / 5 Health');
    token(52, 102, 'Ghoul', 3, 'Melee', 3, ['Ghoul'], 'Token Ally — Ghoul, 3 [Melee] / 3 Health');
})();

// ---------------------------------------------------------------- Deck
// ANNAHME: Das Caverns-Deck hat 60 Karten (Verpackung: "60 card Caverns of Time Raid Deck", dazu 8 Helden), eine Liste mit Stückzahlen ist
// nirgends veröffentlicht. Hersteller-Text: "The deck also includes ten events". Mit gleicher Anzahl je Kartentyp ergibt nur
// Boss-Allies 2×, Allies 3×, Fähigkeiten 2×, Events 1× genau 60 mit einem sinnvollen Deck (12 + 24 + 14 + 10). Nach dem Nachzählen nur hier ändern.
const COT_COUNT = n => n <= 15 ? 2 : n <= 21 ? 2 : n <= 29 ? 3 : 1;
const COT_DECK = [];
for (let n = 9; n <= 39; n++) for (let i = 0; i < COT_COUNT(n); i++) COT_DECK.push(ctId(n));
const COT_HEROES = [1, 2, 3, 4, 5, 6, 7, 8].map(ctId);

// ---------------------------------------------------------------- Zugriff
const isCot = s => !!(s && s.raid && s.raid.id === 'cot');
const ctBeaten = s => s.raid.beaten || 0;                                                 // "each Caverns hero that has been defeated"
const ct2 = s => ctBeaten(s) >= 1;                                                        // "Caverns Hero 2+"
const ctIs = (s, id) => isCot(s) && dgHero(s).id === id && !dgHero(s).raidGone;           // "If … is the Caverns hero"
const ctRaiders = s => turnOrder(s).filter(i => dgRaiders(s).includes(i)).map(i => getPlayer(s, i));
const ctRaidAlly = (s, c) => !!c && isAllyLike(c) && dgRaiders(s).includes(ctrlOf(s, c));
const ctInPlay = (s, id) => allPl(s).reduce((n, p) => n + p.allies.filter(a => a.id === id && active(s, a)).length, 0);
const ctOngoing = (s, id) => allPl(s).flatMap(p => p.ongoing).filter(o => o.id === id && active(s, o));
const ctCost = c => (CARDS[c.id] || c).cost || 0;
const ctOwn = (s, p) => [...p.ongoing.filter(o => ctrlOf(s, o) === p.id), ...p.allies, ...p.hero.weapons, ...p.hero.armors];
const ctHeroDmg = (s, tgt, amt, dt) => dgDmg(s, dgHero(s).uid, tgt, amt, dt);              // "the Caverns hero deals …"
const ctToken = (s, id, n = 1) => { for (let i = 0; i < n; i++) makeToken(s, id, dgPid(s)); };
const ctPush = (s, id, k, a = {}, uid = null) => pushTrig(s, dgPid(s), id, [{ op: 'call', k: `${id}:${k}`, a }], uid);

// ---------------------------------------------------------------- Raid-Eintrag
RAIDS.cot = {
    id: 'cot', name: 'Caverns of Time', bossName: 'Caverns of Time', dungeon: true, raidGroup: true, heroStack: true, order: 7, stages: 8, stageDraw: false, eventPhase: false, afterDraw: 'ctFlip',
    bg: 'Caverns of Time Raid Deck.webp', minRaiders: 1, maxRaiders: 3, recRaiders: 3, bossMulligan: false, noHumanBoss: true,
    intro: 'Raid ohne Boss-Spieler: Er spielt sich selbst. Jeden Zug wird ein Held zufällig MARKIERT, der Raid deckt Karten auf und greift ihn an. Fällt ein Boss, tritt sofort der nächste an. Boss-Allies schützen ihn vor Angriffen.',
    // Regelheft "Raid Difficulty Modes"; Heroic: "five to seven heroes" – die Anzahl entscheidet der Zufall
    modes: {
        novice: { label: 'Novice', heroes: [3, 3], dungeonFirst: false, hint: '3 Helden · Raider beginnen' },
        experienced: { label: 'Experienced', heroes: [3, 3], dungeonFirst: true, hint: '3 Helden · Caverns beginnen' },
        heroic: { label: 'Heroic', heroes: [5, 7], dungeonFirst: true, hint: '5 bis 7 Helden · Caverns beginnen' },
        legendary: { label: 'Legendary', heroes: [8, 8], dungeonFirst: true, hint: 'Alle 8 Helden · Caverns beginnen' },
    },
    bossHero: st => ctId(Math.max(1, Math.min(8, st || 1))),
    get mainDeck() { return COT_DECK; },
    setup(s) {
        const M = dgModesOf('cot'), mode = M[s.raid.mode] || M[s.raid.mode = dgModeKey('cot', s.raid.mode)], [lo, hi] = mode.heroes, p = dgP(s);
        const pile = shuffleDeck(COT_HEROES.slice()).slice(0, lo + Math.floor(Math.random() * (hi - lo + 1)));   // letztes Element liegt oben
        if (pile[pile.length - 1] === CTC.MURO) pile.unshift(pile.pop());                  // "If Murozond is the first Caverns hero, put him on the bottom of the Caverns hero pile."
        Object.assign(s.raid, { beaten: 0, ctTotal: pile.length, ctPile: pile, ctGone: [], marked: null, flipLeft: 0 });
        p.hand = []; p.strand = [];
        ctHeroIn(s, true);                                                                 // der erste Held: Entrance wird nicht ausgeführt
        if (!mode.dungeonFirst) {                                                          // Novice: der erste Raider beginnt
            const first = s.pids.find(i => i !== s.raid.boss);
            s.activePlayer = first; s.lastTurnOf = { [first]: 1 }; s.pids.forEach(i => { if (i !== first) s.lastTurnOf[i] = 0; });
        }
    },
    // Auch der allererste Zug der Caverns hat Auslöser zu Zugbeginn, MARKED und Flip ("even on the very first Caverns turn")
    begin(s) {
        dgP(s).hand = [];
        if (s.activePlayer === s.raid.boss) { s.phase = 'start'; s.queue.push({ op: 'turn', step: 'startTrig' }); } else s.phase = 'main';
    },
    status(s) {
        const m = dgMarkedP(s), M = dgModesOf('cot'), mode = M[s.raid.mode] || M.novice;
        return `${tr(mode.label)} · ${tr`Held ${Math.min(ctBeaten(s) + 1, s.raid.ctTotal)}/${s.raid.ctTotal}`} · Flip ${ctFlipN(s)}` + (m ? ` · MARKED: ${m.hero.name}` : '') + ` · ${tr`${dgP(s).deck.length} Karten`}`;
    },
    hpReserve: s => (s.raid.ctPile || []).length * 27,                                    // Durchschnitt der acht Helden: welche noch kommen, ist verdeckt
    onBossFatal: s => ctHeroDown(s),
};

// ---------------------------------------------------------------- Heldenstapel
// Nächster Held vom Stapel: neue Karte (neue uid), also ohne Schaden, Anhänge, Zähler und "this turn"-Effekte des alten
function ctHeroIn(s, first) {
    const p = dgP(s), id = s.raid.ctPile.pop(), d = CARDS[id];
    p.hero = { ...d, uid: newUid('hero_'), isFoil: false, damage: 0, exhausted: false, weapons: p.hero.weapons || [], armors: p.hero.armors || [], tm: [], counters: id === CTC.AZSH ? { guard: 6 } : {}, owner: p.id, flipped: false, usedTurn: {},
        b: { atk: 0, hp: d.hp || 0, def: 0, strike: 0 } };
    s.raid.stage = ctBeaten(s) + 1;
    if (first) return;
    L(s, tr`😈 ${d.name} betritt den Kampf!`, 'log-turn', p.id);
    fxEvent(s, { t: 'raidStage', stage: s.raid.stage, uid: p.hero.uid, name: d.name, sub: tr`Held ${s.raid.stage} von ${s.raid.ctTotal}`, final: !s.raid.ctPile.length });
    if (FX[id].k && FX[id].k.entrance) ctPush(s, id, 'entrance', {}, p.hero.uid);          // "Entrance": wenn der Held aufgedeckt wird
}
// Caverns-Held besiegt. true = der nächste ist da; false = keiner mehr übrig: Die Caverns scheiden aus, die Raider gewinnen
function ctHeroDown(s) {
    const p = dgP(s), h = p.hero; if (h.raidGone) return true;
    s.raid.beaten = ctBeaten(s) + 1; s.raid.ctGone = [...(s.raid.ctGone || []), h.id];
    if (!s.raid.ctPile.length) return false;
    L(s, tr`☠ ${h.name} ist besiegt!`, 'log-turn', p.id);
    if (s.battle && (s.battle.att === h.uid || isDefUid(s, h.uid))) endBattle(s, tr('Held besiegt'));
    for (const o of allPl(s).flatMap(x => x.ongoing).filter(x => x.attachedTo === h.uid)) leavePlay(s, o, 'graveyard', { cause: 'hostLeft' });
    fxEvent(s, { t: 'raidStage', stage: 0, uid: h.uid, name: h.name, down: true });
    evt(s, 'ctDefeated', {});                                                              // Carrion Swarm, Felblade, Howl of Azgalor
    if (!CARDS[s.raid.ctPile[s.raid.ctPile.length - 1]]) { h.raidGone = true; h.exhausted = true; return true; }   // Online-Mitspieler: Stapel verdeckt, der Host schickt den neuen Helden
    ctHeroIn(s); return true;
}

// ---------------------------------------------------------------- Zug der Caverns
// "At the start of the Caverns turn": erst MARKED auswürfeln, dann die Auslöser zu Zugbeginn
TURN_START_RULE.push((s, p) => { if (!isCot(s) || p.id !== dgPid(s)) return; s.raid.ctBonus = 0; const live = dgRaiders(s); if (live.length) rollD6(s, 'MARKED', 'E:dgMarked', { live, noFlip: true }); });
// Flip X = Wert des Helden (Murozond: Zeitzähler, Azshara: ab zwölf Zählern +2) und "Flip 1" von Peroth'arn; einmal zu Beginn des Flippens festgestellt
function ctFlipN(s) {
    const h = dgHero(s); let n = (CARDS[h.id] || {}).dgFlip || 0;
    if (h.id === CTC.MURO) n += (h.counters || {}).time || 0;
    if (ctGuard12(s)) n += 2;
    if (ct2(s)) n += dgAllies(s).filter(a => a.id === CTC.PERO && active(s, a)).length;
    return n;
}
const ctGuard12 = s => ctIs(s, CTC.AZSH) && ((dgHero(s).counters || {}).guard || 0) >= 12;
TURN_STEP_FX.ctFlip = (s) => { s.phase = 'dungeon'; s.raid.flipLeft = ctFlipN(s) + (s.raid.ctBonus || 0); s.raid.ctBonus = 0; s.queue.push({ op: 'turn', step: 'dgFlip' }); };
// "Flip an additional Caverns card": vor und beim Flippen eine Karte mehr, sonst sofort (Entrance von Archimonde im Zug eines Raiders)
function ctFlipMore(s, n, src) {
    if (!(n > 0)) return;
    L(s, tr`${src}: ${n} zusätzliche Karte(n) der Caverns.`, '', dgPid(s));
    if (s.activePlayer === dgPid(s) && s.phase === 'dungeon') s.raid.flipLeft = (s.raid.flipLeft || 0) + n;
    else if (s.activePlayer === dgPid(s) && s.phase !== 'main' && s.phase !== 'end') s.raid.ctBonus = (s.raid.ctBonus || 0) + n;
    else q(s, { op: 'call', k: 'E:ctFlipSeq', a: { n } });
}
EK.ctFlipSeq = (s, a) => { if (!isCot(s) || s.gameOver || !(a.n > 0)) return; const p = dgP(s); dgRefill(s); if (!p.deck.length) return;
    dgPlayFlipped(s, makeCardInst(p.deck.pop(), false, p.id), a.n > 1 ? [{ op: 'call', k: 'E:ctFlipSeq', a: { n: a.n - 1 } }] : []); };
// Karte aufgedeckt (Auslöser kommen über der Karte auf die Kette): Archimonde und Aeonus
DG_FLIPPED.push((s, c) => {
    if (!isCot(s)) return;
    const f = s.raid.ctFlips && s.raid.ctFlips.turn === s.turn ? s.raid.ctFlips : (s.raid.ctFlips = { turn: s.turn, kinds: [] }), h = dgHero(s); f.kinds = [...f.kinds, c.type];
    if (h.raidGone) return;
    if (h.id === CTC.ARCH) ctPush(s, CTC.ARCH, c.type === 'Ally' ? 'ally' : c.type === 'Ability' ? 'abil' : 'event', {}, h.uid);
    if (h.id === CTC.AEONUS && s.activePlayer === dgPid(s) && f.kinds.length === 2 && f.kinds[0] !== f.kinds[1]) ctPush(s, CTC.AEONUS, 'more', {}, h.uid);   // "type" ohne Zusatz = Kartentyp (CR 300.1)
});
// Boss: "While a Boss ally is in play, the Caverns hero can't be attacked." – auch wenn ein Raider ihn übernommen hat; ohne Kräfte ist er kein Boss
ATTACK_FILTER.push((s, att, list) => {
    if (!isCot(s) || ctrlOf(s, att) === dgPid(s) || !allPl(s).some(p => p.allies.some(a => (CARDS[a.id] || {}).dgBoss && active(s, a)))) return list;
    const h = dgHero(s); return list.filter(d => d !== h);
});
SNAP_EXTRA.push((s, c, snap) => { if ((CARDS[c.id] || {}).dgBoss && isCot(s)) snap.ctBoss = active(s, c); });
onEvt('died', (s, d) => { if (isCot(s) && d.cause === 'damage' && d.snap.ctBoss) pushTrig(s, dgPid(s), d.snap.id, [{ op: 'call', k: 'E:ctBossDraw', a: { name: d.snap.name } }]); });
EK.ctBossDraw = (s, a) => ctRaiders(s).forEach(p => yesNo(s, p.id, tr`${a.name} ist gefallen: Eine Karte ziehen?`, a.name, 'E:ctDraw', { pid: p.id }, p.deck.length > 3));
EK.ctDraw = (s, a, v) => { if (v) drawCards(s, getPlayer(s, a.pid), 1); };
// Angriffsziele: "the Raiding ally" = unter allen Raidern; "the ally" (Mannoroth, Salramm) = Party des MARKED-Helden, denn laut Regelheft richten
// sich Angriffe "unless otherwise noted" gegen den MARKED-Helden und seine Party. Gleichstand: der zuerst ins Spiel gekommene
const CT_AIM = { [CTC.MANN]: ['low', true], [CTC.SALR]: ['low', true], [CTC.WARDEN]: ['low'], [CTC.FELG]: ['high'] };
DG_TARGET.push((s, c, list) => {
    const r = isCot(s) && CT_AIM[c.id]; if (!r || (c.type !== 'Hero' && !active(s, c))) return null;
    const m = dgMarkedP(s), l = list.filter(d => ctRaidAlly(s, d) && (!r[1] || (m && ctrlOf(s, d) === m.id))); if (!l.length) return null;
    const left = d => hpOf(s, d) - (d.damage || 0), best = (r[0] === 'low' ? Math.min : Math.max)(...l.map(left)); return l.find(d => left(d) === best);
});

// ---------------------------------------------------------------- Dauerhafte Regeln der Karten
ASSAULT_EXTRA.push((s, c) => {
    if (!isCot(s) || !dgMine(s, c)) return 0;
    const b = s.battle; let n = 0;
    if (c === dgHero(s)) {
        if (c.id === CTC.MURO) n += (c.counters || {}).time || 0;
        if (c.id === CTC.MANN) n += 2 * ctBeaten(s);
        if (c.id === CTC.MAL && b && b.att === c.uid) { const d = findCharacter(s, b.def); if (d && d.type === 'Hero' && dgRaiders(s).includes(ctrlOf(s, d)) && (d.damage || 0) < (c.damage || 0)) n += 5; }
        return n;
    }
    if (ctGuard12(s) && isAllyLike(c)) n += 2;
    if (ct2(s) && c.id === CTC.ANETH) n += ctBeaten(s);
    if (ct2(s) && c.id === CTC.KAZ) { const m = dgMarkedP(s); if (m) n += m.resources.filter(r => r.exhausted).length; }
    return n;
});
STAT_MODS.push((s, c, kind, ctx) => {
    if (!c || !isCot(s)) return 0;
    if (kind === 'hp') return c.id === CTC.MANN && c.type === 'Hero' ? 5 * ctBeaten(s) : 0;
    if (kind === 'atk' && c.id === CTC.STALK && ctx && ctx.attacking && ctx.target && ctx.target.type === 'Hero' && active(s, c)) { const i = ctrlOf(s, ctx.target); return dgRaiders(s).includes(i) && !getReadyRes(getPlayer(s, i)) ? 3 : 0; }
    return 0;
});
HERO_ATK_MULT.push((s, c) => { const n = isCot(s) ? tms(s, c, 'ctX2').length : 0; return n ? 2 ** n : 1; });   // Dread Force: "double his ATK this turn"
HEAL_BLOCK.push((s, t) => isCot(s) && ctOngoing(s, CTC.SWARM).length > 0 && dgRaiders(s).includes(ctrlOf(s, t)));
PLAY_BLOCK14.push((s, pid, card) => isCot(s) && card.type === 'Ability' && dgRaiders(s).includes(pid) && ctOngoing(s, CTC.HOWL).length ? tr('Howl of Azgalor: Raider können keine Fähigkeiten spielen') : null);
DMG_PREVENT_ALL.push((s, t, tpid, src) => isCot(s) && !!src && (t.id === CTC.FOOT || t.id === CTC.HUNT) && isAllyLike(src) && ctRaidAlly(s, src) && active(s, t) && (ctCost(src) % 2 === 1) === (t.id === CTC.FOOT));
// Infinite Suppressor: wie "Opposing allies lose and can't have powers" – sie dürfen weiter angreifen (canAttackNow, engine.js)
const ctMute = (s, c) => { if (!isCot(s) || !c || !isAllyLike(c) || !allPl(s).some(p => p.allies.some(a => a.id === CTC.SUPP))) return false; const pid = ctrlOf(s, c); if (!pid || !dgRaiders(s).includes(pid)) return false;
    return allPl(s).some(p => p.allies.some(a => a.id === CTC.SUPP && a !== c && !polymorphed(s, a) && !hasTM(s, a, 'noPowers') && !attachedTo(s, a.uid, 7040).length)); };
NO_POWERS.push(ctMute); KW_LOST.push(ctMute);
// Azshara: "If Azshara would be dealt damage, remove a guard counter from her instead. Then, if none remain, she is defeated." (jedes Schadenspaket ein Zähler)
DMG_ASK.push((s, o, tl) => {
    if (!isCot(s) || tl.c.id !== CTC.AZSH || tl.zone !== 'hero' || tl.c.raidGone || !(o.amt > 0)) return null;
    const h = tl.c; removeCounter(s, h, 'guard', 1); const n = (h.counters || {}).guard || 0;
    L(s, tr`🛡 Queen Azshara verliert einen Wächter-Zähler (noch ${n}).`, 'log-hit', tl.pid); fxEvent(s, { t: 'dmg', uid: h.uid, amt: 1, dt: o.dt || null, combat: !!o.combat, hero: true, src: o.src || null });
    if (o.after) q(s, { op: 'call', k: o.after.k, a: { ...o.after.a, dealt: 0 } });
    if (n <= 0) eliminate(s, tl.pid, tr('Queen Azshara hat keine Wächter-Zähler mehr.'));
    return 'ask';
});

// ---------------------------------------------------------------- Helden
const ctStart = fn => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) fn(s, c, pid); } });
FX[CTC.AEONUS] = { k: { entrance: s => { const l = dgRaiders(s); if (!l.length) return; const i = l[Math.floor(Math.random() * l.length)]; s.skip = { ...(s.skip || {}), [i]: ((s.skip || {})[i] || 0) + 1 }; L(s, tr`⏭ Aeonus: ${getPlayer(s, i).hero.name} setzt den nächsten Zug aus.`, 'log-turn', i); },
    more: s => ctFlipMore(s, 1, 'Aeonus') } };
FX[CTC.ARCH] = { k: { entrance: s => ctFlipMore(s, ctBeaten(s), 'Archimonde the Defiler'),
    ally: s => ctRaiders(s).forEach(p => q(s, { op: 'call', k: 'E:playerDestroys', a: { pid: p.id, kind: 'ally', src: 'Archimonde the Defiler' } })),
    abil: s => ctRaiders(s).forEach(p => q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: 1, src: 'Archimonde the Defiler' } })),
    event: s => ctRaiders(s).forEach(p => { for (let i = 0; i < 2; i++) q(s, { op: 'call', k: 'E:ctDown', a: { pid: p.id } }); }) } };
EK.ctDown = (s, a) => nxTurnOne(s, a.pid, 'Archimonde the Defiler', false);
FX[CTC.SYLV] = { on: ctStart((s, c) => ctPush(s, CTC.SYLV, 'rise', { uid: c.uid }, c.uid)),
    k: { entrance: s => ctToken(s, CTC.GHOUL, ctBeaten(s)), rise: (s, a) => { ctToken(s, CTC.GHOUL); q(s, { op: 'call', k: CTC.SYLV + ':count', a }); },
        count: (s, a) => { if (dgHero(s).uid === a.uid && dgAllies(s).filter(x => hasType(x, 'Ghoul')).length >= 5) oppHeroes(s, dgPid(s)).forEach(h => dgDmg(s, a.uid, h.uid, 10, 'Shadow')); } } };
FX[CTC.TYR] = { on: { damaged: (s, c, d, pid) => { if (d.src !== c.uid || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero' || !isFoePid(s, pid, ctrlOf(s, t))) return;
        const m = s.raid.ctTyr && s.raid.ctTyr.turn === s.turn ? s.raid.ctTyr : { turn: s.turn, l: [] }; if (m.l.includes(t.uid) || tms(s, c, 'dealtDmg').filter(x => x.to === t.uid).reduce((n, x) => n + x.amt, 0) < 10) return;
        s.raid.ctTyr = { turn: s.turn, l: [...m.l, t.uid] }; ctPush(s, CTC.TYR, 'reveal', {}, c.uid); } },
    k: { entrance: s => oppHeroes(s, dgPid(s)).forEach(h => ctHeroDmg(s, h.uid, 3 * ctBeaten(s), 'Arcane')),
        reveal: s => { const p = dgP(s), out = []; let id = 0; while (p.deck.length) { id = p.deck.pop(); out.push(id); if ((CARDS[id] || {}).dgBoss) break; id = 0; }
            if (!out.length) return; fxReveal(s, p.id, out.slice(-6), 'Echo of Tyrande', 'reveal', { to: 'deck' }); L(s, tr`Echo of Tyrande: ${out.length} Karte(n) aufgedeckt${id ? ' – ' + CARDS[id].name : ''}.`, '', p.id);
            if (id) out.pop(); p.deck = shuffleDeck([...p.deck, ...out]); if (id) putIntoPlay(s, makeCardInst(id, false, p.id), p.id); } } };
FX[CTC.MAL] = { k: { entrance: s => dgRaiders(s).flatMap(i => partyOf(getPlayer(s, i))).forEach(c => ctHeroDmg(s, c.uid, ctBeaten(s), 'Shadow')) } };
FX[CTC.MANN] = {};
FX[CTC.MURO] = { on: ctStart((s, c) => ctPush(s, CTC.MURO, 'tick', { uid: c.uid }, c.uid)),
    k: { entrance: s => { if (ctIs(s, CTC.MURO)) addCounter(s, dgHero(s), 'time', ctBeaten(s)); }, tick: (s, a) => { const h = dgHero(s); if (h.uid === a.uid) { addCounter(s, h, 'time', 1); L(s, tr`⏳ Murozond: ${h.counters.time} Zeitzähler.`, '', dgPid(s)); } } } };
FX[CTC.AZSH] = { on: ctStart((s, c) => ctPush(s, CTC.AZSH, 'mill', { uid: c.uid }, c.uid)),
    k: { mill: (s, a) => { let n = 0; for (const p of ctRaiders(s)) { const ids = p.deck.slice(-2); millN(s, p.id, 2); if (ids.reduce((x, id) => x + ((CARDS[id] || {}).cost || 0), 0) >= 8) n++; }
        const h = dgHero(s); if (n && h.uid === a.uid) { addCounter(s, h, 'guard', n); L(s, tr`🛡 Queen Azshara: +${n} Wächter-Zähler (${h.counters.guard}).`, '', dgPid(s)); } } } };

// ---------------------------------------------------------------- Fähigkeiten
const ctFall = id => ({ ctDefeated: (s, c, d, pid) => pushTrig(s, pid, id, [{ op: 'call', k: 'E:destroyUid', a: { uid: c.uid } }], c.uid) });   // "When a Caverns hero is defeated, destroy this ability."
FX[CTC.SWARM] = { on: ctFall(CTC.SWARM), resolve: s => dgRaiders(s).forEach(i => { const p = getPlayer(s, i); ctHeroDmg(s, p.hero.uid, 4, 'Shadow'); alliesOf(p).forEach(c => ctHeroDmg(s, c.uid, 2, 'Shadow')); }) };
FX[CTC.BOMB] = { resolve: (s, it) => { const odd = Math.random() < 0.5 ? 1 : 0; L(s, odd ? tr('🎲 Distortion Bomb: ungerade Kosten') : tr('🎲 Distortion Bomb: gerade Kosten'), 'log-turn', it.pl);
    ctRaiders(s).flatMap(p => ctOwn(s, p)).filter(c => ctCost(c) % 2 === odd).forEach(c => destroy(s, c)); } };
// Anhänge am Raider-Helden mit Auslöser zu Zugbeginn; Epoch Hunter (Caverns Hero 2+): je Epoch Hunter ein weiteres Mal
const ctAttach = (id, x) => ({ resolve: (s, it) => { const m = dgMarkedP(s); if (m) it.attachTo = m.hero.uid; }, ...x,
    on: ctStart((s, c) => { const h = c.attachedTo && findCharacter(s, c.attachedTo); if (!h) return; const n = 1 + (ct2(s) && dgRaiders(s).includes(ctrlOf(s, h)) ? ctInPlay(s, CTC.EPOCH) : 0); for (let i = 0; i < n; i++) ctPush(s, id, 'tick', { uid: c.uid, h: h.uid }, c.uid); }) });
FX[CTC.DOOM] = ctAttach(CTC.DOOM, { k: { tick: (s, a) => { const h = findCharacter(s, a.h), p = h && ctrlP(s, h); if (!p || p.out || !p.deck.length) return; const id = p.deck[p.deck.length - 1]; millN(s, p.id, 1); if (isAllyCard(CARDS[id])) ctToken(s, CTC.DGUARD); } } });
FX[CTC.DFIRE] = ctAttach(CTC.DFIRE, { enterCounters: { flame: 1 }, k: { tick: (s, a) => { const c = findCharacter(s, a.uid), n = c && c.counters ? c.counters.flame || 0 : 0;
    if (Math.random() < 0.5) { if (c && (locate(s, a.uid) || {}).zone === 'ongoing') { addCounter(s, c, 'flame', 1); L(s, tr`🔥 Doomfire: ${c.counters.flame} Flammen-Zähler.`, '', dgPid(s)); } } else if (findCharacter(s, a.h)) ctHeroDmg(s, a.h, n, 'Fire'); } } });
FX[CTC.FELB] = { resolve: s => addTM(dgHero(s), { k: 'assault', v: 2, turn: s.turn }),
    on: { ...ctFall(CTC.FELB), damaged: (s, c, d, pid) => { const m = dgMarkedP(s); if (d.combat && d.amt > 0 && d.src === dgHero(s).uid && m && d.tgt === m.hero.uid) ctPush(s, CTC.FELB, 'burn', { n: d.amt, not: m.hero.uid }, c.uid); } },
    k: { burn: (s, a) => oppHeroes(s, dgPid(s)).filter(h => h.uid !== a.not).forEach(h => ctHeroDmg(s, h.uid, a.n, 'Fire')) } };
FX[CTC.HOWL] = { on: ctFall(CTC.HOWL) };
FX[CTC.MARK] = ctAttach(CTC.MARK, { k: {
    tick: (s, a) => { const h = findCharacter(s, a.h), p = h && ctrlP(s, h); if (!p || p.out) return; const o = oppHeroes(s, dgPid(s)).filter(x => x !== h), left = x => hpOf(s, x) - (x.damage || 0);
        if (!o.length) { EK.ctMark(s, a, 1); return; }                                     // allein: der andere Weg hätte keine Wirkung, wählbar bleibt er trotzdem
        ask(s, { pid: p.id, prompt: tr("Mark of Kaz'rogal: Wen trifft der Schattenschaden?"), src: "Mark of Kaz'rogal", at: [a.h], opts: [{ label: tr`6 an ${h.name}`, v: 1, ai: left(h) > 14 ? 1 : left(h) <= 6 ? -5 : 0 }, { label: tr('3 an jedem anderen Raider-Helden'), v: 0, ai: o.some(x => left(x) <= 3) ? -4 : 0.5 }], k: 'E:ctMark', a, auto: false }); } } });
EK.ctMark = (s, a, v) => { if (v) ctHeroDmg(s, a.h, 6, 'Shadow'); else oppHeroes(s, dgPid(s)).filter(x => x.uid !== a.h).forEach(x => ctHeroDmg(s, x.uid, 3, 'Shadow')); };

// ---------------------------------------------------------------- Allies
const ctEnter = (id, go, x = {}) => ({ enter: (s, c) => trig(s, { id, k: 'go', a: { uid: c.uid } }), ...x, k: { go, ...(x.k || {}) } });
FX[CTC.ANETH] = {};                                                                         // Absorb: Kartendaten (cardfx26.js), Assault: ASSAULT_EXTRA
FX[CTC.EPOCH] = ctEnter(CTC.EPOCH, s => addTM(dgHero(s), { k: 'atk', v: 3, turn: s.turn }));
FX[CTC.KAZ] = ctEnter(CTC.KAZ, (s, a) => ctRaiders(s).filter(p => !getReadyRes(p)).forEach(p => dgDmg(s, a.uid, p.hero.uid, 4, 'Shadow')));
const ctExhaustAll = s => dgRaiders(s).flatMap(i => partyOf(getPlayer(s, i))).forEach(c => exhaust(s, c));
FX[CTC.MEAT] = ctEnter(CTC.MEAT, ctExhaustAll, { aura: { mustAttack: (s, src, sp, c) => isCot(s) && ct2(s) && ctRaidAlly(s, c), attackOnly: (s, src, sp, att) => isCot(s) && ct2(s) && ctRaidAlly(s, att) ? src.uid : false } });
FX[CTC.PERO] = { aura: { dmgIn: (s, src, sp, t) => isCot(s) && t.type === 'Hero' && dgRaiders(s).includes(ctrlOf(s, t)) ? 1 : 0 } };
FX[CTC.SALR] = { on: { dmg: (s, c, d) => { if (!isCot(s) || !ct2(s) || d.src !== c.uid || !d.combat || !d.fatal || !s.battle || s.battle.att !== c.uid) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t)) trig(s, { id: CTC.SALR, k: 'rise', a: {} }); } }, k: { rise: s => ctToken(s, CTC.GHOUL) } };
FX[CTC.DEVA] = ctEnter(CTC.DEVA, s => dgRaiders(s).flatMap(i => partyOf(getPlayer(s, i))).filter(c => hasProtector(s, c)).forEach(c => exhaust(s, c)));
FX[CTC.INFERNAL] = { on: ctStart((s, c) => ctPush(s, CTC.INFERNAL, 'burn', { uid: c.uid }, c.uid)), k: { burn: (s, a) => { const m = dgMarkedP(s); if (m) dgDmg(s, a.uid, m.hero.uid, 10, 'Fire'); } } };
[CTC.STALK, CTC.FELG, CTC.SUPP, CTC.WARDEN, CTC.FOOT, CTC.HUNT, CTC.DGUARD, CTC.GHOUL].forEach(id => { FX[id] = {}; });

// ---------------------------------------------------------------- Events
FX[CTC.CALL] = { resolve: s => { ctRaiders(s).forEach(p => q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: 2, src: 'Call of the Legion' } })); if (ctIs(s, CTC.ARCH)) ctFlipMore(s, 2, 'Call of the Legion'); } };
FX[CTC.DEVOUR] = { resolve: s => { if (ctIs(s, CTC.AEONUS)) { ctRaiders(s).flatMap(p => ctOwn(s, p)).forEach(c => bounce(s, c)); return; } ctRaiders(s).forEach(p => q(s, { op: 'call', k: CTC.DEVOUR + ':pick', a: { pid: p.id, kinds: ['ability', 'ally', 'equipment'], got: [] } })); },
    k: { pick: (s, a) => { const p = getPlayer(s, a.pid), k = a.kinds[0]; if (!p || p.out) return; if (!k) { a.got.forEach(u => { const c = findCharacter(s, u); if (c && isInPlayZone((locate(s, u) || {}).zone)) bounce(s, c); }); return; }
            const l = playerDestroyList(s, p, k).map(c => c.uid).filter(u => !a.got.includes(u)); if (!l.length) { FX[CTC.DEVOUR].k.pick(s, { ...a, kinds: a.kinds.slice(1) }); return; }
            mustPick(s, p.id, { ability: tr('Devourer of Time: Welche eigene Fähigkeit kommt auf die Hand?'), ally: tr('Devourer of Time: Welcher eigene Ally kommt auf die Hand?'), equipment: tr('Devourer of Time: Welche eigene Ausrüstung kommt auf die Hand?') }[k], 'Devourer of Time', l, CTC.DEVOUR + ':took', a,
                u => { const c = findCharacter(s, u); return -cardValue(s, c) - (c.isToken ? 1 : 0); }); },
        took: (s, a, v) => q(s, { op: 'call', k: CTC.DEVOUR + ':pick', a: { ...a, kinds: a.kinds.slice(1), got: v ? [...a.got, v] : a.got } }) } };
FX[CTC.DREAD] = { resolve: s => { ctExhaustAll(s); if (ctIs(s, CTC.MAL)) addTM(dgHero(s), { k: 'ctX2', turn: s.turn }); } };
FX[CTC.ECHO] = { resolve: s => ctToken(s, CTC.GHOUL, ctIs(s, CTC.SYLV) ? 4 : 2) };
FX[CTC.LORD] = { resolve: s => { s.raid.ctLord = { turn: s.turn, first: 1 }; if (ctIs(s, CTC.MANN)) addTM(dgHero(s), { k: 'ctPit', turn: s.turn }); } };
onEvt('attacks', (s, d) => { const l = isCot(s) && s.raid.ctLord; if (!l || l.turn !== s.turn || !l.first || d.att !== dgHero(s).uid) return; s.raid.ctLord = { ...l, first: 0 };
    if ((dgHero(s).attackCount || {}).turn === s.turn && dgHero(s).attackCount.n > 1) return;   // "The first time the Caverns hero attacks this turn"
    pushTrig(s, dgPid(s), CTC.LORD, [{ op: 'call', k: CTC.LORD + ':ready', a: { uid: d.att } }]); });
onEvt('dmg', (s, d) => { if (!isCot(s) || !d.combat || !(d.amt > 0) || d.src !== dgHero(s).uid) return; const t = findCharacter(s, d.tgt), n = tms(s, dgHero(s), 'ctPit').length; if (n && t && t.type === 'Hero' && dgRaiders(s).includes(ctrlOf(s, t))) for (let i = 0; i < n; i++) ctPush(s, CTC.LORD, 'pit'); });
FX[CTC.LORD].k = { ready: (s, a) => { const h = dgHero(s); if (h.uid === a.uid) { smReattack(s, h); L(s, tr`Lord of the Pit: ${h.name} ist wieder bereit.`, '', dgPid(s)); } }, pit: s => ctToken(s, CTC.DGUARD) };
// Moonstrike: die Raider verteilen gemeinsam (raidChooser) – Held für Held über den Schieberegler, der letzte bekommt den Rest
FX[CTC.MOON] = { resolve: s => q(s, { op: 'call', k: CTC.MOON + ':next', a: { left: ctIs(s, CTC.TYR) ? 30 : 10, heroes: ctRaiders(s).map(p => p.hero.uid), div: {} } }),
    k: { next: (s, a) => { const l = a.heroes.filter(u => findCharacter(s, u)); if (!l.length) { for (const u in a.div) ctHeroDmg(s, u, a.div[u], 'Arcane'); return; }
            const b = { ...a, heroes: l }, h = findCharacter(s, l[0]), left = x => hpOf(s, x) - (x.damage || 0), rem = u => Math.max(0.5, left(findCharacter(s, u)) - 1), share = a.left * rem(l[0]) / l.reduce((n, u) => n + rem(u), 0);
            if (l.length === 1 || a.left <= 0) { FX[CTC.MOON].k.set(s, b, l.length === 1 ? a.left : 0); return; }
            ask(s, { pid: raidChooser(s), prompt: tr`Moonstrike: Wie viel der übrigen ${a.left} Arkanschaden nimmt ${h.name}?`, src: 'Moonstrike', opts: Array.from({ length: a.left + 1 }, (_, n) => ({ label: tr`${n} Arkanschaden an ${h.name}`, v: n, ai: -Math.abs(n - share) - (n >= left(h) ? 40 : 0) })), k: CTC.MOON + ':set', a: b, auto: false, number: true }); },
        set: (s, a, v) => q(s, { op: 'call', k: CTC.MOON + ':next', a: { left: a.left - v, heroes: a.heroes.slice(1), div: { ...a.div, [a.heroes[0]]: v } } }) } };
FX[CTC.QUEEN] = { resolve: s => { ctFlipMore(s, ctBeaten(s), 'Queen of Madness'); if (ctIs(s, CTC.AZSH)) addCounter(s, dgHero(s), 'guard', 4); } };
FX[CTC.TIME] = { resolve: s => { dgRaiders(s).flatMap(i => alliesOf(getPlayer(s, i))).forEach(c => addTM(c, { k: 'swap26', turn: s.turn, t: (s.tmSeq26 = (s.tmSeq26 || 0) + 1) + 1e6 }));
    if (ctIs(s, CTC.MURO)) { const h = dgHero(s); addCounter(s, h, 'time', (h.counters || {}).time || 0); } } };
// Raid Warnings: Ongoing-Event im Spiel. Zwei befreundete Allies (alle Raider, Regelheft "Friendly") mit gemeinsamer [Horde]- oder [Alliance]-Rasse
const ctPairs = s => { const l = dgRaiders(s).flatMap(i => alliesOf(getPlayer(s, i))).filter(c => !c.exhausted && !cantPayExhaust(s, c)); return l.map(c => [c.uid, l.filter(x => x !== c && RACES25.some(r => hasType(c, r) && hasType(x, r))).map(x => x.uid)]).filter(x => x[1].length); };
const ctWarnAi = (s, pid) => u => { const c = findCharacter(s, u); return (ctrlOf(s, c) === pid ? 1 : 0) - atkOf(s, c) - (hasProtector(s, c) ? 2 : 0); };
const ctWarn = (id, go) => ({ resolve: (s, it) => { it.ctStay = true; },
    on: ctStart((s, c) => ctPush(s, id, 'go', { uid: c.uid }, c.uid)),
    powers: [{ key: 'warn', label: tr('Zwei befreundete Allies einer Rasse erschöpfen: Event zerstören'), anyPlayer: true, cost: 0, canUse: (s, pid) => isBoss(s, pid) ? tr('Nur für Raider') : ctPairs(s).length > 0 || tr('Keine zwei bereiten Allies mit gemeinsamer Horde- oder Allianz-Rasse'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Raid Warning: Welchen Ally erschöpfen? (1/2)'), CARDS[id].name, ctPairs(s).map(x => x[0]), id + ':pay2', { id }, ctWarnAi(s, it.pl)),
        resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && (locate(s, it.src) || {}).zone === 'strand') { L(s, tr`💀 ${c.name}`, 'log-hit', dgPid(s)); ctEvLeave(s, c); } } }],
    k: { pay2: (s, a, v) => { const it = s.chainPrep, x = ctPairs(s).find(y => y[0] === v); if (!it) return; if (!x) { abortPrep(s, tr('Kein passender zweiter Ally')); return; }
            mustPick(s, it.pl, tr`Raid Warning: Welchen Ally mit derselben Rasse wie ${findCharacter(s, v).name} erschöpfen? (2/2)`, CARDS[id].name, x[1], id + ':paid', { first: v }, ctWarnAi(s, it.pl)); },
        paid: (s, a, v) => { [a.first, v].forEach(u => exhaust(s, findCharacter(s, u))); q(s, { op: 'call', k: 'E:finishPrep', a: {} }); },
        go: (s, a) => { go(s); q(s, { op: 'call', k: 'E:ctEvRfg', a }); } } });
FX[CTC.ANNI] = ctWarn(CTC.ANNI, s => { const l = dgRaiders(s); if (!l.length) return; const p = getPlayer(s, l[Math.floor(Math.random() * l.length)]); L(s, tr`🎲 Raid Warning: Annihilation trifft ${p.hero.name}.`, 'log-turn', p.id); ctOwn(s, p).forEach(c => destroy(s, c)); });
FX[CTC.DARK] = ctWarn(CTC.DARK, s => ctFlipMore(s, 2, 'Raid Warning: Dark Summoning'));
// Ongoing-Events liegen in der Bonus-Zone p.strand: im Spiel, aber weder Fähigkeit noch Ressource
function ctEvLeave(s, c, rfg) { const p = dgP(s), i = (p.strand || []).indexOf(c); if (i < 0) return; p.strand.splice(i, 1); resetInst(c); (rfg ? p.removed : p.graveyard).push(c); }
EK.ctEvRfg = (s, a) => { const c = findCharacter(s, a.uid); if (c) ctEvLeave(s, c, true); };
CHAIN_LEAVE.unshift((s, it) => { if (!isCot(s) || !it.ctStay || !it.card || !it.card.ctStay || it.interrupted) return false; const p = dgP(s), c = it.card; resetInst(c); c.joinedTurn = s.turn; p.strand = [...(p.strand || []), c]; return true; });

// ---------------------------------------------------------------- KI-Bewertung: was die allgemeine Bewertung nicht sieht (aus Sicht der Raider)
const CT_W = { guard: 7, beaten: 25, [CTC.ANNI]: 26, [CTC.DARK]: 14, [CTC.HOWL]: 10, [CTC.SWARM]: 4, [CTC.FELB]: 6, [CTC.INFERNAL]: 14, [CTC.PERO]: 6, [CTC.SUPP]: 5, boss: 6 };
function cotEval(s, pid) {
    const p = dgP(s), h = p.hero; let r = CT_W.beaten * ctBeaten(s);
    if (h.id === CTC.AZSH) r -= CT_W.guard * ((h.counters || {}).guard || 0);              // Schaden zählt bei ihr nicht, nur Zähler
    for (const c of [...(p.strand || []), ...p.ongoing, ...p.allies]) r -= CT_W[c.id] || 0;
    if (p.allies.some(a => (CARDS[a.id] || {}).dgBoss)) r -= CT_W.boss;                    // solange ein Boss liegt, ist der Held nicht angreifbar
    return isBoss(s, pid) ? -r : r;
}
// KI-Vorausschau: Der Heldenstapel ist verdeckt – die CPU rechnet mit einer zufälligen Auswahl der Helden, die noch nicht zu sehen waren
function cotShufflePile(c, rnd) {
    const n = c.raid.ctPile.length, seen = [...(c.raid.ctGone || []), dgHero(c).id], l = COT_HEROES.filter(id => !seen.includes(id));
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    c.raid.ctPile = l.slice(0, n);
}
