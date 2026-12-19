#!/usr/bin/env node
// Auswertung der von bin/tcgbscrape.js gesammelten tcgbrowser-Decks (nur lesen, lädt nichts nach).
// Erkennt pro Deck das Format (Heuristik mit Begründung und Konfidenz), zählt exakte Duplikate, fasst ähnliche Decks
// desselben Helden zu Archetypen zusammen (Kern + Flavour) und schreibt Bericht und Archetypen-Liste.
//
//   node bin/tcgbanalyze.js                 Auswertung -> reports/tcgbrowser/analyse.md (Formate, Duplikate, Starter),
//                                           archetypen.md (Rangliste der Constructed-Archetypen mit Importlisten),
//                                           archetypen.json, formate.json (Format und Archetyp je Deck)
//   --dir D        Datenordner (Standard reports/tcgbrowser)
//   --sim S        Ähnlichkeitsschwelle für Archetypen (Anteil gemeinsamer Karten: Σmin / größeres Deck, Standard 0.7)
//   --grenz G      Grenzbereich darunter, in dem derselbe Meta-Name im Decknamen den Ausschlag gibt (Standard 0.6)
//   --top N        Archetypen in der Rangliste mit Details und Importliste (Standard 60)
//   --je-klasse N  Archetypen je Klasse in „Top je Klasse“ und für --metadecks (Standard 10)
//   --metadecks    zusätzlich js/metadecks.js fürs Spiel schreiben: je Klasse die besten N Archetypen als Deck
//                  (Kernkarten immer, auf 60 aufgefüllt nach Häufigkeit, die nächsten 15 Karten ins Sideboard)
//   --min N        Archetypen erst ab N verschiedenen Besitzern in archetypen.json (Standard 2)
//   --vorlagen F   Starter-/Champion-Decklisten (Standard docs/starter decks.txt, Format wowcards.info: „3x Name | Typ | Seltenheit“)
//   --deck ID      ein Deck erklären: Kennzahlen, erkanntes Format und Begründung, Duplikate
// decks.jsonl darf gleichzeitig vom Scraper erweitert werden: eine abgebrochene letzte Zeile wird übersprungen.
//
// Deckbau-Regeln (docs/wow_cr_v7.4.txt), auf denen die Erkennung aufbaut:
//   CR 100.1  Deck um einen Helden; Constructed mindestens 60 Karten, Limited mindestens 30, keine Obergrenze;
//             Helden nur als Master Heroes im Deck.
//   CR 100.3  Side Deck im Constructed genau 10 Karten (optional, Turniere).
//   CR 100.4  Constructed: höchstens 4 Exemplare je Name, Side Deck mitgezählt; Limited: beliebig viele;
//             Karten mit dem Tag Unlimited beliebig oft.
//   CR 100.2a–e Klassen-/Fraktions-Icons, „Hero Required“, Talente, Reputation, „Deckbuilding“-Helden (hier nicht geprüft:
//             cards.json hat keine Kartentexte; die Erkennung prüft nur Größe, Exemplare, Held, Seltenheit, Sets).
//   CR 204.2  Seltenheit = Farbe der Sammlernummer (Common … Legendary) -> Lazy Peon nur Common/Uncommon.
//   CR 204.3  Loot-Karten (Sammlernummer mit „Loot“) – keine Deckbau-Sonderregel, nur gezählt.
//   Formate laut formate_ocb777_2010.txt (OCB777, 2010): Constructed, Sealed Deck (Starter/Theme), Sealed Pack/Draft
//   (Limited), Lazy Peon, Dedicated Few (≥60, je Karte 1×), Raid-Decks, PvP = Solo (inoffiziell: 40–60 Karten, keine Verbündeten
//   außer bis 4 Pets je 1× bei Hexenmeister/Jäger, Jäger mit Beast Mastery bis 8). „Chaos“ steht weder in den CR noch in
//   der Liste: Erkennung rein aus den Daten (Chaos-Helden aus Battle of the Aspects, 80 Karten je 1×, Deckname).
'use strict';
const fs = require('fs'), path = require('path');
const ARGV = process.argv.slice(2);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i >= 0 && ARGV[i + 1] != null ? ARGV[i + 1] : d; };
const ROOT = path.join(__dirname, '..');
const DIR = path.resolve(arg('--dir', path.join(ROOT, 'reports', 'tcgbrowser')));
const TPL_FILE = path.resolve(arg('--vorlagen', path.join(ROOT, 'docs', 'starter decks.txt')));
const TPL_MIN = 0.7;   // ab dieser Ähnlichkeit zu einer Vorlage gilt ein Deck als Starter-/Champion-Variante
const SIM = parseFloat(arg('--sim', '0.7')), GRENZ = parseFloat(arg('--grenz', '0.6'));
const TOP = parseInt(arg('--top', '60'), 10), PERCLS = parseInt(arg('--je-klasse', '10'), 10), MINOWN = parseInt(arg('--min', '2'), 10);
const F = { cards: path.join(DIR, 'cards.json'), list: path.join(DIR, 'list.json'), decks: path.join(DIR, 'decks.jsonl'),
    md: path.join(DIR, 'analyse.md'), amd: path.join(DIR, 'archetypen.md'), arch: path.join(DIR, 'archetypen.json'), fmt: path.join(DIR, 'formate.json') };

// ---------------------------------------------------------------- Daten laden
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const CARDS = readJson(F.cards);
const LIST = readJson(F.list).decks || {};
function readDecks() {   // wie tcgbscrape.js: tolerant, die letzte Zeile kann gerade geschrieben werden
    const m = new Map();
    for (const line of fs.readFileSync(F.decks, 'utf8').split('\n')) {
        if (!line.trim()) continue;
        try { const o = JSON.parse(line); m.set(String(o.id), o); } catch { /* abgebrochene letzte Zeile */ }
    }
    return m;   // spätere Zeilen (neu geladene, geänderte Decks) ersetzen frühere
}

// Unlimited (CR 100.4) und Pets (PvP-Format) stehen nicht in cards.json: Namen aus den Kartendateien des Spiels (nur gelesen).
const GAME = { unlimited: new Set(), pet: new Set() };
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^cards\d*\.js$/.test(f))) {
    for (const line of fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n')) {
        const m = line.match(/^\s*([A-Za-z]+)\(\d+,"([^"]+)"/); if (!m) continue;
        const nm = norm(m[2]);
        if (/unlimited:\s*true/.test(line)) GAME.unlimited.add(nm);
        if (m[1] === 'Pet' || /isPet:\s*true/.test(line)) GAME.pet.add(nm);
    }
}
function norm(s) { return String(s || '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim(); }

// Set-Gruppen aus cards.json (setname)
const RAID_SET = /^(Onyxia's Lair|Molten Core|Magtheridon's Lair|Black Temple|Naxxramas|Assault on Icecrown Citadel|Battle of the Aspects|The Caverns of Time|Dungeon Deck .*)$/;
const STARTER_SET = /Starter|Champion Decks/;
const CHAOS_SET = /Chaos Heroes/;
// Seltenheit je Name: Lazy Peon erlaubt die Karte, wenn irgendeine Druckversion Common/Uncommon ist (CR 204.2).
const PEON_OK = new Set(), RARITY_KNOWN = new Set();
for (const c of Object.values(CARDS)) { const n = norm(c.name); if (c.rarity) RARITY_KNOWN.add(n); if (c.rarity === 'c' || c.rarity === 'u') PEON_OK.add(n); }
const classOf = c => (c && c.clasa ? String(c.clasa).replace(/\s/g, '') : '');
const CLS_DE = { DeathKnight: 'Todesritter', Druid: 'Druide', Hunter: 'Jäger', Mage: 'Magier', Monk: 'Mönch', Paladin: 'Paladin',
    Priest: 'Priester', Rogue: 'Schurke', Shaman: 'Schamane', Warlock: 'Hexenmeister', Warrior: 'Krieger', '': 'ohne Klasse' };

// ---------------------------------------------------------------- Starter-/Champion-Vorlagen
// Namen locker abgleichen (Anführungszeichen, Akzente, „…“); abweichende Schreibweisen der Quelle per Alias.
const loose = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const TPL_ALIAS = { "lu'ka the wall": "Lu'ka de Wall", "grak'tok": "Grag'tok" };
const CARDNAME = {}; for (const c of Object.values(CARDS)) CARDNAME[norm(c.name)] = CARDNAME[norm(c.name)] || c.name;
const LOOSE = {}; for (const c of Object.values(CARDS)) LOOSE[loose(c.name)] = LOOSE[loose(c.name)] || norm(c.name);
const TEMPLATES = [], TPL_MISSING = new Set();
if (fs.existsSync(TPL_FILE)) {
    let cat = '', cur = null;
    for (const line of fs.readFileSync(TPL_FILE, 'utf8').split(/\r?\n/)) {
        let m;
        if ((m = line.match(/^CATEGORY:\s*(.+)$/))) { cat = m[1].trim(); continue; }
        if ((m = line.match(/^Deck:\s*(.+?)\s*(\(\d+ cards\))?$/))) { TEMPLATES.push(cur = { cat, name: m[1], hero: '', byName: {}, n: 0, want: m[2] ? parseInt(m[2].slice(1), 10) : 0 }); continue; }
        if (!cur || !(m = line.match(/^(\d+)x (.+?) \| ([^|]+)\|/))) continue;
        const raw = m[2].trim(), key = LOOSE[loose(TPL_ALIAS[raw.toLowerCase()] || raw)];
        if (!key) { TPL_MISSING.add(raw); continue; }
        if (/Hero/.test(m[3]) && !/Master Hero/.test(m[3])) { cur.hero = cn(key); cur.want--; continue; }   // CR 100.1: Held zählt nicht zum Deck
        cur.byName[key] = (cur.byName[key] || 0) + +m[1]; cur.n += +m[1];
    }
}
// Manche Listen der Quelle sind unvollständig (Summe < Angabe „(61 cards)“ minus Held, meist fehlen Quests).
// Ergänzung aus den Daten: die tcgbrowser-Liste mit genau der angegebenen Größe, die alle Karten der Vorlage enthält
// und von den meisten verschiedenen Besitzern identisch gespeichert wurde. Ergänzte Karten stehen im Bericht.
function completeTemplates(exact) {
    for (const t of TEMPLATES) {
        if (!t.want || t.n >= t.want) continue;
        let best = null;
        for (const e of exact.values()) {
            const d = e.decks[0];
            if (d.n !== t.want || !Object.entries(t.byName).every(([k, q]) => (d.byName[k] || 0) >= q)) continue;
            if (!best || e.owners.size > best.owners.size) best = e;
        }
        if (!best) { t.incomplete = `${t.n} von ${t.want} Karten, keine passende Liste gefunden`; continue; }
        const add = Object.entries(best.decks[0].byName).filter(([k, q]) => q > (t.byName[k] || 0)).map(([k, q]) => [k, q - (t.byName[k] || 0)]);
        t.added = { owners: best.owners.size, cards: add.map(([k, q]) => `${q} ${cn(k)}`), from: t.n };
        for (const [k, q] of add) t.byName[k] = (t.byName[k] || 0) + q;
        t.n = t.want;
    }
}
function bestTemplate(byName) {
    let best = null, bx = 0;
    for (const t of TEMPLATES) { const x = sim(t.byName, byName); if (x > bx) { bx = x; best = t; } }
    return { tpl: best, x: bx };
}

// ---------------------------------------------------------------- Kennzahlen je Deck
const qty = x => Array.isArray(x) ? (+x[0] || 0) : (+x || 0);
const sideQ = x => Array.isArray(x) ? (+x[1] || 0) : 0;
function deckStats(d) {
    const meta = LIST[d.id] || {};
    const s = { id: d.id, name: (d.info && d.info.name) || meta.name || '', desc: (d.info && d.info.description) || '',
        owner: String((d.info && d.info.owner) || (d.user && d.user.id) || meta.owner || ''), user: (d.user && d.user.name) || meta.user || '',
        parent: (d.info && d.info.parent) || '', raidFlag: !!(d.info && d.info.raid === '1'),
        year: parseInt((meta.date || '').slice(0, 4), 10) || (d.upd ? new Date(d.upd * 1000).getFullYear() : 0),
        heroes: [], n: 0, side: 0, byName: {}, sideByName: {}, unknown: 0, types: {}, sets: {}, raidCards: 0, starterCards: 0,
        nonPeon: 0, rarityUnknown: 0, allies: 0, petAllies: 0, petNames: [], unlimited: 0, masterHeroes: 0 };
    for (const [id, x] of Object.entries(d.c || {})) {
        const c = CARDS[id], q = qty(x), sq = sideQ(x);
        if (!c) { s.unknown += q; continue; }
        const nm = norm(c.name);
        if (sq) { s.side += sq; s.sideByName[nm] = (s.sideByName[nm] || 0) + sq; }
        if (!q) continue;
        if (c.type === 'Hero') { for (let i = 0; i < q; i++) s.heroes.push(c); continue; }   // CR 100.1: Held liegt nicht im Deck
        s.n += q;
        s.byName[nm] = (s.byName[nm] || 0) + q;
        s.types[c.type] = (s.types[c.type] || 0) + q;
        s.sets[c.setname] = (s.sets[c.setname] || 0) + q;
        if (RAID_SET.test(c.setname || '')) s.raidCards += q;
        if (STARTER_SET.test(c.setname || '')) s.starterCards += q;
        if (c.type === 'Master Hero') s.masterHeroes += q;
        if (!RARITY_KNOWN.has(nm)) s.rarityUnknown += q; else if (!PEON_OK.has(nm)) s.nonPeon += q;
        if (/Ally/.test(c.type)) { s.allies += q; if (GAME.pet.has(nm)) { s.petAllies += q; s.petNames.push([c.name, q]); } }
        if (GAME.unlimited.has(nm)) s.unlimited += q;
    }
    const counts = Object.entries(s.byName).filter(([nm]) => !GAME.unlimited.has(nm)).map(([, q]) => q);
    s.distinct = Object.keys(s.byName).length;
    s.maxCopies = counts.length ? Math.max(...counts) : 0;
    // CR 100.4: Hauptdeck + Side Deck zusammen höchstens 4 je Name
    s.over4 = Object.entries(s.byName).filter(([nm, q]) => !GAME.unlimited.has(nm) && q + (s.sideByName[nm] || 0) > 4).map(([nm]) => nm);
    s.doubles = counts.filter(q => q > 1).length;   // Namen mit mehr als 1 Exemplar (Singleton-Prüfung)
    s.heroNames = [...new Set(s.heroes.map(h => h.name))];
    // CR 100.2a: Klassen-Icons (nicht bei Verbündeten: deren Klasse ist keine Einschränkung; Master Heroes ausgenommen)
    // und Fraktions-Icons müssen zum Helden passen. Neutrale Helden ohne Prüfung (teils „Deckbuilding“-Ausnahmen, CR 100.2e).
    // Mehrklassen-Karten haben in cards.json keine Klasse und werden so nie fälschlich markiert.
    s.offClass = []; s.offFaction = [];
    if (s.heroes.length === 1) {
        const h = s.heroes[0], hc = new Set([meta.cls, meta.cls2, h.clasa].filter(Boolean).map(x => String(x).replace(/\s/g, '')));
        for (const [id, x] of Object.entries(d.c || {})) {
            const c = CARDS[id]; if (!c || !qty(x) || c.type === 'Hero') continue;
            const cc = classOf(c);
            if (CLS_DE[cc] && cc && !/Ally|Master Hero/.test(c.type) && !hc.has(cc)) s.offClass.push(c.name);
            if ((h.faction === 'Horde' || h.faction === 'Alliance') && (c.faction === 'Horde' || c.faction === 'Alliance') && c.faction !== h.faction) s.offFaction.push(c.name);
        }
    }
    s.hero = s.heroes[0] || null;
    s.heroBoss = s.heroes.some(h => RAID_SET.test(h.setname || ''));
    s.heroChaos = s.heroes.some(h => CHAOS_SET.test(h.setname || ''));
    s.cls = s.heroes.length === 1 ? classOf(s.hero) : (s.heroes.length ? 'mehrere' : '');
    s.era = s.year && s.year <= 2013 ? 'bis2013' : 'ab2014';
    const top = Object.entries(s.sets).sort((a, b) => b[1] - a[1]);
    s.topSet = top[0] ? top[0][0] : ''; s.topSetShare = top[0] && s.n ? top[0][1] / s.n : 0;
    return s;
}

// ---------------------------------------------------------------- Format-Erkennung
// Reihenfolge = Vorrang. Jede Regel liefert Format, Konfidenz (hoch/mittel/niedrig) und eine kurze Begründung.
const HINT = {
    chaos: /chaos/i, df: /highlander|singleton|dedicated|\bdf\b|1x|one.?of/i, peon: /peon/i, pvp: /\bpvp\b|player vs/i,
    limited: /draft|sealed|limited|pre.?release|two.?pack|2.?pack|booster/i, starter: /starter|theme|precon|champion deck|out of the box/i,
    raid: /\braid\b|dungeon|boss|onyxia|molten|naxx|black temple|magtheridon|icc|icecrown citadel|aspects|deadmines|scarlet monastery|shadowfang|caverns/i,
};
function classify(s) {
    const txt = s.name + ' ' + s.desc;
    const hint = k => HINT[k].test(txt);
    const why = [];
    const R = (format, conf, ...w) => ({ format, conf, why: [...w, ...why].filter(Boolean).join('; ') });
    if (s.side === 10) why.push('Side Deck genau 10 (CR 100.3, Turnier)');
    else if (s.side) why.push(`Side Deck ${s.side} Karten (Turnier-Side-Deck wären 10, CR 100.3)`);

    // 1. Raid-/Dungeon-Decks: Markierung der Seite, Boss-Helden oder überwiegend Raid-/Dungeon-Karten
    const raidShare = s.n ? s.raidCards / s.n : 0;
    if (s.raidFlag || s.heroBoss || raidShare >= 0.5) {
        const set = s.heroBoss ? s.heroes.find(h => RAID_SET.test(h.setname)).setname : s.topSet;
        const conf = (s.raidFlag ? 1 : 0) + (s.heroBoss ? 1 : 0) + (raidShare >= 0.5 ? 1 : 0) >= 2 ? 'hoch' : 'mittel';
        return R('Raid/Dungeon', conf, s.raidFlag && 'als Raid-Deck markiert', s.heroBoss && `Boss-Held (${set})`,
            raidShare >= 0.5 && `${Math.round(raidShare * 100)} % Raid-/Dungeon-Karten`, s.n === 0 && 'nur Boss-Helden, keine Karten');
    }
    if (s.n === 0) return R('Leer', 'hoch', s.heroes.length ? 'nur Held, keine Karten' : 'keine Karten');
    // 2. Sammlungen/Kartenlisten: weit über jeder üblichen Deckgröße
    if (s.n > 150) return R('Sammlung/Liste', 'hoch', `${s.n} Karten`, s.parent === 'collection' && 'als Sammlung gespeichert');
    // 2b. Kopien und Varianten der Starter-/Champion-Decks (Vorlagen aus docs/starter decks.txt), Held egal
    if (s.tplX >= TPL_MIN) {
        const t = s.tpl, other = t.hero && !s.heroNames.includes(t.hero) ? `anderer Held (${s.heroNames.join(', ') || 'keiner'})` : '';
        return R(s.tplX === 1 ? 'Starter-Kopie (100 %)' : 'Starter-Variante (70–99 %)', 'hoch',
            `${Math.round(s.tplX * 100)} % gleich wie ${t.cat} „${t.name}“`, other);
    }
    // 3. Fehlender/mehrfacher Held (CR 100.1) – Format wird trotzdem in der Begründung genannt
    const heroIssue = s.heroes.length === 0 ? 'kein Held' : s.heroNames.length > 1 ? `${s.heroNames.length} Helden (${s.heroNames.join(', ')})` :
        s.heroes.length > 1 ? `Held ${s.heroes.length}×` : '';
    const singleton = s.maxCopies === 1;
    const nearSingleton = !singleton && s.maxCopies === 2 && s.doubles <= 2 && s.n >= 60;
    // 4. Chaos: Chaos-Held (Battle of the Aspects Chaos Heroes) bzw. Deckname, dazu (fast) nur Einzelstücke
    if ((s.heroChaos || hint('chaos')) && (singleton || nearSingleton) && s.n >= 60) {
        const conf = s.heroChaos && hint('chaos') ? 'hoch' : s.heroChaos && s.n === 80 ? 'hoch' : 'mittel';
        return R('Chaos', conf, s.heroChaos && 'Chaos-Held (Battle of the Aspects)', hint('chaos') && 'Deckname „Chaos“',
            `${s.n} Karten`, singleton ? 'jede Karte 1×' : `${s.doubles} Karte(n) 2×`, heroIssue);
    }
    if (s.heroChaos && s.n >= 60) return R('Chaos', 'niedrig', 'Chaos-Held, aber keine Einzelstücke', `${s.n} Karten, bis ${s.maxCopies}×`, heroIssue);
    // 5. Constructed-Größe erreicht, aber ungültig
    if (s.n >= 60 && (heroIssue || s.over4.length)) {
        if (s.over4.length && s.maxCopies >= 8 && s.n <= 150 && hint('limited'))
            return R('Limited (Sealed/Draft)', 'mittel', 'Deckname deutet auf Limited (beliebig viele Exemplare, CR 100.4)', `${s.n} Karten`);
        return R('Ungültig', 'hoch', heroIssue, s.over4.length && `${s.over4.length} Karte(n) über 4 Exemplare (CR 100.4, inkl. Side Deck)`, `${s.n} Karten`);
    }
    // 6. Dedicated Few: ≥60, jede Karte 1× (unlimited ausgenommen, CR 100.4)
    if (s.n >= 60 && singleton) return R('Dedicated Few', s.n <= 100 ? 'hoch' : 'mittel', `${s.n} Karten, jede Karte 1×`,
        hint('df') && 'Deckname „Highlander/Singleton“', s.n === 80 && 'genau 80 wie die Chaos-Decks, aber ohne Chaos-Held/-Name');
    if (nearSingleton && hint('df')) return R('Dedicated Few', 'niedrig', `${s.n} Karten, ${s.doubles} Karte(n) 2× (für Dedicated Few ungültig)`, 'Deckname „Highlander/Singleton“');
    // 7. PvP/Solo: keine Verbündeten außer Pets. PvP (inoffiziell, OCB777): 40–60 Karten, nur Pets je 1×, höchstens 4
    // (Jäger mit Beast Mastery 8), nur Hexenmeister/Jäger. „Solo“ (eigener Filter auf tcgbrowser) ist dasselbe Prinzip;
    // in den Daten halten sich die Decks kaum an Größe und Pet-Einzelstücke -> ein Format, Abweichungen senken die Konfidenz.
    const petCls = s.cls === 'Hunter' || s.cls === 'Warlock';
    const onlyPets = s.allies > 0 && s.allies === s.petAllies && petCls && s.allies <= (s.cls === 'Hunter' ? 8 : 4);
    if (s.n >= 40 && (s.allies === 0 || onlyPets) && !heroIssue && !s.over4.length) {
        const off = [];
        if (s.n > 60) off.push(`${s.n} Karten (PvP höchstens 60)`);
        if (onlyPets && !s.petNames.every(([, q]) => q === 1)) off.push('Pets mehrfach (PvP: je 1×)');
        const named = hint('pvp') || /\bsolo\b|no ally|allyless|ally.?less/i.test(txt);
        return R('PvP/Solo', !off.length || named ? 'hoch' : 'mittel', s.allies ? `nur ${s.allies} Pet(s)` : 'keine Verbündeten',
            s.n <= 60 && `${s.n} Karten`, ...off, named && 'Deckname „Solo/PvP“');
    }
    if (hint('pvp')) why.push('Deckname „PvP“, aber mit Verbündeten');
    // 8. Limited / unfertig / Fragment (unter 60)
    if (s.n < 60) {
        const avg = s.n / s.distinct;
        if (hint('limited') && s.n >= 30) return R('Limited (Sealed/Draft)', 'hoch', 'Deckname „Draft/Sealed“', `${s.n} Karten (Limited mindestens 30, CR 100.1)`);
        if (s.n >= 30 && s.n <= 45 && avg <= 1.5 && s.topSetShare >= 0.6 && !heroIssue)
            return R('Limited (Sealed/Draft)', 'niedrig', `${s.n} Karten`, `meist 1–2×`, `${Math.round(s.topSetShare * 100)} % aus ${s.topSet}`);
        if (s.starterCards / s.n >= 0.6) return R('Starter/Theme', 'mittel', `${Math.round(100 * s.starterCards / s.n)} % Starterdeck-Karten`, `${s.n} Karten`);
        if (s.n < 30) return R('Fragment (<30)', 'hoch', `${s.n} Karten`, heroIssue);
        return R('Unfertig (30–59)', 'mittel', `${s.n} Karten, für Constructed zu wenig (CR 100.1)`, s.over4.length && 'mit >4 Exemplaren', heroIssue);
    }
    // 9. Starter-/Theme-Deck (Sealed Deck): überwiegend Karten der Starter-Sets
    const starterShare = s.starterCards / s.n;
    if (starterShare >= 0.6) return R('Starter/Theme', starterShare >= 0.8 ? 'hoch' : 'mittel', `${Math.round(starterShare * 100)} % Starterdeck-Karten`);
    // 10. Lazy Peon: nur Common/Uncommon (Held ausgenommen)
    if (s.nonPeon === 0) return R('Lazy Peon', s.rarityUnknown ? 'mittel' : (hint('peon') ? 'hoch' : 'mittel'), 'nur Common/Uncommon',
        s.rarityUnknown && `${s.rarityUnknown} Karte(n) ohne Seltenheit`, hint('peon') && 'Deckname „Peon“');
    if (hint('peon') && s.nonPeon <= 3) return R('Lazy Peon', 'niedrig', `Deckname „Peon“, aber ${s.nonPeon} Karte(n) Rare+`);
    // 11. Constructed
    return R('Constructed', s.n <= 80 ? 'hoch' : 'mittel', `${s.n} Karten, höchstens ${s.maxCopies}×`, s.n > 80 && 'ungewöhnlich groß',
        hint('starter') && 'Deckname „Starter/Theme“ (Karten aus regulären Sets)', hint('peon') && `Deckname „Peon“, aber ${s.nonPeon} Rare+`,
        hint('chaos') && 'Deckname „Chaos“, aber nicht Singleton', s.masterHeroes && `${s.masterHeroes} Master Hero(es)`);
}

// ---------------------------------------------------------------- Ähnlichkeit und Gruppen
// Anteil gemeinsamer Karten: Σmin / Größe des größeren Decks (über Kartennamen und Mengen).
// 42 gleiche Karten in zwei 60er-Decks = 70 %. (Σmin/Σmax wäre strenger: dieselben Decks hätten nur 54 %.)
function sim(a, b) {
    let mn = 0, sa = 0, sb = 0;
    for (const [k, q] of Object.entries(a)) { sa += q; const r = b[k]; if (r) mn += Math.min(q, r); }
    for (const r of Object.values(b)) sb += r;
    const mx = Math.max(sa, sb);
    return mx ? mn / mx : 0;
}
// ---------------------------------------------------------------- Hauptteil
function main() {
    const raw = readDecks();
    const all = [...raw.values()].filter(d => !d.err);
    const decks = all.map(deckStats);
    const byId = new Map(decks.map(s => [String(s.id), s]));
    const wantDeck = arg('--deck');

    // Exakte Duplikate: gleicher Held + gleiches Hauptdeck (Namen und Mengen, ohne Side Deck)
    const exact = new Map();
    for (const s of decks) {
        if (!s.n) continue;
        const key = s.heroNames.slice().sort().join('+') + '|' + Object.keys(s.byName).sort().map(k => k + '×' + s.byName[k]).join(',');
        let e = exact.get(key);
        if (!e) exact.set(key, e = { key, decks: [], owners: new Set(), years: [] });
        e.decks.push(s); e.owners.add(s.owner || ('?' + s.id)); e.years.push(s.year);
    }
    completeTemplates(exact);
    for (const s of decks) {
        if (s.n && TEMPLATES.length) { const b = bestTemplate(s.byName); s.tpl = b.tpl; s.tplX = b.x; }
        Object.assign(s, classify(s));
    }
    for (const e of exact.values()) for (const s of e.decks) { s.dupCount = e.decks.length; s.dupOwners = e.owners.size; s.dupFirst = e.decks.reduce((a, b) => a.year <= b.year && a.id < b.id ? a : b).id; }

    if (wantDeck) {
        const s = byId.get(String(wantDeck)); if (!s) { console.log('Deck nicht gefunden:', wantDeck); return; }
        const { byName, sideByName, heroes, tpl, ...rest } = s; rest.tpl = tpl && `${tpl.cat}: ${tpl.name}`;
        console.log(JSON.stringify({ ...rest, heroes: s.heroNames }, null, 1));
        console.log('Karten:', Object.entries(byName).map(([k, q]) => q + ' ' + k).join(', '));
        return;
    }

    const meta = metaArchetypes(decks);
    writeOutputs(decks, exact, meta, raw.size);
    if (ARGV.includes('--metadecks')) {
        // Raid-/Dungeon-Spielerdecks (Name mit raid, pve, dungeon, onyxia …): eigene Archetypen für den PvE-Ordner
        const pvePool = decks.filter(s => s.metaOut === PVE_REASON && !s.offClass.length && !s.offFaction.length);
        writeMetaDecks(meta, metaArchetypes(decks, pvePool));
    }
}

// ---------------------------------------------------------------- Meta-Archetypen (Constructed)
// Pool: Constructed-Decks (auch Lazy Peon und PvP/Solo) mit genau einem Helden, 60–80 Karten, regelkonform nach CR 100.2a,
// ohne Starter-/Champion-Kopien und -Varianten, ohne Raid-/PvE-Spielerdecks. Ablauf:
//   1. je Held: Listen mit ≥ SIM gleich (Anteil gemeinsamer Karten) bilden Gruppen (Anker = Liste mit den meisten Nachbarn, keine Ketten);
//      im Grenzbereich GRENZ ≤ x < SIM reicht es, wenn beide Decknamen denselben Meta-Namen tragen („google shaman“).
//   2. je Held: Gruppen mit ähnlichem Profil (Durchschnittsliste) zusammenführen (≥ 0,7, mit gemeinsamem Meta-Namen ≥ 0,55).
//   3. je Klasse: Gruppen verschiedener Helden mit sehr ähnlichem Profil zusammenführen (≥ 0,75, mit Meta-Name ≥ 0,65).
//   4. alle Decks dem nächsten Archetyp-Profil zuordnen (gleicher Held ≥ 0,6, mit Meta-Name ≥ 0,5; anderer Held ≥ 0,7),
//      Profile neu berechnen, noch einmal zuordnen. So zählen auch Decks mit, die keinem Einzeldeck nahe genug waren.
const META_FORMATS = new Set(['Constructed', 'Lazy Peon', 'PvP/Solo']);
const TOURNEY = /#\s?\d|\b\d+\s?(st|nd|rd|th)\b|\bplace\b|\bplatz\b|\bdmf\b|world ?champ|\bworlds\b|\bnacc\b|\beucc\b|\blacc\b|\bgencon\b|\bregionals?\b|\bnationals?\b|\btop ?(4|8|16)\b|\brealms\b/i;
const PVE = /\braid|\bpve\b|onyx|naxx|molten|\bmc\b|black ?temple|magtheridon|karazhan|\bkara\b|\bicc\b|citadel|dungeon|deadmines|scarlet monastery|shadowfang|caverns of time|\bboss/i;
// Meta-Namen kommen aus den Daten statt aus Stopplisten: ein Wort oder Wortpaar im Decknamen gilt in einer Klasse als
// Meta-Name, wenn es mindestens META_OWN Besitzer verwenden und ihre Decks sich deutlich ähnlicher sind als zufällige
// Decks derselben Klasse (Zusammenhalt − Grundrauschen ≥ META_LIFT). So bleiben „google shaman“, „night elf“, „ben isgur“
// (kopierte Turnierliste) erhalten, während „mage“, „deck“ oder „aggro“ von selbst herausfallen.
const META_OWN = 4, META_LIFT = 0.15;
const FILL = new Set('deck the and of for with my new copy test a an de la le el der die das und'.split(' '));
const SPELL = { murlock: 'murloc', murlok: 'murloc', harmo: 'harmonize', nightelf: 'night elf', deathwish: 'death wish' };   // Schreibvarianten
// Plural nur zusammenlegen, wenn die Einzahl in den Decknamen mindestens so oft vorkommt („murlocs“ -> „murloc“, aber „tyrus“ bleibt)
const WORDCOUNT = new Map();
const nameWords = s => s.name.toLowerCase().replace(/'s\b/g, '').replace(/'/g, '').split(/[^a-z0-9]+/).filter(x => x && !FILL.has(x) && !/^\d+$/.test(x));
const stem = w => { if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && (WORDCOUNT.get(w.slice(0, -1)) || 0) >= (WORDCOUNT.get(w) || 0)) w = w.slice(0, -1); return SPELL[w] || w; };
// Format- und Farbwörter (Classic/Core/Contemporary …) können zusammenhalten, weil sie die Kartenauswahl einschränken – als Name eines Archetyps taugen sie wenig
const CLS_WORDS = new Set('mage hunter druid rogue priest shaman warlock lock warrior paladin pala pally death knight dk monk'.split(' '));
const FORMAT_WORDS = new Set('classic core contemp contemporary cont block standard legal'.split(' '));
function rawTokens(s) {   // Wörter (ab 3 Buchstaben) und Wortpaare des Decknamens
    const w = nameWords(s).map(stem);
    const out = new Set(w.filter(x => x.length >= 3 || x.includes(' ')));
    for (let i = 0; i + 1 < w.length; i++) out.add(w[i] + ' ' + w[i + 1]);
    return [...out];
}
function findMetaNames(pool) {
    let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;   // fest, damit Läufe gleich bleiben
    const base = {};
    for (const [cls, ds] of groupBy(pool, s => s.cls)) {
        let t = 0, n = 0;
        for (let i = 0; i < 600 && ds.length > 1; i++) { const a = ds[rnd() * ds.length | 0], b = ds[rnd() * ds.length | 0]; if (a !== b) { t += sim(a.byName, b.byName); n++; } }
        base[cls] = n ? t / n : 0;
    }
    const by = new Map();
    for (const s of pool) for (const t of s.rawTok) { const k = t + '|' + s.cls; (by.get(k) || by.set(k, []).get(k)).push(s); }
    const names = new Map();
    for (const [k, ds] of by) {
        const owners = new Set(ds.map(s => s.owner || s.id));
        if (owners.size < META_OWN) continue;
        const smp = ds.length <= 60 ? ds : Array.from({ length: 60 }, (_, i) => ds[Math.floor(i * ds.length / 60)]);
        let t = 0, n = 0;
        for (let i = 0; i < smp.length; i++) for (let j = i + 1; j < smp.length; j++) if (smp[i].owner !== smp[j].owner) { t += sim(smp[i].byName, smp[j].byName); n++; }
        const [word, cls] = k.split('|'), coh = n ? t / n : 0, lift = coh - (base[cls] || 0);
        if (lift < META_LIFT) continue;
        const heroes = {}; for (const s of ds) heroes[s.hero.name] = (heroes[s.hero.name] || 0) + 1;
        // Anteil aus Turnierlisten („#1 Hans Hoh, Worlds 2011“): dort sind die Wörter meist Spieler- oder Ortsnamen
        const tourney = ds.filter(s => TOURNEY.test(s.name)).length / ds.length;
        names.set(k, { word, cls, owners: owners.size, decks: ds.length, coh, lift, heroes, tourney });
    }
    return { names, base };
}
const groupBy = (arr, f) => { const m = new Map(); for (const x of arr) { const k = f(x); (m.get(k) || m.set(k, []).get(k)).push(x); } return m; };

function metaPool(decks) {
    const pool = [], out = [];
    for (const s of decks) {
        let r = '';
        if (!META_FORMATS.has(s.format)) r = 'anderes Format: ' + s.format;
        else if (s.heroes.length !== 1) r = 'kein oder mehrere Helden';
        else if (s.n > 80) r = 'über 80 Karten';
        else if (s.tplX >= 0.6) r = 'nahe an einem Starter-/Champion-Deck (60–69 %)';
        else if (PVE.test(s.name)) r = PVE_REASON;
        else if (s.offClass.length) r = 'klassenfremde Karten (CR 100.2a)';
        else if (s.offFaction.length) r = 'fraktionsfremde Karten (CR 100.2a)';
        s.metaOut = r;
        (r ? out : pool).push(s);
    }
    return { pool, out };
}

function refreshArch(a) {
    let W = 0; const prof = {}, owners = new Set(), tokOwn = new Map(), heroes = {}, cls = {}, specW = new Set();
    for (const u of a.units) {
        W += u.w;
        for (const [k, q] of Object.entries(u.s.byName)) prof[k] = (prof[k] || 0) + q * u.w;
        for (const o of u.owners) owners.add(o);
        heroes[u.hero] = (heroes[u.hero] || 0) + u.w; cls[u.cls] = (cls[u.cls] || 0) + u.w;
        for (const d of u.decks) for (const t of d.tokens) { if (!tokOwn.has(t)) tokOwn.set(t, new Set()); tokOwn.get(t).add(d.owner || d.id); }
        for (const d of u.decks) for (const t of d.spec) specW.add(t);
    }
    for (const k in prof) prof[k] /= W;
    Object.assign(a, { W, prof, owners, heroes, cls: Object.entries(cls).sort((x, y) => y[1] - x[1])[0][0] });
    a.tokShare = [...tokOwn].map(([t, os]) => ({ t, n: os.size, p: os.size / owners.size })).sort((x, y) => y.n - x.n);
    a.dom = a.tokShare.filter(x => x.n >= 2 && x.p >= 0.15 && specW.has(x.t)).map(x => x.t);
    return a;
}
const mkArch = units => refreshArch({ units });
const shareTok = (a, b) => a.some(t => b.includes(t));

function anchorCluster(list) {   // list: Einheiten mit .w und .nb (Nachbarn ab Schwelle); Anker = meiste freie Nachbarn
    const groups = [], free = new Set(list);
    while (free.size) {
        let anchor = null, best = -1;
        for (const u of free) {
            let v = u.w; for (const n of u.nb) if (free.has(n)) v += n.w;
            if (v > best || (v === best && u.w > anchor.w)) { best = v; anchor = u; }
        }
        free.delete(anchor);
        const g = [anchor]; for (const n of anchor.nb) if (free.has(n)) { free.delete(n); g.push(n); }
        groups.push(g);
    }
    return groups;
}

function mergeArchs(archs, keyFn, S, S2) {   // Anker = schwerste Gruppe, nimmt ähnliche auf; keine Ketten
    const out = [];
    for (const list of groupBy(archs, keyFn).values()) {
        list.sort((a, b) => b.W - a.W);
        const used = new Set();
        for (const a of list) {
            if (used.has(a)) continue;
            used.add(a);
            const merged = [a];
            for (const b of list) {
                if (used.has(b)) continue;
                const x = sim(a.prof, b.prof);
                if (x >= S || (x >= S2 && shareTok(a.dom, b.dom))) { used.add(b); merged.push(b); }
            }
            out.push(merged.length > 1 ? mkArch(merged.flatMap(m => m.units)) : a);
        }
    }
    return out;
}

const PVE_REASON = 'Raid-/PvE-Spielerdeck (Deckname)';
// pvePool: stattdessen diese Decks auswerten (Raid-/Dungeon-Spielerdecks, regelkonform nach CR 100.2a)
function metaArchetypes(decks, pvePool) {
    const { pool, out } = pvePool ? { pool: pvePool, out: [] } : metaPool(decks);
    for (const s of pool) for (const w of nameWords(s)) WORDCOUNT.set(w, (WORDCOUNT.get(w) || 0) + 1);
    for (const s of pool) s.rawTok = rawTokens(s);
    const { names: metaNames, base } = findMetaNames(pool);
    for (const s of pool) {
        // tokens: Meta-Namen des Decks (Etikett); spec: ohne Wörter aus dem Heldennamen (die trennen keine Varianten desselben Helden)
        const hw = new Set(s.heroNames.join(' ').toLowerCase().replace(/'/g, '').split(/[^a-z]+/).map(stem));
        s.tokens = s.rawTok.filter(t => metaNames.has(t + '|' + s.cls));
        s.spec = s.tokens.filter(t => !t.split(' ').some(w => hw.has(w)));
    }
    // Einheiten = exakt gleiche Listen desselben Helden, Gewicht = verschiedene Besitzer
    const um = new Map();
    for (const s of pool) {
        const key = s.hero.name + '|' + Object.keys(s.byName).sort().map(k => k + '×' + s.byName[k]).join(',');
        let u = um.get(key);
        if (!u) um.set(key, u = { s, hero: s.hero.name, cls: s.cls, decks: [], owners: new Set(), spec: new Set() });
        u.decks.push(s); u.owners.add(s.owner || '?' + s.id); for (const t of s.spec) u.spec.add(t);
    }
    const units = [...um.values()];
    for (const u of units) { u.w = u.owners.size; u.specA = [...u.spec]; }
    // 1. Gruppen je Held
    let archs = [];
    for (const list of groupBy(units, u => u.hero).values()) {
        for (const u of list) u.nb = [];
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
            const x = sim(list[i].s.byName, list[j].s.byName);
            if (x >= SIM || (x >= GRENZ && shareTok(list[i].specA, list[j].specA))) { list[i].nb.push(list[j]); list[j].nb.push(list[i]); }
        }
        for (const g of anchorCluster(list)) archs.push(mkArch(g));
    }
    const stage = { units: units.length, s1: archs.length };
    // 2. je Held zusammenführen, 3. je Klasse über Helden hinweg, 4. zuordnen – das Ganze zweimal, weil sich die Profile
    // durch das Zuordnen verschieben (Varianten desselben Decks finden erst dann zueinander)
    stage.r = [];
    for (let pass = 0; pass < 2; pass++) {
        archs = mergeArchs(archs, a => Object.keys(a.heroes).sort().join('+'), 0.7, 0.45); if (!pass) stage.s2 = archs.length;
        archs = mergeArchs(archs, a => a.cls, 0.75, 0.6); if (!pass) stage.s3 = archs.length;
        for (let round = 0; round < 2; round++) stage.r.push(assignUnits());
    }
    function assignUnits() {   // jede Liste an das nächste Profil eines Archetyps ab 3 Besitzern
        for (const a of archs) for (const u of a.units) u.arch = a;
        const seeds = archs.filter(a => a.owners.size >= 3), seedSet = new Set(seeds), byCls = groupBy(seeds, a => a.cls);
        const next = new Map(archs.map(a => [a, []]));
        let moved = 0;
        for (const u of units) {
            let best = null, bx = 0;
            for (const a of byCls.get(u.cls) || []) {
                const x = sim(u.s.byName, a.prof), same = !!a.heroes[u.hero];
                const ok = same ? (x >= 0.6 || (x >= 0.5 && shareTok(u.specA, a.dom))) : x >= 0.7;
                if (ok && x > bx) { bx = x; best = a; }
            }
            if (!best) best = seedSet.has(u.arch) && sim(u.s.byName, u.arch.prof) < 0.5 ? null : u.arch;
            if (best !== u.arch) moved++;
            if (best) next.get(best).push(u); else next.set({}, [u]);   // zu weit weg -> eigene Einzelgruppe
        }
        archs = [...next.values()].filter(us => us.length).map(mkArch);
        return moved;
    }
    stage.final = archs.length;
    // Kennzahlen je Archetyp
    const clsShare = {};   // Anteil (nach Besitzern) der Listen einer Klasse, die eine Karte enthalten -> Signaturkarten
    for (const [cls, us] of groupBy(units, u => u.cls)) {
        const W = us.reduce((t, u) => t + u.w, 0), m = {};
        for (const u of us) for (const k of Object.keys(u.s.byName)) m[k] = (m[k] || 0) + u.w;
        for (const k in m) m[k] /= W;
        clsShare[cls] = m;
    }
    for (const a of archs) {
        const ds = a.units.flatMap(u => u.decks);
        const share = {}, qd = {};
        for (const u of a.units) for (const [k, q] of Object.entries(u.s.byName)) {
            share[k] = (share[k] || 0) + u.w; (qd[k] = qd[k] || {})[q] = (qd[k][q] || 0) + u.w;
        }
        for (const k in share) share[k] /= a.W;
        const modal = k => +Object.entries(qd[k]).sort((x, y) => y[1] - x[1] || y[0] - x[0])[0][0];
        a.core = Object.keys(share).filter(k => share[k] >= 0.6).map(k => ({ k, q: modal(k), p: share[k] })).sort((x, y) => y.p - x.p || y.q - x.q);
        a.flavour = Object.keys(share).filter(k => share[k] < 0.6).map(k => ({ k, q: modal(k), p: share[k] })).sort((x, y) => y.p - x.p);
        a.signature = Object.keys(share).filter(k => share[k] >= 0.5).map(k => ({ k, lift: share[k] / (clsShare[a.cls][k] || 1) }))
            .sort((x, y) => y.lift - x.lift).slice(0, 4).map(x => x.k);
        let rep = a.units[0], rx = -1;
        for (const u of a.units) { const x = sim(u.s.byName, a.prof); if (x > rx) { rx = x; rep = u; } }
        a.rep = rep.s; a.repSim = rx;
        a.decks = ds.length; a.lists = a.units.length;
        a.era = { bis2013: { d: 0, o: new Set() }, ab2014: { d: 0, o: new Set() } };
        for (const d of ds) { a.era[d.era].d++; a.era[d.era].o.add(d.owner || d.id); }
        a.years = [Math.min(...ds.map(d => d.year)), Math.max(...ds.map(d => d.year))];
        a.tourney = ds.filter(d => TOURNEY.test(d.name)).map(d => d.name);
        a.fmt = { peon: ds.filter(d => d.format === 'Lazy Peon').length, solo: ds.filter(d => d.format === 'PvP/Solo').length };
        const fw = {}; for (const d of ds) for (const w of ['classic', 'core', 'block', 'contemporary']) if (new RegExp('\\b' + w).test(d.name.toLowerCase())) fw[w] = (fw[w] || 0) + 1;
        a.fmtNames = fw;
        // Etikett: aussagekräftigster Meta-Name (Besitzer im Archetyp × Zusammenhalt-Vorsprung); Heldennamen und Formatwörter nur nachrangig
        a.heroList = Object.entries(a.heroes).sort((x, y) => y[1] - x[1]).map(([h]) => h);
        const hw = new Set(a.heroList.join(' ').toLowerCase().replace(/'/g, '').split(/[^a-z]+/).map(stem));
        let lab = a.tokShare.filter(x => x.n >= 2 && x.p >= 0.1).map(x => {
            const m = metaNames.get(x.t + '|' + a.cls);
            const weak = x.t.split(' ').every(w => hw.has(w) || FORMAT_WORDS.has(w) || CLS_WORDS.has(w)) || (m && m.tourney >= 0.5);   // Spielernamen nachrangig
            return { ...x, weak, sc: x.n * (m ? m.lift : 0.05) * (weak ? 0.3 : 1) };
        });
        lab = lab.filter(x => !lab.some(y => y !== x && y.t.includes(' ') && y.t.split(' ').includes(x.t) && y.n >= 0.6 * x.n));   // „google shaman“ statt „google“
        lab.sort((x, y) => y.sc - x.sc);
        const pick = lab.slice(0, 1); for (const x of lab.slice(1)) if (pick.length < 2 && !x.weak && !x.t.split(' ').some(w => pick[0].t.split(' ').includes(w))) pick.push(x);   // kein „murloc / murloc hunter“
        a.label = pick.map(x => x.t).join(' / ');
        const hs = Object.entries(a.heroes).sort((x, y) => y[1] - x[1]);
        a.heroList = hs.map(([h]) => h);
        a.title = `${hs[0][0]}${hs.length > 1 ? ` (+${hs.length - 1} Held${hs.length > 2 ? 'en' : ''})` : ''}` + (a.label ? ` – „${a.label}“` : '') +
            (a.signature.length ? ` [${a.signature.slice(0, 2).map(cn).join(', ')}]` : '');
    }
    archs.sort((a, b) => b.owners.size - a.owners.size || b.decks - a.decks);
    // Meta-Familien: Archetypen desselben Helden mit demselben Hauptkennwort im Decknamen („crusader“), auch wenn die
    // Kartenlisten zu verschieden sind, um sie zu einem Archetyp zu verschmelzen
    // (größte zuerst; Familienwort = Hauptkennwort des größten Archetyps; ein Archetyp tritt der ersten Familie seines
    // Helden bei, deren Wort er als Meta-Namen trägt – keine Ketten über weitere Wörter)
    const fams = [];
    for (const a of archs) {
        const dom = a.dom.filter(t => !t.split(' ').every(w => FORMAT_WORDS.has(w) || CLS_WORDS.has(w)));   // „classic“ ist kein Deckname
        if (a.owners.size < 2 || !dom.length) continue;
        let f = fams.find(f => f.hero === a.heroList[0] && dom.includes(f.words[0]));
        if (!f) fams.push(f = { hero: a.heroList[0], words: [dom[0]], archs: [] });
        f.archs.push(a);
    }
    const families = fams.filter(f => f.archs.length > 1).map(f => {
        const owners = new Set(f.archs.flatMap(a => [...a.owners]));
        return { hero: f.hero, word: f.words[0], archs: f.archs, owners: owners.size, decks: f.archs.reduce((t, a) => t + a.decks, 0) };
    }).sort((a, b) => b.owners - a.owners);
    const keywords = [...metaNames.values()].sort((a, b) => b.owners - a.owners);
    return { archs, pool, out, stage, families, keywords, base };
}

// ---------------------------------------------------------------- Meta-Decks fürs Spiel (--metadecks → js/metadecks.js)
// Je Klasse die besten PERCLS Archetypen ab 3 Besitzern, je Meta-Familie nur einer (gleicher Held + gleicher Meta-Name).
// Deck: alle Kernkarten (≥ 60 % der Decks) in ihrer häufigsten Menge, dann nach Häufigkeit auf 60 aufgefüllt; die nächsten
// 15 Karten (seltener genommen, gehören aber zum Archetyp) kommen ins Sideboard. Jede Karte wird gegen die Kartendaten
// des Spiels geprüft: vorhanden, für den Helden erlaubt (Klasse/Fraktion CR 100.2a, „Hero Required“ CR 100.2b),
// nur ein Talent-Zweig (CR 100.2c), höchstens 4 Exemplare außer Unlimited (CR 100.4).
const META_NAME_FIX = {   // Anzeigename je Held + Etikett (sonst das Etikett in Großschreibung)
    // Beispiel: 'Held|etikett': 'Name'
};
const META_VARIANTS = [   // gewünschte Zusatzvarianten: alle passenden Archetypen eines Helden zu einem Deck vereinen
    { hero: 'Rohashu, Zealot of the Sun', name: 'Grand Crusader (Orc)', test: a => a.core.some(c => c.k === "orc grunt" || c.k === "timewalker grunt") },
];
const GAME_ALIAS = { 'Wild Rejuvenation': 'Wild Rejuvination' };   // tcgbrowser-Name -> Name im Spiel (Schreibweise der Card Reference)
function loadGameCards() {   // wie bin/ruletests.js bis zu den Karteneffekten (cardfx*.js korrigieren Namen/Kosten/Klassen einzelner Karten)
    const vm = require('vm');
    Object.assign(globalThis, { window: globalThis, alert: () => {}, addEventListener: () => {}, addLog: () => {}, localStorage: { getItem: () => null, setItem: () => {} } });
    const files = JSON.parse(fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8').match(/const FILES = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
    for (const f of files.slice(0, files.indexOf('raid'))) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
    const G = vm.runInThisContext('CARDS'), issues = vm.runInThisContext('typeof CARD_ISSUES !== "undefined" ? CARD_ISSUES : {}'), byName = new Map();   // const im Spielcode: nicht an globalThis
    for (const c of Object.values(G)) { if (c.isToken) continue; const k = loose(c.name); (byName.get(k) || byName.set(k, []).get(k)).push(c); }
    return { G, byName, issues };
}
function buildMetaDeck(units, heroName, game) {
    const hero = Object.values(game.G).find(c => c.type === 'Hero' && c.name === heroName && !c.isToken);
    if (!hero) return { err: `Held „${heroName}“ fehlt im Spiel` };
    let W = 0; const share = {}, qd = {};
    for (const u of units) { W += u.w; for (const [k, q] of Object.entries(u.s.byName)) { share[k] = (share[k] || 0) + u.w; (qd[k] = qd[k] || {})[q] = (qd[k][q] || 0) + u.w; } }
    const list = Object.keys(share).map(k => ({ k, p: share[k] / W, q: +Object.entries(qd[k]).sort((x, y) => y[1] - x[1] || y[0] - x[0])[0][0] })).sort((a, b) => b.p - a.p || b.q - a.q);
    const missing = [];
    let spec = null;
    const resolve = k => {
        const cands = game.byName.get(loose(GAME_ALIAS[cn(k)] || cn(k))) || [];
        if (!cands.length) { missing.push(cn(k)); return null; }
        return cands.find(c => cardMatchesPlayer(c, hero) && talentReqOk(c, hero)) || null;
    };
    const specOk = c => { const sp = cardTalentSpec(c); return !sp || !!hero.talent || !spec || sp === spec; };
    const main = [], used = new Set(); let total = 0;
    const add = (e, c, q) => { main.push({ c, q, p: e.p, core: e.p >= 0.6 }); used.add(e.k); total += q; if (!hero.talent && cardTalentSpec(c)) spec = spec || cardTalentSpec(c); };
    for (const e of list.filter(e => e.p >= 0.6)) { const c = resolve(e.k); if (c && specOk(c)) add(e, c, c.unlimited ? e.q : Math.min(4, e.q)); }
    for (const e of list.filter(e => e.p < 0.6)) {
        if (total >= 60) break;
        const c = resolve(e.k); if (!c || !specOk(c)) continue;
        add(e, c, Math.min(c.unlimited ? e.q : Math.min(4, e.q), 60 - total));
    }
    for (const m of main) { if (total >= 60) break; const more = Math.min((m.c.unlimited ? 99 : 4) - m.q, 60 - total); if (more > 0) { m.q += more; total += more; } }   // kleine Archetypen: Mengen erhöhen
    const side = [];
    for (const e of list) { if (side.length >= 15) break; if (used.has(e.k)) continue; const c = resolve(e.k); if (c && specOk(c) && !side.some(x => x.c === c)) side.push({ c, p: e.p }); }
    const issues = [...main, ...side].filter(m => game.issues[m.c.id]).map(m => m.c.name);   // im Spiel ⚠ (nicht vollständig umgesetzt)
    return { hero, main, side, total, missing: [...new Set(missing)], issues, coreN: main.filter(m => m.core).length };
}
// Turnier-Decks des Spiels (js/tourneydecks.js): ein Meta-Deck, das zu ≥ 70 % einer davon gleicht, wäre doppelt im Spiel
function loadTourneyLists() {
    const src = fs.readFileSync(path.join(ROOT, 'js', 'tourneydecks.js'), 'utf8');
    const texts = require('vm').runInNewContext(src + '\n;TOURNEY_DECKS');
    return texts.map(t => {
        const m = {};
        for (const l0 of t.split('\n')) {
            const l = l0.trim(), x = l.match(/^(\d+)\s*(?:[x×]\s)?\s*(.+)$/);
            if (!l || l.startsWith('#') || l.startsWith('//') || /^(hero|held|name|deck)\s*:/i.test(l) || !x) continue;
            m[loose(x[2])] = (m[loose(x[2])] || 0) + +x[1];
        }
        return { head: t.split('\n')[0].replace(/^#/, '').trim(), m };
    });
}
function writeMetaDecks(meta, pve) {
    const game = loadGameCards(), log = [];
    game.tourney = loadTourneyLists();
    const lists = [['META_DECKS', pickMetaDecks(meta, game, log, '')], ['PVE_DECKS', pickMetaDecks(pve, game, log, 'pve-')]];
    const js = ['// Meta-Decks: die häufigsten Constructed-Archetypen je Klasse aus den geteilten Decks von wow.tcgbrowser.com',
        `// (erzeugt von \`node bin/tcgbanalyze.js --metadecks\` am ${new Date().toISOString().slice(0, 10)}, nicht von Hand ändern).`,
        '// cards: Hauptdeck im Format des Deck-Builder-Imports (Kernkarten + nach Häufigkeit auf 60 aufgefüllt),',
        '// side: bis zu 15 weitere Karten des Archetyps fürs Sideboard. owners/decks: verschiedene Besitzer bzw. Decks im Archetyp,',
        '// active: Besitzer bis 2013 (aktive TCG-Zeit), tourney: Turnierlisten darunter, core: Zahl der Kernkarten.',
        '// META_DECKS: Constructed (Duelle); PVE_DECKS: Spielerdecks für Raids und Dungeons (Deckname mit raid, pve, dungeon, onyxia …).'];
    for (const [name, out] of lists) {
        js.push(`const ${name} = [`, ...out.map(e => '    ' + JSON.stringify(e) + ','), '];');
        console.log(`${name}: ${out.length}`);
        for (const [c, n] of Object.entries(groupBy(out, e => e.cls))) console.log(`  ${c}: ${n.length} – ${n.map(e => `${e.name} (${e.owners})`).join(', ')}`);
    }
    fs.writeFileSync(path.join(ROOT, 'js', 'metadecks.js'), js.join('\n') + '\n');
    console.log('-> js/metadecks.js');
    if (log.length) console.log('  ' + log.join('\n  '));
}
function pickMetaDecks(meta, game, log, prefix) {
    const big = meta.archs.filter(a => a.owners.size >= 3 && CLS_DE[a.cls] && a.cls);
    const out = [];
    const title = s => s.split(' ').map(w => /^(dk|pvp|pve|otk|rfg|dps|aoe)$/.test(w) ? w.toUpperCase() : w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
    // Klasse nach dem Helden im Spiel (manche Helden führt tcgbrowser unter einer anderen Klasse)
    const gHero = n => Object.values(game.G).find(c => c.type === 'Hero' && c.name === n && !c.isToken);
    for (const a of big) { const h = gHero(a.heroList[0]); a.gcls = h ? h.class : null; if (!h) log.push(`${a.title} übersprungen – Held fehlt im Spiel`); }
    for (const [cls, as] of groupBy(big.filter(a => a.gcls), a => a.gcls)) {
        const chosen = [];
        const push = (a, units, name0, extra) => {
            let name = name0;
            const d = buildMetaDeck(units, a.heroList[0], game);
            if (!d.err && d.total < 60) d.err = `nur ${d.total} spielbare Karten`;
            if (!d.err) {   // Kopie eines Turnier-Decks, das es im Spiel schon gibt? Dann den nächsten Archetyp nehmen
                const mine = {}; for (const m of d.main) mine[loose(m.c.name)] = (mine[loose(m.c.name)] || 0) + m.q;
                let bx = 0, bt = null; for (const t of game.tourney) { const x = sim(mine, t.m); if (x > bx) { bx = x; bt = t; } }
                if (bx >= TPL_MIN) d.err = `${Math.round(bx * 100)} % gleich wie das Turnier-Deck „${bt.head}“`;
            }
            if (d.err) { log.push(`${cls}: ${a.title} übersprungen – ${d.err}`); return false; }
            // gleicher Name in der Klasse: Held dazu, beim selben Helden die Signaturkarte
            const short = d.hero.name.split(',')[0];
            if (chosen.some(c => c.entry.name === name)) name = chosen.some(c => c.entry.name === name && c.entry.hero === d.hero.name) ? `${name} (${cn(a.signature[0] || a.core[0].k)})` : `${name} (${short})`;
            const owners = new Set(units.flatMap(u => [...u.owners])), ds = units.flatMap(u => u.decks);
            const yrs = ds.map(x => x.year).filter(Boolean);
            chosen.push({ a, entry: {
                key: `${prefix}${cls.replace(/\s/g, '')}-${chosen.length + 1}`, cls, rank: chosen.length + 1, name, hero: d.hero.name,
                owners: owners.size, decks: ds.length, years: `${Math.min(...yrs)}–${Math.max(...yrs)}`,
                active: new Set(ds.filter(x => x.era === 'bis2013').map(x => x.owner || x.id)).size,
                tourney: ds.filter(x => TOURNEY.test(x.name)).length, core: d.coreN,
                cards: d.main.map(m => `${m.q} ${m.c.name}`).join('\n'), side: d.side.map(x => x.c.name),
                ...(d.missing.length ? { missing: d.missing } : {}), ...extra,
            } });
            if (d.missing.length) log.push(`${cls}: ${name} – im Spiel fehlen ${d.missing.join(', ')}`);
            if (d.issues.length) log.push(`${cls}: ${name} – ⚠ im Spiel nicht vollständig: ${d.issues.join(', ')}`);
            return true;
        };
        for (const a of as) {
            if (chosen.length >= PERCLS) break;
            const v = META_VARIANTS.find(v => v.hero === a.heroList[0] && v.test(a));
            if (v) {
                if (chosen.some(c => c.variant === v)) continue;
                const members = as.filter(b => b.heroList[0] === v.hero && v.test(b) && b.owners.size >= 2);
                if (push(a, members.flatMap(b => b.units), v.name, {})) chosen[chosen.length - 1].variant = v;
                continue;
            }
            if (chosen.some(c => !c.variant && c.a.heroList[0] === a.heroList[0] && shareTok(c.a.dom, a.dom))) continue;   // gleiche Meta-Familie
            const lab = a.label.split(' / ').find(l => !/^(dmf|rcq|wc|nacc|eucc|worlds?)$/.test(l));
            const name = META_NAME_FIX[a.heroList[0] + '|' + a.label] || (lab ? title(lab) : cn(a.signature[0] || a.core[0].k));
            push(a, a.units, name, {});
        }
        chosen.sort((x, y) => y.entry.owners - x.entry.owners).forEach((c, i) => { c.entry.rank = i + 1; c.entry.key = `${prefix}${cls.replace(/\s/g, '')}-${i + 1}`; });
        out.push(...chosen.map(c => c.entry));
    }
    const order = Object.keys(CLS_DE).filter(Boolean);
    out.sort((a, b) => order.indexOf(a.cls.replace(/\s/g, '')) - order.indexOf(b.cls.replace(/\s/g, '')) || a.rank - b.rank);
    return out;
}
// ---------------------------------------------------------------- Ausgabe
function cn(k) { return CARDNAME[k] || k; }
function importList(title, hero, byName) {
    const lines = Object.entries(byName).sort((a, b) => cn(a[0]).localeCompare(cn(b[0]))).map(([k, q]) => `${q} ${cn(k)}`);
    return [`Name: ${title}`, `Hero: ${hero}`, ...lines].join('\n');
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1).replace('.', ',') + ' %' : '–';
const FORMAT_ORDER = ['Starter-Kopie (100 %)', 'Starter-Variante (70–99 %)', 'Constructed', 'Lazy Peon', 'Starter/Theme', 'Dedicated Few', 'Chaos', 'PvP/Solo', 'Limited (Sealed/Draft)', 'Raid/Dungeon',
    'Unfertig (30–59)', 'Fragment (<30)', 'Ungültig', 'Sammlung/Liste', 'Leer'];

function writeOutputs(decks, exact, meta, rawCount) {
    const md = [];
    const eras = { bis2013: decks.filter(s => s.era === 'bis2013'), ab2014: decks.filter(s => s.era === 'ab2014') };
    const count = (arr, f) => { const m = {}; for (const s of arr) { const k = f(s); m[k] = (m[k] || 0) + 1; } return m; };
    md.push('# tcgbrowser-Decks: Auswertung', '',
        `Erzeugt ${new Date().toISOString().slice(0, 16).replace('T', ' ')} von \`node bin/tcgbanalyze.js\` aus ${rawCount} geladenen Decks ` +
        `(Liste: ${Object.keys(LIST).length}). Aktive TCG-Zeit = Deck-Datum bis 2013, Post-Game = ab 2014. ` +
        'Archetypen: siehe `archetypen.md`.', '');

    // Formatverteilung
    md.push('## Formatverteilung', '', '| Format | bis 2013 | % | ab 2014 | % | Konfidenz hoch/mittel/niedrig |', '|---|---:|---:|---:|---:|---|');
    const fA = count(eras.bis2013, s => s.format), fB = count(eras.ab2014, s => s.format), fC = count(decks, s => s.format + '|' + s.conf);
    for (const f of FORMAT_ORDER.concat(Object.keys({ ...fA, ...fB }).filter(f => !FORMAT_ORDER.includes(f))))
        if (fA[f] || fB[f]) md.push(`| ${f} | ${fA[f] || 0} | ${pct(fA[f] || 0, eras.bis2013.length)} | ${fB[f] || 0} | ${pct(fB[f] || 0, eras.ab2014.length)} | ${fC[f + '|hoch'] || 0}/${fC[f + '|mittel'] || 0}/${fC[f + '|niedrig'] || 0} |`);
    md.push(`| **Summe** | ${eras.bis2013.length} | | ${eras.ab2014.length} | | |`, '');
    const feat = [['Side Deck genau 10', s => s.side === 10], ['Side Deck andere Größe', s => s.side && s.side !== 10],
        ['mit Master Hero', s => s.masterHeroes > 0], ['als Sammlung gespeichert (parent=collection)', s => s.parent === 'collection'], ['Deck mehrfach vorhanden (exakt)', s => s.dupCount > 1]];
    md.push('Merkmale quer zu den Formaten (Decks mit ≥60 Karten):', '', '| Merkmal | bis 2013 | ab 2014 |', '|---|---:|---:|');
    for (const [t, f] of feat) md.push(`| ${t} | ${eras.bis2013.filter(s => s.n >= 60 && f(s)).length} | ${eras.ab2014.filter(s => s.n >= 60 && f(s)).length} |`);
    md.push('');

    md.push('### Erkennungsregeln (Vorrang von oben nach unten)', '',
        '1. **Raid/Dungeon:** Seite markiert das Deck als Raid (`info.raid`), Boss-Held aus einem Raid-/Dungeon-Set oder ≥50 % Karten aus Raid-/Dungeon-Sets (Onyxia, Molten Core, Magtheridon, Black Temple, Naxxramas, Icecrown Citadel, Battle of the Aspects, Caverns of Time, Dungeon Decks).',
        '2. **Leer** (keine Karten) und **Sammlung/Liste** (>150 Karten).',
        `2b. **Starter-Kopie / Starter-Variante:** Hauptdeck (ohne Held) zu 100 % bzw. ${TPL_MIN * 100}–99 % gleich (Anteil gemeinsamer Karten) wie eines der ${TEMPLATES.length} Starter-/Champion-Decks aus \`docs/starter decks.txt\`; der Held darf abweichen. Diese Decks fallen aus den Archetypen heraus.`,
        '3. **Chaos:** ≥60 Karten, jede Karte 1× (höchstens zwei Karten 2×) und Chaos-Held aus *Battle of the Aspects Chaos Heroes* oder Deckname „Chaos“.',
        '4. **Ungültig:** ≥60 Karten, aber kein/mehrere Helden (CR 100.1) oder >4 Exemplare (CR 100.4, Side Deck mitgezählt, Unlimited ausgenommen).',
        '5. **Dedicated Few:** ≥60 Karten, jede Karte 1× (fast-Singleton nur mit Decknamen „Highlander/Singleton“, Konfidenz niedrig).',
        '6. **PvP/Solo:** ab 40 Karten, keine Verbündeten außer Pets (nur Hexenmeister/Jäger, höchstens 4 bzw. 8). Konfidenz hoch bei 40–60 Karten und Pets je 1× (PvP-Regel) oder Deckname „Solo/PvP“, sonst mittel. „PvP“ im Namen bei Decks mit Verbündeten bleibt nur Vermerk.',
        '7. **Unter 60:** Limited, wenn der Name es sagt (≥30, CR 100.1) oder 30–45 Karten meist 1–2× aus einem Set (niedrig); Starter, wenn ≥60 % Starter-Set-Karten; sonst *Unfertig (30–59)* bzw. *Fragment (<30)*.',
        '8. **Starter/Theme:** ≥60 % der Karten aus Starter-Sets (Class Starter Decks, Death Knight/Drums of War/Monk Starter, Champion Decks).',
        '9. **Lazy Peon:** keine Karte über Uncommon (Held ausgenommen; eine Karte zählt als Common/Uncommon, wenn irgendeine Druckversion es ist).',
        '10. **Constructed:** alles Übrige mit Held, ≥60 Karten, höchstens 4 je Name.', '',
        'Kontrolle über die Server-Filter (`filters[peon|starters|tournament|raiddecks]`) war nicht möglich: Die geteilte Deckliste ignoriert sie (vier Testanfragen, immer alle 25.025 Einträge).', '');

    // Größenverteilung
    const sizeB = n => n === 0 ? '0' : n < 30 ? '1–29' : n < 40 ? '30–39' : n < 60 ? '40–59' : n === 60 ? '60' : n <= 65 ? '61–65' : n < 75 ? '66–74' :
        n === 75 ? '75' : n < 80 ? '76–79' : n === 80 ? '80' : n <= 100 ? '81–100' : n <= 150 ? '101–150' : '>150';
    const SB = ['0', '1–29', '30–39', '40–59', '60', '61–65', '66–74', '75', '76–79', '80', '81–100', '101–150', '>150'];
    const sA = count(eras.bis2013, s => sizeB(s.n)), sBc = count(eras.ab2014, s => sizeB(s.n));
    const sgA = count(eras.bis2013.filter(s => s.maxCopies === 1), s => sizeB(s.n)), sgB = count(eras.ab2014.filter(s => s.maxCopies === 1), s => sizeB(s.n));
    // Starter-/Champion-Vorlagen
    const tplDecks = decks.filter(s => s.format.startsWith('Starter-Kopie') || s.format.startsWith('Starter-Variante'));
    md.push('## Aussortiert: Kopien und Varianten der Starter-/Champion-Decks', '',
        `${TEMPLATES.length} Vorlagen aus \`docs/starter decks.txt\`${TPL_MISSING.size ? ` (nicht zugeordnete Karten: ${[...TPL_MISSING].join(', ')})` : ''}.`, '',
        '| Vorlage | 100 % bis 2013 | 100 % ab 2014 | 70–99 % bis 2013 | 70–99 % ab 2014 | davon anderer Held |', '|---|---:|---:|---:|---:|---:|');
    const tk = t => t.cat + ': ' + t.name;
    const tRow = {};
    for (const s of tplDecks) {
        const r = tRow[tk(s.tpl)] || (tRow[tk(s.tpl)] = [0, 0, 0, 0, 0]);
        r[(s.tplX === 1 ? 0 : 2) + (s.era === 'bis2013' ? 0 : 1)]++;
        if (s.tpl.hero && !s.heroNames.includes(s.tpl.hero)) r[4]++;
    }
    const sum = [0, 0, 0, 0, 0];
    for (const t of TEMPLATES) { const r = tRow[tk(t)]; if (!r) continue; r.forEach((v, i) => sum[i] += v); md.push(`| ${tk(t)} | ${r.join(' | ')} |`); }
    md.push(`| **Summe** | ${sum.join(' | ')} |`, '',
        `Ohne Treffer: ${TEMPLATES.filter(t => !tRow[tk(t)]).map(tk).join(', ') || '–'}.`, '');
    const fixed = TEMPLATES.filter(t => t.added || t.incomplete);
    if (fixed.length) {
        md.push(`${fixed.length} Vorlagen sind in der Quelle unvollständig (weniger Karten als angegeben) und wurden aus der häufigsten passenden tcgbrowser-Liste ergänzt:`, '');
        for (const t of fixed) md.push(`- ${tk(t)}: ` + (t.added ? `${t.added.from} → ${t.n} Karten, + ${t.added.cards.join(', ')} (Liste von ${t.added.owners} Besitzer${t.added.owners > 1 ? 'n' : ''})` : t.incomplete));
        md.push('');
    }
    const near = decks.filter(s => s.tplX >= 0.6 && s.tplX < TPL_MIN).length;
    md.push(`Knapp darunter (60–69 % gleich, nicht aussortiert): ${near} Decks.`, '');
    md.push('## Deckgröße (Hauptdeck ohne Held)', '', '| Karten | bis 2013 | davon Singleton | ab 2014 | davon Singleton |', '|---|---:|---:|---:|---:|');
    for (const b of SB) md.push(`| ${b} | ${sA[b] || 0} | ${sgA[b] || 0} | ${sBc[b] || 0} | ${sgB[b] || 0} |`);
    md.push('');

    // Chaos genauer
    const single60 = decks.filter(s => s.maxCopies === 1 && s.n >= 60 && s.n <= 150);
    const chaosTab = {};
    for (const s of single60) {
        const k = s.n === 80 ? '80' : s.n === 60 ? '60' : s.n === 75 ? '75' : s.n < 80 ? '61–79 (ohne 75)' : '81–150';
        const t = chaosTab[k] || (chaosTab[k] = { all: 0, hero: 0, name: 0, both: 0, years: {} });
        t.all++; if (s.heroChaos) t.hero++; if (HINT.chaos.test(s.name + ' ' + s.desc)) t.name++; if (s.heroChaos && HINT.chaos.test(s.name + ' ' + s.desc)) t.both++;
    }
    md.push('## Chaos vs. Dedicated Few (Singleton-Decks mit 60–150 Karten)', '', '| Größe | Decks | mit Chaos-Held | Name „Chaos“ | beides |', '|---|---:|---:|---:|---:|');
    for (const k of ['60', '61–79 (ohne 75)', '75', '80', '81–150']) if (chaosTab[k]) { const t = chaosTab[k]; md.push(`| ${k} | ${t.all} | ${t.hero} | ${t.name} | ${t.both} |`); }
    const chaosHeroDecks = decks.filter(s => s.heroChaos);
    md.push('', `Alle Decks mit Chaos-Held: ${chaosHeroDecks.length} – Größen: ` +
        Object.entries(count(chaosHeroDecks, s => s.n === 80 ? '80' : sizeB(s.n))).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(', ') +
        `; Singleton: ${chaosHeroDecks.filter(s => s.maxCopies === 1).length}.`, '');

    // Unsichere Fälle
    md.push('## Unsichere Fälle (Konfidenz niedrig), Beispiele', '');
    const low = decks.filter(s => s.conf === 'niedrig');
    const lowBy = {}; for (const s of low) (lowBy[s.format] = lowBy[s.format] || []).push(s);
    for (const [f, arr] of Object.entries(lowBy)) {
        md.push(`- **${f}** (${arr.length}): ` + arr.slice(0, 4).map(s => `${s.id} „${s.name.slice(0, 30)}“ (${s.why})`).join('; '));
    }
    md.push('');

    // Duplikate
    const ex = [...exact.values()];
    const dupGroups = ex.filter(e => e.decks.length > 1);
    const dupDecks = dupGroups.reduce((t, e) => t + e.decks.length - 1, 0);
    const multiOwner = dupGroups.filter(e => e.owners.size > 1);
    md.push('## Exakte Duplikate (gleicher Held + gleiches Hauptdeck)', '',
        `${decks.filter(s => s.n).length} Decks mit Karten ergeben ${ex.length} verschiedene Listen. ${dupGroups.length} Listen kommen mehrfach vor ` +
        `(${dupDecks} überzählige Kopien); davon ${multiOwner.length} bei verschiedenen Besitzern (Netdecks/Starter), ${dupGroups.length - multiOwner.length} nur beim selben Besitzer (Mehrfachspeicherung).`, '',
        '| Vorkommen | Besitzer | Held | Format | Karten | Jahre | häufigster Name |', '|---:|---:|---|---|---:|---|---|');
    for (const e of dupGroups.sort((a, b) => b.owners.size - a.owners.size || b.decks.length - a.decks.length).slice(0, 25)) {
        const s = e.decks[0], nm = count(e.decks, d => d.name.trim()), top = Object.entries(nm).sort((a, b) => b[1] - a[1])[0][0];
        md.push(`| ${e.decks.length} | ${e.owners.size} | ${s.heroNames.join(' + ') || '–'} | ${s.format} | ${s.n} | ${Math.min(...e.years)}–${Math.max(...e.years)} | ${top.slice(0, 40)} |`);
    }
    md.push('');

    // Meta-Pool: was für die Archetypen aussortiert wurde
    const { archs, pool, out: metaOut, stage } = meta;
    archs.forEach((a, i) => { a.id = i + 1; for (const u of a.units) for (const d of u.decks) d.archId = a.id; });
    const reasonTab = (arr) => { const m = {}; for (const s of arr) { const k = s.metaOut.startsWith('anderes Format') ? 'anderes Format (siehe Formatverteilung)' : s.metaOut; (m[k] = m[k] || [0, 0])[s.era === 'bis2013' ? 0 : 1]++; } return m; };
    const rt = reasonTab(metaOut);
    md.push('## Meta-Pool für die Archetypen', '',
        'Nur Constructed-Decks (auch Lazy Peon und PvP/Solo) gehen in die Archetypen. Aussortiert wurden, in dieser Reihenfolge:', '',
        '| Grund | bis 2013 | ab 2014 |', '|---|---:|---:|');
    for (const [k, v] of Object.entries(rt).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1])) md.push(`| ${k} | ${v[0]} | ${v[1]} |`);
    md.push(`| **im Pool** | ${pool.filter(s => s.era === 'bis2013').length} | ${pool.filter(s => s.era === 'ab2014').length} |`, '');
    fs.writeFileSync(F.md, md.join('\n'));

    // archetypen.md: Rangliste
    const A = [];
    const own = (a, e) => e ? a.era[e].o.size : a.owners.size;
    const big = archs.filter(a => a.owners.size >= MINOWN);
    const poolOwners = new Set(pool.map(s => s.owner || s.id)).size;
    const inBig = big.reduce((t, a) => t + a.decks, 0);
    A.push('# Constructed-Archetypen (tcgbrowser)', '',
        `Erzeugt ${new Date().toISOString().slice(0, 16).replace('T', ' ')} von \`node bin/tcgbanalyze.js\`. Pool: ${pool.length} Decks von ${poolOwners} Besitzern ` +
        `(${stage.units} verschiedene Listen); Aussortiertes siehe \`analyse.md\` → Meta-Pool.`, '',
        '**Verfahren:** (1) je Held Listen ab ' + SIM * 100 + ' % gleich (Anteil gemeinsamer Karten), ab ' + GRENZ * 100 + ' %, wenn beide Decknamen ein denselben Meta-Namen tragen; ' +
        'Anker = Liste mit den meisten Nachbarn, keine Ketten → ' + stage.s1 + ' Gruppen. (2) Gruppen desselben Helden mit ähnlicher Durchschnittsliste zusammengeführt ' +
        '(≥ 70 %, mit gemeinsamem Meta-Namen im Namen ≥ 45 %) → ' + stage.s2 + '. (3) Gruppen verschiedener Helden einer Klasse bei ≥ 75 % (mit Meta-Name ≥ 60 %) → ' + stage.s3 + '. ' +
        '(4) Jedes Deck dem nächsten Archetyp ab 3 Besitzern zugeordnet (gleicher Held ≥ 60 %, mit Meta-Name ≥ 50 %, anderer Held ≥ 70 %). ' +
        `Schritte 2–4 laufen zweimal (verschobene Listen je Runde: ${stage.r.join(', ')}) → ${stage.final} Gruppen. ` +
        '**Meta-Familien** fassen Archetypen desselben Helden mit gleichem Haupt-Meta-Namen zusammen, deren Karten zu verschieden zum Verschmelzen sind.', '',
        '**Meta-Namen** sind Wörter oder Wortpaare aus Decknamen, deren Decks sich in den Karten klar ähneln (Tabelle unten; ohne Stopplisten, Wörter aus dem Heldennamen nur als Etikett). ' +
        '**Signaturkarten** = Karten in ≥ 50 % der Decks, die in der Klasse sonst am seltensten sind. **Kern** = Karten in ≥ 60 % der Decks (häufigste Menge). ' +
        'Gezählt wird nach verschiedenen Besitzern (Mehrfachspeicherungen zählen einmal); „Decks“ zählt alle.', '',
        `${big.length} Archetypen mit ≥ ${MINOWN} Besitzern umfassen ${inBig} von ${pool.length} Decks (${pct(inBig, pool.length)}); der Rest sind Einzelstücke.`, '');
    const row = (a, i, e) => `| ${i + 1} | ${a.id} | ${a.title} | ${CLS_DE[a.cls] || a.cls} | ${own(a, e)} | ${e ? a.era[e].d : a.decks} | ${e ? '' : `${a.era.bis2013.o.size}/${a.era.ab2014.o.size} | `}${a.tourney.length} |`;
    A.push('## Gesamt (nach Besitzern)', '', '| # | ID | Archetyp | Klasse | Besitzer | Decks | Besitzer bis 2013/ab 2014 | Turnierlisten |', '|---:|---:|---|---|---:|---:|---|---:|');
    big.slice(0, 50).forEach((a, i) => A.push(row(a, i)));
    for (const [e, t] of [['bis2013', 'Aktive Zeit (bis 2013)'], ['ab2014', 'Post-Game (ab 2014)']]) {
        const r = big.filter(a => own(a, e) >= MINOWN).sort((a, b) => own(b, e) - own(a, e) || b.era[e].d - a.era[e].d);
        A.push('', `## ${t}`, '', '| # | ID | Archetyp | Klasse | Besitzer | Decks | Turnierlisten |', '|---:|---:|---|---|---:|---:|---:|');
        r.slice(0, 30).forEach((a, i) => A.push(row(a, i, e)));
    }
    A.push('', `## Meta-Namen aus den Decknamen (ab ${META_OWN} Besitzern je Klasse)`, '',
        'Wort oder Wortpaar im Decknamen, dessen Decks sich deutlich ähnlicher sind als zufällige Decks derselben Klasse ' +
        `(Zusammenhalt = mittlerer Anteil gemeinsamer Karten zwischen Decks verschiedener Besitzer; zählt ab ${META_LIFT * 100} Prozentpunkten über dem Grundrauschen der Klasse: ` +
        Object.entries(meta.base).filter(([c]) => c).map(([c, v]) => `${CLS_DE[c] || c} ${Math.round(v * 100)} %`).join(', ') + '). ' +
        'Ein Einzelwort fehlt, wenn ein Wortpaar mit ihm fast dieselben Besitzer hat. „Archetypen“ = wo diese Decks liegen (ID: Decks).', '',
        '| Meta-Name | Klasse | Besitzer | Decks | Zusammenhalt | häufigste Helden | Archetypen |', '|---|---|---:|---:|---:|---|---|');
    const kws = meta.keywords.filter(k => !meta.keywords.some(o => o !== k && o.cls === k.cls && o.word.includes(' ') && o.word.split(' ').includes(k.word) && o.owners >= 0.8 * k.owners));
    for (const k of kws.slice(0, 60)) {
        const ac = {}; for (const s of pool) if (s.archId && s.cls === k.cls && s.tokens.includes(k.word)) ac[s.archId] = (ac[s.archId] || 0) + 1;
        const aTop = Object.entries(ac).filter(([id]) => archs[id - 1].owners.size >= MINOWN).sort((x, y) => y[1] - x[1]).slice(0, 4);
        A.push(`| ${k.word} | ${CLS_DE[k.cls] || k.cls} | ${k.owners} | ${k.decks} | ${Math.round(k.coh * 100)} % | ${Object.entries(k.heroes).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([h, n]) => `${h} ${n}`).join(', ')} | ${aTop.map(([id, n]) => `${id}: ${n}`).join(', ') || '–'} |`);
    }
    A.push('', '## Meta-Familien (gleicher Held, gleicher Meta-Name, mehrere Varianten)', '', '| Familie | Varianten (ID: Besitzer) | Besitzer | Decks |', '|---|---|---:|---:|');
    for (const fm of meta.families.slice(0, 25)) A.push(`| ${fm.hero} – „${fm.word}“ | ${fm.archs.map(a => `${a.id}: ${a.owners.size}`).join(', ')} | ${fm.owners} | ${fm.decks} |`);
    A.push('', `## Top ${PERCLS} je Klasse`, '');
    for (const [cls, as] of [...groupBy(big, a => a.cls)].sort((x, y) => (CLS_DE[x[0]] || x[0]).localeCompare(CLS_DE[y[0]] || y[0]))) {
        A.push(`### ${CLS_DE[cls] || cls}`, '', '| # | ID | Archetyp | Besitzer | Decks | bis 2013/ab 2014 |', '|---:|---:|---|---:|---:|---|');
        as.slice(0, PERCLS).forEach((a, i) => A.push(`| ${i + 1} | ${a.id} | ${a.title} | ${a.owners.size} | ${a.decks} | ${a.era.bis2013.o.size}/${a.era.ab2014.o.size} |`));
        A.push('');
    }
    A.push('', `## Details der Top ${TOP}`, '');
    for (const a of big.slice(0, TOP)) {
        const hs = Object.entries(a.heroes).sort((x, y) => y[1] - x[1]);
        A.push(`### ${a.id}. ${a.title}`, '',
            `- ${CLS_DE[a.cls] || a.cls}; Helden: ${hs.map(([h, w]) => `${h} (${w})`).join(', ')}`,
            `- ${a.owners.size} Besitzer, ${a.decks} Decks in ${a.lists} Listen, ${a.years[0]}–${a.years[1]}; bis 2013: ${a.era.bis2013.o.size} Besitzer / ${a.era.bis2013.d} Decks, ab 2014: ${a.era.ab2014.o.size} / ${a.era.ab2014.d}`,
            `- Meta-Namen: ${a.tokShare.slice(0, 6).map(x => `${x.t} ${Math.round(x.p * 100)} %`).join(', ') || '–'}`,
            `- Signaturkarten: ${a.signature.map(cn).join(', ') || '–'}`,
            a.tourney.length ? `- Turnierlisten (${a.tourney.length}): ${a.tourney.slice(0, 4).map(n => '„' + n.slice(0, 50) + '“').join(', ')}` : '- Turnierlisten: –',
            (a.fmt.peon || a.fmt.solo || Object.keys(a.fmtNames).length) ? `- Formathinweise: ${[a.fmt.peon && `${a.fmt.peon} Lazy Peon`, a.fmt.solo && `${a.fmt.solo} Solo`, ...Object.entries(a.fmtNames).map(([k, v]) => `${v}× „${k}“ im Namen`)].filter(Boolean).join(', ')}` : null,
            `- Kern (${a.core.length} Karten, ${a.core.reduce((t, c) => t + c.q, 0)} Exemplare): ${a.core.map(c => `${c.q} ${cn(c.k)}`).join(', ')}`,
            `- Flavour: ${a.flavour.slice(0, 10).map(c => `${cn(c.k)} ${Math.round(c.p * 100)} %`).join(', ') || '–'}`,
            '', `Typischstes Deck (${Math.round(a.repSim * 100)} % zum Profil): „${a.rep.name}“ von ${a.rep.user || '?'}, ${a.rep.year}, tcgbrowser ${a.rep.id}`, '', '```',
            importList(`${a.label || a.rep.name} (tcgbrowser ${a.rep.id})`, a.rep.hero.name, a.rep.byName), '```', '');
    }
    fs.writeFileSync(F.amd, A.filter(x => x !== null).join('\n'));

    // archetypen.json: Archetypen ab MINOWN Besitzern
    const out = big.map(a => ({
        id: a.id, title: a.title, label: a.label, cls: a.cls, heroes: a.heroes, owners: a.owners.size, decks: a.decks, lists: a.lists, years: a.years,
        era: { bis2013: { owners: a.era.bis2013.o.size, decks: a.era.bis2013.d }, ab2014: { owners: a.era.ab2014.o.size, decks: a.era.ab2014.d } },
        keywords: a.tokShare.slice(0, 10).map(x => ({ word: x.t, owners: x.n, share: +x.p.toFixed(3) })),
        signature: a.signature.map(cn), tournamentLists: a.tourney, formats: a.fmt, formatNames: a.fmtNames,
        core: a.core.map(c => ({ card: cn(c.k), qty: c.q, share: +c.p.toFixed(3) })),
        flavour: a.flavour.map(c => ({ card: cn(c.k), qty: c.q, share: +c.p.toFixed(3) })),
        representative: { id: a.rep.id, name: a.rep.name, owner: a.rep.user, year: a.rep.year, size: a.rep.n, simToProfile: +a.repSim.toFixed(3) },
        deckIds: a.units.flatMap(u => u.decks.map(d => d.id)),
        import: importList(`${a.label || a.rep.name} (tcgbrowser ${a.rep.id})`, a.rep.hero.name, a.rep.byName),
        importCore: importList(`${a.label || a.heroList[0]} – Kern`, a.heroList[0], Object.fromEntries(a.core.map(c => [c.k, c.q]))),
    }));
    fs.writeFileSync(F.arch, JSON.stringify({ created: new Date().toISOString(), sim: SIM, grenz: GRENZ, pool: pool.length, archetypes: out }, null, 1));
    // formate.json: Format je Deck (für spätere Filter/Importe)
    const fmt = {};
    for (const s of decks) fmt[s.id] = { f: s.format, c: s.conf, why: s.why, meta: s.metaOut || undefined, arch: s.archId, n: s.n, hero: s.heroNames.join(' + '), year: s.year, dup: s.dupCount || 1, dupOwners: s.dupOwners || 1 };
    fs.writeFileSync(F.fmt, JSON.stringify(fmt));

    console.log(`${decks.length} Decks ausgewertet (bis 2013: ${eras.bis2013.length}, ab 2014: ${eras.ab2014.length})`);
    console.log('Formate: ' + Object.entries(count(decks, s => s.format)).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
    const cp = decks.filter(s => s.format.startsWith('Starter-Kopie')), va = decks.filter(s => s.format.startsWith('Starter-Variante'));
    console.log(`Aussortiert: ${cp.length} Starter-/Champion-Kopien (100 %), ${va.length} Varianten (70–99 %)${TPL_MISSING.size ? ' | Vorlagen-Karten ohne Zuordnung: ' + [...TPL_MISSING].join(', ') : ''}`);
    console.log(`Exakte Listen: ${ex.length}, mehrfach: ${dupGroups.length} (${multiOwner.length} bei verschiedenen Besitzern)`);
    console.log(`Meta-Pool: ${meta.pool.length} Decks, ${meta.stage.units} Listen -> Gruppen ${meta.stage.s1} -> je Held ${meta.stage.s2} -> je Klasse ${meta.stage.s3} -> nach Zuordnung ${meta.stage.final} (verschoben ${meta.stage.r.join('/')}), Familien ${meta.families.length}; ab ${MINOWN} Besitzern: ${out.length}`);
    console.log(`-> ${F.md}\n-> ${F.amd}\n-> ${F.arch}\n-> ${F.fmt}`);
}

main();
