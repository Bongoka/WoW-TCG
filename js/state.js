// ============================================================================
// SPIELZUSTAND – alles serialisierbar (structuredClone), keine Funktionen
// ============================================================================
let G = null;

// Anteil der Spielkarten mit Damaged-Maske (1 = alle). Booster-Karten schalten die Maske selbst ab.
const DAMAGE_MASK_CHANCE = 1;
// Masken-Bilder cards/damaged<N>.png, ab 13 .webp. Nicht mehr im Einsatz: 1 (Brandlöcher), 12 (Wasserflecken), 7 (Leicht).
const DAMAGE_MASKS = [3, 4, 5, 6, 10, 13, 14, 17, 18, 19, 20];
const maskFile = id => `damaged${id}.${id >= 13 ? 'webp' : 'png'}`;
const randomMaskId = () => DAMAGE_MASKS[Math.floor(Math.random() * DAMAGE_MASKS.length)];
function applyRandomDamage(card, force = false) {
    if (Math.random() < DAMAGE_MASK_CHANCE || force) {
        card.hasDamageMask = true;
        card.maskId = randomMaskId();
        const flips = [];
        if (Math.random() < 0.5) flips.push('scaleX(-1)');
        if (Math.random() < 0.5) flips.push('scaleY(-1)');
        card.maskStyle = flips.length ? flips.join(' ') : 'none';
        card.maskOpacity = Math.random();
    }
    return card;
}

// Karteninstanz: b = gedruckte Grundwerte; atk/hp/def/strike sind Anzeige-Werte (refreshDisplay)
function makeCardInst(cardId, forceMask = false, ownerPid) {
    const d = CARDS[cardId];
    // Verdeckte Karte (id 0): nur in der Online-Sicht eines Mitspielers (Decks sind dort verdeckt, online.js netRedact) –
    // die lokale Vorschau zieht dann einen Platzhalter, den der Stand des Hosts gleich ersetzt
    if (!d) return { uid: 'c_' + Math.random().toString(36).substr(2, 9), id: 0, name: '', type: 'Hidden', hidden: true, cost: 0, damage: 0, exhausted: false, tm: [], counters: {}, owner: ownerPid, b: { atk: 0, hp: 0, def: 0, strike: 0 } };
    const inst = { ...d, uid: 'c_' + Math.random().toString(36).substr(2, 9), isFoil: Math.random() < 0.1,
        damage: 0, exhausted: false, tm: [], counters: {}, owner: ownerPid,
        b: { atk: d.atk || 0, hp: d.hp || 0, def: d.def || 0, strike: d.strike || 0 } };
    if (d.totem) inst.b.hp = d.totemHp || d.hp || 1;
    // Roguelike-Aufwertung: Im Spiel ist die Karte weiterhin die Originalkarte (ID für Kartenregeln, Uniqueness,
    // Death Rattle …); die Aufwertung bleibt in den kopierten Werten und in rlUp (für die Rückkehr ins Deck, deckId).
    if (d.upgradedFrom && CARDS[d.upgradedFrom]) { inst.rlUp = cardId; inst.id = d.upgradedFrom; inst.name = CARDS[d.upgradedFrom].name; }
    return applyRandomDamage(inst, forceMask);
}

function createPlayerState(id, heroId, deckList) {
    const hero = CARDS[heroId];
    const heroInst = applyRandomDamage({ ...hero, uid: 'hero_' + id, isFoil: Math.random() < 0.1, damage: 0, exhausted: false,
        weapons: [], armors: [], tm: [], counters: {}, owner: id, flipped: false,
        b: { atk: 0, hp: hero.hp || 0, def: 0, strike: 0 } });
    // Pandaren-Helden (Set mists): der Held gilt als die Fraktion seines Decks ("either [Alliance] or [Horde] cards"); ohne Fraktionskarten neutral
    if (hero.factionChoice && typeof deckFactionOf === 'function') { const f = deckFactionOf(deckList); if (f.length === 1) heroInst.faction = f[0]; }
    return {
        id, hero: heroInst,
        deck: shuffleDeck(deckList), hand: [], allies: [], resources: [], graveyard: [], ongoing: [], removed: [],
        className: hero.class || 'Neutral', faction: heroInst.faction || 'Neutral', talent: hero.talent || null,
        maxHandSize: 7, mulliganed: false,
        stats: { played: {}, completed: {} },
        // Deck-Plan für die CPU-Bewertung (ai.js): wie das Deck gewinnen will (aggro/midrange/control), aus der Deckliste
        aiPlan: typeof aiDeckPlan === 'function' ? aiDeckPlan(heroId, deckList, id) : null
    };
}

// Leerer Spielzustand (für echtes Spiel, Simulation und Tests)
function newGameState(heroId1, deck1, heroId2, deck2) {
    return {
        turn: 1, activePlayer: 1, placedResource: false, gameOver: false, winner: null,
        phase: 'main', queue: [], chain: [], chainPrep: null, win: null, pending: null, battle: null,
        pe: [], delayed: [], waitTrig: [], lastTurnOf: { 1: 1, 2: 0 },
        humans: [], real: false,
        p1: createPlayerState(1, heroId1, deck1), p2: createPlayerState(2, heroId2, deck2)
    };
}

// Kopie für KI-Suche: niemals echt, niemand ist Mensch
// Statische Kartenlisten (aus CARDS) werden geteilt statt kopiert – sie dürfen nie verändert werden.
// Sonst reines JSON ohne Mehrfach-Referenzen (Ausnahme Noali, siehe cloneState): eine einfache Tiefenkopie ist gleichwertig zu structuredClone, aber deutlich schneller.
const CLONE_SHARED = { limitTags: 1, allowedClasses: 1, allowedFactions: 1, subtypes: 1, allyTypes: 1 };
function deepCopy(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) { const n = v.length, a = new Array(n); for (let i = 0; i < n; i++) a[i] = deepCopy(v[i]); return a; }
    const o = {};
    for (const k in v) { const x = v[k]; o[k] = (x === null || typeof x !== 'object' || CLONE_SHARED[k] === 1) ? x : deepCopy(x); }
    return o;
}
function cloneState(s) {
    const c = deepCopy({ ...s, _undo: null, fxq: null });
    c.real = false; c.humans = []; c.look = true;   // Vorausschau: in Kopien antwortet niemand in Prioritätsfenstern
    // Während einer CPU-Entscheidung (AI_VIEW, ai.js aiFairRun): verdeckte Karten der Gegner durch eine Stichprobe ersetzen
    if (typeof AI_VIEW !== 'undefined' && AI_VIEW && !s._fair && typeof aiDeterminize === 'function') aiDeterminize(c, AI_VIEW.pid, AI_VIEW.seed);
    // Einzige Mehrfach-Referenz: Imp Mistress Noali (Set 6) – verdeckte Ressource und Imp-Ally sind dasselbe Objekt. Die
    // Tiefenkopie macht daraus zwei; ohne Neuverknüpfung entfernte der Zustandsabgleich die Imps in jeder Vorausschau
    for (const p of allPl(c)) for (const a of p.allies) if (a.allyRes6) { const r = p.resources.find(x => x.card.uid === a.uid); if (r) r.card = a; }
    return c;
}

// ---------------------------------------------------------------- Mehrspieler (Raid, später 2 gegen 2)
// 1 gegen 1: nur p1/p2, s.pids fehlt. Mehrspieler: s.pids = Spieler in Zugreihenfolge (im Uhrzeigersinn, CR 102),
// s.team = { pid: Team }, Spieler p1 … pN. Ausgeschiedene Spieler (p.out) bleiben im Zustand, haben aber keine Karten mehr.
function getPlayer(s, id) { return id === 1 ? s.p1 : id === 2 ? s.p2 : s['p' + id]; }
function allPl(s) { return s.pids ? s.pids.map(i => s['p' + i]) : [s.p1, s.p2]; }
function livePids(s) { return s.pids ? s.pids.filter(i => !s['p' + i].out) : [1, 2]; }
function teamOf(s, pid) { return s.team ? s.team[pid] : pid; }
function isFoePid(s, a, b) { return teamOf(s, a) !== teamOf(s, b); }
// Gegner (CR-Glossar "Opposing"): alle noch spielenden Spieler eines anderen Teams
function foePids(s, pid) { return s.pids ? livePids(s).filter(i => isFoePid(s, pid, i)) : [pid === 1 ? 2 : 1]; }
// Befreundete Spieler (CR-Glossar "Friendly": du und im Mehrspieler die Spieler deines Teams)
function friendPids(s, pid) { return s.pids ? livePids(s).filter(i => !isFoePid(s, pid, i)) : [pid]; }
// Der eine Gegner: 1 gegen 1 der andere Spieler, im Raid für jeden Raider der Boss. Hat ein Spieler mehrere Gegner
// (der Boss), gilt der Gegner im Blick (s.focus[pid], z. B. bei der KI-Bewertung), sonst der Zugspieler bzw. der erste
function getOpponent(s, id) {
    if (!s.pids) return id === 1 ? s.p2 : s.p1;
    const f = foePids(s, id);
    if (f.length === 1) return s['p' + f[0]];
    const want = s.focus && s.focus[id];
    const pick = f.includes(want) ? want : f.includes(s.activePlayer) ? s.activePlayer : (f[0] || (id === 1 ? 2 : 1));
    return s['p' + pick];
}
function oppId(s, pid) { return getOpponent(s, pid).id; }
// Nächster Spieler im Uhrzeigersinn (ausgeschiedene übersprungen)
function nextPid(s, pid) { if (!s.pids) return pid === 1 ? 2 : 1; const l = livePids(s); const i = s.pids.indexOf(pid); for (let k = 1; k <= s.pids.length; k++) { const n = s.pids[(i + k) % s.pids.length]; if (l.includes(n)) return n; } return pid; }
// Alle (noch spielenden) Spieler in Zugreihenfolge, beginnend bei first (CR 101.3: "starting with the turn player")
function turnOrderFrom(s, first) { if (!s.pids) return [first, first === 1 ? 2 : 1]; const l = livePids(s), i = s.pids.indexOf(first), out = []; for (let k = 0; k < s.pids.length; k++) { const n = s.pids[(i + k) % s.pids.length]; if (l.includes(n)) out.push(n); } return out; }
function turnOrder(s) { return turnOrderFrom(s, s.activePlayer); }
// getReadyRes / payRes stehen in engine.js
function hasPowers(char) { return !char.powersRemoved; }
function isHordeCard(c) { return !!c && (c.faction === 'Horde' || (Array.isArray(c.allowedFactions) && c.allowedFactions.includes('Horde'))); }

// Statistik: was hat ein Spieler in diesem Spiel tatsächlich gespielt / abgeschlossen
function statPlayed(s, pid, id) { const p = getPlayer(s, pid); if (p && p.stats) p.stats.played[id] = (p.stats.played[id] || 0) + 1; }
function statCompleted(s, pid, id) { const p = getPlayer(s, pid); if (p && p.stats) p.stats.completed[id] = (p.stats.completed[id] || 0) + 1; }
