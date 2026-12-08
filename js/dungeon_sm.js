// ============================================================================
// DUNGEON: Scarlet Monastery (DOM-frei, läuft auch in Node/Simulation) – lädt nach dungeon.js
// Allgemeiner Dungeon-Ablauf (Level Up, MARKED, Flip, Angriffe, Hand → Deck, Abwerfen → Millen, Boss-Allies) steht in dungeon.js.
// Karten: Set 51 "scarlet monastery dungeon", IDs 17700 + Kartennummer (1–40; 41–46 sind Achievements, nicht im Spiel),
// Token Scarlet Trainee 17750. Kartentexte unten sinngemäß; maßgeblich sind die gedruckten Karten.
// ============================================================================
const SM = { SET: 51, BASE: 17700, TRAINEE: 17750 };
const smId = n => SM.BASE + n;
const isSM = s => isDungeon(s) && s.raid.id === 'sm';
const smRaiderPls = s => turnOrder(s).filter(i => dgRaiders(s).includes(i)).map(i => getPlayer(s, i));
const smPrintedHp = c => (CARDS[c.id] || c).hp || 0;
// Kartentyp für "shares a card type" / "different card type" / "ability, ally, or equipment" (Waffe, Rüstung, Gegenstand = Equipment)
const smType = id => { const t = (CARDS[id] || {}).type; return t === 'Weapon' || t === 'Armor' || t === 'Item' ? 'Equipment' : t; };

// ---------------------------------------------------------------- Kartendaten (Werte nach den gedruckten Karten, Texte sinngemäß)
(function () {
    const R = { set: SM.SET, rarity: 'Common', raidOnly: true, noTest: true, dungeonCard: true };
    const hero = (num, level, flip, levelUp, assault, text) => {
        const name = `Scarlet Commander Mograine — Level ${level}`;
        H(smId(num), name, 50, null, 'Neutral', null, text);
        Object.assign(CARDS[smId(num)], { set: SM.SET, num, rarity: 'Rare', raidOnly: true, noTest: true, dungeonCard: true, atk: 0, atkType: 'Melee', race: 'Human Paladin', heroTypes: ['Human Paladin'],
            dgLevel: level, dgFlip: flip, dgLevelUp: levelUp, assault, dgKw: [], typeLine: 'Dungeon Hero—Human Paladin' });
    };
    hero(1, 1, 1, 10, 3, 'Level Up: 10 (start of the Dungeon turn, before flipping: level up if any Raiding hero has 10 or more damage). <p> Flip 1 <p> Assault 3');
    hero(2, 2, 2, 20, 5, 'Level Up: 20 (level up if any Raiding hero has 20 or more damage). <p> Flip 2 <p> Assault 5 <p> When a Dungeon ability enters play, Mograine gets an additional Assault 5 this turn.');
    hero(3, 3, 3, 'dead', 10, 'Level Up: Dead (level up if a Raiding hero has been destroyed). <p> Flip 3 <p> Assault 10 <p> Dungeon allies have Assault 5.');
    hero(4, 4, 3, null, 10, 'Flip 3 <p> Assault 10 <p> Dungeon allies have +5 ATK / +5 health. <p> Whenever the third Dungeon ally enters play in a turn, Mograine deals 10 unpreventable holy damage to each Raiding hero.');
    const al = (num, name, atk, atkType, hp, race, text, x = {}) => A(smId(num), name, 0, atk, atkType, hp, 'Neutral', race, '', text, { ...R, num, allyTypes: [race], typeLine: `Dungeon Ally—${race}`, ...x });
    // Boss-Allies (je 1×): "The Dungeon hero can't be attacked."
    const B = { dgBoss: true };
    al(5, 'Arcanist Doan', 4, 'Fire', 7, 'Human Mage', 'Boss <p> Detonation: When Doan attacks, he deals 1 fire damage to the MARKED hero per resource its controller controls; then that player destroys one of his resources.', B);
    al(6, 'Bloodmage Thalnos', 2, 'Shadow', 12, 'Skeleton Mage', 'Boss <p> Flame Shock: When Thalnos attacks, he deals fire damage to the MARKED hero equal to the highest cost among cards in that hero\'s party. <p> Holy damage dealt to this ally is doubled.', B);
    al(7, 'Herod, The Scarlet Champion', 3, 'Melee', 8, 'Human Warrior', 'Boss <p> Whirlwind: When Herod attacks, he deals 3 melee damage to each Raiding hero.', B);
    al(8, 'High Inquisitor Fairbanks', 6, 'Holy', 8, 'Undead Priest', 'Boss <p> Ferocity <p> Holy Word: When Fairbanks enters play, if he was the first Dungeon card flipped this turn, he deals 6 unpreventable holy damage to the MARKED hero, then he is shuffled back into the Dungeon deck.', { ...B, ferocity: true });
    al(9, 'High Inquisitor Whitemane', 1, 'Holy', 12, 'Human Priest', 'Boss <p> Heal: When Whitemane enters play, she heals 10 damage from the Dungeon hero. <p> Holy Smite: When Whitemane attacks, she deals 1 unpreventable holy damage to the MARKED hero per exhausted card its controller controls.', B);
    al(10, 'Houndmaster Loksey', 6, 'Melee', 6, 'Human Hunter', 'Boss <p> Bloodlust: When Loksey attacks, ready Mograine. Mograine\'s next attack this turn goes to a random non-MARKED hero.', B);
    al(11, 'Interrogator Vishas', 3, 'Melee', 9, 'Human Rogue', 'Boss <p> Stealth <p> Torture: When Vishas attacks, each opponent mills the top card of his deck. Vishas gets +3 ATK this turn per different card type milled this way.', { ...B, stealth: true });
    al(12, 'Dark Ranger Velonara', 2, 'Ranged', 2, 'Undead Ranger', 'When this ally enters play, the MARKED hero\'s controller gains control of her. <p> Long-Range', { longRange: true, typeLine: 'Ally—Undead Ranger' });
    al(13, 'Joseph the Insane', 2, 'Holy', 4, 'Human Paladin', 'When this ally enters play, the MARKED hero\'s controller gains control of him. <p> Protector <p> +4 ATK while damaged.', { protector: true, typeLine: 'Ally—Human Paladin' });
    al(14, 'Scarlet Beastmaster', 2, 'Melee', 2, 'Human Beastmaster', 'When this ally enters play, she deals 4 fire damage to the Raiding ally with the highest cost (Raiders choose among ties).');
    al(15, 'Scarlet Champion', 4, 'Melee', 4, 'Human Paladin', 'Assault 4 while the Dungeon controls a [Holy] ally.');
    al(16, 'Scarlet Conjuror', 3, 'Fire', 2, 'Human Conjuror', 'Ferocity', { ferocity: true });
    al(17, 'Scarlet Monk', 3, 'Melee', 1, 'Human Monk', 'Untargetable <p> When this ally attacks, he deals 3 melee damage to a random Raiding hero.', { untargetable: true });
    al(18, 'Scarlet Protector', 3, 'Holy', 4, 'Human Paladin', 'Attacks the Raiding ally with the highest printed health instead of the MARKED hero if able (Raiders choose among ties); otherwise the MARKED hero.');
    al(19, 'Scarlet Sorcerer', 2, 'Frost', 3, 'Human Sorcerer', 'When this ally enters play, he deals 2 frost damage to each ready Raiding ally.');
    al(20, 'Scarlet Torturer', 4, 'Melee', 2, 'Human Torturer', 'Stealth <p> When this ally enters play, he deals 2 melee damage to each exhausted Raiding ally.', { stealth: true });
    // Dungeon-Fähigkeiten
    const ab = (num, name, text, x = {}) => Ab(smId(num), name, 0, null, null, text, { ...R, num, typeLine: 'Dungeon Ability', ...x });
    ab(21, 'Balance of Power', 'Each Raider discards a random card. If the discarded cards cost 10 or more in total, flip a Dungeon card.');
    ab(22, 'Blood in the Water', 'Attach to the Dungeon ally with the highest printed health. <p> Ongoing: When attached ally is destroyed, flip a Dungeon card.', { ongoing: true, attach: true });
    ab(23, 'Coordinated Attack', 'This turn, Mograine and Dungeon allies attack only the Raiding ally with the highest printed health if able (Raiders choose among ties); otherwise the MARKED hero.');
    ab(24, 'Deadly Sin', 'The Raiders choose: each Raider discards a random card, or each Raider chooses and destroys an ally he controls.');
    ab(25, 'Lament', 'Each Raider discards a random card. If it is an ability, ally or equipment, he chooses and destroys a card of that type he controls.');
    ab(26, 'The Light\'s Watch', 'Mograine heals 5 damage from himself and from each Dungeon ally.');
    ab(27, 'Mark of the Crusade', 'Attach to the Dungeon ally with the highest printed health. <p> Ongoing: Damage attached ally would deal is doubled.', { ongoing: true, attach: true });
    ab(28, 'Mograine\'s Justice', 'Level 1: Destroy each Raiding ally with the highest printed health among Raiding allies. <p> Level 2: Each Raider chooses and destroys a resource he controls. <p> Level 3: Each Raider discards two cards. <p> Level 4: Two random bosses from the Dungeon graveyard enter play.');
    ab(29, 'On Holy Ground', 'Mograine deals 15 unpreventable holy damage, divided as the Raiders choose among any number of Raiding heroes.');
    ab(30, 'Onslaught', 'Dungeon allies have Ferocity this turn. <p> Damage Mograine would deal while attacking this turn is doubled.');
    ab(31, 'Pray for Death', 'This turn, when a Dungeon ally deals damage while attacking, it also heals that much damage from Mograine.');
    ab(32, 'Punish the Wicked', 'The Dungeon and each Raider reveal the top card of their decks. Mograine deals 5 unpreventable holy damage to the hero of each Raider whose card shares a card type with the Dungeon\'s. The revealed cards go to the bottom of their decks.');
    ab(33, 'Reinforcements', 'Put ten 1 [Melee] / 1 [Health] Scarlet Trainee ally tokens into play with Ferocity. <p> Ongoing: Raiding cards have "(1), [Activate] >>> Destroy target Scarlet Trainee." <p> When a Scarlet Trainee is destroyed, if none remain, destroy this ability.', { ongoing: true });
    ab(34, 'Scarlet Blades', 'This turn, when Mograine deals combat damage to a Raiding hero, he also deals that much melee damage to each ally in that hero\'s party.');
    ab(35, 'Scarlet Crusader\'s Strike', 'Mograine deals 2 unpreventable holy damage to the MARKED hero for each different name among Dungeon allies.');
    ab(36, 'Scarlet Redemption', 'Put a random card from the Dungeon graveyard on top of the Dungeon deck.');
    ab(37, 'Scarlet Vigor', 'Mograine has +3 ATK this turn. <p> When Mograine attacks for the first time this turn, ready him; his next attack this turn goes to another random Raiding hero.');
    ab(38, 'Spread the Word', 'Attach to target Raiding hero. <p> Ongoing: When Mograine deals damage to attached hero, he also deals that much melee damage to each other Raiding hero.', { ongoing: true, attach: true });
    // Ausrüstung
    Ar(smId(39), 'Chain of the Scarlet Crusade', 0, 5, 'Mail', 'Chest', '', 'This armor exhausts to prevent the first damage Mograine would be dealt each turn. <p> Scarlet allies have Untargetable while this armor is ready.', { ...R, num: 39, allowedClasses: null, armorSet: true, typeLine: 'Equipment—Armor Set—Mail' });
    W(smId(40), 'Mograine\'s Might', 0, 0, 0, 'Mace', '2H', '', 'Mograine strikes with this weapon the first time he attacks each turn. <p> This weapon has ATK equal to double Mograine\'s level.', { ...R, num: 40, atkType: 'Melee', allowedClasses: null, typeLine: 'Equipment—2H Weapon—Mace' });
    // Token
    CARDS[SM.TRAINEE] = { id: SM.TRAINEE, name: 'Scarlet Trainee', type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: 'Human', allyTypes: ['Human'], text: 'Ferocity', isToken: true, raidOnly: true, ferocity: true, set: SM.SET };
    // Nicht aufzählbar (wie die Raid-Karten: nicht im Deck-Builder, in Boostern, in den Kartentests #89/#90)
    for (const id of [...Array.from({ length: 40 }, (_, i) => smId(i + 1)), SM.TRAINEE]) { const v = CARDS[id]; if (!v) continue; delete CARDS[id]; Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true }); }
})();
// Dungeon-Deck: 60 Karten (Kartenliste der Box)
const SM_COUNTS = { 14: 4, 15: 2, 16: 3, 17: 4, 18: 6, 19: 3, 20: 6, 22: 2, 26: 2, 35: 2 };
const SM_DECK = [];
for (let n = 5; n <= 40; n++) for (let i = 0; i < (SM_COUNTS[n] || 1); i++) SM_DECK.push(smId(n));

// ---------------------------------------------------------------- Dungeon-Eintrag
RAIDS.sm = {
    ...RAIDS.deadmines,
    id: 'sm', name: 'Scarlet Monastery', bossName: 'Scarlet Commander Mograine', order: 4, bg: 'Crusade Engineer Spitzpatrick Judge.webp',
    intro: 'Dungeon: Es gibt keinen Boss-Spieler – das Scharlachrote Kloster spielt sich selbst. Jeden Dungeon-Zug wird ein Held zufällig MARKIERT, der Dungeon deckt Karten auf und führt sie aus, dann greifen Mograine und seine Allies den markierten Helden an. Boss-Allies schützen Mograine vor Angriffen.',
    bossHero: st => smId(Math.min(4, st || 1)),
    get mainDeck() { return SM_DECK; },
};

// ---------------------------------------------------------------- Werkzeuge
const smHolyUnprev = (s, tgt, amt) => { if (amt > 0) dealDamage(s, { src: dgHero(s).uid, tgt, amt, dt: 'Holy', ability: true, unprev: true }); };
// Eine Karte oben vom Dungeon-Deck aufdecken und spielen ("flip a Dungeon card")
function smFlipOne(s, src) {
    const p = dgP(s); dgRefill(s); if (!p.deck.length) return;
    L(s, tr`${src}: Der Dungeon deckt eine weitere Karte auf.`, '', p.id);
    dgPlayFlipped(s, makeCardInst(p.deck.pop(), false, p.id), []);
}
EK.smFlip = (s, a) => { if (isDungeon(s) && !s.gameOver) smFlipOne(s, a.src || ''); };
// Raider-Allies mit der höchsten gedruckten Gesundheit (aus einer Liste)
function smTopHp(s, list) {
    const al = list.filter(d => isAllyLike(d) && dgRaiders(s).includes(ctrlOf(s, d))); if (!al.length) return [];
    const top = Math.max(...al.map(smPrintedHp)); return al.filter(d => smPrintedHp(d) === top);
}
// Zufällige Karte von der Hand abwerfen; Ergebnis: Kartennummer oder null
function smDiscardRandom(s, pid) {
    const p = getPlayer(s, pid); if (!p.hand.length || auraAny(s, 'noDiscard', pid)) return null;
    const c = p.hand[Math.floor(Math.random() * p.hand.length)]; EK.discardDo(s, {}, c.uid); return p.hand.includes(c) ? null : c.id;
}

// ---------------------------------------------------------------- Angriffsziele (Hooks in dungeon.js: DG_TARGET, DG_PRE_ATTACK, c.dgAgain)
// smNext: "Mograines nächster Angriff in diesem Zug" (Houndmaster Loksey, Scarlet Vigor) – das Zufallsziel wird vor dem Angriff festgelegt
// smTie: Wahl der Raider bei Gleichstand (Scarlet Protector, Coordinated Attack) – vor dem Angriff gefragt
const smTopRule = (s, c) => c.id === smId(18) || (pes(s, dgPid(s), 'smCoord').length > 0 && (c === dgHero(s) || isAllyLike(c)));
function smNextAttacker(s) {
    const p = dgP(s);
    for (const c of [p.hero, ...p.allies]) {
        const again = c.dgAgain && c.dgAgain.turn === s.turn ? c.dgAgain.n : 0, done = c.attackCount && c.attackCount.turn === s.turn ? c.attackCount.n : (c.attackedTurn === s.turn ? 1 : 0);
        if (done <= again && canAttackNow(s, c, p)) return c;
    }
    return null;
}
DG_TARGET.push((s, c, list) => {
    if (!isSM(s)) return null;
    const nx = s.raid.smNext;
    if (c === dgHero(s) && nx && nx.turn === s.turn && nx.pid) { const h = getPlayer(s, nx.pid).hero; if (list.includes(h)) return h; }
    if (smTopRule(s, c)) {
        const t = smTopHp(s, list); if (!t.length) return null;
        const tie = s.raid.smTie; if (tie && tie.att === c.uid && tie.turn === s.turn) { const d = t.find(x => x.uid === tie.def); if (d) return d; }
        return t[0];
    }
    return null;
});
DG_PRE_ATTACK.push(s => { if (isSM(s)) q(s, { op: 'call', k: 'E:smPre', a: {} }); });
onEvt('combatEnd', (s, d) => { if (isSM(s) && s.activePlayer === dgPid(s) && d.apid === dgPid(s)) q(s, { op: 'call', k: 'E:smPre', a: {} }); });
EK.smPre = (s) => {
    if (!isSM(s) || s.activePlayer !== dgPid(s) || s.gameOver) return;
    const c = smNextAttacker(s); if (!c) return;
    const nx = s.raid.smNext;
    if (c === dgHero(s) && nx && nx.turn === s.turn && !nx.pid) {
        const m = s.raid.marked, cands = dgRaiders(s).filter(i => nx.kind === 'nonMarked' ? i !== m : getPlayer(s, i).hero.uid !== nx.not);
        if (cands.length) { nx.pid = cands[Math.floor(Math.random() * cands.length)]; L(s, tr`🎲 Mograines nächster Angriff: ${getPlayer(s, nx.pid).hero.name}`, '', dgPid(s)); }
        return;
    }
    if (!smTopRule(s, c)) return;
    const t = smTopHp(s, attackTargets(s, c)); if (t.length < 2) return;
    const tie = s.raid.smTie; if (tie && tie.att === c.uid && tie.turn === s.turn && t.some(x => x.uid === tie.def)) return;
    const who = raidChooser(s); if (!who) return;
    ask(s, { pid: who, prompt: tr`${c.name} greift den Raider-Ally mit der höchsten Gesundheit an – welchen?`, src: c.name, opts: t.map(x => ({ label: targetLabel(s, x.uid, who), v: x.uid, ai: -cardValue(s, x) })), k: 'E:smTieSet', a: { att: c.uid } });
};
EK.smTieSet = (s, a, v) => { s.raid.smTie = { att: a.att, turn: s.turn, def: v }; };
// Mograine bereit machen und einen weiteren Angriff in diesem Zug erlauben (c.dgAgain in dungeon.js)
function smReattack(s, h) { readyCard(s, h); const n = h.dgAgain && h.dgAgain.turn === s.turn ? h.dgAgain.n : 0; h.dgAgain = { turn: s.turn, n: n + 1 }; }
// Mograines nächster Angriff verbraucht smNext
onEvt('attacks', (s, d) => { if (isSM(s) && s.raid.smNext && s.raid.smNext.pid && d.att === dgHero(s).uid) s.raid.smNext = null; });

// ---------------------------------------------------------------- Dauerhafte Regeln der Karten
// Mograine Level 3: "Dungeon allies have Assault 5." – Scarlet Champion: "Assault 4 while the Dungeon controls a [Holy] ally."
ASSAULT_EXTRA.push((s, c) => {
    if (!isSM(s) || !dgMine(s, c) || !isAllyLike(c)) return 0;
    let n = dgLevel(s) === 3 ? 5 : 0;
    if (c.id === smId(15) && dgAllies(s).some(a => (a.atkType || (CARDS[a.id] || {}).atkType) === 'Holy')) n += 4;
    return n;
});
// Mograine Level 4: "Dungeon allies have +5 / +5." – Joseph the Insane: "+4 ATK while damaged"
STAT_MODS.push((s, c, kind) => {
    if ((kind !== 'atk' && kind !== 'hp') || !c || !isSM(s)) return 0;
    let n = 0;
    if (dgLevel(s) === 4 && isAllyLike(c) && dgMine(s, c)) n += 5;
    if (kind === 'atk' && c.id === smId(13) && (c.damage || 0) > 0 && active(s, c)) n += 4;
    return n;
});
// Chain of the Scarlet Crusade: "Scarlet allies have Untargetable while this armor is ready."
KW_GAIN.push((s, c, k) => k === 'untargetable' && isSM(s) && !!c && isAllyLike(c) && /\bScarlet\b/.test(c.name || '')
    && allPl(s).some(p => p.hero.armors.some(a => a.id === smId(39) && !a.exhausted && active(s, a))));
// Mograine: Onslaught – "If Mograine would deal damage while attacking this turn, he deals double that much instead" (CR 716.1e)
const smHeroFx = { aura: { dmgDbl: (s, me, sp, from) => isSM(s) && from && from.uid === me.uid && !!s.battle && s.battle.att === me.uid && pes(s, sp, 'smOnslaught').length > 0 ? 1 : 0 } };
for (let n = 1; n <= 4; n++) FX[smId(n)] = smHeroFx;
// Mograine Level 2: "When a Dungeon ability enters play, Mograine has an additional Assault 5 this turn." (CR Glossar "Ongoing":
// nur Ongoing-Fähigkeiten betreten das Spiel – nicht-ongoing gehen beim Auflösen auf den Friedhof)
onEvt('entersPlay', (s, d) => {
    if (!isSM(s) || d.pid !== dgPid(s) || dgLevel(s) !== 2) return;
    const c = findCharacter(s, d.uid); if (!c || c.type !== 'Ability' || !(CARDS[c.id] || {}).dungeonCard) return;
    pushTrig(s, dgPid(s), dgHero(s).id, [{ op: 'call', k: 'E:smAssault5', a: {} }], dgHero(s).uid);
});
EK.smAssault5 = (s) => { const h = dgHero(s); addTM(h, { k: 'assault', v: 5, turn: s.turn }); L(s, tr`${h.name}: zusätzlich Assault 5 in diesem Zug.`, '', dgPid(s)); };
// Mograine Level 4: "Whenever the third Dungeon ally enters play during a turn …" (gezählt werden alle Dungeon-Allies des Zuges)
onEvt('allyEnters', (s, d) => {
    if (!isSM(s) || d.pid !== dgPid(s)) return;
    const k = s.raid.smAllies && s.raid.smAllies.turn === s.turn ? s.raid.smAllies : (s.raid.smAllies = { turn: s.turn, n: 0 });
    k.n++;
    if (k.n === 3 && dgLevel(s) === 4) pushTrig(s, dgPid(s), dgHero(s).id, [{ op: 'call', k: 'E:smThird', a: {} }], dgHero(s).uid);
});
EK.smThird = (s) => dgRaiders(s).forEach(i => smHolyUnprev(s, getPlayer(s, i).hero.uid, 10));

// ---------------------------------------------------------------- Allies
// Arcanist Doan: Detonation
FX[smId(5)] = { on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(5), k: 'det', a: { uid: c.uid } }); } },
    k: { det: (s, a) => { const m = dgMarkedP(s); if (!m) return;
            dgDmg(s, a.uid, m.hero.uid, m.resources.length, 'Fire');
            q(s, { op: 'call', k: `${smId(5)}:res`, a: { pid: m.id } }); },
         res: (s, a) => { const p = getPlayer(s, a.pid); if (!p || !p.resources.length || !livePids(s).includes(a.pid)) return;
            mustPick(s, a.pid, tr('Detonation: Eigene Ressource zerstören'), 'Arcanist Doan', p.resources.map(r => r.card.uid), `${smId(5)}:do`, a, u => { const l = locate(s, u); return l && l.res && l.res.exhausted ? 1 : 0; }); },
         do: (s, a, u) => { if (u) destroyResource(s, u); } } };
// Bloodmage Thalnos: Flame Shock; doppelter Heiligschaden
FX[smId(6)] = { on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(6), k: 'shock', a: { uid: c.uid } }); } },
    aura: { dmgDbl: (s, me, sp, from, t, o) => t && t.uid === me.uid && dtHas(o, 'Holy') ? 1 : 0 },
    k: { shock: (s, a) => { const m = dgMarkedP(s); if (!m) return; const n = Math.max(0, ...partyOf(m).map(c => (CARDS[c.id] || c).cost || 0)); dgDmg(s, a.uid, m.hero.uid, n, 'Fire'); } } };
// Herod: Whirlwind
FX[smId(7)] = { on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(7), k: 'ww', a: { uid: c.uid } }); } },
    k: { ww: (s, a) => dgRaiders(s).forEach(i => dgDmg(s, a.uid, getPlayer(s, i).hero.uid, 3, 'Melee')) } };
// High Inquisitor Fairbanks: Holy Word (nur als erste geflippte Dungeon-Karte des Zuges)
FX[smId(8)] = { enter: (s, c, pid) => { if (s.raid.firstFlip === c.uid && s.raid.flipTurn === s.turn) q(s, { op: 'call', k: `${smId(8)}:word`, a: { uid: c.uid } }); },
    k: { word: (s, a) => { const m = dgMarkedP(s), c = findCharacter(s, a.uid); if (m && c) dealDamage(s, { src: c.uid, tgt: m.hero.uid, amt: 6, dt: 'Holy', ability: true, unprev: true }); q(s, { op: 'call', k: `${smId(8)}:back`, a }); },
         back: (s, a) => { const c = findCharacter(s, a.uid), l = c && locate(s, c.uid); if (!l || l.zone !== 'party') return; const owner = getPlayer(s, c.owner || l.pid);
            leavePlay(s, c, 'deckTop', { destroyed: false }); owner.deck = shuffleDeck(owner.deck); L(s, tr('Holy Word: Fairbanks wird zurück ins Dungeon-Deck gemischt.'), '', owner.id); } } };
// High Inquisitor Whitemane: Heal, Holy Smite
FX[smId(9)] = { enter: (s, c, pid) => q(s, { op: 'call', k: `${smId(9)}:heal`, a: { uid: c.uid } }),
    on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(9), k: 'smite', a: { uid: c.uid } }); } },
    k: { heal: (s, a) => heal(s, a.uid, dgHero(s).uid, 10),
         smite: (s, a) => { const m = dgMarkedP(s), c = findCharacter(s, a.uid); if (!m || !c) return;
            const n = [m.hero, ...m.allies, ...m.hero.weapons, ...m.hero.armors, ...m.ongoing.filter(o => ctrlOf(s, o) === m.id)].filter(x => isExhausted(s, x)).length + m.resources.filter(r => r.exhausted).length;
            if (n > 0) dealDamage(s, { src: c.uid, tgt: m.hero.uid, amt: n, dt: 'Holy', ability: true, unprev: true }); } } };
// Houndmaster Loksey: Bloodlust
FX[smId(10)] = { on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(10), k: 'lust', a: {} }); } },
    k: { lust: (s) => { const h = dgHero(s); smReattack(s, h); s.raid.smNext = { turn: s.turn, kind: 'nonMarked' }; L(s, tr`Bloodlust: ${h.name} ist wieder bereit.`, '', dgPid(s)); } } };
// Interrogator Vishas: Torture
FX[smId(11)] = { on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(11), k: 'torture', a: { uid: c.uid } }); } },
    k: { torture: (s, a) => { const types = new Set();
        for (const p of smRaiderPls(s)) { if (!p.deck.length) continue; const id = p.deck.pop(); p.graveyard.push(makeCardInst(id, false, p.id)); types.add(smType(id)); L(s, tr`Torture: ${p.hero.name} legt ${CARDS[id].name} auf den Friedhof.`, '', p.id); }
        const c = findCharacter(s, a.uid); if (c && types.size) { addTM(c, { k: 'atk', v: 3 * types.size, turn: s.turn }); L(s, tr`Torture: ${c.name} +${3 * types.size} ATK in diesem Zug.`, '', dgPid(s)); } } } };
// Dark Ranger Velonara, Joseph the Insane: gehen an den Controller des MARKED-Helden
const smToMarked = { enter: (s, c, pid) => q(s, { op: 'call', k: 'E:smAllyToMarked', a: { uid: c.uid } }) };
EK.smAllyToMarked = (s, a) => { const c = findCharacter(s, a.uid), m = dgMarkedP(s); if (c && m && ctrlOf(s, c) !== m.id) changeControl(s, c, m.id); };
FX[smId(12)] = smToMarked; FX[smId(13)] = smToMarked;
// Scarlet Beastmaster: 4 Feuer an den Raider-Ally mit den höchsten Kosten (Gleichstand: die Raider wählen)
FX[smId(14)] = { enter: (s, c, pid) => q(s, { op: 'call', k: `${smId(14)}:go`, a: { uid: c.uid } }),
    k: { go: (s, a) => { const al = dgRaiders(s).flatMap(i => getPlayer(s, i).allies); if (!al.length) return;
            const cost = x => (CARDS[x.id] || x).cost || 0, top = Math.max(...al.map(cost)), t = al.filter(x => cost(x) === top);
            if (t.length === 1) { dgDmg(s, a.uid, t[0].uid, 4, 'Fire'); return; }
            const who = raidChooser(s); ask(s, { pid: who, prompt: tr('Scarlet Beastmaster: Welcher Raider-Ally erhält 4 Feuerschaden?'), src: 'Scarlet Beastmaster', opts: t.map(x => ({ label: targetLabel(s, x.uid, who), v: x.uid, ai: -cardValue(s, x) })), k: `${smId(14)}:hit`, a }); },
         hit: (s, a, v) => { if (v) dgDmg(s, a.uid, v, 4, 'Fire'); } } };
FX[smId(15)] = {}; FX[smId(16)] = {};
// Scarlet Monk: 3 Nahkampf an einen zufälligen Raider-Helden
FX[smId(17)] = { on: { attacks: (s, c, d) => { if (d.att === c.uid) trig(s, { id: smId(17), k: 'hit', a: { uid: c.uid } }); } },
    k: { hit: (s, a) => { const r = dgRaiders(s); if (!r.length) return; dgDmg(s, a.uid, getPlayer(s, r[Math.floor(Math.random() * r.length)]).hero.uid, 3, 'Melee'); } } };
FX[smId(18)] = {};
FX[smId(19)] = { enter: (s, c, pid) => dgRaiders(s).flatMap(i => getPlayer(s, i).allies).filter(x => !isExhausted(s, x)).forEach(x => dgDmg(s, c.uid, x.uid, 2, 'Frost')) };
FX[smId(20)] = { enter: (s, c, pid) => dgRaiders(s).flatMap(i => getPlayer(s, i).allies).filter(x => isExhausted(s, x)).forEach(x => dgDmg(s, c.uid, x.uid, 2, 'Melee')) };

// ---------------------------------------------------------------- Fähigkeiten
// Balance of Power
FX[smId(21)] = { resolve: (s, it) => { let sum = 0;
    for (const p of smRaiderPls(s)) { const id = smDiscardRandom(s, p.id); if (id) sum += (CARDS[id] || {}).cost || 0; }
    L(s, tr`Balance of Power: Kosten der abgeworfenen Karten ${sum}.`, '', it.pl);
    if (sum >= 10) q(s, { op: 'call', k: 'E:smFlip', a: { src: 'Balance of Power' } }); } };
// Blood in the Water: beim Verlassen mit dem Wirt merken, beim Zerstören des Wirts eine Karte flippen
FX[smId(22)] = { resolve: (s, it) => { const t = dgTopAlly(s); if (t) { it.attachTo = t.uid; L(s, tr`Blood in the Water → ${t.name}`, '', it.pl); } },
    leave: (s, snap, dest, info) => { if (info && info.cause === 'hostLeft' && snap.attachedTo) (s.raid.smBlood || (s.raid.smBlood = [])).push({ host: snap.attachedTo, ctrl: snap.wasCtrl, uid: snap.uid }); } };
onEvt('died', (s, d) => {
    if (!isSM(s) || !s.raid.smBlood || !s.raid.smBlood.length) return;
    const hit = s.raid.smBlood.filter(b => b.host === d.snap.uid); s.raid.smBlood = s.raid.smBlood.filter(b => b.host !== d.snap.uid);
    hit.forEach(b => pushTrig(s, b.ctrl, smId(22), [{ op: 'call', k: 'E:smFlip', a: { src: 'Blood in the Water' } }], b.uid));
});
onEvt('left', (s, d) => { if (isSM(s) && s.raid.smBlood) s.raid.smBlood = s.raid.smBlood.filter(b => b.host !== d.snap.uid || d.snap.dest === 'graveyard'); });
// Coordinated Attack
FX[smId(23)] = { resolve: (s, it) => { addPE(s, dgPid(s), { k: 'smCoord' }); L(s, tr('Coordinated Attack: In diesem Zug greifen Mograine und die Dungeon-Allies den Raider-Ally mit der höchsten Gesundheit an.'), '', it.pl); } };
// Deadly Sin: die Raider wählen
FX[smId(24)] = { resolve: (s, it) => { const who = raidChooser(s); if (!who) return;
        const nh = smRaiderPls(s).reduce((n, p) => n + (p.hand.length ? 1 : 0), 0), na = smRaiderPls(s).reduce((n, p) => n + (p.allies.length ? 1 : 0), 0);
        ask(s, { pid: who, prompt: tr('Deadly Sin: Was trifft die Raider?'), src: 'Deadly Sin', opts: [{ label: tr('Jeder Raider wirft eine zufällige Karte ab'), v: 0, ai: 3 - nh }, { label: tr('Jeder Raider zerstört einen eigenen Ally'), v: 1, ai: 3 - na * 1.2 }], k: `${smId(24)}:go`, a: {} }); },
    k: { go: (s, a, v) => { for (const p of smRaiderPls(s)) { if (!v) smDiscardRandom(s, p.id); else if (p.allies.length) mustPick(s, p.id, tr('Deadly Sin: Eigenen Ally zerstören'), 'Deadly Sin', p.allies.map(c => c.uid), 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); } } } };
// Lament
FX[smId(25)] = { resolve: (s, it) => { for (const p of smRaiderPls(s)) { const id = smDiscardRandom(s, p.id); const t = id && smType(id);
        if (!t || !['Ability', 'Ally', 'Equipment'].includes(t)) continue;
        const cands = (t === 'Ally' ? p.allies : t === 'Equipment' ? [...p.hero.weapons, ...p.hero.armors] : p.ongoing.filter(o => ctrlOf(s, o) === p.id)).map(c => c.uid);
        if (cands.length) mustPick(s, p.id, tr`Lament: Eigene Karte vom Typ ${t} zerstören`, 'Lament', cands, 'E:optDestroy', {}, u => -cardValue(s, findCharacter(s, u))); } } };
// The Light's Watch
FX[smId(26)] = { resolve: (s, it) => { const h = dgHero(s); [h, ...dgAllies(s)].forEach(c => heal(s, h.uid, c.uid, 5)); } };
// Mark of the Crusade: "If attached ally would deal damage, it deals double that much instead." (CR 716.1e)
FX[smId(27)] = { resolve: (s, it) => { const t = dgTopAlly(s); if (t) { it.attachTo = t.uid; L(s, tr`Mark of the Crusade → ${t.name}`, '', it.pl); } },
    aura: { dmgDbl: (s, me, sp, from) => from && me.attachedTo === from.uid ? 1 : 0 } };
// Mograine's Justice: alle Abschnitte bis zum aktuellen Level, der Reihe nach
FX[smId(28)] = { resolve: (s, it) => { const lv = dgLevel(s);
        const al = dgRaiders(s).flatMap(i => getPlayer(s, i).allies);
        if (al.length) { const top = Math.max(...al.map(smPrintedHp)); al.filter(c => smPrintedHp(c) === top).forEach(c => destroy(s, c)); }
        if (lv >= 2) q(s, { op: 'call', k: `${smId(28)}:res`, a: {} });
        if (lv >= 3) q(s, { op: 'call', k: `${smId(28)}:disc`, a: {} });
        if (lv >= 4) q(s, { op: 'call', k: `${smId(28)}:boss`, a: {} }); },
    k: { res: (s) => smRaiderPls(s).forEach(p => { if (p.resources.length) mustPick(s, p.id, tr("Mograine's Justice: Eigene Ressource zerstören"), "Mograine's Justice", p.resources.map(r => r.card.uid), `${smId(28)}:resDo`, {}, u => { const l = locate(s, u); return l && l.res && l.res.exhausted ? 1 : 0; }); }),
         resDo: (s, a, u) => { if (u) destroyResource(s, u); },
         disc: (s) => smRaiderPls(s).forEach(p => q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: 2, src: "Mograine's Justice" } })),
         boss: (s) => { const p = dgP(s); for (let i = 0; i < 2; i++) { const b = p.graveyard.filter(c => (CARDS[c.id] || {}).dgBoss); if (!b.length) break;
            const c = b[Math.floor(Math.random() * b.length)]; p.graveyard.splice(p.graveyard.indexOf(c), 1); resetInst(c); putIntoPlay(s, c, p.id); } } } };
// On Holy Ground: die Raider verteilen 15 Schaden auf beliebig viele Raider-Helden (Held für Held), dann je ein Schadensereignis
FX[smId(29)] = { resolve: (s, it) => q(s, { op: 'call', k: `${smId(29)}:ask`, a: { left: 15, heroes: dgRaiders(s).map(i => getPlayer(s, i).hero.uid), done: {} } }),
    k: { ask: (s, a) => { const hs = a.heroes.filter(u => findCharacter(s, u) && !(u in a.done));
            if (!hs.length || a.left <= 0) { Object.entries(a.done).forEach(([u, n]) => smHolyUnprev(s, u, n)); return; }
            if (hs.length === 1) { a.done[hs[0]] = a.left; q(s, { op: 'call', k: `${smId(29)}:ask`, a: { ...a, left: 0 } }); return; }
            const who = raidChooser(s), h = findCharacter(s, hs[0]);
            // KI: nach verbleibender Gesundheit aufteilen
            const room = u => { const c = findCharacter(s, u); return Math.max(1, hpOf(s, c) - (c.damage || 0)); }, share = Math.round(a.left * room(hs[0]) / hs.reduce((n, u) => n + room(u), 0));
            const opts = []; for (let v = 0; v <= a.left; v++) opts.push({ label: String(v), v, ai: -Math.abs(v - share) });
            ask(s, { pid: who, prompt: tr`On Holy Ground: Wie viel der ${a.left} Heiligschaden erhält ${h.name}?`, src: 'On Holy Ground', opts, k: `${smId(29)}:set`, a: { ...a, cur: hs[0] } }); },
         set: (s, a, v) => q(s, { op: 'call', k: `${smId(29)}:ask`, a: { ...a, left: a.left - v, done: { ...a.done, [a.cur]: v } } }) } };
// Onslaught
FX[smId(30)] = { resolve: (s, it) => { dgAllyBuff(s, 0, 'ferocity', 'Onslaught'); addPE(s, dgPid(s), { k: 'smOnslaught' }); } };
// Pray for Death
FX[smId(31)] = { resolve: (s, it) => { addPE(s, dgPid(s), { k: 'smPray' }); L(s, tr('Pray for Death: Schaden der angreifenden Dungeon-Allies heilt Mograine in diesem Zug.'), '', it.pl); } };
// Punish the Wicked
FX[smId(32)] = { resolve: (s, it) => { const p = dgP(s); dgRefill(s); if (!p.deck.length) return;
        const did = p.deck.pop(); L(s, tr`Punish the Wicked: Der Dungeon deckt ${CARDS[did].name} auf.`, '', p.id); fxReveal(s, p.id, did, 'Punish the Wicked');
        p.deck.unshift(did); EK.smPunish(s, { pids: smRaiderPls(s).map(r => r.id), i: 0, did }); } };
// Raider decken ihre oberste Karte auf (Warp / "revealed from your deck" je Raider über deckRevealed), Vergleich mit der Karte des Dungeons (auch nach Warp)
EK.smPunish = (s, b) => { const a = { pids: b.pids, i: b.i, did: b.did };
    if (b.ids) { const r = getPlayer(s, a.pids[a.i]); if (smType(b.id) === smType(a.did)) smHolyUnprev(s, r.hero.uid, 5); r.deck.unshift(...b.ids); a.i++; }
    for (; a.i < a.pids.length; a.i++) { const r = getPlayer(s, a.pids[a.i]); if (!r || !r.deck.length) continue; const id = r.deck.pop(); L(s, tr`Punish the Wicked: ${r.hero.name} deckt ${CARDS[id].name} auf.`, '', r.id); fxReveal(s, r.id, id, 'Punish the Wicked');
        if (deckRevealed(s, r.id, [id], 'Punish the Wicked', { k: 'E:smPunish', a: { ...a, id } })) return;
        if (smType(id) === smType(a.did)) smHolyUnprev(s, r.hero.uid, 5); r.deck.unshift(id); } };
// Reinforcements: zehn Scarlet Trainees; Raider-Karten erhalten "(1), [Activate] >>> Destroy target Scarlet Trainee."
FX[smId(33)] = { resolve: (s, it) => { for (let i = 0; i < 10; i++) makeToken(s, SM.TRAINEE, it.pl); } };
FX_GRANT.smTrainee = { label: tr('Scarlet Trainee zerstören (Reinforcements)'), act: true, cost: 1,
    slots: (s, pid) => [{ label: tr('Scarlet Trainee'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }).filter(u => (findCharacter(s, u) || {}).id === SM.TRAINEE), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } };
const smReinf = s => isSM(s) && allPl(s).some(p => p.ongoing.some(o => o.id === smId(33) && active(s, o)));
CARD_GRANTS.push((s, c, pid) => smReinf(s) && dgRaiders(s).includes(pid) ? ['smTrainee'] : null);
RES_GRANTS.push((s, c, l) => smReinf(s) && l && dgRaiders(s).includes(l.pid) ? ['smTrainee'] : null);
onEvt('died', (s, d) => {
    if (!isSM(s) || d.snap.id !== SM.TRAINEE || allPl(s).some(p => p.allies.some(a => a.id === SM.TRAINEE))) return;
    for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === smId(33)) pushTrig(s, ctrlOf(s, o), smId(33), [{ op: 'call', k: 'E:smReinfEnd', a: { uid: o.uid } }], o.uid);
});
EK.smReinfEnd = (s, a) => { const o = findCharacter(s, a.uid); if (o && !allPl(s).some(p => p.allies.some(x => x.id === SM.TRAINEE))) destroy(s, o); };
// Scarlet Blades
FX[smId(34)] = { resolve: (s, it) => addPE(s, dgPid(s), { k: 'smBlades' }) };
// Scarlet Crusader's Strike
FX[smId(35)] = { resolve: (s, it) => { const m = dgMarkedP(s); if (m) smHolyUnprev(s, m.hero.uid, 2 * new Set(dgAllies(s).map(c => c.name)).size); } };
// Scarlet Redemption
FX[smId(36)] = { resolve: (s, it) => { const p = dgP(s); if (!p.graveyard.length) return; const c = p.graveyard[Math.floor(Math.random() * p.graveyard.length)];
    p.graveyard.splice(p.graveyard.indexOf(c), 1); p.deck.push(deckId(c)); L(s, tr`Scarlet Redemption: ${c.name} kommt oben auf das Dungeon-Deck.`, '', p.id); } };
// Scarlet Vigor
FX[smId(37)] = { resolve: (s, it) => { const h = dgHero(s); addTM(h, { k: 'atk', v: 3, turn: s.turn }); addPE(s, dgPid(s), { k: 'smVigor' }); } };
onEvt('attacks', (s, d) => {
    if (!isSM(s) || d.att !== dgHero(s).uid || !d.first) return;
    for (const m of pes(s, dgPid(s), 'smVigor')) pushTrig(s, dgPid(s), smId(37), [{ op: 'call', k: 'E:smVigor', a: { not: d.def } }]);
});
EK.smVigor = (s, a) => { const h = dgHero(s); smReattack(s, h); s.raid.smNext = { turn: s.turn, kind: 'other', not: a.not }; L(s, tr`Scarlet Vigor: ${h.name} ist wieder bereit.`, '', dgPid(s)); };
// Spread the Word: "Attach to target Raiding hero" – das Regelheft sagt nicht, wer für den Dungeon wählt: zufällig unter den möglichen Zielen
FX[smId(38)] = { resolve: (s, it) => { const c = dgRaiders(s).map(i => getPlayer(s, i).hero).filter(h => !untargetableBy(s, h, dgPid(s)));
    if (!c.length) return; const t = c[Math.floor(Math.random() * c.length)]; it.attachTo = t.uid; L(s, tr`Spread the Word → ${t.name}`, '', it.pl); } };
// Damage-Auslöser: Pray for Death, Scarlet Blades, Spread the Word
onEvt('damaged', (s, d) => {
    if (!isSM(s) || !d.amt) return;
    const dp = dgPid(s), h = dgHero(s), src = d.src && findCharacter(s, d.src), t = findCharacter(s, d.tgt);
    if (!src || !t) return;
    if (isAllyLike(src) && ctrlOf(s, src) === dp && s.battle && s.battle.att === src.uid)
        for (const m of pes(s, dp, 'smPray')) pushTrig(s, dp, smId(31), [{ op: 'call', k: 'E:smPray', a: { amt: d.amt, ally: src.uid } }]);
    if (src.uid !== h.uid || t.type !== 'Hero' || !dgRaiders(s).includes(ctrlOf(s, t))) return;
    if (d.combat) for (const m of pes(s, dp, 'smBlades')) pushTrig(s, dp, smId(34), [{ op: 'call', k: 'E:smBlades', a: { amt: d.amt, hero: t.uid } }]);
    for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === smId(38) && o.attachedTo === t.uid && active(s, o)) pushTrig(s, ctrlOf(s, o), smId(38), [{ op: 'call', k: 'E:smSpread', a: { amt: d.amt, hero: t.uid } }], o.uid);
});
EK.smPray = (s, a) => { const h = dgHero(s); heal(s, findCharacter(s, a.ally) ? a.ally : h.uid, h.uid, a.amt); };
EK.smBlades = (s, a) => { const t = findCharacter(s, a.hero); if (!t) return; const p = getPlayer(s, ctrlOf(s, t)); p.allies.slice().forEach(c => dgDmg(s, dgHero(s).uid, c.uid, a.amt, 'Melee')); };
EK.smSpread = (s, a) => dgRaiders(s).map(i => getPlayer(s, i).hero).filter(x => x.uid !== a.hero).forEach(x => dgDmg(s, dgHero(s).uid, x.uid, a.amt, 'Melee'));

// ---------------------------------------------------------------- Ausrüstung
// Chain of the Scarlet Crusade: Rüstung 5 DEF (die Dungeon-KI erschöpft sie beim ersten Schaden)
FX[smId(39)] = {};
// Mograine's Might: ATK = 2 × Level; zuschlagen nur beim ersten Angriff je Zug (STRIKE_BLOCK in dungeon.js)
FX[smId(40)] = { aura: { watk: (s, me, sp, w) => w.uid === me.uid && isDungeon(s) ? 2 * dgLevel(s) : 0 } };
