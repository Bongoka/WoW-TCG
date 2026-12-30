// ============================================================================
// REGEL-ENGINE – World of Warcraft TCG (Heroes of Azeroth)
// Nach dem offiziellen Regelwerk:
//  * Zug: Ready-Step -> "Start of turn"-Effekte -> Draw-Step -> Aktionsphase
//         -> End-Phase ("end of turn"-Effekte, Instants) -> Wrap-up (Handlimit)
//  * Kette (Chain): gespielte Karten/Kräfte warten auf der Kette, beide Spieler
//    dürfen mit Instants antworten, Auflösung in umgekehrter Reihenfolge.
//  * Kampf: Angreifer erschöpft -> Fenster -> Protector-Schritt -> Fenster
//           -> Waffenschlag (Strike) -> Kampfschaden (gleichzeitig)
//  * Rüstung: beim Schaden am Helden darf man bereite Rüstung erschöpfen.
//  * Entscheidungen ("you may", Ziele, Auswahl) laufen über state.pending
//    (Mensch) bzw. über KI-Heuristiken (CPU / Simulation).
// Alle Daten im Zustand sind serialisierbar (structuredClone) – Fortsetzungen
// werden über Namen (FX[id].k[name] bzw. EK[name]) referenziert.
// ============================================================================

const MAX_HAND = 7;
let FX = (typeof FX_CARDS !== 'undefined') ? FX_CARDS : {};   // wird von cardfx.js gefüllt
const EK = {};                                                  // Engine-Fortsetzungen

// ---------------------------------------------------------------- Grundlagen
function isReal(s) { return !!s.real; }
function isHuman(s, pid) { return !!(s.humans && s.humans.includes(pid)); }
// Log: knapp, ohne "[Held]"-Präfix – die Zeile gehört einem Spieler (pid: wer handelt bzw. wessen Karte), die Oberfläche färbt danach
function L(s, msg, cls, pid) {
    if (!isReal(s)) return;
    const m = logStrip(s, msg, !pid), who = pid || s._logPid || s.activePlayer;
    if (m && typeof dlog === 'function') dlog(s, 'log', m, { pid: who });                 // Detail-Log (gamelog.js): enthält auch alle normalen Zeilen
    if (typeof addLog === 'function') { if (typeof DLOG !== 'undefined') DLOG.inL = true; try { addLog(m, cls || "", who); } finally { if (typeof DLOG !== 'undefined') DLOG.inL = false; } }
}
// Detail-Log (gamelog.js, nur Englisch): D(s, Kategorie, Text, {pid, hid, pub}) – nur echte Partien, nie in KI-Kopien
function D(s, cat, msg, o) { if (s.real && typeof dlog === 'function') dlog(s, cat, msg, o); }
// Kartentexte (ohne eigene pid) beginnen oft mit dem Heldennamen ("Thrall deckt auf: …"): Name weg, Rest groß
function logStrip(s, msg, lead) {
    for (const p of allPl(s)) {
        msg = msg.split(`[${p.hero.name}] `).join('');
        const pre = msg.match(/^\W*/u)[0], body = msg.slice(pre.length);
        if (lead && (body.startsWith(p.hero.name + ' ') || body.startsWith(p.hero.name + ': '))) {
            const rest = body.slice(p.hero.name.length).replace(/^:? /, '');
            if (/^\p{L}/u.test(rest)) msg = pre + rest;
        }
    }
    return msg.replace(/^(\W*)(\p{Ll})/u, (m, pre, ch) => pre + ch.toUpperCase());
}
const pidOf = (s, c) => (c && locate(s, c.uid) || {}).pid;
function fx(c) { return c && !c.noText ? (FX[c.id] || {}) : {}; }   // noText: Karte hat gerade keinen Text (Mindwipe, The Perfect Ally – agm.js)
// Roguelike: Aufgewertete Karten tragen im Spiel die ID der Originalkarte (c.id, damit alle Kartenregeln greifen)
// und merken sich die Aufwertung in c.rlUp (siehe makeCardInst). Im Deck steht dagegen die Aufwertungs-ID –
// wer eine Karte ins Deck zurücklegt, nimmt deckId(c), sonst ginge die Aufwertung verloren.
function deckId(c) { return (c && c.rlUp) || (c && c.id); }
function baseCardId(id) { const d = CARDS[id]; return (d && (d.upgradedFrom || d.reOf)) || id; }   // Deck-ID → ID der Originalkarte
// "from your collection" (CR-Glossar: Karten, die der Spieler besitzt): sonst alle Karten des Spiels;
// ein Roguelike-Gegner besitzt nur die Karten, die er mitbringt (seine Deckliste, s.rl.foeOwn)
function collectionOf(s, pid, ids) {
    if (s && s.rl && pid === 2 && Array.isArray(s.rl.foeOwn)) { const own = new Set(s.rl.foeOwn); return ids.filter(id => own.has(id)); }
    return ids;
}
function deckKey(str) { return /^\d+$/.test(str) ? +str : str; }                      // Deck-ID aus einem Auswahlwert (Zahl oder Aufwertungs-ID)
function newUid(p) { return (p || 'c_') + Math.random().toString(36).substr(2, 9); }
function turnPl(s) { return s.activePlayer; }
function sameTurn(s, t) { return t === s.turn; }

function partyOf(p) { return [p.hero, ...p.allies]; }
function alliesOf(p) { return p.allies.slice(); }                       // Totems zählen als Allies (CR 305.3a)
function facIs(c, f) { return !!c && (c.faction === f || (c.factions || []).includes(f)); }   // Allies beider Fraktionen (Set gladiator: "Alliance, Horde")
function isAllyCard(c) { return !!c && (c.type === 'Ally' || !!c.totem); }
function totemsOf(p) { return p.allies.filter(a => a.isTotem); }
function isChar(c) { return !!c && (c.type === 'Hero' || c.type === 'Ally' || c.isTotem || !!c.allyItem9 || !!c.agmBoss || !!c.nxWrap); }   // nxWrap: Web Wrap (Naxxramas) – Fähigkeit, die "like an ally" angegriffen und anvisiert wird; agmBoss: Raid Boss (A Common Enemy, agm.js) – weder Held noch Ally eines Spielers
function isAllyLike(c) { return !!c && (c.type === 'Ally' || c.isTotem || !!c.allyItem9); }   // "target ally": Totems zählen wie Allies

// Alle Karten im Spiel mit Controller
function inPlay(s) {
    const out = [];
    for (const p of allPl(s)) {
        out.push({ c: p.hero, pid: p.id, zone: 'hero' });
        p.allies.forEach(c => out.push({ c, pid: p.id, zone: 'party' }));
        p.hero.weapons.forEach(c => out.push({ c, pid: p.id, zone: 'equip' }));
        p.hero.armors.forEach(c => { if (!c.allyItem9) out.push({ c, pid: p.id, zone: 'equip' }); });   // Arcanite Dragonling (Set drums): als Ally schon in der Party
        (p.ongoing || []).forEach(c => out.push({ c, pid: p.id, zone: 'ongoing' }));
        if (p.strand) p.strand.forEach(c => out.push({ c, pid: p.id, zone: 'strand' }));   // Strand of the Ancients (strand.js)
    }
    return out;
}
function locate(s, uid) {
    if (!uid) return null;
    // Zuerst die Spielzonen beider Spieler (häufigster Fall, z. B. ctrlOf in hpOf/atkOf), dann Hand, Friedhof, Ressourcen
    for (const p of allPl(s)) {
        if (p.hero.uid === uid) return { c: p.hero, pid: p.id, zone: 'hero' };
        // Imp Mistress Noali (Set 6): verdeckte Ressourcen sind zugleich Imp-Allies in der Party – res trotzdem mitgeben
        // (Ziele "Ressource erschöpfen/bereit machen" lasen sonst locate(...).res und stürzten ab)
        let c = p.allies.find(x => x.uid === uid); if (c) return c.allyRes6 ? { c, pid: p.id, zone: 'party', res: p.resources.find(r => r.card.uid === uid) } : { c, pid: p.id, zone: 'party' };
        c = p.hero.weapons.find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'equip' };
        c = p.hero.armors.find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'equip' };
        c = (p.ongoing || []).find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'ongoing' };
        if (p.strand) { c = p.strand.find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'strand' }; }   // Strand of the Ancients (strand.js)
    }
    for (const p of allPl(s)) {
        let c = p.hand.find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'hand' };
        c = p.graveyard.find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'graveyard' };
        const r = p.resources.find(x => x.card && x.card.uid === uid); if (r) return { c: r.card, pid: p.id, zone: 'resource', res: r };
        c = (p.removed || []).find(x => x.uid === uid); if (c) return { c, pid: p.id, zone: 'removed' };   // aus dem Spiel entfernt (Blinky, Set 6)
    }
    for (const it of (s.chain || [])) if (it.card && it.card.uid === uid) return { c: it.card, pid: it.pl, zone: 'chain', it };
    return null;
}
function findCharacter(s, uid) { const l = locate(s, uid); return l ? l.c : null; }
function ctrlOf(s, c) {
    if (!c) return null;
    if (READ_SCOPE && READ_SCOPE.s === s) { const m = READ_SCOPE.ctrl; let v = m.get(c.uid); if (v === undefined) { const l = locate(s, c.uid); v = l ? l.pid : null; m.set(c.uid, v); } return v; }   // readScope: Zustand ändert sich nicht
    const l = locate(s, c.uid); return l ? l.pid : null;
}
function ctrlP(s, c) { const id = ctrlOf(s, c); return id ? getPlayer(s, id) : null; }
function isInPlayZone(z) { return z === 'hero' || z === 'party' || z === 'equip' || z === 'ongoing' || z === 'strand'; }
function inPlayById(s, pid, id) { const p = getPlayer(s, pid); return inPlay(s).filter(e => e.pid === pid && e.c.id === id && active(s, e.c)).map(e => e.c); }
function countCtrl(s, pid, id) { return inPlayById(s, pid, id).length; }
// Abenteuermodus: übernommene Ausrüstung, die ein Verbündeter trägt (Kartenfeld wearer = uid des Verbündeten). Für die Regeln der Ausrüstung
// ist der Träger "your hero" (Nutzer 24.12.2026), sonst gilt er nicht als Held. WEAR: Träger der Ausrüstung, deren Wirkung gerade läuft –
// heroOf (cardfx.js) liefert dann ihn. WEAR_CARRY: geht auf alle daraus entstehenden Schritte über (Schritt-Feld wear). s.advWear: es gibt Träger.
let WEAR = null, WEAR_CARRY = null;
const wearOf = (c, pid) => c && c.wearer ? { uid: c.wearer, pid } : null;
function wearRun(w, fn) { const a = WEAR, b = WEAR_CARRY; WEAR = WEAR_CARRY = w; try { return fn(); } finally { WEAR = a; WEAR_CARRY = b; } }
function wearHero(s, pid) {
    const c = findCharacter(s, WEAR.uid); if (!c) return null;
    for (const k of ['weapons', 'armors']) Object.defineProperty(c, k, { configurable: true, enumerable: false, get: () => getPlayer(s, pid).hero[k].filter(x => x.wearer === c.uid) });
    return c;
}
const wornBy = (x, c) => x.wearer ? x.wearer === c.uid : c.type === 'Hero';                // trägt Charakter c die Ausrüstung x (seines Spielers)?
const bearerOf = (s, p, x) => (x.wearer && findCharacter(s, x.wearer)) || p.hero;           // "your hero" der Ausrüstung x
// Anzahl der Ausrüstung id, die Charakter c trägt (Held: alles seines Spielers, was kein Verbündeter trägt)
function wornN(s, c, id) {
    const pid = c && (c.type === 'Hero' || s.advWear) ? ctrlOf(s, c) : null; if (!pid) return 0;
    if (!s.advWear) return countCtrl(s, pid, id);
    return inPlayById(s, pid, id).filter(x => c.type === 'Hero' ? !x.wearer : x.wearer === c.uid).length;
}
function anyCtrl(s, id) { return inPlay(s).filter(e => e.c.id === id && active(s, e.c)); }

// Polymorph: Ally verliert alle Kräfte. Weitere Quellen (Set 2/3): Karten mit "silence" (angehängt oder über
// counters.silenced), "loses and can't have powers this turn" (TM noPowers)
function polymorphed(s, c) {
    if (!c) return false;
    for (const p of allPl(s)) for (const o of p.ongoing) {
        if (o.id === 58 && o.attachedTo === c.uid) return true;
        const cd = CARDS[o.id]; if (cd && cd.silence && (o.attachedTo === c.uid || (o.counters && o.counters.silenced && o.counters.silenced.includes(c.uid)))) return true;
    }
    return false;
}
function regaliaFoe(s, c) { if (!allPl(s).some(p => p.hero.armors.length)) return false; const pid = ctrlOf(s, c); return allPl(s).some(p => p.id !== pid && p.hero.armors.some(a => a.id === 7209 && !metalmorphed(s, a) && !attachedTo(s, a.uid, 7040).length)); }   // Gladiator's Regalia (Set drums): "Opposing allies lose and can't have powers."
// Weitere "lose and can't have powers"-Quellen: (s, c) => true (dürfen active() nicht aufrufen)
const NO_POWERS = [];
function active(s, c) {
    if (READ_SCOPE && c && READ_SCOPE.s === s) { const m = READ_SCOPE.act; let v = m.get(c); if (v === undefined) { v = activeNow(s, c); m.set(c, v); } return v; }   // readScope: je Karte nur einmal
    return activeNow(s, c);
}
function activeNow(s, c) { if (!c) return true; if (c.dormant) return true; if (NO_POWERS.length && NO_POWERS.some(f => f(s, c))) return false; if (isAllyLike(c) && regaliaFoe(s, c)) return false; if (allPl(s).some(p => p.ongoing.length) && attachedTo(s, c.uid, 7040).length) return false; if (c.reputation && c.reputation !== 'Aldor' && repLocked(s)) return false; if (((c.tm && c.tm.length) || (s.pe && s.pe.length)) && hasTM(s, c, 'noPowers')) return false; if (metalmorphed(s, c)) return false; return !(isAllyLike(c) && polymorphed(s, c)); }   // Spell Suppression (Set drums): angehängte Karte verliert ihre Kräfte
// Metalmorph (Set 7): "Attached equipment loses and can't have powers and can't exhaust"
function metalmorphed(s, c) { return (c.type === 'Weapon' || c.type === 'Armor' || c.type === 'Item') && attachedTo(s, c.uid, 5064).length > 0; }
const CANT_EXHAUST = [];   // (s, c) => true ohne Karte im Spiel (Kungen the Thunderer, Ice Nova – Set wrathgate)
// "can't attack or exhaust unless its controller pays (N)" (Wyvern Sting, Living Roots; CR 600.3): (s, c) => N. Bezahlt wird beim Angreifen
// (atkTax), Schützen und bei eigenen [Activate]-/„Exhaust your hero“-Kräften; dort erschöpft exhaustPaid trotz Steuer. Sonst (Effekte,
// Erschöpfen als Kosten anderer Karten) zahlt der Controller nicht – die Karte gilt dann als "can't exhaust".
const EXHAUST_TAX = [];
let EX_PAID = null;
function exhaustTax(s, c) { let n = 0; for (const f of EXHAUST_TAX) n += f(s, c) || 0; return n; }
function exhaustPaid(s, c) { const o = EX_PAID; EX_PAID = c && c.uid; try { exhaust(s, c); } finally { EX_PAID = o; } }
function cantExhaust(s, c) { return metalmorphed(s, c) || (EXHAUST_TAX.length && EX_PAID !== c.uid && exhaustTax(s, c) > 0) || hasTM(s, c, 'cantExhaust') || (CANT_EXHAUST.length && CANT_EXHAUST.some(f => f(s, c))) || !!auraAny(s, 'cantExhaust', c); }   // Freeze (Set scourgewar): "can't attack or exhaust"
// MOD_GATE: (s, wirkende Karte, betroffene Karte) => false: Modifikator wirkt nicht (Naxxramas, Gothik-Regeln: Spectral/Unrelenting; Black Temple: Geister)
const MOD_GATE = [];
function gateOk(s, src, args) { const t = args.find(a => a && typeof a === 'object' && a.uid && a.id !== undefined); return !t || !MOD_GATE.some(f => f(s, src, t) === false); }
// Erschöpfen als Kosten unmöglich? (Steuer wie Wyvern Sting zählt nicht: sie wird mitbezahlt, exhaustPaid)
function cantPayExhaust(s, c) { const o = EX_PAID; EX_PAID = c && c.uid; try { return !!cantExhaust(s, c); } finally { EX_PAID = o; } }
function attachedTo(s, uid, id) {
    const out = [];
    for (const p of allPl(s)) for (const o of p.ongoing) if (o.attachedTo === uid && (id === undefined || o.id === id)) out.push(o);
    if (out.length && s.raid && (s.raid.gothik || s.raid.ghosts)) { const t = findCharacter(s, uid); return out.filter(o => gateOk(s, o, [t])); }
    return out;
}
// Ressourcen pro Zug (CR 412.1): eine, Natural Genesis (Set 6) erlaubt jedem Spieler je eine zusätzliche
const RES_FREE = [];   // (s, pid, Karte) => true: zählt nicht zum Ressourcen-Limit des Zuges ("Join the Explorers' League!", agm.js)
function resFree(s, pid, c) { return RES_FREE.length > 0 && RES_FREE.some(f => f(s, pid, c)); }
const RES_SWAP = [];    // (s, pid, Karte, offen) => null (normale Regel) | Text (nicht erlaubt) | Ressource, gegen die getauscht wird (Abenteuermodus: Gegner-Spieler)
const resSwap = (s, pid, c, up) => { for (const f of RES_SWAP) { const r = f(s, pid, c, up); if (r) return r; } return null; };
const RES_BLOCK = [];   // (s, pid) => true: Spieler darf keine Ressource legen
function resAllowance(s) { return 1 + allPl(s).reduce((n, p) => n + unattachedOngoing(p, 4026).length, 0) + auraSum(s, 'resAllow', s.activePlayer) + pes(s, s.activePlayer, 'resAllow').length + ((s.rl && typeof RL !== 'undefined' && RL.extraResourceAllowance) ? (RL.extraResourceAllowance(s) || 0) : 0); }   // Call of the Grove (Set scourgewar); RL: Leylinien-Ader
function unattachedOngoing(p, id) { return (p.ongoing || []).filter(o => !o.attachedTo && o.id === id); }
// Set drums: Helden-Form "this turn" (Oakenclaw, Maleo: PE heroForm) und Master Instinct (Karte hat diesen Zug Cat statt Bear Form: o.catTurn)
function heroFormOn(s, pid, form) { return pes(s, pid, 'heroForm').some(m => m.form === form && !m.ended); }
// Gestalten (Bear/Cat Form) werden beim Zuschlagen bzw. Spielen einer Fähigkeit nicht zerstört (Roguelike: Master Shapeshifter)
const FORM_KEEP = [];   // (s, pid) => true
function formKept(s, pid) { return FORM_KEEP.length > 0 && FORM_KEEP.some(f => f(s, pid)); }
function hasBearForm(s, pid) { return (getPlayer(s, pid).ongoing || []).some(o => CARDS[o.id] && CARDS[o.id].bearForm && o.catTurn !== s.turn) || heroFormOn(s, pid, 'bear'); }
function catForms(s, pid) { const p = getPlayer(s, pid); return (p.ongoing || []).filter(o => CARDS[o.id] && (CARDS[o.id].catForm || o.catTurn === s.turn) && active(s, o)).concat(heroFormOn(s, pid, 'cat') ? [p.hero] : []); }
function hasCatForm(s, pid) { return catForms(s, pid).length > 0; }
function hasForm(s, pid) { return (getPlayer(s, pid).ongoing || []).some(o => o.limitTags && o.limitTags.Form !== undefined); }
// Typ-Wörter eines Allies ("Demon", "Wisp", "Totem" …) und Waffen-/Rüstungsarten
function hasType(c, t) { return !!c && ((c.allyTypes && c.allyTypes.includes(t)) || (!!c.xTypes && c.xTypes.includes(t)) || (!!c.pxT && c.pxT.includes(t)) || c.race === t || c.petType === t || c.wsub === t || c.asub === t || (c.subtypes && c.subtypes.includes(t)) || (t === 'Totem' && !!c.totem) || (t === 'Pet' && !!c.isPet) || (!!c.tm && c.tm.some(m => m.k === 'addType' && m.t === t))); }   // addType: "becomes a Worgen this turn" (Rufus Claybourne, cardfx20.js; TMs verfallen zu Zugbeginn)

// ---------------------------------------------------------------- Dauereffekte (Set 2/3)
// FX[id].aura = { atk, hp, def, watk, kw, cost, strike, dmgOut, dmgIn, dmgDbl, prevent, heal, noPlay, atkBlock, atkTax }
// Jede Funktion bekommt (s, src, srcPid, …) – src ist die Karte im Spiel, die den Effekt erzeugt.
let AURA_IDS = null;
// Nur-Lese-Abschnitt (readScope): solange der Zustand nicht verändert wird – Tote suchen in stateBased, KI-Bewertung –,
// werden die Dauereffekt-Quellen und active() je Karte nur einmal berechnet. Ohne das prüfte jedes hpOf/atkOf/kwHas
// alle Karten neu; bei vielen Allies wuchs das quadratisch (Turnier-Decks mit vielen kleinen Allies: Sekunden pro Partie).
let READ_SCOPE = null;
function readScope(s, fn) {
    if (READ_SCOPE) return fn();
    READ_SCOPE = { s, aura: null, act: new Map(), ctrl: new Map() };
    try { return fn(); } finally { READ_SCOPE = null; }
}
function auraSrcs(s) {
    if (READ_SCOPE && READ_SCOPE.s === s) return READ_SCOPE.aura || (READ_SCOPE.aura = auraSrcsNow(s));
    return auraSrcsNow(s);
}
function auraSrcsNow(s) {
    if (!AURA_IDS) AURA_IDS = new Set([...Object.keys(FX).filter(id => FX[id] && FX[id].aura).map(Number), ...(typeof CU !== 'undefined' ? CU.auras() : [])]);   // CU: Baustein-Karten stehen nicht aufzählbar in FX
    const out = [];
    for (const p of allPl(s)) {
        if (AURA_IDS.has(p.hero.id) && (!p.hero.flipped || FX[p.hero.id].backAura) && active(s, p.hero)) out.push({ c: p.hero, pid: p.id });
        for (const c of p.allies) if (AURA_IDS.has(c.id) && active(s, c)) out.push({ c, pid: p.id });
        for (const c of p.allies) if (c.hes11 && AURA_IDS.has(c.hes11.id) && active(s, c) && hesrianaOk(s, c)) out.push({ c, pid: p.id, fx: c.hes11.id });   // Hesriana
        for (const c of p.allies) if (c.cookie19 && active(s, c)) for (const id of c.cookie19) if (AURA_IDS.has(id)) out.push({ c, pid: p.id, fx: id });   // "Captain" Cookie (Set dungeon treasure)
        for (const c of p.hero.weapons) if (AURA_IDS.has(c.id) && active(s, c)) out.push({ c, pid: p.id });
        for (const c of p.hero.armors) if (AURA_IDS.has(c.id) && active(s, c)) out.push({ c, pid: p.id });
        for (const c of p.hero.armors) if (c.cookie19 && active(s, c)) for (const id of c.cookie19) if (AURA_IDS.has(id)) out.push({ c, pid: p.id, fx: id });   // Bracers of Dark Thoughts (Set mists)
        for (const c of p.ongoing) if (AURA_IDS.has(c.id) && !c.isTotem && active(s, c)) out.push({ c, pid: p.id });
        for (const r of p.resources) if (r.faceUp && r.card && r.card.type === 'Location' && AURA_IDS.has(r.card.id) && active(s, r.card)) out.push({ c: r.card, pid: p.id });   // offene Locations
    }
    return out;
}
function auraSum(s, hook, ...args) { let v = 0; const tw = twinOn(s); for (const e of auraSrcs(s)) { const f = FX[e.fx || e.c.id].aura[hook]; if (f) { if (s.raid && (s.raid.gothik || s.raid.ghosts) && !gateOk(s, e.c, args)) continue; const x = (WEAR || e.c.wearer ? wearRun(wearOf(e.c, e.pid), () => f(s, e.c, e.pid, ...args)) : f(s, e.c, e.pid, ...args)) || 0; v += tw && e.c.id !== 7234 ? 2 * x : x; } } return v; }
function twinOn(s) { return allPl(s).some(p => p.hero.weapons.some(w => w.id === 7234)); }   // The Staff of Twin Worlds (Set drums): "Other cards in play have their printed text a second time."
function auraAny(s, hook, ...args) { for (const e of auraSrcs(s)) { const f = FX[e.fx || e.c.id].aura[hook]; if (f) { if (s.raid && (s.raid.gothik || s.raid.ghosts) && !gateOk(s, e.c, args)) continue; const r = WEAR || e.c.wearer ? wearRun(wearOf(e.c, e.pid), () => f(s, e.c, e.pid, ...args)) : f(s, e.c, e.pid, ...args); if (r) return r; } } return false; }
// Keyword (gedruckt, "this turn" oder durch Dauereffekt): protector, elusive, ferocity, stealth, untargetable,
// spellshield, longRange, cantAttack, cantProtect, indestructible, unprevCombat
// Gedruckte Keywords stehen in den Kartendaten (bzw. c.kw bei Tokens "with Ferocity" o. Ä.) – nicht in den
// Anzeige-Feldern c.protector/c.elusive/c.ferocity, die refreshDisplay jedes Mal neu berechnet.
function printedKw(c, k) { return !!c && ((c.kw && c.kw[k]) || (CARDS[c.id] && !!cdOf(c)[k]) || (!!c.cookie19 && c.cookie19.some(id => CARDS[id] && !!CARDS[id][k]))); }   // Cookie: Schlüsselwörter der entfernten Murlocs
const KW_GAIN = [];   // (s, c, k) => true: c hat das Schlüsselwort ohne Karte im Spiel (Detect Prey, Set worldbreaker)
const kwGain = (s, c, k) => KW_GAIN.length > 0 && KW_GAIN.some(f => f(s, c, k));
const KW_LOSE = [];   // (s, c, k) => true: c verliert Elusive/Stealth/Long-Range/Untargetable ohne Karte im Spiel (Flare, Set worldbreaker)
const kwLoseNow = (s, c, k) => !!auraAny(s, 'kwLose', c, k) || (KW_LOSE.length > 0 && KW_LOSE.some(f => f(s, c, k)));
const KW_LOST = [];   // (s, c) => true: Karte verliert alle Schlüsselwörter (Retainer Alashon, Set illidan)
function kwLostAll(s, c) { return KW_LOST.length > 0 && !!c && !c.dormant && KW_LOST.some(f => f(s, c)); }   // Dormant (Wailing Caverns): "can't lose powers"
function kwHas(s, c, k) {
    if (KW_LOST.length && kwLostAll(s, c) && !String(k).startsWith('cant')) return false;
    if (!c) return false;
    if ((k === 'elusive' || k === 'stealth' || k === 'longRange' || k === 'untargetable') && kwLoseNow(s, c, k)) return false;   // Thulthun, Marksman Boriz (Set 6): "lose and can't have …"
    // Ohne Kräfte: Verbote von außen (Deep Freeze, Cyclone: "can't attack/protect") gelten weiter, die eigene Aura der Karte ist nicht aktiv
    if (isAllyLike(c) && !active(s, c) && !(c.fd && k === 'protector')) return k.startsWith('cant') && (hasTM(s, c, k) || !!auraAny(s, 'kw', c, k) || kwGain(s, c, k));   // fd: verdeckt gespielt (Abenteuermodus, Hinterhalt) – nur Beschützer wirkt
    if (c.type !== 'Hero' && printedKw(c, k)) return true;
    if (c.hes11 && CARDS[c.hes11.id] && CARDS[c.hes11.id][k] && hesrianaOk(s, c)) return true;   // Hesriana: gedruckte Schlüsselwörter der entfernten Karte (CR 700.1)
    if (hasTM(s, c, k)) return true;
    return !!auraAny(s, 'kw', c, k) || kwGain(s, c, k);
}
// Ausgelöster Effekt, der beim nächsten PPP auf die Kette kommt (auch wenn die Quelle das Spiel verlassen hat)
function pushTrig(s, pid, srcId, steps, srcUid = null) {
    (s.waitTrig || (s.waitTrig = [])).push({ pid, src: srcUid, srcId, srcName: CARDS[srcId] ? CARDS[srcId].name : tr('Auslöser'), steps: [].concat(steps) });
}

// Temporäre Modifikatoren "this turn" / "this combat"
// Zusätzliche Wert-Änderungen ohne Karte im Spiel ("Opposing allies have -1 [Health] this turn", Set drums): (s, c, 'atk'|'hp', ctx) => Zahl
const STAT_MODS = [];
// +1 / +1-Zähler (Kind pp1): jeder Zähler gibt +1 ATK und +1 [Health] (General Husam, Vorgo, Faithseer Jasmina, Inner Peace im Set mists …)
STAT_MODS.push((s, c, st) => (st === 'atk' || st === 'hp') && c.counters && c.counters.pp1 > 0 ? c.counters.pp1 : 0);
// Werte festsetzen ("Each ally has ATK and [Health] equal to its cost, and can't gain or lose ATK or [Health]"): (s, c, kind) => Zahl | null; die neueste Quelle gilt
const STAT_SET = [];
function statSetOf(s, c, kind) { let best = null, t = -1; for (const f of STAT_SET) { const r = f(s, c, kind); if (r && r.t >= t) { best = r.v; t = r.t; } } return best; }
function addTM(c, m) { c.tm = c.tm || []; c.tm.push(m); }
// cond: Bedingung aus TM_COND (z. B. "while attacking", "while you control a Pet") – gilt nur, solange sie erfüllt ist
const TM_COND = { attacking: (s, c) => !!s.battle && s.battle.att === c.uid };
function tmLive(s, c, m) { return (m.turn === undefined || m.turn === s.turn) && (m.combat === undefined || (s.battle && s.battle.id === m.combat)) && (!m.cond || (TM_COND[m.cond] && TM_COND[m.cond](s, c, m))); }
function tms(s, c, k) { const own = (c && c.tm || []).filter(m => m.k === k && tmLive(s, c, m)); if (!c || !s || !s.pe || !s.pe.length) return own; const g = gtmOf(s, c, k); return g.length ? own.concat(g) : own; }
// Gruppen-Modifikatoren (CR 714.3e): "Allies you control have +1 ATK this turn" markiert keine Karten, sondern prüft fortlaufend, für wen er gilt –
// später gespielte Allies bekommen ihn auch, ein übernommener Ally verliert ihn. Gespeichert als Spieler-Effekt (s.pe, k 'gtm', sel = Auswahl).
const GTM_SEL = {
    allies: (s, c, pid, l) => l.zone === 'party' && l.pid === pid && isAllyLike(c),
    hordeAllies: (s, c, pid, l) => l.zone === 'party' && l.pid === pid && isHordeAlly(c),
    party: (s, c, pid, l) => (l.zone === 'party' || l.zone === 'hero') && l.pid === pid,
    foeAllies: (s, c, pid, l) => l.zone === 'party' && isFoePid(s, pid, l.pid) && isAllyLike(c),
    foeChars: (s, c, pid, l) => (l.zone === 'party' || l.zone === 'hero') && isFoePid(s, pid, l.pid),
    weapons: (s, c, pid, l) => l.zone === 'equip' && l.pid === pid && c.type === 'Weapon',
    rangedWeapons: (s, c, pid, l) => l.zone === 'equip' && l.pid === pid && c.type === 'Weapon' && c.slot === 'Ranged',
};
function addGTM(s, pid, sel, m) { addPE(s, pid, { k: 'gtm', sel, m: { turn: s.turn, ...m } }); }
function gtmOf(s, c, k) {
    let out = null, l;
    for (const e of s.pe) {
        if (e.k !== 'gtm' || e.m.k !== k || e.turn !== s.turn || !tmLive(s, c, e.m)) continue;
        if (l === undefined) l = locate(s, c.uid) || null;
        const f = GTM_SEL[e.sel]; if (l && f && f(s, c, e.pid, l)) (out = out || []).push(e.m);
    }
    return out || [];
}
function hasTM(s, c, k) { return tms(s, c, k).length > 0; }
function addPE(s, pid, m) { s.pe = s.pe || []; s.pe.push({ pid, turn: s.turn, ...m }); }   // Spieler-Effekte "this turn"
function pes(s, pid, k) { return (s.pe || []).filter(m => m.k === k && (pid === null || m.pid === pid) && (m.turn === s.turn || m.until === 'game' || (m.untilTurn && s.turn <= m.untilTurn))); }

// ---------------------------------------------------------------- Werte
function isHordeAlly(c) { return isAllyLike(c) && facIs(c, 'Horde'); }
function faceDownRes(p) { return p.resources.filter(r => !r.faceUp).length; }
// Locations (Set drums, CR 306): offen in der Ressourcenreihe – ihre Kräfte, Auslöser und Dauereffekte wirken dort.
// Verdeckte Ressourcen sind leer (CR 412.1b), zählen also nicht als Location.
function locsOf(p) { return p.resources.filter(r => r.faceUp && r.card && r.card.type === 'Location'); }
const LOC_ANY = [];   // (s, Spieler) => true: darf beliebig viele offene Locations haben (Magnificent Flying Carpet)
function locEntries(s) { const out = []; for (const p of allPl(s)) for (const r of locsOf(p)) out.push({ c: r.card, pid: p.id, zone: 'resource', res: r }); return out; }
function controlsLocation(s, pid) { return locsOf(getPlayer(s, pid)).length > 0; }
// Zähler hinzufügen; Locations mit Kapazität: höchstens so viele (CR 306.3)
// Würfeln (Würfel mit 6 Seiten): Ergebnis in a.roll an die Fortsetzung k. Eye of Magtheridon (Raid-Loot): "If 1 would be rolled on a die,
// you may change it to any value on that die instead." – want: { pid: Wunschwert der KI } (sonst bleibt die 1)
function rollD6(s, label, k, a, want = {}) {
    const r = 1 + Math.floor(Math.random() * 6);
    const eye = r === 1 ? allPl(s).find(p => p.hero.armors.some(e => e.id === 3210)) : null;
    if (eye) {
        const w = want[eye.id] || 1;
        ask(s, { pid: eye.id, prompt: tr`${label}: Eine 1 wurde gewürfelt – Eye of Magtheridon: Wert ändern?`, src: 'Eye of Magtheridon',
            opts: [1, 2, 3, 4, 5, 6].map(v => ({ label: String(v), v, ai: v === w ? 2 : v === 1 ? 1 : 0 })), k: 'E:rollSet', a: { k, a } });
        return;
    }
    q(s, { op: 'call', k, a: { ...a, roll: r } });
}
// Heldenkraft abgehandelt: 'heroFlipPowerDone', wenn es eine Flip-Kraft war (Umdrehen als Kosten oder als Wirkung)
EK.heroPowerDone = (s, a) => { const h = findCharacter(s, a.uid); if (h && h.type === 'Hero' && h.flipped && (a.flipPw || !a.was)) evt(s, 'heroFlipPowerDone', { pid: a.pid, uid: a.uid }); };
EK.rollSet = (s, a, v) =>q(s, { op: 'call', k: a.k, a: { ...a.a, roll: v } });
function addCounter(s, c, kind, n = 1) {
    if (!c || n <= 0) return 0;
    c.counters = { ...(c.counters || {}) };
    const cur = c.counters[kind] || 0, cap = c.type === 'Location' && c.capacity !== undefined ? c.capacity : Infinity;
    const add = Math.max(0, Math.min(n, cap - cur)); c.counters[kind] = cur + add;
    return add;
}
function removeCounter(s, c, kind, n = 1) { if (!c || !c.counters || !(c.counters[kind] > 0)) return 0; const k = Math.min(n, c.counters[kind]); c.counters = { ...c.counters, [kind]: c.counters[kind] - k }; return k; }

// "while attacking / while defending" ist ein Dauereffekt: Ohne ausdrückliche Angabe gilt der laufende Kampf
// (Heartseeker mit Backstab, Anzeige der Werte während des Kampfes …). Ausdrückliche Angaben (Kampfschaden,
// KI-Vorschau eines Angriffs) bleiben unverändert.
function combatCtx(s, uid, ctx) {
    if (ctx.attacking !== undefined || ctx.defending !== undefined || !s.battle) return ctx;
    if (s.battle.att === uid) return { ...ctx, attacking: true, target: findCharacter(s, s.battle.def) };
    if (isDefUid(s, uid)) return { ...ctx, defending: true };
    return ctx;
}
function atkOf(s, c, ctx = {}) {
    if (!c) return 0;
    ctx = combatCtx(s, c.uid, ctx);
    const pid = ctrlOf(s, c); if (!pid) return c.b ? c.b.atk || 0 : c.atk || 0;
    const p = getPlayer(s, pid), o = getOpponent(s, pid);
    const att = !!ctx.attacking, def = !!ctx.defending;
    let v = 0;
    if (att && s.advWear && c.type !== 'Hero') v += wornN(s, c, 307);
    tms(s, c, 'atk').forEach(m => { if (m.vs && !inCombatWith(s, c.uid, m.vs)) return; if (!m.when || (m.when === 'attacking' && att) || (m.when === 'defending' && def)) v += m.v; });
    if (att && ctx.target) tms(s, c, ctx.target.type === 'Hero' ? 'atkVsHero' : 'atkVsAlly').forEach(m => v += m.v);   // Bloodlust / Heroism
    attachedTo(s, c.uid, 62).forEach(() => { if (att) v += 1; });                       // Blessing of Might
    if (c.type === 'Hero') {
        if (att) {
            v += wornN(s, c, 307);                                                  // Masons Fraternity Ring
            if (hasBearForm(s, pid) || hasCatForm(s, pid)) v += 2 * unattachedOngoing(p, 29).length; // Predatory Strikes
            v += catForms(s, pid).length;                                                 // Cat Form: +1 ATK while attacking (je Instanz)
        }
        v += auraSum(s, 'atk', c, ctx);
        for (const f of STAT_MODS) v += f(s, c, 'atk', ctx) || 0;
        if (ctx.weapon) v += weaponAtk(s, ctx.weapon, ctx);
        v = Math.max(0, v); for (const f of HERO_ATK_MULT) v *= f(s, c, ctx) || 1;
        return v;
    }
    // Ally
    const b = c.b ? c.b.atk || 0 : c.atk || 0;
    v += b;
    v += auraSum(s, 'atk', c, ctx);                                                       // Dauereffekte (Set 2/3)
    for (const f of STAT_MODS) v += f(s, c, 'atk', ctx) || 0;                       // Spieler-Effekte "this turn" (Set drums)
    if (!active(s, c)) return Math.max(0, v);
    v += 2 * attachedTo(s, c.uid, 24).length;                                             // Mark of the Wild
    v += unattachedOngoing(p, 135).length;                                                // Battle Shout
    v -= unattachedOngoing(o, 140).length;                                                // Demoralizing Shout
    if (c.isPet) v += 2 * unattachedOngoing(p, 40).length;                                // Master of the Hunt
    if (isHordeAlly(c)) v += 3 * alliesOf(p).filter(a => a.id === 267 && a !== c && active(s, a)).length; // Thrall
    if (c.id === 219) v += alliesOf(p).length;                                            // Tracker Gallen
    if (c.id === 230 || c.id === 273) v += c.damage || 0;                                 // Mal'wani / Ya'mon
    if (c.id === 189 && alliesOf(p).length >= 4) v += 2;                                  // Kailis
    if (c.id === 241 && alliesOf(p).length === 1) v += 3;                                 // Halnar
    if (c.id === 254) v += alliesOf(p).filter(a => a.id === 254 && a !== c).length;       // Orgrimmar Grunts
    if (c.id === 261) v += faceDownRes(p);                                                // Tewa
    if (att) {
        v += alliesOf(p).filter(a => a.id === 274 && active(s, a)).length;               // Zorm Stonefury
        pes(s, pid, 'rayder').forEach(m => v += m.v);                                     // Rayder
        if (isHordeAlly(c)) pes(s, pid, 'forTheHorde').forEach(m => v += m.v);            // For the Horde!
        if (ctx.target) v += (p.ongoing || []).filter(o => o.id === 39 && o.attachedTo === ctx.target.uid).length; // Marked for Death
        if (c.id === 226 && ctx.target && ctx.target.exhausted) v += 3;                   // Bala Silentblade
    }
    if (STAT_SET.length && isAllyLike(c)) { const o = statSetOf(s, c, 'atk'); if (o !== null) return o; }
    v = Math.max(0, v);
    for (const f of ATK_MULT) v *= f(s, c, ctx) || 1;                                     // "double the ATK of target ally" (Set Betrayal) – nach allen +N
    return v;
}
const ATK_MULT = [];   // (s, Ally, ctx) => Faktor (2 = verdoppeln)
const HERO_ATK_MULT = [];   // (s, Held, ctx) => Faktor, nach allen +N (Dread Force, raid_cot.js: "double his ATK this turn")
// Mehrere Verteidiger (Uberserc, Shandris Feathermoon, High Warlord Gorebelly: "can attack two / any number of opposing heroes and/or
// allies at the same time. (This ally deals combat damage to each defender, and each defender deals combat damage back to this ally.)"):
// b.defs = [{ id, def, orig, dpid, … }] nur bei solchen Kämpfen; b.def & Co. zeigen auf den gerade behandelten Verteidiger (Fokus b.fi).
// Schützen (CR 602.2b: "Only one character per proposed defender can protect"), Zurückschlagen und Kampfschaden laufen je Verteidiger.
const DEF_KEYS = ['def', 'orig', 'dpid', 'strikeD', 'strikeD2', 'protectedBy', 'protecting'];
function defSave(b) { const cur = b.defs && b.defs[b.fi]; if (!cur) return; DEF_KEYS.forEach(k => { cur[k] = b[k] === undefined ? null : b[k]; }); cur.moreD = ((b.strikeMore || {}).D || []).slice(); }
function defLoad(b, i) { const n = b.defs[i]; DEF_KEYS.forEach(k => { b[k] = n[k] === undefined ? null : n[k]; }); if (b.strikeMore || (n.moreD || []).length) (b.strikeMore = b.strikeMore || { A: [], D: [] }).D = (n.moreD || []).slice(); b.fi = i; }
function defFocusId(s, id) { const b = s.battle; if (!b || !b.defs) return; defSave(b); const i = b.defs.findIndex(d => d.id === id); if (i >= 0) defLoad(b, i); }
function defUids(s) { const b = s.battle; if (!b) return []; return b.defs ? b.defs.map((d, i) => i === b.fi ? b.def : d.def) : [b.def]; }
function isDefUid(s, u) { const b = s.battle; return !!b && (b.def === u || (!!b.defs && defUids(s).includes(u))); }
// Wie viele Verteidiger ein Angreifer gleichzeitig angreifen darf (FX.multiAtk, TM 'multiAtk' "this turn")
function multiAtkOf(s, c) { if (!c) return 1; let n = 1; const f = FX[c.id]; if (f && f.multiAtk && active(s, c)) n = Math.max(n, f.multiAtk); tms(s, c, 'multiAtk').forEach(m => { n = Math.max(n, m.n || 1); }); return n; }
function inCombatWith(s, a, b) { const t = s.battle; return !!t && ((t.att === a && isDefUid(s, b)) || (t.att === b && isDefUid(s, a))); }
function inCombat(s, uid) { const t = s.battle; return !!t && (t.att === uid || isDefUid(s, uid)); }

const WATK_MODS = [];   // (s, Waffe, ctx) => +N ATK
const WATK_MULT = [];   // (s, Waffe, ctx) => Faktor (2 = verdoppeln), nach allen +N
function weaponAtk(s, w, ctx = {}) {
    const pid = ctrlOf(s, w); const p = pid ? getPlayer(s, pid) : null;
    if (p) ctx = combatCtx(s, w.wearer || p.hero.uid, ctx);                                           // Waffe greift mit ihrem Helden an
    let v = w.b ? w.b.atk || 0 : w.atk || 0;
    { const st = tms(s, w, 'watkSet'); if (st.length) v = st[st.length - 1].v; }            // Transfigure (Set drums): "ATK becomes equal to its [Strike] this turn"
    tms(s, w, 'atk').forEach(m => v += m.v);
    if (p) {
        pes(s, pid, 'heroicStrike').forEach(m => v += m.v);                               // Heroic Strike
        if (w.slot === 'Ranged') pes(s, pid, 'elendril').forEach(m => v += m.v);           // Elendril
        v += 2 * countCtrl(s, pid, 283);                                                  // Deathdealer Breastplate
        v += countCtrl(s, pid, 288);                                                      // Eye of Rend
        v += countCtrl(s, pid, 300);                                                      // Stronghold Gauntlets
    }
    v += 2 * attachedTo(s, w.uid, 115).length;                                            // Rockbiter Weapon
    if (w.id === 318) v += (w.counters && w.counters.strength) || 0;                      // Destiny
    v += (w.counters && w.counters.atk1) || 0;                                            // +1 ATK-Zähler (Core Hound Tooth, Obsidian Edged Blade)
    if (ctx.attacking && ctx.target) {
        if (w.id === 315 && ctx.target.exhausted) v += 2;                                 // Barman Shanker
        if (w.id === 326 && ctx.target.dmgTurn === s.turn) v += 2;                        // Heartseeker
    }
    v += auraSum(s, 'watk', w, ctx);
    for (const f of WATK_MODS) v += f(s, w, ctx) || 0;                                    // Spieler-Effekte "this turn" (Fel Flame: "[Fire] cards you control have +1 ATK")
    for (const f of WATK_MULT) v *= f(s, w, ctx) || 1;                                    // "Double the ATK of this and other weapons you control" (Maimgor's Bite, Set Crown) – je Verdopplung ×2 (CR 716.1e)
    if (tms(s, w, 'infinite').length) return 999;                                         // Reaver of the Infinites: +∞ ATK
    return Math.max(0, v);
}

function hpOf(s, c) {
    if (!c) return 0;
    const pid = ctrlOf(s, c);
    const base = c.b ? c.b.hp : c.hp;
    let v = base || 0;
    v += 5 * attachedTo(s, c.uid, 83).length;                                             // Power Word: Fortitude
    if (!pid) return v;
    const p = getPlayer(s, pid);
    if (s.advWear && c.type !== 'Hero') v += 5 * wornN(s, c, 308);
    if (c.type === 'Hero') {
        if (STAT_SET.length) { const o = statSetOf(s, c, 'heroHp'); if (o !== null) v = o; }   // "your hero has 100 [Health]" (Divinity, Set Ancients) – Grundwert setzen, Boni danach
        v += 5 * wornN(s, c, 308);                                                  // Myrmidon's Signet
        v += 20 * unattachedOngoing(p, 143).length;                                       // Last Stand
        v += 10 * attachedTo(s, c.uid, 167).length;                                       // Rise to the Challenge
        v += auraSum(s, 'hp', c);
        for (const f of STAT_MODS) v += f(s, c, 'hp') || 0;
        tms(s, c, 'hp').forEach(m => v += m.v);                                           // "Target hero … has -X [Health] this turn" (Marlowe, Nutzer 11.12.2026)
        return v;
    }
    v += auraSum(s, 'hp', c);                                                             // Dauereffekte (Set 2/3)
    for (const f of STAT_MODS) v += f(s, c, 'hp') || 0;
    tms(s, c, 'hp').forEach(m => v += m.v);                                               // "+X / +Y this turn"
    if (!active(s, c)) return v;
    v += 2 * attachedTo(s, c.uid, 24).length;                                             // Mark of the Wild
    if (c.isPet) v += 2 * unattachedOngoing(p, 40).length;                                // Master of the Hunt
    if (isHordeAlly(c)) v += 3 * alliesOf(p).filter(a => a.id === 267 && a !== c && active(s, a)).length; // Thrall
    v += alliesOf(p).filter(a => a.id === 210 && a !== c && active(s, a)).length;        // Nerra Lifeboon
    v -= alliesOf(p).filter(a => a.id === 256 && a !== c && active(s, a)).length;        // Pugg
    if (c.id === 188) v += alliesOf(p).filter(a => a.id === 188 && a !== c).length;       // Ironforge Guards
    if (c.id === 189 && alliesOf(p).length >= 4) v += 2;                                  // Kailis
    if (c.id === 241 && alliesOf(p).length === 1) v += 3;                                 // Halnar
    if (c.id === 261) v += faceDownRes(p);                                                // Tewa
    if (STAT_SET.length) { const o = statSetOf(s, c, 'hp'); if (o !== null) v = o; }     // Marundal / Windstriker Larun (Set honor)
    for (const f of HP_MULT) v *= f(s, c) || 1;                                           // "Double the [Health] of all friendly allies" (Power Word: Bravery, Reign) – nach allen +N
    return v;
}
const HP_MULT = [];   // (s, Ally) => Faktor (2 = verdoppeln)
const DEF_MODS = [];   // (s, Rüstung) => +N [DEF] ohne Karte im Spiel (Naxxramas: The Military Quarter)
const DEF_MULT = [];   // (s, Rüstung) => Faktor (2 = verdoppeln), nach allen +N
function defOf(s, a) {
    let v = a.b ? a.b.def || 0 : a.def || 0;
    const pid = ctrlOf(s, a);
    if (pid && a.type === 'Armor' && hasBearForm(s, pid)) v += unattachedOngoing(getPlayer(s, pid), 26).length; // Natural Defenses
    if (a.id === 302) v += (a.counters && a.counters.bone) || 0;                         // Wall of the Dead
    v += (a.counters && a.counters.def) || 0;                                             // +1 [DEF]-Zähler (Greatsword of Forlorn Visions)
    tms(s, a, 'def').forEach(m => v += m.v);
    if (pid) v += auraSum(s, 'def', a);
    for (const f of DEF_MODS) v += f(s, a) || 0;
    for (const f of DEF_MULT) v *= f(s, a) || 1;                                          // "double the [DEF] of armor you control" (Helm of Blazing Glory, Set Tomb)
    return Math.max(0, v);
}
function getEffectiveMaxHp(s, c) { return hpOf(s, c); }
const HAND_SIZE_MODS = [];   // (s, p) => zusätzliche maximale Handgröße (Roguelike-Artefakte)
function maxHandSize(s, p) { let n = MAX_HAND + 3 * attachedTo(s, p.hero.uid, 47).length + auraSum(s, 'handSize', p.id); for (const f of HAND_SIZE_MODS) n += f(s, p) || 0; return Math.max(0, n); }   // Jin'do's Bag of Whammies (Set 2), CR 415.4b

// ---------------------------------------------------------------- Schlüsselwörter
function hasProtector(s, c) {
    if (KW_LOST.length && kwLostAll(s, c)) return false;
    const pid = ctrlOf(s, c); if (!pid) return false;
    const p = getPlayer(s, pid);
    if (c.type === 'Hero') {
        if (hasBearForm(s, pid)) return true;
        if ([72, 139, 148, 115].some(id => (p.ongoing || []).some(o => o.id === id))) return true; // Sacred Duty, Def. Stance, Stalwart, Rockbiter
        if (p.graveyard.some(g => g.id === 11232)) return true;                           // Blade of the Empty Void (Set scourgewar): im Friedhof
        if (wornN(s, c, 285) > 0) return true;                                      // Draconian Deflector
        if (alliesOf(p).some(a => a.id === 220 && active(s, a))) return true;             // Treesong
        if (hasTM(s, c, 'protector')) return true;                                        // Warrax
        return (!!auraAny(s, 'kw', c, 'protector') || kwGain(s, c, 'protector'));
    }
    if (!active(s, c) && !c.fd) return false;
    if (s.advWear && wornN(s, c, 285) > 0) return true;
    if (printedKw(c, 'protector')) return true;
    if (attachedTo(s, c.uid, 161).length) return true;                                    // Guard Duty
    if (hasTM(s, c, 'protector')) return true;                                            // On Your Feet
    if (c.race === 'Dwarf' && alliesOf(p).some(a => a.id === 191 && active(s, a))) return true; // King Magni
    return (!!auraAny(s, 'kw', c, 'protector') || kwGain(s, c, 'protector'));
}
function hasElusive(s, c) {
    if (KW_LOST.length && kwLostAll(s, c)) return false;
    const pid = ctrlOf(s, c); if (!pid) return false;
    if (kwLoseNow(s, c, 'elusive')) return false;                                          // Thulthun (Set 6), Flare (Set worldbreaker)
    const p = getPlayer(s, pid);
    if (c.type === 'Hero') return alliesOf(p).some(a => a.id === 215 && active(s, a)) || hasTM(s, c, 'elusive') || (!!auraAny(s, 'kw', c, 'elusive') || kwGain(s, c, 'elusive')); // Sentry Gwynn
    if (!active(s, c)) return hasTM(s, c, 'elusive') || (!!auraAny(s, 'kw', c, 'elusive') || kwGain(s, c, 'elusive'));
    if (printedKw(c, 'elusive')) return true;
    if (hasTM(s, c, 'elusive')) return true;                                              // Sneak
    if (allPl(s).flatMap(p => p.ongoing).some(o => o.id === 151 && !o.attachedTo)) return true; // From the Shadows
    if (c.id === 280 && facIs(p, 'Alliance')) return true;                            // Hippogryph
    return (!!auraAny(s, 'kw', c, 'elusive') || kwGain(s, c, 'elusive'));
}
function hasFerocity(s, c) {
    if (KW_LOST.length && kwLostAll(s, c)) return false;
    const pid = ctrlOf(s, c); if (!pid || !isAllyLike(c)) return false;
    const p = getPlayer(s, pid);
    if (!active(s, c)) return hasTM(s, c, 'ferocity') || (!!auraAny(s, 'kw', c, 'ferocity') || kwGain(s, c, 'ferocity'));
    if (printedKw(c, 'ferocity')) return true;
    if (hasTM(s, c, 'ferocity')) return true;                                             // Into the Fray / Leeroy
    if (allPl(s).flatMap(p => p.ongoing).some(o => o.id === 154 && !o.attachedTo)) return true; // Lust for Battle
    if (c.race === 'Orc' && alliesOf(p).some(a => a.id === 268 && active(s, a))) return true; // Goretooth
    if (c.id === 280 && facIs(p, 'Horde')) return true;                               // Hippogryph
    return (!!auraAny(s, 'kw', c, 'ferocity') || kwGain(s, c, 'ferocity'));
}
// Stealth (602.2a): Held über Fähigkeiten / Dauereffekte, Allies gedruckt oder "this turn"
function hasStealth(s, c) {
    if (KW_LOST.length && kwLostAll(s, c)) return false;
    if (!c) return false;
    const pid = ctrlOf(s, c); if (!pid) return false;
    if (c.type === 'Hero') {
        if (kwLoseNow(s, c, 'stealth')) return false;                                    // Faerie Fire, Flare (Set worldbreaker)
        const p = getPlayer(s, pid);
        if ((p.ongoing || []).some(o => (o.id === 103 || o.id === 104) && !o.attachedTo)) return true;
        return hasTM(s, c, 'stealth') || (!!auraAny(s, 'kw', c, 'stealth') || kwGain(s, c, 'stealth'));
    }
    return kwHas(s, c, 'stealth');
}
// Long-Range: "While this character is attacking, defenders can't deal combat damage."
function hasLongRange(s, c) { return kwHas(s, c, 'longRange'); }
// "can't be targeted by opponents" (Spellshield) bzw. "can't be targeted" (Untargetable) – nur im Spiel
const UNTARGET_OK = [];   // (s, c, byPid, Karte, deren Ziele bestimmt werden) => true: darf trotz Untargetable gewählt werden
const UNTARGET_BY = [];   // (s, c, byPid, Karte, deren Ziele bestimmt werden) => true: darf nicht gewählt werden (Roguelike S02: Ruuzlu)
function untargetableBy(s, c, byPid) {
    const pid = ctrlOf(s, c); if (!pid) return false;
    const l = locate(s, c.uid); if (!l || !isInPlayZone(l.zone)) return false;
    if (UNTARGET_OK.length && UNTARGET_OK.some(f => f(s, c, byPid, typeof _tgtCard !== 'undefined' ? _tgtCard : null))) return false;
    if (UNTARGET_BY.length && UNTARGET_BY.some(f => f(s, c, byPid, typeof _tgtCard !== 'undefined' ? _tgtCard : null))) return true;
    if (kwHas(s, c, 'untargetable')) return true;                                         // Untargetable (alle Spieler)
    if (isInvincible(s, c)) return true;                                                  // Invincible (CR Glossar): "can't … be targeted"
    if (pid === byPid || (s.pids && byPid && !isFoePid(s, pid, byPid))) return false;     // die folgenden gelten nur gegen Gegner (Mitspieler im Raid nicht)
    if (hasTM(s, c, 'spellshield')) return true;                                          // Divine Shield / Veil of Night
    if (c.type === 'Weapon' && countCtrl(s, pid, 300) > 0) return true;                   // Stronghold Gauntlets
    if (kwHas(s, c, 'spellshield')) return true;
    return false;
}
// Spieler hat Fang-/Grint-Sperre?
function cantPlayCards(s, pid) { return pes(s, pid, 'fangLock').length > 0; }
// Weitere Spiel-Sperren (Set 2/3): Dauereffekte (FX.aura.noPlay) und Spieler-Effekte "this turn"
const PLAY_BLOCK14 = [];   // (s, pid, card) => Grund oder null
function playBlocked(s, pid, card) {
    if (card.type === 'Ability' && pes(s, pid, 'noAbilities').length) return tr('Du kannst in diesem Zug keine Fähigkeiten spielen');
    if (pes(s, pid, 'noCards').length) return tr('Du kannst in diesem Zug keine Karten spielen');
    if (isAllyCard(card) && pes(s, pid, 'noAllies11').length) return tr('Du kannst in diesem Zug keine Allies spielen');   // Pin (Set honor)
    if (pes(s, pid, 'banName').some(m => m.name === card.name)) return tr`${card.name} wurde benannt und kann in diesem Zug nicht gespielt werden`;   // Jin'do's Evil Eye
    for (const f of PLAY_BLOCK14) { const r = f(s, pid, card); if (r) return r; }                // Paralyze (Set icecrown)
    const r = auraAny(s, 'noPlay', pid, card);
    return r || null;
}
const STRIKE_BLOCK = [];   // (s, pid) => true: Spieler kann jetzt nicht mit Waffen zuschlagen (Dungeon: Cookie's Stirring Stick nur beim ersten Angriff)
function cantStrike(s, pid) {
    if (STRIKE_BLOCK.some(f => f(s, pid))) return true;
    if (pes(s, pid, 'fangLock').length) return true;
    const o = getOpponent(s, pid);
    if (s.activePlayer === o.id && alliesOf(o).some(a => a.id === 186 && active(s, a))) return true; // Grint Sundershot
    if (alliesOf(o).some(a => a.id === 6141 && active(s, a))) return true;                // Talian Bladebender (Set illidan): "Opponents can't strike with weapons."
    return false;
}
const CANT_DRAW = [];   // (s, pid) => true: Spieler kann keine Karten ziehen, ohne Karte in einer Aura-Zone (Black Temple: Event 19)
function cantDraw(s, pid) {
    if (pid !== undefined && CANT_DRAW.some(f => f(s, pid))) return true;
    if (pes(s, null, 'noDraw').length > 0) return true;
    // "Opponents can't draw cards this turn" (Morganis Blackvein)
    if (pid !== undefined && auraAny(s, 'noDraw', pid)) return true;                        // The Oathkeeper (Set drums)
    return pid !== undefined && pes(s, null, 'noDrawOpp').some(m => m.pid !== pid);
}

// ---------------------------------------------------------------- Zustands-Helfer
function exhaust(s, c) {
    if (!c || c.exhausted) return;
    if (cantExhaust(s, c)) return;                                                          // auch Overpower (Set honor): Aura cantExhaust
    if (s.resolvingPl && hasTM(s, c, 'noExhaustOpp') && s.resolvingPl !== ctrlOf(s, c)) return;   // Nerves of Steel (Set drums): "Opposing cards and effects can't exhaust it"
    c.exhausted = true;
    if (c.id === 201 && active(s, c) && ctrlOf(s, c)) trig(s, { k: 'grayson', a: { uid: c.uid } });   // Lord Grayson
    const pid = ctrlOf(s, c); if (pid) evt(s, 'exhausted', { uid: c.uid, pid });           // "When … exhausts" (Set 2/3)
    // Sentinel (CR Glossar): "When this card exhausts for the first time each turn, ready it." – ausgelöste Kraft (Set Tomb)
    if (pid && c.sentinelTurn !== s.turn && kwHas(s, c, 'sentinel')) { c.sentinelTurn = s.turn; pushTrig(s, pid, c.id, [{ op: 'call', k: 'E:readyUids', a: { uids: [c.uid] } }], c.uid); }
}
// Bereitmachen verhindern ohne Karte im Spiel (Sacred Moment, Set gladiator: "Cards in play can't ready until after your next turn")
const READY_BLOCK = [];
function readyCard(s, c) { if (c && c.exhausted) { if (READY_BLOCK.some(f => f(s, c))) return; c.exhausted = false; evt(s, 'readied', { uid: c.uid }); } }
// Anzeige-Ereignisse für die Oberfläche (Schadenszahlen, Tod) – nur in echten Partien, ohne Einfluss auf die Regeln
function fxEvent(s, e) { if (isReal(s)) (s.fxq || (s.fxq = [])).push(e); }
// Roguelike (Nutzer 27.12.2026): bei diesen Karten entfällt die Fraktionsbedingung gegen Gegner – dort steht nicht Horde gegen Allianz
// (S01: nur Ork-Horde). Nazgrel, Danath Trollbane, Medallion of the Alliance/Horde, Electrified Dagger, Glacial Blade.
// Dazu Gurubashi Dwarf Destroyer ohne Volksbedingung (zerstört jeden Ally). Auf der Karte steht ein Hinweis (renderer.js, rlNoFacText).
const RL_NOFAC = new Map([[4147, 'fac'], [4196, 'fac'], [7219, 'fac'], [7220, 'fac'], [7237, 'fac'], [7238, 'fac'], [1274, 'race'],
    [10102, 'fac'], [10133, 'fac'], [10183, 'fac'], [10186, 'fac'],   // Fields of Honor: Illiyana Moonblaze, Kelm Hargunth, Crackling/Whiteout Staff
    [25164, 'fac'], [25137, 'fac'], [25142, 'fac'], [25146, 'fac'], [20157, 'fac'],   // Anomalien: Wildhammer Gryphon, Enslaved Red Dragon, Frostwolf, Highland Lion, Obsidian Enforcer
    // Neruber der Anomalie ohne Ruf-Bedingung (CR 100.2d; RL.repOf, roguelike_data.js) – Nutzer 27.12.2026
    [11201, 'rep'], [11202, 'rep'], [11203, 'rep'], [11204, 'rep'], [11205, 'rep'], [11206, 'rep'], [11209, 'rep'], [12166, 'rep'], [13162, 'rep'], [13163, 'rep'],
    [11239, 'rep'], [11249, 'rep'], [13207, 'rep']]);   // Life-Staff of the Web Lair, Death to the Traitor King, All Things in Good Time (Neruber-Anomalie)
const rlNoFacText = id => ({ race: 'Roguelike: Die Volksbedingung entfällt.', rep: 'Roguelike: Die Ruf-Bedingung entfällt.' })[RL_NOFAC.get(id)] || 'Roguelike: Die Fraktionsbedingung entfällt.';
const rlNoFac = (s, id) => !!(s && s.rl && RL_NOFAC.has(id));
const rlUi = () => typeof G !== 'undefined' && !!(G && G.rl);   // Anzeige (Kraft-Beschriftungen): laufende Roguelike-Partie
// Aufgedeckte Karten zeigen (ui.js revealFx): "reveal" macht Karten für alle Spieler öffentlich, ebenso das offene Entfernen aus dem
// Spiel (CR 415.7a/b). Nur für Karten aus verborgenen Zonen (Deck, Hand) – nie für bloß angesehene ("look at") oder verdeckt entfernte.
// cards: Karten-ids oder -Instanzen; pid: Besitzer (dort fliegen sie her); kind: 'reveal' | 'removed' | 'hand' (Hand aufgedeckt);
// o.to: wohin danach ('hand', 'deck', sonst die Ablage); o.skip: Spieler, der sie ohnehin im Auswahlfenster sieht (keine zweite Anzeige)
function fxReveal(s, pid, cards, src, kind = 'reveal', o = {}) {
    if (!isReal(s)) return;
    const ids = [].concat(cards || []).map(c => c && typeof c === 'object' ? c.id : c).filter(id => CARDS[id]);
    if (ids.length) fxEvent(s, { t: 'reveal', ids, pid, src, kind, to: o.to || null, skip: o.skip || null });
}
// Wert je Karte für den Siegbildschirm (nur echte Partien): Schaden, Heilung, besiegte gegnerische Allies.
// Schaden/Heilung "durch den Helden" aus einer gerade aufgelösten Fähigkeit zählt für diese Fähigkeit,
// Kampfschaden mit Waffe für die Waffe.
function valueCredit(s, srcUid, combat, weaponUid) {
    if (combat && weaponUid) return weaponUid;
    const src = srcUid ? findCharacter(s, srcUid) : null;
    if (src && src.type === 'Hero' && !combat && s.lastCard) {
        const lc = findCharacter(s, s.lastCard);
        if (lc && ctrlOf(s, lc) === ctrlOf(s, src)) return s.lastCard;
    }
    return srcUid || null;
}
function addValue(s, uid, kind, n, val = n, victimPid = null) {
    if (!isReal(s) || !uid || !(n > 0)) return;
    const c = findCharacter(s, uid); if (!c) return;
    const pid = ctrlOf(s, c);
    if (victimPid && victimPid === pid) return;
    const v = (s.vals || (s.vals = {}))[uid] || (s.vals[uid] = { uid, id: c.id, name: c.name, pid, dmg: 0, heal: 0, kills: 0, v: 0 });
    v[kind] += n; v.v += val;
    if (kind === 'kills') msAdd(s, pid, 'kills', n);
}
// Spiel-Statistik je Spieler für den Ergebnisbildschirm mit mehr als zwei Spielern (matchresult.js) – nur echte Partien,
// ohne Wirkung auf die Regeln. s.mstats[Spieler-ID] = { dmg, heal, drawn, … }; Höchstwerte als { n, … }.
let MS_NODRAW = false;   // Starthand und Mulligan zählen nicht als gezogene Karten
function ms(s, pid) { if (!isReal(s) || !pid) return null; const m = s.mstats || (s.mstats = {}); return m[pid] || (m[pid] = {}); }
function msAdd(s, pid, k, n = 1) { const m = ms(s, pid); if (m && n > 0) m[k] = (m[k] || 0) + n; }
function msMax(s, pid, k, n, extra) { const m = ms(s, pid); if (m && n > ((m[k] || {}).n || 0)) m[k] = { n, ...(extra || {}) }; }
function msDmg(s, st, t, tpid, amt) {
    if (!isReal(s)) return;
    const src = st.src ? findCharacter(s, st.src) : null, sp = src ? ctrlOf(s, src) : st.sp;
    if (t.type === 'Hero') msAdd(s, tpid, 'taken', amt);
    if (st.combat && s.battle && s.battle.protecting === t.uid) msAdd(s, tpid, 'prot', amt);          // Bollwerk: Protector fängt ab
    if (!sp || !isFoePid(s, sp, tpid)) return;
    const m = ms(s, sp);
    m.dmg = (m.dmg || 0) + amt;
    if (st.combat && st.weapon) m.wdmg = (m.wdmg || 0) + amt;
    if (amt > ((m.hit || {}).n || 0)) m.hit = { n: amt, name: src ? src.name : '' };
    if (!m.td || m.td.turn !== s.turn) m.td = { turn: s.turn, n: 0 };
    m.td.n += amt;
    if (m.td.n > ((m.bestTurn || {}).n || 0)) m.bestTurn = { n: m.td.n, turn: s.turn };
    if (t.type === 'Hero') { ms(s, tpid).lhBy = sp; if (!s.msFB) { s.msFB = true; m.fb = 1; } }        // letzter Treffer / erstes Blut
}
// Karte löst auf (gespielt): Abilities, Reaktionen im fremden Zug, Karten je Zug, teuerste Karte
function msPlayed(s, it) {
    const m = ms(s, it.pl); if (!m) return;
    const c = it.card;
    m.cards = (m.cards || 0) + 1;
    if (c.type === 'Ability') m.abil = (m.abil || 0) + 1;
    if (it.pl !== s.activePlayer) m.react = (m.react || 0) + 1;
    if (it.fromGy) m.gy = (m.gy || 0) + 1;
    if (!m.tc || m.tc.turn !== s.turn) m.tc = { turn: s.turn, n: 0 };
    m.tc.n++; msMax(s, it.pl, 'combo', m.tc.n, { turn: s.turn });
    if (c.type !== 'Hero') msMax(s, it.pl, 'big', c.cost || 0, { id: c.id, name: c.name });
}
// Momentaufnahme: stärkster Ally, größte Armee, langlebigster Ally (Züge seit dem Betreten)
function msSample(s) {
    if (!isReal(s)) return;
    const inn = s.msIn || (s.msIn = {});
    for (const p of allPl(s)) {
        if (!p || p.out) continue;
        const al = p.allies.filter(a => a.type === 'Ally');
        msMax(s, p.id, 'army', al.length);
        for (const a of al) {
            msMax(s, p.id, 'titan', atkOf(s, a), { id: a.id, name: a.name });
            if (inn[a.uid] === undefined) inn[a.uid] = s.turn;
            msMax(s, p.id, 'vet', s.turn - inn[a.uid], { id: a.id, name: a.name });
        }
    }
}
const HEAL_BLOCK = [];   // (s, Ziel) => true: kann nicht geheilt werden
const HEAL_CUT = [];     // (s, Ziel) => N: so viel der Heilung wird verhindert (Abenteuermodus: Sumpfkiemen-Gift)
const HEAL_EXTRA = [];   // (s, healer, target, amt) => zusätzliche Heilung ("heals 1 more"), nur wenn das Ziel Schaden hat
function heal(s, healerUid, tgtUid, amt) {
    const t = findCharacter(s, tgtUid); if (!t || !isChar(t) || !isInPlayZone((locate(s, tgtUid) || {}).zone)) return 0;
    if (hasTM(s, t, 'noHeal')) return 0;                                                  // Mortal Strike
    if (HEAL_BLOCK.length && HEAL_BLOCK.some(f => f(s, t))) return 0;                     // Raid: Rune of Mohn
    if (pes(s, ctrlOf(s, t), 'noHeal').length) return 0;                                  // Brutality Blade: "Opposing heroes and allies can't be healed this turn"
    if (auraAny(s, 'noHeal', t)) return 0;                                                 // Wound Poison (Set 6): "Attached character can't be healed"
    const healer = healerUid ? findCharacter(s, healerUid) : null;
    if (healer && (healer.type === 'Hero' || s.advWear) && amt !== 'all') amt += wornN(s, healer, 294); // Hide of the Wild
    if (amt !== 'all' && (t.damage || 0) > 0) amt += auraSum(s, 'heal', healer, t, amt);   // "that much +N is healed instead"
    if (amt !== 'all' && (t.damage || 0) > 0) for (const f of HEAL_EXTRA) amt += f(s, healer, t, amt) || 0;
    let cut = 0; for (const f of HEAL_CUT) cut += f(s, t) || 0;
    const v = amt === 'all' ? Math.max(0, (t.damage || 0) - cut) : Math.min(t.damage || 0, Math.max(0, amt - cut));
    t.damage -= v;
    if (v > 0) {
        L(s, tr`💚 ${t.name} +${v}`, "log-heal", pidOf(s, t)); fxEvent(s, { t: 'heal', uid: t.uid, amt: v }); addValue(s, valueCredit(s, healerUid, false), 'heal', v);
        msAdd(s, healer ? ctrlOf(s, healer) : (s.resolvingPl || pidOf(s, t)), 'heal', v);
        const hp = healer ? ctrlOf(s, healer) : null;
        if (healer && healer.type === 'Hero' && hp) addPE(s, hp, { k: 'heroHealed' });   // Faith Healer's Boots
        evt(s, 'healed', { healer: healerUid, hpid: hp, tgt: t.uid, tpid: ctrlOf(s, t), amt: v, abilityId: s.resolvingCard ? s.resolvingCard.id : null });
    }
    return v;
}
// "Put" damage (nicht "deal"): nie mehr als tödlicher Schaden (CR 405.3)
function putDamage(s, c, n) {
    if (c && n > 0) {
        const d = c.damage || 0; c.damage = Math.min(d + n, Math.max(d, hpOf(s, c)));
        // "Schaden auf … legen" (kein Zufügen): Ereignis mit dem Spieler, dessen Karte das tut (Kosten: chainPrep, sonst der auflösende Link) – Roguelike Blood Craze
        if (c.damage > d) evt(s, 'damagePut', { uid: c.uid, n: c.damage - d, by: s.chainPrep ? s.chainPrep.pl : (s._logPid || s.activePlayer) });
    }
}
function drawCard(s, p, isSim) { return drawCards(s, p, 1); }
const DRAW_REPLACE = [];   // (s, p) => true: dieses Ziehen wird ersetzt (die Funktion erledigt Log und Zähler)
// CR 716.1b/716.1e: Konkurrieren mehrere Ersatz-Modifikatoren um dasselbe Ziehen, wird jeder nur einmal angewandt bzw. angeboten.
// Ein „may … instead“, das erst fragt (Arcanist Renaan, Netherbreath Spellblade, Spigotgulps), gibt drawDoneList() in seinen
// Argumenten mit; lehnt der Spieler ab, zieht drawAfterReplace weiter und bietet die schon betrachteten Ersatzeffekte nicht erneut an.
// Vorher fragten Renaan und Spellblade abwechselnd endlos, wenn beide „normal ziehen“ wählten (Engine-Schleife).
let DRAW_DONE = [];
const drawDone = (key, p) => DRAW_DONE.includes(key + '@' + p.id);
const drawDoneList = () => DRAW_DONE.slice();
function drawAfterReplace(s, p, done, key) { const o = DRAW_DONE; DRAW_DONE = [...(done || []), key + '@' + p.id]; try { return drawCards(s, p, 1); } finally { DRAW_DONE = o; } }
const NO_DECKOUT = [];   // (s, p) => true: leeres Deck führt nicht zur Niederlage (Raid-Boss, R101.3c)
const DECK_REFILL = [];   // (s, p) => true: leeres Deck wurde wieder aufgefüllt (kein "decked")
const NO_DECK_LOSS = [];   // (s, p) => true: Ziehen aus leerem Deck macht p nicht "decked" (CR 410.6b außer Kraft)
function drawCards(s, p, n) {
    let got = 0;
    if (p.allies.some(a => a.id === 4245 && active(s, a))) n *= 2;                           // Voren'thal the Seer (Set 6): "If you would draw a card, draw two instead."
    for (let i = 0; i < n; i++) {
        if (s.gameOver) return got;
        if (cantDraw(s, p.id)) { L(s, tr`${p.hero.name} kann in diesem Zug keine Karten ziehen.`, '', p.id); return got; }
        const skip = pes(s, p.id, 'skipDraw').find(m => !m.used);                          // Touch of Ice (Set 6): "skips drawing that card"
        if (skip) { skip.used = true; L(s, tr`${p.hero.name} überspringt das Ziehen einer Karte.`, '', p.id); continue; }
        if (DRAW_REPLACE.some(f => f(s, p))) continue;                                        // Ersatz: "skips drawing that card instead" (Brain Lock, Set illidan)
        // Freezing Band (Set 6): "Each opponent can't draw more than one card per turn."
        if ((p.drawn || {}).turn === s.turn && p.drawn.n >= 1 && getOpponent(s, p.id).hero.armors.some(x => x.id === 4271)) return got;
        if ((p.ongoing || []).some(o => o.id === 124) && p.fk) {                         // Forbidden Knowledge
            q(s, { op: 'fkDraw', pid: p.id }); got++; continue;
        }
        // Ziehen aus leerem Deck: der Spieler ist "decked" und verliert bei der nächsten Vorprüfung (CR 410.6b, 102.1a)
        if (p.deck.length === 0 && DECK_REFILL.some(f => f(s, p))) { i--; continue; }      // Raid-Boss: Friedhof wird ins Deck gemischt (Raid Rules R101.3c)
        if (p.deck.length === 0) { if (!NO_DECKOUT.some(f => f(s, p)) && !NO_DECK_LOSS.some(f => f(s, p))) p.decked = true; return got; }   // NO_DECK_LOSS: "Du verlierst nicht …" (Roguelike: Tome of Antonidas)
        const c = makeCardInst(p.deck.pop(), false, p.deckOwner || p.id);
        c.aiHid = 1;                                                                        // verdeckt gezogen: die gegnerische CPU kennt die Karte nicht (aiDeterminize, ai.js)
        p.hand.push(c); got++; if (!MS_NODRAW) msAdd(s, p.id, 'drawn'); p.drawn = { turn: s.turn, n: ((p.drawn || {}).turn === s.turn ? p.drawn.n : 0) + 1 };
        s._hidden = true;
        if (isReal(s) && typeof sfx !== 'undefined') sfx.play('draw');
        evt(s, 'drew', { pid: p.id, uid: c.uid });                                          // "When a player draws a card" (Set 2/3)
    }
    if (got > 0 && !MS_NODRAW && s.phase !== 'draw') L(s, got === 1 ? tr`🂠 ${p.hero.name} zieht 1 Karte.` : tr`🂠 ${p.hero.name} zieht ${got} Karten.`, '', p.id);   // Ziehen durch Effekte (nicht Starthand/Ziehschritt)
    return got;
}
const LOSE_SWAP = [];   // (s, pid) => true: wer verlieren würde, gewinnt stattdessen (Reversal of Fate, agm.js)
function lose(s, pid, why) {
    if (s.gameOver) return;
    if (!s.pids && LOSE_SWAP.some(f => f(s, pid))) { s.gameOver = true; s.winner = pid; L(s, tr`🏆 ${getPlayer(s, pid).hero.name} würde verlieren und gewinnt stattdessen!`, 'log-hit', pid); return; }
    if (s.pids) { eliminate(s, pid, why); return; }
    s.gameOver = true; s.winner = oppId(s, pid);
    const p = getPlayer(s, pid);
    L(s, tr`☠ ${why || ''} ${p.hero.name} verliert!`, "log-hit", p.id);
}
// Mehrspieler: ein Spieler scheidet aus (Raid-Regelheft: "all of his or her cards are removed from the game. This includes
// abilities that are attached to other players' cards."). Bleibt nur ein Team übrig, gewinnt es (s.teamLead = Spieler-ID
// für die Anzeige, z. B. gewinnen die Raider auch dann, wenn der Mensch schon gefallen ist).
const ELIM_HOOK = [];   // (s, pid) => true: Ausscheiden selbst geregelt (Raid: Boss-Stufe wechselt statt zu verlieren)
function eliminate(s, pid, why) {
    const p = getPlayer(s, pid); if (!p || p.out || s.gameOver) return;
    if (ELIM_HOOK.some(f => f(s, pid))) return;
    L(s, tr`☠ ${why || ''} ${p.hero.name} scheidet aus!`, "log-hit", pid);
    p.outInfo = { hand: p.hand.length, allies: p.allies.filter(a => !a.isTotem).length, weapons: p.hero.weapons.length, res: p.resources.length, hp: hpOf(s, p.hero) };   // für die Boss-KI (ai.js aiKillValue)
    // Fremde Fähigkeiten, Ausrüstung und Ressourcen unter seiner Kontrolle fallen zurück, bevor er das Spiel verlässt (CR 401.3b; Allies unten)
    const back = c => { const b = c.owner && c.owner !== pid && (c.ctl0 || c.owner) !== pid && getPlayer(s, c.ctl0 || c.owner); return b && !b.out ? b : null; };
    for (const o of [...p.ongoing]) { const b = back(o); if (b) takeAbility(s, o, b.id); }
    for (const k of ['weapons', 'armors']) for (const c of [...p.hero[k]]) { const b = back(c); if (b && !c.allyItem9) { p.hero[k].splice(p.hero[k].indexOf(c), 1); b.hero[k].push(c); L(s, tr`🔀 ${c.name}`, '', b.id); } }
    for (const r of [...p.resources]) { const b = r.plunderFrom && r.plunderFrom !== pid && getPlayer(s, r.plunderFrom); if (b && !b.out) { p.resources.splice(p.resources.indexOf(r), 1); delete r.plunderFrom; delete r.plunderBy; b.resources.push(r); } }
    for (const q of allPl(s)) for (const o of [...q.ongoing]) if (o.owner === pid || ctrlOf(s, o) === pid) { q.ongoing.splice(q.ongoing.indexOf(o), 1); if (!o.isToken) (getPlayer(s, o.owner) || p).removed.push(o); }
    // Fremde Allies unter seiner Kontrolle fallen an den Spieler zurück, bei dem sie ins Spiel kamen; gibt es den nicht (mehr), werden sie entfernt (CR 102.2, 401.3b)
    for (const c of p.allies.filter(c => c.owner && c.owner !== pid)) { const b = c.ctl0 && c.ctl0 !== pid && getPlayer(s, c.ctl0); if (b && !b.out) changeControl(s, c, b.id); }
    const away = [];                                                                       // seine Karten unter fremder Kontrolle
    for (const q of allPl(s)) if (q.id !== pid) for (const l of [q.allies, q.hero.weapons, q.hero.armors]) for (const c of [...l]) if (c.owner === pid) { l.splice(l.indexOf(c), 1); away.push(c); }
    p.removed.push(...away.filter(c => !c.isToken));
    const gone = new Set([p.hero, ...away, ...p.allies, ...p.hero.weapons, ...p.hero.armors].map(c => c.uid));   // Karten, die mit dem Spieler das Spiel verlassen
    p.removed.push(...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.hand, ...p.graveyard, ...p.deck, ...p.resources.map(r => r.card).filter(Boolean));
    p.allies = []; p.hero.weapons = []; p.hero.armors = []; p.hand = []; p.graveyard = []; p.deck = []; p.resources = []; p.ongoing = [];
    p.out = true;
    if (s.chain) s.chain = s.chain.filter(it => it.pl !== pid);
    s.waitTrig = (s.waitTrig || []).filter(w => w.pid !== pid);
    // Anhänge anderer Spieler an diesen Karten (z. B. Flames of the Incinerator am Helden) haben keinen Wirt mehr: CR 410.6c
    for (const q of allPl(s)) for (const o of [...(q.ongoing || [])]) if (o.attachedTo && gone.has(o.attachedTo)) leavePlay(s, o, 'graveyard', { cause: 'hostLeft' });
    const teams = [...new Set(livePids(s).map(i => teamOf(s, i)))];
    if (teams.length <= 1) { s.gameOver = true; s.winner = teams.length ? ((s.teamLead || {})[teams[0]] || livePids(s)[0]) : null; s.winnerTeam = teams[0] || null; }
    else if (s.activePlayer === pid && !s.gameOver) { s.queue = []; s.win = null; s.battle = null; s.pending = null;
        // Fällt er erst in seiner End-Phase (Kel'Thuzads Frostschaden), ist sie schon begonnen: Zugende-Auslöser nicht ein zweites Mal
        if (s.phase === 'end') s.queue.push({ op: 'window', first: s.activePlayer, reason: 'end' }, { op: 'turn', step: 'wrapUp' }); else s.queue.push({ op: 'turn', step: 'endPhase' }); }   // Zugspieler fällt: sein Zug endet
}
function shuffleInPlace(p) { p.deck = shuffleDeck(p.deck); }

// Karte verlässt das Spiel (dest: graveyard | hand | removed | deck | deckTop | deckBottom)
// Vor dem Zerstören (die Karte ist noch im Spiel): Revival Stone (Set drums)
const DESTROY_PRE = [];
const DESTROY_BLOCK = [];   // (s, Karte, info) => true: diese Wirkung kann die Karte nicht zerstören (Abenteuermodus: Unaufhaltsam)
const LEAVE_BLOCK = [];   // (s, Karte, dest, info) => true: Karte bleibt im Spiel
const DEST_SWAP = [];     // (s, Karte, dest, Besitzer-ID) => neues Ziel oder null (Dungeon: Hand → oben aufs Deck)
const GY_ROUTE = [];      // (s, Karte) => Array: eigener Friedhof statt des Friedhofs des Besitzers (Raid: Minion-Friedhof)
const RFG_ROUTE = [];     // (s, Karte, Kontrolleur-ID, info) => Spieler-ID: zerstörte Karte kommt in den Bereich "aus dem Spiel entfernt" dieses Spielers (Abenteuermodus: Völlige Zerstörung)
function leavePlay(s, c, dest = 'graveyard', info = {}) {
    const l = locate(s, c.uid); if (!l || !isInPlayZone(l.zone)) return false;
    if (info.cause !== 'damage' && info.cause !== 'limit' && kwHas(s, c, 'forsaken') && !((c.damage || 0) >= hpOf(s, c))) { L(s, tr`${c.name} kann das Spiel nicht verlassen (Will of the Forsaken).`, '', l.pid); return false; }
    if (info.cause !== 'limit' && isInvincible(s, c)) { L(s, tr`${c.name} kann das Spiel nicht verlassen (Invincible).`, '', l.pid); return false; }   // Invincible (CR Glossar)
    if (info.cause !== 'limit' && hasTM(s, c, 'rlNoLeave')) { L(s, tr`${c.name} kann das Spiel nicht verlassen.`, '', l.pid); return false; }   // Roguelike: Schlächter (Titan's Grip)
    if (dest === 'removed' && info.cause !== 'limit' && hasTM(s, c, 'rlNoRemove')) { L(s, tr`${c.name} kann nicht aus dem Spiel entfernt werden.`, '', l.pid); return false; }   // Roguelike-Boss Akt 1: Defensive Stance
    if (LEAVE_BLOCK.some(f => f(s, c, dest, info))) return false;                         // Raid: Minions/Ally-Tokens des Bosses verlassen das Spiel nur durch Zerstörung
    if (info.destroyed) for (const f of DESTROY_PRE) f(s, c);
    const p = getPlayer(s, l.pid);
    const hpEff = isReal(s) && l.zone === 'party' ? hpOf(s, c) : null;                   // nur Anzeige: Stärke der Tod-Animation (deathAnim, ui.js)
    if (l.zone === 'party' && c.allyRes6) noaliRestore(s, p, c, true);   // Imp Mistress Noali (Set 6): Ressource verlässt zugleich die Ressourcenreihe
    if (l.zone === 'party' && s.msIn) delete s.msIn[c.uid];
    if (l.zone === 'party') { p.allies.splice(p.allies.indexOf(c), 1); if (c.allyItem9) { const i = p.hero.armors.indexOf(c); if (i >= 0) p.hero.armors.splice(i, 1); delete c.allyItem9; } }
    else if (l.zone === 'equip') { const arr = p.hero.weapons.includes(c) ? p.hero.weapons : p.hero.armors; arr.splice(arr.indexOf(c), 1); }
    else if (l.zone === 'ongoing') p.ongoing.splice(p.ongoing.indexOf(c), 1);
    else if (l.zone === 'strand') { p.strand.splice(p.strand.indexOf(c), 1); dest = 'strand'; }   // Strand-Karten gehören zu keinem Deck: hören auf zu existieren
    else if (l.zone === 'hero') return false;
    const owner = getPlayer(s, c.owner || l.pid);
    const wasCtrl = l.pid, wear = wearOf(c, l.pid);
    // Ersatzeffekte "If … would be put into your graveyard …, remove it from the game instead" (Dramla, Readiness)
    if (dest === 'strand') { /* Strand of the Ancients: kein Ziel */ }
    else if (dest === 'graveyard' && gyReplaced(s, c, owner.id, wasCtrl, true)) dest = 'removed';
    else if (dest === 'graveyard' && GY_TO_HAND.some(f => f(s, c, owner.id, wasCtrl))) dest = 'hand';   // "… stattdessen auf deine Hand" (Roguelike: Contagion)
    if (dest !== 'strand') for (const f of DEST_SWAP) dest = f(s, c, dest, owner.id, info) || dest;                      // Dungeon: "would put a Dungeon card into its owner's hand" → oben aufs Dungeon-Deck
    const rfg = RFG_ROUTE.length && info.destroyed && !c.isToken && dest !== 'strand' ? RFG_ROUTE.map(f => f(s, c, wasCtrl, info)).find(Boolean) : null;
    if (rfg) { dest = 'removed'; c.owner = owner.id; }                                    // der Besitzer bleibt vermerkt
    const snapshot = { id: c.id, uid: c.uid, name: c.name, type: c.type, atk: c.atk, hpBase: c.b ? c.b.hp : c.hp, attachedTo: c.attachedTo, wasCtrl, owner: owner.id, cost: c.cost, race: c.race, tm: c.tm, counters: c.counters, isToken: !!c.isToken,
        corruption: attachedTo(s, c.uid, 120).length, damage: c.damage || 0, isPet: !!c.isPet, totem: c.totem || null, faction: c.faction, allyTypes: c.allyTypes || null, dest,
        rlUp: c.rlUp, upgradeEffect: c.upgradeEffect, exhausted: !!c.exhausted, isTotem: !!c.isTotem };
    for (const f of SNAP_EXTRA) f(s, c, snapshot);                                         // zusätzliche letzte bekannte Werte (Queen Azshara's Dressing Gown: ATK beim Zerstören)   // Roguelike: Aufwertung, Zustand beim Verlassen
    // An diese Karte angehängte Fähigkeiten gehen auf den Friedhof ihres Besitzers
    for (const pp of allPl(s)) for (const o of [...pp.ongoing]) if (o.attachedTo === c.uid) leavePlay(s, o, 'graveyard', { cause: 'hostLeft' });
    fxEvent(s, { t: 'leave', uid: c.uid, dest: c.isToken || dest === 'strand' ? 'token' : dest, owner: rfg || owner.id,
        card: { id: c.id, uid: c.uid, name: c.name, type: c.type, cost: c.cost, text: c.text, atk: c.atk, hp: c.hp, damage: c.damage || 0, hpEff, isTotem: c.isTotem } });
    resetInst(c); c.isTotem = false;
    if (c.isToken || dest === 'strand') { /* Tokens (und Strand-Karten) hören auf zu existieren */ }
    else if (dest === 'hand') { delete c.aiHid; owner.hand.push(c); }                      // kam offen zurück auf die Hand: allen bekannt
    else if (dest === 'removed') (rfg ? getPlayer(s, rfg) : owner).removed.push(c);
    else if (dest === 'deckTop') owner.deck.push(deckId(c));
    else if (dest === 'deckBottom') owner.deck.unshift(deckId(c));
    else if (dest === 'resource') { owner.resources.push({ card: c, faceUp: false, exhausted: !!info.exhausted }); evt(s, 'resEnters', { pid: owner.id, faceUp: false, uid: c.uid, id: c.id }); }   // Hibernate (Set drums)
    else (GY_ROUTE.map(f => f(s, c)).find(Boolean) || owner.graveyard).push(c);
    // Auslöser
    const f = FX[snapshot.id];
    // "When this … is destroyed" ist ein ausgelöster Effekt (CR 708): Was der Hook einreiht (trig/ask), kommt beim nächsten PPP auf die Kette
    // und lässt sich beantworten (vorher sofort: Vexra, Arnold Flem, Masten Everspirit …). Aufräumen (Kontrolle zurück, Verbannte zurück) bleibt sofort.
    if (f && f.leave) { const run = () => wear ? wearRun(wear, () => f.leave(s, snapshot, dest, info)) : f.leave(s, snapshot, dest, info); if (info.destroyed) asTrigger(s, { uid: snapshot.uid, id: snapshot.id, name: snapshot.name }, wasCtrl, run); else run(); }
    if (dest === 'graveyard' && info.destroyed !== false) {
        evt(s, 'destroyed', { snap: snapshot, dest, cause: info.cause });
    }
    if (info.destroyed) evt(s, 'died', { snap: snapshot, dest, cause: info.cause, onTurnOf: s.activePlayer });   // Set 2/3: "When … is destroyed" (Kette)
    evt(s, 'left', { snap: snapshot, dest });
    return true;
}
const GY_REPLACE_UID = [];
const GY_TO_HAND = [];   // (s, Karte, Besitzer, Kontrolleur) => true: kommt statt in den Friedhof auf die Hand des Besitzers
function gyReplaced(s, c, ownerPid, ctrlPid, fromPlay) {
    if (c.type === 'Ability' && pes(s, ownerPid, 'abilityToRfg').length) return true;     // Readiness
    if (GY_REPLACE_UID.some(f => f(s, c))) return true;                                    // Cremate (Set honor)
    return !!auraAny(s, 'gyReplace', c, ownerPid, ctrlPid, !!fromPlay);
}
function resetInst(c) {
    if (c.agmRest) agmRestore(c);                                                           // Arena Grand Melee: vorübergehend geänderte Werte (Name, Rasse, Art) zurück
    c.damage = 0; c.exhausted = false; c.tm = []; c.counters = {}; delete c.attachedTo; delete c.joinedTurn; delete c.lastHitBy; delete c.wearer;
    delete c.isTotemInPlay; delete c.ctl0;
    if (c.origCls) { if (c.origCls.c === undefined) delete c.allyClass; else c.allyClass = c.origCls.c; c.allyTypes = c.origCls.t; delete c.origCls; }   // Mantle of Master Cho (Set Tomb): Klasse nur "this turn"
    if (c.b) { c.atk = c.b.atk; c.hp = c.b.hp; c.def = c.b.def; }
    if (c.fdTurn !== undefined) delete c.fdTurn;
    if (c.fd) { delete c.fd; c.name = CARDS[c.id].name; }                                  // verdeckt gespielte Karte (Hinterhalt): außerhalb des Spiels immer offen
}
const DESTROY_HOLD = [];   // (s, c, info) => true: vorher geschieht noch etwas, die Karte wird danach zerstört (Abenteuermodus: Hinterhalt deckt sich auf)
function destroy(s, c, info = {}) {
    if (!c) return false;
    const l = locate(s, c.uid); if (!l || !isInPlayZone(l.zone)) return false;
    if (isIndestructible(s, c)) { L(s, tr`${c.name} kann nicht zerstört werden.`); return false; } // Noggenfogger, Sylvanas, Moala …
    if (c.type === 'Hero') {
        // CR 102.1a: Wird der Held zerstört, verliert sein Spieler sofort (Valthak: "Your hero can't be destroyed")
        if (alliesOf(getPlayer(s, l.pid)).some(a => a.id === 263 && active(s, a))) return false;
        if (HERO_DESTROY_SAVE.some(f => f(s, getPlayer(s, l.pid)))) return false;          // Warsong Gulch: "If your hero would be destroyed, … instead" (Ersatzeffekt)
        lose(s, l.pid, tr`${c.name} wurde zerstört.`); return true;
    }
    if (DESTROY_BLOCK.some(f => f(s, c, info))) { L(s, tr`${c.name} kann nicht zerstört werden.`); return false; }
    if (DESTROY_HOLD.length && DESTROY_HOLD.some(f => f(s, c, info))) return true;
    L(s, tr`💀 ${c.name}`, "log-hit", pidOf(s, c));
    if (isAllyLike(c)) addValue(s, s.lastCard, 'kills', 1, 2 + (c.cost || 0), l.pid);
    if (s.resolvingPl === l.pid) msAdd(s, l.pid, 'sacr');                                          // Statistik: eigene Karte durch eigenen Effekt zerstört
    return leavePlay(s, c, 'graveyard', { ...info, destroyed: true });
}
function removeFromGame(s, c) { if (cantLeavePlay(s, c) || auraAny(s, 'noRemove', c)) return false;   // Netherbane (Set drums)
    return leavePlay(s, c, 'removed', { destroyed: false }); }
const INDESTR = [];   // (s, Karte) => true: kann nicht zerstört werden (Raid: Majordomo Executus hat keine Lebenspunkte)
// Valthak Spiritdrinker (263): "Your hero can't be destroyed." – auch für die KI-Bewertung (Held mit tödlichem Schaden ist kein Sieg,
// erst Valthak muss fallen), Reincarnation (greift nur, wenn der Held wirklich zerstört würde) und den Regel-Check im Detail-Log
INDESTR.push((s, c) => c.type === 'Hero' && allPl(s).some(p => p.hero === c && alliesOf(p).some(a => a.id === 263 && active(s, a))));
function isIndestructible(s, c) { return hasTM(s, c, 'indestructible') || !!auraAny(s, 'kw', c, 'indestructible') || (INDESTR.length > 0 && INDESTR.some(f => f(s, c))); }
// Will of the Forsaken / Invincible-artige Effekte (FX.aura.kw 'cantLeave')
// Invincible als "this turn"-Modifikator oder als Dauereffekt (Mindbender Ghur'sha, Set Throne: auraAny kw 'invincible')
function isInvincible(s, c) { return hasTM(s, c, 'invincible') || (!!(CARDS[c.id] || {}).invincible && active(s, c)) ||   // gedruckt: Ashbringer (raid_ice.js)
     (isAllyLike(c) || c.type === 'Hero' ? !!auraAny(s, 'kw', c, 'invincible') : false); }
function cantLeavePlay(s, c) { return isInvincible(s, c) || hasTM(s, c, 'rlNoLeave') || !!auraAny(s, 'kw', c, 'cantLeave'); }   // Invincible (CR Glossar): "can't leave play, be targeted, or be dealt damage"
function bounce(s, c) { L(s, tr`↩ ${c.name}`, '', pidOf(s, c)); return leavePlay(s, c, 'hand', { destroyed: false }); }

// Kontrolle wechseln (Mind Control, Helwen, Infernal, Barak)
// Kontrolle über eine laufende Fähigkeit wechseln (Spellsteal, Conjured Sparkling Water) – Set 2/3
function moveOngoing(s, c, toPid) {
    const l = locate(s, c.uid); if (!l || l.pid === toPid) return false;
    const from = getPlayer(s, l.pid), to = getPlayer(s, toPid);
    if (l.zone === 'ongoing') { from.ongoing.splice(from.ongoing.indexOf(c), 1); to.ongoing.push(c); }
    else if (l.zone === 'party' && c.isTotem) { from.allies.splice(from.allies.indexOf(c), 1); to.allies.push(c); }
    else return false;
    c.joinedTurn = s.turn;
    L(s, tr`🔀 ${c.name}`, '', to.id);
    return true;
}
const CTRL_BLOCK = [];   // (s, Karte, toPid) => true: Kontrolle kann nicht wechseln (Naxxramas: The Four Horsemen)
function changeControl(s, c, toPid) {
    const l = locate(s, c.uid); if (!l || l.zone !== 'party' || l.pid === toPid) return;
    if (CTRL_BLOCK.some(f => f(s, c, toPid))) return;
    const from = getPlayer(s, l.pid), to = getPlayer(s, toPid);
    from.allies.splice(from.allies.indexOf(c), 1);
    to.allies.push(c);
    if (!c.ctl0) c.ctl0 = l.pid;   // unter wessen Kontrolle die Karte ins Spiel kam (CR 401.3b, eliminate)
    c.joinedTurn = s.turn;   // muss seit Beginn des eigenen Zuges in der Party sein
    L(s, tr`🔀 ${c.name}`, '', to.id);
    if (isFoePid(s, l.pid, toPid)) msAdd(s, toPid, 'steal');
    if (s.battle && (s.battle.att === c.uid || isDefUid(s, c.uid))) endBattle(s, tr('Kontrollwechsel'));
    const fc = FX[c.id]; if (fc && fc.ctrlChanged) fc.ctrlChanged(s, c, l.pid, toPid);   // Nyn'jah (Set 2)
}
// Kontroll-Anhänge (Mind Control 81, Twist of Faith 4078): "You control attached ally" – die Kontrolle folgt dem Anhang
// (CR 718). Wird die Fähigkeit übernommen oder umgehängt, muss sie vom alten Ziel zurück und auf das neue Ziel.
const CTRL_ATTACH_IDS = [81, 4078];
function ctrlAttachHost(s, a) { const t = a.attachedTo && findCharacter(s, a.attachedTo), l = t && locate(s, t.uid); return l && l.zone === 'party' ? t : null; }
function ctrlAttachRelease(s, a) { const t = ctrlAttachHost(s, a); if (t) changeControl(s, t, t.owner || (a.counters && a.counters.mcFrom)); }
function ctrlAttachApply(s, a) { const t = ctrlAttachHost(s, a); if (t) changeControl(s, t, ctrlOf(s, a)); }
function reattachTo(s, a, host) {
    const ctl = CTRL_ATTACH_IDS.includes(a.id);
    if (ctl) ctrlAttachRelease(s, a);
    a.attachedTo = host;
    if (ctl) ctrlAttachApply(s, a);
}

// ---------------------------------------------------------------- Warteschlange / Ereignisse
// q: Schritt hinten an die aktuelle "Batch" hängen (wird nach dem laufenden Schritt vorne eingefügt)
function q(s, step) { if (WEAR_CARRY && !step.wear) step.wear = WEAR_CARRY; (s._batch || (s._batch = [])).push(step); }
function trig(s, t) { q(s, { op: 'trig', ...t }); }
// Ereignis an alle Karten im Spiel melden: FX[id].on[name](s, card, data, ctrlPid)
function evt(s, name, data) { return WEAR || WEAR_CARRY ? wearRun(null, () => evtNow(s, name, data)) : evtNow(s, name, data); }
function evtNow(s, name, data) {
    if (s.real && typeof dlEvt === 'function') dlEvt(s, name, data || {});
    const list = inPlay(s).concat(locEntries(s));                                          // offene Locations lösen ebenfalls aus
    // Aktiver Spieler zuerst
    list.sort((a, b) => (a.pid === s.activePlayer ? 0 : 1) - (b.pid === s.activePlayer ? 0 : 1));
    const tw0 = twinOn(s);
    for (const e of list) {
        const f = FX[e.c.id];
        const extra = e.c.hes11 && hesrianaOk(s, e.c) && FX[e.c.hes11.id] && FX[e.c.hes11.id].on && FX[e.c.hes11.id].on[name];
        if (extra && active(s, e.c)) { if (CHAIN_EVENTS[name]) asTrigger(s, e.c, e.pid, () => extra(s, e.c, data, e.pid)); else extra(s, e.c, data, e.pid); }
        if (e.c.cookie19 && e.c.cookie19.length && active(s, e.c)) for (const id of e.c.cookie19) { const g = FX[id] && FX[id].on && FX[id].on[name]; if (g) { if (CHAIN_EVENTS[name]) asTrigger(s, e.c, e.pid, () => g(s, e.c, data, e.pid)); else g(s, e.c, data, e.pid); } }   // "Captain" Cookie
        if (!f || !f.on || !f.on[name]) continue;
        if (!active(s, e.c)) continue;
        const reps = tw0 && e.c.id !== 7234 ? 2 : 1;
        for (let rep = 0; rep < reps; rep++) {
        const go = e.c.wearer ? () => wearRun(wearOf(e.c, e.pid), () => f.on[name](s, e.c, data, e.pid)) : () => f.on[name](s, e.c, data, e.pid);
        if (CHAIN_EVENTS[name]) asTrigger(s, e.c, e.pid, go);
        else go();
        }
    }
    if (EV[name]) {
        if (EV_CHAIN[name]) asTrigger(s, { uid: null, id: null, name: tr(EV_CHAIN[name]) }, s.activePlayer, () => EV[name](s, data), data);
        else EV[name](s, data);
    }
    // Set 2/3: Hooks für verzögerte Auslöser "this turn" (sie legen ihre Effekte selbst per pushTrig auf die Kette)
    const hk = HOOKS[name]; if (hk) for (const h of hk) h(s, data);
}
const HOOKS = {};
function onEvt(name, fn) { (HOOKS[name] || (HOOKS[name] = [])).push(fn); }
// Engine-seitige Auslöser ("when … is dealt damage / destroyed"): Wirkungen kommen auf die Kette
const EV_CHAIN = { damaged: 'Schadens-Auslöser', destroyed: 'Zerstörungs-Auslöser' };
// Ereignisse, deren Kartenreaktionen ausgelöste Effekte sind (sie kommen beim nächsten PPP auf die Kette)
const CHAIN_EVENTS = { sabotages: 1, proposes: 1, targeted: 1, startOfTurn: 1, endOfTurn: 1, attacks: 1, defends: 1, protects: 1, allyEnters: 1, strike: 1, cardPlayed: 1,
    // Set 2/3: weitere ausgelöste Effekte
    dmg: 1, damaged: 1, died: 1, exhausted: 1, healed: 1,   // damaged: vorher sofort – zwei Champion Zosimuus schossen sich endlos Schaden zu (keine Zustandsprüfung dazwischen)
    destroyed: 1,   // "When … is destroyed" anderer Karten (Memento of Tyrande, Blessing of Cenarius …): ausgelöst, über die Kette (CR 708)
    questDone: 1, drew: 1, cardDiscarded: 1, resDestroyed: 1, handLeft: 1, entersPlay: 1, combatEnd: 1,
    // Raid-Loot: Ressource kommt ins Spiel (Shard of the Flame), Rüstung verhindert Schaden (Drillborer Disk)
    resEnters: 1, armorPrevented: 1,
    // "When a resource you control is turned face down" (Crimson Cranium Crusher, Set worldbreaker: Emerald-Allies)
    resTurnedDown: 1 };
// Führt die Auslöse-Prüfung sofort aus; die erzeugten Schritte werden zu einem wartenden ausgelösten Effekt.
function asTrigger(s, c, pid, fn) {
    const saved = s._batch; s._batch = [];
    try { fn(); } finally {
        const steps = s._batch; s._batch = saved;
        if (steps.length) {
            // Bei Engine-Auslösern gehört jeder Schritt dem Spieler, dessen Karte ihn erzeugt hat
            const owner = st => (st.a && (st.a.pid || st.a.owner)) || pid;
            if (c.uid === null) steps.forEach(st => { if (!loopGuard(s, st.id, owner(st))) (s.waitTrig || (s.waitTrig = [])).push({ pid: owner(st), src: null, srcId: st.id || null, srcName: (st.id && CARDS[st.id]) ? CARDS[st.id].name : c.name, steps: [st] }); });
            else if (!loopGuard(s, c.id, pid)) (s.waitTrig || (s.waitTrig = [])).push({ pid, src: c.uid, srcId: c.id, srcName: c.name, steps });
        }
    }
}
// ---- Endlos-Schleifen (CR 803): Löst dieselbe Karte in einem Zug mehr als LOOP_MAX-mal aus, wird die Schleife abgekürzt (CR 803.2/803.3:
// eine Zahl über 1 Million, danach triggert der Effekt nicht mehr): diese Karte löst für den Rest der Partie nicht mehr aus. Hat die
// Schleife Tokens gemacht, ersetzt ein ∞-Token (LOOP_INF Angriff und Leben, CR 104.1 "greater than 1 million") die Schleifen-Tokens.
// Die Lage kommt automatisch als Bug-Meldung mit Log (gamelog.js dlAutoBug).
const LOOP_MAX = 100, LOOP_INF = 2000000;
function loopTurn(s) { return s.loopG && s.loopG.turn === s.turn ? s.loopG : (s.loopG = { turn: s.turn, n: {}, tok: {} }); }
function loopGuard(s, key, pid) {
    if (key === null || key === undefined) return false;
    if (s.loopBan && s.loopBan[key]) return true;
    const g = loopTurn(s), n = g.n[key] = (g.n[key] || 0) + 1;
    if (n <= (s._aiSim ? 10 : LOOP_MAX)) return false;                                    // KI-Probe (aiPickSim): früh abkürzen, sonst rechnet jede Ja/Nein-Wahl die ganze Schleife
    loopStop(s, key, pid);
    return true;
}
function loopStop(s, key, pid) {
    (s.loopBan || (s.loopBan = {}))[key] = 1;
    const nm = CARDS[key] ? CARDS[key].name : String(key);
    if (s.waitTrig) s.waitTrig = s.waitTrig.filter(t => t.srcId !== key);
    // Tokens dieses Zuges von der Schleife (die häufigste Token-Art, mindestens 10): ein ∞-Token statt aller
    const g = loopTurn(s), tk = Object.entries(g.tok).sort((a, b) => b[1].length - a[1].length)[0];
    let tokTxt = '';
    if (tk && tk[1].length >= (s._aiSim ? 3 : 10)) {
        const left = tk[1].map(u => locate(s, u)).filter(l => l && l.zone === 'party'), tp = left.length ? left[0].pid : pid;
        for (const l of left) { const pl = getPlayer(s, l.pid), i = pl.allies.indexOf(l.c); if (i >= 0) pl.allies.splice(i, 1); }   // gehen im ∞-Token auf
        delete g.tok[tk[0]];
        const t = makeToken(s, +tk[0], tp, { inf: 1, b: { atk: LOOP_INF, hp: LOOP_INF, def: 0, strike: 0 } });
        tokTxt = ` -> infinity token ${t.name}`;
        L(s, tr`♾ Endlos-Schleife: ${nm} hat ${tk[1].length} ${t.name}-Tokens gemacht – stattdessen liegt jetzt ein ∞-Token im Spiel (unendlich Angriff und Leben).`, '', tp);
    } else L(s, tr`♾ Endlos-Schleife: ${nm} hat in diesem Zug über ${LOOP_MAX}-mal ausgelöst und löst in dieser Partie nicht mehr aus.`, '', pid);
    if (s.real && typeof dlAutoBug === 'function') dlAutoBug(s, 'loop:' + key, `AUTO: endless trigger loop – ${nm} (id ${key}) triggered over ${LOOP_MAX} times in turn ${s.turn}, stopped for the rest of the game${tokTxt}`);
}
// PX-238 Winter Wondervolt: "All allies also have that type" – gewählte Typen offener PX-238 (o.pxType) auf jedem Ally im Spiel (c.pxT, hasType)
function pxTypesNow(s) { const t = []; for (const p of allPl(s)) for (const o of p.ongoing || []) if (o.pxType && active(s, o) && !t.includes(o.pxType)) t.push(o.pxType); return t; }
function pxSync(s, c, t = pxTypesNow(s)) {
    if (!c || !isAllyLike(c) || (!t.length && !c.pxT)) return;
    if (!t.length) { delete c.pxT; return; }
    if (!c.pxT || c.pxT.length !== t.length || !c.pxT.every(x => t.includes(x))) c.pxT = t.slice();
}
// PPP: wartende ausgelöste Effekte auf die Kette legen – die des Zugspielers zuerst (CR 410.5b)
// Jeder Spieler wählt die Reihenfolge seiner eigenen wartenden Effekte (CR 708.1a): der zuerst gewählte kommt zuerst
// auf die Kette und löst damit zuletzt auf. Gleiche Effekte (gleiche Quelle, gleiche Schritte) brauchen keine Wahl.
function addWaitingTriggers(s) {
    const ap = s.activePlayer, order = turnOrderFrom(s, ap);
    // CR 102.2: Ein ausgeschiedener Spieler kontrolliert nichts mehr – seine Auslöser verfallen. Sonst kam ein solcher Auslöser nie auf
    // die Kette und process() lief endlos (Raid 20.12.2026: Adam Eternum eines gefallenen Raiders "kehrt zu Beginn des nächsten Zuges zurück")
    const orphan = s.waitTrig.filter(t => !order.includes(t.pid));
    if (orphan.length) {
        for (const t of orphan) { const p = getPlayer(s, t.pid); D(s, p && p.out ? 'log' : 'err', `trigger ${t.srcName} dropped: controller P${t.pid} ${p && p.out ? 'is out (CR 102.2)' : 'unknown'}`); }
        s.waitTrig = s.waitTrig.filter(t => order.includes(t.pid));
    }
    for (const pid of order) {
        let mine = s.waitTrig.filter(t => t.pid === pid);
        const mixed = mine.length > 1 && new Set(mine.map(t => t.srcName + JSON.stringify(t.steps))).size > 1;
        // Normalfall (Nutzer 21.12.2026): die beste Reihenfolge wählt das Spiel selbst (trigBestOrder), für Mensch und CPU – keine Frage.
        // Mit „Jedes Fenster“ und in Puzzles wählt der Mensch weiter selbst:
        // Gefragt wird nur ein Mensch und nur, wenn die Reihenfolge das Ergebnis ändern kann (sonst unnötiger Halt) – oder wenn ein
        // Auslöser ihn selbst etwas wählen lässt (Ziel, "may"): die Probe in der Kopie wählt dort wie die KI und sieht nicht, dass
        // seine eigene Wahl von der Reihenfolge abhängen kann (Mezzik + Mojo Masher Shakko/Ven'dango, Nutzer 12.12.2026)
        const putFirst = (c, t) => { const x = c.waitTrig.find(w => w.srcName === t.srcName && JSON.stringify(w.steps) === JSON.stringify(t.steps)); if (x) chainTrigger(c, x); addWaitingTriggers(c); };
        if (mixed && isHuman(s, pid) && (stopAllOf(s, pid) || s.puzzle)
            && (trigAsksPlayer(s, pid, mine, putFirst) || choiceMatters(s, mine, putFirst))) {
            mine.forEach(t => { if (!t.wid) t.wid = newUid('w_'); });
            ask(s, { pid, prompt: tr('Mehrere ausgelöste Effekte: Welcher kommt zuerst auf die Kette (löst zuletzt auf)?'), src: tr('Ausgelöste Effekte'),
                opts: mine.map((t, i) => ({ label: t.srcName, v: t.wid, card: t.srcId || undefined, ai: -i })), k: 'E:trigFirst', a: {}, keep: true });
            flushBatch(s); return;
        }
        if (mixed && !s.look && !s.puzzle && (isHuman(s, pid) || !aiOld(pid, 'trigorder'))) mine = trigBestOrder(s, pid, mine);
        mine.forEach(t => chainTrigger(s, t));
    }
    trigWindow(s);
}
// Beste Reihenfolge gleichzeitiger eigener Auslöser (CR 708.1a; der erste löst zuletzt auf): Reihenfolgen in Kopien bis zur nächsten Ruhe
// durchspielen und die Lage danach bewerten (evaluateState). Bis vier Auslöser alle Reihenfolgen, darüber: umgekehrt, jeder einmal ganz
// zuerst bzw. zuletzt und, wenn das etwas ändert, von der besten aus Nachbarn tauschen. Ist alles gleich gut, bleibt die Grundordnung:
// Kartenzug löst zuerst auf (mehr Wissen für die übrigen Wahlen). Eigenes Deck und Gegnerdeck sind in den Kopien neu gemischt
// (aiDeterminize) – das Spiel verrät und nutzt nicht, was als Nächstes gezogen wird; alle Reihenfolgen sehen denselben Zufall.
// Grenze: Zahl der Versuche, im Browser zusätzlich die Uhr (Tablet).
const TRIG_ORDER_N = 30, TRIG_ORDER_MS = 250, TRIG_ORDER_EDGE = 0.05;
// Bewertung einer Reihenfolge (Indizes in mine) in einer Kopie: Funktion o → Wert; null wenn nicht möglich
function trigProber(s, pid, mine) {
    const at = mine.map(t => s.waitTrig.indexOf(t)), seed = (s.turn || 0) * 7919 + s.chain.length * 31 + pid;
    const root = cloneState(s); root._batch = [];
    if (typeof aiDeterminize === 'function') { try { aiDeterminize(root, pid, seed); } catch (e) { return null; } }
    return o => {
        const rnd = Math.random;
        try {
            Math.random = seededRandom(seed);
            const c = cloneState(root), w = at.map(i => c.waitTrig[i]);
            for (const i of o) chainTrigger(c, w[i]);
            addWaitingTriggers(c); process(c); autoResolve(c); return evaluateState(c, pid);
        } catch (e) { return -Infinity; } finally { Math.random = rnd; }
    };
}
function trigBestOrder(s, pid, mine) {
    const draws = t => /\bdraws? /i.test((CARDS[t.srcId] || {}).text || '') ? 1 : 0;
    const base = mine.map((t, i) => i).sort((a, b) => draws(mine[a]) - draws(mine[b]) || a - b), n = base.length, order = o => o.map(i => mine[i]);
    if (typeof evaluateState !== 'function' || typeof seededRandom !== 'function') return order(base);
    const t0 = performance.now(), value = trigProber(s, pid, mine); if (!value) return order(base);
    const seen = new Map(); let best = base, bv = -Infinity, differs = false;
    const left = () => seen.size < TRIG_ORDER_N && (RESPOND_COUNT || performance.now() - t0 < TRIG_ORDER_MS);
    const probe = o => {
        const key = o.join(); if (seen.has(key) || seen.size && !left()) return;
        const v = value(o); seen.set(key, v);
        if (seen.size > 1 && Math.abs(v - bv) > TRIG_ORDER_EDGE) differs = true;
        if (v > bv + (seen.size > 1 ? TRIG_ORDER_EDGE : 0)) { bv = v; best = o; }
    };
    probe(base); probe(base.slice().reverse());
    if (n <= 4) {
        const all = (rest, o) => { if (!rest.length) probe(o); else rest.forEach((x, i) => all([...rest.slice(0, i), ...rest.slice(i + 1)], [...o, x])); };
        all(base, []);
    } else {
        for (const x of base) { const r = base.filter(y => y !== x); probe([...r, x]); probe([x, ...r]); }
        for (let more = differs; more && left();) {
            const from = best;
            for (let i = 0; i + 1 < n; i++) { const o = from.slice(); [o[i], o[i + 1]] = [o[i + 1], o[i]]; probe(o); }
            more = best !== from;
        }
    }
    if (s.real) D(s, 'ai', `trigger order P${pid}: ${differs ? 'best of' : 'irrelevant, tried'} ${seen.size} (${Math.round(performance.now() - t0)} ms), resolves: ${order(best).reverse().map(t => t.srcName).join(' > ')}`, { pid });
    return order(best);
}
// Stellt einer der wartenden Auslöser von pid beim Auflösen pid eine echte Frage (mindestens zwei Optionen)? In einer Kopie geprüft,
// Fragen anderer Karten zählen nicht (Quelle per Name bzw. Schlüssel "id:…")
function trigAsksPlayer(s, pid, mine, apply) {
    const names = new Set(mine.map(t => t.srcName)), ids = new Set(mine.map(t => String(t.srcId)));
    try {
        const c = cloneState(s); c.humans = (s.humans || []).slice(); c.trigProbe = true;   // Kopie: Menschen bleiben Menschen (sonst entscheidet die KI sofort mit); Fenster passen gleich (priorityStep)
        apply(c, mine[0]);
        for (let n = 0; n < 300; n++) {
            process(c); const d = c.pending; if (!d) break;
            if (d.kind !== 'priority' && d.pid === pid && d.opts.filter(o => o.v !== '__cancel').length > 1
                && (names.has(d.src) || ids.has(String(d.k || '').split(':')[0]))) return true;
            c.pending = null;
            if (d.kind === 'priority') passPriority(c); else c.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(c, d) });
        }
    } catch (e) { return true; }
    return false;
}
// Ändert eine Wahl etwas? Jede Option in einer Kopie anwenden (apply(kopie, option)), alles bis zur nächsten Ruhe
// durchspielen – mit gleichem Zufall – und die Ergebnisse vergleichen. Nur dann lohnt es, den Spieler zu fragen.
function choiceMatters(s, opts, apply) {
    if (typeof seededRandom !== 'function') return true;
    const seed = Math.floor(Math.random() * 2147483647), rnd = Math.random;
    let first = null;
    try {
        for (const o of opts) {
            const c = cloneState(s);
            Math.random = seededRandom(seed);
            apply(c, o); process(c); autoResolve(c);
            const sig = choiceSig(c);
            if (first === null) first = sig; else if (sig !== first) return true;
        }
    } catch (e) { return true; } finally { Math.random = rnd; }
    return false;
}
function choiceSig(c) {
    const ids = a => a.map(x => x.id).sort().join(',');
    const chars = a => a.map(x => x.id + ':' + (x.damage || 0) + ':' + !!x.exhausted + ':' + atkOf(c, x, {}) + '/' + hpOf(c, x)).sort().join(',');
    return JSON.stringify([c.gameOver, c.winner, c.activePlayer, c.chain.length, ...allPl(c).map(p => [chars([p.hero]), ids(p.hand), chars(p.allies), ids(p.graveyard), p.deck.length,
        p.resources.map(r => !!r.exhausted + ':' + r.faceUp).sort().join(','), ids(p.ongoing || []), p.hero.weapons.map(w => w.id + ':' + !!w.exhausted + ':' + weaponAtk(c, w, {})).join(','), ids(p.hero.armors) + p.hero.armors.map(x => !!x.exhausted).join('')])]);
}
function chainTrigger(s, t) {
    s.waitTrig = s.waitTrig.filter(x => x !== t);
    s.chain.push({ kind: 'trigger', id: newUid('t_'), pl: t.pid, src: t.src, srcId: t.srcId, srcName: t.srcName, steps: t.steps, label: tr('Ausgelöster Effekt') });
}
// Danach bekommt der Zugspieler Priorität (CR 410.5)
function trigWindow(s) {
    if (s.win) { s.win.prio = s.activePlayer; s.win.passes = 0; }
    else s.win = { prio: s.activePlayer, passes: 0 };
}
EK.trigFirst = (s, a, wid) => {
    const t = (s.waitTrig || []).find(x => x.wid === wid); if (t) chainTrigger(s, t);
    if (!s.waitTrig.length) trigWindow(s);   // sonst geht es beim nächsten Durchlauf mit den übrigen weiter
};
const EV = {};   // engine-eigene Reaktionen auf Ereignisse

// Entscheidung anfordern. dec = {pid, prompt, opts:[{label, v, ai}], k:'id:name' | 'E:name', a:{...}, src}
function ask(s, dec) { q(s, { op: 'ask', dec }); }
// Ziel eines ausgelösten Effekts erst beim Auflösen gewählt (mustPick/mayPick, dec.tgt): "becomes targeted" gilt auch hier, nicht nur
// beim Spielen einer Karte/Kraft (finishPrep). Meldet "targeted" vor der Wirkung – Escape Artist kann so noch fliehen, Ozumat und
// Sunwalker Dezco lösen aus. Liefert true, wenn gemeldet wurde (dann läuft die Wirkung als eigener Schritt nach den Auslösern).
// Ist eine Abfrage eine Zielwahl? Kartentext sagt "target", die Frage ist keine reine Auswahl ("Welcher deiner …", "Wähle …" – außer
// sie nennt das Ziel) und es werden gerade keine Kosten bezahlt (chainPrep). Gilt für Abfragen ohne eigenes dec.tgt (mustPick/mayPick setzen es).
const TGT_CHOICE = /^(Welche|Welchen|Welcher|Welches|Wie|Wähle|Which|How|Choose)\b/;
function promptIsTarget(prompt) { const p = String(prompt || '').replace(/^[^:]*: /, ''); return /Ziel|target/i.test(p) || !TGT_CHOICE.test(p); }
let TGT_BY_NAME = null;
function askIsTarget(s, d) {
    if (s.chainPrep || !promptIsTarget(d.prompt)) return false;
    const id = +String(d.k || '').split(':')[0];
    if (!TGT_BY_NAME) { TGT_BY_NAME = new Map(); for (const c of Object.values(CARDS)) if (!TGT_BY_NAME.has(c.name)) TGT_BY_NAME.set(c.name, c); }
    const cd = (id && CARDS[id]) || TGT_BY_NAME.get(d.src);
    return !!(cd && /\btargets?\b/i.test(cd.text || '') && (d.opts || []).some(o => typeof o.v === 'string' && findCharacter(s, o.v)));
}
function noteTargetPick(s, d, v) {
    if (!d || s.chainPrep || !(d.tgt === undefined ? askIsTarget(s, d) : d.tgt) || typeof v !== 'string' || !findCharacter(s, v)) return false;
    evt(s, 'targeted', { uids: [v], pl: d.pid, item: null });
    return true;
}
// Wahl ausführen: Löst die Zielwahl Effekte aus (Escape Artist …, CHAIN_EVENTS → waitTrig), wartet die Wirkung als eigenes Kettenglied
// darunter – die ausgelösten Effekte kommen darüber und lösen zuerst auf (wie beim Spielen, CR 410). front: in die Warteschlange vorn (doAction)
function runPick(s, d, v, wear, front) {
    const n = (s.waitTrig || []).length, step = { op: 'call', k: d.k, a: d.a, v, ...(wear ? { wear } : {}) };
    if (!noteTargetPick(s, d, v)) { if (front) s.queue.unshift(step); else callK(s, d.k, d.a, v); return; }
    if ((s.waitTrig || []).length > n) s.chain.push({ kind: 'trigger', id: newUid('t_'), pl: d.pid, src: null, srcId: +String(d.k).split(':')[0] || null, srcName: d.src || tr('Ausgelöster Effekt'), steps: [step], label: tr('Ausgelöster Effekt') });
    else if (front) s.queue.unshift(step); else q(s, step);
}
const PICK_HOLD = [];   // (s, k, a, v) => true: Wahl wird erst später ausgeführt (Abenteuermodus: gewählte verdeckte Karte deckt sich zuerst auf)
function callK(s, k, a, v) {
    if (s.adv && v && PICK_HOLD.some(f => f(s, k, a, v))) return;
    if (s.resLink && v) s.resLink.tg.push(...[].concat(v).filter(u => typeof u === 'string'));
    const [id, name] = k.split(':');
    if (id === 'E') return EK[name](s, a, v);
    const f = FX[id]; if (!f || !f.k || !f.k[name]) throw new Error('Fortsetzung fehlt: ' + k);
    return f.k[name](s, a, v);
}

// Schritt aus der Wirkung einer getragenen Ausrüstung (st.wear): der Träger bleibt für die ganze Wirkung "your hero"; Schaden, Kampf und Zug laufen normal
function execStep(s, st) {
    if (!st.wear) return WEAR || WEAR_CARRY ? wearRun(null, () => execStepNow(s, st)) : execStepNow(s, st);
    const n = (s.delayed || []).length;
    wearRun(st.wear, () => { if (!['call', 'trig', 'ask', 'resolveTop'].includes(st.op)) WEAR = null; execStepNow(s, st); });
    (s.delayed || []).slice(n).forEach(d => { if (!d.wear) d.wear = st.wear; });
}
function execStepNow(s, st) {
    s._batch = [];
    switch (st.op) {
        case 'ask': {
            const d = st.dec;
            d.opts = expandPlayerOpts(s, d.pid, (d.opts || []).filter(Boolean));
            if (s.real) D(s, 'ask', `${'P' + d.pid} decides "${DL_EN(String(d.prompt || ''))}"${d.src ? ' [' + DL_EN(String(d.src)) + ']' : ''} k=${d.k} · ${d.opts.length} option(s): ${d.opts.map(o => DL_EN(String(o.label)) + (typeof o.ai === 'number' ? ` (ai ${Math.round(o.ai * 100) / 100})` : '')).join(' | ')}`, { pid: d.pid, hid: d.pid, pub: `${'P' + d.pid} decides "${DL_EN(String(d.prompt || ''))}" (${d.opts.length} options)` });
            if (!d.opts.length) { if (s.real) D(s, 'pick', `no options -> ${d.none !== undefined ? JSON.stringify(d.none) : 'skipped'}`, { pid: d.pid }); if (d.none !== undefined) callK(s, d.k, d.a, d.none); break; }
            if (d.opts.length === 1 && d.auto !== false && !d.keep) {
                // Einzige Möglichkeit: der Mensch soll sehen, was gewählt wurde (ui.js autoPickFx, Fadenkreuz rastet ein) – nicht beim Waffenschlag (jeder Angriff)
                const o = d.opts[0], uid = o.heroUid || (typeof o.v === 'string' ? o.v : null);
                if (uid && isReal(s) && isHuman(s, d.pid) && d.k !== 'E:strikeDo' && locate(s, uid)) fxEvent(s, { t: 'auto', uid, pid: d.pid });
                if (s.real) D(s, 'pick', `auto (only option): "${DL_EN(String(o.label))}"`, { pid: d.pid, hid: d.pid, pub: 'auto (only option)' });
                runPick(s, d, o.v, st.wear); break;
            }
            if (isHuman(s, d.pid)) {
                if (d.cancel && !d.opts.some(o => o.v === '__cancel')) d.opts.push({ label: tr('Abbrechen'), v: '__cancel', ai: -1e9 });
                s.pending = { kind: 'choose', ...d, ...(st.wear ? { wear: st.wear } : {}) }; break;
            }
            const v = WEAR ? wearRun(null, () => aiPick(s, d)) : aiPick(s, d);
            if (s.real) { const o = d.opts.find(x => sameV(x.v, v)); D(s, 'pick', `CPU ${'P' + d.pid} picks "${o ? DL_EN(String(o.label)) : JSON.stringify(v)}"`, { pid: d.pid, hid: d.pid, pub: `CPU ${'P' + d.pid} picks (hidden)` }); }
            // Entscheidungen der CPU (Protector, Ziele …) beenden Rückgängig nicht mehr (Nutzer 27.12.2026: "ICH MÖCHTE WEITER ZURÜCKGEHEN");
            // nur was dabei Verdecktes zeigt (Karte verlässt die Gegnerhand, Deck), stoppt es – undoVerdict
            runPick(s, d, v, st.wear); break;
        }
        case 'dmg': dmgStep(s, st); break;
        case 'dmgApply': dmgApply(s, st); break;
        case 'trig': {
            if (st.id !== undefined) { const f = FX[st.id]; if (f && f.k && f.k[st.k]) f.k[st.k](s, st.a || {}); }
            else if (EK[st.k]) EK[st.k](s, st.a || {});
            break;
        }
        case 'call': callK(s, st.k, st.a || {}, st.v); break;
        case 'resolveTop': resolveTop(s); break;
        case 'battle': battleStep(s, st.step); break;
        case 'turn': turnStep(s, st.step); break;
        case 'fkDraw': fkDraw(s, st.pid); break;
        case 'window': openWindow(s, st.first || s.activePlayer, st.reason); break;   // parkt den Rest der Warteschlange
        default: throw new Error('Unbekannter Schritt ' + st.op);
    }
    if (s._batch.length) s.queue.unshift(...s._batch);
    s._batch = [];
}

// ---------------------------------------------------------------- Hauptschleife
// Selbstheilung (Nutzer 20.12.2026: "wenn das Spiel nicht weiterläuft, ist das das Schlimmste – viel schlimmer als ein kleiner Fehler"):
// Läuft die Schleife PROCESS_GUARD Schritte ohne Halt, wird nur das Glied übersprungen, das sich wiederholt (unstickLoop), und es geht
// weiter – notfalls mit dem nächsten Zugschritt (resumeStalled). Jeder Eingriff: 'err' im Detail-Log und automatische Bug-Meldung.
const PROCESS_GUARD = 50000, PROCESS_TRACE = 200, PROCESS_FIXES = 8;
function process(s) { return WEAR || WEAR_CARRY ? wearRun(null, () => processNow(s)) : processNow(s); }
function processNow(s) {
    let guard = 0, trace = null, fixes = 0;
    flushBatch(s);   // Schritte, die außerhalb eines Schritts erzeugt wurden (z. B. Tests, Setup)
    while (!s.gameOver) {
        if (++guard > PROCESS_GUARD) {
            if (s.real && typeof dlDiff === 'function') dlDiff(s);
            if (++fixes > PROCESS_FIXES) { unstickLoop(s, ['hard|'], 99); if (s.real && typeof dlDiff === 'function') dlDiff(s); return; }
            unstickLoop(s, trace, fixes);
            guard = 0; trace = null; continue;
        }
        if (s.pending) return;
        // Kurz vor dem Abbruch mitschreiben, welcher Zweig läuft – daran erkennt unstickLoop das Glied, das sich wiederholt
        const rec = guard > PROCESS_GUARD - PROCESS_TRACE ? (trace = trace || []) : null;
        if (s.queue.length) {
            const st = s.queue.shift();
            if (s.unstick && s.unstick.turn === s.turn && s.unstick.q[stepKey(st)]) continue;   // übersprungenes Schleifen-Glied (unstickLoop)
            if (rec) rec.push('q|' + stepKey(st));
            execStep(s, st); if (s.real && s.chain.length) noteIntr(s); continue;
        }
        if (stateBased(s)) { if (rec) rec.push('sb|' + (s._sbRule || '?')); continue; }
        if (s.waitTrig && s.waitTrig.length) { if (rec) rec.push('trig|' + (s.waitTrig[0].srcName || '') + '#' + (s.waitTrig[0].srcId || '')); addWaitingTriggers(s); continue; }
        if (s.win) { if (rec) rec.push('win|' + (s.win.reason || '') + (s.chain.length ? '/' + chainDesc(s, s.chain[s.chain.length - 1]) : '')); if (s.real && typeof dlDiff === 'function') dlDiff(s); if (priorityStep(s)) continue; return; }
        if (s.chain.length) { if (rec) rec.push('chain|'); s.win = { prio: s.activePlayer, passes: 0 }; continue; }
        if (s.battle) { if (rec) rec.push('battle|' + s.battle.step); const before = s.battle.step; battleStep(s, s.battle.step); if (s.battle && s.battle.step === before && !s.queue.length && !s.pending && !s.win) { endBattle(s, tr('Kampf hing')); } continue; }
        if (fixes && resumeStalled(s, 'after loop fix')) continue;                                 // Zugschritt bei der Reparatur verloren: weiter im Zug
        if (s.real && typeof dlDiff === 'function') dlDiff(s);
        return;
    }
    if (s.real && typeof dlDiff === 'function') dlDiff(s);
}
function stepKey(st) { return st.op + ':' + (st.k || st.step || '') + (st.id !== undefined ? '#' + st.id : ''); }
// Schleife lösen: das häufigste Glied der letzten Schritte überspringen. n = wievielte Reparatur in diesem process-Aufruf (ab 5: alles räumen).
function unstickLoop(s, trace, n) {
    const cnt = {}; for (const k of trace || []) cnt[k] = (cnt[k] || 0) + 1;
    const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 'hard|';
    let kind = top.slice(0, top.indexOf('|')), what = top.slice(top.indexOf('|') + 1), fix;
    if (n > 4) kind = 'hard';
    const u = s.unstick && s.unstick.turn === s.turn ? s.unstick : (s.unstick = { turn: s.turn, q: {}, sb: {} });
    if (kind === 'q') {
        // Schritt für den Rest des Zuges überspringen (auch einen, der sich abwechselnd mit einem anderen neu einreiht); Zugschritte nur
        // aus der Warteschlange nehmen – den Zug treibt danach resumeStalled weiter
        if (!what.startsWith('turn:')) u.q[what] = 1;
        s.queue = s.queue.filter(st => stepKey(st) !== what); s._batch = [];
        fix = `skipped step ${what} for this turn`;
    } else if (kind === 'sb') { u.sb[what] = 1; fix = `state-based rule ${what} off for this turn`; }
    else if (kind === 'trig') { s.waitTrig = []; fix = 'dropped waiting triggers'; }
    else if (kind === 'win' && s.chain.length) {
        const it = s.chain.pop(), w = s.win; fix = `skipped chain link ${chainDesc(s, it)}`;
        s.win = w && w.reason && w.reason !== 'action' ? { prio: s.activePlayer, passes: 0, reason: w.reason, after: w.after } : null;
    } else if (kind === 'win' && s.win) { closeWindow(s); fix = 'closed priority window'; }
    else if (kind === 'chain' && s.chain.length) { fix = `skipped chain link ${chainDesc(s, s.chain.pop())}`; }
    else if (kind === 'battle' && s.battle) { endBattle(s, tr('Kampf hing')); fix = 'ended combat'; }
    else {
        // Alles räumen, nur den Zug weitertreiben: der erste anstehende Zugschritt bleibt, Zustandsregeln ruhen bis Zugende
        const next = [...s.queue, ...((s.win && s.win.after) || [])].find(st => st.op === 'turn');
        s.queue = next ? [next] : []; s._batch = []; s.win = null; s.chain = []; s.chainPrep = null; s.waitTrig = []; s.pending = null;
        if (s.battle) s.battle = null;
        u.sb['*'] = 1; fix = 'cleared queue, chain and triggers';
    }
    const msg = `ENGINE LOOP ABORTED (${PROCESS_GUARD} steps): ${[...new Set(trace || [])].slice(0, 8).join(' | ')} -> ${fix}`;
    D(s, 'err', msg); console.error('Engine-Schleife abgebrochen', msg);
    if (s.real && typeof dlAutoBug === 'function') dlAutoBug(s, 'engloop:' + top, 'AUTO: ' + msg + ` (turn ${s.turn}, phase ${s.phase})`);
}
// Partie steht still: nichts in Warteschlange, Kette, Fenster oder Kampf, keine offene Frage – aber nicht in der Aktionsphase. Kommt im
// regulären Ablauf nie vor (jeder Zugschritt reiht den nächsten ein); dann mit dem nächsten Zugschritt weiter. true = angestoßen.
function resumeStalled(s, why) {
    if (s.gameOver || s.pending || s.queue.length || s.win || s.chain.length || s.battle || (s.waitTrig && s.waitTrig.length) || s.phase === 'main') return false;
    const step = s.phase === 'start' ? 'draw' : s.phase === 'end' ? 'wrapUp' : 'main';
    const msg = `GAME STALLED in phase ${s.phase} of turn ${s.turn} (${why}) -> continuing with turn step ${step}`;
    D(s, 'err', msg);
    if (s.real && typeof dlAutoBug === 'function') dlAutoBug(s, 'stall:' + s.phase, 'AUTO: ' + msg);
    s.queue.push({ op: 'turn', step });
    return true;
}
// Zug zwangsweise beenden (CPU kann ihn regulär nicht beenden und hat keine Aktion mehr): Rest des Zuges verwerfen, End-Phase
function forceEndTurn(s, why) {
    if (s.gameOver) return;
    const msg = `FORCED END OF TURN ${s.turn} for P${s.activePlayer} (${why})`;
    D(s, 'err', msg);
    if (s.real && typeof dlAutoBug === 'function') dlAutoBug(s, 'forceEnd:' + why, 'AUTO: ' + msg);
    s.queue = []; s._batch = []; s.win = null; s.chain = []; s.chainPrep = null; s.pending = null; s.battle = null; s.waitTrig = [];
    s.phase = 'end'; s.queue.push({ op: 'turn', step: 'endPhase' });
}
function isIdle(s) { return !s.gameOver && !s.pending && !s.queue.length && !s.win && !s.chain.length && !s.battle && s.phase === 'main'; }

// Zustandsbasierte Aktionen: tödlicher Schaden, Einzigartigkeit
const STATE_FIX = [];
STATE_FIX.push(s => { const t = pxTypesNow(s); for (const p of allPl(s)) for (const c of p.allies) pxSync(s, c, t); return false; });   // PX-238 (pxSync)
// Anhänge an Ressourcen (Incapacitate 14090, Desecrated Ground 37030): verlässt die Ressource die Ressourcenreihe auf irgendeinem Weg
// (zerstört, auf die Hand, ins Deck …), geht der Anhang in den Friedhof (CR 410.6c) – zentral in stateBased, nicht nur bei resDestroyed
const RES_ATTACH_IDS = new Set([14090, 37030]);
const RES_NO_FACEUP = [];   // Desecrated Ground (Set mists): "Attached resource can't be turned face up by cards or effects."
function resFaceUpOk(s, uid) { return !RES_NO_FACEUP.some(f => f(s, uid)); }
const SNAP_EXTRA = [];   // (s, Karte, Schnappschuss) => void: letzte bekannte Werte beim Verlassen des Spiels ergänzen
const HERO_DESTROY_SAVE = [];   // (s, p) => true: Ersatzeffekt auch für "destroy target hero" (destroy) – Warsong Gulch
const ALLY_SAVE = [];   // (s, Verbündeter) => true: tödlicher Schaden wurde ersetzt (Abenteuermodus: getragener Crystalline Brimstone Ring)
const HERO_SAVE = [];   // (s, p) => true: "If your hero would be destroyed, … instead" hat ersetzt (Zustand geändert)
const FATAL_ASK = [], FATAL_DEST = [];   // Ersatzeffekte für "would be destroyed by fatal damage" (Amaxi the Cruel): ASK fragt vorher (true = Frage gestellt), DEST liefert 'removed'
const SB_RULES = [];   // (s) => true: Regel eines Modus hat den Zustand geändert (Dungeon: keine Handkarten)
function stateBased(s) {
    let changed = false;
    for (const f of SB_RULES) if (f(s)) return true;
    // Regeln, die eine Endlosschleife verursacht haben, ruhen bis Zugende (unstickLoop); s._sbRule nennt die Regel, die zuletzt gegriffen hat
    const off = s.unstick && s.unstick.turn === s.turn ? s.unstick.sb : null, on = r => !off || !(off[r] || off['*']);
    if (on('fatal')) for (const p of allPl(s)) {
        // Gift of Nature (Set 7): "Allies you control can't be destroyed by fatal damage" (zerstört am Zugende, siehe FX[5040])
        const gon = unattachedOngoing(p, 5040).length > 0;
        const dead = gon ? [] : readScope(s, () => p.allies.filter(a => (a.damage || 0) >= hpOf(s, a) && !isIndestructible(s, a) && !(FX[a.id] && FX[a.id].noFatal && active(s, a))));   // Zorus (Set illidan)
        // "If an opposing ally would be destroyed by fatal damage, you may remove it from the game instead" (Amaxi the Cruel, cardfx21.js): erst wählen, dann ersetzen
        for (const a of dead) for (const f of FATAL_ASK) if (f(s, a)) { flushBatch(s); s._sbRule = 'fatal'; return true; }
        for (const a of dead) { const rfg = FATAL_DEST.some(f => f(s, a) === 'removed'); delete a.fatal21;
            if (s.advWear && ALLY_SAVE.some(f => f(s, a))) { changed = true; continue; }
            if (rfg) { L(s, tr`${a.name} wird aus dem Spiel entfernt.`, "log-hit", p.id); leavePlay(s, a, 'removed', { destroyed: false, cause: 'damage' }); changed = true; continue; }
            L(s, tr`💀 ${a.name}`, "log-hit", p.id); addValue(s, a.lastHitBy, 'kills', 1, 2 + (a.cost || 0), p.id); leavePlay(s, a, 'graveyard', { destroyed: true, cause: 'damage' }); changed = true; }
    }
    if (changed) { flushBatch(s); s._sbRule = 'fatal'; return true; }
    if (on('resAttach')) for (const p of allPl(s)) for (const o of [...(p.ongoing || [])]) if (o.attachedTo && RES_ATTACH_IDS.has(o.id) && !allPl(s).some(q => q.resources.some(r => r.card && r.card.uid === o.attachedTo))) { leavePlay(s, o, 'graveyard', { cause: 'hostLeft' }); changed = true; }
    if (changed) { flushBatch(s); s._sbRule = 'resAttach'; return true; }
    if (on('hero')) {
    // Held zerstört oder "decked" (aus leerem Deck ziehen müssen, CR 410.6b) – beide gleichzeitig: Unentschieden (CR 102.1a)
    // Reincarnation (Set 6): "If your hero would be destroyed, remove this ability from the game and remove all but 14 damage from your hero instead."
    // Beide Prüfungen in einem Nur-Lese-Durchgang; nach einer Reincarnation (Zustand geändert) neu prüfen
    const heroCheck = () => readScope(s, () => {
        const fatal = allPl(s).filter(p => !p.out && !p.decked && p.hero.damage >= hpOf(s, p.hero) && !isIndestructible(s, p.hero));
        return { fatal, dead: allPl(s).filter(p => !p.out && (p.decked || (fatal.includes(p) && !alliesOf(p).some(a => a.id === 263 && active(s, a))))) };
    });
    let hc = heroCheck(), reinc = false;
    for (const p of hc.fatal) { const r = unattachedOngoing(p, 4097)[0]; if (r && removeFromGame(s, r) !== false) { p.hero.damage = Math.min(p.hero.damage, 14); L(s, tr`Reincarnation: ${p.hero.name} überlebt mit 14 Schaden.`, '', p.id); reinc = true; } }
    for (const p of hc.fatal) if (p.hero.damage >= hpOf(s, p.hero) && HERO_SAVE.some(f => f(s, p))) reinc = true;   // Crystalline Brimstone Ring (Set Aftermath)
    if (reinc) hc = heroCheck();
    const heroDead = hc.dead;
    s._sbRule = 'hero';
    if (s.pids && heroDead.length) { for (const p of heroDead) eliminate(s, p.id, p.decked ? 'DECKOUT' : tr`${p.hero.name} ist gefallen.`); return true; }
    if (heroDead.length === 2) { s.gameOver = true; s.winner = null; L(s, tr('Unentschieden!')); return true; }
    if (heroDead.length === 1) { const p = heroDead[0]; lose(s, p.id, p.decked ? 'DECKOUT' : tr`${p.hero.name} ist gefallen.`); return true; }
    }
    for (let i = 0; i < STATE_FIX.length; i++) if (on('fix' + i) && STATE_FIX[i](s)) { flushBatch(s); s._sbRule = 'fix' + i; return true; }   // Set drums: "while … remains under your control" (Brelnor)
    // CR 410.6f: Zähler auf verdeckten Ressourcen entfernen (betrifft hier nur Locations mit capture counters)
    for (const p of allPl(s)) for (const r of p.resources) if (!r.faceUp && r.card && r.card.type === 'Location' && r.card.counters && Object.keys(r.card.counters).length) r.card.counters = {};
    // "You can control any number of locations" (Magnificent Flying Carpet): LOC_ANY
    // CR 410.6g: mehr als eine offene Location – eine behalten, die übrigen verdeckt umdrehen
    if (on('loc')) for (const p of turnOrder(s).map(i => getPlayer(s, i))) {
        const ls = locsOf(p);
        if (ls.length > 1 && !LOC_ANY.some(f => f(s, p))) {
            ask(s, { pid: p.id, prompt: tr('Du darfst nur eine offene Location haben: Welche bleibt offen?'), src: 'Location',
                opts: ls.map(r => ({ label: r.card.name, v: r.card.uid, ai: (r.card.joinedTurn || 0) + Object.values(r.card.counters || {}).reduce((a, b) => a + b, 0) })), k: 'E:keepLocation', a: { pid: p.id } });
            flushBatch(s); s._sbRule = 'loc'; return true;
        }
    }
    // Unique + Tag-Limits (Pet(1), Totem-Tags, Ausrüstungsplätze)
    if (on('limit') && !LIMIT_OFF.some(f => f(s))) for (const p of turnOrder(s).map(i => getPlayer(s, i))) {   // Zugspieler repariert zuerst (CR 414.2)
        const v = findLimitViolation(s, p);
        if (v) {
            // limit: Regeltext + wie viele bleiben dürfen – die Oberfläche fragt „Welche Karte willst du behalten?“ (CR 414.3b: "You choose which one to keep")
            ask(s, { pid: p.id, prompt: tr`${v.label}: Wähle, welche Karte zerstört wird.`, src: v.label, destroy: true, limit: { rule: limitRule(v), keep: v.keep },
                opts: v.cards.map(c => ({ label: c.name, v: c.uid, ai: -(c.joinedTurn || 0) - cardValue(s, c) })), k: 'E:limitDestroy', a: {} });
            flushBatch(s); s._sbRule = 'limit'; return true;
        }
    }
    return false;
}
function flushBatch(s) { if (s._batch && s._batch.length) { s.queue.unshift(...s._batch); s._batch = []; } }
EK.placeFaceUp = (s) => { const r = s.resPrep; s.resPrep = null; if (!r) return; const p = getPlayer(s, r.pid), c = r.card;
    s.chain.push({ kind: 'resource', id: newUid('r_'), pl: p.id, res: c, faceUp: true, exh: !!r.exh, srcId: c.id, srcName: c.name, label: tr('Ressource') });
    L(s, tr`Ressource: ${c.name}`, '', p.id); evt(s, 'resFaceUp', { pid: p.id, uid: c.uid, id: c.id }); if (!r.extra) evt(s, 'handLeft', { pid: p.id, uid: c.uid }); s.win = linkWindow(s, p.id, s.win); flushBatch(s); };
EK.keepLocation = (s, a, uid) => { locsOf(getPlayer(s, a.pid)).forEach(r => { if (r.card.uid !== uid) { r.faceUp = false; L(s, tr`${r.card.name} wird verdeckt umgedreht (nur eine offene Location).`, '', a.pid); } }); };
EK.limitDestroy = (s, a, uid) => { const c = findCharacter(s, uid); if (c && c.type === 'Hero') { pes(s, ctrlOf(s, c), 'heroForm').forEach(m => { m.ended = true; }); return; } if (c) leavePlay(s, c, 'graveyard', { destroyed: true, cause: 'limit' }); };
// "Cards everywhere are Unique" (Eitrigg, Set wrathgate): (s) => true
const UNIQUE_ALL = [];
const LIMIT_OFF = [];   // (s) => true: Einzigartigkeit wird nicht repariert, weil keine Karte das Spiel verlassen kann (Potion of Temporary Immortality)
const TAG_LIMIT_EXTRA = [];   // (s, pid, Tag) => zusätzliche Anzahl ohne Karte im Spiel
// Nur lesend: in readScope (Dauereffekt-Quellen und Kontrolle je Karte einmal berechnet – lief bei jedem stateBased neu)
function findLimitViolation(s, p) { return readScope(s, () => findLimitViolationNow(s, p)); }
function findLimitViolationNow(s, p) {
    const all = [...p.allies, ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])];
    // Unique (414.3a)
    const uniq = {};
    for (const c of all) if (c.unique || (c.limitTags && c.limitTags.Unique) || (UNIQUE_ALL.length && UNIQUE_ALL.some(f => f(s)))) (uniq[c.name] = uniq[c.name] || []).push(c);
    for (const k in uniq) if (uniq[k].length > 1) return { label: `Unique (${k})`, cards: uniq[k], unique: k, keep: 1 };
    // Tags mit Zahl, z. B. Pet (1), Form (1), Earth Totem (1), Head (1), Ring (2) (414.3b)
    const tags = {};
    if (s.advWear) { const v = wornLimit(p); if (v) return v; }
    for (const c of all) {
        if (c.wearer) continue;
        const lt = c.limitTags || {};
        for (const t in lt) (tags[t] = tags[t] || { lim: lt[t], cards: [] }).cards.push(c);
    }
    if (pes(s, p.id, 'heroForm').some(m => !m.ended)) (tags.Form = tags.Form || { lim: 1, cards: [] }).cards.push(p.hero);   // Helden-Form (Set drums): "has Bear Form and Form (1)"
    const offH = p.hero.armors.filter(a => !a.wearer && a.limitTags && a.limitTags['Off-Hand']);
    for (const t in tags) {
        let lim = tags[t].lim;
        // Dual Wield (CR 406.2): zwei Einhand-Nahkampfwaffen statt einer Off-Hand-Ausrüstung
        if (t === 'Melee' && tags[t].cards.length >= 2 && !offH.length && (titanGrip(s, p.id) || (tags[t].cards.every(w => !w.twoHanded) && hasDualWield(s, p.id)))) lim = 2;   // Titan's Grip (Set 7): Two-Handed Dual Wield
        if (t === 'Ranged' && tags[t].cards.length >= 2 && hasRangedDualWield(s, p.id)) lim = 2;            // Ranged Dual Wield (Double Barrel, Set 6)
        lim += auraSum(s, 'tagLimit', p.id, t, tags[t].cards);                             // Goldenmoon: ein zusätzliches Pet
        if (t === 'Melee' && sextupleWield(s, p.id)) continue;   // Sextuple Wield: Hände zählen, siehe unten (CR 406.3)
        if (t === 'Melee' && tags[t].cards.every(w => !w.twoHanded) && infiniteWield(s, p.id)) lim = Math.max(lim, tags[t].cards.length);   // Infinite Wield (CR 406.5)
        for (const f of TAG_LIMIT_EXTRA) lim += f(s, p.id, t) || 0;                         // Deuce (Set icecrown): im Friedhof
        if (tags[t].cards.length > lim) return { label: `${t} (${tags[t].lim})`, cards: tags[t].cards, tag: t, base: tags[t].lim, keep: Math.max(1, lim) };
    }
    // Sextuple Wield (CR 406.3/406.3a): bis zu sechs Hände – Einhand 1, Zweihand 2, Off-Hand-Equipment 1; darüber eine Karte zerstören, dann neu prüfen
    if (sextupleWield(s, p.id)) {
        const melee = p.hero.weapons.filter(w => w.limitTags && w.limitTags.Melee), hands = melee.reduce((n, w) => n + (w.twoHanded ? 2 : 1), 0) + offH.length;
        if (hands > 6) return { label: 'Sextuple Wield', cards: [...melee, ...offH], hands: true, keep: melee.length + offH.length - 1 };
        return null;   // Zweihänder + Off-Hand erlaubt (CR 406.3a)
    }
    // Zweihänder + Off-Hand (414.3c)
    const two = p.hero.weapons.filter(w => !w.wearer && w.twoHanded), off = offH;
    if (two.length && off.length && !titanGrip(s, p.id)) return { label: tr('Zweihänder + Off-Hand'), cards: [...two, ...off], twoOff: true, keep: 1 };
    return null;
}
// Ausrüstungsplätze eines tragenden Verbündeten: dieselben Grenzen wie beim Helden, für jeden Träger getrennt
function wornLimit(p) {
    const eq = [...p.hero.weapons, ...p.hero.armors].filter(c => c.wearer);
    for (const u of new Set(eq.map(c => c.wearer))) {
        const mine = eq.filter(c => c.wearer === u), tags = {};
        for (const c of mine) for (const t in c.limitTags || {}) (tags[t] = tags[t] || { lim: c.limitTags[t], cards: [] }).cards.push(c);
        for (const t in tags) if (tags[t].cards.length > tags[t].lim) return { label: `${t} (${tags[t].lim})`, cards: tags[t].cards, tag: t, base: tags[t].lim, keep: Math.max(1, tags[t].lim) };
        const two = mine.filter(c => c.twoHanded), off = mine.filter(c => c.limitTags && c.limitTags['Off-Hand']);
        if (two.length && off.length) return { label: tr('Zweihänder + Off-Hand'), cards: [...two, ...off], twoOff: true, keep: 1 };
    }
    return null;
}
// Regel zu einer Einzigartigkeits-Verletzung als kurzer Satz (Auswahl „Welche Karte willst du behalten?“)
function limitRule(v) {
    if (v.unique) return tr`${v.unique} ist Unique: Man darf nur eine Karte mit diesem Namen im Spiel haben.`;   // CR 414.3a
    if (v.hands) return tr('Sextuple Wield: höchstens sechs Hände Nahkampfwaffen (Einhand = 1, Zweihand = 2, Off-Hand = 1).');   // CR 406.3
    if (v.twoOff) return tr('Man darf nicht zugleich eine Two-Handed-Waffe und Off-Hand-Equipment angelegt haben.');   // CR 414.3c
    const equip = v.cards.every(c => c.type === 'Weapon' || c.type === 'Armor' || c.type === 'Item');            // CR 414.3b
    if (v.keep === 1) return equip ? tr`Man darf nur ein ${v.tag} (${v.base}) Equipment angelegt haben.` : tr`Man darf nur eine Karte mit ${v.tag} (${v.base}) im Spiel haben.`;
    return equip ? tr`Man darf nur ${v.keep} ${v.tag} (${v.base}) Equipment angelegt haben.` : tr`Man darf nur ${v.keep} Karten mit ${v.tag} (${v.base}) im Spiel haben.`;
}

// ---------------------------------------------------------------- Prioritätsfenster
// Ein Fenster "parkt" die restlichen Schritte – sie laufen erst weiter, wenn das Fenster schließt (CR 410.4)
// Nach dem Hinzufügen eines Links bekommt der Spieler wieder Priorität (CR 410.2).
// Für den menschlichen Spieler gilt das als sofortiges "Passen" (Bedienkomfort) – der Gegner darf antworten.
// Einstellung „Priorität: Jedes Fenster“ je Spieler: online bringt der Gast seine eigene mit (s.stopAllP, online.js), sonst gilt s.stopAll
function stopAllOf(s, pid) { return s.stopAllP && s.stopAllP[pid] !== undefined ? !!s.stopAllP[pid] : !!s.stopAll; }
function linkWindow(s, pid, ow) {
    const w = { prio: pid, passes: 0, reason: ow ? ow.reason : undefined, after: ow ? ow.after : undefined };
    if (isHuman(s, pid) && !stopAllOf(s, pid)) { w.prio = nextPid(s, pid); w.passes = 1; }   // "Jedes Fenster": Priorität behalten (CR 410.1)
    return w;
}
function openWindow(s, first, reason) {
    if (s.win) return;
    s.win = { prio: first, passes: 0, reason, after: s.queue.splice(0) };
}
// Ein Passen gilt für das ganze Paket (Nutzer 21.12.2026: volles Feld, jede Fähigkeit löste viele Effekte aus und jeder einzelne fragte nach):
// Karte bzw. Angriff und alle Auslöser liegen schon zusammen auf der Kette, bevor jemand Priorität bekommt (CR 708.1b). Wer dann passt,
// passt im Voraus auch die Fenster nach jeder Auflösung (CR 410.4a), solange kein neues Glied dazukommt (Antwort, neuer Auslöser).
// s.pkgPass[pid] = Kennungen der Glieder, für die pid schon gepasst hat. Nicht bei „Jedes Fenster“ und in Puzzles.
function pkgPassed(s, pid) { const l = s.pkgPass && s.pkgPass[pid]; return !!(l && s.chain.length && s.chain.every(x => l.includes(x.id))); }
function pkgPass(s, pid) {
    const top = s.chain[s.chain.length - 1];
    if (!top || top.pl === pid || top.kind === 'resource' || s.puzzle || stopAllOf(s, pid) && isHuman(s, pid)) return;   // eigenes Glied oben: darauf wurde nicht gefragt
    s.pkgPass = { ...(s.pkgPass || {}), [pid]: s.chain.map(x => x.id) };
}
function closeWindow(s) { const w = s.win; s.win = null; if (w && w.after && w.after.length) s.queue.unshift(...w.after); }
function priorityStep(s) {
    const w = s.win;
    if (w.passes >= livePids(s).length) {
        if (s.chain.length) {
            s.queue.push({ op: 'resolveTop' });
            // Nach der Auflösung bekommt der Zugspieler wieder Priorität; das Fenster schließt erst nach
            // aufeinanderfolgendem Passen bei leerer Kette (CR 410.4). Ein Fenster der Aktionsphase ist
            // der Ruhezustand selbst – auch nach einer Antwort auf das Passen des Zugspielers (CR 502.2):
            // dann ist er wieder in seiner Aktionsphase, das Zugende fällt weg.
            if (w.reason && w.reason !== 'action') s.win = { prio: s.activePlayer, passes: 0, reason: w.reason, after: w.after };
            else s.win = null;
            return true;
        }
        closeWindow(s); return true;
    }
    const pid = w.prio;
    // Probe von trigAsksPlayer: dort passt jeder in jedem Fenster – die Antworten vorher auszurechnen, kostete im Raid viele Sekunden
    if (s.trigProbe) { passPriority(s); return true; }
    // Puzzle (puzzles.js): der Gegner antwortet nach Skript statt mit der KI
    if (s.puzzle && pid === 2 && !isHuman(s, pid) && typeof puzRespond === 'function') { const pa = puzRespond(s, pid); return respondDecide(s, pid, pa ? [{ a: pa }] : [], false); }
    if (!s.look && pkgPassed(s, pid) && !(isHuman(s, pid) && stopAllOf(s, pid))) { passPriority(s); return true; }
    // Vorausschau der KI (Kopien, cloneState): dort antwortet niemand – sonst rechnete jede Kopie wieder Kopien durch
    if (s.look && !isHuman(s, pid)) {
        // Ausspielen des Gegnerzugs (respondPlayout): an späteren Gelegenheiten anhalten, um die Antwort dort zu probieren
        if (_respondHalt && _respondHalt.s === s && _respondHalt.pid === pid && respondHaltAt(s, pid)) { s.pending = { kind: 'priority', pid, halt: true }; return false; }
        // Invocation ("This turn, resources you control have '[Activate] >>> Draw a card.'"): wer sie aktiviert hat, zieht danach mit
        // jeder bereiten Ressource – auch in der Vorausschau, sonst endete der Zug dort ungenutzt und die KI aktivierte sie nie
        const inv = typeof aiOld === 'function' && !aiOld(pid, 'invoc') && pes(s, pid, 'invoc5062').length && getPriorityActions(s, pid).find(a => a.type === 'ACTIVATE' && a.key === 'invoc5062');
        if (inv) { doAction(s, inv, pid); return true; }
        if (aiLookDefend(s, pid)) return true;
        passPriority(s); return true;
    }
    // Kartentests (stopAll): der Mensch hält in jedem Fenster an, in dem er etwas tun kann
    const stopAll = stopAllOf(s, pid);
    // Echte Partie (Browser, cpuAsyncRespond in main.js): die Antwort-Vorausschau einer CPU (respondOptions, bis zu 300 ms je Spieler, im Raid
    // für jeden CPU-Spieler) rechnet die Oberfläche im Hintergrund (Web Worker, main.js cpuThink) – sonst stand die Seite bei jeder
    // Karte still (Tablet/Handy erst recht). s.pending 'think' gehört niemandem (pid 0): keiner kann handeln, bis respondDecide weiterläuft.
    // Gleiche Entscheidung wie hier: der Worker ruft dieselbe respondOptions auf demselben Zustand auf.
    if (isReal(s) && !isHuman(s, pid) && typeof cpuAsyncRespond === 'function' && cpuAsyncRespond(s) && respondMoment(s, pid) && getPriorityActions(s, pid).length) { s.pending = { kind: 'think', pid: 0, who: pid }; return false; }
    const opts = stopAll && isHuman(s, pid) ? getPriorityActions(s, pid).map(a => ({ a })) : respondOptions(s, pid);
    return respondDecide(s, pid, opts, stopAll);
}
// Rest des Prioritätsschritts mit den Antworten opts (beste zuerst): passen, den Menschen fragen oder die beste Antwort spielen.
// true = weiter verarbeiten (process). Auch nach der Hintergrund-Rechnung (s.pending 'think', main.js cpuThink).
function respondDecide(s, pid, opts, stopAll) {
    const w = s.win;
    // Einmal pro Situation fragen: was der Mensch für diesen Link, diesen Angriff bzw. diesen Zugbeginn schon gepasst hat, kommt
    // dort nicht noch einmal (im Browser: 25 Fragen in einem Gegnerzug, dieselbe viermal je Angriff)
    const ctx = isHuman(s, pid) ? respondCtx(s, pid) : null;
    if (ctx && !stopAll && s.declinedTurn === s.turn) { const no = (s.declined || {})[ctx] || []; opts = opts.filter(o => !no.includes(respondKey(s, pid, o.a))); }
    if (!opts.length) { pkgPass(s, pid); passPriority(s); return true; }
    if (isHuman(s, pid) && s.real) D(s, 'prio', `human P${pid} has priority: ${opts.length} useful response(s)${w.reason ? ' window=' + w.reason : ''} chain=${s.chain.length}`, { pid });
    if (isHuman(s, pid)) {
        // Sinnvolle Antworten (beste zuerst) merken: die Oberfläche zeigt sie vorn und hebt sie hervor
        const good = (stopAll ? respondOptions(s, pid) : opts).map(o => respondKey(s, pid, o.a));
        // Aktionen, die absolut nichts bewirken (respondNoEffect), zeigt die Oberfläche gar nicht erst an (Nutzer 10.12.2026)
        const hide = stopAll ? [] : respondUselessKeys(s, pid, good);
        // Ist jede sinnvolle Antwort ausgeblendet (z. B. Lelora außerhalb eines Kampfs), gar nicht erst fragen (Nutzer 27.12.2026)
        if (!stopAll && opts.every(o => hide.includes(respondKey(s, pid, o.a)))) { pkgPass(s, pid); passPriority(s); return true; }
        s.pending = { kind: 'priority', pid, prompt: priorityPrompt(s, pid), reason: w.reason, good: [...new Set(good)], hide, ctx }; return false;
    }
    // Notbremse: dieselbe CPU-Antwort ohne Wirkung immer wieder im selben Fenster (Corki's Ransom: abschließbar, aber nicht bezahlbar –
    // eine Partie hing 56 Minuten). Mehr als 30 Antworten in einem Fenster gibt es regulär nicht: dann passen.
    const rk = respondKey(s, pid, opts[0].a), tried = w.cpuTried || (w.cpuTried = {});
    if ((tried[rk] = (tried[rk] || 0) + 1) > 30) { D(s, 'err', `CPU P${pid}: response "${rk}" repeated without effect – passing`, { pid }); passPriority(s); return true; }
    // Rückgängig endet nur, wenn die Antwort eine verdeckte Handkarte zeigt (Karte von der Hand); Kräfte und Quests sind öffentlich
    if (isReal(s)) { if (opts[0].a.type === 'PLAY_CARD' && !opts[0].a.gyUid) s._oppDecided = true; D(s, 'ai', `CPU P${pid} responds (best of ${opts.length}${typeof opts[0].gain === 'number' ? ', gain ' + Math.round(opts[0].gain * 100) / 100 : ''})`, { pid }); }
    doAction(s, opts[0].a, pid);
    return true;
}
// Vorausschau der KI: Verteidigungskräfte, die auf dem Verteidiger selbst stehen und nichts außer einer kleinen Zahlung kosten
// (Antikron the Unyielding: "If this ally is defending: Put 2 damage on your hero >>> Prevent all combat damage …"), nutzt der
// Verteidiger in den Kopien – sonst sah die KI einen Angriff, der den Verteidiger tötet, und griff vergeblich an.
// Kennzeichen: power.aiDefend(s, pid) → true, wenn sich die Kraft jetzt lohnt. Einmal je Kampf.
function aiLookDefend(s, pid) {
    const b = s.battle; if (!b || b.step !== 'damage' || s.chain.length) return false;
    // Mehrere Verteidiger (defUids): jeder eigene Verteidiger mit aiDefend-Kraft, je Verteidiger einmal pro Kampf
    const done = b.aiDefs || (b.aiDefs = []);
    for (const u of defUids(s)) {
        const d = findCharacter(s, u); if (!d || d.type !== 'Ally' || ctrlOf(s, d) !== pid || done.includes(u)) continue;
        const pw = ((FX[d.id] || {}).powers || []).find(p => p.aiDefend); if (!pw) continue;
        let ok = false; try { ok = !!pw.aiDefend(s, pid); } catch (e) { ok = false; }
        if (!ok) continue;
        const a = getPriorityActions(s, pid).find(x => x.type === 'ACTIVATE' && x.srcUid === d.uid && x.key === pw.key);
        if (!a) continue;
        done.push(u); doAction(s, a, pid); return true;
    }
    return false;
}
// Wann eine Antwort überhaupt in Frage kommt (kein Regelbestandteil – Passen ist immer erlaubt, CR 410.2):
//  - 'react': ein Link des Gegners liegt oben auf der Kette, oder ein Kampf steht im letzten Fenster vor dem
//    Kampfschaden (CR 602). Ein Angriffsvorschlag allein zählt nicht – reagieren kann man im Kampffenster.
//  - 'end': End-Fenster des gegnerischen Zugs bei leerer Kette. Bereite Ressourcen sind jetzt übrig (sie werden
//    im eigenen Ready-Schritt ohnehin bereit) – die letzte Gelegenheit, sie in diesem Zug zu nutzen.
//  - 'start': Ready- und Draw-Fenster des gegnerischen Zugs (CR 501.1a/501.2a) – vor allem, was der Gegner in diesem Zug
//    tut (Pin, Burgle); im Ready-Fenster nur, was vor dem Ziehen mehr bringt (Brain Freeze: "Players can't draw cards this turn").
//  - sonst nichts: eigenes Zugende, Passen in der Aktionsphase (CR 502.2: das End-Fenster folgt).
const AI_RESPOND_OWN_TRIG = new Set([127, 143]);
function respondMoment(s, pid) {
    const top = s.chain[s.chain.length - 1];
    // Auch auf einen gegnerischen Angriffsvorschlag: "can't attack" oder Ausschalten des Angreifers bricht ihn ab (CR 601.3)
    // Eigener Auslöser, der Handkarten verlangt (Infernal, Last Stand): vorher noch ziehen (Quest, Instant) – Nutzer 10.12.2026
    if (top && top.pl === pid && top.kind === 'trigger' && AI_RESPOND_OWN_TRIG.has(top.srcId)) return 'react';
    if (top) return top.pl !== pid && top.kind !== 'resource' ? 'react' : null;   // auf eine Ressource reagiert man nicht sinnvoll
    if (s.battle) return s.battle.step === 'damage' ? 'react' : null;
    // Zugbeginn/-ende nur im Zug eines Gegners (Mehrspieler/Raid: nicht bei Mitspielern – ihr Zug ist kein Anlass, und das eigene Bereitmachen folgt nicht direkt)
    if (s.win && s.win.reason === 'end' && isFoePid(s, pid, s.activePlayer)) return 'end';
    if (s.win && (s.win.reason === 'draw' || s.win.reason === 'ready') && isFoePid(s, pid, s.activePlayer) && !aiOld(pid, 'start')) return 'start';
    return null;
}
// Sinnvolle Antworten für pid, beste zuerst: [{a, gain}]. Der Mensch wird nur gefragt, wenn es eine gibt; die KI
// spielt die beste. Für jede Instant-Karte, Kraft und Quest wird gleich bewertet (evaluateState):
//  - 'react': die Antwort muss jetzt mehr bringen als Passen UND mehr als dieselbe Antwort nach der Auflösung
//    (Counterspell, Schaden verhindern, Kampftricks). Was danach genauso gut geht (Innervate), hält nicht an.
//  - 'end': die Antwort muss mehr bringen als Passen (die Ressourcen wären sonst verschenkt).
const RESPOND_MAX = 8;
// Tempo am gegnerischen Zugende: die Ressourcen werden im eigenen Ready-Schritt ohnehin bereit – was jetzt bezahlt wird,
// fehlt im eigenen Zug nicht (Cat Form, Blessing of Might, Battle Shout am Ende des Gegnerzugs). Je ausgegebene Ressource.
// Reaktionskarten bleiben über ihren Haltewert (handCardValue/AI_HOLD_DEF) trotzdem eher auf der Hand.
// Nur für den Menschen (er entscheidet selbst): bei der KI drehte es im Vergleich 18 Partien zur Niederlage, 7 zum Sieg – sie
// verbrauchte am Zugende Karten, die später mehr gebracht hätten.
const RESPOND_TEMPO = 0.6;function respondSpent(s, pid, a) {
    // Gemessen, sobald die Antwort auf der Kette liegt (bezahlt ist) – später im eigenen Ready-Schritt wären die Ressourcen
    // schon wieder bereit (so maß es vorher immer 0, das Tempo wirkte nie)
    const c = cloneState(s), n0 = c.chain.length, before = getReadyRes(getPlayer(s, pid));
    try {
        doAction(c, a, pid);
        for (let g = 0; g < 300 && c.queue.length && c.chain.length <= n0; g++) {
            if (c.pending) { const d = c.pending; c.pending = null; c.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(c, d) }); }
            execStep(c, c.queue.shift());
        }
    } catch (e) { return 0; }
    return Math.max(0, before - getReadyRes(getPlayer(c, pid)));
}
// Vergleich alte gegen neue CPU (Simulation, bin/aicompare.js): AI_LEGACY[pid] = true schaltet für diesen Spieler die
// Antwort-Zeitpunkte ab (Zugbeginn, Zug-Vorausschau bei Reaktionen, halber Haltewert) und in ai.js das Mana-Zurückhalten für
// Zugbeginn-Karten und Everlasting Cold. Regel-Fixes gelten für beide.
// Einzeln abschaltbar (Messung, welche Änderung wie viel bringt): AI_LEGACY[pid] = { start: true, … } – Merkmale: start
// (Zugbeginn-Fenster), react (Zug-Vorausschau bei Reaktionen), tempo (Zugende), noHold (kein aiHoldValue in Antwort-Vergleichen),
// half (halber Haltewert), reactive (Mana für Zugbeginn-Karten halten), cold (Everlasting Cold); Bewertung (ai.js): oppres
// (gegnerische Ressourcen), handdelay (Handkarten nach Wartezeit), holddef (kleinere Haltewerte defensiver Instants), kwscale (Stealth je ATK, Untargetable anteilig wie bei Forge), lethalprot (Protectors in der Tödlich-Schwelle), plan (Deck-Plan aggro/control, aiDeckPlan), persona (Spielstile der CPU, AI_PERSONAS), readyw (alter fester Bonus für bereiten Helden/bereite Waffe), teamhelp (Raid/Dungeon: Protector über alle Angriffe des Zuges, Vortritt für den besseren Mitspieler-Protector, Mitspieler-Bewertung mit Hand, Ressourcen und Allies), reattack (Allies, die sich nach dem Angriff bereit machen: ATK 1,5-fach), indestrhp (unzerstörbarer Held mit Minus-Leben zählt als 0: Majordomo), flipthreat (ungenutzter Klau-Flip des Gegners als feste Drohung: Xia), reslethal (Ressource legen, wenn erst sie Lethal ermöglicht – nur in sonst verlorener Lage), strikeprev (kein Waffenschlag, wenn der Kampfgegner allen Schaden verhindert)
const AI_LEGACY = { 1: false, 2: false };
const aiOld = (pid, f) => AI_LEGACY[pid] === true || !!(AI_LEGACY[pid] && AI_LEGACY[pid][f]);
// CPU: faire Sicht (aiFairRun, ai.js) – verdeckte Gegnerkarten werden in den Kopien geschätzt, nicht abgelesen
function respondOptions(s, pid) { return respondHumanFoePowers(s, pid, typeof aiFairRun === 'function' ? aiFairRun(s, pid, () => respondOptionsNow(s, pid)) : respondOptionsNow(s, pid)); }
// Mensch (Nutzer 27.12.2026): bereite Kräfte, die einen gegnerischen Charakter treffen können (Goblin Rocket Launcher), in jedem
// Antwortfenster anbieten – ohne Vorfilter. Die Bewertung hielt den Schuss auf den gerade gespielten Warlord Goretooth für "später
// genauso gut" (und schätzte den Schaden über die verdeckte oberste Deckkarte); Goretooth griff vorher an. Ob es sich lohnt, entscheidet der Spieler.
function respondHumanFoePowers(s, pid, out) {
    if (!isHuman(s, pid) || !respondMoment(s, pid)) return out;
    const have = new Set(out.map(o => respondKey(s, pid, o.a)));
    for (const a of getPriorityActions(s, pid)) {
        if (a.type !== 'ACTIVATE') continue;
        const k = respondKey(s, pid, a); if (have.has(k)) continue;
        const foe = (a.targets || []).flat().some(u => { const l = typeof u === 'string' && locate(s, u); return !!(l && l.c && (l.c.type === 'Ally' || l.c.type === 'Hero') && isFoePid(s, pid, l.pid)); });
        if (!foe) continue;
        have.add(k); out.push({ a, gain: 0 });
    }
    return out;
}
function respondOptionsNow(s, pid) {
    if (s.real && typeof aiHumanNoPersona === 'function') aiHumanNoPersona(s);   // Spielstile nur für die CPU (ai.js)
    const moment = respondMoment(s, pid);
    if (!moment || typeof evaluateState !== 'function') return [];
    const acts = respondCandidates(s, pid, getPriorityActions(s, pid));
    if (!acts.length) return [];
    // Karten mit fester CPU-Regel für den richtigen Moment (FX.aiRespond, Abenteuermodus: Defias-Schleichklinge)
    if (!isHuman(s, pid)) { const a = acts.find(x => { if (x.type === 'ACTIVATE') { const c = findCharacter(s, x.srcUid) || (locate(s, x.srcUid) || {}).c, pw = c && getPower(s, c, x.key); return !!(pw && pw.aiRespond && pw.aiRespond(s, pid, c, x)); }
        if (x.type !== 'PLAY_CARD' || x.gyUid) return false; const c = getPlayer(s, pid).hand[x.handIdx], f = c && FX[c.id]; return !!(f && f.aiRespond && f.aiRespond(s, pid, c, x)); }); if (a) return [{ a, gain: 50 }]; }
    const vPass = respondValue(s, pid, null, false);
    if (vPass === null) return [];
    if (moment === 'start') {
        const out = respondTurnOptions(s, pid, acts, true, vPass);
        if (isHuman(s, pid)) {
            // Mensch: eine bereite Ressource des Gegners erschöpfen (Thud!: "Exhaust target card in play", CR 415.8a) geht nur
            // jetzt – danach bezahlt der Gegner damit, ohne dass ein Prioritätsfenster dazwischen liegt (Kosten zahlen, CR 409).
            // Ob sich das lohnt, entscheidet er selbst (die Bewertung sieht den Mana-Verlust oft nicht, wenn der Gegner trotzdem spielt).
            const opp = s.activePlayer, r0 = getReadyRes(getPlayer(s, opp)), have = new Set(out.map(o => JSON.stringify(o.a)));
            for (const a of acts) {
                if (have.has(JSON.stringify(a))) continue;
                const c = cloneState(s);
                try { doAction(c, a, pid); process(c); autoResolve(c); } catch (e) { continue; }
                if (getReadyRes(getPlayer(c, opp)) < r0) out.push({ a, gain: 0 });
            }
            // Kräfte, die erst beim Ziehen des Gegners wirken (Obora the Mad: "When an opponent draws a card this turn, …"), passen nur
            // ins Ready-Fenster – vor dem Ziehen. Die Bewertung sieht dort nur den Verlust des einmaligen Umdrehens und den kleinen
            // Schaden und bietet sie nie an; der Mensch entscheidet selbst (Draw-Fenster: das Ziehen ist schon vorbei).
            if (s.win && s.win.reason === 'ready' && getPlayer(s, opp).deck.length) {
                for (const a of acts) {
                    if (a.type !== 'ACTIVATE' || out.some(o => respondKey(s, pid, o.a) === respondKey(s, pid, a))) continue;
                    const src = findCharacter(s, a.srcUid), pw = src && getPower(s, src, a.key);
                    if (pw && pw.offerAtDraw) out.push({ a, gain: 0.3 });
                }
            }
        }
        respondOfferOppTurn(s, pid, acts, out);
        return out.sort((x, y) => y.gain - x.gain);
    }
    // Der Mensch entscheidet selbst, ob sich ein teurer Konter lohnt: Antworten auf den Link selbst (Counterspell)
    // halten immer an, sonst reicht beim Reagieren "kaum schlechter als Passen" (die Bewertung ist nur eine Schätzung)
    const human = isHuman(s, pid), top = s.chain[s.chain.length - 1];
    // Alle gegnerischen Glieder zählen, nicht nur das oberste: Auslöser liegen über der Karte, und nach dem Passen kommt keine Frage mehr (pkgPass)
    const links = s.chain.filter(x => x.pl !== pid && x.kind !== 'resource');
    const onLink = a => (a.targets || []).flat().some(u => links.some(x => u === x.id || (x.card && u === x.card.uid)));
    // Karten, die einen Link nur nebenbei unterbrechen (The Taste of Arcana: Schaden am Helden, dann "interrupt a card played by its
    // controller unless he pays"): sie zielen auf den Helden, nicht auf den Link – die Bewertung sieht die Unterbrechung nicht (Nutzer 11.12.2026)
    const taxVsLink = a => { const cl = links.filter(x => x.kind === 'card' && isFoePid(s, pid, x.pl)); if (!cl.length || a.type !== 'PLAY_CARD') return false;
        const src = playSource(s, getPlayer(s, pid), a), f = src && FX[src.card.id]; return !!(f && f.taxVsLink) && (a.targets || []).flat().some(u => cl.some(x => u === getPlayer(s, x.pl).hero.uid)); };
    // Kräfte eines eigenen Allys, der beim Passen die Party verlässt (Gellrin of the Gallows: "Remove this ally from the game >>> …"
    // als Reaktion, bevor er im Kampf stirbt): der Mensch entscheidet selbst – die Bewertung zog das Sterben oft vor (Nutzer 11.12.2026)
    const doomed = human && moment === 'react' ? doomedSources(s, pid, acts) : null;
    const out = [];
    for (const a of acts) {
        let vNow = respondValue(s, pid, a, false, moment === 'end');
        if (doomed && a.type === 'ACTIVATE' && doomed.has(a.srcUid)) { out.push({ a, gain: vNow === null ? 0 : vNow - vPass }); continue; }
        if (vNow === null) { if (human && moment === 'react' && taxVsLink(a)) out.push({ a, gain: 0 }); continue; }
        if (moment === 'end' && human) {
            // Der Tempo-Ausgleich gleicht nur die Kosten aus – eine Kraft ohne Wirkung (Jil'ti: Long-Range "this turn" am Zugende)
            // wird dadurch nicht zum Gewinn: Wirkung ohne Kosten muss besser sein als derselbe Stand ohne die Aktion
            const vFree = respondValue(s, pid, a, false, 'free'), vStay = respondStayValue(s, pid);
            if (vFree === null || vStay === null || vFree <= vStay + 0.05) continue;
            vNow += RESPOND_TEMPO * respondSpent(s, pid, a);
        }
        if (human && moment === 'react' && (onLink(a) || taxVsLink(a))) { out.push({ a, gain: vNow - vPass }); continue; }
        // Mensch: Haltewert der Handkarte zählt nicht; sonst kleine Toleranz (Schätzung) – aber keine Kraft ohne Wirkung
        // (Staff of the Ruins im Gegnerzug: "next ability this turn costs less" war 1,4 schlechter als Passen und wurde angeboten)
        if (vNow <= vPass + (human && moment === 'react' ? 0.5 - Math.max(1, respondHoldBonus(s, pid, a)) : 0.5)) continue;   // KI hier ohne Bonus
        // Gegnerischer Angriffsvorschlag (CR 601.1/601.3): der Mensch entscheidet selbst, ob er jetzt (Angriff verhindern)
        // oder erst im Kampf antwortet – das spätere Fenster kann wegfallen (der Gegner tötet den Verteidiger vorher)
        const prop = human && moment === 'react' && links.find(x => x.kind === 'proposal'), proposal = !!prop && stopsProposal(s, pid, a, prop);
        if (moment === 'react' && !proposal) { const vLater = respondValue(s, pid, a, true); if (vLater !== null && vNow <= vLater + 0.5) continue; }
        out.push({ a, gain: vNow - vPass });
    }
    // Wirkungen "this turn" reichen über den laufenden Kampf hinaus (Divine Shield: "Prevent all damage that would be dealt to
    // your hero this turn" gegen alle folgenden Angriffe): für die übrigen Karten den Gegnerzug ausspielen – für Mensch und KI
    // (die KI vergleicht dabei mit dem halben Haltewert der Karte). In Simulationen genauso wie in der echten Partie.
    // Nur im Zug eines Gegners (wie 'start'/'end' in respondMoment): respondPlayout spielt den Zug des Gegners aus – im Zug eines
    // Mitspielers (Raid) gibt es keinen, die Kopie übersprang nur Züge (im Browser bis zu 1–2 s je Karte des Menschen)
    if (moment === 'react' && isFoePid(s, pid, s.activePlayer) && !aiOld(pid, 'react')) {
        const have = new Set(out.map(o => respondKey(s, pid, o.a)));
        let rest = acts.filter(a => !have.has(respondKey(s, pid, a)));
        out.push(...respondTurnOptions(s, pid, rest, false, vPass));
    }
    respondOfferOppTurn(s, pid, acts, out);
    return out.sort((x, y) => y.gain - x.gain);
}
// Eigene Allies mit aktivierbarer Kraft, die nach dem Passen (Kette/Kampf auflösen, Rest des Gegnerzugs wie respondValue) nicht mehr in der Party sind
function doomedSources(s, pid, acts) {
    const srcs = [...new Set(acts.filter(a => a.type === 'ACTIVATE').map(a => a.srcUid))].filter(u => { const l = locate(s, u); return l && l.zone === 'party' && l.pid === pid; });
    if (!srcs.length) return null;
    const c = cloneState(s); c.noHold = !aiOld(pid, 'noHold');
    try { passPriority(c); process(c); autoResolve(c); } catch (e) { return null; }
    const out = new Set(srcs.filter(u => { const l = locate(c, u); return !l || l.zone !== 'party' || l.pid !== pid; }));
    return out.size ? out : null;
}
// Karten, deren Wirkung die Bewertung im Fenster nicht sieht (sie wirkt erst bei den Aktionen/Angriffen des Gegners) und die
// VOR dieser Aktion wirken müssen, bietet das Spiel dem Menschen in jedem Fenster des gegnerischen Zugs an (Zugbeginn, nach jeder
// Aktion; Kräfte auch am Zugende) – er entscheidet selbst. Sonst wurde das Fenster übersprungen (Nutzer 02.12.2026: Death Grip).
//  - Angriff erzwingen/umlenken: Death Grip, Lynda Steele, Helm of Wrath, Karta Foultongue, Triton (Flip), Mocking Blow,
//    Challenging Shout, Taunting Blows, Defender's Vigil, Devastate
//  - Ausspielen verbieten: Blind, Pin, Arcane Torrent, Ice Nova
// "can't attack"-Karten brauchen das nicht: sie stoppen einen angekündigten Angriff (CR 601.3, stopsProposal).
// Kraft einzeln kennzeichenbar: power.offerOppTurn.
const OFFER_OPP_TURN = new Set([3707, 1178, 3013, 8136, 11018, 144, 1117, 6113, 14115, 2092, 4080, 10088, 1133, 12047]);
// Kräfte mit power.offerInCombat(s, pid, src): im Kampf dem Menschen immer anbieten, in beiden Zügen (Brewmaster Chen: aus dem Kampf
// nehmen – die Bewertung hielt das nach dem Beschützen für schlechter, es ging kein Fenster auf; Nutzer 27.12.2026)
function respondOfferCombat(s, pid, acts, out) {
    if (!isHuman(s, pid) || !s.battle) return;
    for (const a of acts) {
        if (a.type !== 'ACTIVATE' || out.some(o => respondKey(s, pid, o.a) === respondKey(s, pid, a))) continue;
        const src = findCharacter(s, a.srcUid), pw = src && getPower(s, src, a.key);
        let ok = false; try { ok = !!(pw && pw.offerInCombat && pw.offerInCombat(s, pid, src)); } catch (e) { }
        if (ok) out.push({ a, gain: 0.3 });
    }
}
function respondOfferOppTurn(s, pid, acts, out) {
    respondOfferCombat(s, pid, acts, out);
    if (!isHuman(s, pid) || s.activePlayer === pid) return;
    // Zugbeginn: nur im Draw-Fenster (das letzte vor der Aktionsphase) – nicht zusätzlich im Ready-Fenster direkt davor
    if (s.win && s.win.reason === 'ready' && !s.chain.length && !s.battle) return;
    const end = !!(s.win && s.win.reason === 'end' && !s.chain.length && !s.battle);
    const p = getPlayer(s, pid);
    for (const a of acts) {
        if (out.some(o => respondKey(s, pid, o.a) === respondKey(s, pid, a))) continue;
        if (a.type === 'ACTIVATE') {
            const src = findCharacter(s, a.srcUid), pw = src && getPower(s, src, a.key);
            if (pw && (pw.offerOppTurn || OFFER_OPP_TURN.has(src.id))) out.push({ a, gain: 0.3 });
        } else if (a.type === 'PLAY_CARD' && !a.gyUid && !end) {                          // Karte aus der Hand: am Zugende wirkungslos
            const c = p.hand[a.handIdx];
            if (c && OFFER_OPP_TURN.has(c.id)) out.push({ a, gain: 0.3 });
        }
    }
}
// 'start': Eine Antwort zu Beginn des gegnerischen Zugs lohnt nur, wenn sie mehr bringt als jede spätere Gelegenheit in
// diesem Zug. Dafür wird der Gegnerzug in Kopien zu Ende gespielt (Gegner: fastAiAction, wie in der Simulation): einmal mit
// der Antwort jetzt, einmal mit Passen – dabei an jedem späteren Haltepunkt (Karte oder Angriff des Gegners auf der Kette,
// Draw-Fenster, Kampfschaden, Zugende) dieselbe Karte/Kraft/Quest mit den dann besten Zielen. Verglichen wird zu Beginn
// des eigenen nächsten Zugs. Mitten im Gegnerzug ('react', nur echte Partie) genauso, ab dem laufenden Fenster.
// So gehören Pin ("Target player can't play allies this turn") an den Zugbeginn und Burgle vor die Angriffe; Snipe,
// Counterspell oder Quests, die Karten ziehen, warten auf ihre Gelegenheit.
const RESPOND_HALTS = 4;
const RESPOND_EDGE = 0.25;        // "jetzt besser als später": die Varianten sind deterministisch (gleicher Plan, gleicher Zufall), Gleichstand ist exakt
const RESPOND_CANDS = 12;        // Zugwahl des Gegners in der Vorausschau: 12 statt 40 Kandidaten (88 statt 234 ms je Entscheidung auf einem großen Feld)
// Node (Regeltests, bin/metasim.js): Grenze als Zahl der Probeläufe statt Uhrzeit – sonst rechnet die CPU unter Last anders weit und
// gleicher Seed ergibt ein anderes Spiel (Test #87). Die Uhr bleibt als Notbremse (RESPOND_SIM_BRAKE × Budget) für Riesenfelder. Browser unverändert
const RESPOND_SIM_WORK = 40, RESPOND_SIM_BRAKE = 10, RESPOND_COUNT = typeof document === 'undefined' && typeof importScripts === 'undefined';
const RESPOND_PLAY_MS = 350;       // höchstens so lange denkt der Gegner in EINEM Durchlauf (respondPlayout, nur echte Partie mit mehreren Spielern)
const RESPOND_BUDGET_MS = 900;    // Rechenzeit je Fenster für die Zug-Vorausschau (echte Partie, Mensch; KI 300 ms)          // höchstens so viele gegnerische Links als spätere Gelegenheit (das Zugende zählt immer)
let _respondHalt = null;          // { s, pid }: nur genau diese Kopie hält an (Kopien darin – Vorausschau der KI – nicht)
function respondHaltAt(s, pid) {
    if (s.activePlayer === pid) return false;
    const top = s.chain[s.chain.length - 1];
    if (top) return top.pl !== pid && (top.kind === 'card' || top.kind === 'proposal') && !pkgPassed(s, pid);   // schon gepasstes Paket: keine spätere Gelegenheit
    if (s.battle) return s.battle.step === 'damage';
    return !!s.win && (s.win.reason === 'end' || s.win.reason === 'draw');
}
// Der Sofort-Wert taugt hier nicht als Vorfilter ("can't play allies this turn" wirkt erst im Ausspielen). Vorfilter ist
// stattdessen: Ändert die Antwort, was der Gegner in seiner Aktionsphase tun kann (legale Aktionen)? Sonst bringt sie jetzt
// nichts, was sie am Zugende nicht auch brächte. Je Karte/Kraft/Quest die ersten zwei Varianten, die das tun (Simulation: eine).
function respondOppSig(s, pid, act) {
    const c = cloneState(s), opp = oppId(s, pid);
    try { if (act) doAction(c, act, pid); else passPriority(c); process(c); autoResolve(c); } catch (e) { return null; }
    if (c.gameOver || !isIdle(c) || c.activePlayer !== opp) return null;
    // gleiche Karten auf der Hand ergeben dieselbe Aktion: Handgröße und Deck zählen mit (Brain Freeze: "Players can't draw cards")
    const p = getPlayer(c, opp);
    return p.hand.length + '/' + p.deck.length + '/' + getReadyRes(p) + '|' + getLegalActions(c, opp).map(a => JSON.stringify(a)).sort().join('|');
}
// Der Mensch entscheidet selbst, ob sich eine Karte lohnt: der Haltewert der Handkarte (evaluateState: "lieber behalten",
// bei Reaktionskarten hoch) zählt für ihn nicht – gefragt wird, wo die Karte am meisten wirkt. Sonst würde z. B. Divine
// Shield nie angeboten und wäre im Gegnerzug gar nicht spielbar. Am Zugende gilt das nicht (dort sonst jede Karte jedes Mal).
// Die KI rechnet den Haltewert zur Hälfte an (nur in der Zug-Vorausschau, respondTurnOptions): ist jetzt der beste Moment
// dieses Zugs, wäre volles Zurückhalten oft "für immer" – Pin, Brain Freeze & Co. wirken nur zu genau diesem Zeitpunkt.
function respondHoldBonus(s, pid, a) {
    if (a.type !== 'PLAY_CARD' || a.gyUid || typeof handCardValue !== 'function') return 0;
    const p = getPlayer(s, pid), v = handCardValue(s, p, p.hand[a.handIdx]) || 0;
    return isHuman(s, pid) ? v : aiOld(pid, 'half') ? 0 : v * 0.5;
}
// Reihenfolgen: der Gegner kann seine Schritte auch anders ordnen, als die Vorausschau es gerade tut. Ob Warten sicher ist,
// wird deshalb zusätzlich mit "erst alle Karten/Kräfte, dann die Angriffe" geprüft (nur echte Partie): angeboten wird, wenn
// die Antwort jetzt in einer der Reihenfolgen mehr bringt als jede spätere Gelegenheit. So kommt Pin an den Zugbeginn (der
// Gegner könnte als Erstes einen Ally legen), Divine Shield und Burgle aber erst zum Angriff (davor gibt es immer ein Fenster).
// Wirkt die Antwort überhaupt? Ausgespielt (Pin wirkt erst dort) oder direkt (respondValue bis zur nächsten Entscheidung):
// ein anderer Gegnerzug nach kleiner Änderung schwankt in der Bewertung (Brain Freeze: eine Karte weniger, er legt eine Waffe
// statt eines Allies – das sah schlechter aus als Passen). Der bessere der beiden Werte zählt.
function respondTurnOptions(s, pid, acts, sigFilter, vShort0) {
    if (!acts.length) return [];
    // Zeitgrenze für das ganze Fenster (große Felder: im Browser dauerte eine Abfrage 4,5 s); gilt ab hier, inkl. Vorausschau
    const t0 = performance.now(), budget = isHuman(s, pid) ? RESPOND_BUDGET_MS : 300 * (typeof AI_TIME !== 'undefined' ? AI_TIME.k : 1); let work = 0;
    const late = () => RESPOND_COUNT ? work >= RESPOND_SIM_WORK || performance.now() - t0 > budget * RESPOND_SIM_BRAKE : performance.now() - t0 > budget;
    const play = (...a) => { work++; return respondPlayout(...a); };
    // Echte Partie und Simulation gleich (Simulationen dürfen langsamer sein – die CPU soll dort genauso spielen wie im Spiel)
    const full = true, maxLinks = RESPOND_HALTS;
    const per = {}, sig0 = sigFilter ? respondOppSig(s, pid, null) : null;
    const pre = acts.filter(a => { const k = respondKey(s, pid, a); if ((per[k] || 0) >= (full ? 2 : 1)) return false; if (sigFilter) { const g = respondOppSig(s, pid, a); if (g !== null && sig0 !== null && g === sig0) return false; } per[k] = (per[k] || 0) + 1; return true; });
    if (!pre.length) return [];
    // Passen-Variante je Reihenfolge: Wert, Haltepunkte (spätere Gelegenheiten), Plan des Gegners
    const order = (plan0) => {
        const o = { halts: [], plan: plan0 || [] }; let links = 0;
        const cp = cloneState(s); pkgPass(cp, pid); passPriority(cp); cp.rpIdx = 0;
        o.vPass = play(cp, pid, c => { const end = !c.chain.length && !c.battle; if (end || links++ < maxLinks) o.halts.push(cloneState(c)); }, plan0 ? null : o.plan, plan0);
        return o;
    };
    const A = order(null); if (A.vPass === null) return [];
    const orders = [A];
    if (full && (RESPOND_COUNT ? work < RESPOND_SIM_WORK / 2 : performance.now() - t0 < budget / 2)) {   // zweite Reihenfolge nur, wenn die Zeit reicht
        const re = [...A.plan.filter(r => r.a.type !== 'ATTACK'), ...A.plan.filter(r => r.a.type === 'ATTACK')]; re.cut = A.plan.cut;
        if (re.some((r, i) => r !== A.plan[i])) { const B = order(re); if (B.vPass !== null) orders.push(B); }
    }
    // Zeit abgelaufen: der Mensch bekommt nur noch angeboten, was sofort nachweislich wirkt (vorher: alles – Kick auf einen
    // bloßen Auslöser), die KI nichts mehr
    const out = [];
    for (const a of pre) {
        if (late()) { if (isHuman(s, pid) && vShort0 !== undefined && !out.some(o => respondKey(s, pid, o.a) === respondKey(s, pid, a))) { const vs = respondValue(s, pid, a, false); if (vs !== null && vs > vShort0 + 0.5 - respondHoldBonus(s, pid, a)) out.push({ a, gain: vs - vShort0 }); } continue; }
        const key = respondKey(s, pid, a), bonus = respondHoldBonus(s, pid, a);
        const same = b => JSON.stringify([b.targets, b.mode, b.x]) === JSON.stringify([a.targets, a.mode, a.x]);
        let best = -Infinity, gain = null;
        for (const o of orders) {
            const c = cloneState(s); c.rpIdx = 0;
            try { doAction(c, a, pid); } catch (e) { break; }
            const vNow = play(c, pid, null, null, o.plan);
            if (vNow === null) continue;
            if (o === A) {
                gain = vNow - A.vPass;
                if (vNow <= A.vPass + 0.5 - bonus) {                                     // wirkt jetzt nicht (genug)?
                    const vs = vShort0 === undefined ? null : respondValue(s, pid, a, false);
                    if (vs === null || vs <= vShort0 + 0.5 - bonus) break;
                    gain = vs - vShort0;
                }
            }
            // Zeitpunkt: jetzt gegen jede spätere Gelegenheit. Ob sich die Karte überhaupt lohnt, ist oben entschieden (Mensch:
            // Wirkung, KI: Wirkung gegen den halben Haltewert) – hier nur noch, wann sie am meisten bringt (Brain Freeze: im
            // Ready-Fenster, auch wenn der ausgespielte Zug danach anders verläuft)
            let later = -Infinity;
            for (const h of o.halts) {
                // dieselben Ziele/Modi wie jetzt (Pin: der Gegner) und die nach KI-Wert besten
                const all = respondCandidates(h, pid, getPriorityActions(h, pid)).filter(b => respondKey(h, pid, b) === key);
                for (const b of [...new Set([all.find(same), ...all.slice(0, full ? 2 : 1)].filter(Boolean))]) {
                    const c2 = cloneState(h);
                    try { doAction(c2, b, pid); } catch (e) { continue; }
                    const v = play(c2, pid, null, null, o.plan);
                    if (v !== null && v > later) later = v;
                }
                if (vNow <= later + RESPOND_EDGE) break;
            }
            best = Math.max(best, vNow - later);
            if (best > RESPOND_EDGE) break;
        }
        if (gain !== null && best > RESPOND_EDGE) out.push({ a, gain });
    }
    return out.sort((x, y) => y.gain - x.gain);
}
// Spielt den laufenden Gegnerzug in der Kopie c zu Ende (Gegner wie in simulateOneGame, pid passt), bis pid wieder in der
// eigenen Aktionsphase ist; gibt evaluateState für pid zurück. onHalt(c) an jedem Haltepunkt (respondHaltAt), danach passt pid.
// rec: die Aktionen des Gegners mitschreiben (Passen-Variante); plan: diese Aktionen ab c.rpIdx nachspielen, solange sie legal
// sind – der Gegner weiß nichts von der Antwort und folgt seinem Plan (Snipe liegt bereit: er legt seinen Ally trotzdem). Erst
// wenn ein Schritt nicht mehr geht (Pin: "can't play allies", Burgle: Angreifer gehört ihm nicht mehr), entscheidet er neu.
function respondRecOf(c, opp, a) {
    const p = getPlayer(c, opp);
    return { a, uid: (a.type === 'PLAY_CARD' && !a.gyUid) || a.type === 'PLACE_RESOURCE' ? (p.hand[a.handIdx] || {}).uid : null, res: a.type === 'COMPLETE_QUEST' ? (questResOf(c, p, a) || { card: {} }).card.uid : null };
}
function respondReplay(c, opp, r) {
    const p = getPlayer(c, opp), b = { ...r.a };
    if (r.uid) { b.handIdx = p.hand.findIndex(x => x.uid === r.uid); if (b.handIdx < 0) return null; }
    if (r.res) { b.resIdx = p.resources.findIndex(x => x.card.uid === r.res); if (b.resIdx < 0) return null; }
    return validateAction(c, b, opp) ? null : b;
}
function respondPlayout(c, pid, onHalt, rec, plan) {
    c.noHold = true;
    const opp = oppId(c, pid), rnd = Math.random, prev = _respondHalt;
    if (typeof seededRandom === "function") Math.random = seededRandom((c.turn || 0) * 7919 + pid);   // gleicher Zufall in allen Varianten
    let guard = 0, steps = 0;
    // Echte Partie: auch ein einzelner Durchlauf hat eine Zeitgrenze. Die Grenze in respondTurnOptions greift nur zwischen den Durchläufen – im Raid
    // spielte einer den ganzen Boss-Zug mit 11 Allies aus (10 s je Fenster statt 0,3). Danach beendet der Gegner seinen Zug; plan.cut: auch die
    // Varianten, die diesem Plan folgen, enden dort – so vergleicht die KI weiter Gleiches mit Gleichem.
    const t0 = performance.now(), slow = () => !!c.pids && !RESPOND_COUNT && performance.now() - t0 > RESPOND_PLAY_MS;
    // Notbremse: danach laufen nur noch die Zugwechsel bis zum eigenen Zug, bei vielen Spielern (5 gegen 5) mit vollen Feldern trotzdem bis zu 23 s
    const stuck = () => !!c.pids && !RESPOND_COUNT && performance.now() - t0 > RESPOND_PLAY_MS * 4;
    try {
        _respondHalt = onHalt ? { s: c, pid } : null;
        while (!c.gameOver && guard++ < 400) {
            if (stuck()) return null;
            if (c.pending) {
                const d = c.pending; c.pending = null;
                if (d.halt) { const h = _respondHalt; _respondHalt = null; if (rec) c.rpIdx = rec.length; onHalt(c); _respondHalt = h; passPriority(c); }
                else if (d.kind === 'priority') passPriority(c);
                else c.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(c, d) });
                process(c); continue;
            }
            if (!isIdle(c)) { process(c); if (!c.pending && !isIdle(c)) break; continue; }
            if (c.activePlayer === pid) break;
            if (steps < 30) {
                let act = null;
                if (plan && c.rpIdx >= 0 && c.rpIdx < plan.length) { act = respondReplay(c, opp, plan[c.rpIdx]); c.rpIdx = act ? c.rpIdx + 1 : -1; }
                if (!act && ((plan && plan.cut && c.rpIdx >= plan.length) || slow())) { if (rec) rec.cut = true; }
                else if (!act) { const h = _respondHalt; _respondHalt = null; const dec = fastAiAction(c, opp, RESPOND_CANDS); _respondHalt = h; act = dec && dec.action; }
                if (act && rec) rec.push(respondRecOf(c, opp, act));
                if (act && applyAction(c, act, true, opp)) { steps++; continue; }
            }
            steps = 99;
            if (applyAction(c, { type: 'END_TURN', actorId: opp }, true, opp)) continue;
            const forced = getAttackActions(c, opp)[0];
            if (forced && guard < 300 && applyAction(c, forced, true, opp)) continue;
            _respondHalt = null; advanceTurn(c, true);
        }
        return evaluateState(c, pid);
    } catch (e) { return null; }
    finally { Math.random = rnd; _respondHalt = prev; }
}
// Verhindert die Antwort den vorgeschlagenen Angriff (Angreifer tot, "can't attack" – CR 601.3)? In einer Kopie geprüft
function stopsProposal(s, pid, a, top) {
    const c = cloneState(s);
    try { doAction(c, a, pid); process(c); autoResolve(c); } catch (e) { return false; }
    const att = findCharacter(c, top.att);
    return !att || !isInPlayZone((locate(c, top.att) || {}).zone) || att.attackedTurn !== c.turn;
}
// Kennung einer Antwort unabhängig von Zielen/X: Karte (uid), Kraft (Quelle|Schlüssel) oder Quest (uid)
function respondKey(s, pid, a) {
    const p = getPlayer(s, pid);
    if (a.type === 'ACTIVATE') return a.srcUid + '|' + a.key;
    if (a.type === 'COMPLETE_QUEST') return (questResOf(s, p, a) || { card: {} }).card.uid;
    if (a.type === 'COMPLETE_QUEST_ZONE') return a.uid;
    return a.gyUid || (p.hand[a.handIdx] || {}).uid;
}
// Je Karte/Kraft/Quest höchstens drei Varianten (Ziele sind schon nach KI-Wert sortiert), insgesamt RESPOND_MAX
// Liegt ein Link auf der Kette, kommen Varianten mit Bezug zu ihm immer dazu: Ziel ist der Link, seine Karte oder der Held
// seines Spielers (Kick: "If you targeted a hero, you may interrupt an ability played by its controller" – die drei nach
// KI-Wert besten Ziele waren Allies, das Unterbrechen wurde nie bewertet)
function respondCandidates(s, pid, acts) {
    const p = getPlayer(s, pid), per = {}, out = [];
    const top = s.chain[s.chain.length - 1];
    if (top && top.pl !== pid) {
        const rel = new Set(s.chain.filter(x => x.pl !== pid).flatMap(x => [x.id, x.card && x.card.uid, getPlayer(s, x.pl).hero.uid]).filter(Boolean));   // ganzes Paket (pkgPass)
        for (const a of acts) if ((a.targets || []).flat().some(u => rel.has(u)) && out.length < RESPOND_MAX) out.push(a);
    }
    for (const a of acts) {
        if (out.includes(a)) continue;
        const k = a.type === 'ACTIVATE' ? a.srcUid + ':' + a.key : a.type === 'COMPLETE_QUEST' ? 'q' + (a.qpid || '') + a.resIdx : a.type === 'COMPLETE_QUEST_ZONE' ? 'z' + a.uid : 'c' + (a.gyUid || (p.hand[a.handIdx] || {}).id);
        if ((per[k] = (per[k] || 0) + 1) > 3) continue;
        out.push(a); if (out.length >= RESPOND_MAX) break;
    }
    return out;
}
// Wert für pid, nachdem alles bis zur nächsten eigenen Entscheidung durchgelaufen ist (in einer Kopie):
// act = null → passen; later → erst passen, dann dieselbe Aktion (gleiche Karte/Quelle/Ziele), falls noch möglich
// Zugende-Fenster: "this turn"-Wirkungen enden gleich (CR 702.10/Aufräumen bei Zugwechsel) – für die Bewertung schon entfernen,
// sonst galt z. B. Jil'ti "(1) >>> Long-Range this turn" am Ende des gegnerischen Zuges als Gewinn und wurde angeboten
function respondExpireTurn(c) {
    const t = c.turn;
    for (const pl of allPl(c)) for (const x of [pl.hero, ...pl.allies, ...pl.hero.weapons, ...pl.hero.armors, ...pl.ongoing]) if (x.tm && x.tm.length) x.tm = x.tm.filter(m => m.turn !== t);
    c.pe = (c.pe || []).filter(m => m.until === 'game' || m.turn !== t || (m.untilTurn && m.untilTurn > t));
}
// Bewirkt die Aktion absolut nichts? (Nutzer 10.12.2026: Finkle Einhorn ohne Ally mit Kosten ≤ 2 im Friedhof, Jil'ti am Zugende –
// regelkonform, aber nur Kosten.) Die Aktion wird bezahlt und auf die Kette gelegt, dann nur IHR Link aufgelöst: ändert das am
// Spielstand nichts (Karten, Werte, Modifikatoren, Wirkungen, ausgelöste Effekte), ist sie wirkungslos. "This turn"-Wirkungen
// zählen am Zugende nicht (endWin). Unklare Fälle (Aktion lässt sich nicht nachspielen) gelten als wirksam.
// kw: Ferocity/Stealth "this turn", die nichts mehr bewirken können (kwDeadTM), zählen nicht als Wirkung
function respondNoEffect(s, pid, a, endWin, dbg, kw) {
    const c = cloneState(s), n0 = c.chain.length;
    c.humans = [pid];                                                                        // eigene Wahlen ("may") selbst treffen (pickAny), nicht die KI
    let own = null;                                                                          // die gespielte Karte selbst (geht nach dem Auflösen in den Friedhof)
    const ids = list => list.map(x => x.uid).filter(u => u !== own);
    const live = x => !kw || !(x.tm || []).some(m => kwDeadTM(c, x, m)) ? x : { ...x, tm: x.tm.filter(m => !kwDeadTM(c, x, m)) };
    const sig = () => { if (endWin) respondExpireTurn(c);
        return JSON.stringify([allPl(c).map(p => [live(p.hero), p.allies.map(live), ids(p.hand), p.deck.length, ids(p.graveyard), ids(p.removed || []), p.ongoing.filter(x => x.uid !== own), p.resources.map(r => r.card.uid)]), c.pe, c.waitTrig, c.chain.slice(0, n0).map(l => [l.id, l.interrupted, l.targets])]); };
    // Eigene Wahlen ("may"): die erste echte Möglichkeit statt "Nein" – gefragt ist, ob die Aktion überhaupt etwas bewirken KANN
    // kw: bei Charakter-Zielen zuerst eines, dem Ferocity/Stealth noch etwas brächte (Forest Stalker's Bracers: Skywing statt Held)
    const real = x => x.v !== 0 && x.v !== null && x.v !== undefined && x.v !== false && x.v !== '__cancel';
    const kwOk = x => { const ch = typeof x.v === 'string' && findCharacter(c, x.v); return ch && ['stealth', 'ferocity'].some(k => !kwDeadTM(c, ch, { k, turn: c.turn })); };
    const pickAny = d => { const os = (d.opts || []).filter(real), o = (kw && os.find(kwOk)) || os[0]; return o ? o.v : aiPick(c, d); };
    const trace = [];
    const run = stop => { for (let g = 0; g < 300 && !stop(); g++) {
        if (c.pending) { if (c.pending.kind !== 'choose') return; const d = c.pending; c.pending = null; c.queue.unshift({ op: 'call', k: d.k, a: d.a, v: d.pid === pid ? pickAny(d) : aiPick(c, d) }); }
        if (!c.queue.length) return;
        if (dbg) trace.push(c.queue[0].op + ':' + (c.queue[0].k || '')); execStep(c, c.queue.shift()); } };
    const isQuest = a.type === 'COMPLETE_QUEST' || a.type === 'COMPLETE_QUEST_ZONE';
    // Ausnahme (Nutzer 10.12.2026): das Abschließen selbst kann sich lohnen, auch wenn die Belohnung nichts bringt –
    // "you completed a quest this turn" (Raene's Cleansing, Scent of Nature, Cursed Vision of Sargeras): erster Abschluss des Zuges
    // und eine solche Karte auf der Hand, im Spiel oder als Ressource
    if (isQuest && !pes(s, pid, 'questDone').length) {
        const p = getPlayer(s, pid), wants = cd => cd && /you(?:'ve)? completed a quest this turn/i.test(cd.text || '');
        if (p.hand.some(x => wants(x)) || p.resources.some(r => r.faceUp && wants(r.card)) || inPlay(s).some(e => e.pid === pid && wants(e.c))) return false;
    }
    const trig0 = (s.waitTrig || []).filter(t => t.pid === pid).length;
    const sigQ = () => JSON.stringify(allPl(c).map(p => [p.hero, p.allies, p.hand.map(x => x.uid), p.deck.length, p.graveyard.map(x => x.uid), (p.removed || []).map(x => x.uid), p.ongoing]));
    try {
        const q0 = isQuest ? sigQ() : null;
        doAction(c, a, pid);
        run(() => c.chain.length > n0);
        // Ausnahme: "When you complete a quest" (Penelope's Rose zieht sofort; Natural Reclamation, Loremaster Pooth, Maw of the Dragonlord,
        // The Last Relic of Argus, Karaborian Talisman lösen aus) – was beim Abschließen selbst geschieht, ist eine Wirkung
        if (isQuest && ((c.waitTrig || []).filter(t => t.pid === pid).length > trig0 || sigQ() !== q0)) return dbg ? 'Wirkung beim Abschließen' : false;
        if (c.chain.length !== n0 + 1 || c.chain[c.chain.length - 1].pl !== pid) return dbg ? 'chain ' + n0 + '→' + c.chain.length + ' q' + c.queue.length + ' p' + (c.pending && c.pending.kind) : false;
        const link = c.chain[c.chain.length - 1];
        if (link.kind === 'card') { if (link.card.type !== 'Ability' || link.card.ongoing || /Ongoing:|Attach/i.test(link.card.text || '')) return false; own = link.card.uid; }
        const before = sig();
        c._batch = []; resolveTop(c); flushBatch(c); run(() => false);
        if (c.pending) return dbg ? 'pending ' + c.pending.kind : false;
        const after = sig();
        if (dbg && after === before) return 'gleich, Schritte: ' + trace.join(' ');
        if (dbg && after !== before) { let i = 0; while (before[i] === after[i]) i++; return 'diff @' + i + ': ' + before.slice(Math.max(0, i - 80), i + 60) + ' ||| ' + after.slice(Math.max(0, i - 80), i + 60); }
        return after === before;
    } catch (e) { return dbg ? 'err ' + e.message : false; }
}
// Schlüssel (respondKey) der Aktionen im Prioritätsfenster, bei denen JEDE Variante wirkungslos ist – ausgenommen Vorschläge (good)
// und Karten, deren Wirkung erst bei Aktionen des Gegners greift (OFFER_OPP_TURN, offerOppTurn/offerAtDraw)
// Ferocity bzw. Stealth "this turn", die in diesem Moment nichts mehr bringen können (Nutzer 27.12.2026: Nazguk Sharptongue bekam
// mitten im eigenen Angriff Ferocity angeboten, Forest Stalker's Bracers im Gegnerzug und am Zugende Stealth):
// Ferocity (CR 601.2a: angreifen ohne seit Zugbeginn im Spiel) nur für einen eigenen, bereiten, noch nicht angreifenden Ally, der
// nicht schon seit Zugbeginn da ist; Stealth (CR 602.2a: gegen Angreifer kann niemand beschützen) nur im eigenen Zug für einen
// Charakter, der noch angreifen kann, oder für den eigenen Angreifer, bevor beschützt wurde
function kwDeadTM(s, x, m) {
    if (!m || m.turn !== s.turn || (m.k !== 'ferocity' && m.k !== 'stealth')) return false;
    const pid = ctrlOf(s, x), mine = pid === s.activePlayer && s.phase !== 'end', b = s.battle;
    if (!mine) return true;
    if (m.k === 'ferocity') return x.type === 'Hero' || x.exhausted || (b && b.att === x.uid) || (x.joinedTurn !== undefined && x.joinedTurn < turnStartOf(s, pid));
    if (b && b.att === x.uid) return !!b.protectedBy || !['strikeA', 'protect'].includes(b.step);
    if (s.chain.some(l => l.kind === 'proposal' && l.att === x.uid)) return false;          // Angriff angekündigt, noch nicht beschützt
    return !canAttackNow(s, x, getPlayer(s, pid));
}
function respondUselessKeys(s, pid, good) {
    const endWin = respondMoment(s, pid) === 'end', by = new Map(), forced = new Set();
    for (const a of getPriorityActions(s, pid)) {
        const k = respondKey(s, pid, a);
        if (forced.has(k)) continue;
        if (a.type === 'ACTIVATE') {                                                         // Kraft weiß selbst, wann sie als Reaktion nichts bringt (Lelora), auch als Vorschlag
            const src = findCharacter(s, a.srcUid), pw = src && getPower(s, src, a.key);
            let u = false; if (pw && pw.respondUseless) try { u = !!pw.respondUseless(s, pid); } catch (e) { }
            if (u) { by.set(k, true); forced.add(k); continue; }
        }
        // Vorschläge (good) bleiben – außer ihre einzige Wirkung ist ein nutzloses Ferocity/Stealth
        if ((good || []).includes(k)) { if (!by.has(k)) by.set(k, respondNoEffect(s, pid, a, endWin, false, true) && !respondNoEffect(s, pid, a, endWin)); continue; }
        if (a.type === 'ACTIVATE') { const src = findCharacter(s, a.srcUid), pw = src && getPower(s, src, a.key); if (!pw || pw.offerOppTurn || pw.offerAtDraw || OFFER_OPP_TURN.has(src.id)) { by.set(k, false); continue; } }
        if (a.type === 'PLAY_CARD' && !a.gyUid) { const c = getPlayer(s, pid).hand[a.handIdx]; if (!c || OFFER_OPP_TURN.has(c.id) || c.type !== 'Ability') { by.set(k, false); continue; } }   // Karten ins Spiel bringen wirkt immer
        if (by.get(k) === false) continue;
        by.set(k, respondNoEffect(s, pid, a, endWin, false, true));
    }
    return [...by].filter(([, v]) => v).map(([k]) => k);
}
// Derselbe Stand ohne Aktion und ohne Passen (Vergleich für respondValue(…, 'free'))
function respondStayValue(s, pid) {
    const c = cloneState(s); c.noHold = !aiOld(pid, 'noHold');
    try { process(c); autoResolve(c); respondExpireTurn(c); return evaluateState(c, pid); } catch (e) { return null; }
}
function respondValue(s, pid, act, later, endWin) {
    const c = cloneState(s); c.noHold = !aiOld(pid, 'noHold');   // Endpunkt = eigener Zugbeginn: kein Haltewert fürs eigene Zugende (aiHoldValue)
    const settle = () => { process(c); autoResolve(c); };
    try {
        if (!act || later) passPriority(c); else doAction(c, act, pid);
        settle();
        if (endWin && c.turn === s.turn) respondExpireTurn(c);
        if (endWin === 'free') {                                                             // Wirkung ohne die Kosten: bezahlte Ressourcen wieder bereit
            const p0 = getPlayer(s, pid), p = getPlayer(c, pid);
            p.resources.forEach((r, i) => { const o = p0.resources.find(x => x.card.uid === r.card.uid); if (o && !o.exhausted) r.exhausted = false; });
        }
        if (later && !c.gameOver) {
            const a = respondRelocate(s, c, pid, act); if (!a) return null;
            if (!canActInstant(c, pid)) { if (c.win || c.pending) return null; c.win = { prio: pid, passes: 0 }; }
            if (validateAction(c, a, pid)) return null;
            doAction(c, a, pid); settle();
        }
        return evaluateState(c, pid);
    } catch (e) { return null; }
}
// Gleicher Zufall in allen Varianten (wie respondPlayout): sonst gewann eine Antwort nur, weil in ihrer Kopie anders gewürfelt wurde
{ const same = f => (s, pid, ...x) => { if (typeof seededRandom !== 'function') return f(s, pid, ...x); const r = Math.random; Math.random = seededRandom((s.turn || 0) * 7919 + (s.chain || []).length * 31 + pid); try { return f(s, pid, ...x); } finally { Math.random = r; } };
  respondValue = same(respondValue); respondStayValue = same(respondStayValue); }
// Dieselbe Aktion in einer späteren Kopie (Handposition und Quest-Platz können sich verschoben haben)
function respondRelocate(s, c, pid, a) {
    const p0 = getPlayer(s, pid), p = getPlayer(c, pid), b = { ...a };
    if (a.type === 'PLAY_CARD' && !a.gyUid) { const u = p0.hand[a.handIdx].uid; b.handIdx = p.hand.findIndex(x => x.uid === u); if (b.handIdx < 0) return null; }
    if (a.type === 'COMPLETE_QUEST') { const u = questResOf(s, p0, a).card.uid; b.resIdx = questOwnerOf(c, p, a).resources.findIndex(r => r.card.uid === u); if (b.resIdx < 0) return null; }
    return b;
}
// Situation einer Frage an den Menschen: derselbe Angriff (Vorschlag und Kampffenster), derselbe Link, derselbe Zugbeginn
// (Ready und Draw) bzw. dasselbe Zugende. Gemerkt nur für den laufenden Zug (s.declined wird beim Zugwechsel geleert).
function respondCtx(s, pid) {
    const top = s.chain[s.chain.length - 1];
    if (top && top.kind === 'proposal') return pid + ':P:' + top.att;   // Vorschlag und Kampffenster getrennt (Regeltest #43: erst nach Protector antworten)
    if (top) return pid + ':L:' + top.id;
    if (s.battle) return pid + ':B:' + s.battle.att;
    const r = (s.win || {}).reason; return pid + ':W:' + (r === 'ready' || r === 'draw' ? 'start' : r || s.phase);
}
function respondDecline(s, pend) {
    if (!pend.ctx || !(pend.good || []).length) return;
    if (s.declinedTurn !== s.turn) { s.declined = {}; s.declinedTurn = s.turn; }
    s.declined[pend.ctx] = [...new Set([...(s.declined[pend.ctx] || []), ...pend.good])];
}
function passPriority(s) { const w = s.win; if (!w) return; if (s.real) D(s, 'prio', `P${w.prio} passes (${w.passes + 1}/${livePids(s).length})${w.reason ? ' window=' + w.reason : ''} chain=${s.chain.length}`, { pid: w.prio }); w.passes++; w.prio = nextPid(s, w.prio); }
// Reagieren-Fenster (Nutzer 27.12.2026: "ICH MÖCHTE MEHR INFOS IN DEN FENSTERN"): was gerade passiert ist (Kampf, Beschützen),
// was der Link auf der Kette tut (der passende Absatz der Karte, nie der ganze Text) und was Reagieren bzw. Passen jetzt bewirkt
function priorityPrompt(s, pid) {
    const out = [], bl = battleLine(s);
    const pack = stopAllOf(s, pid) || s.puzzle ? [] : s.chain.filter(x => x.kind !== 'resource');
    if (bl && (!s.chain.length || s.chain.every(x => x.kind !== 'proposal'))) out.push(bl);
    if (pack.length > 1) {   // Paket: Karte bzw. Angriff nennen, der Rest als Zahl – Passen gilt für alles (pkgPass)
        const m = pack.find(x => x.kind !== 'trigger') || pack[0], n = pack.length - 1;
        out.push(n === 1 ? tr`Auf der Kette: ${chainWho(s, m, pid)} ${chainDesc(s, m)} und 1 weiterer Effekt.` : tr`Auf der Kette: ${chainWho(s, m, pid)} ${chainDesc(s, m)} und ${n} weitere Effekte.`);
        const e = linkEffect(s, m); if (e) out.push(`„${e}“`);
        out.push(tr('Was du jetzt spielst, wirkt zuerst. Passen gilt für alle Effekte, dann wirken sie.'));
    } else if (s.chain.length) {
        const t = s.chain[s.chain.length - 1];
        if (t.kind === 'proposal') out.push(tr`Angriff angekündigt: ${nameOf(s, t.att)} → ${nameOf(s, t.def)}.`, tr('Was du jetzt spielst, wirkt vor dem Angriff. Passen: Der Angriff findet statt.'));
        else { out.push(tr`Auf der Kette: ${chainWho(s, t, pid)} ${chainDesc(s, t)}.`); const e = linkEffect(s, t); if (e) out.push(`„${e}“`); out.push(tr('Was du jetzt spielst, wirkt zuerst. Passen: Der Effekt wirkt.')); }
    } else if (s.battle) {
        const st = s.battle.step;
        out.push(st === 'protect' ? tr('Was du jetzt spielst, wirkt, bevor beschützt wird. Passen: Weiter zum Beschützen.')
            : st === 'damage' ? tr('Letzte Gelegenheit vor dem Kampfschaden. Passen: Der Kampfschaden wird verteilt.') : tr('Passen: Der Kampf geht weiter.'));
    } else if (s.phase === 'end') out.push(tr('Ende des Zuges. Noch etwas spielen?'));
    else if ((s.phase === 'draw' || s.phase === 'start') && s.activePlayer !== pid) out.push(tr('Zugbeginn des Gegners. Etwas spielen?'));
    return out.length ? out.join(' ') : tr('Reagieren?');
}
// Kampf in einem Satz; nach dem Beschützen mit dem ursprünglichen Verteidiger (EK.protectDo merkt ihn als protectedFrom)
function battleLine(s) {
    const b = s.battle; if (!b || !b.att) return '';
    if (b.protectedBy && b.protectedFrom && b.protectedBy === b.def) return tr`Kampf: ${nameOf(s, b.att)} greift an. ${nameOf(s, b.def)} hat ${nameOf(s, b.protectedFrom)} beschützt und ist jetzt der Verteidiger.`;
    return tr`Kampf: ${nameOf(s, b.att)} greift ${nameOf(s, b.def)} an.`;
}
function chainWho(s, it, pid) { return it.pl === pid ? tr('(deins)') : tr('(Gegner)'); }
// Der Absatz der Karte, der gerade wirkt: Kraft (">>>"), ausgelöster Effekt ("When …"), Belohnung, sonst der Text ohne Kräfte
function linkEffect(s, it) {
    const l = it.kind === 'card' ? null : it.src && locate(s, it.src), id = it.kind === 'card' ? it.card.id : it.srcId || (l && l.c && l.c.id);
    const cd = CARDS[id]; if (!cd || !cd.text) return '';
    const raw = (typeof OCR !== 'undefined' && OCR[id] && OCR[id][1]) || cd.text;        // OCR-Text behält die Absätze (<p>)
    const paras = String(raw).split(/\s*<p>\s*/i).map(p => p.replace(/\s*\((?=[^)]*[a-z]{3})[^)]*\)/gi, '').trim()).filter(Boolean);
    let pick;
    if (it.kind === 'card') pick = paras.filter(p => !p.includes('>>>'));
    else if (it.kind === 'trigger') pick = paras.filter(p => /^(?:\[[^\]]+\] Hero: )?(?:When|Whenever|At |After|If |Each )/i.test(p)).slice(0, 1);
    else if (it.kind === 'reward') pick = paras.filter(p => /^Reward:/i.test(p));
    else { const pw = paras.filter(p => p.includes('>>>')); pick = pw.filter(p => it.label && p.includes(it.label)).slice(0, 1); if (!pick.length) pick = pw.length === 1 ? pw : []; }
    const t = pick.join(' ');
    return t.length > 220 ? '' : t;                                                         // zu lang: nur der Name (Karte ist im Fenster zu sehen)
}
function nameOf(s, uid) { const c = findCharacter(s, uid); return c ? c.name : '?'; }
function chainDesc(s, it) {
    if (it.kind === 'card') return it.card.name;
    if (it.kind === 'proposal') return tr`Angriff: ${nameOf(s, it.att)} → ${nameOf(s, it.def)}`;
    return `${it.srcName || nameOf(s, it.src)}: ${it.label || tr('Kraft')}`;
}

// ---------------------------------------------------------------- Kosten
// targets: gewählte Ziele (beim Bezahlen bekannt) – Ring of Binding: "abilities that target your hero"
const COST_MODS = [];   // (s, pid, card) => Änderung der Spielkosten (ohne Karte im Spiel, z. B. "next ally this turn")
function getPlayCost(s, p, card, x = 0, targets = null) {
    if (!card) return 0;
    let cost = (card.cost || 0) + (card.xCost ? (x || 0) : 0);
    if (isQuestish(card) || card.type === 'Location' || card.type === 'Hero') return 0;
    // Erst Erhöhungen, dann Senkungen in beliebiger Reihenfolge (CR 707.1e): die "to a minimum of (1)"-Senkungen
    // kommen zuerst – ihre Grenze gilt nur für sie selbst, danach dürfen die übrigen bis 0 senken
    let less = 0;
    const mod = v => { if (v > 0) cost += v; else less -= v; };
    // Nature's Swiftness: (5) weniger für die nächste Karte in diesem Zug
    pes(s, p.id, 'nextCardLess').forEach(m => { if (!m.used) less += m.v; });
    // Set 2/3: eigene Kostenregel der Karte, Dauereffekte, "next ability/Pet this turn"
    const f = fx(card);
    if (f && f.selfCost) mod(f.selfCost(s, p.id, card, x) || 0);
    let minOne = 0;
    for (const e of auraSrcs(s)) {
        const h = FX[e.fx || e.c.id].aura.cost; if (!h) continue;
        const r = h(s, e.c, e.pid, p.id, card, targets); if (!r) continue;
        if (typeof r === 'object') minOne += r.min1 || 0; else mod(r);
    }
    for (const f of COST_MODS) mod(f(s, p.id, card, targets) || 0);                                // Set drums: Stormwind City
    pes(s, p.id, 'nextAbilityLess').forEach(m => { if (!m.used && card.type === 'Ability') less += m.v; });
    pes(s, p.id, 'nextPetLess').forEach(m => { if (!m.used && card.isPet) less += m.v; });
    if (card.xCost) pes(s, p.id, 'xLess').forEach(m => { if (!m.used) less += m.v; });          // The Skull of Gul'dan: "the next time you pay a cost with (X) in it"
    pes(s, p.id, 'next2HLess').forEach(m => { if (!m.used && card.type === 'Weapon' && card.twoHanded) less += m.v; });   // Halavar (Set 6)
    // Staff of the Ruins: "(1) less … for each card in your graveyard with the same name as that ability"
    pes(s, p.id, 'ruins').forEach(m => { if (!m.used && card.type === 'Ability') less += p.graveyard.filter(c => c.name === card.name).length; });
    pes(s, p.id, 'abilitiesLessMin1').forEach(m => { if (!m.used && card.type === 'Ability') minOne += m.v; });   // m.next: nur die nächste Fähigkeit (Arcane Inferno, cardfx20.js)
    if (card.type === 'Ability' && card.school === 'Elemental' && (p.ongoing || []).some(o => o.id === 108)) {
        minOne += (p.ongoing || []).filter(o => o.id === 108).length;                     // Elemental Focus, min (1)
    }
    if (minOne > 0) cost = Math.max(Math.min(cost, 1), cost - minOne);                    // "… to a minimum of (1)"
    cost -= less;
    return Math.max(0, cost);
}
// Karten, die "wie Ressourcen" zum Bezahlen erschöpft werden können: Resourcefulness (Set drums), Gromble the Apt (Set honor),
// Gale Winds, Hemet Nesingwary (Set icecrown). Bezahlt wird zuerst mit Ressourcen, dann mit diesen Karten.
// Arcane Potency (Set ancients): "can be exhausted to pay the cost of abilities as though it were a resource" – zahlt nur, solange die Kosten
// einer Fähigkeitskarte geprüft oder bezahlt werden (PAY_FOR = 'Ability': canPlayCard, canPlayImmediately, playVariants, Vorbereitung/Bezahlung)
let PAY_FOR = null;
function withPayFor(card, fn) { const o = PAY_FOR; PAY_FOR = card && card.type === 'Ability' ? 'Ability' : null; try { return fn(); } finally { PAY_FOR = o; } }
function withQuestPay(fn) { const o = PAY_FOR; PAY_FOR = 'Quest'; try { return fn(); } finally { PAY_FOR = o; } }   // Lorewalker Cho (Set mists): Allies bezahlen Quests wie Ressourcen
function extraPayers(p) {
    const runes = (p.runes || []).filter(r => !r.exhausted);                              // Raid (Molten Core): Runen bezahlen wie Ressourcen, sind aber keine (R303.3a)
    if (runes.length) return [...extraPayersBase(p), ...runes];
    return extraPayersBase(p);
}
function extraPayersBase(p) {
    const ong = id => (p.ongoing || []).some(o => o.id === id && !o.attachedTo), al = id => p.allies.some(a => a.id === id);
    const r7030 = ong(7030), r10100 = al(10100), r13167 = al(13167), r13026 = (p.ongoing || []).some(o => o.id === 13026), r21124 = al(21124), r24022 = PAY_FOR === 'Ability' && ong(24022);
    const r37209 = !!p.heroPay36, r37263 = PAY_FOR === 'Quest' && p.allies.some(a => a.id === 37263 && !a.dormant);   // Crimson Cloud Serpent (Journey), Lorewalker Cho (Set mists)
    if (!r7030 && !r10100 && !r13167 && !r13026 && !r21124 && !r24022 && !r37209 && !r37263) return [];
    const out = new Set();
    if (r24022) p.ongoing.filter(o => o.id === 24022 && !o.attachedTo).forEach(c => out.add(c));   // Arcane Potency
    if (r7030) { out.add(p.hero); p.allies.filter(a => !a.isToken && !a.isTotem).forEach(a => out.add(a)); }
    if (r10100) out.add(p.hero);
    if (r13167) [p.hero, ...p.allies].filter(c => (c.type === 'Hero' ? hasHeroClass(c, 'Hunter') : (c.allyClass === 'Hunter' || (c.allyTypes || []).includes('Hunter')))).forEach(c => out.add(c));
    if (r13026) [...(p.ongoing || []), ...p.allies.filter(a => a.isTotem)].forEach(c => out.add(c));
    if (r21124) p.allies.filter(a => hasType(a, 'Peasant')).forEach(c => out.add(c));   // Militia Commander Balor (Throne)
    if (r37209) out.add(p.hero);
    if (r37263) p.allies.forEach(c => out.add(c));
    return [...out].filter(c => !c.exhausted);
}
function getReadyRes(p) { return p.resources.filter(r => !r.exhausted).length + extraPayers(p).length; }
// first: Ressource(n), die zuerst erschöpft werden, falls bereit (Corki's Ransom bezahlt mit sich selbst – sie geht ohnehin auf die Hand;
// Koo'zar bezahlt mit Ziel-Ressourcen, die er danach wieder bereit macht – CR 707.1d/e: Ziele vor den Kosten)
// Into the Maw of Madness (353, 'Destroy this quest to complete it'): die CPU zerstört sie im eigenen Zug erst, wenn sie zum Bezahlen
// erschöpft wurde – bereit zerstört wäre eine Ressource verschenkt (Nutzer 11.12.2026). Im Gegnerzug (Zugende) darf sie jederzeit.
function aiHoldMaw(s, pid, r) {
    if (r.card.id === 353 && !r.exhausted && s.activePlayer === pid && !isHuman(s, pid)) return true;
    const f = FX[r.card.id]; return !!(f && f.aiQuestSkip && !isHuman(s, pid) && f.aiQuestSkip(s, pid, r));   // nur KI-Hinweis (The Root of All Evil)
}
function payRes(p, n, first) {
    if (n <= 0) return true;
    if (getReadyRes(p) < n || !payOk(p, n)) return false;
    let paid = 0;
    for (const f of [].concat(first || [])) if (f && !f.exhausted && p.resources.includes(f) && paid < n) { f.exhausted = true; paid++; }   // CR 412.2: auch offene Ressourcen
    // Erst verdeckte Ressourcen, dann offene Quests, offene Locations zuletzt (ihre [Activate]-Kräfte brauchen sie bereit)
    const isLoc = r => r.card && r.card.type === 'Location';
    for (const r of p.resources) if (!r.exhausted && r.faceUp && r.card && r.card.id === 353 && paid < n) { r.exhausted = true; paid++; }   // Into the Maw of Madness zuerst: wird danach zerstört
    for (const r of p.resources) if (!r.exhausted && !r.faceUp && paid < n) { r.exhausted = true; paid++; }
    for (const r of p.resources) if (!r.exhausted && !isLoc(r) && paid < n) { r.exhausted = true; paid++; }
    for (const r of p.resources) if (!r.exhausted && paid < n) { r.exhausted = true; paid++; }
    for (const c of extraPayers(p)) if (paid < n) { c.exhausted = true; paid++; }               // "as though they were resources"
    return true;
}
const STRIKE_MODS14 = [];   // (s, pid, Waffe) => Kostenänderung ohne Karte im Spiel
function strikeCost(s, p, w) {
    let c = w.b ? w.b.strike || 0 : w.strike || 0;
    c -= countCtrl(s, p.id, 286);                                                         // Edgemaster's Handguards
    if (w.slot === 'Melee') pes(s, p.id, 'gorebelly').forEach(m => { if (!m.used) c -= 3; });
    tms(s, w, 'twig').forEach(m => { if (!m.used) c -= 3; });                             // Twig of the World Tree
    tms(s, w, 'strikeLess').forEach(m => { if (!m.used) c -= m.v; });                     // "You pay (N) less the next time you strike with this weapon"
    pes(s, p.id, 'nextStrikeLess').forEach(m => { if (!m.used && (!m.slot || m.slot === w.slot)) c -= m.v; });   // "You pay (N) less the next time you strike with a [Ranged] weapon this turn"
    c += auraSum(s, 'strike', p.id, w);                                                   // Dauereffekte (Set 2/3)
    for (const f of STRIKE_MODS14) c += f(s, p.id, w) || 0;                              // Frost-bound Chain Bracers (Set icecrown): "this turn"
    return Math.max(0, c);
}

// ---------------------------------------------------------------- Karten spielen
// Held, mit dem das Deck gebaut wurde: Klassen-/Fraktions-Icons und "[Trait] Hero Required" sind Deckbau-Regeln (CR 100.2a/b).
// Nach einem Master Hero (CR 301.4a, z. B. Kel'Thuzad: klassenlos, neutral) zählt weiter der Starthelden – sonst wären Puncture,
// Pummel, Death Wish & Co. danach unspielbar. "[Trait] Hero: …"-Kräfte (CR 206.1c) prüfen dagegen den aktuellen Helden.
// Helden mit zwei Klassen (Tomb: Augh „Pygmy Mage Warrior“ u. a., Daten: card.classes): CR 206.1a – ein Held hat jede Klasse
// seiner Typzeile; CR 100.2a – Klassenkarten sind erlaubt, wenn sie eine Klasse mit dem Helden teilen.
function heroClasses(h) { if (!h) return []; const d = CARDS[h.id]; return h.classes || (d && d.classes) || (h.class ? [h.class] : []); }   // Instanz oder Kartendaten (cardfx24.js)
function hasHeroClass(h, k) { return !!h && !!k && (h.class === k || heroClasses(h).includes(k)); }
function deckHeroOf(p) { const h = p && p.hero; if (!h || !h.masterHero) return h; return (p.removed || []).find(c => c.uid === p.startHeroUid) || h; }
function cardMatchesPlayer(card, player) {
    if (!card || !player) return false;
    // Roguelike-Gegner: feste, von Hand geplante Decks dürfen Karten fremder Fraktionen/Klassen enthalten (Nutzer 08.12.2026: Ryno beim
    // Meister der Teufelsmagie). Talent- und "<Race>/<Faction> Hero Required"-Bedingungen gelten weiter (Nutzer 08.12.2026).
    if (player.rlAnyCard) return heroReqOk(player.hero || player, card);
    const dh = player.hero && player.hero.masterHero ? deckHeroOf(player) : null;
    const hero0 = dh || player.hero || player;
    if (typeof HERO_DECK_RULES !== 'undefined' && hero0 && HERO_DECK_RULES[hero0.id]) return HERO_DECK_RULES[hero0.id](card, hero0);   // Dämonen-Helden (Set illidan): eigene Deckbau-Regel
    const fac = dh ? dh.faction : player.faction || (player.hero && player.hero.faction);
    const kh = dh || player.hero || null, klasses = kh && kh.classes ? kh.classes : [dh ? dh.class : player.className || player.class || (player.hero && player.hero.class)];
    // Set mists, Pandaren-Helden (factionChoice): "You can include either [Alliance] or [Horde] cards" – solange keine Fraktion feststeht (Deckbau), passen beide;
    // im Spiel gilt die Fraktion des Decks (createPlayerState, deckFactionOf). Beide gemischt meldet factionMixErr.
    const facFree = hero0 && hero0.factionChoice && fac !== 'Alliance' && fac !== 'Horde';
    if (card.allowedFactions && card.allowedFactions.length && !card.allowedFactions.includes(fac) && !(facFree && card.allowedFactions.some(f => f === 'Alliance' || f === 'Horde'))) return false;
    if (card.allowedClasses && card.allowedClasses.length && !card.allowedClasses.some(k => klasses.includes(k))) return false;
    if (!heroReqOk(hero0, card)) return false;                                            // "<Race>/<Faction> Hero Required" (Deckbau)
    return true;
}
function talentOk(p, card) { return talentReqOk(card, deckHeroOf(p)); }
// "<Talent> Hero Required"; Obliveron (Set illidan) darf "any Traitor cards" spielen
function talentReqOk(card, hero) { return (card.talentReq !== 'Traitor' || hero.talent === 'Traitor' || !!hero.traitorCards) && talentSpecOk(card, hero); }
// CR 100.2c "[Talent Spec] Talent" (Card Reference 2013, card.talentSpec): nur mit Helden dieses Talents; Helden ohne Talent dürfen
// Talente nur einer Richtung im Deck haben (talentMixErr), Traitor-Helden gar keine.
// CR 100.2b: ältere "<Talent Spec> Hero Required"-Karten (card.talentReq) gelten als "[Talent Spec] Talent"
function cardTalentSpec(card) { return card.talentSpec || (card.talentReq && card.talentReq !== 'Traitor' ? card.talentReq : null); }
function talentSpecOk(card, hero) { const sp = cardTalentSpec(card); return !sp || (!hero.traitorCards && (!hero.talent || hero.talent === sp)); }
// Set mists, Pandaren-Helden: Fraktion des Decks (nur Alliance- oder nur Horde-Karten) und Fehler bei beiden
function deckFactionOf(ids) { const f = new Set(); for (const id of ids || []) { const c = CARDS[id]; if (!c) continue; for (const x of [...(c.allowedFactions || []), c.factionReq].filter(Boolean)) if (x === 'Alliance' || x === 'Horde') f.add(x); } return [...f]; }
function factionMixErr(hero, ids) { return hero && hero.factionChoice && deckFactionOf(ids).length > 1; }
function talentMixErr(hero, ids) { if (!hero || hero.talent) return null; const sp = [...new Set(ids.map(id => CARDS[id] && cardTalentSpec(CARDS[id])).filter(Boolean))]; return sp.length > 1 ? sp : null; }
// Klassen eines Helden (CR 206.1a: jede Klasse seiner Typzeile). Die Monster-Helden aus Tomb haben zwei ("Pygmy Mage Warrior"),
// alle anderen ihre eine; c.classes setzt cards.js applyOCR, Spielobjekte fallen auf die Kartendaten zurück.
// "<Race> Hero Required" / "<Faction> Hero Required" (Set 2/3)
function heroReqOk(hero, card) {
    if (!card || !hero) return true;
    if (card.raceReq && !(' ' + (hero.race || '') + ' ').includes(' ' + card.raceReq + ' ')) return false;   // Garona "Orc Draenei": beide Rassen (CR 206.1)
    if (card.factionReq && hero.faction !== card.factionReq && !(hero.factionChoice && hero.faction !== 'Alliance' && hero.faction !== 'Horde' && (card.factionReq === 'Alliance' || card.factionReq === 'Horde'))) return false;   // Pandaren (Set mists): im Deckbau beide
    if (card.loyalReq && hero.talent === 'Traitor') return false;                       // "Loyal Hero Required" (Set illidan): kein Traitor-Held
    if (card.classReq && !card.classReq.some(k => hasHeroClass(hero, k)) && !(card.scourgeOr && hero.scourge)) return false;   // "[Hunter], [Mage] … Hero Required", "Scourge or [Death Knight] Hero Required" (Sets scourgewar/icecrown)
    if (card.scourgeReq && !hero.scourge) return false;
    if (card.monsterReq && !hero.monster) return false;                                  // "Monster Hero Required" (Set Throne: Commander Ulthok)                                   // "Scourge Hero Required" (Set icecrown)
    if (card.profReq && typeof profsOf === 'function' && !profsOf(hero).includes(card.profReq)) return false;   // "<Beruf> Hero Required" (Drums of War Crafted)
    return true;
}
const INSTANT_EXTRA = [];   // (s, p, card) => true
// Ersatzkosten: die der Karte selbst (FX.alt) oder aus anderen Karten im Spiel (GLOBAL_ALT: Battlemage Vyara, Set illidan)
const GLOBAL_ALT = [];
function altOf(s, pid, card) { const f = fx(card); for (const g of GLOBAL_ALT) if (g.free && g.can(s, pid, card)) return g;   /* gratis schlägt andere Ersatzkosten */ if (f.alt && f.alt.can(s, pid, card)) return f.alt; for (const g of GLOBAL_ALT) if (g.can(s, pid, card)) return g; return null; }
const PLAY_ANYWAY = [];   // (s, pid, card) => true: auch ohne eigenes legales Ziel spielbar (Spell Shaping: als Kopie einer anderen Fähigkeit, agm.js)
function gladMaulOk(s, pid) { const p = getPlayer(s, pid); return p.deck.length > 0 && p.hero.weapons.some(w => w.id === 10173 && active(s, w)); }   // Gladiator's Maul: "You can place the top card of your deck face down (as your one resource per turn)."
function isInstantFor(s, p, card) {
    if (alliesOf(getOpponent(s, p.id)).some(a => a.id === 6200 && active(s, a)) && p.hand.includes(card)) return false;   // Edward the Odd (Set illidan): Karten in gegnerischen Händen verlieren "instant"
    if (card.instant) return true;
    if (pes(s, p.id, 'handInstant').some(m => !m.used) && p.hand.includes(card)) return true;   // Presence of Mind (Set drums): "Cards in your hand are instant this turn until you play a card"
    if (countCtrl(s, p.id, 324) > 0 && ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(card.type)) return true; // Hand of Edward
    if (card.type === 'Weapon' && pes(s, p.id, 'weaponsInstant').length) return true;    // Victoria Jaton
    if (card.type === 'Ally' && pes(s, p.id, 'alliesInstant').some(m => !m.used)) return true; // The Fare of Lar'korwi
    if (card.isPet && pes(s, p.id, 'petsInstant').length) return true;                     // Bildros Nullvoid (Set 6)
    if (card.type === 'Ally' && auraAny(s, 'allyInstant', p.id, card)) return true;          // Magistrix Oleinas (Set 6)
    if (card.type === 'Ally' && pes(s, p.id, 'typeInstant').some(m => hasType(card, m.t))) return true;   // Mulgore (Reign): "Tauren allies in your hand are Instant this turn until you play a Tauren ally"
    if (card.type === 'Ability' && auraAny(s, 'abilityInstant', p.id, card)) return true;   // Concentration Aura (Set honor)
    if (INSTANT_EXTRA.some(f => f(s, p, card))) return true;                                  // Warbringer (Set icecrown)
    return false;
}
// Darf pid jetzt etwas mit Instant-Geschwindigkeit tun?
function hasPriority(s, pid) { return (s.win && s.win.prio === pid && !s.pending) || (s.pending && s.pending.kind === 'priority' && s.pending.pid === pid); }
function canActMain(s, pid) { return isIdle(s) && s.activePlayer === pid; }
function canActInstant(s, pid) { return canActMain(s, pid) || hasPriority(s, pid) || (s.phase === 'end' && s.win && s.win.prio === pid); }

// Ziel-Slots einer Karte/Kraft: [{label, cands:[uid], min, max}]
// Mehrspieler: "friendly" schließt die Spieler des eigenen Teams ein (CR-Glossar "Friendly"), "you control"/"your" nicht.
// targetCands mit side 'friendly' meint das Team, wenn der Text der Quelle (gespielte Karte, Kraft, Auslöser) "friendly" sagt.
let SLOT_SRC = null;
function friendlyIsTeam(s) {
    if (!s.pids) return false;
    const ids = [SLOT_SRC && SLOT_SRC.id, s.resolvingCard && s.resolvingCard.id, s.trigSrcId];
    return ids.some(id => id !== undefined && id !== null && CARDS[id] && /\bfriendly\b/i.test(CARDS[id].text || ''));
}
// Spieler als Ziel/Wahl ("target player", "target opponent"): Optionen mit plFoe (Gegner) bzw. plSelf (du selbst).
// Mehrspieler: "Gegner" wird zu je einer Option pro Gegner, bei "target player" (beide vorhanden) kommen die Mitspieler dazu.
// Jede Spieler-Option trägt pl (Spieler) und heroUid – die Oberfläche lässt den Helden des Spielers anklicken.
const PLAYER_OPT_FILTER = [];   // (s, pid, wählender Spieler) => true: Spieler fällt als Wahl weg (Blessing of Salvation: Untargetable)
function expandPlayerOpts(s, pid, opts) {
    if (!Array.isArray(opts) || !opts.some(o => o && (o.plFoe || o.plSelf))) return opts;
    const any = opts.some(o => o && o.plFoe) && opts.some(o => o && o.plSelf), out = [];
    const mk = (o, i, label) => ({ ...o, label, v: i, pl: i, heroUid: getPlayer(s, i).hero.uid, ai: typeof o.ai === 'function' ? o.ai(s, i) : o.ai });   // ai als Funktion: Wert je Spieler (Hateful Strike)
    for (const o of opts) {
        if (!o || !(o.plFoe || o.plSelf)) { out.push(o); continue; }
        if (o.plFoe) { const f = foePids(s, pid); for (const i of f) out.push(mk(o, i, s.pids && f.length > 1 ? `${o.label}: ${getPlayer(s, i).hero.name}` : o.label)); continue; }
        out.push(mk(o, o.v, o.label));
        if (any && s.pids) for (const i of friendPids(s, pid)) if (i !== o.v) out.push(mk(o, i, getPlayer(s, i).hero.name));
    }
    return out.filter(o => !o || o.pl === undefined || !PLAYER_OPT_FILTER.some(f => f(s, o.pl, pid)));
}
function modeOpts(s, pid, f, card, ctx) { if (card && card.wearer && !WEAR) return wearRun(wearOf(card, pid), () => modeOpts(s, pid, f, card, ctx)); return expandPlayerOpts(s, pid, f.modes(s, pid, card, ctx)); }
// Karte, deren Ziele gerade bestimmt werden (UNTARGET_OK: "mit einer deiner Fähigkeiten" – Roguelike-Artefakt Spectral Sight)
let _tgtCard = null;
function targetSlots(s, pid, f, card, ctx) {
    if (card && card.wearer && !WEAR) return wearRun(wearOf(card, pid), () => targetSlots(s, pid, f, card, ctx));
    const prevSrc = SLOT_SRC; SLOT_SRC = card || null;
    const prevTc = _tgtCard; _tgtCard = card || null;
    let sl; try { sl = f && f.slots ? f.slots(s, pid, card, ctx || {}) : []; } finally { SLOT_SRC = prevSrc; _tgtCard = prevTc; }
    // KI: Heil-Ziele (Text "heals", Ziel ohne harm und ohne eigene Bewertung) nach geheiltem Schaden ordnen – sonst wählte sie
    // den wertvollsten eigenen Charakter, auch unverletzt (Soothing Wave, Piana, Tribemother Torra, Boris Brightbeard)
    const txt = (card && CARDS[card.id] && CARDS[card.id].text) || '';
    // Anhänge ausgenommen (Priest Training: das Ziel trägt nur die verliehene Heil-Kraft – dort zählt ein guter Träger, nicht sein Schaden)
    // Heilmenge aus dem Text ("heals 4 damage"; "heals all damage" → 99); x.heal markiert das Ziel als Heilung (aiBadTargets: mit Eclipse auch Gegner)
    const hm = /\bheals? (\d+) damage/i.exec(txt), hAmt = hm ? +hm[1] : 99;
    if (/\bheals?\b/i.test(txt) && !/\bdeals?\b/i.test(txt) && !(card && CARDS[card.id] && CARDS[card.id].attach)) for (const x of sl) if (x && x.harm === false && !x.ai) { x.ai = (u, st) => healValue(st || s, pid, u, hAmt); x.heal = hAmt; }
    // Heilende Anhänge ("your hero heals … attached", Renew): Zielordnung bleibt, nur mit Eclipse zählt ein beschädigter Gegner als Angriff
    if (/\byour hero heals\b/i.test(txt) && !/\bdeals?\b/i.test(txt) && card && CARDS[card.id] && CARDS[card.id].attach) for (const x of sl) if (x && x.harm === false && !x.ai) {
        x.heal = hAmt; x.ai = (u, st) => { const ss = st || s, l = locate(ss, u); return l && isFoePid(ss, pid, l.pid) ? healValue(ss, pid, u, hAmt) : aiTargetValue(ss, pid, u, false); };
    }
    return sl;
}
// Gibt es überhaupt legale Ziele? Bei "Choose one" reicht ein möglicher Modus (CR 707.1c),
// bei X-abhängigen Zielen (z. B. "Destroy target ability with cost X") reicht ein mögliches X.
function targetsPossible(s, pid, f, card, x, mode) {
    if (!f || !f.slots) return true;
    const ok = (xx, mm) => targetSlots(s, pid, f, card, { x: xx, mode: mm }).every(sl => { const mn = sl.min === undefined ? 1 : sl.min; return mn <= 0 || sl.cands.length >= mn; });
    const modes = mode !== undefined && mode !== null ? [mode] : f.modes ? modeOpts(s, pid, f, card, { x }).map((m, i) => (m.v !== undefined ? m.v : i)) : [undefined];
    // X noch nicht gewählt: Ziel-Slots behandeln ein offenes X als "beliebig" (FX.xValues nutzt nur die KI)
    return modes.some(mm => ok(x, mm));
}
function canPlayCard(s, pid, card, opts = {}) { return withPayFor(card, () => canPlayCard0(s, pid, card, opts)); }
function canPlayCard0(s, pid, card, opts = {}) {
    const p = getPlayer(s, pid);
    if (!card || isQuestish(card) || card.type === 'Location' || card.type === 'Hero' || card.type === 'Arena') return tr('Diese Karte kann nicht gespielt werden');
    // Klassen-/Fraktionssymbole, "[Trait] Hero Required" und Talente sind reine Deckbau-Regeln (CR 100.2a–c): eine Karte, die man
    // im Spiel auf die Hand bekommt, darf man ausspielen (CR 409.1 kennt keine solche Bedingung)
    if (cantPlayCards(s, pid)) return tr('Du kannst in diesem Zug keine Karten spielen (Fang of the Crystal Spider)');
    const blk = playBlocked(s, pid, card); if (blk) return blk;
    const inst = isInstantFor(s, p, card);
    if (!inst && !canActMain(s, pid)) return tr('Nur in deiner Aktionsphase bei leerer Kette');
    if (inst && !canActInstant(s, pid)) return tr('Gerade keine Priorität');
    // Hinterhalt (Abenteuermodus): die Karte kommt immer verdeckt – voller Preis, weder Ziel noch andere Bedingungen. opts.fd === false: ließe sie sich jetzt auch sofort aufdecken? (CPU)
    if (card.ambush && opts.fd !== false) return opts.free || getReadyRes(p) >= getPlayCost(s, p, card, 0) ? null : tr('Nicht genug Ressourcen');
    if (opts.fd) return tr('Diese Karte kann nicht verdeckt gespielt werden');
    const f = fx(card);
    if (f.canPlay) { const e = f.canPlay(s, pid, card); if (e !== true && e) return e; }
    const minX = card.xCost ? ((f.xRange && f.xRange(s, pid, card).min) || 0) : 0;
    // X ohne X-Kosten (Finishing Move, z. B. Surge of Adrenaline: "You pay (X) less"): bezahlbar, wenn irgendein erlaubtes X reicht
    let costX = opts.x !== undefined ? opts.x : minX;
    if (!card.xCost && f.xRange && opts.x === undefined) { const xr = f.xRange(s, pid, card); if (xr.min > xr.max) return tr('Kein gültiger Wert für X');
        for (let x = xr.min; x <= xr.max; x++) if (getPlayCost(s, p, card, x) < getPlayCost(s, p, card, costX)) costX = x; }
    const altCost = !!opts.free || (f.altCost && f.altCost(s, pid, card)) || !!altOf(s, pid, card);   // opts.free: ohne Kosten (Jingling Bell)
    if (!altCost && getReadyRes(p) < getPlayCost(s, p, card, costX)) return tr('Nicht genug Ressourcen');
    if (!altCost && p.noPay && !(card.xCost || f.xRange ? Array.from({ length: getReadyRes(p) + 1 }, (_, x) => x).some(x => getPlayCost(s, p, card, x) <= getReadyRes(p) && payOk(p, getPlayCost(s, p, card, x))) : payOk(p, getPlayCost(s, p, card, costX)))) return tr('Diese Kosten können gerade nicht bezahlt werden');
    // Pflichtziele vorhanden? Bei X-Kosten ohne festes X: irgendein bezahlbares X mit Ziel genügt
    // (Mind Control: "target ally with cost X" – mit X = 0 gäbe es meist kein Ziel)
    let xs = [opts.x !== undefined ? opts.x : (card.xCost ? minX : undefined)];
    if (opts.x === undefined && card.xCost) {
        const xr = f.xRange ? f.xRange(s, pid, card) : { min: 0, max: 9 };
        const maxX = altCost ? xr.max : Math.min(xr.max, getReadyRes(p) - getPlayCost(s, p, card, 0));
        for (let x = minX + 1; x <= maxX; x++) xs.push(x);
    }
    if (!xs.some(x => targetsPossible(s, pid, f, card, x, opts.mode)) && !PLAY_ANYWAY.some(f => f(s, pid, card))) return tr('Kein legales Ziel');
    return null;
}

// Haupteinstieg für Aktionen
function applyAction(s, action, isSim = false, actorId = null) {
    if (!action || !s || s.gameOver) return false;
    const pid = action.actorId || actorId || s.activePlayer;
    if (aiLoopGuard(s, action, pid)) return false;
    const err = validateAction(s, action, pid);
    if (err) { if (s.real) D(s, 'rej', `REJECTED ${action.type} by P${pid}: ${DL_EN(String(err))}`, { pid }); return false; }                                                               // Grund zeigt die Oberfläche (Meldung im Spielfeld)
    // Nur für die laufende Partie (G): takeUndoSnapshot kopiert G – andere echte Zustände (Regeltests im Browser) haben keinen Undo
    const undoSnap = (isReal(s) && pid === 1 && typeof takeUndoSnapshot === 'function' && typeof G !== 'undefined' && s === G) ? takeUndoSnapshot() : null;   // auch Entscheidungen: Rückgängig Schritt für Schritt
    s._hidden = false; s._oppDecided = false;
    doAction(s, action, pid);
    process(s);
    refreshDisplay(s);
    if (undoSnap && typeof commitUndoSnapshot === 'function') commitUndoSnapshot(undoSnap, action);
    return true;
}

// Rückgängig (main.js): Was wird aus dem Zustand "before" (vor einer eigenen Aktion), nachdem sie zu s geführt hat?
// 'clear' = neue Information (Deck verändert/gemischt, verdeckte Karten, Zufall) oder der Gegner hat entschieden (z. B. eine Antwort
//           gespielt) bzw. Zugende → kein Weg mehr zurück, Verlauf löschen;
// 'push'  = eigener Schritt, danach ist wieder der Spieler dran (Aktionsphase oder eigene Entscheidung, z. B. welche Karte bleibt);
// 'skip'  = sonst (kein neuer Schritt)
function undoVerdict(before, s, action, pid = 1) {
    const sig = pl => pl.deck.join(',');
    // Karte verlässt eine Gegnerhand (gespielt, abgeworfen …): sie ist jetzt bekannt → kein Weg zurück
    const handOut = p => { const b = getPlayer(before, p.id), now = new Set(p.hand.map(c => c.uid)); return b && b.hand.some(c => !now.has(c.uid)); };
    if (allPl(s).some(p => p.id !== pid && handOut(p))) return 'clear';
    if (allPl(s).some(p => sig(getPlayer(before, p.id)) !== sig(p)) || s._hidden || s._oppDecided || s.gameOver || action.type === 'END_TURN') return 'clear';
    if (s.activePlayer !== pid || s.phase !== 'main') return 'skip';
    return isIdle(s) || (s.pending && s.pending.pid === pid) ? 'push' : 'skip';
}

function validateAction(s, a, pid) {
    const p = getPlayer(s, pid); if (!p) return tr('Ungültiger Spieler');
    if (s.pending) {
        if (s.pending.pid !== pid) return tr('Warte auf Entscheidung des Gegners');
        if (s.pending.kind === 'choose') {
            if (a.type !== 'CHOOSE') return tr('Bitte zuerst die Entscheidung treffen');
            if (!s.pending.opts.some(o => sameV(o.v, a.v))) return tr('Ungültige Auswahl');
            return null;
        }
        if (s.pending.kind === 'priority') {
            if (a.type === 'PASS') return null;
            if (!['PLAY_CARD', 'ACTIVATE', 'COMPLETE_QUEST', 'COMPLETE_QUEST_ZONE'].includes(a.type)) return tr('Jetzt nur Instants/Kräfte oder Passen');
        }
    } else if (a.type === 'CHOOSE' || a.type === 'PASS') return tr('Keine offene Entscheidung');
    switch (a.type) {
        case 'PASS': return null;
        case 'END_TURN':
            if (!canActMain(s, pid)) return tr('Zug kann jetzt nicht beendet werden');
            if (mustAttack(s, pid).length) return tr`${mustAttack(s, pid)[0].name} muss angreifen (Mocking Blow)`;
            return null;
        case 'PLACE_RESOURCE': {
            if (!canActMain(s, pid)) return tr('Ressourcen nur in deiner Aktionsphase');
            if ((s.placedResource || (s.resPlaced || 0) >= resAllowance(s)) && !(!a.fromDeckTop && p.hand[a.handIdx] && resFree(s, pid, p.hand[a.handIdx]))) return tr('Du hast in diesem Zug schon eine Ressource gelegt');
            if (RES_BLOCK.some(f => f(s, pid))) return tr('Du darfst keine Ressourcen legen');   // Raid-Boss (Raid Rules R100.3)
            if (a.fromDeckTop && a.faceUp) return resTopFaceUpOk(s, pid) && !questFaceUpBlocked(s, pid) ? null : tr('Die oberste Deckkarte kannst du nicht offen als Ressource legen');   // Brann, Bronzebeard Explorer (Set mists)
            if (a.fromDeckTop) return gladMaulOk(s, pid) && !a.faceUp ? null : tr('Die oberste Deckkarte kannst du nicht als Ressource legen');   // Gladiator's Maul (Set honor)
            const c = p.hand[a.handIdx]; if (!c) return tr('Karte nicht auf der Hand');
            if (c.noResource) return tr('Diese Karte kann nicht als Ressource gelegt werden');   // Roguelike-Flüche
            if (a.faceUp && !isQuestish(c) && c.type !== 'Location') return tr('Nur Quests und Locations werden offen gelegt');   // CR 412.1b
            if (a.faceUp && c.type === 'Quest' && questFaceUpBlocked(s, pid)) return tr('Gegner verbietet offene Quests');          // Kam'pah (Set illidan)
            if (!a.faceUp && auraAny(s, 'noFaceDownRes', pid)) return tr('Ressourcen dürfen nicht verdeckt gelegt werden');   // Bangle of Endless Blessings (Set honor)
            { const e = resSwap(s, pid, c, !!a.faceUp); if (typeof e === 'string') return e; }
            if (a.faceUp && FX[c.id] && FX[c.id].faceUpCost) { const e = FX[c.id].faceUpCost.can(s, pid, c); if (e !== true && e) return e; }   // Set gladiator: "As a cost to place this … face up"
            return null;
        }
        case 'COMPLETE_QUEST': {
            if (a.qpid && a.qpid !== pid && !oppQuestOk(s, pid, a.qpid)) return tr('Gegnerische Quests kannst du nicht abschließen');
            const r = questResOf(s, p, a);
            if (!r || !r.faceUp || !isQuestish(r.card) || (r.card.resEvent && a.qpid && a.qpid !== pid)) return tr('Keine offene Quest');
            if (!canActInstant(s, pid)) return tr('Gerade keine Priorität');
            const e = checkQuestCondition(s, p, r); if (e) return e;
            return null;
        }
        case 'COMPLETE_QUEST_ZONE': {                                                      // Set drums: Quest aus Hand, Friedhof oder vom Deck abschließen
            if (!canActInstant(s, pid)) return tr('Gerade keine Priorität');
            const e = questZoneList(s, pid).find(x => x.uid === a.uid); if (!e) return tr('Quest nicht verfügbar');
            return checkQuestCondition(s, p, { card: e.c, faceUp: true, zone: e.zone }) || null;
        }
        case 'PLAY_CARD': {
            const src = playSource(s, p, a); if (!src) return a.gyUid ? tr('Karte nicht im Friedhof') : tr('Karte nicht auf der Hand');
            if (a.gyUid && !src.removed && !src.deck && !src.res && !src.oppHand && typeof gyLocked === 'function' && gyLocked(s, pid)) return tr('Karten können deinen Friedhof nicht verlassen (Adyen the Lightwarden)');
            const c = src.card, dtp = src.deck ? deckTopPlay(s, pid, src.owner) : null;
            if (src.deck && !dtp) return tr('Die oberste Deckkarte kannst du nicht spielen');
            if (src.res && !canPlayFromRes(s, pid, c)) return tr('Karten aus der Ressourcenreihe kannst du gerade nicht spielen');
            if (src.oppHand && !canPlayFromOppHand(s, pid, src.owner)) return tr('Karten aus gegnerischen Händen kannst du gerade nicht spielen');
            if (a.gyUid && !src.deck && !src.res && !src.oppHand && !canPlayFromGy(s, pid, c, src.owner)) return tr('Diese Karte kann nicht aus dem Friedhof gespielt werden');
            const e = canPlayCard(s, pid, c, dtp && dtp.free ? { ...a, free: true } : a); if (e) return e;
            if (dtp && dtp.free && c.xCost && a.x) return tr('Ohne Kosten gespielt: X ist 0');   // CR: ohne Kosten gespielt → X = 0
            if (a.x !== undefined && !(dtp && dtp.free)) { const f = fx(c); const xr = f.xRange ? f.xRange(s, pid, c) : { min: 0, max: 99 }; if (a.x < xr.min || a.x > xr.max) return tr('Ungültiges X'); if (withPayFor(c, () => getReadyRes(p)) < getPlayCost(s, p, c, a.x) && !(fx(c).altCost && fx(c).altCost(s, pid, c))) return tr('Nicht genug Ressourcen'); }
            const tErr = c.ambush ? null : checkGivenTargets(s, pid, fx(c), c, a); if (tErr) return tErr;
            return null;
        }
        case 'ACTIVATE': {
            const src = findCharacter(s, a.srcUid); if (!src) return tr('Quelle nicht gefunden');
            const pw = getPower(s, src, a.key); if (!pw) return tr('Keine solche Kraft');
            const e = canUsePower(s, pid, src, pw, a); if (e) return e;
            const tErr = checkGivenTargets(s, pid, pw, src, a); if (tErr) return tErr;
            return null;
        }
        case 'ATTACK': {
            if (!canActMain(s, pid)) return tr('Angriffe nur in deiner Aktionsphase');
            const att = findCharacter(s, a.attackerUid), def = findCharacter(s, a.defenderUid);
            if (!att || !def) return tr('Charakter nicht gefunden');
            if (ctrlOf(s, att) !== pid) return tr('Nicht dein Charakter');
            if (!canAttackNow(s, att, p) || !attackGyOk(s, att)) return tr`${att.name} kann nicht angreifen`;
            if (a.sabotage) { if (!sabotageTargets(s, att).some(x => x.uid === def.uid)) return tr('Kein gültiges Sabotage-Ziel'); return null; }
            const e = attackTargetError(s, att, def); if (e) return e;
            if (winterCost(s, att, def) > getReadyRes(p)) return tr("Winter's Grasp: nicht genug Ressourcen");
            return null;
        }
        case 'CHOOSE': return tr('Keine offene Entscheidung');
    }
    return tr('Unbekannte Aktion');
}
function sameV(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function checkGivenTargets(s, pid, f, card, a) {
    if (!a.targets) return null;
    const slots = targetSlots(s, pid, f, card, { x: a.x, mode: a.mode });
    for (let i = 0; i < slots.length; i++) {
        const given = a.targets[i] || [];
        const sl = slots[i];
        const mn = sl.min === undefined ? 1 : sl.min, mx = sl.max === undefined ? 1 : sl.max;
        if (given.length < mn || given.length > mx) return tr`Ziel ${i + 1}: falsche Anzahl`;
        if (given.some(u => !sl.cands.includes(u))) return tr('Ungültiges Ziel');
        if (new Set(given).size !== given.length) return tr('Ziele müssen verschieden sein');
        if (sl.budget !== undefined && slotWeight(s, sl, given) > sl.budget) return tr('Ungültiges Ziel');
    }
    // gleiche Karte nicht in zwei Slots, wenn verlangt
    if (f && f.distinct) { const flat = a.targets.flat(); if (new Set(flat).size !== flat.length) return tr('Ziele müssen verschieden sein'); }
    return null;
}

function doAction(s, a, pid) {
    const p = getPlayer(s, pid);
    s._logPid = pid;                                                                       // Log-Zeilen dieser Aktion gehören pid
    if (s.real && typeof dlAction === 'function') { try { const d = dlAction(s, a, pid); D(s, 'act', `${isHuman(s, pid) ? 'human' : 'CPU'} P${pid}: ${d.m}`, { pid, hid: d.hid, pub: d.pub && `${isHuman(s, pid) ? 'human' : 'CPU'} P${pid}: ${d.pub}` }); } catch (e) { D(s, 'err', 'action log failed: ' + e.message); } }
    if (a.type !== 'CHOOSE') { s.resolvingPl = null; s.resolvingKind = null; }                                          // neue Aktion: keine Wirkung löst gerade auf
    if (s.pending && s.pending.pid === pid) {
        const pend = s.pending;
        if (pend.kind === 'choose' && a.type === 'CHOOSE') { s.pending = null; runPick(s, pend, a.v, pend.wear, true); return; }
        if (pend.kind === 'priority') {
            s.pending = null;
            if (a.type === 'PASS') { respondDecline(s, pend); pkgPass(s, pid); passPriority(s); return; }
        }
    } else if (s.win && s.win.prio === pid && a.type === 'PASS') { passPriority(s); return; }
    switch (a.type) {
        // Der Zugspieler passt in seiner Aktionsphase (CR 502.2): der Gegner bekommt noch Priorität. Passt auch er,
        // beginnt die End-Phase; fügt er einen Link hinzu, ist der Zugspieler danach wieder in seiner Aktionsphase.
        case 'END_TURN': s.win = { prio: nextPid(s, pid), passes: 1, reason: 'action', after: [{ op: 'turn', step: 'endPhase' }] }; return;
        case 'PLACE_RESOURCE': {
            { const old = a.fromDeckTop ? null : resSwap(s, pid, p.hand[a.handIdx], !!a.faceUp); if (old && old.card) advSwapOut(s, p, old); }   // Tausch gegen eine bereite Ressource (adventure.js)
            const c = a.fromDeckTop ? makeCardInst(p.deck.pop(), false, p.deckOwner || p.id) : p.hand.splice(a.handIdx, 1)[0];
            if (!resFree(s, p.id, c)) s.resPlaced = (s.resPlaced || 0) + 1; s.placedResource = s.resPlaced >= resAllowance(s);   // Natural Genesis: weitere Ressource erlaubt
            if (a.faceUp && FX[c.id] && FX[c.id].faceUpCost) { s.resPrep = { pid: p.id, uid: c.uid, card: c }; FX[c.id].faceUpCost.pay(s, p.id, c); q(s, { op: 'call', k: 'E:placeFaceUp', a: {} }); flushBatch(s); return; }
            // Eine Ressource zu legen fügt sie der Kette hinzu (CR 412.1a, 705.2); verdeckt bleibt sie unbekannt (707.1a),
            // unterbrechen kann man sie nicht (711.3) – sie heißt deshalb "res" statt "card". Ins Spiel kommt sie beim Auflösen.
            s.chain.push({ kind: 'resource', id: newUid('r_'), pl: p.id, res: c, faceUp: !!a.faceUp, srcId: a.faceUp ? c.id : null,
                srcName: a.faceUp ? c.name : tr('Verdeckte Karte'), label: tr('Ressource') });
            if (a.faceUp) { L(s, tr`Ressource: ${c.name}`, '', p.id); evt(s, 'resFaceUp', { pid: p.id, uid: c.uid, id: c.id }); }   // verdeckte Ressourcen zeigt das Spielfeld; resFaceUp: Severed Visionary Tentacle (Set Throne)
            if (isReal(s) && typeof sfx !== 'undefined') sfx.play('play');
            if (!a.fromDeckTop) evt(s, 'handLeft', { pid: p.id, uid: c.uid });                                        // Evocation
            s.win = linkWindow(s, p.id, s.win);
            flushBatch(s);
            return;
        }
        case 'COMPLETE_QUEST': startQuest(s, p, a.resIdx, a.qpid); break;
        case 'COMPLETE_QUEST_ZONE': startQuestZone(s, p, a.uid); break;
        case 'PLAY_CARD': startPlay(s, p, a); break;
        case 'ACTIVATE': startPower(s, p, a); break;
        case 'ATTACK': startAttack(s, p, a); break;
    }
    flushBatch(s);
}

// --- Spielablauf einer Karte: Parameter sammeln -> Kosten -> Kette
// Karte einer PLAY_CARD-Aktion: aus der Hand (handIdx) oder aus einem Friedhof (gyUid, Set 2/3)
function playSource(s, p, a) {
    if (a.gyUid && String(a.gyUid).startsWith('deck:')) { const o = getPlayer(s, +String(a.gyUid).slice(5)); return o && o.deck.length ? { card: makeCardInst(o.deck[o.deck.length - 1], false, o.deckOwner || o.id), owner: o.id, deck: true } : null; }
    if (a.gyUid) { const l = locate(s, a.gyUid); if (l && l.zone === 'resource' && l.res) return { card: l.c, owner: l.pid, res: true };   // Bloodmage Kael'thas
        if (l && l.zone === 'hand' && l.pid !== p.id) return { card: l.c, owner: l.pid, oppHand: true };                             // Kil'jaeden
        return l && (l.zone === 'graveyard' || l.zone === 'removed') ? { card: l.c, owner: l.pid, removed: l.zone === 'removed' } : null; }   // Set gladiator: auch aus dem Exil
    const c = p.hand[a.handIdx]; return c ? { card: c } : null;
}
// Set gladiator: aus dem Exil spielen – Echo Totem (eine bestimmte Karte, ohne Kosten), Felshroud (Fähigkeiten im eigenen Zug)
// Karten außerhalb von Hand/Friedhof/Exil spielen (gleicher Weg wie gyUid): die oberste Deckkarte eines Spielers ('deck:<Spieler>')
// und Karten der eigenen Ressourcenreihe. DECKTOP_PLAY: (s, pid, Besitzer, id) => null | { free } (The Caverns of Time, Jingling Bell,
// Lor'themar Theron); RES_PLAY: (s, pid, Karte) => true (Bloodmage Kael'thas). Kosten normal, ohne Kosten nur mit free.
const DECKTOP_PLAY = [], RES_PLAY = [];
// OPP_HAND_PLAY: (s, pid, Besitzer) => true: pid darf Karten aus der Hand dieses Gegners spielen (Kil'jaeden the Deceiver, Kosten normal)
const OPP_HAND_PLAY = [];
function canPlayFromOppHand(s, pid, ownerPid) { return OPP_HAND_PLAY.length > 0 && ownerPid !== pid && OPP_HAND_PLAY.some(f => f(s, pid, ownerPid)); }
function deckTopPlay(s, pid, ownerPid) {
    const o = getPlayer(s, ownerPid); if (!o || !o.deck.length || !DECKTOP_PLAY.length) return null;
    const id = o.deck[o.deck.length - 1]; let r = null;
    for (const f of DECKTOP_PLAY) { const x = f(s, pid, ownerPid, id); if (x && (!r || x.free)) r = x; }   // mehrere Erlaubnisse: die bessere (ohne Kosten)
    return r;
}
function canPlayFromRes(s, pid, card) { return RES_PLAY.length > 0 && RES_PLAY.some(f => f(s, pid, card)); }
// Spielbare Karten aus diesen Zonen: [{ c: Karte, key: gyUid, free }]
function zonePlayables(s, pid) {
    const out = []; if (!DECKTOP_PLAY.length && !RES_PLAY.length && !OPP_HAND_PLAY.length) return out;
    for (const o of allPl(s)) if (canPlayFromOppHand(s, pid, o.id)) for (const c of o.hand) if (!isQuestish(c) && c.type !== 'Location' && c.type !== 'Hero') out.push({ c, key: c.uid, free: false });
    for (const o of allPl(s)) { const r = deckTopPlay(s, pid, o.id); if (r) out.push({ c: makeCardInst(o.deck[o.deck.length - 1], false, o.deckOwner || o.id), key: 'deck:' + o.id, free: !!r.free }); }
    for (const r of getPlayer(s, pid).resources) { const c = r.card; if (c && !isQuestish(c) && c.type !== 'Location' && c.type !== 'Hero' && canPlayFromRes(s, pid, c)) out.push({ c, key: c.uid, free: false }); }
    return out;
}
function canPlayFromRemoved(s, pid, card, ownerPid) { return pes(s, pid, 'rfgPlayUid').some(m => m.uid === card.uid) || !!auraAny(s, 'playFromRemoved', pid, card, ownerPid); }
// Darf pid diese Karte aus dem Friedhof von ownerPid spielen? (Dramla Lifebender, Readiness, Greed Before Need)
const GY_PLAY_OK = [];   // (s, pid, Karte, Besitzer) => true: pid darf diese Karte aus dem Friedhof spielen
function canPlayFromGy(s, pid, card, ownerPid) {
    { const l = locate(s, card.uid); if (l && l.zone === 'removed') return canPlayFromRemoved(s, pid, card, ownerPid); }
    if (ownerPid === pid && fx(card).playFromGySelf) return true;                // Twinblade of the Phoenix (Set gladiator)
    if (card.type === 'Ability' && ownerPid === pid && pes(s, pid, 'abilitiesFromGy').length) return true;
    if (pes(s, pid, 'gyPlayUid').some(m => m.uid === card.uid)) return true;                // Morn Walks-the-Path / Salts-the-Land (Set 7): "You can play target ability from … graveyard this turn"
    if (GY_PLAY_OK.length && GY_PLAY_OK.some(f => f(s, pid, card, ownerPid))) return true;   // Roguelike: Animate Dead
    return !!auraAny(s, 'playFromGy', pid, card, ownerPid);
}
// "you can play it immediately (without paying its cost)" mitten in der Auflösung eines Links (Tyrygosa). Wie bei Warp (CR-Glossar):
// die Karte kommt sofort auf die Kette – über den gerade auflösenden Link –, der Link löst danach zu Ende auf, Antworten erst danach.
// Zeitpunkt-Beschränkungen gelten dabei nicht ("immediately"), alle übrigen Spielbedingungen schon (Klasse, "Play only if", Ziele).
function canPlayImmediately(s, pid, card, o = {}) { return withPayFor(card, () => canPlayImmediately0(s, pid, card, o)); }
function canPlayImmediately0(s, pid, card, o = {}) {
    const p = getPlayer(s, pid);
    if (!card || isQuestish(card) || card.type === 'Location' || card.type === 'Hero') return tr('Diese Karte kann nicht gespielt werden');
    const foreign = !!card.owner && card.owner !== pid;                                     // CR 100.2: Trait-Einschränkungen gelten nur für den Deckbau
    if (!foreign && !cardMatchesPlayer(card, p)) return tr`Karte passt nicht zu ${p.hero.name}`;
    if (cantPlayCards(s, pid)) return tr('Du kannst in diesem Zug keine Karten spielen (Fang of the Crystal Spider)');
    if (!foreign && !heroReqOk(deckHeroOf(p), card)) return `${card.raceReq || card.factionReq || (card.monsterReq ? 'Monster' : '')} Hero Required`;
    const blk = playBlocked(s, pid, card); if (blk) return blk;
    const f = fx(card);
    if (f.canPlay) { const e = f.canPlay(s, pid, card); if (e !== true && e) return e; }
    if (!o.free && getReadyRes(p) < getPlayCost(s, p, card, 0)) return tr('Nicht genug Ressourcen');
    if (!targetsPossible(s, pid, f, card, card.xCost ? 0 : undefined)) return tr('Kein legales Ziel');
    return null;
}
// card: Karteninstanz, schon aus ihrer Zone genommen; o.free = ohne Kosten (X = 0), o.fromDeck = Besitzer-ID (Abbruch: zurück oben aufs Deck)
function playImmediately(s, pid, card, o = {}) {
    s.chainPrep = { kind: 'card', pl: pid, card, x: card.xCost && o.free ? 0 : null, mode: null, targets: null, extra: {}, firstTarget: null,
        altPaid: !!o.free, altAsked: !!o.free, fromDeck: o.fromDeck || undefined, fromRfg: o.fromRfg || undefined };   // fromRfg: Abbruch → zurück ins RFG (Warp)
    q(s, { op: 'call', k: 'E:prepItem', a: {} });
}
// ---------------------------------------------------------------- Karten aus dem Deck aufgedeckt (Reign of Fire)
// Aufrufen, sobald Karten oben vom Deck von pid aufgedeckt wurden (ids schon aus dem Deck genommen, ids[0] = oberste).
// 1) "When this ally … is revealed from your deck" (CR 703.3a: Kraft nur aktiv, solange die Karte im Deck aufgedeckt ist): FX[id].revealed(s, pid)
// 2) Warp (CR-Glossar): "As this card is revealed from your deck, you may remove it from the game. If you do, you may play it immediately
//    without paying its cost." – sofort entscheiden (vor dem Rest des Links); gespielt kommt die Karte über den auflösenden Link (playImmediately).
// Ohne Warp-Karte: false (Aufrufer macht synchron weiter). Mit Warp-Karte: true – die Fortsetzung then {k, a} bekommt a.ids = übrige Karten.
function warpOk(s, pid, id) { return !!(FX[id] && FX[id].warp) || pes(s, pid, 'warpDeck').length > 0; }
function deckRevealed(s, pid, ids, src, then) {
    ids.forEach(id => { if (FX[id] && FX[id].revealed) FX[id].revealed(s, pid, id); });
    const w = ids.map((id, i) => i).filter(i => warpOk(s, pid, ids[i]));
    if (!w.length || !then) return false;
    s.warpRev = { pid, ids: ids.slice(), out: [] };
    w.forEach(i => { const c = CARDS[ids[i]], can = !canPlayImmediately(s, pid, makeCardInst(ids[i], false, pid), { free: true });
        ask(s, { pid, prompt: tr`Warp: ${c.name} aus dem Spiel entfernen? (Danach darfst du sie sofort ohne Kosten spielen.)`, src: c.name, show: [ids[i]],
            opts: [{ label: tr('Entfernen'), v: 1, ai: can ? 2 : 0 }, { label: tr('Nicht entfernen'), v: 0, ai: 1 }], k: 'E:warpRemove', a: { pid, i, id: ids[i] } }); });
    q(s, { op: 'call', k: 'E:warpDone', a: { then } });
    return true;
}
EK.warpRemove = (s, a, v) => {
    const w = s.warpRev; if (!v || !w) return;
    const p = getPlayer(s, a.pid), c = makeCardInst(a.id, false, p.deckOwner || a.pid);
    w.out.push(a.i); p.removed.push(c); L(s, tr`Warp: ${c.name} wird aus dem Spiel entfernt.`, '', a.pid);
    if (canPlayImmediately(s, a.pid, c, { free: true })) return;
    ask(s, { pid: a.pid, prompt: tr`Warp: ${c.name} sofort ohne Kosten spielen?`, src: c.name, show: [a.id], opts: [{ label: tr('Spielen'), v: 1, ai: 2 }, { label: tr('Nicht spielen'), v: 0, ai: 1 }], k: 'E:warpPlay', a: { pid: a.pid, uid: c.uid, own: !!(FX[a.id] && FX[a.id].warp) } });
};
EK.warpPlay = (s, a, v) => {
    if (!v) return; const p = getPlayer(s, a.pid), i = p.removed.findIndex(c => c.uid === a.uid); if (i < 0) return;
    const c = p.removed[i]; if (canPlayImmediately(s, a.pid, c, { free: true })) return;
    if (!a.own) { const m = pes(s, a.pid, 'warpDeck')[0]; if (m) s.pe.splice(s.pe.indexOf(m), 1); }   // Call of C'Thun: "until you use a Warp power that was granted this way"
    p.removed.splice(i, 1); playImmediately(s, a.pid, c, { free: true, fromRfg: a.pid });
};
// Aufgedeckte Karten, die im Deck bleiben ("Reveal the top card of your deck. If …"; CR-Glossar Reveal: "A revealed card stays in the
// zone from which it was revealed"): für deckRevealed kurz herausnehmen, übrige danach wieder oben drauf (Reihenfolge bleibt).
// Rückgabe wie deckRevealed; then {k, a} bekommt a.ids (übrige, wieder oben im Deck) und a.warpOut.
function deckRevealedTop(s, pid, n, src, then) {
    const p = getPlayer(s, pid), ids = p.deck.splice(p.deck.length - n, n).reverse();
    if (deckRevealed(s, pid, ids, src, { k: 'E:revealBack', a: { pid, then } })) return true;
    p.deck.push(...ids.slice().reverse()); return false;
}
EK.revealBack = (s, a) => { getPlayer(s, a.pid).deck.push(...a.ids.slice().reverse()); callK(s, a.then.k, { ...a.then.a, ids: a.ids, warpOut: a.warpOut }); };
EK.warpDone = (s, a) => { const w = s.warpRev; s.warpRev = null; const ids = w ? w.ids.filter((x, i) => !w.out.includes(i)) : []; callK(s, a.then.k, { ...a.then.a, ids, warpOut: w ? w.out : [] }); };   // warpOut: Positionen (in den ursprünglich aufgedeckten Karten), die Warp entfernt hat
function startPlay(s, p, a) {
    const src = playSource(s, p, a); const card = src.card;
    const it = { kind: 'card', pl: p.id, card, x: a.x, mode: a.mode, targets: a.targets ? a.targets.map(t => [...t]) : null, extra: {}, firstTarget: a.firstTarget || null };
    // Hinterhalt: immer verdeckt, ohne X, Modus und Ziele. a.now (CPU): gleich nach dem Ausspielen mit diesen Angaben aufdecken (FD_NOW)
    if (card.ambush) { it.fd = true; if (a.now) it.fdNow = { x: it.x, mode: it.mode, targets: it.targets }; it.x = undefined; it.mode = undefined; it.targets = null; it.firstTarget = null; }
    if (src.deck) { const o = getPlayer(s, src.owner), dtp = deckTopPlay(s, p.id, src.owner); o.deck.pop(); it.fromDeck = src.owner;
        if (dtp && dtp.free) { it.altPaid = true; it.altAsked = true; if (card.xCost) it.x = 0; } }                // Abbruch: zurück oben aufs Deck (returnPrepCard)
    else if (src.res) { const o = getPlayer(s, src.owner), i = o.resources.findIndex(r => r.card === card), r = o.resources[i]; o.resources.splice(i, 1);
        it.fromRes = { pid: src.owner, faceUp: !!r.faceUp, exhausted: !!r.exhausted }; resetInst(card); }      // Abbruch: zurück in die Ressourcenreihe
    else if (src.oppHand) { const o = getPlayer(s, src.owner); o.hand.splice(o.hand.indexOf(card), 1); evt(s, 'handLeft', { pid: o.id, uid: card.uid }); it.fromHandOf = src.owner; }
    else if (a.gyUid) { const o = getPlayer(s, src.owner); const z = src.removed ? o.removed : o.graveyard; z.splice(z.indexOf(card), 1); if (src.removed) it.fromRfg = src.owner; else it.fromGy = src.owner; }
    else p.hand.splice(a.handIdx, 1);
    s.chainPrep = it;                       // Karte "in der Hand des Spielers auf dem Weg zur Kette"
    q(s, { op: 'call', k: 'E:prepItem', a: {} });
    flushBatch(s);
}
// Gemeinsame Vorbereitung für Karten und Kräfte: X, Modus, Ziele, Zusatzkosten
EK.prepItem = (s) => {
    const it = s.chainPrep; if (!it) return;
    if (lollyOn(s) && !it.lolly) { it.lolly = true; it.targets = null; it.firstTarget = null; }   // Lolly the Unsuspecting (Set drums): alle Ziele zufällig
    const p = getPlayer(s, it.pl);
    const f = it.kind === 'card' ? fx(it.card) : getPower(s, findCharacter(s, it.src), it.key);
    const card = it.kind === 'card' ? it.card : findCharacter(s, it.src);
    // 0) Hinterhalt (Abenteuermodus): verdeckt, ohne X, Modus, Ziele und Zusatzkosten
    if (it.kind === 'card' && it.fd) { it.targets = null; if (!PREP_EXTRA.some(g => g(s, it))) finishPrep(s); return; }
    // "without paying its cost": X ist 0 (Battle Preparations, Brain Hack – agm.js)
    if (it.kind === 'card' && card.xCost && !it.altPaid) { const fa = altOf(s, p.id, card); if (fa && fa.free) it.x = 0; }
    // 1) X
    if (it.kind === 'card' ? (card.xCost || f.xRange) : (f.cost === 'X' || f.xRange)) {
        if (it.x === undefined || it.x === null) {
            const xr = f.xRange ? f.xRange(s, p.id, card) : { min: 0, max: getReadyRes(p) };
            const base = it.kind === 'card' ? getPlayCost(s, p, card, 0) : 0;
            const maxAff = card.xCost ? Math.min(xr.max, getReadyRes(p) - base) : xr.max;
            const opts = []; for (let x = xr.min; x <= maxAff; x++) opts.push({ label: `X = ${x}`, v: x, ai: x });
            // Kostensenkung über X (Surge of Adrenaline): nur bezahlbare X anbieten
            if (it.kind === 'card' && !card.xCost && !(f.altCost && f.altCost(s, p.id, card)) && !altOf(s, p.id, card)) opts.splice(0, opts.length, ...opts.filter(o => getReadyRes(p) >= getPlayCost(s, p, card, o.v)));
            if (!opts.length) return abortPrep(s, tr('X nicht bezahlbar'));
            if (p.noPay && it.kind === 'card') opts.splice(0, opts.length, ...opts.filter(o => payOk(p, getPlayCost(s, p, card, o.v))));   // Kosten nur gerade/ungerade (agm.js)
            if (!opts.length) return abortPrep(s, tr('X nicht bezahlbar'));
            // Nur X anbieten, für die es Pflichtziele gibt (Mind Control: Ally mit Kosten X)
            const withTgt = opts.filter(o => targetsPossible(s, p.id, f, card, o.v, it.mode));
            if (!withTgt.length) return abortPrep(s, tr('Kein legales Ziel'));
            opts.splice(0, opts.length, ...withTgt);
            ask(s, { pid: p.id, prompt: tr`${card.name}: Wähle X`, src: card.name, opts, k: 'E:prepSet', cancel: true, a: { key: 'x' }, keep: true });
            return;
        }
    }
    // 2) Modus (Choose one)
    if (f.modes && (it.mode === undefined || it.mode === null)) {
        const opts = modeOpts(s, p.id, f, card, it).map((m, i) => ({ label: m.label, v: m.v !== undefined ? m.v : i, ai: m.ai, pl: m.pl, heroUid: m.heroUid }));
        if (!opts.length) return abortPrep(s, tr('Kein Modus möglich'));
        ask(s, { pid: p.id, prompt: f.modePrompt || tr`${card.name}: Wähle`, src: card.name, opts, k: 'E:prepSet', cancel: true, a: { key: 'mode' }, keep: opts.length > 1 });   // modePrompt: eindeutiger Text der Karte
        return;
    }
    // 3) Ziele
    const slots = targetSlots(s, p.id, f, card, it);
    it.targets = it.targets || [];
    for (let i = 0; i < slots.length; i++) {
        if (it.targets[i]) continue;
        const sl = slots[i];
        const mn = sl.min === undefined ? 1 : sl.min, mx = sl.max === undefined ? 1 : sl.max;
        if (mx <= 0) { it.targets[i] = []; continue; }                                  // "X target …" mit X = 0 (Expose Armor): kein Ziel wählbar
        const used = it.targets.flat();
        const cands = sl.cands.filter(u => !(f.distinct && used.includes(u)));
        if (cands.length < mn) return abortPrep(s, tr('Kein legales Ziel'));
        it._slot = { i, mn, mx, picked: [] };
        if (takeFirstTarget(it, cands)) { if (it._slot.picked.length >= mx) { it.targets[i] = it._slot.picked; delete it._slot; continue; } }
        askTarget(s, p.id, card, sl, cands, it);
        return;
    }
    // 4) Alternative Kosten ("You may … rather than pay this card's cost", Trap) – Set 2/3
    const alt0 = it.kind === 'card' ? altOf(s, p.id, card) : null;
    if (alt0 && !it.altAsked) {
        it.altAsked = true;
        // "without paying its cost" (Preparation, Knolan …): keine Rückfrage – gratis ist nie schlechter als bezahlen
        if (alt0.free) { it.altPaid = true; alt0.pay(s, it); return; }
        const cost = getPlayCost(s, p, card, it.x || 0, it.targets);
        const opts = [{ label: alt0.label, v: 'alt', ai: alt0.ai !== undefined ? (typeof alt0.ai === 'function' ? alt0.ai(s, p.id, card) : alt0.ai) : 2 }];
        if (getReadyRes(p) >= cost) opts.push({ label: tr`(${cost}) bezahlen`, v: 'pay', ai: 1 });
        ask(s, { pid: p.id, prompt: tr`${card.name}: Wie bezahlen?`, src: card.name, opts, k: 'E:altPay', cancel: true, a: {}, keep: true });
        return;
    }
    // freiwilliger Aufpreis beim Ausspielen (Abenteuermodus: Rückzug) – fragt einmal, setzt it.extraPay
    if (it.kind === 'card' && PREP_EXTRA.some(g => g(s, it))) return;
    // 5) Zusatzkosten / Bezahlen
    if (f.addCost && !it.addPaid) { it.addPaid = true; f.addCost(s, it); return; }
    finishPrep(s);
};
const PREP_EXTRA = [];   // (s, it) => true: Frage gestellt, danach E:prepItem erneut
EK.altPay = (s, a, v) => {
    if (v === '__cancel') return abortPrep(s, tr('vom Spieler abgebrochen'));
    const it = s.chainPrep;
    if (v === 'alt') { it.altPaid = true; altOf(s, it.pl, it.card).pay(s, it); return; }   // pay ruft am Ende altDone(s)
    q(s, { op: 'call', k: 'E:prepItem', a: {} });
};
function altDone(s) { q(s, { op: 'call', k: 'E:prepItem', a: {} }); }
// Drag & Drop direkt auf ein Ziel: das erste Ziel ist schon gewählt (sofern legal)
function takeFirstTarget(it, cands) {
    const u = it.firstTarget; if (!u) return false;
    it.firstTarget = null;
    if (!cands.includes(u)) return false;
    it._slot.picked.push(u); return true;
}
// Lolly the Unsuspecting (Set drums): "All targets are chosen at random." – so viele Ziele wie nötig (mindestens eins), zufällig
function lollyOn(s) { return allPl(s).some(p => p.allies.some(a => a.id === 7134 && active(s, a))); }
function lollyPick(st, cands) { const left = cands.filter(u => !st.picked.includes(u)); if (!left.length || st.picked.length >= Math.max(1, st.mn)) return '__done'; return left[Math.floor(Math.random() * left.length)]; }
// Ziel-Slots mit Budget (Faces from the Past: "if their combined cost is less than or equal to …"):
// sl.budget = Obergrenze, sl.weight(u) = Gewicht eines Ziels; nur Ziele wählbar, die noch hineinpassen
function slotWeight(s, sl, list) { return sl.budget === undefined ? 0 : list.reduce((n, u) => n + (sl.weight(u) || 0), 0); }
function slotFits(s, sl, picked, u) { return sl.budget === undefined || slotWeight(s, sl, picked) + (sl.weight(u) || 0) <= sl.budget; }
function askTarget(s, pid, card, sl, cands, it) {
    const st = it._slot;
    cands = cands.filter(u => slotFits(s, sl, st.picked, u));
    if (lollyOn(s)) { q(s, { op: 'call', k: 'E:prepTarget', a: {}, v: cands.length ? lollyPick(st, cands) : '__done' }); return; }
    const opts = cands.filter(u => !st.picked.includes(u)).map(u => ({ label: targetLabel(s, u, pid), v: u, ai: sl.ai ? sl.ai(u, s) : aiTargetValue(s, pid, u, sl.harm) }));
    if (st.picked.length >= st.mn) opts.push({ label: st.picked.length ? tr('Fertig') : tr('Kein Ziel'), v: '__done', ai: sl.stopAi !== undefined ? sl.stopAi : -0.5 });
    const cnt = sl.budget !== undefined ? ` (${tr`Kosten ${slotWeight(s, sl, st.picked)}/${sl.budget}`})` : st.mx > 1 ? ` (${st.picked.length}/${st.mx})` : '';
    ask(s, { pid, prompt: `${card.name}: ${sl.label}${cnt}`, src: card.name, opts, k: 'E:prepTarget', cancel: true, a: {}, keep: true, target: true, slot: sl.label });
}
EK.prepSet = (s, a, v) => { if (v === '__cancel') return abortPrep(s, tr('vom Spieler abgebrochen')); s.chainPrep[a.key] = v; q(s, { op: 'call', k: 'E:prepItem', a: {} }); };
EK.prepTarget = (s, a, v) => { if (v === '__cancel') return abortPrep(s, tr('vom Spieler abgebrochen'));
    const it = s.chainPrep; const st = it._slot;
    if (v !== '__done') st.picked.push(v);
    if (v === '__done' || st.picked.length >= st.mx) { it.targets[st.i] = [...st.picked]; delete it._slot; q(s, { op: 'call', k: 'E:prepItem', a: {} }); return; }
    const p = getPlayer(s, it.pl);
    const f = it.kind === 'card' ? fx(it.card) : getPower(s, findCharacter(s, it.src), it.key);
    const card = it.kind === 'card' ? it.card : findCharacter(s, it.src);
    const sl = targetSlots(s, p.id, f, card, it)[st.i];
    const used = it.targets.flat().concat(st.picked);
    const cands = sl.cands.filter(u => !used.includes(u) && slotFits(s, sl, st.picked, u));
    if (!cands.length) { it.targets[st.i] = [...st.picked]; delete it._slot; q(s, { op: 'call', k: 'E:prepItem', a: {} }); return; }
    askTarget(s, p.id, card, sl, cands, it);
};
function abortPrep(s, why) {
    const it = s.chainPrep; s.chainPrep = null;
    if (it && it.kind === 'card') returnPrepCard(s, it);
    L(s, tr`[Abgebrochen] ${why}`, "log-hit");
}
// Abgebrochene Karte zurück an ihren Ursprung (Hand oder Friedhof)
function returnPrepCard(s, it) {
    if (it.fromDeck) { const o = getPlayer(s, it.fromDeck); resetInst(it.card); o.deck.push(deckId(it.card)); return; }   // Tyrygosa: bleibt oben auf dem Deck
    if (it.card.agmRest) agmRestore(it.card);
    if (it.fromRfg) { getPlayer(s, it.fromRfg).removed.push(it.card); return; }
    if (it.fromHandOf) { getPlayer(s, it.fromHandOf).hand.push(it.card); return; }   // Kil'jaeden: zurück in die gegnerische Hand
    if (it.fromFd) { FD_BACK.forEach(f => f(s, it)); return; }                               // aufgedeckte Karte (Hinterhalt)
    if (it.fromRes) { getPlayer(s, it.fromRes.pid).resources.push({ card: it.card, faceUp: it.fromRes.faceUp, exhausted: it.fromRes.exhausted }); return; }
    if (it.fromGy) getPlayer(s, it.fromGy).graveyard.push(it.card);
    else getPlayer(s, it.pl).hand.push(it.card);
}
// Kosten bezahlen und auf die Kette legen
function finishPrep(s) { const it = s.chainPrep; return withPayFor(it && it.kind === 'card' ? it.card : null, () => finishPrep0(s)); }
const FD_BACK = [], FD_HIDE = [], FD_SHOWN = [], FD_NOW = [];   // Hinterhalt (adventure.js): Abbruch beim Aufdecken, Karte verdecken, aufgedeckte Fähigkeit auf der Kette, sofort aufdecken (CPU)
function finishPrep0(s) {
    const it = s.chainPrep; s.chainPrep = null;
    const p = getPlayer(s, it.pl);
    // Gewählter Modus ist ein Spieler ("target player"): merken, damit pidSwap (Hotseat, Online) ihn auf der Kette mittauscht
    if (s.pids && typeof it.mode === 'number') { const f0 = it.kind === 'card' ? fx(it.card) : getPower(s, findCharacter(s, it.src), it.key), c0 = it.kind === 'card' ? it.card : findCharacter(s, it.src);
        if (f0 && f0.modes && modeOpts(s, it.pl, f0, c0, it).some(m => m && m.pl === it.mode && m.v === it.mode)) it.modePl = true; }
    if (it.kind === 'card') {
        const f = fx(it.card);
        if (!it.altPaid) {
            const cost = getPlayCost(s, p, it.card, it.x || 0, it.targets);
            if (!payOk(p, cost) || !payRes(p, cost)) { returnPrepCard(s, it); L(s, tr('[Abgebrochen] Nicht genug Ressourcen'), 'log-hit'); return; }
            if (pes(s, p.id, 'nextCardLess').some(m => !m.used && m.sol36)) it.noInt = true;   // Speed of Light (Set mists): "That card can't be interrupted."
            pes(s, p.id, 'nextCardLess').forEach(m => m.used = true);
            if (it.card.type === 'Ability') { pes(s, p.id, 'nextAbilityLess').forEach(m => m.used = true); pes(s, p.id, 'ruins').forEach(m => m.used = true); }
            if (it.card.isPet) pes(s, p.id, 'nextPetLess').forEach(m => m.used = true);
            if (it.card.xCost) pes(s, p.id, 'xLess').forEach(m => m.used = true);
            if (it.card.type === 'Weapon' && it.card.twoHanded) pes(s, p.id, 'next2HLess').forEach(m => m.used = true);
        }
        if (it.extraPay && !payRes(p, it.extraPay)) it.extraPay = 0;                        // freiwilliger Aufpreis (PREP_EXTRA)
        if (it.extraExh) { const h = findCharacter(s, it.extraExh); if (h && !h.exhausted) exhaust(s, h); else it.extraExh = 0; }   // … oder einen anderen Verbündeten erschöpfen
        if (it.fd) FD_HIDE.forEach(f => f(s, it.card));
        if (!it.fromFd) {
        if (it.card.type === 'Ally') pes(s, p.id, 'alliesInstant').forEach(m => m.used = true);   // The Fare of Lar'korwi
        addPE(s, p.id, { k: 'playedCard', id: it.card.id, type: it.card.type });              // Slow, Naolin Sunsurge …
        if (!it.fromGy && !it.fromRfg && !it.fromDeck && !it.fromRes && !it.fromHandOf) evt(s, 'handLeft', { pid: p.id, uid: it.card.uid });                  // Evocation
        }
        s.chain.push(it);
        L(s, tr`▶ ${it.card.name}` + `${it.x !== undefined && it.x !== null ? ` (X=${it.x})` : ''}${it.targets && it.targets.flat().length ? ' → ' + it.targets.flat().map(u => nameOf(s, u)).join(', ') : ''}`);
        if (isReal(s) && typeof sfx !== 'undefined') sfx.play('play');
        fxEvent(s, { t: 'play', uid: it.card.uid, pid: p.id, cost: it.card.cost || 0 });
        if (it.fromFd) FD_SHOWN.forEach(f => f(s, it)); else statPlayed(s, p.id, it.card.id);
        if (!it.fromFd) evt(s, 'cardPlayed', { pid: p.id, card: it.card, fromHand: !it.fromGy && !it.fromRfg && !it.fromDeck && !it.fromRes && !it.fromHandOf, fromGy: !!it.fromGy });   // fromHand: Darkspear Pathfinder (Set mists)
    } else {
        s.chain.push(it);
        L(s, `▶ ${nameOf(s, it.src)}: ${it.label || tr('Kraft')}${it.targets && it.targets.flat().length ? ' → ' + it.targets.flat().map(u => nameOf(s, u)).join(', ') : ''}`);
    }
    if (it.targets && it.targets.flat().length) evt(s, 'targeted', { uids: it.targets.flat(), pl: it.pl, item: it.id });   // Escape Artist (Set honor)
    // Wer einen Link hinzufügt, bekommt danach wieder Priorität (CR 410.2)
    const ow = s.win;
    if (!it.inline) s.win = linkWindow(s, it.pl, ow);                                      // inline: aufgedeckte Fähigkeit wirkt sofort, vor dem Schaden bzw. der Zerstörung
    flushBatch(s);
}
EK.finishPrep = (s) => finishPrep(s);
{ const f0 = EK.prepItem; EK.prepItem = (s) => { const it = s.chainPrep; return withPayFor(it && it.kind === 'card' ? it.card : null, () => f0(s)); }; }

const NO_INTERRUPT = [];   // (s, Kettenglied) => true: kann nicht unterbrochen werden
// Anzeige (nur echte Partie): wer ein Kettenglied unterbrochen hat – die gerade auflösende Karte/Kraft (s.resolvingName). Gemerkt,
// sobald ein Schritt das Glied als unterbrochen markiert (Counterspell, Kick …); beim Auflösen zeigt ui.js interruptFx es in der Mitte
function noteIntr(s) { for (const x of s.chain) if (x.interrupted && x.intrBy === undefined) { x.intrBy = s.resolvingName || null; x.intrById = s.resolvingId || 0; } }
function intrFx(s, it, why) {
    if (!isReal(s)) return;
    const card = it.kind === 'card' ? it.card : null, id = card ? card.id : it.srcId || it.id || 0;
    fxEvent(s, { t: 'intr', uid: card ? card.uid : it.src || null, id, pid: it.pl, kind: it.kind, name: card ? card.name : it.srcName || (CARDS[id] || {}).name || '', by: why === 'targets' ? null : it.intrBy || null, byId: why === 'targets' ? 0 : it.intrById || 0, why });
}
function resolveTop(s) { const it = s.chain[s.chain.length - 1]; return it && it.wear ? wearRun(it.wear, () => resolveTopNow(s)) : resolveTopNow(s); }
function resolveTopNow(s) {
    if (isReal(s) && s.chain.length) { msMax(s, s.chain[0].pl, 'chain', s.chain.length); msSample(s); }   // Statistik: Kettenlänge, Momentaufnahme
    const it = s.chain.pop(); if (!it) return;
    if (s.real && typeof dlChainDesc === 'function') { DLOG.cur && (DLOG.cur.chainIds = s.chain.map(x => x.id)); const h = it.kind === 'resource' && !it.faceUp ? it.pl : 0; D(s, 'res', `RESOLVE link ${s.chain.length + 1}: P${it.pl} ${dlChainDesc(s, it)}${dlTargets(s, it)}${it.interrupted ? ' (marked interrupted)' : ''}${h ? ' = ' + dlCard(it.res) : ''}`, { pid: it.pl, hid: h, pub: h ? `RESOLVE link ${s.chain.length + 1}: P${it.pl} resource (face down)` : null }); }
    s.resolvingPl = it.pl;                                                                 // wer die gerade auflösende Wirkung kontrolliert (Nerves of Steel, Set drums)
    s._logPid = it.pl;                                                                     // Wirkungen gehören dem Controller des Links
    const p = getPlayer(s, it.pl);
    s.resolvingCard = null; s.trigSrcId = null; s.resolvingKind = it.kind;                 // Art des auflösenden Links (Alternate Ending: Ziehen durch eine Quest)
    if (s.adv) s.resLink = { id: it.kind === 'card' ? it.card.id : it.srcId || 0, tg: (it.targets || []).flat() };   // Abenteuermodus: Quelle und gewählte Ziele der auflösenden Wirkung (advAreaHit)
    if (s.real) { s.resolvingId = it.kind === 'card' ? it.card.id : it.srcId || 0; s.resolvingName = it.kind === 'card' ? it.card.name : it.srcName || (CARDS[it.srcId] || {}).name || null; }   // Anzeige: Urheber einer Unterbrechung (noteIntr)
    s.lastCard = it.kind === 'card' ? it.card.uid : null;   // für die Wert-Statistik (Siegbildschirm)
    if (it.kind === 'card') msPlayed(s, it); else if (it.kind === 'reward' && !it.event) msAdd(s, it.pl, 'quests');
    if (it.kind === 'resource') {
        // "This quest enters play exhausted" (Lazy Peons) – Set 2/3
        p.resources.push({ card: it.res, faceUp: it.faceUp, exhausted: !!(it.exh || (it.faceUp && FX[it.res.id] && FX[it.res.id].resExhausted)) });   // exh: zusätzliche Ressource "exhausted" (CR 412.1c)
        if (it.faceUp && FX[it.res.id] && FX[it.res.id].enterRes) FX[it.res.id].enterRes(s, it.res, p.id);   // "As this location enters play, choose …" (Silvermoon City)
        evt(s, 'resEnters', { pid: p.id, faceUp: !!it.faceUp, uid: it.res.uid, id: it.res.id, placed: true });                                                   // Shard of the Flame
        return;
    }
    if (it.kind === 'trigger') {
        s.trigSrc = it.src || null; s.trigSrcId = it.srcId;
        if (it.interrupted && !NO_INTERRUPT.some(f => f(s, it))) { L(s, tr`✖ ${chainDesc(s, it)} wurde unterbrochen.`, "log-hit"); intrFx(s, it, 'intr'); return; }
        if (it.srcName) L(s, tr`⚡ ${it.srcName}`, '', it.pl);                                // Log: woher die folgenden Wirkungen kommen (ausgelöster Effekt)
        it.steps.forEach(st => q(s, st));
        return;
    }
    if (it.kind === 'proposal') { resolveProposal(s, it); return; }
    if (it.kind === 'reward') {
        if (it.interrupted) { L(s, tr`✖ ${chainDesc(s, it)} wurde unterbrochen.`, "log-hit"); intrFx(s, it, 'intr'); return; }
        const f = FX[it.srcId] || {};
        const r = p.resources.find(x => x.card && x.card.uid === it.src) || { card: { ...CARDS[it.srcId], uid: it.src }, faceUp: false };
        fxEvent(s, { t: 'reward', uid: it.src, id: it.srcId, pid: it.pl });                 // Anzeige: Belohnung löst auf (ui.js rewardFx), vor ihren Wirkungen
        if (f.reward) f.reward(s, p.id, r);
        return;
    }
    // Interrupt oder alle Ziele illegal -> unterbrochen
    // Barkskin (Set 6): "Your abilities, allies, and equipment can't be interrupted" – gilt für Unterbrechungen durch Effekte
    let interrupted = !!it.interrupted && !(it.kind === 'card' && ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(it.card.type) && (unattachedOngoing(p, 4019).length || (it.kind === 'card' && it.card.type === 'Ability' && !!auraAny(s, 'noInterruptAbility', p.id))));
    // Karte mit "This ability can't be interrupted" (Nether Fissure, FX.noInterrupt) – das Flag wurde bisher nie gelesen
    if (interrupted && it.kind === 'card' && fx(it.card).noInterrupt) interrupted = false;
    if (interrupted && it.noInt) interrupted = false;
    if (interrupted && NO_INTERRUPT.some(f => f(s, it))) interrupted = false;              // Raid: Home Lair Advantage ("your cards can't be interrupted")
    if (!interrupted && it.targets && it.targets.length) {
        const f = it.kind === 'card' ? fx(it.card) : powerDef(it);
        const card = it.kind === 'card' ? it.card : (findCharacter(s, it.src) || { uid: it.src, id: it.srcId, name: it.srcName });
        const slots = targetSlots(s, it.pl, f, card, { ...it, resolving: true });
        const anyTarget = it.targets.flat().length > 0;
        if (anyTarget) {
            let anyLegal = false;
            it.targets.forEach((arr, i) => { const sl = slots[i]; it.targets[i] = arr.filter(u => sl && sl.cands.includes(u)); if (it.targets[i].length) anyLegal = true; });
            if (!anyLegal) { interrupted = true; it.intrTg = true; }                          // Anzeige: „kein gültiges Ziel mehr“
        }
    }
    if (interrupted) {
        L(s, tr`✖ ${chainDesc(s, it)} wurde unterbrochen.`, "log-hit");
        intrFx(s, it, it.intrTg ? 'targets' : 'intr');                                    // Anzeige in der Mitte (ui.js interruptFx)
        if (it.kind === 'card') leaveChain(s, it, it.interruptTo || 'graveyard');            // Swallow Soul (Set 6): stattdessen aus dem Spiel
        return;
    }
    if (it.kind === 'card') resolveCard(s, it);
    else {
        const src = findCharacter(s, it.src) || { uid: it.src, id: it.srcId, name: it.srcName, gone: true }; const pw = powerDef(it);
        const was = !!src.flipped;
        if (pw && pw.resolve) pw.resolve(s, it, src);
        // Heldenkraft fertig abgehandelt (nach allen ihren Schritten): Roguelike Major Soulstone ("nachdem die Flip-Kraft abgehandelt wurde")
        if (src.type === 'Hero' && pw) q(s, { op: 'call', k: 'E:heroPowerDone', a: { pid: it.pl, uid: src.uid, flipPw: !!pw.flip, was } });
    }
}
const GY_REDIRECT = [];   // (s, it) => 'hand' | null (A Taste of Divinity)
const CHAIN_LEAVE = [];   // (s, it, dest) => true: Karte selbst abgelegt (Raid: Events gehen in die Ressourcenreihe, R201.2a)
function leaveChain(s, it, dest) {
    if (it.copy) return;                                                                   // Kopie (Lightning Overload, Set drums) hört auf zu existieren
    for (const f of CHAIN_LEAVE) if (f(s, it, dest)) return;
    for (const f of GY_REDIRECT) { const d = f(s, it); if (d === 'hand') { const o = getPlayer(s, it.card.owner || it.pl); resetInst(it.card); o.hand.push(it.card); L(s, tr`${it.card.name} geht auf die Hand zurück.`, '', o.id); return; } }
    const owner = getPlayer(s, it.card.owner || it.pl);
    resetInst(it.card);
    if (dest === 'graveyard' && gyReplaced(s, it.card, owner.id, it.pl)) dest = 'removed';
    if (dest === 'removed') owner.removed.push(it.card); else owner.graveyard.push(it.card);
}
// "This weapon/armor enters play with N … counters" – gilt für jeden Weg ins Spiel (gespielt oder direkt ins Spiel gebracht)
function equipEnterCounters(c) { const f = FX[c.id]; if (f && f.enterCounters) c.counters = { ...(c.counters || {}), ...f.enterCounters }; }
function T(it, i = 0) { return (it.targets && it.targets[i]) || []; }
function T1(s, it, i = 0) { const u = T(it, i)[0]; return u ? findCharacter(s, u) : null; }

EK.asEntered = (s, a) => { const card = { ...a.it.card, ...(a.set || {}) };   // Kopie: a.it kann mit KI-Simulationen geteilt sein
    if (a.it.put) putIntoPlay(s, card, a.it.pl, { ...a.it.o, asEntered: true }); else resolveCard(s, { ...a.it, card }); };
// "As this … enters play" gilt auch beim Ins-Spiel-Bringen ohne Spielen (CR 710.1/710.1a: jeder Weg ins Spiel) – erst wählen, dann putIntoPlay erneut
function putAsEnters(s, c, pid, o) { const f = FX[c.id]; if (!f || !f.asEnters || o.asEntered || c.type === 'Ability') return false;
    f.asEnters(s, { kind: 'card', pl: pid, card: c, targets: null, extra: {}, asEntered: true, put: true, o }); return true; }   // Kopie: a.it kann mit KI-Simulationen geteilt sein
// CARD_SYNC: (s, Karte) vor dem Betreten des Spiels (Text zurück bzw. weg); ENTER_REPLACE: (s, Karte, pid) => true: kommt nicht ins Spiel (schon abgelegt)
const CARD_SYNC = [], ENTER_REPLACE = [];
function resolveCard(s, it) {
    for (const h of CARD_SYNC) if (it.card.type !== 'Ability') h(s, it.card);
    const p = getPlayer(s, it.pl), c = it.card, f = fx(c);
    if (ENTER_REPLACE.some(h => h(s, c, it.pl))) return;
    s.resolvingCard = { uid: c.uid, id: c.id, pl: it.pl };
    // Verdeckt gespielt (Hinterhalt): Verbündeter ohne Kampfschrei, Fähigkeit bleibt bis zum Aufdecken im Spielbereich
    if (it.fd) {
        c.joinedTurn = s.turn; c.fdTurn = s.turn; c.exhausted = false; c.damage = 0;            // fdTurn: Zug des Ausspielens (Defias-Feuerball)
        if (c.type === 'Ally') { p.allies.push(c); if (f.entered) f.entered(s, c, p.id, it); evt(s, 'allyEnters', { uid: c.uid, pid: p.id, fromHand: true }); }
        else { p.ongoing.push(c); evt(s, 'entersPlay', { uid: c.uid, pid: p.id }); }
        if (it.fdNow) FD_NOW.forEach(g => g(s, c, it));
        return;
    }
    // "As this … enters play, choose …/destroy …" (Ersatz beim Eintreten, kein Auslöser – Twilight): erst wählen, dann mit E:asEntered weiter (a.set → Karte)
    if (f.asEnters && !it.asEntered && c.type !== 'Ability') { it.asEntered = true; f.asEnters(s, it); return; }
    if (c.type === 'Ally') {
        c.joinedTurn = s.turn; c.exhausted = !!f.entersExhausted; c.damage = f.enterDamage || 0;     // "This ally enters play with N damage"
        if (f.enterCounters) c.counters = { ...(c.counters || {}), ...f.enterCounters };  // "enters play with a … counter"
        p.allies.push(c);
        // "entered" (Zustand beim Eintreten, kein Auslöser) wurde bisher nur bei Fähigkeiten aufgerufen – Allies und Ausrüstung
        // bekamen es nie (Fist of the Deity +2 ATK, Reaper of Dark Souls X Zähler, Millhouse Manastorm …; fand die Kartenprüfung)
        if (f.entered) f.entered(s, c, p.id, it);
        evt(s, 'allyEnters', { uid: c.uid, pid: p.id, fromHand: !it.fromGy && !it.fromRfg && !it.fromDeck && !it.fromRes && !it.fromHandOf });   // fromHand: Zalekor (Reign) "if you didn't play it from your hand"
        if (f.enter) asTrigger(s, c, p.id, () => f.enter(s, c, p.id, it));
        return;
    }
    if (c.type === 'Master Hero') { becomeHero(s, p, c); return; }                         // Master Hero (CR 301.4a): ersetzt den Helden, ohne Kette
    if (c.type === 'Weapon' || c.type === 'Armor' || c.type === 'Item') equipEnterCounters(c);   // Edge of Oblivion, Breastplate of Undeath
    if (c.owner && c.owner !== p.id) c.ctl0 = p.id;                                        // unter fremder Kontrolle ins Spiel gekommen (CR 401.3b, eliminate)
    if (c.type === 'Weapon') { p.hero.weapons.push(c); c.exhausted = !!f.entersExhausted; if (f.entered) f.entered(s, c, p.id, it); evt(s, 'entersPlay', { uid: c.uid, pid: p.id }); if (f.enter) asTrigger(s, c, p.id, () => f.enter(s, c, p.id, it)); return; }
    if (c.type === 'Armor' || c.type === 'Item') { p.hero.armors.push(c); c.joinedTurn = s.turn; c.exhausted = !!f.entersExhausted; if (f.entered) f.entered(s, c, p.id, it); evt(s, 'entersPlay', { uid: c.uid, pid: p.id }); if (f.enter) asTrigger(s, c, p.id, () => f.enter(s, c, p.id, it)); return; }
    // Fähigkeit
    it.dest = c.ongoing && !c.noText ? 'play' : 'graveyard';
    fxEvent(s, { t: 'spell', id: c.id, uid: c.uid, src: p.hero.uid, tg: it.targets ? it.targets.flat() : [] });   // Zauber-Effekt (spellfx.js), nur Anzeige
    if (f.resolve) f.resolve(s, it);
    // Platzierung nach der Auflösung (Fortsetzungen der Fähigkeit laufen danach weiter)
    q(s, { op: 'call', k: 'E:placeAbility', a: { it } });
}
EK.placeAbility = (s, a) => {
    const it = a.it; const p = getPlayer(s, it.pl); const c = it.card;
    if (s.destOverride && s.destOverride[c.uid]) { it.dest = s.destOverride[c.uid]; delete s.destOverride[c.uid]; }   // Wahl während der Auflösung (Starburst: "Then, you may put this ability into your resource row …")
    if (it.dest === 'removed') { leaveChain(s, it, 'removed'); return; }
    if (it.dest === 'deckOf') { const tp = getPlayer(s, it.deckOf); tp.deck.push(deckId(c)); L(s, tr`${c.name} kommt oben auf das Deck von ${tp.hero.name}.`, '', it.pl); return; }   // Paper Airplane (Set 6)
    if (it.dest === 'resourceExh') { resetInst(c); p.resources.push({ card: c, faceUp: false, exhausted: true }); L(s, tr`${c.name} kommt verdeckt und erschöpft in die Ressourcenreihe.`, '', it.pl); evt(s, 'resEnters', { pid: p.id, faceUp: false, uid: c.uid, id: c.id }); return; }   // Starburst (Set elements)
    if (it.dest === 'resource') { resetInst(c); p.resources.push({ card: c, faceUp: false, exhausted: false }); L(s, tr`${c.name} kommt verdeckt und bereit in die Ressourcenreihe.`, '', it.pl); return; }   // Vigor (Set illidan)
    if (it.dest === 'play') {
        c.exhausted = false; c.damage = 0; c.joinedTurn = s.turn;
        if (c.totem) {
            c.isTotem = true; c.b = c.b || {}; c.b.hp = c.totemHp; c.hp = c.totemHp; c.b.atk = 0; c.atk = 0;
            p.allies.push(c);
            
            evt(s, 'allyEnters', { uid: c.uid, pid: p.id, fromHand: !it.fromGy && !it.fromRfg && !it.fromDeck && !it.fromRes && !it.fromHandOf });
            const tf = fx(c);
            if (tf.enterCounters) c.counters = { ...(c.counters || {}), ...tf.enterCounters };
            if (tf.enterTrig) asTrigger(s, c, p.id, () => tf.enterTrig(s, c, p.id, it));    // "When this ability enters play, …"
            return;
        }
        if (c.attach) {
            const host = it.attachTo ? findCharacter(s, it.attachTo) : null;
            const hl = host ? locate(s, host.uid) : null;
            if (!host || !hl || !isInPlayZone(hl.zone)) { L(s, tr`${c.name}: Ziel nicht mehr im Spiel.`); leaveChain(s, it, 'graveyard'); return; }
            c.attachedTo = host.uid; c.attachTs = s.attachSeq = (s.attachSeq || 0) + 1;   // Zeitstempel des Anhängens (CR 718.2b)
        }
        if (c.owner && c.owner !== p.id) c.ctl0 = p.id;
        p.ongoing.push(c);
        
        const f = fx(c);
        if (f.enterCounters) c.counters = { ...(c.counters || {}), ...f.enterCounters };  // "This ability enters play with N … counters"
        if (f.entered) f.entered(s, c, p.id, it);
        evt(s, 'entersPlay', { uid: c.uid, pid: p.id });
        if (f.enterTrig) asTrigger(s, c, p.id, () => f.enterTrig(s, c, p.id, it));        // "When this ability enters play, …"
        return;
    }
    leaveChain(s, it, 'graveyard');
};

// ---------------------------------------------------------------- Kräfte (Activate, (X) >>>, Helden-Flip)
const HERO_GRANTS = [];
const CARD_GRANTS = [];  // (s, Karte im Spiel, Controller) => [FX_GRANT-Schlüssel] ("Raiding cards have …", Reinforcements)
const FD_POWER = [];     // (s, verdeckte Karte) => Kraft "Aufdecken" (pw.start(s, p, src, Aktion) spielt die Karte selbst aus)
const RES_GRANTS = [];   // (s, Ressourcenkarte, locate) => [FX_GRANT-Schlüssel]
// Ressourcen mit Kräften (außer offenen Locations): für die Aktionsliste
function resPowerEntries(s, pid) { const p = getPlayer(s, pid); const out = []; for (const r of p.resources) { if (r.faceUp && r.card.type === 'Location') continue; const l = { zone: 'resource', res: r, pid }; if ((r.faceUp && r.card.type === 'Quest' && FX[r.card.id] && FX[r.card.id].resPowers) || RES_GRANTS.some(g => (g(s, r.card, l) || []).length)) out.push({ c: r.card, pid }); } return out; }
function hesrianaOk(s, c) { return !!c.hes11 && allPl(s).some(p => (p.removed || []).some(x => x.uid === c.hes11.uid)); }
function getPowers(s, src) {
    if (!src) return [];
    const l = locate(s, src.uid); if (!l) return [];
    const f = fx(src);
    // Kräfte, die man von der Hand aus nutzt ("(1), Discard this weapon from your hand >>> …", Obsidian Edged Blade)
    if (l.zone === 'hand') return (f.powers || []).filter(pw => pw.fromHand);
    if (l.zone === 'removed') return (f.powers || []).filter(pw => pw.fromRemoved);           // Blinky (Set 6): "If this ally is removed from the game: …"
    if (l.zone === 'graveyard') return (f.powers || []).filter(pw => pw.fromGy);               // Fan of Knives (Set icecrown): Kraft aus dem Friedhof
    if (l.zone === 'resource') {   // offene Location (Set drums)
        const out = l.res.faceUp && (src.type === 'Location' || (src.type === 'Quest' && f.resPowers)) && active(s, src) ? (f.powers || []).filter(pw => !pw.fromHand && !pw.fromRemoved && !pw.fromGy) : [];   // Gurok the Usurper (Set 6): Quest mit Kraft
        for (const g of RES_GRANTS) (g(s, src, l) || []).forEach(k => out.push({ ...FX_GRANT[k], key: k, grant: k }));   // Invocation (Set 7): "resources you control have …"
        return out;
    }
    if (!isInPlayZone(l.zone)) return [];
    const out = [];
    const noFlip = src.type === 'Hero' && auraAny(s, 'noFlip', src);                     // Ingrid Shadowstorm (Set 6): "lose and can't have flip powers"
    if (f.powers && active(s, src)) f.powers.forEach(pw => { if (!pw.fromHand && !pw.fromRemoved && !pw.fromGy && !(noFlip && pw.flip)) out.push(pw); });
    // verliehene Kräfte: Blessing of Wisdom, Face Smash
    if (isChar(src)) {
        if (src.type === 'Hero') for (const g of HERO_GRANTS) (g(s, src) || []).forEach(k => out.push({ ...FX_GRANT[k], key: k, grant: k }));   // Spark (Set honor)
        attachedTo(s, src.uid, 64).forEach(o => out.push({ ...FX_GRANT.bow, key: 'bow_' + o.uid, grant: 'bow' }));
        if (src.type === 'Ally' && hasTM(s, src, 'faceSmash')) out.push({ ...FX_GRANT.faceSmash, grant: 'faceSmash' });
        // Set 2/3: Kräfte durch Dauereffekte (Lightwell, Field Repair Bot)
        for (const e of auraSrcs(s)) { const g = FX[e.fx || e.c.id].aura.grant; if (g) (g(s, e.c, e.pid, src) || []).forEach(k => out.push({ ...FX_GRANT[k], key: k, grant: k })); }
        // Hesriana (Set honor): "this ally has that card's printed powers while it remains removed from the game"
        if (src.hes11 && active(s, src) && hesrianaOk(s, src)) { const fh = FX[src.hes11.id]; if (fh && fh.powers) fh.powers.forEach(pw => { if (!pw.fromHand && !pw.fromRemoved && !pw.fromGy && !pw.flip) out.push({ ...pw, key: 'hes_' + pw.key, borrowed: { id: src.hes11.id, key: pw.key } }); }); }
        // "Captain" Cookie (Set dungeon treasure): "enters play with the printed powers of all Murlocs removed this way"
        if (src.cookie19 && active(s, src)) for (const id of src.cookie19) { const fc = FX[id]; if (fc && fc.powers) fc.powers.forEach(pw => { if (!pw.fromHand && !pw.fromRemoved && !pw.fromGy && !pw.flip) out.push({ ...pw, key: 'ck_' + id + '_' + pw.key, borrowed: { id, key: pw.key } }); }); }
        // Koringar the Heavy: "This turn, this ally has all the payment powers of all other allies."
        if (src.id === 1219 && active(s, src) && hasTM(s, src, 'koringar')) {
            for (const a of allPl(s).flatMap(p => p.allies)) {
                if (a === src || !active(s, a)) continue;
                const fa = FX[a.id]; if (!fa || !fa.powers) continue;
                fa.powers.forEach(pw => { if (!out.some(x => x.key === 'kor_' + a.id + '_' + pw.key)) out.push({ ...pw, key: 'kor_' + a.id + '_' + pw.key, borrowed: { id: a.id, key: pw.key } }); });
            }
        }
    }
    for (const g of CARD_GRANTS) (g(s, src, ctrlOf(s, src)) || []).forEach(k => out.push({ ...FX_GRANT[k], key: k, grant: k }));   // jede Karte im Spiel (Reinforcements, Scarlet Monastery)
    if (src.fd) FD_POWER.forEach(g => { const pw = g(s, src); if (pw) out.push(pw); });      // verdeckte Fähigkeit aufdecken (Hinterhalt)
    return out;
}
function getPower(s, src, key) { return getPowers(s, src).find(p => p.key === key) || null; }
// Kraft eines Ketten-Elements (auch wenn die Quelle das Spiel schon verlassen hat)
function powerDef(it) {
    if (it.grant) return FX_GRANT[it.grant];
    if (it.borrowed) { const fb = FX[it.borrowed.id]; return fb && fb.powers ? fb.powers.find(p => p.key === it.borrowed.key) : null; }
    const f = FX[it.srcId]; return f && f.powers ? f.powers.find(p => p.key === it.key) : null;
}
// Kosten einer Kraft nach Senkungen (Aura of Accuracy, Set drums: "cards and effects with one or more targets … to a minimum of (1)")
const POWER_COST_MODS = [];   // (s, pid, Kraft, Quelle, Kosten) => Änderung ohne Karte im Spiel
const POWER_BLOCK = [];       // (s, pid, Quelle, Kraft) => Grund: Kraft gerade nicht nutzbar
const OPP_POWER = [];         // (s, pid, Quelle, Kraft) => true: pid darf diese Kraft einer gegnerischen Karte nutzen (Effortless Strength)
function powerCostOf(s, pid, pw, src) {
    let c = typeof pw.cost === 'number' ? pw.cost : 0, min1 = 0;
    for (const e of auraSrcs(s)) { const h = FX[e.fx || e.c.id].aura.powerCost; if (!h) continue; const r = h(s, e.c, e.pid, pid, pw, src); if (r && typeof r === 'object') min1 += r.min1 || 0; else if (r) c += r; }
    for (const f of POWER_COST_MODS) c += f(s, pid, pw, src, c) || 0;
    if (min1 > 0) c = Math.max(Math.min(c, 1), c - min1);
    return Math.max(0, c);
}
function tabiOwner(s) { const p = getPlayer(s, s.activePlayer); return p.hero.armors.some(a => a.id === 7213 && !metalmorphed(s, a)) ? p.id : null; }   // Nyn'jah's Tabi Boots
// canUse aus mehreren Prüfungen (je true oder Fehlertext): erster Fehler, sonst true. Ersetzt "(A || msg) === true && (B || msg)" –
// das ergab bei verfehltem A false, und false gilt in canUse als erlaubt (Stormtip mit erschöpftem Held und ohne surge counters)
function firstErr(...xs) { for (const x of xs) if (x !== true) return x || tr('Nicht möglich'); return true; }
const POWER_FREE = [];   // (s, pid, Quelle, Kraft) => true: Ressourcenkosten entfallen (A Second Chance)
function canUsePower(s, pid, src, pw, a = {}) {
    if (src.wearer && !(WEAR && WEAR.uid === src.wearer)) return wearRun(wearOf(src, pid), () => canUsePower(s, pid, src, pw, a));
    const l = locate(s, src.uid);
    const loc = l && l.zone === 'resource' && ((l.res.faceUp && (src.type === 'Location' || src.type === 'Quest')) || getPowers(s, src).length > 0);   // offene Location: [Activate] = diese Ressource erschöpfen
    if (!l || !(isInPlayZone(l.zone) || loc || (l.zone === 'hand' && pw.fromHand) || (l.zone === 'removed' && pw.fromRemoved) || (l.zone === 'graveyard' && pw.fromGy && !gyLocked(s, l.pid)))) return tr('Nicht im Spiel');
    if (tabiOwner(s) && tabiOwner(s) !== pid && !src.isTabiFree) return tr("Nyn'jah's Tabi Boots: In diesem Zug kannst du keine Kräfte nutzen");
    if (l.pid !== pid && !pw.anyPlayer && tabiOwner(s) !== pid && !OPP_POWER.some(f => f(s, pid, src, pw))) return tr('Nicht deine Karte');
    for (const f of POWER_BLOCK) { const e = f(s, pid, src, pw); if (e) return e; }
    if (!canActInstant(s, pid)) return tr('Gerade keine Priorität');
    if (pw.myTurn && s.activePlayer !== pid) return tr('Nur in deinem Zug');
    if (pw.basic && !canActMain(s, pid)) return tr('[Basic]: nur in deiner Aktionsphase bei leerer Kette');   // CR-Glossar "Basic"
    if (pw.oppTurn && s.activePlayer === pid) return tr('Nur im Zug eines Gegners');
    if (pw.flip && src.flipped) return tr('Held wurde bereits umgedreht');
    if (pw.act && loc) {
        if (l.res.exhausted) return tr('Bereits erschöpft');
        const cost = typeof pw.cost === 'number' ? pw.cost : 0;
        if (getReadyRes(getPlayer(s, pid)) - 1 < cost) return tr('Nicht genug Ressourcen');
    } else if (pw.act) {
        if (src.exhausted) return tr('Bereits erschöpft');
        if (cantPayExhaust(s, src)) return tr('Kann nicht erschöpfen');                    // Kosten nicht zahlbar (CR 103.2): vorher ging die Kraft beliebig oft (Naxxramas: Sapphiron, „[Melee] cards can't … exhaust“)
        // Time is Money / Breanna Greenmother: [Activate] schon im Zug, in dem der Ally die Party betritt
        if (isAllyLike(src) && !(src.joinedTurn !== undefined && src.joinedTurn < turnStartOf(s, pid)) && !kwHas(s, src, 'activateNow')) return tr('Erst ab dem nächsten eigenen Zug ([Activate])');
    }
    if (pw.exhaustHero && powerHero(s, pid, src).exhausted) return tr('Held ist erschöpft');
    if (pw.exhaustHero && cantPayExhaust(s, powerHero(s, pid, src))) return tr('Held kann nicht erschöpfen');
    if (pw.once === 'turn' && (src.usedTurn || {})[pw.key] === s.turn) return tr('Nur einmal pro Zug');
    const cost = (typeof pw.cost === 'number' ? powerCostOf(s, pid, pw, src) : 0) + powerExTax(s, pid, pw, src, loc);
    if (getReadyRes(getPlayer(s, pid)) < cost) return tr('Nicht genug Ressourcen');
    if (typeof pw.cost === 'number' && !(cost === 0 && POWER_FREE.some(f => f(s, pid, src, pw))) && !payOk(getPlayer(s, pid), cost)) return tr('Diese Kosten können gerade nicht bezahlt werden');
    if (pw.canUse) { const e = pw.canUse(s, pid, src); if (e !== true && e) return e; }
    if (!targetsPossible(s, pid, pw, src, a.x, a.mode)) return tr('Kein legales Ziel');
    return null;
}
// Wyvern Sting: [Activate] bzw. "Exhaust your hero" als Kosten erschöpft – zusätzlich die Steuer zahlen
const powerHero = (s, pid, src) => (src && src.wearer && findCharacter(s, src.wearer)) || getPlayer(s, pid).hero;   // "Exhaust your hero": bei getragener Ausrüstung der Träger
function powerExTax(s, pid, pw, src, loc) { if (!EXHAUST_TAX.length) return 0; return (pw.act && !loc ? exhaustTax(s, src) : 0) + (pw.exhaustHero ? exhaustTax(s, powerHero(s, pid, src)) : 0); }
// Beginn des letzten eigenen Zuges (für [Activate] und Angriffe von Allies)
function turnStartOf(s, pid) { return s.activePlayer === pid ? s.turn : (s.lastTurnOf && s.lastTurnOf[pid]) || 0; }
function startPower(s, p, a) {
    const src = findCharacter(s, a.srcUid); if (src && src.wearer && !WEAR) return wearRun(wearOf(src, p.id), () => startPower(s, p, a));
    const pw = getPower(s, src, a.key);
    if (pw.start) { pw.start(s, p, src, a); flushBatch(s); return; }
    const it = { kind: 'power', pl: p.id, src: src.uid, srcId: src.id, srcName: src.name, grant: pw.grant || null, borrowed: pw.borrowed || null, key: pw.key, label: pw.label, x: a.x, mode: a.mode, targets: a.targets ? a.targets.map(t => [...t]) : null, extra: {}, firstTarget: a.firstTarget || null, ...(src.wearer ? { wear: wearOf(src, p.id) } : {}) };
    s.chainPrep = it;
    q(s, { op: 'call', k: 'E:prepItemPower', a: {} });
    flushBatch(s);
}
EK.prepItemPower = (s) => {
    const it = s.chainPrep; const p = getPlayer(s, it.pl);
    if (lollyOn(s) && !it.lolly) { it.lolly = true; it.targets = null; it.firstTarget = null; }
    const src = findCharacter(s, it.src); const pw = getPower(s, src, it.key);
    if (!pw) return abortPrep(s, tr('Kraft nicht verfügbar'));
    if ((pw.cost === 'X' || pw.xRange) && (it.x === undefined || it.x === null)) {
        const xr = pw.xRange ? pw.xRange(s, p.id, src) : { min: 0, max: getReadyRes(p) };
        const opts = []; for (let x = xr.min; x <= (pw.cost === 'X' ? Math.min(xr.max, getReadyRes(p)) : xr.max); x++) opts.push({ label: `X = ${x}`, v: x, ai: x });
        if (!opts.length) return abortPrep(s, tr('X nicht bezahlbar'));
        ask(s, { pid: p.id, prompt: tr`${src.name}: Wähle X`, src: src.name, opts, k: 'E:prepPowerSet', cancel: true, a: { key: 'x' }, keep: true });
        return;
    }
    if (pw.modes && (it.mode === undefined || it.mode === null)) {
        const opts = modeOpts(s, p.id, pw, src, it).map((m, i) => ({ label: m.label, v: m.v !== undefined ? m.v : i, ai: m.ai, pl: m.pl, heroUid: m.heroUid }));
        ask(s, { pid: p.id, prompt: pw.modePrompt || tr`${src.name}: Wähle`, src: src.name, opts, k: 'E:prepPowerSet', cancel: true, a: { key: 'mode' }, keep: opts.length > 1 });
        return;
    }
    const slots = targetSlots(s, p.id, pw, src, it);
    it.targets = it.targets || [];
    for (let i = 0; i < slots.length; i++) {
        if (it.targets[i]) continue;
        const sl = slots[i];
        const mn = sl.min === undefined ? 1 : sl.min, mx = sl.max === undefined ? 1 : sl.max;
        if (mx <= 0) { it.targets[i] = []; continue; }                                  // "X target …" mit X = 0 (Expose Armor): kein Ziel wählbar
        const used = it.targets.flat();
        const cands = sl.cands.filter(u => !(pw.distinct && used.includes(u)));
        if (cands.length < mn) return abortPrep(s, tr('Kein legales Ziel'));
        it._slot = { i, mn, mx, picked: [] };
        if (takeFirstTarget(it, cands)) { if (it._slot.picked.length >= mx) { it.targets[i] = it._slot.picked; delete it._slot; continue; } }
        askTargetPower(s, p.id, src, sl, cands, it);
        return;
    }
    // Kosten der Kraft
    if (!it.costPaid) {
        it.costPaid = true;
        const rl = pw.act && locate(s, src.uid);
        const cost = (pw.cost === 'X' ? (it.x || 0) : powerCostOf(s, p.id, pw, src)) + powerExTax(s, p.id, pw, src, rl && rl.zone === 'resource');
        if (rl && rl.zone === 'resource') rl.res.exhausted = true;                         // Location: erst sich selbst erschöpfen, dann bezahlen
        const payFirst = pw.payFromTargets ? it.targets.flat().map(u => { const l = locate(s, u); return l && l.zone === 'resource' ? l.res : null; }) : undefined;
        if (!payRes(p, cost, payFirst)) return abortPrep(s, tr('Nicht genug Ressourcen'));
        if (pw.act && !(rl && rl.zone === 'resource')) exhaustPaid(s, src);
        if (pw.exhaustHero) exhaustPaid(s, powerHero(s, p.id, src));
        if (pw.once === 'turn') { src.usedTurn = src.usedTurn || {}; src.usedTurn[pw.key] = s.turn; }
        if (pw.flip) { src.flipped = true; L(s, tr`🔄 ${src.name} wird umgedreht.`, '', ctrlOf(s, src) || it.pl); fxEvent(s, { t: 'flip', uid: src.uid, back: true }); if (src.type === 'Hero') evt(s, 'heroFlipped', { pid: ctrlOf(s, src), uid: src.uid }); }   // King Dred's Helm (Set scourgewar)
        if (pw.payExtra) { pw.payExtra(s, it, src); return; }   // weitere Kosten (z.B. Ally zerstören) – ruft danach E:finishPrep
        if (pw.selfCost) pw.selfCost(s, it, src);
    }
    finishPrep(s);
};
function askTargetPower(s, pid, src, sl, cands, it) {
    const st = it._slot;
    if (lollyOn(s)) { q(s, { op: 'call', k: 'E:prepPowerTarget', a: {}, v: lollyPick(st, cands) }); return; }
    const opts = cands.filter(u => !st.picked.includes(u)).map(u => ({ label: targetLabel(s, u, pid), v: u, ai: sl.ai ? sl.ai(u, s) : aiTargetValue(s, pid, u, sl.harm) }));
    if (st.picked.length >= st.mn) opts.push({ label: st.picked.length ? tr('Fertig') : tr('Kein Ziel'), v: '__done', ai: -0.5 });
    ask(s, { pid, prompt: `${src.name}: ${sl.label}${st.mx > 1 ? ` (${st.picked.length}/${st.mx})` : ''}`, src: src.name, opts, k: 'E:prepPowerTarget', cancel: true, a: {}, keep: true, target: true, slot: sl.label });
}
EK.prepPowerSet = (s, a, v) => { if (v === '__cancel') return abortPrep(s, tr('vom Spieler abgebrochen')); s.chainPrep[a.key] = v; q(s, { op: 'call', k: 'E:prepItemPower', a: {} }); };
EK.prepPowerTarget = (s, a, v) => { if (v === '__cancel') return abortPrep(s, tr('vom Spieler abgebrochen'));
    const it = s.chainPrep; const st = it._slot;
    if (v !== '__done') st.picked.push(v);
    const src = findCharacter(s, it.src); const pw = getPower(s, src, it.key);
    if (v === '__done' || st.picked.length >= st.mx) { it.targets[st.i] = [...st.picked]; delete it._slot; q(s, { op: 'call', k: 'E:prepItemPower', a: {} }); return; }
    const sl = targetSlots(s, it.pl, pw, src, it)[st.i];
    const used = it.targets.flat().concat(st.picked);
    const cands = sl.cands.filter(u => !used.includes(u) && slotFits(s, sl, st.picked, u));
    if (!cands.length) { it.targets[st.i] = [...st.picked]; delete it._slot; q(s, { op: 'call', k: 'E:prepItemPower', a: {} }); return; }
    askTargetPower(s, it.pl, src, sl, cands, it);
};

// Verliehene Kräfte
const FX_GRANT = {
    bow: { label: tr('Ziehe 1 (Blessing of Wisdom)'), act: true, resolve: (s, it) => drawCards(s, getPlayer(s, it.pl), 1) },
    faceSmash: { key: 'faceSmash', label: tr('Zerstöre Ziel-Ally (Face Smash)'), act: true,
        slots: (s, pid) => [{ label: 'Ziel-Ally', cands: targetCands(s, pid, { ally: true }), harm: true }],
        resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } },
};

// ---------------------------------------------------------------- Ziele
// spec: {side:'any'|'friendly'|'enemy', hero, ally, char, exhausted, damaged, pet, undead, ability, equipment, armor, weapon, gy, ...}
// "count as being exhausted" (Shadowstep, Set illidan): weitere Bedingungen in EXH_ALSO
const EXH_ALSO = [];
function isExhausted(s, c) { return !!c && (!!c.exhausted || EXH_ALSO.some(f => f(s, c))); }
let CHOOSE_NOT_TARGET = false;   // true: targetCands liefert gewählte statt anvisierte Karten (Untargetable, Bolvar, Grounding Totem zählen nicht)
function targetCands(s, pid, spec) {
    const me = getPlayer(s, pid);
    // Mehrspieler: "opposing" = alle Spieler anderer Teams; "friendly" bleibt der eigene Spieler ("you control", die häufige Form)
    const sides = spec.side === 'friendly' ? (friendlyIsTeam(s) ? friendPids(s, pid).map(i => getPlayer(s, i)) : [me]) : spec.side === 'enemy' ? foePids(s, pid).map(i => getPlayer(s, i)) : [me, ...livePids(s).filter(i => i !== pid).map(i => getPlayer(s, i))];
    let out = [];
    for (const p of sides) {
        if (spec.hero || spec.char) out.push(p.hero);
        if (spec.ally || spec.char) out.push(...p.allies.filter(a => spec.noTotem ? a.type === 'Ally' : true));
        if (spec.weapon || spec.equipment) out.push(...p.hero.weapons);
        if (spec.armor || spec.equipment) out.push(...p.hero.armors.filter(a => spec.armor && !spec.equipment ? a.type === 'Armor' : true));
        if (spec.ability) { out.push(...(p.ongoing || [])); out.push(...totemsOf(p)); }
    }
    if (spec.ability) for (const p of sides) out.push(...p.hero.armors.filter(c => c.agmArc));   // Clothed in Arcana: Fähigkeiten, die zugleich Rüstung sind
    if (spec.ally || spec.char) for (const p of sides) if ((p.ongoing || []).length) out.push(...p.ongoing.filter(c => c.nxWrap));   // Web Wrap (Naxxramas): "can be attacked or targeted like an ally"
    if (spec.ability || spec.ally || spec.char) out = out.filter((c, i, arr) => arr.indexOf(c) === i);
    if (spec.ability && spec.chain) out = (s.chain || []).filter(it => it.kind === 'card' && it.card.type === 'Ability').map(it => it.card);
    const res = out.filter(c => {
        if (!CHOOSE_NOT_TARGET && untargetableBy(s, c, pid)) return false;
        if (spec.exhausted && !isExhausted(s, c)) return false;
        if (spec.damaged && !(c.damage > 0)) return false;
        if (spec.pet && !c.isPet) return false;
        if (spec.undead && c.race !== 'Undead') return false;
        if (spec.filter && !spec.filter(c)) return false;
        return true;
    });
    // Highlord Bolvar Fordragon (Set 7): "Opposing cards and effects must target this ally if able"
    // Raid Boss (A Common Enemy, agm.js): "cards and effects must target the Raid Boss if able" – er ist ein Held und jedem Spieler feindlich
    if (!CHOOSE_NOT_TARGET && s.agm && (spec.hero || spec.char) && spec.side !== 'friendly') { const b = agmBoss(s); if (b && !(spec.exhausted && !b.exhausted) && !(spec.damaged && !(b.damage > 0)) && !spec.pet && !spec.undead && !(spec.filter && !spec.filter(b))) return [b.uid]; }
    if (CHOOSE_NOT_TARGET) return res.map(c => c.uid);   // "choose" statt "target" (CR 400.3): Zielregeln gelten nicht
    const bol = res.filter(c => c.id === 5136 && ctrlOf(s, c) !== pid && active(s, c));
    if (!bol.length) { const must = res.filter(c => auraAny(s, 'mustTarget', c, pid)); if (must.length) return must.map(c => c.uid); }   // Grounding Totem (Set drums)
    return (bol.length ? bol : res).map(c => c.uid);
}
function targetLabel(s, uid, pid) {
    const l = locate(s, uid); if (!l) return '?';
    const c = l.c; const who = l.pid === pid ? tr('eigen') : tr('Gegner');
    // Ressourcen (auch Ally-Karten als Ressource): als solche kennzeichnen; verdeckte des Gegners nicht verraten (verborgene Information)
    if (l.zone === 'resource') return l.res && !l.res.faceUp && l.pid !== pid ? tr`Verdeckte Ressource (${who})` : tr`${c.name} (Ressource, ${who})`;
    if (isChar(c)) return `${c.name} (${who}, ${Math.max(0, hpOf(s, c) - (c.damage || 0))} HP)`;
    if (l.zone === 'graveyard') return tr`${c.name} (Friedhof)`;
    if (l.zone === 'hand') return `${c.name}`;
    return `${c.name} (${who})`;
}

// ---------------------------------------------------------------- Schaden
// dealDamage: Schritt einreihen. o = {src, tgt, amt, dt, combat, ability, weapon, unprev, after:{k,a}}
// Schadensarten (CR 408.3a): ein Paket kann mehrere haben – "shadowfire" ist Schatten- und Feuerschaden (Fel Flame), "frostfire" Frost- und
// Feuerschaden (Frostfire Bolt). o.dt = erste Art, o.dt2 = zweite. Alle Prüfungen der Schadensart (Erhöhungen, Auslöser, Resistenzen,
// Verhinderung) laufen über dtHas/dtAnyOf, damit jede Art des Pakets zählt.
function dtHas(o, x) { return !!o && !!x && (o.dt === x || (!!o.dt2 && o.dt2 === x)); }
function dtAnyOf(o, list) { return !!o && (list.includes(o.dt) || (!!o.dt2 && list.includes(o.dt2))); }
const DMG_ASK = [];   // (s, o, tl) => 'ask' | neues o | null: Ersatzeffekte mit Wahl vor dem Schaden (Renault Mograine, Set dungeon treasure)
const DMG_ADD = [];   // (s, o, Ziel, Quelle, Quell-Spieler) => +N vor dem Verdoppeln (Naxxramas: The Arachnid Quarter, Fungal Creep)
const DMG_FINAL = [];   // (s, o, Ziel, Quelle, Betrag, Quell-Spieler) => neuer Betrag
const DMG_PRE = [];   // (s, o) => void: Schaden vor dem Einreihen umschreiben (Dirty Work, Set illidan: "non-combat damage … combat damage instead")
function dealDamage(s, o) {
    for (const f of DMG_PRE) f(s, o);
    // Schaden "mit einer Fähigkeit": die gerade auflösende Fähigkeit merken (Moonkin Form, Arcane Power, Anathema …)
    const rc = o.ability && s.resolvingCard ? s.resolvingCard : null;
    q(s, { op: 'dmg', abilityId: rc ? rc.id : undefined, abilityUid: rc ? rc.uid : undefined, ...o });
}
function srcHeroPid(s, srcUid) { const c = findCharacter(s, srcUid); return c && c.type === 'Hero' ? ctrlOf(s, c) : null; }
function dmgStep(s, o) {
    if (s.real) D(s, 'dmg', `damage step: ${o.amt} ${o.dt ? o.dt + ' ' : ''}${o.combat ? 'combat ' : ''}damage ${o.src ? 'from ' + dlName(s, o.src) + ' ' : ''}to ${dlName(s, o.tgt)}${o.weapon ? ' (weapon ' + dlName(s, o.weapon) + ')' : ''}${o.redirected ? ' [redirected]' : ''}`);
    let tl = locate(s, o.tgt);
    if (!tl || !isInPlayZone(tl.zone) || !isChar(tl.c) || s.gameOver) { if (o.after) q(s, { op: 'call', k: o.after.k, a: { ...o.after.a, dealt: 0 } }); return; }
    // 0) Umleitung (Ersatzeffekt): "it's dealt to your hero instead" (Blessing of Sacrifice, Intervene) – Set 2/3
    if (!o.redirected) {
        const iv = (tl.c.tm || []).find(m => m.k === 'intervene' && m.turn === s.turn && !m.used);
        const to = iv ? getPlayer(s, iv.pid).hero.uid : auraAny(s, 'redirect', tl.c, o);
        if (to && to !== tl.c.uid) { if (iv && !iv.all) iv.used = true; L(s, tr`↪ Schaden an ${tl.c.name} geht an ${nameOf(s, to)}.`); o = { ...o, tgt: to, redirected: true }; tl = locate(s, to); if (!tl) return; }
    }
    // Set 7: Ersatzeffekte mit Wahl (Plague Fleshbane/Demonsoul, Blessed Life) – fragen pausiert den Schritt, EK.s7dmg setzt fort
    for (const f of DMG_ASK) { const r = f(s, o, tl); if (r === 'ask') return; if (r) { o = r; tl = locate(s, o.tgt); if (!tl) return; } }
    if (typeof s7DmgReplace === 'function') { const r = s7DmgReplace(s, o, tl); if (r === 'ask') return; if (r) { o = r; tl = locate(s, o.tgt); if (!tl) return; } }
    const t = tl.c; const tp = getPlayer(s, tl.pid);
    const src = o.src ? findCharacter(s, o.src) : null;
    const sl = src ? locate(s, src.uid) : null;
    const sp = sl ? sl.pid : o.srcPl;
    let amt = Math.max(0, o.amt || 0);
    const heroSrc = src && src.type === 'Hero';
    // 1a) Erhöhungen durch Dauereffekte (Set 2/3): "If your hero would deal damage …, it deals that much +N instead"
    if (amt > 0) {
        amt += auraSum(s, 'dmgOut', src, t, o, sp);
        amt += auraSum(s, 'dmgIn', t, src, o, tp.id);
        for (const f of DMG_ADD) amt += f(s, o, t, src, sp) || 0;
        // Set 7: "this turn"-Schadensänderungen von Effekten (Michael Goodchilde, Lelora …): Spieler-Effekt dmgMod + DMG_MODS[name]
        if (typeof DMG_MODS !== 'undefined') for (const m of pes(s, null, 'dmgMod')) { const f = DMG_MODS[m.mod]; if (f) amt = f(s, m, src, t, o, amt, sp, tp.id); }
        if (heroSrc && dtHas(o, 'Nature')) { const m = pes(s, sp, 'stormstrike').find(x => !x.used); if (m) { m.used = true; amt += 2; } } // Stormstrike
        if (heroSrc && o.abilityUid) pes(s, sp, 'abilityPlus').forEach(m => { if (m.uid === o.abilityUid) amt += m.v; });            // Arcane Power
        amt = Math.max(0, amt);
    }
    // 1) Erhöhungen
    if (heroSrc && amt > 0) {
        const pp = getPlayer(s, sp);
        amt += unattachedOngoing(pp, 136).length;                                         // Berserker Stance (verursacht)
        if (dtHas(o, 'Ranged')) amt += unattachedOngoing(pp, 34).length;                  // Aspect of the Hawk
        if (dtHas(o, 'Shadow')) amt += unattachedOngoing(pp, 88).length;                  // Shadowform
        if (o.ability) amt += wornN(s, src, 282);                                      // Chromatic Cloak
    }
    if (t.type === 'Hero' && amt > 0) amt += unattachedOngoing(tp, 136).length;           // Berserker Stance (erhalten)
    // Verdoppeln zuletzt: die Erhöhungen wählt der Verursacher (CR 717.4a) – erst alle +N, dann ×2
    if (heroSrc && amt > 0 && dtHas(o, 'Fire')) for (let i = 0; i < unattachedOngoing(getPlayer(s, sp), 61).length; i++) amt *= 2; // World in Flames
    // "it deals double that much instead" (Gavel, Elemental Precision, Battlegear, Illidari-Bane Mageblade): jede Verdopplung ist ein eigener
    // Ersatzeffekt und wirkt auf den schon verdoppelten Betrag – zwei Verdopplungen = ×4 (CR 716.1b, 716.1e). aura.dmgDbl liefert die Anzahl.
    if (amt > 0) { const n = auraSum(s, 'dmgDbl', src, t, o, sp); for (let i = 0; i < n; i++) amt *= 2; }
    if (amt > 0 && o.combat && src && hasTM(s, src, 'dblCombat')) amt *= 2;               // "if target ally would deal combat damage this turn, it deals double" (Bash and Slash, Set Crown)
    for (const f of DMG_FINAL) amt = f(s, o, t, src, amt, sp);                            // Ersatz "would be dealt exactly N damage … N' instead" (Sniper Training, Set Crown) – nach allen Erhöhungen, vor der Verhinderung
    // 2) Verhinderung
    const amtPre = amt;                                                                   // für "When damage … is prevented" (Divine Riposte, Set 7)
    let unprev = !!o.unprev;
    if ((heroSrc || (src && s.advWear)) && wornN(s, src, 297) > 0) unprev = true;                              // Lionheart Helm
    if (o.combat && src && hasTM(s, src, 'nxUnprev')) unprev = true;                     // Unyielding Pain (Naxxramas): "combat damage that it would deal is unpreventable"
    if (src && hasTM(s, src, 'unprevOut')) unprev = true;                                 // Dousing the Flames of Protection (Set 6)
    // Annihilator, Hammer of the Naaru (Set illidan): der Kampfschaden gehört zu ALLEN geschlagenen Waffen (CR 408.3d) – ist eine davon
    // unverhinderbar, ist das ganze Paket unverhinderbar (CR 408.3c)
    if (o.combat && (o.weapons && o.weapons.length ? o.weapons : o.weapon ? [o.weapon] : []).some(u => { const w = findCharacter(s, u); return w && (w.id === 312 || w.id === 6226); })) unprev = true;
    if (!unprev && auraAny(s, 'unprev', src, t, o)) unprev = true;                         // Surprise Attacks, Kelvor Valorshine … (Set 2/3)
    if (amt > 0 && isInvincible(s, t)) amt = 0;                                   // Invincible: kann keinen Schaden erhalten (auch unverhinderbaren nicht)
    if (!unprev && amt > 0) {
        const all = () => { amt = 0; };
        // Set 2/3: Verhinderung durch Dauereffekte und "this turn"-Effekte
        if (o.combat && src && hasTM(s, src, 'noCombatDmgOut')) all();                    // Turn Aside / Katsin Bloodoath
        if (o.combat && hasTM(s, t, 'noCombatDmgIn')) all();                              // Katsin Bloodoath
        if (o.combat && src && tms(s, src, 'noCombatDmgTo').some(m => m.uid === t.uid)) all();   // Kiting (Set 6)
        if (src && hasTM(s, src, 'noDmgOut')) all();                                      // Judgement Legplates: "prevent all damage … dealt by"
        if (o.dt && tms(s, t, 'noDtIn').some(m => dtHas(o, m.dt))) all();                   // Phoenix-fire Band: "Prevent all fire damage that would be dealt to target … this turn"
        if (amt > 0) { const pv = auraSum(s, 'prevent', t, src, o, amt); if (pv > 0) amt = Math.max(0, amt - pv); }
        for (const f of DMG_PREVENT_N) if (amt > 0) amt = Math.max(0, amt - (f(s, t, tp.id, src, o, amt) || 0));   // "prevent N" ohne Karte (Roguelike S02: Theka – Trolle haben Hardiness)
        if (amt > 0 && FX[t.id] && FX[t.id].selfPrevent && active(s, t)) amt = Math.max(0, amt - (FX[t.id].selfPrevent(s, t, tp.id, src, o, amt) || 0)); // Miandra, Shelly
        if (src && attachedTo(s, src.uid, 63).length) all();                              // Blessing of Protection (verursacht von)
        if (attachedTo(s, t.uid, 63).length) all();                                       // Blessing of Protection (an)
        if (hasTM(s, t, 'preventAll')) all();                                             // Bestial Wrath / Snapjaw / Divine Shield
        if (DMG_PREVENT_ALL.length && DMG_PREVENT_ALL.some(f => f(s, t, tp.id, src, o))) all();   // Spieler-Effekte ohne Karte (Raid: Take Cover)
        if (o.blessed) all();                                                             // Blessed Life (Set 7)
        if (t.type === 'Hero' && o.combat && hasTM(s, t, 'kayleitha') && hasStealth(s, t)) all();
        if (t.type === 'Hero' && hasTM(s, t, 'arktos') && s.battle && isDefUid(s, t.uid) && (tp.ongoing || []).some(x => CARDS[x.id].bearForm && !x.attachedTo)) all();   // Arktos (Set 6)
        if (heroSrc) amt = Math.max(0, amt - unattachedOngoing(getPlayer(s, sp), 139).length); // Defensive Stance (verursacht)
        if (t.type === 'Hero') amt = Math.max(0, amt - unattachedOngoing(tp, 139).length);    // Defensive Stance (erhalten)
        if (!t.agmBoss) amt = Math.max(0, amt - unattachedOngoing(tp, 66).length);                            // Devotion Aura
        // "If a hero or ally you control would be dealt damage, remove a … counter. If you do, prevent that damage." (Power Word: Barrier, cardfx21.js) – Seiteneffekt nur hier
        if (amt > 0 && DMG_PREVENT_ONE.some(f => f(s, t, tp.id, src, o))) amt = 0;
    }
    dmgShields(s, { o: { ...o, pre: o.pre === undefined ? amtPre : o.pre }, tgt: t.uid, amt, unprev, sp, tp: tp.id, heroSrc, src: src ? src.uid : null, reflect: 0 });
}
// "Prevent the next N"-Schilde. Welcher zuerst verbraucht wird, wählt der Besitzer des Ziels (CR 717.4b) – gefragt
// wird der Mensch nur, wenn es einen Unterschied macht: verschiedene Schilde (z. B. Holy Shield wirft zurück) und
// der Schaden verbraucht nicht alle.
const DMG_PREVENT_ALL = [];   // (s, Ziel, Ziel-Spieler, Quelle, o) => true: allen Schaden verhindern
const DMG_PREVENT_N = [];     // (s, Ziel, Ziel-Spieler, Quelle, o, Betrag) => N: N davon verhindern
const DMG_PREVENT_ONE = [];   // wie DMG_PREVENT_ALL, darf aber Zähler verbrauchen (einmal je Schaden aufgerufen)
function dmgShields(s, c) {
    const t = findCharacter(s, c.tgt), tp = getPlayer(s, c.tp), src = c.src ? findCharacter(s, c.src) : null, o = c.o;
    if (t && !c.unprev) {
        const ok = m => m.v > 0 && !(m.srcUid && m.srcUid !== c.src)
            && !(m.allyCombat && !(o.combat && src && isAllyLike(src)))
            && !(m.combatOnly && !o.combat)                                            // "Prevent the next N combat damage" (Light of the Naaru, Set Crown)
            && !(m.magic && !dtAnyOf(o, ['Arcane', 'Fire', 'Frost', 'Holy', 'Nature', 'Shadow']));   // nur magischer Schaden (Tattered Dreadmist Mantle, Set worldbreaker)                   // Mana Shield: nur Kampfschaden von Allies
        for (;;) {
            const usable = tms(s, t, 'shield').filter(ok);
            if (c.amt <= 0 || !usable.length) break;
            let m = usable[0];
            if (c.picked) { m = usable.find(x => x.sid === c.picked) || m; c.picked = null; }
            else if (isHuman(s, c.tp) && c.amt < usable.reduce((n, x) => n + x.v, 0) && new Set(usable.map(x => JSON.stringify({ ...x, v: 0, sid: 0 }))).size > 1) {
                usable.forEach(x => { if (!x.sid) x.sid = newUid('sh_'); });
                ask(s, { pid: c.tp, prompt: tr`${t.name} erhält ${c.amt} Schaden: Welche Verhinderung zuerst?`, src: tr('Schadensverhinderung'), from: o.abilityUid || o.src || null, fromId: o.abilityId || null, at: [t.uid],
                    opts: usable.map(x => ({ label: shieldLabel(s, x), v: x.sid, ai: x.reflect ? 1 : 0 })), k: 'E:shieldPick', a: { c }, keep: true });
                return;
            }
            const pv = m.whole ? c.amt : Math.min(m.v, c.amt); m.v = m.whole || m.once ? 0 : m.v - pv; c.amt -= pv;   // once: "the next time … prevent N" (Moroes' Lucky Pocket Watch, Set Betrayal) – verfällt nach einem Mal   // whole: "the next time … would be dealt damage, prevent it" (Joren, Set illidan)
            if (m.reflect && pv > 0) c.reflect += pv;
            if (m.healBy && pv > 0) s._batch.push({ op: 'call', k: 'E:spShield25', a: { pid: m.healBy, uid: t.uid, n: pv }, v: null });   // Spirit Shield (Set Ancients): je verhindertem Schaden 1 heilen
        }
        t.tm = (t.tm || []).filter(m => !(m.k === 'shield' && m.v <= 0));
    }
    // Log: von Effekten verhinderter Schaden (Rüstung meldet sich selbst danach); o.pre = Schaden vor allen Verhinderungen
    if (t && o.pre !== undefined && o.pre > c.amt) L(s, tr`🛡 ${o.pre - c.amt} Schaden an ${t.name} verhindert`, '', c.tp);
    const st = { ...o, amt: c.amt, unprev: c.unprev, sp: c.sp, tp: c.tp, heroSrc: c.heroSrc, reflect: c.reflect };
    if (c.reflect > 0 && src) dealDamage(s, { src: tp.hero.uid, tgt: src.uid, amt: c.reflect, dt: 'Holy' }); // Holy Shield
    // 3) Rüstung
    if (t && (t.type === 'Hero' || armorFor(s, t, tp).length) && !c.unprev && c.amt > 0) {
        const armors = armorFor(s, t, tp).filter(a => !a.exhausted && !cantExhaust(s, a) && defOf(s, a) > 0 && !armorSkip(s, a, st));
        if (armors.length) {
            s._batch.push({ op: 'call', k: 'E:armorAsk', a: { st }, v: null });
            return;
        }
    }
    s._batch.push({ ...st, op: 'dmgApply' });
}
// Rüstungen, die Schaden an diesem Charakter verhindern können: beim Helden alle, bei Allies nur über ALLY_ARMOR (Bronthea the Resolute)
const ALLY_ARMOR = [];   // (s, Ally) => (Rüstung) => true
const ALLY_ARMOR_OWN = [];   // (s, Ally) => [Karten], die für diesen Ally als Rüstung zählen, ohne beim Helden zu liegen (Abenteuermodus: Wilde Verteidigung)
function armorFor(s, t, tp) {
    const all0 = tp.hero.armors.filter(a => a.type === 'Armor' || (a.type === 'Item' && (a.def || 0) > 0));
    if (!t) return [];
    const all = s.advWear ? all0.filter(a => !a.wearer) : all0;
    if (t.type === 'Hero') return all;
    if (s.advWear) { const worn = all0.filter(a => a.wearer === t.uid); if (worn.length) return [...worn, ...(ALLY_ARMOR_OWN.length ? ALLY_ARMOR_OWN.flatMap(f => f(s, t)) : [])]; }
    if (ALLY_ARMOR_OWN.length) { const own = ALLY_ARMOR_OWN.flatMap(f => f(s, t)); if (own.length) return [...own, ...(ALLY_ARMOR.length ? all.filter(a => ALLY_ARMOR.map(f => f(s, t)).some(f => f && f(a))) : [])]; }
    if (!ALLY_ARMOR.length) return [];
    const ok = ALLY_ARMOR.map(f => f(s, t)).filter(Boolean); return ok.length ? all.filter(a => ok.some(f => f(a))) : [];
}
EK.shieldPick = (s, a, sid) => dmgShields(s, { ...a.c, picked: sid });
function shieldLabel(s, m) {
    return tr`Verhindert noch ${m.v}` + (m.reflect ? tr(' · wirft den Schaden zurück') : '') + (m.srcUid ? tr` · nur Schaden von ${nameOf(s, m.srcUid)}` : '')
        + (m.allyCombat ? tr(' · nur Kampfschaden von Allies') : '') + (m.combat ? tr(' · nur in diesem Kampf') : '');
}
// Rüstung verhindert mehr als ihr [DEF] (Tattered Dreadmist Mantle, Set worldbreaker: "If this equipment would prevent magical damage, it prevents that much +3 instead")
// Rüstung darf diesen Schaden nicht verhindern (Godfrey's Belt, Dungeon Shadowfang Keep: "the first damage … each turn")
const ARMOR_SKIP = [];   // (s, Rüstung, Schadensschritt) => true
const armorSkip = (s, x, st) => ARMOR_SKIP.length > 0 && ARMOR_SKIP.some(f => f(s, x, st));
const ARMOR_PV_MODS = [];   // (s, Rüstung, Schadensschritt) => zusätzliche Verhinderung
const armorPv = (s, x, st) => defOf(s, x) + ARMOR_PV_MODS.reduce((n, f) => n + (f(s, x, st) || 0), 0);
EK.armorAsk = (s, a) => {
    const st = a.st; const tp = getPlayer(s, st.tp);
    const armors = armorFor(s, findCharacter(s, st.tgt), tp).filter(x => !x.exhausted && !cantExhaust(s, x) && defOf(s, x) > 0 && !armorSkip(s, x, st) && !(st.noArm || []).includes(x.uid));
    if (!armors.length || st.amt <= 0) { q(s, { ...st, op: 'dmgApply' }); return; }
    const opts = armors.map(x => ({ label: tr`${x.name} erschöpfen (verhindert ${Math.min(armorPv(s, x, st), st.amt)})`, v: x.uid, ai: Math.min(armorPv(s, x, st), st.amt) * 2 - defOf(s, x) * 0.1 }));
    opts.push({ label: tr`Keine Rüstung – ${st.amt} Schaden nehmen`, v: '__none', ai: 0 });
    // Anzeige (ui.js decisionFocus): woher der Schaden kommt (from) und wen er trifft (at) – Quelle leuchtet auf dem Feld
    // Schaden einer Fähigkeit: die Fähigkeit nennen (nicht den Helden, der sie gespielt hat)
    const tgt = findCharacter(s, st.tgt), abil = st.abilityId ? CARDS[st.abilityId] : null, srcC0 = st.src ? findCharacter(s, st.src) || (locate(s, st.src) || {}).c : null;
    // st.via: Schaden aus einer Roguelike-Aufwertung (✦) – die aufgewertete Karte nennen, nicht den Helden (Nutzer 27.12.2026)
    const srcC = st.via ? st.via : abil ? { name: abil.name, uid: st.abilityUid || null, id: st.abilityId } : srcC0, dtx = st.dt ? ` (${dtName(st.dt)})` : '';
    ask(s, { pid: tp.id, prompt: srcC && (abil || srcC.uid !== st.tgt) ? tr`${srcC.name} fügt ${(tgt || tp.hero).name} ${st.amt} Schaden${dtx} zu. Rüstung benutzen?` : tr`${(tgt || tp.hero).name} erhält ${st.amt} Schaden${dtx}. Rüstung benutzen?`,
        src: 'Rüstung', from: srcC ? srcC.uid : null, fromId: srcC ? srcC.id : null, at: [st.tgt], opts, k: 'E:armorUse', a: { st }, keep: true });
};
EK.armorUse = (s, a, v) => {
    const st = a.st;
    if (v === '__none') { q(s, { ...st, op: 'dmgApply' }); return; }
    const ar = findCharacter(s, v);
    if (ar && !ar.exhausted) { const d = armorPv(s, ar, st); exhaust(s, ar);
        // Rüstung verhindert nur, wenn sie sich wirklich erschöpft (Kosten, CR 103.2); sonst nicht noch einmal anbieten – armorAsk fragte vorher endlos neu
        if (!ar.exhausted) st.noArm = [...(st.noArm || []), ar.uid];
        else { const pv = Math.min(d, st.amt); st.amt -= pv; L(s, tr`🛡 ${ar.name}: ${pv} verhindert`, '', st.tp);
            if (pv > 0) evt(s, 'armorPrevented', { uid: ar.uid, pid: st.tp, src: st.src || null, amt: pv }); } }   // "When this armor prevents damage" (Drillborer Disk)
    q(s, { op: 'call', k: 'E:armorAsk', a: { st } });
};
function dmgApply(s, st) {
    const tl = locate(s, st.tgt);
    if (!tl || !isInPlayZone(tl.zone) || s.gameOver) { if (st.after) q(s, { op: 'call', k: st.after.k, a: { ...st.after.a, dealt: 0 } }); return; }
    const t = tl.c; const amt = st.amt;
    if (s.real) D(s, 'dmg', `damage dealt: ${amt} to ${dlName(s, t.uid)}${st.pre !== undefined && st.pre > amt ? ` (${st.pre - amt} of ${st.pre} prevented)` : ''}${st.src ? ' from ' + dlName(s, st.src) : ''} -> ${(t.damage || 0) + Math.max(0, amt)}/${hpOf(s, t)} damage`, { pid: tl.pid });
    const wasDamaged = (t.damage || 0) > 0;
    if (st.pre > amt) msAdd(s, tl.pid, 'prev', st.pre - amt);                                     // Statistik: verhinderter Schaden
    if (st.pre > amt) evt(s, 'dmgPrevented', { tgt: t.uid, tpid: tl.pid, src: st.src || null, amt: st.pre - amt });   // Divine Riposte (Set 7)
    if (amt > 0) {
        t.damage = (t.damage || 0) + amt;
        t.dmgTurn = s.turn;
        L(s, tr`💥 ${t.name} −${amt}` + (st.via ? ` (${st.via.name})` : st.src && st.src !== t.uid ? ` (${nameOf(s, st.src)})` : ''), "log-hit", tl.pid);
        if (isReal(s)) {
            if (typeof sfx !== 'undefined') sfx.play('hit');                                // nur Vibration; Klang und Effekt: spxCombatFx/spxDmgBolt (spellfx.js)
            // src: Geschoss/Hieb von der Quelle; sid/wsub/wslot: Karte der Quelle und Waffe für den passenden Sound (nur Anzeige)
            const sc = st.src ? findCharacter(s, st.src) : null, wc = st.weapon ? findCharacter(s, st.weapon) : null;
            fxEvent(s, { t: 'dmg', uid: t.uid, amt, dt: st.dt || null, combat: !!st.combat, hero: t.type === 'Hero', src: st.src || null,
                sid: sc ? sc.id : null, wsub: wc ? wc.wsub || null : null, wslot: wc ? wc.slot || null : null });
        }
        if (isReal(s)) { const cu = valueCredit(s, st.src, st.combat, st.weapon); addValue(s, cu, 'dmg', amt, amt, tl.pid); if (cu) t.lastHitBy = cu; msDmg(s, st, t, tl.pid, amt); }
        const src = st.src ? findCharacter(s, st.src) : null;
        if (src && src.type === 'Hero' && dtHas(st, 'Fire')) addPE(s, ctrlOf(s, src), { k: 'heroFire' });   // Eye of Flame
        if (st.dt) addTM(t, { k: 'dealtDt', dt: st.dt, turn: s.turn });
        if (st.dt2) addTM(t, { k: 'dealtDt', dt: st.dt2, turn: s.turn });                  // "was dealt fire damage this turn" (Blaize Brightspark, Set 6)
        if (t.type === 'Hero' && src && src.type === 'Ally' && ctrlOf(s, src) !== tl.pid) addPE(s, ctrlOf(s, src), { k: 'allyHitHero', cost: src.cost || 0 }); // Torek's Assault
        // Zug-Daten für Set 2/3 (Savin, Venomstrike, Thysta, Victory Rush, Incinerate, Tundra MacGrann …)
        s.dmgTurn = s.turn;
        const spid = src ? ctrlOf(s, src) : st.sp;
        if (src) { addTM(src, { k: 'dealtDmg', to: t.uid, amt, cmb: !!st.combat, turn: s.turn }); addTM(t, { k: 'hitBy', by: src.uid, cmb: !!st.combat, wpn: !!st.weapon, turn: s.turn }); }
        if (src && src.type === 'Hero' && st.combat) {
            addPE(s, spid, { k: t.type === 'Hero' ? (spid !== tl.pid ? 'heroCombatHero' : 'heroCombatOwnHero') : 'heroCombatAlly' });
            if (isAllyLike(t) && t.damage >= hpOf(s, t)) addPE(s, spid, { k: 'heroFatalAlly' });
        }
        if (src && src.type === 'Hero' && dtHas(st, 'Fire') && st.ability) addTM(t, { k: 'fireAbilityBy', by: spid, turn: s.turn });
        evt(s, 'damaged', { tgt: t.uid, tpid: tl.pid, src: st.src, spid: st.sp, amt, combat: !!st.combat, weapon: st.weapon, weapons: st.weapons || (st.weapon ? [st.weapon] : []), dt: st.dt, dt2: st.dt2, wasDamaged, ability: !!st.ability });
        evt(s, 'dmg', { tgt: t.uid, tpid: tl.pid, src: st.src, spid, amt, combat: !!st.combat, weapon: st.weapon, weapons: st.weapons || (st.weapon ? [st.weapon] : []), dt: st.dt, dt2: st.dt2, ability: !!st.ability, abilityId: st.abilityId, abilityUid: st.abilityUid, srcType: src ? src.type : null, fatal: isAllyLike(t) ? t.damage >= hpOf(s, t) : t.damage >= hpOf(s, t) });
    }
    if (st.after) q(s, { op: 'call', k: st.after.k, a: { ...st.after.a, dealt: amt } });
}
function dtName(dt) { return ({ Melee: tr('Nahkampf'), Ranged: tr('Fernkampf'), Fire: tr('Feuer'), Frost: tr('Frost'), Arcane: tr('Arkan'), Nature: tr('Natur'), Shadow: tr('Schatten'), Holy: tr('Heilig') })[dt] || dt; }

// Ausrüstung mit fester Kennung: "When your hero deals … damage" (Held oder tragender Verbündeter)
function wornHits(s, d, t, src, sp) {
    if (!d.combat) return;
    if (isAllyLike(t) && wornN(s, src, 284) > 0) trig(s, { k: 'destroyUid', a: { uid: t.uid } });                       // Devilsaur Leggings
    if (isAllyLike(t) && wornN(s, src, 328) > 0) addTM(t, { k: 'noReady', turn: undefined, once: true });               // Iceblade Hacker
    if (t.type === 'Hero' && wornN(s, src, 320) > 0) addPE(s, d.tpid, { k: 'fangLock' });                              // Fang of the Crystal Spider
    if (wornN(s, src, 339) > 0) trig(s, src.type === 'Hero' ? { k: 'healHero', a: { pid: sp.id, amt: d.amt } } : { k: 'healSelf', a: { uid: src.uid, amt: d.amt } });   // Wraith Scythe
    for (const wu of (d.weapons && d.weapons.length ? d.weapons : d.weapon ? [d.weapon] : [])) {   // Dual Wield: jede beteiligte Waffe
        const w = findCharacter(s, wu); if (!w) continue;
        if (w.id === 316 && t.type === 'Hero') trig(s, { k: 'discard', a: { pid: d.tpid, n: 1, by: sp.id } });   // Brain Hacker (by: Raid Rules R101.3b / Rampant Destruction)
        if (w.id === 317 && t.type === 'Hero') trig(s, { k: 'destroyOwnResource', a: { pid: d.tpid, by: sp.id } });   // Cruel Hand of Timmy
        if (w.id === 334 && t.type === 'Hero') trig(s, { k: 'shatterer', a: { pid: d.tpid } });            // The Shatterer
        if (w.id === 318) { w.counters = w.counters || {}; w.counters.strength = (w.counters.strength || 0) + 1; } // Destiny
        if (w.id === 321) trig(s, { k: 'aoeFire', a: { srcUid: src.uid, pid: sp.id, amt: 1 } });           // Flame Wrath
        if (w.id === 336 && s.activePlayer === sp.id && (w.usedTurn || {}).thrash !== s.turn) { w.usedTurn = w.usedTurn || {}; w.usedTurn.thrash = s.turn; trig(s, { k: 'readyUids', a: { uids: [w.uid, src.uid] } }); } // Thrash Blade
    }
}
EK.healSelf = (s, a) => heal(s, a.uid, a.uid, a.amt);

// Engine-weite Reaktionen auf Schaden
EV.damaged = (s, d) => {
    const t = findCharacter(s, d.tgt); const src = d.src ? findCharacter(s, d.src) : null;
    if (!t) return;
    // Stealth / Veil of Night: "When your hero deals damage, destroy this ability."
    if (src && src.type === 'Hero') {
        const sp = getPlayer(s, ctrlOf(s, src));
        if (d.combat) addTM(t, { k: 'hitByHero', by: sp.id, turn: s.turn });
        (sp.ongoing || []).filter(o => (o.id === 103 || o.id === 104) && !o.attachedTo).forEach(o => trig(s, { k: 'destroyOngoing', a: { uid: o.uid } }));
        // Cold Blood
        if (isAllyLike(t) && pes(s, sp.id, 'coldBlood').length) trig(s, { k: 'destroyUid', a: { uid: t.uid } });
        wornHits(s, d, t, src, sp);
        if (d.combat && d.weapon) {
            (sp.ongoing || []).filter(o => o.id === 73 && !o.attachedTo).forEach(() => trig(s, { k: 'healHero', a: { pid: sp.id, amt: 2 } })); // Seal of Light
            (sp.ongoing || []).filter(o => o.id === 74 && !o.attachedTo).forEach(() => trig(s, { k: 'draw', a: { pid: sp.id, n: 1 } }));      // Seal of Wisdom
        }
    } else if (src && s.advWear) wornHits(s, d, t, src, getPlayer(s, ctrlOf(s, src) || d.tpid));
    if (src && src.type === 'Ally' && d.combat) {
        const sp = ctrlOf(s, src);
        if (src.id === 231 && isAllyLike(t) && d.wasDamaged && active(s, src)) trig(s, { k: 'destroyUid', a: { uid: t.uid } }); // Brigg
        if (src.id === 276 && isAllyLike(t) && active(s, src)) trig(s, { k: 'readyUids', a: { uids: [src.uid] } });              // Zy'lah
        if (src.race === 'Spider' && isAllyLike(t) && alliesOf(getPlayer(s, sp)).some(a => a.id === 223 && active(s, a))) trig(s, { k: 'destroyUid', a: { uid: t.uid } }); // Wilba
        if (t.type === 'Hero' && s.battle && isDefUid(s, t.uid)) {
            if (src.id === 213 && active(s, src)) trig(s, { k: 'draw', a: { pid: sp, n: 1 } });                 // Randipan
            if (src.id === 258 && active(s, src)) trig(s, { k: 'discard', a: { pid: d.tpid, n: 1 } });          // Samuel Grey
        }
        // Green Whelp Armor: angreifender Ally trifft deinen Helden
        if ((t.type === 'Hero' || s.advWear) && s.battle && s.battle.att === src.uid) {
            for (let i = 0; i < wornN(s, t, 291); i++) trig(s, { k: 'greenWhelp', a: { pid: d.tpid, uid: src.uid } });
        }
    }
    // Retribution Aura: Charakter des RA-Spielers erhält Kampfschaden
    if (d.combat && src) {
        const tp = getPlayer(s, d.tpid);
        (tp.ongoing || []).filter(o => o.id === 71 && !o.attachedTo).forEach(() => dealDamage(s, { src: t.uid, tgt: src.uid, amt: 1, dt: 'Holy' }));
    }
    // Feral Rage
    if (d.combat && t.type === 'Hero' && hasBearForm(s, d.tpid)) {
        (getPlayer(s, d.tpid).ongoing || []).filter(o => o.id === 21 && !o.attachedTo).forEach(() => trig(s, { k: 'mayPayDraw', a: { pid: d.tpid, cost: 1, src: 'Feral Rage' } }));
    }
    // Skorn: Wenn ein Ally Schaden erhält
    if (isAllyLike(t)) {
        inPlay(s).filter(e => e.c.id === 259 && active(s, e.c)).forEach(e => dealDamage(s, { src: e.c.uid, tgt: getPlayer(s, d.tpid).hero.uid, amt: d.amt, dt: 'Shadow' }));
    }
};
// Allgemeine Auslöser-Fortsetzungen
EK.destroyUid = (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); };
EK.destroyOngoing = (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; if (a.byAbility && countCtrl(s, ctrlOf(s, c), 7217) > 0) return; destroy(s, c); };   // Rune of Metamorphosis (Set drums): Forms werden nicht durch eigene Fähigkeiten zerstört
EK.readyUids = (s, a) => a.uids.forEach(u => readyCard(s, findCharacter(s, u)));
EK.healHero = (s, a) => { const p = getPlayer(s, a.pid); heal(s, p.hero.uid, p.hero.uid, a.amt); };
EK.healList = (s, a) => a.tgts.forEach(u => heal(s, a.src, u, a.amt));
EK.draw = (s, a) => drawCards(s, getPlayer(s, a.pid), a.n);
EK.aoeFire = (s, a) => { const o = getOpponent(s, a.pid); partyOf(o).forEach(c => dealDamage(s, { src: a.srcUid, tgt: c.uid, amt: a.amt, dt: 'Fire' })); };
EK.grayson = (s, a) => {
    const g = findCharacter(s, a.uid); if (!g) return;
    const pid = ctrlOf(s, g);
    const cands = targetCands(s, pid, { char: true });
    ask(s, { pid, prompt: tr('Lord Grayson: Heile 2 Schaden von Ziel'), src: g.name, opts: cands.map(u => ({ label: targetLabel(s, u, pid), v: u, ai: healValue(s, pid, u, 2) })), k: 'E:graysonHeal', a: { uid: g.uid } });
};
EK.graysonHeal = (s, a, v) => heal(s, a.uid, v, 2);
// "you may pay (n). If you do, draw a card."
EK.mayPayDraw = (s, a) => {
    const p = getPlayer(s, a.pid);
    if (getReadyRes(p) < a.cost) return;
    ask(s, { pid: p.id, prompt: tr`${a.src}: (${a.cost}) bezahlen und eine Karte ziehen?`, src: a.src, opts: [{ label: tr`Ja (${a.cost})`, v: 1, ai: 3 }, { label: tr('Nein'), v: 0, ai: 0 }], k: 'E:mayPayDrawDo', a, auto: false });
};
EK.mayPayDrawDo = (s, a, v) => { if (v && payRes(getPlayer(s, a.pid), a.cost)) drawCards(s, getPlayer(s, a.pid), 1); };
// Abwerfen: Spieler wählt selbst
const DISCARD_SWAP = [];    // (s, {pid, n}) => true: Abwerfen ersetzt (Dungeon Rulebook: oberste Karten des Dungeon-Decks auf den Friedhof)
const DISCARD_BLOCK = [];   // (s, pid) => true: Spieler kann keine Karten abwerfen
EK.discard = (s, a) => {
    if (DISCARD_SWAP.some(f => f(s, a))) return;                                           // Dungeon: statt abzuwerfen die obersten Karten auf den Friedhof
    const p = getPlayer(s, a.pid);
    for (let i = 0; i < a.n; i++) q(s, { op: 'call', k: 'E:discardOne', a: { pid: a.pid, src: a.src, by: a.by } });
};
EK.discardOne = (s, a) => {
    const p = getPlayer(s, a.pid); if (!p.hand.length || auraAny(s, 'noDiscard', a.pid) || DISCARD_BLOCK.some(f => f(s, a.pid))) return;   // Magistrix Fyalenn (Set 6); Raid: Ragnaros (untergetaucht)
    // Scepter of the Unholy (Set 6): eine Abwurf-Wirkung des Scepter-Controllers trifft eine zufällige Karte
    const by = a.by || s._logPid; if (a.src !== 'Handlimit' && by && by !== a.pid && auraAny(s, 'randomDiscard', by)) { EK.discardDo(s, {}, p.hand[Math.floor(Math.random() * p.hand.length)].uid); return; }
    // Roguelike-Flüche: beim Abwerfen auf die maximale Handgröße (CR 415.4b) nicht wählbar
    const pool = a.src === 'Handlimit' ? p.hand.filter(c => !c.noHandDiscard) : p.hand; if (!pool.length) return;
    ask(s, { pid: p.id, prompt: tr`${a.src ? a.src + ': ' : ''}Wirf eine Karte ab`, src: a.src || 'Abwerfen', opts: pool.map(c => ({ label: c.name, v: c.uid, ai: -cardHandValue(s, p, c) })), k: 'E:discardDo', a: { by: a.by } });
};
EK.discardDo = (s, a, uid) => { const l = locate(s, uid); if (!l || l.zone !== 'hand' || auraAny(s, 'noDiscard', l.pid)) return; const p = getPlayer(s, l.pid); p.hand.splice(p.hand.indexOf(l.c), 1); p.graveyard.push(l.c); L(s, tr`🗑 ${l.c.name} abgeworfen`, '', p.id); evt(s, 'discarded', { pid: p.id, uid, by: a && a.by }); evt(s, 'cardDiscarded', { pid: p.id, uid, id: l.c.id }); evt(s, 'handLeft', { pid: p.id, uid }); };
// Ganze Hand abwerfen (Darkness, Retainer Athan, Babagahnoosh …): jede Karte einzeln mit denselben Ereignissen wie
// E:discardDo – sonst lösen "When … discards a card" (Orlund u. a.) nicht aus. Ergebnis: Anzahl der abgeworfenen Karten.
function discardHand(s, p) {
    if (!p.hand.length || auraAny(s, 'noDiscard', p.id)) return 0;
    const cards = p.hand.splice(0);
    for (const c of cards) { p.graveyard.push(c); evt(s, 'discarded', { pid: p.id, uid: c.uid }); evt(s, 'cardDiscarded', { pid: p.id, uid: c.uid, id: c.id }); evt(s, 'handLeft', { pid: p.id, uid: c.uid }); }
    L(s, tr`🗑 ${p.hero.name} wirft ${cards.length} Karten ab.`, '', p.id);
    return cards.length;
}
EK.destroyOwnResource = (s, a) => {
    const p = getPlayer(s, a.pid); if (!p.resources.length) return;
    const keep = s.resolvingPl; if (a.by) s.resolvingPl = a.by; const prot = RES_PROTECT.some(f => f(s, p.id)); s.resolvingPl = keep;
    if (prot) return;                                                                      // Raid Rules R101.3b: Boss-Ressourcenreihe geschützt
    ask(s, { pid: p.id, prompt: tr('Zerstöre eine eigene Ressource'), src: tr('The Cruel Hand of Timmy'), opts: p.resources.map((r, i) => ({ label: r.faceUp ? r.card.name + ' (Quest)' : tr`Verdeckte Ressource ${i + 1}${r.exhausted ? tr(tr(tr(tr(' (erschöpft)')))) : ''}`, v: r.card.uid, ai: r.exhausted ? 1 : 0 })), k: 'E:destroyResDo', a: { by: a.by } });
};
// a.by: Spieler, dessen Wirkung die Zerstörung verlangt (Waffen-Auslöser laufen ohne Kette, s.resolvingPl ist dann nicht gesetzt) – Raid Rules R101.3b
EK.destroyResDo = (s, a, uid) => { const keep = s.resolvingPl; if (a && a.by) s.resolvingPl = a.by; try { return destroyResource(s, uid); } finally { s.resolvingPl = keep; } };
// "Each player destroys a resource/an ally he controls" (CR 802.1): erst wählt der Zugspieler, dann der nächste;
// danach wird alles gleichzeitig zerstört
function eachPlayerDestroys(s, kind, src) {
    q(s, { op: 'call', k: 'E:eachPick', a: { kind, src, order: turnOrder(s), picks: [] } });
}
EK.eachPick = (s, a) => {
    const pid = a.order[a.picks.length];
    if (pid === undefined) {
        a.picks.forEach(u => { if (!u) return; if (a.kind === 'resource') destroyResource(s, u); else { const c = findCharacter(s, u); if (c) destroy(s, c); } });
        return;
    }
    const p = getPlayer(s, pid);
    const opts = a.kind === 'resource'
        ? p.resources.map((r, i) => ({ label: r.faceUp ? r.card.name + ' (Quest)' : tr`Verdeckte Ressource ${i + 1}${r.exhausted ? tr(' (erschöpft)') : ''}`, v: r.card.uid, ai: r.exhausted ? 1 : 0 }))
        : playerDestroyList(s, p, a.kind).map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) }));
    if (!opts.length) { EK.eachSet(s, a, null); return; }
    ask(s, { pid, prompt: a.kind === 'resource' ? tr('Zerstöre eine eigene Ressource') : tr`${a.src}: Zerstöre eine eigene Karte`, src: a.src, opts, k: 'E:eachSet', a });
};
EK.eachSet = (s, a, v) => q(s, { op: 'call', k: 'E:eachPick', a: { ...a, picks: [...a.picks, v] } });

// Mehrere Karten unter das Deck: der Besitzer wählt die Reihenfolge (CR 415.3c). Gefragt wird der Mensch nur, wenn
// es verschiedene Karten sind und sie noch gezogen werden können (darüber liegen höchstens BOTTOM_ASK Karten).
// then = { k, a }: geht danach weiter (z. B. "… then draw that many")
const BOTTOM_ASK = 7;
function putBottom(s, pid, ids, then = null) {
    const p = getPlayer(s, pid);
    if (ids.length > 1 && new Set(ids).size > 1 && isHuman(s, pid) && p.deck.length <= BOTTOM_ASK) {
        q(s, { op: 'call', k: 'E:bottomPick', a: { pid, ids: ids.slice(), then } }); return;
    }
    p.deck.unshift(...ids.slice().reverse());                                             // ids[0] liegt zuoberst
    if (then) q(s, { op: 'call', k: then.k, a: then.a });
}
EK.bottomPick = (s, a) => {
    const p = getPlayer(s, a.pid);
    if (a.ids.length <= 1) { p.deck.unshift(...a.ids); if (a.then) q(s, { op: 'call', k: a.then.k, a: a.then.a }); return; }
    const seen = new Set();
    const opts = a.ids.map((id, i) => ({ label: CARDS[id].name, v: i, card: id, ai: -i })).filter(o => !seen.has(o.card) && seen.add(o.card));
    ask(s, { pid: a.pid, prompt: tr('Unter das Deck: Welche Karte kommt als Nächstes (liegt weiter oben)?'), src: tr('Reihenfolge unter dem Deck'), opts, k: 'E:bottomSet', a });
};
// Die gewählte Karte kommt unter das Deck, die nächste darunter
EK.bottomSet = (s, a, i) => { const ids = a.ids.slice(); const id = ids.splice(i, 1)[0]; getPlayer(s, a.pid).deck.unshift(id); q(s, { op: 'call', k: 'E:bottomPick', a: { ...a, ids } }); };
EK.drawN = (s, a) => drawCards(s, getPlayer(s, a.pid), a.n);
const RES_PROTECT = [];   // (s, pid) => true: Ressourcenreihe dieses Spielers ist vor gegnerischen Effekten geschützt (Raid Rules R101.3b)
const RES_GY = [];        // (s, card) => true: zerstörte Ressource selbst abgelegt (Raid: Event-Friedhof)
// "Players can't pay odd/even costs" (Arena Grand Melee, agm.js): p.noPay = 'odd' | 'even' | 'all'. Auch 0 ist eine gerade Zahl.
function payOk(p, n) { return !p.noPay || (p.noPay !== 'all' && p.noPay !== (n % 2 ? 'odd' : 'even')); }
function destroyResource(s, cardUid) {
    for (const p of allPl(s)) {
        const i = p.resources.findIndex(r => r.card.uid === cardUid);
        if (i >= 0 && RES_PROTECT.some(f => f(s, p.id))) return false;
        if (i >= 0) { const r = p.resources.splice(i, 1)[0]; const owner = getPlayer(s, r.card.owner || p.id); resetInst(r.card); if (!RES_GY.some(f => f(s, r.card))) owner.graveyard.push(r.card); evt(s, 'resDestroyed', { uid: r.card.uid, pid: p.id });   /* Ossandran (Set 6) */ L(s, tr`🔥 Ressource zerstört (${r.faceUp ? r.card.name : tr('verdeckt')})`, 'log-hit', p.id); evt(s, 'resDestroyed', { pid: p.id }); return true; }
    }
    return false;
}
EK.shatterer = (s, a) => {
    const p = getPlayer(s, a.pid); if (!p.hero.weapons.length) return;
    const opts = [];
    if (getReadyRes(p) >= 2) opts.push({ label: tr('(2) bezahlen – Waffe behalten'), v: '__pay', ai: 5 });
    p.hero.weapons.forEach(w => opts.push({ label: tr`${w.name} zerstören`, v: w.uid, ai: -weaponAtk(s, w) }));
    ask(s, { pid: p.id, prompt: tr('The Shatterer: Zerstöre eine deiner Waffen oder bezahle (2)'), src: 'The Shatterer', opts, k: 'E:shattererDo', a, auto: false });
};
EK.shattererDo = (s, a, v) => { if (v === '__pay') { payRes(getPlayer(s, a.pid), 2); return; } const w = findCharacter(s, v); if (w) destroy(s, w); };
EK.greenWhelp = (s, a) => {
    const p = getPlayer(s, a.pid); const al = findCharacter(s, a.uid);
    if (!al || getReadyRes(p) < 2) return;
    ask(s, { pid: p.id, prompt: tr`Green Whelp Armor: (2) bezahlen, um ${al.name} auf die Hand seines Besitzers zu schicken?`, src: 'Green Whelp Armor', opts: [{ label: tr('Ja (2)'), v: 1, ai: 2 + (al.cost || 0) }, { label: tr('Nein'), v: 0, ai: 0 }], k: 'E:greenWhelpDo', a, auto: false });
};
EK.greenWhelpDo = (s, a, v) => { if (v && payRes(getPlayer(s, a.pid), 2)) { const al = findCharacter(s, a.uid); if (al) bounce(s, al); } };

// Bei Zerstörung (Engine-weit)
EV.destroyed = (s, d) => {
    const snap = d.snap;
    // Corruption: "When attached character is destroyed, its controller discards a card."
    // (Die angehängte Corruption ist zu diesem Zeitpunkt schon im Friedhof – wir merken sie beim Verlassen)
    if (snap.corruption) for (let i = 0; i < snap.corruption; i++) trig(s, { k: 'discard', a: { pid: snap.wasCtrl, n: 1, src: 'Corruption' } });
    // Shadow Bolt: "When that character is destroyed this turn, its controller discards a card."
    (snap.tm || []).filter(m => m.k === 'shadowBolt' && m.turn === s.turn).forEach(() => trig(s, { k: 'discard', a: { pid: snap.wasCtrl, n: 1, src: 'Shadow Bolt' } }));
    // Circle of Life
    if (isAllyCard(CARDS[snap.id])) {
        const n = allPl(s).flatMap(p => p.ongoing).filter(o => o.id === 19 && !o.attachedTo).length;
        for (let i = 0; i < n; i++) trig(s, { k: 'circleOfLife', a: { pid: snap.wasCtrl, name: snap.name } });
    }
};
EK.circleOfLife = (s, a) => {
    const p = getPlayer(s, a.pid);
    const idx = p.deck.findIndex(id => isAllyCard(CARDS[id]) && CARDS[id].name === a.name);
    if (idx < 0) return;
    ask(s, { pid: p.id, prompt: tr`Circle of Life: ${a.name} aus dem Deck erschöpft ins Spiel bringen?`, src: 'Circle of Life', show: [p.deck[idx]], opts: [{ label: tr('Ja'), v: 1, ai: 5 }, { label: tr('Nein'), v: 0, ai: 0 }], k: 'E:circleDo', a, auto: false });
};
EK.circleDo = (s, a, v) => {
    if (!v) return;
    const p = getPlayer(s, a.pid);
    const idx = p.deck.findIndex(id => isAllyCard(CARDS[id]) && CARDS[id].name === a.name);
    if (idx < 0) return;
    const c = makeCardInst(p.deck.splice(idx, 1)[0], false, p.id);
    shuffleInPlace(p); s._hidden = true;
    putIntoPlay(s, c, p.id, { exhausted: true });
};
// Ally direkt ins Spiel bringen (nicht "gespielt")
// Karte ins Spiel bringen, ohne sie zu spielen ("put into play", CR 710.1). Anders als beim Spielen (707): keine Kosten, kein
// "played"/"when you play"-Auslöser (707.1f, Ereignis cardPlayed), keine Ziele und keine Wirkung des Spieltexts.
// Wie beim Spielen: "as enters play" (710.1a/b: enterDamage, enterCounters, entersExhausted, entered) und
// "when … enters play"-Auslöser (710.1e) – die kommen als ausgelöster Effekt auf die Kette, Ziele werden dort gewählt.
// Je Kartentyp an die richtige Stelle (710.1c): Allies in die Ally-Reihe, Ausrüstung und Fähigkeiten ohne Anhängen in die Heldenreihe,
// Anhänge an eine Karte im Spiel – o.host, wenn der Kartentext sie vorgibt ("attached to target ally"), sonst wählt der Controller (400.3).
function putIntoPlay(s, c, pid, o = {}) {
    for (const h of CARD_SYNC) h(s, c);
    if (ENTER_REPLACE.some(h => h(s, c, c.owner || pid))) return;
    if (putAsEnters(s, c, pid, o)) return;
    if (c.type === 'Weapon' || c.type === 'Armor' || c.type === 'Item') { equipIntoPlay(s, c, pid, o); return; }
    if (c.type === 'Ability' && !c.totem) { abilityIntoPlay(s, c, pid, o); return; }
    const p = getPlayer(s, pid);
    c.owner = c.owner || pid;
    if (c.totem) { c.isTotem = true; c.b = c.b || {}; c.b.hp = c.totemHp; c.b.atk = 0; c.hp = c.totemHp; c.atk = 0; }
    const pf = FX[c.id] || {};
    c.joinedTurn = s.turn; c.exhausted = !!o.exhausted; c.damage = o.damage || pf.enterDamage || 0;   // "enters play with N damage" (Set 3)
    if (pf.enterCounters) c.counters = { ...(c.counters || {}), ...pf.enterCounters };
    p.allies.push(c);
    pxSync(s, c);                                                                          // PX-238: Typ schon beim Ins-Spiel-Kommen (Crabbyfin sieht den Murloc)
    L(s, tr`✨ ${c.name}`, '', p.id);
    const f = fx(c);
    if (f.entered) f.entered(s, c, pid, null);
    evt(s, 'allyEnters', { uid: c.uid, pid });
    if (f.enter) asTrigger(s, c, pid, () => f.enter(s, c, pid, null));
}
function equipIntoPlay(s, c, pid, o = {}) {
    if (putAsEnters(s, c, pid, o)) return;
    const p = getPlayer(s, pid), f = fx(c); c.owner = c.owner || pid; c.joinedTurn = s.turn;
    equipEnterCounters(c); (c.type === 'Weapon' ? p.hero.weapons : p.hero.armors).push(c); c.exhausted = !!(o.exhausted || f.entersExhausted);
    L(s, tr`✨ ${c.name}`, '', pid);
    if (f.entered) f.entered(s, c, pid, null);
    evt(s, 'entersPlay', { uid: c.uid, pid });
    if (f.enter) asTrigger(s, c, pid, () => f.enter(s, c, pid, null));
}
// Fähigkeit ins Spiel: nur Ongoing-Fähigkeiten haben einen Platz im Spiel (CR 305.2); eine andere bleibt, wo sie ist, und kommt in den Friedhof.
// Anhang ohne vorgegebenen Wirt: der Controller wählt beim Ins-Spiel-Kommen eine Karte, die zur Anhänge-Beschreibung passt (CR 400.3 –
// gewählt, nicht anvisiert); gibt es keine, kommt die Karte in den Friedhof ihres Besitzers statt ins Spiel.
function abilityIntoPlay(s, c, pid, o = {}) {
    c.owner = c.owner || pid;
    const toGy = () => { getPlayer(s, c.owner).graveyard.push(c); };
    if (!c.ongoing) { toGy(); return; }
    if (c.attach && !o.host) { q(s, { op: 'call', k: 'E:attachChoose', a: { c, pid } }); return; }
    if (c.attach) { const h = locate(s, o.host); if (!h || !(isInPlayZone(h.zone) || h.zone === 'resource')) { L(s, tr`${c.name}: Keine passende Karte zum Anhängen – kommt in den Friedhof.`, '', pid); toGy(); return; }
        c.attachedTo = o.host; c.attachTs = s.attachSeq = (s.attachSeq || 0) + 1; }   // Zeitstempel des Anhängens (CR 718.2b)
    const p = getPlayer(s, pid), f = fx(c);
    c.joinedTurn = s.turn; c.exhausted = false; if (c.owner && c.owner !== p.id) c.ctl0 = p.id; p.ongoing.push(c);
    L(s, c.attachedTo ? tr`✨ ${c.name} wird an ${nameOf(s, c.attachedTo)} angehängt.` : tr`✨ ${c.name}`, '', pid);
    if (f.enterCounters) c.counters = { ...(c.counters || {}), ...f.enterCounters };   // "This ability enters play with N … counters"
    if (f.entered) f.entered(s, c, pid, null);
    evt(s, 'entersPlay', { uid: c.uid, pid });
    if (f.enterTrig) asTrigger(s, c, pid, () => f.enterTrig(s, c, pid, null));        // "When this ability enters play, …"
}
// Passende Wirte eines Anhangs (Anhänge-Beschreibung = Ziel-Beschreibung beim Spielen, CR 400.1/400.6). Karten mit Anhänge-Modus und
// anderem Modus sind immer Anhänge (CR 305.2d): die Beschreibung kommt aus dem Anhänge-Modus.
function attachChoices(s, pid, c) {
    const f = FX[c.id] || {}; if (!f.slots) return { cands: [] };
    let ctx = {}; if (f.modes) { const ms = f.modes(s, pid, c) || []; const m = ms.find(x => /anhäng|attach/i.test(x.label || '')) || ms[ms.length - 1]; ctx = { mode: m && m.v }; }
    CHOOSE_NOT_TARGET = true;
    try { const sl = (f.slots(s, pid, c, ctx) || [])[0]; if (!sl) return { cands: [] };
        return { sl, cands: sl.cands.filter(u => { const l = locate(s, u); return l && u !== c.uid && (isInPlayZone(l.zone) || l.zone === 'resource'); }) }; }
    finally { CHOOSE_NOT_TARGET = false; }
}
EK.attachChoose = (s, a) => { const c = a.c, ch = attachChoices(s, a.pid, c);
    if (!ch.cands.length) { abilityIntoPlay(s, c, a.pid, { host: 'none' }); return; }
    const aiV = u => { if (ch.sl.ai) return ch.sl.ai(u); const lu = locate(s, u), foe = lu && isFoePid(s, a.pid, lu.pid); return (ch.sl.harm ? foe : !foe) ? 3 : -3; };
    ask(s, { pid: a.pid, prompt: tr`${c.name}: Woran anhängen?`, src: c.name, opts: ch.cands.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: aiV(u) })), k: 'E:attachChosen', a }); };
EK.attachChosen = (s, a, v) => abilityIntoPlay(s, a.c, a.pid, { host: v || 'none' });
function makeToken(s, tokenId, pid, extra = {}) {
    const c = makeCardInst(tokenId, true, pid);
    Object.assign(c, extra);
    // Immer ein Token (CR 404.2c) – auch als "token copy" einer echten Karte (Arcane Reflection, Secrets of the Ages, Elemental Echo, Belmaril):
    // vorher kam die Kopie mit der ID der echten Karte ohne isToken ins Spiel und ging beim Verlassen als echte Karte in den Friedhof
    c.isToken = true;
    // Ausrüstungs-Tokens (Wall von Shield Wall, Axe, Message) kommen zum Helden, nicht in die Party (CR 303.1/304: Ausrüstung kommt in die Heldenreihe)
    if (c.type === 'Weapon' || c.type === 'Armor' || c.type === 'Item') {
        const p = getPlayer(s, pid), f = FX[c.id] || {};
        c.owner = c.owner || pid; c.joinedTurn = s.turn; c.exhausted = !!(extra.exhausted || f.entersExhausted); equipEnterCounters(c);
        (c.type === 'Weapon' ? p.hero.weapons : p.hero.armors).push(c);
        L(s, tr`✨ ${c.name}`, '', p.id);
        evt(s, 'entersPlay', { uid: c.uid, pid });
        if (f.enter) asTrigger(s, c, pid, () => f.enter(s, c, pid, null));
        return c;
    }
    if (c.type === 'Ally' && !WA_ADDING) waNote(s, c, pid, extra);
    if (c.type === 'Ally' && !extra.inf) { const g = loopTurn(s); (g.tok[tokenId] || (g.tok[tokenId] = [])).push(c.uid); }   // Endlos-Schleifen (loopStop)
    putIntoPlay(s, c, pid, extra);
    return c;
}
// Wild Attunement (Set Ancients): "If one or more token allies with the same type would be put into play under your control, put that many +1 into play instead."
// Ein Effekt bringt seine Tokens synchron ins Spiel; der erste Token einer Gruppe (Spieler + Typ) stellt einen Schritt vor die Warteschlange,
// der nach der Gruppe je Wild Attunement einen weiteren gleichen Token ins Spiel bringt (Ersatz-Modifikator, CR 716.1 – zwei Exemplare: +2).
let WA_ADDING = false;
const waKey = c => [...(c.allyTypes || []), ...(c.race ? [c.race] : [])].sort().join('/');
function waNote(s, c, pid, extra) {
    if (!getPlayer(s, pid).ongoing.some(o => o.id === 24014)) return;
    const key = waKey(c); if (!key) return;
    const g = s.waGrp || (s.waGrp = {}), gk = pid + ':' + key; if (g[gk]) return;
    g[gk] = 1; s.queue.unshift({ op: 'call', k: 'E:waAdd', a: { pid, id: c.id, gk, extra: deepCopy(extra) } });
}
EK.waAdd = (s, a) => {
    if (s.waGrp) { delete s.waGrp[a.gk]; if (!Object.keys(s.waGrp).length) delete s.waGrp; }
    const n = getPlayer(s, a.pid).ongoing.filter(o => o.id === 24014).length;
    WA_ADDING = true; try { for (let i = 0; i < n; i++) makeToken(s, a.id, a.pid, deepCopy(a.extra)); } finally { WA_ADDING = false; }
};

// Forbidden Knowledge: statt zu ziehen eine entfernte Karte wählen
function fkDraw(s, pid) {
    const p = getPlayer(s, pid);
    if (!p.fk || !p.fk.length) { p.decked = true; return; }
    const seen = new Set();
    const opts = p.fk.filter(id => { if (seen.has(id)) return false; seen.add(id); return true; }).map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) }));
    ask(s, { pid, prompt: tr('Forbidden Knowledge: Wähle eine entfernte Karte'), src: 'Forbidden Knowledge', opts, k: 'E:fkPick', a: { pid } });
}
EK.fkPick = (s, a, id) => { const p = getPlayer(s, a.pid); const i = p.fk.indexOf(id); if (i >= 0) { p.fk.splice(i, 1); p.hand.push(makeCardInst(id, false, p.id)); } };

// ---------------------------------------------------------------- Quests
// Abschlusskosten einer Quest (Travel Form: "You pay (1) less to complete your next quest this turn")
// Lich King Events (Icecrown Citadel, raid_ice.js): eigener Kartentyp "Event" mit resEvent – werden wie eine Quest offen gelegt, bezahlt und umgedreht,
// sind aber keine Quests: Karten, die "quest" sagen (abschließen, billiger, verbieten, zerstören, zählen), betreffen sie nicht. isQuestish = Quest oder so ein Event
function isQuestish(c) { return !!c && (c.type === 'Quest' || !!c.resEvent); }
const QUEST_COST_MODS = [];   // (s, Spieler, Quest) => Senkung der Abschlusskosten ohne Minimum
function questCostOf(s, p, card) {
    // CR 707.1e: Aufschläge, dann Senkungen in beliebiger Reihenfolge; ein Minimum ("to a minimum of (1)") gilt nur für seine eigene Senkung –
    // daher die Senkung mit Minimum zuerst (für den Spieler günstigste Reihenfolge), danach alle übrigen ohne Minimum.
    // Vorher galt das Minimum von Aspect of the Cheetah für alle Dauer-Senkungen: Mounts (Swift Raptor …) machten eine (1)-Quest nicht kostenlos.
    if (card.resEvent) return card.questCost || 0;                                         // Event: "complete quests"-Rabatte und -Aufschläge gelten nicht
    let c = card.questCost || 0, red = 0;
    const mod = v => { v = v || 0; if (v > 0) red += v; else c -= v; };                     // positiv = Senkung, negativ = Aufschlag
    { const f = FX[card.id]; if (f && f.questSelfLess) mod(f.questSelfLess(s, p.id)); }   // Corruption of Earth and Seed (Set drums)
    pes(s, p.id, 'questLess').forEach(m => { if (!m.used && (!m.quest || m.quest === card.uid)) mod(m.v); });   // Marksman Glous (Set 7): nur für die inspirierte Quest
    pes(s, p.id, 'questLessAll').forEach(m => mod(m.v));                                  // The Rider of Frost (Set icecrown): "You pay (1) less to complete quests this turn"
    for (const f of QUEST_COST_MODS) mod(f(s, p, card));                                  // Emerald Emissary (Set worldbreaker)
    mod(auraSum(s, 'questLess', p.id, card));                                             // Mounts u. a. (ohne Minimum); Ja'zoona (Set 6): Gegner zahlen (1) mehr
    const min1 = auraSum(s, 'questLessMin1', p.id, card);                                 // Aspect of the Cheetah (Set 6): "to a minimum of (1)"
    if (min1 > 0) c = Math.max(Math.min(c, 1), c - min1);
    return Math.max(0, c - red);
}
// Toshe Chaosrender (Set throne): "You can complete opposing quests. (You get the rewards.)" – COMPLETE_QUEST mit qpid = Besitzer der Quest.
// OPP_QUEST: (s, pid) => true: pid darf offene Quests in gegnerischen Ressourcenreihen abschließen (zahlt selbst, bekommt die Belohnung)
const OPP_QUEST = [];
function questOwnerOf(s, p, a) { return a && a.qpid && a.qpid !== p.id ? getPlayer(s, a.qpid) : p; }
function questResOf(s, p, a) { return questOwnerOf(s, p, a) ? questOwnerOf(s, p, a).resources[a.resIdx] : null; }
function oppQuestOk(s, pid, owner) { return !!owner && isFoePid(s, pid, owner) && OPP_QUEST.some(f => f(s, pid)); }
const QUEST_ALT = [];   // { can(s, p, Quest), label, pay(s, p) }: statt der Ressourcenkosten (Peerless Effort: Helden erschöpfen)
function checkQuestCondition(s, p, r) {
    const id = r.card.id; const o = getOpponent(s, p.id);
    const f = FX[id] || {};
    if (r.card.resEvent) { const e = f.questCond && f.questCond(s, p.id, r); if (e) return e; return !payOk(p, r.card.questCost || 0) ? tr('Diese Kosten können gerade nicht bezahlt werden') : getReadyRes(p) < (r.card.questCost || 0) ? tr`Braucht (${r.card.questCost || 0})` : null; }
    if (blockedQuests(s, p.id)) return tr('Du kannst keine Quests abschließen');
    if (f.questCond) { const e = f.questCond(s, p.id, r); if (e) return e; }
    if (r.faceUp && p.resources.includes(r) && QUEST_TAX.some(g => g(s, p.id)) && !p.resources.some(x => x !== r && x.faceUp && x.card.type === 'Quest')) return tr('Fel Geyser: Du musst eine weitere Quest verdeckt umdrehen');
    if (QUEST_ALT.some(g => g.can(s, p, r.card))) return null;
    const cost = f.questNoPay ? 0 : questCostOf(s, p, r.card);
    if (!f.questNoPay && r.card.questCost !== undefined && !payOk(p, cost)) return tr('Diese Kosten können gerade nicht bezahlt werden');
    if (withQuestPay(() => getReadyRes(p)) < cost) return tr`Braucht (${cost})`;
    return null;
}
// Anzeige (ui.js): Würde die Belohnung gerade gar nichts bewirken? (Finkle Einhorn ohne Ally mit Kosten ≤ 2 im Friedhof.)
// Abschließen bleibt erlaubt (CR 702.2 verlangt keine Wirkung) – die Quest leuchtet nur nicht. Probe auf einer Kopie: Belohnung
// auflösen, Warteschlange bis zur ersten Frage abarbeiten; keine Frage und kein Unterschied in Zonen/Effekten → bewirkt nichts.
function questRewardIdle(s, pid, r) {
    // Zusatzkosten beim Abschließen (questExtra: "paid this way", Ally zerstören, Karten aufdecken …) bestimmen die Belohnung erst – nicht beurteilen
    const f = FX[r.card.id]; if (f && f.rewardIdle) return !!f.rewardIdle(s, pid);       // eigene Prüfung (An Improper Burial: unter 3 Allies im Friedhof)
    if (!f || !f.reward || f.questExtra) return false;
    const fp = c => JSON.stringify([allPl(c).map(p => { const { stats, aiPlan, ...rest } = p; return rest; }), c.pe, c.delayed, c.waitTrig, c.chain.length, c.queue.length]);
    try {
        const c = cloneState(s), p = getPlayer(c, pid);
        c.humans = [pid];                                                                  // eigene Wahl (auch "may"-Ziele) = es gibt etwas zu tun
        const rc = p.resources.find(x => x.card.uid === r.card.uid) || { ...r, card: { ...r.card } };
        if (!f.questNoPay) payRes(p, questCostOf(c, p, rc.card));                          // wie EK.questPay: erst zahlen, Quest verdeckt (Pride of the Fel Horde)
        rc.faceUp = false;
        c._batch = []; c.queue = []; const before = fp(c);
        f.reward(c, pid, rc); flushBatch(c);
        for (let g = 0; g < 300; g++) {
            if (c.pending || c.gameOver) return false;
            if (!c.queue.length) break;
            execStep(c, c.queue.shift());
        }
        if (c.pending) return false;
        return fp(c) === before;
    } catch (e) { return false; }
}
// Kam'pah (Set illidan): "Opponents can't place quests face up."
function questFaceUpBlocked(s, pid) { return alliesOf(getOpponent(s, pid)).some(a => (a.id === 6159 || a.id === 14133) && active(s, a)); }   // Arisa Sarum (Set worldbreaker)
const QUEST_BLOCK = [];   // (s, pid) => true: Spieler kann keine Quests abschließen (ohne Karte im Spiel)
function blockedQuests(s, pid) { return QUEST_BLOCK.some(f => f(s, pid)) || !!auraAny(s, 'noQuest', pid); }   // Greefer: "Opponents can't complete quests."
// Quests aus anderen Zonen (Set drums): QUEST_ZONES liefert je Spieler [{ c, zone, uid }] – zone 'hand' | 'graveyard' | 'deck' (oberste Karte).
// "As you do, remove them from the game as an additional cost."
const QUEST_ZONES = [];
function questZoneList(s, pid) { const out = []; for (const f of QUEST_ZONES) for (const e of (f(s, pid) || [])) if (e.c && e.c.type === 'Quest' && !out.some(x => x.uid === e.uid)) out.push(e); return out; }
function startQuestZone(s, p, uid) {
    const e = questZoneList(s, p.id).find(x => x.uid === uid); if (!e) return;
    let c = e.c;
    if (e.zone === 'hand') { p.hand.splice(p.hand.indexOf(c), 1); evt(s, 'handLeft', { pid: p.id, uid: c.uid }); }
    else if (e.zone === 'graveyard') p.graveyard.splice(p.graveyard.indexOf(c), 1);
    else if (e.zone === 'deck') { p.deck.pop(); c = makeCardInst(e.c.id, false, p.id); }
    (p.removed = p.removed || []).push(c);
    L(s, tr`📜 ${c.name} wird abgeschlossen und aus dem Spiel entfernt.`, 'log-heal', p.id);
    s.questPrep = { pid: p.id, uid: c.uid, zone: e.zone };
    const f = FX[c.id] || {};
    if (f.questExtra) { f.questExtra(s, p.id, { card: c, faceUp: true, zone: e.zone }); return; }
    EK.questPay(s, {});
}
function startQuest(s, p, resIdx, qpid) {
    const r = questOwnerOf(s, p, { qpid }).resources[resIdx]; const f = FX[r.card.id] || {};
    s.questPrep = { pid: p.id, uid: r.card.uid, owner: qpid && qpid !== p.id ? qpid : undefined };
    if (f.questExtra) { f.questExtra(s, p.id, r); return; }   // ruft danach E:questPay
    EK.questPay(s, {});
}
EK.questAlt = (s, a, v) => { const qp = s.questPrep; if (!qp) return; const p = getPlayer(s, a.pid), qo = qp.owner ? getPlayer(s, qp.owner) : p, r = qo.resources.find(x => x.card.uid === qp.uid);
    const g = v === 'alt' && r && QUEST_ALT.find(x => x.can(s, p, r.card)); if (g) { g.pay(s, p); qp.free = true; } else qp.noAlt = true;
    q(s, { op: 'call', k: 'E:questPay', a: {} }); };
// Fel Geyser (Set Black Temple Raid): "Opposing quests have 'As an additional cost to complete, turn another quest you control face down.'" – (s, pid) => true
const QUEST_TAX = [];
EK.questTax = (s, a, v) => { const l = locate(s, v); if (!l || l.zone !== 'resource' || !l.res.faceUp) { s.questPrep = null; return; } l.res.faceUp = false; L(s, tr`${l.c.name} wird verdeckt umgedreht (Fel Geyser).`, '', l.pid); evt(s, 'resTurnedDown', { pid: l.pid, uid: v }); EK.questPay(s, {}); };
// Event auslösen ("Pay (N) to initiate this event"): bezahlen, verdeckt umdrehen, Wirkung auf die Kette – ohne 'questDone'
function eventPay(s, p, r) {
    if (!payRes(p, r.card.questCost || 0)) { L(s, tr('Nicht genug Ressourcen'), 'log-hit'); return; }
    r.faceUp = false; evt(s, 'resTurnedDown', { pid: p.id, uid: r.card.uid });
    L(s, tr`📜 Event ausgelöst: ${r.card.name}`, 'log-heal', p.id);
    s.chain.push({ kind: 'reward', id: newUid('rw_'), pl: p.id, src: r.card.uid, srcId: r.card.id, srcName: r.card.name, label: tr('Event'), event: true });
    s.win = linkWindow(s, p.id, s.win);
    flushBatch(s);
}
EK.questPay = (s) => {
    const qp = s.questPrep; s.questPrep = null; if (!qp) return;
    const p = getPlayer(s, qp.pid);
    const qo = qp.owner ? getPlayer(s, qp.owner) : p;                                     // Toshe: Quest in gegnerischer Ressourcenreihe
    const r = qo.resources.find(x => x.card.uid === qp.uid) || (qp.zone ? { card: (p.removed || []).find(x => x.uid === qp.uid), faceUp: true, zone: qp.zone } : null);
    if (!r || !r.card) return;
    if (r.card.resEvent) { eventPay(s, p, r); return; }
    if (!qp.taxed && !qp.zone && QUEST_TAX.some(g => g(s, p.id))) {
        const l = p.resources.filter(x => x !== r && x.faceUp && x.card.type === 'Quest'); if (!l.length) { L(s, tr('Fel Geyser: keine weitere offene Quest'), 'log-hit', p.id); return; }
        s.questPrep = { ...qp, taxed: true };
        ask(s, { pid: p.id, prompt: tr('Fel Geyser: Welche weitere Quest verdeckt umdrehen?'), src: 'Fel Geyser', opts: l.map(x => ({ label: x.card.name, v: x.card.uid, ai: 1 })), k: 'E:questTax', a: {} }); return;
    }
    const f = FX[r.card.id] || {};
    const was = p.resources.map(x => x.exhausted);
    const qa = !f.questNoPay && !qp.free && !qp.noAlt && QUEST_ALT.find(g => g.can(s, p, r.card));
    if (qa) { const qc = questCostOf(s, p, r.card), can = withQuestPay(() => getReadyRes(p)) >= qc && payOk(p, qc);
        s.questPrep = { ...qp, taxed: true };
        if (!can) { q(s, { op: 'call', k: 'E:questAlt', a: { pid: p.id }, v: 'alt' }); return; }
        ask(s, { pid: p.id, prompt: tr`${r.card.name}: Wie bezahlen?`, src: r.card.name, opts: [{ label: qa.label, v: 'alt', ai: qc >= 2 ? 3 : 0 }, { label: tr`(${qc}) bezahlen`, v: 'pay', ai: 1 }], k: 'E:questAlt', a: { pid: p.id }, keep: true }); return; }
    const noPay = f.questNoPay || qp.free;                                                // "complete target quest … without paying its cost" (Mark of Cenarius, Set Aspects)
    if (!noPay && !withQuestPay(() => payRes(p, questCostOf(s, p, r.card)))) { L(s, tr('Nicht genug Ressourcen'), 'log-hit'); return; }
    s.questPaid = p.resources.filter((x, i) => x.exhausted && !was[i]).map(x => x.card.uid);   // Chief Researcher Kartos (Set drums)
    if (!noPay) pes(s, p.id, 'questLess').forEach(m => m.used = true);
    r.faceUp = false; evt(s, 'resTurnedDown', { pid: qo.id, uid: r.card.uid });   // Crimson Cranium Crusher (Set scourgewar)
    L(s, tr`📜 ${r.card.name} erfüllt`, "log-heal", p.id);
    statCompleted(s, p.id, r.card.id);
    addPE(s, p.id, { k: 'questDone', id: r.card.id });                                    // Raene's Cleansing
    evt(s, 'questDone', { pid: p.id, uid: r.card.uid, id: r.card.id });                   // Penelope's Rose
    // CR 702.2: Abschließen = Belohnung als Link auf die Kette legen
    s.chain.push({ kind: 'reward', id: newUid('rw_'), pl: p.id, src: r.card.uid, srcId: r.card.id, srcName: r.card.name, label: tr('Belohnung') });
    const ow = s.win;
    s.win = linkWindow(s, p.id, ow);
    flushBatch(s);
};

// ---------------------------------------------------------------- Kampf
const CANT_ATTACK = [];   // (s, c) => true: c kann nicht angreifen (Effekte ohne Karte im Spiel)
const SKIP_DRAW_STEP = [];
function canAttackNow(s, c, p) {
    if (!c || !p || s.gameOver) return false;
    const pid = ctrlOf(s, c); if (pid !== p.id) return false;
    if (c.exhausted) return false;
    if (c.isTotem) return false;
    if (hasTM(s, c, 'cantAttack')) return false;
    if (kwHas(s, c, 'cantAttack')) return false;                                          // Set 2/3: Dauereffekte (Deep Freeze, Cyclone …)
    if (CANT_ATTACK.some(f => f(s, c))) return false;                                       // Set honor
    if (c.type === 'Ally' || c.allyItem9) {                                              // Arcanite Dragonling (Set drums): als Ally auch "seit Zugbeginn unter Kontrolle" (CR 601.2a)
        // Kräfte verloren (Gladiator's Regalia, Hexamorph, Arcane Torrent …) verbietet das Angreifen nicht – nur, wenn der Text es ausdrücklich sagt
        // ("can't attack or protect, loses and can't have powers": Polymorph & Co. = polymorphed, sonst TM/Aura cantAttack oben)
        if (polymorphed(s, c)) return false;
        if (c.cantAttack && active(s, c)) return false;                                                   // Guardian Steelhorn
        if (attachedTo(s, c.uid, 162).length) return false;                               // Interest You in a Pint?
        if (foePids(s, pid).some(i => alliesOf(getPlayer(s, i)).some(a => a.id === 195 && active(s, a)))) return false;           // Lady Jaina
        if (pes(s, null, 'alliesCantAttack').some(m => m.all || m.pid !== pid)) return false; // Battle "Preparations", Chen Stormstout
        const settled = c.joinedTurn !== undefined && c.joinedTurn < turnStartOf(s, pid);
        if (!settled && !hasFerocity(s, c)) return false;
    }
    if (pes(s, null, 'cantAttackAll').some(m => m.pid !== pid)) return false;             // Frost Trap: "opposing heroes and allies can't attack this turn"
    return attackTargets(s, c).length > 0 || sabotageTargets(s, c).length > 0;
}
// RES_TOP_FACEUP: (s, pid) => true: die oberste Deckkarte (Quest/Location) darf offen als Ressource gelegt werden (Brann, Bronzebeard Explorer, Set mists)
const RES_TOP_FACEUP = [];
function resTopFaceUpOk(s, pid) { const p = getPlayer(s, pid), id = p.deck[p.deck.length - 1], c = id && CARDS[id]; return !!c && (c.type === 'Quest' || c.type === 'Location') && RES_TOP_FACEUP.some(f => f(s, pid)); }
const ATTACK_FILTER = [];   // (s, Angreifer, Liste) => Liste
const ATTACK_EXTRA = [];    // (s, Angreifer, pid) => weitere Ziele, die "wie gegnerische Allies" angegriffen werden (Warsong Gulch: Flaggen) – vor den Angriffsbeschränkungen
function attackTargets(s, att) {
    const pid = ctrlOf(s, att);
    let list = foePids(s, pid).flatMap(i => partyOf(getPlayer(s, i))).filter(d => (!hasElusive(s, d) || (FX[att.id] && FX[att.id].attackElusive && active(s, att)) || pes(s, pid, 'huntElusive11').length > 0) && !hasTM(s, d, 'cantBeAttacked'));
    // Gamon: "Any hero or ally can attack this ally. (Including characters you control.)"
    getPlayer(s, pid).allies.forEach(d => { if (d.id === 1209 && active(s, d) && d !== att && !hasElusive(s, d)) list.push(d); });
    if (isAllyLike(att)) friendPids(s, pid).forEach(i => getPlayer(s, i).hero.armors.forEach(d => { if (d.id === 10166) list.push(d); }));   // Piñata (Set honor): "Friendly allies can attack this item as though it were an opposing ally."
    for (const f of ATTACK_EXTRA) list.push(...f(s, att, pid));
    // Dashel Stonefist (Set illidan): "This ally can attack friendly heroes and allies (including other characters you control)."
    if (FX[att.id] && FX[att.id].attackFriendly && active(s, att)) friendPids(s, pid).flatMap(i => partyOf(getPlayer(s, i))).forEach(d => { if (d !== att && !list.includes(d) && !hasElusive(s, d) && !hasTM(s, d, 'cantBeAttacked')) list.push(d); });
    // Set 2/3: einzelne Angriffssperren (Wing Clip, Mind Soothe, Grace of Air ohne Bezahlung ist erlaubt → atkTax)
    list = list.filter(d => !(tms(s, att, 'cantAttackUid').some(m => m.uid === d.uid)) && !auraAny(s, 'atkBlock', att, d) && !(d.limitTags && d.limitTags.Mount));   // CR 302.3: Mounts können nicht angegriffen werden
    { const ao = tms(s, att, 'attackOnlyUid')[0] || ATTACK_ONLY.map(f => f(s, att)).filter(Boolean).map(uid => ({ uid }))[0]; if (ao) { const x = list.filter(d => d.uid === ao.uid); if (x.length) list = x; } }   // Karta Foultongue (Set gladiator)
    // Roguelike-Artefakt (Krieger): Ally mit geliehener Ferocity darf in diesem Zug nur Allies angreifen, keinen Helden
    if (hasTM(s, att, 'noHeroAttack')) list = list.filter(d => d.type !== 'Hero');
    // Mocking Blow: kann nur den Helden des Wirkers angreifen
    const mock = tms(s, att, 'mocked')[0];
    if (mock) { const h = getPlayer(s, mock.by).hero; if (list.includes(h)) list = [h]; }
    // Challenging Shout: "can attack only your hero if able"
    const ch = pes(s, null, 'challenge').find(m => m.pid !== pid);
    if (ch) { const h = getPlayer(s, ch.pid).hero; if (list.includes(h)) list = [h]; }
    // Misdirection: "Opposing allies can attack only that ally this turn if able"
    if (att.type === 'Ally') { const only = auraAny(s, 'attackOnly', att); if (only) { const x = list.filter(d => d.uid === only); if (x.length) list = x; } }
    // Thorn in the Side (angehängt an einen Helden): "Attached hero can attack only your hero if able"
    { const only = auraAny(s, 'attackOnlyAll', att); if (only) { const x = list.filter(d => d.uid === only); if (x.length) list = x; } }
    // Sarmoth: kann nur diesen Ally angreifen, wenn möglich
    const sar = list.filter(d => d.id === 130 && active(s, d));
    if (sar.length) list = sar;
    // Curse of Frenzy (Set 7): "can attack only allies if able"
    if (auraAny(s, 'attackOnlyAllies', att)) { const x = list.filter(d => d.type !== 'Hero'); if (x.length) list = x; }
    for (const f of ATTACK_FILTER) list = f(s, att, list);                               // Raid: "can attack only heroes", Bosse außer Spiel
    return list;
}
// Sabotage (CR 601.2b, Glossar "Sabotage"): Ally mit "Sabotage: [thing]" darf auch ein nicht befreundetes [thing] angreifen
// Verdeckte Ressourcen bleiben verdeckt
// att: sabotierender Charakter (sonst der aus dem laufenden Sabotage-Kampf)
function sabotageLabel(s, c, att) {
    if (c.type === 'Hero') { const a = att || (s.battle && s.battle.sabotage && findCharacter(s, s.battle.att)); const k = a ? sabotageKind(s, a) : null;
        if (k === 'Player') return tr`Spieler ${c.name}`; if (k === 'Graveyard') return tr`Friedhof von ${c.name}`; if (k === 'Hand') return tr`Hand von ${c.name}`; if (k === 'Deck') return tr`Deck von ${c.name}`; if (k === 'Keywords') return tr`Schlüsselwörter von ${c.name}`; }
    const l = locate(s, c.uid); return l && l.zone === 'resource' && !l.res.faceUp ? tr('verdeckte Ressource') : c.name; }
// Sabotierter Spieler eines "sabotages"-Ereignisses: Controller des gewählten Ziels (Mehrspieler: der Held steht für seinen Spieler)
function sabotagedPid(s, d) { const t = findCharacter(s, d.tgt); return (t && ctrlOf(s, t)) || foePids(s, d.apid)[0]; }
// (Set 6: Ability, Attachment, Resource, Quest, Weapon, Armor, Equipment). Ergebnis: Karten (Ressourcen: deren Karte).
// Sabotage-Art eines Charakters: aufgedruckt (FX.sabotage) oder verliehen (SABOTAGE_GRANT, Seer's Signet)
const SABOTAGE_GRANT = [];
function sabotageKind(s, att) { const f = FX[att.id]; if (f && f.sabotage && active(s, att)) return f.sabotage; for (const g of SABOTAGE_GRANT) { const k = g(s, att); if (k) return k; } return null; }
const SABOTAGE_BLOCK = [];   // (s, Angreifer) => true: keine Sabotage möglich
function sabotageTargets(s, att) {
    if (SABOTAGE_BLOCK.some(f => f(s, att))) return [];
    const kind = sabotageKind(s, att); if (!kind) return [];
    // CR 601.2b: nicht befreundet, nicht Elusive; Mehrspieler: Ziele aller gegnerischen Spieler
    return foePids(s, ctrlOf(s, att)).flatMap(i => sabotageTargetsOf(getPlayer(s, i), kind)).filter(d => !hasElusive(s, d));
}
function sabotageTargetsOf(o, kind) {
    const h = o.hero;
    switch (kind) {
        case 'AgmDist': return (o.strand || []).filter(c => c.agmObj === 110);               // A Welcome Distraction (agm.js)
        case 'Player': return [h];                                                         // Set illidan: der Spieler (vertreten durch seinen Helden)
        case 'Graveyard': case 'Hand': case 'Deck': case 'Keywords': return [h];               // Friedhof, Hand, Deck, Schlüsselwörter des Spielers (vertreten durch seinen Helden)
        case 'AbilityOrEquipment': return [...(o.ongoing || []), ...h.weapons, ...h.armors];   // Seer's Signet
        case 'Ability': return [...(o.ongoing || [])];
        case 'Attachment': return (o.ongoing || []).filter(c => c.attachedTo);
        case 'Resource': return o.resources.map(r => r.card);
        case 'Quest': return o.resources.filter(r => r.faceUp && r.card.type === 'Quest').map(r => r.card);
        case 'Ally': return alliesOf(o);                                                    // Abenteuermodus: Defias-Saboteur
        case 'Card': return [h, ...alliesOf(o), ...(o.ongoing || []), ...h.weapons, ...h.armors, ...o.resources.map(r => r.card)].filter((c, i, l) => l.indexOf(c) === i);   // Abenteuermodus: Kobold-Großsaboteur
        case 'Weapon': return [...h.weapons];
        case 'Armor': return h.armors.filter(c => c.type === 'Armor');
        case 'Equipment': return [...h.weapons, ...h.armors];
    }
    return [];
}
function attackTargetError(s, att, def) {
    if (!attackTargets(s, att).includes(def)) {
        if (hasElusive(s, def)) return tr('Elusive – kann nicht angegriffen werden');
        return tr('Kein gültiges Angriffsziel');
    }
    return null;
}
// "can attack only <X> if able" als Dauereffekt: (s, Angreifer) => uid oder null (Triton, Set scourgewar)
const ATTACK_ONLY = [];
// Mocking Blow: "This turn, that character must attack if able" (auch Lynda Steele, One-Thousand-Battles, Challenging Shout)
function mustAttack(s, pid) {
    const p = getPlayer(s, pid);
    const ch = pes(s, null, 'challenge').some(m => m.pid !== pid);
    return partyOf(p).filter(c => (hasTM(s, c, 'mocked') || hasTM(s, c, 'mustAttack') || ch || auraAny(s, 'mustAttack', c)) && canAttackNow(s, c, p) && attackFree(s, c));   // Curse of Frenzy, Bolvar (Set 7)
}
// CR 600.3: "can't attack unless its controller [pays a cost]" + "must attack if able" – ohne Bezahlung kann der Charakter nicht
// angreifen und muss es deshalb auch nicht (Winter's Grasp, Grace of Air Totem, Frostweaver Dakar'sith). Erzwungen ist der
// Angriff nur, wenn er ein Ziel ohne Zusatzkosten hat – sonst konnte der Zug nicht enden (die CPU hing, ohne Ressourcen endlos).
function attackFree(s, c) {
    if (ATTACK_EXHAUST.some(f => (f(s, c) || 0) > 0) || attackGyNeed(s, c) > 0) return false;
    return attackTargets(s, c).some(d => !winterCost(s, c, d));
}
function isAttackTargetLegal(att, def) { return !!att && !!def && !attackTargetError(G, att, def); }
function winterCost(s, att, def) {
    let n = auraSum(s, 'atkTax', att, def);                                               // Grace of Air Totem (Set 2/3)
    if (att.type !== 'Ally') return n;
    const dpid = ctrlOf(s, def);
    return n + (getPlayer(s, dpid).ongoing || []).filter(o => o.id === 60 && !o.attachedTo).length;   // Winter's Grasp: (1) pro Angreifer
}
// CR 601: Ein Angriff wird vorgeschlagen – der Vorschlag kommt als Effekt auf die Kette.
// Zusätzliche Angriffskosten durch Erschöpfen (Frostweaver Dakar'sith, Set icecrown): (s, Angreifer) => Anzahl
const ATTACK_EXHAUST = [];
function attackExhaustCands(s, p, att) { return [...cardsInPlayOf(s, p).filter(c => c.uid !== att.uid && !c.exhausted && !cantExhaust(s, c)).map(c => c.uid), ...p.resources.filter(r => !r.exhausted).map(r => r.card.uid)]; }
// Zusätzliche Angriffskosten "remove N cards in a graveyard from the game" (Hungry Ghoul, Set 94): (s, Angreifer) => N
const ATTACK_GY = [];
function attackGyNeed(s, att) { return ATTACK_GY.reduce((n, f) => n + (f(s, att) || 0), 0); }
// Bezahlbar? Nur bei der Ansage prüfen (validateAction, pushAttackActions) – beim Auflösen (CR 601.3) sind die Karten schon entfernt
const ATTACK_PAY_OK = [];   // (s, Angreifer) => false: Zusatzkosten jetzt nicht bezahlbar (Frostweaver Dakar'sith, cardfx14.js)
function attackGyOk(s, c) { if (ATTACK_PAY_OK.some(f => !f(s, c))) return false; if (!ATTACK_GY.length) return true; const gn = attackGyNeed(s, c); return !gn || attackGyCands(s).length >= gn; }
function attackGyCands(s) { return allPl(s).filter(o => !gyLocked(s, o.id)).flatMap(o => o.graveyard.map(c => c.uid)); }
EK.atkGy = (s, a, list) => { if ((list || []).length < a.n) return; const p = getPlayer(s, a.pid);
    const cs = list.map(u => (locate(s, u) || {}).c).filter(Boolean); list.forEach(u => gyRemove(s, u));
    cs.forEach(c => fxReveal(s, c.owner || a.pid, [c], 'Hungry Ghoul', 'removed'));
    L(s, tr`${cs.map(c => c.name).join(', ')} aus dem Spiel entfernt.`, '', a.pid);
    const att = findCharacter(s, a.a.attackerUid), def = findCharacter(s, a.a.defenderUid); if (att && def) startAttack(s, p, a.a); };
EK.multiDef = (s, a) => {
    const att = findCharacter(s, a.a.attackerUid), p = getPlayer(s, a.pid); if (!att) return;
    const used = [a.a.defenderUid, ...a.picked], left = attackTargets(s, att).filter(d => !used.includes(d.uid));
    if (a.picked.length >= a.n || !left.length) { startAttack(s, p, { ...a.a, defs: a.picked }); return; }
    const opts = left.map(d => ({ label: targetLabel(s, d.uid, a.pid), v: d.uid, ai: aiMultiDefValue(s, att, d) }));
    opts.push({ label: a.picked.length ? tr('Fertig') : tr('Kein weiteres Ziel'), v: '__done', ai: 0 });
    ask(s, { pid: a.pid, prompt: tr`${att.name}: Weiteren Verteidiger wählen?`, src: att.name, opts, k: 'E:multiDefAdd', a });
};
EK.multiDefAdd = (s, a, v) => { if (v === '__done' || !v) { startAttack(s, getPlayer(s, a.pid), { ...a.a, defs: a.picked }); return; } q(s, { op: 'call', k: 'E:multiDef', a: { ...a, picked: [...a.picked, v] } }); };
// KI: lohnt ein weiterer Verteidiger? Schaden/Tötung am Ziel gegen den Rückschlag auf den Angreifer
function aiMultiDefValue(s, att, d) {
    const a = atkOf(s, att, { attacking: true, target: d }), back = hasLongRange(s, att) ? 0 : atkOf(s, d, { defending: true });
    const kill = d.type !== 'Hero' && a >= hpOf(s, d) - (d.damage || 0);
    return (d.type === 'Hero' ? a * 0.6 : kill ? 2 + (d.cost || 0) * 0.5 : a * 0.2) - back * 0.4;
}
const ATTACK_RANDOM = [];   // (s, Angreifer) => true: greift zufällig an (Smoke Bomb, cardfx21.js)
function startAttack(s, p, a) {
    const att0 = findCharacter(s, a.attackerUid), ex = att0 ? ATTACK_EXHAUST.reduce((n, f) => n + (f(s, att0) || 0), 0) : 0;
    if (ex > 0 && !a.exPaid) { pickN(s, p.id, tr`${att0.name}: ${ex} andere eigene Karten erschöpfen, um anzugreifen`, 'Frostweaver Dakar\x27sith', attackExhaustCands(s, p, att0), ex, 'E:atkExhaust14', { pid: p.id, a: { ...a, exPaid: true }, n: ex }); flushBatch(s); return; }
    const gn = att0 && !a.gyPaid ? attackGyNeed(s, att0) : 0;
    if (gn > 0) { pickN(s, p.id, tr`${att0.name}: ${gn} Karten in Friedhöfen aus dem Spiel entfernen, um anzugreifen`, att0.name, attackGyCands(s), gn, 'E:atkGy', { pid: p.id, a: { ...a, gyPaid: true }, n: gn }); flushBatch(s); return; }
    const att = findCharacter(s, a.attackerUid); let def = findCharacter(s, a.defenderUid);
    // Sava'gin the Reckless (Set worldbreaker): "This ally attacks opposing heroes and allies at random." – Verteidiger zufällig unter den möglichen
    if (att && !a.multiDone && ((FX[att.id] && FX[att.id].randomAttack) || hasTM(s, att, 'randomAtk19') || ATTACK_RANDOM.some(f => f(s, att))) && !a.sabotage) { const l = attackTargets(s, att); if (l.length) { def = l[Math.floor(Math.random() * l.length)]; L(s, tr`🎲 ${att.name} greift zufällig ${def.name} an.`, '', p.id); } }
    // Mehrere Verteidiger: weitere Ziele wählen (bis zu multiAtk − 1, auch keines)
    if (att && def && !a.sabotage && !a.multiDone && multiAtkOf(s, att) > 1 && attackTargets(s, att).some(d => d.uid !== def.uid)) {
        q(s, { op: 'call', k: 'E:multiDef', a: { pid: p.id, a: { ...a, defenderUid: def.uid, multiDone: true }, picked: [], n: multiAtkOf(s, att) - 1 } }); flushBatch(s); return; }
    const defs2 = (a.defs || []).map(u => findCharacter(s, u)).filter(d => d && d.uid !== def.uid);
    const wc = [def, ...defs2].reduce((n, d) => n + winterCost(s, att, d), 0); if (wc) payRes(p, wc);
    s.chain.push({ kind: 'proposal', id: newUid('pr_'), pl: p.id, att: att.uid, def: def.uid, label: tr('Angriff'), sabotage: !!a.sabotage, ...(defs2.length ? { defs: defs2.map(d => d.uid) } : {}) });
    evt(s, 'proposes', { att: att.uid, def: def.uid, apid: p.id, item: s.chain[s.chain.length - 1].id });   // Battle Tactics (Set drums)
    s.lastAttack = { att: att.uid, def: def.uid, t: Date.now() };
    const ow = s.win;
    s.win = linkWindow(s, p.id, ow);
    flushBatch(s);
}
// CR 601.3: Beim Auflösen wird die Legalität erneut geprüft, dann beginnt der Kampfschritt.
// Ziel "attacking …" / "attacker": auch der angekündigte Angreifer, solange sein Angriff auf der Kette liegt.
// Bewusste Vereinfachung auf Wunsch des Nutzers (abweichend von CR 602.1: angreifend erst im Kampfschritt) – so geht
// Brainwash u. a. schon im ersten Fenster nach der Ansage, statt erst nach einem Pass. Wird der Angreifer dabei z. B.
// übernommen oder zerstört, ist der Angriff beim Auflösen nicht mehr rechtmäßig (CR 601.2f/601.3).
function isAttackerNow(s, c) {
    if (!c) return false;
    if (s.battle) return s.battle.att === c.uid;
    return (s.chain || []).some(x => x.kind === 'proposal' && x.att === c.uid && !x.removed);
}
function resolveProposal(s, it) {
    const att = findCharacter(s, it.att), def = findCharacter(s, it.def);
    const p = getPlayer(s, it.pl);
    // CR 601.3: Rechtmäßigkeit beim Auflösen neu prüfen – auch "can't attack" (Lt. Commander Dudefella, Frost Nova …)
    const zoneOk = z => isInPlayZone(z) || (it.sabotage && z === 'resource');            // Sabotage: auch Ressourcen/Quests
    const attOk = att && canAttackNow(s, att, p) && isInPlayZone((locate(s, att.uid) || {}).zone);
    const defOk = d => !!d && (it.sabotage ? sabotageTargets(s, att).some(x => x.uid === d.uid) : attackTargets(s, att).includes(d)) && zoneOk((locate(s, d.uid) || {}).zone);
    // Mehrere Verteidiger: nicht mehr rechtmäßige fallen weg (wie aus dem Kampf entfernt, CR 602.4); bleibt keiner, ist der Angriff unterbrochen
    const all = attOk ? [def, ...(it.defs || []).map(u => findCharacter(s, u))].filter(defOk) : [];
    if (!all.length || it.removed) { L(s, tr`✖ Angriff ${att ? att.name : '?'} → ${def ? def.name : '?'} wurde unterbrochen.`, "log-hit"); return; }
    if (s.win) closeWindow(s);
    const d0 = all[0];
    s.battle = { id: newUid('b_'), att: att.uid, def: d0.uid, orig: d0.uid, apid: p.id, dpid: ctrlOf(s, d0), step: 'start', strikeA: null, strikeD: null, longRange: false, sabotage: !!it.sabotage };
    if (all.length > 1) { s.battle.defs = all.map((d, i) => ({ id: i, def: d.uid, orig: d.uid, dpid: ctrlOf(s, d) })); s.battle.fi = 0; s.battle.pDone = []; s.battle.sDone = []; }
}
function battleValid(s) {
    const b = s.battle; if (!b) return false;
    if (b.defs) {   // Mehrere Verteidiger: wer das Spiel verlässt oder den Besitzer wechselt, ist aus dem Kampf entfernt (CR 602.4)
        defSave(b);
        const keep = b.defs.filter(d => { const l = locate(s, d.def); return l && isInPlayZone(l.zone) && l.pid === d.dpid; });
        if (keep.length && keep.length < b.defs.length) { const cur = b.defs[b.fi].id; b.defs = keep; const i = keep.findIndex(d => d.id === cur); defLoad(b, i >= 0 ? i : 0); }
    }
    const a = locate(s, b.att), d = locate(s, b.def);
    if (!a || !d || !isInPlayZone(a.zone) || !(isInPlayZone(d.zone) || (b.sabotage && d.zone === 'resource'))) { endBattle(s, tr('Kampfteilnehmer fehlt')); return false; }
    if (a.pid !== b.apid || d.pid !== b.dpid) { endBattle(s, tr('Kontrollwechsel')); return false; }
    return true;
}
function endBattle(s, why) {
    if (!s.battle) return;
    const b = s.battle;
    s.battle = null;
    evt(s, 'combatEnd', { att: b.att, def: b.def, apid: b.apid, dpid: b.dpid, id: b.id, ...(b.defs ? { defs: b.defs.map((d, i) => i === b.fi ? b.def : d.def) } : {}) });   // "at the end of this combat" (Set 2/3)
}
// CR 602: start (Angreifer erschöpft, angreifender Held schlägt zu) → Angriffsfenster → Protect Point →
// Verteidigung (verteidigender Held schlägt zu) → Verteidigungsfenster → Abschluss (Kampfschaden)
function battleStep(s, step) {
    const b = s.battle; if (!b) return;
    if (!battleValid(s)) return;
    if (step === 'start') {
        const att = findCharacter(s, b.att), def = findCharacter(s, b.def);
        exhaustPaid(s, att);                                                               // Steuer (Wyvern Sting) ist beim Angreifen über atkTax bezahlt
        att.attackedTurn = s.turn;
        defUids(s).forEach(u => addTM(att, { k: 'attacked', def: u, turn: s.turn }));      // Revenge, Relics of Wakening (Set 2)
        L(s, tr`⚔ ${att.name} → ${b.sabotage ? sabotageLabel(s, def) : defUids(s).map(u => nameOf(s, u)).join(', ')}`, "log-combat", b.apid);
        s.lastAttack = { att: att.uid, def: def.uid, t: Date.now() };
        msSample(s);
        evt(s, 'attacks', { att: att.uid, def: def.uid, apid: b.apid, first: !(att.attackCount && att.attackCount.turn === s.turn) });
        att.attackCount = { turn: s.turn, n: (att.attackCount && att.attackCount.turn === s.turn ? att.attackCount.n : 0) + 1 };
        b.step = 'strikeA';
        askStrike(s, 'A');
        flushBatch(s);
        return;
    }
    if (step === 'win1') { b.step = 'protect'; s.win = { prio: s.activePlayer, passes: 0, reason: 'combat' }; return; }
    if (step === 'protect') { b.step = 'protecting'; if (b.defs) { defFocusId(s, b.defs[0].id); b.pDone.push(b.defs[0].id); } askProtect(s); return; }
    if (step === 'protecting' || step === 'strikeA' || step === 'strikeD') return;     // wartet auf Entscheidung
    if (step === 'defend') {
        if (b.defs) {
            // Protect Point je Verteidiger (CR 602.2b); ohne mögliche Beschützer gleich weiter (sonst hielte der Hänger-Schutz den Kampf an)
            for (let nx; (nx = b.defs.find(d => !b.pDone.includes(d.id)));) { defFocusId(s, nx.id); b.pDone.push(nx.id); b.protAsk = 0; b.step = 'protecting'; askProtect(s); if (b.step !== 'defend') return; }
            b.defs.slice().forEach(d => { defFocusId(s, d.id); evt(s, 'defends', { def: b.def, dpid: b.dpid, att: b.att }); });
            defFocusId(s, b.defs[0].id); b.sDone.push(b.defs[0].id);
        } else
        evt(s, 'defends', { def: b.def, dpid: b.dpid, att: b.att });
        b.step = 'strikeD';
        askStrike(s, 'D');
        flushBatch(s);
        return;
    }
    if (step === 'win2' && b.defs) for (let nx; (nx = b.defs.find(d => !b.sDone.includes(d.id)));) { defFocusId(s, nx.id); b.sDone.push(nx.id); b.step = 'strikeD'; askStrike(s, 'D'); flushBatch(s); if (b.step !== 'win2') return; }
    if (step === 'win2') { b.step = 'damage'; s.win = { prio: s.activePlayer, passes: 0, reason: 'combat' }; return; }
    if (step === 'damage') { combatDamage(s); return; }
    if (step === 'done') { endBattle(s); return; }
}
// Weitere Schutz-Erlaubnisse ohne Karte im Spiel: (s, Beschützer, Verteidiger) => true
const PROTECT_FOR = [];
function protectorsFor(s) {
    const b = s.battle; const att = findCharacter(s, b.att), def = findCharacter(s, b.def);
    const dp = getPlayer(s, b.dpid);
    if (def && def.agmObj) return [];                                                      // Raid Boss / A Welcome Distraction gehören keinem Spieler – niemand schützt sie
    const stealthAtt = hasStealth(s, att);                                                 // 602.2a Stealth (Thief Catcher Norun, Set illidan: "can also protect against attackers with Stealth")
    if (alliesOf(getPlayer(s, b.apid)).some(a => a.id === 187 && active(s, a))) return [];// Hannah the Unstoppable
    if (auraAny(s, 'noProtect', att)) return [];                                           // Set 2/3
    if (att && hasTM(s, att, 'noProtectAtt')) return [];                                    // "can't be protected against this turn" (Naxxramas: Assembled Masses)
    if (pes(s, b.apid, 'noProtectOpp').length) return [];                                 // Retainer Kai (Set illidan): "opposing heroes and allies can't protect this turn"
    return (s.pids ? foePids(s, b.apid).flatMap(i => partyOf(getPlayer(s, i))) : partyOf(dp)).filter(c => {
        if (c.exhausted) return false;
        if (stealthAtt && !(FX[c.id] && FX[c.id].protectStealth && active(s, c))) return false;
        if (c.uid === def.uid && !(c.id === 2148 && active(s, c) && hasProtector(s, c))) return false; // Ubel Sternbrow: "can protect himself"
        if (b.defs && c.uid !== def.uid && isDefUid(s, c.uid)) return false;                // CR 602.2b: "A proposed defender can't protect … another proposed defender"
        if (hasTM(s, c, 'cantProtect') || kwHas(s, c, 'cantProtect')) return false;
        if (!active(s, c) && !c.fd) return false;
        if (EXHAUST_TAX.length) { const tx = exhaustTax(s, c); if (tx && getReadyRes(getPlayer(s, ctrlOf(s, c))) < tx) return false; }   // Wyvern Sting: Schützen erschöpft → (2) zahlen
        if (hasProtector(s, c)) return true;
        if (c.id === 42 && def.type === 'Hero') return true;                               // Old Bones: kann den Helden schützen
        if (FX[c.id] && FX[c.id].canProtect && FX[c.id].canProtect(s, c, def)) return true;      // Durae Crystalshield (Set 6): "can protect friendly allies"
        if (auraAny(s, 'protectFor', c, def)) return true;                                    // Yellowspine (Set 6): "Other allies you control can protect this ally"
        if (PROTECT_FOR.some(f => f(s, c, def))) return true;                                // Master's Call (Set scourgewar): "Pets you control can protect your hero"
        if (kwHas(s, att, 'conspicuous')) return true;                                 // Conspicuous (Set drums): jeder gegnerische Held oder Ally darf schützen
        return false;
    });
}
function askProtect(s) {
    const b = s.battle;
    const prots = protectorsFor(s);
    if ((findCharacter(s, b.def) || {}).type === 'Item') { b.step = 'defend'; return; }   // Piñata: kein Schutz
    if (!prots.length) { b.step = 'defend'; return; }
    const att = findCharacter(s, b.att), def = findCharacter(s, b.def);
    // Mehrspieler: die Spieler nacheinander (Zugreihenfolge, CR 101.3), jeder nur mit eigenen Charakteren
    const askers = s.pids ? turnOrder(s).filter(i => prots.some(c => ctrlOf(s, c) === i)) : [b.dpid];
    const who = askers[b.protAsk || 0]; if (who === undefined) { b.step = 'defend'; return; }
    const opts = prots.filter(c => !s.pids || ctrlOf(s, c) === who).map(c => ({ label: EXHAUST_TAX.length && exhaustTax(s, c) ? tr`${c.name} schützt (zahle ${exhaustTax(s, c)})` : tr`${c.name} schützt`, v: c.uid, ai: aiProtectValue(s, c, att, def) }));
    // Raid/Dungeon: hat ein später gefragter CPU-Mitspieler den besseren Protector, lässt die CPU ihm den Vortritt (sonst schützte der
    // Erste in Zugreihenfolge, auch wenn sein Ally dabei starb und der Ally des Nächsten überlebt hätte)
    if (s.pids && !isHuman(s, who) && !aiOld(who, 'teamhelp')) {
        const later = askers.slice((b.protAsk || 0) + 1).filter(i => !isHuman(s, i));
        const bl = Math.max(-Infinity, ...prots.filter(c => later.includes(ctrlOf(s, c))).map(c => aiProtectValue(s, c, att, def)));
        if (bl > 0 && bl > Math.max(...opts.map(o => o.ai))) opts.forEach(o => { o.ai = Math.min(o.ai, -0.01); });
    }
    opts.push({ label: tr('Durchlassen'), v: '__none', ai: 0 });
    ask(s, { pid: who, prompt: tr`${att.name} greift ${def.name} an. Mit einem Protector blocken?`, src: 'Protector', opts, k: 'E:protectDo', a: {}, keep: true, protect: true });
    flushBatch(s);
}
EK.protectDo = (s, a, v) => {
    const b = s.battle; if (!b) return;
    if (v !== '__none') {
        const pr = findCharacter(s, v);
        if (pr && !pr.exhausted) {
            const tx = EXHAUST_TAX.length ? exhaustTax(s, pr) : 0;
            if (tx) { payRes(getPlayer(s, ctrlOf(s, pr)), tx); L(s, tr`${pr.name}: (${tx}) bezahlt, um zu erschöpfen.`, '', ctrlOf(s, pr)); }
            exhaustPaid(s, pr);
            b.protectedFrom = b.def; b.def = pr.uid; b.protectedBy = pr.uid; b.protecting = pr.uid; b.sabotage = false;
            if (s.pids) b.dpid = ctrlOf(s, pr);                                                   // Mehrspieler: ein Mitspieler schützt – er ist nun der verteidigende Spieler   // CR 602.2c: Beschützen beendet die Sabotage
            L(s, tr`🛡 ${pr.name} schützt`, "log-combat", ctrlOf(s, pr));
            s.lastProtect = { uid: pr.uid, att: b.att, t: Date.now() };
            evt(s, 'protects', { uid: pr.uid, pid: ctrlOf(s, pr) });
        }
    } else if (s.pids) { b.protAsk = (b.protAsk || 0) + 1; askProtect(s); return; }   // nächster Spieler am Protect Point
    b.step = 'defend';
};
const STRIKE_ALT = [];   // (s, pid, Waffe) => Karte, die statt der Strike-Kosten erschöpft wird, oder null
function strikeAltFor(s, pid, w) { for (const f of STRIKE_ALT) { const c = f(s, pid, w); if (c) return c; } return null; }
function sextupleWield(s, pid) { const h = getPlayer(s, pid).hero; return h.id === 6022 && active(s, h); }   // Mother Misery (Set illidan): Sextuple Wield auf beiden Seiten
function strikeOptions(s, pid, by) {   // by: kämpfender Verbündeter (darf auch mit der Waffe zuschlagen, die er selbst trägt)
    const p = getPlayer(s, pid);
    if (cantStrike(s, pid)) return [];
    return p.hero.weapons.filter(w => (!w.wearer || (!!by && w.wearer === by.uid)) && !w.exhausted && !cantExhaust(s, w) && !(fx(w).noStrike && fx(w).noStrike(s, pid, w)) && ((getReadyRes(p) >= strikeCost(s, p, w) && payOk(p, strikeCost(s, p, w))) || strikeAltFor(s, pid, w)));   // FX.noStrike: Blacksoul Polearm
}
// KI: Schlag vergeudet – der Kampfgegner verhindert den ganzen Kampfschaden des Helden (L34: Mother Misery schlug mit drei Waffen für 11
// in Sardok zurück, Physical Resistance verhinderte alles; die Ressource fehlte danach). Die Schadensart legt die erste Waffe fest
// (combatPacket). Geprüft wird in einer Kopie, weil manche Verhinderungen Zähler verbrauchen (cardfx2/7/10). Waffen mit eigener
// Wirkung beim Zuschlagen ("When you strike …", Truesilver Champion) zählen nie als vergeudet. Ebenso: Verteidiger gegen Long-Range.
function aiStrikeWasted(s, side, w) {
    const b = s.battle; if (!b || !w || aiOld(side === 'A' ? b.apid : b.dpid, 'strikeprev')) return false;
    if (w.id === 337 || /\bwhen(ever)? you strike\b/i.test((CARDS[w.id] || {}).text || '')) return false;
    const me = findCharacter(s, side === 'A' ? b.att : b.def), foe = findCharacter(s, side === 'A' ? b.def : b.att);
    if (!me || !foe || me.type !== 'Hero') return false;
    if (side === 'D' && ((b.longRange && !auraAny(s, 'kwLose', foe, 'longRange')) || hasLongRange(s, foe))) return true;   // CR Glossar Long-Range: Verteidiger machen keinen Kampfschaden
    const fw = findCharacter(s, side === 'A' ? b.strikeA : b.strikeD) || w;
    const o = { combat: true, dt: auraAny(s, 'wdt', fw) || fw.dmgType || (fw.slot === 'Ranged' ? 'Ranged' : 'Melee'), weapon: fw.uid, weapons: [fw.uid] };
    const sp = ctrlOf(s, me);
    // unverhinderbar (wie dealDamage): Lionheart Helm, Annihilator / Hammer of the Naaru, Dousing the Flames, Surprise Attacks …
    if (wornN(s, me, 297) > 0 || hasTM(s, me, 'unprevOut') || fw.id === 312 || fw.id === 6226 || auraAny(s, 'unprev', me, foe, o)) return false;
    if (isInvincible(s, foe) || hasTM(s, me, 'noCombatDmgOut') || hasTM(s, foe, 'noCombatDmgIn') || tms(s, me, 'noCombatDmgTo').some(m => m.uid === foe.uid)
        || hasTM(s, me, 'noDmgOut') || tms(s, foe, 'noDtIn').some(m => dtHas(o, m.dt)) || hasTM(s, foe, 'preventAll')
        || attachedTo(s, me.uid, 63).length || attachedTo(s, foe.uid, 63).length) return true;
    const c = cloneState(s), big = 999, t = findCharacter(c, foe.uid), src = findCharacter(c, me.uid);
    return auraSum(c, 'prevent', t, src, o, big) >= big;
}
// Schlag mit Waffen: nur der Held, nur genau jetzt (602.1 / 602.3)
const ALLY_STRIKE = [];   // (s, Ally im Kampf, pid) => [Waffen-uid]: "You can strike with … while an ally … is attacking or defending"
function askStrike(s, side) {
    const b = s.battle;
    const charUid = side === 'A' ? b.att : b.def;
    const pid = side === 'A' ? b.apid : b.dpid;
    const c = findCharacter(s, charUid);
    const next = side === 'A' ? 'win1' : 'win2';
    // Zuschlagen, während ein eigener Ally kämpft (Vengeful Gladiator's Cleaver, Bronthea the Resolute): ALLY_STRIKE liefert die erlaubten Waffen
    const allyW = c && c.type !== 'Hero' ? [...ALLY_STRIKE.flatMap(f => f(s, c, pid) || []), ...(s.advWear ? getPlayer(s, pid).hero.weapons.filter(w => w.wearer === c.uid).map(w => w.uid) : [])] : null;
    if (!c || (c.type !== 'Hero' && !(allyW && allyW.length))) { b.step = next; return; }
    const ws = strikeOptions(s, pid, c.type === 'Hero' ? null : c).filter(w => !allyW || allyW.includes(w.uid));
    if (!ws.length) { b.step = next; return; }
    const p = getPlayer(s, pid);
    const ctx = side === 'A' ? { attacking: true, target: findCharacter(s, b.def) } : { defending: true };
    // KI: Ein teurer Schlag im eigenen Zug (weniger ATK als Kosten), der eine jetzt bezahlbare Handkarte unbezahlbar macht, lohnt nur,
    // wenn erst er den Verteidiger zerstört bzw. den Helden besiegt (Detail-Log: Hypnotic Blade +1 ATK für 5 – danach blieb Psychic
    // Scream liegen; Netherbreath Spellblade, Blade of Wizardry …). Verteidigen (Gegnerzug) und günstige Schläge bleiben wie bisher.
    const aiStrike = w => {
        if (aiStrikeWasted(s, side, w)) return -1;
        const watk = weaponAtk(s, w, ctx), cost = strikeCost(s, p, w), base = 10 + watk - cost * 0.5;
        if (side !== 'A' || watk >= cost || aiOld(pid, 'strikecost')) return base;
        const t = ctx.target, own = atkOf(s, c, ctx), left = t ? hpOf(s, t) - (t.damage || 0) : Infinity;
        if (own < left && own + watk >= left) return base;
        const rdy = getReadyRes(p), blocks = p.hand.some(h => !isQuestish(h) && h.type !== 'Location' && (h.cost || 0) <= rdy && (h.cost || 0) > rdy - cost);
        return blocks ? watk - cost : base;
    };
    const opts = ws.map(w => ({ label: tr`Schlag mit ${w.name} (+${weaponAtk(s, w, ctx)} ATK, Kosten ${strikeCost(s, p, w)})`, v: w.uid, ai: aiStrike(w) }));
    ws.forEach(w => { const alt = strikeAltFor(s, pid, w); if (alt) opts.push({ label: tr`Schlag mit ${w.name} (${alt.name} erschöpfen statt bezahlen)`, v: 'alt:' + w.uid, ai: 10 + weaponAtk(s, w, ctx) }); });
    opts.push({ label: tr('Ohne Waffe'), v: '__none', ai: 0 });
    ask(s, { pid, prompt: side === 'A' ? tr`Mit einer Waffe zuschlagen?` : tr`${c.name} verteidigt: Mit einer Waffe zurückschlagen?`, src: 'Waffenschlag', opts, k: 'E:strikeDo', a: { side }, keep: true });
    flushBatch(s);
}
EK.strikeDo = (s, a, v) => {
    let altC = null; if (typeof v === 'string' && v.startsWith('alt:')) { v = v.slice(4); const w0 = findCharacter(s, v); altC = w0 && strikeAltFor(s, a.side === 'A' ? s.battle.apid : s.battle.dpid, w0); if (!altC) return; }
    const b = s.battle; if (!b) return;
    const pid = a.side === 'A' ? b.apid : b.dpid; const p = getPlayer(s, pid);
    if (v !== '__none') {
        const w = findCharacter(s, v);
        if (w && !w.exhausted && (altC ? (exhaust(s, altC), true) : payRes(p, strikeCost(s, p, w)))) {
            exhaust(s, w);
            if (w.slot === 'Melee') pes(s, pid, 'gorebelly').forEach(m => m.used = true);
            pes(s, pid, 'nextStrikeLess').forEach(m => { if (!m.used && (!m.slot || m.slot === w.slot)) m.used = true; });   // Feera Quickshot, Bonefist Gauntlets (Set gladiator/honor)
            tms(s, w, 'twig').forEach(m => m.used = true);
            tms(s, w, 'strikeLess').forEach(m => m.used = true);
            const first = a.side === 'A' ? b.strikeA : b.strikeD;
            if (first && (a.side === 'A' ? b.strikeA2 : b.strikeD2)) ((b.strikeMore = b.strikeMore || { A: [], D: [] })[a.side]).push(w.uid);   // Sextuple Wield: weitere Schläge
            else if (first) { if (a.side === 'A') b.strikeA2 = w.uid; else b.strikeD2 = w.uid; }   // Dual Wield: zweiter Schlag
            else if (a.side === 'A') b.strikeA = w.uid; else b.strikeD = w.uid;
            L(s, tr`🗡 ${w.name}`, "log-combat", p.id);
            evt(s, 'strike', { pid, weapon: w.uid, side: a.side });
            if (w.id === 311 || w.id === 319 || w.ranged8029 || (FX[w.id] && FX[w.id].strikeLR && (typeof FX[w.id].strikeLR !== 'function' || FX[w.id].strikeLR(s, w)) && active(s, w)) || (weaponPrintedLR(w) && active(s, w))) { if (a.side === 'A') b.longRange = true; }   // Set drums: "When you strike with this weapon, your hero has Long-Range this combat"  // Long-Range
            if (w.id === 337) addTM((w.wearer && findCharacter(s, w.wearer)) || p.hero, { k: 'shield', v: 3, turn: s.turn, combat: b.id }); // Truesilver Champion
            // Bear Form / Cat Form: "Destroy this card when you strike with a weapon"
            if (!formKept(s, pid)) (p.ongoing || []).filter(o => (CARDS[o.id].bearForm || CARDS[o.id].catForm) && !o.attachedTo).forEach(o => asTrigger(s, o, pid, () => trig(s, { k: 'destroyOngoing', a: { uid: o.uid } })));
            // Dual Wield (406.2): mit einer zweiten Nahkampfwaffe zuschlagen
            const infW = w.slot === 'Melee' && !w.twoHanded && infiniteWield(s, pid) && !sextupleWield(s, pid);   // Infinite Wield (CR 406.5): nur Einhandwaffen
            if (!w.wearer && ((!first && ((w.slot === 'Melee' && hasDualWield(s, pid)) || (w.slot === 'Ranged' && hasRangedDualWield(s, pid)))) || (w.slot === 'Melee' && sextupleWield(s, pid)) || infW)) {
                const more = strikeOptions(s, pid).filter(x => x.slot === w.slot && x.uid !== w.uid && (!infW || !x.twoHanded) && ![b.strikeA, b.strikeA2, b.strikeD, b.strikeD2, ...((b.strikeMore || {}).A || []), ...((b.strikeMore || {}).D || [])].includes(x.uid));
                if (more.length) {
                    const ctx = a.side === 'A' ? { attacking: true, target: findCharacter(s, b.def) } : { defending: true };
                    const opts = more.map(x => ({ label: tr`Zweiter Schlag mit ${x.name} (+${weaponAtk(s, x, ctx)} ATK, Kosten ${strikeCost(s, p, x)})`, v: x.uid, ai: aiStrikeWasted(s, a.side, x) ? -1 : 10 + weaponAtk(s, x, ctx) - strikeCost(s, p, x) * 0.5 }));
                    opts.push({ label: tr('Kein zweiter Schlag'), v: '__none', ai: 0 });
                    ask(s, { pid, prompt: tr('Dual Wield: Mit einer zweiten Nahkampfwaffe zuschlagen?'), src: 'Dual Wield', opts, k: 'E:strikeDo', a, keep: true });
                    return;
                }
            }
        }
    }
    b.step = a.side === 'A' ? 'win1' : 'win2';
};
// Gedrucktes Schlüsselwort Long-Range auf Waffen: "When you strike with this weapon on your turn, defenders deal no combat damage to the attacker."
// (Glossar Long-Range; z. B. Breathstone-Infused Longbow, Kickback 5000, Mandokir's Tribute mit Druckfehler "Longe-Range"). Nicht: "your hero has Long-Range …".
const LR_WEAPON = {};
function weaponPrintedLR(w) { const c = CARDS[w.id]; if (!c) return false; if (LR_WEAPON[w.id] === undefined) LR_WEAPON[w.id] = /(^|[.)>]\s*)Longe?-Range(?! this)/.test(c.text || ''); return LR_WEAPON[w.id]; }
function titanGrip(s, pid) { return unattachedOngoing(getPlayer(s, pid), 5124).length > 0 || !!auraAny(s, 'kw', getPlayer(s, pid).hero, 'titanGrip'); }   // kw 'titanGrip': Wild Hammer (Set elements)   // Two-Handed Dual Wield (Titan's Grip, Set 7)
function hasDualWield(s, pid) { const h = getPlayer(s, pid).hero; return titanGrip(s, pid) || !!auraAny(s, 'kw', h, 'dualWield') || hasTM(s, h, 'dualWield') || kwGain(s, h, 'dualWield'); }   // kwGain: Roguelike Combat Potency
// Infinite Wield (CR 406.5): beliebig viele Einhand-Nahkampfwaffen ohne Einzigartigkeitsverstoß, mit allen im selben Kampf zuschlagen (Restless Blades, Set Tomb)
function infiniteWield(s, pid) { const h = getPlayer(s, pid).hero; return !!auraAny(s, 'kw', h, 'infiniteWield') || hasTM(s, h, 'infiniteWield'); }
function hasRangedDualWield(s, pid) { return !!auraAny(s, 'kw', getPlayer(s, pid).hero, 'rangedDualWield'); }
// Schadensart eines Allies (Alchemist Norrin'thal, Set 7: "This ally becomes an [Arcane] ally this turn")
function allyDt(s, c) { const m = tms(s, c, 'dtAs'); return m.length ? m[m.length - 1].dt : (c.atkType || 'Melee'); }
const SMASH_EXTRA = [];   // (s, c) => true: c hat Smash (ohne gedrucktes Schlüsselwort, z. B. Roguelike-Artefakt Frothing Berserker)
function hasSmash(s, c) { return !!c && (hasTM(s, c, 'smash') || (SMASH_EXTRA.length > 0 && SMASH_EXTRA.some(f => f(s, c)))); }
function combatDamage(s) {
    const b = s.battle;
    // Sabotage (CR 603.1): kein Kampfschaden, stattdessen lösen "when … sabotages"-Kräfte aus
    if (b.sabotage) { if (findCharacter(s, b.att) && findCharacter(s, b.def)) evt(s, 'sabotages', { att: b.att, tgt: b.def, apid: b.apid }); b.step = 'done'; q(s, { op: 'battle', step: 'done' }); flushBatch(s); return; }
    b.step = 'done';
    if (b.defs) b.defs.slice().forEach(d => { defFocusId(s, d.id); if (findCharacter(s, b.att) && findCharacter(s, b.def)) combatPacket(s, b); });   // je Verteidiger ein Paket (CR 802.2: gleichzeitig)
    else combatPacket(s, b);
    q(s, { op: 'battle', step: 'done' });
    flushBatch(s);
}
function combatPacket(s, b) {
    const att = findCharacter(s, b.att), def = findCharacter(s, b.def);
    if (def && def.noCombatDmg) return;                                                   // Warsong Gulch: Flaggen haben weder ATK noch Health – kein Kampfschaden
    const aw = b.strikeA ? findCharacter(s, b.strikeA) : null, dw = b.strikeD ? findCharacter(s, b.strikeD) : null;
    const aw2 = b.strikeA2 ? findCharacter(s, b.strikeA2) : null, dw2 = b.strikeD2 ? findCharacter(s, b.strikeD2) : null;   // Dual Wield
    const wdt = w => auraAny(s, 'wdt', w) || w.dmgType || (w.slot === 'Ranged' ? 'Ranged' : 'Melee');   // Elemental Weapons (Set honor)
    const longR = (b.longRange && !auraAny(s, 'kwLose', att, 'longRange')) || hasLongRange(s, att);                                      // Long-Range (auch Allies, Set 2/3)
    let aDmg = atkOf(s, att, { attacking: true, target: def, weapon: att.type === 'Hero' ? aw : null });
    if (att.type !== 'Hero' && aw) aDmg += weaponAtk(s, aw, { attacking: true, target: def });   // Ally schlägt mit Waffe zu: "that ally gains this card's ATK and damage type this combat"
    if (att.type === 'Hero' && aw2) aDmg += weaponAtk(s, aw2, { attacking: true, target: def });
    const awM = ((b.strikeMore || {}).A || []).map(u => findCharacter(s, u)).filter(Boolean), dwM = ((b.strikeMore || {}).D || []).map(u => findCharacter(s, u)).filter(Boolean);
    awM.forEach(w => { aDmg += weaponAtk(s, w, { attacking: true, target: def }); });
    const backDmg = () => atkOf(s, def, { defending: true, weapon: def.type === 'Hero' ? dw : null }) + [def.type !== 'Hero' ? dw : dw2, ...dwM].filter(Boolean).reduce((n, w) => n + weaponAtk(s, w, { defending: true }), 0);
    const dDmg = longR ? 0 : backDmg();
    const aType = att.type === 'Hero' ? (aw ? wdt(aw) : ((att.masterHero || att.boss) && att.atkType) || 'Melee') : (aw ? wdt(aw) : allyDt(s, att));   // Master Hero (CR 301.4): eigene Schadensart ohne Waffe
    const dType = def.type === 'Hero' ? (dw ? wdt(dw) : ((def.masterHero || def.boss) && def.atkType) || 'Melee') : (dw ? wdt(dw) : allyDt(s, def));
    const aWs = [aw, aw2, ...awM].filter(Boolean).map(w => w.uid), dWs = [dw, dw2, ...dwM].filter(Boolean).map(w => w.uid);
    // Smash (CR Glossar): "If this character would deal more than fatal combat damage to a defending ally, it deals exactly fatal
    // damage to that ally, and the rest to that ally's controller's hero instead." hasSmash: Smash ohne gedrucktes Schlüsselwort (Roguelike)
    const smashLeft = aDmg > 0 && isAllyLike(def) && (kwHas(s, att, 'smash') || hasSmash(s, att)) ? Math.max(0, hpOf(s, def) - (def.damage || 0)) : null;
    if (smashLeft !== null && aDmg > smashLeft) {
        const dh = getPlayer(s, ctrlOf(s, def)).hero;
        if (smashLeft > 0) dealDamage(s, { src: att.uid, tgt: def.uid, amt: smashLeft, dt: aType, combat: true, weapon: aWs[0] || null, weapons: aWs });
        dealDamage(s, { src: att.uid, tgt: dh.uid, amt: aDmg - smashLeft, dt: aType, combat: true, weapon: aWs[0] || null, weapons: aWs, smash: true });
    } else if (aDmg > 0) dealDamage(s, { src: att.uid, tgt: def.uid, amt: aDmg, dt: aType, combat: true, weapon: aWs[0] || null, weapons: aWs });
    if (b.att2 && b.att2.length) { COMBAT_MULTI(s, b, { aDmg, longR, backDmg, dType, dWs }); return; }   // weitere Angreifer (Abenteuermodus: Essen fassen)
    if (dDmg > 0) dealDamage(s, { src: def.uid, tgt: att.uid, amt: dDmg, dt: dType, combat: true, weapon: dWs[0] || null, weapons: dWs });
}
let COMBAT_MULTI = () => {};
// Kampf-Entfernung (Blink, Ghost Wolf)
function removeAttackers(s, alliesOnly) {
    const b = s.battle; if (!b) return;
    const att = findCharacter(s, b.att);
    if (alliesOnly && att && att.type !== 'Ally') return;
    endBattle(s, tr('Angreifer aus dem Kampf entfernt'));
}

// ---------------------------------------------------------------- Zugablauf
// Wrap-up-Schritt (CR 503.2a): "Modifiers that last until end of turn expire" – ohne Kette, nach dem Abwerfen aufs Handlimit
const WRAPUP = [];   // (s) => void
EK.wrapExpire = (s) => { for (const f of WRAPUP) f(s); };
function ashtongueOn(s) { return allPl(s).some(p => p.hero.weapons.some(w => w.id === 6229)); }
// Feste KI-Abläufe statt Suche (Dungeon: greift nach festen Regeln an): (s, pid) => Entscheidung, null = Zug beenden, undefined = normale KI
const AI_SCRIPT = [];
// CPU-Spielpläne der Fraktionen (Abenteuermodus): AI_EVAL = [(s, pid) => Punkte] Zuschlag zur Lagebewertung; AI_ALLY_FX[id] = Zahl oder
// (s, Karte) => Zahl: Wert des Kartentexts eines Allys statt der Schätzung aus dem Text (aiTextWorth, ai.js)
// AI_KEEP[id] = Zahl oder (s, p, Karte) => Zahl: Kernkarte des Plans, nicht als verdeckte Ressource legen
const AI_EVAL = [], AI_ALLY_FX = {}, AI_KEEP = {};
const TURN_START_RULE = [];   // (s, Zugspieler) => void: Spielregeln "at the start of your turn" ohne Kette (warsong.js)
const TURN_STEP_FX = {};   // zusätzliche Zugschritte (Raid: Event-Phase des Bosses, R201.2) – name => (s, p)
const AFTER_DRAW = [];     // (s, p) => Name des Schritts nach dem Draw-Step statt 'main'
const WRAP_UP = [];        // (s, p) => void: Pflichten im Wrap-Up-Step (Black Temple: Threat Level, R504.2a)
const DRAW_STEP_N = [];    // (s, p, n) => Anzahl Karten im Draw-Step (Raid: Boss zieht so viele wie die Stufe, R201.1)
function turnStep(s, step) {
    const p = getPlayer(s, s.activePlayer);
    s.resolvingKind = null;
    if (s.real) { if (step === 'ready' && typeof dlTurn === 'function') dlTurn(s); D(s, 'phase', `-- ${step} (P${p.id})`, { pid: p.id }); }
    if (TURN_STEP_FX[step]) return TURN_STEP_FX[step](s, p);
    if (step === 'endPhase') {
        s.phase = 'end';
        
        // "At the end of turn" / "at the next end of turn" lösen zu Beginn der End-Phase aus (CR 405)
        if (ashtongueOn(s)) evt(s, 'startOfTurn', { pid: p.id });                           // Staff of the Ashtongue Deathsworn (Set illidan)
        evt(s, 'endOfTurn', { pid: p.id });
        evt(s, 'nextEndOfTurn', { pid: p.id });
        const due = (s.delayed || []).filter(d => d.at === 'nextEnd');
        s.delayed = (s.delayed || []).filter(d => d.at !== 'nextEnd');
        due.forEach(d => (s.waitTrig || (s.waitTrig = [])).push({ pid: d.pid || p.id, src: d.src || null, srcId: d.srcId, srcName: d.srcName || tr('Verzögerter Effekt'), steps: [{ op: 'call', k: d.k, a: d.a, ...(d.wear ? { wear: d.wear } : {}) }] }));
        flushBatch(s);
        s.queue.push({ op: 'window', first: s.activePlayer, reason: 'end' });
        s.queue.push({ op: 'turn', step: 'wrapUp' });
        return;
    }
    if (step === 'wrapUp') {
        for (const f of WRAP_UP) f(s, p);
        const over = p.hand.length - maxHandSize(s, p);
        if (over > 0) q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: over, src: 'Handlimit' } });
        q(s, { op: 'call', k: 'E:wrapExpire', a: {} });                                   // danach: "until end of turn" endet (CR 503.2a)
        flushBatch(s);
        s.queue.push({ op: 'turn', step: 'start' });
        return;
    }
    if (step === 'start') {
        s.lastTurnOf = s.lastTurnOf || {};
        s.firstTurnOf = s.firstTurnOf || {}; if (s.firstTurnOf[s.activePlayer] === undefined) s.firstTurnOf[s.activePlayer] = s.turn;   // erster Zug des Startspielers
        let next = nextPid(s, s.activePlayer);
        if (s.extraTurn && s.extraTurn.pid === s.activePlayer) { next = s.activePlayer; const xs = s.extraTurn.src; s.extraTurn = null; L(s, xs ? tr`⏳ ${xs}: Zusätzlicher Zug!` : tr('⏳ Chromie: Zusätzlicher Zug!'), 'log-turn'); }
        // "Skip your next turn" (Lay on Hands, Gone Fishin') – Set 2/3
        s.skip = s.skip || {};
        let guardSkip = 0;
        while (s.skip[next] > 0 && guardSkip++ < 4) { s.skip[next]--; L(s, tr`⏭ ${getPlayer(s, next).hero.name} setzt einen Zug aus.`, 'log-turn'); s.turn++; s.lastTurnOf[next] = s.turn; next = nextPid(s, next); }
        s.activePlayer = next; s.turn++; s.placedResource = false; s.resPlaced = 0; s.phase = 'start';
        s.lastTurnOf[next] = s.turn;
        if (s.firstTurnOf[next] === undefined) s.firstTurnOf[next] = s.turn;                // Preparation: "On your first turn"
        s.pe = (s.pe || []).filter(m => m.until === 'game' || m.turn >= s.turn - 1 || (m.untilTurn && m.untilTurn >= s.turn));
        // Alte "this turn"-Modifikatoren aufräumen (nur Speicher – tms() wertet ohnehin nur den aktuellen Zug)
        for (const pl of allPl(s)) for (const c of [pl.hero, ...pl.allies, ...pl.hero.weapons, ...pl.hero.armors, ...pl.ongoing]) if (c.tm && c.tm.length) c.tm = c.tm.filter(m => m.turn === undefined || m.turn >= s.turn - 1);
        const np = getPlayer(s, next);
        L(s, '', 'log-sep', next);                                                     // neuer Zug: nur eine Trennlinie
        s.queue.push({ op: 'turn', step: 'ready' });
        return;
    }
    if (step === 'ready') {
        const earthbind = foePids(s, p.id).some(i => totemsOf(getPlayer(s, i)).some(t => t.id === 107));                            // Earthbind Totem
        const cards = [p.hero, ...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing, ...(p.runes || []), ...(p.strand || [])];   // Strand of the Ancients   // CR 411: alle eigenen Karten im Spiel (Raid: auch Runen, R301.1)
        const helwens = [];
        for (const c of cards) {
            // "can't ready during your next ready step" gilt genau für diesen Schritt – auch wenn die Karte
            // inzwischen anders bereit wurde, verfällt das Verbot jetzt (sonst blockierte es später einen anderen Schritt)
            const once = (c.tm || []).find(m => m.k === 'noReady');
            if (once) c.tm = c.tm.filter(m => m !== once);
            if (!c.exhausted) continue;
            if (once) continue;                                                           // Hammer/Gouge/Iceblade/Leeroy
            if (isAllyLike(c) && attachedTo(s, c.uid, 20).length) continue;           // Entangling Roots
            if (isAllyLike(c) && earthbind) continue;
            if (c.id === 126 && active(s, c)) { helwens.push(c.uid); continue; }          // Helwen: darf nicht readien
            if (auraAny(s, 'noReady', c)) continue;                                       // Set 2/3: Hamstring, Ivus, Borlis Brode …
            if (READY_BLOCK.some(f => f(s, c))) continue;
            c.exhausted = false; evt(s, 'readied', { uid: c.uid });                         // "When this … readies" gilt auch im Ready-Step
        }
        { // Upstanding Spaulders (Set wrathgate): "Each player can't ready more than three resources during his ready step." – offene Locations zuerst, dann verdeckte, dann Quests
          const cap = auraAny(s, 'resReadyCap', p.id) ? 3 : Infinity; let n = 0; const pr = r => r.faceUp && r.card.type === 'Location' ? 0 : !r.faceUp ? 1 : 2;
          [...p.resources].sort((a, b) => pr(a) - pr(b)).forEach(r => { const once = (r.card.tm || []).find(m => m.k === 'noReady'); if (once) r.card.tm = r.card.tm.filter(m => m !== once);   // Thud!: "can't ready during its controller's next ready step" – auch für Ressourcen
            if (!r.exhausted || once || n >= cap) return; if (auraAny(s, 'noReady', r.card) || READY_BLOCK.some(f => f(s, r.card))) return; r.exhausted = false; n++; }); }   // Immobilize (Set drums): auch Ressourcen
        helwens.forEach(u => q(s, { op: 'call', k: 'E:helwenReady', a: { uid: u } }));
        for (const i of turnOrder(s).slice(1)) q(s, { op: 'call', k: 'E:inspire', a: { pid: i, done: [] } });   // jeder andere Spieler (CR-Glossar Inspire)                // Inspire (CR 501.1b): der andere Spieler readyt gleichzeitig
        flushBatch(s);
        s.queue.push({ op: 'turn', step: 'startTrig' });
        return;
    }
    if (step === 'startTrig') {
        for (const f of TURN_START_RULE) f(s, p);                                         // Spielregeln zu Zugbeginn ohne Kette (Warsong Gulch: Siegpunkt, CR 501.1a)
        if (s.gameOver) return;
        if (!ashtongueOn(s)) evt(s, 'startOfTurn', { pid: p.id });
        // "At the start of your next turn" (Death Coil, Spirit Guide …) – verzögerte ausgelöste Effekte
        const due = (s.delayed || []).filter(d => d.at === 'nextStart' && d.pid === p.id);
        s.delayed = (s.delayed || []).filter(d => !(d.at === 'nextStart' && d.pid === p.id));
        due.forEach(d => (s.waitTrig || (s.waitTrig = [])).push({ pid: d.pid, src: d.src || null, srcId: d.srcId, srcName: d.srcName || tr('Verzögerter Effekt'), steps: [{ op: 'call', k: d.k, a: d.a, ...(d.wear ? { wear: d.wear } : {}) }] }));
        flushBatch(s);
        s.queue.push({ op: 'window', first: s.activePlayer, reason: 'ready' });     // Fenster im Ready-Step
        s.queue.push({ op: 'turn', step: 'draw' });
        return;
    }
    if (step === 'draw') {
        s.phase = 'draw';
        if (!(s.turn === 1 && !s.firstDrawOk) && !SKIP_DRAW_STEP.some(f => f(s, p.id))) drawCards(s, p, DRAW_STEP_N.reduce((n, f) => f(s, p, n), 1));   // Icy Veins (Set honor): Draw-Step überspringen
        flushBatch(s);
        s.queue.push({ op: 'window', first: s.activePlayer, reason: 'draw' });      // Fenster im Draw-Step
        s.queue.push({ op: 'turn', step: AFTER_DRAW.map(f => f(s, p)).find(Boolean) || 'main' });
        return;
    }
    if (step === 'main') { s.phase = 'main'; return; }
}
EK.helwenReady = (s, a) => {
    const h = findCharacter(s, a.uid); if (!h) return;
    const pid = ctrlOf(s, h);
    const holding = (h.counters && h.counters.helwen) ? findCharacter(s, h.counters.helwen) : null;
    ask(s, { pid, prompt: tr('Helwen: Im Ready-Step bereit machen?'), src: 'Helwen', opts: [{ label: tr('Bereit machen'), v: 1, ai: holding ? 0 : 2 }, { label: tr`Erschöpft lassen${holding ? tr(tr(tr(tr(' (behält ')))) + holding.name + ')' : ''}`, v: 0, ai: holding ? 3 : 0 }], k: 'E:helwenDo', a, auto: false });
};
EK.helwenDo = (s, a, v) => { if (v) { const h = findCharacter(s, a.uid); if (h) { h.exhausted = false; evt(s, 'readied', { uid: h.uid }); } } };

// Für Simulationen/Tests: Zug beenden und bis zur nächsten Aktionsphase laufen
function advanceTurn(s, isSim = true) {
    if (s.gameOver) return getPlayer(s, s.activePlayer);
    if (s.pending) autoResolve(s);
    if (!isIdle(s)) { autoResolve(s); }
    s.phase = 'end'; s.queue.push({ op: 'turn', step: 'endPhase' });
    process(s); autoResolve(s);
    refreshDisplay(s);
    return getPlayer(s, s.activePlayer);
}
// Offene Entscheidungen automatisch treffen (Simulation / Test)
function autoResolve(s) {
    let n = 0;
    while (s.pending && n++ < 500) {
        const d = s.pending; s.pending = null;
        if (d.kind === 'priority') { passPriority(s); }
        else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) });
        process(s);
    }
}
function checkStateDeaths(s) { process(s); }

// Anzeige-Werte aktualisieren (Renderer liest atk/hp/def direkt)
function refreshDisplay(s) {
    for (const p of allPl(s)) {
        p.hero.atk = atkOf(s, p.hero, {}); p.hero.hp = hpOf(s, p.hero); p.hero.tempAtkBonus = 0;
        p.hero.protector = hasProtector(s, p.hero); p.hero.stealth = hasStealth(s, p.hero); p.hero.elusive = hasElusive(s, p.hero);
        p.allies.forEach(a => { if (!a.b) return; a.atk = atkOf(s, a, {}); a.hp = hpOf(s, a); a.tempAtkBonus = 0; a.protector = hasProtector(s, a); a.elusive = hasElusive(s, a); a.ferocity = hasFerocity(s, a); });
        p.hero.weapons.forEach(w => { w.atk = weaponAtk(s, w, {}); w.tempAtkBonus = 0; w.strike = strikeCost(s, p, w); });
        p.hero.armors.forEach(a => { if (a.type === 'Armor') a.def = defOf(s, a); });
        p.className = p.hero.class; p.faction = p.hero.faction; p.maxHandSize = maxHandSize(s, p);
    }
}
function hasUsableWeapon(p) { return p.hero.weapons.find(w => !w.exhausted && getReadyRes(p) >= (w.strike || 0)) || null; }
function getHeroAttackPower(p) { const w = hasUsableWeapon(p); return (p.hero.atk || 0) + (w ? w.atk || 0 : 0); }

// ---------------------------------------------------------------- Legale Aktionen
function getPriorityActions(s, pid) {
    const acts = [];
    const p = getPlayer(s, pid);
    // Instants aus der Hand (und aus Friedhöfen, wenn erlaubt)
    p.hand.forEach((c, i) => { if (!isQuestish(c) && c.type !== 'Location' && isInstantFor(s, p, c)) acts.push(...playVariants(s, pid, c, i, true)); });
    gyPlayables(s, pid).forEach(c => { if (isInstantFor(s, p, c)) acts.push(...playVariants(s, pid, c, -1, true, c.uid)); });
    zonePlayables(s, pid).forEach(z => { if (isInstantFor(s, p, z.c)) acts.push(...playVariants(s, pid, z.c, -1, true, z.key, z.free)); });
    acts.push(...powerVariants(s, pid, true));
    p.resources.forEach((r, i) => { if (r.faceUp && isQuestish(r.card) && !checkQuestCondition(s, p, r) && !aiHoldMaw(s, pid, r)) acts.push({ type: 'COMPLETE_QUEST', resIdx: i, actorId: pid, desc: `${r.card.type}: ${r.card.name}` }); });
    if (OPP_QUEST.length && OPP_QUEST.some(f => f(s, pid))) foePids(s, pid).forEach(o => getPlayer(s, o).resources.forEach((r, i) => { if (r.faceUp && r.card.type === 'Quest' && !checkQuestCondition(s, p, r)) acts.push({ type: 'COMPLETE_QUEST', resIdx: i, qpid: o, actorId: pid, desc: `Quest: ${r.card.name}` }); }));
    questZoneList(s, pid).forEach(e => { if (!checkQuestCondition(s, p, { card: e.c, faceUp: true, zone: e.zone })) acts.push({ type: 'COMPLETE_QUEST_ZONE', uid: e.uid, actorId: pid, desc: `Quest: ${e.c.name}` }); });
    return acts;
}
// Karten in Friedhöfen, die pid gerade spielen dürfte (Dramla, Readiness, Greed Before Need)
function gyPlayables(s, pid) {
    const out = [], seen = new Set();
    for (const o of allPl(s)) for (const c of o.graveyard) {
        if (isQuestish(c) || c.type === 'Location' || c.type === 'Hero' || seen.has(c.id)) continue;
        if (canPlayFromGy(s, pid, c, o.id)) { seen.add(c.id); out.push(c); }
    }
    for (const o of allPl(s)) for (const c of (o.removed || [])) { if (isQuestish(c) || c.type === 'Location' || c.type === 'Hero' || c.isToken || seen.has(c.uid)) continue; if (canPlayFromRemoved(s, pid, c, o.id)) { seen.add(c.uid); out.push(c); } }
    return out;
}
// KI: Karten, die einer Karte ihre Kräfte nehmen, nie auf eigene Karten spielen. Die Bewertung sieht verlorene Kräfte nicht
// (z. B. Inspiring Presence), zählt die eigene laufende Fähigkeit aber als Plus – so landete Spell Suppression auf dem eigenen Ally.
// Spell Suppression, Polymorph, Polymorph: Penguin, Metalmorph, Scald, Smoke or Croak
const AI_NO_OWN_TARGET = new Set([7040, 58, 11057, 5064, 12050, 6052]);
// KI: Ziele, die ein Mensch nie wählen würde – Schädliches (harm) auf Eigenes, Hilfreiches (harm: false) auf Gegnerisches.
// Gilt für Anhänge und Kräfte (deren Wirkung sieht die Bewertung oft nicht); Ziele, die ausdrücklich eine Seite verlangen
// (side: 'friendly' / 'enemy', z. B. Opfer), bleiben erlaubt. helpful: auch die Hilfe-Regel prüfen
const AI_BUFF_TEXT = /\+\d+ (ATK|\[Health\]|\[DEF\])|\+\d+ \/ \+\d+|\bhas (Protector|Elusive|Stealth|Untargetable|Long-Range|Ferocity|Assault)|\bprevent (all|the next)/i;
const AI_HARM_TEXT = /damage to|destroy|-\d+ (ATK|\[Health\])|can't|exhaust|discard|remove|interrupt|deals? \d/i;
function aiBadTargets(s, pid, slots, tg, helpful) {
    // Raid: Mitspieler zählen als eigene Seite (Team, s.team) – nie schaden, helfen erlaubt
    const own = u => { const l = locate(s, u); return !!l && !isFoePid(s, pid, l.pid); };
    // Kräfte, die einen Anhang am Ziel verlangen (Remba, Abbess of Ash: Kontrolle über Ally mit Anhang): Hilfe-Regel aus
    if (helpful && [getPlayer(s, pid).hero, ...getPlayer(s, pid).allies].some(c => getPowers(s, c).some(pw => pw.needsAttach))) helpful = false;
    // Hilfe-Regel nur für Karten auf dem Feld (nicht Ressourcen – Optimize darf gegnerische Ressourcen erschöpfen)
    const enemyOnField = u => { const l = locate(s, u); return !!l && isFoePid(s, pid, l.pid) && isInPlayZone(l.zone); };
    // Heilung mit eigenem Eclipse: ein beschädigter Gegner ist ein erlaubtes (schädigendes) Ziel – healValue wägt ab
    const okFoe = (sl, u) => sl.heal !== undefined && healValue(s, pid, u, sl.heal) > 0;
    return slots.some((sl, i) => sl && ((sl.harm === true && sl.side !== 'friendly' && (tg[i] || []).some(own)) || (helpful && sl.harm === false && sl.side !== 'enemy' && (tg[i] || []).some(u => enemyOnField(u) && !okFoe(sl, u)))));
}
function playVariants(s, pid, c, idx, instantOnly, gyUid, free) { return withPayFor(c, () => playVariants0(s, pid, c, idx, instantOnly, gyUid, free)); }
function playVariants0(s, pid, c, idx, instantOnly, gyUid, free) {
    const out = [];
    const p = getPlayer(s, pid);
    const f = fx(c);
    // Hinterhalt (Abenteuermodus): kommt immer verdeckt. Die CPU entscheidet je Karte nach fester Regel (FX.fdAi): true = liegen lassen, false = nur spielen,
    // wenn sie sie sofort sinnvoll aufdecken kann (now: Aufdecken kostet nichts, nach dem Auflösen hat sie als Erste Priorität)
    if (c.ambush && (isHuman(s, pid) || !f.fdAi || f.fdAi(s, pid, c))) {
        if (!canPlayCard(s, pid, c, { fd: true, free })) out.push({ type: 'PLAY_CARD', handIdx: idx, fd: true, targets: [], actorId: pid, desc: c.name + tr(' (verdeckt)'), ...(gyUid ? { gyUid } : {}) });
        return out;
    }
    if (canPlayCard(s, pid, c, free ? { free: true, fd: false } : { fd: false })) return out;
    const xs = [];
    if (free && c.xCost) xs.push(0);                                                      // ohne Kosten gespielt: X = 0
    else if (c.xCost || f.xRange) { const xr = f.xRange ? f.xRange(s, pid, c) : { min: 0, max: 9 }; const base = getPlayCost(s, p, c, 0); const alt = (f.altCost && f.altCost(s, pid, c)) || !!altOf(s, pid, c);
        for (let x = xr.min; x <= (c.xCost ? Math.min(xr.max, getReadyRes(p) - base) : xr.max); x++) if (c.xCost || alt || getReadyRes(p) >= getPlayCost(s, p, c, x)) xs.push(x); if (!xs.length) return out; }   // Surge of Adrenaline: nur bezahlbare X
    else xs.push(undefined);
    if (p.noPay && !free && xs[0] !== undefined && !altOf(s, pid, c)) { const ok = xs.filter(x => payOk(p, getPlayCost(s, p, c, x))); xs.splice(0, xs.length, ...ok); if (!xs.length) return out; }
    // Nur X mit Pflichtzielen (Mind Control: Ally mit Kosten X), sonst fiele das passende X oft aus der Stichprobe
    if (xs[0] !== undefined && f.slots) { const ok = xs.filter(x => targetsPossible(s, pid, f, c, x)); xs.splice(0, xs.length, ...ok); if (!xs.length) return out; }
    for (const x of xs.length > 4 ? [xs[0], xs[Math.floor(xs.length / 2)], xs[xs.length - 1]] : xs) {
        const modes = f.modes ? modeOpts(s, pid, f, c, { x }).map((m, i) => (m.v !== undefined ? m.v : i)) : [undefined];
        for (const mode of modes) {
            const slots = targetSlots(s, pid, f, c, { x, mode });
            const combos = targetCombos(s, pid, slots, f.distinct);
            if (combos === null) continue;
            for (const tg of combos) {
                if (f.aiSkip && f.aiSkip(s, pid, c, { x, mode, targets: tg })) continue;
                if (AI_NO_OWN_TARGET.has(c.id) && tg.flat().some(u => { const l = locate(s, u); return l && !isFoePid(s, pid, l.pid); })) continue;
                // Schädliche Anhänge (Ziel mit harm, z. B. Reclusion "Prevent all damage that attached ally would deal") nie auf Eigenes:
                // ihre Wirkung sieht die Bewertung oft nicht, die eigene laufende Fähigkeit zählt aber als Plus
                // … und hilfreiche Anhänge (harm: false, z. B. Blessing of the Martyr) nie auf gegnerische Karten
                if (c.attach && !isHuman(s, pid) && aiBadTargets(s, pid, slots, tg, true)) continue;
                // … ebenso reine Verstärkungen ohne Anhang (Sudden Reversal "+4 ATK while defending" spielte die KI auf einen
                // gegnerischen Verteidiger – fand der Detektor für dumme KI-Fehler); Kräfte prüfen das schon (powerVariants)
                if (!c.attach && !isHuman(s, pid) && AI_BUFF_TEXT.test(c.text || '') && !AI_HARM_TEXT.test(c.text || '') && aiBadTargets(s, pid, slots, tg, true)) continue;
                const act = { type: 'PLAY_CARD', handIdx: idx, x, mode, targets: tg, ...(c.ambush ? { fd: true, now: true } : {}), actorId: pid, desc: `${c.name}${gyUid ? (String(gyUid).startsWith('deck:') ? tr(' (vom Deck)') : p.resources.some(r => r.card.uid === gyUid) ? tr(' (aus der Ressourcenreihe)') : allPl(s).some(o => o.id !== pid && o.hand.some(x => x.uid === gyUid)) ? tr(' (aus gegnerischer Hand)') : tr(' (aus dem Friedhof)')) : ''}${x !== undefined ? ' X=' + x : ''}${tg.flat().length ? ' → ' + tg.flat().map(u => nameOf(s, u)).join(', ') : ''}` };
                if (gyUid) act.gyUid = gyUid;
                out.push(act);
            }
        }
    }
    return out;
}
// Zielkombinationen für die KI (begrenzt)
function targetCombos(s, pid, slots, distinct) {
    if (!slots.length) return [[]];
    let combos = [[]];
    for (const sl of slots) {
        const mn = sl.min === undefined ? 1 : sl.min, mx = sl.max === undefined ? 1 : sl.max;
        let cands = sl.cands.slice();
        if (cands.length < mn) return null;
        // Nach KI-Wert sortieren und begrenzen
        cands.sort((a, b) => (sl.ai ? sl.ai(b, s) : aiTargetValue(s, pid, b, sl.harm)) - (sl.ai ? sl.ai(a, s) : aiTargetValue(s, pid, a, sl.harm)));
        const top = cands.slice(0, mx > 1 ? Math.max(4, mn) : 6);                       // Pflichtanzahl (X Ziele, The More, the Scarier) immer erreichbar
        const choices = [];
        // Budget-Slots (Faces from the Past): gierig auffüllen – nach KI-Wert und nach Gewicht
        if (sl.budget !== undefined) {
            const fill = order => { const out = []; for (const u of order) if (out.length < mx && slotFits(s, sl, out, u)) out.push(u); return out; };
            const a1 = fill(cands), a2 = fill(cands.slice().sort((a, b) => (sl.weight(b) || 0) - (sl.weight(a) || 0)));
            choices.push(a1); if (a2.join() !== a1.join()) choices.push(a2);
            if (mn === 0) choices.push([]);
        }
        else if (mx <= 0) choices.push([]);                                                    // "Destroy X target armor" mit X = 0
        else if (mx === 1) { top.forEach(u => choices.push([u])); if (mn === 0) choices.push([]); }
        else {
            const n = Math.min(mx, top.length);
            choices.push(top.slice(0, n));
            if (n >= 2) choices.push(top.slice(0, n - 1));
            choices.push(top.slice(0, Math.max(mn, 1)));
            if (top.length > n) choices.push([...top.slice(1, n + 1)]);
        }
        for (let i = choices.length - 1; i >= 0; i--) if (choices[i].length < mn) choices.splice(i, 1);
        const next = [];
        for (const cmb of combos) for (const ch of choices) {
            if (distinct && ch.some(u => cmb.flat().includes(u))) continue;
            next.push([...cmb, ch]);
        }
        combos = next.slice(0, 16);
        if (!combos.length) return null;
    }
    return combos;
}
function powerVariants(s, pid, instantOnly) {
    const out = [];
    for (const e of [...inPlay(s), ...locEntries(s), ...resPowerEntries(s, pid), ...getPlayer(s, pid).hand.filter(c => FX[c.id] && (FX[c.id].powers || []).some(pw => pw.fromHand)).map(c => ({ c, pid })),
            ...getPlayer(s, pid).removed.filter(c => FX[c.id] && (FX[c.id].powers || []).some(pw => pw.fromRemoved)).map(c => ({ c, pid })), ...getPlayer(s, pid).graveyard.filter(c => FX[c.id] && (FX[c.id].powers || []).some(pw => pw.fromGy)).map(c => ({ c, pid }))]) {
        for (const pw of getPowers(s, e.c)) {
            if (e.pid !== pid && !pw.anyPlayer && tabiOwner(s) !== pid && !OPP_POWER.some(f => f(s, pid, e.c, pw))) continue;
            if (canUsePower(s, pid, e.c, pw)) continue;
            if (pw.aiSkip && !isHuman(s, pid) && pw.aiSkip(s, pid, e.c)) continue;   // nur KI-Hinweis – Menschen dürfen jede erlaubte Kraft nutzen
            // aiSkipT: einzelne Ziele, die die KI auslässt (Searing Light: Held erst, wenn er fast besiegt ist)
            const xs = (pw.cost === 'X' || pw.xRange) ? (() => { const xr = pw.xRange ? pw.xRange(s, pid, e.c) : { min: 0, max: 9 }; const lim = Math.min(xr.max, pw.cost === 'X' ? getReadyRes(getPlayer(s, pid)) : 99);
                if (pw.xValues) return [...new Set(pw.xValues(s, pid, e.c))].filter(x => x !== undefined && x >= xr.min && x <= lim);   // X nach möglichen Zielen
                const a = []; for (let x = Math.max(pw.start ? 0 : 1, xr.min); x <= lim; x++) a.push(x); return a.length > 3 ? [a[0], a[a.length - 1]] : a; })() : [undefined];
            for (const x of xs) {
                const modes = pw.modes ? modeOpts(s, pid, pw, e.c, { x }).map((m, i) => (m.v !== undefined ? m.v : i)) : [undefined];
                for (const mode of modes) {
                    const slots = targetSlots(s, pid, pw, e.c, { x, mode });
                    const combos = targetCombos(s, pid, slots, pw.distinct);
                    if (combos === null) continue;
                    combos.forEach(tg => !(pw.aiSkipT && !isHuman(s, pid) && pw.aiSkipT(s, pid, e.c, tg, { x, mode, targets: tg })) && !(!isHuman(s, pid) && aiBadTargets(s, pid, slots, tg, true)) && !(!isHuman(s, pid) && slots.length && !tg.flat().length) && out.push({ type: 'ACTIVATE', srcUid: e.c.uid, key: pw.key, x, mode, targets: tg, actorId: pid, desc: `${e.c.name}: ${pw.label}${tg.flat().length ? ' → ' + tg.flat().map(u => nameOf(s, u)).join(', ') : ''}` }));
                }
            }
        }
    }
    return out;
}
// CPU-Schleifen (Nutzer 18.12.2026): Dieselbe Aktion (aiActSig: gleiche Karte, Kraft, Ziele) höchstens 100-mal je Zug bzw. ab der 10.
// Wiederholung nicht länger als 10 s: danach ignoriert die CPU sie für den Rest der Partie (getLegalActions), mit automatischer Bug-Meldung.
const AI_LOOP_TYPES = { PLAY_CARD: 1, COMPLETE_QUEST: 1, COMPLETE_QUEST_ZONE: 1, ACTIVATE: 1, ATTACK: 1 }, AI_LOOP_MAX = 100, AI_LOOP_MS = 10000;
// Kennung: dieselbe Karte (uid), Kraft, X, Modus, Ziele, Verteidiger, Quest
function aiLoopSig(s, pid, a) {
    const p = getPlayer(s, pid), hc = a.type === 'PLAY_CARD' && a.handIdx >= 0 && p.hand[a.handIdx];
    return [pid, a.type, hc ? hc.uid : '', a.gyUid || '', a.srcUid || '', a.key || '', a.attackerUid || '', a.defenderUid || '', a.uid || '', a.resIdx === undefined ? '' : a.resIdx, a.qpid || '',
        a.x === undefined || a.x === null ? '' : a.x, a.mode === undefined ? '' : a.mode, JSON.stringify(a.targets || [])].join('|');
}
function aiLoopGuard(s, action, pid) {
    if (!AI_LOOP_TYPES[action.type] || isHuman(s, pid)) return false;
    let sig; try { sig = aiLoopSig(s, pid, action); } catch (e) { return false; }
    if (s.aiBan && s.aiBan[sig]) return true;
    const g = s.aiRep && s.aiRep.turn === s.turn ? s.aiRep : (s.aiRep = { turn: s.turn, m: {} });
    const now = s.real ? Date.now() : 0, r = g.m[sig] || (g.m[sig] = { n: 0, t0: now });   // keine Uhrzeit im Zustand von Simulationen (gleicher Seed = gleiches Spiel, Test #87)
    r.n++;
    if (r.n <= AI_LOOP_MAX && !(s.real && r.n >= 10 && now - r.t0 > AI_LOOP_MS)) return false;   // Zeitgrenze nur in echten Partien: Simulationen bleiben reproduzierbar (Test #87)
    (s.aiBan || (s.aiBan = {}))[sig] = 1;
    const u = action.srcUid || action.attackerUid || action.uid || action.gyUid, l = u && locate(s, u), hc = action.type === 'PLAY_CARD' && getPlayer(s, pid).hand[action.handIdx];
    const qr = action.type === 'COMPLETE_QUEST' && getPlayer(s, action.qpid || pid).resources[action.resIdx], c = (l && l.c) || hc || (qr && qr.card), nm = c ? c.name : action.type;
    L(s, tr`♾ CPU-Schleife: ${nm} – die CPU wiederholt das in dieser Partie nicht mehr.`, '', pid);
    if (s.real && typeof dlAutoBug === 'function') dlAutoBug(s, 'ailoop:' + sig, `AUTO: CPU loop – P${pid} repeated ${action.type} ${nm} ${r.n} times in ${Math.round((now - r.t0) / 1000)} s (turn ${s.turn}), ignored for the rest of the game [${sig}]`);
    return true;
}
function getLegalActions(s, pid) {
    const acts = legalActionsAll(s, pid);
    if (!s || !s.aiBan || isHuman(s, pid)) return acts;
    return acts.filter(a => !AI_LOOP_TYPES[a.type] || !s.aiBan[aiLoopSig(s, pid, a)]);
}
function legalActionsAll(s, pid) {
    if (!s || s.gameOver) return [];
    if (s.pending) {
        if (s.pending.pid !== pid) return [];
        if (s.pending.kind === 'choose') return s.pending.opts.map(o => ({ type: 'CHOOSE', v: o.v, actorId: pid, desc: o.label }));
        return [...getPriorityActions(s, pid), { type: 'PASS', actorId: pid, desc: tr('Passen') }];
    }
    if (!canActMain(s, pid)) return [];
    const p = getPlayer(s, pid), o = getOpponent(s, pid);
    const acts = [];
    if ((!s.placedResource || (RES_FREE.length && p.hand.some(c => resFree(s, pid, c)))) && !RES_BLOCK.some(f => f(s, pid))) {
        const seen = new Set();
        if (!s.placedResource && gladMaulOk(s, pid) && !auraAny(s, 'noFaceDownRes', pid)) acts.push({ type: 'PLACE_RESOURCE', handIdx: -1, fromDeckTop: true, faceUp: false, actorId: pid, desc: tr('Oberste Deckkarte verdeckt als Ressource') });
        if (!s.placedResource && resTopFaceUpOk(s, pid) && !questFaceUpBlocked(s, pid)) acts.push({ type: 'PLACE_RESOURCE', handIdx: -1, fromDeckTop: true, faceUp: true, actorId: pid, desc: tr`Oberste Deckkarte offen als Ressource: ${CARDS[p.deck[p.deck.length - 1]].name}` });
        p.hand.forEach((c, i) => {
            if (c.noResource || (s.placedResource && !resFree(s, pid, c))) return;         // Roguelike-Flüche
            const fuc = FX[c.id] && FX[c.id].faceUpCost, fuOk = !fuc || (e => e === true || !e)(fuc.can(s, pid, c));
            const vs = ((c.type === 'Quest' && !questFaceUpBlocked(s, pid)) || c.type === 'Location' || c.resEvent) && fuOk ? [true, false] : [false];
            if (auraAny(s, 'noFaceDownRes', pid)) { const i0 = vs.indexOf(false); if (i0 >= 0) vs.splice(i0, 1); }
            vs.forEach(fu => { const k = c.id + '|' + fu; if (seen.has(k) || typeof resSwap(s, pid, c, fu) === 'string') return; seen.add(k); acts.push({ type: 'PLACE_RESOURCE', handIdx: i, faceUp: fu, actorId: pid, desc: isQuestish(c) || c.type === 'Location' ? `${c.type} ${c.name} ${fu ? tr('offen') : tr('verdeckt')}` : tr`Ressource: ${c.name}` }); });
        });
    }
    p.resources.forEach((r, i) => { if (r.faceUp && isQuestish(r.card) && !checkQuestCondition(s, p, r) && !aiHoldMaw(s, pid, r)) acts.push({ type: 'COMPLETE_QUEST', resIdx: i, actorId: pid, desc: `${r.card.type}: ${r.card.name}` }); });
    if (OPP_QUEST.length && OPP_QUEST.some(f => f(s, pid))) foePids(s, pid).forEach(o => getPlayer(s, o).resources.forEach((r, i) => { if (r.faceUp && r.card.type === 'Quest' && !checkQuestCondition(s, p, r)) acts.push({ type: 'COMPLETE_QUEST', resIdx: i, qpid: o, actorId: pid, desc: `Quest: ${r.card.name}` }); }));
    questZoneList(s, pid).forEach(e => { if (!checkQuestCondition(s, p, { card: e.c, faceUp: true, zone: e.zone })) acts.push({ type: 'COMPLETE_QUEST_ZONE', uid: e.uid, actorId: pid, desc: `Quest: ${e.c.name}` }); });
    const seen = new Set();
    p.hand.forEach((c, i) => { if (seen.has(c.id)) return; seen.add(c.id); acts.push(...playVariants(s, pid, c, i, false)); });
    gyPlayables(s, pid).forEach(c => acts.push(...playVariants(s, pid, c, -1, false, c.uid)));
    zonePlayables(s, pid).forEach(z => acts.push(...playVariants(s, pid, z.c, -1, false, z.key, z.free)));
    acts.push(...powerVariants(s, pid, false));
    pushAttackActions(s, pid, acts);
    return acts;
}
function pushAttackActions(s, pid, acts) {
    const p = getPlayer(s, pid), forced = mustAttack(s, pid);
    for (const c of (forced.length ? forced : partyOf(p))) {
        if (!canAttackNow(s, c, p) || !attackGyOk(s, c)) continue;
        if (c.fd && !forced.length && !isHuman(s, pid) && FX[c.id].fdStay && FX[c.id].fdStay(s, pid, c)) continue;   // CPU: bleibt verdeckt liegen (Defias-Artist)
        attackTargets(s, c).forEach(d => { if (winterCost(s, c, d) <= getReadyRes(p)) acts.push({ type: 'ATTACK', attackerUid: c.uid, defenderUid: d.uid, actorId: pid, desc: `${c.name} → ${d.name}` }); });
        sabotageTargets(s, c).forEach(d => acts.push({ type: 'ATTACK', attackerUid: c.uid, defenderUid: d.uid, sabotage: true, actorId: pid, desc: tr`${c.name} sabotiert ${sabotageLabel(s, d, c)}` }));
    }
    return acts;
}
// Nur die Angriffe aus getLegalActions (gleiche Reihenfolge) – für die KI-Angriffspläne, ohne alle Karten-/Kraft-Varianten
function getAttackActions(s, pid) {
    if (!s || s.gameOver || s.pending || !canActMain(s, pid)) return [];
    return pushAttackActions(s, pid, []);
}

// ---------------------------------------------------------------- KI-Heuristiken für Entscheidungen
function cardValue(s, c, noText) {
    if (!c) return 0;
    if (c.type === 'Ally') return (noText || typeof aiAllyFx !== 'function' ? 0 : aiAllyFx(s, c) * 0.6) + 2 + atkOf(s, c) * 1.5 + Math.max(0, hpOf(s, c) - (c.damage || 0)) + (c.cost || 0) * 0.5;
    if (c.type === 'Hero') return 50;
    if (c.isTotem) return 4 + (c.cost || 0);
    return 2 + (c.cost || 0);
}
// Wert einer Handkarte für die KI (Abwerfen, Karte aus der Hand abgeben): der niedrigste Wert geht.
// Wie beim Ressource-Legen (resourceKeepValue): unspielbare Karten zuerst, früh viel zu teure, spät zu billige,
// Doppelte vor Einzelstücken. Quests: die erste ist als offene Ressource nützlich, jede weitere auf der Hand und
// jede schon offen liegende Quest macht eine Quest weniger wertvoll.
// Alle Handkarten verlassen die Hand (ins Deck mischen, unter das Deck, bis Zugende entfernen): je Karte "handLeft" (Evocation)
function handLeftAll(s, p) { p.hand.forEach(c => evt(s, 'handLeft', { pid: p.id, uid: c.uid })); }
function cardHandValue(s, p, c) {
    if (!c) return 0;
    if (isQuestish(c)) {
        const inHand = p.hand.filter(x => isQuestish(x)).length;
        const faceUp = p.resources.filter(r => r.faceUp && r.card && isQuestish(r.card)).length;
        return 6 - (inHand - 1) * 2 - faceUp;
    }
    return resourceKeepValue(s, p, c);
}
function aiTargetValue(s, pid, uid, harm) {
    const l = locate(s, uid); if (!l) return 0;
    const mine = !isFoePid(s, pid, l.pid);                                              // Raid: Mitspieler wie eigene Karten
    const c = l.c;
    let v = cardValue(s, c, aiOld(pid, 'allytext'));
    if (c.type === 'Hero') { const left = hpOf(s, c) - (c.damage || 0); v = 6 + (left < 10 ? (10 - left) * 2 : 0); }
    if (harm === undefined) return mine ? v : -v;
    return harm ? (mine ? -v - 20 : v) : (mine ? v + (c.damage || 0) : -v - 20);
}
// KI-Wert einer Heilung von amt Schaden an uid. Eigene: geheilter Schaden, beim fast besiegten eigenen Helden deutlich mehr.
// Mit eigenem aktivem Eclipse (5079: "When damage is healed from an opposing hero or ally, your hero deals double that much shadow damage
// to that character") ist das Heilen eines beschädigten Gegners ein Angriff: netto so viel Schaden wie geheilt wird (h heilen, 2h Schaden);
// stirbt er dadurch (Schaden + h ≥ Leben), zählt der Wert des Charakters. So wägt die KI bei jeder Heilung ab (Nutzer 15.12.2026).
function eclipseOn(s, pid) { return cardsInPlayOf(s, getPlayer(s, pid)).some(x => x && x.id === 5079 && active(s, x)); }
function healValue(s, pid, uid, amt) {
    const l = locate(s, uid); if (!l) return 0; const c = l.c; const h = Math.min(amt, c.damage || 0);
    if (!isFoePid(s, pid, l.pid)) { const left = hpOf(s, c) - (c.damage || 0); return h * 2 + (c.type === 'Hero' ? 1 + (h > 0 && left <= 5 ? (6 - left) * 5 : 0) : 0); }
    if (!(h > 0) || !eclipseOn(s, pid)) return -h * 2 - 5;
    if ((c.damage || 0) + h >= hpOf(s, c)) return c.type === 'Hero' ? 1000 : Math.max(20, cardValue(s, c) + 10);
    return h * 2 + 0.5;
}
function aiProtectValue(s, pr, att, def) {
    const aAtk = atkOf(s, att, { attacking: true, target: pr });
    const prLeft = hpOf(s, pr) - (pr.damage || 0);
    const defLeft = hpOf(s, def) - (def.damage || 0);
    const aDefAtk = atkOf(s, pr, { defending: true });
    const attLeft = hpOf(s, att) - (att.damage || 0);
    let v = 0;
    const turn = def.type === 'Hero' ? aiProtectTurn(s, pr, att, def, aAtk, defLeft) : null;
    if (turn !== null) v += turn;
    else if (def.type === 'Hero') v += Math.min(aAtk, defLeft) * (defLeft <= aAtk + 4 ? 3 : 0.6) + (aAtk >= defLeft ? 1000 : 0);   // tödlicher Angriff: immer schützen
    else if (aAtk >= defLeft) v += cardValue(s, def);
    // Token, das am Ende dieses Zuges ohnehin zerstört wird (Weldon/Alexi Barov, Barov Peasant Caller), verliert nichts
    const doomed = pr.id === 9004 || (s.pe || []).some(m => m.k === 'peasants9' && m.at === s.turn && m.uids.includes(pr.uid));
    if (pr.type === 'Hero') v -= aAtk * 0.8;
    else if (aAtk >= prLeft) v -= doomed ? 0 : cardValue(s, pr); else v += 1;
    if (aDefAtk >= attLeft) v += cardValue(s, att) * 0.8;
    // Harmloser Angriff (0 ATK, z. B. Held ohne Waffe): Schützen verhindert nichts. Es lohnt nur, wenn der Protector den Angreifer
    // tötet oder einen angreifenden Helden trifft, ohne dass danach noch bereite Angreifer kommen (sonst lockt der Angriff den
    // Protector nur weg). Vorher schützte die KI immer (+1) – und die Angreifer-KI griff deshalb mit 0 ATK an, um ihn zu erschöpfen.
    if (aAtk <= 0 && aDefAtk < attLeft) {
        const more = alliesOf(getPlayer(s, ctrlOf(s, att))).some(a => a.uid !== att.uid && !a.isTotem && !a.exhausted);
        return att.type === 'Hero' && aDefAtk > 0 && !more ? aDefAtk * 0.5 : -1;
    }
    return v;
}
// Raid/Dungeon: der Angreifer greift in seinem Zug meist mehrmals an – im Dungeon greifen alle Dungeon-Charaktere nacheinander den
// MARKED-Helden an. Ein einzelner Angriff ist dann oft nicht tödlich, alle zusammen schon: vorher liess die KI z. B. Cookie (10) bei
// 11 Leben durch, obwohl ein Mitspieler-Protector bereitstand, und die drei kleinen Angriffe danach töteten den Helden.
// Gezählt werden die übrigen bereiten Angreifer, die diesen Helden angreifen können, und die übrigen bereiten Protectors der
// Seite des Helden (fangen die stärksten Angriffe ohne Stealth ab, CR 602.2a). Ergebnis: Wert für den Helden, null = nur ein Angriff
function aiProtectTurn(s, pr, att, def, aAtk, defLeft) {
    const ap = ctrlOf(s, att), P = getPlayer(s, ap);
    if (!s.pids || s.activePlayer !== ap || aiOld(ctrlOf(s, pr), 'teamhelp')) return null;
    const rest = [];
    for (const c of [P.hero, ...alliesOf(P)]) {
        if (c.uid === att.uid || !canAttackNow(s, c, P) || !attackTargets(s, c).some(d => d.uid === def.uid)) continue;
        const x = atkOf(s, c, { attacking: true, target: def }); if (x > 0) rest.push({ x, st: hasStealth(s, c) });
    }
    if (!rest.length) return null;
    const others = friendPids(s, ctrlOf(s, def)).flatMap(i => partyOf(getPlayer(s, i))).filter(c => c.uid !== pr.uid && c.uid !== def.uid && !c.exhausted
        && hasProtector(s, c) && (active(s, c) || c.fd) && !hasTM(s, c, 'cantProtect') && !kwHas(s, c, 'cantProtect')).length;
    const blk = rest.filter(r => !r.st).map(r => r.x).sort((a, b) => b - a), top = n => blk.slice(0, n).reduce((a, x) => a + x, 0);
    const sum = rest.reduce((a, r) => a + r.x, 0);
    const notNow = aAtk + sum - top(others + 1);     // jetzt durchlassen: pr fängt später einen der übrigen Angriffe ab
    const now = sum - top(others);                   // jetzt schützen
    // Allein tödlich: immer schützen (wie bisher) – auch wenn die Vorausschau den Helden ohnehin fallen sieht, können Mitspieler
    // bis dahin noch heilen oder Schaden verhindern
    if (aAtk >= defLeft || (notNow >= defLeft && now < defLeft)) return 1000;   // … oder nur Schützen jetzt rettet den Helden
    const gain = notNow - now;                       // in diesem Zug verhinderter Schaden am Helden
    if (gain <= 0) return -2;                        // pr lieber für einen stärkeren Angriff aufheben (−2: auch mit +1 fürs Überleben unter "Durchlassen")
    return gain * (defLeft - notNow <= 4 ? 3 : 0.6);
}
// KI-Entscheidungen (Ja/Nein, Ziel, Modus …): jede Option in einer Kopie durchspielen und die Spiellage danach bewerten
// (evaluateState) statt nur Faustregeln (o.ai) – z. B. Gladiator Kileana, die zwei gegnerische Allies mit 1 Leben erledigt.
// Nur in der echten Partie bzw. Simulation, nicht in Kopien der Vorausschau (look) – sonst rechnete jede Kopie wieder Kopien.
const AI_SIM_MAX_OPTS = 10;
function aiPickSim(s, d) { return typeof aiFairRun === 'function' && d && d.pid ? aiFairRun(s, d.pid, () => aiPickSimNow(s, d)) : aiPickSimNow(s, d); }
function aiPickSimNow(s, d) {
    if (s.look || s._aiSim || typeof evaluateState !== 'function' || d.kind === 'priority') return undefined;
    // Nur Karten-Effekte ("id:name"). Regel-Entscheidungen der Engine ("E:…": Rüstung, Waffenschlag, Protector, Abwerfen …)
    // behalten ihre Faustregeln – dort sieht die Bewertung nur den Augenblick (bereite Ressourcen gegen Schaden) und wählt schlechter.
    if (!d.k || String(d.k).startsWith('E:')) return undefined;
    if (d.noSim) return undefined;                                                         // geheime Wahl (Barak): eine Kopie sähe die Wahl des Gegners
    const opts = d.opts.filter(o => o.v !== '__cancel');
    if (opts.length < 2 || opts.length > AI_SIM_MAX_OPTS) return undefined;
    let best, bv = -Infinity;
    for (const o of opts) {
        let v;
        try {
            const c = cloneState(s); c._aiSim = true; c._batch = [];
            callK(c, d.k, d.a, o.v); process(c); autoResolve(c);
            v = evaluateState(c, d.pid);
        } catch (e) { return undefined; }                                                  // Kopie scheitert: Faustregel nehmen
        v += 1e-4 * (typeof o.ai === 'number' && isFinite(o.ai) ? Math.max(-100, Math.min(100, o.ai)) : 0);   // Gleichstand: Faustregel entscheidet
        if (v > bv) { bv = v; best = o; }
    }
    return best ? best.v : undefined;
}
function aiPick(s, d) {
    if (d.kind === 'priority') return null;
    if (s.puzzle && typeof puzPick === 'function') { const pv = puzPick(s, d); if (pv !== undefined) return pv; }   // Puzzle: Gegner-Skript (puzzles.js)
    const sim = aiPickSim(s, d); if (sim !== undefined) return sim;
    let best = d.opts[0], bv = -Infinity;
    for (const o of d.opts) { const v = o.ai !== undefined ? o.ai : 0; if (v > bv) { bv = v; best = o; } }
    return best.v;
}
// Hilfsfunktion für Tests/UI: Instant-Optionen für den menschlichen Spieler
function humanPriorityOptions() { return G && G.pending && G.pending.kind === 'priority' ? getPriorityActions(G, G.pending.pid) : []; }

// ---------------------------------------------------------------- Spielstart / Mulligan (CR 101.2: einmal)
// Starthand (CR 101.2: sieben Karten); START_HAND_MODS: (p) => Änderung (Iso'rath, Set Crown: "Your starting … hand sizes are nine cards")
const START_HAND_MODS = [];
function startHandSize(p) { let n = 7; for (const f of START_HAND_MODS) n += f(p) || 0; return Math.max(0, n); }
function dealOpeningHands(s) { if (s.raid && RAIDS[s.raid.id].ownStart) return;   // Naxxramas: erst wählt der Raid-Leader das Quarter, dann zieht jeder (raid_naxx.js)
    MS_NODRAW = true; for (const p of allPl(s)) drawCards(s, p, startHandSize(p)); MS_NODRAW = false; s._batch = []; }
function doMulligan(s, pid, quiet) {
    const p = getPlayer(s, pid);
    if (p.mulliganed) return false;
    p.mulliganed = true;
    p.deck = shuffleDeck(p.deck.concat(p.hand.map(c => c.id)));
    p.hand = [];
    MS_NODRAW = true; drawCards(s, p, startHandSize(p)); MS_NODRAW = false;
    if (!quiet) L(s, tr('🔄 Mulligan'), "log-turn", p.id);
    return true;
}
// Hausregel (nicht in den CR, per Menü wählbar): Mulligan im Hearthstone-Stil. Die markierten
// Karten werden ersetzt: erst Ersatz ziehen, dann die markierten ins Deck zurückmischen
// (man kann sie also nicht sofort wiederziehen). Ersatzkarten nehmen den Platz der getauschten
// ein. Zählt wie der normale Mulligan nur einmal (vgl. CR 101.2).
function doPartialMulligan(s, pid, uids, quiet) {
    const p = getPlayer(s, pid);
    if (p.mulliganed) return false;
    p.mulliganed = true;
    const old = p.hand, swap = old.filter(c => uids.includes(c.uid));
    if (!swap.length) return true;
    p.hand = [];
    MS_NODRAW = true; drawCards(s, p, swap.length); MS_NODRAW = false;
    const fresh = p.hand;
    p.hand = old.map(c => uids.includes(c.uid) ? fresh.shift() : c).filter(Boolean);
    p.deck = shuffleDeck(p.deck.concat(swap.map(c => c.id)));
    if (!quiet) L(s, tr`🔄 ${swap.length} getauscht`, "log-turn", p.id);
    return true;
}
// Mulligan einer CPU nach derselben Art wie der Mensch (mode: 'standard' = ganze Hand, CR 101.2; 'hs' = Hausregel, einzelne Karten
// tauschen). Stufe Meister darf heimlich bis zu AI_OMNI_MULLS-mal (nur ein Log-Eintrag). Gibt die Zahl der Mulligans zurück.
const AI_OMNI_MULLS = 3;
let AI_MULL_OLDSTD = false;   // Messung: alte Standard-Regel (keine Karte bis 3 / höchstens 2 spielbare)
function aiMulligan(s, pid, mode, times) {
    const p = getPlayer(s, pid), omni = typeof aiOmni === 'function' && aiOmni(s, pid);
    const max = times || (omni ? AI_OMNI_MULLS : 1);
    let n = 0, swapped = 0;
    for (let k = 0; k < max; k++) {
        if (mode === 'hs') {
            const uids = typeof aiHsMulliganPick === 'function' ? aiHsMulliganPick(s, pid) : [];
            if (!uids.length) break;
            p.mulliganed = false; doPartialMulligan(s, pid, uids, true); swapped = uids.length;
        } else {
            if (!aiWantsMulligan(s, pid)) break;
            p.mulliganed = false; doMulligan(s, pid, true);
        }
        n++;
    }
    if (n) { p.mulliganed = true; L(s, mode === 'hs' ? tr`🔄 ${swapped} getauscht` : tr('🔄 Mulligan'), "log-turn", p.id); }
    return n;
}
function aiWantsMulligan(s, pid) {
    if (typeof aiRuleMulligan === 'function' && !AI_MULL_OLDSTD) return aiRuleMulligan(s, pid).length >= AI_MULL.stdSwap;   // Spielerregeln (ai.js), Meister wiederholt (aiMulligan)
    const p = getPlayer(s, pid);
    const playable = p.hand.filter(c => !isQuestish(c) && c.type !== 'Location');   // Deckbau-Regeln gelten im Spiel nicht (CR 100.2)
    const cheap = playable.filter(c => (c.cost || 0) <= 3).length;
    return cheap === 0 || playable.length <= 2;
}

// ---------------------------------------------------------------- Inspire (CR 501.1b, Set 6)
// "As each other player's ready step starts, you may ready (an) exhausted [card(s)] in play you control."
// Jede Inspire-Kraft readyt eine Karte der genannten Art; dieselbe Karte nur einmal je Zug, nur erschöpfte Karten.
// Gibt es höchstens so viele passende Karten wie Kräfte, werden sie ohne Rückfrage bereit gemacht (Bereitmachen ist "may",
// aber nie ein Nachteil); sonst wählt der Spieler.
const INSPIRE_KINDS = {
    Ally: (p) => p.allies.filter(c => c.exhausted).map(c => c.uid),
    Hero: (p) => p.hero.exhausted ? [p.hero.uid] : [],
    Weapon: (p) => p.hero.weapons.filter(c => c.exhausted).map(c => c.uid),
    Armor: (p) => p.hero.armors.filter(c => c.exhausted && c.type === 'Armor').map(c => c.uid),
    Equipment: (p) => [...p.hero.weapons, ...p.hero.armors].filter(c => c.exhausted).map(c => c.uid),
    Ability: (p) => (p.ongoing || []).filter(c => c.exhausted).map(c => c.uid),
    Resource: (p) => p.resources.filter(r => r.exhausted).map(r => r.card.uid),
    Quest: (p) => p.resources.filter(r => r.exhausted && r.faceUp && r.card.type === 'Quest').map(r => r.card.uid),
    Protector: (p) => [p.hero, ...p.allies].filter(c => c.exhausted && (c.protector || (CARDS[c.id] || {}).protector)).map(c => c.uid),   // Vindicator Agran (Set 7)
    AnyOne: (p) => [...INSPIRE_KINDS.Ability(p), ...INSPIRE_KINDS.Ally(p), ...INSPIRE_KINDS.Equipment(p), ...INSPIRE_KINDS.Hero(p), ...INSPIRE_KINDS.Resource(p)],   // Anchorite Onkoth: "… or …"
};
// Set illidan: Inspire auf Karten eines Namens ("name:<Name>", Anchorite Kilandra) und "Inspire: All …" (alle auf einmal)
const INSPIRE_EXTRA = [];
const INSPIRE_ALL = {
    // Vindicator Aluumen / Falaan: "All friendly …" – der Kartentext geht der Inspire-Regel ("you control") vor (CR 103.1),
    // im Mehrspieler also auch die Charaktere der Mitspieler (in 1 gegen 1 unverändert)
    AllProtector: (s, p) => friendParty(s, p.id).filter(c => c.exhausted && hasProtector(s, c)).map(c => c.uid),
    AllActivate: (s, p) => friendParty(s, p.id).filter(c => c.exhausted && hasActivatePower(s, c)).map(c => c.uid),
};
function inspireCands(s, p, k) {
    if (INSPIRE_KINDS[k]) return INSPIRE_KINDS[k](p);
    if (INSPIRE_ALL[k]) return INSPIRE_ALL[k](s, p);
    if (k.startsWith('name:')) return [p.hero, ...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing].filter(c => c.exhausted && c.name === k.slice(5)).map(c => c.uid);
    return [];
}
function hasActivatePower(s, c) { return getPowers(s, c).some(pw => pw.act); }
function inspirePowers(s, p) {
    const out = [];
    for (const c of [p.hero, ...p.allies]) { const f = FX[c.id]; if (f && f.inspire && active(s, c)) [].concat(typeof f.inspire === 'function' ? f.inspire(s, c) : f.inspire).filter(Boolean).forEach(k => out.push({ k, src: c.uid })); }
    for (const g of INSPIRE_EXTRA) out.push(...(g(s, p) || []));                       // verliehene Inspire-Kräfte (Lightwarden's Band, Set illidan)
    return out;
}
EK.inspire = (s, a) => {
    const p = getPlayer(s, a.pid);
    const todo = (a.todo || inspirePowers(s, p)).slice();
    if (!todo.length) return;
    const pw = todo.shift();
    const next = () => { if (todo.length) q(s, { op: 'call', k: 'E:inspire', a: { pid: a.pid, done: a.done, todo } }); };
    const cands = inspireCands(s, p, pw.k).filter(u => !a.done.includes(u) && !auraAny(s, 'noReady', findCharacter(s, u) || {}));
    if (!cands.length) { next(); return; }
    if (INSPIRE_ALL[pw.k]) { cands.forEach(u => { readyCard(s, findCharacter(s, u)); evt(s, 'inspired', { uid: u, src: pw.src, pid: a.pid }); }); L(s, tr`Inspire: ${nameOf(s, pw.src)} macht ${cands.length} Karte(n) bereit.`, '', a.pid); a.done = [...a.done, ...cands]; next(); return; }   // "Inspire: All …" (Set illidan)
    const same = todo.filter(x => x.k === pw.k).length + 1;
    if (cands.length <= same || !isHuman(s, a.pid)) {
        const pick = isHuman(s, a.pid) ? cands[0] : cands.sort((x, y) => ((findCharacter(s, y) || {}).cost || 0) - ((findCharacter(s, x) || {}).cost || 0))[0];
        EK.inspireDo(s, { ...a, todo, kind: pw.k, src: pw.src }, pick); return;
    }
    ask(s, { pid: a.pid, prompt: tr`Inspire (${nameOf(s, pw.src)}): Welche erschöpfte Karte bereit machen?`, src: 'Inspire',
        opts: [...cands.map(u => ({ label: inspireName(s, u), v: u, ai: (findCharacter(s, u) || {}).cost || 0 })), { label: tr('Keine'), v: 0, ai: -1 }],
        k: 'E:inspireDo', a: { ...a, todo, kind: pw.k, src: pw.src }, auto: false });
};
EK.inspireDo = (s, a, v) => {
    if (v) {
        const l = locate(s, v);
        if (l && l.zone === 'resource') { l.res.exhausted = false; if (a.kind === 'Quest' && FX[(findCharacter(s, a.src) || {}).id] && FX[findCharacter(s, a.src).id].inspireQuestLess) addPE(s, a.pid, { k: 'questLess', v: 1, quest: v }); }
        else if (l) readyCard(s, l.c);
        evt(s, 'inspired', { uid: v, src: a.src, pid: a.pid });                         // Instructor Giralo, Vindicator Javlo (Set illidan)
        L(s, tr`Inspire: ${inspireName(s, v)} wird bereit.`, '', a.pid);
    }
    if (a.todo && a.todo.length) q(s, { op: 'call', k: 'E:inspire', a: { pid: a.pid, done: [...a.done, v].filter(Boolean), todo: a.todo } });
};
// Verdeckte Ressourcen bleiben verdeckt (kein Name im Log/Fenster)
function inspireName(s, u) { const l = locate(s, u); return l && l.zone === 'resource' && !l.res.faceUp ? tr('Verdeckte Ressource') : nameOf(s, u); }
