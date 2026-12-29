// Raider-Decks für die Raid-Prüfungen (icecheck.js, cotcheck.js, raidsim.js): alle fertigen Decks des Projekts, dazu Zufallsdecks aller Helden.
// Aufruf nach dem Laden der Spieldateien: require('./raiddecks.js')() → { list: [{ hero, cards, name, src }], pick(art) }   art: 'listen' | 'zufall' | 'alle' (abwechselnd)
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const run = c => vm.runInThisContext(c), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
module.exports = () => {
    const CARDS = run('CARDS'), heroes = Object.values(CARDS).filter(c => c.type === 'Hero' && !c.masterHero && !c.isToken && !run('CARD_ISSUES')[c.id]), legal = run('legalCardsFor'), sets = {};
    const norm = n => n.toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim(), idx = {}, hidx = {};
    for (const c of Object.values(CARDS)) { if (c.isToken || c.raidOnly) continue; const k = norm(c.name), m = c.type === 'Hero' && !c.masterHero ? hidx : idx; if (!(k in m)) m[k] = c.id; }
    // Held ohne passenden Eintrag: der Held, mit dem die meisten Karten des Decks legal sind
    const bestHero = cards => { const byKey = {}; for (const h of heroes) byKey[[h.className || h.cls || h.allowedClasses, h.faction].join()] ??= h; let b = null, n = -1;
        for (const h of Object.values(byKey)) { const L = sets[h.id] ??= new Set(legal(h.id)), k = cards.filter(id => L.has(id)).length; if (k > n) { n = k; b = h.id; } } return b; };
    const parse = (txt, hero) => { const cards = []; let miss = 0; for (const l of txt.split('\n')) { const m = /^\s*(\d+)x?\s+(.+?)\s*$/.exec(l); if (!m || +m[1] > 60) continue; const id = idx[norm(m[2])]; if (id) for (let i = 0; i < +m[1]; i++) cards.push(id); else if (hidx[norm(m[2])]) hero = m[2]; else miss += +m[1]; }
        return { cards, miss, hero: hidx[norm(hero || '')] || bestHero(cards) }; };
    const list = [], add = (src, name, hero, cards) => { cards = cards.filter(id => CARDS[id] && !CARDS[id].raidOnly); if (cards.length >= 40 && CARDS[hero]) list.push({ src, name, hero, cards }); };
    for (const [f, v] of [['metadecks', 'META_DECKS'], ['metadecks', 'PVE_DECKS'], ['starterdecks', 'STARTER_DECKS'], ['tourneydecks', 'TOURNEY_DECKS']]) {
        const l = vm.runInThisContext(`(function(){${read(`js/${f}.js`)}\nreturn ${v};})()`);
        for (const d of l) { const o = typeof d === 'string' ? { name: d.split('\n')[0], cards: d } : d, p = parse(o.cards, o.hero); add(v, o.name, p.hero, p.cards); } }
    for (const d of run('GAME_DECKS')) add('GAME_DECKS', d.name, d.hero, d.cards);
    for (const f of fs.readdirSync(path.join(ROOT, 'docs')).filter(f => /^deck_.*\.json$/.test(f)).map(f => 'docs/' + f).concat('bin/decks-sync.json')) {
        if (!fs.existsSync(path.join(ROOT, f))) continue; const j = JSON.parse(read(f)); for (const d of Array.isArray(j) ? j : j.decks || []) if (d && d.cards) add(f, d.name, d.hero, d.cards); }
    const seen = new Set(), uniq = list.filter(d => { const k = d.hero + ':' + d.cards.slice().sort((a, b) => a - b).join(); if (seen.has(k)) return false; seen.add(k); return true; });
    const rnd = a => a[Math.floor(Math.random() * a.length)]; let n = 0;
    const pick = art => { const r = art === 'zufall' || art === 'alle' && n++ % 2; if (r) { const h = rnd(heroes); return { ...run('randomLegalDeck')(h.id), name: 'Zufall ' + h.name, src: 'zufall' }; } const d = rnd(uniq); return { hero: d.hero, cards: d.cards.slice(), name: d.name, src: d.src }; };
    return { list: uniq, pick };
};

// --karten (icecheck.js, cotcheck.js): jede Raiderkarte einzeln in einer laufenden Raid-Lage (zehn Züge gespielt, gefüllte Felder): spielen bzw. legen und
// abschließen, ihre Kräfte nutzen, dann laufen die Züge des Bosses und der Mitspieler. Alles zufällig, geprüft mit denselben Prüfungen wie die ganzen Partien.
module.exports.KARTEN = `function KARTEN({ POOL, PLAYED, DONE = new Set(), S, SEED, MS, T0, flag, set, step, settle, check, mk }) {
    const rnd = l => l[Math.floor(Math.random() * l.length)], boss = s => s.raid.boss;
    const endTurn = s => { const pid = s.activePlayer; if (!applyAction(s, { type: 'END_TURN', actorId: pid }, false, pid)) { const f = getAttackActions(s, pid)[0]; if (!f || !applyAction(s, f, false, pid)) advanceTurn(s, true); } settle(s); };
    // Alle handeln zufällig (schnell); die CPU-Vorausschau prüfen die ganzen Partien und raidsim.js
    const act = (s, n) => { const pid = s.activePlayer; for (let i = 0; i < n && !s.gameOver && s.activePlayer === pid; i++) { const l = getLegalActions(s, pid).filter(x => x.type !== 'END_TURN' && x.type !== 'PASS'), r = l.filter(x => x.type === 'PLACE_RESOURCE'); if (!l.length) break;
        if (!applyAction(s, i === 0 && r.length ? rnd(r) : rnd(l), false, pid)) break; settle(s); } if (!s.gameOver && s.activePlayer === pid) endTurn(s); };
    const base = k => { Math.random = seededRandom((SEED + k) * 7919); for (let t = 0; t < 20 && Date.now() - T0 < MS; t++) { const s = mk(); s.real = false; s.humans = s.pids.slice(); dealOpeningHands(s); raidBegin(s); settle(s); for (let i = 0; i < 12 && !s.gameOver; i++) act(s, 3);
        while (!s.gameOver && s.activePlayer === boss(s)) act(s, 3); if (!s.gameOver && isIdle(s)) return s; } return null; };
    let b = null, n = 0;
    if (DONE.size) POOL.splice(0, POOL.length, ...POOL.filter(x => !DONE.has(x)));
    while (POOL.length && Date.now() - T0 < MS) {
        if (n++ % 25 === 0) b = base(n) || b; if (!b) break;
        const id = POOL.pop(), C = CARDS[id]; Math.random = seededRandom(SEED * 31 + id); set('Karte ' + id); let what = C.name;
        try {
            const s = deepCopy(b); s.humans = s.pids.slice(); s.stopAll = false; const pid = s.activePlayer, p = getPlayer(s, pid);
            if (s._tot) s._tot += 16; for (let i = 0; i < 15; i++) p.resources.push({ card: makeCardInst(1145, false, pid), faceUp: false, exhausted: false }); p.resources.forEach(r => { r.exhausted = false; }); s.resPlaced = 0; p.hero.exhausted = false;
            const c = makeCardInst(id, false, pid); p.hand.push(c); step(s, 'Beginn mit ' + C.name);
            const own = l => l.filter(a => (a.type === 'PLAY_CARD' || a.type === 'PLACE_RESOURCE') && !a.gyUid && p.hand[a.handIdx] && p.hand[a.handIdx].uid === c.uid);
            let l = own(getLegalActions(s, pid)); const pl = l.filter(a => a.type === 'PLAY_CARD'), up = l.filter(a => a.type === 'PLACE_RESOURCE' && /face up|offen/.test(a.desc || '')), a = pl.length ? rnd(pl) : up.length ? rnd(up) : null;
            if (a && applyAction(s, a, false, pid)) { PLAYED.add(id); what = 'Karte ' + C.name; settle(s); check(s, what); S.games++; }
            else S.over.boss++;                                                                  // nicht spielbar (Instant ohne Ziel, falsche Lage)
            for (let i = 0; i < 4 && !s.gameOver && s.activePlayer === pid; i++) { l = getLegalActions(s, pid).filter(x => x.srcUid === c.uid || x.attackerUid === c.uid || x.type === 'COMPLETE_QUEST' && (p.resources[x.resIdx] || { card: {} }).card.uid === c.uid); if (!l.length) break;
                const x = rnd(l); what = C.name + ' ' + x.type + ' ' + (x.key || ''); if (!applyAction(s, x, false, pid)) break; settle(s); check(s, what); }
            if (!s.gameOver && s.activePlayer === pid) endTurn(s); check(s, C.name + ': Zugende');
            for (let i = 0; i < 5 && !s.gameOver; i++) { what = C.name + ': Zug danach'; act(s, 3); check(s, what); }
            S.turns += s.turn;
        } catch (e) { flag('ABSTURZ nach ' + what + ': ' + e.stack.split('\\n').slice(0, 4).join(' | ')); }
    }
    S.rest = POOL.length;
}`;
