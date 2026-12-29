// ============================================================================
// VERHALTEN – Dungeon Treasure (Set 52 "dungeon treasure", 18001–18060; Tokens Defias Thug 18101, Ashbringer 18102, Hound 18103).
// Kartendaten und Regeltexte: js/cards19.js. Engine-Haken: DMG_ASK (Renault), Tm 'randomAtk19' (Herod),
// c.cookie19 = Kräfte entfernter Murlocs ("Captain" Cookie: Dauereffekte, Auslöser, Kräfte, Schlüsselwörter).
// ============================================================================
const ally19 = (s, u) => { const c = findCharacter(s, u); return c && isAllyLike(c) ? c : null; };
const friendCount19 = (s, pid, id) => friendPids(s, pid).reduce((n, i) => n + alliesOf(me(s, i)).filter(a => a.id === id && active(s, a)).length, 0);
const isMurloc19 = id => { const c = CARDS[id]; return !!c && isAllyCard(c) && ((c.allyTypes || []).includes('Murloc') || /\bMurloc\b/.test(c.race || '')); };
const aiHeal19 = (s, pid) => u => { const c = findCharacter(s, u); return c && friendOf(s, c, pid) ? Math.min(3, c.damage || 0) + 0.1 : -2; };

// ---------------------------------------------------------------- 1–10: "Ongoing: When a <Klasse> ally enters play under your control or a friendly player's control, …"
const classEnter19 = (id, klass, k) => fxMix({ on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && isAllyLike(a) && isFriendPid(s, pid, d.pid) && isClassAlly(a, klass)) trig(s, { id, k: 'go', a: { pid, src: c.uid, ally: d.uid } }); } } }, { k });
// Bestial Instinct: "… target ally has Ferocity this turn."
FX[18001] = classEnter19(18001, 'Hunter', {
    go: (s, a) => mustPick(s, a.pid, tr('Bestial Instinct: Ziel-Ally erhält Ferocity'), 'Bestial Instinct', targetCands(s, a.pid, { ally: true }), '18001:do', a, u => friendOf(s, findCharacter(s, u), a.pid) ? 2 : -2),
    do: (s, a, v) => { const t = ally19(s, v); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } });
// Cover of the Light: "… it heals 3 damage from target hero or ally."
FX[18002] = classEnter19(18002, 'Paladin', {
    go: (s, a) => mustPick(s, a.pid, tr('Cover of the Light: Ziel heilt 3'), 'Cover of the Light', targetCands(s, a.pid, { char: true }), '18002:do', a, aiHeal19(s, a.pid)),
    do: (s, a, v) => { if (v && findCharacter(s, a.ally)) heal(s, a.ally, v, 3); } });
// Earthen Guidance: "… it deals 2 nature damage to target opposing ally."
FX[18003] = classEnter19(18003, 'Shaman', {
    go: (s, a) => { if (findCharacter(s, a.ally)) mustPick(s, a.pid, tr('Earthen Guidance: 2 Naturschaden an gegnerischen Ally'), 'Earthen Guidance', targetCands(s, a.pid, { ally: true, side: 'enemy' }), 'E:doDmg', { src: a.ally, pid: a.pid, amt: 2, dt: 'Nature', ability: true }); } });
// Executioner's Strikes: "… you may destroy target damaged ally."
FX[18004] = classEnter19(18004, 'Warrior', {
    go: (s, a) => mayPick(s, a.pid, tr("Executioner's Strikes: beschädigten Ally zerstören?"), "Executioner's Strikes", targetCands(s, a.pid, { ally: true, damaged: true }), 'E:optDestroy', a, u => friendOf(s, findCharacter(s, u), a.pid) ? -5 : 1 + cardValue(s, findCharacter(s, u)) / 10) });
// Faithful Prayer: "… it heals 1 damage from each friendly hero and ally."
FX[18005] = classEnter19(18005, 'Priest', {
    go: (s, a) => { if (findCharacter(s, a.ally)) friendParty(s, a.pid).forEach(c => heal(s, a.ally, c.uid, 1)); } });
// Focused Flames: "… it deals 1 fire damage to each opposing ally."
FX[18006] = classEnter19(18006, 'Mage', {
    go: (s, a) => { if (findCharacter(s, a.ally)) opposingChars(s, a.pid, true).forEach(c => dealDamage(s, { src: a.ally, srcPl: a.pid, tgt: c.uid, amt: 1, dt: 'Fire', ability: true })); } });
// Hand of Frost: "… target hero or ally has Assault 2 this turn."
FX[18007] = classEnter19(18007, 'Death Knight', {
    go: (s, a) => mustPick(s, a.pid, tr('Hand of Frost: Ziel erhält Assault 2'), 'Hand of Frost', targetCands(s, a.pid, { char: true }), '18007:do', a, u => friendOf(s, findCharacter(s, u), a.pid) ? 2 : -2),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'assault', v: 2, turn: s.turn }); } });
// Nether Blast: "… your hero deals 1 shadow damage to target opposing hero and heals damage from itself equal to the damage dealt this way."
FX[18008] = classEnter19(18008, 'Warlock', {
    go: (s, a) => mustPick(s, a.pid, tr('Nether Blast: 1 Schattenschaden an gegnerischen Helden'), 'Nether Blast', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '18008:hit', a),
    hit: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1, 'Shadow', { after: { k: '18008:heal', a: { pid: a.pid } } }); },
    heal: (s, a) => { if (a.dealt > 0) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.dealt); } } });
// Poison Tipped: "… your hero deals 2 nature damage to each opposing hero."
FX[18009] = classEnter19(18009, 'Rogue', {
    go: (s, a) => foePids(s, a.pid).forEach(i => heroDmg(s, a.pid, me(s, i).hero.uid, 2, 'Nature')) });
// Stargaze: "… target player draws a card."
FX[18010] = classEnter19(18010, 'Druid', {
    go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Stargaze: Welcher Spieler zieht eine Karte?'), src: 'Stargaze', k: '18010:do', a,
        opts: livePids(s).map(i => ({ label: me(s, i).hero.name + (i === a.pid ? tr(' (du)') : ''), v: i, plV: 1, ai: isFriendPid(s, a.pid, i) ? (i === a.pid ? 3 : 2) : -1 })) }),
    do: (s, a, v) => { if (v) drawCards(s, me(s, v), 1); } });

// ---------------------------------------------------------------- Allies
// Bloodfang Berserker: "This ally has +2 ATK while attacking a damaged hero or ally."
FX[18011] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && ctx && ctx.attacking && ctx.target && (ctx.target.damage || 0) > 0 ? 2 : 0 } };
// Crime Scene Alarm-o-Bot: "When an opposing hero or ally attacks, you may ready this ally."
FX[18012] = { on: { attacks: (s, c, d, pid) => { const a = findCharacter(s, d.att); if (a && isFoePid(s, pid, ctrlOf(s, a))) trig(s, { id: 18012, k: 'ask', a: { pid, uid: c.uid } }); } }, k: {} };
FX[18012].k.ask = (s, a) => { const c = findCharacter(s, a.uid); if (c && c.exhausted) ask(s, { pid: a.pid, prompt: tr('Crime Scene Alarm-o-Bot bereit machen?'), src: 'Crime Scene Alarm-o-Bot', opts: [{ label: tr('Ja'), v: a.uid, ai: 1 }, { label: tr('Nein'), v: 0, ai: 0 }], k: 'E:optReady', a: {}, auto: false }); };
// Lieutenant Horatio Laine: "At the end of your turn, target opponent reveals the top card of his deck. If it's an ally, remove it from the game.
// If it's a weapon, you may put it into play under your control."
FX[18013] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18013, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const l = foePids(s, a.pid); if (l.length === 1) { q(s, { op: 'call', k: '18013:rev', a, v: l[0] }); return; }
            ask(s, { pid: a.pid, prompt: tr('Lieutenant Horatio Laine: Welcher Gegner deckt auf?'), src: 'Lieutenant Horatio Laine', k: '18013:rev', a, opts: l.map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: me(s, i).deck.length })) }); },
        rev: (s, a, v) => { const o = v && me(s, v); if (!o || !o.deck.length) return; const id = o.deck[o.deck.length - 1], cd = CARDS[id]; if (!cd) return;
            L(s, tr`👁 ${o.hero.name} deckt auf: ${cd.name}`, '', a.pid); fxReveal(s, o.id, id, 'Lieutenant Horatio Laine', isAllyCard(cd) ? 'removed' : 'reveal');
            if (deckRevealedTop(s, o.id, 1, 'Lieutenant Horatio Laine', { k: '18013:chk', a: { pid: a.pid, o: o.id } })) return; FX[18013].k.chk(s, { pid: a.pid, o: o.id, ids: [id] }); },
        chk: (s, a) => { const o = me(s, a.o), id = a.ids[0], cd = id && CARDS[id]; if (!cd) return;   // nach Warp: Karte weg
            if (isAllyCard(cd)) { if (deckLocked(s, o.id)) return; o.deck.pop(); o.removed.push(makeCardInst(id, false, o.deckOwner || o.id)); L(s, tr`${cd.name} wird aus dem Spiel entfernt.`, '', o.id); return; }
            if (cd.type === 'Weapon') ask(s, { pid: a.pid, prompt: tr`Lieutenant Horatio Laine: ${cd.name} unter deiner Kontrolle ins Spiel bringen?`, src: 'Lieutenant Horatio Laine', k: '18013:take', a: { pid: a.pid, from: o.id, id }, auto: false,
                opts: [{ label: tr('Ja'), v: 1, ai: 1 + (cd.atk || 0) / 5 }, { label: tr('Nein'), v: 0, ai: 0.5 }] }); },
        take: (s, a, v) => { const o = me(s, a.from); if (!v || !deckN(s, o) || o.deck[o.deck.length - 1] !== a.id) return;
            equipIntoPlay(s, makeCardInst(o.deck.pop(), false, o.deckOwner || o.id), a.pid); } } };
// Packleader Ivar Bloodfang: "Aberration <p> Once per turn: Growl >>> Allies you control have Assault 2 this turn."
FX[18014] = fxMix(ABERR16, { powers: [{ key: 'growl', label: tr('Eigene Allies erhalten Assault 2'), once: 'turn', resolve: (s, it) => addGTM(s, it.pl, 'allies', { k: 'assault', v: 2 }) }] });   // Growl = Text ohne Kosten
// Scarlet Renegade: "This ally has Assault 1 for each Scarlet Renegade you and other friendly players control (including himself)."
FX[18015] = { assaultN: (s, c) => { const pid = ctrlOf(s, c); return pid ? friendCount19(s, pid, 18015) : 0; } };
// Stormwind Investigator: "When this ally enters play, you may look at the top card of target player's deck. You may put that card into his graveyard."
FX[18016] = fxMix(onEnter(18016, 'go'), { k: {
    go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Stormwind Investigator: Oberste Karte welches Spielers?'), src: 'Stormwind Investigator', k: '18016:look', a,
        opts: livePids(s).map(i => ({ label: me(s, i).hero.name + (i === a.pid ? tr(' (du)') : ''), v: i, plV: 1, ai: isFriendPid(s, a.pid, i) ? 0 : 1 })) }),
    look: (s, a, v) => { const p = v && me(s, v); if (!p || !p.deck.length) return; const cd = CARDS[p.deck[p.deck.length - 1]]; if (!cd) return;
        const mine = isFriendPid(s, a.pid, v), good = (cd.cost || 0) >= 3;
        ask(s, { pid: a.pid, prompt: tr`Stormwind Investigator: Oberste Karte von ${p.hero.name}: ${cd.name} – in den Friedhof legen?`, src: 'Stormwind Investigator', k: '18016:mill', a: { pid: a.pid, t: v }, auto: false, card: cd.id,
            opts: [{ label: tr('Ja, in den Friedhof'), v: 1, ai: mine ? (good ? 0 : 1) : (good ? 1 : 0) }, { label: tr('Nein'), v: 0, ai: 0.5 }] }); },
    mill: (s, a, v) => { if (v) millN(s, a.t, 1); } } });
// Deathstalker Commander Belmont: "On your turn: [Activate] >>> Allies you control with cost 4 or less have +2 ATK this turn."
FX[18017] = { powers: [actPow('belmont', tr('Eigene Allies mit Kosten 4 oder weniger +2 ATK'), { myTurn: true, resolve: (s, it) => alliesOf(me(s, it.pl)).filter(a => (a.cost || 0) <= 4).forEach(a => addTM(a, { k: 'atk', v: 2, turn: s.turn })) })] };
// Forsaken Blightspreader: "When this ally deals damage to an opposing ally, destroy that ally."
FX[18018] = { on: { dmg: (s, c, d, pid) => { if (d.src !== c.uid || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t) && isFoePid(s, pid, ctrlOf(s, t))) trig(s, { id: 18018, k: 'kill', a: { uid: d.tgt } }); } },
    k: { kill: (s, a) => { const t = findCharacter(s, a.uid); if (t) destroy(s, t); } } };
// Forsaken Royal Dreadguard: "At the start of your turn, this ally deals 1 melee damage to target hero for each Forsaken Royal Dreadguard you and other friendly players control (including himself)."
FX[18019] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18019, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) mustPick(s, a.pid, tr('Forsaken Royal Dreadguard: Ziel-Held'), 'Forsaken Royal Dreadguard', targetCands(s, a.pid, { hero: true }), '18019:do', a); },
        do: (s, a, v) => { const n = friendCount19(s, a.pid, 18019); if (v && n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: n, dt: 'Melee' }); } } };
// High Warlord Cromush: "While Cromush has exactly 1 remaining [Health], he has Assault 10."
FX[18020] = { assaultN: (s, c) => hpOf(s, c) - (c.damage || 0) === 1 ? 10 : 0 };
// Kagtha: "Opposing heroes and allies lose and can't have Elusive and Untargetable."
FX[18021] = { aura: { kwLose: (s, src, sp, c, k) => (k === 'elusive' || k === 'untargetable') && isChar(c) && !!ctrlOf(s, c) && isFoePid(s, sp, ctrlOf(s, c)) } };
// Shattered Hand Assassin: "When this ally enters play, exhaust target opposing ally. It can't ready during its controller's next ready step."
FX[18022] = fxMix(onEnter(18022, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Shattered Hand Assassin: gegnerischen Ally erschöpfen'), 'Shattered Hand Assassin', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '18022:do', a), do: (s, a, v) => { if (v) lockNext(s, v); } } });
// Admiral Ripsnarl: "At the end of each turn, if Ripsnarl is damaged, you may put him into his owner's hand."
FX[18023] = { on: { endOfTurn: (s, c, d, pid) => { if ((c.damage || 0) > 0) trig(s, { id: 18023, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !((c.damage || 0) > 0)) return; const low = hpOf(s, c) - c.damage <= 1;
            ask(s, { pid: a.pid, prompt: tr('Admiral Ripsnarl auf die Hand seines Besitzers nehmen?'), src: 'Admiral Ripsnarl', k: '18023:do', a, auto: false, opts: [{ label: tr('Ja'), v: 1, ai: low ? 2 : 1 }, { label: tr('Nein'), v: 0, ai: low ? 0 : 1.5 }] }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && (c.damage || 0) > 0) bounce(s, c); } } };
// Alexandros Mograine: "When Alexandros is destroyed, you may put a 6 [Holy] / 0 [Strike] Two-Handed Sword weapon token named Ashbringer into play with Melee (1) and Invincible."
FX[18024] = { leave: (s, snap, dest, info) => { if (!info || !info.destroyed) return; const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, 18024, [{ op: 'call', k: '18024:ask', a: { pid } }]); },
    k: { ask: (s, a) => ask(s, { pid: a.pid, prompt: tr('Alexandros Mograine: Ashbringer ins Spiel bringen?'), src: 'Alexandros Mograine', k: '18024:do', a, auto: false, opts: [{ label: tr('Ja'), v: 1, ai: 2 }, { label: tr('Nein'), v: 0, ai: 0 }] }),
        do: (s, a, v) => { if (!v || !me(s, a.pid) || me(s, a.pid).out) return; const w = makeToken(s, 18102, a.pid); addTM(w, { k: 'invincible' }); } } };
// Archmage Arugal: "When Arugal enters play, gain control of target opposing ally while Arugal remains under your control. <p> While you control that ally, it has +4 / +4."
FX[18025] = fxMix(onEnter(18025, 'go'), { k: {
    go: (s, a) => mustPick(s, a.pid, tr('Archmage Arugal: Kontrolle über gegnerischen Ally'), 'Archmage Arugal', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '18025:do', a, u => cardValue(s, findCharacter(s, u))),
    do: (s, a, v) => { const t = v && findCharacter(s, v), c = findCharacter(s, a.uid); if (!t || !c || ctrlOf(s, c) !== a.pid) return; c.aru19 = v; t.aruFrom19 = ctrlOf(s, t); changeControl(s, t, a.pid); } },
    aura: { atk: (s, src, sp, c) => c.uid === src.aru19 && ctrlOf(s, c) === sp ? 4 : 0, hp: (s, src, sp, c) => c.uid === src.aru19 && ctrlOf(s, c) === sp ? 4 : 0 } });
// Arugal: Kontrolle endet, sobald Arugal nicht mehr unter der Kontrolle dieses Spielers ist
STATE_FIX.push(s => { for (const p of allPl(s)) for (const a of p.allies) if (a.aruFrom19) { const ar = allPl(s).flatMap(x => x.allies).find(x => x.id === 18025 && x.aru19 === a.uid && ctrlOf(s, x) === ctrlOf(s, a)); if (!ar) { const back = a.aruFrom19; delete a.aruFrom19; if (ctrlOf(s, a) !== back && me(s, back) && !me(s, back).out) { changeControl(s, a, back); return true; } } } return false; });
// Baron Ashbury: "When Ashbury enters play, he deals shadow damage to each opposing ally equal to that ally's remaining [Health] -1."
FX[18026] = fxMix(onEnter(18026, 'go'), { k: { go: (s, a) => { if (!findCharacter(s, a.uid)) return;
    opposingChars(s, a.pid, true).map(c => ({ uid: c.uid, n: hpOf(s, c) - (c.damage || 0) - 1 })).filter(x => x.n > 0).forEach(x => dealDamage(s, { src: a.uid, tgt: x.uid, amt: x.n, dt: 'Shadow' })); } } });
// Edwin VanCleef: "When Edwin enters play, put two 1/1 Defias Thug ally tokens into play … <p> When Edwin is destroyed, you may put an ally named Vanessa VanCleef from your hand into play."
FX[18027] = fxMix(onEnter(18027, 'go'), { k: {
    go: (s, a) => { makeToken(s, 18101, a.pid); makeToken(s, 18101, a.pid); },
    ask: (s, a) => { const p = me(s, a.pid); if (!p || p.out) return; const l = p.hand.filter(c => c.name === 'Vanessa VanCleef' && isAllyCard(c)); if (!l.length) return;
        ask(s, { pid: a.pid, prompt: tr('Edwin VanCleef: Vanessa VanCleef aus der Hand ins Spiel bringen?'), src: 'Edwin VanCleef', k: '18027:do', a, auto: false, opts: [...l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: 2 })), { label: tr('Nein'), v: 0, ai: 0 }] }); },
    do: (s, a, v) => { const p = me(s, a.pid), c = v && p.hand.find(x => x.uid === v); if (!c) return; p.hand.splice(p.hand.indexOf(c), 1); evt(s, 'handLeft', { pid: a.pid, uid: c.uid }); putIntoPlay(s, c, a.pid); } },
    leave: (s, snap, dest, info) => { if (!info || !info.destroyed) return; const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, 18027, [{ op: 'call', k: '18027:ask', a: { pid } }]); } });
// Defias Thug (Token): "This ally can protect allies with VanCleef in their names."
FX[18101] = { canProtect: (s, c, def) => !!def && isAllyLike(def) && /VanCleef/.test(def.name) };
// Herod, The Scarlet Champion: "At the start of your turn, choose one: This turn, Herod has +3 ATK and attacks opposing heroes and allies at random; or Herod attacks normally this turn."
FX[18028] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18028, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; ask(s, { pid: a.pid, prompt: tr('Herod: Wähle'), src: 'Herod, The Scarlet Champion', k: '18028:do', a, auto: false,
            opts: [{ label: tr('+3 ATK, greift zufällig an'), v: 1, ai: 1 }, { label: tr('Greift normal an'), v: 2, ai: 0.8 }] }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v === 1) { addTM(c, { k: 'atk', v: 3, turn: s.turn }); addTM(c, { k: 'randomAtk19', turn: s.turn }); L(s, tr`${c.name}: +3 ATK, greift in diesem Zug zufällig an.`, '', a.pid); } } } };
// High Inquisitor Whitemane: "When Whitemane attacks, you may put target ally from your graveyard on top of your deck. She heals damage from your hero equal to the cost of that ally."
FX[18029] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 18029, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('High Inquisitor Whitemane: Ally aus dem Friedhof oben aufs Deck?'), 'High Inquisitor Whitemane', gyCands(s, a.pid, c => isAllyCard(CARDS[c.id])), '18029:do', a, u => (CARDS[(locate(s, u) || {}).c.id] || {}).cost || 0),
        do: (s, a, v) => { const l = v && gyCard(s, v); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid), cost = cdOf(l.c).cost || 0;
            p.graveyard.splice(p.graveyard.indexOf(l.c), 1); resetInst(l.c); me(s, a.pid).deck.push(deckId(l.c)); L(s, tr`${l.c.name} kommt oben auf das Deck.`, '', a.pid);
            if (cost > 0 && findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, cost); } } };
// Lord Godfrey: "At the start of your turn, put two 3/3 Ghoul ally tokens into play. <p> At the end of your turn, Godfrey deals 1 shadow damage to target opposing hero or ally for each Ghoul you control."
FX[18030] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18030, k: 'ghouls', a: { pid } }); },
        endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18030, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { ghouls: (s, a) => { makeToken(s, 11501, a.pid); makeToken(s, 11501, a.pid); },
        go: (s, a) => { if (findCharacter(s, a.uid)) mustPick(s, a.pid, tr('Lord Godfrey: Schattenschaden je Ghoul an gegnerisches Ziel'), 'Lord Godfrey', targetCands(s, a.pid, { char: true, side: 'enemy' }), '18030:do', a); },
        do: (s, a, v) => { const n = alliesOf(me(s, a.pid)).filter(x => isGhoul(x)).length; if (v && n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: n, dt: 'Shadow' }); } } };
// Mercenary Dominic: "Once per turn: (2) >>> Your hero has Assault 2 this turn."
FX[18031] = { powers: [{ key: 'dominic', label: tr('Dein Held erhält Assault 2'), cost: 2, once: 'turn', resolve: (s, it) => addTM(heroOf(s, it.pl), { k: 'assault', v: 2, turn: s.turn }) }] };
// Scarlet Commander Renault Mograine: "If Renault would be dealt damage while defending, you may have any amount of it dealt to your hero instead." (DMG_ASK)
FX[18032] = { k: { split: (s, a, v) => { const o = a.o, x = Math.max(0, Math.min(o.amt, +v || 0)), r = findCharacter(s, o.tgt), pid = r ? ctrlOf(s, r) : a.pid;
    if (x > 0) L(s, tr`↪ ${x} Schaden an Renault geht an ${heroOf(s, pid).name}.`, '', pid);
    if (o.amt - x > 0) dmgStep(s, { ...o, amt: o.amt - x, renault19: true });
    if (x > 0) dmgStep(s, { ...o, tgt: heroOf(s, pid).uid, amt: x, redirected: true, renault19: true }); } } };
DMG_ASK.push((s, o, tl) => {
    const t = tl.c; if (t.id !== 18032 || o.renault19 || !((o.amt || 0) > 0) || !s.battle || !isDefUid(s, t.uid) || !active(s, t)) return null;
    const pid = tl.pid, left = hpOf(s, t) - (t.damage || 0), best = o.amt >= left ? o.amt - left + 1 : 0, opts = [];
    for (let x = 0; x <= o.amt; x++) opts.push({ label: x === 0 ? tr('Nichts umleiten') : tr`${x} an deinen Helden`, v: x, ai: x === best ? 2 : 0 });
    ask(s, { pid, prompt: tr`Scarlet Commander Renault Mograine: Wie viel von ${o.amt} Schaden an deinen Helden umleiten?`, src: 'Scarlet Commander Renault Mograine', opts, k: '18032:split', a: { o, pid }, keep: true, auto: false });
    return 'ask';
});
// Vanessa VanCleef: "When Vanessa enters play, she may deal 4 nature damage to target exhausted hero or ally."
FX[18033] = fxMix(onEnter(18033, 'go'), { k: { go: (s, a) => { if (findCharacter(s, a.uid)) mayPick(s, a.pid, tr('Vanessa VanCleef: 4 Naturschaden an erschöpftes Ziel?'), 'Vanessa VanCleef', targetCands(s, a.pid, { char: true, exhausted: true }), 'E:doDmg', { src: a.uid, pid: a.pid, amt: 4, dt: 'Nature' }); } } });
// "Captain" Cookie: "As Cookie enters play, reveal the top five cards of your deck. Remove all revealed Murlocs from the game and put the rest on the bottom of your deck.
// <p> Cookie enters play with the printed powers of all Murlocs removed this way." – Ersatzeffekt beim Eintreten (kein Auslöser)
function cookieReveal19(s, c, pid) {
    if (c.cookie19) return; c.cookie19 = [];
    const p = me(s, pid), n = Math.min(5, p.deck.length); if (!n) return;
    const ids = p.deck.splice(p.deck.length - n, n).reverse();   // ids[0] = oberste Karte
    L(s, tr`👁 ${c.name} deckt auf: ${ids.map(id => (CARDS[id] || {}).name).join(', ')}`, '', pid); fxReveal(s, pid, ids, c.name);
    const rest = [];
    for (const id of ids) { if (isMurloc19(id)) { p.removed.push(makeCardInst(id, false, p.deckOwner || pid)); if (!c.cookie19.includes(id)) c.cookie19.push(id); if (FX[id] && FX[id].revealed) FX[id].revealed(s, pid, id); } else rest.push(id); }
    if (c.cookie19.length) L(s, tr`${c.name} erhält die Kräfte von: ${c.cookie19.map(id => CARDS[id].name).join(', ')}`, '', pid);
    // Warp / "revealed from your deck" (Reign of Fire) für die übrigen; Murlocs entfernt Cookie selbst (Ersatzeffekt beim Eintreten)
    if (deckRevealed(s, pid, rest, c.name, { k: 'E:cookieRest19', a: { pid } })) return;
    p.deck.unshift(...rest.reverse());
}
EK.cookieRest19 = (s, a) => me(s, a.pid).deck.unshift(...a.ids.slice().reverse());
FX[18034] = { entered: (s, c, pid) => cookieReveal19(s, c, pid), enter: (s, c, pid) => cookieReveal19(s, c, pid) };
// Mining Monkey: "When this ally enters play, each friendly player may draw a card (including you)."
FX[18035] = fxMix(onEnter(18035, 'go'), { k: {
    go: (s, a) => turnOrderFrom(s, a.pid).filter(i => isFriendPid(s, a.pid, i) && !me(s, i).out).forEach(i => ask(s, { pid: i, prompt: tr('Mining Monkey: Eine Karte ziehen?'), src: 'Mining Monkey', k: '18035:do', a: { pid: i }, auto: false, opts: [{ label: tr('Ja'), v: 1, ai: me(s, i).deck.length > 3 ? 1 : 0 }, { label: tr('Nein'), v: 0, ai: 0.5 }] })),
    do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } });
// Prototype Reaper: "When this ally enters play, leaves play, exhausts, or readies, it may deal 1 melee damage to target ally."
const reaper19 = (s, c, pid) => trig(s, { id: 18036, k: 'go', a: { pid, uid: c.uid } });
FX[18036] = { enter: (s, c, pid) => reaper19(s, c, pid),
    on: { exhausted: (s, c, d, pid) => { if (d.uid === c.uid) reaper19(s, c, pid); }, readied: (s, c, d, pid) => { if (d.uid === c.uid) reaper19(s, c, pid); } },
    leave: (s, snap) => { const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, 18036, [{ op: 'call', k: '18036:go', a: { pid, uid: snap.uid } }]); },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p || p.out) return; mayPick(s, a.pid, tr('Prototype Reaper: 1 Nahkampfschaden an Ziel-Ally?'), 'Prototype Reaper', targetCands(s, a.pid, { ally: true }), 'E:doDmg', { src: a.uid, pid: a.pid, amt: 1, dt: 'Melee' }); } } };
// Aegis of the Scarlet Commander: "When this armor prevents damage, your hero deals 2 unpreventable holy damage to target opposing hero."
FX[18037] = { on: { armorPrevented: (s, c, d, pid) => { if (d.uid === c.uid) trig(s, { id: 18037, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Aegis of the Scarlet Commander: 2 Heiligschaden an gegnerischen Helden'), 'Aegis of the Scarlet Commander', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '18037:do', a),
        do: (s, a, v) => { if (v) dealDamage(s, { src: heroOf(s, a.pid).uid, tgt: v, amt: 2, dt: 'Holy', unprev: true }); } } };
FX[18102] = {};   // Ashbringer (Invincible als Tm beim Erzeugen)

// ---------------------------------------------------------------- Karten 38–60
const ctrlAlly19 = (s, c, sp) => isAllyLike(c) && ctrlOf(s, c) === sp;
// Chain of the Scarlet Crusade: "At the start of your turn, add a scarlet counter to this armor. <p> Your hero and allies you control have Assault 1 for each scarlet counter."
FX[18038] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18038, k: 'add', a: { uid: c.uid } }); } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'scarlet', 1); } },
    aura: { assault: (s, src, sp, c) => (c.uid === heroOf(s, sp).uid || ctrlAlly19(s, c, sp)) ? ((src.counters || {}).scarlet || 0) : 0 } };
// Defias Brotherhood Vest: "While you control four or more allies, allies you control have Assault 1 and Stealth."
const vest19 = (s, sp, c) => ctrlAlly19(s, c, sp) && alliesOf(me(s, sp)).length >= 4;
FX[18039] = { aura: { assault: (s, src, sp, c) => vest19(s, sp, c) ? 1 : 0, kw: (s, src, sp, c, k) => k === 'stealth' && vest19(s, sp, c) } };
// Phantom Armor: "This armor can prevent only melee damage." (ARMOR_SKIP)
FX[18040] = {};
ARMOR_SKIP.push((s, x, st) => x.id === 18040 && !dtHas(st, 'Melee'));
// Robes of Arugal: "When an ally enters play under your control or a friendly player's control, it may deal 1 arcane damage to target hero."
FX[18041] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && isAllyLike(a) && isFriendPid(s, pid, d.pid)) trig(s, { id: 18041, k: 'go', a: { pid, ally: d.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.ally)) mayPick(s, a.pid, tr('Robes of Arugal: 1 Arkanschaden an Ziel-Held?'), 'Robes of Arugal', targetCands(s, a.pid, { hero: true }), 'E:doDmg', { src: a.ally, pid: a.pid, amt: 1, dt: 'Arcane' }); } } };
// Deadman's Hand: "Allies you control have Assault 1 while an opponent controls more allies than you."
FX[18042] = { aura: { assault: (s, src, sp, c) => ctrlAlly19(s, c, sp) && foePids(s, sp).some(i => alliesOf(me(s, i)).length > alliesOf(me(s, sp)).length) ? 1 : 0 } };
// Dog Whistle: "When this item enters play, put a 2/2 Hound ally token into play with Protector. <p> On your turn: (4), [Activate] >>> Put a 2/2 Hound …"
FX[18043] = fxMix(onEnter(18043, 'hound'), { k: { hound: (s, a) => makeToken(s, 18103, a.pid) },
    powers: [actPow('whistle', tr('Hound-Token (2/2, Protector)'), { cost: 4, myTurn: true, resolve: (s, it) => makeToken(s, 18103, it.pl) })] });
// Fel Steed Saddlebags: "When you place a resource, if you control exactly four resources, draw a card. <p> … exactly eight resources, destroy this item. If you do, draw a card."
FX[18044] = { on: { resEnters: (s, c, d, pid) => { if (d.pid !== pid) return; const n = me(s, pid).resources.length;
        if (n === 4) trig(s, { id: 18044, k: 'draw', a: { pid } }); if (n === 8) trig(s, { id: 18044, k: 'eight', a: { pid, uid: c.uid } }); } },
    k: { draw: (s, a) => { if (me(s, a.pid).resources.length === 4) drawCards(s, me(s, a.pid), 1); },
        eight: (s, a) => { const c = findCharacter(s, a.uid); if (!c || me(s, a.pid).resources.length !== 8) return; if (destroy(s, c) !== false && !findCharacter(s, a.uid)) drawCards(s, me(s, a.pid), 1); } } };
// Arced War Axe: "You pay (3) less to strike with this weapon while you control three or more allies."
FX[18045] = { aura: { strike: (s, src, sp, pid, w) => pid === sp && w && w.uid === src.uid && alliesOf(me(s, sp)).length >= 3 ? -3 : 0 } };
// Butcher's Cleaver: "This weapon has +2 ATK while your hero is attacking a hero with 15 or more damage."
FX[18046] = { aura: { watk: (s, src, sp, w, ctx) => w.uid === src.uid && ctx && ctx.attacking && ctx.target && ctx.target.type === 'Hero' && (ctx.target.damage || 0) >= 15 ? 2 : 0 } };
// Buzzer Blade: "Dual Wield <p> When your hero deals fatal damage to an ally while attacking, you may destroy target equipment."
FX[18047] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid },
    on: { dmg: (s, c, d, pid) => { const h = heroOf(s, pid), t = findCharacter(s, d.tgt); if (d.src === h.uid && d.fatal && d.amt > 0 && t && isAllyLike(t) && s.battle && s.battle.att === h.uid) trig(s, { id: 18047, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Buzzer Blade: Ausrüstung zerstören?'), 'Buzzer Blade', targetCands(s, a.pid, { equipment: true }), 'E:optDestroy', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 1 + (findCharacter(s, u).cost || 0) / 5) } };
// Cookie's Tenderizer: "When your hero deals combat damage to a hero or ally with this weapon, allies you control have +1 ATK while attacking that character this turn."
FX[18048] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid) && t && isChar(t)) trig(s, { id: 18048, k: 'go', a: { pid, t: d.tgt } }); } },
    k: { go: (s, a) => addPE(s, a.pid, { k: 'tender19', vs: a.t }) } };
STAT_MODS.push((s, c, st, ctx) => { if (st !== 'atk' || !isAllyLike(c) || !ctx || !ctx.attacking || !ctx.target || !s.pe) return 0; const pid = ctrlOf(s, c); return pid ? pes(s, pid, 'tender19').filter(m => m.vs === ctx.target.uid).length : 0; });
// Emberstone Staff: "When you play an ability, you may add an emberstone counter to this weapon. <p> This weapon has +1 ATK and you pay (1) less to strike with it for each emberstone counter on it."
const ember19 = c => (c.counters || {}).emberstone || 0;
FX[18049] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability') trig(s, { id: 18049, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid)) ask(s, { pid: a.pid, prompt: tr('Emberstone Staff: emberstone counter hinzufügen?'), src: 'Emberstone Staff', k: '18049:do', a, auto: false, opts: [{ label: tr('Ja'), v: 1, ai: 1 }, { label: tr('Nein'), v: 0, ai: 0 }] }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) addCounter(s, c, 'emberstone', 1); } },
    aura: { watk: (s, src, sp, w) => w.uid === src.uid ? ember19(src) : 0, strike: (s, src, sp, pid, w) => pid === sp && w && w.uid === src.uid ? -ember19(src) : 0 } };
// Hand of Righteousness: "(1) >>> Damage that target hero or ally would deal this turn is unpreventable." (Tm unprevOut, engine.js)
FX[18050] = { powers: [{ key: 'righteous', label: tr('Schaden des Ziels in diesem Zug unverhinderbar'), cost: 1, slots: slotChar(tr('Ziel-Held oder -Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'unprevOut', turn: s.turn }); } }] };
// Meteor Shard: "When you strike with this weapon, you may reveal the top card of target opponent's deck. If it's an ability, ally, or equipment with cost 4 or less, this weapon has +3 ATK this turn."
FX[18051] = { on: { strike: (s, c, d, pid) => { if (d.weapon === c.uid && d.pid === pid) trig(s, { id: 18051, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const l = foePids(s, a.pid).filter(i => me(s, i).deck.length); if (!l.length) return;
            ask(s, { pid: a.pid, prompt: tr('Meteor Shard: Oberste Karte eines Gegners aufdecken?'), src: 'Meteor Shard', k: '18051:rev', a, auto: false,
                opts: [...l.map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: 1 })), { label: tr('Nein'), v: 0, ai: 0 }] }); },
        rev: (s, a, v) => { const o = v && me(s, v); if (!o || !o.deck.length) return; const cd = CARDS[o.deck[o.deck.length - 1]]; if (!cd) return;
            L(s, tr`👁 ${o.hero.name} deckt auf: ${cd.name}`, '', a.pid); fxReveal(s, o.id, cd.id, 'Meteor Shard', 'reveal', { to: 'deck' });
            if (deckRevealedTop(s, o.id, 1, 'Meteor Shard', { k: '18051:chk', a: { ...a, id: cd.id } })) return; FX[18051].k.chk(s, { ...a, id: cd.id }); },
        chk: (s, a) => { const cd = CARDS[a.id];   // aufgedeckte Karte (auch nach Warp)
            const w = findCharacter(s, a.uid); if (w && (cd.type === 'Ability' || isAllyCard(cd) || isEquip(cd)) && (cd.cost || 0) <= 4) addTM(w, { k: 'atk', v: 3, turn: s.turn }); } } };
// Mograine's Might: "When a [Holy] ally enters play under your control, this weapon has +X ATK this turn, where X is that ally's ATK."
FX[18052] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && isAllyLike(a) && a.atkType === 'Holy') trig(s, { id: 18052, k: 'go', a: { uid: c.uid, ally: d.uid } }); } },
    k: { go: (s, a) => { const w = findCharacter(s, a.uid), al = findCharacter(s, a.ally); const x = al ? atkOf(s, al) : 0; if (w && x > 0) addTM(w, { k: 'atk', v: x, turn: s.turn }); } } };
// Odo's Ley Staff: "When you draw a card, your hero heals 1 damage from target hero or ally."
FX[18053] = { on: { drew: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18053, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr("Odo's Ley Staff: heile 1 Schaden"), "Odo's Ley Staff", targetCands(s, a.pid, { char: true }), '18053:do', a, aiHeal19(s, a.pid)),
        do: (s, a, v) => { if (v) heroHeal(s, a.pid, v, 1); } } };
// Smite's Reaver: "When you strike with this weapon, you may exhaust target hero or ally. <p> When you strike with this weapon for the first time each turn, you may ready it and your hero at the end of this combat."
FX[18054] = { on: { strike: (s, c, d, pid) => { if (d.weapon !== c.uid || d.pid !== pid) return; trig(s, { id: 18054, k: 'ex', a: { pid } });
            if (c.smite19 !== s.turn) { c.smite19 = s.turn; trig(s, { id: 18054, k: 'first', a: { pid, uid: c.uid, b: s.battle ? s.battle.id : null } }); } },
        combatEnd: (s, c, d, pid) => { if (c.smiteReady19 && c.smiteReady19 === d.id) { c.smiteReady19 = null; trig(s, { id: 18054, k: 'ready', a: { pid, uid: c.uid } }); } } },
    k: { ex: (s, a) => mayPick(s, a.pid, tr("Smite's Reaver: Ziel erschöpfen?"), "Smite's Reaver", targetCands(s, a.pid, { char: true }), 'E:optExhaust', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -3 : 1),
        first: (s, a) => ask(s, { pid: a.pid, prompt: tr("Smite's Reaver: Waffe und Held am Ende des Kampfes bereit machen?"), src: "Smite's Reaver", k: '18054:set', a, auto: false, opts: [{ label: tr('Ja'), v: 1, ai: 1 }, { label: tr('Nein'), v: 0, ai: 0 }] }),
        set: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && a.b) c.smiteReady19 = a.b; },
        ready: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); readyCard(s, heroOf(s, a.pid)); } } };
// Battle for the Scarlet Monastery: "Reward: Draw a card for each other card you control with Scarlet in its name."
FX[18055] = { reward: (s, pid, r) => { const p = me(s, pid), own = r && r.card ? r.card.uid : null;
    const n = [...cardsInPlayOf(s, p).filter(c => ctrlOf(s, c) === pid), ...p.resources.filter(x => x.faceUp).map(x => x.card)].filter((c, i, l) => l.indexOf(c) === i && c.uid !== own && /Scarlet/.test(c.name)).length;
    if (n > 0) drawCards(s, p, n); } };
// The Dark Side of the Light: "Reward: If you control a [Holy] card, draw a card. If you control a [Shadow] card, draw a card."
const dtOf19 = c => c.atkType || c.dmgType || null;
FX[18056] = { reward: (s, pid) => { const l = cardsInPlayOf(s, me(s, pid)).filter(c => ctrlOf(s, c) === pid);
    if (l.some(c => dtOf19(c) === 'Holy')) drawCards(s, me(s, pid), 1); if (l.some(c => dtOf19(c) === 'Shadow')) drawCards(s, me(s, pid), 1); } };
// The Defias Kingpin: "You pay (1) less to complete this quest for each opposing ally in play. <p> On your turn: Pay (5) … <p> Reward: Draw a card."
FX[18057] = { questCond: myTurnQuest, questSelfLess: (s, pid) => opposingChars(s, pid, true).length, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// The Deadmines: "If an ally you controlled was destroyed this turn: [Activate] >>> Draw a card, then discard a card."
onEvt('died', (s, d) => { if (d.snap && d.snap.wasCtrl && isAllyCard(CARDS[d.snap.id] || d.snap)) (s.allyDied19 = s.allyDied19 || {})[d.snap.wasCtrl] = s.turn; });
FX[18058] = { powers: [actPow('deadmines', tr('Ziehe 1, dann wirf 1 ab'), { canUse: (s, pid) => (s.allyDied19 || {})[pid] === s.turn || tr('In diesem Zug wurde kein eigener Ally zerstört'),
    resolve: (s, it) => { drawCards(s, me(s, it.pl), 1); q(s, { op: 'call', k: 'E:discardOne', a: { pid: it.pl, src: 'The Deadmines', by: it.pl } }); } })] };
// Scarlet Monastery: "(1), [Activate] >>> Target hero or ally that was healed this turn has Assault 2 this turn."
onEvt('healed', (s, d) => { if (d.amt > 0) { const t = findCharacter(s, d.tgt); if (t) t.healed19 = s.turn; } });
FX[18059] = { powers: [actPow('scarletmon', tr('Geheiltes Ziel erhält Assault 2'), { cost: 1,
    slots: (s, pid) => [{ label: tr('In diesem Zug geheilter Held oder Ally'), cands: targetCands(s, pid, { char: true, filter: c => c.healed19 === s.turn }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2 }],
    resolve: (s, it) => { const t = T1(s, it); if (t && t.healed19 === s.turn) addTM(t, { k: 'assault', v: 2, turn: s.turn }); } })] };
// Shadowfang Keep: "[Activate], Destroy an ally you control >>> You pay (2) less to play your next ally this turn."
FX[18060] = { powers: [actPow('sfk', tr('Eigenen Ally zerstören: nächster Ally (2) billiger'), { canUse: (s, pid) => alliesOf(me(s, pid)).length > 0 || tr('Kein eigener Ally'),
    payExtra: (s, it) => chooseOwnAlly(s, it.pl, tr('Shadowfang Keep: Welchen eigenen Ally zerstören?'), 'Shadowfang Keep', '18060:pay', {}),
    resolve: (s, it) => addPE(s, it.pl, { k: 'sfk19', v: 2 }) })],
    k: { pay: (s, a, uid) => { destroy(s, findCharacter(s, uid), { cause: 'cost' }); q(s, { op: 'call', k: 'E:finishPrep', a: {} }); } } };
COST_MODS.push((s, pid, card) => isAllyCard(card) ? -pes(s, pid, 'sfk19').filter(m => !m.used).reduce((n, m) => n + m.v, 0) : 0);
onEvt('cardPlayed', (s, d) => { if (isAllyCard(d.card)) pes(s, d.pid, 'sfk19').forEach(m => { m.used = true; }); });
