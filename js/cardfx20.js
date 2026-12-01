// ============================================================================
// VERHALTEN – Elements (Set elements, Karten-IDs 19001–19220)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_elements.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    19501: { id: 19501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Aric Stonejack
    19502: { id: 19502, name: "Fire Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Fire', faction: 'Neutral', race: "Fire Elemental", allyTypes: ["Fire","Elemental"], text: "", isToken: true },   // Blazing Elemental Totem, The Firelord's Gift, Razo'jun
    19503: { id: 19503, name: "Earth Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Earth Elemental", allyTypes: ["Earth","Elemental"], text: "", isToken: true },   // The Stonemother's Gift, Bound Rumbler, Therazane the Stonemother
    19504: { id: 19504, name: "Water Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Frost', faction: 'Neutral', race: "Water Elemental", allyTypes: ["Water","Elemental"], text: "", isToken: true },   // The Tidehunter's Gift, "Zooti" Fizzlefury, Bound Torrent
    19505: { id: 19505, name: "Air Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Air Elemental", allyTypes: ["Air","Elemental"], text: "", isToken: true },   // The Windlord's Gift, Al'Akir the Windlord, Bound Vortex
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[19035] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Arcane'); } } };   // Moonshard: Your hero deals 4 arcane damage to target ally.
FX[19041] = {};   // Donatello: Protector (This ally may exhaust to become the defender when an opposi
FX[19108] = {};   // Arvos Jadestone: Mend 1 (At the start of your turn, this ally may heal 1 damage from ta
FX[19109] = {};   // Axar: Elusive (This ally can't be attacked.)
FX[19115] = {};   // Erama
FX[19116] = {};   // Gully Rustinax: Protector (This ally may exhaust to become the defender when an opposi
FX[19122] = {};   // Patricia Potter
FX[19128] = {};   // Vincent Brayden: Protector (This ally may exhaust to become the defender when an opposi
FX[19131] = {};   // Burom Bladeseer
FX[19132] = {};   // Caera Sunforge: Protector (This ally may exhaust to become the defender when an opposi
FX[19137] = {};   // Korlix Grimvik: Protector (This ally may exhaust to become the defender when an opposi
FX[19138] = {};   // Kuatha Mornhoof: Protector (This ally may exhaust to become the defender when an opposi
FX[19141] = {};   // Nikka Blastbor
FX[19150] = {};   // Valytha Colton
FX[19193] = {};   // Crusher of Bonds

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
});

// ============================================================================
// VON HAND UMGESETZT – jede Karte nach ihrem Text (docs/wow_ocr_130305.txt, Official Card Reference 2013)
// Gemeinsame Hilfen aus cardfx9.js (fxMix, onEnter …), cardfx12.js (Assault, Master Heroes), cardfx16.js (flip16, stash16, ABERR16, TIM16 …)
// ============================================================================
const TOK20 = { ghoul: 19501, fire: 19502, earth: 19503, water: 19504, air: 19505 };
// Mehrwort-Tags "Fire Elemental" usw. (CR 202.1a): auch "Earth Elemental Lord" ist ein Earth Elemental
const elem20 = (c, kind) => !!c && (hasType(c, kind + ' Elemental') || new RegExp('\b' + kind + ' Elemental\b').test(c.race || ''));
const isElemental20 = c => !!c && (hasType(c, 'Elemental') || /\bElemental\b/.test(c.race || ''));
const isDragonkin20 = c => !!c && isDragonkin16(c);
// "if you control no ready resources"
const noReadyRes20 = (s, pid) => !me(s, pid).resources.some(r => !r.exhausted);
const ownAllies20 = (s, pid, pred = () => true) => alliesOf(me(s, pid)).filter(c => ctrlOf(s, c) === pid && pred(c));
const ownChars20 = (s, pid, pred = () => true) => partyOf(me(s, pid)).filter(c => ctrlOf(s, c) === pid && pred(c));
// [Arcane]-/[Fire]-… Karte: Charakter oder Waffe mit dieser Schadensart
const dtCard20 = (c, dt) => !!c && (c.atkType === dt || (c.type === 'Weapon' && c.dmgType === dt));
// "if a hero or ally you controlled dealt <dt> damage this turn"
onEvt('dmg', (s, d) => { if (!(d.amt > 0)) return; const src = d.src && findCharacter(s, d.src); if (!src || !isChar(src)) return;
    const m = s.w20 = s.w20 && s.w20.turn === s.turn ? s.w20 : { turn: s.turn, dtBy20: {} }; const pid = ctrlOf(s, src); if (!pid) return;
    const r = m.dtBy20[pid] = m.dtBy20[pid] || {}; r[d.dt] = true; if (d.dt2) r[d.dt2] = true; });
const dealtDt20 = (s, pid, dt) => !!(s.w20 && s.w20.turn === s.turn && s.w20.dtBy20[pid] && s.w20.dtBy20[pid][dt]);
const allyDmg20 = (s, a, v, n, dt) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: n, dt }); };
// Fähigkeiten (auch Totems) bzw. andere Karten, die du kontrollierst (ohne Ziel: auch Untargetable)
const abilitiesCtrl20 = (s, pid) => nonHeroCards(s, me(s, pid)).filter(c => ctrlOf(s, c) === pid && (c.type === 'Ability' || c.isTotem));
const ownOther20 = (s, pid, uid) => allPl(s).flatMap(p => nonHeroCards(s, p)).filter(c => ctrlOf(s, c) === pid && c.uid !== uid && (c.type === 'Ability' || isAllyLike(c) || isEquip(c))).map(c => c.uid);
const tok20 = (s, pid, kind, n = 1) => { for (let i = 0; i < n; i++) makeToken(s, TOK20[kind], pid); };

// ---------------------------------------------------------------- Quests
// Aessina's Miracle: "If a hero or ally you controlled dealt arcane ([Arcane]) damage this turn: Pay (2) to complete this quest. <p> Reward: Draw a card."
FX[19202] = { questCond: (s, pid) => dealtDt20(s, pid, 'Arcane') ? null : tr('Ein eigener Held oder Ally muss in diesem Zug Arkanschaden zugefügt haben'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };

// All That Rises: "Pay (2) to complete this quest. <p> Reward: Shuffle all allies from your graveyard into your deck."
FX[19203] = { reward: (s, pid) => { const p = me(s, pid); if (gyLocked(s, pid)) return; const allies = p.graveyard.filter(c => isAllyCard(c)); allies.forEach(c => { const i = p.graveyard.indexOf(c); if (i >= 0) { p.graveyard.splice(i, 1); p.deck.push(deckId(c)); } }); if (allies.length) { shuffleInPlace(p); L(s, tr`${p.hero.name} mischt ${allies.length} Karte(n) aus dem Friedhof ins Deck.`, '', pid); } } };

// A Bird in Hand: "Pay (2) to complete this quest. <p> Reward: Reveal the top card of your deck. If it's an ally, put it into your hand."
FX[19204] = { reward: (s, pid) => { const p = me(s, pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', pid); fxReveal(s, pid, id, CARDS[19204].name, 'reveal', { to: CARDS[id].type === 'Ally' ? 'hand' : 'deck' }); if (CARDS[id].type === 'Ally') { p.deck.pop(); p.hand.push(makeCardInst(id, false, p.deckOwner || pid)); } } };

// Breaking the Bonds: "You pay (1) less to complete this quest for each ally you control. <p> Pay (7) to complete this quest. <p> Reward: Draw a card."
FX[19205] = { questSelfLess: (s, pid) => ownAllies20(s, pid).length, reward: (s, pid) => drawCards(s, me(s, pid), 1) };

// Defending the Rift: "Pay (2) to complete this quest. <p> Reward: Reveal the top card of your deck. If it's an ability, put it into your hand."
FX[19206] = { reward: (s, pid) => { const p = me(s, pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', pid); fxReveal(s, pid, id, CARDS[19206].name, 'reveal', { to: CARDS[id].type === 'Ability' ? 'hand' : 'deck' }); if (CARDS[id].type === 'Ability') { p.deck.pop(); p.hand.push(makeCardInst(id, false, p.deckOwner || pid)); } } };

// Dragon, Unchained: "Pay (2) to complete this quest. <p> Reward: Reveal the top four cards of your deck. Put a revealed Dragonkin into your hand and the rest on the bottom of your deck."
const reveal4_20 = (id, pred, label) => ({ reward: (s, pid) => { const p = me(s, pid), top = topN16(p, 4); if (!top.length) return; L(s, tr`👁 ${p.hero.name} deckt auf: ${top.map(x => CARDS[x].name).join(', ')}`, '', pid); fxReveal(s, pid, top, CARDS[id].name, 'reveal', { skip: pid });
    const opts = top.map((x, i) => ({ x, i })).filter(e => pred(CARDS[e.x])).map(e => ({ label: CARDS[e.x].name, v: e.i, card: e.x, ai: CARDS[e.x].cost || 0 }));
    if (!opts.length) { q(s, { op: 'call', k: 'E:reveal5_16', a: { pid, n: top.length }, v: -1 }); return; }
    ask(s, { pid, prompt: tr`${CARDS[id].name}: Welche Karte (${label}) auf die Hand?`, src: CARDS[id].name, show: top, opts, k: 'E:reveal5_16', a: { pid, n: top.length } }); } });
FX[19207] = reveal4_20(19207, isDragonkin20, tr('Dragonkin'));

// Elemental Energy: "Pay (5) to complete this quest. <p> Reward: Draw a card, or two cards if you control an Elemental."
FX[19208] = { reward: (s, pid) => { const p = me(s, pid); const n = cardsInPlayOf(s, p).some(c => ctrlOf(s, c) === pid && isElemental20(c)) ? 2 : 1; drawCards(s, p, n); } };

// End of the Supply Line: "Pay (3) to complete this quest. <p> Reward: Reveal the top five cards of your deck. Put a revealed [Arcane] card into your hand and the rest on the bottom of your deck."
FX[19209] = reveal5_16(19209, c => dtCard20(c, 'Arcane'), tr('Arkane'));

// Entrenched: "If you control an ally: Pay (3) to complete this quest. <p> Reward: Draw a card."
FX[19210] = { questCond: (s, pid) => ownAllies20(s, pid).length ? null : tr('Du brauchst einen Ally'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };

// Forged of Shadow and Flame: "If you control an equipment: Pay (3) to complete this quest. <p> Reward: Draw a card."
FX[19211] = { questCond: (s, pid) => equipOf16(s, pid).some(e => ctrlOf(s, e) === pid) ? null : tr('Du brauchst eine Ausrüstung'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };

// A Head Full of Wind: "On your turn: Pay (3) to complete this quest. <p> Reward: Put a 2 [Nature] / 1 [Health] Air Elemental ally token into play."
FX[19212] = { questCond: myTurnQ12, reward: (s, pid) => tok20(s, pid, 'air') };

// Lightning in a Bottle: "If you control an ability: Pay (3) to complete this quest. <p> Reward: Draw a card."
FX[19213] = { questCond: (s, pid) => abilitiesCtrl20(s, pid).length ? null : tr('Du brauchst eine Fähigkeit'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };

// Putting the Pieces Together: "On your turn: Pay (3) to complete this quest. <p> Reward: Put a 2 [Melee] / 1 [Health] Earth Elemental ally token into play."
FX[19214] = { questCond: myTurnQ12, reward: (s, pid) => tok20(s, pid, 'earth') };

// Sea Legs: "On your turn: Pay (3) to complete this quest. <p> Reward: Put a 2 [Frost] / 1 [Health] Water Elemental ally token into play."
FX[19215] = { questCond: myTurnQ12, reward: (s, pid) => tok20(s, pid, 'water') };

// Something That Burns: "On your turn: Pay (3) to complete this quest. <p> Reward: Put a 2 [Fire] / 1 [Health] Fire Elemental ally token into play."
FX[19216] = { questCond: myTurnQ12, reward: (s, pid) => tok20(s, pid, 'fire') };

// ---------------------------------------------------------------- Kräfte ([Activate] / Kosten >>>)

// Tidal Elemental: "Elusive (This ally can't be attacked.) <p> (2), [Activate] >>> Exhaust target ally."
FX[19054] = { powers: [actPow('tidal', tr('Ziel-Ally erschöpfen'), { cost: 2, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } })] };

// Leggings of the Vanquished Usurper: "(2), [Activate] >>> Non-[Horde], non-[Alliance] allies you control have Assault 2 this turn."
FX[19183] = { powers: [actPow('leggings', tr('Neutrale Allies erhalten Assault 2'), { cost: 2, resolve: (s, it) => { ownAllies20(s, it.pl, c => neutralAlly16(c)).forEach(c => addTM(c, { k: 'assault', v: 2, turn: s.turn })); } })] };

// Zeni'vun: "(2), Discard a card >>> This ally deals 1 arcane damage to each opposing hero and ally."
FX[19153] = { powers: [{ key: 'zeni', label: tr('Karte abwerfen: 1 Arkanschaden an alle gegnerischen Helden und Allies'), cost: 2, canUse: (s, pid) => me(s, pid).hand.length > 0 || tr('Keine Karte auf der Hand'),
    payExtra: (s, it) => { const p = me(s, it.pl); ask(s, { pid: it.pl, prompt: tr("Zeni'vun: Welche Karte abwerfen?"), src: "Zeni'vun", opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -cardHandValue(s, p, c) })), k: 'E:discardCostDo', a: {} }); },
    resolve: (s, it) => { if (!findCharacter(s, it.src)) return; opposingChars(s, it.pl).forEach(c => dealDamage(s, { src: it.src, tgt: c.uid, amt: 1, dt: 'Arcane' })); } }] };

// God-Grinding Grips: "(4), Exhaust your hero >>> Your hero deals 2 arcane damage to target hero or ally."
FX[19181] = { powers: [{ key: 'grips', label: tr('Held erschöpft: 2 Arkanschaden'), cost: 4, exhaustHero: true, slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Arcane'); } }] };

// Nessera Gildenrose: "(2) >>> Another target ally has Assault 1 this turn."
FX[19121] = { powers: [{ key: 'nessera', label: tr('Anderer Ally erhält Assault 1'), cost: 2,
    slots: (s, pid, card) => [{ label: tr('Anderer Ally'), cands: targetCands(s, pid, { ally: true, filter: c => !card || c.uid !== card.uid }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 1, turn: s.turn }); } }] };

// Hanu Skyhorn: "(3) >>> Target ally has Arcane Resistance this turn."
FX[19134] = { powers: [{ key: 'hanu', label: tr('Ziel-Ally erhält Arkan-Resistenz'), cost: 3, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) tempResist16(t, 'Arcane', s.turn); } }] };

// Soridormi: "(1) >>> Target ally you control has Protector, Elusive, Stealth, or Untargetable this turn."
FX[19167] = { powers: [{ key: 'sori', label: tr('Ziel-Ally erhält Protector, Elusive, Stealth oder Untargetable'), cost: 1, slots: slotAlly(tr('Ziel-Ally'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; ask(s, { pid: it.pl, prompt: tr('Soridormi: Welche Eigenschaft?'), src: 'Soridormi', opts: [
        { label: tr('Protector'), v: 'protector', ai: 1 },
        { label: tr('Elusive'), v: 'elusive', ai: 1 },
        { label: tr('Stealth'), v: 'stealth', ai: 1 },
        { label: tr('Untargetable'), v: 'untargetable', ai: 1 }], k: '19167:kw', a: { uid: t.uid } }); } }] };
FX[19167].k = { kw: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) addTM(c, { k: v, turn: s.turn }); } };

// Poisonfire Greatsword: "Exhaust an ally you control >>> This weapon has +2 ATK this turn."
FX[19199] = { powers: [{ key: 'poisonfire', label: tr('Ally erschöpfen: Waffe +2 ATK'), canUse: (s, pid) => ownAllies20(s, pid).filter(a => !a.exhausted && !cantExhaust(s, a)).length > 0 || tr('Kein bereiter Ally'),
    payExtra: (s, it) => { const l = ownAllies20(s, it.pl).filter(a => !a.exhausted && !cantExhaust(s, a)); ask(s, { pid: it.pl, prompt: tr('Poisonfire Greatsword: Welchen Ally erschöpfen?'), src: 'Poisonfire Greatsword', opts: l.map(a => ({ label: a.name, v: a.uid, ai: -cardValue(s, a) })), k: 'E:exhCost12', a: {} }); },
    resolve: (s, it) => { const w = findCharacter(s, it.src); if (w) addTM(w, { k: 'atk', v: 2, turn: s.turn }); } }] };

// Brimi Tinkerblade: "On your turn: (3), Destroy this ally >>> Destroy target equipment with cost 4 or less."
FX[19110] = { powers: [{ key: 'brimi', label: tr('Zerstören: Ausrüstung mit Kosten 4 oder weniger zerstören'), cost: 3, myTurn: true, selfCost: selfDestroyCost,
    slots: (s, pid) => [{ label: tr('Ziel-Ausrüstung'), cands: targetCands(s, pid, { equipment: true, filter: c => (c.cost || 0) <= 4 }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } }] };

// Axe of Grounded Flame: "This weapon enters play with three +1 ATK counters. <p> On your turn: Remove a +1 ATK counter from this weapon >>> Target ally has Arcane, Fire, or Nature Resistance this turn."
FX[19190] = { enterCounters: { atk1: 3 }, powers: [{ key: 'axe', label: tr('+1-ATK-Zähler entfernen: Ziel-Ally erhält Arkan-, Feuer- oder Natur-Resistenz'), myTurn: true,
    canUse: (s, pid, src) => ((src.counters || {}).atk1 || 0) > 0 || tr('Kein +1-ATK-Zähler'),
    selfCost: (s, it, src) => removeCounter(s, src, 'atk1', 1),
    slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; ask(s, { pid: it.pl, prompt: tr('Axe of Grounded Flame: Welche Resistenz?'), src: 'Axe of Grounded Flame', opts: [
        { label: tr('Arkan'), v: 'Arcane', ai: 1 },
        { label: tr('Feuer'), v: 'Fire', ai: 1 },
        { label: tr('Natur'), v: 'Nature', ai: 1 }], k: '19190:res', a: { uid: t.uid } }); } }] };
FX[19190].k = { res: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) tempResist16(c, v, s.turn); } };


// ---------------------------------------------------------------- "When this … enters play"

// Maazhum: "When this ally enters play, he deals 3 shadow damage to target hero and heals 3 damage from your hero."
FX[19093] = fxMix(onEnter(19093, 'go'), { k: { go: (s, a) => {
    if (!findCharacter(s, a.uid)) return;
    mustPick(s, a.pid, tr('Maazhum: Ziel-Held'), 'Maazhum', targetCands(s, a.pid, { hero: true }), '19093:do', a);
}, do: (s, a, v) => {
    if (!v || !findCharacter(s, a.uid)) return;
    allyDmg20(s, a, v, 3, 'Shadow');
    heal(s, a.uid, heroOf(s, a.pid).uid, 3);
} } });

// Bronze Warden: "When this ally enters play, if you control no ready resources, he may heal 3 damage from target hero or ally."
FX[19166] = {
    enter: (s, c, pid) => { if (noReadyRes20(s, pid)) trig(s, { id: 19166, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => {
        if (!findCharacter(s, a.uid) || !noReadyRes20(s, a.pid)) return;
        mayPick(s, a.pid, tr('Bronze Warden: Ziel-Held oder -Ally heilen?'), 'Bronze Warden', targetCands(s, a.pid, { char: true }), '19166:do', a);
    }, do: (s, a, v) => {
        if (v && findCharacter(s, a.uid)) heal(s, a.uid, v, 3);
    } }
};

// Bronze Skyrazor: "When this ally enters play, if you control no ready resources, it has Ferocity this turn."
FX[19165] = {
    enter: (s, c, pid) => { if (noReadyRes20(s, pid)) trig(s, { id: 19165, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => {
        if (!findCharacter(s, a.uid) || !noReadyRes20(s, a.pid)) return;
        const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'ferocity', turn: s.turn });
    } }
};

// Bronze Emissary: "When this ally enters play, if you control no ready resources, Rogues and Warriors you control have Assault 1 and Stealth this turn."
FX[19163] = {
    enter: (s, c, pid) => { if (noReadyRes20(s, pid)) trig(s, { id: 19163, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => {
        if (!findCharacter(s, a.uid) || !noReadyRes20(s, a.pid)) return;
        ownChars20(s, a.pid, c => isClassChar(c, 'Rogue') || isClassChar(c, 'Warrior')).forEach(c => {
            addTM(c, { k: 'assault', v: 1, turn: s.turn });
            addTM(c, { k: 'stealth', turn: s.turn });
        });
    } }
};

// Bronze Drake: "When this ally enters play, if you control no ready resources, target hero or ally has Assault 1 this turn."
FX[19161] = {
    enter: (s, c, pid) => { if (noReadyRes20(s, pid)) trig(s, { id: 19161, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => {
        if (!findCharacter(s, a.uid) || !noReadyRes20(s, a.pid)) return;
        mustPick(s, a.pid, tr('Bronze Drake: Ziel-Held oder -Ally'), 'Bronze Drake', targetCands(s, a.pid, { char: true }), '19161:do', a);
    }, do: (s, a, v) => {
        const t = findCharacter(s, v); if (t) addTM(t, { k: 'assault', v: 1, turn: s.turn });
    } }
};

// Bronze Guardian: "When this ally enters play, if you control no ready resources, you may draw a card."
FX[19164] = {
    enter: (s, c, pid) => { if (noReadyRes20(s, pid)) trig(s, { id: 19164, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => {
        if (!findCharacter(s, a.uid) || !noReadyRes20(s, a.pid)) return;
        yesNo(s, a.pid, tr('Bronze Guardian: Eine Karte ziehen?'), 'Bronze Guardian', '19164:do', a, true);
    }, do: (s, a, v) => {
        if (v) drawCards(s, me(s, a.pid), 1);
    } }
};

// Bronze Drakonid: "When this ally enters play, if you control no ready resources, you may ready target ally."
FX[19162] = {
    enter: (s, c, pid) => { if (noReadyRes20(s, pid)) trig(s, { id: 19162, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => {
        if (!findCharacter(s, a.uid) || !noReadyRes20(s, a.pid)) return;
        mayPick(s, a.pid, tr('Bronze Drakonid: Ziel-Ally bereit machen?'), 'Bronze Drakonid', targetCands(s, a.pid, { ally: true }), '19162:do', a);
    }, do: (s, a, v) => {
        const t = findCharacter(s, v); if (t) readyCard(s, t);
    } }
};

// Razo'jun: "When this ally enters play, put a 2 [Fire] / 1 [Health] Fire Elemental ally token into play."
FX[19143] = fxMix(onEnter(19143, 'go'), { k: { go: (s, a) => tok20(s, a.pid, 'fire') } });

// "Zooti" Fizzlefury: "When this ally enters play, put a 2 [Frost] / 1 [Health] Water Elemental ally token into play."
FX[19130] = fxMix(onEnter(19130, 'go'), { k: { go: (s, a) => tok20(s, a.pid, 'water') } });

// Jeniva Prescott: "When this ally enters play, she may heal 4 damage from target hero or ally."
FX[19117] = fxMix(onEnter(19117, 'go'), { k: { go: (s, a) => {
    if (!findCharacter(s, a.uid)) return;
    mayPick(s, a.pid, tr('Jeniva Prescott: Ziel-Held oder -Ally heilen?'), 'Jeniva Prescott', targetCands(s, a.pid, { char: true }), '19117:do', a);
}, do: (s, a, v) => {
    if (v && findCharacter(s, a.uid)) heal(s, a.uid, v, 4);
} } });

// Dominic Kandor: "When this ally enters play, target ally has -2 ATK this turn."
FX[19113] = fxMix(onEnter(19113, 'go'), { k: { go: (s, a) => {
    if (!findCharacter(s, a.uid)) return;
    mustPick(s, a.pid, tr('Dominic Kandor: Ziel-Ally'), 'Dominic Kandor', targetCands(s, a.pid, { ally: true }), '19113:do', a);
}, do: (s, a, v) => {
    const t = findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: -2, turn: s.turn });
} } });

// Yoza'tsu: "When this ally enters play, target opposing ally has -1 [Health] this turn."
FX[19151] = fxMix(onEnter(19151, 'go'), { k: { go: (s, a) => {
    if (!findCharacter(s, a.uid)) return;
    mustPick(s, a.pid, tr("Yoza'tsu: Ziel gegnerischer Ally"), "Yoza'tsu", targetCands(s, a.pid, { ally: true, side: 'enemy' }), '19151:do', a);
}, do: (s, a, v) => {
    const t = findCharacter(s, v); if (t) addTM(t, { k: 'hp', v: -1, turn: s.turn });
} } });

// Rumu Moonhaze: "When this ally enters play, you may destroy another ability, ally, or equipment you control. If you do, destroy target ability."
FX[19144] = fxMix(onEnter(19144, 'go'), { k: { go: (s, a) => {
    if (!findCharacter(s, a.uid)) return;
    mayPick(s, a.pid, tr('Rumu Moonhaze: Eigene Fähigkeit, Ally oder Ausrüstung zerstören?'), 'Rumu Moonhaze', ownOther20(s, a.pid, a.uid), '19144:own', a);
}, own: (s, a, v) => {
    if (!v) return;
    const c = findCharacter(s, v); if (!c || !destroy(s, c)) return;
    mustPick(s, a.pid, tr('Rumu Moonhaze: Ziel-Fähigkeit zerstören'), 'Rumu Moonhaze', targetCands(s, a.pid, { ability: true }), '19144:dest', a);
}, dest: (s, a, v) => {
    const c = findCharacter(s, v); if (c) destroy(s, c);
} } });

// Kark Baneblood: "When this ally enters play, you may destroy another ability, ally, or equipment you control. If you do, put target equipment on the bottom of its owner's deck."
FX[19135] = fxMix(onEnter(19135, 'go'), { k: { go: (s, a) => {
    if (!findCharacter(s, a.uid)) return;
    mayPick(s, a.pid, tr('Kark Baneblood: Eigene Fähigkeit, Ally oder Ausrüstung zerstören?'), 'Kark Baneblood', ownOther20(s, a.pid, a.uid), '19135:own', a);
}, own: (s, a, v) => {
    if (!v) return;
    const c = findCharacter(s, v); if (!c || !destroy(s, c)) return;
    mustPick(s, a.pid, tr('Kark Baneblood: Ziel-Ausrüstung'), 'Kark Baneblood', targetCands(s, a.pid, { equipment: true }), '19135:bottom', a);
}, bottom: (s, a, v) => {
    const c = findCharacter(s, v); if (c) leavePlay(s, c, 'deckBottom', { destroyed: false });
} } });

// Fire-Etched Dagger: "When this weapon enters play, you may put target Dragonkin ally from your graveyard into your hand."
FX[19194] = fxMix(onEnter(19194, 'go'), { k: { go: (s, a) => {
    mayPick(s, a.pid, tr('Fire-Etched Dagger: Dragonkin-Ally aus dem Friedhof auf die Hand?'), 'Fire-Etched Dagger', gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && isDragonkin20(c)), '19194:do', a);
}, do: (s, a, v) => {
    if (v) fromGyToHand(s, v);
} } }, { powers: [{ key: 'fed', label: tr('Fire-Etched Dagger: 1 Feuerschaden pro Dragonkin'), cost: 2, exhaustHero: true,
    slots: (s, pid) => [{ label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, { char: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = ownChars20(s, it.pl, c => isDragonkin20(c)).length; if (n > 0) heroDmg(s, it.pl, t.uid, n, 'Fire'); } }] });

// ---------------------------------------------------------------- Sonstige Auslöser (Azure, Bound, Drax)

// Drax Felfuse: "Elusive ... When a Dragonkin enters play under your control, this ally has +2 ATK this turn."
FX[19133] = { on: { allyEnters: (s, c, d, pid) => {
    if (d.pid !== pid) return;
    const ent = findCharacter(s, d.uid);
    if (!ent || !isDragonkin20(ent)) return;
    trig(s, { id: 19133, k: 'go', a: { pid, uid: c.uid } });
} }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'atk', v: 2, turn: s.turn }); } } };

// Bound Vortex: "Untargetable. When this ally exhausts, put a 2 [Nature] / 1 [Health] Air Elemental ally token into play."
FX[19169] = { on: { exhausted: (s, c, d, pid) => { if (d.uid === c.uid) trig(s, { id: 19169, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => tok20(s, a.pid, 'air') } };

// Bound Torrent: "Elusive. When this ally exhausts, put a 2 [Frost] / 1 [Health] Water Elemental ally token into play."
FX[19174] = { on: { exhausted: (s, c, d, pid) => { if (d.uid === c.uid) trig(s, { id: 19174, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => tok20(s, a.pid, 'water') } };

// Bound Inferno: "Ferocity. When this ally is destroyed, put a 2 [Fire] / 1 [Health] Fire Elemental ally token into play."
FX[19172] = { leave: (s, snap, dest, info) => {
    if (!info || !info.destroyed) return;
    const pid = snap.wasCtrl || snap.owner;
    if (pid) pushTrig(s, pid, 19172, [{ op: 'call', k: 'E:boundInferno20', a: { pid } }]);
} };
EK.boundInferno20 = (s, a) => tok20(s, a.pid, 'fire');

// Bound Rumbler: "Protector. When this ally is destroyed, put a 2 [Melee] / 1 [Health] Earth Elemental ally token into play."
FX[19170] = { leave: (s, snap, dest, info) => {
    if (!info || !info.destroyed) return;
    const pid = snap.wasCtrl || snap.owner;
    if (pid) pushTrig(s, pid, 19170, [{ op: 'call', k: 'E:boundRumbler20', a: { pid } }]);
} };
EK.boundRumbler20 = (s, a) => tok20(s, a.pid, 'earth');

// Azure Skyrazor: "When you play an ability, heroes and allies you control have Assault 2 this turn."
FX[19159] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19159, k: 'go', a: { pid } });
} }, k: { go: (s, a) => ownChars20(s, a.pid).forEach(c => addTM(c, { k: 'assault', v: 2, turn: s.turn })) } };

// Azure Magus: "When you play an ability, target ally has Ferocity this turn."
FX[19158] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19158, k: 'go', a: { pid, uid: c.uid } });
} },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
            mustPick(s, a.pid, tr('Azure Magus: Ziel-Ally erhält Ferocity'), 'Azure Magus', targetCands(s, a.pid, { ally: true }), '19158:do', a); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } } };

// Azure Captain: "When you play an ability, target hero or ally has Protector this turn."
FX[19154] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19154, k: 'go', a: { pid, uid: c.uid } });
} },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
            mustPick(s, a.pid, tr('Azure Captain: Ziel-Held oder Ally erhält Protector'), 'Azure Captain', targetCands(s, a.pid, { char: true }), '19154:do', a); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'protector', turn: s.turn }); } } };

// Azure Drake: "When you play an ability, this ally heals 2 damage from target hero or ally."
FX[19155] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19155, k: 'go', a: { pid, uid: c.uid } });
} },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
            mustPick(s, a.pid, tr('Azure Drake: Ziel-Held oder Ally heilt 2 Schaden'), 'Azure Drake', targetCands(s, a.pid, { char: true }), '19155:do', a); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); const t = v && findCharacter(s, v); if (c && t) heal(s, c.uid, t.uid, 2); } } };

// Azure Enforcer: "When you play an ability, this ally may deal 1 arcane damage to target ally."
FX[19157] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19157, k: 'go', a: { pid, uid: c.uid } });
} },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
            mayPick(s, a.pid, tr('Azure Enforcer: Ziel-Ally nimmt 1 Arkanschaden?'), 'Azure Enforcer', targetCands(s, a.pid, { ally: true }), '19157:do', a); },
        do: (s, a, v) => { if (v) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Arcane' }); } } };

// Azure Emissary: "When you play an ability, this ally deals 1 arcane damage to target hero for each Mage and Warlock you control."
FX[19156] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19156, k: 'go', a: { pid, uid: c.uid } });
} },
    k: { go: (s, a) => {
            const c = findCharacter(s, a.uid); if (!c) return;
            const n = ownChars20(s, a.pid).filter(x => isClassChar(x, 'Mage') || isClassChar(x, 'Warlock')).length;
            mustPick(s, a.pid, tr`Azure Emissary: Ziel-Held nimmt ${n} Arkanschaden`, 'Azure Emissary', targetCands(s, a.pid, { hero: true }), '19156:do', { ...a, n });
        },
        do: (s, a, v) => { if (v && (a.n || 0) > 0) dealDamage(s, { src: a.uid, tgt: v, amt: a.n, dt: 'Arcane' }); } } };

// Lordbane Scepter: "When you play an ability, this weapon has +2 ATK this turn."
FX[19198] = { on: { cardPlayed: (s, c, d, pid) => {
    if (d.pid !== pid || !d.card || d.card.type !== 'Ability') return;
    trig(s, { id: 19198, k: 'go', a: { pid, uid: c.uid } });
} }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'atk', v: 2, turn: s.turn }); } } };


// ---------------------------------------------------------------- HELDEN (1–20): "[Front]: (N) >>> Flip <Held> face down. [Back]: …" (flip16, CR Glossar Flip)
const startTrig20 = (id, k) => ({ on: { startOfTurn: (s, c, d, pid) => { if (back16(c) && d.pid === pid) trig(s, { id, k, a: { pid, uid: c.uid } }); } } });
// Almia Moonwhisper: "At the start of your turn, if you control an [Arcane] ally, you may draw a card."
const arcAlly20 = (s, pid) => ownAllies20(s, pid, c => c.atkType === 'Arcane').length > 0;
FX[19001] = flip16(19001, 5, { on: { startOfTurn: (s, c, d, pid) => { if (back16(c) && d.pid === pid && arcAlly20(s, pid)) trig(s, { id: 19001, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { if (arcAlly20(s, a.pid)) yesNo(s, a.pid, tr('Almia Moonwhisper: eine Karte ziehen?'), 'Almia Moonwhisper', '19001:do', a, true); }, do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } });
// Aric Stonejack: "At the end of your turn, if you do not control a Ghoul, put a 3/3 Ghoul ally token into play."
const noGhoul20 = (s, pid) => !ownChars20(s, pid, c => hasType(c, 'Ghoul') || /\bGhoul\b/.test(c.race || '')).length;
FX[19002] = flip16(19002, 7, { on: { endOfTurn: (s, c, d, pid) => { if (back16(c) && d.pid === pid && noGhoul20(s, pid)) trig(s, { id: 19002, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { if (noGhoul20(s, a.pid)) tok20(s, a.pid, 'ghoul'); } } });
// Edwin Blademark: "Allies you control have Stealth."
FX[19003] = flip16(19003, 4, { aura: { kw: (s, src, sp, c, k) => back16(src) && k === 'stealth' && isAllyLike(c) && ctrlOf(s, c) === sp } });
// Grayson Steelworth: "Dual Wield" (engine.js hasDualWield: kw 'dualWield' am Helden)
FX[19004] = flip16(19004, 3, { aura: { kw: (s, src, sp, c, k) => back16(src) && k === 'dualWield' && c.uid === src.uid } });
// Gundek Hammerguard: "Protector"
FX[19005] = flip16(19005, 4, { aura: { kw: (s, src, sp, c, k) => back16(src) && k === 'protector' && c.uid === src.uid } });
// Huntsman Gorwal: "Pets you control have Ferocity."
FX[19006] = flip16(19006, 5, { aura: { kw: (s, src, sp, c, k) => back16(src) && k === 'ferocity' && isAllyLike(c) && c.isPet && ctrlOf(s, c) === sp } });
// Merissa Firebrew: "When you play an equipment, Merissa has Assault 1 this turn."
FX[19007] = flip16(19007, 3, { on: { cardPlayed: (s, c, d, pid) => { if (back16(c) && d.pid === pid && isEquip(d.card)) trig(s, { id: 19007, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const h = findCharacter(s, a.uid); if (h) addTM(h, { k: 'assault', v: 1, turn: s.turn }); } } });
// Olivia Demascas: "When a hero or ally you control deals shadow damage to an opposing hero, you may put the top two cards of that hero's controller's deck into his graveyard."
FX[19008] = flip16(19008, 4, { on: { dmg: (s, c, d, pid) => { if (!back16(c) || !(d.amt > 0) || !dtHas(d, 'Shadow')) return; const src = d.src && findCharacter(s, d.src), t = findCharacter(s, d.tgt);
        if (src && isChar(src) && ctrlOf(s, src) === pid && t && t.type === 'Hero' && isFoePid(s, pid, ctrlOf(s, t))) trig(s, { id: 19008, k: 'go', a: { pid, v: ctrlOf(s, t) } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Olivia Demascas: die obersten zwei Karten seines Decks in den Friedhof?'), 'Olivia Demascas', '19008:do', a, true), do: (s, a, v) => { if (v) millN(s, a.v, 2); } } });
// Thira Anvilash: "When you attach an ability to an opposing hero or ally, Thira deals 1 shadow damage to that character and heals 1 damage from herself."
FX[19009] = flip16(19009, 3, { on: { entersPlay: (s, c, d, pid) => { if (!back16(c)) return; const o = findCharacter(s, d.uid), h = o && o.type === 'Ability' && o.attachedTo && findCharacter(s, o.attachedTo);
        if (h && isChar(h) && d.pid === pid && isFoePid(s, pid, ctrlOf(s, h))) trig(s, { id: 19009, k: 'go', a: { pid, uid: c.uid, t: h.uid } }); } },
    k: { go: (s, a) => { const h = findCharacter(s, a.uid); if (!h || !findCharacter(s, a.t)) return; dealDamage(s, { src: h.uid, tgt: a.t, amt: 1, dt: 'Shadow' }); q(s, { op: 'trig', id: 19009, k: 'heal', a }); },
        heal: (s, a) => { const h = findCharacter(s, a.uid); if (h && h.damage > 0) heal(s, h.uid, h.uid, 1); } } });
// Vanira Raventhorne: "Vanira has Assault 2 while you control a Form."
FX[19010] = flip16(19010, 5, { assaultN: (s, c) => back16(c) && hasForm(s, ctrlOf(s, c)) ? 2 : 0 });
// Baxxel Geartooth: "Pets you control have Assault 2."
FX[19011] = flip16(19011, 4, { aura: { assault: (s, src, sp, c) => back16(src) && isAllyLike(c) && c.isPet && ctrlOf(s, c) === sp ? 2 : 0 } });
// Fraznak the Furious: "Allies you control have Assault 1."
FX[19012] = flip16(19012, 5, { aura: { assault: (s, src, sp, c) => back16(src) && isAllyLike(c) && ctrlOf(s, c) === sp ? 1 : 0 } });
// Jinxy Blastwheel: "At the start of your turn, Jinxy deals 1 arcane damage to target hero for each [Arcane] ally you control."
FX[19013] = flip16(19013, 4, { ...startTrig20(19013, 'go'),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Jinxy Blastwheel: Arkanschaden an Ziel-Held'), 'Jinxy Blastwheel', targetCands(s, a.pid, { hero: true }), '19013:do', a),
        do: (s, a, v) => { const n = ownAllies20(s, a.pid, c => c.atkType === 'Arcane').length; if (v && n > 0) allyDmg20(s, a, v, n, 'Arcane'); } } });
// Kanga the Primal: "You pay (1) less to play Feral abilities, to a minimum of (1)."
FX[19014] = flip16(19014, 3, { aura: { cost: (s, src, sp, pid, card) => back16(src) && pid === sp && card.type === 'Ability' && card.school === 'Feral' ? { min1: 1 } : 0 } });
// Mindtwister Quimtrix: "When an ally you control is destroyed, Quimtrix may deal 1 shadow damage to target ally."
FX[19015] = flip16(19015, 4, { on: { died: (s, c, d, pid) => { if (back16(c) && d.snap.wasCtrl === pid && isAllyCard(CARDS[d.snap.id])) trig(s, { id: 19015, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Mindtwister Quimtrix: 1 Schattenschaden an Ziel-Ally?'), 'Mindtwister Quimtrix', targetCands(s, a.pid, { ally: true }), '19015:do', a), do: (s, a, v) => allyDmg20(s, a, v, 1, 'Shadow') } });
// Sunwalker Nahano: "Allies you control with Protector have +1 ATK while defending."
FX[19016] = flip16(19016, 3, { aura: { atk: (s, src, sp, c, ctx) => back16(src) && ctx && ctx.defending && isAllyLike(c) && ctrlOf(s, c) === sp && hasProtector(s, c) ? 1 : 0 } });
// Tazrik Crankrust: "Tazrik has Assault 1 for each Elemental ally you control."
FX[19017] = flip16(19017, 4, { assaultN: (s, c) => back16(c) ? ownAllies20(s, ctrlOf(s, c), isElemental20).length : 0 });
// Uzak'zim: "At the start of your turn, Uzak'zim deals 1 shadow damage to each opposing hero and ally that has an attachment you control."
const attachedMine20 = (s, pid, c) => allPl(s).some(p => p.ongoing.some(o => o.attachedTo === c.uid && ctrlOf(s, o) === pid && active(s, o)));
FX[19018] = flip16(19018, 4, { ...startTrig20(19018, 'go'),
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) opposingChars(s, a.pid).filter(c => attachedMine20(s, a.pid, c)).forEach(c => dealDamage(s, { src: a.uid, tgt: c.uid, amt: 1, dt: 'Shadow' })); } } });
// Zimzi the Trickster: "Zimzi and allies you control with Stealth also have Assault 1." ("with Stealth" gilt für beide – "also" = zusätzlich zur Stealth)
FX[19019] = flip16(19019, 2, { aura: { assault: (s, src, sp, c) => back16(src) && (c.uid === src.uid || (isAllyLike(c) && ctrlOf(s, c) === sp)) && hasStealth(s, c) ? 1 : 0 } });
// Zin'sul: "You pay (1) less to strike with weapons."
FX[19020] = flip16(19020, 2, { aura: { strike: (s, src, sp, pid, w) => back16(src) && pid === sp ? -1 : 0 } });

// ---------------------------------------------------------------- Master Heroes (CR 301.4), ohne Klassen-Bedingung
// Kalecgos: "You pay (3) less to play Kalecgos for each ability you played this turn. <p> When you play a nonOngoing ability, copy it. (You may choose new targets for the copy.)"
FX[19021] = { selfCost: (s, pid) => -3 * abilitiesPlayed(s, pid),
    on: { cardPlayed: (s, c, d, pid) => { if (c.type === 'Hero' && d.pid === pid && d.card.type === 'Ability' && !d.card.ongoing) trig(s, { id: 19021, k: 'go', a: { pid, card: d.card.uid } }); } },
    k: { go: (s, a) => copyChainCard(s, a.pid, a.card, 'Kalecgos') } };
// Nozdormu the Timeless: "You may pay up to (X) less to play Nozdormu, where X is the combined cost of cards you control. <p> When your hero becomes Nozdormu, if you control no ready resources, target player skips his next turn."
FX[19022] = { selfCost: (s, pid) => -nonHeroCards(s, me(s, pid)).filter(c => ctrlOf(s, c) === pid).reduce((n, c) => n + Math.max(0, c.cost || 0), 0),
    becomes: true,
    k: { becomes: (s, a) => { if (!noReadyRes20(s, a.pid)) return; ask(s, { pid: a.pid, prompt: tr('Nozdormu the Timeless: Welcher Spieler setzt seinen nächsten Zug aus?'), src: 'Nozdormu the Timeless',
            opts: allPl(s).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, ...(p.id === a.pid ? { plSelf: true } : { plFoe: true }), ai: p.id === a.pid ? -9 : 9 })), k: '19022:skip', a }); },
        skip: (s, a, v) => { if (!v || !noReadyRes20(s, a.pid)) return; s.skip = s.skip || {}; s.skip[v] = (s.skip[v] || 0) + 1; L(s, tr`${me(s, v).hero.name} setzt seinen nächsten Zug aus.`); } } };

// ---------------------------------------------------------------- Ongoing-Fähigkeiten
const heroIs20 = (s, sp, c) => c.uid === heroOf(s, sp).uid;
// Totemic Vigor: "Ongoing: Totems you control have +2 [Health]. <p> Your hero has Assault 1 for each Totem you control."
FX[19085] = { aura: { hp: (s, src, sp, c) => !!c.isTotem && ctrlOf(s, c) === sp ? 2 : 0, assault: (s, src, sp, c) => heroIs20(s, sp, c) ? totemsOf(me(s, sp)).filter(t => ctrlOf(s, t) === sp).length : 0 } };
// Rend and Tear: "Ongoing: When this ability enters play, your hero deals 1 melee damage to each of up to three target opposing heroes and/or allies. <p> Your hero has Assault 2 for each damaged opposing character."
FX[19036] = { enterTrig: (s, c, pid) => trig(s, { id: 19036, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const l = targetCands(s, a.pid, { char: true, side: 'enemy' }); if (l.length) pickN15(s, a.pid, tr('Rend and Tear: bis zu drei gegnerische Ziele (je 1 Nahkampfschaden)'), 'Rend and Tear', l, 3, '19036:do', a); },
        do: (s, a, list) => (list || []).forEach(u => { if (findCharacter(s, u)) heroDmg(s, a.pid, u, 1, 'Melee', { abilityId: 19036, abilityUid: a.uid }); }) },
    aura: { assault: (s, src, sp, c) => heroIs20(s, sp, c) ? 2 * opposingChars(s, sp).filter(x => x.damage > 0).length : 0 } };
// Grim Harvest: "Ongoing: At the start of your turn, you may destroy an ally you control. If you do, your hero deals shadow damage to target hero or ally equal to the destroyed ally's cost and heals 1 damage from itself for each damage dealt this way."
FX[19092] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19092, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const l = ownAllies20(s, a.pid); if (!l.length) return; ask(s, { pid: a.pid, prompt: tr('Grim Harvest: einen eigenen Ally zerstören?'), src: 'Grim Harvest',
            opts: [...l.map(c => ({ label: `${c.name} (${c.cost || 0})`, v: c.uid, card: c.id, ai: (c.cost || 0) - cardValue(s, c) })), { label: tr('Nein'), v: 0, ai: 0 }], k: '19092:kill', a, auto: false }); },
        kill: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return; const n = c.cost || 0; if (!destroy(s, c)) return;
            mustPick(s, a.pid, tr`Grim Harvest: ${n} Schattenschaden`, 'Grim Harvest', targetCands(s, a.pid, { char: true }), '19092:hit', { ...a, n }); },
        hit: (s, a, v) => { if (v && a.n > 0) heroDmg(s, a.pid, v, a.n, 'Shadow', { abilityId: 19092, abilityUid: a.uid, after: { k: '19092:heal', a } }); },
        heal: (s, a) => { const h = heroOf(s, a.pid); if (a.dealt > 0 && h.damage > 0) heroHeal(s, a.pid, h.uid, a.dealt); } } };
// Arcane Inferno: "Ongoing: Exhaust an [Arcane] ally you control >>> You pay (1) less to play your next ability this turn, to a minimum of (1). <p> Exhaust a [Fire] ally you control >>> The next time your hero would deal damage with an ability this turn, it deals that much +1 instead."
const readyDtAllies20 = (s, pid, dt) => ownAllies20(s, pid, c => c.atkType === dt && !c.exhausted && !cantExhaust(s, c));
const exhAllyPay20 = (id, dt) => (s, it) => ask(s, { pid: it.pl, prompt: tr`${CARDS[id].name}: Welchen Ally erschöpfen?`, src: CARDS[id].name, opts: readyDtAllies20(s, it.pl, dt).map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: 'E:exhCost12', a: {} });
FX[19049] = { powers: [
    { key: 'arc', label: tr('Arkan-Ally erschöpfen: nächste Fähigkeit (1) billiger'), canUse: (s, pid) => readyDtAllies20(s, pid, 'Arcane').length > 0 || tr('Kein bereiter Arkan-Ally'), payExtra: exhAllyPay20(19049, 'Arcane'),
        resolve: (s, it) => addPE(s, it.pl, { k: 'abilitiesLessMin1', v: 1, next: true }) },
    { key: 'fire', label: tr('Feuer-Ally erschöpfen: nächster Fähigkeitsschaden deines Helden +1'), canUse: (s, pid) => readyDtAllies20(s, pid, 'Fire').length > 0 || tr('Kein bereiter Feuer-Ally'), payExtra: exhAllyPay20(19049, 'Fire'),
        resolve: (s, it) => addPE(s, it.pl, { k: 'dmgMod', mod: 'ripple16', uid: heroOf(s, it.pl).uid }) }] };
onEvt('cardPlayed', (s, d) => { if (d.card && d.card.type === 'Ability') pes(s, d.pid, 'abilitiesLessMin1').forEach(m => { if (m.next) m.used = true; }); });
// Power Word: Endurance: "Ongoing: Friendly heroes and allies have +2 [Health]."
FX[19069] = { aura: { hp: (s, src, sp, c) => isChar(c) && friendOf(s, c, sp) ? 2 : 0 } };
// Holy Vengeance: "Ongoing: When an ally you control is destroyed, you may pay (1). If you do, your hero deals 2 unpreventable holy damage to target hero."
FX[19057] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl === pid && isAllyCard(CARDS[d.snap.id])) trig(s, { id: 19057, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr('Holy Vengeance: (1) für 2 Heiligschaden bezahlen?'), 'Holy Vengeance', '19057:pay', a, true); },
        pay: (s, a, v) => { if (v && payRes(me(s, a.pid), 1)) mustPick(s, a.pid, tr('Holy Vengeance: 2 unverhinderbarer Heiligschaden an Ziel-Held'), 'Holy Vengeance', targetCands(s, a.pid, { hero: true }), '19057:do', a); },
        do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 2, 'Holy', { unprev: true, abilityId: 19057, abilityUid: a.uid }); } } };
// The Windlord's / Firelord's / Stonemother's / Tidehunter's Gift: "Ongoing: When this ability enters play, put a 2/1 <X> Elemental ally token into play. <p> (1), Destroy this ability >>> Target ally has <KW> this turn."
const gift20 = (id, kind, kw, label) => ({ enterTrig: (s, c, pid) => trig(s, { id, k: 'tok', a: { pid } }), k: { tok: (s, a) => tok20(s, a.pid, kind) },
    powers: [{ key: 'gift', label, cost: 1, selfCost: selfDestroyCost, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: kw, turn: s.turn }); } }] });
FX[19107] = gift20(19107, 'air', 'untargetable', tr('Zerstören: Ziel-Ally erhält Untargetable'));
FX[19104] = gift20(19104, 'fire', 'ferocity', tr('Zerstören: Ziel-Ally erhält Ferocity'));
FX[19105] = gift20(19105, 'earth', 'protector', tr('Zerstören: Ziel-Ally erhält Protector'));
FX[19106] = gift20(19106, 'water', 'elusive', tr('Zerstören: Ziel-Ally erhält Elusive'));
// Shattering Throw: "Ongoing: When this ability enters play, you may destroy target equipment. <p> [Activate] >>> Target weapon you control has Thrown this turn." (Thrown: cardfx10.js)
FX[19101] = { enterTrig: (s, c, pid) => trig(s, { id: 19101, k: 'go', a: { pid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Shattering Throw: Ziel-Ausrüstung zerstören?'), 'Shattering Throw', targetCands(s, a.pid, { equipment: true }), 'E:optDestroy', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 3) },
    powers: [actPow('throw', tr('Eigene Waffe erhält Thrown'), { slots: (s, pid) => [{ label: tr('Eigene Waffe'), cands: targetCands(s, pid, { weapon: true, side: 'friendly' }), harm: false }], resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'thrown', turn: s.turn }); } })] };
// Tempest Totem: "Ongoing: When this card enters play, you may put target Totem from your graveyard into your hand. <p> You pay (1) less to play Totems, to a minimum of (1)."
FX[19084] = { enterTrig: (s, c, pid) => trig(s, { id: 19084, k: 'go', a: { pid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Tempest Totem: Totem aus dem Friedhof auf die Hand?'), 'Tempest Totem', gyCands(s, a.pid, c => !!CARDS[c.id].totem), '19084:do', a, u => gyCard(s, u).c.cost || 0), do: (s, a, v) => { if (v) fromGyToHand(s, v); } },
    aura: { cost: (s, src, sp, pid, card) => pid === sp && !!card.totem ? { min1: 1 } : 0 } };
// Blazing Elemental Totem: "Ongoing: When this Totem enters play, put two 2/1 Fire Elemental ally tokens into play. <p> [Fire] allies you control have Ferocity."
FX[19080] = { enterTrig: (s, c, pid) => trig(s, { id: 19080, k: 'go', a: { pid } }), k: { go: (s, a) => tok20(s, a.pid, 'fire', 2) },
    aura: { kw: (s, src, sp, c, k) => k === 'ferocity' && isAllyLike(c) && c.atkType === 'Fire' && ctrlOf(s, c) === sp } };
// Enraged Regeneration: "Ongoing: When your hero deals combat damage with a weapon while attacking, it heals 3 damage from itself."
FX[19097] = { on: { dmg: (s, c, d, pid) => { const h = heroOf(s, pid); if (d.combat && d.amt > 0 && d.src === h.uid && (d.weapons || []).length && s.battle && s.battle.att === h.uid) trig(s, { id: 19097, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); if (h.damage > 0) heroHeal(s, a.pid, h.uid, 3); } } };
// Burning Rage: "Ongoing: While you control no ready resources, allies you control have +2 ATK."
FX[19095] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && noReadyRes20(s, sp) ? 2 : 0 } };
// Savage Cat Form: "Ongoing: Your hero has Assault 1 and Stealth."
FX[19037] = { aura: { assault: (s, src, sp, c) => heroIs20(s, sp, c) ? 1 : 0, kw: (s, src, sp, c, k) => k === 'stealth' && heroIs20(s, sp, c) } };
// To Arms!: "Ongoing: Your hero has Dual Wield. <p> Melee weapons you control have +5 ATK. <p> You pay (5) less to strike with Melee weapons."
FX[19103] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && heroIs20(s, sp, c), watk: (s, src, sp, w) => ctrlOf(s, w) === sp && w.slot === 'Melee' ? 5 : 0, strike: (s, src, sp, pid, w) => pid === sp && w.slot === 'Melee' ? -5 : 0 } };
// Primal Dexterity: "Ongoing: Your hero has Dual Wield. <p> When you play or strike with a weapon, you may pay (1). If you do, your hero deals 2 nature damage to target hero or ally."
FX[19083] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && heroIs20(s, sp, c) },
    on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card.type === 'Weapon') trig(s, { id: 19083, k: 'go', a: { pid, uid: c.uid } }); },
        strike: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19083, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr('Primal Dexterity: (1) für 2 Naturschaden bezahlen?'), 'Primal Dexterity', '19083:pay', a, true); },
        pay: (s, a, v) => { if (v && payRes(me(s, a.pid), 1)) mustPick(s, a.pid, tr('Primal Dexterity: 2 Naturschaden'), 'Primal Dexterity', targetCands(s, a.pid, { char: true }), '19083:do', a); },
        do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 2, 'Nature', { abilityId: 19083, abilityUid: a.uid }); } } };
// Sanguine Presence: "Ongoing: Your hero has Protector and +10 [Health]. <p> (1), [Activate] >>> Ready your hero."
FX[19030] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && heroIs20(s, sp, c), hp: (s, src, sp, c) => heroIs20(s, sp, c) ? 10 : 0 },
    powers: [actPow('ready', tr('Helden bereit machen'), { cost: 1, canUse: (s, pid) => !!heroOf(s, pid).exhausted || tr('Held ist nicht erschöpft'), resolve: (s, it) => readyCard(s, heroOf(s, it.pl)) })] };
// Brutal Bear Form: "Ongoing: Your hero has Protector. <p> Allies you control have Assault 1."
FX[19031] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && heroIs20(s, sp, c), assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? 1 : 0 } };
// Unleash Elements: "Put a copy of each token ally you control into play." (Kopie = gleiche Werte wie beim Erzeugen, CR 404.2)
FX[19086] = { resolve: (s, it) => ownAllies20(s, it.pl, c => !!c.isToken).forEach(c => makeToken(s, c.id, it.pl, c.b && CARDS[c.id] && (c.b.atk !== CARDS[c.id].atk || c.b.hp !== CARDS[c.id].hp) ? { atk: c.b.atk, hp: c.b.hp, b: { atk: c.b.atk, hp: c.b.hp } } : {})) };
// Shadow Dance: "Your hero has Assault 2 and Stealth this turn. <p> Ongoing: When you play a [Rogue] ability, your hero has Assault 2 and Stealth this turn."
const dance20 = (s, pid) => { const h = heroOf(s, pid); addTM(h, { k: 'assault', v: 2, turn: s.turn }); addTM(h, { k: 'stealth', turn: s.turn }); };
FX[19076] = { resolve: (s, it) => dance20(s, it.pl),
    on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && rogueAbility16(d.card)) trig(s, { id: 19076, k: 'go', a: { pid } }); } }, k: { go: (s, a) => dance20(s, a.pid) } };

// ---------------------------------------------------------------- Schaden / Heilung
// Mind Melt: "Your hero deals 3 shadow damage to target hero or ally. That character's controller discards a card for each damage dealt this way."
FX[19068] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 3, 'Shadow', { after: { k: '19068:disc', a: { ctrl: ctrlOf(s, t), src: 'Mind Melt' } } }); },
    k: { disc: discardPerDamage } };
// Maim: "Exhaust target hero or ally. If you control a Form, your hero deals 3 melee damage to that character."
FX[19034] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; exhaust(s, t); if (hasForm(s, it.pl)) heroDmg(s, it.pl, t.uid, 3, 'Melee'); } };
// Fel Covenant: "Remove target ally from the game. If you do, your hero deals fire damage to itself equal to that ally's cost."
FX[19089] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = t.cost || 0; removeFromGame(s, t); const l = locate(s, t.uid);
    if (l && l.zone === 'removed' && n > 0) heroDmg(s, it.pl, heroOf(s, it.pl).uid, n, 'Fire'); } };
// Draconic Flames: "Target a hero or ally, and you may target an additional character for each Dragonkin you control. Your hero deals 5 fire damage to each target."
FX[19051] = { slots: (s, pid) => [{ label: tr('Ziele (1 + je eigener Dragonkin)'), cands: targetCands(s, pid, { char: true }), min: 1, max: 1 + ownChars20(s, pid, isDragonkin20).length, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) heroDmg(s, it.pl, u, 5, 'Fire'); }) };
// Inquisition: "Target ally deals unpreventable holy damage to itself equal to its ATK."
FX[19059] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = atkOf(s, t, {}); if (n > 0) dealDamage(s, { src: t.uid, tgt: t.uid, amt: n, dt: 'Holy', unprev: true }); } };
// Peerless Guard: "The next time combat damage would be dealt to target defending ally you control this turn, it's dealt to your hero instead. <p> Draw a card."
FX[19100] = { slots: (s, pid) => [{ label: tr('Eigener verteidigender Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: c => !!s.battle && s.battle.def === c.uid }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'pguard20', pid: it.pl, turn: s.turn }); drawCards(s, me(s, it.pl), 1); } };
DMG_ASK.push((s, o, tl) => { if (o.redirected || !o.combat || !tl.c.tm) return null; const m = tms(s, tl.c, 'pguard20').find(x => !x.used); if (!m) return null; m.used = true;
    const h = heroOf(s, m.pid); L(s, tr`↪ Schaden an ${tl.c.name} geht an ${h.name}.`); return { ...o, tgt: h.uid, redirected: true }; });
// Trickster's Gambit: "The next time damage would be dealt to your hero this turn, it's dealt to another target hero or ally instead."
FX[19078] = { slots: (s, pid) => [{ label: tr('Anderer Held oder Ally (bekommt den Schaden)'), cands: targetCands(s, pid, { char: true }).filter(u => u !== heroOf(s, pid).uid), harm: true }],
    resolve: (s, it) => { const u = T(it)[0]; if (u) addPE(s, it.pl, { k: 'gambit20', tgt20: u }); } };
DMG_ASK.push((s, o, tl) => { if (o.redirected || tl.c.type !== 'Hero') return null; const m = pes(s, tl.pid, 'gambit20').find(x => !x.used && tl.c.uid === heroOf(s, x.pid).uid); if (!m) return null; m.used = true;
    const to = findCharacter(s, m.tgt20), l = to && locate(s, to.uid); if (!l || !isInPlayZone(l.zone)) return null; L(s, tr`↪ Schaden an ${tl.c.name} geht an ${to.name}.`); return { ...o, tgt: to.uid, redirected: true }; });
// Intensify: "The next time target friendly hero or ally would deal any type of damage this turn, it deals double that much fire damage instead."
FX[19102] = { slots: (s, pid) => [{ label: tr('Befreundeter Held oder Ally'), cands: targetCands(s, pid, { char: true, filter: c => friendOf(s, c, pid) }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'intens20', turn: s.turn }); } };
DMG_PRE.push((s, o) => { if (!(o.amt > 0) || !o.src) return; const c = findCharacter(s, o.src); if (!c || !c.tm) return; const m = tms(s, c, 'intens20').find(x => !x.used); if (!m) return; m.used = true; o.amt *= 2; o.dt = 'Fire'; delete o.dt2; });
// Cobra Shot: "Your hero deals nature damage to target hero or ally equal to the combined ATK of a Pet and a Ranged weapon you control."
const cobraOpts20 = (s, pid) => ({ pets: ownAllies20(s, pid, c => !!c.isPet), guns: me(s, pid).hero.weapons.filter(w => ctrlOf(s, w) === pid && w.slot === 'Ranged') });
FX[19040] = { slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; const o = cobraOpts20(s, it.pl), a = { pid: it.pl, t, n: 0 };
        if (o.pets.length > 1) ask(s, { pid: it.pl, prompt: tr('Cobra Shot: Welcher Pet?'), src: 'Cobra Shot', opts: o.pets.map(c => ({ label: `${c.name} (${atkOf(s, c, {})})`, v: c.uid, ai: atkOf(s, c, {}) })), k: '19040:pet', a });
        else q(s, { op: 'call', k: '19040:pet', a, v: o.pets.length ? o.pets[0].uid : 0 }); },
    k: { pet: (s, a, v) => { const c = v && findCharacter(s, v), n = c ? Math.max(0, atkOf(s, c, {})) : 0, o = cobraOpts20(s, a.pid), b = { ...a, n };
            if (o.guns.length > 1) ask(s, { pid: a.pid, prompt: tr('Cobra Shot: Welche Fernkampfwaffe?'), src: 'Cobra Shot', opts: o.guns.map(w => ({ label: `${w.name} (${weaponAtk(s, w, {})})`, v: w.uid, ai: weaponAtk(s, w, {}) })), k: '19040:gun', a: b });
            else q(s, { op: 'call', k: '19040:gun', a: b, v: o.guns.length ? o.guns[0].uid : 0 }); },
        gun: (s, a, v) => { const w = v && findCharacter(s, v), n = a.n + (w ? Math.max(0, weaponAtk(s, w, {})) : 0); if (n > 0 && findCharacter(s, a.t)) heroDmg(s, a.pid, a.t, n, 'Nature', { abilityId: 19040 }); } } };
// Merciless Strikes: "Your hero deals 3 melee damage to each damaged opposing hero and ally."
FX[19099] = { resolve: (s, it) => opposingChars(s, it.pl).filter(c => c.damage > 0).forEach(c => heroDmg(s, it.pl, c.uid, 3, 'Melee')) };
// Death Strike: "Your hero deals 2 melee damage to target ally, plus an additional 2 if you control a weapon, plus an additional 2 if you control a Disease. Then, your hero heals 1 damage from itself for each damage dealt this way."
FX[19025] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T(it)[0]; if (!t) return;
        const n = 2 + (me(s, it.pl).hero.weapons.some(w => ctrlOf(s, w) === it.pl) ? 2 : 0) + (ctrlDisease(s, it.pl) ? 2 : 0);
        heroDmg(s, it.pl, t, n, 'Melee', { after: { k: '19025:heal', a: { pid: it.pl } } }); },
    k: { heal: (s, a) => { const h = heroOf(s, a.pid); if (a.dealt > 0 && h.damage > 0) heroHeal(s, a.pid, h.uid, a.dealt); } } };
// Elemental Flames: "Your hero deals 3 fire damage to target ally. If you control an Elemental ally, your hero also deals 3 fire damage to that ally's controller's hero."
FX[19082] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const pid = ctrlOf(s, t); heroDmg(s, it.pl, t.uid, 3, 'Fire');
    if (ownAllies20(s, it.pl, isElemental20).length && pid) heroDmg(s, it.pl, heroOf(s, pid).uid, 3, 'Fire'); } };
// Vengeful Crusader Strike: "Your hero deals 4 melee damage to target attacker."
FX[19062] = { slots: (s, pid) => [{ label: tr('Angreifer'), cands: targetCands(s, pid, { char: true, filter: c => isAttackerNow(s, c) }), harm: true }], resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Melee'); } };
// Arcane Foresight: "Your hero deals 1 arcane damage to target hero or ally, or 3 if you played another ability this turn."
FX[19048] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, abilitiesPlayed(s, it.pl) >= (it.copy ? 1 : 2) ? 3 : 1, 'Arcane'); } };
// Starburst: "Your hero deals 3 arcane damage to target hero or ally. Then, you may put this ability into your resource row face down and exhausted."
FX[19038] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Arcane'); if (!it.copy) q(s, { op: 'trig', id: 19038, k: 'ask', a: { pid: it.pl, card: it.card.uid } }); },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Starburst: verdeckt und erschöpft in die Ressourcenreihe legen?'), 'Starburst', '19038:do', a, true),
        do: (s, a, v) => { if (v) (s.destOverride = s.destOverride || {})[a.card] = 'resourceExh'; } } };
// Holy Wrath: "Your hero deals 4 unpreventable holy damage to each opposing hero and ally, plus an additional 4 if that character is a Demon, Dragonkin, or Elemental."
FX[19058] = { resolve: (s, it) => opposingChars(s, it.pl).forEach(c => heroDmg(s, it.pl, c.uid, (isDemon8(s, c) || isDragonkin20(c) || isElemental20(c)) ? 8 : 4, 'Holy', { unprev: true })) };
// Expel: "Your hero deals 1 unpreventable holy damage to target ally for each ally you control."
FX[19064] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T(it)[0], n = ownAllies20(s, it.pl).length; if (t && n > 0) heroDmg(s, it.pl, t, n, 'Holy', { unprev: true }); } };
// Hymn of Hope: "Your hero heals 3 damage from each friendly hero and ally. For each character healed this way, ready a resource you control."
FX[19066] = { resolve: (s, it) => { const l = allPl(s).flatMap(p => partyOf(p)).filter(c => friendOf(s, c, it.pl) && c.damage > 0); l.forEach(c => heroHeal(s, it.pl, c.uid, 3));
    q(s, { op: 'trig', id: 19066, k: 'ready', a: { pid: it.pl, uids: l.map(c => c.uid), dmg: l.map(c => c.damage) } }); },
    k: { ready: (s, a) => { const n = a.uids.filter((u, i) => { const c = findCharacter(s, u); return c && c.damage < a.dmg[i]; }).length; if (n) tgtResReady(s, a.pid, n); } } };

// ---------------------------------------------------------------- Wirkungen "this turn"
// Wild Fervor: "Target ally has Assault 2, Ferocity, and Long-Range this turn."
FX[19046] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'assault', v: 2, turn: s.turn }); addTM(t, { k: 'ferocity', turn: s.turn }); addTM(t, { k: 'longRange', turn: s.turn }); } };
// Dauntless Defender: "Target ally has Protector this turn. It also has +4 ATK while defending this turn."
FX[19096] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'protector', turn: s.turn }); addTM(t, { k: 'atk', v: 4, turn: s.turn, when: 'defending' }); } };
// Warning Shot: "Target ally with cost 4 or more has -5 ATK this turn."
FX[19044] = { slots: (s, pid) => [{ label: tr('Ziel-Ally (Kosten 4+)'), cands: targetCands(s, pid, { ally: true, filter: c => (c.cost || 0) >= 4 }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) >= 4) addTM(t, { k: 'atk', v: -5, turn: s.turn }); } };
// Blight Bringers: "Up to three target allies have -3 ATK this turn."
FX[19023] = { slots: (s, pid) => [{ label: tr('Bis zu drei Ziel-Allies'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 3, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) addTM(c, { k: 'atk', v: -3, turn: s.turn }); }) };
// Horn of Winter: "Heroes and allies you control have Assault 1 this turn."
FX[19028] = { resolve: (s, it) => ownChars20(s, it.pl).forEach(c => addTM(c, { k: 'assault', v: 1, turn: s.turn })) };
// Infiltrate: "Up to two target heroes and/or allies have Assault 2 and Stealth this turn."
FX[19073] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziele'), cands: targetCands(s, pid, { char: true }), min: 0, max: 2, harm: false }],
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) { addTM(c, { k: 'assault', v: 2, turn: s.turn }); addTM(c, { k: 'stealth', turn: s.turn }); } }) };
// Ancestral Recovery: "Put up to two target allies from your graveyard into your hand."
FX[19079] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Allies in deinem Friedhof'), cands: gyAllyMine(s, pid), min: 0, max: 2, harm: false, ai: u => gyCard(s, u).c.cost || 0 }],
    resolve: (s, it) => T(it).forEach(u => { if (gyCard(s, u)) fromGyToHand(s, u); }) };
// Dread Touch: "Put target opposing ally into its owner's hand. Then, that player discards a card."
FX[19087] = { slots: slotAlly(tr('Gegnerischer Ally'), true, { side: 'enemy' }), resolve: (s, it) => { const t = T1(s, it); if (!t) return; bounce(s, t);
    const l = locate(s, t.uid); if (l && l.zone === 'hand') q(s, { op: 'call', k: 'E:discard', a: { pid: l.pid, n: 1, src: 'Dread Touch' } }); } };
// Dagin Bootzap: "When this ally enters play, he deals 1 arcane damage to target hero or ally."
FX[19112] = fxMix(onEnter(19112, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Dagin Bootzap: 1 Arkanschaden'), 'Dagin Bootzap', targetCands(s, a.pid, { char: true }), '19112:do', a), do: (s, a, v) => allyDmg20(s, a, v, 1, 'Arcane') } });

// ---------------------------------------------------------------- Dauereffekte
// Kane the Arcanist: "This ally has +1 / +1 for each card in your hand."
FX[19119] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? me(s, sp).hand.length : 0, hp: (s, src, sp, c) => c.uid === src.uid ? me(s, sp).hand.length : 0 } };
// Savage Raptor: "This ally has +1 ATK for each damage on it."
FX[19178] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? (c.damage || 0) : 0 } };
// Tharuk Foulblade: "This ally has +3 ATK while attacking an exhausted hero or ally."
FX[19147] = { aura: { atk: (s, src, sp, c, ctx) => { if (c.uid !== src.uid || !s.battle || s.battle.att !== c.uid) return 0; const d = findCharacter(s, s.battle.def); return d && isExhausted(s, d) ? 3 : 0; } } };
// Shaytha Lumenira: "This ally has Arcane Resistance while you control an ability."
FX[19125] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && dtHas(o, 'Arcane') && !resistLost(s, t) && abilitiesCtrl20(s, sp).length > 0 ? amt : 0 } };
// The Perforator: "This weapon has +X ATK, where X is the highest cost among Dragonkin allies you control."
FX[19200] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid ? ownAllies20(s, sp, isDragonkin20).reduce((m, c) => Math.max(m, c.cost || 0), 0) : 0 } };
// Barnacle-Coated Greataxe: "You pay (1) less to play this weapon for each equipment you control. <p> This weapon has +1 ATK for each equipment you control."
const ownEquipN20 = (s, pid) => equipOf16(s, pid).filter(e => ctrlOf(s, e) === pid).length;
FX[19191] = { selfCost: (s, pid) => -ownEquipN20(s, pid), aura: { watk: (s, src, sp, w) => w.uid === src.uid ? ownEquipN20(s, sp) : 0 } };
// Outbreak: "Opposing allies have -X / -X this turn, where X is the cost of a Disease you control."
FX[19029] = { resolve: (s, it) => { const l = nonHeroCards(s, me(s, it.pl)).filter(c => ctrlOf(s, c) === it.pl && isDisease(c)); if (!l.length) return;
        if (l.length === 1) { q(s, { op: 'call', k: '19029:do', a: { pid: it.pl }, v: l[0].cost || 0 }); return; }
        ask(s, { pid: it.pl, prompt: tr('Outbreak: Kosten welcher Disease?'), src: 'Outbreak', opts: l.map(c => ({ label: `${c.name} (${c.cost || 0})`, v: c.cost || 0, ai: c.cost || 0 })), k: '19029:do', a: { pid: it.pl } }); },
    k: { do: (s, a, v) => { if (!(v > 0)) return; opposingChars(s, a.pid, true).forEach(c => { addTM(c, { k: 'atk', v: -v, turn: s.turn }); addTM(c, { k: 'hp', v: -v, turn: s.turn }); }); } } };
// Shield of the Righteous: "Your hero deals X unpreventable holy damage to target hero or ally and has Assault X this turn, where X is the [DEF] of a Shield you control."
const shields20 = (s, pid) => me(s, pid).hero.armors.filter(a => ctrlOf(s, a) === pid && hasType(a, 'Shield'));
FX[19061] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0], l = shields20(s, it.pl); if (!l.length) return; const a = { pid: it.pl, t };
        if (l.length === 1) { q(s, { op: 'call', k: '19061:do', a, v: defOf(s, l[0]) }); return; }
        ask(s, { pid: it.pl, prompt: tr('Shield of the Righteous: [DEF] welches Schildes?'), src: 'Shield of the Righteous', opts: l.map(c => ({ label: `${c.name} (${defOf(s, c)})`, v: defOf(s, c), ai: defOf(s, c) })), k: '19061:do', a }); },
    k: { do: (s, a, v) => { if (!(v > 0)) return; if (a.t && findCharacter(s, a.t)) heroDmg(s, a.pid, a.t, v, 'Holy', { unprev: true, abilityId: 19061 }); addTM(heroOf(s, a.pid), { k: 'assault', v, turn: s.turn }); } } };
// Noxious Trap: "Trap <p> Your hero deals 3 nature damage to target attacker. Then, if that attacker has fatal damage, you may ready up to three resources you control."
FX[19043] = { alt: TRAP, slots: (s, pid) => [{ label: tr('Angreifer'), cands: targetCands(s, pid, { char: true, filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; heroDmg(s, it.pl, t, 3, 'Nature'); q(s, { op: 'trig', id: 19043, k: 'chk', a: { pid: it.pl, t } }); },
    k: { chk: (s, a) => { const c = findCharacter(s, a.t); if (c && c.damage >= hpOf(s, c) && me(s, a.pid).resources.some(r => r.exhausted)) yesNo(s, a.pid, tr('Noxious Trap: bis zu drei Ressourcen bereit machen?'), 'Noxious Trap', '19043:do', a, true); },
        do: (s, a, v) => { if (v) tgtResReady(s, a.pid, 3); } } };

// ---------------------------------------------------------------- Aberration (CR Glossar) / Time is Money (CR Glossar)
FX[19111] = ABERR16; FX[19120] = ABERR16;
// Rufus Claybourne: "Aberration <p> When this ally enters play, target hero or ally has Aberration and becomes a Worgen this turn."
FX[19123] = fxMix(ABERR16, onEnter(19123, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Rufus Claybourne: Ziel erhält Aberration und wird zum Worgen'), 'Rufus Claybourne', targetCands(s, a.pid, { char: true }), '19123:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -1),
    do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) { addTM(c, { k: 'aberr20', turn: s.turn }); addTM(c, { k: 'addType', t: 'Worgen', turn: s.turn }); } } } });
DMG_PREVENT_ALL.push((s, t, tp, src, o) => !o.combat && !!t.tm && hasTM(s, t, 'aberr20'));
// Tidus the Relentless: "Aberration, Ferocity <p> This ally has +1 ATK for each exhausted resource you control."
FX[19127] = fxMix(ABERR16, { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? me(s, sp).resources.filter(r => r.exhausted).length : 0 } });
// Timriv the Enforcer: "Time is Money <p> [Activate] >>> Destroy all opposing damaged allies."
FX[19148] = fxMix(TIM16, { powers: [actPow('timriv', tr('Alle beschädigten gegnerischen Allies zerstören'), { resolve: (s, it) => opposingChars(s, it.pl, true).filter(c => c.damage > 0).forEach(c => destroy(s, c)) })] });
// Kizzli Grinderstub: "Time is Money <p> [Activate] >>> Target hero or ally has Stealth this turn."
FX[19136] = fxMix(TIM16, { powers: [actPow('kizzli', tr('Ziel erhält Stealth'), { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'stealth', turn: s.turn }); } })] });
// Zarvix the Tormentor: "Time is Money <p> [Activate] >>> Target player puts the top card of his deck into his graveyard for each Goblin you control."
FX[19152] = fxMix(TIM16, { powers: [actPow('zarvix', tr('Spieler legt je eigenem Goblin die oberste Karte in den Friedhof'), { modes: playerModes(-2, 2), resolve: (s, it) => { const n = ownChars20(s, it.pl, isGoblin16).length; if (n) millN(s, it.mode, n); } })] });
// Maxie the Blaster: "Time is Money <p> [Activate] >>> The next time target hero or ally you control would deal arcane damage this turn, it deals that much +2 instead."
FX[19140] = fxMix(TIM16, { powers: [actPow('maxie', tr('Nächster Arkanschaden des eigenen Ziels +2'), { slots: slotChar(tr('Eigener Held oder Ally'), false, { side: 'friendly' }), resolve: (s, it) => { const u = T(it)[0]; if (u) addPE(s, it.pl, { k: 'dmgMod', mod: 'maxie20', uid: u }); } })] });
DMG_MODS.maxie20 = (s, m, src, t, o, amt) => { if (m.used || !dtHas(o, 'Arcane') || !src || src.uid !== m.uid || amt <= 0) return amt; m.used = true; return amt + 2; };

// ---------------------------------------------------------------- Stash (CR Glossar, stash16 aus cardfx16.js)
const pickStash20 = (id, label, cands, k, ai) => (s, a) => mustPick(s, a.pid, tr`${CARDS[id].name}: ${label}`, CARDS[id].name, cands(s, a), `${id}:${k}`, a, ai);
// Xeris: "Protector <p> Stash: Target ally has -1 ATK this turn."
FX[19129] = fxMix(stash16(tr('Ziel-Ally -1 ATK'), pickStash20(19129, tr('Ziel-Ally -1 ATK'), (s, a) => targetCands(s, a.pid, { ally: true }), 'do')), { k: { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) addTM(c, { k: 'atk', v: -1, turn: s.turn }); } } });
// Shaera Strikewing: "Stealth <p> Stash: Target ally has Stealth this turn."
FX[19145] = fxMix(stash16(tr('Ziel-Ally erhält Stealth'), pickStash20(19145, tr('Ziel-Ally erhält Stealth'), (s, a) => targetCands(s, a.pid, { ally: true }), 'do')), { k: { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) addTM(c, { k: 'stealth', turn: s.turn }); } } });
// Talaan Solaras: "Stash: Your hero deals 1 melee damage to target damaged ally."
FX[19146] = fxMix(stash16(tr('1 Nahkampfschaden an beschädigten Ally'), pickStash20(19146, tr('1 Nahkampfschaden an beschädigten Ziel-Ally'), (s, a) => targetCands(s, a.pid, { ally: true, filter: c => c.damage > 0 }), 'do'), { ai: (s, pid) => opposingChars(s, pid, true).some(c => c.damage > 0) }),
    { k: { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c && c.damage > 0) heroDmg(s, a.pid, v, 1, 'Melee', { ability: false }); } } });
// Lena Naville: "Mend 2 <p> Stash: Your hero heals 2 damage from target ally."
FX[19139] = fxMix(stash16(tr('Held heilt 2 an Ziel-Ally'), pickStash20(19139, tr('Held heilt 2 an Ziel-Ally'), (s, a) => targetCands(s, a.pid, { ally: true }), 'do'), { ai: (s, pid) => ownAllies20(s, pid, c => c.damage > 0).length > 0 }),
    { k: { do: (s, a, v) => { if (v) heroHeal(s, a.pid, v, 2); } } });
// Tol'zin: "This ally has +2 / +2 for each token ally you control. <p> Stash: Token allies you control have Assault 1 this turn."
const tokens20 = (s, pid) => ownAllies20(s, pid, c => !!c.isToken);
FX[19149] = fxMix({ aura: { atk: (s, src, sp, c) => c.uid === src.uid ? 2 * tokens20(s, sp).length : 0, hp: (s, src, sp, c) => c.uid === src.uid ? 2 * tokens20(s, sp).length : 0 } },
    stash16(tr('Eigene Token-Allies erhalten Assault 1'), (s, a) => tokens20(s, a.pid).forEach(c => addTM(c, { k: 'assault', v: 1, turn: s.turn })), { ai: (s, pid) => tokens20(s, pid).length > 0 }));
// Rakzi the Earthgraced: "This ally has Assault 1 for each equipment you control. <p> Stash: Target weapon you control has Assault 1 this turn."
FX[19142] = fxMix({ assaultN: (s, c) => ownEquipN20(s, ctrlOf(s, c)) },
    stash16(tr('Eigene Waffe erhält Assault 1'), pickStash20(19142, tr('Eigene Waffe erhält Assault 1'), (s, a) => targetCands(s, a.pid, { weapon: true, side: 'friendly' }), 'do'), { ai: (s, pid) => me(s, pid).hero.weapons.length > 0 }),
    { k: { do: (s, a, v) => { const w = v && findCharacter(s, v); if (w) addTM(w, { k: 'assault', v: 1, turn: s.turn }); } } });
// Stevrona Forgemender: "Token allies you control have +1 / +1. <p> Stash: Ready target token ally."
FX[19126] = fxMix({ aura: { atk: (s, src, sp, c) => isAllyLike(c) && c.isToken && ctrlOf(s, c) === sp ? 1 : 0, hp: (s, src, sp, c) => isAllyLike(c) && c.isToken && ctrlOf(s, c) === sp ? 1 : 0 } },
    stash16(tr('Token-Ally bereit machen'), pickStash20(19126, tr('Ziel-Token-Ally bereit machen'), (s, a) => targetCands(s, a.pid, { ally: true, filter: c => !!c.isToken }), 'do'), { ai: (s, pid) => tokens20(s, pid).some(c => c.exhausted) }),
    { k: { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) readyCard(s, c); } } });
// Jerrick Valder: "When this ally attacks, you may exhaust target ally. <p> Stash: Exhaust target ally."
FX[19118] = fxMix({ on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 19118, k: 'att', a: { pid, uid: c.uid } }); } } },
    stash16(tr('Ziel-Ally erschöpfen'), pickStash20(19118, tr('Ziel-Ally erschöpfen'), (s, a) => targetCands(s, a.pid, { ally: true }), 'do')),
    { k: { att: (s, a) => mayPick(s, a.pid, tr('Jerrick Valder: Ziel-Ally erschöpfen?'), 'Jerrick Valder', targetCands(s, a.pid, { ally: true }), '19118:do', a), do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); } } });
// Shadowseer Calista: "When this ally enters play, target player puts an ally he controls into its owner's hand. <p> Stash: Put an ally you control into its owner's hand."
const bounceOwn20 = (s, pid, src) => { const l = ownAllies20(s, pid); if (!l.length) return; ask(s, { pid, prompt: tr`${src}: Welchen eigenen Ally nimmst du auf die Hand?`, src, opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: (c.cost || 0) - cardValue(s, c) })), k: '19124:do', a: {} }); };
FX[19124] = fxMix(onEnter(19124, 'go'), stash16(tr('Eigenen Ally auf die Hand'), (s, a) => bounceOwn20(s, a.pid, 'Shadowseer Calista'), { ai: () => false }),
    { k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Shadowseer Calista: Welcher Spieler?'), src: 'Shadowseer Calista', opts: allPl(s).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, ...(p.id === a.pid ? { plSelf: true } : { plFoe: true }), ai: p.id === a.pid ? -3 : 3 })), k: '19124:pl', a }),
        pl: (s, a, v) => { if (v) bounceOwn20(s, v, 'Shadowseer Calista'); }, do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) bounce(s, c); } } });
// Wildlife Defender: "While you control a Dragonkin, your hero has Protector. <p> Stash: Put target Dragonkin from your graveyard on top of your deck."
FX[19187] = fxMix({ aura: { kw: (s, src, sp, c, k) => k === 'protector' && heroIs20(s, sp, c) && ownChars20(s, sp, isDragonkin20).length > 0 } },
    stash16(tr('Dragonkin aus dem Friedhof oben aufs Deck'), pickStash20(19187, tr('Dragonkin aus deinem Friedhof oben auf das Deck'), (s, a) => gyCands(s, a.pid, c => isDragonkin20(c)), 'do'), { ai: (s, pid) => gyCands(s, pid, c => isDragonkin20(c)).length > 0 }),
    { k: { do: (s, a, v) => { const l = v && gyCard(s, v); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); p.deck.push(deckId(l.c)); L(s, tr`${l.c.name} kommt oben auf das Deck.`, '', a.pid); } } });
// Darkmoon Card: Volcano: "At the start of your turn, you win the game if there are no cards in your deck. <p> Stash: Target player puts the top two cards of his deck into his graveyard."
FX[19188] = fxMix({ on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && !me(s, pid).deck.length) trig(s, { id: 19188, k: 'win', a: { pid } }); } } },
    stash16(tr('Spieler legt die obersten zwei Karten in den Friedhof'), (s, a) => ask(s, { pid: a.pid, prompt: tr('Darkmoon Card: Volcano: Welcher Spieler?'), src: 'Darkmoon Card: Volcano', opts: allPl(s).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, ...(p.id === a.pid ? { plSelf: true } : { plFoe: true }), ai: p.id === a.pid ? -1 : 1 })), k: '19188:mill', a })),
    { k: { mill: (s, a, v) => { if (v) millN(s, v, 2); }, win: (s, a) => { if (me(s, a.pid).deck.length) return; L(s, tr`🌋 Darkmoon Card: Volcano: ${me(s, a.pid).hero.name} hat keine Karten im Deck und gewinnt!`, 'log-hit', a.pid); foePids(s, a.pid).forEach(o => lose(s, o, 'Darkmoon Card: Volcano:')); } } });
// heirloom-Rüstungen
// Stained Shadowcraft Spaulders: "At the start of your turn, your hero may deal 1 nature damage to target hero or ally, plus an additional 1 for each heirloom counter on this armor."
FX[19185] = fxMix({ on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19185, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Stained Shadowcraft Spaulders: Naturschaden?'), 'Stained Shadowcraft Spaulders', targetCands(s, a.pid, { char: true }), '19185:do', a),
        do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1 + heirlooms16(findCharacter(s, a.uid)), 'Nature', { ability: false }); } } }, heirloom16(19185));
// Tattered Dreadmist Robe: "If your hero would deal damage with an ability, it deals that much +1, and plus an additional 1 for each heirloom counter on this armor instead."
FX[19186] = fxMix({ aura: { dmgOut: (s, src, sp, from, t, o) => from && from.uid === heroOf(s, sp).uid && o && o.ability ? 1 + heirlooms16(src) : 0 } }, heirloom16(19186));
// Champion's Deathdealer Breastplate: "Weapons you control have +1 ATK and an additional +1 ATK for each heirloom counter on this armor. <p> Stash: Add an heirloom counter to target equipment."
FX[19179] = fxMix({ aura: { watk: (s, src, sp, w) => ctrlOf(s, w) === sp ? 1 + heirlooms16(src) : 0 } },
    stash16(tr('heirloom counter auf Ziel-Ausrüstung'), pickStash20(19179, tr('heirloom counter auf Ziel-Ausrüstung'), (s, a) => targetCands(s, a.pid, { equipment: true }), 'hl'), { ai: (s, pid) => equipOf16(s, pid).length > 0 }),
    { k: { hl: (s, a, v) => EK.heirloom16(s, a, v) } });
// Polished Spaulders of Valor: "You pay (1) less to play equipment, and an additional (1) less for each heirloom counter on this armor, to a minimum of (1)."
FX[19184] = fxMix({ aura: { cost: (s, src, sp, pid, card) => pid === sp && isEquip(card) ? { min1: 1 + heirlooms16(src) } : 0 } }, heirloom16(19184));

// ---------------------------------------------------------------- Zugbeginn / Zugende
// Elemental Lords: "<X> Elementals you control have <KW>. <p> At the start of your turn, put a 2/1 <X> Elemental ally token into play. <p> <Kosten> >>> …"
const lord20 = (id, kind, kw) => ({ aura: { kw: (s, src, sp, c, k) => k === kw && isAllyLike(c) && elem20(c, kind) && ctrlOf(s, c) === sp },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'tok', a: { pid } }); } } });
const elemReady20 = (s, pid, kind) => ownAllies20(s, pid, c => elem20(c, kind) && !c.exhausted && !cantExhaust(s, c));
const elemPay20 = (id, kind, how) => (s, it) => { const l = how === 'exh' ? elemReady20(s, it.pl, kind) : ownAllies20(s, it.pl, c => elem20(c, kind));
    ask(s, { pid: it.pl, prompt: tr`${CARDS[id].name}: Welchen ${kind} Elemental ${how === 'exh' ? tr('erschöpfen') : tr('zerstören')}?`, src: CARDS[id].name, opts: l.map(c => ({ label: c.name, v: c.uid, ai: (c.isToken ? 1 : -5) - (c.exhausted ? 0 : 0.5) })), k: how === 'exh' ? 'E:exhCost12' : 'E:destroyCost12', a: {} }); };
// Al'Akir the Windlord: "Air Elementals you control have Untargetable. … Exhaust an Air Elemental you control >>> Exhaust target ally."
FX[19168] = fxMix(lord20(19168, 'Air', 'untargetable'), { k: { tok: (s, a) => tok20(s, a.pid, 'air') },
    powers: [{ key: 'akir', label: tr('Air Elemental erschöpfen: Ziel-Ally erschöpfen'), canUse: (s, pid) => elemReady20(s, pid, 'Air').length > 0 || tr('Kein bereiter Air Elemental'), payExtra: elemPay20(19168, 'Air', 'exh'),
        slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }] });
// Ragnaros the Firelord: "Fire Elementals you control have Ferocity. … Destroy a Fire Elemental you control >>> This ally deals 1 fire damage to target hero or ally."
FX[19173] = fxMix(lord20(19173, 'Fire', 'ferocity'), { k: { tok: (s, a) => tok20(s, a.pid, 'fire') },
    powers: [{ key: 'rag', label: tr('Fire Elemental zerstören: 1 Feuerschaden'), canUse: (s, pid) => ownAllies20(s, pid, c => elem20(c, 'Fire')).length > 0 || tr('Kein Fire Elemental'), payExtra: elemPay20(19173, 'Fire', 'destroy'),
        slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t && findCharacter(s, it.src)) dealDamage(s, { src: it.src, tgt: t, amt: 1, dt: 'Fire' }); } }] });
// Therazane the Stonemother: "Earth Elementals you control have Protector. … Destroy an Earth Elemental you control >>> Ready target hero or ally you control."
FX[19171] = fxMix(lord20(19171, 'Earth', 'protector'), { k: { tok: (s, a) => tok20(s, a.pid, 'earth') },
    powers: [{ key: 'thera', label: tr('Earth Elemental zerstören: eigenen Helden oder Ally bereit machen'), canUse: (s, pid) => ownAllies20(s, pid, c => elem20(c, 'Earth')).length > 0 || tr('Kein Earth Elemental'), payExtra: elemPay20(19171, 'Earth', 'destroy'),
        slots: slotChar(tr('Eigener Held oder Ally'), false, { side: 'friendly' }), resolve: (s, it) => { const t = T1(s, it); if (t) readyCard(s, t); } }] });
// Neptulon the Tidehunter: "Water Elementals you control have Elusive. … Exhaust a Water Elemental you control >>> Your hero heals 2 damage from target hero or ally."
FX[19175] = fxMix(lord20(19175, 'Water', 'elusive'), { k: { tok: (s, a) => tok20(s, a.pid, 'water') },
    powers: [{ key: 'nep', label: tr('Water Elemental erschöpfen: Held heilt 2'), canUse: (s, pid) => elemReady20(s, pid, 'Water').length > 0 || tr('Kein bereiter Water Elemental'), payExtra: elemPay20(19175, 'Water', 'exh'),
        slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T(it)[0]; if (t) heroHeal(s, it.pl, t, 2); } }] });
// Elmira Moonsurge: "At the start of your turn, this ally may deal 1 arcane damage to target hero or ally for each [Arcane] card you control."
FX[19114] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19114, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Elmira Moonsurge: Arkanschaden?'), 'Elmira Moonsurge', targetCands(s, a.pid, { char: true }), '19114:do', a),
        do: (s, a, v) => { const n = cardsInPlayOf(s, me(s, a.pid)).filter(c => ctrlOf(s, c) === a.pid && dtCard20(c, 'Arcane')).length; if (v && n > 0) allyDmg20(s, a, v, n, 'Arcane'); } } };
// Landro's Lichling: "At the start of your turn, you may destroy this ally. If you do, target opponent chooses an ally he controls, and you gain control of it."
FX[19176] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19176, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr("Landro's Lichling: zerstören, um einen gegnerischen Ally zu übernehmen?"), "Landro's Lichling", '19176:kill', a, foePids(s, a.pid).some(o => ownAllies20(s, o).length)); },
        kill: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (!c || !destroy(s, c)) return; const fo = foePids(s, a.pid);
            if (fo.length === 1) { q(s, { op: 'call', k: '19176:opp', a, v: fo[0] }); return; }
            ask(s, { pid: a.pid, prompt: tr("Landro's Lichling: Welcher Gegner?"), src: "Landro's Lichling", opts: fo.map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: 1 })), k: '19176:opp', a }); },
        opp: (s, a, o) => { const l = ownAllies20(s, o); if (!l.length) return; ask(s, { pid: o, prompt: tr("Landro's Lichling: Welchen eigenen Ally gibst du ab?"), src: "Landro's Lichling", opts: l.map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: '19176:take', a }); },
        take: (s, a, v) => { const c = v && findCharacter(s, v); if (c) changeControl(s, c, a.pid); } } };
// Glyphtrace Ritual Knife: "At the start of your turn, you may pay (4) and destroy this weapon. If you do, destroy all abilities, allies, and equipment."
FX[19195] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19195, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid) && getReadyRes(me(s, a.pid)) >= 4) yesNo(s, a.pid, tr('Glyphtrace Ritual Knife: (4) bezahlen und die Waffe zerstören, um alle Fähigkeiten, Allies und Ausrüstung zu zerstören?'), 'Glyphtrace Ritual Knife', '19195:do', a, false); },
        do: (s, a, v) => { const w = v && findCharacter(s, a.uid); if (!w || !payRes(me(s, a.pid), 4) || !destroy(s, w)) return; allPl(s).forEach(p => nonHeroCards(s, p).forEach(c => destroy(s, c))); } } };
// Malfurion Stormrage: "At the start of your turn, you may put target ally with cost less than or equal to the number of resources you control from your graveyard into play."
FX[19177] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19177, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Malfurion Stormrage: Ally aus deinem Friedhof ins Spiel?'), 'Malfurion Stormrage', gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && (c.cost || 0) <= me(s, a.pid).resources.length), '19177:do', a, u => gyCard(s, u).c.cost || 0),
        do: (s, a, v) => { const l = v && gyCard(s, v); if (l && (l.c.cost || 0) <= me(s, a.pid).resources.length) fromGyToPlay(s, v, a.pid); } } };
// Gargoyle: "At the end of your turn, if this ally is undamaged, put him into his owner's hand."
FX[19027] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && !(c.damage > 0)) trig(s, { id: 19027, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && !(c.damage > 0)) bounce(s, c); } } };

// ---------------------------------------------------------------- Anhängen
// Everlasting Affliction: "Attach to target opposing hero. <p> Ongoing: At the start of your turn, your hero deals 1 shadow damage to attached hero. <p> When damage is dealt this way, you may search your deck for a card named Everlasting Affliction and attach it to attached hero."
FX[19088] = fxMix({ slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: attachTo16 }, attachTick16(19088, 1, 'Shadow', true),
    { k: { after: (s, a) => { if (a.dealt > 0 && findCharacter(s, a.h) && me(s, a.pid).deck.includes(19088)) yesNo(s, a.pid, tr('Everlasting Affliction: eine weitere Everlasting Affliction aus dem Deck anhängen?'), 'Everlasting Affliction', '19088:more', a, true); },
        more: (s, a, v) => { const p = me(s, a.pid), h = findCharacter(s, a.h); if (!v) return; const i = p.deck.indexOf(19088); if (i < 0 || !h) { shuffleInPlace(p); return; } p.deck.splice(i, 1); shuffleInPlace(p);
            const c = makeCardInst(19088, false, a.pid); c.owner = a.pid; c.attachedTo = h.uid; c.attachTs = s.attachSeq = (s.attachSeq || 0) + 1; p.ongoing.push(c);
            L(s, tr`Everlasting Affliction wird an ${h.name} angehängt.`, '', a.pid); evt(s, 'entersPlay', { uid: c.uid, pid: a.pid }); } } });
// Flash Freeze: "Attach to target ally. <p> Ongoing: Attached ally can't attack or exhaust."
FX[19052] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: attachTo16, aura: { ...attachedKw16('cantAttack'), cantExhaust: (s, src, sp, c) => !!src.attachedTo && c.uid === src.attachedTo } };
// Blessing of Faith: "Attach to target friendly ally. <p> Ongoing: Attached ally has +1 / +1. <p> (2), Destroy this ability >>> Destroy target ability."
FX[19055] = { slots: (s, pid) => [{ label: tr('Befreundeter Ally'), cands: targetCands(s, pid, { ally: true, filter: c => friendOf(s, c, pid) }), harm: false }], resolve: attachTo16, aura: attachAura(1, 1),
    powers: [{ key: 'bof', label: tr('Zerstören: Ziel-Fähigkeit zerstören'), cost: 2, selfCost: selfDestroyCost, slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } }] };
// Agonizing Poison: "Attach to target hero or ally that was dealt combat damage by your hero this turn. <p> Ongoing: At the start of your turn, your hero deals 3 nature damage to attached character if its controller has four or fewer cards in his hand."
FX[19071] = { slots: poisonSlot16, resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 19071, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (h && me(s, ctrlOf(s, h)).hand.length <= 4) heroDmg(s, a.pid, h.uid, 3, 'Nature', { abilityId: 19071, abilityUid: a.uid }); } } };
// Celestial Moonfire: "Attach to target hero or ally, and your hero deals 2 arcane damage to it. <p> Ongoing: At the start of your turn, if this ability is in play, your hero deals 2 arcane damage to attached character. <p> On your turn: Exhaust an [Arcane] ally you control >>> Put this ability into its owner's hand."
FX[19032] = fxMix({ slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { attachTo16(s, it); const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Arcane'); } }, attachTick16(19032, 2, 'Arcane'),
    { powers: [{ key: 'back', label: tr('Arkan-Ally erschöpfen: Fähigkeit auf die Hand'), myTurn: true, canUse: (s, pid) => readyDtAllies20(s, pid, 'Arcane').length > 0 || tr('Kein bereiter Arkan-Ally'), payExtra: exhAllyPay20(19032, 'Arcane'),
        resolve: (s, it) => { const c = findCharacter(s, it.src); if (c) leavePlay(s, c, 'hand', { destroyed: false }); } }] });
// Widow Venom: "Attach to target hero or ally. <p> Ongoing: Attached character can't be healed. <p> At the start of your turn, your hero deals 2 nature damage to attached character."
FX[19045] = fxMix({ slots: slotChar(tr('Ziel'), true), resolve: attachTo16, aura: { noHeal: (s, src, sp, t) => !!src.attachedTo && t.uid === src.attachedTo } }, attachTick16(19045, 2, 'Nature'));
// Frozen Blight: "Attach to target hero. <p> Ongoing: At the start of your turn, your hero deals 1 frost damage to attached hero. The controller of a hero dealt damage this way can't play abilities this turn."
FX[19026] = fxMix({ slots: tgtHero16(tr('Ziel-Held')), resolve: attachTo16 }, attachTick16(19026, 1, 'Frost', true),
    { k: { after: (s, a) => { const h = findCharacter(s, a.h); if (h && a.dealt > 0) addPE(s, ctrlOf(s, h), { k: 'noAbil20' }); } } });
PLAY_BLOCK14.push((s, pid, card) => card.type === 'Ability' && pes(s, pid, 'noAbil20').length ? tr('Frozen Blight: In diesem Zug kannst du keine Fähigkeiten spielen') : null);
// Seed of Corruption: "Attach to target opposing ally. <p> Ongoing: At the start of your turn, your hero deals 2 shadow damage to attached ally. <p> When attached ally is destroyed, your hero deals 2 shadow damage to target hero or ally."
FX[19094] = fxMix({ slots: slotAlly(tr('Gegnerischer Ally'), true, { side: 'enemy' }), resolve: attachTo16 }, attachTick16(19094, 2, 'Shadow'),
    { k: { seed: (s, a) => mustPick(s, a.pid, tr('Seed of Corruption: 2 Schattenschaden'), 'Seed of Corruption', targetCands(s, a.pid, { char: true }), '19094:do', a), do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 2, 'Shadow', { abilityId: 19094 }); } } });
DESTROY_PRE.push((s, c) => { if (!isAllyLike(c)) return; for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === 19094 && o.attachedTo === c.uid && active(s, o)) { const pid = ctrlOf(s, o); pushTrig(s, pid, 19094, [{ op: 'trig', id: 19094, k: 'seed', a: { pid } }]); } });

// ---------------------------------------------------------------- Zähler, Kampf, Zerstören
// Kickback 5000: "Long-Range <p> This weapon enters play with two +1 ATK counters. <p> When your hero deals combat damage with this weapon, remove all +1 ATK counters from this weapon. <p> (4) >>> Add two +1 ATK counters to this weapon."
FX[19196] = { enterCounters: { atk1: 2 },
    on: { dmg: (s, c, d, pid) => { if (d.combat && d.amt > 0 && (d.weapons || []).includes(c.uid) && d.src === heroOf(s, pid).uid) trig(s, { id: 19196, k: 'off', a: { uid: c.uid } }); } },
    k: { off: (s, a) => { const w = findCharacter(s, a.uid), n = w && ((w.counters || {}).atk1 || 0); if (n) removeCounter(s, w, 'atk1', n); } },
    powers: [{ key: 'kick', label: tr('Zwei +1-ATK-Zähler'), cost: 4, resolve: (s, it) => { const w = findCharacter(s, it.src); if (w) addCounter(s, w, 'atk1', 2); } }] };
// Helm of Terrorizing Fangs: "When a non-[Horde], non-[Alliance] ally you control is destroyed, add a fang counter to this armor. <p> Remove a fang counter from this armor >>> Target ally has Assault 1 this turn."
FX[19182] = { on: { died: (s, c, d, pid) => { const cd = CARDS[d.snap.id]; if (d.snap.wasCtrl === pid && cd && isAllyCard(cd) && d.snap.faction !== 'Horde' && d.snap.faction !== 'Alliance' && !facIs(cd, 'Horde') && !facIs(cd, 'Alliance')) trig(s, { id: 19182, k: 'fang', a: { uid: c.uid } }); } },
    k: { fang: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'fang', 1); } },
    powers: [{ key: 'fang', label: tr('fang counter entfernen: Ziel-Ally erhält Assault 1'), canUse: (s, pid, src) => ((src.counters || {}).fang || 0) > 0 || tr('Kein fang counter'), selfCost: (s, it, src) => removeCounter(s, src, 'fang', 1),
        slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 1, turn: s.turn }); } }] };
// Crown of Chelonian Freedom: "When this armor enters play, put X +1 [DEF] counters on it, where X is the cost of a non-[Horde], non-[Alliance] ally you control. <p> This armor can prevent damage to non-[Horde], non-[Alliance] allies you control."
FX[19180] = fxMix(onEnter(19180, 'go'), { k: { go: (s, a) => { const l = ownAllies20(s, a.pid, neutralAlly16); if (!l.length) return;
        ask(s, { pid: a.pid, prompt: tr('Crown of Chelonian Freedom: Kosten welches Allies?'), src: 'Crown of Chelonian Freedom', opts: l.map(c => ({ label: `${c.name} (${c.cost || 0})`, v: c.cost || 0, ai: c.cost || 0 })), k: '19180:do', a }); },
    do: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v > 0) addCounter(s, c, 'def', v); } } });
ALLY_ARMOR.push((s, t) => neutralAlly16(t) ? (a => a.id === 19180 && ctrlOf(s, a) === ctrlOf(s, t)) : null);

// ---------------------------------------------------------------- Locations: "On your turn, if a hero or ally you controlled dealt <X> damage this turn: (2), [Activate] >>> Put a 2/1 <X> Elemental ally token into play. <p> When a <X> Elemental enters play under your control, …"
const loc20 = (id, dt, kind, tok, k2) => ({ powers: [actPow('loc', tr`${kind} Elemental-Token`, { cost: 2, myTurn: true, canUse: (s, pid) => dealtDt20(s, pid, dt) || tr`Ein eigener Held oder Ally muss in diesem Zug ${dtName(dt)}-Schaden zugefügt haben`,
        resolve: (s, it) => tok20(s, it.pl, tok) })],
    on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && elem20(a, kind)) trig(s, { id, k: 'el', a: { pid, uid: a.uid } }); } }, k: { el: k2 } });
// Skywall: "… you may exhaust target ally."
FX[19220] = loc20(19220, 'Nature', 'Air', 'air', (s, a) => mayPick(s, a.pid, tr('Skywall: Ziel-Ally erschöpfen?'), 'Skywall', targetCands(s, a.pid, { ally: true }), 'E:optExhaust', a));
// Firelands: "… remove the top two cards of target player's deck from the game."
FX[19219] = loc20(19219, 'Fire', 'Fire', 'fire', (s, a) => ask(s, { pid: a.pid, prompt: tr('Firelands: Wessen oberste zwei Karten aus dem Spiel entfernen?'), src: 'Firelands', opts: allPl(s).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, ...(p.id === a.pid ? { plSelf: true } : { plFoe: true }), ai: p.id === a.pid ? -1 : 1 })), k: '19219:rm', a }));
FX[19219].k.rm = (s, a, v) => { const p = v && me(s, v); if (!p) return; const ids = []; for (let i = 0; i < 2 && p.deck.length; i++) { const c = makeCardInst(p.deck.pop(), false, p.deckOwner || v); p.removed.push(c); ids.push(c.id); }
    if (ids.length) { L(s, tr`Firelands: ${ids.map(x => CARDS[x].name).join(', ')} werden aus dem Spiel entfernt.`, '', a.pid); fxReveal(s, v, ids, 'Firelands', 'removed'); } };
// Deepholm: "… target ally has Assault 1 this turn."
FX[19218] = loc20(19218, 'Melee', 'Earth', 'earth', (s, a) => mustPick(s, a.pid, tr('Deepholm: Ziel-Ally erhält Assault 1'), 'Deepholm', targetCands(s, a.pid, { ally: true }), '19218:do', a));
FX[19218].k.do = (s, a, v) => { const c = v && findCharacter(s, v); if (c) addTM(c, { k: 'assault', v: 1, turn: s.turn }); };
// Abyssal Maw: "… your hero may heal 2 damage from itself."
FX[19217] = loc20(19217, 'Frost', 'Water', 'water', (s, a) => { if (heroOf(s, a.pid).damage > 0) yesNo(s, a.pid, tr('Abyssal Maw: Held heilt 2?'), 'Abyssal Maw', '19217:do', a, true); });
FX[19217].k.do = (s, a, v) => { const h = heroOf(s, a.pid); if (v && h.damage > 0) heroHeal(s, a.pid, h.uid, 2); };

// ---------------------------------------------------------------- Sonstiges
// Loque: "Damage that this ally would deal is unpreventable."
FX[19042] = { aura: { unprev: (s, src, sp, from) => !!from && from.uid === src.uid } };
// Coated Blades: "Choose one: Target player discards a card for each Poison attached to his hero; or search your deck for a Poison, reveal it, and put it into your hand."
const poisonsOn20 = (s, pid) => { const h = heroOf(s, pid); return allPl(s).flatMap(p => p.ongoing).filter(o => o.attachedTo === h.uid && hasType(o, 'Poison')).length; };
PRED.poison20 = c => c.type === 'Ability' && hasType(c, 'Poison');
FX[19072] = { modes: (s, pid) => [...allPl(s).map(p => ({ label: tr`${p.hero.name} wirft je Poison an seinem Helden ab`, v: 'p' + p.id, ai: (p.id === pid ? -1 : 1) * poisonsOn20(s, p.id) })), { label: tr('Poison aus dem Deck suchen'), v: 'search', ai: 0.5 }],
    resolve: (s, it) => { if (it.mode === 'search') { searchDeck(s, it.pl, 'Coated Blades', 'poison20', 1); return; } const pid = +String(it.mode).slice(1), n = poisonsOn20(s, pid); if (n) q(s, { op: 'call', k: 'E:discard', a: { pid, n, src: 'Coated Blades' } }); } };
// Mystical Refreshment: "Draw a card for each [Arcane] ally you control."
FX[19053] = { resolve: (s, it) => { const n = ownAllies20(s, it.pl, c => c.atkType === 'Arcane').length; if (n) drawCards(s, me(s, it.pl), n); } };
// Lightningflash: "Long-Range <p> Ranged Dual Wield" (engine.js hasRangedDualWield: kw 'rangedDualWield' am Helden)
FX[19197] = { aura: { kw: (s, src, sp, c, k) => k === 'rangedDualWield' && heroIs20(s, sp, c) } };
// Arcane Barrage: "This ability can't be interrupted. <p> Your hero deals 4 arcane damage to target hero or ally. <p> You may play this ability from your graveyard. As you do, the next time it would enter a graveyard from anywhere, remove it from the game instead."
FX[19047] = { noInterrupt: true, playFromGySelf: true, slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Arcane'); if (it.fromGy) it.dest = 'removed'; } };
// Dark Embrace: "Each player puts the top 5 cards of his deck into his graveyard."
FX[19063] = { resolve: (s, it) => allPl(s).forEach(p => millN(s, p.id, 5)) };
// Tormenting Gouge: "Exhaust each opposing ally with cost 4 or less."
FX[19077] = { resolve: (s, it) => opposingChars(s, it.pl, true).filter(c => (c.cost || 0) <= 4).forEach(c => exhaust(s, c)) };
// Wild Hammer: "Your hero has Two-Handed Dual Wield. <p> While you control no ready resources, you pay (7) less to strike with Two-Handed weapons." (engine.js titanGrip: kw 'titanGrip')
FX[19201] = { aura: { kw: (s, src, sp, c, k) => k === 'titanGrip' && heroIs20(s, sp, c), strike: (s, src, sp, pid, w) => pid === sp && w.twoHanded && noReadyRes20(s, sp) ? -7 : 0 } };
// Leap of Faith: "Remove target ability, ally, or equipment you own from the game. Then, put it into play under your control. (It enters play ready and undamaged.)"
FX[19067] = { slots: (s, pid) => [{ label: tr('Eigene Fähigkeit, Ally oder Ausrüstung'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true, filter: c => (c.owner || ctrlOf(s, c)) === pid }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; removeFromGame(s, t); const l = locate(s, t.uid); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(t), 1); resetInst(t); t.damage = 0; t.exhausted = false;
        if (isEquip(t)) equipIntoPlay16(s, it.pl, t); else if (isAllyCard(CARDS[t.id])) putIntoPlay(s, t, it.pl); else q(s, { op: 'call', k: '19067:abil', a: { pid: it.pl, uid: t.uid } }); },
    // Fähigkeit: ohne Anhängen in die Heldenreihe (CR 305.2c); Anhang: Controller wählt eine passende Karte (CR 400.3), sonst Friedhof
    k: { abil: (s, a) => { const p = me(s, a.pid), c = p.removed.find(x => x.uid === a.uid) || allPl(s).flatMap(x => x.removed).find(x => x.uid === a.uid); if (!c) return; const f = FX[c.id] || {};
            if (!c.attach) { q(s, { op: 'call', k: '19067:put', a, v: 0 }); return; }
            const l = f.slots ? (f.slots(s, a.pid, c) [0] || {}).cands || [] : []; if (!l.length) { q(s, { op: 'call', k: '19067:put', a, v: -1 }); return; }
            ask(s, { pid: a.pid, prompt: tr`Leap of Faith: Woran wird ${c.name} angehängt?`, src: 'Leap of Faith', opts: l.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: 0 })), k: '19067:put', a }); },
        put: (s, a, v) => { const o = allPl(s).find(x => x.removed.some(y => y.uid === a.uid)); if (!o) return; const c = o.removed.find(y => y.uid === a.uid); o.removed.splice(o.removed.indexOf(c), 1); resetInst(c);
            if (v === -1 || (c.attach && !findCharacter(s, v))) { me(s, c.owner || a.pid).graveyard.push(c); return; }
            if (c.attach) { c.attachedTo = v; c.attachTs = s.attachSeq = (s.attachSeq || 0) + 1; }
            const p = me(s, a.pid); c.owner = c.owner || a.pid; c.joinedTurn = s.turn; p.ongoing.push(c); L(s, tr`✨ ${c.name}`, '', a.pid); const f = fx(c);
            if (f.enterCounters) c.counters = { ...(c.counters || {}), ...f.enterCounters }; if (f.entered) f.entered(s, c, a.pid, null); evt(s, 'entersPlay', { uid: c.uid, pid: a.pid }); if (f.enterTrig) asTrigger(s, c, a.pid, () => f.enterTrig(s, c, a.pid, null)); } } };
// War Party Hitching Post: "You can control any number of Mounts."
FX[19189] = { aura: { tagLimit: (s, src, sp, pid, t) => pid === sp && t === 'Mount' ? 99 : 0 } };
// Blacksoul Polearm: "You can't strike with this weapon on your turn." (engine.js strikeOptions: FX.noStrike)
FX[19192] = { noStrike: (s, pid, w) => s.activePlayer === pid };
// Light of Reckoning: "Your hero has +3 ATK while defending this combat."
FX[19060] = { resolve: (s, it) => { if (s.battle) addTM(heroOf(s, it.pl), { k: 'atk', v: 3, turn: s.turn, combat: s.battle.id, when: 'defending' }); } };
// Command of Undeath: "Put target opposing equipment on the bottom of its owner's deck. If you do, your hero deals 4 shadow damage to its controller's hero."
FX[19024] = { slots: (s, pid) => [{ label: tr('Gegnerische Ausrüstung'), cands: targetCands(s, pid, { equipment: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const pid = ctrlOf(s, t); leavePlay(s, t, 'deckBottom', { destroyed: false }); const l = locate(s, t.uid); if ((!l || l.zone === 'deck') && pid) heroDmg(s, it.pl, heroOf(s, pid).uid, 4, 'Shadow'); } };
// Focused Dispel: "Destroy up to two target abilities."
FX[19065] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziel-Fähigkeiten'), cands: targetCands(s, pid, { ability: true }), min: 0, max: 2, harm: true }], resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) destroy(s, c); }) };
// Invigorate: "Finishing Move As an additional cost to play, remove up to five [Rogue] abilities in your graveyard from the game. <p> Ready X resources you control, and you may ready target ally with cost X or less, where X is the number of cards removed this way."
FX[19074] = { slots: (s, pid) => [{ label: tr('Ziel-Ally (Kosten X oder weniger)'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: false }],
    addCost: (s, it) => { it.extra.inv20 = 0; q(s, { op: 'call', k: '19074:pick', a: {} }); },
    resolve: (s, it) => { const n = it.extra.inv20 || 0; if (n) tgtResReady(s, it.pl, n); const t = T1(s, it); if (t && (t.cost || 0) <= n) readyCard(s, t); },
    k: { pick: (s) => { const it = s.chainPrep; if (!it) return; const l = gyCands(s, it.pl, c => rogueAbility16(CARDS[c.id])); if (!l.length || it.extra.inv20 >= 5) { finishPrep(s); return; }
            askMany(s, it.pl, tr`Invigorate: Schurken-Fähigkeit aus dem Friedhof entfernen (${it.extra.inv20}/5)`, 'Invigorate', l, '19074:rm', {}, () => 1); },
        rm: (s, a, v) => { const it = s.chainPrep; if (!it) return; if (!v || v === '__done') { finishPrep(s); return; } if (gyCard(s, v)) { gyRemove(s, v); it.extra.inv20++; } q(s, { op: 'call', k: '19074:pick', a: {} }); } } };

// Fel Flame: "Ongoing: When this ability enters play, your hero deals 2 unpreventable shadowfire damage to target hero or ally. <p> (2) >>> [Shadow] and [Fire]
// cards you control have +1 ATK this turn." – Schattenfeuer ist Schatten- und Feuerschaden zugleich (CR 408.3a, Beispiel dort: Fel Flame): dt + dt2
FX[19090] = { enterTrig: (s, c, pid) => trig(s, { id: 19090, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Fel Flame: Ziel-Held oder -Ally (2 Schattenfeuerschaden)'), 'Fel Flame', targetCands(s, a.pid, { char: true }), '19090:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, v)) heroDmg(s, a.pid, v, 2, 'Shadow', { dt2: 'Fire', unprev: true, abilityId: 19090, abilityUid: a.uid }); } },
    powers: [{ key: 'fel', label: tr('Schatten- und Feuer-Karten +1 ATK (dieser Zug)'), cost: 2, resolve: (s, it) => addPE(s, it.pl, { k: 'felFlame20' }) }] };
// "[Shadow] and [Fire] cards you control": Charaktere und Waffen mit dieser Schadensart – eine Karte mit beiden Arten bekommt +1, nicht +2
const felFlame20 = (s, c) => { if (!s.pe || !s.pe.length || !(dtCard20(c, 'Shadow') || dtCard20(c, 'Fire'))) return 0; const pid = ctrlOf(s, c); return pid ? pes(s, pid, 'felFlame20').length : 0; };
STAT_MODS.push((s, c, st) => st === 'atk' && isChar(c) ? felFlame20(s, c) : 0);
WATK_MODS.push((s, w) => felFlame20(s, w));

// Tyrygosa: "At the start of your turn, reveal the top card of your deck. If it's an ability, you can play it immediately without paying its cost.
// (If it has X in its cost, X is 0.)" – sofort spielen mitten im Auslöser: playImmediately (engine.js, wie Warp im CR-Glossar)
FX[19160] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 19160, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1];
            L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Tyrygosa', 'reveal');
            if (CARDS[id].type !== 'Ability') return;
            const card = makeCardInst(id, false, p.deckOwner || a.pid); if (canPlayImmediately(s, a.pid, card, { free: true })) return;
            yesNo(s, a.pid, tr`Tyrygosa: ${CARDS[id].name} sofort ohne Kosten spielen?`, 'Tyrygosa', '19160:play', { pid: a.pid, id }, true); },
        play: (s, a, v) => { const p = me(s, a.pid); if (!v || !p.deck.length || p.deck[p.deck.length - 1] !== a.id) return;
            const card = makeCardInst(p.deck.pop(), false, p.deckOwner || a.pid); playImmediately(s, a.pid, card, { free: true, fromDeck: a.pid }); } } };
