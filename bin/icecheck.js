#!/usr/bin/env node
// Icecrown Citadel prüfen (raid_ice.js): Zufallspartien – alle Spieler handeln und antworten zufällig, wie Menschen (Prioritätsfenster, Abfragen).
//   node bin/icecheck.js [--seed 1] [--ms 40000] [--swap] [--ki] [--karten [--teil 0/8] [--fertig LISTE.json]] [--log DATEI] [--decks alle|listen|zufall]     höchstens ms lang; --swap: tauscht ab und zu die Plätze (Hotseat/Online), --decks: Raider mit den Decks aus raiddecks.js statt der Box-Decks
// Nach jeder Aktion: jede Karte genau einmal vorhanden, keine Leichen im Spiel, Helm/Frostmourne nie im Friedhof, Zähler von Remorseless Winter.
// Am Ende: welche Raid-Karten aufgelöst bzw. nie gesehen wurden, Abstürze und Endlosschleifen.
const fs = require('fs'), path = require('path'), vm = require('vm'), PROC = process, ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = PROC.argv.indexOf(k); return i < 0 ? d : PROC.argv[i + 1]; }, SEED = +arg('--seed', 1), MS = +arg('--ms', 40000), SWAP = PROC.argv.includes('--swap'), DECKS = arg('--decks', '');
const FILES = eval(fs.readFileSync(path.join(__dirname, 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {}; globalThis.localStorage = { getItem: () => null, setItem: () => {} };
// Zeitgrenzen wie im Browser; ohne --ki bekommt der Zufallsmensch in Fenstern alle Möglichkeiten statt der ausgerechneten Vorschläge (viel mehr Partien je Minute)
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8').replace(/RESPOND_COUNT = typeof document === 'undefined' && typeof importScripts === 'undefined'/, 'RESPOND_COUNT = false'), { filename: f + '.js' });
if (!PROC.argv.includes('--ki')) globalThis.respondOptions = (s, pid) => vm.runInThisContext('getPriorityActions')(s, pid).map(a => ({ a, gain: 1 }));
const NAMES = vm.runInThisContext("CARDS"), S = { games: 0, over: { raid: 0, boss: 0 }, turns: 0 }, FLAGS = {}, SEEN = {}; let CUR = '';
const LOGL = []; let CURS = null;   // letzte Log-Zeilen der Partie; --log schreibt sie je Fund mit
const flag = m => { const k = m.replace(/\d{3,}/g, 'N'); (FLAGS[k] = FLAGS[k] || { n: 0, ex: CUR + ' ' + m, log: LOGL.slice(-70), board: CURS && vm.runInThisContext('dlBoard')(CURS) }).n++; };
const err0 = console.error; console.error = (...a) => flag('console.error: ' + a.join(' ').slice(0, 200));
const PLAYED = new Set(), DP = DECKS ? require('./raiddecks.js')() : null;
globalThis.ICECHK = { DONE: new Set(arg('--fertig') ? JSON.parse(fs.readFileSync(arg('--fertig'), 'utf8')) : []), PROC_ARGS: PROC.argv, PART: arg('--teil', '0/1').split('/').map(Number), PLAYED, DP, S, flag, SEEN, set: x => { CUR = x; LOGL.length = 0; }, step: (s, w) => { CURS = s; LOGL.push(`Z${s.turn} P${s.activePlayer} ${w}`); if (LOGL.length > 400) LOGL.splice(0, 200); }, SEED, MS, SWAP, DECKS };
vm.runInThisContext(require('./raiddecks.js').KARTEN, { filename: 'karten' });
vm.runInThisContext(`(function () {
    const { PROC_ARGS, PART, PLAYED, DP, S, flag, SEEN, set, step, SEED, MS, SWAP, DECKS } = ICECHK, rnd = l => l[Math.floor(Math.random() * l.length)], T0 = Date.now();
    const RG = { flags: new Set(), resTurn: 0, resMax: 0 }; globalThis.dlFlag = (s, g, key, msg) => flag(msg.replace(/#\\w+/g, ''));   // Regel-Check des Detail-Logs (gamelog.js dlCheck)
    onEvt('cardPlayed', (s, d) => { if (!d.card.isToken) PLAYED.add(d.card.id); });
    onEvt('cardPlayed', (s, d) => { if (d.card.id > ICE.BASE && d.card.id <= ICE.BASE + 38) SEEN[d.card.id] = (SEEN[d.card.id] || 0) + 1; });
    const all = s => { const o = []; for (const p of allPl(s)) o.push(...p.deck.map(id => [null, id, 'deck']), ...[...p.hand, ...p.graveyard, ...(p.removed || []), ...p.allies.filter(c => !c.allyRes6 && !c.allyItem9), ...(p.fk || []).map(id => ({ id })), ...p.ongoing, ...p.hero.weapons, ...p.hero.armors, ...p.resources.map(r => r.card)].filter(c => c && !c.isToken).map(c => [c.uid, c.id]));
        for (const it of s.chain || []) if (it.kind === 'card') o.push([it.card.uid, it.card.id]); else if (it.kind === 'resource') o.push([it.res.uid, it.res.id]); return o; };
    const POOL = PROC_ARGS.includes('--karten') ? Object.values(CARDS).filter(c => !c.isToken && !c.raidOnly && (c.type !== 'Hero' || c.masterHero) && !CARD_ISSUES[c.id]).map(c => c.id).filter((x, i) => i % PART[1] === PART[0]).sort(() => Math.random() - 0.5) : null;
    globalThis.L = (s, m) => { if (!s.look) step(s, '   ' + String(m).replace(/<[^>]+>/g, '')); };
    const check = (s, what) => {
        step(s, what);
        if (s.gameOver || !isIdle(s)) return;
        const a = all(s), u = a.map(x => x[0]).filter(Boolean); if (new Set(u).size !== u.length) flag('Karte doppelt nach ' + what);
        dlCheck(s, RG); if (a.length !== s._tot && !allPl(s).some(p => p.hero.weapons.some(w => w.id === 329) || p.hero.id === 3301) && allPl(s).every(p => !p.out)) {   // wer ausscheidet, nimmt seine Karten mit
            if (!s._bad) { s._bad = true; flag('Kartenzahl ' + (a.length > s._tot ? 'zu hoch' : 'zu niedrig') + ' nach ' + what + ': ' + (() => { const x = a.map(e => e[1]), y = (s._ids || []).slice(), pl = []; for (const i of x) { const k = y.indexOf(i); if (k < 0) pl.push('+' + CARDS[i].name); else y.splice(k, 1); } return [...pl, ...y.map(i => '-' + CARDS[i].name)].join(', '); })()); } }
        // Die 60 Karten des Lich King bleiben immer im Spiel, auch wenn Raider ausscheiden, die welche übernommen haben
        const lk = allPl(s).flatMap(p => [...p.deck, ...[...p.hand, ...p.graveyard, ...(p.removed || []), ...p.allies, ...p.ongoing, ...p.hero.weapons, ...p.hero.armors, ...p.resources.map(r => r.card)].filter(c => c && !c.isToken).map(c => c.id)]).filter(id => id > ICE.BASE + 4 && id <= ICE.BASE + 38 && ![IC.BOW, IC.ASH, IC.STAFF].includes(id));
        if (lk.length !== 60 && !s._badLk && !allPl(s).some(p => p.fk)) { s._badLk = true; const y = lk.slice(), m = []; for (const id of ICE_LK_DECK) { const k = y.indexOf(id); if (k < 0) m.push('-' + CARDS[id].name); else y.splice(k, 1); } flag('Lich-King-Karten ' + lk.length + ' (' + m.concat(y.map(i => '+' + CARDS[i].name)).join(', ') + ') nach ' + what); }
        s._ids = a.map(e => e[1]);
        for (const p of allPl(s)) { if (p.out) continue; for (const c of p.allies) if ((c.damage || 0) >= hpOf(s, c) && !isIndestructible(s, c)) flag('Ally mit tödlichem Schaden: ' + c.name);
            if (p.graveyard.some(c => c.id === IC.HELM || c.id === IC.FROST) && !(s.waitTrig || []).length) flag('Helm/Frostmourne im Friedhof');
            for (const o of p.ongoing) { if (o.id === IC.WINTER && !((o.counters || {}).frozen > 0)) flag('Remorseless Winter ohne Zähler'); if (o.attachedTo && !locate(s, o.attachedTo)) flag('Anhang ohne Wirt: ' + o.name); } }
    };
    const settle = s => { for (let n = 0; n < 500 && s.pending && !s.gameOver; n++) { const d = s.pending, pid = d.pid;
        if (d.kind === 'priority') { const l = getLegalActions(s, pid).filter(a => a.type !== 'PASS' && a.type !== 'END_TURN'), a = l.length && Math.random() < 0.25 ? rnd(l) : { type: 'PASS', actorId: pid }; if (!applyAction(s, a, false, pid)) applyAction(s, { type: 'PASS', actorId: pid }, false, pid); continue; }
        const o = d.opts.filter(x => x.v !== '__cancel'); if (!o.length) { flag('Abfrage ohne Möglichkeit: ' + d.prompt); autoResolve(s); return; }
        if (!applyAction(s, { type: 'CHOOSE', v: rnd(o).v, actorId: pid }, false, pid)) { flag('Antwort abgelehnt: ' + d.prompt); autoResolve(s); } } if (s.pending && !s.gameOver) flag('Fenster schließt nicht: ' + (s.pending.prompt || s.pending.kind)); };
    if (POOL) return KARTEN({ POOL, PLAYED, DONE: ICECHK.DONE, S, SEED, MS, T0, flag, set, step, settle, check, mk: () => { const s = newRaidState('ice', [0, 1, 2].map(() => DP ? DP.pick(DECKS) : rnd(ICE_BOX))); s._tot = s.pids.reduce((n, i) => n + getPlayer(s, i).deck.length, 0); return s; } });
    for (let g = 0; Date.now() - T0 < MS; g++) {
        Math.random = seededRandom((SEED + g) * 7919); set('Seed ' + (SEED + g));
        let s, what = 'Aufbau';
        try {
            const R = DECKS ? [0, 1, 2, 3, 4].slice(0, rnd([2, 3, 3, 4, 5])).map(() => DP.pick(DECKS)) : ICE_BOX.map(d => ({ hero: d.hero, cards: d.cards.slice() }));
            s = newRaidState('ice', R); s.real = false; s.humans = s.pids.slice(); s.stopAll = true; s._tot = s.pids.reduce((n, i) => n + getPlayer(s, i).deck.length, 0); dealOpeningHands(s); raidBegin(s); settle(s);
            if (g % 3) { for (const i of s.pids) { const p = getPlayer(s, i); for (let k = 0; k < 5; k++) if (p.deck.length) p.resources.push({ card: makeCardInst(p.deck.pop(), false, i), faceUp: false, exhausted: false });
                drawCards(s, p, isBoss(s, i) ? 8 : 2); for (const id of [IC.STAFF, IC.BOW, IC.ASH]) { const q0 = p.deck.indexOf(id); if (q0 >= 0) { p.deck.splice(q0, 1); p.hand.push(makeCardInst(id, false, i)); } } } s._batch = []; }   // jede zweite Partie mit Vorsprung: teure Karten und Flips
            for (let n = 0; n < 1500 && !s.gameOver && Date.now() - T0 < MS; n++) {
                if (SWAP && isIdle(s) && Math.random() < 0.05) { const l = livePids(s), a = rnd(l), b = rnd(l); if (a !== b) s = pidSwap(s, a, b); }
                const pid = s.activePlayer, l = getLegalActions(s, pid).filter(a => a.type !== 'END_TURN' && a.type !== 'PASS'), pr = l.filter(a => a.type === 'PLACE_RESOURCE'), f = l.find(a => a.key === 'flipIce'), t = s.turn;
                const a = f && Math.random() < 0.6 ? f : pr.length && Math.random() < 0.7 ? rnd(pr) : l.length && Math.random() < 0.85 ? rnd(l) : null;
                if (a) { const c = a.srcUid ? findCharacter(s, a.srcUid) : null; const ev = a.type === 'COMPLETE_QUEST' ? getPlayer(s, pid).resources[a.resIdx].card : null; what = a.type + ' ' + (c ? c.name + ':' + a.key : a.desc || ''); if (applyAction(s, a, false, pid)) { if (a.type === 'ACTIVATE' && c && c.id > ICE.BASE && c.id <= ICE.BASE + 38) SEEN[c.id + ':' + a.key] = (SEEN[c.id + ':' + a.key] || 0) + 1; if (ev && ev.resEvent) { SEEN[ev.id] = (SEEN[ev.id] || 0) + 1; if (pes(s, pid, 'questDone').some(m => m.id === ev.id)) flag('Event zählt als Quest: ' + ev.name); } settle(s); check(s, what); continue; } }
                what = 'Zugende'; if (!applyAction(s, { type: 'END_TURN', actorId: pid }, false, pid)) advanceTurn(s, true); settle(s); check(s, what);
                if (s.turn === t && !s.gameOver && s.activePlayer === pid && n % 50 === 49) { advanceTurn(s, true); settle(s); }
            }
            S.games++; S.turns += s.turn; if (s.gameOver) S.over[s.winnerTeam] = (S.over[s.winnerTeam] || 0) + 1;
        } catch (e) { flag('ABSTURZ nach ' + what + ': ' + e.stack.split('\\n').slice(0, 4).join(' | ')); }
    }
})();`, { filename: 'icecheck' });
if (S.rest !== undefined) console.log(`Einzelkarten: ${S.games} gespielt, ${S.over.boss} nicht spielbar, ${S.rest} offen`); else
console.log(`${S.games} Partien, Raider ${S.over.raid}, Lich King ${S.over.boss}, Ø ${(S.turns / Math.max(1, S.games)).toFixed(1)} Züge`);
if (arg('--log')) fs.writeFileSync(arg('--log'), Object.entries(FLAGS).map(([k, v]) => `##### ${v.n}× ${v.ex}\n${(v.log || []).join('\n')}\n${v.board || ''}\n`).join('\n'));
for (const [k, v] of Object.entries(FLAGS).sort((a, b) => b[1].n - a[1].n).slice(0, 20)) console.log(`!! ${v.n}× ${k} [${v.ex.split(' ').slice(0, 2).join(' ')}]`);
const icBase = 36800; const miss = []; for (let i = 5; i <= 38; i++) if (!SEEN[icBase + i] && NAMES[icBase + i].type !== 'Quest') miss.push(NAMES[icBase + i].name);
if (arg('--played')) fs.writeFileSync(arg('--played'), JSON.stringify([...PLAYED]));
console.log(`verschiedene Karten gespielt: ${PLAYED.size}`);
console.log('nie gespielt: ' + (miss.join(', ') || '–') + ' · Kräfte: ' + Object.entries(SEEN).filter(([k]) => k.includes(':')).map(([k, n]) => `${NAMES[+k.split(':')[0]].name.split(' ').pop()}:${k.split(':')[1]} ${n}`).join(', '));
