// ============================================================================
// STRAND OF THE ANCIENTS – Battleground aus Scourgewar (BG1–BG7), eigener Spielmodus 1 gegen 1 (Set 96 "strand",
// IDs 35001–35007 = 35000 + BG-Nummer). Regeln nach der Regelkarte (Bilder: D:\warcraft tcg\Bonus Scans\Scrourgewar Strand of the Ancients):
//   Starting a round: Der Angreifer (aggressor) bringt einen Demolisher ins Spiel, sein Gegner das blaue und das grüne Tor
//   und eine Cannon; 10 time counters; der Angreifer beginnt.
//   During a round: Helden und Allies haben "On your turn: Exhaust this card >>> Put a rubble counter on a Strand card."
//   Bekommt eine Strand-Karte einen Zähler, wird sie zerstört, wenn ihre rubble counters ≥ ihrer Stärke sind.
//   Ending a round: Am Ende jedes Zuges des Angreifers ein time counter weniger; keiner mehr → Runde endet.
//   Nach Runde 1 wird der andere Spieler Angreifer, nach Runde 2 gewinnt, wer mehr Siegpunkte hat.
// Festlegungen des Nutzers (09.12.2026), die die Regelkarte offen lässt:
//   - Jede Runde ist eine neue Partie (Decks neu gemischt, neue Starthand, Mulligan); nur Siegpunkte und zerstörte Tore bleiben.
//   - Gleichstand nach zwei Runden: wer als Angreifer mehr Tore zerstört hat, gewinnt; sonst unentschieden.
//   - Ein zerstörter Held / leeres Deck: normale Regel (CR 102.1a) – der Spieler verliert das ganze Match.
// Strand-Karten liegen in der eigenen Spielzone p.strand (engine.js: inPlay, locate, isInPlayZone, Ready-Step) und hören beim
// Verlassen des Spiels auf zu existieren (sie gehören zu keinem Deck). Normale Karten zielen nicht auf sie (targetCands kennt die Zone nicht).
// "Exhaust this card" ist kein [Activate]-Symbol (CR 701.3) – Allies dürfen die Kraft also schon im Zug nutzen, in dem sie ins Spiel kommen.
// ============================================================================
const STRAND = { SET: 96, DEMO: 35001, CANNON: 35002, BLUE: 35003, GREEN: 35004, PURPLE: 35005, RED: 35006, YELLOW: 35007, TIME: 10, ROUNDS: 2 };
(function () {
    const card = (num, name, kind, strength, text, x = {}) => {
        const id = 35000 + num;
        const v = { id, name, type: 'Strand', strandType: kind, strength, text, set: STRAND.SET, num, rarity: 'Common', faction: 'Neutral',
            typeLine: 'Strand ' + kind, strandOnly: true, noTest: true, ...x };
        Object.defineProperty(CARDS, id, { value: v, enumerable: false, writable: true, configurable: true });   // nicht im Deck-Builder, Booster, Kartentests
    };
    card(1, 'Battleground Demolisher', 'Demolisher', 5, 'On your turn: Exhaust this card and a hero or ally you control >>> Put two rubble counters on a Cannon or Gate.');
    card(2, 'Antipersonnel Cannon', 'Cannon', 5, 'On your turn: Exhaust this card and a hero or ally you control >>> Put two rubble counters on a Demolisher.');
    card(3, 'Gate of the Blue Sapphire', 'Gate', 6, 'When this gate is destroyed, put the Purple Gate and a Cannon into play. Your opponent puts a Demolisher into play.', { gate: 'Blue' });
    card(4, 'Gate of the Green Emerald', 'Gate', 6, 'When this gate is destroyed, put the Red Gate and a Cannon into play. Your opponent puts a Demolisher into play.', { gate: 'Green' });
    card(5, 'Gate of the Purple Amethyst', 'Gate', 8, 'When this gate is destroyed, your opponent puts a Demolisher into play. If the Red Gate has been destroyed, put the Yellow Gate and two Cannons into play.', { gate: 'Purple' });
    card(6, 'Gate of the Red Sun', 'Gate', 8, 'When this gate is destroyed, your opponent puts a Demolisher into play. If the Purple Gate has been destroyed, put the Yellow Gate and two Cannons into play.', { gate: 'Red' });
    card(7, 'Gate of the Yellow Moon', 'Gate', 10, 'When this Gate is destroyed, end the round. The aggressor scores a victory point for each time counter remaining.', { gate: 'Yellow' });
})();

const isStrand = s => !!(s && s.strand);
const strandOther = (s, pid) => pid === 1 ? 2 : 1;
// Alle Strand-Karten im Spiel (beider Spieler) als { c, pid }
function strandCards(s) { const out = []; if (!s.strand) return out; for (const p of allPl(s)) (p.strand || []).forEach(c => out.push({ c, pid: p.id })); return out; }
const strandKind = c => c && c.type === 'Strand' ? c.strandType : null;
const rubbleOf = c => (c && c.counters && c.counters.rubble) || 0;

// Karte ins Spiel bringen ("put … into play"): eigene Instanz, beginnt bereit und ohne Zähler
function strandPut(s, pid, id) {
    const p = getPlayer(s, pid); p.strand = p.strand || [];
    const c = makeCardInst(id, false, pid);
    c.strandCard = true; c.hasDamageMask = false; c.isFoil = false; c.counters = { rubble: 0 }; c.joinedTurn = s.turn;
    p.strand.push(c);
    L(s, tr`🏰 ${c.name} kommt ins Spiel (${p.hero.name}).`, '', pid);
    return c;
}
// rubble counters hinzufügen; Regelkarte: "When a Strand card gains a counter, destroy it if it has rubble counters greater than or equal to its strength."
function strandAddRubble(s, c, n) {
    if (!c || !c.strandCard || n <= 0) return;
    const l = locate(s, c.uid); if (!l || l.zone !== 'strand') return;
    c.counters = c.counters || {}; c.counters.rubble = rubbleOf(c) + n;
    L(s, tr`🪨 ${c.name}: +${n} Schutt (${c.counters.rubble}/${c.strength}).`, '', l.pid);
    if (rubbleOf(c) >= c.strength) destroy(s, c, { cause: 'rubble' });
}

// ---------------------------------------------------------------- Kräfte
// KI-Wert einer Strand-Karte als Ziel für n rubble counters (chooser = wählender Spieler)
function strandPickVal(s, pid, c, n) {
    const l = locate(s, c.uid); if (!l) return -50;
    if (l.pid === pid) return -30;                                                        // eigene Karte: nie
    const left = c.strength - rubbleOf(c), kills = n >= left;
    let v = 10 + (rubbleOf(c) / c.strength) * 6 + (kills ? 12 : 0);
    if (strandKind(c) === 'Gate') v += c.gate === 'Yellow' ? 8 : 3;                       // Angreifer: Tore bringen das Spiel voran
    if (strandKind(c) === 'Cannon') v += kills ? 2 : -2;
    return v;
}
function strandChoose(s, pid, cands, n, srcName) {
    if (!cands.length) { L(s, tr`${srcName}: Keine passende Strand-Karte im Spiel.`, '', pid); return; }
    ask(s, { pid, prompt: tr`${srcName}: Auf welche Strand-Karte ${n} Schutt legen?`, src: srcName,
        opts: cands.map(c => ({ label: `${c.name} (${rubbleOf(c)}/${c.strength}, ${ctrlOf(s, c) === pid ? tr('eigen') : tr('Gegner')})`, v: c.uid, ai: strandPickVal(s, pid, c, n) })),
        k: 'E:strandRubbleDo', a: { n } });
}
EK.strandRubbleDo = (s, a, uid) => { const c = findCharacter(s, uid); if (c) strandAddRubble(s, c, a.n); };

// Helden und Allies (Regelkarte): "On your turn: Exhaust this card >>> Put a rubble counter on a Strand card."
// Kein Ziel ("a Strand card"): gewählt wird beim Auflösen.
FX_GRANT.strandRubble = { label: tr('Schutt auf eine Strand-Karte'), myTurn: true,
    canUse: (s, pid, src) => src.exhausted ? tr('Bereits erschöpft') : cantExhaust(s, src) ? tr('Kann nicht erschöpft werden') : strandCards(s).length ? true : tr('Keine Strand-Karte im Spiel'),
    selfCost: (s, it, src) => exhaustPaid(s, src),
    resolve: (s, it) => strandChoose(s, it.pl, strandCards(s).map(e => e.c), 1, it.srcName) };
CARD_GRANTS.push((s, c, pid) => s.strand && isChar(c) && !s.strand.over ? ['strandRubble'] : null);

// Cannon / Demolisher: "On your turn: Exhaust this card and a hero or ally you control >>> Put two rubble counters on …"
const strandCrew = (s, pid) => [getPlayer(s, pid).hero, ...getPlayer(s, pid).allies].filter(c => isChar(c) && !c.exhausted && !cantExhaust(s, c));
function strandGunPower(key, label, kinds) {
    return { key, label, myTurn: true,
        canUse: (s, pid, src) => src.exhausted ? tr('Bereits erschöpft') : cantExhaust(s, src) ? tr('Kann nicht erschöpft werden') : strandCrew(s, pid).length ? true : tr('Kein bereiter Held oder Ally'),
        payExtra: (s, it, src) => {
            const crew = strandCrew(s, it.pl);
            // KI: am liebsten einen Charakter, der ohnehin nicht angreifen kann bzw. wenig ATK hat
            const val = c => (canAttackNow(s, c, getPlayer(s, it.pl)) ? 0 : 8) - atkOf(s, c, {}) - (hasProtector(s, c) ? 2 : 0);
            ask(s, { pid: it.pl, prompt: tr`${src.name}: Welchen Helden oder Ally zusätzlich erschöpfen?`, src: src.name,
                opts: crew.map(c => ({ label: targetLabel(s, c.uid, it.pl), v: c.uid, ai: val(c) })), k: 'E:strandCrewPay', a: { src: src.uid } });
        },
        resolve: (s, it) => strandChoose(s, it.pl, strandCards(s).map(e => e.c).filter(c => kinds.includes(strandKind(c))), 2, it.srcName) };
}
EK.strandCrewPay = (s, a, uid) => { exhaustPaid(s, findCharacter(s, a.src)); exhaustPaid(s, findCharacter(s, uid)); q(s, { op: 'call', k: 'E:finishPrep', a: {} }); };
FX[STRAND.DEMO] = { powers: [strandGunPower('demo', tr('2 Schutt auf eine Cannon oder ein Gate'), ['Cannon', 'Gate'])] };
FX[STRAND.CANNON] = { powers: [strandGunPower('cannon', tr('2 Schutt auf einen Demolisher'), ['Demolisher'])] };
for (const id of [STRAND.BLUE, STRAND.GREEN, STRAND.PURPLE, STRAND.RED, STRAND.YELLOW]) FX[id] = FX[id] || {};

// Tore: "When this gate is destroyed, …" – ausgelöster Effekt auf der Kette (Controller des Tors)
onEvt('died', (s, d) => {
    if (!s.strand || !d.snap || !CARDS[d.snap.id] || CARDS[d.snap.id].type !== 'Strand') return;
    const st = s.strand, k = CARDS[d.snap.id];
    L(s, tr`💥 ${k.name} ist zerstört!`, 'log-hit', d.snap.wasCtrl);
    if (k.strandType !== 'Gate') return;
    st.gone.push(d.snap.id);
    st.gates[st.aggr] = (st.gates[st.aggr] || 0) + 1;                                      // Gleichstandsregel: zerstörte Tore je Angreifer
    pushTrig(s, d.snap.wasCtrl, d.snap.id, [{ op: 'call', k: 'E:strandGate', a: { id: d.snap.id, pid: d.snap.wasCtrl } }]);
});
EK.strandGate = (s, a) => {
    const st = s.strand; if (!st || st.over) return;
    const me = a.pid, opp = strandOther(s, me), gone = id => st.gone.includes(id);
    switch (a.id) {
        case STRAND.BLUE: strandPut(s, me, STRAND.PURPLE); strandPut(s, me, STRAND.CANNON); strandPut(s, opp, STRAND.DEMO); break;
        case STRAND.GREEN: strandPut(s, me, STRAND.RED); strandPut(s, me, STRAND.CANNON); strandPut(s, opp, STRAND.DEMO); break;
        case STRAND.PURPLE: strandPut(s, opp, STRAND.DEMO); if (gone(STRAND.RED)) { strandPut(s, me, STRAND.YELLOW); strandPut(s, me, STRAND.CANNON); strandPut(s, me, STRAND.CANNON); } break;
        case STRAND.RED: strandPut(s, opp, STRAND.DEMO); if (gone(STRAND.PURPLE)) { strandPut(s, me, STRAND.YELLOW); strandPut(s, me, STRAND.CANNON); strandPut(s, me, STRAND.CANNON); } break;
        case STRAND.YELLOW: {
            const vp = st.time;
            L(s, tr`🏆 ${getPlayer(s, st.aggr).hero.name} erobert den Strand: ${vp} Siegpunkt(e) für die übrigen Zeitmarken.`, 'log-turn', st.aggr);
            st.vp[st.aggr] = (st.vp[st.aggr] || 0) + vp;
            st.over = true;
            q(s, { op: 'call', k: 'E:strandEndRound', a: {} });                            // Runde endet: eigener Schritt (Kette, Fenster usw. sind danach weg)
            break;
        }
    }
};

// ---------------------------------------------------------------- Runden
// "At the end of each of the aggressor's turns, remove a time counter. If none remain, end the round."
onEvt('endOfTurn', (s, d) => { if (s.strand && !s.strand.over && d.pid === s.strand.aggr) q(s, { op: 'call', k: 'E:strandTime', a: {} }); });
EK.strandTime = (s) => {
    const st = s.strand; if (!st || st.over) return;
    st.time = Math.max(0, st.time - 1);
    L(s, tr`⏳ Zeitmarke entfernt – noch ${st.time}.`, '', st.aggr);
    if (st.time <= 0) { L(s, tr`⏳ Die Zeit ist abgelaufen: ${getPlayer(s, strandOther(s, st.aggr)).hero.name} hält den Strand.`, 'log-turn', strandOther(s, st.aggr)); st.over = true; q(s, { op: 'call', k: 'E:strandEndRound', a: {} }); }
};
EK.strandEndRound = (s) => {
    const st = s.strand; if (!st || s.gameOver) return;
    if (st.round >= STRAND.ROUNDS) return strandFinish(s);
    strandNextRound(s);
};
// Match-Ende nach Runde 2: mehr Siegpunkte; Gleichstand → mehr zerstörte Tore als Angreifer (Festlegung des Nutzers); sonst unentschieden
function strandFinish(s) {
    const st = s.strand, v1 = st.vp[1] || 0, v2 = st.vp[2] || 0, g1 = st.gates[1] || 0, g2 = st.gates[2] || 0;
    const w = v1 !== v2 ? (v1 > v2 ? 1 : 2) : g1 !== g2 ? (g1 > g2 ? 1 : 2) : null;
    st.over = true; st.done = true;
    s.gameOver = true; s.winner = w; s.queue = []; s.win = null; s.pending = null; s.battle = null; s.chain = [];
    L(s, w ? tr`🏆 ${getPlayer(s, w).hero.name} gewinnt Strand of the Ancients (${v1}:${v2} Siegpunkte${v1 === v2 ? tr`, Tore ${g1}:${g2}` : ''}).`
        : tr`Strand of the Ancients endet unentschieden (${v1}:${v2} Siegpunkte, Tore ${g1}:${g2}).`, 'log-turn', w || 1);
}
// Felder, die eine neue Runde übernimmt (Oberfläche, Online, Vorausschau); alles andere beginnt neu (newGameState)
const STRAND_KEEP = ['real', 'humans', 'hotseat', 'spectate', 'stopAll', 'stopAllP', 'raidSeat', 'online', 'netSeats', 'netReady', 'netOpen', 'netMode', 'netBegun', 'fxq', 'look', '_aiSim', 'mstats', 'tutCpu', '_noAutoEnd'];
function strandNextRound(s) {
    const st = s.strand, keep = {};
    for (const k of STRAND_KEEP) if (k in s) keep[k] = s[k];
    const D = st.decks, fresh = newGameState(D[1].hero, D[1].cards, D[2].hero, D[2].cards);
    for (const k of Object.keys(s)) delete s[k];
    Object.assign(s, fresh, keep);
    s._batch = [];
    st.round++; st.aggr = strandOther(s, st.aggr); st.time = STRAND.TIME; st.gone = []; st.over = false;
    s.strand = st;
    s.activePlayer = st.aggr; s.lastTurnOf = { [st.aggr]: 1, [strandOther(s, st.aggr)]: 0 };   // "The aggressor goes first."
    L(s, tr`⚔ Runde ${st.round}: ${s['p' + st.aggr].hero.name} greift an (Siegpunkte ${st.vp[1] || 0}:${st.vp[2] || 0}).`, 'log-turn', st.aggr);
    dealOpeningHands(s);
    strandSetupBoard(s);
    for (const pid of [st.aggr, strandOther(s, st.aggr)]) q(s, { op: 'call', k: 'E:strandMull', a: { pid } });
}
// Mulligan zu Beginn von Runde 2 (CR 101.2: einmal) – als Entscheidung der Engine, damit CPU, Hotseat und Simulation gleich laufen
EK.strandMull = (s, a) => {
    if (!getPlayer(s, a.pid).hand.length) return;
    const ai = typeof aiWantsMulligan === 'function' && aiWantsMulligan(s, a.pid);
    ask(s, { pid: a.pid, prompt: tr('Neue Runde: Starthand behalten oder einmal neu ziehen (Mulligan)?'), src: 'Strand of the Ancients',
        opts: [{ label: tr('Behalten'), v: 0, ai: ai ? 0 : 1 }, { label: 'Mulligan', v: 1, ai: ai ? 1 : 0 }], k: 'E:strandMullDo', a: { pid: a.pid } });
};
EK.strandMullDo = (s, a, v) => { if (v) doMulligan(s, a.pid); };
// "His opponent puts the Blue and Green Gates and a Cannon into play. … He puts a Demolisher into play."
function strandSetupBoard(s) {
    const st = s.strand, def = strandOther(s, st.aggr);
    for (const p of allPl(s)) p.strand = [];
    strandPut(s, st.aggr, STRAND.DEMO);
    strandPut(s, def, STRAND.BLUE); strandPut(s, def, STRAND.GREEN); strandPut(s, def, STRAND.CANNON);
}
// Match beginnen: nach Starthand und Startspieler (der Startspieler ist der erste Angreifer – "The aggressor goes first")
// decks: { 1: { hero, cards }, 2: { hero, cards } } – die Decklisten für die neue Partie in Runde 2
function strandBegin(s, decks) {
    s.strand = { round: 1, aggr: s.activePlayer, time: STRAND.TIME, vp: { 1: 0, 2: 0 }, gates: { 1: 0, 2: 0 }, gone: [], over: false,
        decks: { 1: { hero: decks[1].hero, cards: [...decks[1].cards] }, 2: { hero: decks[2].hero, cards: [...decks[2].cards] } } };
    L(s, tr`⚔ Strand of the Ancients – Runde 1: ${getPlayer(s, s.activePlayer).hero.name} greift an.`, 'log-turn', s.activePlayer);
    strandSetupBoard(s);
}
// DOM-frei (Tests, Simulation): neues Strand-Match mit Starthänden, ohne Mulligan
function newStrandState(hero1, deck1, hero2, deck2, aggr = 1) {
    const s = newGameState(hero1, deck1, hero2, deck2);
    if (aggr === 2) { s.activePlayer = 2; s.lastTurnOf = { 1: 0, 2: 1 }; }
    dealOpeningHands(s);
    strandBegin(s, { 1: { hero: hero1, cards: deck1 }, 2: { hero: hero2, cards: deck2 } });
    flushBatch(s); process(s);
    return s;
}

// ---------------------------------------------------------------- KI-Bewertung (ai.js evaluateState)
// Fortschritt des Angreifers in dieser Runde: Stärke zerstörter Tore + Schutt auf lebenden Toren, Demolisher (je Zug 2 Schutt) und
// Cannons (je Zug 2 Schutt auf Demolisher); dazu die Siegpunkte (entscheiden das Match). Aus Sicht von pid.
const STRAND_W = { vp: 45, prog: 3.2, demo: 1.6, cannon: 1.1 };   // demo/cannon in Schutt-Einheiten
function strandEval(s, pid) {
    const st = s.strand; if (!st || st.done) return 0;
    const o = strandOther(s, pid);
    let score = ((st.vp[pid] || 0) - (st.vp[o] || 0)) * STRAND_W.vp;
    if (st.over) return score;
    let prog = 0;                                                                         // in Schutt-Einheiten
    const soon = Math.min(st.time, 3) / 3;                                                // Demolisher/Cannons wirken nur, solange Zeit bleibt
    for (const id of st.gone) prog += CARDS[id].strength;
    for (const { c } of strandCards(s)) {
        const r = rubbleOf(c), left = 1 - r / c.strength, k = strandKind(c);
        if (k === 'Gate') prog += r;
        else if (k === 'Demolisher') prog += left * STRAND_W.demo * soon;
        else if (k === 'Cannon') prog -= left * STRAND_W.cannon * soon;
    }
    // Ohne Zeit bringt Fortschritt nichts mehr: Gewicht sinkt mit den übrigen Zeitmarken (der Angreifer braucht Zeit bis zum gelben Tor)
    const w = STRAND_W.prog * (0.4 + 0.6 * Math.min(st.time, 6) / 6);
    return score + (pid === st.aggr ? 1 : -1) * prog * w;
}
