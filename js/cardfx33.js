// ============================================================================
// VERHALTEN – Promo-Nachzügler (Daten in js/cards33.js): Worldbreaker Crafted 4–12, Worldbreaker Badge 5–12,
// Winter Veil 2011, Holiday. "Say …", "Make a jingle noise", "laugh a scary laugh": freiwillige Ansagen ohne
// Spielwirkung – sie gehen immer und werden als Ja/Nein-Frage bzw. automatisch (nur Vorteil) umgesetzt.
// ============================================================================
Object.assign(CARDS, {
    32190: { id: 32190, name: "Dwarf Sword Dancer", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Dwarf", allyTypes: ["Dwarf"], text: "", isToken: true },   // Chalice of the Mountain Kings
    32290: { id: 32290, name: "Bee", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Bee", allyTypes: ["Bee"], text: "", isToken: true },   // Band of Bees
    32390: { id: 32390, name: "Crashin' Thrashin' Racer", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Racer", allyTypes: ["Racer"], text: "Ferocity", ferocity: true, isToken: true },   // Racer Controller
    32490: { id: 32490, name: "Present", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Present", allyTypes: ["Present"], text: "This ally can't attack.", isToken: true, cantAttack: true },   // Winter Garb
    32491: { id: 32491, name: "Spring Rabbit", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Rabbit", allyTypes: ["Rabbit"], text: "", isToken: true },   // Krazal the Eggregator
    32492: { id: 32492, name: "Bunny Egg", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Bunny Egg", allyTypes: ["Bunny Egg"], text: "", isToken: true },   // Spring Rabbit
});
const sot33 = id => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });
const ctrl33 = (s, pid, id) => cardsInPlayOf(s, me(s, pid)).filter(c => c.id === id && active(s, c));
const isElf33 = c => !!c && (/\bElf\b/.test(c.race || '') || (c.allyTypes || []).some(t => /\bElf\b/.test(t)));

// ---------------------------------------------------------------- Worldbreaker Crafted (Artifact: playFromGySelf)
// Chalice of the Mountain Kings: beim Eintritt darf jeder Spieler einen 1/1-Dwarf-Token ins Spiel bringen; Zwerge verhindern Schaden an Zwergen
FX[32104] = { playFromGySelf: true, enter: (s, c, pid) => trig(s, { id: 32104, k: 'go', a: { pid } }),
    k: { go: (s, a) => [a.pid, ...foePids(s, a.pid)].forEach(i => q(s, { op: 'call', k: '32104:ask', a: { pid: i } })),
        ask: (s, a) => yesNo(s, a.pid, tr('Chalice of the Mountain Kings: 1/1-Dwarf-Token ins Spiel bringen?'), 'Chalice of the Mountain Kings', '32104:do', a, true),
        do: (s, a, v) => { if (v) makeToken(s, 32190, a.pid); } } };
DMG_PREVENT_ALL.push((s, t, tp, src) => !!src && hasType(src, 'Dwarf') && hasType(t, 'Dwarf') && allPl(s).some(p => ctrl33(s, p.id, 32104).length > 0));
// Clockwork Gnome: +ATK/+[Health] = die Stunde (Uhrzeit, 12-Stunden-Zählung 1–12)
const hour33 = () => { const h = new Date().getHours() % 12; return h || 12; };
FX[32105] = { playFromGySelf: true, aura: { atk: (s, src, sp, c) => c.uid === src.uid ? hour33() : 0, hp: (s, src, sp, c) => c.uid === src.uid ? hour33() : 0 } };
// Staff of Sorceror-Thane Thaurissan: beim Eintritt darf jeder Gegner einen [Fire]-Ally aus seinem Deck ins Spiel bringen; in deinem Zug: [Activate] >>> 2 Arkan an Ziel-Ally
FX[32106] = { playFromGySelf: true, enter: (s, c, pid) => trig(s, { id: 32106, k: 'go', a: { pid } }),
    k: { go: (s, a) => foePids(s, a.pid).forEach(o => q(s, { op: 'call', k: '32106:ask', a: { pid: o } })),
        ask: (s, a) => { const p = me(s, a.pid); s._hidden = true; const ids = [...new Set(p.deck)].filter(id => isAllyCard(CARDS[id]) && CARDS[id].atkType === 'Fire'); if (!ids.length) return;
            ask(s, { pid: a.pid, prompt: tr('Staff of Sorceror-Thane Thaurissan: [Fire]-Ally aus deinem Deck ins Spiel bringen?'), src: 'Staff of Sorceror-Thane Thaurissan',
                opts: [...ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 1 })), { label: tr('Nein'), v: 0, ai: 0 }], k: '32106:do', a }); },
        do: (s, a, v) => { const p = me(s, a.pid); if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0) { p.deck.splice(i, 1); putIntoPlay(s, makeCardInst(v, false, a.pid), a.pid); } } shuffleInPlace(p); } },
    powers: [actPow('thaur', tr('2 Arkan an Ziel-Ally'), { myTurn: true, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Arcane', { ability: false }); } })] };
// Queen Azshara's Dressing Gown: wird ein eigener Elf zerstört, darf er Arkanschaden = seinem ATK an Ziel-Held oder -Ally zufügen (letzter bekannter ATK)
FX[32107] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.wasCtrl === pid && isElf33(sn) && (sn.atkNow || 0) > 0) trig(s, { id: 32107, k: 'ask', a: { pid, n: sn.atkNow, name: sn.name } }); } },
    k: { ask: (s, a) => mayPick(s, a.pid, tr`Queen Azshara's Dressing Gown: ${a.name} fügt ${a.n} Arkanschaden zu?`, "Queen Azshara's Dressing Gown", targetCands(s, a.pid, { char: true }), '32107:do', a),
        do: (s, a, v) => { if (v) dealDamage(s, { src: null, tgt: v, amt: a.n, dt: 'Arcane', srcName: a.name }); } } };
SNAP_EXTRA.push((s, c, sn) => { if (isAllyLike(c)) { sn.atkNow = atkOf(s, c); sn.hpNow = hpOf(s, c); } });   // hpNow: Roguelike-Seelenernte (Schaden über das Leben hinaus)
// Bones of Transformation: eigene Naga-Allies Assault 3; in deinem Zug: [Activate] >>> eigener Ziel-Ally ist in diesem Zug auch ein Naga und fügt nur Frostschaden zu
FX[32108] = { aura: { assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Naga') ? 3 : 0 },
    powers: [actPow('bones', tr('Eigener Ally wird Naga, Frostschaden'), { myTurn: true, slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }),
        resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'addType', t: 'Naga', turn: s.turn }); addTM(t, { k: 'dtAs', dt: 'Frost', turn: s.turn }); addTM(t, { k: 'frost33', turn: s.turn }); } })] };
DMG_PRE.push((s, o) => { if (!o.src) return; const c = findCharacter(s, o.src); if (c && hasTM(s, c, 'frost33')) { o.dt = 'Frost'; delete o.dt2; } });
// Highborne Soul Mirror: wird ein eigener Ally zerstört, jeden anderen eigenen Ally mit gleichem Namen zerstören; in deinem Zug: [Activate] >>> Token-Kopie eines eigenen Ziel-Allys
FX[32109] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.wasCtrl === pid && isAllyCard(CARDS[sn.id] || sn)) trig(s, { id: 32109, k: 'same', a: { pid, name: sn.name, uid: sn.uid } }); } },
    k: { same: (s, a) => ownAllies20(s, a.pid, c => c.name === a.name && c.uid !== a.uid).forEach(c => destroy(s, c)) },
    powers: [actPow('mirror', tr('Token-Kopie eines eigenen Allys'), { myTurn: true, slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }),
        resolve: (s, it) => { const t = T1(s, it); if (t) copyAlly26(s, it.pl, t); } })] };
// Snaggle: Assault 1 je anderem eigenen Monster-Helden und -Ally
FX[32110] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid ? partyOf(me(s, sp)).filter(x => x.uid !== src.uid && isMonster22(x) && ctrlOf(s, x) === sp).length : 0 } };
// Soggypaw: Ferocity und Assault 2, solange kein gegnerischer Ally spielbereit ist
const sogOk33 = (s, sp) => !foePids(s, sp).some(o => alliesOf(me(s, o)).some(a => ctrlOf(s, a) === o && !a.exhausted));
FX[32111] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && sogOk33(s, sp) ? 2 : 0, kw: (s, src, sp, c, k) => k === 'ferocity' && c.uid === src.uid && sogOk33(s, sp) } };
// Violet Proto-Drake: (1) weniger je Dragonkin-Farbe unter deinen Dragonkin; andere eigene Dragonkin +2/+2
FX[32112] = { selfCost: (s, pid) => -dkColorCount21(s, pid),
    aura: { atk: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && isDk21(c) ? 2 : 0, hp: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && isDk21(c) ? 2 : 0 } };

// ---------------------------------------------------------------- Worldbreaker Badge
// Band of Bees: dein Held hat Protector; schützt er, darfst du einen 1/1-Bee-Token ins Spiel bringen
FX[32205] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && c.uid === heroOf(s, sp).uid },
    on: { protects: (s, c, d, pid) => { if (d.uid === heroOf(s, pid).uid) trig(s, { id: 32205, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Band of Bees: 1/1-Bee-Token ins Spiel bringen?'), 'Band of Bees', '32205:do', a, true), do: (s, a, v) => { if (v) makeToken(s, 32290, a.pid); } } };
// Band of Secret Names: beim Eintritt oberste Karte eines Ziel-Gegners entfernen, dann alle gleichnamigen aus seinem Deck; verlässt es das Spiel, alle so entfernten zurück ins Deck mischen
FX[32206] = { enter: (s, c, pid) => trig(s, { id: 32206, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => pickOpp22(s, a.pid, 'Band of Secret Names', '32206:opp', a),
        opp: (s, a, v) => { const o = v && me(s, v); if (!o || !deckN(s, o)) return; const top = o.deck.pop(), name = CARDS[top].name; const ids = [top];
            for (let i = o.deck.length - 1; i >= 0; i--) if (CARDS[o.deck[i]].name === name) ids.push(o.deck.splice(i, 1)[0]);
            shuffleInPlace(o); const uids = ids.map(id => { const x = makeCardInst(id, false, o.id); o.removed.push(x); return x.uid; });
            L(s, tr`Band of Secret Names: ${ids.length}× ${name} aus dem Spiel entfernt.`, '', a.pid);
            const r = findCharacter(s, a.uid), list = uids.map(u => ({ u, o: o.id })); if (r) { s.secret33 = s.secret33 || {}; s.secret33[a.uid] = [...(s.secret33[a.uid] || []), ...list]; } else back33(s, list); },
        back: (s, a) => back33(s, a.list) },
    leave: (s, snap) => { const l = s.secret33 && s.secret33[snap.uid]; if (!l) return; delete s.secret33[snap.uid]; pushTrig(s, snap.wasCtrl || snap.owner, 32206, [{ op: 'call', k: '32206:back', a: { list: l } }]); } };
const back33 = (s, list) => { const touched = new Set(); for (const { u, o } of list) { const p = me(s, o); if (!p) continue; const i = p.removed.findIndex(x => x.uid === u); if (i < 0) continue; const x = p.removed.splice(i, 1)[0]; p.deck.push(x.id); touched.add(o); } touched.forEach(o => shuffleInPlace(me(s, o))); };
// Ring of the Battle Anthem: (2) >>> eigene Allies Assault 1 in diesem Zug; Stash: Ziel-Ally Assault 1 in diesem Zug
FX[32207] = fxMix(stash16(tr('Ziel-Ally Assault 1'), pickStash20(32207, tr('Ziel-Ally Assault 1'), (s, a) => targetCands(s, a.pid, { ally: true }), 'sdo')),
    { k: { sdo: (s, a, v) => { const c = v && findCharacter(s, v); if (c) addTM(c, { k: 'assault', v: 1, turn: s.turn }); } },
      powers: [{ key: 'anthem', label: tr('Eigene Allies Assault 1'), cost: 2, resolve: (s, it) => addPE(s, it.pl, { k: 'anthem33' }) }] });
// Twined Band of Flowers: in deinem Zug: [Activate] >>> heilt 1 an jedem eigenen Ally, Held Assault 1 je so geheiltem Schaden
FX[32208] = { powers: [actPow('flowers', tr('Eigene Allies heilen, Held Assault je Heilung'), { myTurn: true,
    resolve: (s, it) => { const h = heroOf(s, it.pl); let n = 0; ownAllies20(s, it.pl).forEach(c => { n += heal(s, h.uid, c.uid, 1) || 0; }); if (n) addTM(h, { k: 'assault', v: n, turn: s.turn }); } })] };
// Bedrock Talisman: (1) weniger je 5 Schaden auf deinem Helden; eigene Allies Protector
FX[32209] = { selfCost: (s, pid) => -Math.floor((heroOf(s, pid).damage || 0) / 5), aura: { kw: (s, src, sp, c, k) => k === 'protector' && isAllyLike(c) && ctrlOf(s, c) === sp } };
// Core of Ripeness: beim Eintritt oberste zwei aufdecken und erschöpft als zusätzliche Ressourcen legen; verlässt es das Spiel, drei eigene Ressourcen zerstören
FX[32210] = { enter: (s, c, pid) => trig(s, { id: 32210, k: 'go', a: { pid } }),
    leave: (s, snap) => { const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, 32210, [{ op: 'call', k: '32210:lose', a: { pid, n: 3 } }]); },
    k: { go: (s, a) => { const p = me(s, a.pid); let ids = a.ids;   // a.ids: nach Warp übrige Karten
            if (!ids) { const n = Math.min(2, p.deck.length); if (!n) return; ids = p.deck.splice(p.deck.length - n, n).reverse();
                L(s, tr`👁 Core of Ripeness: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, a.pid, ids, 'Core of Ripeness');
                if (deckRevealed(s, a.pid, ids, 'Core of Ripeness', { k: '32210:go', a })) return; }
            ids.forEach(id => { const x = makeCardInst(id, false, a.pid); p.resources.push({ card: x, faceUp: false, exhausted: true }); evt(s, 'resEnters', { pid: a.pid, faceUp: false, uid: x.uid, id }); }); },
        lose: (s, a) => { const l = me(s, a.pid).resources.map(r => r.card.uid); if (!l.length || a.n <= 0) return;
            mustPick(s, a.pid, tr`Core of Ripeness: eigene Ressource zerstören (${a.n})`, 'Core of Ripeness', l, '32210:do', a, u => { const r = me(s, a.pid).resources.find(x => x.card.uid === u); return r && r.exhausted ? 1 : 0; }); },
        do: (s, a, v) => { if (v) destroyResource(s, v); if (a.n > 1) q(s, { op: 'call', k: '32210:lose', a: { ...a, n: a.n - 1 } }); } } };
// Fluid Death: eigener Ally fügt einem Helden Kampfschaden zu → depth counter; Held Assault 1 je Zähler
FX[32211] = { on: { dmg: (s, c, d, pid) => { if (!d.combat || !(d.amt > 0)) return; const a = findCharacter(s, d.src), t = findCharacter(s, d.tgt); if (a && isAllyLike(a) && ctrlOf(s, a) === pid && t && t.type === 'Hero') trig(s, { id: 32211, k: 'add', a: { uid: c.uid } }); } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'depth', 1); } },
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? ((src.counters || {}).depth || 0) : 0 } };
// Soul Casket: [Activate], einen Ally abwerfen >>> 2 Schatten an Ziel-Held oder -Ally
const handAllies33 = (s, pid) => me(s, pid).hand.filter(c => isAllyCard(CARDS[c.id] || c)).map(c => c.uid);
FX[32212] = { powers: [actPow('casket', tr('Ally abwerfen: 2 Schatten'), { canUse: (s, pid) => handAllies33(s, pid).length > 0 || tr('Kein Ally auf der Hand'), slots: slotChar(tr('Ziel'), true),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Soul Casket: Ally abwerfen'), 'Soul Casket', handAllies33(s, it.pl), '32212:pay', {}, u => -((me(s, it.pl).hand.find(c => c.uid === u) || {}).cost || 0)),
        resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Shadow', { ability: false }); } })],
    k: { pay: (s, a, v) => { if (!v) return abortPrep(s, tr('Keine Karte')); EK.discardDo(s, {}, v); finishPrep(s); } } };
// Ring of the Battle Anthem: Spieler-Effekt Assault 1 für eigene Allies
ASSAULT_EXTRA.push((s, c) => { if (!s.pe || !s.pe.length || !isAllyLike(c)) return 0; const cp = ctrlOf(s, c); return cp ? pes(s, cp, 'anthem33').length : 0; });

// ---------------------------------------------------------------- Winter Veil 2011
// Spirit of Winter Veil: zu Beginn des Zuges jedes Spielers darf er zwei Karten ziehen; jeder Spieler darf je Zug bis zu zwei zusätzliche Ressourcen legen
FX[32301] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid && me(s, d.pid)) trig(s, { id: 32301, k: 'ask', a: { pid: d.pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Spirit of Winter Veil: zwei Karten ziehen?'), 'Spirit of Winter Veil', '32301:do', a, true), do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 2); } },
    aura: { resAllow: () => 2 } };
// The Greench: Smash; beim Eintritt und beim Angriff: Karte aus dem Deck eines Ziel-Gegners suchen und aus dem Spiel entfernen
const greench33 = (s, a) => pickOpp22(s, a.pid, 'The Greench', '32302:opp', a);
FX[32302] = { enter: (s, c, pid) => trig(s, { id: 32302, k: 'go', a: { pid } }), on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 32302, k: 'go', a: { pid } }); } },
    aura: { kw: (s, src, sp, c, k) => k === 'smash' && c.uid === src.uid },
    k: { go: greench33, opp: (s, a, v) => { const o = v && me(s, v); if (!o || !o.deck.length) return; s._hidden = true; const ids = [...new Set(o.deck)];
            ask(s, { pid: a.pid, prompt: tr('The Greench: Karte aus dem gegnerischen Deck entfernen'), src: 'The Greench', opts: ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })), k: '32302:do', a: { ...a, opp: v } }); },
        do: (s, a, v) => { const o = me(s, a.opp), i = o.deck.lastIndexOf(v); if (i < 0) return; if (deckLocked(s, o.id)) { shuffleInPlace(o); return; } o.deck.splice(i, 1); o.removed.push(makeCardInst(v, false, o.id)); shuffleInPlace(o); L(s, tr`The Greench: ${CARDS[v].name} aus dem Spiel entfernt.`, '', a.pid); } } };
// Mechanical Greench: Schaden an einem Helden doppelt
FX[32303] = {};
DMG_FINAL.push((s, o, t, src, amt) => src && src.id === 32303 && t && t.type === 'Hero' && amt > 0 ? amt * 2 : amt);
// Clockwork Rocket Bot: beim Eintritt zufälligen anderen Helden oder Ally anvisieren; beide fügen sich gegenseitig Nahkampfschaden = ATK zu
FX[32304] = { enter: (s, c, pid) => trig(s, { id: 32304, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const l = targetCands(s, a.pid, { char: true }).filter(u => u !== a.uid); if (!l.length) return;
        const t = findCharacter(s, l[Math.floor(Math.random() * l.length)]); L(s, tr`Clockwork Rocket Bot zielt auf ${t.name}.`, '', a.pid);
        const n1 = atkOf(s, c), n2 = atkOf(s, t); dealDamage(s, { src: c.uid, tgt: t.uid, amt: n1, dt: 'Melee' }); dealDamage(s, { src: t.uid, tgt: c.uid, amt: n2, dt: 'Melee' }); } } };
// Father Winter's Helper: beim Eintritt entfernt jeder Spieler seine oberste Karte; die Gegner dürfen diese Karten in dieser Partie spielen
FX[32305] = { enter: (s, c, pid) => trig(s, { id: 32305, k: 'go', a: { pid } }),
    k: { go: (s, a) => { for (const p of allPl(s)) { if (p.out || !deckN(s, p)) continue; const x = makeCardInst(p.deck.pop(), false, p.id); p.removed.push(x); L(s, tr`Father Winter's Helper: ${x.name} (${p.hero.name}) aus dem Spiel entfernt.`, '', p.id);
        foePids(s, p.id).forEach(o => addPE(s, o, { k: 'rfgPlayUid', uid: x.uid, until: 'game' })); } } } };
// Merrymaker Chen: beim Eintritt darfst du ansagen → bis zu deinem nächsten Zugbeginn greifen gegnerische Helden und Allies zufällig an und müssen angreifen;
// [Basic] (3), Ansage >>> anderer Ziel-Held oder -Ally +3 ATK und greift in diesem Zug zufällig gegnerische Helden und Allies an
FX[32306] = { enter: (s, c, pid) => trig(s, { id: 32306, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Merrymaker Chen: „Is trouble brewing?“ sagen?'), 'Merrymaker Chen', '32306:say', a, true),
        say: (s, a, v) => { if (!v) return; L(s, 'Merrymaker Chen: "Is trouble brewing?"', '', a.pid); addPE(s, a.pid, { k: 'challenge', untilTurn: s.turn + 1 }); addPE(s, a.pid, { k: 'chen33', untilTurn: s.turn + 1 }); } },
    powers: [{ key: 'chen', label: tr('„You seem a little parched.“: +3 ATK, greift zufällig an'), cost: 3, basic: true, slots: (s, pid, src) => [{ label: tr('Anderes Ziel'), cands: targetCands(s, pid, { char: true }).filter(u => u !== src.uid), harm: false }],
        resolve: (s, it) => { const t = T1(s, it); if (!t) return; L(s, 'Merrymaker Chen: "You seem a little parched."', '', it.pl); addTM(t, { k: 'atk', v: 3, turn: s.turn }); addTM(t, { k: 'rnd33', turn: s.turn }); } }] };
ATTACK_RANDOM.push((s, att) => { if (hasTM(s, att, 'rnd33')) return true; if (!s.pe || !s.pe.length) return false; const pid = ctrlOf(s, att); return !!pid && pes(s, null, 'chen33').some(m => isFoePid(s, m.pid, pid)); });
// Crashin' Thrashin' Racer Controller: zu deinem Zugbeginn 1/1-Racer mit Ferocity; Racer fügt gegnerischem Helden Kampfschaden zu → credit counter; [Activate], zehn Zähler entfernen >>> Ziel-Held zerstören
FX[32307] = { on: { ...sot33(32307), dmg: (s, c, d, pid) => { if (!d.combat || !(d.amt > 0)) return; const a = findCharacter(s, d.src), t = findCharacter(s, d.tgt);
        if (a && isAllyLike(a) && ctrlOf(s, a) === pid && hasType(a, 'Racer') && t && t.type === 'Hero' && isFoePid(s, pid, ctrlOf(s, t))) trig(s, { id: 32307, k: 'credit', a: { uid: c.uid } }); } },
    k: { sot: (s, a) => makeToken(s, 32390, a.pid), credit: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'credit', 1); } },
    powers: [actPow('racer', tr('Zehn credit counters: Ziel-Held zerstören'), { canUse: (s, pid, src) => ((src.counters || {}).credit || 0) >= 10 || tr('Weniger als zehn credit counters'),
        selfCost: (s, it, src) => removeCounter(s, src, 'credit', 10), slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }],
        resolve: (s, it) => { const t = T1(s, it); if (t) destroyHero33(s, t); } })] };
// Held zerstören: Schaden bis zur Gesundheit (Zerstörung über die Zustandsprüfung, CR 103.1)
const destroyHero33 = (s, h) => { if (!h || h.type !== 'Hero' || isIndestructible(s, h)) return; h.damage = Math.max(h.damage || 0, hpOf(s, h)); L(s, tr`💀 ${h.name} wird zerstört.`, 'log-hit', ctrlOf(s, h)); };
// Jingling Bell: [Activate], Ansage >>> oberste Karte aufdecken; Fähigkeit/Ally/Ausrüstung darf in diesem Zug ohne Kosten gespielt werden
// Jingling Bell: [Activate], Jingle-Geräusch >>> oberste Karte aufdecken; Fähigkeit, Ally oder Ausrüstung darf in diesem Zug ohne Kosten gespielt werden
FX[32308] = { powers: [actPow('bell', tr('Oberste Karte aufdecken (in diesem Zug ohne Kosten spielbar)'), {
    resolve: (s, it) => { const p = me(s, it.pl); L(s, tr('🔔 Kling, kling!'), '', it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1], c = CARDS[id];
        L(s, tr`👁 Jingling Bell: ${c.name}`, '', it.pl); fxReveal(s, it.pl, id, 'Jingling Bell');
        if (deckRevealedTop(s, it.pl, 1, 'Jingling Bell', { k: '32308:pe', a: { pid: it.pl } })) return; FX[32308].k.pe(s, { pid: it.pl, ids: [id] }); } })],
    k: { pe: (s, a) => { const id = a.ids[0], c = id && CARDS[id]; if (c && (c.type === 'Ability' || isAllyCard(c) || isEquip(c))) addPE(s, a.pid, { k: 'bell33', id, n: me(s, a.pid).deck.length }); } } };   // nach Warp: Karte weg
DECKTOP_PLAY.push((s, pid, owner, id) => deckTopMark(s, pid, owner, id, 'bell33') ? { free: true } : null);
// Miniature Winter Veil Tree: [Basic] [Activate] >>> +1-ATK-Zähler auf diese Waffe, ein anderer Ziel-Spieler erhält die Kontrolle über sie
FX[32309] = { powers: [actPow('tree', tr('+1-ATK-Zähler, Gegner erhält die Waffe'), { basic: true, modes: (s, pid) => foePids(s, pid).filter(o => !me(s, o).out).map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: 0 })),
    aiSkip: () => true, resolve: (s, it) => { const w = findCharacter(s, it.src); if (!w) return; addCounter(s, w, 'atk1', 1); if (it.mode) moveEquip(s, w, it.mode); } })] };

// ---------------------------------------------------------------- Holiday
// Winter Garb: (2), [Activate] >>> 0/1-Present-Token ("can't attack"); wird ein eigenes Present zerstört, oberste Karte aufdecken und auf die Hand
FX[32401] = { powers: [actPow('garb', tr('Present-Token ins Spiel bringen'), { cost: 2, resolve: (s, it) => makeToken(s, 32490, it.pl) })],
    on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.wasCtrl === pid && (sn.id === 32490 || (sn.allyTypes || []).includes('Present'))) trig(s, { id: 32401, k: 'draw', a: { pid } }); } },
    k: { draw: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck.pop(); L(s, tr`👁 Winter Garb: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Winter Garb');
            if (deckRevealed(s, a.pid, [id], 'Winter Garb', { k: '32401:put', a })) return; p.hand.push(makeCardInst(id, false, a.pid)); },
        put: (s, a) => a.ids.forEach(id => me(s, a.pid).hand.push(makeCardInst(id, false, a.pid))) } };   // nach Warp: Karte weg
// Winter Veil Disguise Kit: [Activate] >>> eigener Ziel-Ally ist in diesem Zug auch ein Snowman; verteidigt ein eigener Snowman gegen einen Nicht-[Fire]-Charakter, aus dem Kampf entfernen
FX[32402] = { powers: [actPow('kit', tr('Eigener Ally wird Snowman'), { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'addType', t: 'Snowman', turn: s.turn }); } })],
    on: { defends: (s, c, d, pid) => { const b = s.battle; if (!b) return; const df = findCharacter(s, b.def), at = findCharacter(s, b.att);
        if (df && at && isAllyLike(df) && ctrlOf(s, df) === pid && hasType(df, 'Snowman') && !isFireChar33(s, at)) trig(s, { id: 32402, k: 'out', a: { uid: df.uid } }); } },
    k: { out: (s, a) => removeFromCombat(s, a.uid) } };
const isFireChar33 = (s, c) => { if (c.type !== 'Hero') return allyDt(s, c) === 'Fire'; const p = me(s, ctrlOf(s, c)); return !!p && (p.hero.weapons || []).some(w => (auraAny(s, 'wdt', w) || w.dmgType || (w.slot === 'Ranged' ? 'Ranged' : 'Melee')) === 'Fire'); };   // angreifender Held: Schadensart seiner Waffe
// Apothecary Hummel: Resistance gegen die Schadensart jedes gegnerischen Allys
FX[32403] = { aura: { prevent: (s, src, sp, t, from, o, amt) => { if (t.uid !== src.uid || resistLost(s, t)) return 0;
    const dts = new Set(foePids(s, sp).flatMap(i => alliesOf(me(s, i)).filter(a => ctrlOf(s, a) === i).map(a => allyDt(s, a)))); return [...dts].some(dt => dtHas(o, dt)) ? amt : 0; } } };
// Big Love Rocket: [Basic] (1) [Activate], oberste Karte aufdecken >>> Location oder Quest: anderer eigener Ziel-Ally wird spielbereit und hat +2 ATK
FX[32404] = { powers: [actPow('rocket', tr('Oberste Karte aufdecken: Ally bereit, +2 ATK'), { cost: 1, basic: true, canUse: (s, pid) => me(s, pid).deck.length > 0 || tr('Deck leer'),
        slots: (s, pid, src) => [{ label: tr('Anderer eigener Ziel-Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }).filter(u => u !== src.uid), harm: false }],
        selfCost: (s, it) => { const p = me(s, it.pl), id = p.deck[p.deck.length - 1]; it.extra = it.extra || {}; it.extra.rev33 = id; L(s, tr`👁 Big Love Rocket: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.pl, id, 'Big Love Rocket'); },
        resolve: (s, it) => { const id = (it.extra || {}).rev33, c = CARDS[id]; if (!c || (c.type !== 'Location' && c.type !== 'Quest')) return; const t = T1(s, it); if (!t) return; readyCard(s, t); addTM(t, { k: 'atk', v: 2, turn: s.turn }); } })] };
// Krazal the Eggregator: "When this ally is revealed from your deck"
// revealed: von deckRevealed (engine.js) gerufen, solange die Karte aus dem Deck aufgedeckt ist (CR 703.3a) → ausgelöster Effekt auf die Kette
FX[32405] = { revealed: (s, pid) => pushTrig(s, pid, 32405, [{ op: 'trig', id: 32405, k: 'go', a: { pid } }]), k: { go: (s, a) => makeToken(s, 32491, a.pid) } };
// Spring Rabbit: (1), diesen und einen anderen eigenen Rabbit erschöpfen >>> 1/1-Bunny-Egg-Token
const rabbits33 = (s, pid, src) => ownAllies20(s, pid, c => c.uid !== src.uid && hasType(c, 'Rabbit') && !isExhausted(s, c) && !cantExhaust(s, c)).map(c => c.uid);
FX[32406] = { powers: [{ key: 'egg', label: tr('Zwei Rabbits erschöpfen: Bunny-Egg-Token'), cost: 1, canUse: (s, pid, src) => (!isExhausted(s, src) && !cantExhaust(s, src) && rabbits33(s, pid, src).length > 0) || tr('Kein zweiter spielbereiter Rabbit'),
        payExtra: (s, it, src) => mustPick(s, it.pl, tr('Spring Rabbit: anderen Rabbit erschöpfen'), 'Spring Rabbit', rabbits33(s, it.pl, src), '32406:pay', { uid: src.uid }),
        resolve: (s, it) => makeToken(s, 32492, it.pl) }],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v), me0 = findCharacter(s, a.uid); if (!c || !me0) return abortPrep(s, tr('Keine Karte')); exhaust(s, me0); exhaust(s, c); finishPrep(s); } } };
// Ahune the Frost Lord: beim Eintritt 1 Frost an jeden gegnerischen Helden und Ally je Frost-/[Frost]-Karte, die du kontrollierst (Ahune eingeschlossen)
const isFrostCard33 = (s, c) => { const d = CARDS[c.id] || c; return (c.type === 'Ally' && allyDt(s, c) === 'Frost') || d.atkType === 'Frost' || d.dmgType === 'Frost' || d.talent === 'Frost' || hasType(c, 'Frost') || /\bFrost\b/.test((OCR[c.id] || [''])[0].split(',')[0]); };
FX[32407] = { enter: (s, c, pid) => trig(s, { id: 32407, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const n = cardsInPlayOf(s, me(s, a.pid)).filter(c => isFrostCard33(s, c)).length; if (!n) return; const src = findCharacter(s, a.uid);
        for (const o of foePids(s, a.pid)) { const p = me(s, o); if (p.out) continue; [p.hero, ...alliesOf(p).filter(x => ctrlOf(s, x) === o)].forEach(t => dealDamage(s, { src: src ? src.uid : null, tgt: t.uid, amt: n, dt: 'Frost' })); } } } };
// Searing Scorchling: Ferocity; wird er zerstört, darf er 2 Feuer an Ziel-Helden zufügen
FX[32408] = {};
onEvt('died', (s, d) => { const sn = d.snap; if (sn && sn.id === 32408 && sn.wasCtrl) pushTrig(s, sn.wasCtrl, 32408, [{ op: 'call', k: '32408:ask', a: { pid: sn.wasCtrl } }]); });
FX[32408].k = { ask: (s, a) => mayPick(s, a.pid, tr('Searing Scorchling: 2 Feuer an Ziel-Helden?'), 'Searing Scorchling', targetCands(s, a.pid, { hero: true }), '32408:do', a),
    do: (s, a, v) => { if (v) dealDamage(s, { src: null, tgt: v, amt: 2, dt: 'Fire', srcName: 'Searing Scorchling' }); } };
// Swift Brewfest Ram: legst du eine Ressource offen, zufällig: jeder Spieler zieht eine Karte oder jeder Spieler wirft eine Karte ab
FX[32409] = { on: { resEnters: (s, c, d, pid) => { if (d.pid === pid && d.faceUp) trig(s, { id: 32409, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const draw = Math.random() < 0.5; L(s, draw ? tr('Swift Brewfest Ram: Jeder Spieler zieht eine Karte.') : tr('Swift Brewfest Ram: Jeder Spieler wirft eine Karte ab.'), '', a.pid);
        allPl(s).filter(p => !p.out).forEach(p => draw ? drawCards(s, p, 1) : q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: 1, src: 'Swift Brewfest Ram' } })); } } };
// Wolpertinger: wird er zerstört, deinen Helden zerstören
onEvt('died', (s, d) => { const sn = d.snap; if (sn && sn.id === 32410 && sn.wasCtrl) pushTrig(s, sn.wasCtrl, 32410, [{ op: 'call', k: '32410:die', a: { pid: sn.wasCtrl } }]); });
FX[32410] = { k: { die: (s, a) => { const p = me(s, a.pid); if (p && !p.out) destroyHero33(s, p.hero); } } };
// The Horseman's Horrific Helm: würde sie Schaden verhindern, darfst du lachen → sie verhindert allen Schaden (immer gewählt – nur Vorteil)
FX[32411] = {};
ARMOR_PV_MODS.push((s, x, st) => x.id === 32411 ? st.amt : 0);
// Sinister Squashling: zu deinem Zugbeginn oberste Karte aufdecken; Fähigkeit, Ally oder Ausrüstung → +ATK = deren Kosten in diesem Zug
FX[32412] = { on: sot33(32412), k: { sot: (s, a) => { const p = me(s, a.pid), c = findCharacter(s, a.uid); if (!p.deck.length || !c) return; const id = p.deck[p.deck.length - 1], d = CARDS[id];
    L(s, tr`👁 Sinister Squashling: ${d.name}`, '', a.pid); fxReveal(s, a.pid, id, 'Sinister Squashling');
    if (deckRevealedTop(s, a.pid, 1, 'Sinister Squashling', { k: '32412:atk', a: { ...a, id } })) return; FX[32412].k.atk(s, { ...a, id }); },
    atk: (s, a) => { const c = findCharacter(s, a.uid), d = CARDS[a.id]; if (!c) return;   // aufgedeckte Karte (auch nach Warp)
    if ((d.type === 'Ability' || isAllyCard(d) || isEquip(d)) && (d.cost || 0) > 0) addTM(c, { k: 'atk', v: d.cost, turn: s.turn }); } } };
