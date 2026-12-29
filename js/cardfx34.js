// ============================================================================
// VERHALTEN – Reign (Set reign, Karten-IDs 33001–33197)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_reign.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    33501: { id: 33501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Gravebound
    33502: { id: 33502, name: "Human", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Alliance', race: "Human", allyClass: 'Warrior', allyTypes: ["Human","Warrior"], text: "Protector", protector: true, isToken: true },   // Daniel Darkheart
    33503: { id: 33503, name: "Water Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Frost', faction: 'Neutral', race: "Water Elemental", allyTypes: ["Water","Elemental"], text: "", isToken: true },   // Jaina, Apprentice of Antonidas
    33504: { id: 33504, name: "Wolf Beast", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Wolf Beast", allyTypes: ["Wolf","Beast"], text: "Ferocity", ferocity: true, monster: true, isToken: true },   // Drek'Thar, Frostwolf General
    33505: { id: 33505, name: "Orc", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Horde', race: "Orc", allyClass: 'Warrior', allyTypes: ["Orc","Warrior"], text: "", isToken: true },   // Kurala Deadshot
    33506: { id: 33506, name: "Spider Beast", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Spider Beast", allyTypes: ["Spider","Beast"], text: "", monster: true, isToken: true },   // Brood Mother
    33507: { id: 33507, name: "Skeleton", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Skeleton", allyTypes: ["Skeleton"], text: "", monster: true, isToken: true },   // Necromancer
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[33018] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: false }, { label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { { const t = T1(s, it, 0); if (t) addTM(t, { k: 'atk', v: 4, turn: s.turn }); } { const t = T1(s, it, 1); if (t) addTM(t, { k: 'atk', v: -4, turn: s.turn }); } } };   // Ravenous Frenzy: Target ally has +4 ATK this turn. Target ally has -4 ATK this turn.
FX[33046] = { resolve: (s, it) => addGTM(s, it.pl, 'allies', { k: 'atk', v: 2 }) };   // Lust for Battle: Allies you control have +2 ATK this turn. (wie Rally the Troops)
FX[33072] = {};   // Ashenvale Illusionist: Elusive (This ally can't be attacked.) Spellshield (This ally can't be
FX[33074] = {};   // Disciple of the Light: Protector (This ally may exhaust to become the defender when an opposi
FX[33079] = {};   // Felwood Grovestalker: Elusive (This ally can't be attacked.) Stealth (This ally can't be pro
FX[33088] = { enter: (s, c, pid) => trig(s, { k: 'draw', a: { pid, n: 1 } }) };   // Mias the Fair: When this ally enters play, draw a card.
FX[33091] = {};   // Stormwind Recruit: Protector (This ally may exhaust to become the defender when an opposi
FX[33094] = {};   // Adonal Brokenhoof: Protector
FX[33098] = {};   // Dawnstrider Sunward: Protector (This ally may exhaust to become the defender when an opposi
FX[33115] = {};   // Sunwalker Lighthorn
FX[33116] = {};   // Thunderhorn Wildwalker: Long-Range (Defenders deal no combat damage to this character.)
FX[33118] = {};   // Warsong Deadblade
FX[33134] = {};   // Felguard Basher: Ferocity (This ally can attack immediately.)
FX[33150] = {};   // Quillbeast: Long-Range (Defenders deal no combat damage to this ally.)
FX[33151] = {};   // Savage Wrathguard: Smash (If this ally would deal more than fatal combat damage to a defe
FX[33157] = {};   // Thunder Hawk: Stealth (This ally can't be protected against.)
FX[33158] = {};   // Torrid Abyssal

// ================================================================ Paket M (Claude): neue Mechaniken – Warp, Master Heroes, Kopien, Portal-Änderungen …
Object.assign(CARD_ISSUES, {
    33001: 'Fehlt: einen Master Hero als Ally ins Spiel bringen (die Engine kennt Master Heroes nur als Helden).',   // Medivh the Prophet
    33004: 'Noch nicht umgesetzt (setgen).',   // Howling Blast
    33008: 'Noch nicht umgesetzt (setgen).',   // Will from Beyond
    33011: 'Noch nicht umgesetzt (setgen).',   // Lunar Barrage
    33013: 'Noch nicht umgesetzt (setgen).',   // Snare from Beyond
    33015: 'Noch nicht umgesetzt (setgen).',   // Counterattack
    33019: 'Noch nicht umgesetzt (setgen).',   // Track from Beyond
    33020: 'Noch nicht umgesetzt (setgen).',   // Unleash the Beasts
    33022: 'Noch nicht umgesetzt (setgen).',   // Flames from Beyond
    33023: 'Noch nicht umgesetzt (setgen).',   // Mass Teleport
    33026: 'Noch nicht umgesetzt (setgen).',   // Temporal Shift
    33028: 'Noch nicht umgesetzt (setgen).',   // Blessing from Beyond
    33034: 'Noch nicht umgesetzt (setgen).',   // Power Word: Bravery
    33035: 'Noch nicht umgesetzt (setgen).',   // Shadows from Beyond
    33037: 'Noch nicht umgesetzt (setgen).',   // Splintered Thought
    33040: 'Noch nicht umgesetzt (setgen).',   // Malice from Beyond
    33045: 'Noch nicht umgesetzt (setgen).',   // Feedback
    33049: 'Noch nicht umgesetzt (setgen).',   // Totem from Beyond
    33050: 'Noch nicht umgesetzt (setgen).',   // Curse from Beyond
    33054: 'Noch nicht umgesetzt (setgen).',   // Soulbond
    33058: 'Noch nicht umgesetzt (setgen).',   // Howl from Beyond
    33060: 'Noch nicht umgesetzt (setgen).',   // Tactical Mastery
    33062: 'Noch nicht umgesetzt (setgen).',   // Call of C'Thun
    33063: 'Noch nicht umgesetzt (setgen).',   // Call of Yogg-Saron
    33065: 'Noch nicht umgesetzt (setgen).',   // Legacy of the Horde
    33066: 'Noch nicht umgesetzt (setgen).',   // Legacy of Lordaeron
    33078: 'Noch nicht umgesetzt (setgen).',   // Emora Delwin
    33080: 'Noch nicht umgesetzt (setgen).',   // Goran, Timewalker Lavacaller
    33085: 'Noch nicht umgesetzt (setgen).',   // Komma, Timewalker Graveguard
    33089: 'Noch nicht umgesetzt (setgen).',   // Muradin, Bronzebeard Adventurer
    33090: 'Noch nicht umgesetzt (setgen).',   // Naisha
    33092: 'Noch nicht umgesetzt (setgen).',   // Warden Maiev
    33102: 'Noch nicht umgesetzt (setgen).',   // High Chieftain Cairne Bloodhoof
    33104: 'Noch nicht umgesetzt (setgen).',   // Joru the Blinding Light
    33109: 'Noch nicht umgesetzt (setgen).',   // Rokhan
    33112: 'Noch nicht umgesetzt (setgen).',   // Seres, Timewalker Assassin
    33117: 'Noch nicht umgesetzt (setgen).',   // Valik, Timewalker Sharpshooter
    33121: 'Noch nicht umgesetzt (setgen).',   // Anub'arak, The Traitor King
    33126: 'Noch nicht umgesetzt (setgen).',   // Cult Master Kel'Thuzad
    33143: 'Noch nicht umgesetzt (setgen).',   // Mal'Ganis
    33155: 'Noch nicht umgesetzt (setgen).',   // Terror Hound
    33159: 'Noch nicht umgesetzt (setgen).',   // Varimathras, Dreadlord Insurgent
    33160: 'Noch nicht umgesetzt (setgen).',   // Void Brute
    33161: 'Noch nicht umgesetzt (setgen).',   // Zalekor the Ferocious
    33163: 'Noch nicht umgesetzt (setgen).',   // Goblin Tinker
    33166: 'Noch nicht umgesetzt (setgen).',   // Belt of Giant Strength
    33172: 'Noch nicht umgesetzt (setgen).',   // Robe of the Magi
    33182: 'Noch nicht umgesetzt (setgen).',   // Corrupted Ashbringer
    33184: 'Noch nicht umgesetzt (setgen).',   // Frostmourne
    33186: 'Noch nicht umgesetzt (setgen).',   // Rod of Necromancy
    33197: 'Noch nicht umgesetzt (setgen).',   // Mulgore
});
// ---- Paket M: Verhalten (FX) ab hier ----
// ---------------------------------------------------------------- Warp-Karten (… from Beyond). Warp selbst: deckRevealed (engine.js), Flag FX[id].warp
// Will from Beyond: "Ongoing: Your hero has +10 [Health] and Protector."
FX[33008] = { warp: true, aura: { hp: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 10 : 0, kw: (s, src, sp, c, k) => k === 'protector' && c.uid === heroOf(s, sp).uid } };
// Snare from Beyond: "Attach to target ability, ally, or equipment and exhaust it. Ongoing: Attached card can't ready during its controller's ready step."
FX[33013] = { warp: true, slots: (s, pid) => [{ label: tr('Ziel: Fähigkeit, Ally oder Ausrüstung'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) { it.attachTo = t.uid; exhaust(s, t); } },
    aura: { noReady: (s, src, sp, c) => !!c && c.uid === src.attachedTo } };   // auraAny 'noReady' wird nur im Ready-Step gefragt (engine.js, CR 411)
// Track from Beyond: "Look at the top four cards of your deck. Put one into your hand and the rest on the bottom of your deck."
FX[33019] = { warp: true, resolve: (s, it) => q(s, { op: 'call', k: 'E:lookPick', a: { pid: it.pl, n: 4, src: 'Track from Beyond' } }) };
// Flames from Beyond: "Your hero deals 5 fire damage to target hero."
FX[33022] = { warp: true, slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 5, 'Fire'); } };
// Blessing from Beyond: "Attach to target ally. Ongoing: Attached ally has +3 / +3."
FX[33028] = { warp: true, slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(3, 3) };
// Shadows from Beyond: "Your hero deals 3 shadow damage to target ally. If fatal damage is dealt this way, its controller chooses and discards a card."
FX[33035] = { warp: true, slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Shadow', { after: { k: '33035:chk', a: { uid: t } } }); },
    k: { chk: (s, a) => { const t = findCharacter(s, a.uid); if (!t || !a.dealt || (t.damage || 0) < hpOf(s, t)) return; const pid = ctrlOf(s, t); if (pid) q(s, { op: 'call', k: 'E:discardOne', a: { pid, src: 'Shadows from Beyond' } }); } } };
// Malice from Beyond: "Your hero has +3 ATK and Stealth this turn."
FX[33040] = { warp: true, resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'atk', v: 3, turn: s.turn }); addTM(h, { k: 'stealth', turn: s.turn }); } };
// Totem from Beyond: "Ongoing: At the start of your turn, this Totem deals 2 fire damage to target opposing hero or ally."
FX[33049] = { warp: true, on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33049, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Totem from Beyond: 2 Feuerschaden an gegnerischen Helden oder Ally'), 'Totem from Beyond', targetCands(s, a.pid, { char: true, side: 'enemy' }), '33049:do', a),
        do: (s, a, v) => { const c = findCharacter(s, a.uid), t = v && findCharacter(s, v); if (c && t) dealDamage(s, { src: c.uid, tgt: t.uid, amt: 2, dt: 'Fire' }); } } };
// Curse from Beyond: "Attach to target hero. Ongoing: At the start of your turn, your hero deals 2 shadow damage to attached hero."
FX[33050] = { warp: true, slots: tgtHero16(tr('Ziel-Held'), true), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 33050, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (h) heroDmg(s, a.pid, h.uid, 2, 'Shadow', { abilityId: 33050, abilityUid: a.uid }); } } };
// Howl from Beyond: "Put target ally on top of its owner's deck."
FX[33058] = { warp: true, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) leavePlay(s, t, 'deckTop'); } };
['33008', '33013', '33019', '33022', '33028', '33035', '33040', '33049', '33050', '33058'].forEach(id => delete CARD_ISSUES[id]);







// ---------------------------------------------------------------- Timewalker: "When this ally enters play and when he/she is revealed from your deck, …"
// revealed: von deckRevealed (engine.js) gerufen, solange die Karte aus dem Deck aufgedeckt ist (CR 703.3a) → ausgelöster Effekt auf die Kette
const timewalker34 = (id, go) => ({ enterTrig: (s, c, pid) => trig(s, { id, k: 'go', a: { pid } }),
    revealed: (s, pid) => pushTrig(s, pid, id, [{ op: 'trig', id, k: 'go', a: { pid } }]), k: { go, ...{ optDestroy: (s, a, v) => EK.optDestroy(s, a, v) } } });
// Goran, Timewalker Lavacaller: "… you may destroy target ability."
FX[33080] = timewalker34(33080, (s, a) => mayPick(s, a.pid, tr('Goran: Fähigkeit zerstören?'), 'Goran, Timewalker Lavacaller', abilityInPlay(s, a.pid), 'E:optDestroy', {}, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 3));
// Komma, Timewalker Graveguard: "… target opposing ally has -2 ATK this turn."
FX[33085] = timewalker34(33085, (s, a) => mustPick(s, a.pid, tr('Komma: gegnerischer Ally -2 ATK in diesem Zug'), 'Komma, Timewalker Graveguard', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '33085:do', a));
FX[33085].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: -2, turn: s.turn }); };
// Seres, Timewalker Assassin: "… you may destroy target equipment."
FX[33112] = timewalker34(33112, (s, a) => mayPick(s, a.pid, tr('Seres: Ausrüstung zerstören?'), 'Seres, Timewalker Assassin', targetCands(s, a.pid, { equipment: true }), 'E:optDestroy', {}, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 3));
// Valik, Timewalker Sharpshooter: "… target friendly ally has +2 ATK this turn."
FX[33117] = timewalker34(33117, (s, a) => mustPick(s, a.pid, tr('Valik: eigener Ally +2 ATK in diesem Zug'), 'Valik, Timewalker Sharpshooter', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '33117:do', a, u => 2));
FX[33117].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); };
['33080', '33085', '33112', '33117'].forEach(id => delete CARD_ISSUES[id]);
// ---------------------------------------------------------------- weitere Fähigkeiten / Allies
// Counterattack: "Play this ability only if your hero has 5 or less remaining health. Take an additional turn after this one."
FX[33015] = { canPlay: (s, pid) => { const h = heroOf(s, pid); return hpOf(s, h) - (h.damage || 0) <= 5 || tr('Dein Held hat mehr als 5 Gesundheit'); },
    resolve: (s, it) => { s.extraTurn = { pid: it.pl }; L(s, tr`⏳ Counterattack: ${me(s, it.pl).hero.name} bekommt nach diesem Zug einen zusätzlichen Zug.`, '', it.pl); } };
// Temporal Shift: "Remove target defending ally from combat. It has Elusive this turn."
FX[33026] = { slots: (s, pid) => [{ label: tr('Verteidigender Ally'), cands: s.battle && s.battle.def && isAllyLike(findCharacter(s, s.battle.def) || {}) ? [s.battle.def] : [], harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (s.battle && isDefUid(s, t.uid)) removeFromCombat(s, t.uid); addTM(t, { k: 'elusive', turn: s.turn }); } };
// Tactical Mastery: "Opposing heroes and allies must attack this turn if able. When an opponent proposes a combat this turn, you may change the proposed defender."
// (wie Battle Tactics 7084, aber nur in diesem Zug: Spieler-Effekte statt Dauerfähigkeit)
FX[33060] = { resolve: (s, it) => { addPE(s, it.pl, { k: 'challenge' }); addPE(s, it.pl, { k: 'tactics34' }); },
    k: { ask: (s, a) => FX[7084].k.ask(s, a), set: (s, a, v) => { const it = (s.chain || []).find(x => x.id === a.item); if (it && v) { it.def = v; L(s, tr`Tactical Mastery: Verteidiger ist jetzt ${nameOf(s, v)}.`, '', a.pid); } } } };
onEvt('proposes', (s, d) => { for (const m of pes(s, null, 'tactics34')) if (d.apid !== m.pid && isFoePid(s, m.pid, d.apid)) pushTrig(s, m.pid, 33060, [{ op: 'trig', id: 33060, k: 'ask', a: { pid: m.pid, item: d.item } }]); });
// Call of C'Thun: "Monster Hero Required. Ongoing: [Activate] >>> Cards in your deck have Warp this turn until you use a Warp power that was granted this way."
FX[33062] = { powers: [actPow('cthun', tr('Karten im Deck haben Warp (bis einmal genutzt)'), { resolve: (s, it) => addPE(s, it.pl, { k: 'warpDeck' }) })] };   // Verbrauch: EK.warpPlay (engine.js)
// Mass Teleport: "Remove any number of allies you control from the game. Ongoing: [Basic] Destroy this ability >>> Put all cards removed this way into play under your control."
FX[33023] = { resolve: (s, it) => { it.card.mt34 = []; q(s, { op: 'call', k: '33023:next', a: { pid: it.pl, cu: it.card.uid, left: alliesOf(me(s, it.pl)).map(c => c.uid) } }); },
    k: { next: (s, a) => { const u = a.left.shift(); if (u === undefined) return; const c = findCharacter(s, u); if (!c || ctrlOf(s, c) !== a.pid) { FX[33023].k.next(s, a); return; }
            ask(s, { pid: a.pid, prompt: tr`Mass Teleport: ${c.name} aus dem Spiel entfernen?`, src: 'Mass Teleport', opts: [{ label: tr('Entfernen'), v: 1, ai: 0 }, { label: tr('Behalten'), v: 0, ai: 1 }], k: '33023:do', a: { ...a, u } }); },
        do: (s, a, v) => { const c = findCharacter(s, a.u); if (v && c && removeFromGame(s, c) !== false) { const l = locate(s, a.cu); if (l) (l.c.mt34 = l.c.mt34 || []).push(a.u); }
            FX[33023].k.next(s, a); } },
    powers: [{ key: 'mt', label: tr('Zerstören: entfernte Karten ins Spiel'), basic: true, selfCost: (s, it, src) => { it.mt34 = [...(src.mt34 || [])]; selfDestroyCost(s, it, src); },
        canUse: (s, pid, src) => (src && (src.mt34 || []).length > 0) || tr('Nichts entfernt'),
        resolve: (s, it) => { for (const u of it.mt34 || []) { const l = locate(s, u); if (!l || l.zone !== 'removed') continue; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); resetInst(l.c); putIntoPlay(s, l.c, it.pl); } } }] };
// Legacy of Lordaeron: "Put up to one target ally from your graveyard into play under your control. Put up to one target ally from an opposing graveyard into play under your control."
FX[33066] = { slots: (s, pid) => [{ label: tr('Ally im eigenen Friedhof (optional)'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id])), harm: false, min: 0, max: 1, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 },
        { label: tr('Ally in gegnerischem Friedhof (optional)'), cands: foePids(s, pid).flatMap(i => gyCands(s, i, c => isAllyCard(CARDS[c.id]))), harm: false, min: 0, max: 1, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { for (const u of [...T(it, 0), ...T(it, 1)]) if (gyCard(s, u)) fromGyToPlay(s, u, it.pl); } };
// Terror Hound: "When this ally enters play, you may switch the ATK and [Health] of target ally this turn." (Tausch wie Time-Shifted Dagger, cardfx26.js)
FX[33155] = { enterTrig: (s, c, pid) => trig(s, { id: 33155, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Terror Hound: ATK und [Health] eines Ziel-Allys tauschen?'), 'Terror Hound', targetCands(s, a.pid, { ally: true }), '25188:do', a) } };
// Void Brute: "Opposing heroes and allies can attack only this ally if able."
ATTACK_ONLY.push((s, att) => { const ap = ctrlOf(s, att); if (!ap) return null; for (const i of foePids(s, ap)) { const b = alliesOf(me(s, i)).find(c => c.id === 33160 && active(s, c)); if (b) return b.uid; } return null; });
FX[33160] = {};
['33015', '33026', '33060', '33062', '33023', '33066', '33155', '33160'].forEach(id => delete CARD_ISSUES[id]);
// ---------------------------------------------------------------- Portal-Dämonen (portal26 in cardfx26.js liest portalSix / portalMulti)
// Mal'Ganis: "When Mal'Ganis enters play and when he attacks, Portal. If a Portal power would let you choose one card and put it into play, you may choose any number …"
FX[33143] = { portalMulti: true, enterTrig: (s, c, pid) => trig(s, { id: 33143, k: 'portal', a: { pid, cost: c.cost || 8 } }),
    on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 33143, k: 'portal', a: { pid, cost: c.cost || 8 } }); } },
    k: { portal: (s, a) => portal26(s, a.pid, a.cost, "Mal'Ganis") } };
// Varimathras, Dreadlord Insurgent: "Monster Hero Required. When Varimathras enters play, Portal. If you would reveal three cards with a Portal power, reveal six cards instead."
FX[33159] = { portalSix: true, enterTrig: (s, c, pid) => trig(s, { id: 33159, k: 'portal', a: { pid, cost: c.cost || 5 } }), k: { portal: (s, a) => portal26(s, a.pid, a.cost, 'Varimathras, Dreadlord Insurgent') } };
// Zalekor the Ferocious: "Ferocity. When this ally enters play, Portal. When a non-token ally enters play under your control, if you didn't play it from your hand, it has Ferocity this turn."
FX[33161] = { enterTrig: (s, c, pid) => trig(s, { id: 33161, k: 'portal', a: { pid, cost: c.cost || 6 } }),
    on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (!a || a.isToken || d.fromHand || ctrlOf(s, a) !== pid) return; trig(s, { id: 33161, k: 'fero', a: { uid: d.uid } }); } },
    k: { portal: (s, a) => portal26(s, a.pid, a.cost, 'Zalekor the Ferocious'), fero: (s, a) => { const t = findCharacter(s, a.uid); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } } };
['33143', '33159', '33161'].forEach(id => delete CARD_ISSUES[id]);
// ---------------------------------------------------------------- Ersatz-/Dauereffekte, Kräfte
// Feedback: "Ongoing: When you play an ability, reveal the top card of your deck. If it has the same cost as that ability, you may put it into your hand."
FX[33045] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability') trig(s, { id: 33045, k: 'rev', a: { pid, cost: d.card.cost || 0 } }); } },
    k: { rev: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck.pop();
            L(s, tr`👁 Feedback: ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Feedback');
            if (deckRevealed(s, a.pid, [id], 'Feedback', { k: '33045:after', a: { ...a, id } })) return; FX[33045].k.after(s, { ...a, id, ids: [id] }); },
        after: (s, a) => { if (!a.ids.length) return; const p = me(s, a.pid); p.deck.push(a.id);   // bleibt oben, bis entschieden
            if ((cdOf(a).cost || 0) !== a.cost) return;
            yesNo(s, a.pid, tr`Feedback: ${CARDS[a.id].name} auf die Hand nehmen?`, 'Feedback', '33045:take', a, true); },
        take: (s, a, v) => { const p = me(s, a.pid); if (!v || p.deck[p.deck.length - 1] !== a.id) return; p.deck.pop(); p.hand.push(makeCardInst(a.id, false, a.pid)); L(s, tr`Feedback: ${CARDS[a.id].name} kommt auf die Hand.`, '', a.pid); } } };
// Soulbond: "Attach to target Demon ally. Ongoing: If your hero would be dealt damage, it's dealt to attached ally instead."
FX[33054] = { slots: slotAlly(tr('Ziel: Demon-Ally'), false, { filter: c => hasType(c, 'Demon') }), resolve: attachTo16,
    aura: { redirect: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && src.attachedTo && findCharacter(s, src.attachedTo) ? src.attachedTo : null } };
// Legacy of the Horde: "Ongoing: If a friendly hero or ally would deal damage, it deals double that much instead. If a friendly hero or ally would be dealt damage, prevent half that damage, rounded up."
FX[33065] = { aura: { dmgDbl: (s, src, sp, from) => from && isChar(from) && friendOf(s, from, sp) ? 1 : 0,
    prevent: (s, src, sp, t, from, o, amt) => isChar(t) && friendOf(s, t, sp) ? Math.ceil(amt / 2) : 0 } };
// Warden Maiev: "Haste X, where X is the highest cost among allies you controlled that dealt damage to an opposing hero this turn." (allyHitHero merkt die Kosten, engine.js)
FX[33092] = { selfCost: (s, pid) => -Math.max(0, ...pes(s, pid, 'allyHitHero').map(m => m.cost || 0)) };
// Joru the Blinding Light: "Discard a card >>> Remove this ally from the game. At end of turn, its owner puts it into play. (It enters play ready and undamaged.)"
FX[33104] = { powers: [{ key: 'joru', label: tr('Karte abwerfen: Joru verlässt das Spiel bis Zugende'), canUse: (s, pid) => me(s, pid).hand.length > 0 || tr('Keine Karte auf der Hand'),
        payExtra: (s, it) => { const p = me(s, it.pl); ask(s, { pid: it.pl, prompt: tr('Joru: Karte abwerfen'), src: 'Joru the Blinding Light', opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -cardHandValue(s, p, c) })), k: 'E:discardCostDo', a: {} }); },
        resolve: (s, it) => { const c = findCharacter(s, it.src); if (!c) return; const owner = c.owner || it.pl; if (removeFromGame(s, c) === false) return; addPE(s, owner, { k: 'joru34', uid: c.uid }); } }] };
onEvt('endOfTurn', (s) => { for (const m of pes(s, null, 'joru34')) { s.pe.splice(s.pe.indexOf(m), 1); pushTrig(s, m.pid, 33104, [{ op: 'trig', id: 33104, k: 'back', a: { pid: m.pid, uid: m.uid } }]); } });
FX[33104].k = { back: (s, a) => { const l = locate(s, a.uid); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); resetInst(l.c); putIntoPlay(s, l.c, a.pid); } };
// Anub'arak, The Traitor King: "[Basic] (2), Remove six cards in a graveyard from the game >>> Put Anub'arak from your graveyard into play."
// pid: wer die Kosten zahlt – beim Bezahlen löst noch nichts auf, der Boss-Schutz (R101.3c) braucht ihn trotzdem
const anubGy34 = (s, src, pid) => { const keep = s.resolvingPl; s.resolvingPl = pid; try { return anubGys34(s, src); } finally { s.resolvingPl = keep; } };
const anubGys34 = (s, src) => allPl(s).filter(p => !gyLocked(s, p.id) && p.graveyard.filter(c => !src || c.uid !== src.uid).length >= 6);
FX[33121] = { powers: [{ key: 'anub', label: tr('Sechs Karten eines Friedhofs entfernen: zurück ins Spiel'), cost: 2, basic: true, fromGy: true,
        canUse: (s, pid, src) => anubGy34(s, src, pid).length > 0 || tr('Kein Friedhof mit sechs anderen Karten'),
        payExtra: (s, it) => { const l = anubGy34(s, findCharacter(s, it.src) || { uid: it.src }, it.pl);
            ask(s, { pid: it.pl, prompt: tr("Anub'arak: aus welchem Friedhof sechs Karten entfernen?"), src: "Anub'arak, The Traitor King", opts: l.map(p => ({ label: p.hero.name, v: p.id, plV: 1, ai: p.id === it.pl ? 0 : 1 })), k: '33121:gy', a: { src: it.src, n: 6 } }); } }],
    k: { gy: (s, a, v) => FX[33121].k.pick(s, { ...a, gpid: v }),
        pick: (s, a) => { if (a.n <= 0) { finishPrep(s); return; } const p = me(s, a.gpid), l = p.graveyard.filter(c => c.uid !== a.src); if (!l.length) { finishPrep(s); return; }
            ask(s, { pid: s.chainPrep.pl, prompt: tr`Anub'arak: Karte aus dem Friedhof entfernen (noch ${a.n})`, src: "Anub'arak, The Traitor King", opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: s.chainPrep.pl === a.gpid ? -(c.cost || 0) : (c.cost || 0) })), k: '33121:rm', a }); },
        rm: (s, a, v) => { const l = locate(s, v); if (l && l.zone === 'graveyard') { const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); p.removed.push(l.c); } FX[33121].k.pick(s, { ...a, n: a.n - 1 }); } } };
FX[33121].powers[0].resolve = (s, it) => { if (gyCard(s, it.src)) fromGyToPlay(s, it.src, it.pl); };
// Cult Master Kel'Thuzad: "[Basic] (1) >>> Target player puts the top card of his deck into his graveyard. [Basic] (2) >>> You may play target ally in a graveyard this turn."
FX[33126] = { powers: [{ key: 'kt1', label: tr('Ziel-Spieler legt die oberste Karte in den Friedhof'), cost: 1, basic: true, modes: playerModes(-1, 1),
        resolve: (s, it) => { const p = me(s, it.mode); if (!deckN(s, p)) return; p.graveyard.push(makeCardInst(p.deck.pop(), false, p.id)); L(s, tr`${p.hero.name} legt die oberste Karte in den Friedhof.`); } },
    { key: 'kt2', label: tr('Ally in einem Friedhof in diesem Zug spielbar'), cost: 2, basic: true,
        slots: (s, pid) => [{ label: tr('Ally in einem Friedhof'), cands: allPl(s).flatMap(p => gyCands(s, p.id, c => isAllyCard(CARDS[c.id]))), harm: false }],
        resolve: (s, it) => { const u = T(it)[0]; if (u) addPE(s, it.pl, { k: 'gyPlayUid', uid: u }); } }] };
['33045', '33054', '33065', '33092', '33104', '33121', '33126'].forEach(id => delete CARD_ISSUES[id]);
// ---------------------------------------------------------------- Goblin Tinker, Waffen, Mulgore
// Goblin Tinker: "Time is Money <p> [Basic] (1), [Activate] >>> 1 fire damage to target hero or ally. <p> [Basic] (1), [Activate] >>> Draw a card, then choose and discard a card.
// <p> [Basic] (1), [Activate] >>> Ready another target card. <p> [Basic] (1) >>> Ready this ally."
const readyAny34 = (s, uid) => { for (const p of allPl(s)) { const r = p.resources.find(x => x.card.uid === uid); if (r) { r.exhausted = false; return; } } readyCard(s, findCharacter(s, uid)); };
FX[33163] = { aura: TIM16.aura, powers: [
    actPow('tink1', tr('1 Feuerschaden an Ziel-Held oder -Ally'), { cost: 1, basic: true, slots: slotChar(tr('Ziel-Held oder -Ally'), true),
        resolve: (s, it) => { const t = T(it)[0]; if (t && findCharacter(s, it.src)) dealDamage(s, { src: it.src, tgt: t, amt: 1, dt: 'Fire' }); } }),
    actPow('tink2', tr('Ziehe 1, dann wirf 1 ab'), { cost: 1, basic: true, resolve: (s, it) => { drawCards(s, me(s, it.pl), 1); q(s, { op: 'call', k: 'E:discard', a: { pid: it.pl, n: 1, src: 'Goblin Tinker' } }); } }),
    actPow('tink3', tr('Andere Ziel-Karte bereit machen'), { cost: 1, basic: true,
        slots: (s, pid, src) => [{ label: tr('Andere Ziel-Karte'), cands: [...targetCands(s, pid, { char: true, equipment: true, ability: true }).filter(u => !src || u !== src.uid), ...allResCands(s)], harm: false, ai: u => { const l = locate(s, u); return l && l.pid === pid ? 2 : -2; } }],
        resolve: (s, it) => { const u = T(it)[0]; if (u && u !== it.src) readyAny34(s, u); } }),
    { key: 'tink4', label: tr('Goblin Tinker bereit machen'), cost: 1, basic: true, canUse: (s, pid, src) => (src && src.exhausted) || tr('Nicht erschöpft'), resolve: (s, it) => { const c = findCharacter(s, it.src); if (c) readyCard(s, c); } }] };
// Corrupted Ashbringer: "enters play with three corruption counters. When you strike with this weapon, choose and destroy a card you control for each corruption counter on this weapon,
// then remove a corruption counter. While this weapon has no corruption counters, its damage type is [Holy] and it has Invincible."
const ashClean34 = c => !((c.counters || {}).corruption > 0);
FX[33182] = { enterCounters: { corruption: 3 },
    aura: { wdt: (s, src, sp, w) => w.uid === src.uid && ashClean34(src) ? 'Holy' : null,
        kw: (s, src, sp, c, k) => c.uid === src.uid && ashClean34(src) && (k === 'cantLeave' || k === 'untargetable') },   // Invincible einer Waffe: kann das Spiel nicht verlassen, nicht Ziel sein
    on: { strike: (s, c, d, pid) => { if (d.pid === pid && d.weapon === c.uid) trig(s, { id: 33182, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; q(s, { op: 'call', k: '33182:pick', a: { ...a, n: (c.counters || {}).corruption || 0 } }); },
        pick: (s, a) => { if (a.n <= 0) { const c = findCharacter(s, a.uid); if (c && (c.counters || {}).corruption > 0) removeCounter(s, c, 'corruption', 1); return; }
            const p = me(s, a.pid), l = [...nonHeroCards(s, p), ...p.resources.map(r => r.card)]; if (!l.length) { FX[33182].k.pick(s, { ...a, n: 0 }); return; }
            ask(s, { pid: a.pid, prompt: tr`Corrupted Ashbringer: zerstöre eine eigene Karte (noch ${a.n})`, src: 'Corrupted Ashbringer', opts: l.map(c => { const lr = locate(s, c.uid); return { label: lr && lr.zone === 'resource' ? (lr.res.faceUp ? c.name : tr('Ressource (verdeckt)')) : c.name, v: c.uid, ai: -(c.cost || 0) - (c.uid === a.uid ? 50 : 0) }; }), k: '33182:do', a }); },
        do: (s, a, v) => { const l = v && locate(s, v); if (l) { if (l.zone === 'resource') destroyResource(s, v); else destroy(s, l.c); } q(s, { op: 'call', k: '33182:pick', a: { ...a, n: a.n - 1 } }); } } };
// Frostmourne: "When an ally you control is destroyed, add a +1 ATK counter to this weapon and your hero heals 3 damage from itself.
// When your hero deals combat damage to an opposing hero while undamaged, you may put target ally from your graveyard into play."
FX[33184] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.wasCtrl === pid && isAllyCard(CARDS[sn.id] || {})) trig(s, { id: 33184, k: 'grow', a: { pid, uid: c.uid } }); },
        dmg: (s, c, d, pid) => { const h = heroOf(s, pid); if (d.combat && d.src === h.uid && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero' && !(h.damage > 0)) trig(s, { id: 33184, k: 'rise', a: { pid } }); } },
    k: { grow: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'atk1', 1); const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 3); },
        rise: (s, a) => mayPick(s, a.pid, tr('Frostmourne: Ally aus deinem Friedhof ins Spiel bringen?'), 'Frostmourne', gyCands(s, a.pid, c => isAllyCard(CARDS[c.id])), '33184:put', a, u => ((gyCard(s, u) || {}).c || {}).cost || 0),
        put: (s, a, v) => { if (v && gyCard(s, v)) fromGyToPlay(s, v, a.pid); } } };
// Rod of Necromancy: "When this weapon enters play, remove all allies in your graveyard from the game. At the start of your turn, choose an ally removed this way at random and put it into your hand."
FX[33186] = { enter: (s, c, pid) => trig(s, { id: 33186, k: 'rm', a: { pid, uid: c.uid } }),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33186, k: 'back', a: { pid, uid: c.uid } }); } },
    k: { rm: (s, a) => { const p = me(s, a.pid), c = findCharacter(s, a.uid); if (gyLocked(s, a.pid)) return; const l = p.graveyard.filter(x => isAllyCard(CARDS[x.id]));
            l.forEach(x => { p.graveyard.splice(p.graveyard.indexOf(x), 1); p.removed.push(x); }); if (c) c.rod34 = [...(c.rod34 || []), ...l.map(x => x.uid)];
            if (l.length) L(s, tr`Rod of Necromancy: ${l.length} Allies aus dem Friedhof entfernt.`, '', a.pid); },
        back: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const l = (c.rod34 || []).map(u => locate(s, u)).filter(x => x && x.zone === 'removed'); if (!l.length) return;
            const x = l[Math.floor(Math.random() * l.length)], p = me(s, x.pid); p.removed.splice(p.removed.indexOf(x.c), 1); resetInst(x.c); me(s, a.pid).hand.push(x.c); c.rod34 = c.rod34.filter(u => u !== x.c.uid);
            L(s, tr`Rod of Necromancy: ${x.c.name} kommt auf die Hand.`, '', a.pid); } } };
// Mulgore: "Tribe: When a Tauren ally enters play under your control, add a spirit counter to this location. <p> [Activate], Remove three spirit counters from this location >>>
// Tauren allies in your hand are Instant this turn until you play a Tauren ally."
FX[33197] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && ctrlOf(s, a) === pid && hasType(a, 'Tauren')) trig(s, { id: 33197, k: 'add', a: { uid: c.uid } }); } },
    k: { add: (s, a) => { const c = locate(s, a.uid); if (c) addCounter(s, c.c, 'spirit', 1); } },
    powers: [actPow('mulgore', tr('Tauren-Allies auf der Hand sind Instant'), { canUse: (s, pid, src) => ((src && (src.counters || {}).spirit) || 0) >= 3 || tr('Weniger als drei Geist-Zähler'),
        selfCost: (s, it, src) => removeCounter(s, src, 'spirit', 3), resolve: (s, it) => addPE(s, it.pl, { k: 'typeInstant', t: 'Tauren', turn: s.turn }) })] };
onEvt('cardPlayed', (s, d) => { if (!d.card || !isAllyCard(d.card) || !hasType(d.card, 'Tauren')) return; for (const m of pes(s, d.pid, 'typeInstant')) if (m.t === 'Tauren') s.pe.splice(s.pe.indexOf(m), 1); });
['33163', '33182', '33184', '33186', '33197'].forEach(id => delete CARD_ISSUES[id]);
// ---------------------------------------------------------------- Unleash the Beasts, Splintered Thought, Muradin, Cairne, Emora, Howling Blast, Power Word: Bravery
// Unleash the Beasts: "Ongoing: When this ability enters play, reveal the top five cards of your deck. Put any number of revealed Pet and/or Beast allies into play, and the rest on
// the bottom of your deck. <p> You can control any number of Pets. <p> Pet and Beast allies you control have Ferocity and Smash."
const petBeast34 = c => isAllyCard(c) && (c.isPet || hasType(c, 'Beast'));
FX[33020] = { enterTrig: (s, c, pid) => trig(s, { id: 33020, k: 'rev', a: { pid } }),
    aura: { tagLimit: (s, src, sp, pid, t) => pid === sp && t === 'Pet' ? 1000 : 0,
        kw: (s, src, sp, c, k) => (k === 'ferocity' || k === 'smash') && isAllyLike(c) && ctrlOf(s, c) === sp && (c.isPet || hasType(c, 'Beast')) },
    k: { rev: (s, a) => { const p = me(s, a.pid), n = Math.min(5, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
            L(s, tr`👁 Unleash the Beasts: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, a.pid, ids, 'Unleash the Beasts');
            if (deckRevealed(s, a.pid, ids, 'Unleash the Beasts', { k: '33020:pick', a: { pid: a.pid, taken: [] } })) return; FX[33020].k.pick(s, { pid: a.pid, ids, taken: [] }); },
        pick: (s, a) => { const ok = a.ids.map((id, i) => ({ id, i })).filter(x => !a.taken.includes(x.i) && petBeast34(CARDS[x.id]));
            if (!ok.length) { FX[33020].k.done(s, a); return; }
            ask(s, { pid: a.pid, prompt: tr('Unleash the Beasts: Pet/Beast-Ally ins Spiel bringen?'), src: 'Unleash the Beasts', opts: [...ok.map(x => ({ label: CARDS[x.id].name, v: x.i + 1, card: x.id, ai: (cdOf(x).cost || 0) + 1 })), { label: tr('Keinen weiteren'), v: 0, ai: 0 }], k: '33020:take', a }); },
        take: (s, a, v) => { if (!v) { FX[33020].k.done(s, a); return; } FX[33020].k.pick(s, { ...a, taken: [...a.taken, v - 1] }); },
        done: (s, a) => { a.taken.forEach(i => putIntoPlay(s, makeCardInst(a.ids[i], false, a.pid), a.pid)); putBottom(s, a.pid, a.ids.filter((x, i) => !a.taken.includes(i))); } } };
// Splintered Thought: "Remove the top X cards of target opponent's deck from the game. You may put an ally with cost X or less removed this way into play under your control."
FX[33037] = { xRange: () => ({ min: 0, max: 20 }), modes: (s, pid) => foePids(s, pid).map(i => ({ label: me(s, i).hero.name, v: i, plFoe: true, ai: 1 })),
    resolve: (s, it) => { const o = me(s, it.mode), x = it.x || 0, n = Math.min(x, deckN(s, o)); if (!n) return; s._hidden = true;
        const got = o.deck.splice(o.deck.length - n, n).reverse().map(id => { const c = makeCardInst(id, false, o.id); o.removed.push(c); return c; });
        L(s, tr`Splintered Thought: ${got.map(c => c.name).join(', ')} aus dem Spiel entfernt.`, '', it.pl); fxReveal(s, o.id, got, 'Splintered Thought', 'removed');
        const ok = got.filter(c => isAllyCard(CARDS[c.id]) && (c.cost || 0) <= x).map(c => c.uid);
        if (ok.length) mayPick(s, it.pl, tr('Splintered Thought: Ally ins Spiel bringen?'), 'Splintered Thought', ok, '33037:put', { pid: it.pl }, u => (findCharacter(s, u) || {}).cost || 0); },
    k: { put: (s, a, v) => { const l = v && locate(s, v); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); resetInst(l.c); putIntoPlay(s, l.c, a.pid); } } };
// Muradin, Bronzebeard Adventurer: "Protector. Once per game: [Basic] (5), Say "For Khaz Modan!" >>> Muradin has +4 / +4, Smash, and Spellshield, until he leaves play."
FX[33089] = { powers: [{ key: 'khaz', label: tr('Einmal je Partie: +4/+4, Smash, Spellshield'), cost: 5, basic: true,
        canUse: (s, pid) => (me(s, pid).og34 || {})[33089] ? tr('Einmal je Partie: schon genutzt') : true,
        selfCost: (s, it) => { const p = me(s, it.pl); p.og34 = { ...(p.og34 || {}), 33089: true }; L(s, 'Muradin: "For Khaz Modan!"', '', it.pl); },
        resolve: (s, it) => { const c = findCharacter(s, it.src); if (!c) return; addTM(c, { k: 'atk', v: 4 }); addTM(c, { k: 'hp', v: 4 }); addTM(c, { k: 'smash' }); addTM(c, { k: 'spellshield' }); } }] };
// High Chieftain Cairne Bloodhoof: "Protector. Cairne enters play with an ankh counter. If Cairne would be destroyed, you may remove an ankh counter from him. If you do,
// remove all damage from Cairne instead. Each ally you control has +X ATK, where X is its [Health]."  (Ersatz wie Drom'kor, cardfx25.js: LEAVE_BLOCK)
FX[33102] = { enterCounters: { ankh: 1 }, aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? hpOf(s, c) : 0 },
    k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; yesNo(s, a.pid, tr('Cairne: Ankh-Zähler entfernen und allen Schaden entfernen statt zerstört zu werden?'), 'High Chieftain Cairne Bloodhoof', '33102:do', a, true); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; if (!v || !((c.counters || {}).ankh > 0)) { leavePlay(s, c, 'graveyard', { ...a.info, cairne34: true }); return; }
            removeCounter(s, c, 'ankh', 1); c.damage = 0; L(s, tr`Cairne: Ankh-Zähler entfernt – aller Schaden entfernt statt zerstört.`, '', a.pid); } } };
LEAVE_BLOCK.push((s, c, dest, info) => { if (c.id !== 33102 || !info || !info.destroyed || info.cairne34 || !((c.counters || {}).ankh > 0) || !active(s, c)) return false; const pid = ctrlOf(s, c); if (!pid) return false;
    q(s, { op: 'call', k: '33102:ask', a: { pid, uid: c.uid, info } }); return true; });
// Emora Delwin: "[Activate] >>> This turn, target ally can't attack or protect, loses and can't have powers, and is also a Sheep." (wie Kirtonos-Schaf 7018)
FX[33078] = { powers: [actPow('emora', tr('Ziel-Ally: kein Angriff/Schutz, keine Kräfte (Schaf)'), { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; ['cantAttack', 'cantProtect', 'noPowers'].forEach(k => addTM(t, { k, turn: s.turn })); addTM(t, { k: 'alsoType', v: 'Sheep', turn: s.turn }); } })] };
// Howling Blast: "Your hero deals X frost damage divided as you choose to any number of target heroes and/or allies. Each opponent pays (1) more to play allies this turn
// for each damage dealt this way to a hero he controls."
FX[33004] = { xRange: () => ({ min: 1, max: 20 }), slots: (s, pid, c, ctx) => [{ label: tr`Ziele (verteile ${ctx.x || 'X'} Frostschaden)`, cands: targetCands(s, pid, { char: true }), min: 1, max: Math.max(1, ctx.x || 1), harm: true }],
    addCost: (s, it) => divideAddCost((s2, it2) => it2.x || 0)(s, it),
    resolve: (s, it) => T(it).forEach(u => { const t = findCharacter(s, u), n = (it.extra.div || {})[u] || 0; if (!t || !n) return; const hp = t.type === 'Hero' ? ctrlOf(s, t) : null;
        heroDmg(s, it.pl, u, n, 'Frost', hp && isFoePid(s, it.pl, hp) ? { after: { k: '33004:tax', a: { pid: hp } } } : {}); }),
    k: { tax: (s, a) => { if (a.dealt > 0) addPE(s, a.pid, { k: 'allyTax34', v: a.dealt }); } } };
// Steuer "pays (1) more to play allies this turn" als Spieler-Effekt – gilt auch, wenn Howling Blast längst im Friedhof liegt
COST_MODS.push((s, pid, card) => isAllyCard(card) ? pes(s, pid, 'allyTax34').reduce((n, m) => n + m.v, 0) : 0);
// Power Word: Bravery: "Ongoing: Double the [Health] of all friendly allies."
HP_MULT.push((s, c) => { if (!isAllyLike(c)) return 1; const pid = ctrlOf(s, c); if (!pid) return 1; let f = 1;
    for (const p of allPl(s)) if (isFriendPid(s, p.id, pid)) for (const o of p.ongoing || []) if (o.id === 33034 && active(s, o)) f *= 2; return f; });
FX[33034] = {};
['33020', '33037', '33089', '33102', '33078', '33004', '33034'].forEach(id => delete CARD_ISSUES[id]);
// ---------------------------------------------------------------- Benennen, Rassenwahl, Kopien
// Naisha: "As this ally enters play, name a card. Opponents can't play cards with that name."
FX[33090] = { asEnters: (s, it) => ask(s, { pid: it.pl, prompt: tr('Naisha: Karte benennen'), src: 'Naisha', opts: nameOptions(s, it.pl, c => c.type !== 'Hero' && c.type !== 'Quest' && c.type !== 'Location'), k: '33090:set', a: { it } }),
    k: { set: (s, a, v) => { if (v) L(s, tr`Naisha: ${v} benannt.`, '', a.it.pl); q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: { named34: v || null } } }); } },
    aura: { noPlay: (s, src, sp, pid, card) => src.named34 && card.name === src.named34 && isFoePid(s, sp, pid) ? tr`${card.name} wurde von Naisha benannt` : null } };
// Rokhan: "As Rokhan enters play, name a card. Opposing cards in play with that name lose and can't have powers."
FX[33109] = { asEnters: (s, it) => ask(s, { pid: it.pl, prompt: tr('Rokhan: Karte benennen'), src: 'Rokhan', opts: nameOptions(s, it.pl, c => c.type !== 'Quest'), k: '33109:set', a: { it } }),
    k: { set: (s, a, v) => { if (v) L(s, tr`Rokhan: ${v} benannt.`, '', a.it.pl); q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: { named34: v || null } } }); } } };
let ROKHAN34 = false;   // Schutz gegen Rekursion (zwei Rokhans, die "Rokhan" benennen)
NO_POWERS.push((s, c) => { if (ROKHAN34 || !c || !c.name) return false; const cp = ctrlOf(s, c); if (!cp) return false;
    ROKHAN34 = true; try { for (const p of allPl(s)) if (isFoePid(s, p.id, cp)) for (const r of p.allies) if (r.id === 33109 && r.named34 === c.name && activeNow(s, r)) return true; } finally { ROKHAN34 = false; } return false; });
// Rassenwahl beim Eintreten: "choose "Demon," a [Horde] race, or an [Alliance] race" (Belt of Giant Strength, Robe of the Magi)
const RACE_OPTS34 = ['Demon', ...RACES25];
const chooseRace34 = id => ({ enter: (s, c, pid) => trig(s, { id, k: 'race', a: { pid, uid: c.uid } }),
    k: { race: (s, a) => ask(s, { pid: a.pid, prompt: tr`${CARDS[id].name}: Rasse wählen`, src: CARDS[id].name, opts: RACE_OPTS34.map(r => ({ label: r, v: r, ai: ownAllies20(s, a.pid, c => hasType(c, r)).length + me(s, a.pid).hand.filter(c => isAllyCard(c) && hasType(c, r)).length / 2 })), k: id + ':set', a }),
        set: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) { c.race34 = v; L(s, tr`${c.name}: ${v} gewählt.`, '', a.pid); } } } });
// Belt of Giant Strength: "Allies you control of the chosen race have +2 [Health]. Your hero can protect allies you control of the chosen race."
FX[33166] = { ...chooseRace34(33166), aura: { hp: (s, src, sp, c) => src.race34 && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, src.race34) ? 2 : 0,
    protectFor: (s, src, sp, c, def) => !!src.race34 && c.uid === heroOf(s, sp).uid && isAllyLike(def) && ctrlOf(s, def) === sp && hasType(def, src.race34) } };
// Robe of the Magi: "When you play a non-Ongoing ability, if you control two or more allies of the chosen race, you may copy that ability."
FX[33172] = { ...chooseRace34(33172), on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && c.race34 && d.card && d.card.type === 'Ability' && !d.card.ongoing && ownAllies20(s, pid, x => hasType(x, c.race34)).length >= 2) trig(s, { id: 33172, k: 'ask', a: { pid, uid: c.uid, card: d.card.uid } }); } } };
FX[33172].k.ask = (s, a) => { const c = findCharacter(s, a.uid); if (!c || !c.race34 || ownAllies20(s, a.pid, x => hasType(x, c.race34)).length < 2) return; if ((s.chain || []).some(i => i.kind === 'card' && i.card && i.card.uid === a.card)) yesNo(s, a.pid, tr('Robe of the Magi: die Fähigkeit kopieren?'), 'Robe of the Magi', '33172:do', a, true); };
FX[33172].k.do = (s, a, v) => { if (v) copyChainCard(s, a.pid, a.card, 'Robe of the Magi'); };
// Lunar Barrage: "When you play this ability, you may exhaust any number of Ongoing abilities you control. Copy this ability for each ability you exhausted this way.
// Your hero deals 2 arcane damage to target hero or ally."
FX[33011] = { slots: slotChar(tr('Ziel-Held oder -Ally'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Arcane'); },
    k: { next: (s, a) => { const l = (me(s, a.pid).ongoing || []).filter(o => !o.exhausted && !a.done.includes(o.uid));
            if (!l.length) { FX[33011].k.copy(s, a); return; }
            ask(s, { pid: a.pid, prompt: tr`Lunar Barrage: Ongoing-Fähigkeit erschöpfen (${a.n} gewählt)?`, src: 'Lunar Barrage', opts: [...l.map(o => ({ label: o.name, v: o.uid, card: o.id, ai: 1 })), { label: tr('Keine weitere'), v: 0, ai: 0 }], k: '33011:ex', a }); },
        ex: (s, a, v) => { const o = v && findCharacter(s, v); if (!o) { FX[33011].k.copy(s, a); return; } exhaust(s, o); FX[33011].k.next(s, { ...a, n: a.n + 1, done: [...a.done, v] }); },
        copy: (s, a) => { for (let i = 0; i < a.n; i++) copyChainCard(s, a.pid, a.card, 'Lunar Barrage'); } } };
onEvt('cardPlayed', (s, d) => { if (d.card && d.card.id === 33011 && !d.card.isCopy) pushTrig(s, d.pid, 33011, [{ op: 'call', k: '33011:next', a: { pid: d.pid, card: d.card.uid, n: 0, done: [] } }]); });
['33090', '33109', '33166', '33172', '33011'].forEach(id => delete CARD_ISSUES[id]);
// Call of Yogg-Saron: "Monster Hero Required. Attach to target hero. Its controller searches his hand and deck for four cards, removes them from the game face down, and puts the
// remaining cards into his graveyard. Ongoing: If attached hero's controller would draw a card, he puts a card removed this way into his hand instead. If he can't, destroy his hero."
// Die vier Karten merkt sich der Spieler (p.ys34 = uids); Ersatz fürs Ziehen über DRAW_REPLACE (engine.js), die Wahl der Karte folgt direkt danach.
FX[33063] = { slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { attachTo16(s, it); const t = T1(s, it); if (!t) return; const tp = ctrlOf(s, t);
        me(s, tp).ys34 = []; q(s, { op: 'call', k: '33063:pick', a: { tp, n: 4 } }); },
    k: { pick: (s, a) => { const p = me(s, a.tp); if (a.n <= 0 || (!p.hand.length && !p.deck.length)) { FX[33063].k.rest(s, a); return; } s._hidden = true;
            const opts = [...p.hand.map(c => ({ label: c.name + tr(' (Hand)'), v: 'h:' + c.uid, card: c.id, ai: cardHandValue(s, p, c) })),
                ...[...new Set(p.deck)].map(id => ({ label: CARDS[id].name + tr(' (Deck)'), v: 'd:' + id, card: id, ai: (CARDS[id].cost || 0) }))];
            ask(s, { pid: a.tp, prompt: tr`Call of Yogg-Saron: Karte verdeckt aus dem Spiel entfernen (noch ${a.n})`, src: 'Call of Yogg-Saron', opts, k: '33063:rm', a }); },
        rm: (s, a, v) => { const p = me(s, a.tp); let c = null;
            if (String(v).startsWith('h:')) { const i = p.hand.findIndex(x => x.uid === v.slice(2)); if (i >= 0) c = p.hand.splice(i, 1)[0]; }
            else if (String(v).startsWith('d:')) { const i = p.deck.lastIndexOf(+v.slice(2)); if (i >= 0) c = makeCardInst(p.deck.splice(i, 1)[0], false, a.tp); }
            if (c) { c.faceDown = true; p.removed.push(c); (p.ys34 = p.ys34 || []).push(c.uid); }
            FX[33063].k.pick(s, { ...a, n: a.n - 1 }); },
        rest: (s, a) => { const p = me(s, a.tp), n = p.hand.length + p.deck.length;
            p.hand.splice(0).forEach(c => p.graveyard.push(c)); p.deck.splice(0).forEach(id => p.graveyard.push(makeCardInst(id, false, a.tp)));
            L(s, tr`Call of Yogg-Saron: ${p.hero.name} legt ${n} Karten in den Friedhof.`, '', a.tp); },
        take: (s, a, v) => { const p = me(s, a.pid), i = p.removed.findIndex(c => c.uid === v); if (i < 0) return; const c = p.removed.splice(i, 1)[0]; delete c.faceDown; p.hand.push(c);
            p.ys34 = (p.ys34 || []).filter(u => u !== v); L(s, tr`Call of Yogg-Saron: ${p.hero.name} nimmt eine entfernte Karte auf die Hand.`, '', a.pid); } } };
DRAW_REPLACE.push((s, p) => { if (!allPl(s).some(o => (o.ongoing || []).some(x => x.id === 33063 && x.attachedTo === p.hero.uid && active(s, x)))) return false;
    const l = (p.ys34 || []).filter(u => p.removed.some(c => c.uid === u));
    if (!l.length) { L(s, tr`Call of Yogg-Saron: ${p.hero.name} kann keine entfernte Karte nehmen – der Held wird zerstört.`, '', p.id); destroy(s, p.hero); return true; }
    const cards = l.map(u => p.removed.find(c => c.uid === u));
    if (cards.length === 1) FX[33063].k.take(s, { pid: p.id }, cards[0].uid);
    else ask(s, { pid: p.id, prompt: tr('Call of Yogg-Saron: entfernte Karte auf die Hand nehmen (statt zu ziehen)'), src: 'Call of Yogg-Saron', show: cards.map(c => c.id), opts: cards.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: cardHandValue(s, p, c) })), k: '33063:take', a: { pid: p.id } });
    return true; });
delete CARD_ISSUES[33063];
// ---- Ende Paket M ----





// ================================================================ Paket A: Fähigkeiten
// ---- Paket A: Verhalten (FX) ab hier ----

// Gravebound (CR 701.6): attached ally gains Assault 3; when destroyed create Ghoul token
FX[33003] = { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { it.attachTo = T(it)[0]; },
    aura: { atk: (s, src, sp, c, ctx) => c.uid === src.attachedTo && !!(ctx && ctx.attacking) ? 3 : 0 } };
DESTROY_PRE.push((s, c) => { if (!isAllyLike(c)) return; for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === 33003 && o.attachedTo === c.uid && active(s, o)) pushTrig(s, ctrlOf(s, o) || p.id, 33003, [{ op: 'call', k: '33003:tok', a: { pid: ctrlOf(s, o) || p.id } }]); });
FX[33003].k = { tok: (s, a) => { if (a.pid !== undefined) makeToken(s, 33501, a.pid); } };

// Numbing Cold: interrupt target card if it has the same name as a card in its controller's graveyard
FX[33005] = { slots: (s, pid) => [{ label: tr('Zielkarte auf der Kette'), cands: (s.chain || []).filter(it => it.kind === 'card' && it.card).map(it => it.card.uid), harm: true, ai: () => 5 }],
    resolve: (s, it) => { const u = T(it)[0]; const t = (s.chain || []).find(x => x.card && x.card.uid === u); if (t && t.pl) { const p = me(s, t.pl); if (p && (p.graveyard || []).some(g => g.name === t.card.name)) t.interrupted = true; } } };

// Rune of Vengeance: attach to weapon you control, remove target ally in graveyard from game; attached weapon has +ATK equal to removed ally's ATK
FX[33006] = { slots: (s, pid) => [
        { label: tr('Zielwaffe, die du kontrollierst'), cands: targetCands(s, pid, { weapon: true, side: 'friendly' }), harm: false },
        { label: tr('Ziel-Ally in einem Friedhof'), cands: allPl(s).flatMap(p => (p && p.graveyard ? p.graveyard : []).filter(g => isAllyCard(g)).map(g => g.uid)), harm: false, ai: u => { const l = gyCard(s, u); return l ? (l.c.atk || 0) : 0; } }
    ],
    resolve: (s, it) => { const w = T(it, 0)[0]; const g = T(it, 1)[0]; it.attachTo = w; if (g) { const l = gyCard(s, g); if (l) { const atk = l.c.atk || 0; it.card.runeAtk = atk; { const lp = me(s, l.pid); lp.graveyard.splice(lp.graveyard.indexOf(l.c), 1); lp.removed.push(l.c); } L(s, tr`${l.c.name} wird aus dem Spiel entfernt.`, '', it.pl); } } },
    aura: { watk: (s, src, sp, w) => w.uid === src.attachedTo ? (src.runeAtk || 0) : 0 } };

// Vilegut: Protector (data) + has +1/+1 for each ally in opposing graveyards
FX[33007] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? foePids(s, sp).reduce((n, pid) => { const p = me(s, pid); return n + ((p && p.graveyard) ? p.graveyard.filter(x => isAllyCard(x)).length : 0); }, 0) : 0,
    hp:  (s, src, sp, c) => c.uid === src.uid ? foePids(s, sp).reduce((n, pid) => { const p = me(s, pid); return n + ((p && p.graveyard) ? p.graveyard.filter(x => isAllyCard(x)).length : 0); }, 0) : 0 } };

// Agile Cat Form (CR 702): your hero has Assault 1
FX[33009] = { aura: { atk: (s, src, sp, c, ctx) => c.type === 'Hero' && c.uid === heroOf(s, sp).uid && !!(ctx && ctx.attacking) ? 1 : 0 } };

// Blood in the Water: when your hero deals combat damage to a hero add frenzy counter; hero has Assault 1 per frenzy counter
FX[33010] = { on: { dmg: (s, c, d, pid) => { if (d.combat && d.spid === pid && d.amt > 0) { const src = d.src && findCharacter(s, d.src); const tgt = findCharacter(s, d.tgt); if (src && src.type === 'Hero' && src.uid === heroOf(s, pid).uid && tgt && tgt.type === 'Hero') trig(s, { id: 33010, k: 'add', a: { uid: c.uid } }); } } },
    k: { add: (s, a) => addCounter(s, findCharacter(s, a.uid), 'frenzy', 1) },
    aura: { atk: (s, src, sp, c, ctx) => c.type === 'Hero' && c.uid === heroOf(s, sp).uid && !!(ctx && ctx.attacking) ? ((src.counters || {}).frenzy || 0) : 0 } };

// Nurture: attach hero/ally; hero gets Mend 2, ally gets +2/+2; when attached destroyed may return this ability from owner's graveyard to play under your control attached
FX[33012] = { slots: (s, pid) => [{ label: tr('Ziel-Held oder Ally'), cands: targetCands(s, pid, { char: true }), harm: false }],
    resolve: (s, it) => { it.attachTo = T(it)[0]; },
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo && isAllyLike(c) ? 2 : 0,
            hp:  (s, src, sp, c) => c.uid === src.attachedTo && isAllyLike(c) ? 2 : 0,
            mend: (s, src, sp, c) => c.uid === src.attachedTo && c.type === 'Hero' ? 2 : 0 } };
DESTROY_PRE.push((s, c) => { if (!isChar(c)) return; for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === 33012 && o.attachedTo === c.uid && active(s, o)) pushTrig(s, ctrlOf(s, o) || p.id, 33012, [{ op: 'trig', id: 33012, k: 'back', a: { pid: ctrlOf(s, o) || p.id, uid: o.uid } }]); });
FX[33012].k = { back: (s, a) => { const l = gyCard(s, a.uid); if (!l) return; mayPick(s, a.pid, tr('Nurture: ins Spiel bringen und an Held oder Ally anlegen?'), 'Nurture', targetCands(s, a.pid, { char: true }), '33012:do', a); },
    do: (s, a, v) => { if (!v) return; const l = gyCard(s, a.uid); if (!l) return; const c2 = l.c, lp = me(s, l.pid); lp.graveyard.splice(lp.graveyard.indexOf(c2), 1); resetInst(c2); abilityIntoPlay(s, c2, a.pid, { host: v }); L(s, tr`${c2.name} kommt ins Spiel.`, '', a.pid); } };

// Wild Harmony: choose one - 4 arcane damage to target hero or ally; or heal 4
FX[33014] = { modes: () => [{ label: tr('4 Arkanschaden an Held oder Ally'), v: 'dmg', ai: 4 }, { label: tr('4 heilen an Held oder Ally'), v: 'heal', ai: 2 }],
    slots: (s, pid, c, ctx) => [{ label: tr('Ziel-Held oder Ally'), cands: targetCands(s, pid, { char: true }), harm: ctx.mode !== 'heal' }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; if (it.mode === 'heal') heroHeal(s, it.pl, u, 4); else heroDmg(s, it.pl, u, 4, 'Arcane'); } };

// Dakota: Your hero can't be destroyed.
FX[33016] = { aura: { kw: (s, src, sp, c, k) => c.type === 'Hero' && c.uid === heroOf(s, sp).uid && k === 'indestructible' } };

// Disrupting Shot: deal 1 ranged damage to target hero or ally; if dealt damage to a hero this way, may interrupt an ability played by its controller
FX[33017] = { slots: slotChar(tr('Ziel-Held oder Ally'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; heroDmg(s, it.pl, u, 1, 'Ranged', { after: { k: '33017:chk', a: { pid: it.pl, uid: u } } }); },
    k: { chk: (s, a) => { if ((a.dealt || 0) <= 0) return; const t = findCharacter(s, a.uid); if (!t || t.type !== 'Hero') return; const opp = ctrlOf(s, t);
            const items = (s.chain || []).filter(x => x.kind === 'card' && x.card && x.card.type === 'Ability' && x.pl === opp);
            if (!items.length) return;
            const opts = items.map(x => ({ label: tr`${x.card.name} unterbrechen`, v: x.card.uid, ai: 5 })); opts.push({ label: tr('Nicht unterbrechen'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Disrupting Shot: Fähigkeit des Gegners unterbrechen?'), src: 'Disrupting Shot', opts, k: '33017:intr', a: {}, auto: false }); },
        intr: (s, a, v) => { if (!v) return; const x = (s.chain || []).find(i => i.card && i.card.uid === v); if (x) x.interrupted = true; } } };

// Arcane Breach: interrupt target ability, ally, or equipment. Draw a card.
FX[33021] = { slots: (s, pid) => [{ label: tr('Fähigkeit, Ally oder Ausrüstung auf der Kette'), cands: (s.chain || []).filter(it => it.kind === 'card' && it.card && ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(it.card.type)).map(it => it.card.uid), harm: true, ai: () => 5 }],
    resolve: (s, it) => { const u = T(it)[0]; const t = (s.chain || []).find(x => x.card && x.card.uid === u); if (t) t.interrupted = true; drawCards(s, me(s, it.pl), 1); } };

// Permafrost: at start of your turn, your hero deals 1 frost damage to each opposing hero for each ready non-hero card that its controller controls
FX[33024] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33024, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { foePids(s, a.pid).forEach(fp => { const p = me(s, fp); let n = 0;
            p.allies.forEach(x => { if (!x.exhausted) n++; });
            p.hero.weapons.forEach(x => { if (!x.exhausted) n++; });
            p.hero.armors.forEach(x => { if (!x.exhausted) n++; });
            (p.ongoing || []).forEach(x => { if (!x.exhausted) n++; });
            (p.resources || []).forEach(r => { if (r.card && !r.exhausted) n++; });
            if (n > 0) heroDmg(s, a.pid, heroOf(s, fp).uid, n, 'Frost'); }); } } };

// Phoenix: enters play deals 1 fire damage to each opposing hero and ally; while in graveyard when your hero deals fire damage you may return this to hand
FX[33025] = { enter: (s, c, pid) => trig(s, { id: 33025, k: 'boom', a: { pid, uid: c.uid } }),
    k: { boom: (s, a) => { const src = findCharacter(s, a.uid); opposingChars(s, a.pid).forEach(t => { if (src) dealDamage(s, { src: src.uid, tgt: t.uid, amt: 1, dt: 'Fire' }); else heroDmg(s, a.pid, t.uid, 1, 'Fire'); }); },
        rise: (s, a) => { const l = gyCard(s, a.uid); if (!l || l.c.id !== 33025) return; yesNo(s, a.pid, tr('Phoenix: aus dem Friedhof auf die Hand nehmen?'), 'Phoenix', '33025:do', a, true); },
        do: (s, a, v) => { if (v && gyCard(s, a.uid)) fromGyToHand(s, a.uid); } } };
onEvt('dmg', (s, d) => { if (d.amt <= 0) return; if (d.dt !== 'Fire' && d.dt2 !== 'Fire') return; const src = d.src && findCharacter(s, d.src); if (!src || src.type !== 'Hero') return; const p = getPlayer(s, d.spid); if (!p) return; for (const c of [...(p.graveyard || [])]) { if (c.id === 33025 && c.owner === p.id) pushTrig(s, p.id, 33025, [{ op: 'trig', id: 33025, k: 'rise', a: { pid: p.id, uid: c.uid } }], c.uid); } });

// Blaze of Light: 2 unpreventable holy damage to target ally; if Demon, remove from game instead
FX[33027] = { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (hasType(t, 'Demon')) { removeFromGame(s, t); return; } heroDmg(s, it.pl, t.uid, 2, 'Holy', { unprev: true }); } };

// Blinding Word: exhaust target hero; its controller can't play cards this turn
FX[33029] = { slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; exhaust(s, t); addPE(s, ctrlOf(s, t), { k: 'fangLock', turn: s.turn }); } };

// Heroic Bulwark: Armor you control have +3 DEF this turn
FX[33030] = { resolve: (s, it) => { me(s, it.pl).hero.armors.forEach(a => addTM(a, { k: 'def', v: 3, turn: s.turn })); } };

// Mass Redemption: put all allies from your graveyard into play
FX[33031] = { resolve: (s, it) => { const p = me(s, it.pl); if (!p) return; [...(p.graveyard || [])].filter(c => isAllyCard(c)).forEach(c => { if (gyCard(s, c.uid)) fromGyToPlay(s, c.uid, it.pl); }); } };

// Zealotry (Retribution): Heroes and weapons you control have Sentinel
FX[33032] = { aura: { kw: (s, src, sp, c, k) => { if (k !== 'sentinel') return false; if (c.type === 'Hero') return c.uid === heroOf(s, sp).uid; if (c.type === 'Weapon') return ctrlOf(s, c) === sp; return false; } } };

// Lightlance: 1 unpreventable holy damage to target hero or ally, or 5 if your hero is undamaged
FX[33033] = { slots: slotChar(tr('Ziel-Held oder Ally'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; const h = heroOf(s, it.pl); const n = (h.damage || 0) === 0 ? 5 : 1; heroDmg(s, it.pl, u, n, 'Holy', { unprev: true }); } };

// Soul Warding (Discipline): attached ally can't be destroyed
FX[33036] = { slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { it.attachTo = T(it)[0]; },
    aura: { kw: (s, src, sp, c, k) => c.uid === src.attachedTo && k === 'indestructible' } };

// Spook: target player puts an ally he controls into its owner's hand
FX[33038] = { modes: playerModes(-2, 2),
    resolve: (s, it) => { const pid = it.mode; const cands = alliesOf(me(s, pid)).map(c => c.uid); if (!cands.length) return;
        mustPick(s, pid, tr('Spook: Eigenen Ally auf die Hand zurückgeben'), 'Spook', cands, '33038:do', { pid }, u => { const c = findCharacter(s, u); return c ? (c.cost || 0) : 0; }); },
    k: { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) bounce(s, c); } } };

// Bounty Hunt: destroy target ally with cost <= number of allies you control
FX[33039] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true, filter: c => (c.cost || 0) <= alliesOf(me(s, pid)).length }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } };

// Savage Combat (Combat): this turn, when your hero deals combat damage to a hero, it also deals that much melee damage to each opposing ally
FX[33041] = { resolve: (s, it) => addPE(s, it.pl, { k: 'savage41', turn: s.turn }) };
onEvt('dmg', (s, d) => { if (!d.combat || d.amt <= 0) return; const src = d.src && findCharacter(s, d.src); if (!src || src.type !== 'Hero') return; const tgt = findCharacter(s, d.tgt); if (!tgt || tgt.type !== 'Hero') return; const n = pes(s, d.spid, 'savage41').length; if (!n) return; for (let i = 0; i < n; i++) for (const fp of foePids(s, d.spid)) for (const a of [...alliesOf(me(s, fp))]) heroDmg(s, d.spid, a.uid, d.amt, 'Melee'); });

// Smoke Screen: your hero has Elusive and Spellshield this turn
FX[33042] = { resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'elusive', turn: s.turn }); addTM(h, { k: 'spellshield', turn: s.turn }); } };

// Torturous Poison: attach to target hero or ally dealt combat damage by your hero this turn; at start of your turn add poison counter then deal 1 nature per counter
FX[33043] = { slots: (s, pid) => [{ label: tr('Ziel-Held oder Ally (Kampfschaden von deinem Helden diesen Zug)'), cands: targetCands(s, pid, { char: true, filter: c => tms(s, c, 'hitBy').some(m => m.turn === s.turn && m.cmb && m.by === heroOf(s, pid).uid) }), harm: true }],
    resolve: (s, it) => { it.attachTo = T(it)[0]; },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 33043, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !c.attachedTo) return; addCounter(s, c, 'poison', 1); const n = (c.counters && c.counters.poison) || 0; const t = findCharacter(s, c.attachedTo); if (t && n > 0) heroDmg(s, a.pid, t.uid, n, 'Nature'); } } };

// Ancestral Renewal: destroy opposing cards attached to cards you own; shuffle graveyard into deck; draw to max hand size; heal all damage from your hero
FX[33044] = { resolve: (s, it) => {
    const p = me(s, it.pl); if (!p) return;
    for (const op of foePids(s, it.pl)) { const opp = me(s, op); if (!opp) continue; for (const o of [...(opp.ongoing || [])]) { if (!o.attachedTo) continue; const host = findCharacter(s, o.attachedTo); if (host && (host.owner === it.pl || ctrlOf(s, host) === it.pl)) destroy(s, o); } }
    const ids = (p.graveyard ? p.graveyard.splice(0) : []).map(c => deckId(c)); p.deck.push(...ids); p.deck = shuffleDeck(p.deck); L(s, tr`${p.hero.name} mischt den Friedhof ins Deck.`, '', p.id);
    const max = maxHandSize(s, p); const need = Math.max(0, max - p.hand.length); if (need > 0) drawCards(s, p, need);
    const h = heroOf(s, it.pl); if (h.damage > 0) heroHeal(s, it.pl, h.uid, h.damage);
} };

// Magnetic Totem: on enter may change a target of target opposing card or effect to this Totem; opposing cards and effects must target this Totem if able
// Magnetic Totem: Ziel einer gegnerischen Karte oder Kraft auf der Kette auf das Totem ändern – nur in einem Zielplatz, für den das Totem
// ein legales Ziel wäre (CR: ein geändertes Ziel muss legal sein); mustTarget: gegnerische Karten/Effekte müssen das Totem wählen, wenn möglich
const magSlots34 = (s, it) => { try { if (it.kind === 'card' && it.card) return targetSlots(s, it.pl, FX[it.card.id], it.card, it) || [];
    if (it.kind === 'power') { const src = findCharacter(s, it.src); const pw = src && getPower(s, src, it.key); return pw ? targetSlots(s, it.pl, pw, src, it) || [] : []; } } catch (e) { } return []; };
const magSpots34 = (s, it, uid) => { if (!it.targets) return []; const sl = magSlots34(s, it); const out = [];
    it.targets.forEach((tg, i) => { if (!sl[i] || !(sl[i].cands || []).includes(uid) || (tg || []).includes(uid)) return; (tg || []).forEach((u, j) => out.push({ i, j, u })); }); return out; };
FX[33047] = { enter: (s, c, pid) => trig(s, { id: 33047, k: 'ask', a: { pid, uid: c.uid } }),
    aura: { mustTarget: (s, src, sp, c, pid) => isFoePid(s, sp, pid) },
    k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return;
            const opts = [];
            (s.chain || []).forEach((it, n) => { if (!it.pl || !isFoePid(s, a.pid, it.pl)) return; magSpots34(s, it, a.uid).forEach(sp => { const t = findCharacter(s, sp.u);
                opts.push({ label: tr`${chainDesc(s, it)}: Ziel ${t ? t.name : '?'} → Totem`, v: n + ':' + sp.i + ':' + sp.j, ai: t && ctrlOf(s, t) === a.pid ? 5 : 1 }); }); });
            if (!opts.length) return; opts.push({ label: tr('Nicht ändern'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Magnetic Totem: Ziel einer gegnerischen Karte/eines Effekts auf dieses Totem umlenken?'), src: 'Magnetic Totem', opts, k: '33047:pick', a, auto: false }); },
        pick: (s, a, v) => { if (!v || !findCharacter(s, a.uid)) return; const [n, i, j] = String(v).split(':').map(Number); const it = (s.chain || [])[n];
            if (!it || !magSpots34(s, it, a.uid).some(sp => sp.i === i && sp.j === j)) return; it.targets[i][j] = a.uid; L(s, tr('Magnetic Totem: Ziel geändert.'), '', a.pid); } } };

// Tempest Elemental: at start of your turn, put an ally you control into its owner's hand
FX[33048] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33048, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const cands = alliesOf(me(s, a.pid)).map(c => c.uid); if (!cands.length) return;
            mustPick(s, a.pid, tr('Tempest Elemental: Eigenen Ally auf die Hand zurückgeben'), 'Tempest Elemental', cands, '33048:do', a, u => { const c = findCharacter(s, u); return c ? (c.cost || 0) : 0; }); },
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) bounce(s, c); } } };

// Havoc (Destruction): when attached ally is dealt damage, your hero deals that much fire damage to that ally's controller's hero; when destroyed may return to owner's hand
FX[33051] = { slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { it.attachTo = T(it)[0]; },
    on: { damaged: (s, c, d, pid) => { if (d.tgt === c.attachedTo && d.amt > 0) { const t = findCharacter(s, c.attachedTo); if (t) trig(s, { id: 33051, k: 'burn', a: { pid: ctrlOf(s, c) || pid, uid: t.uid, amt: d.amt } }); } } },
    k: { burn: (s, a) => { const t = findCharacter(s, a.uid); if (!t) return; const tp = ctrlOf(s, t); if (!tp) return; heroDmg(s, a.pid, heroOf(s, tp).uid, a.amt, 'Fire'); },
        back: (s, a) => { if (gyCard(s, a.uid)) yesNo(s, a.pid, tr('Havoc: zurück auf die Hand?'), 'Havoc', '33051:do', a, true); },
        do: (s, a, v) => { if (v && gyCard(s, a.uid)) fromGyToHand(s, a.uid); } } };
DESTROY_PRE.push((s, c) => { if (!isAllyLike(c)) return; for (const p of allPl(s)) for (const o of p.ongoing) if (o.id === 33051 && o.attachedTo === c.uid && active(s, o)) pushTrig(s, ctrlOf(s, o) || p.id, 33051, [{ op: 'trig', id: 33051, k: 'back', a: { pid: ctrlOf(s, o) || p.id, uid: o.uid } }]); });

// Life Drain: your hero deals 6 shadow damage to target ally and heals 6 damage from itself
FX[33052] = { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; heroDmg(s, it.pl, u, 6, 'Shadow'); heroHeal(s, it.pl, heroOf(s, it.pl).uid, 6); } };

// Nether Rip: Portal, Portal
// Nether Rip: Portal, Portal – zweimal portal26 (cardfx26.js: Warp, Varimathras, Mal'Ganis); ask ist ein Warteschlangen-Schritt, die zweite Portal-Aufdeckung folgt nach der ersten Wahl
FX[33053] = { resolve: (s, it) => { const a = { pid: it.pl, limit: it.card.cost || 0, src: it.card.name }; q(s, { op: 'call', k: '33053:p', a }); q(s, { op: 'call', k: '33053:p', a }); },
    k: { p: (s, a) => portal26(s, a.pid, a.limit, a.src) } };

// Zhar'doom: (1), Remove three ability cards in your graveyard from the game >>> deal 3 shadow damage to target hero or ally and heal 3 from your hero
FX[33055] = { powers: [{ key: 'zhardoom', label: tr('3 Schattenschaden + 3 heilen'), cost: 1,
    canUse: (s, pid) => gyCands(s, pid, c => c.type === 'Ability').length >= 3 || tr('Braucht 3 Fähigkeiten im Friedhof'),
    slots: (s, pid) => [{ label: tr('Ziel-Held oder Ally'), cands: targetCands(s, pid, { char: true }), harm: true }],
    addCost: (s, it) => { q(s, { op: 'call', k: '33055:rm', a: { pid: it.pl, left: 3 } }); },
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; dealDamage(s, { src: it.src, tgt: u, amt: 3, dt: 'Shadow' }); heroHeal(s, it.pl, heroOf(s, it.pl).uid, 3); } }],
  k: { rm: (s, a) => { if (a.left <= 0) { finishPrep(s); return; } const cands = gyCands(s, a.pid, c => c.type === 'Ability'); if (cands.length < a.left) { s.chainPrep = null; s.pending = null; return; }
        mustPick(s, a.pid, tr`Zhar'doom: Fähigkeit aus Friedhof entfernen (${a.left} übrig)`, "Zhar'doom", cands, '33055:doRm', a, u => 1); },
      doRm: (s, a, v) => { const l = v && gyCard(s, v); if (l) { { const lp = me(s, l.pid); lp.graveyard.splice(lp.graveyard.indexOf(l.c), 1); lp.removed.push(l.c); } }
        q(s, { op: 'call', k: '33055:rm', a: { ...a, left: a.left - 1 } }); } } };

// Bladewhirl: you pay (1) less for each armor you control; your hero deals melee damage to each opposing ally equal to ATK of a Melee weapon you control
FX[33056] = { selfCost: (s, pid) => -me(s, pid).hero.armors.length,
    resolve: (s, it) => { const atk = bestWeaponAtk(s, it.pl, w => w.slot === 'Melee'); if (atk <= 0) return; for (const fp of foePids(s, it.pl)) for (const a of [...alliesOf(me(s, fp))]) heroDmg(s, it.pl, a.uid, atk, 'Melee'); } };

// Blade Strike: your hero deals 2 melee damage to target ally for each equipment you control
FX[33057] = { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; const p = me(s, it.pl); const n = p.hero.weapons.length + p.hero.armors.length; if (n > 0) heroDmg(s, it.pl, u, 2 * n, 'Melee'); } };

// Impale (Arms): attach to target hero or ally and deal melee damage equal to ATK of a Melee weapon you control; at start of your turn same damage to attached character
FX[33059] = { slots: slotChar(tr('Ziel-Held oder Ally'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; it.attachTo = u; const atk = bestWeaponAtk(s, it.pl, w => w.slot === 'Melee'); if (atk > 0) heroDmg(s, it.pl, u, atk, 'Melee'); },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 33059, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !c.attachedTo) return; const atk = bestWeaponAtk(s, a.pid, w => w.slot === 'Melee'); if (atk > 0) heroDmg(s, a.pid, c.attachedTo, atk, 'Melee'); } } };

// Thundercrash: 1 melee damage to target hero or ally; a character dealt damage this way has -1 ATK this turn
FX[33061] = { slots: slotChar(tr('Ziel-Held oder Ally'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; heroDmg(s, it.pl, u, 1, 'Melee', { after: { k: '33061:deb', a: { uid: u } } }); },
    k: { deb: (s, a) => { if ((a.dealt || 0) > 0) { const t = findCharacter(s, a.uid); if (t) addTM(t, { k: 'atk', v: -1, turn: s.turn }); } } } };

// Dodge: prevent the next 1 damage that would be dealt to target hero or ally this turn
FX[33064] = { slots: slotChar(tr('Ziel-Held oder Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 1, turn: s.turn }); } };

// Savage Beatdown: target ally has +5 ATK and Smash this turn
FX[33067] = { slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'atk', v: 5, turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); } };

// ---- Ende Paket A ----





// ================================================================ Paket B: Allianz-/Horde-Allies
Object.assign(CARD_ISSUES, {
});
// ---- Paket B: Verhalten (FX) ab hier ----
// Gemeinsame Helfer für Paket B (CR-Glossar: Haste, Unity, Tribe, Bloodrush)
const hasteB = n => ({ selfCost: (s, pid) => pes(s, pid, 'allyHitHero').length ? -n : 0 });
const unityB = (s, pid) => ownAllies20(s, pid, c => hasType(c, 'Human')).length >= 3;
const bloodrushB = (s, pid) => { const d = heroOf(s, pid).damage || 0; return foePids(s, pid).some(i => (heroOf(s, i).damage || 0) > d); };
const bloodrushDiffB = (s, pid) => { const d = heroOf(s, pid).damage || 0; const maxOpp = Math.max(0, ...foePids(s, pid).map(i => heroOf(s, i).damage || 0)); return Math.max(0, maxOpp - d); };
const tribeB = (id, go) => ({ on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && ctrlOf(s, a) === pid && hasType(a, 'Tauren')) trig(s, { id, k: 'tribe', a: { pid, uid: c.uid, e: a.uid } }); } }, k: { tribe: go } });
const namedAllyB = (s, pid, name) => ownAllies20(s, pid, c => (c.name || (CARDS[c.id] || {}).name || '').includes(name));
const otherKwB = (s, src, sp, k) => ownAllies20(s, sp, c => c.uid !== src.uid && kwHas(s, c, k)).length > 0;
ATTACK_FILTER.push((s, att, list) => att.kuralaOnlyHeroes ? list.filter(d => d.type === 'Hero') : list);
STAT_MODS.push((s, c, kind, ctx) => { if (kind !== 'atk' || !ctx || !ctx.attacking || !ctx.target || ctx.target.type !== 'Hero') return 0; const pid = ctrlOf(s, c); return pid && pes(s, pid, 'orcShaman34').length ? 2 : 0; });
DMG_MODS.talon34 = (s, m, src, t, o, amt) => (amt > 0 && t && t.uid === m.tgt) ? amt + 1 : amt;

// Alana the Hopebringer (33068): At the start of your turn, you may draw the top half of your deck, rounded up.
FX[33068] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33068, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => { const p = me(s, a.pid); const n = Math.ceil(p.deck.length / 2); if (n <= 0) return; yesNo(s, a.pid, tr`Alana the Hopebringer: ${n} Karten ziehen?`, 'Alana the Hopebringer', '33068:do', a, true); },
        do: (s, a, v) => { if (!v) return; const p = me(s, a.pid); const n = Math.ceil(p.deck.length / 2); if (n > 0) drawCards(s, p, n); } } };

// Alethar the Blightspreader (33069): Haste 3. If an ally you controlled dealt damage to an opposing hero this turn, you can play this ally from your graveyard.
FX[33069] = { ...hasteB(3), playFromGySelf: true,
    canPlay: (s, pid, card) => { const l = card && locate(s, card.uid); return !l || l.zone !== 'graveyard' || pes(s, pid, 'allyHitHero').length > 0 || tr('Kein eigener Ally hat in diesem Zug einem gegnerischen Helden Schaden zugefügt'); } };   // Bedingung nur fürs Spielen aus dem Friedhof

// Ashenvale Acolyte (33070): Haste 5.
FX[33070] = hasteB(5);

// Ashenvale Archer (33071): At the start of your turn, if you control an ally with cost 4 or more, this ally deals 2 ranged damage to target hero.
FX[33071] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && ownAllies20(s, pid, x => (x.cost || 0) >= 4).length) trig(s, { id: 33071, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (!ownAllies20(s, a.pid, x => (x.cost || 0) >= 4).length) return; mustPick(s, a.pid, tr('Ashenvale Archer: 2 Fernkampfschaden an Ziel-Helden'), 'Ashenvale Archer', targetCands(s, a.pid, { hero: true }), '33071:do', a, u => isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? 2 : -1); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 2, dt: 'Ranged' }); } } };

// Daniel Darkheart (33073): (1), Put 1 damage on this ally >>> Put a 1 [Melee] / 1 [Health] [Alliance] Human Warrior ally token into play with Protector.
FX[33073] = { powers: [{ key: 'darkheart', label: tr('1/1 Human Warrior Token ins Spiel bringen'), cost: 1,
    canUse: (s, pid, src) => ((src && (src.damage || 0)) < hpOf(s, src)) || tr('Nicht genug Gesundheit'),
    payExtra: (s, it, src) => { const c = src || findCharacter(s, it.src); if (!c || (c.damage || 0) >= hpOf(s, c)) return abortPrep(s, tr('Nicht genug Gesundheit')); putDamage(s, c, 1); finishPrep(s); },
    resolve: (s, it) => { makeToken(s, 33502, it.pl); } }] };

// Druid of the Talon (33075): Elusive. [Basic] [Activate] >>> If target hero or ally would be dealt damage this turn, it's dealt that much +1 instead.
FX[33075] = { powers: [actPow('talon', tr('Ziel: erleidet diesen Zug +1 Schaden'), { basic: true,
    slots: (s, pid) => [{ label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, { char: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addPE(s, it.pl, { k: 'dmgMod', mod: 'talon34', tgt: t.uid }); } })] };

// Elwynn Burglar (33076): Unity: When this ally deals combat damage to a hero, if you control three or more Human allies, that hero's controller chooses and discards a card.
FX[33076] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero' && unityB(s, pid)) trig(s, { id: 33076, k: 'go', a: { pid, tgtPid: d.tpid } }); } },
    k: { go: (s, a) => { if (unityB(s, a.pid)) q(s, { op: 'call', k: 'E:discard', a: { pid: a.tgtPid, n: 1, src: 'Elwynn Burglar', by: a.pid } }); } } };

// Elwynn Huntsman (33077): Unity: While you control three or more Human allies, this ally has Assault 2 and Sentinel.
FX[33077] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && unityB(s, sp) ? 2 : 0,
    kw: (s, src, sp, c, k) => k === 'sentinel' && c.uid === src.uid && unityB(s, sp) } };

// Grand Admiral Daelin Proudmoore (33081): Protector. While you control a Jaina ally, allies you control have Assault 1 for each exhausted opposing resource.
FX[33081] = { aura: { assault: (s, src, sp, c) => { if (!isAllyLike(c) || ctrlOf(s, c) !== sp || !namedAllyB(s, sp, 'Jaina').length) return 0; return foePids(s, sp).reduce((n, i) => n + me(s, i).resources.filter(r => r.exhausted).length, 0); } } };

// Huntress (33082): When this ally deals combat damage to a defender, she may deal 1 ranged damage to a second target hero or ally.
FX[33082] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && s.battle && s.battle.att === c.uid && isDefUid(s, d.tgt)) trig(s, { id: 33082, k: 'go', a: { pid, uid: c.uid, tgt: d.tgt } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const cands = targetCands(s, a.pid, { char: true }).filter(u => u !== a.tgt); if (cands.length) mayPick(s, a.pid, tr('Huntress: 1 Fernkampfschaden an zweites Ziel?'), 'Huntress', cands, '33082:do', a); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 1, dt: 'Ranged' }); } } };

// Jaina, Apprentice of Antonidas (33083): At the start of your turn, put a 2 [Frost] / 1 [Health] Water Elemental ally token into play. While you control a Daelin ally, opponents pay (1) more to play cards.
FX[33083] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33083, k: 'go', a: { pid } }); } },
    aura: { cost: (s, src, sp, pid) => (isFoePid(s, sp, pid) && namedAllyB(s, sp, 'Daelin').length) ? 1 : 0 },
    k: { go: (s, a) => { makeToken(s, 33503, a.pid); } } };

// Johnny B. Goode (33084): Unity: When this ally enters play, if you control three or more Human allies, he may deal 3 melee damage to target exhausted hero or ally.
FX[33084] = { enter: (s, c, pid) => { if (unityB(s, pid)) trig(s, { id: 33084, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { if (!unityB(s, a.pid)) return; const c = findCharacter(s, a.uid); if (!c) return; mayPick(s, a.pid, tr('Johnny B. Goode: 3 Nahkampfschaden an erschöpftes Ziel?'), 'Johnny B. Goode', targetCands(s, a.pid, { char: true, filter: x => !!x.exhausted }), '33084:do', a); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 3, dt: 'Melee' }); } } };

// Ky'lai Darkblood (33086): While you control another ally with Elusive, this ally has Elusive. While you control another ally with Spellshield, this ally has Spellshield.
FX[33086] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && ((k === 'elusive' && otherKwB(s, src, sp, 'elusive')) || (k === 'spellshield' && otherKwB(s, src, sp, 'spellshield'))) } };

// Lunaris Silverfrost (33087): Elusive. This ally has Assault X, where X is the highest cost among other allies you control.
FX[33087] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid ? ownAllies20(s, sp, x => x.uid !== src.uid).reduce((m, x) => Math.max(m, x.cost || 0), 0) : 0 } };

// The Widow Deadsie (33093): Unity: While you control three or more Human allies, prevent all damage that would be dealt to this ally.
FX[33093] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && unityB(s, sp) ? amt : 0 } };

// Blackrock Shooter (33095): Bloodrush: When this ally enters play, if an opposing hero has more damage on it than your hero, this ally deals 4 ranged damage to target opposing hero.
FX[33095] = { enter: (s, c, pid) => { if (bloodrushB(s, pid)) trig(s, { id: 33095, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { if (!bloodrushB(s, a.pid)) return; const c = findCharacter(s, a.uid); if (!c) return; mustPick(s, a.pid, tr('Blackrock Shooter: 4 Fernkampfschaden an gegnerischen Helden'), 'Blackrock Shooter', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '33095:do', a, () => 1); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 4, dt: 'Ranged' }); } } };

// Blurg Firekin (33096): When this ally enters play, put target ally from your graveyard into your hand. If you put an Orc into your hand this way, this ally has Ferocity this turn.
FX[33096] = { enter: (s, c, pid) => trig(s, { id: 33096, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { if (gyLocked(s, a.pid)) return; const g = gyCands(s, a.pid, x => isAllyCard(CARDS[x.id] || x)); if (!g.length) return; mustPick(s, a.pid, tr('Blurg Firekin: Ally aus deinem Friedhof auf die Hand'), 'Blurg Firekin', g, '33096:do', a, u => { const l = gyCard(s, u); return l ? (l.c.cost || 0) : 0; }); },
        do: (s, a, v) => { const l = v && gyCard(s, v); if (!l) return; const wasOrc = hasType(CARDS[l.c.id] || l.c, 'Orc'); fromGyToHand(s, v); const c = findCharacter(s, a.uid); if (wasOrc && c) addTM(c, { k: 'ferocity', turn: s.turn }); } } };

// Bor Breakfist (33097): [Basic] [Activate] >>> Target Orc ally has Ferocity this turn.
FX[33097] = { powers: [actPow('bor', tr('Ziel-Orc-Ally erhält Ferocity'), { basic: true,
    slots: (s, pid) => [{ label: tr('Ziel-Orc-Ally'), cands: targetCands(s, pid, { ally: true, filter: c => hasType(c, 'Orc') }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } })] };

// Drek'Thar, Frostwolf General (33099): Bloodrush: At the start of your turn, if an opposing hero has more damage on it than your hero, put X 1 [Melee] / 1 [Health] Wolf Beast Monster ally tokens into play with Ferocity, where X is the difference in damage between your hero and the opposing hero with the most damage.
FX[33099] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && bloodrushDiffB(s, pid) > 0) trig(s, { id: 33099, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const n = bloodrushDiffB(s, a.pid); for (let i = 0; i < n; i++) makeToken(s, 33504, a.pid); } } };

// Grom Hellscream (33100): Smash. Grom has +X ATK while attacking, where X is the cost of a defender.
FX[33100] = { aura: { atk: (s, src, sp, c, ctx) => { if (c.uid !== src.uid || !ctx || !ctx.attacking || !ctx.target) return 0; return (ctx.target.cost || 0); } } };

// Haro Setting-Sun (33101): Tribe: When this or another Tauren ally enters play under your control, target opposing ally has -1 [Health] this turn.
FX[33101] = tribeB(33101, (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; mustPick(s, a.pid, tr('Haro Setting-Sun: gegnerischer Ally erhält -1 Gesundheit'), 'Haro Setting-Sun', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '33101:do', a, () => 1); });
FX[33101].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'hp', v: -1, turn: s.turn }); };

// Kurala Deadshot (33105): When this ally attacks, you may reveal the top card of your deck. If it's an Orc ally, put a 2 [Melee] / 2 [Health] [Horde] Orc Warrior ally token into play with Ferocity and "This ally can attack only heroes."
FX[33105] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 33105, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; yesNo(s, a.pid, tr('Kurala Deadshot: Oberste Karte des Decks aufdecken?'), 'Kurala Deadshot', '33105:rev', a, true); },
        rev: (s, a, v) => { if (!v) return; const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck.pop();   // aufgedeckt: für Warp aus dem Deck genommen, sonst wieder oben drauf
            L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Kurala Deadshot', 'reveal');
            if (deckRevealed(s, a.pid, [id], 'Kurala Deadshot', { k: '33105:after', a: { pid: a.pid, uid: a.uid, id } })) return;
            FX[33105].k.after(s, { pid: a.pid, uid: a.uid, id, ids: [id], warpOut: [] }); },
        after: (s, a) => { if (a.ids.length) me(s, a.pid).deck.push(a.id);   // nicht per Warp entfernt → bleibt oberste Karte
            const card = CARDS[a.id]; if (card && isAllyCard(card) && hasType(card, 'Orc')) makeToken(s, 33505, a.pid, { kw: { ferocity: true }, kuralaOnlyHeroes: true, text: 'Ferocity. This ally can attack only heroes.' }); } } };

// Nuada Windwaker (33106): Tribe: When this or another Tauren ally enters play under your control, you may ready target hero or ally.
FX[33106] = tribeB(33106, (s, a) => { const cands = targetCands(s, a.pid, { char: true, filter: x => !!x.exhausted }); if (cands.length) mayPick(s, a.pid, tr('Nuada Windwaker: Held oder Ally spielbereit machen?'), 'Nuada Windwaker', cands, 'E:optReady', a); });

// Orc Raider (33107): [Basic] (1) >>> Exhaust target hero or ally.
FX[33107] = { powers: [{ key: 'raider', label: tr('Held oder Ally erschöpfen'), cost: 1, basic: true,
    slots: (s, pid) => [{ label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, { char: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }] };

// Orc Shaman (33108): [Basic] (3) >>> Heroes and allies you control have +2 ATK while attacking heroes this turn.
FX[33108] = { powers: [{ key: 'orcshaman', label: tr('Eigene Helden und Allies +2 ATK beim Angriff auf Helden'), cost: 3, basic: true,
    resolve: (s, it) => addPE(s, it.pl, { k: 'orcShaman34' }) }] };

// Roza the Star-Mother (33110): This ally has +1 / +1 for each resource you control.
FX[33110] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? me(s, sp).resources.length : 0,
    hp: (s, src, sp, c) => c.uid === src.uid ? me(s, sp).resources.length : 0 } };

// Runetotem Guardian (33111): Protector. This ally can't attack.
FX[33111] = { aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.uid } };

// Shattered Hand Cutthroat (33113): When this ally attacks, you may exhaust target armor.
FX[33113] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 33113, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const cands = targetCands(s, a.pid, { armor: true, filter: x => !x.exhausted }); if (cands.length) mayPick(s, a.pid, tr('Shattered Hand Cutthroat: Rüstung erschöpfen?'), 'Shattered Hand Cutthroat', cands, 'E:optExhaust', a); } } };

// Sixto the Earth-Blessed (33114): Tribe: When this or another Tauren ally enters play under your control, you may complete target quest you control without paying its cost.
FX[33114] = tribeB(33114, (s, a) => { const l = freeQuests27(s, a.pid); if (l.length) mayPick(s, a.pid, tr('Sixto the Earth-Blessed: Quest ohne Kosten abschließen?'), 'Sixto the Earth-Blessed', l, '33114:do', a); });
FX[33114].k.do = (s, a, v) => { if (!v || !freeQuests27(s, a.pid).includes(v)) return; s.questPrep = { pid: a.pid, uid: v, free: true }; EK.questPay(s, {}); };   // wie Mark of Cenarius (cardfx27.js)

// Winterhoof Frostheart (33119): Tribe: When this or another Tauren ally enters play under your control, target opposing ally has -1 ATK this turn.
FX[33119] = tribeB(33119, (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; mustPick(s, a.pid, tr('Winterhoof Frostheart: gegnerischer Ally erhält -1 ATK'), 'Winterhoof Frostheart', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '33119:do', a, () => 1); });
FX[33119].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: -1, turn: s.turn }); };

// ---- Ende Paket B ----





// ================================================================ Paket C: Monster-Allies
Object.assign(CARD_ISSUES, {
});
// ---- Paket C: Verhalten (FX) ab hier ----
// Portal: portal26 (cardfx26.js) – kennt Varimathras (portalSix), Mal'Ganis (portalMulti) und Warp

// Abomination
FX[33120] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33120, k: 'ask', a: { pid, uid: c.uid } }); } },
  k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; const cands = allPl(s).flatMap(p => gyLocked(s, p.id) ? [] : p.graveyard.map(x => x.uid)); mayPick(s, a.pid, tr('Abomination: Karte aus einem Friedhof aus dem Spiel entfernen?'), 'Abomination', cands, '33120:do', a); },
    do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c || !v) return; const l = gyCard(s, v); if (!l) return; gyRemove(s, v); if (locate(s, v) && locate(s, v).zone === 'removed') heal(s, a.uid, a.uid, 2); } } };

// Banshee
onEvt('dmg', (s, d) => {
  if (!d.combat || !(d.amt > 0) || !d.src) return;
  const src = findCharacter(s, d.src);
  if (!src || src.id !== 33122 || !active(s, src)) return;
  const tgt = findCharacter(s, d.tgt);
  if (!tgt || tgt.type !== 'Hero') return;
  const pid = ctrlOf(s, src); if (!pid) return;
  trig(s, { id: 33122, k: 'ask', a: { pid, uid: src.uid, victimPid: ctrlOf(s, tgt) } });
});
FX[33122] = { k: { ask: (s, a) => { const src = findCharacter(s, a.uid); if (!src) return; const cands = (getPlayer(s, a.victimPid).allies || []).filter(c => active(s, c) && c.type === 'Ally').map(c => c.uid); mayPick(s, a.pid, tr('Banshee: Banshee zerstören und Kontrolle über einen Verbündeten übernehmen?'), 'Banshee', cands, '33122:do', a); },
  do: (s, a, v) => { const src = findCharacter(s, a.uid); const t = v && findCharacter(s, v); if (!src || !t) return; if (!destroy(s, src)) return; changeControl(s, t, a.pid); } } };

// Blackhorn Fearmonger
FX[33123] = { enter: (s, c, pid) => trig(s, { id: 33123, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => mustPick(s, a.pid, tr('Blackhorn Fearmonger: gegnerischen Helden wählen'), 'Blackhorn Fearmonger', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '33123:hero', a),
    hero: (s, a, v) => { const h = v && findCharacter(s, v); const src = findCharacter(s, a.uid); if (!h || !src) return; const vp = ctrlOf(s, h); const allies = (getPlayer(s, vp).allies || []).filter(c => active(s, c)); const opts = [{ label: tr('3 Schattenschaden erleiden'), v: 'dmg', ai: allies.length ? -10 : 10 }]; allies.forEach(c => opts.push({ label: tr`${c.name} auf die Hand zurückgeben`, v: c.uid, card: c.id, ai: 5 - (c.cost || 0) })); ask(s, { pid: vp, prompt: tr('Blackhorn Fearmonger: Verbündeten auf die Hand geben oder 3 Schattenschaden erleiden?'), src: 'Blackhorn Fearmonger', opts, k: '33123:res', a: { ...a, tgt: v, vp } }); },
    res: (s, a, v) => { if (v === 'dmg') { const src = findCharacter(s, a.uid); const h = findCharacter(s, a.tgt); if (src && h) dealDamage(s, { src: a.uid, tgt: a.tgt, amt: 3, dt: 'Shadow' }); } else { const t = v && findCharacter(s, v); if (t) bounce(s, t); } } } };

// Bleakheart Hellcaller
FX[33124] = { leave: (s, snap, dest, info) => { if (info && info.destroyed) pushTrig(s, snap.wasCtrl, 33124, [{ op: 'trig', id: 33124, k: 'died', a: { pid: snap.wasCtrl, uid: snap.uid, cost: snap.cost || 0 } }]); },
  k: { died: (s, a) => portal26(s, a.pid, a.cost || 0, 'Bleakheart Hellcaller') } };

// Brood Mother
onEvt('dmg', (s, d) => {
  if (!d.combat || !d.fatal || !d.src) return;
  if (!s.battle || s.battle.att !== d.src) return;
  const src = findCharacter(s, d.src);
  if (!src || !isAllyLike(src) || !active(s, src) || !hasType(src, 'Beast')) return;
  const pid = ctrlOf(s, src); if (!pid) return;
  for (const b of ownAllies20(s, pid, c => c.id === 33125 && active(s, c))) {
    trig(s, { id: 33125, k: 'go', a: { pid, uid: b.uid } });
  }
});
FX[33125] = { k: { go: (s, a) => { if (!findCharacter(s, a.uid)) return; makeToken(s, 33506, a.pid); makeToken(s, 33506, a.pid); } } };

// Cunning Crypt Fiend
FX[33127] = { enter: (s, c, pid) => trig(s, { id: 33127, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => mayPick(s, a.pid, tr('Cunning Crypt Fiend: Verbündeten mit ATK 2 oder weniger zerstören?'), 'Cunning Crypt Fiend', targetCands(s, a.pid, { ally: true, filter: t => atkOf(s, t) <= 2 }), '33127:do', a),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };

// Darkflame Dreadlord
onEvt('destroyed', (s, d) => {
  const snap = d.snap; if (!snap || snap.type !== 'Ally') return;
  const pid = snap.wasCtrl; if (!pid) return;
  for (const c of ownAllies20(s, pid, x => x.id === 33128 && active(s, x) && x.uid !== snap.uid)) {
    trig(s, { id: 33128, k: 'ask', a: { pid, uid: c.uid } });
  }
});
FX[33128] = { k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; mayPick(s, a.pid, tr('Darkflame Dreadlord: 2 Schattenschaden an einem Helden verursachen?'), 'Darkflame Dreadlord', targetCands(s, a.pid, { hero: true }), '33128:do', a); },
  do: (s, a, v) => { const src = findCharacter(s, a.uid); if (src && v) dealDamage(s, { src: a.uid, tgt: v, amt: 2, dt: 'Shadow' }); } } };

// Doomguard Invader
FX[33129] = { canPlay: (s, pid) => ownAllies20(s, pid).length > 0 || tr('Du brauchst einen Verbündeten, den du zerstören kannst'),
  addCost: (s, it) => mustPick(s, it.pl, tr('Doomguard Invader: Verbündeten zerstören (Zusatzkosten)'), 'Doomguard Invader', ownAllies20(s, it.pl).map(c => c.uid), '33129:pay', {}),
  k: { pay: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t, { cause: 'cost' }); finishPrep(s); } } };

// Dreadhound
FX[33130] = { enter: (s, c, pid) => trig(s, { id: 33130, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => mayPick(s, a.pid, tr('Dreadhound: anderen eigenen Verbündeten zerstören?'), 'Dreadhound', ownAllies20(s, a.pid, x => x.uid !== a.uid).map(x => x.uid), '33130:sac', a),
    sac: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; destroy(s, t, { cause: 'cost' }); const abs = targetCands(s, a.pid, { ability: true }); if (abs.length) mustPick(s, a.pid, tr('Dreadhound: Fähigkeit zerstören'), 'Dreadhound', abs, '33130:ab', a); },
    ab: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };

// Eredar Chaosbringer
FX[33131] = { enter: (s, c, pid) => trig(s, { id: 33131, k: 'go', a: { pid, cost: c.cost || 7 } }),
  k: { go: (s, a) => portal26(s, a.pid, a.cost, 'Eredar Chaosbringer') } };

// Eredar Strategist
FX[33132] = { powers: [{ key: 'strat', label: tr('Anderen eigenen Verbündeten zerstören: Dämonen +2 ATK'), once: 'turn', basic: true,
  canUse: (s, pid, src) => ownAllies20(s, pid, x => x.uid !== src.uid).length > 0 || tr('Kein anderer eigener Verbündeter'),
  payExtra: (s, it) => { const l = ownAllies20(s, it.pl, x => x.uid !== it.src).map(x => x.uid); ask(s, { pid: it.pl, prompt: tr('Eredar Strategist: anderen eigenen Verbündeten zerstören (Kosten)'), src: 'Eredar Strategist',
    opts: l.map(u => ({ label: targetLabel(s, u, it.pl), v: u, ai: -(((findCharacter(s, u) || {}).cost || 0) + 1) })), k: '33132:pay', a: {} }); },
  resolve: (s, it) => ownAllies20(s, it.pl, x => isDemon26(x)).forEach(c => addTM(c, { k: 'atk', v: 2, turn: s.turn })) }],
  k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c, { cause: 'cost' }); finishPrep(s); } } };

// Fel Imp
FX[33133] = { leave: (s, snap, dest, info) => { if (info && info.destroyed) pushTrig(s, snap.wasCtrl, 33133, [{ op: 'trig', id: 33133, k: 'died', a: { pid: snap.wasCtrl, uid: snap.uid } }]); },
  k: { died: (s, a) => yesNo(s, a.pid, tr('Fel Imp: ins Deck als drittes von oben legen?'), 'Fel Imp', '33133:do', a, true),
    do: (s, a, v) => { if (!v) return; const l = gyCard(s, a.uid); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid); const c = l.c; p.graveyard.splice(p.graveyard.indexOf(c), 1); resetInst(c); const pos = Math.max(0, p.deck.length - 2); p.deck.splice(pos, 0, deckId(c)); L(s, tr`↩ ${c.name} wird drittes von oben ins Deck gelegt.`, '', a.pid); } } };

// Frost Wyrm
FX[33135] = { on: { startOfTurn: (s, c, d, pid) => { if (foePids(s, pid).includes(d.pid)) trig(s, { id: 33135, k: 'ask', a: { pid, uid: c.uid } }); } },
  k: { ask: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const g = allPl(s).flatMap(p => gyLocked(s, p.id) ? [] : p.graveyard.map(x => x.uid)); if (g.length < 3) return; yesNo(s, a.pid, tr('Frostwyrm: 3 Karten aus Friedhöfen entfernen, um 3 Frostschaden zu verursachen?'), 'Frost Wyrm', '33135:pick1', a, targetCands(s, a.pid, { char: true, side: 'enemy' }).length > 0); },
    pick1: (s, a, v) => { if (!v) return; const g = allPl(s).flatMap(p => gyLocked(s, p.id) ? [] : p.graveyard.map(x => x.uid)); if (g.length < 3) return; mustPick(s, a.pid, tr('Frostwyrm: 1. Karte aus Friedhof entfernen'), 'Frost Wyrm', g, '33135:pick2', a); },
    pick2: (s, a, v) => { if (!v) return; gyRemove(s, v); const g = allPl(s).flatMap(p => gyLocked(s, p.id) ? [] : p.graveyard.map(x => x.uid)); if (g.length < 2) return; mustPick(s, a.pid, tr('Frostwyrm: 2. Karte aus Friedhof entfernen'), 'Frost Wyrm', g, '33135:pick3', a); },
    pick3: (s, a, v) => { if (!v) return; gyRemove(s, v); const g = allPl(s).flatMap(p => gyLocked(s, p.id) ? [] : p.graveyard.map(x => x.uid)); if (g.length < 1) return; mustPick(s, a.pid, tr('Frostwyrm: 3. Karte aus Friedhof entfernen'), 'Frost Wyrm', g, '33135:dmg', a); },
    dmg: (s, a, v) => { if (!v) return; gyRemove(s, v); const src = findCharacter(s, a.uid); if (!src) return; mustPick(s, a.pid, tr('Frostwyrm: 3 Frostschaden an Held oder Verbündeten'), 'Frost Wyrm', targetCands(s, a.pid, { char: true }), '33135:hit', a); },
    hit: (s, a, v) => { const src = findCharacter(s, a.uid); if (!src || !v) return; dealDamage(s, { src: a.uid, tgt: v, amt: 3, dt: 'Frost', after: { k: '33135:lock', a: { uid: v } } }); },
    lock: (s, a) => { const t = findCharacter(s, a.uid); if (t && (a.dealt || 0) > 0) addTM(t, { k: 'cantAttack', turn: s.turn }); } } };

// Furbolg Champion
FX[33136] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33136, k: 'ask', a: { pid, uid: c.uid } }); } },
  k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; const cands = allPl(s).filter(p => p.deck.length > 0).map(p => p.id); if (!cands.length) return; const opts = [{ label: tr('Nein'), v: 0, ai: 0 }, ...cands.map(pid => ({ label: me(s, pid).hero.name, v: pid, plV: 1, ai: foePids(s, a.pid).includes(pid) ? 2 : 0 }))]; ask(s, { pid: a.pid, prompt: tr('Furbolg Champion: Oberste 2 Karten vom Deck eines Spielers in den Friedhof legen?'), src: 'Furbolg Champion', opts, k: '33136:do', a }); },
    do: (s, a, v) => { if (!v) return; const p = getPlayer(s, v); if (!p) return; for (let i = 0; i < 2 && p.deck.length; i++) { const id = p.deck.pop(); p.graveyard.push(makeCardInst(id, false, v)); } } } };

// Furbolg Spiritbinder
FX[33137] = { enter: (s, c, pid) => trig(s, { id: 33137, k: 'go', a: { pid, uid: c.uid } }),
  k: { go: (s, a) => { const src = findCharacter(s, a.uid); if (!src) return; if (me(s, a.pid).graveyard.length >= 8) heal(s, a.uid, heroOf(s, a.pid).uid, 8); } } };

// Hateful Darkweaver
FX[33138] = { aura: {
  kwLose: (s, src, sp, c, k) => k === 'stealth' && isAllyLike(c) && ctrlOf(s, c) !== sp && hasType(c, 'Night Elf'),
  kw: (s, src, sp, c, k) => k === 'conspicuous' && isAllyLike(c) && ctrlOf(s, c) !== sp && hasType(c, 'Night Elf')
} };

// Hateful Fiend
FX[33139] = { aura: { prevent: (s, src, sp, t, from, o, amt) => (from && isAllyLike(from) && ctrlOf(s, from) !== sp && hasType(from, 'Orc') && amt > 0) ? 1 : 0 } };

// Hateful Infernal
FX[33140] = { enter: (s, c, pid) => trig(s, { id: 33140, k: 'go', a: { pid, uid: c.uid } }),
  k: { go: (s, a) => { const src = findCharacter(s, a.uid); if (!src) return; foePids(s, a.pid).flatMap(i => alliesOf(getPlayer(s, i))).filter(c => hasType(c, 'Human')).forEach(t => { if (findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: t.uid, amt: 2, dt: 'Fire' }); }); } } };

// Hateful Seductress
FX[33141] = { enter: (s, c, pid) => trig(s, { id: 33141, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => mayPick(s, a.pid, tr('Hateful Seductress: Tauren-Verbündeten aus dem Spiel entfernen?'), 'Hateful Seductress', targetCands(s, a.pid, { ally: true, filter: t => hasType(t, 'Tauren') }), '33141:do', a),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) removeFromGame(s, t); } } };

// Mo'arg Punisher
FX[33144] = { enter: (s, c, pid) => trig(s, { id: 33144, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => mayPick(s, a.pid, tr("Mo'arg Punisher: anderen eigenen Verbündeten zerstören?"), "Mo'arg Punisher", ownAllies20(s, a.pid, x => x.uid !== a.uid).map(x => x.uid), '33144:sac', a),
    sac: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; destroy(s, t, { cause: 'cost' }); const eq = targetCands(s, a.pid, { equipment: true }); if (eq.length) mustPick(s, a.pid, tr("Mo'arg Punisher: Ausrüstung zerstören"), "Mo'arg Punisher", eq, '33144:eq', a); },
    eq: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };

// Naga Royal Guard
FX[33145] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && s.activePlayer !== sp ? 3 : 0 } };

// Naga Siren
const sirenCands34 = (s, pid, ex = []) => [heroOf(s, pid), ...alliesOf(me(s, pid))].filter(c => c && c.monster && !c.exhausted && active(s, c) && !ex.includes(c.uid)).map(c => c.uid);
FX[33146] = { powers: [{ key: 'siren', label: tr('2 Monster-Helden/-Verbündete erschöpfen: Ziel erschöpfen'),
  canUse: (s, pid) => sirenCands34(s, pid).length >= 2 || tr('Braucht 2 bereite Monster-Helden/-Verbündete'),
  slots: slotChar(tr('Ziel-Held oder -Ally'), true),
  payExtra: (s, it) => FX[33146].k.pay(s, { n: 2, done: [] }),
  resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }],
  k: { pay: (s, a) => { const pid = s.chainPrep.pl, l = sirenCands34(s, pid, a.done); if (a.n <= 0 || !l.length) { finishPrep(s); return; }
      ask(s, { pid, prompt: tr`Naga Siren: Monster erschöpfen (Kosten, noch ${a.n})`, src: 'Naga Siren', opts: l.map(u => ({ label: targetLabel(s, u, pid), v: u, ai: -(atkOf(s, findCharacter(s, u), {}) || 0) })), k: '33146:ex', a }); },
    ex: (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); FX[33146].k.pay(s, { n: a.n - 1, done: [...a.done, v] }); } } };

// Necromancer
FX[33147] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33147, k: 'ask', a: { pid, uid: c.uid } }); } },
  k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; const cands = allPl(s).flatMap(p => gyLocked(s, p.id) ? [] : p.graveyard.map(x => x.uid)); mayPick(s, a.pid, tr('Necromancer: Karte aus einem Friedhof aus dem Spiel entfernen?'), 'Necromancer', cands, '33147:do', a); },
    do: (s, a, v) => { if (!v) return; const l = gyCard(s, v); if (!l) return; gyRemove(s, v); if (locate(s, v) && locate(s, v).zone === 'removed') makeToken(s, 33507, a.pid); } } };

// Priestess of Horror
CARDS[33148].absorb = true; FX[33148] = {};

// Priestess of Ruin
FX[33149] = { enter: (s, c, pid) => trig(s, { id: 33149, k: 'go', a: { pid, cost: c.cost || 5 } }),
  k: { go: (s, a) => portal26(s, a.pid, a.cost, 'Priestess of Ruin') } };

// Scheming Watcher
FX[33152] = { enter: (s, c, pid) => trig(s, { id: 33152, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => yesNo(s, a.pid, tr('Scheming Watcher: 2 Karten ziehen und 2 Karten oben aufs Deck legen?'), 'Scheming Watcher', '33152:do', a, me(s, a.pid).deck.length >= 2),
    do: (s, a, v) => { if (!v) return; drawCards(s, me(s, a.pid), 2); const p = me(s, a.pid); if (p.hand.length < 2) { while (p.hand.length > 0) { p.deck.push(deckId(p.hand.pop())); } return; } q(s, { op: 'call', k: '33152:top1', a: { pid: a.pid } }); },
    top1: (s, a) => { const p = me(s, a.pid); if (p.hand.length <= 1) { while (p.hand.length > 0) { p.deck.push(deckId(p.hand.pop())); } return; } const opts = p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -(c.cost || 0) })); ask(s, { pid: a.pid, prompt: tr('Scheming Watcher: Welche Karte soll ganz oben liegen?'), src: 'Scheming Watcher', opts, k: '33152:put1', a }); },
    put1: (s, a, v) => { const p = me(s, a.pid); const c = p.hand.find(x => x.uid === v); if (!c) return; p.hand.splice(p.hand.indexOf(c), 1); q(s, { op: 'call', k: '33152:top2', a: { ...a, top: deckId(c) } }); },
    top2: (s, a) => { const p = me(s, a.pid); if (p.hand.length === 0) { if (a.top !== undefined) p.deck.push(a.top); return; } if (p.hand.length === 1) { p.deck.push(deckId(p.hand.pop())); if (a.top !== undefined) p.deck.push(a.top); return; } const opts = p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -(c.cost || 0) })); ask(s, { pid: a.pid, prompt: tr('Scheming Watcher: Welche Karte soll direkt darunter liegen?'), src: 'Scheming Watcher', opts, k: '33152:put2', a }); },
    put2: (s, a, v) => { const p = me(s, a.pid); const c = p.hand.find(x => x.uid === v); if (!c) { if (a.top !== undefined) p.deck.push(a.top); return; } p.hand.splice(p.hand.indexOf(c), 1); p.deck.push(deckId(c)); if (a.top !== undefined) p.deck.push(a.top); } } };

// Sister of Seduction
FX[33153] = { leave: (s, snap, dest, info) => { if (info && info.destroyed) pushTrig(s, snap.wasCtrl, 33153, [{ op: 'trig', id: 33153, k: 'died', a: { pid: snap.wasCtrl, uid: snap.uid, cost: snap.cost || 0 } }]); },
  k: { died: (s, a) => portal26(s, a.pid, a.cost || 0, 'Sister of Seduction') } };

// Sogoridon the Savage
const sogoridon54 = (s, pid) => foePids(s, pid).some(i => { const h = heroOf(s, i); return h && (facIs(h, 'Horde') || facIs(h, 'Alliance')); });
FX[33154] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && sogoridon54(s, sp) ? 7 : 0, hp: (s, src, sp, c) => c.uid === src.uid && sogoridon54(s, sp) ? 7 : 0 } };

// Terrorguard Detonator
FX[33156] = { enter: (s, c, pid) => trig(s, { id: 33156, k: 'ask', a: { pid, uid: c.uid } }),
  k: { ask: (s, a) => mayPick(s, a.pid, tr('Terrorguard Detonator: anderen eigenen Verbündeten zerstören?'), 'Terrorguard Detonator', ownAllies20(s, a.pid, x => x.uid !== a.uid).map(x => x.uid), '33156:sac', a),
    sac: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; destroy(s, t, { cause: 'cost' }); const tg = targetCands(s, a.pid, { ally: true }); if (tg.length) mustPick(s, a.pid, tr('Terrorguard Detonator: Verbündeten zerstören'), 'Terrorguard Detonator', tg, '33156:kill', a); },
    kill: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };

// Pandaren Brewmaster
FX[33164] = { enter: (s, c, pid) => trig(s, { id: 33164, k: 'go', a: { pid, uid: c.uid } }),
  k: { go: (s, a) => { const src = findCharacter(s, a.uid); const p = me(s, a.pid); const h = heroOf(s, a.pid);
    const oppHeroes = foePids(s, a.pid).map(i => heroOf(s, i)).filter(Boolean);
    if (oppHeroes.some(oh => (hpOf(s, h) - (h.damage || 0)) < (hpOf(s, oh) - (oh.damage || 0)))) { if (src) heal(s, a.uid, h.uid, 5); }
    const myAllies = alliesOf(p).length;
    if (foePids(s, a.pid).some(i => myAllies < alliesOf(getPlayer(s, i)).length)) { foePids(s, a.pid).flatMap(i => alliesOf(getPlayer(s, i))).forEach(t => { if (findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: t.uid, amt: 1, dt: 'Melee' }); }); }
    if (foePids(s, a.pid).some(i => me(s, a.pid).hand.length < me(s, i).hand.length)) { drawCards(s, me(s, a.pid), 1); } } } };

// Rexxar the Wanderer
FX[33165] = { enter: (s, c, pid) => trig(s, { id: 33165, k: 'go', a: { pid, uid: c.uid } }),
  k: { go: (s, a) => { const p = me(s, a.pid); const seen = new Set(); const opts = []; p.deck.forEach(id => { const c = CARDS[id]; if (!isAllyCard(c) || !hasType(c, 'Beast') || seen.has(id)) return; seen.add(id); opts.push({ label: c.name, v: id, card: id, ai: (c.cost || 0) }); }); if (!opts.length) { searchMiss(s, a.pid, 'Rexxar the Wanderer'); shuffleInPlace(p); s._hidden = true; return; } opts.push({ label: tr('Nichts nehmen'), v: 0, ai: -1 }); s._hidden = true; ask(s, { pid: a.pid, prompt: tr('Rexxar the Wanderer: Beast-Verbündeten aus dem Deck wählen'), src: 'Rexxar the Wanderer', opts, k: '33165:pick', a: { pid: a.pid }, auto: false }); },
    pick: (s, a, id) => { const p = me(s, a.pid); if (id) { const i = p.deck.indexOf(id); if (i >= 0) { p.deck.splice(i, 1); p.hand.push(makeCardInst(id, false, a.pid)); L(s, tr`${p.hero.name} nimmt ${CARDS[id].name} auf die Hand.`, '', a.pid); } } shuffleInPlace(p); s._hidden = true; } },
  aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Beast') ? 1 : 0,
    hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Beast') ? 1 : 0 } };
// ---- Ende Paket C ----





// ================================================================ Paket D: Ausrüstung, Quests, Location
Object.assign(CARD_ISSUES, {
});
// ---- Paket D: Verhalten (FX) ab hier ----
onEvt('died', (s, d) => { const sn = d.snap; if (!sn || !isAllyCard(CARDS[sn.id] || sn)) return; const pid = sn.wasCtrl || sn.owner; if (pid) (s.allyDied34 = s.allyDied34 || {})[pid] = s.turn; });
function hasRestrictionTag34(c) { if (!c) return false; if (c.unique || c.isPet) return true; const lt = c.limitTags || (CARDS[c.id] && CARDS[c.id].limitTags); return !!(lt && Object.keys(lt).length > 0); }
function isNightElfAlly34(c) { return isAllyCard(c) && (c.race === 'Night Elf' || hasType(c, 'Night Elf')); }

// Boots of Quel'Thalas (33167): "If an ally you controlled was destroyed this turn: [Activate] >>> Target hero or ally has Assault 2 this turn."
FX[33167] = { powers: [actPow('btq', tr('Ziel erhält Assault 2 diesen Zug'), {
    canUse: (s, pid) => (s.allyDied34 || {})[pid] === s.turn || tr('In diesem Zug wurde kein eigener Ally zerstört'),
    slots: (s, pid) => [{ label: tr('Ziel-Held oder Ally'), cands: targetCands(s, pid, { char: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 2, turn: s.turn }); } })] };

// Boots of Speed (33168): "(2) >>> Put this card into your resource row face down and exhausted."
FX[33168] = { powers: [{ key: 'bos', label: tr('In Ressourcenreihe legen (verdeckt, erschöpft)'), cost: 2,
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (c) leavePlay(s, c, 'resource', { exhausted: true }); } }] };

// Circlet of Nobility (33169): "When this armor enters play, draw a card. <p> Your hero has Assault 1. (It has +1 ATK on your turn.)"
FX[33169] = { enter: (s, c, pid) => drawCards(s, me(s, pid), 1),
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 : 0 } };

// Cloak of Flames (33170): "When your hero deals damage to an opposing hero, it may deal 1 fire damage to target ally."
FX[33170] = { on: { damaged: (s, c, d, pid) => { if (d.spid !== pid || d.amt <= 0) return; const src = d.src && findCharacter(s, d.src); const tgt = findCharacter(s, d.tgt); if (!src || src.uid !== heroOf(s, pid).uid || !tgt || tgt.type !== 'Hero' || ctrlOf(s, tgt) === pid) return; trig(s, { id: 33170, k: 'go', a: { pid, src: c.uid } }); } },
    k: { go: (s, a) => { const src = findCharacter(s, a.src); if (!src || !active(s, src)) return; mayPick(s, a.pid, tr('Cloak of Flames: 1 Feuerschaden an ein Ziel-Ally?'), 'Cloak of Flames', targetCands(s, a.pid, { ally: true }), '33170:hit', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -2 : 2); },
        hit: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1, 'Fire', { ability: false }); } } };

// Mask of Death (33171): "(1), [Activate], Destroy this armor >>> Target ally and all other opposing allies with the same name as that ally have -[Health] equal to this armor's DEF this turn."
FX[33171] = { powers: [actPow('mod', tr('Namensgleiche Gegner-Allies: -DEF Leben diesen Zug'), { cost: 1,
    selfCost: (s, it, src) => { it.extra.mdef = defOf(s, src); destroy(s, src, { cause: 'cost' }); },
    slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const def = it.extra.mdef || 0; if (def <= 0) return; const name = t.name;
        addTM(t, { k: 'hp', v: -def, turn: s.turn }); opposingChars(s, it.pl, true).forEach(c => { if (c.uid !== t.uid && c.name === name) addTM(c, { k: 'hp', v: -def, turn: s.turn }); }); } })] };

// Amulet of Spell Shield (33173): "Your hero has Spellshield."
FX[33173] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && c.uid === heroOf(s, sp).uid } };

// Anti-magic Potion (33174): "(2), Destroy this item >>> Prevent all magical damage that would be dealt to target hero or ally this turn."
FX[33174] = { powers: [{ key: 'amp', label: tr('Allen magischen Schaden diesen Zug verhindern'), cost: 2, selfCost: selfDestroyCost,
    slots: (s, pid) => [{ label: tr('Ziel-Held oder Ally'), cands: targetCands(s, pid, { char: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2 }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; ['Arcane', 'Fire', 'Frost', 'Holy', 'Nature', 'Shadow'].forEach(dt => addTM(t, { k: 'noDtIn', dt, turn: s.turn })); } }] };

// Glyph of Omniscience (33175): "[Activate] >>> Reveal the top card of your deck. You may draw that card. If you do, destroy this item."
function glyph75Ask(s, a) { const p = me(s, a.pid); if (!a.ids || !a.ids.length) return; const id = a.ids[0];
    yesNo(s, a.pid, tr`Glyph of Omniscience: ${CARDS[id].name} ziehen? (Dann wird dieses Item zerstört.)`, 'Glyph of Omniscience', '33175:draw', a, true); }
FX[33175] = { powers: [actPow('glyph', tr('Oberste Karte aufdecken (ziehen = zerstört dieses Item)'), {
    resolve: (s, it) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck.pop();
        L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`); fxReveal(s, it.pl, id, 'Glyph of Omniscience', 'reveal', { to: 'deck' });
        if (deckRevealed(s, it.pl, [id], 'Glyph of Omniscience', { k: '33175:after', a: { pid: it.pl, src: it.src } })) return;
        glyph75Ask(s, { pid: it.pl, src: it.src, ids: [id] }); } })],
    k: { after: (s, a) => glyph75Ask(s, a),
        draw: (s, a, v) => { const p = me(s, a.pid); const id = a.ids && a.ids[0]; if (!id) return; if (!v) { p.deck.push(id); return; }
            p.hand.push(makeCardInst(id, false, p.deckOwner || a.pid)); L(s, tr`${p.hero.name} nimmt ${CARDS[id].name} auf die Hand.`, '', a.pid);
            const src = findCharacter(s, a.src); if (src) destroy(s, src); } } };

// Healing Wards (33176): "This item enters play with three ward counters on it. <p> [Activate], Remove a ward counter from this item >>> Put a 0 [Nature] / 1 [Health] Totem token into play with \"Ongoing: Mend 1\". <p> When the last ward counter is removed from this item, destroy it."
Object.assign(CARDS, {
    33508: { id: 33508, name: "Healing Ward", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Totem", allyTypes: ["Totem"], text: "Ongoing: Mend 1", mend: 1, isToken: true }
});
FX[33176] = { enterCounters: { ward: 3 },
    powers: [actPow('ward', tr('Heilendes Schutz-Totem beschwören'), {
        canUse: (s, pid, src) => (src.counters && src.counters.ward > 0) || tr('Keine Schutzmarken'),
        payExtra: (s, it) => { const src = findCharacter(s, it.src); if (src && src.counters && src.counters.ward > 0) { src.counters.ward--; } q(s, { op: 'call', k: 'E:finishPrep', a: {} }); },
        resolve: (s, it) => { makeToken(s, 33508, it.pl); const src = findCharacter(s, it.src); if (src && (src.counters?.ward || 0) <= 0) destroy(s, src); } })] };

// Health Stone (33177): "At the start of your turn, your hero heals 1 damage from itself. <p> (1), Destroy this item >>> Your hero heals 5 damage from itself."
FX[33177] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 33177, k: 'heal1', a: { pid } }); } },
    powers: [{ key: 'stone', label: tr('Zerstören: Held heilt 5'), cost: 1, selfCost: selfDestroyCost, resolve: (s, it) => heroHeal(s, it.pl, heroOf(s, it.pl).uid, 5) }],
    k: { heal1: (s, a) => { const h = heroOf(s, a.pid); if (h.damage > 0) heroHeal(s, a.pid, h.uid, 1); } } };

// Orb of Darkness (33178): "(1), [Activate] >>> Target opponent puts the top three cards of his deck into his graveyard unless he chooses and discards a card."
FX[33178] = { powers: [actPow('orb', tr('Gegner millt 3 oder wirft 1 ab'), { cost: 1,
    modes: (s, pid) => foePids(s, pid).map(i => ({ label: me(s, i).hero.name, v: i, plFoe: true, ai: 1 })),
    resolve: (s, it) => { if (it.mode) FX[33178].k.ask(s, { pid: it.pl, oid: it.mode }); } })],
    k: { ask: (s, a) => { const o = me(s, a.oid); const opts = [{ label: tr('3 oberste Karten ins Grab legen'), v: 'mill', ai: o.hand.length ? 0 : 2 }]; if (o.hand.length) opts.push({ label: tr('1 Karte abwerfen'), v: 'disc', ai: 2 });
            ask(s, { pid: a.oid, prompt: tr('Orb of Darkness: 1 Karte abwerfen oder die 3 obersten Karten ins Grab legen?'), src: 'Orb of Darkness', opts, k: '33178:do', a }); },
        do: (s, a, v) => { if (v === 'disc') { q(s, { op: 'call', k: 'E:discardOne', a: { pid: a.oid, src: 'Orb of Darkness', by: a.pid } }); return; }
            const o = me(s, a.oid); const n = Math.min(3, deckN(s, o)); for (let i = 0; i < n; i++) { const id = o.deck.pop(); o.graveyard.push(makeCardInst(id, false, o.deckOwner || o.id)); } if (n > 0) L(s, tr`${o.hero.name} legt ${n} Karte(n) ins Grab.`, '', a.oid); } } };

// Ring of Protection (33179): "(1), [Activate] >>> Target ally has Protector this turn. (It can exhaust to become the defender when an opposing hero or ally attacks.)"
FX[33179] = { powers: [actPow('rop', tr('Ziel-Ally erhält Protector diesen Zug'), { cost: 1,
    slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'protector', turn: s.turn }); } })] };

// Scroll of Town Portal (33180): "[Basic] (1), Destroy this item >>> Put target ally you control into its owner's hand."
FX[33180] = { powers: [{ key: 'stp', label: tr('Eigenen Ally auf die Hand zurückgeben'), cost: 1, basic: true, selfCost: selfDestroyCost,
    slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false, ai: u => { const c = findCharacter(s, u); return c ? (c.cost || 0) - 2 : 0; } }],
    resolve: (s, it) => { const t = T1(s, it); if (t) bounce(s, t); } }] };

// Claws of Attack (33181): "Dual Wield <p> Assault 6"
FX[33181] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid,
    assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 6 : 0 } };

// Doomhammer (33183): "Allies you control with restriction tags have +3 / +3. (Examples of restriction tags on allies include Pet (1), Thrall (1), Totem (1), and Unique.)"
FX[33183] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasRestrictionTag34(c) ? 3 : 0,
    hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasRestrictionTag34(c) ? 3 : 0 } };

// Kelen's Dagger of Escape (33185): "(1) >>> Remove your hero from combat. If you do, put this weapon into its owner's hand."
FX[33185] = { powers: [{ key: 'escape', label: tr('Held aus dem Kampf entfernen (Waffe auf die Hand)'), cost: 1,
    canUse: (s, pid) => inCombat(s, heroOf(s, pid).uid) || tr('Dein Held ist nicht im Kampf'),
    resolve: (s, it) => { const h = heroOf(s, it.pl); if (!inCombat(s, h.uid)) return; removeFromCombat(s, h.uid); const w = findCharacter(s, it.src); if (w) bounce(s, w); } }] };

// Staff of Silence (33187): "When an opponent plays an ability, add a silence counter to this weapon. <p> Opponents pay (1) more to play abilities for each silence counter on this weapon."
FX[33187] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid !== pid && d.card && d.card.type === 'Ability') trig(s, { id: 33187, k: 'add', a: { uid: c.uid } }); } },
    k: { add: (s, a) => addCounter(s, findCharacter(s, a.uid), 'silence', 1) },
    aura: { cost: (s, src, sp, pid, card) => isFoePid(s, sp, pid) && card.type === 'Ability' ? (src.counters?.silence || 0) : 0 } };

// Wand of Mana Stealing (33188): "When your hero deals combat damage with this weapon to a hero, that hero's controller chooses and discards a card and you draw a card."
FX[33188] = { on: { damaged: (s, c, d, pid) => { if (!d.combat || d.amt <= 0 || d.spid !== pid) return; const src = d.src && findCharacter(s, d.src); const tgt = findCharacter(s, d.tgt); if (!src || src.uid !== heroOf(s, pid).uid || !tgt || tgt.type !== 'Hero') return; const ws = d.weapons || (d.weapon ? [d.weapon] : []); if (!ws.includes(c.uid)) return; trig(s, { id: 33188, k: 'go', a: { pid, oid: d.tpid } }); } },
    k: { go: (s, a) => { drawCards(s, me(s, a.pid), 1); q(s, { op: 'call', k: 'E:discardOne', a: { pid: a.oid, src: 'Wand of Mana Stealing', by: a.pid } }); } } };

// Eternity's End (33189): "Pay (2) to complete this quest. <p> Reward: Put any number of cards from your hand on the bottom of your deck, then draw that many cards."
FX[33189] = { reward: (s, pid) => FX[33189].k.ask(s, { pid, sel: [] }),
    k: { ask: (s, a) => { const p = me(s, a.pid); const sel = a.sel || []; const avail = p.hand.filter(c => !sel.includes(c.uid)); if (!avail.length) { q(s, { op: 'call', k: '33189:fin', a: { pid: a.pid, sel } }); return; }
            ask(s, { pid: a.pid, prompt: tr`Eternity's End: Karten unter dein Deck legen (gewählt: ${sel.length})`, src: "Eternity's End", opts: [{ label: tr('Fertig'), v: '__done', ai: sel.length > 0 ? 1 : 0 }, ...avail.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -1 }))], k: '33189:one', a: { pid: a.pid, sel } }); },
        one: (s, a, v) => { if (!v || v === '__done') { q(s, { op: 'call', k: '33189:fin', a: { pid: a.pid, sel: a.sel || [] } }); return; } FX[33189].k.ask(s, { pid: a.pid, sel: [...(a.sel || []), v] }); },
        fin: (s, a) => { const p = me(s, a.pid); const sel = a.sel || []; if (!sel.length) return; const ids = []; sel.forEach(uid => { const i = p.hand.findIndex(c => c.uid === uid); if (i < 0) return; ids.push(deckId(p.hand.splice(i, 1)[0])); }); if (!ids.length) return; L(s, tr`${p.hero.name} legt ${ids.length} Karte(n) unter das Deck und zieht ${ids.length}.`, '', a.pid); putBottom(s, a.pid, ids, { k: '33189:draw', a: { pid: a.pid, n: ids.length } }); },
        draw: (s, a) => drawCards(s, me(s, a.pid), a.n) } };

// The Founding of Durotar (33190): "Pay (2) to complete this quest. <p> Reward: Draw two cards, then discard a card at random."
FX[33190] = { reward: (s, pid) => { drawCards(s, me(s, pid), 2); q(s, { op: 'call', k: '33190:disc', a: { pid } }); },
    k: { disc: (s, a) => { const p = me(s, a.pid); if (!p.hand.length || auraAny(s, 'noDiscard', a.pid)) return; const c = p.hand[Math.floor(Math.random() * p.hand.length)]; EK.discardDo(s, {}, c.uid); } } };

// The Invasion of Kalimdor (33191): "Pay (3) to complete this quest. <p> Reward: Reveal the top five cards of your deck. Put a revealed ability, ally, or equipment with cost 3 or less into your hand and the rest on the bottom of your deck."
FX[33191] = { reward: (s, pid) => revealPick26(s, pid, 5, id => { const c = CARDS[id]; return c && (c.type === 'Ability' || isAllyCard(c) || isEquip(c)) && (c.cost || 0) <= 3; }, 'The Invasion of Kalimdor') };

// Legacy of the Damned (33192): "[Basic] Destroy an ally you control and pay (4) to complete this quest. <p> Reward: Draw two cards."
FX[33192] = { questCond: (s, pid) => alliesOf(me(s, pid)).length ? null : tr('Du brauchst einen eigenen Ally'),
    questExtra: (s, pid) => mustPick(s, pid, tr('Legacy of the Damned: Welchen eigenen Ally zerstören?'), 'Legacy of the Damned', alliesOf(me(s, pid)).map(x => x.uid), '33192:pay', { pid }, u => -((findCharacter(s, u) || {}).cost || 0)),
    reward: (s, pid) => drawCards(s, me(s, pid), 2),
    k: { pay: (s, a, u) => { const c = findCharacter(s, u); if (c) destroy(s, c, { cause: 'cost' }); q(s, { op: 'call', k: 'E:questPay', a: {} }); } } };

// Path of the Damned (33193): "Pay (1) to complete this quest. <p> Reward: Target player puts the top three cards of his deck into his graveyard."
FX[33193] = { reward: (s, pid) => ask(s, { pid, prompt: tr('Path of the Damned: Welcher Spieler legt die obersten 3 Karten ins Grab?'), src: 'Path of the Damned',
    opts: allPl(s).map(p => ({ label: p.id === pid ? tr('Du selbst') : p.hero.name, v: p.id, ...(p.id === pid ? { plSelf: true } : { plFoe: true }), ai: p.id === pid ? -2 : 2 })), k: '33193:do', a: { pid } }),
    k: { do: (s, a, v) => { const p = me(s, v); const n = Math.min(3, deckN(s, p)); for (let i = 0; i < n; i++) { const id = p.deck.pop(); p.graveyard.push(makeCardInst(id, false, p.deckOwner || p.id)); } if (n > 0) L(s, tr`${p.hero.name} legt ${n} Karte(n) ins Grab.`, '', p.id); } } };

// The Scourge of Lordaeron (33194): "Pay (1) to complete this quest. <p> Reward: Remove all cards in target player's graveyard from the game."
FX[33194] = { reward: (s, pid) => ask(s, { pid, prompt: tr('The Scourge of Lordaeron: Wessen Friedhof wird komplett aus dem Spiel entfernt?'), src: 'The Scourge of Lordaeron',
    opts: allPl(s).map(p => ({ label: p.id === pid ? tr('Dein Friedhof') : tr`Friedhof von ${p.hero.name}`, v: p.id, ...(p.id === pid ? { plSelf: true } : { plFoe: true }), ai: p.id === pid ? (p.graveyard.length > 2 ? -2 : 0) : p.graveyard.length })), k: '33194:do', a: { pid } }),
    k: { do: (s, a, v) => { const p = me(s, v); if (!p.graveyard.length || gyLocked(s, v)) return; const n = p.graveyard.length; p.removed.push(...p.graveyard.splice(0)); L(s, tr`${n} Karte(n) aus ${p.hero.name}s Friedhof werden aus dem Spiel entfernt.`, '', a.pid); } } };

// Terror of the Tides (33195): "Pay (3) to complete this quest. <p> Reward: Reveal the top five cards of your deck. Put a revealed ability, ally, or equipment with cost 3 or more into your hand and the rest on the bottom of your deck."
FX[33195] = { reward: (s, pid) => revealPick26(s, pid, 5, id => { const c = CARDS[id]; return c && (c.type === 'Ability' || isAllyCard(c) || isEquip(c)) && (c.cost || 0) >= 3; }, 'Terror of the Tides') };

// Ashenvale (33196): "Night Elf allies in your hand have Haste 1."
FX[33196] = { aura: { cost: (s, src, sp, pid, card) => pid === sp && isNightElfAlly34(card) && pes(s, pid, 'allyHitHero').length ? -1 : 0 } };

// ---- Ende Paket D ----







// Hungry Ghoul: "This ally can't attack unless you remove two cards in a graveyard from the game." – Angriffskosten (engine.js ATTACK_GY)
ATTACK_GY.push((s, att) => att.id === 33142 && active(s, att) ? 2 : 0);

// Bloodmage Kael'thas: (1) >>> in diesem Zug Karten aus der eigenen Ressourcenreihe spielen (Kosten normal; engine.js RES_PLAY)
FX[33162] = { powers: [{ key: 'kael', label: tr('In diesem Zug Karten aus der Ressourcenreihe spielen'), cost: 1, resolve: (s, it) => addPE(s, it.pl, { k: 'resPlay33' }) }] };
RES_PLAY.push((s, pid, c) => pes(s, pid, 'resPlay33').length > 0 && me(s, pid).resources.some(r => r.card === c));

// Kil'jaeden the Deceiver (Master Hero): zu deinem Zugbeginn zieht jeder Spieler eine Karte; Gegner spielen mit offener Hand und können in
// deinem Zug keine Karten spielen; in deinem Zug darfst du Karten aus gegnerischen Händen spielen (Kosten normal; engine.js OPP_HAND_PLAY)
const kilPids34 = s => allPl(s).filter(p => !p.out && p.hero.id === 33002 && active(s, p.hero)).map(p => p.id);
FX[33002] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c === me(s, pid).hero) trig(s, { id: 33002, k: 'draw', a: { pid } }); } },
    k: { draw: (s) => turnOrder(s).map(i => me(s, i)).filter(p => !p.out).forEach(p => drawCards(s, p, 1)) } };
{ const hr0 = handRevealed; handRevealed = function (s, ownerPid) { return hr0(s, ownerPid) || kilPids34(s).some(k => isFoePid(s, k, ownerPid)); }; }
PLAY_BLOCK14.push((s, pid) => kilPids34(s).some(k => k === s.activePlayer && isFoePid(s, k, pid)) ? tr("Kil'jaeden: In seinem Zug können Gegner keine Karten spielen") : null);
OPP_HAND_PLAY.push((s, pid, owner) => s.activePlayer === pid && kilPids34(s).includes(pid) && isFoePid(s, pid, owner));
// High Warlord Gorebelly: "This ally can attack any number of opposing heroes and/or allies at the same time." (engine.js multiAtkOf), Hardiness (KW9)
FX[33103] = fxMix(KW9.hardiness, { ...(FX[33103] || {}), multiAtk: 99 });   // Hardiness fehlte bisher
