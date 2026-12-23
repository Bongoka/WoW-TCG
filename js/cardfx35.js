// ============================================================================
// VERHALTEN – Caverns Treasure (Set caverns treasure, Karten-IDs 34001–34070)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_caverns_treasure.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    34501: { id: 34501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Ghoulish Epidemic
    34502: { id: 34502, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Aessina's Boon, March of the Treants
    34503: { id: 34503, name: "Earth Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Earth Elemental", allyTypes: ["Earth","Elemental"], text: "", isToken: true },   // Raging Earth Elemental Totem
    34504: { id: 34504, name: "Guardian Spirit", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Holy', faction: 'Neutral', race: "Guardian Spirit", allyTypes: ["Guardian","Spirit"], text: "Protector", protector: true, isToken: true },   // Hammer of Atonement
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[34027] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }, { label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: false }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Nature'); } { const t = T1(s, it, 1); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } } };   // Earthen Burst: Your hero deals 2 nature damage to target ally. Target ally has +2 ATK


// ============================================================================ Handarbeit Caverns of Time Treasure
// Texte von den Scans (docs/wow_ocr_cot.txt, keine Card Reference). Regelnummern nach docs/wow_cr_v7.4.txt.
const TOK35 = { ghoul: 34501, treant: 34502, earth: 34503, spirit: 34504 };
const tok35 = (s, pid, kind, n = 1) => { for (let i = 0; i < n; i++) makeToken(s, TOK35[kind], pid); };
const sot35 = id => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });
const ownAlly35 = (s, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp;
const foeAlly35 = (s, sp, c) => { if (!isAllyLike(c)) return false; const p = ctrlOf(s, c); return !!p && isFoePid(s, sp, p); };
const playerOpts35 = (s, pid, foesOnly) => livePids(s).filter(i => !foesOnly || isFoePid(s, pid, i)).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: isFoePid(s, pid, i) ? 2 : 0, plFoe: isFoePid(s, pid, i), plSelf: i === pid }));
// Karte aus dem Friedhof aus dem Spiel entfernen; liefert die Karte (oder null)
const gyRfg35 = (s, uid) => { const l = gyCard(s, uid); if (!l || gyLocked(s, l.pid)) return null; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); (p.removed = p.removed || []).push(l.c); return l.c; };
// "+1 [DEF] counter" = Zähler 'def' (defOf), "+1 ATK counter" auf Waffen = 'atk1' (weaponAtk)
const defCnt35 = c => ((c && c.counters) || {}).def || 0;
// Rüstung mit zwei +1 [DEF]-Zählern und "[Basic] Remove a +1 [DEF] counter from this armor >>> …" (Breastplate, Greaves, Belt, Robes)
const armorPow35 = (key, label, o) => ({ enterCounters: { def: 2 }, powers: [{ key, label, basic: true,
    canUse: (s, pid, src) => defCnt35(src) > 0 || tr('Kein +1 [DEF]-Zähler'), selfCost: (s, it, src) => { removeCounter(s, src, 'def', 1); }, ...o }] });
// Ally-/Waffen-ATK einer Schadensart ("[Fire] card", "[Shadow] ally")
const dtAtk35 = (s, c) => isAllyLike(c) ? atkOf(s, c, {}) : c.type === 'Weapon' ? weaponAtk(s, c, {}) : 0;
const dtCards35 = (s, pid, dt) => [...alliesOf(me(s, pid)).filter(a => ctrlOf(s, a) === pid && (allyDt(s, a) === dt)), ...me(s, pid).hero.weapons.filter(w => w.dmgType === dt || (!w.dmgType && dt === 'Melee' && w.slot === 'Melee'))];
const dtAllies35 = (s, pid, dt) => alliesOf(me(s, pid)).filter(a => ctrlOf(s, a) === pid && allyDt(s, a) === dt).length;
// Unity: "While you control three or more Human allies" (CR-Glossar Unity)
const unity35 = (s, pid) => alliesOf(me(s, pid)).filter(a => ctrlOf(s, a) === pid && hasType(a, 'Human')).length >= 3;

// ---------------------------------------------------------------- Death Knight
// Dark Dissolution: bis zu je eine Fähigkeit, einen Ally, eine Ausrüstung aus dem Friedhof des Ziel-Gegners entfernen;
// Schatten an bis zu einen Ziel-Ally (Kosten des Allys), Heilung am eigenen Helden (Kosten der Fähigkeit), Schatten an bis zu einen Ziel-Helden (Kosten der Ausrüstung)
FX[34001] = { modes: (s, pid) => playerOpts35(s, pid, true),
    slots: (s, pid) => [{ label: tr('Bis zu ein Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: true },
        { label: tr('Bis zu ein Ziel-Held'), cands: targetCands(s, pid, { hero: true }), min: 0, max: 1, harm: true }],
    resolve: (s, it) => q(s, { op: 'call', k: '34001:pick', a: { pid: it.pl, opp: it.mode, ally: T(it, 0)[0] || null, hero: T(it, 1)[0] || null, uid: it.card.uid, step: 0, cost: {} } }),
    k: { pick: (s, a) => {
            const kinds = ['Ability', 'Ally', 'Equipment'], kind = kinds[a.step]; if (!kind) return FX[34001].k.fin(s, a);
            const o = me(s, a.opp); const l = o && !gyLocked(s, a.opp) ? o.graveyard.filter(c => kind === 'Equipment' ? isEquip(CARDS[c.id] || c) : kind === 'Ally' ? isAllyCard(CARDS[c.id] || c) : (CARDS[c.id] || c).type === 'Ability').map(c => c.uid) : [];
            const nx = { ...a, step: a.step + 1 };
            if (!l.length) return q(s, { op: 'call', k: '34001:pick', a: nx });
            const lbl = kind === 'Ability' ? tr('Fähigkeit') : kind === 'Ally' ? tr('Ally') : tr('Ausrüstung');
            mayPick(s, a.pid, tr`Dark Dissolution: ${lbl} aus dem Friedhof entfernen?`, 'Dark Dissolution', l, '34001:rm', { ...nx, kind }, u => (gyCard(s, u).c.cost || 0)); },
        rm: (s, a, v) => { const c = v && gyRfg35(s, v); const cost = { ...a.cost }; if (c) { cost[a.kind] = c.cost || 0; L(s, tr`Dark Dissolution: ${c.name} wird aus dem Spiel entfernt.`, '', a.pid); }
            q(s, { op: 'call', k: '34001:pick', a: { ...a, cost } }); },
        fin: (s, a) => { const o = { abilityId: 34001, abilityUid: a.uid };
            if (a.cost.Ally > 0 && a.ally && findCharacter(s, a.ally)) heroDmg(s, a.pid, a.ally, a.cost.Ally, 'Shadow', o);
            if (a.cost.Ability > 0) heroHeal(s, a.pid, heroOf(s, a.pid).uid, a.cost.Ability);
            if (a.cost.Equipment > 0 && a.hero && findCharacter(s, a.hero)) heroDmg(s, a.pid, a.hero, a.cost.Equipment, 'Shadow', o); } } };
// Freeze Out: bis zu drei Ziel-Ressourcen werden im nächsten Bereitmachen-Schritt ihres Controllers nicht bereit
FX[34002] = { slots: (s, pid) => [{ label: tr('Bis zu drei Ziel-Ressourcen'), cands: allResCands(s), min: 1, max: 3, harm: true, ai: u => { const l = locate(s, u); return isFoePid(s, pid, l.pid) ? 3 : -5; } }],
    resolve: (s, it) => T(it).forEach(u => { const l = locate(s, u); if (l && l.zone === 'resource') addTM(l.res.card, { k: 'noReady', once: true }); }) };
// Ghoulish Epidemic: wird in diesem Zug ein Nicht-Token-Ally zerstört, 3/3-Ghoul (ausgelöster Effekt des Spielers)
FX[34003] = { resolve: (s, it) => addPE(s, it.pl, { k: 'ghoul35' }), k: { tok: (s, a) => tok35(s, a.pid, 'ghoul') } };
onEvt('died', (s, d) => { if (!s.pe || !s.pe.length) return; const sn = d.snap; if (!sn || sn.isToken || !isAllyLike(sn)) return;
    pes(s, null, 'ghoul35').forEach(m => { if (!me(s, m.pid).out) pushTrig(s, m.pid, 34003, [{ op: 'call', k: '34003:tok', a: { pid: m.pid } }]); }); });
// Tribulation: zu deinem Zugbeginn legt jeder Gegner je Held und Ally, den er kontrolliert, die oberste Deckkarte in den Friedhof
FX[34004] = { on: sot35(34004), k: { sot: (s, a) => foePids(s, a.pid).forEach(i => { const p = me(s, i); millN(s, i, partyOf(p).filter(c => ctrlOf(s, c) === i).length); }) } };

// ---------------------------------------------------------------- Druid
// Aessina's Boon: an Ziel-Ally, zwei 1/1-Treants; angehängter Ally +1/+1 je Ally, den du kontrollierst
const boon35 = (s, src, sp, c) => c.uid === src.attachedTo ? alliesOf(me(s, sp)).filter(a => ctrlOf(s, a) === sp).length : 0;
FX[34005] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { attachTo16(s, it); tok35(s, it.pl, 'treant', 2); }, aura: { atk: boon35, hp: boon35 } };
// Bad Seed: an Ziel-Ally und erschöpfen; er wird im Bereitmachen-Schritt nicht bereit; zu Beginn des Zuges seines Controllers darf dieser (1) je Ongoing-Fähigkeit
// des Bad-Seed-Controllers zahlen, dann macht er den Ally bereit
const ongoingCount35 = (s, pid) => (me(s, pid).ongoing || []).filter(o => (CARDS[o.id] || o).ongoing).length;
FX[34006] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) { it.attachTo = t.uid; exhaust(s, t); } },
    aura: { noReady: (s, src, sp, c) => c.uid === src.attachedTo },
    on: { startOfTurn: (s, c, d, pid) => { const t = c.attachedTo && findCharacter(s, c.attachedTo); if (t && ctrlOf(s, t) === d.pid) trig(s, { id: 34006, k: 'sot', a: { pid, opp: d.pid, uid: c.uid } }); } },
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid), t = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!t || !t.exhausted || ctrlOf(s, t) !== a.opp) return;
            const n = ongoingCount35(s, a.pid), p = me(s, a.opp); if (getReadyRes(p) < n) return;
            yesNo(s, a.opp, tr`Bad Seed: (${n}) zahlen und ${t.name} bereit machen?`, 'Bad Seed', '34006:pay', { ...a, n, t: t.uid }, n <= 2); },
        pay: (s, a, v) => { const t = v && findCharacter(s, a.t), p = me(s, a.opp); if (!t || !payRes(p, a.n)) return; readyCard(s, t); } } };
// March of the Treants: zu deinem Zugbeginn ein 1/1-Treant
FX[34007] = { on: sot35(34007), k: { sot: (s, a) => tok35(s, a.pid, 'treant') } };
// Wild Swipes: dein Held hat Assault 2, solange du eine Form kontrollierst
FX[34008] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && hasForm(s, sp) ? 2 : 0 } };

// ---------------------------------------------------------------- Hunter
// Eruption Trap: Trap; deinen verteidigenden Helden aus dem Kampf entfernen – wenn ja, 4 Feuerschaden an Ziel-Helden
FX[34009] = { alt: TRAP, slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }],
    resolve: (s, it) => { const h = heroOf(s, it.pl); if (!s.battle || !isDefUid(s, h.uid)) return; removeFromCombat(s, h.uid); if (s.battle && isDefUid(s, h.uid)) return;
        const t = T(it)[0]; if (t && findCharacter(s, t)) heroDmg(s, it.pl, t, 4, 'Fire'); } };
// Hunting Preparations: bis zu drei offene eigene Ressourcen bereit machen (keine Ziele)
const huntRes35 = (s, pid) => me(s, pid).resources.filter(r => r.faceUp && r.exhausted && !READY_BLOCK.some(f => f(s, r.card)));
FX[34010] = { resolve: (s, it) => q(s, { op: 'call', k: '34010:pick', a: { pid: it.pl, n: 3 } }),
    k: { pick: (s, a) => { const l = huntRes35(s, a.pid); if (a.n <= 0 || !l.length) return; if (l.length <= a.n) { l.forEach(r => { r.exhausted = false; }); return; }
            mustPick(s, a.pid, tr`Hunting Preparations: offene Ressource bereit machen (noch ${a.n})`, 'Hunting Preparations', l.map(r => r.card.uid), '34010:do', a, u => (locate(s, u).c.type === 'Location' ? 2 : 1)); },
        do: (s, a, v) => { const l = v && locate(s, v); if (l && l.zone === 'resource' && l.res.faceUp) l.res.exhausted = false; q(s, { op: 'call', k: '34010:pick', a: { ...a, n: a.n - 1 } }); } } };
// Salvo: je 4 Fernkampfschaden an bis zu drei Ziel-Helden und/oder -Allies
FX[34011] = { slots: (s, pid) => [{ label: tr('Bis zu 3 Ziele (je 4 Fernkampf)'), cands: targetCands(s, pid, CH), min: 1, max: 3, harm: true }],
    resolve: (s, it) => T(it).forEach(u => heroDmg(s, it.pl, u, 4, 'Ranged')) };

// ---------------------------------------------------------------- Mage
// Arcane Enlightenment: spielst du eine Fähigkeit, knowledge counter; ab 15 darfst du Fähigkeiten aus deinem Friedhof spielen
FX[34012] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability' && d.card.uid !== c.uid) trig(s, { id: 34012, k: 'add', a: { uid: c.uid } }); } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'knowledge', 1); } },
    aura: { playFromGy: (s, src, sp, pid, card, ownerPid) => pid === sp && (ownerPid === undefined || ownerPid === sp) && card && card.type === 'Ability' && (((src.counters || {}).knowledge || 0) >= 15) } };
// Icy Impediment: gegnerische Ausrüstung kann sich nur erschöpfen, wenn ihr Controller (1) zahlt (EXHAUST_TAX, wie Wyvern Sting)
EXHAUST_TAX.push((s, c) => { if (!c || !isEquip(c)) return 0; const pid = ctrlOf(s, c); if (!pid) return 0; let n = 0;
    for (const p of allPl(s)) if (isFoePid(s, p.id, pid)) for (const o of p.ongoing) if (o.id === 34013 && !o.attachedTo && active(s, o)) n++; return n; });
FX[34013] = {};
// Reverse Polarity: Ziel-[Instant]-Fähigkeit unterbrechen
FX[34014] = { slots: (s, pid) => [{ label: tr('[Instant]-Fähigkeit auf der Kette'), cands: (s.chain || []).filter(it => it.kind === 'card' && it.card.type === 'Ability' && (CARDS[it.card.id] || it.card).instant).map(it => it.card.uid), harm: true, ai: () => 5 }],
    resolve: (s, it) => { const u = T(it)[0]; const t = s.chain.find(x => x.card && x.card.uid === u); if (t) t.interrupted = true; } };
// Swirling Flames: in diesem Zug hat dein Held "[Basic] (1) >>> Your hero deals 1 fire damage to target hero or ally."
FX[34015] = { resolve: (s, it) => addPE(s, it.pl, { k: 'swirl35' }) };
FX_GRANT.swirl35 = { label: tr('(1): 1 Feuerschaden an Ziel-Held oder -Ally (Swirling Flames)'), cost: 1, basic: true, slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (t && findCharacter(s, t)) heroDmg(s, it.pl, t, 1, 'Fire', { ability: false }); } };
HERO_GRANTS.push((s, src) => src.type === 'Hero' && s.pe && s.pe.length && pes(s, ctrlOf(s, src), 'swirl35').length ? ['swirl35'] : []);

// ---------------------------------------------------------------- Paladin
// Bolster: zwei +1 [DEF]-Zähler auf Ziel-Rüstung
FX[34016] = { slots: (s, pid) => [{ label: tr('Ziel-Rüstung'), cands: targetCands(s, pid, { armor: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addCounter(s, t, 'def', 2); } };
// Guardian's Shield: nicht tödlichen Schaden an eigenen Allies verhindern (wie Gladiator's Aegis)
FX[34017] = { aura: { prevent: (s, src, sp, t, from, o, amt) => isAllyLike(t) && ctrlOf(s, t) === sp && amt > 0 && (t.damage || 0) + amt < hpOf(s, t) ? amt : 0 } };
// Hand of Retribution: an eigenen Ziel-Ally; erhält er Schaden, fügt er der Quelle unverhinderbaren Heiligschaden in Höhe seiner ATK zu
FX[34018] = { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    on: { damaged: (s, c, d, pid) => { if (c.attachedTo && d.tgt === c.attachedTo && d.amt > 0 && d.src) trig(s, { id: 34018, k: 'hit', a: { pid, uid: c.attachedTo, src: d.src } }); } },
    k: { hit: (s, a) => { const t = findCharacter(s, a.uid), src = findCharacter(s, a.src); if (!t || !src || !isInPlayZone((locate(s, src.uid) || {}).zone)) return; const n = atkOf(s, t, {});
        if (n > 0) dealDamage(s, { src: t.uid, tgt: src.uid, amt: n, dt: 'Holy', unprev: true }); } } };
// Light's Embrace: Ziel-Ally aus deinem Friedhof auf die Hand; dein Held heilt Schaden in Höhe seiner Kosten
FX[34019] = { slots: (s, pid) => [{ label: tr('Ally aus deinem Friedhof'), cands: gyAllyMine(s, pid), harm: false, ai: u => gyCard(s, u).c.cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (!l) return; const cost = l.c.cost || 0; fromGyToHand(s, u); if (gyCard(s, u)) return; heroHeal(s, it.pl, heroOf(s, it.pl).uid, cost); } };

// ---------------------------------------------------------------- Priest
// Mass Revival: bis zu drei Ziel-Allies aus deinem Friedhof auf die Hand
FX[34020] = { slots: (s, pid) => [{ label: tr('Bis zu drei Allies in deinem Friedhof'), cands: gyAllyMine(s, pid), min: 0, max: 3, harm: false, ai: u => gyCard(s, u).c.cost || 0 }],
    resolve: (s, it) => T(it).forEach(u => { if (gyCard(s, u)) fromGyToHand(s, u); }) };
// Pacify: an Ziel-Ally; du kontrollierst ihn; er kann nicht angreifen (Kontrolle wie Twist of Faith)
FX[34021] = { slots: slotAlly(tr('Ziel-Ally'), true), aiSkip: (s, pid, c, o) => { const t = o.targets && o.targets[0] && findCharacter(s, o.targets[0][0]); return !t || ctrlOf(s, t) === pid; },
    resolve: (s, it) => { const t = T(it)[0]; if (t) it.attachTo = t; },
    entered: (s, c, pid) => { const t = findCharacter(s, c.attachedTo); if (t) { c.counters = c.counters || {}; c.counters.mcFrom = ctrlOf(s, t); changeControl(s, t, pid); } },
    leave: FX[81].leave, aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.attachedTo } };
// Psychic Duress: an Ziel-Helden mit drei coercion counters; zu deinem Zugbeginn darf dessen Controller eine Karte abwerfen (dann ein Zähler weniger),
// sonst 1 Schattenschaden je Zähler an diesen Helden
FX[34022] = { slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }], resolve: attachTo16,
    entered: (s, c) => { c.counters = { ...(c.counters || {}), coercion: 3 }; }, on: sot35(34022),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h) return; const opp = ctrlOf(s, h), p = me(s, opp), n = (c.counters || {}).coercion || 0;
            const opts = p.hand.map(x => ({ label: tr`${x.name} abwerfen`, v: x.uid, card: x.id, ai: 2 * n - cardHandValue(s, p, x) }));
            if (!opts.length) return FX[34022].k.do(s, { ...a, h: h.uid }, null);
            opts.push({ label: tr`Nicht abwerfen (${n} Schattenschaden)`, v: 0, ai: 0 });
            ask(s, { pid: opp, prompt: tr`Psychic Duress: Karte abwerfen oder ${n} Schattenschaden?`, src: 'Psychic Duress', opts, k: '34022:do', a: { ...a, h: h.uid } }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v) { EK.discardDo(s, {}, v); if (c) removeCounter(s, c, 'coercion', 1); return; }
            const n = c ? (c.counters || {}).coercion || 0 : 0; if (n > 0 && findCharacter(s, a.h)) heroDmg(s, a.pid, a.h, n, 'Shadow', { abilityId: 34022, abilityUid: a.uid }); } } };

// ---------------------------------------------------------------- Rogue
// Brazen Theft: nur, wenn dein Held in diesem Zug einem gegnerischen Helden Kampfschaden zugefügt hat; Hand des Ziel-Spielers ansehen, eine Karte wählen, er wirft sie ab
FX[34024] = { canPlay: (s, pid) => (s.pe && pes(s, pid, 'heroCombatHero').length > 0) || tr('Dein Held hat in diesem Zug keinem gegnerischen Helden Kampfschaden zugefügt'),
    modes: (s, pid) => playerOpts35(s, pid, false),
    resolve: (s, it) => { const v = it.mode, p = v && me(s, v); if (!p || !p.hand.length) return; if (v !== it.pl) showHand(s, it.pl, v, 'Brazen Theft');
        ask(s, { pid: it.pl, prompt: tr('Brazen Theft: Karte wählen, die abgeworfen wird'), src: 'Brazen Theft', opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: (c.cost || 0) * (isFoePid(s, it.pl, v) ? 1 : -1) })), k: '34024:do', a: { pid: it.pl } }); },
    k: { do: (s, a, v) => { if (v) EK.discardDo(s, {}, v); } } };
// Dirty Distraction: jeden gegnerischen Ally und jede gegnerische Ausrüstung mit Kosten 4 oder weniger erschöpfen; sie werden im nächsten Bereitmachen-Schritt nicht bereit
FX[34025] = { resolve: (s, it) => foePids(s, it.pl).forEach(i => { const p = me(s, i); [...p.allies, ...p.hero.weapons, ...p.hero.armors].filter(c => ctrlOf(s, c) === i && (c.cost || 0) <= 4).forEach(c => lockNext(s, c.uid)); }) };
// Shadow Strikes: +1 ATK-Zähler auf jede eigene Waffe; Schattenschaden an Ziel = Summe der ATK deiner Nahkampfwaffen
FX[34026] = { slots: slotChar(tr('Ziel-Held oder -Ally'), true),
    resolve: (s, it) => { const ws = me(s, it.pl).hero.weapons; ws.forEach(w => addCounter(s, w, 'atk1', 1)); const n = ws.filter(w => w.slot === 'Melee').reduce((x, w) => x + weaponAtk(s, w, {}), 0);
        const t = T(it)[0]; if (t && n > 0) heroDmg(s, it.pl, t, n, 'Shadow'); } };

// ---------------------------------------------------------------- Shaman
// Flamesoul Weapon: an Ziel-Waffe; sie hat +ATK in Höhe der höchsten ATK unter deinen Allies
// Zusammen mit einem Ally, der die ATK deiner Nahkampfwaffe bekommt (id 6086), rechneten sich beide endlos gegenseitig aus (Absturz):
// während die Ally-ATK für diese Waffe ermittelt wird, zählt Flamesoul Weapon selbst nicht noch einmal mit
let _flame35 = false;
FX[34028] = { slots: (s, pid) => [{ label: tr('Ziel-Waffe'), cands: targetCands(s, pid, { weapon: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }], resolve: attachTo16,
    aura: { watk: (s, src, sp, w) => { if (_flame35 || !w || w.uid !== src.attachedTo) return 0; _flame35 = true;
        try { return Math.max(0, ...alliesOf(me(s, sp)).filter(a => ctrlOf(s, a) === sp).map(a => atkOf(s, a, {}))); } finally { _flame35 = false; } } } };
// Raging Earth Elemental Totem: kommt der Totem ins Spiel, zwei 2/1 Earth Elementals; andere eigene [Melee]-Allies haben Protector
FX[34029] = { enterTrig: (s, c, pid) => trig(s, { id: 34029, k: 'go', a: { pid } }), k: { go: (s, a) => tok35(s, a.pid, 'earth', 2) },
    aura: { kw: (s, src, sp, c, k) => k === 'protector' && c.uid !== src.uid && ownAlly35(s, sp, c) && allyDt(s, c) === 'Melee' } };
// Totemic Infusion: je nach eigenem Totem hat dein Held Spellshield (Air), Mend 4 (Earth), Assault 4 (Fire), Elusive (Water)
FX[34030] = { aura: { kw: (s, src, sp, c, k) => c.uid === heroOf(s, sp).uid && ((k === 'spellshield' && hasTotem(s, sp, 'Air Totem')) || (k === 'elusive' && hasTotem(s, sp, 'Water Totem'))),
    mend: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && hasTotem(s, sp, 'Earth Totem') ? [4] : 0,
    assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && hasTotem(s, sp, 'Fire Totem') ? 4 : 0 } };

// ---------------------------------------------------------------- Warlock
// Darkflame: unverhinderbarer Schattenfeuerschaden (Schatten und Feuer, CR 408.3a) = ATK einer eigenen [Fire]-Karte + ATK einer eigenen [Shadow]-Karte (Wahl)
FX[34031] = { slots: slotChar(tr('Ziel-Held oder -Ally'), true), resolve: (s, it) => q(s, { op: 'call', k: '34031:pick', a: { pid: it.pl, t: T(it)[0], uid: it.card.uid, dt: 'Fire', n: 0 } }),
    k: { pick: (s, a) => { if (!a.dt) return FX[34031].k.fin(s, a); const l = dtCards35(s, a.pid, a.dt), nx = a.dt === 'Fire' ? 'Shadow' : null;
            if (l.length <= 1) return q(s, { op: 'call', k: '34031:pick', a: { ...a, dt: nx, n: a.n + (l.length ? dtAtk35(s, l[0]) : 0) } });
            mustPick(s, a.pid, a.dt === 'Fire' ? tr('Darkflame: [Fire]-Karte wählen') : tr('Darkflame: [Shadow]-Karte wählen'), 'Darkflame', l.map(c => c.uid), '34031:got', { ...a, nx }, u => dtAtk35(s, findCharacter(s, u))); },
        got: (s, a, v) => { const c = v && findCharacter(s, v); q(s, { op: 'call', k: '34031:pick', a: { ...a, dt: a.nx, n: a.n + (c ? dtAtk35(s, c) : 0) } }); },
        fin: (s, a) => { if (a.n > 0 && a.t && findCharacter(s, a.t)) heroDmg(s, a.pid, a.t, a.n, 'Shadow', { dt2: 'Fire', unprev: true, abilityId: 34031, abilityUid: a.uid }); } } };
// Demonic Pact: kommt mit X pact counters ins Spiel; zu deinem Zugbeginn 1 Schaden auf deinen Helden, Karte ziehen, Zähler entfernen; ohne Zähler zerstören
FX[34032] = { xRange: (s, pid) => ({ min: 0, max: Math.max(0, getReadyRes(me(s, pid))) }), resolve: (s, it) => { it.card.pact35 = it.x || 0; },
    entered: (s, c) => { c.counters = { ...(c.counters || {}), pact: c.pact35 || 0 }; }, on: sot35(34032),
    k: { sot: (s, a) => { putDamage(s, heroOf(s, a.pid), 1); drawCards(s, me(s, a.pid), 1); const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, 'pact', 1); if (!((c.counters || {}).pact > 0)) destroy(s, c); } } };
// Soul Binding: an Ziel-Ally +2/+2; würde er Schattenschaden zufügen, doppelt so viel (Ersatzeffekt, CR 716.1b: aura.dmgDbl)
FX[34033] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16,
    aura: { ...attachAura(2, 2), dmgDbl: (s, src, sp, from, t, o) => from && from.uid === src.attachedTo && dtHas(o, 'Shadow') ? 1 : 0 } };
// Spy of Kilrogg: Karte benennen, Ziel-Gegner zeigt seine Hand; ist sie darin, 5 Schattenschaden an seinen Helden und du ziehst eine Karte
FX[34034] = { modes: (s, pid) => playerOpts35(s, pid, true),
    resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Spy of Kilrogg: Karte benennen'), src: 'Spy of Kilrogg', opts: nameOptions(s, it.pl, c => c.type !== 'Hero'), k: '34034:do', a: { pid: it.pl, opp: it.mode, uid: it.card.uid } }),
    k: { do: (s, a, v) => { const o = me(s, a.opp); if (!o || o.out) return; L(s, tr`Spy of Kilrogg: ${v || '?'} benannt.`, '', a.pid);
        if (o.hand.length) { showHand(s, a.pid, a.opp, 'Spy of Kilrogg'); fxReveal(s, a.opp, o.hand.map(c => c.id), 'Spy of Kilrogg'); }
        if (v && o.hand.some(c => c.name === v)) { heroDmg(s, a.pid, heroOf(s, a.opp).uid, 5, 'Shadow', { abilityId: 34034, abilityUid: a.uid }); drawCards(s, me(s, a.pid), 1); } } } };

// ---------------------------------------------------------------- Warrior
// Get Down!: eine eigene Ziel-Rüstung kann in diesem Zug Schaden an deinen Allies verhindern (ALLY_ARMOR, wie Bulwark of the Amani Empire)
FX[34035] = { slots: (s, pid) => [{ label: tr('Eigene Ziel-Rüstung'), cands: targetCands(s, pid, { armor: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'getDown35', turn: s.turn }); } };
ALLY_ARMOR.push((s, t) => { const pid = ctrlOf(s, t); if (!pid) return null; const l = me(s, pid).hero.armors.filter(a => hasTM(s, a, 'getDown35')); return l.length ? (a => l.includes(a)) : null; });
// Grievous Wounds: Schaden auf jedem gegnerischen Ally verdoppeln (Schaden "put", wie Barnathrum)
FX[34036] = { resolve: (s, it) => opposingChars(s, it.pl, true).forEach(a => { if (a.damage > 0) putDamage(s, a, a.damage); }) };
// Shattering Strike: Ziel-Rüstung oder -Gegenstand zerstören
FX[34037] = { slots: (s, pid) => [{ label: tr('Ziel-Rüstung oder -Gegenstand'), cands: targetCands(s, pid, { equipment: true, filter: c => c.type === 'Armor' || c.type === 'Item' }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } };
// Veteran's Tactics: an Ziel-Rüstung oder -Waffe: Waffe +3 ATK, Rüstung +3 [DEF]; [Basic] (2) >>> an eine andere Ziel-Rüstung oder -Waffe umhängen
const vetCands35 = (s, pid, not) => targetCands(s, pid, { equipment: true, filter: c => (c.type === 'Armor' || c.type === 'Weapon') && c.uid !== not });
FX[34038] = { slots: (s, pid) => [{ label: tr('Ziel-Rüstung oder -Waffe'), cands: vetCands35(s, pid), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }], resolve: attachTo16,
    aura: { watk: (s, src, sp, w) => w && w.uid === src.attachedTo ? 3 : 0, def: (s, src, sp, a) => a.uid === src.attachedTo && a.type === 'Armor' ? 3 : 0 },
    powers: [{ key: 'vet', label: tr('An andere Rüstung oder Waffe umhängen'), cost: 2, basic: true,
        slots: (s, pid, src) => [{ label: tr('Andere Ziel-Rüstung oder -Waffe'), cands: vetCands35(s, pid, src && src.attachedTo), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }],
        resolve: (s, it) => { const c = findCharacter(s, it.src), t = T1(s, it); if (c && t && t.uid !== c.attachedTo) { c.attachedTo = t.uid; L(s, tr`Veteran's Tactics hängt jetzt an ${t.name}.`, '', it.pl); } } }] };

// ---------------------------------------------------------------- Allianz-Allies
// Alex Iskandar: Unity – gegnerische Allies -1 ATK
FX[34039] = { aura: { atk: (s, src, sp, c) => foeAlly35(s, sp, c) && unity35(s, sp) ? -1 : 0 } };
// Boltaar: Protector; eigene Ausrüstung und Ongoing-Fähigkeiten haben Spellshield
FX[34040] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && (isEquip(c) || (c.type === 'Ability' && !c.isTotem && !!(CARDS[c.id] || c).ongoing)) && ctrlOf(s, c) === sp } };
// High Arcanist Eldrissa: Elusive; beim Eintritt die obersten drei Karten des Ziel-Gegners verdeckt entfernen (nur du darfst sie ansehen);
// (2), eine davon in den Friedhof ihres Besitzers legen >>> Ziel-Karte gleichen Namens unterbrechen
const eldCards35 = (s, c) => (c && c.eld35 || []).map(u => locate(s, u)).filter(l => l && l.zone === 'removed').map(l => l.c);
FX[34041] = { enter: (s, c, pid) => trig(s, { id: 34041, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => pickOpp22(s, a.pid, 'High Arcanist Eldrissa', '34041:rm', a),
        rm: (s, a, v) => { const o = v && me(s, v), c = findCharacter(s, a.uid); if (!o) return; const l = [];
            for (let i = 0; i < 3 && o.deck.length; i++) { const x = makeCardInst(o.deck.pop(), false, o.deckOwner || o.id); x.faceDown = true; (o.removed = o.removed || []).push(x); l.push(x.uid); }
            if (c) c.eld35 = l; s._hidden = true; L(s, tr`High Arcanist Eldrissa: ${l.length} Karte(n) von ${o.hero.name} verdeckt entfernt.`, '', a.pid);
            if (l.length && s.real && isHuman(s, a.pid)) fxReveal(s, a.pid, l.map(u => locate(s, u).c.id), 'High Arcanist Eldrissa', 'look'); } },
    powers: [{ key: 'eld', label: tr('Entfernte Karte in den Friedhof: Karte gleichen Namens unterbrechen'), cost: 2,
        canUse: (s, pid, src) => { const names = eldCards35(s, src).map(x => x.name); return (names.length > 0 && (s.chain || []).some(it => it.kind === 'card' && names.includes(it.card.name))) || tr('Keine Karte gleichen Namens auf der Kette'); },
        slots: (s, pid, src) => { const names = eldCards35(s, src).map(x => x.name); return [{ label: tr('Karte auf der Kette'), cands: (s.chain || []).filter(it => it.kind === 'card' && !it.interrupted && names.includes(it.card.name)).map(it => it.card.uid), harm: true, ai: () => 5 }]; },
        payExtra: (s, it, src) => { const t = (s.chain || []).find(x => x.card && x.card.uid === (it.targets && it.targets[0] && it.targets[0][0])); const l = eldCards35(s, src).filter(x => !t || x.name === t.card.name);
            if (!l.length) return abortPrep(s, tr('Keine entfernte Karte'));
            ask(s, { pid: it.pl, prompt: tr('High Arcanist Eldrissa: entfernte Karte in den Friedhof ihres Besitzers legen'), src: 'High Arcanist Eldrissa', opts: l.map(x => ({ label: x.name, v: x.uid, card: x.id, ai: 1 })), k: '34041:pay', a: {} }); },
        resolve: (s, it) => { const u = T(it)[0]; const t = (s.chain || []).find(x => x.card && x.card.uid === u); if (t && it.extra && t.card.name === it.extra.eld35) t.interrupted = true; } }],
};
FX[34041].k.pay = (s, a, v) => { const it = s.chainPrep; const l = v && locate(s, v); if (!it || !l || l.zone !== 'removed') return abortPrep(s, tr('Keine Karte'));
    const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); delete l.c.faceDown; resetInst(l.c); me(s, l.c.owner || l.pid).graveyard.push(l.c);
    it.extra = { ...(it.extra || {}), eld35: l.c.name }; L(s, tr`High Arcanist Eldrissa: ${l.c.name} in den Friedhof.`, '', it.pl); fxReveal(s, it.pl, l.c.id, 'High Arcanist Eldrissa'); finishPrep(s); };
// Mallory the Maniacal: kommt mit 2 Schaden ins Spiel; unverletzt hat sie Assault 4 und Spellshield
FX[34042] = { enterDamage: 2, aura: { assault: (s, src, sp, c) => c.uid === src.uid && !(c.damage > 0) ? 4 : 0, kw: (s, src, sp, c, k) => k === 'spellshield' && c.uid === src.uid && !(c.damage > 0) } };
// Northshire Guardian: Protector; fügt ihm ein Angreifer Kampfschaden zu, wird dieser im nächsten Bereitmachen-Schritt seines Controllers nicht bereit
FX[34043] = { on: { damaged: (s, c, d, pid) => { if (d.tgt === c.uid && d.combat && d.amt > 0 && d.src && s.battle && s.battle.att === d.src) trig(s, { id: 34043, k: 'go', a: { pid, src: d.src } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.src); if (t) addTM(t, { k: 'noReady', once: true }); } } };
// Nordrassil Scout: beim Eintritt zahlst du (3) weniger für deine nächste Quest in diesem Zug (wie Plainsrunner Marun)
FX[34044] = { enter: (s, c, pid) => trig(s, { id: 34044, k: 'go', a: { pid } }), k: { go: (s, a) => addPE(s, a.pid, { k: 'questLess', v: 3 }) } };
// Rioriel Whitefeather: Haste 2; beim Eintritt heilt er 2 Schaden an Ziel-Held oder -Ally; fügt er einem Helden Schaden zu, darfst du ihn auf die Hand seines Besitzers nehmen
FX[34045] = { ...haste25(2), enter: (s, c, pid) => trig(s, { id: 34045, k: 'heal', a: { pid, uid: c.uid } }),
    on: { damaged: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.amt > 0 && t && t.type === 'Hero') trig(s, { id: 34045, k: 'ret', a: { pid, uid: c.uid } }); } },
    k: { heal: (s, a) => { if (!findCharacter(s, a.uid)) return; const l = targetCands(s, a.pid, CH); if (l.length) mustPick(s, a.pid, tr('Rioriel Whitefeather: Ziel heilt 2 Schaden'), 'Rioriel Whitefeather', l, '34045:do', a, u => { const x = findCharacter(s, u); return (ctrlOf(s, x) === a.pid ? 1 : -1) * Math.min(2, x.damage || 0); }); },
        do: (s, a, v) => { if (v && findCharacter(s, a.uid) && findCharacter(s, v)) heal(s, a.uid, v, 2); },
        ret: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Rioriel Whitefeather auf die Hand zurücknehmen?'), 'Rioriel Whitefeather', '34045:back', a, false); },
        back: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) bounce(s, c); } } };

// ---------------------------------------------------------------- Horde-Allies
// Gor'la Wrathbolt: kann nur Helden angreifen; Bloodrush: Ferocity
FX[34046] = { aura: { atkBlock: (s, src, sp, att, d) => att.uid === src.uid && d.type !== 'Hero', kw: (s, src, sp, c, k) => k === 'ferocity' && c.uid === src.uid && bloodrush25(s, sp) } };
// Katu Lion's-Claw: Tribe – Ziel-Ally +2 ATK und Stealth in diesem Zug
FX[34047] = tribe25(34047, (s, a) => { const l = targetCands(s, a.pid, { ally: true }); if (l.length) mustPick(s, a.pid, tr("Katu Lion's-Claw: Ziel-Ally +2 ATK und Stealth"), "Katu Lion's-Claw", l, '34047:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -2); });
FX[34047].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } };
// Lorraina the Red Harbinger: tritt sie in den Kampf ein (CR 602.3), darf sie 2 Fernkampfschaden an einen Ziel-Angreifer oder -Verteidiger zufügen;
// fügt sie einem Helden oder Ally Schaden zu, darfst du eine eigene Ressource bereit machen
FX[34048] = { on: { defends: (s, c, d, pid) => { if ((d.att === c.uid || d.def === c.uid || isDefUid(s, c.uid)) && s.battle && c.lorr35 !== s.battle.id) { c.lorr35 = s.battle.id; trig(s, { id: 34048, k: 'cmb', a: { pid, uid: c.uid } }); } },
        damaged: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0) trig(s, { id: 34048, k: 'res', a: { pid } }); } },
    k: { cmb: (s, a) => { if (!s.battle || !findCharacter(s, a.uid)) return; const l = targetCands(s, a.pid, { char: true, filter: x => s.battle.att === x.uid || isDefUid(s, x.uid) });
            if (l.length) mayPick(s, a.pid, tr('Lorraina: 2 Fernkampfschaden an Ziel-Angreifer oder -Verteidiger?'), 'Lorraina the Red Harbinger', l, '34048:do', a, u => isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? 2 : -2); },
        do: (s, a, v) => { if (v && findCharacter(s, a.uid) && findCharacter(s, v)) dealDamage(s, { src: a.uid, tgt: v, amt: 2, dt: 'Ranged' }); },
        res: (s, a) => { if (me(s, a.pid).resources.some(r => r.exhausted)) yesNo(s, a.pid, tr('Lorraina: eine eigene Ressource bereit machen?'), 'Lorraina the Red Harbinger', '34048:rd', a, true); },
        rd: (s, a, v) => { if (v) tgtResReady(s, a.pid, 1); } } };
// Razor Hill Lout: (1) >>> diesen Ally aus dem Kampf entfernen
FX[34049] = { powers: [{ key: 'lout', label: tr('Aus dem Kampf entfernen'), cost: 1, canUse: (s, pid, src) => (!!s.battle && (s.battle.att === src.uid || isDefUid(s, src.uid))) || tr('Nicht im Kampf'),
    resolve: (s, it) => { if (findCharacter(s, it.src)) removeFromCombat(s, it.src); } }] };
// Sunhoof Consecrator: bereite eigene Allies +2 ATK und Spellshield
FX[34050] = { aura: { atk: (s, src, sp, c) => ownAlly35(s, sp, c) && !c.exhausted ? 2 : 0, kw: (s, src, sp, c, k) => k === 'spellshield' && ownAlly35(s, sp, c) && !c.exhausted } };
// Torkar the Bloodsworn: Protector; erhält dein Held Kampfschaden, diesen Ally zerstören
FX[34051] = { on: { damaged: (s, c, d, pid) => { if (d.combat && d.amt > 0 && d.tgt === heroOf(s, pid).uid) trig(s, { id: 34051, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } };
// Vorn, Hand of Baine: gegnerische Allies müssen ihn angreifen, wenn möglich; aller Schaden durch Fähigkeiten an ihm wird verhindert
FX[34052] = { aura: { mustAttack: (s, src, sp, c) => foeAlly35(s, sp, c), attackOnly: (s, src, sp, att) => foeAlly35(s, sp, att) ? src.uid : false,
    prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && o && o.ability ? amt : 0 } };

// ---------------------------------------------------------------- Monster
// Archimonde: Smash; beim Eintritt "smasht" er 7 Schattenschaden auf einen gegnerischen Ziel-Ally (CR-Glossar Smash (Verb): genau tödlicher Schaden an den Ally, der Rest an dessen Helden)
FX[34053] = { enter: (s, c, pid) => trig(s, { id: 34053, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const l = targetCands(s, a.pid, { ally: true, side: 'enemy' }); if (l.length) mustPick(s, a.pid, tr('Archimonde: 7 Schattenschaden auf gegnerischen Ziel-Ally smashen'), 'Archimonde, Hand of Sargeras', l, '34053:do', a, u => hpOf(s, findCharacter(s, u))); },
        do: (s, a, v) => { const src = findCharacter(s, a.uid), t = v && findCharacter(s, v); if (!src || !t) return; const left = Math.max(0, hpOf(s, t) - (t.damage || 0)), h = heroOf(s, ctrlOf(s, t));
            if (7 <= left) return dealDamage(s, { src: src.uid, tgt: t.uid, amt: 7, dt: 'Shadow' });
            if (left > 0) dealDamage(s, { src: src.uid, tgt: t.uid, amt: left, dt: 'Shadow' }); dealDamage(s, { src: src.uid, tgt: h.uid, amt: 7 - left, dt: 'Shadow', smash: true }); } } };
// Mannoroth the Flayer: Protector; andere eigene [Melee]-Allies Assault 2; gegnerische Nicht-[Melee]-Allies -2 ATK
FX[34054] = { aura: { assault: (s, src, sp, c) => c.uid !== src.uid && ownAlly35(s, sp, c) && allyDt(s, c) === 'Melee' ? 2 : 0,
    atk: (s, src, sp, c) => foeAlly35(s, sp, c) && allyDt(s, c) !== 'Melee' ? -2 : 0 } };

// ---------------------------------------------------------------- Rüstung
// Breastplate of the Queen's Guard: [Basic] DEF-Zähler entfernen >>> Ziel-Ally oder -Waffe +2 ATK
FX[34055] = armorPow35('bqg', tr('+1 [DEF]-Zähler entfernen: Ziel-Ally oder -Waffe +2 ATK'), { slots: (s, pid) => [{ label: tr('Ziel-Ally oder -Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } });
// Greaves of the Martyr: [Basic] DEF-Zähler entfernen >>> in diesem Zug (2) weniger für Schläge mit Nahkampfwaffen
FX[34056] = armorPow35('gotm', tr('+1 [DEF]-Zähler entfernen: Nahkampf-Schläge (2) billiger'), { resolve: (s, it) => addPE(s, it.pl, { k: 'greaves35' }) });
STRIKE_MODS14.push((s, pid, w) => w && w.slot === 'Melee' && s.pe && s.pe.length ? -2 * pes(s, pid, 'greaves35').length : 0);
// Kaz'rogal's Hardened Heart: gegnerische Allies kommen erschöpft ins Spiel (wie Chaotic Rush)
FX[34057] = { on: { allyEnters: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) { const a = findCharacter(s, d.uid); if (a && !a.exhausted) a.exhausted = true; } } } };
// Peroth'arn's Belt: [Basic] DEF-Zähler entfernen >>> Ziel-Held oder -Ally Stealth in diesem Zug
FX[34058] = armorPow35('pab', tr('+1 [DEF]-Zähler entfernen: Ziel erhält Stealth'), { slots: (s, pid) => [{ label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, CH), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'stealth', turn: s.turn }); } });
// Robes of Rhonin: [Basic] DEF-Zähler entfernen >>> das nächste Mal in diesem Zug, wenn dein Held mit einer Fähigkeit Schaden zufügen würde, +1
FX[34059] = armorPow35('ror', tr('+1 [DEF]-Zähler entfernen: nächster Fähigkeitsschaden deines Helden +1'), { resolve: (s, it) => addPE(s, it.pl, { k: 'dmgMod', mod: 'robes35' }) });
DMG_MODS.robes35 = (s, m, src, t, o, amt, sp) => { if (m.used || amt <= 0 || !src || src.uid !== heroOf(s, m.pid).uid || !o.ability || o.combat) return amt;
    const ab = o.abilityId ? CARDS[o.abilityId] && CARDS[o.abilityId].type === 'Ability' : isAbilityRes(s); if (!ab) return amt; m.used = true; return amt + 1; };

// ---------------------------------------------------------------- Gegenstände
// Choker of Serrated Blades: kommt mit drei blade counters; (1), [Activate], Zähler entfernen >>> +1 ATK-Zähler auf Ziel-Waffe oder +1 [DEF]-Zähler auf Ziel-Rüstung;
// wird der letzte Zähler entfernt, zerstören
FX[34060] = { enterCounters: { blade: 3 },
    powers: [actPow('choker', tr('Klingen-Zähler entfernen: +1 ATK auf Waffe oder +1 DEF auf Rüstung'), { cost: 1, canUse: (s, pid, src) => (((src.counters || {}).blade || 0) > 0) || tr('Kein Klingen-Zähler'),
        selfCost: (s, it, src) => { removeCounter(s, src, 'blade', 1); if (!((src.counters || {}).blade > 0)) trig(s, { id: 34060, k: 'last', a: { uid: src.uid } }); },
        modes: (s, pid) => [{ label: tr('+1 ATK-Zähler auf Ziel-Waffe'), v: 1, ai: 2 }, { label: tr('+1 DEF-Zähler auf Ziel-Rüstung'), v: 2, ai: 1 }],
        slots: (s, pid, c, ctx) => [{ label: ctx && ctx.mode === 2 ? tr('Ziel-Rüstung') : tr('Ziel-Waffe'), cands: targetCands(s, pid, ctx && ctx.mode === 2 ? { armor: true } : { weapon: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }],
        resolve: (s, it) => { const t = T1(s, it); if (t) addCounter(s, t, it.mode === 2 ? 'def' : 'atk1', 1); } })],
    k: { last: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } };
// Hellfire-Encased Pendant: [Activate] >>> 1 Feuerschaden an Ziel-Helden je eigenem [Fire]-Ally; [Activate] >>> dein Held heilt 1 je eigenem [Shadow]-Ally
FX[34061] = { powers: [actPow('hep1', tr('Feuerschaden an Ziel-Helden je [Fire]-Ally'), { slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }],
        aiSkip: (s, pid) => dtAllies35(s, pid, 'Fire') === 0, resolve: (s, it) => { const n = dtAllies35(s, it.pl, 'Fire'), t = T(it)[0]; if (n > 0 && t) heroDmg(s, it.pl, t, n, 'Fire', { ability: false }); } }),
    actPow('hep2', tr('Dein Held heilt 1 je [Shadow]-Ally'), { aiSkip: (s, pid) => dtAllies35(s, pid, 'Shadow') === 0 || !(heroOf(s, pid).damage > 0),
        resolve: (s, it) => { const n = dtAllies35(s, it.pl, 'Shadow'); if (n > 0) heroHeal(s, it.pl, heroOf(s, it.pl).uid, n); } })] };

// ---------------------------------------------------------------- Waffen
// Amani Venom-Axe: (1) mehr fürs Zuschlagen je Handkarte
FX[34062] = { aura: { strike: (s, src, sp, pid, w) => w && w.uid === src.uid ? me(s, sp).hand.length : 0 } };
// Bristleblitz Striker: Long-Range (gedruckt, weaponPrintedLR); spielst du eine Fähigkeit, +1 ATK in diesem Zug
FX[34063] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability') trig(s, { id: 34063, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'atk', v: 1, turn: s.turn }); } } };
// Cataclysm's Edge: kommt sie ins Spiel, wählt jeder Spieler je eine Fähigkeit, einen Ally, eine Waffe, eine Rüstung und einen Gegenstand, die er kontrolliert, und zerstört den Rest.
// Totems sind Fähigkeit und Ally zugleich (CR 305.3a) – sie zählen in beiden Gruppen; behalten ist, was in irgendeiner Gruppe gewählt wurde.
const CAT35 = [['Ability', tr('Fähigkeit')], ['Ally', tr('Ally')], ['Weapon', tr('Waffe')], ['Armor', tr('Rüstung')], ['Item', tr('Gegenstand')]];
const catCards35 = (s, pid, kind) => { const p = me(s, pid), mine = c => ctrlOf(s, c) === pid;
    if (kind === 'Ability') return [...p.ongoing.filter(mine), ...totemsOf(p).filter(mine)]; if (kind === 'Ally') return p.allies.filter(mine);
    if (kind === 'Weapon') return p.hero.weapons.filter(mine); return p.hero.armors.filter(c => c.type === kind && mine(c)); };
FX[34064] = { enter: (s, c, pid) => trig(s, { id: 34064, k: 'go', a: { pid } }),
    k: { go: (s, a) => { const order = livePids(s); const i0 = order.indexOf(s.activePlayer); q(s, { op: 'call', k: '34064:next', a: { order: [...order.slice(i0), ...order.slice(0, i0)], pi: 0, ci: 0, keep: [] } }); },
        next: (s, a) => { const pid = a.order[a.pi]; if (pid === undefined) return FX[34064].k.fin(s, a); const cat = CAT35[a.ci];
            if (!cat) return q(s, { op: 'call', k: '34064:next', a: { ...a, pi: a.pi + 1, ci: 0 } });
            const l = catCards35(s, pid, cat[0]).filter(c => !a.keep.includes(c.uid)), nx = { ...a, ci: a.ci + 1 };
            if (!l.length || catCards35(s, pid, cat[0]).some(c => a.keep.includes(c.uid))) return q(s, { op: 'call', k: '34064:next', a: nx });
            if (l.length === 1) return q(s, { op: 'call', k: '34064:next', a: { ...nx, keep: [...a.keep, l[0].uid] } });
            ask(s, { pid, prompt: tr`Cataclysm's Edge: Welche ${cat[1]} behalten? (Der Rest wird zerstört.)`, src: "Cataclysm's Edge", opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: cardValue(s, c) })), k: '34064:got', a: nx }); },
        got: (s, a, v) => q(s, { op: 'call', k: '34064:next', a: { ...a, keep: v ? [...a.keep, v] : a.keep } }),
        fin: (s, a) => { const out = []; for (const pid of a.order) for (const [kind] of CAT35) catCards35(s, pid, kind).forEach(c => { if (!a.keep.includes(c.uid) && !out.includes(c)) out.push(c); });
            L(s, tr`Cataclysm's Edge: ${out.length} Karte(n) werden zerstört.`, '', a.order[0]); out.forEach(c => { if (findCharacter(s, c.uid)) destroy(s, c); }); } } };
// Dathrohan's Ceremonial Hammer: [Basic] (2), [Activate] >>> eigenen Ziel-Ally aus dem Spiel entfernen und unter der Kontrolle seines Besitzers zurück ins Spiel bringen
FX[34065] = { powers: [actPow('dch', tr('Eigenen Ally entfernen und zurück ins Spiel bringen'), { cost: 2, basic: true, slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const tok = !!t.isToken; if (!removeFromGame(s, t) || tok) return; const l = locate(s, t.uid); if (!l || l.zone !== 'removed') return;
        const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); resetInst(l.c); putIntoPlay(s, l.c, l.c.owner || l.pid); } })] };
// Hammer of Atonement: heilt dein Held Schaden, doppelt so viel; solange dein Held unverletzt ist: (4), [Activate] >>> 4/4 Guardian Spirit mit Protector
FX[34066] = { aura: { heal: (s, src, sp, healer, t, amt) => healer && healer.uid === heroOf(s, sp).uid && amt > 0 ? amt : 0 },
    powers: [actPow('hoa', tr('4/4 Guardian Spirit ins Spiel bringen'), { cost: 4, canUse: (s, pid) => !(heroOf(s, pid).damage > 0) || tr('Dein Held ist verletzt'), resolve: (s, it) => tok35(s, it.pl, 'spirit') })] };
// Jaina's Staff: kommt sie ins Spiel, die obersten vier Deckkarten entfernen; [Activate] >>> eine so entfernte Fähigkeit wählen, die du in diesem Zug spielen darfst
// (Kosten wie üblich); spielst du sie, wird jede andere so entfernte Nicht-Ongoing-Fähigkeit kopiert, die Kopien darfst du ohne Kosten spielen
const jainaAbil35 = (s, c) => (c && c.jaina35 || []).map(u => locate(s, u)).filter(l => l && l.zone === 'removed' && (CARDS[l.c.id] || l.c).type === 'Ability').map(l => l.c);
FX[34067] = { enter: (s, c, pid) => trig(s, { id: 34067, k: 'rm', a: { pid, uid: c.uid } }),
    powers: [actPow('jaina', tr('Entfernte Fähigkeit wählen: in diesem Zug spielbar'), { canUse: (s, pid, src) => jainaAbil35(s, src).length > 0 || tr('Keine so entfernte Fähigkeit'),
        resolve: (s, it) => { const src = findCharacter(s, it.src), l = jainaAbil35(s, src); if (!l.length) return;
            mustPick(s, it.pl, tr("Jaina's Staff: Fähigkeit wählen"), "Jaina's Staff", l.map(c => c.uid), '34067:pick', { pid: it.pl, uid: it.src, all: l.map(c => c.uid) }, u => (locate(s, u).c.cost || 0)); } })],
    k: { rm: (s, a) => { const p = me(s, a.pid), c = findCharacter(s, a.uid), n = Math.min(4, p.deck.length); if (!n) return;
            const got = p.deck.splice(p.deck.length - n, n).reverse().map(id => { const x = makeCardInst(id, false, p.deckOwner || a.pid); p.removed.push(x); return x; });
            if (c) c.jaina35 = got.map(x => x.uid); L(s, tr`Jaina's Staff: ${got.map(x => x.name).join(', ')} aus dem Spiel entfernt.`, '', a.pid); fxReveal(s, a.pid, got, "Jaina's Staff", 'removed'); },
        pick: (s, a, v) => { if (!v) return; addPE(s, a.pid, { k: 'rfgPlayUid', uid: v }); addPE(s, a.pid, { k: 'jaina35', uid: v, others: a.all.filter(u => u !== v) });
            L(s, tr`Jaina's Staff: ${nameOf(s, v)} darf in diesem Zug gespielt werden.`, '', a.pid); },
        copies: (s, a) => { const rest = a.ids.filter(id => CARDS[id]); if (!rest.length) return; const id = rest[0], nx = { ...a, ids: rest.slice(1) };
            const cp = makeCardInst(id, false, a.pid); cp.isCopy = true;
            if (canPlayImmediately(s, a.pid, cp, { free: true })) return q(s, { op: 'call', k: '34067:copies', a: nx });
            yesNo(s, a.pid, tr`Jaina's Staff: Kopie von ${CARDS[id].name} ohne Kosten spielen?`, "Jaina's Staff", '34067:play', { ...nx, id }, true); },
        play: (s, a, v) => { if (v) { const cp = makeCardInst(a.id, false, a.pid); cp.isCopy = true; playImmediately(s, a.pid, cp, { free: true }); } q(s, { op: 'call', k: '34067:copies', a }); } } };
// Gespielt wurde die gewählte Fähigkeit: übrige so entfernte Nicht-Ongoing-Fähigkeiten (noch im Entfernt-Bereich) kopieren und ohne Kosten spielen dürfen
onEvt('cardPlayed', (s, d) => { if (!s.pe || !s.pe.length || !d.card) return; const m = pes(s, d.pid, 'jaina35').find(x => x.uid === d.card.uid && !x.used); if (!m) return; m.used = true;
    const ids = m.others.map(u => locate(s, u)).filter(l => l && l.zone === 'removed' && (CARDS[l.c.id] || l.c).type === 'Ability' && !(CARDS[l.c.id] || l.c).ongoing).map(l => l.c.id);
    if (ids.length) pushTrig(s, d.pid, 34067, [{ op: 'call', k: '34067:copies', a: { pid: d.pid, ids } }]); });
// Thornwood Staff: [Basic] [Activate] >>> Ziel-Karte erschöpfen; im Zug eines Gegners: [Activate] >>> eine andere Ziel-Karte bereit machen
const anyCards35 = (s, pid, not) => [...targetCands(s, pid, { char: true, equipment: true, ability: true }), ...allResCands(s)].filter(u => u !== not);
FX[34068] = { powers: [actPow('tws1', tr('Ziel-Karte erschöpfen'), { basic: true, slots: (s, pid, src) => [{ label: tr('Ziel-Karte'), cands: anyCards35(s, pid, null), harm: true, ai: u => { const l = locate(s, u); return isFoePid(s, pid, l.pid) && !(l.res ? l.res.exhausted : l.c.exhausted) ? 2 : -2; } }],
        resolve: (s, it) => { const l = locate(s, T(it)[0]); if (!l) return; if (l.zone === 'resource') l.res.exhausted = true; else if (isInPlayZone(l.zone)) exhaust(s, l.c); } }),
    actPow('tws2', tr('Andere Ziel-Karte bereit machen'), { oppTurn: true, slots: (s, pid, src) => [{ label: tr('Andere Ziel-Karte'), cands: anyCards35(s, pid, src && src.uid), harm: false, ai: u => { const l = locate(s, u); return l.pid === pid && (l.res ? l.res.exhausted : l.c.exhausted) ? 2 : -2; } }],
        resolve: (s, it) => { const l = locate(s, T(it)[0]); if (!l) return; if (l.zone === 'resource') { if (!READY_BLOCK.some(f => f(s, l.res.card))) l.res.exhausted = false; } else if (isInPlayZone(l.zone)) readyCard(s, l.c); } })] };
// Tracker's Blade: Dual Wield; Stealth (gedruckt auf der Waffe): schlägst du mit ihr zu, kann dein Held in diesem Kampf nicht beschützt werden
FX[34069] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid },
    on: { strike: (s, c, d, pid) => { if (d.pid === pid && d.weapon === c.uid && s.battle && s.battle.att === heroOf(s, pid).uid) addTM(heroOf(s, pid), { k: 'stealth', combat: s.battle.id }); } } };
// The Unbreakable Will: kommt mit einem +1 ATK-Zähler je offener eigener Ressource ins Spiel
FX[34070] = { entered: (s, c, pid) => { const n = me(s, pid).resources.filter(r => r.faceUp).length; if (n > 0) addCounter(s, c, 'atk1', n); } };

// ---------------------------------------------------------------- nicht exakt umsetzbar
Object.assign(CARD_ISSUES, {
    34023: 'Umbral Assault: "If one or more cards from the top of an opponent\'s deck would be removed from the game, remove that many +1 instead." – die Engine hat keinen gemeinsamen Weg für "oberste Karten aus dem Spiel entfernen" (jede Karte entfernt selbst), daher kein Ersatzeffekt möglich.',
});
