// ============================================================================
// VERHALTEN – Aspects Treasure (Set aspects treasure, Karten-IDs 26001–26075)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_aspects_treasure.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    26501: { id: 26501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Army of Undeath, Grim Fate
    26502: { id: 26502, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Nasala Silvertree
    26503: { id: 26503, name: "Cultist", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Cultist", allyTypes: ["Cultist"], text: "", isToken: true },   // Benedictus, the Twilight Father
    26504: { id: 26504, name: "Red Dragonkin", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Fire', faction: 'Neutral', race: "Red Dragonkin", allyTypes: ["Red","Dragonkin"], text: "", isToken: true },   // Lord Afrasastrasz
});

// ---------------------------------------------------------------- automatisch umgesetzt

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    26001: 'Noch nicht umgesetzt (setgen).',   // Murozond, The Lord of the Infinite
    26002: 'Noch nicht umgesetzt (setgen).',   // Army of Undeath
    26003: 'Noch nicht umgesetzt (setgen).',   // Grim Fate
    26004: 'Noch nicht umgesetzt (setgen).',   // Vile Strike
    26005: 'Noch nicht umgesetzt (setgen).',   // Mark of Cenarius
    26006: 'Noch nicht umgesetzt (setgen).',   // Verdant Vengeance
    26007: 'Noch nicht umgesetzt (setgen).',   // Will of Cenarius
    26008: 'Noch nicht umgesetzt (setgen).',   // Impaling Shot
    26009: 'Noch nicht umgesetzt (setgen).',   // Punishing Shot
    26010: 'Noch nicht umgesetzt (setgen).',   // Tracker's Mark
    26011: 'Noch nicht umgesetzt (setgen).',   // Arcane Reflection
    26012: 'Noch nicht umgesetzt (setgen).',   // Flame Charge
    26013: 'Noch nicht umgesetzt (setgen).',   // Infinite Brilliance
    26014: 'Noch nicht umgesetzt (setgen).',   // Blessing of the Just
    26015: 'Noch nicht umgesetzt (setgen).',   // Condemn
    26016: 'Noch nicht umgesetzt (setgen).',   // Crusader's Armament
    26017: 'Noch nicht umgesetzt (setgen).',   // Mind Wipe
    26018: 'Noch nicht umgesetzt (setgen).',   // Persuasive Resurrection
    26019: 'Noch nicht umgesetzt (setgen).',   // Subdue
    26020: 'Noch nicht umgesetzt (setgen).',   // Assassin's Grace
    26021: 'Noch nicht umgesetzt (setgen).',   // Helplessness
    26022: 'Noch nicht umgesetzt (setgen).',   // Knife Throw
    26023: 'Noch nicht umgesetzt (setgen).',   // Elemental Balance
    26024: 'Noch nicht umgesetzt (setgen).',   // Scorching Totem
    26025: 'Noch nicht umgesetzt (setgen).',   // Totemic Cleanse
    26026: 'Noch nicht umgesetzt (setgen).',   // Curse of the Void
    26027: 'Noch nicht umgesetzt (setgen).',   // Demonic Torrent
    26028: 'Noch nicht umgesetzt (setgen).',   // Karuzak
    26029: 'Noch nicht umgesetzt (setgen).',   // Nether Vision
    26030: 'Noch nicht umgesetzt (setgen).',   // Raging Stance
    26031: 'Noch nicht umgesetzt (setgen).',   // Shockburst
    26032: 'Noch nicht umgesetzt (setgen).',   // Aesa
    26033: 'Noch nicht umgesetzt (setgen).',   // Ellie Tinkervoid
    26034: 'Noch nicht umgesetzt (setgen).',   // Galabak Barrelmark
    26035: 'Noch nicht umgesetzt (setgen).',   // Ganvar Singebeard
    26036: 'Noch nicht umgesetzt (setgen).',   // Nasala Silvertree
    26037: 'Noch nicht umgesetzt (setgen).',   // Valathar Blackstorm
    26038: 'Noch nicht umgesetzt (setgen).',   // Aresan Bloodshield
    26039: 'Noch nicht umgesetzt (setgen).',   // Krax Gravesteel
    26040: 'Noch nicht umgesetzt (setgen).',   // Malazar Eldarch
    26041: 'Noch nicht umgesetzt (setgen).',   // Mixi Crankhaven
    26042: 'Noch nicht umgesetzt (setgen).',   // Naroku Sunsteppe
    26043: 'Noch nicht umgesetzt (setgen).',   // Shumu'zun
    26044: 'Noch nicht umgesetzt (setgen).',   // Echo of Baine
    26045: 'Noch nicht umgesetzt (setgen).',   // Echo of Jaina
    26046: 'Noch nicht umgesetzt (setgen).',   // Ambassador Chromie
    26047: 'Noch nicht umgesetzt (setgen).',   // Benedictus, the Twilight Father
    26048: 'Noch nicht umgesetzt (setgen).',   // Champion of Life
    26049: 'Noch nicht umgesetzt (setgen).',   // Champion of Time
    26050: 'Noch nicht umgesetzt (setgen).',   // Lord Afrasastrasz
    26051: 'Noch nicht umgesetzt (setgen).',   // Sky Captain Swayze
    26053: 'Noch nicht umgesetzt (setgen).',   // Twilight Assassin
    26054: 'Noch nicht umgesetzt (setgen).',   // Twilight Frost Evoker
    26055: 'Noch nicht umgesetzt (setgen).',   // Tyrygosa the Blue
    26056: 'Noch nicht umgesetzt (setgen).',   // Valeera
    26057: 'Noch nicht umgesetzt (setgen).',   // Wrathion
    26058: 'Noch nicht umgesetzt (setgen).',   // Wyrmrest Captain
    26059: 'Noch nicht umgesetzt (setgen).',   // Wyrmrest Protector
    26060: 'Noch nicht umgesetzt (setgen).',   // Blackfang Battleweave Tunic
    26061: 'Noch nicht umgesetzt (setgen).',   // Blackhorn's Mighty Bulwark
    26062: 'Noch nicht umgesetzt (setgen).',   // Cowl of Dying Light
    26063: 'Noch nicht umgesetzt (setgen).',   // Deep Earth Mantle
    26064: 'Noch nicht umgesetzt (setgen).',   // Necrotic Boneplate Gauntlets
    26065: 'Noch nicht umgesetzt (setgen).',   // Timepiece of the Bronze Flight
    26067: 'Noch nicht umgesetzt (setgen).',   // Ataraxis, Cudgel of the Warmaster
    26068: 'Noch nicht umgesetzt (setgen).',   // Fangs of the Father
    26069: 'Noch nicht umgesetzt (setgen).',   // Gurthalak, Voice of the Deeps
    26070: 'Noch nicht umgesetzt (setgen).',   // Maw of the Dragonlord
    26071: 'Noch nicht umgesetzt (setgen).',   // No'Kaled, the Elements of Death
    26072: 'Noch nicht umgesetzt (setgen).',   // Souldrinker
    26073: 'Noch nicht umgesetzt (setgen).',   // Ti'tahk, the Steps of Time
    26074: 'Noch nicht umgesetzt (setgen).',   // Visage of the Destroyer
    26075: 'Noch nicht umgesetzt (setgen).',   // Vishanka, Jaws of the Earth
});

// ============================================================================ Handarbeit Aspects of Azeroth Treasure
const TOK27 = { ghoul: 26501, treant: 26502, cultist: 26503, dragonkin: 26504 };
const tok27 = (s, pid, kind, n = 1) => { const out = []; for (let i = 0; i < n; i++) out.push(makeToken(s, TOK27[kind], pid)); return out; };
const onStart27 = id => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });
const onEach27 = id => ({ startOfTurn: (s, c, d, pid) => trig(s, { id, k: 'sot', a: { pid, uid: c.uid, who: d.pid } }) });
const enter27 = (id, k = 'go') => (s, c, pid) => trig(s, { id, k, a: { pid, uid: c.uid } });
const ownAlly27 = (s, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp;
// Karte aus dem Friedhof aus dem Spiel entfernen
const gyRfg27 = (s, uid) => { const l = gyCard(s, uid); if (!l) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); (p.removed = p.removed || []).push(l.c); };
// Oberste Deckkarte verdeckt und erschöpft in die Ressourcenreihe (wie Gloves of Immortal Dusk, cardfx15.js)
const topResDown27 = (s, pid) => { const p = me(s, pid); if (!p.deck.length) return; const c = makeCardInst(p.deck.pop(), false, p.deckOwner || p.id);
    p.resources.push({ card: c, faceUp: false, exhausted: true }); evt(s, 'resEnters', { pid: p.id, faceUp: false, uid: c.uid, id: c.id }); s._hidden = true;
    L(s, tr`${p.hero.name} legt die oberste Deckkarte verdeckt und erschöpft in die Ressourcenreihe.`, '', pid); };
// Hero -X [Health] in diesem Zug (TM 'hp' zählt bei Helden nicht)
STAT_MODS.push((s, c, st) => st === 'hp' && c.type === 'Hero' && c.tm ? tms(s, c, 'heroHp27').reduce((n, m) => n + m.v, 0) : 0);

// ---------------------------------------------------------------- Fähigkeiten
// Army of Undeath: Ongoing: On your turn: [Activate], drei Karten aus einem gegnerischen Friedhof entfernen >>> 3/3-Ghoul; eigene Ghouls Assault 2
const foeGy27 = (s, pid, n) => foePids(s, pid).filter(i => !gyLocked(s, i) && me(s, i).graveyard.length >= n);
FX[26002] = { aura: { assault: (s, src, sp, c) => ownAlly27(s, sp, c) && hasType(c, 'Ghoul') ? 2 : 0 },
    powers: [actPow('army', tr('3/3-Ghoul ins Spiel bringen'), { myTurn: true, canUse: (s, pid) => foeGy27(s, pid, 3).length > 0 || tr('Kein gegnerischer Friedhof mit drei Karten'),
        payExtra: (s, it) => q(s, { op: 'call', k: '26002:pay', a: { pid: it.pl, n: 3 } }), resolve: (s, it) => tok27(s, it.pl, 'ghoul') })],
    k: { pay: (s, a) => { if (a.n <= 0) return finishPrep(s); const l = (a.opp ? [a.opp] : foeGy27(s, a.pid, 3)).flatMap(i => me(s, i).graveyard.map(c => c.uid)); if (!l.length) return abortPrep(s, tr('Keine Karte'));
            mustPick(s, a.pid, tr`Army of Undeath: Karte aus gegnerischem Friedhof entfernen (noch ${a.n})`, 'Army of Undeath', l, '26002:rm', a, u => (gyCard(s, u).c.cost || 0)); },
        rm: (s, a, v) => { const l = v && gyCard(s, v); if (!l) return abortPrep(s, tr('Keine Karte')); gyRfg27(s, v); q(s, { op: 'call', k: '26002:pay', a: { ...a, opp: l.pid, n: a.n - 1 } }); } } };
// Grim Fate: jeder Spieler legt die oberste Deckkarte in den Friedhof; je Ally ein 3/3-Ghoul
FX[26003] = { resolve: (s, it) => { let n = 0; for (const i of livePids(s)) { const p = me(s, i); if (!p.deck.length) continue; const c = makeCardInst(p.deck.pop(), false, p.deckOwner || i); p.graveyard.push(c);
        L(s, tr`Grim Fate: ${p.hero.name} legt ${c.name} in den Friedhof.`, '', i); if (isAllyCard(CARDS[c.id] || c)) n++; } tok27(s, it.pl, 'ghoul', n); } };
// Vile Strike: Ziel-Held -X [Health] in diesem Zug
FX[26004] = { xRange: (s, pid) => ({ min: 0, max: Math.max(0, getReadyRes(me(s, pid))) }), slots: tgtHero16(tr('Ziel-Held'), true),
    resolve: (s, it) => { const t = T(it)[0], h = t && findCharacter(s, t); if (h && (it.x || 0) > 0) addTM(h, { k: 'heroHp27', v: -(it.x || 0), turn: s.turn }); } };
// Mark of Cenarius: anhängen; kommt sie ins Spiel, eine eigene Ziel-Quest ohne Kosten abschließen; +1/+1 je verdeckter eigener Ressource
// "without paying its cost" (EK.questPay: qp.free). Quests mit Zusatzkosten beim Abschließen (questExtra) wären ohne diese Kosten nicht auswertbar – sie sind kein Ziel.
const freeQuests27 = (s, pid) => { const p = me(s, pid); if (blockedQuests(s, pid)) return []; return p.resources.filter(r => r.faceUp && r.card.type === 'Quest' && FX[r.card.id] && !FX[r.card.id].questExtra && !(FX[r.card.id].questCond && FX[r.card.id].questCond(s, pid, r))).map(r => r.card.uid); };
FX[26005] = { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    enter: (s, c, pid) => trig(s, { id: 26005, k: 'q', a: { pid } }),
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo ? faceDownRes(me(s, sp)) : 0, hp: (s, src, sp, c) => c.uid === src.attachedTo ? faceDownRes(me(s, sp)) : 0 },
    k: { q: (s, a) => { const l = freeQuests27(s, a.pid); if (l.length) mustPick(s, a.pid, tr('Mark of Cenarius: eigene Quest ohne Kosten abschließen'), 'Mark of Cenarius', l, '26005:do', a); },
        do: (s, a, v) => { if (!v || !freeQuests27(s, a.pid).includes(v)) return; s.questPrep = { pid: a.pid, uid: v, free: true }; EK.questPay(s, {}); } } };
// Verdant Vengeance: wird ein eigener Treant zerstört, seed counter; zu deinem Zugbeginn mit 10+ Zählern darfst du sie zerstören → zehn 1/1-Treants
FX[26006] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.wasCtrl === pid && hasType(CARDS[sn.id] || {}, 'Treant')) trig(s, { id: 26006, k: 'seed', a: { uid: c.uid } }); },
        startOfTurn: (s, c, d, pid) => { if (d.pid === pid && ((c.counters || {}).seed || 0) >= 10) trig(s, { id: 26006, k: 'sot', a: { pid, uid: c.uid } }); } },
    k: { seed: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'seed', 1); },
        sot: (s, a) => { const c = findCharacter(s, a.uid); if (c && ((c.counters || {}).seed || 0) >= 10) yesNo(s, a.pid, tr('Verdant Vengeance zerstören und zehn Treants ins Spiel bringen?'), 'Verdant Vengeance', '26006:do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (!c) return; destroy(s, c); if (!findCharacter(s, a.uid)) tok27(s, a.pid, 'treant', 10); } } };
// Will of Cenarius: jeder Spieler legt die oberste Deckkarte verdeckt und erschöpft in seine Ressourcenreihe
FX[26007] = { resolve: (s, it) => livePids(s).forEach(i => topResDown27(s, i)) };
// Impaling Shot: Fernkampfschaden = Kosten des Ziel-Allys
FX[26008] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) > 0) heroDmg(s, it.pl, t.uid, t.cost || 0, 'Ranged'); } };
// Punishing Shot: 3 Fernkampf an Ziel-Ally; tödlich → Fernkampfschaden = dessen Kosten an den Helden seines Controllers
FX[26009] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 3, 'Ranged', { after: { k: '26009:fatal', a: { pid: it.pl, u: t.uid, cost: t.cost || 0, opp: ctrlOf(s, t) } } }); },
    k: { fatal: (s, a) => { const t = findCharacter(s, a.u); if (!(a.dealt > 0) || !t || (t.damage || 0) < hpOf(s, t) || a.cost <= 0) return; heroDmg(s, a.pid, heroOf(s, a.opp).uid, a.cost, 'Ranged'); } } };
// Tracker's Mark: an gegnerischen Helden; zu deinem Zugbeginn 1 Fernkampf an ihn; am Ende deines Zuges mit 5+ Schaden in diesem Zug oberste Karte ansehen, darf unter das Deck
FX[26010] = { slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }), resolve: attachTo16, on: { ...onStart27(26010),
        endOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo && dmgTurn24(s, c.attachedTo) >= 5) trig(s, { id: 26010, k: 'eot', a: { pid, uid: c.uid } }); } },
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.attachedTo) heroDmg(s, a.pid, c.attachedTo, 1, 'Ranged'); },
        eot: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h || dmgTurn24(s, h.uid) < 5) return; const o = ctrlOf(s, h), p = me(s, o); if (!p.deck.length) return;
            const id = p.deck[p.deck.length - 1]; s._hidden = true;
            ask(s, { pid: a.pid, prompt: tr`Tracker's Mark: ${CARDS[id].name} unter das Deck legen?`, src: "Tracker's Mark", opts: [{ label: tr('Ja'), v: 1, card: id, ai: (CARDS[id].cost || 0) >= 3 ? 1 : 0 }, { label: tr('Nein'), v: 0, ai: 0.5 }], k: '26010:do', a: { ...a, o, id }, auto: false }); },
        do: (s, a, v) => { const p = me(s, a.o); if (!v || !p.deck.length || p.deck[p.deck.length - 1] !== a.id) return; p.deck.unshift(p.deck.pop()); L(s, tr("Tracker's Mark: Karte unter das Deck gelegt."), '', a.pid); } } };
// Arcane Reflection: Token-Kopie eines eigenen Ziel-Allys
FX[26011] = { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: (s, it) => { const t = T1(s, it); if (t) copyAlly26(s, it.pl, t); } };
// Flame Charge: Zusatzkosten: eine andere Fähigkeit aus der Hand aufdecken; Feuerschaden = deren Kosten an Ziel-Ally
const otherAb27 = (s, pid, card) => me(s, pid).hand.filter(c => c.type === 'Ability' && c.uid !== (card && card.uid));
FX[26012] = { canPlay: (s, pid, card) => otherAb27(s, pid, card).length > 0 || tr('Keine andere Fähigkeit auf der Hand'), slots: slotAlly(tr('Ziel-Ally'), true),
    addCost: (s, it) => { const l = otherAb27(s, it.pl, it.card); if (!l.length) return abortPrep(s, tr('Keine andere Fähigkeit auf der Hand'));
        ask(s, { pid: it.pl, prompt: tr('Flame Charge: andere Fähigkeit aufdecken'), src: 'Flame Charge', opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: c.cost || 0 })), k: '26012:rev', a: {} }); },
    resolve: (s, it) => { const t = T1(s, it), n = it.extra.rev27 || 0; if (t && n > 0) heroDmg(s, it.pl, t.uid, n, 'Fire'); },
    k: { rev: (s, a, v) => { const it = s.chainPrep, c = v && me(s, it.pl).hand.find(x => x.uid === v); if (!c) return abortPrep(s, tr('Keine Karte')); it.extra.rev27 = c.cost || 0;
        L(s, tr`👁 Flame Charge: ${c.name}`, '', it.pl); fxReveal(s, it.pl, c.id, 'Flame Charge'); finishPrep(s); } } };
// Infinite Brilliance: zu deinem Zugbeginn eine Karte ziehen
FX[26013] = { on: onStart27(26013), k: { sot: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Blessing of the Just: anhängen; zu deinem Zugbeginn justice counter; +1/+1 je Zähler
const just27 = (s, src, sp, c) => c.uid === src.attachedTo ? ((src.counters || {}).justice || 0) : 0;
FX[26014] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, on: onStart27(26014), aura: { atk: just27, hp: just27 },
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'justice', 1); } } };
// Condemn: Ziel-Ally zerstören, der einen eigenen Ally angreift
const condemn27 = (s, pid, c) => isAllyLike(c) && isAttackerNow(s, c) && !!s.battle && ownAlly27(s, pid, findCharacter(s, s.battle.def) || {});
FX[26015] = { canPlay: (s, pid) => opposingChars(s, pid, true).some(c => condemn27(s, pid, c)) || tr('Kein Ally greift einen eigenen Ally an'),
    slots: (s, pid) => [{ label: tr('Ally, der einen eigenen Ally angreift'), cands: targetCands(s, pid, { ally: true, filter: c => condemn27(s, pid, c) }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t && condemn27(s, it.pl, t)) destroy(s, t); } };
// Crusader's Armament: an Ziel-Rüstung; +10 [DEF]
FX[26016] = { slots: (s, pid) => [{ label: tr('Ziel-Rüstung'), cands: targetCands(s, pid, { armor: true }), harm: false }], resolve: attachTo16, aura: { def: (s, src, sp, a) => a.uid === src.attachedTo ? 10 : 0 } };
// Mind Wipe: Typ wählen, Ziel-Spieler wirft zufällig ab; hatte die Karte den Typ, eine weitere zufällige
const MW27 = { ability: c => c.type === 'Ability', ally: c => isAllyCard(c), equipment: c => isEquip(c) };
const rndDiscard27 = (s, pid) => { const p = me(s, pid); if (!p.hand.length) return null; const c = p.hand[Math.floor(Math.random() * p.hand.length)]; const id = c.id; EK.discardDo(s, {}, c.uid); return (locate(s, c.uid) || {}).zone === 'hand' ? null : CARDS[id] || c; };
FX[26017] = { modes: () => [{ label: tr('„ability“'), v: 'ability', ai: 1 }, { label: tr('„ally“'), v: 'ally', ai: 1.2 }, { label: tr('„equipment“'), v: 'equipment', ai: 0.8 }],
    resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Mind Wipe: Ziel-Spieler'), src: 'Mind Wipe', opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: isFoePid(s, it.pl, i) ? 2 : 0, plFoe: isFoePid(s, it.pl, i), plSelf: i === it.pl })), k: '26017:do', a: { pid: it.pl, m: it.mode } }),
    k: { do: (s, a, v) => { if (!v) return; const c = rndDiscard27(s, v); const f = MW27[a.m] || MW27.ally; if (c && f(c)) rndDiscard27(s, v); } } };
// Persuasive Resurrection: zu deinem Zugbeginn darfst du einen Ziel-Ally aus einem gegnerischen Friedhof unter deiner Kontrolle ins Spiel bringen
FX[26018] = { on: onStart27(26018), k: { sot: (s, a) => { const l = foePids(s, a.pid).flatMap(i => gyLocked(s, i) ? [] : gyCands(s, i, c => isAllyCard(CARDS[c.id] || c)));
        if (l.length) mayPick(s, a.pid, tr('Persuasive Resurrection: gegnerischen Ally aus dem Friedhof ins Spiel bringen?'), 'Persuasive Resurrection', l, '26018:do', a, u => (gyCard(s, u).c.cost || 0)); },
    do: (s, a, v) => { if (v && gyCard(s, v)) fromGyToPlay(s, v, a.pid); } } };
// Subdue: an gegnerischen Ally, Karte ziehen; er kann nur Helden angreifen
FX[26019] = { slots: slotAlly(tr('Gegnerischer Ziel-Ally'), true, { side: 'enemy' }), resolve: (s, it) => { attachTo16(s, it); drawCards(s, me(s, it.pl), 1); },
    aura: { atkBlock: (s, src, sp, att, d) => att.uid === src.attachedTo && d.type !== 'Hero' } };
// Assassin's Grace: [Activate] >>> Ziel-Ally Stealth; [Activate] >>> Ziel-Ally mit Stealth Assault 2
FX[26020] = { powers: [actPow('ag1', tr('Ziel-Ally: Stealth'), { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'stealth', turn: s.turn }); } }),
    actPow('ag2', tr('Ziel-Ally mit Stealth: Assault 2'), { slots: (s, pid) => [{ label: tr('Ziel-Ally mit Stealth'), cands: targetCands(s, pid, { ally: true, filter: c => hasStealth(s, c) }), harm: false }],
        resolve: (s, it) => { const t = T1(s, it); if (t && hasStealth(s, t)) addTM(t, { k: 'assault', v: 2, turn: s.turn }); } })] };
// Helplessness: statt der Kosten darfst du eine [Rogue]-Fähigkeit abwerfen; Hand des Ziel-Spielers ansehen, eine Karte wählen, er wirft sie ab
const rogueAbHand27 = (s, pid, card) => me(s, pid).hand.filter(c => c.uid !== (card && card.uid) && (CARDS[c.id] || c).type === 'Ability' && ((CARDS[c.id] || c).allowedClasses || []).includes('Rogue'));
FX[26021] = { alt: { label: tr('[Rogue]-Fähigkeit abwerfen statt zu bezahlen'), ai: -2, can: (s, pid, card) => rogueAbHand27(s, pid, card).length > 0,
        pay: (s, it) => { const l = rogueAbHand27(s, it.pl, it.card); ask(s, { pid: it.pl, prompt: tr('Helplessness: [Rogue]-Fähigkeit abwerfen'), src: 'Helplessness', opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -(c.cost || 0) })), k: '26021:alt', a: {} }); } },
    resolve: (s, it) => ask(s, { pid: it.pl, prompt: tr('Helplessness: Ziel-Spieler'), src: 'Helplessness', opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: isFoePid(s, it.pl, i) ? 2 : 0, plFoe: isFoePid(s, it.pl, i), plSelf: i === it.pl })), k: '26021:who', a: { pid: it.pl } }),
    k: { alt: (s, a, v) => { if (v) EK.discardDo(s, {}, v); altDone(s); },
        who: (s, a, v) => { const p = v && me(s, v); if (!p || !p.hand.length) return; if (v !== a.pid) showHand(s, a.pid, v, 'Helplessness');
            ask(s, { pid: a.pid, prompt: tr('Helplessness: Karte wählen, die abgeworfen wird'), src: 'Helplessness', opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: (c.cost || 0) * (isFoePid(s, a.pid, v) ? 1 : -1) })), k: '26021:do', a }); },
        do: (s, a, v) => { if (v) EK.discardDo(s, {}, v); } } };
// Knife Throw: eigener Ziel-Dagger +4 ATK und Thrown in diesem Zug (Thrown: cardfx10.js)
FX[26022] = { slots: (s, pid) => [{ label: tr('Eigener Ziel-Dagger'), cands: targetCands(s, pid, { weapon: true, side: 'friendly', filter: w => w.wsub === 'Dagger' }), harm: false }],
    resolve: (s, it) => { const w = T1(s, it); if (w) { addTM(w, { k: 'atk', v: 4, turn: s.turn }); addTM(w, { k: 'thrown', turn: s.turn }); } } };
// Elemental Balance: 5 Natur an jeden Helden oder 5 Heilung an jedem Helden
FX[26023] = { modes: () => [{ label: tr('5 Naturschaden an jeden Helden'), v: 0, ai: 1 }, { label: tr('5 Heilung an jedem Helden'), v: 1, ai: 0.5 }],
    resolve: (s, it) => { const hs = livePids(s).map(i => heroOf(s, i)); if (it.mode === 1) hs.forEach(h => heroHeal(s, it.pl, h.uid, 5)); else hs.forEach(h => heroDmg(s, it.pl, h.uid, 5, 'Nature')); } };
// Scorching Totem: zu deinem Zugbeginn 1 Feuer je eigenem Ally an gegnerischen Ziel-Helden
FX[26024] = { on: onStart27(26024), k: { sot: (s, a) => { const n = alliesOf(me(s, a.pid)).length; if (n > 0) mustPick(s, a.pid, tr`Scorching Totem: ${n} Feuer an gegnerischen Ziel-Helden`, 'Scorching Totem', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '26024:do', { ...a, n }); },
    do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, a.n, 'Fire'); } } };
// Totemic Cleanse: nur mit eigenem Totem; Ziel-Fähigkeit zerstören
FX[26025] = { canPlay: (s, pid) => totemsOf(me(s, pid)).length > 0 || tr('Du kontrollierst kein Totem'), slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } };
// Curse of the Void: an gegnerischen Helden; zu deinem Zugbeginn 1 Schatten (2 bei 15+ Schaden)
FX[26026] = { slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }), resolve: attachTo16, on: onStart27(26026),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (h) heroDmg(s, a.pid, h.uid, (h.damage || 0) >= 15 ? 2 : 1, 'Shadow'); } } };
// Demonic Torrent: 3 Schatten an jeden Nicht-Demon-Helden und -Ally
FX[26027] = { resolve: (s, it) => livePids(s).flatMap(i => [heroOf(s, i), ...alliesOf(me(s, i))]).filter(c => !isDemon26(c)).forEach(c => heroDmg(s, it.pl, c.uid, 3, 'Shadow')) };
// Karuzak: zu deinem Zugbeginn wählt jeder Gegner: 6 Schatten an seinen Helden oder du ziehst zwei
FX[26028] = { on: onStart27(26028), k: { sot: (s, a) => foePids(s, a.pid).filter(i => !me(s, i).out).forEach(o => q(s, { op: 'call', k: '26028:ask', a: { ...a, o } })),
    ask: (s, a) => ask(s, { pid: a.o, prompt: tr('Karuzak: Wähle'), src: 'Karuzak', opts: [{ label: tr('6 Schatten an deinen Helden'), v: 'a', ai: (() => { const h = heroOf(s, a.o); return hpOf(s, h) - (h.damage || 0) > 12 ? 1 : 0; })() }, { label: tr('Gegner zieht zwei Karten'), v: 'b', ai: 0.5 }], k: '26028:do', a }),
    do: (s, a, v) => { if (v === 'a') { if (findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: heroOf(s, a.o).uid, amt: 6, dt: 'Shadow' }); } else drawCards(s, me(s, a.pid), 2); } } };
// Nether Vision: oberste fünf ansehen, einen Ally aufdecken und auf die Hand, Rest unter das Deck
FX[26029] = { resolve: (s, it) => { const p = me(s, it.pl), n = Math.min(5, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); s._hidden = true;
        const ok = ids.map((id, i) => ({ id, i })).filter(x => isAllyCard(CARDS[x.id])); if (!ok.length) { putBottom(s, it.pl, ids); return; }
        ask(s, { pid: it.pl, prompt: tr('Nether Vision: Ally aufdecken und auf die Hand nehmen'), src: 'Nether Vision', opts: ok.map(x => ({ label: CARDS[x.id].name, v: x.i + 1, card: x.id, ai: cdOf(x).cost || 0 })), k: '26029:do', a: { pid: it.pl, ids } }); },
    k: { do: (s, a, v) => { const ids = [...a.ids]; const id = ids.splice((v || 1) - 1, 1)[0]; L(s, tr`👁 Nether Vision: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Nether Vision');
            if (deckRevealed(s, a.pid, [id], 'Nether Vision', { k: '26029:put', a: { pid: a.pid, rest: ids } })) return; FX[26029].k.put(s, { pid: a.pid, rest: ids, ids: [id] }); },   // aufgedeckt: Warp
        put: (s, a) => { a.ids.forEach(id => me(s, a.pid).hand.push(makeCardInst(id, false, a.pid))); putBottom(s, a.pid, a.rest); } } };
// Raging Stance: Two-Handed Dual Wield; keine Quests, Fähigkeiten, Allies, Rüstungen, Items; Zuschlagen (2) weniger; (4), [Activate] >>> Held und Waffen spielbereit
FX[26030] = { aura: { kw: (s, src, sp, c, k) => (k === 'titanGrip' || k === 'dualWield') && c.uid === heroOf(s, sp).uid,
        noPlay: (s, src, sp, pid, card) => pid === sp && (card.type === 'Ability' || isAllyCard(card) || card.type === 'Armor' || card.type === 'Item'),
        noQuest: (s, src, sp, pid) => pid === sp, strike: (s, src, sp, pid, w) => pid === sp ? -2 : 0 },
    powers: [actPow('rage', tr('Held und Waffen spielbereit machen'), { cost: 4, resolve: (s, it) => { const h = heroOf(s, it.pl); readyCard(s, h); h.weapons.forEach(w => readyCard(s, w)); } })] };
// Shockburst: gegnerische Allies kommen in diesem Zug erschöpft ins Spiel
FX[26031] = { resolve: (s, it) => addPE(s, it.pl, { k: 'shock27' }) };
onEvt('allyEnters', (s, d) => { if (!s.pe || !s.pe.length) return; if (!livePids(s).some(i => isFoePid(s, i, d.pid) && pes(s, i, 'shock27').length)) return; const a = findCharacter(s, d.uid); if (a) a.exhausted = true; });

// ---------------------------------------------------------------- Allies
// Aesa: darf einen Ally aus der Hand aufdecken; heilt deinen Helden um dessen Kosten
FX[26032] = { enter: enter27(26032, 'ask'), k: { ask: (s, a) => { const l = me(s, a.pid).hand.filter(c => isAllyCard(c)); if (!l.length) return;
        ask(s, { pid: a.pid, prompt: tr('Aesa: Ally aus der Hand aufdecken?'), src: 'Aesa', opts: [...l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: c.cost || 0 })), { label: tr('Keinen'), v: 0, ai: 0 }], k: '26032:do', a }); },
    do: (s, a, v) => { const c = v && me(s, a.pid).hand.find(x => x.uid === v); if (!c) return; L(s, tr`👁 Aesa: ${c.name}`, '', a.pid); fxReveal(s, a.pid, c.id, 'Aesa'); if ((c.cost || 0) > 0 && findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, c.cost); } } };
// Ellie Tinkervoid: kommt sie ins Spiel, eine Karte abwerfen; verlässt sie das Spiel, eine Karte ziehen
FX[26033] = { enter: enter27(26033), leave: (s, snap) => { const pid = snap.wasCtrl || snap.owner; if (pid) pushTrig(s, pid, 26033, [{ op: 'call', k: '26033:draw', a: { pid } }]); },
    k: { go: (s, a) => q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Ellie Tinkervoid' } }), draw: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Galabak Barrelmark: eigene Allies +1 ATK beim Angriff auf Helden
FX[26034] = { aura: { atk: (s, src, sp, c, ctx) => ownAlly27(s, sp, c) && ctx && ctx.attacking && ctx.target && ctx.target.type === 'Hero' ? 1 : 0 } };
// Ganvar Singebeard: zu deinem Zugbeginn Feuerschaden = ATK an jeden gegnerischen Helden
FX[26035] = { on: onStart27(26035), k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const n = atkOf(s, c); if (n > 0) foePids(s, a.pid).filter(i => !me(s, i).out).forEach(i => dealDamage(s, { src: c.uid, tgt: heroOf(s, i).uid, amt: n, dt: 'Fire' })); } } };
// Nasala Silvertree: zu Beginn jedes Zuges ein 1/1-Treant
FX[26036] = { on: onEach27(26036), k: { sot: (s, a) => tok27(s, a.pid, 'treant') } };
// Valathar Blackstorm: +1 ATK je Ally in allen Friedhöfen
FX[26037] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? allPl(s).reduce((n, p) => n + p.graveyard.filter(x => isAllyCard(CARDS[x.id] || x)).length, 0) : 0 } };
// Aresan Bloodshield: angreifende Helden -2 ATK im Kampf mit diesem Ally
FX[26038] = { aura: { atk: (s, src, sp, c) => c.type === 'Hero' && !!s.battle && s.battle.att === c.uid && isDefUid(s, src.uid) ? -2 : 0 } };
// Krax Gravesteel: wird er zerstört, gegnerischer Ziel-Ally -2 [Health] in diesem Zug
FX[26039] = { leave: onDestroyed(26039), k: { died: (s, a) => mustPick(s, a.pid, tr('Krax Gravesteel: gegnerischer Ziel-Ally -2 [Health]'), 'Krax Gravesteel', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '26039:do', a),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'hp', v: -2, turn: s.turn }); } } };
// Malazar Eldarch: (3) weniger mit eigenem Pet
FX[26040] = { selfCost: (s, pid) => alliesOf(me(s, pid)).some(c => c.isPet || (c.limitTags || {}).Pet) ? -3 : 0 };
// Mixi Crankhaven: spielst du eine Fähigkeit, einen Ally oder Ausrüstung, 1 unverhinderbarer Heiligschaden an gegnerischen Ziel-Helden
FX[26041] = { on: { cardPlayed: (s, c, d, pid) => { const k = d.card; if (d.pid === pid && k && (k.type === 'Ability' || isAllyCard(k) || isEquip(k))) trig(s, { id: 26041, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Mixi Crankhaven: 1 Heiligschaden an gegnerischen Ziel-Helden'), 'Mixi Crankhaven', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '26041:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Holy', unprev: true }); } } };
// Naroku Sunsteppe: +2/+2 mit einem anderen eigenen Ally, einer Fähigkeit und Ausrüstung
const naroku27 = (s, src, sp, c) => { if (c.uid !== src.uid) return 0; const p = me(s, sp);
    return ownAllies20(s, sp, x => x.uid !== src.uid).length && (p.ongoing || []).some(o => ctrlOf(s, o) === sp) && [...p.hero.weapons, ...p.hero.armors].some(e => ctrlOf(s, e) === sp) ? 2 : 0; };
FX[26042] = { aura: { atk: naroku27, hp: naroku27 } };
// Shumu'zun: (4) >>> Karte ziehen
FX[26043] = { powers: [{ key: 'shumu', label: tr('Karte ziehen'), cost: 4, resolve: (s, it) => drawCards(s, me(s, it.pl), 1) }] };
// Echo of Baine: mit Echo of Baine im eigenen Friedhof: allen Schaden an ihm verhindern, Ferocity
const echoGy27 = (s, pid, id) => !!pid && me(s, pid).graveyard.some(c => c.id === id);
FX[26044] = { aura: { kw: (s, src, sp, c, k) => k === 'ferocity' && c.uid === src.uid && echoGy27(s, sp, 26044) } };
DMG_PREVENT_ALL.push((s, t, tp) => !!t && t.id === 26044 && isAllyLike(t) && active(s, t) && echoGy27(s, ctrlOf(s, t), 26044));
// Echo of Jaina: mit Echo of Jaina im eigenen Friedhof: [Activate] >>> nächste Fähigkeit, nächster Ally oder nächste Ausrüstung in diesem Zug (2) billiger
const jainaCard27 = c => c.type === 'Ability' || isAllyCard(c) || isEquip(c);
FX[26045] = { powers: [actPow('jaina', tr('Nächste Karte (2) billiger'), { canUse: (s, pid) => echoGy27(s, pid, 26045) || tr('Kein Echo of Jaina im Friedhof'), resolve: (s, it) => addPE(s, it.pl, { k: 'jaina27', v: 2 }) })] };
COST_MODS.push((s, pid, card) => jainaCard27(card) ? -pes(s, pid, 'jaina27').filter(m => !m.used).reduce((n, m) => n + m.v, 0) : 0);
onEvt('cardPlayed', (s, d) => { if (d.card && jainaCard27(d.card)) pes(s, d.pid, 'jaina27').forEach(m => { m.used = true; }); });
// Ambassador Chromie: Kampfschaden an verteidigendem Helden → darf sie ins Deck ihres Besitzers mischen; dann zusätzlicher Zug
FX[26046] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero' && isDefNow25(s, t)) trig(s, { id: 26046, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Ambassador Chromie ins Deck mischen und einen zusätzlichen Zug nehmen?'), 'Ambassador Chromie', '26046:do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (!c) return; const o = c.owner || a.pid; leavePlay(s, c, 'deckTop', { destroyed: false }); if (findCharacter(s, a.uid)) return; shuffleInPlace(me(s, o));
            s.extraTurn = { pid: a.pid }; L(s, tr`⏳ Ambassador Chromie: ${me(s, a.pid).hero.name} erhält nach diesem Zug einen zusätzlichen Zug.`, '', a.pid); } } };
// Benedictus: zu Beginn jedes Zuges ein 0/1-Cultist; Cultist erschöpfen >>> er heilt 2 an Benedictus; fünf Cultists erschöpfen >>> 20 Schatten an gegnerischen Ziel-Helden
const cultists27 = (s, pid) => ownAllies20(s, pid, c => hasType(c, 'Cultist') && !isExhausted(s, c) && !cantExhaust(s, c)).map(c => c.uid);
FX[26047] = { on: onEach27(26047), k: { sot: (s, a) => tok27(s, a.pid, 'cultist'),
        pay1: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); s.chainPrep.extra.cult27 = v; finishPrep(s); },
        pay5: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); if (a.n <= 1) return finishPrep(s);
            const l = cultists27(s, a.pid); if (!l.length) return abortPrep(s, tr('Zu wenige Cultists')); mustPick(s, a.pid, tr`Benedictus: Cultist erschöpfen (noch ${a.n - 1})`, 'Benedictus', l, '26047:pay5', { ...a, n: a.n - 1 }); } },
    powers: [{ key: 'bene1', label: tr('Cultist erschöpfen: 2 Heilung an Benedictus'), canUse: (s, pid) => cultists27(s, pid).length > 0 || tr('Kein spielbereiter Cultist'),
            payExtra: (s, it) => mustPick(s, it.pl, tr('Benedictus: Cultist erschöpfen'), 'Benedictus', cultists27(s, it.pl), '26047:pay1', { pid: it.pl }),
            resolve: (s, it, src) => { const c = src || findCharacter(s, it.src), u = it.extra.cult27; if (c && u && findCharacter(s, u)) heal(s, u, c.uid, 2); } },
        { key: 'bene5', label: tr('Fünf Cultists erschöpfen: 20 Schatten'), canUse: (s, pid) => cultists27(s, pid).length >= 5 || tr('Weniger als fünf spielbereite Cultists'), slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }),
            payExtra: (s, it) => mustPick(s, it.pl, tr('Benedictus: Cultist erschöpfen (noch 5)'), 'Benedictus', cultists27(s, it.pl), '26047:pay5', { pid: it.pl, n: 5 }),
            resolve: (s, it, src) => { const c = src || findCharacter(s, it.src), t = T(it)[0]; if (c && t) dealDamage(s, { src: c.uid, tgt: t, amt: 20, dt: 'Shadow' }); } }] };
// Champion of Life: kommt ein anderer Ally unter deiner Kontrolle ins Spiel, heilt er deinen Helden um dessen Kosten
FX[26048] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && a.uid !== c.uid && d.pid === pid && (a.cost || 0) > 0) trig(s, { id: 26048, k: 'go', a: { pid, uid: c.uid, n: a.cost } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } } };
// Champion of Time: ohne spielbereite Ressource bis zu drei eigene Ressourcen spielbereit machen
FX[26049] = { enter: (s, c, pid) => { if (!me(s, pid).resources.some(r => !r.exhausted)) trig(s, { id: 26049, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { const p = me(s, a.pid); if (p.resources.some(r => !r.exhausted)) return; p.resources.filter(r => r.exhausted).slice(0, 3).forEach(r => { r.exhausted = false; }); L(s, tr('Champion of Time: bis zu drei Ressourcen spielbereit.'), '', a.pid); } } };
// Lord Afrasastrasz: am Ende deines Zuges je eigenem Ally ein 1/1-Red Dragonkin; von der Hand: (6), aufdecken und ins Deck mischen >>> sechs 1/1-Red Dragonkin
FX[26050] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 26050, k: 'eot', a: { pid } }); } },
    k: { eot: (s, a) => { const n = alliesOf(me(s, a.pid)).length; if (n) tok27(s, a.pid, 'dragonkin', n); } },
    powers: [{ key: 'afra', label: tr('Aufdecken, ins Deck mischen: sechs Red Dragonkin'), cost: 6, fromHand: true, myTurn: true,
        selfCost: (s, it, src) => { const p = me(s, it.pl), i = p.hand.indexOf(src); if (i < 0) return; p.hand.splice(i, 1); evt(s, 'handLeft', { pid: it.pl, uid: src.uid }); p.deck.push(src.id); shuffleInPlace(p);
            L(s, tr`👁 ${src.name} wird aufgedeckt und ins Deck gemischt.`, '', it.pl); fxReveal(s, it.pl, src.id, src.name); },
        resolve: (s, it) => tok27(s, it.pl, 'dragonkin', 6) }] };
// Sky Captain Swayze: [Activate] >>> andere Ziel-Karte spielbereit machen; (5) >>> 5 Fernkampf an gegnerischen Ziel-Helden
FX[26051] = { powers: [actPow('swayze', tr('Andere Ziel-Karte spielbereit machen'), { slots: (s, pid, src) => [{ label: tr('Andere Ziel-Karte'), cands: [...targetCands(s, pid, { char: true, equipment: true, ability: true }), ...allResCands(s)].filter(u => u !== (src && src.uid)), harm: false,
            ai: u => { const l = locate(s, u); const own = l && l.pid === pid; const ex = l && (l.res ? l.res.exhausted : l.c.exhausted); return own && ex ? 3 : 0; } }],
        resolve: (s, it) => { const u = T(it)[0], l = u && locate(s, u); if (!l) return; if (l.res) l.res.exhausted = false; else readyCard(s, l.c); } }),
    { key: 'swayze5', label: tr('5 Fernkampf an gegnerischen Ziel-Helden'), cost: 5, slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }),
        resolve: (s, it, src) => { const c = src || findCharacter(s, it.src), t = T(it)[0]; if (c && t) dealDamage(s, { src: c.uid, tgt: t, amt: 5, dt: 'Ranged' }); } }] };
// Thrall the World-Shaman: wird er spielbereit, eines wählen: 3 Heilung an deinem Helden oder 3 Natur an gegnerischen Ziel-Helden; (3) >>> Thrall spielbereit
FX[26052] = { on: { readied: (s, c, d, pid) => { if (d.uid === c.uid) trig(s, { id: 26052, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; const h = heroOf(s, a.pid);
            ask(s, { pid: a.pid, prompt: tr('Thrall: Wähle'), src: 'Thrall the World-Shaman', opts: [{ label: tr('3 Heilung an deinem Helden'), v: 'a', ai: (h.damage || 0) >= 3 ? 1.5 : 0.2 }, { label: tr('3 Natur an gegnerischen Ziel-Helden'), v: 'b', ai: 1 }], k: '26052:do', a }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; if (v === 'a') heal(s, c.uid, heroOf(s, a.pid).uid, 3);
            else mustPick(s, a.pid, tr('Thrall: 3 Natur an gegnerischen Ziel-Helden'), 'Thrall the World-Shaman', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '26052:hit', a); },
        hit: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 3, dt: 'Nature' }); } },
    powers: [{ key: 'thrall', label: tr('Thrall spielbereit machen'), cost: 3, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) readyCard(s, c); } }] };
// Twilight Assassin: je anderem Spieler eine Karte ziehen, außer er wählt und wirft eine Karte ab
FX[26053] = { enter: enter27(26053), k: { go: (s, a) => livePids(s).filter(i => i !== a.pid).forEach(o => q(s, { op: 'call', k: '26053:ask', a: { ...a, o } })),
    ask: (s, a) => { const p = me(s, a.o); if (!p.hand.length) { drawCards(s, me(s, a.pid), 1); return; }
        ask(s, { pid: a.o, prompt: tr('Twilight Assassin: Karte abwerfen, sonst zieht der Gegner eine Karte'), src: 'Twilight Assassin', opts: [...p.hand.map(c => ({ label: tr`${c.name} abwerfen`, v: c.uid, card: c.id, ai: isFoePid(s, a.o, a.pid) ? 0.5 - (c.cost || 0) / 10 : -1 })), { label: tr('Nicht abwerfen (Gegner zieht)'), v: 0, ai: isFoePid(s, a.o, a.pid) ? 0 : 1 }], k: '26053:do', a }); },
    do: (s, a, v) => { if (v && me(s, a.o).hand.some(c => c.uid === v)) EK.discardDo(s, {}, v); else drawCards(s, me(s, a.pid), 1); } } };
// Twilight Frost Evoker: 1 Frost an gegnerischen Ziel-Helden oder -Ally für sie und jede andere eigene [Frost]-Karte
const frostN27 = (s, pid, self) => 1 + [...alliesOf(me(s, pid)), ...me(s, pid).hero.weapons, ...me(s, pid).hero.armors].filter(c => c.uid !== self && ctrlOf(s, c) === pid && c.atkType === 'Frost').length;
FX[26054] = { enter: enter27(26054, 'ask'), k: { ask: (s, a) => { const n = frostN27(s, a.pid, a.uid); mustPick(s, a.pid, tr`Twilight Frost Evoker: ${n} Frost an gegnerisches Ziel`, 'Twilight Frost Evoker', targetCands(s, a.pid, { char: true, side: 'enemy' }), '26054:do', { ...a, n }); },
    do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: a.n, dt: 'Frost' }); } } };
// Tyrygosa the Blue: darf eine Nicht-Ongoing-Fähigkeit aus der Hand entfernen; zu deinem Zugbeginn darfst du sie kopieren und die Kopie ohne Kosten spielen
FX[26055] = { enter: enter27(26055, 'ask'), on: onStart27(26055),
    k: { ask: (s, a) => { const l = me(s, a.pid).hand.filter(c => c.type === 'Ability' && !(CARDS[c.id] || c).ongoing).map(c => c.uid); if (l.length) mayPick(s, a.pid, tr('Tyrygosa: Nicht-Ongoing-Fähigkeit aus der Hand entfernen?'), 'Tyrygosa the Blue', l, '26055:rm', a, u => (locate(s, u).c.cost || 0)); },
        rm: (s, a, v) => { const p = me(s, a.pid), c = v && p.hand.find(x => x.uid === v), t = findCharacter(s, a.uid); if (!c) return; p.hand.splice(p.hand.indexOf(c), 1); evt(s, 'handLeft', { pid: a.pid, uid: c.uid }); (p.removed = p.removed || []).push(c);
            L(s, tr`Tyrygosa: ${c.name} wird aus dem Spiel entfernt.`, '', a.pid); if (t) t.tyr27 = { uid: c.uid, id: c.id }; },
        sot: (s, a) => { const t = findCharacter(s, a.uid), m = t && t.tyr27; if (!m) return; const l = locate(s, m.uid); if (!l || l.zone !== 'removed') return;
            const cp = makeCardInst(m.id, false, a.pid); cp.isCopy = true; if (canPlayImmediately(s, a.pid, cp, { free: true })) return;
            yesNo(s, a.pid, tr`Tyrygosa: ${CARDS[m.id].name} kopieren und ohne Kosten spielen?`, 'Tyrygosa the Blue', '26055:play', { ...a, id: m.id }, true); },
        play: (s, a, v) => { if (!v) return; const cp = makeCardInst(a.id, false, a.pid); cp.isCopy = true; playImmediately(s, a.pid, cp, { free: true }); } } };
// Valeera: oberste drei aufdecken; Quests und Locations erschöpft als zusätzliche Ressourcen legen, Rest unter das Deck
FX[26056] = { enter: enter27(26056), k: { go: (s, a) => { const p = me(s, a.pid); let ids = a.ids;   // a.ids: nach Warp übrige Karten
        if (!ids) { const n = Math.min(3, p.deck.length); if (!n) return; ids = p.deck.splice(p.deck.length - n, n).reverse();
            L(s, tr`👁 Valeera: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, a.pid, ids, 'Valeera');
            if (deckRevealed(s, a.pid, ids, 'Valeera', { k: '26056:go', a })) return; }
        const res = ids.filter(id => CARDS[id].type === 'Quest' || CARDS[id].type === 'Location'); putBottom(s, a.pid, ids.filter(id => !res.includes(id)));
        res.forEach(id => q(s, { op: 'call', k: '26056:res', a: { pid: a.pid, id } })); },
    res: (s, a) => { const card = CARDS[a.id]; const up = card.type === 'Location' || !questFaceUpBlocked(s, a.pid);
        if (!up) { FX[26056].k.put(s, a, 0); return; }
        ask(s, { pid: a.pid, prompt: tr`${card.name}: offen oder verdeckt legen?`, src: 'Valeera', opts: [{ label: tr('Offen'), v: 1, ai: 1 }, { label: tr('Verdeckt'), v: 0, ai: 0 }], k: '26056:put', a }); },
    put: (s, a, up) => { const c = makeCardInst(a.id, false, a.pid); s.chain.push({ kind: 'resource', id: newUid('r_'), pl: a.pid, res: c, faceUp: !!up, exh: true, srcId: up ? c.id : null, srcName: up ? c.name : tr('Verdeckte Karte'), label: tr('Ressource') });
        s.win = linkWindow(s, a.pid, s.win); } } };
// Wrathion: zu Beginn jedes Zuges wählt und zerstört der Zugspieler eine Karte, die er kontrolliert
FX[26057] = { on: onEach27(26057), k: { sot: (s, a) => { const l = ownCards26(s, a.who); if (!l.length) return;
        mustPick(s, a.who, tr('Wrathion: eigene Karte zerstören'), 'Wrathion', l, '26057:do', a, u => { const x = locate(s, u); return x && x.zone === 'resource' ? -3 : -cardValue(s, x ? x.c : null); }); },
    do: (s, a, v) => { const l = v && locate(s, v); if (!l) return; if (l.zone === 'resource') destroyResource(s, v); else destroy(s, l.c); } } };
// Wyrmrest Captain: zu deinem Zugbeginn oberste Karte aufdecken; +ATK = deren Kosten in diesem Zug
FX[26058] = { on: onStart27(26058), k: { sot: (s, a) => { const c = findCharacter(s, a.uid), p = me(s, a.pid); if (!c || !p.deck.length) return; const id = p.deck[p.deck.length - 1];
    L(s, tr`👁 Wyrmrest Captain: ${CARDS[id].name}`, '', a.pid); fxReveal(s, a.pid, id, 'Wyrmrest Captain');
    if (deckRevealedTop(s, a.pid, 1, 'Wyrmrest Captain', { k: '26058:atk', a: { ...a, id } })) return; FX[26058].k.atk(s, { ...a, id }); },
    atk: (s, a) => { const c = findCharacter(s, a.uid), id = a.id; if (c && (CARDS[id].cost || 0) > 0) addTM(c, { k: 'atk', v: CARDS[id].cost, turn: s.turn }); } } };   // Kosten der aufgedeckten Karte (auch nach Warp)
// Wyrmrest Protector: eigene Allies haben "Verursacht dieser Ally Schaden an einem gegnerischen Helden, heilt er ebenso viel an deinem Helden"
onEvt('dmg', (s, d) => { if (!(d.amt > 0)) return; const c = d.src && findCharacter(s, d.src); if (!c || !isAllyLike(c) || !active(s, c)) return; const pid = ctrlOf(s, c); const t = findCharacter(s, d.tgt);
    if (!pid || !t || t.type !== 'Hero' || !isFoePid(s, pid, d.tpid)) return; const n = alliesOf(me(s, pid)).filter(x => x.id === 26059 && active(s, x)).length;
    for (let i = 0; i < n; i++) pushTrig(s, pid, 26059, [{ op: 'call', k: '26059:heal', a: { pid, uid: c.uid, n: d.amt } }], c.uid); });
FX[26059] = { k: { heal: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } } };

// ---------------------------------------------------------------- Ausrüstung
// Blackfang Battleweave Tunic: wirft ein Gegner eine Karte ab, 2 Natur an dessen Helden
FX[26060] = { on: { cardDiscarded: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 26060, k: 'go', a: { pid, o: d.pid } }); } }, k: { go: (s, a) => heroDmg(s, a.pid, heroOf(s, a.o).uid, 2, 'Nature', { ability: false }) } };
// Blackhorn's Mighty Bulwark: zu Beginn jedes Zuges spielbereit
FX[26061] = { on: onEach27(26061), k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Cowl of Dying Light: gegnerische Fähigkeit, Ally oder Ausrüstung mit den niedrigsten Kosten auf die Hand des Besitzers (bei Gleichstand wählst du)
const cowl27 = (s, pid) => { const l = targetCands(s, pid, { ally: true, equipment: true, ability: true, side: 'enemy' }).map(u => findCharacter(s, u)).filter(Boolean); if (!l.length) return [];
    const m = Math.min(...l.map(c => c.cost || 0)); return l.filter(c => (c.cost || 0) === m).map(c => c.uid); };
FX[26062] = { enter: enter27(26062, 'ask'), k: { ask: (s, a) => { const l = cowl27(s, a.pid); if (l.length) mustPick(s, a.pid, tr('Cowl of Dying Light: gegnerische Karte mit den niedrigsten Kosten auf die Hand'), 'Cowl of Dying Light', l, '26062:do', a); },
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) bounce(s, t); } } };
// Deep Earth Mantle: spielst du eine Fähigkeit, heilt dein Held sich um deren Kosten
FX[26063] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability' && (d.card.cost || 0) > 0) trig(s, { id: 26063, k: 'go', a: { pid, n: d.card.cost } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.n); } } };
// Necrotic Boneplate Gauntlets: wird ein Ally zerstört, darfst du einen +1-[DEF]-Zähler hinzufügen
FX[26064] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && isAllyCard(CARDS[sn.id] || {})) trig(s, { id: 26064, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Necrotic Boneplate Gauntlets: +1-[DEF]-Zähler hinzufügen?'), 'Necrotic Boneplate Gauntlets', '26064:do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'def', 1); } } };
// Timepiece of the Bronze Flight: unverhinderbarer Heiligschaden an Ziel-Ally = gemeinsamer [DEF] dieser und anderer eigener Rüstungen
FX[26065] = { enter: enter27(26065, 'ask'), k: { ask: (s, a) => mustPick(s, a.pid, tr('Timepiece of the Bronze Flight: Heiligschaden an Ziel-Ally'), 'Timepiece of the Bronze Flight', targetCands(s, a.pid, { ally: true }), '26065:do', a),
    do: (s, a, v) => { if (!v) return; const n = heroOf(s, a.pid).armors.filter(x => x.type === 'Armor' && ctrlOf(s, x) === a.pid).reduce((k, x) => k + defOf(s, x), 0); if (n > 0) heroDmg(s, a.pid, v, n, 'Holy', { unprev: true, ability: false }); } } };
// The Dragon Soul: [Activate] >>> aspect counter; On your turn: [Activate], drei Zähler entfernen >>> Nicht-Helden-Ziel-Karte zerstören
const aspect27 = c => ((c && c.counters) || {}).aspect || 0;
FX[26066] = { powers: [actPow('ds1', tr('Aspect counter hinzufügen'), { resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addCounter(s, c, 'aspect', 1); } }),
    actPow('ds2', tr('Drei Zähler entfernen: Nicht-Helden-Karte zerstören'), { myTurn: true, canUse: (s, pid, src) => aspect27(src) >= 3 || tr('Weniger als drei aspect counters'), selfCost: (s, it, src) => removeCounter(s, src, 'aspect', 3),
        slots: (s, pid) => [{ label: tr('Nicht-Helden-Ziel-Karte'), cands: [...targetCands(s, pid, { ally: true, equipment: true, ability: true }), ...allResCands(s)], harm: true }],
        resolve: (s, it) => { const u = T(it)[0], l = u && locate(s, u); if (!l) return; if (l.zone === 'resource') destroyResource(s, u); else if (l.c.type !== 'Hero') destroy(s, l.c); } })] };
// Ataraxis: Gegner zahlen (3) mehr zum Zuschlagen
FX[26067] = { aura: { strike: (s, src, sp, pid) => isFoePid(s, sp, pid) ? 3 : 0 } };
// Fangs of the Father: Kampfschaden mit dieser Waffe an gegnerischem Helden → eines wählen
FX[26068] = { on: { dmg: (s, c, d, pid) => { if (d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid) && (findCharacter(s, d.tgt) || {}).type === 'Hero' && isFoePid(s, pid, d.tpid)) trig(s, { id: 26068, k: 'ask', a: { pid, o: d.tpid } }); } },
    k: { ask: (s, a) => ask(s, { pid: a.pid, prompt: tr('Fangs of the Father: Wähle'), src: 'Fangs of the Father', opts: [{ label: tr('Gegner wirft zwei zufällige Karten ab'), v: 'a', ai: 2 }, { label: tr('Bis zu zwei Ziel-Allies erschöpfen (nächster Zug nicht bereit)'), v: 'b', ai: 1 },
            { label: tr('Bis zu zwei Poisons aus dem Deck auf die Hand'), v: 'c', ai: me(s, a.pid).deck.some(id => isPoison(CARDS[id])) ? 1.5 : 0 }], k: '26068:do', a }),
        do: (s, a, v) => { if (v === 'a') { rndDiscard27(s, a.o); rndDiscard27(s, a.o); return; }
            if (v === 'b') { q(s, { op: 'call', k: '26068:pickB', a: { ...a, got: [] } }); return; }
            q(s, { op: 'call', k: '26068:poison', a: { ...a, n: 2 } }); },
        pickB: (s, a) => { const l = targetCands(s, a.pid, { ally: true }).filter(u => !a.got.includes(u)); if (a.got.length >= 2 || !l.length) return q(s, { op: 'call', k: '26068:exh', a });
            mayPick(s, a.pid, tr`Fangs of the Father: Ziel-Ally erschöpfen? (noch ${2 - a.got.length})`, 'Fangs of the Father', l, '26068:addB', a, u => isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? 1 : -1); },
        addB: (s, a, v) => { if (!v) return q(s, { op: 'call', k: '26068:exh', a }); q(s, { op: 'call', k: '26068:pickB', a: { ...a, got: [...a.got, v] } }); },
        exh: (s, a) => { for (const u of a.got) { const t = findCharacter(s, u); if (t) { exhaust(s, t); addTM(t, { k: 'noReady', turn: undefined, once: true }); } } },
        poison: (s, a) => { const p = me(s, a.pid); if (a.n <= 0) { shuffleInPlace(p); return; } const ids = [...new Set(p.deck)].filter(id => isPoison(CARDS[id])); s._hidden = true; if (!ids.length) { shuffleInPlace(p); return; }
            ask(s, { pid: a.pid, prompt: tr`Fangs of the Father: Poison suchen (noch ${a.n})`, src: 'Fangs of the Father', opts: [...ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: 1 + (CARDS[id].cost || 0) })), { label: tr('Keine weitere'), v: 0, ai: 0 }], k: '26068:pDo', a }); },
        pDo: (s, a, v) => { const p = me(s, a.pid); if (!v) { shuffleInPlace(p); return; } const i = p.deck.lastIndexOf(v); if (i >= 0) { p.deck.splice(i, 1); L(s, tr`👁 Fangs of the Father: ${CARDS[v].name}`, '', a.pid); fxReveal(s, a.pid, v, 'Fangs of the Father');
                if (deckRevealed(s, a.pid, [v], 'Fangs of the Father', { k: '26068:pPut', a })) return; p.hand.push(makeCardInst(v, false, a.pid)); }   // "reveal them": Warp
            q(s, { op: 'call', k: '26068:poison', a: { ...a, n: a.n - 1 } }); },
        pPut: (s, b) => { const { ids, warpOut, ...a } = b; ids.forEach(v => me(s, a.pid).hand.push(makeCardInst(v, false, a.pid))); q(s, { op: 'call', k: '26068:poison', a: { ...a, n: a.n - 1 } }); } } };
// Gurthalak: ohne Handkarten +2 ATK und (2) weniger zum Zuschlagen
FX[26069] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid && !me(s, sp).hand.length ? 2 : 0, strike: (s, src, sp, pid, w) => w && w.uid === src.uid && !me(s, sp).hand.length ? -2 : 0 } };
// Maw of the Dragonlord: (1) weniger je eigener Quest; schließt du eine Quest ab, heilt dein Held 4
FX[26070] = { selfCost: (s, pid) => -me(s, pid).resources.filter(r => r.faceUp && r.card.type === 'Quest').length,
    on: { questDone: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 26070, k: 'go', a: { pid } }); } }, k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 4); } } };
// No'Kaled: schlägst du mit ihr zu, surge counter; eigene Allies +2 ATK je Zähler
FX[26071] = { on: { strike: (s, c, d, pid) => { if (d.weapon === c.uid && d.pid === pid) trig(s, { id: 26071, k: 'go', a: { uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'surge', 1); } },
    aura: { atk: (s, src, sp, c) => ownAlly27(s, sp, c) ? 2 * ((src.counters || {}).surge || 0) : 0 } };
// Souldrinker: Kampfschaden eines Monster-Helden mit dieser Waffe → heilt ebenso viel an sich, dann +1-ATK-Zähler
FX[26072] = { on: { dmg: (s, c, d, pid) => { const h = findCharacter(s, d.src); if (d.combat && d.amt > 0 && h && h.type === 'Hero' && ctrlOf(s, h) === pid && isMonster22(h) && (d.weapons || []).includes(c.uid)) trig(s, { id: 26072, k: 'go', a: { pid, uid: c.uid, h: h.uid, n: d.amt } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.h)) heal(s, a.h, a.h, a.n); const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'atk1', 1); } } };
// Ti'tahk: das erste Mal je Zug, dass dein Held mit einer Fähigkeit Schaden verursachen würde, +3
DMG_FINAL.push((s, o, t, src, amt) => { if (!(amt > 0) || !o.ability || !src || src.type !== 'Hero') return amt; const w = src.weapons && src.weapons.find(x => x.id === 26073 && active(s, x)); if (!w) return amt;
    const p = me(s, ctrlOf(s, src)); if (p.titahk27 === s.turn) return amt; p.titahk27 = s.turn; return amt + 3; });
FX[26073] = {};
// Visage of the Destroyer: darf einen Ziel-Ally entfernen; Held heilt sich um dessen ATK; verlässt die Waffe das Spiel, kommt der Ally unter der Kontrolle seines Besitzers zurück
FX[26074] = { enter: enter27(26074, 'ask'),
    leave: (s, snap) => { const u = s.visage27 && s.visage27[snap.uid]; if (!u) return; delete s.visage27[snap.uid]; const l = locate(s, u); if (l && l.zone === 'removed') pushTrig(s, snap.wasCtrl || l.pid, 26074, [{ op: 'call', k: '26074:back', a: { u } }]); },
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Visage of the Destroyer: Ziel-Ally aus dem Spiel entfernen?'), 'Visage of the Destroyer', targetCands(s, a.pid, { ally: true }), '26074:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const n = atkOf(s, t); if (removeFromGame(s, t) === false || (locate(s, v) || {}).zone !== 'removed') return;
            if (findCharacter(s, a.uid)) (s.visage27 = s.visage27 || {})[a.uid] = v; else pushTrig(s, a.pid, 26074, [{ op: 'call', k: '26074:back', a: { u: v } }]);
            const h = heroOf(s, a.pid); if (n > 0) heal(s, h.uid, h.uid, n); },
        back: (s, a) => { const l = locate(s, a.u); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); putIntoPlay(s, l.c, l.c.owner || l.pid); } } };
// Vishanka: Long-Range; kommt mit fünf +1-ATK-Zählern; zu deinem Zugbeginn einen entfernen, keiner mehr → zerstören
Object.assign(CARDS[26075], { longRange: true });
FX[26075] = { strikeLR: true, enterCounters: { atk1: 5 }, on: onStart27(26075),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, 'atk1', 1); if (!((c.counters || {}).atk1 > 0)) destroy(s, c); } } };

// ---------------------------------------------------------------- Murozond, The Lord of the Infinite (Master Hero)
// Von der Hand (dein Zug): (3) >>> mit zwölf time counters aus dem Spiel entfernen. Entfernt (dein Zug): (2) >>> einen Zähler entfernen.
// Zu deinem Zugbeginn mit Zähler: einen entfernen. Wird der letzte entfernt, darfst du ihn ins Spiel bringen (CR 301.4a: dein Held wird zu Murozond).
// Im Spiel: das erste Mal, dass du in deinem Zug eine Karte ziehen würdest, stattdessen eine beliebige Karte aus dem Deck suchen.
const time27 = c => ((c && c.counters) || {}).time || 0;
const muroTick27 = (s, pid, uid) => { const l = locate(s, uid); if (!l || l.zone !== 'removed' || time27(l.c) <= 0) return; removeCounter(s, l.c, 'time', 1);
    L(s, tr`Murozond: noch ${time27(l.c)} time counter(s).`, '', pid); if (time27(l.c) === 0) pushTrig(s, pid, 26001, [{ op: 'call', k: '26001:last', a: { pid, uid } }]); };
FX[26001] = { powers: [{ key: 'muro1', label: tr('Mit zwölf time counters aus dem Spiel entfernen'), cost: 3, fromHand: true, myTurn: true,
        resolve: (s, it) => { const l = locate(s, it.src); if (!l || l.zone !== 'hand') return; const p = me(s, l.pid); p.hand.splice(p.hand.indexOf(l.c), 1); evt(s, 'handLeft', { pid: l.pid, uid: l.c.uid });
            l.c.counters = { ...(l.c.counters || {}), time: 12 }; (p.removed = p.removed || []).push(l.c); L(s, tr('Murozond wird mit zwölf time counters aus dem Spiel entfernt.'), '', l.pid); } },
    { key: 'muro2', label: tr('Time counter entfernen'), cost: 2, fromRemoved: true, myTurn: true, canUse: (s, pid, src) => time27(src) > 0 || tr('Keine time counters'),
        resolve: (s, it) => muroTick27(s, it.pl, it.src) }],
    k: { last: (s, a) => { const l = locate(s, a.uid); if (l && l.zone === 'removed') yesNo(s, a.pid, tr('Murozond ins Spiel bringen?'), 'Murozond', '26001:play', a, true); },
        play: (s, a, v) => { const l = v && locate(s, a.uid); if (!l || l.zone !== 'removed') return; const p = me(s, a.pid); const o = me(s, l.pid); o.removed.splice(o.removed.indexOf(l.c), 1); becomeHero(s, p, l.c); },
        search: (s, a) => { const p = me(s, a.pid); s._hidden = true; const ids = [...new Set(p.deck)]; if (!ids.length) return;
            ask(s, { pid: a.pid, prompt: tr('Murozond: beliebige Karte aus dem Deck suchen'), src: 'Murozond', opts: ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })), k: '26001:got', a }); },
        got: (s, a, v) => { const p = me(s, a.pid), i = p.deck.lastIndexOf(v); if (i < 0) return; p.deck.splice(i, 1); p.hand.push(makeCardInst(v, false, a.pid)); shuffleInPlace(p); L(s, tr('Murozond: eine Karte aus dem Deck gesucht.'), '', a.pid); } } };
onEvt('startOfTurn', (s, d) => { const p = me(s, d.pid); if (!p) return; for (const c of (p.removed || []).filter(x => x.id === 26001 && time27(x) > 0)) pushTrig(s, d.pid, 26001, [{ op: 'call', k: '26001:tick', a: { pid: d.pid, uid: c.uid } }]); });
FX[26001].k.tick = (s, a) => muroTick27(s, a.pid, a.uid);
DRAW_REPLACE.push((s, p) => { if (p.hero.id !== 26001 || s.activePlayer !== p.id || p.muro27 === s.turn) return false; p.muro27 = s.turn;
    if ((p.drawn || {}).turn === s.turn) return false; q(s, { op: 'call', k: '26001:search', a: { pid: p.id } }); return true; });

for (let id = 26001; id <= 26075; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
delete CARD_ISSUES[26073];
