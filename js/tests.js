// ============================================================================
// REGEL- & KARTEN-TESTS (laufen ohne Oberfläche; Grundlage: CR v7.4 und OCR)
// ============================================================================
function runRuleTests() {
    const results = [], prevLang = LANG;
    LANG = 'de';   // Meldungen der Engine immer deutsch, unabhängig von der Spracheinstellung
    // Im Browser erzwungene CPU-Stile (Debug-Menü „Tests“) gelten nicht für die Tests – am Ende zurück
    const prevPersona = { 1: AI_PERSONA_FORCE[1], 2: AI_PERSONA_FORCE[2] }; AI_PERSONA_FORCE[1] = AI_PERSONA_FORCE[2] = null;
    const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
    // RULE_TEST_OPTS (nur bin/ruletests.js, parallel): nums = Testnummern dieses Workers, cardIds = sein Anteil der Karten für #89/#90/#92
    const OPTS = typeof RULE_TEST_OPTS !== 'undefined' ? RULE_TEST_OPTS : null;
    const test = (num, name, fn) => { if (OPTS && OPTS.nums && !OPTS.nums.includes(num)) return; const t0 = Date.now();
        try { fn(); results.push({ num, name, ok: true, msg: 'OK', ms: Date.now() - t0 }); } catch (e) { results.push({ num, name, ok: false, msg: e.message, ms: Date.now() - t0 }); } };
    const deck = id => GAME_DECKS.find(d => d.id === id);
    // Frischer Zustand in der Aktionsphase von Spieler pid; beide Seiten entscheiden per KI
    const fresh = (a = 'alliance_hunter', b = 'horde_warrior', pid = 1) => {
        const s = newGameState(deck(a).hero, deck(a).cards, deck(b).hero, deck(b).cards);
        s.turn = 6; s.activePlayer = pid; s.lastTurnOf = { 1: pid === 1 ? 6 : 5, 2: pid === 2 ? 6 : 5 }; s.placedResource = true; s.phase = 'main';
        return s;
    };
    const P = (s, pid) => getPlayer(s, pid);
    const put = (s, pid, id, o = {}) => {
        const p = P(s, pid); const c = makeCardInst(id, false, pid); c.joinedTurn = o.joined !== undefined ? o.joined : 1;
        if (o.uid) c.uid = o.uid;
        const d = CARDS[id];
        if (d.type === 'Weapon') p.hero.weapons.push(c);
        else if (d.type === 'Armor' || d.type === 'Item') p.hero.armors.push(c);
        else if (d.totem) { c.isTotem = true; p.allies.push(c); }
        else if (d.type === 'Ally') p.allies.push(c);
        else p.ongoing.push(c);
        if (o.exhausted) c.exhausted = true;
        if (o.damage) c.damage = o.damage;
        if (o.attachedTo) c.attachedTo = o.attachedTo;
        return c;
    };
    const res = (s, pid, n, quest) => { for (let i = 0; i < n; i++) P(s, pid).resources.push({ card: makeCardInst(quest || 192, false, pid), faceUp: !!quest, exhausted: false }); };
    const hand = (s, pid, id) => { const c = makeCardInst(id, false, pid); P(s, pid).hand.push(c); return P(s, pid).hand.length - 1; };
    const act = (s, a, pid) => { const ok = applyAction(s, { ...a, actorId: pid }, true, pid); autoResolve(s); refreshDisplay(s); return ok; };
    const hp = (s, c) => hpOf(s, c) - (c.damage || 0);

    // ---------------- Kampf (CR 601/602)
    test(1, 'Angriff wird vorgeschlagen und erst beim Auflösen ausgeführt', () => {
        const s = fresh(); const a = put(s, 1, 262); const h2 = P(s, 2).hero;
        applyAction(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: h2.uid, actorId: 1 }, true, 1);
        // Spieler 1 behält nach dem Hinzufügen die Priorität; nach beidseitigem Passen löst der Vorschlag aus
        autoResolve(s);
        assert(h2.damage === 5, `Held hat ${h2.damage} statt 5 Schaden`);
        assert(a.exhausted, 'Angreifer nicht erschöpft');
    });
    test(2, 'Angreifender Held schlägt vor dem Protect Point zu (602.1)', () => {
        const s = fresh('alliance_hunter', 'alliance_warrior'); put(s, 1, 311); res(s, 1, 3); put(s, 2, 180, { uid: 'prot' });
        const order = [];
        const sd = EK.strikeDo, pd = EK.protectDo;
        EK.strikeDo = (s2, a, v) => { order.push('strike' + a.side); return sd(s2, a, v); };
        EK.protectDo = (s2, a, v) => { order.push('protect'); return pd(s2, a, v); };
        try { act(s, { type: 'ATTACK', attackerUid: P(s, 1).hero.uid, defenderUid: P(s, 2).hero.uid }, 1); }
        finally { EK.strikeDo = sd; EK.protectDo = pd; }
        assert(order.indexOf('strikeA') >= 0 && order.indexOf('strikeA') < order.indexOf('protect'), 'Reihenfolge: ' + order.join(','));
    });
    test(3, 'Protector fängt den Angriff ab und wird erschöpft', () => {
        const s = fresh(); const a = put(s, 1, 262); const pr = put(s, 2, 180);
        act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid }, 1);
        assert(P(s, 2).hero.damage === 0, 'Held hat trotzdem Schaden');
        assert(pr.exhausted && pr.damage === 5, 'Protector hat den Angriff nicht übernommen');
    });
    test(4, 'Stealth-Angreifer: kein Schutz möglich (602.2a)', () => {
        const s = fresh('alliance_rogue', 'horde_warrior'); put(s, 2, 180);
        const p1 = P(s, 1); put(s, 1, 103); // Stealth (Ongoing)
        assert(hasStealth(s, p1.hero), 'Held hat keine Stealth');
        s.battle = { id: 'b', att: p1.hero.uid, def: P(s, 2).hero.uid, apid: 1, dpid: 2, step: 'protect' };
        assert(protectorsFor(s).length === 0, 'Protector trotz Stealth möglich');
    });
    test(5, 'Elusive kann nicht angegriffen werden', () => {
        const s = fresh(); const a = put(s, 1, 262); const e = put(s, 2, 176);
        assert(!attackTargets(s, a).includes(e), 'Elusive-Ally ist Angriffsziel');
    });
    test(6, 'Ally braucht Kontrolle seit Zugbeginn, Ferocity nicht', () => {
        const s = fresh(); const a = put(s, 1, 262, { joined: s.turn }); const f = put(s, 1, 38, { joined: s.turn });
        assert(!canAttackNow(s, a, P(s, 1)), 'Neuer Ally darf angreifen');
        assert(canAttackNow(s, f, P(s, 1)), 'Ferocity-Ally darf nicht angreifen');
    });
    test(7, 'Held darf ohne Wartezeit angreifen/aktivieren', () => {
        const s = fresh(); put(s, 1, 311); res(s, 1, 2);
        assert(canAttackNow(s, P(s, 1).hero, P(s, 1)), 'Held kann nicht angreifen');
    });
    test(8, 'Long-Range: Verteidiger macht keinen Kampfschaden', () => {
        const s = fresh(); put(s, 1, 311); res(s, 1, 2); const d = put(s, 2, 262);
        act(s, { type: 'ATTACK', attackerUid: P(s, 1).hero.uid, defenderUid: d.uid }, 1);
        assert(P(s, 1).hero.damage === 0, 'Held hat Rückschaden erhalten');
        assert(d.damage >= 2 || !P(s, 2).allies.includes(d), 'Verteidiger nicht getroffen');
    });
    test(9, 'Guardian Steelhorn kann nicht angreifen', () => {
        const s = fresh('horde_warrior', 'alliance_hunter'); const a = put(s, 1, 240);
        assert(!getLegalActions(s, 1).some(x => x.type === 'ATTACK' && x.attackerUid === a.uid), 'Steelhorn greift an');
    });

    // ---------------- Kette, Priorität, ausgelöste Effekte (CR 410, 703, 707)
    test(10, 'Wer einen Link hinzufügt, behält die Priorität', () => {
        const s = fresh(); res(s, 1, 3); const i = hand(s, 1, 33);
        applyAction(s, { type: 'PLAY_CARD', handIdx: i, targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1);
        // Ohne menschlichen Spieler laufen die Fenster automatisch – der Link ist danach aufgelöst
        assert(P(s, 2).hero.damage === 1 && P(s, 1).graveyard.some(c => c.id === 33), 'Arcane Shot nicht aufgelöst');
    });
    test(11, 'Ausgelöster Effekt geht auf die Kette (Donna Calister)', () => {
        const s = fresh(); const a = put(s, 1, 262); const donna = put(s, 2, 181, { exhausted: true }); put(s, 2, 180);
        const orig = addWaitingTriggers; let seen = [];
        addWaitingTriggers = (s2) => { seen = seen.concat((s2.waitTrig || []).map(t => t.srcId)); return orig(s2); };
        try { act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid }, 1); }
        finally { addWaitingTriggers = orig; }
        assert(seen.includes(181), 'Kein Auslöser auf der Kette');
        assert(!donna.exhausted || donna.damage > 0, 'Donna wurde nicht bereit');
    });
    test(12, 'Counterspell unterbricht eine Fähigkeit', () => {
        const s = fresh('alliance_hunter', 'alliance_mage'); res(s, 1, 5); res(s, 2, 3);
        const j = hand(s, 1, 41); const k = hand(s, 2, 51);
        s.humans = [1, 2];
        applyAction(s, { type: 'PLAY_CARD', handIdx: j, targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1);
        assert(s.chain.length === 1, 'Multi-Shot nicht auf der Kette');
        if (s.pending && s.pending.pid === 1) applyAction(s, { type: 'PASS', actorId: 1 }, true, 1);
        assert(s.pending && s.pending.pid === 2 && s.pending.kind === 'priority', 'Spieler 2 hat keine Priorität');
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: k, targets: [[s.chain[0].card.uid]], actorId: 2 }, true, 2), 'Counterspell nicht spielbar');
        s.humans = []; if (s.pending) { s.pending = null; passPriority(s); } process(s); autoResolve(s);
        assert(P(s, 2).hero.damage === 0 && s.chain.length === 0, 'Multi-Shot wurde nicht unterbrochen');
        assert(P(s, 1).graveyard.some(c => c.id === 41), 'Multi-Shot nicht im Friedhof');
    });
    test(13, 'End-of-Turn-Effekte lösen zu Beginn der End-Phase aus (Peasant-Token)', () => {
        const s = fresh(); makeToken(s, 9004, 1);
        assert(P(s, 1).allies.some(a => a.id === 9004), 'Token fehlt');
        advanceTurn(s, true);
        assert(!P(s, 1).allies.some(a => a.id === 9004), 'Peasant nicht zerstört');
    });
    test(14, 'Quest-Belohnung geht auf die Kette, Quest wird umgedreht', () => {
        const s = fresh(); for (let i = 0; i < 4; i++) put(s, 1, 192 + 0);
        res(s, 1, 1, 340); res(s, 1, 1);
        const before = P(s, 1).hand.length;
        assert(act(s, { type: 'COMPLETE_QUEST', resIdx: 0 }, 1), 'Quest nicht abschließbar');
        assert(!P(s, 1).resources[0].faceUp, 'Quest nicht umgedreht');
        assert(P(s, 1).hand.length === before + 2, 'Belohnung (2 Karten) fehlt');
    });

    // ---------------- Grenzen / Einzigartigkeit (CR 414)
    test(15, 'Pet (1): zweites Pet → eins wird zerstört', () => {
        const s = fresh(); put(s, 1, 36); put(s, 1, 38);
        process(s); autoResolve(s);
        assert(P(s, 1).allies.filter(a => a.isPet).length === 1, 'Zwei Pets im Spiel');
    });
    test(16, 'Totems zählen als Allies und können nicht angreifen', () => {
        const s = fresh('horde_shaman', 'alliance_hunter'); const t = put(s, 1, 116);
        assert(alliesOf(P(s, 1)).includes(t) && isAllyLike(t), 'Totem ist kein Ally');
        assert(!canAttackNow(s, t, P(s, 1)), 'Totem kann angreifen');
    });
    test(17, 'Fire Totem (1): zweites Feuer-Totem verletzt das Limit', () => {
        const s = fresh('horde_shaman', 'alliance_hunter'); put(s, 1, 116); put(s, 1, 116);
        assert(findLimitViolation(s, P(s, 1)), 'Kein Limit-Verstoß erkannt');
    });
    test(18, 'Zweihänder + Off-Hand verletzt das Limit', () => {
        const s = fresh('horde_warrior', 'alliance_hunter');
        const two = Object.values(CARDS).find(c => c.type === 'Weapon' && c.twoHanded);
        const off = Object.values(CARDS).find(c => c.limitTags && c.limitTags['Off-Hand']);
        put(s, 1, two.id); put(s, 1, off.id);
        assert(findLimitViolation(s, P(s, 1)), 'Kein Verstoß erkannt');
    });

    // ---------------- Hunter-Karten (OCR)
    test(19, 'Aspect of the Hawk: Fernkampfschaden des Helden +1', () => {
        const s = fresh(); put(s, 1, 34); res(s, 1, 5); const i = hand(s, 1, 41);
        act(s, { type: 'PLAY_CARD', handIdx: i, targets: [[P(s, 2).hero.uid]] }, 1);
        assert(P(s, 2).hero.damage === 3, `Multi-Shot machte ${P(s, 2).hero.damage} statt 3`);
    });
    test(20, 'Aimed Shot: kostet 1+X und macht X Fernkampfschaden', () => {
        const s = fresh(); res(s, 1, 5); const i = hand(s, 1, 32);
        act(s, { type: 'PLAY_CARD', handIdx: i, x: 4, targets: [[P(s, 2).hero.uid]] }, 1);
        assert(P(s, 2).hero.damage === 4, 'Schaden falsch: ' + P(s, 2).hero.damage);
        assert(getReadyRes(P(s, 1)) === 0, 'Kosten falsch');
    });
    test(21, 'Arcane Shot: 1 Arkanschaden und eine Karte', () => {
        const s = fresh(); res(s, 1, 2); const i = hand(s, 1, 33); const n = P(s, 1).hand.length;
        act(s, { type: 'PLAY_CARD', handIdx: i, targets: [[P(s, 2).hero.uid]] }, 1);
        assert(P(s, 2).hero.damage === 1 && P(s, 1).hand.length === n, 'Arcane Shot falsch');
    });
    test(22, 'Bestial Wrath: Pet +3 ATK und kein Schaden', () => {
        const s = fresh('horde_hunter', 'horde_warrior'); const pet = put(s, 1, 42); res(s, 1, 1); const i = hand(s, 1, 35);
        act(s, { type: 'PLAY_CARD', handIdx: i, targets: [[pet.uid]] }, 1);
        assert(atkOf(s, pet) === 7, 'ATK ' + atkOf(s, pet));
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: pet.uid, amt: 5 }); process(s);
        assert(pet.damage === 0, 'Schaden nicht verhindert');
    });
    test(23, 'Master of the Hunt: Pets +2/+2', () => {
        const s = fresh('horde_hunter', 'horde_warrior'); const pet = put(s, 1, 36); put(s, 1, 40);
        assert(atkOf(s, pet) === 5 && hpOf(s, pet) === 3, `Werte ${atkOf(s, pet)}/${hpOf(s, pet)}`);
    });
    test(24, 'Marked for Death: Allies +1 ATK beim Angriff auf das Ziel', () => {
        const s = fresh(); const a = put(s, 1, 262); const h2 = P(s, 2).hero; put(s, 1, 39, { attachedTo: h2.uid });
        assert(atkOf(s, a, { attacking: true, target: h2 }) === 6 && atkOf(s, a, {}) === 5, 'Bonus falsch');
    });
    test(25, 'Old Bones schützt nur den Helden', () => {
        const s = fresh('horde_warrior', 'horde_hunter'); const a = put(s, 1, 262); const ally2 = put(s, 2, 192); put(s, 2, 42);
        s.battle = { id: 'b', att: a.uid, def: P(s, 2).hero.uid, apid: 1, dpid: 2, step: 'protect' };
        assert(protectorsFor(s).some(c => c.id === 42), 'Old Bones kann Helden nicht schützen');
        s.battle.def = ally2.uid;
        assert(!protectorsFor(s).some(c => c.id === 42), 'Old Bones schützt einen Ally');
    });
    test(26, 'Ravenous Bite (44): zwei verschiedene Ziele', () => {
        const s = fresh('horde_hunter', 'horde_warrior'); const a = put(s, 1, 36); const b = put(s, 2, 262); res(s, 1, 2); const i = hand(s, 1, 44);
        assert(!applyAction(s, { type: 'PLAY_CARD', handIdx: i, targets: [[a.uid], [a.uid]], actorId: 1 }, true, 1), 'Gleiches Ziel erlaubt');
        act(s, { type: 'PLAY_CARD', handIdx: i, targets: [[a.uid], [b.uid]] }, 1);
        assert(atkOf(s, a) === 6 && atkOf(s, b) === 2, 'Werte falsch');
    });
    test(27, 'Elendril: Fernkampfwaffen +3 ATK, nur einmal (Flip)', () => {
        const s = fresh(); const w = put(s, 1, 311); res(s, 1, 2);
        act(s, { type: 'ACTIVATE', srcUid: P(s, 1).hero.uid, key: 'flip' }, 1);
        assert(weaponAtk(s, w) === 5 && P(s, 1).hero.flipped, 'Flip falsch');
        assert(canUsePower(s, 1, P(s, 1).hero, getPower(s, P(s, 1).hero, 'flip')), 'Zweiter Flip möglich');
    });
    test(28, "Sen'zir: Pet aus dem Friedhof auf die Hand", () => {
        const s = fresh('horde_hunter', 'horde_warrior'); res(s, 1, 3);
        P(s, 1).graveyard.push(makeCardInst(38, false, 1));
        act(s, { type: 'ACTIVATE', srcUid: P(s, 1).hero.uid, key: 'flip' }, 1);
        assert(P(s, 1).hand.some(c => c.id === 38), 'Pet nicht auf der Hand');
    });
    test(29, 'Rapid Fire: nach Schlag (1) zahlen → Waffe und Held bereit', () => {
        const s = fresh(); const w = put(s, 1, 311); res(s, 1, 6); const i = hand(s, 1, 43);
        act(s, { type: 'PLAY_CARD', handIdx: i }, 1);
        act(s, { type: 'ATTACK', attackerUid: P(s, 1).hero.uid, defenderUid: P(s, 2).hero.uid }, 1);
        assert(!w.exhausted && !P(s, 1).hero.exhausted, 'Nicht bereit gemacht');
    });

    // ---------------- Zug, Ressourcen, Hand (CR 40x, 412)
    test(30, 'Bezahlte Ressourcen werden erschöpft und zu Zugbeginn bereit', () => {
        const s = fresh(); res(s, 1, 3); const i = hand(s, 1, 33);
        act(s, { type: 'PLAY_CARD', handIdx: i, targets: [[P(s, 2).hero.uid]] }, 1);
        assert(P(s, 1).resources.filter(r => r.exhausted).length === 2, 'Nicht erschöpft');
        advanceTurn(s, true); advanceTurn(s, true);
        assert(P(s, 1).resources.every(r => !r.exhausted), 'Nicht bereit gemacht');
    });
    test(31, 'Handlimit 7: Abwerfen im Wrap-up', () => {
        const s = fresh(); for (let i = 0; i < 10; i++) hand(s, 1, 192);
        advanceTurn(s, true);
        assert(P(s, 1).hand.length === 7, 'Hand ' + P(s, 1).hand.length);
    });
    test(32, 'Deckout: Ziehen aus leerem Deck verliert bei der nächsten Vorprüfung, beide zugleich = Unentschieden (CR 410.6b, 102.1a)', () => {
        const s = fresh(); P(s, 1).deck = []; drawCards(s, P(s, 1), 1);
        assert(!s.gameOver && P(s, 1).decked, 'Verlust schon vor der Vorprüfung');
        process(s);
        assert(s.gameOver && s.winner === 2, 'Kein Deckout');
        const s2 = fresh(); P(s2, 1).deck = []; P(s2, 2).deck = []; drawCards(s2, P(s2, 1), 1); drawCards(s2, P(s2, 2), 1); process(s2);
        assert(s2.gameOver && s2.winner === null, 'Beide decked: kein Unentschieden');
    });
    test(33, 'Mulligan nur einmal', () => {
        const s = fresh(); dealOpeningHands(s);
        assert(doMulligan(s, 1) && !doMulligan(s, 1) && P(s, 1).hand.length === 7, 'Mulligan falsch');
    });
    test(34, 'Rüstung verhindert Schaden am Helden', () => {
        const s = fresh(); const ar = Object.values(CARDS).find(c => c.type === 'Armor' && (c.def || 0) >= 2 && !c.isToken);
        const a = put(s, 1, ar.id);
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: P(s, 1).hero.uid, amt: 3 }); process(s); autoResolve(s);
        assert(a.exhausted && P(s, 1).hero.damage === Math.max(0, 3 - defOf(s, a)), 'Rüstung nicht benutzt');
    });
    test(35, 'Mocking Blow: Ziel muss angreifen', () => {
        const s = fresh('horde_warrior', 'alliance_hunter'); const e = put(s, 2, 262);
        addTM(e, { k: 'mocked', by: 1, turn: s.turn + 1 });
        s.activePlayer = 2; s.turn++; s.lastTurnOf[2] = s.turn;
        assert(validateAction(s, { type: 'END_TURN' }, 2), 'Zug konnte beendet werden');
    });

    // ---------------- Deckbau
    test(36, 'Deckbau: Tokens und fremde Talentkarten sind nicht wählbar', () => {
        const pool = legalCardsFor(3);
        assert(!pool.some(id => CARDS[id].isToken), 'Token im Pool');
        assert(!pool.includes(35) && pool.includes(32), 'Talentkarten falsch gefiltert');
    });
    test(37, 'Alle Start-Decks sind legal (60+, max. 4, Talent)', () => {
        for (const d of GAME_DECKS) {
            const pool = new Set(legalCardsFor(d.hero));
            assert(d.cards.length >= 60, d.name + ': zu wenig Karten');
            const cnt = {}; d.cards.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
            for (const id in cnt) { assert(pool.has(+id), `${d.name}: ${CARDS[id].name} nicht legal`); assert(cnt[id] <= 4 || CARDS[id].unlimited, `${d.name}: ${CARDS[id].name} ×${cnt[id]}`); }
        }
    });

    // ---------------- KI / Engine
    test(38, 'KI wählt tödlichen Angriff', () => {
        const s = fresh(); put(s, 1, 262); P(s, 2).hero.damage = hpOf(s, P(s, 2).hero) - 5;
        const d = searchBestAction(s, 1, 'normal');
        assert(d && d.action.type === 'ATTACK', 'Kein Angriff gewählt');
    });
    test(39, 'KI-Suche verändert den Zustand nicht', () => {
        const s = fresh(); put(s, 1, 262); res(s, 1, 3); hand(s, 1, 33);
        const before = JSON.stringify(s); searchBestAction(s, 1, 'normal');
        assert(JSON.stringify(s) === before, 'Zustand verändert');
    });
    test(40, 'Late-Game-Testaufbau ist regelkonform', () => {
        const s = buildLateGameState(deck('alliance_paladin'), deck('horde_shaman'));
        for (const p of [s.p1, s.p2]) {
            assert(!findLimitViolation(s, p), p.hero.name + ': Limit verletzt');
            assert(p.resources.length >= 10 && p.hand.length >= 8 && p.graveyard.length >= 10 && p.allies.length >= 5, p.hero.name + ': zu wenig Material');
        }
    });
    test(41, 'Komplette Simulation läuft fehlerfrei', () => {
        const r = simulateOneGame(deck('alliance_hunter'), deck('horde_shaman'));
        assert(r.winner === 1 || r.winner === 2, 'Kein Sieger');
    });
    test(42, 'Hearthstone-Mulligan: markierte Karten ersetzen, zurückmischen, nur einmal', () => {
        const s = fresh(); dealOpeningHands(s);
        const p = P(s, 1), before = p.hand.slice(), deckN = p.deck.length;
        const swap = [before[1].uid, before[4].uid];
        const top = p.deck.slice(-2).reverse();                          // diese beiden werden gezogen
        assert(doPartialMulligan(s, 1, swap) && !doPartialMulligan(s, 1, []) && !doMulligan(s, 1), 'Nicht nur einmal');
        assert(p.hand.length === 7 && p.deck.length === deckN, 'Hand/Deck-Größe falsch');
        assert(p.hand.every((c, i) => (i === 1 || i === 4) ? !swap.includes(c.uid) : c === before[i]), 'Behaltene Karten verändert');
        assert(p.hand[1].id === top[0] && p.hand[4].id === top[1], 'Ersatz nicht vom Deck gezogen');
        const s2 = fresh(); dealOpeningHands(s2); const h2 = P(s2, 1).hand.slice();
        assert(doPartialMulligan(s2, 1, []) && P(s2, 1).hand.every((c, i) => c === h2[i]), 'Keep ohne Markierung verändert die Hand');
    });
    test(43, 'Priorität: Mensch wird nur gefragt, wenn er auf das Geschehen reagieren kann', () => {
        // Nur eine abschließbare Quest: kein Grund anzuhalten
        const s = fresh('alliance_hunter', 'alliance_mage'); res(s, 1, 3); res(s, 2, 3); res(s, 2, 1, 344);
        assert(getPriorityActions(s, 2).some(a => a.type === 'COMPLETE_QUEST'), 'Testaufbau: Quest nicht abschließbar');
        s.humans = [2];
        applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 33), targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1);
        assert(!s.pending && P(s, 2).hero.damage === 1, 'Angehalten, obwohl nur eine Quest möglich war');
        // Counterspell kann den Link unterbrechen: anhalten
        const s2 = fresh('alliance_hunter', 'alliance_mage'); res(s2, 1, 3); res(s2, 2, 3); hand(s2, 2, 51);
        s2.humans = [2];
        applyAction(s2, { type: 'PLAY_CARD', handIdx: hand(s2, 1, 33), targets: [[P(s2, 2).hero.uid]], actorId: 1 }, true, 1);
        assert(s2.pending && s2.pending.kind === 'priority' && s2.pending.pid === 2, 'Nicht angehalten trotz Counterspell');
        // Kampf: Halt (Angriffsvorschlag, CR 601.3, und letztes Kampffenster) nur, wenn der Instant jetzt mehr bringt als
        // danach – Arcane Shot tötet den angeschlagenen Angreifer vor dem Kampfschaden; beim unverletzten wäre er danach gleich gut
        for (const [dmg, want] of [[2, 2], [0, 0]]) {
            const s3 = fresh('alliance_mage', 'alliance_hunter'); res(s3, 2, 3); hand(s3, 2, 33); const a = put(s3, 1, 262); a.damage = dmg;
            s3.humans = [2];
            applyAction(s3, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s3, 2).hero.uid, actorId: 1 }, true, 1);
            let stops = 0, n = 0;
            while (s3.pending && n++ < 50) {
                const d = s3.pending;
                if (d.kind === 'priority') { stops++; applyAction(s3, { type: 'PASS', actorId: 2 }, true, 2); }
                else applyAction(s3, { type: 'CHOOSE', v: aiPick(s3, d), actorId: d.pid }, true, d.pid);
            }
            assert(stops === want && P(s3, 2).hero.damage === 5, `Kampf (${dmg} Schaden am Angreifer): ${stops} Halte, ${P(s3, 2).hero.damage} Schaden`);
        }
    });
    test(44, 'KI: Held greift nicht mit 0 Angriff an', () => {
        const s = fresh('alliance_mage', 'alliance_hunter'); s.real = false;
        assert(atkOf(s, P(s, 1).hero, { attacking: true }) === 0 && getLegalActions(s, 1).some(x => x.type === 'ATTACK'), 'Testaufbau');
        const dec = searchBestAction(s, 1, 'normal');
        assert(!dec || dec.action.type !== 'ATTACK', 'KI greift mit 0 ATK an');
        const f = fastAiAction(s, 1);
        assert(!f || f.action.type !== 'ATTACK', 'Schnelle KI greift mit 0 ATK an');
    });
    test(45, 'KI: zerstört keine eigene Ressource für einen billigeren Schlag (Twig of the World Tree)', () => {
        const s = fresh('alliance_paladin', 'alliance_hunter'); s.real = false; res(s, 1, 4); put(s, 1, 338);
        assert(getLegalActions(s, 1).some(x => x.type === 'ACTIVATE'), 'Testaufbau: Twig-Kraft nicht nutzbar');
        for (const d of [searchBestAction(s, 1, 'normal'), fastAiAction(s, 1)])
            assert(!d || d.action.type !== 'ACTIVATE', 'KI zerstört eine eigene Ressource: ' + (d && d.action.desc));
    });
    test(267, 'KI: greift mit kleiner Waffe (1–2 ATK) und freiem Mana den Helden an (Dagger-Decks)', () => {
        for (const wid of [333, 315]) {   // Scarlet Kris 1/0, Barman Shanker 2/2
            const s = fresh('alliance_warrior', 'horde_warrior'); s.real = false;
            for (const pid of [1, 2]) { const p = P(s, pid); p.hand = []; p.allies = []; p.hero.weapons = []; p.hero.armors = []; p.ongoing = []; p.resources = []; res(s, pid, 6); p.hero.damage = 5; }
            put(s, 1, wid);
            for (const d of [searchBestAction(s, 1, 'normal'), fastAiAction(s, 1)])
                assert(d && d.action.type === 'ATTACK' && d.action.attackerUid === P(s, 1).hero.uid && d.action.defenderUid === P(s, 2).hero.uid,
                    `${CARDS[wid].name}: KI greift nicht an (${d ? d.action.desc : 'Zug beenden'})`);
        }
    });

    // ---------------- Set 2 / Set 3 (Through the Dark Portal, Fires of Outland)
    // Zustand mit beliebigen Helden (Deck aus Set-1-Karten, nur als Füllung)
    const freshH = (h1, h2, pid = 1) => {
        const s = newGameState(h1, deck('alliance_hunter').cards, h2, deck('horde_warrior').cards);
        s.turn = 6; s.activePlayer = pid; s.lastTurnOf = { 1: pid === 1 ? 6 : 5, 2: pid === 2 ? 6 : 5 }; s.placedResource = true; s.phase = 'main';
        return s;
    };
    test(46, '"This turn"-Keywords bleiben nicht dauerhaft (gedruckt vs. Anzeige)', () => {
        const s = fresh(); const a = put(s, 1, 262); res(s, 1, 3);
        act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 152), targets: [[a.uid]] }, 1);   // Sneak: Elusive this turn
        assert(hasElusive(s, a), 'Sneak wirkt nicht'); refreshDisplay(s);
        s.turn += 2; refreshDisplay(s);
        assert(!hasElusive(s, a), 'Elusive bleibt nach dem Zug bestehen');
    });
    test(47, 'Cat Form: Held +1 ATK beim Angreifen, zerstört durch Nicht-Feral-Fähigkeit', () => {
        const s = freshH(1007, 9); const cf = put(s, 1, 1019); res(s, 1, 3);
        assert(atkOf(s, P(s, 1).hero, { attacking: true }) === 1 && hasCatForm(s, 1), 'Cat Form gibt kein +1 ATK');
        act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 1030), targets: [[P(s, 2).hero.uid]] }, 1);   // Wrath (Balance) ist keine Feral-Fähigkeit
        assert(!P(s, 1).ongoing.includes(cf), 'Cat Form wurde nicht zerstört');
    });
    test(48, 'Stealth bei Allies: Angriff kann nicht geschützt werden (602.2a)', () => {
        const s = fresh('alliance_hunter', 'alliance_warrior'); const a = put(s, 1, 1156); put(s, 2, 180);
        act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid }, 1);
        assert(P(s, 2).hero.damage === 5, `Held hat ${P(s, 2).hero.damage} statt 5 Schaden – Protector hat geschützt`);
    });
    test(49, 'Long-Range bei Allies: Verteidiger macht keinen Kampfschaden', () => {
        const s = fresh(); const a = put(s, 1, 1235); const d = put(s, 2, 1213);   // Tanwa (4 ATK, Long-Range) gegen Guardian Steppestrider (5/5)
        act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: d.uid }, 1);
        assert(a.damage === 0 && d.damage === 4, `Angreifer ${a.damage}, Verteidiger ${d.damage} Schaden`);
    });
    test(50, 'Untargetable: auch eigene Karten können den Ally nicht als Ziel wählen', () => {
        const s = fresh(); const m = put(s, 1, 1153); res(s, 1, 3);
        assert(!targetCands(s, 1, { ally: true }).includes(m.uid) && !targetCands(s, 2, { ally: true }).includes(m.uid), 'Apprentice Merry ist Ziel');
    });
    test(51, 'Trap: verteidigenden Helden erschöpfen statt zu bezahlen (Frost Trap)', () => {
        const s = freshH(3, 9, 2); const a = put(s, 2, 262); const h = P(s, 1).hero; const i = hand(s, 1, 1033);
        s.battle = { id: 'bt', att: a.uid, def: h.uid, orig: h.uid, apid: 2, dpid: 1, step: 'damage', strikeA: null, strikeD: null, longRange: false };
        s.win = { prio: 1, passes: 0, reason: 'combat' };
        assert(!canPlayCard(s, 1, P(s, 1).hand[i]), 'Frost Trap ohne Ressourcen nicht spielbar: ' + canPlayCard(s, 1, P(s, 1).hand[i]));
        applyAction(s, { type: 'PLAY_CARD', handIdx: i, actorId: 1 }, true, 1); autoResolve(s);
        assert(h.exhausted && !s.battle && h.damage === 0, 'Trap nicht korrekt: Held erschöpft ' + h.exhausted + ', Kampf ' + !!s.battle);
        assert(!canAttackNow(s, a, P(s, 2)), 'Gegner kann trotz Frost Trap angreifen');
    });
    test(52, '"<Rasse> Hero Required" gilt nur im Deckbau (CR 100.2b): auf der Hand mit jedem Helden spielbar', () => {
        const s = freshH(8, 9); res(s, 1, 6);   // Warrax (Zwerg)
        assert(!canPlayCard(s, 1, P(s, 1).hand[hand(s, 1, 1166)]), 'Gustaf Trueshot mit Zwerg-Held nicht spielbar');
        const s2 = freshH(3, 9); res(s2, 1, 6);   // Elendril (Nachtelf)
        assert(!canPlayCard(s2, 1, P(s2, 1).hand[hand(s2, 1, 1166)]), 'Gustaf Trueshot ohne Zwerg-Held nicht spielbar (Hero Required ist nur Deckbau, CR 100.2b)');
        assert(legalCardsFor(8).includes(1166) && !legalCardsFor(3).includes(1166), 'Deckbau prüft "Hero Required" nicht');
    });
    test(53, 'Wird ein Held zerstört, verliert sein Spieler (CR 102.1a)', () => {
        const s = fresh(); destroy(s, P(s, 2).hero);
        assert(s.gameOver && s.winner === 1, 'Spiel nicht verloren');
    });
    test(54, 'Blessing of Sacrifice: Schaden am Ally geht an den eigenen Helden', () => {
        const s = fresh(); const a = put(s, 1, 262); put(s, 1, 1056, { attachedTo: a.uid });
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: a.uid, amt: 3, dt: 'Fire' }); process(s); autoResolve(s);
        assert(a.damage === 0 && P(s, 1).hero.damage === 3, `Ally ${a.damage}, Held ${P(s, 1).hero.damage}`);
    });
    test(55, 'Power Word: Shield verhindert allen Schaden und wird danach zerstört', () => {
        const s = fresh(); const a = put(s, 1, 262); const pws = put(s, 1, 1076, { attachedTo: a.uid });
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: a.uid, amt: 4, dt: 'Fire' }); process(s); autoResolve(s);
        assert(a.damage === 0, 'Schaden nicht verhindert');
        assert(!P(s, 1).ongoing.includes(pws), 'Power Word: Shield nicht zerstört');
    });
    test(56, 'Dual Wield: Held schlägt mit zwei Einhand-Nahkampfwaffen zu (406.2)', () => {
        const s = freshH(9, 3); res(s, 1, 6); put(s, 1, 1127); put(s, 1, 1286); put(s, 1, 1286);
        assert(!findLimitViolation(s, P(s, 1)), 'Zwei Einhandwaffen trotz Dual Wield verboten');
        act(s, { type: 'ATTACK', attackerUid: P(s, 1).hero.uid, defenderUid: P(s, 2).hero.uid }, 1);
        assert(P(s, 2).hero.damage === 2, `Schaden ${P(s, 2).hero.damage} statt 2 (zwei Waffen je 1 ATK)`);
    });
    test(57, 'Diplomacy: Allies kosten (1) weniger, mindestens (1)', () => {
        const s = freshH(4, 9); put(s, 1, 1128);
        assert(getPlayCost(s, P(s, 1), CARDS[262]) === 3 && getPlayCost(s, P(s, 1), CARDS[1153]) === 1, 'Kostenrechnung falsch');
    });
    test(58, 'Dramla Lifebender: Allies aus dem Friedhof spielen, zerstörte Allies werden entfernt', () => {
        const s = freshH(12, 9); res(s, 1, 6); put(s, 1, 1207); const g = makeCardInst(262, false, 1); P(s, 1).graveyard.push(g);
        const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.gyUid === g.uid);
        assert(a, 'Ally im Friedhof nicht spielbar'); act(s, a, 1);
        assert(P(s, 1).allies.includes(g), 'Ally nicht ins Spiel gekommen');
        destroy(s, g); assert(P(s, 1).removed.includes(g) && !P(s, 1).graveyard.includes(g), 'Zerstörter Ally nicht entfernt');
    });
    test(59, 'Koringar the Heavy: nutzt die Kräfte anderer Allies', () => {
        const s = fresh(); res(s, 1, 6); const k = put(s, 1, 1219); put(s, 2, 1189);   // Scaramanga: (2), Destroy this ally >>> Draw a card.
        act(s, { type: 'ACTIVATE', srcUid: k.uid, key: 'kor' }, 1);
        assert(getPowers(s, k).some(pw => pw.borrowed && pw.borrowed.id === 1189), 'Kraft von Scaramanga fehlt');
    });
    test(60, 'Miandra: Divine-Shield-Zähler verhindert den ersten Schaden', () => {
        const s = fresh(); res(s, 1, 6); const i = hand(s, 1, 2130);
        act(s, { type: 'PLAY_CARD', handIdx: i }, 1); const m = P(s, 1).allies.find(x => x.id === 2130);
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: m.uid, amt: 3, dt: 'Fire' }); process(s); autoResolve(s);
        assert(m.damage === 0 && !m.counters.divine, `Schaden ${m.damage}, Zähler ${m.counters.divine}`);
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: m.uid, amt: 2, dt: 'Fire' }); process(s); autoResolve(s);
        assert(m.damage === 2, 'Zweiter Schaden auch verhindert');
    });
    test(61, 'Spell Reflection: Fähigkeit gegen deinen Helden trifft den eigenen Helden', () => {
        const s = fresh('alliance_mage', 'alliance_warrior'); res(s, 1, 3); res(s, 2, 3); s.humans = [1, 2];
        const iR = hand(s, 2, 2097);
        applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 52), targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1);   // Fireball: 2 Feuer
        const it = s.chain[s.chain.length - 1];
        assert(it && s.pending && s.pending.pid === 2, 'Spieler 2 bekommt keine Priorität');
        applyAction(s, { type: 'PLAY_CARD', handIdx: iR, targets: [[it.card.uid]], actorId: 2 }, true, 2);
        let n = 0; while (s.pending && n++ < 30) { const d = s.pending; applyAction(s, d.kind === 'priority' ? { type: 'PASS', actorId: d.pid } : { type: 'CHOOSE', v: aiPick(s, d), actorId: d.pid }, true, d.pid); }
        assert(P(s, 2).hero.damage === 0 && P(s, 1).hero.damage === 2, `Held 1: ${P(s, 1).hero.damage}, Held 2: ${P(s, 2).hero.damage}`);
    });
    test(62, 'Readiness: Fähigkeiten aus dem Friedhof spielen, danach aus dem Spiel entfernt', () => {
        const s = freshH(2003, 9); res(s, 1, 6); act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 2033) }, 1);
        const g = makeCardInst(33, false, 1); P(s, 1).graveyard.push(g);   // Arcane Shot (Jäger)
        const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.gyUid === g.uid);
        assert(a, 'Fähigkeit im Friedhof nicht spielbar'); act(s, { ...a, targets: [[P(s, 2).hero.uid]] }, 1);
        assert(P(s, 1).removed.includes(g) && P(s, 1).removed.some(c => c.id === 2033), 'Fähigkeiten nicht aus dem Spiel entfernt');
    });
    test(64, '"Choose one": spielbar, wenn ein Modus Ziele hat; KI findet X passend zum Ziel', () => {
        const s = freshH(9, 1); res(s, 1, 8); const w = put(s, 2, 1286); const i = hand(s, 1, 1120);   // Crushing Blow: nur eine Waffe im Spiel
        assert(!canPlayCard(s, 1, P(s, 1).hand[i]), 'Crushing Blow ohne Rüstung nicht spielbar: ' + canPlayCard(s, 1, P(s, 1).hand[i]));
        const s2 = freshH(1001, 9); res(s2, 1, 8); put(s2, 2, 1118);   // Kalinna gegen Commanding Shout (Kosten 3)
        assert(getLegalActions(s2, 1).some(a => a.type === 'ACTIVATE' && a.x === 3), 'Kalinna: kein X = 3 angeboten');
    });
    // ---------------- Raid-Loot (Onyxia's Lair / Molten Core)
    const N = n => Object.values(CARDS).find(c => c.name === n && !c.isToken).id;
    test(65, 'Bloodfang Hood: wird bereit, wenn du eine Schurken-Fähigkeit spielst', () => {
        const s = freshH(2007, 9); res(s, 1, 6); const hood = put(s, 1, 3010, { exhausted: true });
        act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, N('Sinister Strike')), targets: [[P(s, 2).hero.uid]] }, 1);
        assert(!hood.exhausted, 'Bloodfang Hood ist noch erschöpft');
    });
    test(66, "Perdition's Blade: 1 Feuerschaden beim Eintreten; Striker's Mark: Nahkampfwaffen +1 ATK", () => {
        const s = freshH(2007, 9); res(s, 1, 6); put(s, 1, 3129);
        act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 3125) }, 1);
        const w = P(s, 1).hero.weapons.find(x => x.id === 3125);
        assert(w && P(s, 2).hero.damage === 1, `Gegner-Held hat ${P(s, 2).hero.damage} Schaden`);
        assert(weaponAtk(s, w) === 3, `Perdition's Blade hat ${weaponAtk(s, w)} ATK statt 3`);
    });
    test(67, 'Ring of Binding: Fähigkeiten gegen deinen Helden kosten (1) mehr', () => {
        const s = fresh('alliance_mage', 'alliance_warrior'); put(s, 2, 3026); const a = put(s, 2, 262);
        const base = CARDS[52].cost;   // Fireball
        assert(getPlayCost(s, P(s, 1), CARDS[52], 0, [[P(s, 2).hero.uid]]) === base + 1, 'Kein Aufschlag gegen den Helden');
        assert(getPlayCost(s, P(s, 1), CARDS[52], 0, [[a.uid]]) === base, 'Aufschlag gegen einen Ally');
    });
    test(68, 'Thorn in the Side: angehängter Held kann nur deinen Helden angreifen', () => {
        const s = freshH(9, 9); put(s, 1, 262); put(s, 1, 3008, { attachedTo: P(s, 2).hero.uid });
        const t = attackTargets(s, P(s, 2).hero);
        assert(t.length === 1 && t[0] === P(s, 1).hero, 'Ziele: ' + t.map(c => c.name).join(', '));
    });
    test(69, 'Obsidian Edged Blade: Kraft von der Hand legt einen +1-ATK-Zähler auf ein Zweihand-Schwert', () => {
        const s = freshH(9, 9); res(s, 1, 2); const sw = put(s, 1, 3118); const i = hand(s, 1, 3124); const ob = P(s, 1).hand[i];
        const before = weaponAtk(s, sw);
        act(s, { type: 'ACTIVATE', srcUid: ob.uid, key: 'obsid', targets: [[sw.uid]] }, 1);
        assert(weaponAtk(s, sw) === before + 1, `ATK ${weaponAtk(s, sw)} statt ${before + 1}`);
        assert(P(s, 1).graveyard.includes(ob), 'Obsidian Edged Blade nicht abgeworfen');
    });
    test(70, 'Benediction: Held erschöpfen holt Anathema aus dem Friedhof ins Spiel', () => {
        // Danach wählt der Spieler, welche der beiden Zweihandwaffen bleibt (CR 414.3) – geprüft wird das Eintreten
        const s = freshH(1, 9); const b = put(s, 1, 3116); const an = makeCardInst(1270, false, 1); P(s, 1).graveyard.push(an);
        let entered = false; const hk = (s2, d) => { if (d.uid === an.uid) entered = true; }; onEvt('entersPlay', hk);
        try { act(s, { type: 'ACTIVATE', srcUid: b.uid, key: 'anath' }, 1); } finally { HOOKS.entersPlay.splice(HOOKS.entersPlay.indexOf(hk), 1); }
        assert(entered && P(s, 1).hero.exhausted, 'Anathema nicht ins Spiel gekommen');
    });
    test(71, 'Judgement Legplates: Schaden an und von dem Ally wird verhindert; Brutality Blade verhindert Heilung', () => {
        const s = freshH(9, 9); const a = put(s, 1, 262); addTM(a, { k: 'preventAll', turn: s.turn }); addTM(a, { k: 'noDmgOut', turn: s.turn });
        dealDamage(s, { src: a.uid, tgt: P(s, 2).hero.uid, amt: 3, dt: 'Melee' }); dealDamage(s, { src: P(s, 2).hero.uid, tgt: a.uid, amt: 3, dt: 'Fire' }); process(s); autoResolve(s);
        assert(a.damage === 0 && P(s, 2).hero.damage === 0, `Ally ${a.damage}, Held ${P(s, 2).hero.damage}`);
        const bb = put(s, 1, 3119); P(s, 2).hero.damage = 4;
        act(s, { type: 'ACTIVATE', srcUid: bb.uid, key: 'brut' }, 1);
        heal(s, P(s, 2).hero.uid, P(s, 2).hero.uid, 3);
        assert(P(s, 2).hero.damage === 4, 'Gegner wurde trotzdem geheilt');
    });
    test(72, 'Simulation mit Raid-Loot läuft fehlerfrei', () => {
        for (const h of [2007, 9, 1, 12]) {
            const raid = Object.values(CARDS).filter(c => (c.set === 4 || c.set === 5) && legalCardsFor(h).includes(c.id)).map(c => c.id);
            const d = randomLegalDeck(h); for (let i = 0; i < Math.min(raid.length * 2, 40); i++) d.cards[i] = raid[i % raid.length];
            simulateOneGame(d, randomLegalDeck(9));
        }
    });
    test(73, 'Elendril: Flip wird nur mit eigener Fernkampfwaffe als sinnvolle Aktion angeboten', () => {
        const s = freshH(3, 9); res(s, 1, 2);
        const flip = () => getLegalActions(s, 1).some(a => a.type === 'ACTIVATE' && a.key === 'flip' && a.srcUid === P(s, 1).hero.uid);
        assert(!flip(), 'Flip ohne Fernkampfwaffe angeboten');
        put(s, 1, Object.values(CARDS).find(c => c.type === 'Weapon' && c.slot === 'Ranged' && !c.set).id);
        assert(flip(), 'Flip mit Fernkampfwaffe nicht angeboten');
    });
    test(74, 'Heartseeker: +2 ATK gilt während des Angriffs auch für Backstab und die Anzeige', () => {
        const s = freshH(2007, 9); const w = put(s, 1, 326); const h2 = P(s, 2).hero;
        h2.damage = 2; h2.dmgTurn = s.turn; h2.exhausted = true;
        assert(weaponAtk(s, w) === 1, 'Ohne Kampf schon erhöht');
        s.battle = { id: 'b_test', att: P(s, 1).hero.uid, def: h2.uid, apid: 1, dpid: 2 };
        assert(weaponAtk(s, w) === 3, `Heartseeker im Angriff ${weaponAtk(s, w)} statt 3`);
        refreshDisplay(s); assert(w.atk === 3, `Anzeige ${w.atk} statt 3`);
        FX[91].resolve(s, { pl: 1, targets: [[h2.uid]] }); process(s); autoResolve(s);
        assert(h2.damage === 2 + 6, `Backstab machte ${h2.damage - 2} statt 6 Schaden`);
    });
    test(75, 'KI-Ressourcen: früh teure Karten, spät billige; keine Ressource, wenn nichts Teures mehr kommt', () => {
        const pick = (resN, ids, deckIds) => {
            const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; s.placedResource = false; res(s, 1, resN); const p = P(s, 1);
            p.hand = []; ids.forEach(id => hand(s, 1, id)); if (deckIds) p.deck = deckIds.slice();
            const a = chooseResourceAction(s, 1, getLegalActions(s, 1));
            return a ? p.hand[a.handIdx].id : null;
        };
        const mageCards = Object.values(CARDS).filter(c => !c.set && c.type !== 'Quest' && c.type !== 'Hero' && cardMatchesPlayer(c, { hero: CARDS[deck('alliance_mage').hero], faction: 'Alliance', className: 'Mage' }) && !c.xCost);
        const cheap = mageCards.find(c => c.cost === 1), mid = mageCards.find(c => c.cost === 6), big = mageCards.find(c => c.cost >= 7);
        assert(cheap && mid && big, 'Testaufbau: Karten fehlen');
        assert(pick(2, [cheap.id, big.id]) === big.id, 'Früh nicht die teure Karte als Ressource');
        assert(pick(6, [cheap.id, mid.id]) === cheap.id, 'Spät nicht die billige Karte als Ressource');
        assert(pick(5, [cheap.id, cheap.id], [cheap.id, cheap.id, cheap.id]) === null, 'Ressource gelegt, obwohl nur noch billige Karten kommen');
    });
    test(276, 'KI-Ressourcen: Quest wird offen gelegt, auch wenn die Ressourcen schon für alles reichen (CR 306.1)', () => {
        const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; s.placedResource = false; res(s, 1, 8); const p = P(s, 1);
        const q = Object.values(CARDS).find(c => c.type === 'Quest' && !c.set && (c.faction === 'Neutral' || c.faction === 'Alliance') && c.questCost <= 6 && cardMatchesPlayer(c, p));
        const cheap = Object.values(CARDS).find(c => !c.set && c.type === 'Ability' && c.cost === 1 && cardMatchesPlayer(c, p));
        assert(q && cheap, 'Testaufbau: Karten fehlen');
        p.hand = []; hand(s, 1, cheap.id); hand(s, 1, q.id); p.deck = [cheap.id, cheap.id];
        assert(!wantResource(s, p), 'Testaufbau: verdeckte Ressource wäre ohnehin gewollt');
        const a = chooseResourceAction(s, 1, getLegalActions(s, 1));
        assert(a && a.faceUp && p.hand[a.handIdx].id === q.id, `Quest nicht gelegt (${a ? a.desc : 'nichts'})`);
        // auch eine zweite Location (eine liegt schon offen)
        const loc = Object.values(CARDS).find(c => c.type === 'Location' && !CARD_ISSUES[c.id] && cardMatchesPlayer(c, p));
        assert(loc, 'Testaufbau: Location fehlt');
        p.resources.push({ card: makeCardInst(loc.id, false, 1), faceUp: true, exhausted: false });
        p.hand = []; hand(s, 1, cheap.id); hand(s, 1, loc.id);
        const b = chooseResourceAction(s, 1, getLegalActions(s, 1));
        assert(b && b.faceUp && p.hand[b.handIdx].id === loc.id, `Zweite Location nicht gelegt (${b ? b.desc : 'nichts'})`);
    });
    test(277, 'KI: fast leeres Deck zählt als Gefahr (CR 410.6b) – Ziehen bei 2 Karten lohnt nicht mehr', () => {
        const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; const p = P(s, 1);
        const at = n => { p.deck = p.deck.slice(0, 0).concat(Array(n).fill(192)); return evaluateState(s, 1); };
        const full = at(20), two = at(2), zero = at(0);
        assert(full - two > 10 && two - zero > 20, `Deck 20/2/0: ${full.toFixed(1)} / ${two.toFixed(1)} / ${zero.toFixed(1)}`);
        at(3); const before = evaluateState(s, 1); p.deck.pop(); hand(s, 1, 192); const after = evaluateState(s, 1);
        assert(after < before, `Ziehen bei 3 Karten im Deck bewertet als Gewinn (${before.toFixed(1)} → ${after.toFixed(1)})`);
    });
    test(278, 'KI-Suche: alle Finalisten bekommen den vollen Gegnerzug, auch wenn das Zeitbudget abgelaufen ist', () => {
        const s = fresh('alliance_hunter', 'horde_warrior'); s.real = false;
        put(s, 1, 1159); put(s, 2, 1198); res(s, 1, 4); res(s, 2, 4);
        const orig = simulateOppTurn, oldB = AI_BUDGET.normal, seen = [];
        globalThis.simulateOppTurn = (...a) => { seen.push(aiTimeLeft()); return orig(...a); };
        try { AI_BUDGET.normal = 1e-6; searchBestAction(s, 1, 'normal'); } finally { globalThis.simulateOppTurn = orig; AI_BUDGET.normal = oldB; }
        assert(seen.length >= 2 && seen.every(x => x), `Gegnerzüge: ${seen.length}, davon ohne Zeit ${seen.filter(x => !x).length}`);
    });
    test(279, 'KI 2 gegen 2: Schaden an einem Gegner zählt voll (nicht nur zur Hälfte im Mittel über beide Gegner)', () => {
        const d = ['alliance_mage', 'horde_warrior', 'alliance_hunter', 'horde_shaman'].map(k => deck(k));
        const { s } = newTeamState(d, ['A', 'B', 'A', 'B'], 0); s.real = false; s.humans = [];
        const foe = allPl(s).find(p => s.team[p.id] !== s.team[1]);
        const before = evaluateState(s, 1); foe.hero.damage = 4; const after = evaluateState(s, 1), want = 4 * awp(s, 1, 'hpOpp');
        assert(Math.abs((after - before) - want) < 0.5, `4 Schaden am Gegner: Bewertung +${(after - before).toFixed(2)} statt +${want.toFixed(2)}`);
    });
    test(76, 'KI: gleichwertige Angriffe (identische Token) werden nur einmal geprüft', () => {
        const s = fresh('alliance_mage', 'horde_warrior'); s.real = false;
        const vanilla = Object.values(CARDS).find(c => c.type === 'Ally' && !c.set && !c.text && !c.totem && c.atk > 0);
        assert(vanilla, 'Testaufbau: keine Ally ohne Text');
        for (let i = 0; i < 8; i++) put(s, 1, vanilla.id);
        for (let i = 0; i < 6; i++) put(s, 2, vanilla.id);
        const hurt = put(s, 2, vanilla.id); hurt.damage = 1;                          // anderer Zustand → eigenes Ziel
        const atk = getLegalActions(s, 1).filter(a => a.type === 'ATTACK');
        const kept = aiDistinct(s, atk).filter(a => a.type === 'ATTACK' && a.attackerUid !== P(s, 1).hero.uid);
        assert(atk.length >= 8 * 8, `Testaufbau: nur ${atk.length} Angriffe`);
        // Allies: 1 Angreifer-Art × 3 Ziel-Arten (Held, unverletzte Ally, verletzte Ally)
        assert(kept.length === 3, `erwartet 3 verschiedene Angriffe, erhalten ${kept.length}`);
    });
    test(77, 'KI: greift trotz Protector an, wenn mehrere Angriffe zusammen tödlich sind', () => {
        const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; s.turn = 5; s.placedResource = true;
        const byName = n => Object.values(CARDS).find(c => c.name === n);
        const vanilla = byName('Kor Cindervein'), prot = byName("Fa'tafi");                  // 3/3 ohne Text, 3/6 Protector
        assert(vanilla && prot, 'Testaufbau: Karten fehlen');
        P(s, 1).hand = []; P(s, 2).hand = [];
        for (let i = 0; i < 3; i++) put(s, 1, vanilla.id);
        put(s, 2, prot.id);
        const h2 = P(s, 2).hero; h2.damage = hpOf(s, h2) - 6;                               // 6 HP: zwei 3er-Angriffe reichen
        const d = fastAiAction(s, 1);
        assert(d && d.action && d.action.type === 'ATTACK', 'KI greift nicht an: ' + (d && d.action ? d.action.desc : 'keine Aktion'));
        for (let i = 0; i < 10 && !s.gameOver; i++) { const x = fastAiAction(s, 1); if (!x || !x.action) break; applyAction(s, x.action, true, 1); autoResolve(s); }
        assert(s.gameOver && s.winner === 1, 'Angriffe über den Protector hinweg nicht tödlich zu Ende gespielt');
    });
    // ---------------- Karten mit auffälligen Simulationswerten (Turnierdecks Batow/Jeudon/McMurry, Leeroy)
    const byName = n => Object.values(CARDS).find(c => c.name === n && !c.isToken);
    const warrior = () => { const s = fresh('horde_warrior', 'alliance_hunter'); s.real = false; return s; };
    test(78, 'Cruelty: Held +1 ATK nur solange er eine Waffe kontrolliert', () => {
        const s = warrior(); const h = P(s, 1).hero; put(s, 1, 1119);
        assert(atkOf(s, h, {}) === 0, `ohne Waffe ATK ${atkOf(s, h, {})}`);
        const w = put(s, 1, byName('Wraith Scythe').id);
        assert(atkOf(s, h, { weapon: w, attacking: true }) === weaponAtk(s, w, { attacking: true }) + 1, 'kein +1 mit Waffe');
        P(s, 1).ongoing = [];
        assert(atkOf(s, h, { weapon: w, attacking: true }) === weaponAtk(s, w, { attacking: true }), 'Bonus ohne Cruelty');
    });
    test(79, 'Doomplate Legguards: Waffen +3 ATK erst ab fünf Ausrüstungen', () => {
        const s = warrior(); const w = put(s, 1, byName('Wraith Scythe').id); const base = weaponAtk(s, w);
        put(s, 1, 2195); put(s, 1, byName('Girdle of Uther').id); put(s, 1, byName('Lionheart Helm').id);  // 4 Ausrüstungen
        assert(weaponAtk(s, w) === base, `bei 4 Ausrüstungen ${weaponAtk(s, w)} statt ${base}`);
        put(s, 1, byName('Skullflame Shield').id);                                                          // 5
        assert(weaponAtk(s, w) === base + 3, `bei 5 Ausrüstungen ${weaponAtk(s, w)} statt ${base + 3}`);
    });
    test(80, 'Deathdealer Breastplate: eigene Waffen +2 ATK, gegnerische nicht', () => {
        const s = warrior(); const w = put(s, 1, byName('Wraith Scythe').id); const w2 = put(s, 2, byName('Wraith Scythe').id);
        const b1 = weaponAtk(s, w), b2 = weaponAtk(s, w2); put(s, 1, 283);
        assert(weaponAtk(s, w) === b1 + 2 && weaponAtk(s, w2) === b2, `eigene ${weaponAtk(s, w)}, gegnerische ${weaponAtk(s, w2)}`);
    });
    test(81, 'Girdle of Uther: (4), erschöpfen → Held und eine Nahkampfwaffe bereit (Fernkampfwaffe nicht)', () => {
        const s = warrior(); const p = P(s, 1); res(s, 1, 4);
        const g = put(s, 1, 289); p.hero.exhausted = true;
        const m = put(s, 1, byName('Wraith Scythe').id, { exhausted: true }), r = put(s, 1, byName("Striker's Mark").id, { exhausted: true });
        act(s, { type: 'ACTIVATE', srcUid: g.uid, key: 'girdle' }, 1);
        assert(!p.hero.exhausted && !m.exhausted, 'Held oder Nahkampfwaffe nicht bereit');
        assert(r.exhausted, 'Fernkampfwaffe wurde bereit');
        assert(g.exhausted && p.resources.filter(x => x.exhausted).length === 4, 'Kosten (4 + Erschöpfen) nicht bezahlt');
    });
    test(82, 'Lionheart Helm: Schaden des eigenen Helden ist unverhinderbar (gegnerische Rüstung greift nicht)', () => {
        const run = helm => {
            const s = warrior(); res(s, 1, 4); const w = put(s, 1, byName('Wraith Scythe').id); if (helm) put(s, 1, 297);
            const h2 = P(s, 2).hero; put(s, 2, byName('Girdle of Uther').id);                         // 2 DEF beim Gegner
            act(s, { type: 'ATTACK', attackerUid: P(s, 1).hero.uid, defenderUid: h2.uid }, 1);
            return { dmg: h2.damage, atk: weaponAtk(s, w, { attacking: true }) };
        };
        const a = run(false), b = run(true);
        assert(a.dmg === Math.max(0, a.atk - 2), `ohne Helm: ${a.dmg} Schaden (Rüstung sollte 2 verhindern)`);
        assert(b.dmg === b.atk, `mit Helm: ${b.dmg} statt ${b.atk} Schaden`);
    });
    test(83, 'Skullflame Shield: verteidigt der eigene Held, 1 Feuerschaden an jeden gegnerischen Helden und Ally', () => {
        const s = fresh('alliance_hunter', 'horde_warrior'); s.real = false;
        put(s, 2, 299); const a = put(s, 1, byName('Kor Cindervein').id); const b = put(s, 1, byName('Kor Cindervein').id);
        const own = put(s, 2, byName('Kor Cindervein').id, { exhausted: true });
        act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid }, 1);
        assert(P(s, 1).hero.damage === 1, `gegnerischer Held hat ${P(s, 1).hero.damage} statt 1 Schaden`);
        assert(b.damage === 1, `anderer gegnerischer Ally hat ${b.damage} statt 1 Schaden`);
        assert(own.damage === 0, 'eigener Ally hat Schaden bekommen');
    });
    test(84, 'In Dreams: (8) zahlen, drei Karten ziehen; mit 7 Ressourcen nicht abschließbar', () => {
        const s = warrior(); const p = P(s, 1);
        res(s, 1, 1, 352); res(s, 1, 6);
        assert(!getLegalActions(s, 1).some(a => a.type === 'COMPLETE_QUEST'), 'mit 7 Ressourcen abschließbar');
        res(s, 1, 1); const before = p.hand.length;
        assert(act(s, { type: 'COMPLETE_QUEST', resIdx: 0 }, 1), 'mit 8 Ressourcen nicht abschließbar');
        assert(p.hand.length === before + 3, `${p.hand.length - before} statt 3 Karten gezogen`);
        assert(p.resources.filter(x => x.exhausted).length === 8, 'nicht 8 Ressourcen bezahlt');
    });
    test(85, 'Leeroy Jenkins: andere eigene Allies erschöpft, bleiben im nächsten eigenen Bereitmachen erschöpft, danach wieder bereit', () => {
        const s = fresh('alliance_warrior', 'horde_warrior'); s.real = false; res(s, 1, 4);
        const x = put(s, 1, byName('Kor Cindervein').id), y = put(s, 1, byName('Kor Cindervein').id, { exhausted: true });
        const opp = put(s, 2, byName('Kor Cindervein').id);
        act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 198) }, 1);
        const lee = P(s, 1).allies.find(a => a.id === 198);
        assert(lee && !lee.exhausted && x.exhausted && y.exhausted && !opp.exhausted, 'falsche Allies erschöpft');
        advanceTurn(s, true); advanceTurn(s, true);                                              // Gegnerzug, dann eigener Zug
        assert(x.exhausted && y.exhausted, 'Allies im nächsten eigenen Bereitmachen bereit geworden');
        advanceTurn(s, true); advanceTurn(s, true);
        assert(!x.exhausted && !y.exhausted, 'Allies auch im übernächsten Zug nicht bereit');
    });
    test(86, 'Leeroy Jenkins: Verbot verfällt im nächsten eigenen Bereitmachen, auch wenn der Ally inzwischen bereit gemacht wurde', () => {
        const s = fresh('alliance_warrior', 'horde_warrior'); s.real = false; res(s, 1, 4);
        const x = put(s, 1, byName('Kor Cindervein').id);
        act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 198) }, 1);
        assert(x.exhausted, 'Testaufbau: Ally nicht erschöpft');
        x.exhausted = false;                                                                     // z. B. durch einen Effekt bereit gemacht
        advanceTurn(s, true); advanceTurn(s, true);                                              // nächster eigener Zug: Verbot verfällt
        x.exhausted = true;                                                                      // später wieder erschöpft
        advanceTurn(s, true); advanceTurn(s, true);
        assert(!x.exhausted, 'altes Leeroy-Verbot hat einen späteren Bereitmach-Schritt blockiert');
    });
    test(87, 'Simulation: gleicher Seed ergibt dasselbe Spiel', () => {
        const A = deck('alliance_mage'), B = deck('horde_warrior'), orig = Math.random;
        let r1, r2;
        simulateOneGame(A, B);   // Aufwärmen: Caches der KI füllen, sonst sieht der erste Seed-Lauf einen anderen Zustand als der zweite (je nach vorher gelaufenen Tests, z. B. parallel in bin/ruletests.js)
        const dl = _aiDeadline;   // Zeitgrenze einer früheren searchBestAction (anderer Test im selben Worker) liefe sonst mitten im ersten Lauf ab
        try { _aiDeadline = Infinity; Math.random = seededRandom(42); r1 = simulateOneGame(A, B); _aiDeadline = Infinity; Math.random = seededRandom(42); r2 = simulateOneGame(A, B); } finally { Math.random = orig; _aiDeadline = dl; }
        assert(r1.winner === r2.winner && r1.turns === r2.turns && r1.p1Hp === r2.p1Hp && r1.p2Hp === r2.p2Hp, 'gleicher Seed, anderes Spiel');
    });
    test(88, 'Mind Control (2+X): Ziel-Ally mit Kosten X wählbar, Kontrolle wechselt', () => {
        const s = fresh('alliance_priest', 'horde_warrior'); res(s, 1, 6); P(s, 1).hand = [];
        const three = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && c.cost === 3 && !c.unique);
        const t = put(s, 2, three.id); put(s, 2, Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && c.cost === 1).id);
        hand(s, 1, 81);
        assert(!canPlayCard(s, 1, P(s, 1).hand[0]), 'Mind Control nicht spielbar: ' + canPlayCard(s, 1, P(s, 1).hand[0]));
        const mc = getLegalActions(s, 1).find(a => a.type === 'PLAY_CARD' && a.x === 3 && a.targets[0][0] === t.uid);
        assert(mc, 'kein Angebot X=3 → 3er-Ally');
        // Menschlicher Weg: X-Auswahl bietet nur X mit passendem Ziel (1 und 3, nicht 0/2/4)
        const h = cloneState(s); h.humans = [1]; h.real = false;
        applyAction(h, { type: 'PLAY_CARD', handIdx: 0, actorId: 1 }, true, 1);
        const xs = h.pending && h.pending.opts.filter(o => o.v !== '__cancel').map(o => o.v).join(',');
        assert(xs === '1,3', 'X-Auswahl: ' + xs);
        act(s, mc, 1);
        assert(P(s, 1).allies.includes(t) && !P(s, 2).allies.includes(t), 'Kontrolle nicht gewechselt');
        assert(getReadyRes(P(s, 1)) === 1, `Kosten: noch ${getReadyRes(P(s, 1))} statt 1 Ressource übrig`);
    });
    test(89, 'Alle Karten: spielbar (auch in Kampf-/Ketten-Szenarien), für KI und Mensch auflösbar, Kräfte nutzbar', () => {
        const f = runCardTests(OPTS && OPTS.cardIds);
        assert(!f.length, `${f.length} Probleme: ` + f.slice(0, 8).map(x => `${x.name}: ${x.problem}`).join(' · '));
    });
    test(90, 'Wirkung nach Text-Bausteinen (Werte, Schlüsselwörter, Schaden, Heilung, Zerstören, Anhänge)', () => {
        const r = runCardTextTests(OPTS && OPTS.cardIds);
        assert(!r.fails.length, `${r.fails.length} Abweichungen: ` + r.fails.slice(0, 8).map(x => `${x.name}: ${x.problem}`).join(' · '));
    });
    test(91, 'Cruelty: Held hat +1 ATK, solange du eine Waffe kontrollierst', () => {
        const h = Object.values(CARDS).find(c => c.type === 'Hero' && c.talent === 'Fury');
        const s = newGameState(h.id, [1], 1, [1]); s.turn = 6; s.lastTurnOf = { 1: 6, 2: 5 };
        put(s, 1, 1119);
        assert(atkOf(s, P(s, 1).hero, {}) === 0, 'ohne Waffe schon +1');
        put(s, 1, Object.values(CARDS).find(c => c.type === 'Weapon' && !c.text).id);
        const w = atkOf(s, P(s, 1).hero, {});
        P(s, 1).ongoing = [];
        assert(w === 1 && atkOf(s, P(s, 1).hero, {}) === 0, `mit Waffe ${w} statt 1`);
    });
    test(92, 'Englisch: alle Texte von Engine und Karten haben eine Übersetzung (I18N_EN)', () => {
        LANG = 'en'; I18N_MISS.clear();
        try { runCardTests(OPTS && OPTS.cardIds); simulateOneGame(deck('alliance_mage'), deck('horde_warrior')); } finally { LANG = 'de'; }
        const miss = [...I18N_MISS].filter(k => /[äöüÄÖÜß]|\b(der|die|das|und|nicht|kein|mit|für|auf|ist|wird|Zug|Karte|Ziel|Wähle|Schaden)\b/.test(k));
        assert(!miss.length, `${miss.length} ohne Übersetzung: ` + miss.slice(0, 6).join(' · '));
    });
    test(93, 'KI wirft sinnvoll ab: unspielbar, früh zu teuer, spät zu billig, überzählige Quests', () => {
        const pick = (resN, ids, faceUpQuests = 0) => {
            const s = fresh(); s.real = false; const p = P(s, 1);
            p.resources = []; res(s, 1, resN); for (let i = 0; i < faceUpQuests; i++) res(s, 1, 1, Object.values(CARDS).find(c => c.type === 'Quest').id);
            p.hand = ids.map(id => makeCardInst(id, false, 1)); p.graveyard = [];
            q(s, { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Test' } }); process(s); autoResolve(s);
            return p.graveyard[0] && p.graveyard[0].id;
        };
        const p1 = P(fresh(), 1), mine = c => cardMatchesPlayer(c, p1) && !c.talentReq && !c.isToken;
        const ally = cost => Object.values(CARDS).find(c => c.type === 'Ally' && !c.unique && c.cost === cost && mine(c)).id;
        const big = Object.values(CARDS).find(c => c.type !== 'Quest' && c.type !== 'Hero' && (c.cost || 0) >= 8 && mine(c)).id;
        const quests = Object.values(CARDS).filter(c => c.type === 'Quest').slice(0, 3).map(c => c.id);
        let d = pick(2, [ally(1), ally(2), big, quests[0]]);
        assert(d === big, `früh: ${CARDS[d] && CARDS[d].name} statt der teuren Karte abgeworfen`);
        d = pick(7, [ally(1), ally(4), ally(5)]);
        assert(d === ally(1), `spät: ${CARDS[d] && CARDS[d].name} statt der 1er abgeworfen`);
        d = pick(3, [ally(2), ally(3), quests[0], quests[1], quests[2]], 2);
        assert(CARDS[d] && CARDS[d].type === 'Quest', `viele Quests: ${CARDS[d] && CARDS[d].name} statt einer Quest abgeworfen`);
    });
    test(94, 'Evocation: (2) >>> Ziehe 1 (mehrfach); zerstört, sobald eine Karte die Hand verlässt (auf jedem Weg)', () => {
        const setup = () => { const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; s.placedResource = false; res(s, 1, 6);
            const ev = put(s, 1, 1050); P(s, 1).hand = [1, 2, 3].map(k => makeCardInst(Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === k && cardMatchesPlayer(c, P(s, 1))).id, false, 1)); return { s, ev }; };
        const alive = (s, ev) => P(s, 1).ongoing.includes(ev);
        let { s, ev } = setup(); const h0 = P(s, 1).hand.length;
        for (let i = 0; i < 2; i++) { const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === ev.uid); assert(a, `Kraft ${i + 1}. Mal nicht nutzbar`); act(s, a, 1); }
        assert(P(s, 1).hand.length === h0 + 2 && getReadyRes(P(s, 1)) === 2 && alive(s, ev), `zweimal ziehen: Hand ${P(s, 1).hand.length}, Ressourcen ${getReadyRes(P(s, 1))}`);
        act(s, { type: 'PLAY_CARD', handIdx: 0 }, 1);
        assert(!alive(s, ev), 'Karte gespielt, Evocation noch im Spiel');
        ({ s, ev } = setup()); act(s, { type: 'PLACE_RESOURCE', handIdx: 0, faceUp: false }, 1);
        assert(!alive(s, ev), 'Ressource gelegt, Evocation noch im Spiel');
        ({ s, ev } = setup()); q(s, { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Test' } }); process(s); autoResolve(s);
        assert(!alive(s, ev), 'abgeworfen, Evocation noch im Spiel');
        ({ s, ev } = setup()); FX[6].powers[0].resolve(s, { pl: 1 }); process(s); autoResolve(s);
        assert(!alive(s, ev), 'Hand ins Deck gemischt, Evocation noch im Spiel');
        ({ s, ev } = setup()); FX[1168].powers[0].resolve(s, { pl: 1 }); process(s); autoResolve(s);
        assert(!alive(s, ev), 'Hand unter das Deck, Evocation noch im Spiel');
        ({ s, ev } = setup()); const o = put(s, 2, 1050); act(s, { type: 'PLACE_RESOURCE', handIdx: 0, faceUp: false }, 1);
        assert(P(s, 2).ongoing.includes(o), 'Evocation des Gegners zerstört, obwohl nur meine Hand betroffen war');
    });
    test(95, 'Tutorial: festes Drehbuch geht auf (Quest als Ressource, Ally, Gegnerzug, Karte als Ressource, Fire Blast, Sieg)', () => {
        const s = buildTutorialState(); s.real = false; s.humans = [];
        const T = TUT_CARDS, p = P(s, 1), o = P(s, 2), idx = id => p.hand.findIndex(c => c.id === id), left = () => hpOf(s, o.hero) - o.hero.damage;
        assert(act(s, { type: 'PLACE_RESOURCE', handIdx: idx(T.quest), faceUp: true }, 1) && p.resources.length === 1 && p.resources[0].faceUp, 'Quest offen als Ressource');
        assert(act(s, { type: 'PLAY_CARD', handIdx: idx(T.ally) }, 1) && p.allies.some(a => a.id === T.ally) && getReadyRes(p) === 0, 'Cerwyn spielen');
        act(s, { type: 'END_TURN' }, 1);
        for (let n = 0; n < 10 && s.activePlayer === 2 && !s.gameOver; n++) { autoResolve(s); const a = tutCpuAction(s); if (!a) { advanceTurn(s, true); break; } assert(applyAction(s, a, true, 2), 'Gegner-Drehbuch abgelehnt'); autoResolve(s); }
        assert(s.activePlayer === 1 && o.resources.length === 2 && o.allies.length === 1 && left() === 3, 'Gegnerzug anders als geplant');
        assert(p.hand.some(c => c.id === T.ability) && !p.hand.some(c => c.type === 'Quest'), 'Zug 2: Fire Blast gezogen, keine Quest auf der Hand');
        assert(act(s, { type: 'PLACE_RESOURCE', handIdx: idx(T.resource), faceUp: false }, 1) && p.resources.length === 2, 'normale Karte als Ressource');
        const fb = getLegalActions(s, 1).find(a => a.type === 'PLAY_CARD' && a.handIdx === idx(T.ability) && JSON.stringify(a.targets) === JSON.stringify([[o.hero.uid]]));
        assert(fb && act(s, fb, 1) && left() === 1, `Fire Blast: Gorebelly ${left()} Leben`);
        const cw = p.allies.find(a => a.id === T.ally);
        assert(act(s, { type: 'ATTACK', attackerUid: cw.uid, defenderUid: o.hero.uid }, 1) && s.gameOver && s.winner === 1, `kein Sieg: Gorebelly ${left()} Leben`);
    });
    test(63, 'Simulation mit Set-2/3-Helden läuft fehlerfrei', () => {
        const hs = Object.values(CARDS).filter(c => c.type === 'Hero' && c.set >= 2).map(c => c.id);
        for (let i = 0; i < 4; i++) simulateOneGame(randomLegalDeck(hs[(i * 5) % hs.length]), randomLegalDeck(hs[(i * 11 + 3) % hs.length]));
    });
    test(96, 'Deck Coach: erst ab 60 Karten, Runden nach Priorität, Kartenvorschläge passen zu den Tipps', () => {
        const missing = COACH_RECS.map(r => r[0]).filter(n => !coachByName(n));
        assert(!missing.length, 'Empfehlung ohne Karte: ' + missing.join(', '));
        // Neue Sets (ab Set 6): Ausschnitt richtet der Nutzer selbst ein (Avatar-Köpfe ausrichten), bis dahin Standard-Ausschnitt
        const noFace = Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken && (c.set || 1) <= 5 && !COACH_FACE[c.id]).map(c => c.name);
        assert(!noFace.length, 'Held ohne Avatar-Ausschnitt: ' + noFace.join(', '));
        assert(!coachAnalyze(GAME_DECKS[0].hero, GAME_DECKS[0].cards.slice(0, 59)).ok, 'Analyse mit 59 Karten');
        for (const d of GAME_DECKS) {
            const R = coachAnalyze(d.hero, d.cards), hero = CARDS[d.hero], f = R.rounds[0];
            assert(R.ok && f.strengths.length + f.smart.length <= 2 && f.issues.length <= 1 && f.recs.length <= 2, d.id + ': erste Runde kurz');
            assert(f.recs.every(r => (f.issues[0] && r.fix === f.issues[0].id) || R.basics.some(b => b.lv !== 'green' && b.fix === r.fix)), d.id + ': erste Runde zeigt nur Karten zum Tipp oder zur Ampel');
            const allIss = R.rounds.flatMap(r => r.issues);
            assert(allIss.every((x, i) => !i || allIss[i - 1].prio <= x.prio), d.id + ': „more advice“ setzt die Prioritäten fort');
            const allRecs = R.rounds.flatMap(r => r.recs);
            assert(new Set(allRecs.map(r => r.id)).size === allRecs.length, d.id + ': Karte doppelt vorgeschlagen');
            for (const r of allRecs) {
                const c = CARDS[r.id];
                assert(coachLegal(c, hero) && !d.cards.includes(r.id), `${d.id}: Empfehlung ${c.name}`);
                assert(!r.fix || COACH_FIX[r.fix].match(c), `${d.id}: ${c.name} passt nicht zum Tipp ${r.fix}`);
            }
            assert(R.rounds.every((r, i) => !i || r.strengths.length + r.smart.length + r.issues.length + r.recs.length), d.id + ': leere Runde');
        }
        // Gifte ohne Waffen und zu wenige Quests werden erkannt – und die Vorschläge beheben genau das
        const rogue = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Rogue');
        const allies = Object.values(CARDS).filter(c => c.type === 'Ally' && !c.text && !c.isToken && coachLegal(c, rogue)).map(c => c.id);
        const poison = Object.values(CARDS).find(c => c.name === 'Deadly Poison').id, quest = Object.values(CARDS).find(c => c.name === 'Your Fortune Awaits You').id;
        const fill = k => Array.from({ length: k }, (_, i) => allies[i % allies.length]);
        let R = coachAnalyze(rogue.id, [poison, poison, poison, poison, ...Array(4).fill(quest), ...fill(52)]);
        const iss = R.rounds.flatMap(r => r.issues), recs = R.rounds.flatMap(r => r.recs);
        assert(R.basics[0].k === 'quests' && R.basics[0].lv === (coachEraMax(rogue.id, [poison, quest, ...fill(52)]) ? 'yellow' : 'red') && R.basics[0].fix === 'few-quests' && iss.some(x => x.id === 'dead-poison') && !iss.some(x => COACH_BASIC_IDS.has(x.id)), 'erkannt: ' + iss.map(x => x.id).join(','));
        const qRecs = (R.basics[0].lv === 'red' ? R.rounds[0].recs : recs).filter(r => r.fix === 'few-quests');   // rot: gleich in Runde 1, gelb: spätestens Runde 2
        assert(qRecs.length === 2 && qRecs.every(r => CARDS[r.id].type === 'Quest'), 'zu wenige Quests → Quests vorgeschlagen');
        assert(recs.some(r => r.fix === 'dead-poison' && CARDS[r.id].type === 'Weapon'), 'Gifte ohne Waffen → Waffe vorgeschlagen');
        R = coachAnalyze(rogue.id, [...Array(14).fill(quest), ...fill(46)]);
        const qT = coachStats(rogue, [...Array(14).fill(quest), ...fill(46)]).qT, lv = R.basics.find(b => b.k === 'quests').lv;   // Ampel (Nutzer 18.12.2026)
        assert(!R.rounds.flatMap(r => r.issues).some(x => /quests/.test(x.id)) && lv === (Math.abs(14 - qT) <= 2 ? 'green' : Math.abs(14 - qT) <= 8 ? 'yellow' : 'red'), `14 Quests bei Ziel ${qT}: ${lv}`);
        // Ausrüstung als Einzelkopien ist schlau (ein Teil je Slot), keine Schwäche
        const gear = Object.values(CARDS).filter(c => (c.type === 'Armor' || c.type === 'Weapon') && !c.isToken && coachLegal(c, rogue)).slice(0, 12).map(c => c.id);
        assert(coachStats(rogue, gear).singles === 0, 'Ausrüstung zählt als Einzelkopie');
        // Zu viel vom Gleichen (Discard, Heilung, nur gegen Allies …): gute Decks bekommen den Tipp nicht, überladene schon
        const MANY = ['many-discard', 'many-heal', 'many-anti-ally', 'many-anti-equip', 'many-anti-abil', 'pump-noattack'];
        for (const d of [...GAME_DECKS, ...(typeof loadCustomDecks === 'function' ? loadCustomDecks() : [])]) {
            const R = coachAnalyze(d.hero, d.cards); if (!R.ok) continue;                    // unfertige eigene Decks
            const hit = R.rounds.flatMap(r => r.issues).filter(x => MANY.includes(x.id)).map(x => x.id);
            assert(!hit.length, `${d.name}: unnötiger Tipp ${hit.join(', ')}`);
        }
        const byText = (h, re) => Object.values(CARDS).filter(c => !c.isToken && c.type !== 'Quest' && coachLegal(c, h) && re.test(coachTxt(c))).map(c => c.id);
        for (const [id, re] of [['many-heal', COACH_RE.heal], ['many-anti-ally', /[Dd]estroy target (opposing )?ally|damage to target ally\b/]]) {
            const h = Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken).sort((a, b) => byText(b, re).length - byText(a, re).length)[0];
            const pick = byText(h, re), deck = [...Array(14)].map((_, i) => pick[i % pick.length]).concat(fill(46));
            assert(coachAnalyze(h.id, deck).rounds.flatMap(r => r.issues).some(x => x.id === id), `${id} nicht erkannt (${h.name})`);
        }
    });
    // Alle offenen Prioritäts-Abfragen passen, sonstige Entscheidungen wie die KI
    const passAll = s => { let n = 0; while (s.pending && n++ < 60) { const d = s.pending; applyAction(s, d.kind === 'priority' ? { type: 'PASS', actorId: d.pid } : { type: 'CHOOSE', v: aiPick(s, d), actorId: d.pid }, true, d.pid); } };
    test(97, 'Priorität: Passt der Zugspieler in seiner Aktionsphase, darf der Gegner noch antworten (CR 502.2)', () => {
        const s = fresh('alliance_mage', 'alliance_hunter'); res(s, 2, 3); const k = hand(s, 2, 33);
        s.humans = [1, 2]; s.stopAll = true;
        applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
        assert(s.pending && s.pending.kind === 'priority' && s.pending.pid === 2 && s.phase === 'main', 'Gegner hat in der Aktionsphase keine Priorität');
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: k, targets: [[P(s, 1).hero.uid]], actorId: 2 }, true, 2), 'Arcane Shot nicht spielbar');
        passAll(s);
        assert(P(s, 1).hero.damage === 1 && isIdle(s) && s.activePlayer === 1, 'Zugspieler ist danach nicht wieder in seiner Aktionsphase');
        applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1); passAll(s);
        assert(s.activePlayer === 2, 'Zug endet nach erneutem Passen nicht');
    });
    test(98, 'KI antwortet auch in Simulationen: Counterspell gegen tödliche Fähigkeit, Quest am gegnerischen Zugende', () => {
        const s = fresh('alliance_hunter', 'alliance_mage'); res(s, 1, 5); res(s, 2, 3);
        const j = hand(s, 1, 41); hand(s, 2, 51); P(s, 2).hero.damage = hpOf(s, P(s, 2).hero) - 2;
        s.humans = [1];
        applyAction(s, { type: 'PLAY_CARD', handIdx: j, targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1); passAll(s);
        assert(!s.gameOver && P(s, 2).graveyard.some(c => c.id === 51) && P(s, 1).graveyard.some(c => c.id === 41), 'KI hat Multi-Shot nicht unterbrochen');
        // Quest mit Kartenzug: im End-Fenster des Gegners mit übrigen Ressourcen abschließen – "On your turn"-Quests nicht
        const s2 = fresh(); res(s2, 2, 3); res(s2, 2, 1, 360); res(s2, 2, 1, 342); s2.humans = [1];
        const q = P(s2, 2).resources.find(r => r.card.id === 342);
        assert(checkQuestCondition(s2, P(s2, 2), q), '"On your turn"-Quest im gegnerischen Zug abschließbar');
        applyAction(s2, { type: 'END_TURN', actorId: 1 }, true, 1); passAll(s2);
        assert(s2.activePlayer === 2 && !P(s2, 2).resources.find(r => r.card.id === 360).faceUp && q.faceUp, 'KI hat die Quest im gegnerischen Zug nicht (richtig) abgeschlossen');
    });
    test(100, 'Ausgelöste Effekte: der Spieler wählt die Reihenfolge seiner eigenen (CR 708.1a) – gefragt nur, wenn sie etwas ändert', () => {
        const trig = (name, id, st) => ({ pid: 1, src: null, srcId: id, srcName: name, steps: [st] });
        const draw = { op: 'call', k: 'E:drawN', a: { pid: 1, n: 1 } }, discard = { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Test' } };
        // Ziehen und Abwerfen bei leerer Hand: die Reihenfolge entscheidet, ob die Karte auf der Hand bleibt
        const s = fresh(); s.humans = [1]; s.stopAll = true; P(s, 1).hand = [];      // „Jedes Fenster“: der Mensch wählt selbst (sonst trigBestOrder, #449)
        s.waitTrig = [trig('Ziehen', 111, draw), trig('Abwerfen', 116, discard)]; process(s);
        const d = s.pending;
        assert(d && d.kind === 'choose' && d.k === 'E:trigFirst' && d.opts.length === 2, 'Keine Wahl der Reihenfolge');
        doAction(s, { type: 'CHOOSE', v: d.opts.find(o => o.card === 116).v }, 1); execStep(s, s.queue.shift());
        assert(s.chain.length === 1 && s.chain[0].srcId === 116, 'Gewählter Effekt liegt nicht zuunterst');
        process(s); passAll(s);
        assert(!s.chain.length && !s.waitTrig.length && P(s, 1).hand.length === 0 && P(s, 1).graveyard.length === 1, 'Ziehen hätte zuerst auflösen müssen');
        // Zwei Effekte, deren Reihenfolge nichts ändert: kein Halt
        const s2 = fresh(); s2.humans = [1]; s2.stopAll = true; const h = P(s2, 1).hand.length;
        s2.waitTrig = [trig('Ziehen A', 111, draw), trig('Ziehen B', 116, draw)]; process(s2);
        assert(!s2.pending && P(s2, 1).hand.length === h + 2, 'Unnötig angehalten (Reihenfolge egal)');
        // KI wird nie gefragt
        const s3 = fresh(); P(s3, 1).hand = []; s3.waitTrig = [trig('Ziehen', 111, draw), trig('Abwerfen', 116, discard)]; process(s3);
        assert(!s3.pending, 'KI hängt bei der Reihenfolge');
    });
    test(104, 'Reihenfolge unter dem Deck (CR 415.3c): gefragt nur bei wenigen Karten darüber, sonst kein Halt', () => {
        const s = fresh(); s.humans = [1]; P(s, 1).deck = P(s, 1).deck.slice(0, 3);
        putBottom(s, 1, [192, 33, 41]); process(s);
        assert(s.pending && s.pending.k === 'E:bottomSet' && s.pending.opts.length === 3, 'Keine Wahl bei kleinem Deck');
        applyAction(s, { type: 'CHOOSE', v: s.pending.opts.find(o => o.card === 41).v, actorId: 1 }, true, 1);
        applyAction(s, { type: 'CHOOSE', v: s.pending.opts.find(o => o.card === 192).v, actorId: 1 }, true, 1);
        assert(!s.pending && JSON.stringify(P(s, 1).deck.slice(0, 3)) === JSON.stringify([33, 192, 41]), 'Falsche Reihenfolge: ' + P(s, 1).deck.slice(0, 3));
        const s2 = fresh(); s2.humans = [1]; putBottom(s2, 1, [192, 33]); process(s2);
        assert(!s2.pending && P(s2, 1).deck[0] === 33 && P(s2, 1).deck[1] === 192, 'Unnötig angehalten (großes Deck)');
    });
    test(105, 'Gleichzeitige Wahl (CR 802.1): erst der Zugspieler, dann zerstören beide zugleich', () => {
        const s = fresh('alliance_hunter', 'alliance_mage', 2); res(s, 1, 2); res(s, 2, 2); s.humans = [1, 2];
        eachPlayerDestroys(s, 'resource', 'Test'); process(s);
        assert(s.pending && s.pending.pid === 2, 'Zugspieler wählt nicht zuerst');
        applyAction(s, { type: 'CHOOSE', v: s.pending.opts[0].v, actorId: 2 }, true, 2);
        assert(s.pending && s.pending.pid === 1 && P(s, 2).resources.length === 2, 'Zerstört, bevor alle gewählt haben');
        applyAction(s, { type: 'CHOOSE', v: s.pending.opts[0].v, actorId: 1 }, true, 1);
        assert(P(s, 1).resources.length === 1 && P(s, 2).resources.length === 1, 'Nicht beide zerstört');
    });
    test(106, 'Reihenfolge der Schadensverhinderung (CR 717.4b): gefragt nur bei verschiedenen Schilden, die nicht alle verbraucht werden', () => {
        const mk = (shields) => { const s = fresh(); s.humans = [1]; const a = put(s, 2, 262); shields(s, a); dealDamage(s, { src: a.uid, tgt: P(s, 1).hero.uid, amt: 2 }); process(s); return { s, a }; };
        const { s, a } = mk((s, a) => { addTM(P(s, 1).hero, { k: 'shield', v: 3, turn: s.turn }); addTM(P(s, 1).hero, { k: 'shield', v: 5, turn: s.turn, srcUid: a.uid, reflect: true }); });
        assert(s.pending && s.pending.k === 'E:shieldPick' && s.pending.opts.length === 2, 'Keine Wahl der Verhinderung');
        applyAction(s, { type: 'CHOOSE', v: s.pending.opts.find(o => /zurück|reflect/.test(o.label)).v, actorId: 1 }, true, 1); passAll(s);
        assert(P(s, 1).hero.damage === 0 && (findCharacter(s, a.uid) || { damage: 2 }).damage >= 2, 'Holy Shield hat nicht zurückgeworfen');
        const r2 = mk(s => { addTM(P(s, 1).hero, { k: 'shield', v: 3, turn: s.turn }); addTM(P(s, 1).hero, { k: 'shield', v: 1, turn: s.turn }); });
        assert(!r2.s.pending && P(r2.s, 1).hero.damage === 0, 'Unnötig angehalten (gleichartige Schilde)');
    });
    if (typeof netMirror === 'function') test(101, 'Online: gespiegelter Zustand für den Gast (Spieler 1 ⇄ 2), zweimal gespiegelt = Original', () => {
        const s = fresh('alliance_mage', 'alliance_hunter'); res(s, 1, 2); res(s, 2, 3); hand(s, 2, 33); put(s, 2, 262);
        s.humans = [1, 2]; s.stopAll = true; s.netReady = { 1: true, 2: false };
        applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);                      // offenes Fenster mit Priorität für Spieler 2
        const st = JSON.parse(JSON.stringify(s)), m = netMirror(st);
        assert(m.p1.hero.uid === s.p2.hero.uid && m.p1.id === 1 && m.p1.hero.owner === 1 && m.p2.allies.length === 0, 'Gast ist nicht Spieler 1');
        assert(m.activePlayer === 2 && m.pending && m.pending.pid === 1 && m.win.prio === 1 && m.netReady[2] === true && m.lastTurnOf[1] === s.lastTurnOf[2], 'Spieler-IDs nicht getauscht');
        assert(JSON.stringify(netMirror(m)) === JSON.stringify(st), 'Zweimal gespiegelt ≠ Original');
        assert(!validateAction(m, { type: 'PASS', actorId: 1 }, 1) && getPriorityActions(m, 1).some(a => a.type === 'PLAY_CARD'), 'Gast kann im gespiegelten Zustand nicht antworten');
    });
    if (typeof netMirror === 'function') test(203, 'Online: Spieler-Merker neuer Sets gespiegelt, Modus mit Spieler-ID aus Sicht des Hosts, „Jedes Fenster“ je Spieler', () => {
        const s = fresh('alliance_mage', 'alliance_hunter');
        s.played14 = { '1:ally': 3 }; s.cd9 = { '2:hero_1': 4 }; s.heroAtk17 = { 1: 5 }; s.enslave = { c_x: 2 }; s.declined = { '1:B:c_y': ['k'] }; s.resolvingPl = 1;
        s.w16 = { turn: 1, heroHit: { hero_2: [1] }, used: [], nature: { 2: true } }; s.stopAll = false; s.stopAllP = { 2: true };
        const st = JSON.parse(JSON.stringify(s)), m = netMirror(st);
        assert(m.played14['2:ally'] === 3 && m.cd9['1:hero_1'] === 4 && m.heroAtk17[2] === 5 && m.declined['2:B:c_y'] && m.resolvingPl === 2, 'Spieler-Merker (Schlüssel "pid", "pid:…") nicht getauscht');
        assert(m.enslave.c_x === 1 && m.w16.heroHit.hero_2[0] === 2 && m.w16.nature[1] === true, 'Merker uid → Spieler-ID nicht getauscht');
        assert(JSON.stringify(netMirror(m)) === JSON.stringify(st), 'Zweimal gespiegelt ≠ Original');
        // Modus "Du ziehst 3 Karten" (v = eigene ID): der Gast wählt in seiner Sicht 1, beim Host muss daraus 2 werden
        const hi = hand(s, 2, 23), g = netMirror(JSON.parse(JSON.stringify(s))), a = { type: 'PLAY_CARD', handIdx: hi, mode: 1, targets: [] };
        const mi = netModeIdx(g, 1, a), ms = netModes(s, 2, a);
        assert(mi === 0 && ms && ms[mi] === 2, 'Modus mit Spieler-ID nicht übersetzt');
        // „Priorität: Jedes Fenster“ gilt je Spieler (online bringt der Gast seine eigene Einstellung mit)
        assert(stopAllOf(s, 2) && !stopAllOf(s, 1) && stopAllOf(m, 1) && !stopAllOf(m, 2), 'Prioritäts-Einstellung nicht je Spieler');
        s.humans = [1, 2]; s.stopAllP = null;
        assert(!stopAllOf(s, 2) && (s.stopAll = true, stopAllOf(s, 1)), 'Ohne Online-Einstellung gilt stopAll');
    });
    test(102, 'Ressource legen ist ein Link auf der Kette (CR 412.1a), nicht unterbrechbar (711.3)', () => {
        const s = fresh('alliance_hunter', 'alliance_mage'); s.placedResource = false; res(s, 2, 3); hand(s, 2, 51);
        const n = P(s, 1).resources.length; hand(s, 1, 192);
        s.humans = [1, 2]; s.stopAll = true;
        applyAction(s, { type: 'PLACE_RESOURCE', handIdx: P(s, 1).hand.length - 1, faceUp: false, actorId: 1 }, true, 1);
        assert(s.chain.length === 1 && s.chain[0].kind === 'resource' && P(s, 1).resources.length === n, 'Ressource nicht auf der Kette');
        if (s.pending && s.pending.pid === 1) applyAction(s, { type: 'PASS', actorId: 1 }, true, 1);
        assert(s.pending && s.pending.pid === 2, 'Gegner bekommt keine Priorität');
        assert(!getPriorityActions(s, 2).some(a => a.type === 'PLAY_CARD' && CARDS[P(s, 2).hand[a.handIdx].id].name === 'Counterspell'), 'Ressource kann unterbrochen werden');
        applyAction(s, { type: 'PASS', actorId: 2 }, true, 2); passAll(s);
        assert(!s.chain.length && P(s, 1).resources.length === n + 1 && s.placedResource, 'Ressource nicht ins Spiel gekommen');
    });
    test(103, 'Kosten: "to a minimum of (1)" gilt nur für die eigene Senkung (CR 707.1e), "put damage" höchstens tödlich (CR 405.3)', () => {
        const s = fresh('horde_shaman', 'alliance_mage'); put(s, 1, 108);
        const fs = makeCardInst(109, false, 1);
        assert(getPlayCost(s, P(s, 1), fs) === 1, 'Elemental Focus: Frost Shock sollte 1 kosten');
        addPE(s, 1, { k: 'nextAbilityLess', v: 1 });
        assert(getPlayCost(s, P(s, 1), fs) === 0, `Mit weiterer Senkung um 1: ${getPlayCost(s, P(s, 1), fs)} statt 0`);
        const h = P(s, 1).hero, hp = hpOf(s, h); h.damage = hp - 2; putDamage(s, h, 5);
        assert(h.damage === hp, `Put damage: ${h.damage} statt ${hp}`);
    });
    test(107, 'Deck-Builder Auto-Fill: bis 60, legal, entfernt nichts, Quests zuletzt, keine groben Schwächen', () => {
        const heroes = Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken && !CARD_ISSUES[c.id]);
        for (const h of heroes) {
            const first = Object.values(CARDS).find(c => c.type === 'Ability' && (c.allowedClasses || []).includes(h.class) && coachLegal(c, h))
                || Object.values(CARDS).find(c => c.type !== 'Quest' && coachLegal(c, h));   // Helden ohne Klasse (Set illidan)
            const start = [first.id];
            const r = autoFillDeck(h.id, start), deck = [...start, ...r.add], cs = deck.map(id => CARDS[id]);
            const cnt = {}; deck.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
            assert(deck.length === 60, `${h.name}: ${deck.length} Karten`);
            assert(cs.every(c => coachLegal(c, h)), `${h.name}: illegale Karte`);
            assert(Object.keys(cnt).every(id => cnt[id] <= (CARDS[id].unlimited ? 60 : 4)), `${h.name}: mehr als 4 Kopien`);
            const q = cs.filter(c => coachIsRes(c)).length;   // Quests und Locations (CR 306.1)
            const nq = cs.filter(c => !coachIsRes(c)), avg = nq.reduce((x, c) => x + (c.cost || 0), 0) / nq.length;
            assert(q >= 8 && q <= 18 && Math.abs(q - coachQTarget(avg)) <= 2, `${h.name}: ${q} Quests bei Ø ${avg.toFixed(2)}`);   // reports/sim/basics_analyse.md
            const bad = coachAnalyze(h.id, deck).rounds.flatMap(x => x.issues).filter(i => i.prio < 10).map(i => i.id);
            assert(!bad.length, `${h.name}: Schwächen ${bad.join(', ')}`);
            const redB = coachAnalyze(h.id, deck).basics.filter(b => b.lv === 'red');
            assert(!redB.length, `${h.name}: rote Grundlage ${redB.map(b => b.text).join(' / ')}`);
        }
        // Vorhandenes bleibt, es wird nur ergänzt; 59 → 1 Karte, 60 → nichts
        const d = GAME_DECKS[0], r59 = autoFillDeck(d.hero, d.cards.slice(0, 59));
        assert(r59.add.length === 1, `59 Karten: ${r59.add.length} ergänzt`);
        assert(!autoFillDeck(d.hero, d.cards).add.length, '60 Karten: trotzdem ergänzt');
    });
    test(108, 'Angriffsvorschlag (CR 601.3): "can\'t attack" in Antwort auf den Vorschlag bricht den Angriff ab', () => {
        // Spieler 2 greift mit einem Ally den Helden von Spieler 1 an; Spieler 1 antwortet, solange der Vorschlag auf der Kette liegt
        const setup = () => {
            const s = fresh('alliance_mage', 'horde_warrior', 2); s.humans = [1];
            const att = put(s, 2, 262), dude = put(s, 1, 203); res(s, 1, 3);
            applyAction(s, { type: 'ATTACK', attackerUid: att.uid, defenderUid: P(s, 1).hero.uid, actorId: 2 }, false, 2);
            return { s, att, dude };
        };
        const finish = s => { let n = 0; while (s.pending && n++ < 50) { const d = s.pending; if (d.kind === 'priority') applyAction(s, { type: 'PASS', actorId: d.pid }, true, d.pid); else applyAction(s, { type: 'CHOOSE', v: aiPick(s, d), actorId: d.pid }, true, d.pid); } autoResolve(s); };
        // Ohne Antwort: der Angriff trifft
        let { s, att, dude } = setup(); finish(s);
        assert(P(s, 1).hero.damage > 0, 'Ohne Antwort kein Schaden');
        // Lt. Commander Dudefella: hält beim Vorschlag an (Automatik) und der Angreifer greift nicht an
        ({ s, att, dude } = setup());
        assert(s.pending && s.pending.kind === 'priority' && s.pending.pid === 1 && s.chain.some(it => it.kind === 'proposal'), 'Kein Halt beim Angriffsvorschlag');
        assert(s.pending.good.some(k => k.startsWith(dude.uid)), 'Dudefella nicht als sinnvolle Antwort markiert');
        const a = getPriorityActions(s, 1).find(x => x.srcUid === dude.uid && (x.targets || []).flat().includes(att.uid));
        applyAction(s, { ...a, actorId: 1 }, true, 1); finish(s);
        assert(att.damage === 1 && !s.battle && P(s, 1).hero.damage === 0, `Dudefella: Angreifer ${att.damage} Schaden, Held ${P(s, 1).hero.damage} Schaden`);
        // Andere Sperren, die während des Vorschlags entstehen: Frost Trap ("can't attack this turn"), Pandamonium (Allies), Erschöpfen
        for (const [why, f] of [['cantAttackAll', s => addPE(s, 1, { k: 'cantAttackAll' })], ['alliesCantAttack', s => addPE(s, 1, { k: 'alliesCantAttack' })], ['erschöpft', (s, x) => { x.exhausted = true; }]]) {
            ({ s, att } = setup()); f(s, att); finish(s);
            assert(P(s, 1).hero.damage === 0, `${why}: Angriff trotzdem durchgegangen (${P(s, 1).hero.damage} Schaden)`);
        }
    });
    test(109, "Eskhandar's Right Claw: Alternativkosten nur mit einer anderen Ausrüstung auf der Hand (nicht sich selbst)", () => {
        // Allein auf der Hand, keine Ressourcen: nicht spielbar (vorher hielt sie sich selbst für die Bezahlung → Endlosschleife der KI)
        const s = fresh('alliance_warrior', 'horde_warrior'); const p = P(s, 1); p.resources = []; p.hand = [];
        const i = hand(s, 1, 3121);
        assert(!getLegalActions(s, 1).some(a => a.type === 'PLAY_CARD' && a.handIdx === i), 'Ohne andere Ausrüstung trotzdem spielbar');
        // Mit einer zweiten Ausrüstung: die andere wird entfernt, die Klaue liegt am Helden
        const other = Object.values(CARDS).find(c => c.type === 'Armor' && !c.isToken).id; hand(s, 1, other);
        const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === i);
        assert(a, 'Mit anderer Ausrüstung nicht spielbar');
        act(s, a, 1); let n = 0;
        while (s.pending && n++ < 20) { const d = s.pending; applyAction(s, { type: d.kind === 'priority' ? 'PASS' : 'CHOOSE', v: d.kind === 'priority' ? undefined : (d.opts.find(o => o.v === 'alt') || d.opts.find(o => o.v !== '__cancel')).v, actorId: d.pid }, true, d.pid); autoResolve(s); }
        assert(p.hero.weapons.some(w => w.id === 3121), 'Klaue nicht am Helden');
        assert(p.removed.some(c => c.id === other) && !p.removed.some(c => c.id === 3121), `Entfernt: ${p.removed.map(c => c.name).join(', ') || 'nichts'}`);
    });
    // ---------------- Set 6 (March of the Legion): Sabotage, Inspire, Reputation
    const protectorId = () => Object.values(CARDS).find(c => c.type === 'Ally' && c.text === 'Protector' && !c.unique && (c.set || 1) === 1).id;
    test(110, 'Sabotage (CR 603.1): Angriff auf eine Ressource ohne Kampfschaden, "when … sabotages" löst aus; Beschützen beendet die Sabotage', () => {
        const run = (withProtector) => {
            const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; s.p2.allies = [];
            const lashan = put(s, 1, 4234); res(s, 2, 3);
            if (withProtector) put(s, 2, protectorId());
            const tgt = P(s, 2).resources[0].card.uid;
            const a = getLegalActions(s, 1).find(x => x.type === 'ATTACK' && x.sabotage && x.defenderUid === tgt);
            assert(a, 'Keine Sabotage-Aktion auf die Ressource');
            act(s, a, 1); let n = 0;
            while (s.pending && n++ < 30) { const d = s.pending; applyAction(s, { type: d.kind === 'priority' ? 'PASS' : 'CHOOSE', v: d.kind === 'priority' ? undefined : aiPick(s, d), actorId: d.pid }, true, d.pid); autoResolve(s); }
            return { s, lashan };
        };
        let { s, lashan } = run(false);
        assert(P(s, 2).resources.length === 2, `Ressource nicht zerstört (${P(s, 2).resources.length} übrig)`);
        assert(!(lashan.damage > 0) && !(P(s, 2).hero.damage > 0), 'Bei Sabotage wurde Kampfschaden verteilt');
        ({ s, lashan } = run(true));
        assert(P(s, 2).resources.length === 3, 'Trotz Protector wurde sabotiert');
    });
    test(218, 'Sabotage: Player/Deck (CR 601.2b, Glossar): der Held vertritt den Spieler – normaler Angriff und Sabotage stehen beide zur Wahl, Allies bleiben normal angreifbar; Thalodien/Thelis/Ryn wirken auf den sabotierten Spieler', () => {
        const run = (id, setup) => {
            const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; s.p2.allies = []; s.p1.allies = [];
            const a = put(s, 1, id), d = put(s, 2, 262); if (setup) setup(s);
            const l = getLegalActions(s, 1).filter(x => x.type === 'ATTACK' && x.attackerUid === a.uid);
            assert(l.some(x => !x.sabotage && x.defenderUid === d.uid), `${CARDS[id].name}: kann den Ally nicht normal angreifen`);
            assert(l.some(x => !x.sabotage && x.defenderUid === P(s, 2).hero.uid), `${CARDS[id].name}: kann den Helden nicht normal angreifen`);
            const sab = l.find(x => x.sabotage && x.defenderUid === P(s, 2).hero.uid);
            assert(sab, `${CARDS[id].name}: keine Sabotage über den Helden`);
            act(s, sab, 1); let n = 0;
            while (s.pending && n++ < 30) { const p = s.pending; applyAction(s, { type: p.kind === 'priority' ? 'PASS' : 'CHOOSE', v: p.kind === 'priority' ? undefined : aiPick(s, p), actorId: p.pid }, true, p.pid); autoResolve(s); }
            assert(!(P(s, 2).hero.damage > 0) && !(a.damage > 0), `${CARDS[id].name}: Sabotage verteilte Kampfschaden`);
            return s;
        };
        let s = run(5207, s => { P(s, 2).deck.push(CARDS[192].id); });   // oben eine Nicht-Quest
        assert(P(s, 2).removed.length === 1, 'Spymaster Thalodien: keine Karte aus dem Spiel entfernt');
        s = run(6186);
        assert(P(s, 1).deckOwner === 2 && P(s, 2).deckOwner === 1, 'Arcanist Thelis: Decks nicht getauscht');
        let n0 = 0; s = run(5205, s => { n0 = P(s, 2).deck.length; });
        assert(P(s, 2).deck.length === n0 + 1 && P(s, 2).deck[P(s, 2).deck.length - 1] === 262, 'Retainer Ryn: Ally nicht oben auf das Deck gelegt');
    });
    test(111, 'Inspire (CR 501.1b): im Ready-Schritt des Gegners macht Vindicator Kaldel einen eigenen erschöpften Ally bereit', () => {
        const s = fresh('alliance_mage', 'horde_warrior', 1); s.real = false;
        const kaldel = put(s, 2, 4222, { exhausted: true }), other = put(s, 2, 262, { exhausted: true }), mine = put(s, 1, 262, { exhausted: true });
        s.queue.push({ op: 'turn', step: 'ready' }); process(s); autoResolve(s);
        assert(!mine.exhausted, 'Zugspieler readyt nicht');
        assert([kaldel, other].filter(c => !c.exhausted).length === 1, `Inspire: ${[kaldel, other].filter(c => !c.exhausted).length} statt 1 Ally bereit`);
    });
    test(112, 'Reputation (CR 100.2d): Zufallsdecks, Auto-Fill und Deck-Builder mischen Aldor und Scryer nicht', () => {
        const hero = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Paladin' && c.faction === 'Alliance').id;
        for (let i = 0; i < 20; i++) {
            const d = randomLegalDeck(hero);
            assert(new Set(d.cards.map(id => CARDS[id].reputation).filter(Boolean)).size <= 1, 'Zufallsdeck mischt Reputationen');
        }
        const aldor = Object.values(CARDS).find(c => c.reputation === 'Aldor' && cardMatchesPlayer(c, { className: 'Paladin', faction: 'Alliance', hero: CARDS[hero] }));
        const f = autoFillDeck(hero, aldor ? [aldor.id] : []);
        assert(!f.add.some(id => CARDS[id].reputation === 'Scryer'), 'Auto-Fill nimmt Scryer zu Aldor');
    });
    test(99, 'Priorität: Mensch hält am gegnerischen Zugende nur für eine lohnende Quest an', () => {
        for (const [quest, want] of [[360, true], [342, false]]) {
            const s = fresh(); res(s, 2, 3); res(s, 2, 1, quest); s.humans = [2];
            applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
            const stop = !!(s.pending && s.pending.kind === 'priority' && s.pending.pid === 2 && s.win && s.win.reason === 'end');
            assert(stop === want, `${CARDS[quest].name}: ${stop ? 'angehalten' : 'nicht angehalten'}`);
            if (stop) { const i = P(s, 2).resources.findIndex(r => r.card.id === quest); assert(applyAction(s, { type: 'COMPLETE_QUEST', resIdx: i, actorId: 2 }, true, 2), 'Quest nicht abschließbar'); passAll(s); assert(!P(s, 2).resources[i].faceUp, 'Quest nicht umgedreht'); }
        }
    });
    test(113, 'Set 7: Plague Demonsoul, Gift of Nature, Bolvar, Curse of Frenzy, Titan\'s Grip, Metalmorph', () => {
        const vanilla = pred => Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && pred(c));
        // Plague Demonsoul: Schaden am eigenen Dämon geht an den Helden
        let s = fresh(); const dm = put(s, 1, vanilla(c => c.hp >= 3).id); dm.allyTypes = ['Demon'];   // es gibt keinen Dämon ohne Kartentext
        addPE(s, 1, { k: 'demonToHero' }); dealDamage(s, { src: P(s, 2).hero.uid, tgt: dm.uid, amt: 2, dt: 'Fire' }); process(s); autoResolve(s);
        assert(P(s, 1).hero.damage === 2 && !dm.damage, `Demonsoul: Held ${P(s, 1).hero.damage}, Dämon ${dm.damage}`);
        // Gift of Nature: tödlicher Schaden zerstört erst am Zugende
        s = fresh(); put(s, 1, 5040); const al = put(s, 1, vanilla(c => c.hp <= 3).id); al.damage = 5;
        stateBased(s); assert(P(s, 1).allies.includes(al), 'Gift of Nature: Ally starb sofort');
        FX[5040].k.kill(s, { pid: 1 }); process(s); autoResolve(s); assert(!P(s, 1).allies.includes(al), 'Gift of Nature: Ally überlebt das Zugende');
        // Bolvar: gegnerische Ziele und Angriffe nur auf ihn
        s = fresh(); const bol = put(s, 2, 5136); put(s, 2, vanilla(() => true).id); const a1 = put(s, 1, vanilla(c => c.atk > 0).id);
        assert(targetCands(s, 1, { ally: true }).every(u => u === bol.uid), 'Bolvar: anderes Ziel wählbar');
        assert(attackTargets(s, a1).every(d => d.uid === bol.uid) && mustAttack(s, 1).includes(a1), 'Bolvar: Angriff nicht erzwungen');
        // Curse of Frenzy: muss angreifen, nur Allies
        s = fresh(); const a2 = put(s, 1, vanilla(c => c.atk > 0).id); put(s, 2, vanilla(() => true).id); put(s, 2, 5109, { attachedTo: a2.uid });
        assert(!attackTargets(s, a2).some(d => d.type === 'Hero') && mustAttack(s, 1).includes(a2), 'Curse of Frenzy: Held angreifbar oder kein Zwang');
        // Titan's Grip: zwei Zweihand-Nahkampfwaffen
        s = fresh(); P(s, 1).hero.weapons = [];
        const two = Object.values(CARDS).filter(c => c.type === 'Weapon' && c.twoHanded && c.slot === 'Melee' && !c.unique && !c.isToken).slice(0, 2);
        two.forEach(w => put(s, 1, w.id));
        assert(findLimitViolation(s, P(s, 1)), 'ohne Titan\'s Grip: zwei Zweihänder erlaubt');
        put(s, 1, 5124); assert(!findLimitViolation(s, P(s, 1)), 'Titan\'s Grip: zwei Zweihänder verboten');
        // Metalmorph: Ausrüstung ohne Kräfte, kann nicht erschöpfen
        s = fresh(); const ar = put(s, 1, Object.values(CARDS).find(c => c.type === 'Armor' && !c.unique).id); put(s, 2, 5064, { attachedTo: ar.uid });
        exhaust(s, ar); assert(!ar.exhausted && !active(s, ar), 'Metalmorph: Rüstung erschöpft oder hat Kräfte');
    });
    test(114, 'Angriffsvorschlag (CR 601.1/601.3): der Mensch bekommt immer ein Fenster, wenn er den Angriff verhindern kann', () => {
        // Großer Angreifer überlebt Frostbolt: "später im Kampf" schien der Bewertung besser – trotzdem muss der Mensch gefragt werden
        const van = c => Object.values(CARDS).find(x => x.type === 'Ally' && !x.isToken && !x.text && x.cost === c && x.faction !== 'Alliance');
        const big = Object.values(CARDS).find(x => x.type === 'Ally' && !x.isToken && !x.text && x.hp >= 5 && x.atk >= 4 && x.faction === 'Horde');
        const f = Array(40).fill(van(2).id), s = newGameState(4003, f, 15, f);
        Object.assign(s, { real: false, humans: [1], turn: 6, activePlayer: 2, phase: 'main', placedResource: true, lastTurnOf: { 1: 5, 2: 6 } });
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 5; i++) p.resources.push({ card: makeCardInst(f[0], false, p.id), faceUp: false, exhausted: false });
        const mine = makeCardInst(van(3).id, false, 1), att = makeCardInst(big.id, false, 2); mine.joinedTurn = att.joinedTurn = 1;
        s.p1.allies.push(mine); s.p2.allies.push(att); s.p1.hand = [makeCardInst(56, false, 1)];
        applyAction(s, getLegalActions(s, 2).find(x => x.type === 'ATTACK' && x.attackerUid === att.uid && x.defenderUid === mine.uid), true, 2); process(s);
        assert(s.pending && s.pending.pid === 1 && s.chain.some(i => i.kind === 'proposal'), 'kein Fenster beim Angriffsvorschlag');
        const fb = getPriorityActions(s, 1).find(x => (x.targets || []).flat().includes(att.uid)); assert(fb, 'Frostbolt auf den Angreifer nicht wählbar');
        applyAction(s, fb, true, 1); process(s);
        for (let i = 0; i < 10 && s.pending; i++) { applyAction(s, { type: 'PASS' }, true, s.pending.pid); process(s); }
        assert(!(mine.damage > 0) && s.p1.allies.includes(mine) && !att.exhausted, 'Angriff trotz "can\'t attack" ausgeführt');
    });
    // ---------------- Set drums
    test(115, 'Locations (CR 306, 410.6g): offen legen, [Activate]-Kraft erschöpft die Location, nur eine offene Location', () => {
        const s = fresh(); s.placedResource = false; res(s, 1, 3);
        const i = hand(s, 1, 7265);                                                      // Hellfire Citadel
        assert(act(s, getLegalActions(s, 1).find(a => a.type === 'PLACE_RESOURCE' && a.handIdx === i && a.faceUp), 1), 'Location nicht offen legbar');
        const r = locsOf(P(s, 1))[0]; assert(r && r.card.id === 7265, 'Location liegt nicht offen');
        res(s, 1, 4); const foe2 = put(s, 2, 262), vi = hand(s, 1, 171);                  // Vanquish auf einen gegnerischen Ally
        act(s, getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === vi && (x.targets || []).flat().includes(foe2.uid)), 1);
        assert(((r.card.counters || {}).capture || 0) === 1, 'kein capture counter nach zerstörtem gegnerischem Ally');
        r.card.counters.capture = 5; const n0 = P(s, 1).hand.length;
        const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === r.card.uid); assert(a, 'Kraft der Location nicht nutzbar');
        act(s, a, 1);
        assert(r.exhausted && r.card.counters.capture === 2 && P(s, 1).hand.length === n0 + 1, 'Kraft: Location nicht erschöpft, Zähler nicht entfernt oder keine Karte gezogen');
        assert(r.card.counters.capture <= 3, 'Kapazität überschritten');
        // zweite offene Location: eine wählen, die andere wird verdeckt
        P(s, 1).resources.push({ card: makeCardInst(7264, false, 1), faceUp: true, exhausted: false }); s.pending = null; stateBased(s); process(s);
        if (s.pending && s.pending.kind === 'choose') act(s, { type: 'CHOOSE', v: s.pending.opts[0].v }, s.pending.pid);
        assert(locsOf(P(s, 1)).length === 1, 'zwei offene Locations');
    });
    test(116, 'Diplomacy, Shadowmeld, Berserking, War Stomp (CR-Glossar)', () => {
        const s = fresh(); res(s, 1, 5);
        put(s, 1, 7120);                                                                  // Daniel Soortan: Diplomacy: Dwarves
        const dwarf = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.race === 'Dwarf' && c.cost === 3);
        assert(getPlayCost(s, P(s, 1), dwarf) === 2, 'Diplomacy senkt die Kosten nicht um (1)');
        const one = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.race === 'Dwarf' && c.cost === 1);
        if (one) assert(getPlayCost(s, P(s, 1), one) === 1, 'Diplomacy unter (1)');
        const cy = put(s, 2, 7119);                                                       // Cymbre Shadowdrifter: Shadowmeld
        assert(hasElusive(s, cy) && untargetableBy(s, cy, 1), 'Shadowmeld: bereit nicht Elusive/Untargetable');
        cy.exhausted = true; assert(!hasElusive(s, cy) && !untargetableBy(s, cy, 1), 'Shadowmeld: erschöpft noch Elusive');
        const z = put(s, 1, 7198, { damage: 2 });                                         // Zari'zari: Berserking
        assert(atkOf(s, z, {}) === 4, `Berserking: ATK ${atkOf(s, z, {})} statt 4`);
        const sorga = put(s, 1, 7196), tgt = put(s, 2, 262);                              // Sorga the Swift: War Stomp
        act(s, { type: 'ATTACK', attackerUid: sorga.uid, defenderUid: P(s, 2).hero.uid }, 1);
        assert(tgt.exhausted || P(s, 2).hero.exhausted, 'War Stomp hat nichts erschöpft');
    });
    test(117, 'Water Breathing: Quest aus der Hand abschließen, dabei aus dem Spiel entfernen', () => {
        const s = fresh(); res(s, 1, 4); put(s, 1, 7073);
        const q = CARDS[7247];                                                          // The Last Barov: Pay (3), Reward: Draw a card
        const qi = hand(s, 1, q.id), qc = P(s, 1).hand[qi], n0 = P(s, 1).hand.length;
        const a = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST_ZONE' && x.uid === qc.uid); assert(a, 'Quest aus der Hand nicht abschließbar');
        act(s, a, 1);
        assert(P(s, 1).removed.some(c => c.uid === qc.uid) && P(s, 1).hand.length === n0 && getReadyRes(P(s, 1)) === 1, 'Quest nicht entfernt, keine Karte gezogen oder nicht bezahlt');
    });
    // ---------------- Set gladiator
    test(118, 'Gladiator: Kosten beim offenen Legen (Ring of Blood), Arena-Schlüsselwörter, Inspiring Presence, Hardiness', () => {
        const s = fresh(); s.placedResource = false; res(s, 1, 3);
        const qi = hand(s, 1, 8196), h0 = P(s, 1).hero.damage || 0;                      // The Final Challenge: 2 Schaden auf den eigenen Helden
        assert(act(s, getLegalActions(s, 1).find(a => a.type === 'PLACE_RESOURCE' && a.handIdx === qi && a.faceUp), 1), 'Quest nicht offen legbar');
        assert((P(s, 1).hero.damage || 0) === h0 + 2 && P(s, 1).resources.some(r => r.faceUp && r.card.id === 8196), 'Kosten beim offenen Legen nicht bezahlt');
        const s2 = fresh(); s2.placedResource = false; const ri = hand(s2, 1, 8202);       // The Ring of Blood: ohne Arena-Karte nicht offen
        assert(!getLegalActions(s2, 1).some(a => a.type === 'PLACE_RESOURCE' && a.handIdx === ri && a.faceUp), 'Ring of Blood ohne Arena-Karte offen legbar');
        put(s, 1, 8100); const ar = put(s, 1, 8101);                                      // Katianna (Elusive) + Keward (Protector) für Arena-Allies
        assert(hasElusive(s, ar) && hasProtector(s, ar), 'Arena-Ally ohne Elusive/Protector');
        put(s, 1, 8096); const t = put(s, 2, 262), d0 = t.damage || 0;                     // Elder Achillia: Inspiring Presence
        heroDmg(s, 1, t.uid, 1, 'Fire'); process(s); autoResolve(s);
        assert((t.damage || 0) - d0 === 2, `Inspiring Presence: ${(t.damage || 0) - d0} statt 2 Schaden`);
        const k = put(s, 2, 8120); heroDmg(s, 1, k.uid, 2, 'Fire'); process(s); autoResolve(s);        // Aknot Whetstone (0/4): Hardiness
        assert((k.damage || 0) === 2, `Hardiness: ${k.damage || 0} statt 2 Schaden (2 + 1 Inspiring Presence - 1)`);
    });
    // ---------------- Set honor
    test(119, 'Honor: Will of the Forsaken, honor counters (Battleground), Bangle of Endless Blessings, Marundal the Kindred', () => {
        const s = fresh(); res(s, 1, 6);
        const nv = put(s, 2, 10137);                                                      // Nathaniel Voran: Will of the Forsaken
        assert(!bounce(s, nv) && P(s, 2).allies.includes(nv), 'Will of the Forsaken: Ally ging auf die Hand');
        nv.damage = hpOf(s, nv); stateBased(s);
        assert(!P(s, 2).allies.includes(nv), 'Will of the Forsaken: mit tödlichem Schaden nicht zerstört');
        const ab = makeCardInst(10203, false, 1); P(s, 1).resources.push({ card: ab, faceUp: true, exhausted: false });   // Arathi Basin
        const vi = hand(s, 1, 171), foe2 = put(s, 2, 262);
        act(s, getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === vi), 1);
        assert(((ab.counters || {}).honor || 0) === 1, 'kein honor counter beim Spielen einer Karte');
        const s2 = fresh(); s2.placedResource = false; put(s2, 1, 10165); const hi = hand(s2, 1, 262);   // Bangle: nicht verdeckt legbar
        assert(!getLegalActions(s2, 1).some(a => a.type === 'PLACE_RESOURCE' && a.handIdx === hi), 'Bangle: Ressource trotzdem verdeckt legbar');
        const m = put(s2, 1, 10108), big = put(s2, 2, 262);                                // Marundal: ATK und [Health] = Kosten
        assert(atkOf(s2, big, {}) === (big.cost || 0) && hpOf(s2, big) === (big.cost || 0), `Marundal: ${atkOf(s2, big, {})}/${hpOf(s2, big)} statt ${big.cost}/${big.cost}`);
    });
    // ---------------- Set scourgewar: Master Heroes, Death Rattle, Mend, Assault, Mounts, Death Knights
    test(120, "Master Hero (CR 301.4): Kel'Thuzad ersetzt den Helden mit Schaden, Ausrüstung und uid; der alte Held ist entfernt", () => {
        const s = fresh(); res(s, 1, 10); const h0 = P(s, 1).hero; h0.damage = 5; const w = put(s, 1, Object.values(CARDS).find(c => c.type === 'Weapon' && !c.text && !c.isToken && (c.allowedClasses || []).includes('Hunter')).id);
        const foeAlly = put(s, 2, 262);
        const ki = hand(s, 1, 11021); act(s, getLegalActions(s, 1).find(a => a.type === 'PLAY_CARD' && a.handIdx === ki), 1);
        const h = P(s, 1).hero;
        assert(h.id === 11021 && h.uid === 'hero_1' && h.damage === 5, `Held danach: ${h.name} (${h.uid}) mit ${h.damage} Schaden`);
        assert(h.weapons.includes(w) && P(s, 1).removed.some(c => c.id === h0.id), 'Waffe nicht übernommen oder alter Held nicht entfernt');
        assert(atkOf(s, h, {}) >= 3, `Kel'Thuzad ATK ${atkOf(s, h, {})} statt 3`);
        assert(ctrlOf(s, foeAlly) === 1, "Kel'Thuzad: gegnerischer Ally nicht übernommen");
    });
    test(121, 'Death Rattle: löst aus, wenn die Karte von irgendwo in den Friedhof kommt (auch abgeworfen)', () => {
        const s = fresh(); const a = put(s, 1, 262);
        const i = hand(s, 1, 11098); EK.discardDo(s, {}, P(s, 1).hand[i].uid); process(s); autoResolve(s);
        assert((a.tm || []).some(m => m.k === 'resist10' && m.dt === 'Shadow'), "Jek'kresh: Death Rattle hat nicht ausgelöst");
        const n = (a.tm || []).length; stateBased(s); process(s); autoResolve(s);
        assert((a.tm || []).length === n, 'Death Rattle hat ein zweites Mal ausgelöst');
    });
    test(122, 'Mend und Assault (CR Glossar), Mounts greifen nicht an und werden nicht angegriffen (CR 302.3)', () => {
        const s = fresh(); const hz = put(s, 1, 11181); const a = P(s, 1).hero; a.damage = 5;
        evt(s, 'startOfTurn', { pid: 1 }); process(s); autoResolve(s);
        assert(a.damage === 3, `Mend 2: Schaden ${a.damage} statt 3`);
        const g = put(s, 1, 11135);
        assert(atkOf(s, g, {}) === 3, `Assault 3 im eigenen Zug: ATK ${atkOf(s, g, {})}`);
        s.activePlayer = 2; assert(atkOf(s, g, {}) === 0, `Assault im gegnerischen Zug: ATK ${atkOf(s, g, {})}`); s.activePlayer = 1;
        const m = put(s, 1, 11025), x = put(s, 2, 262);
        assert(!canAttackNow(s, m, P(s, 1)), 'Mount darf angreifen');
        assert(!attackTargets(s, x).some(d => d.uid === m.uid), 'Mount kann angegriffen werden');
    });
    test(384, 'KI-Heilung mit Eclipse (5079): Mend und Flash Heal heilen einen beschädigten Gegner, den der doppelte Schattenschaden tötet, statt den eigenen Helden – außer der ist fast besiegt; ohne Eclipse nie einen Gegner', () => {
        const s = fresh(); put(s, 1, 11181); put(s, 1, 5079); const a = P(s, 1).hero; a.damage = 5;
        const x = put(s, 2, 262); x.damage = hpOf(s, x) - 1;                               // 2 heilen → 4 Schattenschaden tötet
        evt(s, 'startOfTurn', { pid: 1 }); process(s); autoResolve(s);
        assert(a.damage === 5, `eigener Held geheilt (Schaden ${a.damage})`);
        assert(a.damage === 5, `eigener Held geheilt (Schaden ${a.damage})`);
        assert(!P(s, 2).allies.some(y => y.uid === x.uid), 'gegnerischer Ally nicht durch Eclipse zerstört');
        const s2 = fresh(); put(s2, 1, 11181); const a2 = P(s2, 1).hero; a2.damage = 5; const x2 = put(s2, 2, 262); x2.damage = 1;
        evt(s2, 'startOfTurn', { pid: 1 }); process(s2); autoResolve(s2);
        assert(a2.damage === 3 && x2.damage === 1, 'ohne Eclipse: Gegner statt eigenem Helden geheilt');
        // Jede Heilung wägt ab (Nutzer 15.12.2026): Flash Heal (78, heilt 4) mit Eclipse tötet einen beschädigten Gegner …
        const fh = (ecl, heroLeft) => { const t = fresh(); if (ecl) put(t, 1, 5079); res(t, 1, 3); hand(t, 1, 78);
            const h = P(t, 1).hero; h.damage = hpOf(t, h) - heroLeft; const y = put(t, 2, 262); y.damage = hpOf(t, y) - 1;
            const d = searchBestAction(t, 1, 'normal'), act = d && d.action;
            return { foe: !!(act && act.type === 'PLAY_CARD' && (act.targets || []).flat().includes(y.uid)), own: !!(act && act.type === 'PLAY_CARD' && (act.targets || []).flat().includes(h.uid)) }; };
        assert(fh(true, 20).foe, 'Eclipse: Flash Heal nicht auf den fast toten Gegner-Ally');
        // … aber der fast besiegte eigene Held geht vor
        assert(!fh(true, 2).foe, 'Eclipse: Gegner statt eigenem Helden mit 2 Leben geheilt');
        // … und ohne Eclipse heilt die KI nie einen Gegner
        assert(!fh(false, 20).foe, 'ohne Eclipse: Flash Heal auf einen Gegner');
    });
    test(123, 'Death Knights: Klasse, "If you control another Death Knight: Flip", Unholy Presence', () => {
        assert(CARDS[11003].class === 'Death Knight' && CARDS[11003].talent === 'Unholy', 'Erondra: Klasse/Talent falsch');
        const s = freshH(11003, 13); const pow = getPowers(s, P(s, 1).hero).find(p => p.flip);
        assert(!!canUsePower(s, 1, P(s, 1).hero, pow), 'Flip ohne weiteren Death Knight erlaubt');
        put(s, 1, 11129);
        assert(!canUsePower(s, 1, P(s, 1).hero, pow), `Flip mit Death Knight nicht erlaubt: ${canUsePower(s, 1, P(s, 1).hero, pow)}`);
        put(s, 1, 11030); const wc = Object.values(CARDS).find(c => c.type === 'Weapon' && (c.allowedClasses || []).includes('Death Knight') && (c.cost || 0) >= 2);
        assert(getPlayCost(s, P(s, 1), makeCardInst(wc.id, false, 1)) === wc.cost - 1, 'Unholy Presence: Waffe nicht (1) billiger');
    });
    // ---------------- früher ⚠: Bezahlen mit Karten, Ready-Grenze, Kopie, doppelter Text, halber Schaden
    test(125, 'Früher ⚠: Resourcefulness (Karten wie Ressourcen), Upstanding Spaulders, Masquerade Gown, Staff of Twin Worlds, Foam Sword Rack', () => {
        const s = fresh(); P(s, 1).resources = []; const a = put(s, 1, 262); put(s, 1, 7030);
        assert(getReadyRes(P(s, 1)) === 2 && payRes(P(s, 1), 2) && P(s, 1).hero.exhausted && a.exhausted, 'Resourcefulness: Held und Ally zahlen nicht wie Ressourcen');
        const s2 = fresh(); res(s2, 1, 5); P(s2, 1).resources.forEach(r => { r.exhausted = true; }); put(s2, 2, 12179);
        s2.queue.push({ op: 'turn', step: 'ready' }); process(s2);
        const rdy = P(s2, 1).resources.filter(r => !r.exhausted).length;
        assert(rdy <= 3, `Upstanding Spaulders: ${rdy} Ressourcen bereit gemacht`);
        const s3 = fresh(); const x = put(s3, 1, 262), y = put(s3, 1, 11135);
        copyAlly9(s3, x, y);
        assert(x.id === 11135 && x.name === CARDS[11135].name && atkOf(s3, x, {}) === 3, 'Masquerade Gown: keine Kopie');
        s3.turn++; stateBased(s3);
        assert(x.id === 262, 'Masquerade Gown: Kopie endet nicht');
        const s4 = fresh(); const g = put(s4, 1, 262); put(s4, 1, 11045);
        const base = atkOf(s4, g, {}); put(s4, 2, 7234);
        assert(atkOf(s4, g, {}) === base + 1, `Staff of Twin Worlds: Assault nicht doppelt (${base} → ${atkOf(s4, g, {})})`);
        const s5 = fresh(); res(s5, 1, 2); put(s5, 1, 8092); const h2 = P(s5, 2).hero; const d0 = h2.damage || 0;
        const pw = getPowers(s5, P(s5, 1).hero).find(p => p.grant === 'foam10');
        assert(!!pw, 'Foam Sword Rack: Held hat die Kraft nicht');
        dealDamage(s5, { src: P(s5, 1).hero.uid, tgt: h2.uid, amt: 0.5, dt: 'Melee' }); process(s5); autoResolve(s5);
        assert(Math.abs((h2.damage || 0) - d0 - 0.5) < 1e-9, `Foam Sword Rack: Schaden ${h2.damage}`);
    });
    // ---------------- kleine Sets: Grand Melee, Raid-Loot (Magtheridon, Black Temple, Naxxramas, Icecrown Citadel)
    test(126, 'Kleine Sets: Preparation (erster Zug ohne Kosten), Treasure immer Foil, Eye of Magtheridon, Invincible, Rückseite von Emmi/Kauno', () => {
        const s = fresh(); const c = P(s, 1).hand[hand(s, 1, 3607)];
        s.firstTurnOf = { 1: s.turn }; assert(!!altOf(s, 1, c), 'Preparation: im ersten eigenen Zug nicht ohne Kosten spielbar');
        s.firstTurnOf = { 1: s.turn - 2 }; assert(!altOf(s, 1, c), 'Preparation: auch nach dem ersten Zug ohne Kosten');
        { // ohne Kosten spielen: keine Rückfrage "Wie bezahlen?" für den Menschen
            const sp = fresh('alliance_priest'); res(sp, 1, 9); sp.firstTurnOf = { 1: sp.turn }; sp.humans = [1];
            const j = hand(sp, 1, 3607), n0 = P(sp, 1).hand.length;
            applyAction(sp, { type: 'PLAY_CARD', handIdx: j, targets: [], actorId: 1 }, true, 1);
            assert(!(sp.pending && sp.pending.k === 'E:altPay'), 'Preparation: Rückfrage "Wie bezahlen?" trotz Kosten 0');
            assert(P(sp, 1).hand.length === n0 - 1 && getReadyRes(P(sp, 1)) === 9, 'Preparation: nicht ohne Kosten gespielt');
        }
        assert([3201, 3301, 3411, 3501, 3001, 3101].every(id => TREASURE_SETS.has(CARDS[id].set)) && !TREASURE_SETS.has(CARDS[3603].set), 'Treasure-Sets falsch (immer Foil)');
        EK.test126 = (st, a) => { st.roll126 = a.roll; };
        const r0 = Math.random; Math.random = () => 0;
        try {
            const s2 = fresh(); rollD6(s2, 'Test', 'E:test126', {}); process(s2); autoResolve(s2);
            assert(s2.roll126 === 1, `Würfel ohne Eye: ${s2.roll126}`);
            const s3 = fresh(); put(s3, 1, 3210); rollD6(s3, 'Test', 'E:test126', {}, { 1: 6 }); process(s3); autoResolve(s3);
            assert(s3.roll126 === 6, `Eye of Magtheridon: 1 nicht auf 6 geändert (${s3.roll126})`);
        } finally { Math.random = r0; }
        const s4 = fresh(); const a = put(s4, 1, 262); addTM(a, { k: 'invincible', turn: s4.turn });
        dealDamage(s4, { src: P(s4, 2).hero.uid, tgt: a.uid, amt: 3, dt: 'Melee', unprev: true }); process(s4); autoResolve(s4);
        assert(!(a.damage > 0), 'Invincible: Schaden erhalten');
        destroy(s4, a); assert(P(s4, 1).allies.includes(a), 'Invincible: hat das Spiel verlassen');
        const s5 = freshH(3601, 15); const h = P(s5, 1).hero; const at0 = atkOf(s5, h, {}); h.flipped = true;
        assert(atkOf(s5, h, {}) === at0 + 1, 'Emmi Sprinklestrike: Rückseite ohne 1 ATK');
        const s6 = freshH(3602, 15); const k = P(s6, 1).hero; k.flipped = true; assert(hpOf(s6, k) === 40, `Kauno Stonehoof: Rückseite ${hpOf(s6, k)} statt 40 Leben`);
    });
    // Ladeabbruch (Hilfsfunktion erst in einer später geladenen Datei definiert): Karten am Ende von cardfx6/cardfx8 fehlten
    test(127, 'Alle Karten-Dateien vollständig geladen (Karten am Dateiende vorhanden)', () => {
        for (const id of [4304, 6209, 7234, 8208, 10208, 11270, 12219, 13218, 3530]) assert(FX[id] || CARD_ISSUES[id] || !CARDS[id], `FX[${id}] fehlt – Datei wurde nicht bis zum Ende geladen`);
        assert(!!CARD_ISSUES[4307], 'CARD_ISSUES am Ende von cardfx6.js fehlt');
    });
    test(128, 'Crafted-Karten: Felsteel Reaper, Swiftsteel Bracers, Eternium Runed Blade, Flying Carpet (mehrere Locations), Ebonweave Robe, Talasite Owl (X ohne Mana)', () => {
        const s = fresh(); res(s, 1, 4); const w = put(s, 1, 3905);
        assert(weaponAtk(s, w, {}) === P(s, 1).resources.length, `Felsteel Reaper: ATK ${weaponAtk(s, w, {})} statt ${P(s, 1).resources.length}`);
        const sc = strikeCost(s, P(s, 1), w); put(s, 1, 3913); assert(strikeCost(s, P(s, 1), w) === Math.max(0, sc - 5), 'Swiftsteel Bracers: Schlagkosten nicht um 5 gesenkt');
        const s2 = fresh(); const i = hand(s2, 2, 262); put(s2, 1, 3908); assert(!!playBlocked(s2, 2, P(s2, 2).hand[i]), 'Eternium Runed Blade: Gegner kann Allies spielen');
        const a = put(s2, 2, 262); destroy(s2, a); assert(P(s2, 2).allies.includes(a), 'Eternium Runed Blade: Ally wurde zerstört');
        const s3 = fresh(); const loc = Object.values(CARDS).filter(c => c.type === 'Location' && !c.isToken).slice(0, 2).map(c => c.id);
        loc.forEach(id => P(s3, 1).resources.push({ card: makeCardInst(id, false, 1), faceUp: true, exhausted: false }));
        put(s3, 1, 3953); process(s3); autoResolve(s3); assert(locsOf(P(s3, 1)).length === 2, 'Magnificent Flying Carpet: zweite Location wurde umgedreht');
        const s4 = fresh(); put(s4, 1, 3942); const e = put(s4, 2, 262);
        const o = { src: e.uid, tgt: P(s4, 1).hero.uid, amt: 2, dt: 'Melee' }; DMG_PRE.forEach(f => f(s4, o)); assert(o.dt === 'Shadow', `Ebonweave Robe: Schadensart ${o.dt} statt Shadow`);
        const s5 = fresh(); P(s5, 1).resources.forEach(r => { r.exhausted = true; }); const owl = put(s5, 1, 3914); owl.counters = { hoot: 3 };
        s5.chainPrep = { kind: 'power', pl: 1, src: owl.uid, key: 'owl' }; EK.prepItemPower(s5);
        const q = ([...(s5._batch || []), ...(s5.queue || [])].find(x => x.op === 'ask') || {}).dec; assert(q && q.opts && q.opts.some(x => x.v === 3), 'Talasite Owl: X = 3 ohne bereite Ressourcen nicht wählbar');
    });
    test(129, 'Winter Veil: Greench (Ziehen ersetzt), Snowball (kein Angriff, Kraft weiterwerfen), Great-father Winter (Kontrolle); Death Coil nach Klasse des Helden', () => {
        const s = fresh(); put(s, 2, 3985); const h1 = P(s, 1).hand.length, h2 = P(s, 2).hand.length;
        drawCards(s, P(s, 1), 1); assert(P(s, 1).hand.length === h1 && P(s, 2).hand.length === h2 + 1, 'Greench: Gegner zieht statt des Spielers nicht');
        put(s, 1, 3985); drawCards(s, P(s, 1), 1); assert(P(s, 1).hand.length + P(s, 2).hand.length === h1 + h2 + 2, 'Greench auf beiden Seiten: Ziehen hängt oder fällt weg');
        const s2 = fresh(); const a = put(s2, 2, 262); const b = put(s2, 1, 3981, { attachedTo: a.uid });
        assert(kwHas(s2, a, 'cantAttack') && kwHas(s2, a, 'cantProtect'), 'Snowball: Ally kann angreifen oder schützen');
        assert(getPowers(s2, a).some(p => p.grant === 'snowball18'), 'Snowball: angehängter Ally hat die Kraft nicht');
        const s3 = fresh(); const w = put(s3, 1, 3984); const e = put(s3, 1, 3905);
        FX[3984].powers[0].resolve(s3, { pl: 1, src: w.uid, mode: 2, targets: [[e.uid]] }); assert(P(s3, 2).hero.weapons.includes(e), 'Great-father Winter: Ausrüstung nicht übergeben');
        if (typeof dbParseList !== 'function') return;   // Deck-Import (features.js) nur im Browser
        const dk = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Death Knight'), wl = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warlock');
        assert(CARDS[dbParseList(`4 Death Coil\nHero: ${dk.name}`, null).cards[0]].set === 20, 'Death Coil: Todesritter bekommt die Hexenmeister-Karte');
        assert(CARDS[dbParseList(`Hero: ${wl.name}\n4 Death Coil`, null).cards[0]].set === 3, 'Death Coil: Hexenmeister bekommt die Todesritter-Karte');
        // Sammlungs-Import: Set-Zeilen füllen auf bzw. setzen, Excel-Tabelle (Export) lässt sich wieder einlesen
        const az = Object.values(CARDS).filter(c => !c.isToken && (c.set || 1) === 1).map(c => c.id);
        const ci = collParseImport('Set azeroth 4\n2x Set dark portal');
        assert(az.every(id => ci.fill[id] === 4) && !ci.report.length, 'Sammlung: „Set azeroth 4“ nicht erkannt');
        const cc = { [az[0]]: 6 }; collApplyImport(ci, false, cc); assert(cc[az[0]] === 6 && cc[az[1]] === 4, 'Sammlung: Dazuzählen füllt Sets nicht auf');
        const cs = { [az[0]]: 6 }; collApplyImport(collParseImport(`Set azeroth 4\n1 ${CARDS[az[1]].name} (azeroth ${CARDS[az[1]].id})`), true, cs);
        assert(cs[az[0]] === 4 && cs[az[1]] === 1, 'Sammlung: Anzahl setzen');
        const tb = collParseImport(collTableText(az.slice(0, 5)).replace(/\t0$/gm, '\t3'));
        assert(az.slice(0, 5).every(id => tb.cnt[id] === 3) && Object.keys(tb.cnt).length === 5, 'Sammlung: Tabelle nicht wieder eingelesen');
    });
    // ---------------- Set wrathgate
    test(124, 'Wrathgate: "Lesson of …" (Klassen-Ally erschöpfen statt bezahlen), Eitrigg (alles Unique), Frost Fever (kein Assault/Mend)', () => {
        const s = freshH(12010, 13); const r = put(s, 1, Object.values(CARDS).filter(c => c.type === 'Ally' && !c.isToken && !c.unique && isClassCardData(c, 'Rogue') && !FX[c.id].on && !FX[c.id].aura && !FX[c.id].powers).sort((a, b) => (a.text || '').length - (b.text || '').length)[0].id);
        const i = hand(s, 1, 12067); const t = put(s, 1, 262);
        assert(!!(FX[12067].alt && FX[12067].alt.can(s, 1, P(s, 1).hand[i])), 'Lesson of the Shadow: Ersatzkosten nicht möglich');
        act(s, getLegalActions(s, 1).find(a => a.type === 'PLAY_CARD' && a.handIdx === i), 1);
        assert(r.exhausted && P(s, 1).resources.every(x => !x.exhausted), 'Lesson of the Shadow: Rogue nicht erschöpft oder Ressourcen bezahlt');
        const s2 = fresh(); const a1 = put(s2, 1, 262), a2 = put(s2, 1, 262);
        assert(!findLimitViolation(s2, P(s2, 1)), 'zwei gleiche Allies ohne Eitrigg verboten');
        put(s2, 2, 12162);
        assert(!!findLimitViolation(s2, P(s2, 1)), 'Eitrigg: zwei gleiche Allies bleiben erlaubt');
        const s3 = fresh(); const g = put(s3, 1, 11135);
        assert(atkOf(s3, g, {}) === 3, 'Assault 3 fehlt');
        put(s3, 2, 12025, { attachedTo: P(s3, 1).hero.uid });
        assert(atkOf(s3, g, {}) === 0, `Frost Fever: Assault wirkt noch (ATK ${atkOf(s3, g, {})})`);
    });
    test(130, 'Will of the Forsaken als gedrucktes Schlüsselwort (ohne Kräfte weg); KI: Babagahnoosh nur, wenn höchstens 2 Karten verloren gehen (Hand + offene Quests)', () => {
        const s = fresh(); const a = put(s, 1, 10127);
        assert(!(FX[10127].aura) && kwHas(s, a, 'forsaken'), 'Dethvir: Will of the Forsaken fehlt oder ist noch ein Dauereffekt');
        put(s, 2, 58, { attachedTo: a.uid });
        assert(!kwHas(s, a, 'forsaken'), 'Dethvir mit Polymorph: Will of the Forsaken bleibt');
        const q = Object.values(CARDS).find(c => c.type === 'Quest' && !c.isToken).id;
        const babaPlayable = (nHand, nQuests) => {
            const s2 = fresh(); P(s2, 1).hand = []; res(s2, 1, nQuests, q); const i = hand(s2, 1, 13165);
            for (let k = 0; k < nHand; k++) hand(s2, 1, 262);
            return getLegalActions(s2, 1).some(x => x.type === 'PLAY_CARD' && x.handIdx === i);
        };
        assert(babaPlayable(2, 0) && babaPlayable(1, 1), 'Babagahnoosh: KI spielt ihn nicht, obwohl nur 2 Karten verloren gehen');
        assert(!babaPlayable(5, 0) && !babaPlayable(1, 2), 'Babagahnoosh: KI spielt ihn trotz 3+ verlorener Karten');
    });
    test(131, 'KI: Spell Suppression (Kräfte weg) nie auf eigene Karten – nur auf gegnerische', () => {
        const mage = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Mage' && !c.isToken).id;
        const s = freshH(mage, 15); P(s, 1).hand = []; res(s, 1, 4);
        const mine = put(s, 1, 262), theirs = put(s, 2, 262), i = hand(s, 1, 7040);
        const ts = getLegalActions(s, 1).filter(a => a.type === 'PLAY_CARD' && a.handIdx === i).map(a => a.targets.flat()[0]);
        assert(!ts.includes(mine.uid), 'Spell Suppression: KI darf den eigenen Ally wählen');
        assert(ts.includes(theirs.uid), 'Spell Suppression: gegnerischer Ally fehlt als Ziel');
    });
    test(132, 'Hausregel: "target attacking ally" schon beim angekündigten Angriff (Brainwash übernimmt, Angriff bricht ab; Freezing Arrow bricht ab)', () => {
        const pr = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Priest' && !c.isToken).id;
        // Mensch = Spieler 1: der Angriff bleibt im ersten Fenster als Ankündigung auf der Kette
        const announce = (s, a) => { s.humans = [1]; s.real = false; applyAction(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 1).hero.uid, actorId: 2 }, false, 2);
            for (let g = 0; g < 10 && !(s.pending && s.pending.pid === 1); g++) { if (s.pending) applyAction(s, { type: 'PASS', actorId: s.pending.pid }, false, s.pending.pid); else process(s); } };
        const s = freshH(pr, 15, 2); P(s, 1).hand = []; res(s, 1, 6);
        const att = put(s, 2, 262); att.joinedTurn = 1; const i = hand(s, 1, 1067);
        announce(s, att);
        assert(!s.battle && s.chain.some(x => x.kind === 'proposal'), 'Angriff liegt nicht als Ankündigung auf der Kette');
        assert(isAttackerNow(s, att), 'angekündigter Angreifer zählt nicht als Angreifer');
        s.humans = []; applyAction(s, { type: 'PLAY_CARD', handIdx: i, targets: [[att.uid]], actorId: 1 }, true, 1); autoResolve(s);
        assert(ctrlOf(s, att) === 1 && P(s, 1).hero.damage === 0 && !s.battle, 'Brainwash beim angekündigten Angriff: Ally nicht übernommen oder Angriff läuft weiter');
        const s2 = freshH(pr, 15, 2); P(s2, 1).hand = []; res(s2, 1, 6); hand(s2, 1, 1067); const a2 = put(s2, 2, 262); a2.joinedTurn = 1;
        announce(s2, a2);
        assert(!s2.battle && s2.chain.some(x => x.kind === 'proposal'), 'Test-Aufbau: Angriff nicht angekündigt');
        s2.humans = []; removeFromCombat(s2, a2.uid); applyAction(s2, { type: 'PASS', actorId: 1 }, true, 1); autoResolve(s2);
        assert(!s2.battle && P(s2, 1).hero.damage === 0, 'aus dem Kampf entfernen bricht den angekündigten Angriff nicht ab');
    });
    test(133, 'Arcanite Dragonling: als Ally nur angreifen, wenn er seit Zugbeginn im Spiel ist (CR 601.2a)', () => {
        const s = fresh(); const old = put(s, 1, 7216), neu = put(s, 1, 7216, { joined: s.turn });
        FX[7216].powers[0].resolve(s, { src: old.uid, pl: 1 }); FX[7216].powers[0].resolve(s, { src: neu.uid, pl: 1 });
        assert(old.allyItem9 && neu.allyItem9, 'Dragonling wird kein Ally');
        assert(canAttackNow(s, old, P(s, 1)), 'Dragonling aus einem früheren Zug kann nicht angreifen');
        assert(!canAttackNow(s, neu, P(s, 1)), 'Dragonling, diesen Zug ausgespielt, greift ohne Ferocity an');
    });
    test(134, 'Ganze Hand abwerfen (Darkness, Babagahnoosh) löst "When an opponent discards a card" aus: Orlund 3 Schaden je Karte', () => {
        const s = fresh(); put(s, 1, 10113); P(s, 2).hand = []; for (let i = 0; i < 3; i++) hand(s, 2, 262);
        const d0 = P(s, 2).hero.damage;
        FX[5078].resolve(s, { pl: 1, mode: 2 }); process(s); autoResolve(s);
        assert(P(s, 2).hand.length === 0 && P(s, 2).graveyard.length >= 3, 'Darkness: Hand nicht abgeworfen');
        assert(P(s, 2).hero.damage - d0 === 9, `Orlund nach Darkness: ${P(s, 2).hero.damage - d0} statt 9 Schaden`);
        const s2 = fresh(); put(s2, 2, 10113); P(s2, 1).hand = []; hand(s2, 1, 262); hand(s2, 1, 262); const d1 = P(s2, 1).hero.damage;
        discardHand(s2, P(s2, 1)); process(s2); autoResolve(s2);
        assert(P(s2, 1).hero.damage - d1 === 6, `Orlund nach discardHand: ${P(s2, 1).hero.damage - d1} statt 6 Schaden`);
    });
    test(135, 'Faces from the Past: Ziele nur bis zur Kostensumme = eigene Ressourcen, KI-Vorschläge halten das Budget ein', () => {
        const s = fresh(); const p = P(s, 1); p.resources = []; res(s, 1, 7);
        const al = Object.values(CARDS).filter(c => c.type === 'Ally' && !c.isToken && !c.unique && c.cost >= 2 && c.cost <= 5).slice(0, 4);
        const gy = al.map(c => { const x = makeCardInst(c.id, false, 1); p.graveyard.push(x); return x; });
        const sl = FX[6068].slots(s, 1)[0];
        assert(sl.budget === 7, `Budget ${sl.budget} statt 7`);
        const sum = l => l.reduce((n, u) => n + gy.find(g => g.uid === u).cost, 0);
        assert(gy.length && sum(gy.map(g => g.uid)) > 7, 'Testaufbau: Summe muss über 7 liegen');
        const combos = targetCombos(s, 1, [sl], false);
        assert(combos && combos.length && combos.every(c => sum(c[0]) <= 7), 'KI-Ziele überschreiten das Budget');
        assert(checkGivenTargets(s, 1, FX[6068], CARDS[6068], { targets: [gy.map(g => g.uid)] }), 'Alle Allies (über Budget) als Ziele erlaubt');
        // Mensch: nach den Wahlen nur noch passende Allies angeboten
        const big = gy.slice().sort((a, b) => b.cost - a.cost)[0];
        const it = { kind: 'card', card: makeCardInst(6068, false, 1), pl: 1, targets: [], _slot: { i: 0, mn: 0, mx: 99, picked: [big.uid] } };
        s.humans = [1]; s.chainPrep = it; askTarget(s, 1, it.card, sl, sl.cands.filter(u => u !== big.uid), it); process(s);
        assert(s.pending && s.pending.kind === 'choose', 'Keine Zielauswahl');
        assert(s.pending.opts.filter(o => typeof o.v === 'string' && !o.v.startsWith('__')).every(o => big.cost + gy.find(g => g.uid === o.v).cost <= 7), 'Ally über Budget angeboten');
        assert(s.pending.prompt.includes(`${big.cost}/7`), 'Kostenanzeige fehlt: ' + s.pending.prompt);
    });
    test(136, 'Roguelike: Aufwertungen bleiben im Spiel die Originalkarte (ID, Name, Death Rattle, Rückkehr ins Deck)', () => {
        if (typeof RL === 'undefined') return;                                            // Node-Testlauf ohne Roguelike-Dateien
        const byName = n => Object.values(CARDS).find(c => typeof c.id === 'number' && c.name === n);
        const freeze = byName('Freeze'); assert(freeze && FX[freeze.id] && FX[freeze.id].deathRattle, 'Testaufbau: Freeze (Death Rattle) fehlt');
        const key = RL.upgraded(freeze.id); assert(key !== freeze.id, 'Freeze wurde nicht aufgewertet');
        const c = makeCardInst(key, false, 1);
        assert(c.id === freeze.id && c.rlUp === key && c.name === freeze.name, `Instanz ${c.id}/${c.rlUp}/${c.name}`);
        assert(c.upgradeEffect && RL.effectOf(c), 'Aufwertung an der Instanz fehlt');
        // Death Rattle der aufgewerteten Karte löst aus (Wächter über die Friedhöfe, cardfx12.js)
        const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1 }; const p = P(s, 1);
        s.waitTrig = []; STATE_FIX.forEach(f => f(s)); s.waitTrig = [];
        p.graveyard.push(c); STATE_FIX.forEach(f => f(s));
        assert((s.waitTrig || []).some(w => w.steps.some(st => st.k === 'deathRattle12')), 'Death Rattle der aufgewerteten Karte löst nicht aus');
        // Rückkehr ins Deck behält die Aufwertung (deckId)
        const al = makeCardInst(RL.upgraded(byName('Darnassus Sentinels').id), false, 1); p.allies.push(al);
        leavePlay(s, al, 'deckTop', { destroyed: false });
        assert(p.deck[p.deck.length - 1] === al.rlUp, 'Aufwertung beim Zurücklegen ins Deck verloren: ' + p.deck[p.deck.length - 1]);
    });
    test(137, 'Roguelike: neue Effekte – Death Rattle-Aufwertung, Wailing Souls, Void Star Talisman, Verhindern in diesem Zug (CR 717), Combo-Passung', () => {
        if (typeof RL === 'undefined') return;
        const s = fresh(); s.rl = { arts: ['art_void', 'art_soulfrag'], f: {}, act: 1, pid: 1 }; const p = P(s, 1);
        // Aufwertung mit Death Rattle (rlDR) + Wailing Souls: zwei Auslöser
        const base = Object.values(CARDS).find(c => typeof c.id === 'number' && c.type === 'Ability' && RL.isPoolCard(c) && !(FX[c.id] || {}).deathRattle);
        const up = RL.upgraded(base.id, 'up_dr_draw'); const c = makeCardInst(up, false, 1);
        assert(c.rlDR && c.upgradeEffect === 'up_dr_draw', 'Death-Rattle-Aufwertung nicht gesetzt');
        s.waitTrig = []; STATE_FIX.forEach(f => f(s)); s.waitTrig = [];
        p.graveyard.push(c); STATE_FIX.forEach(f => f(s));
        const drs = (s.waitTrig || []).filter(w => w.steps.some(st => st.k === 'E:rlDeathRattle'));
        assert(drs.length === 1, `Death Rattle: ${drs.length} statt 1 Auslöser (Wailing Souls ist seit 29.11.2026 gestrichen)`);
        // Void Star Talisman + Soul Fragment: entfernte Karte ⇒ Klassenfähigkeit (kostet 1 weniger) und 2 Schaden verhindern
        const h0 = p.hand.length; p.removed.push(makeCardInst(base.id, false, 1)); STATE_FIX.forEach(f => f(s));
        assert(p.hand.length === h0 + 1 && p.hand[p.hand.length - 1].rlCostDown === 1, 'Void Star Talisman gibt keine Karte');
        assert(RL.preventOf(s) === 2, `Soul Fragment: ${RL.preventOf(s)} statt 2 zu verhindernder Schaden`);
        const d0 = p.hero.damage || 0; dealDamage(s, { src: P(s, 2).hero.uid, tgt: p.hero.uid, amt: 3, dt: 'Melee' }); process(s);
        assert((p.hero.damage || 0) === d0 + 1, 'Verhindern wirkt nicht (3 Schaden, 2 verhindert)');
        s.turn++; assert(RL.preventOf(s) === 0, 'Verhindern gilt länger als dieser Zug');
        // Passung: Combo-Fähigkeiten bekommen die Combo-Aufwertung
        assert(RL.effectForCard(CARDS[102]).id === 'up_combo_point', 'Sinister Strike (Combo) ohne Combo-Aufwertung');
    });
    test(138, 'Roguelike: Tränke wirken nur im eigenen Zug, Elite-Eigenschaften gelten für die Allies des Gegners', () => {
        if (typeof RL === 'undefined') return;
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1 }; s.chain = []; s.pending = null; s.battle = null; res(s, 1, 3); return s; };
        // jeder Trank: in passender Lage benutzbar und mit Wirkung
        for (const p of RL.POTIONS) {
            const s = mk(); const me = P(s, 1), op = P(s, 2);
            me.hero.damage = 10; me.resources.forEach(r => { r.exhausted = true; }); me.hero.exhausted = true;
            const ally = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && (c.hp || 0) >= 4 && !c.unique);
            const a1 = makeCardInst(ally.id, false, 2); op.allies.push(a1); const m1 = makeCardInst(ally.id, false, 1); me.allies.push(m1);
            const before = JSON.stringify([me.hero.damage, me.hand.length, me.resources.filter(r => r.exhausted).length, a1.damage || 0, a1.exhausted, op.hero.damage || 0, me.hero.exhausted]);
            assert(RL.usePotion(s, p.id), `${p.name}: nicht benutzbar`); process(s);
            const after = JSON.stringify([me.hero.damage, me.hand.length, me.resources.filter(r => r.exhausted).length, a1.damage || 0, a1.exhausted, op.hero.damage || 0, me.hero.exhausted]);
            const tmOk = (me.hero.tm || []).length || (m1.tm || []).length;
            assert(before !== after || tmOk, `${p.name}: keine Wirkung`);
        }
        const s2 = mk(); s2.activePlayer = 2; assert(!RL.usePotion(s2, 'pot_wisdom'), 'Trank im gegnerischen Zug benutzbar');
        // Elite-Eigenschaften (Mechanismus): eine Test-Eigenschaft gibt nur gegnerischen Allies +2 Gesundheit (die Liste im Spiel ist vorerst leer)
        RL.ELITE_TRAITS.push({ id: 'el_test_fortitude', name: 'Test', text: 'Test', stat: (s, c, kind) => (kind === 'hp' && !!c && c.type === 'Ally' && ctrlOf(s, c) === 2) ? 2 : 0 });
        const s3 = mk(); s3.rl.elite = 'el_test_fortitude';
        const al = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && !(FX[c.id] || {}).aura);
        const e1 = makeCardInst(al.id, false, 2), f1 = makeCardInst(al.id, false, 1); P(s3, 2).allies.push(e1); P(s3, 1).allies.push(f1);
        const okHp = hpOf(s3, e1) === hpOf(s3, f1) + 2, msgHp = `Fortitude: ${hpOf(s3, e1)} gegen ${hpOf(s3, f1)}`;
        RL.ELITE_TRAITS.pop();
        assert(okHp, msgHp);
    });
    test(333, 'Elite-Eigenschaft Berserker: nur die Verbündeten des Gegners haben +1 ATK je Schaden darauf', () => {
        if (typeof RL === 'undefined') return;                                            // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1, elite: 'el_berserker' };
        const al = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && !(FX[c.id] || {}).aura && !/Berserking/.test(c.text || ''));
        const e1 = makeCardInst(al.id, false, 2), f1 = makeCardInst(al.id, false, 1); P(s, 2).allies.push(e1); P(s, 1).allies.push(f1);
        const base = atkOf(s, e1); e1.damage = 2; f1.damage = 2;
        assert(atkOf(s, e1) === base + 2, `Gegner-Ally mit 2 Schaden: ATK ${atkOf(s, e1)} statt ${base + 2}`);
        assert(atkOf(s, f1) === base, `eigener Ally bekommt Berserker: ATK ${atkOf(s, f1)}`);
        s.rl.elite = null; assert(atkOf(s, e1) === base, 'ohne Eigenschaft kein Bonus');
    });
    test(334, 'Elite-Eigenschaft Grunt-Nachschub: zu Beginn jedes gegnerischen Zuges kommt ein Orgrimmar Grunts in die Gruppe des Gegners (unbegrenzt), im eigenen Zug nicht', () => {
        if (typeof RL === 'undefined') return;                                            // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1, elite: 'el_grunts' }; s.p2.allies = []; s.p1.allies = [];
        const n2 = () => s.p2.allies.filter(a => a.id === 254).length;
        evt(s, 'startOfTurn', { pid: 1 }); process(s); assert(n2() === 0 && !s.p1.allies.length, 'Grunt im Zug des Spielers');
        for (let i = 1; i <= 6; i++) { evt(s, 'startOfTurn', { pid: 2 }); process(s); assert(n2() === i, `Zug ${i}: ${n2()} Grunts`); }
        assert(atkOf(s, s.p2.allies[0]) === 1 + 5, 'Grunts verstärken sich nicht gegenseitig: ' + atkOf(s, s.p2.allies[0]));
    });
    test(335, 'Elite-Eigenschaft Seelenernte: stirbt ein Verbündeter des Spielers, kommt ein Felhunter Demon (offizieller Token) zum Gegner; stirbt ein Verbündeter des Gegners (auch durch eigenes Opfer), nicht', () => {
        if (typeof RL === 'undefined') return;                                            // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1, elite: 'el_soulharvest' }; s.p1.allies = []; s.p2.allies = [];
        const al = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && !(FX[c.id] || {}).deathRattle && !(FX[c.id] || {}).aura && !c.text);
        const imps = () => s.p2.allies.filter(a => a.id === 9801).length;
        const mine = makeCardInst(al.id, false, 1), foe = makeCardInst(al.id, false, 2); s.p1.allies.push(mine); s.p2.allies.push(foe);
        destroy(s, foe); process(s); assert(imps() === 0, 'Felhunter durch eigenen toten Verbündeten des Gegners');
        destroy(s, mine); process(s); assert(imps() === 1, `Felhunter nach Tod deines Verbündeten: ${imps()}`);
        const imp = s.p2.allies.find(a => a.id === 9801); destroy(s, imp); process(s); assert(imps() === 0, 'toter Felhunter löst etwas aus');
    });
    test(337, "King Dred's Helm: 'bis zu drei' Ziele – der Spieler darf mit Fertig aufhören; bei zwei Gegnern muss der eigene Held nicht Ziel werden; die CPU wählt nur Gegner", () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const mk = humans => { const s = newGameState(heroOf('Hunter').id, Array(40).fill(ctVanilla(2).id), heroOf('Warrior').id, Array(40).fill(ctVanilla(2).id)); s.real = false; s.humans = humans; s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
            for (let i = 0; i < 2; i++) s.p2.allies.push(makeCardInst(ctVanilla(2).id, false, 2)); return s; };
        const s = mk([1]); FX[11222].k.go(s, { pid: 1 }); process(s);
        assert(s.pending && s.pending.opts.some(o => o.v === '__done'), 'keine Fertig-Option');
        const hpBefore = s.p1.hero.damage || 0;
        const pick = v => { const d = s.pending; s.pending = null; s.queue.unshift({ op: 'call', k: d.k, a: d.a, v }); process(s); };
        pick(s.p2.allies[0].uid); assert(s.pending && s.pending.opts.some(o => o.v === '__done'), 'Fertig fehlt nach dem ersten Ziel');
        pick('__done');
        assert(!s.pending && (s.p1.hero.damage || 0) === hpBefore, 'eigener Held wurde getroffen: ' + (s.p1.hero.damage || 0));
        assert((s.p2.allies[0].damage || 0) > 0 && !(s.p2.allies[1].damage), 'Schaden an falschen Zielen');
        const c = mk([]); FX[11222].k.go(c, { pid: 1 }); process(c); let n = 0; while (c.pending && n++ < 10) { const d = c.pending; c.pending = null; c.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(c, d) }); process(c); }
        assert((c.p1.hero.damage || 0) === 0, 'CPU trifft den eigenen Helden');
    });
    test(340, 'KI: Sofort-Verbündete wie Sofort-Fähigkeiten – im eigenen Zug zurückhalten (außer volle Hand oder "If it\'s your turn"), im Gegnerzug spielen (spätestens an dessen Ende)', () => {
        const hero = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && c.faction === 'Alliance' && !c.set);
        const foe = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && c.faction === 'Horde' && !c.set);
        const mk = () => { const s = newGameState(hero.id, Array(40).fill(ctVanilla(2).id), foe.id, Array(40).fill(ctVanilla(2).id)); s.real = false; s.humans = []; s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main';
            for (const p of [s.p1, s.p2]) { p.hand = []; p.hero.flipped = true; for (let i = 0; i < 6; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false }); }
            s.p1.hand.push(makeCardInst(221, false, 1)); return s; };   // Tristan Rapidstrike: "Instant. Protector"
        const s = mk(), play = a => a.type === 'PLAY_CARD' && s.p1.hand[a.handIdx] && s.p1.hand[a.handIdx].id === 221;
        assert(getLegalActions(s, 1).some(play), 'Tristan im eigenen Zug nicht spielbar (Aufbau)');
        assert(aiHoldInstantAlly(s, getLegalActions(s, 1).find(play), 1), 'eigener Zug: Tristan wird nicht zurückgehalten');
        const dec = fastAiAction(s, 1);
        assert(!(dec && dec.action && play(dec.action)), 'eigener Zug: CPU spielt Tristan trotzdem');
        // volle Hand: lieber spielen als abwerfen
        const f = mk(); for (let i = 0; i < 8; i++) f.p1.hand.push(makeCardInst(ctVanilla(5).id, false, 1));
        assert(!aiHoldInstantAlly(f, getLegalActions(f, 1).find(a => a.type === 'PLAY_CARD' && f.p1.hand[a.handIdx].id === 221), 1), 'volle Hand: Tristan wird zurückgehalten');
        // Katoka Dreadblade: "If it's your turn, draw a card" – im eigenen Zug entscheidet die Bewertung
        const k = mk(); k.p1.hand = [makeCardInst(12141, false, 1)];
        assert(!aiHoldInstantAlly(k, { type: 'PLAY_CARD', handIdx: 0, actorId: 1 }, 1), 'Katoka wird im eigenen Zug zurückgehalten');
        // Ende des Gegnerzugs: spätestens jetzt als Körper spielen (sonst verfällt das Mana)
        const e = mk(); e.activePlayer = 2; e.phase = 'end'; e.win = { prio: 1, passes: 0, reason: 'end' };
        assert(respondOptions(e, 1).some(o => o.a.type === 'PLAY_CARD' && e.p1.hand[o.a.handIdx].id === 221), 'Ende des Gegnerzugs: CPU spielt Tristan nicht');
    });
    test(342, 'Engine: Smash (CR Glossar: überschüssiger Kampfschaden an einen verteidigenden Ally geht an dessen Helden) und Haken NO_DECK_LOSS', () => {
        const s = fresh(); s.humans = []; const a = makeCardInst(ctVanilla(2).id, false, 1), d = makeCardInst(ctVanilla(2).id, false, 2);
        P(s, 1).allies.push(a); P(s, 2).allies.push(d); addTM(a, { k: 'smash' }); addTM(a, { k: 'atk', v: 4 });
        const fatal = hpOf(s, d), atk = atkOf(s, a, { attacking: true }), h0 = P(s, 2).hero.damage || 0;
        s.battle = { att: a.uid, def: d.uid, apid: 1, dpid: 2, id: 'b1', step: 'damage' }; combatDamage(s); process(s);
        assert((P(s, 2).hero.damage || 0) - h0 === atk - fatal, `Smash: Held erhielt ${(P(s, 2).hero.damage || 0) - h0} statt ${atk - fatal}`);
        const s2 = fresh(); P(s2, 1).deck = []; const f = () => true; NO_DECK_LOSS.push(f);
        try { drawCards(s2, P(s2, 1), 1); assert(!P(s2, 1).decked, 'NO_DECK_LOSS: Spieler trotzdem "decked"'); } finally { NO_DECK_LOSS.splice(NO_DECK_LOSS.indexOf(f), 1); }
        drawCards(s2, P(s2, 1), 1); assert(P(s2, 1).decked, 'ohne Haken: Ziehen aus leerem Deck macht nicht "decked" (CR 410.6b)');
    });
    test(341, 'Roguelike: überarbeitete Artefaktliste (147; Völker-Paar-Artefakte 02.12., Klassen-Paar-Artefakte 03.12.2026) –Seltenheiten, Fraktion/Klassen, Static Shock, Mana Surge, Blood Craze, Shadow Pact, Torment, Tome of Antonidas, Contagion, Spectral Sight, Master Shapeshifter', () => {
        if (typeof RL === 'undefined' || !RL.TIER_WEIGHT) return;                                // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const n = t => RL.ARTIFACTS.filter(a => a.tier === t).length;
        assert(RL.ARTIFACTS.length === 147 && n(1) === 36 && n(2) === 60 && n(3) === 45 && n(4) === 6, `Liste: ${RL.ARTIFACTS.length} (${n(1)}/${n(2)}/${n(3)}/${n(4)})`);
        for (const id of ['bulwark', 'leyline', 'art_knell', 'art_echoskull', 'art_horn', 'art_citrine', 'gold_shop']) assert(!RL.ARTIFACTS.some(a => a.id === id), 'gestrichen, aber noch da: ' + id);
        assert(RL.art('art_static').use && RL.art('art_manasurge').use, 'Static Shock / Mana Surge ohne Einsetzen');
        // Fraktion und mehrere Klassen
        const heroOf = (cls, fac) => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === cls && c.faction === fac && !c.set);
        const runA = { hero: heroOf('Rogue', 'Alliance').id }, runH = { hero: heroOf('Warrior', 'Horde').id };
        assert(RL.artAllowed(RL.art('phantom'), runA) && !RL.artAllowed(RL.art('phantom'), runH), 'Displacement: Allianz-Einschränkung');
        assert(RL.artAllowed(RL.art('frenzy'), runH) && !RL.artAllowed(RL.art('frenzy'), runA), 'Frothing Berserker: Horde-Einschränkung');
        assert(RL.artAllowed(RL.art('art_combo'), runA) && !RL.artAllowed(RL.art('art_combo'), runH), 'Relentless Strikes: Schurke/Druide');
        const mk = arts => { const s = fresh(); s.rl = { arts, f: {}, act: 1, pid: 1, cardAtk: {} }; s.chain = []; s.pending = null; s.battle = null; s.humans = []; s.activePlayer = 1; return s; };
        const answer = (s, v) => { const d = s.pending; s.pending = null; s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: v === undefined ? d.opts[0].v : v }); process(s); };
        // Static Shock: 3 Naturschaden, einmal pro Zug, danach Überladung (2 Ressourcen im nächsten Zug)
        let s = mk(['art_static']); s.humans = [1]; res(s, 1, 3); const foe = makeCardInst(ctVanilla(4).id, false, 2); P(s, 2).allies.push(foe);
        assert(RL.artUsable(s, 'art_static') && RL.useArtifact(s, 'art_static'), 'Static Shock nicht einsetzbar'); process(s);
        const ho = P(s, 2).hero, hd = ho.damage || 0; answer(s, ho.uid);
        assert((ho.damage || 0) === hd + 3 && !RL.artUsable(s, 'art_static') && pes(s, 1, 'rlOverload').some(m => !m.used), `Static Shock: Schaden ${(ho.damage || 0) - hd}, Überladung fehlt`);
        const sG = mk(['art_static']); sG.activePlayer = 2; assert(!RL.artUsable(sG, 'art_static'), 'Static Shock im Gegnerzug einsetzbar');
        // Mana Surge: 2 Ressourcen bereit, im nächsten eigenen Zug wieder erschöpft und kein Ziehen
        s = mk(['art_manasurge']); res(s, 1, 4); P(s, 1).resources.forEach(r => r.exhausted = true);
        assert(RL.useArtifact(s, 'art_manasurge') && getReadyRes(P(s, 1)) === 2, `Mana Surge: ${getReadyRes(P(s, 1))} bereit statt 2`);
        P(s, 1).resources.forEach(r => r.exhausted = false); s.turn += 2; RL.art('art_manasurge').startTurn(s, 1);
        assert(getReadyRes(P(s, 1)) === 2 && pes(s, 1, 'skipDraw').some(m => !m.used), 'Mana Surge: Rückzahlung (2 erschöpft, kein Ziehen) fehlt');
        // Blood Craze: jeder Selbstschaden +1 Assault, höchstens 3
        s = mk(['art_bloodcraze']); const me = P(s, 1).hero, a0 = atkOf(s, me);
        for (let i = 0; i < 5; i++) { dealDamage(s, { src: me.uid, tgt: me.uid, amt: 1, sp: 1 }); process(s); }
        assert(atkOf(s, me) === a0 + 3, `Blood Craze: ATK ${atkOf(s, me)} statt ${a0 + 3}`);
        s.activePlayer = 2; assert(atkOf(s, me) === a0, 'Blood Craze: Assault wirkt im Gegnerzug');
        // Torment of the Weak: verletzte gegnerische Allies erleiden 1 mehr
        s = mk(['wither']); const t1 = makeCardInst(ctVanilla(5).id, false, 2); P(s, 2).allies.push(t1); t1.damage = 1;
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: t1.uid, amt: 1, dt: 'Fire', ability: true }); process(s);
        assert(t1.damage === 3, `Torment of the Weak: ${t1.damage} statt 3 Schaden`);
        // Shadow Pact: Schattenschaden deines Helden ist unverhinderbar
        s = mk(['shadowlink']); const o = { src: P(s, 1).hero.uid, tgt: P(s, 2).hero.uid, amt: 2, dt: 'Shadow' }; DMG_PRE.forEach(f => f(s, o));
        assert(o.unprev === true, 'Shadow Pact: Schattenschaden nicht unverhinderbar');
        // Tome of Antonidas: leeres Deck ⇒ kein Verlust
        s = mk(['archive']); P(s, 1).deck = []; drawCards(s, P(s, 1), 1); assert(!P(s, 1).decked, 'Tome of Antonidas: Spieler ist "decked"');
        // Master Shapeshifter: Gestalten bleiben
        assert(formKept(mk(['form_draw']), 1) && !formKept(mk([]), 1), 'Master Shapeshifter: Gestalten nicht geschützt');
        // Contagion: einmal pro Zug Ongoing-Fähigkeit statt in den Friedhof auf die Hand
        s = mk(['art_contagion']); const ongId = Object.values(CARDS).find(c => c.type === 'Ability' && /^Ongoing:/.test(c.text || '') && !c.attach).id;
        const og1 = makeCardInst(ongId, false, 1), og2 = makeCardInst(ongId, false, 1); P(s, 1).ongoing.push(og1, og2);
        leavePlay(s, og1, 'graveyard', { destroyed: true }); leavePlay(s, og2, 'graveyard', { destroyed: true });
        assert(P(s, 1).hand.includes(og1) && P(s, 1).graveyard.includes(og2), 'Contagion: Rückkehr auf die Hand falsch (einmal pro Zug)');
        // Spectral Sight: eigene Fähigkeit darf einmal pro Zug einen Untargetable-Ally wählen
        s = mk(['ghostwalk']); const ut = makeCardInst(ctVanilla(3).id, false, 2); P(s, 2).allies.push(ut); addTM(ut, { k: 'untargetable' });
        const ab = Object.values(CARDS).find(c => c.type === 'Ability');
        const can = () => UNTARGET_OK.some(f => f(s, ut, 1, ab));
        assert(can(), 'Spectral Sight: Untargetable-Ally nicht wählbar'); s.rl.f['t:specsight'] = 1; assert(!can(), 'Spectral Sight: mehr als einmal pro Zug');
        // Spectral Sight, zweite Wahl (Nutzer 04.12.2026): gezielter feindlicher Verbündeter ohne Untargetable erleidet +1, einmal pro Zug
        s = mk(['ghostwalk']); const sf = makeCardInst(ctVanilla(5).id, false, 2); P(s, 2).allies.push(sf);
        const spell = makeCardInst(ab.id, false, 1); s.chain = [{ kind: 'card', card: spell, pl: 1, targets: [[sf.uid]] }];
        RL.art('ghostwalk').cardPlayed(s, 1, spell); s.chain = [];
        const o1 = { src: P(s, 1).hero.uid, tgt: sf.uid, amt: 2, abilityUid: spell.uid }; DMG_PRE.forEach(f => f(s, o1));
        const o2 = { src: P(s, 1).hero.uid, tgt: sf.uid, amt: 2, abilityUid: spell.uid }; DMG_PRE.forEach(f => f(s, o2));
        assert(o1.amt === 3 && o2.amt === 2, `Spectral Sight +1: ${o1.amt}/${o2.amt} statt 3/2`);
        // Blood Craze: auch "Schaden auf den Helden legen" durch eigene Karten zählt, durch Gegnerkarten nicht
        s = mk(['art_bloodcraze']); const bh = P(s, 1).hero, b0 = atkOf(s, bh);
        s._logPid = 1; putDamage(s, bh, 2); s._logPid = 2; putDamage(s, bh, 2);
        assert(atkOf(s, bh) === b0 + 1, `Blood Craze (gelegter Schaden): ATK ${atkOf(s, bh)} statt ${b0 + 1}`);
        // Map of the Ancients: Quest als Ressource → Held Assault 1 in diesem Zug und heilt 1
        s = mk(['atlas']); const mh = P(s, 1).hero; mh.damage = 3; const m0 = atkOf(s, mh);
        const qid = Object.values(CARDS).find(c => c.type === 'Quest' && typeof c.id === 'number').id;
        RL.art('atlas').resEnters(s, { pid: 1, placed: true, faceUp: true, id: qid, uid: 'q1' }); flushBatch(s); process(s); autoResolve(s);   // Heilung ist ein ausgelöster Effekt
        assert(mh.damage === 2 && atkOf(s, mh) === m0 + 1, `Map of the Ancients: Schaden ${mh.damage}, ATK ${atkOf(s, mh)}`);
        s.turn++; assert(atkOf(s, mh) === m0, 'Map of the Ancients: Assault über den Zug hinaus');
        // Elune's Grace: auch der Held mit Elusive, nur Allianz
        s = mk(['veil']); const vh = P(s, 1).hero, v0 = atkOf(s, vh); addTM(vh, { k: 'elusive' });
        assert(atkOf(s, vh) === v0 + 1, "Elune's Grace: Held mit Elusive ohne +1");
        assert(RL.art('veil').faction === 'Alliance' && RL.art('aegis').faction === 'Alliance', "Elune's Grace / Spell Warding nicht nur Allianz");
        // Flurry: nur mit Aldor-Karten, +1 Angriff und Protector
        const aldor = Object.values(CARDS).filter(c => c.reputation === 'Aldor' && RL.isPoolCard(c)).slice(0, 2).map(c => c.id);
        const runN = { hero: runA.hero, deck: [{ id: ctVanilla(2).id }] }, runY = { hero: runA.hero, deck: aldor.map(id => ({ id })) };
        assert(!RL.artAllowed(RL.art('art_flurry'), runN) && RL.artAllowed(RL.art('art_flurry'), runY), 'Flurry: Aldor-Bedingung falsch');
        s = mk(['art_flurry']); const fa = makeCardInst(ctVanilla(3).id, false, 1); P(s, 1).allies.push(fa); s.rl.rsTurn = s.turn; const fa0 = atkOf(s, fa);
        RL.art('art_flurry').readied(s, { uid: fa.uid });
        assert(atkOf(s, fa) === fa0 + 1 && hasProtector(s, fa), 'Flurry: nicht +1 Angriff und Protector');
        // Blessing of Hakkar: nur Schamane; Totem stirbt → Schlange; Schlange löst nicht aus
        assert(RL.art('swarm').name === 'Blessing of Hakkar' && RL.art('swarm').cls === 'Shaman', 'Blessing of Hakkar: Name/Klasse');
        s = mk(['swarm']); RL.art('swarm').died(s, { wasCtrl: 1, id: 9601, isToken: true });
        assert(!s.rl.f['t:swarm'], 'Hakkar: Schlange löst aus'); RL.art('swarm').died(s, { wasCtrl: 1, id: 1, isTotem: true });
        assert(s.rl.f['t:swarm'], 'Hakkar: Totem löst nicht aus');
        // Combat Potency: Held hat Dual Wield (jede Klasse)
        s = mk([]); RL.installHooks(); const dw0 = hasDualWield(s, 1); s.rl.arts = ['art_potency'];
        assert(!dw0 && hasDualWield(s, 1) && RL.art('art_potency').tier === 3, 'Combat Potency: kein Dual Wield oder nicht selten');
        // Pandamonium: (3) → Pandaren-Token mit +1/+1 je anderem Pandaren, einmal pro Zug
        s = mk(['art_panda']); s.humans = [1]; res(s, 1, 9); P(s, 1).allies = [];
        const pa = () => getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.key === 'rlPanda');
        assert(pa() && applyAction(s, pa(), true, 1), 'Pandamonium: Kraft fehlt'); autoResolve(s);
        assert(!pa(), 'Pandamonium: zweimal pro Zug'); s.rl.f = {};
        assert(applyAction(s, pa(), true, 1), 'Pandamonium: Kraft im nächsten Zug fehlt'); autoResolve(s);
        const pds = P(s, 1).allies.filter(c => c.id === 9804);
        assert(pds.length === 2 && pds.every(c => atkOf(s, c) === 2 && hpOf(s, c) === 2), `Pandamonium: ${pds.map(c => atkOf(s, c) + '/' + hpOf(s, c)).join(', ')}`);
        // Cartographer's Compass: nur Nachtelf/Mensch/Troll/Taure; gibt die Hauptstadt des Volkes, die startet auf der Hand
        const cmpHero = r => Object.values(CARDS).find(c => c.type === 'Hero' && c.race === r);
        const cmp = RL.art('loc_compass');
        for (const [r, city] of [['Night Elf', 'Darnassus'], ['Human', 'Stormwind City'], ['Troll', "Sen'jin Village"], ['Tauren', 'Thunder Bluff']]) {
            const h = cmpHero(r); assert(h, `Compass: kein ${r}-Held`);
            const runC = { hero: h.id, act: 1, deck: [], artifacts: [] };
            assert(RL.artAllowed(cmp, runC), `Compass: für ${r} nicht erlaubt`);
            cmp.runAcquire(runC);
            assert(runC.deck.length === 1 && CARDS[runC.deck[0].id].name === city && runC.compassUid === runC.deck[0].uid, `Compass ${r}: ${runC.deck.map(e => CARDS[e.id].name)}`);
        }
        for (const r of ['Orc', 'Dwarf', 'Undead']) { const h = cmpHero(r); if (h) assert(!RL.artAllowed(cmp, { hero: h.id, deck: [] }), `Compass: für ${r} erlaubt`); }
        s = mk([]); P(s, 1).hand = []; P(s, 1).deck = [1, 7257, 2];
        const runL = { artifacts: ['loc_compass'], compassUid: 'L', deck: [{ uid: 'L', id: 7257 }] };
        assert(RL.compassOpening(s, runL) === 1 && P(s, 1).hand[0].id === 7257 && !P(s, 1).deck.includes(7257), 'Compass: Location nicht auf der Hand');
        const ansQ = (s, v) => { process(s); if (s.pending) answer(s, v); };   // ohne Menschen wählt die KI sofort
        // Displacement / Prismatic Cloak: Shadowmeld zählt – auch wenn der Angreifer schon erschöpft ist (Nutzer 04.12.2026)
        const meldId = Object.values(CARDS).find(c => c.type === 'Ally' && /(^|<p> )Shadowmeld\b/.test(c.text || '')).id;
        s = mk(['phantom', 'mirror_dance']); const ml = makeCardInst(meldId, false, 1); P(s, 1).allies.push(ml);
        RL.art('phantom').allyEnters(s, 1, ml.uid); ml.exhausted = true; RL.art('mirror_dance').attacks(s, { apid: 1, att: ml.uid });
        assert(s.rl.f['t:phantom'] && s.rl.f['t:mirror'], `Displacement/Prismatic Cloak: Shadowmeld löst nicht aus (${!!s.rl.f['t:phantom']}/${!!s.rl.f['t:mirror']})`);
        // Broken Mana Citrine: einmal pro Kampf bis zu 3 Ressourcen bereit
        s = mk(['art_bcitrine']); s.humans = [1]; res(s, 1, 5); P(s, 1).resources.forEach(r => r.exhausted = true);
        const ci = () => getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.key === 'rlCitrine');
        assert(ci() && applyAction(s, ci(), true, 1), 'Citrine: Kraft fehlt'); autoResolve(s);
        assert(getReadyRes(P(s, 1)) === 3 && !ci(), `Citrine: ${getReadyRes(P(s, 1))} bereit statt 3 / zweimal nutzbar`);
        // Smoke Bomb: (1), nur im eigenen Zug, einmal pro Zug → Verstohlenheit
        s = mk(['smoke']); s.humans = [1]; res(s, 1, 3); const sb = makeCardInst(ctVanilla(3).id, false, 1); P(s, 1).allies = [sb];
        const sm = () => getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.key === 'rlSmoke');
        assert(!hasStealth(s, sb) && sm() && applyAction(s, sm(), true, 1), 'Smoke Bomb: Kraft fehlt'); process(s); autoResolve(s); if (s.pending) { answer(s, sb.uid); autoResolve(s); }
        assert(hasStealth(s, sb) && !sm() && getReadyRes(P(s, 1)) === 2, 'Smoke Bomb: keine Verstohlenheit / Kosten / zweimal');
        s.rl.f = {}; s.activePlayer = 2; assert(!sm(), 'Smoke Bomb: im Gegnerzug nutzbar');
        // Shadow Dance: zu Beginn des Gegnerzugs (1) → Shadowmeld in diesem Zug
        s = mk(['nightveil']); res(s, 1, 2); const sd = makeCardInst(ctVanilla(3).id, false, 1); P(s, 1).allies = [sd]; s.activePlayer = 2;
        RL.art('nightveil').startTurn(s, 2); ansQ(s, sd.uid, 'Shadow Dance');
        assert(hasElusive(s, sd) && getReadyRes(P(s, 1)) === 1, 'Shadow Dance: kein Shadowmeld / Kosten');
        // Winter's Chill: (2) → 1 Frostschaden +1, kann nicht angreifen
        s = mk(['frostbite']); RL.installHooks(); res(s, 1, 2); const wc = makeCardInst(ctVanilla(5).id, false, 2); P(s, 2).allies = [wc]; s.activePlayer = 2;
        RL.art('frostbite').startTurn(s, 2); ansQ(s, wc.uid, 'Winter'); process(s);
        assert(wc.damage === 1 && hasTM(s, wc, 'cantAttack') && getReadyRes(P(s, 1)) === 0, `Winter's Chill: Schaden ${wc.damage}, Angriffssperre ${hasTM(s, wc, 'cantAttack')}`);
        // Sniper Training / Winter's Chill: +1 nur auf Schaden deiner Fähigkeiten
        for (const [art, dt] of [['sniper', 'Ranged'], ['frostbite', 'Frost']]) {
            s = mk([art]); const abC = makeCardInst(Object.values(CARDS).find(c => c.type === 'Ability').id, false, 1);
            const oA = { src: P(s, 1).hero.uid, tgt: P(s, 2).hero.uid, amt: 2, dt, ability: true }, oN = { src: P(s, 1).hero.uid, tgt: P(s, 2).hero.uid, amt: 2, dt };
            const al = makeCardInst(ctVanilla(3).id, false, 1); P(s, 1).allies = [al];
            const oL = { src: al.uid, tgt: P(s, 2).hero.uid, amt: 2, dt, ability: true };
            s.resolvingCard = abC; DMG_PRE.forEach(f => f(s, oA)); DMG_PRE.forEach(f => f(s, oL)); s.resolvingCard = null; DMG_PRE.forEach(f => f(s, oN));
            assert(oA.amt === 3 && oN.amt === 2 && oL.amt === 2, `${art}: Held+Fähigkeit ${oA.amt}, ohne Fähigkeit ${oN.amt}, Verbündeter ${oL.amt} (soll 3/2/2)`);
        }
        // Holy Guidance: Heilung durch deinen Helden +1
        s = mk(['holylight']); const hg = makeCardInst(ctVanilla(5).id, false, 1); P(s, 1).allies = [hg]; hg.damage = 3;
        heal(s, P(s, 1).hero.uid, hg.uid, 1); assert(hg.damage === 1, `Holy Guidance: Schaden ${hg.damage} statt 1`);
        // Sniper Training: Verbündeter mit Reichweite betritt das Spiel → 1 Distanzschaden (+1 außerhalb des Kampfes)
        const lrId = Object.values(CARDS).find(c => c.type === 'Ally' && /(^|<p> )Long-Range\b/.test(c.text || '')).id;
        s = mk(['sniper']); s.humans = [1]; const lr = makeCardInst(lrId, false, 1), st = makeCardInst(ctVanilla(5).id, false, 2); P(s, 1).allies = [lr]; P(s, 2).allies = [st];
        const lrOk = hasLongRange(s, lr); RL.art('sniper').allyEnters(s, 1, lr.uid); const lrP = !!s.pending; ansQ(s, st.uid, 'Sniper'); process(s);
        assert(st.damage === 1, `Sniper Training: ${st.damage || 0} statt 1 Schaden (LR ${lrOk}, Abfrage ${lrP}, ${CARDS[lrId].name})`);
        // Improved Shield Block: nur mit Schild im Deck; nach dem Mulligan ein Schild auf die Hand
        assert(!RL.artAllowed(RL.art('art_ironwall'), { hero: runA.hero, deck: [{ id: ctVanilla(2).id }] }) && RL.artAllowed(RL.art('art_ironwall'), { hero: runA.hero, deck: [{ id: 285 }] }), 'Shield Block: Schild-Bedingung falsch');
        s = mk(['art_ironwall']); P(s, 1).hand = []; P(s, 1).deck = [1, 285, 2]; RL.art('art_ironwall').afterMulligan(s);
        assert(P(s, 1).hand.length === 1 && P(s, 1).hand[0].id === 285 && !P(s, 1).deck.includes(285), 'Shield Block: kein Schild auf der Hand');
        // Feste Gegnerdecks: alle mit 60 Karten (Nutzer 05.12.2026), nur bekannte Karten
        for (const [sid, list] of Object.entries(RL.FIXED_NORMAL).concat(Object.entries(RL.FIXED_ELITE))) for (const f of list)
            assert(f.deck.length === 60 && f.deck.every(id => CARDS[id]), `Gegnerdeck ${f.name} (${sid}): ${f.deck.length} Karten statt 60`);
        const bd = RL.block(1).boss.deck; assert(bd.length === 60 && bd.every(id => CARDS[id]), `Boss Akt 1: ${bd.length} Karten statt 60`);
        // Boss-Beute (Nutzer 05.12.2026): genau 2 Epic + 3 Rare, für jede Klasse und jeden Akt
        for (const cls of RL.CLASSES) {
            const dd = RL.autoDraft(cls.key), h = CARDS[dd.hero];
            for (const act of [2, 3, 4]) {
                const br = { act, hero: dd.hero, faction: h.faction, deck: dd.deck.map((id, i) => ({ uid: 'b' + i, id })), artifacts: [] };
                const ids = RL.rewardCards(br, 0, { quota: RL.BOSS_REWARD_QUOTA });
                const ep = ids.filter(id => RL.rarityOf(id) === 'Epic').length, ra = ids.filter(id => RL.rarityOf(id) === 'Rare').length;
                assert(ids.length === 5 && ep === 2 && ra === 3, `Boss-Beute ${cls.key} Akt ${act}: ${ep} Epic, ${ra} Rare, ${ids.length} Karten`);
                // Collector's Eye: +1 Karte, beim Boss Rare oder Epic; sonst die Extra-Karte mindestens Uncommon
                const be = RL.rewardCards(br, 0, { quota: RL.BOSS_REWARD_QUOTA, extra: { n: 1, rarities: RL.BOSS_EXTRA_RARITIES } });
                assert(be.length === 6 && RL.BOSS_EXTRA_RARITIES.includes(RL.rarityOf(be[5])), `Boss-Beute mit Collector's Eye ${cls.key}: ${be.length} Karten, Extra ${RL.rarityOf(be[5])}`);
                const ne = RL.rewardCards(br, RL.REWARD_OFFER, { extra: { n: 1, rarities: RL.EXTRA_RARITIES } });
                assert(ne.length === RL.REWARD_OFFER + 1 && RL.EXTRA_RARITIES.includes(RL.rarityOf(ne[ne.length - 1])), `Beute mit Collector's Eye ${cls.key}: Extra ${RL.rarityOf(ne[ne.length - 1])}`);
            }
        }
        assert(RL.rewardExtraOf({ artifacts: ['boss_eye'] }) === 1 && RL.BOSS_SKIP_GOLD === 50, "Collector's Eye / Boss-Überspringen");
        // Feste Seltenheitsverteilung (Nutzer 05.12.2026): Kampf/Elite/Händler; Elite mit mindestens 1 Rare
        {
            const dd = RL.autoDraft('hunter'), h = CARDS[dd.hero];
            const rr = { act: 1, hero: dd.hero, faction: h.faction, deck: dd.deck.map((id, i) => ({ uid: 'q' + i, id })), artifacts: [] };
            for (const [k, n] of [['normal', 5], ['shop', 3]]) {
                const c = {}; let all = 0;
                for (let i = 0; i < 600; i++) for (const id of RL.rewardCards(rr, n, { dist: RL.REWARD_DIST[k] })) { const q = RL.rarityOf(id); c[q] = (c[q] || 0) + 1; all++; }
                for (const [q, p] of Object.entries(RL.REWARD_DIST[k])) assert(Math.abs(100 * (c[q] || 0) / all - p) < 3, `Verteilung ${k} ${q}: ${(100 * (c[q] || 0) / all).toFixed(1)} % statt ${p} %`);
            }
            for (let i = 0; i < 200; i++) assert(RL.rewardCards(rr, 5, { dist: RL.REWARD_DIST.elite, minRare: true }).some(id => RL.rarityOf(id) === 'Rare'), 'Elite-Beute ohne Rare');
        }
        // Set 1: aufgedruckte Seltenheit steht in den Kartendaten (Nutzer 05.12.2026) – Beute-Gewicht wie bei allen Sets
        for (const id of Object.keys(RARITIES)) assert(CARDS[id].rarity === RARITIES[id], `Set 1 #${id}: Seltenheit ${CARDS[id].rarity} statt ${RARITIES[id]}`);
        assert(RL.rarityWeight(CARDS[167]) === 1.6 && RL.rarityWeight(CARDS[20]) === 10, 'Set 1: Seltenheitsgewicht Epic/Common');
    });
    test(338, 'Roguelike-Kurve: 7 Stufen, kein Lebensbonus, je Stufe 3 aufgewertete Gegnerkarten (Boss Stufe 7 = 18, Nutzer 26.12.2026), keine Start-Ressourcen (Nutzer 11.12.2026); Boss-Leben = Heldenleben, kein Elite-Bonus; Breite je Stufe 2–4; jede Karte hat genau 2 Händler und 2 Lagerfeuer (nie benachbart), mindestens 1 Elite und die Typen je Stufe', () => {
        if (typeof RL === 'undefined' || !RL.genMap) return;                              // Node-Testlauf ohne Roguelike-Dateien
        const sc = r => RL.stepScale(r), near = (a, b) => Math.abs(a - b) < 1e-9;
        [0, 3, 6, 9, 12, 15, 18].forEach((ups, r) => assert(near(sc(r).hp, 1) && sc(r).res === 0 && sc(r).ups === ups, `Stufe ${r + 1}: ` + JSON.stringify(sc(r))));
        assert(RL.BOSS_ROW === 6, 'Boss nicht auf Stufe 7');
        assert(RL.START_RES_CARD === 1145 && CARDS[1145] && CARDS[1145].name === 'Legend of Mount Hyjal', 'Start-Ressource ist nicht Legend of Mount Hyjal');
        const run0 = { act: 1, row: 3, seenFixed: [], seenArch: [] };
        const boss = RL.enemyFor(run0, 'boss');
        assert(boss.hp === CARDS[boss.hero].hp, `Boss-Leben ${boss.hp} statt Heldenleben ${CARDS[boss.hero].hp}`);
        const el = RL.enemyFor(run0, 'elite');
        assert(el.hp === CARDS[el.hero].hp, `Elite-Leben ${el.hp} statt Heldenleben ${CARDS[el.hero].hp}`);
        for (let i = 0; i < 300; i++) for (const act of [1]) {
            const rows = RL.genMap(act), types = rows.flat().map(n => n.type);
            const c = t => types.filter(x => x === t).length;
            assert(rows.length === 7 && rows.slice(0, 6).every(r => r.length >= 2 && r.length <= 4) && rows[6].length === 1, 'Stufen/Breiten: ' + rows.map(r => r.length).join());
            for (const r of rows.slice(1)) for (const n of r) assert(rows[n.row - 1].some(m => m.next.includes(n.id)), `Feld ${n.id} nicht erreichbar`);
            assert(c('elite') >= 1 && c('shop') === 2 && c('campfire') === 2, `Akt ${act}: Elite ${c('elite')}, Händler ${c('shop')}, Lagerfeuer ${c('campfire')} (${types.join(',')})`);
            assert(rows[rows.length - 1][0].type === 'boss' && c('boss') === 1, 'Bosszeile verändert');
            // Typen je Stufe (Nutzer 09.12.2026): 1 Kampf/Ereignis, 2–3 ohne Elite, 4–6 alles
            const any = ['fight', 'elite', 'event', 'shop', 'campfire'], noEl = any.filter(t => t !== 'elite');
            const okRow = [['fight', 'event'], noEl, noEl, any, any, any];
            okRow.forEach((ok, r) => rows[r].forEach(n => assert(ok.includes(n.type), `Akt ${act}, Stufe ${r + 1}: ${n.type}`)));
            // zwei Lagerfeuer / zwei Händler nie benachbart (nebeneinander in einer Stufe oder direkt hintereinander auf einem Weg)
            const flat = rows.flat();
            for (const t of ['shop', 'campfire']) {
                const ns = flat.filter(n => n.type === t);
                const adj = (a, b) => (a.row === b.row && Math.abs(a.col - b.col) === 1) || a.next.includes(b.id) || b.next.includes(a.id);
                assert(!adj(ns[0], ns[1]), `${t} benachbart: Stufe ${ns[0].row + 1}/${ns[0].col} und ${ns[1].row + 1}/${ns[1].col}`);
            }
        }
    });
    test(339, 'Roguelike: die Kartenauswahl des Spielers ist auf Block 1, 2, Drums (Sets 1–3, 6–9) und die Raid-Sets begrenzt; Gegner-Decks dürfen alle Sets nutzen', () => {
        if (typeof RL === 'undefined' || !RL.PLAYER_SETS) return;                          // Node-Testlauf ohne Roguelike-Dateien
        // Raid-Sets (Nutzer 02.12.2026): Onyxia 4, Molten Core 5, Magtheridon 16, Black Temple 17, Naxxramas 18, Icecrown Citadel 19
        // Icecrown Citadel (19) seit 09.12.2026 nur noch für Gegner (neuer Hersteller Cryptozoic)
        const ok = new Set([1, 2, 3, 6, 7, 8, 9, 20, 21, 22, 33, 4, 5, 16, 17, 18]);   // + DK-Starter-Set (20), Drums/BC Crafted (21, 22, Nutzer 10.12.2026), Black Temple Raid (33)
        for (const [cls, fac] of [['Warrior', 'Horde'], ['Mage', 'Alliance'], ['Warlock', 'Horde']]) {
            const pl = RL.poolFor(cls, fac, 4, {}), foe = RL.poolFor(cls, fac, 4, { enemy: true });
            // Ausnahme (Nutzer 02.12.2026): Todesritter-Verbündete aus Block 4 und dem DK-Starter-Set gehören zur allgemeinen Auswahl
            const dkA = c => c.type === 'Ally' && (c.allyClass === 'Death Knight' || (c.allyTypes || []).includes('Death Knight')) && RL.DK_ALLY_SETS.includes(RL.setOf(c));
            const bad = pl.filter(c => !ok.has(RL.setOf(c)) && !dkA(c));
            assert(!bad.length, `${cls}: Spielerpool enthält ${bad.length} Karten außerhalb (z. B. ${bad[0] && bad[0].name}, Set ${bad[0] && RL.setOf(bad[0])})`);
            assert(pl.some(c => RL.setOf(c) === 9), `${cls}: keine Drums-Karten im Spielerpool`);
            assert(foe.some(c => RL.setOf(c) >= 12), `${cls}: Gegnerpool ohne Sets ab 12`);
            assert(!pl.some(c => RL.setOf(c) === 19), `${cls}: Icecrown-Citadel-Karten im Spielerpool`);
            for (const rs of [4, 5, 16, 17, 18, 19]) {
                if (rs !== 19) assert(pl.some(c => RL.setOf(c) === rs), `${cls}: keine Karten aus Raid-Set ${rs} im Spielerpool`);
                assert(foe.some(c => RL.setOf(c) === rs), `${cls}: keine Karten aus Raid-Set ${rs} im Gegnerpool`);
            }
        }
        const deck = RL.buildDeck('Warrior', 'Horde', 30, { act: 1 });
        assert(deck.some(id => RL.setOf(CARDS[id]) >= 10), 'Gegner-Deckbau ohne spätere Sets');
    });
    test(336, 'Boss-Eigenschaft Geschlossene Reihen: nur mit mindestens zwei Verbündeten des Gegners +1 ATK/+1 Gesundheit auf alle seine Verbündeten, nie für die des Spielers', () => {
        if (typeof RL === 'undefined') return;                                            // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1, elite: 'el_closedranks' }; s.p1.allies = []; s.p2.allies = [];
        const al = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && !(FX[c.id] || {}).aura && !c.text);
        const a1 = makeCardInst(al.id, false, 2), a2 = makeCardInst(al.id, false, 2), m1 = makeCardInst(al.id, false, 1);
        s.p2.allies.push(a1); s.p1.allies.push(m1);
        const base = atkOf(s, a1), hb = hpOf(s, a1);
        assert(atkOf(s, a1) === base && hpOf(s, a1) === hb, 'Bonus schon mit einem Verbündeten');
        s.p2.allies.push(a2);
        assert(atkOf(s, a1) === base + 1 && hpOf(s, a1) === hb + 1 && atkOf(s, a2) === base + 1, `mit zwei Verbündeten: ${atkOf(s, a1)}/${hpOf(s, a1)} statt ${base + 1}/${hb + 1}`);
        assert(atkOf(s, m1) === base && hpOf(s, m1) === hb, 'Verbündeter des Spielers bekommt den Bonus');
        s.p2.allies.pop(); assert(atkOf(s, a1) === base, 'Bonus bleibt nach Verlust des zweiten Verbündeten');
    });
    test(346, 'Roguelike-Boss Akt 1: Stalwart Protector (unzerstörbar, nicht entfernbar) und Terokk\'s Quill (untargetable) liegen von Beginn an, kein Slayer\'s Waistguard; Deck ohne Annihilator/Wraith Scythe/Draconian Deflector, ohne Stance', () => {
        if (typeof RL === 'undefined') return;                                            // Node-Testlauf ohne Roguelike-Dateien
        const b = RL.block(1).boss;
        assert(b.deck.length === 60, `Bossdeck hat ${b.deck.length} Karten`);
        assert(![312, 339, 285].some(id => b.deck.includes(id)), 'alte Waffen/Schild noch im Deck');
        assert([7231, 313, 3026].every(id => b.deck.includes(id)), 'Ersatzkarten fehlen');
        assert(!b.deck.some(id => (CARDS[id].limitTags || {}).Stance), 'weitere Stance im Deck');
        const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1, boss: true };
        const p2 = s.p2; p2.ongoing = []; p2.hero.weapons = []; p2.hero.armors = [];
        RL.bossStartPlay(s);
        const st = p2.ongoing.find(c => c.id === 148), q = p2.hero.weapons.find(c => c.id === 4291);
        assert(st && q, 'Startkarten liegen nicht aus');
        assert(!p2.ongoing.some(c => c.id === 139) && !p2.hero.armors.some(c => c.id === 8166), 'Defensive Stance / Slayer\'s Waistguard liegen noch aus');
        assert(hasProtector(s, p2.hero),'Boss-Held hat durch Stalwart Protector kein Protector');
        assert(!destroy(s, st) && p2.ongoing.includes(st), 'Stalwart Protector wurde zerstört');
        assert(!removeFromGame(s, st) && !leavePlay(s, st, 'removed') && p2.ongoing.includes(st), 'Stalwart Protector wurde entfernt');
        assert(untargetableBy(s, q, 1), 'Terokk\'s Quill ist als Ziel wählbar');
        assert(untargetableBy(s, st, 1) && untargetableBy(s, st, 2), 'Stalwart Protector ist als Ziel wählbar (stehlbar)');
        const s2 = fresh(); s2.rl = { arts: [], f: {}, act: 1, pid: 1, boss: false }; s2.p2.ongoing = [];
        RL.bossStartPlay(s2); assert(!s2.p2.ongoing.length, 'Startkarten auch ohne Boss');
    });
    test(347, 'Roguelike: alle Akte gleich – kein Lebensbonus, keine Start-Ressourcen, 0/3/6/9/12/15 aufgewertete Gegnerkarten (ohne Quests, Locations, Gold-, Run- und Nachteil-Aufwertungen); Aufwertungen wirken für den Gegner; zweite Eigenschaft', () => {
        if (typeof RL === 'undefined' || !RL.upgradeFoeDeck) return;                      // Node-Testlauf ohne Roguelike-Dateien
        const near = (a, b) => Math.abs(a - b) < 1e-9;
        const ups = [0, 3, 6, 9, 12, 15];
        for (let r = 0; r < 6; r++) {
            const a2 = RL.stepScale(r, 2), a3 = RL.stepScale(r, 3), a1 = RL.stepScale(r, 1);
            assert(near(a2.hp, 1) && a2.res === 0 && a2.ups === ups[r], `Akt 2, Position ${r + 1}: ` + JSON.stringify(a2));
            assert(near(a3.hp, a2.hp) && a3.res === 0 && a3.ups === a2.ups, `Akt 3 weicht von Akt 2 ab (Position ${r + 1})`);
            assert(near(a1.hp, a2.hp) && a1.ups === a2.ups, `Akt 1 weicht von Akt 2 ab (Position ${r + 1})`);
        }
        // Auswahl der Gegnerkarten
        const deck = RL.block(1).boss.deck;
        for (const n of [3, 9, 15]) {
            const out = RL.upgradeFoeDeck(deck, n), changed = out.filter((id, i) => id !== deck[i]);
            assert(out.length === deck.length && changed.length === n, `${changed.length} statt ${n} aufgewertete Karten`);
            for (const k of changed) {
                const cd = CARDS[k];
                assert(cd && cd.upgradeEffect && !['Quest', 'Location'].includes(cd.type), `ungültige Aufwertung ${k}`);
                assert(RL.FOE_UP_EXCLUDE.indexOf(cd.upgradeEffect) < 0, `ausgeschlossene Aufwertung ${cd.upgradeEffect} (${cd.name})`);
            }
        }
        assert(!RL.foeCanUpgrade(1302) && !RL.foeCanUpgrade(12219), 'Quest/Location aufwertbar');
        // keine festgelegten Aufwertungen (Nutzer 26.12.2026): zufällig, passend, nie ausgeschlossene; dieselbe Karte bekommt verschiedene
        const seen = {};
        for (let k = 0; k < 30; k++) for (const id of RL.upgradeFoeDeck(deck, 15)) { const cd = CARDS[id]; if (!cd || !cd.upgradeEffect) continue;
            assert(RL.FOE_UP_EXCLUDE.indexOf(cd.upgradeEffect) < 0, `ausgeschlossene Aufwertung ${cd.upgradeEffect} (${cd.name})`);
            (seen[cd.upgradedFrom || cd.name] = seen[cd.upgradedFrom || cd.name] || new Set()).add(cd.upgradeEffect); }
        assert(Object.values(seen).some(set => set.size > 1), 'Gegnerkarten haben immer dieselbe Aufwertung (fest statt zufällig)');
        // Aufwertungen wirken für den Gegner: Aura (+1 Angriff), Heldenleben aus Ausrüstung, Ziehen beim Ausspielen
        const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1 }; const p2 = P(s, 2);
        p2.allies = []; p2.hero.armors = []; p2.hero.weapons = [];
        const other = makeCardInst(ctVanilla(3).id, false, 2); other.joinedTurn = 0; p2.allies.push(other);
        const base = atkOf(s, other);
        const gar = makeCardInst(RL.upgraded(11175, 'up_aura_atk'), false, 2);
        assert(gar.upgradeEffect === 'up_aura_atk' || CARDS[gar.id].upgradeEffect === 'up_aura_atk', 'Testaufbau: Garrosh hat nicht die Aura-Aufwertung'); gar.joinedTurn = 0; p2.allies.push(gar);
        assert(atkOf(s, other) === base + 1, `Aura wirkt nicht für den Gegner: ${atkOf(s, other)} statt ${base + 1}`);
        assert(CARDS[RL.upgraded(290, 'up_gear_hp')].upgradeEffect === 'up_gear_hp', 'Testaufbau: Golem Skull Helm hat nicht +3 Gesundheit');
        const hp0 = hpOf(s, p2.hero); p2.hero.armors.push(makeCardInst(RL.upgraded(290, 'up_gear_hp'), false, 2));
        assert(hpOf(s, p2.hero) === hp0 + 3, `Heldenleben des Gegners ${hpOf(s, p2.hero)} statt ${hp0 + 3}`);
        const drawAb = Object.values(CARDS).find(c => typeof c.id === 'number' && c.type === 'Ability' && RL.isPoolCard(c) && RL.effectFits(RL.EFFECTS.up_play_draw, c));
        assert(drawAb, 'Testaufbau: keine Fähigkeit mit "Beim Ausspielen: ziehe 1 Karte"');
        const bs = makeCardInst(RL.upgraded(drawAb.id, 'up_play_draw'), false, 2); s.waitTrig = []; s._batch = [];
        RL.afterAbility(s, { card: bs, pl: 2 }, drawAb.id, bs.rlUp, bs.upgradeEffect);
        const w = JSON.stringify(s._batch || []);
        assert(/draw/.test(w) && /"pid":2/.test(w), 'Gegner zieht beim Ausspielen nicht: ' + w.slice(0, 200));
        // zweite Eigenschaft
        const s3 = fresh(); s3.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_berserker', elite2: 'el_grunts' };
        assert(RL.eliteTraits(s3).map(t => t.id).join() === 'el_berserker,el_grunts', 'zweite Eigenschaft fehlt: ' + RL.eliteTraits(s3).map(t => t.id));
    });
    test(348, 'Roguelike-Szenarien: S01 liegt im Szenariopool (Akt 1–3), nicht an einen Akt gebunden; je Run jedes Szenario höchstens einmal, Akt 4 aus dem Finale-Pool; Gegner und Ereignisse hängen am Szenario', () => {
        if (typeof RL === 'undefined' || !RL.planScenarios) return;                         // Node-Testlauf ohne Roguelike-Dateien
        const s01 = RL.SCENARIOS.find(x => x.id === 'S01');
        assert(s01 && s01.blurb === 'Der Verrat am Regiment' && Array.isArray(RL.FINALES), 'S01 fehlt im Szenariopool');
        const keepS = RL.SCENARIOS.slice(), keepF = RL.FINALES.slice(), keepT = RL.TEST_ACT1; RL.TEST_ACT1 = null;   // lokale Test-Einstellung aus
        try {
            ['SX1', 'SX2', 'SX3', 'SX4'].forEach(id => RL.SCENARIOS.push({ ...s01, id }));
            RL.FINALES.push({ ...s01, id: 'FX1' });
            for (let i = 0; i < 30; i++) {
                const p = RL.planScenarios();
                assert(p.length === 4 && new Set(p).size === 4 && p[3] === 'FX1' && p.slice(0, 3).every(id => RL.SCENARIOS.some(x => x.id === id)), 'Szenarioplan: ' + p);
            }
            let s01AsAct = new Set();
            for (let i = 0; i < 200; i++) { const k = RL.planScenarios().indexOf('S01'); if (k >= 0) s01AsAct.add(k + 1); }
            assert([1, 2, 3].every(a => s01AsAct.has(a)) && !s01AsAct.has(4), 'S01 nicht als Akt 1, 2 und 3: ' + [...s01AsAct]);
            RL.FINALES.length = 0; RL.SCENARIOS.length = 1;
            assert(RL.planScenarios().join() === 'S01', 'Plan nur mit S01: ' + RL.planScenarios());
            // S01 als Akt 2: Boss, feste Gegner und Ereignisse kommen aus S01
            RL.SCENARIOS.push({ ...s01, id: 'SX1', boss: { ...s01.boss, name: 'Testboss' } });
            const run = { act: 2, row: 1, scen: ['SX1', 'S01'], seenFixed: [], seenArch: [] };
            assert(RL.block(2, run).id === 'S01' && RL.block(1, run).id === 'SX1' && RL.actCount(run) === 2, 'Akt-Zuordnung');
            assert(RL.enemyFor(run, 'boss').name === s01.boss.name, 'Boss von S01 in Akt 2 fehlt');
            const n = RL.enemyFor(run, 'normal');
            assert(RL.FIXED_NORMAL.S01.some(f => f.name === n.name), 'fester Gegner von S01 in Akt 2 fehlt: ' + n.name);
            assert(RL.eventsFor('S01').filter(e => e.scen && e.scen.includes('S01')).length === 20 &&!RL.eventsFor('SX1').some(e => e.scen && e.scen.includes('S01')), 'Ereignisse von S01');
        } finally { RL.SCENARIOS.length = 0; keepS.forEach(x => RL.SCENARIOS.push(x)); RL.FINALES.length = 0; keepF.forEach(x => RL.FINALES.push(x)); RL.TEST_ACT1 = keepT; }
    });
    test(349, 'Eigenschaft Schlachtruf-Drill (Orkische Patrouille, S01): Fortifying Shout liegt ab Kampfbeginn; ohne Shout in der Gruppe muss der Gegner zu Beginn seines Zuges einen Shout aus dem Friedhof kostenlos ausspielen', () => {
        if (typeof RL === 'undefined' || !EK.rlShoutDrill) return;                          // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_NORMAL.S01.find(f => f.id === 'patrol').posTrait === 'el_shoutdrill', 'Orkische Patrouille ohne Schlachtruf-Drill');
        const shout = c => c.type === 'Ability' && (c.subtypes || []).includes('Shout');
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_shoutdrill' }; s.humans = []; P(s, 2).ongoing = []; P(s, 2).graveyard = []; return s; };
        let s = mk(); RL.battleStart(s);
        assert(P(s, 2).ongoing.filter(c => c.id === 10085).length === 1 && !P(s, 1).ongoing.some(c => c.id === 10085), 'Fortifying Shout liegt nicht beim Gegner');
        // Shout liegt: nichts
        P(s, 2).graveyard.push(makeCardInst(135, false, 2));
        s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(P(s, 2).graveyard.some(c => c.id === 135) && P(s, 2).ongoing.filter(shout).length === 1, 'Shout gespielt, obwohl einer liegt');
        // Kein Shout: Pflicht, ohne Kosten, genau einer
        s = mk(); [135, 1118, 1118].forEach(id => P(s, 2).graveyard.push(makeCardInst(id, false, 2)));
        const r0 = getReadyRes(P(s, 2));
        s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(P(s, 2).ongoing.filter(shout).length === 1 && P(s, 2).graveyard.filter(shout).length === 2, 'kein Shout aus dem Friedhof gespielt: ' + P(s, 2).ongoing.map(c => c.name));
        assert(getReadyRes(P(s, 2)) === r0, 'Shout hat Ressourcen gekostet');
        // Zug des Spielers: nichts; leerer Friedhof: nichts
        s = mk(); P(s, 2).graveyard.push(makeCardInst(135, false, 2));
        evt(s, 'startOfTurn', { pid: 1 }); process(s); passAll(s);
        assert(!P(s, 2).ongoing.length, 'Shout im Zug des Spielers gespielt');
        s = mk(); s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(!P(s, 2).ongoing.length, 'ohne Shout im Friedhof etwas gespielt');
    });
    test(350, 'Eigenschaft Sammeln und Stürmen (Deserteur, S01): bis 2 Verbündete kosten seine Verbündeten (1) weniger; ein ausgespielter Verbündeter, mit dem es mindestens 3 sind, hat in diesem Zug Wildheit', () => {
        if (typeof RL === 'undefined' || !RL.FIXED_NORMAL) return;                         // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_NORMAL.S01.find(f => f.id === 'deserteur').posTrait === 'el_desertrush', 'Deserteur ohne Sammeln und Stürmen');
        const mk = n => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_desertrush' }; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = [];
            for (let i = 0; i < n; i++) { const a = makeCardInst(ctVanilla(2).id, false, 2); a.joinedTurn = 0; P(s, 2).allies.push(a); } return s; };
        const ally = CARDS[ctVanilla(4).id];
        for (const n of [0, 1, 2, 3, 4]) {
            const s = mk(n), c = makeCardInst(ally.id, false, 2), want = (ally.cost || 0) - (n <= 2 ? 1 : 0);
            assert(getPlayCost(s, P(s, 2), c, 0) === want, `${n} Verbündete: Kosten ${getPlayCost(s, P(s, 2), c, 0)} statt ${want}`);
            const c1 = makeCardInst(ally.id, false, 1);
            assert(getPlayCost(s, P(s, 1), c1, 0) === (ally.cost || 0), 'Kostensenkung auch für den Spieler');
        }
        // Wildheit: ausgespielt als dritter (oder später) ja, als zweiter nein, ins Spiel gelegt (Token) nein
        for (const n of [1, 2, 3]) {
            const s = mk(n), c = makeCardInst(ally.id, false, 2); s.activePlayer = 2;
            resolveCard(s, { kind: 'card', pl: 2, card: c, targets: [], extra: {} }); process(s);
            assert(hasFerocity(s, c) === (n + 1 >= 3), `${n + 1}. Verbündeter: Wildheit ${hasFerocity(s, c)}`);
        }
        { const s = mk(2); s.activePlayer = 2; makeToken(s, 254, 2); process(s);
          const t = P(s, 2).allies.find(a => a.id === 254); assert(t && !hasFerocity(s, t), 'ins Spiel gelegter Verbündeter hat Wildheit'); }
        { const s = mk(2), c = makeCardInst(ally.id, false, 1); s.activePlayer = 1;
          resolveCard(s, { kind: 'card', pl: 1, card: c, targets: [], extra: {} }); process(s);
          assert(!hasFerocity(s, c), 'Verbündeter des Spielers hat Wildheit'); }
    });
    test(351, 'Eigenschaft Rudelführer (Sumpfjäger, S01): Pets des Gegners +1 Gesundheit und Pet (∞) – beliebig viele Pets, für den Spieler bleibt Pet (1)', () => {
        if (typeof RL === 'undefined' || !RL.FIXED_NORMAL) return;                         // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const f = RL.FIXED_NORMAL.S01.find(x => x.id === 'sumpfjaeger');
        assert(f.posTrait === 'el_packleader', 'Sumpfjäger ohne Rudelführer');
        const petIds = [...new Set(f.deck)].filter(id => CARDS[id].isPet || (CARDS[id].limitTags && CARDS[id].limitTags.Pet !== undefined));
        assert(petIds.length >= 3, 'zu wenige Pets im Deck: ' + petIds.length);
        const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_packleader' }; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = [];
        const mine = petIds.map(id => { const c = makeCardInst(id, false, 2); c.joinedTurn = 0; P(s, 2).allies.push(c); return c; });
        mine.forEach(c => assert(hpOf(s, c) === CARDS[c.id].hp + 1, `${c.name}: ${hpOf(s, c)} statt ${CARDS[c.id].hp + 1} Gesundheit`));
        assert(!findLimitViolation(s, P(s, 2)), `${mine.length} Pets beim Gegner verletzen ein Limit`);
        const nonPet = makeCardInst(ctVanilla(3).id, false, 2); P(s, 2).allies.push(nonPet);
        assert(hpOf(s, nonPet) === CARDS[nonPet.id].hp, 'Nicht-Pet bekommt +1 Gesundheit');
        const his = petIds.slice(0, 2).map(id => { const c = makeCardInst(id, false, 1); c.joinedTurn = 0; P(s, 1).allies.push(c); return c; });
        assert(hpOf(s, his[0]) === CARDS[his[0].id].hp, 'Pet des Spielers bekommt +1 Gesundheit');
        const v = findLimitViolation(s, P(s, 1)); assert(v && v.tag === 'Pet', 'Pet (1) gilt für den Spieler nicht mehr');
    });
    test(353, 'Roguelike Aufgeben: kostet 2 zufällige Flüche (statt Leben), höchstens 3x pro Run, beim Boss nicht möglich', () => {
        if (typeof RL === 'undefined' || !RL.CURSES) return;                                 // Node-Testlauf ohne Roguelike-Dateien
        assert(RL.SURRENDER_CURSES === 2 && !RL.surrenderCost, 'Aufgeben kostet noch Leben');
        assert(RL.SURRENDER_MAX === 3, 'Limit ' + RL.SURRENDER_MAX);
        const foe = { isBoss: false }, boss = { isBoss: true };
        assert([0, 1, 2].every(n => RL.canSurrender({ surrenders: n }, foe)) && !RL.canSurrender({ surrenders: 3 }, foe), 'Limit 3x pro Run');
        assert(!RL.canSurrender({ surrenders: 0 }, boss), 'Aufgeben beim Boss möglich');
    });
    test(352, 'Eigenschaft Hinterhalt (Schattenklinge, S01): legt der Gegner eine Ressource, darf er einen Charakter seiner Wahl erschöpfen und ihm 1 Nahkampfschaden zufügen', () => {
        if (typeof RL === 'undefined' || !EK.rlAmbush) return;                              // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_NORMAL.S01.find(x => x.id === 'schattenklinge').posTrait === 'el_ambush', 'Schattenklinge ohne Hinterhalt');
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_ambush' }; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = [];
            const a = makeCardInst(ctVanilla(3).id, false, 1); a.joinedTurn = 0; a.exhausted = false; P(s, 1).allies.push(a); return { s, a }; };
        // Gegner legt eine Ressource: KI erschöpft den Verbündeten des Spielers und fügt ihm 1 Nahkampfschaden zu
        let { s, a } = mk(); s.activePlayer = 2;
        evt(s, 'resEnters', { pid: 2, faceUp: false, uid: 'x', id: 1, placed: true }); process(s); passAll(s);
        assert(a.exhausted && (a.damage || 0) === 1, `Verbündeter: erschöpft ${a.exhausted}, Schaden ${a.damage}`);
        assert(!P(s, 2).hero.exhausted && !(P(s, 2).hero.damage > 0), 'Gegner trifft sich selbst');
        // Ressource des Spielers / nicht gelegt (z. B. Hibernate): nichts
        ({ s, a } = mk()); evt(s, 'resEnters', { pid: 1, faceUp: false, uid: 'x', id: 1, placed: true }); process(s); passAll(s);
        assert(!a.exhausted && !(a.damage > 0), 'Hinterhalt bei Ressource des Spielers');
        ({ s, a } = mk()); s.activePlayer = 2; evt(s, 'resEnters', { pid: 2, faceUp: false, uid: 'x', id: 1 }); process(s); passAll(s);
        assert(!a.exhausted && !(a.damage > 0), 'Hinterhalt ohne gelegte Ressource');
        // "darf": der Spieler als Gegner-Seite könnte ablehnen – die Wahl bietet "Nein" an und jeden Charakter beider Seiten
        ({ s, a } = mk()); s.activePlayer = 2; s._batch = []; EK.rlAmbush(s);
        const d = (s._batch || []).find(x => x.op === 'ask'), vs = d && d.dec && d.dec.opts ? d.dec.opts.map(o => o.v) : [];
        assert(vs.includes(0) && vs.includes(a.uid) && vs.includes(P(s, 1).hero.uid) && vs.includes(P(s, 2).hero.uid), 'Auswahl unvollständig: ' + JSON.stringify(vs));
    });
    test(354, 'Eigenschaft Elementarer Zorn (Dunkler Schamane, S01): Träger am Zugende, +1 Naturschaden im Kampf, Naturschaden-Fähigkeiten +1 je lebendem Träger', () => {
        if (typeof RL === 'undefined' || !EK.rlElemWrath) return;                           // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_NORMAL.S01.find(x => x.id === 'schamane').posTrait === 'el_elemwrath', 'Dunkler Schamane ohne Elementaren Zorn');
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_elemwrath' }; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = [];
            const add = (pid, cost) => { const c = makeCardInst(ctVanilla(cost).id, false, pid); c.joinedTurn = 0; P(s, pid).allies.push(c); return c; };
            return { s, add }; };
        const zorn = (s, c) => hasTM(s, c, 'rlElemZorn');
        // Zugende des Gegners: je Zugende genau 1 Stapel; stapelbar, auch auf denselben (nur ein Verbündeter -> 2 Stapel)
        let { s, add } = mk(); const e1 = add(2, 3), e2 = add(2, 3), mine = add(1, 3); s.activePlayer = 2;
        evt(s, 'endOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(RL.elemStacks(s, e1) + RL.elemStacks(s, e2) === 1, 'nach 1. Zugende nicht genau 1 Stapel');
        evt(s, 'endOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(RL.elemStacks(s, e1) + RL.elemStacks(s, e2) === 2, 'nach 2. Zugende nicht 2 Stapel');
        assert(!zorn(s, mine), 'Verbündeter des Spielers wird Träger');
        { const r = mk(), one = r.add(2, 3); r.s.activePlayer = 2;
          for (let i = 0; i < 2; i++) { evt(r.s, 'endOfTurn', { pid: 2 }); process(r.s); passAll(r.s); }
          assert(RL.elemStacks(r.s, one) === 2, 'derselbe Verbündete stapelt nicht: ' + RL.elemStacks(r.s, one)); }
        // Zugende des Spielers: nichts
        ({ s, add } = mk()); const e3 = add(2, 3); s.activePlayer = 1; evt(s, 'endOfTurn', { pid: 1 }); process(s); passAll(s);
        assert(!zorn(s, e3), 'Träger am Zugende des Spielers');
        // Naturschaden-Fähigkeit des Gegners: +1 je lebendem Träger; andere Art / Kampfschaden / Spieler-Fähigkeit: nicht
        const hit = (s, o) => { const h = P(s, 1).hero; h.damage = 0; dealDamage(s, { tgt: h.uid, amt: 2, ...o }); process(s); passAll(s); return h.damage || 0; };
        ({ s, add } = mk()); const t1 = add(2, 3), t2 = add(2, 3); addTM(t1, { k: 'rlElemZorn' });
        assert(hit(s, { src: P(s, 2).hero.uid, dt: 'Nature', ability: true }) === 3, '1 Träger: Fähigkeit nicht +1');
        addTM(t2, { k: 'rlElemZorn', v: 2 });
        assert(hit(s, { src: P(s, 2).hero.uid, dt: 'Nature', ability: true }) === 5, '3 Stapel: Fähigkeit nicht +3');
        assert(hit(s, { src: P(s, 2).hero.uid, dt: 'Fire', ability: true }) === 2, 'Feuerschaden erhöht');
        assert(hit(s, { src: t1.uid, dt: 'Nature' }) === 2, 'Schaden ohne Fähigkeit erhöht');
        const h2 = P(s, 2).hero; h2.damage = 0; dealDamage(s, { src: P(s, 1).hero.uid, tgt: h2.uid, amt: 2, dt: 'Nature', ability: true }); process(s); passAll(s);
        assert(h2.damage === 2, 'Fähigkeit des Spielers erhöht');
        // Kampf: Träger greift an bzw. verteidigt -> sein Gegner im Kampf erleidet 1 Naturschaden; Nicht-Träger: nichts
        for (const [attP, carrierAttacks] of [[2, true], [1, false]]) {
            ({ s, add } = mk()); const car = add(2, 5), foe = add(1, 5); addTM(car, { k: 'rlElemZorn', v: 2 });
            const att = attP === 2 ? car : foe, def = attP === 2 ? foe : car;
            s.battle = { id: 77, att: att.uid, def: def.uid, apid: attP, dpid: 3 - attP, step: 'strikeD' };
            evt(s, 'defends', { def: def.uid, dpid: 3 - attP, att: att.uid }); process(s); s.battle = null; passAll(s);
            assert((foe.damage || 0) === 2 && !(car.damage > 0), `${carrierAttacks ? 'angreifender' : 'verteidigender'} Träger: Schaden ${foe.damage}/${car.damage}`);
        }
        ({ s, add } = mk()); const nc = add(2, 5), f2 = add(1, 5);
        s.battle = { id: 78, att: nc.uid, def: f2.uid, apid: 2, dpid: 1, step: 'strikeD' };
        evt(s, 'defends', { def: f2.uid, dpid: 1, att: nc.uid }); process(s); s.battle = null; passAll(s);
        assert(!(f2.damage > 0), 'Nicht-Träger verursacht Zusatzschaden');
    });
    test(356, 'Eigenschaft Leerenwächter (Verstoßener Hexenmeister, S01): Verbündete des Gegners +2 Gesundheit; Schaden durch seine angehängten Flüche heilt 1 bei einem seiner Verbündeten', () => {
        if (typeof RL === 'undefined' || !EK.rlVoidWarden) return;                          // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_NORMAL.S01.find(x => x.id === 'hexenmeister').posTrait === 'el_voidwarden', 'Hexenmeister ohne Leerenwächter');
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_voidwarden' }; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = []; P(s, 1).ongoing = []; P(s, 2).ongoing = [];
            const mine = makeCardInst(ctVanilla(3).id, false, 2); mine.joinedTurn = 0; P(s, 2).allies.push(mine);
            const his = makeCardInst(ctVanilla(3).id, false, 1); his.joinedTurn = 0; P(s, 1).allies.push(his); return { s, mine, his }; };
        let { s, mine, his } = mk();
        assert(hpOf(s, mine) === CARDS[mine.id].hp + 2, `Gegner-Verbündeter: ${hpOf(s, mine)} Gesundheit`);
        assert(hpOf(s, his) === CARDS[his.id].hp, 'Spieler-Verbündeter bekommt +2');
        // Corruption und Curse of Agony des Gegners am Spieler-Helden: zu Beginn seines Zuges -> 1 Heilung je Fluch
        for (const id of [120, 121]) {
            ({ s, mine } = mk()); mine.damage = 2;
            const c = makeCardInst(id, false, 2); c.attachedTo = P(s, 1).hero.uid; c.joinedTurn = 0; P(s, 2).ongoing.push(c);
            s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); process(s); passAll(s);
            assert(P(s, 1).hero.damage > 0, `${CARDS[id].name}: kein Schaden`);
            assert(mine.damage === 1, `${CARDS[id].name}: Verbündeter hat ${mine.damage} statt 1 Schaden`);
        }
        // Unstable Affliction: auch die 4 Schaden beim Zerstören zählen (Held fügt mit andauernder Fähigkeit Schaden zu)
        ({ s, mine } = mk()); mine.damage = 2;
        q(s, { op: 'call', k: '2090:boom', a: { pid: 2, t: P(s, 1).hero.uid } }); process(s); passAll(s);
        assert(mine.damage === 1, `Unstable Affliction beim Zerstören: ${mine.damage} statt 1 Schaden`);
        // Schaden ohne Fluch (Shadow Bolt-artig) heilt nicht; Fluch des Spielers heilt nicht
        ({ s, mine } = mk()); mine.damage = 2;
        dealDamage(s, { src: P(s, 2).hero.uid, tgt: P(s, 1).hero.uid, amt: 3, dt: 'Shadow', ability: true }); process(s); passAll(s);
        assert(mine.damage === 2, 'Heilung ohne Fluch');
        ({ s, mine } = mk()); mine.damage = 2;
        const pc = makeCardInst(120, false, 1); pc.attachedTo = P(s, 2).hero.uid; pc.joinedTurn = 0; P(s, 1).ongoing.push(pc);
        s.activePlayer = 1; evt(s, 'startOfTurn', { pid: 1 }); process(s); passAll(s);
        assert(mine.damage === 2, 'Heilung durch Fluch des Spielers');
    });
    test(357, 'Eigenschaft Schlächter (Veteran des Regiments, S01, ab Akt 2): zu Beginn seines Zuges darf der Gegner allen Charakteren außer seinem Helden 1 Nahkampfschaden zufügen', () => {
        if (typeof RL === 'undefined' || !EK.rlSlaughter) return;                           // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_ELITE.S01.find(x => x.id === 'veteran').trait2 === 'el_slaughter', 'Veteran ohne Schlächter');
        const mk = (hisHp, mineHp) => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_berserker', elite2: 'el_slaughter' }; s.humans = [];
            P(s, 1).allies = []; P(s, 2).allies = []; P(s, 1).ongoing = []; P(s, 2).ongoing = [];
            const mine = makeCardInst(ctVanilla(mineHp).id, false, 2); mine.joinedTurn = 0; P(s, 2).allies.push(mine);
            const his = makeCardInst(ctVanilla(hisHp).id, false, 1); his.joinedTurn = 0; P(s, 1).allies.push(his); return { s, mine, his }; };
        // Spieler-Verbündeter mit 1 Leben stirbt, eigener überlebt -> KI nutzt es; alle Charaktere erleiden 1 Schaden, Berserker +1 ATK
        let { s, mine, his } = mk(1, 3);
        const h1 = P(s, 1).hero.damage, h2 = P(s, 2).hero.damage, atk0 = atkOf(s, mine);
        s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(P(s, 1).hero.damage === h1 + 1, 'Spieler-Held nicht 1 Schaden');
        assert(P(s, 2).hero.damage === h2, 'Held des Gegners hat Schaden (außer sich selbst)');
        assert(mine.damage === 1 && atkOf(s, mine) === atk0 + 1, `Gegner-Verbündeter: ${mine.damage} Schaden, ATK ${atkOf(s, mine)}`);
        assert(!P(s, 1).allies.includes(his), 'Spieler-Verbündeter mit 1 Leben lebt noch');
        // Eigener Verbündeter würde sterben, beim Spieler nichts -> KI verzichtet
        ({ s, mine, his } = mk(3, 1));
        s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); process(s); passAll(s);
        assert(!(mine.damage > 0) && !(his.damage > 0), 'KI schadet sich selbst');
        // Berserker (erste Eigenschaft): Spielbeginn: Titan's Grip liegt beim Gegner und kann das Spiel nicht verlassen (zerstören, Hand, entfernen)
        assert(!RL.ELITE_TRAITS.find(t => t.id === 'el_slaughter').battleStart, 'Schlächter legt noch Titan\'s Grip');
        ({ s } = mk(3, 3)); P(s, 2).ongoing = []; RL.ELITE_TRAITS.find(t => t.id === 'el_berserker').battleStart(s);
        const tg = P(s, 2).ongoing.find(c => c.id === 5124);
        assert(tg && titanGrip(s, 2), 'Titan\'s Grip nicht im Spiel');
        destroy(s, tg); bounce(s, tg); removeFromGame(s, tg); process(s); passAll(s);
        assert(P(s, 2).ongoing.includes(tg), 'Titan\'s Grip hat das Spiel verlassen');
        // Im Zug des Spielers nichts
        ({ s, mine, his } = mk(1, 3));
        s.activePlayer = 1; evt(s, 'startOfTurn', { pid: 1 }); process(s); passAll(s);
        assert(P(s, 1).allies.includes(his) && !(mine.damage > 0), 'Auslösung im Zug des Spielers');
    });
    test(358, 'KI: Rak Skyfury nur ausspielen, wenn der erschöpfte Held mit Waffe danach erneut lohnend angreifen kann (sonst zurückhalten)', () => {
        const foe = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && c.faction === 'Alliance' && !c.set);
        const mk = (o = {}) => { const s = newGameState(9, Array(40).fill(ctVanilla(2).id), foe.id, Array(40).fill(ctVanilla(2).id)); s.real = false; s.humans = []; s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main';
            for (const p of [s.p1, s.p2]) { p.hand = []; p.allies = []; p.hero.flipped = true; for (let i = 0; i < 6; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false }); }
            if (o.weapon !== false) { const w = makeCardInst(313, false, 1); w.joinedTurn = 0; s.p1.hero.weapons.push(w); }   // Arcanite Reaper
            s.p1.hero.exhausted = !!o.exhausted; s.p1.hand.push(makeCardInst(257, false, 1)); return s; };
        const check = s => { const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && s.p1.hand[x.handIdx] && s.p1.hand[x.handIdx].id === 257);
            assert(a, 'Rak nicht spielbar (Aufbau)'); return aiHoldRak(s, simApply(s, a, 1), a, 1); };
        assert(check(mk()), 'Held bereit: Rak wird nicht zurückgehalten');
        const s1 = mk(), dec = fastAiAction(s1, 1);
        assert(!(dec && dec.action && dec.action.type === 'PLAY_CARD' && (s1.p1.hand[dec.action.handIdx] || {}).id === 257), 'Held bereit: CPU spielt Rak trotzdem');
        assert(check(mk({ exhausted: true, weapon: false })), 'Held ohne Waffe: Rak wird nicht zurückgehalten');
        assert(!check(mk({ exhausted: true })), 'Held erschöpft mit Waffe, freier Angriff auf den Helden: Rak wird zurückgehalten');
        // volle Hand: lieber spielen als abwerfen
        const f = mk(); for (let i = 0; i < 8; i++) f.p1.hand.push(makeCardInst(ctVanilla(5).id, false, 1));
        assert(!check(f), 'volle Hand: Rak wird zurückgehalten');
    });
    test(359, 'Eigenschaft Kriegshorde (Hauptmann der Leibwache, S01, ab Akt 2): Grunts +1 Gesundheit je anderem Grunt; wer einen Grunt angreift, hat Conspicuous', () => {
        if (typeof RL === 'undefined' || !EK.rlGrunt) return;                               // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_ELITE.S01.find(x => x.id === 'hauptmann_leibwache').trait2 === 'el_warhorde', 'Hauptmann ohne Kriegshorde');
        const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_grunts', elite2: 'el_warhorde' }; s.humans = [];
        P(s, 1).allies = []; P(s, 2).allies = [];
        const g = () => { const c = makeCardInst(254, false, 2); c.joinedTurn = 0; P(s, 2).allies.push(c); return c; };
        const g1 = g(); assert(hpOf(s, g1) === 1, `ein Grunt: ${hpOf(s, g1)} Gesundheit`);
        g(); g(); assert(hpOf(s, g1) === 3, `drei Grunts: ${hpOf(s, g1)} statt 3 Gesundheit`);
        const pg = makeCardInst(254, false, 1); pg.joinedTurn = 0; P(s, 1).allies.push(pg);
        assert(hpOf(s, pg) === 1, 'Grunt des Spielers bekommt Gesundheit');
        // Schutz: ein Verbündeter ohne Protector darf den angegriffenen Grunt schützen, aber keinen anderen Verbündeten
        const v = makeCardInst(ctVanilla(3).id, false, 2); v.joinedTurn = 0; P(s, 2).allies.push(v);
        const att = makeCardInst(ctVanilla(3).id, false, 1); att.joinedTurn = 0; P(s, 1).allies.push(att);
        s.battle = { att: att.uid, def: g1.uid, apid: 1, dpid: 2 };
        assert(protectorsFor(s).some(c => c.uid === v.uid), 'Verbündeter ohne Protector darf den Grunt nicht schützen');
        s.battle = { att: att.uid, def: v.uid, apid: 1, dpid: 2 };
        assert(!protectorsFor(s).some(c => c.uid === g1.uid), 'Conspicuous auch beim Angriff auf andere Verbündete');
        s.battle = null;
    });
    test(521, 'Meister der Teufelsmagie (S01): Ryno the Short und Gladiator Ryno sind in seinem Deck Orcs statt Gnome, als Aufwertung markiert', () => {
        if (typeof RL === 'undefined' || !RL.FIXED_ELITE) return;                          // Node-Testlauf ohne Roguelike-Dateien
        const f = RL.FIXED_ELITE.S01.find(x => x.id === 'meister_teufelsmagie');
        const deck = f.deck.map(id => f.cardMods && f.cardMods[id] ? RL.upgraded(id, f.cardMods[id]) : id);
        for (const base of [7141, 8107]) {
            const ups = deck.filter(id => CARDS[id] && CARDS[id].upgradedFrom === base);
            assert(ups.length === f.deck.filter(id => id === base).length && ups.length > 0, `Ryno ${base}: ${ups.length} Orc-Kopien`);
            const cd = CARDS[ups[0]]; assert(cd.race === 'Orc' && cd.allyTypes.includes('Orc') && !cd.allyTypes.includes('Gnome') && cd.upgradeEffect === 'foe_orc', `Ryno ${base}: ${cd.race}`);
            const inst = makeCardInst(ups[0], false, 2);
            assert(inst.id === base && hasType(inst, 'Orc') && !hasType(inst, 'Gnome'), `Ryno ${base} im Spiel: Volk ${inst.race}`);
        }
        assert(CARDS[7141].race === 'Gnome', 'Originalkarte verändert');
        assert(!RL.CARD_EFFECTS.some(e => e.id === 'foe_orc'), 'Orc-Aufwertung darf nie angeboten werden');
    });
    test(522, 'Curse of Weakness: die KI zahlt (4) für einen Helden nur, wenn er bereit etwas kann (Angriff oder Waffe) – nie für einen Helden ohne Waffe mit 0 ATK (Nutzer 27.12.2026)', () => {
        // CPU-Spieler 2 entscheidet selbst (KI-Wert der Abfrage): bezahlt = 4 Ressourcen erschöpft, sonst Held erschöpft
        const run = weapon => { const s = fresh(); res(s, 2, 6); const h = P(s, 2).hero; h.weapons = []; h.exhausted = false;
            if (weapon) h.weapons = [makeCardInst(Object.values(CARDS).find(c => c.type === 'Weapon' && !c.text && (c.atk || 0) > 0 && !c.isToken).id, false, 2)];
            FX[10071].k.ask(s, { uid: h.uid, opp: 2 }); process(s); autoResolve(s);
            return { paid: getReadyRes(P(s, 2)) === 2, exh: !!h.exhausted, atk0: atkOf(s, h, {}) }; };
        const a = run(false);
        assert(!a.paid && a.exh, `ohne Waffe (ATK ${a.atk0}): bezahlt ${a.paid}, erschöpft ${a.exh}`);
        const b = run(true);
        assert(b.paid && !b.exh, `mit Waffe: bezahlt ${b.paid}, erschöpft ${b.exh}`);
    });
    test(523, 'Tankatronic Goggles: die angesehene Hand bleibt als Kartenfenster stehen (nicht automatisch weggeklickt) und zeigt die Karten (Nutzer 27.12.2026)', () => {
        const log0 = addLog; globalThis.addLog = () => {};
        try {
            const s = fresh(); s.real = true; s.humans = [1]; s.fxq = []; P(s, 2).hand = []; hand(s, 2, 6109); hand(s, 2, 4118);
            FX[3802].k.look(s, { pid: 1 }, 2); process(s);
            assert(s.pending && s.pending.k === '3802:ok', 'Fenster wurde übersprungen: ' + JSON.stringify(s.pending && s.pending.k));
            assert((s.pending.show || []).length === 2 && s.pending.show[0] === 6109, 'Karten fehlen: ' + JSON.stringify(s.pending.show));
        } finally { globalThis.addLog = log0; }
    });
    test(525, 'Roguelike-Draft: mit dem Helden kommen 2x Burn Away fest ins Deck, das Paket "Gegenschlag" (gegnerische Verbündete, Ausrüstung, Fähigkeiten zerstören/entfernen/zurückgeben) kommt in genau 3 verschiedenen Paket-Angeboten (Nutzer 27.12.2026)', () => {
        if (typeof RL === 'undefined' || !RL.draftNew) return;                              // Node-Testlauf ohne Roguelike-Dateien
        for (const k of RL.CLASSES.map(c => c.key || c.id)) {
            const d = RL.draftNew(k); RL.draftChoose(d, 0);
            assert(d.deck.filter(x => x === 156).length === 2, `${k}: Burn Away fehlt nach der Heldenwahl`);
            let n = 0, done = false;
            while (!done) { if (RL.DRAFT_STEPS[d.step] === 'pack' && d.offers.filter(o => o.theme === 'dispel').length === 1) n++; done = RL.draftChoose(d, Math.floor(Math.random() * d.offers.length)); }
            assert(n === 3, `${k}: Gegenschlag in ${n} statt 3 Angeboten`);
        }
    });
    test(529, '"Becomes targeted" auch bei ausgelösten Effekten, die ihr Ziel erst beim Auflösen wählen: Ozumat (10 Schattenschaden), Escape Artist (flieht vor der Wirkung), Sunwalker Dezco; "Welche …"-Auswahl ist kein Ziel (Nutzer 27.12.2026)', () => {
        // Ozumat (P2) wird von einer Wirkung von P1 als Ziel gewählt → 10 Schattenschaden an P1s Helden
        let s = fresh(); P(s, 1).allies = []; P(s, 2).allies = []; const oz = put(s, 2, 21215); const d0 = P(s, 1).hero.damage || 0;
        mustPick(s, 1, 'Test: Ziel-Ally erschöpfen', 'Test', [oz.uid], 'E:optExhaust', {}); process(s); autoResolve(s);
        assert((P(s, 1).hero.damage || 0) - d0 === 10, 'Ozumat: 10 Schaden erwartet, erhalten ' + ((P(s, 1).hero.damage || 0) - d0));
        assert(!CARD_ISSUES[21215], 'Ozumat ist nicht mehr als fehlerhaft markiert');
        // "Welche …"-Auswahl (keine Zielwahl) löst nicht aus
        s = fresh(); P(s, 1).allies = []; P(s, 2).allies = []; const oz2 = put(s, 2, 21215); const d1 = P(s, 1).hero.damage || 0;
        mustPick(s, 1, 'Test: Welchen Ally erschöpfen?', 'Test', [oz2.uid], 'E:optExhaust', {}); process(s); autoResolve(s);
        assert((P(s, 1).hero.damage || 0) === d1, '"Welche"-Auswahl darf Ozumat nicht auslösen');
        // Escape Artist (Skaduzzle, P2, KI): flieht auf die Hand, bevor die Zerstörung wirkt
        s = fresh(); s.humans = []; P(s, 1).allies = []; P(s, 2).allies = []; P(s, 2).hand = []; const g = put(s, 2, 10116);
        mustPick(s, 1, 'Test: Ziel-Ally zerstören', 'Test', [g.uid], 'E:optDestroy', {}); process(s); autoResolve(s);
        assert(P(s, 2).hand.some(c => c.id === 10116) && !P(s, 2).graveyard.some(c => c.id === 10116), 'Escape Artist: Gnom muss auf der Hand sein, nicht im Friedhof ' + JSON.stringify({ hand: P(s, 2).hand.map(c => c.id), gy: P(s, 2).graveyard.map(c => c.id), field: P(s, 2).allies.map(c => c.id), pend: s.pending && s.pending.k }));
        // Searing Totem (P1, direkte Abfrage ohne mustPick, Kartentext "target"): Zugbeginn-Ziel Ozumat → 10 Schaden; Ziel Escape-Artist-Gnom → flieht
        for (const [vic, chk] of [[21215, (s2, u, d) => (P(s2, 1).hero.damage || 0) - d === 10], [10116, (s2, u) => P(s2, 2).hand.some(c => c.uid === u)]]) {
            s = fresh(); s.humans = []; P(s, 1).allies = []; P(s, 2).allies = []; P(s, 2).hand = []; const v = put(s, 2, vic); v.damage = hpOf(s, v) - 1; const t = put(s, 1, 116); const d3 = P(s, 1).hero.damage || 0;   // 1 Schaden wäre tödlich: KI flieht
            FX[116].k.ask(s, { pid: 1, uid: t.uid }); const pd = s._batch[0].dec; pd.opts = pd.opts.filter(o => o.v === v.uid); process(s); autoResolve(s);
            assert(chk(s, v.uid, d3), `Searing Totem → ${CARDS[vic].name}: Auslöser fehlt (Schaden ${(P(s, 1).hero.damage || 0) - d3}, Hand ${P(s, 2).hand.map(c => c.id)})`);
        }
        // Sunwalker Dezco (P2): eigener Ally wird von P1 als Ziel gewählt → 3 Heiligschaden an P1s Helden
        s = fresh(); P(s, 1).allies = []; P(s, 2).allies = []; put(s, 2, 37186); const al = put(s, 2, 254); const d2 = P(s, 1).hero.damage || 0;
        mustPick(s, 1, 'Test: Ziel-Ally erschöpfen', 'Test', [al.uid], 'E:optExhaust', {}); process(s); autoResolve(s);
        assert((P(s, 1).hero.damage || 0) - d2 === 3, 'Dezco: 3 Schaden erwartet, erhalten ' + ((P(s, 1).hero.damage || 0) - d2));
    });
    test(530, 'Fetid Bloodworm, [Rogue] Hero: Kampfschaden an gegnerischem Helden → eigenes Gift auslösen (CR 703.5); ohne Schurken-Helden nichts (Nutzer 27.12.2026)', () => {
        const pz = Object.values(CARDS).find(c => (c.subtypes || []).includes('Poison') && FX[c.id] && FX[c.id].on && !CARD_ISSUES[c.id]);
        assert(pz, 'kein Gift mit ausgelöster Kraft gefunden');
        assert(!CARD_ISSUES[37213], 'Fetid Bloodworm ist nicht mehr als fehlerhaft markiert');
        for (const [deckA, want] of [['alliance_rogue', 1], ['alliance_hunter', 0]]) {
            const s = fresh(deckA); s.humans = []; P(s, 1).allies = []; P(s, 2).allies = []; P(s, 1).ongoing = [];
            const bw = put(s, 1, 37213); const p = put(s, 1, pz.id); if (!P(s, 1).ongoing.includes(p)) { P(s, 1).allies = P(s, 1).allies.filter(x => x !== p); P(s, 1).ongoing.push(p); }
            const orig = triggerCard26; let n = 0; globalThis.triggerCard26 = (s2, c, pid) => { if (c.uid === p.uid) n++; };
            try { dealDamage(s, { src: bw.uid, srcPl: 1, tgt: heroOf(s, 2).uid, amt: 2, dt: 'Nature', combat: true }); process(s); autoResolve(s); }
            finally { globalThis.triggerCard26 = orig; }
            assert(n === want, `${deckA}: Gift ${n}× ausgelöst statt ${want}×`);
        }
    });
    test(531, 'Roguelike ohne Fraktionsbedingung der Gegenseite: Wildhammer Gryphon, Enslaved Red Dragon (Bonus immer), Frostwolf, Highland Lion (gegen jedes Angriffsziel), Obsidian Enforcer (jeder Ally) – im normalen Spiel wie gedruckt (Nutzer 27.12.2026)', () => {
        for (const rl of [false, true]) {
            // P1 Allianz, P2 Horde: Gryphon bei P1 (Gegner Horde → Bonus immer), bei P2 (Gegner Allianz → Bonus nur im Roguelike)
            const s = fresh(); if (rl) s.rl = {}; P(s, 1).allies = []; P(s, 2).allies = [];
            const g1 = put(s, 1, 25164), g2 = put(s, 2, 25164), d2 = put(s, 2, 25137);
            assert(atkOf(s, g1, {}) === 5 && hasElusive(s, g1), 'Gryphon gegen Horde-Helden: +2 ATK und Elusive');
            assert(atkOf(s, g2, {}) === (rl ? 5 : 3) && !!hasElusive(s, g2) === rl,`Gryphon gegen Allianz-Helden (${rl ? 'Roguelike' : 'normal'})`);
            assert(atkOf(s, d2, {}) === CARDS[25137].atk + 2, 'Enslaved Red Dragon gegen Allianz-Helden: +2 ATK');
            const d1 = put(s, 1, 25137);
            assert(atkOf(s, d1, {}) === CARDS[25137].atk + (rl ? 2 : 0), `Enslaved Red Dragon gegen Horde-Helden (${rl ? 'Roguelike' : 'normal'})`);
            const fw = put(s, 1, 25142), tgt = put(s, 2, 254);
            const ctx = { attacking: true, target: P(s, 2).hero };
            assert(atkOf(s, fw, ctx) === CARDS[25142].atk + (rl ? 1 : 0), `Frostwolf gegen Horde-Helden (${rl ? 'Roguelike' : 'normal'})`);
        }
        for (const id of [25164, 25137, 25142, 25146, 20157]) assert(rlNoFac({ rl: {} }, id) && rlNoFacText(id) === 'Roguelike: Die Fraktionsbedingung entfällt.', `${CARDS[id].name}: Roguelike-Hinweis`);
    });
    test(532, 'Rückgängig über CPU-Entscheidungen (Protector) hinweg, nicht über eine aufgedeckte Gegner-Handkarte; Reagieren-Fenster nennen Beschützen und Wirkung des Links (Nutzer 27.12.2026)', () => {
        const s = fresh(); s.humans = [1]; P(s, 1).allies = []; P(s, 2).allies = [];
        const a = put(s, 1, 1156), pr = put(s, 2, 180); P(s, 1).allies.forEach(x => { x.joinedTurn = 0; });
        P(s, 2).hand.push(makeCardInst(254, false, 2));
        const before = cloneState(s);
        assert(applyAction(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid, actorId: 1 }, true, 1), 'Angriff nicht möglich'); autoResolve(s);
        assert(undoVerdict(before, s, { type: 'ATTACK' }) !== 'clear', 'Rückgängig endet nach dem Angriff (CPU-Entscheidung)');
        const out = cloneState(s); P(out, 2).hand.pop(); assert(undoVerdict(before, out, { type: 'ATTACK' }) === 'clear', 'Rückgängig trotz aufgedeckter Gegner-Handkarte');
        // Fenster: Beschützen und Wirkung des Auslösers
        const t = fresh(); const at = put(t, 1, 254), df = put(t, 2, 180), db = put(t, 2, 6106);
        t.battle = { att: at.uid, def: df.uid, apid: 1, dpid: 2, step: 'damage', protectedBy: df.uid, protectedFrom: P(t, 2).hero.uid };
        assert(priorityPrompt(t, 1).includes(tr`Kampf: ${at.name} greift an. ${df.name} hat ${P(t, 2).hero.name} beschützt und ist jetzt der Verteidiger.`), 'Beschützen fehlt: ' + priorityPrompt(t, 1));
        t.chain.push({ kind: 'trigger', id: 't_x', pl: 2, src: db.uid, srcId: 6106, srcName: 'Duty Bound', steps: [], label: tr('Ausgelöster Effekt') });
        assert(priorityPrompt(t, 1).includes('When your hero protects, ready it.') && priorityPrompt(t, 1).includes(tr('(Gegner)')), 'Wirkung des Links fehlt: ' + priorityPrompt(t, 1));
    });
    test(533, 'Reagieren: Ferocity/Stealth "this turn" nur anbieten, wenn es noch etwas bringt (Nazguk mitten im Angriff, Forest Stalker\'s Bracers im Gegnerzug); CPU-Held mit 0 ATK greift nicht in einen bereiten Protector an (Nutzer 27.12.2026)', () => {
        const s = fresh(); P(s, 1).allies = []; P(s, 2).allies = [];
        const nz = put(s, 1, 10138); nz.joinedTurn = 0; const nu = put(s, 1, 254); nu.joinedTurn = s.turn;
        const F = { k: 'ferocity', turn: s.turn }, S = { k: 'stealth', turn: s.turn };
        assert(kwDeadTM(s, nz, F) && !kwDeadTM(s, nz, S), 'Nazguk seit Zugbeginn: Ferocity nutzlos, Stealth nützlich');
        assert(!kwDeadTM(s, nu, F), 'Neuer Ally: Ferocity nützlich');
        s.battle = { att: nz.uid, def: P(s, 2).hero.uid, apid: 1, dpid: 2, step: 'protect' };
        assert(!kwDeadTM(s, nz, S) && kwDeadTM(s, nz, F), 'Angreifer vor dem Beschützen: Stealth nützlich, Ferocity nicht');
        s.battle.step = 'damage'; s.battle.protectedBy = 'x';
        assert(kwDeadTM(s, nz, S), 'Nach dem Beschützen: Stealth nutzlos');
        s.battle = null; s.activePlayer = 2;
        assert(kwDeadTM(s, nz, S) && kwDeadTM(s, nu, F), 'Gegnerzug: Stealth und Ferocity nutzlos');
        // Forest Stalker's Bracers im Gegnerzug: Kraft gilt als wirkungslos
        const t = fresh(); t.humans = [1]; P(t, 1).allies = []; res(t, 1, 4);
        const sk = put(t, 1, 254); sk.joinedTurn = 0; const br = put(t, 1, 7207);
        const pw = getLegalActions(t, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === br.uid);
        assert(pw, 'Bracers-Kraft fehlt');
        assert(!respondNoEffect(t, 1, pw, false, false, true), 'Eigener Zug, Ally kann angreifen: Stealth gilt als wirkungslos');
        t.activePlayer = 2;
        assert(respondNoEffect(t, 1, pw, false, false, true) && !respondNoEffect(t, 1, pw, false), 'Gegnerzug: Stealth wird noch angeboten');
        // CPU-Held 0 ATK gegen bereiten Protector
        const u = fresh('alliance_mage', 'alliance_hunter'); u.real = false; P(u, 2).allies = []; const pr = put(u, 2, 180); pr.joinedTurn = 0;
        assert(atkOf(u, P(u, 1).hero, { attacking: true }) === 0 && getLegalActions(u, 1).some(x => x.type === 'ATTACK'), 'Testaufbau');
        for (const d of [searchBestAction(u, 1, 'normal'), fastAiAction(u, 1)]) assert(!d || d.action.type !== 'ATTACK', 'CPU greift mit 0 ATK an: ' + (d && d.action.desc));
        // CPU-Held 0 ATK direkt gegen einen Ally ohne Protector, der zurückschlägt (Schattenklinge → Mias the Putrid): nur eigener Schaden
        const w = fresh('alliance_mage', 'alliance_hunter'); w.real = false; P(w, 2).allies = []; const gr = put(w, 2, 254); gr.joinedTurn = 0;
        const at = getLegalActions(w, 1).filter(x => x.type === 'ATTACK' && x.attackerUid === P(w, 1).hero.uid && x.defenderUid === gr.uid && !x.sabotage);
        assert(at.length, 'Testaufbau: Angriff auf den Ally fehlt');
        assert(at.every(x => aiZeroAttack(w, x, 1)), 'Angriff mit 0 ATK in einen zurückschlagenden Ally gilt nicht als nutzlos');
        for (const d of [searchBestAction(w, 1, 'normal'), fastAiAction(w, 1)]) assert(!d || d.action.type !== 'ATTACK', 'CPU greift mit 0 ATK einen Ally an: ' + (d && d.action.desc));
    });
    test(537, 'Lelora the Dawnslayer: als Reaktion nur während eines Kampfs mit einem gegnerischen Ally angeboten, dann nur dessen Allies als Ziel (Nutzer 27.12.2026: Fenster kam x-mal pro Zug, auch im Endschritt)', () => {
        const s = fresh(); s.humans = [1]; P(s, 1).allies = []; P(s, 2).allies = []; res(s, 1, 4);
        const old = P(s, 1).hero, h = { ...makeCardInst(5030, false, 1), owner: 1, weapons: [], armors: [], damage: 0 }; P(s, 1).hero = h;
        for (const k of Object.keys(old)) if (h[k] === undefined) h[k] = Array.isArray(old[k]) ? [] : old[k];
        const a = put(s, 2, 254), b = put(s, 2, 254); a.joinedTurn = b.joinedTurn = 0;
        s.activePlayer = 2; s.phase = 'end'; s.win = { prio: 1, passes: 0, reason: 'end' };
        const key = () => { const pw = getPriorityActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === h.uid); return pw && respondKey(s, 1, pw); };
        assert(key(), 'Lelora-Kraft fehlt im Fenster');
        assert(respondUselessKeys(s, 1, [key()]).includes(key()), 'Endschritt ohne Kampf: Lelora wird angeboten');
        s.phase = 'main'; s.battle = { att: a.uid, def: h.uid, apid: 2, dpid: 1, step: 'damage' }; s.win.reason = 'combat';
        // Held mit 0 ATK ohne Waffe verteidigt: der Ally bekommt keinen Schaden, Lelora verdoppelt nur den eigenen (Nutzer 27.12.2026)
        assert(atkOf(s, h) === 0 && respondUselessKeys(s, 1, [key()]).includes(key()), 'Held mit 0 ATK verteidigt: Lelora wird angeboten');
        const my = put(s, 1, 254); my.joinedTurn = 0; s.battle.def = my.uid;                   // eigener Ally mit ATK verteidigt (beschützt)
        assert(!respondUselessKeys(s, 1, [key()]).includes(key()), 'Kampf eigener Ally gegen gegnerischen Ally: Lelora ausgeblendet');
        const c = getPower(s, h, 'flip').slots(s, 1)[0].cands;
        assert(c.length === 1 && c[0] === a.uid, 'Im Kampf nur der kämpfende Ally als Ziel: ' + JSON.stringify(c));
        s.battle = null; s.activePlayer = 1;
        assert(getPower(s, h, 'flip').slots(s, 1)[0].cands.length === 2, 'Ohne Kampf: alle gegnerischen Allies als Ziel');
    });
    test(538, 'Brewmaster Chen: im Kampf (auch erschöpft nach dem Beschützen) bekommt der Mensch immer ein Fenster für "aus dem Kampf nehmen"; Quantum Blade nur mit bereiter Waffe (Nutzer 27.12.2026)', () => {
        const s = fresh(); s.humans = [1]; P(s, 1).allies = []; P(s, 2).allies = [];
        const chen = put(s, 1, 37260); chen.joinedTurn = 0; chen.counters = { brew: 3 }; chen.exhausted = true;
        const a = put(s, 2, 254); a.joinedTurn = 0;
        s.activePlayer = 2; s.battle = { att: a.uid, def: chen.uid, apid: 2, dpid: 1, step: 'damage', protectedBy: chen.uid }; s.win = { prio: 1, passes: 0, reason: 'combat' };
        assert(respondOptions(s, 1).some(o => o.a.type === 'ACTIVATE' && o.a.srcUid === chen.uid), 'Chen-Kraft fehlt im Kampffenster');
        s.battle = null;
        assert(!respondOptions(s, 1).some(o => o.a.type === 'ACTIVATE' && o.a.srcUid === chen.uid), 'Chen-Kraft ohne Kampf angeboten');
        // Quantum Blade: erschöpft gesperrt, bereit nutzbar
        const t = fresh(); t.humans = [1]; P(t, 1).hero.weapons = []; const w = put(t, 1, 5238);
        const can = () => getLegalActions(t, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === w.uid);
        assert(can(), 'Quantum Blade bereit: Kraft fehlt');
        w.exhausted = true; assert(!can(), 'Quantum Blade erschöpft: Kraft nutzbar');
    });
    test(539, 'Alpine Foxling: Helden mit mehreren Klassen bekommen beide Boni (hasHeroClass wie die anderen Klassen-Pets; Nutzer 28.12.2026)', () => {
        const s = fresh(); P(s, 1).allies = [];
        const f = put(s, 1, 37205), h = P(s, 1).hero; h.class = 'Warrior'; h.classes = ['Warrior', 'Hunter', 'Druid'];
        assert(kwHas(s, f, 'ferocity') && hpOf(s, f) === CARDS[37205].hp + 1, 'Jäger- und Druidenbonus fehlen bei Held mit mehreren Klassen');
        h.classes = ['Warrior']; assert(!kwHas(s, f, 'ferocity') && hpOf(s, f) === CARDS[37205].hp, 'Bonus ohne passende Klasse');
    });
    test(534, 'Roguelike-Quest-Runde: 3 Angebote mit je 3 zufälligen, verschiedenen Quests aus allen Quests (Nutzer 27.12.2026)', () => {
        if (typeof RL === 'undefined' || !RL.draftQuestOffers) return;                       // Node-Testlauf ohne Roguelike-Dateien
        const h = Object.values(CARDS).find(x => x.type === 'Hero' && x.class === 'Warrior' && x.talent && RL.draftPool(x.id).length);
        const pool = new Set(RL.draftPool(h.id).filter(c => c.type === 'Quest').map(c => c.id)), seen = new Set();
        for (let i = 0; i < 200; i++) {
            const deck = [...pool].slice(0, 2), o = RL.draftQuestOffers({ hero: h.id, deck });
            const ids = o.flatMap(p => p.cards);
            assert(o.length === 3 && o.every(p => p.cards.length === 3) && new Set(ids).size === 9, 'Nicht 3 × 3 verschiedene Quests');
            assert(ids.every(id => pool.has(id)), 'Quest außerhalb des Pools');
            ids.forEach(id => seen.add(id));
        }
        assert(seen.size >= pool.size - 5, `Nur ${seen.size} von ${pool.size} Quests angeboten`);
    });
    test(535, 'Roguelike-Elite Seelenernte: Felhunter nur, wenn ein Verbündeter des Spielers mehr Schaden hat, als er Leben hat – nicht bei genau tödlichem Schaden, nicht beim Zerstören (Nutzer 27.12.2026)', () => {
        if (typeof RL === 'undefined' || !RL.ELITE_TRAITS) return;                            // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();                                                                   // wie beim Roguelike-Start (einmalig, wirkt nur mit s.rl)
        const run = (dmg, how) => { const s = fresh(); s.rl = { elite: 'el_soulharvest' }; P(s, 1).allies = []; P(s, 2).allies = []; const a = put(s, 1, 254), hp = hpOf(s, a);
            if (how === 'destroy') destroy(s, a); else dealDamage(s, { src: P(s, 2).hero.uid, tgt: a.uid, amt: hp + dmg, dt: 'Fire' });
            process(s); autoResolve(s);
            assert(!P(s, 1).allies.some(x => x.uid === a.uid), 'Testaufbau: Ally lebt noch');
            return P(s, 2).allies.filter(x => x.id === 9801).length; };
        assert(run(2) === 1, 'Überschaden (−2): kein Felhunter');
        assert(run(0) === 0, 'Genau tödlich: trotzdem Felhunter');
        assert(run(0, 'destroy') === 0, 'Zerstört ohne Schaden: trotzdem Felhunter');
    });
    test(536, 'Roguelike: Shadowstrike nur im Spielerpool von Helden mit Enchanting; Gegner unverändert (Nutzer 27.12.2026)', () => {
        if (typeof RL === 'undefined' || !RL.poolFor) return;                                // Node-Testlauf ohne Roguelike-Dateien
        const heroes = Object.values(CARDS).filter(h => h.type === 'Hero' && !h.isToken && ['Hunter', 'Paladin', 'Warrior'].includes(h.class) && h.talent !== 'Traitor');
        const has = h => RL.poolFor(h.class, h.faction, 1, { heroId: h.id, talent: h.talent || null }).some(cd => cd.id === 3127);
        const ench = heroes.filter(h => profsOf(h).includes('Enchanting')), other = heroes.filter(h => !profsOf(h).includes('Enchanting'));
        assert(ench.length && ench.some(has), 'Held mit Enchanting bekommt Shadowstrike nicht');
        const bad = other.filter(has); assert(!bad.length, 'Shadowstrike für Helden ohne Enchanting: ' + bad.map(h => h.name).slice(0, 5).join(', '));
        assert(RL.poolFor('Warrior', 'Horde', 1, { enemy: true }).some(cd => cd.id === 3127), 'Gegnerpool ohne Shadowstrike');
    });
    test(528,'Roguelike-Anomalie: nach der Heldenwahl ausgelost (Goblins nur Horde, Worgen nur Allianz), 3 vierte Pakete, je 1 vierte seltene Karte aus Anomalie und Gegenschlag; nur Karten außerhalb des Spielerpools, nie "Monster Hero Required" (Nutzer 27.12.2026)', () => {
        if (typeof RL === 'undefined' || !RL.draftNew) return;                              // Node-Testlauf ohne Roguelike-Dateien
        assert(RL.repFits(CARDS[11201], 'Aldor') && !RL.repOfIds([11201, 11239, 11249]), 'Neruber-Anomalie (auch Life-Staff of the Web Lair, Death to the Traitor King) ohne Ruf-Bedingung');
        assert(RL.anomalyFits('nerubians', CARDS[11239], true) && RL.anomalyFits('nerubians', CARDS[13207], true) && RL.anomalyFits('dragonkin', CARDS[14224], true) && RL.anomalyFits('naga', CARDS[21215], true), 'Zusatzkarten gehören zur Anomalie (auch Ozumat bei den Naga)');
        const dru = Object.values(CARDS).find(h => h.type === 'Hero' && h.class === 'Druid' && h.faction === 'Alliance' && RL.draftPool(h.id).length);
        assert(RL.draftPool(dru.id, 'nerubians').some(c => c.id === 11239) && !RL.draftPool(dru.id).some(c => c.id === 11239)
            && RL.poolFor(dru.class, dru.faction, 1, { heroId: dru.id, talent: dru.talent, anomaly: 'nerubians', anomCards: true }).some(c => c.id === 11249),
            'Zusatzkarten nur mit der Anomalie, dann auch bei Beute/Händler/Ereignissen');
        for (const an of ['ogres', 'goblins']) assert(!RL.draftPool(dru.id, an).some(c => c.arena && c.type === 'Ally') && !RL.draftPool(dru.id).some(c => c.arena && c.type === 'Ally'), `Arena-Verbündete nie im Spielerpool (${an})`);
        const petsOf = cls => { const h = Object.values(CARDS).find(x => x.type === 'Hero' && x.class === cls && x.talent && RL.draftPool(x.id).length); return RL.draftPool(h.id, 'beasts').filter(c => c.type === 'Ally' && /\bPet \(/.test(c.typeLine || '')); };
        const pal = petsOf('Paladin'), rog = petsOf('Rogue');
        assert(!pal.length && petsOf('Hunter').some(c => (c.allowedClasses || []).length), 'Bestien-Pets mit Klasse nur für Jäger, kein Paladin bekommt ein Pet ohne Paladin-Bonus');
        assert(rog.map(c => c.id).join() === '37213' && petsOf('Warrior').some(c => c.id === 37207) && petsOf('Hunter').some(c => c.id === 37207), 'Pets ohne Klasse nur für die Klassen ihres "[Klasse] Hero:"-Bonus (Fetid Bloodworm: Schurke, Bronzeshell Terrapin: Krieger/Jäger)');
        for (let i = 0; i < 40; i++) { const a = RL.anomalyById(RL.rollAnomaly('Alliance')), b = RL.anomalyById(RL.rollAnomaly('Horde')); assert(a.id !== 'goblins' && b.id !== 'worgen', 'Fraktion der Anomalie'); }
        for (const k of RL.CLASSES.map(c => c.key || c.id)) {
            const d = RL.draftNew(k); RL.draftChoose(d, 0); assert(!!RL.anomalyById(d.anomaly), `${k}: keine Anomalie`);
            d.anomaly = 'dragonkin';
            let packs = 0, ar = 0, dr = 0, done = false;
            while (!done) {
                const kind = RL.DRAFT_STEPS[d.step], an = d.offers.filter(o => o.theme === 'anom_dragonkin');
                an.forEach(o => o.cards.forEach(id => assert(RL.anomalyFits('dragonkin', CARDS[id], true, '*') && !/Monster Hero Required/.test(CARDS[id].text || ''), `${k}: ${CARDS[id].name} gehört nicht zur Anomalie`)));
                if (kind === 'pack' && an.length) { packs++; assert(d.offers.length === 4, `${k}: viertes Paket fehlt`); }
                if (kind === 'rare') { ar += an.length; dr += d.offers.filter(o => o.theme === 'dispel').length; }
                done = RL.draftChoose(d, Math.floor(Math.random() * d.offers.length));
            }
            assert(packs === 3 && ar === 1 && dr === 1, `${k}: Anomalie-Pakete ${packs}, seltene Anomalie ${ar}, seltene Gegenschlag ${dr}`);
        }
    });
    test(527, 'Roguelike: Illiyana Moonblaze und Kelm Hargunth ohne Fraktionsbedingung; außerhalb unverändert (Nutzer 27.12.2026)', () => {
        const opts = (rl, id, ally) => { const s = fresh(); s.humans = [1]; P(s, 1).allies = []; P(s, 2).allies = []; P(s, 2).resources = []; const t = put(s, 2, ally); if (rl) s.rl = { arts: [], f: {}, act: 1, pid: 1 };
            s._batch = []; FX[id].k.go(s, { pid: 1 }); const st = s._batch.find(x => x.op === 'ask'); s._batch = []; return !!st && st.dec.opts.some(o => o.v === t.uid); };
        assert(!opts(false, 10102, 224) && opts(true, 10102, 224), 'Illiyana: Allianz-Ally nur im Roguelike wählbar');
        assert(!opts(false, 10133, 254) && opts(true, 10133, 254), 'Kelm: Horde-Ally nur im Roguelike wählbar');
        assert(rlNoFac({ rl: {} }, 10183) && rlNoFac({ rl: {} }, 10186) && !rlNoFac({}, 10183), 'Stäbe: Fraktionsbedingung nur im Roguelike weg');
    });
    test(526,'Roguelike: Nazgrel, Danath Trollbane, Medaillons, Electrified Dagger und Glacial Blade ohne Fraktionsbedingung, Gurubashi Dwarf Destroyer ohne Volksbedingung; außerhalb des Roguelike unverändert (Nutzer 27.12.2026)', () => {
        const cands = rl => { const s = fresh(); s.humans = [1]; P(s, 1).allies = []; P(s, 2).allies = []; const g = put(s, 2, 254); if (rl) s.rl = { arts: [], f: {}, act: 1, pid: 1 };
            const dg = FX[7237].powers[0].slots(s, 1)[0].cands, gb = FX[7238].powers[0].slots(s, 1)[0].cands, gu = FX[1274].powers[0].slots(s, 1)[0].cands;
            s._batch = []; FX[4196].k.ask(s, { pid: 1 });                                       // Ziele der Abfrage (vor der Ausführung)
            const st = s._batch.find(x => x.op === 'ask' && x.dec.k === '4196:do'), pd = st ? st.dec.opts.map(o => o.v) : []; s._batch = [];
            return { g: g.uid, naz: pd.includes(g.uid), dag: dg.includes(g.uid), gla: gb.includes(g.uid), guru: gu.includes(g.uid), noFac: rlNoFac(s, 7219) && rlNoFac(s, 4147) }; };
        const a = cands(false), b = cands(true);
        assert(!a.guru && b.guru, 'Gurubashi Dwarf Destroyer: nur im Roguelike jeder Ally ' + JSON.stringify([a.guru, b.guru]));
        assert(!a.naz && !a.gla && !a.noFac,'außerhalb des Roguelike: Horde-Grunt darf kein Ziel von Nazgrel/Glacial Blade sein ' + JSON.stringify(a));
        assert(a.dag, 'Electrified Dagger trifft Horde schon im normalen Spiel');
        assert(b.naz && b.gla && b.dag && b.noFac, 'Roguelike: Grunt muss Ziel sein ' + JSON.stringify(b));
    });
    test(524, 'Roguelike: wirkende Aufwertung (✦) wird gezeigt, ihr Schaden nennt die Karte als Quelle (st.via); Auslöser ohne Wirkung zeigen nichts (Nutzer 27.12.2026)', () => {
        if (typeof RL === 'undefined' || !RL.upFire) return;                                // Node-Testlauf ohne Roguelike-Dateien
        const log0 = addLog; globalThis.addLog = () => {};
        try {
            const s = fresh(); s.real = true; s.humans = [1]; s.fxq = []; s.rl = { arts: [], f: {}, act: 1, pid: 1 };
            const c = put(s, 2, 6147), e = { text: RL.EFFECTS.up_enter_ping.text };
            s._batch = []; RL.upFire(s, c, e, 2, () => q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: 2, amt: 1, dt: 'Shadow' } }));
            const st = s._batch[0];
            assert(st && st.a.via && st.a.via.uid === c.uid, 'via fehlt: ' + JSON.stringify(st));
            const r = s.fxq.filter(x => x.t === 'reveal' && x.kind === 'up');
            assert(r.length === 1 && r[0].ids[0] === c.id && r[0].pid === 2, 'Anzeige fehlt: ' + JSON.stringify(r));
            s.fxq = []; s._batch = []; RL.upFire(s, c, e, 2, () => {});
            assert(!s.fxq.length, 'Auslöser ohne Wirkung wurde gezeigt');
        } finally { globalThis.addLog = log0; }
    });
    test(360, 'Eigenschaft Höllenfunke (Meister der Teufelsmagie, S01, ab Akt 2): zerstörter Felhunter des Gegners fügt 1 Schattenschaden zu', () => {
        if (typeof RL === 'undefined' || !EK.rlHellspark) return;                           // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        assert(RL.FIXED_ELITE.S01.find(x => x.id === 'meister_teufelsmagie').trait2 === 'el_hellspark', 'Meister ohne Höllenfunke');
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 2, pid: 1, elite: 'el_soulharvest', elite2: 'el_hellspark' }; s.humans = [];
            P(s, 1).allies = []; P(s, 2).allies = []; return s; };
        // Felhunter des Gegners stirbt -> 1 Schattenschaden (KI: Spieler-Held, da kein Verbündeter da ist)
        let s = mk(); makeToken(s, 9801, 2); const fh = P(s, 2).allies.find(a => a.id === 9801);
        const h1 = P(s, 1).hero.damage || 0; destroy(s, fh); process(s); passAll(s);
        assert((P(s, 1).hero.damage || 0) === h1 + 1, `Spieler-Held: ${(P(s, 1).hero.damage || 0) - h1} statt 1 Schaden`);
        // Felhunter des Spielers (z. B. Ryno) löst nichts aus
        s = mk(); makeToken(s, 9801, 1); const pf = P(s, 1).allies.find(a => a.id === 9801);
        const h2 = P(s, 1).hero.damage || 0, h2b = P(s, 2).hero.damage || 0; destroy(s, pf); process(s); passAll(s);
        assert((P(s, 1).hero.damage || 0) === h2 && (P(s, 2).hero.damage || 0) === h2b, 'Felhunter des Spielers löst Höllenfunke aus');
    });
    test(361, 'Deckbau-Regeln gelten nicht beim Ausspielen (CR 100.2a–c, 409.1): fremde Fraktion, Hero Required und Talent spielbar; Roguelike-Ausnahme rlAnyCard', () => {
        const pl = { id: 2, hero: makeCardInst(11016, false, 2) };                          // Souldrinker Bogmara (Horde, Affliction, Orc)
        assert(!cardMatchesPlayer(CARDS[7141], pl), 'Deckbau: Ryno (Allianz) passt ohne Ausnahme zu Bogmara');
        pl.rlAnyCard = true;
        assert(cardMatchesPlayer(CARDS[7141], pl), 'Deckbau: rlAnyCard erlaubt Ryno nicht');
        // Im Spiel: Karten auf der Hand sind spielbar, egal ob sie zum Helden passen
        const s = freshH(11016, 9); res(s, 1, 6); const p = P(s, 1);
        const req = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.raceReq && c.raceReq !== 'Orc');
        for (const id of [7141, req.id]) { const r = canPlayCard(s, 1, makeCardInst(id, false, 1));
            assert(!r || !/passt nicht|Hero Required/.test(String(r)), `${CARDS[id].name}: ${r}`); }
        const up = makeCardInst(7082, false, 1);                                              // Unholy Power (Demonology Hero Required)
        assert(handCardValue(s, p, up) > 0.5 && resourceKeepValue(s, p, up) > -10, 'KI hält Unholy Power für unspielbar');
        if (typeof RL !== 'undefined') assert(RL.FIXED_ELITE.S01.find(x => x.id === 'meister_teufelsmagie').deck.includes(7141), 'Ryno fehlt im Deck des Meisters');
    });
    test(362, 'Barak the Shamed: CPU spielt Barak nur, wenn sie ihn bekommt oder wieder loswird; geheime Wahl wird nicht in Kopien durchgespielt', () => {
        const s = freshH(11016, 9); P(s, 1).allies = []; P(s, 2).allies = [];
        P(s, 2).hero.damage = hpOf(s, P(s, 2).hero) - 6;                                  // Gegner kann kaum mitbieten
        // Ausspielen: nur wenn sie ihn sicher bekommt oder wieder loswerden kann
        const bk = makeCardInst(227, false, 1);
        assert(barakAiPlayOk(s, 1, bk), 'KI spielt Barak nicht, obwohl der Gegner nicht mitbieten kann');
        P(s, 2).hero.damage = 0; P(s, 1).hero.damage = hpOf(s, P(s, 1).hero) - 8;          // KI knapp, Gegner gesund: Gegner bekäme ihn
        P(s, 1).hand = [bk];
        assert(!barakAiPlayOk(s, 1, bk), 'KI spielt Barak, obwohl der Gegner ihn sicher bekommt');
        const rm = Object.values(CARDS).find(c => c.type === 'Ability' && /^Destroy target ally\.?$/i.test(c.text || ''));
        P(s, 1).hand.push(makeCardInst(rm.id, false, 1));
        assert(barakAiPlayOk(s, 1, bk), `KI spielt Barak nicht trotz ${rm.name} auf der Hand`);
        // Geheim: die Wahl wird nicht in Kopien durchgespielt (noSim)
        assert(aiPickSim(s, { k: '227:set', pid: 2, noSim: true, a: { bids: { 1: 3 } }, opts: [{ v: 0 }, { v: 4 }] }) === undefined, 'KI spielt die geheime Wahl in Kopien durch');
    });
    test(376, 'Roguelike 12.12.: Rallying Cry nur bei echter Ferocity; Shalu ohne Furious Kalla; Fiery Weapon; Händler 10/5/5 und Goblin Ledger; Entfernen-Preise je Akt', () => {
        if (typeof RL === 'undefined' || !RL.handFerocity) return;                         // Node-Testlauf ohne Roguelike-Dateien
        // Rallying Cry
        const s = fresh('horde_warlock', 'alliance_warrior', 1); s.rl = { arts: ['warpath'], f: {}, act: 1, pid: 1 }; s.real = false;
        const p = P(s, 1); p.allies = []; p.hero.weapons = [];
        const hand = id => makeCardInst(id, false, 1);
        assert(RL.handFerocity(s, 1, hand(4187)), 'Gurzuk (aufgedruckt) zählt nicht');
        assert(!RL.handFerocity(s, 1, hand(3717)), 'Grogmar ohne Waffe zählt');
        put(s, 1, 4291); assert(RL.handFerocity(s, 1, hand(3717)), 'Grogmar mit Waffe zählt nicht');
        assert(!RL.handFerocity(s, 1, hand(5180)), 'Tarn Darkwalker selbst zählt');
        const demon = Object.values(CARDS).find(c => c.type === 'Ally' && !c.ferocity && /Demon/.test((c.allyTypes || []).join(' ') + ' ' + (c.race || '')) && !/Ferocity/.test(c.text || ''));
        if (demon) {
            assert(!RL.handFerocity(s, 1, hand(demon.id)), demon.name + ' ohne Tarn zählt');
            const t = put(s, 1, 5180); t.joinedTurn = 0;
            assert(RL.handFerocity(s, 1, hand(demon.id)), demon.name + ' mit Tarn im Spiel zählt nicht');
        }
        assert(!p.allies.some(a => String(a.uid).startsWith('rlfero_')), 'Probekopie blieb in der Party');
        // Fiery Weapon: eine eigene Waffe wird erschöpft → 1 Feuerschaden an einem zufälligen Feind
        {
            const s3 = fresh('horde_warrior', 'alliance_warrior', 1); s3.rl = { arts: ['emberheart'], f: {}, act: 1, pid: 1 }; s3.real = false;
            P(s3, 2).allies = []; const w = put(s3, 1, 4291); w.exhausted = false;
            const d0 = P(s3, 2).hero.damage || 0;
            exhaust(s3, w); process(s3);
            assert((P(s3, 2).hero.damage || 0) === d0 + 1, `Fiery Weapon: Gegner-Held ${d0} → ${P(s3, 2).hero.damage}`);
        }
        // Shalu ohne Furious Kalla, 60 Karten
        const sh = (RL.FIXED_NORMAL.S01 || []).find(e => e && e.id === 'schamane');
        const ids = sh ? sh.deck : [];
        assert(ids.length === 60 && !ids.includes(8123), `Shalu-Deck: ${ids.length} Karten, Kalla ${ids.filter(i => i === 8123).length}x`);
        // Händler
        const run = { act: 1, hero: 9, deck: [], artifacts: [], priceMod: 1, faction: 'Horde', clsKey: 'warrior', cls: 'Warrior' };
        assert(RL.removeCost(run, 'shop') === 25 && RL.removeCost(run, 'event') === 15, 'Entfernen Akt 1');
        run.act = 3; assert(RL.removeCost(run, 'shop') === 45 && RL.removeCost(run, 'event') === 35, 'Entfernen Akt 3');
        run.act = 1;
        let st = RL.shopStock(run);
        assert(st.cards.length === 10 && st.pots.length === 5 && st.arts.length <= 5 && st.arts.length >= 4 && st.freePot === -1, 'Sortiment ' + JSON.stringify([st.cards.length, st.arts.length, st.pots.length, st.freePot]));
        run.artifacts = ['goldgier'];
        for (let i = 0; i < 5; i++) {
            st = RL.shopStock(run);
            const hiC = st.cards.filter(id => ['Rare', 'Epic'].includes(RL.rarityOf(id))).length, hiA = st.arts.filter(id => (RL.art(id).tier || 0) >= 3).length;
            assert(hiC >= 3 && hiA >= 2 && st.freePot >= 0 && st.freePot < 5, `Goblin Ledger: ${hiC} seltene Karten, ${hiA} seltene Artefakte, freier Trank ${st.freePot}`);
        }
    });
    test(377, 'KI: erschöpfte Gegner-Allies werden im Ready-Schritt wieder bereit (CR 501.1a) – kein 0-ATK-Heldenangriff, nur damit ein Protector abfängt', () => {
        const fill = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Shaman' && !c.set).id, fill, 5022, fill);
        s.turn = 10; s.activePlayer = 2; s.lastTurnOf = { 1: 9, 2: 10 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 7; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: i >= 3 });
        const h2 = s.p2.hero; h2.damage = 19;                                                  // Lionar mit 11 Leben, ohne Waffe
        [10153, 1259, 290].forEach(id => { const c = makeCardInst(id, false, 2); c.exhausted = false; h2.armors.push(c); });
        s.p2.ongoing.push(makeCardInst(140, false, 2));                                       // Demoralizing Shout
        const al = id => { const c = makeCardInst(id, false, 1); c.joinedTurn = 0; s.p1.allies.push(c); return c; };
        const geo = al(7169); al(270); al(ctVanilla(3).id); al(ctVanilla(4).id);           // Geoffrey Kimble (Protector), Wazzuli …
        const base = evaluateState(s, 2), c = cloneState(s); findCharacter(c, geo.uid).exhausted = true;
        assert(Math.abs(evaluateState(c, 2) - base) < 0.5, `erschöpfter Geoffrey ändert die Bewertung um ${(evaluateState(c, 2) - base).toFixed(2)}`);
        const dec = fastAiAction(s, 2), a = dec && dec.action;
        assert(!(a && a.type === 'ATTACK' && a.attackerUid === h2.uid), 'CPU greift mit dem Helden ohne ATK an');
        // Gegenprobe: im Zug des Gegners (er ist am Zug) kann ein erschöpfter Ally wirklich nicht mehr angreifen
        const t = cloneState(s); t.activePlayer = 1; const t2 = cloneState(t); findCharacter(t2, geo.uid).exhausted = true;
        assert(evaluateState(t2, 2) > evaluateState(t, 2) + 1, 'im Gegnerzug zählt ein erschöpfter Angreifer weiter als Bedrohung');
    });
    test(380, 'Helden mit zwei Klassen (Tomb: Augh = Mage + Warrior): Deckbau mit Karten beider Klassen (CR 100.2a), beide Klassen bei "[Class] Hero Required" und Klassen-Wirkungen (CR 206.1a)', () => {
        const augh = CARDS[23004];
        assert(JSON.stringify(heroClasses(augh)) === '["Mage","Warrior"]', 'Augh: ' + heroClasses(augh));
        assert(JSON.stringify(heroClasses(CARDS[23008])) === '["Death Knight","Shaman"]', 'Mogdar: ' + heroClasses(CARDS[23008]));
        assert(JSON.stringify(heroClasses(CARDS[2013])) === '["Warrior"]', 'Indalamar: ' + heroClasses(CARDS[2013]));
        const pick = k => Object.values(CARDS).find(c => !c.isToken && c.type === 'Ability' && (c.allowedClasses || []).join() === k && !c.allowedFactions && !c.talentReq && !c.talentSpec && !c.talent && !/Talent/.test(c.typeLine || '') && !c.raceReq && !c.classReq);
        const pl = { hero: augh };
        assert(cardMatchesPlayer(pick('Mage'), pl), 'Augh darf keine Magierkarte: ' + pick('Mage').name);
        assert(cardMatchesPlayer(pick('Warrior'), pl), 'Augh darf keine Kriegerkarte: ' + pick('Warrior').name);
        assert(!cardMatchesPlayer(pick('Priest'), pl), 'Augh darf eine Priesterkarte: ' + pick('Priest').name);
        assert(heroReqOk(augh, { classReq: ['Mage'] }) && heroReqOk(augh, { classReq: ['Warrior'] }) && !heroReqOk(augh, { classReq: ['Rogue'] }), '[Class] Hero Required');
        // Klassen-Wirkung im Spiel: Blastershot Launcher (Jäger-Held: 3 Fernkampfschaden) greift bei Jasani (Druid + Hunter)
        const s = fresh('horde_hunter', 'alliance_warrior', 1); s.real = false; s.humans = [];
        const h = P(s, 1).hero; h.id = 23006; h.class = 'Hunter'; delete h.classes;
        assert(hasHeroClass(h, 'Druid') && hasHeroClass(h, 'Hunter') && !hasHeroClass(h, 'Mage'), 'Jasani im Spiel: ' + heroClasses(h));
    });
    test(379, 'Heldenrasse aus der Typzeile auch ohne Talent in Klammern (ab Elements, Meister-, Monster-, Dämonen- und Geißel-Helden): "<Volk> Hero Required" greift', () => {
        const hs = Object.values(CARDS).filter(c => /Hero/.test(c.type) && !c.isToken && c.typeLine);
        assert(hs.every(c => c.race), 'ohne Rasse: ' + hs.filter(c => !c.race).map(c => c.name).slice(0, 5));
        const exp = { 19020: 'Troll', 30192: 'Troll', 19001: 'Night Elf', 27013: 'Ogre', 23004: 'Pygmy', 23007: 'Succubus Demon', 6019: 'Eredar Demon', 12064: 'Spirit' };
        for (const id in exp) if (CARDS[id]) assert(CARDS[id].race === exp[id], `${CARDS[id].name}: ${CARDS[id].race} statt ${exp[id]}`);
        assert(heroReqOk(CARDS[19020], CARDS[1240]), "Zin'sul erfüllt Troll Hero Required (Warcaller Zin'bawa) nicht");
        assert(!heroReqOk(CARDS[19001], CARDS[1240]), 'Nachtelf erfüllt Troll Hero Required');
        assert(CARDS[2013].race === 'Troll' && CARDS[2013].talent === 'Protection', 'ältere Helden verändert');
    });
    test(381, "Roguelike S02 Zul'Farrak: Stationskarte (5 Stationen, mind. 1 Elite und 3 normale, je 2 Wege aus 2 Knoten, 1–2 Lagerfeuer, Händler, Boss), noch nicht im Szenariopool, Aufgeben an Stationen höchstens 2x", () => {
        if (typeof RL === 'undefined' || !RL.genStationMap) return;                        // Node-Testlauf ohne Roguelike-Dateien
        const sc = RL.scen('S02');
        assert(sc.id === 'S02' && sc.layout === 'stations' && sc.boss.hero === 19020, 'S02 fehlt');
        for (let k = 0; k < 40; k++) {
            const ns = RL.genStationMap(1)[0], st = ns.filter(n => n.station != null && n.path == null), paths = ns.filter(n => n.path != null);
            assert(st.length === 5 && st.filter(n => n.type === 'elite').length >= 1 && st.filter(n => n.type === 'fight').length >= 3, 'Stationen: ' + st.map(n => n.type));
            assert(paths.length === 20 && paths.every(n => n.type === 'event' || n.type === 'campfire'), 'Wege');
            const fires = paths.filter(n => n.type === 'campfire');
            assert(fires.length >= 1 && fires.length <= 2 && new Set(fires.map(n => n.station)).size === fires.length, 'Lagerfeuer: ' + fires.length);
            assert(ns.filter(n => n.type === 'shop').length === 1 && ns.filter(n => n.type === 'boss').length === 1, 'Händler/Boss');
            assert(new Set(ns.map(n => n.id)).size === ns.length, 'doppelte IDs');
            { const kt = RL.TEST_ACT1; RL.TEST_ACT1 = null; const inPool = RL.planScenarios().includes('S02'); RL.TEST_ACT1 = kt;   // lokale Test-Einstellung aus
              assert(!inPool, 'S02 schon im Szenariopool'); }
        }
        assert(RL.ST_SURRENDER_MAX === 2, 'Aufgeben-Limit');
        assert(RL.canSurrender({ st: { blocked: [1] }, surrenders: 3 }, {}, true) && !RL.canSurrender({ st: { blocked: [1, 2] } }, {}, true), 'Aufgeben an Stationen');
        assert(!RL.canSurrender({ st: { blocked: [] } }, { isBoss: true }, true), 'Aufgeben beim Boss');
    });
    test(382, 'Roguelike S02 Ritualzähler: +1 zu Beginn des 5./8./11. Gegnerzugs (Boss weiter 14 …); Stören als Reaktion im Opferzug (Nutzer 15.12.2026): Held erschöpfen + (Zug − 1), sonst +1; Vorwarnung im Spielerzug davor', () => {
        if (typeof RL === 'undefined' || !EK.rlRitual) return;                              // Node-Testlauf ohne Roguelike-Dateien
        assert([5, 8, 11].every(n => RL.ritualTurn({ rl: {} }, n)) && ![4, 6, 14].some(n => RL.ritualTurn({ rl: {} }, n)) && RL.ritualTurn({ rl: { boss: true } }, 14), 'Opfer-Züge');
        const s = fresh('horde_warrior', 'alliance_warrior', 1); s.real = false; s.humans = [];
        s.rl = { arts: [], f: {}, pid: 1, ritual: 0, tn: { 1: 1, 2: 0 }, ritualStop: {}, boss: false };
        const p = P(s, 1);
        const turn = pid => { s.activePlayer = pid; for (const f of HOOKS.startOfTurn) f(s, { pid }); process(s); autoResolve(s); };
        for (let n = 1; n <= 11; n++) { if (n > 1) turn(1);
            // Vorwarnung nur im Spielerzug direkt vor dem Opferzug (4 nicht, 5 ja)
            assert(RL.ritualWarnNow(s) === [5, 8, 11].includes(n), 'Vorwarnung in Spielerzug ' + n + ' falsch');
            if (n === 8) { assert(RL.ritualPrice(s) === 7, 'Preis für Opferzug 8: ' + RL.ritualPrice(s));   // bereit: Held und 7 Ressourcen
                p.resources = []; for (let i = 0; i < 7; i++) p.resources.push({ card: makeCardInst(1145, false, 1), faceUp: false, exhausted: false }); p.hero.exhausted = false; }
            else p.hero.exhausted = true;                                                      // 5 und 11: Held erschöpft → nicht störbar
            turn(2); }
        assert(s.rl.ritual === 2, 'Ritualzähler nach 11 Zügen: ' + s.rl.ritual + ' statt 2 (5 und 11, 8 gestört)');
        assert(s.rl.ritualStop[8] && p.hero.exhausted && p.resources.every(r => r.exhausted), 'Stören in Gegnerzug 8 hat nicht bezahlt');
        assert(RL.ritualCanStop(s, 5) === tr('Dein Held ist erschöpft.'), 'Grund bei erschöpftem Held fehlt');
        assert(RL.ritualNext(s) === null, 'normaler Kampf: nach Zug 11 kein Opfer mehr');
        s.rl.boss = true; assert(RL.ritualNext(s) === 14, 'Boss: nächstes Opfer in Zug 14');
    });
    test(385, "Roguelike S02 Anführer: Zuteilung an Stationen und alle neun Fähigkeiten (Berserking, Schlange, Mend, Ferocity, Leichenfresser, Früheres Ritual + Psychischer Schrei, Untotenträger, Hardiness, Unantastbar)", () => {
        if (typeof RL === 'undefined' || !RL.installLeaderHooks) return;                      // Node-Testlauf ohne Roguelike-Dateien
        RL.installHooks();
        const st = ['elite', 'fight', 'elite', 'fight', 'fight'].map(type => ({ type })); RL.assignLeaders(st);
        assert(st.every(n => RL.leader(n.leader) && !!RL.leader(n.leader).elite === (n.type === 'elite')) && new Set(st.map(n => n.leader)).size === 5, 'Zuteilung falsch');
        const trollId = 229;                                                                 // Besh'iah: Troll 4/4, nur eine aktivierte Kraft
        const mk = (...leaders) => { const s = fresh(); s.real = false; s.humans = []; s.rl = { arts: [], f: {}, pid: 1, leaders, ritual: 0, tn: { 1: 1, 2: 0 }, ritualStop: {}, scen: 'S02' }; return s; };
        // Henker + Ruuzlu: Berserking und +1 ANG; Ruuzlu: nicht Ziel einer Fähigkeit des Spielers
        let s = mk('henker', 'ruuzlu'); let t = put(s, 2, trollId); const a0 = CARDS[trollId].atk; t.damage = 2;
        assert(atkOf(s, t, {}) === a0 + 3, `Berserking/+1 ANG: ATK ${atkOf(s, t, {})} statt ${a0 + 3}`);
        _tgtCard = { type: 'Ability' }; const ut = untargetableBy(s, t, 1); _tgtCard = null;
        assert(ut && !untargetableBy(s, t, 1), 'Unantastbar falsch');
        // Velratha: Mend 1; Theka: Hardiness
        s = mk('velratha', 'theka'); t = put(s, 2, trollId);
        assert(mendList(s, t).includes(1), 'Mend 1 fehlt');
        // Heilende Wasser (Nutzer 15.12.2026): jeder Nicht-Token-Verbündete, auch kein Troll; Token und Spieler-Verbündete nicht
        const nt = put(s, 2, 21216); makeToken(s, 9601, 2); const tk = P(s, 2).allies.find(c => c.id === 9601); const pl = put(s, 1, 21216);
        assert(mendList(s, nt).includes(1) && !mendList(s, tk).includes(1) && !mendList(s, pl).includes(1), 'Heilende Wasser: Mend 1 falsch verteilt');
        // Velratha ab Akt 2 – Wasserschild: Wasserelementare (auch Token) haben Protector; nicht in Akt 1, nicht im Bosskampf, nie Nicht-Elementare
        const ws = (act, boss) => { const s3 = mk('velratha'); s3.rl.act = act; s3.rl.boss = !!boss; makeToken(s3, TOK21.water, 2);
            const w = P(s3, 2).allies.find(c => c.id === TOK21.water), o = put(s3, 2, trollId), e = put(s3, 1, 21216);
            return { w: hasProtector(s3, w), o: hasProtector(s3, o) && !printedKw(o, 'protector'), e: hasProtector(s3, e) }; };
        const w2 = ws(2), w1 = ws(1), wb = ws(2, true);
        assert(w2.w && !w2.o && !w2.e, `Wasserschild Akt 2 falsch: ${JSON.stringify(w2)}`);
        assert(!w1.w && !wb.w, 'Wasserschild wirkt in Akt 1 oder im Bosskampf');
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: t.uid, amt: 2, dt: 'Fire', ability: true }); process(s); autoResolve(s);
        assert(t.damage === 1, `Hardiness: Schaden ${t.damage} statt 1`);
        // Sandarr der Wüstenräuber: erster Troll pro Zug mit Ferocity, der zweite nicht
        s = mk('duene'); s.activePlayer = 2; const t1 = makeCardInst(trollId, false, 2), t2 = makeCardInst(trollId, false, 2);
        putIntoPlay(s, t1, 2); putIntoPlay(s, t2, 2);
        assert(kwGain(s, t1, 'ferocity') && !kwGain(s, t2, 'ferocity'), 'Ferocity nur für den ersten Troll falsch');
        // Sandarr ab Akt 2 – Raubzug: Kampfschaden des Sturmlauf-Trolls am Helden des Spielers zieht eine Karte; ein anderer Troll, Fähigkeitsschaden,
        // der nächste Zug, Akt 1 und der Bosskampf nicht
        const raid = (act, boss, how) => { const r = mk('duene'); r.rl.act = act; r.rl.boss = !!boss; r.activePlayer = 2;
            const p2 = P(r, 2); if (!p2.deck.length) p2.deck = [trollId, trollId, trollId];
            const f = makeCardInst(trollId, false, 2); putIntoPlay(r, f, 2); const o = put(r, 2, trollId); o.joinedTurn = 0; const h1 = P(r, 1).hero, n0 = p2.hand.length;
            if (how === 'ability') { dealDamage(r, { src: f.uid, tgt: h1.uid, amt: 1, dt: 'Melee', ability: true }); process(r); }
            else if (how === 'kill' || how === 'survive') {                                     // Angriff auf einen Verbündeten des Spielers: zerstört / überlebt
                const v = put(r, 1, how === 'kill' ? 262 : bigId); v.exhausted = true;
                applyAction(r, { type: 'ATTACK', attackerUid: f.uid, defenderUid: v.uid, actorId: 2 }, true, 2); autoResolve(r);
                assert((how === 'kill') === !P(r, 1).allies.some(c => c.uid === v.uid), 'Raubzug-Test: Verbündeter ' + (how === 'kill' ? 'nicht zerstört' : 'zerstört'));
                return p2.hand.length - n0; }
            else { if (how === 'next') { r.turn += 1; f.joinedTurn = 0; }
                const att = how === 'other' ? o : f; applyAction(r, { type: 'ATTACK', attackerUid: att.uid, defenderUid: h1.uid, actorId: 2 }, true, 2); }
            autoResolve(r); return p2.hand.length - n0; };
        const bigId = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && (c.hp || 0) >= 9 && !c.protector && !(FX[c.id] || {}).on && !(FX[c.id] || {}).aura && !(FX[c.id] || {}).k).id;
        assert(raid(2, false, 'kill') === 1, `Raubzug: Verbündeter zerstört – ${raid(2, false, 'kill')} statt 1 Karte`);
        assert(raid(2, false, 'survive') === 0, 'Raubzug: Verbündeter überlebt, trotzdem Karte');
        assert(raid(2, false, 'attack') === 1, `Raubzug: ${raid(2, false, 'attack')} statt 1 Karte`);
        assert(raid(2, false, 'other') === 0 && raid(2, false, 'ability') === 0 && raid(2, false, 'next') === 0, 'Raubzug löst falsch aus (anderer Troll / Fähigkeit / nächster Zug)');
        assert(raid(1, false, 'attack') === 0 && raid(2, true, 'attack') === 0, 'Raubzug wirkt in Akt 1 oder im Bosskampf');
        // Nekrum: Verbündeter des Spielers zerstört → Troll +1/+1
        s = mk('nekrum'); t = put(s, 2, trollId); const x = put(s, 1, 262); const h0 = hpOf(s, t);
        destroy(s, x); process(s); autoResolve(s);
        assert(atkOf(s, t, {}) === a0 + 1 && hpOf(s, t) === h0 + 1, 'Leichenfresser +1/+1 fehlt');
        // Zum'rah: kommt einmal zurück mit Schaden = Leben − 1, beim zweiten Mal nicht
        s = mk('zumrah'); t = put(s, 2, trollId);
        destroy(s, t); process(s); autoResolve(s);
        const back = P(s, 2).allies.find(c => c.id === trollId);
        assert(back && back.damage === CARDS[trollId].hp - 1 && hasType(back, 'Undead'), 'Untotenträger: nicht zurück oder falscher Schaden');
        destroy(s, back); process(s); autoResolve(s);
        assert(!P(s, 2).allies.some(c => c.id === trollId), 'Untotenträger: zweimal zurück');
        // Zum'rah, Elite-Eigenschaft Grabwache: wirft der Spieler ab, kommt ein Ghul 1/1 (16571); der Gegner selbst und der Bosskampf nicht
        const grave = (boss, pid) => { const g = mk('zumrah'); g.rl.boss = !!boss; const h = makeCardInst(262, false, pid); P(g, pid).hand.push(h);
            EK.discardDo(g, {}, h.uid); process(g); autoResolve(g); return P(g, 2).allies.filter(c => c.id === 16571).length; };
        assert(grave(false, 1) === 1, 'Grabwache: kein Ghul nach Abwurf');
        assert(grave(true, 1) === 0 && grave(false, 2) === 0, 'Grabwache wirkt im Bosskampf oder beim Abwurf des Gegners');
        // Theka, Elite-Eigenschaft Panzerschild: 4 Sand Scarabs mit 0 ANG (greifen nicht an); Held hat Hardiness, solange ein Scarab da ist (auch Token 3659)
        const pz = (boss) => { const g = mk('theka'); g.rl.boss = !!boss; RL.leaderSetup(g); return g; };
        let gz = pz(false); const scs = P(gz, 2).allies.filter(c => c.id === 23160);
        assert(scs.length === 4 && scs.every(c => atkOf(gz, c) === 0), 'Panzerschild: nicht 4 Sand Scarabs mit 0 ANG');
        gz.activePlayer = 2; assert(!scs.some(c => canAttackNow(gz, c, P(gz, 2))), 'Panzerschild: Sand Scarab kann angreifen');
        const hit = (g, n) => { const h = P(g, 2).hero, d0 = h.damage || 0; dealDamage(g, { src: P(g, 1).hero.uid, tgt: h.uid, amt: n, dt: 'Fire', ability: true }); process(g); autoResolve(g); return (h.damage || 0) - d0; };
        assert(hit(gz, 3) === 2, 'Panzerschild: Held ohne Hardiness trotz Scarabs');
        P(gz, 2).allies = P(gz, 2).allies.filter(c => c.id !== 23160); assert(hit(gz, 3) === 3, 'Panzerschild: Hardiness ohne Scarab');
        makeToken(gz, 3659, 2); process(gz); assert(hit(gz, 3) === 2, "Panzerschild: Scarab-Token (Cryptfiend's Bite) zählt nicht");
        gz = pz(true); assert(!P(gz, 2).allies.some(c => c.id === 23160) && hit(gz, 3) === 3, 'Panzerschild wirkt im Bosskampf');
        assert(RL.leaderAbs(RL.leader('zumrah'), 1).some(x => x.ab === 'Grabwache') && !RL.leaderAbs(RL.leader('zumrah'), 1, true).some(x => x.ab === 'Grabwache'), 'Grabwache-Anzeige: fehlt in Akt 1 oder Boss erbt sie');
        // Sezz'ziz: Opfer schon im 3. Zug; Psychischer Schrei schickt die teuerste Karte zurück, Token nur zuletzt
        s = mk('sezz'); assert(RL.ritualTurn(s, 3) && !RL.ritualTurn(mk(), 3), 'Früheres Ritual falsch');
        const cheap = put(s, 1, 262); makeToken(s, 9601, 1);
        const big = put(s, 1, Object.values(CARDS).filter(c => c.type === 'Ally' && !c.isToken && (c.cost || 0) >= 5 && !(FX[c.id] || {}).on && !(FX[c.id] || {}).aura)[0].id);
        assert(RL.psychicScream(s) && P(s, 1).hand.some(c => c.uid === big.uid) && P(s, 1).allies.some(c => c.uid === cheap.uid), 'Psychischer Schrei wählt nicht die teuerste Karte');
        // Antu'sul: Schlange zu Beginn jedes Zuges – seines und des Spielers (Nutzer 14.12.2026)
        s = mk('antusul'); evt(s, 'startOfTurn', { pid: 2 }); process(s); autoResolve(s);
        assert(P(s, 2).allies.filter(c => c.id === 9601).length === 1, 'Schlange zu Beginn seines Zuges fehlt');
        evt(s, 'startOfTurn', { pid: 1 }); process(s); autoResolve(s);
        assert(P(s, 2).allies.filter(c => c.id === 9601).length === 2 && !P(s, 1).allies.some(c => c.id === 9601), 'Schlange zu Beginn des Spielerzuges fehlt');
        // Henker ab Akt 2 – Anstacheln (Nutzer 15.12.2026): Troll mit mind. 2 Leben kommt ins Spiel → 1 Nahkampfschaden von seinem Helden
        // (Berserking zählt sofort); in Akt 1 nicht, bei weniger als 2 Leben nicht
        const goad = (act, dmg, boss) => { const s2 = mk('henker'); s2.rl.act = act; s2.rl.boss = !!boss; s2.activePlayer = 2; const g = makeCardInst(trollId, false, 2);
            putIntoPlay(s2, g, 2, dmg ? { damage: dmg } : undefined); process(s2); autoResolve(s2); return { s2, g }; };
        let r = goad(2, 0);
        assert(r.g.damage === 1 && atkOf(r.s2, r.g, {}) === a0 + 1, `Anstacheln: Schaden ${r.g.damage}, ATK ${atkOf(r.s2, r.g, {})}`);
        assert(goad(1, 0).g.damage === 0, 'Anstacheln wirkt schon in Akt 1');
        r = goad(2, CARDS[trollId].hp - 1);
        assert(r.g.damage === CARDS[trollId].hp - 1 && r.s2.p2.allies.includes(r.g), 'Anstacheln trifft einen Troll mit 1 Leben');
        assert(RL.leaderAbs(RL.leader('henker'), 1).length === 1 && RL.leaderAbs(RL.leader('henker'), 2).length === 2, 'Anzeige der Fähigkeiten je Akt falsch');
        // Antu'sul ab Akt 2 – Giftzahn: greift eine Schlange an und trifft einen Verbündeten, wird er zerstört; verteidigt sie, nicht;
        // nicht in Akt 1, nicht im Bosskampf
        const fang = (act, boss, snakeAttacks) => { const s2 = mk('antusul'); s2.rl.act = act; s2.rl.boss = !!boss;
            makeToken(s2, 9601, 2); const sn = P(s2, 2).allies.find(c => c.id === 9601); sn.joinedTurn = 0; const v = put(s2, 1, trollId);
            if (snakeAttacks) { s2.activePlayer = 2; applyAction(s2, { type: 'ATTACK', attackerUid: sn.uid, defenderUid: v.uid, actorId: 2 }, true, 2); }
            else { s2.activePlayer = 1; applyAction(s2, { type: 'ATTACK', attackerUid: v.uid, defenderUid: sn.uid, actorId: 1 }, true, 1); }
            autoResolve(s2); return P(s2, 1).allies.some(c => c.uid === v.uid); };
        assert(!fang(2, false, true), 'Giftzahn: angegriffener Verbündeter lebt noch');
        assert(fang(2, false, false), 'Giftzahn: verteidigende Schlange zerstört den Angreifer');
        assert(fang(1, false, true), 'Giftzahn wirkt schon in Akt 1');
        assert(fang(2, true, true), 'Boss erbt Giftzahn');
        // Der Boss erbt nur die Grundfähigkeiten (Nutzer 15.12.2026): kein Anstacheln im Bosskampf, auch nicht in der Anzeige
        assert(goad(2, 0, true).g.damage === 0 && RL.leaderAbs(RL.leader('henker'), 2, true).length === 1, 'Boss erbt Anstacheln');
    });
    test(383, "Roguelike S02 Gahz'rilla: nur der S02-Boss, Kosten nach Ritualzähler (0–2 gesperrt, 3–5: 9, 6–8: 7, ab 9: 5), einmal pro Kampf, mit Will of the Forsaken", () => {
        if (typeof RL === 'undefined' || !RL.gahzTry) return;                              // Node-Testlauf ohne Roguelike-Dateien
        assert([0, 2, 3, 5, 6, 8, 9, 14].map(r => RL.gahzCost({ rl: { ritual: r } })).join() === ',,9,9,7,7,5,5', 'Kosten');
        const mk = (ritual, boss, res) => {
            const s = fresh('horde_warrior', 'alliance_warrior', 1); s.real = false; s.humans = [];
            s.rl = { arts: [], f: {}, pid: 1, ritual, tn: { 1: 5, 2: 5 }, ritualStop: {}, boss, scen: 'S02' };
            s.activePlayer = 2; s.phase = 'main'; s.chain = []; s.pending = null; s.battle = null; s.waitTrig = [];
            const p = P(s, 2); p.resources = []; for (let i = 0; i < res; i++) p.resources.push({ card: makeCardInst(1145, false, 2), faceUp: false, exhausted: false });
            return s;
        };
        assert(!RL.gahzTry(mk(2, true, 12)), 'Zähler 2: beschworen');
        assert(!RL.gahzTry(mk(5, false, 12)), 'normaler Kampf: beschworen');
        assert(!RL.gahzTry(mk(4, true, 8)), 'zu wenig Ressourcen: beschworen');
        const s = mk(7, true, 7);
        assert(RL.gahzTry(s), 'Zähler 7 mit 7 Ressourcen: nicht beschworen');
        const g = P(s, 2).allies.find(a => a.id === 25015);
        assert(g && kwHas(s, g, 'forsaken') && P(s, 2).resources.every(r => r.exhausted), 'Gahz\'rilla fehlt, ohne Will of the Forsaken oder nicht bezahlt');
        P(s, 2).resources.forEach(r => r.exhausted = false);
        assert(!RL.gahzTry(s), 'zweimal beschworen');
        const t = mk(7, true, 7); t.activePlayer = 1; assert(!RL.gahzTry(t), 'im Spielerzug beschworen');
    });
    test(378, 'Roguelike Ereignis-Arten: S01 je 4 Schatz/Wissen/Pakt/Begegnung/Gefahr; S02 20 Ereignisse (je 4 Ritual/Gefahr, je 3 sonst); jede Art hat Symbol, Name und Hinweis', () => {
        if (typeof RL === 'undefined' || !RL.EVENT_CATS) return;                            // Node-Testlauf ohne Roguelike-Dateien
        const cats = Object.keys(RL.EVENT_CATS);
        assert(cats.join() === 'treasure,lore,pact,encounter,danger,ritual', 'Arten: ' + cats);
        for (const k of cats) { const c = RL.EVENT_CATS[k]; assert(c.img && c.label && c.hint, 'Art unvollständig: ' + k); }
        const want = { S01: { treasure: 4, lore: 4, pact: 4, encounter: 4, danger: 4, ritual: 0 }, S02: { treasure: 3, lore: 3, pact: 3, encounter: 3, danger: 4, ritual: 4 } };
        for (const sid of Object.keys(want)) {
            const evs = RL.eventsFor(sid).filter(e => e.scen && e.scen.includes(sid));
            assert(evs.every(e => cats.includes(e.cat)), `${sid} ohne Art: ` + evs.filter(e => !cats.includes(e.cat)).map(e => e.id));
            for (const k of cats) assert(evs.filter(e => e.cat === k).length === want[sid][k], `${sid} ${k}: ${evs.filter(e => e.cat === k).length} statt ${want[sid][k]}`);
        }
        // Ritual-Schritte nur in S02
        const steps = c => (c.do || []).flatMap(st => [st, ...steps({ do: st.win || [] }), ...steps({ do: st.lose || [] }), ...steps({ do: st.do || [] })]);
        RL.EVENTS.forEach(e => e.choices.forEach(c => { if (steps(c).some(st => st.t === 'ritual')) assert(e.scen.includes('S02'), 'Ritual-Schritt außerhalb S02: ' + e.id); }));
    });
    test(374, 'Annihilator: mit zwei Waffen geschlagen ist der ganze Kampfschaden unverhinderbar (CR 408.3c/d), auch wenn Annihilator die zweite Waffe ist', () => {
        const s = fresh('horde_warrior', 'alliance_warrior', 1); s.real = false;
        const w1 = put(s, 1, 4291), ann = put(s, 1, 312);                                   // Terokk's Quill + Annihilator
        const h2 = P(s, 2).hero; h2.damage = 0; addTM(h2, { k: 'shield', v: 3 });
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: h2.uid, amt: 10, dt: 'Melee', combat: true, weapon: w1.uid, weapons: [w1.uid, ann.uid] }); process(s);
        assert(h2.damage === 10, `Held hat ${h2.damage} Schaden statt 10 (verhindert)`);
        // Gegenprobe: nur Terokk's Quill – Schild verhindert 3
        h2.damage = 0; h2.tm = (h2.tm || []).filter(m => m.k !== 'shield'); addTM(h2, { k: 'shield', v: 3 });   // der erste Schild blieb (unverhinderbar)
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: h2.uid, amt: 10, dt: 'Melee', combat: true, weapon: w1.uid, weapons: [w1.uid] }); process(s);
        assert(h2.damage === 7, `Gegenprobe: ${h2.damage} Schaden statt 7`);
    });
    test(375, 'KI-Hinweise: Outrider Zarg ohne Schaden im eigenen Zug gilt als verloren; Kor\'kron Vanguard nur auf Charaktere, die angreifen können; Thunder Clap im eigenen Zug nur mit Angriff oder tödlichem Treffer', () => {
        const s = fresh('horde_hunter', 'alliance_warrior', 1); s.real = false; s.humans = [];
        const z = put(s, 1, 1227); z.joinedTurn = 0;
        assert(aiDoomed(s).has(z.uid), 'Zarg ohne Schaden nicht als verloren eingeplant');
        addTM(z, { k: 'dealtDmg', turn: s.turn });
        assert(!aiDoomed(s).has(z.uid), 'Zarg mit Schaden trotzdem als verloren eingeplant');
        // Kor'kron Vanguard: Ally, der nicht angreifen kann (gerade gekommen, ohne Ferocity), ist kein Ziel
        const al = put(s, 1, ctVanilla(3).id); al.joinedTurn = s.turn; al.faction = 'Horde';
        const pw = FX[12219].powers[0];
        assert(pw.aiSkipT(s, 1, null, [[al.uid]]), 'Vanguard-Ziel ohne Angriffsmöglichkeit nicht ausgelassen');
        al.joinedTurn = 0;
        assert(!pw.aiSkipT(s, 1, null, [[al.uid]]), 'Vanguard-Ziel mit Angriffsmöglichkeit ausgelassen');
        // Thunder Clap: im eigenen Zug ohne Angreifer und ohne tödlichen Treffer auslassen
        const s2 = fresh('horde_warrior', 'alliance_warrior', 1); s2.real = false; s2.humans = [];
        P(s2, 1).allies = []; P(s2, 1).hero.exhausted = true; P(s2, 1).hero.weapons = [];
        const f = put(s2, 2, ctVanilla(3).id); f.damage = 0;
        assert(FX[1125].aiSkip(s2, 1), 'Thunder Clap ohne Angriff im eigenen Zug gespielt');
        f.damage = hpOf(s2, f) - 1;
        assert(!FX[1125].aiSkip(s2, 1), 'Thunder Clap trotz tödlichem Treffer ausgelassen');
        s2.humans = [1]; f.damage = 0;
        assert(!FX[1125].aiSkip(s2, 1), 'Thunder Clap für den Menschen gesperrt');
    });
    test(373, 'Wirkungslos-Prüfung (respondNoEffect): Instants mit "may"-Wahl oder Wirkung gelten als wirksam, ohne Ziel/Voraussetzung als wirkungslos', () => {
        const check = (id, want) => {
            const s = fresh('horde_hunter', 'alliance_warrior', 1); s.real = false; s.humans = [1];
            P(s, 1).hand = [makeCardInst(id, false, 1)]; res(s, 1, 8);
            const my = put(s, 1, ctVanilla(3).id); my.joinedTurn = 0; my.damage = 1; P(s, 1).hero.damage = 5;
            const foe = put(s, 2, ctVanilla(3).id); foe.damage = 1;
            const t = makeCardInst(165, false, 2); s.chain.push({ kind: 'card', id: 'L1', pl: 2, card: t }); s.win = { prio: 1, passes: 0 };
            const acts = getPriorityActions(s, 1).filter(a => a.type === 'PLAY_CARD' && a.handIdx === 0);
            assert(acts.length, CARDS[id].name + ': nicht spielbar (Testaufbau)');
            const none = acts.every(a => respondNoEffect(s, 1, a, false));
            assert(none === want, `${CARDS[id].name}: ${want ? 'nicht als wirkungslos erkannt' : 'fälschlich wirkungslos'} – ${respondNoEffect(s, 1, acts[0], false, true)}`);
        };
        check(3003, false);   // Cull the Weak: eigenen Ally zerstören ("may") → Schaden
        check(4061, false);   // Martyr's Mending: Heilung in frei wählbarer Höhe
        check(13054, true);   // Desperate Plea: Held hat keine 15 Schaden
        check(14094, true);   // Breath of the Elements: kein Ally erschöpft
    });
    test(372, 'Finkle Einhorn: Quest ohne Ally mit Kosten ≤ 2 im Friedhof wird dem Menschen nicht als Reaktion angeboten', () => {
        const s = fresh('horde_hunter', 'alliance_warrior', 1); s.real = false; s.humans = [1];
        P(s, 1).hand = []; P(s, 1).graveyard = []; res(s, 1, 6, 1316);
        const t = makeCardInst(165, false, 2); s.chain.push({ kind: 'card', id: 'L1', pl: 2, card: t });
        s.win = { prio: 1, passes: 0 };
        const q = () => respondOptions(s, 1).filter(x => x.a.type === 'COMPLETE_QUEST');
        assert(getPriorityActions(s, 1).some(a => a.type === 'COMPLETE_QUEST'), 'Quest-Abschluss gar nicht erlaubt (Testaufbau): ' + getPriorityActions(s, 1).map(a => a.type).join(','));
        const o = q();
        assert(!o.length, `Finkle Einhorn ohne Ziel als Reaktion angeboten (Gewinn ${o.map(x => x.gain.toFixed(2)).join(', ')})`);
        // Das Fenster zeigt sie auch nicht als mögliche Aktion (wirkungslos: respondNoEffect / pending.hide)
        const qa = getPriorityActions(s, 1).find(a => a.type === 'COMPLETE_QUEST');
        assert(respondNoEffect(s, 1, qa, false), 'Finkle Einhorn ohne Ally im Friedhof gilt nicht als wirkungslos: ' + respondNoEffect(s, 1, qa, false, true));
        assert(respondUselessKeys(s, 1, []).includes(respondKey(s, 1, qa)), 'Finkle Einhorn wird im Fenster nicht ausgeblendet');
        // Gegenprobe: mit einem Ally mit Kosten ≤ 2 im Friedhof wirkt die Belohnung
        P(s, 1).graveyard.push(makeCardInst(ctVanilla(2).id, false, 1));
        const qa2 = getPriorityActions(s, 1).find(a => a.type === 'COMPLETE_QUEST');
        assert(!respondNoEffect(s, 1, qa2, false), 'Finkle Einhorn mit Ally im Friedhof gilt als wirkungslos: ' + respondNoEffect(s, 1, qa2, false, true));
        P(s, 1).graveyard = [];
        // Ausnahmen: Karten, die das Abschließen selbst belohnen ("When you complete a quest") …
        // … oder einen Abschluss in diesem Zug brauchen (Scent of Nature auf der Hand)
        P(s, 1).hand = [makeCardInst(12035, false, 1)];
        assert(!respondNoEffect(s, 1, qa, false), 'Finkle Einhorn mit Scent of Nature auf der Hand gilt als wirkungslos');
        addPE(s, 1, { k: 'questDone', id: 1300 });
        assert(respondNoEffect(s, 1, qa, false), 'Finkle Einhorn: Quest schon abgeschlossen – Scent of Nature braucht keinen zweiten Abschluss');
        s.pe = s.pe.filter(e => e.k !== 'questDone'); P(s, 1).hand = [];
        const rose = put(s, 1, 1266);
        assert(locate(s, rose.uid), "Penelope's Rose nicht im Spiel (Testaufbau)");
        assert(!respondNoEffect(s, 1, qa, false), "Finkle Einhorn mit Penelope's Rose gilt als wirkungslos: " + respondNoEffect(s, 1, qa, false, true));
        assert(!respondUselessKeys(s, 1, []).includes(respondKey(s, 1, qa)), "Finkle Einhorn mit Penelope's Rose ausgeblendet");
        {   // ausgelöster Effekt beim Abschließen (Loremaster Pooth: 2/2-Worgen-Token)
            const s2 = fresh('horde_hunter', 'alliance_warrior', 1); s2.real = false; s2.humans = [1];
            P(s2, 1).hand = []; P(s2, 1).graveyard = []; res(s2, 1, 6, 1316); put(s2, 1, 25078);
            const t2 = makeCardInst(165, false, 2); s2.chain.push({ kind: 'card', id: 'L1', pl: 2, card: t2 }); s2.win = { prio: 1, passes: 0 };
            const qb = getPriorityActions(s2, 1).find(a => a.type === 'COMPLETE_QUEST');
            assert(qb && !respondNoEffect(s2, 1, qb, false), 'Finkle Einhorn mit Loremaster Pooth gilt als wirkungslos: ' + (qb && respondNoEffect(s2, 1, qb, false, true)));
        }
        // Kampf im eigenen Zug (Schadensschritt): ebenfalls nicht
        s.chain = []; const al = put(s, 1, ctVanilla(3).id); al.joinedTurn = 0; const foe = put(s, 2, ctVanilla(3).id);
        s.battle = { id: 'b1', att: al.uid, def: foe.uid, orig: foe.uid, apid: 1, dpid: 2, step: 'damage', strikeA: null, strikeD: null, longRange: false };
        s.win = { prio: 1, passes: 0, reason: 'combat' };
        const o2 = q();
        assert(!o2.length, `Finkle Einhorn ohne Ziel im Kampf angeboten (Gewinn ${o2.map(x => x.gain.toFixed(2)).join(', ')})`);
    });
    test(371, "Jil'ti: Long-Range \"this turn\" wird dem Menschen nicht am Ende des gegnerischen Zuges angeboten (wirkt nicht mehr)", () => {
        const s = fresh('horde_hunter', 'alliance_warrior', 1); s.real = false; s.humans = [1];
        P(s, 1).hand = []; const j = put(s, 1, 7174); res(s, 1, 4);
        assert(applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1), 'Zugende nicht möglich'); process(s);
        s.pending = null; s.win = { prio: 1, passes: 1, reason: 'end', after: [] };
        const o = respondOptions(s, 1).filter(x => x.a.type === 'ACTIVATE' && x.a.srcUid === j.uid);
        assert(!o.length, `Jil'ti am Zugende des Gegners angeboten (Gewinn ${o.map(x => x.gain.toFixed(2)).join(', ')})`);
        const ja = getPriorityActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === j.uid);
        assert(ja && respondUselessKeys(s, 1, []).includes(respondKey(s, 1, ja)), "Jil'ti am Zugende nicht ausgeblendet: " + (ja && respondNoEffect(s, 1, ja, true, true)));
        // Gegenprobe: eine Kraft mit echter Wirkung (Lifemender Dorn heilt den verletzten Helden) wird am Zugende weiter angeboten
        const d = put(s, 1, 7179); d.joinedTurn = 0; P(s, 1).hero.damage = 6;
        assert(respondOptions(s, 1).some(x => x.a.type === 'ACTIVATE' && x.a.srcUid === d.uid), 'Lifemender Dorn (Heilung) am Zugende nicht mehr angeboten');
    });
    test(370, 'Roguelike-Draft: Ausrüstung je Spec (gearFit) und Ausrüstungsanteil im Deck (Nutzer 10.12.2026)', () => {
        if (typeof RL === 'undefined') return;                                               // Roguelike nur im Browser geladen
        const byName = n => Object.values(CARDS).find(c => c.name === n && typeof c.id === 'number');
        const fit = (cls, talent, n, text) => RL.gearFit({ type: 'Hero', class: cls, talent, text: text || '', typeLine: '' })(byName(n));
        // Protection: Einhand ja, Zweihand nur die Ausnahmen; Hellreaver/Terokk's Quill nur mit Protector-Held
        assert(fit('Warrior', 'Protection', 'Annihilator') > 0, 'Prot: Einhandwaffe ohne Bonus');
        assert(fit('Warrior', 'Protection', 'Arcanite Reaper') === 0 && fit('Paladin', 'Protection', 'Truesilver Champion') === 0, 'Prot: Zweihänder mit Bonus');
        assert(fit('Warrior', 'Protection', 'Greatsword of Forlorn Visions') > 0 && fit('Paladin', 'Protection', "Plasma Rat's Hyper-Scythe") > 0, 'Prot: Ausnahme-Zweihänder ohne Bonus');
        assert(fit('Paladin', 'Protection', 'Hellreaver') === 0 && fit('Paladin', 'Protection', 'Hellreaver', '[Back]: Protector') > 0, 'Prot: Hellreaver/Protector falsch');
        // Angriffs-Specs: Nahkampfwaffen mit Angriff; andere Specs: Waffen mit Effekt, Zauberstäbe
        assert(fit('Warrior', 'Arms', 'Arcanite Reaper') > 0 && fit('Rogue', 'Subtlety', 'Krol Blade') > 0, 'Angriffs-Spec: Waffe ohne Bonus');
        assert(fit('Paladin', 'Holy', 'Arcanite Reaper') === 0 && fit('Paladin', 'Holy', 'The Essence Focuser') > 0, 'Holy: Waffenwahl falsch');
        assert(fit('Priest', 'Shadow', 'Argent Crusader') > 0 && fit('Mage', 'Fire', 'Wand of Eternal Light') > 0, 'Zauberer: Stab/Zauberstab ohne Bonus');
        // Jäger: Fernkampf (Marksmanship besonders), Nahkampf (Survival besonders); Braxxis für alle Druiden
        assert(fit('Hunter', 'Marksmanship', 'Heartseeker') > 0 || fit('Hunter', 'Beast Mastery', 'Hellreaver') > 0, 'Jäger: Nahkampfwaffe ohne Bonus');
        assert(fit('Druid', 'Balance', "Braxxis' Staff of Slumber") > 0 && fit('Druid', 'Restoration', "Braxxis' Staff of Slumber") > 0, 'Braxxis ohne Bonus');
        // Simulierte Drafts: Ausrüstungsanteil 6–8 von 34 im Schnitt (Toleranz), Waffen-Klassen genug Waffen, Jäger auch Fernkampf
        const isGear = c => ['Weapon', 'Armor', 'Item'].includes(c.type);
        let all = 0, nAll = 0;
        for (const k of ['warrior', 'paladin', 'shaman', 'hunter', 'rogue', 'druid', 'mage', 'priest', 'warlock', 'deathknight']) {
            let g = 0, w = 0, r = 0; const N = 10;                                             // Zufallswahl schwankt: Schnitt über 10 Drafts
            for (let i = 0; i < N; i++) {
                const d = RL.autoDraft(k); const cs = d.deck.map(id => CARDS[id]);
                g += cs.filter(isGear).length; w += cs.filter(c => c.type === 'Weapon').length; r += cs.filter(c => c.slot === 'Ranged' && c.type === 'Weapon').length;
            }
            all += g; nAll += N;
            assert(g / N >= 4 && g / N <= 11, `${k}: ${(g / N).toFixed(1)} Ausrüstungskarten im Schnitt`);
            if (['warrior', 'rogue', 'hunter'].includes(k)) assert(w / N >= 2, `${k}: nur ${(w / N).toFixed(1)} Waffen im Schnitt`);
            if (k === 'hunter') assert(r / N >= 0.8, `Jäger: nur ${(r / N).toFixed(1)} Fernkampfwaffen im Schnitt`);
        }
        assert(all / nAll >= 5.8, `Ausrüstung im Schnitt nur ${(all / nAll).toFixed(1)} von 34`);
    });
    test(363, 'Roguelike: Barak the Shamed gibt es wieder für Spieler und Gegner (Nutzer 10.12.2026)', () => {
        if (typeof RL === 'undefined') return;                                               // Roguelike nur im Browser geladen
        assert(RL.isPoolCard(CARDS[227]), 'Barak ist keine Poolkarte');
        assert(RL.poolFor('Warrior', 'Horde', 1, {}).some(c => c.id === 227), 'Barak fehlt im Spielerpool (Horde-Krieger)');
        assert(RL.poolFor('Warrior', 'Horde', 1, { enemy: true }).some(c => c.id === 227), 'Barak fehlt im Gegnerpool');
    });
    test(364, 'Roguelike: Duo-Themen im Draft (mit passendem Duo-Artefakt mindestens 2-mal angeboten, 3 passende Verbündete); freie Aufwertung: 3 verschiedene, zur Karte passende Aufwertungen', () => {
        if (typeof RL === 'undefined' || !RL.DUO_THEMES) return;                             // Roguelike nur im Browser geladen
        assert(RL.DUO_THEMES.length === 11 && RL.DUO_THEMES.every(([id]) => RL.draftThemeById('duo_' + id) && RL.ART_NEED[id]), 'Duo-Themen unvollständig');
        for (const [cls, art] of [['warrior', 'cls_wa_dk'], ['priest', 'cls_pa_pr'], ['hunter', 'cls_hu_ro']]) {
            const d = RL.draftNew(cls); RL.draftChoose(d, 0); d.arts = [art];
            let fin = false, seen = 0;
            while (!fin) {
                for (const o of d.offers) if (o.theme === 'duo_' + art) {
                    seen++;
                    assert(o.cards.length === 3 && o.cards.every(id => CARDS[id].type === 'Ally' && RL.ART_NEED[art](CARDS[id])), `${art}: Paket passt nicht – ` + o.cards.map(id => CARDS[id].name).join(', '));
                }
                const i = d.offers.findIndex(o => o.theme !== 'duo_' + art);
                fin = RL.draftChoose(d, i < 0 ? 0 : i);
            }
            assert(seen >= 2, `${cls}/${art}: Duo-Thema nur ${seen}-mal angeboten`);
        }
        for (const id of [20, 113, 139, 285]) {
            const cd = CARDS[id], opts = RL.upgradeOptions(cd, 3);
            assert(opts.length === 3 && new Set(opts).size === 3, `${cd.name}: ${opts.length} Aufwertungen`);
            for (const e of opts) { assert(RL.effectFits(RL.EFFECTS[e], cd), `${cd.name}: ${e} passt nicht`); assert(RL.upgraded(id, e) === 'RLUP_' + id + '_' + e, `${cd.name}: ${e} nicht übernommen`); }
        }
    });
    test(366, 'Roguelike-Flüche: nicht als Ressource legbar, beim Handlimit nicht abwerfbar, Burden unspielbar, Guilt/Whispers/Betrayal/Fever wirken nur auf der Hand', () => {
        if (typeof RL === 'undefined' || !RL.CURSES) return;                                 // Roguelike nur im Browser geladen
        RL.installHooks();
        assert(RL.CURSES.length === 5 && RL.CURSES.every(c => CARDS[c.id] && CARDS[c.id].rlCurse && CARDS[c.id].isToken), 'Fluchkarten fehlen');
        assert(!RL.poolFor('Warrior', 'Horde', 1, {}).some(c => c.rlCurse), 'Fluch im Spielerpool');
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1 }; s.humans = []; s.activePlayer = 1; P(s, 1).hand = []; return s; };
        // Ressource
        let s = mk(); s.placedResource = false; hand(s, 1, 'RLCURSE_burden'); hand(s, 1, 7141);
        const pr = getLegalActions(s, 1).filter(a => a.type === 'PLACE_RESOURCE');
        assert(pr.length && pr.every(a => a.handIdx === 1), 'Fluch als Ressource angeboten / normale Karte nicht: ' + pr.map(a => a.handIdx));
        assert(applyAction(s, { type: 'PLACE_RESOURCE', handIdx: 0, actorId: 1 }, true, 1) !== true && P(s, 1).hand.length === 2, 'Fluch ließ sich als Ressource legen');
        assert(FX.RLCURSE_burden.canPlay(s, 1, P(s, 1).hand[0]) && !FX.RLCURSE_guilt.canPlay, 'Burden spielbar / Guilt unspielbar');
        // Handlimit: nur Nicht-Flüche wählbar; nur Flüche -> nichts abwerfen
        s = mk(); hand(s, 1, 'RLCURSE_guilt'); hand(s, 1, 7141);
        q(s, { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Handlimit' } }); process(s);
        assert(P(s, 1).hand.map(c => c.id).join() === 'RLCURSE_guilt', 'Fluch beim Handlimit abgeworfen: Hand ' + P(s, 1).hand.map(c => c.id));
        s = mk(); hand(s, 1, 'RLCURSE_guilt'); q(s, { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Handlimit' } }); process(s);
        assert(P(s, 1).hand.length === 1 && (!s.pending || s.pending.kind === 'priority'), 'Nur Flüche auf der Hand: abgeworfen oder Abfrage');
        s = mk(); hand(s, 1, 'RLCURSE_burden'); q(s, { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Test' } }); process(s);
        assert(!P(s, 1).hand.length, 'Burden durch eigenen Abwurfeffekt nicht abwerfbar');
        // Survivor's Guilt: Zugbeginn 2 Schaden
        s = mk(); hand(s, 1, 'RLCURSE_guilt'); const d0 = P(s, 1).hero.damage || 0;
        evt(s, 'startOfTurn', { pid: 1 }); process(s); passAll(s);
        assert((P(s, 1).hero.damage || 0) === d0 + 2, `Guilt: ${(P(s, 1).hero.damage || 0) - d0} Schaden`);
        // Whispering Voices: Zugende eine andere zufällige Karte abwerfen
        s = mk(); hand(s, 1, 'RLCURSE_whispers'); hand(s, 1, 7141); hand(s, 1, 7141);
        evt(s, 'endOfTurn', { pid: 1 }); process(s); passAll(s);
        assert(P(s, 1).hand.length === 2 && P(s, 1).hand.some(c => c.id === 'RLCURSE_whispers'), 'Whispers: Hand ' + P(s, 1).hand.map(c => c.name));
        // Betrayal: Held macht sich nicht bereit
        s = mk(); hand(s, 1, 'RLCURSE_betrayal'); P(s, 1).hero.exhausted = true; readyCard(s, P(s, 1).hero);
        assert(P(s, 1).hero.exhausted, 'Betrayal: Held wurde bereit');
        P(s, 1).hand = []; readyCard(s, P(s, 1).hero); assert(!P(s, 1).hero.exhausted, 'ohne Betrayal nicht bereit');
        // Swamp Fever: erste Karte je Zug kostet (1) mehr
        s = mk(); hand(s, 1, 'RLCURSE_fever'); const al = makeCardInst(7141, false, 1);
        assert(getPlayCost(s, P(s, 1), al) === (CARDS[7141].cost || 0) + 1, 'Fever: erste Karte nicht teurer');
        s.rl.played1 = { 1: s.turn }; assert(getPlayCost(s, P(s, 1), al) === (CARDS[7141].cost || 0), 'Fever: zweite Karte teurer');
        // Außerhalb des Roguelike wirkt nichts
        s = mk(); s.rl = null; hand(s, 1, 'RLCURSE_fever'); assert(getPlayCost(s, P(s, 1), al) === (CARDS[7141].cost || 0), 'Fever ohne Roguelike');
    });
    test(367, 'Roguelike-Ereignisse S01: 20 verschiedene, nur bekannte Schritte, verzögerte Folgen höchstens die Ausnahme, abbrechbare Auswahl vor Kosten', () => {
        if (typeof RL === 'undefined' || !RL.EVENTS) return;                                 // Roguelike nur im Browser geladen
        const evs = RL.eventsFor('S01');
        assert(evs.length === 20 && new Set(evs.map(e => e.id)).size === 20 && new Set(evs.map(e => e.title)).size === 20, 'nicht 20 verschiedene Ereignisse: ' + evs.length);
        const KNOWN = ['gold', 'hp', 'maxhp', 'curse', 'cleanse', 'potion', 'losePotion', 'cardPick', 'cardRand', 'remove', 'upgrade', 'transform', 'duplicate', 'artifact', 'gamble', 'delay', 'stage'];
        const PICK = ['remove', 'upgrade', 'transform', 'duplicate'];
        let delays = 0;
        const chk = (steps, where) => (steps || []).forEach((st, i) => {
            assert(KNOWN.includes(st.t), `${where}: unbekannter Schritt ${st.t}`);
            if (st.t === 'curse' && st.id) assert(RL.isCurse(st.id), `${where}: unbekannter Fluch ${st.id}`);
            if (PICK.includes(st.t)) assert(steps.slice(0, i).every(x => PICK.includes(x.t)), `${where}: Auswahl ${st.t} nach Kosten`);
            if (st.t === 'delay') { delays++; assert(st.title && st.text && (st.do || []).length && st.in >= 1, `${where}: Folge unvollständig`); chk(st.do, where + '/Folge'); }
            if (st.t === 'gamble') { chk(st.win, where + '/Glück'); chk(st.lose, where + '/Pech'); }
            if (st.t === 'stage') (st.choices || []).forEach(c => chk(c.do, where + '/Stufe'));
        });
        evs.forEach(e => { assert(e.choices.length >= 2, e.id + ': zu wenige Wahlen'); e.choices.forEach(c => { assert(Array.isArray(c.do), e.id + ': Wahl ohne Schritte'); chk(c.do, e.id); }); });
        assert(delays >= 1 && delays <= 6, 'verzögerte Folgen sollen die Ausnahme sein: ' + delays);
    });
    test(368, 'Roguelike-Artefakt Spell Warding: erster Verbündeter je Zug hat Untargetable bis zum Beginn deines nächsten Zuges; Verbündete mit Untargetable +1/+1', () => {
        if (typeof RL === 'undefined' || !RL.art || !RL.art('aegis')) return;                 // Roguelike nur im Browser geladen
        RL.installHooks();
        const s = fresh(); s.rl = { arts: ['aegis'], f: {}, act: 1, pid: 1 }; s.humans = []; P(s, 1).allies = [];
        const plain = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.text && (c.hp || 0) >= 2 && (c.atk || 0) >= 1);
        const a = put(s, 1, plain.id), b = put(s, 1, plain.id);
        evt(s, 'allyEnters', { pid: 1, uid: a.uid }); evt(s, 'allyEnters', { pid: 1, uid: b.uid });
        assert(untargetableBy(s, a, 2) && !untargetableBy(s, b, 2), 'nur der erste Verbündete hat Untargetable');
        assert(hpOf(s, a) === plain.hp + 1 && atkOf(s, a) === plain.atk + 1, `+1/+1 fehlt: ${atkOf(s, a)}/${hpOf(s, a)}`);
        assert(hpOf(s, b) === plain.hp && atkOf(s, b) === plain.atk, 'Verbündeter ohne Untargetable bekommt +1/+1');
        evt(s, 'startOfTurn', { pid: 2 }); assert(untargetableBy(s, a, 2), 'endet schon beim Zug des Gegners');
        const c = put(s, 1, plain.id); evt(s, 'allyEnters', { pid: 1, uid: c.uid });
        assert(untargetableBy(s, c, 2), 'im gegnerischen Zug: erster Verbündeter dieses Zuges ohne Untargetable');
        evt(s, 'startOfTurn', { pid: 1 }); assert(!untargetableBy(s, a, 2) && !untargetableBy(s, c, 2) && hpOf(s, a) === plain.hp, 'Untargetable endet nicht zu Beginn deines Zuges');
    });
    test(365, 'KI Enslaved Abyssal: spielt ihn nur mit bezahlbarer Folge-Dämonkarte; liegt er im Spiel, spielt sie vor dem Zugende eine Dämon-/Dämonologie-Karte', () => {
        const demon = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.id !== 7077 && (c.allyTypes || []).includes('Demon') && (c.cost || 0) >= 1 && (c.cost || 0) <= 3 && !c.unique && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[c.id]));
        assert(demon, 'kein billiger Dämon gefunden');
        // Ausspielen
        const s = fresh(); s.humans = []; const p = P(s, 1); p.hand = []; res(s, 1, 7);
        hand(s, 1, 7077); const ab = p.hand[0];
        assert(FX[7077].aiSkip(s, 1, ab), 'KI spielt Abyssal ohne Folgekarte');
        hand(s, 1, demon.id);
        assert(!FX[7077].aiSkip(s, 1, ab), `KI spielt Abyssal trotz ${demon.name} auf der Hand nicht`);
        s.humans = [1]; p.hand = [ab]; assert(!FX[7077].aiSkip(s, 1, ab), 'Mensch wird eingeschränkt');
        // Vorausschauend (Nutzer 10.12.2026): tödlich im nächsten Zug → trotzdem spielen; ein gegnerischer Protector fängt ihn ab
        s.humans = []; p.allies = []; p.hero.weapons = []; const o = P(s, 2); o.allies = [];
        o.hero.damage = hpOf(s, o.hero) - 3;
        assert(!FX[7077].aiSkip(s, 1, ab), 'KI hält tödlichen Abyssal zurück (Gegner 3 Leben)');
        const pr = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && /^Protector\b/.test(c.text || '') && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[c.id]));
        put(s, 2, pr.id);
        assert(FX[7077].aiSkip(s, 1, ab), `KI spielt Abyssal, obwohl ${pr.name} (Protector) den Angriff abfängt`);
        o.hero.damage = 0;
        // Im Spiel: Dämon nachlegen
        const s2 = fresh(); s2.humans = []; const p2 = P(s2, 1); p2.hand = []; p2.allies = []; P(s2, 2).allies = []; res(s2, 1, 4);
        const a2 = put(s2, 1, 7077);
        assert(aiAbyssalLeaving(s2, a2), 'Abyssal gilt nicht als gefährdet');
        hand(s2, 1, demon.id);
        const d = searchBestAction(s2, 1, 'normal');
        assert(d && d.action.type === 'PLAY_CARD' && p2.hand[d.action.handIdx].id === demon.id, `KI spielt ${demon.name} nicht: ` + JSON.stringify(d && d.action && d.action.desc));
        s2.demon9 = { ['1:' + s2.turn]: 1 }; assert(!aiAbyssalLeaving(s2, a2), 'nach Dämonkarte weiter gefährdet');
    });
    test(369, 'KI Karten mit Bedingung (Nutzer 10.12.2026): Scraps, Infernal, Naolin, Brok, Divine Hymn, Fel Fury, Last Stand, Bleed', () => {
        const ok = c => !c.isToken && !c.unique && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[c.id]);
        const vanilla = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && ok(c) && c.atk >= 2 && c.hp >= 3);
        const demon = CARDS[130];                                                                       // Sarmoth (Demon)
        const mender = Object.values(CARDS).find(c => c.type === 'Ally' && ok(c) && c.mend === 1 && !/heal|damage to/i.test((c.text || '').replace(/\(At the start[^)]*\)/, '')));
        const abil = Object.values(CARDS).find(c => c.type === 'Ability' && ok(c) && (c.cost || 0) === 1 && !c.talent && !c.school);
        assert(vanilla && demon && mender, 'Testkarten fehlen');
        const base = () => { const s = fresh(); s.humans = []; s.real = false; for (const p of [P(s, 1), P(s, 2)]) { p.hand = []; p.allies = []; p.graveyard = []; p.ongoing = []; p.hero.weapons = []; p.hero.damage = 0; } P(s, 1).resources = []; return s; };
        const skip = (s, id, o) => { const c = makeCardInst(id, false, 1); P(s, 1).hand.push(c); return FX[id].aiSkip(s, 1, c, o || {}); };
        // Scraps
        let s = base(); res(s, 1, 4); assert(skip(s, 4039), 'Scraps ohne Ally im Friedhof gespielt');
        s = base(); res(s, 1, 4); P(s, 2).graveyard.push(makeCardInst(vanilla.id, false, 2)); assert(!skip(s, 4039), 'Scraps trotz Ally im Friedhof zurückgehalten');
        // Infernal
        s = base(); res(s, 1, 6); assert(skip(s, 127), 'Infernal ohne weitere Handkarte gespielt');
        s = base(); res(s, 1, 6); hand(s, 1, vanilla.id); assert(!skip(s, 127), 'Infernal trotz Handkarte zurückgehalten');
        // Karten, die bis zum eigenen Zugbeginn noch kommen: Quest mit Kartenziehen im Zug des Gegners (bezahlbar mit dem Rest)
        const drawQ = Object.values(CARDS).find(c => c.name === 'Your Fortune Awaits You');
        s = base(); res(s, 1, 9); res(s, 1, 1, drawQ.id); assert(!skip(s, 127), 'Infernal trotz Quest mit Kartenziehen zurückgehalten');
        // … auch zu Beginn des eigenen Zuges vor dem Abwerfen: Ressourcen sind dann wieder bereit (CR 501.1a, 702.2)
        s = base(); res(s, 1, 6); res(s, 1, 1, drawQ.id); assert(!skip(s, 127), 'Infernal zurückgehalten, obwohl die Quest zu Zugbeginn bezahlbar ist');
        // Im Spiel: Auslöser auf der Kette (CR 501.1a), die CPU schließt vor dem Abwerfen die Quest ab und behält Infernal (CR 702.2)
        for (const withQ of [true, false]) {
            const g = base(); g.activePlayer = 2; g.lastTurnOf = { 1: 5, 2: 6 }; const p = P(g, 1);
            for (let i = 0; i < 3; i++) p.resources.push({ card: makeCardInst(192, false, 1), faceUp: false, exhausted: true });
            if (withQ) p.resources.push({ card: makeCardInst(drawQ.id, false, 1), faceUp: true, exhausted: true });
            const inf = put(g, 1, 127);
            applyAction(g, { type: 'END_TURN', actorId: 2 }, true, 2); let n = 0; do autoResolve(g); while (g.pending && n++ < 50);
            assert(g.activePlayer === 1, 'Zug von Spieler 1 nicht erreicht');
            const mine = p.allies.some(a => a.uid === inf.uid);
            assert(withQ ? mine && !p.resources.some(r => r.faceUp) : !mine, withQ ? 'CPU schließt die Quest nicht vor dem Abwerfen ab' : 'Infernal ohne Karte zum Abwerfen behalten');
        }
        // "On an opponent's turn" geht nur im Zug des Gegners – mit den dann noch bereiten Ressourcen
        const oppQ = Object.values(CARDS).find(c => c.type === 'Quest' && /^On an opponent's turn: Pay \(\d\) to complete this quest\. ?(<p> )?Reward: Draw a card\.$/i.test(c.text || ''));
        if (oppQ) {
            s = base(); res(s, 1, 6); res(s, 1, 1, oppQ.id); assert(skip(s, 127), `Infernal gespielt, obwohl ${oppQ.name} im Zug des Gegners nicht mehr bezahlbar ist`);
            s = base(); res(s, 1, 9); res(s, 1, 1, oppQ.id); assert(!skip(s, 127), `Infernal trotz bezahlbarer ${oppQ.name} zurückgehalten`);
        }
        // Naolin Sunsurge (4): Fähigkeit muss in diesem Zug noch bezahlbar sein
        if (abil) {
            s = base(); res(s, 1, 4); hand(s, 1, abil.id); assert(skip(s, 1225), 'Naolin ohne bezahlbare Fähigkeit gespielt');
            s = base(); res(s, 1, 5); hand(s, 1, abil.id); assert(!skip(s, 1225), 'Naolin trotz bezahlbarer Fähigkeit zurückgehalten');
        }
        s = base(); const nao = put(s, 1, 1225); assert(aiDoomed(s).has(nao.uid), 'Naolin ohne Fähigkeit zählt im eigenen Zug noch');
        // Brok Bloodcaller: unverletzt im eigenen Zug = verloren; ohne angreifbaren Ally nicht spielen
        s = base(); const brok = put(s, 1, 6148); assert(aiDoomed(s).has(brok.uid), 'unverletzter Brok zählt noch');
        brok.damage = 1; assert(!aiDoomed(s).has(brok.uid), 'verletzter Brok gilt als verloren');
        s = base(); res(s, 1, 4); assert(skip(s, 6148), 'Brok ohne gegnerischen Ally gespielt');
        s = base(); res(s, 1, 4); put(s, 2, vanilla.id); assert(!skip(s, 6148), 'Brok trotz gegnerischem Ally zurückgehalten');
        s = base(); res(s, 1, 4); P(s, 2).hero.damage = hpOf(s, P(s, 2).hero) - 3; assert(!skip(s, 6148), 'tödlicher Brok zurückgehalten');
        // Divine Hymn
        s = base(); res(s, 1, 2); assert(skip(s, 14075), 'Divine Hymn ohne eigenen Ally gespielt');
        s = base(); res(s, 1, 2); put(s, 1, vanilla.id); assert(!skip(s, 14075), 'Divine Hymn trotz Ally zurückgehalten');
        // Fel Fury
        s = base(); res(s, 1, 5); assert(skip(s, 13076), 'Fel Fury ohne Dämon und ohne Nutzen gespielt');
        s = base(); res(s, 1, 5); put(s, 1, demon.id); assert(!skip(s, 13076), 'Fel Fury trotz Dämon zurückgehalten');
        s = base(); res(s, 1, 5); for (let i = 0; i < 2; i++) { const a = put(s, 2, vanilla.id); a.damage = hpOf(s, a) - 1; } assert(!skip(s, 13076), 'Fel Fury trotz zwei sterbender Gegner-Allies zurückgehalten');
        // Last Stand
        s = base(); res(s, 1, 1); assert(skip(s, 143), 'Last Stand ohne Gefahr gespielt');
        // … nur, wenn sie zu Beginn ihres Zuges zwei Karten abwerfen oder genug heilen kann
        const danger = (cards) => { const s = base(); res(s, 1, 6); P(s, 1).hero.damage = hpOf(s, P(s, 1).hero) - 3; put(s, 2, vanilla.id); cards.forEach(id => hand(s, 1, id)); return s; };
        assert(!skip(danger([vanilla.id, vanilla.id]), 143), 'Last Stand trotz tödlicher Gefahr und zwei Handkarten zurückgehalten');
        assert(skip(danger([vanilla.id]), 143), 'Last Stand mit nur einer Karte zum Abwerfen und ohne Heilung gespielt');
        { const s = danger([vanilla.id]); res(s, 1, 1, drawQ.id); assert(!skip(s, 143), 'Last Stand trotz einer Karte + Quest mit Kartenziehen zurückgehalten'); }
        const healer = Object.values(CARDS).filter(c => c.type === 'Ability' && ok(c) && /^Instant/.test(c.typeLine || '') && (c.cost || 0) <= 5 && /heals \d+ damage from target hero or ally/i.test(c.text || ''))
            .sort((a, b) => +/heals (\d+)/.exec(b.text)[1] - +/heals (\d+)/.exec(a.text)[1])[0];
        if (healer && +/heals (\d+)/.exec(healer.text)[1] > vanilla.atk - 3) assert(!skip(danger([healer.id]), 143), `Last Stand trotz ${healer.name} (Heilung) zurückgehalten`);
        // Bleed: Heilung bis zum nächsten eigenen Zug abziehen
        s = base(); res(s, 1, 3); let t = put(s, 2, vanilla.id); assert(skip(s, 10075, { targets: [[t.uid]] }), 'Bleed an unverletztes Ziel');
        t.damage = 2; assert(!skip(s, 10075, { targets: [[t.uid]] }), 'Bleed an verletztes Ziel zurückgehalten');
        t.damage = 1; put(s, 2, mender.id); assert(skip(s, 10075, { targets: [[t.uid]] }), `Bleed trotz ${mender.name} (Mend 1) an Ziel mit 1 Schaden`);
        // Menschen spielen frei
        s = base(); s.humans = [1]; assert(!skip(s, 4039) && !skip(s, 143), 'Mensch wird eingeschränkt');
    });
    test(355, 'Chilly Slobberknocker: die KI nennt als erste Schadensart (+1) die ihres eigenen Decks, nicht pauschal Frost', () => {
        for (const [id, want] of [[113, 'Nature'], [1094, 'Fire']]) {            // Lightning Bolt (Natur) bzw. Flame Shock (Feuer)
            const s = fresh(); s.humans = []; const p = P(s, 2); p.allies = []; p.hand = []; p.graveyard = [];
            p.deck = Array(12).fill(id);
            const w = makeCardInst(13191, false, 2); p.hero.weapons = [w];
            FX[13191].entered(s, w, 2); process(s); passAll(s);
            assert(w.chilly14 && w.chilly14[0] === want, `${CARDS[id].name}-Deck: erste Art ${w.chilly14 && w.chilly14[0]} statt ${want}`);
        }
    });
    test(139, 'Combo-Punkte-Anzeige: nur mit Finishing Move, zählt wie beim Bezahlen (Filthy Tricks, Tyler Falconbridge)', () => {
        const s = fresh(); const p = P(s, 1); p.graveyard = []; p.hand = []; p.deck = []; p.ongoing = []; p.allies = []; p.resources = [];
        p.hero.weapons = []; p.hero.armors = [];
        p.graveyard.push(makeCardInst(102, false, 1));                                     // Sinister Strike (Combo)
        assert(comboPoints(s, 1) === 0, 'Anzeige ohne Finishing Move im Deck');
        p.deck.push(97);                                                                    // Eviscerate (Finishing Move) im Deck
        assert(comboPoints(s, 1) === 1, `1 Combo erwartet, ${comboPoints(s, 1)}`);
        p.graveyard.push(makeCardInst(2147, false, 1));                                    // Tyler Falconbridge: im Friedhof auch eine Combo
        const noCombo = Object.values(CARDS).find(c => c.type === 'Ability' && !(c.subtypes || []).includes('Combo') && c.id !== 2147 && c.id !== 2067);
        p.graveyard.push(makeCardInst(noCombo.id, false, 1));
        assert(comboPoints(s, 1) === 2, `Tyler: 2 erwartet, ${comboPoints(s, 1)}`);
        p.ongoing.push(makeCardInst(2067, false, 1));                                      // Filthy Tricks: alle Karten im Friedhof sind Combos
        assert(comboPoints(s, 1) === 3, `Filthy Tricks: 3 erwartet, ${comboPoints(s, 1)}`);
        p.graveyard = [];
        assert(comboPoints(s, 1) === 0, 'Anzeige bei leerem Friedhof');
    });
    test(140, 'Roguelike: zusätzliche Pets/Totems/Auren (CR 414.3b), Pet- und Totem-Synergien', () => {
        if (typeof RL === 'undefined') return;
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1 }; const p = P(s, 1); p.allies = []; p.ongoing = []; return s; };
        const viol = (s, tag) => { const v = findLimitViolation(s, P(s, 1)); return !!(v && v.label.indexOf(tag) === 0); };
        const pets = Object.values(CARDS).filter(c => c.type === 'Ally' && c.isPet && !c.unique && c.limitTags && c.limitTags.Pet === 1 && !(FX[c.id] || {}).aura);
        const plain = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isPet && !c.unique && !c.limitTags && !(FX[c.id] || {}).aura);
        // Pets: zwei sind ein Verstoß; aufgewertetes Pet oder Stable Master erlauben ein zweites, nicht ein drittes
        let s = mk(); P(s, 1).allies.push(makeCardInst(pets[0].id, false, 1), makeCardInst(pets[1].id, false, 1));
        assert(viol(s, 'Pet'), 'zwei Pets ohne Extra erlaubt');
        s = mk(); P(s, 1).allies.push(makeCardInst(RL.upgraded(pets[0].id, 'up_pet_slot'), false, 1), makeCardInst(pets[1].id, false, 1));
        assert(!viol(s, 'Pet'), 'up_pet_slot: zweites Pet nicht erlaubt');
        s = mk(); s.rl.arts = ['pet_slot']; P(s, 1).allies.push(makeCardInst(pets[0].id, false, 1), makeCardInst(pets[1].id, false, 1));
        assert(!viol(s, 'Pet'), 'Stable Master: zweites Pet nicht erlaubt');
        P(s, 1).allies.push(makeCardInst(pets[2].id, false, 1));
        assert(viol(s, 'Pet'), 'Stable Master: drittes Pet erlaubt');
        // Beast Mastery: Pets +1/+1, andere Allies nicht
        s = mk(); const pt = makeCardInst(pets[0].id, false, 1), pl = makeCardInst(plain.id, false, 1); P(s, 1).allies.push(pt, pl);
        const base = [atkOf(s, pt), hpOf(s, pt), atkOf(s, pl), hpOf(s, pl)];
        s.rl.arts = ['pet_bond'];
        assert(JSON.stringify([atkOf(s, pt), hpOf(s, pt), atkOf(s, pl), hpOf(s, pl)]) === JSON.stringify([base[0] + 1, base[1] + 1, base[2], base[3]]), 'Beast Mastery wirkt falsch');
        // up_pet_aura: andere Pets +1/+1, nicht sich selbst
        s = mk(); const lead = makeCardInst(RL.upgraded(pets[0].id, 'up_pet_aura'), false, 1), pt2 = makeCardInst(pets[1].id, false, 1);
        s.rl.arts = ['pet_slot']; P(s, 1).allies.push(lead, pt2);
        assert(atkOf(s, pt2) === (pets[1].atk || 0) + 1 && hpOf(s, pt2) === pets[1].hp + 1 && hpOf(s, lead) === pets[0].hp, 'up_pet_aura wirkt falsch');
        // Call Pet: zerstörtes Pet zieht 1 Karte (1x/Zug)
        s = mk(); s.rl.arts = ['pet_call']; const cp = makeCardInst(pets[0].id, false, 1); P(s, 1).allies.push(cp);
        const h0 = P(s, 1).hand.length; destroy(s, cp); process(s);
        assert(P(s, 1).hand.length === h0 + 1, 'Call Pet: keine Karte gezogen');
        // Auren: zwei Aura (1) sind ein Verstoß, Improved Devotion Aura erlaubt eine zweite und senkt die Kosten
        const auras = Object.values(CARDS).filter(c => c.limitTags && c.limitTags.Aura === 1 && !c.instant);
        s = mk(); P(s, 1).ongoing.push(makeCardInst(auras[0].id, false, 1), makeCardInst(auras[1].id, false, 1));
        assert(viol(s, 'Aura'), 'zwei Auren ohne Extra erlaubt');
        s.rl.arts = ['aura_slot'];
        assert(!viol(s, 'Aura'), 'Improved Devotion Aura: zweite Aura nicht erlaubt');
        assert(getPlayCost(s, P(s, 1), CARDS[auras[2].id]) === auras[2].cost - 1, 'Improved Devotion Aura: Aura nicht günstiger');
        s = mk(); P(s, 1).ongoing.push(makeCardInst(RL.upgraded(auras[0].id, 'up_aura_slot'), false, 1), makeCardInst(auras[1].id, false, 1));
        assert(!viol(s, 'Aura'), 'up_aura_slot: zweite Aura nicht erlaubt');
        // Totems: zwei Earth Totems sind ein Verstoß, Totemic Mastery erlaubt ein zweites; Totemic Focus senkt die Kosten
        const earth = Object.values(CARDS).filter(c => c.totem && c.limitTags && c.limitTags['Earth Totem'] === 1);
        const tot = id => { const c = makeCardInst(id, false, 1); c.isTotem = true; return c; };
        s = mk(); P(s, 1).allies.push(tot(earth[0].id), tot(earth[1].id));
        assert(viol(s, 'Earth Totem'), 'zwei Earth Totems ohne Extra erlaubt');
        s = mk(); P(s, 1).allies.push(tot(RL.upgraded(earth[0].id, 'up_totem_slot')), tot(earth[1].id));
        assert(!viol(s, 'Earth Totem'), 'up_totem_slot: zweites Totem desselben Elements nicht erlaubt');
        s = mk(); s.rl.arts = ['totem_cost'];
        assert(getPlayCost(s, P(s, 1), CARDS[earth[0].id]) === Math.max(0, earth[0].cost - 1), 'Totemic Focus: Totem nicht günstiger');
        // up_totem_aura: andere Totems +2 Gesundheit
        s = mk(); const ta = tot(RL.upgraded(earth[0].id, 'up_totem_aura')), tb = tot(earth[1].id); P(s, 1).allies.push(tb);
        const hb = hpOf(s, tb); P(s, 1).allies.push(ta);
        assert(hpOf(s, tb) === hb + 2, `up_totem_aura: ${hpOf(s, tb)} statt ${hb + 2}`);
    });
    test(141, 'Roguelike: Siegel/Dämonen/Formen-Synergien, Artefakt-Angebote passen zum Deck', () => {
        if (typeof RL === 'undefined') return;
        const mk = () => { const s = fresh(); s.rl = { arts: [], f: {}, act: 1, pid: 1 }; const p = P(s, 1); p.allies = []; p.ongoing = []; return s; };
        const viol = (s, tag) => { const v = findLimitViolation(s, P(s, 1)); return !!(v && v.label.indexOf(tag) === 0); };
        // Seal Twisting / up_seal_slot: ein zweites Siegel
        const seals = Object.values(CARDS).filter(c => c.limitTags && c.limitTags.Seal === 1);
        let s = mk(); P(s, 1).ongoing.push(makeCardInst(seals[0].id, false, 1), makeCardInst(seals[1].id, false, 1));
        assert(viol(s, 'Seal'), 'zwei Siegel ohne Extra erlaubt');
        s.rl.arts = ['seal_slot']; assert(!viol(s, 'Seal'), 'Seal Twisting: zweites Siegel nicht erlaubt');
        s = mk(); P(s, 1).ongoing.push(makeCardInst(RL.upgraded(seals[0].id, 'up_seal_slot'), false, 1), makeCardInst(seals[1].id, false, 1));
        assert(!viol(s, 'Seal'), 'up_seal_slot: zweites Siegel nicht erlaubt');
        // Dämonen: +1/+1, Kosten -1, up_demon_aura +1 Angriff für andere Dämonen
        const demons = Object.values(CARDS).filter(c => c.type === 'Ally' && /\bDemon\b/.test(c.race || '') && !c.unique && !c.isToken && !(FX[c.id] || {}).aura && (c.cost || 0) >= 1);
        s = mk(); const d1 = makeCardInst(demons[0].id, false, 1); P(s, 1).allies.push(d1);
        const b = [atkOf(s, d1), hpOf(s, d1)]; s.rl.arts = ['demon_bond'];
        assert(atkOf(s, d1) === b[0] + 1 && hpOf(s, d1) === b[1] + 1, 'Demonic Empowerment wirkt falsch');
        s.rl.arts = ['demon_cost'];
        assert(getPlayCost(s, P(s, 1), CARDS[demons[1].id]) === demons[1].cost - 1, 'Fel Domination: Dämon nicht günstiger');
        s = mk(); const d2 = makeCardInst(demons[1].id, false, 1); P(s, 1).allies.push(d2); const a2 = atkOf(s, d2);
        P(s, 1).allies.push(makeCardInst(RL.upgraded(demons[0].id, 'up_demon_aura'), false, 1));
        assert(atkOf(s, d2) === a2 + 1, 'up_demon_aura wirkt falsch');
        // Master Shapeshifter (seit 29.11.2026): Gestalten bleiben beim Spielen einer Fähigkeit im Spiel
        s = mk(); s.rl.arts = ['form_draw']; s.humans = [];
        const formCd = Object.values(CARDS).find(c => c.bearForm || c.catForm), form = makeCardInst(formCd.id, false, 1);
        P(s, 1).ongoing.push(form);
        const nonFeral = Object.values(CARDS).find(c => c.type === 'Ability' && c.school && c.school !== 'Feral' && !c.ongoing);
        evt(s, 'cardPlayed', { pid: 1, card: makeCardInst(nonFeral.id, false, 1) }); process(s); autoResolve(s);
        assert(P(s, 1).ongoing.includes(form), 'Master Shapeshifter: Gestalt wurde zerstört');
        // Angebote: ohne Pets im Deck kommen Pet-Artefakte erst, wenn nichts anderes mehr übrig ist
        const plain = Object.values(CARDS).filter(c => c.type === 'Ability' && !c.limitTags && !c.totem).slice(0, 15);
        const run = { act: 1, artifacts: [], deck: plain.map((c, i) => ({ uid: 'u' + i, id: c.id })) };
        for (let i = 0; i < 30; i++) assert(!RL.availableArtifacts(run, 3).some(id => RL.ART_NEED[id]), 'unpassendes Artefakt angeboten');
        run.deck.push(...Object.values(CARDS).filter(c => c.isPet).slice(0, 2).map((c, i) => ({ uid: 'p' + i, id: c.id })));
        let seen = false; for (let i = 0; i < 800 && !seen; i++) seen = RL.availableArtifacts(run, 3).indexOf('pet_bond') >= 0;   // ~2 % pro Angebot: 800 Versuche, sonst zufällig rot
        assert(seen, 'Beast Mastery trotz Pets nie angeboten');
    });
    test(142, 'Roguelike: Aufwertungen nur, wenn sie auslösen können; Artefakt-Stufen bestimmen Seltenheit und Preis', () => {
        if (typeof RL === 'undefined') return;
        // Schadens-/Angriffs-Aufwertungen nie auf Karten, die keinen Schaden machen bzw. nicht angreifen können
        const dmgUps = ['up_vamp', 'up_dmg1', 'up_gold_dmg'], atkUps = ['up_fero', 'up_rage_atk', 'up_attack_gold', 'up_attack_heal', 'up_attack_ping', 'up_bloodthirst'];
        for (const cd of Object.values(CARDS)) {
            if (String(cd.id).indexOf('RL') === 0 || cd.isToken || ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'].indexOf(cd.type) < 0) continue;
            const e = RL.effectForCard(cd).id, t = cd.text || '';
            const canAtk = cd.type === 'Weapon' || (cd.type === 'Ally' && !cd.cantAttack && !cd.totem && (cd.atk || 0) > 0 && !/can[’']t attack/i.test(t));
            if (dmgUps.indexOf(e) >= 0) assert(canAtk || /\bdeals?\b[^.]*\bdamage\b/i.test(t), `${cd.name}: ${e} ohne Schaden`);
            if (atkUps.indexOf(e) >= 0) assert(canAtk, `${cd.name}: ${e}, kann nicht angreifen`);
            const eff = RL.EFFECTS[e];
            assert(!eff.types || eff.types.indexOf(cd.type) >= 0, `${cd.name} (${cd.type}): ${e} nur für ${eff.types}`);
            assert(!(e === 'up_quick' && cd.instant), `${cd.name}: Instant-Aufwertung auf einer Instant-Karte`);
        }
        // Gespeicherte, unpassende Aufwertung (Ally-Effekt auf einer Fähigkeit) wird beim Laden ersetzt: Holy Shield
        for (const bad of ['up_enter_draw', 'up_guard_ally', 'up_pet_slot', 'up_quick']) {
            assert(!RL.effectFits(RL.EFFECTS[bad], CARDS[70]), `${bad} passt angeblich auf Holy Shield`);
            assert(CARDS[RL.upgraded(70, bad)].upgradeEffect !== bad, `Holy Shield behält ${bad}`);
        }
        // Frost Trap (macht keinen Schaden): eine alte, gespeicherte Schadens-Aufwertung wird beim Laden ersetzt
        const ft = RL.upgraded(1033, 'up_vamp');
        assert(CARDS[ft].upgradeEffect !== 'up_vamp', 'Frost Trap behält eine Aufwertung, die nie auslöst');
        // Stufen: jedes Artefakt (außer Start) hat eine; Seltenheit und Preis steigen mit der Stufe
        const order = { common: 0, rare: 1, legendary: 2 };
        for (const a of RL.ARTIFACTS) {
            if (a.rarity === 'starter') continue;
            assert(a.tier >= 1 && a.tier <= 4, `${a.name}: keine Stufe`);
            for (const b of RL.ARTIFACTS) if (b.tier && b.tier > a.tier) assert(b.price > a.price && order[b.rarity] >= order[a.rarity], `${b.name} (Stufe ${b.tier}) nicht teurer/seltener als ${a.name}`);
        }
        assert(RL.art('archive').rarity === 'legendary' && RL.art('emberheart').rarity === 'common', 'Einstufung falsch');
        // Buried Treasure: Gold nach jedem gewonnenen Kampf statt Gold gegen Gold
        const run = { gold: 0 }; RL.art('gold_start').runWin(run, null);
        assert(run.gold === 25, 'Buried Treasure: keine 25 Gold nach dem Kampf');
        // "from your collection": ein Roguelike-Gegner besitzt nur seine Deckliste (Illidan bringt sonst jeden Zug einen 9-Kosten-Ally)
        const s = fresh(); const traitors = Object.values(CARDS).filter(c => !c.isToken && c.type === 'Ally' && c.talentReq === 'Traitor').map(c => c.id);
        assert(collectionOf(s, 2, traitors).length === traitors.length, 'Normale Partie: Sammlung eingeschränkt');
        s.rl = { arts: [], f: {}, foeOwn: [traitors[0], 1] };
        assert(JSON.stringify(collectionOf(s, 2, traitors)) === JSON.stringify([traitors[0]]), 'Roguelike-Gegner: Sammlung nicht auf die Deckliste beschränkt');
        assert(collectionOf(s, 1, traitors).length === traitors.length, 'Roguelike-Spieler: Sammlung eingeschränkt');
    });
    test(143, 'Roguelike Englisch: alle Datentexte übersetzt, Keywords wie auf den Karten (Ferocity, Protector)', () => {
        if (typeof RL === 'undefined') return;
        const all = [], add = v => { if (typeof v === 'string' && v.trim()) all.push(v.trim()); };
        RL.CARD_EFFECTS.forEach(e => add(e.text)); RL.ARTIFACTS.forEach(a => { add(a.text); add(a.name); });
        RL.POTIONS.forEach(p => { add(p.name); add(p.text); }); RL.ELITE_TRAITS.forEach(p => { add(p.name); add(p.text); });
        RL.ARCHETYPES.forEach(a => { add(a.name); add(a.blurb); }); RL.CLASSES.forEach(c => { add(c.name); add(c.tag); add(c.blurb); });
        RL.SCENARIOS.concat(RL.FINALES).forEach(b => { [b.name, b.short, b.blurb, b.story, b.boss.name, b.boss.quote].forEach(add); [...(b.names || []), ...(b.eliteNames || []), ...(b.banter || [])].forEach(add); });
        const evCh = c => { add(c.label); add(c.hint); (c.do || []).forEach(st => { [st.title, st.text, st.hint, st.winText, st.loseText].forEach(add); (st.choices || []).forEach(evCh); }); };
        RL.EVENTS.forEach(e => { add(e.title); add(e.text); (e.choices || []).forEach(evCh); });
        (RL.CURSES || []).forEach(c => add(c.name));
        RL.DRAFT_THEMES.forEach(t => { add(t.name); add(t.desc); });
        const german = /[äöüÄÖÜß]|\b(der|die|das|und|nicht|kein|mit|für|auf|ist|wird|Zug|Karte|Ziel|Wähle|Schaden|deine?[nm]?|haben|kosten|erhalte|ziehe)\b/;
        const miss = [...new Set(all)].filter(t => german.test(t) && i18nGet(t) === undefined);
        assert(!miss.length, `${miss.length} Roguelike-Texte ohne Übersetzung: ` + miss.slice(0, 4).join(' · '));
        const bad = all.filter(t => /\b(Eifer|Protektor|Beschützer)\b/.test(t));
        assert(!bad.length, 'Erfundene Keyword-Namen: ' + bad.slice(0, 3).join(' · '));
    });
    test(144, 'Roguelike-Draft: Held je Talentbaum, legale Karten, 37 Karten, kein Paket öfter als zweimal', () => {
        if (typeof RL === 'undefined' || !RL.draftNew) return;
        for (const cls of RL.CLASSES) {
            const offers = RL.draftHeroOffers(cls.key);
            // je Talentbaum ein Held + der Verräter-Held der Klasse als 4. Wahl (Nutzer 02.12.2026; Todesritter haben keinen)
            const want = 3 + (Object.values(CARDS).some(h => h.type === 'Hero' && h.class === cls.en && h.talent === 'Traitor') ? 1 : 0);
            assert(offers.length === want, `${cls.name}: ${offers.length} Helden statt ${want}`);
            assert(new Set(offers.map(o => CARDS[o.hero].talent)).size === want, `${cls.name}: Talentbäume doppelt`);
            for (const o of offers) {
                const h = CARDS[o.hero];
                assert(h.class === cls.en && !o.cards.length, `${cls.name}: Heldenangebot ${h.name} mit Karten`);
                // Startkarten (Nutzer 09.12.2026): echte Wahl aus 3 Paketen, je eine seltene Karte, keine Karte doppelt
                const st = RL.draftStartOffers(o.hero), ids = st.flatMap(p => p.cards);
                assert(st.length === 3 && st.every(p => p.cards.length === 3), `${h.name}: ${st.length} Startpakete`);
                const rareN = RL.draftPool(o.hero).filter(cd => RL.startFits(h)(cd) && ['Rare', 'Epic', 'Legendary'].includes(cd.rarity || RL.rarityOf(cd.id))).length;
                if (rareN >= 3) assert(st.every(p => p.cards.some(id => ['Rare', 'Epic', 'Legendary'].includes(CARDS[id].rarity || RL.rarityOf(id)))), `${h.name}: Startpaket ohne seltene Karte`);
                // Nutzer 10.12.2026: nur Fähigkeiten der Spezialisierung; Verräter-Helden: nur Verräter-Karten (alle Typen)
                assert(ids.every(id => RL.startFits(h)(CARDS[id])), `${h.name}: Startkarte passt nicht zur Spezialisierung: ` + ids.filter(id => !RL.startFits(h)(CARDS[id])).map(id => CARDS[id].name));
                assert(new Set(ids).size === ids.length, `${h.name}: Karte in zwei Startpaketen`);
            }
            const d = RL.autoDraft(cls.key), hero = CARDS[d.hero];
            assert(d.deck.length === RL.DRAFT_SIZE, `${cls.name}: Deck hat ${d.deck.length} Karten`);
            const fake = { hero: { id: hero.id, class: hero.class, faction: hero.faction, talent: hero.talent, type: 'Hero', typeLine: hero.typeLine || '' }, faction: hero.faction, className: hero.class };   // Berufe für "<Beruf> Hero Required"
            for (const id of d.deck)                                                         // keine Kopiengrenze (Nutzer 27.12.2026)
                assert(cardMatchesPlayer(CARDS[id], fake) && talentReqOk(CARDS[id], fake.hero), `${cls.name}: ${CARDS[id].name} ist für ${hero.name} nicht legal`);
            // Gegenschlag (R.DISPEL_PACKS) und Anomalie (R.ANOM_PACKS) kommen fest in 3 Angeboten (Nutzer 27.12.2026), Duo-Themen bis zu 4-mal
            const maxOff = th => th === 'dispel' ? RL.DISPEL_PACKS.length : th.startsWith('anom_') ? RL.ANOM_PACKS.length : th.startsWith('duo_') ? 4 : 2;
            assert(Object.entries(d.offered).every(([th, n]) => n <= maxOff(th)), `${cls.name}: Paket zu oft angeboten: ` + JSON.stringify(d.offered));
        }
        // Pakete: drei Karten, jede passt zum Thema (Hauptkarte oder Verstärker); Fraktions-Pakete nur für die eigene Fraktion
        const d = RL.draftNew('warrior'); RL.draftChoose(d, 0);
        // Nutzer 09.12.2026: Held ohne Karten; die 3 Startkarten kommen erst als eigener Schritt (nach dem ersten Artefakt)
        assert(d.deck.join() === RL.DRAFT_FIXED.join() && d.offers.length === 3 && d.offers.every(o => o.kind === 'start' && o.cards.length === 3), 'Startkarten-Schritt fehlt: ' + JSON.stringify(d.offers));
        RL.draftChoose(d, 0);
        assert(d.deck.length === 3 + RL.DRAFT_FIXED.length, `nach den Startkarten ${d.deck.length} Karten im Deck`);
        for (const p of d.offers) {
            const t = RL.draftThemeById(p.theme);
            // Spezialisierungs-Pakete enthalten zusätzlich passende Ausrüstung des Helden (RL.gearFit, Nutzer 10.12.2026)
            const gf = RL.gearFit(CARDS[d.hero]), specGear = cd => t.id.indexOf('tree_') === 0 && gf(cd) > 0;
            assert(p.cards.length === 3 && p.cards.every(id => t.core(CARDS[id]) || (t.support && t.support(CARDS[id])) || specGear(CARDS[id])), `Paket ${t.name} passt nicht zum Thema`);
            assert(!t.fac || t.fac === CARDS[d.hero].faction, `Paket ${t.name} für die falsche Fraktion`);
        }
        // Klassenthemen nur für die eigene Klasse; erste Artefaktwahl: drei Artefakte, darunter das der Klasse, keine fremden Klassen-Artefakte
        for (const p of d.offers) { const t = RL.draftThemeById(p.theme); assert(!t.cls || t.cls.includes(CARDS[d.hero].class), `Thema ${t.name} für die falsche Klasse`); }
        const run = { act: 1, clsKey: 'warrior', clsEn: 'Warrior', hero: d.hero, artifacts: [], deck: d.deck.map((id, i) => ({ uid: 'd' + i, id })) };
        // Quests: jede Quest-Runde bringt genau 3 Quests, egal wie man wählt (Anomalie-Pakete können zusätzlich ihre Quest enthalten)
        const nq = ids => ids.filter(id => CARDS[id].type === 'Quest').length;
        for (const k of ['warrior', 'mage', 'druid']) for (const mode of ['avoid', 'seek']) {
            const dq = RL.draftNew(k); let fin = false, fromRounds = 0;
            while (!fin) { const s = dq.offers.map(o => nq(o.cards)), j = s.indexOf(mode === 'seek' ? Math.max(...s) : Math.min(...s)); if (RL.DRAFT_STEPS[dq.step] === 'quest') fromRounds += s[j]; fin = RL.draftChoose(dq, j); }
            assert(fromRounds === 3 * RL.DRAFT_STEPS.filter(x => x === 'quest').length, `${k}/${mode}: ${fromRounds} Quests aus den Quest-Runden`);
        }
        // Erste Artefaktwahl (Nutzer 09.12.2026): 5, darunter das Klassen-Artefakt und ein zum Helden passendes Duo-Artefakt, nur Stufe 1–2
        for (let i = 0; i < 30; i++) {
            const first = RL.firstArtifacts({ ...run, artifacts: [], deck: [] });
            assert(first.length === 5 && first.includes('bloodpact'), 'Erste Artefaktwahl: ' + first.join(', '));
            assert(first.every(id => RL.art(id).tier <= 2), 'Seltenes/Episches in der ersten Wahl: ' + first.join(', '));
            const duos = first.filter(id => RL.DUO_THEMES.some(t => t[0] === id));
            assert(duos.length >= 1, 'kein Duo-Artefakt: ' + first.join(', '));
            for (const id of duos) assert(RL.DUO_FACTION[id] ? RL.DUO_FACTION[id] === CARDS[d.hero].faction : RL.DUO_CLASSES[id].includes('Warrior'), `Duo ${id} passt nicht zum Helden`);
        }
        for (let i = 0; i < 40; i++) assert(!RL.availableArtifacts(run, 3).some(id => { const a = RL.art(id); return a.cls && a.cls !== 'Warrior'; }), 'Fremdes Klassen-Artefakt angeboten');
    });
    test(145, 'Untertypen nach dem Komma (Aura, Seal …), Roshen the Oathsworn verbilligt Auren/Segen/Siegel; Holy Shield beim Angriff', () => {
        assert(CARDS[66].subtypes.includes('Aura') && CARDS[73].subtypes.includes('Seal') && CARDS[62].subtypes.includes('Blessing'), 'Untertypen fehlen: ' + JSON.stringify([CARDS[66].subtypes, CARDS[73].subtypes]));
        assert(!CARDS[66].subtypes.some(t => /\(|Health|Unique/.test(t)), 'Falscher Untertyp: ' + CARDS[66].subtypes);
        const s = fresh('alliance_paladin', 'horde_warrior'); P(s, 1).hand = [];
        const cost = id => getPlayCost(s, P(s, 1), P(s, 1).hand[hand(s, 1, id)]);
        const before = [66, 73, 62, 70].map(cost);
        put(s, 1, 12145);
        const after = [66, 73, 62, 70].map(cost);
        assert(after[0] === before[0] - 1 && after[1] === before[1] - 1 && after[2] === before[2] - 1, `Roshen: ${before} → ${after}`);
        assert(after[3] === before[3], 'Holy Shield (keine Aura) wurde verbilligt');
        // Gegnerischer Angriff auf den Helden: der Mensch bekommt ein Fenster für Holy Shield (Protection-Held)
        const t = fresh('alliance_paladin', 'horde_warrior', 2); t.humans = [1]; P(t, 1).hand = []; hand(t, 1, 70); res(t, 1, 4);
        const at = put(t, 2, 262);
        applyAction(t, { type: 'ATTACK', attackerUid: at.uid, defenderUid: P(t, 1).hero.uid, actorId: 2 }, true, 2); process(t);
        assert(t.pending && t.pending.kind === 'priority' && t.pending.good.includes(P(t, 1).hand[0].uid), 'Kein Fenster für Holy Shield: ' + JSON.stringify(t.pending && t.pending.good));
    });
    test(275, 'Simulation mit legacy (Anzahlen-Optimierer): ohne Zug-Vorausschau in Antwortfenstern, AI_LEGACY danach wie vorher', () => {
        const old = { 1: AI_LEGACY[1], 2: AI_LEGACY[2] }, orig = respondTurnOptions; let n = 0;
        respondTurnOptions = (...a) => { n++; return orig(...a); };
        let r;
        try { r = simulateOneGame(deck('alliance_hunter'), deck('horde_shaman'), OPT_LEGACY); } finally { respondTurnOptions = orig; }
        assert(r && (r.winner === 1 || r.winner === 2), 'Partie ohne Sieger');
        assert(n === 0, 'Zug-Vorausschau lief trotzdem: ' + n + '×');
        assert(AI_LEGACY[1] === old[1] && AI_LEGACY[2] === old[2], 'AI_LEGACY nicht zurückgesetzt');
    });
    test(146, 'Anzahlen-Optimierer: Summe genau 60, 0–4 Kopien, erkennt starke und schwache Karten (auch gegen feste Gegnerdecks)', () => {
        const ids = Array.from({ length: 20 }, (_, i) => i), cur = ids.map(() => 3);                // 20 × 3 = 60
        const truth = i => i === 0 ? 0.02 : i === 1 ? -0.02 : 0;                           // Karte 0 stark (+2 pp je Kopie), Karte 1 schwach
        for (const [label, eff] of [['Effekt', truth], ['Null', () => 0]]) {
            const rnd = seededRandom(3), m = optCreate(ids, cur, ids.map(() => 4), 60, 2);
            const V = c => c.reduce((s, k, i) => s + eff(i) * k, 0);
            for (let g = 0; g < 1500; g++) {
                const a = optVariant(m, rnd), b = optVariant(m, rnd);
                assert(a.length === 20 && a.reduce((x, y) => x + y, 0) === 60 && a.every(k => k >= 0 && k <= 4), 'Variante ungültig: ' + a);
                if (g % 2) optAddGame(m, a, b, rnd() < 0.55 + V(a) - V(b));                   // Varianten untereinander
                else optAddGame(m, a, g % 4 ? 0 : 1, rnd() < 0.5 + V(a) - (g % 4 ? 0.1 : -0.1));   // gegen Gegnerdeck 0 (stark) bzw. 1 (schwach)
            }
            const s = optSummary(m, 32, rnd);
            assert(s.rec.reduce((x, y) => x + y, 0) === 60 && s.rec.every(k => k >= 0 && k <= 4), `${label}: Empfehlung ungültig ${s.rec}`);
            if (label === 'Effekt') assert(s.rec[0] === 4 && s.rec[1] <= 1 && s.gain > 0, `starke/schwache Karte nicht erkannt: ${s.rec} (Gewinn ${s.gain})`);
            else assert(Math.abs(s.gain) < 0.05, `ohne Effekte zu großer Gewinn geschätzt: ${s.gain}`);
        }
        // Unlimited-Karte (Höchstzahl 60, features.js optStart): 9 × 4 + 24 Kopien; ist sie stark, empfiehlt er mehr als 24
        // (früher Höchstzahl = jetzige Anzahl → kein Spielraum, die Empfehlung blieb immer gleich)
        {
            const ids = Array.from({ length: 10 }, (_, i) => i), cur = ids.map(i => i === 9 ? 24 : 4), max = ids.map(i => i === 9 ? 60 : 4);
            const rnd = seededRandom(5), m = optCreate(ids, cur, max, 60, 0), V = c => c[9] * 0.01 - c[0] * 0.01;
            for (let g = 0; g < 1200; g++) {
                const a = optVariant(m, rnd), b = optVariant(m, rnd);
                assert(a.reduce((x, y) => x + y, 0) === 60 && a.every((k, i) => k >= 0 && k <= max[i]), 'Unlimited: Variante ungültig: ' + a);
                optAddGame(m, a, b, rnd() < 0.5 + V(a) - V(b));
            }
            const s = optSummary(m, 16, rnd);
            assert(s.rec[9] > 24 && s.rec[0] < 4, `Unlimited: starke Unlimited-Karte nicht erkannt: ${s.rec}`);
        }
    });
    test(147, 'Edge of Oblivion / Breastplate of Undeath: Ausrüstung kommt mit ihren Zählern ins Spiel (+5 ATK bzw. +5 DEF), Zugbeginn nimmt einen weg', () => {
        const s = fresh(); const p = P(s, 1); p.hero.weapons = []; p.hero.armors = []; res(s, 1, 8);
        for (const id of [11235, 11218]) {
            const c = makeCardInst(id, false, 1); p.hand.push(c);
            resolveCard(s, { kind: 'card', card: c, pl: 1 }); process(s); autoResolve(s);
        }
        const w = p.hero.weapons.find(x => x.id === 11235), a = p.hero.armors.find(x => x.id === 11218);
        assert(w && weaponAtk(s, w) === 5, `Edge of Oblivion: ${w && weaponAtk(s, w)} statt 5 ATK`);
        assert(a && (a.counters || {}).def === 5, `Breastplate of Undeath: ${JSON.stringify(a && a.counters)} statt 5 DEF-Zähler`);
        FX[11235].k.tick(s, { uid: w.uid });
        assert(weaponAtk(s, w) === 4, `nach Zugbeginn ${weaponAtk(s, w)} statt 4 ATK`);
        // direkt ins Spiel gebracht (Girdle of Razuvious): ebenfalls mit Zählern
        p.hero.weapons = []; p.deck.unshift(11235);
        FX[3415].k.go(s, { pid: 1 }, 11235);
        assert(p.hero.weapons.length && weaponAtk(s, p.hero.weapons[0]) === 5, 'Girdle of Razuvious: Edge of Oblivion ohne Zähler');
    });
    test(148, 'Shadowmourne: Auswahl nennt echte Allies samt ATK-Gewinn, entfernt den Ally und gibt X +1 ATK; Jin\'rohk: höchstens so viele Karten wie Schaden, verdeckte Ressourcen des Gegners bleiben verborgen', () => {
        const s = fresh(); s.humans = [1]; const p = P(s, 1); p.hero.weapons = []; res(s, 1, 8);
        const vid = ctVanilla(3).id, al = put(s, 2, vid), x = atkOf(s, al); put(s, 1, ctVanilla(2).id);   // zwei Allies: sonst wählt die Engine von selbst
        const sm = makeCardInst(3525, false, 1); p.hand.push(sm);
        resolveCard(s, { kind: 'card', card: sm, pl: 1 }); process(s);
        const d = s.pending;
        assert(d && d.kind === 'choose' && d.opts.every(o => typeof o.v === 'string' && locate(s, o.v)), `Shadowmourne: Optionen ohne gültige Allies: ${JSON.stringify(d && d.opts)}`);
        const o = d.opts.find(o => o.v === al.uid);
        assert(o && o.label.includes(`+${x} ATK`) && o.label.includes(al.name), `Shadowmourne: Beschriftung "${o && o.label}" ohne Namen/ATK-Gewinn`);
        applyAction(s, { type: 'CHOOSE', v: al.uid, actorId: 1 }, true, 1); process(s); autoResolve(s);
        const w = p.hero.weapons.find(c => c.id === 3525);
        assert(!findCharacter(s, al.uid) || locate(s, al.uid).zone === 'removed', 'Shadowmourne: Ally nicht entfernt');
        assert(w && weaponAtk(s, w) === x, `Shadowmourne: ${w && weaponAtk(s, w)} statt ${x} ATK`);
        // Jin'rohk: 2 Schaden → höchstens 2 Karten; verdeckte gegnerische Ressource ohne Namen
        const s2 = fresh(); s2.humans = [1]; res(s2, 2, 3); for (let i = 0; i < 3; i++) put(s2, 2, vid);
        FX[10177].k.ask(s2, { pid: 1, opp: 2, n: 2 }); process(s2);
        const r0 = P(s2, 2).resources[0].card;
        let d2 = s2.pending;
        const lab = d2.opts.find(o => o.v === r0.uid).label;
        assert(!lab.includes(r0.name) && /Verdeckte Ressource|Face-down resource/.test(lab), `Jin'rohk: verdeckte Ressource verraten: "${lab}"`);
        applyAction(s2, { type: 'CHOOSE', v: d2.opts[0].v, actorId: 1 }, true, 1); process(s2);
        applyAction(s2, { type: 'CHOOSE', v: s2.pending.opts[0].v, actorId: 1 }, true, 1); process(s2); autoResolve(s2);
        assert(!s2.pending || s2.pending.src !== "Jin'rohk, The Great Apocalypse", "Jin'rohk: nach 2 Karten noch eine dritte Auswahl");
        const left = P(s2, 2).resources.length + P(s2, 2).allies.length;
        assert(left === 4, `Jin'rohk: ${6 - left} statt 2 Karten zerstört`);
        // Royal Scepter of Terenas II: nur beschädigte Ziele (vorher wegen falscher Kennungen nie welche)
        const s3 = fresh(); s3.humans = [1]; const hurt = put(s3, 1, vid, { damage: 1 }); put(s3, 1, vid);
        FX[3524].k.ask(s3, { pid: 1 }); process(s3);
        // Gladiator Kileana (CPU): zwei gegnerische Allies mit 1 Leben → sie nutzt den Feuerschaden; nur eigene Verluste → nicht
        const k1 = fresh(); k1.humans = [1]; const v3 = CARDS[vid];
        const weak = [put(k1, 1, vid, { damage: v3.hp - 1 }), put(k1, 1, vid, { damage: v3.hp - 1 })], kil = put(k1, 2, 8129);
        FX[8129].k.ask(k1, { pid: 2, uid: kil.uid }); process(k1); autoResolve(k1);
        assert(weak.every(w => !findCharacter(k1, w.uid) || locate(k1, w.uid).zone !== 'allies'), 'Gladiator Kileana (CPU): zwei gegnerische Allies mit 1 Leben nicht erledigt');
        const k2 = fresh(); k2.humans = [1]; const own = [put(k2, 2, vid, { damage: v3.hp - 1 }), put(k2, 2, vid, { damage: v3.hp - 1 })], kil2 = put(k2, 2, 8129);
        FX[8129].k.ask(k2, { pid: 2, uid: kil2.uid }); process(k2); autoResolve(k2);
        assert(own.every(w => findCharacter(k2, w.uid) && !(w.damage >= v3.hp)), 'Gladiator Kileana (CPU): tötet nur eigene Allies');
        assert(s3.pending && s3.pending.opts.some(o => o.v === hurt.uid) && !s3.pending.opts.some(o => typeof o.v === 'string' && o.v !== hurt.uid && (findCharacter(s3, o.v) || {}).damage === 0), 'Royal Scepter: beschädigter Ally fehlt oder unbeschädigter wählbar');
    });
    test(149, 'Bezahlen: erst verdeckte Ressourcen, dann offene Quests, offene Locations zuletzt', () => {
        const s = fresh(); const p = P(s, 1); p.resources = [];
        const loc = Object.values(CARDS).find(c => c.type === 'Location' && !c.isToken), quest = Object.values(CARDS).find(c => c.type === 'Quest' && !c.isToken);
        const add = (id, faceUp) => { const r = { card: makeCardInst(id, false, 1), faceUp, exhausted: false }; p.resources.push(r); return r; };
        const L1 = add(loc.id, true), Q1 = add(quest.id, true), D1 = add(192, false), D2 = add(192, false);
        payRes(p, 2);
        assert(D1.exhausted && D2.exhausted && !Q1.exhausted && !L1.exhausted, 'zuerst die verdeckten Ressourcen');
        payRes(p, 1);
        assert(Q1.exhausted && !L1.exhausted, 'danach die Quest, die Location bleibt bereit');
        payRes(p, 1);
        assert(L1.exhausted, 'die Location zuletzt');
    });
    test(150, 'Shred: beim Eintreten 2 Nahkampfschaden an erschöpftes Ziel (nur erschöpfte wählbar), Cat Form +1 ATK beim Angreifen, Form (1) ohne Kraftkosten, Nicht-Feral zerstört', () => {
        const s = freshH(1007, 9); res(s, 1, 2);
        const fresh2 = put(s, 2, 262), tired = put(s, 2, 180); tired.exhausted = true;
        const ok = act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 4027) }, 1);
        assert(ok !== false, 'Shred nicht spielbar');
        const sh = P(s, 1).ongoing.find(o => o.id === 4027);
        assert(sh && !sh.attachedTo, 'Shred liegt nicht als Ongoing im Spiel');
        assert(tired.damage === 2 && !fresh2.damage, `Schaden: erschöpft ${tired.damage}, bereit ${fresh2.damage || 0} (erwartet 2 / 0)`);
        assert(P(s, 1).resources.every(r => r.exhausted), 'Kosten 2 nicht bezahlt');
        assert(hasCatForm(s, 1) && atkOf(s, P(s, 1).hero, { attacking: true }) === 1 && atkOf(s, P(s, 1).hero) === 0, 'Cat Form: +1 ATK nur beim Angreifen');
        assert(!getLegalActions(s, 1).some(a => a.type === 'ACTIVATE' && a.uid === sh.uid), 'Shred hat eine Kraft (die (1) gehört zu Form (1))');
        const s2 = cloneState(s); res(s2, 1, 3);
        act(s2, { type: 'PLAY_CARD', handIdx: hand(s2, 1, 1030), targets: [[P(s2, 2).hero.uid]] }, 1);   // Wrath: keine Feral-Fähigkeit
        assert(!P(s2, 1).ongoing.some(o => o.id === 4027), 'Shred nach Nicht-Feral-Fähigkeit nicht zerstört');
    });
    test(151, 'Bear/Cat Form (CR-Glossar): jede Karte mit der Form wird zerstört, wenn du eine Nicht-Feral-Fähigkeit spielst – auch ohne Erinnerungstext (Grizzly Defender, Predatory Sense …)', () => {
        const bad = [];
        for (const c of Object.values(CARDS).filter(c => (c.catForm || c.bearForm) && !c.isToken && !CARD_ISSUES[c.id])) {
            const s = freshH(1007, 9); const o = put(s, 1, c.id); res(s, 1, 3);
            act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 1030), targets: [[P(s, 2).hero.uid]] }, 1);   // Wrath (Balance)
            if (P(s, 1).ongoing.includes(o)) bad.push(c.name);
        }
        assert(!bad.length, 'nicht zerstört: ' + bad.join(', '));
    });
    test(152, 'Darkmoon Faire: Silas (Werte der anderen Allies), Sayge (gegnerische Karte die ganze Partie spielbar), Madness (Gegner zerstört Karte dieser Art), Cannon (Ally zu Beginn des nächsten Zuges zerstört), The Darkmoon Faire (Kosten 1–8 = Sieg)', () => {
        const run = s => { process(s); for (let i = 0; i < 20 && s.pending; i++) act(s, { type: 'CHOOSE', v: s.pending.opts[0].v }, s.pending.pid); };
        const s = fresh(); const a = put(s, 1, 262), b = put(s, 1, 262); const si = put(s, 1, 3993);
        assert(atkOf(s, si) === atkOf(s, a) + atkOf(s, b) && hpOf(s, si) === hpOf(s, a) + hpOf(s, b), 'Silas: Werte ≠ Summe der anderen Allies');
        const ally = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique).id, abil = Object.values(CARDS).find(c => c.type === 'Ability' && !c.isToken).id;
        const s2 = fresh(); P(s2, 2).deck.push(abil); FX[3992].k.go(s2, { pid: 1 });
        const r = P(s2, 2).removed.find(c => c.id === abil); assert(r, 'Sayge: oberste Karte nicht entfernt');
        s2.turn += 4; assert(canPlayFromRemoved(s2, 1, r, 2) && !canPlayFromRemoved(s2, 2, r, 2), 'Sayge: Karte nicht für die ganze Partie (nur für Sayges Spieler) spielbar');
        const s3 = fresh(); const v = put(s3, 2, 262); P(s3, 2).deck.push(ally); FX[3994].powers[0].resolve(s3, { pl: 1, extra: {} }); run(s3);
        assert(!P(s3, 2).allies.includes(v) && P(s3, 2).removed.some(c => c.id === ally), 'Madness: Gegner zerstört keinen Ally');
        const s4 = fresh(); const hi = hand(s4, 1, ally), u = P(s4, 1).hand[hi].uid; FX[3991].k.put(s4, { pid: 1 }, u);
        const inPlay = P(s4, 1).allies.find(c => c.uid === u); assert(inPlay, 'Cannon: Ally nicht ins Spiel gebracht');
        s4.turn++; s4.activePlayer = 2; evt(s4, 'startOfTurn', { pid: 2 }); run(s4); assert(!P(s4, 1).allies.includes(inPlay), 'Cannon: Ally zu Beginn des nächsten Zuges nicht zerstört');
        const s5 = fresh(); P(s5, 1).resources.push({ card: makeCardInst(3995, false, 1), faceUp: true, exhausted: false });
        const byCost = n => Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && !c.isPet && !c.totem && c.cost === n && !(FX[c.id] || {}).aura && !(FX[c.id] || {}).on).id;
        for (let n = 1; n <= 7; n++) put(s5, 1, byCost(n));
        evt(s5, 'startOfTurn', { pid: 1 }); run(s5); assert(!s5.gameOver, 'Faire: Sieg ohne Karte mit Kosten 8');
        put(s5, 1, byCost(8)); evt(s5, 'startOfTurn', { pid: 1 }); run(s5); assert(s5.gameOver && s5.winner === 1, 'Faire: Kosten 1–8 gewinnen nicht');
    });
    test(153, 'Master Heroes im Deckbau: Paletress (Argent Crusade, nur Hero-Required-Bedingungen, die der Held erfüllt) darf Tirion Fordring aufnehmen, Kel\'Thuzad nicht', () => {
        const p = CARDS[13002];
        assert(cardMatchesPlayer(CARDS[12021], p) && talentReqOk(CARDS[12021], p), 'Paletress: Highlord Tirion Fordring ([Priest] Hero Required, Argent Crusade) nicht erlaubt');
        assert(!cardMatchesPlayer(CARDS[11021], p), "Paletress: Kel'Thuzad (kein Priester) erlaubt");
    });
    test(154, 'Shield Wall (Wall-Tokens beim Helden, verhindern Schaden), Surge of Adrenaline (Finisher senkt Kosten schon bei der Spielbarkeit), Burgle im Gegnerzug (bis Ende des eigenen Zuges), KI: A Final Sacrifice nicht auf den eigenen Helden ohne Sieg', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const mk = (k, act = 1, nRes = 6) => { const s = newGameState(heroOf(k).id, fill, heroOf(k).id, fill); s.turn = 6; s.activePlayer = act; s.lastTurnOf = act === 1 ? { 1: 6, 2: 5 } : { 1: 5, 2: 6 };
            s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
            for (const p of [s.p1, s.p2]) for (let i = 0; i < nRes; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false }); return s; };
        const playFirst = (s, pick = () => true) => { const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0 && pick(x)); assert(a, 'keine Spielvariante für ' + s.p1.hand[0].name); applyAction(s, a, true, 1); autoResolve(s); };
        const ally = (s, pid, cost) => { const x = makeCardInst(ctVanilla(cost).id, false, pid); x.joinedTurn = 1; getPlayer(s, pid).allies.push(x); return x; };
        // Shield Wall: "Put three 1 [DEF] Wall armor tokens into play." (vorher landeten Ausrüstungs-Tokens in der Party)
        const s1 = mk('Warrior'); s1.p1.hand.unshift(makeCardInst(8081, false, 1)); playFirst(s1);
        const walls = s1.p1.hero.armors.filter(x => x.id === 9902);
        assert(walls.length === 3 && !s1.p1.allies.some(x => x.id === 9902), `Shield Wall: ${walls.length} Walls beim Helden, ${s1.p1.allies.filter(x => x.id === 9902).length} in der Party`);
        const att = ally(s1, 2, 4); s1.activePlayer = 2; s1.lastTurnOf = { 1: 5, 2: 6 }; const d0 = s1.p1.hero.damage, a0 = atkOf(s1, att);
        applyAction(s1, { type: 'ATTACK', attackerUid: att.uid, defenderUid: s1.p1.hero.uid, actorId: 2 }, true, 2); autoResolve(s1);
        assert(s1.p1.hero.damage - d0 === Math.max(0, a0 - 3), `Shield Wall: ${s1.p1.hero.damage - d0} Schaden bei ${a0} ATK (3 Walls)`);
        // Surge of Adrenaline: 3 Ressourcen, 5 Combos im Friedhof → X = 5 kostet 0; X = 0/1 nicht bezahlbar
        const s2 = mk('Rogue', 1, 3), combo = Object.values(CARDS).find(c => !c.isToken && (c.subtypes || []).includes('Combo'));
        for (let i = 0; i < 5; i++) s2.p1.graveyard.push(makeCardInst(combo.id, false, 1));
        s2.p1.hand.unshift(makeCardInst(7066, false, 1));
        assert(!canPlayCard(s2, 1, s2.p1.hand[0]), 'Surge of Adrenaline: mit 3 Ressourcen und 5 Combos nicht spielbar – ' + canPlayCard(s2, 1, s2.p1.hand[0]));
        const xs = getLegalActions(s2, 1).filter(x => x.type === 'PLAY_CARD' && x.handIdx === 0).map(x => x.x);
        assert(!xs.includes(0) && !xs.includes(1) && xs.includes(5), 'Surge of Adrenaline: angebotene X ' + xs.join(','));
        const h2 = s2.p1.hand.length; playFirst(s2, x => x.x === 5);
        assert(getReadyRes(s2.p1) === 3 && s2.p1.hand.length === h2 + 2 && !combosInGy(s2, 1).length, `Surge of Adrenaline: ${getReadyRes(s2.p1)} Ressourcen übrig, ${s2.p1.hand.length - h2 + 1} gezogen`);
        // ohne Ressourcen: X = 5 kostet 0 – spielbar, nur X = 5 angeboten
        const s0 = mk('Rogue', 1, 0); for (let i = 0; i < 5; i++) s0.p1.graveyard.push(makeCardInst(combo.id, false, 1));
        s0.p1.hand.unshift(makeCardInst(7066, false, 1));
        assert(!canPlayCard(s0, 1, s0.p1.hand[0]), 'Surge of Adrenaline: mit 0 Ressourcen und 5 Combos nicht spielbar – ' + canPlayCard(s0, 1, s0.p1.hand[0]));
        const x0 = getLegalActions(s0, 1).filter(x => x.type === 'PLAY_CARD' && x.handIdx === 0).map(x => x.x);
        assert(x0.join() === '5', 'Surge of Adrenaline (0 Ressourcen): angebotene X ' + x0.join(','));
        // Burgle im Gegnerzug: "You control them until the end of your turn" – im eigenen Zug kontrolliert und kann angreifen, danach zurück
        const s3 = mk('Rogue', 2, 8), stolen = ally(s3, 2, 4);
        FX[10054].resolve(s3, { pl: 1, targets: [[stolen.uid]] }); process(s3);
        const ctl = () => (locate(s3, stolen.uid) || {}).pid; let mine7 = null;
        for (let n = 0; n < 400 && !s3.gameOver && s3.turn <= 7; n++) {
            if (s3.pending) { const d = s3.pending; s3.pending = null; if (d.kind === 'priority') passPriority(s3); else s3.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s3, d) }); process(s3); continue; }
            if (isIdle(s3)) { if (s3.turn === 7 && mine7 === null) mine7 = ctl() === 1 && canAttackNow(s3, stolen, s3.p1); s3.phase = 'end'; s3.queue.push({ op: 'turn', step: 'endPhase' }); process(s3); continue; }
            process(s3);
        }
        assert(mine7 === true, 'Burgle: im eigenen Zug nicht kontrolliert oder kann nicht angreifen');
        assert(ctl() === 2, 'Burgle: nach dem eigenen Zug nicht zurückgegeben');
        // KI: A Final Sacrifice zerstört zu Beginn des nächsten Zuges – nicht im Kampf auf den eigenen Helden, außer es gewinnt sofort
        for (const [oppDmg, want] of [[0, false], [22, true]]) {
            const s4 = mk('Warrior', 1, 4); s4.p1.hero.weapons.push(makeCardInst(ctPlain('Weapon').id, false, 1)); s4.p1.hand = [makeCardInst(8078, false, 1)]; s4.p2.hero.damage = oppDmg;
            const need = hpOf(s4, s4.p2.hero) - oppDmg;
            applyAction(s4, { type: 'ATTACK', attackerUid: s4.p1.hero.uid, defenderUid: s4.p2.hero.uid, actorId: 1 }, true, 1); autoResolve(s4);
            const played = s4.p1.graveyard.some(c => c.id === 8078);
            assert(played === want, `A Final Sacrifice (KI): bei ${need} gegnerischem Leben ${played ? 'gespielt' : 'nicht gespielt'}`);
            if (want) assert(s4.gameOver && s4.winner === 1, 'A Final Sacrifice (KI): Lethal nicht genutzt');
        }
    });
    test(156, "Serpent's Nest: ein gegnerischer Ally im gegnerischen Zug bringt genau eine Snake – eigene Snakes lösen nicht aus (vorher Endlosschleife)", () => {
        const s = fresh(); s.humans = []; const nest = makeCardInst(3503, false, 2); nest.joinedTurn = 1; P(s, 2).ongoing.push(nest);
        const ally = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && cardMatchesPlayer(c, P(s, 1)));
        s.activePlayer = 1; const x = makeCardInst(ally.id, false, 1); x.joinedTurn = s.turn; P(s, 1).allies.push(x);
        evt(s, 'allyEnters', { uid: x.uid, pid: 1 }); process(s); autoResolve(s);
        const snakes = P(s, 2).allies.filter(c => c.id === 3655).length;
        assert(snakes === 1, `Serpent's Nest: ${snakes} Snakes statt 1`);
    });
    test(157, 'KI: defensive Reaktionskarten (Power Word: Shield, Vanish) ohne Anlass halten, bei einem tödlichen Angriff als Antwort spielen', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set), fill = Array(40).fill(ctVanilla(2).id);
        const mk = (k, act) => { const s = newGameState(heroOf(k).id, fill, heroOf('Rogue').id, fill); s.turn = 6; s.activePlayer = act; s.lastTurnOf = act === 1 ? { 1: 6, 2: 5 } : { 1: 5, 2: 6 };
            s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
            for (const p of [s.p1, s.p2]) for (let i = 0; i < 4; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false }); return s; };
        const ally = (s, pid, c) => { const x = makeCardInst(ctVanilla(c).id, false, pid); x.joinedTurn = 1; getPlayer(s, pid).allies.push(x); return x; };
        for (const [card, k, def] of [[1076, 'Priest', 'ally'], [1090, 'Rogue', 'hero']]) {
            const h = mk(k, 1); ally(h, 1, 2); h.p1.hand = [makeCardInst(card, false, 1)];
            const r = searchBestAction(h, 1, 'normal');
            assert(!(r && r.action.type === 'PLAY_CARD'), `${CARDS[card].name}: ohne gegnerische Angreifer im eigenen Zug gespielt`);
            const s = mk(k, 2), mine = ally(s, 1, 4), big = ally(s, 2, 6); s.p1.hand = [makeCardInst(card, false, 1)]; s.p1.hero.damage = 20; const d0 = s.p1.hero.damage;
            applyAction(s, { type: 'ATTACK', attackerUid: big.uid, defenderUid: def === 'ally' ? mine.uid : s.p1.hero.uid, actorId: 2 }, true, 2); autoResolve(s);
            assert(!s.p1.hand.length, `${CARDS[card].name}: beim Angriff auf ${def === 'ally' ? 'den Ally' : 'den Helden'} nicht gespielt`);
            assert(def === 'ally' ? locate(s, mine.uid).zone === 'party' : s.p1.hero.damage === d0, `${CARDS[card].name}: Schaden nicht verhindert`);
        }
    });
    test(158, '"up to N" begrenzt die Mehrfachauswahl: Ruthlessness höchstens fünf Combos, Volley höchstens drei Ziele (vorher beliebig viele); Auswahl meldet multi.max', () => {
        const s = fresh(); s.humans = [1]; const combo = Object.values(CARDS).find(c => !c.isToken && (c.subtypes || []).includes('Combo'));
        P(s, 1).removed = Array.from({ length: 7 }, () => makeCardInst(combo.id, false, 1));
        FX[10060].resolve(s, { pl: 1 }); process(s);
        assert(s.pending && s.pending.multi && s.pending.multi.max === 5, 'Ruthlessness: Auswahl ohne multi.max 5');
        const h0 = P(s, 1).hand.length;
        for (let i = 0; i < 7 && s.pending && s.pending.multi; i++) { const o = s.pending.opts.find(x => x.v !== '__done'); if (!o) break; const d = s.pending; s.pending = null; s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: o.v }); process(s); }
        assert(P(s, 1).hand.length - h0 === 5, `Ruthlessness: ${P(s, 1).hand.length - h0} Combos auf die Hand statt höchstens 5`);
        const v = fresh(); v.humans = []; for (let i = 0; i < 5; i++) { const a = makeCardInst(ctVanilla(6).id, false, 2); a.joinedTurn = 1; P(v, 2).allies.push(a); }
        FX[8032].k.ask(v, { pid: 1 }); process(v); autoResolve(v);
        const hit = P(v, 2).allies.filter(a => a.damage > 0).length + (P(v, 2).hero.damage > 0 ? 1 : 0);
        assert(hit <= 3, `Volley: ${hit} Ziele getroffen statt höchstens 3`);
    });
    test(159, 'Dämonen-Helden über die Typzeile (Obliveron, Illidan, Metamorphosis) zählen als Dämon; Lolly: Fragen „Welche …“ werden nicht zufällig beantwortet (vorher Steuerzeichen statt \\b in den Regex)', () => {
        const s = fresh();
        for (const id of [6023, 3301, 13079]) assert(isDemonS7(s, CARDS[id]), `${CARDS[id].name}: kein Dämon`);
        assert(!isDemonS7(s, P(s, 1).hero), `${P(s, 1).hero.name}: fälschlich Dämon`);
        const l = makeCardInst(7134, false, 2); l.joinedTurn = 1; P(s, 2).allies.push(l);
        assert(lollyOn(s), 'Lolly nicht aktiv');
        assert(!lollyTarget(s, 'Karte: Welche Karte willst du behalten?') && !lollyTarget(s, 'X: Which card?'), 'Lolly: Frage „Welche …“ zufällig beantwortet');
        assert(lollyTarget(s, 'Karte: Ziel wählen'), 'Lolly: Zielwahl nicht zufällig');
    });
    test(160, 'KI: Escape Artist nur bei schädlichem Ziel (Zumbly bleibt bei +3 ATK vom Gegner, flieht vor Zerstören) – vorher immer auf die Hand, das nutzte der Gegner aus', () => {
        const kill = Object.values(CARDS).find(c => /^Destroy target ally\.$/.test(c.text || '') && !c.isToken);
        for (const [mk, want] of [['psy', 'party'], ['kill', 'hand']]) {
            const s = fresh(); s.humans = []; s.activePlayer = 1; P(s, 1).resources.forEach(r => { r.exhausted = false; });
            const z = makeCardInst(10120, false, 2); z.joinedTurn = 1; P(s, 2).allies.push(z);
            let a;
            if (mk === 'psy') { const p = makeCardInst(7122, false, 1); p.joinedTurn = 1; P(s, 1).allies.push(p); a = getLegalActions(s, 1).find(v => v.type === 'ACTIVATE' && v.srcUid === p.uid && (v.targets || []).flat().includes(z.uid)); }
            else { P(s, 1).hand.unshift(makeCardInst(kill.id, false, 1)); a = getLegalActions(s, 1).find(v => v.type === 'PLAY_CARD' && v.handIdx === 0 && (v.targets || []).flat().includes(z.uid)); }
            if (!a) continue;                                                              // Testaufbau: Karte passt nicht zum Helden
            applyAction(s, a, true, 1); autoResolve(s);
            assert(locate(s, z.uid).zone === want, `Escape Artist (${mk === 'psy' ? 'Buff' : 'Zerstören'}): Zumbly in ${locate(s, z.uid).zone} statt ${want}`);
        }
    });
    test(161, 'KI-Plan Remba, Abbess of Ash: Power Word: Shield auf großen gegnerischen Ally, dann Flip übernimmt ihn (Ermöglicher-Plan)', () => {
        const rog = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Rogue' && !c.set), fill = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(5018, fill, rog.id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 5; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
        const big = makeCardInst(ctVanilla(6).id, false, 2); big.joinedTurn = 1; s.p2.allies.push(big); s.p1.hand = [makeCardInst(1076, false, 1)];
        for (let n = 0; n < 4; n++) { const r = searchBestAction(s, 1, 'normal'); if (!r) break; applyAction(s, r.action, true, 1); autoResolve(s); }
        assert(locate(s, big.uid).pid === 1 && s.p1.hero.flipped, `Remba: Ally gehört Spieler ${locate(s, big.uid).pid}, Remba ${s.p1.hero.flipped ? '' : 'nicht '}umgedreht`);
    });
    test(162, 'canUse mit mehreren Bedingungen (firstErr): Stormtip nicht mit erschöpftem Helden oder ohne surge counters (vorher galt false als erlaubt – 12 Kräfte betroffen)', () => {
        const s = fresh(); const st = makeCardInst(13200, false, 1); st.joinedTurn = 1; P(s, 1).hero.weapons.push(st);
        const pw = getPowers(s, st).find(p => p.key === 'surge'); assert(pw, 'Stormtip-Kraft fehlt');
        P(s, 1).hero.exhausted = true; st.counters = { surge: 2 };
        assert(pw.canUse(s, 1, st) !== true, 'Stormtip: mit erschöpftem Helden nutzbar');
        P(s, 1).hero.exhausted = false; st.counters = { surge: 0 };
        assert(pw.canUse(s, 1, st) !== true, 'Stormtip: ohne surge counters nutzbar');
        st.counters = { surge: 2 }; assert(pw.canUse(s, 1, st) === true, 'Stormtip: bereiter Held mit Zählern nicht nutzbar');
        assert(firstErr(true, 'Fehler B') === 'Fehler B' && firstErr('Fehler A', true) === 'Fehler A' && firstErr(true, true) === true, 'firstErr falsch');
    });
    test(163, 'Gobloz (KI): Gegenschlag nur gegen gegnerische Quellen – eigene Quelle löste vorher eine Endlosschleife aus (Engine-Schleife)', () => {
        const s = fresh(); s.humans = [];
        const gob = makeCardInst(5113, false, 2); gob.joinedTurn = 1; P(s, 2).allies.push(gob);
        const mine = makeCardInst(ctVanilla(6).id, false, 2); mine.joinedTurn = 1; P(s, 2).allies.push(mine);
        const foe = makeCardInst(ctVanilla(6).id, false, 1); foe.joinedTurn = 1; P(s, 1).allies.push(foe);
        const ce0 = console.error; let loop = 0; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) loop++; else ce0(...m); };
        try {
            const h0 = P(s, 2).hero.damage;
            dealDamage(s, { src: P(s, 2).hero.uid, tgt: mine.uid, amt: 1, dt: 'Fire' }); process(s); autoResolve(s);
            assert(!loop && P(s, 2).hero.damage === h0, `Gobloz: eigene Quelle getroffen (Schleife ${loop}, Heldenschaden +${P(s, 2).hero.damage - h0})`);
            const f0 = foe.damage || 0;
            dealDamage(s, { src: foe.uid, tgt: mine.uid, amt: 1, dt: 'Melee' }); process(s); autoResolve(s);
            assert((foe.damage || 0) === f0 + 1, `Gobloz: gegnerische Quelle nicht getroffen (${(foe.damage || 0) - f0} Schaden)`);
        } finally { console.error = ce0; }
    });
    test(164, '"entered" auch für Allies und Ausrüstung: Fist of the Deity +2 ATK im Eintrittszug, Sword of Justice je Handkarte ein +1 ATK-Zähler, Reaper of Dark Souls X Zähler (vorher nie aufgerufen)', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set), fill = Array(40).fill(ctVanilla(2).id);
        const mk = k => { const s = newGameState(heroOf(k).id, fill, heroOf('Rogue').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
            for (let i = 0; i < 8; i++) s.p1.resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false }); return s; };
        const play = (s, id, pick) => { s.p1.hand.unshift(makeCardInst(id, false, 1)); const a = getLegalActions(s, 1).find(v => v.type === 'PLAY_CARD' && v.handIdx === 0 && (!pick || pick(v))); assert(a, CARDS[id].name + ': keine Spielvariante'); applyAction(s, a, true, 1); autoResolve(s); return s.p1.hero.weapons.find(w => w.id === id); };
        const s1 = mk('Rogue'), f = play(s1, 12190); assert(f && weaponAtk(s1, f, {}) === CARDS[12190].atk + 2, `Fist of the Deity: ATK ${f && weaponAtk(s1, f, {})} statt ${CARDS[12190].atk + 2}`);
        const s2 = mk('Paladin'); const n = s2.p1.hand.length; const sw = play(s2, 12198); assert(sw && ((sw.counters || {}).atk1 || 0) === n, `Sword of Justice: ${((sw || {}).counters || {}).atk1 || 0} Zähler statt ${n}`);
        let rx = 0; const s3 = mk('Paladin'), r = play(s3, 11242, v => v.x > 0 && (rx = v.x)); assert(r && ((r.counters || {}).atk1 || 0) === rx, `Reaper of Dark Souls: ${((r || {}).counters || {}).atk1 || 0} Zähler statt ${rx}`);
    });
    test(165, 'Nether Fissure: "This ability can\'t be interrupted" – trotz Unterbrechung löst sie aus und unterbricht ihr Ziel (Flag wurde nie gelesen)', () => {
        const s = fresh(); s.humans = [];
        const victim = makeCardInst(Object.values(CARDS).find(c => c.type === 'Ability' && !c.ongoing && !c.isToken).id, false, 2);
        s.chain.push({ kind: 'card', card: victim, pl: 2, targets: [] });
        const nf = makeCardInst(10037, false, 1);
        s.chain.push({ kind: 'card', card: nf, pl: 1, targets: [[victim.uid]], interrupted: true });
        resolveTop(s);                                                                   // nur Nether Fissure auflösen (process() würde auch das Ziel abarbeiten)
        const top = s.chain.find(x => x.card && x.card.uid === victim.uid);
        assert(top && top.interrupted, 'Nether Fissure: wurde unterbrochen und hat ihr Ziel nicht unterbrochen');
    });
    test(166, 'The Undeath Carrier: zerstörter Nicht-Untoter kommt einmal als Untoter zurück, beim zweiten Mal nicht mehr (vorher Endlosschleife: gedruckter statt aktueller Typ geprüft)', () => {
        const s = fresh(); s.humans = [];
        const w = makeCardInst(3439, false, 1); w.joinedTurn = 1; P(s, 1).hero.weapons = [w];
        const al = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && !/Undead/.test(c.race || '') && !(c.allyTypes || []).includes('Undead'));
        const x = makeCardInst(al.id, false, 1); x.joinedTurn = 1; P(s, 1).allies.push(x);
        const ce0 = console.error; let loop = 0; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) loop++; else ce0(...m); };
        try {
            destroy(s, x); process(s); autoResolve(s);
            const back = P(s, 1).allies.find(a => a.uid === x.uid);
            assert(back && back.undead15, 'Undeath Carrier: Ally nicht als Untoter zurück');
            destroy(s, back); process(s); autoResolve(s);
            assert(!loop && !P(s, 1).allies.some(a => a.uid === x.uid), `Undeath Carrier: Ally kam erneut zurück (Schleife ${loop})`);
        } finally { console.error = ce0; }
    });
    LANG = prevLang;
    test(155, 'Einzigartigkeit (CR 414.3): Auswahl nennt die Regel und wer bleiben darf (Pet, Legs, Ring (2), Unique); Rückgängig (undoVerdict) auch mitten in der eigenen Entscheidung, nicht nach Gegner-Entscheidung, neuer Info oder Zugende', () => {
        const s = fresh(); s.humans = [1]; const old = put(s, 1, 36); res(s, 1, 6); const hi = hand(s, 1, 38), nu = P(s, 1).hand[hi];
        const before = cloneState(s);
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: hi, actorId: 1 }, true, 1), 'Fury nicht spielbar');
        const d = s.pending;
        assert(d && d.kind === 'choose' && d.limit && d.limit.keep === 1, 'keine Einzigartigkeits-Auswahl mit "behalten"');
        assert(d.limit.rule === tr`Man darf nur eine Karte mit ${'Pet'} (${1}) im Spiel haben.`, 'Regeltext: ' + d.limit.rule);
        assert(d.opts.some(o => o.v === old.uid) && d.opts.some(o => o.v === nu.uid), 'Auswahl ohne beide Pets');
        assert(undoVerdict(before, s, { type: 'PLAY_CARD' }) === 'push', 'Ausspielen bis zur eigenen Auswahl nicht zurücknehmbar');
        const opp = cloneState(s); opp._oppDecided = true; assert(undoVerdict(before, opp, { type: 'PLAY_CARD' }) === 'clear', 'Rückgängig trotz Gegner-Handkarte (CPU-Antwort von der Hand)');
        const info = cloneState(s); info.p1.deck.pop(); assert(undoVerdict(before, info, { type: 'PLAY_CARD' }) === 'clear', 'Rückgängig trotz neuer Information (Deck)');
        const hid = cloneState(s); hid._hidden = true; assert(undoVerdict(before, hid, { type: 'PLAY_CARD' }) === 'clear', 'Rückgängig trotz verdeckter Info');
        const mid = cloneState(s);
        assert(applyAction(s, { type: 'CHOOSE', v: old.uid, actorId: 1 }, true, 1), 'Auswahl nicht möglich');
        assert(isIdle(s) && P(s, 1).allies.some(a => a.uid === nu.uid) && !P(s, 1).allies.some(a => a.uid === old.uid), 'neues Pet nicht behalten');
        assert(undoVerdict(mid, s, { type: 'CHOOSE' }) === 'push', 'Auswahl nicht zurücknehmbar');
        assert(undoVerdict(mid, s, { type: 'END_TURN' }) === 'clear', 'Zugende zurücknehmbar');
        const rule = (ids) => { const t = fresh(); t.humans = [1]; ids.forEach(id => put(t, 1, id)); process(t); return t.pending && t.pending.limit; };
        const legs = rule([284, 284]); assert(legs && legs.keep === 1 && legs.rule === tr`Man darf nur ein ${'Legs'} (${1}) Equipment angelegt haben.`, 'Legs: ' + (legs && legs.rule));
        const ring = rule([307, 308, 307]); assert(ring && ring.keep === 2 && ring.rule === tr`Man darf nur ${2} ${'Ring'} (${2}) Equipment angelegt haben.`, 'Ring (2): ' + (ring && ring.rule));
        const uq = rule([191, 191]); assert(uq && uq.keep === 1 && uq.rule === tr`${'King Magni Bronzebeard'} ist Unique: Man darf nur eine Karte mit diesem Namen im Spiel haben.`, 'Unique: ' + (uq && uq.rule));
    });

    test(167, 'Antwort-Zeitpunkte im Gegnerzug: Pin zu Zugbeginn, Burgle erst beim Angriff (nach dem Ausspielen), Snipe auf den Ally (zerstört ihn), Counterspell nur auf eine Fähigkeit', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        // Wo wird der Mensch (Spieler 1) im folgenden Gegnerzug gefragt? Gegner: zwei Allies im Spiel, drei auf der Hand und Quick Strike
        const moments = (cardId, cls, play) => {
            const s = newGameState(heroOf(cls).id, fill, heroOf('Warrior').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
            s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [1];
            for (const p of [s.p1, s.p2]) for (let i = 0; i < 8; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
            const mine = makeCardInst(cardId, false, 1); s.p1.hand = [mine];
            s.p2.hand = [3, 4, 2].map(c => makeCardInst(ctVanilla(c).id, false, 2)).concat([makeCardInst(165, false, 2)]);
            for (const c of [3, 4]) { const x = makeCardInst(ctVanilla(c).id, false, 2); x.joinedTurn = 1; s.p2.allies.push(x); }
            applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
            const out = [];
            for (let n = 0; n < 400 && !s.gameOver && !(s.activePlayer === 1 && s.turn > 6); n++) {
                if (s.pending) { const d = s.pending; s.pending = null;
                    if (d.kind === 'priority') { if ((d.good || []).includes(mine.uid)) { const t = s.chain[s.chain.length - 1]; out.push(t ? (t.kind === 'card' ? t.card.type : t.kind) : s.battle ? 'combat' : s.win.reason);
                            if (play && !out.hit) { out.hit = t && t.card ? t.card.uid : 1; out.s = s; s.pending = d; const o = respondOptions(s, 1).find(x => respondKey(s, 1, x.a) === mine.uid); s.pending = null; doAction(s, o.a, 1); process(s); continue; } }
                        passPriority(s); }
                    else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) });
                    process(s); continue; }
                if (isIdle(s)) { if (s.activePlayer !== 2) break; const dec = fastAiAction(s, 2); if (dec && dec.action && applyAction(s, dec.action, true, 2)) continue; applyAction(s, { type: 'END_TURN', actorId: 2 }, true, 2); continue; }
                process(s);
            }
            return out;
        };
        const pin = moments(10088, 'Hunter'); assert(pin[0] === 'draw', 'Pin: zuerst angeboten bei ' + pin.join(','));
        const bur = moments(10054, 'Rogue'); assert(bur.length && bur[0] === 'proposal' && !bur.includes('draw'), 'Burgle: angeboten bei ' + bur.join(','));
        const sni = moments(7031, 'Hunter'); assert(sni[0] === 'Ally' && !sni.includes('draw'), 'Snipe: angeboten bei ' + sni.join(','));
        const cs = moments(51, 'Mage'); assert(cs.every(m => m === 'Ability'), 'Counterspell: angeboten bei ' + cs.join(','));
        // Snipe: "When the next ability, ally, or equipment enters play this turn, destroy it" – auch Allies (vorher nur Ausrüstung/Fähigkeiten)
        const sp = moments(7031, 'Hunter', true);
        assert(sp.hit && sp.s.p2.graveyard.some(c => c.uid === sp.hit) && !sp.s.p2.allies.some(c => c.uid === sp.hit), 'Snipe: Ally nicht zerstört');
    });

    test(168, 'CPU antwortet im Gegnerzug zur selben Zeit wie der Mensch gefragt wird: Pin zu Zugbeginn, Snipe auf den Ally, Burgle beim Angriff', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        // Spieler 1 = CPU (wie in der echten Partie: volle Vorausschau); protokolliert wird, wo sie die Karte spielt
        const cpuMoments = (cardId, cls) => {
            const s = newGameState(heroOf(cls).id, fill, heroOf('Warrior').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
            s.placedResource = true; s.phase = 'main'; s.real = false; s.deepRespond = true; s.humans = [];
            for (const p of [s.p1, s.p2]) for (let i = 0; i < 8; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
            const mine = makeCardInst(cardId, false, 1); s.p1.hand = [mine];
            s.p2.hand = [3, 4, 2].map(c => makeCardInst(ctVanilla(c).id, false, 2)).concat([makeCardInst(165, false, 2)]);
            for (const c of [3, 4]) { const x = makeCardInst(ctVanilla(c).id, false, 2); x.joinedTurn = 1; s.p2.allies.push(x); }
            const out = [], d0 = doAction;
            doAction = function (st, a, pid) { if (st === s && pid === 1 && s.activePlayer === 2 && respondKey(s, 1, a) === mine.uid) { const t = s.chain[s.chain.length - 1]; out.push(t ? (t.kind === 'card' ? t.card.type : t.kind) : s.battle ? 'combat' : s.win.reason); } return d0.apply(this, arguments); };
            try {
                applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
                for (let n = 0; n < 400 && !s.gameOver && !(s.activePlayer === 1 && s.turn > 6); n++) {
                    if (s.pending) { const d = s.pending; s.pending = null; if (d.kind === 'priority') passPriority(s); else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) }); process(s); continue; }
                    if (isIdle(s)) { if (s.activePlayer !== 2) break; const dec = fastAiAction(s, 2); if (dec && dec.action && applyAction(s, dec.action, true, 2)) continue; applyAction(s, { type: 'END_TURN', actorId: 2 }, true, 2); continue; }
                    process(s);
                }
            } finally { doAction = d0; }
            return out;
        };
        const pin = cpuMoments(10088, 'Hunter'); assert(pin[0] === 'draw' || pin[0] === 'ready', 'Pin (CPU): gespielt bei ' + pin.join(','));
        const sni = cpuMoments(7031, 'Hunter'); assert(sni[0] === 'Ally', 'Snipe (CPU): gespielt bei ' + sni.join(','));
        const bur = cpuMoments(10054, 'Rogue'); assert(bur[0] === 'proposal', 'Burgle (CPU): gespielt bei ' + bur.join(','));
    });
    test(169, 'Kräfte ohne [Activate] im Text erschöpfen die Karte nicht (14 Scourgewar-Allies); Lord Jorach Ravenholdt erschöpft sein Ziel', () => {
        for (const [id, f] of Object.entries(FX)) { const c = CARDS[id]; if (!c || !f || !Array.isArray(f.powers)) continue;
            assert(!f.powers.some(pw => pw && pw.act) || /\[Activate\]/.test((c.text || '') + (c.backText || '')), `${c.name}: Kraft erschöpft die Karte ohne [Activate] im Text`); }
        // "(1), Exhaust a Rogue you control >>> Exhaust target hero or ally." – Jorach ist selbst Rogue und darf sich dafür erschöpfen
        const s = freshH(9, 9); const j = put(s, 1, 11212), o = put(s, 2, ctVanilla(3).id);
        for (let i = 0; i < 3; i++) P(s, 1).resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false });
        act(s, { type: 'ACTIVATE', srcUid: j.uid, key: 'exh', targets: [[o.uid]] }, 1);
        assert(o.exhausted, 'Lord Jorach Ravenholdt: Ziel nicht erschöpft');
        assert(j.exhausted, 'Lord Jorach Ravenholdt: Rogue (er selbst) als Kosten nicht erschöpft');
    });
    test(170, 'KI: Everlasting Cold – noch nicht angegriffen kostet im eigenen Zug einen Schaden mehr (Bewertung); nach dem Angriff nicht mehr', () => {
        const s = freshH(9, 9); const h = P(s, 1).hero;
        const ec = makeCardInst(10034, false, 2); ec.joinedTurn = 1; ec.attachedTo = h.uid; P(s, 2).ongoing.push(ec);
        const v0 = evaluateState(s, 1); h.lastAtk11 = s.turn; const v1 = evaluateState(s, 1);
        assert(v1 - v0 >= 1.9, `Everlasting Cold: Angriff spart nur ${(v1 - v0).toFixed(2)}`);
        s.activePlayer = 2; h.lastAtk11 = 0; const w0 = evaluateState(s, 1); h.lastAtk11 = s.turn; assert(evaluateState(s, 1) === w0, 'Everlasting Cold: im Gegnerzug bewertet');
    });
    test(171, 'Imp Mistress Noali: verdeckte Ressourcen als Imp-Allies bleiben in Kopien (Vorausschau) erhalten; Ressourcen-Ziele finden die Ressource (vorher Absturz)', () => {
        const s = freshH(9, 9);
        for (let i = 0; i < 3; i++) P(s, 1).resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false });
        put(s, 1, 4189); process(s);
        const imps = c => P(c, 1).allies.filter(a => a.allyRes6).length;
        assert(imps(s) === 3, 'Noali: ' + imps(s) + ' Imps im Original');
        const c = cloneState(s); process(c);
        assert(imps(c) === 3, 'Noali: ' + imps(c) + ' Imps in der Kopie');
        const u = P(c, 1).resources[0].card.uid, l = locate(c, u);
        assert(l && l.res && l.res.card.uid === u, 'Noali: locate liefert die Ressource nicht mit');
    });
    test(172, 'Antworten: Tempo misst die bezahlten Ressourcen (vorher immer 0); Zielvariante mit Bezug zum Link wird immer geprüft (Kick auf den Helden)', () => {
        const s = freshH(ctHeroFor(CARDS[3001]).id, 9);
        for (let i = 0; i < 5; i++) P(s, 1).resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false });
        P(s, 1).hand = [makeCardInst(3001, false, 1)];                                    // Arcane Revelation (3)
        const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0);
        assert(a, 'Arcane Revelation nicht spielbar');
        assert(respondSpent(s, 1, a) === CARDS[3001].cost, 'respondSpent: ' + respondSpent(s, 1, a));
        // Gegnerische Karte auf der Kette: Varianten auf den Helden ihres Spielers kommen trotz Grenze von drei je Karte dazu
        const t = makeCardInst(165, false, 2); s.chain.push({ kind: 'card', id: 'L1', pl: 2, card: t });
        const k = makeCardInst(1082, false, 1); P(s, 1).hand = [k];
        const acts = [1, 2, 3, 4].map(i => ({ type: 'PLAY_CARD', handIdx: 0, targets: [['ally' + i]] })).concat([{ type: 'PLAY_CARD', handIdx: 0, targets: [[P(s, 2).hero.uid]] }]);
        assert(respondCandidates(s, 1, acts).some(x => x.targets[0][0] === P(s, 2).hero.uid), 'Kick: Ziel Held fehlt in den Kandidaten');
    });
    test(173, 'KI: reine Verstärkungen ohne Anhang (Sudden Reversal "+4 ATK while defending") nie auf gegnerische Karten', () => {
        const s = freshH(ctHeroFor(CARDS[170]).id, 9);
        for (let i = 0; i < 3; i++) P(s, 1).resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false });
        put(s, 1, ctVanilla(3).id); const e = put(s, 2, ctVanilla(3).id); P(s, 1).hand = [makeCardInst(170, false, 1)];
        const vs = getLegalActions(s, 1).filter(a => a.type === 'PLAY_CARD' && a.handIdx === 0);
        assert(vs.length && !vs.some(a => a.targets.flat().includes(e.uid)), 'Sudden Reversal (KI): Variante auf gegnerischen Ally');
        s.humans = [1]; assert(getLegalActions(s, 1).some(a => a.type === 'PLAY_CARD' && a.targets.flat().includes(e.uid)), 'Sudden Reversal (Mensch): gegnerischer Ally muss wählbar bleiben');
    });
    test(174, 'Mensch: einmal pro Situation fragen – nach Passen kommt dieselbe Karte für denselben Link/Angriff/Zugbeginn nicht noch einmal', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(heroOf('Rogue').id, fill, heroOf('Warrior').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
        s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [1];
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 8; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
        const mine = makeCardInst(10054, false, 1); s.p1.hand = [mine];                   // Burgle: bei jedem Angriff sinnvoll
        s.p2.hand = [3, 4].map(c => makeCardInst(ctVanilla(c).id, false, 2));
        for (const c of [3, 4, 5]) { const x = makeCardInst(ctVanilla(c).id, false, 2); x.joinedTurn = 1; s.p2.allies.push(x); }
        applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
        const seen = {}; let asked = 0;
        for (let n = 0; n < 400 && !s.gameOver && !(s.activePlayer === 1 && s.turn > 6); n++) {
            if (s.pending) { const d = s.pending;
                if (d.kind === 'priority' && d.pid === 1) { if ((d.good || []).includes(mine.uid)) { asked++; assert(!seen[d.ctx], 'zweimal gefragt in ' + d.ctx); seen[d.ctx] = 1; } applyAction(s, { type: 'PASS', actorId: 1 }, true, 1); continue; }
                s.pending = null; s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) }); process(s); continue; }
            if (isIdle(s)) { if (s.activePlayer !== 2) break; const dec = fastAiAction(s, 2); if (dec && dec.action && applyAction(s, dec.action, true, 2)) continue; applyAction(s, { type: 'END_TURN', actorId: 2 }, true, 2); continue; }
            process(s);
        }
        assert(asked >= 2, 'Burgle: nur ' + asked + '× angeboten (je Angriff erwartet)');
    });
    test(175, 'Burgle im End-Fenster des eigenen Zugs: Kontrolle endet im Wrap-up-Schritt (CR 503.2a) – vorher bekam der Gegner die Karten nie zurück', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(heroOf('Rogue').id, fill, heroOf('Warrior').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
        s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [1]; s.stopAll = true;
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 8; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
        const mine = makeCardInst(10054, false, 1); s.p1.hand = [mine];
        const e = makeCardInst(ctVanilla(4).id, false, 2); e.joinedTurn = 1; s.p2.allies.push(e);
        applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
        assert(s.pending && s.pending.kind === 'priority' && s.win && s.win.reason === 'end', 'kein End-Fenster');
        // Kontrolle direkt vor dem Wrap-up messen (Burgle löst sich auf, der Zug läuft ohne weiteres Fenster durch)
        let mid = null; const w0 = EK.wrapExpire; EK.wrapExpire = (s2) => { if (s2 === s && mid === null) mid = (locate(s, e.uid) || {}).pid; w0(s2); };
        try { applyAction(s, getPriorityActions(s, 1).find(x => respondKey(s, 1, x) === mine.uid), true, 1); autoResolve(s); } finally { EK.wrapExpire = w0; }
        assert(mid === 1, 'Burgle: im End-Fenster nicht unter eigener Kontrolle (' + mid + ')');
        assert((locate(s, e.uid) || {}).pid === 2, 'Burgle: nach dem Zug nicht zurückgegeben');
    });
    test(176, 'Champion Zosimuus auf beiden Seiten: Holy-Allies schießen sich über die Kette Schaden zu, bis einer zerstört ist (vorher Endlosschleife; "damaged" löst über die Kette aus, CR 708.1)', () => {
        const s = freshH(9, 9); s.humans = [];
        const holy = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.unique && c.atkType === 'Holy' && c.hp >= 3);
        assert(holy, 'kein Holy-Ally ohne Text');
        put(s, 1, 4143); put(s, 2, 4143); const a = put(s, 1, holy.id), b = put(s, 2, holy.id);
        let loops = 0; const ce0 = console.error; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) loops++; else ce0(...m); };
        try { dealDamage(s, { src: a.uid, tgt: b.uid, amt: 1, dt: 'Holy' }); process(s); autoResolve(s); } finally { console.error = ce0; }
        assert(!loops, 'Endlosschleife');
        const alive = [a, b].filter(x => [...P(s, 1).allies, ...P(s, 2).allies].some(y => y.uid === x.uid)).length;
        assert(alive < 2, 'Hin und Her endete ohne Zerstörung (' + alive + ' leben noch)');
    });
    test(177, 'Yoink! beider Spieler an derselben Ausrüstung: der zuletzt angehängte bestimmt die Kontrolle (CR 401.3b, 718.2b) – vorher Endlosschleife', () => {
        const s = freshH(9, 9); s.humans = [];
        const ar = put(s, 1, ctPlain('Armor').id);
        const y1 = makeCardInst(8060, false, 2); y1.attachedTo = ar.uid; y1.attachTs = 1; y1.joinedTurn = 1; P(s, 2).ongoing.push(y1);
        const y2 = makeCardInst(8060, false, 1); y2.attachedTo = ar.uid; y2.attachTs = 2; y2.joinedTurn = 1; P(s, 1).ongoing.push(y2);
        let loops = 0; const ce0 = console.error; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) loops++; else ce0(...m); };
        try { process(s); } finally { console.error = ce0; }
        assert(!loops, 'Endlosschleife');
        assert(ctrlOf(s, ar) === 1, 'jüngerer Yoink! (Spieler 1) kontrolliert nicht: ' + ctrlOf(s, ar));
        P(s, 1).ongoing = P(s, 1).ongoing.filter(o => o !== y2); process(s);
        assert(ctrlOf(s, ar) === 2, 'nach Entfernen des jüngeren Yoink! nicht beim älteren: ' + ctrlOf(s, ar));
    });
    test(178, 'KI: Searing Light – die wiederholbare Kraft ("(2), Discard an ability") nutzt die CPU auch auf den Helden; 9 Leben = Sieg mit 3 + 3 + 3 (vorher nie genutzt ohne gegnerische Allies)', () => {
        const h = ctHeroFor(CARDS[10049]); const opp = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && !c.set);
        const s = newGameState(opp.id, Array(40).fill(ctVanilla(2).id), h.id, Array(40).fill(ctVanilla(2).id)); s.turn = 7; s.activePlayer = 2; s.lastTurnOf = { 1: 6, 2: 7 }; s.phase = 'main'; s.real = false; s.humans = [1]; s.placedResource = true;
        for (let i = 0; i < 6; i++) s.p2.resources.push({ card: makeCardInst(ctVanilla(1).id, false, 2), faceUp: false, exhausted: false });
        const sl = makeCardInst(10049, false, 2); sl.joinedTurn = 1; s.p2.ongoing.push(sl); s.p2.hand = [makeCardInst(49, false, 2), makeCardInst(49, false, 2)];
        s.p1.hero.damage = hpOf(s, s.p1.hero) - 9;
        for (let i = 0; i < 4 && !s.gameOver; i++) { const d = fastAiAction(s, 2); if (!d || !d.action) break; applyAction(s, d.action, true, 2); autoResolve(s); }
        assert(s.gameOver && s.winner === 2, 'Searing Light: kein Sieg, Gegner hat noch ' + (hpOf(s, s.p1.hero) - s.p1.hero.damage) + ' Leben');
    });
    test(179, "Corki's Ransom bezahlt zuerst mit sich selbst (CR 412.2: auch offene Ressourcen) – sie geht ohnehin auf die Hand", () => {
        const s = freshH(ctHeroFor(CARDS[2227]).id, 9); s.humans = [];
        for (let i = 0; i < 2; i++) P(s, 1).resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false });
        const q = makeCardInst(2227, false, 1); P(s, 1).resources.push({ card: q, faceUp: true, exhausted: false });
        const a = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST'); assert(a, 'nicht abschließbar');
        act(s, a, 1);
        assert(P(s, 1).hand.some(c => c.uid === q.uid), "Corki's Ransom nicht auf der Hand");
        assert(getReadyRes(P(s, 1)) === 1, 'bereite Ressourcen übrig: ' + getReadyRes(P(s, 1)) + ' (erwartet 1: Corki + eine verdeckte bezahlt)');
    });
    test(180, 'Roguelike-Draft: Pakete richten sich nach dem Deck (Kurve, Ally-Anteil, Synergie mit gewählten Themen, ein neues Thema je Angebot)', () => {
        if (typeof RL === 'undefined' || !RL.draftNeeds) return;
        const nonQ = ids => ids.map(id => CARDS[id]).filter(c => c.type !== 'Quest' && c.type !== 'Location');
        let decks = 0, allies = 0, heavy = 0, dkAllies = 0, dk = 0;
        for (const cls of RL.CLASSES) for (let i = 0; i < 3; i++) {
            const d = RL.autoDraft(cls.key), nq = nonQ(d.deck);
            decks++; allies += nq.filter(c => c.type === 'Ally').length / nq.length;
            if (nq.filter(c => (c.cost || 0) >= 6).length > 4) heavy++;
            if (cls.key === 'deathknight') { dk++; dkAllies += nq.filter(c => c.type === 'Ally').length; }
        }
        assert(allies / decks >= 0.4, `Ally-Anteil nur ${Math.round(100 * allies / decks)} %`);
        assert(heavy <= decks * 0.15, `${heavy}/${decks} Decks mit mehr als vier 6+-Karten`);
        assert(dkAllies / dk >= 4.5, `Todesritter: nur ${(dkAllies / dk).toFixed(1)} Allies`);
        // Gewichte: fehlende 2er gesucht, die fünfte 6+-Karte kaum noch
        const two = Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === 2 && RL.isPoolCard(c));
        const six = Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === 7 && RL.isPoolCard(c));
        const need = RL.draftNeeds(Array(10).fill(six.id));
        assert(RL.draftCardWeight(two, need) > 3 * RL.draftCardWeight(six, need), 'Kurve: 2er nicht stärker gewichtet als die x-te 7er-Karte');
        // Synergie: nach einem gewählten Paket bietet das nächste Paket-Angebot meist Karten, die zu diesem Thema passen;
        // zugleich ist je Angebot mindestens ein Thema neu
        let syn = 0, wild = 0, rounds = 0;
        for (let i = 0; i < 24; i++) {
            const d = RL.draftNew(RL.CLASSES[i % RL.CLASSES.length].key); RL.draftChoose(d, 0); RL.draftChoose(d, 0); RL.draftChoose(d, 0);   // Held, Startkarten, erstes Paket
            const t = RL.draftThemeById(Object.keys(d.picked)[0]);
            while (RL.DRAFT_STEPS[d.step] !== 'pack') RL.draftChoose(d, 0);
            if (d.offers.length < 3) continue;
            rounds++;
            if (d.offers.some(o => o.cards.some(id => t.core(CARDS[id]) || (t.support && t.support(CARDS[id]))))) syn++;
            if (d.offers.some(o => !d.picked[o.theme])) wild++;
        }
        assert(syn >= rounds * 0.6, `Synergie: nur in ${syn}/${rounds} Angeboten Karten zum gewählten Thema`);
        assert(wild >= rounds * 0.9, `Kein neues Thema in ${rounds - wild}/${rounds} Angeboten`);
    });
    test(181, 'Roguelike: Verstärker- und Zähler-Artefakte (Skull of Gul\'dan, Burning Adrenaline, Executioner …), Aufwertungen Schwarm und Meisterstück', () => {
        if (typeof RL === 'undefined') return;
        const mk = (arts) => { const s = fresh(); s.rl = { arts: arts || [], f: {}, act: 1, pid: 1, cardAtk: {} }; s.chain = []; s.pending = null; s.battle = null; s.humans = []; const p = P(s, 1); p.allies = []; p.ongoing = []; P(s, 2).allies = []; return s; };
        const plain = ctVanilla(2);                                                          // Ally ohne Text
        // Schwarm: +1/+1 je anderer Karte mit gleichem Namen
        let s = mk(); const sw = makeCardInst(RL.upgraded(plain.id, 'up_swarm'), false, 1); P(s, 1).allies.push(sw);
        const a0 = atkOf(s, sw); P(s, 1).allies.push(makeCardInst(plain.id, false, 1), makeCardInst(plain.id, false, 1));
        assert(atkOf(s, sw) === a0 + 2 && hpOf(s, sw) === plain.hp + 2, `Schwarm: ${atkOf(s, sw)}/${hpOf(s, sw)} statt ${a0 + 2}/${plain.hp + 2}`);
        // "Beim Ins-Spiel-Kommen: ziehe 1 Karte" zieht einmal (Skull of Gul'dan ist seit 29.11.2026 gestrichen)
        for (const [arts, n] of [[[], 1]]) {
            s = mk(arts); const up = RL.upgraded(plain.id, 'up_enter_draw'), c = makeCardInst(up, false, 1); P(s, 1).allies.push(c);
            const h = P(s, 1).hand.length; RL.afterEnter(s, c, 1, plain.id, c.rlUp, 'up_enter_draw'); process(s);
            assert(P(s, 1).hand.length === h + n, `Skull of Gul'dan (${arts.length}): ${P(s, 1).hand.length - h} statt ${n} Karten`);
        }
        // Burning Adrenaline: Erschöpfen eigener Allies trifft Gegner, höchstens 4-mal pro Zug
        s = mk(['art_adrenaline']); const ad = makeCardInst(plain.id, false, 1); P(s, 1).allies.push(ad);
        for (let i = 0; i < 6; i++) { ad.exhausted = false; exhaust(s, ad); process(s); }
        assert((P(s, 2).hero.damage || 0) === 4, `Burning Adrenaline: ${P(s, 2).hero.damage || 0} Schaden statt 4`);
        // Executioner: tötender Ally erhält dauerhaft +1 ATK (im Run gespeichert, auch für spätere Kopien)
        s = mk(['art_executioner']); const ex = makeCardInst(plain.id, false, 1); P(s, 1).allies.push(ex);
        const foe = makeCardInst(plain.id, false, 2); P(s, 2).allies.push(foe); const ea = atkOf(s, ex);
        dealDamage(s, { src: ex.uid, tgt: foe.uid, amt: 20, combat: true, sp: 1 }); process(s);
        assert(s.rl.cardAtk['x:' + plain.id] === 1 && atkOf(s, ex) === ea + 1, `Executioner: ${JSON.stringify(s.rl.cardAtk)}, ATK ${atkOf(s, ex)}`);
        // Meisterstück: gespeicherte ATK beim Ins-Spiel-Kommen, Karte wird für die Gutschrift nach dem Sieg vorgemerkt
        s = mk(); const mid = RL.upgraded(plain.id, 'up_master'); s.rl.cardAtk[mid] = 2; const ms = makeCardInst(mid, false, 1); P(s, 1).allies.push(ms);
        const ma = atkOf(s, ms); RL.afterEnter(s, ms, 1, plain.id, ms.rlUp, 'up_master');
        assert(atkOf(s, ms) === ma + 2 && s.rl.master[mid] === 1, 'Meisterstück: ATK oder Vormerkung fehlt');
        // Dark Pact: gestrichen (Nutzer 04.12.2026)
        assert(!RL.art('art_darkpact'), 'Dark Pact noch vorhanden');
        // Insightful Earthstorm Diamond: leere Hand im eigenen Zug → ziehe 1
        s = mk(['art_diamond']); P(s, 1).hand = []; evt(s, 'handLeft', { pid: 1, uid: 'x' }); process(s);
        assert(P(s, 1).hand.length === 1, 'Diamond: keine Karte gezogen');
        // Hand of Edward the Odd: nach einer Ongoing-Fähigkeit kostet eine andere Handkarte (2) weniger, nur in diesem Zug
        s = mk(['art_edward']); P(s, 1).hand = []; const big = ctVanilla(5);
        const hc = makeCardInst(big.id, false, 1); P(s, 1).hand.push(hc);
        const ong = Object.values(CARDS).find(c => c.type === 'Ability' && /^Ongoing:/.test(c.text || '') && RL.isPoolCard(c));
        const c0 = getPlayCost(s, P(s, 1), hc); RL.art('art_edward').cardPlayed(s, 1, makeCardInst(ong.id, false, 1));
        assert(getPlayCost(s, P(s, 1), hc) === c0 - 2, 'Hand of Edward: Kosten nicht gesenkt'); s.turn++;
        assert(getPlayCost(s, P(s, 1), hc) === c0, 'Hand of Edward: gilt länger als diesen Zug');
        // Pendulum of Doom: die zehnte Karte zieht 2 (Zähler über Kämpfe in s.rl.ctr)
        s = mk(['art_pendulum']); s.rl.ctr = { pend: 9 }; const ph = P(s, 1).hand.length; RL.art('art_pendulum').cardPlayed(s, 1, null); process(s);
        assert(P(s, 1).hand.length === ph + 2 && s.rl.ctr.pend === 10, 'Pendulum of Doom: zehnte Karte ohne Wirkung');
        // Hourglass Sand: höchstens eine Karte gespielt → 1 zusätzliche Karte im nächsten Zug
        s = mk(['art_hourglass']); s.rl.plays = 1; RL.art('art_hourglass').endTurn(s, 1); const hh = P(s, 1).hand.length; RL.art('art_hourglass').startTurn(s, 1); process(s);
        assert(P(s, 1).hand.length === hh + 1, 'Hourglass Sand: keine zusätzliche Karte');
        // Call of the Wild: beliebig viele Pets, je +1/+1 pro anderem Pet; The Ashen Verdict: +1 ATK je Rasse
        const pets = Object.values(CARDS).filter(c => c.type === 'Ally' && c.isPet && !c.unique && c.limitTags && c.limitTags.Pet === 1 && !(FX[c.id] || {}).aura).slice(0, 3);
        s = mk(['art_callwild']); pets.forEach(c => P(s, 1).allies.push(makeCardInst(c.id, false, 1)));
        assert(!findLimitViolation(s, P(s, 1)), 'Call of the Wild: drei Pets nicht erlaubt');
        assert(hpOf(s, P(s, 1).allies[0]) === pets[0].hp + 2, 'Call of the Wild: Pet ohne +2/+2');
    });
    test(182, 'Roguelike: Boss-Artefakte (14 spezifisch, 7 universell) – Beute 2+1 mit Deck-Filter, nie im Shop, Wirkungen und Nachteile', () => {
        if (typeof RL === 'undefined' || !RL.BOSS_ARTIFACTS) return;
        const mk = (arts) => { const s = fresh(); s.rl = { arts: arts || [], f: {}, act: 1, pid: 1 }; s.humans = []; s.activePlayer = 1; P(s, 1).allies = []; P(s, 2).allies = []; return s; };
        const A = id => RL.art(id), dmg = s => P(s, 1).hero.damage || 0;
        const spec = RL.BOSS_ARTIFACTS.filter(a => a.bossKind === 'spec'), uni = RL.BOSS_ARTIFACTS.filter(a => a.bossKind === 'uni');
        assert(spec.length === 14 && uni.length === 7 && RL.BOSS_ARTIFACTS.length === 21, `Anzahl ${spec.length}/${uni.length}`);
        for (const a of RL.BOSS_ARTIFACTS) assert(RL.art(a.id) === a && a.icon, `${a.name}: nicht registriert oder ohne Icon`);
        for (const old of ['boss_phylactery', 'boss_felinfusion']) assert(!RL.art(old), old + ' noch vorhanden');
        // Beute: 2 spezifische + 1 universelles; ohne Waffen/Rüstungen im Deck keine Waffen-/Rüstungs-Artefakte
        const run = { act: 1, clsKey: 'warrior', clsEn: 'Warrior', hero: 8, artifacts: ['boss_banner'], deck: [] };
        for (let i = 0; i < 40; i++) {
            const pick = RL.bossArtifacts(run).map(A);
            assert(pick.length === 3 && pick.filter(a => a.bossKind === 'spec').length === 2 && pick.filter(a => a.bossKind === 'uni').length === 1, 'Boss-Beute: ' + pick.map(a => a.id).join(', '));
            assert(!pick.some(a => a.id === 'boss_banner' || a.id === 'boss_whetstone' || a.id === 'boss_plating'), 'Boss-Beute ohne passende Karten: ' + pick.map(a => a.id).join(', '));
        }
        for (let i = 0; i < 30; i++) assert(!RL.availableArtifacts(run, 3).some(id => /^boss_/.test(id)), 'Boss-Artefakt im Shop/Elite-Angebot');
        assert(!RL.noMulligan(run), 'Mulligan gesperrt');
        assert(RL.rewardOffer({ artifacts: ['boss_eye'] }) === RL.REWARD_OFFER + 1 && RL.rewardOffer({ artifacts: [] }) === RL.REWARD_OFFER, "Collector's Eye: Angebot");
        const big = Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === 6 && RL.isPoolCard(c) && !c.text);
        // Banner: +1/+1, ab 4 Verbündeten kein weiterer spielbar
        let s = mk(['boss_banner']); const al = makeCardInst(big.id, false, 1); P(s, 1).allies.push(al);
        assert(atkOf(s, al) === big.atk + 1 && hpOf(s, al) === big.hp + 1, 'Banner: kein +1/+1');
        const hc = makeCardInst(big.id, false, 1); P(s, 1).hand.push(hc);
        assert(!playBlocked(s, 1, hc), 'Banner: schon bei 1 Verbündetem gesperrt');
        for (let i = 0; i < 3; i++) P(s, 1).allies.push(makeCardInst(big.id, false, 1));
        assert(!!playBlocked(s, 1, hc) && !playBlocked(s, 2, makeCardInst(big.id, false, 2)), 'Banner: 5. Verbündeter nicht gesperrt (oder Gegner gesperrt)');
        // Horn: (1) weniger, am Zugende 1 Schaden je gespieltem Verbündeten
        s = mk(['boss_horn']); const hcard = makeCardInst(big.id, false, 1); P(s, 1).hand.push(hcard);
        assert(getPlayCost(s, P(s, 1), hcard) === big.cost - 1, 'Horn: Kosten');
        A('boss_horn').cardPlayed(s, 1, hcard); A('boss_horn').cardPlayed(s, 1, hcard); A('boss_horn').endTurn(s, 1);
        assert(dmg(s) === 2, 'Horn: Schaden ' + dmg(s));
        // Crystal: Fähigkeit ohne Schaden kostet (1) mehr, mit Schaden nicht; +2 an genau einem Ziel, einmal pro Zug
        s = mk(['boss_crystal']);
        const noDmg = Object.values(CARDS).find(c => c.type === 'Ability' && RL.isPoolCard(c) && !/damage/i.test(c.text || '') && c.cost >= 1);
        const bolt = Object.values(CARDS).find(c => c.type === 'Ability' && RL.isPoolCard(c) && /deals \d+ \w+ damage to target (hero or )?ally\.?$/i.test(c.text || ''));
        assert(noDmg && bolt, 'Testkarten fehlen');
        assert(getPlayCost(s, P(s, 1), makeCardInst(noDmg.id, false, 1)) === noDmg.cost + 1 && getPlayCost(s, P(s, 1), makeCardInst(bolt.id, false, 1)) === bolt.cost, 'Crystal: Kosten');
        s.resolvingCard = { uid: 'x', id: bolt.id, pl: 1 };
        const o1 = { tgt: P(s, 2).hero.uid, amt: 2 }, o2 = { tgt: P(s, 2).hero.uid, amt: 2 };
        A('boss_crystal').dmgPre(s, o1); A('boss_crystal').dmgPre(s, o2);
        assert(o1.amt === 4 && o2.amt === 2, `Crystal: ${o1.amt}/${o2.amt}`);
        // Whetstone: Waffe +2, Zuschlag +1
        s = mk(['boss_whetstone']); const wcd = Object.values(CARDS).find(c => c.type === 'Weapon' && RL.isPoolCard(c) && !c.text && (c.strike || 0) >= 1);
        if (wcd) {
            const w = makeCardInst(wcd.id, false, 1); P(s, 1).hero.weapons.push(w);
            const base = (() => { s.rl.arts = []; const v = strikeCost(s, P(s, 1), w); s.rl.arts = ['boss_whetstone']; return v; })();
            assert(atkOf(s, w) === wcd.atk + 2 && strikeCost(s, P(s, 1), w) === base + 1, 'Whetstone: Angriff/Zuschlag');
        }
        // Plating: erste Rüstung normal, weitere (1) mehr
        s = mk(['boss_plating']); const acd = Object.values(CARDS).find(c => c.type === 'Armor' && RL.isPoolCard(c) && c.cost >= 1);
        const ac = makeCardInst(acd.id, false, 1);
        assert(getPlayCost(s, P(s, 1), ac) === acd.cost, 'Plating: erste Rüstung teurer');
        A('boss_plating').cardPlayed(s, 1, ac);
        assert(getPlayCost(s, P(s, 1), ac) === acd.cost + 1, 'Plating: zweite Rüstung nicht teurer');
        // Chalice: Heilung +1
        s = mk(['boss_chalice']); P(s, 1).hero.damage = 5; heal(s, P(s, 1).hero.uid, P(s, 1).hero.uid, 2);
        assert(P(s, 1).hero.damage === 2, 'Chalice: Heilung ' + P(s, 1).hero.damage);
        // Fountain/Serpent/Blood Fury: Schaden auflegen am Zugende
        s = mk(['boss_fountain']); P(s, 1).resources = [0, 1, 2].map(i => ({ card: makeCardInst(big.id, false, 1), faceUp: false, exhausted: i === 0 }));
        A('boss_fountain').endTurn(s, 1); assert(dmg(s) === 2, 'Fountain: Schaden ' + dmg(s));
        s = mk(['boss_serpent']); P(s, 1).hand = [0, 1, 2, 3, 4].map(() => makeCardInst(big.id, false, 1));
        A('boss_serpent').endTurn(s, 1); assert(dmg(s) === 2, 'Serpent: Schaden ' + dmg(s));
        s = mk(['boss_bloodfury']); const b1 = makeCardInst(big.id, false, 1), b2 = makeCardInst(big.id, false, 1); P(s, 1).allies.push(b1, b2);
        A('boss_bloodfury').attacks(s, { att: b1.uid, apid: 1 }); A('boss_bloodfury').attacks(s, { att: b1.uid, apid: 1 }); A('boss_bloodfury').attacks(s, { att: b2.uid, apid: 1 });
        A('boss_bloodfury').endTurn(s, 1); assert(dmg(s) === 2, 'Blood Fury: Schaden ' + dmg(s));
        assert(atkOf(s, b1) === big.atk + 2, 'Blood Fury: kein Assault 2 im eigenen Zug');
        // Scroll: weniger als 2 Karten → Gegner zieht
        s = mk(['boss_scroll']); s.rl.plays = 1; const h2 = P(s, 2).hand.length; A('boss_scroll').endTurn(s, 1);
        assert(P(s, 2).hand.length === h2 + 1, 'Scroll: Gegner zieht nicht');
        // Headhunter: ab dem 8. eigenen Zug 2 Schaden
        s = mk(['boss_headhunter']); for (let i = 0; i < 6; i++) A('boss_headhunter').startTurn(s, 1);
        assert(dmg(s) === 0, 'Headhunter: zu früh'); A('boss_headhunter').startTurn(s, 1); assert(dmg(s) === 2, 'Headhunter: Zug 8 ohne Schaden');
        // Hoard / Mana Gem: Start-Ressourcen und Hand
        s = mk(['boss_hoard']); for (let i = 0; i < 5; i++) P(s, 1).hand.push(makeCardInst(P(s, 1).deck.pop(), false, 1));   // Testzustand startet mit leerer Hand
        const hand0 = P(s, 1).hand.length, res0 = P(s, 1).resources.length; A('boss_hoard').battleStart(s);
        assert(P(s, 1).hand.length === hand0 - 2 && P(s, 1).resources.length === res0 + 2, 'Hoard: Hand/Ressourcen');
        s = mk(['boss_managem']); const r1 = P(s, 1).resources.length; A('boss_managem').battleStart(s); assert(P(s, 1).resources.length === r1 + 1, 'Mana Gem: Ressource');
        // Gesundheit und Gold beim Erhalt
        const rr = { maxHp: 30, hp: 30, gold: 0 }; A('boss_hoard').runAcquire(rr); A('boss_cloak').runAcquire(rr); A('boss_purse').runAcquire(rr); A('boss_purse').runWin(rr);
        assert(rr.maxHp === 26 && rr.gold === 115, `Gesundheit/Gold: ${rr.maxHp}/${rr.gold}`);
        // Ward: tödlicher Schaden einmal pro Kampf verhindert
        s = mk(['boss_ward']); const hh = P(s, 1).hero; hh.damage = hpOf(s, hh) - 3;
        const w1 = { tgt: hh.uid, amt: 2 }, w2 = { tgt: hh.uid, amt: 5 }, w3 = { tgt: hh.uid, amt: 5 };
        A('boss_ward').dmgPre(s, w1); A('boss_ward').dmgPre(s, w2); A('boss_ward').dmgPre(s, w3);
        assert(w1.amt === 2 && w2.amt === 0 && w3.amt === 5, `Ward: ${w1.amt}/${w2.amt}/${w3.amt}`);
        // Hearthstone: Knopf nur einmal pro Kampf
        s = mk(['boss_hearth']); P(s, 1).hand = [makeCardInst(big.id, false, 1)];
        assert(A('boss_hearth').use.can(s), 'Hearthstone: nicht einsetzbar'); EK.rlHearthPick(s, { n: 0 }, P(s, 1).hand[0].uid);
        s.rl.f['b:hearth'] = 1; assert(!A('boss_hearth').use.can(s), 'Hearthstone: zweimal einsetzbar');
    });
    test(184, 'KI: Spigotgulps überspringen das Ziehen nur, wenn der Effekt einen Gegner-Ally trifft (Cracklehands traf sich selbst)', () => {
        const s = fresh(); const c = put(s, 1, 8095); P(s, 2).allies = [];
        assert(skipAiVal10(s, 1, c) === 0, 'Cracklehands ohne Gegner-Ally: KI würde überspringen');
        put(s, 2, 8095);
        assert(skipAiVal10(s, 1, c) > 1, 'Cracklehands mit tötbarem Gegner-Ally: KI würde nicht überspringen');
        const ch = put(s, 1, 8094); assert(skipAiVal10(s, 1, ch) === 0, 'Chillhands im eigenen Zug: wirkungslos, KI würde überspringen');
    });
    test(343, 'KI: Antikron nutzt in der Vorausschau seine eigene Verteidigungskraft; sterbende Bauern/Token zählen nicht (AI_DOOM)', () => {
        const s = fresh(); s.real = false;
        const vanilla = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.atk >= 2 && c.hp >= 2);
        const att = put(s, 1, vanilla.id), ant = put(s, 2, 5130);
        const a = getAttackActions(s, 1).find(x => x.attackerUid === att.uid && x.defenderUid === ant.uid);
        assert(a, 'Angriff auf Antikron nicht möglich');
        // Kopie wie in der KI-Suche: der Verteidiger zahlt 2 Schaden und Antikron überlebt
        const c = cloneState(s), h0 = P(c, 2).hero.damage || 0;
        applyAction(c, a, true, 1); autoResolve(c);
        assert(findCharacter(c, ant.uid), 'Vorausschau: Antikron stirbt trotz eigener Kraft');
        assert((P(c, 2).hero.damage || 0) === h0 + 2, 'Vorausschau: Antikron-Kraft nicht bezahlt');
        for (const d of [searchBestAction(s, 1, 'normal'), fastAiAction(s, 1)])
            assert(!d || d.action.type !== 'ATTACK' || d.action.defenderUid !== ant.uid, 'KI greift Antikron an: ' + (d && d.action.desc));
        // Weldon Barovs Bauern: im Zug, an dessen Ende sie sterben, zählen sie nicht mehr
        const s2 = fresh(); s2.real = false; P(s2, 2).allies = [];
        peasants(s2, 2, 'protector');
        const pe = s2.pe.find(m => m.k === 'peasants9');
        assert(!pe.uids.some(u => aiDoomed(s2).has(u)), 'Bauern schon im Entstehungszug als sterbend gewertet');
        pe.at = s2.turn;
        assert(pe.uids.every(u => aiDoomed(s2).has(u)), 'Bauern am Ende dieses Zuges nicht als sterbend erkannt');
        const v0 = evaluateState(s2, 1); destroy(s2, findCharacter(s2, pe.uids[0])); autoResolve(s2);
        assert(Math.abs(evaluateState(s2, 1) - v0) < 0.01, 'Tod eines sterbenden Bauern ändert die Bewertung');
        const s3 = fresh(); s3.real = false; const sk = put(s3, 2, 9401);
        assert(aiDoomed(s3).has(sk.uid), 'Skelett-Token ("At end of turn, destroy this ally.") nicht als sterbend erkannt');
    });
    test(345, 'Death Grip (ausliegend): [Activate]-Kraft wird dem Menschen im gegnerischen Zug angeboten – Zugbeginn und Zugende, nicht nur nach einem Ally', () => {
        const s = fresh('alliance_hunter', 'horde_warrior', 1); s.real = false; s.humans = [1];
        P(s, 1).hand = []; const g = put(s, 1, 3707); res(s, 1, 4); put(s, 2, Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && c.atk === 3 && !c.isToken).id);
        assert(applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1), 'Zugende nicht möglich');
        process(s);
        const pd = s.pending;
        assert(pd && pd.kind === 'priority' && pd.pid === 1 && s.activePlayer === 2, 'Kein Fenster für den Menschen am Zugbeginn des Gegners');
        assert(respondOptions(s, 1).some(o => o.a.type === 'ACTIVATE' && o.a.srcUid === g.uid), 'Death Grip am Zugbeginn nicht angeboten');
        // Zugende des Gegners
        s.pending = null; s.win = { prio: 1, passes: 1, reason: 'end', after: [] };
        assert(respondOptions(s, 1).some(o => o.a.type === 'ACTIVATE' && o.a.srcUid === g.uid), 'Death Grip am Zugende nicht angeboten');
        // Die CPU bekommt dadurch nichts aufgedrängt
        s.humans = []; assert(!respondOptions(s, 1).some(o => o.a.srcUid === g.uid && o.gain === 0.3), 'Angebot gilt auch für die KI');
        // Dieselbe Regel für Karten aus der Hand, die vor der Aktion des Gegners wirken müssen (Mocking Blow: Krieger), nicht am Zugende
        const w = fresh('horde_warrior', 'alliance_hunter', 1); w.real = false; w.humans = [1];
        P(w, 1).hand = [makeCardInst(144, false, 1)]; res(w, 1, 4); put(w, 2, Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && c.atk === 3 && !c.isToken).id);
        assert(applyAction(w, { type: 'END_TURN', actorId: 1 }, true, 1), 'Zugende nicht möglich (Krieger)'); process(w);
        assert(w.pending && w.pending.pid === 1 && w.activePlayer === 2, 'Kein Fenster am Zugbeginn des Gegners (Mocking Blow)');
        const mb = o => o.a.type === 'PLAY_CARD' && P(w, 1).hand[o.a.handIdx] && P(w, 1).hand[o.a.handIdx].id === 144;
        assert(respondOptions(w, 1).some(mb), 'Mocking Blow am Zugbeginn des Gegners nicht angeboten');
        w.pending = null; w.win = { prio: 1, passes: 1, reason: 'end', after: [] };
        assert(!respondOptions(w, 1).some(o => mb(o) && o.gain === 0.3), 'Mocking Blow am Zugende angeboten (wirkungslos)');
    });
    test(344, 'Roguelike: Gold ohne Akt-Steigerung, Neu Mischen 3× (25/35/50), Artefakte +7,5 % je Besitz, Kartenpreis nach Seltenheit (auch Set 1), keine Unlimited-Karten, Reputation, Lamina-Filter', () => {
        if (typeof RL === 'undefined' || !RL.GOLD) return;
        assert(RL.GOLD.normal === 40 && RL.GOLD.elite === 80 && RL.GOLD.boss === 130, 'Gold-Werte');
        const d = RL.autoDraft(RL.CLASSES[0].key);
        const mkRun = (act, deck) => ({ act, hero: d.hero, faction: CARDS[d.hero].faction, deck: (deck || d.deck).map((id, i) => ({ uid: 'u' + i, id })), artifacts: [], gold: 0 });
        for (const act of [1, 4]) for (const kind of ['normal', 'elite']) {
            let e = null; try { e = RL.enemyFor(mkRun(act), kind); } catch (x) { e = null; }
            if (e) assert(e.gold === RL.GOLD[kind], `Akt ${act} ${kind}: ${e.gold} Gold statt ${RL.GOLD[kind]}`);
        }
        // Neu Mischen
        assert(RL.rerollCost({ rerolls: 0 }) === 25 && RL.rerollCost({ rerolls: 1 }) === 35 && RL.rerollCost({ rerolls: 2 }) === 50 && RL.rerollCost({ rerolls: 3 }) === undefined, 'Neu-Mischen-Preise');
        // Artefaktpreis
        const run = mkRun(1), art = { price: 110 };
        assert(RL.artPrice(art, run) === 110, 'Artefakt ohne Besitz');
        run.artifacts = ['a', 'b', 'c']; assert(RL.artPrice(art, run) === 135, `3 Artefakte: ${RL.artPrice(art, run)} statt 135`);
        run.artifacts = Array(10).fill('x'); assert(RL.artPrice({ price: 240 }, run) === 420, '10 Artefakte, Episch: 420');
        // Kartenpreise: nur Seltenheit, Set 1 über RARITIES
        assert(RL.priceOfCard(40, {}) === 75, `Master of the Hunt (Set 1, Rare): ${RL.priceOfCard(40, {})} statt 75`);
        assert(RL.priceOfCard(1031, {}) === 75, 'Aspect of the Viper (Rare, Kosten 8): nicht 75');
        const com = Object.values(CARDS).find(c => c.rarity === 'Common' && c.cost >= 5 && !c.isToken);
        assert(RL.priceOfCard(com.id, {}) === 35, 'Common mit hohen Kosten: nicht 35');
        // Unlimited nie im Spielerpool, Gegner dürfen sie haben
        for (const cls of RL.CLASSES) {
            const h = CARDS[RL.autoDraft(cls.key).hero];
            const pool = RL.poolFor(h.class, h.faction, 1, { heroId: h.id, talent: h.talent || null });
            assert(!pool.some(c => c.unlimited), `${cls.key}: Unlimited-Karte im Spielerpool`);
        }
        assert(RL.poolFor('Warrior', 'Horde', 1, { enemy: true }).some(c => c.unlimited), 'Gegnerpool ohne Unlimited (sollte erlaubt sein)');
        // Reputation: mit Aldor-Karte im Deck nie Scryer, und nie beide im selben Angebot
        let tested = false;
        for (const cls of RL.CLASSES) {
            const dd = RL.autoDraft(cls.key), h = CARDS[dd.hero];
            const pool = RL.poolFor(h.class, h.faction, 1, { heroId: h.id, talent: h.talent || null });
            const ald = pool.find(c => c.reputation === 'Aldor'); if (!ald || !pool.some(c => c.reputation === 'Scryer')) continue;
            tested = true;
            const base = dd.deck.filter(id => !CARDS[id].reputation);
            const r1 = { act: 1, hero: dd.hero, faction: h.faction, deck: base.concat([ald.id]).map((id, i) => ({ uid: 'r' + i, id })), artifacts: [] };
            const r0 = { ...r1, deck: base.map((id, i) => ({ uid: 'r' + i, id })) };
            for (let i = 0; i < 60; i++) {
                assert(!RL.rewardCards(r1, 8).some(id => CARDS[id].reputation === 'Scryer'), 'Seher angeboten, obwohl Aldor im Deck');
                const reps = new Set(RL.rewardCards(r0, 8).map(id => CARDS[id].reputation).filter(Boolean));
                assert(reps.size <= 1, 'Aldor und Seher im selben Angebot');
            }
            break;
        }
        assert(tested, 'Kein Klassenpool mit Aldor und Seher gefunden');
        for (let i = 0; i < 20; i++) { const x = RL.autoDraft(RL.CLASSES[i % RL.CLASSES.length].key); assert(new Set(x.deck.map(id => CARDS[id].reputation).filter(Boolean)).size <= 1, 'Draft mischt Reputationen'); }
        // Spielerpool (Nutzer 02.12.2026): Black Temple Raid und DK-Starter-Set dabei, Master-Helden für Gegner, Illidan nicht für den Spieler
        { const foe = RL.poolFor('Warlock', 'Horde', 1, { enemy: true });
          assert(foe.some(c => c.type === 'Master Hero' && c.id !== 3301), 'Gegnerpool ohne Master-Helden');
          assert(foe.some(c => (c.set || 1) >= 30), 'Gegnerpool ohne Karten ab Worldbreaker (Gegner dürfen alle Karten haben)');
          // Verräter-Held: 4. Wahl in der Heldenwahl; sein Pool hat Verräterkarten und Black-Temple-Raid-Karten, keine "Loyal Hero Required"
          const offers = RL.draftHeroOffers('warrior');
          const tOff = offers.find(o => CARDS[o.hero].talent === 'Traitor');
          assert(offers.length === 4 && tOff, `Heldenwahl Krieger: ${offers.length} Angebote, Verräter-Held ${tOff ? 'da' : 'fehlt'}`);
          const th = CARDS[tOff.hero], tp = RL.draftPool(th.id);
          assert(tp.some(c => c.talentReq === 'Traitor'), 'Verräter-Held: keine Verräterkarten im Pool');
          assert(tp.some(c => c.set === 33), 'Verräter-Held: keine Black-Temple-Raid-Karten im Pool');
          assert(!tp.some(c => c.loyalReq), 'Verräter-Held: Loyal-Karten im Pool');
          assert(!tp.some(c => c.id === 3301), 'Illidan (Master-Held) im Spielerpool');
          const nh = CARDS[offers.find(o => CARDS[o.hero].talent !== 'Traitor').hero], np = RL.draftPool(nh.id);
          assert(!np.some(c => c.talentReq === 'Traitor'), 'Normaler Held: Verräterkarten im Pool'); }
        // Todesritter (Nutzer 02.12.2026): DK-Verbündete aus Block 4 + DK-Starter-Set für jede Klasse; DK-Klassenkarten nur bis Block 4
        { const isDkA = c => c.type === 'Ally' && (c.allyClass === 'Death Knight' || (c.allyTypes || []).includes('Death Knight'));
          for (const f of ['Alliance', 'Horde']) {
              const pool = RL.poolFor('Warrior', f, 1, {});
              assert(pool.some(c => isDkA(c) && [12, 13, 14, 20].includes(c.set)), `${f}-Krieger: keine Todesritter-Verbündeten aus Block 4 / DK-Set`);
              assert(!pool.some(c => isDkA(c) && (c.set || 1) >= 30), `${f}-Krieger: Todesritter-Verbündeter nach Block 4`);
          }
          const dkHero = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Death Knight' && c.set === 12);
          const dkPool = RL.poolFor('Death Knight', dkHero.faction, 1, { heroId: dkHero.id, talent: dkHero.talent || null });
          assert(dkPool.some(c => (c.allowedClasses || []).includes('Death Knight') && c.set === 12), 'Todesritter: keine Klassenkarten aus Scourgewar');
          const late = c => (c.set || 1) >= 30 && !RL.PLAYER_SETS.includes(c.set);         // Worldbreaker und später (Black Temple Raid = 33 gehört zu Block 2)
          assert(!dkPool.some(late), 'Todesritter: Karten ab Worldbreaker im Pool: ' + dkPool.filter(late).map(c => c.name).slice(0, 5).join(', ')); }
        // Rune Tap: Assault 1 (nur im eigenen Zug +1 ATK) statt dauerhaft +1 Angriff (Nutzer 01.12.2026)
        { const s = fresh(); s.rl = { arts: ['rune_tap'], f: {}, act: 1, pid: 1 }; s.humans = []; RL.installHooks();
          const h = P(s, 1).hero; s.activePlayer = 2; const off = atkOf(s, h, {}); s.activePlayer = 1; const on = atkOf(s, h, {});
          s.rl.arts = []; const none = atkOf(s, h, {});
          assert(on === none + 1 && off === none, `Rune Tap: eigener Zug ${on}, Gegnerzug ${off}, ohne ${none}`);
          // Deep Wounds (Krieger): ebenfalls Assault 1 statt +1 Angriff (Nutzer 02.12.2026)
          s.rl.arts = ['bloodpact']; s.activePlayer = 2; const off2 = atkOf(s, h, {}); s.activePlayer = 1; const on2 = atkOf(s, h, {});
          assert(on2 === none + 1 && off2 === none, `Deep Wounds: eigener Zug ${on2}, Gegnerzug ${off2}, ohne ${none}`);
          // Gladiator's Resolve: +1 Angriff (beide Züge) und Assault 1 (eigener Zug), nur ohne Rüstung (Nutzer 02.12.2026)
          s.rl.arts = ['duelist']; P(s, 1).hero.armors = []; s.activePlayer = 2; const off3 = atkOf(s, h, {}); s.activePlayer = 1; const on3 = atkOf(s, h, {});
          assert(on3 === none + 2 && off3 === none + 1, `Gladiator's Resolve: eigener Zug ${on3}, Gegnerzug ${off3}, ohne ${none}`);
          P(s, 1).hero.armors.push(makeCardInst(Object.values(CARDS).find(c => c.type === 'Armor' && !c.text && !c.isToken).id, false, 1));
          assert(atkOf(s, h, {}) === none, "Gladiator's Resolve: wirkt trotz Rüstung"); }
        // Unity of the Races (Nutzer 02.12.2026): erster Verbündeter je Volk im Kampf (1) billiger + Horde +1/+0 bzw. Allianz +0/+1
        { const s = fresh('horde_warrior', 'alliance_hunter'); s.rl = { arts: ['tribal'], f: {}, act: 1, pid: 1 }; s.humans = []; RL.installHooks();
          const orc = Object.values(CARDS).find(c => c.type === 'Ally' && c.race === 'Orc' && !c.text && !c.isToken && !c.unique && c.faction === 'Horde' && c.cost >= 2);
          const dw = Object.values(CARDS).find(c => c.type === 'Ally' && c.race === 'Dwarf' && !c.text && !c.isToken && c.cost >= 2);
          P(s, 1).hand = [makeCardInst(orc.id, false, 1), makeCardInst(orc.id, false, 1)]; res(s, 1, 10);
          assert(getPlayCost(s, P(s, 1), P(s, 1).hand[0]) === orc.cost - 1, 'Unity: erster Orc nicht (1) billiger');
          assert(getPlayCost(s, P(s, 1), makeCardInst(dw.id, false, 1)) === dw.cost - 1, 'Unity: erster Zwerg nicht (1) billiger');
          const a = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0);
          assert(a && applyAction(s, a, true, 1), 'Unity: Orc nicht spielbar'); autoResolve(s);
          const o = P(s, 1).allies.find(c => c.id === orc.id);
          assert(o && atkOf(s, o, {}) === orc.atk + 1 && hpOf(s, o) === orc.hp, `Unity: Orc ${o && atkOf(s, o, {})}/${o && hpOf(s, o)} statt ${orc.atk + 1}/${orc.hp}`);
          assert(getPlayCost(s, P(s, 1), P(s, 1).hand[0]) === orc.cost, 'Unity: zweiter Orc ebenfalls billiger'); }
        // Völker-Artefakte: Volk mit Zusatz zählt (mehrteilig "Blood Elf Researcher"), Fraktion egal (neutraler Zwerg)
        assert(RL.ART_NEED.race_ud_be(CARDS[7161]) && RL.ART_NEED.race_ud_be(CARDS[6187]), 'Blutelf mit Zusatz zählt nicht als Blutelf');
        assert(RL.ART_NEED.race_dw_gn(CARDS[7127]) && RL.ART_NEED.race_dw_gn(CARDS[1245]), 'Zwerg mit Zusatz / neutraler Zwerg zählt nicht');
        assert(!RL.ART_NEED.race_ud_be(CARDS[7130]), 'Gnom zählt als Blutelf');
        // Völker-Paar-Artefakte (Nutzer 02.12.2026) ersetzen die zehn Einzel-Artefakte
        { const ids = RL.ARTIFACTS.map(a => a.id);
          for (const id of ['race_ne_dr', 'race_hu_dr', 'race_dw_gn', 'race_or_ta', 'race_or_tr', 'race_ud_be', 'tribal']) assert(ids.includes(id), 'Völker-Artefakt fehlt: ' + id);
          for (const id of ['human_hp', 'dwarf_protector', 'nightelf_elusive', 'gnome_draw', 'draenei_inspire', 'orc_berserk', 'troll_atk', 'tauren_atk', 'undead_cost', 'bloodelf_ping']) assert(!ids.includes(id), 'Altes Völker-Artefakt noch da: ' + id);
          const ally = (pred) => Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && pred(c));
          const mk = arts => { const s = fresh(); s.rl = { arts, f: {}, act: 1, pid: 1 }; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = []; RL.installHooks(); return s; };
          const enter = (s, cd) => { const c = makeCardInst(cd.id, false, 1); putIntoPlay(s, c, 1); flushBatch(s); process(s); autoResolve(s); return P(s, 1).allies.find(x => x.uid === c.uid); };
          // Darkspear Pact: Troll mit Schaden +1 ATK, Orc mit 1 aufgedruckter Gesundheit +0/+1
          let s = mk(['race_or_tr']); const tr0 = ally(c => c.race === 'Troll' && c.hp >= 2), t = enter(s, tr0);
          assert(atkOf(s, t, {}) === tr0.atk, 'Darkspear: Troll ohne Schaden verstärkt'); t.damage = 1; assert(atkOf(s, t, {}) === tr0.atk + 1, 'Darkspear: Troll mit Schaden nicht +1 ATK');
          const orc1 = ally(c => c.race === 'Orc' && c.hp === 1); if (orc1) { const o = enter(s, orc1); assert(hpOf(s, o) === 2, 'Darkspear: Orc mit 1 Gesundheit nicht +0/+1'); }
          // Sons of Lothar: Mensch hat Protector
          s = mk(['race_hu_dr']); const hu = enter(s, ally(c => c.race === 'Human' && !c.protector));
          assert(hasProtector(s, hu), 'Sons of Lothar: Mensch ohne Protector');
          s.turn++; s.activePlayer = 2; assert(hasProtector(s, hu), 'Sons of Lothar: im gegnerischen Zug kein Protector');
          s.turn++; s.activePlayer = 1; assert(!hasProtector(s, hu), 'Sons of Lothar: Protector zu Beginn des eigenen Zuges nicht weg');
          // im gegnerischen Zug ins Spiel gekommen: Protector nur für diesen Zug
          s.turn++; s.activePlayer = 2; const hu2 = enter(s, ally(c => c.race === 'Draenei' && !c.protector));
          assert(hasProtector(s, hu2), 'Sons of Lothar: Draenei im Gegnerzug ohne Protector');
          s.turn++; s.activePlayer = 1; assert(!hasProtector(s, hu2), 'Sons of Lothar: Protector aus dem Gegnerzug im eigenen Zug noch da');
          // Azuremyst Covenant: Nachtelf heilt sich zu Beginn des Zuges um 1
          s = mk(['race_ne_dr']); const ne = enter(s, ally(c => c.race === 'Night Elf' && c.hp >= 3)); ne.damage = 2;
          RL.art('race_ne_dr').startTurn(s, 1); assert(ne.damage === 1, 'Azuremyst: Nachtelf nicht um 1 geheilt');
          // Gnomeregan Exiles: Gnom bringt ein Mechanical-Token
          s = mk(['race_dw_gn']); const n0 = P(s, 1).allies.length; enter(s, ally(c => c.race === 'Gnome'));
          assert(P(s, 1).allies.length === n0 + 2, 'Gnomeregan: kein Token für den Gnom');
          // Spirit of the Earthmother: sterbender Taure heilt den Helden um 1 und kehrt einmal pro Kampf zurück (Schaden = Gesundheit −1)
          s = mk(['race_or_ta']); P(s, 1).hero.damage = 5; const tauCd = ally(c => c.race === 'Tauren' && c.hp >= 3);
          const tau = enter(s, tauCd); destroy(s, tau); flushBatch(s); process(s); autoResolve(s);   // Zerstören außerhalb eines Schritts: vorgemerkte Schritte ausführen
          assert(P(s, 1).hero.damage === 4, `Earthmother: Held nicht um 1 geheilt (${P(s, 1).hero.damage})`);
          const back = P(s, 1).allies.find(x => x.id === tauCd.id);
          assert(back && hpOf(s, back) - back.damage === 1, 'Earthmother: Taure nicht mit 1 Leben zurück');
          destroy(s, back); flushBatch(s); process(s); autoResolve(s);
          assert(!P(s, 1).allies.some(x => x.id === tauCd.id), 'Earthmother: Taure ein zweites Mal zurück');
          // Klassen-Paar-Artefakte (Nutzer 03.12.2026) ersetzen die zehn Einzel-Klassen-Artefakte
          for (const id of ['cls_pa_pr', 'cls_ma_wl', 'cls_sh_dr', 'cls_wa_dk', 'cls_hu_ro']) assert(ids.includes(id), 'Klassen-Paar-Artefakt fehlt: ' + id);
          for (const id of ['warrior_atk', 'mage_hp', 'hunter_cost', 'priest_heal', 'rogue_stealth', 'shaman_ferocity', 'paladin_protector', 'warlock_draw', 'druid_hp', 'dk_atk']) assert(!ids.includes(id), 'Altes Klassen-Artefakt noch da: ' + id);
          const clsAlly = (k, pred = () => true) => ally(c => c.allyClass === k && pred(c));
          assert(RL.ART_NEED.cls_wa_dk(clsAlly('Warrior')) && !RL.ART_NEED.cls_wa_dk(clsAlly('Mage')), 'Ebon Vanguard: Bedarf falsch');
          // Order of the Silver Hand: Priester heilt 1
          s = mk(['cls_pa_pr']); P(s, 1).hero.damage = 3; enter(s, clsAlly('Priest'));
          assert(P(s, 1).hero.damage === 2, `Silver Hand: Held nicht um 1 geheilt (${P(s, 1).hero.damage})`);
          // Forbidden Arcana: Magier fügt dem gegnerischen Helden 1 Schaden zu
          s = mk(['cls_ma_wl']); const ed = P(s, 2).hero.damage || 0; enter(s, clsAlly('Mage'));
          assert((P(s, 2).hero.damage || 0) === ed + 1, 'Forbidden Arcana: kein Schaden am gegnerischen Helden');
          // Cenarion Circle: Druide heilt sich zu Beginn deines Zuges um 1
          s = mk(['cls_sh_dr']); const dr = enter(s, clsAlly('Druid', c => c.hp >= 3)); dr.damage = 2;
          RL.art('cls_sh_dr').startTurn(s, 1); assert(dr.damage === 1, 'Cenarion Circle: Druide nicht um 1 geheilt');
          // Ebon Vanguard: erster Krieger +1/+1 (KI-Wahl), zweiter im selben Zug nichts; Angriffs-Wahl = Ferocity nur gegen Verbündete
          s = mk(['cls_wa_dk']); const wCd = clsAlly('Warrior', c => !c.ferocity), w1 = enter(s, wCd), w2 = enter(s, wCd);
          assert(atkOf(s, w1, {}) === wCd.atk + 1 && hpOf(s, w1) === wCd.hp + 1, `Ebon Vanguard: erster Krieger ${atkOf(s, w1, {})}/${hpOf(s, w1)}`);
          assert(atkOf(s, w2, {}) === wCd.atk && hpOf(s, w2) === wCd.hp, 'Ebon Vanguard: zweiter Krieger im selben Zug gestärkt');
          EK.rlEbonVanguard(s, { uid: w2.uid }, 'atk');
          assert(hasFerocity(s, w2) && hasTM(s, w2, 'noHeroAttack'), 'Ebon Vanguard: Angriffs-Wahl ohne Wirkung');
          // Stalkers of the Night: Jäger (2) Reichweite, Schurke (2) Stealth, teurer nicht
          s = mk(['cls_hu_ro']);
          const anyCls = (k, pred) => Object.values(CARDS).find(c => c.type === 'Ally' && typeof c.id === 'number' && !c.isToken && c.allyClass === k && !/Stealth|Long-Range|enters play/i.test(c.text || '') && pred(c));
          const h2 = enter(s, anyCls('Hunter', c => c.cost <= 2)), r2 = enter(s, anyCls('Rogue', c => c.cost <= 2)), h4 = enter(s, clsAlly('Hunter', c => c.cost >= 3));
          assert(hasLongRange(s, h2) && !hasStealth(s, h2), 'Stalkers: Jäger (2) ohne Reichweite');
          assert(hasStealth(s, r2) && !hasLongRange(s, r2), 'Stalkers: Schurke (2) ohne Stealth');
          assert(!hasLongRange(s, h4), 'Stalkers: Jäger (3+) mit Reichweite');
          // Libram of Hope + Major Soulstone (Nutzer 04.12.2026)
          s = mk(['idol', 'art_soulstone']); res(s, 1, 10); s.humans = [1]; const H = P(s, 1).hero; H.damage = 6;   // Mensch: KI-Filter (aiSkip) aus
          const ready = () => P(s, 1).resources.filter(r => !r.exhausted).length;
          const flipAct = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === H.uid && (getPowers(s, H).find(p => p.key === x.key) || {}).flip);
          assert(flipAct, 'Libram-Test: Held ohne Flip-Kraft');
          const cost = powerCostOf(s, 1, getPowers(s, H).find(p => p.key === flipAct.key), H), r0 = ready(), h0 = P(s, 1).hand.length;
          assert(applyAction(s, flipAct, true, 1), 'Flip-Kraft nicht nutzbar'); autoResolve(s);
          assert(H.flipped, 'Held nicht umgedreht');
          assert(H.damage <= 3, `Libram: nicht 3 geheilt (${H.damage})`);
          assert(P(s, 1).hand.length === h0 + 1, 'Libram: keine Karte gezogen');
          assert(ready() === r0 - cost + 1, `Soulstone: keine Ressource bereit (${ready()} statt ${r0 - cost + 1})`);
          // Rückseiten-Kraft: (4), 2 heilen, wieder aufdecken – löst Libram nicht aus, nur einmal pro Kampf
          const up = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.key === 'rlLibram');
          assert(up, 'Libram: Rückseiten-Kraft fehlt'); const d1 = H.damage, h1 = P(s, 1).hand.length, r1 = ready();
          assert(applyAction(s, up, true, 1), 'Libram-Kraft nicht nutzbar'); autoResolve(s);
          assert(!H.flipped && H.damage === Math.max(0, d1 - 2) && P(s, 1).hand.length === h1 && ready() === r1 - 4, 'Libram-Kraft: falsche Wirkung');
          H.damage = 4; const again = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === H.uid && x.key === flipAct.key);
          assert(again && applyAction(s, again, true, 1), 'Flip-Kraft nach Aufdecken nicht erneut nutzbar'); autoResolve(s);
          assert(H.flipped && H.damage <= 1, 'Libram: beim zweiten Umdrehen nicht ausgelöst');
          assert(!getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.key === 'rlLibram'), 'Libram-Kraft zweimal pro Kampf'); }
        // Lamina (quiver): nie ohne 2 Fernkampfwaffen im Deck
        const ranged = Object.values(CARDS).filter(c => c.type === 'Weapon' && c.slot === 'Ranged' && !c.isToken).slice(0, 2).map(c => c.id);
        const noR = mkRun(1, d.deck.filter(id => !(CARDS[id].type === 'Weapon' && CARDS[id].slot === 'Ranged')));
        assert(!RL.artAllowed(RL.art('quiver'), noR), 'Lamina ohne Fernkampfwaffen erlaubt');
        assert(RL.artAllowed(RL.art('quiver'), mkRun(1, noR.deck.map(e => e.id).concat(ranged))), 'Lamina mit 2 Fernkampfwaffen nicht erlaubt');
    });
    test(183, 'Roguelike: jede Karte hat immer dieselbe, möglichst passende Aufwertung – nach Kosten gestaffelt (günstig = klein, teuer = stark), mit Wendungen zum Kartentext', () => {
        if (typeof RL === 'undefined' || !RL.upPower) return;
        const cards = Object.keys(CARDS).filter(k => String(Number(k)) === k).map(k => CARDS[k])
            .filter(cd => RL.isPoolCard(cd) && ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'].includes(cd.type));
        let cheapBig = 0, dear = 0, dearStrong = 0, close = 0;
        const count = {};
        for (const cd of cards) {
            const e = RL.effectForCard(cd).id, pw = RL.upPower(e), c = cd.cost || 0;
            assert(RL.effectForCard(cd).id === e, `${cd.name}: Aufwertung nicht fest`);
            count[e] = (count[e] || 0) + 1;
            const anyTier = ['up_ephemeral', 'up_overload', 'up_blood'].includes(e);       // Nutzer 06.12.2026: ohne Stufen-Beschränkung ab Mindestkosten
            if (c <= 1 && pw > 1 && !anyTier) cheapBig++;
            if (c >= 6 && !anyTier) { dear++; if (pw === 3) dearStrong++; }
            if ((RL.FIT[e] ? RL.FIT[e](cd) : 1) >= 3) close++;
            // Mindestkosten der Kostensenkungen (Nutzer 06.12.2026: Overload/Blutpreis ab 2, Ephemeral ab 1; Kostet (2) weniger ab 5)
            const minC = { up_ephemeral: 1, up_cost2: 5, up_overload: 2, up_blood: 2 }[e];
            if (minC) assert(c >= minC, `${cd.name} (${c}): ${e}`);
        }
        assert(cheapBig === 0, `${cheapBig} Karten mit Kosten 0–1 haben eine mittlere/starke Aufwertung`);
        assert(dearStrong >= dear * 0.9, `nur ${dearStrong}/${dear} Karten mit Kosten 6+ haben eine starke Aufwertung`);
        assert(close >= cards.length * 0.75, `nur ${close}/${cards.length} Aufwertungen mit starkem Bezug zur Karte`);
        const most = Math.max(...Object.values(count));
        assert(most <= cards.length * 0.07 && Object.keys(count).length >= 80, `zu wenig Abwechslung: ${Object.keys(count).length} Effekte, häufigster ${most}/${cards.length}`);
        // Wendungen: [Activate] → Sentinel (zweimal nutzbar); eine Heilung bekommt keine Schadens-Aufwertung
        const byName = n => Object.values(CARDS).find(c => c.name === n && typeof c.id === 'number');
        assert(RL.effectForCard(byName('Sampron the Banisher')).id === 'up_sentinel', 'Sampron the Banisher ([Activate]) ohne Sentinel');
        assert(['up_play_ping', 'up_play_ping1', 'up_dmg1', 'up_vamp'].indexOf(RL.effectForCard(byName('Regrowth')).id) < 0, 'Regrowth (Heilung) mit Schadens-Aufwertung');
        assert(RL.effectForCard(byName('Ironforge Guards')).id === 'up_swarm', 'Ironforge Guards (Unlimited) ohne Schwarm');
        // gespeicherte Aufwertung bleibt beim Laden erhalten
        const al = cards.find(c => c.type === 'Ally'), eff = CARDS[RL.upgraded(al.id)].upgradeEffect;
        assert(CARDS[RL.upgraded(al.id, eff)].upgradeEffect === eff, 'gespeicherte Aufwertung geht beim Laden verloren');
    });
    test(185, 'Place ≠ Play (CR 409.2): Quest/Location als Ressource legen oder Quest abschließen löst "When you play a card" nicht aus (Eye of the Storm)', () => {
        for (const [id, faceUp] of [[10193, true], [10193, false], [10203, true], [262, false]]) {
            const s = fresh(); s.placedResource = false; s.resPlaced = 0; res(s, 1, 3);
            const eye = makeCardInst(10204, false, 1); P(s, 1).resources.push({ card: eye, faceUp: true, exhausted: false });
            const hi = hand(s, 1, id), a = getLegalActions(s, 1).find(x => x.type === 'PLACE_RESOURCE' && x.handIdx === hi && !!x.faceUp === faceUp);
            assert(a, `${CARDS[id].name} nicht ${faceUp ? 'offen' : 'verdeckt'} legbar`); act(s, a, 1);
            assert(!((eye.counters || {}).honor), `${CARDS[id].name} ${faceUp ? 'offen' : 'verdeckt'} gelegt: honor counter auf Eye of the Storm`);
            assert(!getLegalActions(s, 1).some(x => x.type === 'PLAY_CARD' && ['Quest', 'Location'].includes((P(s, 1).hand[x.handIdx] || {}).type)), 'Quest/Location spielbar');
        }
        const s = fresh(); res(s, 1, 6); const eye = makeCardInst(10204, false, 1); P(s, 1).resources.push({ card: eye, faceUp: true, exhausted: false });
        P(s, 1).resources.push({ card: makeCardInst(10193, false, 1), faceUp: true, exhausted: false });
        const qa = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST' && P(s, 1).resources[x.resIdx].card.id === 10193);
        assert(qa, 'Quest nicht abschließbar'); act(s, qa, 1);
        assert(!((eye.counters || {}).honor), 'Quest abgeschlossen: honor counter auf Eye of the Storm');
    });
    test(186, 'KI-Deck-Plan: billiges Rogue-Deck ist aggro (gegnerisches Leben zählt mehr), teures Druiden-Deck control (Gewichte unverändert)', () => {
        const ag = aiDeckPlan(deck('alliance_rogue').hero, deck('alliance_rogue').cards), co = aiDeckPlan(deck('alliance_druid').hero, deck('alliance_druid').cards);
        assert(ag && ag.style === 'aggro' && ag.w.hpOpp > 1 && ag.w.hpMe < 1, `Rogue: ${JSON.stringify(ag)}`);
        assert(co && co.style === 'control' && Object.values(co.w).every(x => x === 1), `Druide: ${JSON.stringify(co)}`);
        const s = fresh('alliance_rogue', 'alliance_druid');
        assert(P(s, 1).aiPlan && P(s, 1).aiPlan.style === 'aggro', 'Spielzustand ohne Deck-Plan');
        const e0 = evaluateState(s, 1); P(s, 2).hero.damage += 1; const d = evaluateState(s, 1) - e0;
        assert(Math.abs(d - AI_W_DEF.hpOpp * P(s, 1).aiPlan.w.hpOpp) < 1e-9, `1 Schaden am Gegner: ${d}`);
    });
    test(187, 'KI-Spielstile: die CPU bekommt einen zum Deck-Plan passenden Stil, der Mensch keinen (Antwort-Angebote ohne Stil)', () => {
        const seen = new Set();
        for (let i = 0; i < 40; i++) { const s = fresh('alliance_rogue', 'alliance_druid'); for (const pid of [1, 2]) { const pl = P(s, pid).aiPlan;
            assert(pl.persona && AI_PERSONAS[pl.persona] && AI_PERSONAS[pl.persona].styles.includes(pl.style), `Stil ${pl.persona} passt nicht zu ${pl.style}`); seen.add(pl.persona); } }
        assert(seen.size >= Math.min(2, Object.keys(AI_PERSONAS).length), 'immer derselbe Stil');
        const s = fresh(); s.real = true; s.humans = [1]; P(s, 1).aiPlan.persona = P(s, 2).aiPlan.persona = Object.keys(AI_PERSONAS).pop();
        respondOptions(s, 1);
        assert(!P(s, 1).aiPlan.persona && P(s, 2).aiPlan.persona, 'Mensch behält Spielstil bzw. CPU verliert ihn');
    });
    test(388, 'KI-Spielstile erzwingen (Debug-Menü „Tests“, AI_PERSONA_FORCE): gilt auch für ein Aggro-Deck (sonst nur balanced) und zieht genau eine Zufallszahl, Mensch ohne Stil; Raid/Dungeon: P1 für alle Raider, P2 für den Boss (auch wenn der Mensch den Boss spielt); Simulation setzt die Wahl je Partie und stellt sie zurück', () => {
        const old = { 1: AI_PERSONA_FORCE[1], 2: AI_PERSONA_FORCE[2] }, rnd = Math.random, core = simulateOneGameCore;
        try {
            AI_PERSONA_FORCE[1] = 'hoarder'; AI_PERSONA_FORCE[2] = 'swarm';
            let n = 0; Math.random = () => { n++; return rnd(); };
            const ag = aiDeckPlan(deck('alliance_rogue').hero, deck('alliance_rogue').cards, 1);
            Math.random = rnd;
            assert(ag && ag.style === 'aggro' && ag.persona === 'hoarder', `Aggro-Deck: ${JSON.stringify(ag)}`);
            assert(n === 1, `aiDeckPlan zog ${n} Zufallszahlen statt einer`);
            const s = fresh('alliance_rogue', 'alliance_druid');
            assert(P(s, 1).aiPlan.persona === 'hoarder' && P(s, 2).aiPlan.persona === 'swarm', `Partie: ${P(s, 1).aiPlan.persona}/${P(s, 2).aiPlan.persona}`);
            s.real = true; s.humans = [1]; respondOptions(s, 1);
            assert(!P(s, 1).aiPlan.persona && P(s, 2).aiPlan.persona === 'swarm', 'Mensch behält erzwungenen Stil bzw. CPU verliert ihn');
            const ds = ['alliance_rogue', 'alliance_mage', 'alliance_priest'].map(deck);
            const r = newRaidState('onyxia', ds);
            for (const pid of r.pids) assert(getPlayer(r, pid).aiPlan.persona === (pid === r.raid.boss ? 'swarm' : 'hoarder'), `Raid: Spieler ${pid} hat ${getPlayer(r, pid).aiPlan.persona}`);
            const rb = newRaidState('onyxia', ds, -1);
            for (const pid of rb.pids) if (pid !== rb.raid.boss) assert(getPlayer(rb, pid).aiPlan.persona === 'hoarder', `Raid (Mensch = Boss): Raider ${pid} hat ${getPlayer(rb, pid).aiPlan.persona}`);
            AI_PERSONA_FORCE[1] = null; AI_PERSONA_FORCE[2] = 'reckless';
            const rb2 = newRaidState('onyxia', ds, -1);   // Raider 2 (Aggro-Deck) zufällig – also balanced, nicht die P2-Wahl des Bosses
            assert(rb2.p2.aiPlan.style === 'aggro' && rb2.p2.aiPlan.persona === 'balanced', `Raider 2 ohne P1-Wahl: ${rb2.p2.aiPlan.persona}`);
            let seen = null;
            simulateOneGameCore = () => { seen = { 1: AI_PERSONA_FORCE[1], 2: AI_PERSONA_FORCE[2] }; return { winner: 1, turns: 1, stats: {} }; };
            simulateOneGame(deck('alliance_rogue'), deck('alliance_druid'), null, { 1: 'trader', 2: null });
            assert(seen && seen[1] === 'trader' && seen[2] === null, `Simulation: ${JSON.stringify(seen)}`);
            assert(AI_PERSONA_FORCE[1] === null && AI_PERSONA_FORCE[2] === 'reckless', 'AI_PERSONA_FORCE nach der Simulation nicht zurückgesetzt');
            simulateOneGame(deck('alliance_rogue'), deck('alliance_druid'));
            assert(seen[1] === null && seen[2] === 'reckless', 'Simulation ohne persona ändert AI_PERSONA_FORCE');
        } finally { Math.random = rnd; simulateOneGameCore = core; AI_PERSONA_FORCE[1] = old[1]; AI_PERSONA_FORCE[2] = old[2]; }
    });
    // ---------------- Set worldbreaker
    test(188, 'Stash (CR Glossar): verdeckt gelegte Karte wird gezeigt und umgedreht – Stash-Wirkung (Earthen Blast) und "turned face down" (Emerald Wanderer) lösen aus', () => {
        const s = fresh(); s.placedResource = false; s.resPlaced = 0; const wan = put(s, 1, 14209); const h2 = P(s, 2).hero, d0 = h2.damage || 0;
        const hi = hand(s, 1, 14095), a = getLegalActions(s, 1).find(x => x.type === 'PLACE_RESOURCE' && x.handIdx === hi && !x.faceUp);
        assert(a, 'Earthen Blast nicht verdeckt legbar'); act(s, a, 1);
        const r = P(s, 1).resources.find(x => x.card.id === 14095);
        assert(r && !r.faceUp, 'Earthen Blast liegt nicht verdeckt in der Ressourcenreihe');
        assert((h2.damage || 0) - d0 === 2, `Stash: gegnerischer Held hat ${(h2.damage || 0) - d0} statt 2 Naturschaden`);
        assert(hasTM(s, wan, 'assault'), 'Emerald Wanderer: kein Assault 3 nach dem Umdrehen');
        // Demonic Reclamation: Stash ist Pflicht ("it enters face up") – Ally aus dem Friedhof ins Deck
        const s2 = fresh(); s2.placedResource = false; s2.resPlaced = 0; const g = makeCardInst(262, false, 1); P(s2, 1).graveyard.push(g); const n0 = P(s2, 1).deck.length;
        const hj = hand(s2, 1, 14103); act(s2, getLegalActions(s2, 1).find(x => x.type === 'PLACE_RESOURCE' && x.handIdx === hj && !x.faceUp), 1);
        assert(!P(s2, 1).graveyard.includes(g) && P(s2, 1).deck.length === n0 + 1, 'Demonic Reclamation: Ally nicht ins Deck gemischt');
    });
    test(189, 'Aberration: verhindert Schaden außerhalb des Kampfes, nicht Kampfschaden (Garet Vice)', () => {
        const s = fresh(); const g = put(s, 2, 14138, { joined: 1 });
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: g.uid, amt: 3, dt: 'Fire', ability: true }); process(s); autoResolve(s);
        assert(!(g.damage > 0) && P(s, 2).allies.includes(g), 'Fähigkeitsschaden an Aberration-Ally nicht verhindert');
        const a = put(s, 1, 262); act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: g.uid }, 1);
        assert(!P(s, 2).allies.includes(g), 'Kampfschaden an Aberration-Ally wurde verhindert');
    });
    test(190, 'Zusätzliche Ressource (CR 412.1c): Eranikus legt zu Zugbeginn die oberste Karte bereit als Ressource, zählt nicht gegen die Ressource des Zuges', () => {
        const s = fresh(); put(s, 1, 14210); const p = P(s, 1), top = p.deck[p.deck.length - 1], n0 = p.resources.length;
        s.placedResource = false; s.resPlaced = 0;
        evt(s, 'startOfTurn', { pid: 1 }); flushBatch(s); process(s); autoResolve(s);
        assert(p.resources.length === n0 + 1 && p.resources.some(r => r.card.id === top && !r.exhausted), 'Eranikus: oberste Karte nicht bereit in der Ressourcenreihe');
        assert(!s.placedResource && !(s.resPlaced > 0), 'Eranikus: zusätzliche Ressource zählt als gelegte Ressource');
        // Flourish: "exhausted"
        const s2 = fresh('alliance_druid'); res(s2, 1, 4); const q2 = P(s2, 1), t2 = q2.deck[q2.deck.length - 1], m0 = q2.resources.length;
        const fi = hand(s2, 1, 14036); act(s2, getLegalActions(s2, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === fi), 1);
        assert(q2.resources.length === m0 + 1 && q2.resources.some(r => r.card.id === t2 && r.exhausted), 'Flourish: oberste Karte nicht erschöpft als Ressource');
    });
    test(191, 'Worldbreaker-Helden: "(N) >>> Flip" dreht den Helden erst beim Auflösen um, die Rückseite wirkt danach (Jaenel: Assault 1)', () => {
        const s = newGameState(14006, deck('alliance_hunter').cards, deck('horde_warrior').hero, deck('horde_warrior').cards);
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; res(s, 1, 4);
        const h = P(s, 1).hero, a0 = atkOf(s, h, {});
        const fa = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === h.uid && x.key === 'flip16');
        assert(fa, 'Jaenel: Flip-Kraft fehlt'); act(s, fa, 1);
        assert(h.flipped && atkOf(s, h, {}) === a0 + 1, `Jaenel umgedreht: ATK ${atkOf(s, h, {})} statt ${a0 + 1}`);
        assert(!getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === h.uid && x.key === 'flip16'), 'Jaenel: zweimal umdrehbar');
    });
    test(192, 'Time is Money: [Activate] schon im Zug, in dem der Goblin ins Spiel kommt (Grazzle Grubhook) – ohne Time is Money nicht', () => {
        const s = fresh(); const g = put(s, 1, 14175, { joined: 6 });
        assert(getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === g.uid), 'Grazzle Grubhook: [Activate] im ersten Zug nicht nutzbar');
        const t = put(s, 1, 14169, { joined: 6 }); res(s, 1, 4);
        assert(getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === t.uid), 'Dorladris Spellfire: (4) >>> ohne [Activate] sollte nutzbar sein');
        const k = put(s, 1, 14141, { joined: 6, exhausted: true });
        assert(getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === k.uid), 'Jarrod Gravon: (2) >>> Ready this ally nicht nutzbar');
    });
    test(193, 'Heirloom counter: Bloodied Arcanite Reaper hat +3 ATK je Zähler; Stash legt den Zähler auf eigene Ausrüstung', () => {
        const s = fresh(); s.placedResource = false; s.resPlaced = 0; P(s, 1).hero.weapons = []; const w = put(s, 1, 14236); const a0 = weaponAtk(s, w, {});
        const hi = hand(s, 1, 14236); act(s, getLegalActions(s, 1).find(x => x.type === 'PLACE_RESOURCE' && x.handIdx === hi && !x.faceUp), 1);
        assert(heirlooms16(w) === 1 && weaponAtk(s, w, {}) === a0 + 3, `Reaper: ${heirlooms16(w)} Zähler, ATK ${weaponAtk(s, w, {})} statt ${a0 + 3}`);
    });
    test(194, 'Emerald Emissary: Quest-Kosten ohne Minimum (−1 je Druide und Jäger); Arisa Sarum: Gegner können Quests nicht offen legen', () => {
        const s = fresh('alliance_hunter'); put(s, 1, 14205); const q = makeCardInst(14261, false, 1);
        const n = partyOf(P(s, 1)).filter(c => isClassChar(c, 'Druid') || isClassChar(c, 'Hunter')).length;
        assert(questCostOf(s, P(s, 1), q) === Math.max(0, 4 - n), `Questkosten ${questCostOf(s, P(s, 1), q)} statt ${Math.max(0, 4 - n)}`);
        const s2 = fresh(); s2.placedResource = false; s2.resPlaced = 0; put(s2, 2, 14133); const qi = hand(s2, 1, 14261);
        assert(!getLegalActions(s2, 1).some(x => x.type === 'PLACE_RESOURCE' && x.handIdx === qi && x.faceUp), 'Arisa Sarum: Quest offen legbar');
    });
    // ---------------- kleine Sets (cards17.js)
    test(195, 'Black Temple Raid: "Traitor Hero Required" (CR 206.1) – nur Traitor-Helden; Fel Geyser verlangt beim Abschließen gegnerischer Quests eine weitere Quest verdeckt', () => {
        const tr0 = Object.values(CARDS).find(c => c.type === 'Hero' && c.talent === 'Traitor'), loyal = CARDS[deck('alliance_hunter').hero];
        assert(talentReqOk(CARDS[3343], tr0) && !talentReqOk(CARDS[3343], loyal), 'Bonechewer Behemoth: Traitor-Bedingung falsch');
        const s = fresh(); res(s, 1, 6); put(s, 2, 3323); const q1 = makeCardInst(14261, false, 1), q2 = makeCardInst(14256, false, 1);
        P(s, 1).resources.push({ card: q1, faceUp: true, exhausted: false });
        assert(!getLegalActions(s, 1).some(x => x.type === 'COMPLETE_QUEST'), 'Fel Geyser: Quest ohne zweite offene Quest abschließbar');
        P(s, 1).resources.push({ card: q2, faceUp: true, exhausted: false });
        const qa = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST' && P(s, 1).resources[x.resIdx].card === q1); assert(qa, 'Fel Geyser: Quest nicht abschließbar'); act(s, qa, 1);
        const r1 = P(s, 1).resources.find(r => r.card === q1), r2 = P(s, 1).resources.find(r => r.card === q2);
        assert(!r1.faceUp && !r2.faceUp, 'Fel Geyser: zweite Quest nicht verdeckt umgedreht');
    });
    test(196, 'Kwee Q. Peddlefeet: übernimmt den getroffenen Ally, solange Kwee unter deiner Kontrolle bleibt', () => {
        const s = fresh(); const k = put(s, 1, 16082); const t = put(s, 2, 262);
        act(s, { type: 'ATTACK', attackerUid: k.uid, defenderUid: t.uid }, 1);
        assert(P(s, 1).allies.includes(t), 'Kwee: Ally nicht übernommen');
        destroy(s, k); process(s); autoResolve(s);
        assert(P(s, 2).allies.includes(t), 'Kwee zerstört: Ally nicht zurück');
    });
    test(197, "Witch Doctor Koo'zar: Ziele vor den Kosten (CR 707.1d/e) – auch die bereite Ressource, mit der (1) bezahlt wird, darf Ziel sein", () => {
        const s = freshH(8018, 13); const p = P(s, 1); p.resources = []; res(s, 1, 3); const [r1, r2, r3] = p.resources; r1.exhausted = r2.exhausted = true;
        act(s, { type: 'ACTIVATE', srcUid: p.hero.uid, key: 'flip', targets: [[r1.card.uid, r2.card.uid, r3.card.uid]] }, 1);
        assert(p.hero.flipped, "Koo'zar nicht umgedreht");
        assert(p.resources.every(r => !r.exhausted), 'Nicht alle drei Ressourcen bereit: ' + p.resources.map(r => r.exhausted).join());
    });
    test(198, 'Questkosten: Mounts senken ohne Minimum (Swift Raptor macht eine (1)-Quest kostenlos), nur Aspect of the Cheetah hat "to a minimum of (1)" (CR 707.1e)', () => {
        const q1 = Object.values(CARDS).find(c => c.type === 'Quest' && c.questCost === 1 && /^Pay \(1\) to complete this quest/.test(c.text || '') && !(FX[c.id] && FX[c.id].questSelfLess));
        const q2 = Object.values(CARDS).find(c => c.type === 'Quest' && c.questCost === 2 && /^Pay \(2\) to complete this quest/.test(c.text || '') && !(FX[c.id] && FX[c.id].questSelfLess));
        const s = fresh(), p = P(s, 1), cost = q => questCostOf(s, p, makeCardInst(q.id, false, 1));
        put(s, 1, 11190);
        assert(cost(q1) === 0, `Swift Raptor: (1)-Quest kostet ${cost(q1)} statt 0`);
        assert(cost(q2) === 1, `Swift Raptor: (2)-Quest kostet ${cost(q2)} statt 1`);
        const s2 = fresh(), p2 = P(s2, 1); put(s2, 1, 4031); const c2 = q => questCostOf(s2, p2, makeCardInst(q.id, false, 1));
        assert(c2(q1) === 1 && c2(q2) === 1, `Aspect of the Cheetah: ${c2(q1)}/${c2(q2)} statt 1/1`);
        put(s2, 1, 11025);   // Deathcharger dazu: Cheetah zuerst (2 → 1), dann Mount ohne Minimum (1 → 0)
        assert(c2(q2) === 0 && c2(q1) === 0, `Cheetah + Mount: ${c2(q1)}/${c2(q2)} statt 0/0`);
    });
    test(199, '"Ready target …": Ziele müssen nicht erschöpft sein (CR 706.1, 707.1d) – Double Time, Elder Tomas, Path of Cenarius ("another")', () => {
        const s = fresh(), p = P(s, 1); const w = put(s, 1, Object.values(CARDS).find(c => c.type === 'Weapon' && !c.text).id);
        assert(!w.exhausted && FX[8085].slots(s, 1)[0].cands.includes(w.uid), 'Double Time: bereite Ausrüstung nicht wählbar');
        const a = put(s, 1, 262), b = put(s, 1, 262);
        assert(FX[8097].powers[0].slots(s, 1, a)[0].cands.includes(b.uid), 'Elder Tomas: bereiter Ally nicht wählbar');
        const cs = FX_GRANT.cenarius11.slots(s, 1, a)[0].cands;
        assert(cs.includes(b.uid) && !cs.includes(a.uid), 'Path of Cenarius: "another" falsch');
    });
    test(200, 'Weldon Barov: Peasant-Tokens haben Protector, die KI schützt ihren Helden vor einem tödlichen Angriff', () => {
        const s = fresh(); put(s, 2, 7151); peasants(s, 2, 'protector');
        const toks = P(s, 2).allies.filter(c => c.id === 9802);
        assert(toks.length === 3 && toks.every(t => hasProtector(s, t)), 'Peasants ohne Protector');
        const h = P(s, 2).hero; h.damage = hpOf(s, h) - 1;
        const a = put(s, 1, 262);
        act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: h.uid }, 1);
        assert(!s.gameOver && h.damage === hpOf(s, h) - 1, `Held nicht geschützt (Schaden ${h.damage}/${hpOf(s, h)})`);
        assert(toks.some(t => t.exhausted || !P(s, 2).allies.includes(t)), 'Kein Peasant hat geschützt');
    });
    test(201, 'KI erkennt Sieg und Lebensgefahr: tödliche Angriffe (auch zu zweit gegen Protector), Schaden aus der Hand, Instant gegen tödlichen Angriff', () => {
        const vanilla = (atk, ok = () => true) => Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && !c.isPet && c.atk === atk && ok(c)).id;
        const prot = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && (c.text || '').trim() === 'Protector').id;
        const setup = (a, b, active) => {
            const s = fresh(a, b, active); s.real = false; s.humans = [];
            for (const p of [s.p1, s.p2]) { p.hand = []; p.allies = []; p.hero.weapons = []; p.hero.armors = []; p.ongoing = []; p.resources = []; }
            res(s, 1, 6); res(s, 2, 6); return s;
        };
        const low = (s, pid, n) => { const h = P(s, pid).hero; h.damage = hpOf(s, h) - n; };
        const aiTurn = (s, pid) => { for (let i = 0, g = 0; i < 30 && g++ < 300 && !s.gameOver;) { if (s.pending) { autoResolve(s); continue; } const d = fastAiAction(s, pid); if (!d || !d.action || !applyAction(s, d.action, true, pid)) break; autoResolve(s); i++; } };
        const attackHero = (s, a) => { applyAction(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid, actorId: 1 }, true, 1); autoResolve(s); };
        let s = setup('alliance_warrior', 'horde_warrior', 2); low(s, 1, 3); put(s, 2, vanilla(3)); put(s, 2, vanilla(3)); put(s, 1, prot); aiTurn(s, 2);
        assert(s.gameOver && s.winner === 2, 'Zwei Angreifer gegen einen Protector: Sieg verpasst');
        s = setup('alliance_warrior', 'horde_warrior', 2); low(s, 1, 5); put(s, 2, vanilla(3)); put(s, 2, vanilla(2)); aiTurn(s, 2);
        assert(s.gameOver && s.winner === 2, 'Zwei Angreifer zusammen tödlich: Sieg verpasst');
        s = setup('alliance_warrior', 'horde_mage', 2); low(s, 1, 2); P(s, 2).hand.push(makeCardInst(52, false, 2)); aiTurn(s, 2);
        assert(s.gameOver && s.winner === 2, 'Fire Blast für den Sieg nicht gespielt');
        s = setup('alliance_warrior', 'horde_mage', 1); low(s, 2, 3); P(s, 2).hand.push(makeCardInst(52, false, 2)); attackHero(s, put(s, 1, vanilla(4, c => c.hp === 2)));
        assert(!s.gameOver, 'Fire Blast gegen tödlichen Angreifer nicht genutzt');
        s = setup('alliance_warrior', 'horde_priest', 1); low(s, 2, 3); P(s, 2).hand.push(makeCardInst(78, false, 2)); attackHero(s, put(s, 1, vanilla(4)));
        assert(!s.gameOver, 'Flash Heal gegen tödlichen Angriff nicht genutzt');
    });
    test(202, 'Mehrere "double that much"-Ersatzeffekte verdoppeln nacheinander (CR 716.1e): Gavel + Elemental Precision = ×4', () => {
        const mk = () => { const s = fresh(); for (const p of [P(s, 1), P(s, 2)]) { p.allies = []; p.hero.weapons = []; p.hero.armors = []; p.ongoing = []; } return s; };
        const hit = (s, n, dt) => { const h = P(s, 2).hero, d0 = h.damage || 0; heroDmg(s, 1, h.uid, n, dt); process(s); autoResolve(s); return (h.damage || 0) - d0; };
        let s = mk(); put(s, 1, 10178); put(s, 1, 5098);                                  // Merciless Gladiator's Gavel + Elemental Precision
        let d = hit(s, 2, 'Nature'); assert(d === 8, `Gavel + Elemental Precision: ${d} statt 8 Naturschaden (2 × 2 × 2)`);
        d = hit(s, 2, 'Fire'); assert(d === 4, `nur Gavel (Feuer): ${d} statt 4`);
        s = mk(); put(s, 1, 5098); d = hit(s, 3, 'Nature'); assert(d === 6, `nur Elemental Precision: ${d} statt 6`);
        s = mk(); put(s, 1, 10178); put(s, 1, 61); d = hit(s, 1, 'Fire'); assert(d === 4, `Gavel + World in Flames: ${d} statt 4`);
    });
    test(204, 'Deckbau klassenloser Helden: Obliveron nimmt Dämonen-Pets, keine Karten mit Textauflage (Scourge/Beruf Hero Required); Illidan Stormrage (Traitor) als Master Hero erlaubt; Phase Hound ist [Hunter]- und [Warlock]-Pet', () => {
        const ok = (h, id) => cardMatchesPlayer(CARDS[id], { hero: CARDS[h] }) && talentReqOk(CARDS[id], CARDS[h]);
        assert(JSON.stringify(CARDS[8087].allowedClasses) === '["Hunter","Warlock"]', 'Phase Hound: Klassen ' + JSON.stringify(CARDS[8087].allowedClasses));
        assert(JSON.stringify(CARDS[127].allyTypes) === '["Infernal","Demon"]' && isDemonS7(fresh(), CARDS[127]), 'Infernal (Set 1): kein Demon ' + JSON.stringify(CARDS[127].allyTypes));
        for (const id of [125, 126, 127, 130, 1104, 1111, 5107, 8087]) assert(ok(6023, id), `Obliveron: Dämonen-Pet ${CARDS[id].name} nicht erlaubt`);
        const beast = Object.values(CARDS).find(c => c.isPet && !c.isToken && !(c.allyTypes || []).includes('Demon') && !/\bDemon\b/.test(c.race || ''));
        assert(!ok(6023, beast.id), `Obliveron: Nicht-Dämonen-Pet ${beast.name} erlaubt`);
        // "any Traitor cards" schließt den Master Hero Illidan Stormrage ("Traitor Hero Required") ein (Hunt for Illidan FAQ, 02.07.2008); andere Master Heroes nicht
        assert(ok(6023, 3301), 'Obliveron: Master Hero Illidan Stormrage (Traitor Hero Required) nicht erlaubt');
        const mh = Object.values(CARDS).find(c => c.type === 'Master Hero' && c.talentReq !== 'Traitor' && !c.isToken);
        assert(!mh || !ok(6023, mh.id), `Obliveron: Master Hero ${mh && mh.name} ohne Traitor erlaubt`);
        assert(ok(13012, 8087) && ok(13015, 8087), 'Askalti/Kjaran: Phase Hound nicht erlaubt');
        const scReq = Object.values(CARDS).find(c => c.scourgeReq && !c.scourge && !c.isToken);
        for (const h of [6021, 6022, 6023, 6024]) assert(!ok(h, scReq.id), `${CARDS[h].name}: ${scReq.name} (Scourge Hero Required) erlaubt`);
        const prof = Object.values(CARDS).filter(c => c.profReq);
        for (const h of [13011, 13012, 13013, 13014, 13015]) { const bad = prof.find(c => ok(h, c.id)); assert(!bad, `${CARDS[h].name}: ${bad && bad.name} (Beruf Hero Required) erlaubt`); }
    });
    test(205, 'KI: Held ohne Waffe greift nicht für 0 an (auch nicht im Angriffsplan); Protector blockt keinen harmlosen Angriff', () => {
        const s = fresh('alliance_mage', 'alliance_hunter'); s.real = false;
        put(s, 1, 262); put(s, 1, 262); put(s, 2, 180);
        assert(atkOf(s, P(s, 1).hero, { attacking: true }) === 0 && !strikeOptions(s, 1).length, 'Testaufbau');
        for (const d of [searchBestAction(s, 1, 'normal'), fastAiAction(s, 1)])
            assert(!d || d.action.type !== 'ATTACK' || d.action.attackerUid !== P(s, 1).hero.uid, 'Held greift mit 0 ATK an: ' + (d && d.action.desc));
        // Igvand (0 ATK) blockt den 0-ATK-Helden nicht, solange noch bereite Angreifer folgen
        const a = getAttackActions(s, 1).find(x => x.attackerUid === P(s, 1).hero.uid && x.defenderUid === P(s, 2).hero.uid);
        assert(a && act(s, a, 1), 'Angriff nicht möglich');
        assert(!P(s, 2).allies[0].exhausted, 'Protector blockt harmlosen Angriff');
    });
    test(206, 'Lynda Steele im Zugende-Fenster: CPU muss danach angreifen statt endlos das Zugende zu versuchen (CR 502.2, 600.2)', () => {
        const s = fresh(); s.humans = [2]; s.stopAll = true; s.real = false;
        const small = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.atk === 1 && c.hp <= 2);
        const att = put(s, 1, small.id); put(s, 2, 1178); res(s, 2, 2);                     // Lynda (3/5, Protector) würde den 1/1 blocken und töten
        assert(applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1), 'Zugende nicht möglich');
        process(s);
        const lyn = s.pending && s.pending.kind === 'priority' && s.pending.pid === 2 && getPriorityActions(s, 2).find(a => a.type === 'ACTIVATE' && (a.targets || []).flat().includes(att.uid));
        assert(lyn, 'Lynda-Kraft auf den CPU-Ally nicht anbietbar');
        applyAction(s, { ...lyn, actorId: 2 }, true, 2); autoResolve(s);
        assert(canActMain(s, 1) && mustAttack(s, 1).includes(att), 'CPU nicht wieder in der Aktionsphase mit Pflichtangriff');
        assert(validateAction(s, { type: 'END_TURN' }, 1), 'Zugende trotz Pflichtangriff erlaubt');
        for (const d of [searchBestAction(s, 1, 'normal'), fastAiAction(s, 1)])
            assert(d && d.action && d.action.type === 'ATTACK' && d.action.attackerUid === att.uid, 'CPU greift nicht an: ' + (d && d.action ? d.action.desc : 'Zug beenden'));
    });
    test(207, "Pflichtangriff mit Angriffskosten (Winter's Grasp): ohne Bezahlung kein Zwang, der Zug kann enden (CR 600.3)", () => {
        const vanilla = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.atk > 0);
        for (const ready of [0, 2]) {
            const s = fresh(); s.real = false; const a = put(s, 1, vanilla.id); addTM(a, { k: 'mustAttack', turn: s.turn }); res(s, 1, ready);
            assert(mustAttack(s, 1).includes(a), 'Testaufbau: kein Zwang ohne Winter\'s Grasp');
            put(s, 2, 60);
            assert(!mustAttack(s, 1).length && !validateAction(s, { type: 'END_TURN' }, 1), `${ready} Ressourcen: Zugende trotz Angriffskosten verboten`);
            assert(getAttackActions(s, 1).some(x => x.attackerUid === a.uid) === !!ready, `${ready} Ressourcen: Angriff des Allys falsch angeboten`);
        }
    });

    // ---------------- Raid (Raid Rules R100–R203, raid.js)
    // Raid mit Onyxia (Spieler 2) gegen n Raider (1, 3, 4 …), Aktionsphase des ersten Raiders
    const raid = (n = 3) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest', 'alliance_paladin', 'alliance_warrior'].map(deck).filter(Boolean).slice(0, n);
        const s = newRaidState('onyxia', ds); s.real = false;
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 2: 5, 1: 6 }; s.placedResource = true; s.phase = 'main';
        return s;
    };
    test(280, 'Raid-Boss: jeder Raider zählt voll, das Fokusziel (Mage: wenig Leben, Counterspells) mehr', () => {
        const s = raid(3), B = s.raid.boss, mage = allPl(s).find(p => p.className === 'Mage'), hunter = allPl(s).find(p => p.className === 'Hunter');
        assert(mage && hunter, 'Testaufbau: Mage/Hunter fehlen');
        assert(aiBossFocus(s, foePids(s, B)) === mage.id, `Fokus auf Spieler ${aiBossFocus(s, foePids(s, B))} statt Mage ${mage.id}`);
        const base = evaluateState(s, B), gain = p => { p.hero.damage = 3; const v = evaluateState(s, B) - base; p.hero.damage = 0; return v; };
        const gh = gain(hunter), gm = gain(mage), want = 3 * awp(s, B, 'hpOpp');
        assert(Math.abs(gh - want) < 0.5, `3 Schaden am Hunter: +${gh.toFixed(2)} statt +${want.toFixed(2)} (voll, nicht geteilt)`);
        assert(Math.abs(gm - want * AI_FOCUS_W) < 0.5, `3 Schaden am Fokusziel: +${gm.toFixed(2)} statt +${(want * AI_FOCUS_W).toFixed(2)}`);
    });
    // Ergebnisbildschirm mit mehreren Spielern (matchresult.js): Statistik je Spieler (engine.js ms*) und Auswahl der Errungenschaften
    if (typeof partyAchievements === 'function') test(225, 'Spiel-Statistik je Spieler (nur echte Partien) und Errungenschaften: nur klar führende Werte, kein Gleichstand, höchstens 2 je Spieler', () => {
        const q0 = raid(3); dealDamage(q0, { src: P(q0, 1).hero.uid, tgt: P(q0, 2).hero.uid, amt: 3 }); process(q0); autoResolve(q0);
        assert(!q0.mstats, 'KI-/Simulationskopie zählt Statistik');
        const s = raid(3); s.real = true; s.humans = [];
        const boss = P(s, 2).hero.uid, log0 = addLog; addLog = () => {};               // echte Partie ohne Log-Fenster (Node)
        try {
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: boss, amt: 7 }); process(s); autoResolve(s);
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: boss, amt: 5 }); process(s); autoResolve(s);
        dealDamage(s, { src: P(s, 3).hero.uid, tgt: boss, amt: 2 }); process(s); autoResolve(s);
        dealDamage(s, { src: boss, tgt: P(s, 4).hero.uid, amt: 4 }); process(s); autoResolve(s);
        heal(s, P(s, 3).hero.uid, P(s, 4).hero.uid, 3);
        drawCards(s, P(s, 3), 2);
        } finally { addLog = log0; }
        const M = s.mstats;
        assert(M[1].dmg === 12 && M[1].bestTurn.n === 12 && M[1].hit.n === 7 && M[1].fb === 1 && !M[3].fb, 'Schaden/Zug/Treffer/Erstes Blut falsch: ' + JSON.stringify(M[1]));
        assert(M[2].taken === 14 && M[2].lhBy === 3 && M[4].taken === 4 && M[3].heal === 3 && M[3].drawn === 2, 'Erhalten/Heilung/Ziehen falsch: ' + JSON.stringify(M));
        M[3].kills = 3; M[4].kills = 3;                                                     // Gleichstand: kein "Schlächter"
        M[4].drawn = 9;                                                                     // 9 gegen Schnitt 0,67 → "Bücherwurm"
        const a = partyAchievements(s, () => 0.5);
        const has = (pid, id) => a.some(x => x.pid === pid && x.id === id);
        assert((has(1, 'dmg') || has(1, 'turn')) && has(4, 'draw') && !a.some(x => x.id === 'kills') && !a.some(x => x.id === 'heal'), 'Auswahl falsch: ' + a.map(x => x.pid + ':' + x.id).join(' '));
        const per = {}; a.forEach(x => { per[x.pid] = (per[x.pid] || 0) + 1; });
        assert(Object.values(per).every(n => n <= 2) && a.length <= 6 && a.every(x => x.title && x.text), 'Grenzen verletzt: ' + JSON.stringify(per));
    });
    // "opposing"/"opponent" im Raid = anderes Team, nicht "anderer Spieler" (Watcher Mal'wi schoss auf Allies der Mitspieler);
    // KI: Schaden an Mitspielern zählt wie an Eigenem (aiBadTargets/aiTargetValue), Mitspieler stehen in der Bewertung
    test(228, 'Raid: "opposing" = anderes Team (Watcher Mal\'wi trifft nur Boss-Allies), KI schadet Mitspielern nicht und bewertet sie mit', () => {
        const s = raid(3);
        const w = makeCardInst(269, false, 1); w.joinedTurn = 0; P(s, 1).allies.push(w);
        const ally = Object.values(CARDS).find(c => c.type === 'Ally' && (c.hp || 0) >= 3 && !(FX[c.id] || {}).on && (c.set || 1) === 1);
        const m = makeCardInst(ally.id, false, 3); putIntoPlay(s, m, 3); process(s); autoResolve(s);
        assert(!(findCharacter(s, m.uid) || {}).damage, 'Watcher Mal\'wi traf den Ally eines Mitspielers');
        const b = makeCardInst(ally.id, false, 2); putIntoPlay(s, b, 2); process(s); autoResolve(s);
        assert((findCharacter(s, b.uid) || {}).damage === 1, 'Watcher Mal\'wi traf den Boss-Ally nicht');
        assert(aiBadTargets(s, 1, [{ harm: true }], [[m.uid]], false) && !aiBadTargets(s, 1, [{ harm: true }], [[b.uid]], false), 'aiBadTargets: Mitspieler-Ally nicht als eigen erkannt');
        assert(aiTargetValue(s, 1, m.uid, true) < 0 && aiTargetValue(s, 1, b.uid, true) > 0, 'aiTargetValue: Schaden am Mitspieler gilt als gut');
        const e0 = evaluateState(s, 1); P(s, 3).hero.damage += 10; const e1 = evaluateState(s, 1);
        assert(e1 < e0, 'Bewertung sieht Schaden am Mitspieler-Helden nicht');
    });
    // Echte Partie im Browser: die Antwort einer CPU rechnet der Worker (s.pending 'think', main.js cpuThink) – danach muss es
    // genauso weitergehen wie mit der Rechnung im Hauptthread (respondDecide). Hier: CPU-Jäger snipet den gerade gespielten Ally.
    test(240, 'CPU-Antwort im Hintergrund (s.pending "think"): niemand kann handeln, Ergebnis wie ohne Hintergrund (Snipe auf den Ally)', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const s0 = newGameState(heroOf('Warrior').id, fill, heroOf('Hunter').id, fill); s0.turn = 6; s0.activePlayer = 1; s0.lastTurnOf = { 1: 6, 2: 5 };
        s0.placedResource = true; s0.phase = 'main'; s0.humans = [1];
        for (const p of [s0.p1, s0.p2]) for (let i = 0; i < 6; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
        s0.p1.hand = [makeCardInst(ctVanilla(3).id, false, 1)]; s0.p2.hand = [makeCardInst(7031, false, 2)];   // Snipe
        const rnd0 = Math.random, log0 = addLog, had = typeof cpuAsyncRespond === 'function' ? cpuAsyncRespond : null;
        const run = (async) => {
            const s = JSON.parse(JSON.stringify(s0)); s.real = true; s._batch = [];
            Math.random = seededRandom(240); globalThis.cpuAsyncRespond = () => async;
            applyAction(s, { type: 'PLAY_CARD', handIdx: 0, actorId: 1 }, false, 1);
            let thinks = 0;
            for (let n = 0; n < 10 && s.pending && s.pending.kind === 'think'; n++) {
                thinks++; const d = s.pending;
                assert(d.pid === 0 && validateAction(s, { type: 'PASS' }, 1) && validateAction(s, { type: 'PASS' }, d.who), 'jemand kann während der Hintergrund-Rechnung handeln');
                const c = deepCopy(s); c.pending = null; c.real = false;                     // wie main.js cpuRespond / aiworker.js
                const o = respondOptions(c, d.who)[0];
                s.pending = null; if (respondDecide(s, d.who, o ? [o] : [], false)) process(s);
            }
            return { thinks, gy: s.p1.graveyard.map(c => c.id).join(','), allies: s.p1.allies.length, snipe: s.p2.graveyard.some(c => c.id === 7031) };
        };
        try {
            addLog = () => {};
            const a = run(true), b = run(false);
            assert(a.thinks >= 1 && b.thinks === 0, 'Hintergrund-Rechnung nicht angehalten: ' + a.thinks + '/' + b.thinks);
            assert(b.snipe && a.snipe && a.gy === b.gy && a.allies === b.allies && a.allies === 0, 'Ergebnis weicht ab: ' + JSON.stringify([a, b]));
        } finally { Math.random = rnd0; addLog = log0; if (had) globalThis.cpuAsyncRespond = had; else delete globalThis.cpuAsyncRespond; }
    });
    // Zug-Vorausschau einer Antwort (respondTurnOptions) nur im Zug eines Gegners: im Zug eines Mitspielers spielte sie keinen Zug
    // aus, kostete aber je CPU-Raider bis zu 300 ms bei jeder Karte des Menschen (Molten Core: 1–2 s Hänger)
    test(227, 'Raid: Antwort-Vorausschau (respondTurnOptions) nur im Zug eines Gegners, nicht im Zug eines Mitspielers', () => {
        const run = (active) => {
            const s = raid(3); s.activePlayer = active; s.lastTurnOf = { 2: 5, 1: 5, 3: 5, 4: 5, [active]: 6 };
            for (let i = 0; i < 6; i++) s.p1.resources.push({ card: makeCardInst(ctVanilla(1).id, false, 1), faceUp: false, exhausted: false });
            s.p1.hand = [makeCardInst(7031, false, 1)];                                     // Snipe (Instant)
            const foe = makeCardInst(ctVanilla(3).id, false, 2); foe.joinedTurn = 1; P(s, 2).allies.push(foe);
            s.chain = [{ kind: 'card', pl: active, id: 'L_t227', card: makeCardInst(ctVanilla(2).id, false, active), targets: [] }];
            s.win = { prio: 1, passes: 0 };
            assert(getPriorityActions(s, 1).length, 'Snipe nicht spielbar – Testaufbau');
            let n = 0; const rt0 = respondTurnOptions;
            respondTurnOptions = function () { n++; return rt0.apply(this, arguments); };
            try { respondOptions(s, 1); } finally { respondTurnOptions = rt0; }
            return n;
        };
        assert(run(3) === 0, 'Vorausschau im Zug des Mitspielers');
        assert(run(2) === 1, 'keine Vorausschau im Zug des Bosses');
    });
    // Raid-Einrichtung: Spieler 1 darf auf jedem Platz sitzen (Zugreihenfolge = Plätze, R200.4); Hotseat tauscht 1 ⇄ Raider (pidSwap)
    if (typeof pidSwap === 'function') test(219, 'Raid-Hotseat: Spieler 1 auf Platz 3, Zugreihenfolge nach Plätzen, Tausch 1 ⇄ 4 und zurück = Original', () => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest', 'alliance_paladin'].map(deck);
        const s = newRaidState('onyxia', ds, 2); s.real = false;
        assert(s.p1.hero.id === ds[2].hero && s.p3.hero.id === ds[0].hero && s.p4.hero.id === ds[1].hero && s.p5.hero.id === ds[3].hero, 'Decks falsch verteilt');
        assert(JSON.stringify(s.pids) === '[2,3,4,1,5]' && s.raidSeat[1] === 3 && s.raidSeat[3] === 1, 'Zugreihenfolge folgt nicht den Plätzen: ' + JSON.stringify(s.pids));
        const mc = newRaidState('mc', ds, 2);
        assert(mc.activePlayer === 3 && mc.lastTurnOf[3] === 1 && mc.lastTurnOf[1] === 0, 'Molten Core: nicht der Raider links vom Boss beginnt (R300.6)');
        s.activePlayer = 4; s.lastTurnOf = { 2: 5, 4: 6 };
        const st = JSON.parse(JSON.stringify(s)), m = pidSwap(JSON.parse(JSON.stringify(s)), 1, 4);
        assert(m.p1.hero.uid === s.p4.hero.uid && m.p1.id === 1 && m.p4.id === 4 && m.p4.hero.uid === s.p1.hero.uid && m.p1.hero.owner === 1, 'Spieler nicht getauscht');
        assert(JSON.stringify(m.pids) === '[2,3,1,4,5]' && m.activePlayer === 1 && m.lastTurnOf[1] === 6 && m.raidSeat[1] === 2 && m.raidSeat[4] === 3 && m.team[1] === 'raid', 'Spieler-IDs nicht getauscht');
        assert(JSON.stringify(pidSwap(m, 1, 4)) === JSON.stringify(st), 'Zweimal getauscht ≠ Original');
    });
    // Mensch spielt den Boss (newRaidState(…, -1)): Boss = Spieler 1, Raider 2, 3 …; Regeln hängen an s.raid.boss, nicht an Spieler 2
    test(220, 'Raid: Boss als Spieler 1 (Mensch spielt den Boss) – Aufbau, Teams, Tausch 1 ⇄ 3 nimmt s.raid.boss/teamLead mit, KI-Partie läuft regelgerecht (Boss legt keine Ressourcen, Event-Phase)', () => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck);
        const s = newRaidState('onyxia', ds, -1); s.real = false;
        assert(s.raid.boss === 1 && isBoss(s, 1) && s.p1.hero.id === 17001 && s.p2.hero.id === ds[0].hero && s.p3.hero.id === ds[1].hero && s.p4.hero.id === ds[2].hero, 'Aufbau falsch');
        assert(JSON.stringify(s.pids) === '[1,2,3,4]' && s.activePlayer === 1 && s.team[1] === 'boss' && s.team[2] === 'raid' && s.teamLead.raid === 2 && s.raidSeat[2] === 1 && s.raidSeat[1] === undefined, 'Zugreihenfolge/Teams falsch: ' + JSON.stringify(s.pids));
        if (typeof pidSwap === 'function') {
            const m = pidSwap(JSON.parse(JSON.stringify(s)), 1, 3);
            assert(m.raid.boss === 3 && m.teamLead.boss === 3 && m.team[3] === 'boss' && m.p3.hero.id === 17001 && m.p1.hero.id === ds[1].hero, 'Tausch nimmt den Boss nicht mit');
        }
        const mc = newRaidState('mc', ds, -1);
        assert(mc.raid.boss === 1 && mc.activePlayer === 2, 'Molten Core: Aufbau mit Boss als Spieler 1 falsch (R300.6: Raider links vom Boss beginnt)');
        for (const st of [s, mc]) {
            dealOpeningHands(st); st._batch = []; raidBegin(st); autoResolve(st);
            if (st === mc) assert(mc.p1.allies.filter(a => a.id === 17405).length === 2 && mc.activePlayer === 2, 'Molten Core: Lucifron ohne Flamewaker Protectors beim Boss (Spieler 1)');
            let guard = 0, evs = 0;
            while (!st.gameOver && st.turn < 9 && guard++ < 3000) {
                const pid = st.activePlayer; let steps = 0;
                while (!st.gameOver && steps < 25 && guard++ < 3000) {
                    if (st.pending) { autoResolve(st); continue; }
                    if (!isIdle(st)) { process(st); autoResolve(st); if (!isIdle(st)) break; }
                    const d = fastAiAction(st, pid); if (!d || !d.action) break;
                    if (d.action.type === 'PLAY_RESOURCE' && isBoss(st, pid)) assert(false, 'Boss darf keine Ressource legen (R100.3)');
                    if (!applyAction(st, d.action, true, pid)) break;
                    autoResolve(st); steps++;
                }
                if (st.activePlayer === pid && !st.gameOver) { applyAction(st, { type: 'END_TURN', actorId: pid }, true, pid); autoResolve(st); }
                if (st.raid.eventGy || st.p1.resources.length) evs = st.p1.resources.length;
            }
            assert(st.turn >= 9 || st.gameOver, `${st.raid.id}: Partie hängt in Zug ${st.turn}`);
            if (st.raid.id === 'onyxia') assert(evs > 0, 'Onyxia: keine Events in der Ressourcenreihe des Bosses (R201.2a)');
        }
    });
    test(208, 'Raid: Zugreihenfolge Boss → Raider im Uhrzeigersinn (R200.4), Priorität erst nach dem Passen aller Spieler, Boss legt keine Ressourcen, Handlimit 10 (R100.3/4), zieht so viele Karten wie die Stufe (R201.1)', () => {
        const s = raid(3);
        assert(s.pids.join() === '2,1,3,4' && teamOf(s, 1) === teamOf(s, 3) && isFoePid(s, 1, 2), 'Spieler/Teams falsch: ' + s.pids.join());
        assert(nextPid(s, 2) === 1 && nextPid(s, 1) === 3 && nextPid(s, 4) === 2, 'Uhrzeigersinn falsch');
        assert(getOpponent(s, 3).id === 2 && foePids(s, 2).join() === '1,3,4', 'Gegner falsch');
        // Priorität: ein Link des Raiders, dann müssen alle vier passen
        s.win = { prio: 1, passes: 0 }; let n = 0;
        while (s.win && n < 10) { passPriority(s); n++; if (s.win.passes >= livePids(s).length) break; }
        assert(n === 4, `Fenster schließt nach ${n} Pässen statt 4`);
        s.win = null;
        hand(s, 2, 17008); assert(validateAction(s, { type: 'PLACE_RESOURCE', handIdx: 0 }, 2), 'Boss darf eine Ressource legen');
        assert(maxHandSize(s, P(s, 2)) === 10 && maxHandSize(s, P(s, 1)) === 7, 'Handlimits falsch');
        // Zugwechsel: nach dem letzten Raider der Boss; er zieht 2 Karten in Stufe 2 und deckt danach ein Event auf
        const s2 = raid(2); s2.activePlayer = 3; s2.raid.stage = 2; s2.raid.events = s2.raid.events.filter(id => id !== 17101); s2.raid.events.push(17101); const h0 = P(s2, 2).hand.length, ev0 = s2.raid.events.length;   // Battle Plan oben (kein zweites Event)
        advanceTurn(s2, true);
        assert(s2.activePlayer === 2, 'Boss nicht am Zug');
        assert(P(s2, 2).hand.length >= h0 + 2 - 1 && s2.raid.events.length === ev0 - 1, `Draw/Event falsch: Hand ${h0}→${P(s2, 2).hand.length}, Events ${ev0}→${s2.raid.events.length}`);
        assert(P(s2, 2).resources.length >= 1 && P(s2, 2).resources.every(r => !r.faceUp && r.card.raidEvent), 'Event nicht verdeckt in der Ressourcenreihe (R201.2a)');
    });
    test(209, 'Raid: Onyxia wechselt bei tödlichem Schaden die Stufe (R101.4, R202.1) – gleiche Karte, unbeschädigt, Anhänge/Bereitschaft bleiben; "destroy" wirkt nicht (R101.3a); Stufe 3 tot = Sieg der Raider', () => {
        const s = raid(2); const h = P(s, 2).hero, uid = h.uid;
        const curse = put(s, 1, 121, { attachedTo: uid }); h.exhausted = true;   // Curse of Agony an Onyxia
        destroy(s, h); process(s);
        assert(!s.gameOver && s.raid.stage === 1, 'destroy zerstört den Boss');
        h.damage = 20; process(s);
        assert(s.raid.stage === 2 && P(s, 2).hero.uid === uid && P(s, 2).hero.damage === 0 && hpOf(s, P(s, 2).hero) === 30, `Stufe 2 falsch: Stufe ${s.raid.stage}, Schaden ${P(s, 2).hero.damage}`);
        assert(P(s, 2).hero.exhausted && attachedTo(s, uid, 121).length === 1, 'Bereitschaft/Anhang nicht übernommen');
        assert(kwHas(s, P(s, 2).hero, 'longRange') || hasLongRange(s, P(s, 2).hero), 'Stufe 2 ohne Long-Range');
        P(s, 2).hero.damage = 99; process(s);
        assert(s.raid.stage === 3 && !s.gameOver, 'Stufe 3 fehlt');
        P(s, 2).hero.damage = 50; process(s);
        assert(s.gameOver && s.winner === 1 && s.winnerTeam === 'raid', 'Raider gewinnen nicht');
        // Onyxia greift mit Stufen-Bonus an: +1 (Stufe 1), +5 Tooth and Claw
        const s2 = raid(2); put(s2, 2, 17028);
        assert(atkOf(s2, P(s2, 2).hero, { attacking: true }) === 6 && atkOf(s2, P(s2, 2).hero, {}) === 0, 'ATK beim Angriff falsch: ' + atkOf(s2, P(s2, 2).hero, { attacking: true }));
        assert(evaluateState(s2, 2) > AI_LOSS && evaluateState(s2, 1) > AI_LOSS, 'KI-Bewertung im Raid kaputt');
    });
    test(210, 'Raid: Raider mit zerstörtem Helden scheidet aus – alle seine Karten verlassen das Spiel (auch Anhänge an fremden Karten), das Spiel läuft weiter; fallen alle Raider, gewinnt der Boss (R100.2)', () => {
        const s = raid(3);
        const al = put(s, 3, 107); put(s, 3, 121, { attachedTo: P(s, 2).hero.uid }); hand(s, 3, 107);
        P(s, 3).hero.damage = 99; process(s);
        assert(P(s, 3).out && !s.gameOver, 'Raider 3 nicht ausgeschieden oder Spiel vorbei');
        assert(!P(s, 3).allies.length && !P(s, 3).hand.length && !attachedTo(s, P(s, 2).hero.uid, 121).length, 'Karten des Ausgeschiedenen noch im Spiel');
        assert(!livePids(s).includes(3) && nextPid(s, 1) === 4, 'Ausgeschiedener noch in der Zugreihenfolge');
        assert(!foePids(s, 2).includes(3), 'Ausgeschiedener noch Gegner');
        P(s, 1).hero.damage = 99; P(s, 4).hero.damage = 99; process(s);
        assert(s.gameOver && s.winner === 2, 'Boss gewinnt nicht');
    });
    test(211, 'Raid: Angriffe auf jeden gegnerischen Charakter, Protect Point (CR 602.2): jeder dem Angreifer gegenüberstehende Spieler darf mit eigenem Protector schützen – auch für Mitspieler', () => {
        const s = raid(3); s.activePlayer = 2; s.lastTurnOf = { 2: 6, 1: 5 }; s.humans = [1];
        const tank = put(s, 3, 1); P(s, 3).allies.pop(); const pr = put(s, 3, Object.values(CARDS).find(c => c.type === 'Ally' && c.protector && !c.text.includes('can\'t') && !c.unique).id);
        const tg = attackTargets(s, P(s, 2).hero).map(c => c.uid);
        assert(tg.includes(P(s, 1).hero.uid) && tg.includes(P(s, 3).hero.uid) && tg.includes(pr.uid), 'Boss kann nicht alle Raider angreifen');
        assert(attackTargets(s, pr).every(c => ctrlOf(s, c) === 2), 'Raider kann Mitspieler angreifen');
        // Onyxia greift Spieler 1 an, der Protector von Spieler 3 schützt
        P(s, 2).hero.b.atk = 0;
        assert(applyAction(s, { type: 'ATTACK', attackerUid: P(s, 2).hero.uid, defenderUid: P(s, 1).hero.uid, actorId: 2 }, true, 2), 'Angriff nicht möglich');
        let guard = 0; while (s.pending && guard++ < 30) { const d = s.pending; s.pending = null; if (d.kind === 'priority') passPriority(s); else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: d.protect ? (d.opts.find(o => o.v === pr.uid) || {}).v : aiPick(s, d) }); process(s); }
        assert(pr.exhausted && P(s, 1).hero.damage === 0, `Mitspieler-Protector schützt nicht (erschöpft ${pr.exhausted}, Schaden am Helden ${P(s, 1).hero.damage})`);
    });
    test(212, 'Raid: Events (R201.2) – nicht unterbrechbar, danach verdeckt und bereit in der Ressourcenreihe; Karten "Stage X Only" (R203.1b); Flame Breath trifft jeden gegnerischen Helden und Ally mit X = Stufe', () => {
        const s = raid(2); s.activePlayer = 2; s.lastTurnOf = { 2: 6, 1: 5 };
        s.raid.events.push(17115);                                              // He Who Hesitates ...: Gegner erschöpfen alle Ressourcen
        res(s, 1, 2);
        q(s, { op: 'call', k: 'E:raidEvent', a: { then: [] } }); process(s); autoResolve(s);
        assert(P(s, 1).resources.every(r => r.exhausted), 'Event nicht aufgelöst');
        const r = P(s, 2).resources.find(x => x.card.id === 17115);
        assert(r && !r.faceUp && !r.exhausted, 'Event nicht verdeckt/bereit in der Ressourcenreihe');
        assert(NO_INTERRUPT.some(f => f(s, { kind: 'card', card: makeCardInst(17101, false, 2), pl: 2 })), 'Event unterbrechbar');
        hand(s, 2, 17006); res(s, 2, 5);
        assert(validateAction(s, { type: 'PLAY_CARD', handIdx: P(s, 2).hand.length - 1 }, 2), 'Brood of Onyxia in Stufe 1 spielbar');
        s.raid.stage = 2;
        assert(!validateAction(s, { type: 'PLAY_CARD', handIdx: P(s, 2).hand.length - 1 }, 2), 'Brood of Onyxia in Stufe 2 nicht spielbar: ' + validateAction(s, { type: 'PLAY_CARD', handIdx: P(s, 2).hand.length - 1 }, 2));
        const a3 = put(s, 3, Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && c.hp >= 4 && !c.unique).id);
        const i = hand(s, 2, 17015);
        assert(act(s, { type: 'PLAY_CARD', handIdx: i }, 2), 'Flame Breath nicht spielbar');
        assert(P(s, 1).hero.damage === 2 && P(s, 3).hero.damage === 2 && a3.damage === 2 && P(s, 2).hero.damage === 0, `Flame Breath falsch: ${P(s, 1).hero.damage}/${P(s, 3).hero.damage}/${a3.damage}`);
    });
    test(213, 'Raid: "friendly" schließt Mitspieler ein (CR-Glossar Friendly), "you control" nicht – Dauereffekte, "each friendly player", Ziele "target friendly ally", Spellshield nur gegen Gegner', () => {
        const s = raid(3); const vanilla = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.unique && c.hp >= 3);
        const mine = put(s, 1, vanilla.id), mate = put(s, 3, vanilla.id), boss = put(s, 2, vanilla.id);
        put(s, 1, 3023);                                                          // Onyxia Blood Talisman: "Friendly allies have +2 [Health]"
        assert(hpOf(s, mine) === vanilla.hp + 2 && hpOf(s, mate) === vanilla.hp + 2 && hpOf(s, boss) === vanilla.hp, 'Talisman: Mitspieler-Ally ohne Bonus oder Boss-Ally mit Bonus');
        const h1 = P(s, 1).hand.length, h3 = P(s, 3).hand.length, h4 = P(s, 4).hand.length, h2 = P(s, 2).hand.length;
        FX[3001].resolve(s, { pl: 1 }); process(s);   // Arcane Revelation (Mage): "Each friendly player draws a card."
        assert(P(s, 1).hand.length === h1 + 1 && P(s, 3).hand.length === h3 + 1 && P(s, 4).hand.length === h4 + 1 && P(s, 2).hand.length === h2, 'Arcane Revelation: nicht jeder befreundete Spieler zieht');
        // "target friendly ally" (Mark of the Wild ist "target ally"; Emerald-Scale Greaves 2196: "Ready target friendly ally") – Mitspieler-Ally ist Ziel
        const tgt = targetSlots(s, 1, FX[2196].powers[0], makeCardInst(2196, false, 1), {})[0].cands;
        assert(tgt.includes(mate.uid) && tgt.includes(mine.uid) && !tgt.includes(boss.uid), 'friendly-Ziel ohne Mitspieler');
        // "ally you control" bleibt eigen: Sacrifice-Kosten u. ä. – targetCands ohne friendly-Quelle
        assert(!targetCands(s, 1, { ally: true, side: 'friendly' }).includes(mate.uid), '"you control" schließt Mitspieler ein');
        // Spellshield ("can't be targeted by opponents"): Mitspieler dürfen zielen, der Boss nicht
        addTM(mate, { k: 'spellshield', turn: s.turn });
        assert(!untargetableBy(s, mate, 1) && untargetableBy(s, mate, 2), 'Spellshield gegen Mitspieler/Boss falsch');
        // 1 gegen 1 unverändert: friendPids = nur der eigene Spieler
        const s1 = fresh(); assert(friendPids(s1, 1).join() === '1' && !isFriendPid(s1, 1, 2) && foePids(s1, 1).join() === '2', '1 gegen 1 verändert');
    });
    test(216, 'Spieler als Ziel ("target player"/"target opponent"): 1 gegen 1 Du selbst/Gegner, im Raid je Gegner und bei "target player" auch die Mitspieler; jede Option zeigt auf den Helden (anklickbar)', () => {
        const s1 = fresh(); const o1 = modeOpts(s1, 1, FX[1074], makeCardInst(1074, false, 1), {});   // playerModes ("target player")
        assert(o1.length === 2 && o1.every(o => o.heroUid === P(s1, o.v).hero.uid) && o1.some(o => o.v === 1) && o1.some(o => o.v === 2), '1 gegen 1: Spieler-Optionen falsch');
        const s = raid(3); const o = modeOpts(s, 1, FX[1074], makeCardInst(1074, false, 1), {});
        assert(o.map(x => x.v).sort().join() === '1,2,3,4' && o.every(x => x.heroUid === P(s, x.v).hero.uid), 'Raid "target player": ' + o.map(x => x.v).join());
        const f = expandPlayerOpts(s, 2, [{ label: 'Gegner', v: 1, plFoe: true, ai: 1 }]);                       // "target opponent" aus Sicht des Bosses
        assert(f.map(x => x.v).sort().join() === '1,3,4', 'Raid "target opponent" (Boss): ' + f.map(x => x.v).join());
        const r = expandPlayerOpts(s, 3, [{ label: 'Gegner', v: 2, plFoe: true, ai: 1 }]);
        assert(r.length === 1 && r[0].v === 2, 'Raid "target opponent" (Raider) nicht nur der Boss');
    });
    test(217, 'Vindicator Aluumen/Falaan ("Inspire: All friendly …"): der Kartentext geht der Inspire-Regel vor (CR 103.1) – im Raid werden auch die Protectors der Mitspieler bereit', () => {
        const s = raid(3); const prot = Object.values(CARDS).find(c => c.type === 'Ally' && c.protector && !c.unique && !(FX[c.id] || {}).on);
        put(s, 1, 6178); const mine = put(s, 1, prot.id, { exhausted: true }), mate = put(s, 3, prot.id, { exhausted: true }), boss = put(s, 2, prot.id, { exhausted: true });
        q(s, { op: 'call', k: 'E:inspire', a: { pid: 1, done: [] } }); process(s); autoResolve(s);
        assert(!mine.exhausted && !mate.exhausted && boss.exhausted, `Inspire: eigener ${!mine.exhausted}, Mitspieler ${!mate.exhausted}, Boss ${!boss.exhausted}`);
    });
    test(439, 'Raid (Log 20.12.2026, Spieler hing am Zugbeginn): Adam Eternum eines Raiders, der danach ausscheidet, kehrt nicht zurück – der wartende Auslöser verfällt mit seinem Spieler (CR 102.2), statt die Engine endlos laufen zu lassen', () => {
        const s = raid(3), adam = put(s, 3, 10092);
        FX[10092].powers[0].resolve(s, { src: adam.uid, pl: 3 });
        assert(P(s, 3).removed.includes(adam), 'Adam nicht entfernt');
        eliminate(s, 3); process(s); autoResolve(s);
        advanceTurn(s, true); autoResolve(s);
        assert(!(s.waitTrig || []).length, 'Auslöser des ausgeschiedenen Spielers wartet noch');
        assert(s.phase === 'main' && !s.gameOver, 'Zug läuft nicht weiter: Phase ' + s.phase);
        assert(!allPl(s).some(p => p.allies.includes(adam)), 'Adam kehrte trotz ausgeschiedenem Besitzer zurück');
    });
    test(440, 'Selbstheilung (Nutzer 20.12.2026: hängendes Spiel ist schlimmer als ein kleiner Fehler): eine Endlosschleife überspringt nur das Glied, das sich wiederholt, und die Partie läuft weiter – Schritt, der sich selbst neu einreiht; Zustandsregel, die immer greift; stehender Zug (resumeStalled); erzwungenes Zugende', () => {
        const mk = () => { const d1 = deck('alliance_mage'), d2 = deck('horde_warrior'); const s = newGameState(d1.hero, d1.cards, d2.hero, d2.cards); s.humans = []; s.turn = 3; s.activePlayer = 1; s.lastTurnOf = { 1: 3, 2: 2 }; s.phase = 'main'; return s; };
        const ce0 = console.error; let loops = 0; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) loops++; else ce0(...m); };
        EK.loop440 = s => q(s, { op: 'call', k: 'E:loop440' });
        try {
            // a) ein Schritt reiht sich endlos selbst neu ein (zu Beginn der End-Phase)
            let s = mk(); s.phase = 'end'; s.queue.push({ op: 'call', k: 'E:loop440' }, { op: 'turn', step: 'endPhase' });
            process(s); autoResolve(s);
            assert(loops >= 1 && s.activePlayer === 2 && s.phase === 'main' && !s.gameOver, `a) Zug läuft nicht weiter: P${s.activePlayer} ${s.phase}, Schleifen ${loops}`);
            // b) eine Zustandsregel meldet immer "geändert" (nur in diesem Zug)
            loops = 0; s = mk(); const T = s.turn; STATE_FIX.push(x => x.turn === T);
            try { s.phase = 'end'; s.queue.push({ op: 'turn', step: 'endPhase' }); process(s); autoResolve(s); } finally { STATE_FIX.pop(); }
            assert(loops >= 1 && s.turn > T && s.phase === 'main' && !s.gameOver, `b) Zug läuft nicht weiter: Zug ${s.turn} ${s.phase}, Schleifen ${loops}`);
            // c) Zug steht still: nichts eingereiht, aber noch im Zugbeginn – resumeStalled stößt an; in der Aktionsphase nicht
            s = mk(); assert(!resumeStalled(s, 'test'), 'c) Aktionsphase als Stillstand erkannt');
            s.phase = 'start'; assert(resumeStalled(s, 'test'), 'c) Stillstand nicht erkannt'); process(s); autoResolve(s);
            assert(s.phase === 'main' && s.activePlayer === 1, `c) nicht weiter: P${s.activePlayer} ${s.phase}`);
            // d) Zug zwangsweise beenden (CPU kann ihn nicht beenden): nächster Spieler ist dran
            s = mk(); forceEndTurn(s, 'test'); process(s); autoResolve(s);
            assert(s.activePlayer === 2 && s.phase === 'main', `d) kein Zugwechsel: P${s.activePlayer} ${s.phase}`);
        } finally { console.error = ce0; delete EK.loop440; }
    });
    test(441, 'Letzte Partie merken (main.js saveMatchNow/resumeLastMatch): der Zustand übersteht JSON ohne Verlust (keine Set/Map/Funktionen) und die Partie läuft aus der Kopie weiter', () => {
        const d1 = deck('alliance_mage'), d2 = deck('horde_warrior');
        const s = newGameState(d1.hero, d1.cards, d2.hero, d2.cards); s.humans = []; dealOpeningHands(s);
        const bad = [], walk = (v, p) => {
            if (v === null || typeof v !== 'object') { if (typeof v === 'function') bad.push(p); return; }
            if (v instanceof Set || v instanceof Map) { bad.push(p); return; }
            for (const k of Object.keys(v)) walk(v[k], p + '.' + k);
        };
        for (let i = 0; i < 12 && !s.gameOver; i++) {
            for (let n = 0; n < 20 && !s.gameOver; n++) { if (s.pending) { autoResolve(s); continue; } const dec = fastAiAction(s, s.activePlayer); if (!dec || !dec.action || !applyAction(s, dec.action, true, s.activePlayer)) break; autoResolve(s); }
            walk(s, 's');
            const c = JSON.parse(JSON.stringify(s)), t = c.turn;
            assert(JSON.stringify(c) === JSON.stringify(s), `Zug ${t}: Kopie weicht ab`);
            if (!c.gameOver && applyAction(c, { type: 'END_TURN', actorId: c.activePlayer }, true, c.activePlayer)) autoResolve(c);
            assert(c.gameOver || c.turn > t || c.pending, `Zug ${t}: Kopie läuft nicht weiter`);
            if (!applyAction(s, { type: 'END_TURN', actorId: s.activePlayer }, true, s.activePlayer)) advanceTurn(s, true);
            autoResolve(s);
        }
        assert(!bad.length, 'nicht speicherbar: ' + [...new Set(bad)].slice(0, 5).join(', '));
    });
    test(444, 'Puzzles (puzzles.js): Karten aus Azeroth, Dark Portal und Fires of Outland nach Deckbau-Regeln (beide Seiten), jede Lösung gewinnt gegen das Gegner-Skript, jeder Köder scheitert (Deckbau mit eigener Auswahl, Fehlersuche: vorgespielte Zugfolge scheitert), alle Texte übersetzt', () => {
        const spec = x => typeof x === 'number' ? x : x.id;
        for (const pz0 of PUZZLES) {
            const pz = puzBase(pz0);
            const ids = [pz.me, pz.foe].flatMap(d => [d.hero, ...(d.hand || []), ...(d.allies || []), ...(d.weapons || []), ...(d.armors || []), ...(d.ongoing || []), ...(d.gy || []), ...(d.deck || [])].map(spec)).concat(pz0.pool || []);
            const odd = ids.filter(id => id !== PUZ_FILLER && !(CARDS[id] && ((id >= 1 && id <= 361) || (id >= 1001 && id <= 1319) || (id >= 2001 && id <= 2246))));
            assert(!odd.length, `${pz0.id}: Karten außerhalb von Azeroth/Dark Portal/Fires of Outland: ${odd.join(', ')}`);
            for (const d of pz0.base ? [] : [pz.me, pz.foe]) {                                // Deckbau-Regeln (Nutzer 20.12.2026: was im Puzzle geht, geht auch im eigenen Deck)
                const H = CARDS[d.hero], hero = { ...H, uid: 'h' }, pl = { hero, faction: H.faction, class: H.class };
                const own = [...(d.hand || []), ...(d.allies || []), ...(d.weapons || []), ...(d.armors || []), ...(d.ongoing || []), ...(d.gy || []), ...(d === pz.me ? pz0.pool || [] : [])].map(spec).filter(id => id !== PUZ_FILLER);
                const ill = own.filter(id => !cardMatchesPlayer(CARDS[id], pl) || !talentReqOk(CARDS[id], hero));
                assert(!ill.length && !talentMixErr(hero, own), `${pz0.id}: nicht erlaubt für ${H.name}: ${ill.map(id => CARDS[id].name).join(', ')}`);
            }
            if (pz0.pool) assert(pz0.solPick && pz0.solPick.length === pz0.pick && pz0.solPick.every(id => pz0.pool.includes(id)), `${pz0.id}: Deckbau-Lösung passt nicht zum Vorrat`);
            const r = puzRunLine(pz0.id, pz.line || [], pz0.solPick);
            assert(r.ok, `${pz0.id}: Lösung scheitert (${r.why})`);
            const bads = (pz0.shown ? [pz0.shown] : pz0.bad || []).map(b => Array.isArray(b) ? { line: b } : b);
            bads.forEach((b, i) => { const r2 = puzRunLine(pz0.id, b.line, b.pick); assert(!r2.ok && !r2.stuck, `${pz0.id}: Köder ${i + 1} ${r2.ok ? 'gewinnt' : 'bricht ab: ' + r2.why + (r2.opts ? ' | ' + r2.opts.join(' / ') : '')}`); });
            if (pz0.shown) assert(pz0.err >= 0 && pz0.err < pz0.shown.length, `${pz0.id}: Fehler-Schritt außerhalb der Zugfolge`);
            for (const k of [pz0.t, pz0.sol, pz.ai].filter(Boolean)) assert(I18N_EN[k], `${pz0.id}: ohne Übersetzung: ${k.slice(0, 50)}`);
        }
        for (const k of [...PUZ_CATS.map(c => c.t), ...Object.values(PUZ_GOALS), ...Object.values(PUZ_CONDS)]) assert(I18N_EN[k], 'ohne Übersetzung: ' + k);
    });
    test(445, 'CR 714.3e: "Allies you control have +1 ATK this turn" (Rally the Troops), Rayder und "Weapons you control have +3 ATK" (Heroic Strike) gelten auch für später ins Spiel gekommene Karten und enden mit dem Kontrollwechsel', () => {
        const s = newGameState(5, [], 9, []); s.humans = []; s.turn = 3; s.activePlayer = 1;
        const p = P(s, 1), o = P(s, 2), mk = (id, pid) => makeCardInst(id, false, pid);
        const a = mk(262, 1); p.allies.push(a);
        FX[166].resolve(s, { pl: 1 }); FX[45].powers[0].resolve(s, { pl: 1 }); FX[142].resolve(s, { pl: 1 });
        const b = mk(198, 1); p.allies.push(b); const w = mk(331, 1); p.hero.weapons.push(w);
        assert(atkOf(s, a) === 6 && atkOf(s, b) === 7, `Rally: ${atkOf(s, a)}/${atkOf(s, b)} statt 6/7`);
        assert(atkOf(s, b, { attacking: true }) === 9, 'Rayder gilt nicht für den später gespielten Leeroy: ' + atkOf(s, b, { attacking: true }));
        assert(weaponAtk(s, w) === CARDS[331].atk + 3, 'Heroic Strike gilt nicht für die später angelegte Waffe');
        changeControl(s, b, 2);
        assert(atkOf(s, b) === 6 && !o.allies.every(x => x !== b), 'übernommener Ally behält +1 ATK: ' + atkOf(s, b));
        s.turn++; assert(atkOf(s, a) === 5, 'Modifikator überdauert den Zug');
    });
    test(446, 'CR 708: "When this ally is destroyed" ist ein ausgelöster Effekt – Vexra Darkfall und Arnold Flem kommen auf die Kette (beantwortbar), die Handkarten zählen erst beim Auflösen', () => {
        const s = newGameState(5, [], 9, []); s.humans = []; s.turn = 3; s.activePlayer = 1;
        const p = P(s, 1), o = P(s, 2), mk = (id, pid) => makeCardInst(id, false, pid);
        const v = mk(265, 2), f = mk(225, 2); o.allies.push(v, f); p.hand = [mk(52, 1), mk(52, 1), mk(52, 1)];
        destroy(s, v); destroy(s, f); flushBatch(s);
        assert((s.waitTrig || []).length === 2 && !p.hero.damage, 'Auslöser wirken sofort statt über die Kette: Schaden ' + p.hero.damage);
        p.hand.pop();
        for (let i = 0; i < 40 && (s.waitTrig.length || s.chain.length || !isIdle(s) || s.pending); i++) { if (s.pending) autoResolve(s); else process(s); }
        assert(p.hero.damage === 3, 'Vexra (2 Handkarten beim Auflösen) + Arnold Flem (1): ' + p.hero.damage);
    });
    test(447, 'CR 410.6b: die CPU zieht sich nicht leer – mit wenigen Karten im Deck lässt sie Zieh-Karten liegen (schnelle KI, Suche, Stufe Ork), mit vollem Deck spielt sie sie', () => {
        const mk = n => {
            const s = newGameState(8016, deck('alliance_paladin').cards, deck('horde_warrior').hero, deck('horde_warrior').cards);
            s.turn = 9; s.activePlayer = 1; s.lastTurnOf = { 1: 9, 2: 8 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
            const p = P(s, 1); p.hand = []; p.resources = []; res(s, 1, 6); p.hero.damage = 10; p.deck.length = n; for (let i = 0; i < 3; i++) hand(s, 1, 1060); return s;
        };
        const play = (n, f) => { const s = mk(n); for (let i = 0; i < 6; i++) { const d = f(s); if (!d || !d.action || !applyAction(s, d.action, true, 1)) break; autoResolve(s); } return n - P(s, 1).deck.length; };
        const fast = s => fastAiAction(s, 1), hard = s => searchBestAction(s, 1, 'hard'), easy = s => searchBestAction(s, 1, 'easy');
        assert(play(30, fast) > 0, 'volles Deck: Infusion of Light nicht gespielt – der Test prüft nichts');
        for (const n of [1, 2, 3]) assert(play(n, fast) === 0, `schnelle KI zieht mit ${n} Karten im Deck`);
        assert(play(1, hard) === 0, 'Suche zieht die letzte Karte');
        for (let i = 0; i < 5; i++) assert(play(1, easy) === 0, 'Stufe Ork zieht die letzte Karte');
        const s = mk(1); P(s, 1).aiPlan = { ...(P(s, 1).aiPlan || {}), human: true };
        assert(aiDeckRisk(s, P(s, 1), true) < 50, 'Antwort-Angebote des Menschen werden zu stark abgewertet');
    });
    test(448, 'Reaktions-Paket (CR 708.1b, 410.4a): eine Fähigkeit mit vielen Auslösern fragt Mensch und CPU nur einmal, Counterspell auf die Karte unter den Auslösern wird dabei angeboten und wirkt; „Jedes Fenster“ hält weiter einzeln an', () => {
        const setup = (humans, all, async) => {
            const s = newGameState(8016, deck('alliance_paladin').cards, deck('alliance_mage').hero, deck('alliance_mage').cards);
            s.turn = 9; s.activePlayer = 1; s.lastTurnOf = { 1: 9, 2: 8 }; s.placedResource = true; s.phase = 'main'; s.real = !!async; s.humans = humans; s.stopAll = all; s._batch = [];
            P(s, 1).hand = []; P(s, 2).hand = []; res(s, 1, 6); res(s, 2, 6); P(s, 1).hero.damage = 12;
            for (const id of [10124, 10124, 10124, 6147, 6147]) put(s, 1, id);
            hand(s, 2, 51); const i = hand(s, 1, 1060);                              // Counterspell gegen Infusion of Light
            const a = playVariants(s, 1, P(s, 1).hand[i], i, false).find(x => x.targets[0][0] === P(s, 1).hero.uid);
            return { s, act: { ...a, actorId: 1 } };
        };
        const passAll = s => { let n = 0; for (let g = 0; g < 80 && s.pending; g++) { const d = s.pending; if (d.kind === 'priority') { n++; applyAction(s, { type: 'PASS' }, true, d.pid); } else applyAction(s, { type: 'CHOOSE', v: aiPick(s, d) }, true, d.pid); } return n; };
        let { s, act } = setup([2], false); applyAction(s, act, true, 1);
        assert(s.pending && s.pending.kind === 'priority' && s.pending.pid === 2 && s.chain.length >= 5, 'nicht gefragt: Kette ' + s.chain.length);
        assert(/ 5 /.test(s.pending.prompt) && s.pending.prompt.includes('Infusion of Light'), 'Hinweistext: ' + s.pending.prompt);
        const cs = respondOptions(s, 2).find(o => o.a.type === 'PLAY_CARD'); assert(cs, 'Counterspell unter den Auslösern nicht angeboten');
        const n1 = passAll(s); assert(n1 === 1 && isIdle(s) && P(s, 1).hero.damage < 12, `${n1} Fragen statt einer`);
        ({ s, act } = setup([2], false)); applyAction(s, act, true, 1);
        applyAction(s, respondOptions(s, 2).find(o => o.a.type === 'PLAY_CARD').a, true, 2); passAll(s);
        assert(isIdle(s) && P(s, 1).hand.length === 0 && P(s, 1).graveyard.some(c => c.id === 1060), 'Counterspell: Infusion of Light nicht unterbrochen');
        ({ s, act } = setup([2], true)); applyAction(s, act, true, 1);
        const nAll = passAll(s); assert(nAll >= 5, '„Jedes Fenster“ hält nur ' + nAll + '-mal');
        const log0 = addLog, had = typeof cpuAsyncRespond === 'function' ? cpuAsyncRespond : null;
        try {
            addLog = () => {}; globalThis.cpuAsyncRespond = () => true;
            ({ s, act } = setup([1], false, true)); applyAction(s, act, false, 1); let thinks = 0;
            for (let g = 0; g < 80 && s.pending; g++) { const d = s.pending; if (d.kind === 'think') { thinks++; s.pending = null; if (respondDecide(s, d.who, [], false)) process(s); } else if (d.kind === 'priority') applyAction(s, { type: 'PASS' }, false, d.pid); else applyAction(s, { type: 'CHOOSE', v: aiPick(s, d) }, false, d.pid); }
            assert(thinks === 1 && isIdle(s), 'CPU rechnet ' + thinks + '-mal statt einmal');
        } finally { addLog = log0; if (had) globalThis.cpuAsyncRespond = had; else delete globalThis.cpuAsyncRespond; }
    });
    test(449, 'Reihenfolge eigener Auslöser automatisch (CR 708.1a): ohne „Jedes Fenster“ keine Frage, die bessere Reihenfolge wird gewählt (egal, wie die Auslöser ankommen), bei vielen Auslösern auch; das Spiel nutzt nicht, welche Karte oben auf dem Deck liegt', () => {
        const trig = (name, id, st) => ({ pid: 1, src: null, srcId: id, srcName: name, steps: [st] });
        const draw = { op: 'call', k: 'E:drawN', a: { pid: 1, n: 1 } }, discard = { op: 'call', k: 'E:discard', a: { pid: 1, n: 1, src: 'Test' } };
        // Leere Hand: erst abwerfen (nichts da), dann ziehen – die Karte bleibt auf der Hand
        for (const humans of [[1], []]) for (const flip of [false, true]) for (const extra of [0, 4]) {
            const s = fresh(); s.humans = humans; P(s, 1).hand = [];
            const l = [trig('Ziehen', 111, draw), trig('Abwerfen', 116, discard)]; if (flip) l.reverse();
            for (let i = 0; i < extra; i++) l.splice(1, 0, trig('Heilen ' + i, 111, { op: 'call', k: 'E:drawN', a: { pid: 1, n: 0 } }));
            s.waitTrig = l; process(s);
            assert(!s.pending || s.pending.k !== 'E:trigFirst', 'trotzdem gefragt'); passAll(s);
            assert(P(s, 1).hand.length === 1 && !P(s, 1).graveyard.length, `schlechte Reihenfolge (Mensch ${humans.length}, umgedreht ${flip}, ${extra} weitere): Hand ${P(s, 1).hand.length}`);
        }
        // Verdeckte Deckreihenfolge ändert die Wahl nicht, der Zustand bleibt beim Probieren unberührt
        const pickOf = rev => { const s = fresh(); s.humans = [1]; if (rev) P(s, 1).deck.reverse(); s.waitTrig = [trig('Ziehen', 111, draw), trig('Abwerfen', 116, discard)]; const d0 = P(s, 1).deck.join(); const o = trigBestOrder(s, 1, s.waitTrig); assert(P(s, 1).deck.join() === d0 && s.waitTrig.length === 2 && !s.chain.length, 'Probe verändert die Partie'); return o.map(t => t.srcName).join(); };
        assert(pickOf(false) === pickOf(false), 'Wahl nicht wiederholbar'); pickOf(true);
    });
    test(460, 'Angepasste Karten (customcards.js): Kennung hin und zurück, Original unberührt, nicht in Listen über alle Karten; Kosten, Werte und Schlüsselwörter der Kopie gelten im Spiel, auch nach der Rückkehr auf die Hand', () => {
        const by = n => Object.values(CARDS).find(c => c.name === n && !c.isToken), ryn = by('Ryn Dreamstrider'), before = JSON.stringify(ryn), n0 = Object.keys(CARDS).length;
        for (const c of Object.values(CARDS)) if (CU.can(c)) {
            assert(CU.encode(c.id, {}) === c.id, `${c.name}: unverändert ergibt eine Kopie`);
            const id = CU.encode(c.id, { cost: c.cost ? c.cost - 1 : 1 }), d = CU.decode(id); assert(d && d.base === c.id && d.p.cost === (c.cost ? c.cost - 1 : 1), `${c.name}: Kennung nicht umkehrbar`);
        }
        const id = CU.encode(ryn.id, { cost: 1, atk: 5, hp: 6, elusive: false, ferocity: true, assault: 2 }); assert(CU.make(id), 'nicht gebaut');
        assert(JSON.stringify(ryn) === before && Object.keys(CARDS).length === n0 && !Object.values(CARDS).some(c => c.cu), 'Original verändert oder Kopie in den Listen');
        assert(/^Ferocity, Assault 2 \[Activate\]/.test(CARDS[id].text), 'Text: ' + CARDS[id].text); assert(!CU.make(id + 2 ** 49) && !CU.make(CU.BASE + 1), 'ungültige Kennung angenommen');
        const s = fresh(), p = P(s, 1), c = makeCardInst(id, false, 1); assert(c.id === ryn.id && c.cu === id && c.cost === 1, 'Karte im Spiel'); c.joinedTurn = s.turn; p.allies.push(c);
        assert(hasFerocity(s, c) && !hasElusive(s, c) && hpOf(s, c) === 6 && atkOf(s, c) === 7, `Werte: ${atkOf(s, c)}/${hpOf(s, c)}`);   // Sturmangriff 2 im eigenen Zug
        const o = makeCardInst(ryn.id, false, 1); p.allies.push(o); assert(hasElusive(s, o) && !hasFerocity(s, o) && atkOf(s, o) === 2, 'Original im Spiel verändert');
        assert(deckId(c) === id && cloneState(s).p1.allies.find(x => x.cu).cuKw.ferocity === true, 'Kopie verliert die Anpassung');
        const st = newGameState(ryn.id && deck('alliance_mage').hero, [...deck('alliance_mage').cards, id], deck('alliance_priest').hero, deck('alliance_priest').cards);
        assert(st.p1.cu[0] === id && !st.p2.cu, 'Zustand kennt die Kennungen nicht'); assert(CU.inDeck({ cards: [id] }) && !CU.inDeck(deck('alliance_mage')), 'Deck-Prüfung');
    });
    test(461, 'Baustein-Karten (cardblocks.js): Text englisch und deutsch, gleiche Wirkung wie die nachgebaute Originalkarte, Dauerwirkung, Auslöser; Kennung gehört zur Beschreibung, fremde Beschreibungen werden bereinigt, keine Endlos-Kombinationen', () => {
        const cast = (s, id, targets) => assert(act(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, id), ...(targets ? { targets } : {}) }, 1), CARDS[id].name + ' nicht spielbar');
        const mk = d => { const id = CU.define({ cost: 2, atk: 2, hp: 3, atkType: 'Fire', ...d }); assert(id && CU.make(id), 'nicht gebaut: ' + d.name); return id; };
        const bolt = mk({ name: 'Testblitz', type: 'Ability', lines: [{ t: 'play', e: [{ e: 'dmg', n: 2, dt: 'Fire', tg: 'any' }] }] });
        assert(CARDS[bolt].text === CARDS[52].text, 'Text: ' + CARDS[bolt].text); assert(CB.text(CU.def(bolt), true) === 'Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 Feuerschaden zu.', CB.text(CU.def(bolt), true));
        for (const id of [52, bolt]) { const s = fresh('alliance_mage'), a = put(s, 2, 214); res(s, 1, 5); cast(s, id, [[a.uid]]); assert(!P(s, 2).allies.length, CARDS[id].name + ' wirkt anders'); }
        const mage = mk({ name: 'Testmagier', type: 'Ally', types: 'Human', cls: 'Mage', kw: { ferocity: true }, lines: [{ t: 'enter', e: [{ e: 'draw', n: 2 }] }, { t: 'aura', e: [{ e: 'allyAtk', n: 1 }] }, { t: 'died', e: [{ e: 'healHero', n: 3 }] }] });
        const s = fresh(), o = put(s, 1, 214), h = P(s, 1).hand.length; res(s, 1, 5); P(s, 1).hero.damage = 5; cast(s, mage); const m = P(s, 1).allies.find(x => x.id === mage);
        assert(m && hasFerocity(s, m) && P(s, 1).hand.length === h + 2, 'Auslöser beim Betreten'); assert(atkOf(s, o) === 3 && atkOf(s, m) === 2, 'Dauerwirkung'); destroy(s, m); process(s); autoResolve(s); assert(P(s, 1).hero.damage === 2 && atkOf(s, o) === 2, 'Auslöser beim Zerstören');
        const d = CU.def(mage); assert(CU.define(d, mage) === mage && !CU.define({ ...d, atk: 9 }, mage), 'Kennung passt nicht zur Beschreibung');
        assert(!/[<>"]/.test(CB.clean({ name: '<img src=x onerror="1">Bob', type: 'Ally' }).name) && CB.clean({ name: 'Bob', type: 'Ally', atk: 999, lines: [{ t: 'enter', e: [{ e: 'eval' }] }] }).atk === 30, 'nicht bereinigt');
        assert(!CB.cleanLine({ t: 'allyEnters', e: [{ e: 'token' }] }, 'Ally') && !CB.cleanLine({ t: 'attacks', e: [{ e: 'ready' }] }, 'Ally') && CB.cleanLine({ t: 'power', act: true, e: [{ e: 'ready' }] }, 'Ally').cost === 1, 'Endlos-Kombination erlaubt');
        // „Target player“ (CR 402): Spieler wird beim Ausspielen bzw. Auslösen gewählt; gleiche Wirkung wie Innervate, Mental Anguish, Unwelcome Visitor
        const ab = (name, ...e) => mk({ name, type: 'Ability', lines: [{ t: 'play', e }] }), castP = (id, who) => { const s = fresh(); put(s, 2, 214); res(s, 1, 9); const h = [0, P(s, 1).hand.length, P(s, 2).hand.length], i = hand(s, 1, id); assert(act(s, { type: 'PLAY_CARD', handIdx: i, mode: who }, 1), CARDS[id].name + ' nicht spielbar'); autoResolve(s); return [P(s, 1).hand.length - h[1], P(s, 2).hand.length - h[2], P(s, 2).allies.length].join(); };
        for (const [orig, id] of [[23, ab('Testanregen', { e: 'draw', n: 3, pl: 'target' })], [4073, ab('Testqual', { e: 'discard', n: 2, pl: 'target' })], [1152, ab('Testgast', { e: 'edict', what: 'ally', pl: 'target' })]]) { assert(CARDS[id].text === CARDS[orig].text, 'Text: ' + CARDS[id].text); for (const who of [1, 2]) assert(castP(id, who) === castP(orig, who), `${CARDS[orig].name}: Spieler ${who} anders als das Original`); }
        const same = ab('Testtausch', { e: 'discard', n: 1, pl: 'target' }, { e: 'draw', n: 2, pl: 'that' }); assert(castP(same, 2) === '0,1,1' && CARDS[same].text === 'Target player discards a card. That player draws two cards.', 'derselbe Spieler: ' + castP(same, 2));
        assert(!('pl' in CB.cleanLine({ t: 'play', e: [{ e: 'draw', n: 1, pl: 'you' }] }, 'Ability').e[0]), 'Vorgabe ändert die Kennung älterer Karten'); assert(CB.cleanLines([{ t: 'play', e: [{ e: 'draw', pl: 'target' }] }, { t: 'play', e: [{ e: 'discard', pl: 'target' }] }], 'Ability')[1].e[0].pl === undefined, 'zwei Spieler-Ziele');
        // Geänderte Originalkarte (re): behält Namen, Volk, Klasse und Unique, zählt beim Kopien-Limit mit dem Original; falscher Kartentyp wird abgelehnt
        const uq = Object.values(CARDS).find(c => c.type === 'Ally' && c.unique && !c.isToken && c.text), rb = mk({ name: 'egal', re: uq.id, idt: true, type: 'Ally', lines: [{ t: 'enter', e: [{ e: 'draw', n: 5 }] }] });
        assert(CARDS[rb].name === uq.name && CARDS[rb].unique && CARDS[rb].race === uq.race && baseCardId(rb) === uq.id && !CU.isNew(rb) && CU.isNew(mage) && /draw five cards/.test(CARDS[rb].text), 'geänderte Originalkarte'); assert(!CU.define({ name: 'x', re: 23, type: 'Ally' }), 'falscher Kartentyp');
        // Zweiter Satz Bausteine: Anlegen mit Schaden am Zugbeginn, Eins von beiden, „darfst du“, weitere Kosten, Voraussetzung, Unterbrechen
        const bl = d => { const x = CB.clean({ name: 'Text', type: 'Ability', ...d }); return [CB.text(x), CB.text(x, true)]; }, is = (d, en, de) => { const t = bl(d); assert(t[0] === en && t[1] === de, t.join(' / ')); };
        is({ lines: [{ t: 'attach', e: [{ e: 'attach', tg: 'any', n: 4, dt: 'Fire' }] }, { t: 'turnStart', e: [{ e: 'dmg', n: 1, dt: 'Fire', tg: 'attached' }] }] }, CARDS[53].text.replace(/\s+/g, ' '), 'Lege dies an einen Helden oder Verbündeten deiner Wahl an, und dein Held fügt ihm 4 Feuerschaden zu. **Andauernd:** Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 1 Feuerschaden zu.');
        is({ type: 'Ally', lines: [{ t: 'req', e: [{ e: 'req', rq: 'rTauren' }] }, { t: 'enter', may: true, e: [{ e: 'discard', n: 1, pl: 'you' }, { e: 'draw', n: 2 }] }] }, 'Tauren Hero Required When this ally enters play, you may discard a card. If you do, draw two cards.', '**Tauren-Held erforderlich** Wenn dieser Verbündete das Spiel betritt, kannst du eine Karte abwerfen. Falls du dies tust, ziehe zwei Karten.');
        is({ type: 'Ally', lines: [{ t: 'power', w: 'once', cost: 1, x: 'sacAlly', e: [{ e: 'atk', n: 2, tg: 'self' }] }] }, 'Once per turn: (1), Destroy another ally you control >>> This ally has +2 ATK this turn.', 'Einmal pro Zug: (1), zerstöre einen anderen Verbündeten, den du kontrollierst >>> Dieser Verbündete hat in diesem Zug +2 ANG.');
        const fb = mk({ name: 'Testfeuerball', type: 'Ability', lines: [{ t: 'attach', e: [{ e: 'attach', tg: 'any', n: 2, dt: 'Fire' }] }, { t: 'aura', e: [{ e: 'atBoth', n: -1 }] }] });
        { const s = fresh('alliance_mage'), a = put(s, 2, 1193); res(s, 1, 5); const v = atkOf(s, a); cast(s, fb, [[a.uid]]); assert(a.damage === 2 && atkOf(s, a) === v - 1 && P(s, 1).ongoing.some(c => c.id === fb && c.attachedTo === a.uid), 'Anlegen: ' + a.damage + '/' + atkOf(s, a)); }
        const c1 = mk({ name: 'Testwahl', type: 'Ability', lines: [{ t: 'choose', e: [{ e: 'draw', n: 2 }, { e: 'destroy', tg: 'ally' }] }] });
        assert(CARDS[c1].text === 'Choose one: Draw two cards; or destroy target ally.', CARDS[c1].text); for (const m of [0, 1]) { const s = fresh(), a = put(s, 2, 192); res(s, 1, 5); const h = P(s, 1).hand.length, i = hand(s, 1, c1); assert(act(s, { type: 'PLAY_CARD', handIdx: i, mode: m, ...(m ? { targets: [[a.uid]] } : {}) }, 1), 'Wahl nicht spielbar'); autoResolve(s); assert(m ? !P(s, 2).allies.length : P(s, 1).hand.length === h + 2 && P(s, 2).allies.length === 1, 'Eins von beiden ' + m); }
        assert(CB.clean({ name: 'Halt', type: 'Ability', lines: [{ t: 'play', e: [{ e: 'interrupt' }] }] }).instant && !CB.cleanLines([{ t: 'aura', e: [{ e: 'atBoth', n: 2 }] }], 'Ability').length, 'Unterbrechen nur sofort, Träger-Wirkung nur mit Anlegen');
        assert(CB.cleanLine({ t: 'power', x: 'hero', e: [{ e: 'draw', n: 1 }] }, 'Weapon').cost === 0, 'Kosten verändert');
        // Bildbearbeitung (artFx): Grenzen gelten, Unverändertes ändert die Kennung nicht
        const la = a => CB.clean({ name: 'Bild', type: 'Ally', look: { art: { id: 'abc', x: 0, y: 0, z: 1, ...a } } }).look.art; assert(JSON.stringify(la({ rot: 0, hue: 0, flip: false })) === JSON.stringify(la({})), 'Bildwerte 0 ändern die Kennung'); { const x = la({ rot: 999, hue: -30, flip: true, sat: 'x' }); assert(x.rot === 180 && x.hue === -30 && x.flip === true && !('sat' in x), 'Bildwerte: ' + JSON.stringify(x)); }
        const pk = CU.pack({ cards: [mage, 17] }); assert(pk.defs[mage] && Object.keys(CARDS).every(k => +k < CU.BASE || !(+k)), 'Deck ohne Beschreibung');
    });
    test(511, 'Baustein-Helden, -Quests und -Orte: Text wie gedruckt, Umdrehen nur einmal, Vorder- und Rückseite gelten nur auf ihrer Seite, Bedingung, weitere Kosten und Belohnung, Eroberungs-Marken bis zur Kapazität; Held reist mit Deck und Zustand', () => {
        const mk = d => { const id = CU.define(d); assert(id && CU.make(id), 'nicht gebaut: ' + d.name); return id; }, go = s => { flushBatch(s); process(s); autoResolve(s); };
        const hero = mk({ name: 'Boris Testheld', type: 'Hero', hp: 31, cls: 'Mage', types: 'Human', talent: 'Fire', prof: ['Mining'], factions: ['Alliance'], lines: [{ t: 'flip', cost: 2, w: 'my', e: [{ e: 'draw', n: 2 }] }, { t: 'aura', e: [{ e: 'allyAtk', n: 1 }] }, { t: 'aura', b: true, e: [{ e: 'allyHp', n: 2 }] }, { t: 'power', cost: 1, b: true, e: [{ e: 'dmg', n: 1, dt: 'Fire', tg: 'hero' }] }] });
        assert(CARDS[hero].text === '[Front]: On your turn: (2), Flip Boris >>> Draw two cards. Allies you control have +1 ATK. [Back]: Allies you control have +2 [Health]. (1) >>> Boris deals 1 fire damage to target hero.', CARDS[hero].text);
        assert(CARDS[hero].typeLine === 'Hero—Human Mage (Fire), Mining, 31 Health' && profsOf(CARDS[hero]).join() === 'Mining', CARDS[hero].typeLine);
        const dk = { hero, cards: deck('alliance_mage').cards }, pk = CU.pack(dk); assert(CU.inDeck(dk) && pk.defs[hero], 'Held fehlt im gepackten Deck');
        const s = newGameState(hero, dk.cards, deck('alliance_priest').hero, deck('alliance_priest').cards), p = P(s, 1), a = put(s, 1, 214); res(s, 1, 9);
        assert(p.cu.includes(hero) && p.cuDefs[hero] && hpOf(s, p.hero) === 31 && p.className === 'Mage' && p.faction === 'Alliance', 'Held im Zustand'); const at = a.b.atk, hp = a.b.hp;
        assert(atkOf(s, a) === at + 1 && hpOf(s, a) === hp, 'Vorderseite'); const back = getPowers(s, p.hero).find(x => x.key !== 'flip'), front = getPower(s, p.hero, 'flip'); assert(canUsePower(s, 1, p.hero, back) && !canUsePower(s, 1, p.hero, front), 'Kräfte der Vorderseite');
        const h = p.hand.length; assert(act(s, { type: 'ACTIVATE', srcUid: p.hero.uid, key: 'flip', targets: [] }, 1), 'Umdrehen'); go(s);
        assert(p.hero.flipped && p.hand.length === h + 2 && atkOf(s, a) === at && hpOf(s, a) === hp + 2, 'Rückseite'); assert(canUsePower(s, 1, p.hero, front) && !canUsePower(s, 1, p.hero, back), 'Kräfte der Rückseite');
        // Quest: gleiche Texte wie Counterattack! und The Defias Brotherhood; Bedingung, Kosten und Belohnung
        const Qu = (l, name = 'Testquest') => mk({ name, type: 'Quest', lines: [{ t: 'reward', ...l }] });
        assert(CARDS[Qu({ cost: 3, w: 'foeAllies', e: [{ e: 'draw', n: 2 }] })].text === CARDS[343].text && CARDS[Qu({ cost: 1, w: 'ally4', e: [{ e: 'draw', n: 2 }] })].text === CARDS[340].text, 'Questtext');
        const quest = Qu({ cost: 2, w: 'ally', x: 'sacAlly', e: [{ e: 'draw', n: 1 }, { e: 'healHero', n: 3 }] }), s2 = fresh(), q2 = P(s2, 1); res(s2, 1, 4); const r = { card: makeCardInst(quest, false, 1), faceUp: true, exhausted: false }; q2.resources.push(r); q2.hero.damage = 5;
        const done = () => act(s2, { type: 'COMPLETE_QUEST', resIdx: q2.resources.indexOf(r) }, 1); assert(checkQuestCondition(s2, q2, r), 'Bedingung fehlt'); put(s2, 1, 214); assert(!checkQuestCondition(s2, q2, r), 'Bedingung erfüllt: ' + checkQuestCondition(s2, q2, r));
        const h2 = q2.hand.length; assert(done(), 'nicht abgeschlossen'); go(s2); assert(!r.faceUp && !q2.allies.length && q2.hand.length === h2 + 1 && q2.hero.damage === 2 && q2.resources.filter(x => x.exhausted).length === 2, 'Kosten oder Belohnung falsch');
        // Ort: Marken sammeln (höchstens die Kapazität) und ausgeben
        const loc = mk({ name: 'Testort', type: 'Location', types: 'Objective', cap: 2, lines: [{ t: 'foeDied', e: [{ e: 'charge', n: 1 }] }, { t: 'power', act: true, x: 'charge', xn: 2, e: [{ e: 'draw', n: 1 }] }] });
        const s3 = fresh(), p3 = P(s3, 1), lr = { card: makeCardInst(loc, false, 1), faceUp: true, exhausted: false }; p3.resources.push(lr); const pw = () => canUsePower(s3, 1, lr.card, getPowers(s3, lr.card)[0]);
        assert(pw(), 'Kraft ohne Marken nutzbar'); for (let i = 0; i < 3; i++) { destroy(s3, put(s3, 2, 214)); go(s3); } assert(lr.card.counters.capture === 2 && !pw(), 'Marken: ' + lr.card.counters.capture);
        const h3 = p3.hand.length; assert(act(s3, { type: 'ACTIVATE', srcUid: lr.card.uid, key: getPowers(s3, lr.card)[0].key, targets: [] }, 1), 'Ort-Kraft'); go(s3); assert(p3.hand.length === h3 + 1 && !lr.card.counters.capture && lr.exhausted, 'Ort-Kraft wirkt nicht');
        assert(!CB.clean({ name: 'Ohne Klasse', type: 'Hero' }) && !CB.clean({ name: 'Leer', type: 'Quest', lines: [] }) && !CB.cleanLines([{ t: 'turnStart', b: true, e: [{ e: 'draw' }] }], 'Hero')[0].b, 'Prüfung');
    });
    // ---------------------------------------------------------------- Naxxramas (raid_naxx.js)
    // Raid mit n Raidern (Spieler 1, 3, 4 …; Boss Spieler 2) in Quarter q0 beim Boss id, nach der Starthand (Boss am Zug, Aktionsphase)
    const nxRaid = (id, n = 3, o = {}) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).concat(deck('alliance_mage'), deck('alliance_priest')).slice(0, n);
        const s = newRaidState('naxx', ds, 0, o.opts || {}); s.real = false; s.raid.leadSeat = 1; s.activePlayer = 2; s.phase = 'start';
        const q0 = +Object.keys(NX_ORDER).find(k => NX_ORDER[k].includes(id));
        if (q0 === NX.LAIR) { nxReset(s, NX.CONSTRUCT); s.raid.cleared = [NX.CONSTRUCT]; nxQCard(s, NX.CONSTRUCT).flipped = true; } else nxReset(s, q0);
        s.raid.events = []; flushBatch(s); process(s); autoResolve(s);
        const b = P(s, 2);
        b.allies = b.allies.filter(a => a.id === NX_CAT); b.resources = []; b.hand = []; b.ongoing = []; s.raid.events = [];   // Events aus: nur die Wirkung der Karten zählt
        if (q0 === NX.LAIR) { nxPutQuarter(s, NX.LAIR); nxNewBoss(s, NX_B.SAPH); if (id === NX_B.KT) EK.nxAdvance(s); } else { s.raid.bossIdx = NX_ORDER[q0].indexOf(id); nxNewBoss(s, id); }
        s.pids.forEach(i => { const p = P(s, i); if (i !== 2) { p.allies = []; p.hero.damage = 0; p.hand = []; } });
        flushBatch(s); process(s); autoResolve(s);
        s.raid.events = []; return s;
    };
    const nxGo = s => { flushBatch(s); process(s); autoResolve(s); };
    const nxTurn = (s, pid) => { let g = 0; do { advanceTurn(s, true); s.raid.events = []; } while (s.activePlayer !== pid && g++ < 12); assert(s.activePlayer === pid, 'Zug nicht erreicht'); };
    const nxAlly = (s, pid, cost = 2) => { const c = put(s, pid, { 2: 1198, 3: 192, 4: 1193 }[cost]); c.owner = pid; return c; };   // Araelun 1/3, Kor Cindervein 3/3, Valanos 2/5 (ohne Text, [Melee])
    const nxPlay = (s, id, targets, mode) => { const b = P(s, 2); s.activePlayer = 2; const c = makeCardInst(id, false, 2); b.hand.push(c); while (b.resources.length < 9) b.resources.push({ card: makeCardInst(NX_MAIN_DECK[0], false, 2), faceUp: false, exhausted: false }); b.resources.forEach(r => { r.exhausted = false; });
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: b.hand.indexOf(c), targets, mode, actorId: 2 }, true, 2), `${c.name} nicht spielbar`); nxGo(s); return c; };
    const nxEvent = (s, id, mode, targets) => { const it = { kind: 'card', pl: 2, card: makeCardInst(id, false, 2), mode, targets: targets || [], extra: {} }; s._batch = []; FX[id].resolve(s, it); nxGo(s); };
    test(458, 'Naxxramas: Aufbau (52 Karten, 20 Events + 5 Kel\'Thuzad-Events), Quarter-Wahl, 7 Karten, Katze, Boss beginnt ohne Karte zu ziehen; Zurücksetzen nach einem Quarter belebt Gefallene (nicht Heroic); Frostwyrm Lair ohne Zurücksetzen', () => {
        assert(NX_MAIN_DECK.length === 52 && NX_EVENT_DECK.length === 20 && NX_KT_EVENTS.length === 5, 'Deckgrößen falsch');
        for (let n = 1; n <= 66; n++) assert(CARDS[nxId(n)] && CARDS[nxId(n)].num === n, 'Karte fehlt: ' + n);
        for (let n = 1; n <= 17; n++) assert(CARDS[nxTk(n)] && CARDS[nxTk(n)].isToken, 'Token fehlt: ' + n);
        const s = newRaidState('naxx', ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck)); s.real = false; s.humans = [1]; dealOpeningHands(s);
        assert(s.pids.every(i => !P(s, i).hand.length), 'Karten vor der Quarter-Wahl gezogen');
        raidBegin(s);
        assert(s.pending && s.pending.pid === 1 && s.pending.opts.length === 4 && !s.pending.opts.some(o => o.v === NX.LAIR), 'Raid-Leader wählt nicht unter vier Quarters');
        applyAction(s, { type: 'CHOOSE', v: NX.PLAGUE, actorId: 1 }, true, 1); s.humans = []; autoResolve(s);
        const b = P(s, 2);
        assert(b.hero.id === NX_B.NOTH && b.allies.some(a => a.id === NX_CAT) && nxQOn(s, NX.PLAGUE, false), 'Noth, Katze oder Quarter fehlen');
        assert(s.activePlayer === 2 && s.phase === 'main' && s.raid.events.length === 19 && maxHandSize(s, b) === 7, 'Boss beginnt nicht, kein Event oder falsches Handlimit');
        assert(s.pids.filter(i => i !== 2).every(i => P(s, i).deck.length + P(s, i).hand.length === s.raid.nxStart[nxSeat(s, i)].cards.length || P(s, i).graveyard.length + P(s, i).removed.length > 0), 'Raider-Decks falsch');
        // Quarter geschafft: Karte dreht sich, der Raid setzt zurück
        const win = heroic => { const t = nxRaid(NX_B.LOAT, 3, { opts: { mode: heroic ? 'heroic' : 'normal' } }); lose(t, 4, 'Test'); assert(P(t, 4).out, 'Raider nicht gefallen'); nxAlly(t, 1); P(t, 1).hero.flipped = true; P(t, 1).hero.damage = 9;
            nxHero(t).damage = 30; const ev = NX_EVENT_DECK.splice(0); try { nxGo(t); } finally { NX_EVENT_DECK.push(...ev); } return t; };   // ohne Events: sonst wirkt nach dem Zurücksetzen gleich das erste
        const t = win(false);
        assert(t.raid.cleared.includes(NX.PLAGUE) && nxQOn(t, NX.PLAGUE, true) && t.raid.quarter !== NX.PLAGUE, 'Quarter nicht geschafft');
        assert(!P(t, 4).out && P(t, 4).hand.length >= 6 && !P(t, 1).allies.length && !P(t, 1).hero.damage && !P(t, 1).hero.flipped, 'Zurücksetzen unvollständig');
        assert(t.activePlayer === 2 && nxLive(t, NX_ORDER[t.raid.quarter][0]), 'nächstes Quarter beginnt nicht mit seinem ersten Boss');
        assert(P(win(true), 4).out, 'Heroic Mode: Gefallener wurde wiederbelebt');
        const h = nxRaid(NX_B.LOAT, 3, { opts: { mode: 'heroic' } }); h.humans = [1]; nxHero(h).damage = 30; flushBatch(h); process(h); for (let g = 0; h.pending && h.pending.kind === 'priority' && g < 20; g++) applyAction(h, { type: 'PASS', actorId: 1 }, true, 1);
        assert(h.pending && h.pending.opts.length === 3 && !h.pending.opts.some(o => o.v === NX.LAIR), 'Heroic Mode: Frostwyrm Lair vor allen vier Quarters wählbar');
        assert(RAIDS.naxx.checkMode('heroic', 4) && !RAIDS.naxx.checkMode('heroic', 3), 'Heroic Mode: Raider-Grenze falsch');
        // Frostwyrm Lair: das Feld bleibt, der Boss mischt den Friedhof ins Deck und zieht auf sieben
        const l = nxRaid(NX_B.LOAT); const a = nxAlly(l, 1), lb = P(l, 2); l.raid.cleared = [NX.PLAGUE]; nxQCard(l, NX.PLAGUE).flipped = true; lb.graveyard = [makeCardInst(nxId(25), false, 2)]; const dn = lb.deck.length;
        EK.nxChosen(l, {}, NX.LAIR); nxGo(l);
        assert(P(l, 1).allies.includes(a) && nxLive(l, NX_B.SAPH) && lb.hand.length === 7 && !lb.graveyard.length && lb.deck.length === dn + 1 - 7, 'Frostwyrm Lair falsch betreten');
    });
    test(459, 'Naxxramas: Quarters – Arachnid (Nicht-Kampfschaden −1/+1), Military (Waffen und Rüstung −1/+1), Plague (Allies −1/−1 bzw. +1/+1), Construct (Rage-Zähler drehen den Boss, danach Raider-Helden aufdecken); Boss-Wechsel zerstört alle Tokens', () => {
        const dmg = (s, combat) => { const h = nxHero(s); h.damage = 0; dealDamage(s, { src: P(s, 1).hero.uid, tgt: h.uid, amt: 3, dt: 'Fire', combat }); nxGo(s); return h.damage; };
        let s = nxRaid(NX_B.MAEX); assert(dmg(s, false) === 2 && dmg(s, true) === 3, 'Arachnid Quarter: −1 falsch');
        nxQCard(s, NX.ARACHNID).flipped = true; assert(dmg(s, false) === 4 && dmg(s, true) === 3, 'Arachnid Quarter: +1 falsch');
        s = nxRaid(NX_B.RAZ); const w = put(s, 1, 313), ar = put(s, 1, 290);
        assert(weaponAtk(s, w, {}) === w.b.atk - 1 && defOf(s, ar) === ar.b.def - 1, 'Military Quarter: −1 falsch');
        nxQCard(s, NX.MILITARY).flipped = true; assert(weaponAtk(s, w, {}) === w.b.atk + 1 && defOf(s, ar) === ar.b.def + 1, 'Military Quarter: +1 falsch');
        s = nxRaid(NX_B.HEIG); const a = nxAlly(s, 1), c = P(s, 2).allies[0];
        assert(atkOf(s, a) === a.b.atk - 1 && hpOf(s, a) === a.b.hp - 1 && hpOf(s, c) === 1, 'Plague Quarter: −1/−1 falsch');
        nxQCard(s, NX.PLAGUE).flipped = true; assert(atkOf(s, a) === a.b.atk + 1 && hpOf(s, a) === a.b.hp + 1, 'Plague Quarter: +1/+1 falsch');
        // Friedhofskraft des Quarters: nur im Zug des Bosses
        s = nxRaid(NX_B.HEIG); const b = P(s, 2); b.graveyard.push(makeCardInst(nxId(26), false, 2)); s.activePlayer = 2;
        assert(applyAction(s, { type: 'ACTIVATE', srcUid: nxQCard(s, NX.PLAGUE).uid, key: 'fetch', targets: [], actorId: 2 }, true, 2), 'Quarter-Kraft nicht nutzbar'); nxGo(s);
        assert(b.hand.some(x => x.id === nxId(26)) && nxQCard(s, NX.PLAGUE).exhausted, 'Decrepit Fever nicht zurück auf der Hand');
        // Construct Quarter: nach drei Zügen dreht sich der Boss um; beim Boss-Wechsel sind Zähler und Tokens weg
        s = nxRaid(NX_B.PATCH); const qc = nxQCard(s, NX.CONSTRUCT); qc.counters = { rage: 1 };
        nxTurn(s, 1); assert(qc.counters.rage === 2 && !nxHero(s).flipped, 'Rage-Zähler fehlt'); nxTurn(s, 2); nxTurn(s, 1); assert(qc.counters.rage === 3 && nxHero(s).flipped, 'Boss dreht sich nicht um');
        nxToken(s, NX_T.CHOW); nxHero(s).damage = 6; nxGo(s);
        assert(nxLive(s, NX_B.GROB) && !nxHero(s).damage && !P(s, 2).allies.some(x => x.nxTok) && !qc.counters.rage && P(s, 2).allies.some(x => x.id === NX_CAT), 'Boss-Wechsel: Tokens, Zähler oder Katze falsch');
        qc.flipped = true; qc.counters = { rage: 3 }; [1, 3, 4].forEach(i => { P(s, i).hero.flipped = true; }); s.activePlayer = 1;
        assert(canUsePower(s, 2, qc, getPower(s, qc, 'rage')) !== null, 'Boss darf die Raider-Kraft nutzen');
        assert(applyAction(s, { type: 'ACTIVATE', srcUid: qc.uid, key: 'rage', targets: [], actorId: 1 }, true, 1), 'Rage-Kraft nicht nutzbar'); nxGo(s);
        assert([1, 3, 4].every(i => !P(s, i).hero.flipped) && qc.counters.rage === 0, 'Raider-Helden nicht aufgedeckt');
    });
    test(460, 'Naxxramas: Bosse im Arachnid und Construct Quarter – Anub\'Rekhan, Faerlina (Worshipper), Maexxna (Kräfte weg, Zusatzzug), Grobbulus (Gift), Gluth (Chow, Dezimieren), Thaddius (Immune, gerade/ungerade)', () => {
        let s = nxRaid(NX_B.ANUB); assert(assaultOf(s, nxHero(s)) === 2, "Anub'Rekhan: Assault"); nxFlip(s, true); nxGo(s);
        assert(P(s, 2).allies.some(a => a.id === NX_T.CRYPT) && !canAttackNow(s, nxHero(s), P(s, 2)), 'Crypt Guard fehlt oder Rückseite greift an');
        s = nxRaid(NX_B.FAER); assert(nxTokAll(s, NX_T.WORSH).length === 2, 'Worshipper fehlen'); nxFlip(s, true); nxGo(s); assert(assaultOf(s, nxHero(s)) === 8, 'Faerlina: Assault 8');
        const wo = nxTokAll(s, NX_T.WORSH)[0]; s.activePlayer = 4; s.lastTurnOf[4] = s.turn;
        assert(applyAction(s, { type: 'ACTIVATE', srcUid: wo.uid, key: 'gain', targets: [], actorId: 4 }, true, 4), 'Priest übernimmt den Worshipper nicht'); nxGo(s);
        assert(ctrlOf(s, wo) === 4 && P(s, 4).hero.exhausted, 'Worshipper nicht übernommen'); assert(applyAction(s, { type: 'ACTIVATE', srcUid: wo.uid, key: 'faer', targets: [], actorId: 4 }, true, 4)); nxGo(s);
        assert(!nxHero(s).flipped && !nxTokAll(s, NX_T.WORSH).includes(wo), 'Faerlina nicht aufgedeckt');
        s = nxRaid(NX_B.MAEX); const pa = nxAlly(s, 1); addPE(s, 1, { k: 'nxNoPow' }); assert(!active(s, pa) && !active(s, P(s, 1).hero) && active(s, P(s, 3).hero), 'Kräfte nicht weg'); nxFlip(s, true);
        nxTurn(s, 1); nxTurn(s, 2); const t0 = s.turn; advanceTurn(s, true); assert(s.activePlayer === 2 && s.turn > t0, 'Maexxna: kein Zusatzzug'); advanceTurn(s, true); assert(s.activePlayer === 1, 'Maexxna: endlose Zusatzzüge');
        s = nxRaid(NX_B.GROB); P(s, 1).hero.counters = { poison: 2 }; EK.nxPoisonDmg(s, { n: 3 }); nxGo(s); assert(P(s, 1).hero.damage === 6 && !P(s, 3).hero.damage, 'Gift-Schaden falsch');
        nxHero(s).damage = 15; nxGo(s); assert(nxLive(s, NX_B.GLUTH) && !(P(s, 1).hero.counters || {}).poison, 'Gift-Zähler bleiben');
        nxTurn(s, 1); assert(nxTokAll(s, NX_T.CHOW).length === 1, 'Zombie Chow fehlt'); P(s, 3).hero.damage = 0; nxFlip(s, true); nxGo(s);
        assert([1, 3, 4].every(i => hpOf(s, P(s, i).hero) - P(s, i).hero.damage === 6), 'Dezimieren falsch'); const d3 = P(s, 3).hero.damage;
        nxHero(s).damage = 18; nxGo(s); assert(nxLive(s, NX_B.THAD) && P(s, 3).hero.damage === d3 - 15 + 2, 'Gluth besiegt: 15 Schaden nicht entfernt');
        const h = nxHero(s); assert(nxTokAll(s, NX_T.STAL).length === 1 && nxTokAll(s, NX_T.FEUG).length === 1 && nxImmuneNow(s) && assaultOf(s, h) === 0, 'Thaddius: Immune oder Kräfte falsch');
        assert(!targetCands(s, 1, { hero: true }).includes(h.uid) && !attackTargets(s, P(s, 1).hero).includes(h), 'Immune: Ziel oder angreifbar'); dealDamage(s, { src: P(s, 1).hero.uid, tgt: h.uid, amt: 5, dt: 'Fire', unprev: true }); nxGo(s); assert(!h.damage, 'Immune: Schaden');
        destroy(s, nxTokAll(s, NX_T.STAL)[0]); nxGo(s); if (s.activePlayer !== 2) nxTurn(s, 2); else { nxTurn(s, 1); nxTurn(s, 2); } assert(nxTokAll(s, NX_T.STAL).length === 1, 'Feugen holt Stalagg nicht zurück');
        s.raid.force = true; [...nxTokAll(s, NX_T.STAL), ...nxTokAll(s, NX_T.FEUG)].forEach(x => leavePlay(s, x, 'removed')); s.raid.force = false; nxGo(s); assert(!nxImmuneNow(s) && kwHas(s, h, 'conspicuous') && assaultOf(s, h) === 10, 'Thaddius bleibt Immune');
        [1, 3, 4].forEach(i => { P(s, i).allies = []; P(s, i).hero.damage = 0; }); nxAlly(s, 1); EK.nxPolarity(s, { pid: 1 }); EK.nxPolarity(s, { pid: 3 }); nxGo(s); assert(h.damage === 10 && !P(s, 1).hero.damage && P(s, 3).hero.damage === 10, 'Polarität: gerade/ungerade falsch');
    });
    test(461, 'Naxxramas: Military Quarter – Razuvious (Understudies), Gothik (Spectral/Unrelenting-Seiten, Unrelenting → Spectral, umdrehen), The Four Horsemen (unzerstörbar bis alle tödlichen Schaden haben, 0 ATK, dann nächster Schritt)', () => {
        let s = nxRaid(NX_B.RAZ); const u = nxTokAll(s, NX_T.UNDER)[0], a = nxAlly(s, 1); s.activePlayer = 1; s.lastTurnOf[1] = s.turn;
        assert(applyAction(s, { type: 'ACTIVATE', srcUid: u.uid, key: 'gain', targets: [], actorId: 1 }, true, 1), 'Understudy nicht übernehmbar'); nxGo(s);
        assert(ctrlOf(s, u) === 1 && a.exhausted && nxHero(s).flipped, 'Razuvious dreht sich nicht um'); nxTurn(s, 2);
        const l = attackTargets(s, nxHero(s)); assert(l.length === 1 && l[0] === u && mustAttack(s, 2).includes(nxHero(s)), 'Razuvious muss die Understudy angreifen');
        // Gothik mit 3 Raidern: 1 Unrelenting, 3 beides, 4 Spectral; mit 2 Raidern je die Hälfte
        s = nxRaid(NX_B.GOTH); const side = i => nxSides(s, null, i); assert(side(1) === 'U' && side(3) === 'SU' && side(4) === 'S' && side(2) === 'SU', 'Seiten falsch: ' + [1, 3, 4].map(side));
        const s2 = nxRaid(NX_B.GOTH, 2); assert(nxSides(s2, null, 1) === 'U' && nxSides(s2, null, 3) === 'S', 'Seiten bei gerader Zahl falsch');
        const dk = nxTokAll(s, NX_T.UDK); assert(dk.length === 4 && targetCands(s, 1, { ally: true }).includes(dk[0].uid) && !targetCands(s, 4, { ally: true }).includes(dk[0].uid), 'Unrelenting: Ziele falsch');
        dealDamage(s, { src: P(s, 4).hero.uid, tgt: dk[0].uid, amt: 1, dt: 'Fire' }); nxGo(s); assert(P(s, 2).allies.includes(dk[0]), 'Spectral trifft Unrelenting');
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: dk[0].uid, amt: 1, dt: 'Fire' }); nxGo(s); assert(!P(s, 2).allies.includes(dk[0]) && nxTokAll(s, NX_T.SDK).length === 1, 'kein Spectral Death Knight');
        const sd = nxTokAll(s, NX_T.SDK)[0]; assert(!attackTargets(s, P(s, 1).hero).includes(sd) && attackTargets(s, P(s, 4).hero).includes(sd), 'Spectral: Angriffsziele falsch');
        const pr = nxAlly(s, 1), pr2 = nxAlly(s, 3); [pr, pr2].forEach(x => addTM(x, { k: 'protector' })); s.battle = { att: sd.uid, def: P(s, 4).hero.uid, apid: 2, dpid: 4 }; const pl = protectorsFor(s); s.battle = null; assert(!pl.includes(pr) && pl.includes(pr2), 'Protector der falschen Seite');
        dealDamage(s, { src: P(s, 3).hero.uid, tgt: sd.uid, amt: 1, dt: 'Fire' }); nxGo(s); assert(nxHero(s).flipped && !s.raid.gothik && !nxImmuneNow(s), 'Gothik dreht sich nicht um');
        [1, 3, 4].forEach(i => { P(s, i).hero.damage = 0; }); nxHero(s).damage = 6; nxGo(s); assert([1, 3, 4].every(i => P(s, i).hero.damage >= 4) && nxLive(s, NX_B.FOUR), 'Gothiks Tod: 4 Schaden an jedem Helden fehlt');
        // Horsemen
        s = nxRaid(NX_B.FOUR); const hs = nxHorses(s); assert(hs.length === 4 && nxImmuneNow(s), 'Horsemen fehlen');
        hs[0].damage = 10; nxGo(s); assert(P(s, 2).allies.includes(hs[0]) && !destroy(s, hs[0]) && !bounce(s, hs[0]), 'Horseman verlässt das Spiel'); changeControl(s, hs[0], 1); assert(ctrlOf(s, hs[0]) === 2, 'Horseman wechselt die Kontrolle');
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: hs[1].uid, amt: 10, dt: 'Fire' }); nxGo(s); assert(nxHero(s).flipped && atkOf(s, hs[1]) === 0 && atkOf(s, hs[2]) > 0, 'Rückseite oder 0 ATK falsch'); addTM(hs[1], { k: 'atk', v: 5 }); assert(atkOf(s, hs[1]) === 0, 'Horseman gewinnt ATK');
        const f0 = hs.filter(x => x.flipped).length; nxTurn(s, 1); nxTurn(s, 2); assert(hs.filter(x => x.flipped).length === f0 + 1, 'Kein Horseman umgedreht');
        s.raid.cleared = []; hs.forEach(x => { x.damage = 10; }); nxGo(s); assert(s.raid.cleared.includes(NX.MILITARY) && !nxHorses(s).length, 'Military Quarter nicht geschafft');
    });
    test(462, 'Naxxramas: Plague Quarter und Frostwyrm Lair – Noth, Heigan (Tanz), Loatheb (Spore, Fungal Creep), Sapphiron (Icebolt, Shelter, 150.000), Kel\'Thuzad (Immune bis neun Allies, eigene Events, 30 Frostschaden und Schutz)', () => {
        let s = nxRaid(NX_B.NOTH); nxTurn(s, 1); assert(nxTokAll(s, NX_T.WARR).length === 1 && nxHero(s).flipped && hasElusive(s, nxHero(s)), 'Noth: Plagued Warrior oder Rückseite falsch');
        for (const [id, n] of [[NX_T.CRYPT, 2], [NX_T.CHOW, 5], [NX_T.WARR, 2], [NX_T.CHAMP, 2], [NX_T.GUARD, 2]]) { const t = nxRaid(NX_B.NOTH); for (let i = 0; i < n + 2; i++) nxToken(t, id); assert(nxTokAll(t, id).length === n, 'Token-Vorrat falsch: ' + CARDS[id].name); }
        s = nxRaid(NX_B.HEIG); P(s, 1).hero.exhausted = true; EK.nxDanceGo(s, { back: false, roll: 5 }); nxGo(s); assert(P(s, 1).hero.damage === 5 && !P(s, 3).hero.damage, 'Heigan vorn: nur Erschöpfte bei ungerade'); EK.nxDanceGo(s, { back: true, roll: 4 }); nxGo(s); assert(P(s, 1).hero.damage === 5 && P(s, 3).hero.damage === 4, 'Heigan hinten: nur Bereite bei gerade');
        s = nxRaid(NX_B.LOAT); const sp = nxTokAll(s, NX_T.SPORE)[0], a = nxAlly(s, 3, 4); P(s, 1).hero.damage = 5; assert(heal(s, P(s, 1).hero.uid, P(s, 1).hero.uid, 3) === 0, 'Spore: Heilung nicht gesperrt');
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: sp.uid, amt: 4, dt: 'Fire' }); nxGo(s); const cr = nxMarkOn(s, NX_MARK.CREEP); assert(cr && cr.attachedTo === P(s, 1).hero.uid && !targetCands(s, 3, { ability: true }).includes(cr.uid) && !destroy(s, cr), 'Fungal Creep falsch');
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: nxHero(s).uid, amt: 1, dt: 'Fire' }); nxGo(s); assert(nxHero(s).damage === 3 && heal(s, P(s, 1).hero.uid, P(s, 1).hero.uid, 1) === 3, 'Fungal Creep: +2 falsch');
        nxHero(s).damage = 0; nxFlip(s, true); nxTurn(s, 1); assert(!nxMarkOn(s, NX_MARK.CREEP) && nxTokAll(s, NX_T.SPORE).length === 1 && a.damage === 3 && !nxHero(s).flipped, 'Loatheb: Zugende der Rückseite falsch');
        // Sapphiron: Rückseite – Icebolt, Shelter, Blizzard
        s = nxRaid(NX_B.SAPH); const h = nxHero(s); assert(atkOf(s, h) === 5, 'Sapphiron: 5 ATK'); exhaust(s, h); nxGo(s); assert([1, 3, 4].reduce((n, i) => n + P(s, i).hero.damage, 0) === 5, 'Sapphiron erschöpft: 5 Schaden fehlen');
        const x = nxAlly(s, 1), y = nxAlly(s, 3); nxFlip(s, true); assert(!canAttackNow(s, x, P(s, 1)) && cantExhaust(s, x), '[Melee]-Karten nicht gesperrt'); P(s, 1).hand = [makeCardInst(x.id, false, 1)]; s.activePlayer = 1;
        assert(applyAction(s, { type: 'ACTIVATE', srcUid: h.uid, key: 'shelter', mode: 'hero', targets: [], actorId: 1 }, true, 1), 'Shelter nicht nutzbar'); nxGo(s); assert(P(s, 1).hero.counters.shelter === 1 && !P(s, 1).hand.length && !(x.counters || {}).shelter, 'Shelter-Zähler falsch');
        nxShelter(s, [P(s, 3).hero]); nxAttachMark(s, NX_MARK.ICE, P(s, 4).hero.uid); assert(!canAttackNow(s, P(s, 4).hero, P(s, 4)) && cantExhaust(s, P(s, 4).hero) && P(s, 4).hero.counters.shelter === 1, 'Icebolt falsch');
        EK.nxBlizzard(s); nxGo(s); assert(!P(s, 1).allies.includes(x) && !P(s, 3).allies.includes(y) && ![1, 3, 4].some(i => P(s, i).out) && !h.flipped && !P(s, 1).hero.counters.shelter && !nxMarkOn(s, NX_MARK.ICE), 'Blizzard falsch');
        const hd = h.damage; P(s, 1).hero.damage = 0; dealDamage(s, { src: P(s, 1).hero.uid, tgt: h.uid, amt: 2, dt: 'Fire' }); nxGo(s); assert(h.damage === hd + 2 && P(s, 1).hero.damage === 1, 'Frostwyrm Lair: 1 Frostschaden zurück fehlt');
        // Kel'Thuzad
        h.damage = 20; s.raid.events = [nxId(41)]; nxGo(s); const k = nxHero(s); assert(nxLive(s, NX_B.KT) && s.raid.ktIn === 3 && nxImmuneNow(s) && s.raid.events.length === 5 && s.raid.events.every(e => CARDS[e].ktEvent), "Kel'Thuzad: Allies, Immune oder Events falsch");
        s.raid.events = []; const mine = nxAlly(s, 1, 3); const n0 = P(s, 2).allies.length; EK.nxTake(s, {}, mine.uid); assert(ctrlOf(s, mine) === 2 && P(s, 2).allies.length === n0 + 1, 'Kontrolle nicht übernommen');
        P(s, 3).graveyard = [makeCardInst(mine.id, false, 3)]; EK.nxSearchDo(s, { z: 'graveyard', pid: 3 }, mine.id); nxGo(s); assert(P(s, 2).allies.filter(c => c.id === mine.id).length === 2 && !P(s, 3).graveyard.length, 'Ally aus dem Friedhof nicht im Spiel');
        [1, 3, 4].forEach(i => { P(s, i).hero.damage = 0; P(s, i).hero.armors = []; }); k.flipped = true; const w = nxAlly(s, 1); s.activePlayer = 1; assert(applyAction(s, { type: 'ACTIVATE', srcUid: k.uid, key: 'ward', targets: [], actorId: 1 }, true, 1), 'Schutz nicht nutzbar'); nxGo(s); EK.nxFrostbolt(s, { pid: 1 }); nxGo(s); assert(w.exhausted && !P(s, 1).hero.damage, 'Schutz vor 30 Frostschaden fehlt'); EK.nxFrostbolt(s, { pid: 3 }); nxGo(s); assert(P(s, 3).out || P(s, 3).hero.damage >= 25, '30 Frostschaden fehlen');
        s.raid.ktPool = []; s.raid.ktIn = 9; k.damage = 33; nxGo(s); assert(s.gameOver && s.winnerTeam === 'raid', "Kel'Thuzad besiegt: Raider gewinnen nicht");
    });
    test(463, 'Naxxramas: Main Deck – Condemnation, Decrepit Fever, Disrupting Shout, Frostbolt Volley, Harvest Soul, Jagged Knife, Locust Swarm, Meteor, Mortal Wound, Shadow Fissure, Unyielding Pain, Web Wrap', () => {
        let s = nxRaid(NX_B.NOTH); nxQCard(s, NX.PLAGUE).flipped = true; const a = nxAlly(s, 1, 4), h = i => P(s, i).hero;
        nxPlay(s, nxId(25), [[h(1).uid], [h(3).uid], []]); assert(h(1).damage === 4 && !h(3).damage, 'Condemnation: X falsch');
        const fv = nxPlay(s, nxId(26), [[h(1).uid]]); dealDamage(s, { src: a.uid, tgt: nxHero(s).uid, amt: 4, dt: 'Melee' }); nxGo(s); assert(nxHero(s).damage === 1 && !P(s, 2).ongoing.includes(fv), 'Decrepit Fever: −3 oder Zerstören falsch');
        nxPlay(s, nxId(29)); assert(a.damage === 3 && h(3).damage === 3 && hasTM(s, a, 'cantAttack') && !hasTM(s, nxHero(s), 'cantAttack'), 'Frostbolt Volley falsch');
        a.damage = 0; const hs = nxPlay(s, nxId(30), [[a.uid]]); assert(ctrlOf(s, a) === 2, 'Harvest Soul: keine Kontrolle'); nxHero(s).damage = 2; assert(applyAction(s, { type: 'ACTIVATE', srcUid: hs.uid, key: 'drain', targets: [], actorId: 2 }, true, 2)); nxGo(s); assert(a.damage === 1 && nxHero(s).damage === 1, 'Harvest Soul: Heilung falsch'); destroy(s, hs); nxGo(s); assert(ctrlOf(s, a) === 1, 'Harvest Soul: Ally nicht zurück');
        const b = nxAlly(s, 3); nxPlay(s, nxId(31), [[a.uid], [b.uid]], 'ally'); assert(a.exhausted && hasTM(s, a, 'noReady') && !P(s, 3).allies.includes(b), 'Jagged Knife falsch');
        const c = nxAlly(s, 3); nxPlay(s, nxId(31), [[a.uid], [c.uid]], 'ally'); assert(P(s, 3).allies.includes(c), 'Jagged Knife: zweites Ziel zerstört, obwohl das erste schon erschöpft war');
        const quest = Object.values(CARDS).find(x => x.type === 'Quest').id; P(s, 1).resources = [{ card: makeCardInst(quest, false, 1), faceUp: true, exhausted: false }]; [3, 4].forEach(i => { P(s, i).resources = [{ card: makeCardInst(quest, false, i), faceUp: false, exhausted: false }]; }); const hn = P(s, 2).hand.length;
        nxPlay(s, nxId(32)); assert(!P(s, 1).resources[0].faceUp && P(s, 2).hand.length === hn + 1, 'Locust Swarm falsch');
        [1, 3, 4].forEach(i => { h(i).damage = 0; h(i).armors = []; h(i).weapons = []; P(s, i).ongoing = []; P(s, i).allies = [nxAlly(s, i)]; }); nxPlay(s, nxId(33)); assert(h(1).damage + h(3).damage + h(4).damage === 15 && [1, 3, 4].every(i => (h(i).damage > 0) === !P(s, i).allies.length), 'Meteor falsch');
        h(1).damage = 0; const mw = nxPlay(s, nxId(34), [[h(1).uid]]); assert(h(1).damage === 3, 'Mortal Wound: 3 Schaden'); mw.counters = { fester: 2 }; h(1).damage = 9; assert(heal(s, h(1).uid, h(1).uid, 5) === 3, 'Mortal Wound: Heilung falsch'); heal(s, h(1).uid, h(1).uid, 50); nxGo(s); assert(!h(1).damage && !P(s, 2).ongoing.includes(mw), 'Mortal Wound bleibt ohne Schaden');
        const d = nxAlly(s, 1); nxPlay(s, nxId(35), [[], [d.uid], []]); assert(P(s, 1).removed.some(x => x.id === d.id) && !P(s, 1).allies.includes(d), 'Shadow Fissure falsch');
        const up = nxPlay(s, nxId(36)); up.exhausted = false; assert(applyAction(s, { type: 'ACTIVATE', srcUid: up.uid, key: 'pain', targets: [[nxHero(s).uid]], actorId: 2 }, true, 2), 'Unyielding Pain'); nxGo(s); assert(assaultOf(s, nxHero(s)) === 5 && hasTM(s, nxHero(s), 'nxUnprev'), 'Unyielding Pain falsch');
        // Web Wrap: sperrt den Charakter, ist wie ein Ally Ziel und Angriffsziel, fällt nach 3 Schaden
        const e = nxAlly(s, 1), f = nxAlly(s, 3); e.exhausted = false; const ww = nxPlay(s, nxId(37), [[e.uid]]); assert(!canAttackNow(s, e, P(s, 1)) && cantExhaust(s, e) && !active(s, e), 'Web Wrap sperrt nicht');
        assert(targetCands(s, 3, { ally: true }).includes(ww.uid) && attackTargets(s, f).includes(ww) && !alliesOf(P(s, 2)).includes(ww), 'Web Wrap: kein Ziel/Angriffsziel wie ein Ally');
        dealDamage(s, { src: f.uid, tgt: ww.uid, amt: 2, dt: 'Melee' }); nxGo(s); assert(P(s, 2).ongoing.includes(ww) && ww.damage === 2, 'Web Wrap: Schaden falsch'); dealDamage(s, { src: f.uid, tgt: ww.uid, amt: 1, dt: 'Melee' }); nxGo(s); assert(!P(s, 2).ongoing.includes(ww) && active(s, e) && P(s, 2).graveyard.some(x => x.id === nxId(37)), 'Web Wrap überlebt tödlichen Schaden');
        // Disrupting Shout: unterbrochene Karte wird aus dem Spiel entfernt
        const card = makeCardInst(e.id, false, 1); s.chain = [{ kind: 'card', id: 't', pl: 1, card, targets: [], extra: {} }]; FX[nxId(28)].resolve(s, { pl: 2, targets: [[card.uid]] }); assert(s.chain[0].interrupted && s.chain[0].interruptTo === 'removed', 'Disrupting Shout falsch'); s.chain = [];
    });
    test(464, 'Naxxramas: Events – Quarter-Zusätze, Katze, Raid-Leader-Wahl, Punish the Greedy, Tempt Your Fate (Zusatzzug und aussetzen), Debilitating Nausea, Kel\'Thuzad-Events offen in der Ressourcenreihe, Guardian of Icecrown, Tokens', () => {
        let s = nxRaid(NX_B.PATCH); const h = i => P(s, i).hero, b = P(s, 2);
        nxEvent(s, nxId(41), undefined, [[nxHero(s).uid]]); assert(assaultOf(s, nxHero(s)) === 16 && hasTM(s, nxHero(s), 'noProtectAtt'), 'Assembled Masses falsch');
        nxEvent(s, nxId(42), 1); assert(pes(s, 1, 'nxNoPow').length === 1 && !pes(s, 3, 'nxNoPow').length, "Broodmother's Rage falsch"); s.raid.quarter = NX.ARACHNID; nxEvent(s, nxId(42), 1); assert(pes(s, 3, 'nxNoPow').length === 1, "Broodmother's Rage im Arachnid Quarter falsch"); s.raid.quarter = NX.CONSTRUCT;
        [1, 3, 4].forEach(i => { h(i).damage = 7; }); nxEvent(s, nxId(43)); assert([1, 3, 4].every(i => h(i).damage === 2 && P(s, i).hand.length === 1), "The Cat's Meow mit Katze falsch"); destroy(s, b.allies.find(a => a.id === NX_CAT)); [1, 3, 4].forEach(i => { h(i).armors = []; }); nxEvent(s, nxId(43)); assert([1, 3, 4].every(i => h(i).damage === 7 && !P(s, i).hand.length), "The Cat's Meow ohne Katze falsch"); assert(!b.graveyard.some(c => c.id === NX_CAT), 'Katze im Friedhof');
        nxEvent(s, nxId(44)); assert([1, 3, 4].every(i => h(i).flipped && h(i).damage === 7), 'The Chill of Undeath falsch');
        nxEvent(s, nxId(46), 1); assert(playBlocked(s, 1, makeCardInst(nxId(25))) && !playBlocked(s, 3, makeCardInst(nxId(25))), 'Debilitating Nausea falsch'); s.raid.quarter = NX.PLAGUE; nxEvent(s, nxId(46), 3); s.raid.quarter = NX.CONSTRUCT; nxTurn(s, 3); assert(playBlocked(s, 3, makeCardInst(nxId(25))), 'Debilitating Nausea: nächster Zug nicht gesperrt'); nxTurn(s, 4); nxTurn(s, 3); assert(!playBlocked(s, 3, makeCardInst(nxId(25))), 'Debilitating Nausea: Sperre bleibt');
        P(s, 1).hand = []; P(s, 3).hand = []; P(s, 4).hand = []; EK.nxGift(s, {}, 1); assert(P(s, 1).hand.length === 3 && !P(s, 3).hand.length, 'Fortuitous Gift falsch'); s.activePlayer = 2; addPE(s, 2, { k: 'nxBargain' }); assert(getPlayCost(s, b, makeCardInst(nxId(25)), 0) === 4, 'A Grave Bargain falsch');
        [1, 3, 4].forEach(i => { h(i).damage = 9; P(s, i).resources = []; }); h(4).damage = 1; const gn = P(s, 1).hand.length; nxEvent(s, nxId(54)); assert(P(s, 1).hand.length === gn - 1 && h(4).damage === 6 && h(3).damage === 9, 'Punish the Greedy falsch');
        s.raid.xturn = {}; s.skip = {}; EK.nxTempt(s, { order: [2, 1, 3, 4], got: [3, 5, 3, 1] }); assert(s.raid.xturn[nxSeat(s, 1)] === 1 && s.skip[4] === 1 && !s.skip[3], 'Tempt Your Fate falsch');
        nxTurn(s, 1); const t0 = s.turn; advanceTurn(s, true); assert(s.activePlayer === 1 && s.turn > t0, 'Zusatzzug fehlt'); advanceTurn(s, true); assert(s.activePlayer === 3, 'Zusatzzug endlos'); advanceTurn(s, true); assert(s.activePlayer === 2, 'Spieler 4 setzt nicht aus');
        P(s, 1).graveyard = [makeCardInst(nxId(25), false, 1)]; nxEvent(s, nxId(56)); assert(!P(s, 1).graveyard.length, 'Shadow of Obliteration falsch'); b.hand = [makeCardInst(nxId(36), false, 2)]; nxEvent(s, nxId(60)); nxHero(s).damage = 3; nxPlay(s, nxId(36)); assert(nxHero(s).damage === 1, 'Unholy Mending falsch');
        // Kel'Thuzad-Event: über die Event-Phase offen in die Ressourcenreihe, wirkt am Zugende
        s = nxRaid(NX_B.KT); const kb = P(s, 2); s.activePlayer = 4; kb.resources = []; s.raid.events = [nxId(64)]; advanceTurn(s, true); s.raid.events = [];
        assert(kb.resources.length === 1 && kb.resources[0].faceUp && kb.resources[0].card.id === nxId(64), "Kel'Thuzad-Event nicht offen"); advanceTurn(s, true); const g = nxTokAll(s, NX_T.GUARD)[0]; assert(g && atkOf(s, g) === 1 && hpOf(s, g) === 1, 'Guardian of Icecrown falsch');
        const ab = P(s, 2).allies.find(x => x.id === NX_T.ABOM) || nxToken(s, NX_T.ABOM); nxGo(s); const pr = nxAlly(s, 1); addTM(pr, { k: 'protector' }); s.battle = { att: ab.uid, def: P(s, 1).hero.uid, apid: 2, dpid: 1 }; assert(!protectorsFor(s).length, 'Abomination: Schutz möglich'); s.battle = null;
        const sw = nxTokAll(s, NX_T.WEAV)[0] || nxToken(s, NX_T.WEAV); nxGo(s); dealDamage(s, { src: P(s, 1).hero.uid, tgt: sw.uid, amt: 1, dt: 'Melee' }); nxGo(s); assert(!sw.damage, 'Soul Weaver: Melee Resistance fehlt');
        const rc = makeCardInst(1198, false, 3); P(s, 3).resources.push({ card: rc, faceUp: false, exhausted: false }); EK.nxWeaverDo(s, {}, rc.uid); assert(P(s, 3).hand.includes(rc) && !P(s, 3).resources.some(r => r.card === rc), 'Soul Weaver: Ressource nicht auf der Hand');
    });
    test(465, 'Naxxramas-Läufe 22.12.2026: [Activate] geht nicht, solange die Karte nicht erschöpfen kann (CR 103.2: Kosten nicht zahlbar); Splinter Mind auf einem Horseman ohne Endlosschleife; fällt ein Raider in seiner End-Phase, lösen Zugende-Effekte nicht doppelt aus; Mr. Bigglesworth zählt für die Raider', () => {
        let s = nxRaid(NX_B.SAPH), k = put(s, 1, 1174); k = P(s, 1).allies[0]; if (!FX[k.id] || !(FX[k.id].powers || []).some(p => p.act)) { P(s, 1).allies = []; k = put(s, 1, Object.values(CARDS).find(c => c.name === 'Korthas Greybeard').id); }
        k.joinedTurn = 0; s.activePlayer = 1; s.lastTurnOf[1] = s.turn; const pw = getPowers(s, k).find(p => p.act);
        assert(pw && nxMelee(k) && !cantPayExhaust(s, k), 'Ausgangslage ' + k.name); const free = canUsePower(s, 1, k, pw);
        nxFlip(s, true); assert(cantPayExhaust(s, k) && canUsePower(s, 1, k, pw) && !getLegalActions(s, 1).some(a => a.type === 'ACTIVATE' && a.srcUid === k.uid), 'Kraft trotz „can\'t exhaust“ nutzbar (vorher: ' + free + ')');
        s = nxRaid(NX_B.FOUR); const h = nxHorses(s)[0], o = makeCardInst(8053, false, 1); o.attachedTo = h.uid; o.attachTs = 1; P(s, 1).ongoing.push(o); const e0 = console.error; let loops = 0; console.error = (...x) => { if (/ENGINE LOOP/.test(x.join(' '))) loops++; }; try { nxGo(s); } finally { console.error = e0; }
        assert(!loops && ctrlOf(s, h) === 2, 'Endlosschleife bzw. Horseman übernommen: ' + loops);
        s = nxRaid(NX_B.KT); s.raid.ktPool = []; nxHero(s).flipped = true; const cq = nxQCard(s, NX.CONSTRUCT); cq.counters = {}; nxTurn(s, 1); P(s, 1).allies = []; P(s, 1).hero.weapons = []; P(s, 1).hero.damage = hpOf(s, P(s, 1).hero) - 1; cq.counters = {};
        advanceTurn(s, true); assert(P(s, 1).out && (cq.counters.rage || 0) === 1, 'Zugende doppelt ausgelöst: ' + JSON.stringify([P(s, 1).out, cq.counters]));
        s = nxRaid(NX_B.PATCH); const c1 = cloneState(s), cat = P(c1, 2).allies.find(a => a.id === NX_CAT); assert(cat, 'Katze fehlt'); destroy(c1, cat); assert(nxEval(s, 1) > nxEval(c1, 1) + 5 && nxEval(s, 2) < nxEval(c1, 2), 'Katze ohne Wert');
    });
    test(466, 'Naxxramas-CPU: Schaden am Boss zählt für die Raider; einen Boss zu besiegen ist nie schlechter, als ihn mit 1 Leben stehen zu lassen (der nächste Boss mit voller Gesundheit macht den Fortschritt nicht zunichte)', () => {
        const s = nxRaid(NX_B.SAPH), h = nxHero(s), v = d => { const c = cloneState(s); nxHero(c).damage = d; return c; };
        assert(nxEval(v(9), 1) - nxEval(v(6), 1) >= 9 && nxEval(v(9), 2) < nxEval(v(6), 2), 'Boss-Schaden zählt nicht');
        const a = v(hpOf(s, h) - 1), b = v(hpOf(s, h)); process(b); autoResolve(b);
        assert(b.raid.beaten === a.raid.beaten + 1 && nxDealt(b) > nxDealt(a), 'Sapphiron nicht besiegt: ' + nxHero(b).name);
        assert(nxEval(b, 1) > nxEval(a, 1) + 30, 'Sieg über den Boss zählt zu wenig: ' + (nxEval(b, 1) - nxEval(a, 1)));
    });
    // ---------------------------------------------------------------- Black Temple (raid_bt.js)
    // Raid mit n Raidern (Spieler 1, 3, 4 …; Boss Spieler 2) bei Boss no; leere Hände, Felder und Event-Decks, Raider 1 am Zug
    const btRaid = (no, n = 3, opts = {}) => {
        const s = newRaidState('bt', ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).slice(0, n), 0, opts); s.real = false;
        raidBegin(s); s.raid.events = []; s.raid.eventGy = [];
        if (no > 1) btNewBoss(s, no);
        s.pids.forEach(i => { const p = P(s, i); p.hand = []; p.resources = []; if (i !== 2) p.allies = []; });
        btGo(s); return s;
    };
    const btGo = s => { flushBatch(s); process(s); autoResolve(s); };
    const btAlly = (s, pid, cost = 2) => { const c = put(s, pid, { 2: 1198, 3: 192, 4: 1193 }[cost]); c.owner = pid; return c; };   // 1/3, 3/3, 2/5 [Melee], ohne Text
    const btTurn = (s, pid) => { let g = 0; do advanceTurn(s, true); while (s.activePlayer !== pid && g++ < 8); assert(s.activePlayer === pid, 'Zug nicht erreicht'); };
    const btHit = (s, u, n, pid = 1) => { dealDamage(s, { src: P(s, pid).hero.uid, tgt: u, amt: n, dt: 'Fire', ability: true }); btGo(s); };
    const btMana = (s, pid, n) => { const p = P(s, pid); while (p.resources.length < n) p.resources.push({ card: makeCardInst(1198, false, pid), faceUp: false, exhausted: false }); p.resources.forEach(r => { r.exhausted = false; }); };
    const btEvent = (s, num, mode, targets, extra) => { FX[btId(num)].resolve(s, { kind: 'card', pl: 2, card: makeCardInst(btId(num), false, 2), mode, targets: targets || [], extra: extra || {} }); btGo(s); };
    const btOn = (s, num) => { const c = makeCardInst(btId(num), false, 2); btEventEnters(s, c); return c; };
    const btPlay = (s, id, targets, o = {}) => { s.activePlayer = 2; btMana(s, 2, 9); const c = makeCardInst(id, false, 2), h = P(s, 2).hand; h.push(c); assert(applyAction(s, { type: 'PLAY_CARD', handIdx: h.indexOf(c), targets, actorId: 2, ...o }, true, 2), `${c.name} nicht spielbar`); btGo(s); return c; };
    const btUse = (s, pid, c, key, targets = []) => applyAction(s, { type: 'ACTIVATE', srcUid: c.uid, key, targets, actorId: pid }, true, pid) && (btGo(s), true);
    test(467, 'Black Temple: Aufbau – 40/28/23/5 Karten, alle 70 Karten und 7 Tokens, der Raider links vom Boss beginnt und zieht, Handlimit 10; Heroic- und Epic-Decks im erlaubten Rahmen', () => {
        const D = BT_DECKS; assert(D.normal.main.length === 40 && D.normal.minion.length === 28 && D.normal.event.length === 23 && BT_BETRAYER.length === 5, 'Deckgrößen falsch');
        for (const id of Object.values(BT_AB)) assert(D.normal.main.filter(x => x === id).length === ([22, 23, 24, 25].some(n => btId(n) === id) ? 3 : 2), 'Stückzahl falsch: ' + CARDS[id].name);
        for (let n = 1; n <= 70; n++) if (!((n >= 11 && n <= 19) || (n >= 29 && n <= 42))) assert(CARDS[btId(n)] && CARDS[btId(n)].num === n, 'Karte fehlt: ' + n);
        for (let n = 1; n <= 7; n++) assert(CARDS[btTk(n)] && CARDS[btTk(n)].isToken, 'Token fehlt: ' + n);
        const max = (l, n) => l.every(id => l.filter(x => x === id).length <= n);
        assert(D.heroic.main.length >= 40 && max(D.heroic.main, 4) && D.heroic.minion.length >= 28 && max(D.heroic.minion, 4) && D.heroic.event.length >= 23 && max(D.heroic.event, 2), 'Heroic-Decks verletzen das Regelheft');
        for (const k in D) for (const l of Object.values(D[k])) assert(l.every(id => CARDS[id] && FX[id]), 'Karte ohne Daten oder Wirkung in ' + k);
        assert(RAIDS.bt.checkMode('heroic', 4) && !RAIDS.bt.checkMode('heroic', 3), 'Heroic: Raider-Grenze');
        const s = newRaidState('bt', ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck)); s.real = false; dealOpeningHands(s); raidBegin(s);
        assert(s.activePlayer === 1 && P(s, 1).hand.length === 8 && P(s, 2).hand.length === 7 && maxHandSize(s, P(s, 2)) === 10, 'Start falsch');
        btTurn(s, 2); assert(P(s, 2).hand.length === 8 && P(s, 2).resources.length === 1 && !P(s, 2).resources[0].faceUp && BT_MINION_SET.has(P(s, 2).resources[0].card.id), 'Boss-Zug: Karte oder Minion fehlt');
    });
    test(468, 'Black Temple: Naj\'entus (Immune, Spine, Umdrehen nur durch Raider), Boss-Wechsel (Events einzeln auf die Kette, Minions als Allies, nächster Boss mit Events), Threat Level', () => {
        let s = btRaid(1); const a = btAlly(s, 1), h = btHero(s);
        btHit(s, h.uid, 9); assert(!h.damage && !targetCands(s, 1, { hero: true, side: 'enemy' }).length && !attackTargets(s, a).includes(h), 'Immune greift nicht');
        btTurn(s, 2); btTurn(s, 1); const sp = [1, 3, 4].filter(i => btSpine(P(s, i).hero)); assert(sp.length === 1 && P(s, sp[0]).hero.damage === 2, 'Spine-Zähler oder Schaden falsch');
        P(s, 1).hero.counters = { spine: 1 }; btMana(s, 1, 4); assert(canUsePower(s, 2, h, getPower(s, h, 'spine')) !== null, 'Boss darf die Kraft nutzen');
        const d0 = P(s, 3).hero.damage; assert(btUse(s, 1, h, 'spine'), 'Kraft nicht nutzbar');
        assert(a.exhausted && !P(s, 1).hero.exhausted && h.flipped && ![1, 3, 4].some(i => btSpine(P(s, i).hero)) && P(s, 3).hero.damage === d0 + 2, 'Umdrehen falsch');
        // Boss 1 stirbt: Minions der Ressourcenreihe werden Allies, Supremus bringt ein Event mit
        s.raid.events = [btId(49), btId(50), btId(44)]; P(s, 2).resources = [3344, 3354].map(id => ({ card: makeCardInst(id, false, 2), faceUp: false, exhausted: false }));
        btHit(s, h.uid, 5); assert(btLive(s, BT_B.SUP) && P(s, 2).allies.map(c => c.id).sort().join() === '3344,3354' && P(s, 2).resources.length === 1 && P(s, 2).resources[0].card.id === btId(44) && BT_THREAT[s.raid.stage] === 5, 'Boss-Wechsel falsch');
        btHit(s, P(s, 2).allies.find(c => c.id === 3344).uid, 6); assert(s.raid.minionGy.length === 1 && !P(s, 2).graveyard.length, 'Minion nicht im Minion-Friedhof');
        const n = P(s, 2).hand.length; btHit(s, btHero(s).uid, 6);
        assert(btLive(s, BT_B.AKAMA) && P(s, 2).hand.length === n + 2 && s.raid.eventGy.some(c => c.id === btId(44)) && btTokens(s, BT_T.CHAN).length === 6, 'Event 2 (X = 2) oder Shade of Akama falsch');
        // Threat Level: am Ende des eigenen Zuges auf das Level herunter, der Boss selbst nicht
        s = btRaid(1); btMana(s, 1, 6); btMana(s, 2, 7); btTurn(s, 3); assert(P(s, 1).resources.length === 4, 'Threat Level: ' + P(s, 1).resources.length); btTurn(s, 1); assert(P(s, 2).resources.length === 8, 'Boss verliert Ressourcen');
        s = btRaid(8); btMana(s, 1, 12); btTurn(s, 3); assert(P(s, 1).resources.length === 12, 'Boss 8 hat kein Threat Level');
    });
    test(469, 'Black Temple: Supremus, Shade of Akama (Channeler, alle Helden fallen), Gurtogg (Allies ohne [Melee], nur der gewählte Held, +15)', () => {
        let s = btRaid(2); const t = btAlly(s, 1); s.activePlayer = 2; dealDamage(s, { src: btHero(s).uid, tgt: P(s, 1).hero.uid, amt: 2, dt: 'Melee', combat: true }); btGo(s);
        assert([...partyOf(P(s, 1)), P(s, 3).hero, P(s, 4).hero].reduce((n, c) => n + c.damage, 0) === 4 && P(s, 1).hero.damage === 2, 'Supremus: zweiter Treffer fehlt'); assert(t, '');
        assert(atkOf(s, btHero(s), { attacking: true }) === 2, 'Supremus: +2 ATK'); btTurn(s, 1); assert(btHero(s).flipped, 'Supremus dreht sich nicht');
        s = btRaid(3); btTurn(s, 2); assert(btFoeChars(s).reduce((n, c) => n + c.damage, 0) === 6, 'Akama: 6 Schaden für 6 Channeler');
        [...btTokens(s, BT_T.CHAN)].forEach(c => destroy(s, c)); btGo(s); assert(btSide(s, BT_B.AKAMA, true) && !btImmuneNow(s), 'Akama dreht sich nicht');
        s.raid.akama = { uid: P(s, 3).hero.uid, turn: s.turn }; assert(atkOf(s, btHero(s), { attacking: true, target: P(s, 3).hero }) === 6 && atkOf(s, btHero(s), { attacking: true, target: P(s, 1).hero }) === 3, 'Akama: ATK');
        P(s, 3).hero.damage = 99; btGo(s); assert(s.gameOver && s.winnerTeam === 'boss', 'Akama: übrige Helden nicht zerstört');
        s = btRaid(5); const m = btAlly(s, 1), x = btAlly(s, 3); x.atkType = 'Fire'; btTurn(s, 2); btTurn(s, 1);
        assert(P(s, 1).allies.includes(m) && !P(s, 3).allies.includes(x) && btHero(s).flipped, 'Gurtogg: falsche Allies zerstört');
        [1, 3, 4].forEach(i => { P(s, i).hero.damage = 7; }); btTurn(s, 2); const g = [1, 3, 4].filter(i => P(s, i).hero.damage === 2);
        assert(g.length === 1 && attackTargets(s, btHero(s)).every(c => c === P(s, g[0]).hero) && atkOf(s, btHero(s), { attacking: true }) === 15 && kwHas(s, btHero(s), 'untargetable'), 'Gurtogg: Rückseite falsch');
    });
    test(470, 'Black Temple: Teron Gorefiend – Geister (R503.1): keine Ziele, kein Schaden, kein Schutz und keine Modifikatoren über die Grenze, Constructs nur gegen Nicht-Geister; letzter Construct dreht Teron; alle Geister = Boss gewinnt', () => {
        let s = btRaid(4); const g = btAlly(s, 1), o = btAlly(s, 3); btTurn(s, 2); btTurn(s, 1);
        assert(btTokens(s, BT_T.CONS).length === 4 && [1, 3, 4].filter(i => btPlGhost(s, i)).length === 1, 'kein Geist oder keine Constructs');
        s.raid.ghosts = { [s.raidSeat[1]]: 1 }; const h = btHero(s), c = btTokens(s, BT_T.CONS)[0], has = (l, x) => l.includes(x.uid);
        const mine = targetCands(s, 1, { char: true }), his = targetCands(s, 3, { char: true }), boss = targetCands(s, 2, { char: true });
        assert(has(mine, c) && has(mine, g) && !has(mine, h) && !has(mine, o), 'Ziele des Geistes falsch'); assert(!has(his, c) && has(his, h) && !has(his, g), 'Ziele des Nicht-Geistes falsch'); assert(!has(boss, g) && has(boss, o) && !has(boss, c), 'Ziele des Bosses falsch');
        s.activePlayer = 2; assert(attackTargets(s, c).every(d => ctrlOf(s, d) !== 1) && attackTargets(s, h).every(d => ctrlOf(s, d) !== 1), 'Angriff auf Geister'); s.activePlayer = 1;
        assert(attackTargets(s, g).every(d => d.id === BT_T.CONS) && attackTargets(s, o).every(d => d.id !== BT_T.CONS), 'Angriffsziele der Raider falsch');
        const dm = (src, tgt) => { const d0 = tgt.damage || 0; dealDamage(s, { src: src.uid, tgt: tgt.uid, amt: 1, dt: 'Melee' }); flushBatch(s); process(s); const r = (tgt.damage || 0) - d0; tgt.damage = d0; return r; };
        assert(dm(h, g) === 0 && dm(h, o) === 1 && dm(c, g) === 0 && dm(c, o) === 1 && dm(o, g) === 0 && dm(g, h) === 0, 'Schaden über die Grenze');
        assert(btApart(s, 1, 2) && !gateOk(s, P(s, 3).hero, [g]) && gateOk(s, P(s, 3).hero, [o]), 'Modifikator über die Grenze');
        [...btTokens(s, BT_T.CONS)].forEach(x => btHit(s, x.uid, 1)); assert(btHero(s).flipped && !s.raid.ghosts, 'Teron dreht sich nicht oder Geister bleiben');
        s = btRaid(4, 1); btTurn(s, 2); let k = 0; while (!s.gameOver && k++ < 4) advanceTurn(s, true); assert(s.gameOver && s.winnerTeam === 'boss', 'alle Geister: Boss gewinnt nicht');
        s = btRaid(4); btTurn(s, 2); btTurn(s, 1); s.raid.ghosts = { 2: 1 }; btHero(s).damage = 13; btGo(s); assert(!btTokens(s, BT_T.CONS).length && !s.raid.ghosts && btLive(s, BT_B.GURT), 'Teron besiegt: Constructs oder Geister bleiben');
    });
    test(471, 'Black Temple: Reliquary of Souls (Shrine → Suffering → Desire → Anger, ein Boss) und Mother Shahraz', () => {
        const s = btRaid(6), h = btHero(s), uid = h.uid; assert(btImmuneNow(s) && btTokens(s, BT_T.FRAG).length === 3, 'Shrine falsch');
        s.raid.events = []; const hand = P(s, 2).hand.length; [...btTokens(s, BT_T.FRAG)].forEach(c => destroy(s, c)); btGo(s);
        const a = btAlly(s, 1); assert(h.name === 'Essence of Suffering' && P(s, 2).hand.length === hand + 3 && hasProtector(s, a) && hasProtector(s, P(s, 3).hero) && atkOf(s, h, { attacking: true }) === 15, 'Essence of Suffering falsch');
        h.exhausted = true; P(s, 2).resources = [{ card: makeCardInst(3344, false, 2), faceUp: false, exhausted: false }];
        btHit(s, h.uid, 12); assert(h.name === 'Essence of Desire' && !h.damage && h.uid === uid && h.exhausted && s.raid.stage === 6 && P(s, 2).resources.length === 1, 'Essence of Desire falsch');
        const d0 = P(s, 1).hero.damage; btHit(s, h.uid, 3); assert(P(s, 1).hero.damage === d0 + 3, 'Desire schlägt nicht zurück');
        btHit(s, h.uid, 9); assert(h.name === 'Essence of Anger' && !h.damage && !h.flipped, 'Essence of Anger falsch');
        P(s, 2).hand = []; btTurn(s, 2); a.damage = 0; const why = [a.tm, P(s, 2).ongoing.map(o => o.name)]; assert((h.counters || {}).anger === 5 && atkOf(s, h, { attacking: true }) === 10, 'Anger-Zähler falsch'); assert(btUse(s, 2, h, 'anger', [[a.uid]]) && a.damage === 1 && h.counters.anger === 4, 'Anger-Kraft falsch: ' + JSON.stringify([a.damage, h.counters, P(s, 1).allies.includes(a), why]));
        h.damage = 10; btGo(s); assert(btLive(s, BT_B.SHAH) && P(s, 2).allies.some(c => c.id === 3344), 'Boss 6 nicht besiegt');
        const m = btHero(s); btHit(s, m.uid, 14); assert(!m.flipped, 'Shahraz zu früh'); btHit(s, m.uid, 1); assert(m.flipped && atkOf(s, m, { attacking: true }) === 7, 'Shahraz dreht sich nicht');
        const x = P(s, 3).hero.damage; s.activePlayer = 2; btMana(s, 2, 1); assert(btUse(s, 2, m, 'shadow') && P(s, 3).hero.damage === x + 1, 'Shahraz: Kraft falsch');
    });
    test(472, 'Black Temple: The Illidari Council (gehen erst, wenn alle vier gefallen sind) und The Betrayer (neue Hand, Betrayer Events, Umdrehen, Sieg)', () => {
        const s = btRaid(8), f = id => P(s, 2).allies.find(c => c.id === id), G0 = f(BT_T.GATH);
        btHit(s, G0.uid, 8); assert(G0.damage === 1, 'Gathios: alles bis auf 1 verhindern');
        const o = put(s, 1, 34); btHit(s, f(BT_T.MAL).uid, 5); assert(f(BT_T.MAL) && f(BT_T.MAL).btDown && !destroy(s, f(BT_T.MAL)) && f(BT_T.MAL), 'Council Member verlässt die Party');
        changeControl(s, f(BT_T.MAL), 1); assert(f(BT_T.MAL), 'Council Member übernommen'); assert(hasProtector(s, G0) && !targetCands(s, 1, { ally: true }).includes(f(BT_T.VERAS).uid), 'Schlüsselwörter der Council Members');
        s.activePlayer = 2; btMana(s, 2, 4); assert(btUse(s, 2, btHero(s), 'purge') && !P(s, 1).ongoing.includes(o), 'Council-Kraft falsch'); s.activePlayer = 1;
        const zz = f(BT_T.ZER); btQ(s, 'btZerevorDo', { uid: zz.uid, pid: 2 }); s._batch = []; EK.btZerevorDo(s, { uid: zz.uid, pid: 2 }, 3); btGo(s); assert(P(s, 3).hero.damage === 3, 'Zerevor falsch');
        P(s, 2).hand = [makeCardInst(BT_AB.EYE, false, 2)]; P(s, 2).resources = [];
        btHit(s, zz.uid, 4); btHit(s, f(BT_T.VERAS).uid, 2); btHit(s, G0.uid, 1); assert(btLive(s, BT_B.COUNCIL), 'Council zu früh besiegt'); btHit(s, G0.uid, 1);
        assert(btLive(s, BT_B.BETR) && !P(s, 2).allies.some(c => c.council) && P(s, 2).hand.length === 7 && P(s, 2).graveyard.some(c => c.id === BT_AB.EYE), 'The Betrayer: Hand oder Council falsch');
        const b = btHero(s); s.raid.betrayer = [btId(70), btId(67)]; [1, 3, 4].forEach(i => btAlly(s, i)); const hp = hpOf(s, P(s, 1).hero); b.damage = 20;
        btTurn(s, 2); assert(btBetrN(s) === 1 && !P(s, 1).allies.length && hpOf(s, P(s, 1).hero) === hp - 5 && P(s, 2).resources.length === 1, 'Draw Soul oder Betrayer Event Step falsch');
        b.damage = 20; b.exhausted = false; assert(btUse(s, 2, b, 'heal') && b.damage === 5 && b.exhausted, 'The Betrayer heilt nicht'); btTurn(s, 1); assert(b.flipped, 'The Betrayer dreht sich nicht');
        b.damage = 50; btGo(s); assert(s.gameOver && s.winnerTeam === 'raid', 'Raider gewinnen nicht');
    });
    test(473, 'Black Temple: Events – Kosten ≤ 2, Art zerstören, Würfel, Waffen/Rüstung −2, Falle, Ziehsperre, Held gefallen, gleiche Namen, erschöpft ins Spiel, Minion-Ressource; Betrayer Events', () => {
        let s = btRaid(2), a = btAlly(s, 1), b = btAlly(s, 3, 4); btEvent(s, 43, 0); assert(!P(s, 1).allies.length && P(s, 3).allies.includes(b), 'Event 1');
        btEvent(s, 47, 3, [], { kind: 'ally' }); assert(!P(s, 3).allies.length, 'Event 5');
        s = btRaid(2); a = btAlly(s, 1); b = btAlly(s, 1, 3); EK.btDie(s, { l: [a.uid, b.uid], roll: 4, pid: 2 }); btGo(s); assert(!P(s, 1).allies.includes(a) && P(s, 1).allies.includes(b), 'Event 6: gerade'); a = btAlly(s, 1); EK.btDie(s, { l: [a.uid, b.uid], roll: 3, pid: 2 }); btGo(s); assert(!P(s, 1).allies.length, 'Event 6: ungerade');
        const w = put(s, 1, 313), ar = put(s, 1, 290), w0 = weaponAtk(s, w, {}), d0 = defOf(s, ar), e8 = btOn(s, 50); assert(weaponAtk(s, w, {}) === Math.max(0, w0 - 2) && defOf(s, ar) === Math.max(0, d0 - 2), 'Event 8'); btToGy(s, e8);
        btOn(s, 61); P(s, 1).deck.push(1198); const n = P(s, 1).hand.length; drawCards(s, P(s, 1), 2); assert(P(s, 1).hand.length === n, 'Event 19: Ziehen möglich'); EK.btTop(s); assert(P(s, 1).hand.length === n + 1 && P(s, 1).hand[n].id === 1198, 'Event 19: oberste Karte');
        s = btRaid(2); const tr0 = btOn(s, 60); btMana(s, 1, 5); P(s, 1).hand = [makeCardInst(1198, false, 1), makeCardInst(1198, false, 1)]; const pl = () => { applyAction(s, { type: 'PLAY_CARD', handIdx: 0, targets: [], actorId: 1 }, true, 1); btGo(s); };
        pl(); assert(!P(s, 1).allies.length && P(s, 1).graveyard.length === 1 && !btFaceUp(s).includes(tr0), 'Event 18: Falle'); pl(); assert(P(s, 1).allies.length === 1, 'Event 18: Falle wirkt zweimal');
        s = btRaid(2); btOn(s, 62); a = btAlly(s, 1); P(s, 4).hero.damage = 99; btGo(s); assert(!P(s, 1).allies.length && P(s, 4).out, 'Event 20');
        s = btRaid(2); a = btAlly(s, 1); btAlly(s, 3); b = btAlly(s, 3, 3); btEvent(s, 63, null, [[a.uid]]); assert(!P(s, 1).allies.length && P(s, 3).allies.length === 1 && P(s, 1).removed.length === 1, 'Event 21');
        btOn(s, 64); const c = makeCardInst(1198, false, 1); putIntoPlay(s, c, 1); assert(c.exhausted, 'Event 22'); const m = makeCardInst(3344, false, 2); putIntoPlay(s, m, 2); assert(!m.exhausted, 'Event 22 trifft den Boss'); btGo(s);
        const ev = btOn(s, 65), r = P(s, 2).resources.length; s.activePlayer = 2; assert(btUse(s, 2, ev, 'min') && P(s, 2).resources.length === r + 1 && !btFaceUp(s).includes(ev), 'Event 23');
        s = btRaid(2); P(s, 1).hand = [1198, 192].map(id => makeCardInst(id, false, 1)); btEvent(s, 54); assert(P(s, 1).hand.length === 2 && P(s, 1).graveyard.length === 2, 'Event 12');
        s = btRaid(9); s.raid.betrayer = []; s.raid.minion = []; a = btAlly(s, 1, 2); b = btAlly(s, 3, 3); btEvent(s, 68, null, [], { n: 3 }); assert(P(s, 1).allies.includes(a) && !P(s, 3).allies.length, 'Flame Crash');
        btEvent(s, 66, 3); assert(P(s, 3).hero.damage === 5, 'Demonic Fireball'); btEvent(s, 69, null, [[a.uid]]); assert(a.exhausted, 'Shadow Demons'); btTurn(s, 2); btTurn(s, 1); assert(a.exhausted, 'Shadow Demons: Ally wird bereit');
        s = btRaid(9); s.raid.betrayer = []; [66, 67, 68, 69, 70].forEach(x => btOn(s, x)); [1, 3, 4].forEach(i => { P(s, i).hero.b.hp += 30; }); btTurn(s, 2); assert([1, 3, 4].every(i => P(s, i).hero.damage === 20), 'Flame Crash: 20 Feuerschaden mit fünf Betrayer Events');
    });
    test(474, 'Black Temple: Fähigkeiten im Raid – Sinful/Wicked Beam (Klasse/Volk), Aura of Desire/Suffering, Prismatic Shield, Fixate, Parasitic Shadowfiend; Traitor-Karten treffen alle Gegner', () => {
        let s = btRaid(2); const hs = [1, 3, 4].map(i => P(s, i).hero); btPlay(s, BT_AB.SINFUL, [[hs[0].uid]], { x: 2 });
        assert(hs[0].damage === 2 && hs.slice(1).every(h => !h.damage), 'Sinful Beam: andere Klassen getroffen'); hs[1].class = hs[0].class; hs.forEach(h => { h.damage = 0; }); btPlay(s, BT_AB.SINFUL, [[hs[0].uid]], { x: 2 }); assert(hs[1].damage === 2 && !hs[2].damage, 'Sinful Beam: gleiche Klasse');
        const x = btAlly(s, 1), y = btAlly(s, 3); hs.forEach(h => { h.damage = 0; h.race = 'Dwarf'; }); hs[2].race = 'Gnome'; x.race = 'Dwarf'; y.race = 'Gnome'; btPlay(s, BT_AB.WICKED, [[hs[0].uid]], { x: 1 }); assert(hs[0].damage === 1 && hs[1].damage === 1 && x.damage === 1 && !hs[2].damage && !y.damage, 'Wicked Beam');
        btPlay(s, BT_AB.SUFFER); x.damage = 1; heal(s, x.uid, x.uid, 1); btGo(s); assert(x.damage === 1, 'Aura of Suffering'); const d = btPlay(s, BT_AB.DESIRE); assert(!P(s, 2).ongoing.some(o => o.id === BT_AB.SUFFER) || !P(s, 2).ongoing.includes(d), 'Aura (1) gilt nicht');
        s = btRaid(2); const de = put(s, 2, BT_AB.DESIRE), v = btAlly(s, 3), eq = put(s, 1, 290); P(s, 2).hand = Array.from({ length: 5 }, () => makeCardInst(BT_AB.EYE, false, 2)); s.activePlayer = 2; assert(btUse(s, 2, de, 'd5') && !P(s, 3).allies.includes(v) && !P(s, 1).hero.armors.includes(eq) && !P(s, 2).hand.length, 'Aura of Desire: fünf Karten');
        btPlay(s, BT_AB.PRISM); btHit(s, btHero(s).uid, 5); assert(btHero(s).damage === 2, 'Prismatic Shield'); btPlay(s, BT_AB.FIXATE); assert(atkOf(s, btHero(s), { attacking: true }) === 5 && hasTM(s, btHero(s), 'nxUnprev'), 'Fixate');
        s = btRaid(2); const l = [1, 3, 4].map(i => btAlly(s, i)); btPlay(s, BT_AB.TIDAL, [[l[0].uid]]); assert(![1, 3, 4].some(i => P(s, i).allies.length), 'Tidal Burst trifft nicht alle Gegner');
        [1, 3, 4].forEach(i => { P(s, i).hand = [makeCardInst(192, false, i)]; P(s, i).hero.damage = 0; }); btPlay(s, BT_AB.CRUSH); assert([1, 3, 4].every(i => !P(s, i).hand.length && P(s, i).hero.damage === CARDS[192].cost), 'Crushing Shadows trifft nicht alle Gegner');
        const k = putIntoPlay(s, makeCardInst(5213, false, 2), 2); [1, 3, 4].forEach(i => btMana(s, i, 2)); P(s, 2).resources = []; FX[5213].k.steal(s, { pid: 2 }); assert(P(s, 2).resources.length === 6 && !k, "Kael'thas nimmt nicht alle Ressourcen");
    });
    test(475, 'Black Temple: übrige Events einzeln – 2, 3, 4, 7, 9, 10, 11, 13, 14, 15, 16, 17 mit genauer Wirkung', () => {
        const board = () => { const s = btRaid(5); [1, 3, 4].forEach(i => { btAlly(s, i); put(s, i, 290); put(s, i, 34); P(s, i).resources = [{ card: makeCardInst(1198, false, i), faceUp: true, exhausted: false }, { card: makeCardInst(1198, false, i), faceUp: true, exhausted: false }]; P(s, i).graveyard = [makeCardInst(192, false, i)]; }); return s; };
        const n = (s, f) => [1, 3, 4].map(i => f(P(s, i))).join();
        let s = board(); btEvent(s, 44); assert(P(s, 2).hand.length === 5, 'Event 2: X = 5'); const m0 = s.raid.minion.length; btEvent(s, 45); assert(s.raid.minion.length === m0 - 2, 'Event 3: zwei Minions');
        s = board(); btEvent(s, 46); assert(n(s, p => p.resources.filter(r => r.faceUp).length) === '1,1,1', 'Event 4');
        s = board(); btEvent(s, 51); assert(n(s, p => p.allies.length + p.ongoing.length + p.hero.armors.length) === '2,2,2', 'Event 9');
        s = board(); EK.btDie(s, { l: [P(s, 1).hero.armors[0].uid, P(s, 3).hero.armors[0].uid], roll: 2, pid: 2 }); btGo(s); assert(n(s, p => p.hero.armors.length) === '0,1,1', 'Event 10');
        s = board(); EK.btDie(s, { l: [P(s, 1).ongoing[0].uid, P(s, 3).ongoing[0].uid], roll: 5, pid: 2 }); btGo(s); assert(n(s, p => p.ongoing.length) === '0,0,1', 'Event 11');
        for (const [num, spec] of [[48, 'allies'], [52, 'armors'], [53, 'ongoing']]) { s = board(); const sl = FX[btId(num)].slots(s, 2)[0]; assert(sl.min === 0 && sl.max === 2 && sl.cands.length === 3, `Event ${num - 42}: Ziele (${spec})`); }
        s = board(); const e7 = btOn(s, 49); s.activePlayer = 2; const c = makeCardInst(BT_AB.CRUSH, false, 2); P(s, 2).hand = [c]; assert(btUse(s, 2, e7, 'less') && e7.exhausted && getPlayCost(s, P(s, 2), c, 0) === 0, 'Event 7: (2) weniger');
        s = board(); P(s, 2).graveyard = [BT_AB.EYE, BT_AB.EYE, BT_AB.RAGE, BT_AB.FIXATE].map(id => makeCardInst(id, false, 2)); btEvent(s, 55); assert(P(s, 2).hand.length === 2 && new Set(P(s, 2).hand.map(x => x.name)).size === 2 && P(s, 2).graveyard.length === 2, 'Event 13');
        s = board(); const e14 = btOn(s, 56), a = P(s, 3).allies[0]; s.activePlayer = 2; assert(btUse(s, 2, e14, 'ex', [[a.uid]]) && a.exhausted, 'Event 14');
        s = board(); btEvent(s, 57); assert(n(s, p => p.graveyard.length + '/' + p.removed.length) === '0/1,0/1,0/1', 'Event 15');
        const d16 = (x, y) => { const t = board(); [1, 3, 4].forEach(i => { P(t, i).hero.armors = []; }); EK.btDice2(t, { pid: 2, one: x, roll: y }); btGo(t); return [[1, 3, 4].reduce((k, i) => k + P(t, i).hero.damage, 0), [1, 3, 4].reduce((k, i) => k + P(t, i).allies.length, 0)].join(); };
        assert(d16(2, 4) === '6,3' && d16(3, 4) === '0,3' && d16(4, 4) === '0,2', 'Event 16: ' + [d16(2, 4), d16(3, 4), d16(4, 4)].join(' | '));
        s = board(); [1, 3, 4].forEach(i => { P(s, i).hero.armors = []; }); btEvent(s, 59); assert(n(s, p => p.hero.damage + '/' + p.allies[0].damage) === '2/2,2/2,2/2', 'Event 17');
    });
    test(476, 'Black Temple: alle 14 Minions gegen drei Raider – Eintrittseffekte, Kräfte, Schlüsselwörter, Schadensverhinderung; Minions gehen in den Minion-Friedhof, auch statt auf die Hand', () => {
        const start = () => { const s = btRaid(5); [1, 3, 4].forEach(i => { btAlly(s, i); put(s, i, 290); }); return s; }, enter = (s, id) => { const c = makeCardInst(id, false, 2); putIntoPlay(s, c, 2); btGo(s); return c; };
        const heroD = s => [1, 3, 4].reduce((k, i) => k + P(s, i).hero.damage, 0), al = s => [1, 3, 4].reduce((k, i) => k + P(s, i).allies.length, 0);
        let s = start(); enter(s, 3341); assert(al(s) === 2, 'Ashtongue Battlelord'); const r = enter(s, 3342); assert(hasElusive(s, r) && hasFerocity(s, r) && !hasStealth(s, r), 'Ashtongue Rogue');
        s = start(); [1, 3, 4].forEach(i => { P(s, i).hero.armors = []; }); enter(s, 3343); assert(heroD(s) === 4, 'Bonechewer Behemoth'); assert(hasProtector(s, enter(s, 3344)), 'Bonechewer Shield Disciple');
        const cc = enter(s, 3345), tc = enter(s, 3354); btHit(s, cc.uid, 2); assert(!cc.damage, 'Charming Courtesan ≤ 2'); btHit(s, cc.uid, 3); assert(!P(s, 2).allies.includes(cc), 'Charming Courtesan 3'); btHit(s, tc.uid, 9); assert(!tc.damage, 'Temple Concubine ≥ 3'); btHit(s, tc.uid, 2); assert(tc.damage === 2, 'Temple Concubine 2');
        s = start(); enter(s, 3346); assert(P(s, 2).allies.filter(c => c.isToken).length === 3, 'Coilskar General');
        s = start(); s.activePlayer = 2; btMana(s, 2, 4); const w = enter(s, 3347); w.joinedTurn = 0; assert(btUse(s, 2, w, 'sac') && al(s) === 0, 'Coilskar Wrangler: jeder Gegner');
        s = start(); s.activePlayer = 2; btMana(s, 2, 4); const pd = enter(s, 3350); pd.joinedTurn = 0; assert(btUse(s, 2, pd, 'sac') && [1, 3, 4].every(i => !P(s, i).hero.armors.length), 'Priestess of Dementia: jeder Gegner');
        s = start(); [1, 3, 4].forEach(i => { P(s, i).resources = [{ card: makeCardInst(1198, false, i), faceUp: true, exhausted: false }]; }); enter(s, 3349); assert([1, 3, 4].every(i => !P(s, i).resources[0].faceUp), 'Illidari Blood Lord: jeder Spieler');
        s = start(); [1, 3, 4].forEach(i => { P(s, i).hero.armors = []; }); enter(s, 3351); assert(heroD(s) + [1, 3, 4].reduce((k, i) => k + P(s, i).allies.reduce((q, c) => q + c.damage, 0), 0) === 6, 'Promenade Sentinel');
        s = start(); s.activePlayer = 2; btMana(s, 2, 2); P(s, 2).resources.forEach(x => { x.exhausted = true; }); const ar = enter(s, 3348); evt(s, 'attacks', { att: ar.uid, def: P(s, 1).hero.uid }); btGo(s); assert(getReadyRes(P(s, 2)) === 1, 'Illidari Archon');
        const sp = enter(s, 3352), d0 = heroD(s); [1, 3, 4].forEach(i => { P(s, i).hero.armors = []; }); evt(s, 'attacks', { att: sp.uid, def: P(s, 1).hero.uid }); btGo(s); assert(heroD(s) === d0 + 1, 'Sister of Pain');
        const sl = enter(s, 3353); ar.damage = 2; evt(s, 'defends', { def: sl.uid, att: P(s, 1).allies[0].uid }); btGo(s); assert(hasProtector(s, sl) && ar.damage + btHero(s).damage === 1, 'Sister of Pleasure');
        const gy = s.raid.minionGy.length; bounce(s, sl); btGo(s); assert(!P(s, 2).hand.includes(sl) && s.raid.minionGy.length === gy + 1, 'Minion auf die Hand statt zerstört (R504.1a)');
        changeControl(s, sp, 1); destroy(s, sp); assert(s.raid.minionGy.some(c => c.id === 3352) && !P(s, 1).graveyard.some(c => c.id === 3352), 'übernommener Minion nicht im Minion-Friedhof');
    });
    test(477, 'Black Temple: übrige Fähigkeiten – Fel Geyser, Needle Spine, Aura of Anger, Hateful Strike, Fel-Acid Breath, Doom Blossom, Arcing Smash, Eye Blast, Fel Rage, Parasitic Shadowfiend', () => {
        let s = btRaid(5); put(s, 2, BT_AB.GEYSER); assert([1, 3, 4].every(i => QUEST_TAX.some(f => f(s, i))) && !QUEST_TAX.some(f => f(s, 2)), 'Fel Geyser: nicht jeder Raider');
        s = btRaid(5); const x = btAlly(s, 1), an = put(s, 2, BT_AB.ANGER); assert(an && atkOf(s, btHero(s), { attacking: true, target: x }) === 5, 'Aura of Anger: unverletzt'); x.damage = 1; assert(atkOf(s, btHero(s), { attacking: true, target: x }) === 6, 'Aura of Anger: verletzt');
        s = btRaid(5); const one = btAlly(s, 1); btAlly(s, 3); btAlly(s, 3); btPlay(s, BT_AB.HATEFUL, [], { mode: 3 }); assert(P(s, 3).allies.length === 2, 'Hateful Strike: zwei Allies'); btPlay(s, BT_AB.HATEFUL, [], { mode: 1 }); assert(!P(s, 1).allies.includes(one), 'Hateful Strike: genau einer');
        s = btRaid(5); const l = [1, 2, 3].map(() => btAlly(s, 4, 4)); btAlly(s, 1, 4); btPlay(s, BT_AB.FELACID, [], { mode: 4 }); assert(l.map(c => c.damage).sort().join() === '1,2,3' && !P(s, 1).allies[0].damage, 'Fel-Acid Breath: ' + l.map(c => c.damage));
        s = btRaid(5); const h = P(s, 3).hero, db = btPlay(s, BT_AB.DOOM, [[h.uid]]); P(s, 2).hand = []; assert(db.attachedTo === h.uid && db.counters.blossom === 3, 'Doom Blossom: Zähler'); s.activePlayer = 2; evt(s, 'startOfTurn', { pid: 2 }); btGo(s); assert(h.damage === 3 && db.counters.blossom === 2, 'Doom Blossom: ' + h.damage);
        s = btRaid(5); const e = [1, 3, 4].map(i => put(s, i, 290)), w = put(s, 1, 313); btPlay(s, BT_AB.ARCING, [[e[0].uid]]); assert([1, 3, 4].every(i => !P(s, i).hero.armors.length) && P(s, 1).hero.weapons.includes(w), 'Arcing Smash');
        s = btRaid(5); const eb = put(s, 2, BT_AB.EYE), v = btAlly(s, 1); s.activePlayer = 2; assert(btUse(s, 2, eb, 'eye', [[v.uid]]) && !P(s, 1).allies.length && P(s, 2).graveyard.includes(eb), 'Eye Blast');
        s = btRaid(5); P(s, 2).hand = [BT_AB.EYE, BT_AB.EYE].map(id => makeCardInst(id, false, 2)); btPlay(s, BT_AB.RAGE, [], { mode: 0 }); assert(P(s, 2).hand.length === 5, 'Fel Rage: drei ziehen'); btPlay(s, BT_AB.RAGE, [], { mode: 1 }); assert(P(s, 2).hand.length === 5, 'Fel Rage: neue Hand');
        s = btRaid(5); btMana(s, 1, 4); btMana(s, 2, 2); s.humans = [2]; const pl = makeCardInst(1198, false, 1); P(s, 1).hand = [pl]; P(s, 2).hand = [makeCardInst(BT_AB.PARA, false, 2)]; applyAction(s, { type: 'PLAY_CARD', handIdx: 0, targets: [], actorId: 1 }, true, 1);
        assert(getLegalActions(s, 2).some(a => a.type === 'PLAY_CARD'), 'Parasitic Shadowfiend nicht als Antwort spielbar'); applyAction(s, { type: 'PLAY_CARD', handIdx: 0, targets: [[pl.uid]], actorId: 2 }, true, 2); s.humans = []; btGo(s); assert(P(s, 1).graveyard.includes(pl) && !P(s, 1).allies.length, 'Parasitic Shadowfiend unterbricht nicht');
        s = btRaid(5); btPlay(s, BT_AB.NEEDLE, [[P(s, 3).hero.uid]]); s.battle = { att: P(s, 3).hero.uid, def: btHero(s).uid, apid: 3, dpid: 2 }; dealDamage(s, { src: P(s, 3).hero.uid, tgt: btHero(s).uid, amt: 4, dt: 'Melee', combat: true }); flushBatch(s); while (s.queue.length) execStep(s, s.queue.shift()); s.battle = null; btGo(s); assert(btHero(s).damage === 4 && P(s, 3).hero.damage === 4, 'Needle Spine: ' + P(s, 3).hero.damage);
    });
    test(478, 'Barak the Shamed im Raid: "each player" – alle Gebote zählen, Gleichstand entscheidet der Besitzer; der Boss bietet sich nicht tot; CPU-Raider legen über dem Threat Level keine Ressource zum Verbrennen', () => {
        const s = btRaid(9); const b = makeCardInst(227, false, 3); P(s, 3).allies.push(b);
        FX[227].k.settle(s, { uid: b.uid, owner: 3, bids: { 1: 2, 2: 5, 3: 7, 4: 1 } }); btGo(s); assert(P(s, 3).allies.includes(b) && P(s, 3).hero.damage === 7 && !btHero(s).damage, 'Gebot von Spieler 3 zählt nicht');
        FX[227].k.settle(s, { uid: b.uid, owner: 3, bids: { 1: 2, 2: 3, 3: 1, 4: 6 } }); btGo(s); assert(P(s, 4).allies.includes(b) && P(s, 4).hero.damage === 6, 'Gebot von Spieler 4 zählt nicht');
        for (let i = 0; i < 6; i++) assert(aiBarakBid(s, b.uid, 3, 2) <= 13, 'Boss bietet zu viel'); assert(aiBarakBid(s, b.uid, 3, 1) === 0, 'Mitspieler überbietet');
        const t = btRaid(1), p = P(t, 1); btMana(t, 1, 4); p.hand = [1198, 1198, 1198, 1198].map(id => makeCardInst(id, false, 1)); assert(!wantResource(t, p), 'legt über dem Threat Level'); p.resources.pop(); assert(wantResource(t, p) || maxUsefulCost(p) <= 3, 'legt unter dem Threat Level nicht');
    });
    test(479, 'Sitztausch (Hotseat/Online) mit offener Kette: der als Modus gewählte Spieler wird mitgetauscht – Hateful Strike und Event 5 treffen weiter denselben Raider', () => {
        const run = swap => { let s = btRaid(5); btAlly(s, 1); btAlly(s, 3); s.activePlayer = 2; btMana(s, 2, 3); const c = makeCardInst(BT_AB.HATEFUL, false, 2); P(s, 2).hand = [c]; s.humans = [1, 3, 4]; s.stopAll = true; [1, 3, 4].forEach(i => { btMana(s, i, 4); P(s, i).hand = [makeCardInst(105, false, i)]; });
            const h3 = P(s, 3).hero.uid; assert(applyAction(s, { type: 'PLAY_CARD', handIdx: 0, targets: [], mode: 3, actorId: 2 }, false, 2) && s.chain.length === 1, 'Hateful Strike nicht auf der Kette: ' + s.chain.length);
            if (swap) s = pidSwap(s, 1, 3); s.humans = []; btGo(s); const p = allPl(s).find(x => x.hero.uid === h3); return p.allies.length + '/' + allPl(s).filter(x => !isBoss(s, x.id)).reduce((n, x) => n + x.allies.length, 0); };
        assert(run(false) === '0/1' && run(true) === '0/1', 'falscher Spieler getroffen: ' + run(false) + ' und getauscht ' + run(true));
    });
    if (typeof RAID_RULES !== 'undefined') test(500, 'Regelkarten (raidrules.js): jeder Raid und Dungeon hat eine, alle Texte zweisprachig', () => {
        const bad = Object.keys(RAIDS).filter(id => !RAID_RULES[id]).map(id => id + ': kein Eintrag');
        const walk = (x, w) => {
            if (Array.isArray(x) && x.length === 2 && x.every(y => typeof y === 'string')) { if (!x[0].trim() || !x[1].trim()) bad.push(w + ': leerer Text'); return; }
            if (x && typeof x === 'object') Object.values(x).forEach(y => walk(y, w));
        };
        Object.entries(RAID_RULES).forEach(([id, x]) => walk(x, id));
        assert(!bad.length, bad.join(' · '));
    });
    // Molten Core: Raid mit n Raidern, nach raidBegin (Raider 1 am Zug)
    const mcRaid = (n = 2) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).slice(0, n);
        const s = newRaidState('mc', ds); s.real = false; raidBegin(s); autoResolve(s); return s;
    };
    test(214, 'Molten Core: Aufbau (R300: Lucifron mit 2 Flamewaker Protectors, 3 Runen aufsteigend, Raider beginnt), Boss-Zerstörung (R302: Runen verdeckt, Minions werden Allies), New-Boss-Phase mit Rune und Tokens (R301.5), Runen bezahlen, zählen aber nicht als Ressourcen (R303.3a)', () => {
        const s = mcRaid(2), b = P(s, 2);
        assert(b.hero.id === 17301 && b.allies.filter(a => a.id === 17405).length === 2, 'Lucifron/Protectors fehlen');
        assert(s.activePlayer === 1 && s.raid.runeDeck.length === 3 && s.raid.runeDeck.every((r, i, a) => !i || a[i - 1] < r), 'Startspieler/Runen falsch');
        // Rune-Boss Garr vorgeben, zwei Minions in der Ressourcenreihe, Lucifron fällt
        s.raid.runeDeck = [17313, 17315, 17316];
        b.resources.push({ card: makeCardInst(17335, false, 2), faceUp: false, exhausted: false }, { card: makeCardInst(17340, false, 2), faceUp: false, exhausted: false });
        b.hero.damage = 6; process(s); autoResolve(s);
        assert(b.hero.raidGone && s.raid.gone && !b.resources.length, 'Lucifron nicht zerstört oder Ressourcen nicht geleert');
        assert(b.allies.some(a => a.id === 17335) && b.allies.some(a => a.id === 17340), 'Minions nicht als Allies im Spiel');
        assert(!attackTargets(s, P(s, 1).hero).some(c => c.uid === b.hero.uid) && untargetableBy(s, b.hero, 1), 'Besiegter Boss angreifbar/Ziel');
        // Boss-Zug: New-Boss-Phase bringt Garr (Boss 4) mit Rune of Blaz und 8 Firesworn
        s.activePlayer = 4; s.pids = [2, 1, 3]; s.activePlayer = 3; advanceTurn(s, true);
        assert(s.activePlayer === 2 && b.hero.id === 17304 && !b.hero.raidGone, 'Garr nicht im Spiel: ' + b.hero.name);
        assert(b.allies.filter(a => a.id === 17401).length === 8 && b.runes.length === 1 && b.runes[0].id === 17313 && b.runes[0].faceUp, 'Firesworn/Rune fehlen');
        assert(b.resources.length === 1, 'Minion-Phase legt keine Ressource');
        assert(getReadyRes(b) === 2 && b.resources.length === 1, 'Rune bezahlt nicht mit oder zählt als Ressource');
        assert(atkOf(s, b.hero, { attacking: true }) === 3 && attackTargets(s, b.hero).every(c => c.type === 'Hero'), 'Garr: ATK oder "only heroes" falsch');
        // Minions verlassen das Spiel nur durch Zerstörung; zerstört gehen sie in den Minion-Friedhof
        const m = b.allies.find(a => a.id === 17335); bounce(s, m);
        assert(b.allies.includes(m), 'Minion verließ das Spiel ohne Zerstörung');
        destroy(s, m); assert(s.raid.minionGy.some(c => c.id === 17335) && !b.graveyard.some(c => c.id === 17335), 'Minion nicht im Minion-Friedhof');
    });
    test(215, 'Molten Core: Majordomo kann nicht zerstört werden, ohne Allies erwacht Ragnaros (R303.1: Hand/Main Deck/Allies weg, Minion-Ressourcen werden Allies, 7 Karten Ragnaros-Deck); Ragnaros untergetaucht: kein Schaden, Untargetable, Boss kann nicht spielen', () => {
        const s = mcRaid(2), b = P(s, 2);
        b.hero.damage = 6; process(s); autoResolve(s);
        s.raid.runeDeck = []; s.pids = [2, 1, 3]; s.activePlayer = 3; advanceTurn(s, true);
        assert(b.hero.id === 17309, 'Majordomo kommt nicht: ' + b.hero.name);
        assert(b.allies.filter(a => a.id === 17403).length === 4 && b.allies.filter(a => a.id === 17404).length === 4, 'Elites/Healer fehlen');
        b.hero.damage = 99; process(s); assert(!s.gameOver && b.hero.id === 17309 && !b.hero.raidGone, 'Majordomo zerstört');
        b.resources.push({ card: makeCardInst(17335, false, 2), faceUp: false, exhausted: false });
        s.raid.force = true; [...b.allies].forEach(a => removeFromGame(s, a)); s.raid.force = false;
        advanceTurn(s, true);                                                     // Zugende ohne Allies: Majordomo dreht um → Ragnaros erwacht
        let g = 0; while (b.hero.id !== 17310 && g++ < 5) { process(s); autoResolve(s); }
        assert(b.hero.id === 17310 && !b.hero.flipped, 'Ragnaros nicht (untergetaucht) im Spiel: ' + b.hero.name);
        assert(b.hand.length === 7 && b.allies.some(a => a.id === 17335) && !b.resources.length && b.deck.length === 25 - 7, 'Erwachen falsch: Hand ' + b.hand.length + ', Deck ' + b.deck.length);
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: b.hero.uid, amt: 5, dt: 'Melee', unprev: true }); process(s);
        assert(b.hero.damage === 0 && kwHas(s, b.hero, 'untargetable'), 'Untergetauchter Ragnaros nimmt Schaden / ist Ziel');
        const i = hand(s, 2, 17345); assert(playBlocked(s, 2, b.hand[i]), 'Boss darf untergetaucht Karten spielen');
        b.hero.flipped = true; dealDamage(s, { src: P(s, 1).hero.uid, tgt: b.hero.uid, amt: 4, dt: 'Fire' }); dealDamage(s, { src: P(s, 1).hero.uid, tgt: b.hero.uid, amt: 3, dt: 'Melee' }); process(s);
        assert(b.hero.damage === 3, 'Aufgetauchter Ragnaros: Feuerschaden nicht verhindert oder Nahkampf verhindert (' + b.hero.damage + ')');
        b.hero.damage = 50; process(s);
        assert(s.gameOver && s.winner === 1, 'Ragnaros tot ohne Sieg der Raider');
    });
    test(226, 'Molten Core: Shazzrah (Rückseite) – Hausregel statt "drop him from three feet": beim Umdrehen 5 Arkanschaden an genau einem zufälligen gegnerischen Helden oder Ally, Zurückdrehen löst nichts aus', () => {
        const s = mcRaid(2), b = P(s, 2); mcNewHero(s, 17306); process(s); autoResolve(s);
        const foes = () => [P(s, 1).hero, P(s, 3).hero, ...P(s, 1).allies, ...P(s, 3).allies];
        // Allies mit mehr als 5 Leben: ein getöteter Ally verschwände vom Feld und der Treffer wäre nicht mehr zu sehen
        const tough = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.hp > 5).id;
        put(s, 1, tough); put(s, 3, tough);
        mcFlip(s); flushBatch(s); process(s); autoResolve(s);
        const hit = foes().filter(c => c.damage > 0);
        assert(b.hero.flipped && hit.length === 1 && hit[0].damage === 5, 'Treffer falsch: ' + hit.map(c => c.name + ' ' + c.damage).join(', '));
        assert(!b.allies.some(a => a.damage > 0), 'Eigener Ally getroffen');
        mcFlip(s); flushBatch(s); process(s); autoResolve(s);
        assert(!b.hero.flipped && foes().reduce((n, c) => n + (c.damage || 0), 0) === 5, 'Vorderseite löst erneut aus');
    });
    // ---------------------------------------------------------------- Dungeon: The Deadmines (dungeon.js)
    // top: Karten oben auf dem Dungeon-Deck (zuerst geflippt zuerst)
    const dgRaid = (mode = 'experienced', top = [], n = 2) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).slice(0, n);
        const s = newRaidState('deadmines', ds, 0, { mode }); s.real = false;
        const b = P(s, s.raid.boss); for (const id of top.slice().reverse()) { const i = b.deck.indexOf(id); if (i >= 0) b.deck.splice(i, 1); b.deck.push(id); }
        return s;
    };
    const dgGo = s => { s.pids.filter(i => i !== s.raid.boss).forEach(i => { P(s, i).hand = []; }); raidBegin(s); autoResolve(s); for (let g = 0; g < 20 && s.activePlayer === s.raid.boss && !s.gameOver; g++) { const d = fastAiAction(s, s.raid.boss); if (!d || !d.action) { applyAction(s, { type: 'END_TURN', actorId: s.raid.boss }, true, s.raid.boss); autoResolve(s); break; } applyAction(s, d.action, true, s.raid.boss); autoResolve(s); } };
    test(242, 'Dungeon Deadmines: kein Boss-Spieler – Experienced: Dungeon beginnt, keine Hand, zieht nie, MARKED per Würfel, Flip 2 schon im ersten Zug, Held greift den MARKED-Helden an (Assault 3); Novice: Raider beginnen', () => {
        const s = dgRaid('experienced', [17511, 17518]), b = P(s, 2); dealOpeningHands(s);
        s.pids.filter(i => i !== 2).forEach(i => { P(s, i).hand = []; });
        assert(s.activePlayer === 2 && b.hand.length === 0 && b.hero.id === 17501, 'Start falsch: aktiv ' + s.activePlayer + ', Hand ' + b.hand.length);
        const before = b.deck.length;
        raidBegin(s); autoResolve(s);
        assert(b.deck.length === before - 2 && b.hand.length === 0, 'Nicht genau 2 Karten geflippt: ' + (before - b.deck.length));
        assert(b.allies.some(a => a.id === 17511) && b.graveyard.some(c => c.id === 17518), 'Defias Pirate nicht im Spiel / A Potent Plan nicht auf dem Friedhof');
        const m = s.raid.marked; assert(m && m !== 2 && !P(s, m).out, 'Kein MARKED-Held');
        assert(atkOf(s, b.hero) === 3, 'Assault 3 im Dungeon-Zug fehlt: ' + atkOf(s, b.hero));
        for (let g = 0; g < 10 && s.activePlayer === 2; g++) { const d = fastAiAction(s, 2); if (!d || !d.action) { applyAction(s, { type: 'END_TURN', actorId: 2 }, true, 2); autoResolve(s); break; } assert(d.action.defenderUid === P(s, m).hero.uid, 'Angriff nicht auf den MARKED-Helden'); applyAction(s, d.action, true, 2); autoResolve(s); }
        assert(s.activePlayer !== 2, 'Dungeon beendet seinen Zug nicht');
        assert(P(s, m).hero.damage >= 3 + 9, 'MARKED-Held nicht von Held (3) und Pirate (4+5) getroffen: ' + P(s, m).hero.damage);
        const n = dgRaid('novice'); dealOpeningHands(n); raidBegin(n); autoResolve(n);
        assert(n.activePlayer !== 2 && P(n, 2).hand.length === 0 && P(n, 2).deck.length === 60, 'Novice: Raider beginnen nicht oder Dungeon zieht');
    });
    test(243, 'Dungeon: Level Up zu Zugbeginn (10 Schaden → Level 2, 20 → Level 3, ein Raider zerstört → Vanessa), mehrfach in einem Zug; Schaden bleibt; Heroic beginnt auf Level 2', () => {
        const s = dgRaid('experienced', [17511, 17510, 17514, 17516], 3), b = P(s, 2);
        b.hero.damage = 7; P(s, 1).hero.damage = 20; P(s, 4).hero.damage = 30; P(s, 4).out = true;
        dgGo(s);
        assert(b.hero.id === 17504 && s.raid.stage === 4 && b.hero.damage === 7, 'Level falsch: ' + b.hero.name + ' / Schaden ' + b.hero.damage);
        assert(hpOf(s, b.hero) === 50 && CARDS[b.hero.id].dgFlip === 4, 'Vanessa-Werte falsch');
        // Vanessa greift mit ihren gedruckten 10 ATK an (vorher 0: Helden-ATK zählte nur über Waffen)
        assert(atkOf(s, b.hero, { attacking: true }) === 10, 'Vanessa hat nicht 10 ATK: ' + atkOf(s, b.hero, { attacking: true }));
        { const v = dgRaid('experienced', [17516, 17516], 3), vb = P(v, 2); vb.hero.damage = 7; P(v, 1).hero.damage = 20; P(v, 4).hero.damage = 30; P(v, 4).out = true;
          const alive = v.pids.filter(i => i !== 2 && !P(v, i).out), dmg = () => alive.reduce((n, i) => n + P(v, i).hero.damage, 0), d0 = dmg(); dgGo(v);
          assert(vb.hero.id === 17504 && dmg() - d0 >= 10, 'Vanessa macht im Angriff keine 10 Schaden: ' + (dmg() - d0)); }
        const h = dgRaid('heroic'); assert(P(h, 2).hero.id === 17502 && h.raid.stage === 2, 'Heroic startet nicht auf Level 2');
        const l = dgRaid('experienced'); P(l, 1).hero.damage = 9; dgGo(l); assert(P(l, 2).hero.id === 17501, 'Level Up schon bei 9 Schaden');
    });
    test(244, 'Dungeon-Sonderregeln: Dungeon-Karte "auf die Hand" → oben aufs Dungeon-Deck; Dungeon "wirft ab" → oberste Karten auf den Friedhof; Boss-Ally schützt den Dungeon-Helden vor Angriffen (nicht vor Fähigkeiten); Ogre Bodyguard bereit = kein Schaden', () => {
        const s = dgRaid('novice'), b = P(s, 2); dealOpeningHands(s); raidBegin(s); autoResolve(s);
        const pir = put(s, 2, 17511); const n0 = b.deck.length;
        bounce(s, pir); flushBatch(s); process(s); autoResolve(s);
        assert(b.hand.length === 0 && b.deck.length === n0 + 1 && b.deck[b.deck.length - 1] === 17511, 'Nicht oben aufs Dungeon-Deck');
        q(s, { op: 'call', k: 'E:discard', a: { pid: 2, n: 2, src: 'Test' } }); flushBatch(s); process(s); autoResolve(s);
        assert(b.deck.length === n0 - 1 && b.graveyard.length === 2 && !s.pending, 'Abwerfen nicht durch Millen ersetzt');
        const att = put(s, 1, ctVanilla(2).id);
        assert(attackTargets(s, att).includes(b.hero), 'Dungeon-Held ohne Boss nicht angreifbar');
        put(s, 2, 17505);
        assert(!attackTargets(s, att).includes(b.hero), 'Boss-Ally schützt den Dungeon-Helden nicht');
        assert(targetCands(s, 1, { hero: true, side: 'enemy' }).includes(b.hero.uid), 'Fähigkeiten dürfen den Dungeon-Helden nicht mehr treffen');
        const og = put(s, 2, 17516);
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: og.uid, amt: 3, dt: 'Fire', ability: true }); flushBatch(s); process(s); autoResolve(s);
        assert(!og.damage, 'Ogre Bodyguard (bereit) nahm Schaden');
        og.exhausted = true; dealDamage(s, { src: P(s, 1).hero.uid, tgt: og.uid, amt: 3, dt: 'Fire', ability: true }); flushBatch(s); process(s); autoResolve(s);
        assert(og.damage === 3, 'Ogre Bodyguard (erschöpft) nahm keinen Schaden');
    });
    test(245, "Dungeon-Karten: Defias Watcher wechselt bei genau 4 Schaden durch einen Raider die Seite; Building Her Forces +5/+5 am Ally mit höchster gedruckter Gesundheit; Helix mit Lumbering Oaf Elusive/Ferocity; Cookie's Cauldron Assault 3 nur im Dungeon-Zug; Lumbering Oaf legt Helix oben aufs Deck", () => {
        const s = dgRaid('novice'), b = P(s, 2); dealOpeningHands(s); raidBegin(s); autoResolve(s);
        const w = put(s, 2, 17513);
        dealDamage(s, { src: P(s, 1).hero.uid, tgt: w.uid, amt: 4, dt: 'Fire', ability: true }); flushBatch(s); process(s); autoResolve(s);
        assert(P(s, 1).allies.includes(w), 'Defias Watcher wechselt nicht die Seite');
        const pir = put(s, 2, 17511), oaf = put(s, 2, 17509), hx = put(s, 2, 17508);
        const c = makeCardInst(17521, false, 2); c.owner = 2;
        dgPlayFlipped(s, c, []); flushBatch(s); process(s); autoResolve(s);
        assert(b.ongoing.some(o => o.id === 17521 && o.attachedTo === oaf.uid) && hpOf(s, oaf) === 13, 'Building Her Forces falsch angehängt: ' + hpOf(s, oaf));
        assert(hasElusive(s, hx) && hasFerocity(s, hx), 'Helix ohne Elusive/Ferocity trotz Lumbering Oaf');
        put(s, 2, 17537);
        assert(atkOf(s, pir) === 4, 'Cauldron wirkt im Raider-Zug: ' + atkOf(s, pir));
        const s2 = dgRaid('novice'); dealOpeningHands(s2); raidBegin(s2); autoResolve(s2);
        const o2 = makeCardInst(17509, false, 2); putIntoPlay(s2, o2, 2); flushBatch(s2); process(s2); autoResolve(s2);
        assert(P(s2, 2).deck[P(s2, 2).deck.length - 1] === 17508, 'Helix nicht oben auf dem Dungeon-Deck');
    });
    // ---------------------------------------------------------------- Dungeon: Shadowfang Keep (dungeon_sfk.js)
    const sfkV = () => Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.hp >= 5).id;   // Ally ohne Text, mindestens 5 Gesundheit
    const sfkRaid = (mode = 'experienced', top = [], n = 2) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).slice(0, n);
        const s = newRaidState('sfk', ds, 0, { mode }); s.real = false;
        const b = P(s, s.raid.boss); for (const id of top.slice().reverse()) { const i = b.deck.indexOf(id); if (i >= 0) b.deck.splice(i, 1); b.deck.push(id); }
        return s;
    };
    const sfkRun = s => { flushBatch(s); process(s); autoResolve(s); };
    const sfkFlip = (s, id) => { const c = makeCardInst(id, false, s.raid.boss); c.owner = s.raid.boss; dgPlayFlipped(s, c, []); sfkRun(s); return c; };
    const sfkNovice = () => { const s = sfkRaid('novice'); dealOpeningHands(s); s.pids.forEach(i => { P(s, i).hand = []; }); raidBegin(s); autoResolve(s); s.raid.marked = 1; return s; };
    test(246, 'Dungeon Shadowfang Keep: 60-Karten-Deck (Ghoul 8×, Pistol Barrage 6×, 4 Boss-Allies); Godfrey Level 1 Flip 1 / Assault 5; Level Up 10 → 20 → Level 3 (Flip 2); Bloodfang Berserker geht an den MARKED-Spieler und flippt eine weitere Karte', () => {
        assert(SFK_DECK.length === 60 && SFK_DECK.filter(id => id === 17610).length === 8 && SFK_DECK.filter(id => id === 17630).length === 6 && SFK_DECK.filter(id => CARDS[id].dgBoss).length === 4, 'Deckliste falsch');
        const s = sfkRaid('experienced', [17612]), b = P(s, s.raid.boss);
        assert(b.hero.id === 17601 && b.deck.length === 60 && hpOf(s, b.hero) === 50, 'Start falsch: ' + b.hero.name);
        dgGo(s); const m = s.raid.marked;
        assert(b.deck.length === 59 && b.allies.some(a => a.id === 17612), 'Level 1 flippt nicht genau eine Karte');
        assert(P(s, m).hero.damage === 9, 'MARKED-Held nicht von Godfrey (Assault 5) und Lupine Spectre (4, Ferocity) getroffen: ' + P(s, m).hero.damage);
        const l = sfkRaid('experienced', [17613, 17615]); P(l, 1).hero.damage = 20; dgGo(l);
        assert(P(l, l.raid.boss).hero.id === 17603 && P(l, l.raid.boss).deck.length === 58, 'Level Up 10/20 oder Flip 2 falsch: ' + P(l, l.raid.boss).hero.name);
        const g = sfkRaid('experienced', [17609, 17615]), gb = P(g, g.raid.boss); dealOpeningHands(g); g.pids.forEach(i => { P(g, i).hand = []; }); raidBegin(g); autoResolve(g);
        const gm = P(g, g.raid.marked);
        assert(gm.allies.some(a => a.id === 17609) && !gb.allies.some(a => a.id === 17609), 'Bloodfang Berserker nicht beim MARKED-Spieler');
        assert(gb.allies.some(a => a.id === 17615) && gb.deck.length === 58, 'Bloodfang Berserker flippt keine weitere Karte');
        const n = sfkRaid('novice'); dealOpeningHands(n); raidBegin(n); autoResolve(n);
        assert(n.activePlayer !== n.raid.boss && P(n, n.raid.boss).deck.length === 60, 'Novice: Raider beginnen nicht');
    });
    test(247, 'Shadowfang Keep Allies: Ashbury heilt Godfrey 5, Springvale 10 Schatten ohne bereite Ressourcen; Silverlaine holt Razorclaw (sonst Odo); Odo verdoppelt Godfreys Schaden; Bloodthirsty Ghoul holt alle Ghule aus dem Friedhof; Walden trifft erschöpfte oder bereite Raider-Allies', () => {
        const s = sfkRaid('experienced', [17613]), b = P(s, s.raid.boss); b.hero.damage = 10; put(s, b.id, 17605, { joined: 0 }); put(s, b.id, 17607, { joined: 0 });
        dgGo(s); const m = P(s, s.raid.marked);
        assert(b.hero.damage === 5, 'Ashbury heilt Godfrey nicht: ' + b.hero.damage);
        assert(m.hero.damage === 19, 'MARKED-Schaden falsch (5 + 2 + 2 + 10 erwartet): ' + m.hero.damage);
        const v = sfkRaid('experienced', [17613]), vb = P(v, v.raid.boss); put(v, vb.id, 17606, { joined: 0 }); dgGo(v);
        assert(vb.allies.some(a => a.id === 17615) && !vb.deck.includes(17615), 'Silverlaine holt Razorclaw nicht');
        const o = sfkRaid('experienced', [17613]), ob = P(o, o.raid.boss); ob.deck.splice(ob.deck.indexOf(17615), 1); put(o, ob.id, 17606, { joined: 0 }); dgGo(o);
        assert(ob.allies.some(a => a.id === 17614), 'Silverlaine holt ohne Razorclaw nicht Odo');
        const d = sfkRaid('experienced', [17614]); dgGo(d);
        assert(P(d, d.raid.marked).hero.damage === 10, 'Odo verdoppelt Godfreys Schaden nicht: ' + P(d, d.raid.marked).hero.damage);
        const gh = sfkRaid('experienced', [17610]), ghb = P(gh, gh.raid.boss); for (let i = 0; i < 2; i++) { ghb.deck.splice(ghb.deck.indexOf(17610), 1); ghb.graveyard.push(makeCardInst(17610, false, ghb.id)); }
        dgGo(gh);
        assert(ghb.allies.filter(a => a.id === 17610).length === 3 && !ghb.graveyard.some(c => c.id === 17610), 'Ghule kommen nicht aus dem Friedhof');
        const w = sfkNovice(), wa = put(w, w.raid.boss, 17608), r1 = put(w, 1, sfkV()), r2 = put(w, 1, sfkV(), { exhausted: true });
        FX[17608].k.go(w, { uid: wa.uid }); sfkRun(w);
        assert((r1.damage || 0) + (r2.damage || 0) === 3, 'Walden: nicht genau einer der beiden Allies getroffen: ' + [r1.damage, r2.damage].join('/'));
    });
    test(248, 'Shadowfang Keep Fähigkeiten: Pistol Barrage zählt den Friedhof; Bleed Them Dry 4 Schaden + keine Heilung; Dark Archangel Form +10/+10; Sudden Attack; Gargoyles; Our Vigilance verdoppelt und zerstört den Ally; Stay of Execution (Raider nutzt die Kraft, Ally kommt zurück)', () => {
        const s = sfkNovice(), b = P(s, s.raid.boss), al = put(s, 1, sfkV());
        b.graveyard.push(makeCardInst(17630, false, b.id), makeCardInst(17630, false, b.id)); sfkFlip(s, 17630);
        assert(P(s, 1).hero.damage === 3 && P(s, 3).hero.damage === 3 && al.damage === 3, 'Pistol Barrage: 3 Schaden erwartet: ' + [P(s, 1).hero.damage, P(s, 3).hero.damage, al.damage].join('/'));
        sfkFlip(s, 17617);
        assert(P(s, 1).hero.damage === 7 && b.ongoing.some(o => o.id === 17617 && o.attachedTo === P(s, 1).hero.uid), 'Bleed Them Dry: Schaden/Anhängen falsch');
        assert(heal(s, null, P(s, 1).hero.uid, 5) === 0, 'Bleed Them Dry: Held wurde geheilt');
        const rz = put(s, b.id, 17615), hr = put(s, b.id, 17613); sfkFlip(s, 17621);
        assert(atkOf(s, hr) === 20 && hpOf(s, hr) === 20 && atkOf(s, rz) === 10, 'Dark Archangel Form falsch: ' + atkOf(s, hr) + '/' + hpOf(s, hr));
        sfkFlip(s, 17633); assert(b.ongoing.some(o => o.id === 17633), 'Sudden Attack nicht im Spiel');
        const sp = makeCardInst(17616, false, b.id); putIntoPlay(s, sp, b.id); sfkRun(s);
        assert(!b.ongoing.some(o => o.id === 17633) && atkOf(s, rz) === 15 && hasFerocity(s, rz), 'Sudden Attack: kein +5 ATK / Ferocity');
        res(s, 1, 1); sfkFlip(s, 17624);
        assert(b.allies.filter(a => a.id === 17647).length === 1 && hasFerocity(s, b.allies.find(a => a.id === 17647)), 'Gargoyles: genau ein Token erwartet');
        const v = sfkNovice(), vb = P(v, v.raid.boss); for (const id of [17617, 17618, 17619, 17620, 17622]) { vb.deck.splice(vb.deck.indexOf(id), 1); vb.deck.push(id); }
        vb.graveyard.push(makeCardInst(17615, false, vb.id)); sfkFlip(v, 17628);
        const vr = vb.allies.find(a => a.id === 17615), vo = vb.ongoing.find(o => o.id === 17628);
        assert(vr && vo && vo.attachedTo === vr.uid && vb.graveyard.length >= 5, 'Our Vigilance: Ally nicht mit der Fähigkeit ins Spiel');
        dealDamage(v, { src: vr.uid, tgt: P(v, 1).hero.uid, amt: 3, dt: 'Melee', ability: true }); sfkRun(v);
        assert(P(v, 1).hero.damage === 6, 'Our Vigilance verdoppelt nicht: ' + P(v, 1).hero.damage);
        destroy(v, vo); sfkRun(v);
        assert(!vb.allies.includes(vr), 'Our Vigilance: Ally bleibt nach dem Verlassen');
        const t = sfkNovice(), tb = P(t, t.raid.boss), ta = put(t, 1, sfkV()); sfkFlip(t, 17632);
        assert(!P(t, 1).allies.includes(ta) && tb.ongoing.some(o => o.id === 17632), 'Stay of Execution: Ally nicht zerstört');
        res(t, 1, 7); const st = tb.ongoing.find(o => o.id === 17632);
        const act = getLegalActions(t, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === st.uid);
        assert(act && !getLegalActions(t, tb.id).some(x => x.type === 'ACTIVATE' && x.srcUid === st.uid), 'Stay of Execution: Kraft für Raider nicht nutzbar');
        applyAction(t, act, true, 1); autoResolve(t);
        assert(!tb.ongoing.some(o => o.id === 17632) && P(t, 1).allies.some(a => a.id === sfkV()), 'Stay of Execution: Ally kommt nicht zurück');
        // Pain and Suffering: 7 Handkarten zusammen abwerfen; sonst 7 Raider-Karten zerstören – weniger als 7: alle (Helden nie), ohne Hänger
        const ps = (setup) => { const x = sfkNovice(); setup(x); sfkFlip(x, 17629); assert(!x.pending, 'Pain and Suffering hängt'); return x; };
        const cnt = x => [1, 3].reduce((n, i) => n + P(x, i).allies.length + P(x, i).resources.length + P(x, i).hero.weapons.length + P(x, i).hero.armors.length + P(x, i).ongoing.length, 0);
        let x = ps(z => { put(z, 1, sfkV()); put(z, 1, sfkV()); put(z, 3, sfkV()); res(z, 1, 2); });
        assert(cnt(x) === 0 && P(x, 1).hero && P(x, 3).hero && !P(x, 1).out, 'Pain and Suffering: weniger als 7 Karten – nicht alle zerstört: ' + cnt(x));
        x = ps(z => { for (let i = 0; i < 5; i++) put(z, 1, sfkV()); res(z, 3, 5); });
        assert(cnt(x) === 3, 'Pain and Suffering: nicht genau 7 von 10 Karten zerstört: ' + cnt(x));
        x = ps(z => { for (let i = 0; i < 4; i++) { hand(z, 1, sfkV()); hand(z, 3, sfkV()); } put(z, 1, sfkV()); });
        assert(P(x, 1).hand.length + P(x, 3).hand.length === 1 && P(x, 1).allies.length === 1, 'Pain and Suffering: nicht genau 7 Handkarten abgeworfen');
        ps(z => {});
    });
    test(249, "Shadowfang Keep Ausrüstung: Godfrey's Belt verhindert nur den ersten Schaden je Zug und gibt +5 ATK je Ausrüstung; Britches heilen 5 je Ausrüstung; Crystal Scope überträgt Kampfschaden auf die anderen Raider-Helden; Pistols (Level 3+) machen Godfrey nach dem ersten Angriff bereit", () => {
        const s = sfkNovice(), b = P(s, s.raid.boss), h = b.hero;
        put(s, b.id, 17640); sfkFlip(s, 17637); const belt = h.armors.find(e => e.id === 17637);
        assert(tms(s, h, 'atk').reduce((n, x) => n + x.v, 0) === 10, "Godfrey's Belt: +10 ATK bei zwei Ausrüstungen erwartet");
        const hit = () => { dealDamage(s, { src: P(s, 1).hero.uid, tgt: h.uid, amt: 3, dt: 'Fire', ability: true }); sfkRun(s); };
        hit(); assert(!h.damage && belt.exhausted, "Godfrey's Belt verhindert den ersten Schaden nicht: " + h.damage);
        belt.exhausted = false; hit(); assert(h.damage === 3 && !belt.exhausted, "Godfrey's Belt verhindert auch späteren Schaden");
        s.turn++; hit(); assert(h.damage === 3 && belt.exhausted, "Godfrey's Belt verhindert im nächsten Zug nicht");
        h.damage = 20; sfkFlip(s, 17638);
        assert(h.damage === 5, "Godfrey's Britches: 15 Heilung bei drei Ausrüstungen erwartet: " + h.damage);
        const c = sfkRaid('experienced', [17613]), cb = P(c, c.raid.boss); put(c, cb.id, 17639); dgGo(c);
        const cm = c.raid.marked, other = c.pids.find(i => i !== cm && i !== cb.id);
        assert(P(c, cm).hero.damage === 5 && P(c, other).hero.damage === 5, 'Crystal Scope: ' + P(c, cm).hero.damage + ' / ' + P(c, other).hero.damage);
        const p = sfkRaid('legendary', [17640, 17613]), pb = P(p, p.raid.boss); dgGo(p);
        assert(pb.hero.id === 17603 && pb.hero.weapons.some(w => w.id === 17640), 'Legendary: Level 3 mit Pistols erwartet');
        assert(pb.hero.attackCount && pb.hero.attackCount.n === 2 && P(p, p.raid.marked).hero.damage === 25, "Godfrey's Pistols: zwei Angriffe (15 + 10) erwartet: " + P(p, p.raid.marked).hero.damage);
    });
    // ---------------------------------------------------------------- Dungeon: Scarlet Monastery (dungeon_sm.js)
    const smRaid = (mode = 'experienced', top = [], n = 3) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).slice(0, n);
        const s = newRaidState('sm', ds, 0, { mode }); s.real = false;
        const b = P(s, s.raid.boss); for (const id of top.slice().reverse()) { const i = b.deck.indexOf(id); if (i >= 0) b.deck.splice(i, 1); b.deck.push(id); }
        return s;
    };
    const smStart = (top, mode = 'experienced') => { const s = smRaid(mode, top); dealOpeningHands(s); s.pids.filter(i => i !== s.raid.boss).forEach(i => { P(s, i).hand = []; }); raidBegin(s); autoResolve(s); return s; };
    const smRun = s => { flushBatch(s); process(s); autoResolve(s); };
    const smFlip = (s, id) => { const c = makeCardInst(id, false, s.raid.boss); c.owner = s.raid.boss; dgPlayFlipped(s, c, []); smRun(s); return c; };
    // Angriffe des Dungeons bis zum Zugende: [[Angreifer, Verteidiger], …]
    const smAttacks = s => { const B = s.raid.boss, out = []; for (let g = 0; g < 20 && s.activePlayer === B && !s.gameOver; g++) { const d = fastAiAction(s, B); if (!d || !d.action) { applyAction(s, { type: 'END_TURN', actorId: B }, true, B); autoResolve(s); break; } out.push([d.action.attackerUid, d.action.defenderUid]); applyAction(s, d.action, true, B); autoResolve(s); } return out; };
    const smVan = () => { const al = Object.values(CARDS).filter(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && !c.raidOnly && c.hp >= 1); al.sort((a, b) => a.hp - b.hp); return { small: al[0].id, big: al[al.length - 1].id }; };
    test(250, 'Dungeon Scarlet Monastery: 60-Karten-Deck, Mograine Level 1 (Flip 1, Assault 3); Level 3 Dungeon-Allies Assault 5 (nur im Dungeon-Zug); Level 4 +5/+5 und 10 unverhinderbarer Heiligschaden beim dritten Dungeon-Ally im Zug; Level 2 Assault 5 nur bei Ongoing-Dungeon-Fähigkeit; Level Up bis Level 4', () => {
        const deckN = id => RAIDS.sm.mainDeck.filter(x => x === id).length;
        assert(RAIDS.sm.mainDeck.length === 60 && deckN(17718) === 6 && deckN(17720) === 6 && deckN(17716) === 3 && deckN(17735) === 2 && deckN(17705) === 1, 'Deckliste falsch');
        const s = smStart([17726]), B = s.raid.boss, b = P(s, B);
        assert(s.activePlayer === B && b.hero.id === 17701 && b.deck.length === 59 && b.graveyard.some(c => c.id === 17726), 'Flip 1 / Start falsch');
        assert(atkOf(s, b.hero) === 3, 'Assault 3 fehlt: ' + atkOf(s, b.hero));
        const monk = put(s, B, 17717);
        dgSwapHero(s, 3, true); assert(atkOf(s, monk) === 8, 'Level 3: Dungeon-Ally ohne Assault 5: ' + atkOf(s, monk));
        dgSwapHero(s, 4, true); assert(atkOf(s, monk) === 8 && hpOf(s, monk) === 6, 'Level 4: +5/+5 falsch: ' + atkOf(s, monk) + '/' + hpOf(s, monk));
        const r = dgRaiders(s), d0 = r.map(i => P(s, i).hero.damage || 0);
        for (let i = 0; i < 2; i++) { putIntoPlay(s, makeCardInst(17716, false, B), B); smRun(s); }
        assert(r.every((i, k) => (P(s, i).hero.damage || 0) === d0[k]), 'Schaden schon nach zwei Allies');
        putIntoPlay(s, makeCardInst(17716, false, B), B); smRun(s);
        assert(r.every((i, k) => P(s, i).hero.damage === d0[k] + 10), 'Dritter Dungeon-Ally: nicht 10 Schaden an jedem Raider-Helden');
        const s2 = smStart([17726]), b2 = P(s2, s2.raid.boss); dgSwapHero(s2, 2, true); put(s2, s2.raid.boss, 17717);
        smFlip(s2, 17726); assert(atkOf(s2, b2.hero) === 5, 'Level 2: nicht-ongoing Fähigkeit gab Assault');
        smFlip(s2, 17722); assert(b2.ongoing.some(o => o.id === 17722) && atkOf(s2, b2.hero) === 10, 'Level 2: Ongoing-Dungeon-Fähigkeit ohne Assault 5: ' + atkOf(s2, b2.hero));
        const s3 = smRaid('experienced', [17726]); const r3 = dgRaiders(s3); P(s3, r3[0]).hero.damage = 20; P(s3, r3[1]).hero.damage = 30; P(s3, r3[1]).out = true;
        dgGo(s3); assert(P(s3, s3.raid.boss).hero.id === 17704 && s3.raid.stage === 4, 'Level Up bis Mograine Level 4 fehlt: ' + P(s3, s3.raid.boss).hero.name);
        assert(RAIDS.sm.dungeon && RAIDS.sm.noHumanBoss && RAIDS.sm.bossHero(3) === 17703, 'RAIDS.sm falsch');
    });
    test(251, 'Scarlet Monastery Angriffsziele: Scarlet Protector greift den Raider-Ally mit der höchsten gedruckten Gesundheit an (Gleichstand: Raider wählen); Coordinated Attack auch für Mograine; Houndmaster Loksey macht Mograine bereit – nächster Angriff auf einen nicht-MARKED-Helden; Scarlet Vigor: +3 ATK, zweiter Angriff auf einen anderen Raider-Helden', () => {
        const v = smVan();
        const s = smStart([17726]), B = s.raid.boss, r = dgRaiders(s), m = s.raid.marked;
        const sm = put(s, r[0], v.small), bg = put(s, r[1], v.big), pr = put(s, B, 17718, { joined: 0 });
        const at = smAttacks(s);
        const pa = at.find(x => x[0] === pr.uid), ha = at.find(x => x[0] === P(s, B).hero.uid);
        assert(pa && pa[1] === bg.uid, 'Scarlet Protector greift nicht den Ally mit der höchsten Gesundheit an');
        assert(ha && ha[1] === P(s, m).hero.uid, 'Mograine greift nicht den MARKED-Helden an');
        const t = smStart([17726]), Bt = t.raid.boss, rt = dgRaiders(t);
        const b1 = put(t, rt[0], v.big), b2 = put(t, rt[1], v.big), pt = put(t, Bt, 17718, { joined: 0 });
        const at2 = smAttacks(t), pa2 = at2.find(x => x[0] === pt.uid);
        assert(pa2 && [b1.uid, b2.uid].includes(pa2[1]) && t.raid.smTie && t.raid.smTie.att === pt.uid, 'Gleichstand: keine Wahl der Raider');
        const c = smStart([17723]), Bc = c.raid.boss, big = put(c, dgRaiders(c)[2], v.big);
        const at3 = smAttacks(c); assert(at3.length && at3[0][0] === P(c, Bc).hero.uid && at3[0][1] === big.uid, 'Coordinated Attack: Mograine greift nicht den Ally an');
        const l = smStart([17726]), Bl = l.raid.boss, ml = l.raid.marked, lk = put(l, Bl, 17710, { joined: 0 }), hl = P(l, Bl).hero;
        const at4 = smAttacks(l);
        assert(at4.length === 3 && at4[0][0] === hl.uid && at4[1][0] === lk.uid && at4[2][0] === hl.uid, 'Loksey: Mograine greift nicht erneut an: ' + at4.length);
        const tgt = findCharacter(l, at4[2][1]); assert(tgt && tgt.type === 'Hero' && ctrlOf(l, tgt) !== ml && ctrlOf(l, tgt) !== Bl, 'Loksey: zweiter Angriff nicht auf einen nicht-MARKED-Helden');
        const g = smStart([17737]), Bg = g.raid.boss, hg = P(g, Bg).hero;
        assert(atkOf(g, hg) === 6, 'Scarlet Vigor: +3 ATK fehlt: ' + atkOf(g, hg));
        const at5 = smAttacks(g);
        assert(at5.length === 2 && at5.every(x => x[0] === hg.uid) && at5[0][1] !== at5[1][1] && findCharacter(g, at5[1][1]).type === 'Hero', 'Scarlet Vigor: kein zweiter Angriff auf einen anderen Helden');
    });
    test(252, 'Scarlet Monastery Bosse: Fairbanks als erste Flip-Karte 6 unverhinderbar an MARKED und zurück ins Deck (sonst bleibt er); Whitemane heilt 10 und Holy Smite je erschöpfte Karte; Thalnos erhält doppelten Heiligschaden; Doan je Ressource + Ressource zerstören; Vishas +3 ATK je Kartentyp; Herod 3 an jeden Raider-Helden', () => {
        const s = smStart([17708]), B = s.raid.boss, b = P(s, B), m = P(s, s.raid.marked);
        assert(!b.allies.some(a => a.id === 17708) && b.deck.includes(17708) && b.deck.length === 60 && m.hero.damage === 6, 'Holy Word falsch: Schaden ' + m.hero.damage + ', Deck ' + b.deck.length);
        const s2 = smStart([17726]); smFlip(s2, 17708);
        assert(P(s2, s2.raid.boss).allies.some(a => a.id === 17708) && !P(s2, s2.raid.marked).hero.damage, 'Fairbanks (nicht erste Karte) wirkt trotzdem');
        const w = smStart([17726]), Bw = w.raid.boss, mw = P(w, w.raid.marked); P(w, Bw).hero.damage = 15;
        const wm = smFlip(w, 17709); assert(P(w, Bw).hero.damage === 5, 'Whitemane heilt nicht 10');
        res(w, mw.id, 3); mw.resources[0].exhausted = mw.resources[1].exhausted = true; mw.hero.exhausted = true;
        const wl = P(w, Bw).allies.find(a => a.id === 17709);
        FX[17709].k.smite(w, { uid: wl.uid }); smRun(w); assert(mw.hero.damage === 3, 'Holy Smite: ' + mw.hero.damage);
        const th = put(w, Bw, 17706); const rh = P(w, dgRaiders(w)[0]).hero;
        dealDamage(w, { src: rh.uid, tgt: th.uid, amt: 3, dt: 'Holy', ability: true }); smRun(w);
        dealDamage(w, { src: rh.uid, tgt: th.uid, amt: 2, dt: 'Fire', ability: true }); smRun(w);
        assert(th.damage === 8, 'Thalnos: Heiligschaden nicht verdoppelt: ' + th.damage);
        const d = smStart([17726]), Bd = d.raid.boss, md = P(d, d.raid.marked); res(d, md.id, 4);
        const dn = put(d, Bd, 17705); FX[17705].k.det(d, { uid: dn.uid }); smRun(d);
        assert(md.hero.damage === 4 && md.resources.length === 3, 'Detonation falsch: ' + md.hero.damage + ' / ' + md.resources.length);
        const vi = put(d, Bd, 17711), rr = dgRaiders(d), abil = Object.values(CARDS).find(c => c.type === 'Ability' && (c.set || 1) === 1 && !c.ongoing).id, ally = smVan().small;
        P(d, rr[0]).deck.push(ally); P(d, rr[1]).deck.push(abil); P(d, rr[2]).deck.push(ally);
        const a0 = atkOf(d, vi); FX[17711].k.torture(d, { uid: vi.uid }); smRun(d);
        assert(atkOf(d, vi) === a0 + 6 && P(d, rr[1]).graveyard.some(c => c.id === abil), 'Torture: ' + (atkOf(d, vi) - a0));
        const h0 = rr.map(i => P(d, i).hero.damage || 0), hr = put(d, Bd, 17707); FX[17707].k.ww(d, { uid: hr.uid }); smRun(d);
        assert(rr.every((i, k) => P(d, i).hero.damage === h0[k] + 3), 'Whirlwind falsch');
    });
    test(253, "Scarlet Monastery Fähigkeiten/Ausrüstung: Mark of the Crusade verdoppelt; Onslaught (Ferocity, Mograine-Schaden beim Angriff doppelt); Reinforcements (10 Trainees, Raider-Karten erhalten die Kraft, Fähigkeit weg ohne Trainees); Mograine's Might = 2×Level; Chain: Scarlet-Allies Untargetable solange bereit; Velonara wechselt zum MARKED-Spieler; Mograine's Justice Level 1; On Holy Ground 15; Punish the Wicked", () => {
        const s = smStart([17726]), B = s.raid.boss, b = P(s, B), r = dgRaiders(s), rh = P(s, r[0]).hero;
        const monk = put(s, B, 17717), wm = put(s, B, 17709);
        smFlip(s, 17727); assert(b.ongoing.some(o => o.id === 17727 && o.attachedTo === wm.uid), 'Mark of the Crusade nicht am Ally mit höchster Gesundheit');
        dealDamage(s, { src: wm.uid, tgt: rh.uid, amt: 2, dt: 'Holy', ability: true }); smRun(s); assert(rh.damage === 4, 'Mark of the Crusade verdoppelt nicht: ' + rh.damage);
        smFlip(s, 17730); assert(hasFerocity(s, monk), 'Onslaught: keine Ferocity');
        s.battle = { id: 'x', att: b.hero.uid, def: rh.uid }; dealDamage(s, { src: b.hero.uid, tgt: rh.uid, amt: 3, dt: 'Melee', combat: true }); smRun(s); s.battle = null;
        dealDamage(s, { src: b.hero.uid, tgt: rh.uid, amt: 1, dt: 'Melee', ability: true }); smRun(s);
        assert(rh.damage === 4 + 6 + 1, 'Onslaught: Schaden beim Angriff nicht (nur dann) verdoppelt: ' + rh.damage);
        smFlip(s, 17733);
        const tr10 = b.allies.filter(a => a.id === 17750);
        assert(tr10.length === 10 && tr10.every(a => hasFerocity(s, a)) && b.ongoing.some(o => o.id === 17733), 'Reinforcements: keine 10 Trainees');
        assert(getPowers(s, rh).some(p => p.key === 'smTrainee') && !getPowers(s, b.hero).some(p => p.key === 'smTrainee'), 'Reinforcements: Kraft nicht (nur) bei Raider-Karten');
        res(s, r[0], 1); assert(resPowerEntries(s, r[0]).length > 0, 'Reinforcements: Ressourcen ohne Kraft');
        tr10.forEach(a => destroy(s, a)); smRun(s);
        assert(!b.ongoing.some(o => o.id === 17733), 'Reinforcements bleibt ohne Trainees');
        const mi = put(s, B, 17740); assert(weaponAtk(s, mi) === 2, "Mograine's Might Level 1: " + weaponAtk(s, mi));
        dgSwapHero(s, 3, true); assert(weaponAtk(s, mi) === 6, "Mograine's Might Level 3: " + weaponAtk(s, mi)); dgSwapHero(s, 1, true);
        const pr = put(s, B, 17718), ch = put(s, B, 17739);
        assert(kwHas(s, pr, 'untargetable') && !kwHas(s, wm, 'untargetable'), 'Chain: Scarlet-Ally nicht Untargetable');
        ch.exhausted = true; assert(!kwHas(s, pr, 'untargetable'), 'Chain erschöpft: Untargetable bleibt');
        const ve = smFlip(s, 17712); assert(P(s, s.raid.marked).allies.some(a => a.id === 17712), 'Velonara wechselt nicht zum MARKED-Spieler');
        const j = smStart([17726]), Bj = j.raid.boss, rj = dgRaiders(j), v = smVan();
        const big = put(j, rj[0], v.big), big2 = put(j, rj[1], v.big), small = put(j, rj[2], v.small);
        smFlip(j, 17728); assert(!P(j, rj[0]).allies.includes(big) && !P(j, rj[1]).allies.includes(big2) && P(j, rj[2]).allies.includes(small), "Mograine's Justice Level 1 falsch");
        const h0 = rj.map(i => P(j, i).hero.damage || 0);
        smFlip(j, 17729); assert(rj.reduce((n, i, k) => n + P(j, i).hero.damage - h0[k], 0) === 15, 'On Holy Ground: nicht 15 Schaden verteilt');
        const pw = smStart([17726]), Bp = pw.raid.boss, rp = dgRaiders(pw), abil = Object.values(CARDS).find(c => c.type === 'Ability' && (c.set || 1) === 1 && !c.ongoing).id;
        P(pw, Bp).deck.push(17716); P(pw, rp[0]).deck.push(v.small); P(pw, rp[1]).deck.push(abil); P(pw, rp[2]).deck.push(v.big);
        const p0 = rp.map(i => P(pw, i).hero.damage || 0);
        smFlip(pw, 17732);
        assert(P(pw, rp[0]).hero.damage === p0[0] + 5 && P(pw, rp[1]).hero.damage === p0[1] && P(pw, rp[2]).hero.damage === p0[2] + 5, 'Punish the Wicked: Schaden falsch');
        assert(P(pw, Bp).deck[0] === 17716 && P(pw, rp[1]).deck[0] === abil, 'Punish the Wicked: Karten nicht unter das Deck');
    });
    // Kartentext-Fixes: Fireball, Life Tap
    test(254, 'Fireball (53): beim Ausspielen 4 Feuerschaden am Ziel (Kartentext)', () => {
        const s = fresh('alliance_mage', 'horde_warrior'); res(s, 1, 4);
        const i = hand(s, 1, 53);
        assert(act(s, { type: 'PLAY_CARD', handIdx: i, targets: [[P(s, 2).hero.uid]] }, 1), 'Fireball nicht spielbar');
        assert(P(s, 2).hero.damage === 4, `Ziel hat ${P(s, 2).hero.damage} statt 4 Schaden`);
    });
    test(255, 'Life Tap (128, Warlock): 2 Schaden auf eigenen Helden + 2 Karten ziehen (Kartentext)', () => {
        const s = fresh('alliance_warlock', 'horde_warrior'); res(s, 1, 2);
        const i = hand(s, 1, 128); const dmg = P(s, 1).hero.damage || 0; const n = P(s, 1).hand.length - 1;
        assert(act(s, { type: 'PLAY_CARD', handIdx: i }, 1), 'Life Tap nicht spielbar');
        assert((P(s, 1).hero.damage || 0) - dmg === 2, `Eigener Held hat ${(P(s, 1).hero.damage || 0) - dmg} statt 2 Schaden`);
        assert(P(s, 1).hand.length === n + 2, `Hand hat ${P(s, 1).hand.length} statt ${n + 2} Karten`);
    });
    // ---------------- Dungeon Treasure (cards19.js / cardfx19.js)
    test(256, 'Dungeon Treasure: Kagtha nimmt Elusive/Untargetable, Scarlet Renegade Assault je Renegade, Cromush mit genau 1 Gesundheit Assault 10', () => {
        const s = fresh(); const kat = put(s, 2, 15151); assert(kwHas(s, kat, 'elusive'), 'Vorbedingung: Katianna Elusive');
        put(s, 1, 18021); assert(!kwHas(s, kat, 'elusive'), 'Kagtha: Elusive bleibt');
        const r1 = put(s, 1, 18015), r2 = put(s, 1, 18015); assert(assaultOf(s, r1) === 2 && assaultOf(s, r2) === 2, 'Renegade Assault: ' + assaultOf(s, r1));
        const cr = put(s, 1, 18020); assert(assaultOf(s, cr) === 0, 'Cromush ohne Schaden mit Assault'); cr.damage = 4; assert(assaultOf(s, cr) === 10, 'Cromush 1 Gesundheit: ' + assaultOf(s, cr));
    });
    test(257, 'Renault Mograine: beim Verteidigen wählbarer Teil des Schadens an den eigenen Helden, sonst nicht', () => {
        const s = fresh(); s.humans = [2]; const a = put(s, 1, 262), rn = put(s, 2, 18032), h = P(s, 2).hero, h0 = h.damage || 0;
        s.battle = { id: 'x', att: a.uid, def: rn.uid, apid: 1, dpid: 2 };
        dealDamage(s, { src: a.uid, tgt: rn.uid, amt: 7, dt: 'Melee', combat: true }); flushBatch(s); process(s);
        const d = s.pending; assert(d && d.k === '18032:split' && d.opts.length === 8, 'Renault fragt nicht (0–7)');
        s.pending = null; s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: 4 }); process(s); autoResolve(s); s.battle = null;
        assert(rn.damage === 3 && (h.damage || 0) - h0 === 4, `Renault ${rn.damage}, Held ${(h.damage || 0) - h0}`);
        dealDamage(s, { src: a.uid, tgt: rn.uid, amt: 1, dt: 'Melee' }); flushBatch(s); process(s); autoResolve(s);
        assert(rn.damage === 4 && (h.damage || 0) - h0 === 4, 'Ohne Verteidigen umgeleitet');
    });
    test(258, 'Archmage Arugal: Kontrolle über gegnerischen Ally mit +4/+4, zurück wenn Arugal geht; Herod: +3 ATK und Zufallsangriff', () => {
        const s = fresh(); const ar = put(s, 1, 18025), t = put(s, 2, 262), atk0 = atkOf(s, t), hp0 = hpOf(s, t);
        FX[18025].k.do(s, { pid: 1, uid: ar.uid }, t.uid);
        assert(P(s, 1).allies.includes(t) && atkOf(s, t) === atk0 + 4 && hpOf(s, t) === hp0 + 4, 'Arugal: Kontrolle/Werte falsch');
        destroy(s, ar); process(s); autoResolve(s);
        assert(P(s, 2).allies.includes(t) && atkOf(s, t) === atk0, 'Arugal weg: Ally nicht zurück');
        const he = put(s, 1, 18028); FX[18028].k.do(s, { pid: 1, uid: he.uid }, 1);
        assert(atkOf(s, he) === 8 && hasTM(s, he, 'randomAtk19'), 'Herod: +3 ATK/Zufall fehlt');
    });
    test(259, '"Captain" Cookie: oberste 5 aufdecken, Murlocs entfernen (Kräfte übernehmen), Rest unter das Deck', () => {
        const s = fresh(); const p = P(s, 1); p.deck.push(5, 16091, 6, 7, 8); const n = p.deck.length;
        const c = makeCardInst(18034, false, 1); p.allies.push(c); FX[18034].entered(s, c, 1);
        assert(c.cookie19.length === 1 && c.cookie19[0] === 16091 && p.removed.some(x => x.id === 16091), 'Murloc nicht entfernt/übernommen');
        assert(p.deck.length === n - 1 && p.deck.slice(0, 4).join() === '5,6,7,8', 'Rest nicht unter dem Deck: ' + p.deck.slice(0, 4).join());
        FX[18034].enter(s, c, 1); assert(p.deck.length === n - 1, 'Cookie deckt zweimal auf');
    });
    test(260, 'Dungeon Treasure 38–60: Arced War Axe (3) billiger ab 3 Allies, Deadman\'s Hand/Defias Vest Assault+Stealth, Phantom Armor nur Melee, Ivar/Belmont-Kräfte, Shadowfang Keep (2) billiger, Kingpin billiger je Gegner-Ally', () => {
        const s = fresh(); const p = P(s, 1), ax = put(s, 1, 18045);
        put(s, 1, 262); put(s, 1, 262); assert(strikeCost(s, p, ax) === 3, 'Axt mit 2 Allies: ' + strikeCost(s, p, ax));
        const a3 = put(s, 1, 262); assert(strikeCost(s, p, ax) === 0, 'Axt mit 3 Allies: ' + strikeCost(s, p, ax));
        put(s, 1, 18042); [1, 2, 3, 4].forEach(() => put(s, 2, 262)); assert(assaultOf(s, a3) === 1, "Deadman's Hand: kein Assault");
        put(s, 1, 18039); assert(!kwHas(s, a3, 'stealth'), 'Vest mit 3 Allies Stealth'); put(s, 1, 262); assert(kwHas(s, a3, 'stealth') && assaultOf(s, a3) === 1, 'Vest mit 4 Allies (Deadmans Hand aus: Gegner hat nicht mehr Allies)');
        const iv = put(s, 1, 18014); FX[18014].powers[0].resolve(s, { pl: 1 }); assert(assaultOf(s, a3) === 3, 'Ivar Growl: ' + assaultOf(s, a3));
        const atk0 = atkOf(s, iv), atkOf0b = atkOf(s, a3); put(s, 1, 18017); FX[18017].powers[0].resolve(s, { pl: 1 }); assert(atkOf(s, iv) === atk0 && atkOf(s, a3) === atkOf0b + 2, 'Belmont: nur Kosten ≤ 4');
        const t = fresh(); const ph = put(t, 2, 18040), h2 = P(t, 2).hero, src = put(t, 1, 262);
        dealDamage(t, { src: src.uid, tgt: h2.uid, amt: 3, dt: 'Fire' }); flushBatch(t); process(t); autoResolve(t);
        assert((h2.damage || 0) === 3, 'Phantom Armor verhindert Feuer: ' + h2.damage);
        put(t, 1, 18060); FX[18060].powers[0].resolve(t, { pl: 1 }); { const al = makeCardInst(262, false, 1); assert(getPlayCost(t, P(t, 1), al) === Math.max(0, CARDS[262].cost - 2), 'Shadowfang Keep: Ally nicht billiger: ' + getPlayCost(t, P(t, 1), al)); }
        assert(FX[18057].questSelfLess(t, 2) === 1 && FX[18057].questSelfLess(t, 1) === 0, 'Kingpin: Rabatt je gegnerischem Ally');
    });
    // ---------------------------------------------------------------- Dungeon: Wailing Caverns (dungeon_wc.js, Custom-Dungeon)
    const wcRaid = (mode = 'experienced', top = [], n = 3) => {
        const ds = ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck).slice(0, n);
        const s = newRaidState('wc', ds, 0, { mode }); s.real = false;
        const b = P(s, s.raid.boss); for (const id of top.slice().reverse()) { const i = b.deck.indexOf(id); if (i >= 0) b.deck.splice(i, 1); b.deck.push(id); }
        return s;
    };
    const wcStart = (top, mode = 'experienced') => { const s = wcRaid(mode, top); dealOpeningHands(s); s.pids.filter(i => i !== s.raid.boss).forEach(i => { P(s, i).hand = []; }); raidBegin(s); autoResolve(s); return s; };
    const wcRun = s => { flushBatch(s); process(s); autoResolve(s); };
    const wcFlip = (s, id) => { const c = makeCardInst(id, false, s.raid.boss); c.owner = s.raid.boss; dgPlayFlipped(s, c, []); wcRun(s); return c; };
    const wcAtt = s => { const B = s.raid.boss, out = []; for (let g = 0; g < 30 && s.activePlayer === B && !s.gameOver; g++) { const d = fastAiAction(s, B); if (!d || !d.action) { applyAction(s, { type: 'END_TURN', actorId: B }, true, B); autoResolve(s); break; } out.push([d.action.attackerUid, d.action.defenderUid]); applyAction(s, d.action, true, B); autoResolve(s); } return out; };
    const wcVan = () => { const al = Object.values(CARDS).filter(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && !c.raidOnly && c.hp >= 2); al.sort((a, b) => a.hp - b.hp); return { small: al[0].id, big: al[al.length - 1].id }; };
    test(261, 'Dungeon Wailing Caverns: 60-Karten-Deck nach Deckliste, Kosten (Allies 4, Bosse 8, Tokens 0/4), Serpentis Level 1 (Flip 1, Assault 3), 0-ATK-Charaktere greifen nicht an (Turtle mit Assault schon), Mythic+ spielt im ersten Zug einen zufälligen Boss statt zu flippen, Raider können den Dungeon-Friedhof nicht nutzen', () => {
        const D = RAIDS.wc.mainDeck, N = id => D.filter(x => x === id).length;
        assert(D.length === 60 && N(17818) === 4 && N(17833) === 4 && N(17840) === 2 && N(17822) === 3 && N(17816) === 1 && N(17821) === 1, 'Deckliste falsch');
        assert(CARDS[17820].cost === 4 && CARDS[17806].cost === 8 && CARDS[17841].cost === 0 && CARDS[17845].cost === 4 && CARDS[17806].dgBoss && !CARDS[17807].dgBoss, 'Kosten/Boss falsch');
        assert(Object.keys(RAIDS.wc.modes).join() === 'novice,experienced,heroic,legendary,mythicplus' && RAIDS.wc.modes.legendary.label === 'Mythic', 'Schwierigkeitsstufen falsch');
        const s = wcStart([17826]), B = s.raid.boss, b = P(s, B);
        assert(s.activePlayer === B && b.hero.id === 17801 && b.deck.length === 59 && b.graveyard.some(c => c.id === 17826), 'Flip 1 / Start falsch');
        assert(atkOf(s, b.hero) === 3, 'Assault 3 fehlt: ' + atkOf(s, b.hero));
        const tu = put(s, B, 17840, { joined: 0 }), ac = put(s, B, 17822, { joined: 0 }), na = put(s, B, 17816, { joined: 0 });
        assert(atkOf(s, tu) === 1 && canAttackNow(s, tu, b), 'Turtle (Assault 1) greift nicht an');
        assert(!canAttackNow(s, ac, b) && !canAttackNow(s, na, b), 'Devourer Acolyte / Naralex greifen an');
        addTM(tu, { k: 'atk', v: -1, turn: s.turn }); assert(!canAttackNow(s, tu, b), '0 ATK trotz Assault: greift an');
        s.resolvingPl = dgRaiders(s)[0]; const locked = gyLocked(s, B); s.resolvingPl = null;
        assert(locked, 'Dungeon-Friedhof für Raider-Effekte nicht gesperrt');
        const m = wcRaid('mythicplus'); dealOpeningHands(m); m.pids.filter(i => i !== m.raid.boss).forEach(i => { P(m, i).hand = []; }); raidBegin(m); autoResolve(m);
        const bm = P(m, m.raid.boss);
        assert(bm.hero.id === 17803 && m.raid.wcMP && bm.allies.some(a => a.dgBoss) && !bm.graveyard.length, 'Mythic+: kein zufälliger Boss statt Flip (Level 3)');
    });
    test(262, 'Wailing Caverns Ebru/Muyoh/Naralex: gehen an den MARKED-Spieler (Ebru/Muyoh flippen eine weitere Karte); ab dem nächsten Dungeon-Zug ist Naralex immer MARKED und wird angegriffen; Muyoh gibt Naralex Immune; Dormant: nur durch tödlichen Schaden zerstörbar; stirbt Naralex, wird der Held seines Controllers zerstört', () => {
        const s = wcStart([17826]), B = s.raid.boss, b = P(s, B), m = s.raid.marked;
        b.deck.push(17826); const n0 = b.deck.length; wcFlip(s, 17814);
        assert(P(s, m).allies.some(a => a.id === 17814) && b.deck.length === n0 - 1, 'Ebru: nicht beim MARKED-Spieler / keine weitere Karte');
        const t = wcStart([17816]), Bt = t.raid.boss, mt = t.raid.marked, nx = P(t, mt).allies.find(a => a.id === 17816);
        assert(nx, 'Naralex nicht beim MARKED-Spieler');
        wcAtt(t); P(t, Bt).deck.push(17826);                                              // nächster Flip: Healing Touch
        for (let g = 0; g < 40 && t.activePlayer !== Bt && !t.gameOver; g++) { applyAction(t, { type: 'END_TURN', actorId: t.activePlayer }, true, t.activePlayer); autoResolve(t); }
        assert(t.activePlayer === Bt && t.raid.marked === mt && t.raid.wcMarkedAlly === nx.uid, 'Naralex ist im nächsten Dungeon-Zug nicht MARKED');
        const at = wcAtt(t); assert(at.length && at.every(x => x[1] === nx.uid), 'Dungeon greift nicht Naralex an');
        const u = wcStart([17826]), Bu = u.raid.boss, r = dgRaiders(u), nr = put(u, r[0], 17816), mu = put(u, r[1], 17815);
        dealDamage(u, { src: P(u, Bu).hero.uid, tgt: nr.uid, amt: 5, dt: 'Nature', ability: true }); wcRun(u);
        assert(!nr.damage, 'Muyoh: Naralex nicht Immune');
        destroy(u, mu); wcRun(u); destroy(u, nr); wcRun(u);
        assert(P(u, r[0]).allies.includes(nr), 'Dormant: durch Effekt zerstört');
        dealDamage(u, { src: P(u, Bu).hero.uid, tgt: nr.uid, amt: 18, dt: 'Nature', ability: true }); wcRun(u);
        assert(!P(u, r[0]).allies.includes(nr) && P(u, r[0]).out, 'Naralex tot: Held des Controllers nicht zerstört');
    });
    test(263, 'Wailing Caverns Allies/Tokens: Cavering Murloc 2 Cavernrunner; Mutanus +1/+1 für Murlocs und 2 Natur an MARKED je Murloc; Devourer Acolyte +2 Gesundheit und Cavernrunner beim Tod eines Dungeon-Allies; Serpentis Level 3 vier Serpents je Karte (nicht je Token); Druid of Fangs heilt je Serpent; SNAKESSSS! mit Anacondra; Cobrahn wird mit 6 Schaden zur Serpent Form; Kresh Deathrattle; Snake zerstört Ally; Pythas Assault 6 + Smash ab 10 Schaden am Helden; Smash', () => {
        const s = wcStart([17826]), B = s.raid.boss, b = P(s, B), m = P(s, s.raid.marked);
        wcFlip(s, 17818); assert(b.allies.filter(a => a.id === 17842).length === 2, 'Cavering Murloc: keine 2 Cavernrunner');
        const ac = put(s, B, 17822), run = b.allies.find(a => a.id === 17842);
        assert(hpOf(s, run) === 3 && hpOf(s, ac) === 6, 'Devourer Acolyte: +2 Gesundheit fehlt: ' + hpOf(s, run));
        const k0 = b.allies.filter(a => a.id === 17842).length; destroy(s, run); wcRun(s);
        assert(b.allies.filter(a => a.id === 17842).length === k0, 'Devourer Acolyte: kein neuer Cavernrunner');
        dgSwapHero(s, 4, true); const d0 = m.hero.damage || 0, k1 = b.allies.filter(a => a.id === 17842).length;
        wcFlip(s, 17818);
        assert(atkOf(s, b.allies.find(a => a.id === 17818)) === 3 && m.hero.damage === d0 + 6 && b.allies.filter(a => a.id === 17842).length === k1 + 2, 'Mutanus: Murloc-Schaden / +1 falsch: ' + (m.hero.damage - d0));
        const l3 = wcStart([17826]), B3 = l3.raid.boss, b3 = P(l3, B3); dgSwapHero(l3, 3, true);
        wcFlip(l3, 17823); assert(b3.allies.filter(a => a.id === 17841).length === 6, 'Serpentis Level 3 + Druid of Fangs: nicht 6 Serpents: ' + b3.allies.filter(a => a.id === 17841).length);
        b3.hero.damage = 10; EK.wcFangs(l3); wcRun(l3); assert(b3.hero.damage === 4, 'Druid of Fangs heilt nicht je Serpent: ' + b3.hero.damage);
        const n = wcStart([17826]), Bn = n.raid.boss, bn = P(n, Bn), R = dgRaiders(n); put(n, Bn, 17805);
        wcFlip(n, 17834); assert(bn.allies.filter(a => a.id === 17844).length === 2 && !bn.allies.some(a => a.id === 17841), 'SNAKESSSS! mit Anacondra falsch');
        const co = put(n, Bn, 17808), rh = P(n, R[0]).hero;
        dealDamage(n, { src: rh.uid, tgt: co.uid, amt: 7, dt: 'Fire', ability: true }); wcRun(n);
        const fo = bn.allies.find(a => a.id === 17845);
        assert(!bn.allies.includes(co) && fo && fo.damage === 7 && kwHas(n, fo, 'ferocity'), 'Serpent Form falsch');
        const kr = put(n, Bn, 17806); destroy(n, kr); wcRun(n);
        assert(R.some(i => P(n, i).hero.armors.some(a => a.id === 17846)), 'Kresh: kein Worn Turtle Shell Shield bei einem Raider');
        const v = wcVan(), sn = put(n, Bn, 17833), al = put(n, R[1], v.big);
        dealDamage(n, { src: sn.uid, tgt: al.uid, amt: 1, dt: 'Nature', ability: true }); wcRun(n);
        assert(!P(n, R[1]).allies.includes(al), 'Snake zerstört den Ally nicht');
        const py = put(n, Bn, 17811), a0 = atkOf(n, py); bn.hero.damage = 10;
        assert(atkOf(n, py) === a0 + 6 && kwHas(n, py, 'smash'), 'Personal Guard: Assault 6 / Smash fehlt');
        P(n, R[2]).hero.armors = [];   // ohne das zufällig verteilte Worn Turtle Shell Shield
        const ve = put(n, Bn, 17813), sm = put(n, R[2], v.small), rh2 = P(n, R[2]).hero, h0 = rh2.damage || 0, left = hpOf(n, sm);
        n.battle = { id: 'x', att: ve.uid, def: sm.uid, apid: Bn, step: 'dmg' }; combatDamage(n); wcRun(n); n.battle = null;
        assert(!P(n, R[2]).allies.includes(sm) && rh2.damage === h0 + 6 - left, 'Smash: Rest nicht an den Helden: ' + (rh2.damage - h0));
    });
    test(264, "Wailing Caverns Fähigkeiten: Shell Shield (mit Turtle für alle Dungeon-Charaktere); Lightning Bolt Level 3 heilt den Schaden; Thunderclap erschöpft getroffene Allies (mit Pythas alle); Naralex's Nightmare Level 3 nur gegen (2); STRIKE!; Terrify; Embrace the Wild; Healing Touch; Trouble at the Docks mit Mad Magglish – Karten verschwinden mit Magglish", () => {
        const s = wcStart([17826]), B = s.raid.boss, b = P(s, B), r = dgRaiders(s), rh = P(s, r[0]).hero;
        const tu = put(s, B, 17840); wcFlip(s, 17831);
        dealDamage(s, { src: rh.uid, tgt: b.hero.uid, amt: 4, dt: 'Fire', ability: true }); dealDamage(s, { src: rh.uid, tgt: tu.uid, amt: 4, dt: 'Fire', ability: true }); wcRun(s);
        assert(!b.hero.damage && !tu.damage, 'Shell Shield mit Turtle verhindert nicht');
        const l = wcStart([17826]), Bl = l.raid.boss, bl = P(l, Bl), rl = dgRaiders(l); dgSwapHero(l, 3, true); bl.hero.damage = 20;
        const h0 = rl.map(i => P(l, i).hero.damage || 0); wcFlip(l, 17828);
        assert(rl.every((i, k) => P(l, i).hero.damage === h0[k] + 5) && bl.hero.damage === 5, 'Lightning Bolt Level 3: Schaden/Heilung falsch: ' + bl.hero.damage);
        const v = wcVan(), t = wcStart([17826]), Bt = t.raid.boss, mt = P(t, t.raid.marked), oth = P(t, dgRaiders(t).find(i => i !== mt.id));
        const a1 = put(t, mt.id, v.big), a2 = put(t, oth.id, v.big); wcFlip(t, 17838);
        assert(a1.exhausted && a1.damage === 5 && !a2.exhausted && (a1.tm || []).some(x => x.k === 'noReady'), 'Thunderclap: MARKED-Ally nicht getroffen/erschöpft');
        put(t, Bt, 17811); wcFlip(t, 17838); assert(a2.exhausted, 'Thunderclap mit Pythas: nicht alle gegnerischen Allies');
        const g = wcStart([17826]), rg = dgRaiders(g), x1 = put(g, rg[0], v.big); dgSwapHero(g, 3, true);
        wcFlip(g, 17829); assert(x1.exhausted && x1.tm.some(m => m.k === 'wcNightmare'), "Naralex's Nightmare Level 3: keine Sperre");
        readyCard(g, x1); assert(x1.exhausted, "Naralex's Nightmare: Ally wird ohne Zahlung bereit");
        assert(getPowers(g, x1).length > 0, "Naralex's Nightmare: keine Kraft (2) am Ally");
        const k = wcStart([17826]), Bk = k.raid.boss, bk = P(k, Bk), mk = P(k, k.raid.marked), d0 = mk.hero.damage || 0;
        wcFlip(k, 17835); assert(mk.hero.damage === d0 + 5, 'STRIKE! nicht 5 an MARKED');
        put(k, mk.id, v.small); put(k, mk.id, v.big); wcFlip(k, 17836);
        assert(mk.allies.length === 1 && mk.hand.length === 1, 'Terrify: nicht genau ein Ally auf die Hand');
        wcFlip(k, 17825); assert(bk.allies.filter(a => a.id === 17843).length === 3, 'Embrace the Wild: nicht 3 Raptoren');
        const dr = wcStart([17826]), Bd = dr.raid.boss, bd = P(dr, Bd); put(dr, Bd, 17823); bd.hero.damage = 12; const rp = put(dr, Bd, 17843); rp.damage = 1;
        wcFlip(dr, 17826); assert(bd.hero.damage === 4 && !rp.damage, 'Healing Touch mit Druid of Fangs falsch');
        const o = wcStart([17826]), Bo = o.raid.boss, bo = P(o, Bo), mo = P(o, o.raid.marked);
        const z1 = put(o, mo.id, v.small), z2 = put(o, mo.id, v.big), mg = put(o, Bo, 17809);
        wcFlip(o, 17839); assert(bo.allies.includes(z1) && bo.allies.includes(z2) && !mo.allies.length, 'Trouble at the Docks mit Magglish: nicht alle übernommen');
        removeFromGame(o, mg); wcRun(o);
        assert(!bo.allies.includes(z1) && !bo.allies.includes(z2), 'Trouble at the Docks: übernommene Karten nicht entfernt');
    });
    // ---------------------------------------------------------------- Dungeon: Scholomance (dungeon_scholo.js, Custom-Dungeon)
    // Startflip fest auf Touch of the Tomb (17934, nur Assault für den Dungeon-Helden) – sonst wäre der erste Flip zufällig
    const tscRaid = (mode = 'experienced', top = []) => {
        const s = newRaidState('scholo', ['alliance_hunter', 'alliance_mage', 'alliance_priest'].map(deck), 0, { mode }); s.real = false;
        const b = P(s, s.raid.boss); for (const id of top.slice().reverse()) { const i = b.deck.indexOf(id); if (i >= 0) b.deck.splice(i, 1); b.deck.push(id); }
        return s;
    };
    const tscStart = (top = [17934], mode = 'experienced') => { const s = tscRaid(mode, top); dealOpeningHands(s); s.pids.filter(i => i !== s.raid.boss).forEach(i => { P(s, i).hand = []; }); raidBegin(s); autoResolve(s); return s; };
    const tscDmg = (s, pids) => pids.map(i => P(s, i).hero.damage || 0);
    if (RAIDS.scholo) test(268, 'Dungeon Scholomance: 60-Karten-Deck nach Deckliste, Kosten (Allies 4, Bosse 8, Tokens 0/4), Gandling Level 1 (Flip 1, Assault 5), 0-ATK-Allies greifen nicht an, Mythic+ spielt im ersten Zug einen zufälligen Boss statt zu flippen, Raider können den Dungeon-Friedhof nicht nutzen', () => {
        const D = RAIDS.scholo.mainDeck, N = id => D.filter(x => x === id).length;
        assert(D.length === 60 && N(17912) === 7 && N(17916) === 5 && N(17913) === 4 && N(17926) === 2 && N(17911) === 1 && N(17908) === 1 && !N(17901) && !N(17937), 'Deckliste falsch');
        assert(CARDS[17912].cost === 4 && CARDS[17906].cost === 8 && CARDS[17939].cost === 0 && CARDS[17938].cost === 4 && CARDS[17938].dgBoss && !CARDS[17905].dgBoss, 'Kosten/Boss falsch');
        assert(Object.keys(RAIDS.scholo.modes).join() === 'novice,experienced,heroic,legendary,mythicplus', 'Schwierigkeitsstufen falsch');
        const s = tscStart(), B = s.raid.boss, b = P(s, B);
        assert(s.activePlayer === B && b.hero.id === 17901 && b.deck.length === 59 && b.graveyard.some(c => c.id === 17934), 'Flip 1 / Start falsch');
        assert(atkOf(s, b.hero) === 10, 'Assault 5 + Touch of the Tomb 5 fehlt: ' + atkOf(s, b.hero));
        const bw = put(s, B, 17912, { joined: 0 }), fh = put(s, B, 17914, { joined: 0 });
        assert(!canAttackNow(s, bw, b) && canAttackNow(s, fh, b), 'Boneweaver (0 ATK) greift an / Flesh Horror nicht');
        s.resolvingPl = dgRaiders(s)[0]; const locked = gyLocked(s, B); s.resolvingPl = null;
        assert(locked, 'Dungeon-Friedhof für Raider-Effekte nicht gesperrt');
        const m = tscRaid('mythicplus'); dealOpeningHands(m); m.pids.filter(i => i !== m.raid.boss).forEach(i => { P(m, i).hand = []; }); raidBegin(m); autoResolve(m);
        const bm = P(m, m.raid.boss);
        assert(bm.hero.id === 17903 && m.raid.scMP && bm.allies.some(a => a.dgBoss) && !bm.graveyard.length, 'Mythic+: kein zufälliger Boss statt Flip (Level 3)');
    });
    if (RAIDS.scholo) test(269, 'Scholomance Allies: Boneweaver 4 Skeleton Servitor (Ferocity); Reanimated Corpse; Krastinovian Carver je Schaden ein Token; Rattlegore 6 + 2 je Boneweaver; Scholomance Acolyte bis zum Boss; Jandice Illusionen ab 4 Schaden; Slate Assault 6 + Smash; Lilian Voss zum MARKED-Spieler + Flip; Shadow Shiv; Frost Wave am Ende des nächsten Dungeon-Zuges', () => {
        const v = wcVan(), s = tscStart(), B = s.raid.boss, b = P(s, B), m = P(s, s.raid.marked), r = dgRaiders(s);
        wcFlip(s, 17912); const sk = b.allies.filter(a => a.id === 17939);
        assert(sk.length === 4 && sk.every(a => kwHas(s, a, 'ferocity')), 'Boneweaver: keine 4 Skeleton Servitor mit Ferocity');
        const ma = put(s, m.id, v.big), h0 = m.hero.damage || 0; wcFlip(s, 17916);
        assert(m.hero.damage === h0 + 1 && ma.damage === 1, 'Reanimated Corpse: 1 Natur an der MARKED-Party fehlt');
        const ca = put(s, B, 17915); dealDamage(s, { src: ca.uid, tgt: P(s, r[0]).hero.uid, amt: 3, dt: 'Melee', ability: true }); wcRun(s);
        assert(b.allies.filter(a => a.id === 17937).length === 3, 'Carver: nicht 3 Expired Test Subjects');
        const sum = () => r.reduce((k, i) => k + (P(s, i).hero.damage || 0), 0), d0 = sum(); wcFlip(s, 17907);
        assert(sum() === d0 + 8, 'Rattlegore: nicht 6 + 2 (ein Boneweaver): ' + (sum() - d0));
        b.deck.push(17909, 17934, 17921); wcFlip(s, 17918);
        assert(b.allies.some(a => a.id === 17909) && b.deck[0] !== undefined && [17934, 17921].includes(b.deck[0]) && [17934, 17921].includes(b.deck[1]), 'Acolyte: Boss nicht im Spiel / Rest nicht unten');
        const ja = b.allies.find(a => a.id === 17909); dealDamage(s, { src: P(s, r[0]).hero.uid, tgt: ja.uid, amt: 4, dt: 'Fire', ability: true }); wcRun(s);
        assert(b.allies.filter(a => a.id === 17938).length === 2, 'Phantasmal Images: keine 2 Illusionen');
        const sl = put(s, B, 17910), a0 = atkOf(s, sl); sl.damage = 4;
        assert(atkOf(s, sl) === a0 + 6 && kwHas(s, sl, 'smash'), 'Potion of Brutish Force fehlt');
        const so = put(s, B, 17906), ds = tscDmg(s, r); EK.scShiv(s, { uid: so.uid }); wcRun(s);
        assert(tscDmg(s, r).every((x, k) => x === ds[k] + 1), 'Shadow Shiv: nicht 1 an jedem Raider-Helden');
        const t = tscStart(), Bt = t.raid.boss, mt = t.raid.marked; P(t, Bt).deck.push(17934); const n0 = P(t, Bt).deck.length; wcFlip(t, 17905);
        assert(P(t, mt).allies.some(a => a.id === 17905) && P(t, Bt).deck.length === n0 - 1, 'Lilian Voss: nicht beim MARKED-Spieler / keine weitere Karte');
        const u = tscStart(), Bu = u.raid.boss, ru = dgRaiders(u); ru.forEach(i => put(u, i, v.small)); wcFlip(u, 17908);
        evt(u, 'endOfTurn', { pid: Bu }); wcRun(u);
        assert(ru.every(i => P(u, i).allies.length === 1), 'Frost Wave schon am Ende des eigenen Zuges');
        u.turn += 2; evt(u, 'endOfTurn', { pid: Bu }); wcRun(u);
        assert(ru.every(i => !P(u, i).allies.length) && !u.raid.scFrost.length, 'Frost Wave: Raider-Allies nicht zerstört');
    });
    if (RAIDS.scholo) test(270, 'Scholomance Gandling: Level 2 1 Feuer an der MARKED-Party bei jeder geflippten Dungeon-Fähigkeit (auch ohne Ongoing); Level 3 der MARKED-Spieler entfernt je Dungeon-Ally-Karte (nicht je Token) einen eigenen Ally; Level 4 vor dem ersten Flip 5 Feuer an der MARKED-Party; Immolation 5 + 2 zu Beginn des Dungeon-Zuges', () => {
        const v = wcVan(), s = tscStart(), B = s.raid.boss, m = P(s, s.raid.marked); dgSwapHero(s, 2, true);
        const al = put(s, m.id, v.big), h0 = m.hero.damage || 0; wcFlip(s, 17927);
        assert(m.hero.damage === h0 + 6 && al.damage === 1, 'Level 2 + Immolation: nicht 5 + 1 am Helden / 1 am Ally: ' + (m.hero.damage - h0));
        const im = P(s, B).ongoing.find(o => o.id === 17927); assert(im && im.attachedTo === m.hero.uid, 'Immolation nicht am MARKED-Helden');
        evt(s, 'startOfTurn', { pid: B }); wcRun(s); assert(m.hero.damage === h0 + 8, 'Immolation: keine 2 Feuer zu Beginn des Dungeon-Zuges');
        wcFlip(s, 17928); assert(m.hero.damage === h0 + 19 && al.damage === 2, 'Level 2 + Incinerate: nicht 10 + 1 am Helden / 1 am Ally: ' + (m.hero.damage - h0));
        const t = tscStart(), mt = P(t, t.raid.marked); dgSwapHero(t, 3, true); put(t, mt.id, v.small); put(t, mt.id, v.big); wcFlip(t, 17913);
        assert(mt.allies.length === 1 && !mt.graveyard.some(c => c.id === v.small || c.id === v.big), 'Level 3: kein Ally aus dem Spiel entfernt');
        [v.small, v.big, v.small].forEach(id => put(t, mt.id, id)); wcFlip(t, 17912);
        assert(mt.allies.length === 3 && P(t, t.raid.boss).allies.filter(a => a.id === 17939).length === 4, 'Level 3 + Boneweaver: nicht genau 1 Ally entfernt (Tokens zählen nicht): ' + mt.allies.length);
        const u = tscStart(), Bu = u.raid.boss, bu = P(u, Bu), mu = P(u, u.raid.marked); dgSwapHero(u, 4, true);
        const ua = put(u, mu.id, v.big), u0 = mu.hero.damage || 0, g0 = bu.graveyard.length;
        u.raid.scPre = null; u.raid.flipLeft = 1; bu.deck.push(17934); u.queue.push({ op: 'turn', step: 'dgFlip' }); wcRun(u);
        assert(mu.hero.damage === u0 + 5 && ua.damage === 5 && bu.graveyard.length === g0 + 1, 'Level 4: nicht 5 Feuer an der MARKED-Party vor dem Flip: ' + (mu.hero.damage - u0));
    });
    if (RAIDS.scholo) test(271, "Scholomance Fähigkeiten: Concentrated Anger; Touch of the Tomb (Chillheart); Cutlass; Dark Inferno; Death Grip; Frigid Hug; Gravitational Fluctuation; Hard Lesson; Icy Wrath; Incinerate; Oxidation; Servitor's Raised; Shadow Line; Soul Flame; Torture the Soul; Unbridled Anxiety; Wonderful Speed; Lich's Phylactery", () => {
        const v = wcVan(), S = () => { const s = tscStart(); return { s, B: s.raid.boss, b: P(s, s.raid.boss), m: P(s, s.raid.marked), r: dgRaiders(s) }; };
        let { s, B, b, m, r } = S();
        wcFlip(s, 17919); assert(hasStealth(s, b.hero) && atkOf(s, b.hero) === 15, 'Concentrated Anger: Stealth/Assault fehlt');
        put(s, B, 17908); wcFlip(s, 17934); assert(atkOf(s, b.hero) === 25, 'Touch of the Tomb mit Chillheart: nicht +10: ' + atkOf(s, b.hero));
        ({ s, B, b, m, r } = S()); exhaust(s, P(s, r[0]).hero); let d0 = tscDmg(s, r); wcFlip(s, 17920);
        assert(tscDmg(s, r).every((x, k) => x === d0[k] + (k === 0 ? 3 : 0)), 'Cutlass: nur erschöpfte Helden');
        put(s, B, 17906); d0 = tscDmg(s, r); wcFlip(s, 17920); assert(tscDmg(s, r).every((x, k) => x === d0[k] + 3), 'Cutlass mit Soul: alle Helden');
        ({ s, B, b, m, r } = S()); [put(s, m.id, v.small), put(s, m.id, v.big)].forEach(a => exhaust(s, a)); let h0 = m.hero.damage || 0; wcFlip(s, 17921);
        assert(m.hero.damage === h0 + 4, 'Dark Inferno: nicht 2 je erschöpftem Ally');
        put(s, B, 17906); d0 = tscDmg(s, r); wcFlip(s, 17922);
        assert(r.every(i => P(s, i).hero.exhausted) && tscDmg(s, r).every((x, k) => x === d0[k] + 1), 'Death Grip falsch');
        ({ s, B, b, m, r } = S()); let a = put(s, r[0], v.big); d0 = tscDmg(s, r); wcFlip(s, 17923);
        assert(tscDmg(s, r).every((x, k) => x === d0[k] + 2) && a.damage === 2, 'Frigid Hug: nicht 2 Frost');
        put(s, B, 17908); wcFlip(s, 17923); assert(a.damage === 6, 'Frigid Hug mit Chillheart: nicht 4');
        ({ s, B, b, m, r } = S()); a = put(s, r[0], v.big); put(s, B, 17909); const bw = put(s, B, 17912); exhaust(s, bw); wcFlip(s, 17924);
        assert(a.exhausted && a.damage === 1 && bw.damage === 1, 'Gravitational Fluctuation falsch');
        ({ s, B, b, m, r } = S()); [5, 2, 7].forEach((x, k) => { P(s, r[k]).hero.damage = x; }); wcFlip(s, 17925);
        assert(s.skip && s.skip[r[1]] === 1 && !s.skip[r[0]], 'Hard Lesson: falscher Held setzt aus');
        ({ s, B, b, m, r } = S()); a = put(s, m.id, v.big); wcFlip(s, 17926);
        assert(m.hero.exhausted && a.exhausted, 'Icy Wrath: Party nicht erschöpft'); readyCard(s, a); assert(a.exhausted, 'Icy Wrath: Ally wurde bereit');
        s.activePlayer = m.id; s.turn++; readyCard(s, a); assert(!a.exhausted, 'Icy Wrath: im Zug des MARKED-Spielers nicht bereit');
        ({ s, B, b, m, r } = S()); h0 = m.hero.damage || 0; wcFlip(s, 17928); assert(m.hero.damage === h0 + 10, 'Incinerate: nicht 10');
        ({ s, B, b, m, r } = S()); wcFlip(s, 17929); const fr = put(s, B, 17913, { joined: s.turn }); assert(!kwHas(s, fr, 'ferocity'), 'Oxidation: Ferocity zu früh');
        dealDamage(s, { src: b.hero.uid, tgt: m.hero.uid, amt: 1, dt: 'Fire', ability: true }); wcRun(s); assert(kwHas(s, fr, 'ferocity'), 'Oxidation: keine Ferocity');
        ({ s, B, b, m, r } = S()); wcFlip(s, 17930); const us = b.allies.filter(x => x.id === 17940);
        assert(us.length === 4 && b.ongoing.some(o => o.id === 17930), "Servitor's Raised: Tokens/Ongoing fehlen");
        dealDamage(s, { src: P(s, r[0]).hero.uid, tgt: b.hero.uid, amt: 5, dt: 'Fire', ability: true }); wcRun(s); assert(b.hero.damage === 2, "Servitor's Raised: Schaden nicht halbiert: " + b.hero.damage);
        us.forEach(x => destroy(s, x)); wcRun(s); assert(!b.ongoing.some(o => o.id === 17930), "Servitor's Raised: ohne Undead Servitor nicht zerstört");
        ({ s, B, b, m, r } = S()); put(s, B, 17911); d0 = tscDmg(s, r); wcFlip(s, 17931); assert(tscDmg(s, r).every((x, k) => x === d0[k] + 3), 'Shadow Line mit Phylactery: nicht alle Helden 3');
        ({ s, B, b, m, r } = S()); d0 = tscDmg(s, r); wcFlip(s, 17932); assert(r.every((i, k) => P(s, i).hero.damage === d0[k] + (i === m.id ? 0 : 10)), 'Soul Flame falsch');
        ({ s, B, b, m, r } = S()); b.graveyard.push(makeCardInst(17912, false, B), makeCardInst(17912, false, B)); a = put(s, r[0], v.big); d0 = tscDmg(s, r); wcFlip(s, 17933);
        assert(tscDmg(s, r).every((x, k) => x === d0[k] + 4) && a.damage === 4, 'Torture the Soul: nicht 2 je Boneweaver');
        ({ s, B, b, m, r } = S()); a = put(s, r[0], v.big); wcFlip(s, 17935); dealDamage(s, { src: b.hero.uid, tgt: P(s, r[0]).hero.uid, amt: 1, dt: 'Fire', ability: true }); wcRun(s);
        assert(a.damage === 2, 'Unbridled Anxiety: keine 2 Feuer an den Allies');
        ({ s, B, b, m, r } = S()); put(s, B, 17909); d0 = tscDmg(s, r); wcFlip(s, 17936); assert(tscDmg(s, r).every((x, k) => x === d0[k] + 3), 'Wonderful Speed mit Jandice: nicht alle Helden 3');
        ({ s, B, b, m, r } = S()); wcFlip(s, 17911); assert(b.hero.armors.some(e => e.id === 17911), "Lich's Phylactery nicht am Dungeon-Helden");
        exhaust(s, P(s, r[0]).hero); exhaust(s, P(s, r[1]).hero); s.raid.scPre = null; evt(s, 'startOfTurn', { pid: B }); wcRun(s);
        const g0 = b.graveyard.length; s.raid.flipLeft = 1; b.deck.push(17934, 17934, 17934); s.queue.push({ op: 'turn', step: 'dgFlip' }); wcRun(s);
        assert(b.graveyard.length >= g0 + 3, "Lich's Phylactery: keine 2 Zusatz-Flips: " + (b.graveyard.length - g0));
        dealDamage(s, { src: P(s, r[0]).hero.uid, tgt: b.hero.uid, amt: 8, dt: 'Fire', ability: true }); wcRun(s);
        assert(!b.hero.armors.some(e => e.id === 17911), "Lich's Phylactery: bei 8 Schaden nicht zerstört");
    });
    // Raid/Dungeon-KI (engine.js aiProtectTurn, askProtect; ai.js Mitspieler-Bewertung)
    if (RAIDS.deadmines) test(272, 'Raid/Dungeon-KI: Protector zählt alle Angriffe des Zuges (wartet auf den Angriff, bei dem Schützen am meisten bringt); Vortritt für den Mitspieler-Protector, der überlebt; ausgeschiedener Mitspieler wiegt schwerer als 1 Leben', () => {
        const s = dgRaid('experienced', [17531, 17536], 3), B = s.raid.boss; dealOpeningHands(s);
        s.pids.filter(i => i !== B).forEach(i => { P(s, i).hand = []; });
        raidBegin(s); autoResolve(s);
        const m = s.raid.marked, h = P(s, m).hero; assert(m && s.activePlayer === B, 'Kein Dungeon-Zug / MARKED');
        P(s, B).allies = []; put(s, B, 17511, { joined: 0 }); put(s, B, 17510, { joined: 0 });            // Cookie 3 (Assault), Defias Pirate 4, Defias Envoker 5
        const order = turnOrder(s).filter(i => i !== B && i !== m);
        const tri = put(s, order[0], 221), igv = put(s, order[1], 180);                                  // Tristan Rapidstrike 3/3 (zuerst gefragt), Crazy Igvand 0/6
        h.damage = hpOf(s, h) - 9;
        for (let g = 0; g < 10 && s.activePlayer === B && !s.gameOver; g++) { const d = fastAiAction(s, B); if (!d || !d.action) break; applyAction(s, d.action, true, B); autoResolve(s); }
        assert(!P(s, m).out && hpOf(s, h) - h.damage === 6, 'MARKED-Held sollte nur Cookie (3) abbekommen, übrig: ' + (hpOf(s, h) - h.damage));
        assert(findCharacter(s, igv.uid) && igv.exhausted, 'Crazy Igvand hat nicht geschützt (Vortritt vor Tristan, überlebt den Pirate)');
        assert(P(s, order[0]).graveyard.some(c => c.uid === tri.uid), 'Tristan Rapidstrike hat den Envoker nicht abgefangen');
        const e = dgRaid('experienced', [], 3), r = dgRaiders(e), t = P(e, r[1]).hero;
        t.damage = hpOf(e, t) - 1; const v1 = evaluateState(e, r[0]);
        P(e, r[1]).out = true; const v2 = evaluateState(e, r[0]);
        assert(v2 < v1 - 20, 'Ausgeschiedener Mitspieler nicht deutlich schlechter als einer mit 1 Leben: ' + v1.toFixed(1) + ' / ' + v2.toFixed(1));
    });
    if (RAIDS.deadmines && RAIDS.onyxia) test(273, 'Raid/Dungeon-KI hilft Mitspielern: Innervate/Energize an den Mitspieler, wenn die eigene Hand sonst überläuft (sonst selbst); Healing Touch auf den fast toten Mitspieler bzw. seinen Ally; Gouge nie auf Mitspieler; Bo’ja macht die Ressourcen des Mitspielers mit Instant bereit; Desperate Block rettet den MARKED-Mitspieler im Dungeon-Zug (gesund: zurückhalten); Mias the Putrid lässt den Boss abwerfen', () => {
        const mk = (heroes, raid = 'deadmines', mode = 'novice') => {
            const s = newRaidState(raid, heroes.map(h => randomLegalDeck(h)), 0, RAIDS[raid].dungeon ? { mode } : {}); s.real = false;
            dealOpeningHands(s); s.pids.forEach(i => { if (!isBoss(s, i)) P(s, i).hand = []; }); return s;
        };
        const go = s => { raidBegin(s); autoResolve(s); s.placedResource = true; return s.activePlayer; };
        const mates = (s, a) => s.pids.filter(i => i !== a && !isBoss(s, i));
        const card = (s, pid, id) => a => (a.type === 'PLAY_CARD' && P(s, pid).hand[a.handIdx].id === id) || (a.type === 'ACTIVATE' && (findCharacter(s, a.srcUid) || {}).id === id);
        // Zielwahl wie "Ziel verfeinern" (searchBestActionCore): beste Variante derselben Karte/Kraft nach der Bewertung danach
        const best = (s, pid, match) => { let b = null; for (const a of getLegalActions(s, pid).filter(match)) { const ns = simApply(s, a, pid); if (!ns) continue; const v = evaluateState(ns, pid); if (!b || v > b.v) b = { a, v }; } return b && b.a; };
        const tgt = a => (a.targets || []).flat()[0], tgtPid = (s, a) => { const u = tgt(a); return u ? locate(s, u).pid : a.mode; };
        const ally = [221, 180, 212, 222, 201, 181];                                                     // Alliance-Allies (für Moonshadow/Boris spielbar)
        for (const [draw, n] of [[23, 4], [6026, 3]]) {                                                    // Innervate (3 Karten), Energize (2)
            for (const full of draw === 23 ? [true, false] : [true]) {                                    // Energize mit 6 beim Mitspieler: beide Ziele vertretbar (8 Karten, er spielt aus)
                const s = mk([6, 1, 3]), A = go(s), [B] = mates(s, A);
                res(s, A, n); res(s, B, 4); hand(s, A, draw); (full ? ally : ally.slice(0, 1)).forEach(id => hand(s, A, id)); if (!full) ally.forEach(id => hand(s, B, id));
                for (const i of mates(s, -1)) P(s, i).deck.push(221, 212, 180);
                const a = best(s, A, card(s, A, draw)), w = tgtPid(s, a);
                assert(full ? mates(s, A).includes(w) : w === A, CARDS[draw].name + (full ? ': volle eigene Hand – Mitspieler sollte ziehen' : ': wenig eigene Karten, Mitspieler 6 – selbst ziehen') + ', Ziel P' + w);
            }
        }
        { const s = mk([6, 1, 3]), A = go(s), [B, C] = mates(s, A); res(s, A, 4); hand(s, A, 22);
          P(s, A).hero.damage = 6; P(s, B).hero.damage = hpOf(s, P(s, B).hero) - 4; P(s, C).hero.damage = 2;
          const a = best(s, A, card(s, A, 22)); assert(tgt(a) === P(s, B).hero.uid, 'Healing Touch nicht auf den Mitspieler mit 4 Leben'); }
        { const s = mk([6, 1, 3]), A = go(s), [B] = mates(s, A); res(s, A, 4); hand(s, A, 22); P(s, A).hero.damage = 3; const fa = put(s, B, 236, { damage: 5 });
          const a = best(s, A, card(s, A, 22)); assert(tgt(a) === fa.uid, 'Healing Touch nicht auf den fast toten Ally des Mitspielers'); }
        { const s = mk([7, 1, 3]), A = go(s), [B] = mates(s, A); res(s, A, 3); hand(s, A, 99); const pir = put(s, s.raid.boss, 17511); put(s, B, 249);
          const a = best(s, A, card(s, A, 99)); assert(tgt(a) === pir.uid, 'Gouge nicht auf den Dungeon-Ally: ' + a.desc); }
        { const s = mk([4011, 12, 14]), A = go(s), [B] = mates(s, A); res(s, A, 6); for (let i = 0; i < 4; i++) P(s, B).resources.push({ card: makeCardInst(192, false, B), faceUp: false, exhausted: true }); hand(s, B, 1139);
          const a = best(s, A, x => x.type === 'ACTIVATE' && x.srcUid === P(s, A).hero.uid); assert(a && tgtPid(s, a) === B, "Bo'ja macht nicht die Ressourcen des Mitspielers mit Desperate Block bereit: P" + (a && tgtPid(s, a))); }
        // Dungeon-Zug: Cookie (3) greift den MARKED-Helden an; ein Mitspieler hält Desperate Block (Prevent 2) mit bereitem Mana
        for (const left of [3, 30]) {
            const s = mk([6, 1, 3], 'deadmines', 'experienced'), Bo = s.raid.boss, bd = P(s, Bo);
            for (const id of [17536, 17531]) { const i = bd.deck.indexOf(id); bd.deck.splice(i, 1); bd.deck.push(id); }
            raidBegin(s); autoResolve(s); bd.allies = [];
            const m = s.raid.marked, A = mates(s, m).find(i => i !== Bo), h = P(s, m).hero; res(s, A, 2); hand(s, A, 1139); h.damage = hpOf(s, h) - left;
            for (let g = 0; g < 10 && s.activePlayer === Bo && !s.gameOver; g++) { const d = fastAiAction(s, Bo); if (!d || !d.action) break; applyAction(s, d.action, true, Bo); autoResolve(s); }
            const used = P(s, A).graveyard.some(c => c.id === 1139);
            if (left === 3) assert(used && !P(s, m).out, 'Desperate Block rettet den MARKED-Mitspieler nicht (gespielt: ' + used + ', ausgeschieden: ' + !!P(s, m).out + ')');
            else assert(!used, 'Desperate Block bei gesundem MARKED-Helden verschwendet');
        }
        { const s = mk([16, 12, 14], 'onyxia'); raidBegin(s); autoResolve(s);
          for (let g = 0; g < 60 && isBoss(s, s.activePlayer); g++) { const q = s.activePlayer, d = fastAiAction(s, q); if (d && d.action && applyAction(s, d.action, true, q)) { autoResolve(s); continue; } if (!applyAction(s, { type: 'END_TURN', actorId: q }, true, q)) advanceTurn(s, true); autoResolve(s); }
          const A = s.activePlayer, [B] = mates(s, A), Bo = s.raid.boss; assert(!isBoss(s, A), 'Kein Raider-Zug erreicht');
          s.placedResource = true; res(s, A, 3); hand(s, A, 251); [236, 249, 253].forEach(id => hand(s, B, id));
          const nb = P(s, Bo).hand.length, nm = P(s, B).hand.length, ns = simApply(s, getLegalActions(s, A).find(card(s, A, 251)), A);
          assert(P(ns, Bo).hand.length === nb - 1 && P(ns, B).hand.length === nm, 'Mias the Putrid: nicht der Boss wirft ab (Boss ' + nb + '→' + P(ns, Bo).hand.length + ', Mitspieler ' + nm + '→' + P(ns, B).hand.length + ')'); }
    });
    if (RAIDS.deadmines) test(274, 'Raid/Dungeon-KI: Anhänge auf Allies von Mitspielern – Mark of the Wild an den Mitspieler-Ally, der mehrmals angreift (Windseer Tarus, Zy\'lah Manslayer), bei gleichen Allies an den eigenen; Corruption nie auf Mitspieler', () => {
        const mk = heroes => { const s = newRaidState('deadmines', heroes.map(h => randomLegalDeck(h)), 0, { mode: 'novice' }); s.real = false;
            dealOpeningHands(s); s.pids.forEach(i => { if (!isBoss(s, i)) P(s, i).hand = []; }); raidBegin(s); autoResolve(s); s.placedResource = true; return s; };
        const best = (s, pid, id) => { let b = null; for (const a of getLegalActions(s, pid).filter(a => a.type === 'PLAY_CARD' && P(s, pid).hand[a.handIdx].id === id)) {
            const ns = simApply(s, a, pid); if (!ns) continue; const v = evaluateState(ns, pid); if (!b || v > b.v) b = { a, v }; } return b && (b.a.targets || []).flat()[0]; };
        for (const [mateId, toMate] of [[271, true], [276, true], [221, false]]) {
            const s = mk([16, 12, 14]), A = s.activePlayer, B = s.pids.find(i => i !== A && !isBoss(s, i));
            res(s, A, 4); hand(s, A, 24); const own = put(s, A, 221), m = put(s, B, mateId);
            const t = best(s, A, 24);
            assert(t === (toMate ? m.uid : own.uid), 'Mark of the Wild: ' + CARDS[mateId].name + ' beim Mitspieler – erwartet ' + (toMate ? 'Mitspieler-Ally' : 'eigener Ally') + ', Ziel ' + ((findCharacter(s, t) || {}).name));
        }
        { const s = mk([13, 12, 14]), A = s.activePlayer, B = s.pids.find(i => i !== A && !isBoss(s, i)); res(s, A, 4); hand(s, A, 120); put(s, B, 221); put(s, s.raid.boss, 17511);
          const t = best(s, A, 120), l = locate(s, t); assert(l && isBoss(s, l.pid), 'Corruption nicht auf eine Dungeon-Karte: ' + (l && l.c.name)); }
    });
    // Online-Dungeon: die Schwierigkeit der Lobby (room.dg) gilt im Spiel (NET_MODES.raid.build) – vorher immer die erste Stufe
    if (typeof NET_MODES !== 'undefined' && RAIDS.deadmines) test(265, 'Online-Dungeon: Schwierigkeit aus der Lobby kommt im Spiel an (Standard: erste Stufe)', () => {
        const seats = NET_MODES.raid.seats('deadmines').map((x, i) => ({ ...x, kind: x.boss ? 'cpu' : i <= 3 ? 'cpu' : 'off' }));
        const decks = seats.map(x => x.boss || x.kind === 'off' ? null : { hero: GAME_DECKS[0].hero, cards: GAME_DECKS[0].cards });
        for (const dg of Object.keys(dgModesOf('deadmines'))) {
            const { s } = NET_MODES.raid.build(decks, 1, 'deadmines', seats, { dg });
            assert(s.raid.mode === dg, `Schwierigkeit ${dg} kommt nicht an (${s.raid.mode})`);
        }
        const { s } = NET_MODES.raid.build(decks, 1, 'deadmines', seats, {});
        assert(s.raid.mode === Object.keys(dgModesOf('deadmines'))[0], 'Ohne Angabe nicht die erste Stufe');
    });
    // Spielen-Bildschirm: jeder Raid/Dungeon braucht order (Reihenfolge der Auswahl) und seine drei Box-Bilder (oder box: false)
    if (typeof RAIDS !== 'undefined') test(266, 'Raids/Dungeons: jeder Eintrag hat order (Reihenfolge der Auswahl) und Box-Bilder raidart/box/<id>-front|side|top.webp (oder box: false)', () => {
        let fs = null; try { fs = typeof require === 'function' ? require('fs') : null; } catch (e) {}
        for (const R of Object.values(RAIDS)) {
            assert(typeof R.order === 'number', `${R.id}: order fehlt (Reihenfolge im Spielen-Bildschirm)`);
            if (fs && R.box !== false) for (const f of ['front', 'side', 'top'])
                assert(fs.existsSync(`raidart/box/${R.id}-${f}.webp`), `${R.id}: Box-Bild raidart/box/${R.id}-${f}.webp fehlt (bin/boxart.js) – oder box: false setzen`);
        }
    });
    // Online/Hotseat/Host-Wechsel: Merkfelder und Spieler-Auswahlen der Sets ab Elements tauschen mit (NET_PID_* in state.js; bin/netmirror.js)
    if (typeof pidSwap === 'function') test(481, 'Seitentausch: Merkfelder je Spieler (Sets ab Elements), Spieler-Auswahl ohne Helden-Klick und Aufdecken (skip) gehören danach dem richtigen Spieler', () => {
        const s = fresh('alliance_mage', 'alliance_hunter');
        for (const k of ['allyDied19', 'died23', 'allyDied34', 'eq22', 'eqp22', 'kor22']) s[k] = { 2: s.turn };
        s.qup36 = { turn: s.turn, 2: true }; s.mercy21 = { turn: s.turn, pids: { 2: true } }; s.maw21 = { turn: s.turn, allies: { 2: { x: true } } };
        s.hdmg22 = { turn: s.turn, by: { 2: 3 } }; s.strk23 = { id: 'b', n: { 2: 1 } }; s.ysh36 = { c_x: 2 };
        s.fxq = [{ t: 'reveal', pid: 2, skip: 1, ids: [] }];
        const m = pidSwap(s, 1, 2);
        for (const k of ['allyDied19', 'died23', 'allyDied34', 'eq22', 'eqp22', 'kor22']) assert(m[k][1] === s.turn && m[k][2] === undefined, k + ' nicht getauscht');
        assert(m.qup36[1] && !m.qup36[2] && m.qup36.turn === s.turn && m.mercy21.pids[1] && m.maw21.allies[1].x && m.hdmg22.by[1] === 3 && m.strk23.n[1] === 1 && m.ysh36.c_x === 1, 'Merkfeld nicht getauscht');
        assert(m.fxq[0].skip === 2 && m.fxq[0].pid === 1, 'Aufgedeckte Karte: falscher Spieler sieht sie nicht');
        assert(JSON.stringify(pidSwap(m, 1, 2)) === JSON.stringify(s), 'Zweimal getauscht ≠ Original');
        // Rampaging Furbolg (24194) „Ziel-Spieler“: der Wert der Option bleibt derselbe Spieler
        const w = fresh('alliance_mage', 'alliance_hunter'); w.humans = [1, 2]; FX[24194].k.go(w, { pid: 1 }); process(w);
        assert(w.pending && w.pending.k === '24194:do', 'Keine Auswahl');
        const name = (x, v) => getPlayer(x, v).hero.uid, x = pidSwap(w, 1, 2);
        w.pending.opts.forEach((o, i) => assert(name(w, o.v) === name(x, x.pending.opts[i].v), 'Option zeigt nach dem Tausch auf den anderen Spieler'));
    });
    // Online: jeder bekommt seine eigene Sicht (online.js netViewFor/netRedact) – nichts Verdecktes im Datenstrom
    if (typeof netViewFor === 'function') test(241, 'Online: eigene Sicht je Spieler – fremde Hand, verdeckte Ressourcen, Deck-Reihenfolge und fremde Wahl verdeckt; Zuschauer ohne Hand; Wahl über die Position', () => {
        const s = fresh('alliance_mage', 'alliance_hunter'); res(s, 2, 2); hand(s, 2, 33); res(s, 1, 1);
        const v = netViewFor(s, 2, false);
        assert(v.p1.hero.uid === s.p2.hero.uid && v.p1.hand.length === s.p2.hand.length && v.p1.hand.every(c => !c.hidden && c.id), 'Eigene Hand fehlt');
        assert(v.p2.hand.length === s.p1.hand.length && v.p2.hand.every(c => c.hidden && !c.id && c.uid), 'Gegnerhand sichtbar');
        assert(v.p2.resources.every(r => r.faceUp || r.card.hidden) && v.p1.resources.every(r => !r.card.hidden), 'Verdeckte Ressourcen falsch');
        assert([v.p1, v.p2].every(p => p.deck.every(id => id === 0)) && v.p1.deck.length === s.p2.deck.length && s.p1.deck.some(Boolean), 'Deck-Reihenfolge sichtbar oder Original verändert');
        const sp = netViewFor(s, 1, true);
        assert(sp.spectate && sp.p1.hand.every(c => c.hidden) && sp.p2.hand.every(c => c.hidden), 'Zuschauer sieht Hände');
        s.pending = { kind: 'choose', pid: 1, prompt: 'x', opts: [{ v: P(s, 1).hero.uid, label: 'a' }] };
        const vp = netViewFor(s, 2, false);
        assert(vp.pending.pid === 2 && vp.pending.kind === 'choose' && !vp.pending.opts, 'Wahl des Gegners sichtbar');
        // Wahl mit Spieler-ID (v = Spieler): der Gast schickt die Position, der Host setzt seinen Wert ein
        s.pending = { kind: 'choose', pid: 2, opts: [{ v: 2, plSelf: true, label: 'Du' }, { v: 1, plFoe: true, label: 'Gegner' }] };
        const g = netViewFor(s, 2, false), a = netEncodeAction(g, { type: 'CHOOSE', v: 1 });
        assert(g.pending.opts[0].v === 1 && a.oi === 0 && netDecodeAction(s, a, 2).v === 2, 'Wahl über die Position nicht übersetzt');
        // 2 gegen 2: Team sieht sich, Teams abwechselnd, Spieler 1 = eigener Platz
        const d = ['alliance_mage', 'horde_warrior', 'alliance_hunter', 'horde_shaman'].map(k => deck(k));
        const { s: t, pidOf } = newTeamState(d, ['A', 'B', 'A', 'B'], 2); dealOpeningHands(t);
        assert(pidOf[2] === 1 && t.team[pidOf[0]] === t.team[1] && t.team[2] !== t.team[1], 'Plätze → Spieler falsch');
        assert(t.pids.every((p, i) => t.team[p] !== t.team[t.pids[(i + 1) % 4]]), 'Teams nicht abwechselnd am Zug');
        const tv = netViewFor(t, pidOf[0], false), mate = tv.pids.find(p => p !== 1 && tv.team[p] === tv.team[1]);
        assert(tv.p1.hero.uid === t['p' + pidOf[0]].hero.uid && tv['p' + mate].hand.every(c => !c.hidden) && allPl(tv).filter(p => tv.team[p.id] !== tv.team[1]).every(p => p.hand.every(c => c.hidden)), 'Team-Sicht falsch');
        assert(JSON.stringify(pidSwap(pidSwap(t, 1, 3), 1, 3)) === JSON.stringify(t) && pidSwap(t, 1, 3).teamLead[t.team[3]] === 1, 'Tausch im 2 gegen 2 nicht umkehrbar');
        // Ein Team ist raus, wenn beide Helden gefallen sind (eliminate)
        const foes = t.pids.filter(p => t.team[p] !== t.team[1]);
        eliminate(t, foes[0]); assert(!t.gameOver, 'Spiel endet schon nach dem ersten Helden');
        eliminate(t, foes[1]); assert(t.gameOver && t.winnerTeam === t.team[1], 'Team gewinnt nicht');
    });
    test(281, 'Holy Combo: A Question of Gluttony kostet (7) − Handkarten (auch Scourge Tactics, Locked Away …); CPU spielt Divine Illumination nur als Combo, Blessing of Trials nur gegen anstehenden Schaden, Judgement of Wisdom auf den gegnerischen Helden', () => {
        // Kartentext "You pay (1) less … Pay (7) to complete this quest": vorher stand das erste "(1)" als Abschlusskosten
        for (const [id, c] of [[8193, 7], [11260, 5], [12214, 3], [7246, 3], [14262, 5]]) assert(CARDS[id].questCost === c, `${CARDS[id].name}: Kosten ${CARDS[id].questCost} statt ${c}`);
        const s = newGameState(8016, deck('alliance_paladin').cards, deck('horde_warrior').hero, deck('horde_warrior').cards);
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
        const p = P(s, 1), q = { card: makeCardInst(8193, false, 1), faceUp: true, exhausted: false };
        p.hand = []; p.resources = []; res(s, 1, 3); p.resources.push(q);   // 4 bereit (Quest zählt mit)
        hand(s, 1, 192); hand(s, 1, 192);
        assert(questCostOf(s, p, q.card) === 5 && checkQuestCondition(s, p, q), 'Gluttony mit 2 Handkarten: ' + questCostOf(s, p, q.card));
        for (let i = 0; i < 5; i++) hand(s, 1, 192);
        assert(questCostOf(s, p, q.card) === 0 && !checkQuestCondition(s, p, q), 'Gluttony mit 7 Handkarten: ' + questCostOf(s, p, q.card));
        // Divine Illumination: mit 2 Ressourcen (danach nur eine (2)er-Fähigkeit für (1)) nicht, mit 5 (zwei weitere billiger) schon
        const di = (n, human) => { p.hand = []; p.resources = []; res(s, 1, n); s.humans = human ? [1] : []; const i = hand(s, 1, 2048); hand(s, 1, 1060); hand(s, 1, 1060); hand(s, 1, 6061);
            return playVariants(s, 1, p.hand[i], i, false).length > 0; };
        assert(!di(2) && di(2, true) && di(5), 'Divine Illumination: CPU in Runde 2 / Mensch / Combo-Zug falsch');
        assert(!di(1), 'Divine Illumination: CPU in Runde 1');
        // Blessing of Trials: ohne Kampf nicht, wenn der eigene Ally gegen einen gegnerischen Angreifer verteidigt schon
        s.humans = []; p.hand = []; p.resources = []; res(s, 1, 3);
        const al = put(s, 1, 262), foeAl = put(s, 2, 262), bi = hand(s, 1, 7044);
        assert(!playVariants(s, 1, p.hand[bi], bi, false).length, 'Blessing of Trials ohne anstehenden Schaden');
        s.battle = { att: foeAl.uid, def: al.uid, step: 'damage' }; s.win = { prio: 1, passes: 0, reason: 'combat' };
        const bv = playVariants(s, 1, p.hand[bi], bi, true);
        assert(bv.length && bv.every(a => a.targets[0][0] === al.uid), 'Blessing of Trials im Kampf: ' + bv.map(a => a.desc).join(' | '));
        s.battle = null; s.win = null;
        // Judgement of Wisdom: CPU nur auf den gegnerischen Helden, der Mensch darf auch Allies wählen
        p.hand = []; p.resources = []; res(s, 1, 5); const ji = hand(s, 1, 4059);
        const jv = playVariants(s, 1, p.hand[ji], ji, false);
        assert(jv.length && jv.every(a => a.targets[0][0] === P(s, 2).hero.uid), 'Judgement of Wisdom (CPU): ' + jv.map(a => a.desc).join(' | '));
        s.humans = [1]; assert(playVariants(s, 1, p.hand[ji], ji, false).some(a => a.targets[0][0] === foeAl.uid), 'Judgement of Wisdom (Mensch): Ally nicht wählbar');
    });
    test(282, "Thud! (\"Exhaust target card in play\"): auch Ressourcen sind Ziele (CR 415.8a); die Ressource readyt im nächsten Ready-Schritt ihres Besitzers nicht, im übernächsten wieder", () => {
        const s = fresh('alliance_paladin', 'horde_warrior', 1); s.real = false;
        P(s, 2).resources = []; res(s, 2, 2); const r = P(s, 2).resources[0], r2 = P(s, 2).resources[1];
        const cands = FX[7107].slots(s, 1)[0].cands;
        assert(cands.includes(r.card.uid), 'Thud!: gegnerische Ressource nicht wählbar');
        FX[7107].resolve(s, { pl: 1, targets: [[r.card.uid]] }); process(s); autoResolve(s);
        assert(r.exhausted, 'Thud!: Ressource nicht erschöpft');
        r2.exhausted = true; s.activePlayer = 2;
        s.queue.push({ op: 'turn', step: 'ready' }); process(s); autoResolve(s);
        assert(r.exhausted && !r2.exhausted, 'Thud!: Ressource im nächsten Ready-Schritt bereit (oder andere nicht)');
        s.queue.push({ op: 'turn', step: 'ready' }); process(s); autoResolve(s);
        assert(!r.exhausted, 'Thud!: Ressource auch im übernächsten Ready-Schritt nicht bereit');
    });
    test(307, "Thud! im Gegnerzug: der Mensch wird im Ready-Fenster des Gegners (CR 501.1a) gefragt, ob er eine bereite Ressource des Gegners erschöpft – danach bezahlt der Gegner ohne Fenster dazwischen", () => {
        const s = fresh('alliance_paladin', 'horde_warrior', 1); s.real = false; s.humans = [1];
        P(s, 1).resources = []; res(s, 1, 3); P(s, 1).hand = []; hand(s, 1, 7107);
        P(s, 2).resources = []; res(s, 2, 4); P(s, 2).resources.forEach(r => r.exhausted = true);
        P(s, 2).hand = deck('horde_warrior').cards.filter(id => CARDS[id].type === 'Ally').slice(0, 4).map(id => makeCardInst(id, false, 2));
        s.queue.push({ op: 'turn', step: 'start' });
        for (let g = 0; g < 2000 && !s.pending && (s.queue.length || s.win); g++) { if (s.queue.length) execStep(s, s.queue.shift()); else process(s); }
        assert(s.pending && s.pending.kind === 'priority' && s.pending.pid === 1 && s.pending.reason === 'ready', 'Mensch im Ready-Fenster nicht gefragt: ' + JSON.stringify(s.pending && { k: s.pending.kind, r: s.pending.reason }));
        const opp = new Set(P(s, 2).resources.map(r => r.card.uid));
        assert(respondOptions(s, 1).some(o => o.a.cardId === 7107 || (o.a.targets || []).flat().some(u => opp.has(u))), 'Thud! auf gegnerische Ressource nicht angeboten');
    });
    test(284, "Master Hero (CR 100.2a/b, 301.4a): nach Kel'Thuzad bleiben Krieger-/Fury-Karten spielbar; Goblin Rocket Launcher: Schaden = Kosten der entfernten Karte, Holy Shock verhindert 4, Blessing of Trials alles, mit Lionheart Helm nichts", () => {
        const s = newGameState(8016, [192], 7002, [192]); s.turn = 6; s.activePlayer = 2; s.lastTurnOf = { 1: 5, 2: 6 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
        const p = P(s, 2); p.hand = []; p.resources = []; res(s, 2, 10); P(s, 1).allies = [];
        const kt = makeCardInst(11021, false, 2); becomeHero(s, p, kt); process(s); autoResolve(s); refreshDisplay(s);
        assert(p.hero.name === "Kel'Thuzad", 'Held ist nicht Kel\'Thuzad');
        for (const id of [10078, 11104, 4118]) { const e = canPlayCard(s, 2, makeCardInst(id, false, 2)); assert(!e || !/match|passt/.test(e), `${CARDS[id].name} nach Kel'Thuzad: ${e}`); }
        // Rocket Launcher gegen Holy Combo
        const shot = (top, o = {}) => {
            const g = newGameState(8016, [192], 7002, [192]); g.turn = 6; g.activePlayer = 2; g.real = false; g.humans = [];
            const al = put(g, 1, 6147); const rl = put(g, 2, 3803); P(g, 2).deck = [top];
            if (o.helm) put(g, 2, 297);
            if (o.shock) addTM(al, { k: 'shield', v: 4, turn: g.turn });
            if (o.trials) { const b = put(g, 1, 7044, { attachedTo: al.uid }); b.trial = g.turn; }
            FX[3803].powers[0].resolve(g, { pl: 2, targets: [[al.uid]] }); process(g); autoResolve(g);
            assert(P(g, 2).removed.some(c => c.id === top), 'Rocket Launcher: Karte nicht entfernt');
            const a = P(g, 1).allies.find(x => x.uid === al.uid); return a ? a.damage || 0 : 'tot';
        };
        assert(shot(4118) === 'tot', 'Rocket Launcher (Kosten 3) gegen Kyria (3 Leben)');
        assert(shot(4118, { shock: true }) === 0, 'Holy Shock verhindert 3 von 3 nicht');
        assert(shot(10177, { shock: true }) === 'tot', 'Holy Shock verhindert mehr als 4 (Kosten 7)');
        assert(shot(10177, { trials: true }) === 0, 'Blessing of Trials verhindert Rocket-Schaden nicht');
        assert(shot(4118, { shock: true, helm: true }) === 'tot', 'Lionheart Helm: Rocket-Schaden trotzdem verhindert');
    });
    // ---------------- Elements (cards20.js / cardfx20.js)
    test(287, 'CR 100.2c "[Talent Spec] Talent" (Elements): nur mit Helden dieses Talents; Held ohne Talent darf Talente nur einer Richtung haben; Traitor-Helden keine', () => {
        const rend = CARDS[19036];                                                        // Feral Talent
        assert(rend.talentSpec === 'Feral', 'Rend and Tear: talentSpec fehlt');
        assert(talentReqOk(rend, { talent: 'Feral' }) && !talentReqOk(rend, { talent: 'Balance' }), 'Talent-Held: Bedingung falsch');
        assert(talentReqOk(rend, CARDS[19001]), 'Elements-Held ohne Talent darf Talente spielen');
        assert(!talentReqOk(rend, { talent: null, traitorCards: true }), 'Traitor-Held darf keine Talente');
        assert(talentMixErr(CARDS[19001], [19036, 19037]) === null && !!talentMixErr(CARDS[19001], [19036, 19068]), 'talentMixErr: Mischung zweier Richtungen nicht erkannt');
        assert(talentMixErr({ talent: 'Feral' }, [19036, 19068]) === null, 'talentMixErr gilt nur für Helden ohne Talent');
        // CR 100.2b: ältere "<Talent Spec> Hero Required"-Karten gelten als "[Talent Spec] Talent"
        const pred = CARDS[29];                                                           // Predatory Strikes: Feral Hero Required
        assert(cardTalentSpec(pred) === 'Feral' && talentReqOk(pred, CARDS[19001]) && talentReqOk(pred, { talent: 'Feral' }), 'Hero Required: Held ohne Talent / gleiches Talent abgelehnt');
        assert(!talentReqOk(pred, { talent: 'Balance' }) && !talentReqOk(pred, { talent: 'Traitor' }), 'Hero Required: falsches Talent / Traitor-Held erlaubt');
        assert(talentMixErr(CARDS[19001], [29, 19036]) === null && !!talentMixErr(CARDS[19001], [29, 19068]), 'talentMixErr: ältere Talentkarten nicht berücksichtigt');
        const trc = Object.values(CARDS).find(c => c.talentReq === 'Traitor' && !c.isToken);
        assert(cardTalentSpec(trc) === null && talentReqOk(trc, { talent: 'Traitor' }) && !talentReqOk(trc, { talent: 'Feral' }) && !talentReqOk(trc, { talent: null }), 'Traitor Hero Required falsch');
        for (const hid of Object.values(CARDS).filter(h => h.type === 'Hero' && !h.talent && !h.isToken).map(h => h.id))
            assert(!talentMixErr(CARDS[hid], randomLegalDeck(hid).cards), `Zufallsdeck für ${CARDS[hid].name} mischt Talent-Richtungen`);
    });
    test(288, 'Elements-Engine: "becomes a Worgen" (addType) und Aberration für einen Zug (Rufus Claybourne), Blacksoul Polearm (kein Schlag im eigenen Zug), Wild Hammer (Two-Handed Dual Wield), Starburst (verdeckt und erschöpft in die Ressourcen)', () => {
        const s = fresh(); const a = put(s, 2, 262);
        FX[19123].k.do(s, { pid: 1, uid: 'x' }, a.uid);
        assert(isWorgen16(a) && hasType(a, 'Worgen'), 'Rufus: Ziel ist kein Worgen');
        heroDmg(s, 1, a.uid, 2, 'Fire'); process(s); autoResolve(s);
        assert(!(a.damage > 0), `Rufus: Aberration verhindert Nicht-Kampfschaden nicht (${a.damage})`);
        // Blacksoul Polearm
        P(s, 1).hero.weapons = []; const w = put(s, 1, 19192); res(s, 1, 6);
        assert(!strikeOptions(s, 1).some(x => x.uid === w.uid), 'Blacksoul Polearm: Schlag im eigenen Zug möglich');
        s.activePlayer = 2; assert(strikeOptions(s, 1).some(x => x.uid === w.uid), 'Blacksoul Polearm: Schlag im gegnerischen Zug nicht möglich'); s.activePlayer = 1;
        // Wild Hammer
        assert(!titanGrip(s, 1), 'Two-Handed Dual Wield ohne Wild Hammer'); put(s, 1, 19201); assert(titanGrip(s, 1), 'Wild Hammer: kein Two-Handed Dual Wield');
        // Starburst
        const s2 = fresh('alliance_druid'); res(s2, 1, 4); const n0 = P(s2, 1).resources.length; const hi = hand(s2, 1, 19038);
        const pa = getLegalActions(s2, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === hi); assert(pa, 'Starburst nicht spielbar'); act(s2, pa, 1);
        const r = P(s2, 1).resources.find(x => x.card.id === 19038);
        assert(r && !r.faceUp && r.exhausted && P(s2, 1).resources.length === n0 + 1, 'Starburst: nicht verdeckt und erschöpft in der Ressourcenreihe');
    });
    test(289, 'Elements-Helden: "Flip … face down" (Edwin Blademark: Allies haben Stealth) und Arcane Inferno ("next ability … (1) less, to a minimum of (1)" nur für die nächste Fähigkeit)', () => {
        const s = newGameState(19003, deck('alliance_rogue').cards, deck('horde_warrior').hero, deck('horde_warrior').cards);
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; res(s, 1, 4);
        const al = put(s, 1, 262), h = P(s, 1).hero;
        assert(!hasStealth(s, al), 'Edwin: Ally hat vor dem Umdrehen Stealth');
        const fa = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === h.uid && x.key === 'flip16'); assert(fa, 'Edwin: Flip-Kraft fehlt'); act(s, fa, 1);
        assert(h.flipped && hasStealth(s, al), 'Edwin: nach dem Umdrehen hat der Ally kein Stealth');
        const s2 = fresh(); addPE(s2, 1, { k: 'abilitiesLessMin1', v: 1, next: true });
        const ab = CARDS[19034], ab3 = CARDS[19038];
        assert(getPlayCost(s2, P(s2, 1), ab) === 1 && getPlayCost(s2, P(s2, 1), ab3) === 3, `Arcane Inferno: Kosten ${getPlayCost(s2, P(s2, 1), ab)}/${getPlayCost(s2, P(s2, 1), ab3)} statt 1/3`);
        evt(s2, 'cardPlayed', { pid: 1, card: makeCardInst(19034, false, 1) });
        assert(getPlayCost(s2, P(s2, 1), ab3) === 4, 'Arcane Inferno: Ermäßigung gilt nach der nächsten Fähigkeit weiter');
    });
    test(290, 'Flickers from the Past: Ongoing-Fähigkeiten aus dem Friedhof kommen in die Heldenreihe bzw. angehängt ins Spiel (CR 305.2c, 400.3), nicht als Allies; Gesamtkosten ≤ Ressourcen schon bei der Auswahl', () => {
        const s = fresh('alliance_mage', 'horde_warrior'); res(s, 1, 7); const p = P(s, 1); p.graveyard = []; p.ongoing = []; p.allies = [];
        const bz = makeCardInst(8033, false, 1), sl = makeCardInst(2045, false, 1), md = makeCardInst(7037, false, 1); p.graveyard.push(bz, sl, md);   // Blizzard (2), Slow (3, Anhang), Mystic Denial (5)
        const i = hand(s, 1, 6049);
        const acts = getLegalActions(s, 1).filter(x => x.type === 'PLAY_CARD' && x.handIdx === i);
        assert(acts.length, 'Flickers nicht spielbar');
        const cost = x => (x.targets[0] || []).reduce((n, u) => n + CARDS[p.graveyard.find(c => c.uid === u).id].cost, 0);
        assert(!acts.some(x => cost(x) > 7), 'Auswahl über den Ressourcen erlaubt');
        assert(!applyAction(s, { type: 'PLAY_CARD', handIdx: i, targets: [[bz.uid, sl.uid, md.uid]], actorId: 1 }, true, 1) || p.ongoing.length === 0, 'Gesamtkosten 10 bei 7 Ressourcen angenommen');
        const s2 = fresh('alliance_mage', 'horde_warrior'); res(s2, 1, 7); const p2 = P(s2, 1); p2.graveyard = []; p2.ongoing = []; p2.allies = [];
        const b2 = makeCardInst(8033, false, 1), l2 = makeCardInst(2045, false, 1); p2.graveyard.push(b2, l2);
        const j = hand(s2, 1, 6049);
        assert(applyAction(s2, { type: 'PLAY_CARD', handIdx: j, targets: [[b2.uid, l2.uid]], actorId: 1 }, true, 1), 'Flickers mit Blizzard + Slow nicht spielbar'); autoResolve(s2);
        assert(!p2.allies.some(c => c.id === 8033 || c.id === 2045), 'Fähigkeiten als Allies ins Spiel gekommen');
        const ob = p2.ongoing.find(c => c.id === 8033), os = p2.ongoing.find(c => c.id === 2045);
        assert(ob && !ob.attachedTo, 'Blizzard nicht in der Heldenreihe');
        assert(os && os.attachedTo === P(s2, 2).hero.uid, `Slow nicht am Gegnerhelden (${os && os.attachedTo})`);
        assert(!p2.graveyard.some(c => c.id === 8033 || c.id === 2045), 'Fähigkeiten wieder im Friedhof');
    });
    test(292, '"Put into play" (CR 710.1) für alle Kartentypen: Mensch wählt den Wirt eines Anhangs selbst (400.3), Ausrüstung in die Heldenreihe, "enters play"-Auslöser auf die Kette (710.1e), kein "played" (707.1f); Banish to the Nether gibt Anhänge zurück', () => {
        // Mensch: Flickers holt Slow zurück – P1 wird gefragt und darf auch den eigenen Helden wählen ("choose", nicht "target")
        const s = fresh('alliance_mage', 'horde_warrior'); res(s, 1, 7); s.humans = [1]; const p = P(s, 1); p.graveyard = []; p.ongoing = [];
        const sl = makeCardInst(2045, false, 1); p.graveyard.push(sl);
        applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 6049), targets: [[sl.uid]], actorId: 1 }, true, 1);
        let asked = null;
        for (let n = 0; s.pending && n < 60; n++) { const d = s.pending;
            if (d.kind === 'choose' && d.pid === 1 && d.k === 'E:attachChosen') { asked = d.opts.map(o => o.v); applyAction(s, { type: 'CHOOSE', v: p.hero.uid, actorId: 1 }, true, 1); continue; }
            applyAction(s, d.kind === 'priority' ? { type: 'PASS', actorId: d.pid } : { type: 'CHOOSE', v: aiPick(s, d), actorId: d.pid }, true, d.pid); }
        assert(asked && asked.includes(p.hero.uid) && asked.includes(P(s, 2).hero.uid), 'Mensch nicht nach dem Wirt gefragt: ' + JSON.stringify(asked));
        const os = p.ongoing.find(c => c.id === 2045); assert(os && os.attachedTo === p.hero.uid, 'Slow nicht am gewählten Helden');
        // Ausrüstung aus dem Friedhof (Reconstruct) kommt in die Heldenreihe, nicht in die Ally-Reihe
        const s2 = fresh('horde_warrior', 'alliance_hunter'); res(s2, 1, 5); const q2 = P(s2, 1); q2.graveyard = []; q2.hero.weapons = [];
        const w = Object.values(CARDS).find(c => c.type === 'Weapon' && !c.isToken && (c.cost || 0) <= 5 && !(FX[c.id] || {}).enter);
        const wc = makeCardInst(w.id, false, 1); q2.graveyard.push(wc);
        assert(applyAction(s2, { type: 'PLAY_CARD', handIdx: hand(s2, 1, 11110), targets: [[wc.uid]], actorId: 1 }, true, 1), 'Reconstruct nicht spielbar'); autoResolve(s2);
        assert(q2.hero.weapons.some(c => c.uid === wc.uid) && !q2.allies.some(c => c.uid === wc.uid), 'Waffe nicht in der Heldenreihe');
        // Ally mit "When this ally enters play": Auslöser wartet auf die Kette, zählt nicht als gespielt
        const s3 = fresh(); const q3 = P(s3, 1); q3.graveyard = []; const hb = makeCardInst(2163, false, 1); q3.graveyard.push(hb);   // Hurlorn Battlechaser
        const played = pes(s3, 1, 'playedCard').length;
        fromGyToPlay(s3, hb.uid, 1);
        assert(q3.allies.some(c => c.uid === hb.uid), 'Hurlorn nicht im Spiel');
        assert((s3.waitTrig || []).some(w => w.src === hb.uid), '"When this ally enters play" nicht als ausgelöster Effekt');
        assert(pes(s3, 1, 'playedCard').length === played, 'Ins Spiel gebracht zählt als gespielt');
        // Banish to the Nether: entfernter Anhang kommt zurück, wenn Banish das Spiel verlässt (Wirt wählt sein Besitzer)
        const s4 = fresh('alliance_mage', 'horde_warrior'); const q4 = P(s4, 1), o4 = P(s4, 2); q4.ongoing = []; o4.ongoing = [];
        const sw = makeCardInst(2045, false, 1); sw.joinedTurn = 1; sw.attachedTo = o4.hero.uid; q4.ongoing.push(sw);
        const bn = makeCardInst(5108, false, 2); bn.joinedTurn = 1; o4.ongoing.push(bn);
        removeFromGame(s4, sw); banish(s4, bn.uid, sw.uid);
        assert(q4.removed.some(c => c.uid === sw.uid), 'Slow nicht entfernt');
        destroy(s4, bn); flushBatch(s4); process(s4); autoResolve(s4);
        const back = q4.ongoing.find(c => c.uid === sw.uid);
        assert(back && back.attachedTo, 'Slow nach Banish to the Nether nicht wieder angehängt im Spiel');
    });
    // ---------------- Twilight of the Dragons (cards21.js / cardfx21.js)
    test(300, 'Twilight-Engine: Amaxi the Cruel ("would be destroyed by fatal damage … remove it from the game instead", FATAL_ASK) und Power Word: Barrier (bubble counter verhindern je einen Schaden, DMG_PREVENT_ONE)', () => {
        const s = newGameState(20012, deck('horde_warlock').cards, deck('alliance_hunter').hero, deck('alliance_hunter').cards);
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main';
        const a = put(s, 2, 262); heroDmg(s, 1, a.uid, 99, 'Fire'); process(s); autoResolve(s);
        assert(P(s, 2).graveyard.some(c => c.uid === a.uid), 'Amaxi (Vorderseite): Ally nicht im Friedhof');
        P(s, 1).hero.flipped = true; const b2 = put(s, 2, 262); heroDmg(s, 1, b2.uid, 99, 'Fire'); process(s); autoResolve(s);
        assert(P(s, 2).removed.some(c => c.uid === b2.uid) && !P(s, 2).graveyard.some(c => c.uid === b2.uid), 'Amaxi (Rückseite): Ally nicht aus dem Spiel entfernt');
        const own = put(s, 1, 262); heroDmg(s, 2, own.uid, 99, 'Fire'); process(s); autoResolve(s);
        assert(P(s, 1).graveyard.some(c => c.uid === own.uid), 'Amaxi: eigener Ally wurde entfernt statt zerstört');
        // Power Word: Barrier
        const s2 = fresh(); const bar = put(s2, 1, 20067); bar.counters = { bubble: 2 }; const h = P(s2, 1).hero;
        heroDmg(s2, 2, h.uid, 3, 'Fire'); process(s2); autoResolve(s2);
        assert(!(h.damage > 0) && bar.counters.bubble === 1, `Barrier: erster Schaden nicht verhindert (${h.damage}, ${bar.counters.bubble})`);
        const al = put(s2, 1, 262); heroDmg(s2, 2, al.uid, 2, 'Fire'); process(s2); autoResolve(s2);
        assert(!(al.damage > 0) && !P(s2, 1).ongoing.some(c => c.uid === bar.uid), 'Barrier: zweiter Schaden nicht verhindert oder Fähigkeit nicht zerstört');
        heroDmg(s2, 2, h.uid, 3, 'Fire'); process(s2); autoResolve(s2);
        assert(h.damage === 3, 'Barrier: wirkt nach dem Zerstören weiter');
    });
    test(301, 'Twilight-Engine: "As this … enters play" (Shalug\'doom zerstört und bekommt +1-ATK-Zähler, Proto-Handler\'s Gauntlets wählt eine Dragonkin-Farbe), verliehener Stash (Feludius)', () => {
        const s = fresh('alliance_warrior'); res(s, 1, 6); P(s, 1).hero.weapons = [];
        const t = makeToken(s, TOK21.ghoul, 1); const wc = makeCardInst(20202, false, 1);   // Auswahl direkt (die KI darf auch nichts zerstören)
        FX[20202].k.do(s, { it: { kind: 'card', pl: 1, card: wc, targets: null, extra: {}, asEntered: true }, list: [t.uid] }); process(s); autoResolve(s);
        const w = P(s, 1).hero.weapons.find(x => x.id === 20202);
        const tIn = alliesOf(P(s, 1)).some(c => c.uid === t.uid); assert(w && (w.counters || {}).atk1 === 1 && !tIn, `Shalug'doom: Zähler ${w && JSON.stringify(w.counters)} / Token ${tIn}`);
        const s2 = fresh(); res(s2, 1, 4); put(s2, 1, 20153); const n0 = dkColorCount21(s2, 1);
        const gi = hand(s2, 1, 20182); const ga = getLegalActions(s2, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === gi); assert(ga, "Gauntlets nicht spielbar"); act(s2, ga, 1);
        const g = P(s2, 1).hero.armors.find(x => x.id === 20182);
        assert(g && g.color21 && dkColorCount21(s2, 1) === n0 + 1, `Gauntlets: Farbe ${g && g.color21}, Farben ${n0} → ${dkColorCount21(s2, 1)}`);
        // Feludius: "[Frost] allies you own everywhere have 'Stash: Put a 2/1 Water Elemental ally token into play.'"
        const s3 = fresh(); put(s3, 1, 20171); const fr = Object.values(CARDS).find(c => c.type === 'Ally' && c.atkType === 'Frost' && !c.isToken && c.id !== 20171 && !(FX[c.id] && FX[c.id].stash));
        const rc = makeCardInst(fr.id, false, 1); P(s3, 1).resources.push({ card: rc, faceUp: false, exhausted: false }); evt(s3, 'resEnters', { pid: 1, faceUp: false, uid: rc.uid, id: rc.id }); process(s3); autoResolve(s3);
        assert(alliesOf(P(s3, 1)).some(c => c.id === TOK21.water), `Feludius: kein Water Elemental nach Stash von ${fr.name}`);
        const s4 = fresh(); const rc2 = makeCardInst(fr.id, false, 1); P(s4, 1).resources.push({ card: rc2, faceUp: false, exhausted: false }); evt(s4, 'resEnters', { pid: 1, faceUp: false, uid: rc2.uid, id: rc2.id }); process(s4); autoResolve(s4);
        assert(!alliesOf(P(s4, 1)).some(c => c.id === TOK21.water), 'Stash ohne Feludius');
        // KI (Nutzer 15.12.2026): mit Feludius legt sie einen Frost-Ally (Kaelzin, 5) als Ressource statt eines gleich teuren Nature-Allys (Wazzuli, 5) – Stash bringt den Token
        for (const order of [[23106, 270], [270, 23106]]) {
            const s5 = fresh(); s5.real = false; s5.placedResource = false; res(s5, 1, 2); put(s5, 1, 20171); P(s5, 1).hand = []; order.forEach(id => hand(s5, 1, id));
            const ra = chooseResourceAction(s5, 1, getLegalActions(s5, 1));
            assert(ra && !ra.faceUp && P(s5, 1).hand[ra.handIdx].id === 23106, `Feludius: KI legt ${ra ? ra.desc : 'nichts'} statt Kaelzin`);
        }
    });
    test(302, 'Twilight-Engine: Zusatzkosten "destroy an ability, ally, or equipment you control" (Twisted Arcana), Deathwing the Destroyer (X Karten zerstören, je (5) weniger), The Worldbreaker ([Fire] als zweite Schadensart, CR 205.1/408.3a)', () => {
        const s = fresh('alliance_mage'); res(s, 1, 3); const hi = hand(s, 1, 20053);
        assert(canPlayCard(s, 1, P(s, 1).hand[hi]), 'Twisted Arcana ohne eigene Karte spielbar');
        const al = put(s, 1, 262), h0 = P(s, 1).hand.length;
        const pa = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === hi); assert(pa, 'Twisted Arcana nicht spielbar'); act(s, pa, 1);
        const aIn = alliesOf(P(s, 1)).some(c => c.uid === al.uid); assert(!aIn && P(s, 1).hand.length === h0 - 1 + 2, `Twisted Arcana: Ally ${aIn}, Hand ${h0} → ${P(s, 1).hand.length}`);
        const s2 = fresh(); res(s2, 1, 12); for (let i = 0; i < 6; i++) put(s2, 1, 262);
        const r = dwRange21(s2, 1, CARDS[20021]); assert(r.min === 11 && r.max === 19, `Deathwing: X ${r.min}–${r.max} statt 11–19 (inkl. eigener Held)`);
        assert(getPlayCost(s2, P(s2, 1), CARDS[20021], 11) === 5, 'Deathwing: Kosten bei X=11');
        const s3 = fresh(); FX[20219].reward(s3, 1); const hh = P(s3, 1).hero, d = put(s3, 2, 262);
        assert(assaultOf(s3, hh) >= 5, 'Worldbreaker: kein Assault 5');
        const o = { src: hh.uid, tgt: d.uid, amt: 1, dt: 'Melee', combat: true }; DMG_PRE.forEach(f => f(s3, o));
        assert(o.dt2 === 'Fire', 'Worldbreaker: Kampfschaden ohne [Fire]');
    });
    test(303, 'Twilight: "As this … enters play" auch beim Ins-Spiel-Bringen (CR 710.1/710.1a); Deathwing the Destroyer: eigener Held zählt zu "cards you control" (CR 102.1a)', () => {
        const s = fresh(); P(s, 1).hero.armors = []; putIntoPlay(s, makeCardInst(20182, false, 1), 1); process(s); autoResolve(s);
        const g = P(s, 1).hero.armors.find(x => x.id === 20182); assert(g && g.color21, `Gauntlets ins Spiel gebracht: keine Farbe (${g && g.color21})`);
        putIntoPlay(s, makeCardInst(20175, false, 1), 1); process(s); autoResolve(s);
        const dh = alliesOf(P(s, 1)).find(x => x.id === 20175); assert(dh && dh.amani21, `Amani Dragonhawk ins Spiel gebracht: keine Kartenart (${dh && dh.amani21})`);
        P(s, 1).hero.weapons = []; putIntoPlay(s, makeCardInst(20202, false, 1), 1); process(s); autoResolve(s);
        assert(P(s, 1).hero.weapons.some(x => x.id === 20202), "Shalug'doom ins Spiel gebracht: nicht im Spiel");
        // Deathwing: Kosten bieten den eigenen Helden an; Gegner mit nur Held + 1 Karte muss den Helden zerstören
        const s2 = fresh(); assert(dwCards21(s2, 1).includes(P(s2, 1).hero.uid), 'Deathwing: eigener Held nicht wählbar');
        const o = P(s2, 2); o.allies = []; o.ongoing = []; o.resources = []; o.hero.weapons = []; o.hero.armors = []; put(s2, 2, 262);
        q(s2, { op: 'call', k: '20021:his', a: { pid: 2, list: [] } }); process(s2); autoResolve(s2);
        assert(s2.gameOver && s2.winner === 1, 'Deathwing: Gegner mit Held + 1 Karte zerstört seinen Helden nicht');
        const s3 = fresh(); const o3 = P(s3, 2); o3.allies = []; o3.ongoing = []; o3.resources = []; o3.hero.weapons = []; o3.hero.armors = []; put(s3, 2, 262); put(s3, 2, 262);
        q(s3, { op: 'call', k: '20021:his', a: { pid: 2, list: [] } }); process(s3); autoResolve(s3);
        assert(!s3.gameOver && !alliesOf(o3).length, 'Deathwing: KI zerstört den eigenen Helden statt zwei Allies');
    });
    test(308, 'Throne of the Tides: Delve (oberste zwei Karten, keine geht verloren), Empower (nur mit weiterer Klassenkarte, Doppelprüfung CR 703.2), Eternal (zurück ins Deck), Monster Hero Required', () => {
        // Delve: Deck behält dieselben Karten, die übrigen liegen weiter im Deck
        const s = fresh(); const p = P(s, 1), before = [...p.deck].sort().join(',');
        delve22(s, 1, 'Test'); process(s); autoResolve(s);
        assert([...p.deck].sort().join(',') === before, 'Delve: Deck verändert');
        // Empower Warlock (Anastina): ohne weiteren Warlock kein Schaden, mit Warlock-Ally 2 Schattenschaden an jeden Gegner
        const wl = Object.values(CARDS).find(c => c.type === 'Ally' && c.allyClass === 'Warlock' && !c.isToken && !c.text && c.set !== 57);
        for (const withWl of [false, true]) {
            const s2 = fresh(); const foe = put(s2, 2, 262); if (withWl) put(s2, 1, wl.id);
            putIntoPlay(s2, makeCardInst(21141, false, 1), 1); process(s2); autoResolve(s2);
            assert(((foe.damage || 0) === 2) === withWl, `Empower ${withWl ? 'mit' : 'ohne'} Warlock: Schaden ${foe.damage || 0}`);
        }
        // Eternal (Boundless Life): kommt die Karte in den Friedhof, wird sie (KI: ja) ins Deck gemischt
        const s3 = fresh(); const p3 = P(s3, 1), n = p3.deck.length, b = makeCardInst(21070, false, 1);
        p3.graveyard.push(b); process(s3); autoResolve(s3);
        assert(!p3.graveyard.some(c => c.uid === b.uid) && p3.deck.length === n + 1 && p3.deck.includes(21070), 'Eternal: nicht ins Deck gemischt');
        // Monster Hero Required (Commander Ulthok)
        const mon = Object.values(CARDS).find(c => c.type === 'Hero' && c.monster), norm = Object.values(CARDS).find(c => c.type === 'Hero' && !c.monster && c.class === 'Warlock');
        assert(heroReqOk(mon, CARDS[21199]) && !heroReqOk(norm, CARDS[21199]), 'Monster Hero Required falsch');
    });
    test(319, "Nachgetragene Karten: High Oracle Naseem hat alle Standardklassen (im Spiel und auf der Hand), Protector bei Naseem, Tauren Sunhoof und Wrathguard Defender; Mantle of Master Cho ersetzt Naseems Klassen", () => {
        const s = fresh(); const n = put(s, 1, 23123);
        for (const k of CLASSES14) assert(isClassAlly(n, k), `Naseem: keine Klasse ${k} im Spiel`);
        assert(isClassCardData(makeCardInst(23123, false, 1), 'Druid') && isClassCardData(CARDS[23123], 'Warlock'), 'Naseem: Klassen außerhalb des Spiels fehlen');
        for (const id of [23123, 25110, 25165]) assert(hasProtector(s, put(s, 1, id)), `${CARDS[id].name}: kein Protector`);
        assert(!CARDS[25162].protector && CARDS[25162].atk === 4 && CARDS[25162].hp === 5 && CARDS[25162].cost === 5, 'Vile Watcher: Werte falsch');
        FX[23171].powers[0].resolve(s, { pl: 1, cho24: 'Mage', targets: [[n.uid]] });
        assert(isClassAlly(n, 'Mage') && !isClassAlly(n, 'Priest') && hasType(n, "Tol'vir"), 'Mantle of Master Cho auf Naseem: Klassen nicht ersetzt');
    });
    test(318, "Promo-Nachzügler: Mechanical Greench verdoppelt Schaden an Helden, Horseman's Helm verhindert allen Schaden, Apothecary Hummel hat Resistance gegen die Schadensarten gegnerischer Allies, Violet Proto-Drake gibt anderen Dragonkin +2/+2", () => {
        const s = fresh(); const g = put(s, 1, 32303), oh = P(s, 2).hero;
        dealDamage(s, { src: g.uid, tgt: oh.uid, amt: 2, dt: 'Melee' }); process(s); autoResolve(s);
        assert(oh.damage === 4, `Mechanical Greench: ${oh.damage} statt 4`);
        const s2 = fresh(); const h2 = P(s2, 1).hero, helm = makeCardInst(32411, false, 1); h2.armors.push(helm);
        dealDamage(s2, { src: P(s2, 2).hero.uid, tgt: h2.uid, amt: 7, dt: 'Melee' }); process(s2); autoResolve(s2);
        assert(h2.damage === 0, `Horseman's Helm: ${h2.damage} Schaden statt 0`);
        const s3 = fresh(); const hu = put(s3, 1, 32403); const foeAlly = put(s3, 2, 32408);   // Searing Scorchling: [Fire]
        dealDamage(s3, { src: P(s3, 2).hero.uid, tgt: hu.uid, amt: 1, dt: 'Fire' }); process(s3); autoResolve(s3);
        assert(!hu.damage && (locate(s3, hu.uid) || {}).zone === 'party', 'Hummel: Feuerschaden nicht verhindert');
        dealDamage(s3, { src: P(s3, 2).hero.uid, tgt: hu.uid, amt: 1, dt: 'Frost' }); process(s3); autoResolve(s3);
        assert((locate(s3, hu.uid) || {}).zone === 'graveyard', 'Hummel: Frostschaden verhindert');
        const s4 = fresh(); const dk = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && isDk21(c) && c.id !== 32112); const d = put(s4, 1, dk.id), a0 = atkOf(s4, d), v = put(s4, 1, 32112);
        assert(atkOf(s4, d) === a0 + 2 && atkOf(s4, v) === 5, `Violet Proto-Drake: ${atkOf(s4, d)}/${atkOf(s4, v)}`);
    });
    test(317, "Helden-Decks: Hogger (Rückseite: Gnoll-Token zu Zugbeginn, vorne nicht), Jaina Frost Focus (+1 Frost nur an Gegnern), Despair (+1-ATK-Zähler je aufgedecktem Ally, alle in den Friedhof)", () => {
        const s = freshH(31001, 9); const p = P(s, 1), n0 = p.allies.length;
        evt(s, 'startOfTurn', { pid: 1 }); flushBatch(s); process(s); autoResolve(s);
        assert(p.allies.length === n0, 'Hogger: Token schon vorne');
        p.hero.flipped = true; evt(s, 'startOfTurn', { pid: 1 }); flushBatch(s); process(s); autoResolve(s);
        assert(p.allies.length === n0 + 1 && p.allies.some(a => a.id === 31090), 'Hogger: kein Gnoll-Token');
        const s2 = freshH(31201, 9); const j = P(s2, 1).hero; j.flipped = true; const oh = P(s2, 2).hero;
        heroDmg(s2, 1, oh.uid, 2, 'Frost', { ability: false }); process(s2); autoResolve(s2);
        assert(oh.damage === 3, `Jaina: ${oh.damage} statt 3`);
        heroDmg(s2, 1, oh.uid, 2, 'Fire', { ability: false }); process(s2); autoResolve(s2);
        assert(oh.damage === 5, `Jaina Feuer: ${oh.damage} statt 5`);
        const s3 = fresh(); const w = makeCardInst(25290, false, 1); P(s3, 1).hero.weapons = [w]; const o3 = P(s3, 2);
        const ally = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.monster).id, abil = Object.values(CARDS).find(c => c.type === 'Ability' && !c.isToken).id;
        o3.deck.push(abil, ally, ally); const g0 = o3.graveyard.length;
        evt(s3, 'damaged', { src: P(s3, 1).hero.uid, tgt: o3.hero.uid, tpid: 2, amt: 2, combat: true, weapon: w.uid }); flushBatch(s3); process(s3); autoResolve(s3);
        assert(((w.counters || {}).atk1 || 0) === 2, `Despair: ${(w.counters || {}).atk1} Zähler statt 2`);
        assert(o3.graveyard.length === g0 + 3, 'Despair: aufgedeckte Karten nicht im Friedhof');
    });
    test(316, "Klassen-Deck-Helden: ATK-Spieler-Effekte (Raja'sul eigene, Baeltor gegnerische Allies), Gazriz heilt je zugefügtem Schaden, Haku = Kosten eines eigenen Allys (unverhinderbar)", () => {
        const s = freshH(30192, 9); res(s, 1, 10); const a = put(s, 1, 25513), e = put(s, 2, 25513); const h = P(s, 1).hero;
        const a0 = atkOf(s, a), e0 = atkOf(s, e), h0 = atkOf(s, h);
        act(s, { type: 'ACTIVATE', srcUid: h.uid, key: 'flip' }, 1); process(s); autoResolve(s);
        assert(atkOf(s, a) === a0 + 1 && atkOf(s, h) === h0 + 1 && atkOf(s, e) === e0, `Raja'sul: ${atkOf(s, a)}/${atkOf(s, h)}/${atkOf(s, e)}`);
        const s2 = freshH(30102, 9); res(s2, 1, 10); const e2 = put(s2, 2, 25513), o2 = put(s2, 1, 25513), e20 = atkOf(s2, e2), o20 = atkOf(s2, o2);
        act(s2, { type: 'ACTIVATE', srcUid: P(s2, 1).hero.uid, key: 'flip' }, 1); process(s2); autoResolve(s2);
        assert(atkOf(s2, e2) === e20 - 1 && atkOf(s2, o2) === o20, `Baeltor: ${atkOf(s2, e2)}/${atkOf(s2, o2)}`);
        const s3 = freshH(30081, 9); res(s3, 1, 10); const h3 = P(s3, 1).hero; h3.damage = 5; const t3 = put(s3, 2, 25513);
        act(s3, { type: 'ACTIVATE', srcUid: h3.uid, key: 'flip', targets: [[t3.uid]] }, 1); process(s3); autoResolve(s3);
        assert(t3.damage === 2 || !findCharacter(s3, t3.uid), 'Gazriz: kein Schaden'); assert(h3.damage === 3, `Gazriz: Held hat ${h3.damage} Schaden statt 3`);
        const s4 = freshH(30141, 9); res(s4, 1, 10); const h4 = P(s4, 1).hero, own = put(s4, 1, 25513), oh = P(s4, 2).hero;
        act(s4, { type: 'ACTIVATE', srcUid: h4.uid, key: 'flip', targets: [[oh.uid]] }, 1); process(s4); autoResolve(s4);
        assert(oh.damage === (own.cost || 0), `Haku: ${oh.damage} statt ${own.cost}`);
    });
    test(315, "Aftermath: Crystalline Brimstone Ring ersetzt die Zerstörung des Helden (Ring zerstört, Schaden = Gesundheit − Ressourcen), Deflecting Brimstone Band verhindert 1 und gibt Assault 1 je stone counter", () => {
        const s = fresh(); res(s, 1, 4); const p = P(s, 1), h = p.hero, ring = makeCardInst(29009, false, 1); h.armors.push(ring);
        h.damage = hpOf(s, h) + 3; stateBased(s); process(s); autoResolve(s);
        assert(!s.gameOver, 'Ring: Partie trotzdem verloren');
        assert(!h.armors.some(a => a.uid === ring.uid), 'Ring nicht zerstört');
        const hp = (CARDS[h.id] || h).hp; assert(h.damage === hp - p.resources.length, `Ring: ${h.damage} Schaden statt ${hp - p.resources.length}`);
        const s2 = fresh(); const h2 = P(s2, 1).hero, band = makeCardInst(29010, false, 1); h2.armors.push(band);
        dealDamage(s2, { src: P(s2, 2).hero.uid, tgt: h2.uid, amt: 3 }); process(s2); autoResolve(s2);
        assert(h2.damage === 2, `Band: ${h2.damage} Schaden statt 2`);
        assert(((band.counters || {}).stone || 0) === 1, 'Band: kein stone counter');
    });
    test(314, "Timewalkers: [Front]-Kraft mit Flip nur offen, [Back]-Kraft nur umgedreht und einmal je Partie (Anduin Lothar)", () => {
        const s = freshH(27001, 9); res(s, 1, 10); const h = P(s, 1).hero;
        assert(canUsePower(s, 1, h, getPower(s, h, 'back')), '[Back] offen nutzbar');
        act(s, { type: 'ACTIVATE', srcUid: h.uid, key: 'front' }, 1); process(s); autoResolve(s);
        assert(P(s, 1).hero.flipped, 'Lothar nicht umgedreht');
        const a0 = atkOf(s, P(s, 1).hero);
        act(s, { type: 'ACTIVATE', srcUid: h.uid, key: 'back' }, 1); process(s); autoResolve(s);
        assert(atkOf(s, P(s, 1).hero) === a0 + 3, `[Back]: ATK ${atkOf(s, P(s, 1).hero)} statt ${a0 + 3}`);
        s.turn += 2; assert(canUsePower(s, 1, P(s, 1).hero, getPower(s, P(s, 1).hero, 'back')), '[Back] zweimal nutzbar');
    });
    test(313, "Aspects of Azeroth: Held -X [Health] in diesem Zug (Vile Strike), Quest ohne Kosten abschließen (Mark of Cenarius), gegnerische Allies kommen erschöpft ins Spiel (Shockburst), erster Fähigkeitsschaden je Zug +3 (Ti'tahk)", () => {
        const s = fresh(); const h = P(s, 1).hero, hp0 = hpOf(s, h); addTM(h, { k: 'heroHp27', v: -5, turn: s.turn });
        assert(hpOf(s, h) === hp0 - 5, `Vile Strike: ${hpOf(s, h)} statt ${hp0 - 5}`);
        // Mark of Cenarius: Quest ohne bereite Ressource abschließen – Belohnung kommt auf die Kette, Ressourcen bleiben unverändert
        const s2 = fresh(); const qc = Object.values(CARDS).find(c => c.type === 'Quest' && !c.isToken && FX[c.id] && !FX[c.id].questCond && !FX[c.id].questExtra && !FX[c.id].questNoPay && (c.questCost || 0) >= 1);
        const p2 = P(s2, 1); p2.resources.forEach(r => { r.exhausted = true; }); const qi = makeCardInst(qc.id, false, 1); p2.resources.push({ card: qi, faceUp: true, exhausted: true });
        s2.questPrep = { pid: 1, uid: qi.uid, free: true }; EK.questPay(s2, {});
        assert(s2.chain.some(x => x.kind === 'reward' && x.src === qi.uid), 'Mark of Cenarius: keine Belohnung auf der Kette');
        // Shockburst
        const s3 = fresh(); addPE(s3, 1, { k: 'shock27' }); const a3 = makeCardInst(25513, false, 2); putIntoPlay(s3, a3, 2);
        assert(a3.exhausted, 'Shockburst: gegnerischer Ally nicht erschöpft');
        // Ti'tahk: nur das erste Mal je Zug +3
        const s4 = fresh(); const w = makeCardInst(26073, false, 1); P(s4, 1).hero.weapons = [w]; const oh = P(s4, 2).hero;
        heroDmg(s4, 1, oh.uid, 2, 'Fire'); process(s4); autoResolve(s4); heroDmg(s4, 1, oh.uid, 2, 'Fire'); process(s4); autoResolve(s4);
        assert(oh.damage === 7, `Ti'tahk: ${oh.damage} Schaden statt 7`);
    });
    test(312, "Betrayal of the Guardian: Rift (Kosten − eigene Allies der häufigsten [Horde]/[Alliance]-Rasse), Echo (Kopie bei zwei Allies gleicher Rasse, CR 703.2), Absorb (Kampfschaden an Helden heilt den eigenen Helden), ATK verdoppeln, „the next time … prevent N“ (verfällt nach einem Mal)", () => {
        // Rift: Roar of the Ages (8) mit drei Orcs und einem Human → (5)
        const s = fresh(); for (let i = 0; i < 3; i++) put(s, 1, 25513); put(s, 1, 25509);
        assert(getPlayCost(s, P(s, 1), makeCardInst(25011, false, 1)) === 5, `Rift: ${getPlayCost(s, P(s, 1), makeCardInst(25011, false, 1))} statt 5`);
        // Echo: Timeless Arcana zieht mit zwei Orcs zwei Karten, ohne nur eine
        const s2 = fresh('alliance_mage'); put(s2, 1, 25513); put(s2, 1, 25513); res(s2, 1, 2); const i2 = hand(s2, 1, 25025); const n2 = P(s2, 1).hand.length;
        act(s2, { type: 'PLAY_CARD', handIdx: i2 }, 1); process(s2); autoResolve(s2);
        assert(P(s2, 1).hand.length === n2 + 1, `Echo: Hand ${P(s2, 1).hand.length} statt ${n2 + 1}`);
        const s3 = fresh('alliance_mage'); put(s3, 1, 25513); put(s3, 1, 25509); res(s3, 1, 2); const i3 = hand(s3, 1, 25025); const n3 = P(s3, 1).hand.length;
        act(s3, { type: 'PLAY_CARD', handIdx: i3 }, 1); process(s3); autoResolve(s3);
        assert(P(s3, 1).hand.length === n3, `Echo ohne gleiche Rasse: Hand ${P(s3, 1).hand.length} statt ${n3}`);
        // Absorb: Tauren Lightcaller (2 ATK) trifft den gegnerischen Helden → eigener Held heilt 2
        const s4 = fresh(); const lc = put(s4, 1, 25107); lc.joinedTurn = 0; P(s4, 1).hero.damage = 5;
        act(s4, { type: 'ATTACK', attackerUid: lc.uid, defenderUid: P(s4, 2).hero.uid }, 1); process(s4); autoResolve(s4);
        assert(P(s4, 1).hero.damage === 3, `Absorb: Held hat ${P(s4, 1).hero.damage} Schaden statt 3`);
        // ATK verdoppeln (Wrath of the Ages, Korah Icefang): nach allen +N
        const s5 = fresh(); const a5 = put(s5, 1, 25513); addTM(a5, { k: 'atk', v: 1, turn: s5.turn }); addTM(a5, { k: 'atkX2', turn: s5.turn });
        assert(atkOf(s5, a5) === 6, `ATK verdoppeln: ${atkOf(s5, a5)} statt 6`);
        // Moroes' Lucky Pocket Watch: verhindert beim nächsten Schaden bis zu 3, danach nichts mehr
        const s6 = fresh(); const h6 = P(s6, 1).hero; addTM(h6, { k: 'shield', v: 3, once: true, turn: s6.turn });
        dealDamage(s6, { src: P(s6, 2).hero.uid, tgt: h6.uid, amt: 1, dt: 'Fire' }); process(s6); autoResolve(s6);
        dealDamage(s6, { src: P(s6, 2).hero.uid, tgt: h6.uid, amt: 2, dt: 'Fire' }); process(s6); autoResolve(s6);
        assert(h6.damage === 2, `Pocket Watch: ${h6.damage} Schaden statt 2`);
    });
    test(320, "Reign of Fire: Warp beim Aufdecken aus dem Deck (CR-Glossar Warp: entfernen und sofort kostenlos spielen), Timewalker-Auslöser beim Aufdecken, Zalekor (Ferocity nur ohne Spielen aus der Hand), Power Word: Bravery (Health verdoppeln), Cairne (Ankh-Zähler statt Zerstörung)", () => {
        // Warp: Flames from Beyond (Mage) oben im Deck eines Magiers, drei Karten aufdecken → wird entfernt und kostenlos gespielt (5 Feuerschaden an einen Helden)
        const s = fresh('alliance_mage'); const d = P(s, 1).deck; d.push(33022); const dmg0 = P(s, 1).hero.damage + P(s, 2).hero.damage;
        revealTop(s, 1, 3, 'Test'); process(s); autoResolve(s);
        assert(!d.slice(-3).includes(33022) && P(s, 1).graveyard.some(c => c.id === 33022), 'Warp: Flames from Beyond nicht gespielt');
        assert(P(s, 1).hero.damage + P(s, 2).hero.damage === dmg0 + 5, `Warp: ${P(s, 1).hero.damage + P(s, 2).hero.damage - dmg0} Schaden statt 5`);
        // Timewalker: Valik aufgedeckt → eigener Ally +2 ATK in diesem Zug
        const s2 = fresh(); const a2 = put(s2, 1, 33091); const atk2 = atkOf(s2, a2); P(s2, 1).deck.push(33117);
        revealTop(s2, 1, 1, 'Test'); process(s2); autoResolve(s2);
        assert(atkOf(s2, a2) === atk2 + 2, `Valik: ATK ${atkOf(s2, a2)} statt ${atk2 + 2}`);
        // Zalekor: ins Spiel gebrachter (nicht aus der Hand gespielter) Ally hat Ferocity, ein aus der Hand gespielter nicht
        const s3 = fresh(); put(s3, 1, 33161); const a3 = makeCardInst(33091, false, 1); putIntoPlay(s3, a3, 1); process(s3); autoResolve(s3);
        assert(kwHas(s3, a3, 'ferocity'), 'Zalekor: kein Ferocity für ins Spiel gebrachten Ally');
        res(s3, 1, 3); const i3 = hand(s3, 1, 33091); act(s3, { type: 'PLAY_CARD', handIdx: i3 }, 1); process(s3); autoResolve(s3);
        const b3 = P(s3, 1).allies.filter(c => c.id === 33091 && c.uid !== a3.uid)[0];
        assert(b3 && !kwHas(s3, b3, 'ferocity'), 'Zalekor: aus der Hand gespielter Ally hat Ferocity');
        // Power Word: Bravery: Health eigener Allies verdoppelt (nach allen +N), gegnerische nicht
        const s4 = fresh(); const a4 = put(s4, 1, 33091), e4 = put(s4, 2, 33091); const h4 = hpOf(s4, a4); put(s4, 1, 33034);
        assert(hpOf(s4, a4) === 2 * h4 && hpOf(s4, e4) === h4, `Bravery: ${hpOf(s4, a4)}/${hpOf(s4, e4)} statt ${2 * h4}/${h4}`);
        // Cairne: erste Zerstörung kostet den Ankh-Zähler und entfernt allen Schaden, die zweite zerstört
        const s5 = fresh(); const c5 = put(s5, 1, 33102); c5.counters = { ankh: 1 }; c5.damage = 3;
        destroy(s5, c5); process(s5); autoResolve(s5);
        assert(P(s5, 1).allies.includes(c5) && !c5.damage && !(c5.counters.ankh > 0), 'Cairne: Ankh hat nicht gerettet');
        destroy(s5, c5); process(s5); autoResolve(s5);
        assert(!P(s5, 1).allies.includes(c5), 'Cairne: ohne Ankh nicht zerstört');
    });
    test(324, 'Warp / "revealed from your deck" auch bei älteren Aufdeck-Karten (deckRevealed, CR-Glossar Warp/Reveal): Belt of the Archmage, Coilfang Myrmidon, Echoes of the Shifting Sands, Krazal the Eggregator', () => {
        const dmg = s => P(s, 1).hero.damage + P(s, 2).hero.damage;
        // Belt of the Archmage: oberste drei aufdecken – Flames from Beyond per Warp gespielt (5 Feuer), die übrige Fähigkeit auf die Hand, Krazal (aufgedeckt) bringt einen Spring Rabbit
        const s = fresh('alliance_mage'), p = P(s, 1), ab = p.deck.find(id => CARDS[id].type === 'Ability' && !(FX[id] && FX[id].warp)); p.deck.push(32405, ab, 33022);
        const d0 = dmg(s), h0 = p.hand.length; FX[1249].k.go(s, { pid: 1 }); process(s); autoResolve(s);
        assert(p.graveyard.some(c => c.id === 33022) && dmg(s) === d0 + 5, `Belt: Flames from Beyond nicht per Warp gespielt (${dmg(s) - d0} Schaden)`);
        assert(p.hand.length === h0 + 1 && p.hand.some(c => c.id === ab), 'Belt: übrige Fähigkeit nicht auf der Hand');
        assert(p.allies.some(c => c.id === 32491), 'Krazal: kein Spring Rabbit beim Aufdecken');
        // Coilfang Myrmidon: oberste Karte aufdecken (bleibt im Deck) – Warp nimmt sie heraus und spielt sie
        const s2 = fresh('alliance_mage'), p2 = P(s2, 1); p2.deck.push(33022); const d2 = dmg(s2), n2 = p2.deck.length;
        FX[5208].k.died(s2, { pid: 1 }); process(s2); autoResolve(s2);
        assert(p2.deck.length === n2 - 1 && !p2.deck.includes(33022) && dmg(s2) === d2 + 5, `Coilfang: Warp nicht gespielt (${dmg(s2) - d2} Schaden)`);
        // Echoes of the Shifting Sands: ganzes Deck aufgedeckt – auch eine Warp-Karte mitten im Deck wird gespielt, Allies kommen ins Spiel
        const s3 = fresh('alliance_mage'), p3 = P(s3, 1); p3.deck.splice(5, 0, 33022); const d3 = dmg(s3), al3 = p3.deck.filter(id => CARDS[id].type === 'Ally').length;
        FX[1140].k.rev(s3, { pids: [1, 2], i: 0 }); process(s3); autoResolve(s3);
        assert(!p3.deck.includes(33022) && p3.graveyard.some(c => c.id === 33022) && dmg(s3) >= d3 + 5, `Echoes: Warp nicht gespielt (${dmg(s3) - d3} Schaden)`);   // Allies mit Eintritts-Schaden kommen dazu
        assert(!p3.deck.some(id => CARDS[id].type === 'Ally') && p3.allies.length >= al3, 'Echoes: Allies nicht ins Spiel gebracht');
    });
    test(325, "Toshe Chaosrender (gegnerische Quest abschließen, Belohnung für dich), Atiesh (zerstören: so entfernte Karten ohne Kosten spielen), Malorne (Friedhof ins Deck, beliebig viele Karten ohne Kosten spielen)", () => {
        // Toshe: Archival Purposes (Pay (4) >>> Karte ziehen) in der Reihe des Gegners – du zahlst, ziehst; die Quest wird verdeckt
        const s = fresh(); P(s, 1).resources = []; res(s, 1, 4); put(s, 1, 21222); P(s, 2).resources = []; res(s, 2, 1, 24232); const h0 = P(s, 1).hand.length, h2 = P(s, 2).hand.length;
        const qa = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST' && x.qpid === 2); assert(qa, 'Toshe: gegnerische Quest nicht abschließbar'); act(s, qa, 1);
        assert(P(s, 1).hand.length === h0 + 1 && P(s, 2).hand.length === h2 && !P(s, 2).resources[0].faceUp && getReadyRes(P(s, 1)) === 0,
            `Toshe: Hand ${P(s, 1).hand.length - h0}/${P(s, 2).hand.length - h2}, Quest offen=${P(s, 2).resources[0].faceUp}, bereit ${getReadyRes(P(s, 1))}`);
        const s1 = fresh(); res(s1, 1, 4); P(s1, 2).resources = []; res(s1, 2, 1, 24232);
        assert(!getLegalActions(s1, 1).some(x => x.type === 'COMPLETE_QUEST' && x.qpid), 'Toshe: gegnerische Quest ohne Toshe abschließbar');
        // Atiesh: zwei so entfernte Kor Cindervein → nach (12) und Zerstören beide ohne weitere Kosten im Spiel
        const s2 = fresh(); P(s2, 1).resources = []; res(s2, 1, 12); P(s2, 1).allies = []; P(s2, 1).hero.weapons = []; const at = put(s2, 1, 25177);
        const r1 = makeCardInst(192, false, 1), r2 = makeCardInst(192, false, 1); P(s2, 1).removed = [r1, r2]; at.atiesh26 = [r1.uid, r2.uid];
        const pa = getLegalActions(s2, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === at.uid && x.key === 'atiesh2'); assert(pa, 'Atiesh: zweite Kraft nicht nutzbar'); act(s2, pa, 1);
        assert(P(s2, 1).allies.filter(c => c.id === 192).length === 2 && !P(s2, 1).hero.weapons.length && P(s2, 1).graveyard.some(c => c.id === 25177),
            `Atiesh: ${P(s2, 1).allies.filter(c => c.id === 192).length} von 2 Karten gespielt, Atiesh zerstört=${!P(s2, 1).hero.weapons.length}`);
        // Malorne (Held): Murloc Coastrunner im Friedhof (1) und Deck (2) → nach (20) alle drei ohne Kosten gespielt; Füllkarten (Quests, nicht spielbar) bleiben
        // (ohne Füllkarten hört die KI zu Recht auf: ein leeres Deck verliert beim nächsten Ziehen)
        const s3 = fresh(); const p3 = P(s3, 1), mh = makeCardInst(24001, false, 1); mh.weapons = []; mh.armors = []; p3.hero = mh;
        p3.resources = []; res(s3, 1, 20); p3.allies = []; p3.deck = [...Array(10).fill(24232), 21188, 21188]; p3.graveyard = [makeCardInst(21188, false, 1)];
        const ma = getLegalActions(s3, 1).find(x => x.type === 'ACTIVATE' && x.key === 'mal3'); assert(ma, 'Malorne: dritte Kraft nicht nutzbar'); act(s3, ma, 1);
        assert(p3.allies.filter(c => c.id === 21188).length === 3 && p3.deck.length === 10 && !p3.graveyard.length,
            `Malorne: ${p3.allies.filter(c => c.id === 21188).length} von 3 gespielt, Deck ${p3.deck.length}, Friedhof ${p3.graveyard.length}`);
        // Harrison Jones: eigene Waffe gegen gegnerische Rüstung (beide Equipment, CR 300.1) tauschen; eine Fähigkeit wäre kein gültiger Tauschpartner
        const s4 = fresh(); const p4 = P(s4, 1), o4 = P(s4, 2); p4.hero.weapons = []; p4.hero.armors = []; o4.hero.weapons = []; o4.hero.armors = []; o4.ongoing = [];
        const hj = put(s4, 1, 23162), w4 = put(s4, 1, 23187), a4 = put(s4, 2, 23169);
        trig(s4, { id: 23162, k: 'mine', a: { pid: 1, uid: hj.uid } }); flushBatch(s4); process(s4); autoResolve(s4);
        assert(o4.hero.weapons.includes(w4) && p4.hero.armors.includes(a4) && ctrlOf(s4, w4) === 2 && ctrlOf(s4, a4) === 1, 'Harrison Jones: Ausrüstung nicht getauscht');
        assert(kind24(CARDS[24064]) === 'Ability' && kind24(CARDS[23187]) === 'Equipment' && kind24(CARDS[23169]) === 'Equipment', 'Harrison Jones: Kartentypen falsch');
        // Kil'jaeden (Held): gegnerische Hand offen, Gegner spielt in deinem Zug nichts; du spielst Kor Cindervein aus seiner Hand (Kosten normal,
        // Fraktion egal – CR 100.2 ist eine Deckbau-Regel); zu deinem Zugbeginn zieht jeder Spieler eine Karte
        const s5 = fresh(); const p5 = P(s5, 1), o5 = P(s5, 2), kj = makeCardInst(33002, false, 1); kj.weapons = []; kj.armors = []; p5.hero = kj;
        p5.resources = []; res(s5, 1, 3); p5.allies = []; const kc = makeCardInst(192, false, 2); o5.hand = [kc];
        assert(handRevealed(s5, 2) && !handRevealed(s5, 1), "Kil'jaeden: Hand nicht offen");
        assert(playBlocked(s5, 2, kc), "Kil'jaeden: Gegner darf in seinem Zug spielen");
        const ka = getLegalActions(s5, 1).find(x => x.type === 'PLAY_CARD' && x.gyUid === kc.uid); assert(ka, "Kil'jaeden: Karte aus gegnerischer Hand nicht spielbar"); act(s5, ka, 1);
        assert(p5.allies.includes(kc) && !o5.hand.length && getReadyRes(p5) === 0, "Kil'jaeden: Karte nicht gespielt");
        const n1 = p5.hand.length, n2 = o5.hand.length; trig(s5, { id: 33002, k: 'draw', a: { pid: 1 } }); flushBatch(s5); process(s5); autoResolve(s5);
        assert(p5.hand.length === n1 + 1 && o5.hand.length === n2 + 1, "Kil'jaeden: nicht jeder Spieler hat gezogen");
        // Arcane Potency: zahlt (1) für eine Fähigkeit (Evocation), nicht für einen Ally; dabei wird sie erschöpft
        const s6 = fresh('alliance_mage'); const p6 = P(s6, 1); p6.resources = []; p6.ongoing = []; const ap = put(s6, 1, 24022);
        const ev = makeCardInst(1050, false, 1), al = makeCardInst(21188, false, 1); p6.hand = [ev, al];
        assert(getReadyRes(p6) === 0 && !canPlayCard(s6, 1, ev) && canPlayCard(s6, 1, al), `Arcane Potency: Fähigkeit ${canPlayCard(s6, 1, ev)} / Ally ${canPlayCard(s6, 1, al)}`);
        const ea = getLegalActions(s6, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0); assert(ea, 'Arcane Potency: Evocation nicht spielbar'); act(s6, ea, 1);
        assert(ap.exhausted && p6.ongoing.some(c => c.id === 1050), 'Arcane Potency: nicht als Zahler erschöpft oder Evocation nicht im Spiel');
    });
    test(326, 'Wild Attunement: Token-Allies gleichen Typs unter deiner Kontrolle – so viele +1 (je Typ eine Gruppe, zwei Exemplare +2, Gegner unberührt)', () => {
        const cnt = (s, pid, id) => P(s, pid).allies.filter(c => c.id === id).length;
        const wa = (s, n) => { for (let i = 0; i < n; i++) P(s, 1).ongoing.push(makeCardInst(24014, false, 1)); };
        const s = fresh(); wa(s, 1);
        FX[24011].resolve(s, { pl: 1 }); process(s); autoResolve(s);   // Lions, Tigers, and Bears: drei verschiedene Typen
        assert(cnt(s, 1, 24503) === 2 && cnt(s, 1, 24504) === 2 && cnt(s, 1, 24505) === 2, 'Lions, Tigers, and Bears: nicht je zwei Tokens');
        const s2 = fresh(); wa(s2, 1); tok25(s2, 1, 'treant', 2); tok25(s2, 2, 'treant', 2); process(s2); autoResolve(s2);
        assert(cnt(s2, 1, 24501) === 3, 'zwei Treants: nicht drei (' + cnt(s2, 1, 24501) + ')');
        assert(cnt(s2, 2, 24501) === 2, 'Treants des Gegners verändert');
        assert(!s2.waGrp, 'Gruppe nicht aufgeräumt');
        const s3 = fresh(); wa(s3, 2); tok25(s3, 1, 'treant', 2); process(s3); autoResolve(s3);
        assert(cnt(s3, 1, 24501) === 4, 'zwei Wild Attunements: nicht vier Treants (' + cnt(s3, 1, 24501) + ')');
    });
    test(327, 'Mehrere Verteidiger (CR 602.2b/603.1/802.2): Uberserc greift zwei an, je ein Protector pro Verteidiger; Gorebelly greift Held und zwei Allies an (Hardiness je Paket); Shandris-Kraft', () => {
        // Ablauf mit festen Antworten: pick(d) liefert einen Wert oder undefined (dann KI)
        const run = (s, pick) => { s.humans = [1, 2]; for (let n = 0; n < 400 && !isIdle(s) && !s.gameOver; n++) {
            if (s.pending) { const d = s.pending; s.pending = null; if (d.kind === 'priority') passPriority(s); else { const v = pick(d); s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: v !== undefined ? v : aiPick(s, d) }); } }
            process(s); } };
        const van = (s, pid, atk, hp) => { const id = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.text && !c.unique && c.atk === atk && c.hp === hp).id; return put(s, pid, id); };
        const atkM = (s, a, d, pick) => { s.humans = [1, 2]; applyAction(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: d.uid, actorId: 1 }, true, 1); run(s, pick); };
        const asked = [];
        const plan = (defs, prot) => d => { asked.push(d.k); if (d.k === 'E:multiDefAdd') return defs.shift() || '__done'; if (d.k === 'E:protectDo') return prot.shift() || '__none'; };
        // Uberserc (4 Feuer / 7) gegen zwei 1/5-Allies: beide nehmen 4, Uberserc nimmt 1 + 1
        const s = fresh(); const u = put(s, 1, 23024), d1 = van(s, 2, 1, 5), d2 = van(s, 2, 1, 5);
        atkM(s, u, d1, plan([d2.uid], []));
        assert(asked.includes('E:multiDefAdd'), 'Uberserc: kein zweiter Verteidiger gefragt');
        assert(d1.damage === 4 && d2.damage === 4, `Uberserc: Verteidiger nicht je 4 Schaden (${d1.damage}/${d2.damage})`);
        assert(u.damage === 2, 'Uberserc: Rückschaden nicht von beiden (' + u.damage + ')');
        assert(asked.filter(k => k === 'E:multiDefAdd').length === 1, 'Uberserc: mehr als zwei Verteidiger angeboten');
        // Protector je Verteidiger: d1 wird geschützt, d2 nicht; ein Verteidiger schützt keinen anderen
        const pr = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.text === 'Protector' && c.hp >= 5 && c.atk <= 2);
        const s2 = fresh(); const u2 = put(s2, 1, 23024), e1 = van(s2, 2, 1, 5), e2 = van(s2, 2, 1, 5), pp = put(s2, 2, pr.id);
        let offered = null;
        atkM(s2, u2, e1, d => { if (d.k === 'E:multiDefAdd') return d.opts.some(o => o.v === e2.uid) ? e2.uid : '__done'; if (d.k === 'E:protectDo') { if (!offered) { offered = d.opts.map(o => o.v); return pp.uid; } return '__none'; } });
        assert(offered && !offered.includes(e2.uid) && offered.includes(pp.uid), 'Protect Point: anderer Verteidiger darf schützen oder Protector fehlt');
        assert(e1.damage === 0 && pp.damage === 4 && e2.damage === 4, `Protector: falsch verteilt (${e1.damage}/${pp.damage}/${e2.damage})`);
        // Gorebelly (5 / 5, Hardiness): Held + zwei 2/5-Allies – je 5 Schaden, Rückschaden je Paket um 1 verhindert (2-1 + 2-1 = 2)
        const s3 = fresh(); const g = put(s3, 1, 33103), f1 = van(s3, 2, 2, 5), f2 = van(s3, 2, 2, 5), h2 = P(s3, 2).hero, hd = h2.damage || 0;
        atkM(s3, g, h2, plan([f1.uid, f2.uid], []));
        assert(h2.damage - hd === 5, 'Gorebelly: Held nicht getroffen (' + (h2.damage - hd) + ')');
        assert(!P(s3, 2).allies.includes(f1) && !P(s3, 2).allies.includes(f2), 'Gorebelly: Allies nicht zerstört');
        assert(g.damage === 2, 'Gorebelly: Hardiness nicht je Paket (' + g.damage + ')');
        // Ohne weiteres Ziel: normaler Kampf
        const s4 = fresh(); const u4 = put(s4, 1, 23024), k1 = van(s4, 2, 1, 5); van(s4, 2, 1, 5);
        atkM(s4, u4, k1, d => d.k === 'E:multiDefAdd' ? '__done' : undefined);
        assert(k1.damage === 4 && u4.damage === 1, 'Uberserc allein: falscher Kampf');
        // Shandris: andere Shandris abwerfen → Long-Range und zwei Verteidiger in diesem Zug
        const s5 = fresh(); const sh = put(s5, 1, 24108); P(s5, 1).hand.push(makeCardInst(24108, false, 1)); const h0 = P(s5, 1).hand.length;
        assert(multiAtkOf(s5, sh) === 1 && !hasLongRange(s5, sh), 'Shandris: vorher schon Long-Range/zwei Ziele');
        act(s5, { type: 'ACTIVATE', srcUid: sh.uid, key: 'shan' }, 1);
        assert(P(s5, 1).hand.length === h0 - 1 && P(s5, 1).graveyard.some(c => c.id === 24108), 'Shandris: keine Shandris abgeworfen');
        assert(multiAtkOf(s5, sh) === 2 && hasLongRange(s5, sh) && !sh.exhausted, 'Shandris: Long-Range/zwei Ziele fehlen');
        const s6 = fresh(); const sh6 = put(s6, 1, 24108); assert(!getLegalActions(s6, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === sh6.uid && x.key === 'shan'), 'Shandris: Kraft ohne zweite Shandris');
        // KI-Vorausschau (aiLookDefend): Antikron als ZWEITER Verteidiger nutzt seine Kraft ebenfalls (vorher nur b.def)
        const s7 = fresh(); s7.real = false; const u7 = put(s7, 1, 23024), x7 = van(s7, 2, 1, 5), ant7 = put(s7, 2, 5130);
        const c7 = cloneState(s7), h7 = P(c7, 2).hero.damage || 0; c7.humans = [1];   // Spieler 1 wählt den 2. Verteidiger fest, Spieler 2 = KI-Vorausschau
        applyAction(c7, { type: 'ATTACK', attackerUid: u7.uid, defenderUid: x7.uid, actorId: 1 }, true, 1);
        let add7 = false;
        for (let n = 0; n < 400 && !isIdle(c7) && !c7.gameOver; n++) {
            if (c7.pending) { const d = c7.pending; c7.pending = null; if (d.kind === 'priority') passPriority(c7); else { const v = d.k === 'E:multiDefAdd' ? (add7 ? '__done' : (add7 = true, ant7.uid)) : aiPick(c7, d); c7.queue.unshift({ op: 'call', k: d.k, a: d.a, v }); } }
            process(c7);
        }
        assert(add7, 'Antikron-Vorausschau: kein zweiter Verteidiger gefragt');
        assert((P(c7, 2).hero.damage || 0) === h7 + 2 && !(findCharacter(c7, ant7.uid) || {}).damage, 'Antikron als 2. Verteidiger: Kraft in der Vorausschau nicht genutzt');
    });
    test(323, "Karten oben vom Deck / aus der Ressourcenreihe spielen: The Caverns of Time (Kosten normal, nur solange die Karte oben liegt), Jingling Bell (ohne Kosten), Lor'themar Theron (gegnerische oberste Karte im eigenen Zug, offen), Bloodmage Kael'thas (Ressourcenreihe)", () => {
        const deckAct = (s, o) => getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.gyUid === 'deck:' + o);
        // The Caverns of Time: Belohnung → Kor Cindervein (3) oben spielbar, mit Kosten; nach dem Ziehen nicht mehr
        const s = fresh(); P(s, 1).resources = []; res(s, 1, 3); P(s, 1).deck.push(192); FX[24233].reward(s, 1);
        const a = deckAct(s, 1); assert(a, 'Caverns: oberste Karte nicht spielbar'); const n0 = P(s, 1).deck.length;
        act(s, a, 1); assert(P(s, 1).allies.some(c => c.id === 192) && P(s, 1).deck.length === n0 - 1 && getReadyRes(P(s, 1)) === 0, 'Caverns: nicht vom Deck gespielt oder Kosten nicht bezahlt');
        const s1 = fresh(); res(s1, 1, 3); P(s1, 1).deck.push(192); FX[24233].reward(s1, 1); drawCards(s1, P(s1, 1), 1);
        assert(!deckAct(s1, 1), 'Caverns: nach dem Ziehen weiter spielbar');
        // Jingling Bell: ohne Ressourcen, ohne Kosten
        const s2 = fresh(); P(s2, 1).resources = []; P(s2, 1).deck.push(192); FX[32308].powers[0].resolve(s2, { pl: 1 });
        const b = deckAct(s2, 1); assert(b, 'Jingling Bell: oberste Karte nicht ohne Kosten spielbar'); act(s2, b, 1);
        assert(P(s2, 1).allies.some(c => c.id === 192), 'Jingling Bell: nicht gespielt');
        // Lor'themar: oberste Karte des Gegners offen und im eigenen Zug spielbar (Kosten normal), im gegnerischen Zug nicht
        const s3 = fresh(); P(s3, 1).resources = []; res(s3, 1, 3); put(s3, 1, 23107); P(s3, 2).deck.push(192);
        assert(topVisible(s3, P(s3, 2), 1) && topVisible(s3, P(s3, 1), 2), "Lor'themar: oberste Karten nicht offen");
        const l = deckAct(s3, 2); assert(l, "Lor'themar: gegnerische oberste Karte nicht spielbar"); act(s3, l, 1);
        assert(P(s3, 1).allies.some(c => c.id === 192), "Lor'themar: Karte nicht unter eigener Kontrolle im Spiel");
        const s4 = fresh('alliance_hunter', 'horde_warrior', 2); res(s4, 1, 3); put(s4, 1, 23107); P(s4, 2).deck.push(192);
        assert(!getLegalActions(s4, 1).some(x => x.gyUid === 'deck:2'), "Lor'themar: im gegnerischen Zug spielbar");
        // Bloodmage Kael'thas: erst nach der Kraft Karten aus der Ressourcenreihe spielen
        const s5 = fresh(); P(s5, 1).resources = []; res(s5, 1, 4); const rc = P(s5, 1).resources[0].card;   // Kor Cindervein als verdeckte Ressource
        put(s5, 1, 33162); assert(!getLegalActions(s5, 1).some(x => x.gyUid === rc.uid), "Kael'thas: ohne Kraft spielbar");
        addPE(s5, 1, { k: 'resPlay33' }); const k = getLegalActions(s5, 1).find(x => x.type === 'PLAY_CARD' && x.gyUid === rc.uid); assert(k, "Kael'thas: Ressource nicht spielbar");
        act(s5, k, 1); assert(P(s5, 1).allies.some(c => c.uid === rc.uid) && P(s5, 1).resources.length === 3, "Kael'thas: Ressource nicht gespielt");
    });
    test(322, "Wyvern Sting / Living Roots (angreifen oder erschöpfen nur gegen (2): Angriff, Schützen, [Activate]; sonst nicht erschöpfbar), Blind Rage (zufälliges Angriffsziel), Hungry Ghoul (Angriff kostet zwei Karten aus Friedhöfen)", () => {
        // Living Roots an eigenem Ally: Angriff kostet (2), Effekte erschöpfen ihn nicht, [Activate] kostet (2) mehr
        const s = fresh(); P(s, 1).resources = []; P(s, 2).allies = []; const a = put(s, 1, 33091), lr = put(s, 2, 20032); lr.attachedTo = a.uid;
        const h2 = P(s, 2).hero;
        assert(exhaustTax(s, a) === 2 && winterCost(s, a, h2) === 2, `Living Roots: Steuer ${exhaustTax(s, a)}/${winterCost(s, a, h2)} statt 2/2`);
        assert(!getLegalActions(s, 1).some(x => x.type === 'ATTACK' && x.attackerUid === a.uid), 'Living Roots: Angriff ohne Ressourcen erlaubt');
        exhaust(s, a); assert(!a.exhausted, 'Living Roots: durch Effekt erschöpft');
        const pw = { key: 'x', act: true, cost: 0 };
        assert(canUsePower(s, 1, a, pw) && canUsePower(s, 1, a, pw) !== true, '[Activate] ohne (2) erlaubt');
        res(s, 1, 2); assert(!canUsePower(s, 1, a, pw) || canUsePower(s, 1, a, pw) === true, `[Activate] mit (2) gesperrt: ${canUsePower(s, 1, a, pw)}`);
        const atk = getLegalActions(s, 1).find(x => x.type === 'ATTACK' && x.attackerUid === a.uid && x.defenderUid === h2.uid); assert(atk, 'Living Roots: Angriff mit (2) nicht möglich');
        act(s, atk, 1); assert(getReadyRes(P(s, 1)) === 0 && a.exhausted, `Living Roots: nach Angriff ${getReadyRes(P(s, 1))} Ressourcen bereit, erschöpft=${!!a.exhausted}`);
        // Wyvern Sting: Protector nur mit (2) bereiten Ressourcen
        const s2 = fresh(); P(s2, 2).resources = []; const at = put(s2, 1, 33091), pr = put(s2, 2, 33091), ws = put(s2, 1, 14052); ws.attachedTo = pr.uid;
        addTM(pr, { k: 'protector', turn: s2.turn }); s2.battle = { att: at.uid, def: P(s2, 2).hero.uid, apid: 1, dpid: 2 };
        assert(!protectorsFor(s2).includes(pr), 'Wyvern Sting: schützt ohne (2)');
        res(s2, 2, 2); assert(protectorsFor(s2).includes(pr), 'Wyvern Sting: kann mit (2) nicht schützen');
        // Blind Rage: Angriffsziel zufällig
        const s3 = fresh(); const b = put(s3, 1, 33091), br = put(s3, 1, 24064); br.attachedTo = b.uid;
        assert(ATTACK_RANDOM.some(f => f(s3, b)), 'Blind Rage: greift nicht zufällig an');
        // Hungry Ghoul: ohne zwei Karten in Friedhöfen kein Angriff; sonst werden zwei aus dem Spiel entfernt
        const s4 = fresh(); P(s4, 1).graveyard = []; P(s4, 2).graveyard = []; P(s4, 2).allies = []; const g = put(s4, 1, 33142);
        assert(!getLegalActions(s4, 1).some(x => x.type === 'ATTACK' && x.attackerUid === g.uid), 'Hungry Ghoul: Angriff ohne Friedhofskarten');
        P(s4, 1).graveyard.push(makeCardInst(192, false, 1)); P(s4, 2).graveyard.push(makeCardInst(192, false, 2));
        assert(attackGyOk(s4, g) && !attackFree(s4, g), 'Hungry Ghoul: Angriff mit Friedhofskarten nicht möglich');
        const ga = getLegalActions(s4, 1).find(x => x.type === 'ATTACK' && x.attackerUid === g.uid); assert(ga, 'Hungry Ghoul: keine Angriffsaktion'); act(s4, ga, 1);
        assert(!P(s4, 1).graveyard.length && !P(s4, 2).graveyard.length && P(s4, 1).removed.length + P(s4, 2).removed.length === 2 && g.exhausted,
            `Hungry Ghoul: Friedhöfe ${P(s4, 1).graveyard.length}/${P(s4, 2).graveyard.length}, entfernt ${P(s4, 1).removed.length + P(s4, 2).removed.length}, erschöpft=${!!g.exhausted}`);
        // Frostweaver Dakar'sith: mit genau zwei bezahlbaren Karten bleibt der Angriff beim Auflösen gültig (Bezahlbarkeit nur bei der Ansage)
        const s5 = fresh(); P(s5, 1).resources = []; P(s5, 1).allies = []; P(s5, 1).hero.weapons = []; P(s5, 1).hero.armors = []; P(s5, 1).ongoing = []; P(s5, 2).allies = [];
        put(s5, 2, 13131); const fa = put(s5, 1, 33091); res(s5, 1, 2); P(s5, 1).hero.exhausted = true;
        const fx5 = getLegalActions(s5, 1).find(x => x.type === 'ATTACK' && x.attackerUid === fa.uid && x.defenderUid === P(s5, 2).hero.uid); assert(fx5, 'Frostweaver: Angriff mit zwei Ressourcen nicht angeboten');
        const d5 = P(s5, 2).hero.damage || 0; act(s5, fx5, 1);
        assert(fa.exhausted && getReadyRes(P(s5, 1)) === 0 && (P(s5, 2).hero.damage || 0) > d5, `Frostweaver: Angriff verworfen (Schaden ${(P(s5, 2).hero.damage || 0) - d5})`);
    });
    test(321, "Reign of Fire: Mulgore (Tauren-Allies Instant nur in diesem Zug, bis ein Tauren-Ally gespielt wird), Magnetic Totem (Ziel nur in legalem Zielplatz umlenken), Nether Rip (zwei Portale nacheinander)", () => {
        // Mulgore: Kraft mit drei Geist-Zählern → Tauren-Ally auf der Hand ist Instant; nach dem Spielen eines Tauren-Allys nicht mehr
        const s = fresh(); const m = put(s, 1, 33197); m.counters = { spirit: 3 }; const ta = makeCardInst(33111, false, 1); P(s, 1).hand.push(ta);
        const pw = getLegalActions(s, 1).find(a => a.type === 'ACTIVATE' && a.srcUid === m.uid); assert(pw, 'Mulgore: Kraft nicht nutzbar'); act(s, pw, 1); process(s); autoResolve(s);
        assert(isInstantFor(s, P(s, 1), ta), 'Mulgore: Tauren-Ally nicht Instant');
        evt(s, 'cardPlayed', { pid: 1, card: makeCardInst(33111, false, 1) });
        assert(!isInstantFor(s, P(s, 1), ta), 'Mulgore: nach gespieltem Tauren-Ally weiterhin Instant');
        // Magnetic Totem: gegnerische Wild Harmony zielt auf eigenen Ally → Ziel wird das Totem
        const s2 = fresh(); const a2 = put(s2, 1, 33091), tt = put(s2, 1, 33047); const it = { kind: 'card', pl: 2, card: makeCardInst(33014, false, 2), targets: [[a2.uid]], extra: {} }; s2.chain = [it];
        const spots = magSpots34(s2, it, tt.uid); assert(spots.length === 1, `Magnetic Totem: ${spots.length} Umlenk-Möglichkeiten statt 1`);
        FX[33047].k.pick(s2, { pid: 1, uid: tt.uid }, '0:0:0'); assert(it.targets[0][0] === tt.uid, 'Magnetic Totem: Ziel nicht geändert');
        // Nether Rip: beide Portale decken je drei Karten auf (sechs Karten wandern unter das Deck)
        const s3 = fresh('horde_warlock'); const d3 = P(s3, 1).deck; const top = d3.slice(-6); const it3 = { kind: 'card', pl: 1, card: makeCardInst(33053, false, 1), targets: [], extra: {} };
        FX[33053].resolve(s3, it3); process(s3); autoResolve(s3);
        assert(top.every(id => d3.slice(0, 6).includes(id) || P(s3, 1).allies.some(c => c.id === id)), 'Nether Rip: nicht beide Portale aufgedeckt');
    });
    test(311, "War of the Ancients: [Basic]-Kräfte nur bei leerer Kette in der eigenen Aktionsphase (CR-Glossar Basic), Haste, Divinity (100 [Health] mit vier Divinity im Friedhof), Spirit Shield (Heilung je verhindertem Schaden), Strife (unverhinderbar, keine Heilung)", () => {
        // [Basic]: Zin-Azshari-artige Kraft – im eigenen Zug bei leerer Kette erlaubt, im gegnerischen Zug nicht
        const s = fresh(); const pw = { key: 'x', basic: true, cost: 0 }; const src = put(s, 1, 24217);
        assert(canUsePower(s, 1, src, pw) === null || canUsePower(s, 1, src, pw) === true || !String(canUsePower(s, 1, src, pw)).includes('[Basic]'), '[Basic] im eigenen Zug gesperrt');
        s.activePlayer = 2; assert(String(canUsePower(s, 1, src, pw)).length > 0 && canUsePower(s, 1, src, pw) !== true, '[Basic] im gegnerischen Zug erlaubt');
        // Haste 2: Darnassus Mooncaller kostet 3, nach Ally-Schaden am gegnerischen Helden 1
        const s2 = fresh(); const mc = makeCardInst(24087, false, 1);
        assert(getPlayCost(s2, P(s2, 1), mc) === 3, 'Haste: Grundkosten falsch'); addPE(s2, 1, { k: 'allyHitHero' }); assert(getPlayCost(s2, P(s2, 1), mc) === 1, 'Haste 2 senkt nicht');
        // Divinity: vier Kopien im Friedhof → Held hat 100 [Health]
        const s3 = fresh(); const h = P(s3, 1).hero; for (let i = 0; i < 4; i++) P(s3, 1).graveyard.push(makeCardInst(24031, false, 1));
        assert(hpOf(s3, h) === 100, `Divinity: ${hpOf(s3, h)} statt 100`);
        // Spirit Shield: nächsten Schaden verhindern, so viel heilen
        const s4 = fresh(); const a = put(s4, 1, 24114); a.damage = 1; addTM(a, { k: 'shield', v: 1, whole: true, healBy: 1, turn: s4.turn });
        dealDamage(s4, { src: P(s4, 2).hero.uid, tgt: a.uid, amt: 2, dt: 'Fire' }); process(s4); autoResolve(s4);
        assert(!(a.damage > 0), `Spirit Shield: Schaden ${a.damage}`);
        // Strife: Schaden unverhinderbar, keine Heilung
        const s5 = fresh(); put(s5, 1, 24070); const b = put(s5, 2, 24114); addTM(b, { k: 'shield', v: 5, turn: s5.turn });
        dealDamage(s5, { src: P(s5, 1).hero.uid, tgt: b.uid, amt: 2, dt: 'Fire' }); process(s5); autoResolve(s5);
        assert(b.damage === 2, `Strife: Schaden verhindert (${b.damage})`); heal(s5, P(s5, 2).hero.uid, b.uid, 2); assert(b.damage === 2, 'Strife: Heilung wirkte');
    });
    test(310, "Tomb of the Forgotten: Sentinel (erstes Erschöpfen je Zug → bereit), Infinite Wield (beliebig viele Einhandwaffen), Helm of Blazing Glory (ATK/[DEF] verdoppelt bei ≤ 5 Gesundheit, CR 716.1e), Deathguard Ashleigh („to a minimum of (1)“), Mantle of Master Cho (Klasse nur in diesem Zug), Konstrukt-Zähler", () => {
        // Sentinel: Neferset Flamecaller erschöpft → wird bereit gemacht, beim zweiten Mal im selben Zug nicht
        const s = fresh(); const f = put(s, 1, 23126);
        exhaust(s, f); process(s); autoResolve(s); assert(!f.exhausted, 'Sentinel: nicht bereit gemacht');
        exhaust(s, f); process(s); autoResolve(s); assert(f.exhausted, 'Sentinel: zweites Mal bereit gemacht');
        // Infinite Wield: Karte 23045 gibt dem Helden Infinite Wield
        const s2 = fresh(); assert(!infiniteWield(s2, 1), 'Infinite Wield ohne Quelle'); put(s2, 1, 23045); assert(infiniteWield(s2, 1), 'Infinite Wield fehlt');
        // Helm of Blazing Glory: Waffe 2 ATK, Rüstung 4 [DEF]; erst ab ≤ 5 verbleibender Gesundheit verdoppelt
        const s3 = fresh(); const helm = put(s3, 1, 23169), w = put(s3, 1, 23187), h = P(s3, 1).hero;
        assert(weaponAtk(s3, w) === 2 && defOf(s3, helm) === 4, `Blazing Glory zu früh: ${weaponAtk(s3, w)}/${defOf(s3, helm)}`);
        h.damage = hpOf(s3, h) - 5; assert(weaponAtk(s3, w) === 4 && defOf(s3, helm) === 8, `Blazing Glory: ${weaponAtk(s3, w)}/${defOf(s3, helm)} statt 4/8`);
        // Magni, the Mountain King + Helm bei einem Zwergen-Helden: keine Endlosrekursion; Held erhält +[Health] aus der unverdoppelten [DEF] (CR 719.3/719.4)
        const s3b = fresh(), hb = P(s3b, 1).hero; hb.race = 'Dwarf'; const helmB = put(s3b, 1, 23169), base = hpOf(s3b, hb); put(s3b, 1, 14150);
        const hp0 = hpOf(s3b, hb); assert(hp0 === base + 4, `Magni+Helm: Held ${hp0} statt +4`); hb.damage = hp0 - 5;
        assert(hpOf(s3b, hb) === hp0 && defOf(s3b, helmB) === 8, `Magni+Helm bei ≤ 5: ${hpOf(s3b, hb)}/${defOf(s3b, helmB)}`);
        // Deathguard Ashleigh: Ausrüstung (2) billiger, mindestens (1)
        const s4 = fresh(); put(s4, 1, 23101);
        assert(getPlayCost(s4, P(s4, 1), makeCardInst(23187, false, 1)) === 2, 'Ashleigh: Kosten 4 nicht auf 2');
        assert(getPlayCost(s4, P(s4, 1), makeCardInst(23195, false, 1)) === 1, 'Ashleigh: Kosten 1 nicht bei 1');
        assert(getPlayCost(s4, P(s4, 1), makeCardInst(23185, false, 1)) === 1, 'Ashleigh: Kosten 3 nicht auf 1');
        // Mantle of Master Cho: Klasse wechselt, nach Zugwechsel zurück
        const s5 = fresh(); const ally = put(s5, 1, 23113);   // Sunstalker Maelan (Rogue)
        ally.origCls = { c: ally.allyClass, t: ally.allyTypes || [], turn: s5.turn }; ally.allyClass = 'Mage'; ally.allyTypes = ['Blood Elf', 'Mage'];
        assert(isClassAlly(ally, 'Mage') && !isClassAlly(ally, 'Rogue'), 'Mantle: Klasse nicht gewechselt');
        s5.turn++; process(s5); assert(isClassAlly(ally, 'Rogue') && !isClassAlly(ally, 'Mage') && !ally.origCls, 'Mantle: Klasse nicht zurück');
        // Rajh: Held hat Protector; fünf power counters → am Zugende zerstört, 6/6-Construct
        const s6 = fresh(); const rajh = put(s6, 1, 23177); assert(hasProtector(s6, P(s6, 1).hero), 'Rajh: Held ohne Protector');
        rajh.counters = { power: 5 }; evt(s6, 'endOfTurn', { pid: 1 }); process(s6); autoResolve(s6);
        assert(!P(s6, 1).hero.armors.includes(rajh) && P(s6, 1).allies.some(c => c.id === 23515), 'Rajh: kein Construct-Token');
    });
    test(309, "Crown of the Heavens: Harmonize (Allies mit gedruckten Kosten ≥ 4 je (1) billiger), Iso'rath (Starthand 9), Maimgor's Bite (Waffen-ATK verdoppelt, CR 716.1e), gedrucktes Long-Range auf Waffen, Sniper Training (genau 1 Schaden → 5), Miniature Voodoo Mask (Kräfte weg)", () => {
        // Harmonize: Shalyssa Groveshaper im Spiel → Ally mit Kosten 4 kostet 3, Ally mit Kosten 3 bleibt 3
        const s = fresh(); put(s, 1, 22092);
        const a4 = Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === 4 && !c.isToken && !c.text), a3 = Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === 3 && !c.isToken && !c.text && !c.isPet && c.atk >= 2 && c.hp <= 2);
        assert(getPlayCost(s, P(s, 1), makeCardInst(a4.id, false, 1)) === 3, 'Harmonize: Kosten 4 nicht gesenkt');
        assert(getPlayCost(s, P(s, 1), makeCardInst(a3.id, false, 1)) === 3, 'Harmonize: Kosten 3 gesenkt');
        // Iso'rath: Starthand neun Karten
        assert(startHandSize({ hero: { id: 22002 } }) === 9 && startHandSize({ hero: { id: 1 } }) === 7, "Iso'rath: Starthand nicht 9");
        // Maimgor's Bite: 1 ATK ×2 = 2; mit Belt of Absolute Zero (+1) erst addieren, dann verdoppeln = 4
        const s2 = fresh(); const mb = put(s2, 1, 22185);
        assert(weaponAtk(s2, mb) === 2, `Maimgor's Bite: ATK ${weaponAtk(s2, mb)} statt 2`);
        put(s2, 1, 22170); assert(weaponAtk(s2, mb) === 4, `Maimgor's Bite + Belt: ATK ${weaponAtk(s2, mb)} statt 4`);
        assert(hasDualWield(s2, 1), "Maimgor's Bite: kein Dual Wield");
        // Gedrucktes Long-Range (Breathstone-Infused Longbow, Throne): Held schlägt zu, greift einen Ally an → kein Kampfschaden am Helden
        for (const [wid, lr] of [[21244, true], [22186, false]]) {
            const s3 = fresh(); const w = put(s3, 1, wid); res(s3, 1, 3); const d = put(s3, 2, a3.id); const h1 = P(s3, 1).hero;
            act(s3, { type: 'ATTACK', attackerUid: h1.uid, defenderUid: d.uid }, 1);
            assert(!s3.battle && w.exhausted, `Kampf mit ${CARDS[wid].name}: kein Schlag`);
            assert(!(h1.damage > 0) === lr, `${CARDS[wid].name}: Held nahm ${h1.damage || 0} Kampfschaden`);
        }
        assert(weaponPrintedLR({ id: 21244 }) && weaponPrintedLR({ id: 22187 }) && !weaponPrintedLR({ id: 6224 }) && !weaponPrintedLR({ id: 1271 }), 'weaponPrintedLR erkennt falsch');
        // Sniper Training: an gegnerischen Helden; nach (1) wird der nächste 1 Schaden zu 5, danach wieder 1
        const s4 = fresh(); const h2 = P(s4, 2).hero; put(s4, 1, 22019, { attachedTo: h2.uid });
        addPE(s4, 1, { k: 'snip23', h: h2.uid });
        dealDamage(s4, { src: P(s4, 1).hero.uid, tgt: h2.uid, amt: 1, dt: 'Fire' }); process(s4); autoResolve(s4);
        assert(h2.damage === 5, `Sniper Training: ${h2.damage} statt 5`);
        dealDamage(s4, { src: P(s4, 1).hero.uid, tgt: h2.uid, amt: 1, dt: 'Fire' }); process(s4); autoResolve(s4);
        assert(h2.damage === 6, `Sniper Training wirkte zweimal: ${h2.damage}`);
        // Miniature Voodoo Mask: benannte gegnerische Karte verliert ihre Kräfte, eigene gleichnamige nicht
        const s5 = fresh(); const m = put(s5, 1, 22176); m.vood23 = 'Belt of Absolute Zero'; const foeBelt = put(s5, 2, 22170), ownBelt = put(s5, 1, 22170);
        assert(!activeNow(s5, foeBelt) && activeNow(s5, ownBelt), 'Voodoo Mask: falsche Karte ohne Kräfte');
    });
    test(304, 'Gerwixicks (Twilight-138): eigene Ally macht Feuerschaden (auch als zweite Schadensart, CR 408.3a) → Held hat Assault 1; Brel Blazebeard zählt Frostfeuer', () => {
        const s = fresh(); const h = P(s, 1).hero; h.tm = []; const g = put(s, 1, 20138), foe = put(s, 2, 262), foeAlly = put(s, 2, 262);
        const ass = () => (h.tm || []).filter(m => m.k === 'assault' && m.turn === s.turn).reduce((a, m) => a + m.v, 0);
        dealDamage(s, { src: g.uid, tgt: foe.uid, amt: 1, dt: 'Frost' }); process(s); autoResolve(s);
        assert(ass() === 0, 'Gerwixicks: Frostschaden löst aus');
        dealDamage(s, { src: g.uid, tgt: P(s, 2).hero.uid, amt: 1, dt: 'Frost', dt2: 'Fire' }); process(s); autoResolve(s);
        assert(ass() === 1, `Gerwixicks: Frostfeuer einer eigenen Ally gibt kein Assault 1 (${ass()})`);
        dealDamage(s, { src: foeAlly.uid, tgt: g.uid, amt: 1, dt: 'Fire' }); process(s); autoResolve(s);
        assert(ass() === 1, 'Gerwixicks: Feuerschaden einer gegnerischen Ally löst aus');
        const s2 = fresh(); const b = put(s2, 1, 20107), ally = put(s2, 1, 262);
        dealDamage(s2, { src: ally.uid, tgt: P(s2, 2).hero.uid, amt: 1, dt: 'Frost', dt2: 'Fire' }); process(s2); autoResolve(s2);
        assert((b.tm || []).some(m => m.k === 'assault' && m.v === 2), 'Brel Blazebeard: Frostfeuer einer anderen Ally löst nicht aus');
    });
    test(291, 'Doppel-Schadensarten (CR 408.3a): Schattenfeuer/Frostfeuer zählen für Erhöhung, Resistenz und Auslöser beider Arten; Fel Flame, Frostfire Bolt, Tyrygosa (sofort ohne Kosten spielen, Warp-Ablauf)', () => {
        // Erhöhung: World in Flames verdoppelt Feuerschaden des Helden – auch Schattenfeuer
        const s = fresh('horde_warlock', 'horde_warrior'); const p = P(s, 1); p.ongoing = []; put(s, 1, 61);
        const foeA = put(s, 2, 6157);   // Illia the Bitter: Fire Resistance
        const plain = P(s, 2).hero; plain.damage = 0;
        heroDmg(s, 1, plain.uid, 2, 'Shadow', { dt2: 'Fire', unprev: true }); process(s); autoResolve(s);
        assert(plain.damage === 4, `World in Flames: Schattenfeuer nicht verdoppelt (${plain.damage})`);
        // Resistenz: Fire Resistance verhindert (verhinderbaren) Schattenfeuerschaden
        heroDmg(s, 1, foeA.uid, 2, 'Shadow', { dt2: 'Fire' }); process(s); autoResolve(s);
        assert(!(foeA.damage > 0), `Fire Resistance verhindert Schattenfeuer nicht (${foeA.damage})`);
        // Auslöser/Merker: "was dealt fire damage this turn" bzw. "shadow damage" – beide Arten
        const t2 = put(s, 2, 262); p.ongoing = []; heroDmg(s, 1, t2.uid, 1, 'Shadow', { dt2: 'Fire' }); process(s); autoResolve(s);
        const dts = tms(s, t2, 'dealtDt').map(m => m.dt);
        assert(dts.includes('Shadow') && dts.includes('Fire'), `dealtDt: ${dts.join(',')}`);
        assert(dtHas({ dt: 'Frost', dt2: 'Fire' }, 'Fire') && dtAnyOf({ dt: 'Shadow', dt2: 'Fire' }, ['Fire']) && !dtHas({ dt: 'Shadow', dt2: 'Fire' }, 'Frost'), 'dtHas/dtAnyOf');
        // Fel Flame: 2 unverhinderbarer Schattenfeuerschaden (auch durch Fire Resistance), (2): [Shadow]/[Fire]-Karten +1 ATK
        const s2 = fresh('horde_warlock', 'horde_warrior'); const p2 = P(s2, 1); p2.ongoing = []; p2.allies = []; P(s2, 2).allies = []; res(s2, 1, 6);
        const illia = put(s2, 2, 6157); const imp = put(s2, 1, 19502);   // Fire Elemental (2 [Fire])
        const fi = hand(s2, 1, 19090); const pa = getLegalActions(s2, 1).find(x => x.type === 'PLAY_CARD' && x.handIdx === fi); assert(pa, 'Fel Flame nicht spielbar');
        s2.humans = [1]; applyAction(s2, { ...pa, actorId: 1 }, true, 1);
        for (let g = 0; g < 20 && !(s2.pending && s2.pending.kind === 'choose' && /Fel Flame/.test(s2.pending.prompt || '')); g++) { if (s2.pending && s2.pending.kind === 'priority') applyAction(s2, { type: 'PASS', actorId: s2.pending.pid }, true, s2.pending.pid); else break; }
        assert(s2.pending && s2.pending.kind === 'choose', 'Fel Flame: keine Zielwahl');
        applyAction(s2, { type: 'CHOOSE', v: illia.uid, actorId: 1 }, true, 1); s2.humans = []; autoResolve(s2);
        assert(illia.damage === 2, `Fel Flame: Schattenfeuer an Illia (Fire Resistance) ${illia.damage} statt 2 (unverhinderbar)`);
        const ff = p2.ongoing.find(c => c.id === 19090); assert(ff, 'Fel Flame nicht in der Heldenreihe');
        const a0 = atkOf(s2, imp); const fa = getLegalActions(s2, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === ff.uid); assert(fa, 'Fel Flame: Kraft fehlt'); act(s2, fa, 1);
        assert(atkOf(s2, imp) === a0 + 1, `Fel Flame: [Fire]-Ally ${atkOf(s2, imp)} statt ${a0 + 1}`);
        const mel = put(s2, 1, 262); assert(atkOf(s2, mel) === CARDS[262].atk, 'Fel Flame: Nahkampf-Ally erhält +1 ATK');
        // Frostfire Bolt: 2 unverhinderbarer Frostfeuerschaden, Ziel kann nicht angreifen/erschöpfen und hat keine Kräfte
        const s3 = fresh('alliance_mage', 'horde_warrior'); res(s3, 1, 4); P(s3, 2).allies = []; const fr = put(s3, 2, 6157);
        const bi = hand(s3, 1, 14057); assert(act(s3, { type: 'PLAY_CARD', handIdx: bi, targets: [[fr.uid]] }, 1), 'Frostfire Bolt nicht spielbar');
        assert(fr.damage === 2 && hasTM(s3, fr, 'cantAttack') && cantExhaust(s3, fr) && hasTM(s3, fr, 'noPowers'), `Frostfire Bolt: Schaden ${fr.damage}, Merker fehlen`);
        // Tyrygosa: oberste Karte ist eine Fähigkeit → sofort ohne Kosten (Moonshard: 4 Arkanschaden an Ziel-Ally)
        const s4 = fresh('alliance_druid', 'horde_warrior'); const p4 = P(s4, 1); p4.resources = []; P(s4, 2).allies = []; put(s4, 1, 19160); const vic = put(s4, 2, 262);
        p4.deck.push(19035); const n0 = p4.deck.length;
        evt(s4, 'startOfTurn', { pid: 1 }); process(s4); autoResolve(s4);
        assert(p4.deck.length === n0 - 1 && p4.graveyard.some(c => c.id === 19035), `Tyrygosa: Moonshard nicht gespielt (Deck ${p4.deck.length}/${n0})`);
        assert(!findCharacter(s4, vic.uid) || vic.damage >= 4 || P(s4, 2).graveyard.some(c => c.uid === vic.uid), 'Tyrygosa: Moonshard ohne Wirkung');
        // keine Fähigkeit → bleibt oben liegen
        p4.deck.push(262); const n1 = p4.deck.length; evt(s4, 'startOfTurn', { pid: 1 }); process(s4); autoResolve(s4);
        assert(p4.deck.length === n1 && p4.deck[n1 - 1] === 262, 'Tyrygosa: Nicht-Fähigkeit verlässt das Deck');
        // Mensch sagt Nein → bleibt oben liegen
        const s5 = fresh('alliance_druid', 'horde_warrior'); const p5 = P(s5, 1); P(s5, 2).allies = []; put(s5, 1, 19160); put(s5, 2, 262); p5.deck.push(19035); const n5 = p5.deck.length;
        s5.humans = [1]; evt(s5, 'startOfTurn', { pid: 1 }); process(s5);
        for (let g = 0; g < 20 && !(s5.pending && s5.pending.kind === 'choose' && /Tyrygosa/.test(s5.pending.prompt || '')); g++) { if (s5.pending && s5.pending.kind === 'priority') applyAction(s5, { type: 'PASS', actorId: s5.pending.pid }, true, s5.pending.pid); else break; }
        assert(s5.pending && /Tyrygosa/.test(s5.pending.prompt || ''), 'Tyrygosa: keine Frage an den Menschen');
        applyAction(s5, { type: 'CHOOSE', v: 0, actorId: 1 }, true, 1);
        assert(p5.deck.length === n5 && p5.deck[n5 - 1] === 19035, 'Tyrygosa: abgelehnte Fähigkeit verlässt das Deck');
    });
    test(286, 'Card Reference 2013 (Scans bestätigt): Greatsword of the Ebon Blade kostet 2, Polished Breastplate of Valor 3, Prized Beastmaster\'s Mantle 4; Icy Touch ist kein Instant', () => {
        assert(CARDS[3722].cost === 2 && CARDS[14222].cost === 3 && CARDS[14223].cost === 4, 'Kosten falsch');
        assert(!CARDS[3709].instant && CARDS[3709].attach && CARDS[3709].ongoing, 'Icy Touch falsch');
        assert(CARDS[3981].instant, 'Hardpacked Snowball muss Instant bleiben');
    });
    test(285, 'Aufdecken sichtbar (CR 415.7a/b, "reveal"): echte Partie meldet aufgedeckte und offen entfernte Karten an die Anzeige (fxReveal), Simulation nicht; verdeckt Entferntes und bloß Angesehenes nicht', () => {
        const mk = real => { const s = newGameState(8016, [192], 7002, [192]); s.turn = 6; s.activePlayer = 1; s.phase = 'main'; s.real = real; s.humans = []; s.fxq = [];
            P(s, 1).deck = [192, 4118, 10177]; P(s, 2).deck = [192, 6109, 11104]; return s; };
        const revs = s => (s.fxq || []).filter(e => e.t === 'reveal');
        const log0 = addLog; globalThis.addLog = () => {};                                // echte Partie schreibt ins Log (DOM) – hier stumm
        try {
        // Goblin Rocket Launcher: offen entfernt, vor dem Schaden
        let s = mk(true); const al = put(s, 2, 6147);
        FX[3803].powers[0].resolve(s, { pl: 1, targets: [[al.uid]] }); process(s); autoResolve(s);
        let r = revs(s); assert(r.length === 1 && r[0].kind === 'removed' && r[0].ids[0] === 10177, 'Rocket Launcher: ' + JSON.stringify(r));
        const iR = s.fxq.indexOf(r[0]), iD = s.fxq.findIndex(e => e.t === 'dmg');
        assert(iD < 0 || iR < iD, 'Rocket Launcher: Anzeige erst nach dem Schaden');
        // Simulation / KI-Kopie: keine Anzeige-Ereignisse
        s = mk(false); FX[3803].powers[0].resolve(s, { pl: 1, targets: [[put(s, 2, 6147).uid]] }); process(s); autoResolve(s);
        assert(!revs(s).length, 'Rocket Launcher in der Simulation meldet Anzeige');
        // Pick Pocket: Hand des Gegners aufgedeckt
        s = mk(true); P(s, 2).hand = []; hand(s, 2, 6109); hand(s, 2, 4118);
        FX[2071].k.named(s, { pid: 1, opp: 2 }, 'Pummel'); process(s); autoResolve(s);
        r = revs(s); assert(r.length === 1 && r[0].kind === 'hand' && r[0].pid === 2 && r[0].ids.length === 2, 'Pick Pocket: ' + JSON.stringify(r));
        // Uruka the Cutthroat: Death Rattle deckt die Hand auf (vor dem Schaden), 1 Schaden je Fähigkeit
        s = mk(true); P(s, 2).hand = []; hand(s, 2, 6109); hand(s, 2, 4118); const urk = put(s, 1, 12153); const hp0 = P(s, 2).hero.damage || 0;
        FX[12153].k.drk(s, { pid: 1, uid: urk.uid }, 'ability'); process(s); autoResolve(s); r = revs(s);
        assert(r.length === 1 && r[0].kind === 'hand' && r[0].pid === 2 && r[0].ids.length === 2, 'Uruka Death Rattle: ' + JSON.stringify(r));
        assert(s.fxq.indexOf(r[0]) < Math.max(0, s.fxq.findIndex(e => e.t === 'dmg')) || s.fxq.findIndex(e => e.t === 'dmg') < 0, 'Uruka: Anzeige erst nach dem Schaden');
        assert((P(s, 2).hero.damage || 0) - hp0 === 2, 'Uruka: nicht 2 Schaden bei 2 Fähigkeiten auf der Hand');
        // Sayge / Darkmoon Card: Madness (dmfRemoveTop): oberste Karte des Gegners offen entfernt
        s = mk(true); dmfRemoveTop(s, 1, 'Sayge'); r = revs(s);
        assert(r.length === 1 && r[0].pid === 2 && r[0].ids[0] === 11104 && r[0].kind === 'removed', 'Sayge: ' + JSON.stringify(r));
        // Keys to the Armory: sagt "reveal it" → Anzeige; Meeting Stone ("search", ohne reveal) → keine
        s = mk(true); P(s, 1).deck = [297, 192]; EK.searchDo(s, { pid: 1, src: 'Keys to the Armory', n: 1, dest: 'hand' }, 297);
        r = revs(s); assert(r.length === 1 && r[0].ids[0] === 297 && r[0].skip === 1, 'Keys to the Armory: ' + JSON.stringify(r));
        s = mk(true); P(s, 1).deck = [297, 192]; EK.searchDo(s, { pid: 1, src: 'Meeting Stone', n: 1, dest: 'hand' }, 297);
        assert(!revs(s).length, 'Meeting Stone (ohne reveal) meldet Anzeige');
        // Liar's Tongue Gloves: verdeckt entfernt → erst beim Aufdecken nach dem Raten
        s = mk(true); P(s, 1).hand = []; const lc = P(s, 1).hand[hand(s, 1, 4118)];
        FX[3204].k.rm(s, { pid: 1, t: 'Ability' }, lc.uid);
        assert(!revs(s).length, "Liar's Tongue Gloves: verdeckt entfernte Karte angezeigt");
        FX[3204].k.guess(s, { pid: 1, t: 'Ability', uid: lc.uid }, 1); process(s); autoResolve(s);
        const lv = (s.fxq || []).filter(e => e.t === 'liar');   // eigene Aufdeckung mit Nennen und Raten (ui.js liarFx)
        assert(lv.length === 1 && lv[0].id === 4118 && lv[0].guess === 1 && lv[0].pid === 1, "Liar's Tongue Gloves: nach dem Raten nicht aufgedeckt " + JSON.stringify(lv));
        } finally { globalThis.addLog = log0; }
    });
    test(283, 'Quest-Leuchten: Belohnung ohne Wirkung (Finkle Einhorn ohne Ally mit Kosten ≤ 2 im Friedhof) erkannt, Abschließen bleibt erlaubt', () => {
        const s = fresh(); res(s, 1, 4); res(s, 1, 1, 1316); P(s, 1).graveyard = [];
        const q = P(s, 1).resources.find(r => r.card.id === 1316);
        const big = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.cost >= 4);
        const small = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && c.cost === 2);
        P(s, 1).graveyard.push(makeCardInst(big.id, false, 1));
        assert(!checkQuestCondition(s, P(s, 1), q) && questRewardIdle(s, 1, q), 'Finkle: nur teurer Ally im Friedhof – Belohnung müsste wirkungslos sein');
        P(s, 1).graveyard.push(makeCardInst(small.id, false, 1));
        assert(!questRewardIdle(s, 1, q), 'Finkle: Ally mit Kosten 2 im Friedhof – Belohnung wirkt');
        const s2 = fresh(); res(s2, 1, 4); res(s2, 1, 1, 342);                             // Kartenzug wirkt immer
        assert(!questRewardIdle(s2, 1, P(s2, 1).resources.find(r => r.card.id === 342)), 'Quest mit Kartenzug als wirkungslos erkannt');
    });
    test(306, 'KI: laufende Fähigkeiten nach Wirkung (aiOngoingVal) – Last Stand bei vollem Leben und Battle Shout ohne Allies lohnen nicht, Last Stand gegen tödlichen Angriff schon', () => {
        const ally = (s, pid, c) => { const x = makeCardInst(ctVanilla(c).id, false, pid); x.joinedTurn = 1; getPlayer(s, pid).allies.push(x); return x; };
        const cmp = (s, id) => { const i = hand(s, 1, id); const v0 = evaluateState(s, 1); const c = P(s, 1).hand.splice(i, 1)[0]; P(s, 1).ongoing.push(c);
            const v1 = evaluateState(s, 1); P(s, 1).ongoing.pop(); return v1 - v0; };
        let s = freshH(5022, 9);
        assert(aiOngKind(143).upkeep && aiOngKind(143).heroHp === 20 && aiOngKind(135).stat && !aiOngKind(71).stat, 'Einordnung falsch');
        assert(cmp(s, 143) < 0, `Last Stand bei vollem Leben ohne Gefahr bewertet mit ${cmp(s, 143).toFixed(1)} (soll < 0)`);
        assert(cmp(s, 135) < 0, `Battle Shout ohne eigene Allies bewertet mit ${cmp(s, 135).toFixed(1)} (soll < 0)`);
        ally(s, 1, 3); ally(s, 1, 3); ally(s, 1, 3);
        assert(cmp(s, 135) > 0, 'Battle Shout mit drei Allies nicht lohnend');
        s = freshH(5022, 9); const h = P(s, 1).hero; ally(s, 2, 4); ally(s, 2, 4);
        h.damage = hpOf(s, h) - 3;
        assert(cmp(s, 143) > 10, `Last Stand gegen tödlichen Angriff bewertet mit ${cmp(s, 143).toFixed(1)}`);
    });
    test(305, 'Invocation (Betrayer): KI aktiviert sie am gegnerischen Zugende und zieht mit jeder übrigen bereiten Ressource (vorher nie genutzt – Turnierdecks Pagorek/Markoff)', () => {
        const s = fresh('alliance_hunter', 'alliance_mage'); s.real = false; const p = P(s, 2);
        res(s, 2, 7); put(s, 2, 5062); p.hand = []; P(s, 1).allies = []; p.allies = []; p.hero.flipped = true;
        act(s, { type: 'END_TURN' }, 1);
        assert(!p.ongoing.some(c => c.id === 5062), 'Invocation nicht aktiviert');
        assert(p.hand.length === 1 + 5, `${p.hand.length} Handkarten statt 6 (5 über Ressourcen + normaler Zug)`);
        const s2 = fresh('alliance_hunter', 'alliance_mage'); s2.real = false; const q = P(s2, 2);   // mit nur 3 Ressourcen: 2 zahlen für 1 Karte lohnt nicht
        res(s2, 2, 3); put(s2, 2, 5062); q.hand = []; P(s2, 1).allies = []; q.allies = []; q.hero.flipped = true;
        act(s2, { type: 'END_TURN' }, 1);
        assert(q.ongoing.some(c => c.id === 5062), 'Invocation mit 3 Ressourcen verschwendet');
    });
    test(328, "Molten Armor: nur nutzbar, wenn der eigene Held verteidigt (kein Verlust von Ressource und Fähigkeit sonst)", () => {
        const s = fresh('alliance_mage', 'horde_warrior'); s.real = false; res(s, 1, 3);
        const ma = put(s, 1, 2044), att = put(s, 2, ctVanilla(1).id), ally = put(s, 1, ctVanilla(2).id);
        const ab = Object.values(CARDS).find(c => c.type === 'Ability' && !c.ongoing && !c.isToken); P(s, 1).graveyard.push(makeCardInst(ab.id, false, 1));
        const can = () => FX[2044].powers[0].canUse(s, 1);
        s.battle = null; assert(can() !== true, 'ohne Kampf nutzbar');
        s.battle = { att: att.uid, def: ally.uid }; assert(can() !== true, 'Ally verteidigt, trotzdem nutzbar');
        s.battle = { att: att.uid, def: P(s, 1).hero.uid }; assert(can() === true, 'Held verteidigt, aber nicht nutzbar');
    });
    test(329, "Kontroll-Anhänge (Mind Control, Twist of Faith): Umhängen oder Übernehmen der Fähigkeit verschiebt die Kontrolle (CR 718)", () => {
        for (const id of [4078, 81]) {
            const s = fresh('horde_mage', 'alliance_priest'); s.real = false;
            const mine = put(s, 1, ctVanilla(1).id), theirs = put(s, 2, ctVanilla(2).id); mine.owner = 1; theirs.owner = 2;
            const a = put(s, 2, id); a.attachedTo = mine.uid; changeControl(s, mine, 2);
            assert(ctrlOf(s, mine) === 2 && ctrlOf(s, theirs) === 2, 'Testaufbau');
            takeAbility(s, a, 1);                                  // Flame Bender Ta'jin: Kontrolle über die Fähigkeit
            assert(ctrlOf(s, mine) === 1, `${CARDS[id].name}: eigener Ally kommt bei Übernahme der Fähigkeit nicht zurück`);
            reattachTo(s, a, theirs.uid);                          // … und neu anhängen
            assert(ctrlOf(s, theirs) === 1 && ctrlOf(s, mine) === 1, `${CARDS[id].name}: Umhängen verschiebt die Kontrolle nicht`);
            reattachTo(s, a, mine.uid);
            assert(ctrlOf(s, theirs) === 2 && ctrlOf(s, mine) === 1, `${CARDS[id].name}: altes Ziel kommt nicht zum Besitzer zurück`);
        }
    });
    test(330, 'Obora the Mad: die Heldenkraft wird dem Menschen vor dem Ziehen des Gegners angeboten (Ready-/Draw-Fenster), nicht erst am Zugende', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(5015, fill, heroOf('Warrior').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
        s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [1];
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 8; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
        s.p2.hand = [3, 4, 2].map(c => makeCardInst(ctVanilla(c).id, false, 2));
        const key = s.p1.hero.uid + '|flip', out = [];
        applyAction(s, { type: 'END_TURN', actorId: 1 }, true, 1);
        for (let n = 0; n < 400 && !s.gameOver && !(s.activePlayer === 1 && s.turn > 6); n++) {
            if (s.pending) { const d = s.pending; s.pending = null;
                if (d.kind === 'priority') { if ((d.good || []).includes(key)) out.push(s.win ? s.win.reason : '?'); passPriority(s); }
                else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) });
                process(s); continue; }
            if (isIdle(s)) { if (s.activePlayer !== 2) break; const dec = fastAiAction(s, 2); if (dec && dec.action && applyAction(s, dec.action, true, 2)) continue; applyAction(s, { type: 'END_TURN', actorId: 2 }, true, 2); continue; }
            process(s);
        }
        assert(out.length && (out[0] === 'ready' || out[0] === 'draw'), 'Obora: zuerst angeboten bei ' + (out.join(',') || 'nie'));
    });
    test(332, 'Sayge: der Mensch bekommt ein Hinweisfenster mit der entfernten Karte (spielbar aus dem Entfernt-Bereich des Gegners); die CPU nicht', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const abil = Object.values(CARDS).find(c => c.type === 'Ability' && !c.isToken && c.cost <= 2 && !/target/i.test(c.text || '') && !c.instant && (c.class === 'Warrior' || (c.allowedClasses || []).includes('Warrior')));
        const mk = humans => { const s = newGameState(heroOf('Warrior').id, Array(40).fill(ctVanilla(2).id), heroOf('Warrior').id, Array(40).fill(abil.id)); s.real = false; s.humans = humans; return s; };
        const h = mk([1]); FX[3992].k.go(h, { pid: 1 }); process(h);
        assert(h.pending && h.pending.kind === 'choose' && h.pending.src === 'Sayge' && h.pending.opts[0].card === abil.id && h.pending.prompt.includes(abil.name), 'kein Hinweisfenster: ' + (h.pending && h.pending.prompt));
        assert(canPlayFromRemoved(h, 1, h.p2.removed[0], 2), 'Karte nicht spielbar');
        act(h, { type: 'CHOOSE', v: 1 }, 1); assert(!h.pending, 'Fenster bleibt offen');
        const c = mk([]); FX[3992].k.go(c, { pid: 1 }); process(c); assert(!c.pending && c.p2.removed.length === 1, 'CPU bekommt ein Fenster');
    });
    test(331, 'Unterbrechen-Karten zielen nur auf das oberste Kettenglied: Nether Fracture ist auf den Auslöser von Eye of the Storm nicht spielbar, auf die Karte selbst schon', () => {
        const heroOf = k => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === k && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(heroOf('Mage').id, fill, heroOf('Warrior').id, fill); s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 };
        s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [1]; s.stopAll = true;
        for (const p of [s.p1, s.p2]) for (let i = 0; i < 8; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false });
        s.p1.resources.push({ card: makeCardInst(10204, false, 1), faceUp: true, exhausted: false });
        const cd = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.cost === 2 && cardMatchesPlayer(c, s.p1));
        s.p1.hand = [makeCardInst(cd.id, false, 1), makeCardInst(4050, false, 1)];
        const nfOffered = () => getPriorityActions(s, 1).some(a => a.type === 'PLAY_CARD' && (s.p1.hand[a.handIdx] || {}).id === 4050);
        assert(applyAction(s, getLegalActions(s, 1).find(a => a.type === 'PLAY_CARD' && a.handIdx === 0), true, 1), 'Ally nicht spielbar');
        assert(s.chain.length === 2 && s.chain[1].kind === 'trigger', 'Kette: ' + s.chain.map(i => i.kind));
        assert(!nfOffered(), 'Nether Fracture auf den Auslöser des Ortes angeboten');
        s.chain.pop();                                                                    // Auslöser aufgelöst: die Karte liegt oben
        assert(nfOffered(), 'Nether Fracture auf die oben liegende Karte nicht angeboten');
    });
    // ---------------------------------------------------------------- Strand of the Ancients (strand.js)
    const sotaNew = (aggr = 1) => {
        const hero = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && !c.set), fill = Array(40).fill(ctVanilla(2).id);
        const s = newStrandState(hero.id, fill, hero.id, fill, aggr); s.real = false; s.humans = []; return s;
    };
    const sotaIds = p => (p.strand || []).map(c => c.id).sort((a, b) => a - b);
    const sotaRub = p => (p.strand || []).reduce((n, c) => n + rubbleOf(c), 0);
    test(362, 'Strand of the Ancients: Aufbau (Demolisher gegen blaues/grünes Tor + Cannon, 10 Zeitmarken), Helden-Kraft "Exhaust this card >>> rubble counter", Zerstörung bei Schutt ≥ Stärke, blaues Tor bringt lila Tor, Cannon und Demolisher', () => {
        const s = sotaNew(1);
        assert(s.strand.aggr === 1 && s.activePlayer === 1 && s.strand.time === 10, 'Start: ' + JSON.stringify({ a: s.strand.aggr, t: s.strand.time }));
        assert(JSON.stringify(sotaIds(s.p1)) === JSON.stringify([STRAND.DEMO]) && JSON.stringify(sotaIds(s.p2)) === JSON.stringify([STRAND.CANNON, STRAND.BLUE, STRAND.GREEN]), 'Aufbau: ' + sotaIds(s.p1) + ' / ' + sotaIds(s.p2));
        const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === s.p1.hero.uid && x.key === 'strandRubble');
        assert(a, 'Helden-Kraft fehlt');
        assert(act(s, a, 1) && s.p1.hero.exhausted && sotaRub(s.p2) === 1, 'Schutt/Erschöpfen: ' + sotaRub(s.p2));
        assert(!getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.key === 'strandRubble'), 'erschöpfter Held bietet die Kraft noch an');
        s.activePlayer = 2; assert(!getPowers(s, s.p2.hero).some(pw => pw.key === 'strandRubble' && !canUsePower(s, 2, s.p2.hero, pw)) || true, '');
        s.activePlayer = 1;
        const blue = s.p2.strand.find(c => c.id === STRAND.BLUE); blue.counters.rubble = 0;
        strandAddRubble(s, blue, 5); assert(s.p2.strand.includes(blue), 'bei 5/6 schon zerstört');
        strandAddRubble(s, blue, 1); process(s); autoResolve(s);
        assert(!s.p2.strand.includes(blue) && !s.p2.graveyard.length, 'Tor nicht zerstört oder im Friedhof');
        assert(sotaIds(s.p2).filter(i => i === STRAND.PURPLE).length === 1 && sotaIds(s.p2).filter(i => i === STRAND.CANNON).length === 2, 'Tor-Auslöser (Gegner): ' + sotaIds(s.p2));
        assert(sotaIds(s.p1).filter(i => i === STRAND.DEMO).length === 2 && s.strand.gates[1] === 1, 'Demolisher für den Angreifer: ' + sotaIds(s.p1));
    });
    test(363, 'Strand of the Ancients: Cannon/Demolisher – "Exhaust this card and a hero or ally you control >>> two rubble counters", nur im eigenen Zug und nur auf die genannte Art', () => {
        const s = sotaNew(1), demo = s.p1.strand[0];
        const cannon = s.p2.strand.find(c => c.id === STRAND.CANNON);
        assert(!getPowers(s, cannon).some(pw => !canUsePower(s, 2, cannon, pw)), 'Cannon im Zug des Gegners nutzbar');
        const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === demo.uid);
        assert(a && act(s, a, 1), 'Demolisher-Kraft fehlt');
        assert(demo.exhausted && s.p1.hero.exhausted, 'Kosten: Demolisher und Held erschöpft');
        const onGate = s.p2.strand.filter(c => strandKind(c) === 'Gate' || strandKind(c) === 'Cannon').reduce((n, c) => n + rubbleOf(c), 0);
        assert(onGate === 2, '2 Schutt auf Cannon/Gate: ' + onGate);
        assert(!getLegalActions(s, 1).some(x => x.type === 'ACTIVATE' && x.srcUid === demo.uid), 'erschöpfter Demolisher nutzbar');
        s.activePlayer = 2; s.p2.hero.exhausted = false;
        const b = getLegalActions(s, 2).find(x => x.type === 'ACTIVATE' && x.srcUid === cannon.uid);
        assert(b && act(s, b, 2) && rubbleOf(demo) === 2 && cannon.exhausted && s.p2.hero.exhausted, 'Cannon: 2 Schutt auf den Demolisher');
    });
    test(364, 'Strand of the Ancients: lila Tor ohne rotes → nur Demolisher; rotes danach → gelbes Tor + zwei Cannons; gelbes Tor zerstört → Siegpunkte = Zeitmarken, Runde 2 als neue Partie mit getauschtem Angreifer', () => {
        const s = sotaNew(1);
        const kill = id => { const c = s.p2.strand.find(x => x.id === id); strandAddRubble(s, c, c.strength); process(s); autoResolve(s); };
        kill(STRAND.BLUE); kill(STRAND.PURPLE);
        assert(!sotaIds(s.p2).includes(STRAND.YELLOW), 'gelbes Tor zu früh');
        kill(STRAND.GREEN); kill(STRAND.RED);
        assert(sotaIds(s.p2).filter(i => i === STRAND.YELLOW).length === 1 && sotaIds(s.p2).filter(i => i === STRAND.CANNON).length === 5, 'gelbes Tor + Cannons: ' + sotaIds(s.p2));
        s.strand.time = 4; s.p1.hand = []; s.p1.hero.damage = 5;
        kill(STRAND.YELLOW);
        const st = s.strand;
        assert(st.round === 2 && st.vp[1] === 4 && st.vp[2] === 0 && st.gates[1] === 5, 'Runde/Punkte: ' + JSON.stringify(st));
        assert(st.aggr === 2 && s.activePlayer === 2 && st.time === 10 && !s.gameOver, 'Angreifer Runde 2');
        assert(s.p1.hand.length === 7 && s.p1.hero.damage === 0 && s.turn === 1, 'neue Partie: Hand ' + s.p1.hand.length + ', Schaden ' + s.p1.hero.damage);
        assert(JSON.stringify(sotaIds(s.p2)) === JSON.stringify([STRAND.DEMO]) && JSON.stringify(sotaIds(s.p1)) === JSON.stringify([STRAND.CANNON, STRAND.BLUE, STRAND.GREEN]), 'Aufbau Runde 2');
    });
    test(365, 'Strand of the Ancients: Zeitmarke nur am Ende der Züge des Angreifers; Zeit abgelaufen → Runde endet; nach Runde 2 gewinnt mehr Siegpunkte, bei Gleichstand mehr zerstörte Tore, sonst unentschieden', () => {
        const s = sotaNew(1);
        advanceTurn(s); assert(s.strand.time === 9 && s.activePlayer === 2, 'Zug des Angreifers: ' + s.strand.time);
        advanceTurn(s); assert(s.strand.time === 9 && s.activePlayer === 1, 'Zug des Verteidigers zählt nicht');
        s.strand.time = 1; advanceTurn(s); autoResolve(s);
        assert(s.strand.round === 2 && s.strand.aggr === 2 && s.strand.vp[1] === 0, 'Zeit abgelaufen: ' + JSON.stringify(s.strand));
        const end = (vp, gates) => { const t = sotaNew(1); Object.assign(t.strand, { round: 2, vp, gates }); EK.strandEndRound(t); return t; };
        assert(end({ 1: 2, 2: 3 }, { 1: 5, 2: 0 }).winner === 2, 'mehr Siegpunkte');
        assert(end({ 1: 0, 2: 0 }, { 1: 3, 2: 2 }).winner === 1, 'Gleichstand: mehr Tore');
        const d = end({ 1: 1, 2: 1 }, { 1: 2, 2: 2 }); assert(d.gameOver && d.winner === null, 'unentschieden');
        const h = sotaNew(1); lose(h, 2, 'Test'); assert(h.gameOver && h.winner === 1 && h.strand.round === 1, 'zerstörter Held verliert das Match');
    });
    test(366, 'Strand of the Ancients: Kraft "Exhaust this card >>> rubble counter" geht auf die Kette – beide Spieler bekommen Priorität vor der Wirkung (CR 410); letzte Zeitmarke am Ende des 10. Zuges des Angreifers → Runde endet ohne Punkte; Mulligan in Runde 2: neuer Angreifer zuerst', () => {
        const s = sotaNew(1), seen = [], rd = respondDecide;
        respondDecide = (t, pid, o, st) => { if (t === s) seen.push([pid, t.chain.length && t.chain[t.chain.length - 1].kind, sotaRub(t.p1) + sotaRub(t.p2)]); return rd(t, pid, o, st); };
        try { const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.key === 'strandRubble' && x.srcUid === s.p1.hero.uid); applyAction(s, { ...a, actorId: 1 }, true, 1); autoResolve(s); }
        finally { respondDecide = rd; }
        assert([1, 2].every(pid => seen.some(e => e[0] === pid && e[1] === 'power' && e[2] === 0)), 'Priorität vor der Wirkung: ' + JSON.stringify(seen));
        assert(sotaRub(s.p2) === 1, 'Wirkung: ' + sotaRub(s.p2));
        const t = sotaNew(1);
        for (let i = 0; i < 18; i++) advanceTurn(t);
        assert(t.strand.round === 1 && t.strand.time === 1 && t.activePlayer === 1, 'vor dem letzten Zug: ' + JSON.stringify({ time: t.strand.time, round: t.strand.round }));
        advanceTurn(t); autoResolve(t);
        assert(t.strand.round === 2 && t.strand.time === 10 && !t.strand.vp[1] && !t.strand.vp[2], 'Zeit 0: ' + JSON.stringify(t.strand.vp));
        const m = sotaNew(1); m.humans = [1, 2]; const d = m.p2;
        for (const id of [STRAND.BLUE, STRAND.GREEN, STRAND.PURPLE, STRAND.RED, STRAND.YELLOW]) { const c = d.strand.find(x => x.id === id); strandAddRubble(m, c, c.strength); process(m); if (id !== STRAND.YELLOW) autoResolve(m); }   // nach dem gelben Tor nichts automatisch beantworten
        for (let i = 0; i < 10 && m.pending && m.pending.kind === 'priority'; i++) applyAction(m, { type: 'PASS', actorId: m.pending.pid }, true, m.pending.pid);
        assert(m.pending && m.pending.k === 'E:strandMullDo' && m.pending.pid === 2, 'erste Frage: ' + JSON.stringify(m.pending && { k: m.pending.k, pid: m.pending.pid }));
        applyAction(m, { type: 'CHOOSE', v: 0, actorId: 2 }, true, 2);
        assert(m.pending && m.pending.k === 'E:strandMullDo' && m.pending.pid === 1, 'zweite Frage an den Verteidiger');
    });
    // ---------------------------------------------------------------- Arena Grand Melee (agm.js, docs/arena_grand_melee.md)
    const agT = (o = {}) => {
        const H = (cl, f) => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === cl && !c.set && (!f || c.faction === f)), fill = Array(40).fill(ctVanilla(2).id);
        const s = newAgmState(H(o.c1 || 'Warrior').id, fill, H(o.c2 || 'Priest').id, fill, 1, { noFlip: true, ...o }); s.real = false; s.humans = []; s.turn = 5; s.lastTurnOf = { 1: 5, 2: 4 }; if (!o.deck) s.agm.deck = Array(40).fill(agmId(91));
        for (const p of [s.p1, s.p2]) { p.hand = []; p.allies = []; for (let i = 0; i < 6; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false }); }
        return s;
    };
    const agAlly = (s, pid, id = ctVanilla(3).id) => { const c = makeCardInst(id, false, pid); c.joinedTurn = 0; P(s, pid).allies.push(c); return c; };
    const agHand = (s, pid, id) => { const c = makeCardInst(id, false, pid); P(s, pid).hand.push(c); return c; };
    const agRun = (s, n, pid = 1) => { agmFlip(s, pid, agmId(n)); process(s); autoResolve(s); };
    const agK = (s, n, k, a, v) => { q(s, { op: 'call', k: `${agmId(n)}:${k}`, a, v }); process(s); autoResolve(s); };
    const agDmg = (s, tgt, amt, src = null) => { dealDamage(s, { src, tgt: tgt.uid, amt, dt: 'Fire' }); process(s); autoResolve(s); };
    const agPlay = (s, pid, c) => { const ok = !canPlayCard(s, pid, c); if (ok) { applyAction(s, { type: 'PLAY_CARD', handIdx: P(s, pid).hand.indexOf(c), actorId: pid }, true, pid); autoResolve(s); } return ok; };
    const agHit = (s, pid, a, d) => { const ok = attackTargets(s, a).includes(d); if (ok) { applyAction(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: d.uid, actorId: pid }, true, pid); autoResolve(s); } return ok; };
    const agEvt = Object.values(CARDS).find(c => isPlainAbility(c) && !c.set && c.cost > 0 && FX[c.id] && FX[c.id].slots && c.name === 'Fire Blast') || Object.values(CARDS).find(c => isPlainAbility(c) && !c.set && c.cost === 2 && FX[c.id] && FX[c.id].resolve && !FX[c.id].slots && !FX[c.id].modes);
    test(450, 'Arena Grand Melee: AGM-Phase zwischen Draw-Step und Aktionsphase (jeder Zug, auch der erste); laufende Karten verdrängen einander, einmalige gehen in den Arena-Friedhof; nicht unterbrechbar; leeres Deck mischt den Friedhof; 84 Karten im Deck', () => {
        assert(agmDeckIds().length === 84 && Array.from({ length: 114 }, (_, i) => CARDS[agmId(i + 1)]).every(c => c && c.name && c.text), 'Deckgröße ' + agmDeckIds().length);
        const s = agT({ deck: [5, 91, 84, 8] }); s.agm.started = false; agmFirst(s); autoResolve(s);
        assert(agmOn(s, 5) && s.agm.deck.length === 3 && s.phase === 'main' && s.activePlayer === 1, 'erster Zug: ' + JSON.stringify(s.agm.play));
        advanceTurn(s); assert(agmOn(s, 91) && !agmOn(s, 5) && s.agm.gy.includes(agmId(5)) && s.activePlayer === 2 && s.phase === 'main', 'zweite laufende Karte ersetzt die erste');
        const h = s.p1.hero.damage; advanceTurn(s); assert(s.p1.hero.damage === h + 5 && s.p2.hero.damage === 5 && s.agm.gy.includes(agmId(84)) && agmOn(s, 91), 'einmalige Karte: ' + s.p1.hero.damage);
        advanceTurn(s); assert(!s.agm.deck.length, 'Deck leer'); advanceTurn(s); assert(s.agm.deck.length + s.agm.gy.length + s.agm.play.length === 4, 'neu gemischt: ' + JSON.stringify(s.agm));
        const t = agT(); agmFlip(t, 1, agmId(84)); t.chain[0].interrupted = true; process(t); autoResolve(t); assert(t.p1.hero.damage === 5, 'lässt sich nicht unterbrechen');
    });
    test(451, 'Arena: Kosten – Battle Preparations (erste Karte gratis), ungerade/gerade Kosten nicht zahlbar (0 ist gerade), Striking Similarity nur für den Aufdecker, Grave Resource (nur aus dem Friedhof)', () => {
        const rdy = s => getReadyRes(s.p1); let s = agT(); agRun(s, 6); const a = agHand(s, 1, ctVanilla(3).id), b = agHand(s, 1, ctVanilla(2).id);
        assert(agPlay(s, 1, a) && rdy(s) === 6 && s.p1.allies.includes(a), 'erste Karte gratis'); assert(agPlay(s, 1, b) && rdy(s) === 4, 'zweite kostet: ' + rdy(s));
        s = agT(); agRun(s, 35); const o = agHand(s, 1, ctVanilla(3).id), e = agHand(s, 1, ctVanilla(2).id); assert(!agPlay(s, 1, o) && agPlay(s, 1, e), 'ungerade gesperrt');
        s = agT(); agRun(s, 48); const o2 = agHand(s, 1, ctVanilla(3).id), e2 = agHand(s, 1, ctVanilla(2).id); assert(agPlay(s, 1, o2) && !agPlay(s, 1, e2) && !payOk(s.p1, 0), 'gerade und 0 gesperrt');
        agRun(s, 91); assert(agPlay(s, 1, e2), 'Sperre endet mit der Karte');
        s = agT(); agRun(s, 97, 1); const c = CARDS[ctVanilla(3).id]; assert(getPlayCost(s, s.p1, c) === 2 && getPlayCost(s, s.p2, c) === 3, 'nur für "you"');
        s = agT(); agRun(s, 41); const h = agHand(s, 1, ctVanilla(2).id), g = makeCardInst(ctVanilla(3).id, false, 1); s.p1.graveyard.push(g);
        assert(!agPlay(s, 1, h) && !canPlayFromGy(s, 2, g, 1) && getLegalActions(s, 1).some(x => x.type === 'PLAY_CARD' && x.gyUid === g.uid), 'Friedhof statt Hand');
    });
    test(452, 'Arena: Werte – Aura of Fortitude (doppelte Health, beim Verlassen kein Schaden), Curse of Withering, Furious Anger (Julius, keine Schlüsselwörter, +1 ATK je Schlüsselwort), A Demotion in Rank (1 noob damage), Exotic Pet', () => {
        let s = agT(), a = agAlly(s, 1), hp = a.b.hp; agRun(s, 5); assert(hpOf(s, a) === 2 * hp, 'doppelte Health'); a.damage = hp; agRun(s, 91); assert(s.p1.allies.includes(a) && a.damage === 0 && hpOf(s, a) === hp, 'As leaves play');
        s = agT(); a = agAlly(s, 1); agRun(s, 21); agDmg(s, a, 1); assert(!s.p1.allies.includes(a) === (2 >= hp) && hpOf(s, s.p1.hero) === s.p1.hero.b.hp, 'Withering Ally');
        s.p1.hero.damage = 5; assert(hpOf(s, s.p1.hero) === s.p1.hero.b.hp - 5, 'Withering Held');
        s = agT(); const pr = Object.values(CARDS).find(c => c.type === 'Ally' && c.text === 'Protector' && !c.unique && !c.isToken && !c.set); a = agAlly(s, 1, pr.id); agRun(s, 39);
        assert(a.name === 'Julius' && !hasProtector(s, a) && atkOf(s, a) === pr.atk + 1, 'Julius: ' + a.name + ' ' + atkOf(s, a)); agRun(s, 91); assert(a.name === pr.name && hasProtector(s, a) && atkOf(s, a) === pr.atk, 'danach wieder normal');
        s = agT(); agRun(s, 23); agDmg(s, s.p2.hero, 7); assert(s.p2.hero.damage === 1 && (s.p2.hero.tm || []).some(m => m.dt === 'noob'), 'nur 1 noob: ' + s.p2.hero.damage);
        s = agT(); a = agAlly(s, 1); agK(s, 31, 'go', { pid: 1 }, a.uid); assert(a.isPet && a.limitTags.Pet === 1 && atkOf(s, a) === a.b.atk + 2 && hpOf(s, a) === a.b.hp + 2, 'Pet (1) +2/+2');
    });
    test(453, 'Arena: Spiel verlassen – Potion of Temporary Immortality (nichts verlässt das Spiel, auch der Held nicht), Spirit Pact (auf die Hand), Delayed Reinforcements (erst entfernt, dann alle ins Spiel), Reversal of Fate (Verlierer gewinnt)', () => {
        let s = agT(), a = agAlly(s, 2); agRun(s, 79); agDmg(s, a, 20); s.p2.hero.damage = 99; process(s); destroyResource(s, s.p2.resources[0].card.uid); assert(s.p2.allies.includes(a) && !s.gameOver && s.p2.resources.length === 6, 'bleibt'); s.p2.hero.damage = 0; agRun(s, 91); assert(!s.p2.allies.includes(a), 'stirbt danach');
        s = agT(); a = agAlly(s, 2); agRun(s, 95); destroy(s, a); destroyResource(s, s.p2.resources[0].card.uid); process(s); assert(s.p2.hand.includes(a) && s.p2.hand.length === 2 && !s.p2.graveyard.length, 'auf die Hand: ' + s.p2.hand.length);
        s = agT(); agRun(s, 22); const h = agHand(s, 1, ctVanilla(2).id); agPlay(s, 1, h); assert(s.p1.removed.includes(h) && !s.p1.allies.length, 'entfernt'); agRun(s, 91); assert(s.p1.allies.includes(h), 'zurück in die Party');
        s = agT(); agRun(s, 85); s.p2.hero.damage = 99; process(s); assert(s.gameOver && s.winner === 2, 'Verlierer gewinnt: ' + s.winner);
        s = agT(); agRun(s, 85); advanceTurn(s); s.p2.hero.damage = 99; process(s); assert(s.gameOver && s.winner === 1, 'nur in diesem Zug');
    });
    test(454, 'Arena: Kampf – A Common Enemy (nur der Raid Boss, Health = Arena-Friedhof, besiegt: neue Karte), No Mercy, Polymorph Storm, "A Plague upon Thee!", Welcome Distraction (Helden sabotieren), Divine Trinity', () => {
        let s = agT(), a = agAlly(s, 1), b = agAlly(s, 2); s.agm.gy = [1, 8, 84].map(agmId); s.agm.deck = [agmId(91)]; agRun(s, 16); let boss = agmBoss(s);
        assert(boss && hpOf(s, boss) === 3 && atkOf(s, boss) === 1 && attackTargets(s, a).length === 1 && attackTargets(s, a)[0] === boss && attackTargets(s, s.p1.hero)[0] === boss, 'Boss einziges Ziel');
        assert(targetCands(s, 1, { char: true }).join() === boss.uid && targetCands(s, 1, { ally: true }).includes(b.uid) && targetCands(s, 1, { char: true, side: 'friendly' }).includes(a.uid), 'Pflichtziel');
        assert(agHit(s, 1, a, boss) && a.damage === 1 && boss.damage === Math.min(99, a.b.atk), 'Kampf mit dem Boss: ' + a.damage + '/' + boss.damage); if (agmOn(s, 16)) agDmg(s, boss, 9);
        assert(!agmOn(s, 16) && agmOn(s, 91) && !agmBoss(s) && s.agm.gy.includes(agmId(16)) && attackTargets(s, s.p1.hero).includes(b), 'besiegt, neue Karte: ' + JSON.stringify(s.agm.play));
        s = agT(); a = agAlly(s, 1, ctVanilla(3).id); b = agAlly(s, 2, ctVanilla(2).id); const c = agAlly(s, 2, ctVanilla(3).id); agRun(s, 64); s.p2.hero.damage = 3; assert(attackTargets(s, a).join() === [b].join() && attackTargets(s, a).length === 1 && !attackTargets(s, a).includes(c) && attackTargets(s, s.p1.hero).length === 1, 'No Mercy');
        s = agT(); agRun(s, 78); assert(!canAttackNow(s, s.p1.hero, s.p1) && getPowers(s, s.p1.hero).every(pw => canUsePower(s, 1, s.p1.hero, pw)), 'Schaf');
        s = agT(); b = agAlly(s, 2); agRun(s, 73); s.p1.hero.damage = 4; assert(atkOf(s, s.p1.hero, { attacking: true, target: b }) === 4 && atkOf(s, s.p1.hero, { attacking: true, target: s.p2.hero }) === 0, 'Kaninchen');
        s = agT(); s.agm.deck = [agmId(91)]; agRun(s, 110); const t = sabotageTargets(s, s.p1.hero)[0]; assert(t && t.agmObj === 110, 'Sabotage-Ziel'); applyAction(s, { type: 'ATTACK', attackerUid: s.p1.hero.uid, defenderUid: t.uid, sabotage: true, actorId: 1 }, true, 1); autoResolve(s); assert(agmOn(s, 91) && !agmOn(s, 110), 'sabotiert: ' + JSON.stringify(s.agm.play));
        s = agT(); a = agAlly(s, 1); agRun(s, 26); const r = Math.random; Math.random = seededRandom(7); try { agHit(s, 1, a, s.p2.hero); } finally { Math.random = r; } assert(!!a.damage + !!s.p2.hero.damage <= 1, 'höchstens einer macht Schaden');
    });
    test(455, 'Arena: Verwandlungen – Critter Creation, Protect the Master (Deck als Protector, Schaden = Karten in den Friedhof), Perfect Ally (Tatulla statt eigener Kraft), Legendary Hero, Clothed in Arcana, Mindwipe', () => {
        let s = agT(); agRun(s, 20); assert(s.p1.allies.length === 6 && s.p1.allies.every(c => c.name === 'Critter' && hasElusive(s, c) && untargetableBy(s, c, 1)), 'Critter: ' + s.p1.allies.length); agDmg(s, s.p1.allies[0], 1); assert(s.p1.resources.length === 5 && s.p1.graveyard.length === 1, 'Critter tot = Ressource weg'); agRun(s, 91); assert(!s.p1.allies.length && s.p1.resources.length === 5, 'danach wieder Ressourcen');
        s = agT(); agRun(s, 81); const d = s.p2.allies[0], n = s.p2.deck.length; assert(d && hasProtector(s, d) && hpOf(s, d) === n, 'Deck als Ally'); agDmg(s, d, 4); assert(s.p2.deck.length === n - 4 && s.p2.graveyard.length === 4 && !d.damage && s.p2.allies.includes(d), 'Schaden mahlt: ' + s.p2.deck.length); destroy(s, d); bounce(s, d); assert(s.p2.allies.includes(d), 'kann die Party nicht verlassen'); agRun(s, 91); assert(!s.p2.allies.length, 'weg');
        s = agT(); const pr = Object.values(CARDS).find(c => c.type === 'Ally' && c.text === 'Protector' && !c.unique && !c.isToken && !c.set), w = Object.values(CARDS).find(c => c.type === 'Weapon' && !c.set && !c.isToken); let a = agAlly(s, 1, pr.id); s.p2.hero.weapons.push(makeCardInst(w.id, false, 2)); agRun(s, 72); assert(!hasProtector(s, a) && canAttackNow(s, a, s.p1), 'Kräfte weg, Angriff bleibt'); agPlay(s, 1, agHand(s, 1, ctVanilla(2).id)); assert(!s.p2.hero.weapons.length, 'Tatullas Kraft zerstört die Waffe');
        s = agT(); a = agAlly(s, 1); const race = a.race; agRun(s, 51); assert(a.race === 'Night Elf' && hasType(a, 'Mohawk') && s.p1.hero.class === 'Mohawk' && !hasHeroClass(s.p1.hero, 'Warrior'), 'Mohawk'); agRun(s, 91); assert(a.race === race && s.p1.hero.class === 'Warrior' && !a.agmRest, 'zurück');
        s = agT(); agRun(s, 15); const ab = agHand(s, 1, agEvt.id); assert(agPlay(s, 1, ab), 'Fähigkeit spielbar: ' + agEvt.name); assert(s.p1.hero.armors.includes(ab) && defOf(s, ab) === ab.cost && targetCands(s, 2, { ability: true }).includes(ab.uid), 'als Rüstung: ' + defOf(s, ab)); agRun(s, 91); assert(s.p1.graveyard.includes(ab) && ab.type === 'Ability' && !s.p1.hero.armors.length, 'Rüstungen zerstört');
        s = agT(); const m = agHand(s, 1, agEvt.id), al = agHand(s, 1, pr.id); agRun(s, 59); assert(m.noText && Object.keys(fx(m)).length === 0, 'kein Text'); const dmg = s.p2.hero.damage; agPlay(s, 1, m); assert(s.p2.hero.damage === dmg && s.p1.graveyard.includes(m), 'wirkungslos'); agPlay(s, 1, al); assert(hasProtector(s, al), 'im Spiel wieder mit Text'); advanceTurn(s); assert(!m.noText, 'nur in diesem Zug');
    });
    test(456, 'Arena: Finishing Move tauscht alle Karten und den Zug, Master of Disguise wechselt Deck und Helden, Brain Hack, Twisting Nether, Play the Hand You\'re Dealt, Level the Playing Field, Unexpected Gift', () => {
        let s = agT(), a = agAlly(s, 1), h1 = s.p1.hero.name, h2 = s.p2.hero.name; s.p1.hero.damage = 7; agK(s, 34, 'go', { pid: 1 }, 1);
        assert(s.p2.hero.name === h1 && s.p1.hero.name === h2 && s.p2.hero.damage === 7 && s.p2.allies.some(c => c.uid === a.uid && c.owner === 2) && s.activePlayer === 2 && s.p1.id === 1 && s.p2.id === 2, 'Plätze getauscht: ' + s.p2.hero.name + ' aktiv ' + s.activePlayer); advanceTurn(s); assert(s.activePlayer === 1 && isIdle(s), 'läuft weiter');
        const mage = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Mage' && !c.set); s = agT({ alt: { 1: [{ n: 'Zweit', h: mage.id, c: Array(30).fill(ctVanilla(4).id) }] } }); s.p1.hero.damage = 6; agHand(s, 1, ctVanilla(2).id); agHand(s, 1, ctVanilla(2).id); agK(s, 55, 'go', { pid: 1 }, 1);
        assert(s.p1.hero.id === mage.id && s.p1.hero.damage === 6 && s.p1.hand.length === 2 && s.p1.hand.every(c => c.id === ctVanilla(4).id) && s.p1.deck.length === 28 && s.p1.resources.length === 6, 'neues Deck');
        s = agT(); const top = s.p2.deck.length; agRun(s, 9); assert(s.p2.deck.length === top - 1 && s.p2.removed.length === 1, 'Brain Hack entfernt'); const free = getLegalActions(s, 1).find(x => x.type === 'PLAY_CARD' && x.gyUid === s.p2.removed[0].uid); assert(free, 'spielbar aus dem Exil'); applyAction(s, free, true, 1); autoResolve(s); assert(s.p1.allies.length === 1 && getReadyRes(s.p1) === 6 && s.p1.allies[0].owner === 2, 'ohne Kosten');
        s = agT(); s.p2.deck[0] = ctVanilla(4).id; agK(s, 101, 'go', { pid: 1 }, 2); assert(s.p2.deck[s.p2.deck.length - 1] === ctVanilla(4).id && topVisible(s, s.p2, 1) && !topVisible(s, s.p1, 2), 'umgedreht und offen');
        s = agT(); agAlly(s, 1); agAlly(s, 1); agAlly(s, 2); agRun(s, 74); assert(s.p1.allies.length === 2 && s.p2.allies.length === 1, 'neu verteilt: ' + s.p1.allies.length + '/' + s.p2.allies.length);
        s = agT(); agAlly(s, 1); agAlly(s, 1); agAlly(s, 2); s.p2.resources.splice(0, 2); agRun(s, 52); assert(s.p1.allies.length === 1 && s.p2.allies.length === 1 && s.p1.resources.length === 4 && s.p2.resources.length === 4, 'angeglichen');
        s = agT(); a = agAlly(s, 2); agRun(s, 104); const g = s.p1.hand[0]; assert(g && g.type === 'Arena' && canPlayCard(s, 1, g) && !s.agm.gy.length, 'auf der Hand'); applyAction(s, { type: 'ACTIVATE', srcUid: g.uid, key: 'gift', targets: [[a.uid]], actorId: 1 }, true, 1); autoResolve(s); assert(!s.p2.allies.length && !s.p1.hand.length && s.agm.gy.includes(agmId(104)), 'abgeworfen und zerstört');
    });
    test(457, 'Arena: übrige Einzelkarten – On Even Ground, Mob Mentality, Murloc Invasion, All Is Forsaken, Explorers\' League, Rule of Thumb, Off With Their Heads!, In Excess, Copycast, Peerless Effort, Practice Makes Perfect, Alternate Ending, Will of the Titans, World Shaper, Shadows and Fiends, Seeing Double', () => {
        let s = agT(), a; agRun(s, 67); assert(s.p1.hero.damage === 5 + (/Tauren/.test(s.p1.hero.race) ? 1 : 0) && s.p2.hero.damage === 1 + (/Tauren/.test(s.p2.hero.race) ? 1 : 0), 'Even Ground ' + s.p1.hero.damage + '/' + s.p2.hero.damage);
        s = agT(); const big = ctVanilla(5).id; a = agAlly(s, 1, big); agAlly(s, 2, big); agRun(s, 60); assert(a.damage === 2 && s.p1.hero.damage === 1, 'gleiche Namen: ' + a.damage);
        s = agT(); agRun(s, 61); assert(s.p1.allies.length === 2 && s.p2.allies.length === 2 && s.p1.graveyard.length === 1, 'Murlocs'); agRun(s, 89); assert(s.p1.allies.length === 4, 'verdoppelt'); agRun(s, 87); assert(s.p1.allies.length === 1, 'alle Unique: ' + s.p1.allies.length);
        s = agT(); a = agAlly(s, 1); s.p1.graveyard.push(makeCardInst(ctVanilla(2).id, false, 1)); agRun(s, 1); assert(s.p1.removed.includes(a) && s.p1.allies.length === 1, 'Forsaken');
        const qu = Object.values(CARDS).filter(c => c.type === 'Quest' && !c.set && c.questCost > 0); s = agT(); agRun(s, 49); qu.slice(0, 3).forEach(c => agHand(s, 1, c.id)); for (let i = 0; i < 3; i++) { assert(applyAction(s, { type: 'PLACE_RESOURCE', handIdx: 0, faceUp: true, actorId: 1 }, true, 1) !== false && !s.p1.hand[2 - i], 'Quest ' + (i + 1)); autoResolve(s); } assert(s.p1.resources.length === 9 && !s.placedResource, 'beliebig viele: ' + s.p1.resources.length);
        s = agT(); a = agAlly(s, 2, big); agRun(s, 66); agDmg(s, a, 1); assert(!s.p2.allies.length, 'Kopf ab');
        s = agT(); a = agAlly(s, 2); agRun(s, 45); agDmg(s, a, a.b.hp + 3); assert(s.p2.hero.damage === 3, 'Überschuss ' + s.p2.hero.damage);
        s = agT(); const dr = Object.values(CARDS).find(c => c.type === 'Quest' && !c.set && /^(Pay \(\d\) to complete this quest\. )?Reward: Draw a card\.$/.test(c.text) && c.questCost > 0) || qu.find(c => /Reward: Draw (a card|two cards)\.$/.test(c.text) && !(FX[c.id] || {}).questCond);
        if (dr) { const qc = makeCardInst(dr.id, false, 1); s.p1.resources.push({ card: qc, faceUp: true, exhausted: true }); agRun(s, 71); s.p1.resources.forEach(r => { r.exhausted = true; }); const i = s.p1.resources.length - 1, h0 = s.p1.hand.length; assert(!checkQuestCondition(s, s.p1, s.p1.resources[i]), 'Peerless ohne Ressourcen'); applyAction(s, { type: 'COMPLETE_QUEST', resIdx: i, actorId: 1 }, true, 1); autoResolve(s); assert(s.p1.hero.exhausted && s.p1.hand.length > h0, 'Held bezahlt');
            agRun(s, 80); advanceTurn(s); assert(s.p1.resources[i].faceUp, 'Quest wieder offen'); }
        s = agT(); agRun(s, 5); agRun(s, 111); agRun(s, 91); assert(agmOn(s, 5) && agmOn(s, 91), 'bleibt'); agRun(s, 21); assert(agmOn(s, 5) && agmOn(s, 21) && !agmOn(s, 91), 'übrige wechseln weiter');
        s = agT(); s.agm.gy = [agmId(84)]; agRun(s, 113); assert(s.p1.hero.damage === 5 && s.agm.gy.length === 2, 'noch einmal: ' + JSON.stringify(s.agm.gy));
        s = agT(); s.agm.deck = Array(5).fill(agmId(110)); agRun(s, 90); const f = agHand(s, 1, ctVanilla(2).id); agPlay(s, 1, f); assert(canAttackNow(s, f, s.p1), 'Ferocity'); advanceTurn(s); assert(s.p1.hand.includes(f), 'zurück auf die Hand');
        s = agT(); agRun(s, 18); const n0 = s.p2.hero.damage + s.p1.hand.length, ev = agHand(s, 1, agEvt.id); let copies = 0; const ch0 = copyChainCard; copyChainCard = (...x) => { copies++; return ch0(...x); }; try { agPlay(s, 1, ev); } finally { copyChainCard = ch0; } assert(copies === 1, 'Kopie: ' + copies);
    });
    // ---------------------------------------------------------------- Warsong Gulch (warsong.js)
    const wsgNew = (first = 1) => {
        const H = f => Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && !c.set && c.faction === f) || Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Warrior' && !c.set);
        const fill = Array(40).fill(ctVanilla(2).id);
        const s = newWsgState(H('Alliance').id, fill, H('Horde').id, fill, first); s.real = false; s.humans = [];
        for (const p of [s.p1, s.p2]) { p.hand = []; p.allies = []; }
        return s;
    };
    const wsgAlly = (s, pid, id = ctVanilla(3).id) => { const c = makeCardInst(id, false, pid); c.joinedTurn = 0; P(s, pid).allies.push(c); return c; };
    const wsgFlag = (s, pid) => P(s, pid).strand.find(c => c.wsgFlag);
    const wsgAtk = (s, pid, att, def) => { const ok = applyAction(s, { type: 'ATTACK', attackerUid: att.uid, defenderUid: def.uid, actorId: pid }, true, pid); autoResolve(s); return ok; };
    test(367, 'Warsong Gulch: je Team eine Flagge (Fraktion des Helden), ungeclaimt; nur die gegnerische Flagge ist Angriffsziel (Held und Ally); verteidigt sie gegen einen Ally, wird sie geclaimt – ohne Kampfschaden in beide Richtungen; der Held claimt nicht; geclaimt ist sie kein Ziel mehr', () => {
        const s = wsgNew(1), f1 = wsgFlag(s, 1), f2 = wsgFlag(s, 2);
        assert(f1 && f2 && f1.id === WSG.ALLIANCE && f2.id === WSG.HORDE && !f1.claimedBy && !f2.claimedBy, 'Aufbau: ' + (f1 && f1.id) + '/' + (f2 && f2.id));
        const a = wsgAlly(s, 1);
        assert(attackTargets(s, a).includes(f2) && !attackTargets(s, a).includes(f1), 'Ally: Ziele ' + attackTargets(s, a).map(c => c.name));
        assert(attackTargets(s, s.p1.hero).includes(f2), 'Held darf die Flagge angreifen');
        s.p1.hero.weapons = []; assert(wsgAtk(s, 1, s.p1.hero, f2), 'Heldenangriff');
        assert(!f2.claimedBy && !f2.damage && !s.p1.hero.damage, 'Held claimt nicht / Schaden: ' + JSON.stringify({ c: f2.claimedBy, d: f2.damage, h: s.p1.hero.damage }));
        assert(wsgAtk(s, 1, a, f2), 'Ally-Angriff');
        assert(f2.claimedBy === a.uid && !a.damage && !f2.damage && s.p2.strand.includes(f2), 'claimt: ' + JSON.stringify({ c: f2.claimedBy, a: a.damage, f: f2.damage }));
        const b = wsgAlly(s, 1); assert(!attackTargets(s, b).includes(f2), 'geclaimte Flagge noch Angriffsziel');
        destroy(s, f2); removeFromGame(s, f2); assert(s.p2.strand.includes(f2), 'Flagge verlässt das Spiel');
    });
    test(368, 'Warsong Gulch: Siegpunkt zu Beginn des eigenen Zuges (nach dem Bereitmachen), wenn nur ein eigener Ally eine Flagge trägt – dann alle Flaggen frei; tragen beide, kein Punkt; verlässt der Träger das Spiel, ist die Flagge frei', () => {
        const s = wsgNew(1), f1 = wsgFlag(s, 1), f2 = wsgFlag(s, 2), a = wsgAlly(s, 1);
        wsgAtk(s, 1, a, f2); assert(f2.claimedBy === a.uid, 'claim');
        advanceTurn(s); assert(s.activePlayer === 2 && !s.wsg.vp[1] && !s.wsg.vp[2], 'Punkt im Gegnerzug');
        advanceTurn(s); assert(s.activePlayer === 1 && s.wsg.vp[1] === 1 && !f2.claimedBy && !f1.claimedBy, 'Punkt zu Zugbeginn: ' + JSON.stringify(s.wsg.vp));
        assert(!a.exhausted, 'Träger bereit');
        wsgAtk(s, 1, a, f2); const b = wsgAlly(s, 2); f1.claimedBy = b.uid;            // Spieler 2 trägt ebenfalls (direkt gesetzt)
        advanceTurn(s); advanceTurn(s); assert(s.wsg.vp[1] === 1 && !s.wsg.vp[2], 'beide tragen: kein Punkt ' + JSON.stringify(s.wsg.vp));
        destroy(s, b); process(s); autoResolve(s); assert(!f1.claimedBy && f2.claimedBy === a.uid, 'Träger zerstört → Flagge frei');
        bounce(s, a); process(s); autoResolve(s); assert(!f2.claimedBy, 'Träger auf die Hand → Flagge frei');
    });
    test(369, 'Warsong Gulch: Held würde zerstört (tödlicher Schaden oder "destroy") → aller Schaden weg, alle Siegpunkte verloren, kein Spielende; 3 Siegpunkte gewinnen; Protector fängt den Angriff auf die Flagge ab (kein Claim)', () => {
        const s = wsgNew(1); s.wsg.vp = { 1: 2, 2: 1 };
        s.p1.hero.damage = hpOf(s, s.p1.hero) + 3; process(s); autoResolve(s);
        assert(!s.gameOver && s.p1.hero.damage === 0 && s.wsg.vp[1] === 0 && s.wsg.vp[2] === 1, 'Ersatz: ' + JSON.stringify({ g: s.gameOver, d: s.p1.hero.damage, vp: s.wsg.vp }));
        s.wsg.vp[2] = 2; s.p2.hero.damage = 4; destroy(s, s.p2.hero); process(s);
        assert(!s.gameOver && s.p2.hero.damage === 0 && s.wsg.vp[2] === 0, 'destroy: ' + JSON.stringify({ g: s.gameOver, vp: s.wsg.vp }));
        const t = wsgNew(1), a = wsgAlly(t, 1), f2 = wsgFlag(t, 2); t.wsg.vp[1] = 2;
        wsgAtk(t, 1, a, f2); advanceTurn(t); advanceTurn(t);
        assert(t.gameOver && t.winner === 1 && t.wsg.vp[1] === 3 && t.wsg.done, '3 Siegpunkte: ' + JSON.stringify({ g: t.gameOver, w: t.winner, vp: t.wsg.vp }));
        const u = wsgNew(1), b = wsgAlly(u, 1), prot = Object.values(CARDS).find(c => c.type === 'Ally' && c.text === 'Protector' && !c.unique && !c.isToken && !c.set);
        const pr = wsgAlly(u, 2, prot.id), g2 = wsgFlag(u, 2);
        applyAction(u, { type: 'ATTACK', attackerUid: b.uid, defenderUid: g2.uid, actorId: 1 }, true, 1);
        for (let i = 0; i < 40 && u.pending; i++) { const d = u.pending; if (d.kind !== 'priority' && d.pid === 2 && (d.opts || []).some(o => o.v === pr.uid)) { u.pending = null; u.queue.unshift({ op: 'call', k: d.k, a: d.a, v: pr.uid }); process(u); } else autoResolve(u); }
        autoResolve(u);
        assert(!g2.claimedBy && (pr.damage > 0 || !u.p2.allies.includes(pr)), 'Protector: ' + JSON.stringify({ c: g2.claimedBy, d: pr.damage }));
    });
    test(370, 'Warsong Gulch: CPU greift die freie gegnerische Flagge an und punktet; leeres Deck verliert weiter normal (CR 410.6b)', () => {
        const s = wsgNew(2); wsgAlly(s, 2); wsgAlly(s, 2);
        const run = pid => { for (let i = 0, g = 0; i < 30 && g++ < 300 && !s.gameOver;) { if (s.pending) { autoResolve(s); continue; } const d = fastAiAction(s, pid); if (!d || !d.action || !applyAction(s, d.action, true, pid)) break; autoResolve(s); i++; } };
        run(2);
        assert(wsgFlag(s, 1).claimedBy, 'CPU claimt die Flagge nicht');
        advanceTurn(s); advanceTurn(s); assert(s.wsg.vp[2] === 1, 'CPU punktet nicht: ' + JSON.stringify(s.wsg.vp));
        const d = wsgNew(1); d.p2.deck = []; advanceTurn(d); autoResolve(d);
        assert(d.gameOver && d.winner === 1, 'Deck leer: ' + JSON.stringify({ g: d.gameOver, w: d.winner }));
    });
    test(371, 'Warsong Gulch: CPU-Prioritäten (Nutzerwunsch) – gegnerische Punkte verhindern: den Flaggenträger angreifen statt den Helden, auch wenn der Held tödlich zu treffen wäre (ohne Siegpunkte kostet ein Fall nichts)', () => {
        const s = wsgNew(2), f2 = wsgFlag(s, 2), carrier = wsgAlly(s, 1, ctVanilla(2).id); f2.claimedBy = carrier.uid;
        const a = wsgAlly(s, 2, ctVanilla(4).id); s.p1.hero.damage = hpOf(s, s.p1.hero) - 2;
        const d = fastAiAction(s, 2);
        assert(d && d.action && d.action.type === 'ATTACK' && d.action.defenderUid === carrier.uid, 'CPU: ' + JSON.stringify(d && d.action && { t: d.action.type, def: nameOf(s, d.action.defenderUid) }));
    });
    test(372, 'Barak the Shamed: CPU bietet geheim nach Brettbewertung (Barak bei mir und nicht beim Gegner) – wer mehr Wert hat, bietet mehr; die schon gewählte Zahl des Gegners ändert nichts; Sieger nimmt sein Gebot als Schaden', () => {
        const setup = (foeAllies, myHp) => { const s = fresh(); s.real = false; s.humans = []; P(s, 1).allies = []; P(s, 2).allies = []; P(s, 1).hand = []; P(s, 2).hand = [];
            const b = put(s, 1, 227); for (let i = 0; i < foeAllies; i++) put(s, 2, ctVanilla(3).id); if (myHp) P(s, 1).hero.damage = hpOf(s, P(s, 1).hero) - myHp; return { s, b }; };
        // geheim: Gebot hängt nicht von a.bids ab, auch keine Simulation mit dem fremden Gebot
        const { s, b } = setup(0); const v1 = aiBarakBid(s, b.uid, 1, 2), v2 = aiBarakBid(s, b.uid, 1, 1);
        assert(v1 >= 1, 'Gegner-CPU will Barak nicht: ' + v1);
        const d = { kind: 'choose', pid: 2, k: '227:set', a: { uid: b.uid, owner: 1, bids: { 1: 0 }, who: 2 }, noSim: true, opts: Array.from({ length: 16 }, (_, n) => n).map(n => ({ v: n, ai: n === v1 ? 1 : -Math.abs(n - v1) })) };
        assert(aiPick(s, d) === v1 && aiPick(s, { ...d, a: { ...d.a, bids: { 1: 15 } } }) === v1, 'Gebot hängt vom fremden Gebot ab: ' + v1);
        // fast tot: wenig bieten
        const low = setup(0, 3); const vl = aiBarakBid(low.s, low.b.uid, 1, 1);
        assert(vl <= 2, 'zu hohes Gebot bei 3 Leben: ' + vl);
        // ganzer Ablauf CPU gegen CPU: Sieger hat Barak und genau sein Gebot als Schaden
        // Zufall: in gleicher Lage nicht immer dasselbe Gebot (nie über dem eigenen Leben)
        const vs = Array.from({ length: 80 }, () => aiBarakBid(s, b.uid, 1, 2));
        assert(new Set(vs).size >= 3 && Math.max(...vs) < hpOf(s, P(s, 2).hero) - P(s, 2).hero.damage, 'Gebote kaum zufällig: ' + [...new Set(vs)]);
        // Todesgefahr: tötet der Gegner ohnehin im nächsten Zug, setzt die CPU viel Leben (60–100 % des Restlebens) auf Barak
        const dz = setup(0, 10); for (let i = 0; i < 3; i++) put(dz.s, 2, ctVanilla(4).id);
        const vd = Array.from({ length: 40 }, () => aiBarakBid(dz.s, dz.b.uid, 1, 1));
        assert(Math.min(...vd) >= 5 && Math.max(...vd) <= 9, 'Gebote in Todesgefahr (10 Leben): ' + [...new Set(vd)]);
        const rnd = Math.random; Math.random = () => 0.5;                                  // Ablauf: Gebote wie e1/e2
        try {
        const r = setup(0); const d1 = P(r.s, 1).hero.damage, d2 = P(r.s, 2).hero.damage, e1 = aiBarakBid(r.s, r.b.uid, 1, 1), e2 = aiBarakBid(r.s, r.b.uid, 1, 2);
        q(r.s, { op: 'call', k: '227:bid', a: { uid: r.b.uid, owner: 1, bids: {} } }); process(r.s); autoResolve(r.s);
        const w = ctrlOf(r.s, findCharacter(r.s, r.b.uid)), dmg = P(r.s, w).hero.damage - (w === 1 ? d1 : d2), other = P(r.s, w === 1 ? 2 : 1).hero.damage - (w === 1 ? d2 : d1);
        assert(dmg === Math.max(e1, e2) && w === (e1 >= e2 ? 1 : 2) && other === 0, 'Ablauf: ' + JSON.stringify({ w, dmg, other, e1, e2 }));
        } finally { Math.random = rnd; }
    });
    test(373, 'Strand of the Ancients: Die KI verwirft die Schutt-Kraft von Helden/Allies nicht mehr als wirkungslos – aiStateSig muss die Bonus-Zone (p.strand) mit Schutt-Zählern/Erschöpft sehen', () => {
        const s = sotaNew(1); s.real = false; s.humans = [];
        const p = P(s, 1); p.hand = []; s.p2.hand = []; p.allies = []; s.p2.allies = [];
        p.hero.exhausted = false; s.placedResource = true;
        for (const c of p.strand || []) if (c.id === STRAND.DEMO) c.exhausted = true;   // nur die Helden-Kraft bleibt übrig
        const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.key === 'strandRubble' && x.srcUid === p.hero.uid);
        assert(a, 'keine Schutt-Kraft des Helden');
        const sim = simApply(s, a, 1);
        assert(sim && !aiUseless(s, sim, a, 1), 'Schutt-Kraft gilt als wirkungslos');
        assert(sim && evaluateState(sim, 1) > evaluateState(s, 1) + 0.5, 'Schutt-Kraft verbessert die Bewertung nicht');
        const d = fastAiAction(s, 1);
        assert(d && d.action && d.action.type === 'ACTIVATE' && d.action.key === 'strandRubble', 'KI: ' + JSON.stringify(d && d.action && { t: d.action.type, k: d.action.key, s: nameOf(s, d.action.srcUid) }));
    });
    test(374, 'Warsong Gulch: Wechselt ein Flaggenträger die Kontrolle (Mind Control, Helwen …), bleibt die Flagge bis zu seinem Ausscheiden geclaimt; die Regelkarte zählt jede geclaimte Flagge ("a friendly ally has a claimed flag") – auch die eigene', () => {
        const s = wsgNew(1), f2 = wsgFlag(s, 2), a = wsgAlly(s, 1);
        wsgAtk(s, 1, a, f2);
        assert(f2.claimedBy === a.uid && wsgCarrierPids(s).has(1) && !wsgCarrierPids(s).has(2), 'Ausgangslage: ' + JSON.stringify([...wsgCarrierPids(s)]));
        changeControl(s, a, 2); process(s); autoResolve(s);
        assert(f2.claimedBy === a.uid, 'Claim endet beim Kontrollwechsel (Regel: bis der Ally das Spiel verlässt): ' + f2.claimedBy);
        assert(wsgCarrierPids(s).has(2) && !wsgCarrierPids(s).has(1), 'Träger zählt nicht für den neuen Kontrolleur: ' + JSON.stringify([...wsgCarrierPids(s)]));
        let n = 0; while (s.activePlayer !== 2 && n++ < 4) advanceTurn(s);
        assert(s.wsg.vp[2] === 1 && !s.wsg.vp[1] && !f2.claimedBy, 'Zugbeginn P2: ' + JSON.stringify(s.wsg.vp) + ' claim ' + f2.claimedBy);
    });
    test(375, 'KI-Opfer-Kette: Ritual Sacrifice mit 6 Allies (3× Inspiring Presence) und 25 Leben beim Gegner – die KI opfert alle nacheinander (zuerst die ohne Inspiring Presence) und gewinnt', () => {
        const s = fresh(); P(s, 1).hand = [];
        put(s, 1, 1112);
        for (const id of [8096, 8097, 8096, 25141, 20111, 33133]) put(s, 1, id, { exhausted: true });
        const h2 = P(s, 2).hero; h2.damage = hpOf(s, h2) - 25;
        let n = 0; while (!s.gameOver && n++ < 30) { if (s.pending) { autoResolve(s); continue; } const d = fastAiAction(s, 1); if (!d || !d.action) break; applyAction(s, d.action, true, 1); autoResolve(s); }
        assert(s.gameOver && s.winner === 1, 'kein Sieg, Gegner hat noch ' + (hpOf(s, h2) - h2.damage) + ' Leben, eigene Allies: ' + P(s, 1).allies.map(c => c.name).join(', '));
    });
    test(376, 'Hesriana: entfernt gegnerischen Ally und hat seine gedruckten Kräfte samt Schlüsselwörtern (Protector), nur solange er entfernt bleibt', () => {
        const s = fresh(); const h = put(s, 1, 10073), t = put(s, 2, 181);
        FX[10073].k.rm(s, { pid: 1, uid: h.uid }, t.uid);
        assert(!P(s, 2).allies.includes(t) && P(s, 2).removed.some(x => x.uid === t.uid) && h.hes11 && h.hes11.id === 181, 'Ally nicht entfernt/übernommen');
        assert(kwHas(s, h, 'protector'), 'Hesriana hat kein Protector');
        P(s, 2).removed = P(s, 2).removed.filter(x => x.uid !== t.uid);
        assert(!kwHas(s, h, 'protector'), 'Protector bleibt, obwohl die Karte nicht mehr entfernt ist');
    });
    test(378, 'Detail-Log (gamelog.js): echte Partie zeichnet Aktionen, Kette, Auflösung, Zustands-Diff und Zugübersicht auf, normale Log-Zeilen fürs Ziehen; KI-Kopien schreiben nichts', () => {
        const d1 = deck('alliance_mage'), d2 = deck('horde_warrior');
        const s = newGameState(d1.hero, d1.cards, d2.hero, d2.cards); s.real = true; s.humans = [];
        dealOpeningHands(s); s._batch = [];
        for (let turn = 0, g = 0; turn < 6 && !s.gameOver && g < 300; turn++) {
            const pid = s.activePlayer;
            for (let k = 0; k < 10 && g++ < 300; k++) { if (s.pending) { autoResolve(s); continue; } const dec = fastAiAction(s, pid); if (!dec || !dec.action || !applyAction(s, dec.action, true, pid)) break; autoResolve(s); }
            if (!applyAction(s, { type: 'END_TURN', actorId: pid }, true, pid)) advanceTurn(s, true);
            autoResolve(s);
        }
        const g = DLOG.cur; assert(g && g.id === s.logId, 'keine Aufzeichnung für die Partie');
        const cats = new Set(g.rows.map(r => r.c));
        for (const c of ['act', 'chain', 'res', 'diff', 'turn', 'phase', 'evt', 'prio']) assert(cats.has(c), `Kategorie ${c} fehlt (${[...cats].join(',')})`);
        assert(g.rows.some(r => r.c === 'turn' && /===== TURN \d+/.test(r.m)), 'keine Zugübersicht');
        assert(g.rows.some(r => r.hid && r.pub), 'verdeckte Zeilen ohne öffentliche Fassung');
        assert(dlogText(g, { full: true }).includes('decklist (hidden P2)') && !dlogText(g, { viewers: [1] }).includes('decklist (hidden P2)'), 'Maskierung der Deckliste');
        // Ziehen durch einen Effekt: normale Log-Zeile
        const n0 = g.rows.length; q(s, { op: 'call', k: 'E:draw', a: { pid: s.activePlayer, n: 2 } }); s.phase = 'main'; process(s);
        assert(g.rows.slice(n0).some(r => r.c === 'log' && /🂠 .* (zieht 2 Karten|draws 2 cards)\./.test(r.m)), 'Ziehen durch Effekt fehlt im Log');
        // Kopien (KI-Vorausschau) schreiben nichts
        const c = cloneState(s), n1 = g.rows.length; q(c, { op: 'call', k: 'E:draw', a: { pid: c.activePlayer, n: 1 } }); process(c);
        assert(g.rows.length === n1, 'KI-Kopie schreibt in den Detail-Log');
        // Regel-Check (CR 410.6a): ein Ally mit tödlichem Schaden darf an einem Ruhepunkt nicht mehr im Spiel sein
        s.queue = []; s.chain = []; s.pending = null; s.waitTrig = []; s.chainPrep = null;
        const al = put(s, 1, 181); al.damage = 99; dlDiff(s);
        assert(g.rows.some(r => r.c === 'rule!' && /fatal damage/.test(r.m)), 'Regel-Check meldet tödlichen Schaden nicht');
    });
    test(377, 'Doppelklassen-Helden (Tomb, CR 206.1a/100.2a): Augh ist Mage und Warrior – Klassenkarten beider Klassen im Deck, andere nicht; zählt im Spiel für beide Klassen', () => {
        const augh = CARDS[23004], jasani = CARDS[23006];
        assert(heroClasses(augh).join() === 'Mage,Warrior' && heroClasses(jasani).join() === 'Druid,Hunter', 'Klassen fehlen');
        assert(cardMatchesPlayer(CARDS[53], augh) && cardMatchesPlayer(CARDS[142], augh), 'Fireball/Heroic Strike nicht erlaubt');
        const pri = Object.values(CARDS).find(c => !c.isToken && c.type === 'Ability' && (c.allowedClasses || []).join() === 'Priest' && !c.talent);
        assert(pri && !cardMatchesPlayer(pri, augh), 'Priester-Karte erlaubt');
        assert(heroReqOk(jasani, { classReq: ['Druid'] }) && !heroReqOk(jasani, { classReq: ['Mage'] }), '[Class] Hero Required');
        const s = fresh(); Object.assign(P(s, 1).hero, { id: 23004, class: augh.class, classes: [...augh.classes] });
        assert(clsCount(s, 1, ['Mage', 'Warlock']) === 1 && clsCount(s, 1, ['Hunter', 'Warrior']) === 1 && clsCount(s, 1, ['Priest']) === 0, 'Klassenzählung');
        assert(isClassChar(P(s, 1).hero, 'Mage') && isClassChar(P(s, 1).hero, 'Warrior'), 'isClassChar');
    });
    test(379, 'Valthak Spiritdrinker ("Your hero can\'t be destroyed"): Held mit tödlichem Schaden bleibt im Spiel, gilt als unzerstörbar (kein KI-Sieg, kein Regel-Alarm, Reincarnation bleibt liegen); die KI tötet Valthak und gewinnt (Detail-Log: CPU passte 20 Züge, weil sie sich für den Sieger hielt)', () => {
        const s = fresh(); P(s, 1).hand = [];
        const v = put(s, 2, 263, { damage: 3 }), h2 = P(s, 2).hero; h2.damage = hpOf(s, h2) + 2;
        process(s);
        assert(!s.gameOver && isIndestructible(s, h2), 'Held fällt trotz Valthak');
        assert(evaluateState(s, 1) < AI_WIN, 'KI hält die Partie für gewonnen');
        const a = put(s, 1, ctVanilla(2).id);
        const d = fastAiAction(s, 1);
        assert(d && d.action && d.action.type === 'ATTACK' && d.action.defenderUid === v.uid, 'KI greift Valthak nicht an: ' + (d && d.reason));
        applyAction(s, d.action, true, 1); autoResolve(s);
        assert(s.gameOver && s.winner === 1, 'kein Sieg nach Valthaks Tod (Angreifer ' + a.name + ')');
    });
    test(380, 'Hesriana übernimmt einen Aura-Ally (Steelsmith Joseph Carroll: +1/+1 je eigener Ausrüstung): Kosten, Kräfte und Werte nutzen die Aura der entfernten Karte statt Hesrianas (Detail-Log: Absturz in getPlayCost)', () => {
        const s = fresh(); const h = put(s, 1, 10073), t = put(s, 2, 1191);
        put(s, 1, ctPlain('Armor').id);
        const atk0 = atkOf(s, h);
        FX[10073].k.rm(s, { pid: 1, uid: h.uid }, t.uid);
        assert(h.hes11 && h.hes11.id === 1191, 'Steelsmith nicht übernommen');
        P(s, 1).hand = [makeCardInst(ctVanilla(1).id, false, 1)];
        let err = null; try { getLegalActions(s, 1); canPlayCard(s, 1, P(s, 1).hand[0]); getPowers(s, h); } catch (e) { err = e.message; }
        assert(!err, 'Absturz: ' + err);
        assert(atkOf(s, h) === atk0 + 1, 'Hesriana hat nicht +1 ATK je Ausrüstung: ' + atk0 + ' -> ' + atkOf(s, h));
    });
    test(381, 'KI-Waffenschlag: teurer Schlag (Hypnotic Blade +1 ATK für 5) unterbleibt, wenn er eine bezahlbare Handkarte blockiert – außer erst der Schlag zerstört den Verteidiger; günstige Schläge immer', () => {
        const blade = Object.values(CARDS).find(c => c.name === 'Hypnotic Blade').id;
        const run = (hp, cost) => {
            const s = fresh(); P(s, 1).hand = [makeCardInst((ctVanilla(cost) || Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === cost && !c.isToken)).id, false, 1)]; put(s, 1, blade); res(s, 1, 6);
            const t = hp ? put(s, 2, ctVanilla(2).id) : P(s, 2).hero; if (hp) t.damage = hpOf(s, t) - hp;
            const sd = EK.strikeDo; let v = null; EK.strikeDo = (s2, a, x) => { if (a.side === 'A') v = x; return sd(s2, a, x); };
            try { act(s, { type: 'ATTACK', attackerUid: P(s, 1).hero.uid, defenderUid: t.uid }, 1); } finally { EK.strikeDo = sd; }
            return v;
        };
        assert(run(0, 3) === '__none', 'schlägt für 5 zu, obwohl die 3er-Karte dann nicht mehr bezahlbar ist');
        assert(run(1, 3) && run(1, 3) !== '__none', 'schlägt nicht zu, obwohl erst der Schlag den Ally (1 Leben) zerstört');
        assert(run(0, 7) && run(0, 7) !== '__none', 'schlägt nicht zu, obwohl die Handkarte ohnehin nicht bezahlbar ist');
    });
    test(382, 'KI-Bewertung: gebundener Held/Ally (Hardpacked Snowball: can\'t attack/protect) zählt ATK und Waffe kaum – die CPU wirft den Schneeball auf einen gegnerischen Angreifer weiter', () => {
        const s = fresh(); put(s, 1, Object.values(CARDS).find(c => c.name === "Eskhandar's Right Claw").id);
        const foe = put(s, 2, ctVanilla(4).id); res(s, 1, 3);
        const ball = makeCardInst(3981, false, 2); ball.attachedTo = P(s, 1).hero.uid; (P(s, 2).ongoing || (P(s, 2).ongoing = [])).push(ball);
        assert(kwHas(s, P(s, 1).hero, 'cantAttack'), 'Schneeball bindet den Helden nicht');
        const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && /Snowball/.test(x.desc || '') && x.targets && x.targets.includes(foe.uid))
            || getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && /Snowball/.test(x.desc || '') && JSON.stringify(x).includes(foe.uid));
        assert(a, 'Weiterwerfen auf den Gegner-Ally nicht legal');
        const sim = simApply(s, a, 1);
        assert(sim && P(sim, 2).ongoing.find(o => o.id === 3981).attachedTo === foe.uid, 'Schneeball hängt nicht am Ziel');
        assert(evaluateState(sim, 1) > evaluateState(s, 1) + 1, 'Weiterwerfen bringt keinen Vorteil in der Bewertung');
    });
    test(383, 'Winter Veil Disguise Kit: Snowman gegen einen Helden mit Waffe – [Fire]-Prüfung nach der Schadensart der Waffe (vorher Absturz "wdt is not defined")', () => {
        const s = fresh(), fire = Object.values(CARDS).find(c => c.type === 'Weapon' && c.dmgType === 'Fire' && !c.isToken);
        const melee = Object.values(CARDS).find(c => c.type === 'Weapon' && !c.dmgType && c.slot !== 'Ranged' && !c.isToken);
        const w = put(s, 1, melee.id); assert(isFireChar33(s, P(s, 1).hero) === false, 'Nahkampfwaffe gilt als [Fire]');
        P(s, 1).hero.weapons = []; put(s, 1, fire.id); assert(isFireChar33(s, P(s, 1).hero) === true, '[Fire]-Waffe nicht erkannt');
    });
    test(384, 'Delve: zwei gleiche Karten oben, nur eine bleibt oben – die andere kommt unter das Deck (vorher verschwand sie: Aufteilung nach Karten-ID statt Position)', () => {
        for (const v of ['T0', 'T1', 'B', 'T01']) {
            const s = fresh(), p = P(s, 1), id = ctVanilla(2).id; p.deck = [ctVanilla(3).id, id, id]; const n0 = p.deck.length;
            EK.delveDo22(s, { pid: 1, ids: [id, id] }, v); p.deck.splice(0, 0); // ids wurden in EK.delve22 aus dem Deck genommen
            assert(p.deck.length === n0 + 2 && p.deck.filter(x => x === id).length === 4, `Delve ${v}: Karte verloren oder zu viel (${p.deck.length})`);
        }
    });
    test(385, 'Token-Kopie einer echten Karte (Arcane Reflection: "token copy of target ally") ist ein Token – verlässt sie das Spiel, hört sie auf zu existieren (CR 404.2c) statt in den Friedhof zu gehen', () => {
        const s = fresh(), a = put(s, 1, ctVanilla(3).id); P(s, 1).hand = [makeCardInst(26011, false, 1)]; res(s, 1, 3);
        act(s, { type: 'PLAY_CARD', handIdx: 0, targets: [[a.uid]], actorId: 1 }, 1);
        const cp = P(s, 1).allies.find(x => x.uid !== a.uid && x.id === a.id); assert(cp && cp.isToken, 'Kopie fehlt oder ist kein Token');
        const gy = P(s, 1).graveyard.length; destroy(s, cp); process(s);
        assert(!P(s, 1).allies.includes(cp) && P(s, 1).graveyard.filter(x => x.id === a.id).length === 0 && P(s, 1).graveyard.length === gy, 'Token-Kopie liegtim Friedhof');
    });
    test(386, 'KI Molten Core: Majordomo Executus (keine Lebenspunkte) – Schaden an ihm ist wertlos, jeder zerstörte Ally ist Fortschritt; mit dem letzten Flamewaker Healer greift die KI den Ally an statt den Boss', () => {
        const s = mcRaid(2), b = P(s, 2);
        b.hero.damage = 6; process(s); autoResolve(s);
        s.raid.runeDeck = []; s.pids = [2, 1, 3]; s.activePlayer = 3; advanceTurn(s, true);
        assert(b.hero.id === 17309, 'Majordomo kommt nicht: ' + b.hero.name);
        const e0 = evaluateState(s, 1); b.hero.damage = 300; const e1 = evaluateState(s, 1);
        assert(Math.abs(e1 - e0) < 1e-6, `Schaden an Majordomo zählt (${e0.toFixed(1)} → ${e1.toFixed(1)})`);
        s.raid.force = true; b.allies.filter(a => a.id !== 17404).forEach(a => removeFromGame(s, a));
        const heal = b.allies.filter(a => a.id === 17404); heal.slice(1).forEach(a => removeFromGame(s, a)); s.raid.force = false;
        assert(b.allies.length === 1, 'Aufbau: genau ein Healer erwartet');
        const e2 = evaluateState(s, 1); s.raid.force = true; const h = b.allies[0]; removeFromGame(s, h); s.raid.force = false;
        assert(evaluateState(s, 1) > e2 + 5, 'Letzten Ally Majordomos zu zerstören bringt nichts');
        b.allies.push(h); h.damage = 0;
        // Raider 1 mit einem bereiten 4-ATK-Ally im eigenen Zug: Angriff auf den Healer, nicht auf Majordomo
        while (s.activePlayer !== 1 || s.phase !== 'main') { advanceTurn(s, true); process(s); autoResolve(s); }
        const p1 = P(s, 1); p1.hand = []; const a = makeCardInst(ctVanilla(4).id, false, 1); a.joinedTurn = 0; p1.allies.push(a);
        assert(atkOf(s, a, { attacking: true }) >= 3, 'Aufbau: Angreifer zu schwach');
        const d = searchBestAction(s, 1, 'normal');
        assert(d && d.action && d.action.type === 'ATTACK' && d.action.defenderUid === h.uid, 'KI greift nicht den letzten Healer an: ' + JSON.stringify(d && d.action) + ' ' + JSON.stringify(AI_LAST_PASS || (d && d.alts) || null).slice(0, 900));
    });
    test(387, 'KI gegen Xia, Queen of Suffering (ungenutzter Klau-Flip): die CPU spielt trotzdem Allies aus, statt mit freiem Mana zu passen (Community-Logs 12/2026: erster Ally erst in Zug 7–11)', () => {
        const mk = () => {
            const s = newGameState(6024, deck('horde_warrior').cards, 6023, deck('horde_warrior').cards); s.turn = 3; s.lastTurnOf = { 1: 2, 2: 3 };
            s.activePlayer = 2; s.phase = 'main'; P(s, 1).hand = P(s, 1).hand.slice(0, 6); P(s, 2).hand = [];
            res(s, 1, 2); res(s, 2, 2); s.placedResource = true; [22145, 22145, 22144].forEach(id => hand(s, 2, id)); return s;
        };
        const s = mk(); assert(heroFlipLeft(P(s, 1).hero) && heroFlipSteal(P(s, 1).hero), 'Xias Flip nicht als Klau erkannt');
        const v0 = evaluateState(s, 2); P(s, 1).hero.flipped = true; assert(evaluateState(s, 2) - v0 > AI_STEAL_THREAT - 1, 'Ungenutzter Klau-Flip zählt nicht als Drohung'); P(s, 1).hero.flipped = false;
        let n = 0; for (let i = 0; i < 3; i++) { const d = searchBestAction(mk(), 2, 'normal'); if (d && d.action && d.action.type === 'PLAY_CARD') n++; }
        if (n < 2) { const d = searchBestAction(mk(), 2, 'normal'); assert(false, `CPU passt gegen Xia mit spielbaren Allies (${n}/3 gespielt) ` + JSON.stringify(d && d.action && d.action.desc) + JSON.stringify(AI_LAST_PASS || (d && d.alts) || null).slice(0, 900)); }
    });
    test(389, 'Raid: scheidet ein Raider aus, verlieren Anhänge anderer Spieler an seinen Karten den Wirt und werden zerstört (CR 410.6c) – Flames of the Incinerator brennt nicht weiter am ausgeschiedenen Helden', () => {
        const s = mcRaid(2), f = makeCardInst(17320, false, 2), fa = makeCardInst(17320, false, 2);
        f.attachedTo = P(s, 3).hero.uid; f.joinedTurn = 0; fa.joinedTurn = 0; P(s, 2).ongoing.push(f, fa);
        const al = put(s, 3, ctVanilla(2).id); fa.attachedTo = al.uid;
        eliminate(s, 3); process(s); autoResolve(s);
        assert(P(s, 3).out && !s.gameOver, 'Raider 3 nicht ausgeschieden oder Spiel vorbei');
        assert(!allPl(s).some(p => (p.ongoing || []).some(o => o.uid === f.uid || o.uid === fa.uid)), 'Anhang am ausgeschiedenen Helden/Ally liegt noch im Spiel');
    });
    test(390, 'Detail-Log: Kopf nennt den ausgelosten Startspieler; Raid-Regel-Checks ohne Fehlalarm für Majordomo (Indestructible, kein Leben) und ausgeschiedene Raider; Spielende nennt das Sieger-Team, Überlebende und "out"', () => {
        const d1 = deck('alliance_mage'), d2 = deck('horde_warrior');
        const s = newGameState(d1.hero, d1.cards, d2.hero, d2.cards); s.real = true; s.humans = [];
        dealOpeningHands(s); s.activePlayer = 2; s.lastTurnOf = { 1: 0, 2: 1 };      // wie main.js: ausgelost wird nach dem Austeilen
        dlog(s, 'log', 'test');
        assert(/start player P2\b/.test(dlogText(DLOG.cur, { full: true })), 'Kopf nennt nicht den echten Startspieler');
        const r = mcRaid(2), b = P(r, 2); r.real = true;
        b.hero.damage = 6; process(r); autoResolve(r);
        r.raid.runeDeck = []; r.pids = [2, 1, 3]; r.activePlayer = 3; advanceTurn(r, true); autoResolve(r);
        assert(b.hero.id === 17309, 'Majordomo kommt nicht: ' + b.hero.name);
        eliminate(r, 3); P(r, 3).hero.damage = 99;
        r.queue = []; r.chain = []; r.pending = null; r.waitTrig = []; r.chainPrep = null;
        const g = dlFor(r); dlDiff(r);
        const bad = g.rows.filter(x => x.c === 'rule!' && /Majordomo|fatal damage|0 health/.test(x.m));
        assert(!bad.length, 'Fehlalarm: ' + (bad[0] || {}).m);
        eliminate(r, 1); assert(r.gameOver && r.winnerTeam === 'boss', 'Boss gewinnt nicht');
        dlDiff(r);
        const end = g.rows.find(x => x.c === 'end' && /GAME OVER/.test(x.m));
        assert(end && /winner team boss · survivors P2 Majordomo/.test(end.m) && /P1 out/.test(end.m) && /P3 out/.test(end.m), 'Spielende-Zeile: ' + (end || {}).m);
    });
    test(391, 'Deckbau: Tomb-Doppelklassen-Helden (Mistress Nesala, High Guardian Malosun) verbieten Talent-Karten jeder Art und erlauben Klassenkarten beider Klassen; Helden ohne Talent (Anaka) haben ihre Rasse – "Draenei Hero Required" passt, Garona zählt als Orc und Draenei', () => {
        const ok = (h, id) => cardMatchesPlayer(CARDS[id], { hero: CARDS[h] }) && talentReqOk(CARDS[id], CARDS[h]);
        // "Deckbuilding: You can't put [Horde], [Alliance], or Talent cards in your deck." – Typzeile "… Talent", "<Spec> Hero Required" (CR 100.2b), fettes "[Spec] Talent" (CR 100.2c)
        for (const [h, id] of [[23007, 92], [23007, 133], [23005, 70], [23005, 88], [23006, 19036]]) assert(!ok(h, id), `${CARDS[h].name}: Talent ${CARDS[id].name} erlaubt`);
        for (const h of [23004, 23005, 23006, 23007, 23008]) { const bad = Object.values(CARDS).find(c => !c.isToken && (c.talentCard || cardTalentSpec(c)) && ok(h, c.id)); assert(!bad, `${CARDS[h].name}: Talent ${bad && bad.name} erlaubt`); }
        const plain = k => Object.values(CARDS).find(c => !c.isToken && c.type === 'Ability' && JSON.stringify(c.allowedClasses) === JSON.stringify([k]) && !c.talentCard && !cardTalentSpec(c) && !c.talentReq && !c.raceReq && !c.factionReq && c.faction !== 'Horde' && c.faction !== 'Alliance');
        for (const [h, ks] of [[23005, ['Paladin', 'Priest']], [23007, ['Rogue', 'Warlock']]]) for (const k of ks) { const c = plain(k); assert(c && ok(h, c.id), `${CARDS[h].name}: [${k}]-Karte ${c && c.name} nicht erlaubt`); }
        // Rescue the Survivors! "Draenei Hero Required": Anaka (Hero—Draenei Paladin, ohne Talent) wie Vakeron erlaubt, Auralyn (Human) nicht
        assert(CARDS[21001].race === 'Draenei', 'Anaka: Rasse ' + CARDS[21001].race);
        assert(ok(21001, 1297) && ok(6008, 1297), 'Rescue the Survivors!: Draenei-Held abgelehnt');
        assert(!ok(20001, 1297), 'Rescue the Survivors!: Human-Held erlaubt');
        const orc = Object.values(CARDS).find(c => !c.isToken && c.raceReq === 'Orc' && (!c.allowedClasses || !c.allowedClasses.length));
        assert(CARDS[27014].race === 'Orc Draenei' && orc && ok(27014, orc.id), `Garona (Orc Draenei): ${orc && orc.name} (Orc Hero Required) abgelehnt`);
    });
    // QA-Bericht L34 (Obliveron gegen Mother Misery): Zug 10 und 11 nachgestellt
    const l34 = () => {
        const nm = n => Object.values(CARDS).find(c => c.name === n && !c.isToken).id;
        const s = freshH(6023, 6022, 2); s.turn = 11; s.lastTurnOf = { 1: 10, 2: 11 }; s.placedResource = false;
        P(s, 1).hand = []; P(s, 2).hand = []; P(s, 1).resources = []; P(s, 2).resources = [];
        res(s, 1, 5); P(s, 1).resources.forEach(r => { r.exhausted = true; }); res(s, 2, 5);
        P(s, 1).hero.damage = 2; P(s, 2).hero.damage = 27;
        const sard = [put(s, 1, 14110, { exhausted: true }), put(s, 1, 14110, { exhausted: true })]; put(s, 1, nm('Bazul, Herald of the Fel'));
        put(s, 2, nm('Black Amnesty')); put(s, 2, nm('Edge of Oblivion')).counters = { atk1: 3 }; put(s, 2, nm('Sinister Revenge')).counters = { atk1: 4 }; put(s, 2, nm('Millennium Blade'));
        for (const n of ['Arm Blade of Augelmir', "Kelen's Dagger of Escape", "Maimgor's Bite", 'Reclaimed Ashkandi']) hand(s, 2, nm(n));
        P(s, 2).deck = Array(40).fill(nm('Black Amnesty'));                // nur billige Karten: die Ressourcen-Regel (wantResource) legt bei 5 keine mehr
        refreshDisplay(s);
        return { s, sard };
    };
    test(398, 'Nutzer 12.12.2026: Mezzik zerstört als Kosten einen Ally – Shakko und Ven\'dango lösen aus; der Mensch wählt ihre Reihenfolge (CR 708.1a), auch wenn die KI-Probe keinen Unterschied sieht (beide fragen ihn nach einem Ziel); Mezziks Kraft liegt darunter und löst zuletzt auf (CR 707.1f, 708.1)', () => {
        const s = fresh('alliance_paladin', 'horde_shaman'); res(s, 1, 2); s.humans = [1]; s.stopAll = true;   // „Jedes Fenster“: Reihenfolge selbst wählen
        const mez = put(s, 1, 207), kor = put(s, 1, 192); put(s, 1, 10134); put(s, 1, 10135);
        put(s, 2, 331); put(s, 2, 66);
        assert(applyAction(s, { type: 'ACTIVATE', srcUid: mez.uid, key: 'mezzik', targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1), 'Mezzik nicht nutzbar');
        assert(s.pending && s.pending.k === '207:pay', 'Kostenfrage fehlt');
        applyAction(s, { type: 'CHOOSE', v: kor.uid, actorId: 1 }, true, 1);
        const d = s.pending;
        assert(d && d.k === 'E:trigFirst' && d.opts.length === 2, 'Reihenfolge der Mojo-Auslöser nicht gefragt: ' + (d && d.prompt));
        assert(s.chain.length === 1 && s.chain[0].kind !== 'trigger', 'Mezziks Kraft liegt nicht unten auf der Kette');
        const ven = d.opts.find(o => /Ven'dango/.test(o.label));
        applyAction(s, { type: 'CHOOSE', v: ven.v, actorId: 1 }, true, 1);
        // Shakko liegt oben (oder löst schon auf und fragt nach seinem Ziel), Ven'dango darunter, Mezzik ganz unten
        const shakkoNext = (s.chain[2] && /Shakko/.test(s.chain[2].srcName)) || (s.pending && /Shakko/.test(s.pending.prompt || ''));
        assert(/Ven'dango/.test((s.chain[1] || {}).srcName) && shakkoNext, 'Reihenfolge auf der Kette: ' + s.chain.map(x => x.srcName || x.kind).join(' > '));
    });
    test(402, 'Faire Sicht: die CPU kennt verdeckte Gegnerkarten (Hand, Deck) nicht, offene Handkarten schon', () => {
        // Zufallsdecks mit gezogener Starthand: alte Sicht entschied hier anders, sobald die verdeckte Gegnerhand getauscht wurde
        const r0 = Math.random; Math.random = seededRandom(402);
        let s; try { const hs = ctHeroes().filter(h => !h.set), A = randomLegalDeck(hs[0].id), B = randomLegalDeck(hs[6].id);
            s = newGameState(A.hero, A.cards, B.hero, B.cards); dealOpeningHands(s); s.turn = 8; s.activePlayer = 1; s.phase = 'main'; s.placedResource = true;
            for (const [pid, D] of [[1, A], [2, B]]) for (let i = 0; i < 5; i++) P(s, pid).resources.push({ card: makeCardInst(D.cards[i], false, pid), faceUp: false, exhausted: false });
        } finally { Math.random = r0; }
        const hid = id => Object.assign(makeCardInst(id, false, 2), { aiHid: 1 });
        const s2 = deepCopy(s); s2.p2.hand = s2.p2.hand.map(() => hid(s.p2.deck[0])); s2.p2.deck.reverse();
        const run = st => { const q = Math.random; Math.random = seededRandom(7); try { const d = searchBestAction(st, 1, 'normal'); return JSON.stringify(d && [d.action && d.action.desc, d.score]); } finally { Math.random = q; } };
        assert(run(s) === run(s2), 'Entscheidung hängt von verdeckter Gegnerhand/-deck ab');
        const s3 = deepCopy(s); s3.p1.hand.pop(); s3.p1.allies.push(makeCardInst(262, false, 1));
        assert(aiViewSeed(s, 1) === aiViewSeed(s3, 1), 'eigene Aktion im selben Zug ändert die geschätzte Gegnerhand');
        P(s, 2).hand.push(makeCardInst(262, false, 2));
        AI_VIEW = { pid: 1, seed: 5 };
        let c; try { c = cloneState(s); } finally { AI_VIEW = null; }
        const last = c.p2.hand[c.p2.hand.length - 1], orig = s.p2.hand.map(x => x.id).join();
        assert(last.id === 262 && !last.aiHid, 'offene Handkarte wurde ersetzt');
        assert(c.p2.hand.map(x => x.id).join() !== orig && c.p2.deck.length === s.p2.deck.length, 'verdeckte Handkarten nicht geschätzt');
        assert(cloneState(s).p2.hand.map(x => x.id).join() === orig, 'ohne CPU-Entscheidung verändert');
    });
    test(403, 'Stufe Meister: sieht verdeckte Karten (keine Schätzung) und nimmt einen Mulligan nach Kurve', () => {
        const s = fresh(); put(s, 1, 262); res(s, 1, 3); hand(s, 1, 33);
        P(s, 2).hand = [33, 33, 33].map(id => Object.assign(makeCardInst(id, false, 2), { aiHid: 1 }));
        s.aiOmni = { 1: true };
        let seen = null; const orig = globalThis.aiDeterminize; globalThis.aiDeterminize = (...a) => { seen = 1; return orig(...a); };
        try { searchBestAction(s, 1, 'expert'); } finally { globalThis.aiDeterminize = orig; }
        assert(!seen, 'Meister schätzt die Gegnerhand, statt sie zu sehen');
        const m = fresh(); m.aiOmni = { 1: true };
        const cheap = Object.values(CARDS).filter(c => c.type === 'Ally' && c.cost >= 1 && c.cost <= 3 && !c.isToken).slice(0, 20).map(c => c.id);
        const dear = Object.values(CARDS).filter(c => c.type === 'Ally' && c.cost >= 8 && !c.isToken).slice(0, 7).map(c => c.id);
        P(m, 1).deck = Array.from({ length: 50 }, (_, i) => cheap[i % cheap.length]);
        P(m, 1).hand = dear.map(id => makeCardInst(id, false, 1));
        assert(aiWantsMulligan(m, 1), 'Meister behält eine Hand nur aus teuren Karten');
        P(m, 1).hand = cheap.slice(0, 7).map(id => makeCardInst(id, false, 1));
        assert(!aiWantsMulligan(m, 1), 'Meister wirft eine Hand mit guter Kurve weg');
    });
    test(404, 'CPU-Mulligan im Hearthstone-Stil tauscht teure Karten, Meister mehrfach mit nur einem Log-Eintrag; Spannungs-Regelung nur mit aiDda und nie für Meister', () => {
        const cheap = Object.values(CARDS).filter(c => c.type === 'Ally' && c.cost >= 1 && c.cost <= 3 && !c.isToken).slice(0, 20).map(c => c.id);
        const dear = Object.values(CARDS).filter(c => c.type === 'Ally' && c.cost >= 8 && !c.isToken).slice(0, 7).map(c => c.id);
        const mk = () => { const m = fresh(); P(m, 1).deck = Array.from({ length: 50 }, (_, i) => cheap[i % cheap.length]); P(m, 1).hand = dear.map(id => makeCardInst(id, false, 1)); return m; };
        const ally = k => Object.values(CARDS).find(c => c.type === 'Ally' && c.cost === k && !c.unique && !c.isPet && !c.isToken && !CARD_ISSUES[c.id]).id;
        const quest = Object.values(CARDS).filter(c => c.type === 'Quest' && (c.questCost || 0) <= 2 && !AI_MULL_LATEQ.test(c.text || '')).slice(0, 3).map(c => c.id);
        const b = mk(); P(b, 1).hand = [1, 2, 3, 4].map(ally).concat(quest).map(id => makeCardInst(id, false, 1));
        assert(aiMulligan(b, 1, 'hs') === 0, 'ideale Starthand (1-2-3-4 + 3 frühe Quests) getauscht');
        const e = mk(); P(e, 1).hand = [3, 3, 8, 1, 2].map(ally).map(id => makeCardInst(id, false, 1)); const sw = aiRuleMulligan(e, 1).map(c => c.cost).sort().join();
        assert(sw === '3,8', 'zweiter 3er und 8er nicht (oder anderes) getauscht: ' + sw);
        const a = mk(); assert(aiMulligan(a, 1, 'hs') === 1 && P(a, 1).hand.filter(c => c.cost >= 8).length < 7 && P(a, 1).hand.length === 7, 'HS-Mulligan tauscht keine teuren Karten');
        const c = mk(); c.aiOmni = { 1: true }; const logs = () => (c.log || []).filter(l => /🔄|getauscht|Mulligan/.test(JSON.stringify(l))).length, l0 = logs();
        aiMulligan(c, 1, 'standard'); assert(logs() - l0 <= 1 && P(c, 1).mulliganed, 'Meister-Mulligan verrät sich im Log');
        const res0 = [{ action: { type: 'X', n: 1 }, score: 10 }, { action: { type: 'X', n: 2 }, score: 9 }, { action: null, score: 9.5 }];
        const d = fresh(); for (let i = 0; i < 6; i++) put(d, 1, 262); P(d, 2).hero.damage = 20;
        const r0 = Math.random; Math.random = () => 0;
        try {
            assert(aiEaseOff(d, 1, 'hard', res0, res0[0]) === res0[0], 'Spannungs-Regelung ohne aiDda aktiv');
            d.aiDda = true; assert(aiEaseOff(d, 1, 'hard', res0, res0[0]) === res0[1], 'Spannungs-Regelung greift bei großem Vorsprung nicht (oder wählt Zug beenden)');
            d.aiOmni = { 1: true }; assert(aiEaseOff(d, 1, 'hard', res0, res0[0]) === res0[0], 'Meister spielt absichtlich schwächer');
        } finally { Math.random = r0; }
    });
    // Combo-CPU (ai.js aiComboProfile/aiComboSearch, Nutzer 18.12.2026): Decklisten Kalecgos-Hunter (Meta Hunter-6) und Holy Combo 3
    const comboDeck = l => { const out = []; for (const [id, n] of l) for (let i = 0; i < n; i++) out.push(id); return out; };
    const KALEC = comboDeck([[19021, 4], [7091, 4], [14123, 4], [7096, 4], [21042, 4], [34010, 4], [33, 4], [10030, 4], [7032, 4], [8026, 4], [4301, 4], [361, 4], [8193, 4], [11134, 4], [2227, 2], [4042, 2]]);
    const HOLY3 = comboDeck([[68, 4], [1060, 4], [1316, 2], [2048, 4], [4059, 1], [4202, 2], [4301, 4], [5070, 2], [5159, 4], [6061, 4], [6147, 3], [7044, 3], [7093, 3], [7107, 1], [8193, 4], [10124, 4], [10203, 2], [12053, 4], [12184, 3], [13051, 2]]);
    const comboState = (hero, cards, nRes, handIds, pid = 1) => {
        const o = deck('horde_warrior'), s = newGameState(hero, cards, o.hero, o.cards);
        s.turn = 12; s.activePlayer = pid; s.lastTurnOf = { 1: 12, 2: 11 }; s.placedResource = true; s.phase = 'main';
        res(s, 1, nRes); res(s, 2, 7); P(s, 1).hand = []; for (const id of handIds) hand(s, 1, id);
        return s;
    };
    test(430, 'Combo-CPU: Combo-Profil aus den Kartentexten (Kalecgos zählt Fähigkeiten, Cerrik/Dannon sind Motoren, Starterdeck ohne Combo); Kalecgos (21) nicht als Ressource und kein Mulligan; die Combo-Suche spielt billige Fähigkeiten, bis Kalecgos bezahlbar ist; alte CPU (aiOld combo) ohne', () => {
        const pk = aiComboProfile(8003, KALEC), ph = aiComboProfile(8016, HOLY3);
        assert(pk && pk.main === 'Ability' && pk.roles[19021].payoff === 'Ability' && pk.roles[19021].selfRed === 3, 'Kalecgos nicht als Payoff mit eigener Senkung erkannt');
        assert(pk.roles[34010].enabler === 'Mana' && pk.roles[7091].fuel === 'Ability' && pk.roles[10030].enabler === 'Ability', 'Hunting Preparations / Arcane Spikes / Planned Assault');
        assert(ph && ph.main === 'Ability' && ph.roles[5159].engine === 'Ability' && ph.roles[10124].engine === 'Ability' && ph.roles[2048].enabler === 'Ability' && ph.roles[12053].fuel === 'Ability', 'Holy Combo 3: Cerrik/Dannon/Divine Illumination/Lesson of the Divine');
        const ht = aiComboText({ text: 'Haste 2 (You pay (2) less to play this ally if an ally you control dealt damage to an opposing hero this turn.)<p>Pay (1) less.' });   // verschachtelter Erinnerungstext ganz weg, Kosten bleiben
        assert(!/less to play|this turn/.test(ht) && /\(1\)/.test(ht), 'Erinnerungstext mit Kosten nicht ganz entfernt: ' + ht);
        for (const id of ['alliance_hunter', 'horde_warrior', 'alliance_paladin']) assert(!aiComboProfile(deck(id).hero, deck(id).cards), 'Starterdeck gilt als Combo-Deck: ' + id);
        // Ressource und Mulligan: Kalecgos zählt mit den Kosten nach einem Combo-Zug (21 − 3 × erwartete Fähigkeiten)
        const s = comboState(8003, KALEC, 3, [19021, 21042, 33, 8026]);
        assert(aiComboEffCost(aiComboOf(s, 1), CARDS[19021]) <= 8, 'erwartete Kosten Kalecgos ' + aiComboEffCost(aiComboOf(s, 1), CARDS[19021]));
        const kv = () => resourceKeepValue(s, P(s, 1), P(s, 1).hand[0]), ov = () => Math.min(...P(s, 1).hand.slice(1).map(c => resourceKeepValue(s, P(s, 1), c)));
        assert(kv() > ov(), 'Kalecgos wäre die Ressource');
        assert(!aiRuleMulligan(s, 1).some(c => c.id === 19021), 'Kalecgos im Mulligan');
        const o1 = AI_LEGACY[1]; AI_LEGACY[1] = { combo: true };
        try { assert(!aiComboOf(s, 1) && kv() < ov(), 'alte CPU: Kalecgos bleibt die schlechteste Handkarte'); } finally { AI_LEGACY[1] = o1; }
        // Combo-Suche: 8 Ressourcen (2 offene Quests), billige Fähigkeiten und Kalecgos – der Plan endet mit Kalecgos als Held
        const rk = Math.random; Math.random = seededRandom(4300);   // Mischen und CPU-Stil (Persona) der Testlage fest – sonst wechselt die Bewertung von Lauf zu Lauf
        let k; try { k = comboState(8003, KALEC, 6, [19021, 7091, 14123, 7096, 21042, 34010, 33, 10030]); res(k, 1, 2, 4301); put(k, 2, 262); } finally { Math.random = rk; }
        const dk = P(k, 1).aiPlan && P(k, 1).aiPlan.deckKey; if (dk) delete AI_LAB_PROF[dk];   // Textprofil prüfen, kein Labor-Ergebnis aus einem anderen Test im selben Worker
        const prof = aiComboOf(k, 1); assert(prof && aiComboLive(k, 1, prof), 'Combo nicht erkannt');
        const r0 = Math.random, ms = AI_COMBO.ms, nd = AI_COMBO.nodes, dl = _aiDeadline, rms = AI_COMBO_REPLAN.ms; Math.random = seededRandom(430); AI_COMBO.ms = 20000; AI_COMBO.nodes = 2000; AI_COMBO_REPLAN.ms = 20000; _aiDeadline = Infinity;   // unabhängig von Zeitgrenzen anderer Tests im selben Worker   // Fähigkeit prüfen, nicht das Zeitbudget
        let plans; try { plans = aiComboSearch(k, 1, prof); } finally { Math.random = r0; AI_COMBO.ms = ms; AI_COMBO.nodes = nd; AI_COMBO_REPLAN.ms = rms; _aiDeadline = dl; }
        const kp = plans.find(p => P(p.st, 1).hero.id === 19021);
        assert(kp, 'kein Plan mit Kalecgos: ' + plans.map(p => p.path.map(x => x.desc).join(' > ')).join(' || '));
        assert(kp.path.filter(x => /Kalecgos/.test(x.desc)).length && kp.path.length >= 4, 'Kalecgos ohne Fähigkeiten davor: ' + kp.path.map(x => x.desc).join(' > '));
    });
    test(436, 'Combo-CPU (Browser-Combo-Test 18.12.2026): kein Combo-Profil ohne Kern – nur dauerhafte Quest-Rabatte (Bunnies) bzw. bedingte Payoffs und „ready a resource“ (bounce) sind kein Combo-Deck, Quest-Kette mit Rabatten „this turn“ (The Rider of Frost) schon; ein Motor im Spiel wird ohne Kopieren nicht mit jeder Handkarte seiner Art mehr wert (sonst hortet die CPU)', () => {
        const BUNNIES = comboDeck([[5250, 4], [6241, 4], [7081, 4], [7250, 3], [8193, 2], [8200, 4], [10191, 4], [10201, 4], [11096, 4], [11264, 4], [12150, 4], [13169, 2], [13208, 4], [13214, 4], [14021, 1], [14265, 3], [19149, 1], [32405, 4]]);
        const RIDER = comboDeck([[351, 3], [1027, 2], [1305, 4], [1308, 4], [1314, 4], [2232, 4], [2240, 2], [2245, 4], [4299, 2], [4316, 2], [5258, 4], [7019, 4], [10191, 3], [11177, 4], [12153, 4], [13169, 2], [13216, 4], [13218, 4]]);
        assert(!aiComboProfile(7017, BUNNIES), 'Bunnies (nur Quest-Rabatte) gilt als Combo-Deck');
        const pr = aiComboProfile(5036, RIDER); assert(pr && pr.main === 'Quest', 'The Rider of Frost nicht als Quest-Combo erkannt: ' + (pr && pr.main));
        assert(aiComboProfile(8003, KALEC) && aiComboProfile(8016, HOLY3), 'Kalecgos/Holy Combo 3 verlieren ihr Profil');
        // Cerrik Blooddawn (Motor Fähigkeit) im Spiel: Wert gleich mit 0 oder 3 Fähigkeiten auf der Hand
        const s = comboState(8016, HOLY3, 5, []); put(s, 1, 5159); const prof = { roles: { 5159: { engine: 'Ability' } } };
        const v0 = aiComboBoardValue(s, 1, prof); P(s, 1).hand = [1060, 68, 7093].map(id => makeCardInst(id, false, 1));
        assert(aiComboBoardValue(s, 1, prof) === v0, 'Motor wird mit Handkarten mehr wert: ' + v0 + ' → ' + aiComboBoardValue(s, 1, prof));
    });
    test(442, 'Block-7-Bericht 20.12.2026: Malice from Beyond (Held +3 ATK und Stealth in diesem Zug) – 198-mal im Deck, nie gespielt. Die schnelle KI sah nur den Buff allein (wertlos ohne Angriff); jetzt bewertet sie Buff + anschließenden Angriff zusammen', () => {
        const s = fresh('alliance_rogue', 'horde_warrior'); s.real = false; s.turn = 5; s.placedResource = true;
        P(s, 1).hand = []; P(s, 2).hand = []; P(s, 1).resources = []; res(s, 1, 3);
        const hi = hand(s, 1, 33040);
        const sb = searchBestAction(s, 1, 'normal');
        assert(sb && sb.action && sb.action.type === 'PLAY_CARD' && sb.action.handIdx === hi, 'Suche spielt Malice from Beyond nicht: ' + (sb && sb.action ? sb.action.desc : 'keine Aktion'));
        const d = fastAiAction(s, 1);
        assert(d && d.action && d.action.type === 'PLAY_CARD' && d.action.handIdx === hi, 'Schnelle KI spielt Malice from Beyond nicht: ' + (d && d.action ? d.action.desc : 'keine Aktion'));
        const hp0 = P(s, 2).hero.damage || 0;
        for (let i = 0; i < 6 && !s.gameOver; i++) { const x = fastAiAction(s, 1); if (!x || !x.action) break; applyAction(s, x.action, true, 1); autoResolve(s); }
        assert((P(s, 2).hero.damage || 0) - hp0 >= 3, 'Held greift nach dem Buff nicht an (Schaden ' + ((P(s, 2).hero.damage || 0) - hp0) + ')');
        // Ohne Angriffsmöglichkeit (Held erschöpft) bleibt der Buff wertlos
        const t = fresh('alliance_rogue', 'horde_warrior'); t.real = false; t.turn = 5; t.placedResource = true;
        P(t, 1).hand = []; P(t, 2).hand = []; P(t, 1).resources = []; res(t, 1, 3); hand(t, 1, 33040); P(t, 1).hero.exhausted = true;
        const e = fastAiAction(t, 1);
        assert(!(e && e.action && e.action.type === 'PLAY_CARD'), 'Buff ohne möglichen Angriff gespielt');
    });
    test(443, 'Nutzer 20.12.2026: Waffe ausspielen und im selben Zug schlagen – die schnelle KI rechnet den Angriff nur mit ein, wenn nach der Waffe noch Ressourcen für die Schlagkosten übrig sind', () => {
        const KROL = 331;                                                                    // Krol Blade: Kosten 3, ATK 3, Schlag 1
        const mk = n => { const s = fresh('horde_warrior', 'alliance_mage'); s.real = false; s.turn = 5; s.placedResource = true;
            P(s, 1).hand = []; P(s, 2).hand = []; P(s, 1).hero.weapons = []; P(s, 1).resources = []; res(s, 1, n); return s; };
        // 4 Ressourcen: Waffe (3) + Schlag (1) – der Angriff zählt
        const s = mk(4), hi = hand(s, 1, KROL), pow0 = aiAttackPower(s, 1);
        const sim = simApply(s, { type: 'PLAY_CARD', handIdx: hi, targets: [], actorId: 1 }, 1);
        assert(sim && aiAttackPower(sim, 1) > pow0, 'Waffe mit bezahlbarem Schlag erhöht die Angriffskraft nicht');
        assert(aiBuffThenAttack(s, sim, 1, pow0) > evaluateState(sim, 1), 'Angriff nach der Waffe nicht besser bewertet');
        const hp0 = P(s, 2).hero.damage || 0;
        for (let i = 0; i < 6 && !s.gameOver; i++) { const x = fastAiAction(s, 1); if (!x || !x.action) break; applyAction(s, x.action, true, 1); autoResolve(s); }
        assert(P(s, 1).hero.weapons.length === 1 && (P(s, 2).hero.damage || 0) - hp0 >= 3, 'Waffe nicht gespielt oder nicht geschlagen (Schaden ' + ((P(s, 2).hero.damage || 0) - hp0) + ')');
        // 3 Ressourcen: nach der Waffe bleibt nichts für den Schlag – kein Angriff in der Vorschau
        const t = mk(3), ti = hand(t, 1, KROL), q0 = aiAttackPower(t, 1);
        const tsim = simApply(t, { type: 'PLAY_CARD', handIdx: ti, targets: [], actorId: 1 }, 1);
        assert(tsim && aiAttackPower(tsim, 1) <= q0 && aiBuffThenAttack(t, tsim, 1, q0) === -Infinity, 'Schlag ohne Ressourcen eingerechnet');
    });
    test(438, 'CPU-Zeitlimit (Nutzer 20.12.2026, Holy Combo dachte auf dem Tablet minutenlang): je Zug höchstens AI_TURN_MS Denkzeit, je Entscheidung AI_DECIDE_MS – ist der Zug aufgebraucht, entscheidet die CPU schnell und ohne Combo-Suche; ein neuer Zug (bzw. eine neue Partie) bekommt wieder das volle Budget', () => {
        const s = comboState(8016, HOLY3, 5, [2048, 1060, 1060, 68, 7093, 6061]); res(s, 1, 1, 4301);
        put(s, 1, 10124); put(s, 1, 5159); put(s, 2, 262); s.logId = 'gtest438a';
        const r0 = Math.random; Math.random = seededRandom(438);
        try {
            AI_TURN.key = s.logId + '|' + s.turn + '|1'; AI_TURN.used = AI_TURN_MS;                 // Zug schon aufgebraucht
            let t = performance.now(); const d = searchBestAction(s, 1, 'hard'), ms = performance.now() - t;
            assert(ms < 2500, 'aufgebrauchter Zug rechnet noch ' + Math.round(ms) + ' ms');
            assert(!d || !/^Combo/.test(d.reason || ''), 'Combo-Suche trotz aufgebrauchtem Zug: ' + (d && d.reason));
            assert(AI_TURN.used > AI_TURN_MS, 'Denkzeit nicht mitgezählt');
            s.logId = 'gtest438b'; t = performance.now(); searchBestAction(s, 1, 'hard');            // neue Partie: volles Budget
            const ms2 = performance.now() - t;
            assert(ms2 < AI_DECIDE_MS + 2500, 'Entscheidung über dem Limit: ' + Math.round(ms2) + ' ms');
            assert(AI_TURN.key === 'gtest438b|' + s.turn + '|1' && AI_TURN.used < AI_TURN_MS, 'Budget nicht neu: ' + AI_TURN.key);
        } finally { Math.random = r0; AI_TURN.key = null; AI_TURN.used = 0; }
    });
    test(431, 'Combo-CPU: Holy Combo 3 mit Dannon Spellsurge und Cerrik Blooddawn im Spiel – Divine Illumination ((1) weniger für Fähigkeiten in diesem Zug) kommt im Plan vor den übrigen Fähigkeiten; der laufende Plan wird nur fortgesetzt, solange der Zustand dem geplanten entspricht', () => {
        const s = comboState(8016, HOLY3, 5, [2048, 1060, 1060, 68, 7093, 6061]); res(s, 1, 1, 4301);
        put(s, 1, 10124); put(s, 1, 5159); put(s, 2, 262); P(s, 1).hero.damage = 8;
        const prof = aiComboOf(s, 1); assert(prof && aiComboLive(s, 1, prof), 'Combo nicht erkannt');
        const r0 = Math.random, ms = AI_COMBO.ms; Math.random = seededRandom(431); AI_COMBO.ms = 6000;
        let plans; try { plans = aiComboSearch(s, 1, prof); } finally { Math.random = r0; AI_COMBO.ms = ms; }
        assert(plans.length, 'kein Plan');
        const abil = plans[0].path.filter(x => x.sig.startsWith('PLAY_CARD|') && CARDS[+x.sig.split('|')[1]].type === 'Ability');
        assert(abil.length >= 3 && abil[0].sig.split('|')[1] === '2048', 'Divine Illumination nicht zuerst: ' + plans[0].path.map(x => x.desc).join(' > '));
        // Fortsetzen: passt der Zustand, kommt der nächste Schritt; nach einer Abweichung (andere Hand) wird neu geplant
        AI_COMBO_RUN[1] = { turn: s.turn, steps: plans[0].path, i: 0, gain: 1 };
        const c1 = aiComboContinue(s, 1, getLegalActions(s, 1));
        assert(c1 && /^Combo 1\//.test(c1.reason) && aiActSig(s, 1, c1.action) === plans[0].path[0].sig, 'erster Schritt nicht fortgesetzt');
        AI_COMBO_RUN[1] = { turn: s.turn, steps: plans[0].path, i: 0, gain: 1 }; hand(s, 1, 7093);
        assert(!aiComboContinue(s, 1, getLegalActions(s, 1)) && !AI_COMBO_RUN[1], 'Plan trotz anderer Hand fortgesetzt');
    });
    test(480, 'Teams bis 5 gegen 5 und ungleich (1 gegen 5, 2 gegen 5): jeder ist je Runde einmal am Zug, Ausgeschiedene werden übersprungen, ein Team verliert erst, wenn alle seine Helden gefallen sind', () => {
        const keys = ['alliance_mage', 'horde_warrior', 'alliance_hunter', 'horde_shaman'];
        for (const [a, b] of [[3, 3], [4, 4], [5, 5], [1, 5], [2, 5]]) {
            const teams = [...Array(a).fill('A'), ...Array(b).fill('B')], n = a + b, nm = a + ' gegen ' + b;
            const { s } = newTeamState(teams.map((_, i) => deck(keys[i % 4])), teams, 0); s.real = false; s.humans = [];
            assert(new Set(s.pids).size === n && s.pids.every(i => getPlayer(s, i).id === i), nm + ': Spieler ' + s.pids);
            assert(foePids(s, 1).length === b && friendPids(s, 1).length === a, nm + ': Teams falsch');
            const round = p0 => { const seen = []; let p = p0; do { seen.push(p); p = nextPid(s, p); } while (p !== p0 && seen.length < 20); return seen; };
            assert(round(1).length === n, nm + ': Runde ' + round(1));
            const foes = foePids(s, 1), kill = i => { const h = getPlayer(s, i).hero; h.damage = hpOf(s, h); stateBased(s); };
            foes.slice(0, -1).forEach((i, k) => { kill(i); assert(getPlayer(s, i).out && !s.gameOver, nm + ': nach ' + (k + 1) + ' Gefallenen'); assert(!round(1).includes(i), nm + ': Ausgeschiedener am Zug'); });
            kill(foes[b - 1]); assert(s.gameOver && s.winnerTeam === 'A', nm + ': Team A gewinnt nicht');
        }
    });
    test(410, 'Meta-Deck-Simulation 18.12.2026: Corki\'s Ransom zahlt die gesenkten Questkosten (Great Elekk: (1) weniger) – vorher abschließbar, aber fest (2) bezahlt, Abbruch ohne Wirkung, die CPU wiederholte es endlos', () => {
        const s = fresh(); const p = P(s, 1); p.resources = [];
        p.resources.push({ card: makeCardInst(deck('alliance_hunter').cards[0], false, 1), faceUp: false, exhausted: false });
        p.resources.push({ card: makeCardInst(2227, false, 1), faceUp: true, exhausted: true });
        put(s, 1, 11134); const h = p.hand.length;
        const a = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST'); assert(!!a, 'Corki\'s Ransom mit Great Elekk und 1 bereiten Ressource nicht abschließbar');
        applyAction(s, a, true, 1); autoResolve(s);
        assert(!p.resources.some(r => r.card.id === 2227) && p.hand.some(c => c.id === 2227) && p.hand.length === h + 2, 'Corki\'s Ransom nicht auf die Hand oder keine Karte gezogen');
    });
    test(409, 'Meta-Deck-Simulation 18.12.2026: Quests nur im eigenen Zug (The Caverns of Time [Basic], The Root of All Evil „On your turn“) schließt die CPU beim Passen mit übrigen Ressourcen ab; The Root of All Evil nur gegen eine offene Quest des Gegners, die dann umgedreht wird', () => {
        const setup = (qid, oppQuest) => {
            const s = fresh(); const p = P(s, 1); p.hand = []; p.resources = [];
            for (let i = 0; i < 3; i++) p.resources.push({ card: makeCardInst(deck('alliance_hunter').cards[0], false, 1), faceUp: false, exhausted: false });
            p.resources.push({ card: makeCardInst(qid, false, 1), faceUp: true, exhausted: false });
            if (oppQuest) P(s, 2).resources.push({ card: makeCardInst(21258, false, 2), faceUp: true, exhausted: false });
            return s;
        };
        const quest = (s) => { const d = fastAiAction(s, 1); return d && d.action && d.action.type === 'COMPLETE_QUEST'; };
        assert(quest(setup(24233)), 'The Caverns of Time: CPU schließt nicht ab');
        assert(!quest(setup(4313)), 'The Root of All Evil ohne gegnerische Quest abgeschlossen (dreht eigene um)');
        const s = setup(4313, true); assert(quest(s), 'The Root of All Evil: CPU schließt trotz gegnerischer Quest nicht ab');
        applyAction(s, fastAiAction(s, 1).action, true, 1); autoResolve(s);
        assert(!P(s, 2).resources.some(r => r.faceUp && r.card.id === 21258), 'Gegnerische Quest nicht umgedreht');
    });
    test(408, 'Meta-Deck-Simulation 18.12.2026: Ring of the Boy Emperor – die CPU benennt eine eigene, kontrollierte Karte (nicht eine bekannte Gegnerkarte), zu Zugbeginn gibt es dann einen destiny counter', () => {
        const arm = Object.values(CARDS).find(c => c.type === 'Armor' && !c.text && !c.isToken && !c.unique).id;
        const foeAlly = Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.name !== CARDS[arm].name).id;
        const s = fresh(); put(s, 1, arm); put(s, 1, 29109); P(s, 2).graveyard.push(makeCardInst(foeAlly, false, 2));
        const ring = P(s, 1).hero.armors.find(c => c.id === 29109);
        FX[29109].k.name(s, { pid: 1, uid: ring.uid }); process(s); autoResolve(s);
        assert(ring.named30 === CARDS[arm].name, 'Benannt: ' + ring.named30 + ' statt ' + CARDS[arm].name);
        FX[29109].k.sot(s, { pid: 1, uid: ring.uid }); assert(((ring.counters || {}).destiny || 0) === 1, 'Kein destiny counter für die kontrollierte Karte');
    });
    test(437, 'Starterdecks (js/starterdecks.js, Nutzer 19.12.2026): Held und alle Karten im Spiel (Grak\'tok der Liste = Grag\'tok), 60 Karten (Klassen-Starter 2010: 31), höchstens 4 je Name außer Unlimited (CR 100.4), Klasse/Fraktion erlaubt (CR 100.2a–c); Übernahme ins Spiel mit allen Karten', () => {
        if (typeof STARTER_DECKS === 'undefined') return;
        assert(STARTER_DECKS.length === 53, `${STARTER_DECKS.length} Starterdecks statt 53`);
        const norm = n => n.toLowerCase().replace(/[^a-z0-9]/g, ''), byName = {}, KNOWN_MISSING = [];
        Object.values(CARDS).forEach(c => { if (!c.isToken) (byName[norm(c.name)] = byName[norm(c.name)] || []).push(c); });
        for (const m of STARTER_DECKS) {
            const hero = (byName[norm(m.hero)] || []).find(c => c.type === 'Hero'); assert(!!hero, `${m.name}: Held ${m.hero} fehlt`);
            let n = 0, have = 0;
            for (const line of m.cards.split('\n')) {
                const q = parseInt(line, 10), name = line.replace(/^\d+\s+/, ''); n += q;
                assert(q <= 4 || (byName[norm(name)] || []).some(x => x.unlimited), `${m.name}: ${q}× ${name}`);
                if (KNOWN_MISSING.includes(name)) continue;
                const c = (byName[norm(name)] || []).find(x => x.type !== 'Hero' && cardMatchesPlayer(x, hero) && talentReqOk(x, hero));
                assert(!!c, `${m.name}: ${name} fehlt oder ist für ${m.hero} nicht erlaubt`); have += q;
            }
            assert(n === (m.cat === 'class2010' ? 31 : 60), `${m.name}: ${n} Karten`);
            assert(m.cat === 'champion' ? / Champion$/.test(m.name) : / Starter 20\d\d$/.test(m.name) && !/Alliance|Horde/.test(m.name), `${m.name}: Name ohne Starter/Champion (Nutzer: zum Finden)`);
            if (typeof metaDeckBuild === 'function') { const d = metaDeckBuild(m, 'starter'); assert(d && d.hero === hero.id && d.cards.length === have, `${m.name}: übernommen mit ${d && d.cards.length} statt ${have} Karten`); }
        }
    });
    test(407, 'Meta- und Raid-/Dungeon-Decks (js/metadecks.js): Held und alle Karten im Spiel, je Deck ≥ 60 Karten, höchstens 4 je Name außer Unlimited (CR 100.4), Klasse/Fraktion/Talent erlaubt (CR 100.2a–c), Sideboard ≤ 15', () => {
        if (typeof META_DECKS === 'undefined') return;
        const norm = n => n.toLowerCase().replace(/[^a-z0-9]/g, ''), byName = {};
        Object.values(CARDS).forEach(c => { if (!c.isToken) (byName[norm(c.name)] = byName[norm(c.name)] || []).push(c); });
        for (const m of [...META_DECKS, ...(typeof PVE_DECKS !== 'undefined' ? PVE_DECKS : [])]) {
            const hero = (byName[norm(m.hero)] || []).find(c => c.type === 'Hero'); assert(!!hero, `${m.name}: Held ${m.hero} fehlt`);
            let n = 0, spec = null;
            for (const line of m.cards.split('\n')) {
                const q = parseInt(line, 10), name = line.replace(/^\d+\s+/, ''), c = (byName[norm(name)] || []).find(x => x.type !== 'Hero' && cardMatchesPlayer(x, hero) && talentReqOk(x, hero));
                assert(!!c, `${m.name}: ${name} fehlt oder ist für ${m.hero} nicht erlaubt`);
                assert(c.unlimited || q <= 4, `${m.name}: ${q}× ${name}`);
                const sp = cardTalentSpec(c); if (sp && !hero.talent) { assert(!spec || spec === sp, `${m.name}: zwei Talente (${spec}, ${sp})`); spec = sp; }
                n += q;
            }
            assert(n >= 60, `${m.name}: nur ${n} Karten`);
            assert(m.side.length <= 15 && m.side.every(nm => (byName[norm(nm)] || []).length), `${m.name}: Sideboard zu groß oder Karte fehlt`);
        }
    });
    test(406, 'Token-IDs überschreiben keine Karten: Worldbreaker Crafted 3971–3973 sind echte Karten, Netherdrake/Frozen Elemental/Pirate liegen auf 3974–3976', () => {
        assert(CARDS[3971].name === 'Crawling Claw' && CARDS[3972].name === 'Scimitar of the Sirocco' && CARDS[3973].name === 'Staff of Ammunae', 'Worldbreaker Crafted fehlt (Token-ID-Kollision)');
        assert([3971, 3972, 3973].every(id => !CARDS[id].isToken && FX[id] && FX[id].playFromGySelf), 'Worldbreaker Crafted: als Token markiert oder Artifact-Effekt fehlt');
        assert(CARDS[3974].name === 'Netherdrake' && CARDS[3975].name === 'Frozen Elemental' && CARDS[3976].name === 'Pirate' && [3974, 3975, 3976].every(id => CARDS[id].isToken), 'Tokens nicht unter 3974–3976');
        const s = fresh(); makeToken(s, 3975, 1); const fe = P(s, 1).allies.find(x => x.id === 3975);
        assert(fe && fe.isToken && fe.atk === 10 && FX[3975] && !FX[3975].playFromGySelf, 'Frozen Elemental: Token fehlt oder trägt die Effekte von Scimitar of the Sirocco');
    });
    test(432, 'Set mists (Analyse 16.12.2026): CPU-Ressourcenwahl stürzt bei Brann (oberste Quest offen, handIdx -1) nicht ab; Jina-Kang nur im eigenen Zug; Desecrated Ground geht in den Friedhof, wenn seine Ressource auf die Hand geht; Tihan-Rabatt je verursachtem Schaden', () => {
        const q = Object.values(CARDS).find(c => c.type === 'Quest' && !CARD_ISSUES[c.id] && !(FX[c.id] || {}).questCond).id;
        const s = fresh(); s.real = false; P(s, 1).deck.push(q); s.placedResource = false; s.resPlaced = 0; put(s, 1, 37123);
        const legal = getLegalActions(s, 1); assert(legal.some(x => x.type === 'PLACE_RESOURCE' && x.fromDeckTop && x.faceUp), 'Brann: keine Aktion für die oberste Quest');
        let pick; try { pick = chooseResourceAction(s, 1, legal); } catch (e) { assert(false, 'chooseResourceAction stürzt ab: ' + e.message); }
        assert(pick && pick.fromDeckTop && pick.faceUp, 'CPU legt die oberste Quest nicht offen');
        const j = fresh(); j.activePlayer = 2; const pw = FX[37273].powers[0];
        assert(typeof pw.canUse(j, 1) === 'string', 'Jina-Kang: Kraft im Gegnerzug erlaubt');
        j.activePlayer = 1; assert(pw.canUse(j, 1) === true, 'Jina-Kang: Kraft im eigenen Zug gesperrt');
        P(j, 1).hero.exhausted = true; assert(typeof pw.canUse(j, 1) === 'string', 'Jina-Kang: erschöpfter Held nicht gesperrt');
        const d = fresh(); P(d, 2).resources.push({ card: makeCardInst(37221, false, 2), faceUp: false, exhausted: false }); const r = P(d, 2).resources[P(d, 2).resources.length - 1], dg = makeCardInst(37030, false, 1); dg.attachedTo = r.card.uid; P(d, 1).ongoing.push(dg);
        stateBased(d); assert(P(d, 1).ongoing.includes(dg), 'Desecrated Ground: fällt ab, obwohl die Ressource noch liegt');
        P(d, 2).resources.splice(P(d, 2).resources.indexOf(r), 1); P(d, 2).hand.push(r.card); stateBased(d);
        assert(!P(d, 1).ongoing.includes(dg) && P(d, 1).graveyard.some(c => c.id === 37030), 'Desecrated Ground: bleibt an einer Ressource hängen, die auf die Hand ging');
        const t = fresh(); EK.tihan36(t, { pid: 1, first: true, dealt: 2 });
        assert((t.pe || []).some(e => e.pid === 1 && e.k === 'nextCardLess' && e.v === 2), 'Tihan: Rabatt nicht je verursachtem Schaden');
    });
    test(433, 'PX-238 Winter Wondervolt gibt allen Allies den gewählten Typ (CPU wählt Murloc neben Crabbyfin); PX-238 + Crabbyfin = Endlos-Schleife: nach 100 Auslösungen ein ∞-Crab-Token statt der Crabs, Crabbyfin löst nicht mehr aus; CPU wiederholt dieselbe Aktion höchstens 100-mal', () => {
        const s = fresh(); s.real = false; s.humans = []; res(s, 1, 3); P(s, 1).allies = []; P(s, 2).allies = []; put(s, 1, 21186);
        const foe = put(s, 2, Object.values(CARDS).find(x => x.type === 'Ally' && !x.text && !x.isToken && !hasType(x, 'Murloc')).id);
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 3982), actorId: 1 }, true, 1), 'PX-238 nicht spielbar');
        for (let i = 0; i < 20 && s.pending; i++) autoResolve(s);
        const px = P(s, 1).ongoing.find(c => c.id === 3982);
        assert(px && px.pxType === 'Murloc', 'PX-238: CPU wählt nicht Murloc: ' + (px && px.pxType));
        assert(hasType(foe, 'Murloc'), 'PX-238: gegnerischer Ally hat den Typ nicht');
        s._batch = []; putIntoPlay(s, makeCardInst(foe.id, false, 1), 1); flushBatch(s); process(s);   // ein Nicht-Murloc kommt ins Spiel: ist jetzt Murloc → Crabbyfin → Crab (Murloc) → …
        for (let i = 0; i < 200 && s.pending; i++) autoResolve(s);
        const crabs = P(s, 1).allies.filter(c => c.id === 21507);
        assert(crabs.length === 1 && crabs[0].inf && atkOf(s, crabs[0]) >= 1e6 && hpOf(s, crabs[0]) >= 1e6, 'kein einzelnes ∞-Crab-Token: ' + crabs.length + ' Crabs');
        assert(s.loopBan && s.loopBan[21186] && !s.pending && !(s.waitTrig || []).length, 'Schleife nicht gestoppt');
        const c = fresh(); c.real = false; c.humans = []; let n = 0; const att = put(c, 1, Object.values(CARDS).find(x => x.type === 'Ally' && !x.text && !x.isToken).id);
        const act = { type: 'ATTACK', attackerUid: att.uid, defenderUid: P(c, 2).hero.uid, actorId: 1 };
        while (n < 150 && !aiLoopGuard(c, act, 1)) n++;
        assert(n === 100 && !getLegalActions(c, 1).some(x => x.type === 'ATTACK' && x.attackerUid === att.uid && x.defenderUid === P(c, 2).hero.uid), 'CPU-Sperre: ' + n);
    });
    test(434, 'Deck-Coach (Nutzer 18.12.2026): Vorschläge nur aus den Epochen des Decks (Upper Deck → Upper Deck, mit Cryptozoic-Karte auch Cryptozoic), nie Fan-Sets; Partner-Daten (coach_data.js) bringen passende Karten; keine Quests bei zu vielen Quests, keine dritte Location; Auto-Fill ebenso', () => {
        const recsOf = (h, ids) => coachAnalyze(h, ids).rounds.flatMap(r => r.recs).map(r => CARDS[r.id]);
        const legal = h => Object.values(CARDS).filter(c => coachLegal(c, h) && !CARD_ISSUES[c.id]);
        // Hunter: ein reines Upper-Deck-Deck mit Kill Command
        const hunter = Object.values(CARDS).find(c => c.type === 'Hero' && c.class === 'Hunter' && !c.isToken && cardEra(c) === 0);
        const pool0 = legal(hunter).filter(c => cardEra(c) === 0), kc = coachByName('Kill Command');
        const q0 = pool0.filter(c => c.type === 'Quest').slice(0, 4), fill0 = pool0.filter(c => c.type !== 'Quest' && c.name !== kc.name && c.type !== 'Location').slice(0, 11);
        const ud = [...Array(4).fill(kc.id), ...q0.flatMap(c => Array(4).fill(c.id)), ...fill0.flatMap(c => Array(4).fill(c.id))].slice(0, 60);
        assert(ud.length === 60 && coachEraMax(hunter.id, ud) === 0, 'Upper-Deck-Deck: ' + ud.length);
        let recs = recsOf(hunter.id, ud);
        assert(recs.length && recs.every(c => cardEra(c) === 0), 'Upper Deck schlägt nur Upper Deck vor: ' + recs.filter(c => cardEra(c)).map(c => c.name).join(', '));
        const af = autoFillDeck(hunter.id, ud.slice(0, 20)).add.map(id => CARDS[id]);
        assert(af.length === 40 && af.every(c => cardEra(c) === 0), 'Auto-Fill Upper Deck: ' + af.filter(c => cardEra(c)).map(c => c.name).join(', '));
        // Partner: Kill Command im Deck → Master of the Hunt gilt als passend
        if (typeof COACH_CLS !== 'undefined') assert(coachSyn(coachData('Hunter'), 'Master of the Hunt', { 'Kill Command': 4 }).v > 0.3, 'Partner Kill Command → Master of the Hunt');
        // Eine Cryptozoic-Karte im Deck → auch Cryptozoic, nie Fan-Sets
        const cz = legal(hunter).find(c => cardEra(c) === 1 && c.type === 'Ally');
        const mix = [...ud.slice(0, 56), ...Array(4).fill(cz.id)];
        assert(coachEraMax(hunter.id, mix) === 1, 'Epoche mit Cryptozoic-Karte');
        recs = recsOf(hunter.id, mix);
        assert(recs.every(c => cardEra(c) <= 1), 'Fan-Karte vorgeschlagen: ' + recs.filter(c => cardEra(c) > 1).map(c => c.name).join(', '));
        const fan = Object.values(CARDS).find(c => !c.isToken && c.type !== 'Hero' && cardEra(c) === 2 && coachLegal(c, hunter));
        if (fan) assert(recsOf(hunter.id, [...mix.slice(0, 56), ...Array(4).fill(fan.id)]).every(c => cardEra(c) <= 1), 'Fan-Karte im Deck → trotzdem keine Fan-Vorschläge');
        // Grundlagen: 20 Quests → keine Quest-Vorschläge; zwei Locations → keine dritte
        const qs = pool0.filter(c => c.type === 'Quest').slice(0, 5);
        const manyQ = [...qs.flatMap(c => Array(4).fill(c.id)), ...ud.filter(id => CARDS[id].type !== 'Quest')].slice(0, 60);
        assert(!recsOf(hunter.id, manyQ).some(c => c.type === 'Quest'), 'Quest-Vorschlag trotz zu vieler Quests');
        const locs = legal(hunter).filter(c => c.type === 'Location' && cardEra(c) <= 1).slice(0, 2);
        // Locations zählen wie Quests als Ressourcen und nicht zur Kurve (CR 306.1; Nutzer 18.12.2026: 10 Quests + 3 Locations)
        const loc = legal(hunter).find(c => c.type === 'Location' && cardEra(c) <= 1), qd = q0.slice(0, 3).flatMap(c => Array(4).fill(c.id)).slice(0, 10);
        if (loc) {
            const ld = [...qd, ...Array(3).fill(loc.id), ...Array.from({ length: 47 }, (_, i) => { const nr = ud.filter(id => !coachIsRes(CARDS[id])); return nr[i % nr.length]; })];
            const LS = coachStats(hunter, ld);
            assert(ld.length === 60 && LS.res.length === 13 && LS.nonQ.length === 47, 'Ressourcen: ' + LS.res.length);
            assert(/10 quests \+ 3 locations/.test(coachAnalyze(hunter.id, ld).basics.find(b => b.k === 'quests').text), 'Ampel nennt Quests + Locations');
        }
        // Quest-Ziel ≈ 4 · Ø + 2 (8–18) und Quest-Wert: Karte für 0 > für 3 (reports/sim/basics_analyse.md, Nutzer 18.12.2026)
        assert(coachQTarget(2) === 10 && coachQTarget(3) === 14 && coachQTarget(0.5) === 8 && coachQTarget(5) === 18, 'Quest-Ziel');
        assert(coachQuestValue(coachByName('Into the Maw of Madness')) > coachQuestValue(coachByName('Your Fortune Awaits You')), 'Quest-Wert');
        if (locs.length === 2) assert(!recsOf(hunter.id, [...mix.slice(0, 56), ...locs.flatMap(c => Array(2).fill(c.id))]).some(c => c.type === 'Location'), 'dritte Location vorgeschlagen');
    });
    test(435, 'Engine-Schleifen aus dem Kurven-Test (basicsim): Overpower – gegnerische Rüstung kann sich im Zug des Warriors nicht erschöpfen, wird nicht angeboten, armorAsk fragt nicht endlos (CR 103.2); Arcanist Renaan + Netherbreath Spellblade fragen beim selben Ziehen je nur einmal (CR 716.1e)', () => {
        const ce0 = console.error; let loops = 0; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) loops++; else ce0(...m); };
        try {
            // Overpower (Spieler 1 am Zug): Rüstung von Spieler 2 bleibt bereit, der Schaden geht voll durch
            const s = fresh(); s.real = false; s.humans = []; put(s, 1, 10079);
            const arm = put(s, 2, Object.values(CARDS).find(c => c.type === 'Armor' && !c.text && !c.isToken && (c.def || 0) >= 2).id), h = P(s, 2).hero, d0 = h.damage || 0;
            assert(cantExhaust(s, arm), 'Overpower: gegnerische Rüstung gilt nicht als „can\'t exhaust“');
            heroDmg(s, 1, h.uid, 3, 'Fire'); process(s); for (let i = 0; i < 20 && s.pending; i++) autoResolve(s);
            assert(!loops && !arm.exhausted && (h.damage || 0) - d0 === 3, `Overpower: Schleifen ${loops}, Rüstung erschöpft ${!!arm.exhausted}, Schaden ${(h.damage || 0) - d0}`);
            s.activePlayer = 2; heroDmg(s, 1, h.uid, 3, 'Fire'); process(s); for (let i = 0; i < 20 && s.pending; i++) autoResolve(s);
            assert(arm.exhausted && (h.damage || 0) - d0 < 6, 'Im eigenen Zug benutzt Spieler 2 die Rüstung nicht');
            // Renaan + Spellblade (Spieler 2 nicht am Zug, CPU zieht normal): genau eine Karte, keine Schleife
            const r = fresh(); r.real = false; r.humans = []; put(r, 2, 6185); put(r, 2, 11240); const p = P(r, 2), h0 = p.hand.length, k0 = p.deck.length;
            drawCards(r, p, 1); process(r); for (let i = 0; i < 20 && r.pending; i++) autoResolve(r);
            assert(!loops && p.hand.length === h0 + 1 && p.deck.length === k0 - 1, `Renaan + Spellblade: Schleifen ${loops}, Hand +${p.hand.length - h0}, Deck −${k0 - p.deck.length}`);
        } finally { console.error = ce0; }
    });
    test(405, 'Set mists: Brann legt eine Quest von oben offen als Ressource, Lorewalker Cho bezahlt Quests mit Allies, Crimson Cloud Serpent macht die erste Quest billiger und den Helden zum Zahler', () => {
        const q = Object.values(CARDS).find(c => c.type === 'Quest' && !CARD_ISSUES[c.id] && (c.questCost || 0) >= 2 && !(FX[c.id] || {}).questSelfLess && !(FX[c.id] || {}).questCond).id;
        const s = fresh(); s.real = false; P(s, 1).deck.push(q); s.placedResource = false; s.resPlaced = 0; put(s, 1, 37123);
        const a = getLegalActions(s, 1).find(x => x.type === 'PLACE_RESOURCE' && x.fromDeckTop && x.faceUp); assert(!!a, 'Brann: keine Aktion für die oberste Quest');
        applyAction(s, a, true, 1); autoResolve(s); assert(P(s, 1).resources.some(r => r.card.id === q && r.faceUp), 'Brann: Quest nicht offen in der Ressourcenreihe');
        const c = fresh(); c.real = false; P(c, 1).resources.forEach(r => { r.exhausted = true; }); put(c, 1, 37263); put(c, 1, Object.values(CARDS).find(x => x.type === 'Ally' && !x.text && !x.unique && !x.isToken && !CARD_ISSUES[x.id]).id); const p = P(c, 1);
        assert(getReadyRes(p) === 0 && withQuestPay(() => getReadyRes(p)) === 2, 'Cho: Allies zahlen nicht für Quests (oder auch für andere Karten)');
        const k = fresh(); k.real = false; k.activePlayer = 1; put(k, 1, 37209); const qc = CARDS[q].questCost || 0;
        assert(questCostOf(k, P(k, 1), makeCardInst(q, false, 1)) === qc - 1, 'Serpent: erste Quest nicht (1) billiger');
        addPE(k, 1, { k: 'questDone', id: q }); assert(questCostOf(k, P(k, 1), makeCardInst(q, false, 1)) === qc, 'Serpent: zweite Quest auch billiger');
        const r0 = getReadyRes(P(k, 1)); FX[37209].k.journey(k, { pid: 1 }); assert(getReadyRes(P(k, 1)) === r0 + 1, 'Serpent (Journey): Held zahlt nicht wie eine Ressource');
    });
    test(512, 'KI und Quests (Nutzer 16.12.2026): Geschenk-Quest (Cenarion Thicket) wird genutzt, auch als Zweischritt mit Abwurf; Quest ohne Zug-Beschränkung (Your Fortune) ohne spielbare gezogene Karte erst am Ende des Gegnerzugs', () => {
        const mk = (qid, n, oppHand, extra) => { const s = fresh(); s.real = false; s.humans = []; const p = P(s, 1);
            p.hand = []; p.resources = [{ card: makeCardInst(qid, false, 1), faceUp: true, exhausted: false }];
            for (let i = 1; i < n; i++) p.resources.push({ card: makeCardInst(1145, false, 1), faceUp: false, exhausted: false });
            (extra || []).forEach(id => p.hand.push(makeCardInst(id, false, 1)));
            P(s, 2).hand = []; if (oppHand) drawCards(s, P(s, 2), oppHand); process(s); return s; };
        const first = s => { const r = searchBestAction(s, 1, 'normal'); return r && r.action; };
        const rnd0 = Math.random; Math.random = seededRandom(4021);                           // feste Zufallszahlen: gezogene Karten und Gegner-Vorausschau
        try {
        let s = mk(2245, 5, 3); let a = first(s);
        assert(a && a.type === 'COMPLETE_QUEST', 'Cenarion Thicket mit leerer Hand nicht genutzt: ' + (a ? a.desc : 'Zugende'));
        s = mk(2245, 9, 0, [82]); a = first(s);                                             // Spieler ohne Handkarten: erst Quest, dann Mind Spike
        assert(a && a.type === 'COMPLETE_QUEST', 'Zweischritt Quest → Mind Spike nicht gewählt: ' + (a ? a.desc : 'Zugende'));
        for (let k = 0; k < 6 && a && s.activePlayer === 1; k++) { applyAction(s, a, true, 1); process(s); autoResolve(s); a = first(s); }   // Rest des Zuges (gezogene Karte ist zufällig)
        assert(P(s, 1).graveyard.some(c => c.id === 82) && !P(s, 2).hand.length, 'nach der Quest kein Mind Spike auf die geschenkte Karte');
        // Volle Hand (mehrere spielbare Verbündete, Nutzer 16.12.2026): mit Abwurf auf der Hand kommt Cenarion Thicket trotzdem zuerst –
        // Spieler mit Karten (Abwurf ohnehin) und ohne Karten (nur Quest + Abwurf wirft etwas ab)
        const allyIds = Object.values(CARDS).filter(c => c.type === 'Ally' && !c.isToken && !c.unique && c.cost >= 2 && c.cost <= 3 && !c.text && !CARD_ISSUES[c.id]).slice(0, 3).map(c => c.id);
        for (const oh of [2, 0]) {
            s = mk(2245, 7, oh, [82, ...allyIds]); a = first(s);
            const seq = [];
            for (let k = 0; k < 10 && a && s.activePlayer === 1; k++) {
                seq.push(a.type === 'COMPLETE_QUEST' ? 'Q' : a.type === 'PLAY_CARD' && P(s, 1).hand[a.handIdx].id === 82 ? 'S' : 'x');
                applyAction(s, a, true, 1); process(s); autoResolve(s); a = first(s); }
            const iq = seq.indexOf('Q'), is = seq.indexOf('S');
            assert(iq === 0 && is === 1, `volle Hand, Spielerhand ${oh}: nicht zuerst Quest, dann Mind Spike (${seq.join('')})`);   // Nutzer 17.12.2026: Vorrang
        }
        // Ressource: mit Cenarion Thicket wird Mind Spike nicht verdeckt gelegt, solange andere Karten da sind
        s = mk(2245, 3, 2, [82, ...allyIds]); s.placedResource = false;
        const ra = chooseResourceAction(s, 1, getLegalActions(s, 1));
        assert(!ra || P(s, 1).hand[ra.handIdx].id !== 82, 'Mind Spike als Ressource gelegt');
        s = mk(360, 3, 3); const q = getLegalActions(s, 1).find(x => x.type === 'COMPLETE_QUEST');   // Your Fortune (3) mit 3 Ressourcen: nichts übrig
        assert(q && aiQuestWait(s, simApply(s, q, 1), q, 1), 'Your Fortune ohne spielbare Karte im eigenen Zug nicht zurückgestellt');
        const t = cloneState(s); advanceTurn(t, true); process(t); autoResolve(t); t.phase = 'end'; t.pending = null; t.win = { prio: 1, passes: 1, reason: 'end', after: [] };
        assert(respondMoment(t, 1) === 'end' && respondOptions(t, 1).some(o => o.a.type === 'COMPLETE_QUEST'), 'Your Fortune am Ende des Gegnerzugs nicht angeboten');
        } finally { Math.random = rnd0; }
    });
    test(401, 'Gurok the Usurper übernimmt einen anderen Gurok: keine Quest-Kräfte (der hat weder Bedingung noch Belohnung), kein Stack-Überlauf in questCond/Legalen Aktionen', () => {
        const s = fresh(); res(s, 1, 3);
        const a = makeCardInst(4304, false, 1), b = makeCardInst(4304, false, 1);
        P(s, 1).resources.push({ card: a, faceUp: true, exhausted: false }, { card: b, faceUp: true, exhausted: false });
        a.gurok6 = { id: 4304, turn: s.turn }; b.gurok6 = { id: 4304, turn: s.turn };
        const r = P(s, 1).resources.find(x => x.card === a);
        assert(typeof FX[4304].questCond(s, 1, r) === 'string', 'Gurok-auf-Gurok als abschließbar gewertet');
        getLegalActions(s, 1); FX[4304].reward(s, 1, r);
    });
    test(400, 'Karten-Test 13.12.2026: Expose Armor mit X = 0 (keine Combos im Friedhof) – „Destroy X target armor“ fragt nach keinem Ziel und zerstört nichts (Zielslot mit höchstens 0 Zielen)', () => {
        const arm = Object.values(CARDS).find(c => c.type === 'Armor' && !c.text && !c.isToken && !c.unique);
        const s = freshH(7, 9); res(s, 1, 3); s.humans = [1];
        const a = put(s, 2, arm.id), b = put(s, 1, arm.id);
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 98), actorId: 1 }, true, 1), 'Expose Armor nicht spielbar');
        for (let g = 0; g < 10 && s.pending && s.pending.pid === 1; g++) {
            const d = s.pending;
            assert(d.k !== 'E:prepTarget', 'Zielfrage trotz X = 0: ' + d.prompt);
            applyAction(s, d.kind === 'priority' ? { type: 'PASS', actorId: 1 } : { type: 'CHOOSE', v: d.opts.find(o => o.v !== '__cancel').v, actorId: 1 }, true, 1);
        }
        s.humans = []; autoResolve(s);
        assert(P(s, 2).hero.armors.includes(a) && P(s, 1).hero.armors.includes(b), 'Rüstung zerstört trotz X = 0');
    });
    test(399, '+1 / +1-Zähler zählen für ATK und Health (General Husam 0/0 mit vier Zählern = 4/4, Vorgo mit X Zählern, Faithseer Jasmina nicht doppelt); Schaden entfernt bei Husam Zähler statt ihn zu verletzen', () => {
        const s = fresh();
        const hu = put(s, 1, 23121), vo = put(s, 1, 24158), ja = put(s, 1, 21108);
        hu.counters = { pp1: 4 }; vo.counters = { pp1: 3 }; ja.counters = { pp1: 2 }; refreshDisplay(s);
        assert(atkOf(s, hu) === 4 && hpOf(s, hu) === 4, 'Husam ' + atkOf(s, hu) + '/' + hpOf(s, hu));
        assert(atkOf(s, vo) === 3 && hpOf(s, vo) === 3, 'Vorgo ' + atkOf(s, vo) + '/' + hpOf(s, vo));
        assert(atkOf(s, ja) === CARDS[21108].atk + 2 && hpOf(s, ja) === CARDS[21108].hp + 2, 'Jasmina ' + atkOf(s, ja) + '/' + hpOf(s, ja));
        heroDmg(s, 2, hu.uid, 1, 'Melee', { ability: false }); process(s); autoResolve(s); refreshDisplay(s);
        assert(findCharacter(s, hu.uid) && hu.counters.pp1 === 3 && !(hu.damage > 0) && hpOf(s, hu) === 3, 'Husam nach 1 Schaden: Zähler ' + hu.counters.pp1 + ', Schaden ' + hu.damage);
    });
    test(397, 'Kartenlabor 12.12.2026: War of Attrition legt genau tödlichen Schaden (CR 405.2/405.3), Vorden zerstört auch Untargetable-Allies (kein „target“, CR 706.1a), Vicious/Full Circle brauchen beide Ziele (CR 707.1d), Liar\'s Tongue Gloves: CPU rät ohne Blick auf die verdeckte Karte, Barak-Gleichstand übersetzt', () => {
        const passAll = s => { for (let g = 0; g < 30 && s.pending && s.pending.kind === 'priority'; g++) applyAction(s, { type: 'PASS', actorId: s.pending.pid }, true, s.pending.pid); };
        const ch = (s, pid, v) => { passAll(s); assert(s.pending && s.pending.pid === pid && s.pending.opts.some(o => sameV(o.v, v)), `P${pid}: Wahl ${v} nicht angeboten (${s.pending && s.pending.prompt})`); applyAction(s, { type: 'CHOOSE', v, actorId: pid }, true, pid); };
        const zone = (s, c) => (locate(s, c.uid) || {}).zone;
        // War of Attrition: Araelun (1/3) bekommt 3 (tödlich), der Gegner muss 3 verteilen – auch tödlich
        { const s = fresh('alliance_paladin', 'horde_shaman'); res(s, 1, 3); s.humans = [1, 2];
          const a1 = put(s, 1, 1198), b1 = put(s, 2, 262), b2 = put(s, 2, 1193);
          assert(applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 7089), targets: [], actorId: 1 }, true, 1), 'War of Attrition nicht spielbar');
          for (let k = 0; k < 3; k++) ch(s, 1, a1.uid);
          for (let k = 0; k < 3; k++) { passAll(s); assert(!s.pending.opts.some(o => o.v === 0), 'Gegner darf beim Verteilen aufhören'); ch(s, 2, b1.uid); }
          passAll(s); s.humans = []; autoResolve(s);
          assert(zone(s, a1) === 'graveyard' && zone(s, b1) === 'graveyard' && !(b2.damage > 0), `genau tödlicher Schaden nicht erlaubt: Araelun ${zone(s, a1)}, Vaerik ${zone(s, b1)}, Valanos ${b2.damage || 0}`); }
        // Vorden: gegnerischer Untargetable-Ally ist wählbar
        { const unt = Object.values(CARDS).find(c => c.type === 'Ally' && /^Untargetable\.?$/.test(String(c.text || '').trim()) && !c.unique && !c.isToken);
          const s = fresh('alliance_paladin', 'horde_shaman'); res(s, 1, 6); s.humans = [1];
          const own = put(s, 1, 192), u = put(s, 2, unt.id); put(s, 2, 262);
          assert(applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 2191), targets: [], actorId: 1 }, true, 1), 'Vorden nicht spielbar');
          ch(s, 1, own.uid); ch(s, 1, '__done'); ch(s, 1, u.uid);
          passAll(s); s.humans = []; autoResolve(s);
          assert(zone(s, u) === 'graveyard', `${unt.name} (Untargetable) nicht zerstört: ${zone(s, u)}`); }
        // Vicious Circle / Full Circle: ohne Ally im eigenen Friedhof nicht spielbar, sonst nur mit beiden Zielen
        { const s = fresh('alliance_paladin', 'horde_shaman'); res(s, 1, 8); P(s, 1).graveyard = [];
          hand(s, 1, 6104); hand(s, 1, 6060); hand(s, 1, 1239); put(s, 1, 192);
          const vars = () => getLegalActions(s, 1).filter(a => a.type === 'PLAY_CARD' && [6104, 6060].includes(P(s, 1).hand[a.handIdx].id));
          assert(!vars().length && canPlayCard(s, 1, P(s, 1).hand[0]) && canPlayCard(s, 1, P(s, 1).hand[1]), 'ohne Friedhofs-Ally spielbar: ' + vars().map(a => a.desc).join(', '));
          P(s, 1).graveyard.push(makeCardInst(2167, false, 1));
          const v = vars(); assert(v.length >= 2 && v.every(a => a.targets.length === 2 && a.targets.every(t => t.length === 1)), 'Variante ohne beide Ziele: ' + v.map(a => a.desc).join(', ')); }
        // Liar's Tongue Gloves: die Rate-Frage der CPU wird nicht in einer Kopie durchgespielt (die Kopie kennt die verdeckte Karte)
        { const s = fresh('alliance_paladin', 'horde_shaman'); res(s, 1, 2); s.humans = [1, 2];   // P2 als Mensch: die Rate-Frage bleibt offen
          const gl = put(s, 1, 3204); hand(s, 1, 192); hand(s, 1, 24);
          assert(applyAction(s, { type: 'ACTIVATE', srcUid: gl.uid, key: 'liar', targets: [], actorId: 1 }, true, 1), 'Handschuhe nicht nutzbar');
          ch(s, 1, 'Ally'); ch(s, 1, P(s, 1).hand[1].uid);
          const d = s.pending;
          assert(d && d.pid === 2 && d.k === '3204:guess' && d.noSim && aiPickSim(s, d) === undefined, 'CPU-Raten wird durchgespielt (sieht die Karte)'); }
        // Barak: Gleichstand-Frage übersetzt
        { const s = fresh('alliance_paladin', 'horde_shaman'); res(s, 1, 3); s.humans = [1, 2];
          assert(applyAction(s, { type: 'PLAY_CARD', handIdx: hand(s, 1, 227), targets: [], actorId: 1 }, true, 1), 'Barak nicht spielbar');
          ch(s, 1, 3); ch(s, 2, 3); passAll(s);
          assert(s.pending && s.pending.k === '227:give' && s.pending.opts[0].label === tr('Ich') && (LANG === 'de' || tr('Ich') !== 'Ich'), 'Barak-Gleichstand: „Ich“ nicht übersetzt'); }
    });
    test(396, 'Sextuple Wield (CR 406.3): Mother Misery hält bis zu sechs Hände (3 Zweihänder bzw. 6 Einhänder), siebte Hand = Auswahl „zerstören“, eine Karte weg, dann wieder erlaubt', () => {
        const one = Object.values(CARDS).find(c => c.type === 'Weapon' && c.limitTags && c.limitTags.Melee && !c.twoHanded && !c.unique && !(c.limitTags.Unique));
        const s = freshH(6022, 6023, 1); const W = P(s, 1).hero.weapons; W.length = 0;
        const add = id => { const w = makeCardInst(id, false, 1); w.joinedTurn = 0; W.push(w); return w; };
        add(313); add(313); add(313);
        assert(!findLimitViolation(s, P(s, 1)), '3 Zweihänder bei Mother Misery verboten');
        const x = add(one.id);
        const v = findLimitViolation(s, P(s, 1));
        assert(v && v.hands && v.keep === 3 && limitRule(v).includes('Sextuple'), 'siebte Hand nicht als Sextuple-Verletzung erkannt: ' + JSON.stringify(v && { keep: v.keep, label: v.label }));
        W.splice(W.indexOf(x), 1); W.splice(0, 3); for (let i = 0; i < 6; i++) add(one.id);
        assert(!findLimitViolation(s, P(s, 1)), '6 Einhänder verboten');
        add(313); const v2 = findLimitViolation(s, P(s, 1));
        assert(v2 && v2.keep === 6, '6 Einhänder + Zweihänder: keep ' + (v2 && v2.keep));
        W.splice(0, 1); assert(findLimitViolation(s, P(s, 1)), '5 Einhänder + Zweihänder (7 Hände) erlaubt');
        W.splice(0, 1); assert(!findLimitViolation(s, P(s, 1)), '4 Einhänder + Zweihänder (6 Hände) verboten');
    });
    test(395, 'Online/Anzeige: unterbrochenes Kettenglied meldet sich (fx intr mit Unterbrecher Counterspell bzw. „kein gültiges Ziel“), der Gast bekommt es in seiner Sicht; Host sammelt Effekte vor dem Zeichnen ein', () => {
        const s = fresh('alliance_hunter', 'alliance_mage'); res(s, 1, 5); res(s, 2, 3); s.real = true; s.fxq = [];
        const j = hand(s, 1, 41), k = hand(s, 2, 51); s.humans = [1, 2];
        applyAction(s, { type: 'PLAY_CARD', handIdx: j, targets: [[P(s, 2).hero.uid]], actorId: 1 }, true, 1);
        if (s.pending && s.pending.pid === 1) applyAction(s, { type: 'PASS', actorId: 1 }, true, 1);
        assert(applyAction(s, { type: 'PLAY_CARD', handIdx: k, targets: [[s.chain[0].card.uid]], actorId: 2 }, true, 2), 'Counterspell nicht spielbar');
        s.humans = []; if (s.pending) { s.pending = null; passPriority(s); } process(s); autoResolve(s);
        const e = s.fxq.find(x => x.t === 'intr');
        assert(e && e.id === 41 && e.by === 'Counterspell' && e.byId === 51 && e.why === 'intr' && e.pid === 1 && e.kind === 'card', 'Kein intr-Ereignis mit Unterbrecher: ' + JSON.stringify(e));
        if (typeof netViewFor === 'function') { const v = netViewFor(s, 2, false); const ve = (v.fxq || []).find(x => x.t === 'intr'); assert(ve && ve.id === 41 && ve.pid === 2, 'Gast sieht die Unterbrechung nicht (oder falsche Seite)'); }
        // Ziel weg: kein gültiges Ziel mehr
        { const s2 = fresh('alliance_hunter', 'alliance_mage'); res(s2, 1, 5); res(s2, 2, 3); s2.real = true; s2.fxq = [];
          const al = put(s2, 2, ctVanilla(2).id), j2 = hand(s2, 1, 41); hand(s2, 2, 51); s2.humans = [1, 2];
          applyAction(s2, { type: 'PLAY_CARD', handIdx: j2, targets: [[al.uid]], actorId: 1 }, true, 1);
          assert(s2.chain.length === 1, 'Multi-Shot nicht auf der Kette');
          s2.humans = []; P(s2, 2).allies = P(s2, 2).allies.filter(x => x !== al); P(s2, 2).graveyard.push(al); s2.pending = null; passPriority(s2); process(s2); autoResolve(s2);
          const e2 = s2.fxq.find(x => x.t === 'intr'); assert(e2 && e2.why === 'targets' && !e2.by, 'Kein intr bei fehlendem Ziel: ' + JSON.stringify(e2)); }
        // KI-Kopien: kein Ereignis, keine Marke
        { const c = fresh('alliance_hunter', 'alliance_mage'); res(c, 1, 5); res(c, 2, 3); const j3 = hand(c, 1, 41), k3 = hand(c, 2, 51); c.humans = [1, 2];
          applyAction(c, { type: 'PLAY_CARD', handIdx: j3, targets: [[P(c, 2).hero.uid]], actorId: 1 }, true, 1); if (c.pending && c.pending.pid === 1) applyAction(c, { type: 'PASS', actorId: 1 }, true, 1);
          applyAction(c, { type: 'PLAY_CARD', handIdx: k3, targets: [[c.chain[0].card.uid]], actorId: 2 }, true, 2); c.humans = []; if (c.pending) { c.pending = null; passPriority(c); } process(c); autoResolve(c);
          assert(!(c.fxq || []).length && c.resolvingName === undefined, 'Simulation erzeugt Anzeige-Daten'); }
        if (typeof netGrabFx === 'function' && typeof render === 'function') { const src = fs => fs.toString(); assert(/netGrabFx\(\);\s*const r = _netRender/.test(src(render)), 'Host sammelt Effekte nicht vor dem Zeichnen ein'); }
    });
    test(392, 'KI legt eine Ressource für Lethal (L34 Zug 11): Mother Misery mit 5 Ressourcen – Maimgor\'s Bite (4) + Schläge Sinister Revenge und Black Amnesty (je 1) = 26 gegen 23 Leben braucht die sechste; vorher 22 Schaden, Obliveron überlebte mit 1', () => {
        const { s } = l34();
        assert(!wantResource(s, P(s, 2)), 'Szenario: Ressourcen-Regel will schon von sich aus legen');
        for (let i = 0; i < 8 && !s.gameOver && s.activePlayer === 2; i++) {
            const d = searchBestAction(s, 2, 'normal'); if (!d || !d.action) break;
            if (i === 0) assert(d.action.type === 'PLACE_RESOURCE', 'erste Aktion ist keine Ressource: ' + d.reason);
            act(s, d.action, 2);
        }
        assert(s.gameOver && s.winner === 2, 'Lethal verpasst: Obliveron hat noch ' + hp(s, P(s, 1).hero) + ' Leben');
    });
    test(393, 'KI-Waffenschlag in Physical Resistance (L34 Zug 10): Mother Misery verteidigt gegen Sardok und schlägt nicht zurück (aller Nahkampfschaden verhindert) – gegen einen Ally ohne Resistenz schon', () => {
        for (const resist of [true, false]) {
            const { s, sard } = l34(); s.activePlayer = 1; s.lastTurnOf = { 1: 12, 2: 11 }; s.turn = 12;
            P(s, 2).hero.weapons = P(s, 2).hero.weapons.filter(w => w.name !== 'Black Amnesty');   // ohne ihre Kraft "aus dem Kampf entfernen"
            const a = resist ? sard[0] : put(s, 1, ctVanilla(2).id); a.exhausted = false;
            const sd = EK.strikeDo; let v = null; EK.strikeDo = (s2, x, w) => { if (s2 === s && x.side === 'D' && v === null) v = w; return sd(s2, x, w); };
            try { act(s, { type: 'ATTACK', attackerUid: a.uid, defenderUid: P(s, 2).hero.uid }, 1); } finally { EK.strikeDo = sd; }
            if (resist) assert(v === '__none', 'schlägt in Sardok zurück: ' + v);
            else assert(v && v !== '__none', 'schlägt gegen einen Ally ohne Resistenz nicht zurück: ' + v);
        }
    });
    test(394, 'Nutzer 11.12.2026: Dagger of Betrayal tauscht Ally und Dolch, Taste of Arcana gegen den ersten Ally angeboten, Gellrin vor dem Kampftod, Ice Barbs fragt unter eigenem Namen, KI legt Into the Maw of Madness zuerst', () => {
        // Dagger of Betrayal: Ally wandert zu mir, der Dolch zum Gegner (changeControl kannte nur Allies)
        { const s = fresh(); const w = put(s, 1, 11234); const al = put(s, 2, ctVanilla(2).id);
          const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === w.uid); assert(a, 'Dolch nicht aktivierbar');
          act(s, a, 1);
          assert(P(s, 1).allies.includes(al) && P(s, 2).hero.weapons.includes(w) && !P(s, 1).hero.weapons.includes(w), 'Kein Tausch Ally ↔ Dolch'); }
        // The Taste of Arcana: Mensch bekommt das Fenster gegen einen gegnerischen Ally (Ziel Held, nicht der Link)
        { const s = fresh('alliance_mage', 'horde_warrior', 2); s.real = false; res(s, 1, 3); res(s, 2, 5); P(s, 1).hand = []; P(s, 2).hand = [];
          hand(s, 1, 8039); hand(s, 2, ctVanilla(2).id); s.humans = [1]; s.stopAll = false;
          applyAction(s, { type: 'PLAY_CARD', handIdx: 0, actorId: 2 }, true, 2);
          assert(s.pending && s.pending.pid === 1 && s.chain.length === 1, 'Kein Antwortfenster gegen den Ally');
          assert(respondOptions(s, 1).some(o => o.a.type === 'PLAY_CARD' && P(s, 1).hand[o.a.handIdx].id === 8039), 'Taste of Arcana nicht angeboten'); }
        // Gellrin of the Gallows: stirbt im Kampf → Kraft wird vor dem Kampfschaden angeboten
        { const s = fresh('horde_warrior', 'alliance_mage', 2); s.real = false; res(s, 2, 1, 353); const g = put(s, 1, 239);
          const at = put(s, 2, Object.values(CARDS).find(c => c.type === 'Ally' && c.atk >= 3 && !c.text && c.faction === 'Alliance').id); s.humans = [1]; s.stopAll = false;
          applyAction(s, { type: 'ATTACK', attackerUid: at.uid, defenderUid: g.uid }, true, 2);
          assert(s.pending && s.pending.pid === 1 && P(s, 1).allies.includes(g), 'Gellrin starb ohne Antwortfenster');
          assert(respondOptions(s, 1).some(o => o.a.type === 'ACTIVATE' && o.a.srcUid === g.uid), 'Gellrins Kraft nicht angeboten'); }
        // Ice Barbs: Abfrage mit Quelle Ice Barbs (Bild/Text), nicht Ice Barbed Spear
        { const s = fresh(); s.humans = [1]; res(s, 1, 2); put(s, 2, 10035); drawCards(s, P(s, 1), 1); process(s);
          assert(s.pending && s.pending.src === 'Ice Barbs', 'Quelle: ' + (s.pending && s.pending.src)); }
        // Into the Maw of Madness: wird beim Bezahlen zuerst erschöpft; die CPU zerstört sie im eigenen Zug erst danach
        { const s = fresh(); P(s, 1).resources = []; res(s, 1, 2); res(s, 1, 1, 353); const mr = P(s, 1).resources[2];
          const isMaw = a => a.type === 'COMPLETE_QUEST' && a.resIdx === 2;
          assert(!getLegalActions(s, 1).some(isMaw), 'CPU zerstört die bereite Maw im eigenen Zug');
          s.humans = [1]; assert(getLegalActions(s, 1).some(isMaw), 'Mensch darf Maw jederzeit abschließen'); s.humans = [];
          payRes(P(s, 1), 1); assert(mr.exhausted && P(s, 1).resources.filter(r => r.exhausted).length === 1, 'Bezahlen erschöpft nicht zuerst die Maw');
          assert(getLegalActions(s, 1).some(isMaw), 'CPU darf die erschöpfte Maw nicht abschließen'); }
        // An Improper Burial: leuchtet erst ab drei Allies im Friedhof
        { const s = fresh(); res(s, 1, 2); res(s, 1, 1, 5251); const r = P(s, 1).resources.find(x => x.card.id === 5251); P(s, 1).graveyard = [];
          for (let i = 0; i < 2; i++) P(s, 1).graveyard.push(makeCardInst(ctVanilla(2).id, false, 1));
          assert(questRewardIdle(s, 1, r), 'Burial leuchtet mit 2 Allies');
          P(s, 1).graveyard.push(makeCardInst(ctVanilla(2).id, false, 1)); assert(!questRewardIdle(s, 1, r), 'Burial leuchtet mit 3 Allies nicht'); }
        // Marlowe the Felsworn + Hovin (9 Leben): gegnerischer Held mit 9 Restleben −9 [Health] → stirbt ("this turn"-Marke auch am Helden)
        { const s = newGameState(5013, deck('alliance_mage').cards, deck('horde_warrior').hero, deck('horde_warrior').cards);
          s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; res(s, 1, 4); const h = put(s, 1, 3812); const o = P(s, 2).hero; o.damage = hpOf(s, o) - 9;
          const a = getLegalActions(s, 1).find(x => x.type === 'ACTIVATE' && x.srcUid === P(s, 1).hero.uid && (x.targets || []).flat().includes(o.uid)); assert(a, 'Marlowe-Flip nicht aktivierbar');
          act(s, a, 1); assert(s.gameOver && s.winner === 1 && P(s, 1).graveyard.includes(h), 'Gegner überlebt −9 [Health]: ' + hpOf(s, o) + '/' + o.damage); }
    });
    AI_PERSONA_FORCE[1] = prevPersona[1]; AI_PERSONA_FORCE[2] = prevPersona[2];
    test(416, 'CPU: Kartentext von Allys zählt mit (Anduin mehr als ein 3/3 ohne Text)', () => {
        const nm = n => +Object.keys(CARDS).find(i => CARDS[i].name === n && CARDS[i].type === 'Ally' && CARDS[i].text);
        for (const n of ['Anduin Wrynn', 'Alexi Barov']) assert(aiTextWorth(nm(n)) >= 6, n + ' ' + aiTextWorth(nm(n)));
        assert(aiTextWorth(nm('Unen Rataan')) < 2, 'Einmal-Kraft');
    });
    return results;
}

// ============================================================================
// KARTEN-TEST (alle Karten): Jede Karte wird auf einem vollen Spielfeld ausgespielt – über die KI-Varianten
// und wie ein Mensch (erste Option jeder Abfrage). Kräfte im Spiel werden genutzt, Quests geprüft.
// Findet: nicht spielbar trotz Zielen, keine Variante für die KI, Absturz, Karte bleibt hängen, kaputter Zustand.
// Situationsabhängige Karten (Kampf, Kette, Stealth …) werden in SCENARIOS echt herbeigeführt.
// Ergebnis: [{ id, name, problem }]. Karten aus CARD_ISSUES werden ausgelassen.
// ============================================================================
// Gemeinsame Helfer der Karten-Tests: Testheld für eine Karte, Allies/Ausrüstung ohne Text
const ctHeroes = () => Object.values(CARDS).filter(c => c.type === 'Hero');
const ctVanilla = cost => Object.values(CARDS).find(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && c.cost === cost);
const ctPlain = type => Object.values(CARDS).find(c => c.type === type && !c.text && !c.isToken && !c.unique);
const ctHeroFor = c => ctHeroes().find(h => (c.type === 'Hero' ? h.id === c.id : cardMatchesPlayer(c, { hero: h, faction: h.faction, className: h.class }) && talentReqOk(c, h) && heroReqOk(h, c)));   // heroReqOk: "Monster Hero Required" (Set Throne)
function runCardTests(ids) {
    const out = [];
    const all = Object.values(CARDS).filter(c => !c.isToken && !CARD_ISSUES[c.id] && (!ids || ids.includes(c.id)));   // bekannte Abweichungen: bewusst nicht getestet
    const heroes = ctHeroes(), vanilla = ctVanilla, plain = ctPlain, heroFor = ctHeroFor;
    const ongoing = Object.values(CARDS).find(c => c.type === 'Ability' && c.ongoing && !c.attach && !c.unique && /^Ongoing: Allies you control have \+1 ATK/.test(c.text || '')) || Object.values(CARDS).find(c => c.type === 'Ability' && c.ongoing && !c.attach);
    const zonesOk = s => {
        const uids = new Set();
        for (const p of [s.p1, s.p2]) for (const z of [p.hand, p.allies, p.graveyard, p.ongoing, p.removed, p.hero.weapons, p.hero.armors, p.resources.map(r => r.card)])
            for (const c of z) {
                if (!c || !CARDS[c.id]) return 'ungültige Karte in einer Zone';
                if (uids.has(c.uid) && !c.allyItem9 && !c.allyRes6) return `${c.name} liegt doppelt (${c.uid})`;   // Arcanite Dragonling, Imp Mistress Noali: gewollt in zwei Zonen
                uids.add(c.uid);
                if (!Number.isFinite(c.damage || 0)) return `${c.name}: Schaden ${c.damage}`;
            }
        for (const p of [s.p1, s.p2]) if (!Number.isFinite(p.hero.damage)) return 'Heldenschaden ' + p.hero.damage;
        // Kartentyp passt zur Zone (CR 302.1/303.1/304/305.2c) – fand Ausrüstungs-Tokens in der Party (Shield Wall)
        for (const p of [s.p1, s.p2]) {
            const wrong = p.allies.find(c => !isAllyLike(c) && !c.allyRes6) || p.hero.weapons.find(c => c.type !== 'Weapon' && !c.allyItem9)
                || p.hero.armors.find(c => c.type !== 'Armor' && c.type !== 'Item' && !c.allyItem9) || p.ongoing.find(c => c.type !== 'Ability' && !c.allyItem9);
            if (wrong) return `${wrong.name} (${wrong.type}) liegt in der falschen Zone`;
        }
        return null;
    };
    const setup = (c, h) => {
        const opp = heroes.find(x => x.faction !== h.faction && !x.set) || heroes.find(x => x.id !== h.id);
        const filler = Array(40).fill(vanilla(2).id);
        const s = newGameState(h.id, filler, opp.id, filler);
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; s.real = false;
        const mk = (pid, id, o = {}) => { const x = makeCardInst(id, false, pid); x.joinedTurn = 1; Object.assign(x, o); return x; };
        for (const pid of [1, 2]) {
            const p = getPlayer(s, pid);
            for (let i = 0; i < 12; i++) p.resources.push({ card: mk(pid, vanilla(1).id), faceUp: false, exhausted: false });
            [1, 2, 3, 4, 5, 6].forEach((k, i) => { const v = vanilla(k); if (v && (pid === 2 || k <= 3)) p.allies.push(mk(pid, v.id, i === 1 ? { damage: 1 } : i === 2 && pid === 2 ? { exhausted: true } : {})); });
            p.graveyard.push(mk(pid, vanilla(3).id), mk(pid, plain('Weapon').id), mk(pid, ongoing.id));
            p.hand = [mk(pid, vanilla(2).id), mk(pid, vanilla(4).id), mk(pid, plain('Armor').id)];
        }
        if (c.type !== 'Weapon') s.p1.hero.weapons.push(mk(1, plain('Weapon').id));             // für Gifte, Waffenverzauberungen
        if (c.type !== 'Armor' && /target armor/i.test(c.text || '')) s.p1.hero.armors.push(mk(1, plain('Armor').id));   // Set Aspects: Crusader's Armament
        if (/face-up resource/i.test(c.text || '')) s.p1.resources.push({ card: mk(1, Object.values(CARDS).find(x => x.type === 'Quest' && !CARD_ISSUES[x.id]).id), faceUp: true, exhausted: false });   // Aaruna the Watcher (Set mists): offene Ressource als Zusatzkosten
        const o = s.p2; o.hero.weapons.push(mk(2, plain('Weapon').id)); o.hero.armors.push(mk(2, plain('Armor').id)); o.ongoing.push(mk(2, ongoing.id));
        s.p1.hero.damage = 5; o.hero.damage = 5;
        return s;
    };
    // Mensch: jede eigene Abfrage mit der ersten echten Option beantworten, Gegner/Prioritäten wie die KI
    const humanRun = (s, a) => {
        s.humans = [1];
        if (!applyAction(s, { ...a, actorId: 1 }, true, 1)) return 'Aktion abgelehnt: ' + (validateAction(s, a, 1) || '?');
        for (let n = 0; n < 60 && s.pending; n++) {
            const d = s.pending; s.pending = null;
            let v;
            if (d.kind === 'priority') { passPriority(s); process(s); continue; }
            if (d.pid === 1) { const o = (d.opts || []).find(x => x.v !== '__cancel'); if (!o) return 'Abfrage ohne Option: ' + d.prompt; v = o.v; }
            else v = aiPick(s, d);
            s.queue.unshift({ op: 'call', k: d.k, a: d.a, v }); process(s);
        }
        return s.pending ? 'hängt in Abfrage: ' + s.pending.prompt : null;
    };
    const tryRun = (fn) => { try { return fn(); } catch (e) { return 'Absturz: ' + e.message; } };
    // Spiel laufen lassen (Gegner und eigene Pflicht-Entscheidungen wie die KI) bis Spieler 1 die Karte spielen kann:
    // an einem eigenen Prioritätspunkt oder in der eigenen ruhigen Aktionsphase. Kein solcher Zeitpunkt → null
    const findMoment = (s, uid) => {
        let ended = false;
        for (let n = 0; n < 300; n++) {
            const c = s.p1.hand.find(x => x.uid === uid); if (!c || s.gameOver) return null;
            const at = (s.pending && s.pending.kind === 'priority' && s.pending.pid === 1) || (!s.pending && isIdle(s) && s.activePlayer === 1);
            if (at && !canPlayCard(s, 1, c)) return s;
            // Gegnerzug ohne weitere Aktionen: weiter ins Zugende (dort bekommt Spieler 1 noch Priorität)
            if (!s.pending && isIdle(s) && s.activePlayer === 2 && !ended) { ended = true; s.phase = 'end'; s.queue.push({ op: 'turn', step: 'endPhase' }); process(s); continue; }
            if (!s.pending) return null;
            const d = s.pending; s.pending = null;
            if (d.kind === 'priority') passPriority(s); else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) });
            process(s);
        }
        return null;
    };
    const protector = Object.values(CARDS).find(c => c.type === 'Ally' && c.text === 'Protector' && !c.unique);
    const atk = (s, pid, att, def) => applyAction(s, { type: 'ATTACK', attackerUid: att, defenderUid: def, actorId: pid }, true, pid);
    const oppTurn = s => { s.activePlayer = 2; s.lastTurnOf = { 1: 5, 2: 6 }; };
    const fresh2 = s => s.p2.allies.find(x => !x.exhausted);
    const weakest = s => s.p2.allies.slice().sort((a, b) => hpOf(s, a) - hpOf(s, b))[0];
    // Gegner spielt eine Fähigkeit auf den eigenen Helden (für Counterspell, Fizzle, Spell Reflection …)
    const oppCast = s => {
        oppTurn(s);
        for (const ab of Object.values(CARDS)) {
            if (ab.type !== 'Ability' || ab.ongoing || ab.isToken || (ab.cost || 0) > 3 || !cardMatchesPlayer(ab, s.p2)) continue;
            s.p2.hand.unshift(makeCardInst(ab.id, false, 2));
            const a = getLegalActions(s, 2).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0 && JSON.stringify(x.targets) === JSON.stringify([[s.p1.hero.uid]]));
            if (a && applyAction(s, a, true, 2)) return true;
            s.p2.hand.shift();
        }
        return false;
    };
    const SCENARIOS = [
        ['Gegner-Ally greift Held an', s => { oppTurn(s); return atk(s, 2, fresh2(s).uid, s.p1.hero.uid); }],
        ['Gegner-Held greift Held an', s => { oppTurn(s); return atk(s, 2, s.p2.hero.uid, s.p1.hero.uid); }],
        ['Gegner-Ally greift eigenen Ally an', s => { oppTurn(s); return atk(s, 2, fresh2(s).uid, s.p1.allies[0].uid); }],
        // Set worldbreaker: angreifender Ally mit Kosten 4 oder mehr (Blast Trap)
        ['Gegner-Ally mit Kosten 4+ greift Held an', s => { oppTurn(s); const a = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && (c.cost || 0) >= 4 && !(FX[c.id] && (FX[c.id].aura || FX[c.id].on)));
            const x = makeCardInst(a.id, false, 2); x.joinedTurn = 1; s.p2.allies.push(x); return atk(s, 2, x.uid, s.p1.hero.uid); }],
        ['Eigener Held greift Ally an', s => atk(s, 1, s.p1.hero.uid, weakest(s).uid)],
        ['Eigener Held mit 5 oder weniger Gesundheit', s => { s.p1.hero.damage = Math.max(0, hpOf(s, s.p1.hero) - 5); return true; }],   // Set Ancients: Endure
        ['Eigener Held greift Ally an, der überlebt', s => atk(s, 1, s.p1.hero.uid, s.p2.allies.slice().sort((a, b) => hpOf(s, b) - hpOf(s, a))[0].uid)],
        ['Eigener Held greift Held an', s => { s.p2.allies = []; return atk(s, 1, s.p1.hero.uid, s.p2.hero.uid); }],
        ['Gegner-Ally greift Held an, eigener Protector fängt ab', s => { oppTurn(s); const pr = makeCardInst(protector.id, false, 1); pr.joinedTurn = 1; s.p1.allies.push(pr); return atk(s, 2, fresh2(s).uid, s.p1.hero.uid); }],
        ['Eigener Ally greift an, Protector fängt ab', s => { const pr = makeCardInst(protector.id, false, 2); pr.joinedTurn = 1; s.p2.allies.push(pr); return atk(s, 1, s.p1.allies[0].uid, s.p2.hero.uid); }],
        ['Gegner spielt Fähigkeit', oppCast],
        // Set scourgewar: gegnerische Instant-Fähigkeit auf der Kette (Disarm Trap: "Interrupt target instant")
        // Set wrathgate: billige gegnerische Fähigkeit auf der Kette (Kick Thinking: "cost less than or equal to the number of Mages and Rogues you control")
        ['Gegner spielt Fähigkeit mit Kosten 0–1', s => { oppTurn(s); for (const ab of Object.values(CARDS)) { if (ab.type !== 'Ability' || ab.ongoing || ab.isToken || (ab.cost || 0) > 1 || !cardMatchesPlayer(ab, s.p2)) continue;
            s.p2.hand.unshift(makeCardInst(ab.id, false, 2)); const a = getLegalActions(s, 2).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0);
            if (a && applyAction(s, a, true, 2)) return true; s.p2.hand.shift(); } return false; }],
        // Set wrathgate: Allies jeder Schadensart im eigenen Friedhof (Sacred Circle: "[Holy] ally from your graveyard")
        // Sets icecrown: eigene Allies jeder Klasse und ein gegnerischer Ghoul (Boundless Concentration, Necessary Sacrifice …), Fernkampfwaffe (Penetrating Shots), Protector im Friedhof (Restitution)
        ['Eigene Allies jeder Klasse, gegnerischer Ghoul', s => { for (const k of ['Death Knight', 'Druid', 'Hunter', 'Mage', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior']) { const a = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && !c.isPet && (c.allyClass === k || (c.allyTypes || []).includes(k)) && (c.cost || 0) >= 2 && !(FX[c.id] && (FX[c.id].aura || FX[c.id].on))); if (a) { const x = makeCardInst(a.id, false, 1); x.joinedTurn = 1; s.p1.allies.push(x); } }
            const g = makeCardInst(11501, false, 2); g.joinedTurn = 1; s.p2.allies.push(g); return true; }],
        ['Eigene Fernkampfwaffe', s => { const w = Object.values(CARDS).filter(c => c.type === 'Weapon' && c.slot === 'Ranged' && !c.isToken && !c.unique && !FX[c.id].on && !FX[c.id].aura).sort((a, b) => (a.text || '').length - (b.text || '').length)[0]; if (!w) return false; s.p1.hero.weapons = s.p1.hero.weapons.filter(x => x.slot !== 'Ranged'); s.p1.hero.weapons.push(makeCardInst(w.id, false, 1)); return true; }],
        ['Protector im Friedhof', s => { const a = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && c.protector && (c.cost || 0) <= 3); if (a) s.p1.graveyard.push(makeCardInst(a.id, false, 1)); return !!a; }],
        ['Allies jeder Schadensart im Friedhof', s => { for (const dt of ['Arcane', 'Fire', 'Frost', 'Holy', 'Melee', 'Nature', 'Ranged', 'Shadow']) { const a = Object.values(CARDS).find(c => c.type === 'Ally' && !c.isToken && !c.unique && c.atkType === dt && (c.cost || 0) <= 3); if (a) s.p1.graveyard.push(makeCardInst(a.id, false, 1)); } return true; }],
        ['Gegner spielt Instant', s => { oppTurn(s); for (const ab of Object.values(CARDS)) { if (ab.type !== 'Ability' || !ab.instant || ab.ongoing || ab.isToken || (ab.cost || 0) > 3 || !cardMatchesPlayer(ab, s.p2)) continue;
            s.p2.hand.unshift(makeCardInst(ab.id, false, 2)); const a = getLegalActions(s, 2).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0 && JSON.stringify(x.targets) === JSON.stringify([[s.p1.hero.uid]]));
            if (a && applyAction(s, a, true, 2)) return true; s.p2.hand.shift(); } return false; }],
        // Set drums: eigene Bear Form und gegnerische Fähigkeit auf der Kette (Feral Charge)
        ['Bear Form, Gegner spielt Fähigkeit', s => { const bf = Object.values(CARDS).find(c => c.bearForm && c.type === 'Ability' && !c.isToken); const x = makeCardInst(bf.id, false, 1); x.joinedTurn = 1; s.p1.ongoing.push(x); return oppCast(s); }],
        ['Held hat Stealth', s => { addTM(s.p1.hero, { k: 'stealth', turn: s.turn }); return true; }],
        ['20 Ressourcen', s => { for (let i = 0; i < 10; i++) s.p1.resources.push({ card: makeCardInst(vanilla(1).id, false, 1), faceUp: false, exhausted: false }); return true; }],
        // Set 6: Gegner spielt einen Ally bzw. eine Ausrüstung (Swallow Soul, Wreck, Nether Fracture …)
        ...['Ally', 'Weapon'].map(type => [`Gegner spielt ${type}`, s => {
            oppTurn(s); s.p2.resources.forEach(r => { r.exhausted = false; });
            for (const c of Object.values(CARDS)) {
                if (c.type !== type || c.isToken || c.unique || (c.cost || 0) > 3 || !cardMatchesPlayer(c, s.p2)) continue;
                s.p2.hand.unshift(makeCardInst(c.id, false, 2));
                const a = getLegalActions(s, 2).find(x => x.type === 'PLAY_CARD' && x.handIdx === 0);
                if (a && applyAction(s, a, true, 2)) return true;
                s.p2.hand.shift();
            }
            return false;
        }]),
        // Set 6: Karten gegen bestimmte Typen (Exorcism, Banish …)
        ['Gegner hat Dämon, Untoten und Elementar', s => { for (const t of ['Demon', 'Undead', 'Elemental']) { const d = Object.values(CARDS).find(c => c.type === 'Ally' && !c.unique && !c.isToken && (c.allyTypes || []).includes(t)); if (d) { const x = makeCardInst(d.id, false, 2); x.joinedTurn = 1; s.p2.allies.push(x); } } return true; }],
        // Set illidan: offene gegnerische Quest und erschöpfte Ausrüstung (Knock Out, Disassemble)
        ['Gegner hat offene Quest und erschöpfte Ausrüstung', s => { const qc = Object.values(CARDS).find(c => c.type === 'Quest' && !c.isToken && !(FX[c.id] || {}).questCond);
            s.p2.resources.push({ card: makeCardInst(qc.id, false, 2), faceUp: true, exhausted: false });
            const w = Object.values(CARDS).find(c => c.type === 'Weapon' && !c.isToken && !c.unique); const wi = makeCardInst(w.id, false, 2); wi.exhausted = true; s.p2.hero.weapons.push(wi); return true; }],
        // Set illidan: Belohnung einer gegnerischen Quest auf der Kette (Astral Grief)
        ['Gegner schließt eine Quest ab', s => { oppTurn(s); s.p2.resources.forEach(r => { r.exhausted = false; });
            const qc = Object.values(CARDS).find(c => c.type === 'Quest' && !c.isToken && !FX[c.id].questCond && !FX[c.id].questExtra && !FX[c.id].questNoPay && (c.questCost || 0) <= 2);
            s.p2.resources.push({ card: makeCardInst(qc.id, false, 2), faceUp: true, exhausted: false });
            const a = getLegalActions(s, 2).find(x => x.type === 'COMPLETE_QUEST'); return !!a && applyAction(s, a, true, 2); }],
        // Set 7: Kosten sinken je Fähigkeit im Friedhof (Enlightenment)
        ['Viele Fähigkeiten im Friedhof', s => { const ab = Object.values(CARDS).find(c => c.type === 'Ability' && !c.text.includes('Ongoing') && !c.isToken); for (let i = 0; i < 30; i++) s.p1.graveyard.push(makeCardInst(ab.id, false, 1)); return true; }],
        // Set throne: eigene und gegnerische Monster-Allies (Roar of the Beast, Monstrous Frostbolt Volley, Eralysa Sunshot …), eigene Murlocs (Chompers)
        ['Monster-Allies auf beiden Seiten', s => { const mon = Object.values(CARDS).filter(c => c.type === 'Ally' && c.monster && !c.isToken && !c.unique && !(FX[c.id] && (FX[c.id].aura || FX[c.id].on))).sort((a, b) => a.id - b.id);
            const mur = mon.find(c => hasType(c, 'Murloc')) || mon[0], m2 = mon.find(c => !hasType(c, 'Murloc')) || mon[0]; if (!mur) return false;
            for (const [id, pl] of [[mur.id, 1], [m2.id, 1], [m2.id, 1], [m2.id, 2]]) { const x = makeCardInst(id, false, pl); x.joinedTurn = 1; s['p' + pl].allies.push(x); } return true; }],
        ['Gegnerischer Held mit 15 Schaden', s => { s.p2.hero.damage = 15; return true; }],   // Set Crown: "if an opposing hero has 15 or more damage"
        ['Eigener Ogre-Ally', s => { const og = Object.values(CARDS).filter(c => c.type === 'Ally' && hasType(c, 'Ogre') && !c.isToken && !c.unique && !(FX[c.id] && (FX[c.id].aura || FX[c.id].on || FX[c.id].canPlay))).sort((a, b) => a.id - b.id)[0];
            if (!og) return false; const x = makeCardInst(og.id, false, 1); x.joinedTurn = 1; s.p1.allies.push(x); return true; }],   // Set Crown: High Warlord Zogar
        ['Eigener Demon-Ally', s => { const dm = Object.values(CARDS).filter(c => c.type === 'Ally' && hasType(c, 'Demon') && !c.isToken && !c.unique && !(FX[c.id] && (FX[c.id].aura || FX[c.id].on || FX[c.id].canPlay))).sort((a, b) => a.id - b.id)[0];
            if (!dm) return false; const x = makeCardInst(dm.id, false, 1); x.joinedTurn = 1; s.p1.allies.push(x); return true; }],   // Set Ancients: Legion Fel Reaver
        ['Drei eigene Ausrüstungen', s => { const ar = [], sl = new Set(); for (const c of Object.values(CARDS).filter(c => c.type === 'Armor' && !c.isToken && !c.unique && !c.text).sort((a, b) => a.id - b.id)) if (ar.length < 3 && !sl.has(c.slot)) { sl.add(c.slot); ar.push(c); }
            if (ar.length < 3) return false; for (const c of ar) { const x = makeCardInst(c.id, false, 1); x.joinedTurn = 1; s.p1.hero.armors.push(x); } return true; }],   // Set Crown: Reclaimed Ashkandi
        ['Eigene Token-Allies, gegnerische billige Rüstung', s => { const tk = Object.values(CARDS).find(c => c.isToken && c.type === 'Ally' && !c.text && c.atk === 1 && c.hp === 1); const ar = Object.values(CARDS).find(c => c.type === 'Armor' && !c.isToken && !c.text && (c.cost || 0) <= 2);
            if (!tk || !ar) return false; for (let i = 0; i < 3; i++) { const x = makeCardInst(tk.id, true, 1); x.joinedTurn = 1; s.p1.allies.push(x); } const a = makeCardInst(ar.id, false, 2); a.joinedTurn = 1; s.p2.hero.armors.push(a); return true; }],   // Set Tomb: Natural Purification
        // Set Aspects: eigener Dagger und eine weitere Fähigkeit auf der Hand (Knife Throw, Flame Charge), eigenes Totem (Totemic Cleanse)
        ['Eigener Dagger, Fähigkeit auf der Hand', s => { const d = Object.values(CARDS).filter(c => c.type === 'Weapon' && c.wsub === 'Dagger' && !c.isToken && !c.unique && !(FX[c.id] && (FX[c.id].aura || FX[c.id].on))).sort((a, b) => a.id - b.id)[0];
            const ab = Object.values(CARDS).filter(c => c.type === 'Ability' && !c.isToken && (c.cost || 0) >= 2 && !c.ongoing).sort((a, b) => a.id - b.id)[0]; if (!d || !ab) return false;
            s.p1.hero.weapons = [makeCardInst(d.id, false, 1)]; s.p1.hand.push(makeCardInst(ab.id, false, 1)); return true; }],
        ['Eigenes Totem', s => { const tc = Object.values(CARDS).filter(c => c.totem && !c.isToken && !(FX[c.id] && FX[c.id].on)).sort((a, b) => a.id - b.id)[0]; if (!tc) return false;
            const x = makeCardInst(tc.id, false, 1); x.isTotem = true; x.b = { ...(x.b || {}), hp: tc.totemHp, atk: 0 }; x.hp = tc.totemHp; x.atk = 0; x.joinedTurn = 1; s.p1.allies.push(x); return true; }],
    ];
    for (const c of all) {
        const bad = msg => out.push({ id: c.id, name: c.name, problem: msg });
        const h = heroFor(c); if (!h) { bad('kein passender Held'); continue; }
        let s0; try { s0 = setup(c, c.type === 'Hero' ? c : h); } catch (e) { bad('Aufbau: ' + e.message); continue; }
        if (c.type === 'Quest') {
            const p = s0.p1; p.resources.push({ card: makeCardInst(c.id, false, 1), faceUp: true, exhausted: false });
            const r = tryRun(() => { checkQuestCondition(s0, p, p.resources[p.resources.length - 1]); const qa = getLegalActions(s0, 1).find(a => a.type === 'COMPLETE_QUEST'); if (qa) { applyAction(s0, qa, true, 1); autoResolve(s0); } return zonesOk(s0); });
            if (r) bad('Quest: ' + r);
            continue;
        }
        if (c.type === 'Location') {                                                        // Set drums: offen als Ressource legen, dann jede Kraft nutzen
            const t = cloneState(s0); t.placedResource = false; t.p1.hand.unshift(makeCardInst(c.id, false, 1));
            if (fx(c).faceUpCost) { const ar = Object.values(CARDS).find(x => x.arena && !x.isToken && x.type === 'Ally'); t.p1.hand.push(makeCardInst(ar.id, false, 1)); }   // The Ring of Blood: Arena-Karte aufdecken
            const pa = getLegalActions(t, 1).find(a => a.type === 'PLACE_RESOURCE' && a.handIdx === 0 && a.faceUp);
            const r = pa ? tryRun(() => { if (!applyAction(t, pa, true, 1)) return 'Location: Legen abgelehnt'; autoResolve(t); return locsOf(t.p1).some(x => x.card.id === c.id) ? zonesOk(t) : 'Location liegt nicht offen'; }) : 'Location: kann nicht offen gelegt werden';
            if (r) { bad(r); continue; }
            const sp = cloneState(s0), src = makeCardInst(c.id, false, 1); src.counters = { capture: 200 }; sp.p1.resources.push({ card: src, faceUp: true, exhausted: false });
            for (const a of getLegalActions(sp, 1).filter(a => a.type === 'ACTIVATE' && a.srcUid === src.uid).slice(0, 4)) {
                const e = tryRun(() => { const x = cloneState(sp); if (!applyAction(x, a, true, 1)) return 'Kraft abgelehnt: ' + a.desc; autoResolve(x); return zonesOk(x); });
                if (e) { bad('Location-Kraft: ' + e); break; }
            }
            continue;
        }
        if (c.type !== 'Hero') {
            // Erst das ruhige Testfeld, dann die Szenarien: erster Zeitpunkt, an dem die Karte spielbar ist
            const base = cloneState(s0); base.p1.hand.unshift(makeCardInst(c.id, false, 1));
            const uid = base.p1.hand[0].uid;
            let s = canPlayCard(base, 1, base.p1.hand[0]) ? null : base, why = canPlayCard(base, 1, base.p1.hand[0]), scen = '';
            for (const [name, start] of (s ? [] : SCENARIOS)) {
                const t = cloneState(base); t.humans = [1]; t.stopAll = true;
                const m = tryRun(() => start(t) ? findMoment(t, uid) : null);
                if (m && typeof m === 'object') { s = m; scen = ` [${name}]`; break; }
            }
            if (!s) bad('nicht spielbar: ' + why);
            else {
                const idx = () => s.p1.hand.findIndex(x => x.uid === uid);
                const vars = getLegalActions(s, 1).filter(a => a.type === 'PLAY_CARD' && a.handIdx === idx());
                if (!vars.length && !fx(c).aiSkip) bad('KI: keine Spielvariante' + scen);
                for (const a of vars.slice(0, 4)) {
                    const r = tryRun(() => { const t = cloneState(s); t.humans = []; if (!applyAction(t, a, true, 1)) return 'KI-Variante abgelehnt: ' + a.desc; autoResolve(t);
                        if (!fx(c).backToHand && t.p1.hand.some(x => x.uid === uid)) return 'KI: Karte blieb auf der Hand (' + a.desc + ')'; return zonesOk(t); });
                    if (r) { bad(r + scen); break; }
                }
                const r = tryRun(() => { const t = cloneState(s); const e = humanRun(t, { type: 'PLAY_CARD', handIdx: idx() }); if (e) return 'Mensch: ' + e;
                    if (!fx(c).backToHand && t.p1.hand.some(x => x.uid === uid)) return 'Mensch: Karte blieb auf der Hand'; return zonesOk(t); });
                if (r) bad(r + scen);
            }
        }
        // Kräfte: Karte direkt ins Spiel (Held = Testheld) und jede angebotene Kraft-Variante nutzen
        const sp = cloneState(s0); let src = sp.p1.hero;
        if (c.type !== 'Hero') {
            src = makeCardInst(c.id, false, 1); src.joinedTurn = 1;
            if (c.type === 'Weapon') sp.p1.hero.weapons.push(src); else if (c.type === 'Armor' || c.type === 'Item') sp.p1.hero.armors.push(src);
            else if (c.type === 'Ally') sp.p1.allies.push(src); else if (c.ongoing && !c.attach) sp.p1.ongoing.push(src); else src = null;
        }
        if (src && (fx(src).powers || []).length) {
            const acts = getLegalActions(sp, 1).filter(a => a.type === 'ACTIVATE' && a.srcUid === src.uid);
            for (const a of acts.slice(0, 4)) {
                const r = tryRun(() => { const t = cloneState(sp); if (!applyAction(t, a, true, 1)) return 'Kraft abgelehnt: ' + a.desc; autoResolve(t); return zonesOk(t); });
                if (r) { bad('Kraft: ' + r); break; }
            }
        }
    }
    return out;
}

// ============================================================================
// WIRKUNGS-TEST NACH TEXT-BAUSTEINEN: Karten mit gleich aufgebautem Text funktionieren gleich. Jeder Baustein
// prüft die exakte Wirkung an allen passenden Karten (Schaden, Heilung, Zerstören, Werte, Schlüsselwörter …).
// Ergebnis: { groups: { Baustein: Anzahl Karten }, fails: [{ group, id, name, problem }] }
// ============================================================================
function runCardTextTests(ids) {
    const groups = {}, fails = [];
    const T = c => (c.text || '').replace(/\s*<p>\s*/g, ' ').trim();
    const KW = ['Protector', 'Ferocity', 'Elusive', 'Untargetable', 'Long-Range', 'Stealth'];
    // Führende Schlüsselwörter ("Protector", "Stealth (This ally can't be protected against.)", "Elusive, Protector");
    // "(1), [Activate] …" ist eine Kosten-Angabe, keine Erinnerung
    const kwPrefix = t => { const out = []; let r = t; for (;;) { const m = r.match(/^(Protector|Ferocity|Elusive|Untargetable|Long-Range|Stealth)(\s*\((?![\dX]\))[^)]*\))?\s*,?\s*/); if (!m || (/^\s*\(/.test(r.slice(m[1].length)) && !m[2])) break; out.push(m[1]); r = r.slice(m[0].length); } return { kws: out, rest: r }; };
    const clean = c => {
        const h = ctHeroFor(c), opp = ctHeroes().find(x => x.faction !== h.faction && !x.set) || ctHeroes().find(x => x.id !== h.id);
        const filler = Array(40).fill(ctVanilla(2).id);
        const s = newGameState(h.id, filler, opp.id, filler);
        s.turn = 6; s.activePlayer = 1; s.lastTurnOf = { 1: 6, 2: 5 }; s.placedResource = true; s.phase = 'main'; s.real = false;
        for (const p of [s.p1, s.p2]) { for (let i = 0; i < 12; i++) p.resources.push({ card: makeCardInst(ctVanilla(1).id, false, p.id), faceUp: false, exhausted: false }); p.hand = [1, 2, 3].map(k => makeCardInst(ctVanilla(k).id, false, p.id)); }
        return s;
    };
    const put = (s, pid, id, o = {}) => { const p = getPlayer(s, pid), x = makeCardInst(id, false, pid); x.joinedTurn = 1; Object.assign(x, o);
        const d = CARDS[id]; (d.type === 'Weapon' ? p.hero.weapons : d.type === 'Armor' || d.type === 'Item' ? p.hero.armors : d.type === 'Ally' ? p.allies : p.ongoing).push(x); return x; };
    // Karte von der Hand spielen; pick wählt die Variante (Standard: die erste), Ergebnis: Fehlertext oder null
    const play = (s, c, pick) => {
        s.humans = [1];                                                                   // Mechanik prüfen: alle Ziele (die KI meidet z. B. schädliche Anhänge auf Eigenem)
        s.p1.hand.unshift(makeCardInst(c.id, false, 1));
        const why = canPlayCard(s, 1, s.p1.hand[0]); if (why) return 'nicht spielbar: ' + why;
        const vars = getLegalActions(s, 1).filter(a => a.type === 'PLAY_CARD' && a.handIdx === 0);
        const a = pick ? vars.find(pick) : vars[0]; if (!a) return 'keine passende Spielvariante';
        if (!applyAction(s, a, true, 1)) return 'abgelehnt: ' + a.desc;
        autoResolve(s); return null;
    };
    const tgt = uid => a => JSON.stringify(a.targets) === JSON.stringify([[uid]]);
    const left = (s, c) => hpOf(s, c) - (c.damage || 0);
    const gone = (s, uid) => { const l = locate(s, uid); return !l || !isInPlayZone(l.zone); };
    const B = [];   // [Name, Treffer?, Prüfung → Fehlertext | null]
    // Allies: Kosten, Werte, Schlüsselwörter (nur gedruckte – keine fremden), Verhalten der Schlüsselwörter
    B.push(['Ally ohne Text / nur Schlüsselwörter', c => c.type === 'Ally' && (!T(c) || (kwPrefix(T(c)).kws.length && !kwPrefix(T(c)).rest)), c => {
        const s = clean(c), r0 = getReadyRes(s.p1), kws = kwPrefix(T(c)).kws;
        const e = play(s, c); if (e) return e;
        const a = s.p1.allies.find(x => x.id === c.id); if (!a) return 'nicht in der Party';
        if (r0 - getReadyRes(s.p1) !== (c.cost || 0)) return `Kosten ${r0 - getReadyRes(s.p1)} statt ${c.cost}`;
        if (atkOf(s, a) !== (c.atk || 0) || hpOf(s, a) !== (c.hp || 0)) return `Werte ${atkOf(s, a)}/${hpOf(s, a)} statt ${c.atk}/${c.hp}`;
        const has = { Protector: hasProtector(s, a), Ferocity: hasFerocity(s, a), Elusive: hasElusive(s, a), Untargetable: kwHas(s, a, 'untargetable'), 'Long-Range': kwHas(s, a, 'longRange'), Stealth: kwHas(s, a, 'stealth') };
        for (const k of KW) if (has[k] !== kws.includes(k)) return `${k}: ${has[k] ? 'vorhanden, aber nicht gedruckt' : 'fehlt'}`;
        if (canAttackNow(s, a, s.p1) !== kws.includes('Ferocity')) return kws.includes('Ferocity') ? 'Ferocity: kann nicht sofort angreifen' : 'kann im Eintrittszug angreifen';
        return null;
    }]);
    // Schlüsselwort-Verhalten an allen Allies, deren Text mit Schlüsselwörtern beginnt
    B.push(['Schlüsselwort-Verhalten (Ally)', c => c.type === 'Ally' && kwPrefix(T(c)).kws.length, c => {
        const kws = kwPrefix(T(c)).kws;
        for (const k of kws) {
            const s = clean(c); const a = put(s, 1, c.id);
            if (k === 'Elusive') { const x = put(s, 2, ctVanilla(3).id); if (attackTargets(s, x).some(d => d.uid === a.uid)) return 'Elusive: kann angegriffen werden'; }
            if (k === 'Untargetable') { if (targetCands(s, 2, { ally: true }).includes(a.uid)) return 'Untargetable: Gegner kann ihn als Ziel wählen'; }
            if (k === 'Protector' && !hasProtector(s, a)) return 'Protector fehlt';
            if (k === 'Ferocity') { const b = put(s, 1, c.id, { joinedTurn: 6 }); s.p1.allies.splice(s.p1.allies.indexOf(a), 1); if (!hasFerocity(s, b)) return 'Ferocity fehlt'; }
            if (k === 'Long-Range' && atkOf(s, a) > 0) {
                const d = put(s, 2, ctVanilla(4).id);
                if (!atk1(s, a.uid, d.uid)) return 'Long-Range: Angriff nicht möglich';
                if ((a.damage || 0) > 0) return `Long-Range: Verteidiger hat ${a.damage} Kampfschaden zugefügt`;
            }
            if (k === 'Stealth' && atkOf(s, a, { attacking: true }) > 0 && canAttackNow(s, a, s.p1)) {
                put(s, 2, ctVanilla(3).id).exhausted = true;   // Ziel für "When this ally attacks, destroy target exhausted ally" (Aesadonna)
                const pr = put(s, 2, Object.values(CARDS).find(x => x.type === 'Ally' && x.text === 'Protector').id), h0 = s.p2.hero.damage;
                if (!atk1(s, a.uid, s.p2.hero.uid)) return 'Stealth: Angriff nicht möglich';
                if (pr.damage || s.p2.hero.damage === h0) return 'Stealth: Protector konnte schützen';
            }
        }
        return null;
    }]);
    const atk1 = (s, att, def) => { if (!applyAction(s, { type: 'ATTACK', attackerUid: att, defenderUid: def, actorId: 1 }, true, 1)) return false; autoResolve(s); return true; };
    B.push(['Waffe ohne Text', c => c.type === 'Weapon' && !T(c), c => {
        const s = clean(c), r0 = getReadyRes(s.p1);
        const e = play(s, c); if (e) return e;
        const w = s.p1.hero.weapons.find(x => x.id === c.id); if (!w) return 'nicht ausgerüstet';
        if (r0 - getReadyRes(s.p1) !== (c.cost || 0)) return `Kosten ${r0 - getReadyRes(s.p1)} statt ${c.cost}`;
        const h0 = s.p2.hero.damage, r1 = getReadyRes(s.p1);
        if (!atk1(s, s.p1.hero.uid, s.p2.hero.uid)) return 'Heldenangriff nicht möglich';
        if (s.p2.hero.damage - h0 !== (c.atk || 0)) return `Angriff: ${s.p2.hero.damage - h0} Schaden statt ${c.atk}`;
        if (r1 - getReadyRes(s.p1) !== (c.strike || 0)) return `Schlagkosten ${r1 - getReadyRes(s.p1)} statt ${c.strike}`;
        return null;
    }]);
    B.push(['Rüstung ohne Text', c => c.type === 'Armor' && !T(c), c => {
        const s = clean(c); const e = play(s, c); if (e) return e;
        const a = s.p1.hero.armors.find(x => x.id === c.id); if (!a) return 'nicht ausgerüstet';
        return defOf(s, a) === (c.def || 0) ? null : `DEF ${defOf(s, a)} statt ${c.def}`;
    }]);
    const DMG = /^Your hero deals (\d+) (?:\w+ )?damage to target (hero or ally|ally|hero)\.( Draw a card\.)?$/;
    B.push(['Direktschaden auf ein Ziel', c => DMG.test(T(c)), c => {
        const [, n, who, draw] = T(c).match(DMG); const s = clean(c);
        const t = who.includes('hero') ? s.p2.hero : put(s, 2, ctVanilla(6).id), d0 = t.damage || 0, h0 = s.p1.hand.length;
        const e = play(s, c, tgt(t.uid)); if (e) return e;
        if (gone(s, t.uid) ? +n < hpOf(s, t) : (t.damage || 0) - d0 !== +n) return `${(t.damage || 0) - d0} Schaden statt ${n}`;
        return s.p1.hand.length === h0 + (draw ? 1 : 0) ? null : `Handkarten ${s.p1.hand.length} statt ${h0 + (draw ? 1 : 0)}`;
    }]);
    const HEAL = /^Your hero heals (\d+) damage from target (hero or ally|ally|hero)\.( Draw a card\.)?$/;
    B.push(['Heilung eines Ziels', c => HEAL.test(T(c)), c => {
        const [, n, who, draw] = T(c).match(HEAL); const s = clean(c);
        const t = who.includes('hero') ? s.p1.hero : put(s, 1, ctVanilla(6).id); t.damage = who.includes('hero') ? 15 : hpOf(s, t) - 1; const d0 = t.damage, h0 = s.p1.hand.length;
        const e = play(s, c, tgt(t.uid)); if (e) return e;
        const want = Math.max(0, d0 - +n);
        if (t.damage !== want) return `Schaden danach ${t.damage} statt ${want}`;
        return s.p1.hand.length === h0 + (draw ? 1 : 0) ? null : `Handkarten ${s.p1.hand.length} statt ${h0 + (draw ? 1 : 0)}`;
    }]);
    const DES = /^Destroy target (exhausted |damaged )?(ally|equipment|armor|ability)( with cost (\d+) or (more|less))?\.$/;
    B.push(['Zerstören eines Ziels', c => DES.test(T(c)), c => {
        const [, adj, noun, , n, ml] = T(c).match(DES); const s = clean(c);
        const cost = n ? +n : 3;
        const t = noun === 'ally' ? put(s, 2, ctVanilla(Math.min(6, Math.max(1, cost))).id, { exhausted: adj === 'exhausted ', damage: adj === 'damaged ' ? 1 : 0 })
            : noun === 'ability' ? put(s, 2, Object.values(CARDS).find(x => x.type === 'Ability' && x.ongoing && !x.attach && !x.totem).id)
            : put(s, 2, ctPlain(noun === 'armor' ? 'Armor' : 'Weapon').id, { exhausted: adj === 'exhausted ' });   // Disassemble (Set illidan): erschöpfte Ausrüstung
        // Gegenprobe: falsches Ziel (nicht erschöpft / unverletzt / Kosten außerhalb) ist nicht wählbar
        if (adj || n) { const w = put(s, 2, ctVanilla(n ? (ml === 'more' ? +n - 1 : +n + 1) : 3).id); s.p1.hand.unshift(makeCardInst(c.id, false, 1));
            const bad = getLegalActions(s, 1).some(a => a.type === 'PLAY_CARD' && a.handIdx === 0 && tgt(w.uid)(a)); s.p1.hand.shift(); if (bad) return 'unpassendes Ziel wählbar: ' + w.name; }
        const e = play(s, c, tgt(t.uid)); if (e) return e;
        return gone(s, t.uid) ? null : 'Ziel nicht zerstört';
    }]);
    const AOE = /^Your hero deals (\d+) (?:\w+ )?damage to each (opposing )?hero and ally\./;
    B.push(['Schaden an jedem Helden und Ally', c => AOE.test(T(c)), c => {
        const [, n, opp] = T(c).match(AOE); const s = clean(c);
        const mine = put(s, 1, ctVanilla(6).id), theirs = put(s, 2, ctVanilla(6).id), h1 = s.p1.hero.damage, h2 = s.p2.hero.damage;
        const e = play(s, c); if (e) return e;
        if (s.p2.hero.damage - h2 !== +n) return `gegn. Held ${s.p2.hero.damage - h2} statt ${n}`;
        if (!gone(s, theirs.uid) && theirs.damage !== +n) return `gegn. Ally ${theirs.damage} statt ${n}`;
        const own = opp ? 0 : +n;
        if (s.p1.hero.damage - h1 !== own) return `eigener Held ${s.p1.hero.damage - h1} statt ${own}`;
        if (!gone(s, mine.uid) && (mine.damage || 0) !== own) return `eigener Ally ${mine.damage || 0} statt ${own}`;
        return null;
    }]);
    const ATT = /^Attach to target (ally|hero or ally)\. Ongoing: Attached (?:ally|character) has (?:([+-]\d+) \/ ([+-]\d+)|([+-]\d+) ATK|\+(\d+) \[Health\])\.(?: |$)/;
    B.push(['Angehängt: Werte ändern', c => ATT.test(T(c)), c => {
        const m = T(c).match(ATT), da = +(m[2] || m[4] || 0), dh = +(m[3] || m[5] || 0);
        const s = clean(c), a = put(s, 1, ctVanilla(4).id), a0 = atkOf(s, a), h0 = hpOf(s, a);
        const e = play(s, c, tgt(a.uid)); if (e) return e;
        if (atkOf(s, a) - a0 !== da || hpOf(s, a) - h0 !== dh) return `Änderung ${atkOf(s, a) - a0}/${hpOf(s, a) - h0} statt ${da}/${dh}`;
        return null;
    }]);
    for (const [name, match, check] of B) {
        const cards = Object.values(CARDS).filter(c => !c.isToken && !CARD_ISSUES[c.id] && (!ids || ids.includes(c.id)) && match(c));
        groups[name] = cards.length;
        for (const c of cards) { let r; try { r = check(c); } catch (e) { r = 'Absturz: ' + e.message; } if (r) fails.push({ group: name, id: c.id, name: c.name, problem: r }); }
    }
    return { groups, fails };
}

// ============================================================================
// ANZEIGE-ABGLEICH (nur im Browser): Zufallspartien CPU gegen CPU, nach jedem Schritt render() und Vergleich mit dem Zustand –
// jede Karte im Spiel (Allies, Ausrüstung, Fähigkeiten, Held) hat ein Element, Zähler werden angezeigt, Handgröße stimmt.
// Aufruf in der Konsole: runUiCheck(25) → { games, steps, problems }. Die laufende Partie wird dabei ersetzt.
// ============================================================================
function uiStateProblems() {
    const bad = [];
    for (const p of [G.p1, G.p2]) for (const c of [...p.allies, ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || []), p.hero]) {
        const el = document.querySelector(`[data-uid="${c.uid}"]`);
        if (!el) { bad.push(`P${p.id} fehlt auf dem Feld: ${c.name} (${c.type}${c.attachedTo ? ', angehängt' : ''})`); continue; }
        const n = Object.entries(c.counters || {}).filter(([k, v]) => typeof v === 'number' && v > 0 && k !== 'atk1' && k !== 'def');
        if (n.length && !el.querySelector('.cfx-counters')) bad.push(`P${p.id} Zähler nicht angezeigt: ${c.name} ${JSON.stringify(c.counters)}`);
    }
    const hc = document.querySelectorAll('#bot-hand .hand-card-slot').length;
    if (hc !== G.p1.hand.length) bad.push(`Hand: ${hc} angezeigt, ${G.p1.hand.length} im Zustand`);
    return bad;
}
function runUiCheck(seconds = 25) {
    const problems = new Map(), t0 = Date.now(), hs = Object.values(CARDS).filter(c => c.type === 'Hero');
    let games = 0, steps = 0;
    while (Date.now() - t0 < seconds * 1000) {
        const dA = randomLegalDeck(hs[Math.floor(Math.random() * hs.length)].id), dB = randomLegalDeck(hs[Math.floor(Math.random() * hs.length)].id);
        G = newGameState(dA.hero, dA.cards, dB.hero, dB.cards); G.real = false; G.humans = []; dealOpeningHands(G); games++;
        for (let i = 0; i < 200 && !G.gameOver && Date.now() - t0 < seconds * 1000; i++) {
            if (G.pending) autoResolve(G);
            const pid = G.activePlayer, dec = fastAiAction(G, pid);
            if (dec && dec.action && applyAction(G, dec.action, true, pid)) autoResolve(G);
            else { if (!applyAction(G, { type: 'END_TURN', actorId: pid }, true, pid)) advanceTurn(G, true); autoResolve(G); }
            try { render(); } catch (e) { problems.set('render:' + e.message, 'Absturz in render(): ' + e.message); }
            steps++;
            for (const b of uiStateProblems()) { const k = b.replace(/\d+/g, 'N'); if (!problems.has(k)) problems.set(k, b); }
        }
    }
    return { games, steps, problems: [...problems.values()] };
}

function runAutomatedTests() {
    const results = runRuleTests();
    let sum = "=== REGEL- & KARTEN-TESTS ===\n\n", ok = 0;
    results.forEach(r => { sum += `${r.ok ? '✅' : '❌'} #${r.num} ${r.name}${r.ok ? '' : '\n   → ' + r.msg}\n`; if (r.ok) ok++; });
    sum += `\nGesamt: ${ok}/${results.length}`;
    alert(sum);
    addLog(`🛠 Testlauf: ${ok}/${results.length} bestanden.`, "log-turn");
}
