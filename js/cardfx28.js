// ============================================================================
// VERHALTEN – Timewalkers (Set timewalkers, Karten-IDs 27001–27030)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_timewalkers.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    27501: { id: 27501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Arthas Menethil, Teron Gorefiend
    27502: { id: 27502, name: "Ash'alah", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Melee', faction: 'Neutral', race: "Frostsaber Beast", allyTypes: ["Frostsaber","Beast"], text: "Ferocity", ferocity: true, isToken: true },   // Tyrande Whisperwind
    27503: { id: 27503, name: "Demon", type: 'Ally', cost: 0, atk: 0, hp: 0, atkType: 'Fire', faction: 'Neutral', race: "Demon", allyTypes: ["Demon"], text: "", monster: true, isToken: true },   // Gul'dan – X/X: Werte setzt die Karte (von Hand)
    27504: { id: 27504, name: "Felhound Demon", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Shadow', faction: 'Neutral', race: "Felhound Demon", allyTypes: ["Felhound","Demon"], text: "", monster: true, isToken: true },   // Hakkar the Houndmaster
    27505: { id: 27505, name: "Satyr Demon", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Satyr Demon", allyTypes: ["Satyr","Demon"], text: "", monster: true, isToken: true },   // Xavius
});

// ---------------------------------------------------------------- automatisch umgesetzt

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    27001: 'Noch nicht umgesetzt (setgen).',   // Anduin Lothar
    27002: 'Noch nicht umgesetzt (setgen).',   // Arthas Menethil
    27003: 'Noch nicht umgesetzt (setgen).',   // Barador, Wildhammer Timewalker
    27007: 'Noch nicht umgesetzt (setgen).',   // Medivh the Corrupted
    27008: 'Noch nicht umgesetzt (setgen).',   // Sylvanas Windrunner
    27009: 'Noch nicht umgesetzt (setgen).',   // Tyrande Whisperwind
    27010: 'Noch nicht umgesetzt (setgen).',   // Uther the Lightbringer
    27011: 'Noch nicht umgesetzt (setgen).',   // Alundra, Sin'dorei Timewalker
    27012: 'Noch nicht umgesetzt (setgen).',   // Broxigar the Red
    27014: 'Noch nicht umgesetzt (setgen).',   // Garona Halforcen
    27015: 'Noch nicht umgesetzt (setgen).',   // Gul'dan
    27017: 'Noch nicht umgesetzt (setgen).',   // Huln Highmountain
    27018: 'Noch nicht umgesetzt (setgen).',   // Sen'jin
    27019: 'Noch nicht umgesetzt (setgen).',   // Teron Gorefiend
    27020: 'Noch nicht umgesetzt (setgen).',   // Thrall
    27021: 'Noch nicht umgesetzt (setgen).',   // Archimonde the Defiler
    27022: 'Noch nicht umgesetzt (setgen).',   // Hakkar the Houndmaster
    27023: 'Noch nicht umgesetzt (setgen).',   // Illidan the Betrayer
    27025: 'Noch nicht umgesetzt (setgen).',   // Mannoroth the Destructor
    27026: 'Noch nicht umgesetzt (setgen).',   // Ner'zhul
    27029: 'Noch nicht umgesetzt (setgen).',   // Xavius
    27030: 'Noch nicht umgesetzt (setgen).',   // Zovaar the Fallen
});

// ============================================================================ Handarbeit Timewalkers
// Timewalker-Helden: [Front]: "[Basic] (N), Flip <Held> >>> …" (flip: true, nur offen), [Back]: "Once per game: [Basic] (N) >>> …" (nur umgedreht, einmal je Partie)
Object.assign(CARDS, {
    27506: { id: 27506, name: 'Defias Thug', type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: 'Human', allyTypes: ['Human'], text: 'This ally can protect your hero.', isToken: true },   // Edwin VanCleef
    27507: { id: 27507, name: 'Treant', type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: 'Treant', allyTypes: ['Treant'], text: '', isToken: true },   // Malfurion Stormrage
});
FX[27506] = { canProtect: (s, c, def) => def.type === 'Hero' && ctrlOf(s, def) === ctrlOf(s, c) };
const TOK28 = { ghoul: 27501, ashalah: 27502, demon: 27503, felhound: 27504, satyr: 27505, thug: 27506, treant: 27507 };
const tok28 = (s, pid, kind, n = 1, extra = {}) => { const out = []; for (let i = 0; i < n; i++) out.push(makeToken(s, TOK28[kind], pid, extra)); return out; };
const ogUsed28 = (s, pid, id) => !!((me(s, pid).og28 || {})[id]);
const front28 = (label, cost, o) => ({ key: 'front', label, flip: true, basic: true, cost, ...o });
const back28 = (id, label, cost, o) => ({ key: 'back', label, basic: true, cost, ...o,
    canUse: (s, pid, src) => !src.flipped ? tr('Nur umgedreht') : ogUsed28(s, pid, id) ? tr('Einmal je Partie: schon genutzt') : (o.canUse ? o.canUse(s, pid, src) : true),
    selfCost: (s, it, src) => { const p = me(s, it.pl); p.og28 = { ...(p.og28 || {}), [id]: true }; if (o.selfCost) o.selfCost(s, it, src); } });
const tw28 = (id, front, back) => { FX[id] = { powers: [front, back28(id, back.label, back.cost, back)] }; };
const hero28 = (s, it, src) => src || findCharacter(s, it.src) || heroOf(s, it.pl);
const tgtOwnAlly28 = slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' });

// 27001 Anduin Lothar
tw28(27001, front28(tr('Umdrehen: eigene Allies +1 ATK'), 3, { resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })) }),
    { label: tr('Held +3 ATK'), cost: 3, resolve: (s, it, src) => addTM(hero28(s, it, src), { k: 'atk', v: 3, turn: s.turn }) });
// 27002 Arthas Menethil
const arthas28 = (s, pid) => foePids(s, pid).flatMap(i => gyLocked(s, i) ? [] : gyCands(s, i, c => isAllyCard(CARDS[c.id] || c) && (c.cost || 0) < me(s, i).graveyard.length));
tw28(27002, front28(tr('Umdrehen: 3/3-Ghoul'), 5, { resolve: (s, it) => tok28(s, it.pl, 'ghoul') }),
    { label: tr('Ally aus gegnerischem Friedhof ins Spiel'), cost: 8, slots: (s, pid) => [{ label: tr('Ally in gegnerischem Friedhof'), cands: arthas28(s, pid), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }],
        resolve: (s, it) => { const u = T(it)[0]; if (u && arthas28(s, it.pl).includes(u)) fromGyToPlay(s, u, it.pl); } });
// 27003 Barador
tw28(27003, front28(tr('Umdrehen: 2 Natur an Ziel-Held'), 2, { slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it, src) => { const t = T(it)[0]; if (t) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t, amt: 2, dt: 'Nature' }); } }),
    { label: tr('4 Natur an Ziel-Held und Ziel-Ally'), cost: 6, slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }, { label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }],
        resolve: (s, it, src) => { const h = hero28(s, it, src); [T(it, 0)[0], T(it, 1)[0]].forEach(t => { if (t) dealDamage(s, { src: h.uid, tgt: t, amt: 4, dt: 'Nature' }); }); } });
// 27004 Edwin VanCleef
tw28(27004, front28(tr('Umdrehen: +1 ATK und Stealth'), 2, { resolve: (s, it, src) => { const h = hero28(s, it, src); addTM(h, { k: 'atk', v: 1, turn: s.turn }); addTM(h, { k: 'stealth', turn: s.turn }); } }),
    { label: tr('Zwei Defias Thugs'), cost: 5, resolve: (s, it) => tok28(s, it.pl, 'thug', 2) });
// 27005 Illidan Stormrage: das nächste Mal Nicht-Kampfschaden in diesem Zug +1
DMG_FINAL.push((s, o, t, src, amt) => { if (!(amt > 0) || o.combat || !src || src.type !== 'Hero' || !s.pe) return amt; const m = pes(s, ctrlOf(s, src), 'illi28').find(x => !x.used && x.uid === src.uid); if (!m) return amt; m.used = true; return amt + 1; });
tw28(27005, front28(tr('Umdrehen: nächster Nicht-Kampfschaden +1'), 2, { resolve: (s, it, src) => addPE(s, it.pl, { k: 'illi28', uid: hero28(s, it, src).uid }) }),
    { label: tr('1 Arkan je Fähigkeit im Friedhof an Ziel-Ally'), cost: 5, slots: slotAlly(tr('Ziel-Ally'), true),
        resolve: (s, it, src) => { const t = T1(s, it), n = me(s, it.pl).graveyard.filter(c => (CARDS[c.id] || c).type === 'Ability').length; if (t && n > 0) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: n, dt: 'Arcane' }); } });
// 27006 Malfurion Stormrage
tw28(27006, front28(tr('Umdrehen: zwei 1/1-Treants'), 3, { resolve: (s, it) => tok28(s, it.pl, 'treant', 2) }),
    { label: tr('Heilt X an sich und eigenen Allies'), cost: 'X', xRange: () => ({ min: 0, max: 30 }),
        resolve: (s, it, src) => { const h = hero28(s, it, src), n = it.x || 0; if (n <= 0) return; [h, ...ownAllies20(s, it.pl)].forEach(c => heal(s, h.uid, c.uid, n)); } });
// 27007 Medivh the Corrupted
tw28(27007, front28(tr('Umdrehen: Hand eines Ziel-Spielers ansehen'), 1, { resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Medivh: Wessen Hand ansehen?'), src: 'Medivh the Corrupted', opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: i === it.pl ? 0 : 1, plFoe: isFoePid(s, it.pl, i), plSelf: i === it.pl })), k: '27007:see', a: { pid: it.pl } }) }),
    { label: tr('Ally aus dem Deck suchen'), cost: 6, resolve: (s, it) => q(s, { op: 'call', k: 'E:search26', a: { pid: it.pl, src: 'Medivh the Corrupted', filter: 'ally' } }) });
FX[27007].k = { see: (s, a, v) => { if (v && v !== a.pid) showHand(s, a.pid, v, 'Medivh the Corrupted'); } };
// 27008 Sylvanas Windrunner
tw28(27008, front28(tr('Umdrehen: oberste drei eines Gegners ordnen'), 2, { resolve: (s, it) => pickOpp22(s, it.pl, 'Sylvanas Windrunner', '27008:opp', { pid: it.pl }) }),
    { label: tr('13 Fernkampf an Ziel-Ally'), cost: 8, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it, src) => { const t = T1(s, it); if (t) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: 13, dt: 'Ranged' }); } });
FX[27008].k = { opp: (s, a, v) => { const p = v && me(s, v); if (!p) return; const n = Math.min(3, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); s._hidden = true;
        ask(s, { pid: a.pid, prompt: tr('Sylvanas: Welche Karte bleibt oben?'), src: 'Sylvanas Windrunner', opts: ids.map((id, i) => ({ label: CARDS[id].name, v: i + 1, card: id, ai: -(CARDS[id].cost || 0) })), k: '27008:do', a: { ...a, o: v, ids } }); },
    do: (s, a, v) => { const ids = [...a.ids]; const top = ids.splice((v || 1) - 1, 1)[0]; putBottom(s, a.o, ids); me(s, a.o).deck.push(top); } };
// 27009 Tyrande Whisperwind
tw28(27009, front28(tr('Umdrehen: eigenen Ally ganz heilen'), 3, { slots: tgtOwnAlly28, resolve: (s, it, src) => { const t = T1(s, it); if (t) heal(s, hero28(s, it, src).uid, t.uid, 'all'); } }),
    { label: tr("Ash'alah ins Spiel bringen"), cost: 7, resolve: (s, it) => tok28(s, it.pl, 'ashalah') });
// 27010 Uther the Lightbringer
tw28(27010, front28(tr('Umdrehen: heilt 5 an sich'), 3, { resolve: (s, it, src) => { const h = hero28(s, it, src); heal(s, h.uid, h.uid, 5); } }),
    { label: tr('Ally aus deinem Friedhof auf die Hand'), cost: 4, slots: (s, pid) => [{ label: tr('Ally in deinem Friedhof'), cands: gyLocked(s, pid) ? [] : gyCands(s, pid, c => isAllyCard(CARDS[c.id] || c)), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }],
        resolve: (s, it) => { const u = T(it)[0]; if (u && gyCard(s, u)) fromGyToHand(s, u); } });
// 27011 Alundra
tw28(27011, front28(tr('Umdrehen: gegnerischen Ally erschöpfen'), 3, { slots: slotAlly(tr('Gegnerischer Ziel-Ally'), true, { side: 'enemy' }), resolve: (s, it) => { const t = T1(s, it); if (t) { exhaust(s, t); addTM(t, { k: 'noReady', turn: undefined, once: true }); } } }),
    { label: tr('Ziel-Ally schadet sich selbst'), cost: 7, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = atkOf(s, t); if (n > 0) dealDamage(s, { src: t.uid, tgt: t.uid, amt: n, dt: 'Holy', unprev: true }); } });
// 27012 Broxigar the Red
tw28(27012, front28(tr('Umdrehen: 3 Nahkampf an verletzten Ally'), 3, { slots: (s, pid) => [{ label: tr('Verletzter Ziel-Ally'), cands: targetCands(s, pid, { ally: true, damaged: true }), harm: true }],
        resolve: (s, it, src) => { const t = T1(s, it); if (t && (t.damage || 0) > 0) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: 3, dt: 'Melee' }); } }),
    { label: tr('+1 ATK je 5 Schaden'), cost: 4, resolve: (s, it, src) => { const h = hero28(s, it, src), n = Math.floor((h.damage || 0) / 5); if (n > 0) addTM(h, { k: 'atk', v: n, turn: s.turn }); } });
// 27013 Cho'gall
tw28(27013, front28(tr('Umdrehen: oberste Karten vergleichen'), 2, { resolve: (s, it) => pickOpp22(s, it.pl, "Cho'gall", '27013:opp', { pid: it.pl }) }),
    { label: tr('+4 ATK und Smash'), cost: 6, resolve: (s, it, src) => { const h = hero28(s, it, src); addTM(h, { k: 'atk', v: 4, turn: s.turn }); addTM(h, { k: 'smash', turn: s.turn }); } });
FX[27013].k = { opp: (s, a, v) => { const p = me(s, a.pid), o = v && me(s, v); if (!o || !p.deck.length) return; const mine = p.deck[p.deck.length - 1], his = o.deck.length ? o.deck[o.deck.length - 1] : null;
    L(s, tr`👁 Cho'gall: ${CARDS[mine].name}${his ? ' / ' + CARDS[his].name : ''}`, '', a.pid); fxReveal(s, a.pid, his ? [mine, his] : [mine], "Cho'gall");
    const b = { pid: a.pid, opp: v, mine, his }; if (deckRevealedTop(s, a.pid, 1, "Cho'gall", { k: '27013:rev2', a: b })) return; FX[27013].k.rev2(s, { ...b, ids: [mine] }); },   // Warp je Deckbesitzer
    rev2: (s, a) => { const b = { pid: a.pid, opp: a.opp, mine: a.mine, his: a.his, kept: a.ids.length > 0 };
        if (a.his && deckRevealedTop(s, a.opp, 1, "Cho'gall", { k: '27013:cmp', a: b })) return; FX[27013].k.cmp(s, b); },
    cmp: (s, a) => { const p = me(s, a.pid), mine = a.mine, his = a.his;   // Kostenvergleich mit beiden aufgedeckten Karten (auch nach Warp)
    if (a.kept && (CARDS[mine].cost || 0) > (his ? CARDS[his].cost || 0 : -1)) { p.deck.pop(); p.hand.push(makeCardInst(mine, false, a.pid)); } } };
// 27014 Garona Halforcen: in diesem Zug: verursacht ein eigener Ally Schaden an einem gegnerischen Helden, Garona +1 ATK
onEvt('dmg', (s, d) => { if (!(d.amt > 0) || !s.pe) return; const c = d.src && findCharacter(s, d.src); if (!c || !isAllyLike(c)) return; const pid = ctrlOf(s, c);
    if (!pid || !isFoePid(s, pid, d.tpid) || (findCharacter(s, d.tgt) || {}).type !== 'Hero') return;
    for (const m of pes(s, pid, 'garona28')) pushTrig(s, pid, 27014, [{ op: 'call', k: '27014:pump', a: { pid, h: m.uid } }]); });
tw28(27014, front28(tr('Umdrehen: eigener Ally Stealth'), 1, { slots: tgtOwnAlly28, resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'stealth', turn: s.turn }); } }),
    { label: tr('Allies treffen Helden: Garona +1 ATK'), cost: 2, resolve: (s, it, src) => addPE(s, it.pl, { k: 'garona28', uid: hero28(s, it, src).uid }) });
FX[27014].k = { pump: (s, a) => { const h = findCharacter(s, a.h); if (h) addTM(h, { k: 'atk', v: 1, turn: s.turn }); } };
// 27015 Gul'dan: Front kostet zusätzlich 2 Schaden auf Gul'dan
tw28(27015, front28(tr('2 Schaden auf Gul\'dan, umdrehen: zwei Karten ziehen'), 5, { selfCost: (s, it, src) => putDamage(s, src, 2), resolve: (s, it) => drawCards(s, me(s, it.pl), 2) }),
    { label: tr('X/X-Demon (X = Handkarten)'), cost: 6, resolve: (s, it) => { const n = me(s, it.pl).hand.length; const t = tok28(s, it.pl, 'demon', 1, { atk: n, hp: n })[0]; if (t) t.b = { ...(t.b || {}), atk: n, hp: n }; } });
// 27016 Hamuul Runetotem: "When this ally deals damage to an opposing hero, it heals that much damage from your hero" (TM hamuul28)
onEvt('dmg', (s, d) => { if (!(d.amt > 0)) return; const c = d.src && findCharacter(s, d.src); if (!c || !c.tm || !isAllyLike(c)) return; const n = tms(s, c, 'hamuul28').length; if (!n) return; const pid = ctrlOf(s, c);
    if (!pid || !isFoePid(s, pid, d.tpid) || (findCharacter(s, d.tgt) || {}).type !== 'Hero') return;
    for (let i = 0; i < n; i++) pushTrig(s, pid, 27016, [{ op: 'call', k: '27016:heal', a: { pid, uid: c.uid, n: d.amt } }], c.uid); });
tw28(27016, front28(tr('Umdrehen: eigener Ally +2 ATK und Stealth'), 4, { slots: tgtOwnAlly28, resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } } }),
    { label: tr('Eigener Ally +4 ATK, Smash, heilt beim Treffen'), cost: 6, slots: tgtOwnAlly28, resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 4, turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); addTM(t, { k: 'hamuul28', turn: s.turn }); } } });
FX[27016].k = { heal: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } };
// 27017 Huln Highmountain
tw28(27017, front28(tr('Umdrehen: eigener Ally Long-Range'), 4, { slots: tgtOwnAlly28, resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'longRange', turn: s.turn }); } }),
    { label: tr('+3 ATK und Long-Range'), cost: 6, resolve: (s, it, src) => { const h = hero28(s, it, src); addTM(h, { k: 'atk', v: 3, turn: s.turn }); addTM(h, { k: 'longRange', turn: s.turn }); } });
// 27018 Sen'jin
tw28(27018, front28(tr('Umdrehen: nächste 2 Schaden an eigenem Ally verhindern'), 3, { slots: tgtOwnAlly28, resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 2, turn: s.turn }); } }),
    { label: tr('Heilt 6 an jedem eigenen Helden und Ally'), cost: 5, resolve: (s, it, src) => { const h = hero28(s, it, src); friendPids(s, it.pl).flatMap(i => [heroOf(s, i), ...alliesOf(me(s, i))]).forEach(c => heal(s, h.uid, c.uid, 6)); } });
// 27019 Teron Gorefiend: in diesem Zug wird ein eigener Nicht-Token-Ally zerstört → 3/3-Ghoul
onEvt('died', (s, d) => { const sn = d.snap; if (!sn || sn.isToken || !sn.wasCtrl || !s.pe || !isAllyCard(CARDS[sn.id] || {})) return;
    for (const m of pes(s, sn.wasCtrl, 'teron28')) pushTrig(s, sn.wasCtrl, 27019, [{ op: 'call', k: '27019:ghoul', a: { pid: sn.wasCtrl } }]); });
tw28(27019, front28(tr('Umdrehen: 1 Schatten an Ziel-Ally, heilt 1'), 3, { slots: slotAlly(tr('Ziel-Ally'), true),
        resolve: (s, it, src) => { const t = T1(s, it), h = hero28(s, it, src); if (t) dealDamage(s, { src: h.uid, tgt: t.uid, amt: 1, dt: 'Shadow' }); heal(s, h.uid, h.uid, 1); } }),
    { label: tr('Zerstörte eigene Allies werden zu Ghouls'), cost: 7, resolve: (s, it) => addPE(s, it.pl, { k: 'teron28' }) });
FX[27019].k = { ghoul: (s, a) => tok28(s, a.pid, 'ghoul') };
// 27020 Thrall: bis zu drei Ziele, 3, 2 und 1 (in Wahlreihenfolge)
const thrallSlot28 = harm => (s, pid) => [{ label: tr('Bis zu drei Ziele (3, 2, 1 in dieser Reihenfolge)'), cands: targetCands(s, pid, { char: true }), min: 0, max: 3, harm }];
tw28(27020, front28(tr('Umdrehen: heilt 3, 2 und 1'), 4, { slots: thrallSlot28(false), resolve: (s, it, src) => { const h = hero28(s, it, src); T(it).slice(0, 3).forEach((u, i) => { if (findCharacter(s, u)) heal(s, h.uid, u, 3 - i); }); } }),
    { label: tr('3, 2 und 1 Natur'), cost: 8, slots: thrallSlot28(true), resolve: (s, it, src) => { const h = hero28(s, it, src); T(it).slice(0, 3).forEach((u, i) => { if (findCharacter(s, u)) dealDamage(s, { src: h.uid, tgt: u, amt: 3 - i, dt: 'Nature' }); }); } });
// 27021 Archimonde the Defiler
tw28(27021, front28(tr('Umdrehen: Ziel-Ally +2/-2'), 4, { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'hp', v: -2, turn: s.turn }); } } }),
    { label: tr('Token-Kopie eines eigenen Allys (Demon Monster)'), cost: 7, canUse: (s, pid) => ownAllies20(s, pid).length > 0 || tr('Kein eigener Ally'),
        resolve: (s, it) => { const l = ownAllies20(s, it.pl).map(c => c.uid); if (l.length) mustPick(s, it.pl, tr('Archimonde: eigenen Ally kopieren'), 'Archimonde the Defiler', l, '27021:copy', { pid: it.pl }, u => cardValue(s, findCharacter(s, u))); } });
FX[27021].k = { copy: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const cd = CARDS[t.id] || t; copyAlly26(s, a.pid, t); const x = alliesOf(me(s, a.pid)).slice(-1)[0];
    if (x) { x.monster = true; x.allyTypes = [...new Set([...(x.allyTypes || cd.allyTypes || []), 'Demon'])]; } } };
// 27022 Hakkar the Houndmaster
tw28(27022, front28(tr('Umdrehen: 2/2-Felhound'), 3, { resolve: (s, it) => tok28(s, it.pl, 'felhound') }),
    { label: tr('Eigener Demon +2 ATK und Long-Range'), cost: 4, slots: (s, pid) => [{ label: tr('Eigener Ziel-Demon-Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: c => isDemon26(c) }), harm: false }],
        resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'longRange', turn: s.turn }); } } });
// 27023 Illidan the Betrayer
tw28(27023, front28(tr('Umdrehen: 2 Nahkampf an erschöpften Ally'), 2, { slots: (s, pid) => [{ label: tr('Erschöpfter Ziel-Ally'), cands: targetCands(s, pid, { ally: true, filter: c => isExhausted(s, c) }), harm: true }],
        resolve: (s, it, src) => { const t = T1(s, it); if (t && isExhausted(s, t)) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: 2, dt: 'Melee' }); } }),
    { label: tr('Bis zu zwei Gegner erschöpfen'), cost: 6, slots: (s, pid) => [{ label: tr('Bis zu zwei gegnerische Helden und/oder Allies'), cands: targetCands(s, pid, { char: true, side: 'enemy' }), min: 0, max: 2, harm: true }],
        resolve: (s, it) => T(it).forEach(u => { const t = findCharacter(s, u); if (t) { exhaust(s, t); addTM(t, { k: 'noReady', turn: undefined, once: true }); } }) });
// 27024 Lady Vashj
tw28(27024, front28(tr('Umdrehen: 3 Schatten, Deckkarten entfernen'), 5, { slots: slotChar(tr('Ziel'), true),
        resolve: (s, it, src) => { const t = T1(s, it); if (t) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: 3, dt: 'Shadow', after: { k: '27024:rfg', a: { o: ctrlOf(s, t) } } }); } }),
    { label: tr('1 Schatten je entfernter gegnerischer Karte'), cost: 8, slots: slotAlly(tr('Ziel-Ally'), true),
        resolve: (s, it, src) => { const t = T1(s, it), n = foePids(s, it.pl).reduce((k, i) => k + (me(s, i).removed || []).length, 0); if (t && n > 0) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: n, dt: 'Shadow' }); } });
FX[27024].k = { rfg: (s, a) => { if (a.dealt > 0 && a.o) rfgTop24(s, a.o, a.dealt, 'Lady Vashj'); } };
// 27025 Mannoroth the Destructor
WATK_MULT.push((s, w) => w.tm && tms(s, w, 'atkX2').length ? 2 ** tms(s, w, 'atkX2').length : 1);
tw28(27025, front28(tr('Umdrehen: oberste fünf, Ally oder Ausrüstung auf die Hand'), 5, { resolve: (s, it) => revealPick26(s, it.pl, 5, id => isAllyCard(CARDS[id]) || isEquip(CARDS[id]), 'Mannoroth the Destructor') }),
    { label: tr('ATK eines Ziel-Allys oder einer Ziel-Waffe verdoppeln'), cost: 6, slots: (s, pid) => [{ label: tr('Ziel-Ally oder Ziel-Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true }), harm: false }],
        resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atkX2', turn: s.turn }); } });
// 27026 Ner'zhul
tw28(27026, front28(tr('Umdrehen: heilt 3 an eigenem Ally, +1 ATK je Heilung'), 4, { slots: tgtOwnAlly28,
        resolve: (s, it, src) => { const t = T1(s, it), h = hero28(s, it, src); if (!t) return; const n = heal(s, h.uid, t.uid, 3) || 0; if (n > 0) addTM(h, { k: 'atk', v: n, turn: s.turn }); } }),
    { label: tr('Alle eigenen Allies spielbereit machen'), cost: 7, resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => readyCard(s, c)) });
// 27027 Queen Azshara: Front kostet zusätzlich einen eigenen Ally erschöpfen
const azsh28 = (s, pid) => ownAllies20(s, pid, c => !isExhausted(s, c) && !cantExhaust(s, c)).map(c => c.uid);
tw28(27027, front28(tr('Eigenen Ally erschöpfen, umdrehen: Karte ziehen'), 3, { canUse: (s, pid) => azsh28(s, pid).length > 0 || tr('Kein spielbereiter eigener Ally'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Queen Azshara: eigenen Ally erschöpfen'), 'Queen Azshara', azsh28(s, it.pl), '27027:pay', {}, u => -cardValue(s, findCharacter(s, u))),
        resolve: (s, it) => drawCards(s, me(s, it.pl), 1) }),
    { label: tr('1 Arkan je Handkarte an Ziel-Ally'), cost: 5, slots: slotAlly(tr('Ziel-Ally'), true),
        resolve: (s, it, src) => { const t = T1(s, it), n = me(s, it.pl).hand.length; if (t && n > 0) dealDamage(s, { src: hero28(s, it, src).uid, tgt: t.uid, amt: n, dt: 'Arcane' }); } });
FX[27027].k = { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); finishPrep(s); } };
// 27029 Xavius
tw28(27029, front28(tr('Umdrehen: zusätzliche Ressource legen'), 4, { resolve: (s, it) => { addPE(s, it.pl, { k: 'resAllow' }); if (s.activePlayer === it.pl) s.placedResource = (s.resPlaced || 0) >= resAllowance(s); } }),
    { label: tr('1/1-Satyr je zwei eigene Ressourcen'), cost: 8, resolve: (s, it) => { const n = Math.floor(me(s, it.pl).resources.length / 2); if (n) tok28(s, it.pl, 'satyr', n); } });
// 27030 Zovaar the Fallen
tw28(27030, front28(tr('Umdrehen: heilt 1 je eigenem Ally'), 3, { slots: slotChar(tr('Ziel'), false),
        resolve: (s, it, src) => { const t = T1(s, it), n = alliesOf(me(s, it.pl)).length; if (t && n > 0) heal(s, hero28(s, it, src).uid, t.uid, n); } }),
    { label: tr('+ATK = verbleibende Gesundheit eines eigenen Allys'), cost: 6, slots: tgtOwnAlly28,
        resolve: (s, it, src) => { const t = T1(s, it); if (!t) return; const n = Math.max(0, hpOf(s, t) - (t.damage || 0)); if (n > 0) addTM(hero28(s, it, src), { k: 'atk', v: n, turn: s.turn }); } });

for (let id = 27001; id <= 27030; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
