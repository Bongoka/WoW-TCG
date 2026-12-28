// ============================================================================
// VERHALTEN – Aftermath Justice (Set aftermath justice, Karten-IDs 29001–29012)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_aftermath_justice.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    29501: { id: 29501, name: "Swarm", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Swarm", allyTypes: ["Swarm"], text: "Ferocity, Stealth", ferocity: true, stealth: true, isToken: true },   // Haunt of Flies
});

// ---------------------------------------------------------------- automatisch umgesetzt

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    29001: 'Noch nicht umgesetzt (setgen).',   // Melodious Slippers
    29002: 'Noch nicht umgesetzt (setgen).',   // Moccasins of Verdurous Glooms
    29003: 'Noch nicht umgesetzt (setgen).',   // Rock Furrow Boots
    29005: 'Noch nicht umgesetzt (setgen).',   // Floating Web
    29006: 'Noch nicht umgesetzt (setgen).',   // Haunt of Flies
    29007: 'Noch nicht umgesetzt (setgen).',   // Heavenly Breeze
    29008: 'Noch nicht umgesetzt (setgen).',   // Viewless Wings
    29009: 'Noch nicht umgesetzt (setgen).',   // Crystalline Brimstone Ring
    29010: 'Noch nicht umgesetzt (setgen).',   // Deflecting Brimstone Band
    29011: 'Noch nicht umgesetzt (setgen).',   // Soothing Brimstone Circle
    29012: 'Noch nicht umgesetzt (setgen).',   // Splintered Brimstone Seal
});

// ============================================================================ zweites Set dieser Datei

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    29601: { id: 29601, name: "Wisp", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Wisp", allyTypes: ["Wisp"], text: "", isToken: true },   // Wisp Amulet
    29602: { id: 29602, name: "Qiraji", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Qiraji", allyTypes: ["Qiraji"], text: "", monster: true, isToken: true },   // Ultramarine Qiraji Battle Tank
});

// ---------------------------------------------------------------- automatisch umgesetzt

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    29103: 'Noch nicht umgesetzt (setgen).',   // The Innkeeper's Daughter
    29105: 'Noch nicht umgesetzt (setgen).',   // Wisp Amulet
    29106: 'Noch nicht umgesetzt (setgen).',   // Nifflevar Bearded Axe
    29107: 'Noch nicht umgesetzt (setgen).',   // Ultramarine Qiraji Battle Tank
    29109: 'Noch nicht umgesetzt (setgen).',   // Ring of the Boy Emperor
});

// ============================================================================ Handarbeit Aftermath Justice / Aftermath Crafted
const self30 = (s, it, src) => src || findCharacter(s, it.src);
const onStart30 = id => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });
// Melodious Slippers: am Ende jedes Zuges, wenn du in diesem Zug zwei oder mehr Fähigkeiten gespielt hast, eine Karte ziehen
FX[29001] = { on: { endOfTurn: (s, c, d, pid) => { if (pes(s, pid, 'playedCard').filter(m => m.type === 'Ability').length >= 2) trig(s, { id: 29001, k: 'go', a: { pid } }); } }, k: { go: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Moccasins of Verdurous Glooms: erschöpft ein eigener Ally, darfst du (1) zahlen → Held Assault 1 in diesem Zug
FX[29002] = { on: { exhausted: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && isAllyLike(a) && ctrlOf(s, a) === pid) trig(s, { id: 29002, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr('Moccasins of Verdurous Glooms: (1) zahlen – Held Assault 1?'), 'Moccasins of Verdurous Glooms', '29002:do', a, true); },
        do: (s, a, v) => { if (!v || !payRes(me(s, a.pid), 1)) return; addTM(heroOf(s, a.pid), { k: 'assault', v: 1, turn: s.turn }); } } };
// Rock Furrow Boots: verhindert eine eigene Rüstung Schaden, darfst du einen +1-ATK-Zähler auf eine Ziel-Waffe legen
FX[29003] = { on: { armorPrevented: (s, c, d, pid) => { const ar = findCharacter(s, d.uid); if (ar && ctrlOf(s, ar) === pid) trig(s, { id: 29003, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Rock Furrow Boots: +1-ATK-Zähler auf Ziel-Waffe?'), 'Rock Furrow Boots', targetCands(s, a.pid, { weapon: true }), '29003:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -2),
        do: (s, a, v) => { const w = v && findCharacter(s, v); if (w) addCounter(s, w, 'atk1', 1); } } };
// Treads of Fleeting Joy: würde dein Held beim Angriff 5 oder mehr Kampfschaden verursachen, +5
DMG_FINAL.push((s, o, t, src, amt) => { if (amt < 5 || !o.combat || !src || src.type !== 'Hero' || !s.battle || s.battle.att !== src.uid) return amt;
    return amt + 5 * src.armors.filter(a => a.id === 29004 && active(s, a)).length; });
FX[29004] = {};
// Floating Web: kommt sie ins Spiel oder verlässt es, +1-[DEF]-Zähler auf diese und jede andere eigene Rüstung
const web30 = (s, pid) => heroOf(s, pid).armors.filter(a => a.type === 'Armor' && ctrlOf(s, a) === pid).forEach(a => addCounter(s, a, 'def', 1));
FX[29005] = { enter: (s, c, pid) => trig(s, { id: 29005, k: 'go', a: { pid } }), leave: (s, snap) => { const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, 29005, [{ op: 'call', k: '29005:go', a: { pid } }]); },
    k: { go: (s, a) => web30(s, a.pid) } };
// Haunt of Flies: verhindert sie im gegnerischen Zug Schaden, fly counter; drei Zähler entfernen >>> 2/1-Swarm mit Ferocity und Stealth
FX[29006] = { on: { armorPrevented: (s, c, d, pid) => { if (d.uid === c.uid && isFoePid(s, pid, s.activePlayer)) trig(s, { id: 29006, k: 'fly', a: { uid: c.uid } }); } },
    k: { fly: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'fly', 1); } },
    powers: [{ key: 'swarm', label: tr('Drei fly counters: Swarm ins Spiel bringen'), canUse: (s, pid, src) => ((src.counters || {}).fly || 0) >= 3 || tr('Weniger als drei fly counters'),
        selfCost: (s, it, src) => removeCounter(s, src, 'fly', 3), resolve: (s, it) => makeToken(s, 29501, it.pl) }] };
// Heavenly Breeze: zu deinem Zugbeginn breeze counter; (2), [Activate], beliebig viele Zähler entfernen >>> Held heilt 1 je Zähler
FX[29007] = { on: onStart30(29007), k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'breeze', 1); },
        n: (s, a, v) => { const it = s.chainPrep, c = findCharacter(s, a.uid); if (!c) return abortPrep(s, tr('Keine Karte')); it.extra.n30 = removeCounter(s, c, 'breeze', v || 0); finishPrep(s); } },
    powers: [actPow('breeze', tr('Zähler entfernen: heilen'), { cost: 2,
        payExtra: (s, it, src) => { const n = ((src.counters || {}).breeze || 0); ask(s, { pid: it.pl, prompt: tr('Heavenly Breeze: Wie viele Zähler entfernen?'), src: 'Heavenly Breeze', opts: Array.from({ length: n + 1 }, (_, i) => ({ label: String(i), v: i, ai: i })), k: '29007:n', a: { uid: src.uid } }); },
        resolve: (s, it) => { const n = it.extra.n30 || 0, h = heroOf(s, it.pl); if (n > 0) heal(s, h.uid, h.uid, n); } })] };
// Viewless Wings: eigene Allies Assault 1 je eigenem Ally
FX[29008] = { aura: { assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? alliesOf(me(s, sp)).length : 0 } };
// Crystalline Brimstone Ring: Eternal; würde dein Held zerstört, darfst du stattdessen den Ring zerstören – Schaden wird aufgedrucktes [Health] minus eigene Ressourcen
// "may": wird immer genutzt – den Ring zu behalten statt das Spiel zu verlieren ist nie die bessere Wahl
FX[29009] = fxMix(eternal22('Crystalline Brimstone Ring'), {});
HERO_SAVE.push((s, p) => { const r = p.hero.armors.find(a => a.id === 29009 && !a.wearer && active(s, a) && ctrlOf(s, a) === p.id); if (!r || !destroy(s, r)) return false; if (findCharacter(s, r.uid) && (locate(s, r.uid) || {}).zone !== 'graveyard') return false;
    const d = CARDS[p.hero.id] || p.hero; p.hero.damage = Math.max(0, (d.hp || 0) - p.resources.length); L(s, tr`Crystalline Brimstone Ring: ${p.hero.name} überlebt mit ${p.hero.damage} Schaden.`, '', p.id); return true; });
// Abenteuermodus: der Ring an einem Verbündeten rettet dessen Träger
ALLY_SAVE.push((s, c) => { if (!s.advWear || c.type !== 'Ally') return false; const pid = ctrlOf(s, c), p = pid && me(s, pid), r = p && p.hero.armors.find(a => a.id === 29009 && a.wearer === c.uid && active(s, a)); if (!r || !destroy(s, r)) return false;
    c.damage = Math.max(0, ((CARDS[c.id] || c).hp || 0) - p.resources.length); L(s, tr`Crystalline Brimstone Ring: ${c.name} überlebt mit ${c.damage} Schaden.`, '', pid); return true; });
DESTROY_BLOCK.push((s, c) => !!s.advWear && ALLY_SAVE.some(f => f(s, c)));
// Deflecting Brimstone Band: Schaden eines gegnerischen Helden oder Allys an deinem Helden: 1 verhindern, stone counter; Held Assault 1 je Zähler
FX[29010] = { aura: { prevent: (s, src, sp, t, from, o, amt) => { if (amt <= 0 || t.uid !== heroOf(s, sp).uid || !from || !isChar(from) || !isFoePid(s, sp, ctrlOf(s, from))) return 0; addCounter(s, src, 'stone', 1); return 1; },
    assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? ((src.counters || {}).stone || 0) : 0 } };
// Soothing Brimstone Circle: [Activate], eigenen Ally erschöpfen >>> Ziel-Quest in diesem Zug (X) billiger, X = dessen Kosten
const exhCands30 = (s, pid) => ownAllies20(s, pid, c => !isExhausted(s, c) && !cantExhaust(s, c)).map(c => c.uid);
FX[29011] = { powers: [actPow('circle', tr('Ally erschöpfen: Quest billiger'), { canUse: (s, pid) => exhCands30(s, pid).length > 0 || tr('Kein spielbereiter eigener Ally'),
        slots: (s, pid) => [{ label: tr('Eigene Ziel-Quest'), cands: me(s, pid).resources.filter(r => r.faceUp && r.card.type === 'Quest').map(r => r.card.uid), harm: false }],
        payExtra: (s, it) => mustPick(s, it.pl, tr('Soothing Brimstone Circle: eigenen Ally erschöpfen'), 'Soothing Brimstone Circle', exhCands30(s, it.pl), '29011:pay', {}, u => findCharacter(s, u).cost || 0),
        resolve: (s, it) => { const u = T(it)[0], n = it.extra.cost30 || 0; if (u && n > 0) addPE(s, it.pl, { k: 'questLess', v: n, quest: u }); } })],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Keine Karte')); s.chainPrep.extra.cost30 = c.cost || 0; exhaust(s, c); finishPrep(s); } } };
// Splintered Brimstone Seal: (4), [Activate] >>> Nicht-Ongoing-Fähigkeit aus deinem Friedhof sofort ohne Kosten spielen; käme sie in diesem Zug das nächste Mal in einen Friedhof, wird sie entfernt
GY_REPLACE_UID.push((s, c) => { const m = s.seal30; if (!m || m[c.uid] !== s.turn) return false; delete m[c.uid]; return true; });
FX[29012] = { powers: [actPow('seal', tr('Fähigkeit aus dem Friedhof ohne Kosten spielen'), { cost: 4,
    slots: (s, pid) => [{ label: tr('Nicht-Ongoing-Fähigkeit in deinem Friedhof'), cands: gyLocked(s, pid) ? [] : gyCands(s, pid, c => (CARDS[c.id] || c).type === 'Ability' && !(CARDS[c.id] || c).ongoing), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }],
    resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (!l || l.pid !== it.pl) return; if (canPlayImmediately(s, it.pl, l.c, { free: true })) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1);
        (s.seal30 = s.seal30 || {})[l.c.uid] = s.turn; playImmediately(s, it.pl, l.c, { free: true }); } })] };

// ---------------------------------------------------------------- Aftermath Crafted
// Fossilized Hatchling: nur mit vier oder mehr Allies in deinem Friedhof
const gyAllies30 = (s, pid) => me(s, pid).graveyard.filter(c => isAllyCard(CARDS[c.id] || c)).length;
FX[29101] = { canPlay: (s, pid) => gyAllies30(s, pid) >= 4 || tr('Weniger als vier Allies in deinem Friedhof') };
// Fossilized Raptor: Quests (1) billiger je Ally in deinem Friedhof
FX[29102] = { aura: { questLess: (s, src, sp, pid) => pid === sp ? gyAllies30(s, sp) : 0 } };
// The Innkeeper's Daughter: kommt mit je einem hearth counter pro Schaden auf deinem Helden; dein Zug: [Activate], alle Zähler entfernen und zerstören >>> Schaden auf deinem Helden = Zahl der Zähler
FX[29103] = { entered: (s, c, pid) => { const n = heroOf(s, pid).damage || 0; if (n > 0) c.counters = { ...(c.counters || {}), hearth: n }; },
    powers: [actPow('inn', tr('Schaden auf deinem Helden = hearth counters'), { myTurn: true,
        selfCost: (s, it, src) => { it.extra.n30 = removeCounter(s, src, 'hearth', 1000); destroy(s, src, { cause: 'cost' }); },
        resolve: (s, it) => { const h = heroOf(s, it.pl), n = it.extra.n30 || 0; h.damage = n; L(s, tr`The Innkeeper's Daughter: ${h.name} hat jetzt ${n} Schaden.`, '', it.pl); } })] };
// Puzzle Box of Yogg-Saron: zu Beginn jedes Zuges darf der Zugspieler seine oberste Karte (Master Hero, Fähigkeit, Ally, Ausrüstung) ohne Kosten spielen; [Activate] >>> Deck eines Ziel-Spielers mischen
FX[29104] = { on: { startOfTurn: (s, c, d, pid) => trig(s, { id: 29104, k: 'sot', a: { who: d.pid } }) },
    k: { sot: (s, a) => { const p = me(s, a.who); if (!p || !p.deck.length) return; const id = p.deck[p.deck.length - 1], cd = CARDS[id]; L(s, tr`👁 Puzzle Box of Yogg-Saron: ${cd.name}`, '', a.who); fxReveal(s, a.who, id, 'Puzzle Box of Yogg-Saron');
            if (!(cd.type === 'Master Hero' || cd.type === 'Ability' || isAllyCard(cd) || isEquip(cd))) return; const inst = makeCardInst(id, false, a.who); if (canPlayImmediately(s, a.who, inst, { free: true, fromDeck: true })) return;
            yesNo(s, a.who, tr`Puzzle Box of Yogg-Saron: ${cd.name} ohne Kosten spielen?`, 'Puzzle Box of Yogg-Saron', '29104:play', { ...a, id }, true); },
        play: (s, a, v) => { const p = me(s, a.who); if (!v || !p.deck.length || p.deck[p.deck.length - 1] !== a.id) return; const c = makeCardInst(p.deck.pop(), false, a.who); playImmediately(s, a.who, c, { free: true, fromDeck: true }); },
        shuf: (s, a, v) => { if (v) { shuffleInPlace(me(s, v)); L(s, tr`${me(s, v).hero.name} mischt sein Deck.`, '', a.pid); } } },
    powers: [actPow('puzzle', tr('Deck eines Ziel-Spielers mischen'), { resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Puzzle Box: Wessen Deck mischen?'), src: 'Puzzle Box of Yogg-Saron',
        opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: 1, plFoe: isFoePid(s, it.pl, i), plSelf: i === it.pl })), k: '29104:shuf', a: { pid: it.pl } }) })] };
TOP_VISIBLE.push(s => allPl(s).some(p => p.hero.armors.some(c => c.id === 29104 && active(s, c))));
// Wisp Amulet: wird ein eigener Nicht-Token-Ally zerstört, 0/1-Wisp; eigene Wisps haben Harmonize
FX[29105] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && !sn.isToken && sn.wasCtrl === pid && isAllyCard(CARDS[sn.id] || {})) trig(s, { id: 29105, k: 'go', a: { pid } }); } }, k: { go: (s, a) => makeToken(s, 29601, a.pid) },
    aura: { kw: (s, src, sp, c, k) => k === 'harmonize' && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Wisp') } };
// Nifflevar Bearded Axe: verursacht dein Held Schaden mit dieser Waffe, nächste Quest in diesem Zug (4) billiger
FX[29106] = { on: { dmg: (s, c, d, pid) => { if (d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid)) trig(s, { id: 29106, k: 'go', a: { pid } }); } }, k: { go: (s, a) => addPE(s, a.pid, { k: 'questLess', v: 4 }) } };
// Ultramarine Qiraji Battle Tank: dein Zug: [Activate], Ally aus deinem Friedhof entfernen >>> 2/2-Qiraji Monster
const gyAllyU30 = (s, pid) => gyLocked(s, pid) ? [] : gyCands(s, pid, c => isAllyCard(CARDS[c.id] || c));
FX[29107] = { powers: [actPow('tank', tr('2/2-Qiraji ins Spiel bringen'), { myTurn: true, canUse: (s, pid) => gyAllyU30(s, pid).length > 0 || tr('Kein Ally in deinem Friedhof'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Qiraji Battle Tank: Ally aus deinem Friedhof entfernen'), 'Ultramarine Qiraji Battle Tank', gyAllyU30(s, it.pl), '29107:pay', {}, u => -(gyCard(s, u).c.cost || 0)),
        resolve: (s, it) => makeToken(s, 29602, it.pl) })],
    k: { pay: (s, a, v) => { if (!v || !gyCard(s, v)) return abortPrep(s, tr('Keine Karte')); gyRfg27(s, v); finishPrep(s); } } };
// Voodoo Figurine: Kartentyp "Equipment Ally" (Ausrüstung und Ally zugleich, dauerhaft) kennt die Engine nicht
FX[29108] = {};
CARD_ISSUES[29108] = 'Voodoo Figurine: Der Kartentyp „Equipment Ally“ (dauerhaft zugleich Ausrüstung und Ally) steht nicht in den Comprehensive Rules v7.4 und wird von der Engine nicht unterstützt.';
// Ring of the Boy Emperor: kommt er ins Spiel, eine andere Fähigkeit, einen Ally oder Ausrüstung benennen; zu deinem Zugbeginn mit der benannten Karte destiny counter; [Activate], fünf Zähler entfernen >>> Ziel-Held zerstören
FX[29109] = { enter: (s, c, pid) => trig(s, { id: 29109, k: 'name', a: { pid, uid: c.uid } }), on: onStart30(29109),
    // KI: eine eigene Karte benennen – am besten eine, die sie schon kontrolliert (Ausrüstung bleibt am ehesten liegen), sonst eine
    // bleibende Karte aus Deck/Hand (Ally, Ausrüstung, Ongoing-Fähigkeit). Die Vorgabe von nameOptions zielt auf bekannte Gegnerkarten.
    k: { name: (s, a) => { const p = me(s, a.pid), ctrl = new Set([...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])].filter(x => ctrlOf(s, x) === a.pid).map(x => x.name)), own = {};
            [...p.deck.map(id => CARDS[id]), ...p.hand].forEach(c => { if (c && (isAllyCard(c) || isEquip(c) || c.type === 'Ability' && c.ongoing)) own[c.name] = (own[c.name] || 0) + 1; });
            return ask(s, { pid: a.pid, prompt: tr('Ring of the Boy Emperor: Karte benennen'), src: 'Ring of the Boy Emperor', opts: nameOptions(s, a.pid, c => (c.type === 'Ability' || isAllyCard(c) || isEquip(c)) && c.name !== 'Ring of the Boy Emperor',
                c => ctrl.has(c.name) ? 10 + (isEquip(c) ? 3 : 0) : own[c.name] ? 2 + own[c.name] * 0.5 : 0), k: '29109:set', a }); },
        set: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) { c.named30 = v; L(s, tr`Ring of the Boy Emperor: ${v} benannt.`, '', a.pid); } },
        sot: (s, a) => { const c = findCharacter(s, a.uid), p = me(s, a.pid); if (!c || !c.named30) return; if ([...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])].some(x => x.name === c.named30 && ctrlOf(s, x) === a.pid)) addCounter(s, c, 'destiny', 1); } },
    powers: [actPow('boy', tr('Fünf Zähler entfernen: Ziel-Held zerstören'), { canUse: (s, pid, src) => ((src.counters || {}).destiny || 0) >= 5 || tr('Weniger als fünf destiny counters'), selfCost: (s, it, src) => removeCounter(s, src, 'destiny', 5),
        slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T(it)[0], h = t && findCharacter(s, t); if (h) destroy(s, h); } })] };

for (const id of [29001, 29002, 29003, 29004, 29005, 29006, 29007, 29008, 29009, 29010, 29011, 29012, 29101, 29102, 29103, 29105, 29106, 29107, 29109]) delete CARD_ISSUES[id];
