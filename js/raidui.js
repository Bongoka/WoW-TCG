// ============================================================================
// RAID – Oberfläche: Plätze und Start (Einrichtung im Spielen-Bildschirm, playsetup.js), Leiste der Mitspieler, Hintergrund
// Regeln und Kartenverhalten stehen in raid.js (DOM-frei). Der Boss sitzt oben (Spieler 2), du unten (Spieler 1),
// die CPU-Mitspieler (3 …) zeigt die Leiste links – ihre Karten sind wie alle Karten im Spiel anklickbar (Ziele, Zoom).
// ============================================================================
// ---------------------------------------------------------------- Einrichtung
// Die Oberfläche ist der Spielen-Bildschirm (playsetup.js, Modus Raid / Dungeon). Hier die gemerkten Plätze
// { c: 'human' | 'cpu' | 'off', d: Deck-ID oder '' (Zufall) }, Boss-Steuerung, Dungeon-Schwierigkeit und die Prüfung.
// Mehrere Spieler = Hotseat (wer handelt, sitzt unten, dazwischen ein Zwischenbildschirm), nur CPU = Zuschauen.
const RAID_SEATS = 5;
const RAID_UI = { raid: 'onyxia', seats: null, boss: 'cpu', dgMode: 'novice' };   // boss: wer den Boss spielt ('cpu' | 'human'); dgMode: Schwierigkeit eines Dungeons
try {
    const o = JSON.parse(localStorage.getItem('wow_tcg_raid') || 'null');
    if (o && typeof o.raid === 'string') RAID_UI.raid = o.raid;
    if (o && o.boss === 'human') RAID_UI.boss = 'human';
    if (o && typeof o.dgMode === 'string') RAID_UI.dgMode = o.dgMode;
    if (o && Array.isArray(o.prev)) RAID_UI.prev = o.prev;
    if (o && Array.isArray(o.seats)) RAID_UI.seats = o.seats;
    else if (o && o.deck) RAID_UI.seats = [{ c: 'human', d: o.deck }, ...Array.from({ length: RAID_SEATS - 1 }, (_, i) => ({ c: i < (o.n || 3) ? 'cpu' : 'off', d: '' }))];   // alte Einstellung (ein Deck + Anzahl CPU)
} catch (e) {}
if (!RAID_UI.seats) RAID_UI.seats = [{ c: 'human', d: '' }, { c: 'cpu', d: '' }, { c: 'cpu', d: '' }, { c: 'off', d: '' }, { c: 'off', d: '' }];   // 3 Raider; „+“ im Spielen-Bildschirm nimmt weitere dazu
RAID_UI.seats = Array.from({ length: RAID_SEATS }, (_, i) => { const x = RAID_UI.seats[i] || {}; return { c: ['human', 'cpu', 'off'].includes(x.c) ? x.c : 'off', d: x.d || '' }; });
const raidSave = () => { try { localStorage.setItem('wow_tcg_raid', JSON.stringify({ raid: RAID_UI.raid, seats: RAID_UI.seats, boss: RAID_UI.boss, dgMode: RAID_UI.dgMode, prev: RAID_UI.prev || undefined })); } catch (e) {} };
const RAID_TILE_ART = { onyxia: 'raidart/onyxia/Stage 1.webp', mc: 'raidart/mc/Ragnaros.webp', naxx: "raidart/naxx/Kel'Thuzad.webp", bt: 'raidart/bt/The Betrayer.webp', ice: 'raidart/ice/The Lich King.webp', cot: 'raidart/cot/Murozond.webp', mag: 'raidart/mag/Stage 2.webp' };
// Raid-/Dungeon-Deck als 3D-Box (Aufbau wie deckBoxHTML in features.js: Front, rechte Seite, Deckel, Schatten). Flächen aus den
// Box-Bildern zugeschnitten (bin/boxart.js → raidart/box/<id>-front|side|top.webp). Ohne Box-Bild: Platzhalter mit dem Raid-Artwork.
// Jeder Eintrag in RAIDS hat eine Box, außer er sagt box: false. Fehlt ein Bild (neuer Raid ohne bin/boxart.js), merkt das der
// Vorlader (RAID_BOX_MISS) und die Box fällt auf das Artwork zurück – nichts muss hier von Hand nachgetragen werden.
const RAID_BOX_MISS = new Set();
const raidHasBox = id => !!RAIDS[id] && RAIDS[id].box !== false && !RAID_BOX_MISS.has(id);
// Box-Bilder aller Raids/Dungeons einmal laden, dekodieren und als Blob-URL behalten: Blättern und Maus-Neigung laden nie nach
// (auch nicht, wenn der Server „no-store“ schickt). Ohne fetch/Blob (file://) bleiben die normalen Adressen.
const RAID_BOX_IMG = {};                                                               // absolute Adresse → { url: Blob-URL, img }
const raidBoxSrc = (id, f) => new URL(`raidart/box/${id}-${f}.webp`, location.href).href;
function raidBoxPreload() {
    if (raidBoxPreload.done || typeof fetch !== 'function' || typeof location === 'undefined' || location.protocol === 'file:' || !(URL && URL.createObjectURL)) return;
    raidBoxPreload.done = true;
    for (const id of Object.keys(RAIDS)) if (RAIDS[id].box !== false) for (const f of ['front', 'side', 'top']) {
        const a = raidBoxSrc(id, f);
        fetch(a).then(r => r.ok ? r.blob() : null).then(b => {
            if (!b) { if (!RAID_BOX_MISS.has(id)) { RAID_BOX_MISS.add(id); if (typeof psRefresh === 'function') psRefresh(); } return; }
            const img = new Image(), url = URL.createObjectURL(b); img.src = url;
            return (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => { RAID_BOX_IMG[a] = { url, img }; });
        }).catch(() => {});
    }
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(raidBoxPreload, 1500));
function raidBoxHTML(raidId, size = '') {
    const R = RAIDS[raidId];
    raidBoxPreload();
    if (!raidHasBox(raidId)) return `<div class="dbox-special rsu-bossart" style="background-image:url('${encodeURI(RAID_TILE_ART[R.id] || 'backgrounds/' + R.bg).replace(/'/g, '%27')}')"></div>`;
    const u = f => { const a = raidBoxSrc(raidId, f); return `url(&quot;${RAID_BOX_IMG[a] ? RAID_BOX_IMG[a].url : a}&quot;)`; };   // vorgeladen: Blob-URL
    const sideG = 'linear-gradient(90deg, rgba(0, 0, 0, .42), rgba(0, 0, 0, .18) 45%, rgba(0, 0, 0, .5))';
    const topG = R.dungeon && !R.raidGroup ? 'linear-gradient(rgba(255, 255, 255, .14), rgba(0, 0, 0, .12))' : 'linear-gradient(rgba(0, 0, 0, .25), rgba(0, 0, 0, .45))';
    return `<div class="dbox gbox ${R.dungeon && !R.raidGroup ? 'dungeon' : 'raid'}${size === 'big' ? ' big' : ''}"><div class="dbox-3d">`
        + `<div class="dbox-f dbox-front" style="background-image:${u('front')}"><i class="dbox-gloss"></i></div>`
        + `<div class="dbox-f dbox-side" style="background-image:${sideG}, ${u('side')}"></div><div class="dbox-f dbox-top" style="background-image:${topG}, ${u('top')}"></div>`
        + `</div><div class="dbox-shadow"></div></div>`;
}
// Dungeon: kein Boss-Spieler – der Boss-Platz zeigt statt Spieler/CPU die Schwierigkeit (Regelheft "Dungeon Difficulty Modes")
const raidBossHuman = raidId => RAID_UI.boss === 'human' && !(RAIDS[raidId] || {}).noHumanBoss;
const DG_MODE_HINT = { novice: 'Level 1 · Raider beginnen', experienced: 'Level 1 · Dungeon beginnt', heroic: 'Level 2 · Dungeon beginnt', legendary: 'Level 3 · Dungeon beginnt' };

// Raids mit eigenen Raider-Decks in der Box (RAIDS[id].boxDecks, Icecrown Citadel): beim Auswählen gleich so besetzt, wie der Raid gedacht ist –
// jedes Box-Deck auf einem Platz (du auf dem ersten), CPU als Boss. Die vorige Besetzung (RAID_UI.prev) kommt beim Wechsel zu einem anderen Raid zurück.
function raidEnter(id) {
    if (RAID_UI.raid === id) return;
    const B = (RAIDS[id] || {}).boxDecks, was = (RAIDS[RAID_UI.raid] || {}).boxDecks;
    if (B) {
        if (!was) RAID_UI.prev = RAID_UI.seats.map(x => ({ ...x }));
        RAID_UI.seats = RAID_UI.seats.map((x, i) => i < B.length ? { c: i ? 'cpu' : 'human', d: B[i].id } : { c: 'off', d: '' });
        RAID_UI.boss = 'cpu';
    } else if (was && RAID_UI.prev) { RAID_UI.seats = RAID_UI.prev; RAID_UI.prev = null; }
    RAID_UI.raid = id; raidSave();
}
// Pfeile unter dem Platz: nächstes Box-Deck; sitzt es schon woanders, tauschen die beiden Plätze ihre Decks
function raidBoxCycle(R, i, k) {
    const B = R.boxDecks, s = RAID_UI.seats, at = B.findIndex(d => d.id === s[i].d), nx = B[at < 0 ? 0 : (at + k + B.length) % B.length].id;
    const o = s.find((x, j) => j !== i && x.d === nx); if (o) o.d = s[i].d;
    s[i].d = nx; raidSave();
}
const raidFreeBox = (R, ids) => (R.boxDecks || []).filter(d => !ids.includes(d.id));
// Zufalls-Plätze: mit Box-Decks erst die noch freien, sonst eigene und Turnier-Decks der Fraktion
function raidFreeDecks(R, fac, n, avoid) {
    const box = raidFreeBox(R, avoid).slice(0, n);
    return box.length >= n ? box : box.concat(raidCpuDecks(fac === 'Neutral' ? 'Alliance' : fac, n - box.length, avoid));
}

// Belegte Plätze, ihre gewählten Decks (null = Zufall) und Fehler der Besetzung (Anzahl Raider); note: Hinweis bei gemischten Fraktionen (R100.1)
function raidSeatCheck(raidId, seats) {
    const R = RAIDS[raidId], used = seats.map((x, i) => ({ ...x, i })).filter(x => x.c !== 'off');
    const decks = used.map(x => x.d ? pickDeck(x.d) : null);
    let err = null;
    if (used.length < R.minRaiders) err = tr`Mindestens ${R.minRaiders} Raider.`;
    else if (used.length > R.maxRaiders) err = tr`Höchstens ${R.maxRaiders} Raider.`;
    else err = (R.checkMode && R.checkMode(dgModeKey(raidId, RAID_UI.dgMode), used.length)) || null;
    return { used, decks, err, note: raidMixNote(decks.filter(Boolean).map(d => d.hero), R) };
}
// Zufalls-Decks: eigene und Turnier-Decks der Fraktion (R100.1), sonst Zufallsdecks eines Helden dieser Fraktion
function raidCpuDecks(fac, n, avoid) {
    avoid = new Set([].concat(avoid || []));
    const pool = randomDeckPool().filter(d => !avoid.has(d.id) && CARDS[d.hero] && CARDS[d.hero].faction === fac).sort(() => Math.random() - 0.5);
    const out = pool.slice(0, n).map(d => pickDeck(d.id)).filter(Boolean);
    const heroes = Object.values(CARDS).filter(c => c.type === 'Hero' && c.faction === fac && (c.set || 1) === 1 && !CARD_ISSUES[c.id]).sort(() => Math.random() - 0.5);
    for (let i = 0; out.length < n && i < heroes.length; i++) out.push(randomLegalDeck(heroes[i].id));
    return out;
}

// ---------------------------------------------------------------- Start
// seats: Plätze der Einrichtung. Der erste Mensch wird Spieler 1 (unten), weitere Menschen spielen per Hotseat (G.hotseat,
// pidSwap/hotseatSwap in main.js), ohne Menschen schaut man zu (G.spectate). Die Zugreihenfolge folgt den Plätzen (R200.4).
function initRaid(raidId, seats) {
    const chk = raidSeatCheck(raidId, seats);
    if (chk.err) { showToast(chk.err); return; }
    if (typeof mmHide === 'function') mmHide();
    if (typeof netLeaveGame === 'function') netLeaveGame();
    if (typeof tutStop === 'function') tutStop();
    hotseatHide();
    UNDO.stack = [];
    VIEW.on = false;                                                                  // Kamera neu einrichten (raidCamFollow)
    RAID_SEQ.t = 0; DG_MARK_UI.spin = false;                                           // Bühnen-Folge der vorigen Partie verwerfen
    const R = RAIDS[raidId];
    if (typeof pickMatchBackgroundFrom === 'function') pickMatchBackgroundFrom([R.bg]);
    // Zufalls-Plätze: Fraktion der gewählten Decks, sonst eine zufällige
    const fixed = chk.decks.filter(Boolean);
    const fac = fixed.length ? CARDS[fixed[0].hero].faction : (Math.random() < 0.5 ? 'Alliance' : 'Horde');
    const rnd = raidFreeDecks(R, fac, chk.decks.filter(d => !d).length, fixed.map(d => d.id));
    const decks = chk.decks.map(d => d || rnd.shift());
    if (decks.some(d => !d)) { showToast(tr('Deck nicht gefunden')); return; }
    const humanIdx = chk.used.map((x, k) => x.c === 'human' ? k : -1).filter(k => k >= 0);
    const bossHuman = raidBossHuman(raidId);                                          // Mensch spielt den Boss: der Boss wird Spieler 1 (unten) – nie im Dungeon
    hideGameOver();
    G = newRaidState(raidId, decks, bossHuman ? -1 : humanIdx.length ? humanIdx[0] : 0, R.dungeon || R.modes ? { mode: dgModeKey(raidId, RAID_UI.dgMode) } : {});
    const raiders = G.pids.filter(i => i !== G.raid.boss);                             // in Platz-Reihenfolge
    G.real = true; G.humans = [...(bossHuman ? [G.raid.boss] : []), ...humanIdx.map(k => raiders[k])];
    raidArtPreload(raidId); raidMusicReset(); raidMusicPreload(raidId);
    if (G.humans.length > 1) G.hotseat = { seat: G.raidSeat[1] };
    if (!G.humans.length) G.spectate = true;
    UI.reset(); UI.handOrder = null;
    dealOpeningHands(G);
    for (const pid of G.pids) if (!isHuman(G, pid) && !isBoss(G, pid) && aiWantsMulligan(G, pid)) doMulligan(G, pid);   // R200.3: Boss mit dem Raid-Deck, alle dürfen mulligan
    if (R.bossMulligan && !bossHuman && aiWantsMulligan(G, G.raid.boss)) doMulligan(G, G.raid.boss);   // Molten Core: der Boss behält seine Starthand (R300.5)
    refreshDisplay(G);
    resetBanter();
    const go = () => {
        cpuSay('greet');                                                              // Boss begrüßt den Raid (vor dem ersten Event)
        raidMusic('start');
        raidBegin(G); refreshDisplay(G); render(); playEventAnimations();
        if (G.hotseat) { G.hotseat.go = true; render(); }                             // Hotseat: ab jetzt Zwischenbildschirm bei jedem Wechsel
        if (R.ownStart) { if (!G.pending) setTimeout(driveCpu, 400); return; }
        if (G.activePlayer === 1 && isIdle(G) && isHuman(G, 1)) { showTurnBanner(tr("Dein Zug!")); return; }
        if (!isHuman(G, G.activePlayer)) { showTurnBanner(tr`${getPlayer(G, G.activePlayer).hero.name} ist am Zug!`); setTimeout(driveCpu, 900); }
    };
    render();
    whenImagesReady(G, start);                                                       // Kartenbilder vorladen (main.js)
    function start() {
    if (G.spectate || R.ownStart) { go(); return; }                                   // ownStart (Naxxramas): Quarter-Wahl, Starthand und Mulligan stellt der Raid selbst
    // Starthand: jeder Mensch nacheinander (Hotseat: vorher der Zwischenbildschirm), dann beginnt der Raid.
    // Gemerkt werden die Plätze – die Spieler-IDs tauschen bei jedem Wechsel.
    const mull = (left) => {
        // Hausregel (nicht in den Raid-Regeln): Hearthstone-Mulligan auch im Raid, wenn im Menü gewählt
        if (mulliganMode() === 'hs') { UI.handSeen = new Set(G.p1.hand.map(c => c.uid)); render(); openHsMulligan(() => next(left)); return; }
        render();
        openDecisionModal(tr('Starthand'), tr('Möchtest du deine Starthand behalten oder einmal neu ziehen (Mulligan)?'), [
            { label: tr('Behalten'), cls: 'success', action: () => next(left) },
            { label: 'Mulligan', action: () => { doMulligan(G, 1); refreshDisplay(G); next(left); } }
        ]);
        document.getElementById('decision-modal').classList.add('peek');
    };
    const next = (left) => {
        if (!left.length) { go(); return; }
        const pid = +Object.keys(G.raidSeat).find(k => G.raidSeat[k] === left[0]);
        hotseatHandoff(tr('Starthand'), () => mull(left.slice(1)), pid);
    };
    const rest = G.humans.slice(1).map(pid => G.raidSeat[pid]);
    if (bossHuman && !R.bossMulligan) next(rest); else mull(rest);                    // Molten Core: kein Mulligan für den Boss (R300.5)
    }
}

// ---------------------------------------------------------------- Raid-Hotseat: weiches Reaktionsfenster
// Kann ein anderer menschlicher Raider reagieren (er hat Priorität, CR 410.2 – auf eine Karte, im Kampf, am Zugbeginn oder -ende,
// auch im Zug des Bosses), kommt kein Zwischenbildschirm: dessen Tafel auf der Mittellinie leuchtet und pocht. Wer das Gerät hat
// (Spieler 1: der Zugspieler bzw. im Boss-Zug der, der es gerade hat), kann
//  - die Tafel antippen: Zwischenbildschirm, Wechsel zum Mitspieler, er entscheidet (danach zurück zum Zugspieler),
//  - einfach weiterspielen: jede eigene Aktion lässt den Mitspieler passen,
//  - „Weiter“ (statt „Zug beenden“) tippen: der Mitspieler passt, Kette/Kampf/Phase laufen weiter.
// (Ein Fenster gehört zu genau einem Moment: bevor weiter gehandelt werden kann, muss es schließen, CR 410.4.)
// Pflicht-Entscheidungen (Wahl, Abwerfen …) holen weiterhin per Zwischenbildschirm den Spieler, der entscheiden muss.
// Auch im 2 gegen 2 am Gerät, wenn ein Teamkamerad dessen, der das Gerät hat, reagieren kann (Gegner holen das Gerät per Zwischenbildschirm).
function raidSoftWait(s = G) {
    return !!(s && (s.raid || (s.team && s.pending && s.team[s.pending.pid] === s.team[1])) && s.hotseat && s.hotseat.go && !s.gameOver && s.pending && s.pending.kind === 'priority' && s.pending.pid !== 1
        && isHuman(s, s.pending.pid) && isHuman(s, 1));
}
function raidSoftPass(s = G) {
    for (let n = 0; n < 20 && raidSoftWait(s); n++) { const pid = s.pending.pid; if (!applyAction(s, { type: 'PASS', actorId: pid }, false, pid)) break; }
}
// Anzeige während des Fensters (welche Karten/Kräfte leuchten): so, als hätten die anderen schon gepasst – Kopie, nur zum Prüfen
const SOFT_AHEAD = { key: null, s: null };
function raidSoftAhead() {
    if (!raidSoftWait()) return G;
    if (SOFT_AHEAD.key !== G.pending) {
        const c = cloneState(G); c.humans = G.humans.slice(); c.hotseat = { ...G.hotseat };
        raidSoftPass(c); SOFT_AHEAD.key = G.pending; SOFT_AHEAD.s = c;
    }
    return SOFT_AHEAD.s;
}

// ---------------------------------------------------------------- Inszenierung des Boss-Zugs (Artworks, Event, Stufen)
// Ziel: nie mehrere große Einblendungen gleichzeitig. Es gibt genau EINE Bühne in der Mitte:
//  - Event-Karte (lesbar, ~5 s, Klick schließt) und Stufen-Titel halten die CPU an (raidHold), bis sie wieder weg sind
//  - die ausgespielte Boss-Karte (Showcase) kommt erst danach
//  - Artworks sind nur Kulisse: sie erscheinen weich im Hintergrundbild (hinter dem Spielfeld) und blenden ineinander über
//  - während der Bühne keine Sprechblasen; Zug-Banner nur für den Menschen (Kamera und Ring zeigen, wer am Zug ist)
const RAID_ART = { onyxia: new Set(['Another Lesson', 'Bellowing Roar', 'Brood of Onyxia', 'Burninate', 'Deep Breath', 'Draconic Might', 'Draconic Rage', 'Dragon Hide',
    'Engulfing Flames', 'Flame Breath', 'Foolish Mortals!', 'Head Slam', 'Home Lair Advantage', 'Knock Away', 'Learn Your Place, Mortal!', 'Meaningless Exertion', 'Roasted Flesh',
    'Shattering Scales', 'Tail Swipe', 'Thrash', 'Tooth and Claw', 'Tossed into the Hatchery', 'Wing Buffet', 'Wrath of Onyxia', 'Stage 1', 'Stage 2', 'Stage 3']),
    mc: new Set(['Lucifron', 'Magmadar', 'Gehennas', 'Garr', 'Baron Geddon', 'Golemagg the Incinerator', 'Majordomo Executus', 'Ragnaros', 'Rune of Kress', 'Rune of Blaz', 'Rune of Zeth', 'Rune of Koro',
        'Inspire', 'Tight Quarters', 'BY FIRE BE PURGED', 'DIE, INSECT!', 'Elemental Fire', 'Flames of Sulfuron', 'Flaming Assault', 'Fury of the Firelord', 'Lava Splash', 'Magma Blast', 'NOW FOR YOU, INSECTS!', 'Unstoppable Flame', 'Wrath of Ragnaros']) };
RAID_ART.naxx = new Set(["Anub'Rekhan", 'Grand Widow Faerlina', 'Maexxna', 'Patchwerk', 'Grobbulus', 'Gluth', 'Thaddius', 'Instructor Razuvious', 'Gothik the Harvester', 'The Four Horsemen', 'Noth the Plaguebringer', 'Heigan the Unclean', 'Loatheb', 'Sapphiron', "Kel'Thuzad"]);
RAID_ART.ice = new Set(["Ashes to Ashes", "Blood-Queen Lana'thel", "Deathbringer Saurfang", "Defile", "Festergut", "Frostmourne", "Fury of Frostmourne", "Helm of Domination", "Justice of the Grave", "Lady Deathwhisper", "Lord Marrowgar", "Pain and Suffering", "Prince Keleseth", "Prince Taldaram", "Prince Valanar", "Professor Putricide", "Quake", "Remorseless Winter", "Rotface", "Servants of Undeath", "Sindragosa", "Soul Reaper", "The Lich King", "Val'kyr Shadowguard", "Valithria Dreamwalker"]);
RAID_ART.mag = new Set(["Abyssal", "Abyssal Reinforcements", "Bathe in Blood", "Blast Nova", "Blindside", "Blood Siphon", "Broken Hopes", "Brush Aside", "Cleave Apart", "Dark Mending Channeler", "Deadly Sweep", "Demonic Fury", "Fel Ruination", "Fiery Pits", "Magtheridon's Blood", "Magtheridon's Lair", "Magtheridon's Rage", "Manticron Cube", "Mind Exhaustion", "One Fell Swoop", "Path of Ruin", "Pit Lord's Armor", "Pit Lord's Glaive", "Power Returns", "Rampant Destruction", "Redouble Effort", "Sadistic Choice", "Shadow Channeler", "Sow Destruction", "Spirit Wrench", "Squish Together", "Stage 1", "Stage 2", "Summoner Channeler", "Swath of Destruction", "Terrifying Presence", "Toss About", "Trample Underfoot", "Violent Reflex", "Whiplash", "Will of the Legion"]);   // Stage 1/2: Chained/Unleashed
RAID_ART.cot = new Set(["Aeonus", "Anetheron", "Archimonde the Defiler", "Carrion Swarm", "Distortion Bomb", "Doom", "Doomfire", "Doomguard Devastator", "Echo of Sylvanas", "Echo of Tyrande", "Epoch Hunter", "Fel Stalker", "Felblade", "Felguard", "Giant Infernal", "Howl of Azgalor", "Infinite Suppressor", "Infinite Warden", "Kaz'rogal", "Mal'Ganis", "Mannoroth the Destructor", "Mark of Kaz'rogal", "Meathook", "Murozond", "Peroth'arn", "Queen Azshara", "Raid Warning Annihilation", "Salramm the Fleshcrafter", "Time-Twisted Footman", "Time-Twisted Huntress"]);
const RAID_ART_AS = { 'Call of the Legion': 'Archimonde the Defiler', 'Devourer of Time': 'Aeonus', 'Dread Force': "Mal'Ganis", 'Echo of Death': 'Echo of Sylvanas', 'Lord of the Pit': 'Mannoroth the Destructor', 'Moonstrike': 'Echo of Tyrande', 'Queen of Madness': 'Queen Azshara', 'Time Fracture': 'Murozond', 'Raid Warning Dark Summoning': 'Raid Warning Annihilation' };   // Caverns-Events zeigen das Bild ihres Helden (wie gedruckt)
RAID_ART.bt = new Set(["High Warlord Naj'entus", 'Supremus', 'Shade of Akama', 'Teron Gorefiend', 'Gurtogg Bloodboil', 'Shrine of Lost Souls', 'Mother Shahraz', 'The Illidari Council', 'The Betrayer', 'Demonic Fireball', 'Flame Crash', 'Shadow Demons', 'Flames of Azzinoth', 'Prismatic Shield', 'Fixate']);
const raidArtUrl = name => { name = String(name || '').replace(/[":]/g, ''); if (G && G.raid && G.raid.id === 'cot') name = RAID_ART_AS[name] || name; return G && G.raid && RAID_ART[G.raid.id] && RAID_ART[G.raid.id].has(name) ? encodeURI(`raidart/${G.raid.id}/${name}.webp`) : null; };

// Bühne belegt bis RAID_HOLD.until (ms, performance.now) – die CPU wartet vor ihrer nächsten Entscheidung
const RAID_HOLD = { until: 0 };
const raidHolding = () => !!(G && G.raid) && performance.now() < RAID_HOLD.until;
async function raidHoldWait() { while (raidHolding()) await new Promise(r => setTimeout(r, 80)); }
const raidHoldFor = ms => { RAID_HOLD.until = Math.max(RAID_HOLD.until, performance.now() + ms); };

// Artwork als Kulisse: im Hintergrundbild (#match-bg, hinter dem Spielfeld), weiche Ränder, langsamer Zoom, Überblenden
const RAID_ART_MS = 5200;
function raidArtBg(url, strong) {
    const wrap = document.getElementById('match-bg'); if (!wrap || !url) return;
    wrap.querySelectorAll('.raid-artbg').forEach(o => { o.classList.add('gone'); setTimeout(() => o.remove(), 1600); });   // vorheriges blendet aus
    const el = document.createElement('div'); el.className = 'raid-artbg' + (strong ? ' strong' : '');
    el.innerHTML = `<div class="rab-glow"></div><div class="rab-img" style="background-image:url('${url}')"></div>`;
    const img = new Image();
    img.onload = () => { wrap.appendChild(el); void el.offsetWidth; setTimeout(() => el.classList.add('on'), 20); };
    img.src = url;
    setTimeout(() => { el.classList.add('gone'); setTimeout(() => el.remove(), 1600); }, strong ? RAID_ART_MS + 1200 : RAID_ART_MS);
}
// Bühnen-Folge: große Einblendungen aus demselben Engine-Schritt (Level Up, MARKED, Flip) nacheinander statt übereinander.
// raidSeq(ms, fn): fn startet, wenn die vorige Einblendung fertig ist; die Bühne (und damit die CPU) bleibt so lange belegt.
const RAID_SEQ = { t: 0 };
function raidSeq(ms, fn) {
    const now = performance.now(), start = Math.max(now, RAID_SEQ.t);
    RAID_SEQ.t = start + ms; raidHoldFor(RAID_SEQ.t - now + 250);
    if (start - now < 20) fn(); else setTimeout(() => { if (G && G.raid) fn(); }, start - now);
}
// Bühne früher frei (Klick auf die Karte): nur, wenn danach nichts mehr wartet
const raidSeqSkip = () => { const now = performance.now(); if (RAID_SEQ.t - now < 6000) { RAID_SEQ.t = Math.min(RAID_SEQ.t, now + 380); RAID_HOLD.until = Math.max(now + 380, RAID_SEQ.t); } };
// Kleine Klänge der Bühne (Web Audio wie sfx): Trommelwirbel-Ticks, Einschlag, Level-Up-Anstieg
function raidSnd(kind, i = 0) {
    if (typeof sfx === 'undefined' || sfx.muted) return;
    try {
        sfx.init(); if (!sfx.ctx) return;
        const t = sfx.ctx.currentTime; sfx.v = { p: 1, d: 1, g: SFX_CARD_VOL };
        if (kind === 'tick') { sfx.tick(t, 0.14, 1900 + i * 90); sfx.tone(t, 320 + i * 14, 260 + i * 12, 0.05, 0.05); }
        else if (kind === 'mark') {                                                       // tiefer Schlag + heller Nachklang
            sfx.tone(t, 120, 48, 0.7, 0.42); sfx.nz(t, 0.55, { type: 'lowpass', f0: 1200, f1: 110, q: 0.7, vol: 0.32, att: 0.006 });
            sfx.tone(t + 0.03, 988, 980, 1.1, 0.05); sfx.tone(t + 0.03, 1480, 1470, 0.8, 0.025);
        } else if (kind === 'level') {                                                    // anschwellendes Rauschen, dann Schlag mit Nachklang
            sfx.nz(t, 0.75, { f0: 260, f1: 3200, q: 1.1, vol: 0.2, att: 0.6 });
            sfx.tone(t + 0.7, 140, 52, 0.8, 0.45); sfx.nz(t + 0.7, 0.6, { type: 'lowpass', f0: 1500, f1: 120, q: 0.7, vol: 0.34, att: 0.005 });
            sfx.tone(t + 0.72, 660, 655, 1.2, 0.05); sfx.tone(t + 0.72, 990, 985, 1.0, 0.035);
        }
    } catch (x) { /* ohne Ton */ }
}
// Stufen-Titel: Schrift ohne Kasten, mit Zierlinien, kurz in der Mitte (big: Dungeon-Level-Up – länger, mit Lichtstoß)
function raidTitle(title, sub, big) {
    const el = document.createElement('div'); el.className = 'raid-title' + (big ? ' big' : '');
    el.innerHTML = `<small>${esc(sub)}</small><b>${esc(title)}</b><i></i>`;
    document.body.appendChild(el);
    const ms = big ? 3000 : 2000;
    raidHoldFor(ms + 400);
    void el.offsetWidth; setTimeout(() => el.classList.add('in'), 20);
    setTimeout(() => el.classList.add('out'), ms);
    setTimeout(() => el.remove(), ms + 1000);
}
// MARKED (Dungeon): ein Licht springt über die Tafeln der Raider in der Mitte, wird langsamer und bleibt auf dem gewürfelten Helden
// stehen (Ticks wie ein Trommelwirbel, Einschlag beim Treffer). Ohne Würfel (Wailing Caverns: fest MARKED) nur der Treffer.
const DG_MARK_UI = { spin: false };
const DG_MARK_MS = 2900;                                                                   // Dauer der Einblendung mit Würfel; ohne Würfel 1,2 s
function dgMarkSpin(e) {
    const bar = document.getElementById('raid-strip');
    const panels = bar ? [...bar.querySelectorAll('.rs-pl.bot')].filter(el => { const p = getPlayer(G, +el.dataset.pid); return p && !p.out; }) : [];
    const target = panels.findIndex(el => +el.dataset.pid === e.pid);
    if (target < 0 || panels.length < 2) { DG_MARK_UI.spin = false; raidSnd('mark'); return; }   // ein Raider: keine Tafeln, nur der Klang
    bar.classList.add('dg-rolling'); DG_MARK_UI.spin = true;
    bar.querySelectorAll('.rs-pl.dg-marked').forEach(el => el.classList.remove('dg-marked'));
    const lit = i => panels.forEach((el, k) => el.classList.toggle('dg-spin', k === i));
    const land = () => {
        lit(-1); bar.classList.remove('dg-rolling'); DG_MARK_UI.spin = false;
        const el = panels[target]; el.classList.add('dg-marked', 'dg-land'); setTimeout(() => el.classList.remove('dg-land'), 1200);
        raidSnd('mark'); if (typeof screenShake === 'function') screenShake(0.8);
    };
    if (!e.roll) { setTimeout(land, 300); return; }
    // Sprünge so gewählt, dass das Licht auf dem Ziel endet (10 bis 10+n−1); die Abstände wachsen: schnell → langsam
    const n = panels.length, start = Math.floor(Math.random() * n), S = 10 + ((target - start - 10) % n + n) % n;
    let i = start, tt = 0;
    lit(i); raidSnd('tick', 0);
    for (let k = 1; k <= S; k++) { tt += 50 + 290 * Math.pow(k / S, 2.3); setTimeout(() => { i = (i + 1) % n; lit(i); raidSnd('tick', k); }, tt); }
    setTimeout(land, tt + 380);
}
// Level Up / neue Stufe (Dungeon-Held, Onyxia): die bisherige Karte erscheint groß in der Mitte, lädt sich mit Licht auf, dann schlägt die
// neue Stufe mit Lichtstoß und Druckwelle darüber ein; darunter die neue Stufe. Bühne belegt (raidSeq) – solange passiert sonst nichts.
// Klang: sounds/levelup.ogg (eigene Datei, 70 % Lautstärke), ohne Datei ein eigener Fanfaren-Klang (raidSnd 'level').
const RAID_LVL_MS = 4600;
let RAID_LVL_SND = null;
function raidLevelSound() {
    if (typeof sfx === 'undefined' || sfx.muted) return;
    try {
        sfx.init(); if (!sfx.ctx) return;
        RAID_LVL_SND = RAID_LVL_SND || fetch('sounds/levelup.ogg').then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && sfx.ctx.decodeAudioData(ab)).catch(() => null);
        RAID_LVL_SND.then(b => {
            if (!b) { raidSnd('level'); return; }
            const s = sfx.ctx.createBufferSource(), g = sfx.ctx.createGain(); g.gain.value = 0.7; s.buffer = b; s.connect(g); g.connect(sfx.bus || sfx.ctx.destination); s.start();
        });
    } catch (x) { /* ohne Ton */ }
}
function raidLevelSplash(e, label) {
    const D = raidDef(G), newId = D.bossHero(e.stage), oldId = D.bossHero(Math.max(1, e.stage - 1));
    const nw = CARDS[newId], old = CARDS[oldId]; if (!nw) return;
    document.querySelectorAll('.raid-lvl-splash').forEach(o => o.remove());
    const el = document.createElement('div'); el.className = 'raid-lvl-splash';
    el.innerHTML = `<div class="rl-stage"><div class="rl-rays"></div><div class="rl-card rl-old"></div><div class="rl-card rl-new"></div><div class="rl-flash"></div><div class="rl-ring"></div></div>
        <div class="rl-txt"><small>${esc(label)}</small><b>${esc(e.name || nw.name)}</b></div>`;
    const put = (c, sel) => { if (!c) return; const n = createCardDOM({ ...c, uid: 'lvl_' + sel + '_' + Date.now(), damage: 0, exhausted: false }, false); n.style.setProperty('--cw', '100%'); n.classList.add('no-fx'); el.querySelector(sel).appendChild(n); };
    put(old !== nw ? old : null, '.rl-old'); put(nw, '.rl-new');
    document.body.appendChild(el);
    raidHoldFor(RAID_LVL_MS + 250);
    const T = [];
    let done = false;
    const close = () => { if (done) return; done = true; T.forEach(clearTimeout); raidSeqSkip(); el.classList.add('in', 'charge', 'swap', 'out'); setTimeout(() => el.remove(), 700); };
    el.onclick = close;
    void el.offsetWidth;
    T.push(setTimeout(() => el.classList.add('in'), 20));
    T.push(setTimeout(() => el.classList.add('charge'), 1000));                          // alte Karte lädt sich auf
    T.push(setTimeout(() => { el.classList.add('swap'); raidLevelSound(); if (typeof screenShake === 'function') screenShake(2); }, 1900));   // Einschlag der neuen Stufe
    T.push(setTimeout(() => el.classList.add('txt'), 2300));
    T.push(setTimeout(close, RAID_LVL_MS));
}
// Event des Bosses / Dungeon-Flip: wie jede CPU-Karte (showcaseCpuCard/landShowcase) – vom Deck in die Mitte, groß lesbar, dann an ihren
// Platz (Ally aufs Feld, Event in die Ressourcenreihe); geht sie nirgends hin, verblasst sie. Bis dahin ist die Karte auf dem Feld
// ausgeblendet, damit sie nicht doppelt zu sehen ist. Klick auf die Karte: sofort weiter.
const RAID_EVENT_MS = 5000;
const RAID_EV_HIDE = new Set();
function raidEvHideSync() {
    let st = document.getElementById('raid-ev-hide');
    if (!st) { st = document.createElement('style'); st.id = 'raid-ev-hide'; document.head.appendChild(st); }
    st.textContent = [...RAID_EV_HIDE].map(u => `#arena [data-uid="${CSS.escape(u)}"], #arena [data-uid="${CSS.escape('ev_last_' + u)}"]`).join(',') + (RAID_EV_HIDE.size ? '{opacity:0 !important}' : '');
}
let RAID_EV_PREV = Promise.resolve();
function raidEventSplash(id, uid) {
    // Mehrere Events aus demselben Engine-Schritt (raidSeq im Voraus geplant): das nächste erst, wenn das vorige gelandet ist
    if (uid) { RAID_EV_HIDE.add(uid); raidEvHideSync(); }
    raidHoldFor(RAID_EVENT_MS + 2000);
    const prev = Promise.race([RAID_EV_PREV, new Promise(r => setTimeout(r, 2500))]);
    return (RAID_EV_PREV = prev.then(() => raidEventShow(id, uid)).catch(e => console.error('Raid-Event', e)));
}
async function raidEventShow(id, uid) {
    const c = CARDS[id]; if (!c || !G || !G.raid) { if (uid) { RAID_EV_HIDE.delete(uid); raidEvHideSync(); } return; }
    // Dungeon-Flip: echte Kartenart (Dungeon Ally, Dungeon Ability …) statt „Event“ – Kartentext, nicht übersetzt
    const kind = c.dungeonCard ? (c.dgBoss ? (raidDef(G).raidGroup ? 'Caverns Boss' : 'Dungeon Boss') : String(c.typeLine || c.type).split('—')[0].trim()) : tr('Event');
    document.querySelectorAll('.raid-ev-ghost').forEach(o => o.remove());
    raidHoldFor(RAID_EVENT_MS + 250);
    const bp = G && G.raid ? bossP(G) : null, top = !bp || bp.id !== 1;
    const deck = document.getElementById(top ? 'p2-deck-stack' : 'p1-deck-stack');
    const dr = deck && deck.getBoundingClientRect();
    const from = dr && dr.width ? dr : { left: window.innerWidth / 2 - 50, top: top ? -160 : window.innerHeight + 20, width: 100, height: 140 };
    const w = Math.round(Math.min(300, window.innerHeight * 0.46 / 1.4));
    const ghost = document.createElement('div'); ghost.className = 'fx-showcase raid-ev-ghost';
    ghost.style.width = w + 'px'; ghost.style.left = (window.innerWidth / 2 - w / 2) + 'px'; ghost.style.top = (window.innerHeight * 0.44 - w * 0.7) + 'px';
    ghost.innerHTML = `<small class="rs-ev-kind">${esc(kind)}</small>`;
    const node = createCardDOM({ ...c, uid: 'ev_splash_' + id + '_' + Date.now(), damage: 0, exhausted: false }, false); node.classList.add('no-fx'); node.style.setProperty('--cw', w + 'px');
    ghost.appendChild(node); document.body.appendChild(ghost);
    const gr = ghost.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (gr.left + gr.width / 2), dy = from.top + from.height / 2 - (gr.top + gr.height / 2);
    if (typeof sfx !== 'undefined') try { sfx.play('draw'); } catch (x) { /* ohne Ton */ }
    let skip = null; const skipped = new Promise(r => { skip = r; });
    ghost.onclick = () => skip();
    await ghost.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${Math.max(0.2, from.width / gr.width)}) rotateY(90deg)`, opacity: 0.3 },
        { transform: 'translate(0,0) scale(1.06) rotateY(0deg)', opacity: 1, offset: 0.75 },
        { transform: 'none', opacity: 1 }
    ], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished;
    await Promise.race([skipped, new Promise(r => setTimeout(r, RAID_EVENT_MS - 1500))]);
    // Engine weiterlaufen lassen (die Kette löst auf, die Karte bekommt ihren Platz), die nächste Einblendung (raidSeq) wartet bis zur Landung
    const t0 = performance.now(), own = RAID_SEQ.t - t0 < 6000;
    if (own) { RAID_SEQ.t = t0 + 1700; RAID_HOLD.until = t0 + 380; }
    ghost.onclick = null; ghost.querySelector('.rs-ev-kind').style.opacity = '0';
    const find = () => uid && document.querySelector(`#arena [data-uid="${CSS.escape(uid)}"], #arena [data-uid="${CSS.escape('ev_last_' + uid)}"]`);
    let target = find();
    for (let t = 0; !target && t < 1200 && ghost.isConnected; t += 60) { await new Promise(r => setTimeout(r, 60)); target = find(); }
    if (uid) { RAID_EV_HIDE.delete(uid); if (target) target.style.opacity = '0'; raidEvHideSync(); }
    if (!ghost.isConnected) { if (target) target.style.opacity = ''; return; }
    const g2 = ghost.getBoundingClientRect();
    if (target) {
        const r = target.getBoundingClientRect();
        const tx = r.left + r.width / 2 - (g2.left + g2.width / 2), ty = r.top + r.height / 2 - (g2.top + g2.height / 2);
        await ghost.animate([{ transform: 'none' }, { transform: `translate(${tx}px, ${ty}px) scale(${r.width / g2.width})` }],
            { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished;
        target.style.opacity = '';
    } else await ghost.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 350, fill: 'forwards' }).finished;
    ghost.remove();
}
// Dungeon-Münzwurf (Lord Walden, Mystery Toxin): Münze dreht sich und landet auf der gewürfelten Seite, darunter Grund und Folge
const RAID_COIN_MS = 4200;
function raidCoinSplash(e) {
    document.querySelectorAll('.raid-coin-splash').forEach(o => o.remove());
    const el = document.createElement('div'); el.className = 'raid-ev-splash raid-coin-splash';
    el.innerHTML = `<div class="rs-ev rs-coin-box"><small>${esc(e.title || tr('Münzwurf'))}</small>
        <div class="rs-coin-why">${esc(tr`${e.who || ''} greift an – der Münzwurf entscheidet`)}</div>
        <div class="rs-coin-stage"><div class="rs-coin ${e.heads ? 'heads' : 'tails'}"><div class="rs-coin-face a"><b>🌿</b><span>${esc(e.a)}</span></div><div class="rs-coin-face b"><b>❄</b><span>${esc(e.b)}</span></div></div></div>
        <div class="rs-coin-legend"><span class="${e.heads ? 'on' : ''}">🌿 ${esc(e.a)}: ${esc(e.aHint || '')}</span><span class="${e.heads ? '' : 'on'}">❄ ${esc(e.b)}: ${esc(e.bHint || '')}</span></div>
        <div class="rs-coin-result">${esc(e.text || '')}</div></div>`;
    document.body.appendChild(el);
    raidHoldFor(RAID_COIN_MS + 250);
    if (typeof sfx !== 'undefined') try { sfx.play('click'); } catch (x) { /* ohne Ton */ }
    let done = false;
    const close = () => { if (done) return; done = true; raidSeqSkip(); el.classList.add('out'); setTimeout(() => el.remove(), 700); };
    el.querySelector('.rs-ev').onclick = close;
    void el.offsetWidth; setTimeout(() => el.classList.add('in'), 20);
    setTimeout(close, RAID_COIN_MS);
}
function raidFxScan() {
    if (!G || !G.raid || !G.fxq || !G.fxq.length) return;
    for (const e of G.fxq) {
        if (e.t === 'nxSay') raidSeq(300, () => raidSpeak(e.text, null));                   // Naxxramas: Spruch beim Umdrehen eines Quarters (Kartentext)
        if (e.t === 'dgCoin') raidSeq(RAID_COIN_MS + 300, () => raidCoinSplash(e));
        if (e.t === 'dgMarked') { DG_MARK_UI.spin = true; raidSeq(e.roll ? DG_MARK_MS : 1200, () => dgMarkSpin(e)); }   // Markierung erst zeigen, wenn die Auswahl dran war
        if (e.t === 'raidEvent') {
            UI.raidLastEv = e.uid;
            if (typeof SHOWCASED !== 'undefined') SHOWCASED.add(e.uid);                    // die Event-Karte nicht noch einmal als „ausgespielt“ zeigen
            raidSeq(RAID_EVENT_MS + 300, () => { raidEventSplash(e.id, e.uid); const c = CARDS[e.id]; raidArtBg(c && raidArtUrl(c.name)); if (c) raidCardSay(c.name); });
        }
        else if (e.t === 'raidStage' && e.name && raidDef(G).dungeon && !raidDef(G).heroStack && !e.down)          // Dungeon-Level-Up: alte Karte groß, neue Stufe legt sich darüber
            raidSeq(RAID_LVL_MS + 300, () => { raidLevelSplash(e, tr`⬆ Level Up · Level ${e.stage}`); raidArtBg(raidArtUrl(e.name), true);
                setTimeout(() => cpuSay('greet'), RAID_LVL_MS); });
        else if (e.t === 'raidStage' && e.name) raidSeq(2600, () => { raidTitle(e.name, e.down ? tr('Besiegt') : e.sub || tr`Boss ${e.stage}`); if (!e.down) { raidArtBg(raidArtUrl(e.name), true); if (typeof screenShake === 'function') screenShake(1.6); setTimeout(() => cpuSay('greet'), 50); } });
        else if (e.t === 'raidStage') raidSeq(RAID_LVL_MS + 300, () => { raidLevelSplash(e, tr`Stufe ${e.stage}`); raidArtBg(raidArtUrl('Stage ' + e.stage), true);   // Onyxia: gleicher Übergang
            const st = raidVoiceSet().stage; if (st && st.length) raidSpeak(st[Math.min(st.length - 1, Math.max(0, e.stage - 2))], raidSpeaker() + '/stage' + e.stage); });
        else if (e.t === 'play' && isBoss(G, e.pid)) { const c = findCharacter(G, e.uid) || (G.chain || []).map(x => x.card).find(x => x && x.uid === e.uid); if (!RAID_ART_SHOWN.delete(e.uid)) raidArtBg(c && raidArtUrl(c.name)); if (c) raidCardSay(c.name); }
        // Musik: Stufenwechsel / neuer Boss / Ragnaros, teure Karte des Bosses (Kosten + X)
        if (e.t === 'raidStage' && !e.down) { const D = raidDef(G), fin = D && D.dungeon && !D.heroStack && e.stage >= D.stages;   // Dungeon: letzter Boss
            raidMusic(e.name ? (e.name === 'Ragnaros' ? 'rag' : e.name === "Kel'Thuzad" || e.name === 'The Betrayer' || e.final ? 'final' : fin ? 'final' : raidBossMusic(e)) : 'stage' + e.stage); }
        { const c = e.t === 'raidEvent' && CARDS[e.id]; if (c && (c.btBetrayer || c.ktEvent || (c.dgBoss && G.raid.id === 'cot'))) raidMusic('big'); }   // Betrayer Events (Karten dort kosten fast nie RM_BIG), Kel'Thuzad-Events
        if (e.t === 'play' && isBoss(G, e.pid)) { const it = (G.chain || []).find(x => x.card && x.card.uid === e.uid), c = it ? it.card : findCharacter(G, e.uid);
            if (c && (c.cost || 0) + ((it && it.x) || 0) >= RM_BIG) raidMusic('big'); }
    }
}

// ---------------------------------------------------------------- Musik-Schnipsel (Ambiente statt Dauermusik)
// Zu besonderen Momenten eine Passage aus einem WoW-Stück (music/raid/…): schnell einblenden, eine Weile spielen, ausblenden.
// Immer nur EIN Stück: läuft schon eines, verfällt der neue Anlass (keine Warteschlange). Nur ein wichtigerer Anlass (Stufe,
// neuer Boss, Spielende) löst ein laufendes, unwichtigeres Stück ab – das wird erst ausgeblendet, dann beginnt das neue.
// Passage: [Datei, Start s, Länge s] – Stellen nach dem Lautstärkeverlauf gewählt (Start kurz vor einem Einsatz).
// Nur Musik aus der Ära des Raids (Onyxia und Molten Core: Classic-Soundtrack), keine aus späteren Erweiterungen (Dungeons: siehe unten).
const RAID_MUSIC = {
    onyxia: {
        start: [['dustwallow', 2, 22], ['frostwyrm_lair', 6, 20]],                               // Düstermarschen: Onyxias Hort
        stage2: [['frostwyrm_lair', 59, 24], ['naxxramas', 74, 24]],
        stage3: [['naxxramas', 2, 24], ['ruins_aq', 6, 18]],
        big: [['haunted', 63, 14], ['battlegrounds', 56, 16], ['ruins_aq', 6, 16]],
        low: [['frostwyrm_lair', 6, 18], ['dustwallow', 14, 16]],
        win: [['legends', 1, 22]], lose: [['haunted', 1, 20]],
    },
    mc: {
        start: [['molten_core', 1, 24], ['molten_core', 108, 22]],
        boss: [['molten_core', 1, 20], ['molten_core', 108, 22], ['volcanic', 15, 18]],
        rag: [['molten_core', 49, 30]],
        big: [['battlegrounds', 56, 16], ['volcanic', 15, 14], ['molten_core', 60, 16]],
        low: [['volcanic', 101, 18], ['molten_core', 112, 16]],
        win: [['legends', 1, 22]], lose: [['volcanic', 1, 20]],
    },
    // Icecrown Citadel: nur Stücke der Eiskronenzitadelle (Wrath of the Lich King), geschnitten mit bin/mp3cut.js ice; final = Umdrehen des Lich King
    ice: {
        start: [['ice/start1', 1, 26], ['ice/start2', 1, 26]],                                     // Frozen Throne, Icecrown Citadel
        final: [['ice/final1', 1, 28], ['ice/final2', 1, 28]],                                     // Frozen Throne, Let Him Pass
        big: [['ice/big1', 1, 16], ['ice/big2', 1, 16], ['ice/big3', 1, 16]],                      // Icecrown Citadel: Sindragosa, die Prinzen, Putricide …
        low: [['ice/low1', 1, 18], ['ice/low2', 1, 18]],                                           // Frostmourne, Let Him Pass
        win: [['ice/win', 1, 24]], lose: [['ice/lose', 1, 22]],                                    // Invincible, Frostmourne
    },
    // Caverns of Time: die Burning-Crusade-Stücke der Höhlen (bin/mp3cut.js cot), je Held ein eigenes; Mal'Ganis: Stratholme. final = letzter Held des Stapels, big = Boss-Ally
    cot: {
        start: [['cot/start1', 1, 26], ['cot/start2', 1, 26]],
        'boss Aeonus': [['cot/aeonus', 1, 22]], 'boss Archimonde the Defiler': [['cot/archimonde', 1, 24]], 'boss Echo of Sylvanas': [['cot/sylvanas', 1, 22]], 'boss Echo of Tyrande': [['cot/tyrande', 1, 22]],
        "boss Mal'Ganis": [['cot/malganis', 1, 22]], 'boss Mannoroth the Destructor': [['cot/mannoroth', 1, 22]], 'boss Queen Azshara': [['cot/azshara', 1, 22]], 'boss Murozond': [['cot/murozond', 1, 24]],
        final: [['cot/final1', 1, 28], ['cot/final2', 1, 28]],
        big: [['cot/big1', 1, 16], ['cot/big2', 1, 16], ['cot/big3', 1, 16]],                      // Durnholde, Black Morass, Hillsbrad
        low: [['cot/low1', 1, 18], ['cot/low2', 1, 18]],                                           // Tarren Mill, Durnholde
        win: [['cot/win', 1, 24]], lose: [['cot/lose', 1, 22]],
    },
    // Naxxramas: Wrath of the Lich King und die Classic-Stücke der Flügel, keine Burning Crusade. Ausschnitte in music/raid/naxx/ (bin/mp3cut.js naxx,
    // dort Stück und Stelle; jede Datei beginnt 1 s vor dem Einsatz). Je Quarter eigene Bossmusik (raidBossMusic), Quarters sind frei wählbar
    naxx: {
        start: [['naxx/start1', 1, 24], ['naxx/start2', 1, 24]],                                   // Dragonblight, Naxxramas
        bossConstruct: [['naxx/construct1', 1, 22], ['naxx/construct2', 1, 22], ['naxx/construct3', 1, 22]],   // Abomination Wing (2×), Icecrown Citadel
        bossArachnid: [['naxx/arachnid1', 1, 22], ['naxx/arachnid2', 1, 22], ['naxx/arachnid3', 1, 22]],       // Spider Wing (2×), Azjol-Nerub
        bossPlague: [['naxx/plague1', 1, 22], ['naxx/plague2', 1, 22], ['naxx/plague3', 1, 22]],               // Plague Wing (2×), Stratholme
        bossMilitary: [['naxx/military1', 1, 22], ['naxx/military2', 1, 22], ['naxx/military3', 1, 24]],       // Deathknight Wing (2×), Ebon Hold
        bossLair: [['naxx/saph1', 1, 24], ['naxx/saph2', 1, 24]],                                  // Sapphiron: Frostwyrm Lair
        final: [['naxx/kt1', 1, 28], ['naxx/kt2', 1, 28]],                                         // Kel'Thuzad: Frozen Throne
        big: [['naxx/big1', 1, 16], ['naxx/big2', 1, 16]],                                         // Frozen Throne, Obsidian Sanctum
        low: [['naxx/low1', 1, 18], ['naxx/low2', 1, 18]],                                         // Frostmourne, Deathknight Wing
        win: [['naxx/win', 1, 22]], lose: [['naxx/lose', 1, 22]],                                  // Wrath of the Lich King, Invincible
    },
    // Black Temple: Burning-Crusade-Soundtrack (Black Temple, Black Temple Illidan, Shadowmoon Valley, The Burning Legion, Lament of the
    // Highborne), je Passage eine eigene Datei in music/raid/bt/ (bin/mp3cut.js). 'boss2' … 'boss8' = eigenes Stück je Boss
    bt: {
        start: [['bt/start1', 1, 24], ['bt/start2', 1, 26]],
        boss2: [['bt/supremus', 1, 22]], boss3: [['bt/akama', 1, 22]], boss4: [['bt/teron', 1, 24]], boss5: [['bt/gurtogg', 1, 20]],
        boss6: [['bt/reliquary', 1, 24]], boss7: [['bt/shahraz', 1, 22]], boss8: [['bt/council', 1, 24]],
        final: [['bt/illidan1', 1, 28], ['bt/illidan2', 1, 28]],                                   // The Betrayer
        big: [['bt/big1', 1, 16], ['bt/big2', 1, 16]],                                             // teure Karte und jedes Betrayer Event
        low: [['bt/low1', 1, 18], ['bt/low2', 1, 18]],
        win: [['bt/win', 1, 22]], lose: [['bt/lose', 1, 22]],
    },
    // Dungeons: 'boss' = Level Up auf den nächsten Boss, 'final' = letzter Boss (Level = stages). Stücke in music/dungeon/
    // (lange auf die genutzten Abschnitte gekürzt). Wailing Caverns nur Classic; die anderen (Boss-Fassungen aus Cataclysm)
    // auch Burning Crusade / Wrath: Pirate Tavern, Ghostlands, Karazhan, Stratholme.
    deadmines: {                                                                                  // Westfall, Goblin-Gießerei, Piratenschiff
        start: [['dungeon/westfall', 1, 22], ['dungeon/westfall', 55, 22]],
        boss: [['dungeon/gnomeregon', 66, 22], ['dungeon/westfall', 130, 20], ['volcanic', 15, 18]],
        final: [['dungeon/pirate', 96, 26], ['dungeon/pirate', 16, 24]],                           // Vanessa auf dem Schiff
        big: [['dungeon/gnomeregon', 2, 16], ['battlegrounds', 56, 14]],
        low: [['volcanic', 101, 18], ['dungeon/westfall', 55, 16]],
        win: [['legends', 1, 22]], lose: [['haunted', 1, 20]],
    },
    sfk: {                                                                                        // Spukschloss der Worgen
        start: [['dungeon/duskwood', 1, 22], ['haunted', 1, 20]],
        boss: [['dungeon/duskwood', 145, 22], ['dungeon/ghostlands', 13, 24], ['haunted', 63, 14]],
        final: [['dungeon/karazhan', 16, 28], ['dungeon/karazhan', 108, 26]],
        big: [['dungeon/spooky', 0, 18], ['dungeon/duskwood', 219, 18]],
        low: [['dungeon/duskwood', 79, 18], ['frostwyrm_lair', 6, 18]],
        win: [['legends', 1, 22]], lose: [['haunted', 1, 20]],
    },
    sm: {                                                                                         // Kathedrale in Tirisfal
        start: [['dungeon/sacred', 0, 30], ['dungeon/angelic', 0, 34]],
        boss: [['dungeon/undercity', 181, 24], ['dungeon/stratholme', 12, 24], ['frostwyrm_lair', 59, 22]],
        final: [['dungeon/stratholme_end', 7, 28]],
        big: [['battlegrounds', 56, 14], ['dungeon/undercity', 1, 16]],
        low: [['dungeon/angelic', 0, 24], ['naxxramas', 2, 16]],
        win: [['legends', 1, 22]], lose: [['haunted', 1, 20]],
    },
    wc: {                                                                                         // Höhlen im Brachland – nur Classic
        start: [['dungeon/barrens', 1, 22], ['dustwallow', 2, 22]],
        boss: [['dungeon/barrens', 125, 22], ['dungeon/barrens', 248, 20], ['ruins_aq', 6, 18]],
        final: [['dungeon/mystery', 2, 26]],
        big: [['dungeon/magic', 33, 16], ['ruins_aq', 6, 14]],
        low: [['dungeon/magic', 72, 18], ['dustwallow', 14, 16]],
        win: [['legends', 1, 22]], lose: [['haunted', 1, 20]],
    },
    scholo: {                                                                                     // Nekromantenschule in Caer Darrow (Westliche Pestländer) – nur Classic
        start: [['dungeon/plaguelands', 0, 24], ['dungeon/plaguelands', 54, 24]],                 // Cursed Lands (Plaguelands)
        boss: [['dungeon/plaguelands', 112, 24], ['dungeon/deathknight_wing', 8, 24], ['dungeon/plague_wing', 10, 22]],
        final: [['dungeon/plague_wing', 85, 28], ['dungeon/plague_wing', 10, 28]],                // Gandling: Naxxramas (Plague Wing)
        big: [['dungeon/ghost', 0, 16], ['dungeon/deathknight_wing', 8, 14]],                      // Ghost, Naxxramas (Deathknight Wing)
        low: [['dungeon/ghost', 36, 18], ['dungeon/plaguelands', 54, 16]],
        win: [['legends', 1, 22]], lose: [['haunted', 1, 20]],
    },
};
const RM_LVL = { win: 3, lose: 3, start: 2, boss: 2, final: 2, rag: 2, stage2: 2, stage3: 2, big: 1, low: 1 };
const RM_VOL = 0.4, RM_IN = 0.8, RM_OUT = 3.5, RM_GAP = 20000, RM_BIG = 5;   // Lautstärke, Ein-/Ausblenden (s), Pause vor Nebenanlässen (ms), „teure“ Karte ab
const RM = { cur: null, end: 0, last: null, low: {}, over: false };
const RM_SRC = {};
// Ganze Datei als Blob laden: so lässt sich jede Stelle anspringen (der lokale Server kann keine Teil-Anfragen)
function raidMusicSrc(f) {
    if (!RM_SRC[f]) { const url = encodeURI(`music/${/^(dungeon|warsong)\//.test(f) ? f : 'raid/' + f}.mp3`);   // nur dungeon/ und warsong/ liegen direkt in music/, der Rest (auch bt/, naxx/) in music/raid/
        RM_SRC[f] = fetch(url).then(r => r.ok ? r.blob() : Promise.reject()).then(b => URL.createObjectURL(b)).catch(() => location.protocol === 'file:' ? url : null); }
    return RM_SRC[f];
}
// Anlass beim neuen Boss: Black Temple 'boss<Nr>'; Naxxramas nach dem Quarter des Bosses (dort ist stage nur die Zahl der besiegten Bosse + 1); sonst 'boss'
function raidBossMusic(e) {
    const M = RAID_MUSIC[G.raid.id] || {};
    if (G.raid.id === 'naxx') { const q = Object.keys(NX_ORDER).find(k => NX_ORDER[k].some(id => CARDS[id].name === e.name));
        return { [NX.CONSTRUCT]: 'bossConstruct', [NX.ARACHNID]: 'bossArachnid', [NX.PLAGUE]: 'bossPlague', [NX.MILITARY]: 'bossMilitary', [NX.LAIR]: 'bossLair' }[q] || 'boss'; }
    if (G.raid.id === 'cot') return M['boss ' + e.name] ? 'boss ' + e.name : 'boss';
    return M['boss' + e.stage] ? 'boss' + e.stage : 'boss';
}
function raidMusicPreload(id) {
    const files = [...new Set(Object.values(RAID_MUSIC[id] || {}).flat().map(p => p[0]))];
    files.reduce((pr, f) => pr.then(() => raidMusicSrc(f)), Promise.resolve());                      // nacheinander, Startstück zuerst
}
function raidMusicReset() { RM.low = {}; RM.over = false; RM.end = 0; if (RM.cur) raidMusicFade(RM.cur, 0.4); }
// Stück ausblenden und anhalten (sec = Dauer); gibt ein Promise zurück, das danach erfüllt ist
function raidMusicFade(me, sec) {
    clearInterval(me.iv); me.dead = true;
    if (RM.cur === me) { RM.cur = null; RM.end = performance.now(); }
    const a = me.a; if (!a || a.paused) return Promise.resolve();
    const v0 = a.volume, t0 = performance.now();
    return new Promise(res => { const iv = setInterval(() => {
        const k = sec > 0 ? (performance.now() - t0) / 1000 / sec : 1;
        if (k >= 1) { clearInterval(iv); a.pause(); res(); } else a.volume = v0 * (1 - k);
    }, 40); });
}
async function raidMusic(kind) {
    if (!G || !G.raid || !G.real || typeof sfx === 'undefined' || sfx.muted) return;
    const list = (RAID_MUSIC[G.raid.id] || {})[kind]; if (!list || !list.length) return;
    const lvl = RM_LVL[kind] || (/^boss/.test(kind) ? 2 : 1), busy = RM.cur;
    if (busy && lvl <= busy.lvl) return;                                                          // es läuft schon Musik: verfällt
    if (!busy && lvl === 1 && performance.now() - RM.end < RM_GAP) return;                        // Nebenanlass kurz nach einem Stück: Ruhe
    const pool = list.length > 1 ? list.filter(p => p !== RM.last) : list, p = pool[Math.floor(Math.random() * pool.length)];
    const me = RM.cur = { lvl, a: null, iv: 0, dead: false }; RM.last = p;
    if (busy) await raidMusicFade(busy, 0.6);                                                     // erst das alte aus, dann das neue
    if (typeof MM_MUSIC !== 'undefined' && MM_MUSIC.el && !MM_MUSIC.el.paused) MM_MUSIC.el.pause();   // Menümusik nie darunter
    const src = await Promise.race([raidMusicSrc(p[0]), new Promise(r => setTimeout(() => r(null), 6000))]);
    const gone = () => me.dead || RM.cur !== me || !G || !G.raid || sfx.muted;
    if (gone() || !src) { if (RM.cur === me) raidMusicFade(me, 0); return; }
    const a = me.a = new Audio(src); a.volume = 0; a.preload = 'auto';
    await new Promise(r => { if (a.readyState >= 1) return r(); a.addEventListener('loadedmetadata', r, { once: true }); a.addEventListener('error', r, { once: true }); setTimeout(r, 4000); });
    if (gone()) { if (RM.cur === me) raidMusicFade(me, 0); return; }
    try { a.currentTime = p[1]; await a.play(); } catch (e) { raidMusicFade(me, 0); return; }
    if (gone()) { a.pause(); return; }
    const t0 = performance.now(), len = p[2];
    // Timer statt requestAnimationFrame: endet auch im Hintergrund-Tab sicher
    // Beim Ein-/Ausblenden alle 50 ms, dazwischen (Lautstärke konstant) höchstens alle 500 ms – spart ~18 Weckrufe je Sekunde
    // über die ganze Stücklänge; Ton aus blendet direkt aus (main.js, Sound-Knopf). me.iv: clearInterval in raidMusicFade löscht auch Timeouts
    const tick = () => {
        if (me.dead) return;
        const t = (performance.now() - t0) / 1000;
        if (t >= len || a.ended) { raidMusicFade(me, 0); return; }
        if (!G || !G.raid || sfx.muted) { raidMusicFade(me, 0.5); return; }                       // Raid verlassen / Ton aus
        a.volume = RM_VOL * musicGain() * Math.max(0, Math.min(1, t / RM_IN, (len - t) / RM_OUT));
        const hold = len - RM_OUT - t;                                                             // Sekunden bis zum Ausblenden
        me.iv = setTimeout(tick, t < RM_IN || hold <= 0 ? 50 : Math.max(50, Math.min(500, hold * 1000)));
    };
    me.iv = setTimeout(tick, 50);
}
// Bei jeder Anzeige: Held eines Raiders fällt auf 30 % Leben (einmal je Held, nach Heilung über 50 % wieder), Spielende
function raidMusicWatch() {
    if (!G || !G.raid || !G.real) return;
    if (G.gameOver) { if (!RM.over) { RM.over = true; raidMusic(G.winnerTeam === (G.team || {})[1] ? 'win' : 'lose'); } return; }
    for (const pid of G.pids) {
        if (isBoss(G, pid) || !isFoePid(G, G.raid.boss, pid) || isHuman(G, G.raid.boss)) continue;   // nur, wenn der Mensch im Raid ist
        const p = getPlayer(G, pid), h = p && p.hero; if (!h || p.out) continue;
        const max = Math.max(1, hpOf(G, h)), r = (max - (h.damage || 0)) / max;
        if (r > 0.5) delete RM.low[pid];
        else if (r <= 0.3 && !RM.low[pid]) { RM.low[pid] = true; raidMusic('low'); }
    }
}
// Boss spielt eine Karte: das Artwork startet zusammen mit der großen Karte (Showcase vor dem Ausspielen), nicht erst danach
const RAID_ART_SHOWN = new Set();
if (typeof showcaseCpuCard === 'function') { const _raidShow0 = showcaseCpuCard; showcaseCpuCard = function (card, handIdx, pid = 2) {
    try { if (G && G.raid && card && isBoss(G, pid)) { const url = raidArtUrl(card.name); if (url) { raidArtBg(url); RAID_ART_SHOWN.add(card.uid); } } } catch (e) { console.error('Raid-Artwork', e); }
    return _raidShow0.apply(this, arguments); }; }
// Artworks des Raids vorladen, damit sie ohne Ladeverzögerung erscheinen
const RAID_ART_CACHE = {};
function raidArtPreload(id) { for (const n of RAID_ART[id] || []) { const u = encodeURI(`raidart/${id}/${n}.webp`); if (!RAID_ART_CACHE[u]) { const i = new Image(); i.src = u; RAID_ART_CACHE[u] = i; } } }
if (typeof playFxEvents === 'function') { const _raidFx0 = playFxEvents; playFxEvents = function () { try { raidFxScan(); } catch (e) { console.error('Raid-Artwork', e); } return _raidFx0.apply(this, arguments); }; }
// CPU wartet, solange die Bühne belegt ist (Event lesen, Stufen-Titel)
if (typeof cpuDecide === 'function') { const _raidDecide0 = cpuDecide; cpuDecide = async function () { await raidHoldWait(); return _raidDecide0.apply(this, arguments); }; }
// Zug-Banner im Raid nur für den Menschen; Sprechblasen nicht während der Bühne
if (typeof showTurnBanner === 'function') { const _raidBanner0 = showTurnBanner; showTurnBanner = function () { if (G && G.raid && !isHuman(G, G.activePlayer)) return; return _raidBanner0.apply(this, arguments); }; }
// Raid: Sprechblasen aus RAID_VOICE (Boss und Raid), nicht während der Bühne; 'big' entfällt – ausgespielte Karten haben ihren Kartensatz
if (typeof cpuSay === 'function') {
    const _raidSay0 = cpuSay;
    cpuSay = function (kind, chance = 1) {
        if (!G || !G.raid) return _raidSay0.apply(this, arguments);
        if (!G.real || kind === 'big') return false;
        const lines = raidVoiceSet()[kind]; if (!lines || !lines.length) return false;
        if (!BANTER_ALWAYS.has(kind) && (Date.now() - _banter.last < 6000 || Math.random() > chance)) return false;
        _banter.last = Date.now();
        raidSpeak(lines[Math.floor(Math.random() * lines.length)], raidSpeaker() + '/' + kind);
        return true;
    };
}

// ---------------------------------------------------------------- Boss-Sprüche (Sprechblasen) und Stimmen
// Eigene Sätze im Ton der Lore je Raid und Boss (Sprecher = aktueller Boss-Held). Karten mit Ausruf im Namen (DIE, INSECT!, Foolish Mortals! …)
// sagt der Boss beim Ausspielen genau so; andere Karten haben einen passenden eigenen Satz. Leutnants ohne eigene Sätze nutzen "_".
// mute: Tiere/Elementare sprechen nicht (keine Kartensätze, nur Geräusche als Text).
const RAID_VOICE = {
    onyxia: {
        "Onyxia": { greet: [tr("Wie aufmerksam – das Frühstück kommt von selbst in meinen Hort."), tr("Noch mehr Helden für meine Brut. Kommt ruhig näher.")], turn: [tr("Genug gespielt, Sterbliche."), tr("Mein Hort, meine Regeln."), tr("Jetzt bin ich an der Reihe.")], think: [tr("Wen von euch verspeise ich zuerst …"), tr("Hmm. Ihr riecht nach Angst.")], attack: [tr("Zerquetscht unter meinen Klauen!"), tr("Spürt den Zorn des Schwarzen Drachenschwarms!"), tr("Ihr seid nur Futter.")], hurt: [tr("Ihr wagt es, mich zu verwunden?"), tr("Ein Kratzer. Mehr nicht.")], low: [tr("Das … ist noch nicht vorbei!"), tr("Mein Vater wird mich rächen!")], win: [tr("Eure Knochen werden schönes Spielzeug für meine Welpen.")], lose: [tr("Unmöglich … besiegt von Sterblichen …")], stage: [tr("Ihr zwingt mich in die Lüfte? Dann brennt!"), tr("Genug! Jetzt lernt ihr wahre Furcht!")] },
    },
    mc: {
        "_": { greet: [tr("Eindringlinge im Kern! Verbrennt sie!")], turn: [tr("Für den Feuerfürsten!"), tr("Der Kern gehört dem Meister.")], attack: [tr("Der Meister verlangt euer Blut!"), tr("Brennt!")], hurt: [tr("Dafür werdet ihr brennen!")], low: [tr("Meister … vergib mir …")], win: [tr("Der Feuerfürst wird zufrieden sein.")], lose: [tr("Der Meister … wird euch … alle verbrennen …")] },
        "Lucifron": { greet: [tr("Verflucht sollt ihr sein, Eindringlinge!")], attack: [tr("Mein Fluch frisst euch auf!")], hurt: [tr("Ihr bringt Verdammnis über euch!")] },
        "Gehennas": { greet: [tr("Euer Leid wird mir ein Vergnügen sein.")], attack: [tr("Fallt in die Schatten!")] },
        "Baron Geddon": { greet: [tr("Ich verbrenne euch von innen heraus!")], attack: [tr("Fühlt das Feuer in euren Adern!")] },
        "Shazzrah": { greet: [tr("Eure Magie gehört jetzt mir.")], attack: [tr("Eure Zauber verpuffen!")] },
        "Sulfuron Harbinger": { greet: [tr("Ich künde vom Kommen des Feuerfürsten!")] },
        "Majordomo Executus": { greet: [tr("Ihr wagt es, die Hallen meines Meisters zu betreten?")], turn: [tr("Wachen! Vernichtet sie!"), tr("Der Meister darf nicht gestört werden.")], low: [tr("Genug! Soll der Meister selbst über euch richten!")] },
        "Magmadar": { mute: true, greet: [tr("*Ein tiefes Knurren hallt durch die Höhle*")], turn: [tr("*Lava tropft aus seinem Maul*")], attack: [tr("*springt fauchend vor*")], hurt: [tr("*jault auf*")], low: [tr("*winselt*")] },
        "Garr": { mute: true, greet: [tr("*Glühendes Gestein grollt*")], attack: [tr("*Felsen bersten*")], hurt: [tr("*Risse glühen auf*")] },
        "Golemagg the Incinerator": { mute: true, greet: [tr("*Der Boden bebt unter schweren Schritten*")], attack: [tr("*holt mit glühenden Fäusten aus*")], hurt: [tr("*brüllt*")] },
        "Ragnaros": { greet: [tr("Wer wagt es, mich aus dem Schlaf zu reißen?")], turn: [tr("Kniet vor dem Feuerfürsten!"), tr("Mein Feuer verzehrt alles!")], think: [tr("Insekten … überall Insekten.")], attack: [tr("Spürt meinen Zorn!"), tr("Brennt, Insekten!")], hurt: [tr("Ihr nährt nur meine Flammen!")], low: [tr("Ich bin ewig – mein Feuer erlischt nie!")], win: [tr("Zu Asche verbrannt, wie alle vor euch.")], lose: [tr("Das … ist nicht … das Ende …")] },
    },
};
RAID_VOICE.naxx = {
    "_": { greet: [tr("Frisches Material für die Geißel!")], turn: [tr("Naxxramas wächst mit jedem Gefallenen.")], attack: [tr("Dient im Tod!")], hurt: [tr("Der Tod ist kein Hindernis.")], win: [tr("Erhebt euch und dient dem Lichkönig!")], lose: [tr("Der Lichkönig … wird euch … finden.")] },
    "Patchwerk": { greet: [tr("Flickwerk will spielen!")], attack: [tr("Flickwerk haut drauf!")] },
    "Instructor Razuvious": { greet: [tr("Das Training ist vorbei. Zeigt, was ihr könnt!")], attack: [tr("Haltung! Ihr kämpft wie Rekruten!")] },
    "Gothik the Harvester": { greet: [tr("Ihr sucht den Tod? Er wartet auf beiden Seiten.")] },
    "Grand Widow Faerlina": { greet: [tr("Auf die Knie, im Namen des Meisters!")] },
    "Heigan the Unclean": { greet: [tr("Tanzt, meine Kleinen! Tanzt!")] },
    "Kel'Thuzad": { greet: [tr("Ihr steht vor dem Herrn von Naxxramas.")], turn: [tr("Eure Seelen gehören mir.")], attack: [tr("Spürt die Kälte des Grabes!")], low: [tr("Meister … schickt mir Beistand!")] },
    "Maexxna": { mute: true, greet: [tr("*Unzählige Beine klicken über den Stein*")] },
    "Gluth": { mute: true, greet: [tr("*knurrt und schnappt nach Fleisch*")] },
    "Grobbulus": { mute: true, greet: [tr("*Gift tropft zischend auf den Boden*")] },
    "Loatheb": { mute: true, greet: [tr("*Sporen steigen aus dem Moder*")] },
    "Sapphiron": { mute: true, greet: [tr("*Eisiger Atem fegt durch die Halle*")], attack: [tr("*schlägt mit knöchernen Schwingen*")] },
};
RAID_VOICE.bt = {
    "_": { greet: [tr("Niemand verlässt den Schwarzen Tempel lebend!")], turn: [tr("Für Meister Illidan!")], attack: [tr("Der Tempel fordert euer Blut!")], hurt: [tr("Das werdet ihr bereuen!")], win: [tr("Der Meister wird zufrieden sein.")], lose: [tr("Der Meister … wartet … auf euch.")] },
    "High Warlord Naj'entus": { greet: [tr("Meine Stacheln werden euch durchbohren!")], attack: [tr("Spürt die Macht der Tiefe!")] },
    "Shade of Akama": { mute: true, greet: [tr("*Ein ruheloser Schatten erhebt sich*")] },
    "Supremus": { mute: true, greet: [tr("*Der Boden glüht unter gewaltigen Schritten*")], attack: [tr("*holt mit steinernen Fäusten aus*")] },
    "Teron Gorefiend": { greet: [tr("Der Tod ist erst der Anfang eurer Qualen.")], attack: [tr("Eure Seele gehört mir!")] },
    "Gurtogg Bloodboil": { greet: [tr("Gurtogg zerquetscht euch alle!")], attack: [tr("Blut! Mehr Blut!")] },
    "Shrine of Lost Souls": { mute: true, greet: [tr("*Tausend verlorene Stimmen flüstern*")] },
    "Mother Shahraz": { greet: [tr("Kommt ihr zum Geschäft … oder zum Vergnügen?")], attack: [tr("Tut das weh?")] },
    "The Illidari Council": { greet: [tr("Ihr stört den Rat. Darauf steht der Tod.")] },
    "The Betrayer": { greet: ["You are not prepared!"], turn: [tr("Zehntausend Jahre habe ich gewartet. Ihr haltet keine zehn Minuten durch.")], attack: [tr("Brennt in meinem Hass!")], hurt: [tr("Ist das alles, was ihr könnt?")], low: [tr("Ihr wisst nicht, was ihr entfesselt!")], win: [tr("Ihr wart nicht vorbereitet.")], lose: [tr("Die Jägerin … ist nichts … ohne die Jagd …")] },
};
RAID_VOICE.ice = {
    "_": { greet: [tr("So. Der Mut der Helden hat euch bis vor meinen Thron getragen. Weiter kommt ihr nicht.")], turn: [tr("Spürt ihr die Kälte? Sie kommt von mir."), tr("Jeder Gefallene steht für mich wieder auf."), tr("Der Winter wartet auf niemanden.")],
        think: [tr("Ihr zögert. Gut."), tr("Ich habe die Ewigkeit. Und ihr?")], attack: [tr("Frostgram hungert."), tr("Kniet!")], hurt: [tr("Ein Kratzer im Eis."), tr("Ist das die Macht des Lichts?")], low: [tr("Nein … der Thron … darf nicht leer bleiben!")],
        win: [tr("Azeroth schweigt. Erhebt euch, meine Champions.")], lose: [tr("Ich sehe … nur Dunkelheit …")] },
};
RAID_VOICE.cot = {
    "_": { greet: [tr("Die Zeit ist gegen euch.")], turn: [tr("Eure Stunde schlägt."), tr("Die Zukunft gehört uns.")], think: [tr("In welcher Zeit sterbt ihr wohl …")], attack: [tr("Euer Faden reißt!")], hurt: [tr("Nur ein Riss in der Zeit.")], low: [tr("Das … war so nicht vorgesehen!")], win: [tr("Diese Zeitlinie endet hier.")], lose: [tr("Die Zeit … heilt … sich selbst …")] },
    "Aeonus": { greet: [tr("Die Zeit bleibt stehen. Für euch.")], attack: [tr("Eure Zeit läuft ab!")] },
    "Archimonde the Defiler": { greet: [tr("Zittert, Sterbliche! Eure Welt wird brennen.")], turn: [tr("Alles, was ihr aufbaut, wird Asche.")], attack: [tr("Kniet vor der Legion!")] },
    "Echo of Sylvanas": { greet: [tr("Ich habe euch schon einmal sterben sehen.")], turn: [tr("Steht auf, meine Ghule.")], attack: [tr("Der Tod findet jeden.")] },
    "Echo of Tyrande": { greet: [tr("Die Nacht verzeiht euch nicht.")], turn: [tr("Elune sieht weg.")], attack: [tr("Fallt im Mondlicht!")] },
    "Mal'Ganis": { greet: [tr("Willkommen in Stratholme. Ihr kommt zu spät.")], turn: [tr("Die Seuche hat Geduld.")], attack: [tr("Eure Angst schmeckt süß!")] },
    "Mannoroth the Destructor": { greet: [tr("Mein Blut hat ganze Völker versklavt!")], attack: [tr("Ich reiße euch entzwei!")] },
    "Murozond": { greet: [tr("Ich habe euer Ende gesehen. Es ist heute.")], turn: [tr("Noch ein Augenblick. Noch ein Fehler.")], attack: [tr("Versucht es ruhig noch einmal!")] },
    "Queen Azshara": { greet: [tr("Ihr dürft mich ansehen. Einmal.")], turn: [tr("Langweilt mich nicht.")], attack: [tr("Wachen! Räumt das weg.")], hurt: [tr("Ihr habt meine Wache berührt. Nicht mich.")] },
};
const RAID_CARD_LINES = {
    cot: {
        "Carrion Swarm": tr("Der Schwarm hat Hunger."), "Distortion Bomb": tr("Was war, war nie."), "Doom": tr("Euer Untergang trägt schon einen Namen."), "Doomfire": tr("Lauft. Das Feuer läuft schneller."), "Felblade": tr("Diese Klinge trifft euch alle!"), "Howl of Azgalor": tr("Schweigt!"), "Mark of Kaz'rogal": tr("Einer trägt das Mal. Oder alle."),
        "Anetheron": tr("Anetheron, lass sie schlafen."), "Epoch Hunter": tr("Der Epochenjäger kennt eure Vergangenheit."), "Kaz'rogal": tr("Kaz'rogal! Nimm ihnen die Kraft!"), "Meathook": tr("Fleischhaken will spielen!"), "Peroth'arn": tr("Jede Wunde soll tiefer gehen."), "Salramm the Fleshcrafter": tr("Salramm, hier ist frisches Material."),
        "Giant Infernal": tr("Der Himmel fällt euch auf den Kopf."), "Raid Warning: Annihilation": tr("Gleich ist von einem von euch nichts mehr übrig."), "Raid Warning: Dark Summoning": tr("Hört ihr das Portal? Da kommt mehr."), "Time Fracture": tr("Stark wird schwach. Schwach wird stark."), "Moonstrike": tr("Teilt den Schmerz unter euch auf."), "Queen of Madness": tr("Die Königin lässt bitten."), "Devourer of Time": tr("Das habt ihr nie gespielt."),
    },
    ice: {
        "Fury of Frostmourne": tr("Keine Fragen mehr. Keine Zweifel."), "Frostmourne": tr("Frostgram, komm zu mir!"), "Helm of Domination": tr("Die Geißel hört nur auf eine Stimme."), "Defile": tr("Der Boden selbst verrät euch."), "Infest": tr("Der Tod steckt an."),
        "Necrotic Plague": tr("Eine Seuche für jeden eurer Toten."), "Pain and Suffering": tr("Schmerz ist erst der Anfang."), "Quake": tr("Seht, wie eure Welt zerbricht!"), "Raging Spirit": tr("Dein Zorn dient jetzt mir."), "Remorseless Winter": tr("Der Winter kennt keine Reue."),
        "Soul Reaper": tr("Eure Hoffnung gehört mir."), "Lord Marrowgar": tr("Knochen gehorchen."), "Lady Deathwhisper": tr("Lady Todeswisper, zeigt ihnen den Glauben!"), "Deathbringer Saurfang": tr("Der Sohn des Kriegers kämpft für mich."), "Professor Putricide": tr("Professor, Eure Versuchstiere sind da."),
        "Rotface": tr("Lasst das Monster spielen."), "Festergut": tr("Tief einatmen, Sterbliche."), "Prince Valanar": tr("Der Rat des Blutes ist versammelt."), "Prince Keleseth": tr("Der Rat des Blutes ist versammelt."), "Prince Taldaram": tr("Der Rat des Blutes ist versammelt."),
        "Blood-Queen Lana'thel": tr("Die Blutkönigin hat Durst."), "Sindragosa": tr("Erhebt Euch, Sindragosa!"), "Val'kyr Shadowguard": tr("Val'kyr, euer Meister ruft!"), "Drudge Ghoul": tr("Sie kommen wieder. Immer."), "Justice of the Grave": tr("Das Grab nimmt jeden."), "Servants of Undeath": tr("Dient mir im Tod!"),
    },
    onyxia: {
        "Foolish Mortals!": "Foolish Mortals!",
        "Learn Your Place, Mortal!": "Learn Your Place, Mortal!",
        "How Fortuitous!": "How Fortuitous!",
        "Another Lesson": tr("Noch eine Lektion gefällig?"),
        "Deep Breath": tr("Holt tief Luft … es ist euer letzter Atemzug."),
        "Flame Breath": tr("Brennt!"),
        "Engulfing Flames": tr("Nichts bleibt als Asche!"),
        "Burninate": tr("Alles soll brennen!"),
        "Wrath of Onyxia": tr("Spürt meinen Zorn!"),
        "Brood of Onyxia": tr("Meine Kinder sind hungrig!"),
        "The Whelp Pits": tr("Erwacht, meine Kleinen!"),
        "Tossed into the Hatchery": tr("Ab in die Brutstätte mit dir!"),
        "Wing Buffet": tr("Aus dem Weg, Wurm!"),
        "Knock Away": tr("Fort mit euch!"),
        "Tail Swipe": tr("Hinter mir ist es auch nicht sicherer."),
        "Bellowing Roar": tr("Zittert!"),
        "Head Slam": tr("Kniet nieder!"),
        "Thrash": tr("Zerreißt sie!"),
        "Crush": tr("Zerquetscht!"),
        "Trample": tr("Ihr seid unter meiner Würde."),
        "Tooth and Claw": tr("Zähne und Klauen – mehr brauche ich nicht."),
        "Devour": tr("Köstlich."),
        "Roasted Flesh": tr("Ah – schön durchgebraten."),
        "Draconic Might": tr("Seht die Macht der Drachen!"),
        "Draconic Rage": tr("Mein Zorn kennt keine Grenzen!"),
        "Dragon Hide": tr("Meine Schuppen sind härter als euer Stahl."),
        "Shattering Scales": tr("Splitter für eure Rüstung!"),
        "Home Lair Advantage": tr("Dies ist MEIN Hort."),
        "Lava Cracks": tr("Der Boden selbst gehorcht mir."),
        "Meaningless Exertion": tr("Eure Mühe ist vergebens."),
        "Feeding Time": tr("Zeit zum Füttern!"),
        "Play With Your Food": tr("Ich spiele so gern mit meinem Essen."),
        "Sacrificial Meal": tr("Ein Opfer – wie aufmerksam."),
        "Down the Gullet": tr("Hinunter damit!"),
        "Burn to a Crisp": tr("Knusprig verbrannt!"),
        "Reign of Fire": tr("Feuer soll regnen!"),
        "Growing Rage": tr("Mein Zorn wächst!"),
        "Wing Storm": tr("Spürt den Sturm meiner Schwingen!"),
        "Imposing Presence": tr("Kniet nieder vor mir."),
        "Blunder into the Eggs": tr("Finger weg von meinen Eiern!"),
        "Dragonslayers": tr("Drachentöter? Wie amüsant."),
    },
    mc: {
        "DIE, INSECT!": "DIE, INSECT!",
        "BY FIRE BE PURGED": "BY FIRE BE PURGED!",
        "NOW FOR YOU, INSECTS!": "NOW FOR YOU, INSECTS!",
        "Wrath of Ragnaros": tr("Spürt meinen Zorn!"),
        "Hammer of Ragnaros": tr("Spürt die Wucht von Sulfuras!"),
        "Fury of the Firelord": tr("Die Wut des Feuerfürsten verschlingt euch!"),
        "Unstoppable Flame": tr("Nichts hält meine Flammen auf!"),
        "Elemental Fire": tr("Brennt, Insekten!"),
        "Magma Blast": tr("Ihr steht zu weit weg!"),
        "Lava Splash": tr("Badet in Lava!"),
        "Melt Weapon": tr("Euer Stahl schmilzt wie Wachs."),
        "Flames of Sulfuron": tr("Die Flammen von Sulfuron!"),
        "Flaming Assault": tr("Verbrennt sie alle!"),
        "Living Bomb": tr("Ihr tragt das Feuer in euch!"),
        "Inspire": tr("Für den Meister – kämpft!"),
        "Tight Quarters": tr("Kein Entkommen aus dem Kern!"),
        "Volcanic Lair": tr("Der Kern selbst kämpft für uns."),
        "Magma Shackles": tr("Gefesselt in glühendem Gestein!"),
        "Ashes to Ashes": tr("Asche zu Asche!"),
        "Lava Pool": tr("Vorsicht, wohin ihr tretet."),
        "Hotter Than Goo": tr("Heißer als alles, was ihr kennt."),
    },
};
// Stimmen (Sound-Bites): Dateien sounds/raid/<raid>/<datei>.ogg – nur was hier eingetragen ist, wird geladen (keine 404-Versuche).
// Schlüssel: Sprecher + Anlass ("Onyxia/greet") oder Kartenname ("card/Deep Breath"); Wert: Dateiname(n) ohne Endung.
// Dateinamen wie im WoW-Client (sound/creature/ragnaros|executus/…, FileDataIDs auf wago.tools) – die Dateien selbst legt der Nutzer ab.
// Onyxia (Classic) und die übrigen Leutnants sind in der Community-Dateiliste nicht benannt – dafür gibt es noch keine Einträge.
const RAID_SND = {
    onyxia: {},
    mc: {
        'Ragnaros/greet': ['ragnarosarrival01', 'ragnarosarrival03', 'ragnarosarrival05'],
        'Ragnaros/attack': ['ragnarosspecialattack01', 'ragnarosspecialattack02', 'ragnarosspecialattack03'],
        'Ragnaros/win': 'ragnarosslay01', 'Ragnaros/lose': 'ragnarosdeath',
        'card/DIE, INSECT!': 'ragnarosslay01',
        'card/BY FIRE BE PURGED': ['ragnarosspecialattack01', 'ragnarosspecialattack02', 'ragnarosspecialattack03'],
        'card/Wrath of Ragnaros': ['ragnarosspecialattack01', 'ragnarosspecialattack02', 'ragnarosspecialattack03'],
        'card/Fury of the Firelord': ['ragnarosspecialattack01', 'ragnarosspecialattack02', 'ragnarosspecialattack03'],
        'Majordomo Executus/greet': ['executusaggro01', 'executusarrival02', 'executusarrival04'],
        'Majordomo Executus/turn': 'executussummon01', 'Majordomo Executus/attack': 'executusspecialattack01',
        'Majordomo Executus/win': 'executusslay01', 'Majordomo Executus/low': 'executusdefeat01', 'Majordomo Executus/lose': 'executusdefeat01'
    }
};
const RAID_SND_BUF = {};
function raidVoice(key) {
    const R = G && G.raid && RAID_SND[G.raid.id], files = R && R[key];
    if (!files || typeof sfx === 'undefined' || sfx.muted) return;
    const f = [].concat(files)[Math.floor(Math.random() * [].concat(files).length)], url = encodeURI(`sounds/raid/${G.raid.id}/${f}.ogg`);
    sfx.init(); if (!sfx.ctx) return;
    (RAID_SND_BUF[url] || (RAID_SND_BUF[url] = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && sfx.ctx.decodeAudioData(ab)).catch(() => null)))
        .then(b => { if (!b) return; const s = sfx.ctx.createBufferSource(), g = sfx.ctx.createGain(); g.gain.value = 0.9; s.buffer = b; s.connect(g); g.connect(sfx.bus || sfx.ctx.destination); s.start(); });
}
const raidSpeaker = () => { const b = G && G.raid && getPlayer(G, G.raid.boss); return b && b.hero ? b.hero.name : ''; };
function raidVoiceSet() {
    const R = RAID_VOICE[G.raid.id] || {}, own = R[raidSpeaker()] || {};
    return own.mute ? own : { ...(R._ || {}), ...own };                                     // Tiere: nur ihre eigenen Laute
}
// Sprechblase erst, wenn die Bühne frei ist (Event, Stufen-Titel, ausgespielte Karte) – höchstens 4 s warten, sonst verfällt sie
let _raidSayTok = 0;
async function raidSpeak(text, sndKey) {
    if (G && G.raid && isHuman(G, G.raid.boss)) return;                                  // der Mensch spielt den Boss: er spricht selbst
    const tok = ++_raidSayTok, t0 = performance.now();
    while ((raidHolding() || document.querySelector('.fx-showcase')) && performance.now() - t0 < 4000) await new Promise(r => setTimeout(r, 120));
    if (tok !== _raidSayTok || !G || !G.raid || G.gameOver && !/win|lose/.test(sndKey || '')) return;   // inzwischen ein neuerer Satz
    _banter.last = Date.now();
    showCpuBubble(text);
    if (sndKey) raidVoice(sndKey);
}
// Karte des Bosses ausgespielt / Event aufgedeckt: passender Satz (immer, ohne Zufall und Pause)
function raidCardSay(name) {
    if (!G || !G.raid || !G.real) return;
    const n = String(name || '').replace(/"/g, ''), line = (RAID_CARD_LINES[G.raid.id] || {})[n];
    if (!line || (RAID_VOICE[G.raid.id] && (RAID_VOICE[G.raid.id][raidSpeaker()] || {}).mute)) return;
    raidSpeak(line, 'card/' + n);
}

// ---------------------------------------------------------------- Spielfeld: Spieler-Leiste auf der Mittellinie, Kamera, Parallax
// Jede Seite (unten das Team von Spieler 1, oben das andere) zeigt das Feld EINES Spielers (VIEW in ui.js). Hat ein Team mehrere
// Spieler, stehen sie als kleine Tafeln auf der Mittellinie: Klassenfarbe, Mini-Karten (links Allies, rechts Fähigkeiten und
// Ausrüstung), unten der Lebensbalken. Endet ein Zug, „fährt die Kamera“ zum nächsten Spieler: die Karten gleiten links hinaus,
// die des nächsten von rechts herein, dazu verschiebt sich ein zweites Hintergrundbild (Parallax). Klick auf eine Tafel: Überblenden.
const RAID_CLASS_COL = { Druid: '#ff7c0a', Hunter: '#aad372', Mage: '#3fc7eb', Paladin: '#f48cba', Priest: '#e8e8e8', Rogue: '#fff468', Shaman: '#0070dd',
    Warlock: '#8788ee', Warrior: '#c69b6d', 'Death Knight': '#c41e3a' };
const CAM = { busy: false, active: null, queue: null, bg: { bot: 0, top: 0 } };
const CAM_OUT = 380, CAM_IN = 440, CAM_CUT = 170, CAM_BG_STEP = 0.1;   // ms; Parallax: je Spieler ein Zehntel Bildschirmbreite
const CAM_EASE_OUT = 'cubic-bezier(.55, 0, .85, .35)', CAM_EASE_IN = 'cubic-bezier(.15, .65, .35, 1)';

// Teams: unten das Team von Spieler 1 (auch wenn er später den Boss spielt), oben alle anderen – jeweils in Zugreihenfolge
function raidSides() {
    const mine = G.team ? G.team[1] : null;
    const bot = G.pids.filter(i => G.team && G.team[i] === mine), top = G.pids.filter(i => !bot.includes(i));
    return { bot, top };
}
const raidSideOf = pid => raidSides().bot.includes(pid) ? 'bot' : 'top';

// Vor jedem Zeichnen: Kamera einrichten bzw. dem Spieler am Zug folgen
function raidCamFollow() {
    if (!G || !G.pids) { if (VIEW.on) raidCamOff(); return; }
    const sd = raidSides();
    if (!VIEW.on || !sd.bot.includes(VIEW.bot) || !sd.top.includes(VIEW.top)) {
        Object.assign(VIEW, { on: true, bot: sd.bot.includes(1) ? 1 : sd.bot[0], top: sd.top[0] });
        const old = document.getElementById('raid-strip'); if (old) old.remove();          // neue Partie: Tafeln (und gemerktes Leben) neu
        CAM.active = G.activePlayer; CAM.bg = { bot: 0, top: 0 };
        return;
    }
    if (CAM.busy || G.activePlayer === CAM.active) return;
    CAM.active = G.activePlayer;
    const side = raidSideOf(G.activePlayer);
    if (VIEW[side] !== G.activePlayer) raidCamMove(side, G.activePlayer, 'pan');
}
function raidCamOff() {
    VIEW.on = false; CAM.busy = false; CAM.queue = null;
    document.body.classList.remove('raid-on', 'cam-rev', 'cam-out-bot', 'cam-in-bot', 'cam-cut-bot', 'cam-out-top', 'cam-in-top', 'cam-cut-top');
    document.querySelectorAll('#raid-strip, #match-bg .mbg-near').forEach(n => n.remove());
}
// Kamera zu Spieler pid auf Seite side: 'pan' = Fahrt (Zugwechsel), 'cut' = Überblenden (Klick auf die Tafel);
// back = Fahrt rückwärts (Wischen nach rechts: voriger Spieler) – die Seite gleitet rechts hinaus und von links herein
function raidCamMove(side, pid, mode, back) {
    if (CAM.busy) { CAM.queue = [side, pid, mode, back]; return; }
    if (VIEW[side] === pid) return;
    CAM.busy = true;
    const b = document.body, team = raidSides()[side], n = team.length;
    const from = team.indexOf(VIEW[side]), to = team.indexOf(pid);
    const steps = mode === 'pan' ? (back ? -(((from - to) % n + n) % n || 1) : ((to - from) % n + n) % n || 1) : to - from;   // Fahrt vorwärts (nach rechts) bzw. rückwärts, Klick in Richtung der Tafel
    b.classList.toggle('cam-rev', mode === 'pan' && !!back);
    const swap = () => {
        VIEW[side] = pid;
        const p = getPlayer(G, pid), seen = side === 'top' ? 'oppSeen' : 'handSeen';   // Handkarten des neuen Spielers nicht „heranfliegen“ (sie fahren mit dem Feld herein)
        UI[seen] = new Set([...(UI[seen] || []), ...p.hand.map(c => c.uid)]);
        render();
    };
    const done = () => {
        CAM.busy = false;
        if (!G || !G.pids) return;
        layoutBoard(false);
        const q = CAM.queue; CAM.queue = null;
        if (q) raidCamMove(...q); else render();
    };
    if (mode === 'pan') {
        // Hintergrund im Gleichschritt mit den Karten: halber Weg beim Hinausgleiten, Rest beim Hereinkommen (gleiche Zeiten, gleiche Kurven)
        const bgIn = raidBgPan(side, steps, CAM_OUT, CAM_EASE_OUT, 0.5);
        b.style.setProperty('--cam-t', CAM_OUT + 'ms'); b.style.setProperty('--cam-ease', CAM_EASE_OUT);
        b.classList.add('cam-out-' + side);
        setTimeout(() => {
            if (!G || !G.pids) { CAM.busy = false; return; }
            b.style.setProperty('--cam-t', '0s');
            b.classList.remove('cam-out-' + side); b.classList.add('cam-in-' + side);
            swap(); void b.offsetWidth;
            b.style.setProperty('--cam-t', CAM_IN + 'ms'); b.style.setProperty('--cam-ease', CAM_EASE_IN);
            b.classList.remove('cam-in-' + side); bgIn(CAM_IN, CAM_EASE_IN);
            setTimeout(() => { b.classList.remove('cam-rev'); done(); }, CAM_IN + 40);
        }, CAM_OUT);
    } else {
        raidBgPan(side, steps, CAM_CUT * 2, 'cubic-bezier(.45, 0, .25, 1)');   // Überblenden: Hintergrund genau so lange wie Aus- und Einblenden
        b.classList.add('cam-cut-' + side);
        setTimeout(() => {
            if (!G || !G.pids) { CAM.busy = false; return; }
            swap(); b.classList.remove('cam-cut-' + side);
            setTimeout(done, CAM_CUT + 60);
        }, CAM_CUT);
    }
}

// Wischen quer über die untere bzw. obere Spielfeldhälfte (Handy/Tablet): nach links = nächster Spieler dieser Seite, nach rechts = voriger.
// Nicht beim Ziehen von Karten (ziehbare Karten, Hand) und nicht in Fenstern/Menüs außerhalb des Spielfelds.
const SWIPE = { x0: 0, y0: 0, t0: 0, side: null };
function raidSwipeSide(y, target) {
    if (!G || !G.pids || !VIEW.on || G.gameOver || (typeof HOTSEAT !== 'undefined' && HOTSEAT.open)) return null;
    if (!target || !target.closest || !target.closest('#arena') || target.closest('[draggable="true"], #bot-hand, #top-hand')) return null;
    const ti = document.getElementById('turn-indicator'), r = ti && ti.getBoundingClientRect(), mid = r && r.height ? r.top + r.height / 2 : innerHeight / 2;
    const side = y > mid ? 'bot' : 'top';
    return raidSides()[side].length > 1 ? side : null;
}
document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    SWIPE.side = e.touches.length === 1 && t ? raidSwipeSide(t.clientY, e.target) : null;
    if (SWIPE.side) Object.assign(SWIPE, { x0: t.clientX, y0: t.clientY, t0: Date.now() });
}, { capture: true, passive: true });
document.addEventListener('touchend', e => {
    const side = SWIPE.side, t = e.changedTouches[0]; SWIPE.side = null;
    if (!side || !t || e.touches.length || (typeof TOUCH_DRAG !== 'undefined' && TOUCH_DRAG.active)) return;
    const dx = t.clientX - SWIPE.x0, dy = t.clientY - SWIPE.y0;
    if (Date.now() - SWIPE.t0 > 700 || Math.abs(dx) < Math.max(60, innerWidth * 0.12) || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (!G || !G.pids || !VIEW.on) return;
    const team = raidSides()[side], n = team.length, i = team.indexOf(VIEW[side]);
    if (n < 2 || i < 0) return;
    const back = dx > 0, pid = team[((i + (back ? -1 : 1)) % n + n) % n];
    raidCamMove(side, pid, 'pan', back);
}, { capture: true, passive: true });
document.addEventListener('touchcancel', () => { SWIPE.side = null; }, { capture: true, passive: true });

// ---------------------------------------------------------------- Parallax: das Spielfeld-Bild ein zweites Mal je Seite, beweglich
// Streifen aus Kacheln desselben Bildes, die sich um ein Fünftel überlappen und dort weich ineinander übergehen (keine harte Naht,
// nichts gespiegelt – das Bild darf Schrift enthalten); die Fahrt kann so endlos weitergehen.
function raidBgSync(sides) {
    const wrap = document.getElementById('match-bg'); if (!wrap) return;
    const ti = document.getElementById('turn-indicator'), mid = ti ? ti.getBoundingClientRect().top : innerHeight / 2;
    wrap.style.setProperty('--mid', Math.round(mid) + 'px');
    const url = MATCH_BG.layer ? MATCH_BG.layer.style.backgroundImage : '';
    for (const side of ['bot', 'top']) {
        let el = wrap.querySelector('.mbg-near.' + side);
        if (sides[side].length < 2 || !url) { if (el) el.remove(); continue; }
        if (!el) {
            el = document.createElement('div'); el.className = 'mbg-near ' + side;
            el.innerHTML = '<div class="mbg-strip">' + [0, 1, 2, 3, 4, 5].map(i => `<div class="mbg-tile" style="left:${i * 80}vw"></div>`).join('') + '</div>';
            wrap.appendChild(el);
            raidBgPan(side, 0, 0);
        }
        if (el.dataset.url !== url) { el.dataset.url = url; el.querySelectorAll('.mbg-tile').forEach(t => { t.style.backgroundImage = url; }); }
    }
}
// Streifen um steps Spieler weiter: sofort der Anteil part des Wegs (ms, ease); die Rückgabe fährt den Rest (ms2, ease2)
function raidBgPan(side, steps, ms, ease, part = 1) {
    const el = document.querySelector('#match-bg .mbg-near.' + side); if (!el) return () => {};
    const strip = el.firstElementChild, W = innerWidth, P = 0.8 * W;                   // Muster wiederholt sich alle 80 vw (Kachelabstand)
    let cur = CAM.bg[side] || 0, nxt = cur + steps * W * CAM_BG_STEP;
    const k = Math.floor(Math.min(cur, nxt) / P); cur -= k * P; nxt -= k * P;           // in den Streifen zurückholen (gleiches Bild)
    CAM.bg[side] = nxt;
    const go = (x, t, e) => { strip.style.transition = t ? `transform ${t}ms ${e}` : 'none'; strip.style.transform = `translateX(${-x}px)`; };
    go(cur, 0);
    if (!ms) { go(nxt, 0); return () => {}; }
    void strip.offsetWidth;
    go(cur + (nxt - cur) * part, ms, ease);
    return (ms2, ease2) => go(nxt, ms2, ease2);
}

// ---------------------------------------------------------------- Tafeln auf der Mittellinie
// Die Tafeln bleiben bestehen und werden nur aktualisiert – so laufen Puls, Ring und Treffer-/Heil-Animationen ungestört weiter.
// Zwei Zustände, klar getrennt: .viewed = dieses Feld wird gezeigt (angehoben, hell, Lichtsteg zum Feld; die anderen gedämpft),
// .active = dieser Spieler ist am Zug (umlaufender goldener Ring).
const raidMini = (c, k) => `<i class="rs-mc ${k}${c.exhausted ? ' ex' : ''}" title="${esc(c.name)}"></i>`;
function raidPanelNew(pid, side) {
    const el = document.createElement('div'); el.className = 'rs-pl ' + side; el.dataset.pid = pid;
    el.innerHTML = `<div class="rs-ring"></div><div class="rs-in"><div class="rs-field"><div class="rs-left"></div><div class="rs-right"></div></div>
        <div class="rs-hp"><div class="rs-hp-trail"></div><div class="rs-hp-fill"></div></div><b class="rs-num"></b><div class="rs-flash"></div></div><i class="rs-mark">🎯 MARKED</i><i class="rs-side"></i>`;
    el.onclick = () => {
        const p = +el.dataset.pid;
        if (raidSoftWait() && G.pending.pid === p) { hotseatHandoff(tr('kann reagieren'), null, p); return; }   // weiches Reaktionsfenster: zu ihm wechseln
        raidCamMove(side, pid, 'cut');
    };
    return el;
}
function raidPanelUpdate(el) {
    const pid = +el.dataset.pid, side = el.classList.contains('top') ? 'top' : 'bot', p = getPlayer(G, pid), h = p.hero;
    const max = Math.max(1, hpOf(G, h)), cur = Math.max(0, max - (h.damage || 0)), r = Math.min(1, cur / max);
    const pick = choiceUids(), cards = [h, ...p.allies, ...h.weapons, ...h.armors, ...(p.ongoing || [])];
    const set = (c, on) => el.classList.toggle(c, !!on);
    set('active', G.activePlayer === pid && !G.gameOver); set('viewed', VIEW[side] === pid); set('out', p.out);
    set('pick', VIEW[side] !== pid && cards.some(c => pick.has(c.uid)));
    set('react', raidSoftWait() && G.pending.pid === pid);
    if (raidSoftWait() && G.pending.pid === pid) el.title = tr`${h.name} kann reagieren – antippen, um zu wechseln`;
    set('low', !p.out && r <= 0.3); set('crit', !p.out && cur <= 5);
    // MARKED: im Zug des Dungeons bleibt die Tafel des markierten Helden rot markiert (nicht, solange das Licht noch springt)
    set('dg-marked', !DG_MARK_UI.spin && G.raid && raidDef(G).dungeon && G.raid.marked === pid && G.activePlayer === G.raid.boss && !p.out && !G.gameOver);
    // Gothik (Naxxramas): welche Seite der Raider ist – nur gleiche Seiten können miteinander interagieren
    const gs = G.raid && G.raid.gothik && side === 'bot' && !p.out ? nxSides(G, null, pid) : '', gt = { S: 'Spectral', U: 'Unrelenting', SU: 'Spectral + Unrelenting' }[gs] || '';
    const gh = G.raid && G.raid.ghosts && side === 'bot' && !p.out && btPlGhost(G, pid);   // Black Temple: Geist (Teron Gorefiend) – Geister und Nicht-Geister können nicht miteinander interagieren
    if (gh) { const n = el.querySelector('.rs-side'); if (n) { n.textContent = tr('👻 Geist'); n.className = 'rs-side on s'; } }
    else { const n = el.querySelector('.rs-side'); if (n && n.textContent !== gt) { n.textContent = gt; n.className = 'rs-side' + (gs ? ' on ' + gs.toLowerCase() : ''); } }
    el.style.setProperty('--cc', RAID_CLASS_COL[p.className] || '#8a6a2c');
    const icon = typeof CLASS_ICONS !== 'undefined' && CLASS_ICONS[p.className];
    el.style.setProperty('--icon', icon ? `url("${new URL(encodeURI(icon), location.href).href}")` : 'none');   // absolut: sonst gilt der Pfad relativ zu css/
    el.title = (pid === 1 ? tr('Du') + ': ' : '') + tr`${h.name} · Hand ${p.hand.length} · Ressourcen ${getReadyRes(p)}/${p.resources.length} · Deck ${p.deck.length}`;
    // Mini-Karten: links Allies, rechts Fähigkeiten und Ausrüstung – nur neu bauen, wenn sich etwas geändert hat
    const left = p.out ? '' : p.allies.map(c => raidMini(c, 'ally')).join('');
    const right = p.out ? '' : [...(p.ongoing || []).map(c => raidMini(c, 'abil')), ...[...h.weapons, ...h.armors].map(c => raidMini(c, 'equip'))].join('');
    if (el.dataset.cards !== left + '|' + right) {
        el.dataset.cards = left + '|' + right;
        el.querySelector('.rs-left').innerHTML = left; el.querySelector('.rs-right').innerHTML = right;
        raidPanelFit(el);
    }
    // Lebensbalken: Farbe nach Rest, heller Rest folgt verzögert; Schaden schüttelt und blitzt rot, Heilung leuchtet grün
    el.style.setProperty('--hpc', r > 0.6 ? '#3ddc6e' : r > 0.3 ? '#f2c230' : '#ef4444');
    const fill = el.querySelector('.rs-hp-fill'), trail = el.querySelector('.rs-hp-trail');
    fill.style.width = (r * 100) + '%';
    el.querySelector('.rs-num').textContent = p.out ? '✝' : cur;
    const prev = el.dataset.hp === undefined ? cur : +el.dataset.hp;
    el.dataset.hp = cur;
    if (cur < prev) { setTimeout(() => { trail.style.width = (r * 100) + '%'; }, 450); raidPanelFx(el, 'hit', '−' + (prev - cur)); }
    else { trail.style.width = (r * 100) + '%'; if (cur > prev) raidPanelFx(el, 'heal', '+' + (cur - prev)); }
}
function raidPanelFx(el, kind, txt) {
    el.classList.remove('hit', 'heal'); void el.offsetWidth; el.classList.add(kind);
    clearTimeout(el._fxT); el._fxT = setTimeout(() => el.classList.remove(kind), 900);
    const f = document.createElement('span'); f.className = 'rs-float ' + kind; f.textContent = txt;
    el.appendChild(f); setTimeout(() => f.remove(), 1300);
}
// Mini-Karten überlappen (die innere liegt oben); zu viele für die Tafel rücken enger zusammen
function raidPanelFit(el) {
    const L = [...el.querySelectorAll('.rs-left .rs-mc')], R = [...el.querySelectorAll('.rs-right .rs-mc')];
    const W = el.querySelector('.rs-field').clientWidth - 6, first = L[0] || R[0];
    if (!W || !first) return;
    const w = first.offsetWidth, gap = L.length && R.length ? 5 : 0;
    const fixed = (L.length ? w : 0) + (R.length ? w : 0) + gap, n = Math.max(0, L.length - 1) + Math.max(0, R.length - 1);
    const step = n ? Math.max(1.5, Math.min(w * 0.45, (W - fixed) / n)) : 0;
    L.forEach((c, i) => { c.style.left = (3 + i * step) + 'px'; c.style.zIndex = i + 1; });
    R.forEach((c, i) => { c.style.right = (3 + i * step) + 'px'; c.style.zIndex = i + 1; });
}
function renderRaidStrip() {
    let bar = document.getElementById('raid-strip');
    if (!G || !G.pids || !VIEW.on) { if (bar) bar.remove(); document.body.classList.remove('raid-on'); return; }
    document.body.classList.add('raid-on');
    if (!bar) { bar = document.createElement('div'); bar.id = 'raid-strip'; (document.getElementById('battlefield-zone') || document.body).appendChild(bar); }
    const sd = raidSides(), teams = ['bot', 'top'].filter(s => sd[s].length > 1);
    const key = teams.map(s => s + ':' + sd[s].join(',')).join('|');
    if (bar.dataset.key !== key) {                                                      // Aufbau nur bei neuer Besetzung
        bar.dataset.key = key; bar.innerHTML = '';
        teams.forEach((side, k) => {
            if (k) { const vs = document.createElement('div'); vs.className = 'rs-vs'; vs.textContent = 'VS'; bar.appendChild(vs); }
            const grp = document.createElement('div'); grp.className = 'rs-team ' + side;
            for (const pid of sd[side]) grp.appendChild(raidPanelNew(pid, side));
            bar.appendChild(grp);
        });
    }
    bar.querySelectorAll('.rs-pl').forEach(raidPanelUpdate);
    // Viele Spieler (bis 5 gegen 5): Leiste verkleinern, damit sie zwischen Zuganzeige und Zugknopf passt
    const free = innerWidth - 2 * 215, bw = bar.offsetWidth; bar.style.transform = bw > free ? `translate(-50%, -50%) scale(${Math.max(0.5, free / bw).toFixed(3)})` : '';
    raidBgSync(sd);
}
// ---------------------------------------------------------------- Letztes Event offen in der Ressourcenreihe des Bosses
// R201.2a: ein aufgelöstes Event geht VERDECKT in die Ressourcenreihe. Auf Wunsch des Nutzers (bewusst nicht regelgerecht, nur Anzeige):
// das zuletzt aufgedeckte Event liegt dort offen – der Zustand bleibt verdeckt. Verdeckt gelegte Events (Imposing Presence u. a.) bleiben verdeckt.
UI.raidLastEv = null;                                                                     // uid des zuletzt aufgedeckten Events (aus dem raidEvent-Effekt)
if (typeof renderResourceTray === 'function') {
    const _raidRes0 = renderResourceTray;
    renderResourceTray = function (player, containerId) {
        const r = _raidRes0.apply(this, arguments);
        try {
            const uid = G && G.raid && isBoss(G, player.id) ? UI.raidLastEv : null;
            const res = uid && player.resources.find(x => x.card.uid === uid && !x.faceUp);
            const box = res && document.getElementById(containerId);
            const slot = box && box.querySelector(`.res-card[data-uid="${CSS.escape(uid)}"]`);
            if (slot) {
                slot.style.display = 'none';                                              // Kartenrücken weg, dafür offen bei den Quests
                let row = box.querySelector('.active-quests-row');
                if (!row) { row = document.createElement('div'); row.className = 'active-quests-row'; box.insertBefore(row, box.querySelector('.mana-badge')); }
                const wrap = document.createElement('div'); wrap.className = 'quest-card-large raid-last-event' + (res.exhausted ? ' exhausted' : '');
                wrap.title = tr('Zuletzt aufgedecktes Event');
                wrap.appendChild(createCardDOM({ ...res.card, uid: 'ev_last_' + uid, damage: 0, exhausted: false, hasDamageMask: false }, false));
                row.appendChild(wrap);
                const stack = box.querySelector('.res-stack');
                if (stack && ![...stack.children].some(n => n.style.display !== 'none')) stack.remove();   // nur dieses Event: kein leerer Stapel
            }
        } catch (e) { console.error('Raid-Event-Ablage', e); }
        // Runen des Bosses (Molten Core): neben seinen Ressourcen (zählen nicht als Ressourcen) – anklickbar wie alle Karten
        try {
            const runes = G && G.raid && isBoss(G, player.id) ? (player.runes || []) : [];
            const box = runes.length && document.getElementById(containerId);
            if (box) {
                const row = document.createElement('div'); row.className = 'raid-runes';
                for (const r of runes) {
                    const w = document.createElement('div'); w.className = 'raid-rune' + (r.exhausted ? ' exhausted' : '');
                    if (r.faceUp) w.appendChild(createCardDOM(r, false));
                    else { const b = document.createElement('img'); b.src = encodeURI('cards/molten core raid small/Rune Back.webp'); b.alt = ''; b.draggable = false; w.title = tr('Verdeckte Rune'); w.appendChild(b); }
                    row.appendChild(w);
                }
                box.insertBefore(row, box.querySelector('.mana-badge'));
            }
        } catch (e) { console.error('Raid-Runen', e); }
        try { magBoardRow(player, containerId); } catch (e) { console.error('Magtheridon-Karten', e); }
        return r;
    };
}
// Magtheridon's Lair: Lair (offene Seite), Blood (Anzahl) und freie Cubes liegen als echte Karten neben den Ressourcen des Bosses.
// Rot leuchtet, was droht: Nova mit freien Cubes = 10 Feuerschaden an jedem Raider-Charakter zu Beginn seines Zuges (R402.4c).
function magBoardRow(player, containerId) {
    if (!G || !G.raid || G.raid.id !== 'mag' || !G.raid.cubes || !isBoss(G, player.id)) return;
    const box = document.getElementById(containerId); if (!box) return;
    const nova = G.raid.lair === 'nova', free = magOpenCubes(G), danger = nova && free > 0;
    const row = document.createElement('div'); row.className = 'raid-mag';
    const add = (id, cap, title, o = {}) => {
        const w = document.createElement('div'); w.className = 'raid-mag-c' + (o.cls ? ' ' + o.cls : ''); w.title = title;
        w.appendChild(createCardDOM({ ...CARDS[id], uid: 'mag_' + id }, false, null, o.back ? { imageMode: 'back', previewMode: 'back' } : {}));
        const b = document.createElement('b'); b.textContent = cap; w.appendChild(b); row.appendChild(w);
    };
    add(MAG.LAIR, nova ? 'Nova' : 'Cooldown', danger ? tr`Nova: Ist zu Beginn von Magtheridons Zug noch ein Cube frei, trifft euch die Blast Nova (10 Feuerschaden an jedem Helden und Ally).`
        : nova ? tr('Nova: Alle Cubes sind gehalten, die Blast Nova bleibt aus.') : tr('Cooldown: Die Lair dreht am Ende von Magtheridons Zug auf Nova.'), { back: nova, cls: danger ? 'danger' : nova ? 'safe' : '' });
    add(MAG.CUBE, tr`${free} frei`, tr`${free} von 5 Manticron Cubes sind frei. Erschöpfe in deinem Zug einen Helden oder Ally, damit er einen hält.`, { cls: danger ? 'danger' : free ? '' : 'none' });
    add(MAG.BLOOD, '× ' + magBlood(G), tr`${magBlood(G)} Blood im Spiel: Magtheridon hat beim Angriff +${magBlood(G) * (bossP(G).hero.flipped ? 2 : 1)} ATK.`, { cls: magBlood(G) ? '' : 'none' });
    box.insertBefore(row, box.querySelector('.mana-badge'));
}
// Wer einen Cube hält, trägt ihn klein auf der Karte
if (typeof createCardDOM === 'function') {
    const _magCard0 = createCardDOM;
    window.createCardDOM = function (card, isField) {
        const w = _magCard0.apply(this, arguments);
        if (isField && card && card.uid && G && G.raid && G.raid.id === 'mag' && (G.raid.cubes || []).includes(card.uid)) {
            const c = document.createElement('div'); c.className = 'mag-cube-mark'; c.title = tr('Hält einen Manticron Cube, bis er wieder bereit wird'); w.appendChild(c);
        }
        return w;
    };
}
// render() um Kamera und Leiste ergänzen (render ist eine globale Funktion in ui.js)
if (typeof render === 'function') {
    const _raidRender0 = render;
    render = function () {
        try { raidCamFollow(); } catch (e) { console.error('Raid-Kamera', e); }
        const r = _raidRender0.apply(this, arguments);
        try { renderRaidStrip(); } catch (e) { console.error('Raid-Leiste', e); }
        try { raidMusicWatch(); } catch (e) { console.error('Raid-Musik', e); }
        return r;
    };
}
