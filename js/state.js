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
    if (d.cu) inst.cu = cardId;                                                          // angepasste Karte (customcards.js): Kosten, Werte und Schlüsselwörter der Kopie
    if (typeof cardId === 'string') inst.advMore = 1;                                      // Abenteuermodus: Defias-Informant, "diese Karte kostet (1) mehr" (adventure.js)
    return applyRandomDamage(inst, forceMask);
}

// Gedruckte Werte einer Karte im Spiel: bei angepassten Karten die der Kopie statt des Originals (dessen ID sie trägt)
function cdOf(c) { return (c && c.cu && CARDS[c.cu]) || CARDS[c.id]; }

function createPlayerState(id, heroId, deckList) {
    const hero = CARDS[heroId];
    const heroInst = applyRandomDamage({ ...hero, uid: 'hero_' + id, isFoil: Math.random() < 0.1, damage: 0, exhausted: false,
        weapons: [], armors: [], tm: [], counters: {}, owner: id, flipped: false,
        b: { atk: 0, hp: hero.hp || 0, def: 0, strike: 0 } });
    // Pandaren-Helden (Set mists): der Held gilt als die Fraktion seines Decks ("either [Alliance] or [Horde] cards"); ohne Fraktionskarten neutral
    if (hero.factionChoice && typeof deckFactionOf === 'function') { const f = deckFactionOf(deckList); if (f.length === 1) heroInst.faction = f[0]; }
    const cu = typeof CU !== 'undefined' ? [...new Set([heroId, ...deckList].filter(CU.is))] : [];   // angepasste Karten im Deck (für Worker und Spielstand)
    return {
        id, hero: heroInst, ...(cu.length ? { cu, ...(CU.defsOf(cu) ? { cuDefs: CU.defsOf(cu) } : {}) } : {}),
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
const CLONE_SHARED = { nxStart: 1, cuKw: 1, cu: 1, cuDefs: 1, limitTags: 1, allowedClasses: 1, allowedFactions: 1, subtypes: 1, allyTypes: 1 };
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

// Spieler-IDs tauschen: Spieler 1 ⇄ 2 in allen Feldern, die eine Spieler-ID tragen
// NET_PID_KEYS: Wert ist eine Spieler-ID (auch Listen davon, z. B. order: [1, 2]); nur die Werte 1 und 2 werden getauscht
const NET_PID_KEYS = new Set(['aggr', 'pid', 'lhBy', 'prio', 'actorId', 'srcPl', 'pl', 'owner', 'by', 'opp', 'first', 'wantedBy', 'onTurnOf', 'chooser', 'apid', 'dpid', 'activePlayer', 'winner', 'firstPid',
    'resolvingPl', '_logPid', 'pids', 'lastTurnPid9', 'sp', 'tp', 'tpid', 'hpid', 'spid', 'wasCtrl', 'from', 'to', 'ctrl', 'who', 'o', 'horrid', 'reveal', 'alashon8', 'mcFrom', 'ctl0', 'plunderFrom', 'helwenFrom', 'vunFrom13', 'order',
    'foe', 'oid', 'gpid', 'tgtPid', 'victimPid', 'fromDeck', 'fromRfg', 'healBy', 'vp', 'skip',
    'boss', 'raid']);   // Raid: s.raid.boss, s.teamLead.raid/.boss (s.raid selbst ist ein Objekt und wird normal durchlaufen)
// NET_PID_MAPS: Schlüssel ist eine Spieler-ID ("1"/"2") oder beginnt damit ("1:ally", "2:hero_1" …)
const NET_PID_MAPS = new Set(['vp', 'gates', 'decks', 'lastTurnOf', 'mstats', 'firstTurnOf', 'halion15', 'widow15', 'urn15', 'skip', 'netReady', 'chosen', 'bids',
    'abil9', 'allyDmg12', 'died11', 'disc9', 'gyIn17', 'healed13', 'heroAtk17', 'heroDmg13', 'heroHit10', 'heroHurtBy11', 'holy13', 'left13', 'q9', 'questRes12', 'sh12', 'shHero12', 'nature',
    'cd9', 'demon9', 'played14', 'dtBy20', 'declined', 'pkgPass', 'stopAllP', 'team', 'raidSeat', 'netSeats', 'focus', 'agmAlt', 'agmUp',
    'allyDied19', 'died23', 'allyDied34', 'eq22', 'eqp22', 'kor22', 'qup36', 'coatHit36', 'fatal21', 'falls', 'wlLeft',
    'by', 'pids', 'allies', 'n']);   // hdmg22.by, frost22.by, mercy21.pids, h21.pids, maw21.allies, strk23.n (Listen gleichen Namens laufen vorher durch)
// NET_PID_VALS: Werte der Karte (uid → Spieler-ID bzw. Liste von Spieler-IDs), teamLead (Team → Spieler-ID); NET_PID_PREFIX: Text, der mit "Spieler-ID:" beginnt
const NET_PID_VALS = new Set(['enslave', 'heroHit', 'teamLead', 'ysh36']);
const NET_PID_PREFIX = new Set(['ctx']);
function netMirror(st) { return pidSwap(st, 1, 2); }
// Spieler a ⇄ b tauschen (Online-Gast und Hotseat: 1 ⇄ 2; Raid-Hotseat und Online-Mehrspieler: 1 ⇄ der Spieler, der sieht/handelt).
// Zweimal getauscht = Original. Spieler-Optionen einer offenen Wahl (pl/plSelf/plFoe aus expandPlayerOpts) tragen die Spieler-ID auch in v,
// ebenso Optionen mit plV: 1 („Welcher Spieler?“ ohne anklickbaren Helden) – jede Wahl, deren Wert eine Spieler-ID ist, braucht eins davon.
function pidSwap(st, a, b) {
    const sw = v => v === a ? b : v === b ? a : v;
    const swKey = k => { const m = /^(\d+)(:.*)?$/.exec(k); return m ? sw(+m[1]) + (m[2] || '') : k; };
    const walk = (v, key) => {
        if (v === null || typeof v !== 'object') return NET_PID_KEYS.has(key) ? sw(v) : NET_PID_PREFIX.has(key) && typeof v === 'string' ? swKey(v) : v;
        if (Array.isArray(v)) return v.map(x => walk(x, NET_PID_KEYS.has(key) ? key : null));
        const o = {};
        for (const k in v) o[k] = NET_PID_VALS.has(key) ? walk(v[k], 'pid') : walk(v[k], k);
        if ((v.plSelf || v.plFoe || v.plV || (v.pl !== undefined && v.heroUid !== undefined)) && typeof v.v === 'number') o.v = sw(v.v);
        if (v.modePl && typeof v.mode === 'number') o.mode = sw(v.mode);                    // gewählter Zielspieler eines Kettenglieds (engine.js finishPrep0)
        if (NET_PID_MAPS.has(key)) { const r = {}; for (const k in o) r[swKey(k)] = o[k]; return r; }
        return o;
    };
    const m = walk(st, null);
    const pa = m['p' + b], pb = m['p' + a]; m['p' + a] = pa; m['p' + b] = pb; pa.id = a; pb.id = b;
    return m;
}
