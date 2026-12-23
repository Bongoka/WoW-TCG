#!/usr/bin/env node
// Netz-Abgleich ohne Server: Zufallspartien, bei jedem Schritt Host-Zustand gegen die Sicht des Mitspielers (P2) und gegen den gespiegelten Zustand.
//   node bin/netmirror.js [Startseed] [Partien] [minId]     z. B. 1000 200 19001 (nur Karten ab Elements); höchstens 45 s, mehrere Seeds parallel starten
// GAST DARF NICHT / HOST LEHNT AB / LECK / ABSTURZ: echter Online-Fehler. TAUSCH-UNTERSCHIED: Feld mit Spieler-ID fehlt in NET_PID_* (state.js) oder
// eine Spieler-Auswahl hat kein plV/plSelf/plFoe. Harmlos: andere Reihenfolge (Friedhof, Optionen, .pe) und Fenster/Kettenfolgen durch das Zeitbudget der KI (.pending, .pkgPass).
const fs = require('fs'), path = require('path'), vm = require('vm'), PROC = process;
const ROOT = path.join(__dirname, '..'), JSONOUT = process.argv.includes('--json'), [SEED0, N, MINID] = [2, 3, 4].map((i, k) => +(process.argv[i] || [1000, 200, 0][k]));
const FILES = eval(fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => !['puzzles', 'coach', 'metadecks', 'starterdecks', 'tests'].includes(f));
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {}; globalThis.addLog = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
const REP = {}; let CTX = '';
const note = (kind, key, ex) => { const k = kind + ' | ' + key, r = REP[k] || (REP[k] = { n: 0, ex: CTX + ' ' + (ex || '') }); r.n++; };
const nm = (s, uid) => { let r = null; const w = (o, d) => { if (r || !o || typeof o !== 'object' || d > 6) return; if (o.uid === uid && o.name) { r = o.name + '#' + o.id; return; } for (const k in o) w(o[k], d + 1); }; w({ a: s.p1, b: s.p2, c: s.chain }, 0); return r || uid; };
const actName = (s, a, pid) => { const p = getPlayer(s, pid); let c = null; if (a.type === 'PLAY_CARD') { const x = playSource(s, p, a); c = x && x.card; } if (a.type === 'PLACE_RESOURCE') c = p.hand[a.handIdx]; if (a.type === 'COMPLETE_QUEST') c = p.resources[a.resIdx] && p.resources[a.resIdx].card; return a.type + ' ' + (c ? c.name + '#' + c.id : a.srcUid ? nm(s, a.srcUid) + ':' + a.key : a.uid ? nm(s, a.uid) : ''); };
// Werte, die JSON verliert
function jsonBad(v, p, d) { if (typeof v === 'function') return note('JSON', p + ' Funktion'); if (typeof v === 'number' && !isFinite(v)) return note('JSON', p + ' ' + v); if (!v || typeof v !== 'object' || d > 9) return; if (v instanceof Set || v instanceof Map) return note('JSON', p + ' ' + v.constructor.name); for (const k in v) { if (k === '_undo' || k === '_batch' || CLONE_SHARED[k] === 1) continue; jsonBad(v[k], p + '.' + (/^\d+$/.test(k) || /_[a-z0-9]{6,}$/.test(k) ? '*' : k), d + 1); } }
const J = o => JSON.parse(JSON.stringify(o));
const clean = s => { const o = J({ ...s, _undo: null, fxq: null, _batch: null }); return o; };
function diff(a, b, p, out) { if (out.length > 80) return; if (a === b) return; if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { if ((a ?? null) !== (b ?? null)) out.push([p.replace(/_[a-z0-9]{6,}/g, '_*').replace(/\.\d+/g, '.*'), JSON.stringify(a), JSON.stringify(b)]); return; } for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], p + '.' + k, out); }
const withSeed = (sd, f) => { const r = Math.random; Math.random = seededRandom(sd); try { return f(); } finally { Math.random = r; } };
const swAct = (from, a, fp, to, tp) => { const o = { ...a, actorId: tp }; const mi = netModes(from, fp, a); const i = mi ? mi.findIndex(v => sameV(v, a.mode)) : -1; if (i >= 0) { const m2 = netModes(to, tp, { ...a, mode: 0 }); if (m2) o.mode = m2[i]; }
    if (a.type === 'CHOOSE' && from.pending.opts) { const oi = from.pending.opts.findIndex(x => sameV(x.v, a.v)); if (oi >= 0 && to.pending && to.pending.opts && to.pending.opts[oi]) o.v = to.pending.opts[oi].v; }
    if (typeof o.uid === 'string' && /^deck:\d+$/.test(o.uid)) o.uid = 'deck:' + (3 - +o.uid.slice(5)); return o; };

const T00 = Date.now(); let steps = 0, checked = 0, played = new Set(), games = { over: 0, crash: 0, open: 0 };
function check(s, pid) {
    if (pid !== 2) return;
    let v; try { v = J(netViewFor(s, 2, false)); } catch (e) { return note('SICHT-ABSTURZ', e.message, e.stack.split('\n')[1]); }
    // Leck: fremde Handkarten / verdeckte Ressourcen
    if (!handRevealed(s, 1)) { const ids = new Set(s.p1.hand.map(c => c.uid)); const w = (o, p, d) => { if (!o || typeof o !== 'object' || d > 9) return; if (o.uid && ids.has(o.uid) && (o.id > 0)) note('LECK Hand', p.replace(/\.\d+/g, '.*'), nm(s, o.uid)); for (const k in o) w(o[k], p + '.' + k, d + 1); }; w(v, '', 0); }
    let as; try { as = legalActionsAll(s, 2); } catch (e) { return note('HOST-ABSTURZ legal', e.message, e.stack.split('\n')[1]); }
    if (as.length > 24) as = as.filter((_, i) => i % Math.ceil(as.length / 24) === 0);
    for (const a of as) {
        let h; try { h = validateAction(s, a, 2); } catch (e) { h = 'EX'; } if (h) continue;
        checked++;
        const b = swAct(s, a, 2, v, 1); let g; try { g = validateAction(v, b, 1); } catch (e) { g = 'ABSTURZ ' + e.message + ' ' + (e.stack.split('\n')[1] || '').trim(); }
        if (g) note('GAST DARF NICHT', actName(s, a, 2) + ' → ' + g);
        else { const enc = J(netEncodeAction(v, b)); const dec = netDecodeAction(s, enc, 2); let hh; try { hh = validateAction(s, dec, 2); } catch (e) { hh = 'ABSTURZ ' + e.message; } if (hh) note('HOST LEHNT AB', actName(s, a, 2) + ' → ' + hh);
            else if (a.mode !== undefined && a.mode !== null && !sameV(dec.mode, a.mode)) note('MODUS FALSCH', actName(s, a, 2), JSON.stringify([a.mode, dec.mode]));
            else if (a.type === 'CHOOSE' && !sameV(dec.v, a.v)) note('WAHL FALSCH', (s.pending.title || s.pending.k), JSON.stringify([a.v, dec.v])); }
    }
    try { legalActionsAll(v, 1); } catch (e) { note('GAST-ABSTURZ legal', e.message + ' ' + (e.stack.split('\n')[1] || '').trim()); }
    try { refreshDisplay(v); } catch (e) { note('GAST-ABSTURZ refresh', e.message + ' ' + (e.stack.split('\n')[1] || '').trim()); }
}
function step(s, a, pid) {
    steps++;
    const what = a.type === 'CHOOSE' ? 'CHOOSE ' + s.pending.k + ' ' + (s.pending.title || '') : actName(s, a, pid);
    if (a.type === 'PLAY_CARD') { const x = playSource(s, getPlayer(s, pid), a); if (x && x.card) played.add(x.card.id); }
    check(s, pid);
    const sd = steps * 7919 + SEED0; let r1, s2 = null, a2, r2, e2 = null;
    if (steps % 2 === 0) { try { s2 = pidSwap(J({ ...s, _undo: null, fxq: [], _batch: null }), 1, 2); a2 = swAct(s, a, pid, s2, 3 - pid); } catch (e) { note('TAUSCH-ABSTURZ', e.message); s2 = null; } }
    s._batch = [];
    r1 = withSeed(sd, () => applyAction(s, a, false, pid));
    if (s2) {
        s2._batch = [];
        try { r2 = withSeed(sd, () => applyAction(s2, a2, false, 3 - pid)); } catch (e) { e2 = e; }
        if (e2) note('TAUSCH ABSTURZ', what + ' ' + e2.message + (e2.stack.split('\n')[1] || ''));
        else if (r1 !== r2) note('TAUSCH ANDERS ERLAUBT', what, r1 + '/' + r2 + ' ' + validateAction(s2, a2, 3 - pid));
        else { const o = []; diff(clean(s), clean(pidSwap(clean(s2), 1, 2)), '', o); const q = o.filter(x => !/_log|desc|label|\.text|title|mstats|stats|\.hint|_dl|\.id\b.*ZZ/.test(x[0])); for (const pth of new Set(q.map(x => x[0]).filter(x => !/^\.(lastAttack|lastProtect)\.t$/.test(x)))) note('TAUSCH-UNTERSCHIED', pth, what + ' ' + JSON.stringify(q.filter(x => x[0] === pth).slice(0, 2)).slice(0, 200)); }
    }
    jsonBad(s, '', 0);
    return r1;
}
for (let i = 0; i < N; i++) {
    const seed = SEED0 + i; Math.random = seededRandom(seed);
    const all = legalCardsFor; if (MINID) legalCardsFor = h => all(h).filter(id => id >= MINID);
    const hs = Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken && !c.masterHero && legalCardsFor(c.id).length >= 40);
    const mk = () => randomLegalDeck(hs[Math.floor(Math.random() * hs.length)].id); const a = mk(), b = mk(); legalCardsFor = all;
    const s = newGameState(a.hero, a.cards, b.hero, b.cards); s.humans = [1, 2]; s.online = true; s.real = false; s.netReady = { 1: true, 2: true };
    G = s; dealOpeningHands(s);
    if (Date.now() - T00 > 45000) break; const t0 = Date.now(); let g = 0;
    try {
        while (!s.gameOver && g++ < 900 && Date.now() - t0 < 60000 && s.turn < 30) {
            CTX = `seed ${seed} T${s.turn}`;
            const d = s.pending;
            if (d) { const pid = d.pid; let act;
                if (d.kind === 'priority') { const o = respondOptions(s, pid)[0]; act = o ? { ...o.a, actorId: pid } : { type: 'PASS', actorId: pid }; if (validateAction(s, act, pid)) act = { type: 'PASS', actorId: pid }; }
                else act = { type: 'CHOOSE', v: aiPick(s, d), actorId: pid };
                if (!step(s, act, pid)) { note('HÄNGT', d.kind + ' ' + d.k); break; } continue; }
            const p = s.activePlayer; const dec = fastAiAction(s, p);
            if (dec && dec.action && !validateAction(s, dec.action, p) && step(s, { ...dec.action, actorId: p }, p)) continue;
            if (!step(s, { type: 'END_TURN', actorId: p }, p)) { const f = getAttackActions(s, p)[0]; if (!f || !step(s, { ...f, actorId: p }, p)) { note('HÄNGT', 'Zugende: ' + validateAction(s, { type: 'END_TURN', actorId: p }, p)); break; } }
        }
        s.gameOver ? games.over++ : games.open++;
    } catch (e) { games.crash++; note('ENGINE-ABSTURZ', e.message + ' ' + (e.stack.split('\n')[1] || '').trim()); }
}
if (!JSONOUT) PROC.stdout.write(`${games.over} Partien, ${steps} Schritte, ${checked} Aktionen geprüft, ${played.size} Karten gespielt\n` + Object.entries(REP).map(([k, r]) => `${r.n}× ${k}  (${r.ex.slice(0, 200)})`).join('\n') + '\n');
else PROC.stdout.write(JSON.stringify({ steps, checked, games, played: [...played], REP }) + '\n');
PROC.exit(0);
