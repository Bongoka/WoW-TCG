#!/usr/bin/env node
// Fuzz-Test der Engine: Partien mit "Zufallsmensch" und harten Invarianten nach jedem Schritt.
//   node bin/fuzz.js --games N [--seed S] [--decks starter|random|mix] [--human 0|1|2] [--deep K] [--report datei] [--out ordner]
//
// Zufallsmensch (--human, Standard 1 = Spieler 1): wählt im Zug eine zufällige legale Aktion (oder beendet den Zug),
// beantwortet jede Abfrage mit einer zufälligen Option (auch "Nein"/"None"/schlechte Ziele) und spielt in
// Prioritätsfenstern manchmal eine zufällige Sofort-Aktion – genau wie die Oberfläche über applyAction (CHOOSE/PASS).
// So laufen Codewege, die die CPU nie nimmt. Der andere Spieler ist die schnelle Sim-KI. --human 2: beide zufällig.
//
// Invarianten (Fund = Eintrag im Bericht mit Seed, Zug, letzter Aktion; Detail-Log der Partie in --out):
//   crash      Ausnahme in applyAction/process/KI
//   uid        dieselbe Karten-uid in zwei Zonen (außer Noali-Imps / Arcanite Dragonling, die zwei Zonen teilen)
//   count      Kartenzahl (Deck + Hand + Friedhof + Ressourcen + entfernt + Spiel + Kette, ohne Tokens) ändert sich
//              ohne erkennbare Ursache (Karten erzeugen/verschenken ist erlaubt, wenn der Text das sagt – siehe COUNT_OK)
//   value      NaN/negativer Schaden, Karte ohne CARDS-Eintrag, Deck-ID unbekannt, leere Abfrage
//   clone      cloneState(s) ist nicht gleich s (Tiefenkopie verliert/verändert Daten)
//   purity     KI-Bewertung/Zugwahl/legale Aktionen verändern den echten Zustand
//   legal      getLegalActions liefert eine Aktion, die applyAction ablehnt oder bei der es abstürzt (Stichprobe --deep)
//   stuck      Partie hängt (Schutzzähler) ohne Spielende
// Exit-Code 1 bei Funden.
const ARGV = process.argv.slice(2), PROC = process;
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = ARGV.indexOf(k); return i < 0 ? d : (ARGV[i + 1] && !ARGV[i + 1].startsWith('--') ? ARGV[i + 1] : ''); };
const out = s => PROC.stdout.write(s + '\n');

const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]);
globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });

const N = +arg('--games', 20), SEED0 = +arg('--seed', 1), POOL = arg('--decks', 'mix'), HUMAN = +arg('--human', 1), DEEP = +arg('--deep', 4);
const REPORT = path.resolve(arg('--report', path.join(ROOT, 'reports', 'fuzz.md'))), OUTDIR = path.resolve(arg('--out', path.join(ROOT, 'reports', 'logs', 'fuzz')));
fs.mkdirSync(OUTDIR, { recursive: true });

// Selbsttest (--inject uid,count,purity,clone,crash): schleust in Zug 4 absichtlich einen Fehler ein – jede Art muss als Fund erscheinen
const INJECT = new Set((arg('--inject', '') || '').split(',').filter(Boolean));
if (INJECT.has('purity')) { const ev = evaluateState; globalThis.evaluateState = (s, pid) => { if (s.real && s.turn >= 4 && !s._fz) s._fz = 1; return ev(s, pid); }; }
if (INJECT.has('clone')) { const cl = cloneState; globalThis.cloneState = s => { const c = cl(s); if (s.turn >= 4) c.turn = s.turn + 100; return c; }; }
const injectNow = s => {
    if (s.turn < 4 || s._fzDone) return; s._fzDone = true; const p = getPlayer(s, 1);
    if (INJECT.has('uid') && p.hand[0]) p.graveyard.push(p.hand[0]);
    if (INJECT.has('count')) p.deck.pop();
    if (INJECT.has('crash')) { const f = getLegalActions; globalThis.getLegalActions = (...x) => { globalThis.getLegalActions = f; throw new Error('eingeschleust'); }; }
};
const starter = GAME_DECKS.filter(d => d && d.hero && d.cards && d.cards.length >= 30);
const heroes = Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken && !c.masterHero && legalCardsFor(c.id).length >= 40);
const pickDeck = () => {
    const rnd = POOL === 'random' || (POOL === 'mix' && Math.random() < 0.5);
    if (!rnd) { const d = starter[Math.floor(Math.random() * starter.length)]; return { ...d, id: d.id || ('starter_' + d.hero) }; }
    const h = heroes[Math.floor(Math.random() * heroes.length)]; return { ...randomLegalDeck(h.id), id: 'random_' + h.id };
};

// ---------------------------------------------------------------- Invarianten
// Zustand ohne Felder, die eine Kopie absichtlich anders setzt (cloneState: real/humans/look) oder die nur Anzeige/Log sind
const NORM_SKIP = new Set(['real', 'humans', 'look', '_undo', 'fxq', '_batch', 'log', '_dl', '_logPid']);
const norm = s => JSON.stringify(s, (k, v) => NORM_SKIP.has(k) ? undefined : (typeof v === 'number' && !isFinite(v) ? String(v) : v));
function zonesOf(s) {
    const z = [];
    for (const p of allPl(s)) {
        z.push(['hero', p.id, p.hero]);
        p.hand.forEach(c => z.push(['hand', p.id, c]));
        p.graveyard.forEach(c => z.push(['graveyard', p.id, c]));
        (p.removed || []).forEach(c => z.push(['removed', p.id, c]));
        p.resources.forEach(r => r.card && z.push(['resource', p.id, r.card]));
        p.allies.forEach(c => z.push(['party', p.id, c]));
        p.hero.weapons.forEach(c => z.push(['equip', p.id, c]));
        p.hero.armors.forEach(c => z.push(['equip', p.id, c]));
        (p.ongoing || []).forEach(c => z.push(['ongoing', p.id, c]));
    }
    (s.chain || []).forEach(it => { if (it.card) z.push(['chain', it.pl, it.card]); if (it.res) z.push(['chain', it.pl, it.res]); });
    return z;
}
function cardCount(s) {
    let n = 0;
    // Eigene Ablagen einzelner Karten: Forbidden Knowledge (p.fk, IDs des entfernten Decks), Illusionary Rod (p.rod, entfernte Hand)
    for (const p of allPl(s)) n += p.deck.length + (p.fk || []).length + (p.rod || []).filter(c => c && !c.isToken).length;
    for (const [zone, , c] of zonesOf(s)) {
        if (zone === 'hero' || !c || c.isToken) continue;
        if (c.allyRes6 && zone === 'party') continue;                                  // Noali-Imp: zugleich Ressource
        if (c.allyItem9 && zone === 'equip') continue;                                 // Arcanite Dragonling: zugleich Ally
        n++;
    }
    return n;
}
function checkState(s) {
    const bad = [], seen = new Map();
    for (const [zone, pid, c] of zonesOf(s)) {
        if (!c) { bad.push(['value', `leerer Eintrag in ${zone} von P${pid}`]); continue; }
        if (!c.isToken && c.id != null && !CARDS[c.id] && zone !== 'hero') bad.push(['value', `${zone} P${pid}: Karte ${c.id} ohne CARDS-Eintrag`]);
        if (typeof c.damage === 'number' && (!isFinite(c.damage) || c.damage < 0)) bad.push(['value', `${c.name} (${zone}) Schaden ${c.damage}`]);
        if (c.uid) {
            const k = zone + ':P' + pid, prev = seen.get(c.uid);
            const shared = (c.allyRes6 && /party|resource/.test(zone) && prev && /party|resource/.test(prev)) || (c.allyItem9 && /party|equip/.test(zone) && prev && /party|equip/.test(prev));
            if (prev && !shared) bad.push(['uid', `${c.name} (${c.uid}) zugleich in ${prev} und ${k}`]);
            else seen.set(c.uid, k);
        }
    }
    for (const p of allPl(s)) {
        p.deck.forEach(id => { if (!CARDS[id]) bad.push(['value', `Deck P${p.id}: unbekannte ID ${id}`]); });
        try { const h = hpOf(s, p.hero); if (!isFinite(h)) bad.push(['value', `Held P${p.id}: Leben ${h}`]); } catch (e) { bad.push(['crash', 'hpOf: ' + e.message]); }
    }
    if (s.pending && s.pending.kind === 'choose' && (!s.pending.opts || !s.pending.opts.length)) bad.push(['value', `Abfrage ohne Optionen: ${s.pending.prompt || s.pending.k}`]);
    return bad;
}

// ---------------------------------------------------------------- Zufallsmensch
const R = a => a[Math.floor(Math.random() * a.length)];
function humanMain(s, pid) {
    const legal = getLegalActions(s, pid);
    if (!legal.length || Math.random() < 0.06) return { type: 'END_TURN', actorId: pid };
    return R(legal);
}
function humanPending(s, d) {
    if (d.kind === 'choose') return { type: 'CHOOSE', v: R(d.opts).v, actorId: d.pid };
    const acts = Math.random() < 0.25 ? getPriorityActions(s, d.pid) : [];
    return acts.length ? { ...R(acts), actorId: d.pid } : { type: 'PASS', actorId: d.pid };
}

// ---------------------------------------------------------------- Partien
const finds = [], kinds = {}, t0 = Date.now(); let steps = 0;
for (let gi = 0; gi < N; gi++) {
    const seed = SEED0 + gi; Math.random = seededRandom(seed);
    const a = pickDeck(), b = pickDeck();
    const s = newGameState(a.hero, a.cards, b.hero, b.cards); s.real = true;
    s.humans = HUMAN === 2 ? [1, 2] : HUMAN === 1 ? [1] : [];
    globalThis.G = s; dealOpeningHands(s);
    for (const pid of [1, 2]) if (!s.humans.includes(pid) && aiWantsMulligan(s, pid)) doMulligan(s, pid); else if (s.humans.includes(pid) && Math.random() < 0.2) doMulligan(s, pid);
    s._batch = [];
    const name = `fuzz_${String(seed).padStart(5, '0')}_${a.id}_vs_${b.id}`.replace(/[^A-Za-z0-9_.-]/g, '-');
    const gameFinds = [], seenKey = new Set();
    let last = '(Start)', count = cardCount(s), guard = 0, trail = [];
    const flag = (kind, msg) => { const key = kind + msg.replace(/[0-9a-z]{4}\b/g, ''); if (seenKey.has(key)) return; seenKey.add(key);
        const f = { kind, msg, seed, turn: s.turn, last, file: name + '.txt' }; gameFinds.push(f); kinds[kind] = (kinds[kind] || 0) + 1;
        if (typeof dlog === 'function') try { dlog(s, 'err', `FUZZ ${kind}: ${msg} (after ${last})`); } catch (e) { } };
    const step = (what, fn) => {
        last = what;
        let r; try { r = fn(); } catch (e) { flag('crash', `${what}: ${(e.stack || e.message).split('\n').slice(0, 3).join(' | ')}`); return 'crash'; }
        for (const [k, m] of checkState(s)) flag(k, m);
        // Nur an ruhigen Punkten (keine offene Abfrage): während einer Wahl liegen Karten kurz außerhalb der Zonen
        // (Quest-Belohnung "choose a card", Abwerfen, oberste Karten ansehen) und kommen danach zurück
        trail.push(what); if (trail.length > 6) trail.shift();
        if (!s.pending && !s.gameOver) { const n = cardCount(s);   // Spielende mitten in einer Bezahlung (Deathwing: eigener Held zerstört): Karte bleibt in der Schwebe
            if (n !== count) { if (!countOk(s, trail.join(' '))) flag('count', `Kartenzahl ${count} → ${n} nach ${trail.join(' › ')}`); count = n; }
            trail = []; }
        return r;
    };
    const desc = x => x ? (x.type + ' ' + (x.desc || (x.v !== undefined ? JSON.stringify(x.v).slice(0, 40) : ''))).trim() : '?';
    try {
        while (!s.gameOver && s.turn <= 60 && guard++ < 6000) {
            steps++; if (INJECT.size) injectNow(s);
            // Prüfungen, die den Zustand nicht verändern dürfen (gelegentlich – sie sind teuer)
            if (guard % 5 === 0) {
                const before = norm(s);
                let c; try { c = cloneState(s); } catch (e) { flag('crash', 'cloneState: ' + e.message); }
                if (c && norm(c) !== before) flag('clone', `cloneState weicht ab (Zug ${s.turn}): ${firstDiff(before, norm(c))}`);
                const pid = s.pending ? s.pending.pid : s.activePlayer;
                try { evaluateState(s, pid); getLegalActions(s, pid); if (!s.pending) fastAiAction(s, pid); } catch (e) { flag('crash', 'KI auf echtem Zustand: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); }
                const after = norm(s);
                if (after !== before) flag('purity', `KI/legale Aktionen verändern den Zustand: ${firstDiff(before, after)}`);
                // Stichprobe: jede gelistete legale Aktion muss auf einer Kopie angenommen werden
                if (!s.pending && DEEP > 0) {
                    const legal = getLegalActions(s, s.activePlayer);
                    for (let i = 0; i < Math.min(DEEP, legal.length); i++) {
                        const act = R(legal), cc = cloneState(s);
                        try { if (!applyAction(cc, act, true, s.activePlayer)) flag('legal', `abgelehnt, obwohl legal: ${desc(act)}: ${validateAction(cloneState(s), act, s.activePlayer)}`); else autoResolve(cc); }
                        catch (e) { flag('crash', `legale Aktion ${desc(act)} (Kopie): ${(e.stack || e.message).split('\n').slice(0, 3).join(' | ')}`); }
                    }
                }
            }
            if (s.pending) {
                const d = s.pending;
                if (s.humans.includes(d.pid)) {
                    const act = humanPending(s, d);
                    const r = step('human ' + desc(act) + (d.prompt ? ` [${String(d.prompt).slice(0, 50)}]` : ''), () => applyAction(s, act, true, d.pid));
                    if (r === false) { if (act.type !== 'PASS') { step('human PASS (Ersatz)', () => applyAction(s, { type: d.kind === 'choose' ? 'CHOOSE' : 'PASS', v: d.opts && d.opts[0].v, actorId: d.pid }, true, d.pid)); } else flag('legal', `PASS in Abfrage abgelehnt: ${d.prompt || d.kind}`); }
                    if (r === 'crash') break;
                } else {
                    const r = step('cpu answer ' + (d.prompt ? String(d.prompt).slice(0, 50) : d.kind), () => { s.pending = null; if (d.kind === 'priority') passPriority(s); else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) }); process(s); });
                    if (r === 'crash') break;
                }
                continue;
            }
            const pid = s.activePlayer;
            if (s.humans.includes(pid)) {
                const act = humanMain(s, pid);
                const r = step('human ' + desc(act), () => applyAction(s, act, true, pid));
                if (r === 'crash') break;
                // END_TURN darf abgelehnt werden (Mocking Blow: "must attack") – Fund nur, wenn es dann keine legale Aktion gibt
                if (r === false) { if (act.type === 'END_TURN') { if (!getLegalActions(s, pid).length) { flag('legal', `END_TURN abgelehnt ohne legale Aktion: ${validateAction(s, act, pid)}`); step('advanceTurn', () => advanceTurn(s, true)); } } else flag('legal', `abgelehnt, obwohl legal: ${desc(act)}`); }
            } else {
                let dec; const r0 = step('cpu choose', () => { dec = fastAiAction(s, pid); });
                if (r0 === 'crash') break;
                const act = dec && dec.action ? dec.action : { type: 'END_TURN', actorId: pid };
                const r = step('cpu ' + desc(act), () => applyAction(s, act, true, pid));
                if (r === 'crash') break;
                if (r === false) {
                    if (act.type !== 'END_TURN') { flag('legal', `CPU-Aktion abgelehnt: ${desc(act)}`); step('cpu END_TURN', () => applyAction(s, { type: 'END_TURN', actorId: pid }, true, pid)); }
                    else { const f = getAttackActions(s, pid)[0]; if (f) step('cpu forced attack', () => applyAction(s, f, true, pid)); else step('advanceTurn', () => advanceTurn(s, true)); }
                }
            }
        }
    } catch (e) { flag('crash', 'Schleife: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); }
    if (!s.gameOver && guard >= 6000) flag('stuck', `kein Spielende nach ${guard} Schritten (Zug ${s.turn})`);
    if (gameFinds.length) {
        finds.push(...gameFinds);
        if (typeof DLOG !== 'undefined' && DLOG.cur) try { fs.writeFileSync(path.join(OUTDIR, name + '.txt'), dlogText(DLOG.cur, { full: true })); } catch (e) { }
    }
    if (ARGV.includes("--verbose")) out(`${name}: Zug ${s.turn}, ${s.gameOver ? "Ende" : "offen"}, Schritte ${guard}, P1 ${getPlayer(s, 1).hero.damage} Schaden, P2 ${getPlayer(s, 2).hero.damage} Schaden`);
    PROC.stdout.write(`\rFuzz ${gi + 1}/${N} · Funde ${finds.length}   `);
}
out('');

function firstDiff(a, b) {
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return '…' + a.slice(Math.max(0, i - 60), i + 40).replace(/\s+/g, ' ') + ' ⟶ ' + b.slice(i, i + 40).replace(/\s+/g, ' ');
}
// Kartenzahl darf sich ändern, wenn die zuletzt aufgelöste/gespielte Karte Karten erzeugt oder Tokens umwandelt –
// grob über Kartentexte im Log der letzten Aktion (copy/token/create/"put … into … hand" aus dem Nichts)
function countOk(s, what) { return /copy|copies|token/i.test(what); }

// ---------------------------------------------------------------- Bericht
const byKind = {};
for (const f of finds) { const key = f.kind + ': ' + f.msg.replace(/#[0-9a-z]+|\b[0-9a-z]{4}\b|\d+ → \d+/g, '…').slice(0, 160); (byKind[key] = byKind[key] || []).push(f); }
const lines = [`# Fuzz-Bericht (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, '',
    `${N} Partie(n), ${steps} Schritte, ${((Date.now() - t0) / 1000).toFixed(0)} s. Aufruf: \`node bin/fuzz.js ${ARGV.join(' ')}\``, '',
    `Funde: ${finds.length} (${Object.entries(kinds).map(([k, v]) => k + ' ' + v).join(', ') || 'keine'})`, ''];
for (const [k, l] of Object.entries(byKind).sort((x, y) => y[1].length - x[1].length)) {
    lines.push(`- **${k}** ×${l.length}`);
    for (const f of l.slice(0, 3)) lines.push(`  - Seed ${f.seed} Zug ${f.turn}, nach \`${f.last.slice(0, 120)}\` – ${f.file}`);
}
fs.mkdirSync(path.dirname(REPORT), { recursive: true }); fs.writeFileSync(REPORT, lines.join('\n') + '\n');
out(`${N} Partien: ${finds.length} Funde (${Object.entries(kinds).map(([k, v]) => k + ' ' + v).join(', ') || 'keine'}) · Bericht ${REPORT}`);
PROC.exitCode = finds.length ? 1 : 0;
