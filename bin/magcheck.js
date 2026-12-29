#!/usr/bin/env node
// Magtheridon's Lair prüfen (raid_mag.js): ganze Partien mit verschiedenen Raider-Decks, nach jeder Aktion Regel-Prüfungen, am Ende Statistik je Raid-Karte.
//   node bin/magcheck.js [--seed 1] [--ms 50000] [--ki fast|search] [--budget 150] [--raiders 0] [--swap] [--decks alle|listen|zufall] [--log DATEI: Funde] [--alle DATEI: ganze Partien] [--karten 0/8: jede Raiderkarte einzeln; --deckschutz: nur Karten mit fremdem Deck, Friedhof, Ressourcen] [--json DATEI]
// Ohne --ki handeln und antworten alle zufällig, wie Menschen; mit --ki spielt die CPU. --raiders 0: zufällig 1–5. --swap: tauscht Plätze (Hotseat/Online).
const fs = require('fs'), path = require('path'), vm = require('vm'), PROC = process, ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = PROC.argv.indexOf(k); return i < 0 ? d : PROC.argv[i + 1]; }, run = c => vm.runInThisContext(c);
const FILES = eval(fs.readFileSync(path.join(__dirname, 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {}; globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8').replace(/RESPOND_COUNT = typeof document === 'undefined' && typeof importScripts === 'undefined'/, 'RESPOND_COUNT = false'), { filename: f + '.js' });
const KI = arg('--ki', ''), M = globalThis.MAGCHK = { SEED: +arg('--seed', 1), MS: +arg('--ms', 50000), KI, NR: +arg('--raiders', 0), SWAP: PROC.argv.includes('--swap'), DECKS: arg('--decks', 'alle'), DP: require('./raiddecks.js')(),
    F: {}, C: {}, G: [], LOG: [], cur: '', prompts: {}, games: [], OUT: arg('--alle') ? [] : null, SCHUTZ: PROC.argv.includes('--deckschutz'), PART: arg('--karten') ? arg('--karten').split('/').map(Number) : null };
if (arg('--budget')) run('AI_BUDGET').normal = +arg('--budget');
if (!KI) globalThis.respondOptions = (s, pid) => run('getPriorityActions')(s, pid).map(a => ({ a, gain: 1 }));
const err0 = console.error; console.error = (...a) => M.flag('console.error: ' + a.join(' ').slice(0, 200));
M.flag = m => { const k = m.replace(/\b[a-z]*_?\d{3,}\b/g, 'N'); const e = M.F[k] = M.F[k] || { n: 0, ex: M.cur, log: M.LOG.slice(-60) }; e.n++; };
vm.runInThisContext(require('./raiddecks.js').KARTEN.replace('i < 5 && !s.gameOver', PROC.argv.includes('--deckschutz') ? 'i < 1 && !s.gameOver' : 'i < 5 && !s.gameOver'), { filename: 'karten' });
vm.runInThisContext(`(function () {
    const M = MAGCHK, flag = M.flag, rnd = l => l[Math.floor(Math.random() * l.length)], T0 = Date.now(), over = () => Date.now() - T0 > M.MS;
    const RG = { flags: new Set(), resTurn: 0, resMax: 0 }; globalThis.dlFlag = (s, g, key, msg) => flag(msg.replace(/#\\w+/g, '').replace(/T\\d+/g, ''));
    const isM = id => id > 18200 && id <= 18243, stat = id => M.C[id] = M.C[id] || { seen: 0, play: 0, stop: 0, act: 0, left: 0, turnsIdle: 0, disc: 0, afford: 0 };
    let LIVE = null;                                                                       // nur die echte Partie zählt, nicht die Vorausschau der KI
    onEvt('cardPlayed', (s, d) => { if (s === LIVE && isM(d.card.id)) stat(d.card.id).play++; });
    onEvt('attacks', (s, d) => { if (s !== LIVE) return; const a = findCharacter(s, d.att), t = findCharacter(s, d.def); if (!a) return;
        if (magIsChan(a) && t && t.type !== 'Hero') flag('Channeler greift Ally an'); if (a.id === MAG.CHAINED) flag('Chained Magtheridon greift an'); if (t && t.id === MAG.CHAINED) stat(MAG.CHAINED).stop++;   // erlaubt (Untargetable verbietet nur Ziele), aber wirkungslos
        if (isM(a.id)) stat(a.id).act++; });
    const L0 = L; globalThis.L = (s, m, ...r) => { if (s === LIVE) M.LOG.push('Z' + s.turn + ' P' + s.activePlayer + '    ' + String(m).replace(/<[^>]+>/g, '')); if (M.LOG.length > 20000) M.LOG.splice(0, 5000); return L0(s, m, ...r); };
    const zones = p => [...p.hand, ...p.graveyard, ...(p.removed || []), ...p.allies, ...p.ongoing, ...p.hero.weapons, ...p.hero.armors, ...p.resources.map(r => r.card)].filter(c => c && !c.isToken);
    // R101.3b/c: gegnerische Wirkungen nehmen dem Boss nichts aus Deck, Friedhof und Ressourcen (Ziehen und Nachmischen ausgenommen)
    let drawn = 0; const D0 = drawCards; globalThis.drawCards = (s, p, n, ...r) => { const l0 = p.deck.length, b = s === LIVE && isBoss(s, p.id), v = D0(s, p, n, ...r); if (b) drawn += Math.max(0, l0 - p.deck.length); return v; };
    const guard = (s, what) => { const b = bossP(s), now = { d: b.deck.length, g: b.graveyard.length, r: b.resources.length, t: s.turn, a: s.activePlayer }, x = s._gd; s._gd = now; const dr = drawn; drawn = 0;
        if (!x || x.t !== now.t || isBoss(s, now.a) || M.LOG.slice(-25).some(l => /Sadistic Choice|Raid-Deck leer|Raid deck empty|Power Returns|Rampant/.test(l))) return;
        if (now.d < x.d - dr) flag('BOSS-DECK −' + (x.d - dr - now.d) + ' durch ' + what); if (now.g < x.g) flag('BOSS-FRIEDHOF −' + (x.g - now.g) + ' durch ' + what); if (now.r !== x.r) flag('BOSS-RESSOURCEN ' + (now.r - x.r) + ' durch ' + what); };
    const check = (s, what) => {
        if (!s._seen) s._seen = new Set(); LIVE = s; guard(s, what);
        M.LOG.push('Z' + s.turn + ' P' + s.activePlayer + ' ' + what); if (s.gameOver || !isIdle(s)) return;
        dlCheck(s, RG); const b = bossP(s), h = b.hero, R = s.raid;
        const deck = allPl(s).flatMap(p => [...p.deck, ...zones(p).map(c => c.id)]).filter(id => isM(id) && id !== MAG.BLOOD && !magIsChan({ id }) && id !== MAG.CHAINED && id !== MAG.UNLEASHED);
        if (deck.length !== 65 && !s._bad && allPl(s).every(p => !p.out)) { s._bad = 1; flag('Raid-Deck hat ' + deck.length + ' statt 65 Karten nach ' + what); }
        if (h.id === MAG.CHAINED && h.damage && !M.LOG.some(l => /Barak|legt|put/i.test(l))) flag('Chained Magtheridon hat Schaden nach ' + what);
        if (h.id === MAG.CHAINED && !b.allies.some(magIsChan)) flag('Kein Channeler mehr, aber nicht entfesselt nach ' + what);
        if (h.id === MAG.CHAINED && (R.resPlaced >= 5)) flag('Fünfte Ressource, aber nicht entfesselt');
        if ((h.id === MAG.UNLEASHED) !== !!R.lair || (h.id === MAG.UNLEASHED) !== !!R.cubes) flag('Lair/Cubes passen nicht zur Seite');
        if (h.id === MAG.UNLEASHED && R.blood >= 10 && !h.flipped) flag('Zehn Blood, aber nicht umgedreht nach ' + what);
        if (!(R.blood >= 0) || h.id === MAG.CHAINED && R.blood) flag('Blood falsch: ' + R.blood);
        if (R.cubes) { const on = R.cubes.filter(Boolean); if (new Set(on).size !== on.length) flag('Ein Charakter hält zwei Cubes');
            for (const u of on) { const c = findCharacter(s, u), l = locate(s, u); if (!c || !l) flag('Cube an nicht vorhandenem Charakter nach ' + what); else { if (!c.exhausted) flag('Cube an bereitem Charakter: ' + c.name + ' nach ' + what); /* übernimmt der Boss den Charakter, bleibt der Cube, solange er erschöpft ist */  } } }
        if (b.allies.filter(magIsChan).length + allPl(s).flatMap(p => p.removed || []).filter(magIsChan).length + allPl(s).filter(p => p !== b).flatMap(p => p.allies).filter(magIsChan).length !== 5 && !s._ch && allPl(s).every(p => !p.out)) { s._ch = 1; flag('Channeler verschwunden nach ' + what); }
        if (allPl(s).some(p => p.graveyard.some(magIsChan))) flag('Channeler im Friedhof nach ' + what);
        for (const p of allPl(s)) if (!p.out) for (const o of p.ongoing) if (o.attachedTo && !locate(s, o.attachedTo)) flag('Anhang ohne Wirt: ' + o.name);
        for (const c of b.hand) if (!s._seen.has(c.uid)) { s._seen.add(c.uid); if (isM(c.id)) stat(c.id).seen++; }
    };
    const settle = s => { for (let n = 0; n < 600 && s.pending && !s.gameOver; n++) { const d = s.pending, pid = d.pid; if (M.KI) { autoResolve(s); continue; }
        if (d.kind === 'priority') { const l = getLegalActions(s, pid).filter(a => a.type !== 'PASS' && a.type !== 'END_TURN'), a = l.length && Math.random() < 0.25 ? rnd(l) : { type: 'PASS', actorId: pid }; if (!applyAction(s, a, false, pid)) applyAction(s, { type: 'PASS', actorId: pid }, false, pid); continue; }
        const o = d.opts.filter(x => x.v !== '__cancel'); if (d.src) M.prompts[d.src] = d.prompt; if (!o.length) { flag('Abfrage ohne Möglichkeit: ' + d.prompt); autoResolve(s); return; }
        if (!applyAction(s, { type: 'CHOOSE', v: rnd(o).v, actorId: pid }, false, pid)) { flag('Antwort abgelehnt: ' + d.prompt); autoResolve(s); } } if (s.pending && !s.gameOver) flag('Fenster schließt nicht: ' + (s.pending.prompt || s.pending.kind)); };
    const PA = M.PART;
    if (PA) { const POOL = Object.values(CARDS).filter(c => !c.isToken && !c.raidOnly && (c.type !== 'Hero' || c.masterHero) && !CARD_ISSUES[c.id] && (!M.SCHUTZ || /deck|graveyard|resource/i.test(c.text || '') && /opponent|opposing|player|controller|owner|enemy/i.test(c.text || ''))).map(c => c.id).filter((x, i) => i % PA[1] === PA[0]), S = M.S = { games: 0, turns: 0, over: { boss: 0 } }, PLAYED = new Set();
        return KARTEN({ POOL, PLAYED, S, SEED: M.SEED, MS: M.MS, T0, flag, set: x => { M.cur = x; M.LOG.length = 0; }, step: (s, w) => { M.LOG.push('Z' + s.turn + ' P' + s.activePlayer + ' ' + w); if (/^Beginn mit/.test(w)) { LIVE = s; s._gd = null; drawn = 0; const b = bossP(s); for (let k = 0; b.graveyard.length < 6 && k < 6; k++) if (b.deck.length > 20) b.graveyard.push(makeCardInst(b.deck.pop(), false, b.id)); guard(s, w); } }, settle, check, mk: () => LIVE = newRaidState('mag', [0, 1, 2].map(() => M.DP.pick(M.DECKS))) }); }
    for (let g = 0; !over(); g++) {
        Math.random = seededRandom((M.SEED + g) * 7919); M.cur = 'Seed ' + (M.SEED + g); M.LOG.length = 0; let s, what = 'Aufbau';
        try {
            const n = M.NR || rnd([2, 3, 3, 4, 4, 5]), D = Array.from({ length: n }, () => M.DP.pick(M.DECKS));
            s = LIVE = newRaidState('mag', D); s._seen = new Set(); if (M.KI) { s.humans = []; } else { s.real = false; s.humans = s.pids.slice(); s.stopAll = true; }
            dealOpeningHands(s); if (M.KI) for (const p of s.pids) if (aiWantsMulligan(s, p)) doMulligan(s, p); s._batch = []; raidBegin(s); settle(s);
            const G = { seed: M.SEED + g, n, decks: D.map(d => d.name), ft: 0, unl: 0, nova: 0, cubes: 0 }; let last = -1;
            if (!M.KI && g % 3) for (const i of s.pids) { const p = getPlayer(s, i); if (!isBoss(s, i)) for (let k = 0; k < 5; k++) if (p.deck.length) p.resources.push({ card: makeCardInst(p.deck.pop(), false, i), faceUp: false, exhausted: false });
                if (isBoss(s, i) && g % 3 === 2) { p.allies.filter(magIsChan).forEach(a => destroy(s, a)); process(s); settle(s); magGainBlood(s, rnd([0, 5, 8, 15])); process(s); settle(s); for (let k = 0; k < 8; k++) p.resources.push({ card: makeCardInst(MAG.BLOOD, false, i), faceUp: false, exhausted: false }); drawCards(s, p, 6); } }
            for (let k = 0; k < 4000 && !s.gameOver && !over() && s.turn < 250; k++) {
                if (M.SWAP && isIdle(s) && Math.random() < 0.05) { const l = livePids(s), a = rnd(l), b = rnd(l); if (a !== b) { const sn = s._seen; s = LIVE = pidSwap(s, a, b); s._seen = sn; } }
                const pid = s.activePlayer, bt = isBoss(s, pid);
                if (s.turn !== last) { last = s.turn; if (!G.unl && magUnl(s)) G.unl = s.turn; }
                let a = null;
                if (M.KI) { const dec = M.KI === 'search' ? searchBestAction(s, pid, 'normal') : fastAiAction(s, pid); a = dec && dec.action; if (a && (a.type === 'END_TURN' || a.type === 'PASS')) a = null; if (s._steps === undefined || s._st !== s.turn) { s._st = s.turn; s._steps = 0; } if (s._steps++ > 40) { flag('Mehr als 40 Aktionen in einem Zug: ' + (a ? a.desc || a.type : '')); a = null; } }
                else { const l = getLegalActions(s, pid).filter(x => x.type !== 'END_TURN' && x.type !== 'PASS'), pr = l.filter(x => x.type === 'PLACE_RESOURCE'), cb = l.filter(x => x.key === 'magCube'); if (bt && pr.length) flag('Boss darf Ressource legen'); a = cb.length && Math.random() < 0.3 ? rnd(cb) : pr.length && Math.random() < 0.7 ? rnd(pr) : l.length && Math.random() < 0.85 ? rnd(l) : null; }
                if (a) { const c = a.srcUid ? findCharacter(s, a.srcUid) || (getPlayer(s, pid).graveyard.find(x => x.uid === a.srcUid)) : null; what = a.type + ' ' + (c ? c.name + ':' + a.key : a.desc || '');
                    if (applyAction(s, a, !!M.KI, pid)) { if (a.key === 'magCube') G.cubes++; if (a.type === 'ACTIVATE' && c && isM(c.id)) { stat(c.id).act++; } settle(s); check(s, what); continue; } else if (M.KI) flag('KI-Aktion abgelehnt: ' + what); }
                if (bt && M.KI) { const ready = getReadyRes(getPlayer(s, pid)); for (const c of getPlayer(s, pid).hand) if (isM(c.id)) { const x = stat(c.id); x.turnsIdle++; if (getLegalActions(s, pid).some(y => y.type === 'PLAY_CARD' && (getPlayer(s, pid).hand[y.handIdx] || {}).uid === c.uid)) x.afford++; } }
                const t = s.turn, b = bossP(s), r0 = b.resources.length, bl0 = s.raid.blood, lair0 = s.raid.lair, unl0 = magUnl(s); what = 'Zugende';
                if (!applyAction(s, { type: 'END_TURN', actorId: pid }, !!M.KI, pid)) { const f = getAttackActions(s, pid)[0]; if (f && applyAction(s, f, !!M.KI, pid)) { settle(s); continue; } advanceTurn(s, true); }
                settle(s); check(s, what); if (s.gameOver) break;
                if (lair0 && s.turn === t + 1 && bt && magUnl(s) && s.raid.lair === lair0) flag('Lair am Ende des Boss-Zuges nicht gedreht');
                if (!M.SWAP && s.turn === t + 1 && isBoss(s, s.activePlayer) && bossP(s).resources.length !== r0 + 1) flag('Boss-Zugbeginn: ' + (bossP(s).resources.length - r0) + ' statt 1 Ressource');
                if (!M.SWAP && s.turn === t + 1 && isBoss(s, s.activePlayer) && unl0 && s.raid.blood !== bl0 + 1 && M.KI) flag('Boss-Zugbeginn entfesselt: Blood ' + bl0 + ' → ' + s.raid.blood);
                if (s.turn === t && s.activePlayer === pid && k % 60 === 59) { advanceTurn(s, true); settle(s); }
            }
            G.turn = s.turn; G.w = s.gameOver ? s.winnerTeam || teamOf(s, s.winner) : over() ? 'Zeit' : 'offen'; G.blood = s.raid.blood; G.hp = hpOf(s, bossP(s).hero) - (bossP(s).hero.damage || 0); G.out = s.pids.filter(i => getPlayer(s, i).out).length;
            G.nova = M.LOG.filter(x => /Blast Nova: /.test(x)).length; for (const c of bossP(s).hand) if (isM(c.id)) stat(c.id).left++;
            M.games.push(G); if (M.OUT) M.OUT.push('######## ' + JSON.stringify(G), ...M.LOG);
        } catch (e) { flag('ABSTURZ nach ' + what + ': ' + e.stack.split('\\n').slice(0, 4).join(' | ')); }
        LIVE = null;
    }
})();`, { filename: 'magcheck' });
const done = M.games.filter(g => g.w !== 'Zeit'), by = {}; for (const g of done) by[g.w] = (by[g.w] || 0) + 1;
if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify({ games: M.games, cards: M.C, flags: M.F, prompts: M.prompts }));
if (arg('--log')) fs.writeFileSync(arg('--log'), Object.entries(M.F).map(([k, v]) => `##### ${v.n}× ${k} [${v.ex}]\n${v.log.join('\n')}\n`).join('\n') + '\n##### letzte Partie\n' + M.LOG.join('\n'));
if (M.S) console.log('Einzelkarten: ' + M.S.games + ' gespielt, ' + M.S.over.boss + ' nicht spielbar, ' + M.S.rest + ' offen');
if (M.OUT) fs.writeFileSync(arg('--alle'), M.OUT.join('\n'));
if (!PROC.argv.includes('--still')) { console.log(`${done.length} Partien, ${JSON.stringify(by)}, Ø ${(done.reduce((n, g) => n + g.turn, 0) / Math.max(1, done.length)).toFixed(1)} Züge`);
    for (const [k, v] of Object.entries(M.F).sort((a, b) => b[1].n - a[1].n).slice(0, 25)) console.log(`!! ${v.n}× ${k.slice(0, 260)} [${v.ex}]`);
    const CARDS = run('CARDS'); console.log('nie gespielt: ' + (Object.keys(CARDS).length && [...Array(41).keys()].map(i => 18200 + i).filter(i => (i >= 18203 && i <= 18232 || i >= 18239) && !(M.C[i] || {}).play).map(i => CARDS[i].name).join(', ') || '–')); }
