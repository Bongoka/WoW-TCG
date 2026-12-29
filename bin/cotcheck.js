#!/usr/bin/env node
// Caverns of Time prüfen (raid_cot.js): Zufallspartien – alle Raider handeln und antworten zufällig, wie Menschen (Prioritätsfenster, Abfragen).
//   node bin/cotcheck.js [--seed 1] [--ms 40000] [--swap] [--ki] [--karten [--teil 0/8] [--fertig LISTE.json]] [--log DATEI] [--decks alle|listen|zufall] [--life 0]   höchstens ms lang; --swap: tauscht ab und zu die Plätze (Hotseat/Online), --life N: Hilfe für die zufälligen Raider (heilt je Zug N, dazu bis zu N Schaden am Caverns-Helden), damit alle Helden drankommen
// Nach jeder Aktion: jede Raid-Karte genau einmal vorhanden, kein Schaden an Azshara, keine Leichen, Zähler, Heldenstapel, Raid Warnings nur in der Bonus-Zone.
// Am Ende: welche Raid-Karten nie gesehen wurden, welche Helden fielen, Abstürze und Endlosschleifen.
const fs = require('fs'), path = require('path'), vm = require('vm'), PROC = process, ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = PROC.argv.indexOf(k); return i < 0 ? d : PROC.argv[i + 1]; };
const FILES = eval(fs.readFileSync(path.join(__dirname, 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {}; globalThis.localStorage = { getItem: () => null, setItem: () => {} };
// Zeitgrenzen wie im Browser; ohne --ki bekommt der Zufallsmensch in Fenstern alle Möglichkeiten statt der ausgerechneten Vorschläge (viel mehr Partien je Minute)
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8').replace(/RESPOND_COUNT = typeof document === 'undefined' && typeof importScripts === 'undefined'/, 'RESPOND_COUNT = false'), { filename: f + '.js' });
if (!PROC.argv.includes('--ki')) globalThis.respondOptions = (s, pid) => vm.runInThisContext('getPriorityActions')(s, pid).map(a => ({ a, gain: 1 }));
const FLAGS = {}, SEEN = {}, DOWN = {}, S = { games: 0, over: { raid: 0, boss: 0 }, turns: 0 }; let CUR = '';
const LOGL = []; let CURS = null;   // letzte Log-Zeilen der Partie; --log schreibt sie je Fund mit
const flag = m => { const k = m.replace(/\d{3,}/g, 'N'); (FLAGS[k] = FLAGS[k] || { n: 0, ex: CUR + ' ' + m, log: LOGL.slice(-70), board: CURS && vm.runInThisContext('dlBoard')(CURS) }).n++; };
console.error = (...a) => flag('console.error: ' + a.join(' ').slice(0, 220));
const PLAYED = new Set(), DECKS = arg('--decks', 'zufall'), DP = require('./raiddecks.js')();
globalThis.COTCHK = { DONE: new Set(arg('--fertig') ? JSON.parse(fs.readFileSync(arg('--fertig'), 'utf8')) : []), PROC_ARGS: PROC.argv, PART: arg('--teil', '0/1').split('/').map(Number), PLAYED, DECKS, DP, S, flag, SEEN, DOWN, set: x => { CUR = x; LOGL.length = 0; }, step: (s, w) => { CURS = s; LOGL.push(`Z${s.turn} P${s.activePlayer} ${w}`); if (LOGL.length > 400) LOGL.splice(0, 200); }, SEED: +arg('--seed', 1), MS: +arg('--ms', 40000), SWAP: PROC.argv.includes('--swap'), LIFE: +arg('--life', 0) };
vm.runInThisContext(require('./raiddecks.js').KARTEN, { filename: 'karten' });
vm.runInThisContext(`(function () {
    const { PROC_ARGS, PART, PLAYED, DECKS, DP, S, flag, SEEN, DOWN, set, step, SEED, MS, SWAP, LIFE } = COTCHK, T0 = Date.now(), rnd = a => a[Math.floor(Math.random() * a.length)];
    const RG = { flags: new Set(), resTurn: 0, resMax: 0 }; globalThis.dlFlag = (s, g, key, msg) => flag(msg.replace(/#\\w+/g, ''));   // Regel-Check des Detail-Logs (gamelog.js dlCheck)
    onEvt('cardPlayed', (s, d) => { if (!d.card.isToken) PLAYED.add(d.card.id); });
    const raidCards = s => { const o = []; for (const p of allPl(s)) { for (const c of [...p.hand, ...p.graveyard, ...p.removed, ...p.allies, ...p.ongoing, ...(p.strand || []), ...p.hero.weapons, ...p.hero.armors, ...p.resources.map(r => r.card)]) if (c && c.id > COT.BASE + 8 && c.id <= COT.BASE + 39 && !c.isToken) o.push(c.id); for (const id of p.deck) if (id > COT.BASE && id <= COT.BASE + 39) o.push(id); }
        for (const it of s.chain || []) if (it.kind === 'card' && it.card.id > COT.BASE && it.card.id <= COT.BASE + 39) o.push(it.card.id); return o; };
    const POOL = PROC_ARGS.includes('--karten') ? Object.values(CARDS).filter(c => !c.isToken && !c.raidOnly && (c.type !== 'Hero' || c.masterHero) && !CARD_ISSUES[c.id]).map(c => c.id).filter((x, i) => i % PART[1] === PART[0]).sort(() => Math.random() - 0.5) : null;
    globalThis.L = (s, m) => { if (!s.look) step(s, '   ' + String(m).replace(/<[^>]+>/g, '')); };
    const check = (s, what) => {
        step(s, what);
        if (s.gameOver || !isIdle(s)) return;
        dlCheck(s, RG); const rc = raidCards(s), n = rc.length; if (n !== 60 && !s._bad) { s._bad = true; flag('Kartenzahl ' + (n > 60 ? 'zu hoch' : 'zu niedrig') + ' (' + (() => { const x = rc.slice(), m = []; for (const id of RAIDS.cot.mainDeck) { const i = x.indexOf(id); if (i < 0) m.push('-' + CARDS[id].name); else x.splice(i, 1); } return m.concat(x.map(id => '+' + CARDS[id].name)).join(', '); })() + ') nach ' + what); }
        const h = dgHero(s), b = dgP(s), u = new Set(); if (s.raid.ctPile.length + ctBeaten(s) + 1 !== s.raid.ctTotal) flag('Heldenstapel falsch'); if (h.id === CTC.AZSH && !(h.counters.guard > 0)) flag('Azshara ohne Zähler');
        if (h.id !== CTC.AZSH && h.damage >= hpOf(s, h)) flag('Held mit tödlichem Schaden: ' + h.name); if (b.hand.length) flag('Caverns mit Handkarten'); if (b.ongoing.some(c => c.type === 'Event') || (b.strand || []).some(c => !c.ctStay)) flag('Event in falscher Zone nach ' + what);
        for (const e of inPlay(s)) { if (e.c.allyRes6 || e.c.allyItem9) continue; if (u.has(e.c.uid)) flag('Karte doppelt nach ' + what); u.add(e.c.uid); }
        for (const p of allPl(s)) { if (p.out) continue; for (const c of p.allies) if ((c.damage || 0) >= hpOf(s, c) && !isIndestructible(s, c)) flag('Ally mit tödlichem Schaden: ' + c.name); for (const o of p.ongoing) if (o.attachedTo && !locate(s, o.attachedTo)) flag('Anhang ohne Wirt: ' + o.name); }
        if (Object.values(s.lastTurnOf).some(t => t > s.turn)) flag('Zugzähler');
    };
    const settle = s => { for (let n = 0; n < 900 && s.pending && !s.gameOver; n++) { const d = s.pending, pid = d.pid;
        if (d.kind === 'priority') { const l = getLegalActions(s, pid).filter(a => a.type !== 'PASS' && a.type !== 'END_TURN'), a = l.length && Math.random() < 0.15 ? rnd(l) : { type: 'PASS', actorId: pid }; if (a.key === 'warn') SEEN.warn = (SEEN.warn || 0) + 1; if (!applyAction(s, a, false, pid)) applyAction(s, { type: 'PASS', actorId: pid }, false, pid); continue; }
        const o = d.opts.filter(x => x.v !== '__cancel'); if (!o.length) { flag('Abfrage ohne Möglichkeit: ' + d.prompt); autoResolve(s); return; }
        SEEN['? ' + d.k.replace(/^369/, '')] = 1;
        if (!applyAction(s, { type: 'CHOOSE', v: rnd(o).v, actorId: pid }, false, pid)) { flag('Antwort abgelehnt: ' + d.prompt); autoResolve(s); } } if (s.pending && !s.gameOver) flag('Fenster schließt nicht: ' + (s.pending.prompt || s.pending.kind)); };
    DG_FLIPPED.push((s, c) => { SEEN[c.id] = (SEEN[c.id] || 0) + 1; });
    if (POOL) return KARTEN({ POOL, PLAYED, DONE: COTCHK.DONE, S, SEED, MS, T0, flag, set, step, settle, check, mk: () => newRaidState('cot', [0, 1, 2].map(() => DP.pick(DECKS)), 0, { mode: rnd(['novice', 'experienced', 'heroic', 'legendary']) }) });
    for (let g = 0; Date.now() - T0 < MS; g++) {
        Math.random = seededRandom((SEED + g) * 7919); set('Seed ' + (SEED + g));
        let s, what = 'Aufbau';
        try {
            s = newRaidState('cot', [0, 1, 2].map(() => DP.pick(DECKS)), 0, { mode: rnd(['novice', 'experienced', 'heroic', 'legendary']) }); s.real = false; s.humans = s.pids.filter(i => i !== s.raid.boss); s.stopAll = g % 2 === 0; dealOpeningHands(s); raidBegin(s); settle(s); check(s, what);
            let beat = 0, stuck = 0, last = dgHero(s).name;
            for (let n = 0; n < 1500 && !s.gameOver && Date.now() - T0 < MS; n++) {
                if (SWAP && isIdle(s) && Math.random() < 0.05) { const l = dgRaiders(s), a = 1, b = rnd(l); if (a !== b) s = pidSwap(s, a, b); }
                const pid = s.activePlayer, t = s.turn;
                if (ctBeaten(s) > beat) { DOWN[last] = (DOWN[last] || 0) + 1; beat = ctBeaten(s); } last = dgHero(s).name;
                if (pid === s.raid.boss) { const d = fastAiAction(s, pid); what = d && d.action ? 'Angriff ' + (findCharacter(s, d.action.attackerUid) || {}).name : 'Zugende'; if (!d || !d.action || !applyAction(s, d.action, true, pid)) { if (!applyAction(s, { type: 'END_TURN', actorId: pid }, true, pid)) flag('Caverns können den Zug nicht beenden'); } }
                else { const l = getLegalActions(s, pid).filter(a => a.type !== 'END_TURN' && a.type !== 'PASS'), pr = l.filter(a => a.type === 'PLACE_RESOURCE'), at = l.filter(a => a.type === 'ATTACK'), w = l.filter(a => a.key === 'warn');
                    const a = w.length && Math.random() < 0.4 ? rnd(w) : pr.length && Math.random() < 0.7 ? rnd(pr) : at.length && Math.random() < 0.5 ? rnd(at) : l.length && Math.random() < 0.85 ? rnd(l) : null;
                    if (a) { what = a.type + ' ' + (a.desc || a.key || ''); if (a.key === 'warn') SEEN.warn = (SEEN.warn || 0) + 1; if (applyAction(s, a, false, pid)) { settle(s); check(s, what); continue; } }
                    what = 'Zugende'; if (!applyAction(s, { type: 'END_TURN', actorId: pid }, false, pid)) { const f = getAttackActions(s, pid)[0]; if (!f || !applyAction(s, f, false, pid)) advanceTurn(s, true); }
                    if (LIFE) for (const i of dgRaiders(s)) { const h = getPlayer(s, i).hero; h.damage = Math.max(0, h.damage - LIFE); }
                    if (LIFE && Math.random() < 0.7 && isIdle(s)) { heroDmg(s, pid, dgHero(s).uid, 1 + Math.floor(Math.random() * LIFE), 'Fire'); flushBatch(s); process(s); what += ' + Zusatzschaden'; } }
                settle(s); check(s, what);
                stuck = s.turn === t ? stuck + 1 : 0; if (stuck > 60 && !s.gameOver) { flag('Zug hängt nach ' + what); advanceTurn(s, true); settle(s); }
            }
            S.games++; S.turns += s.turn; if (s.gameOver) S.over[s.winnerTeam] = (S.over[s.winnerTeam] || 0) + 1;
        } catch (e) { flag('ABSTURZ nach ' + what + ': ' + e.stack.split('\\n').slice(0, 4).join(' | ')); }
    }
})();`, { filename: 'cotcheck' });
if (S.rest !== undefined) console.log(`Einzelkarten: ${S.games} gespielt, ${S.over.boss} nicht spielbar, ${S.rest} offen`); else
console.log(`${S.games} Partien, Raider ${S.over.raid}, Caverns ${S.over.boss}, Ø ${(S.turns / Math.max(1, S.games)).toFixed(1)} Züge, gefallene Helden: ${Object.entries(DOWN).map(([k, n]) => k + ' ' + n).join(', ') || '–'}`);
if (arg('--log')) fs.writeFileSync(arg('--log'), Object.entries(FLAGS).map(([k, v]) => `##### ${v.n}× ${v.ex}\n${(v.log || []).join('\n')}\n${v.board || ''}\n`).join('\n'));
for (const [k, v] of Object.entries(FLAGS).sort((a, b) => b[1].n - a[1].n).slice(0, 20)) console.log(`!! ${v.n}× ${k} [${v.ex.split(' ').slice(0, 2).join(' ')}]`);
const C = vm.runInThisContext('CARDS'), miss = []; for (let i = 9; i <= 39; i++) if (!SEEN[36900 + i]) miss.push(C[36900 + i].name);
if (arg('--played')) fs.writeFileSync(arg('--played'), JSON.stringify([...PLAYED]));
console.log(`verschiedene Karten gespielt: ${PLAYED.size}`);
console.log('nie gesehen: ' + (miss.join(', ') || '–') + ' · Raid Warning zerstört: ' + (SEEN.warn || 0) + ' · Abfragen: ' + Object.keys(SEEN).filter(k => /^\? (\d|E:ct)/.test(k)).map(k => k.slice(2)).join(', '));
