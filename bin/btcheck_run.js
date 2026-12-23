// Teil von bin/btcheck.js (läuft im Spiel-Kontext)
(function () {
    const { arg, own, errs, out, log } = BTC, SEED = +arg('--seed', 1), N = +arg('--n', 1), NR = +arg('--raiders', 3), LIFE = +arg('--life', 0), MS = +arg('--ms', 50000), KI = arg('--ki', 'fast'), DK = arg('--decks', 'own'), MODE = arg('--mode', 'normal'), B0 = +arg('--boss', 1), HUM = arg('--human', '');
    // Zufallsmensch: beantwortet Abfragen zufällig, spielt in Prioritätsfenstern manchmal eine zufällige Sofort-Aktion
    const rnd = l => l[Math.floor(Math.random() * l.length)];
    const answer = s => { const d = s.pending, pid = d.pid;
        if (d.kind === 'priority') { const l = getLegalActions(s, pid).filter(a => a.type !== 'PASS' && a.type !== 'END_TURN'); const a = l.length && Math.random() < 0.3 ? rnd(l) : { type: 'PASS', actorId: pid }; if (!applyAction(s, a, false, pid)) { if (a.type !== 'PASS') bump(S.refused, a.type); if (!applyAction(s, { type: 'PASS', actorId: pid }, false, pid)) { flag('Passen abgelehnt'); autoResolve(s); } } return; }
        const o = d.opts.filter(x => x.v !== '__cancel'); if (!o.length) { flag('Abfrage ohne Möglichkeit: ' + d.prompt); autoResolve(s); return; }
        if (d.prompt.length > 190) flag('langer Abfragetext: ' + d.prompt.slice(0, 80)); bump(S.asks, (d.src || '?') + ' | ' + d.prompt.replace(/\d+/g, 'N').slice(0, 90));
        if (!applyAction(s, { type: 'CHOOSE', v: rnd(o).v, actorId: pid }, false, pid)) { flag('Antwort abgelehnt: ' + d.prompt); autoResolve(s); } };
    const settle = s => { if (!s.humans || !s.humans.length) return autoResolve(s); for (let n = 0; n < 400 && s.pending && !s.gameOver; n++) { const t1 = Date.now(), pr = s.pending.kind + ' ' + (s.pending.prompt || (s.chain.length ? 'Kette ' + s.chain.map(x => x.card ? x.card.name : x.srcName).join('>') : s.win && s.win.reason)); if (s.humans.includes(s.pending.pid)) answer(s); else autoResolve(s); process(s); const dt = Date.now() - t1; if (dt > (S.maxResp || 0)) S.maxResp = dt; if (dt > 4000) { bump(S.slow, 'Antwort'); if (log) log(`LANGSAM Antwort ${dt} ms nach: ${pr}; Allies ${s.pids.map(i => getPlayer(s, i).allies.length).join('/')} Hand ${s.pids.map(i => getPlayer(s, i).hand.length).join('/')}`); } } };
    if (KI === 'search') AI_BUDGET.normal = +arg('--budget', 150);
    const T0 = Date.now(); let M = null, S = null;                                          // M = echte Partie (KI-Kopien zählen nicht), S = Statistik
    const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
    const nm = id => /^You Are Not/.test(CARDS[id].name) ? 'Event ' + (id - btId(42)) : CARDS[id].name + (id >= 3323 && id < 3360 ? '' : '');
    const L0 = L; L = function (s, m, ...r) { if (s === M && log) log(`T${s.turn} P${s.activePlayer} | ${String(m).replace(/<[^>]+>/g, '')}`); return L0(s, m, ...r); };
    const ids = [...Array.from({ length: 70 }, (_, i) => btId(i + 1)), ...Object.values(BT_AB), ...BT_ALL_MINIONS, ...Object.values(BT_T)];
    for (const id of new Set(ids)) { const f = FX[id]; if (!f) continue;
        if (f.resolve) { const r = f.resolve; f.resolve = (s, it) => { if (s === M) bump(S.resolved, nm(id)); return r(s, it); }; }
        for (const p of f.powers || []) { const r = p.resolve; p.resolve = (s, it, x) => { if (s === M) bump(S.powers, nm(id) + ':' + p.key + (isBoss(s, it.pl) ? '' : ' (Raider)')); return r(s, it, x); }; } }
    onEvt('cardPlayed', (s, d) => { if (s === M && d.card && isBoss(s, d.pid)) bump(S.played, nm(d.card.id)); });
    onEvt('allyEnters', (s, d) => { if (s === M) { const c = findCharacter(s, d.uid); if (c && isBoss(s, d.pid)) bump(S.entered, nm2(c)); } });
    const nm2 = c => CARDS[c.id] ? CARDS[c.id].name : c.name;
    onEvt('damaged', (s, d) => { if (s !== M || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt), p = t && ctrlOf(s, t); if (!p) return; const src = d.src && findCharacter(s, d.src), sp = src && ctrlOf(s, src);
        if (t.type === 'Hero' && !isBoss(s, p)) { bump(S.dmgBoss, s.raid.stage, d.amt); S.taken[s.raidSeat[p]] = (S.taken[s.raidSeat[p]] || 0) + d.amt; bump(S.dmgSrc, src ? nm2(src) + (sp && !isBoss(s, sp) ? ' (Raider!)' : '') : '?', d.amt); }
        if (t === btHero(s)) { if (btImmuneNow(s)) flag('Schaden an immunem Boss'); }
        if (btGhosts(s) && src && isChar(src) && isChar(t) && src !== t) { const a = btCGhost(s, src), b = btCGhost(s, t); if (a !== b && !(src.id === BT_T.CONS && !b)) flag(`Schaden Geist/Nicht-Geist: ${src.name} → ${t.name}`); } });
    const flag = m => { const k = m + ` [Boss ${M.raid.stage}]`; if (!S.flags[k]) S.flags[k] = `T${M.turn} P${M.activePlayer} ×`; bump(S.flagN, k); };
    const cnt = (s) => { const p = bossP(s), chain = (s.chain || []).filter(i => i.card).map(i => i.card), all = allPl(s);
        const inPl = all.flatMap(x => [...x.allies, ...x.ongoing]).filter(c => c.owner === s.raid.boss && !c.isToken && !c.btColl);
        const oth = all.flatMap(x => [...x.hand, ...x.graveyard, ...x.removed, ...(x.id === s.raid.boss ? [] : x.resources.map(r => r.card))]).filter(c => c.owner === s.raid.boss && !c.isToken && !c.btColl);
        const zone = [...inPl, ...oth, ...p.resources.map(r => r.card), ...chain.filter(c => c.owner === s.raid.boss), ...(p.strand || [])], prep = s.chainPrep && s.chainPrep.card ? [s.chainPrep.card] : [];
        const isEv = c => !!c.raidEvent, isMin = c => BT_MINION_SET.has(c.id);
        return { minion: zone.filter(isMin).length + s.raid.minion.length + s.raid.minionGy.filter(c => !c.btColl).length, event: zone.filter(c => isEv(c) && !c.btBetrayer).length + s.raid.events.length + s.raid.eventGy.length, betr: zone.filter(c => c.btBetrayer).length + s.raid.betrayer.length,
            main: zone.filter(c => !isEv(c) && !isMin(c)).length + p.deck.length }; };
    let base = null;
    function check(s, what) {
        if (s.gameOver || !isIdle(s)) return; const p = bossP(s), h = btHero(s);
        const c = cnt(s); if (base) for (const k in base) if (c[k] !== base[k]) { flag(`Kartenzahl ${k}: ${c[k]} statt ${base[k]} nach ${what}`); base[k] = c[k]; }
        if (h.raidGone) flag('kein Boss im Spiel in der Aktionsphase');
        if (h.damage >= hpOf(s, h) && !btImmuneNow(s) && !h.raidGone) flag('Boss mit tödlichem Schaden lebt');
        for (const i of livePids(s)) { const q = getPlayer(s, i); if (!isBoss(s, i) && i !== s.activePlayer && BT_THREAT[s.raid.stage] && q.resources.length > BT_THREAT[s.raid.stage] && S.wrapStage[i] === s.raid.stage) flag('Threat Level überschritten');
            for (const a of q.allies) if (a.damage >= hpOf(s, a) && !a.btDown && !isIndestructible(s, a)) flag('Ally mit tödlichem Schaden lebt: ' + a.name);
            if (q.resources.some(r => !r.card)) flag('leere Ressource'); }
        if (btFaceUp(s).some(e => !e.btOngoing)) flag('Event ohne Ongoing im Spiel');
        if (btLive(s, BT_B.COUNCIL) && p.allies.filter(a => a.council).length !== 4) flag('Council nicht vollzählig');
        if (!btLive(s, BT_B.COUNCIL) && p.allies.some(a => a.council)) flag('Council Member ohne Council');
        if (!btLive(s, BT_B.TERON) && (btGhosts(s) || allPl(s).some(q => q.allies.some(a => a.id === BT_T.CONS)))) flag('Geister oder Constructs ohne Teron');
        if (btSide(s, BT_B.AKAMA, false) && !btTokens(s, BT_T.CHAN).length) flag('Akama ohne Channeler nicht umgedreht');
        if (btSide(s, BT_B.SHRINE, false) && !btTokens(s, BT_T.FRAG).length) flag('Shrine ohne Fragmente nicht umgedreht');
        if (p.resources.some(r => r.faceUp)) flag('offene Ressource beim Boss');
    }
    const pickDecks = () => {
        const fac = Math.random() < 0.5 ? 'Alliance' : 'Horde', sh = l => l.slice().sort(() => Math.random() - 0.5);
        const from = l => sh(l.filter(d => CARDS[d.hero] && CARDS[d.hero].faction === fac)).slice(0, NR).map(d => ({ hero: d.hero, cards: d.cards.slice(), name: d.name || d.id }));
        let r = DK === 'own' ? from(own) : DK === 'game' ? from(GAME_DECKS) : [];
        const hs = sh(Object.values(CARDS).filter(c => c.type === 'Hero' && c.faction === fac && (c.set || 1) === 1 && !CARD_ISSUES[c.id]));
        while (r.length < NR) { const d = randomLegalDeck(hs.pop().id); r.push({ hero: d.hero, cards: d.cards, name: 'Zufall' }); }
        return r;
    };
    for (let g = 0; g < N && Date.now() - T0 < MS; g++) {
        Math.random = seededRandom((SEED * 1000 + g) * 7919);
        const decks = pickDecks(); let s = newRaidState('bt', decks, HUM === 'boss' ? -1 : 0, { mode: MODE });
        S = { seed: SEED * 1000 + g, decks: decks.map(d => `${d.name} (${CARDS[d.hero].name})`), ki: KI, mode: MODE, life: LIFE, resolved: {}, powers: {}, played: {}, entered: {}, drawn: {}, idle: {}, dmgBoss: {}, dmgSrc: {}, taken: {}, turns: {}, flags: {}, flagN: {}, wrapStage: {}, bossTurns: 0, noAtk: 0, lazy: {}, left: 0, deadAt: {}, refused: {}, asks: {}, swaps: 0, slow: {}, rIdle: 0, rTurns: 0 };
        M = s; base = null; errs.length = 0; const printed = {};
        for (const i of s.pids) if (!isBoss(s, i)) { const h = getPlayer(s, i).hero; printed[s.raidSeat[i]] = hpOf(s, h); if (LIFE) { h.b = h.b || { atk: 0, hp: h.hp, def: 0, strike: 0 }; h.b.hp += LIFE - printed[s.raidSeat[i]]; } }
        dealOpeningHands(s); for (const i of s.pids) if (aiWantsMulligan(s, i)) doMulligan(s, i); s._batch = [];
        raidBegin(s); autoResolve(s);
        if (B0 > 1) { btHero(s).raidGone = true; EK.btBossIn(s, { no: B0, cards: [] }); for (let k = 0; k < B0; k++) bossP(s).resources.push({ card: btTopMinion(s), faceUp: false, exhausted: false });
            for (const i of btRaiders(s)) { const p = getPlayer(s, i); for (let k = 0; k < Math.min(BT_THREAT[B0] || 8, B0 + 2); k++) p.resources.push({ card: makeCardInst(p.deck.shift(), false, i), faceUp: false, exhausted: false }); drawCards(s, p, 3); } flushBatch(s); process(s); autoResolve(s); }
        base = cnt(s); let guard = 0, crash = null;
        if (HUM) s.humans = HUM === 'boss' ? [s.raid.boss] : s.pids.filter(i => HUM === 'all' || i !== s.raid.boss);
        try {
            while (!s.gameOver && s.turn < 260 && guard++ < 40000 && Date.now() - T0 < MS) {
                // Sitztausch wie bei Hotseat/Online: hin und zurück muss denselben Zustand ergeben; danach geht es getauscht weiter
                if (HUM && isIdle(s)) { const o = rnd(s.pids.filter(i => i !== 1)), x = pidSwap(s, 1, o), y = pidSwap(x, 1, o), J = z => JSON.stringify(z, (k, v) => k === '_batch' || k === 'fxq' ? undefined : v);
                    if (J(y) !== J(s)) { const a = J(s), b = J(y); let i = 0; while (a[i] === b[i]) i++; flag('Sitztausch verändert den Zustand: ' + a.slice(Math.max(0, i - 60), i + 40)); } x.humans = s.humans.map(i => i === 1 ? o : i === o ? 1 : i); s = M = x; S.swaps++; }
                const pid = s.activePlayer, boss = isBoss(s, pid), t = s.turn; bump(S.turns, s.raid.stage); let steps = 0, atk = false;
                if (boss) { S.bossTurns++; for (const c of bossP(s).hand) S.drawn[c.uid] = nm(c.id); }
                const hot = () => boss ? partyOf(getPlayer(s, pid)).filter(c => canAttackNow(s, c, getPlayer(s, pid)) && atkOf(s, c, { attacking: true }) > 0 && attackTargets(s, c).length) : [];
                const useful = id => { const n = btReach(s).map(i => alliesOf(getPlayer(s, i)).length); return id === BT_AB.FELACID ? n.some(x => x) : id === BT_AB.HATEFUL ? n.includes(1) : id === BT_AB.NEEDLE || id === BT_AB.PRISM || id === BT_AB.PARA ? false : true; };
                while (!s.gameOver && steps < 40 && s.activePlayer === pid && s.turn === t && Date.now() - T0 < MS) {
                    if (s.pending) { settle(s); continue; }
                    if (s.humans && s.humans.includes(pid) && isIdle(s)) { const l = getLegalActions(s, pid).filter(a => a.type !== 'END_TURN'); if (!l.length || Math.random() < 0.12 || steps > 14) break; const a = rnd(l); if (!applyAction(s, a, false, pid)) bump(S.refused, a.type); settle(s); steps++; check(s, a.type); continue; }
                    if (!isIdle(s)) { process(s); settle(s); if (!isIdle(s)) { if (s.activePlayer === pid && s.turn === t && !s.gameOver) flag('hängt in Phase ' + s.phase); break; } }
                    const t1 = Date.now(), dec = KI === 'search' ? searchBestAction(s, pid, 'normal') : fastAiAction(s, pid); if (Date.now() - t1 > 6000) { bump(S.slow, `${dec && dec.action ? dec.action.type : '-'} Boss ${s.raid.stage}`); if (log) log(`LANGSAM ${Date.now() - t1} ms, ${getLegalActions(s, pid).length} Aktionen, Allies ${s.pids.map(i => getPlayer(s, i).allies.length).join('/')}`); } if (!dec || !dec.action || dec.action.type === 'END_TURN') break;
                    const a = dec.action; if (/ATTACK/.test(a.type)) atk = true;
                    if (!applyAction(s, a, true, pid)) { flag(`Aktion der CPU abgelehnt: ${a.type} ${(findCharacter(s, a.srcUid) || {}).name || ''}`); break; }
                    settle(s); steps++; check(s, a.type);
                }
                if (s.gameOver || s.activePlayer !== pid || s.turn !== t) continue;
                if (boss && isIdle(s)) { const p = bossP(s); const hh = hot(); if (hh.length && !atk) S.noAtk++; hh.forEach(c => bump(S.lazy, c.name)); S.left += getReadyRes(p);
                    const l = getLegalActions(s, pid).filter(a => a.type === 'PLAY_CARD'); for (const h of new Set(l.map(a => a.handIdx))) if (useful(p.hand[h].id)) bump(S.idle, nm(p.hand[h].id)); }
                else if (!boss) { S.rTurns++; if (!steps) S.rIdle++; }
                S.wrapStage[pid] = s.raid.stage;
                if (!applyAction(s, { type: 'END_TURN', actorId: pid }, true, pid)) { const f = getAttackActions(s, pid)[0]; if (f && applyAction(s, f, true, pid)) { settle(s); check(s, 'Pflichtangriff'); continue; } flag('Zugende abgelehnt'); advanceTurn(s, true); }
                settle(s); check(s, 'Zugende');
                for (const k in printed) if (!S.deadAt[k] && (S.taken[k] || 0) >= printed[k]) S.deadAt[k] = `Boss ${s.raid.stage}, Zug ${s.turn}`;
            }
        } catch (e) { crash = e.stack.split('\n').slice(0, 5).join(' | '); }
        const dr = {}; Object.values(S.drawn).forEach(n => bump(dr, n)); S.drawn = dr;
        out({ ...S, crash, errs: errs.slice(0, 5), end: s.gameOver ? s.winnerTeam : 'offen', stage: s.raid.stage, turn: s.turn, bossLeft: btLeft(btHero(s)), ms: Date.now() - T0 });
    }
})();
