// ============================================================================
// WARSONG GULCH – Battleground-Bonusmodus 1 gegen 1 (Set 97 "warsong", IDs 36001 Horde-Flagge, 36002 Allianz-Flagge).
// Regelkarte (©2009 UDC, Bilder: D:\warcraft tcg\Bonus Scans\Warsong Gulch):
//   Each team has a flag that starts the game unclaimed. Unclaimed flags can be attacked like opposing allies. When a flag defends
//   against an ally, it becomes claimed by that ally until that ally leaves play. At the start of your turn, if a friendly ally has a
//   claimed flag and no opposing ally has one, your team scores a victory point (VP) and all flags become unclaimed. If your hero
//   would be destroyed, remove all damage from it and your team loses all VPs instead. The first team to 3 VPs wins the game.
// Festlegungen des Nutzers (09.12.2026), die die Regelkarte offen lässt:
//   - Angreifen darf man nur die gegnerische Flagge, mit Helden und Allies; claimen kann sie nur ein Ally (die Karte: "against an ally").
//   - Die Flaggen haben keine Werte: kein Kampfschaden in beide Richtungen, nicht zerstörbar. Sie sind für Kartentexte kein Ally
//     (kein Ziel, nicht von "all allies" betroffen); Angriffs-Auslöser ("When this ally attacks") lösen normal aus.
//   - Protector darf eine Attacke auf die Flagge abfangen ("like opposing allies", CR 602.2) – dann verteidigt die Flagge nicht.
//   - Claimen und Punkt sind Spielregeln ohne Kette: Claimen, sobald die Flagge verteidigt (CR 602.3, direkt nach dem Protect Point –
//     Glossar "Defender"), der Punkt nach dem Bereitmachen, wenn die Zugbeginn-Effekte auslösen (CR 501.1a).
//   - Leeres Deck: normale Regel (CR 410.6b) – der Spieler verliert.
// Die Flaggen liegen in der Bonus-Zone p.strand (wie die Strand-Karten, engine.js: inPlay/locate/isInPlayZone/Bereitmachen) und
// stehen vorn in der Ally-Reihe. Normale Karten zielen nicht auf sie (targetCands kennt die Zone nicht). Der Träger steht auf der
// Flagge (flag.claimedBy = uid des Allies).
// ============================================================================
const WSG = { SET: 97, HORDE: 36001, ALLIANCE: 36002, WIN: 3 };
const WSG_RULES = 'Each team has a flag that starts the game unclaimed. Unclaimed flags can be attacked like opposing allies. When a flag defends against an ally, it becomes claimed by that ally until that ally leaves play. At the start of your turn, if a friendly ally has a claimed flag and no opposing ally has one, your team scores a victory point (VP) and all flags become unclaimed. If your hero would be destroyed, remove all damage from it and your team loses all VPs instead. The first team to 3 VPs wins the game.';
(function () {
    const card = (num, faction) => {
        const id = 36000 + num;
        const v = { id, name: 'Warsong Gulch', type: 'Flag', text: WSG_RULES, set: WSG.SET, num, rarity: 'Common', faction, typeLine: 'Flag',
            wsgFlag: true, noCombatDmg: true, flagOnly: true, noTest: true };
        Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true });   // nicht im Deck-Builder, Booster, Kartentests
    };
    card(1, 'Horde'); card(2, 'Alliance');
})();
FX[WSG.HORDE] = FX[WSG.HORDE] || {}; FX[WSG.ALLIANCE] = FX[WSG.ALLIANCE] || {};

const isWsg = s => !!(s && s.wsg);
// Alle Flaggen im Spiel als { c, pid } (pid = Team der Flagge)
function wsgFlags(s) { const out = []; if (!s || !s.wsg) return out; for (const p of allPl(s)) (p.strand || []).forEach(c => { if (c.wsgFlag) out.push({ c, pid: p.id }); }); return out; }
// Träger einer Flagge (Ally im Spiel) oder null
function wsgCarrier(s, flag) {
    if (!flag || !flag.claimedBy) return null;
    const l = locate(s, flag.claimedBy);
    return l && l.zone === 'party' && isAllyLike(l.c) ? l.c : null;
}
// Flagge, die dieser Ally trägt (oder null) – für Anzeige und KI
function wsgFlagOf(s, uid) { const e = wsgFlags(s).find(e => e.c.claimedBy === uid); return e ? e.c : null; }
// Spieler, deren Allies gerade eine Flagge tragen
function wsgCarrierPids(s) { const out = new Set(); for (const { c } of wsgFlags(s)) { const a = wsgCarrier(s, c); if (a) out.add(ctrlOf(s, a)); } return out; }

// "Unclaimed flags can be attacked like opposing allies" – nur die Flagge des Gegners (Festlegung des Nutzers), Helden und Allies
ATTACK_EXTRA.push((s, att, pid) => {
    if (!s.wsg || s.wsg.done || !isChar(att)) return [];
    return wsgFlags(s).filter(e => isFoePid(s, pid, e.pid) && !e.c.claimedBy).map(e => e.c);
});
// "When a flag defends against an ally, it becomes claimed by that ally" – sofort, ohne Kette (Festlegung des Nutzers)
onEvt('defends', (s, d) => {
    if (!s.wsg || s.wsg.done) return;
    const flag = findCharacter(s, d.def); if (!flag || !flag.wsgFlag || flag.claimedBy) return;
    const al = locate(s, d.att); if (!al || al.zone !== 'party' || !isAllyLike(al.c)) return;   // nur ein Ally claimt
    flag.claimedBy = al.c.uid;
    L(s, tr`🚩 ${al.c.name} erobert die Flagge von ${getPlayer(s, ctrlOf(s, flag)).hero.name}!`, 'log-turn', al.pid);
    if (isReal(s) && typeof sfx !== 'undefined') sfx.play('flip');
});
// "… until that ally leaves play"
onEvt('left', (s, d) => {
    if (!s.wsg || !d.snap) return;
    for (const { c, pid } of wsgFlags(s)) if (c.claimedBy === d.snap.uid) {
        c.claimedBy = null;
        L(s, tr`🏳 ${d.snap.name} verlässt das Spiel – die Flagge von ${getPlayer(s, pid).hero.name} ist wieder frei.`, '', pid);
    }
});
// Die Flaggen verlassen das Spiel nie und können nicht zerstört werden (keine Health)
LEAVE_BLOCK.push((s, c) => !!(c && c.wsgFlag));
INDESTR.push((s, c) => !!(c && c.wsgFlag));

// "At the start of your turn, if a friendly ally has a claimed flag and no opposing ally has one, your team scores a victory point
// (VP) and all flags become unclaimed." – nach dem Bereitmachen, wenn die Zugbeginn-Effekte auslösen (CR 501.1a), ohne Kette
TURN_START_RULE.push((s, p) => {
    const st = s.wsg; if (!st || st.done || s.gameOver) return;
    const carriers = wsgCarrierPids(s);
    if (!carriers.has(p.id) || [...carriers].some(i => isFoePid(s, p.id, i))) return;
    st.vp[p.id] = (st.vp[p.id] || 0) + 1;
    for (const { c } of wsgFlags(s)) c.claimedBy = null;
    L(s, tr`🏆 ${p.hero.name} bringt die Flagge heim: ${st.vp[p.id]} Siegpunkt(e).`, 'log-turn', p.id);
    if (isReal(s) && typeof sfx !== 'undefined') sfx.play('quest');
    if (st.vp[p.id] >= WSG.WIN) wsgFinish(s, p.id);
});
function wsgFinish(s, w) {
    const st = s.wsg; st.done = true;
    s.gameOver = true; s.winner = w; s.queue = []; s.win = null; s.pending = null; s.battle = null; s.chain = [];
    L(s, tr`🏆 ${getPlayer(s, w).hero.name} gewinnt Warsong Gulch (${st.vp[1] || 0}:${st.vp[2] || 0} Siegpunkte).`, 'log-turn', w);
}
// "If your hero would be destroyed, remove all damage from it and your team loses all VPs instead." – Ersatzeffekt für tödlichen
// Schaden (stateBased: HERO_SAVE) und für "destroy target hero" (destroy: HERO_DESTROY_SAVE). Valthak ("Your hero can't be destroyed")
// prüft die Engine vorher.
function wsgHeroSave(s, p) {
    const st = s.wsg; if (!st || st.done || !p) return false;
    if (alliesOf(p).some(a => a.id === 263 && active(s, a))) return false;
    const lost = st.vp[p.id] || 0;
    p.hero.damage = 0; st.vp[p.id] = 0;
    st.falls = st.falls || { 1: 0, 2: 0 }; st.falls[p.id] = (st.falls[p.id] || 0) + 1;
    L(s, lost ? tr`☠ ${p.hero.name} fällt – aller Schaden wird entfernt, ${lost} Siegpunkt(e) verloren.` : tr`☠ ${p.hero.name} fällt – aller Schaden wird entfernt.`, 'log-hit', p.id);
    return true;
}
HERO_SAVE.push(wsgHeroSave);
HERO_DESTROY_SAVE.push(wsgHeroSave);

// Flaggen ins Spiel: jedes Team die Flagge seiner Fraktion (Helden-Fraktion); gleiche oder neutrale Fraktion: Spieler 1 die eigene
// (neutral: Allianz), Spieler 2 die andere
function wsgPutFlag(s, pid, id) {
    const p = getPlayer(s, pid); p.strand = p.strand || [];
    const c = makeCardInst(id, false, pid);
    c.hasDamageMask = false; c.isFoil = false; c.claimedBy = null; c.joinedTurn = s.turn;
    p.strand.push(c);
    return c;
}
function wsgBegin(s) {
    s.wsg = { vp: { 1: 0, 2: 0 }, falls: { 1: 0, 2: 0 }, done: false };
    const fac = pid => getPlayer(s, pid).hero.faction;
    const f1 = fac(1) === 'Horde' ? WSG.HORDE : WSG.ALLIANCE;
    const f2 = fac(2) === 'Horde' && f1 !== WSG.HORDE ? WSG.HORDE : fac(2) === 'Alliance' && f1 !== WSG.ALLIANCE ? WSG.ALLIANCE : f1 === WSG.HORDE ? WSG.ALLIANCE : WSG.HORDE;
    for (const p of allPl(s)) p.strand = [];
    wsgPutFlag(s, 1, f1); wsgPutFlag(s, 2, f2);
    L(s, tr`🚩 Warsong Gulch: Erobere die gegnerische Flagge und halte sie bis zu deinem Zugbeginn – ${WSG.WIN} Siegpunkte gewinnen.`, 'log-turn', s.activePlayer);
}
// DOM-frei (Tests, Simulation): neue Warsong-Partie mit Starthänden, ohne Mulligan
function newWsgState(hero1, deck1, hero2, deck2, first = 1) {
    const s = newGameState(hero1, deck1, hero2, deck2);
    if (first === 2) { s.activePlayer = 2; s.lastTurnOf = { 1: 0, 2: 1 }; }
    dealOpeningHands(s);
    wsgBegin(s);
    flushBatch(s); process(s);
    return s;
}

// ---------------------------------------------------------------- KI-Bewertung (ai.js evaluateState)
// Nutzerwunsch: Nur Siegpunkte entscheiden. Höchste Priorität hat, selbst Punkte zu holen, direkt danach, gegnerische Punkte zu verhindern;
// den gegnerischen Helden zu töten lohnt nur, wenn er dabei Siegpunkte verliert. Darum:
//   - Siegpunkte (vp) überwiegen alle normalen Posten (ein Ally ist etwa 5–15 wert); 2 Punkte = kurz vor dem Sieg (near).
//   - Trägt nur ein eigener Ally eine Flagge, ist der Punkt beim nächsten Zugbeginn fast sicher (pend); trägt nur ein gegnerischer,
//     gilt dasselbe gegen mich – den Träger zu töten oder selbst zu claimen (dann punktet keiner) ist fast so viel wert.
//   - Ist die eigene Flagge frei und kann der Gegner sie im nächsten Zug angreifen, ohne dass ein bereiter Protector sie schützt,
//     droht ein Claim (guard).
//   - Leben: ai.js skaliert die Lebens-Posten mit wsgHpF – ohne Siegpunkte kostet ein Fall fast nichts (der Held wird geheilt).
const WSG_W = { vp: 110, near: 60, pend: 0.8, carry: 8, guard: 0.3, hp0: 0.12, hpVp: 0.3 };
function wsgHpF(s, pid) { const st = s.wsg; return st && !st.done ? WSG_W.hp0 + WSG_W.hpVp * (st.vp[pid] || 0) : 1; }
function wsgEval(s, pid) {
    const st = s.wsg; if (!st || st.done) return 0;
    const me = getPlayer(s, pid), opp = getOpponent(s, pid), o = opp.id, v = st.vp[pid] || 0, w = st.vp[o] || 0;
    let score = (v - w) * WSG_W.vp + (v >= WSG.WIN - 1 ? WSG_W.near : 0) - (w >= WSG.WIN - 1 ? WSG_W.near : 0);
    const carriers = wsgCarrierPids(s), mine = carriers.has(pid), theirs = carriers.has(o);
    const pend = n => (WSG_W.vp + (n + 1 >= WSG.WIN - 1 ? WSG_W.near : 0) + (n + 1 >= WSG.WIN ? WSG_W.near * 2 : 0)) * WSG_W.pend;
    if (mine && !theirs) score += pend(v);
    if (theirs && !mine) score -= pend(w);
    for (const { c } of wsgFlags(s)) { const a = wsgCarrier(s, c); if (a) score += (ctrlOf(s, a) === pid ? 1 : -1) * WSG_W.carry; }
    // Eigene Flagge frei und ungeschützt gegen gegnerische Allies (die im nächsten Gegnerzug angreifen können)
    const myFlag = (me.strand || []).find(c => c.wsgFlag);
    if (myFlag && !myFlag.claimedBy && !theirs) {
        const raiders = alliesOf(opp).filter(a => !a.isTotem && isAllyLike(a) && active(s, a)).length;
        const guards = alliesOf(me).filter(a => !a.isTotem && hasProtector(s, a) && (!a.exhausted || s.activePlayer === pid)).length;
        if (raiders > guards) score -= pend(w) * WSG_W.guard * Math.min(1, (raiders - guards) / 2 + 0.5);
    }
    return score;
}
