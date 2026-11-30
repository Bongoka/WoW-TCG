// ============================================================================
// DUNGEON: Shadowfang Keep (DOM-frei, läuft auch in Node/Simulation). Allgemeiner Dungeon-Ablauf: js/dungeon.js
// Held Lord Godfrey (Level 1–4), Dungeon-Deck 60 Karten. Set 50 "shadowfang keep dungeon", IDs 17600 + Kartennummer
// (1–40; 41–46 sind Achievements, nicht im Spiel), Gargoyle-Token 17647.
// "Godfrey" auf den Karten = der Dungeon-Held. "Level 3+" = der Dungeon-Held ist mindestens auf Level 3 (Regelheft).
// ============================================================================
const SFK = { SET: 50, BASE: 17600, GARGOYLE: 17647 };
const sfkId = n => SFK.BASE + n;
const sfkL3 = s => dgLevel(s) >= 3;
const sfkRaiders = s => turnOrder(s).filter(i => dgRaiders(s).includes(i));
const sfkRaiderAllies = s => sfkRaiders(s).flatMap(i => alliesOf(getPlayer(s, i)));
const sfkRaiderChars = s => sfkRaiders(s).flatMap(i => { const p = getPlayer(s, i); return [p.hero, ...alliesOf(p)]; });
const sfkGod = (s, tgt, amt, dt) => dgDmg(s, dgHero(s).uid, tgt, amt, dt);

// ---------------------------------------------------------------- Kartendaten (Werte nach den gedruckten Karten, Texte sinngemäß)
(function () {
    const R = { set: SFK.SET, rarity: 'Common', raidOnly: true, noTest: true, dungeonCard: true };
    const hero = (num, level, flip, levelUp, assault, text) => {
        const id = sfkId(num), name = `Lord Godfrey — Level ${level}`;
        H(id, name, 50, null, 'Neutral', null, text);
        Object.assign(CARDS[id], { set: SFK.SET, num, rarity: 'Rare', raidOnly: true, noTest: true, dungeonCard: true, atk: 0, atkType: 'Shadow', race: 'Undead Lord', heroTypes: ['Undead Lord'],
            dgLevel: level, dgFlip: flip, dgLevelUp: levelUp, assault, dgKw: ['longRange'], typeLine: 'Dungeon Hero—Undead Lord' });
    };
    hero(1, 1, 1, 10, 5, 'Level Up: 10 (start of the Dungeon turn, before flipping: level up if any Raiding hero has 10 or more damage). <p> Flip 1 <p> Assault 5, Long-Range');
    hero(2, 2, 2, 20, 5, 'Level Up: 20 (start of the Dungeon turn, before flipping: level up if any Raiding hero has 20 or more damage). <p> Flip 2 <p> Assault 5, Long-Range');
    hero(3, 3, 2, 'dead', 10, 'Level Up: Dead (start of the Dungeon turn, before flipping: level up if a Raiding hero has been destroyed). <p> Flip 2 <p> Assault 10, Long-Range');
    hero(4, 4, 3, null, 10, 'Flip 3 <p> Assault 10, Long-Range');
    const al = (num, name, atk, atkType, hp, race, text, x = {}) => A(sfkId(num), name, 0, atk, atkType, hp, 'Neutral', race, '', text, { ...R, num, allyTypes: [race], typeLine: `Dungeon Ally—${race}`, ...x });
    // Boss-Allies (je 1×): "The Dungeon hero can't be attacked."
    const B = { dgBoss: true };
    al(5, 'Baron Ashbury', 2, 'Melee', 15, 'Undead Priest', 'Boss <p> Mend Rotten Flesh: When Ashbury attacks, he heals 5 damage from Godfrey.', B);
    al(6, 'Baron Silverlaine', 1, 'Melee', 16, 'Spirit Priest', 'Boss <p> Summon Worgen Spirit: When Silverlaine attacks, search the Dungeon deck for Razorclaw the Butcher and put him into play; if he isn\'t there, search for Odo the Blindwatcher and put him into play instead.', B);
    al(7, 'Commander Springvale', 2, 'Shadow', 14, 'Spirit Paladin', 'Boss <p> Desecration: When Springvale attacks, if the MARKED hero\'s controller controls no ready resources, Springvale deals 10 shadow damage to the MARKED hero.', B);
    al(8, 'Lord Walden', 3, 'Frost', 11, 'Undead Mage', 'Boss <p> Mystery Toxin: When Walden attacks, randomly either he deals 3 nature damage to each exhausted Raiding ally, or 3 frost damage to each ready Raiding ally.', B);
    // Bloodfang Berserker ist ein normaler Ally (kein "Dungeon Ally") – er geht an den Controller des MARKED-Helden
    al(9, 'Bloodfang Berserker', 2, 'Melee', 8, 'Worgen Warrior', 'Protector <p> When this ally enters play, the MARKED hero\'s controller gains control of him, and flip another Dungeon card.', { protector: true, sfkGift: true, typeLine: 'Ally—Worgen Warrior' });
    al(10, 'Bloodthirsty Ghoul', 8, 'Melee', 4, 'Ghoul', 'When this ally enters play, put all Bloodthirsty Ghouls from the graveyard into play.');
    al(11, 'Haunting Spirit', 6, 'Shadow', 6, 'Spirit', 'Elusive <p> Level 3+: When this ally enters play, each Raider chooses two allies he controls and returns them to their owners\' hands.', { elusive: true });
    al(12, 'Lupine Spectre', 4, 'Melee', 4, 'Ghost Wolf', 'Ferocity <p> Level 3+: When this ally enters play, exhaust all opposing allies.', { ferocity: true });
    al(13, 'Mindless Horror', 10, 'Melee', 10, 'Horror', 'Conspicuous (any opposing hero or ally may protect against this ally) <p> Untargetable', { conspicuous: true, untargetable: true });
    al(14, 'Odo the Blindwatcher', 3, 'Melee', 10, 'Worgen Spirit', 'When this ally enters play: this turn, damage Godfrey or any Dungeon ally would deal is doubled.');
    al(15, 'Razorclaw the Butcher', 10, 'Melee', 3, 'Worgen Spirit', 'Ferocity, Stealth', { ferocity: true, stealth: true });
    al(16, 'Spitebone Guardian', 2, 'Melee', 3, 'Skeleton', 'When this ally enters play, he deals 2 melee damage to the MARKED hero and each ally in its party. <p> Level 3+: 6 melee damage instead.');
    // Dungeon-Fähigkeiten (je 1×, Pistol Barrage 6×)
    const ab = (num, name, text, x = {}) => Ab(sfkId(num), name, 0, null, null, text, { ...R, num, typeLine: 'Dungeon Ability', ...x });
    ab(17, 'Bleed Them Dry', 'Attach to the MARKED hero; Godfrey deals 4 shadow damage to it. <p> Ongoing: Attached hero can\'t be healed.', { ongoing: true, attach: true });
    ab(18, 'Calamity', 'The Raiders choose three Raiding heroes and/or allies; Godfrey deals 10 shadow damage to each. <p> Level 3+: they choose six instead.');
    ab(19, 'Cursed Bullets', 'Godfrey deals 5 shadow damage to each Raiding hero. <p> Level 3+: Then Godfrey heals himself by the damage dealt this way.');
    ab(20, 'Dangerous Gambit', 'Godfrey deals 5 shadow damage to each Raiding hero whose controller doesn\'t reveal the top card of his deck. Then Godfrey deals 10 shadow damage to the hero of each Raider who revealed an ally this way.');
    ab(21, 'Dark Archangel Form', 'Attach to the Dungeon ally with the highest printed health. <p> Ongoing: Attached ally has +10 ATK / +10 health.', { ongoing: true, attach: true });
    ab(22, 'Dark Confusion', 'The MARKED hero\'s controller rolls a die. 1-3: the MARKED hero deals 10 melee damage to each other Raiding hero. 4-5: each other Raider discards three random cards. 6: each other Raider draws a card.');
    ab(23, 'Dark Influence', 'Each Raiding ally deals shadow damage equal to its ATK to itself.');
    ab(24, 'Gargoyles', 'For each Raider who controls no ready resources, put a 5 ATK / 5 health Gargoyle ally token with Ferocity into play.');
    ab(25, 'Heroic Sacrifice', 'The Raiders choose: Godfrey deals 4 melee damage to each Raiding hero and ally; or they choose a Raider and Godfrey deals 8 melee damage to each hero and ally he controls.');
    ab(26, '"Intruders in the Keep! To Arms!"', 'Reveal the top two cards of the Dungeon deck. Revealed allies enter play; the rest go to the bottom of the Dungeon deck.', { imgName: 'Intruders in the Keep! To Arms!' });
    ab(27, 'Kill Them All', 'Godfrey deals 4 shadow damage to each Raiding hero and ally and to each Dungeon ally.');
    ab(28, '"Our Vigilance Is Eternal . . ."', 'Put the top five cards of the Dungeon deck into the graveyard, then put a random ally from the Dungeon graveyard into play with this ability attached. <p> Ongoing: Damage the attached ally would deal is doubled. <p> When this ability leaves play, destroy the attached ally.', { ongoing: true, attach: true, imgName: 'Our Vigilance Is Eternal...' });
    ab(29, 'Pain and Suffering', 'The Raiders choose and discard seven cards in total. If they have fewer than seven cards in hand, they choose and destroy seven Raiding cards instead.');
    ab(30, 'Pistol Barrage', 'Godfrey deals 1 shadow damage to each Raiding hero and ally, +1 for each Pistol Barrage in the Dungeon graveyard.');
    ab(31, 'Protect Lord Godfrey!', 'Reveal cards from the top of the Dungeon deck until a Boss ally is revealed. That ally enters play; the rest go to the bottom.');
    ab(32, 'Stay of Execution', 'Each Raider destroys an ally he controls. <p> Ongoing: (7) >>> Destroy this ability. Any Raider may use this power. <p> When this ability is destroyed, each Raider may put an ally from his graveyard into play under his control.', { ongoing: true });
    ab(33, 'Sudden Attack', 'Ongoing: When a Dungeon ally enters play, destroy this ability. If you do, Dungeon allies have +5 ATK and Ferocity this turn.', { ongoing: true });
    ab(34, 'Toxic Coagulant', 'Each Raider discards two random cards. Then each Raider may return a card from his graveyard to his hand.');
    ab(35, 'Word of Shame', 'Each Raider chooses and destroys an ability, an ally and an equipment he controls.');
    ab(36, '"Your Journey Ends in Agony!"', 'The MARKED hero\'s controller puts the top seven cards of his deck into his graveyard. If three or more of them are allies, destroy all Raiding allies.', { imgName: 'Your Journey Ends in Agony!' });
    // Ausrüstung (je 1×)
    Ar(sfkId(37), 'Godfrey\'s Belt', 0, 5, 'Leather', 'Waist', '', 'This armor exhausts to prevent the first damage Godfrey would be dealt each turn. <p> When this armor enters play, Godfrey has +5 ATK this turn for each equipment in his party (including this).', { ...R, num: 37, allowedClasses: null, typeLine: 'Equipment—Armor—Leather' });
    Ar(sfkId(38), 'Godfrey\'s Britches', 0, 5, 'Cloth', 'Legs', '', 'This armor exhausts to prevent the first damage Godfrey would be dealt. <p> When this armor enters play, Godfrey heals 5 damage from himself for each equipment in his party (including this).', { ...R, num: 38, allowedClasses: null, typeLine: 'Equipment—Armor—Cloth' });
    It(sfkId(39), 'Godfrey\'s Crystal Scope', 0, null, 99, null, 'When Godfrey deals combat damage to a Raiding hero, he also deals that much damage to each other Raiding hero. <p> Level 3+: When this item enters play, Godfrey has Stealth this turn.', { ...R, num: 39, typeLine: 'Equipment—Item' });
    W(sfkId(40), 'Godfrey\'s Pistols', 0, 5, 0, 'Gun', 'Ranged', '', 'Godfrey strikes with this weapon the first time he attacks each turn. <p> Level 3+: When this weapon enters play, ready Godfrey when he attacks for the first time this turn.', { ...R, num: 40, atkType: 'Ranged', allowedClasses: null, typeLine: 'Equipment—Weapon—Guns' });
    // Token aus "Gargoyles"
    CARDS[SFK.GARGOYLE] = { id: SFK.GARGOYLE, name: 'Gargoyle', type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: 'Gargoyle', allyTypes: ['Gargoyle'], text: 'Ferocity', ferocity: true, isToken: true, raidOnly: true, noTest: true, dungeonCard: true, typeLine: 'Ally Token—Gargoyle' };
    // Nicht aufzählbar (wie die Raid-Karten: nicht im Deck-Builder, in Boostern, in den Kartentests #89/#90)
    for (const id of [...Array.from({ length: 40 }, (_, i) => sfkId(i + 1)), SFK.GARGOYLE]) { const v = CARDS[id]; if (!v) continue; delete CARDS[id]; Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); }
})();
// Dungeon-Deck: 60 Karten (Kartenliste der Box): 4 Boss-Allies, Bloodthirsty Ghoul 8×, Haunting Spirit, Lupine Spectre, Mindless Horror und
// Spitebone Guardian je 4×, Pistol Barrage 6×, alle übrigen Karten 1×
const SFK_COPIES = { 10: 8, 11: 4, 12: 4, 13: 4, 16: 4, 30: 6 };
const SFK_DECK = [];
for (let n = 5; n <= 40; n++) for (let i = 0; i < (SFK_COPIES[n] || 1); i++) SFK_DECK.push(sfkId(n));

// ---------------------------------------------------------------- Dungeon-Eintrag
RAIDS.sfk = {
    id: 'sfk', name: 'Shadowfang Keep', bossName: 'Lord Godfrey', dungeon: true, order: 3, stages: 4, stageDraw: false, eventPhase: false, afterDraw: 'dgLevel',
    bg: 'Hallow\'s End Headless Horseman.webp', minRaiders: 1, maxRaiders: 5, recRaiders: 3, bossMulligan: false, noHumanBoss: true,
    intro: 'Dungeon: Es gibt keinen Boss-Spieler – Shadowfang Keep spielt sich selbst. Jeden Dungeon-Zug wird ein Held zufällig MARKIERT, der Dungeon deckt Karten auf und führt sie aus, dann greifen Lord Godfrey und seine Allies den markierten Helden an. Boss-Allies schützen Godfrey vor Angriffen.',
    bossHero: st => sfkId(Math.min(4, st || 1)),
    get mainDeck() { return SFK_DECK; },
    setup: RAIDS.deadmines.setup, begin: RAIDS.deadmines.begin, status: RAIDS.deadmines.status,
    hpReserve: () => 0,
    onBossFatal: () => false,
};
const isSfk = s => isDungeon(s) && s.raid.id === 'sfk';

// ---------------------------------------------------------------- Werkzeuge
// Nacheinander n verschiedene Karten wählen (KI-Bewertung über einen Schlüssel – der Zustand ist reines JSON)
const SFK_AI = {
    harm: (s, pid, u) => { const c = findCharacter(s, u); if (!c) return 0; if (c.type === 'Hero') { const left = hpOf(s, c) - (c.damage || 0); return left > 10 ? -60 - (60 - left) : -1000; } return -cardValue(s, c); },
    cheap: (s, pid, u) => { const l = locate(s, u); if (!l) return 0; if (l.zone === 'resource') return l.res.exhausted ? -1 : -2; if (l.zone === 'hand') return -((CARDS[l.c.id] || {}).cost || 0); return -cardValue(s, l.c); },
};
function sfkPickN(s, pid, prompt, src, cands, n, k, a, ai) { q(s, { op: 'call', k: 'E:sfkPickStep', a: { pid, prompt, src, cands, n, k, a: a || {}, ai, list: [] } }); }
EK.sfkPickStep = (s, a, v) => {
    const list = v ? [...a.list, v] : a.list;
    const left = a.cands.filter(u => !list.includes(u) && locate(s, u));
    if (list.length >= a.n || !left.length) { q(s, { op: 'call', k: a.k, a: a.a, v: list }); return; }
    ask(s, { pid: a.pid, prompt: `${a.prompt} (${list.length + 1}/${a.n})`, src: a.src, opts: left.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: SFK_AI[a.ai](s, a.pid, u) })), k: 'E:sfkPickStep', a: { ...a, list } });
};
// Karten im Spiel, die ein Raider kontrolliert (ohne Helden), auch Ressourcen
const sfkOwnCards = (s, pid) => [...dgAbilEquipAlly(s, pid), ...getPlayer(s, pid).resources.map(r => r.card.uid)];
function sfkDestroyUid(s, u) { const l = locate(s, u); if (!l) return; if (l.zone === 'resource') destroyResource(s, u); else if (isInPlayZone(l.zone)) destroy(s, l.c); }
EK.sfkDestroyList = (s, a, v) => (Array.isArray(v) ? v : []).forEach(u => sfkDestroyUid(s, u));
// Eine Karte oben vom Dungeon-Deck aufdecken und spielen (Bloodfang Berserker außerhalb der Flip-Phase)
EK.sfkFlipOne = (s) => { const p = dgP(s); dgRefill(s); if (p.deck.length) dgPlayFlipped(s, makeCardInst(p.deck.pop(), false, p.id), []); };

// ---------------------------------------------------------------- Lord Godfrey
// Odo the Blindwatcher: "this turn, if Godfrey or any Dungeon ally would deal damage, it deals double that much instead" (CR 716.1e) –
// wirkt ohne Karte weiter, darum als Dauereffekt des Dungeon-Helden (immer im Spiel), gezählt über den Spieler-Effekt sfkOdo
const SFK_HERO_FX = { aura: { dmgDbl: (s, src, sp, from) => isDungeon(s) && sp === dgPid(s) && from && (from.uid === src.uid || (isAllyLike(from) && ctrlOf(s, from) === sp)) ? pes(s, sp, 'sfkOdo').length : 0 } };
for (let n = 1; n <= 4; n++) FX[sfkId(n)] = SFK_HERO_FX;

// ---------------------------------------------------------------- Boss-Allies
const sfkOnAttack = (num, k) => ({ attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: sfkId(num), k, a: { uid: c.uid } }); } });
// Baron Ashbury: Mend Rotten Flesh
FX[sfkId(5)] = { on: sfkOnAttack(5, 'heal'), k: { heal: (s, a) => heal(s, a.uid, dgHero(s).uid, 5) } };
// Baron Silverlaine: Summon Worgen Spirit – Dungeon-Deck durchsuchen, danach mischen (CR 413.2)
FX[sfkId(6)] = { on: sfkOnAttack(6, 'summon'), k: { summon: (s, a) => {
    const p = dgP(s); let id = sfkId(15), i = p.deck.lastIndexOf(id);
    if (i < 0) { id = sfkId(14); i = p.deck.lastIndexOf(id); }
    if (i >= 0) { p.deck.splice(i, 1); L(s, tr`Summon Worgen Spirit: ${CARDS[id].name} kommt ins Spiel.`, '', p.id); putIntoPlay(s, makeCardInst(id, false, p.id), p.id); }
    else L(s, tr('Summon Worgen Spirit: Weder Razorclaw noch Odo sind im Dungeon-Deck.'), '', p.id);
    p.deck = shuffleDeck(p.deck); } } };
// Commander Springvale: Desecration
FX[sfkId(7)] = { on: sfkOnAttack(7, 'go'), k: { go: (s, a) => { const m = dgMarkedP(s), c = findCharacter(s, a.uid);
    if (m && c && !m.resources.some(r => !r.exhausted)) dgDmg(s, c.uid, m.hero.uid, 10, 'Shadow'); } } };
// Lord Walden: Mystery Toxin (zufällig: Natur an erschöpfte oder Frost an bereite Raider-Allies)
FX[sfkId(8)] = { on: sfkOnAttack(8, 'go'), k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
    // "randomly determine": Münzwurf – im Log mit Grund und Folgen, auf dem Bildschirm als geworfene Münze (raidui.js raidCoinSplash)
    const nat = Math.random() < 0.5, hit = sfkRaiderAllies(s).filter(x => !!x.exhausted === nat);
    const res = nat ? tr('Natur: 3 Naturschaden an jedem erschöpften Raider-Ally') : tr('Frost: 3 Frostschaden an jedem bereiten Raider-Ally');
    L(s, tr`🪙 Lord Walden greift an – Mystery Toxin: Der Münzwurf entscheidet. ${res} (${hit.length} getroffen).`, 'log-turn', dgPid(s));
    fxEvent(s, { t: 'dgCoin', title: 'Mystery Toxin', who: 'Lord Walden', heads: nat, a: tr('Natur'), b: tr('Frost'), aHint: tr('erschöpfte Allies'), bHint: tr('bereite Allies'), text: `${res} (${tr`${hit.length} getroffen`})` });
    hit.forEach(x => dgDmg(s, c.uid, x.uid, 3, nat ? 'Nature' : 'Frost')); } } };

// ---------------------------------------------------------------- Allies
// Bloodfang Berserker: geht an den Controller des MARKED-Helden, dann eine weitere Karte flippen
FX[sfkId(9)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:sfkBerserker', a: { uid: c.uid } }) };
EK.sfkBerserker = (s, a) => {
    const c = findCharacter(s, a.uid), m = dgMarkedP(s);
    if (c && m && ctrlOf(s, c) !== m.id) changeControl(s, c, m.id);
    if (s.activePlayer === dgPid(s) && s.phase === 'dungeon') s.raid.flipLeft = (s.raid.flipLeft || 0) + 1;   // in der Flip-Phase: eine Karte mehr
    else q(s, { op: 'call', k: 'E:sfkFlipOne', a: {} });
};
// Bloodthirsty Ghoul: alle Ghule aus dem (Dungeon-)Friedhof ins Spiel
FX[sfkId(10)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:sfkGhouls', a: { owner: c.owner || pid, pid } }) };
EK.sfkGhouls = (s, a) => {
    const g = getPlayer(s, a.owner).graveyard.filter(c => c.id === sfkId(10)).map(c => c.uid); if (!g.length) return;
    L(s, tr`Bloodthirsty Ghoul: ${g.length} Ghul(e) aus dem Friedhof kommen ins Spiel.`, '', a.pid);
    g.forEach(u => fromGyToPlay(s, u, livePids(s).includes(a.pid) ? a.pid : dgPid(s)));
};
// Haunting Spirit (Level 3+): jeder Raider gibt zwei eigene Allies auf die Hand ihrer Besitzer zurück
FX[sfkId(11)] = { enter: (s, c, pid) => { if (sfkL3(s)) q(s, { op: 'call', k: 'E:sfkHaunt', a: {} }); } };
EK.sfkHaunt = (s) => sfkRaiders(s).forEach(i => { const al = alliesOf(getPlayer(s, i)).map(c => c.uid); if (al.length)
    sfkPickN(s, i, tr('Haunting Spirit: Eigenen Ally auf die Hand zurückgeben'), 'Haunting Spirit', al, 2, 'E:sfkBounce', {}, 'cheap'); });
EK.sfkBounce = (s, a, v) => (v || []).forEach(u => { const c = findCharacter(s, u); if (c && isInPlayZone((locate(s, u) || {}).zone)) bounce(s, c); });
// Lupine Spectre (Level 3+): alle gegnerischen Allies erschöpfen
FX[sfkId(12)] = { enter: (s, c, pid) => { if (sfkL3(s)) q(s, { op: 'call', k: 'E:sfkLupine', a: { pid } }); } };
EK.sfkLupine = (s, a) => foePids(s, a.pid).flatMap(i => alliesOf(getPlayer(s, i))).forEach(x => exhaust(s, x));
FX[sfkId(13)] = {};
// Odo the Blindwatcher: Verdopplung in diesem Zug (Auswertung: SFK_HERO_FX)
FX[sfkId(14)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:sfkOdo', a: {} }) };
EK.sfkOdo = (s) => { addPE(s, dgPid(s), { k: 'sfkOdo' }); L(s, tr('Odo the Blindwatcher: Schaden von Godfrey und den Dungeon-Allies wird in diesem Zug verdoppelt.'), '', dgPid(s)); };
FX[sfkId(15)] = {};
// Spitebone Guardian: 2 (Level 3+: 6) Nahkampfschaden an den MARKED-Helden und jeden Ally seiner Party
FX[sfkId(16)] = { enter: (s, c, pid) => { const m = dgMarkedP(s); if (!m) return; const n = sfkL3(s) ? 6 : 2; [m.hero, ...alliesOf(m)].forEach(x => dgDmg(s, c.uid, x.uid, n, 'Melee')); } };

// ---------------------------------------------------------------- Fähigkeiten
// Bleed Them Dry
FX[sfkId(17)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; it.attachTo = m.hero.uid; sfkGod(s, m.hero.uid, 4, 'Shadow'); },
    aura: { noHeal: (s, src, sp, t) => !!t && src.attachedTo === t.uid } };
// Calamity: die Raider wählen 3 (Level 3+: 6) Raider-Helden und/oder -Allies
FX[sfkId(18)] = { resolve: (s, it) => { const who = raidChooser(s), c = sfkRaiderChars(s).map(x => x.uid); if (!who || !c.length) return;
        sfkPickN(s, who, tr('Calamity: Wer erhält 10 Schattenschaden?'), 'Calamity', c, sfkL3(s) ? 6 : 3, `${sfkId(18)}:hit`, {}, 'harm'); },
    k: { hit: (s, a, v) => (v || []).forEach(u => sfkGod(s, u, 10, 'Shadow')) } };
// Cursed Bullets: der Reihe nach je 5 Schattenschaden; Level 3+: danach heilt sich Godfrey um den so zugefügten Schaden
FX[sfkId(19)] = { resolve: (s, it) => q(s, { op: 'call', k: 'E:sfkBullets', a: { list: sfkRaiders(s).map(i => getPlayer(s, i).hero.uid), sum: 0, heal: sfkL3(s) } }) };
EK.sfkBullets = (s, a) => {
    const sum = (a.sum || 0) + (a.dealt || 0), [u, ...rest] = a.list, h = dgHero(s);
    if (!u) { if (a.heal && sum > 0) heal(s, h.uid, h.uid, sum); return; }
    dealDamage(s, { src: h.uid, tgt: u, amt: 5, dt: 'Shadow', ability: true, after: { k: 'E:sfkBullets', a: { list: rest, sum, heal: a.heal } } });
};
// Dangerous Gambit: jeder Raider entscheidet, ob er die oberste Karte seines Decks aufdeckt
FX[sfkId(20)] = { resolve: (s, it) => q(s, { op: 'call', k: `${sfkId(20)}:ask`, a: { pids: sfkRaiders(s), i: 0, res: {} } }),
    k: { ask: (s, a) => {
            const pid = a.pids[a.i];
            if (pid === undefined) { q(s, { op: 'call', k: `${sfkId(20)}:hit`, a }); return; }
            const p = getPlayer(s, pid);
            if (!livePids(s).includes(pid) || !p.deck.length) { q(s, { op: 'call', k: `${sfkId(20)}:ans`, a, v: 0 }); return; }
            const f = p.deck.filter(id => (CARDS[id] || {}).type === 'Ally').length / p.deck.length;
            ask(s, { pid, prompt: tr('Dangerous Gambit: Oberste Karte deines Decks aufdecken? (sonst 5 Schattenschaden; ist es ein Ally, 10 Schattenschaden)'), src: 'Dangerous Gambit',
                opts: [{ label: tr('Aufdecken'), v: 1, ai: -10 * f }, { label: tr('5 Schaden nehmen'), v: 0, ai: -5 }], k: `${sfkId(20)}:ans`, a }); },
         ans: (s, a, v) => {
            const pid = a.pids[a.i], p = getPlayer(s, pid), res = { ...a.res };
            if (v) { const id = p.deck[p.deck.length - 1]; res[pid] = CARDS[id].type === 'Ally' ? 'ally' : 'rev'; L(s, tr`Dangerous Gambit: ${p.hero.name} deckt ${CARDS[id].name} auf.`, '', pid); fxReveal(s, pid, id, 'Dangerous Gambit', 'reveal', { to: 'deck' }); }
            else res[pid] = 'no';
            q(s, { op: 'call', k: `${sfkId(20)}:ask`, a: { ...a, i: a.i + 1, res } }); },
         hit: (s, a) => {
            for (const pid of a.pids) if (a.res[pid] === 'no' && livePids(s).includes(pid)) sfkGod(s, getPlayer(s, pid).hero.uid, 5, 'Shadow');
            for (const pid of a.pids) if (a.res[pid] === 'ally' && livePids(s).includes(pid)) sfkGod(s, getPlayer(s, pid).hero.uid, 10, 'Shadow'); } } };
// Dark Archangel Form: +10/+10 am Dungeon-Ally mit der höchsten gedruckten Gesundheit
FX[sfkId(21)] = { resolve: (s, it) => { const t = dgTopAlly(s); if (t) { it.attachTo = t.uid; L(s, tr`Dark Archangel Form → ${t.name}`, '', it.pl); } },
    aura: { atk: (s, src, sp, c) => c && src.attachedTo === c.uid ? 10 : 0, hp: (s, src, sp, c) => c && src.attachedTo === c.uid ? 10 : 0 } };
// Dark Confusion: der Controller des MARKED-Helden würfelt
FX[sfkId(22)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (m) rollD6(s, 'Dark Confusion', `${sfkId(22)}:go`, { pid: m.id }); },
    k: { go: (s, a) => {
        const m = getPlayer(s, a.pid), r = a.roll, others = sfkRaiders(s).filter(i => i !== a.pid);
        L(s, tr`Dark Confusion: ${m.hero.name} würfelt ${r}.`, '', a.pid);
        if (r <= 3) { if (livePids(s).includes(a.pid)) others.forEach(i => dealDamage(s, { src: m.hero.uid, tgt: getPlayer(s, i).hero.uid, amt: 10, dt: 'Melee', ability: true })); }
        else if (r <= 5) others.forEach(i => dgDiscardRandom(s, i, 3, 'Dark Confusion'));
        else others.forEach(i => drawCards(s, getPlayer(s, i), 1)); } } };
// Dark Influence: jeder Raider-Ally fügt sich selbst Schattenschaden in Höhe seiner ATK zu
FX[sfkId(23)] = { resolve: (s, it) => sfkRaiderAllies(s).forEach(a => { const n = atkOf(s, a); if (n > 0) dealDamage(s, { src: a.uid, tgt: a.uid, amt: n, dt: 'Shadow', ability: true }); }) };
// Gargoyles: je Raider ohne bereite Ressource ein 5/5-Gargoyle-Token mit Ferocity
FX[sfkId(24)] = { resolve: (s, it) => { const n = sfkRaiders(s).filter(i => !getPlayer(s, i).resources.some(r => !r.exhausted)).length;
    L(s, tr`Gargoyles: ${n} Gargoyle(s).`, '', dgPid(s)); for (let i = 0; i < n; i++) makeToken(s, SFK.GARGOYLE, dgPid(s)); } };
// Heroic Sacrifice: die Raider wählen
FX[sfkId(25)] = { resolve: (s, it) => { const who = raidChooser(s); if (!who) return;
        const all = sfkRaiderChars(s).length, few = Math.min(...sfkRaiders(s).map(i => 1 + alliesOf(getPlayer(s, i)).length));
        ask(s, { pid: who, prompt: tr('Heroic Sacrifice: Wähle'), src: 'Heroic Sacrifice', opts: [{ label: tr('4 Nahkampfschaden an jedem Raider-Helden und -Ally'), v: 0, ai: -4 * all }, { label: tr('Einen Raider wählen: 8 Nahkampfschaden an jedem seiner Helden und Allies'), v: 1, ai: -8 * few }], k: `${sfkId(25)}:go`, a: { who } }); },
    k: { go: (s, a, v) => {
            if (!v) { sfkRaiderChars(s).forEach(c => sfkGod(s, c.uid, 4, 'Melee')); return; }
            mustPick(s, a.who, tr('Heroic Sacrifice: Welcher Raider?'), 'Heroic Sacrifice', sfkRaiders(s).map(i => getPlayer(s, i).hero.uid), `${sfkId(25)}:one`, {}, u => -(1 + alliesOf(ctrlP(s, findCharacter(s, u))).length)); },
         one: (s, a, u) => { const p = ctrlP(s, findCharacter(s, u)); if (p) [p.hero, ...alliesOf(p)].forEach(c => sfkGod(s, c.uid, 8, 'Melee')); } } };
// "Intruders in the Keep! To Arms!": oberste zwei aufdecken, Allies ins Spiel, Rest unter das Dungeon-Deck
FX[sfkId(26)] = { resolve: (s, it) => { const p = dgP(s), ids = [];
    for (let i = 0; i < 2; i++) { dgRefill(s); if (!p.deck.length) break; ids.push(p.deck.pop()); }
    L(s, tr`Intruders in the Keep!: ${ids.map(id => CARDS[id].name).join(', ') || '–'}`, '', p.id);
    for (const id of ids) { if (CARDS[id].type === 'Ally') putIntoPlay(s, makeCardInst(id, false, p.id), p.id); else p.deck.unshift(id); } } };
// Kill Them All
FX[sfkId(27)] = { resolve: (s, it) => [...sfkRaiderChars(s), ...dgAllies(s)].forEach(c => sfkGod(s, c.uid, 4, 'Shadow')) };
// "Our Vigilance Is Eternal . . .": 5 Karten auf den Friedhof, zufälligen Ally aus dem Dungeon-Friedhof mit dieser Fähigkeit ins Spiel
FX[sfkId(28)] = { resolve: (s, it) => { const p = dgP(s);
        let k = 0; for (; k < 5 && p.deck.length; k++) p.graveyard.push(makeCardInst(p.deck.pop(), false, p.id));
        L(s, tr`"Our Vigilance Is Eternal": ${k} Karte(n) vom Dungeon-Deck auf den Friedhof.`, '', p.id);
        const al = p.graveyard.filter(c => (CARDS[c.id] || {}).type === 'Ally'); if (!al.length) return;
        const c = al[Math.floor(Math.random() * al.length)];
        fromGyToPlay(s, c.uid, p.id); it.attachTo = c.uid; },
    aura: { dmgDbl: (s, src, sp, from) => from && src.attachedTo === from.uid ? 1 : 0 },   // "it deals double that much instead" (CR 716.1e)
    leave: (s, snap) => { if (snap.attachedTo && findCharacter(s, snap.attachedTo)) pushTrig(s, snap.wasCtrl, sfkId(28), [{ op: 'call', k: 'E:sfkVigil', a: { uid: snap.attachedTo } }]); } };
EK.sfkVigil = (s, a) => { const c = findCharacter(s, a.uid), l = c && locate(s, a.uid); if (c && l && l.zone === 'party') destroy(s, c); };
// Pain and Suffering: sieben Handkarten zusammen abwerfen – sonst sieben Raider-Karten im Spiel zerstören
FX[sfkId(29)] = { resolve: (s, it) => { const who = raidChooser(s); if (!who) return;
    const hand = sfkRaiders(s).flatMap(i => getPlayer(s, i).hand.map(c => c.uid));
    if (hand.length >= 7) { sfkPickN(s, who, tr('Pain and Suffering: Karte zum Abwerfen'), 'Pain and Suffering', hand, 7, 'E:sfkDiscardList', {}, 'cheap'); return; }
    const cards = sfkRaiders(s).flatMap(i => sfkOwnCards(s, i));
    L(s, tr`Pain and Suffering: Nur ${hand.length} Handkarte(n) – sieben Raider-Karten werden zerstört.`, '', dgPid(s));
    if (cards.length <= 7) cards.forEach(u => sfkDestroyUid(s, u));
    else sfkPickN(s, who, tr('Pain and Suffering: Raider-Karte zerstören'), 'Pain and Suffering', cards, 7, 'E:sfkDestroyList', {}, 'cheap'); } };
EK.sfkDiscardList = (s, a, v) => (v || []).forEach(u => EK.discardDo(s, {}, u));
// Pistol Barrage: 1 + je Pistol Barrage im Dungeon-Friedhof
FX[sfkId(30)] = { resolve: (s, it) => { const n = 1 + dgP(s).graveyard.filter(c => c.id === sfkId(30)).length; sfkRaiderChars(s).forEach(c => sfkGod(s, c.uid, n, 'Shadow')); } };
// Protect Lord Godfrey!: aufdecken bis zu einem Boss-Ally, der kommt ins Spiel, der Rest unter das Dungeon-Deck
FX[sfkId(31)] = { resolve: (s, it) => { const p = dgP(s), rest = []; let boss = null;
    while (p.deck.length) { const id = p.deck.pop(); if (CARDS[id].dgBoss) { boss = id; break; } rest.push(id); }
    L(s, tr`Protect Lord Godfrey!: ${rest.length} Karte(n) aufgedeckt` + (boss ? ` – ${CARDS[boss].name}` : tr(' – kein Boss-Ally')), '', p.id);
    p.deck.unshift(...rest.reverse());
    if (boss) putIntoPlay(s, makeCardInst(boss, false, p.id), p.id); } };
// Stay of Execution: jeder Raider zerstört einen eigenen Ally; (7), zerstören: jeder Raider darf die Kraft nutzen; beim Zerstören holt jeder einen Ally zurück
FX[sfkId(32)] = { resolve: (s, it) => sfkRaiders(s).forEach(i => { const al = alliesOf(getPlayer(s, i)).map(c => c.uid); if (al.length)
        mustPick(s, i, tr('Stay of Execution: Eigenen Ally zerstören'), 'Stay of Execution', al, 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); }),
    powers: [{ key: 'stay', label: tr('(7), zerstören: Stay of Execution beenden'), cost: 7, anyPlayer: true, selfCost: selfDestroyCost,
        canUse: (s, pid) => isDungeon(s) && pid !== dgPid(s) ? true : tr('Nur Raider'), resolve: () => {} }],
    leave: (s, snap, dest, info) => { if (info && info.destroyed) pushTrig(s, snap.wasCtrl, sfkId(32), [{ op: 'call', k: 'E:sfkStay', a: {} }]); },
    k: { back: (s, a) => { const p = getPlayer(s, a.pid); const c = p.graveyard.filter(x => (CARDS[x.id] || {}).type === 'Ally' && (x.owner || p.id) === p.id).map(x => x.uid);
            mayPick(s, a.pid, tr('Stay of Execution: Ally aus deinem Friedhof ins Spiel bringen?'), 'Stay of Execution', c, `${sfkId(32)}:put`, a, u => cardValue(s, findCharacter(s, u)) + 1); },
         put: (s, a, u) => { if (u) fromGyToPlay(s, u, a.pid); } } };
EK.sfkStay = (s) => sfkRaiders(s).forEach(i => q(s, { op: 'call', k: `${sfkId(32)}:back`, a: { pid: i } }));
// Sudden Attack: beim nächsten eintretenden Dungeon-Ally zerstören – wenn das gelingt, +5 ATK und Ferocity für die Dungeon-Allies
FX[sfkId(33)] = {};
onEvt('allyEnters', (s, d) => {
    if (!isDungeon(s) || d.pid !== dgPid(s)) return;
    const al = findCharacter(s, d.uid); if (al && CARDS[al.id] && CARDS[al.id].sfkGift) return;   // Bloodfang Berserker ist kein Dungeon-Ally
    for (const o of allPl(s).flatMap(p => p.ongoing)) if (o.id === sfkId(33) && !o.attachedTo && active(s, o) && ctrlOf(s, o) === dgPid(s)) pushTrig(s, dgPid(s), sfkId(33), [{ op: 'call', k: 'E:sfkSudden', a: { uid: o.uid } }], o.uid);
});
EK.sfkSudden = (s, a) => { const o = findCharacter(s, a.uid); if (o && destroy(s, o)) dgAllyBuff(s, 5, 'ferocity', 'Sudden Attack'); };
// Toxic Coagulant: zwei zufällige Karten abwerfen, dann darf jeder eine Karte aus seinem Friedhof auf die Hand nehmen
FX[sfkId(34)] = { resolve: (s, it) => { const r = sfkRaiders(s); r.forEach(i => dgDiscardRandom(s, i, 2, 'Toxic Coagulant'));
        r.forEach(i => q(s, { op: 'call', k: `${sfkId(34)}:pick`, a: { pid: i } })); },
    k: { pick: (s, a) => mayPick(s, a.pid, tr('Toxic Coagulant: Karte aus deinem Friedhof auf die Hand nehmen?'), 'Toxic Coagulant', getPlayer(s, a.pid).graveyard.map(c => c.uid), `${sfkId(34)}:take`, a, u => ((CARDS[(locate(s, u) || { c: {} }).c.id] || {}).cost || 0) + 1),
         take: (s, a, u) => { if (u) fromGyToHand(s, u); } } };
// Word of Shame: je eine eigene Fähigkeit, einen Ally und eine Ausrüstung zerstören
FX[sfkId(35)] = { resolve: (s, it) => sfkRaiders(s).forEach(i => ['ability', 'ally', 'equip'].forEach(kind => q(s, { op: 'call', k: `${sfkId(35)}:pick`, a: { pid: i, kind } }))),
    k: { pick: (s, a) => { const p = getPlayer(s, a.pid);
        const c = a.kind === 'ability' ? p.ongoing.filter(o => ctrlOf(s, o) === a.pid).map(o => o.uid) : a.kind === 'ally' ? alliesOf(p).map(x => x.uid) : [...p.hero.weapons, ...p.hero.armors].map(x => x.uid);
        mustPick(s, a.pid, tr('Word of Shame: Eigene Karte zerstören'), 'Word of Shame', c, 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); } } };
// "Your Journey Ends in Agony!": sieben Karten vom Deck des MARKED-Controllers auf seinen Friedhof; drei oder mehr Allies → alle Raider-Allies zerstören
FX[sfkId(36)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (!m) return; let n = 0, k = 0;
    for (; k < 7 && m.deck.length; k++) { const id = m.deck.pop(); if ((CARDS[id] || {}).type === 'Ally') n++; m.graveyard.push(makeCardInst(id, false, m.id)); }
    L(s, tr`"Your Journey Ends in Agony!": ${m.hero.name} legt ${k} Karte(n) auf den Friedhof, davon ${n} Allies.`, '', m.id);
    if (n >= 3) sfkRaiderAllies(s).forEach(c => destroy(s, c)); } };

// ---------------------------------------------------------------- Ausrüstung
const sfkEquipN = s => { const h = dgHero(s); return h.weapons.length + h.armors.length; };
// Godfrey's Belt: verhindert nur den ersten Schaden, der Godfrey in einem Zug zugefügt würde (ARMOR_SKIP in engine.js)
FX[sfkId(37)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:sfkBelt', a: {} }) };
EK.sfkBelt = (s) => { const h = dgHero(s), n = sfkEquipN(s); addTM(h, { k: 'atk', v: 5 * n, turn: s.turn }); L(s, tr`Godfrey's Belt: Godfrey hat in diesem Zug +${5 * n} ATK.`, '', dgPid(s)); };
ARMOR_SKIP.push((s, x, st) => {
    if (x.id !== sfkId(37) || !isDungeon(s)) return false;
    const h = findCharacter(s, st.tgt); if (!h || h.type !== 'Hero') return false;
    if (st.sfkFirst === undefined) { st.sfkFirst = h.sfkHit !== s.turn; h.sfkHit = s.turn; }
    return !st.sfkFirst;
});
onEvt('damaged', (s, d) => { if (d.amt > 0 && isDungeon(s)) { const h = dgHero(s); if (d.tgt === h.uid) h.sfkHit = s.turn; } });
// Godfrey's Britches
FX[sfkId(38)] = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:sfkBritches', a: {} }) };
EK.sfkBritches = (s) => { const h = dgHero(s); heal(s, h.uid, h.uid, 5 * sfkEquipN(s)); };
// Godfrey's Crystal Scope
FX[sfkId(39)] = { enter: (s, c, pid) => { if (sfkL3(s)) q(s, { op: 'call', k: 'E:sfkScopeStealth', a: {} }); } };
EK.sfkScopeStealth = (s) => { addTM(dgHero(s), { k: 'stealth', turn: s.turn }); L(s, tr('Godfrey\'s Crystal Scope: Godfrey hat in diesem Zug Stealth.'), '', dgPid(s)); };
onEvt('damaged', (s, d) => {
    if (!isDungeon(s) || !d.combat || !d.amt) return;
    const h = dgHero(s), t = findCharacter(s, d.tgt); if (d.src !== h.uid || !t || t.type !== 'Hero' || !dgRaiders(s).includes(ctrlOf(s, t))) return;
    for (const e of [...h.weapons, ...h.armors]) if (e.id === sfkId(39) && active(s, e)) pushTrig(s, dgPid(s), sfkId(39), [{ op: 'call', k: 'E:sfkScope', a: { tgt: t.uid, amt: d.amt, dt: d.dt } }], e.uid);
});
EK.sfkScope = (s, a) => sfkRaiders(s).map(i => getPlayer(s, i).hero).filter(x => x.uid !== a.tgt).forEach(x => sfkGod(s, x.uid, a.amt, a.dt));
// Godfrey's Pistols (Level 3+): Godfrey wird beim ersten Angriff in diesem Zug bereit – und darf noch einmal angreifen (dgAgain, dungeon.js)
FX[sfkId(40)] = { enter: (s, c, pid) => { if (sfkL3(s)) q(s, { op: 'call', k: 'E:sfkPistols', a: {} }); } };
EK.sfkPistols = (s) => addTM(dgHero(s), { k: 'sfkPistolReady', turn: s.turn });
onEvt('attacks', (s, d) => {
    if (!isDungeon(s) || !d.first) return;
    const h = dgHero(s); if (d.att !== h.uid) return;
    for (let i = 0; i < tms(s, h, 'sfkPistolReady').length; i++) pushTrig(s, dgPid(s), sfkId(40), [{ op: 'call', k: 'E:sfkPistolReady', a: {} }], h.uid);
});
EK.sfkPistolReady = (s) => { const h = dgHero(s); if (!h.exhausted) return; readyCard(s, h); if (!h.exhausted) { h.dgAgain = { turn: s.turn, n: (h.dgAgain && h.dgAgain.turn === s.turn ? h.dgAgain.n : 0) + 1 }; L(s, tr('Godfrey\'s Pistols: Godfrey wird bereit.'), '', dgPid(s)); } };
