// ============================================================================
// VERHALTEN – Helden der Klassen-Decks 2011 (Sets 68–87, Karten-IDs 30001–30192, Daten in js/cards31.js)
// Alle Kräfte: "(N), Flip <Held> >>> …" (flipPow), "On your turn:" = myTurn, "[Basic]" = basic.
// Schaden, den ein Held mit seiner Kraft zufügt, ist kein Fähigkeitsschaden (ability: false).
// ============================================================================

// Spieler-Effekte "this turn" auf ATK: who = 'own' (eigene Helden und Allies), 'pets' (eigene Pets), 'opp' (gegnerische Allies)
STAT_MODS.push((s, c, st) => {
    if (st !== 'atk' || !s.pe || !s.pe.length) return 0;
    const l = pes(s, null, 'atk31'); if (!l.length) return 0;
    const cp = ctrlOf(s, c); if (!cp) return 0;
    let v = 0;
    for (const m of l) {
        if (m.who === 'own' && cp === m.pid && (c.type === 'Hero' || isAllyLike(c))) v += m.v;
        else if (m.who === 'pets' && cp === m.pid && c.isPet && isAllyLike(c)) v += m.v;
        else if (m.who === 'opp' && isFoePid(s, m.pid, cp) && isAllyLike(c)) v += m.v;
    }
    return v;
});
const fp31 = (label, cost, o) => ({ powers: [flipPow(label, cost, o)] });
const mt31 = (label, cost, o) => fp31(label, cost, { myTurn: true, ...o });
const basic31 = (label, cost, o) => fp31(label, cost, { basic: true, ...o });
const myChars31 = (s, pid) => [heroOf(s, pid), ...ownAllies20(s, pid)];

// Davron of Stormwind: Ziel-Held oder -Ally kann in diesem Zug nicht schützen
FX[30001] = mt31(tr('Ziel kann nicht schützen'), 1, { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'cantProtect', turn: s.turn }); } });
// Leisha of Darnassus: Assault 3 in diesem Zug
FX[30011] = mt31(tr('Held Assault 3'), 3, { resolve: (s, it) => addTM(heroOf(s, it.pl), { k: 'assault', v: 3, turn: s.turn }) });
// Jaral of Gilneas: 3 Naturschaden an Ziel-Ally mit Kosten 4 oder mehr
FX[30021] = mt31(tr('3 Naturschaden an Ally mit Kosten 4+'), 2, { slots: slotAlly(tr('Ziel-Ally mit Kosten 4+'), true, { filter: c => (c.cost || 0) >= 4 }),
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Nature', { ability: false }); } });
// "Six-Shot" Salli Wolfstone: eigene Pets +2 ATK in diesem Zug
FX[30022] = basic31(tr('Eigene Pets +2 ATK'), 2, { resolve: (s, it) => addPE(s, it.pl, { k: 'atk31', who: 'pets', v: 2 }) });
// Rumi of Gnomeregan: 2 Feuer an Ziel-Held und 2 Feuer an Ziel-Ally
FX[30031] = mt31(tr('2 Feuer an Ziel-Held und 2 an Ziel-Ally'), 4, {
    slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: true }, { label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }],
    resolve: (s, it) => { const h = T(it, 0)[0], a = T(it, 1)[0]; if (h) heroDmg(s, it.pl, h, 2, 'Fire', { ability: false }); if (a) heroDmg(s, it.pl, a, 2, 'Fire', { ability: false }); } });
// Saria of Stormwind: Ziel-Ally fügt sich selbst Nahkampfschaden in Höhe seines ATK zu
FX[30041] = mt31(tr('Ziel-Ally fügt sich Schaden = ATK zu'), 5, { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T1(s, it); if (t) dealDamage(s, { src: t.uid, tgt: t.uid, amt: atkOf(s, t), dt: 'Melee' }); } });
// Kaave of the Exodar: heilt 3 an jedem eigenen Helden und Ally
FX[30051] = mt31(tr('Heilt 3 an allen eigenen Charakteren'), 4, { resolve: (s, it) => { const h = heroOf(s, it.pl); myChars31(s, it.pl).forEach(c => heal(s, h.uid, c.uid, 3)); } });
// Skyler Faye: heilt 3 an eigenem Ziel-Ally
FX[30052] = basic31(tr('Heilt 3 an eigenem Ally'), 1, { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'own' }),
    resolve: (s, it) => { const t = T(it)[0]; if (t) heal(s, heroOf(s, it.pl).uid, t, 3); } });
// Elycia of Gilneas: Ziel +2 ATK und Stealth in diesem Zug
FX[30061] = mt31(tr('Ziel +2 ATK und Stealth'), 4, { slots: slotChar(tr('Ziel'), false),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } });
// Taerinar, Fang of Goldrinn: eigene Waffen +2 ATK in diesem Zug
WATK_MODS.push((s, w) => { if (!s.pe || !s.pe.length) return 0; const pid = ctrlOf(s, w); return pid ? pes(s, pid, 'watk31').reduce((n, m) => n + m.v, 0) : 0; });
FX[30062] = basic31(tr('Eigene Waffen +2 ATK'), 3, { resolve: (s, it) => addPE(s, it.pl, { k: 'watk31', v: 2 }) });
// Edaan of the Exodar: heilt 3 an Ziel-Held oder -Ally
FX[30071] = mt31(tr('Heilt 3 an Ziel'), 1, { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T(it)[0]; if (t) heal(s, heroOf(s, it.pl).uid, t, 3); } });
// Vaaros the Venerable: Ziel-Ally +3 ATK in diesem Zug
FX[30072] = basic31(tr('Ziel-Ally +3 ATK'), 3, { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 3, turn: s.turn }); } });
// Gazriz of Gnomeregan: 2 Schatten an Ziel-Ally, heilt sich 1 je so zugefügtem Schaden
FX[30081] = mt31(tr('2 Schatten an Ziel-Ally, heilt sich je Schaden'), 3, { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Shadow', { ability: false, after: { k: '30081:heal', a: { pid: it.pl } } }); },
    k: { heal: (s, a) => { if (a.dealt > 0) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.dealt); } } } });
FX[30081].k = FX[30081].powers[0].k;
// Pierson Vale: 2 Schatten an Ziel-Ally und heilt 2 an sich selbst
FX[30082] = basic31(tr('2 Schatten an Ziel-Ally, heilt sich 2'), 3, { slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T(it)[0], h = heroOf(s, it.pl); if (t) heroDmg(s, it.pl, t, 2, 'Shadow', { ability: false }); q(s, { op: 'call', k: '30082:heal', a: { pid: it.pl } }); } });
FX[30082].k = { heal: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 2); } };
// Stromdak of Ironforge: Deck nach Ausrüstung durchsuchen, aufdecken, auf die Hand
DECK_FILTER26.equip31 = c => isEquip(c);
FX[30091] = mt31(tr('Ausrüstung aus dem Deck suchen'), 5, { resolve: (s, it) => EK.search26(s, { pid: it.pl, filter: 'equip31', src: 'Stromdak of Ironforge' }) });
// Arathyen, the Sun's Shadow: eigenen Ziel-Ghoul spielbereit machen
FX[30101] = basic31(tr('Eigenen Ghoul spielbereit machen'), 2, { slots: slotAlly(tr('Eigener Ziel-Ghoul'), false, { side: 'own', filter: c => hasType(c, 'Ghoul') }),
    resolve: (s, it) => { const t = T1(s, it); if (t) readyCard(s, t); } });
// Baeltor of the Undercity: gegnerische Allies -1 ATK in diesem Zug
FX[30102] = mt31(tr('Gegnerische Allies -1 ATK'), 2, { resolve: (s, it) => addPE(s, it.pl, { k: 'atk31', who: 'opp', v: -1 }) });
// Kamu of Thunder Bluff: 1 Arkan an Ziel je eigenem Helden und Ally
FX[30111] = mt31(tr('1 Arkan je eigenem Charakter an Ziel'), 4, { slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, myChars31(s, it.pl).length, 'Arcane', { ability: false }); } });
// Mahona: oberste vier aufdecken, einen Anhang auf die Hand, Rest unter das Deck (Anhang: CR 400.1)
FX[30112] = basic31(tr('Oberste vier: Anhang auf die Hand'), 2, { resolve: (s, it) => revealPick26(s, it.pl, 4, id => isAttach22(CARDS[id]), 'Mahona, Hand of the Earthmother') });
// Zunjo of Sen'jin: Ziel-Ally -4 ATK in diesem Zug
FX[30121] = mt31(tr('Ziel-Ally -4 ATK'), 2, { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: -4, turn: s.turn }); } });
// Baron Blackwood: 4 Feuer an jeden gegnerischen Helden und 1 Feuer an jeden gegnerischen Ally
FX[30131] = basic31(tr('4 Feuer an gegnerische Helden, 1 an gegnerische Allies'), 5, { resolve: (s, it) => { for (const o of foePids(s, it.pl)) { const p = me(s, o); if (p.out) continue;
    heroDmg(s, it.pl, p.hero.uid, 4, 'Fire', { ability: false }); alliesOf(p).filter(a => ctrlOf(s, a) === o).forEach(a => heroDmg(s, it.pl, a.uid, 1, 'Fire', { ability: false })); } } });
// Zumix of Kezan: zwei Karten ziehen
FX[30132] = mt31(tr('Zwei Karten ziehen'), 4, { resolve: (s, it) => drawCards(s, me(s, it.pl), 2) });
// Haku, Son of Morning: unverhinderbarer Heiligschaden an Ziel = Kosten eines eigenen Allys (beim Auflösen gewählt, nicht gezielt)
FX[30141] = basic31(tr('Unverhinderbarer Heiligschaden = Kosten eines eigenen Allys'), 7, { slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; const l = ownAllies20(s, it.pl).map(c => c.uid); if (!l.length) return;
        mustPick(s, it.pl, tr('Haku: eigenen Ally wählen (Schaden = seine Kosten)'), 'Haku, Son of Morning', l, '30141:do', { pid: it.pl, t }, u => findCharacter(s, u).cost || 0); } });
FX[30141].k = { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c && (c.cost || 0) > 0) heroDmg(s, a.pid, a.t, c.cost, 'Holy', { ability: false, unprev: true }); } };
// Naedia of Silvermoon City: 2 unverhinderbarer Heiligschaden an Ziel
FX[30142] = mt31(tr('2 unverhinderbarer Heiligschaden'), 3, { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Holy', { ability: false, unprev: true }); } });
// Teretha of the Undercity: Ziel-Gegner wählt einen eigenen Ally und gibt ihn auf die Hand seines Besitzers
FX[30151] = mt31(tr('Gegner gibt einen Ally auf die Hand'), 3, { resolve: (s, it) => pickOpp22(s, it.pl, 'Teretha of the Undercity', '30151:opp', { pid: it.pl }) });
FX[30151].k = { opp: (s, a, v) => { if (!v) return; const l = ownAllies20(s, v).map(c => c.uid); if (l.length) mustPick(s, v, tr('Teretha: eigenen Ally auf die Hand geben'), 'Teretha of the Undercity', l, '30151:do', a, u => -cardValue(s, findCharacter(s, u))); },
    do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) bounce(s, c); } };
// Frizlix of Kezan: Ziel-Held oder -Ally erschöpfen
FX[30161] = mt31(tr('Ziel erschöpfen'), 2, { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } });
// Akumo of Thunder Bluff: Ziel-Ally spielbereit machen
FX[30171] = mt31(tr('Ziel-Ally spielbereit machen'), 3, { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) readyCard(s, t); } });
// Kalia of Silvermoon City: Ziel-Spieler wirft eine zufällige Karte ab
FX[30181] = mt31(tr('Ziel-Spieler wirft zufällig ab'), 3, { modes: playerModes(-3, 2), resolve: (s, it) => { if (it.mode) rndDiscard27(s, it.mode); } });
// Gurzak of Orgrimmar: Ziel-Waffe +2 ATK in diesem Zug
FX[30191] = mt31(tr('Ziel-Waffe +2 ATK'), 2, { slots: (s, pid) => [{ label: tr('Ziel-Waffe'), cands: targetCands(s, pid, { weapon: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } });
// Raja'sul the Relentless: eigene Helden und Allies +1 ATK in diesem Zug
FX[30192] = basic31(tr('Eigene Helden und Allies +1 ATK'), 4, { resolve: (s, it) => addPE(s, it.pl, { k: 'atk31', who: 'own', v: 1 }) });
