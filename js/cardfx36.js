// ============================================================================
// VERHALTEN – Mists (Set mists, Karten-IDs 37001–37330)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_mists.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    37501: { id: 37501, name: "Bloodworm", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Bloodworm", allyTypes: ["Bloodworm"], text: "", monster: true, isToken: true },   // Bloodsucking Bloodroses
    37502: { id: 37502, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Control Undead
    37503: { id: 37503, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Dreadbark Grove, Gladekeeper Lisbeth, Ancient of the Vale
    37504: { id: 37504, name: "Air Elemental Spirit", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Nature', faction: 'Neutral', race: "Air Elemental Spirit", allyTypes: ["Air","Elemental","Spirit"], text: "Sentinel", sentinel: true, isToken: true },   // Storm, Earth, and Fire
    37505: { id: 37505, name: "Earth Elemental Spirit", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Earth Elemental Spirit", allyTypes: ["Earth","Elemental","Spirit"], text: "Protector", protector: true, isToken: true },   // Storm, Earth, and Fire
    37506: { id: 37506, name: "Fire Elemental Spirit", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Fire', faction: 'Neutral', race: "Fire Elemental Spirit", allyTypes: ["Fire","Elemental","Spirit"], text: "Ferocity", ferocity: true, isToken: true },   // Storm, Earth, and Fire
    37507: { id: 37507, name: "Tiger Beast", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Nature', faction: 'Neutral', race: "Tiger Beast", allyTypes: ["Tiger","Beast"], text: "", monster: true, isToken: true },   // Effigy of Xuen
    37508: { id: 37508, name: "Human", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Alliance', race: "Human", allyClass: 'Warrior', allyTypes: ["Human","Warrior"], text: "Protector", protector: true, isToken: true },   // Portal Master Arion
    37509: { id: 37509, name: "Monster Squirrel Beast", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Monster Squirrel Beast", allyTypes: ["Monster","Squirrel","Beast"], text: "", isToken: true },   // Samope Squirrelkin
    37510: { id: 37510, name: "Mantid", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Mantid", allyTypes: ["Mantid"], text: "", monster: true, isToken: true },   // Grand Empress Shek'zeer
    37511: { id: 37511, name: "Cloud Serpent Beast", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Cloud Serpent Beast", allyTypes: ["Cloud","Serpent","Beast"], text: "", monster: true, isToken: true },   // Li Li Stormstout
    37512: { id: 37512, name: "Sha", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Sha", allyTypes: ["Sha"], text: "", monster: true, isToken: true },   // Taoren, the Soul Burner
    37513: { id: 37513, name: "Sea Turtle Beast", type: 'Ally', cost: 0, atk: 10, hp: 10, atkType: 'Frost', faction: 'Neutral', race: "Sea Turtle Beast", allyTypes: ["Sea","Turtle","Beast"], text: "", monster: true, isToken: true },   // The Wandering Isle
    37514: { id: 37514, name: "Shell", type: 'Armor', cost: 0, def: 5, asub: 'Shell', slot: null, slotMax: 0, text: "", isToken: true },   // Bronzeshell Terrapin
});

// ---------------------------------------------------------------- Mechaniken des Sets (Into the Mists, Fan-Set wowtcgreborn.com)
// Die Comprehensive Rules v7.4 kennen diese Schlüsselwörter nicht – Quelle ist der Erinnerungstext auf den Karten (docs/wow_ocr_mists.txt)
// und das Mists-FAQ (wowtcgreborn.com/mists-faq).

// Inner Peace: "At the end of your turn, if this ally did not attack this turn, [you may] put a +1 / +1 counter on it."
// Die Karten drucken den Erinnerungstext uneinheitlich (Beric Sweetbarrow, Zhu-Li Moonpaw: "you may put"; Jiang Ironfur, Xuan Shadowstep: "put").
// Mists-FAQ: jede Instanz löst einzeln aus.
// Nutzerentscheid 12.12.2026: jede Karte wie gedruckt; ohne Erinnerungstext (z. B. von Aysa Cloudsinger verliehen) „you may“.
const innerPeaceMay = c => { const t = (CARDS[c.id] || {}).text || ''; const m = t.match(/Inner Peace \(([^)]*)\)/); return !m || /you may put/.test(m[1]); };
// Anzahl der Instanzen: gedruckt (cards36.js innerPeace), durch Dauereffekte (aura innerPeace, z. B. Aysa Cloudsinger) und "this turn" (TM innerPeace)
function innerPeaceN(s, c) { return (CARDS[c.id] && CARDS[c.id].innerPeace ? 1 : 0) + (auraSum(s, 'innerPeace', c) || 0) + tms(s, c, 'innerPeace').length; }
onEvt('endOfTurn', (s, d) => {
    for (const e of inPlay(s)) {
        if (e.pid !== d.pid || !isAllyLike(e.c) || !active(s, e.c) || e.c.attackedTurn === s.turn) continue;
        const n = innerPeaceN(s, e.c);
        for (let i = 0; i < n; i++) pushTrig(s, d.pid, e.c.id, [{ op: 'call', k: 'E:innerPeace36', a: { pid: d.pid, uid: e.c.uid, may: i > 0 || innerPeaceMay(e.c) } }], e.c.uid);   // i > 0: verliehene Instanzen
    }
});
EK.innerPeace36 = (s, a) => { const c = findCharacter(s, a.uid); if (!c) return;
    if (a.may) yesNo(s, a.pid, tr`${c.name}: +1/+1-Zähler (Inner Peace)?`, 'Inner Peace', 'E:innerPeace36do', a, true); else EK.innerPeace36do(s, a, 1); };
EK.innerPeace36do = (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) { addCounter(s, c, 'pp1', 1); L(s, tr`${c.name} bekommt einen +1/+1-Zähler (Inner Peace).`, '', a.pid); } };

// Helden (Nutzerentscheid 12.12.2026, keine Reborn-Regeln vorhanden):
// - Monster-Helden (Monster-Symbol statt Fraktion): Fraktion 'Monster' – Klassenkarten, neutrale und Monster-Karten, keine Alliance-/Horde-Karten.
// - Pandaren-Helden ("You can include either [Alliance] or [Horde] cards …"): factionChoice – das Deck legt die Fraktion fest (engine.js deckFactionOf).
for (const c of Object.values(CARDS)) if (c.set === 98 && c.type === 'Hero') { if (c.monster) c.faction = 'Monster'; else if (/\bDeckbuilding: You can include either Alliance or Horde cards\b/.test(c.text || '')) c.factionChoice = true; }

// Rediscover: "Turn a face-down quest or location you control face up." – gewählt wird in der Ressourcenreihe (UI-Regel 6).
// Mehrere offene Locations regelt danach die Engine (CR 410.6g). Ohne passende verdeckte Karte geschieht nichts.
function rediscoverCands(s, pid) { return me(s, pid).resources.filter(r => !r.faceUp && r.card && (r.card.type === 'Quest' || r.card.type === 'Location') && resFaceUpOk(s, r.card.uid)).map(r => r.card); }
function rediscover(s, pid) {
    const l = rediscoverCands(s, pid); if (!l.length) return;
    ask(s, { pid, prompt: tr('Welche verdeckte Quest oder Location deckst du auf?'), src: 'Rediscover',
        opts: l.map(c => ({ label: c.name, v: c.uid, ai: c.type === 'Quest' ? 2 : 1 })), k: 'E:rediscover36', a: { pid } });
}
EK.rediscover36 = (s, a, uid) => { const r = me(s, a.pid).resources.find(x => x.card && x.card.uid === uid); if (!r || r.faceUp) return;
    r.faceUp = true; L(s, tr`${r.card.name} wird aufgedeckt (Rediscover).`, '', a.pid); evt(s, 'resEnters', { pid: a.pid, faceUp: true, uid, id: r.card.id, turned: true }); };

// Journey: "When you place a resource face up into your resource row" – Ereignis resFaceUp (wie White Camel, Set tomb).
// journey(id, fn): fn(s, a) ist die Wirkung, a = { pid, uid }.
function journey(id, fn, extra = {}) {
    return { ...extra, on: { ...(extra.on || {}), resFaceUp: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'journey', a: { pid, uid: c.uid } }); } },
        k: { ...(extra.k || {}), journey: fn } };
}

// ---------------------------------------------------------------- automatisch umgesetzt
FX[37050] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 10, 'Fire'); } } };   // Overcook!: Your hero deals 10 fire damage to target ally.
FX[37240] = {};   // Slitherscale Ripper: Elusive, Stealth
FX[37268] = {};   // Bracers of Defiled Earth: Sentinel (When this armor exhausts for the first time each turn, ready

// ---------------------------------------------------------------- von Hand umgesetzt
// Paket 1: Dauereffekte auf sich selbst
const atkVs36 = (ctx, f) => !!(ctx && ctx.attacking && ctx.target && f(ctx.target));
const anyType36 = (c, ...ts) => !!c && ts.some(t => hasType(c, t));
// Razorclaw Youngling: "This ally has +1 / +1 while you control another Beast ally."
const otherBeast36 = (s, src, sp) => inPlay(s).some(e => e.pid === sp && e.c.uid !== src.uid && isAllyLike(e.c) && active(s, e.c) && hasType(e.c, 'Beast'));
FX[37234] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && otherBeast36(s, src, sp) ? 1 : 0, hp: (s, src, sp, c) => c.uid === src.uid && otherBeast36(s, src, sp) ? 1 : 0 } };
// Dominance Archer Daedelia: "This ally has +2 ATK and Long-Range while attacking Hozen, Jinyu, Mantid, and Mogu."
const daedeliaVs36 = t => anyType36(t, 'Hozen', 'Jinyu', 'Mantid', 'Mogu');
FX[37162] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && atkVs36(ctx, daedeliaVs36) ? 2 : 0,
    kw: (s, src, sp, c, k) => k === 'longRange' && c.uid === src.uid && !!s.battle && s.battle.att === c.uid && daedeliaVs36(findCharacter(s, s.battle.def)) } };
// Mistlurker: "This ally has +4 ATK while attacking an ally with 5 or more remaining health."
FX[37228] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && atkVs36(ctx, t => isAllyLike(t) && hpOf(s, t) - (t.damage || 0) >= 5) ? 4 : 0 } };
// Pukomi the Bloodletter / Furious Troll Berserker: "This ally has +2 ATK while attacking damaged heroes and allies."
FX[37177] = FX[37214] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && atkVs36(ctx, t => (t.damage || 0) > 0) ? 2 : 0 } };
// Thera Heartchill: "This ally has +2 ATK while damaged."
FX[37150] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && (src.damage || 0) > 0 ? 2 : 0 } };
// Beric Sweetbarrow: "Inner Peace … This ally has Assault 1 and Mend 1 for each +1 / +1 counter on it."
const pp36 = c => (c.counters && c.counters.pp1) || 0;
FX[37198] = { assaultN: (s, c) => pp36(c), aura: { mend: (s, src, sp, c) => c.uid === src.uid ? pp36(src) : 0 } };
// Fezzy "Four Fingers": "This ally has Assault 1 for each opposing face-up resource."
FX[37165] = { assaultN: (s, c) => { const pid = ctrlOf(s, c); return allPl(s).filter(p => isFoePid(s, pid, p.id)).reduce((n, p) => n + p.resources.filter(r => r.faceUp).length, 0); } };
// Ignar Firebrand: "This ally has Assault 1 while you control another [Fire] ally."
FX[37132] = { assaultN: (s, c) => { const pid = ctrlOf(s, c); return inPlay(s).some(e => e.pid === pid && e.c.uid !== c.uid && isAllyLike(e.c) && active(s, e.c) && e.c.atkType === 'Fire') ? 1 : 0; } };
// Laedris Moonshadow: "This ally has Elusive and Spellshield while ready."
FX[37138] = { aura: { kw: (s, src, sp, c, k) => (k === 'elusive' || k === 'spellshield') && c.uid === src.uid && !src.exhausted } };
// Zandalari Predator: "This ally has Long-Range and +2 ATK while attacking Beasts, Pets, and Virmen."
const predVs36 = t => anyType36(t, 'Beast', 'Pet', 'Virmen');
FX[37257] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && atkVs36(ctx, predVs36) ? 2 : 0,
    kw: (s, src, sp, c, k) => k === 'longRange' && c.uid === src.uid && !!s.battle && s.battle.att === c.uid && predVs36(findCharacter(s, s.battle.def)) } };
// Vestements of the Thundering Skies: "This armor can prevent only magical damage." (wie Phantom Armor, ARMOR_SKIP)
FX[37278] = {};
ARMOR_SKIP.push((s, x, st) => x.id === 37278 && !['Arcane', 'Fire', 'Frost', 'Holy', 'Nature', 'Shadow'].some(d => dtHas(st, d)));

// Paket 2: Helden (Kräfte nach Kartentext; [Basic] = basic: true, ohne Basic jederzeit mit Priorität)
const P36 = (s, it) => me(s, it.pl);
// Brom Snowbrow: "(4), Flip Brom >>> Target weapon has Assault 4 this turn."
FX[37001] = { powers: [flipPow(tr('Ziel-Waffe hat Assault 4'), 4, { slots: (s, pid) => [{ label: tr('Welche Waffe bekommt Assault 4?'), cands: targetCands(s, pid, { weapon: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }],
    resolve: (s, it) => { const w = T1(s, it); if (w) addTM(w, { k: 'wassault12', v: 4, turn: s.turn }); } })] };
// Durin Battleheim: "(5), Flip Durin >>> Destroy target attacking ally. Durin heals damage from himself equal to that ally's cost."
FX[37002] = { powers: [flipPow(tr('Angreifenden Ally zerstören, heilen'), 5, { slots: (s, pid) => [{ label: tr('Welcher angreifende Ally wird zerstört?'), cands: targetCands(s, pid, { ally: true, filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = t.cost || 0; if (destroy(s, t) !== false) { const h = heroOf(s, it.pl); if (n > 0) heal(s, h.uid, h.uid, n); } } })] };
// Kasbo Squiggleblast: "[Basic] (5), Flip Kasbo >>> 3 shadow damage to target hero or ally. When that character is destroyed this turn, its controller discards a card."
FX[37003] = { powers: [flipPow(tr('3 Schattenschaden'), 5, { basic: true, slots: slotChar(tr('Wer bekommt 3 Schattenschaden?'), true),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'kasbo36', turn: s.turn }); heroDmg(s, it.pl, t.uid, 3, 'Shadow'); } })] };
onEvt('died', (s, d) => { const sn = d.snap; if (sn && (sn.tm || []).some(m => m.k === 'kasbo36' && m.turn === s.turn) && sn.wasCtrl)
    pushTrig(s, sn.wasCtrl, 37003, [{ op: 'call', k: 'E:discard', a: { pid: sn.wasCtrl, n: 1, src: 'Kasbo Squiggleblast' } }]); });
// Olivia Fletcher: "[Basic] (4), Flip Olivia >>> Reveal the top card of your deck. You may place it into your resource row exhausted as an additional resource."
FX[37004] = { powers: [flipPow(tr('Oberste Karte als zusätzliche Ressource'), 4, { basic: true, resolve: (s, it) => extraRes16(s, it.pl, { may: true, exhausted: true, src: 'Olivia Fletcher' }) })] };
// Brikta: "(4), Flip Brikta >>> Choose one: 4 nature damage to target ally, or Brikta heals 4 damage from herself."
FX[37005] = { powers: [flipPow(tr('4 Naturschaden oder 4 heilen'), 4, { modes: () => [{ label: tr('4 Naturschaden an Ziel-Ally'), v: 0, ai: 2 }, { label: tr('Brikta heilt 4'), v: 1, ai: 1 }],
    slots: (s, pid, c, ctx) => ctx && ctx.mode === 1 ? [] : [{ label: tr('Welcher Ally bekommt 4 Naturschaden?'), cands: targetCands(s, pid, { ally: true }), harm: true }],
    resolve: (s, it) => { if (it.mode === 1) { const h = heroOf(s, it.pl); heal(s, h.uid, h.uid, 4); return; } const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Nature'); } })] };
// Hannibal Flabberghast: "[Basic] (4), Flip Hannibal >>> Remove target ally from the game. Hannibal deals shadow damage to himself equal to that ally's cost."
FX[37006] = { powers: [flipPow(tr('Ally aus dem Spiel entfernen'), 4, { basic: true, slots: slotAlly(tr('Welcher Ally wird aus dem Spiel entfernt?'), true),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = t.cost || 0; if (removeFromGame(s, t) !== false && n > 0) { const h = heroOf(s, it.pl); heroDmg(s, it.pl, h.uid, n, 'Shadow'); } } })] };
// Kelethen Suntreader: "(5), Flip Kelethen >>> Kelethen has Invincible this turn."
FX[37007] = { powers: [flipPow(tr('Invincible in diesem Zug'), 5, { resolve: (s, it) => addTM(heroOf(s, it.pl), { k: 'invincible', turn: s.turn }) })] };
// Tokala Gloomwhisper: "[Basic] (3), Flip Tokala >>> Opposing allies have -3 ATK this turn."
FX[37008] = { powers: [flipPow(tr('Gegnerische Allies -3 ATK'), 3, { basic: true, resolve: (s, it) => addGTM(s, it.pl, 'foeAllies', { k: 'atk', v: -3 }) })] };
// Ju Mei Sweetdreamer: "(4), Flip Ju Mei >>> Target player removes the top four cards of their deck from the game."
FX[37009] = { powers: [flipPow(tr('Ziel-Spieler entfernt die obersten vier Karten'), 4, { modes: playerModes(-2, 2),
    resolve: (s, it) => { const p = me(s, it.mode); const n = Math.min(4, p.deck.length); for (let i = 0; i < n; i++) p.removed.push(makeCardInst(p.deck.pop(), false, p.deckOwner || p.id));
        if (n) L(s, tr`${p.hero.name} entfernt die obersten ${n} Karten aus dem Spiel.`, '', it.pl); } })] };
// Li Ting Farsky: "[Basic] (5), Flip Li Ting >>> 3 nature damage to target hero and 3 nature damage to target ally."
FX[37010] = { powers: [flipPow(tr('3 Natur an Held und an Ally'), 5, { basic: true,
    slots: (s, pid) => [{ label: tr('Welcher Held bekommt 3 Naturschaden?'), cands: targetCands(s, pid, { hero: true }), harm: true }, { label: tr('Welcher Ally bekommt 3 Naturschaden?'), cands: targetCands(s, pid, { ally: true }), harm: true }],
    resolve: (s, it) => { const h = T(it, 0)[0], a = T(it, 1)[0]; if (h) heroDmg(s, it.pl, h, 3, 'Nature'); if (a) heroDmg(s, it.pl, a, 3, 'Nature'); } })] };
// Shikari Purepath: "(2), Flip Shikari >>> Rediscover."
FX[37011] = { powers: [flipPow(tr('Rediscover'), 2, { resolve: (s, it) => rediscover(s, it.pl) })] };
// Xiang Su Faintfoot: "[Basic] (4), Flip Xiang Su >>> Destroy target ally with cost 4 or less."
FX[37012] = { powers: [flipPow(tr('Ally mit Kosten 4 oder weniger zerstören'), 4, { basic: true, slots: slotAlly(tr('Welcher Ally (Kosten ≤ 4) wird zerstört?'), true, { filter: c => (c.cost || 0) <= 4 }),
    resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) <= 4) destroy(s, t); } })] };
// Yeon Woo Barrelbreeze: "(2), Flip Yeon Woo >>> Exhaust target hero or ally."
FX[37013] = { powers: [flipPow(tr('Held oder Ally erschöpfen'), 2, { slots: slotChar(tr('Wer wird erschöpft?'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } })] };
// Yuki Keenstone: "[Basic] (3), Flip Yuki >>> Target card in play loses and can't have powers this turn."
FX[37014] = { powers: [flipPow(tr('Karte verliert ihre Kräfte'), 3, { basic: true,
    slots: (s, pid) => [{ label: tr('Welche Karte verliert ihre Kräfte?'), cands: targetCands(s, pid, { char: true, equipment: true, ability: true }), harm: true }],
    resolve: (s, it) => silenceTurn(s, T(it)[0]) })] };
// Zhung Stonestream: "On your turn: (3), Flip Zhung >>> Weapons you control have Assault 3 this turn."
FX[37015] = { powers: [flipPow(tr('Eigene Waffen haben Assault 3'), 3, { myTurn: true, resolve: (s, it) => addPE(s, it.pl, { k: 'zhung36' }) })] };
STAT_MODS.push((s, c, st, ctx) => { if (st !== 'atk' || c.type !== 'Hero' || !ctx || !ctx.weapon || !s.pe || !s.pe.length) return 0; const pid = ctrlOf(s, c);
    if (s.activePlayer !== pid || ctrlOf(s, ctx.weapon) !== pid) return 0; return 3 * pes(s, pid, 'zhung36').length; });   // Assault gilt nur im eigenen Zug
// Cunning Leshang: "[Basic] (3), Flip Leshang >>> Ready target opposing equipment and gain control of it until your next turn."
const equipArr36 = (p, t) => p.hero.weapons.includes(t) ? p.hero.weapons : p.hero.armors.includes(t) ? p.hero.armors : null;
function moveEquip36(s, t, toPid) { const l = locate(s, t.uid); if (!l || l.pid === toPid) return false; const from = equipArr36(getPlayer(s, l.pid), t); if (!from) return false;
    from.splice(from.indexOf(t), 1); const to = getPlayer(s, toPid); (t.type === 'Weapon' ? to.hero.weapons : to.hero.armors).push(t); L(s, tr`🔀 ${t.name}`, '', toPid); return true; }
FX[37016] = { powers: [flipPow(tr('Gegnerische Ausrüstung übernehmen'), 3, { basic: true,
    slots: (s, pid) => [{ label: tr('Welche gegnerische Ausrüstung übernimmst du?'), cands: targetCands(s, pid, { equipment: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const from = ctrlOf(s, t); readyCard(s, t); if (moveEquip36(s, t, it.pl)) t.lesh36 = { from, to: it.pl }; } })] };
onEvt('startOfTurn', (s, d) => { for (const p of allPl(s)) for (const t of [...p.hero.weapons, ...p.hero.armors]) if (t.lesh36 && t.lesh36.to === d.pid) { const b = t.lesh36.from; delete t.lesh36; moveEquip36(s, t, b); } });
// Gimlok: "(3), Flip Gimlok >>> Ready target friendly Pet."
FX[37017] = { powers: [flipPow(tr('Eigenes Pet bereit machen'), 3, { slots: (s, pid) => [{ label: tr('Welches Pet wird bereit gemacht?'), cands: targetCands(s, pid, { ally: true, side: 'friendly', pet: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) readyCard(s, t); } })] };
// Girammess: "[Basic] (3), Destroy an ally you control, flip Girammess >>> shadow damage to target hero equal to the destroyed ally's cost, then heals that much from herself."
FX[37018] = { powers: [flipPow(tr('Eigenen Ally zerstören: Schattenschaden an Held'), 3, { basic: true,
    canUse: (s, pid) => alliesOf(me(s, pid)).length > 0 || tr('Kein eigener Ally'),
    slots: (s, pid) => [{ label: tr('Welcher Held bekommt den Schattenschaden?'), cands: targetCands(s, pid, { hero: true }), harm: true }],
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welchen eigenen Ally zerstörst du?'), 'Girammess', alliesOf(me(s, it.pl)).map(a => a.uid), '37018:pay', {}, u => (findCharacter(s, u).cost || 0) - cardValue(s, findCharacter(s, u)) / 4),
    resolve: (s, it) => { const n = it.gir36 || 0; const t = T(it)[0]; if (!t || n <= 0) return; heroDmg(s, it.pl, t, n, 'Shadow', { after: { k: '37018:heal', a: { pid: it.pl, n } } }); } })],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) { if (s.chainPrep) s.chainPrep.gir36 = c.cost || 0; destroy(s, c, { cause: 'cost' }); } finishPrep(s); },
        heal: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.n); } } };
// Hash'assar: "[Basic] (6), Flip Hash'assar >>> Put target ally card from your graveyard into play if its cost is ≤ the number of resources you control."
FX[37019] = { powers: [flipPow(tr('Ally aus dem Friedhof ins Spiel'), 6, { basic: true,
    slots: (s, pid) => [{ label: tr('Welcher Ally aus deinem Friedhof?'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id])), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const l = gyCard(s, T(it)[0]); if (l && (l.c.cost || 0) <= me(s, it.pl).resources.length) fromGyToPlay(s, l.c.uid, it.pl); } })] };
// Mudseer Mumbo: "(2), Flip Mumbo >>> heals 2 damage from target hero or ally, or 6 if you completed a quest this turn."
FX[37020] = { powers: [flipPow(tr('Heile 2 (6 nach einer Quest)'), 2, { slots: slotChar(tr('Wer wird geheilt?'), false),
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; const q6 = (s.pe || []).some(m => m.k === 'questDone' && m.pid === it.pl && m.turn === s.turn); heroHeal(s, it.pl, t, q6 ? 6 : 2); } })] };
// Royal Guardian Ganyang: "[Basic] (5), Flip Ganyang >>> Put three 1 [Defense] Wall armor tokens into play." (Wall-Token 9902 wie Building a Wall)
FX[37021] = { powers: [flipPow(tr('Drei Wall-Rüstungstokens'), 5, { basic: true, resolve: (s, it) => { for (let i = 0; i < 3; i++) makeToken(s, 9902, it.pl); } })] };
// Soulsapper Akano: "[Basic] (5), Flip Akano >>> Target ally has -2 / -2 this turn."
FX[37022] = { powers: [flipPow(tr('Ziel-Ally -2/-2'), 5, { basic: true, slots: slotAlly(tr('Welcher Ally bekommt -2/-2?'), true),
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: -2, turn: s.turn }); addTM(t, { k: 'hp', v: -2, turn: s.turn }); } } })] };
// Waterspeaker Menshu: "[Basic] (5), Flip Menshu >>> Look at the top three cards of your deck. Put one into your hand and the rest in your graveyard."
FX[37024] = { powers: [flipPow(tr('Oberste drei: eine auf die Hand'), 5, { basic: true, resolve: (s, it) => { const p = P36(s, it), top = topN16(p, 3); if (!top.length) return; s._hidden = true;
        ask(s, { pid: it.pl, prompt: tr('Welche Karte kommt auf die Hand? (Rest in den Friedhof)'), src: 'Waterspeaker Menshu', show: top, opts: top.map((id, i) => ({ label: CARDS[id].name, v: i, card: id, ai: CARDS[id].cost || 0 })), k: '37024:do', a: { pid: it.pl, top } }); } })],
    k: { do: (s, a, v) => { const p = me(s, a.pid), n = a.top.length; const ids = p.deck.splice(p.deck.length - n, n).reverse(); ids.forEach((id, i) => { const c = makeCardInst(id, false, p.deckOwner || a.pid); if (i === v) p.hand.push(c); else p.graveyard.push(c); });
        L(s, tr`Waterspeaker Menshu: eine Karte auf die Hand, ${n - 1} in den Friedhof.`, '', a.pid); } } };
// Yoona: "[Basic] (4), Flip Yoona >>> Destroy target weapon."
FX[37025] = { powers: [flipPow(tr('Waffe zerstören'), 4, { basic: true, slots: (s, pid) => [{ label: tr('Welche Waffe wird zerstört?'), cands: targetCands(s, pid, { weapon: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } })] };
// Zen-Zen: "(3), Flip Zen-Zen >>> Zen-Zen has +3 ATK this combat."
FX[37026] = { powers: [flipPow(tr('+3 ATK in diesem Kampf'), 3, { resolve: (s, it) => { if (s.battle) addTM(heroOf(s, it.pl), { k: 'atk', v: 3, turn: s.turn, combat: s.battle.id }); },
    aiSkip: (s, pid) => !s.battle || (s.battle.att !== heroOf(s, pid).uid && !isDefUid(s, heroOf(s, pid).uid)) })] };
// Xuen, the White Tiger: "Assault 3 <p> At the end of your turn, Xuen deals 6 nature damage divided as you choose to any number of target heroes and/or allies."
CARDS[37027].assault = 3;
FX[37027] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37027, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const l = targetCands(s, a.pid, { char: true }); if (l.length) q(s, { op: 'call', k: 'E:divide13', a: { pid: a.pid, src: a.uid, n: 6, cands: l, dt: 'Nature', name: 'Xuen, the White Tiger' } }); } } };

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
// Paket 3: Fähigkeiten Death Knight, Druid, Hunter
// Bloodsucking Bloodroses: Anhang an Held; zu Beginn deines Zuges zwei Karten vom Deck des Controllers des Helden in den Friedhof;
// je Ally ein 1/1 Bloodworm-Monster-Token, je Fähigkeit/Ausrüstung heilt dein Held 2.
FX[37028] = { slots: (s, pid) => [{ label: tr('An welchen Helden kommt die Krankheit?'), cands: targetCands(s, pid, { hero: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }], resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 37028, k: 'go', a: { pid, h: c.attachedTo } }); } },
    k: { go: (s, a) => { const l = locate(s, a.h); if (!l) return; const o = me(s, l.pid); const ids = o.deck.slice(-2).reverse(); millN(s, l.pid, 2);
        for (const id of ids) { const c = CARDS[id]; if (isAllyCard(c)) makeToken(s, 37501, a.pid); else if (c.type === 'Ability' || isEquip(c)) heroHeal(s, a.pid, heroOf(s, a.pid).uid, 2); } } } };
// Control Undead: "Choose one: 3/3 Ghoul token; or put target ally from an opposing graveyard into play under your control. It has Ferocity and 'At next end of turn, destroy this ally.'"
FX[37029] = { modes: (s, pid) => [{ label: tr('3/3 Ghoul-Token'), v: 0, ai: 2 }, { label: tr('Ally aus gegnerischem Friedhof'), v: 1, ai: foeGyAllies22(s, pid).length ? 3 : -9 }],
    slots: (s, pid, c, ctx) => ctx && ctx.mode === 1 ? [{ label: tr('Welcher Ally aus dem gegnerischen Friedhof?'), cands: foeGyAllies22(s, pid), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }] : [],
    resolve: (s, it) => { if (it.mode !== 1) { makeToken(s, 37502, it.pl); return; } const u = T(it)[0]; if (!u || !gyCard(s, u)) return; fromGyToPlay(s, u, it.pl);
        const c = findCharacter(s, u); if (c && ctrlOf(s, c) === it.pl) { addTM(c, { k: 'ferocity' }); c.cu36 = s.turn; } } };
onEvt('endOfTurn', (s, d) => { for (const p of allPl(s)) for (const c of alliesOf(p)) if (c.cu36 === s.turn) pushTrig(s, p.id, 37029, [{ op: 'call', k: 'E:cu36', a: { uid: c.uid } }], c.uid); });
EK.cu36 = (s, a) => { const c = findCharacter(s, a.uid), l = c && locate(s, a.uid); if (c && l && l.zone === 'party' && c.cu36) destroy(s, c); };
// Desecrated Ground: Anhang an gegnerische Ressource, die verdeckt umgedreht wird; sie kann durch Karten/Effekte nicht aufgedeckt werden (canTurnFaceUp).
const resOf36 = (s, uid) => { for (const p of allPl(s)) { const r = p.resources.find(x => x.card && x.card.uid === uid); if (r) return { r, pid: p.id }; } return null; };
FX[37030] = { slots: (s, pid) => [{ label: tr('Welche gegnerische Ressource wird verdeckt?'), cands: foePids(s, pid).flatMap(i => me(s, i).resources.map(r => r.card.uid)), harm: true, ai: u => { const x = resOf36(s, u); return x && x.r.faceUp ? 5 : 1; } }],
    resolve: (s, it) => { it.dg36 = T(it)[0]; },
    entered: (s, c, pid, it) => { const x = it && it.dg36 && resOf36(s, it.dg36); if (!x) { q(s, { op: 'call', k: 'E:destroyUid13', a: { uid: c.uid } }); return; } c.attachedTo = it.dg36;
        if (x.r.faceUp) { x.r.faceUp = false; L(s, tr`${x.r.card.name} wird verdeckt umgedreht.`, '', pid); } } };
CARDS[37030].attach = false;   // Anhang an eine Ressource: wie Incapacitate über entered (der Engine-Anhangweg kennt nur Charaktere/Karten im Spiel)
RES_NO_FACEUP.push((s, uid) => allPl(s).some(p => (p.ongoing || []).some(o => o.id === 37030 && o.attachedTo === uid && active(s, o))));
onEvt('resDestroyed', (s) => { for (const p of allPl(s)) for (const o of [...p.ongoing]) if (o.id === 37030 && o.attachedTo && !resOf36(s, o.attachedTo)) leavePlay(s, o, 'graveyard', { cause: 'hostLeft' }); });
// Remorseless Winter: "Ongoing: Allies and opposing heroes can't attack unless their controller pays (2) for each attacker. [Basic] (4), [Destroy this] >>> Destroy target ready ally."
FX[37031] = { aura: { atkTax: (s, src, sp, att) => isAllyLike(att) || (att.type === 'Hero' && ctrlOf(s, att) !== sp) ? 2 : 0 },
    powers: [{ key: 'rw', label: tr('Zerstören: bereiten Ally zerstören'), cost: 4, basic: true, selfCost: selfDestroyCost,
        slots: (s, pid) => [{ label: tr('Welcher bereite Ally wird zerstört?'), cands: targetCands(s, pid, { ally: true, filter: c => !isExhausted(s, c) }), harm: true }],
        resolve: (s, it) => { const t = T1(s, it); if (t && !isExhausted(s, t)) destroy(s, t); } }] };
// The Blood Mist: "Allies have -1 [Health] this turn. Rediscover."
FX[37032] = { resolve: (s, it) => { addPE(s, it.pl, { k: 'bloodMist36' }); rediscover(s, it.pl); } };
STAT_MODS.push((s, c, st) => st === 'hp' && isAllyLike(c) && s.pe && s.pe.length ? -pes(s, null, 'bloodMist36').length : 0);
// Dreadbark Grove: drei 1/1 Treants; Ongoing: wenn in deinem Zug dein dritter Ally einem gegnerischen Helden Kampfschaden zufügt, wirft dessen Controller eine Karte ab.
FX[37034] = { resolve: (s, it) => { for (let i = 0; i < 3; i++) makeToken(s, 37503, it.pl); },
    on: { dmg: (s, c, d, pid) => { if (!d.combat || s.activePlayer !== pid || !(d.amt > 0) || !isFoePid(s, pid, d.tpid)) return; const src = findCharacter(s, d.src), t = findCharacter(s, d.tgt);
        if (!src || !t || t.type !== 'Hero' || !isAllyLike(src) || ctrlOf(s, src) !== pid) return;
        const seen = c.dbg36 && c.dbg36.turn === s.turn ? c.dbg36 : (c.dbg36 = { turn: s.turn, uids: [] }); if (seen.uids.includes(src.uid)) return; seen.uids.push(src.uid);
        if (seen.uids.length === 3) trig(s, { id: 37034, k: 'disc', a: { pid: d.tpid } }); } },
    k: { disc: (s, a) => q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Dreadbark Grove' } }) } };
// Ironbark Cat Form: "The next time damage would be dealt to target hero or ally this turn, prevent it. Ongoing: Your hero has Assault 2."
FX[37035] = { slots: slotChar(tr('Wen schützt Ironbark Cat Form?'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 1, whole: true, turn: s.turn }); },
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 2 : 0 } };
// Moon Strike: "X arcane damage to target hero or ally, where X is 1 plus the number of abilities you control."
FX[37036] = { slots: slotChar(tr('Wer bekommt den Arkanschaden?'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 1 + abilitiesOf(s, me(s, it.pl)).length, 'Arcane'); } };
// Mulching Mists: "Destroy target ability or equipment. Rediscover."
FX[37037] = { slots: (s, pid) => [{ label: tr('Welche Fähigkeit oder Ausrüstung wird zerstört?'), cands: targetCands(s, pid, { ability: true, equipment: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); rediscover(s, it.pl); } };
// Yu'lon's Gift: "+3 / +3. When attached ally leaves play, you may destroy target ability or equipment. If you destroyed a card you control this way, draw two cards."
FX[37038] = { slots: slotAlly(tr('Welcher eigene Ally bekommt +3/+3?'), false, { side: 'friendly' }), resolve: attachTo16, aura: attachAura(3, 3) };
FX[37038].leave = (s, sn, dest, info) => { if (!info || info.cause !== 'hostLeft') return; const pid = sn.wasCtrl || sn.owner; pushTrig(s, pid, 37038, [{ op: 'call', k: 'E:yulon36', a: { pid } }]); };   // Anhang geht vor dem Wirt (leavePlay): Auslöser über den eigenen Abgang mit Ursache hostLeft
EK.yulon36 = (s, a) => mayPick(s, a.pid, tr('Welche Fähigkeit oder Ausrüstung zerstörst du?'), "Yu'lon's Gift", targetCands(s, a.pid, { ability: true, equipment: true }), 'E:yulon36do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 1 : 3);
EK.yulon36do = (s, a, u) => { const t = u && findCharacter(s, u); if (!t) return; const mine = ctrlOf(s, t) === a.pid; if (destroy(s, t) !== false && mine) drawCards(s, me(s, a.pid), 2); };
// Crouching Tiger, Hidden Chimera: Anhang an deinen Helden; verhindert die ersten 4 Schaden je Zug; "Destroy this ability >>> Remove your defending hero from combat or interrupt an ability targeting your hero."
FX[37039] = { slots: (s, pid) => [{ label: tr('Dein Held'), cands: [heroOf(s, pid).uid], harm: false }], resolve: attachTo16,
    aura: { prevent: (s, src, sp, t, from, o, amt) => { if (t.uid !== src.attachedTo) return 0; const used = src.ct36 && src.ct36.turn === s.turn ? src.ct36.n : 0; const v = Math.min(amt, Math.max(0, 4 - used)); if (v > 0) src.ct36 = { turn: s.turn, n: used + v }; return v; } },
    powers: [{ key: 'ct', label: tr('Zerstören: Held aus dem Kampf oder Fähigkeit unterbrechen'), selfCost: selfDestroyCost,
        canUse: (s, pid) => (!!s.battle && isDefUid(s, heroOf(s, pid).uid)) || (s.chain || []).some(x => x.kind === 'card' && x.card.type === 'Ability' && (x.targets || []).flat().includes(heroOf(s, pid).uid)) || tr('Weder verteidigt dein Held noch zielt eine Fähigkeit auf ihn'),
        modes: (s, pid) => [...(s.battle && isDefUid(s, heroOf(s, pid).uid) ? [{ label: tr('Verteidigenden Helden aus dem Kampf nehmen'), v: 0, ai: 3 }] : []),
            ...(s.chain || []).filter(x => x.kind === 'card' && x.card.type === 'Ability' && (x.targets || []).flat().includes(heroOf(s, pid).uid)).map(x => ({ label: tr`${x.card.name} unterbrechen`, v: x.card.uid, ai: 4 }))],
        resolve: (s, it) => { if (it.mode === 0) { const h = heroOf(s, it.pl); if (s.battle && isDefUid(s, h.uid)) removeFromCombat(s, h.uid); return; } interruptUid(s, it.mode); } }] };
// Glaive Toss: "Target up to two heroes and/or allies. 3 ranged damage to the first and 2 ranged damage to the second."
FX[37040] = { slots: (s, pid) => [{ label: tr('Wer bekommt 3 Fernkampfschaden?'), cands: targetCands(s, pid, CH), min: 0, max: 1, harm: true }, { label: tr('Wer bekommt 2 Fernkampfschaden?'), cands: targetCands(s, pid, CH), min: 0, max: 1, harm: true }], distinct: true,
    resolve: (s, it) => { const a = T(it, 0)[0], b = T(it, 1)[0]; if (a) heroDmg(s, it.pl, a, 3, 'Ranged'); if (b) heroDmg(s, it.pl, b, 2, 'Ranged'); } };
// Track Into the Mists: Kartentyp nennen, oberste drei aufdecken, bis zu eine Karte dieses Typs auf die Hand, Rest in beliebiger Reihenfolge unter das Deck. Rediscover.
const CARD_TYPES36 = ['Ability', 'Ally', 'Armor', 'Hero', 'Item', 'Location', 'Quest', 'Weapon'];
FX[37042] = { resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Welchen Kartentyp nennst du?'), src: 'Track Into the Mists',
        opts: CARD_TYPES36.map(t => ({ label: tr(t), v: t, ai: me(s, it.pl).deck.filter(id => CARDS[id].type === t || (t === 'Ally' && isAllyCard(CARDS[id]))).length })), k: '37042:go', a: { pid: it.pl }, noSim: true }),
    k: { go: (s, a, t) => { L(s, tr`Track Into the Mists: genannt ${tr(t)}`, '', a.pid); revealTop(s, a.pid, 3, 'Track Into the Mists', { pred: 'type36', t36: t, optional: true }); q(s, { op: 'call', k: 'E:redisc36', a: { pid: a.pid } }); } } };
PRED.type36 = (c, a) => c.type === a.t36 || (a.t36 === 'Ally' && isAllyCard(c));
EK.redisc36 = (s, a) => rediscover(s, a.pid);
// Transmorph Trap: "Trap. Target attacking ally becomes 1 / 1, loses and can't have powers, and is also a Beast until end of turn."
FX[37043] = { alt: TRAP, slots: (s, pid) => [{ label: tr('Welcher angreifende Ally wird verwandelt?'), cands: targetCands(s, pid, { ally: true, filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'tt36', turn: s.turn, at: (s.tt36n = (s.tt36n || 0) + 1) }); addTM(t, { k: 'noPowers', turn: s.turn }); addTM(t, { k: 'addType', t: 'Beast', turn: s.turn }); } };
STAT_SET.push((s, c, st) => { if (!isAllyLike(c) || (st !== 'atk' && st !== 'hp')) return null; const m = tms(s, c, 'tt36').slice(-1)[0]; return m ? { v: 1, t: m.at } : null; });

// Paket 4: Fähigkeiten Mage, Monk, Paladin, Priest
const faceUpN36 = (s, pid) => me(s, pid).resources.filter(r => r.faceUp).length;
const attachN36 = (s, pid) => (me(s, pid).ongoing || []).filter(o => o.attachedTo).length;
// Alter Time: "Ongoing: Journey: You may remove target non-token ally you control from the game. Return that ally to play at end of turn."
FX[37045] = journey(37045, (s, a) => mayPick(s, a.pid, tr('Welcher eigene Ally wird bis zum Zugende entfernt?'), 'Alter Time', targetCands(s, a.pid, { ally: true, side: 'friendly', filter: c => !c.isToken }), '37045:rm', a, u => { const c = findCharacter(s, u); return c && (c.damage > 0 || isExhausted(s, c)) ? 2 : -1; }),
    { k: { rm: (s, a, u) => { const t = u && findCharacter(s, u); if (!t || !removeFromGame(s, t)) return; const l = locate(s, t.uid); if (!l || l.zone !== 'removed') return;
            s.delayed = s.delayed || []; s.delayed.push({ at: 'nextEnd', k: '37045:back', a: { uid: t.uid }, pid: a.pid, srcId: 37045, srcName: 'Alter Time' }); },
        back: (s, a) => { const l = locate(s, a.uid); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); resetInst(l.c); putIntoPlay(s, l.c, l.c.owner || l.pid); } } });
// Encase in Ice: Anhang an gegnerischen Ally mit drei thaw counters; kann nicht angreifen oder erschöpfen; zu Beginn deines Zuges Karten = Zähler ziehen, eine abwerfen, Zähler weg; bei 0 zerstören
FX[37046] = { slots: slotAlly(tr('Welcher gegnerische Ally wird eingefroren?'), true, { side: 'enemy' }), resolve: attachTo16, entered: (s, c) => addCounter(s, c, 'thaw', 3),
    aura: { ...attachedKw16('cantAttack'), cantExhaust: (s, src, sp, c) => !!src.attachedTo && c.uid === src.attachedTo },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37046, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid), l = c && locate(s, a.uid); if (!c || !l || l.zone !== 'ongoing') return; const n = (c.counters || {}).thaw || 0;
            if (n > 0) drawCards(s, me(s, a.pid), n); q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Encase in Ice' } }); q(s, { op: 'call', k: '37046:dec', a }); },
        dec: (s, a) => { const c = findCharacter(s, a.uid), l = c && locate(s, a.uid); if (!c || !l || l.zone !== 'ongoing') return; removeCounter(s, c, 'thaw', 1); if (!((c.counters || {}).thaw > 0)) destroy(s, c); } } };
// Misty Dismissal: "Interrupt target ability, ally, or equipment card. Its controller may Rediscover."
FX[37048] = { slots: (s, pid) => [{ label: tr('Welche Karte wird unterbrochen?'), cands: chainCards(s, c => c.type === 'Ability' || isAllyCard(c) || isEquip(c)), harm: true,
        ai: u => { const x = s.chain.find(i => i.card && i.card.uid === u); return x && isFoePid(s, pid, x.pl) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0]; const x = u && (s.chain || []).find(i => i.card && i.card.uid === u); if (!u || !interruptUid(s, u)) return; const cp = x ? x.pl : null;
        if (cp && rediscoverCands(s, cp).length) yesNo(s, cp, tr('Misty Dismissal: Rediscover (eine verdeckte Quest oder Location aufdecken)?'), 'Misty Dismissal', 'E:redisc36', { pid: cp }, true); } };
// Nether Attunement: oberste fünf aufdecken, eine Fähigkeit/Ally/Ausrüstung mit Kosten ≤ 3 sofort kostenlos spielen, Rest unter das Deck
FX[37049] = { resolve: (s, it) => { const p = me(s, it.pl), n = Math.min(5, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
        L(s, tr`👁 Nether Attunement: ${ids.map(id => CARDS[id].name).join(', ')}`, '', it.pl); fxReveal(s, it.pl, ids, 'Nether Attunement');
        const ok = ids.map((id, i) => i).filter(i => { const c = CARDS[ids[i]]; return (c.type === 'Ability' || isAllyCard(c) || isEquip(c)) && (c.cost || 0) <= 3 && !canPlayImmediately(s, it.pl, makeCardInst(ids[i], false, it.pl), { free: true }); });
        if (!ok.length) { FX[37049].k.done(s, { pid: it.pl, ids, pick: -1 }); return; }
        ask(s, { pid: it.pl, prompt: tr('Welche aufgedeckte Karte spielst du sofort ohne Kosten?'), src: 'Nether Attunement', reveal: ids,
            opts: [...ok.map(i => ({ label: CARDS[ids[i]].name, v: i, ai: (CARDS[ids[i]].cost || 0) + 1 })), { label: tr('Keine'), v: -1, ai: 0 }], k: '37049:done', a: { pid: it.pl, ids } }); },
    k: { done: (s, a, v) => { const pick = v !== undefined ? v : a.pick; const p = me(s, a.pid); const rest = a.ids.filter((id, i) => i !== pick);
        for (const id of rest) p.deck.unshift(id); if (rest.length) L(s, tr`${rest.length} Karten kommen unter das Deck.`, '', a.pid);
        if (pick >= 0) playImmediately(s, a.pid, makeCardInst(a.ids[pick], false, a.pid), { free: true }); } } };
// Diffusing Mists: "Choose one or both: Destroy target ability; or Rediscover."
FX[37052] = { modes: () => [{ label: tr('Ziel-Fähigkeit zerstören'), v: 1, ai: 2 }, { label: tr('Rediscover'), v: 2, ai: 1 }, { label: tr('Beides'), v: 3, ai: 4 }],
    slots: (s, pid, card, ctx) => !ctx || !ctx.mode || ctx.mode & 1 ? [{ label: tr('Welche Fähigkeit wird zerstört?'), cands: targetCands(s, pid, { ability: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }] : [],
    resolve: (s, it) => { if (it.mode & 1) { const t = T1(s, it); if (t) destroy(s, t); } if (it.mode & 2) rediscover(s, it.pl); } };
// Enveloping Mists: Anhang an befreundeten Helden/Ally; heilt beim Auflösen so viel wie offene Ressourcen; Ongoing: Mend 1 je offener Ressource
FX[37053] = { slots: (s, pid) => [{ label: tr('Wer bekommt Enveloping Mists?'), cands: targetCands(s, pid, { char: true, filter: c => friendOf(s, c, pid) }), harm: false }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; it.attachTo = u; heroHeal(s, it.pl, u, faceUpN36(s, it.pl)); },
    aura: { mend: (s, src, sp, c) => src.attachedTo && c.uid === src.attachedTo ? faceUpN36(s, sp) : 0 } };
// Special Delivery!: drei keg counters; drei [Activate]-Kräfte mit "Remove a keg counter"; letzter Zähler weg → zerstören
const keg36 = (key, label, o) => actPow(key, label, { canUse: (s, pid, src) => ((src.counters || {}).keg > 0) || tr('Kein Keg-Zähler'), selfCost: (s, it, src) => { removeCounter(s, src, 'keg', 1); if (!((src.counters || {}).keg > 0)) q(s, { op: 'call', k: 'E:destroyUid13', a: { uid: src.uid } }); }, ...o });
FX[37055] = { entered: (s, c) => addCounter(s, c, 'keg', 3), powers: [
    keg36('k1', tr('Keg: eine Karte ziehen'), { resolve: (s, it) => drawCards(s, me(s, it.pl), 1) }),
    keg36('k2', tr('Keg: Ziel-Helden erschöpfen'), { slots: (s, pid) => [{ label: tr('Welcher Held wird erschöpft?'), cands: targetCands(s, pid, { hero: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }),
    keg36('k3', tr('Keg: 3 Feuerschaden an Ziel-Ally'), { slots: slotAlly(tr('Wer bekommt 3 Feuerschaden?'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Fire'); } })] };
// Storm, Earth, and Fire: drei Elemental-Spirit-Tokens (Sentinel/Protector/Ferocity aufgedruckt); Held kann nicht angreifen, hat Elusive;
// verlässt ein eigener Ally das Spiel und du kontrollierst keinen Elemental Spirit mehr → zerstören
FX[37056] = { resolve: (s, it) => { for (const id of [37504, 37505, 37506]) makeToken(s, id, it.pl); },
    aura: { kw: (s, src, sp, c, k) => (k === 'elusive' || k === 'cantAttack') && c.uid === heroOf(s, sp).uid },
    on: { left: (s, c, d, pid) => { if (d.snap && d.snap.wasCtrl === pid && isAllyCard(CARDS[d.snap.id] || {}) && !alliesOf(me(s, pid)).some(a => hasType(a, 'Elemental') && hasType(a, 'Spirit'))) trig(s, { id: 37056, k: 'die', a: { uid: c.uid } }); } },
    k: { die: (s, a) => { const c = findCharacter(s, a.uid), l = c && locate(s, a.uid); if (c && l && l.zone === 'ongoing') destroy(s, c); } } };
// Tiger Palm: "Your hero has +3 ATK this combat."
FX[37057] = { resolve: (s, it) => { if (s.battle) addTM(heroOf(s, it.pl), { k: 'atk', v: 3, turn: s.turn, combat: s.battle.id }); } };
// Zen Pilgrimage: "Ongoing: You pay (1) less to complete quests. Journey: Draw a card, then choose and discard a card."
FX[37058] = journey(37058, (s, a) => { drawCards(s, me(s, a.pid), 1); q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Zen Pilgrimage' } }); }, { aura: { questLess: (s, src, sp, pid) => pid === sp ? 1 : 0 } });
// Boundless Conviction: "Ongoing: When an ally you control is destroyed, it deals holy damage equal to its cost to target opposing hero."
FX[37059] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl === pid && isAllyCard(CARDS[d.snap.id] || {})) trig(s, { id: 37059, k: 'go', a: { pid, uid: d.snap.uid, n: d.snap.cost || 0 } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr`Welcher gegnerische Held bekommt ${a.n} Heiligschaden?`, 'Boundless Conviction', foePids(s, a.pid).map(i => me(s, i).hero.uid), '37059:dmg', a),
        dmg: (s, a, u) => { if (u && a.n > 0) dealDamage(s, { src: a.uid, tgt: u, amt: a.n, dt: 'Holy', ability: true }); } } };
// Holy Prism: Anhang an eigenen Ally: +2/+2, Spellshield, sein Schaden wird unverhinderbarer Heiligschaden
FX[37061] = { slots: slotAlly(tr('Welcher eigene Ally bekommt Holy Prism?'), false, { side: 'friendly' }), resolve: attachTo16, aura: { ...attachAura(2, 2), ...attachedKw16('spellshield') } };
// Light in the Mist: eigene Helden und Allies Protector diesen Zug; gegnerische verlieren Stealth diesen Zug; Rediscover
FX[37062] = { resolve: (s, it) => { addGTM(s, it.pl, 'party', { k: 'protector' }); addPE(s, it.pl, { k: 'lim36' }); rediscover(s, it.pl); } };
KW_LOSE.push((s, c, k) => k === 'stealth' && !!s.pe && isChar(c) && pes(s, null, 'lim36').some(m => isFoePid(s, m.pid, ctrlOf(s, c))));
// Righteous Shield: "Choose one: 3 unpreventable holy damage to target ally; or three +1 DEF counters on target armor you control. If you control a shield, you may choose both."
const hasShield36 = (s, pid) => heroOf(s, pid).armors.some(a => hasType(a, 'Shield'));
FX[37063] = { modes: (s, pid) => [{ label: tr('3 unverhinderbarer Heiligschaden an Ally'), v: 1, ai: 3 }, { label: tr('Drei +1 DEF-Zähler auf eigene Rüstung'), v: 2, ai: 1 }, ...(hasShield36(s, pid) ? [{ label: tr('Beides'), v: 3, ai: 5 }] : [])],
    slots: (s, pid, card, ctx) => { const out = []; const m = ctx && ctx.mode;
        if (!m || m & 1) out.push({ label: tr('Wer bekommt 3 Heiligschaden?'), cands: targetCands(s, pid, { ally: true }), harm: true });
        if (!m || m & 2) out.push({ label: tr('Welche eigene Rüstung bekommt +3 DEF-Zähler?'), cands: targetCands(s, pid, { armor: true, side: 'friendly' }), harm: false });
        return out; },
    resolve: (s, it) => { let i = 0; if (it.mode & 1) { const t = T(it, i++)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Holy', { unprev: true }); } if (it.mode & 2) { const a = T1(s, it, i); if (a) addCounter(s, a, 'def', 3); } } };
// Speed of Light: "You pay (2) less to play your next card this turn. That card can't be interrupted."
FX[37064] = { resolve: (s, it) => addPE(s, it.pl, { k: 'nextCardLess', v: 2, sol36: true }) };
// Echo of Light: heilt jeden befreundeten Helden/Ally um die Zahl offener Ressourcen; je unverletztem Nicht-Token-Charakter eine Karte
FX[37066] = { resolve: (s, it) => { const n = faceUpN36(s, it.pl); const l = friendPids(s, it.pl).flatMap(i => partyOf(me(s, i))); if (n > 0) for (const c of l) heroHeal(s, it.pl, c.uid, n);
        q(s, { op: 'call', k: 'E:echo36', a: { pid: it.pl } }); } };
EK.echo36 = (s, a) => { const k = partyOf(me(s, a.pid)).filter(c => !c.isToken && !(c.damage > 0)).length; if (k) drawCards(s, me(s, a.pid), k); };
// Halo: Anhang an eigenen Ally +2/+2; ab 2 Anhängen Elusive, ab 3 Absorb, ab 4 unverhinderbarer Heiligschaden
FX[37067] = { slots: slotAlly(tr('Welcher eigene Ally bekommt Halo?'), false, { side: 'friendly' }), resolve: attachTo16,
    aura: { ...attachAura(2, 2), kw: (s, src, sp, c, k) => !!src.attachedTo && c.uid === src.attachedTo && ((k === 'elusive' && attachN36(s, sp) >= 2) || (k === 'absorb' && attachN36(s, sp) >= 3)) } };
// Holy Prism / Halo (ab 4 Anhängen): "if attached ally would deal damage, it deals that much unpreventable holy damage instead"
DMG_PRE.push((s, o) => { if (!o.src) return; for (const p of allPl(s)) for (const a of p.ongoing || []) if (a.attachedTo === o.src && active(s, a) && (a.id === 37061 || (a.id === 37067 && attachN36(s, p.id) >= 4))) { o.dt = 'Holy'; o.dt2 = null; o.unprev = true; return; } });
// Mists of Compulsion: "Ready target opposing ally and gain control of it this turn. It has Ferocity this turn. Rediscover."
FX[37068] = { slots: slotAlly(tr('Welchen gegnerischen Ally übernimmst du?'), true, { side: 'enemy' }),
    resolve: (s, it) => { const t = T1(s, it); if (t) { const from = ctrlOf(s, t); readyCard(s, t); changeControl(s, t, it.pl); addTM(t, { k: 'ferocity', turn: s.turn });
            s.delayed = s.delayed || []; s.delayed.push({ at: 'nextEnd', k: '23043:back', a: { uid: t.uid, to: from }, pid: it.pl, srcId: 37068, srcName: 'Mists of Compulsion' }); } rediscover(s, it.pl); } };
// Cyclone Strikes: "Your hero has Assault 4 and can attack any number of opposing heroes and/or allies at the same time this turn."
FX[37051] = { resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'assault', v: 4, turn: s.turn }); addTM(h, { k: 'multiAtk', n: 99, turn: s.turn }); } };

// Paket 5: Fähigkeiten Priest, Rogue, Shaman, Warlock, Warrior, Doppelklassen
const onField36 = (s, u) => { const l = locate(s, u); return !!l && isInPlayZone(l.zone); };
// Spirit Shell: "Your hero heals 2 damage from target hero or ally. Ongoing: Journey: The next time target hero or ally would be dealt damage this turn, prevent it."
FX[37069] = journey(37069, (s, a) => mustPick(s, a.pid, tr('Wen schützt Spirit Shell vor dem nächsten Schaden?'), 'Spirit Shell', targetCands(s, a.pid, { char: true }), '37069:sh', a, u => friendOf(s, findCharacter(s, u), a.pid) ? 2 : -2),
    { slots: slotChar(tr('Wen heilt Spirit Shell um 2?'), false), resolve: (s, it) => { const t = T(it)[0]; if (t) heroHeal(s, it.pl, t, 2); },
      k: { sh: (s, a, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'shield', v: 1, whole: true, turn: s.turn }); } } });
// Void Shift: Schattenschaden = Schaden am eigenen Helden an Ziel-Ally; tödlich → Held heilt sich um die Kosten des Allies
FX[37070] = { slots: slotAlly(tr('Wer bekommt den Schattenschaden?'), true), resolve: (s, it) => { const t = T1(s, it); const n = heroOf(s, it.pl).damage || 0; if (t && n > 0) heroDmg(s, it.pl, t.uid, n, 'Shadow', { after: { k: 'E:void36', a: { pid: it.pl, u: t.uid, cost: t.cost || 0 } } }); } };
EK.void36 = (s, a) => { const c = findCharacter(s, a.u), l = c && locate(s, a.u); if (a.dealt > 0 && (!l || !isInPlayZone(l.zone) || (c.damage || 0) >= hpOf(s, c))) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.cost); } };
// Blindside Tackle: "Exhaust target hero or ally. If an opponent went first this game, your hero deals 3 melee damage to that character."
FX[37071] = { slots: slotChar(tr('Wer wird erschöpft?'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; exhaust(s, t); if (oppWentFirst(s, it.pl)) heroDmg(s, it.pl, t.uid, 3, 'Melee'); } };
// Combat Potency: Anhang an eigenen Ally, Assault 2; wird der Ally zerstört: darfst du eine andere Combat Potency aus dem Deck auf die Hand nehmen
FX[37073] = { slots: slotAlly(tr('Welcher eigene Ally bekommt Combat Potency?'), false, { side: 'friendly' }), resolve: attachTo16,
    aura: { assault: (s, src, sp, c) => src.attachedTo && c.uid === src.attachedTo ? 2 : 0 },
    leave: (s, sn, dest, info) => { if (info && info.cause === 'hostLeft' && sn.attachedTo) { s.cp36 = (s.cp36 || []).concat([{ host: sn.attachedTo, pid: sn.wasCtrl || sn.owner, turn: s.turn }]); } },
    k: { ask: (s, a) => { if (me(s, a.pid).deck.includes(37073)) yesNo(s, a.pid, tr('Combat Potency: eine weitere Combat Potency aus dem Deck auf die Hand nehmen?'), 'Combat Potency', '37073:get', a, true); },
        get: (s, a, v) => { if (!v) return; const p = me(s, a.pid), i = p.deck.lastIndexOf(37073); if (i < 0) return; p.deck.splice(i, 1); p.hand.push(makeCardInst(37073, false, a.pid)); shuffleInPlace(p); L(s, tr('Combat Potency kommt aus dem Deck auf die Hand.'), '', a.pid); } } };
onEvt('died', (s, d) => { if (!s.cp36 || !d.snap) return; const hit = s.cp36.filter(x => x.host === d.snap.uid); s.cp36 = s.cp36.filter(x => x.host !== d.snap.uid && x.turn === s.turn); if (!s.cp36.length) delete s.cp36;
    for (const x of hit) pushTrig(s, x.pid, 37073, [{ op: 'call', k: '37073:ask', a: { pid: x.pid } }]); });
onEvt('left', (s, d) => { if (s.cp36 && d.snap && !d.snap.destroyed) { const n = s.cp36.filter(x => x.host !== d.snap.uid); if (n.length !== s.cp36.length) { if (n.length) s.cp36 = n; else delete s.cp36; } } });
// Thief in the Mist: Hand des Ziel-Spielers ansehen, eine Karte wählen, die er abwirft; er darf Rediscover
FX[37076] = { modes: playerModes(-2, 3), resolve: (s, it) => { const v = it.mode, p = v && me(s, v); if (!p) return; if (p.hand.length) { if (v !== it.pl) showHand(s, it.pl, v, 'Thief in the Mist');
            ask(s, { pid: it.pl, prompt: tr('Welche Karte muss abgeworfen werden?'), src: 'Thief in the Mist', opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: (c.cost || 0) * (isFoePid(s, it.pl, v) ? 1 : -1) })), k: '37076:do', a: { pid: it.pl, who: v } }); }
        else FX[37076].k.redisc(s, { who: v }); },
    k: { do: (s, a, u) => { if (u) EK.discardDo(s, {}, u); FX[37076].k.redisc(s, a); },
        redisc: (s, a) => { if (rediscoverCands(s, a.who).length) yesNo(s, a.who, tr('Thief in the Mist: Rediscover (eine verdeckte Quest oder Location aufdecken)?'), 'Thief in the Mist', 'E:redisc36', { pid: a.who }, true); } } };
// Elemental Blast: Schadensart wählen (Feuer, Frost, Nahkampf, Natur), 3 Schaden an Ziel-Held oder -Ally
FX[37077] = { modes: () => [['Fire', 'Feuer'], ['Frost', 'Frost'], ['Melee', 'Nahkampf'], ['Nature', 'Natur']].map(([v, l], i) => ({ label: tr(l), v, ai: 4 - i })),
    slots: slotChar(tr('Wer bekommt 3 Schaden?'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, it.mode || 'Fire'); } };
// Energizing Chain: bis zu drei befreundete Helden/Allies: erster +3 ATK, zweiter Smash, dritter Sentinel (diesen Zug)
const fr36 = (s, pid) => targetCands(s, pid, { char: true, filter: c => friendOf(s, c, pid) });
FX[37078] = { distinct: true, slots: (s, pid) => [{ label: tr('Wer bekommt +3 ATK?'), cands: fr36(s, pid), min: 0, max: 1, harm: false }, { label: tr('Wer bekommt Smash?'), cands: fr36(s, pid), min: 0, max: 1, harm: false }, { label: tr('Wer bekommt Sentinel?'), cands: fr36(s, pid), min: 0, max: 1, harm: false }],
    resolve: (s, it) => { const a = T1(s, it, 0), b = T1(s, it, 1), c = T1(s, it, 2); if (a) addTM(a, { k: 'atk', v: 3, turn: s.turn }); if (b) addTM(b, { k: 'smash', turn: s.turn }); if (c) addTM(c, { k: 'sentinel', turn: s.turn }); } };
// Primal Wisdom: "Ongoing: Journey: Ready target ally or weapon you control."
FX[37081] = journey(37081, (s, a) => mustPick(s, a.pid, tr('Welcher eigene Ally oder welche Waffe wird bereit?'), 'Primal Wisdom', targetCands(s, a.pid, { ally: true, weapon: true, side: 'friendly' }), '37081:go', a, u => isExhausted(s, findCharacter(s, u)) ? 2 : 0),
    { k: { go: (s, a, u) => { const t = u && findCharacter(s, u); if (t) readyCard(s, t); } } });
// Dark Soul: Misery: eigener Ally zerstört → 1 Schattenschaden an jeden gegnerischen Helden, Held heilt sich je verursachtem Schaden um 1
FX[37082] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl === pid && isAllyCard(CARDS[d.snap.id] || {})) trig(s, { id: 37082, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { for (const i of foePids(s, a.pid)) heroDmg(s, a.pid, me(s, i).hero.uid, 1, 'Shadow', { after: { k: 'E:misery36', a: { pid: a.pid } } }); } } };
EK.misery36 = (s, a) => { if (a.dealt > 0) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.dealt); } };
// Profane Gateway: oberste sechs aufdecken; darfst einen Demon- oder Sha-Ally mit Kosten ≤ Ressourcen ins Spiel bringen; Rest unter das Deck
FX[37083] = { resolve: (s, it) => { const p = me(s, it.pl), n = Math.min(6, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); const R = p.resources.length;
        L(s, tr`👁 Profane Gateway: ${ids.map(id => CARDS[id].name).join(', ')}`, '', it.pl); fxReveal(s, it.pl, ids, 'Profane Gateway');
        const ok = ids.map((id, i) => i).filter(i => { const c = CARDS[ids[i]]; return isAllyCard(c) && (hasType(c, 'Demon') || hasType(c, 'Sha')) && (c.cost || 0) <= R; });
        if (!ok.length) { FX[37083].k.done(s, { pid: it.pl, ids }, -1); return; }
        ask(s, { pid: it.pl, prompt: tr('Welchen Demon oder Sha bringst du ins Spiel?'), src: 'Profane Gateway', reveal: ids,
            opts: [...ok.map(i => ({ label: CARDS[ids[i]].name, v: i, card: ids[i], ai: (CARDS[ids[i]].cost || 0) + 1 })), { label: tr('Keinen'), v: -1, ai: 0 }], k: '37083:done', a: { pid: it.pl, ids } }); },
    k: { done: (s, a, v) => { const p = me(s, a.pid); const rest = a.ids.filter((id, i) => i !== v); for (const id of rest) p.deck.unshift(id); if (rest.length) L(s, tr`${rest.length} Karten kommen unter das Deck.`, '', a.pid);
        if (v >= 0) putIntoPlay(s, makeCardInst(a.ids[v], false, a.pid), a.pid); } } };
// Soul Fire: "Choose one: Remove target ability, ally, or equipment with one or more counters on it from the game; or your hero deals 3 fire damage to target opposing hero."
const hasCounters36 = c => !!c.counters && Object.values(c.counters).some(n => n > 0);
FX[37086] = { modes: (s, pid) => [...targetCands(s, pid, { ally: true, ability: true, equipment: true, filter: hasCounters36 }).length ? [{ label: tr('Karte mit Zählern aus dem Spiel entfernen'), v: 1, ai: 2 }] : [],
        ...targetCands(s, pid, { hero: true, side: 'enemy' }).length ? [{ label: tr('3 Feuerschaden an gegnerischen Helden'), v: 2, ai: 1 }] : []],   // nur Modi mit gültigem Ziel
    slots: (s, pid, card, ctx) => ctx && ctx.mode === 2 ? [{ label: tr('Welcher gegnerische Held bekommt 3 Feuerschaden?'), cands: targetCands(s, pid, { hero: true, side: 'enemy' }), harm: true }]
        : [{ label: tr('Welche Karte mit Zählern wird aus dem Spiel entfernt?'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true, filter: hasCounters36 }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (it.mode === 2) heroDmg(s, it.pl, t.uid, 3, 'Fire'); else if (hasCounters36(t)) removeFromGame(s, t); } };
// Spreading Shadowmist: 1 Schattenschaden an jeden Ally; wurde dabei ein Ally tödlich getroffen, wiederholen; Rediscover
const ssm36 = (s, pid) => { const run = { pid, fatal: false }; s.ssm36 = run; for (const c of allPl(s).flatMap(p => alliesOf(p)).filter(c => (c.damage || 0) < hpOf(s, c))) heroDmg(s, pid, c.uid, 1, 'Shadow', { after: { k: 'E:ssm36hit', a: { u: c.uid } } }); q(s, { op: 'call', k: 'E:ssm36next', a: { pid } }); };
EK.ssm36hit = (s, a) => { const c = findCharacter(s, a.u), l = c && locate(s, a.u); if (a.dealt > 0 && s.ssm36 && (!l || !isInPlayZone(l.zone) || (c.damage || 0) >= hpOf(s, c))) s.ssm36.fatal = true; };
EK.ssm36next = (s, a) => { const f = s.ssm36 && s.ssm36.fatal; delete s.ssm36; if (f && allPl(s).some(p => alliesOf(p).some(c => (c.damage || 0) < hpOf(s, c)))) ssm36(s, a.pid); else rediscover(s, a.pid); };
FX[37087] = { resolve: (s, it) => ssm36(s, it.pl) };
// Draconic Roar: gegnerischen Ally oben auf das Deck seines Besitzers; wenn ja, 4 Nahkampfschaden an den Helden seines Controllers
FX[37089] = { slots: slotAlly(tr('Welcher gegnerische Ally kommt oben auf das Deck?'), true, { side: 'enemy' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const pid = ctrlOf(s, t); leavePlay(s, t, 'deckTop', { destroyed: false }); const l = locate(s, t.uid); if ((!l || l.zone === 'deck') && pid && !onField36(s, t.uid)) heroDmg(s, it.pl, heroOf(s, pid).uid, 4, 'Melee'); } };
// Finality: "Double the ATK of each Two-Handed weapon you control this turn."
FX[37090] = { resolve: (s, it) => { for (const w of heroOf(s, it.pl).weapons) if (w.twoHanded) addTM(w, { k: 'final36', turn: s.turn }); } };
WATK_MULT.push((s, w) => w.tm && hasTM(s, w, 'final36') ? 2 : 1);
// Manifested Anger: Token-Kopie eines eigenen Allies mit Ferocity und "kann nur Helden angreifen"; am nächsten Zugende zerstören
FX[37091] = { slots: slotAlly(tr('Welcher eigene Ally wird kopiert?'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const c = copyAlly26(s, it.pl, t); if (!c) return; addTM(c, { k: 'ferocity' }); addTM(c, { k: 'onlyHeroes24' });
        s.delayed = s.delayed || []; s.delayed.push({ at: 'nextEnd', k: 'E:destroyUid13', a: { uid: c.uid }, pid: it.pl, srcId: 37091, srcName: 'Manifested Anger' }); } };
// Spreading Violence: "Ongoing: When a non-token ally enters play, your hero deals 1 melee damage to it."
FX[37092] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && isAllyCard(a) && !a.isToken) trig(s, { id: 37092, k: 'go', a: { pid, u: d.uid } }); } },
    k: { go: (s, a) => { if (onField36(s, a.u)) heroDmg(s, a.pid, a.u, 1, 'Melee'); } } };
// Echoing Flames: Feuerschaden = offene Ressourcen an bis zu zwei Ziel-Allies
FX[37093] = { distinct: true, slots: (s, pid) => [{ label: tr('Erster Ally für den Feuerschaden'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: true }, { label: tr('Zweiter Ally für den Feuerschaden'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: true }],
    resolve: (s, it) => { const n = faceUpN36(s, it.pl); if (!n) return; for (const i of [0, 1]) { const u = T(it, i)[0]; if (u) heroDmg(s, it.pl, u, n, 'Fire'); } } };
// Freeze in Place: unterbrechen, außer der Controller zahlt (1) je offener Ressource des Spielers dieser Karte
FX[37094] = { slots: (s, pid) => [{ label: tr('Welche Fähigkeit oder welcher Ally wird unterbrochen?'), cands: chainCards(s, c => c.type === 'Ability' || isAllyCard(c)), harm: true, ai: u => { const i = s.chain.find(x => x.card && x.card.uid === u); return i && isFoePid(s, pid, i.pl) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; const n = faceUpN36(s, it.pl); if (n > 0) taxInterrupt(s, u, n, 'Freeze in Place'); else interruptUid(s, u); } };
// Gear Smash: Ausrüstung zerstören, wenn ihre Kosten ≤ Kosten einer eigenen Waffe oder eines eigenen Pets
const gearMax36 = (s, pid) => Math.max(-1, ...heroOf(s, pid).weapons.map(w => w.cost || 0), ...alliesOf(me(s, pid)).filter(c => c.isPet || hasType(c, 'Pet')).map(c => c.cost || 0));
FX[37095] = { slots: (s, pid) => [{ label: tr('Welche Ausrüstung wird zerstört?'), cands: targetCands(s, pid, { equipment: true }), harm: true, ai: u => { const c = findCharacter(s, u); return ctrlOf(s, c) === pid ? -5 : (c.cost || 0) <= gearMax36(s, pid) ? 5 : -1; } }],
    resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) <= gearMax36(s, it.pl)) destroy(s, t); } };
// Growth Spurt: Anhang an eigenen Beast- oder Pet-Ally: +5/+5, Conspicuous, Smash
FX[37096] = { slots: (s, pid) => [{ label: tr('Welcher eigene Beast- oder Pet-Ally bekommt Growth Spurt?'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: c => hasType(c, 'Beast') || c.isPet || hasType(c, 'Pet') }), harm: false }],
    resolve: attachTo16, aura: { ...attachAura(5, 5), ...attachedKw16('conspicuous', 'smash') } };
// Hot Streak: eigene [Fire]-Allies haben Ferocity; kommt ein [Fire]-Ally unter deine Kontrolle ins Spiel: 1 Feuerschaden an jeden gegnerischen Helden
const fireAlly36 = c => isAllyLike(c) && c.atkType === 'Fire';
FX[37097] = { aura: { kw: (s, src, sp, c, k) => k === 'ferocity' && fireAlly36(c) && ctrlOf(s, c) === sp },
    on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && d.pid === pid && fireAlly36(a)) trig(s, { id: 37097, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { for (const i of foePids(s, a.pid)) heroDmg(s, a.pid, me(s, i).hero.uid, 1, 'Fire'); } } };
// Mind Trauma: jeden gegnerischen Helden und Ally erschöpfen; je so erschöpftem Charakter legt dessen Controller die obersten zwei Karten in den Friedhof
FX[37098] = { resolve: (s, it) => { for (const i of foePids(s, it.pl)) { let n = 0; for (const c of partyOf(me(s, i))) { if (isExhausted(s, c)) continue; exhaust(s, c); if (isExhausted(s, c)) n++; } if (n) millN(s, i, 2 * n); } } };
// Mogu Mentality: Anhang an eigenen Ally; Kampfschaden an gegnerischen Helden → dessen Controller wirft ab; Ally zerstört → Karte ziehen
FX[37099] = { slots: slotAlly(tr('Welcher eigene Ally bekommt Mogu Mentality?'), false, { side: 'friendly' }), resolve: attachTo16,
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 37099, k: 'disc', a: { pid: d.tpid } }); } },
    leave: (s, sn, dest, info) => { if (info && info.cause === 'hostLeft' && sn.attachedTo) s.mm36 = (s.mm36 || []).concat([{ host: sn.attachedTo, pid: sn.wasCtrl || sn.owner }]); },
    k: { disc: (s, a) => q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Mogu Mentality' } }), draw: (s, a) => drawCards(s, me(s, a.pid), 1) } };
onEvt('died', (s, d) => { if (!s.mm36 || !d.snap) return; const hit = s.mm36.filter(x => x.host === d.snap.uid); s.mm36 = s.mm36.filter(x => x.host !== d.snap.uid); if (!s.mm36.length) delete s.mm36;
    for (const x of hit) pushTrig(s, x.pid, 37099, [{ op: 'call', k: '37099:draw', a: { pid: x.pid } }]); });
onEvt('left', (s, d) => { if (s.mm36 && d.snap) { const n = s.mm36.filter(x => x.host !== d.snap.uid); if (n.length) s.mm36 = n; else delete s.mm36; } });
// Ruin or Recall: "Choose one: Destroy target ability; or put target ability from your graveyard into your hand. Remove this card from the game."
FX[37100] = { modes: () => [{ label: tr('Ziel-Fähigkeit zerstören'), v: 1, ai: 2 }, { label: tr('Fähigkeit aus dem Friedhof auf die Hand'), v: 2, ai: 1 }],
    slots: (s, pid, card, ctx) => ctx && ctx.mode === 2 ? [{ label: tr('Welche Fähigkeit kommt aus deinem Friedhof auf die Hand?'), cands: gyCands(s, pid, c => c.type === 'Ability' && c.id !== 37100), harm: false, gy: true, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }]
        : [{ label: tr('Welche Fähigkeit wird zerstört?'), cands: targetCands(s, pid, { ability: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    resolve: (s, it) => { it.dest = 'removed'; const u = T(it)[0]; if (!u) return; if (it.mode === 2) { const g = gyCard(s, u); if (g) { const p = me(s, g.pid); p.graveyard.splice(p.graveyard.indexOf(g.c), 1); p.hand.push(g.c); } } else { const t = T1(s, it); if (t) destroy(s, t); } } };
// Sever Soul and Steel: "Choose one: Remove target equipment from the game; or remove target damaged ally from the game."
FX[37101] = { modes: () => [{ label: tr('Ausrüstung aus dem Spiel entfernen'), v: 1, ai: 1 }, { label: tr('Verletzten Ally aus dem Spiel entfernen'), v: 2, ai: 2 }],
    slots: (s, pid, card, ctx) => ctx && ctx.mode === 2 ? [{ label: tr('Welcher verletzte Ally wird entfernt?'), cands: targetCands(s, pid, { ally: true, damaged: true }), harm: true }]
        : [{ label: tr('Welche Ausrüstung wird entfernt?'), cands: targetCands(s, pid, { equipment: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (it.mode === 2 && !(t.damage > 0)) return; removeFromGame(s, t); } };
// Claw and Fist Style: "Ongoing: Your hero has Assault 1. For each two abilities you control, your hero has an additional Assault 1."
FX[37104] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 + Math.floor(abilitiesOf(s, me(s, sp)).length / 2) : 0 } };
// Detox: "Destroy all abilities. Your hero heals 2 damage from itself for each ability destroyed this way."
FX[37105] = { resolve: (s, it) => { let n = 0; for (const p of allPl(s)) for (const c of [...(p.ongoing || []), ...totemsOf(p)]) { if (!onField36(s, c.uid)) continue; destroy(s, c); if (!onField36(s, c.uid)) n++; } const h = heroOf(s, it.pl); if (n) heal(s, h.uid, h.uid, 2 * n); } };

// Paket 6: Allies (Teil 1)
const faceUpRes36 = (s, pid) => me(s, pid).resources.filter(r => r.faceUp && r.card).map(r => r.card.uid);
const turnDown36 = (s, uid) => { const x = resOf36(s, uid); if (x && x.r.faceUp) { x.r.faceUp = false; L(s, tr`${x.r.card.name} wird verdeckt umgedreht.`, '', x.pid); return true; } return false; };
// Ichabod: "Journey: Each player reveals the top card of their deck. You may have each player put those cards into its owner's graveyard."
FX[37041] = journey(37041, (s, a) => { const l = livePids(s).filter(i => me(s, i).deck.length); if (!l.length) return;
    for (const i of l) { const id = me(s, i).deck[me(s, i).deck.length - 1]; L(s, tr`👁 ${me(s, i).hero.name} deckt auf: ${CARDS[id].name}`, '', i); fxReveal(s, i, id, 'Ichabod', 'reveal'); }
    yesNo(s, a.pid, tr('Ichabod: alle aufgedeckten Karten in die Friedhöfe legen?'), 'Ichabod', '37041:mill', { pid: a.pid, l }, l.filter(i => isFoePid(s, a.pid, i)).length >= l.filter(i => i === a.pid).length); },
    { k: { mill: (s, a, v) => { if (v) for (const i of a.l) millN(s, i, 1); } } });
// Krobaash: "Destroy another ally you control >>> Krobaash has Invincible this turn."
FX[37084] = { powers: [{ key: 'krob', label: tr('Anderen eigenen Ally zerstören: Invincible diesen Zug'), canUse: (s, pid, src) => alliesOf(me(s, pid)).some(a => a.uid !== src.uid) || tr('Kein anderer eigener Ally'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welcher andere eigene Ally wird zerstört?'), 'Krobaash', alliesOf(me(s, it.pl)).filter(a => a.uid !== it.src).map(a => a.uid), '37084:pay', {}, u => -cardValue(s, findCharacter(s, u))),
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && onField36(s, c.uid)) addTM(c, { k: 'invincible', turn: s.turn }); }, aiSkip: () => true }],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c, { cause: 'cost' }); finishPrep(s); } } };
// Shakuum: Ins Spiel kommen → 1 Schattenschaden an gegnerischen verletzten Helden oder Ally ("when it is revealed from your deck" fehlt, siehe CARD_ISSUES)
const shakuum36 = (s, a) => mustPick(s, a.pid, tr('Wer bekommt 1 Schattenschaden von Shakuum?'), 'Shakuum', targetCands(s, a.pid, { char: true, side: 'enemy', damaged: true }), '37085:dmg', a);
FX[37085] = { enter: (s, c, pid) => trig(s, { id: 37085, k: 'go', a: { pid, uid: c.uid } }), k: { go: shakuum36, dmg: (s, a, u) => { if (u) dealDamage(s, { src: a.uid, tgt: u, amt: 1, dt: 'Shadow', ability: true }); } } };
// Aaruna the Watcher: "As an additional cost to play, choose and turn a face-up resource you control face down."
FX[37116] = { canPlay: (s, pid) => faceUpRes36(s, pid).length > 0 || tr('Keine offene Ressource'),
    addCost: (s, it) => mustPick(s, it.pl, tr('Welche offene Ressource drehst du verdeckt um?'), 'Aaruna the Watcher', faceUpRes36(s, it.pl), '37116:pay', {}, () => 0),
    k: { pay: (s, a, u) => { if (u) turnDown36(s, u); finishPrep(s); } } };
// Admiral Taylor: verteidigt gegen einen Nicht-[Alliance]-Helden/Ally → darf eine eigene Quest ohne Kosten abschließen
FX[37117] = { on: { defends: (s, c, d, pid) => { const att = findCharacter(s, d.att); if (d.def === c.uid && att && att.faction !== 'Alliance') trig(s, { id: 37117, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const l = freeQuests27(s, a.pid); if (l.length) mayPick(s, a.pid, tr('Welche Quest schließt du ohne Kosten ab?'), 'Admiral Taylor', l, '37117:q', a, () => 3); },
        q: (s, a, u) => { if (!u || !freeQuests27(s, a.pid).includes(u)) return; s.questPrep = { pid: a.pid, uid: u, free: true }; EK.questPay(s, {}); } } };
// Alchemist Zori: "(2) >>> Target friendly hero or ally has Shadow Resistance this turn."
FX[37118] = { powers: [{ key: 'zori', label: tr('Schattenresistenz diesen Zug'), cost: 2, slots: (s, pid) => [{ label: tr('Wer bekommt Schattenresistenz?'), cands: fr36(s, pid), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'resist10', dt: 'Shadow', turn: s.turn }); }, aiSkip: () => true }] };
// Anduin, Lost Prince: Mend 1 je Kartentyp, den du kontrollierst; unverletzte eigene Helden und Allies haben Assault 1
const typesCtrl36 = (s, pid) => { const p = me(s, pid), t = new Set(['Hero']); if (p.allies.some(c => isAllyCard(c))) t.add('Ally'); if ((p.ongoing || []).length || totemsOf(p).length) t.add('Ability');
    for (const w of p.hero.weapons) t.add('Weapon'); for (const a of p.hero.armors) t.add(a.type); for (const r of p.resources) if (r.faceUp && r.card) t.add(r.card.type); return t.size; };
FX[37119] = { aura: { mend: (s, src, sp, c) => c.uid === src.uid ? typesCtrl36(s, sp) : 0, assault: (s, src, sp, c) => isChar(c) && ctrlOf(s, c) === sp && !(c.damage > 0) ? 1 : 0 } };
// Apprentice Pip: "While your hero is undamaged, this ally has Elusive and Spellshield."
FX[37120] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && (k === 'elusive' || k === 'spellshield') && !(heroOf(s, sp).damage > 0) } };
// Buck Ehn: "When this ally enters play, target Dwarf hero or ally has Assault 2 and Long-Range this turn."
FX[37124] = { enter: (s, c, pid) => trig(s, { id: 37124, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Welcher Zwerg bekommt Assault 2 und Long-Range?'), 'Buck Ehn', targetCands(s, a.pid, { char: true, filter: c => c.race === 'Dwarf' }), '37124:do', a, u => friendOf(s, findCharacter(s, u), a.pid) ? 2 : -2),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) { addTM(t, { k: 'assault', v: 2, turn: s.turn }); addTM(t, { k: 'longRange', turn: s.turn }); } } } };
// Bumi Stillspark: "When this ally is destroyed, if you control another Monk, you may draw a card."
const monk36 = (s, pid) => partyOf(me(s, pid)).some(c => c.class === 'Monk' || c.allyClass === 'Monk');
FX[37125] = { leave: onDestroyed(37125),
    k: { died: (s, a) => { if (monk36(s, a.pid)) yesNo(s, a.pid, tr('Bumi Stillspark: eine Karte ziehen?'), 'Bumi Stillspark', '37125:do', a, true); }, do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
// Defender Wesley: "At the start of your turn, this ally deals 1 melee damage to target opposing damaged hero or ally."
FX[37126] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37126, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Wer bekommt 1 Nahkampfschaden von Defender Wesley?'), 'Defender Wesley', targetCands(s, a.pid, { char: true, side: 'enemy', damaged: true }), '37126:dmg', a),
        dmg: (s, a, u) => { if (u && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: 1, dt: 'Melee', ability: true }); } } };
// Dreadbringer Karvus: "Heroes and allies have -1 / -1 while in combat with this ally."
const inCombatWith36 = (s, a, b) => !!s.battle && ((s.battle.att === a && isDefUid(s, b)) || (s.battle.att === b && isDefUid(s, a)));
FX[37127] = { aura: { atk: (s, src, sp, c) => c.uid !== src.uid && isChar(c) && inCombatWith36(s, src.uid, c.uid) ? -1 : 0, hp: (s, src, sp, c) => c.uid !== src.uid && isChar(c) && inCombatWith36(s, src.uid, c.uid) ? -1 : 0 } };
// Edrick Felmane: Ins Spiel → darfst einen anderen eigenen Ally zerstören; wenn ja, Rediscover
FX[37128] = { enter: (s, c, pid) => trig(s, { id: 37128, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welchen anderen eigenen Ally zerstörst du für Rediscover?'), 'Edrick Felmane', alliesOf(me(s, a.pid)).filter(c => c.uid !== a.uid).map(c => c.uid), '37128:do', a, u => rediscoverCands(s, a.pid).length && findCharacter(s, u).isToken ? 1 : -1),
        do: (s, a, u) => { const c = u && findCharacter(s, u); if (!c || !onField36(s, u)) return; destroy(s, c); if (!onField36(s, u)) rediscover(s, a.pid); } } };
// Explorer Rohar: "Journey: Target ally you control has Absorb this turn."
FX[37129] = journey(37129, (s, a) => mustPick(s, a.pid, tr('Welcher eigene Ally bekommt Absorb?'), 'Explorer Rohar', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '37129:do', a), { k: { do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'absorb', turn: s.turn }); } } });
// Gladekeeper Lisbeth: "When damage is healed from a friendly hero or ally, put a 1/1 Treant ally token into play."
FX[37130] = { on: { healed: (s, c, d, pid) => { const t = findCharacter(s, d.tgt || d.uid); if (t && d.amt > 0 && friendOf(s, t, pid)) trig(s, { id: 37130, k: 'go', a: { pid } }); } }, k: { go: (s, a) => makeToken(s, 37503, a.pid) } };
// Glohen Stoneskin: "If this ally would be dealt damage, prevent all but 1 of it."
FX[37131] = { selfPrevent: (s, t, tpid, src, o, amt) => amt > 1 ? amt - 1 : 0 };
// Jermaine Remington: "Allies you control with Stealth have Assault 1."
FX[37133] = { aura: { assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && kwHas(s, c, 'stealth') ? 1 : 0 } };
// Jolee Felpath: "Journey: This ally deals 1 fire damage to each hero and ally."
FX[37134] = journey(37134, (s, a) => { if (!onField36(s, a.uid)) return; for (const c of allPl(s).flatMap(p => partyOf(p))) dealDamage(s, { src: a.uid, tgt: c.uid, amt: 1, dt: 'Fire', ability: true }); });
// Kirin Tor Arcanist: "When an ability enters play under your control, you may draw a card."
FX[37135] = { on: { entersPlay: (s, c, d, pid) => { const x = findCharacter(s, d.uid); if (x && x.type === 'Ability' && d.pid === pid) trig(s, { id: 37135, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Kirin Tor Arcanist: eine Karte ziehen?'), 'Kirin Tor Arcanist', '37135:do', a, true), do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
// Kirin Tor Librarian Quazi: Ins Spiel → darfst eine offene eigene Ressource verdeckt umdrehen; wenn ja, 1 Arkanschaden an jeden gegnerischen Helden und Ally
FX[37136] = { enter: (s, c, pid) => trig(s, { id: 37136, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welche offene Ressource drehst du für 1 Arkanschaden verdeckt um?'), 'Kirin Tor Librarian Quazi', faceUpRes36(s, a.pid), '37136:do', a, () => 1),
        do: (s, a, u) => { if (!u || !turnDown36(s, u) || !onField36(s, a.uid)) return; for (const c of opposingChars(s, a.pid)) dealDamage(s, { src: a.uid, tgt: c.uid, amt: 1, dt: 'Arcane', ability: true }); } } };
// Ludvika Lightstone: "[Basic] Destroy this ally >>> Destroy target ability and all other abilities with the same cost."
FX[37139] = { powers: [{ key: 'lud', label: tr('Zerstören: Fähigkeit und alle mit gleichen Kosten zerstören'), basic: true, selfCost: selfDestroyCost,
    slots: (s, pid) => [{ label: tr('Welche Fähigkeit wird zerstört (mit allen gleich teuren)?'), cands: targetCands(s, pid, { ability: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const cost = t.cost || 0; const l = allPl(s).flatMap(p => abilitiesOf(s, p)).filter(c => c.uid !== t.uid && (c.cost || 0) === cost); destroy(s, t); for (const c of l) if (onField36(s, c.uid)) destroy(s, c); } }] };
// Maluun: "Exhaust a weapon you control >>> This ally has +ATK this turn equal to the ATK of a weapon exhausted this way."
FX[37140] = { powers: [{ key: 'mal', label: tr('Eigene Waffe erschöpfen: +ATK in Höhe ihrer ATK'), canUse: (s, pid) => heroOf(s, pid).weapons.some(w => !isExhausted(s, w)) || tr('Keine bereite Waffe'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welche eigene Waffe wird erschöpft?'), 'Maluun', heroOf(s, it.pl).weapons.filter(w => !isExhausted(s, w)).map(w => w.uid), '37140:pay', {}, u => weaponAtk(s, findCharacter(s, u))),
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && it.mal36 > 0) addTM(c, { k: 'atk', v: it.mal36, turn: s.turn }); } }],
    k: { pay: (s, a, v) => { const w = v && findCharacter(s, v); if (w) { exhaust(s, w); if (s.chainPrep) s.chainPrep.mal36 = weaponAtk(s, w); } finishPrep(s); } } };
// Plunderer Zillo: Ins Spiel → darfst einen Gegenstand mit Kosten ≤ 2 zerstören; wenn ja, 3 Frostschaden an den Helden seines Controllers
FX[37141] = { enter: (s, c, pid) => trig(s, { id: 37141, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welchen Gegenstand (Kosten 2 oder weniger) zerstörst du?'), 'Plunderer Zillo', targetCands(s, a.pid, { armor: true, equipment: true, filter: c => c.type === 'Item' && (c.cost || 0) <= 2 }), '37141:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (!t || !onField36(s, u)) return; const cp = ctrlOf(s, t); destroy(s, t); if (!onField36(s, u) && cp && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: heroOf(s, cp).uid, amt: 3, dt: 'Frost', ability: true }); } } };
// Priscilla Voidstare: gegnerische Fähigkeit/Ally/Ausrüstung zerstört → deren Controller entfernt die oberste Deckkarte
FX[37143] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (!sn || !isFoePid(s, pid, sn.wasCtrl)) return; const k = CARDS[sn.id] || {}; if (k.type === 'Ability' || isAllyCard(k) || isEquip(k)) trig(s, { id: 37143, k: 'go', a: { pid: sn.wasCtrl } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const c = makeCardInst(p.deck.pop(), false, p.deckOwner || a.pid); p.removed.push(c); L(s, tr`${c.name} wird aus dem Spiel entfernt (Priscilla Voidstare).`, '', a.pid); } } };
// Reuel, Disciple of Xuen: Ins Spiel → darfst gegnerische Ausrüstung erschöpfen; sie wird im nächsten Bereitmachschritt ihres Controllers nicht bereit
FX[37144] = { enter: (s, c, pid) => trig(s, { id: 37144, k: 'go', a: { pid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welche gegnerische Ausrüstung wird erschöpft?'), 'Reuel, Disciple of Xuen', targetCands(s, a.pid, { equipment: true, side: 'enemy', filter: c => !isExhausted(s, c) }), '37144:do', a, () => 2),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (!t) return; exhaust(s, t); if (isExhausted(s, t)) addTM(t, { k: 'noReady', once: true }); } } };
// Shieldwall Engineer Wizworth: "While you control a weapon, this ally has Ferocity."
FX[37145] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && k === 'ferocity' && heroOf(s, sp).weapons.length > 0 } };
// Shieldwall Medic Rowan: Ins Spiel → darf allen Schaden eines eigenen Allies heilen; [Alliance]-Ally → heilt ebenso viel am eigenen Helden
FX[37146] = { enter: (s, c, pid) => trig(s, { id: 37146, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welchen eigenen Ally heilt Shieldwall Medic Rowan vollständig?'), 'Shieldwall Medic Rowan', targetCands(s, a.pid, { ally: true, side: 'friendly', damaged: true }), '37146:do', a, u => findCharacter(s, u).damage || 0),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (!t || !onField36(s, a.uid)) return; const n = heal(s, a.uid, t.uid, t.damage || 0) || 0; if (n > 0 && t.faction === 'Alliance') { const h = heroOf(s, a.pid); heal(s, a.uid, h.uid, n); } } } };
// SI:7 Assassin Telrendil: "When this ally is destroyed, you may destroy target exhausted ally."
FX[37147] = { leave: onDestroyed(37147),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Welchen erschöpften Ally zerstörst du?'), 'SI:7 Assassin Telrendil', targetCands(s, a.pid, { ally: true, exhausted: true }), '37147:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) destroy(s, t); } } };
// SI:7 Operative Lynhilde: "When this ally deals combat damage to an opposing hero, you may destroy target equipment."
FX[37148] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 37148, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welche Ausrüstung zerstörst du?'), 'SI:7 Operative Lynhilde', targetCands(s, a.pid, { equipment: true }), '37148:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) destroy(s, t); } } };
// Thagrim Stormspeaker: [Fire]-Karte → Assault 3; [Frost]-Karte → Mend 3; [Melee]-Karte → Protector
const ctrlDt36 = (s, pid, dt) => [...partyOf(me(s, pid)), ...heroOf(s, pid).weapons].some(c => c.type === 'Weapon' ? c.slot === dt : c.atkType === dt);
FX[37149] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && ctrlDt36(s, sp, 'Fire') ? 3 : 0, mend: (s, src, sp, c) => c.uid === src.uid && ctrlDt36(s, sp, 'Frost') ? 3 : 0,
    kw: (s, src, sp, c, k) => c.uid === src.uid && k === 'protector' && ctrlDt36(s, sp, 'Melee') } };

// Paket 7: Allies (Teil 2)
const etbTrig36 = (id, k = 'go') => (s, c, pid) => trig(s, { id, k, a: { pid, uid: c.uid } });
const opt36 = (k, prompt, src, cands, ai) => (s, a) => mayPick(s, a.pid, prompt, src, cands(s, a), k, a, ai && (u => ai(s, a, u)));
// Tony Spark: Ausrüstung kommt unter deine Kontrolle ins Spiel → darfst Tony bereit machen; einmal pro Zug [Basic] (X): Ausrüstung mit Kosten X aus dem Friedhof ins Spiel
FX[37151] = { on: { entersPlay: (s, c, d, pid) => { const x = findCharacter(s, d.uid); if (x && d.pid === pid && isEquip(x) && isExhausted(s, c)) trig(s, { id: 37151, k: 'rdy', a: { pid, uid: c.uid } }); } },
    powers: [{ key: 'tony', label: tr('(X): Ausrüstung mit Kosten X aus dem Friedhof ins Spiel'), cost: 'X', basic: true, once: 'turn',
        slots: (s, pid, c, ctx) => [{ label: tr('Welche Ausrüstung kommt aus deinem Friedhof ins Spiel?'), cands: gyCands(s, pid, x => isEquip(x) && (ctx && ctx.x !== undefined ? (x.cost || 0) === ctx.x : true)), harm: false, gy: true, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
        resolve: (s, it) => { const u = T(it)[0], g = u && gyCard(s, u); if (g && (g.c.cost || 0) === (it.x || 0)) fromGyToPlay(s, u, it.pl); } }],
    k: { rdy: (s, a) => yesNo(s, a.pid, tr('Tony Spark bereit machen?'), 'Tony Spark', '37151:do', a, true), do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && onField36(s, c.uid)) readyCard(s, c); } } };
// Tracker Greyson: "Friendly Beasts and Pets can protect this ally."
FX[37152] = { aura: { protectFor: (s, src, sp, c, def) => def.uid === src.uid && c.uid !== src.uid && isAllyLike(c) && friendOf(s, c, sp) && (hasType(c, 'Beast') || c.isPet || hasType(c, 'Pet')) } };
// Windwalker Kayana: "Monks you control have Assault 1."
const isMonk36 = c => isChar(c) && (c.class === 'Monk' || c.allyClass === 'Monk');
FX[37154] = { aura: { assault: (s, src, sp, c) => isMonk36(c) && ctrlOf(s, c) === sp ? 1 : 0 } };
// Ydriel Flamesinger: ab 1/2/3 Fähigkeiten Spellshield/Ferocity/Smash
FX[37155] = { aura: { kw: (s, src, sp, c, k) => { if (c.uid !== src.uid) return false; const n = abilitiesOf(s, me(s, sp)).length; return (k === 'spellshield' && n >= 1) || (k === 'ferocity' && n >= 2) || (k === 'smash' && n >= 3); } } };
// Yorin the Shield: "Other allies you control have Shadow Resistance."
DMG_PRE.push((s, o) => { if (o.unprev || !dtHas(o, 'Shadow') || !(o.amt > 0)) return; const t = o.tgt && findCharacter(s, o.tgt); if (!t || !isAllyLike(t)) return; const pid = ctrlOf(s, t);
    if (pid && alliesOf(me(s, pid)).some(y => y.id === 37156 && y.uid !== t.uid && active(s, y)) && !resistLost(s, t)) o.amt = 0; });
FX[37156] = {};
// Alchemist Alessa: "[Activate] >>> Target [Arcane], [Fire], or [Frost] ally you control has Assault 3 and Long-Range this turn."
FX[37157] = { powers: [actPow('alessa', tr('Assault 3 und Long-Range'), { slots: (s, pid) => [{ label: tr('Welcher eigene Ally bekommt Assault 3 und Long-Range?'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: c => ['Arcane', 'Fire', 'Frost'].includes(c.atkType) }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'assault', v: 3, turn: s.turn }); addTM(t, { k: 'longRange', turn: s.turn }); } } })] };
// Blademaster Ishi: "When this ally is destroyed, you may destroy target armor."
FX[37158] = mayDestroyOnDeath(37158, tr('Welche Rüstung zerstörst du?'), (s, pid) => targetCands(s, pid, { armor: true, filter: c => c.type === 'Armor' }));
// Contal Titanbane: "Opposing allies with cost 4 or more have -2 ATK."
FX[37159] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && isFoePid(s, sp, ctrlOf(s, c)) && (c.cost || 0) >= 4 ? -2 : 0 } };
// Darkspear Pathfinder: Karte mit Kosten ≥ 6 aus der Hand gespielt → darfst bis zu drei offene Ressourcen bereit machen
FX[37160] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && (d.card.cost || 0) >= 6 && d.fromHand) trig(s, { id: 37160, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const l = me(s, a.pid).resources.filter(r => r.faceUp && r.exhausted); if (!l.length) return; yesNo(s, a.pid, tr`Darkspear Pathfinder: bis zu drei offene Ressourcen bereit machen?`, 'Darkspear Pathfinder', '37160:do', a, true); },
        do: (s, a, v) => { if (!v) return; let n = 0; for (const r of me(s, a.pid).resources) if (n < 3 && r.faceUp && r.exhausted) { r.exhausted = false; n++; } } } };
// "Deady" Freddy: Ins Spiel → darfst ihn zerstören; wenn ja, Ziel-Waffe zerstören
FX[37161] = { enter: etbTrig36(37161), k: { go: (s, a) => { if (targetCands(s, a.pid, { weapon: true }).length) yesNo(s, a.pid, tr('"Deady" Freddy zerstören, um eine Waffe zu zerstören?'), '"Deady" Freddy', '37161:yes', a, targetCands(s, a.pid, { weapon: true, side: 'enemy' }).length > 0); },
    yes: (s, a, v) => { const c = findCharacter(s, a.uid); if (!v || !c || !onField36(s, a.uid)) return; destroy(s, c); if (onField36(s, a.uid)) return; mustPick(s, a.pid, tr('Welche Waffe wird zerstört?'), '"Deady" Freddy', targetCands(s, a.pid, { weapon: true }), '37161:w', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 5); },
    w: (s, a, u) => { const t = u && findCharacter(s, u); if (t && onField36(s, u)) destroy(s, t); } } };
// Dominance Mooncaller: "When this ally enters play, if you control an ability, draw a card."
FX[37163] = { enter: etbTrig36(37163), k: { go: (s, a) => { if (abilitiesOf(s, me(s, a.pid)).length) drawCards(s, me(s, a.pid), 1); } } };
// Dythanus the Soulstealer: Ins Spiel → 4 Schattenschaden an gegnerischen Ally; tödlich → Rediscover
FX[37164] = { enter: etbTrig36(37164), k: { go: (s, a) => mustPick(s, a.pid, tr('Wer bekommt 4 Schattenschaden von Dythanus?'), 'Dythanus the Soulstealer', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '37164:dmg', a),
    dmg: (s, a, u) => { if (u) dealDamage(s, { src: a.uid, tgt: u, amt: 4, dt: 'Shadow', ability: true, after: { k: 'E:dyth36', a: { pid: a.pid, u } } }); } } };
EK.dyth36 = (s, a) => { const c = findCharacter(s, a.u); if (a.dealt > 0 && (!onField36(s, a.u) || (c.damage || 0) >= hpOf(s, c))) rediscover(s, a.pid); };
// General Nazgrim: greift einen Nicht-[Horde]-Helden/Ally an → darfst eine gegnerische Ressource verdeckt umdrehen
FX[37166] = { on: { attacks: (s, c, d, pid) => { const t = findCharacter(s, d.def); if (d.att === c.uid && t && t.faction !== 'Horde') trig(s, { id: 37166, k: 'go', a: { pid } }); } },
    k: { go: opt36('37166:do', tr('Welche gegnerische Ressource drehst du verdeckt um?'), 'General Nazgrim', (s, a) => foePids(s, a.pid).flatMap(i => me(s, i).resources.filter(r => r.faceUp).map(r => r.card.uid)), () => 2),
        do: (s, a, u) => { if (u) turnDown36(s, u); } } };
// Gozzie Blitzbolt: er und andere unverletzte befreundete Allies haben Time is Money; [Activate]: 3 Feuerschaden an Ziel, das diesen Zug Schaden bekommen hat
FX[37167] = { aura: { kw: (s, src, sp, c, k) => k === 'activateNow' && isAllyLike(c) && friendOf(s, c, sp) && (c.uid === src.uid || !(c.damage > 0)) },
    powers: [actPow('gozzie', tr('3 Feuerschaden an diesen Zug Verletzten'), { slots: (s, pid) => [{ label: tr('Wer bekommt 3 Feuerschaden?'), cands: targetCands(s, pid, { char: true, filter: c => (c.dmgTurn36 || -1) === s.turn }), harm: true }],
        resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 3, dt: 'Fire', ability: true }); } })] };
onEvt('dmg', (s, d) => { if (d.amt > 0) { const t = findCharacter(s, d.tgt); if (t) t.dmgTurn36 = s.turn; } });
// Jade-Eyed Jelial: Ins Spiel → gegnerischer Held/Ally kann diesen Zug nicht geheilt werden; (1) >>> zurück auf die Hand des Besitzers
FX[37168] = { enter: etbTrig36(37168), k: { go: (s, a) => mustPick(s, a.pid, tr('Wer kann diesen Zug nicht geheilt werden?'), 'Jade-Eyed Jelial', targetCands(s, a.pid, { char: true, side: 'enemy' }), '37168:do', a),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'noHeal', turn: s.turn }); } },
    powers: [{ key: 'jel', label: tr('Zurück auf die Hand'), cost: 1, resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && onField36(s, c.uid)) leavePlay(s, c, 'hand', { destroyed: false }); }, aiSkip: () => true }] };
// Ji Firepaw: Ins Spiel → darfst einen eigenen [Horde]-Helden oder -Ally bereit machen
FX[37169] = { enter: etbTrig36(37169), k: { go: opt36('37169:do', tr('Wen machst du bereit?'), 'Ji Firepaw', (s, a) => targetCands(s, a.pid, { char: true, side: 'friendly', filter: c => c.faction === 'Horde' && isExhausted(s, c) }), () => 2),
    do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) readyCard(s, t); } } };
// Kor'kron Blademaster: "Prevent all damage that would be dealt to this ally by opposing allies with lower ATK."
FX[37170] = { selfPrevent: (s, t, tpid, src, o, amt) => src && isAllyLike(src) && isFoePid(s, tpid, ctrlOf(s, src)) && atkOf(s, src) < atkOf(s, t) ? amt : 0 };
// Kor'kron Chainhealer: greift an oder beschützt → heilt 3 Schaden an jedem befreundeten Helden und Ally
FX[37171] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 37171, k: 'go', a: { pid, uid: c.uid } }); }, protects: (s, c, d, pid) => { if (d.uid === c.uid) trig(s, { id: 37171, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (!onField36(s, a.uid)) return; for (const c of friendPids(s, a.pid).flatMap(i => partyOf(me(s, i)))) heal(s, a.uid, c.uid, 3); } } };
// Loremaster Jimo: erste Quest in jedem deiner Züge abgeschlossen → darfst ihn bereit machen
FX[37172] = { on: { questDone: (s, c, d, pid) => { if (d.pid !== pid || s.activePlayer !== pid) return; if (c.jimo36 === s.turn) return; c.jimo36 = s.turn; if (isExhausted(s, c)) trig(s, { id: 37172, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Loremaster Jimo bereit machen?'), 'Loremaster Jimo', '37172:do', a, true), do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && onField36(s, a.uid)) readyCard(s, c); } } };
// Mikasi Drunken Brawler: "Exhaust an ability you control >>> This ally has Absorb this turn."
FX[37173] = { powers: [{ key: 'mik', label: tr('Eigene Fähigkeit erschöpfen: Absorb'), canUse: (s, pid) => abilitiesOf(s, me(s, pid)).some(c => !isExhausted(s, c)) || tr('Keine bereite Fähigkeit'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welche eigene Fähigkeit wird erschöpft?'), 'Mikasi Drunken Brawler', abilitiesOf(s, me(s, it.pl)).filter(c => !isExhausted(s, c)).map(c => c.uid), '37173:pay', {}, () => 0),
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && onField36(s, c.uid)) addTM(c, { k: 'absorb', turn: s.turn }); }, aiSkip: () => true }],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); finishPrep(s); } } };
// Nomad Tinker Azlo: "Journey: Add a +1 ATK counter to each weapon you control, or a +1 DEF counter to each armor you control."
FX[37174] = journey(37174, (s, a) => ask(s, { pid: a.pid, prompt: tr('Nomad Tinker Azlo: welche Zähler?'), src: 'Nomad Tinker Azlo', opts: [{ label: tr('+1 ATK auf jede eigene Waffe'), v: 1, ai: heroOf(s, a.pid).weapons.length }, { label: tr('+1 DEF auf jede eigene Rüstung'), v: 2, ai: heroOf(s, a.pid).armors.filter(x => x.type === 'Armor').length }], k: '37174:do', a }),
    { k: { do: (s, a, v) => { const h = heroOf(s, a.pid); if (v === 1) h.weapons.forEach(w => addCounter(s, w, 'atk1', 1)); else h.armors.filter(x => x.type === 'Armor').forEach(x => addCounter(s, x, 'def', 1)); } } });
// Nothriel Netheryn: "(1), Discard an ability >>> 2 unpreventable frostfire damage to target opposing hero or ally. A character dealt damage this way can't attack this turn."
FX[37175] = { powers: [{ key: 'noth', label: tr('Fähigkeit abwerfen: 2 Frostfeuerschaden'), cost: 1, canUse: (s, pid) => me(s, pid).hand.some(c => c.type === 'Ability') || tr('Keine Fähigkeit auf der Hand'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welche Fähigkeit wirfst du ab?'), 'Nothriel Netheryn', me(s, it.pl).hand.filter(c => c.type === 'Ability').map(c => c.uid), '37175:pay', {}, u => -((findCharacter(s, u) || {}).cost || 0)),
    slots: (s, pid) => [{ label: tr('Wer bekommt 2 Frostfeuerschaden?'), cands: targetCands(s, pid, { char: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 2, dt: 'Frost', dt2: 'Fire', unprev: true, ability: true, after: { k: 'E:noth36', a: { u: t } } }); } }],
    k: { pay: (s, a, v) => { if (v) EK.discardDo(s, {}, v); finishPrep(s); } } };
EK.noth36 = (s, a) => { const c = findCharacter(s, a.u); if (a.dealt > 0 && c && onField36(s, a.u)) addTM(c, { k: 'cantAttack', turn: s.turn }); };
// Plaguespreader Nivaya: einmal pro Zug [Basic] eigene Ressource verdeckt umdrehen >>> Ausrüstung unter das Deck ihres Besitzers
FX[37176] = { powers: [{ key: 'niv', label: tr('Ressource verdeckt: Ausrüstung unter das Deck'), basic: true, once: 'turn', canUse: (s, pid) => faceUpRes36(s, pid).length > 0 || tr('Keine offene Ressource'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welche offene Ressource drehst du verdeckt um?'), 'Plaguespreader Nivaya', faceUpRes36(s, it.pl), '37176:pay', {}, () => 0),
    slots: (s, pid) => [{ label: tr('Welche Ausrüstung kommt unter das Deck?'), cands: targetCands(s, pid, { equipment: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) leavePlay(s, t, 'deckBottom', { destroyed: false }); } }],
    k: { pay: (s, a, v) => { if (v) turnDown36(s, v); finishPrep(s); } } };
// Purifying Witch Doctor: anderer Ally deiner Gruppe zerstört → darfst eine Fähigkeit zerstören
FX[37178] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl === pid && d.snap.uid !== c.uid && isAllyCard(CARDS[d.snap.id] || {})) trig(s, { id: 37178, k: 'go', a: { pid } }); } },
    k: { go: opt36('37178:do', tr('Welche Fähigkeit zerstörst du?'), 'Purifying Witch Doctor', (s, a) => targetCands(s, a.pid, { ability: true }), (s, a, u) => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (t && onField36(s, u)) destroy(s, t); } } };
// Ranger Kathel: Beast- oder Pet-Ally kommt unter deine Kontrolle ins Spiel → ziehe eine Karte, dann wirf eine ab
FX[37179] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && d.pid === pid && (hasType(a, 'Beast') || a.isPet || hasType(a, 'Pet'))) trig(s, { id: 37179, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { drawCards(s, me(s, a.pid), 1); q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Ranger Kathel' } }); } } };
// Rat Trapper Ratrapa: "(1), Discard an ability card >>> Destroy target Beast, Pet, or Virmen with cost 4 or less."
FX[37180] = { powers: [{ key: 'rat', label: tr('Fähigkeit abwerfen: Beast/Pet/Virmen zerstören'), cost: 1, canUse: (s, pid) => me(s, pid).hand.some(c => c.type === 'Ability') || tr('Keine Fähigkeit auf der Hand'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welche Fähigkeit wirfst du ab?'), 'Rat Trapper Ratrapa', me(s, it.pl).hand.filter(c => c.type === 'Ability').map(c => c.uid), '37180:pay', {}, u => -((findCharacter(s, u) || {}).cost || 0)),
    slots: (s, pid) => [{ label: tr('Welches Beast, Pet oder Virmen (Kosten 4 oder weniger) wird zerstört?'), cands: targetCands(s, pid, { ally: true, filter: c => (hasType(c, 'Beast') || c.isPet || hasType(c, 'Pet') || hasType(c, 'Virmen')) && (c.cost || 0) <= 4 }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } }],
    k: { pay: (s, a, v) => { if (v) EK.discardDo(s, {}, v); finishPrep(s); } } };
// Samope Squirrelkin: Ins Spiel → zwei 0/1 Monster Squirrel Beast; befreundete Beast-Allies haben Elusive und Protector
FX[37181] = { enter: etbTrig36(37181), k: { go: (s, a) => { makeToken(s, 37509, a.pid); makeToken(s, 37509, a.pid); } },
    aura: { kw: (s, src, sp, c, k) => (k === 'elusive' || k === 'protector') && isAllyLike(c) && friendOf(s, c, sp) && hasType(c, 'Beast') } };

// Paket 8: Allies (Teil 3)
const heroCls36 = (s, pid) => heroOf(s, pid).class;
// Aysa Cloudsinger: "Other [Alliance] allies you control have Inner Peace."
FX[37121] = { aura: { innerPeace: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && c.faction === 'Alliance' ? 1 : 0 } };
// Sansyrus Coldbones: "You pay (1) more to complete quests."
FX[37182] = { aura: { questLess: (s, src, sp, pid) => pid === sp ? -1 : 0 } };
// Skullhelm Smedes: gegnerische Allies müssen angreifen, wenn möglich; Assault 1 je erschöpftem gegnerischen Ally
FX[37183] = { aura: { mustAttack: (s, src, sp, c) => isAllyLike(c) && isFoePid(s, sp, ctrlOf(s, c)),
    assault: (s, src, sp, c) => c.uid === src.uid ? foePids(s, sp).flatMap(i => alliesOf(me(s, i))).filter(a => isExhausted(s, a)).length : 0 } };
// Staffmaster Kaliya: "Opposing allies have -1 ATK while in combat with this ally for each counter on them."
const counterN36 = c => Object.values(c.counters || {}).reduce((n, v) => n + (v > 0 ? v : 0), 0);
FX[37184] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && isFoePid(s, sp, ctrlOf(s, c)) && inCombatWith36(s, src.uid, c.uid) ? -counterN36(c) : 0 } };
// Sunreaver Arcanist: "When you play an ability, this ally deals 1 arcane damage to each opposing hero."
FX[37185] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability') trig(s, { id: 37185, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (!onField36(s, a.uid)) return; for (const i of foePids(s, a.pid)) dealDamage(s, { src: a.uid, tgt: me(s, i).hero.uid, amt: 1, dt: 'Arcane', ability: true }); } } };
// Sunwalker Dezco: befreundeter Held/Ally wird Ziel einer gegnerischen Karte oder eines gegnerischen Effekts → 3 unverhinderbarer Heiligschaden an dessen Helden
FX[37186] = { on: { targeted: (s, c, d, pid) => { if (!isFoePid(s, pid, d.pl)) return; const hit = (d.uids || []).filter(u => { const t = findCharacter(s, u); return t && isChar(t) && friendOf(s, t, pid) && onField36(s, u); });
        for (const u of hit) trig(s, { id: 37186, k: 'go', a: { pid, uid: c.uid, foe: d.pl } }); } },
    k: { go: (s, a) => { if (onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: heroOf(s, a.foe).uid, amt: 3, dt: 'Holy', unprev: true, ability: true }); } } };
// Sweepster Goza: "[Activate] >>> This ally deals 2 melee damage to each opposing token ally."
FX[37187] = { powers: [actPow('goza', tr('2 Nahkampfschaden an jeden gegnerischen Token-Ally'), { resolve: (s, it) => { for (const c of foePids(s, it.pl).flatMap(i => alliesOf(me(s, i))).filter(c => c.isToken)) dealDamage(s, { src: it.src, tgt: c.uid, amt: 2, dt: 'Melee', ability: true }); } })] };
// Temb W. Bam: "When this ally is destroyed, it deals 4 fire damage to each opposing hero."
FX[37188] = { leave: onDestroyed(37188), k: { died: (s, a) => { for (const i of foePids(s, a.pid)) dealDamage(s, { src: a.uid, tgt: me(s, i).hero.uid, amt: 4, dt: 'Fire', ability: true }); } } };
// Toxicologist Rilwizz: am Ende deines Zuges 1 Naturschaden je kontrolliertem Anhang an gegnerischen Helden oder Ally
FX[37189] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && attachN36(s, pid) > 0) trig(s, { id: 37189, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Wer bekommt den Naturschaden von Toxicologist Rilwizz?'), 'Toxicologist Rilwizz', targetCands(s, a.pid, { char: true, side: 'enemy' }), '37189:dmg', a),
        dmg: (s, a, u) => { const n = attachN36(s, a.pid); if (u && n > 0 && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: n, dt: 'Nature', ability: true }); } } };
// Tresven the Unyielding: "If this ally would be dealt non-fatal damage, prevent it."
FX[37190] = { selfPrevent: (s, t, tpid, src, o, amt) => amt > 0 && (t.damage || 0) + amt < hpOf(s, t) ? amt : 0 };
// Troll Patrol: "When this ally attacks, reveal the top card of your deck. You may put that card into your graveyard."
FX[37191] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 37191, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 Troll Patrol deckt auf: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Troll Patrol', 'reveal');
        yesNo(s, a.pid, tr`${CARDS[id].name} in den Friedhof legen?`, 'Troll Patrol', '37191:do', { ...a, id }, (CARDS[id].cost || 0) >= 6); },
        do: (s, a, v) => { const p = me(s, a.pid); if (v && p.deck[p.deck.length - 1] === a.id) millN(s, a.pid, 1); } } };
// Tur'gan, Darkspear Gearhead: "You pay (1) less to play this ally for each equipment you control."
FX[37192] = { selfCost: (s, pid) => -(heroOf(s, pid).weapons.length + heroOf(s, pid).armors.length) };
// Vaellana Sunshadow: "Prevent all damage this ally would be dealt while defending."
FX[37193] = { selfPrevent: (s, t, tpid, src, o, amt) => s.battle && isDefUid(s, t.uid) ? amt : 0 };
// Valdemar: "When this ally enters play, destroy target exhausted ally with one or more counters on it."
FX[37194] = { enter: etbTrig36(37194), k: { go: (s, a) => mustPick(s, a.pid, tr('Welcher erschöpfte Ally mit Zählern wird zerstört?'), 'Valdemar', targetCands(s, a.pid, { ally: true, exhausted: true, filter: c => counterN36(c) > 0 }), '37194:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 5),
    do: (s, a, u) => { const t = u && findCharacter(s, u); if (t && onField36(s, u)) destroy(s, t); } } };
// Void Channeler Risha: [Activate]: Karte aus gegnerischem Friedhof entfernen, Schattenschaden = deren Kosten an gegnerischen Helden
const foeGy36 = (s, pid) => foePids(s, pid).flatMap(i => me(s, i).graveyard.filter(c => c.type === 'Ability' || isAllyCard(c) || isEquip(c)).map(c => c.uid));
FX[37195] = { powers: [actPow('risha', tr('Friedhofskarte entfernen: Schattenschaden = Kosten'), { slots: (s, pid) => [{ label: tr('Welche Karte aus einem gegnerischen Friedhof wird entfernt?'), cands: foeGy36(s, pid), harm: true, gy: true, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 },
        { label: tr('Welcher gegnerische Held bekommt den Schattenschaden?'), cands: targetCands(s, pid, { hero: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const u = T(it, 0)[0], h = T(it, 1)[0], g = u && gyCard(s, u); if (!g) return; const p = me(s, g.pid); p.graveyard.splice(p.graveyard.indexOf(g.c), 1); p.removed.push(g.c); const n = g.c.cost || 0;
        L(s, tr`${g.c.name} wird aus dem Spiel entfernt.`, '', it.pl); if (h && n > 0) dealDamage(s, { src: it.src, tgt: h, amt: n, dt: 'Shadow', ability: true }); } })] };
// Winddancer Dal'kir: "Damaged allies you control have +1 ATK."
FX[37196] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && c.damage > 0 ? 1 : 0 } };
// Witherknight Janos: "Journey: This ally has Assault 3 this turn."
FX[37197] = journey(37197, (s, a) => { const c = findCharacter(s, a.uid); if (c && onField36(s, a.uid)) addTM(c, { k: 'assault', v: 3, turn: s.turn }); });
// Jiang Ironfur: "Heroes and allies in combat with this ally have -1 ATK for each +1 / +1 counter on him."
FX[37199] = { aura: { atk: (s, src, sp, c) => isChar(c) && inCombatWith36(s, src.uid, c.uid) ? -((src.counters || {}).pp1 || 0) : 0 } };
// Peakrunner Sung-Yun: nur Inner Peace und Protector (gedruckt)
FX[37200] = {};
// Sno-Jon: "When Sno-Jon is destroyed, you may pay (1). If you do, its owner puts it from their graveyard into play."
FX[37201] = { leave: onDestroyed(37201), k: { died: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr('Sno-Jon: (1) bezahlen, damit er zurück ins Spiel kommt?'), 'Sno-Jon', '37201:do', a, true); },
    do: (s, a, v) => { if (!v) return; const g = gyCard(s, a.uid); if (!g || !payRes(me(s, a.pid), 1)) return; fromGyToPlay(s, a.uid, g.pid); } } };
// Stormstriker Euna: Ins Spiel → darfst einen anderen eigenen Pandaren-Ally erschöpfen; Feuerschaden = dessen ATK an Ziel-Held oder -Ally
FX[37202] = { enter: etbTrig36(37202), k: { go: opt36('37202:ex', tr('Welchen anderen Pandaren-Ally erschöpfst du?'), 'Stormstriker Euna', (s, a) => alliesOf(me(s, a.pid)).filter(c => c.uid !== a.uid && c.race === 'Pandaren' && !isExhausted(s, c)).map(c => c.uid), (s, a, u) => atkOf(s, findCharacter(s, u))),
    ex: (s, a, u) => { const c = u && findCharacter(s, u); if (!c || !onField36(s, u)) return; exhaust(s, c); if (!isExhausted(s, c)) return; mustPick(s, a.pid, tr`Wer bekommt ${atkOf(s, c)} Feuerschaden?`, 'Stormstriker Euna', targetCands(s, a.pid, { char: true }), '37202:dmg', { ...a, n: atkOf(s, c) }); },
    dmg: (s, a, u) => { if (u && a.n > 0 && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: a.n, dt: 'Fire', ability: true }); } } };
// Xuan Shadowstep: "When this ally deals combat damage, he loses and can't have Elusive until he leaves play."
FX[37203] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && !hasTM(s, c, 'noElusive36')) addTM(c, { k: 'noElusive36' }); } } };
KW_LOSE.push((s, c, k) => k === 'elusive' && !!c.tm && hasTM(s, c, 'noElusive36'));
// Zhu-Li Moonpaw: "(1) >>> This ally has Long-Range this turn."
FX[37204] = { powers: [{ key: 'zhu', label: tr('Long-Range diesen Zug'), cost: 1, resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && onField36(s, c.uid)) addTM(c, { k: 'longRange', turn: s.turn }); }, aiSkip: () => true }] };
// Alpine Foxling: [Hunter]-Held: Assault 1, Ferocity; [Druid]-Held: Mend 1, +1 [Health]
// hasHeroClass wie die anderen Klassen-Pets: auch Helden mit mehreren Klassen zählen (Nutzer 28.12.2026)
const foxCls36 = (s, sp, k) => hasHeroClass(heroOf(s, sp), k);
FX[37205] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && foxCls36(s, sp, 'Hunter') ? 1 : 0, kw: (s, src, sp, c, k) => c.uid === src.uid && k === 'ferocity' && foxCls36(s, sp, 'Hunter'),
    mend: (s, src, sp, c) => c.uid === src.uid && foxCls36(s, sp, 'Druid') ? 1 : 0, hp: (s, src, sp, c) => c.uid === src.uid && foxCls36(s, sp, 'Druid') ? 1 : 0 } };
// Ancient of the Vale: eigene Treants haben Protector; am Ende deines Zuges ein 1/1 Treant
FX[37206] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Treant') },
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37206, k: 'go', a: { pid } }); } }, k: { go: (s, a) => makeToken(s, 37503, a.pid) } };
// Chi-Ji the Red Crane: "When Chi-Ji deals damage while attacking, he heals that much damage from each friendly hero and ally."
FX[37208] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0 && s.battle && s.battle.att === c.uid) trig(s, { id: 37208, k: 'go', a: { pid, uid: c.uid, n: d.amt } }); } },
    k: { go: (s, a) => { for (const c of friendPids(s, a.pid).flatMap(i => partyOf(me(s, i)))) heal(s, a.uid, c.uid, a.n); } } };

// Paket 9: Allies (Teil 4)
// Blaise Ragefang: kann nur Allies angreifen, wenn möglich; tödlicher Schaden an einem Ally → darfst ihn bereit machen
ATTACK_FILTER.push((s, att, list) => att.id === 37122 && list.some(d => isAllyLike(d)) ? list.filter(d => isAllyLike(d)) : list);
FX[37122] = { on: { dmg: (s, c, d, pid) => { if (d.src !== c.uid || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t) && (!onField36(s, t.uid) || (t.damage || 0) >= hpOf(s, t))) trig(s, { id: 37122, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && onField36(s, a.uid) && isExhausted(s, c)) yesNo(s, a.pid, tr('Blaise Ragefang bereit machen?'), 'Blaise Ragefang', '37122:do', a, true); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && onField36(s, a.uid)) readyCard(s, c); } } };
// Portal Master Arion: einmal pro Zug [Basic] eigenen Nicht-Token-Human-Ally erschöpfen >>> 1/1 [Alliance] Human Warrior mit Protector
FX[37142] = { powers: [{ key: 'arion', label: tr('Human erschöpfen: 1/1 Human Warrior'), basic: true, once: 'turn', canUse: (s, pid) => alliesOf(me(s, pid)).some(c => !c.isToken && hasType(c, 'Human') && !isExhausted(s, c)) || tr('Kein bereiter Human-Ally'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welchen eigenen Human-Ally erschöpfst du?'), 'Portal Master Arion', alliesOf(me(s, it.pl)).filter(c => !c.isToken && hasType(c, 'Human') && !isExhausted(s, c)).map(c => c.uid), '37142:pay', {}, u => -atkOf(s, findCharacter(s, u))),
    resolve: (s, it) => { const t = makeToken(s, 37508, it.pl); if (t) addTM(t, { k: 'protector' }); } }],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); finishPrep(s); } } };
// Dafeng, Spirit of Air: "When this ally exhausts, exhaust target opposing hero or ally."
FX[37210] = { on: { exhausted: (s, c, d, pid) => { if (d.uid === c.uid) trig(s, { id: 37210, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Wen erschöpft Dafeng?'), 'Dafeng, Spirit of Air', targetCands(s, a.pid, { char: true, side: 'enemy', filter: c => !isExhausted(s, c) }), '37210:do', a), do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) exhaust(s, t); } } };
// Darkwoods Trickster: befreundete Helden/Allies verursachen +1 Arkan- bzw. Naturschaden
DMG_PRE.push((s, o) => { if (!(o.amt > 0) || !o.src || !(dtHas(o, 'Arcane') || dtHas(o, 'Nature'))) return; const src = findCharacter(s, o.src); if (!src || !isChar(src)) return; const pid = ctrlOf(s, src); if (!pid) return;
    const n = friendPids(s, pid).flatMap(i => alliesOf(me(s, i))).filter(c => c.id === 37211 && active(s, c)).length; if (n) o.amt += n; });
FX[37211] = {};
// Dook Ookem: Ins Spiel: Bananarang (1 Naturschaden an jeden Ally) oder Barrel (4 Fernkampfschaden an Ziel-Helden)
FX[37212] = { enter: etbTrig36(37212), k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Dook Ookem: was passiert?'), src: 'Dook Ookem', opts: [{ label: tr('Bananarang: 1 Naturschaden an jeden Ally'), v: 1, ai: 1 }, { label: tr('Barrel: 4 Fernkampfschaden an Ziel-Helden'), v: 2, ai: 2 }], k: '37212:m', a }),
    m: (s, a, v) => { if (!onField36(s, a.uid)) return; if (v === 1) { for (const c of allPl(s).flatMap(p => alliesOf(p))) dealDamage(s, { src: a.uid, tgt: c.uid, amt: 1, dt: 'Nature', ability: true }); }
        else mustPick(s, a.pid, tr('Welcher Held bekommt 4 Fernkampfschaden?'), 'Dook Ookem', targetCands(s, a.pid, { hero: true }), '37212:b', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 5); },
    b: (s, a, u) => { if (u && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: 4, dt: 'Ranged', ability: true }); } } };
// Garden Thief Hopalong: Ins Spiel → Ziel-Spieler wirft eine Karte ab, du ziehst eine
FX[37215] = { enter: etbTrig36(37215), k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Wer wirft eine Karte ab?'), src: 'Garden Thief Hopalong', opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: isFoePid(s, a.pid, i) ? 2 : 0, plFoe: isFoePid(s, a.pid, i), plSelf: i === a.pid })), k: '37215:do', a }),
    do: (s, a, v) => { if (v) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Garden Thief Hopalong' } }); q(s, { op: 'call', k: 'E:drawOne', a: { pid: a.pid } }); } } };
// Grand Empress Shek'zeer: andere eigene Mantid-Allies +1/+1 je kontrolliertem Sha; am Ende deines Zuges drei 1/1 Mantid-Tokens
const shaN36 = (s, pid) => [heroOf(s, pid), ...alliesOf(me(s, pid))].filter(c => hasType(c, 'Sha')).length;
FX[37217] = { aura: { atk: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Mantid') ? shaN36(s, sp) : 0, hp: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Mantid') ? shaN36(s, sp) : 0 },
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37217, k: 'go', a: { pid } }); } }, k: { go: (s, a) => { for (let i = 0; i < 3; i++) makeToken(s, 37510, a.pid); } } };
// Grooken Dooker: [Activate]: 1 Naturschaden an Ziel; [Alliance]-Charakter: 3 stattdessen
FX[37219] = { powers: [actPow('grook', tr('1 Naturschaden (3 gegen Alliance)'), { slots: slotChar(tr('Wer bekommt den Naturschaden?'), true),
    resolve: (s, it) => { const t = T1(s, it); if (t) dealDamage(s, { src: it.src, tgt: t.uid, amt: t.faction === 'Alliance' ? 3 : 1, dt: 'Nature', ability: true }); } })] };
// Grummle Caravan: "Journey: Draw a card."
FX[37220] = journey(37220, (s, a) => drawCards(s, me(s, a.pid), 1));
// Hozen Scoundrel: Kampfschaden an gegnerischen Helden → jede gegnerische verdeckte Ressource erschöpfen
FX[37221] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 37221, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { for (const i of foePids(s, a.pid)) for (const r of me(s, i).resources) if (!r.faceUp) r.exhausted = true; } } };
// Huo, Spirit of Fire: (1) billiger je [Fire]- und Feuer-Karte im Spiel und in deinem Friedhof
const fireCard36 = c => !!c && (c.atkType === 'Fire' || (c.type === 'Weapon' && c.slot === 'Fire') || /\bFire\b/.test((CARDS[c.id] || {}).typeLine || '') || (c.subtypes || []).includes('Fire'));
FX[37222] = { selfCost: (s, pid) => -(allPl(s).flatMap(p => [...partyOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])]).filter(fireCard36).length + me(s, pid).graveyard.filter(fireCard36).length) };
// Pearlfin Scout: Kampfschaden an einen [Horde]-Helden → dessen Controller deckt seine Hand auf
FX[37223] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d) && t.faction === 'Horde') trig(s, { id: 37223, k: 'go', a: { pid, foe: d.tpid } }); } },
    k: { go: (s, a) => { const p = me(s, a.foe); L(s, tr`${p.hero.name} deckt die Hand auf: ${p.hand.map(c => c.name).join(', ') || '–'}`, '', a.foe); if (p.hand.length) fxReveal(s, a.foe, p.hand.map(c => c.id), 'Pearlfin Scout'); } } };
// Jinyu Sha-Warder: "[Activate] >>> Target friendly hero or ally has Shadow Resistance and Spellshield this turn."
FX[37224] = { powers: [actPow('warder', tr('Schattenresistenz und Spellshield'), { slots: (s, pid) => [{ label: tr('Wer bekommt Schattenresistenz und Spellshield?'), cands: fr36(s, pid), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'resist10', dt: 'Shadow', turn: s.turn }); addTM(t, { k: 'spellshield', turn: s.turn }); } } })] };
// Klaxxi Hive Guardian: befreundeter Mantid-Ally zerstört → darfst Ausrüstung zerstören
FX[37226] = { on: { died: (s, c, d, pid) => { const k = CARDS[d.snap.id] || {}; if (friendOf(s, heroOf(s, d.snap.wasCtrl), pid) && isAllyCard(k) && (hasType(k, 'Mantid') || (d.snap.race || '') === 'Mantid')) trig(s, { id: 37226, k: 'go', a: { pid } }); } },
    k: { go: opt36('37226:do', tr('Welche Ausrüstung zerstörst du?'), 'Klaxxi Hive Guardian', (s, a) => targetCands(s, a.pid, { equipment: true }), (s, a, u) => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
        do: (s, a, u) => { const t = u && findCharacter(s, u); if (t && onField36(s, u)) destroy(s, t); } } };
// Mantid Assassin: Kampfschaden an einen Ally mit Zählern → diesen Ally zerstören
FX[37227] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && isAllyLike(t) && counterN36(t) > 0) trig(s, { id: 37227, k: 'go', a: { u: t.uid } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.u); if (t && onField36(s, a.u)) destroy(s, t); } } };
// Primal Direhorn: Ins Spiel "hero" oder "ally" wählen; kann nur Charaktere dieses Typs angreifen, bis er das Spiel verlässt
FX[37231] = { enter: etbTrig36(37231), k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Primal Direhorn: was darf er angreifen?'), src: 'Primal Direhorn', opts: [{ label: tr('Nur Helden'), v: 'Hero', ai: 1 }, { label: tr('Nur Allies'), v: 'Ally', ai: 2 }], k: '37231:do', a }),
    do: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && onField36(s, a.uid)) addTM(c, { k: 'onlyType36', t: v }); } } };
ATTACK_FILTER.push((s, att, list) => { const m = (att.tm || []).find(x => x.k === 'onlyType36'); return m ? list.filter(d => m.t === 'Hero' ? d.type === 'Hero' : isAllyLike(d)) : list; });
// Ravasaur Rider: "Journey: This ally deals 3 melee damage to target hero."
FX[37233] = journey(37233, (s, a) => mustPick(s, a.pid, tr('Welcher Held bekommt 3 Nahkampfschaden?'), 'Ravasaur Rider', targetCands(s, a.pid, { hero: true }), '37233:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 5),
    { k: { do: (s, a, u) => { if (u && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: 3, dt: 'Melee', ability: true }); } } });
// Shu, Spirit of Water: befreundeter Held/Ally verursacht zum ersten Mal in jedem deiner Züge Frostschaden → heilt sich um diesen Betrag
FX[37238] = { on: { dmg: (s, c, d, pid) => { if (s.activePlayer !== pid || !(d.amt > 0) || !dtHas(d, 'Frost')) return; const src = findCharacter(s, d.src); if (!src || !isChar(src) || !friendOf(s, src, pid)) return;
        c.shu36 = c.shu36 && c.shu36.turn === s.turn ? c.shu36 : { turn: s.turn, u: [] }; if (c.shu36.u.includes(src.uid)) return; c.shu36.u.push(src.uid); trig(s, { id: 37238, k: 'go', a: { u: src.uid, n: d.amt } }); } },
    k: { go: (s, a) => { if (onField36(s, a.u)) heal(s, a.u, a.u, a.n); } } };
// Spellsmasher Gi'Yarr: Smash-Schaden an einen Helden wird verdoppelt
DMG_PRE.push((s, o) => { if (o.smash && o.src && o.amt > 0) { const c = findCharacter(s, o.src); if (c && c.id === 37241 && active(s, c)) o.amt *= 2; } });
FX[37241] = {};
// Stone Guardian: am Ende deines Zuges Elusive, Protector, Sentinel oder Spellshield wählen – bleibt, bis er das Spiel verlässt
FX[37242] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37242, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Stone Guardian: welches Schlüsselwort?'), src: 'Stone Guardian', opts: [['elusive', 'Elusive', 1], ['protector', 'Protector', 3], ['sentinel', 'Sentinel', 1], ['spellshield', 'Spellshield', 2]].map(([v, l, ai]) => ({ label: l, v, ai })), k: '37242:do', a }),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v && onField36(s, a.uid)) addTM(c, { k: v }); } } };
// The Monkey King: Ins Spiel: Barrel (+3 ATK und Conspicuous bis er geht), Land (heilt 4 an Ziel), Purity (Anhang zerstören)
FX[37243] = { enter: etbTrig36(37243), k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('The Monkey King: was wählst du?'), src: 'The Monkey King', opts: [{ label: tr('Barrel: +3 ATK und Conspicuous'), v: 1, ai: 2 }, { label: tr('Land: 4 heilen'), v: 2, ai: 1 }, { label: tr('Purity: Anhang zerstören'), v: 3, ai: 1 }], k: '37243:m', a }),
    m: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c || !onField36(s, a.uid)) return; if (v === 1) { addTM(c, { k: 'atk', v: 3 }); addTM(c, { k: 'conspicuous' }); }
        else if (v === 2) mustPick(s, a.pid, tr('Wen heilt The Monkey King um 4?'), 'The Monkey King', targetCands(s, a.pid, { char: true }), '37243:h', a, u => friendOf(s, findCharacter(s, u), a.pid) ? findCharacter(s, u).damage || 0 : -2);
        else mustPick(s, a.pid, tr('Welcher Anhang wird zerstört?'), 'The Monkey King', targetCands(s, a.pid, { ability: true, filter: x => !!x.attachedTo }), '37243:p', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 5); },
    h: (s, a, u) => { if (u && onField36(s, a.uid)) heal(s, a.uid, u, 4); }, p: (s, a, u) => { const t = u && findCharacter(s, u); if (t && onField36(s, u)) destroy(s, t); } } };
// Treeherder In-ok: [Basic] (1) Treant erschöpfen >>> eigene Allies +1 ATK diesen Zug; [Basic] (3) Treant zerstören >>> Fähigkeit oder Ausrüstung zerstören
const treants36 = (s, pid, ready) => alliesOf(me(s, pid)).filter(c => hasType(c, 'Treant') && (!ready || !isExhausted(s, c)));
FX[37246] = { powers: [{ key: 'ink1', label: tr('Treant erschöpfen: eigene Allies +1 ATK'), cost: 1, basic: true, canUse: (s, pid) => treants36(s, pid, true).length > 0 || tr('Kein bereiter Treant'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Welchen Treant erschöpfst du?'), 'Treeherder In-ok', treants36(s, it.pl, true).map(c => c.uid), '37246:ex', {}, () => 0),
        resolve: (s, it) => { for (const c of alliesOf(me(s, it.pl))) addTM(c, { k: 'atk', v: 1, turn: s.turn }); }, aiSkip: () => true },
    { key: 'ink2', label: tr('Treant zerstören: Fähigkeit oder Ausrüstung zerstören'), cost: 3, basic: true, canUse: (s, pid) => treants36(s, pid).length > 0 || tr('Kein Treant'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Welchen Treant zerstörst du?'), 'Treeherder In-ok', treants36(s, it.pl).map(c => c.uid), '37246:de', {}, () => 0),
        slots: (s, pid) => [{ label: tr('Welche Fähigkeit oder Ausrüstung wird zerstört?'), cands: targetCands(s, pid, { ability: true, equipment: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
        resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } }],
    k: { ex: (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); finishPrep(s); }, de: (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c, { cause: 'cost' }); finishPrep(s); } } };
// Vordraka: Kampfschaden an gegnerischen Helden → so viele 1/1 Saurok-Warrior-Tokens mit Protector
FX[37247] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 37247, k: 'go', a: { pid, n: d.amt } }); } },
    k: { go: (s, a) => { for (let i = 0; i < a.n; i++) { const t = makeToken(s, 37508, a.pid, { name: 'Saurok Warrior', race: 'Saurok', allyTypes: ['Saurok', 'Warrior'], faction: 'Monster', monster: true }); if (t) addTM(t, { k: 'protector' }); } } } };
// Worgen Ragemonger: Kampfschaden an gegnerischen Helden → eigener Ziel-Ally hat Ferocity diesen Zug
FX[37249] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 37249, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Welcher eigene Ally bekommt Ferocity?'), 'Worgen Ragemonger', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '37249:do', a), do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } } };
// Wugou, Spirit of Earth: "While this ally is in your graveyard, your hero has Protector."
KW_GAIN.push((s, c, k) => k === 'protector' && !!c && c.type === 'Hero' && (() => { const pid = ctrlOf(s, c); return !!pid && me(s, pid).graveyard.some(x => x.id === 37250); })());
FX[37250] = {};
// Yaungol Mist-Shaman: gegnerischer Held/Ally bekommt Frostschaden → wird zu Beginn des nächsten Zuges seines Controllers nicht bereit
FX[37254] = { on: { dmg: (s, c, d, pid) => { if (d.amt > 0 && dtHas(d, 'Frost') && isFoePid(s, pid, d.tpid)) { const t = findCharacter(s, d.tgt); if (t && isChar(t) && onField36(s, t.uid) && !hasTM(s, t, 'noReady')) addTM(t, { k: 'noReady', once: true }); } } } };
// Yu'lon, the Jade Serpent: kommt ins Spiel oder verlässt es → darfst Fähigkeit oder Ausrüstung zerstören; eigene → zwei Karten ziehen
FX[37255] = { enter: (s, c, pid) => trig(s, { id: 37255, k: 'go', a: { pid } }), leave: (s, sn) => { const pid = sn.wasCtrl || sn.owner; if (pid) pushTrig(s, pid, 37255, [{ op: 'call', k: '37255:go', a: { pid } }]); },
    k: { go: (s, a) => EK.yulon36(s, a) } };
// Zandalari Ravasaur: "Beast allies you control have +2 / +2."
FX[37258] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Beast') ? 2 : 0, hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Beast') ? 2 : 0 } };
// Xaril, the Poisoned Mind: am Ende deines Zuges 1 Naturschaden an Ziel-Held/Ally und heilt 1 an eigenem Ziel
FX[37259] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37259, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Wer bekommt 1 Naturschaden von Xaril?'), 'Xaril, the Poisoned Mind', targetCands(s, a.pid, { char: true }), '37259:dmg', a),
        dmg: (s, a, u) => { if (u && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: 1, dt: 'Nature', ability: true }); q(s, { op: 'call', k: '37259:h0', a }); },
        h0: (s, a) => mustPick(s, a.pid, tr('Wen heilt Xaril um 1?'), 'Xaril, the Poisoned Mind', targetCands(s, a.pid, { char: true, side: 'friendly' }), '37259:h', a, u => findCharacter(s, u).damage || 0),
        h: (s, a, u) => { if (u && onField36(s, a.uid)) heal(s, a.uid, u, 1); } } };

// Paket 10: Waffen, Rüstungen, Gegenstände
const myW36 = (d, c) => (d.weapons || []).includes(c.uid) || d.weapon === c.uid;
const heroAtt36 = (s, pid) => !!s.battle && s.battle.att === heroOf(s, pid).uid;
// Claw of the First Shaman: (1) weniger Schlagkosten je eigenem Ally
FX[37287] = { aura: { strike: (s, src, sp, pid, w) => w.uid === src.uid && pid === sp ? -alliesOf(me(s, sp)).length : 0 } };
// Fang Kung: +2 ATK, solange dein Held im Kampf mit einem Ally mit Kosten ≥ 4 ist
FX[37288] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid && allPl(s).some(p => alliesOf(p).some(a => (a.cost || 0) >= 4 && inCombatWith36(s, heroOf(s, sp).uid, a.uid))) ? 2 : 0 } };
// Jinya: [Basic] [Activate], Fähigkeit/Ally/Ausrüstung abwerfen >>> Zielkarte gleichen Typs zerstören
const kind36 = c => c.type === 'Ability' ? 'Ability' : isAllyCard(c) || isAllyLike(c) ? 'Ally' : isEquip(c) ? 'Equipment' : null;
FX[37289] = { powers: [actPow('jinya', tr('Karte abwerfen: Karte gleichen Typs zerstören'), { basic: true, canUse: (s, pid) => me(s, pid).hand.some(c => kind36(c)) || tr('Keine passende Handkarte'),
    slots: (s, pid) => [{ label: tr('Welche Karte wird zerstört?'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true }), harm: true, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? -5 : 5 }],
    payExtra: (s, it) => { const t = findCharacter(s, (it.targets || [[]])[0][0]); const k = t && kind36(t); mustPick(s, it.pl, tr('Welche Karte wirfst du ab?'), 'Jinya', me(s, it.pl).hand.filter(c => kind36(c) && (!k || kind36(c) === k)).map(c => c.uid), '37289:pay', {}, u => -((findCharacter(s, u) || {}).cost || 0)); },
    resolve: (s, it) => { const t = T1(s, it); if (t && kind36(t) === it.jin36) destroy(s, t); } })],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c && s.chainPrep) s.chainPrep.jin36 = kind36(c); if (v) EK.discardDo(s, {}, v); finishPrep(s); } } };
// Ka'eng: tödlicher Schaden mit dieser Waffe beim Angriff → darfst eine Ressource verdeckt umdrehen
FX[37290] = { on: { dmg: (s, c, d, pid) => { if (!myW36(d, c) || !heroAtt36(s, pid)) return; const t = findCharacter(s, d.tgt); if (t && d.amt > 0 && (!onField36(s, t.uid) || (t.damage || 0) >= hpOf(s, t))) trig(s, { id: 37290, k: 'go', a: { pid } }); } },
    k: { go: opt36('37290:do', tr('Welche Ressource drehst du verdeckt um?'), "Ka'eng", (s, a) => allPl(s).flatMap(p => p.resources.filter(r => r.faceUp).map(r => r.card.uid)), (s, a, u) => resOf36(s, u).pid === a.pid ? -2 : 2), do: (s, a, u) => { if (u) turnDown36(s, u); } } };
// Kil'rak: [Basic] diese Ausrüstung unter dein Deck >>> gegnerische Ausrüstung unter das Deck ihres Besitzers
FX[37291] = { powers: [{ key: 'kil', label: tr('Unter das Deck: gegnerische Ausrüstung unter das Deck'), basic: true, selfCost: (s, it, src) => leavePlay(s, src, 'deckBottom', { destroyed: false }),
    slots: (s, pid) => [{ label: tr('Welche gegnerische Ausrüstung kommt unter das Deck?'), cands: targetCands(s, pid, { equipment: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) leavePlay(s, t, 'deckBottom', { destroyed: false }); } }] };
// Screaming Tiger: Invincible, solange dein Held unverletzt ist
INDESTR.push((s, c) => c.id === 37292 && c.type === 'Weapon' && (() => { const p = ctrlOf(s, c); return !!p && !(heroOf(s, p).damage > 0); })());
FX[37292] = {};
// Shin'ka: einmal pro Zug eigenen Ally zerstören >>> +X ATK (verbleibende Health)
FX[37294] = { powers: [{ key: 'shin', label: tr('Eigenen Ally zerstören: +ATK'), once: 'turn', canUse: (s, pid) => alliesOf(me(s, pid)).length > 0 || tr('Kein eigener Ally'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welchen eigenen Ally zerstörst du?'), "Shin'ka", alliesOf(me(s, it.pl)).map(c => c.uid), '37294:pay', {}, u => -cardValue(s, findCharacter(s, u))),
    resolve: (s, it) => { const w = findCharacter(s, it.src); if (w && it.shin36 > 0) addTM(w, { k: 'watk36', v: it.shin36, turn: s.turn }); }, aiSkip: () => true }],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) { if (s.chainPrep) s.chainPrep.shin36 = Math.max(0, hpOf(s, c) - (c.damage || 0)); destroy(s, c, { cause: 'cost' }); } finishPrep(s); } },
    aura: { watk: (s, src, sp, w) => w.uid === src.uid ? tms(s, w, 'watk36').reduce((n, m) => n + m.v, 0) : 0 } };
// Spiritsever: am Ende deines Zuges zerstören, wenn diesen Zug kein Schaden mit ihr verursacht wurde
onEvt('dmg', (s, d) => { for (const u of d.weapons || []) { const w = findCharacter(s, u); if (w && d.amt > 0) w.dmgW36 = s.turn; } });
FX[37295] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.dmgW36 !== s.turn) trig(s, { id: 37295, k: 'go', a: { uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && onField36(s, a.uid)) destroy(s, c); } } };
// Staff of the Hidden Master: Schlag → mastery counter; (1) weniger je Zähler
FX[37296] = { on: { strike: (s, c, d, pid) => { if (d.weapon === c.uid) addCounter(s, c, 'mastery', 1); } }, aura: { strike: (s, src, sp, pid, w) => w.uid === src.uid ? -((src.counters || {}).mastery || 0) : 0 } };
// Taoren: Kampfschaden mit dieser Waffe → 1/1 Sha-Token; ab drei [Shadow]-Karten Assault 2
FX[37297] = { on: { dmg: (s, c, d, pid) => { if (myW36(d, c) && d.combat && d.amt > 0) trig(s, { id: 37297, k: 'go', a: { pid } }); } }, k: { go: (s, a) => makeToken(s, 37512, a.pid) },
    aura: { assault: (s, src, sp, c) => c.uid === src.uid && [...partyOf(me(s, sp)), ...heroOf(s, sp).weapons].filter(x => x.type === 'Weapon' ? x.slot === 'Shadow' : x.atkType === 'Shadow').length >= 3 ? 2 : 0 } };
// Tihan: Journey: 1 Arkanschaden; erstmals diesen Zug an gegnerischen Helden → nächste Karte (1) billiger
FX[37298] = journey(37298, (s, a) => mustPick(s, a.pid, tr('Wer bekommt 1 Arkanschaden?'), 'Tihan', targetCands(s, a.pid, { char: true }), '37298:d', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 5),
    { k: { d: (s, a, u) => { const t = u && findCharacter(s, u); if (!t) return; const first = t.type === 'Hero' && isFoePid(s, a.pid, ctrlOf(s, t)) && t.dmgTurn36 !== s.turn; heroDmg(s, a.pid, u, 1, 'Arcane', { after: { k: 'E:tihan36', a: { pid: a.pid, first } } }); } } });
EK.tihan36 = (s, a) => { if (a.first && a.dealt > 0) addPE(s, a.pid, { k: 'nextCardLess', v: a.dealt }); };   // "(1) less ... for each damage dealt"
// Torch of the Celestial Spark: Kampfschaden mit dieser Waffe → darf 1 Feuerschaden an ein anderes Ziel
FX[37299] = { on: { dmg: (s, c, d, pid) => { if (myW36(d, c) && d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid) trig(s, { id: 37299, k: 'go', a: { pid, not: d.tgt } }); } },
    k: { go: opt36('37299:do', tr('Wer bekommt 1 Feuerschaden?'), 'Torch of the Celestial Spark', (s, a) => targetCands(s, a.pid, { char: true, filter: c => c.uid !== a.not }), (s, a, u) => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
        do: (s, a, u) => { if (u) heroDmg(s, a.pid, u, 1, 'Fire'); } } };
// Un'sok's Amber Scalpel: einmal pro Zug [Basic] [Activate], offene Ressource verdeckt >>> 3 Naturschaden an jeden gegnerischen Helden
FX[37300] = { powers: [actPow('unsok', tr('Ressource verdeckt: 3 Natur an gegnerische Helden'), { basic: true, once: 'turn', canUse: (s, pid) => faceUpRes36(s, pid).length > 0 || tr('Keine offene Ressource'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welche offene Ressource drehst du verdeckt um?'), "Un'sok's Amber Scalpel", faceUpRes36(s, it.pl), '37300:pay', {}, () => 0),
    resolve: (s, it) => { for (const i of foePids(s, it.pl)) heroDmg(s, it.pl, me(s, i).hero.uid, 3, 'Nature'); } })], k: { pay: (s, a, v) => { if (v) turnDown36(s, v); finishPrep(s); } } };
// Zandalari Skullcleaver: Journey +1 ATK-Zähler; Schlag mit ATK ≥ 6 → Rediscover
FX[37301] = journey(37301, (s, a) => { const w = findCharacter(s, a.uid); if (w && onField36(s, a.uid)) addCounter(s, w, 'atk1', 1); },
    { on: { strike: (s, c, d, pid) => { if (d.weapon === c.uid && weaponAtk(s, c) >= 6) trig(s, { id: 37301, k: 'r', a: { pid } }); } }, k: { r: (s, a) => rediscover(s, a.pid) } });
// Breastplate of the All-Consuming Maw
FX[37269] = { enter: etbTrig36(37269), k: { go: opt36('37269:do', tr('Welchen Ally zerstörst du?'), 'Breastplate of the All-Consuming Maw', (s, a) => targetCands(s, a.pid, { ally: true }), (s, a, u) => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 3),
    do: (s, a, u) => { const t = u && findCharacter(s, u); if (!t || !onField36(s, u)) return; const n = Math.max(0, hpOf(s, t) - (t.damage || 0)); destroy(s, t); const b = findCharacter(s, a.uid); if (!onField36(s, u) && b && onField36(s, a.uid) && n) addCounter(s, b, 'def', n); },
    st: (s, a) => { const b = findCharacter(s, a.uid); if (!b || !onField36(s, a.uid)) return; removeCounter(s, b, 'def', 1); if (!((b.counters || {}).def > 0)) destroy(s, b); } },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37269, k: 'st', a: { uid: c.uid } }); } } };
// Chestguard of Total Annihilation: dein Held verursacht Schaden an einem (schon) verletzten Ally → zerstören
FX[37270] = { on: { dmg: (s, c, d, pid) => { if (d.src !== heroOf(s, pid).uid || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t) && (t.damage || 0) - d.amt > 0) trig(s, { id: 37270, k: 'go', a: { u: t.uid } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.u); if (t && onField36(s, a.u)) destroy(s, t); } } };
// Fen-Yu, Fury of Xuen
FX[37271] = { powers: [actPow('fen1', tr('Nächster Heldenschaden: 1 Natur an alle anderen Gegner'), { resolve: (s, it) => addPE(s, it.pl, { k: 'fenyu36' }) }),
    actPow('fen2', tr('Eigene Waffe +ATK = Kosten'), { slots: (s, pid) => [{ label: tr('Welche eigene Waffe bekommt +ATK?'), cands: heroOf(s, pid).weapons.map(w => w.uid), harm: false }], resolve: (s, it) => { const w = T1(s, it); if (w) addTM(w, { k: 'watk36', v: w.cost || 0, turn: s.turn }); } })],
    aura: { watk: (s, src, sp, w) => ctrlOf(s, w) === sp ? tms(s, w, 'watk36').reduce((n, m) => n + m.v, 0) * (w.id === 37294 ? 0 : 1) : 0 } };
onEvt('dmg', (s, d) => { if (!s.pe || !(d.amt > 0)) return; for (const m of pes(s, null, 'fenyu36')) { if (m.used || d.src !== heroOf(s, m.pid).uid) continue; const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero' || !isFoePid(s, m.pid, d.tpid)) continue;
    m.used = true; pushTrig(s, m.pid, 37271, [{ op: 'call', k: 'E:fenyu36', a: { pid: m.pid, not: t.uid } }]); } });
EK.fenyu36 = (s, a) => { for (const c of opposingChars(s, a.pid)) if (c.uid !== a.not) heroDmg(s, a.pid, c.uid, 1, 'Nature'); };
// Grips of the Leviathan: einmal pro Zug (2) >>> nächster tödlicher Schaden beim Angriff → Karte ziehen
FX[37272] = { powers: [{ key: 'grip', label: tr('Nächster tödlicher Angriff: Karte ziehen'), cost: 2, once: 'turn', slots: (s, pid) => [{ label: tr('Wer bekommt die Wirkung?'), cands: fr36(s, pid), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'grips36', turn: s.turn, pid: it.pl }); }, aiSkip: () => true }] };
onEvt('dmg', (s, d) => { const a = findCharacter(s, d.src); if (!a || !a.tm || !(d.amt > 0) || !s.battle || s.battle.att !== a.uid) return; const m = tms(s, a, 'grips36')[0]; if (!m) return; const t = findCharacter(s, d.tgt);
    if (t && (!onField36(s, t.uid) || (t.damage || 0) >= hpOf(s, t))) { a.tm = a.tm.filter(x => x !== m); pushTrig(s, m.pid, 37272, [{ op: 'call', k: 'E:drawOne', a: { pid: m.pid } }]); } });
// Klaxxi Lash of the Orator
FX[37274] = { on: { armorPrevented: (s, c, d, pid) => { if (d.uid === c.uid && d.amt > 0) trig(s, { id: 37274, k: 'go', a: { pid, n: d.amt } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr`Klaxxi Lash: Held heilt ${a.n}?`, 'Klaxxi Lash of the Orator', '37274:h', a, true), h: (s, a, v) => { if (v) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.n); } } },
    powers: [actPow('lash', tr('Karte ziehen'), { cost: 2, canUse: (s, pid) => !(heroOf(s, pid).damage > 0) || tr('Dein Held ist verletzt'), resolve: (s, it) => drawCards(s, me(s, it.pl), 1) })] };
// Replica Shado-Pan Helmet: Journey: eigener Ally hat Inner Peace diesen Zug
FX[37275] = journey(37275, (s, a) => mustPick(s, a.pid, tr('Welcher eigene Ally bekommt Inner Peace?'), 'Replica Shado-Pan Helmet', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '37275:do', a), { k: { do: (s, a, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'innerPeace', turn: s.turn }); } } });
// Spaulders of the Divided Mind
FX[37276] = { on: { armorPrevented: (s, c, d, pid) => { if (d.uid === c.uid && d.amt > 0 && d.src && s.battle && s.battle.att === d.src) trig(s, { id: 37276, k: 'go', a: { u: d.src } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.u); if (t && onField36(s, a.u)) { exhaust(s, t); addTM(t, { k: 'noReady', once: true }); } } } };
// Steelskin: eigene Waffen Spellshield; Two-Handed Dual Wield
FX[37277] = { aura: { kw: (s, src, sp, c, k) => (k === 'spellshield' && c.type === 'Weapon' && ctrlOf(s, c) === sp) || (k === 'titanGrip' && c.uid === heroOf(s, sp).uid) } };
// Visage of Mistborn Malady: Ins Spiel → Rediscover
FX[37279] = { enter: (s, c, pid) => trig(s, { id: 37279, k: 'go', a: { pid } }), k: { go: (s, a) => rediscover(s, a.pid) } };
// Wildfire Worldwalkers: (1), [Activate] >>> eigener Ally Assault 1 je Schaden diesen Zug
FX[37280] = { powers: [actPow('wild', tr('Assault je Schaden'), { cost: 1, slots: (s, pid) => [{ label: tr('Welcher eigene Ally bekommt Assault je Schaden?'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'wild36', turn: s.turn }); } })] };
FX[37280].aura = { assault: (s, src, sp, c) => c.tm && hasTM(s, c, 'wild36') && ctrlOf(s, c) === sp ? (c.damage || 0) : 0 };
// Yu'lon Guardian Greatboots: nächster Schaden an deinem Helden diesen Zug −X (X = DEF)
FX[37281] = { powers: [actPow('ylg', tr('Nächsten Schaden am Helden um DEF senken'), { resolve: (s, it) => { const a = findCharacter(s, it.src); const x = a ? armorDef36(s, a) : 0; if (x > 0) addTM(heroOf(s, it.pl), { k: 'shield', v: x, once: true, turn: s.turn }); } })] };
const armorDef36 = (s, a) => typeof defOf === 'function' ? defOf(s, a) : (a.def || 0);
// Eye of the Black Prince: an eigene Ausrüstung; Quest abgeschlossen oder Fähigkeit aus der Hand gespielt → darfst (1) zahlen, Ausrüstung bereit
FX[37282] = { slots: (s, pid) => [{ label: tr('An welche eigene Ausrüstung?'), cands: [...heroOf(s, pid).weapons, ...heroOf(s, pid).armors].map(c => c.uid), harm: false }], resolve: attachTo16,
    on: { questDone: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37282, k: 'go', a: { pid, uid: c.uid } }); }, cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.fromHand && d.card && d.card.type === 'Ability') trig(s, { id: 37282, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid), h = c && findCharacter(s, c.attachedTo); if (h && isExhausted(s, h) && getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr`(1) zahlen: ${h.name} bereit machen?`, 'Eye of the Black Prince', '37282:do', { ...a, h: h.uid }, true); },
        do: (s, a, v) => { const h = findCharacter(s, a.h); if (v && h && onField36(s, a.h) && payRes(me(s, a.pid), 1)) readyCard(s, h); } } };
// Lao Chen's Liquid Courage
FX[37283] = { entered: (s, c) => addCounter(s, c, 'brew', 3), powers: [actPow('lao', tr('Charakter erschöpfen: heilen je Zähler'), { basic: true,
    canUse: (s, pid) => partyOf(me(s, pid)).some(c => !isExhausted(s, c)) || tr('Nichts zu erschöpfen'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Wen erschöpfst du?'), "Lao Chen's Liquid Courage", partyOf(me(s, it.pl)).filter(c => !isExhausted(s, c)).map(c => c.uid), '37283:pay', {}, u => findCharacter(s, u).damage || 0),
    resolve: (s, it) => { const src = findCharacter(s, it.src), t = it.lao36 && findCharacter(s, it.lao36); if (!src) return; const n = (src.counters || {}).brew || 0; if (t && n) heroHeal(s, it.pl, t.uid, n); removeCounter(s, src, 'brew', 1); if (!((src.counters || {}).brew > 0) && onField36(s, src.uid)) destroy(s, src); } })],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (c) { exhaust(s, c); if (s.chainPrep) s.chainPrep.lao36 = v; } finishPrep(s); } } };
// Lorewalker's Tabard
FX[37284] = { on: { questDone: (s, c, d, pid) => { if (d.pid === pid) addCounter(s, c, 'lore', 1); } },
    powers: [actPow('lw1', tr('Nächste Quest (1) billiger'), { resolve: (s, it) => addPE(s, it.pl, { k: 'questLess', v: 1 }) }),
        actPow('lw2', tr('4 Lore-Zähler: Rediscover'), { canUse: (s, pid, src) => ((src.counters || {}).lore || 0) >= 4 || tr('Zu wenige Lore-Zähler'), selfCost: (s, it, src) => removeCounter(s, src, 'lore', 4), resolve: (s, it) => rediscover(s, it.pl) })] };
// Luckydo: [Basic] [Activate] Kartentyp nennen, oberste Karte aufdecken; Treffer → nächste Karte (1) billiger
FX[37285] = { powers: [actPow('lucky', tr('Typ nennen und aufdecken'), { basic: true, resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Welchen Kartentyp nennst du?'), src: 'Luckydo', noSim: true,
    opts: CARD_TYPES36.map(t => ({ label: tr(t), v: t, ai: me(s, it.pl).deck.filter(id => CARDS[id].type === t || (t === 'Ally' && isAllyCard(CARDS[id]))).length })), k: '37285:go', a: { pid: it.pl } }) })],
    k: { go: (s, a, t) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 Luckydo: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Luckydo', 'reveal');
        if (PRED.type36(CARDS[id], { t36: t })) addPE(s, a.pid, { k: 'nextCardLess', v: 1 }); } } };

// ---- Paket 12: Klassenabhängige Allies und Zähler
const heroIs36 = (s, pid, klass) => hasHeroClass(heroOf(s, pid), klass);
// Bronzeshell Terrapin: Hunter schützt sich selbst vollständig beim Beschützen;
// Warrior hinterlässt beim Zerstörtwerden einen Shell-Rüstungstoken.
FX[37207] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid &&
        ((k === 'protector' && (heroIs36(s, sp, 'Hunter') || heroIs36(s, sp, 'Warrior'))) || (k === 'spellshield' && heroIs36(s, sp, 'Hunter'))) },
    selfPrevent: (s, t, tpid, src, o, amt) => heroIs36(s, tpid, 'Hunter') && s.battle && s.battle.protecting === t.uid ? amt : 0,
    leave: onDestroyed(37207), k: { died: (s, a) => { if (heroIs36(s, a.pid, 'Warrior')) makeToken(s, 37514, a.pid); } } };
// Gooey Sha-ling: its two clauses depend on the current hero class, not deckbuilding.
FX[37216] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && k === 'ferocity' && heroIs36(s, sp, 'Priest') },
    on: { attacks: (s, c, d, pid) => { if (d.att === c.uid && heroIs36(s, pid, 'Priest')) trig(s, { id: 37216, k: 'discard', a: { pid } }); } },
    leave: onDestroyed(37216), k: { discard: (s, a) => allPl(s).forEach(p => { if (p.hand.length) q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: 1, src: 'Gooey Sha-ling' } }); }),
        died: (s, a) => { if (!heroIs36(s, a.pid, 'Warlock')) return; foePids(s, a.pid).forEach(i => { const p = me(s, i); if (!gyLocked(s, i) && p.graveyard.length) { const n = p.graveyard.length; p.removed.push(...p.graveyard.splice(0)); L(s, tr`Gooey Sha-ling entfernt ${n} Karte(n) aus ${p.hero.name}s Friedhof.`, '', a.pid); } }); } } };
// Chen's spoken choices are represented by ordinary optional actions.
// offerInCombat: im Kampf vor dem Kampfschaden dem Menschen immer anbieten – die Bewertung hält "aus dem Kampf nehmen" oft für
// schlechter, dann ging nach dem Beschützen kein Fenster auf (Nutzer 27.12.2026)
FX[37260] = { enter: etbTrig36(37260), powers: [actPow('chen', tr('Brew-Zähler entfernen: Chen aus dem Kampf nehmen'), { act: false,
    offerInCombat: (s, pid, src) => !!s.battle && s.battle.step !== 'done' && inCombat(s, src.uid), canUse: (s, pid, src) => ((src.counters || {}).brew || 0) > 0 || tr('Kein Brew-Zähler'), selfCost: (s, it, src) => removeCounter(s, src, 'brew', 1),
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && s.battle && inCombat(s, c.uid)) { removeFromCombat(s, c.uid); readyCard(s, c); } } })],
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37260, k: 'end', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Chen: mit drei Brew-Zählern ins Spiel kommen?'), 'Brewmaster Chen Stormstout', '37260:brew', a, true),
        brew: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'brew', 3); },
        end: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; if (alliesOf(me(s, a.pid)).some(x => x.id === 37262)) addCounter(s, c, 'brew', 1); heal(s, c.uid, c.uid, 2); } } };
// Kang grows from damage that did not destroy him and protects the rest of his party at 6 ATK.
FX[37261] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid !== src.uid && isAllyLike(t) && ctrlOf(s, t) === sp && atkOf(s, src) >= 6 ? amt : 0 },
    on: { dmg: (s, c, d, pid) => { if (d.tgt === c.uid && !d.fatal) trig(s, { id: 37261, k: 'grow', a: { pid, uid: c.uid } }); } },
    k: { grow: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'pp1', 1); } } };
// Li Li's Journey token can protect a Stormstout; Chen turns her party-wide bonus on.
PROTECT_FOR.push((s, c, def) => !!c.storm36 && /Stormstout/.test(def.name || '') && friendOf(s, c, ctrlOf(s, def)));
FX[37262] = journey(37262, (s, a) => makeToken(s, 37511, a.pid, { storm36: true }), { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && alliesOf(me(s, sp)).some(x => x.id === 37260 && active(s, x)) ? 1 : 0,
    hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && alliesOf(me(s, sp)).some(x => x.id === 37260 && active(s, x)) ? 1 : 0 } });
// Xin enters combat as attacker or defender; the damage is dealt once combat begins.
FX[37331] = { on: { attacks: (s, c, d, pid) => { if (c.uid !== d.att && c.uid !== d.def) return; const foe = c.uid === d.att ? d.def : d.att; trig(s, { id: 37331, k: 'hit', a: { pid, uid: c.uid, foe } }); },
        protects: (s, c, d, pid) => { const b = s.battle; if (!b) return; const foe = d.uid === c.uid ? b.att : b.att === c.uid ? d.uid : null; if (foe && isFoePid(s, pid, ctrlOf(s, findCharacter(s, foe)))) trig(s, { id: 37331, k: 'hit', a: { pid, uid: c.uid, foe } }); } },   // Beschützen: Xin tritt in den Kampf (oder der Beschützer gegen ihn)
    k: { hit: (s, a) => { const c = findCharacter(s, a.uid), t = findCharacter(s, a.foe); if (c && t && s.battle && inCombatWith(s, c.uid, t.uid)) dealDamage(s, { src: c.uid, tgt: t.uid, amt: atkOf(s, c), dt: 'Melee', ability: true }); } } };
// Master Shang Xi: each counter creates a separate optional heal after he is destroyed.
FX[37264] = { powers: [actPow('shang', tr('Anderen Ally bereit machen'), { slots: (s, pid, src) => [{ label: tr('Welcher andere Ally wird bereit gemacht?'), cands: targetCands(s, pid, { ally: true, filter: c => c.uid !== src.uid }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 1 : -1 }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const attacked = t.attackedTurn === s.turn; readyCard(s, t); if (!attacked) addCounter(s, t, 'pp1', 1); } })],
    k: { died: (s, a) => { for (let i = 0; i < (a.pp || 0); i++) q(s, { op: 'call', k: '37264:heal', a: { ...a } }); },
        heal: (s, a) => mayPick(s, a.pid, tr('Shang Xi: 3 Schaden heilen?'), 'Master Shang Xi', targetCands(s, a.pid, { hero: true, ally: true }), '37264:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? (findCharacter(s, u).damage || 0) : -1),
        do: (s, a, u) => { if (u) heroHeal(s, a.pid, u, 3); } },
    leave: (s, sn, dest, info) => { if (info && info.destroyed) trig(s, { id: 37264, k: 'died', a: { pid: sn.wasCtrl, pp: (sn.counters || {}).pp1 || 0 } }); } };
// Taran Zhu can spend another Monk's readiness to ready himself, and protects Pandaren allies.
FX[37266] = { powers: [actPow('taran', tr('Anderen Monk erschöpfen: Taran Zhu bereit machen'), { act: false, canUse: (s, pid, src) => alliesOf(me(s, pid)).some(c => c.uid !== src.uid && isMonk36(c) && !isExhausted(s, c)) || tr('Kein bereiter anderer Monk'),
    payExtra: (s, it) => mustPick(s, it.pl, tr('Welcher andere Monk wird erschöpft?'), 'Taran Zhu', alliesOf(me(s, it.pl)).filter(c => c.uid !== it.src && isMonk36(c) && !isExhausted(s, c)).map(c => c.uid), '37266:pay', {}, () => 1),
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (c) readyCard(s, c); } })],
    canProtect: (s, c, def) => c.uid !== def.uid && hasType(def, 'Pandaren'), aura: { atk: (s, src, sp, c) => c.uid === src.uid && s.battle && s.battle.protecting === c.uid ? 2 : 0 },
    k: { pay: (s, a, u) => { const c = u && findCharacter(s, u); if (c) exhaust(s, c); finishPrep(s); } } };

// Tiny Hatespark: Mage and Shaman versions have distinct class-dependent abilities.
FX[37245] = journey(37245, (s, a) => { if (!heroIs36(s, a.pid, 'Shaman')) return; mustPick(s, a.pid, tr('Welcher gegnerische Ally bekommt 1 Feuerschaden?'), 'Tiny Hatespark', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '37245:hit', a, () => 1); },
    { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && ((k === 'ferocity' || k === 'spellshield') && heroIs36(s, sp, 'Mage') || (k === 'elusive' && heroIs36(s, sp, 'Shaman'))) },
      on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0 && heroIs36(s, pid, 'Mage')) trig(s, { id: 37245, k: 'boom', a: { uid: c.uid } }); } },
      k: { hit: (s, a, u) => { if (u && onField36(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: 1, dt: 'Fire', ability: true }); },
          boom: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } });
// Warp Stalker: non-hand entries get Ferocity; combat damage to an opposing hero phases it out until the next turn.
FX[37248] = { on: { allyEnters: (s, c, d, pid) => { if (d.uid === c.uid && !d.fromHand) addTM(c, { k: 'ferocity', turn: s.turn }); },
    dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && foeHeroHit22(s, pid, d)) trig(s, { id: 37248, k: 'warp', a: { pid, uid: c.uid } }); } },
    k: { warp: (s, a) => { const c = findCharacter(s, a.uid); if (!c || removeFromGame(s, c) === false) return; s.delayed = s.delayed || []; s.delayed.push({ at: 'nextStart', pid: a.pid, k: '37248:back', a, srcId: 37248, srcName: 'Warp Stalker' }); },
        back: (s, a) => { const p = me(s, a.pid); const c = p.removed.find(x => x.uid === a.uid); if (!c) return; p.removed.splice(p.removed.indexOf(c), 1); putIntoPlay(s, c, a.pid); } } };
// Xod grants Two-Handed Dual Wield and can return an affordable two-handed weapon from the graveyard.
FX[37253] = { aura: { kw: (s, src, sp, c, k) => k === 'titanGrip' && c.uid === heroOf(s, sp).uid }, enter: etbTrig36(37253),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Welche Zweihandwaffe kommt aus deinem Friedhof ins Spiel?'), 'Xod, Mogu Warlord', gyCands(s, a.pid, c => c.type === 'Weapon' && c.twoHanded && (c.cost || 0) <= me(s, a.pid).resources.length), '37253:do', a, u => ((gyCard(s, u) || {}).c || {}).cost || 0),
        do: (s, a, u) => { if (u) fromGyToPlay(s, u, a.pid); } } };

// ---- Paket 11: Quests
const first36 = s => (s.turn % 2 === 1 ? s.activePlayer : oppId(s, s.activePlayer));   // wer ging zuerst (2 Spieler, Züge wechseln)
onEvt('died', (s, d) => { const k = d.snap && (CARDS[d.snap.id] || {}); const f = (d.snap && d.snap.faction) || k.faction; if (f === 'Alliance' || f === 'Horde') { s.dfac36 = s.dfac36 && s.dfac36.turn === s.turn ? s.dfac36 : { turn: s.turn }; s.dfac36[f] = true; } });
const facDied36 = (s, f) => !!(s.dfac36 && s.dfac36.turn === s.turn && s.dfac36[f]);
onEvt('questDone', (s, d) => { (s.qup36 = s.qup36 && s.qup36.turn === s.turn ? s.qup36 : { turn: s.turn })[d.pid] = true; });
onEvt('resEnters', (s, d) => { if (!d.faceUp) return; const c = CARDS[d.id]; if (c && c.type === 'Quest') (s.qup36 = s.qup36 && s.qup36.turn === s.turn ? s.qup36 : { turn: s.turn })[d.pid] = true;
    if (d.id === 37320) addPE(s, d.pid, { k: 'cloud36', u: d.uid }); });
const raceOpts36 = (s, pid, fac) => { const m = {}; partyOf(me(s, pid)).forEach(c => { const r = c.race; if (r && (FACTION_OF_RACE36(r) === fac)) m[r] = (m[r] || 0) + 1; }); return m; };
const FACTION_OF_RACE36 = r => ({ Human: 'Alliance', Dwarf: 'Alliance', Gnome: 'Alliance', 'Night Elf': 'Alliance', Draenei: 'Alliance', Worgen: 'Alliance', Orc: 'Horde', Troll: 'Horde', Tauren: 'Horde', Undead: 'Horde', 'Blood Elf': 'Horde', Goblin: 'Horde' })[r];
const tribe36 = (id, fac, src) => ({ reward: (s, pid) => { const m = raceOpts36(s, pid, fac); const races = Object.keys({ Alliance: { Human: 1, Dwarf: 1, Gnome: 1, 'Night Elf': 1, Draenei: 1, Worgen: 1 }, Horde: { Orc: 1, Troll: 1, Tauren: 1, Undead: 1, 'Blood Elf': 1, Goblin: 1 } }[fac]);
        ask(s, { pid, prompt: tr('Welches Volk? (Je Held/Ally dieses Volkes ziehst du eine Karte)'), src, opts: races.map(r => ({ label: `${r} (${m[r] || 0})`, v: r, ai: m[r] || 0 })), k: id + ':do', a: { pid } }); },
    k: { do: (s, a, v) => drawCards(s, me(s, a.pid), partyOf(me(s, a.pid)).filter(c => c.race === v).length) } });
FX[37302] = { questSelfLess: (s, pid) => new Set(allCardsCtrl36(s, pid).map(c => kind36(c))).size, reward: (s, pid) => drawCards(s, me(s, pid), 2) };
const allCardsCtrl36 = (s, pid) => { const p = me(s, pid); return [p.hero, ...partyOf(p).filter(c => c !== p.hero), ...p.hero.weapons, ...p.hero.armors, ...(p.hero.items || []), ...(p.ongoing || []), ...p.resources.filter(r => r.faceUp).map(r => r.card)].filter(c => c && ctrlOf(s, c) === pid); };
FX[37303] = tribe36(37303, 'Alliance', 'Tides of War');
FX[37304] = tribe36(37304, 'Horde', 'Get My Results!');
FX[37305] = { questCond: myTurnQ12, reward: (s, pid) => mustPick(s, pid, tr('Welcher Ally: zieht zwei Karten, wenn er angreifend einen Ally tötet?'), 'The Might of the Warchief', alliesOf(me(s, pid)).map(c => c.uid), '37305:do', { pid }, u => atkOf(s, findCharacter(s, u))),
    k: { do: (s, a, v) => { const c = findCharacter(s, v); if (c) addTM(c, { k: 'mow36', v: a.pid, turn: s.turn }); }, draw: (s, a) => drawCards(s, me(s, a.pid), 2) } };
onEvt('dmg', (s, d) => { const c = findCharacter(s, d.src), t = findCharacter(s, d.tgt); if (!c || !t || !(d.amt > 0) || !s.battle || s.battle.att !== c.uid || !isAllyLike(t) || (t.damage || 0) < hpOf(s, t)) return;
    const m = tms(s, c, 'mow36').find(x => x.turn === s.turn); if (!m) return; c.tm = (c.tm || []).filter(x => x !== m); trig(s, { id: 37305, k: 'draw', a: { pid: m.v } }); });
FX[37306] = { reward: FX[7250].reward, k: FX[7250].k };
FX[37307] = { reward: (s, pid) => ask(s, { pid, prompt: tr('Welchen Kartentyp suchst du?'), src: 'Between a Saurok and a Hard Place', opts: typeModes22(['ability', 'ally', 'equipment'])(s, pid), k: '37307:do', a: { pid } }),
    k: { do: (s, a, t) => { const p = me(s, a.pid); const rev = []; let hit = null; while (p.deck.length) { const id = p.deck.pop(); fxReveal(s, a.pid, id, 'Between a Saurok and a Hard Place'); if (isKind22(CARDS[id], t)) { hit = id; break; } rev.push(id); }
            L(s, tr`👁 Aufgedeckt: ${[...rev, hit].filter(Boolean).map(id => CARDS[id].name).join(', ') || '–'}`, '', a.pid);
            if (hit) p.hand.push(makeCardInst(hit, false, a.pid));
            if (rev.length) heroDmg(s, a.pid, p.hero.uid, rev.length, null, {});
            p.deck.push(...rev); shuffleInPlace(p); s._hidden = true; } } };
FX[37308] = { reward: (s, pid) => mustPick(s, pid, tr('Welche Ressource wird verdeckt umgedreht?'), 'Dagger in the Dark', faceUpResCands(s), '37308:do', { pid }, u => { const l = locate(s, u); return (l.pid === pid ? -2 : 2) + (l.c.type === 'Quest' ? 1 : 0); }),
    k: { do: (s, a, v) => { const l = locate(s, v); if (!l || l.zone !== 'resource' || !l.res.faceUp) return; const id = l.c.id, isQ = l.c.type === 'Quest'; turnResDown(s, v);
            if (isQ && !l.res.faceUp && FX[id] && FX[id].reward && id !== 37308) { L(s, tr`Dagger in the Dark kopiert die Belohnung von ${CARDS[id].name}.`, '', a.pid); FX[id].reward(s, a.pid, { card: l.c }); } } } };
FX[37309] = { reward: (s, pid) => revealTop(s, pid, 1 + Math.floor((me(s, pid).hero.damage || 0) / 5), 'Fear Itself', { byQuest: true }) };
FX[37310] = { questCond: (s, pid) => s.qup36 && s.qup36.turn === s.turn && foePids(s, pid).some(i => s.qup36[i]) ? null : tr('Ein Gegner muss diesen Zug eine Quest abgeschlossen oder aufgedeckt haben'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[37311] = { reward: (s, pid) => ask(s, { pid, prompt: tr('Welchen Kartentyp sagst du an?'), src: 'Healing Waters', opts: typeModes22(['ability', 'ally', 'equipment'])(s, pid), k: '37311:go', a: { pid } }),
    k: { go: (s, a, v) => revealTop22(s, a.pid, 'Healing Waters', '37311:chk', { pid: a.pid, mode: v }), chk: FX[21003].k.chk } };
FX[37312] = { reward: (s, pid) => { drawCards(s, me(s, pid), 2); q(s, { op: 'call', k: '37312:pick', a: { pid, n: 2 } }); },
    k: { pick: (s, a) => { const p = me(s, a.pid); if (!a.n || !p.hand.length) return; ask(s, { pid: a.pid, prompt: tr`Welche Karte kommt unter dein Deck? (noch ${a.n})`, src: 'In Sprite of Everything', opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -cardValue(s, c) })), k: '37312:do', a }); },
        do: (s, a, v) => { const p = me(s, a.pid); const i = p.hand.findIndex(c => c.uid === v); if (i < 0) return; const c = p.hand.splice(i, 1)[0]; evt(s, 'handLeft', { pid: p.id, uid: c.uid }); putBottom(s, p.id, [c.id]); FX[37312].k.pick(s, { pid: a.pid, n: a.n - 1 }); } } };
FX[37313] = { reward: (s, pid) => { drawCards(s, me(s, pid), 1); q(s, { op: 'call', k: '37313:more', a: { pid } }); }, k: { more: (s, a) => { if (foePids(s, a.pid).some(i => me(s, i).hand.length > me(s, a.pid).hand.length)) drawCards(s, me(s, a.pid), 1); } } };
FX[37314] = { questSelfLess: (s, pid) => facDied36(s, 'Alliance') ? 2 : 0, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[37317] = { questSelfLess: (s, pid) => facDied36(s, 'Horde') ? 2 : 0, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[37315] = { reward: (s, pid, r) => { const nm = r && r.card ? r.card.name : 'The Ballad of Liu Lang'; const l = rediscoverCands(s, pid).filter(c => c.name !== nm); if (!l.length) return;
    ask(s, { pid, prompt: tr('Welche verdeckte Quest oder Location deckst du auf?'), src: 'Rediscover', opts: l.map(c => ({ label: c.name, v: c.uid, ai: c.type === 'Quest' ? 2 : 1 })), k: 'E:rediscover36', a: { pid } }); } };
FX[37316] = { reward: (s, pid) => revealTop(s, pid, 4, 'The Endless Swarm', { pred: 'monAlly36', byQuest: true }) };
PRED.monAlly36 = c => isAllyCard(c) && /Monster/.test(c.typeLine || c.faction || '') || (isAllyCard(c) && c.faction === 'Monster');
FX[37318] = { reward: FX[354].reward, k: FX[354].k };
FX[37319] = { reward: (s, pid) => { const p = me(s, pid); p.graveyard.splice(0).filter(c => !c.isToken).forEach(c => p.deck.push(deckId(c))); shuffleInPlace(p); s._hidden = true; drawCards(s, p, 1); } };
FX[37320] = { questSelfLess: (s, pid, ) => pes(s, pid, 'cloud36').length ? 2 : 0, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[37321] = { questCond: (s, pid) => (me(s, pid).hero.damage || 0) >= 15 ? null : tr('Dein Held braucht 15 Schaden'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[37322] = { reward: FX[5257].reward };
FX[5257] && (FX[37322].reward = (s, pid) => { if (!me(s, pid).hand.length) drawCards(s, me(s, pid), 3); });
FX[37323] = { reward: (s, pid) => { const p = me(s, pid); if (!p.deck.length) return; const id = p.deck.shift(); p.hand.push(makeCardInst(id, false, pid)); L(s, tr`${p.hero.name} nimmt die unterste Deckkarte auf die Hand.`, '', pid); } };
FX[37324] = { questSelfLess: (s, pid) => first36(s) !== pid ? 2 : 0, reward: (s, pid) => drawCards(s, me(s, pid), 2) };
FX[37325] = { questExtra: (s, pid, r) => { const p = me(s, pid); let n = 0; allCardsCtrl36(s, pid).filter(c => !p.resources.some(x => x.card === c)).forEach(c => { if (!isExhausted(s, c)) { exhaust(s, c); n++; } });
        const cost = questCostOf(s, p, r.card); let keep = cost; p.resources.forEach(x => { if (!x.exhausted) { n++; if (keep > 0) keep--; else x.exhausted = true; } });   // die Kostenressourcen zahlen die (1), der Rest wird erschöpft
        addPE(s, pid, { k: 'worthy36', v: n }); EK.questPay(s, {}); },
    reward: (s, pid) => { const m = pes(s, pid, 'worthy36').pop(); if (m && m.v >= 3) drawCards(s, me(s, pid), Math.floor(m.v / 3)); } };

// ---- Paket 12: Locations und Fähigkeiten
const locs36 = (s, pid, id) => me(s, pid).resources.filter(r => r.faceUp && r.card.id === id).map(r => r.card);
const facCard36 = (c, f) => !!c && (c.faction === f);
onEvt('cardPlayed', (s, d) => { [[37326, 'Horde', 'dom'], [37327, 'Alliance', 'shieldwall']].forEach(([id, f, k]) => { if (facCard36(d.card, f)) locs36(s, d.pid, id).forEach(c => addCounter(s, c, k, 1)); });
    if (facCard36(d.card, 'Horde')) pes(s, d.pid, 'dom36').forEach(m => { m.used = true; }); });
COST_MODS.push((s, pid, card) => facCard36(card, 'Horde') ? -2 * pes(s, pid, 'dom36').filter(m => !m.used).length : 0);
const cnt36 = (c, k) => (c.counters && c.counters[k]) || 0;
FX[37326] = { powers: [{ key: 'dom', label: tr('3 Zähler: nächste Horde-Karte (2) billiger'), act: true, basic: true, canUse: (s, pid, c) => cnt36(c, 'dom') >= 3 || tr('Braucht drei Dominanz-Zähler'),
    payExtra: (s, it) => { const c = findCharacter(s, it.src) || locate(s, it.src).c; removeCounter(s, c, 'dom', 3); finishPrep(s); }, resolve: (s, it) => addPE(s, it.pl, { k: 'dom36' }) }] };
FX[37327] = { powers: [{ key: 'lion', label: tr('3 Zähler: Alliance-Karte aus dem Friedhof auf die Hand'), act: true, basic: true, canUse: (s, pid, c) => cnt36(c, 'shieldwall') >= 3 || tr('Braucht drei Schildwall-Zähler'),
    slots: (s, pid) => [{ label: tr('Welche Alliance-Karte kommt auf die Hand?'), cands: gyCands(s, pid, c => facCard36(CARDS[c.id], 'Alliance')), harm: false, ai: u => cardValue(s, gyCard(s, u).c) }],
    payExtra: (s, it) => { const c = locate(s, it.src).c; removeCounter(s, c, 'shieldwall', 3); finishPrep(s); }, resolve: (s, it) => { const u = T(it)[0]; if (u && gyCard(s, u)) fromGyToHand(s, u); } }] };
FX[37328] = { powers: [{ key: 'shado', label: tr('Verdeckt umdrehen'), act: true, basic: true, resolve: (s, it) => turnResDown(s, it.src) }],
    k: { go: (s, a) => mustPick(s, a.pid, tr('Wer bekommt 1 Nahkampfschaden?'), 'Shado-Pan Monastery', targetCands(s, a.pid, { hero: true, ally: true }), '37328:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -2 : 2), do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1, 'Melee'); } } };
onEvt('resTurnedDown', (s, d) => { const l = locate(s, d.uid); if (l && l.c && l.c.id === 37328) pushTrig(s, l.pid, 37328, [{ op: 'call', k: '37328:go', a: { pid: l.pid } }]); });
FX[37329] = { powers: [{ key: 'jade', label: tr('Einen Zähler hinzufügen'), act: true, basic: true, cost: 1,
    slots: (s, pid) => [{ label: tr('Auf welcher deiner Karten kommt ein weiterer Zähler dazu?'), cands: counterCards(s).filter(c => (locate(s, c.uid) || {}).pid === pid).map(c => c.uid), harm: false }],
    resolve: (s, it) => { const u = T(it)[0]; const c = u && (findCharacter(s, u) || (locate(s, u) || {}).c); if (!c || !c.counters) return; const ks = Object.keys(c.counters).filter(k => c.counters[k] > 0); if (!ks.length) return;
        if (ks.length === 1) return addCounter(s, c, ks[0], 1); ask(s, { pid: it.pl, prompt: tr('Welcher Zähler kommt dazu?'), src: 'Temple of the Jade Serpent', opts: ks.map(k => ({ label: k, v: k, ai: k === 'pp1' ? 3 : 1 })), k: '37329:add', a: { u } }); } }],
    k: { add: (s, a, v) => { const c = findCharacter(s, a.u) || (locate(s, a.u) || {}).c; if (c && v) addCounter(s, c, v, 1); } } };
const ctrlTypes36 = (s, pid) => { const p = me(s, pid); const cs = [p.hero, ...partyOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.hero.items || []), ...(p.ongoing || []), ...p.resources.filter(r => r.faceUp).map(r => r.card)]; const t = new Set(); cs.forEach(c => c && c.atkType && t.add(c.atkType)); return t; };
FX[37330] = { powers: [{ key: 'isle', label: tr('Ziehen, dann abwerfen'), act: true, canUse: (s, pid) => ['Fire', 'Frost', 'Melee', 'Nature'].some(x => ctrlTypes36(s, pid).has(x)) || tr('Du brauchst eine Feuer-, Frost-, Nahkampf- oder Naturkarte'),
        resolve: (s, it) => { drawCards(s, me(s, it.pl), 1); q(s, { op: 'call', k: 'E:discard', a: { pid: it.pl, n: 1, src: 'The Wandering Isle' } }); } },
    { key: 'shen', label: tr('Shen-zin Su ins Spiel'), act: true, basic: true, cost: 3, canUse: (s, pid) => ['Fire', 'Frost', 'Melee', 'Nature'].every(x => ctrlTypes36(s, pid).has(x)) || tr('Du brauchst Feuer-, Frost-, Nahkampf- und Naturkarte'),
        payExtra: (s, it) => { const l = locate(s, it.src); if (l && l.zone === 'resource') { const p = me(s, l.pid); p.resources.splice(p.resources.indexOf(l.res), 1); (p.removed = p.removed || []).push(l.c); } finishPrep(s); },
        resolve: (s, it) => makeToken(s, 37513, it.pl) }] };
FX[37106] = { slots: (s, pid) => [{ label: tr('Wer bekommt 4 Naturschaden? (optional)'), cands: targetCands(s, pid, { ally: true }), harm: true, min: 0, max: 1 }],
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Nature'); makeToken(s, 37507, it.pl); } };
FX[37107] = { resolve: (s, it) => foePids(s, it.pl).forEach(i => { const h = me(s, i).hero; heroDmg(s, it.pl, h.uid, (h.master || /\bMaster\b/.test(CARDS[h.id].typeLine || '')) ? 6 : 3, 'Shadowfire', { unprev: true }); }) };
FX[37109] = { aura: { cost: (s, src, sp, pid, card) => pid === sp && card.type === 'Ability' && !!card.ongoing ? { min1: 1 } : 0 } };
FX[37110] = { modes: (s, pid) => [{ label: tr('2 Nahkampfschaden an Ally'), v: 'a' }, { label: tr('Waffe zerstören'), v: 'b' }, { label: tr('Beides'), v: 'ab' }],
    slots: (s, pid, c, ctx) => [...(ctx.mode || 'ab').includes('a') ? [{ label: tr('Welcher Ally bekommt 2 Nahkampfschaden?'), cands: targetCands(s, pid, { ally: true }), harm: true }] : [],
        ...(ctx.mode || 'ab').includes('b') ? [{ label: tr('Welche Waffe wird zerstört?'), cands: targetCands(s, pid, { weapon: true }), harm: true }] : []],
    resolve: (s, it) => { let i = 0; if ((it.mode || 'ab').includes('a')) { const t = T(it, i++)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Melee'); } if ((it.mode || 'ab').includes('b')) { const w = T(it, i)[0] && findCharacter(s, T(it, i)[0]); if (w) destroy(s, w); } } };
FX[37112] = { slots: slotAlly(tr('Welcher gegnerische Ally bekommt -2 Health?'), true, { side: 'enemy' }), resolve: (s, it) => { const t = T(it)[0] && findCharacter(s, T(it)[0]); if (t) addTM(t, { k: 'hp', v: -2, turn: s.turn }); addTM(heroOf(s, it.pl), { k: 'assault', v: 2, turn: s.turn }); } };
FX[37080] = { enterTrig: (s, c, pid) => trig(s, { id: 37080, k: 'go', a: { pid } }), k: { go: (s, a) => rediscover(s, a.pid) },
    powers: [actPow('mist', tr('Ziehe eine Karte'), { resolve: (s, it) => drawCards(s, me(s, it.pl), 1) })] };
FX[37103] = { slots: (s, pid) => [{ label: tr('Welche Statue oder welches Totem kommt ins Spiel? (optional)'), cands: gyCands(s, pid, c => (CARDS[c.id].totem || /\b(Statue|Totem)\b/.test((OCR[c.id] || [])[0] || '')) && (cdOf(c).cost || 0) <= me(s, pid).resources.length), harm: false, min: 0, max: 1 }],
    resolve: (s, it) => { const u = T(it)[0]; if (u && gyCard(s, u)) fromGyToPlay(s, u, it.pl); rediscover(s, it.pl); } };

// ---- Paket 14: Fähigkeiten (Talente, Gifte, Anhänge)
const ctrlCards36 = (s, pid) => cardsInPlayOf(s, me(s, pid)).filter(c => c && c.type !== 'Hero' && ctrlOf(s, c) === pid);
const isKindT36 = (c, t) => t === 'ability' ? c.type === 'Ability' : t === 'ally' ? isAllyLike(c) : t === 'equipment' ? isEquip(c) : false;
// Enhanced Pyrotechnics: "Choose up to two" – Modi a/b/c und ihre Paare; danach aus dem Spiel entfernen
FX[37047] = { modes: (s, pid) => [['a', tr('5 Feuerschaden an jeden Helden')], ['b', tr('ATK eines eigenen Feuer-Allys verdoppeln')], ['c', tr('Feuer-Fähigkeit aus dem Friedhof auf die Hand')],
        ['ab', tr('Schaden + ATK verdoppeln')], ['ac', tr('Schaden + Fähigkeit zurück')], ['bc', tr('ATK verdoppeln + Fähigkeit zurück')]].map(([v, label]) => ({ v, label, ai: v === 'bc' ? 3 : v.includes('a') ? 1 : 2 })),
    slots: (s, pid, c, ctx) => { const m = ctx.mode || 'bc'; return [...m.includes('b') ? [{ label: tr('Welcher eigene Feuer-Ally verdoppelt seine ATK?'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: a => a.atkType === 'Fire' }), harm: false, ai: u => atkOf(s, findCharacter(s, u)) }] : [],
        ...m.includes('c') ? [{ label: tr('Welche Feuer-Fähigkeit kommt auf die Hand?'), cands: gyCands(s, pid, x => x.type === 'Ability' && CARDS[x.id].school === 'Fire'), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }] : []]; },
    resolve: (s, it) => { const m = it.mode || 'bc'; let i = 0; it.dest = 'removed';
        if (m.includes('a')) allPl(s).forEach(p => heroDmg(s, it.pl, p.hero.uid, 5, 'Fire'));
        if (m.includes('b')) { const c = T(it, i++)[0] && findCharacter(s, T(it, i - 1)[0]); if (c && onField36(s, c.uid)) addTM(c, { k: 'atk', v: atkOf(s, c), turn: s.turn }); }
        if (m.includes('c')) { const u = T(it, i)[0]; if (u && gyCard(s, u)) fromGyToHand(s, u); } } };
// Greater Judgement: Gegner mit mehr Karten des Typs zerstören selbst bis zum Gleichstand
FX[37060] = { modes: (s, pid) => ['ability', 'ally', 'equipment'].map(t => ({ v: t, label: { ability: tr('Fähigkeiten'), ally: tr('Allies'), equipment: tr('Ausrüstung') }[t],
        ai: foePids(s, pid).reduce((n, i) => n + Math.max(0, ctrlCards36(s, i).filter(c => isKindT36(c, t)).length - ctrlCards36(s, pid).filter(c => isKindT36(c, t)).length), 0) })),
    resolve: (s, it) => { const mine = ctrlCards36(s, it.pl).filter(c => isKindT36(c, it.mode)).length; foePids(s, it.pl).forEach(i => { const n = ctrlCards36(s, i).filter(c => isKindT36(c, it.mode)).length - mine; if (n > 0) q(s, { op: 'call', k: '37060:pick', a: { pid: i, t: it.mode, n } }); }); },
    k: { pick: (s, a) => { if (a.n <= 0) return; const l = ctrlCards36(s, a.pid).filter(c => isKindT36(c, a.t)); if (!l.length) return;
            mustPick(s, a.pid, tr`Greater Judgement: Welche deiner Karten zerstörst du? (noch ${a.n})`, 'Greater Judgement', l.map(c => c.uid), '37060:do', a, u => -cardValue(s, findCharacter(s, u))); },
        do: (s, a, u) => { const c = u && findCharacter(s, u); if (c) destroy(s, c); q(s, { op: 'call', k: '37060:pick', a: { ...a, n: a.n - 1 } }); } } };
// Confession: spielt ein Gegner eine Karte, zeigt er die Hand und wirft eine Karte desselben Typs ab
const cardTypeOf36 = c => isAllyCard(c) ? 'Ally' : c.type;
FX[37065] = { on: { cardPlayed: (s, c, d, pid) => { if (d.card && isFoePid(s, pid, d.pid)) trig(s, { id: 37065, k: 'go', a: { pid, foe: d.pid, t: cardTypeOf36(CARDS[d.card.id] || d.card) } }); } },
    k: { go: (s, a) => { const p = me(s, a.foe); if (!p) return; L(s, tr`Confession: ${p.hero.name} zeigt die Hand: ${p.hand.map(c => c.name).join(', ') || '–'}`, '', a.pid); if (p.hand.length) fxReveal(s, a.foe, p.hand.map(c => c.id), 'Confession');
            const l = p.hand.filter(c => cardTypeOf36(CARDS[c.id] || c) === a.t); if (!l.length) return;
            mustPick(s, a.foe, tr('Confession: Welche Karte wirfst du ab?'), 'Confession', l.map(c => c.uid), '37065:do', a, u => -cardValue(s, p.hand.find(c => c.uid === u))); },
        do: (s, a, u) => { if (u) EK.discardDo(s, { pid: a.foe, src: 'Confession' }, u); } } };
// Crimson Tempest: zusätzlich bis zu fünf Rogue-Fähigkeiten aus dem Friedhof entfernen, je (1) billiger
FX[37074] = { xRange: (s, pid) => ({ min: 0, max: Math.min(5, rogueAbGy24(s, pid).length) }), selfCost: (s, pid, card, x) => -(x || 0),
    addCost: (s, it) => { let n = it.x || 0; for (const c of [...rogueAbGy24(s, it.pl)]) { if (n <= 0) break; gyRemove(s, c.uid); n--; } finishPrep(s); },
    resolve: (s, it) => opposingChars(s, it.pl).forEach(t => heroDmg(s, it.pl, t.uid, 4, 'Melee')) };
HEAL_BLOCK.push((s, t) => allPl(s).some(p => (p.ongoing || []).some(o => o.id === 37074 && active(s, o) && isFoePid(s, ctrlOf(s, o), ctrlOf(s, t)))));
// Immobilizing Poison
FX[37075] = { slots: poisonSlots, resolve: (s, it) => { it.attachTo = T(it)[0]; },
    aura: { noReady: (s, src, sp, c) => !!c && c.uid === src.attachedTo && isAllyLike(c), noQuest: (s, src, sp, pid) => { const h = findCharacter(s, src.attachedTo); return !!h && h.type === 'Hero' && ctrlOf(s, h) === pid; } } };
// Mass Hex: gegnerische Allies sind 1/1, unveränderlich, und Toads
const hexOn36 = (s, c) => isAllyLike(c) && allPl(s).some(p => (p.ongoing || []).some(o => o.id === 37079 && active(s, o) && isFoePid(s, ctrlOf(s, o), ctrlOf(s, c))));
STAT_SET.push((s, c, kind) => (kind === 'atk' || kind === 'hp') && hexOn36(s, c) ? { v: 1, t: 2e9 } : null);
STATE_FIX.push(s => { for (const p of allPl(s)) for (const c of alliesOf(p)) { const on = hexOn36(s, c), has = (c.xTypes || []).includes('Toad');
    if (on && !has) c.xTypes = [...(c.xTypes || []), 'Toad']; else if (!on && has) { c.xTypes = c.xTypes.filter(x => x !== 'Toad'); if (!c.xTypes.length) delete c.xTypes; } } return false; });
const tickDestroy36 = (id, kind) => ({ on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'tick', a: { uid: c.uid, pid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, kind, 1); if (!((c.counters || {})[kind] > 0)) destroy(s, c); } } });
FX[37079] = { enterCounters: { hex: 2 }, ...tickDestroy36(37079, 'hex') };
// Avatar: Held mit Assault 2, Protector, Sentinel, Spellshield; Zugbeginn: bis zu einen gegnerischen Anhang zerstören, Zähler entfernen
FX[37088] = { enterCounters: { colossus: 2 },
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 2 : 0, kw: (s, src, sp, c, k) => c.uid === heroOf(s, sp).uid && ['protector', 'sentinel', 'spellshield'].includes(k) },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37088, k: 'go', a: { uid: c.uid, pid } }); } },
    k: { go: (s, a) => { const l = foePids(s, a.pid).flatMap(i => cardsInPlayOf(s, me(s, i))).filter(c => c && c.type === 'Ability' && c.attachedTo && isFoePid(s, a.pid, ctrlOf(s, c)));
            if (l.length) mayPick(s, a.pid, tr('Avatar: Welchen gegnerischen Anhang zerstörst du?'), 'Avatar', l.map(c => c.uid), '37088:kill', a, u => cardValue(s, findCharacter(s, u)) + 1);
            q(s, { op: 'call', k: '37088:tick', a }); },
        kill: (s, a, u) => { const c = u && findCharacter(s, u); if (c) destroy(s, c); },
        tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, 'colossus', 1); if (!((c.counters || {}).colossus > 0)) destroy(s, c); } } };
// Shield Counter: Schild erschöpfen statt zahlen; nächster Schaden von gegnerischem Held/Ally an deinen Helden wird verhindert und zurückgegeben
FX[37102] = { alt: FX[11112].alt, resolve: (s, it) => addTM(heroOf(s, it.pl), { k: 'shc36', turn: s.turn, v: it.pl }) };
DMG_PREVENT_N.push((s, t, tpid, src, o, amt) => { if (t.type !== 'Hero' || !src || !(isAllyLike(src) || src.type === 'Hero') || !isFoePid(s, tpid, ctrlOf(s, src))) return 0;
    const m = tms(s, t, 'shc36').find(x => x.turn === s.turn); if (!m || !(amt > 0)) return 0; t.tm = t.tm.filter(x => x !== m);
    pushTrig(s, tpid, 37102, [{ op: 'call', k: '37102:back', a: { pid: tpid, u: src.uid, n: amt } }]); return amt; });
FX[37102].k = { back: (s, a) => { if (findCharacter(s, a.u) && onField36(s, a.u)) heroDmg(s, a.pid, a.u, a.n, 'Melee'); } };
// Hammer-Fist Frenzy
FX[37108] = { slots: (s, pid) => [{ label: tr('Wer wird erschöpft und macht sich nicht bereit? (bis zu vier)'), cands: targetCands(s, pid, { char: true }), min: 0, max: 4, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (!c) return; exhaust(s, c); addTM(c, { k: 'noReady', once: true }); }),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37108, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => opposingChars(s, a.pid).filter(c => isExhausted(s, c)).forEach(c => heroDmg(s, a.pid, c.uid, 1, 'Melee')) } };
// Style and Arms: bis zu eine Ausrüstung und bis zu eine Ongoing-Fähigkeit aus dem Deck; 2 Schaden je Karte; entfernen
FX[37111] = { resolve: (s, it) => { it.dest = 'removed'; q(s, { op: 'call', k: '37111:step', a: { pid: it.pl, step: 0, n: 0 } }); }, noSim: true,
    k: { step: (s, a) => { const p = me(s, a.pid); if (a.step > 1) { shuffleInPlace(p); if (a.n) putDamage(s, p.hero, 2 * a.n); return; }
            const pred = a.step === 0 ? (c => isEquip(c)) : (c => c.type === 'Ability' && !!c.ongoing); const seen = new Set(); s._hidden = true;
            const opts = p.deck.filter(id => pred(CARDS[id]) && !seen.has(id) && seen.add(id)).map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) - 2 }));
            opts.push({ label: tr('Keine'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: a.step === 0 ? tr('Style and Arms: Welche Ausrüstung kommt auf die Hand? (2 Schaden an deinem Helden)') : tr('Style and Arms: Welche Ongoing-Fähigkeit kommt auf die Hand? (2 Schaden an deinem Helden)'), src: 'Style and Arms', opts, k: '37111:take', a, auto: false }); },
        take: (s, a, v) => { const p = me(s, a.pid); let n = a.n; if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0) { p.deck.splice(i, 1); p.hand.push(makeCardInst(v, false, a.pid)); fxReveal(s, a.pid, [v], 'Style and Arms'); L(s, tr`🔎 ${p.hero.name} nimmt ${CARDS[v].name} auf die Hand.`, '', a.pid); n++; } }
            FX[37111].k.step(s, { pid: a.pid, step: a.step + 1, n }); } } };
// Call of Y'Shaarj: +7/+7 an eigenem Monster-Ally; wird er zerstört, wirft Ziel-Gegner sieben Karten ab
FX[37113] = { slots: slotAllyF23(tr('Welcher eigene Monster-Ally bekommt +7/+7?'), false, c => isMonster22(c), 'friendly'), resolve: attachTo16, entered: (s, c) => { if (c.attachedTo) (s.ysh36 = s.ysh36 || {})[c.attachedTo] = ctrlOf(s, c); },   // Anhang verlässt das Spiel vor dem died-Ereignis seines Allys
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo ? 7 : 0, hp: (s, src, sp, c) => c.uid === src.attachedTo ? 7 : 0 },
    k: { go: (s, a) => mustPick(s, a.pid, tr("Call of Y'Shaarj: Welcher Gegner wirft sieben Karten ab?"), "Call of Y'Shaarj", foePids(s, a.pid).map(i => me(s, i).hero.uid), '37113:do', a, u => me(s, locate(s, u).pid).hand.length),
        do: (s, a, u) => { const l = u && locate(s, u); if (l) q(s, { op: 'call', k: 'E:discard', a: { pid: l.pid, n: 7, src: "Call of Y'Shaarj" } }); } } };
STATE_FIX.push(s => { const m = {}; for (const p of allPl(s)) for (const o of (p.ongoing || [])) if (o.id === 37113 && o.attachedTo) m[o.attachedTo] = ctrlOf(s, o); s.ysh36 = m; return false; });
onEvt('died', (s, d) => { if (!d.snap) return; const o = allPl(s).flatMap(p => p.ongoing || []).find(x => x.id === 37113 && x.attachedTo === d.snap.uid); const pid = o ? ctrlOf(s, o) : s.ysh36 && s.ysh36[d.snap.uid]; if (pid) pushTrig(s, pid, 37113, [{ op: 'call', k: '37113:go', a: { pid } }]); });
// Pet Battle
FX[37114] = { resolve: (s, it) => { allPl(s).forEach(p => alliesOf(p).filter(c => hasType(c, 'Pet')).forEach(c => addTM(c, { k: 'atk', v: 2, turn: s.turn })));
        q(s, { op: 'call', k: '37114:pick', a: { pid: it.pl, order: [it.pl, ...foePids(s, it.pl)], chosen: {} } }); },
    k: { pick: (s, a) => { const who = a.order.find(x => a.chosen[x] === undefined); if (!who) return FX[7245].k.done(s, a); const l = alliesOf(me(s, who));
            if (!l.length) return q(s, { op: 'call', k: '37114:set', a: { ...a, who }, v: null });
            ask(s, { pid: who, prompt: tr('Pet Battle: Welchen deiner Allies wählst du?'), src: 'Pet Battle', opts: l.map(c => ({ label: `${c.name} (${atkOf(s, c)} ATK)`, v: c.uid, ai: who === a.pid ? atkOf(s, c) : -atkOf(s, c) })), k: '37114:set', a: { ...a, who } }); },
        set: (s, a, v) => q(s, { op: 'call', k: '37114:pick', a: { ...a, chosen: { ...a.chosen, [a.who]: v || null } } }) } };
// Quaking Palm
FX[37115] = { slots: slotChar(tr('Wer kann nicht angreifen und nicht beschützen?'), true), resolve: (s, it) => { it.attachTo = T(it)[0]; }, enterCounters: { quake: 3 },
    aura: { kw: (s, src, sp, c, k) => (k === 'cantAttack' || k === 'cantProtect') && src.attachedTo === c.uid },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37115, k: 'tick', a: { uid: c.uid, pid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; if (c.attachedTo) heroDmg(s, a.pid, c.attachedTo, 1, 'Melee'); removeCounter(s, c, 'quake', 1); if (!((c.counters || {}).quake > 0)) destroy(s, c); } } };

// ---- Paket 15: letzte Allies, Ausrüstung, Trap Mastery, Coat and Slash
const ctrlIdOn36 = (s, pid, id) => alliesOf(me(s, pid)).some(c => c.id === id && active(s, c)) || (me(s, pid).ongoing || []).some(c => c.id === id && active(s, c));
// Shakuum: auch "when it is revealed from your deck" (engine.js deckRevealed → FX.revealed)
FX[37085] = { ...FX[37085], revealed: (s, pid) => pushTrig(s, pid, 37085, [{ op: 'call', k: '37085:go', a: { pid } }]) };
// Trap Mastery: Traps aus dem eigenen Friedhof spielen; so gespielte kommen statt in den Friedhof aus dem Spiel
const isTrap36 = c => !!c && c.type === 'Ability' && /^Trap\b/.test(c.text || '');
GY_PLAY_OK.push((s, pid, card, owner) => owner === pid && isTrap36(CARDS[card.id] || card) && ctrlIdOn36(s, pid, 37044));
FX[37044] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.fromGy && isTrap36(CARDS[d.card.id] || d.card)) d.card.trap36 = s.turn; } } };
GY_REPLACE_UID.push((s, c) => c.trap36 === s.turn);
// Coat and Slash
FX[37072] = { resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'assault', v: 2, turn: s.turn }); addPE(s, it.pl, { k: 'coat36' }); } };
onEvt('dmg', (s, d) => { if (!d.combat || !(d.amt > 0)) return; const src = findCharacter(s, d.src), t = findCharacter(s, d.tgt); if (!src || !t || src.type !== 'Hero' || t.type !== 'Hero') return;
    const pid = ctrlOf(s, src); if (!isFoePid(s, pid, d.tpid)) return; s.coatHit36 = s.coatHit36 && s.coatHit36.turn === s.turn ? s.coatHit36 : { turn: s.turn }; if (s.coatHit36[pid]) return; s.coatHit36[pid] = true;
    pes(s, pid, 'coat36').forEach(() => pushTrig(s, pid, 37072, [{ op: 'call', k: '37072:go', a: { pid, h: t.uid } }])); });
const isPoison36 = c => !!c && c.type === 'Ability' && /\bPoison\b/.test(((OCR[c.id] || [])[0] || '') + ' ' + (c.subtypes || []).join(' '));
FX[37072].k = { go: (s, a) => { const p = me(s, a.pid), n = p.resources.length; const ids = [...new Set(p.deck.filter(id => isPoison36(CARDS[id]) && (CARDS[id].cost || 0) <= n && attachCanTarget22(s, a.pid, id, a.h)))];
        const opts = ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) + 1 })); opts.push({ label: tr('Nicht suchen'), v: 0, ai: 0 });
        s._hidden = true; ask(s, { pid: a.pid, prompt: tr('Coat and Slash: Welches Gift spielst du ohne Kosten auf diesen Helden?'), src: 'Coat and Slash', opts, k: '37072:do', a, auto: false }); },
    do: (s, a, v) => { const p = me(s, a.pid); if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0 && findCharacter(s, a.h)) { p.deck.splice(i, 1); p.deck = shuffleDeck(p.deck); const card = makeCardInst(v, false, a.pid); L(s, tr`🔎 ${p.hero.name} spielt ${card.name} aus dem Deck.`, '', a.pid); fxReveal(s, a.pid, [v], 'Coat and Slash');
            playImmediately(s, a.pid, card, { free: true, fromDeck: true }); s.chainPrep.targets = [[a.h]]; return; } } p.deck = shuffleDeck(p.deck); } };
// Brann: oberste Deckkarte ist aufgedeckt; Quests/Locations von dort offen als Ressource (engine.js RES_TOP_FACEUP)
FX[37123] = {};
RES_TOP_FACEUP.push((s, pid) => ctrlIdOn36(s, pid, 37123));
// Kyrgon: beim Eintreten anderen Ally wählen; solange der im Spiel ist, ist Kyrgon unzerstörbar
FX[37137] = { asEnters: (s, it) => { const l = allPl(s).flatMap(p => alliesOf(p)).filter(c => c.uid !== it.card.uid); if (!l.length) { q(s, { op: 'call', k: 'E:asEntered', a: { it } }); return; }
        ask(s, { pid: it.pl, prompt: tr('Kyrgon: Welcher andere Ally hält ihn am Leben, solange er im Spiel ist?'), src: 'Kyrgon the Rimeblade', opts: l.map(c => ({ label: targetLabel(s, c.uid, it.pl), v: c.uid, ai: (ctrlOf(s, c) === it.pl ? 2 : 0) + hpOf(s, c) - (c.damage || 0) })), k: '37137:set', a: { it } }); },
    k: { set: (s, a, v) => q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: { kyr36: v || null } } }) } };
INDESTR.push((s, c) => c.id === 37137 && !!c.kyr36 && onField36(s, c.kyr36) && active(s, c));
// Crimson Cloud Serpent
QUEST_COST_MODS.push((s, p) => { if (s.activePlayer !== p.id || pes(s, p.id, 'questDone').length) return 0; return alliesOf(p).filter(c => c.id === 37209 && active(s, c)).length; });
FX[37209] = journey(37209, (s, a) => { me(s, a.pid).heroPay36 = s.turn; });
onEvt('endOfTurn', (s) => allPl(s).forEach(p => { if (p.heroPay36) delete p.heroPay36; }));
// Fetid Bloodworm: [Death Knight] Hero: Absorb, Protector; [Rogue] Hero: Kampfschaden an gegnerischem Helden → ein eigenes Gift (Ziel)
// auslösen: alle seine ausgelösten Kräfte, als wäre ihr Ereignis eingetreten (CR 703.5, cardfx26.js triggerCard26 – wie Venomous Wounds)
const ownPoisons36 = (s, pid) => allPl(s).flatMap(p => p.ongoing || []).filter(o => isPoison(o) && ctrlOf(s, o) === pid && active(s, o)).map(o => o.uid);
FX[37213] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && (k === 'absorb' || k === 'protector') && hasHeroClass(heroOf(s, sp), 'Death Knight') },
    on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero' && isFoePid(s, pid, d.tpid) && hasHeroClass(heroOf(s, pid), 'Rogue')) trig(s, { id: 37213, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Fetid Bloodworm: Eigenes Gift auslösen'), 'Fetid Bloodworm', ownPoisons36(s, a.pid), '37213:go', a),
        go: (s, a, v) => { const o = v && allPl(s).flatMap(p => p.ongoing || []).find(x => x.uid === v); if (o && active(s, o)) triggerCard26(s, o, a.pid); } } };
// Dojani Taskmaster
FX[37229] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37229, k: 'ask', a: { pid, uid: c.uid, order: turnOrderFrom(s, pid), i: 0 } }); } },
    k: { ask: (s, a) => { const who = a.order[a.i]; if (who === undefined) return; const me1 = findCharacter(s, a.uid); if (!me1 || !onField36(s, a.uid)) return;
            const l = partyOf(me(s, who)).filter(c => !isExhausted(s, c) && c.uid !== a.uid && ctrlOf(s, c) === who); const next = { ...a, i: a.i + 1 };
            if (l.length < 3 || isExhausted(s, me1)) return FX[37229].k.ask(s, next);
            yesNo(s, who, tr('Dojani Taskmaster: Drei deiner Helden/Allies erschöpfen, um ihn zu erschöpfen?'), 'Dojani Taskmaster', '37229:yes', { ...next, who }, isFoePid(s, a.pid, who)); },
        yes: (s, a, v) => { if (!v) return FX[37229].k.ask(s, a); q(s, { op: 'call', k: '37229:pick', a: { ...a, n: 3 } }); },
        pick: (s, a) => { if (a.n <= 0) { const c = findCharacter(s, a.uid); if (c) exhaust(s, c); return; } const l = partyOf(me(s, a.who)).filter(c => !isExhausted(s, c) && c.uid !== a.uid && ctrlOf(s, c) === a.who);
            if (!l.length) return; mustPick(s, a.who, tr`Dojani Taskmaster: Wer wird erschöpft? (noch ${a.n})`, 'Dojani Taskmaster', l.map(c => c.uid), '37229:ex', a, u => -atkOf(s, findCharacter(s, u))); },
        ex: (s, a, u) => { const c = u && findCharacter(s, u); if (c) exhaust(s, c); FX[37229].k.pick(s, { ...a, n: a.n - 1 }); } } };
// Prophet Khar'zul
FX[37232] = { powers: [{ key: 'khar', label: tr('Ziel-Ally -X Health'), act: true, basic: true, cost: 'X', xRange: (s, pid) => ({ min: 0, max: getReadyRes(me(s, pid)) }),
    slots: slotAlly(tr('Welcher Ally bekommt -X Health?'), true), resolve: (s, it) => { const t = T(it)[0] && findCharacter(s, T(it)[0]); if (!t) return; addTM(t, { k: 'hp', v: -(it.x || 0), turn: s.turn }); addTM(t, { k: 'khar36', v: it.pl, turn: s.turn }); } }],
    k: { go: (s, a) => revealTop(s, a.pid, 3, "Prophet Khar'zul") } };
onEvt('died', (s, d) => { (d.snap && d.snap.tm || []).filter(m => m.k === 'khar36' && m.turn === s.turn).forEach(m => pushTrig(s, m.v, 37232, [{ op: 'call', k: '37232:go', a: { pid: m.v } }])); });
// Sha of Despair: am Zugende eine Karte benennen; Karten im Spiel mit dem Namen verlieren Kräfte, bis Sha das Spiel verlässt
FX[37235] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 37235, k: 'name', a: { pid, uid: c.uid } }); } },
    k: { name: (s, a) => { const names = [...new Set(allPl(s).flatMap(p => cardsInPlayOf(s, p)).filter(c => c && c.type !== 'Hero').map(c => c.name))];
            ask(s, { pid: a.pid, prompt: tr('Sha of Despair: Welche Karte benennst du? (verliert ihre Kräfte)'), src: 'Sha of Despair', opts: names.map(n => ({ label: n, v: n, ai: allPl(s).flatMap(p => cardsInPlayOf(s, p)).filter(c => c && c.name === n).reduce((x, c) => x + (isFoePid(s, a.pid, ctrlOf(s, c)) ? cardValue(s, c) : -cardValue(s, c)), 0) })), k: '37235:set', a }); },
        set: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v && onField36(s, a.uid)) { c.desp36 = [...(c.desp36 || []), v]; L(s, tr`Sha of Despair benennt ${v}.`, '', a.pid); } } } };
let DESP36 = false;
NO_POWERS.push((s, c) => { if (DESP36 || !c || !c.name) return false; DESP36 = true; try { for (const p of allPl(s)) for (const r of p.allies) if (r.id === 37235 && r.desp36 && r.desp36.includes(c.name) && activeNow(s, r)) return true; } finally { DESP36 = false; } return false; });
// Sha of Doubt
SKIP_DRAW_STEP.push((s, pid) => allPl(s).some(p => isFoePid(s, p.id, pid) && alliesOf(p).some(c => c.id === 37236 && active(s, c))));
FX[37236] = { on: { startOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 37236, k: 'ask', a: { pid: d.pid } }); } },
    k: { ask: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; ask(s, { pid: a.pid, prompt: tr('Sha of Doubt: Welchen Kartentyp sagst du an?'), src: 'Sha of Doubt', opts: typeModes22(['ability', 'ally', 'equipment', 'quest'])(s, a.pid).map(o => ({ ...o, ai: p.deck.filter(id => isKind22(CARDS[id], o.v)).length })), k: '37236:rev', a }); },
        rev: (s, a, t) => revealTop22(s, a.pid, 'Sha of Doubt', '37236:chk', { pid: a.pid, mode: t }),
        chk: (s, a) => { const id = a.ids && a.ids[0]; if (id && isKind22(CARDS[id], a.mode)) yesNo(s, a.pid, tr`Sha of Doubt: ${CARDS[id].name} auf die Hand nehmen?`, 'Sha of Doubt', '37236:take', { pid: a.pid, id }, true); },
        take: (s, a, v) => { const p = me(s, a.pid); if (v && p.deck[p.deck.length - 1] === a.id) { p.deck.pop(); p.hand.push(makeCardInst(a.id, false, a.pid)); L(s, tr`${CARDS[a.id].name} kommt auf die Hand.`, '', a.pid); } } } };
// Sha of Fear
ATTACK_FILTER.push((s, att, list) => (att.damage || 0) > 0 ? list.filter(d => !(d.id === 37237 && active(s, d))) : list);
FX[37237] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) foePids(s, pid).forEach(i => trig(s, { id: 37237, k: 'go', a: { pid: i } })); } },
    k: { go: (s, a) => { const l = alliesOf(me(s, a.pid)).filter(c => ctrlOf(s, c) === a.pid); if (l.length) mustPick(s, a.pid, tr('Sha of Fear: Welcher deiner Allies kommt auf die Hand seines Besitzers?'), 'Sha of Fear', l.map(c => c.uid), '37237:do', a, u => -cardValue(s, findCharacter(s, u)) + (isDefUid(s, u) ? 3 : 0)); },
        do: (s, a, u) => { const c = u && findCharacter(s, u); if (c) bounce(s, c); } } };
// Skumblade Saur-Priest: je Monster-Held/-Ally ein Ziel; alle Zähler entfernen
const monsterN36 = (s, pid) => partyOf(me(s, pid)).filter(c => ctrlOf(s, c) === pid && isMonster22(c)).length;
FX[37239] = { enter: etbTrig36(37239), k: { go: (s, a) => { const n = monsterN36(s, a.pid); const l = counterCards(s).map(c => c.uid); if (!n || !l.length) return;
        pickMany(s, a.pid, tr`Skumblade Saur-Priest: Von welchen Karten werden alle Zähler entfernt? (bis zu ${n})`, 'Skumblade Saur-Priest', l, '37239:do', a, u => (locate(s, u) || {}).pid === a.pid ? -1 : 1, n); },
    do: (s, a, list) => (list || []).forEach(u => { const c = findCharacter(s, u) || (locate(s, u) || {}).c; if (c && c.counters) { Object.keys(c.counters).forEach(k => removeCounter(s, c, k, c.counters[k])); } }) } };
// Thrall of Vanity
FX[37244] = { on: { defends: (s, c, d, pid) => { if (d.def === c.uid) trig(s, { id: 37244, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const tops = allPl(s).filter(p => p.deck.length).map(p => ({ pid: p.id, id: p.deck[p.deck.length - 1] })); if (!tops.length) return;
        L(s, tr`Thrall of Vanity: aufgedeckt ${tops.map(t => CARDS[t.id].name).join(', ')}`, '', a.pid); tops.forEach(t => fxReveal(s, t.pid, t.id, 'Thrall of Vanity', 'reveal', { to: 'deck' }));
        const mine = tops.find(t => t.pid === a.pid); if (!mine) return; const mc = cdOf(mine).cost || 0;
        if (tops.every(t => t.pid === a.pid || (cdOf(t).cost || 0) < mc) && s.battle && isDefUid(s, a.uid)) removeFromCombat(s, a.uid); } } };
// Zandalari Demoniac: beim Eintreten die Kräfte eines Dämonen-Allys übernehmen (wie Skullchewer: cookie19)
FX[37256] = { asEnters: (s, it) => { const l = allPl(s).flatMap(p => alliesOf(p)).filter(c => c.uid !== it.card.uid && hasType(c, 'Demon'));
        if (!l.length) { q(s, { op: 'call', k: 'E:asEntered', a: { it } }); return; }
        ask(s, { pid: it.pl, prompt: tr('Zandalari Demoniac: Wessen Kräfte übernimmt er?'), src: 'Zandalari Demoniac', opts: [...l.map(c => ({ label: targetLabel(s, c.uid, it.pl), v: c.id, ai: cardValue(s, c) })), { label: tr('Keinen'), v: 0, ai: 0 }], k: '37256:set', a: { it }, auto: false }); },
    k: { set: (s, a, v) => q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: v ? { cookie19: [v] } : {} } }) } };
// Lorewalker Cho: Allies bezahlen Quests (engine.js extraPayersBase, PAY_FOR 'Quest')
FX[37263] = {};
// Pet Collector Kashum
FX[37265] = { aura: { tagLimit: (s, src, sp, pid, t) => pid === sp && t === 'Pet' ? 999 : 0 }, enter: etbTrig36(37265),
    k: { go: (s, a) => q(s, { op: 'call', k: 'E:search22', a: { pid: a.pid, src: 'Pet Collector Kashum', pred: 'pet36' } }) } };
SEARCH22.pet36 = c => isAllyCard(c) && !!c.isPet;
// Bracers of Dark Thoughts
FX[37267] = { asEnters: (s, it) => { const l = foePids(s, it.pl).flatMap(i => me(s, i).ongoing || []).filter(o => ctrlOf(s, o) !== it.pl);
        if (!l.length) { q(s, { op: 'call', k: 'E:asEntered', a: { it } }); return; }
        ask(s, { pid: it.pl, prompt: tr('Bracers of Dark Thoughts: Welche gegnerische Ongoing-Fähigkeit verliert ihre Kräfte (die Bracers bekommen sie)?'), src: 'Bracers of Dark Thoughts', opts: [...l.map(o => ({ label: o.name, v: o.uid, card: o.id, ai: cardValue(s, o) })), { label: tr('Keine'), v: 0, ai: 0 }], k: '37267:set', a: { it }, auto: false }); },
    k: { set: (s, a, v) => { const o = v && findCharacter(s, v); q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: o ? { cookie19: [o.id], dark36: o.uid } : {} } }); } } };
NO_POWERS.push((s, c) => !!c && c.type === 'Ability' && allPl(s).some(p => p.hero.armors.some(b => b.id === 37267 && b.dark36 === c.uid)));
// Shado-Pan Shuriken
FX[37293] = { asEnters: (s, it) => { const l = counterCards(s).filter(c => c.uid !== it.card.uid && (locate(s, c.uid) || {}).pid === it.pl);
        const opts = l.flatMap(c => Object.keys(c.counters).filter(k => c.counters[k] > 0).map(k => ({ label: `${c.name}: ${k} ×${c.counters[k]}`, v: c.uid + '|' + k, ai: k === 'pp1' ? -1 : c.counters[k] })));
        if (!opts.length) { q(s, { op: 'call', k: 'E:asEntered', a: { it } }); return; }
        ask(s, { pid: it.pl, prompt: tr('Shado-Pan Shuriken: Welche Zähler entfernst du (je einer = +1 ATK)?'), src: 'Shado-Pan Shuriken', opts: [...opts, { label: tr('Keine'), v: 0, ai: 0 }], k: '37293:set', a: { it }, auto: false }); },
    k: { set: (s, a, v) => { let n = 0; if (v) { const [u, k] = v.split('|'); const c = findCharacter(s, u) || (locate(s, u) || {}).c; if (c && c.counters) { n = c.counters[k] || 0; removeCounter(s, c, k, n); } }
        q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: n ? { counters: { ...(a.it.card.counters || {}), atk1: n } } : {} } }); } } };

// ---- Paket 16: Teilumsetzungen (Rest steht in CARD_ISSUES)
// Jina-Kang: Kraft umgesetzt; das Aufteilen von Heilungen (Ersatzeffekt) fehlt
FX[37273] = { powers: [{ key: 'jina', label: tr('Held erschöpfen: Ally heilen'), canUse: (s, pid) => s.activePlayer !== pid ? tr('Nur in deinem Zug') : isExhausted(s, heroOf(s, pid)) ? tr('Dein Held ist erschöpft') : true,   // "On your turn"; false hätte canUsePower als erlaubt gewertet
    slots: (s, pid) => [{ label: tr('Welcher eigene Ally wird vollständig geheilt?'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: c => (c.damage || 0) > 0 }), harm: false, ai: u => findCharacter(s, u).damage || 0 }],
    payExtra: (s, it) => { exhaust(s, heroOf(s, it.pl)); finishPrep(s); },
    resolve: (s, it) => { const t = T(it)[0] && findCharacter(s, T(it)[0]); if (!t) return; const x = t.damage || 0; if (x > 0) heroHeal(s, it.pl, t.uid, x); q(s, { op: 'call', k: '37273:rd', a: { pid: it.pl, u: t.uid } }); } }],
    k: { rd: (s, a) => { const t = findCharacter(s, a.u); if (t && onField36(s, a.u) && !(t.damage > 0) && !(heroOf(s, a.pid).damage > 0) && isExhausted(s, t)) yesNo(s, a.pid, tr`Jina-Kang: ${t.name} bereit machen?`, 'Jina-Kang', '37273:go', a, true); },
        go: (s, a, v) => { const t = v && findCharacter(s, a.u); if (t) readyCard(s, t); } } };
// Awaken Nature: Spellshield für eigene Anhänge umgesetzt; "auch Treant-Allies" fehlt
FX[37033] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && c.type === 'Ability' && !!c.attachedTo && ctrlOf(s, c) === sp } };
FX[37153] = {};   // Trickster Momo: Stealth über die Kartendaten
FX[37225] = {};   // Kil'ruk the Windreaver
Object.assign(CARD_ISSUES, {
    37033: 'Teilweise: Anhänge haben Spellshield; „Unattached abilities you control are also Treant allies“ fehlt (Fähigkeiten als Allies kann die Engine nicht).',
    37153: 'Teilweise: Stealth wirkt; „Combat damage dealt by this ally counts as combat damage dealt by your hero“ fehlt.',
    37225: "Kil'ruk spielt als normaler Ally: Ersatz beim Zerstören (wird Item mit Amber-Zählern) fehlt.",
    37273: 'Teilweise: die Kraft (Held erschöpfen, Ally heilen und bereit machen) wirkt; Heilung aufteilen (Ersatzeffekt) fehlt.',
});

Object.assign(CARD_ISSUES, {
});
