// ============================================================================
// DUNGEON: Scholomance (Custom-Dungeon, DOM-frei, läuft auch in Node/Simulation) – lädt nach dungeon_wc.js
// Allgemeiner Dungeon-Ablauf (Level Up, MARKED, Flip, Angriffe, Hand → Deck, Abwerfen → Millen, Boss-Allies) steht in dungeon.js.
// Quelle: Custom-Dungeon-Deck (Regeln + Deckliste "Rules and Decklist.txt", Kartenbilder) – Zusammenfassung in docs/wow_dungeon_rules.txt.
// Karten: Set 54 "scholomance dungeon", IDs 17900 + Kartennummer (1–36), Tokens 37–40 (eigene Nummern, auf den Karten "TOKEN").
// Zusätzliche Regeln dieses Dungeons (gleich wie Wailing Caverns):
//  - Raider dürfen nicht mit Dungeon-Deck und -Friedhof interagieren (RAIDS.scholo.lockGy → GY_LOCK in raid.js)
//  - Dungeon-Charaktere mit 0 ATK greifen nicht an, solange sie kein Assault haben (CANT_ATTACK unten)
//  - Kosten: Allies 4, Boss-Allies 8, Tokens bis 3/3 kosten 0, größere Tokens 4 (Kartendaten); Flips kosten nichts
//  - Schwierigkeit Story / Normal / Heroic / Mythic / Mythic+ (RAIDS.scholo.modes); Mythic+: im ersten Zug ein zufälliger Boss statt Flip
// "Party" = alle Karten im Spiel, die ein Spieler kontrolliert (CR 415.8a); "character in … party" = Held und Allies.
// ============================================================================
const SC = { SET: 54, BASE: 17900 };
const scId = n => SC.BASE + n;
const isSC = s => isDungeon(s) && s.raid.id === 'scholo';
const SC_TEST = scId(37), SC_ILLUSION = scId(38), SC_SKELETON = scId(39), SC_UNDEAD = scId(40);
const SC_LILIAN = scId(5), SC_SOUL = scId(6), SC_RATTLEGORE = scId(7), SC_CHILLHEART = scId(8), SC_JANDICE = scId(9), SC_SLATE = scId(10), SC_PHYL = scId(11),
    SC_BONEWEAVER = scId(12), SC_CARVER = scId(15), SC_IMMOLATION = scId(27), SC_SERVITORS = scId(30);
const scRaiderPls = s => turnOrder(s).filter(i => dgRaiders(s).includes(i)).map(i => getPlayer(s, i));
const scDgAlly = (s, id) => dgAllies(s).some(a => a.id === id && active(s, a));               // "If Dungeon ally '…' is in play"
const scParty = p => p ? [p.hero, ...p.allies] : [];                                           // Charaktere einer Party
const scRandom = list => list[Math.floor(Math.random() * list.length)];

// ---------------------------------------------------------------- Kartendaten (Werte und Texte nach den Kartenbildern)
(function () {
    const R = { set: SC.SET, rarity: 'Common', raidOnly: true, noTest: true, dungeonCard: true };
    const hero = (num, level, flip, levelUp, assault, text) => {
        H(scId(num), `Darkmaster Gandling — Level ${level}`, 50, null, 'Neutral', null, text);
        Object.assign(CARDS[scId(num)], { set: SC.SET, num, rarity: 'Rare', raidOnly: true, noTest: true, dungeonCard: true, atk: 0, atkType: 'Fire', race: 'Undead Director', heroTypes: ['Undead Director'],
            dgLevel: level, dgFlip: flip, dgLevelUp: levelUp, assault, dgKw: ['longRange'], typeLine: 'Dungeon Hero—Undead Director' });
    };
    hero(1, 1, 1, 10, 5, 'Level Up: 10 (At the start of the Dungeon turn, before flipping any cards, Level Up Darkmaster Gandling if any Raiding hero has 10 or more damage.) <p> Flip 1 (At the start of the Dungeon turn, flip one Dungeon Card.) <p> Assault 5, Long-Range');
    hero(2, 2, 2, 20, 5, 'Level Up: 20 <p> Flip 2, Assault 5, Long-Range <p> When a Dungeon ability enters play, Darkmaster Gandling deals 1 fire damage to each character in the MARKED hero\'s party.');
    hero(3, 3, 2, 'dead', 10, 'Level Up: Dead (At the start of the Dungeon turn, before flipping any cards, Level Up Darkmaster Gandling if any Raiding hero has been destroyed.) <p> Flip 2, Assault 10, Long-Range <p> When a Dungeon ally enters play, the MARKED hero\'s controller removes an ally they control from the game.');
    hero(4, 4, 3, null, 10, 'Flip 3, Assault 10, Long-Range <p> At the start of the Dungeon turn, Darkmaster Gandling deals 5 fire damage to each character in the MARKED hero\'s party.');
    const al = (num, name, cost, atk, atkType, hp, race, text, x = {}) => A(scId(num), name, cost, atk, atkType, hp, 'Neutral', race, '', text,
        { ...R, num, allyTypes: race.split(' '), typeLine: `Dungeon Ally—${race}`, ...x });
    const B = { dgBoss: true };                                                           // Boss: "The Dungeon hero can't be attacked."
    al(5, 'Lilian Voss', 4, 6, 'Melee', 6, 'Undead Rogue', 'Smash <p> When this Dungeon ally enters play, the MARKED hero\'s controller gains control of it. Flip another Dungeon card.', { smash: true });
    al(6, 'Soul of Lilian Voss', 8, 4, 'Melee', 6, 'Soul Fragment', 'Boss <p> Shadow Shiv: At the start of the Dungeon\'s turn, Lilian Voss deals 1 shadow damage to all Raiding heroes and allies.', B);
    al(7, 'Rattlegore', 8, 6, 'Melee', 6, 'Skeleton Creation', 'Boss <p> Bone Spike: When Rattlegore enters play, he deals 6 melee damage to a random Raiding hero and an additional 2 melee damage for each Dungeon ally named \'Boneweaver\' in play.', B);
    al(8, 'Instructor Chillheart', 8, 1, 'Frost', 9, 'Occult Teacher', 'Boss <p> Long-Range <p> Frost Wave: Destroy all Raiding allies at the end of the Dungeon\'s next turn.', { ...B, longRange: true });
    al(9, 'Jandice Barov', 8, 1, 'Shadow', 12, 'Illusion Teacher', 'Boss <p> Long-Range <p> Phantasmal Images: When Jandice Barov has 4 or more damage on her, put two 0 ATK / 6 health Dungeon Ally Tokens into play with Boss named \'Jandice\'s Illusion\'.', { ...B, longRange: true });
    al(10, 'Professor Slate', 8, 2, 'Nature', 8, 'Potions Master', 'Boss <p> Potion of Brutish Force: If Professor Slate has 4 or more damage on him, he gains Assault 6 and Smash.', B);
    It(SC_PHYL, 'Lich\'s Phylactery', 0, null, 99, null, 'At the begining of the Dungeon hero\'s turn, flip one additional Dungeon card for each exhausted Raiding hero and ally. <p> If the Dungeon hero is dealt 8 or more damage in one turn, destroy this equipment.', { ...R, num: 11, typeLine: 'Dungeon Equipment—Item' });
    al(12, 'Boneweaver', 4, 0, 'Shadow', 4, 'Student Necromancer', 'When this Dungeon ally enters play, put four 1 ATK / 1 health Skeleton Dungeon Ally Tokens with Ferocity named \'Skeleton Servitor\' into play.');
    al(13, 'Candlestick Mage', 4, 5, 'Fire', 3, 'Student Illusionist', 'Long-Range (Defenders deal no combat damage to this ally.)', { longRange: true });
    al(14, 'Flesh Horror', 4, 9, 'Melee', 9, 'Abomination', 'Conspicuous (Any opposing hero or ally may protect against this ally.)', { conspicuous: true });
    al(15, 'Krastinovian Carver', 4, 3, 'Melee', 3, 'Student Butcher', 'Whenever this ally deals damage, for each damage dealt put into play a 1 ATK / 1 health Dungeon Ally Token named \'Expired Test Subject\'.');
    al(16, 'Reanimated Corpse', 4, 3, 'Melee', 1, 'Undead Servitor', 'When this Dungeon ally enters play, he deals 1 nature damage to all characters in the MARKED hero\'s party.');
    al(17, 'Risen Guard', 4, 8, 'Melee', 4, 'Skeleton Guard', 'Smash (If this ally would deal more than fatal damage to a defending ally, it deals the rest to that ally\'s controller\'s hero.)', { smash: true });
    al(18, 'Scholomance Acolyte', 4, 1, 'Shadow', 2, 'Student Necromancer', 'When this Dungeon ally enters play, reveal cards from the top of the Dungeon deck until you reveal an ally with Boss. Put that ally into play and put the rest on the bottom of the Dungeon deck in a random order.');
    // Dungeon-Fähigkeiten
    const ab = (num, name, text, x = {}) => Ab(scId(num), name, 0, null, null, text, { ...R, num, typeLine: 'Dungeon Ability', ...x });
    ab(19, 'Concentrated Anger', 'The Dungeon hero gains Stealth and Assault 5 until the end of turn.');
    ab(20, 'Cutlass of the Shadow', 'The Dungeon hero deals 3 melee damage to each exhausted Raiding hero. <p> If Dungeon ally \'Soul of Lilian Voss\' is in play, then the Dungeon hero deals 3 melee damage to each ready Raiding hero.');
    ab(21, 'Dark Inferno', 'The Dungeon hero deals 2 fire damage to the MARKED hero for each exhausted ally in their party.');
    ab(22, 'Death Grip', 'Exhaust all Raiding heroes. <p> If Dungeon ally \'Soul of Lilian Voss\' is in play, then the Dungeon hero deals 1 melee damage to each exhausted Raiding hero.');
    ab(23, 'Frigid Hug', 'The Dungeon hero deals 2 frost damage to each Raiding hero and ally. <p> If Instructor Chillheart is in play then the Dungeon hero deals 4 damage to each Raiding hero and ally instead.');
    ab(24, 'Gravitational Fluctuation', 'Exhaust all Raiding allies. <p> If the Dungeon ally \'Jandice Barov\' is in play, the Dungeon hero deals 1 shadow damage to all exhausted allies.');
    ab(25, 'Hard Lesson', 'The Raiding hero with the least amount of damage on them skips their next turn.');
    ab(26, 'Icy Wrath', 'Exhaust all cards in the MARKED hero\'s party. Those cards cannot ready until the begining of the MARKED hero\'s next turn.');
    ab(27, 'Immolation', 'When this ability enters play, attach it to the MARKED hero and the Dungeon hero deals 5 fire damage to them. <p> Ongoing: At the begining of the Dungeon hero\'s turn, deal 2 fire damage to the attached hero.', { ongoing: true, attach: true, typeLine: 'Dungeon Ability—Attachment' });
    ab(28, 'Incinerate', 'The Dungeon hero deals 10 fire damage to the MARKED hero.');
    ab(29, 'Oxidation', 'This turn, if a Dungeon hero deals any damage to a Raiding hero, Dungeon allies gain Ferocity.');
    ab(30, 'Servitor\'s Raised', 'Put four 2 ATK / 1 health Dungeon Ally Tokens named \'Undead Servitor\'. <p> Ongoing: Whenever the Dungeon hero is dealt damage they are dealt half instead (rounded down). <p> When there are no Undead Servitor allies in play, destroy this ability.', { ongoing: true });
    ab(31, 'Shadow Line', 'The Dungeon hero deals 3 shadow damage to characters in the MARKED hero\'s party. <p> If the Dungeon equipment \'Instructor Chillheart\'s Phylactery\' is in play, then the Dungeon hero deals 3 shadow damage to all other Raiding heroes.');
    ab(32, 'Soul Flame', 'The MARKED hero deals 10 shadow damage to each other Raiding hero.');
    ab(33, 'Torture the Soul', 'The Dungeon hero deals 2 shadow damage to each Raiding hero and ally for each Dungeon ally named \'Boneweaver\' in the graveyard.');
    ab(34, 'Touch of the Tomb', 'The Dungeon hero gains Assault 5 until the end of turn. <p> If the Dungeon Ally \'Instructor Chillheart\' is in play, the Dungeon hero gains an additonal Assault 5 until the end of turn.');
    ab(35, 'Unbridled Anxiety', 'Until the end of turn, whenever the Dungeon hero deals any damage to a Raiding hero, the Dungeon hero deals 2 fire damage to all allies in that hero\'s party.');
    ab(36, 'Wonderful Speed', 'The Dungeon hero deals 3 arcane damage to each character in the MARKED hero\'s party. <p> If the Dungeon ally \'Jandice Barov\' is in play then the Dungeon hero deals 3 arcane damage to each other Raiding hero.');
    // Tokens (auf den Karten ohne Nummer: "SCHOLOMANCE TOKEN"); bis 3/3 Kosten 0, größer Kosten 4
    const tok = (num, name, cost, atk, atkType, hp, race, text, x = {}) => { CARDS[scId(num)] = { id: scId(num), name, type: 'Ally', cost, atk, hp, atkType, faction: 'Neutral', race, allyTypes: race ? race.split(' ') : [],
        text, isToken: true, raidOnly: true, dungeonCard: true, set: SC.SET, num, typeLine: race ? `Dungeon Ally Token—${race}` : 'Dungeon Ally Token', ...x }; };
    tok(37, 'Expired Test Subject', 0, 1, 'Melee', 1, '', '');
    tok(38, 'Jandice\'s Illusion', 4, 0, 'Shadow', 6, '', 'Boss (The Dungeon hero can\'t be attacked.)', { dgBoss: true });
    tok(39, 'Skeleton Servitor', 0, 1, 'Melee', 1, 'Skeleton', 'Ferocity', { ferocity: true });
    tok(40, 'Undead Servitor', 0, 2, 'Melee', 1, '', '');
    // Nicht aufzählbar (wie die Raid-Karten: nicht im Deck-Builder, in Boostern, in den Kartentests #89/#90)
    for (let n = 1; n <= 40; n++) { const id = scId(n), v = CARDS[id]; if (!v) continue; delete CARDS[id]; Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); }
})();
// Dungeon-Deck: 60 Karten (Deckliste "Rules and Decklist.txt")
const SC_COUNTS = { 12: 7, 16: 5, 13: 4, 14: 4, 15: 4, 17: 2, 18: 2, 26: 2, 33: 2, 34: 2, 21: 2, 19: 2, 35: 2, 25: 2 };
const SC_DECK = [];
for (let n = 5; n <= 36; n++) for (let i = 0; i < (SC_COUNTS[n] || 1); i++) SC_DECK.push(scId(n));

// ---------------------------------------------------------------- Dungeon-Eintrag
RAIDS.scholo = {
    ...RAIDS.deadmines,
    id: 'scholo', name: 'Scholomance', bossName: 'Darkmaster Gandling', order: 5, bg: 'Heroes of Azeroth.webp', lockGy: true,
    intro: 'Dungeon: Es gibt keinen Boss-Spieler – die Scholomance spielt sich selbst. Jeden Dungeon-Zug wird ein Held zufällig MARKIERT, der Dungeon deckt Karten auf und führt sie aus, dann greifen Darkmaster Gandling und seine Schüler den markierten Helden an. Boss-Allies schützen den Dungeon-Helden vor Angriffen. Dungeon-Deck und -Friedhof sind für die Raider tabu.',
    bossHero: st => scId(Math.min(4, st || 1)),
    get mainDeck() { return SC_DECK; },
    // Schwierigkeit (Regeln des Custom-Dungeons, wie Wailing Caverns)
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
function scFlipMore(s) {
    if (s.activePlayer === dgPid(s) && s.phase === 'dungeon') s.raid.flipLeft = (s.raid.flipLeft || 0) + 1;
    else q(s, { op: 'call', k: 'E:scFlipOne', a: {} });
}
EK.scFlipOne = (s) => { if (!isSC(s) || s.gameOver) return; const p = dgP(s); dgRefill(s); if (!p.deck.length) return;
    L(s, tr('Der Dungeon deckt eine weitere Karte auf.'), '', p.id); dgPlayFlipped(s, makeCardInst(p.deck.pop(), false, p.id), []); };
const scTokens = (s, id, n, src) => { for (let i = 0; i < n; i++) makeToken(s, id, dgPid(s)); if (src) L(s, tr`${src}: ${n}× ${CARDS[id].name}`, '', dgPid(s)); };
const scHeroDmgAll = (s, list, amt, dt) => { const h = dgHero(s); list.forEach(c => dgDmg(s, h.uid, c.uid, amt, dt)); };
const scLiveRaidChars = s => scRaiderPls(s).flatMap(scParty);

// ---------------------------------------------------------------- Zusätzliche Regeln
// "Dungeon characters with 0 ATK doesn't attack at the end of Dungeon turn, until they have or would have Assault."
CANT_ATTACK.push((s, c) => isSC(s) && dgMine(s, c) && s.activePlayer === dgPid(s) && atkOf(s, c) <= 0);
// Erster Flip-Schritt jedes Dungeon-Zuges (nach Level Up und MARKED): Gandling Level 4, Lich's Phylactery, Mythic+
DG_FLIP_REPLACE.push((s, p) => {
    if (!isSC(s)) return false;
    if (s.raid.scPre !== s.turn) {
        s.raid.scPre = s.turn;
        // Lich's Phylactery: zu Beginn des Zuges gezählte Zusatz-Flips (siehe EK.scPhyl)
        const ph = s.raid.scPhyl; if (ph && ph.turn === s.turn && ph.n > 0) s.raid.flipLeft += ph.n;
        // Level 4: "At the start of the Dungeon turn, … deals 5 fire damage to each character in the MARKED hero's party." – der MARKED-Held
        // dieses Zuges steht erst nach dem Würfeln fest; daher hier, vor dem ersten Flip (Level Up geht ebenfalls vor dem Flippen)
        if (dgHero(s).id === scId(4)) {
            const m = dgMarkedP(s);
            if (m) { L(s, tr`Darkmaster Gandling: 5 Feuerschaden an jedem Charakter in der Party von ${m.hero.name}.`, '', p.id); scHeroDmgAll(s, scParty(m), 5, 'Fire');
                s.queue.push({ op: 'turn', step: 'dgFlip' }); return true; }
        }
    }
    // Mythic+: "plays random Boss from his deck, instead of flipping cards this turn" (erster Dungeon-Zug)
    if (s.raid.mode !== 'mythicplus' || s.raid.scMP) return false;
    s.raid.scMP = true; s.raid.flipLeft = 0;
    const idx = p.deck.map((id, i) => (CARDS[id] || {}).dgBoss ? i : -1).filter(i => i >= 0);
    if (!idx.length) return false;
    const id = p.deck.splice(scRandom(idx), 1)[0];
    L(s, tr`Mythic+: Der Dungeon spielt einen zufälligen Boss statt zu flippen – ${CARDS[id].name}.`, 'log-turn', p.id);
    dgPlayFlipped(s, makeCardInst(id, false, p.id), [{ op: 'turn', step: 'dgFlip' }]);
    return true;
});

// ---------------------------------------------------------------- Darkmaster Gandling
// Level 2: "When a Dungeon ability enters play" – Absicht des Custom-Designers (Nutzer-Entscheidung 2026-11-29): jede gespielte, also
// geflippte Dungeon-Fähigkeit löst aus, nicht nur Ongoing-Fähigkeiten (CR-Glossar). Sonst hätte Level 2 bei nur 2 Ongoing-Karten im Deck kaum Wirkung.
onEvt('cardPlayed', (s, d) => {
    if (!isSC(s) || d.pid !== dgPid(s) || dgHero(s).id !== scId(2)) return;
    const c = d.card; if (!c || c.type !== 'Ability' || !(CARDS[c.id] || {}).dungeonCard) return;
    pushTrig(s, dgPid(s), scId(2), [{ op: 'call', k: 'E:scGandling2', a: {} }], dgHero(s).uid);
});
EK.scGandling2 = (s) => { const m = dgMarkedP(s); if (m) scHeroDmgAll(s, scParty(m), 1, 'Fire'); };
// Level 3: "When a Dungeon ally enters play, the MARKED hero's controller removes an ally they control from the game."
// Nur Dungeon-Ally-Karten, keine Tokens: die Regeldatei trennt "Dungeon tokens" und "Dungeon allies", und Lord Serpentis Level 3 (Wailing Caverns) mit
// demselben Satz meint ebenfalls nur Karten (Nutzer-Entscheidung 2026-11-29)
onEvt('allyEnters', (s, d) => {
    if (!isSC(s) || d.pid !== dgPid(s) || dgHero(s).id !== scId(3) || (findCharacter(s, d.uid) || {}).isToken) return;
    pushTrig(s, dgPid(s), scId(3), [{ op: 'call', k: 'E:scGandling3', a: {} }], dgHero(s).uid);
});
EK.scGandling3 = (s) => { const m = dgMarkedP(s); if (!m || !m.allies.length) return;
    mustPick(s, m.id, tr('Darkmaster Gandling: Welchen eigenen Ally entfernst du aus dem Spiel?'), 'Darkmaster Gandling', m.allies.map(c => c.uid), 'E:scRemove', {}, u => -cardValue(s, findCharacter(s, u))); };
EK.scRemove = (s, a, u) => { const c = u && findCharacter(s, u); if (c && (locate(s, u) || {}).zone === 'party') { L(s, tr`${c.name} wird aus dem Spiel entfernt.`, '', ctrlOf(s, c)); removeFromGame(s, c); } };

// ---------------------------------------------------------------- Zu Beginn des Dungeon-Zuges
// Soul of Lilian Voss (Shadow Shiv), Immolation, Lich's Phylactery
onEvt('startOfTurn', (s, d) => {
    if (!isSC(s) || d.pid !== dgPid(s)) return;
    const dp = dgPid(s);
    dgAllies(s).filter(a => a.id === SC_SOUL && active(s, a)).forEach(a => pushTrig(s, dp, a.id, [{ op: 'call', k: 'E:scShiv', a: { uid: a.uid } }], a.uid));
    for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === SC_IMMOLATION && o.attachedTo && active(s, o)) pushTrig(s, ctrlOf(s, o), o.id, [{ op: 'call', k: 'E:scImmolate', a: { hero: o.attachedTo } }], o.uid);
    dgHero(s).armors.filter(e => e.id === SC_PHYL && active(s, e)).forEach(e => pushTrig(s, dp, e.id, [{ op: 'call', k: 'E:scPhyl', a: { uid: e.uid } }], e.uid));
});
EK.scShiv = (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; scLiveRaidChars(s).forEach(x => dgDmg(s, c.uid, x.uid, 1, 'Shadow')); };
// Immolation: "deal 2 fire damage to the attached hero" – ohne genannte Quelle: der Dungeon-Held (wie bei den übrigen Dungeon-Fähigkeiten)
EK.scImmolate = (s, a) => { const h = findCharacter(s, a.hero); if (h && livePids(s).includes(ctrlOf(s, h))) dgDmg(s, dgHero(s).uid, h.uid, 2, 'Fire'); };
// Lich's Phylactery: Zusatz-Flips je erschöpftem Raider-Helden und -Ally – gezählt beim Auflösen
EK.scPhyl = (s, a) => {
    const n = scLiveRaidChars(s).filter(c => c.exhausted).length; if (!n) return;
    L(s, tr`Lich's Phylactery: ${n} zusätzliche Dungeon-Karte(n).`, '', dgPid(s));
    if (s.raid.scPre === s.turn) { if (s.activePlayer === dgPid(s) && s.phase === 'dungeon') s.raid.flipLeft = (s.raid.flipLeft || 0) + n; }
    else s.raid.scPhyl = { turn: s.turn, n };
};
// Lich's Phylactery: "If the Dungeon hero is dealt 8 or more damage in one turn, destroy this equipment."
onEvt('damaged', (s, d) => {
    if (!isSC(s) || !d.amt || d.tgt !== dgHero(s).uid) return;
    const t = s.raid.scHeroDmg && s.raid.scHeroDmg.turn === s.turn ? s.raid.scHeroDmg : (s.raid.scHeroDmg = { turn: s.turn, n: 0 });
    t.n += d.amt; if (t.n < 8) return;
    dgHero(s).armors.filter(e => e.id === SC_PHYL && active(s, e) && !e.scGone).forEach(e => { e.scGone = true; pushTrig(s, dgPid(s), e.id, [{ op: 'call', k: 'E:scPhylGone', a: { uid: e.uid } }], e.uid); });
});
EK.scPhylGone = (s, a) => { const c = findCharacter(s, a.uid); if (c && (locate(s, a.uid) || {}).zone === 'equip') { L(s, tr("Lich's Phylactery wird zerstört."), '', dgPid(s)); destroy(s, c); } else if (c) delete c.scGone; };

// ---------------------------------------------------------------- Boss-Allies
// Rattlegore: Bone Spike
FX[SC_RATTLEGORE] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:scBoneSpike', a: { uid: c.uid } }) };
EK.scBoneSpike = (s, a) => { const c = findCharacter(s, a.uid), r = scRaiderPls(s); if (!c || !r.length) return;
    const n = 6 + 2 * dgAllies(s).filter(x => x.id === SC_BONEWEAVER).length, p = scRandom(r);
    L(s, tr`Bone Spike: zufällig ${p.hero.name} (${n} Schaden).`, '', dgPid(s)); dgDmg(s, c.uid, p.hero.uid, n, 'Melee'); };
// Instructor Chillheart: Frost Wave – einmal, am Ende des nächsten Dungeon-Zuges nach seinem Eintreten (solange er im Spiel ist)
FX[SC_CHILLHEART] = { enter: (s, c, pid) => { (s.raid.scFrost || (s.raid.scFrost = [])).push({ uid: c.uid, turn: s.turn }); } };
onEvt('endOfTurn', (s, d) => {
    if (!isSC(s) || d.pid !== dgPid(s) || !s.raid.scFrost) return;
    const due = s.raid.scFrost.filter(e => e.turn < s.turn); if (!due.length) return;
    s.raid.scFrost = s.raid.scFrost.filter(e => e.turn >= s.turn);
    for (const e of due) { const c = findCharacter(s, e.uid); if (c && (locate(s, e.uid) || {}).zone === 'party' && active(s, c)) pushTrig(s, ctrlOf(s, c), SC_CHILLHEART, [{ op: 'call', k: 'E:scFrostWave', a: {} }], c.uid); }
});
EK.scFrostWave = (s) => { const l = scRaiderPls(s).flatMap(p => p.allies); L(s, tr`Frost Wave: Alle Raider-Allies werden zerstört (${l.length}).`, 'log-hit', dgPid(s)); l.forEach(c => destroy(s, c)); };
// Jandice Barov: Phantasmal Images (einmal je Jandice, sobald sie 4 oder mehr Schaden hat)
onEvt('damaged', (s, d) => {
    if (!isSC(s) || !d.amt) return;
    const t = findCharacter(s, d.tgt); if (!t || t.id !== SC_JANDICE || (t.damage || 0) < 4 || t.scImages || !active(s, t)) return;
    t.scImages = true; pushTrig(s, ctrlOf(s, t), SC_JANDICE, [{ op: 'call', k: 'E:scImages', a: { pid: ctrlOf(s, t) } }], t.uid);
});
EK.scImages = (s, a) => { for (let i = 0; i < 2; i++) makeToken(s, SC_ILLUSION, dgPid(s)); L(s, tr`Phantasmal Images: 2× Jandice's Illusion`, '', dgPid(s)); };
// Professor Slate: Potion of Brutish Force
const scBrutish = (s, c) => isSC(s) && !!c && c.id === SC_SLATE && active(s, c) && (c.damage || 0) >= 4;
ASSAULT_EXTRA.push((s, c) => scBrutish(s, c) ? 6 : 0);
KW_GAIN.push((s, c, k) => k === 'smash' && scBrutish(s, c));

// ---------------------------------------------------------------- Allies
// Lilian Voss: geht an den Controller des MARKED-Helden, dann eine weitere Karte
FX[SC_LILIAN] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:scLilian', a: { uid: c.uid } }) };
EK.scLilian = (s, a) => { const c = findCharacter(s, a.uid), m = dgMarkedP(s); if (c && m && ctrlOf(s, c) !== m.id) changeControl(s, c, m.id); scFlipMore(s); };
// Boneweaver: vier Skeleton Servitor
FX[SC_BONEWEAVER] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:scSkeletons', a: {} }) };
EK.scSkeletons = (s) => scTokens(s, SC_SKELETON, 4, 'Boneweaver');
// Krastinovian Carver: je Schadenspunkt ein Expired Test Subject (Dungeon-Ally-Token)
onEvt('damaged', (s, d) => {
    if (!isSC(s) || !d.amt || !d.src) return;
    const c = findCharacter(s, d.src); if (!c || c.id !== SC_CARVER || !active(s, c)) return;
    pushTrig(s, ctrlOf(s, c), SC_CARVER, [{ op: 'call', k: 'E:scCarver', a: { n: d.amt } }], c.uid);
});
EK.scCarver = (s, a) => scTokens(s, SC_TEST, a.n, 'Krastinovian Carver');
// Reanimated Corpse: 1 Naturschaden an allen Charakteren der MARKED-Party
FX[scId(16)] = { enter: (s, c, pid) => { const m = dgMarkedP(s); if (m) scParty(m).forEach(x => dgDmg(s, c.uid, x.uid, 1, 'Nature')); } };
// Scholomance Acolyte: aufdecken bis zu einem Boss-Ally, der kommt ins Spiel; der Rest in zufälliger Reihenfolge unter das Deck
FX[scId(18)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:scAcolyte', a: {} }) };
EK.scAcolyte = (s) => {
    if (!isSC(s)) return;
    const p = dgP(s), rest = []; let boss = null;
    while (p.deck.length) { const id = p.deck.pop(); if ((CARDS[id] || {}).type === 'Ally' && CARDS[id].dgBoss) { boss = id; break; } rest.push(id); }
    L(s, tr`Scholomance Acolyte deckt auf: ${[...rest, ...(boss ? [boss] : [])].map(id => CARDS[id].name).join(', ') || '–'}`, '', p.id); fxReveal(s, p.id, [...rest, ...(boss ? [boss] : [])], 'Scholomance Acolyte');
    p.deck.unshift(...shuffleDeck(rest));
    if (boss) putIntoPlay(s, makeCardInst(boss, false, p.id), p.id);
};

// ---------------------------------------------------------------- Fähigkeiten
// Concentrated Anger / Touch of the Tomb: Stealth und Assault für den Dungeon-Helden bis Zugende
FX[scId(19)] = { resolve: (s, it) => { const h = dgHero(s); addTM(h, { k: 'stealth', turn: s.turn }); addTM(h, { k: 'assault', v: 5, turn: s.turn }); L(s, tr`Concentrated Anger: ${h.name} hat Stealth und Assault 5.`, '', it.pl); } };
FX[scId(34)] = { resolve: (s, it) => { const h = dgHero(s), n = scDgAlly(s, SC_CHILLHEART) ? 10 : 5; addTM(h, { k: 'assault', v: n, turn: s.turn }); L(s, tr`Touch of the Tomb: ${h.name} hat Assault ${n}.`, '', it.pl); } };
// Cutlass of the Shadow (erschöpft/bereit beim Auflösen bestimmt)
FX[scId(20)] = { resolve: (s, it) => { const hs = scRaiderPls(s).map(p => p.hero), soul = scDgAlly(s, SC_SOUL);
    scHeroDmgAll(s, hs.filter(h => h.exhausted || soul), 3, 'Melee'); } };
// Dark Inferno
FX[scId(21)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; const n = m.allies.filter(a => a.exhausted).length; if (n) dgDmg(s, dgHero(s).uid, m.hero.uid, 2 * n, 'Fire'); } };
// Death Grip
FX[scId(22)] = { resolve: (s, it) => { const hs = scRaiderPls(s).map(p => p.hero); hs.forEach(h => exhaust(s, h));
    if (scDgAlly(s, SC_SOUL)) scHeroDmgAll(s, hs.filter(h => h.exhausted), 1, 'Melee'); } };
// Frigid Hug ("4 damage … instead" – nur die Menge ändert sich, die Schadensart bleibt Frost)
FX[scId(23)] = { resolve: (s, it) => scHeroDmgAll(s, scLiveRaidChars(s), scDgAlly(s, SC_CHILLHEART) ? 4 : 2, 'Frost') };
// Gravitational Fluctuation ("all exhausted allies": auch erschöpfte Dungeon-Allies)
FX[scId(24)] = { resolve: (s, it) => { scRaiderPls(s).flatMap(p => p.allies).forEach(a => exhaust(s, a));
    if (scDgAlly(s, SC_JANDICE)) scHeroDmgAll(s, allPl(s).filter(p => !p.out).flatMap(p => p.allies).filter(a => a.exhausted), 1, 'Shadow'); } };
// Hard Lesson: Raider-Held mit dem wenigsten Schaden setzt seinen nächsten Zug aus (Gleichstand: zufällig)
FX[scId(25)] = { resolve: (s, it) => { const r = scRaiderPls(s); if (!r.length) return; const lo = Math.min(...r.map(p => p.hero.damage || 0));
    const p = scRandom(r.filter(x => (x.hero.damage || 0) === lo)); s.skip = s.skip || {}; s.skip[p.id] = (s.skip[p.id] || 0) + 1;
    L(s, tr`Hard Lesson: ${p.hero.name} setzt den nächsten Zug aus.`, '', it.pl); } };
// Icy Wrath: alle Karten der MARKED-Party erschöpfen; sie können erst zu Beginn des nächsten Zuges dieses Spielers wieder bereit werden
FX[scId(26)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return;
    for (const c of [m.hero, ...m.allies, ...m.hero.weapons, ...m.hero.armors, ...m.ongoing.filter(o => ctrlOf(s, o) === m.id)]) { exhaust(s, c); addTM(c, { k: 'scIcy', pid: m.id, set: s.turn }); }
    L(s, tr`Icy Wrath: Die Party von ${m.hero.name} ist erschöpft.`, '', it.pl); } };
READY_BLOCK.push((s, c) => {
    const m = c && c.tm && c.tm.find(x => x.k === 'scIcy'); if (!m) return false;
    if (s.activePlayer === m.pid && s.turn > m.set) { c.tm = c.tm.filter(x => x.k !== 'scIcy'); return false; }
    return true;
});
// Immolation: an den MARKED-Helden, 5 Feuerschaden
FX[SC_IMMOLATION] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; it.attachTo = m.hero.uid; L(s, tr`Immolation → ${m.hero.name}`, '', it.pl); dgDmg(s, dgHero(s).uid, m.hero.uid, 5, 'Fire'); } };
// Incinerate
FX[scId(28)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (m) dgDmg(s, dgHero(s).uid, m.hero.uid, 10, 'Fire'); } };
// Oxidation: sobald der Dungeon-Held in diesem Zug einem Raider-Helden Schaden zufügt, haben Dungeon-Allies Ferocity (bis Zugende)
FX[scId(29)] = { resolve: (s, it) => { s.raid.scOxi = s.turn; L(s, tr('Oxidation: Trifft der Dungeon-Held in diesem Zug einen Raider-Helden, erhalten die Dungeon-Allies Ferocity.'), '', it.pl); } };
KW_GAIN.push((s, c, k) => k === 'ferocity' && isSC(s) && s.raid.scOxiHit === s.turn && isAllyLike(c) && dgMine(s, c));
// Unbridled Anxiety: bis Zugende – trifft der Dungeon-Held einen Raider-Helden, 2 Feuerschaden an allen Allies in dessen Party
FX[scId(35)] = { resolve: (s, it) => { s.raid.scAnx = s.turn; L(s, tr('Unbridled Anxiety: bis Zugende 2 Feuerschaden an allen Allies jedes Raider-Helden, den der Dungeon-Held trifft.'), '', it.pl); } };
onEvt('damaged', (s, d) => {
    if (!isSC(s) || !d.amt || d.src !== dgHero(s).uid) return;
    const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero' || !dgRaiders(s).includes(ctrlOf(s, t))) return;
    if (s.raid.scOxi === s.turn && s.raid.scOxiHit !== s.turn) { s.raid.scOxiHit = s.turn; L(s, tr('Oxidation: Die Dungeon-Allies haben Ferocity.'), '', dgPid(s)); }
    if (s.raid.scAnx === s.turn) pushTrig(s, dgPid(s), scId(35), [{ op: 'call', k: 'E:scAnx', a: { pid: ctrlOf(s, t) } }], dgHero(s).uid);
});
EK.scAnx = (s, a) => { const p = getPlayer(s, a.pid); if (p && livePids(s).includes(a.pid)) scHeroDmgAll(s, p.allies.slice(), 2, 'Fire'); };
// Servitor's Raised: vier Undead Servitor; Ongoing: Schaden am Dungeon-Helden halbiert (abgerundet); ohne Undead Servitor im Spiel zerstört
FX[SC_SERVITORS] = { resolve: (s, it) => { scTokens(s, SC_UNDEAD, 4, "Servitor's Raised"); if (!pes(s, null, 'dmgMod').some(m => m.mod === 'scHalf')) addPE(s, dgPid(s), { k: 'dmgMod', mod: 'scHalf', until: 'game' }); } };
const scServitorsOn = s => allPl(s).some(p => p.ongoing.some(o => o.id === SC_SERVITORS && active(s, o)));
DMG_MODS.scHalf = (s, m, src, t, o, amt) => isSC(s) && amt > 0 && t === dgHero(s) && scServitorsOn(s) ? Math.floor(amt / 2) : amt;
const scServitorCheck = (s) => { if (!scServitorsOn(s) || allPl(s).some(p => p.allies.some(a => a.id === SC_UNDEAD))) return;
    for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === SC_SERVITORS && !o.scGone) { o.scGone = true; pushTrig(s, ctrlOf(s, o), SC_SERVITORS, [{ op: 'call', k: 'E:scServitorsGone', a: { uid: o.uid } }], o.uid); } };
onEvt('left', (s, d) => { if (isSC(s) && d.snap.id === SC_UNDEAD) scServitorCheck(s); });
onEvt('entersPlay', (s, d) => { if (isSC(s) && (findCharacter(s, d.uid) || {}).id === SC_SERVITORS) scServitorCheck(s); });
EK.scServitorsGone = (s, a) => { const c = findCharacter(s, a.uid); if (!c || (locate(s, a.uid) || {}).zone !== 'ongoing') return;
    if (allPl(s).some(p => p.allies.some(x => x.id === SC_UNDEAD))) { delete c.scGone; return; }
    L(s, tr("Servitor's Raised wird zerstört (kein Undead Servitor mehr im Spiel)."), '', dgPid(s)); destroy(s, c); };
// Shadow Line ("Instructor Chillheart's Phylactery" = Lich's Phylactery, die einzige Phylactery des Decks)
FX[scId(31)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; scHeroDmgAll(s, scParty(m), 3, 'Shadow');
    if (allPl(s).some(p => p.hero.armors.some(e => e.id === SC_PHYL && active(s, e)))) scHeroDmgAll(s, scRaiderPls(s).filter(p => p !== m).map(p => p.hero), 3, 'Shadow'); } };
// Soul Flame: der MARKED-Held ist die Quelle
FX[scId(32)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; scRaiderPls(s).filter(p => p !== m).forEach(p => dgDmg(s, m.hero.uid, p.hero.uid, 10, 'Shadow')); } };
// Torture the Soul: je Boneweaver im Dungeon-Friedhof
FX[scId(33)] = { resolve: (s, it) => { const n = dgP(s).graveyard.filter(c => c.id === SC_BONEWEAVER).length; if (n) scHeroDmgAll(s, scLiveRaidChars(s), 2 * n, 'Shadow');
    else L(s, tr('Torture the Soul: Kein Boneweaver im Friedhof.'), '', it.pl); } };
// Wonderful Speed
FX[scId(36)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; scHeroDmgAll(s, scParty(m), 3, 'Arcane');
    if (scDgAlly(s, SC_JANDICE)) scHeroDmgAll(s, scRaiderPls(s).filter(p => p !== m).map(p => p.hero), 3, 'Arcane'); } };

// Übrige Karten ohne eigene Kräfte (Schlüsselwörter stehen in den Kartendaten)
for (let n = 1; n <= 40; n++) FX[scId(n)] = FX[scId(n)] || {};
