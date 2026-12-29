// --- DECK BUILDER ---
// Deck = { id, hero, faction, class, name, cards: [Karten-IDs] }. Eigene Decks liegen im Browser (localStorage).
// Größe frei (unter/über 60 erlaubt, nur farblich markiert); max. 4 Kopien je Karte außer "Unlimited".
const DB_KEY = 'wow_tcg_custom_decks';
// Farben wie die Titelleiste der Karten: Quests orange-braun, Ausrüstung grau
const DB_TYPES = [
    { k: 'MasterHero', label: 'Master Heroes', color: '#d4a640', is: c => c.type === 'Master Hero' },     // CR 301.4: Master Heroes stehen im Deck (CR 100.1)
    { k: 'Ally', label: 'Allies', color: '#1c78b4', is: c => c.type === 'Ally' },
    { k: 'Ability', label: tr('Fähigkeiten'), color: '#9b4fd1', is: c => c.type === 'Ability' },
    { k: 'Equipment', label: tr('Ausrüstung'), color: '#8f959b', is: c => ['Weapon', 'Armor', 'Item'].includes(c.type) },
    { k: 'Quest', label: 'Quests', color: '#c8642a', is: c => c.type === 'Quest' },
    { k: 'Location', label: 'Locations', color: '#3f8f5a', is: c => c.type === 'Location' },          // Set drums
];
const dbTypeOf = c => DB_TYPES.find(t => t.is(c)) || DB_TYPES.find(t => t.k === 'Ability');
// Kosten-Kugel je Karte (icons/cost/, ausgeschnitten aus den Kartenrahmen) und ihre Farbe (Mittelwert der Kugel)
const dbOrb = c => c.type === 'Ally' ? (c.faction === 'Alliance' ? 'alliance' : c.faction === 'Horde' ? 'horde' : 'neutral')
    : c.type === 'Quest' || c.type === 'Location' ? 'quest' : ['Weapon', 'Armor', 'Item'].includes(c.type) ? 'equip' : 'ability';
const DB_ORB_COLOR = { alliance: '#1c78b4', horde: '#c41e2a', neutral: '#d0b509', ability: '#9b4fd1', equip: '#8f959b', quest: '#c8642a' };
// side: Sideboard des Decks – Ablage für Karten, die vielleicht noch ins Deck kommen (jede Karte einmal, ohne Limit, zählt nicht zum Deck)
let currentDeckBuilder = { id: null, heroId: null, name: '', cards: [], side: [] };
const DBF = { type: 'All', cost: 'all', cls: null, neutralAb: true, neutralKey: undefined, raid: false, ctx: {} };   // raid: Goldrand-Karten (Raid-/Dungeon-Decks) mit anzeigen
// Sammlung (Abschnitt SAMMLUNG unten): on = Deck-Builder zeigt die Sammlung statt des Decks; own = Besitz-Filter im Pool
const DBC = { on: false, own: 'all', cards: null, auto: false, deckF: null, collF: null };   // deckF/collF: gemerkte Filter je Modus
// Tisch-Ansicht (Test, ⋯-Menü): Deck als Kartenstapel unten statt als Liste rechts; src = angetippte Kachel für den Flug zum Stapel
const DB_TABLE = { on: false, src: null };
const DB_COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;   // Touch-Gerät: kein Ziehen
// "Show neutral abilities": standardmäßig an (aus versteckte zu viele brauchbare Karten, Nutzer 19.12.2026); ein Klick auf den
// Schalter gilt, bis sich Klasse bzw. Held wieder ändern – dann ist er wieder an
function dbNeutralSync() {
    const hero = DBC.on || dbRlFree() ? null : dbHero(), key = hero ? 'h' + hero.id : DBF.cls || '';   // Gegnerdeck: nach Klassenfilter
    if (DBF.neutralKey !== key) { DBF.neutralKey = key; DBF.neutralAb = !key; }
    const t = document.getElementById('db-neutral-ab'); if (t) t.checked = DBF.neutralAb;
    const r = document.getElementById('db-raid-cards'); if (r) r.checked = DBF.raid;
}
// Goldrand-Karten: Karten der Raid- und Dungeon-Decks (raidOnly, nicht aufzählbar in CARDS). Nur zum Ansehen, nie im Deck (dbAdd)
let DB_RAID = null;
const dbRaidCards = () => DB_RAID || (DB_RAID = Object.getOwnPropertyNames(CARDS).map(k => CARDS[k]).filter(c => c && c.raidOnly && !c.isToken).sort((a, b) => a.set - b.set || a.num - b.num));
const DB_CLASSES = ['Druid', 'Hunter', 'Mage', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior', 'Death Knight'];
const DB_CLASS_DE = { Druid: tr('Druide'), Hunter: tr('Jäger'), Mage: tr('Magier'), Paladin: 'Paladin', Priest: tr('Priester'), Rogue: tr('Schurke'), Shaman: tr('Schamane'), Warlock: tr('Hexenmeister'), Warrior: tr('Krieger'), 'Death Knight': tr('Todesritter') };
// Karte für eine Klasse spielbar (ohne Held: Fraktion/Talent noch offen)
const dbClassOk = (c, cls) => !c.allowedClasses || !c.allowedClasses.length || c.allowedClasses.includes(cls);
function loadCustomDecks() { try { return JSON.parse(localStorage.getItem(DB_KEY) || '[]').map(CU.deck); } catch (e) { return []; } }
function saveCustomDecks(list) { deckDedup(list); try { localStorage.setItem(DB_KEY, JSON.stringify(list.map(d => CU.inDeck(d) ? CU.pack(d) : d))); return true; } catch (e) { alert(tr('Speichern fehlgeschlagen: ') + e.message); return false; } }
// Deck-Übersicht: „Zuletzt“ (gespielt, erstellt, geändert – Zeitstempel je Deck-ID) und Favoriten (im Deck-Builder mit ☆ markiert)
const DECK_RECENT_KEY = 'wow_tcg_deck_recent', DECK_FAV_KEY = 'wow_tcg_deck_favs', DECK_TAB_KEY = 'wow_tcg_deck_tab';
let DOV_POP_INIT = false;   // Deck-Übersicht: Klick neben das Filter-Pop-up schließt es (einmal angemeldet)
function deckRecent() { try { return JSON.parse(localStorage.getItem(DECK_RECENT_KEY) || '{}') || {}; } catch (e) { return {}; } }
function deckRecentTouch(id) {
    if (!id) return; const r = deckRecent(); r[id] = Date.now();
    const keep = Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 60);                // nur die letzten 60 merken
    try { localStorage.setItem(DECK_RECENT_KEY, JSON.stringify(Object.fromEntries(keep))); } catch (e) {}
}
// Zeitpunkt für „Zuletzt“: gemerkt oder – bei eigenen Decks ohne Eintrag – die Erstellzeit aus der ID (custom_<ms>)
function deckRecentTime(id, r = deckRecent()) { const m = String(id).match(/^custom_(\d{12,})$/); return Math.max(r[id] || 0, m ? +m[1] : 0); }
function deckFavs() { try { return new Set(JSON.parse(localStorage.getItem(DECK_FAV_KEY) || '[]')); } catch (e) { return new Set(); } }
function deckFavToggle(id) {
    const f = deckFavs(); if (f.has(id)) f.delete(id); else f.add(id);
    try { localStorage.setItem(DECK_FAV_KEY, JSON.stringify([...f])); } catch (e) {}
    return f.has(id);
}
// Doppelte eigene Decks (gleicher Held, gleiche Karten je Anzahl, gleiches Sideboard – Name egal) entfernen: es bleibt das
// älteste (kleinste Erstellzeit in custom_<ms>), auf jedem Gerät dasselbe – so löschen zwei Geräte beim Abgleich nie beide.
// Ändert list an Ort und Stelle (das behaltene Deck rückt an den Platz des ersten), Favorit/„Zuletzt“ gehen aufs behaltene über.
// Rückgabe: Map entfernte ID → behaltenes Deck. Turnier-Decks (custom_tourney_*) bleiben unberührt.
const deckSig = d => d.hero + '#' + [...d.cards].sort().join(',') + '|' + [...new Set(d.side || [])].sort().join(',');
function deckDedup(list) {
    const gone = new Map(); if (!Array.isArray(list)) return gone;
    const born = d => { const m = String(d.id).match(/^custom_(\d+)$/); return m ? +m[1] : Infinity; };
    const older = (a, b) => born(a) - born(b) || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0);
    const keep = new Map();                                                                 // Signatur → behaltenes Deck
    for (const d of list) {
        if (!d || !d.id || !Array.isArray(d.cards) || /^custom_(tourney|meta)_/.test(String(d.id))) continue;
        const k = deckSig(d), o = keep.get(k);
        if (!o) keep.set(k, d); else if (older(d, o) < 0) { gone.set(o.id, d); keep.set(k, d); } else gone.set(d.id, o);
    }
    if (!gone.size) return gone;
    for (const [id, d] of gone) { let k = d; while (gone.has(k.id)) k = gone.get(k.id); gone.set(id, k); }
    const out = [], placed = new Set();
    for (const d of list) {
        const k = d && gone.has(d.id) ? gone.get(d.id) : d;
        if (k && k.id && placed.has(k.id)) continue;
        if (k && k.id) placed.add(k.id); out.push(k);
    }
    list.splice(0, list.length, ...out);
    try {
        const f = deckFavs(), r = deckRecent(); let fc = false, rc = false;
        for (const [id, k] of gone) {
            if (f.has(id)) { f.delete(id); f.add(k.id); fc = true; }
            if (r[id]) { r[k.id] = Math.max(r[k.id] || 0, r[id]); delete r[id]; rc = true; }
        }
        if (fc) localStorage.setItem(DECK_FAV_KEY, JSON.stringify([...f]));
        if (rc) localStorage.setItem(DECK_RECENT_KEY, JSON.stringify(r));
    } catch (e) {}
    return gone;
}
const dbHero =() => CARDS[currentDeckBuilder.heroId];
// Roguelike-Gegnerdeck in Bearbeitung (Debug-Galerie, openEnemyDeckBuilder): keine Deckbau-Regeln – Gegner spielen regelfrei (rlAnyCard)
const dbRlFree = () => !!(currentDeckBuilder && currentDeckBuilder.rlEnemy);
// CR 100.2c: Held ohne Talent – die Talent-Richtung mit den meisten Karten im Deck legt fest, Talente anderer Richtungen sind unzulässig
function dbDeckSpec(hero) {
    if (!hero || hero.talent || !currentDeckBuilder || dbRlFree()) return null;
    const n = {}; for (const id of currentDeckBuilder.cards) { const sp = CARDS[id] && cardTalentSpec(CARDS[id]); if (sp) n[sp] = (n[sp] || 0) + 1; }
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || null;
}
const dbLegal = (card, hero = dbHero(), spec = dbDeckSpec(hero)) => !!hero && (dbRlFree() || cardMatchesPlayer(card, hero) && talentReqOk(card, hero) && (!spec || !cardTalentSpec(card) || cardTalentSpec(card) === spec));
const dbMax = card => card.unlimited ? Infinity : 4;
// Kopien samt angepasster Fassungen: derselbe Kartenname, also zusammen höchstens 4 (CR 100.2b)
const dbCountAll = id => currentDeckBuilder.cards.filter(x => baseCardId(x) === baseCardId(id)).length;
const dbCount = id => currentDeckBuilder.cards.filter(x => x === id).length;
// Set-Auswahl, kompakt: Hauptsets einzeln, kleine Sets zusammengefasst (Filter und Sortierung „Set“ folgen dieser Reihenfolge).
// value: interne Set-Nummer(n) CARDS[id].set. Sets in CARDS, die hier fehlen, hängt dbSetOptions einzeln an – so fehlt nie ein Set.
const DB_SETS = [
    [1, '1 · Heroes of Azeroth', 'block1'], [2, '2 · Through the Dark Portal', 'block1'], [3, '3 · Fires of Outland', 'block1'],
    [6, '4 · March of the Legion', 'block2'], [7, '5 · Servants of the Betrayer', 'block2'], [8, '6 · The Hunt for Illidan', 'block2'],
    [9, '7 · Drums of War', 'block3'], [10, '8 · Blood of Gladiators', 'block3'], [11, '9 · Fields of Honor', 'block3'],
    [12, '10 · Scourgewar', 'block4'], [13, '11 · Wrathgate', 'block4'], [14, '12 · Icecrown', 'block4'], [30, '13 · Worldbreaker', 'block5'],
    [55, '14 · War of the Elements', 'block5'], [56, '15 · Twilight of the Dragons', 'block5'],
    [57, '16 · Throne of the Tides', 'block6'], [58, '17 · Crown of the Heavens', 'block6'], [59, '18 · Tomb of the Forgotten', 'block6'],
    [60, '19 · War of the Ancients', 'block7'], [61, '20 · Betrayal of the Guardian', 'block7'], [94, '21 · Reign of Fire', 'block7'],
    [63, 'Timewalkers', 'block7'],   // nur Helden – erscheint nur in der Sammlung
    // Klassen- und Helden-Decks 2011: neu gedruckt sind nur die Helden (cards31/32.js) – nur in der Sammlung
    ['68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,89,90,91,92', tr('Klassen- & Helden-Decks 2011'), 'promo'],
    // Raid-Loot (Onyxia, Molten Core, Magtheridon, Black Temple, Naxxramas, Icecrown Citadel, Battle of the Aspects)
    ['4,5,16,17,18,19,62,95', tr('Raid-Beute'), 'raid'],
    [33, 'Black Temple Raid', 'raid'],   // spielbare Karten aus dem Raid-Deck (Traitor-Karten), kein Loot – eigenes Set bei den Bonus-Karten
    [52, 'Dungeon Treasure', 'dungeon'],
    // Crafted-Karten aller Blöcke und Badge-Belohnungen
    ['22,21,23,24,25,26,27,35,36,37,38,39,40,64,65,66,67', 'Crafted & Badges', 'arena'],
    // fertige Starter-Decks, Arena, Feiertage/Darkmoon und Promos – jeweils nur wenige Karten
    ['31,20,34,15,28,29,41,42,43,44,45,88,93', tr('Starter, Events & Promos'), 'promo'],
];
const DB_SET_ORDER = {};   // Set-Nummer → Rang für die Sortierung
DB_SETS.forEach(([v]) => String(v).split(',').forEach(n => { if (!(n in DB_SET_ORDER)) DB_SET_ORDER[n] = Object.keys(DB_SET_ORDER).length; }));
// heroes: Helden mitzählen (Sammlung) – Sets nur aus Helden erscheinen dann auch
function dbSetOptions(heroes = false) {
    const sel = document.getElementById('db-set-filter'), cur = sel.value; while (sel.options.length > 1) sel.remove(1);
    const count = {}; Object.values(CARDS).forEach(c => { if ((heroes || c.type !== 'Hero') && !c.isToken) { const k = String(c.set || 1); count[k] = (count[k] || 0) + 1; } });
    const rest = Object.keys(count).filter(k => !(k in DB_SET_ORDER)).sort((a, b) => a - b);
    rest.forEach(k => DB_SET_ORDER[k] = Object.keys(DB_SET_ORDER).length);
    [...DB_SETS, ...rest.map(k => [k, 'Set ' + k, 'promo'])].forEach(([v, name, cls]) => {
        const n = String(v).split(',').reduce((a, k) => a + (count[k] || 0), 0); if (!n) return;
        const o = document.createElement('option'); o.value = String(v); o.className = 'set-' + cls; o.textContent = `${name} (${n})`; sel.appendChild(o);
    });
    const nCu = heroes ? 0 : CU.cards().filter(c => c.type !== 'Hero').length + cuFreeN(); if (nCu) { const o = document.createElement('option'); o.value = 'cu'; o.textContent = tr`Angepasste Karten (${nCu})`; sel.insertBefore(o, sel.options[1] || null); }
    sel.value = cur; if (sel.value !== cur) sel.value = 'all';
}
// Zusatzfilter je nach Typ – erscheinen nur, wenn der Typ gewählt ist (Waffen-/Rüstungsfilter erst mit Art Waffe/Rüstung).
// chips: feste Werte ("5+" = ab 5), select: Werte aus den passenden Karten mit Anzahl. get liefert einen Wert oder eine Liste.
const DB_RACES = ['Human', 'Dwarf', 'Gnome', 'Night Elf', 'Draenei', 'Worgen', 'Orc', 'Troll', 'Tauren', 'Undead', 'Blood Elf', 'Goblin',
    'Demon', 'Dragonkin', 'Elemental', 'Mechanical', 'Naga', 'Nerubian', 'Ogre', 'Broken', 'Vrykul', 'Murloc', 'Spirit'];
const dbRaces = c => { const t = ' ' + (c.allyTypes || []).join(' ') + ' '; return DB_RACES.filter(r => t.includes(' ' + r + ' ')); };
const dbNums = (from, top) => { const a = []; for (let i = from; i < top; i++) a.push(String(i)); return a.concat(top + '+'); };
const DB_CTX = [
    { k: 'faction', type: 'Ally', label: tr('Fraktion'), chips: [['Alliance', tr('Allianz')], ['Horde', 'Horde'], ['Neutral', tr('Neutral')]], get: c => c.faction },
    { k: 'atk', type: 'Ally', label: 'ATK', chips: dbNums(0, 7), get: c => c.atk },
    { k: 'hp', type: 'Ally', label: tr('Leben'), chips: dbNums(1, 7), get: c => c.hp },
    { k: 'acls', type: 'Ally', label: tr('Klasse'), select: tr('Alle Klassen'), get: c => c.allyClass, name: v => DB_CLASS_DE[v] || v },
    { k: 'race', type: 'Ally', label: tr('Rasse'), select: tr('Alle Rassen'), get: dbRaces },
    { k: 'dmg', type: 'Ally', label: tr('Schaden'), select: tr('Alle Schadensarten'), get: c => c.atkType },
    { k: 'eq', type: 'Equipment', label: tr('Art'), chips: [['Weapon', tr('Waffen')], ['Armor', tr('Rüstung')], ['Item', tr('Gegenstände')]], get: c => c.type },
    { k: 'strike', type: 'Equipment', eq: 'Weapon', label: 'Strike', chips: dbNums(0, 5), get: c => c.strike },
    { k: 'watk', type: 'Equipment', eq: 'Weapon', label: 'ATK', chips: dbNums(0, 5), get: c => c.atk },
    { k: 'hands', type: 'Equipment', eq: 'Weapon', label: tr('Hände'), chips: [['1', tr('Einhändig')], ['2', tr('Zweihändig')]], get: c => c.twoHanded ? '2' : '1' },
    { k: 'def', type: 'Equipment', eq: 'Armor', label: 'DEF', chips: dbNums(0, 4), get: c => c.def },
    { k: 'wsub', type: 'Equipment', eq: 'Weapon', label: tr('Waffentyp'), select: tr('Alle Waffentypen'), get: c => c.wsub },
    { k: 'asub', type: 'Equipment', eq: 'Armor', label: tr('Rüstungsart'), select: tr('Alle Rüstungsarten'), get: c => c.asub },
    { k: 'slot', type: 'Equipment', label: 'Slot', select: tr('Alle Slots'), get: c => c.slot || '-', name: v => v === '-' ? tr('ohne Slot') : v },
    { k: 'school', type: 'Ability', label: tr('Talentbaum'), select: tr('Alle Talentbäume'), get: c => c.school || '-', name: v => v === '-' ? tr('ohne Talentbaum') : v },
    { k: 'abk', type: 'Ability', label: tr('Art'), chips: [['instant', 'Instant'], ['ongoing', 'Ongoing']], get: c => [c.instant && 'instant', c.ongoing && 'ongoing'] },
];
const dbCtxVals = (f, c) => [].concat(f.get(c)).filter(v => v != null && v !== false && v !== '').map(String);
const dbCtxHit = (f, c, v) => { const vals = dbCtxVals(f, c); return v.endsWith('+') ? vals.some(x => +x >= parseInt(v)) : vals.includes(v); };
const dbCtxShown = () => DB_CTX.filter(f => f.type === DBF.type && (!f.eq || DBF.ctx.eq === f.eq));
// Zusatzfilter zeichnen: Chips ohne passende Karte sind abgeblendet, Auswahllisten zeigen nur vorhandene Werte (mit Anzahl)
function renderDBCtx(base) {
    const box = document.getElementById('db-ctx'); if (!box) return;
    const shown = dbCtxShown(); box.innerHTML = ''; box.style.display = shown.length ? '' : 'none';
    const chipRow = document.createElement('div'), selRow = document.createElement('div');
    chipRow.className = 'db-ctx-chips'; selRow.className = 'db-fp-row db-ctx-sels';
    shown.forEach(f => {
        const others = base.filter(c => shown.every(g => g === f || !DBF.ctx[g.k] || dbCtxHit(g, c, DBF.ctx[g.k])));
        const cur = DBF.ctx[f.k] || '';
        if (f.chips) {
            const row = document.createElement('div'); row.className = 'db-ctx-row';
            row.innerHTML = `<span class="db-ctx-lbl">${esc(f.label)}</span>`;
            const chips = document.createElement('div'); chips.className = 'db-chips';
            [['', tr('Alle')], ...f.chips.map(x => Array.isArray(x) ? x : [x, x])].forEach(([v, l]) => {
                const b = document.createElement('button'); b.textContent = l; b.dataset.ctx = f.k; b.dataset.v = v;
                if (v === cur) b.className = 'on'; else if (v && !others.some(c => dbCtxHit(f, c, v))) b.className = 'empty';
                chips.appendChild(b);
            });
            row.appendChild(chips); chipRow.appendChild(row);
        } else {
            const n = {}; others.forEach(c => dbCtxVals(f, c).forEach(v => n[v] = (n[v] || 0) + 1));
            const nm = v => f.name ? f.name(v) : v;
            const keys = Object.keys(n).sort((a, b) => (f.k === 'race' ? DB_RACES.indexOf(a) - DB_RACES.indexOf(b) : 0) || nm(a).localeCompare(nm(b)));
            if (cur && !keys.includes(cur)) keys.unshift(cur);
            const sel = document.createElement('select'); sel.dataset.ctx = f.k; sel.title = f.label; if (cur) sel.className = 'on';
            sel.innerHTML = `<option value="">${esc(f.select)}</option>` + keys.map(v => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(nm(v))} (${n[v] || 0})</option>`).join('');
            selRow.appendChild(sel);
        }
    });
    if (chipRow.children.length) box.appendChild(chipRow);
    if (selRow.children.length) box.appendChild(selRow);
}
function dbCtxSet(k, v) {
    if (v && DBF.ctx[k] !== v) DBF.ctx[k] = v; else delete DBF.ctx[k];          // aktiven Chip nochmal klicken: aus
    if (k === 'eq') DB_CTX.forEach(f => { if (f.eq) delete DBF.ctx[f.k]; });     // Art gewechselt: Waffen-/Rüstungsfilter fallen weg
    renderDBPool();
}

// Öffnen: leer, mit einem bestehenden Deck (bearbeiten) oder als Kopie eines Start-Decks
// DB_RET: wohin „Schließen“ zurückführt – 'ov' = Deck-Übersicht (von dort geöffnet), sonst dorthin, wo man war.
// DO_TO_DB setzt die Übersicht kurz vor dem Öffnen; ein Wechsel innerhalb des offenen Builders (Neu, Laden) behält das Ziel.
let DB_RET = null, DO_TO_DB = false;
function openDeckBuilder(deck = null, asCopy = false) {
    const modal = document.getElementById("deck-builder-modal");
    if (modal.style.display !== 'flex') DB_RET = DO_TO_DB ? 'ov' : null;
    DO_TO_DB = false;
    modal.style.display = "flex";
    CUI.free = null; dbSetOptions(DBC.on);                                                                   // neue angepasste Karten aus der Kartenschmiede
    dbLayoutApply();
    collSetMode(false, true);
    // Neues Deck: weder Klasse noch Held gewählt – alle Karten sichtbar
    if (deck) currentDeckBuilder = { id: asCopy ? null : deck.id, heroId: deck.hero, name: asCopy ? tr`${deck.name} (Kopie)` : deck.name, cards: [...deck.cards], side: [...new Set(deck.side || [])], by: asCopy ? null : dbDeckAuthor(deck),
        pubId: asCopy ? null : deck.pubId || null, view: !asCopy && deck.pubId ? dbViewSig(deck.hero, deck.name, deck.cards) : null };   // view: öffentliches Deck nur angesehen (noch nicht gespeichert)
    else currentDeckBuilder = { id: null, heroId: null, name: '', cards: [], side: [] };
    dbRlUi();                                                                               // normaler Deck-Builder: Knöpfe des Gegnerdeck-Modus weg
    DBF.cls = dbHero() ? dbHero().class : null;
    if (typeof coachReset === 'function') coachReset();
    document.getElementById("db-name").value = currentDeckBuilder.name;
    dbFavSync();
    renderDBAll();
}
// Roguelike-Gegnerdeck bearbeiten (Debug-Galerie, Nutzer 15.12.2026): gleicher Deck-Builder ohne Deckbau-Regeln (fremde Klasse/Fraktion,
// Talent, Hero Required). Speichern geht an o.save(heroId, cards) statt an die eigenen Decks, „Original“ an o.reset() (beide Promise;
// reset liefert { hero, cards } aus dem Code), Schließen ruft o.onClose. Import/Export (Kartenliste) wie gewohnt.
function openEnemyDeckBuilder(deck, o) {
    openDeckBuilder(deck);
    Object.assign(currentDeckBuilder, { id: null, rlEnemy: o, rlSig: dbRlSig() });
    dbRlUi();
    renderDBAll();
}
const dbRlSig = () => currentDeckBuilder.heroId + '|' + currentDeckBuilder.cards.join();
function dbRlUi() {
    const o = currentDeckBuilder.rlEnemy, on = !!o;
    ['db-new-btn', 'db-load-btn', 'db-fav-btn', 'db-save-btn', 'db-coll-btn'].forEach(id => { const b = document.getElementById(id); if (b) b.style.display = on ? 'none' : ''; });
    document.getElementById('db-name').readOnly = on;
    let rb = document.getElementById('db-rl-reset');
    if (on && !rb) {
        rb = document.createElement('button'); rb.id = 'db-rl-reset';
        document.getElementById('db-save-only-btn').before(rb);
    }
    if (rb) {
        rb.style.display = on ? '' : 'none';
        rb.textContent = tr('Original'); rb.title = tr('Deck aus dem Code wiederherstellen (bearbeitete Fassung löschen)');
        rb.disabled = !(on && o.edited());
        rb.onclick = () => uiConfirm(tr('Original'), tr('Bearbeitete Fassung löschen und das Deck aus dem Code wiederherstellen?'), tr('Wiederherstellen'), () => {
            o.reset().then(d => {
                if (!d) { dbFlash(DB_RL_FAIL()); return; }
                Object.assign(currentDeckBuilder, { heroId: d.hero, cards: d.cards.slice() }); currentDeckBuilder.rlSig = dbRlSig();
                DBF.cls = dbHero() ? dbHero().class : null;
                dbRlUi(); renderDBAll(); dbFlash(tr('Original wiederhergestellt'));
            });
        });
    }
}
const DB_RL_FAIL = () => tr('Speichern fehlgeschlagen – läuft das Spiel über den lokalen Spiel-Server (nach dem Update neu gestartet)?');
// Speichern in js/rl_enemy_decks.js (über den lokalen Server); Promise → true bei Erfolg
function dbRlSave() {
    const hero = dbHero(), o = currentDeckBuilder.rlEnemy, n = currentDeckBuilder.cards.length, sig = dbRlSig();
    if (!hero) { dbFlash(tr('Wähle zuerst rechts oben einen Helden.')); return Promise.resolve(false); }
    if (!n) { dbFlash(tr('Das Deck ist leer.')); return Promise.resolve(false); }
    return o.save(hero.id, currentDeckBuilder.cards.slice()).then(ok => {
        if (!ok) { dbFlash(DB_RL_FAIL()); return false; }
        currentDeckBuilder.rlSig = sig; dbRlUi();
        dbFlash(tr`Gegnerdeck gespeichert (${n} Karten) in js/rl_enemy_decks.js – mit dem nächsten Commit gilt es für alle`);
        return true;
    });
}
function dbRlClose() {
    const o = currentDeckBuilder.rlEnemy;
    const done = () => { document.getElementById("deck-builder-modal").style.display = "none"; dbHoverHide(); closeDBHeroPicker(); if (o.onClose) o.onClose(); };
    if (dbRlSig() === currentDeckBuilder.rlSig) { done(); return; }
    openDecisionModal(tr('Gegnerdeck'), esc(tr('Das Deck hat ungespeicherte Änderungen. Vorher speichern?')), [
        { label: tr('Speichern'), cls: 'success', action: () => { dbRlSave().then(ok => { if (ok) done(); }); } },
        { label: tr('Verwerfen'), cls: 'danger', action: done },
        { label: tr('Abbrechen'), action: () => {} }]);
}
function renderDBAll() { renderDBHero(); renderDBPool(); renderDBDeck(); }
// Klassen-Leiste und Helden-Bilder
function renderDBHero() {
    const bar = document.getElementById("db-class-bar"); bar.innerHTML = '';
    const all = document.createElement('button'); all.className = 'db-class all' + (DBF.cls ? '' : ' on');
    all.innerHTML = tr('<span class="db-class-all">✦</span><small>Alle</small>'); all.title = tr('Alle Klassen');
    all.onclick = () => { DBF.cls = null; if (!DBC.on && !dbRlFree()) currentDeckBuilder.heroId = null; renderDBAll(); };   // Gegnerdeck: Held bleibt
    bar.appendChild(all);
    DB_CLASSES.forEach(cls => {
        const b = document.createElement('button'); b.className = 'db-class' + (DBF.cls === cls ? ' on' : ''); b.title = DB_CLASS_DE[cls];
        b.innerHTML = `<img src="${CLASS_ICONS[cls]}" alt=""><small>${DB_CLASS_DE[cls]}</small>`;
        b.onclick = () => {
            DBF.cls = DBF.cls === cls ? null : cls;                                   // nochmal klicken: Filter aus
            const h = dbHero(); if (!DBC.on && !dbRlFree() && h && !hasHeroClass(h, DBF.cls)) currentDeckBuilder.heroId = null;
            renderDBAll();
        };
        bar.appendChild(b);
    });
    // Heldenfeld rechts oben: leer = Feld „Held“, sonst das Heldenbild; Klick öffnet die Auswahl
    const slot = document.getElementById("db-hero-slot"); slot.innerHTML = ''; const h = dbHero();
    slot.className = h ? 'has' : '';
    if (h) {
        slot.insertAdjacentHTML('beforeend', tr`<div class="db-hs-info"><b>${esc(h.name)}</b><span>${esc(DB_CLASS_DE[h.class] || h.class)}</span><span>${esc(h.faction)}${h.talent ? ' · ' + esc(h.talent) : ''}</span><small>Klicken zum Wechseln</small></div>`);
        const card = document.createElement('div'); card.className = 'db-hs-card';
        const n = createCardDOM({ ...h, uid: 'db_hero_' + h.id }, false, null, { stats: false, noDamage: true }); n.style.setProperty('--cw', '100%');
        card.appendChild(n); slot.appendChild(card);
    } else slot.innerHTML = tr('<div class="db-hs-card empty">Held</div><div class="db-hs-info"><b>Held wählen</b><span class="db-hs-hint">Klicken: alle Helden mit Bild.<br>Der Held legt Klasse, Fraktion und Talent fest.</span></div>');
    slot.onclick = () => openDBHeroPicker(!!DBF.cls);
    document.getElementById('db-hero-row').classList.toggle('nohero', !h);
    // Tisch-Ansicht: großes Heldenbild im Hintergrund (normale Karte, nicht Extended Art – der Ausschnitt zeigt den Helden)
    const bg = document.getElementById('db-hero-bg');
    if (bg) bg.style.backgroundImage = h ? getImageCandidates(h.id, 'full').filter(u => !/\(EA\)\./.test(u)).slice(0, 3).map(u => `url("${u}")`).join(', ') : '';
    dbSpecSync();
}
// Talent neben dem Helden: das des Helden oder – bei Helden ohne Talent – die Richtung der Talentkarten im Deck (CR 100.2c)
function dbSpecSync() {
    const el = document.getElementById('db-spec'); if (!el) return;
    const h = dbHero(), sp = h ? h.talent || dbDeckSpec(h) : null;
    el.textContent = sp || ''; el.style.display = sp ? '' : 'none';
    // Ersteller eines öffentlichen Decks: „von …“, Klick öffnet die Deck-Übersicht mit allen seinen öffentlichen Decks
    const by = document.getElementById('db-by'), a = currentDeckBuilder.by;
    if (by) { by.style.display = a ? '' : 'none'; by.innerHTML = a ? esc(tr`von ${a}`) + ' ›' : '';
        by.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); dbLeaveDeck(() => { DB_RET = null; dbHide(); openDeckOverview({ by: a }); }); }; }
}
// Ersteller eines übernommenen öffentlichen Decks (gemerkt beim Übernehmen, sonst aus der geladenen Liste); Meta-Decks sind von tcgbrowser
function dbDeckAuthor(d) {
    if (!d) return null; if (d.by) return d.by;
    if (isMetaDeck(d) && !isPveDeck(d)) return 'tcgbrowser';
    const m = String(d.id || '').match(/^custom_pub_(.+)$/), p = m && typeof pubAll === 'function' && pubAll().find(x => x.pid === m[1]);
    return (p && p.by) || null;
}
// Auswahl aller Helden mit Bildern. Filterleiste oben: Klasse (Icons), Talent (nur bei gewählter Klasse), Fraktion (Allianz/Horde)
// und Suche (Name, Talent, Kartentext) – das Raster passt sich sofort an. Beim Öffnen gilt der Klassenfilter des Deck-Builders.
// Liegen schon Karten im Deck, zeigt die Auswahl nur Helden, die alle diese Karten spielen dürfen (Knopf „Alle Helden anzeigen“).
const HPF = { cls: null, spec: null, fac: null, q: '', all: false, fit: null };
// Helden, mit denen das aktuelle Deck gültig wäre (dbLegal je Karte, CR 100.2c Talent-Richtung); null = Deck leer
function dbFittingHeroes() {
    const ids = [...new Set(currentDeckBuilder.cards)].filter(id => CARDS[id]); if (!ids.length || dbRlFree()) return null;
    const keep = currentDeckBuilder.heroId, fit = new Set();
    try {
        for (const h of [...Object.values(CARDS), ...CU.cards()]) {
            if (h.type !== 'Hero' || h.isToken) continue;
            currentDeckBuilder.heroId = h.id;   // dbDeckSpec/dbLegal lesen den Helden des Builders
            if (!talentMixErr(h, currentDeckBuilder.cards) && ids.every(id => dbLegal(CARDS[id], h))) fit.add(h.id);
        }
    } finally { currentDeckBuilder.heroId = keep; }
    return fit;
}
function openDBHeroPicker(byClass) {
    Object.assign(HPF, { cls: byClass ? DBF.cls : null, spec: null, fac: null, q: '', all: false, fit: dbFittingHeroes() });
    const bar = document.getElementById('db-hp-filter'); bar.innerHTML = '';
    const clsBox = document.createElement('div'); clsBox.className = 'db-hp-fgroup';
    DB_CLASSES.forEach(cls => {
        const b = document.createElement('button'); b.className = 'db-hp-ico'; b.dataset.cls = cls; b.title = DB_CLASS_DE[cls];
        b.innerHTML = `<img src="${CLASS_ICONS[cls]}" alt="">`; b.onclick = () => { HPF.cls = HPF.cls === cls ? null : cls; HPF.spec = null; renderDBHeroGrid(); };
        clsBox.appendChild(b);
    });
    const facBox = document.createElement('div'); facBox.className = 'db-hp-fgroup';
    [['Alliance', tr('Allianz'), 'alliance'], ['Horde', 'Horde', 'horde']].forEach(([f, l, ic]) => {
        const b = document.createElement('button'); b.className = 'db-hp-ico db-hp-fac'; b.dataset.fac = f; b.title = l;
        b.innerHTML = `<img src="icons/cost/${ic}.png" alt=""><span>${esc(l)}</span>`; b.onclick = () => { HPF.fac = HPF.fac === f ? null : f; renderDBHeroGrid(); };
        facBox.appendChild(b);
    });
    const q = document.createElement('input'); q.type = 'text'; q.className = 'db-hp-search'; q.placeholder = tr('Held suchen…');
    q.oninput = () => { HPF.q = q.value.trim().toLowerCase(); renderDBHeroGrid(); };
    const specBox = document.createElement('div'); specBox.className = 'db-hp-fgroup'; specBox.id = 'db-hp-specs';   // Talente: renderDBHeroGrid
    bar.append(clsBox, specBox, facBox, q);
    const tools = document.getElementById('db-hp-tools'); tools.innerHTML = '';
    if (HPF.fit) { const b = document.createElement('button'); b.id = 'db-hp-all'; b.onclick = () => { HPF.all = !HPF.all; renderDBHeroGrid(); }; tools.appendChild(b); }
    if (dbHero()) { const b = document.createElement('button'); b.textContent = tr('Kein Held'); b.onclick = () => { currentDeckBuilder.heroId = null; closeDBHeroPicker(); renderDBAll(); }; tools.appendChild(b); }
    renderDBHeroGrid();
    document.getElementById('db-hero-picker').style.display = 'flex';
    const on = document.querySelector('#db-hp-grid .db-hero-tile.on'); if (on) on.scrollIntoView({ block: 'center' });
}
function renderDBHeroGrid() {
    const grid = document.getElementById('db-hp-grid'); grid.innerHTML = ''; grid.scrollTop = 0;
    const { cls, spec, fac, q } = HPF, fit = HPF.all ? null : HPF.fit;
    document.querySelectorAll('#db-hp-filter [data-cls]').forEach(b => b.classList.toggle('on', b.dataset.cls === cls));
    document.querySelectorAll('#db-hp-filter [data-fac]').forEach(b => b.classList.toggle('on', b.dataset.fac === fac));
    const allBtn = document.getElementById('db-hp-all');
    if (allBtn) { allBtn.textContent = HPF.all ? tr('Nur passende Helden') : tr('Alle Helden anzeigen'); allBtn.classList.toggle('on', HPF.all); }
    // Talent-Filter nur mit gewählter Klasse: die drei Talente der Klasse (ohne Traitor), nach Name
    const specBox = document.getElementById('db-hp-specs'); specBox.innerHTML = '';
    if (cls) {
        const specs = [...new Set(Object.values(CARDS).filter(c => c.type === 'Hero' && !c.isToken && c.class === cls && c.talent && c.talent !== 'Traitor').map(c => c.talent))].sort();
        specs.forEach(sp => {
            const b = document.createElement('button'); b.className = 'db-hp-ico db-hp-spec' + (spec === sp ? ' on' : ''); b.textContent = sp;
            b.onclick = () => { HPF.spec = HPF.spec === sp ? null : sp; renderDBHeroGrid(); };
            specBox.appendChild(b);
        });
    }
    specBox.style.display = specBox.children.length ? '' : 'none';
    const heroes = [...Object.values(CARDS), ...CU.cards()].filter(c => c.type === 'Hero' && !c.isToken && (!cls || hasHeroClass(c, cls)) && (!cls || !spec || c.talent === spec) && (!fac || c.faction === fac)
            && (!fit || fit.has(c.id))
            && (!q || [c.name, cardDe(c), c.talent, c.text, ...heroClasses(c), ...heroClasses(c).map(k => DB_CLASS_DE[k])].some(x => x && String(x).toLowerCase().includes(q))))
        .sort((a, b) => (a.class || '').localeCompare(b.class || '') || !!b.own - !!a.own || (a.set || 1) - (b.set || 1) || cardByNm(a, b));
    document.getElementById('db-hp-title').textContent = tr`Held wählen · ${heroes.length} Helden${cls ? ' · ' + (DB_CLASS_DE[cls] || cls) : ''}${cls && spec ? ' · ' + spec : ''}${fit ? tr(' · passend zum Deck') : ''}`;
    if (!heroes.length) grid.insertAdjacentHTML('beforeend', `<div class="db-hp-none">${esc(fit ? tr('Kein Held passt zum Filter und zu den Karten im Deck.') : tr('Kein Held passt zum Filter.'))}</div>`);
    let lastCls = null;
    heroes.forEach(h => {
        if (!cls && h.class !== lastCls) { lastCls = h.class; grid.insertAdjacentHTML('beforeend', `<div class="db-hp-cls"><img src="${CLASS_ICONS[h.class]}" alt="">${esc(DB_CLASS_DE[h.class] || h.class)}</div>`); }
        const t = document.createElement('div'); t.className = 'db-hero-tile' + (h.id === currentDeckBuilder.heroId ? ' on' : '');
        const n = createCardDOM({ ...h, uid: 'db_hp_' + h.id }, false, null, { stats: false, noDamage: true }); n.style.setProperty('--cw', '100%');
        t.appendChild(n);
        t.title = `${h.name} – ${DB_CLASS_DE[h.class] || h.class}, ${h.faction}, ${h.talent || ''}`;
        t.onclick = () => { currentDeckBuilder.heroId = h.id; DBF.cls = h.class; closeDBHeroPicker(); renderDBAll(); };
        grid.appendChild(t);
    });
    dbImgQueue(grid, [...grid.querySelectorAll('img.card-image-layer')]);
}
// Bilder einer langen Liste (Heldenwahl) nach Nähe zum Sichtbereich laden statt alle auf einmal von oben nach unten:
// höchstens 8 gleichzeitig, das nächste ist jeweils das gerade nächstgelegene – beim Scrollen sind die Reihen so schon da.
// Fertige Bilder werden vorab dekodiert. Neues Zeichnen der Liste beendet die alte Schlange.
function dbImgQueue(box, imgs) {
    const tok = box._iq = (box._iq || 0) + 1;
    const pend = imgs.filter(i => !(i.complete && i.naturalWidth) && i.getAttribute('src')).map(i => { const s = i.getAttribute('src'); i.removeAttribute('src'); return { i, s, y: null }; });
    let active = 0;
    const run = () => {
        if (box._iq !== tok || !box.clientHeight) { if (box._iq === tok) setTimeout(run, 100); return; }   // noch unsichtbar: gleich nochmal
        const c = box.scrollTop + box.clientHeight / 2;
        while (active < 8 && pend.length) {
            let bi = 0, bd = Infinity;
            const top = box.getBoundingClientRect().top - box.scrollTop;
            pend.forEach((p, k) => { if (p.y === null) p.y = p.i.getBoundingClientRect().top - top; const d = Math.abs(p.y - c); if (d < bd) { bd = d; bi = k; } });
            const p = pend.splice(bi, 1)[0]; active++;
            let fin = false; const done = () => { if (fin) return; fin = true; active--; if (p.i.complete && p.i.naturalWidth) p.i.decode().catch(() => {}); run(); };
            p.i.addEventListener('load', done, { once: true }); p.i.addEventListener('error', done, { once: true });
            p.i.src = p.s;
        }
    };
    requestAnimationFrame(run);
}
function closeDBHeroPicker() { document.getElementById('db-hero-picker').style.display = 'none'; }
document.getElementById('db-hp-close').onclick = closeDBHeroPicker;
document.getElementById('db-hero-picker').addEventListener('click', e => { if (e.target.id === 'db-hero-picker') closeDBHeroPicker(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('db-hero-picker').style.display === 'flex') closeDBHeroPicker(); });
document.getElementById("db-name").addEventListener('input', (e) => { currentDeckBuilder.name = e.target.value; });
document.getElementById("db-search").addEventListener('input', renderDBPool);
document.getElementById('db-raid-cards').addEventListener('change', (e) => { DBF.raid = e.target.checked; renderDBPool(); });
document.getElementById("db-set-filter").addEventListener('change', renderDBPool);
document.getElementById("db-neutral-ab").addEventListener('change', (e) => { DBF.neutralAb = e.target.checked; renderDBPool(); });
document.getElementById("db-sort").addEventListener('change', renderDBPool);
['db-type-chips', 'db-cost-chips'].forEach(id => document.getElementById(id).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.type) { if (DBF.type !== b.dataset.type) DBF.ctx = {}; DBF.type = b.dataset.type; } else DBF.cost = b.dataset.cost;
    b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    renderDBPool();
}));

document.getElementById('db-ctx').addEventListener('click', (e) => { const b = e.target.closest('button[data-ctx]'); if (b) dbCtxSet(b.dataset.ctx, b.dataset.v); });
document.getElementById('db-ctx').addEventListener('change', (e) => { if (e.target.dataset.ctx) dbCtxSet(e.target.dataset.ctx, e.target.value); });
dbSetOptions();

function renderDBPool() {
    const hero = DBC.on ? null : dbHero(), own = DBC.on ? DBC.own : 'all';   // Sammlungsfilter nur im Sammlungs-Modus
    const search = document.getElementById("db-search").value.trim().toLowerCase();
    const set = document.getElementById("db-set-filter").value, sort = document.getElementById("db-sort").value;
    const poolBox = document.getElementById("db-pool-cards"); poolBox.innerHTML = "";
    dbNeutralSync();
    const spec = dbDeckSpec(hero);
    const base = [...Object.values(CARDS), ...(DBC.on ? [] : CU.cards())].filter(card => {
        if (card.isToken) return false;
        if (set === 'cu' ? !card.cu : set !== 'all' && card.own) return false;
        const isH = card.type === 'Hero';   // Helden nur in der Sammlung (Typ „Alle“ oder „Helden“)
        if (isH ? !(DBC.on && (DBF.type === 'All' || DBF.type === 'Hero')) : DBF.type === 'Hero') return false;
        if (!DBF.neutralAb && card.type === 'Ability' && !(card.allowedClasses || []).length) return false;   // neutrale Fähigkeiten
        // Held > Klasse > alle Karten; Gegnerdeck-Modus (regelfrei): der Klassenfilter oben entscheidet, „Alle“ zeigt jede Karte (Nutzer 15.12.2026)
        if (hero && !dbRlFree() ? !dbLegal(card, hero, spec) : DBF.cls && (isH ? !hasHeroClass(card, DBF.cls) : !dbClassOk(card, DBF.cls))) return false;
        if (!isH && DBF.type !== 'All' && DBF.type !== 'Hero' && dbTypeOf(card).k !== DBF.type) return false;
        if (own !== 'all') { const k = collN(card.id); if (own === 'have' ? !k : own === 'miss' ? k : k <= 4) return false; }
        if (DBF.cost !== 'all') { const c = card.type === 'Quest' || card.type === 'Location' || isH ? -1 : (card.cost || 0); if (DBF.cost === '7' ? c < 7 : c !== +DBF.cost) return false; }
        if (set !== 'all' && set !== 'cu' && !set.split(',').includes(String(card.set || 1))) return false;
        if (search && !card.name.toLowerCase().includes(search) && !(card.text || '').toLowerCase().includes(search) && !(card.typeLine || '').toLowerCase().includes(search) && !cardDe(card).includes(search)) return false;
        return true;
    });
    if (set === 'cu' && !DBC.on && cuFreeN()) {                                            // freie Karten aus der Kartenschmiede: nur ansehen (⚠)
        if (!CUI.free) cuFreeLoad().then(() => { if (document.getElementById('db-set-filter').value === 'cu') renderDBPool(); }, () => {});
        else base.push(...CUI.free.filter(c => (DBF.type === 'All' || (DBF.type !== 'Hero' && dbTypeOf(c) && dbTypeOf(c).k === DBF.type)) && (DBF.cost === 'all' || (DBF.cost === '7' ? c.cost >= 7 : c.cost === +DBF.cost)) && (!search || (c.name + ' ' + c.text).toLowerCase().includes(search))));
    }
    // Goldrand-Karten stehen als Block vorn, unabhängig von Held und Klasse; Suche, Typ und Kosten gelten auch für sie
    const raid = !DBF.raid || set !== 'all' || own !== 'all' ? [] : dbRaidCards().filter(c => {
        const tk = c.type === 'Hero' ? 'Hero' : (DB_TYPES.find(t => t.is(c)) || {}).k;
        if (DBF.type !== 'All' && tk !== DBF.type) return false;
        if (DBF.cost !== 'all' && (['Quest', 'Location', 'Hero'].includes(c.type) || (DBF.cost === '7' ? (c.cost || 0) < 7 : (c.cost || 0) !== +DBF.cost))) return false;
        if (!dbCtxShown().every(f => !DBF.ctx[f.k] || dbCtxHit(f, c, DBF.ctx[f.k]))) return false;
        return !search || [c.name, c.text, c.typeLine].some(x => (x || '').toLowerCase().includes(search));
    });
    const ctx = dbCtxShown().filter(f => DBF.ctx[f.k]);
    const list = ctx.length ? base.filter(c => ctx.every(f => dbCtxHit(f, c, DBF.ctx[f.k]))) : base;
    renderDBCtx(base);
    const typeIdx = c => c.type === 'Hero' ? -1 : DB_TYPES.indexOf(dbTypeOf(c));
    const setNum = c => [DB_SET_ORDER[c.set || 1] ?? 999, c.set ? c.num : c.id];   // Set 1 hat keine eigene Nummer: ID = Kartennummer
    list.sort((a, b) => sort === 'set' ? (setNum(a)[0] - setNum(b)[0] || setNum(a)[1] - setNum(b)[1])
        : sort === 'name' ? cardByNm(a, b) : sort === 'type' ? (typeIdx(a) - typeIdx(b) || (a.cost || 0) - (b.cost || 0) || cardByNm(a, b))
        : ((a.type === 'Quest' || a.type === 'Location' ? 99 : a.cost || 0) - (b.type === 'Quest' || b.type === 'Location' ? 99 : b.cost || 0) || cardByNm(a, b)));
    list.unshift(...raid);
    document.getElementById("db-pool-count").textContent = tr`${list.length} Karten`;
    // Virtuelle Liste: nur die sichtbaren Reihen (plus eine Bildschirmhöhe davor/danach) liegen im DOM, Platzhalter
    // oben/unten halten die volle Höhe – der Scrollbalken stimmt von Anfang an, Bilder außerhalb werden freigegeben
    DB_POOL.tiles.forEach(t => dbTileImg(t, null));   // alte Liste: offene Downloads beenden
    DB_POOL.list = list; DB_POOL.tiles.clear(); DB_POOL.from = DB_POOL.to = 0; DB_POOL.fast = false; poolBox.scrollTop = DB_POOL.lastSt = 0;   // Rücksprung nach oben ist kein Sprung
    collPoolCount();
    DB_POOL.top = document.createElement('div'); DB_POOL.bot = document.createElement('div');
    DB_POOL.top.className = DB_POOL.bot.className = 'db-pool-pad';
    poolBox.append(DB_POOL.top, DB_POOL.bot);
    dbPoolFx(poolBox);
    dbPoolLayout(poolBox);
    dbChipsRender();
}
// Aktive Filter als Chips unter der Suche (× nimmt einen weg). Die Klasse zählt nur ohne Held – mit Held folgt sie ihm.
// ⊗ in der Suchleiste erscheint, sobald Text oder ein Filter gesetzt ist, und setzt beides zurück.
function dbActiveFilters() {
    const out = [], set = document.getElementById('db-set-filter');
    const lbl = sel => { const b = document.querySelector(sel + ' button.on'); return b ? b.textContent : ''; };
    if (!DBC.on && DBF.cls && !dbHero()) out.push({ l: DB_CLASS_DE[DBF.cls] || DBF.cls, off: () => { DBF.cls = null; } });
    if (DBC.on && DBF.cls) out.push({ l: DB_CLASS_DE[DBF.cls] || DBF.cls, off: () => { DBF.cls = null; } });
    if (DBF.type !== 'All') out.push({ l: lbl('#db-type-chips'), off: () => { DBF.type = 'All'; DBF.ctx = {}; } });
    dbCtxShown().filter(f => DBF.ctx[f.k]).forEach(f => {
        const v = DBF.ctx[f.k], ch = f.chips && f.chips.map(x => Array.isArray(x) ? x : [x, x]).find(x => x[0] === v);
        out.push({ l: `${f.label} ${ch ? ch[1] : f.name ? f.name(v) : v}`, off: () => { delete DBF.ctx[f.k]; if (f.k === 'eq') DB_CTX.forEach(g => { if (g.eq) delete DBF.ctx[g.k]; }); } });
    });
    if (DBF.raid) out.push({ l: tr('Raid- & Dungeon-Karten'), off: () => { DBF.raid = false; } });
    if (DBF.cost !== 'all') out.push({ l: tr`Kosten ${DBF.cost === '7' ? '7+' : DBF.cost}`, off: () => { DBF.cost = 'all'; } });
    if (set.value !== 'all') out.push({ l: (set.selectedOptions[0] || {}).textContent.replace(/\s*\(\d+\)$/, ''), off: () => { set.value = 'all'; } });
    return out;
}
function dbFilterUiSync() {
    document.querySelectorAll('#db-type-chips button').forEach(x => x.classList.toggle('on', x.dataset.type === DBF.type));
    document.querySelectorAll('#db-cost-chips button').forEach(x => x.classList.toggle('on', x.dataset.cost === DBF.cost));
    if (window.dbFilterBadge) dbFilterBadge();
}
function dbChipsRender() {
    const box = document.getElementById('db-fchips'); if (!box) return;
    const fs = dbActiveFilters(); box.innerHTML = '';
    fs.forEach(f => {
        const c = document.createElement('button'); c.className = 'db-fchip'; c.title = tr('Filter entfernen');
        c.innerHTML = `${esc(f.l)}<i>✕</i>`;
        c.onclick = () => { f.off(); dbFilterUiSync(); renderDBAll(); };
        box.appendChild(c);
    });
    box.classList.toggle('on', fs.length > 0);
    const q = document.getElementById('db-search').value.trim();
    document.getElementById('db-search-box').classList.toggle('active', !!q || fs.length > 0);
    if (window.dbFilterBadge) dbFilterBadge();
}
document.getElementById('db-search-clear').onclick = () => {
    document.getElementById('db-search').value = '';
    dbActiveFilters().forEach(f => f.off());
    dbFilterUiSync(); renderDBAll();
    document.getElementById('db-search').focus();
};
// Pool-Optik: Hintergrund-Ebenen wandern beim Scrollen langsamer mit (Parallax), Karten neigen sich zur Maus (3D).
// Beides rechnet nur, solange gescrollt bzw. die Maus bewegt wird – im Ruhezustand kein neues Bild (CLAUDE.md Regel 5).
function dbPoolFx(poolBox) {
    if (poolBox._fx) return; poolBox._fx = 1;
    const pool = poolBox.closest('.db-pool'), far = pool?.querySelector('.db-bg-far'), near = pool?.querySelector('.db-bg-near');
    let plxQ = 0, virtQ = 0;
    // Sprung (Scrollbalken gezogen, mehr als 1,5 Bildschirmhöhen je Bild): nur die sichtbaren Kacheln ohne Bilder zeigen,
    // alle offenen Bild-Ladevorgänge abbrechen. Steht die Liste 120 ms still, lädt das Ziel – sichtbare Karten zuerst.
    let settleT = 0; DB_POOL.lastSt = poolBox.scrollTop;
    poolBox.addEventListener('scroll', () => { if (!virtQ) virtQ = requestAnimationFrame(() => {
        virtQ = 0; const d = Math.abs(poolBox.scrollTop - DB_POOL.lastSt); DB_POOL.lastSt = poolBox.scrollTop;
        if (d > poolBox.clientHeight * 1.5 || DB_POOL.fast) {
            if (d > poolBox.clientHeight * 1.5 || !DB_POOL.fast) { clearTimeout(settleT); settleT = setTimeout(() => { DB_POOL.fast = false; dbPoolScroll(poolBox, true); }, 120); }
            DB_POOL.fast = true; dbPoolScroll(poolBox, true);
        } else dbPoolScroll(poolBox);
    }); }, { passive: true });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => dbPoolLayout(poolBox)).observe(poolBox);   // Fenstergröße, Modal wird sichtbar
    poolBox.addEventListener('scroll', () => {
        if (plxQ || !far) return; plxQ = requestAnimationFrame(() => {
            plxQ = 0; const st = poolBox.scrollTop;
            far.style.transform = `translate3d(0,${-(st * 0.25 % 96)}px,0)`;
            near.style.transform = `translate3d(0,${-(st * 0.55 % 320)}px,0)`;
        });
    }, { passive: true });
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cur = null, tiltQ = 0, ev = null;
    const drop = () => { if (cur) { cur.classList.remove('tilt'); cur = null; } };
    poolBox.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return; ev = e;
        if (tiltQ) return; tiltQ = requestAnimationFrame(() => {
            tiltQ = 0; const t = ev.target.closest?.('.db-tile');
            if (!t) { drop(); return; }
            if (t !== cur) { drop(); cur = t; t.classList.add('tilt'); }
            const r = t.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
            t.style.setProperty('--ry', ((x - .5) * 16).toFixed(1) + 'deg');
            t.style.setProperty('--rx', ((.5 - y) * 16).toFixed(1) + 'deg');
            t.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
            t.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
        });
    });
    poolBox.addEventListener('pointerleave', drop);
    poolBox.addEventListener('scroll', drop, { passive: true });
}
const DB_POOL = { list: [], tiles: new Map(), from: 0, to: 0, cols: 1, rowH: 0, gap: 0, padT: 0, top: null, bot: null, fast: false, imgT: 0 };
// Bild einer Kachel steuern: prio 'high'/'low' lädt (falls noch nicht), null bricht einen laufenden Ladevorgang ab
// (src entfernen beendet den Download; fertige Bilder bleiben, sie kosten nichts mehr)
function dbTileImg(tile, prio) {
    const img = tile._img || (tile._img = tile.querySelector('img.card-image-layer')); if (!img) return;
    const src = img.getAttribute('src');
    if (prio) { if (!src && tile._src) { img.fetchPriority = prio; img.addEventListener('load', () => img.decode().catch(() => {}), { once: true }); img.src = tile._src; } }   // vorab dekodieren: kein leeres Bild beim Hineinscrollen
    else if (prio === null && src && !img.complete) { tile._src = src; img.removeAttribute('src'); }   // undefined = so lassen (Vorrat lädt weiter)
}
// Bilder im eingehängten Bereich: sichtbare sofort mit hoher Priorität, der Vorrat kurz danach nach Abstand sortiert
// mit niedriger; beim Sprung (fast) lädt nichts und alles Offene wird abgebrochen
function dbPoolImgs(poolBox) {
    const { list, from, to, cols, rowH, gap, padT, tiles, fast } = DB_POOL, tileAt = i => tiles.get(list[i]?.id);
    if (!rowH) { for (let i = from; i < to; i++) { const t = tileAt(i); if (t) dbTileImg(t, 'high'); } return; }
    const step = rowH + gap, st = poolBox.scrollTop - padT, vh = poolBox.clientHeight;
    const v0 = Math.max(from, Math.floor(st / step) * cols), v1 = Math.min(to, Math.ceil((st + vh) / step) * cols);
    for (let i = from; i < to; i++) { const t = tileAt(i); if (t) dbTileImg(t, fast ? null : i >= v0 && i < v1 ? 'high' : undefined); }
    if (fast || DB_POOL.imgT) return;
    DB_POOL.imgT = setTimeout(() => {
        DB_POOL.imgT = 0; if (DB_POOL.fast) return;
        const { from, to } = DB_POOL, c = Math.max(0, Math.floor((poolBox.scrollTop - padT + vh / 2) / step) * cols), idx = [];
        for (let i = from; i < to; i++) idx.push(i);
        idx.sort((a, b) => Math.abs(a - c) - Math.abs(b - c)).forEach(i => { const t = tileAt(i); if (t) dbTileImg(t, 'low'); });
    }, 150);
}
// Kachel für eine Karte (zwischengespeichert, solange die Liste gleich bleibt); Zähler wird beim Einhängen aufgefrischt
function dbPoolTile(card) {
    let tile = DB_POOL.tiles.get(card.id);
    if (!tile) {
        tile = document.createElement('div'); tile.className = 'db-tile'; tile.dataset.id = card.id;
        const node = createCardDOM({ ...card, uid: 'db_' + card.id }, false); node.classList.add('db-card');
        tile.appendChild(node);
        const badge = document.createElement('div'); badge.className = 'db-tile-count'; tile.appendChild(badge);
        tile.onclick = (e) => {
            if (card.free) { showToast(tr('Diese Karte hat freien Text: nur zum Ansehen und Drucken, nicht spielbar.'), false, 3000); return; }
            if (!DBC.on) { DB_TABLE.src = DB_TABLE.on ? tile : null; dbAdd(card.id); DB_TABLE.src = null; }
            else if (!e.target.closest('.db-coll-minus')) collAdd(card.id, e.shiftKey ? 4 : 1);
        };
        // Maus: Karte aufs Deck ziehen (Tisch-Stapel oder Liste). Touch nicht – dort ist Gedrückthalten die Zoom-Karte
        if (!DB_COARSE && !card.free) tile.draggable = true;
        tile.ondragstart = (e) => { if (DBC.on) { e.preventDefault(); return; } e.dataTransfer.setData('text/x-db-card', card.id); e.dataTransfer.effectAllowed = 'copy'; tile.classList.remove('tilt'); };
        // Rechtsklick entfernt; auf Touch ist Gedrückthalten die Zoom-Karte (renderer.js) – dort nichts entfernen
        tile.onpointerdown = (e) => { tile._touch = e.pointerType === 'touch'; };
        tile.oncontextmenu = (e) => { e.preventDefault(); if (!tile._touch) DBC.on ? collAdd(card.id, -1) : dbRemove(card.id); };
        dbTileImg(tile, null);   // Laden steuert dbPoolImgs (sichtbare zuerst)
        DB_POOL.tiles.set(card.id, tile);
        if (DB_POOL.tiles.size > 400) DB_POOL.tiles.delete(DB_POOL.tiles.keys().next().value);   // älteste freigeben (Speicher)
    }
    if (DBC.on) collTileBadge(tile, card); else {
        const n = dbCount(card.id), badge = tile.querySelector('.db-tile-count');
        badge.className = 'db-tile-count' + (n ? ' has' : '') + (n >= dbMax(card) ? ' full' : '');
        badge.textContent = n ? `${n}${card.unlimited ? '' : '/4'}` : '';
    }
    return tile;
}
// Spalten und Reihenhöhe neu messen (neue Liste, Fenstergröße, Zoom), dann sichtbaren Ausschnitt zeichnen
function dbPoolLayout(poolBox) {
    poolBox = poolBox || document.getElementById('db-pool-cards'); if (!DB_POOL.top) return;
    const cs = getComputedStyle(poolBox), cols = cs.gridTemplateColumns.split(' ').filter(x => x && x !== 'none').length;
    DB_POOL.cols = Math.max(1, cols); DB_POOL.gap = parseFloat(cs.rowGap) || 0; DB_POOL.padT = parseFloat(cs.paddingTop) || 0;
    if (!poolBox.clientHeight || !cols) { DB_POOL.rowH = 0; dbPoolRange(poolBox, 0, Math.min(DB_POOL.list.length, 60)); dbPoolImgs(poolBox); return; }   // unsichtbar: später neu messen
    if (DB_POOL.to <= DB_POOL.from) dbPoolRange(poolBox, 0, Math.min(DB_POOL.list.length, DB_POOL.cols));   // eine Reihe zum Messen
    const t = DB_POOL.top.nextElementSibling;
    DB_POOL.rowH = t && t !== DB_POOL.bot ? t.offsetHeight : 0;
    dbPoolScroll(poolBox, true);
}
// Mit Abstand: Erst wenn voraus weniger als eine Bildschirmhöhe (zurück eine halbe) eingehängt ist, wird der Ausschnitt neu
// gesetzt – dann zwei Höhen voraus, eine zurück (mehr Kacheln im DOM machten kleine Kartengrößen ruckelig). Bilder laden so lange vor dem Hinsehen und fliegen erst weit weg wieder raus.
function dbPoolScroll(poolBox, force) {
    const { cols, rowH, gap, padT, list } = DB_POOL; if (!rowH) return;
    const step = rowH + gap, vh = poolBox.clientHeight;
    const st = Math.min(poolBox.scrollTop, Math.ceil(list.length / cols) * step - vh) - padT;   // nach Zoom kann scrollTop kurz hinter dem Ende liegen
    const n = list.length, row = y => Math.max(0, Math.floor(y / step)) * cols;
    if (DB_POOL.fast) dbPoolRange(poolBox, row(st), Math.min(n, row(st + vh) + cols));   // Sprung: nur was zu sehen ist
    else if (force || DB_POOL.from > row(st - vh / 2) || DB_POOL.to < Math.min(n, row(st + 2 * vh) + cols))   // Vorrat knapp
        dbPoolRange(poolBox, row(st - vh), Math.min(n, row(st + 3 * vh) + cols));
    dbPoolImgs(poolBox);
}
// Kacheln [from, to) einhängen, alle anderen aushängen; Platzhalter auf die Höhe der fehlenden Reihen setzen
function dbPoolRange(poolBox, from, to) {
    const { list, top, bot, cols, rowH, gap } = DB_POOL;
    if (from === DB_POOL.from && to === DB_POOL.to && top.nextElementSibling !== bot) return;
    for (let i = DB_POOL.from; i < DB_POOL.to; i++) if (i < from || i >= to) { const t = DB_POOL.tiles.get(list[i]?.id); if (t) { dbTileImg(t, null); t.remove(); } }
    let ref = top.nextSibling;
    for (let i = from; i < to; i++) { const t = dbPoolTile(list[i]); if (t === ref) ref = ref.nextSibling; else poolBox.insertBefore(t, ref); }
    DB_POOL.from = from; DB_POOL.to = to;
    const step = rowH + gap, above = Math.floor(from / cols), below = Math.ceil(list.length / cols) - Math.ceil(to / cols);
    top.style.display = rowH && above > 0 ? '' : 'none'; top.style.height = (above * step - gap) + 'px';
    bot.style.display = rowH && below > 0 ? '' : 'none'; bot.style.height = (below * step - gap) + 'px';
}
// Zähler auf einer Kachel aktualisieren, ohne den Pool neu zu zeichnen (Scrollposition bleibt)
function dbUpdateTile(id) {
    const t = document.querySelector(`#db-pool-cards .db-tile[data-id="${id}"]`); if (!t) return;
    if (DBC.on) { collTileBadge(t, CARDS[id]); t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 180 }); return; }
    const n = dbCount(id), b = t.querySelector('.db-tile-count'), card = CARDS[id];
    b.className = 'db-tile-count' + (n ? ' has' : '') + (n >= dbMax(card) ? ' full' : '');
    b.textContent = n ? `${n}${card.unlimited ? '' : '/4'}` : '';
    t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 180 });
}
function dbAdd(id) {
    const card = CARDS[id];
    if (card.raidOnly) { showToast(tr`⚠ „${card.name}“ ist eine Raid- oder Dungeon-Karte und darf nicht ins Deck.`, true, 3500); return; }
    if (dbCountAll(id) >= dbMax(card)) { dbFlash(tr`Maximal 4 Kopien von „${card.name}“`); return; }
    const rep = card.reputation && currentDeckBuilder.cards.map(x => CARDS[x] && CARDS[x].reputation).find(r => r && r !== card.reputation);
    if (rep) { dbFlash(tr`${card.name}: Ein Deck darf keine Karten mit ${rep}-Reputation und ${card.reputation}-Reputation mischen`); return; }   // CR 100.2d
    { const h = dbHero(), f = card.allowedFactions && card.allowedFactions.length === 1 ? card.allowedFactions[0] : null;   // "either [Alliance] or [Horde] cards" (Set icecrown)
      if (h && h.factionEither && f && currentDeckBuilder.cards.some(x => CARDS[x] && (CARDS[x].allowedFactions || []).length === 1 && CARDS[x].allowedFactions[0] !== f)) { dbFlash(tr`${card.name}: ${h.name} erlaubt entweder Allianz- oder Horde-Karten, nicht beides`); return; } }
    const h = dbHero(), sp = cardTalentSpec(card), cur = dbDeckSpec(h);   // CR 100.2c: Held ohne Talent – nur eine Talent-Richtung
    if (sp && cur && cur !== sp) { dbFlash(tr`${card.name}: ${h.name} hat kein Talent – im Deck sind schon ${cur}-Talente, andere Richtungen sind nicht erlaubt`); return; }
    currentDeckBuilder.cards.push(id); dbUpdateTile(id); renderDBDeck(id);
    if (sp && dbDeckSpec(h) !== cur) renderDBPool();   // erste Talentkarte: andere Richtungen aus der Auswahl nehmen
}
function dbRemove(id) {
    const i = currentDeckBuilder.cards.lastIndexOf(id); if (i < 0) return;
    const cur = cardTalentSpec(CARDS[id]) && dbDeckSpec(dbHero());
    currentDeckBuilder.cards.splice(i, 1); dbUpdateTile(id); renderDBDeck();
    if (cur && dbDeckSpec(dbHero()) !== cur) renderDBPool();   // letzte Talentkarte weg: Richtung wieder frei
}
// Sideboard (jede Karte einmal, ohne Anzahl): S nimmt die Karte ganz aus dem Deck und legt sie ins Sideboard,
// M legt sie mit einer Kopie zurück ins Deck (Deck-Regeln von dbAdd; nicht erlaubt → bleibt im Sideboard)
function dbToSide(id) {
    if (!currentDeckBuilder.cards.includes(id)) return;
    currentDeckBuilder.cards = currentDeckBuilder.cards.filter(x => x !== id);
    if (!currentDeckBuilder.side.includes(id)) currentDeckBuilder.side.push(id);
    dbUpdateTile(id); renderDBDeck();
}
function dbFromSide(id) {
    const i = currentDeckBuilder.side.indexOf(id); if (i < 0) return;
    const n = currentDeckBuilder.cards.length;
    currentDeckBuilder.side.splice(i, 1); dbAdd(id);
    if (currentDeckBuilder.cards.length === n) currentDeckBuilder.side.splice(i, 0, id);
}
function dbFlash(msg) {
    const w = document.getElementById('db-warnings'); const d = document.createElement('div'); d.className = 'db-flash'; d.textContent = msg; w.prepend(d);
    setTimeout(() => d.remove(), 2200);
}
function renderDBDeck(highlightId) {
    if (DBC.on) { collRender(); return; }
    if (window.dbDeleteVis) dbDeleteVis();
    const cards = currentDeckBuilder.cards, n = cards.length, hero = dbHero();
    // Fraktionsfarbe wie die Kosten-Kugel der Ally-Karten: Allianz blau, Horde rot (Ally-Gruppe, Kurve, Kosten-Kreise)
    const horde = !!hero && hero.faction === 'Horde';
    DB_TYPES.find(t => t.k === 'Ally').color = horde ? '#c41e2a' : '#1c78b4';
    document.getElementById('db-deck-cards').classList.toggle('horde', horde);
    // Fortschritt bis 60: gelb darunter, grün genau 60, rot darüber (erlaubt)
    const fill = document.getElementById('db-progress-fill');
    fill.style.width = Math.min(100, n / 60 * 100) + '%';
    fill.className = n < 60 ? 'under' : n === 60 ? 'exact' : 'over';
    const cnt = document.getElementById('db-count'); cnt.textContent = `${n} / 60`; cnt.className = fill.className;
    // Deck-Coach nicht im Gegnerdeck-Modus der Roguelike-Galerie (Nutzer 15.12.2026)
    if (typeof coachUpdateBtn === 'function') coachUpdateBtn(dbRlFree() ? 0 : n);
    dbSpecSync(); dbDirtySync();
    if (DB_TABLE.on) dbTableRender(highlightId);
    dbRenderStats(cards, document.getElementById('db-curve'), document.getElementById('db-typebar'), document.getElementById('db-typelegend'));
    // Warnungen: Karten, die der gewählte Held nicht spielen kann
    const warn = document.getElementById('db-warnings'); warn.querySelectorAll('.db-warn').forEach(x => x.remove());
    const bad = hero ? [...new Set(cards)].filter(id => !dbLegal(CARDS[id], hero)) : [];
    const mix = dbRlFree() ? null : talentMixErr(hero, cards);   // CR 100.2c: Held ohne Talent, Talente mehrerer Richtungen
    if (mix) { const w = document.createElement('div'); w.className = 'db-warn';
        w.textContent = tr`⚠ Talente mehrerer Richtungen (${mix.join(', ')}) – ${hero.name} hat kein Talent und darf nur Talente einer Richtung im Deck haben`; warn.appendChild(w); }
    if (!dbRlFree() && factionMixErr(hero, cards)) { const w = document.createElement('div'); w.className = 'db-warn';   // Pandaren-Helden (Set mists)
        w.textContent = tr`⚠ ${hero.name} darf Alliance- oder Horde-Karten spielen, aber nicht beide`; warn.appendChild(w); }
    if (bad.length) { const w = document.createElement('div'); w.className = 'db-warn';
        w.innerHTML = tr`⚠ ${bad.length} Karte(n) passen nicht zu ${esc(hero ? hero.name : '?')} <button id="db-fix-btn">entfernen</button>`; warn.appendChild(w);
        w.querySelector('button').onclick = () => { currentDeckBuilder.cards = currentDeckBuilder.cards.filter(id => dbLegal(CARDS[id])); renderDBAll(); }; }
    // Deckliste: nach Typ gruppiert, kompakte Zeilen mit − / +
    const box = document.getElementById("db-deck-cards"); box.innerHTML = "";
    // Anzahlen-Optimierer: jede Änderung am Deck (Karten, Held, anderes Deck geladen) verwirft den laufenden Test
    if (OPT.on && optSig() !== OPT.sig) { optStop(); dbFlash(tr('Optimierung verworfen – das Deck wurde geändert.')); }
    box.classList.toggle('opt', OPT.on);
    if (!n) { box.innerHTML = tr('<div class="db-empty">Klicke links auf Karten, um sie hinzuzufügen,<br>oder füge mit <b>Import</b> eine Kartenliste ein.</div>'); dbRenderSide(box, hero); return; }
    if (OPT.on) box.appendChild(optPanel());
    dbRenderRows(box, cards, hero, { edit: true, highlightId });
    dbAfterRows(box, n, hero);
    dbRenderSide(box, hero);
    if (OPT.on) optDecorate();
}
// Sideboard ganz unten in der Deckliste (nur wenn es Karten enthält)
function dbRenderSide(box, hero) {
    const side = currentDeckBuilder.side; if (!side.length) return;
    box.insertAdjacentHTML('beforeend', `<div class="db-group db-side-head" style="--tc:#b9a888">Sideboard<span>${side.length}</span></div>`);
    dbRenderRows(box, side, hero, { side: true });
}
// Manakurve (ohne Quests, gestapelt nach Typ) und Typverteilung – auch für die Deck-Vorschau der Übersicht
function dbRenderStats(cards, curve, tb, tl) {
    const n = cards.length;
    curve.innerHTML = '';
    const buckets = Array.from({ length: 8 }, () => ({}));
    cards.forEach(id => { const c = CARDS[id]; if (c.type === 'Quest' || c.type === 'Location') return; const b = Math.min(7, c.cost || 0); const k = dbTypeOf(c).k; buckets[b][k] = (buckets[b][k] || 0) + 1; });
    const maxB = Math.max(4, ...buckets.map(b => Object.values(b).reduce((x, y) => x + y, 0)));
    buckets.forEach((b, i) => {
        const tot = Object.values(b).reduce((x, y) => x + y, 0);
        const col = document.createElement('div'); col.className = 'db-curve-col'; col.title = tr`Kosten ${i === 7 ? '7+' : i}: ${tot} Karten`;
        const stack = document.createElement('div'); stack.className = 'db-curve-stack'; stack.style.height = `calc((100% - 30px) * ${tot / maxB})`;   // Höhe ohne Zahl darüber und Kosten darunter, sonst staucht Flexbox hohe Balken
        DB_TYPES.forEach(t => { if (b[t.k]) { const seg = document.createElement('div'); seg.style.flex = b[t.k]; seg.style.background = t.color; stack.appendChild(seg); } });
        col.innerHTML = `<div class="db-curve-n">${tot || ''}</div>`; col.appendChild(stack);
        const lab = document.createElement('div'); lab.className = 'db-curve-l'; lab.textContent = i === 7 ? '7+' : i; col.appendChild(lab);
        curve.appendChild(col);
    });
    // Typverteilung
    tb.innerHTML = ''; tl.innerHTML = '';
    DB_TYPES.forEach(t => {
        const k = cards.filter(id => t.is(CARDS[id])).length;
        if (k) { const seg = document.createElement('div'); seg.style.flex = k; seg.style.background = t.color; seg.title = `${t.label}: ${k}`; tb.appendChild(seg); }
        if (k) tl.insertAdjacentHTML('beforeend', `<div><i style="background:${t.color}"></i>${t.label}<b>${k}</b><span>${n ? Math.round(k / n * 100) : 0}%</span></div>`);
    });
    if (!n) tb.innerHTML = tr('<div class="db-empty-bar">leer</div>');
}
// Kartenausschnitt einer Zeile: nur EIN Bild, immer die kleine Fassung ("<set> small"). Früher standen bis zu 4 Kandidaten
// als Ebenen im background-image – der Browser lädt und dekodiert aber jede Ebene, auch die verdeckten (je Zeile 2 × 358 px
// und 2 × 716 px). Auf dem Tablet staute das die Bild-Dekodierung (Ruckeln beim Scrollen, Zoom-Karte kam zu spät).
// Scharf wird die Karte in der Zoom-Vorschau (cardPreview.show). Fehlt das Bild, die nächste Kandidatin (einmal je Adresse geprüft).
const DB_ART_OK = new Set();
function dbRowArt(art, id) {
    const list = getImageCandidates(id, 'ea', 'small'); if (!list.length) return;
    let k = 0; art.style.backgroundImage = `url("${list[0]}")`;
    if (DB_ART_OK.has(list[0])) return;
    const probe = new Image();
    probe.onload = () => DB_ART_OK.add(list[k]);
    probe.onerror = () => { imgFailed(list[k]); if (++k < list.length) { art.style.backgroundImage = `url("${list[k]}")`; probe.src = list[k]; } };
    probe.src = list[0];
}
// Deckliste nach Typ gruppiert. edit: Zeilen mit − / + und Karten-Vorschau (Deck-Builder); sonst nur Anzahl (Deck-Vorschau der Übersicht)
function dbRenderRows(box, cards, hero, o = {}) {
    const counts = {}; cards.forEach(id => counts[id] = (counts[id] || 0) + 1);
    const edit = o.edit || o.side;
    DB_TYPES.forEach(t => {
        const ids = Object.keys(counts).map(Number).filter(id => t.is(CARDS[id])).sort((a, b) => (CARDS[a].cost || 0) - (CARDS[b].cost || 0) || cardByNm(CARDS[a], CARDS[b]));
        if (!ids.length) return;
        const tot = ids.reduce((x, id) => x + counts[id], 0);
        if (!o.side) box.insertAdjacentHTML('beforeend', `<div class="db-group" style="--tc:${t.color}">${t.label}<span>${tot}</span></div>`);   // Sideboard: eine Überschrift, Typen nur nacheinander
        ids.forEach(id => {
            const c = CARDS[id]; const row = document.createElement('div');
            row.className = 'db-row' + (o.side ? ' side' : '') + (!hero || dbLegal(c, hero) ? '' : ' illegal') + (id === o.highlightId ? ' pulse' : ''); row.dataset.id = id;
            row.innerHTML = `<span class="db-row-cost">${c.type === 'Quest' ? 'Q' : c.type === 'Location' ? 'L' : (c.cost || 0) + (c.xCost ? '+X' : '')}</span><span class="db-row-name">${CARD_ISSUES[id] ? `<span class="db-issue" title="${tr('Nicht vollständig umgesetzt: ')}${esc(tr(CARD_ISSUES[id]))}">⚠</span> ` : ''}${esc(c.name)}${c.cu ? ` <i class="db-row-cu${CU.isNew(id) ? ' own' : ''}" title="${esc(tr('Angepasst'))}: ${esc(cuDiffText(id))}">✎</i>` : ''}</span>`
                + (o.edit ? `<button class="db-row-btn db-row-s" data-a="s" title="${tr('Ins Sideboard legen')}">S</button><button class="db-row-btn" data-a="-">−</button><span class="db-row-n">${counts[id]}</span><button class="db-row-btn" data-a="+">+</button>`
                    : o.side ? `<span></span><span></span><span></span><button class="db-row-btn db-row-s" data-a="m" title="${tr('Zurück ins Deck')}">M</button>`
                    : `<span></span><span class="db-row-n">${counts[id]}</span><span></span>`);
            // Kartenausschnitt rechts in der Zeile, nach links ins Dunkle ausgeblendet (Extended Art liegt obenauf, falls vorhanden)
            const art = document.createElement('div'); art.className = 'db-row-art' + (dbTypeOf(c).k === 'Equipment' ? ' eq' : '');   // Ausrüstung: Klassenleiste rechts im Bild aussparen
            dbRowArt(art, id);
            row.prepend(art);
            // Kosten auf der Original-Kugel der Karte (Ally je Fraktion, Fähigkeit lila, Ausrüstung grau, Quest-Schild); Streifen links in derselben Farbe
            const orb = dbOrb(c, hero), cost = row.querySelector('.db-row-cost');
            cost.style.backgroundImage = `url("icons/cost/${orb}.png")`; cost.classList.add('orb-' + orb); if (orb === 'quest') cost.textContent = ''; else if (cost.textContent.length > 2) cost.style.fontSize = '12px';   // „1+X“ passt sonst nicht auf die Kugel
            row.style.setProperty('--tc', DB_ORB_COLOR[orb]);
            if (edit) {
                const plus = row.querySelector('[data-a="+"]');
                if (o.side) row.querySelector('[data-a="m"]').onclick = (e) => { e.stopPropagation(); dbFromSide(id); };
                else {
                    row.querySelector('[data-a="s"]').onclick = (e) => { e.stopPropagation(); dbToSide(id); };
                    row.querySelector('[data-a="-"]').onclick = (e) => { e.stopPropagation(); dbRemove(id); };
                    plus.disabled = dbCountAll(id) >= dbMax(c);                                // 4 Kopien: + grau und ohne Wirkung
                    plus.onclick = (e) => { e.stopPropagation(); dbAdd(id); };
                }
                // Touch: Antippen der Zeile zeigt die Zoom-Karte sofort (bis zur nächsten Berührung). mouseenter kommt auf Touch
                // erst nach dem Loslassen und beim erneuten Antippen derselben Zeile gar nicht – die Maus-Ereignisse danach übergehen
                row.onpointerup = (e) => { if (e.pointerType !== 'touch' || e.target.closest('button')) return; row._touchT = performance.now(); dbHoverShow(id, row); };
                row.onmouseenter = () => { if (performance.now() - (row._touchT || -1e9) > 800) dbHoverShow(id, row); };
                row.onmouseleave = () => { if (performance.now() - (row._touchT || -1e9) > 800) dbHoverHide(); };
                row.oncontextmenu = (e) => e.preventDefault();                                // Touch: Gedrückthalten = Zoom-Karte, kein Browser-Menü
            }
            box.appendChild(row);
        });
    });
}
// Auto-Fill am Ende der Liste: ergänzt fehlende Karten bis 60 (entfernt nie etwas, autoFillDeck in coach.js).
// Erst ab 10 verschiedenen Karten – vorher soll der Spieler selbst die Richtung vorgeben
function dbAfterRows(box, n, hero) {
    const cards = currentDeckBuilder.cards;
    if (n < 60 && new Set(cards).size >= 10 && hero && typeof autoFillDeck === 'function') {
        const b = document.createElement('button'); b.className = 'db-autofill'; b.textContent = tr`Auto-Fill (${60 - n} Karten)`;
        b.title = tr('Ergänzt passende Karten bis 60 – nach Manakurve, deinen Karten und Klassen-Staples, Quests zuletzt');
        b.onclick = async () => {
            if (typeof coachLoad === 'function') { b.disabled = true; await coachLoad(hero.class); b.disabled = false; }   // Klassen-Daten erst jetzt (js/coach/)
            const r = autoFillDeck(hero.id, currentDeckBuilder.cards);
            if (!r.add.length) { dbFlash(tr('Keine passenden Karten gefunden.')); return; }
            currentDeckBuilder.cards.push(...r.add);
            renderDBAll();
            dbFlash(tr`${r.add.length} Karten ergänzt`);
        };
        box.appendChild(b);
    }
    // Anzahlen optimieren: im ⋯-Menü (db-opt-btn)
}

// --- ANZAHLEN OPTIMIEREN (Modell und Auswahl der Varianten: optCreate … in simcore.js) ---
// Sobald mit den Höchstzahlen (4 Kopien, Unlimited-Karten bis 60) 60 Karten möglich sind: 15 verschiedene Karten,
// mit Unlimited-Karten (Murloc Coastrunner …) auch weniger. Varianten des Decks – nur seine Karten, je 0–4 Kopien, genau 60 –
// spielen über runSimulation (Web Worker) gegeneinander; nach jeder Partie wird neu geschätzt. Die beste Anzahl je Karte
// steht live in der Zeile (mit Sicherheit), Übernehmen/Verwerfen beendet den Test. Jede Änderung am Deck verwirft ihn.
// Ist die Empfehlung stabil, folgt eine Bestätigungsrunde: die empfohlene Liste (ab da fest) gegen das Ausgangsdeck in frischen
// Partien. Das prüft, was das Modell nicht abbildet (Synergien zwischen Karten) und ob die Empfehlung nur Zufall war (Winner's Curse).
const OPT_MAX_GAMES = 10000, OPT_VAL_GAMES = 1000;
const OPT = { on: false, m: null, sum: null, sig: '', token: 0, t0: 0, hist: [], timer: null, finished: false, val: null };
const optRec = () => OPT.val ? OPT.val.rec : OPT.sum.rec;          // angezeigte Empfehlung (in der Bestätigungsrunde fest)
function optCanRun(cards) {
    const counts = {}; cards.forEach(id => counts[id] = (counts[id] || 0) + 1);
    const ids = Object.keys(counts);
    return ids.length >= 2 && ids.reduce((t, id) => t + (CARDS[id] && CARDS[id].unlimited ? 60 : 4), 0) >= 60;
}
const optSig = () => currentDeckBuilder.heroId + '|' + [...currentDeckBuilder.cards].sort((a, b) => a - b).join();
async function optStart() {
    const hero = dbHero(); if (!hero || OPT.on) return;
    // Ein eben verworfener Test spielt noch seine letzten Partien zu Ende – kurz warten
    for (let t = 0; SIM_STOP.running && SIM_STOP.quiet && SIM_STOP.req && t < 100; t++) await new Promise(r => setTimeout(r, 100));
    if (SIM_STOP.running) { showToast(tr('Es läuft schon eine Simulation.'), false, 3000); return; }
    const counts = {}; currentDeckBuilder.cards.forEach(id => counts[id] = (counts[id] || 0) + 1);
    const ids = Object.keys(counts).map(Number);
    // höchstens 4 Kopien, Unlimited-Karten beliebig viele (bis 60) – sonst bleibt bei Decks wie „25× Murloc Coastrunner + 9 × 4“
    // kein Spielraum (25 + 36 = 61 Kopien für 60 Plätze: nur eine Kopie weniger wäre möglich)
    const max = ids.map(id => CARDS[id].unlimited ? 60 : 4);
    // Gegner: Varianten untereinander und – jede zweite Partie – die Turnier-Decks (nicht nur auf Spiegelmatches optimieren)
    const opps = (typeof TOURNEY_DECKS !== 'undefined' ? tourneySimDecks().filter(simDeckOk) : []).map((d, j) => ({ ...d, _o: j }));
    const m = optCreate(ids, ids.map(id => counts[id]), max, 60, opps.length);
    Object.assign(OPT, { on: true, m, sig: optSig(), token: OPT.token + 1, t0: performance.now(), hist: [], finished: false, val: null });
    OPT.sum = optSummary(m, 24);
    const token = OPT.token, hid = hero.id;
    const pair = () => {
        // Bestätigungsrunde: Empfehlung gegen das Ausgangsdeck, Sitzplatz abwechselnd (gleich oft Startspieler)
        if (OPT.val) { const r = optDeck(m, OPT.val.rec, hid), c = optDeck(m, m.cur, hid); r._v = 1; c._v = 0; return OPT.val.k++ % 2 ? [r, c] : [c, r]; }
        const a = optDeck(m, optVariant(m), hid);
        if (!opps.length || Math.random() < 0.5) return [a, optDeck(m, optVariant(m), hid)];
        const o = opps[Math.floor(Math.random() * opps.length)];
        return Math.random() < 0.5 ? [a, o] : [o, a];                                  // Sitzplatz zufällig (Startspieler)
    };
    renderDBDeck();
    const ok = await runSimulation(OPT_MAX_GAMES, [], tr('Anzahlen optimieren'), [pair], { quiet: true, legacy: OPT_LEGACY, onGame: (a, b, res) => {
        if (OPT.token !== token) return;
        optAddGame(m, a._c || a._o, b._c || b._o, res.winner === 1);
        if (a._v !== undefined && OPT.val) {
            OPT.val.n++; if ((a._v === 1) === (res.winner === 1)) OPT.val.w++;
            if (OPT.val.n >= OPT_VAL_GAMES) SIM_STOP.req = true;                        // genug bestätigt: Test endet
        }
        if (!OPT.timer) OPT.timer = setTimeout(() => { OPT.timer = null; if (OPT.token === token) optUpdate(); }, 350);
    } });
    if (OPT.token !== token) return;
    if (ok === false) { OPT.on = false; renderDBDeck(); return; }
    OPT.finished = true; optUpdate();
}
function optStop() {
    if (!OPT.on) return;
    OPT.on = false; OPT.token++; clearTimeout(OPT.timer); OPT.timer = null;
    if (SIM_STOP.running && SIM_STOP.quiet) SIM_STOP.req = true;
    const box = document.getElementById('db-deck-cards'); if (box) box.classList.remove('opt');
}
// Neu auswerten: Empfehlung, Sicherheit, Änderungen merken (Markierung in der Zeile)
function optUpdate() {
    if (!OPT.on) return;
    if (document.getElementById('deck-builder-modal').style.display === 'none') { optStop(); return; }   // Deck-Builder geschlossen
    const m = OPT.m, s = OPT.sum = optSummary(m, 48);
    OPT.hist.push([m.games, s.rec]);
    if (!OPT.val && !OPT.finished && optState().done && s.rec.some((k, i) => k !== m.cur[i])) OPT.val = { rec: s.rec.slice(), n: 0, w: 0, k: 0 };
    optDecorate();
}
// Stabil (im Wert): alle Empfehlungen der letzten max(400, 35 %) Partien sind nach heutigem Stand höchstens OPT_TIE schlechter
// als die jetzige. Fast gleichwertige Anzahlen (z. B. 3 oder 4 Kopien zweier ähnlicher Karten) kippen sonst ewig hin und her.
const OPT_TIE = 0.005;
function optState() {
    const m = OPT.m, s = OPT.sum, g = m.games, W = Math.max(400, g * 0.35);
    const V = c => c.reduce((t, k, i) => t + m.mean[m.off[i] + k], 0), now = V(s.rec);
    const win = OPT.hist.filter(([gg]) => gg >= g - W);
    const spans = OPT.hist.some(([gg]) => gg <= g - W);
    return { g, done: g >= 1000 && spans && win.every(([, r]) => now - V(r) <= OPT_TIE) };
}
function optPanel() {
    const p = document.createElement('div'); p.id = 'db-opt-panel';
    p.innerHTML = `<div class="dop-head"><b>${tr('⚗ Anzahlen optimieren')}</b><span class="dop-status"></span></div>
        <div class="dop-help">${tr('Die CPU spielt im Hintergrund Partien mit verschiedenen Kopienzahlen. Die Zahl mit ↑ / ↓ an jeder Karte ist die bisher beste. Übernehmen macht daraus ein neues Deck, dein Deck bleibt.')}</div>
        <div class="dop-info"></div>
        <div class="dop-btns"><button class="dop-apply success">${tr('Übernehmen')}</button><button class="dop-discard">${tr('Verwerfen')}</button></div>`;
    p.querySelector('.dop-apply').onclick = optApply;
    p.querySelector('.dop-discard').onclick = () => { optStop(); renderDBDeck(); dbFlash(tr('Optimierung verworfen – das Deck bleibt unverändert.')); };
    return p;
}
function optApply() {
    if (!OPT.on || !OPT.sum) return;
    const m = OPT.m, rec = optRec(), cur = currentDeckBuilder.cards, out = [];
    let diff = 0; m.ids.forEach((id, i) => diff += Math.abs(rec[i] - m.cur[i]));
    // Reihenfolge wie bisher (erste Kopie jeder Karte); ganz weggelassene Karten wandern ins Sideboard statt verloren zu gehen
    const toSide = [];
    [...new Set(cur)].forEach(id => { const i = m.ids.indexOf(id); for (let k = 0; k < rec[i]; k++) out.push(id); if (!rec[i] && !currentDeckBuilder.side.includes(id)) toSide.push(id); });
    optStop();
    currentDeckBuilder.cards = out; currentDeckBuilder.side.push(...toSide);
    // Das optimierte Deck wird beim Speichern ein eigenes Deck („… (optimiert)“) – das Ausgangsdeck bleibt erhalten
    if (diff) {
        const hero = dbHero(), base = (currentDeckBuilder.name || '').trim() || (hero ? `${hero.class || hero.faction} – ${hero.name}` : 'Deck');
        const suf = tr(' (optimiert)');
        currentDeckBuilder.id = null;
        currentDeckBuilder.name = base.endsWith(suf) ? base : base + suf;
        document.getElementById('db-name').value = currentDeckBuilder.name;
    }
    renderDBAll();
    dbFlash(tr`Anzahlen übernommen: ${out.length} Karten, ${diff} Kopien geändert.` + (toSide.length ? tr` ${toSide.length} ins Sideboard gelegt.` : ''));
}
// Panel und Zeilen aktualisieren, ohne die Liste neu zu zeichnen. Bewusst schlicht: Kartenzahl jetzt / nach Empfehlung
// und je Zeile die empfohlene Anzahl mit Pfeil (↑ mehr, ↓ weniger, = gleich)
function optDecorate() {
    const box = document.getElementById('db-deck-cards'), panel = document.getElementById('db-opt-panel');
    if (!OPT.on || !box || !panel) return;
    const m = OPT.m, st = optState(), recs = optRec(), total = recs.reduce((x, y) => x + y, 0), v = OPT.val;
    const same = recs.every((k, i) => k === m.cur[i]);
    // Bestätigung: Winrate der Empfehlung gegen dein Deck mit 95-%-Intervall; „bestätigt“, sobald es ganz über 50 % liegt
    let vs = null, vt = '';
    if (v && v.n) {
        const p = v.w / v.n, ci = 1.96 * Math.sqrt(Math.max(p * (1 - p), 0.01) / v.n);
        vs = v.n >= 100 && p - ci > 0.5 ? 'ok' : v.n >= 100 && p + ci < 0.5 ? 'bad' : '';
        vt = tr`Gegen dein Deck: ${(p * 100).toFixed(0)} % (±${(ci * 100).toFixed(0)}) in ${v.n} Partien`;
    }
    panel.classList.toggle('stable', vs === 'ok' || (st.done && same)); panel.classList.toggle('bad', vs === 'bad');
    panel.querySelector('.dop-status').textContent = vs === 'ok' ? tr('✓ bestätigt') : vs === 'bad' ? tr('✗ nicht besser') : v ? tr('Bestätigung läuft …')
        : OPT.finished ? tr('fertig') : st.done && same ? tr('✓ stabil – keine Änderung') : st.g ? tr`läuft · ${st.g} Partien` : tr('startet …');
    panel.querySelector('.dop-info').textContent = tr`Im Deck: ${currentDeckBuilder.cards.length} Karten · Empfehlung: ${total} Karten` + (vt ? ' · ' + vt : '');
    box.querySelectorAll('.db-row[data-id]:not(.side)').forEach(row => {
        const i = m.ids.indexOf(+row.dataset.id); if (i < 0) return;
        const rec = recs[i], cur = m.cur[i];
        let chip = row.querySelector('.dop-rec');
        if (!chip) { chip = document.createElement('span'); row.appendChild(chip); }
        chip.textContent = rec > cur ? `↑ ${rec}` : rec < cur ? `↓ ${rec}` : `= ${rec}`;
        chip.className = 'dop-rec ' + (rec > cur ? 'up' : rec < cur ? 'down' : 'same');
        chip.title = tr`${CARDS[m.ids[i]].name}: jetzt ${cur}, empfohlen ${rec}`;
    });
}
// Vorschau beim Überfahren einer Deck-Zeile (links neben der Liste)
function dbHoverShow(id, row) {
    if (window.cardPreview) { window.cardPreview.show(id, row); return; }                  // gleiche Zoom-Karte wie überall im Spiel (renderer.js)
    const h = document.getElementById('db-hover'); h.innerHTML = '';
    h.appendChild(createCardDOM({ ...CARDS[id], uid: 'db_hover_' + id }, false));
    const r = row.getBoundingClientRect();
    h.style.display = 'block'; h.style.left = (r.left - 236) + 'px'; h.style.top = Math.max(10, Math.min(window.innerHeight - 330, r.top - 140)) + 'px';
}
function dbHoverHide() { if (window.cardPreview) window.cardPreview.hide(); document.getElementById('db-hover').style.display = 'none'; }

// Speichern: neues Deck oder das bearbeitete überschreiben
function dbSave() {
    if (dbRlFree()) return dbRlSave();                                                      // Roguelike-Gegnerdeck: eigene Ablage
    const hero = dbHero();
    if (!hero) { dbFlash(tr('Wähle zuerst rechts oben einen Helden.')); document.getElementById('db-hero-slot').animate([{ boxShadow: '0 0 0 0 #facc15' }, { boxShadow: '0 0 0 3px #facc15' }, { boxShadow: '0 0 0 0 #facc15' }], { duration: 900 }); return null; }
    const name = (currentDeckBuilder.name || '').trim() || `${hero.class || hero.faction} – ${hero.name}`;
    const list = loadCustomDecks();
    const pubId = !currentDeckBuilder.id && currentDeckBuilder.pubId;                       // angesehenes öffentliches Deck: jetzt übernehmen (mit Ersteller)
    const deck = { id: currentDeckBuilder.id || (pubId ? 'custom_pub_' + pubId : 'custom_' + Date.now()), hero: hero.id, faction: hero.faction, class: hero.class, name, cards: [...currentDeckBuilder.cards],
        ...(currentDeckBuilder.side.length ? { side: [...currentDeckBuilder.side] } : {}), ...(currentDeckBuilder.by && !isTourneyDeck({ id: currentDeckBuilder.id || '' }) ? { by: currentDeckBuilder.by } : {}) };
    // Eingebaute Decks (Starter, Turnier, Meta, Raid/Dungeon) nie überschreiben: unverändert = nichts speichern,
    // geändert = als neues eigenes Deck (Name mit „(Kopie)“, solange er nicht selbst geändert wurde)
    const orig = isTourneyDeck(deck) && list.find(d => d.id === deck.id);
    if (orig) {
        if (deckSig(orig) === deckSig(deck) && orig.name === name) return orig;
        deck.id = 'custom_' + Date.now(); if (name === orig.name) deck.name = tr`${name} (Kopie)`;
        dbFlash(tr`Eingebautes Deck bleibt unverändert – gespeichert als neues Deck „${deck.name}“.`);
    }
    const i = list.findIndex(d => d.id === deck.id);
    if (i >= 0) list[i] = deck; else list.push(deck);
    const n0 = list.length;
    if (!saveCustomDecks(list)) return null;                                                // entfernt dabei doppelte Decks (deckDedup)
    // Gleiches Deck gab es schon (älter): kein Duplikat – weiter mit dem vorhandenen
    const twin = list.find(d => d.id === deck.id) ? null : list.find(d => !isTourneyDeck(d) && deckSig(d) === deckSig(deck));
    if (twin) {
        deckRecentTouch(twin.id);
        currentDeckBuilder.id = twin.id; currentDeckBuilder.name = twin.name; document.getElementById('db-name').value = twin.name;
        dbFlash(tr`Dieses Deck gibt es schon als „${twin.name}“ – kein Duplikat gespeichert.`);
        return twin;
    }
    if (typeof deckPing === 'function') deckPing(deck);
    deckRecentTouch(deck.id);
    currentDeckBuilder.id = deck.id; currentDeckBuilder.name = deck.name; document.getElementById('db-name').value = deck.name;
    if (!orig) dbFlash(tr`„${name}“ gespeichert (${deck.cards.length} Karten)` + (list.length < n0 ? tr` – gleiches Deck entfernt (doppelt).` : ''));
    dbSavedFx();
    return deck;
}
// Speichern-Icon: Punkt = ungespeicherte Änderungen; nach dem Speichern wird es kurz zum Haken
function dbDirtySync() { const b = document.getElementById('db-save-only-btn'); if (b) b.classList.toggle('dirty', dbUnsaved()); }
function dbSavedFx() {
    const b = document.getElementById('db-save-only-btn'); if (!b) return;
    dbDirtySync(); b.classList.remove('saved'); void b.offsetWidth; b.classList.add('saved');
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('saved'), 1400);
}
document.getElementById("db-save-only-btn").onclick = () => dbSave();
document.getElementById("db-name").addEventListener('input', dbDirtySync);
document.getElementById("db-name").addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
// Favorit (Stern neben dem Namen): ungespeichertes Deck wird dafür zuerst gespeichert
function dbFavSync() {
    const b = document.getElementById('db-fav-btn'); if (!b) return;
    const on = !!currentDeckBuilder.id && deckFavs().has(currentDeckBuilder.id);
    // Stern rechts oben im Heldenkasten: aktiv gold gefüllt, sonst Umriss mit leisem „Favorit“
    b.innerHTML = (on ? '' : `<span>${esc(tr('Favorit'))}</span>`) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
    b.classList.toggle('on', on);
    b.title = on ? tr('Favorit – nochmal tippen zum Entfernen') : tr('Als Favorit markieren (Deck-Übersicht → Favoriten)');
}
document.getElementById('db-fav-btn').onclick = () => {
    if (!currentDeckBuilder.id && !dbSave()) return;
    const on = deckFavToggle(currentDeckBuilder.id); dbFavSync();
    dbFlash(on ? tr('Zu den Favoriten hinzugefügt') : tr('Aus den Favoriten entfernt'));
};
document.getElementById("db-save-btn").onclick = () => {
    if (!currentDeckBuilder.cards.length) { dbFlash(tr('Das Deck ist leer.')); return; }
    const d = dbSave(); if (!d) return;
    // Ins Hauptmenü „Spielen“ mit diesem Deck für Spieler 1 – Gegner und Spieler/CPU wählt man dort
    DB_RET = null; dbHide();
    document.getElementById("deck-overview-modal").style.display = "none";
    openMainMenu(); openPlaySetup({ p: d.id });
};
document.getElementById("db-new-btn").onclick = () => { if (!currentDeckBuilder.cards.length) { openDeckBuilder(); return; } uiConfirm(tr('Neues Deck'), tr('Aktuelles Deck verwerfen und neu beginnen?'), tr('Verwerfen'), () => openDeckBuilder()); };
// Laden: Deck-Übersicht zur Auswahl; ungespeicherte Änderungen vorher speichern oder verwerfen
function dbUnsaved() {
    const cur = currentDeckBuilder; if (!cur.cards.length && !cur.heroId) return false;
    const d = cur.id && loadCustomDecks().find(x => x.id === cur.id);
    if (!d) return cur.view ? cur.view !== dbViewSig(cur.heroId, (cur.name || '').trim(), cur.cards) : cur.cards.length > 0;   // nur angesehenes öffentliches Deck: erst geändert = ungespeichert
    return d.hero !== cur.heroId || (cur.name || '').trim() !== d.name || [...d.cards].sort().join() !== [...cur.cards].sort().join();
}
const dbViewSig = (hero, name, cards) => hero + '|' + name + '|' + [...cards].sort().join();
// Anderes Deck öffnen: ungespeicherte Änderungen vorher speichern oder verwerfen
function dbLeaveDeck(go) {
    if (!dbUnsaved()) { go(); return; }
    openDecisionModal(tr('Deck laden'), esc(tr('Das aktuelle Deck hat ungespeicherte Änderungen. Vorher speichern?')), [
        { label: tr('Speichern'), cls: 'success', action: () => { if (dbSave()) go(); } },
        { label: tr('Verwerfen'), cls: 'danger', action: go },
        { label: tr('Abbrechen'), action: () => {} }]);
}
document.getElementById("db-load-btn").onclick = () => dbLeaveDeck(() => openDeckOverview({ title: tr('Deck laden'), current: currentDeckBuilder.id, pick: d => openDeckBuilder(d) }));
// Ausblenden ohne Rückfrage (Spielen, Löschen); Schließen fragt bei ungespeicherten Änderungen und führt dorthin zurück, woher man kam
function dbHide() { document.getElementById("deck-builder-modal").style.display = "none"; dbHoverHide(); closeDBHeroPicker(); dbMenuClose(); }
function dbClose() {
    if (dbRlFree()) { dbRlClose(); return; }                                              // Gegnerdeck-Modus der Roguelike-Galerie
    const go = () => { const ret = DB_RET; DB_RET = null; dbHide(); if (ret === 'ov') openDeckOverview(); };
    if (DBC.on || !dbUnsaved()) { go(); return; }
    openDecisionModal(tr('Ungespeicherte Änderungen'), esc(tr('Das Deck hat ungespeicherte Änderungen. Speichern?')), [
        { label: tr('Speichern'), cls: 'success', action: () => { if (dbSave()) go(); } },
        { label: tr('Verwerfen'), cls: 'danger', action: go },
        { label: tr('Abbrechen'), action: () => {} }]);
}
document.getElementById("db-close-btn").onclick = dbClose;
// ⋯-Menü: seltene Deck-Aktionen; ein Klick auf einen Eintrag oder daneben schließt es
function dbMenuClose() { const m = document.getElementById('db-menu'); if (m) m.classList.remove('open'); const b = document.getElementById('db-menu-btn'); if (b) b.classList.remove('on'); }
document.getElementById('db-menu-btn').onclick = (e) => {
    e.stopPropagation(); const m = document.getElementById('db-menu'), on = !m.classList.contains('open');
    m.classList.toggle('open', on); e.currentTarget.classList.toggle('on', on);
    // Anzahlen-Optimierer (sonst nur unten in der Deckliste): nur zeigen, wenn er starten kann
    const ob = document.getElementById('db-opt-btn'), hero = dbHero();
    if (ob) ob.style.display = !OPT.on && !DBC.on && hero && optCanRun(currentDeckBuilder.cards) ? '' : 'none';
};
document.getElementById('db-menu').addEventListener('click', () => setTimeout(dbMenuClose, 0));
// Die Ergebnisse stehen je Zeile in der Deckliste: aus der Tisch-Ansicht erst zur Liste wechseln
document.getElementById('db-opt-btn').onclick = () => { if (DB_TABLE.on) document.getElementById('db-layout-btn').click(); optStart(); };
document.addEventListener('click', (e) => { if (!e.target.closest('.db-menu-wrap')) dbMenuClose(); });

// --- SAMMLUNG ---
// Eigene Kartensammlung (z. B. die echten Karten im Schrank). Im Deck-Builder über „Sammlung“ umschalten: gleicher Pool, gleiche
// Filter, ein Klick legt die Karte in die Sammlung statt ins Deck (Umschalt+Klick: 4), Rechtsklick bzw. „−“ nimmt eine heraus.
// Rechts statt der Deckliste: Fortschritt je Set, welche eigenen Decks sich aus der Sammlung bauen lassen, Import/Export.
// Gespeichert in localStorage { v, cards: { id: Anzahl }, auto } – auto: Karten aus geöffneten Boostern kommen dazu.
// Der Deck-Modus zeigt nichts aus der Sammlung (getrennter Anwendungsfall).
const COLL_KEY = 'wow_tcg_collection';
function collLoad() {
    if (!DBC.cards) {
        let j = {}; try { j = JSON.parse(localStorage.getItem(COLL_KEY) || '{}') || {}; } catch (e) {}
        DBC.cards = {}; for (const [id, n] of Object.entries(j.cards || {})) if (n > 0) DBC.cards[id] = Math.floor(n);
        DBC.auto = !!j.auto;
    }
    return DBC.cards;
}
function collSave() { try { localStorage.setItem(COLL_KEY, JSON.stringify({ v: 1, cards: DBC.cards, auto: DBC.auto })); } catch (e) { dbFlash(tr('Speichern fehlgeschlagen: ') + e.message); } }
const collN = id => collLoad()[id] || 0;
const collHas = () => { for (const id in collLoad()) if (CARDS[id]) return true; return false; };
function collAdd(id, d) {
    if (CARDS[id] && CARDS[id].raidOnly) { showToast(tr`⚠ „${CARDS[id].name}“ ist eine Raid- oder Dungeon-Karte und gehört nicht in die Sammlung.`, true, 3500); return; }
    const c = collLoad(), old = c[id] || 0, n = Math.max(0, Math.min(999, old + d));
    if (n === old) return;
    if (n) c[id] = n; else delete c[id];
    collSave(); dbUpdateTile(id); collRender(); collPoolCount();
}
// Zahl über dem Pool: in der Sammlung „N Karten · M vorhanden“
function collPoolCount() {
    if (!DBC.on) return;
    const l = DB_POOL.list; document.getElementById('db-pool-count').textContent = tr`${l.length} Karten · ${l.filter(c => collN(c.id)).length} vorhanden`;
}
// Kachel im Pool: Anzahl „×N“ (grün ab 4), fehlende Karten abgeblendet, „−“ nimmt eine Kopie heraus (auch auf Touch)
function collTileBadge(tile, card) {
    const n = collN(card.id), b = tile.querySelector('.db-tile-count');
    b.className = 'db-tile-count' + (n ? ' has' : '') + (n >= 4 ? ' full' : ''); b.textContent = n ? '×' + n : '';
    tile.classList.toggle('coll-miss', !n && !card.raidOnly);
    let m = tile.querySelector('.db-coll-minus');
    if (n && !m) {
        m = document.createElement('button'); m.className = 'db-coll-minus'; m.textContent = '−'; m.title = tr('Eine Kopie aus der Sammlung nehmen');
        m.onclick = (e) => { e.stopPropagation(); collAdd(card.id, -1); }; tile.appendChild(m);
    } else if (!n && m) m.remove();
}
// Umschalten Deck ↔ Sammlung. Jeder Modus behält seinen Klassenfilter; der Held des Decks bleibt unberührt.
// Filter (Suche, Typ, Kosten, Klasse, Zusatzfilter, Set, Sortierung) merkt sich jeder Modus für sich
const dbFilterGet = () => ({ type: DBF.type, cost: DBF.cost, cls: DBF.cls, neutralAb: DBF.neutralAb, neutralKey: DBF.neutralKey, raid: DBF.raid, ctx: { ...DBF.ctx },
    q: document.getElementById('db-search').value, set: document.getElementById('db-set-filter').value, sort: document.getElementById('db-sort').value });
const DB_FILTER_NEW = dbFilterGet();   // Ausgangsstand beim Laden (für die erste Sammlung)
function dbFilterSet(f) {
    Object.assign(DBF, { type: f.type, cost: f.cost, cls: f.cls, neutralAb: f.neutralAb, neutralKey: f.neutralKey, raid: f.raid, ctx: { ...f.ctx } });
    document.getElementById('db-search').value = f.q; document.getElementById('db-sort').value = f.sort;
    const sel = document.getElementById('db-set-filter'); sel.value = f.set; if (sel.value !== f.set) sel.value = 'all';
    document.querySelectorAll('#db-type-chips button').forEach(x => x.classList.toggle('on', x.dataset.type === f.type));
    document.querySelectorAll('#db-cost-chips button').forEach(x => x.classList.toggle('on', x.dataset.cost === f.cost));
    if (window.dbFilterBadge) dbFilterBadge();
}
function collSetMode(on, quiet) {
    if (DBC.on === on) return;
    const mine = dbFilterGet();
    DBC.on = on;
    if (on) { DBC.deckF = mine; dbSetOptions(true); dbFilterSet(DBC.collF || DB_FILTER_NEW); }
    else { DBC.collF = mine; dbSetOptions(false); dbFilterSet(DBC.deckF || DB_FILTER_NEW); }
    document.getElementById('deck-builder-modal').classList.toggle('db-coll', on);
    dbLayoutPlace();
    dbHoverHide();
    if (typeof closeDeckCoach === 'function') closeDeckCoach();
    if (!quiet) renderDBAll();
}
// Fehlende Kopien für ein Deck: { n: Anzahl, ids: Liste mit Wiederholung }
function collShort(cards) {
    const out = { n: 0, ids: [] }; if (!collHas()) return out;
    const need = {}; cards.forEach(id => need[id] = (need[id] || 0) + 1);
    for (const id in need) { const k = need[id] - collN(id); for (let i = 0; i < k; i++) out.ids.push(+id); if (k > 0) out.n += k; }
    return out;
}
// Zeile einer Kartenliste. Gibt es den Namen mehrfach (Nachdrucke), steht die Set-Angabe dabei, die dbParseList wieder erkennt
let COLL_NAMES = null, COLL_CODES = null;
function collLine(c, n) {
    if (!COLL_NAMES) {
        COLL_NAMES = {}; Object.values(CARDS).forEach(x => { if (!x.isToken) { const k = dbNorm(x.name); COLL_NAMES[k] = (COLL_NAMES[k] || 0) + 1; } });
        COLL_CODES = {}; for (const [k, v] of Object.entries(DB_SET_CODES)) if (!(v in COLL_CODES) && /^[a-z][a-z ]*$/.test(k)) COLL_CODES[v] = k;
    }
    const code = COLL_NAMES[dbNorm(c.name)] > 1 && COLL_CODES[c.set || 1];
    return `${n} ${c.name}${code ? ` (${code} ${c.set ? c.num : c.id})` : ''}`;
}
// Liste nach Set (Reihenfolge des Deck-Builders), je Set nach Kartennummer
function collListText(ids, title) {
    const cnt = {}; ids.forEach(id => { if (CARDS[id]) cnt[id] = (cnt[id] || 0) + 1; });
    const lines = [`# ${title}`, ''];
    collGroups(false).forEach(g => {
        const list = Object.keys(cnt).map(Number).filter(id => g.keys.has(String(CARDS[id].set || 1)))
            .sort((a, b) => (DB_SET_ORDER[CARDS[a].set || 1] ?? 999) - (DB_SET_ORDER[CARDS[b].set || 1] ?? 999) || (CARDS[a].set ? CARDS[a].num : a) - (CARDS[b].set ? CARDS[b].num : b));
        if (!list.length) return;
        lines.push(`# ${g.name}`); list.forEach(id => lines.push(collLine(CARDS[id], cnt[id]))); lines.push('');
    });
    return lines.join('\n').trim() + '\n';
}
function collExportText() {
    const ids = []; for (const [id, n] of Object.entries(collLoad())) if (CARDS[id]) for (let i = 0; i < n; i++) ids.push(+id);
    return collListText(ids, tr('Sammlung'));
}
// Set-Namen für Tabelle und Import: name[Set-Nummer] = Anzeigename; find[normierter Name] = [Set-Nummern]
// (Namen aus DB_SETS ohne „1 · “, ihre Nummer, Gruppen wie „Raid-Beute“, alle Kürzel aus DB_SET_CODES)
let COLL_SETN = null;
function collSetNames() {
    if (COLL_SETN) return COLL_SETN;
    const name = {}, find = {}, add = (k, sets) => { k = dbNorm(String(k)); if (k && !find[k]) find[k] = sets; };
    DB_SETS.forEach(([v, n]) => {
        const keys = String(v).split(',').map(Number), clean = String(n).replace(/^\d+\s*·\s*/, ''), no = String(n).match(/^(\d+)\s*·/);
        if (keys.length === 1) name[keys[0]] = clean;
        add(clean, keys); if (no) add(no[1], keys);
        if (typeof I18N_EN === 'object') for (const [de, en] of Object.entries(I18N_EN)) if (en === n || de === n) { add(de, keys); add(en, keys); }   // Gruppen in beiden Sprachen
    });
    const long = {}; for (const [k, v] of Object.entries(DB_SET_CODES)) { add(k, [v]); if (!long[v] || k.length > long[v].length) long[v] = k; }
    for (const [v, k] of Object.entries(long)) if (!name[v]) name[v] = k.replace(/\b[a-z]/g, x => x.toUpperCase());
    return COLL_SETN = { name, find };
}
const collSetName = s => collSetNames().name[s] || 'Set ' + s;
const collNum = c => c.set ? c.num : c.id;
const collSort = (a, b) => (DB_SET_ORDER[CARDS[a].set || 1] ?? 999) - (DB_SET_ORDER[CARDS[b].set || 1] ?? 999) || (CARDS[a].set || 1) - (CARDS[b].set || 1) || collNum(CARDS[a]) - collNum(CARDS[b]);
// Tabelle für Excel (Tabulator-getrennt, Kopfzeile): Set, Nr, Name, Typ, Seltenheit, Anzahl. ids = null: alle Karten der Sammlung
const collExportFmt = () => DBC.expFmt === 'list' ? collExportText() : collTableText(DBC.expFmt === 'tsvsel' ? DB_POOL.list.map(x => x.id) : null);
function collTableText(ids) {
    const c = collLoad();
    if (!ids) ids = Object.keys(c).map(Number).filter(id => CARDS[id] && c[id]);
    const rows = [[tr('Set'), tr('Nr'), 'Name', tr('Typ'), tr('Seltenheit'), tr('Anzahl')].join('\t')];
    [...ids].sort(collSort).forEach(id => { const x = CARDS[id];
        rows.push([collSetName(x.set || 1), collNum(x), x.name, x.type || '', RARITIES[id] || x.rarity || '', c[id] || 0].join('\t')); });
    return rows.join('\n') + '\n';
}
// Sammlungs-Import. Versteht drei Arten von Zeilen (gemischt):
//  · Kartenzeilen wie beim Deck-Import („3 Weeble“, „3x Weeble (azeroth 32)“) → dbParseList
//  · Set-Zeilen „Set azeroth 4“, „Set: Heroes of Azeroth x4“, „4x Set dark portal, outland“, „Set Raid-Beute 1“ → jede Karte der Sets N-mal
//  · Tabellenzeilen (Tabulator-getrennt, aus Excel kopiert): Spalten über die Kopfzeile (Anzahl/Count, Name, Set, Nr),
//    ohne Kopfzeile: Name = Zelle mit Kartenname, Anzahl = letzte Zahl. Leere Anzahl unter einer Kopfzeile = 0.
// Ergebnis: cnt[id] (Karten- und Tabellenzeilen), fill[id] (Set-Zeilen), sets (erkannte Set-Namen), report
function collParseImport(text) {
    const S = collSetNames(), out = { cnt: {}, fill: {}, sets: [], report: [] }, rest = [];
    const byName = {}, bySN = {};
    Object.values(CARDS).forEach(x => { if (x.isToken) return; (byName[dbNorm(x.name)] = byName[dbNorm(x.name)] || []).push(x); bySN[(x.set || 1) + ':' + collNum(x)] = x; });
    const de = typeof cardDeIndex === 'function' && cardDeIndex(); if (de) for (const k in de) if (!byName[k]) { const l = de[k].flatMap(e => byName[e] || []); if (l.length) byName[k] = l; }   // deutsche Namen
    const deSet = typeof CARD_LANG !== 'undefined' && CARD_LANG.de.setNamen || {};
    const setOf = s => { s = String(s || '').trim(); const en = Object.keys(deSet).find(k => dbNorm(deSet[k]) === dbNorm(s.replace(/^set\s+/i, ''))); if (en) s = en; return s ? S.find[dbNorm(s.replace(/^set\s+/i, ''))] || S.find[dbNorm(s)] || null : null; };
    const H = { n: /^(anzahl|anz|count|qty|quantity|menge|stuck|stück|besitz|have|owned|copies|kopien)$/, name: /^(name|karte|kartenname|card|card name)$/,
        set: /^(set|edition|erweiterung)$/, num: /^(nr|nummer|number|no|num|#)$/ };
    let cols = null;
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim(); if (!line || line.startsWith('#') || line.startsWith('//')) continue;
        if (raw.includes('\t')) {
            const cells = raw.split('\t').map(x => x.trim());
            const hc = {}; cells.forEach((x, i) => { const k = dbNorm(x); for (const [h, re] of Object.entries(H)) if (re.test(k) && !(h in hc)) hc[h] = i; });
            if ('name' in hc || ('set' in hc && 'num' in hc)) { cols = hc; continue; }   // Kopfzeile
            let card = null, n;
            const setKeys = cols && 'set' in cols ? setOf(cells[cols.set]) : null, num = cols && 'num' in cols ? parseInt(cells[cols.num]) : NaN;
            const nm = cols && 'name' in cols ? cells[cols.name] : cells.find(x => byName[dbNorm(x.replace(/\([^)]*\)/g, ' '))]);
            if (setKeys && !isNaN(num)) for (const s of setKeys) { const x = bySN[s + ':' + num]; if (x && (!nm || (byName[dbNorm(nm)] || []).includes(x))) { card = x; break; } }
            if (!card && nm) { const l = byName[dbNorm(nm.replace(/\([^)]*\)/g, ' '))] || []; card = (setKeys && l.find(x => setKeys.includes(x.set || 1))) || l[0] || null; }
            if (cols && 'n' in cols) n = parseInt(cells[cols.n]) || 0;
            else { const nums = cells.filter(x => /^\d+$/.test(x)); n = nums.length ? parseInt(nums[nums.length - 1]) : 1; }
            if (!card) { if (nm || cells.some(x => /[a-z]/i.test(x))) out.report.push({ bad: true, msg: tr`„${nm || cells.join(' ')}“ nicht gefunden` }); continue; }
            out.cnt[card.id] = (out.cnt[card.id] || 0) + Math.max(0, n);
            continue;
        }
        const sm = line.match(/^(?:(\d+)\s*[x×*]?\s*)?(?:set|sets|komplett|complete)\b\s*[:=-]?\s*(.+)$/i);
        if (sm) {
            let names = sm[2], n = sm[1] ? parseInt(sm[1]) : null;
            const split = s => s.split(/\s*[,;+]\s*|\s+und\s+|\s+and\s+/i).filter(Boolean);
            let found = split(names).map(setOf);
            if (found.some(x => !x)) {   // Anzahl am Ende: „azeroth 4“, „azeroth x4“, „azeroth = 4“, „azeroth 4x“
                const tm = names.match(/^(.*?)\s*(?:[x×=:]\s*(\d+)|(\d+)\s*[x×]|\s(\d+))\s*$/i);
                if (tm) { const f2 = split(tm[1]).map(setOf); if (f2.length && f2.every(Boolean)) { found = f2; names = tm[1]; n = parseInt(tm[2] || tm[3] || tm[4]); } }
            }
            if (!found.length || found.some(x => !x)) { out.report.push({ bad: true, msg: tr`Set „${names.trim()}“ nicht gefunden` }); continue; }
            if (n == null) n = 1;
            const keys = new Set(found.flat());
            Object.values(CARDS).forEach(x => { if (!x.isToken && keys.has(x.set || 1)) out.fill[x.id] = Math.max(out.fill[x.id] || 0, n); });
            split(names).forEach(s => out.sets.push(s.trim()));
            continue;
        }
        rest.push(raw);
    }
    if (rest.length) { const r = dbParseList(rest.join('\n'), null, true); r.cards.forEach(id => out.cnt[id] = (out.cnt[id] || 0) + 1); out.report.push(...r.report); }
    return out;
}
// Übernehmen. replace = false: Kartenzeilen zählen dazu, Set-Zeilen füllen auf (mindestens N);
// replace = true: genannte Karten bekommen genau die Anzahl (Set-Zeilen zuerst, einzelne Karten danach), nicht genannte bleiben
function collApplyImport(r, replace, c = collLoad()) {
    let d = 0;
    const put = (id, v) => { v = Math.max(0, Math.min(999, v)); d += v - (c[id] || 0); if (v) c[id] = v; else delete c[id]; };
    for (const [id, n] of Object.entries(r.fill)) put(id, replace ? n : Math.max(c[id] || 0, n));
    for (const [id, n] of Object.entries(r.cnt)) put(id, replace ? n : (c[id] || 0) + n);
    return d;
}
function collImportSummary(r) {
    const ids = new Set([...Object.keys(r.cnt), ...Object.keys(r.fill)]);
    return tr`${ids.size} verschiedene Karten erkannt` + (r.sets.length ? tr` · Sets: ${r.sets.join(', ')}` : '');
}
// Set-Gruppen wie in der Set-Auswahl (DB_SETS, fehlende Sets einzeln) mit Anzahl Karten und vorhandenen
function collGroups(count = true) {
    const seen = new Set(); DB_SETS.forEach(([v]) => String(v).split(',').forEach(k => seen.add(k)));
    const all = Object.values(CARDS).filter(c => !c.isToken);
    const rest = [...new Set(all.map(c => String(c.set || 1)))].filter(k => !seen.has(k)).sort((a, b) => a - b);
    const groups = [...DB_SETS, ...rest.map(k => [k, 'Set ' + k, 'promo'])].map(([v, name, cls]) => ({ v: String(v), name, cls, keys: new Set(String(v).split(',')), tot: 0, have: 0 }));
    if (!count) return groups;
    const byKey = {}; groups.forEach(g => g.keys.forEach(k => { if (!byKey[k]) byKey[k] = g; }));
    const c = collLoad();
    all.forEach(card => { const g = byKey[String(card.set || 1)]; if (!g) return; g.tot++; if (c[card.id]) g.have++; });
    return groups.filter(g => g.tot);
}
// Rechte Seite in der Sammlung: Kennzahlen, Sets (Klick filtert den Pool), eigene Decks (baubar?), Optionen
function collRender() {
    if (!DBC.on) return;
    const c = collLoad(), groups = collGroups();
    const tot = groups.reduce((a, g) => a + g.tot, 0), have = groups.reduce((a, g) => a + g.have, 0);
    let copies = 0, playsets = 0; for (const [id, n] of Object.entries(c)) if (CARDS[id]) { copies += n; if (n >= 4) playsets++; }
    const fill = document.getElementById('db-progress-fill'); fill.style.width = (tot ? have / tot * 100 : 0) + '%'; fill.className = 'coll';
    const cnt = document.getElementById('db-count'); cnt.textContent = tot ? (have / tot * 100).toFixed(have && have < tot ? 1 : 0) + ' %' : ''; cnt.className = 'coll';
    cnt.title = tr`${have} von ${tot} verschiedenen Karten`;
    document.querySelectorAll('#db-warnings .db-warn').forEach(x => x.remove());
    const box = document.getElementById('db-deck-cards'); box.classList.remove('opt'); box.innerHTML = '';
    box.insertAdjacentHTML('beforeend', `<div class="dbc-sum">
        <div><b>${have}</b><span>${tr`von ${tot} Karten`}</span></div>
        <div><b>${copies}</b><span>${tr('Kopien insgesamt')}</span></div>
        <div><b>${playsets}</b><span>${tr('Playsets (4×)')}</span></div></div>`);
    if (!copies) box.insertAdjacentHTML('beforeend', `<div class="db-empty">${tr('Klicke links auf Karten, um sie zur Sammlung hinzuzufügen.<br>Umschalt+Klick: 4 Kopien · Rechtsklick oder <b>−</b>: eine weniger.<br>Oder füge unten mit <b>Import</b> eine Kartenliste ein.')}</div>`);
    // Sets
    const cur = document.getElementById('db-set-filter').value;
    box.insertAdjacentHTML('beforeend', `<div class="db-group" style="--tc:#c9a84c">${tr('Sets')}<span>${have} / ${tot}</span></div>`);
    groups.forEach(g => {
        const p = g.have / g.tot * 100, row = document.createElement('div');
        row.className = `dbc-set set-${g.cls}` + (g.v === cur ? ' on' : '') + (g.have === g.tot ? ' done' : '');
        row.title = tr`${g.name}: ${g.have} von ${g.tot} Karten – Klick zeigt das Set links`;
        row.innerHTML = `<span class="dbc-set-name">${esc(g.name)}</span><span class="dbc-bar"><i style="width:${p.toFixed(1)}%"></i></span><span class="dbc-set-n">${g.have}/${g.tot}</span>`;
        row.onclick = () => {
            const sel = document.getElementById('db-set-filter'); sel.value = sel.value === g.v ? 'all' : g.v;
            sel.dispatchEvent(new Event('change', { bubbles: true }));   // Pool neu und Zahl am Filter-Knopf
            collRender();
        };
        box.appendChild(row);
    });
    // Eigene Decks: komplett aus der Sammlung baubar oder wie viele Kopien fehlen; Klick öffnet das Deck
    const decks = copies ? loadCustomDecks().filter(d => !isTourneyDeck(d) && Array.isArray(d.cards)) : [];
    if (decks.length) {
        const rows = decks.map(d => ({ d, miss: collShort(d.cards).n })).sort((a, b) => a.miss - b.miss || a.d.name.localeCompare(b.d.name));
        box.insertAdjacentHTML('beforeend', `<div class="db-group" style="--tc:#4ade80">${tr('Deine Decks')}<span>${tr`${rows.filter(r => !r.miss).length} baubar`}</span></div>`);
        rows.forEach(({ d, miss }) => {
            const row = document.createElement('div'); row.className = 'dbc-deck' + (miss ? '' : ' ok');
            const h = CARDS[d.hero];
            row.innerHTML = `${h && CLASS_ICONS[h.class] ? `<img src="${CLASS_ICONS[h.class]}" alt="">` : '<i></i>'}<span class="dbc-deck-name">${esc(d.name)}</span><span class="dbc-deck-st">${miss ? esc(tr`fehlt ${miss}`) : tr('✓ komplett')}</span>`;
            row.title = tr('Deck öffnen');
            row.onclick = () => { collSetMode(false); dbLeaveDeck(() => openDeckBuilder(d)); };
            box.appendChild(row);
        });
    }
    // Optionen
    const opt = document.createElement('div'); opt.className = 'dbc-opts';
    opt.innerHTML = `<div class="db-group" style="--tc:#b9a888">${tr('Optionen')}<span></span></div>
        <label class="db-toggle"><input type="checkbox" id="dbc-auto"${DBC.auto ? ' checked' : ''}><span class="db-toggle-sw"></span>${tr('Karten aus geöffneten Boostern hinzufügen')}</label>
        <div class="dbc-btns"><button data-a="imp" title="${tr('Kartenliste einfügen – die Karten kommen dazu')}">Import</button><button data-a="exp" title="${tr('Sammlung als Kartenliste')}">Export</button>
        <button data-a="miss" title="${tr('Alle Karten der aktuellen Auswahl links, die dir fehlen, als Liste')}">${tr('Fehlende als Liste')}</button><button data-a="clr" class="danger">${tr('Leeren')}</button></div>
        <div class="dbc-fill" title="${tr('Jede Karte der Auswahl links (z. B. ein ganzes Set) auf mindestens so viele Kopien auffüllen')}">${tr('Auswahl links auf')}
        <span class="db-chips">${[1, 2, 3, 4].map(n => `<button data-fill="${n}">${n}×</button>`).join('')}</span></div>`;
    opt.querySelectorAll('[data-fill]').forEach(b => b.onclick = () => {
        const n = +b.dataset.fill, all = DB_POOL.list, k = all.filter(x => collN(x.id) < n).length;
        if (!k) { dbFlash(tr`Alle ${all.length} Karten der Auswahl hast du schon mindestens ${n}-mal.`); return; }
        uiConfirm(tr('Sammlung auffüllen'), tr`${k} von ${all.length} Karten der Auswahl links auf ${n} Kopien auffüllen? Karten mit mehr Kopien bleiben, wie sie sind.`, tr('Auffüllen'), () => {
            const c = collLoad(); all.forEach(x => { if ((c[x.id] || 0) < n) c[x.id] = n; }); collSave();
            renderDBPool(); collRender(); dbFlash(tr`${k} Karten auf ${n} Kopien aufgefüllt`);
        }, 'success');
    });
    opt.querySelector('#dbc-auto').onchange = (e) => { DBC.auto = e.target.checked; collSave(); };
    opt.querySelector('[data-a="imp"]').onclick = () => openDbIO('cimport');
    opt.querySelector('[data-a="exp"]').onclick = () => { if (!copies) { dbFlash(tr('Die Sammlung ist leer.')); return; } openDbIO('cexport'); };
    opt.querySelector('[data-a="miss"]').onclick = () => {
        const ids = DB_POOL.list.filter(x => !collN(x.id)).map(x => x.id);
        if (!ids.length) { dbFlash(tr('In der aktuellen Auswahl fehlt dir keine Karte.')); return; }
        openDbIO('cmiss', collListText(ids, tr('Fehlende Karten')));
    };
    opt.querySelector('[data-a="clr"]').onclick = () => {
        if (!copies) return;
        uiConfirm(tr('Sammlung leeren'), tr`Alle ${copies} Karten aus der Sammlung entfernen? Das lässt sich nicht rückgängig machen – exportiere sie vorher, wenn du sie behalten willst.`, tr('Leeren'),
            () => { DBC.cards = {}; collSave(); renderDBPool(); collRender(); });
    };
    box.appendChild(opt);
}
// Booster (Option „Karten aus geöffneten Boostern hinzufügen“)
function collBoosterAdd(ids) {
    collLoad(); if (!DBC.auto || !ids.length) return;
    ids.forEach(id => DBC.cards[id] = (DBC.cards[id] || 0) + 1); collSave();
    showToast(tr`${ids.length} Karten zur Sammlung hinzugefügt`, false, 2000);
}
document.getElementById('db-coll-back').onclick = () => collSetMode(false);
document.getElementById('db-coll-close').onclick = () => document.getElementById('db-close-btn').click();
document.getElementById('db-own-chips').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    DBC.own = b.dataset.own; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    renderDBPool();
});

// --- IMPORT / EXPORT als Textliste: "4 Weeble" (Anzahl Leerzeichen Name), optional "Hero: Name" ---
function dbExportText() {
    const hero = dbHero(); const counts = {}; currentDeckBuilder.cards.forEach(id => counts[id] = (counts[id] || 0) + 1);
    const lines = [`# ${currentDeckBuilder.name || 'Deck'}`, `Hero: ${hero ? hero.name + (CU.is(hero.id) ? ` [CU:${hero.id}]` : '') : ''}`, ''];
    DB_TYPES.forEach(t => { const ids = Object.keys(counts).map(Number).filter(id => t.is(CARDS[id])).sort((a, b) => (CARDS[a].cost || 0) - (CARDS[b].cost || 0) || CARDS[a].name.localeCompare(CARDS[b].name));
        if (!ids.length) return; lines.push(`# ${t.label}`); ids.forEach(id => lines.push(`${counts[id]} ${CARDS[id].name}${CU.is(id) ? ` [CU:${id}]` : ''}`)); lines.push(''); });
    const defs = CU.defsOf([currentDeckBuilder.heroId, ...currentDeckBuilder.cards]); if (defs) for (const id in defs) lines.push(`# CU:${id} ${btoa(unescape(encodeURIComponent(JSON.stringify(defs[id]))))}`);   // Baustein-Karten: Beschreibung mitgeben
    return lines.join('\n').trim() + '\n';
}
const DB_SET_CODES = { 'darkmoon faire': 29, 'winter veil': 28, 'feast of winter veil': 28, 'bc crafted': 22, 'burning crusade crafted': 22, crafted: 22, 'gladiator crafted': 23, 'gladiators crafted': 23, 'blood of gladiators crafted': 23, 'honor crafted': 24, 'fields of honor crafted': 24, 'scourgewar crafted': 25, 'wrathgate crafted': 26, 'icecrown crafted': 27, 'death knight starter': 20, 'death knight starter set': 20, knight: 20, 'drums crafted': 21, 'drums of war crafted': 21, 'grand melee': 15, 'arena grand melee': 15, melee: 15, magtheridon: 16, "magtheridon's lair": 16, 'black temple': 17, naxxramas: 18, naxx: 18, citadel: 19, 'icecrown citadel': 19, icecrown: 14, ic: 14, wrathgate: 13, wg: 13, scourgewar: 12, sw: 12, honor: 11, 'fields of honor': 11, foh: 11, gladiator: 10, gladiators: 10, 'blood of gladiators': 10, bog: 10, drums: 9, 'drums of war': 9, dow: 9, illidan: 8, 'hunt for illidan': 8, 'the hunt for illidan': 8, thfi: 8, betrayer: 7, 'servants of the betrayer': 7, sotb: 7, legion: 6, 'march of the legion': 6, motl: 6, azeroth: 1, 'heroes of azeroth': 1, hoa: 1, 'dark portal': 2, darkportal: 2, 'through the dark portal': 2, tdp: 2, outland: 3, 'fires of outland': 3, foo: 3, onyxia: 4, "onyxia's lair": 4, 'molten core': 5, moltencore: 5 };
// Kartenliste lesen (sehr nachsichtig): ergibt { heroId, name, cards, report[] }
//  "4 Name", "4x Name", "4 x Name", "4Name", "Name" (= 1×) · Klammern wie "(AZEROTH 32/361)" werden ignoriert
//  bzw. zur eindeutigen Zuordnung genutzt · "Name: …" = Deckname · "Hero: …" oder eine Zeile mit einem Heldennamen = Held
//  · Zeilen ohne gültigen Kartennamen werden ignoriert.
// coll: Sammlung – Helden sind Karten wie alle anderen, keine Obergrenze von 4 Kopien, keine Prüfung gegen den Helden
// Namensindex einmal je Kartenstand (vorher bei jedem Aufruf neu: beim Start und in der Deck-Übersicht hunderte Turnier-/Meta-Listen
// × alle Karten – auf dem Tablet über 10 s Standbild)
// Kommen Karten dazu (Roguelike lädt nach), wird neu sortiert, normalisierte Namen bleiben gemerkt (dbNorm ist der teure Teil)
let DB_NAME_IDX = null;
const DB_NORM_PLAIN = /^[a-z0-9'!?,:-]+(?: [a-z0-9'!?,:-]+)*$/;                     // schon normal: dbNorm änderte nichts (schneller Weg)
function dbNameIndex() {
    if (DB_NAME_IDX && DB_NAME_IDX.ok) return DB_NAME_IDX.map;                          // in dieser Aufgabe schon geprüft (Deck-Übersicht: ~200 Listen)
    const keys = Object.keys(CARDS);
    if (DB_NAME_IDX && DB_NAME_IDX.n === keys.length) { dbNameOk(); return DB_NAME_IDX.map; }
    const memo = DB_NAME_IDX ? DB_NAME_IDX.memo : new Map(), map = {};
    for (const k of keys) { const c = CARDS[k]; if (c.isToken) continue;
        let nk = memo.get(c.name);
        if (nk === undefined) { const l = c.name.toLowerCase(); nk = DB_NORM_PLAIN.test(l) ? l : dbNorm(c.name); memo.set(c.name, nk); }
        (map[nk] = map[nk] || []).push(c); }
    DB_NAME_IDX = { n: keys.length, map, memo }; dbNameOk();
    return map;
}
function dbNameOk() { DB_NAME_IDX.ok = true; setTimeout(() => { if (DB_NAME_IDX) DB_NAME_IDX.ok = false; }, 0); }   // Karten kommen nie mitten in einer Aufgabe dazu
function dbParseList(text, heroId, coll = false) {
    for (const m of String(text).matchAll(/^#\s*CU:(\d{16})\s+([\w+/=]+)\s*$/gm)) try { CU.learn({ [m[1]]: JSON.parse(decodeURIComponent(escape(atob(m[2])))) }); } catch (e) {}
    const byName = dbNameIndex();
    const bySetNum = (set, num) => Object.values(CARDS).find(c => (c.set || 1) === set && (c.set ? c.num : c.id) === num && !c.isToken);
    const out = { heroId, name: null, cards: [], report: [] };
    let wantHero = false, heroFound = false;
    const lookup = (rawName) => {
        // Set-Angabe in Klammern ("(AZEROTH 32/361)", "(Dark Portal-12)") zur Zuordnung
        let exact = null;
        const sm = rawName.match(/\(\s*([a-z][a-z ]*?)[\s-]*(\d+)\s*(?:\/\s*\d+)?\s*[a-z]?\s*\)/i);
        if (sm && DB_SET_CODES[sm[1].trim().toLowerCase()]) exact = bySetNum(DB_SET_CODES[sm[1].trim().toLowerCase()], parseInt(sm[2]));
        const name = rawName.replace(/\([^)]*\)/g, ' ').replace(/\s+-\s+(tdp|foo|hoa)$/i, '').trim();
        const de = !byName[dbNorm(name)] && typeof cardDeIndex === 'function' && cardDeIndex();      // deutsche Namen (cardlang.js), sobald die Texte geladen sind
        const list = byName[dbNorm(name)] || (de && de[dbNorm(name)] || []).flatMap(k => byName[k] || []);
        if (exact && dbNorm(exact.name) === dbNorm(name)) return [exact];
        return list;
    };
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim(); if (!line || line.startsWith('#') || line.startsWith('//')) continue;
        const nm = line.match(/^(name|deck|deckname)\s*:\s*(.+)$/i);
        if (nm) { out.name = nm[2].trim(); continue; }
        const hm = line.match(/^(hero|held)\s*:?\s*(.*)$/i);
        if (hm) { if (hm[2].trim()) { const own = /\[CU:(\d{16})\]/.exec(hm[2]), h = own && CU.make(+own[1]) ? CARDS[+own[1]] : lookup(hm[2].replace(/\s*\[CU:\d+\]/, '')).find(c => c.type === 'Hero'); if (h) { out.heroId = h.id; heroFound = true; } else out.report.push({ bad: true, msg: tr`Held „${hm[2].trim()}“ nicht gefunden` }); } else wantHero = true; continue; }
        const m = line.match(/^(\d+)\s*(?:[x×](?=\s)|\*)?\s*(.+)$/i);   // „4x Name“, aber „4 Xanata“ bleibt Xanata
        const n = m ? parseInt(m[1]) : 1, rawName = m ? m[2] : line;
        const cu = /\[CU:(\d{16})\]/.exec(rawName), cands = cu && CU.make(+cu[1]) ? [CARDS[+cu[1]]] : lookup(rawName);   // angepasste Karte: die Kennung hinter dem Namen
        if (!cands.length) { if (m && !/^\d+$/.test(rawName.trim())) out.report.push({ bad: true, msg: tr`„${rawName.replace(/\([^)]*\)/g, '').trim()}“ nicht gefunden` }); continue; }
        const hero = cands.find(c => c.type === 'Hero');
        // Zeile ohne Zahl kann der Held sein – ebenso "1 Heldenname", solange noch kein Held feststeht (Listen von Deck-Seiten)
        if (hero && !coll && (!m || wantHero || (n === 1 && !heroFound))) { out.heroId = hero.id; wantHero = false; heroFound = true; continue; }
        const nonHero = coll ? cands : cands.filter(c => c.type !== 'Hero');
        if (!nonHero.length) continue;
        wantHero = false;
        out.cards.push({ n, cands: nonHero, name: rawName });
    }
    // Karten zuordnen: bei gleichnamigen Karten die, die der Held spielen kann
    const hero = CARDS[out.heroId];
    const res = [];
    out.cards.forEach(({ n, cands, name }) => {
        const c = cands.find(x => hero && dbLegal(x, hero)) || cands[0];
        const have = res.filter(x => baseCardId(x) === baseCardId(c.id)).length; const room = c.unlimited || coll ? n : Math.max(0, 4 - have);
        if (room < n) out.report.push({ bad: true, msg: tr`„${c.name}“: nur 4 Kopien erlaubt (${n} angegeben)` });
        if (hero && !coll && !dbLegal(c, hero)) out.report.push({ bad: true, msg: tr`„${c.name}“ passt nicht zu ${hero.name}` });
        for (let i = 0; i < Math.min(n, room); i++) res.push(c.id);
    });
    out.cards = res;
    return out;
}
let DB_IO_MODE = 'import';
// mode: import / export (Deck), cimport / cexport (Sammlung), cmiss (fertige Liste in text: fehlende Karten)
function openDbIO(mode, text) {
    DB_IO_MODE = mode;
    const ta = document.getElementById('db-io-text'), imp = mode === 'import' || mode === 'cimport';
    document.getElementById('db-io-title').textContent = { import: tr('Deck importieren'), export: tr('Deck exportieren'), cimport: tr('Karten zur Sammlung hinzufügen'), cexport: tr('Sammlung exportieren'), cmiss: tr('Fehlende Karten') }[mode];
    document.getElementById('db-io-help').innerHTML = mode === 'import'
        ? tr('Eine Karte pro Zeile, z. B. <code>4 Weeble</code>, <code>4x Weeble</code> oder <code>4Weeble</code>. Ohne Zahl zählt die Karte einmal; ein Heldenname wird zum Helden. <code>Name: …</code> setzt den Decknamen. Alles andere wird ignoriert. Das aktuelle Deck wird ersetzt.')
        : mode === 'cimport' ? tr('Eine Karte pro Zeile, z. B. <code>3 Weeble</code> oder <code>3x Weeble</code> (ohne Zahl: einmal). Ganze Sets: <code>Set azeroth 4</code> oder <code>Set dark portal, outland x4</code>. Tabellen aus Excel (mit Kopfzeile <i>Anzahl</i>, <i>Name</i>, <i>Set</i>, <i>Nr</i>) einfach einfügen. <b>Dazuzählen</b>: Karten kommen dazu, Sets werden aufgefüllt. <b>Anzahl setzen</b>: genannte Karten bekommen genau diese Anzahl.')
        : mode === 'cmiss' ? tr('Diese Karten fehlen dir noch – zum Kopieren, z. B. als Einkaufs- oder Tauschliste.')
        : mode === 'cexport' ? tr('<b>Tabelle</b>: kopieren und in Excel einfügen – jede Angabe landet in einer eigenen Spalte. Die Tabelle (auch geändert) lässt sich mit „Anzahl setzen“ wieder importieren.')
        : tr('Diese Liste kannst du kopieren und später wieder importieren.');
    // Wahlknöpfe über dem Textfeld: Export-Format bzw. Import-Art (Sammlung)
    // Deutsche Kartennamen für den Import nachladen (auch wenn die Karten englisch sind), dann die Vorschau erneuern
    if (imp) loadFeature('cardlang').then(() => { if (ta.value) ta.dispatchEvent(new Event('input')); }, () => {});
    let chips = document.getElementById('db-io-fmt');
    if (!chips) { chips = document.createElement('div'); chips.id = 'db-io-fmt'; chips.className = 'db-chips'; ta.before(chips); }
    const opts = mode === 'cexport' ? [['tsv', tr('Tabelle (Excel)')], ['tsvsel', tr('Tabelle: Auswahl links, auch fehlende')], ['list', tr('Liste')]]
        : mode === 'cimport' ? [['add', tr('Dazuzählen')], ['set', tr('Anzahl setzen')]] : [];
    const key = mode === 'cexport' ? 'expFmt' : 'impMode';
    if (opts.length && !opts.some(o => o[0] === DBC[key])) DBC[key] = opts[0][0];
    chips.style.display = opts.length ? '' : 'none';
    chips.innerHTML = opts.map(([v, l]) => `<button data-v="${v}" class="${DBC[key] === v ? 'on' : ''}">${l}</button>`).join('');
    chips.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; DBC[key] = b.dataset.v;
        chips.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        if (mode === 'cexport') { ta.value = collExportFmt(); ta.wrap = DBC.expFmt !== 'list' ? 'off' : 'soft'; ta.select(); } else ta.dispatchEvent(new Event('input')); };
    ta.value = imp ? '' : text != null ? text : mode === 'cexport' ? collExportFmt() : dbExportText(); ta.readOnly = !imp;
    ta.wrap = mode === 'cexport' && DBC.expFmt !== 'list' ? 'off' : 'soft';
    document.getElementById('db-io-report').innerHTML = '';
    document.getElementById('db-io-ok').style.display = imp ? '' : 'none';
    document.getElementById('db-io-copy').style.display = imp ? 'none' : '';
    document.getElementById('db-io-modal').style.display = 'flex';
    setTimeout(() => { ta.focus(); if (!imp) ta.select(); }, 30);
}
document.getElementById('db-import-btn').onclick = () => openDbIO('import');
document.getElementById('db-export-btn').onclick = () => openDbIO('export');
document.getElementById('db-io-cancel').onclick = () => { document.getElementById('db-io-modal').style.display = 'none'; };
document.getElementById('db-io-copy').onclick = () => { const ta = document.getElementById('db-io-text'); ta.select();
    (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(() => dbIoReport([{ msg: tr('In die Zwischenablage kopiert.') }]), () => { document.execCommand('copy'); dbIoReport([{ msg: tr('Kopiert.') }]); }); };
// Live-Vorschau beim Tippen: wie viele Karten erkannt wurden, was fehlt
document.getElementById('db-io-text').addEventListener('input', () => {
    if (DB_IO_MODE === 'cimport') { const r = collParseImport(document.getElementById('db-io-text').value); dbIoReport([{ msg: collImportSummary(r) }, ...r.report]); return; }
    if (DB_IO_MODE !== 'import') return; const r = dbParseList(document.getElementById('db-io-text').value, currentDeckBuilder.heroId);
    dbIoReport([{ msg: tr`${r.cards.length} Karten erkannt${r.heroId !== currentDeckBuilder.heroId ? ` · Held: ${CARDS[r.heroId].name}` : ''}` }, ...r.report]); });
function dbIoReport(items) { document.getElementById('db-io-report').innerHTML = items.map(x => `<div class="${x.bad ? 'bad' : 'ok'}">${x.bad ? '⚠' : '✓'} ${esc(x.msg)}</div>`).join(''); }
document.getElementById('db-io-ok').onclick = () => {
    if (DB_IO_MODE === 'cimport') {
        const r = collParseImport(document.getElementById('db-io-text').value);
        if (!Object.keys(r.cnt).length && !Object.keys(r.fill).length) { dbIoReport([{ bad: true, msg: tr('Keine Karten erkannt.') }, ...r.report]); return; }
        const d = collApplyImport(r, DBC.impMode === 'set'); collSave();
        document.getElementById('db-io-modal').style.display = 'none';
        renderDBPool(); collRender();
        const k = Object.keys(r.cnt).length + Object.keys(r.fill).filter(id => !(id in r.cnt)).length;
        dbFlash(tr`Sammlung: ${k} Karten übernommen (${d >= 0 ? '+' : ''}${d} Kopien)${r.report.length ? ` – ${r.report.length} Hinweis(e)` : ''}`);
        return;
    }
    const r = dbParseList(document.getElementById('db-io-text').value, currentDeckBuilder.heroId);
    if (!r.cards.length) { dbIoReport([{ bad: true, msg: tr('Keine Karten erkannt.') }, ...r.report]); return; }
    // Import = neues Deck: ohne neue Id überschrieb "Speichern" das zuvor geöffnete Deck
    currentDeckBuilder.id = null;
    currentDeckBuilder.heroId = r.heroId; currentDeckBuilder.cards = r.cards; currentDeckBuilder.side = [];
    currentDeckBuilder.name = r.name || ''; document.getElementById('db-name').value = currentDeckBuilder.name;
    if (CARDS[r.heroId]) DBF.cls = CARDS[r.heroId].class;
    document.getElementById('db-io-modal').style.display = 'none';
    renderDBAll();
    dbFlash(tr`${r.cards.length} Karten importiert${r.report.length ? ` – ${r.report.length} Hinweis(e)` : ''}`);
};

// --- BOOSTER ---
// Ablauf: Pack schwebt → Klick: Schütteln, Lichtblitz, Funken → Karten fliegen in einen Fächer → Klick deckt auf
// (Funken und Klang je Seltenheit) → Klick auf eine offene Karte holt sie groß in die Mitte.
const BOOSTER_RAR = {
    common: { label: tr('Gewöhnlich'), n: 14 },
    uncommon: { label: tr('Ungewöhnlich'), n: 22, snd: 'buff', vol: 0.3 },
    rare: { label: tr('Selten'), n: 40, snd: 'blessing', vol: 0.5 },
    epic: { label: tr('Episch'), n: 70, snd: 'avenging_wrath', vol: 0.6, big: true },
    hero: { label: tr('Held'), n: 22, snd: 'battle_shout', vol: 0.45 },                                        // jeder Booster hat einen Helden
    herofoil: { label: 'Foil-Held', n: 60, snd: 'heroism', vol: 0.6, big: true },          // 10 % der Helden sind Foil
    foil: { label: 'Foil', n: 60, snd: 'holy_hit', vol: 0.6, big: true },                  // letzte Karte jedes Boosters
};
// Booster je Set: nur Karten aus diesem Set
const BOOSTER_SETS = [
    { set: 1, name: 'Heroes of Azeroth', imgs: ['booster/booster1.png', 'booster/booster2.jpg'] },
    { set: 2, name: 'Through the Dark Portal', imgs: ['booster/booster 7.jpg', 'booster/booster 8.jpg'] },
    { set: 3, name: 'Fires of Outland', imgs: ['booster/booster 4.jpg', 'booster/booster 5.jpg'] },
    { set: 6, name: 'March of the Legion', imgs: ['booster/march1.jpg', 'booster/march 2.jpg'] },
    { set: 7, name: 'Servants of the Betrayer', imgs: ['booster/betrayer 1.jpg', 'booster/betrayer 2.jpg'] },
    { set: 8, name: 'The Hunt for Illidan', imgs: ['booster/illidan 1.jpg', 'booster/illidan 2.jpg'] },
    { set: 9, name: 'Drums of War', imgs: ['booster/drums 1.png', 'booster/drums 2.jpg'] },
    { set: 10, name: 'Blood of Gladiators', imgs: ['booster/gladiators 1.jpg', 'booster/gladiators 2.jpg'] },
    { set: 11, name: 'Fields of Honor', imgs: ['booster/honor 1.jpeg', 'booster/honor 2.jpg'] },
    { set: 12, name: 'Scourgewar', imgs: ['booster/scourgewar 1.jpg', 'booster/scourgewar 2.jpg'] },
    { set: 13, name: 'Wrathgate', imgs: ['booster/wrathgate 1.jpg', 'booster/wrathgate 2.jpg'] },
    { set: 14, name: 'Icecrown', imgs: ['booster/icecrown 1.jpg', 'booster/icecrown 2.jpg'] },
];
const BOOSTER = { busy: false, cards: [], focus: null, set: 1 };
const BOOSTER_FALLBACK = 'booster/booster1.png';   // fehlendes Booster-Bild (neues Set)
const bModal = () => document.getElementById("booster-modal");
// Kleine Klänge: Kartengeräusche (sfx, utils.js) und WoW-Sounds (spellfx.js)
// Spannung beim Öffnen: Papier-Ticks, immer heller und lauter
function boosterTick(i) {
    if (sfx.muted) return;
    try { sfx.init(); if (sfx.ctx) { sfx.v = { p: 1, d: 1, g: SFX_CARD_VOL * 1.4 }; } if (sfx.ctx) sfx.tick(sfx.ctx.currentTime, 0.05 + i * 0.015, 1800 + i * 320); } catch (e) {}
}
// Original-WoW-Sound (spellfx.js)
function boosterWow(key, vol = 0.5) { if (typeof spxPlaySnd === 'function') spxPlaySnd(key, 0, vol); }
function boosterWhoosh(vol = 0.06, dur = 0.35) {
    if (sfx.muted) return;
    try {
        sfx.init(); const ctx = sfx.ctx; if (!ctx) return;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        f.type = 'bandpass'; f.frequency.setValueAtTime(400, ctx.currentTime); f.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + dur);
        g.gain.value = vol; src.buffer = buf; src.connect(f); f.connect(g); g.connect(sfx.out || ctx.destination); src.start();
    } catch (e) {}
}

// ---- Funken (Canvas über dem ganzen Booster-Fenster)
const BFX = { parts: [], raf: 0 };
function boosterCanvas() {
    const c = document.getElementById('booster-fx');
    if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
    return c;
}
function boosterBurst(x, y, rgb, n, power = 1) {
    for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 7) * power;
        BFX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2 * power, life: 1, decay: 0.012 + Math.random() * 0.02,
            size: 1.5 + Math.random() * 3.5 * power, rgb: Math.random() < 0.25 ? '255,255,255' : rgb, spin: Math.random() < 0.5 });
    }
    if (!BFX.raf) BFX.raf = requestAnimationFrame(boosterFxTick);
}
function boosterFxTick() {
    const c = boosterCanvas(), g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'lighter';
    BFX.parts = BFX.parts.filter(p => p.life > 0);
    // nach Zeit (ausgelegt auf 60 Hz): bei 90/120/144 Hz gleich schnell
    const now = performance.now(), f = Math.min(4, Math.max(0, (now - (BFX.tPrev && now - BFX.tPrev < 200 ? BFX.tPrev : now - 16.667)) / 16.667)); BFX.tPrev = now;
    const d97 = Math.pow(0.97, f);
    for (const p of BFX.parts) {
        p.x += p.vx * f; p.y += p.vy * f; p.vx *= d97; p.vy = p.vy * d97 + 0.12 * f; p.life -= p.decay * f;
        const r = p.size * (0.4 + p.life * 0.6);
        g.fillStyle = `rgba(${p.rgb},${Math.max(0, p.life).toFixed(3)})`;
        if (p.spin) { g.fillRect(p.x - r, p.y - r * 0.35, r * 2, r * 0.7); }
        else { g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill(); }
    }
    g.globalCompositeOperation = 'source-over';
    BFX.raf = BFX.parts.length && bModal().style.display !== 'none' ? requestAnimationFrame(boosterFxTick) : 0;
    if (!BFX.raf) g.clearRect(0, 0, c.width, c.height);
}
function boosterShake(strength = 1) {
    const st = document.getElementById('booster-stage');
    st.style.setProperty('--shk', strength * 8 + 'px');
    st.classList.remove('bshake'); void st.offsetWidth; st.classList.add('bshake');
}
function boosterFlash(rgb = '255,236,180', ms = 450) {
    const f = document.getElementById('booster-flash');
    f.style.setProperty('--fl', rgb); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    setTimeout(() => f.classList.remove('go'), ms);
}

// ---- Öffnen
// Auswahl: welcher Booster? (je Set ein Pack, Bild zufällig aus den Bildern des Sets)
function boosterPicker() {
    BOOSTER.busy = false; BOOSTER.cards = []; BOOSTER.focus = null;
    document.getElementById("booster-pack-container").style.display = 'none';
    const cards = document.getElementById("booster-cards-container"); cards.style.display = "none"; cards.innerHTML = "";
    document.getElementById('booster-hint').classList.remove('show');
    document.getElementById('booster-actions').classList.remove('show');
    bModal().classList.remove('has-focus', 'opened');
    const pk = document.getElementById('booster-picker'); pk.innerHTML = tr('<div class="bp-title">Welchen Booster möchtest du öffnen?</div>');
    const row = document.createElement('div'); row.className = 'bp-row'; pk.appendChild(row);
    BOOSTER_SETS.forEach((b, i) => {
        const img = b.imgs[Math.floor(Math.random() * b.imgs.length)];
        const el = document.createElement('div'); el.className = 'bp-pack' + (b.set === BOOSTER.set ? ' last' : ''); el.style.animationDelay = (i * 0.12) + 's';
        el.innerHTML = `<img src="${encodeURI(img)}" alt="" draggable="false" onerror="this.onerror=null;this.src=BOOSTER_FALLBACK"><div class="bp-name">${esc(b.name)}</div>`;
        el.onmouseenter = () => sfx.play('hover');
        el.onclick = (e) => { e.stopPropagation(); BOOSTER.set = b.set; pk.style.display = 'none'; boosterReset(img); };
        row.appendChild(el);
    });
    pk.style.display = 'flex';
    boosterWhoosh(0.035, 0.45);
}
function boosterReset(img) {
    BOOSTER.busy = false; BOOSTER.cards = []; BOOSTER.focus = null;
    const pack = document.getElementById("booster-pack-container");
    const cards = document.getElementById("booster-cards-container");
    pack.className = 'booster-pack-container enter'; pack.style.display = 'flex'; pack.style.removeProperty('--px'); pack.style.removeProperty('--py');
    cards.style.display = "none"; cards.innerHTML = "";
    const pimg = document.getElementById("booster-pack-img"); pimg.onerror = () => { pimg.onerror = null; pimg.src = BOOSTER_FALLBACK; }; pimg.src = encodeURI(img);
    document.getElementById('booster-hint').classList.add('show');
    document.getElementById('booster-actions').classList.remove('show');
    bModal().classList.remove('has-focus', 'opened');
    setTimeout(() => pack.classList.remove('enter'), 900);
    boosterWhoosh(0.04, 0.5);
}
// Pack neigt sich zur Maus
document.getElementById("booster-pack-container").addEventListener('pointermove', (e) => {
    const p = e.currentTarget, r = p.getBoundingClientRect();
    p.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    p.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
});
document.getElementById("booster-pack-container").addEventListener('pointerleave', (e) => { e.currentTarget.style.removeProperty('--px'); e.currentTarget.style.removeProperty('--py'); });
document.getElementById("booster-pack-container").onclick = () => {
    if (BOOSTER.busy) return; BOOSTER.busy = true;
    const pack = document.getElementById("booster-pack-container");
    document.getElementById('booster-hint').classList.remove('show');
    pack.classList.add('charging');
    // Spannung: immer schnellere, höhere Ticks
    [0, 220, 400, 540, 650, 730, 790].forEach((t, i) => setTimeout(() => boosterTick(i), t));
    setTimeout(() => {
        const r = pack.getBoundingClientRect();
        pack.classList.remove('charging'); pack.classList.add('burst');
        boosterFlash(); boosterShake(1.4); boosterWhoosh(0.09, 0.6);
        boosterWow('arcane_explosion', 0.55);
        boosterBurst(r.left + r.width / 2, r.top + r.height / 2, '251,191,36', 120, 1.4);
        bModal().classList.add('opened');
        setTimeout(() => { pack.style.display = "none"; generateBoosterCards(); }, 380);
    }, 850);
};
function generateBoosterCards() {
    const pool = Object.keys(CARDS).map(Number).filter(id => CARDS[id] && !CARDS[id].isToken && (CARDS[id].set || 1) === BOOSTER.set);   // nur das gewählte Set; Roguelike-Karten (RLUP_/RLTOK_) ergeben NaN
    const heroes = pool.filter(id => CARDS[id].type === 'Hero');
    const rar = id => RARITIES[id] || CARDS[id].rarity;                                   // Set 2/3: Seltenheit steht in den Kartendaten
    const commons = pool.filter(id => rar(id) === 'Common' && CARDS[id].type !== 'Hero');
    const uncommons = pool.filter(id => rar(id) === 'Uncommon' && CARDS[id].type !== 'Hero');
    const rares = pool.filter(id => rar(id) === 'Rare' && CARDS[id].type !== 'Hero');
    const epics = pool.filter(id => rar(id) === 'Epic' && CARDS[id].type !== 'Hero');
    let availablePool = [...pool].filter(id => CARDS[id].type !== 'Hero');
    let shuffledCommons = shuffleDeck(commons), shuffledUncommons = shuffleDeck(uncommons), shuffledRares = shuffleDeck(rares), shuffledEpics = shuffleDeck(epics), shuffledHeroes = shuffleDeck(heroes);
    const boosterCards = [];
    for(let i=0;i<3;i++) if(shuffledCommons.length) { let id = shuffledCommons.pop(); boosterCards.push({cardId:id,rarity:'Common'}); availablePool = availablePool.filter(cid=>cid!==id); }
    for(let i=0;i<2;i++) if(shuffledUncommons.length) { let id = shuffledUncommons.pop(); boosterCards.push({cardId:id,rarity:'Uncommon'}); availablePool = availablePool.filter(cid=>cid!==id); }
    if (Math.random() < 0.125) { if(shuffledEpics.length) { let id = shuffledEpics.pop(); boosterCards.push({cardId:id,rarity:'Epic'}); availablePool = availablePool.filter(cid=>cid!==id); } }
    else { if(shuffledRares.length) { let id = shuffledRares.pop(); boosterCards.push({cardId:id,rarity:'Rare'}); availablePool = availablePool.filter(cid=>cid!==id); } }
    if(shuffledHeroes.length) { let id = shuffledHeroes.pop(); const foil = Math.random() < 0.1;   // 10 %: Foil-Held
        boosterCards.push({ cardId: id, rarity: foil ? 'HeroFoil' : 'Hero', forceFoil: foil ? randomFoil() : null }); }
    shuffleDeck(boosterCards);
    // Letzte Karte: immer eine zufällige Foil-Karte aus dem Set (nicht gemischt, kommt zum Schluss)
    if(availablePool.length) boosterCards.push({ cardId: availablePool[Math.floor(Math.random() * availablePool.length)], rarity: 'Foil', forceFoil: randomFoil() });
    collBoosterAdd(boosterCards.map(d => d.cardId));   // Sammlung: nur mit der Option „Karten aus geöffneten Boostern hinzufügen“
    const box = document.getElementById("booster-cards-container");
    box.style.display = "block"; box.innerHTML = "";
    BOOSTER.cards = boosterCards.map((data, idx) => {
        const rk = String(data.rarity).toLowerCase();
        const wrap = document.createElement("div");
        wrap.className = `booster-card-wrapper glow-${rk} dealing`;
        wrap.style.zIndex = idx;
        const flip = document.createElement("div"); flip.className = "flip-container";
        const front = document.createElement("div"); front.className = "flip-face flip-front";
        const card = makeCardInst(data.cardId);
        card.hasDamageMask = false; delete card.maskStyle;
        let forceFoil = data.forceFoil || null;
        if (card.isFoil && card.type !== 'Hero') forceFoil = randomFoil();   // Helden: Foil nur über die 10 %-Würfel oben
        // stats: false -> im Booster keine Werte-Symbole; no-fx bis zum Aufdecken (keine Vorschau verdeckter Karten)
        // Alle Booster-Karten als Extended Art, wenn es das Bild gibt (eaCard fällt sonst auf das normale Bild zurück)
        const node = createCardDOM(card, true, forceFoil, { imageMode: 'eaCard', previewMode: 'ea', noDamage: true, stats: false });
        node.style.setProperty('--cw', '100%'); node.classList.add('no-fx');
        front.appendChild(node);
        const back = document.createElement("div"); back.className = "flip-face flip-back";
        const backImg = document.createElement("img"); backImg.src = "cards/Card Back.png"; backImg.draggable = false;
        backImg.onerror = () => { backImg.style.display = 'none'; back.style.background = 'url(https://i.imgur.com/3Vq5V2e.png) center/cover'; };
        back.appendChild(backImg);
        const label = document.createElement("div"); label.className = "booster-rar-label"; label.textContent = BOOSTER_RAR[rk].label;
        flip.appendChild(front); flip.appendChild(back); wrap.appendChild(flip); wrap.appendChild(label);
        const entry = { wrap, node, rk, idx, flipped: false };
        wrap.onclick = (e) => { e.stopPropagation(); if (entry.flipped) boosterFocus(entry); else boosterFlip(entry); };
        box.appendChild(wrap);
        return entry;
    });
    boosterLayout(true);
    // Austeilen: eine Karte nach der anderen fliegt aus der Mitte in den Fächer
    BOOSTER.cards.forEach((c, i) => setTimeout(() => { c.wrap.classList.remove('dealing'); sfx.play('deal'); }, 120 + i * 95));
    setTimeout(() => { document.getElementById('booster-actions').classList.add('show'); boosterActions(); BOOSTER.busy = false; }, 120 + BOOSTER.cards.length * 95 + 300);
}
// Fächer an die Fensterbreite anpassen (Kartengröße, Abstand, Bogen)
function boosterLayout(initial) {
    const n = BOOSTER.cards.length, mid = (n - 1) / 2;
    const cw = Math.round(Math.min(190, innerHeight * 0.27, (innerWidth - 160) / (n * 0.8 + 0.6)));
    const gap = Math.min(cw * 1.08, (innerWidth - cw - 160) / Math.max(1, n - 1));
    const box = document.getElementById("booster-cards-container"); box.style.setProperty('--bcw', cw + 'px');
    BOOSTER.cards.forEach(c => {
        const off = c.idx - mid;
        c.wrap.style.setProperty('--tx', (off * gap).toFixed(1) + 'px');
        c.wrap.style.setProperty('--ty', (Math.pow(Math.abs(off), 1.6) * cw * 0.045).toFixed(1) + 'px');
        c.wrap.style.setProperty('--rot', (off * 4).toFixed(2) + 'deg');
        if (initial) c.wrap.style.setProperty('--deal', (off * -12).toFixed(1) + 'deg');
    });
}
addEventListener('resize', () => { if (bModal().style.display !== 'none' && BOOSTER.cards.length) boosterLayout(false); });
function boosterFlip(c) {
    if (c.flipped || c.wrap.classList.contains('dealing')) return;
    c.flipped = true;
    const R = BOOSTER_RAR[c.rk], w = c.wrap;
    w.classList.add('flipped', 'pop'); w.style.zIndex = 50 + c.idx;
    setTimeout(() => w.classList.remove('pop'), 600);
    boosterWhoosh(0.035, 0.25);
    // Mitte der Drehung: Funken in der Seltenheitsfarbe, Klang je Seltenheit
    setTimeout(() => {
        const r = w.getBoundingClientRect(), rgb = getComputedStyle(w).getPropertyValue('--gc').trim() || '255,255,255';
        boosterBurst(r.left + r.width / 2, r.top + r.height / 2, rgb, R.n, R.big ? 1.3 : 0.9);
        sfx.play('flip'); if (R.snd) boosterWow(R.snd, R.vol);
        if (R.big) { boosterShake(c.rk === 'epic' ? 1.1 : 0.7); boosterFlash(rgb, 380); w.classList.add('rays'); }
        c.node.classList.remove('no-fx');
        boosterActions();
    }, 260);
}
// Offene Karte groß in die Mitte holen (nochmal klicken oder daneben klicken: zurück)
function boosterFocus(c) {
    const was = BOOSTER.focus;
    if (was) { was.wrap.classList.remove('focus'); was.wrap.style.zIndex = 50 + was.idx; }
    BOOSTER.focus = was === c ? null : c;
    bModal().classList.toggle('has-focus', !!BOOSTER.focus);
    if (was) was.node.classList.remove('no-fx');
    if (BOOSTER.focus) {
        const cw = parseFloat(getComputedStyle(document.getElementById("booster-cards-container")).getPropertyValue('--bcw')) || 180;
        c.wrap.style.setProperty('--fs', Math.min(innerHeight * 0.78 / (cw * 1.4), innerWidth * 0.6 / cw).toFixed(3));
        c.wrap.classList.add('focus'); c.wrap.style.zIndex = 500; c.node.classList.add('no-fx');   // groß in der Mitte: keine zusätzliche Hover-Vorschau
        sfx.play('draw');
    }
}
function boosterActions() {
    const left = BOOSTER.cards.filter(c => !c.flipped).length;
    document.getElementById('booster-reveal-all').style.display = left ? '' : 'none';
    document.getElementById('booster-again').classList.toggle('pulse', !left);
    document.getElementById('booster-count').textContent = left ? tr`${BOOSTER.cards.length - left} / ${BOOSTER.cards.length} aufgedeckt` : tr('Alle Karten aufgedeckt');
}
document.getElementById('booster-reveal-all').onclick = (e) => {
    e.stopPropagation();
    BOOSTER.cards.filter(c => !c.flipped).forEach((c, i) => setTimeout(() => boosterFlip(c), i * 170));
};
document.getElementById('booster-again').onclick = (e) => { e.stopPropagation(); boosterPicker(); };
bModal().addEventListener('click', () => { if (BOOSTER.focus) boosterFocus(BOOSTER.focus); });
addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || bModal().style.display === 'none') return;
    if (BOOSTER.focus) boosterFocus(BOOSTER.focus); else bModal().style.display = 'none';
});
document.getElementById("booster-close-btn").onclick = (e) => { e.stopPropagation(); bModal().style.display = "none"; };

// --- TURNIER-DECKS: einmalig über den Importer in "Deine Decks" übernehmen (danach frei bearbeit-/löschbar) ---
// Gemerkt wird die Nummer jeder übernommenen Liste – neue Listen kommen dazu, gelöschte Decks bleiben gelöscht.
const TOURNEY_KEY = 'wow_tcg_tourney_imported';
// Kartennamen einer Liste, die es (noch) nicht als Karte gibt – Held inklusive
let TOURNEY_NAMES = null;
function tourneyMissing(text) {
    if (!TOURNEY_NAMES) { TOURNEY_NAMES = new Set(); Object.values(CARDS).forEach(c => { if (!c.isToken) TOURNEY_NAMES.add(dbNorm(c.name)); }); }
    const out = [];
    text.split('\n').forEach(l => {
        l = l.trim(); if (!l || l.startsWith('#') || l.startsWith('//')) return;
        const h = l.match(/^(?:hero|held)\s*:?\s*(.+)$/i), m = l.match(/^(\d+)\s*(?:[x×](?=\s)|\*)?\s*(.+)$/i), name = (h ? h[1] : m ? m[2] : l).trim();
        if (!TOURNEY_NAMES.has(dbNorm(name))) out.push(name);
    });
    return out;
}
// Kopfzeile "#1 Spieler, Turnier": Platz, Spieler, Turnier, Held und der Ordner in der Deck-Übersicht
// (World Championship → Eintrag aus WORLDS, Darkmoon Faire → 'dmf')
// Platz-Text: genauer Platz ("1") oder "?" bei Bereichen ("#5-8" = geteilt/unbekannt, nur zum Sortieren); Deckname immer "Platz <Platz> · <Spieler> · <Turnier>"
function tourneyHead(text) {
    const m = String(text).split('\n')[0].match(/^#(\d+)(?:-(\d+))?\s+([^,]+),\s*(.+)$/);
    return m ? { place: +m[1], to: m[2] ? +m[2] : 0, label: m[2] ? "?" : m[1], player: m[3].trim(), event: m[4].trim() } : null;
}
const tourneyName = h => tr`Platz ${h.label} · ${h.player} · ${h.event}`;
function tourneyMeta(i) {
    const text = TOURNEY_DECKS[i] || '', th = tourneyHead(text), head = th && [null, th.place, th.player, th.event];
    const hl = text.match(/^(?:hero|held)\s*:?\s*(.+)$/im);
    const w = head && head[3].match(/World Championship\s+(.+?),\s*(.+?)\s+(\d{4})/);
    const worlds = w && typeof WORLDS !== 'undefined' ? WORLDS.find(e => e.year === +w[3]) : null;
    const ev = !worlds && head && typeof TOURNEY_EVENTS !== 'undefined' ? TOURNEY_EVENTS.find(e => head[3].includes(e.match)) : null;   // weiteres Turnier (kein Worlds) mit eigenem Ordner
    return { text, place: head ? +head[1] : 99, to: th ? th.to : 0, label: th ? th.label : '', player: head ? head[2].trim() : '', event: head ? head[3].trim() : '', hero: hl ? hl[1].trim() : '',
        folder: worlds ? 'worlds' + worlds.year : ev ? ev.key : head && /^DMF/.test(head[3]) ? 'dmf' : 'other', worlds, ev };
}
function importTourneyDecks() {
    if (typeof TOURNEY_DECKS === 'undefined') return;
    let done = [];
    try { done = JSON.parse(localStorage.getItem(TOURNEY_KEY) || '[]');
        if (localStorage.getItem('wow_tcg_tourney_imported_v1')) done = [...new Set([...done, ...Array.from({ length: 16 }, (_, i) => i + 1)])];   // alte Fassung: Listen 1–16
    } catch (e) { return; }
    // Kartenstand der Listen: steigt, wenn neue Karten dazukommen (2 = Raid-Loot Onyxia / Molten Core,
    // 3 = drums bis icecrown, 4 = Feast of Winter Veil) – vorhandene, unveränderte Turnier-Decks werden dann neu eingelesen
    const REV = 4; let rev = 1;
    try { rev = +(localStorage.getItem(TOURNEY_KEY + '_rev') || 1); } catch (e) {}
    const list = loadCustomDecks();
    TOURNEY_DECKS.forEach((text, i) => {
        // Kopfzeile "#1 Spieler, Turnier" → "Platz 1 · Spieler · Turnier"
        const head = tourneyHead(text);
        const r = dbParseList(text, null), hero = CARDS[r.heroId];
        const id = `custom_tourney_${i + 1}`;
        if (done.includes(i + 1)) {
            const d = list.find(x => x.id === id);
            // Platzierung korrigiert (Kopfzeile geändert): Name des übernommenen Decks nachziehen, solange er noch der alte Turnier-Name ist
            if (d && head && /^(Platz|Place) [0-9?–-]+ · /.test(d.name)) d.name = tourneyName(head);
            if (d && rev < REV && hero && d.hero === hero.id && r.cards.length > d.cards.length && d.cards.every(c => r.cards.includes(c))) d.cards = r.cards;
            // Unvollständig übernommen (Karten fehlten im Spiel): neu dazugekommene Karten nachtragen, solange das Deck nicht selbst geändert wurde
            if (d && d.miss) {
                const miss = tourneyMissing(text);
                if (miss.length < d.miss.length && hero && d.hero === hero.id && r.cards.length > d.cards.length && d.cards.every(c => r.cards.includes(c))) d.cards = r.cards;
                if (miss.length) d.miss = miss; else delete d.miss;
            }
            return;
        }
        // Listen mit Karten, die es im Spiel noch nicht gibt: ohne diese Karten übernehmen und als unvollständig markieren (miss);
        // fehlt der Held selbst, bleibt die Liste gesperrt
        if (!hero || !r.cards.length) return;
        const miss = tourneyMissing(text);
        done.push(i + 1);
        const name = head ? tourneyName(head) : `Turnier-Deck ${i + 1}`;
        if (list.some(d => d.name === name)) return;
        list.push({ id, hero: hero.id, faction: hero.faction, class: hero.class, name, cards: r.cards, ...(miss.length ? { miss } : {}) });
    });
    if (saveCustomDecks(list)) try { localStorage.setItem(TOURNEY_KEY, JSON.stringify(done)); localStorage.setItem(TOURNEY_KEY + '_rev', String(REV)); localStorage.removeItem('wow_tcg_tourney_imported_v1'); } catch (e) {}
}
importTourneyDecks();

// Meta-Decks (js/metadecks.js, erzeugt von bin/tcgbanalyze.js --metadecks): die häufigsten Archetypen je Klasse aus den
// geteilten Decks von wow.tcgbrowser.com, Hauptdeck + Sideboard. Einmal in die eigenen Decks übernommen (ID custom_meta_<key>);
// eine neue Fassung ersetzt ein Meta-Deck nur, solange es nicht selbst geändert wurde (metaSig = Stand beim Übernehmen).
// Ein gelöschtes Meta-Deck kommt nicht wieder (META_KEY merkt die übernommenen).
const META_KEY = 'wow_tcg_meta_imported';
function metaDeckBuild(m, pre = 'meta') {
    const r = dbParseList(`Hero: ${m.hero}\n${m.cards}`, null), hero = CARDS[r.heroId];
    if (!hero || !r.cards.length) return null;
    const side = dbParseList(`Hero: ${m.hero}\n` + (m.side || []).map(n => '1 ' + n).join('\n'), null).cards.filter(id => !r.cards.includes(id));
    return { id: `custom_${pre}_${m.key}`, hero: hero.id, faction: hero.faction, class: hero.class, name: m.name, cards: r.cards, side: [...new Set(side)] };
}
function importMetaDecks() {
    if (typeof META_DECKS === 'undefined') return;
    const all = [...META_DECKS.map(m => [m, 'meta']), ...(typeof PVE_DECKS !== 'undefined' ? PVE_DECKS : []).map(m => [m, 'pve'])];
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem(META_KEY) || '{}') || {}; } catch (e) { return; }
    const list = loadCustomDecks(); let changed = false;
    all.forEach(([m, pre]) => {
        const d = metaDeckBuild(m, pre); if (!d) return;
        const sig = deckSig(d), have = list.find(x => x.id === d.id);
        if (!have) { if (seen[m.key]) return; list.push({ ...d, metaSig: sig }); }
        else if (have.metaSig && have.metaSig !== sig && deckSig(have) === have.metaSig) Object.assign(have, d, { metaSig: sig });
        else return;
        seen[m.key] = 1; changed = true;
    });
    if (changed && saveCustomDecks(list)) try { localStorage.setItem(META_KEY, JSON.stringify(seen)); } catch (e) {}
}
importMetaDecks();

// Starterdecks (js/starterdecks.js, erzeugt von bin/starterdecks.js aus docs/starter decks.txt): Klassen-Starter 2010/2011/2013
// und Champion-Decks, einmal in die eigenen Decks übernommen (ID custom_starter_<key>), sonst wie die Meta-Decks.
// Karten, die es im Spiel nicht gibt, fehlen im Deck (miss → ⚠ wie bei Turnier-Decks).
const STARTER_KEY = 'wow_tcg_starter_imported';
const STARTER_CATS = () => ({ class2013: tr`Klassen-Starterdecks ${2013}`, champion: tr('Champion-Decks'), class2011: tr`Klassen-Starterdecks ${2011}`, class2010: tr`Klassen-Starterdecks ${2010}` });
function importStarterDecks() {
    if (typeof STARTER_DECKS === 'undefined') return;
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem(STARTER_KEY) || '{}') || {}; } catch (e) { return; }
    const list = loadCustomDecks(); let changed = false;
    STARTER_DECKS.forEach(m => {
        const d = metaDeckBuild(m, 'starter'); if (!d) return;
        delete d.side; const miss = tourneyMissing(m.cards); if (miss.length) d.miss = miss;
        const sig = deckSig(d), have = list.find(x => x.id === d.id);
        if (!have) { if (seen[m.key]) return; list.push({ ...d, metaSig: sig, starterName: d.name }); }
        else if (have.metaSig && have.metaSig !== sig && deckSig(have) === have.metaSig) { delete have.miss; Object.assign(have, d, { metaSig: sig, starterName: d.name }); }
        else if (have.name !== d.name && deckSig(have) === have.metaSig && (!have.starterName || have.name === have.starterName)) { have.name = d.name; have.starterName = d.name; }   // neuer Name (nicht selbst umbenannt)
        else return;
        seen[m.key] = 1; changed = true;
    });
    if (changed && saveCustomDecks(list)) try { localStorage.setItem(STARTER_KEY, JSON.stringify(seen)); } catch (e) {}
}
importStarterDecks();

// --- DECK OVERVIEW ---
// Jedes Deck als Deck-Box: vorne das Heldenbild, oben das Klassen-Icon, Farbe nach Fraktion des Helden.
// Dieselbe Übersicht dient überall als Deck-Auswahl (openDeckOverview({ pick })): Test-Match, Online-Lobby, Deck-Builder „Laden“.
// Heldenbild der Deck-Box: nur EIN Bild (die kleine Fassung reicht für das Bildfenster). Mehrere url() in background-image
// lädt und malt der Browser alle – das waren je Box klein + normal + groß (1432 px), bei 100 Decks ~20 MB und spürbares Ruckeln.
// Ersatzbild erst, wenn das erste nicht lädt: Probe je URL (einmal), dann alle Boxen mit dieser URL auf das nächste umstellen.
const DBOX_IMG = new Map(), DBOX_CAND = {};                                          // URL → 'wait' | 'ok' | 'bad'; Held → Bildkandidaten
const dboxUrl = u => `url("${u.replace(/'/g, '%27')}")`;                             // ' würde das style-Attribut beenden (Ta'zo)
function dboxImg(list) {
    for (const u of list) {
        const s = DBOX_IMG.get(u); if (s === 'bad') continue;
        if (!s && typeof Image !== 'undefined') dboxProbe(u, list);
        return u;
    }
    return list[list.length - 1] || '';
}
function dboxProbe(u, list) {
    DBOX_IMG.set(u, 'wait');
    const im = new Image();
    im.onload = () => DBOX_IMG.set(u, 'ok');
    im.onerror = () => {
        DBOX_IMG.set(u, 'bad'); if (typeof imgFailed === 'function') imgFailed(u);
        const next = dboxImg(list); if (!next || next === u) return;
        document.querySelectorAll('.dbox-art[data-img]').forEach(el => { if (el.dataset.img === u) { el.dataset.img = next; el.style.backgroundImage = dboxUrl(next); } });
    };
    im.src = u;
}
function deckBoxHTML(deck, size = '') {                                      // size: '' normal, true/'mini' klein, 'big' groß (Online-Lobby)
    const mini = size === true || size === 'mini';
    const hero = CARDS[deck.hero], cls = deck.class || (hero && hero.class) || '', fac = (deck.faction || (hero && hero.faction) || 'neutral').toLowerCase();
    // Heldenbild (klein, ohne Extended Art) im Bildfenster der Front, auf das Gesicht gezoomt (Ausschnitt wie beim Coach-Avatar, COACH_FACE)
    const ck = hero && `${hero.id}|${imgQ('hand')}|${useScans()}`;                  // je Held und Bild-Einstellung einmal (fehlende überspringt dboxImg)
    const cand = hero && (CU.is(hero.id) ? getImageCandidates(hero.id, 'ea') : DBOX_CAND[ck] = DBOX_CAND[ck] || getImageCandidates(hero.id, 'ea').filter(u => !/\(EA\)\./.test(u)));
    const img = cand ? dboxImg(cand) : '';
    const imgs = img ? dboxUrl(img) : '';
    let pos = 'background-size: cover; background-position: center 25%';
    const f = hero && typeof COACH_FACE !== 'undefined' && COACH_FACE[hero.id];
    if (f) {
        const z = Math.max(1.9, f[2] * 0.65), winAr = 1.07, ar = typeof COACH_CARD_AR !== 'undefined' ? COACH_CARD_AR : 1.4;   // Bildbreite = z × Fensterbreite
        const px = (z * f[0] - .5) / (z - 1), H = z * ar / winAr, py = (H * (f[1] + .07) - .5) / (H - 1);   // etwas unter dem Gesicht: kein Namensbalken
        const cl = v => (Math.max(0, Math.min(1, v)) * 100).toFixed(1);
        pos = `background-size: ${(z * 100).toFixed(0)}% auto; background-position: ${cl(px)}% ${cl(py)}%`;
    }
    const icon = CLASS_ICONS[cls] || '';
    const top = deckTopInfo(deck);   // beste Decks der Rangliste: kleines Siegel in Gold/Silber/Bronze (dezent, ohne Animation)
    const cuK = CU.inDeck(deck) ? CU.ids(deck).map(id => !!CU.isNew(id)) : [];   // derselbe Stempel wie auf den Karten (customcards_ui.js)
    const cu = cuK.length ? `<span class="dbox-cu" title="${esc(tr('Dieses Deck enthält angepasste Karten.'))}">${[false, true].filter(k => cuK.includes(k)).map(k => `<i class="cu-stamp${k ? ' own' : ''}">${CU_STAMP(k).t}</i>`).join('')}</span>` : '';
    const seal = cu ? cu : top ? `<i class="dbox-best ${top.tier}">★</i>` : '';
    // 3D-Box: Front (Klappe mit Klassen-Medaillon, Bildfenster, Kartenzahl, Glanz), rechte Seite, Deckel; darunter der Schatten
    return `<div class="dbox ${esc(fac)}${mini ? ' mini' : size === 'big' ? ' big' : ''}${top ? ' best' : ''}"><div class="dbox-3d">`
        + `<div class="dbox-f dbox-front"><div class="dbox-art"${hero && CU.is(hero.id) ? ` data-cu-hero="${hero.id}"` : ''}${img ? ` data-img="${esc(img)}"` : ''} style='background-image:${imgs}; ${pos}'></div>`
        + `<div class="dbox-flap">${mini || !icon ? '' : `<span class="dbox-medal"><img src="${icon}" alt=""></span>`}</div>`
        + (mini || !hero || !hero.talent ? '' : `<span class="dbox-n">${esc(hero.talent)}</span>`) + seal + `<i class="dbox-gloss"></i></div>`   // Plättchen: Spezialisierung des Helden (z. B. Elemental)
        + `<div class="dbox-f dbox-side"></div><div class="dbox-f dbox-top">${mini || !icon ? '' : `<img src="${icon}" alt="">`}</div>`
        + `</div><div class="dbox-shadow"></div></div>`;
}
// Eingebaute Decks: Turnier-Decks (custom_tourney_*) und Meta-Decks (custom_meta_*, js/metadecks.js) – nicht „eigene“ Decks
// (kein Abgleich zwischen Geräten, keine eigene Rangliste, eigener Ordner in der Übersicht)
const isMetaDeck = d => /^custom_(meta|pve)_/.test(String(d.id));   // Meta-Decks (Duelle) und Raid-/Dungeon-Decks (PvE)
const isPveDeck = d => String(d.id).startsWith('custom_pve_');
// Rolle der Raid-/Dungeon-Decks (PVE_DECKS in js/metadecks.js) nach Held und Kernkarten; fehlt ein Schlüssel: DPS
const PVE_ROLES = ['tank', 'heal', 'dps', 'control'];
const PVE_ROLE = {
    'pve-Druid-1': 'tank',      // Kauno (Feral): Bärengestalt, Ursoc's Fury, Chew Toy
    'pve-Warrior-1': 'tank',    // Peter Hottelet: Rüstung, Doomplate, Bracers of the Green Fortress
    'pve-Warrior-2': 'tank',    // Broxigar: Defiance, Shield Bash, Shield Block, Intervene
    'pve-Paladin-1': 'heal', 'pve-Paladin-2': 'heal', 'pve-Priest-1': 'heal', 'pve-Priest-2': 'heal',
    'pve-Shaman-1': 'heal',     // Deragor: Heilung 3/2/1, Greater Chain Heal
    'pve-Shaman-2': 'heal',     // Torra (Restoration)
    'pve-Mage-1': 'control',    // Jaina: Counterspell, Frost Nova, Zapped Giants
    'pve-Priest-3': 'control',  // Kalinna (Discipline): zerstört Abilities, Faithful Dispel
};
const pveRoleName = r => ({ tank: 'Tank', heal: tr('Heiler'), dps: 'DPS', control: tr('Kontrolle') })[r] || r;
const isStarterDeck = d => String(d.id).startsWith('custom_starter_');   // Starterdecks (js/starterdecks.js)

// Epochen, aus denen ein Deck Karten braucht (Held + Hauptdeck; das Sideboard zählt nicht)
const deckEras = d => new Set([d.hero, ...(d.cards || [])].filter(id => CARDS[id]).map(id => cardEra(CARDS[id])));
const isTourneyDeck = d => String(d.id).startsWith('custom_tourney_') || isMetaDeck(d) || isStarterDeck(d);
// Kleine Landesflagge (SVG) für die Worlds-Ordner; unbekannte Länder ohne Flagge
const WORLDS_FLAGS = {
    Italy: '<rect width="19" height="10" fill="#fff"/><rect width="6.33" height="10" fill="#009246"/><rect x="12.67" width="6.33" height="10" fill="#ce2b37"/>',
    France: '<rect width="19" height="10" fill="#fff"/><rect width="6.33" height="10" fill="#002395"/><rect x="12.67" width="6.33" height="10" fill="#ed2939"/>',
    USA: '<rect width="19" height="10" fill="#b22234"/><path d="M0 1.154h19M0 2.692h19M0 4.231h19M0 5.769h19M0 7.308h19M0 8.846h19" stroke="#fff" stroke-width=".77"/>'
        + '<rect width="7.6" height="5.385" fill="#3c3b6e"/><g fill="#fff">' + [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<circle cx="${.8 + c * 1.5 + (r % 2) * .75}" cy="${.75 + r * 1.3}" r=".32"/>`).join('')).join('') + '</g>',
};
const worldsFlag = c => WORLDS_FLAGS[c] ? `<svg class="wflag" viewBox="0 0 19 10" aria-hidden="true">${WORLDS_FLAGS[c]}</svg>` : '';
// Deckliste rechts in der Übersicht (beim Überfahren eines Decks): wie im Deck-Builder – Manakurve, Verteilung, Liste
function deckPreview(deck, tile) {
    // Die Box, deren Karten rechts zu sehen sind, bleibt hervorgehoben
    document.querySelectorAll('#deck-overview-modal .deck-tile.shown').forEach(t => t.classList.remove('shown')); if (tile) tile.classList.add('shown');
    const box = document.getElementById('deck-preview'); if (!box) return;
    if (!deck) { box.innerHTML = `<div class="dp-hint">${tr('Fahre über ein Deck, um seine Kartenliste zu sehen.')}</div>`; return; }
    if (box.dataset.id === deck.id) return;
    box.dataset.id = deck.id;
    if (deck.locked) {
        // Gesperrte Turnierliste: Kartenliste als Text, fehlende Karten gedämpft
        const miss = new Set(deck.miss);
        const rows = deck.text.split('\n').slice(1).map(l => l.trim()).filter(l => l && !l.startsWith('//')).map(l => {
            const h = l.match(/^(?:hero|held)\s*:?\s*(.+)$/i), m = l.match(/^(\d+)\s+(.+)$/), name = h ? h[1].trim() : m ? m[2].trim() : l;
            return `<div class="dp-raw${miss.has(name) ? ' miss' : ''}${h ? ' hero' : ''}"><b>${h ? tr('Held') : m ? m[1] + '×' : ''}</b><span>${esc(name)}</span></div>`;
        });
        box.innerHTML = `<div class="dp-locked">🔒 ${tr`Noch nicht spielbar – diese Karten gibt es im Spiel noch nicht: ${deck.miss.join(', ')}`}</div><div class="db-deck-list">${rows.join('')}</div>`;
        box.classList.remove('dp-in'); void box.offsetWidth; box.classList.add('dp-in');
        return;
    }
    const hero = CARDS[deck.hero];
    DB_TYPES.find(t => t.k === 'Ally').color = hero && hero.faction === 'Horde' ? '#c41e2a' : '#1c78b4';    // Ally-Farbe nach Fraktion (wie renderDBDeck)
    box.innerHTML = (deck.miss && deck.miss.length ? `<div class="dp-locked">⚠ ${esc(tr`Unvollständig (${deck.cards.length} Karten) – diese Karten gibt es im Spiel noch nicht und fehlen im Deck: ${deck.miss.join(', ')}`)}</div>` : '')
        + `<div class="db-stats"><div class="db-stat-cols"><div class="db-curve-box"><div class="db-curve"></div></div>`
        + `<div class="db-types-box"><div class="db-typebar"></div><div class="db-typelegend"></div></div></div></div>`
        + `<div class="db-deck-list" id="dp-cards"></div>`;
    dbRenderStats(deck.cards, box.querySelector('.db-curve'), box.querySelector('.db-typebar'), box.querySelector('.db-typelegend'));
    dbRenderRows(box.querySelector('#dp-cards'), deck.cards, hero);
    box.classList.remove('dp-in'); void box.offsetWidth; box.classList.add('dp-in');
}
// Siegertreppe der World Championship: Pokal für Platz 1, Medaille für Platz 2 und 3 (Gold, Silber, Bronze)
const PODIUM_METAL = { 1: ['#fff4c2', '#f2c94c', '#9a6b14'], 2: ['#ffffff', '#c9ced6', '#6f7782'], 3: ['#ffd9b3', '#cd8a4f', '#6e3d17'] };
function podiumAward(pl) {
    const [a, b, c] = PODIUM_METAL[pl], g = `wpg${pl}`;
    const grad = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`;
    if (pl === 1) return `<svg class="wpod-cup" viewBox="0 0 64 64" aria-hidden="true">${grad}`
        + `<path d="M19 13H10c0 10 5 15 11 16M45 13h9c0 10-5 15-11 16" fill="none" stroke="url(#${g})" stroke-width="4" stroke-linecap="round"/>`
        + `<path d="M17 6h30v12c0 11-7 19-15 19S17 29 17 18z" fill="url(#${g})" stroke="${c}" stroke-width="1"/>`
        + `<path d="M22 9h5v9c0 6 2 10 5 13-6-1-10-6-10-13z" fill="#fff" opacity=".35"/>`
        + `<rect x="29" y="36" width="6" height="8" fill="url(#${g})"/><path d="M22 44h20l3 7H19z" fill="url(#${g})" stroke="${c}" stroke-width="1"/>`
        + `<rect x="15" y="51" width="34" height="6" rx="1.5" fill="${c}"/><text x="32" y="25" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="bold" fill="${c}">1</text></svg>`;
    return `<svg class="wpod-medal" viewBox="0 0 64 64" aria-hidden="true">${grad}`
        + `<path d="M20 2h10l6 22h-10zM44 2H34l-6 22h10z" fill="${pl === 2 ? '#2f5fa8' : '#a83232'}" stroke="#0007" stroke-width="1"/>`
        + `<circle cx="32" cy="40" r="17" fill="url(#${g})" stroke="${c}" stroke-width="2"/><circle cx="32" cy="40" r="12" fill="none" stroke="${c}" stroke-width="1" opacity=".6"/>`
        + `<text x="32" y="46" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="${c}">${pl}</text></svg>`;
}
// Deck-Archiv: fehlende Decks (nach ID) in die eigenen Decks übernehmen; Rückgabe = Anzahl neu, −1 = Speichern fehlgeschlagen
const DECK_ARCHIVE_KEY = 'wow_tcg_deck_archive';
// Standard-Auswahl aus dem Deck-Archiv (ohne 5× Antippen sichtbar): die stärksten Decks der Sim-Rangliste (reports/sim/deckstats.json,
// Stand 04.12.2026) mit möglichst vielen Klassen und Spielweisen – ohne Test-, unfertige und doppelte Decks
const DECK_ARCHIVE_PICKS = [
    'custom_1794923331607',   // unique              Priest  · neutral   84 %
    'custom_1794262867221',   // treasure hunter opt. Priest · Allianz   78 %
    'custom_1793743033303',   // opencode v2         Mage    · Horde     75 %
    'custom_1794867212526',   // Arena               Shaman  · Horde     71 %
    'custom_1795565444471',   // Misery (optimiert)  Waffen  · neutral   70 %
    'custom_1794260585758',   // krieger (= bester krieger test, gleiche Liste) Warrior · Horde 68 %
    'custom_1794266654951',   // berserk             Priest  · Horde     56 %
    'custom_1795295360838',   // Arcane druid        Druid   · Allianz   56 %
    'custom_1795388678004',   // Enhance             Shaman  · Horde     52 %
    'custom_1794903916360',   // Human               Priest  · Allianz   51 %
    'custom_1794613832294',   // halavar optimiert   Warrior · Allianz   51 %
    'custom_1794938028207',   // ultra bär           Druid   · Horde     48 %
    'custom_1795265160229',   // shadow discard      Priest  · Horde     45 %
    'custom_1795298840226',   // frost               Mage    · Horde     42 %
    'custom_1793622343951',   // imp                 neutral             41 %
    'custom_1794957077342',   // pewpew              Hunter  · Allianz   36 %
];

function deckArchiveImport(decks) {
    const list = loadCustomDecks(), have = new Set(list.map(d => d.id));
    const add = decks.filter(d => !have.has(d.id)).map(d => ({ ...d, cards: [...d.cards] }));
    if (add.length && !saveCustomDecks([...list, ...add])) return -1;
    return add.length;
}
function openDeckOverview(opts = {}) {
    const modal = document.getElementById("deck-overview-modal"), grid = document.getElementById("deck-overview-grid");
    const pick = typeof opts.pick === 'function' ? opts.pick : null;
    if (typeof PUB !== 'undefined') PUB.by = opts.by || null;                       // nur Decks dieses Erstellers (Deck-Builder: Klick auf „von …“)
    const close = () => { modal.style.display = "none"; modal.classList.remove('picking'); };
    let busy = false;
    const choose = (el, go) => { if (busy) return; busy = true; el.classList.add('picked'); if (typeof sfx !== 'undefined') sfx.play('draw'); setTimeout(() => { close(); DO_TO_DB = !pick; go(); DO_TO_DB = false; }, 260); };
    // Sammlung: eigener Knopf in der Übersicht – öffnet den Builder im Sammlungs-Modus, Schließen führt hierher zurück
    const collBtn = document.getElementById('deck-ov-coll');
    if (collBtn) { collBtn.style.display = pick ? 'none' : ''; collBtn.onclick = () => choose(collBtn, () => { openDeckBuilder(); collSetMode(true); }); }
    document.getElementById('deck-overview-title').textContent = opts.title || (pick ? tr('Deck wählen') : tr('Deck Übersicht'));
    modal.classList.toggle('picking', !!pick);
    const search = document.getElementById('deck-overview-search'); search.value = '';
    const tile = (deck) => {
        const el = document.createElement("div"), hero = CARDS[deck.hero];
        el.className = 'deck-tile' + (opts.current && opts.current === deck.id ? ' current' : '');
        // Lange Namen "Platz 1 · Spieler · Turnier": Titel = Platz + Spieler, Turnier klein darunter
        const parts = deck.name.split(' · ');
        const title = parts.length > 2 ? parts.slice(0, 2).join(' · ') : deck.name, event = parts.length > 2 ? parts.slice(2).join(' · ') : '';
        el.innerHTML = deckBoxHTML(deck) + `<div class="deck-tile-name" title="${esc(deck.name)}">${esc(title)}</div>`
            + `<div class="deck-tile-sub">${esc((folder ? '' : event) || (hero ? hero.name : ''))}</div>`   // im Ordner: Held statt Turnier
            + (deck.miss && deck.miss.length ? `<span class="deck-lock" title="${esc(tr`Unvollständig: ${deck.cards.length} Karten – manche Karten gibt es im Spiel noch nicht`)}">⚠</span>` : '');
        el.dataset.q = `${deck.name} ${hero ? hero.name : ''} ${deck.class || ''}`.toLowerCase();
        el.onmouseenter = () => deckPreview(deck, el);
        el.onclick = () => {
            if (deck.miss && deck.miss.length) showToast(tr`⚠ Unvollständiges Deck (${deck.cards.length} Karten): ${deck.miss.join(', ')} gibt es im Spiel noch nicht.`, false, 3500);
            choose(el, () => { if (pick) pick(deck); else openDeckBuilder(deck); });
        };
        return el;
    };
    const pv = document.getElementById('deck-preview'); delete pv.dataset.id;
    // Stückweiser Aufbau (Tablet): die ersten OV_FIRST Decks sofort, alles Weitere einzeln in den folgenden Bildern (je Bild ~6 ms),
    // damit die Übersicht sofort steht und die Seite bedienbar bleibt. put(parent, make, tile): make() liefert Element oder HTML-Text;
    // sobald etwas wartet, wartet alles Folgende mit (Reihenfolge bleibt). Neues render() verwirft den Rest (ovq.gen)
    const OV_FIRST = 3, ovq = { gen: 0, ops: [], n: 0, t0: 0, busy: false };
    const putNow = (parent, make, isTile) => {
        const el = make(); if (!el) return;
        if (typeof el === 'string') { parent.insertAdjacentHTML('beforeend', el); return; }
        parent.appendChild(el);
        if (!isTile) return;
        const i = ovq.n++;
        el.style.setProperty('--i', String(Math.max(0, Math.min(i, 30) - Math.floor((performance.now() - ovq.t0) / 22))));   // Staffelung wie bisher (22 ms je Kachel, style.css)
        if (parent.classList.contains('deck-rec-row')) {                               // Zeile: nur so viele wie hineinpassen (wie recFit)
            if (!parent._cols && parent.isConnected) { const g = getComputedStyle(parent).gridTemplateColumns; parent._cols = g && g !== 'none' ? g.split(' ').length : 0; }   // Fenster noch zu: später (recFit)
            if (parent._cols && parent.querySelectorAll(':scope > .deck-tile').length > parent._cols) el.classList.add('rec-off');
        }
    };
    const ovFlush = (gen) => {
        if (gen !== ovq.gen) return;
        const t = performance.now();
        while (ovq.ops.length && performance.now() - t < 6) { const [p, m, k] = ovq.ops.shift(); putNow(p, m, k); }
        if (ovq.ops.length) requestAnimationFrame(() => setTimeout(() => ovFlush(gen), 0));
        else { ovq.busy = false; recFit(); if (opts.list && search.value) listFilter(); }
    };
    const put = (parent, make, isTile = true) => {
        if (!ovq.ops.length && (!isTile || ovq.n < OV_FIRST)) { putNow(parent, make, isTile); return; }
        ovq.ops.push([parent, make, isTile]);
        if (!ovq.busy) { ovq.busy = true; const g = ovq.gen; requestAnimationFrame(() => setTimeout(() => ovFlush(g), 0)); }
    };
    const head = t => put(grid, () => `<div class="deck-grid-head">${t}</div>`, false);
    const decks = loadCustomDecks().filter(d => d && CARDS[d.hero] && d.cards);
    const own = decks.filter(d => !isTourneyDeck(d));
    // Turnier-Decks in Ordnern (je World Championship einer, Darkmoon Faire zusammen): übernommene Decks aus "Deine Decks",
    // dazu gesperrt die Listen, deren Karten es im Spiel noch nicht gibt
    const folders = {};
    const addTo = (m, deck) => (folders[m.folder] = folders[m.folder] || { key: m.folder, worlds: m.worlds, ev: m.ev, decks: [] }).decks.push({ deck, m });
    decks.filter(d => isTourneyDeck(d) && !isMetaDeck(d) && !isStarterDeck(d)).forEach(d => { const i = +String(d.id).replace('custom_tourney_', '') - 1; addTo(tourneyMeta(i), d); });
    if (typeof TOURNEY_DECKS !== 'undefined') TOURNEY_DECKS.forEach((text, i) => {
        const m = tourneyMeta(i), miss = tourneyMissing(text);
        if (!miss.length || decks.some(d => d.id === `custom_tourney_${i + 1}`)) return;   // gesperrt: Karten fehlen noch (schon übernommene Decks bleiben)
        const hc = Object.values(CARDS).find(c => c.type === 'Hero' && c.name === m.hero), hi = hc ? [hc.faction, hc.class] : (typeof TOURNEY_HEROES !== 'undefined' && TOURNEY_HEROES[m.hero]) || [];
        addTo(m, { id: `locked_tourney_${i + 1}`, locked: true, miss, text, hero: hc ? hc.id : null, heroName: m.hero, faction: hi[0], class: hi[1], name: tr`Platz ${m.label} · ${m.player} · ${m.event}` });
    });
    const rank = f => f.worlds ? -f.worlds.year : f.key === 'dmf' ? 0 : f.ev ? 2 + f.ev.year / 1e4 : 1;   // Worlds (neueste zuerst), Darkmoon Faire, weitere Turniere ganz am Ende
    const order = Object.values(folders).sort((a, b) => rank(a) - rank(b));
    order.forEach(f => f.decks.sort((a, b) => a.m.place - b.m.place));
    // Meta-Decks: ein Ordner, darin nach Klasse und Rang (Reihenfolge wie in META_DECKS)
    // Raid-/Dungeon-Decks (PvE) ebenso, in eigenem Ordner mit Hinweis
    // Raid-/Dungeon-Decks: nach Rolle (Tank, Heiler, DPS, Kontrolle, PVE_ROLE) statt nach Klasse
    const metaFolder = (key, list, pre, pve) => {
        const idx = d => typeof list === 'undefined' ? -1 : list.findIndex(m => `custom_${pre}_${m.key}` === d.id);
        const role = d => { const k = String(d.id).replace(`custom_${pre}_`, ''), r = PVE_ROLE[k] || 'dps'; return [PVE_ROLES.indexOf(r), r]; };
        const ds = decks.filter(d => isMetaDeck(d) && !!isPveDeck(d) === pve).map(d => {
            if (!pve) return { deck: d, m: { place: idx(d), cls: (CARDS[d.hero] || {}).class || '' } };
            const [ri, r] = role(d); return { deck: d, m: { place: ri * 1000 + idx(d), cls: pveRoleName(r) } };
        }).sort((a, b) => a.m.place - b.m.place);
        return ds.length ? (folders[key] = { key, meta: true, pve, decks: ds }) : null;
    };
    const metaF = metaFolder('meta', typeof META_DECKS !== 'undefined' ? META_DECKS : undefined, 'meta', false);
    const pveF = metaFolder('pve', typeof PVE_DECKS !== 'undefined' ? PVE_DECKS : undefined, 'pve', true);
    const starterF = (() => {
        const cats = STARTER_CATS(), idx = d => typeof STARTER_DECKS === 'undefined' ? -1 : STARTER_DECKS.findIndex(m => `custom_starter_${m.key}` === d.id);
        const ds = decks.filter(isStarterDeck).map(d => { const i = idx(d), m = i >= 0 ? STARTER_DECKS[i] : null; return { deck: d, m: { place: i < 0 ? 999 : i, cls: m ? cats[m.cat] : '' } }; }).sort((a, b) => a.m.place - b.m.place);
        return ds.length ? (folders.starter = { key: 'starter', meta: true, starter: true, decks: ds }) : null;
    })();
    // Öffentliche Decks anderer Spieler (js/pubdecks.js, vom Server): Ordner mit Filtern wie im Meta-Ordner; lädt beim ersten Öffnen
    // Liste geladen: im Ordner neu zeichnen, sonst nur die Anzahl auf der Ordner-Kachel (Scrollstand bleibt)
    const pubLoaded = () => {
        if (modal.style.display === 'none') return;
        const f = pubRefresh(); if (folder === 'pub' || grid.querySelector('.deck-rec-pub')) { render(); return; }
        const s = grid.querySelector('.deck-tile.pubf .deck-tile-sub'); if (s && f.total) s.textContent = tr`${f.total} Decks`;
    };
    const pubRefresh = () => typeof pubFolder === 'function' ? (folders.pub = pubFolder(pubLoaded)) : null;
    const pubF = pubRefresh();
    const cur = opts.current && [starterF, metaF, pveF, ...order].find(f => f && f.decks.some(x => x.deck.id === opts.current));
    let folder = cur ? cur.key : null;
    // Deck-Archiv (js/deckarchive.js, erzeugt von bin/deckexport.js): die eigenen Decks zum Mitnehmen auf andere Adressen
    // (Cloudflare Pages: leerer localStorage). Versteckter Ordner – erst nach 5× Antippen des Titels sichtbar (je Gerät
    // gemerkt, nochmal 5× = wieder versteckt). Ein Deck daraus wählen = in die eigenen Decks übernehmen (gleiche ID), dann wie gewohnt.
    // Ohne Freischaltung zeigt der Ordner nur die Standard-Auswahl (DECK_ARCHIVE_PICKS) als "Empfohlene Decks".
    const archAll = (typeof DECK_ARCHIVE !== 'undefined' ? DECK_ARCHIVE : []).filter(d => d && CARDS[d.hero] && Array.isArray(d.cards) && d.cards.length);
    const archOn = () => { try { return localStorage.getItem(DECK_ARCHIVE_KEY) === '1'; } catch (e) { return false; } };
    const archPicks = DECK_ARCHIVE_PICKS.map(id => archAll.find(d => d.id === id)).filter(Boolean);
    let archive = archOn() ? archAll : archPicks;
    const archName = () => archOn() ? tr('Deck-Archiv') : tr('Empfohlene Decks');
    const archMissing = () => { const have = new Set(loadCustomDecks().map(d => d.id)); return archive.filter(d => !have.has(d.id)); };
    const archTile = (deck) => {
        const el = tile(deck);
        el.onclick = () => {
            const n = deckArchiveImport([deck]); if (n < 0) return;
            if (n) showToast(tr('In deine Decks übernommen'), false, 2000);
            const d = loadCustomDecks().find(x => x.id === deck.id) || deck;
            choose(el, () => { if (pick) pick(d); else openDeckBuilder(d); });
        };
        return el;
    };
    const archFolderTile = () => {
        const el = document.createElement('div'); el.className = 'deck-tile folder';
        el.innerHTML = `<div class="wfold"><div class="wfold-back"></div><div class="wfold-papers"><i></i><i></i><i></i></div><div class="wfold-front"><span class="wfold-text">${esc(tr('Archiv'))}</span></div></div>`
            + `<div class="deck-tile-name">${esc(archName())}</div><div class="deck-tile-sub">${tr`${archive.length} Decks`}</div>`;
        el.dataset.q = archive.map(d => `${d.name} ${(CARDS[d.hero] || {}).name || ''} ${d.class || ''}`).join(' ').toLowerCase() + ' archiv archive';
        el.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); folder = 'archive'; render(); };
        return el;
    };
    const titleEl = document.getElementById('deck-overview-title'); let taps = [];
    titleEl.onclick = () => {
        const now = Date.now(); taps = taps.filter(t => now - t < 2000); taps.push(now);
        if (taps.length < 5 || archAll.length <= archPicks.length) return;
        taps = []; const on = !archOn();
        try { localStorage.setItem(DECK_ARCHIVE_KEY, on ? '1' : '0'); } catch (e) {}
        archive = on ? archAll : archPicks;
        showToast(on ? tr('Deck-Archiv sichtbar') : tr('Deck-Archiv versteckt'), false, 2000);
        if (!archive.length && folder === 'archive') folder = null;
        render();
    };
    const lockedTile = (deck) => {
        const el = document.createElement('div'); el.className = 'deck-tile locked';
        el.innerHTML = deckBoxHTML(deck) + `<span class="deck-lock" title="${esc(tr('Noch nicht spielbar'))}">🔒</span>`
            + `<div class="deck-tile-name" title="${esc(deck.name)}">${esc(deck.name.split(' · ').slice(0, 2).join(' · '))}</div><div class="deck-tile-sub">${esc(deck.heroName)}</div>`;
        el.dataset.q = `${deck.name} ${deck.heroName} ${deck.class || ''}`.toLowerCase();
        el.onmouseenter = () => deckPreview(deck, el);
        el.onclick = () => { deckPreview(deck, el); showToast(tr('Dieses Deck braucht Karten, die es im Spiel noch nicht gibt.'), false, 2600); };
        return el;
    };
    // Ordner-Kachel: Mappe mit Worlds-Emblem und Jahr, darunter Stadt und Flagge
    const folderTile = (f) => {
        const el = document.createElement('div'); el.className = 'deck-tile folder' + (f.worlds ? ' worlds' : '');
        const w = f.worlds, ev = f.ev, n = f.decks.length;
        if (f.pub) {
            el.classList.add('pubf');
            el.innerHTML = `<div class="wfold"><div class="wfold-back"></div><div class="wfold-papers"><i></i><i></i><i></i></div><div class="wfold-front"><span class="wfold-text">Public<br>Decks</span></div></div>`
                + `<div class="deck-tile-name">${esc(tr('Öffentliche Decks'))}</div><div class="deck-tile-sub">${f.total ? tr`${f.total} Decks` : esc(tr('von anderen Spielern'))}</div>`;
            el.dataset.q = 'public öffentlich ' + f.decks.map(x => `${x.deck.name} ${x.deck.by}`).join(' ').toLowerCase();
            el.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); toPub(); };
            return el;
        }
        if (f.starter) {
            el.innerHTML = `<div class="wfold"><div class="wfold-back"></div><div class="wfold-papers"><i></i><i></i><i></i></div><div class="wfold-front"><span class="wfold-text">Starter<br>Decks</span></div></div>`
                + `<div class="deck-tile-name">${esc(tr('Starterdecks'))}</div><div class="deck-tile-sub">${tr`${n} Decks`}</div>`;
            el.dataset.q = f.decks.map(x => `${x.deck.name} ${(CARDS[x.deck.hero] || {}).name || ''} ${x.deck.class || ''}`).join(' ').toLowerCase() + ' starter champion';
            el.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); flt.src = 'starter'; flt.cat = 'all'; folder = f.key; saveTab(); render(); };
            return el;
        }
        if (f.meta) {
            el.innerHTML = `<div class="wfold"><div class="wfold-back"></div><div class="wfold-papers"><i></i><i></i><i></i></div><div class="wfold-front"><span class="wfold-text">${f.pve ? 'Raid &amp;<br>Dungeon' : 'Meta<br>Decks'}</span></div></div>`
                + `<div class="deck-tile-name">${esc(f.pve ? tr('Raid- & Dungeon-Decks') : tr('Meta-Decks'))}</div><div class="deck-tile-sub">${tr`${n} Decks`}</div>`;
            el.dataset.q = f.decks.map(x => `${x.deck.name} ${(CARDS[x.deck.hero] || {}).name || ''} ${x.deck.class || ''}`).join(' ').toLowerCase() + (f.pve ? ' raid dungeon pve tcgbrowser' : ' meta tcgbrowser');
            el.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); folder = f.key; render(); };
            return el;
        }
        const face = ev ? `<span class="wfold-text">${esc(ev.name)}<br>${ev.year}</span>` : w ? `<img class="wfold-logo" src="icons/worlds_logo.webp" alt=""><span class="wfold-year">${w.year}</span>`
            : `<span class="wfold-text">${f.key === 'dmf' ? 'Darkmoon<br>Faire' : esc(tr('Turnier'))}</span>`;
        el.innerHTML = `<div class="wfold"><div class="wfold-back"></div><div class="wfold-papers"><i></i><i></i><i></i></div><div class="wfold-front">${face}</div></div>`
            + (ev ? `<div class="deck-tile-name">${worldsFlag(ev.country)}${esc(ev.city)}, ${esc(ev.country)}</div><div class="deck-tile-sub">${esc(ev.name)} · ${tr`${n} Decks`}</div>`
               : w ? `<div class="deck-tile-name">${worldsFlag(w.country)}${esc(w.city)}, ${esc(w.country)}</div><div class="deck-tile-sub">World Championship · ${tr`${n} Decks`}</div>`
                 : `<div class="deck-tile-name">${f.key === 'dmf' ? 'Darkmoon Faire' : esc(tr('Weitere Turnier-Decks'))}</div><div class="deck-tile-sub">${tr`${n} Decks`}</div>`);
        el.dataset.q = f.decks.map(x => `${x.deck.name} ${x.deck.heroName || (CARDS[x.deck.hero] || {}).name || ''} ${x.deck.class || ''}`).join(' ').toLowerCase()
            + (ev ? ` ${ev.name} ${ev.year} ${ev.city} ${ev.country}` : w ? ` worlds world championship ${w.year} ${w.city} ${w.country}` : ' darkmoon faire dmf').toLowerCase();
        el.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); folder = f.key; render(); };
        return el;
    };
    // Die meistaufgerufenen öffentlichen Decks, möglichst verschieden: nie zweimal derselbe Held oder Name, höchstens 2 je Klasse,
    // Monster-Helden höchstens einer je Volk (sonst z. B. drei Murloc-Decks)
    const pubTop = (n) => {
        const top = [], heroes = new Set(), names = new Set(), perCls = {}, races = new Set();
        if (typeof pubAll !== 'function') return top;
        for (const d of pubAll().sort(pubByViews)) {
            if (top.length >= n) break;
            const nm = String(d.name).toLowerCase().replace(/[^a-z0-9]/g, ''), c = d.class || '';
            const h = CARDS[d.hero] || {}, mr = /^Monster Hero/.test(h.typeLine || '') && h.race;
            if (heroes.has(d.hero) || names.has(nm) || (perCls[c] || 0) >= 2 || (mr && races.has(mr))) continue;
            top.push(d); heroes.add(d.hero); names.add(nm); perCls[c] = (perCls[c] || 0) + 1; if (mr) races.add(mr);
        }
        return top;
    };
    const toPub = () => { flt.src = 'pub'; if (flt.cat === 'recent' || flt.cat === 'fav') flt.cat = 'all'; folder = 'pub'; saveTab(); pubRefresh(); render(); };
    // Öffentliches Deck: Aufrufe; Antippen zählt als Aufruf und öffnet es im Deck-Builder nur zum Ansehen – in die eigenen Decks kommt es erst
    // beim Speichern oder als Favorit (Deck-Auswahl zum Spielen übernimmt es sofort; schon vorhandene Fassung: die öffnen)
    const pubTile = (deck) => {
        const el = tile(deck), mine = pubIsMine(deck.pid);
        el.classList.add('pub'); if (mine) el.classList.add('mine');
        const sub = el.querySelector('.deck-tile-sub');
        // Unter dem Namen die Aufrufe (der Ersteller steht im Deck-Builder, Klick dort zeigt alle seine Decks)
        const v = +deck.views || 0;
        if (sub) { sub.innerHTML = (mine ? `<b class="pub-me">${esc(tr('Dein Deck'))}</b> · ` : '') + esc(v === 1 ? tr('1 Aufruf') : tr`${v} Aufrufe`); sub.title = tr('Aufrufe (je Spieler einmal)'); }
        let t = 0;
        el.onmouseenter = () => { deckPreview(deck, el); clearTimeout(t); t = setTimeout(() => pubView(deck), 1500); };   // länger angesehen = Aufruf
        el.onmouseleave = () => clearTimeout(t);
        el.onclick = () => {
            clearTimeout(t); pubView(deck);
            if (!pick) { const have = typeof pubLocal === 'function' && pubLocal(deck);
                choose(el, () => openDeckBuilder(have || { id: null, pubId: deck.pid, hero: deck.hero, name: deck.name, cards: deck.cards, by: deck.by })); return; }
            const r = pubImport(deck); if (!r) return;
            const { added, ...d } = r;
            if (added) showToast(tr('In deine Decks übernommen'), false, 2000);
            choose(el, () => { if (pick) pick(d); else openDeckBuilder(d); });
        };
        return el;
    };
    // --- Filter: Kategorie (Zuletzt, Favoriten, eine Klasse, Weitere, Alle), Talent (bei Klasse), Fraktion, Suche ---
    // Alle Decks: eigene (auch übernommene Turnier-Decks), Archiv-Decks, die man noch nicht hat, gesperrte Turnier-Listen
    const ownIds = new Set(decks.map(d => d.id));
    const pool = () => [...decks.map(d => ({ deck: d, kind: 'own' })),
        ...archive.filter(d => !ownIds.has(d.id)).map(d => ({ deck: d, kind: 'arch' })),
        ...order.flatMap(f => f.decks.filter(x => x.deck.locked).map(x => ({ deck: x.deck, kind: 'locked' })))];
    const dHero = d => CARDS[d.hero] || null;
    const dCls = d => { const h = dHero(d); return h ? heroClasses(h) : [d.class].filter(Boolean); };
    const dFac = d => { const h = dHero(d); return (h && h.faction) || d.faction || ''; };
    // Suchtext je Deck (einmal je Öffnen): Deckname, Held, Talent, Klasse (englisch + übersetzt), alle Kartennamen im Deck
    const KEYS = new Map();
    const dKey = d => {
        let k = KEYS.get(d.id); if (k !== undefined) return k;
        const h = dHero(d), cls = dCls(d);
        k = [d.name, d.by, h ? h.name : d.heroName, h && h.talent, ...cls, ...cls.map(c => DB_CLASS_DE[c]),
            ...(d.locked ? [d.text] : [...new Set(d.cards || [])].flatMap(id => CARDS[id] ? [CARDS[id].name, cardDe(CARDS[id], false)] : [])), h && cardDe(h, false)].filter(Boolean).join('\n').toLowerCase();
        KEYS.set(d.id, k); return k;
    };
    const RECENT_N = 12, rec = deckRecent(), favs = deckFavs();
    const recentList = () => decks.map(d => ({ deck: d, kind: 'own', t: deckRecentTime(d.id, rec) })).filter(x => x.t > 0).sort((a, b) => b.t - a.t).slice(0, RECENT_N);
    const favList = () => decks.filter(d => favs.has(d.id)).map(d => ({ deck: d, kind: 'own' }));
    // Gemerkter Reiter (Zuletzt, Meine Decks, Starter, Öffentlich, Mehr, Favoriten) und Klassenfilter: beim nächsten Öffnen wieder da; neu = „Zuletzt“
    // cat: recent | fav | all (Grundliste), cls: Klasse oder 'other' (grenzt jede Liste ein), src: own | starter | pub | more (null = keine Quelle)
    const tab0 = (() => { try { return JSON.parse(localStorage.getItem(DECK_TAB_KEY) || 'null') || {}; } catch (e) { return {}; } })();
    const flt = { cat: 'recent', cls: [...DB_CLASSES, 'other'].includes(tab0.cls) ? tab0.cls : null, spec: null,
        src: ['own', 'starter', 'pub', 'more'].includes(tab0.src) && (tab0.src !== 'starter' || folders.starter) && (tab0.src !== 'pub' || folders.pub) ? tab0.src : null };
    if (flt.src) flt.cat = 'all'; else if (tab0.cat === 'fav') flt.cat = 'fav';
    const saveTab = () => { if (!opts.list) try { localStorage.setItem(DECK_TAB_KEY, JSON.stringify({ cat: flt.cat, cls: flt.cls, src: flt.src })); } catch (e) {} };
    if (opts.by) { flt.src = 'pub'; flt.cat = 'all'; folder = 'pub'; }
    if (!folder && !opts.list && (flt.src === 'starter' || flt.src === 'pub')) folder = flt.src;
    // Filter im Meta-Ordner: Klasse, Epoche. Ein Deck gehört zur jüngsten Epoche seiner Karten: nur Upper-Deck-Karten = Upper Deck,
    // sonst ohne Fan-Karten = Cryptozoic, mit Fan-Karten (Custom-Sets nach 2013) = Reborn. Alle an = alles.
    const mflt = { cls: null, era: [true, true, true] };
    const META_ERAS = [['Upper Deck', '2006–2010', tr('Decks nur aus Karten von Upper Deck: Sets bis Icecrown, dazu Raid-Beute, Crafted-Karten, Starter und Promos dieser Jahre')],
        ['Cryptozoic', '2010–2013', tr('Decks mit Karten von Cryptozoic (Worldbreaker bis Reign of Fire, Timewalkers, Raids, Dungeons, Klassen- und Champion-Decks), ohne Fan-Karten')],
        ['Reborn', '2014+', tr('Decks mit Fan-Karten aus Custom-Sets nach dem Ende des Spiels 2013, z. B. Mists of Pandaria')]];
    const ERAS = new Map();
    const metaOk = (x, q) => {
        const d = x.deck; let e = ERAS.get(d.id); if (!e) ERAS.set(d.id, e = deckEras(d));
        return (!mflt.cls || dCls(d).includes(mflt.cls)) && mflt.era[Math.max(...e)] && (!q || dKey(d).includes(q));
    };
    const catOk = (d, cls) => cls === 'other' ? !dCls(d).some(c => DB_CLASSES.includes(c)) : DB_CLASSES.includes(cls) ? dCls(d).includes(cls) : true;
    const clsOk = d => !flt.cls || catOk(d, flt.cls) && (!flt.spec || flt.cls === 'other' || (dHero(d) || {}).talent === flt.spec);
    // Mit Suche durchsucht „Zuletzt“/„Favoriten“ alle Decks (sonst fände man Karten nur in wenigen); eine Klasse oder „Weitere“ grenzt weiter ein
    const srcOk = x => { const t = x.kind !== 'own' || isTourneyDeck(x.deck);
        return !flt.src || (flt.src === 'own' ? !t : flt.src === 'starter' ? x.kind === 'own' && isStarterDeck(x.deck) : flt.src === 'more' ? t && !isStarterDeck(x.deck) && !(isMetaDeck(x.deck) && !isPveDeck(x.deck)) : false); };
    function ovList(q) {
        const base = !q && flt.cat === 'recent' ? recentList() : !q && flt.cat === 'fav' ? favList() : pool();
        return base.filter(x => clsOk(x.deck) && (!q || dKey(x.deck).includes(q)) && srcOk(x));
    }
    const clsName = c => c === 'other' ? tr('Weitere Decks') : DB_CLASS_DE[c] || c;
    const catName = c => c === 'recent' ? tr('Zuletzt') : c === 'fav' ? tr('Favoriten') : tr('Alle Decks');
    const ovTitle = (q, view) => (q ? tr`Suche „${esc(search.value.trim())}“` : flt.cls && flt.cat === 'all' ? '' : esc(catName(flt.cat)))
        .concat(flt.cls ? (q || flt.cat !== 'all' ? ' · ' : '') + esc(clsName(flt.cls)) + (flt.spec && flt.cls !== 'other' ? ' · ' + esc(flt.spec) : '') : '') + ` · ${tr`${view.length} Decks`}`;
    // Kopfleiste wie im Deck-Builder: Reiter, Suchfeld mit Trichter (Filter im Pop-up), aktive Filter als Chips zum Entfernen
    const tabsEl = document.getElementById('deck-ov-tabs'), fbar = document.getElementById('deck-ov-filter'), fpop = document.getElementById('dov-filter-pop'),
        fbtn = document.getElementById('dov-filter-btn'), sbox = document.getElementById('dov-search-box');
    const click = fn => () => { if (typeof sfx !== 'undefined') sfx.play('click'); fn(); saveTab(); render(); };
    function ovBar() {
        const inMeta = folder && folders[folder] && folders[folder].meta;
        tabsEl.innerHTML = ''; fpop.innerHTML = ''; fbar.innerHTML = '';
        tabsEl.style.display = opts.list ? 'none' : '';
        fbtn.style.display = opts.list || (folder && !inMeta) ? 'none' : '';
        if (fbtn.style.display) { fpop.classList.remove('open'); fbtn.classList.remove('on'); }
        if (opts.list) { fbar.classList.remove('on'); sbox.classList.toggle('active', !!search.value.trim()); return; }
        // Reiter: Zuletzt (Standard), Meine Decks, Starter (Ordner), Öffentlich (Ordner), Mehr (Turnier-, Raid-/Dungeon-Decks, Archiv), Favoriten
        const tab = (k, html, title, on, fn) => { const b = document.createElement('button'); b.className = 'dov-tab' + (on ? ' on' : ''); b.innerHTML = html; b.title = title; b.onclick = click(fn); tabsEl.appendChild(b); };
        const setSrc = k => { flt.src = k; flt.cat = 'all'; folder = k === 'starter' || k === 'pub' ? k : null; if (folder === 'pub') pubRefresh(); };
        tab('recent', esc(tr('Zuletzt')), tr`Zuletzt gespielte, erstellte oder geänderte Decks (bis ${RECENT_N})`, flt.cat === 'recent' && !flt.src, () => { flt.src = null; folder = null; flt.cat = 'recent'; });
        [['own', tr('Meine Decks'), tr('Nur deine eigenen Decks')], ['starter', 'Starter', tr('Starterdecks und Champion-Decks')],
         ['pub', tr('Öffentlich'), tr('Von Spielern geteilte Decks')], ['more', tr('Mehr'), tr('Turnier-Decks, Meta-Decks, Raid- & Dungeon-Decks und weitere')]].forEach(([k, l, t]) => {
            if (k === 'starter' && !folders.starter) return;
            tab(k, esc(l), t, flt.src === k, () => setSrc(k));
        });
        tab('fav', '★<span class="dov-tab-l"> ' + esc(tr('Favoriten')) + '</span>', tr`Im Deck-Builder mit ☆ markierte Decks (${favList().length})`, flt.cat === 'fav' && !flt.src, () => { flt.src = null; folder = null; flt.cat = 'fav'; });
        // Pop-up: Klasse (wie im Deck-Builder), dazu Talent bzw. im Meta-Ordner die Epoche
        const title = t => fpop.insertAdjacentHTML('beforeend', `<div class="db-fp-title">${esc(t)}</div>`);
        const bar = () => { const g = document.createElement('div'); g.className = 'dov-class-bar'; fpop.appendChild(g); return g; };
        const clsBtn = (g, on, html, t, fn, empty) => { const b = document.createElement('button'); b.className = 'db-class' + (on ? ' on' : '') + (empty ? ' empty' : ''); b.innerHTML = html; b.title = t; b.onclick = click(fn); g.appendChild(b); };
        const chipBar = (items) => { const g = document.createElement('div'); g.className = 'db-chips'; items.forEach(([l, t, on, fn]) => { const b = document.createElement('button'); b.className = on ? 'on' : ''; b.innerHTML = l; b.title = t; b.onclick = click(fn); g.appendChild(b); }); fpop.appendChild(g); };
        const chips = [];   // aktive Filter: [Text, Entfernen]
        if (inMeta) {
            const md = folders[folder].decks;
            title(tr('Klasse')); const g = bar();
            clsBtn(g, !mflt.cls, tr('<span class="db-class-all">✦</span><small>Alle</small>'), tr('Alle Klassen'), () => { mflt.cls = null; });
            DB_CLASSES.forEach(c => { const k = md.filter(x => dCls(x.deck).includes(c)).length; if (k) clsBtn(g, mflt.cls === c, `<img src="${CLASS_ICONS[c]}" alt=""><small>${esc(DB_CLASS_DE[c] || c)}</small>`, `${DB_CLASS_DE[c] || c} (${k})`, () => { mflt.cls = mflt.cls === c ? null : c; }); });
            title(tr('Epoche'));
            chipBar(META_ERAS.map(([l, y, t], i) => [`${esc(l)} <small>${y}</small>`, t, mflt.era[i], () => { mflt.era[i] = !mflt.era[i]; if (!mflt.era.some(Boolean)) mflt.era = [true, true, true]; }]));
            if (mflt.cls) chips.push([DB_CLASS_DE[mflt.cls] || mflt.cls, () => { mflt.cls = null; }]);
            if (!mflt.era.every(Boolean)) chips.push([META_ERAS.filter((e, i) => mflt.era[i]).map(e => e[0]).join(' + '), () => { mflt.era = [true, true, true]; }]);
        } else if (!folder) {
            const all = pool().filter(srcOk), n = c => all.filter(x => catOk(x.deck, c)).length;
            title(tr('Klasse')); const g = bar();
            clsBtn(g, !flt.cls, tr('<span class="db-class-all">✦</span><small>Alle</small>'), tr('Alle Klassen'), () => { flt.cls = null; flt.spec = null; });
            DB_CLASSES.forEach(c => { const k = n(c); clsBtn(g, flt.cls === c, `<img src="${CLASS_ICONS[c]}" alt=""><small>${esc(DB_CLASS_DE[c] || c)}</small>`, `${DB_CLASS_DE[c] || c} (${k})`, () => { flt.cls = flt.cls === c ? null : c; flt.spec = null; }, !k); });
            clsBtn(g, flt.cls === 'other', `<span class="db-class-all">◇</span><small>${esc(tr('Weitere'))}</small>`, tr`Decks ohne eine der Klassen, z. B. neutrale Helden (${n('other')})`, () => { flt.cls = flt.cls === 'other' ? null : 'other'; flt.spec = null; }, !n('other'));
            if (DB_CLASSES.includes(flt.cls)) {                                                     // Talente der Klasse (wie bei der Heldenwahl im Deck-Builder)
                const specs = [...new Set(all.filter(x => catOk(x.deck, flt.cls)).map(x => (dHero(x.deck) || {}).talent).filter(t => t && t !== 'Traitor'))].sort();
                if (specs.length > 1) { title(tr('Talent')); chipBar([[esc(tr('Alle')), tr('Alle Talente'), !flt.spec, () => { flt.spec = null; }], ...specs.map(sp => [esc(sp), sp, flt.spec === sp, () => { flt.spec = flt.spec === sp ? null : sp; }])]); }
            }
            if (flt.cls) chips.push([clsName(flt.cls), () => { flt.cls = null; flt.spec = null; }]);
            if (flt.spec) chips.push([flt.spec, () => { flt.spec = null; }]);
        }
        chips.forEach(([l, off]) => { const c = document.createElement('button'); c.className = 'db-fchip'; c.title = tr('Filter entfernen'); c.innerHTML = `${esc(l)}<i>✕</i>`; c.onclick = click(off); fbar.appendChild(c); });
        fbar.classList.toggle('on', chips.length > 0);
        document.getElementById('dov-filter-badge').textContent = chips.length || '';
        sbox.classList.toggle('active', !!search.value.trim() || chips.length > 0);
    }
    fbtn.onclick = e => { e.stopPropagation(); fpop.classList.toggle('open'); fbtn.classList.toggle('on', fpop.classList.contains('open')); };
    fpop.onclick = e => e.stopPropagation();
    if (!DOV_POP_INIT) { DOV_POP_INIT = true; document.addEventListener('click', e => { if (!e.target.closest('#dov-filter-pop, #dov-filter-btn')) { document.getElementById('dov-filter-pop').classList.remove('open'); document.getElementById('dov-filter-btn').classList.remove('on'); } }); }
    document.getElementById('dov-search-clear').onclick = () => { search.value = ''; flt.cls = null; flt.spec = null; mflt.cls = null; mflt.era = [true, true, true]; saveTab(); render(); search.focus(); };
    search.placeholder = tr('Deck, Held, Talent oder Karte suchen…');
    // Waagerechte Zeile im Raster: Überschrift mit „Mehr …“-Knopf, darunter eine Reihe Kacheln (recFit blendet aus, was nicht passt)
    const recRow = (title, tiles, moreLabel, onMore, cls = '', none = '') => {
        const w = document.createElement('div'); w.className = 'deck-rec ' + cls;
        w.innerHTML = `<div class="deck-grid-head deck-rec-head"><span>${esc(title)}</span><button class="deck-rec-more">${esc(moreLabel)} ›</button></div><div class="deck-rec-row"></div>`;
        w.querySelector('.deck-rec-more').onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); onMore(); };
        const row = w.querySelector('.deck-rec-row');
        put(grid, () => w, false);
        tiles.forEach(t => typeof t === 'function' ? put(row, t) : put(row, () => t, false));   // Funktion = Kachel erst beim Einsetzen bauen
        if (none) put(row, () => `<div class="deck-ov-none">${esc(none)}</div>`, false);
    };
    // Zeilen zeigen nur so viele Kacheln, wie in eine Reihe passen (Spaltenzahl des Rasters); bei neuer Fenstergröße neu
    const recFit = () => grid.querySelectorAll('.deck-rec-row').forEach(row => {
        const n = Math.max(1, getComputedStyle(row).gridTemplateColumns.split(' ').length);
        [...row.children].forEach((t, i) => t.classList.toggle('rec-off', i >= n && t.classList.contains('deck-tile')));
    });
    if (window.ResizeObserver) { if (grid._recRO) grid._recRO.disconnect(); let rq = 0; (grid._recRO = new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(recFit); })).observe(grid); }
    const render = () => {
        ovq.gen++; ovq.ops = []; ovq.n = 0; ovq.busy = false; ovq.t0 = performance.now();
        grid.innerHTML = ''; grid.classList.toggle('in-folder', !!folder);
        const f = folder && folders[folder];
        if (folder === 'archive') {
            const hd = document.createElement('div'); hd.className = 'deck-folder-head';
            const miss = archMissing().length;
            hd.innerHTML = `<button class="deck-folder-back">‹ ${esc(tr('Zurück'))}</button>`
                + `<div class="dfh-info"><span class="dfh-year dfh-name">${esc(archName())}</span><span class="dfh-sub">${tr`${archive.length} Decks`} · ${esc(tr`Stand ${typeof DECK_ARCHIVE_DATE !== 'undefined' ? DECK_ARCHIVE_DATE : '?'}`)}</span></div>`
                + `<button class="deck-archive-all"${miss ? '' : ' disabled'}>${esc(miss ? tr`Alle übernehmen (${miss})` : tr('Alle in deinen Decks'))}</button>`;
            hd.querySelector('.deck-folder-back').onclick = () => { folder = null; render(); };
            hd.querySelector('.deck-archive-all').onclick = () => {
                const n = deckArchiveImport(archive); if (n < 0) return;
                showToast(tr`${n} Decks übernommen`, false, 2600); render();
            };
            grid.appendChild(hd);
            archive.forEach(d => put(grid, () => archTile(d)));
        } else if (f) {
            // Ordner offen: Kopf mit Zurück, Worlds-Schriftzug, Jahr und Ort – darunter die Decks nach Platz
            const w = f.worlds, hd = document.createElement('div'); hd.className = 'deck-folder-head' + (w ? ' worlds' : '');
            hd.innerHTML = (f.pub || f.starter ? '' : `<button class="deck-folder-back">‹ ${esc(tr('Zurück'))}</button>`) + (f.pub && PUB.by ? `<div class="dfh-info"><span class="dfh-year dfh-name">${esc(tr`Decks von ${PUB.by}`)}</span><span class="dfh-sub">${esc(tr`${f.decks.length} öffentliche Decks`)}</span></div><button class="db-fchip pub-by-clear" title="${esc(tr('Filter entfernen'))}">${esc(PUB.by)}<i>✕</i></button>`
                : f.pub ? `<div class="dfh-info"><span class="dfh-year dfh-name">${esc(tr('Öffentliche Decks'))}</span><span class="dfh-sub">${esc(tr('Von Spielern geteilte Decks. Im Deck-Builder kannst du eigene Decks veröffentlichen.'))}</span></div>`
                + `<div class="db-chips pub-sort">${[['top', tr('Beliebt')], ['new', tr('Neu')], ['mine', tr('Meine')]].map(([k, l]) => `<button data-s="${k}" class="${PUB.sort === k ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`
                : f.starter ? `<div class="dfh-info"><span class="dfh-year dfh-name">${esc(tr('Starterdecks'))}</span><span class="dfh-sub">${esc(tr('Die fertigen Decks aus den Starter-Produkten. Die Klassen-Starterdecks 2010 sind halbe Decks mit 31 Karten (je Held eines).'))}</span></div>`
                : f.meta ? `<div class="dfh-info"><span class="dfh-year dfh-name">${esc(f.pve ? tr('Raid- & Dungeon-Decks') : tr('Meta-Decks'))}</span><span class="dfh-sub">${esc(f.pve
                    ? tr('Diese Decks sind für PvE-Inhalte gebaut – Raids und Dungeons gegen Bosse, nicht für Duelle gegen andere Spieler. Die häufigsten auf wow.tcgbrowser.com, Sideboard mit weiteren typischen Karten.')
                    : tr('Die häufigsten Decks je Klasse auf wow.tcgbrowser.com – Sideboard mit weiteren typischen Karten'))}</span></div>` : '')
                + (w ? `<img class="dfh-text" src="icons/worlds_text.webp" alt="World Championship"><div class="dfh-info"><span class="dfh-year">${w.year}</span><span class="dfh-place">${worldsFlag(w.country)}${esc(w.city)}, ${esc(w.country)}</span><span class="dfh-sub">Top 8</span></div>`
                     : f.ev ? `<div class="dfh-info"><span class="dfh-year dfh-name">${esc(f.ev.name)} ${f.ev.year}</span><span class="dfh-place">${worldsFlag(f.ev.country)}${esc(f.ev.city)}, ${esc(f.ev.country)}</span></div>`
                     : f.meta ? '' : `<div class="dfh-info"><span class="dfh-year dfh-name">${f.key === 'dmf' ? 'Darkmoon Faire' : esc(tr('Weitere Turnier-Decks'))}</span><span class="dfh-sub">2006 – 2007</span></div>`);
            const back = hd.querySelector('.deck-folder-back'); if (back) back.onclick = () => { if (flt.src === folder) { flt.src = null; flt.cat = 'recent'; } folder = null; saveTab(); render(); };
            const byX = hd.querySelector('.pub-by-clear'); if (byX) byX.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); PUB.by = null; pubRefresh(); render(); };
            hd.querySelectorAll('.pub-sort button').forEach(b => b.onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); PUB.sort = b.dataset.s; pubRefresh(); render(); });
            grid.appendChild(hd);
            if (f.pub && (f.loading || f.err)) grid.insertAdjacentHTML('beforeend', `<div class="deck-ov-none">${esc(f.loading ? tr('Lade öffentliche Decks …') : f.err)}</div>`);
            // World Championship: Platz 1–3 groß auf einer Siegertreppe (2 · 1 · 3) mit Pokal und Medaillen, darunter die übrigen Plätze
            const top = w ? f.decks.filter(x => x.m.place <= 3 && !x.m.to) : [];
            if (top.length) {
                const pod = document.createElement('div'); pod.className = 'wpodium';
                [2, 1, 3].forEach(pl => {
                    const x = top.find(y => y.m.place === pl); if (!x) return;
                    const col = document.createElement('div'); col.className = 'wpod p' + pl;
                    const t = x.deck.locked ? lockedTile(x.deck) : tile(x.deck); t.classList.add('pod-tile');
                    const nm = t.querySelector('.deck-tile-name'); if (nm && x.m.player) nm.textContent = x.m.player;
                    col.innerHTML = `<div class="wpod-award">${podiumAward(pl)}</div>`;
                    col.appendChild(t);
                    col.insertAdjacentHTML('beforeend', `<div class="wpod-step"><span class="wpod-n">${pl}</span>${pl === 1 ? `<span class="wpod-l">${esc(tr('Weltmeister'))}</span>` : ''}</div>`);
                    pod.appendChild(col);
                });
                grid.appendChild(pod); ovq.n += top.length;
                if (f.decks.length > top.length) head(tr('Weitere Plätze'));
            }
            let lastCls = null;
            const mq = f.meta ? search.value.trim().toLowerCase() : '';
            const shown = f.decks.filter(x => !top.includes(x) && (!f.meta || metaOk(x, mq)));
            if (f.meta && !shown.length && !f.loading && !f.err) grid.insertAdjacentHTML('beforeend', `<div class="deck-ov-none">${esc(f.pub && PUB.sort === 'mine' && !f.decks.length
                ? tr('Du hast noch kein Deck veröffentlicht. Im Deck-Builder: „Veröffentlichen“.') : f.pub && PUB.sort === 'new' && !f.decks.length ? tr('Noch keine neuen öffentlichen Decks. Im Deck-Builder: „Veröffentlichen“.') : f.pub && !f.total ? tr('Noch keine öffentlichen Decks.') : tr('Kein Deck passt zu Suche und Filter.'))}</div>`);
            const fresh = f.pub && PUB.sort === 'top' && !PUB.by && !mq ? shown.filter(x => !x.deck.metaKey) : [];   // nur echte Veröffentlichungen, keine Meta-Decks
            if (fresh.length) {
                recRow(tr('Neue öffentliche Decks'), [...fresh].sort((a, b) => b.deck.ct - a.deck.ct).map(x => () => pubTile(x.deck)), tr('Alle neuen Decks'),   // eine Reihe, so viele wie passen
                    () => { PUB.sort = 'new'; pubRefresh(); render(); });
                head(tr('Beliebteste öffentliche Decks'));
            }
            shown.forEach(x => {
                if (f.meta && !f.pub && x.m.cls !== lastCls) { lastCls = x.m.cls; head(esc(DB_CLASS_DE[lastCls] || lastCls || tr('Weitere Decks'))); }   // Meta-Decks: Überschrift je Klasse
                put(grid, () => x.deck.locked ? lockedTile(x.deck) : f.pub ? pubTile(x.deck) : tile(x.deck));
            });
        } else {
            if (opts.list) {                                                                  // feste Deck-Listen (z. B. Roguelike-Gegner-Decks im Debug): [{ head, decks }]
                opts.list.forEach(g => { if (g.head) head(esc(g.head)); g.decks.forEach(d => put(grid, () => tile(d))); });
            } else {
            const q = search.value.trim().toLowerCase();
            // Ohne Suche und Filter in „Alle“ (Reiter Meine Decks/Mehr): eigene Decks, Archiv- und Turnier-Ordner. Sonst eine flache, gefilterte Liste.
            const flat = q || flt.cls || flt.cat !== 'all';
            const view = flat ? ovList(q) : null;
            const src = flt.src, showOwn = !src || src === 'own';
            const recent = flt.cat === 'recent' && !q && !src;
            const special = [];                                                               // Zufall und „Neues Deck“ (nicht unter „Mehr“)
            if (opts.random && showOwn) {
                const r = document.createElement('div'); r.className = 'deck-tile rand' + (opts.current === '' ? ' current' : ''); r.dataset.q = '';   // Zufall: violette Deck-Box mit Fragezeichen (nicht wie „Neues Deck“)
                r.innerHTML = deckBoxHTML({ id: 'random', hero: 0, faction: 'Neutral' }).replace('class="dbox ', 'class="dbox rand ') + tr('<div class="deck-tile-name">Zufall</div><div class="deck-tile-sub">eigene & Turnier-Decks</div>');
                r.onclick = () => choose(r, () => pick(null));
                special.push(r);
            }
            if (!pick && showOwn) {
                const nb = document.createElement('div'); nb.className = 'deck-tile special'; nb.dataset.q = '';
                nb.innerHTML = tr('<div class="dbox-special">+</div><div class="deck-tile-name">Neues Deck</div>');
                nb.onclick = () => choose(nb, () => openDeckBuilder());
                special.push(nb);
            }
            if (recent) {
                // „Zuletzt“: je eine Zeile zuletzt benutzte Decks, empfohlene Starterdecks und beliebte öffentliche Decks – so viele, wie nebeneinander passen
                recRow(tr('Zuletzt'), [...special, ...view.map(x => () => tile(x.deck))], tr('Meine Decks'), () => { flt.src = 'own'; flt.cat = 'all'; folder = null; saveTab(); render(); });
                const B = typeof psBeginnerDecks === 'function' ? psBeginnerDecks().map(b => decks.find(d => d.id === b.id)).filter(d => d && clsOk(d)) : [];
                if (B.length) recRow(tr('Empfohlene Starterdecks'), B.map(d => () => tile(d)), tr('Mehr Starterdecks'),
                    () => { flt.src = 'starter'; flt.cat = 'all'; folder = 'starter'; saveTab(); render(); });
                if (typeof pubAll === 'function') { const P = flt.cls ? pubAll().filter(clsOk).sort(pubByViews).slice(0, 30) : pubTop(30);   // mit Klassenfilter ohne die Vielfalt-Regel (höchstens 2 je Klasse)
                    recRow(tr('Beliebte öffentliche Decks'), P.map(d => () => pubTile(d)), tr('Mehr öffentliche Decks'), toPub, 'deck-rec-pub', P.length ? '' : flt.cls ? tr('Kein Deck passt zu Suche und Filter.') : tr('Lade öffentliche Decks …')); }
            } else {
            if (!flat ? showOwn && (own.length || special.length) : true) head(flat ? ovTitle(q, view) : tr('Deine Decks'));
            special.forEach(t => put(grid, () => t, false));
            if (!flat) {
                if (showOwn) own.forEach(d => put(grid, () => tile(d)));
                if (archive.length && archOn() && (!src || src === 'more')) put(grid, archFolderTile);   // „Empfohlene Decks“ nur noch freigeschaltet (Deck-Archiv)
                if (!src && pubF) put(grid, () => folderTile(folders.pub || pubF));
                if (!src && starterF) { head(tr('Starterdecks')); put(grid, () => folderTile(starterF)); }
                if (src === 'own') { /* nur eigene Decks */ } else {
                // Meta-Decks stehen jetzt bei den öffentlichen Decks (pubMetaDecks); Raid-/Dungeon-Decks ohne Ordner, nach Rolle
                if (order.length) { head(tr('Turnier-Decks')); order.forEach(f => put(grid, () => folderTile(f))); }
                if (pveF) { let last = null; pveF.decks.forEach(x => { if (x.m.cls !== last) { last = x.m.cls; head(esc(tr('Raid- & Dungeon-Decks') + ' · ' + last)); } put(grid, () => tile(x.deck)); }); }
                }
            } else {
                const mk = x => x.kind === 'arch' ? archTile(x.deck) : x.kind === 'locked' ? lockedTile(x.deck) : tile(x.deck);
                const groups = flt.cat === 'fav' && !q ? [[null, view]]   // Favoriten: eine Liste in ihrer Reihenfolge
                    : [[null, view.filter(x => x.kind === 'own' && !isTourneyDeck(x.deck))],
                       [tr('Starterdecks'), view.filter(x => x.kind === 'own' && isStarterDeck(x.deck))],
                       [tr('Raid- & Dungeon-Decks'), view.filter(x => x.kind === 'own' && isPveDeck(x.deck))],
                       [tr('Turnier-Decks'), view.filter(x => x.kind === 'locked' || x.kind === 'own' && isTourneyDeck(x.deck) && !isMetaDeck(x.deck) && !isStarterDeck(x.deck))],
                       [archName(), view.filter(x => x.kind === 'arch')]];
                groups.forEach(([h, l]) => { if (!l.length) return; if (h) head(esc(h)); l.forEach(x => put(grid, () => mk(x))); });
                if (!view.length) grid.insertAdjacentHTML('beforeend', `<div class="deck-ov-none">${esc(
                    flt.cat === 'fav' && !q ? tr('Noch keine Favoriten. Im Deck-Builder markierst du ein Deck mit ☆ neben dem Namen.') : tr('Kein Deck passt zu Suche und Filter.'))}</div>`);
            }
            }
            }
        }
        ovBar(); recFit();
        // Gestaffeltes Einblenden
        // Gestaffeltes Einblenden: setzt putNow je Kachel (--i)
        grid.scrollTop = 0;
        if (opts.list && search.value) listFilter();
    };
    // Suche: in Deck-Listen (opts.list) wie bisher über die Kacheln, sonst schlau über alle Decks (ovList) – kurz entprellt
    const listFilter = () => { const q = search.value.trim().toLowerCase(); grid.querySelectorAll('.deck-tile').forEach(t => t.style.display = !q || !t.dataset.q || t.dataset.q.includes(q) ? '' : 'none'); };
    let sTimer = 0;
    search.oninput = () => { if (opts.list) { listFilter(); return; } clearTimeout(sTimer); sTimer = setTimeout(() => { if (!(folder && folders[folder] && folders[folder].meta)) folder = null; render(); }, 120); };
    render();
    // Die Box unter der Maus neigt sich ihr zu (--tx/--ty), angeklickt ploppt sie kurz auf
    grid.onpointermove = e => { const t = e.target.closest('.deck-tile'); if (!t) return; const r = t.getBoundingClientRect();
        t.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); t.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3)); };
    document.getElementById("deck-overview-close-btn").onclick = close;
    deckPreview(decks.find(d => d.id === opts.current) || null, grid.querySelector('.deck-tile.current'));   // zu Beginn: das gewählte Deck oder ein Hinweis
    modal.style.zIndex = opts.zIndex ? String(opts.zIndex) : "";                       // über anderen Vollbild-Ebenen (Roguelike)
    modal.style.display = "flex";
}
// Kleine Schaltfläche mit Deck-Box und Namen, öffnet die Übersicht zur Auswahl (Test-Match, Online-Lobby)
function deckSlotButton(btn, deck, emptyLabel) {
    btn.classList.add('deck-slot');
    btn.innerHTML = deck ? deckBoxHTML(deck, true) + `<span class="deck-slot-name">${esc(deck.name)}</span>`
        : `<span class="dbox-special mini">?</span><span class="deck-slot-name">${esc(emptyLabel || tr('Zufall'))}</span>`;
    btn.title = deck ? deck.name : (emptyLabel || tr('Zufall'));
}

// --- SIMULATIONEN ---
function getDeckFaction(deck) { if (deck.faction) return deck.faction; const hero = CARDS[deck.hero]; return (hero && hero.faction) || 'Neutral'; }
function getDeckClass(deck) { if (deck.class) return deck.class; const hero = CARDS[deck.hero]; return (hero && hero.class) || 'Neutral'; }

// Karten-Auswertung: Δ = Winrate wenn früh gezogen − Winrate wenn im Deck, aber nicht früh gezogen
function renderCardDeltaTable(list) {
    if (!list.length) return tr`<div style="color:var(--text-dim);font-size:11px;">Keine Karten mit ausreichender Stichprobe.</div>`;
    const pct = v => (v * 100).toFixed(1) + '%';
    let h = tr`<table><tr><th>Karte</th><th>Typ</th><th>Im Deck</th><th>Früh gezogen</th><th>WR gezogen</th><th>WR nicht gezogen</th><th>Δ</th></tr>`;
    for (const r of list) {
        const col = r.delta >= 0 ? '#4ade80' : '#f87171';
        const sig = Math.abs(r.delta) >= 2 * r.se ? '' : tr(' style="opacity:.6" title="Unterschied liegt im Zufallsbereich (< 2 Standardfehler)"');
        h += `<tr${sig}><td>${esc(r.name)}</td><td>${esc(r.type)}</td><td>${r.g}</td><td>${r.pg} (${pct(r.playRate)})</td><td>${pct(r.wrP)}</td><td>${pct(r.wrN)}</td><td style="color:${col};font-weight:bold;">${r.delta >= 0 ? '+' : ''}${(r.delta * 100).toFixed(1)}</td></tr>`;
    }
    return h + `</table>`;
}
function renderCardAnalysis(cardStats, totalGames) {
    const minEach = Math.max(6, Math.floor(totalGames / 150));
    const A = analyzeCardStats(cardStats, minEach);
    let html = tr`<h3 style="color:var(--gold);">Karten nach Manakosten</h3>
        <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;">Für jede Karte zählen nur Spiele, in denen sie im Deck war. Verglichen wird die Winrate der Spiele, in denen sie <b>früh gezogen</b> wurde (Starthand nach Mulligan oder eine der nächsten ${SIM_EARLY_DRAWS} Karten), mit denen, in denen nicht (Δ in Prozentpunkten). Ob man eine Karte früh zieht, entscheidet allein das Mischen – anders als „gespielt“ hängt es nicht davon ab, ob man gerade vorne liegt. So hat eine Karte auch keinen Vorteil nur dadurch, dass sie in einem starken Deck steckt. Mindestens ${minEach} Spiele je Gruppe; blasse Zeilen liegen im Zufallsbereich.</div>`;
    const keys = Object.keys(A.byCost).map(Number).sort((a, b) => a - b);
    for (const k of keys) {
        const list = A.byCost[k];
        const n = Math.min(3, Math.floor(list.length / 2) || 1);
        html += tr`<h4 style="color:var(--gold);margin:10px 0 4px;">Kosten ${k}${k === 8 ? '+' : ''} <span style="color:var(--text-dim);font-weight:normal;">(${list.length} Karten)</span></h4>`;
        html += tr`<div style="font-size:11px;color:#4ade80;">Beste</div>${renderCardDeltaTable(list.slice(0, n))}`;
        if (list.length > n) html += tr`<div style="font-size:11px;color:#f87171;margin-top:4px;">Schlechteste</div>${renderCardDeltaTable(list.slice(-n).reverse())}`;
    }
    html += tr`<h3 style="color:var(--gold);">Quests (früh gezogen)</h3>`;
    const nq = Math.min(5, Math.ceil(A.quests.length / 2));
    html += tr`<div style="font-size:11px;color:#4ade80;">Beste</div>${renderCardDeltaTable(A.quests.slice(0, nq))}`;
    if (A.quests.length > nq) html += tr`<div style="font-size:11px;color:#f87171;margin-top:4px;">Schlechteste</div>${renderCardDeltaTable(A.quests.slice(nq).reverse().slice(0, nq))}`;
    return html;
}

// Nur alle ~40 ms kurz an den Browser abgeben (statt nach jedem Spiel). MessageChannel wird im
// Hintergrund-Tab nicht wie setTimeout auf 1×/s gedrosselt.
const SIM_YIELD = { t: 0, ch: null };
function simYield() {
    const now = performance.now();
    if (now - SIM_YIELD.t < 40) return Promise.resolve();
    SIM_YIELD.t = now;
    if (!SIM_YIELD.ch) SIM_YIELD.ch = new MessageChannel();
    return new Promise(r => { SIM_YIELD.ch.port1.onmessage = () => r(); SIM_YIELD.ch.port2.postMessage(0); });
}
// Abbruch einer laufenden Simulation (Knopf „Abbrechen & auswerten“ oder Schließen): wird zwischen zwei Spielen geprüft.
// running: es läuft gerade eine Simulation (nur eine gleichzeitig)
const SIM_STOP = { req: false, running: false, quiet: false };

// Web Worker für die Simulation (js/simworker.js): je Kern eine Partie gleichzeitig, zwei Kerne bleiben für Seite
// und CPU-Gegner frei. Geht kein Worker (z. B. Chrome mit file://), spielt runSimulation wie früher im Haupt-Thread.
const SIM_POOL = { list: null, failed: false };
function simPool() {
    if (SIM_POOL.failed || typeof Worker === 'undefined') return null;
    if (SIM_POOL.list) return SIM_POOL.list;
    const ver = ((document.querySelector('script[src*="main.js"]') || {}).src || '').replace(/^[^?]*/, '');
    const n = Math.max(1, Math.min(32, (navigator.hardwareConcurrency || 4) - 2));
    try { SIM_POOL.list = Array.from({ length: n }, () => new Worker('js/simworker.js' + ver)); }
    catch (e) { console.warn('Simulation ohne Worker:', e); SIM_POOL.failed = true; return null; }
    return SIM_POOL.list;
}
function simPoolBroken() {
    SIM_POOL.failed = true;
    const list = SIM_POOL.list || []; SIM_POOL.list = null;
    list.forEach(w => { w.terminate(); if (w._rej) w._rej({ fatal: true, msg: 'beendet' }); });   // wartende Partien freigeben (kommen auf "retry")
}
// Eine Partie in einem Worker. Fehler in der Partie: { game: true } (Spiel überspringen), Ladefehler des Workers: { fatal: true }
function simInWorker(w, a, b, legacy, persona, extra) {
    return new Promise((res0, rej0) => {
        const resolve = v => { w._rej = null; res0(v); }, reject = v => { w._rej = null; rej0(v); };
        w._rej = reject;
        w.onmessage = e => e.data.error ? reject({ game: true, msg: e.data.error }) : resolve(e.data.res);
        w.onerror = ev => { ev.preventDefault(); reject({ fatal: true, msg: ev.message || 'Worker-Fehler' }); };
        w.postMessage({ a, b, lang: LANG, legacy, persona: persona || null, ...(extra || {}) });
    });
}

// Kleine Anzeige oben in der Mitte, solange die Simulation im Hintergrund läuft (Fenster zu, Spiel geht weiter).
// Klick öffnet das Simulationsfenster wieder.
function simBadge() {
    let b = document.getElementById('sim-badge');
    if (!b) {
        b = document.createElement('div'); b.id = 'sim-badge';
        b.innerHTML = '<div class="sb-row"><span class="sb-ico">🧪</span><span class="sb-text"></span></div><div class="sb-bar"><div></div></div>';
        b.onclick = () => { document.getElementById('sim-modal').style.display = 'flex'; b.style.display = 'none'; };
        document.body.appendChild(b);
    }
    return b;
}
function simBadgeUpdate(text, frac, done) {
    if (SIM_STOP.closed) return;                                                              // vom Nutzer geschlossen: keine Anzeige
    const b = simBadge();
    b.querySelector('.sb-text').textContent = text;
    b.querySelector('.sb-bar > div').style.width = `${Math.round(frac * 100)}%`;
    b.classList.toggle('done', !!done);
    b.style.display = document.getElementById('sim-modal').style.display === 'none' ? '' : 'none';
}
// Simulationsfenster in den Hintergrund schicken (Simulation läuft weiter)
function simToBackground() {
    document.getElementById('sim-modal').style.display = 'none';
    simBadge().style.display = '';
}

function simProgressUI(title) {
    const modal = document.getElementById("sim-modal");
    document.getElementById("sim-title").textContent = title; modal.style.display = "flex";
    const ui = { progress: document.getElementById("sim-progress-text"), eta: document.getElementById("sim-progress-eta"), bar: document.getElementById("sim-progress-bar"), content: document.getElementById("sim-content"), t0: performance.now() };
    ui.content.innerHTML = ""; ui.progress.textContent = tr("Initialisiere..."); ui.eta.textContent = ""; ui.bar.style.width = "0%";
    SIM_STOP.req = false; SIM_STOP.closed = false;
    const close = document.getElementById("sim-close-btn");
    let stop = document.getElementById("sim-stop-btn");
    if (!stop) {
        stop = document.createElement("button"); stop.id = "sim-stop-btn"; stop.style.marginRight = "8px";
        close.parentNode.insertBefore(stop, close);
    }
    let bg = document.getElementById("sim-bg-btn");
    if (!bg) {
        bg = document.createElement("button"); bg.id = "sim-bg-btn"; bg.style.marginRight = "8px";
        close.parentNode.insertBefore(bg, stop);
    }
    bg.textContent = tr("Im Hintergrund weiterlaufen lassen"); bg.onclick = simToBackground; bg.style.display = "";
    stop.onclick = () => { SIM_STOP.req = true; stop.disabled = true; stop.textContent = tr("Breche ab…"); };
    stop.disabled = false; stop.textContent = tr("Abbrechen & auswerten"); stop.style.display = "";
    const short = title.length > 34 ? title.slice(0, 33) + '…' : title;
    ui.done = (msg) => { stop.style.display = "none"; bg.style.display = "none"; if (!SIM_STOP.closed) simBadgeUpdate(tr`${short}: ${msg} – ansehen`, 1, true); };
    let lastBadge = 0;
    ui.step = (done, total) => {
        const ms = performance.now() - ui.t0;
        ui.bar.style.width = `${(done / total) * 100}%`;
        const rem = Math.ceil(ms / done * (total - done) / 1000);
        const left = rem > 60 ? tr`Noch ca. ${Math.floor(rem / 60)}m ${rem % 60}s` : tr`Noch ca. ${rem}s`;
        ui.eta.textContent = left;
        ui.progress.textContent = tr`Simuliere... ${done}/${total} (${(ms / 1000).toFixed(1)}s)` + (ui.mode ? ` · ${ui.mode}` : '');
        const now = performance.now();
        if (now - lastBadge > 250 || done === total) { lastBadge = now; simBadgeUpdate(`${Math.floor(100 * done / total)} % · ${left}`, done / total); }
    };
    return ui;
}

// Jedes Deck gegen jedes (beide Reihenfolgen, inkl. Spiegel). decks: Start-Decks oder Turnier-Decks
// Alle Simulations-Tests laufen über diese Funktion – nur die Paarungen wechseln.
// pairs (optional): Liste von [deckA, deckB] oder Funktionen, die bei jedem Spiel ein neues Paar liefern
// (All-Cards-Test: Zufallsdecks). Ohne pairs: jedes Deck aus decks gegen jedes.
// opts.onGame(deckA, deckB, res): nach jeder Partie (Live-Auswertung, z. B. Anzahlen-Optimierer im Deck-Builder);
// opts.legacy: CPU-Merkmale aus (AI_LEGACY, siehe simulateOneGame), z. B. ohne Zug-Vorausschau beim Anzahlen-Optimierer.
// opts.quiet: ohne Simulationsfenster und Auswertung – Fortschritt und Abbruch (SIM_STOP.req) regelt der Aufrufer.
// Erzwungene CPU-Stile (Debug-Menü „Tests“, aiPersonaForced) gelten für den ganzen Lauf, wie sie beim Start gewählt sind – außer bei
// opts.quiet (Anzahlen-Optimierer: normale CPU). Das Ergebnis trägt dann einen Hinweis (simPersonaNote), die Rückgabe persona.
// Rückgabe: false, wenn schon eine Simulation läuft
async function runSimulation(gamesPerMatchup, decks = GAME_DECKS, title = tr("CPU vs CPU – Deck-Simulation"), pairs = null, opts = {}) {
    if (SIM_STOP.running) { if (!SIM_STOP.quiet) simBadge().onclick(); showToast(tr('Es läuft schon eine Simulation.'), false, 3000); return false; }
    SIM_STOP.running = true; SIM_STOP.quiet = !!opts.quiet;
    let r;
    try { r = await runSimulationInner(gamesPerMatchup, decks, title, pairs, opts); } finally { SIM_STOP.running = false; SIM_STOP.quiet = false; }
    return r || true;   // { stopped, games, ui }
}
async function runSimulationInner(gamesPerMatchup, decks, title, pairs, opts = {}) {
    const nop = () => {};
    const ui = opts.quiet ? { step: nop, done: nop, t0: performance.now(), content: {}, progress: {}, eta: {}, bar: { style: {} } } : simProgressUI(title);
    const persona = opts.quiet ? null : aiPersonaForced();
    if (opts.quiet) SIM_STOP.req = false;
    const cardStats = {}; let firstWins = 0, secondWins = 0, totalGames = 0, timeouts = 0;
    const factionStats = {}, classStats = {}, deckStats = {};
    const matchups = pairs ? pairs.slice() : [];
    if (!pairs) for (const a of decks) for (const b of decks) matchups.push([a, b]);
    const totalPlanned = matchups.length * gamesPerMatchup;
    // Deck-Schlüssel: ID (sonst Name); gleichnamige Decks bekommen in der Tabelle „(2)“, „(3)“ …
    const deckKeys = new Map(), nameCount = {};
    const deckKey = d => {
        const id = d.id || d.name;
        if (!deckKeys.has(id)) { const n = (nameCount[d.name] = (nameCount[d.name] || 0) + 1); deckKeys.set(id, n > 1 ? `${d.name} (${n})` : d.name); }
        return deckKeys.get(id);
    };
    const bump = (o, k, won) => { const e = o[k] || (o[k] = { games: 0, wins: 0 }); e.games++; if (won) e.wins++; };
    // Abbruch (Knopf/Schließen) oder unerwarteter Fehler: Schleife verlassen und das bisher Gesammelte auswerten
    let stopReason = null;
    // In Runden: jede Runde spielt jede Paarung einmal – ein abgebrochener Test bleibt so ausgewogen.
    // Die Partien werden in dieser Reihenfolge ausgegeben; mit Workern laufen mehrere gleichzeitig.
    let k = 0; const retry = [];
    const takeJob = () => {
        if (stopReason) return null;
        if (SIM_STOP.req) { stopReason = tr('vom Nutzer abgebrochen'); return null; }
        if (retry.length) return retry.pop();
        if (k >= totalPlanned) return null;
        const m = matchups[k++ % matchups.length];
        return typeof m === 'function' ? m() : m;
    };
    const record = (deckA, deckB, res) => {
        totalGames++; if (res.timeout) timeouts++;
        if (res.winner === 1) firstWins++; else secondWins++;
        bump(factionStats, getDeckFaction(deckA), res.winner === 1); bump(factionStats, getDeckFaction(deckB), res.winner === 2);
        bump(classStats, getDeckClass(deckA), res.winner === 1); bump(classStats, getDeckClass(deckB), res.winner === 2);
        bump(deckStats, deckKey(deckA), res.winner === 1); bump(deckStats, deckKey(deckB), res.winner === 2);   // nach Deck, nicht Name: gleichnamige Decks getrennt
        recordCardStats(cardStats, deckA, 1, res); recordCardStats(cardStats, deckB, 2, res);
        ui.step(totalGames, totalPlanned);
        if (opts.onGame) try { opts.onGame(deckA, deckB, res); } catch (e) { console.error('onGame:', e); }
    };
    try {
        const pool = simPool();
        // Anzeige, wie viele Kerne rechnen – und warum nur einer (Seite als Datei geöffnet: Chrome sperrt dort Web Worker)
        const oneCore = () => {
            ui.mode = tr('1 Kern');
            if (location.protocol === 'file:') ui.content.innerHTML = ui.warn = tr`<div style="color:#fbbf24;font-size:12px;margin-bottom:8px;">⚠️ Das Spiel ist als Datei geöffnet (file://). Der Browser sperrt dort Web Worker – die Simulation rechnet nur auf einem Kern. Starte das Spiel über <b>Spiel starten.bat</b> im Spielordner, dann rechnen alle Kerne.</div>`;
        };
        if (pool) ui.mode = tr`${pool.length} Kerne`; else oneCore();
        if (pool) await Promise.all(pool.map(async w => {
            let job;
            while (!SIM_POOL.failed && (job = takeJob())) {
                let res;
                try { res = await simInWorker(w, job[0], job[1], opts.legacy, persona); }
                catch (e) {
                    if (e && e.fatal) { if (!SIM_POOL.failed) { console.warn('Simulations-Worker nicht nutzbar, weiter im Haupt-Thread:', e.msg); simPoolBroken(); oneCore(); } retry.push(job); return; }
                    console.error("Simulationsfehler:", e && e.msg || e); continue;
                }
                record(job[0], job[1], res);
            }
        }));
        // Ohne Worker (oder Worker ausgefallen): wie früher nacheinander im Haupt-Thread
        let job;
        while ((job = takeJob())) {
            let res;
            try { res = simulateOneGame(job[0], job[1], opts.legacy, persona); } catch (e) { console.error("Simulationsfehler:", e); continue; }
            record(job[0], job[1], res);
            await simYield();
        }
    } catch (e) { console.error("Simulation abgebrochen:", e); stopReason = tr`Fehler: ${e.message}`; }
    if (opts.quiet) return { stopped: !!stopReason, games: totalGames };
    ui.done(stopReason ? tr('abgebrochen') : tr('fertig'));
    const pct = (n, d) => d > 0 ? ((100 * n) / d).toFixed(1) + "%" : "–";
    const secs = ((performance.now() - ui.t0) / 1000).toFixed(1), tmo = timeouts ? tr` (${timeouts} nach Zug-/Zeitlimit gewertet)` : '';
    if (stopReason) ui.progress.textContent = tr`Abgebrochen (${stopReason}) – ${totalGames} von ${totalPlanned} Spielen (${pct(totalGames, totalPlanned)}) in ${secs}s${tmo}.`;
    else { ui.progress.textContent = tr`Fertig – ${totalGames} Spiele in ${secs}s${tmo}.`; ui.bar.style.width = "100%"; }
    ui.eta.textContent = "";
    const wrTable = (title, entries, label) => {
        let h = tr`<h3 style="color:var(--gold);">${title}</h3><table><tr><th>${label}</th><th>Spiele</th><th>Siege</th><th>Winrate</th></tr>`;
        for (const [k, s] of entries) { const color = s.wins / s.games >= 0.5 ? '#4ade80' : '#f87171'; h += `<tr><td>${esc(k)}</td><td>${s.games}</td><td>${s.wins}</td><td style="color:${color};font-weight:bold;">${pct(s.wins, s.games)}</td></tr>`; }
        return h + `</table>`;
    };
    const sorted = o => Object.entries(o).sort((a, b) => (b[1].wins / b[1].games) - (a[1].wins / a[1].games));
    let html = simPersonaNote(persona);
    html += stopReason ? tr`<div style="color:#fbbf24;font-weight:bold;margin-bottom:8px;">⚠️ Abgebrochen (${esc(stopReason)}): ${totalGames} von ${totalPlanned} Spielen gespielt (${pct(totalGames, totalPlanned)}). Die Auswertung umfasst nur diese Spiele (gespielt wird in Runden – jede Paarung einmal pro Runde).</div>` : '';
    try {
    html += `<h3 style="color:var(--gold);">${tr('Startspieler-Winchance')}</h3>`;
    html += tr`<table><tr><th>Rolle</th><th>Siege</th><th>Winrate</th></tr><tr><td>Spieler 1 (beginnt)</td><td>${firstWins}</td><td style="color:#4ade80;font-weight:bold;">${pct(firstWins, totalGames)}</td></tr><tr><td>Spieler 2</td><td>${secondWins}</td><td style="color:#f87171;font-weight:bold;">${pct(secondWins, totalGames)}</td></tr><tr><td>Gesamt</td><td>${totalGames}</td><td>–</td></tr></table>`;
    html += wrTable('Decks', sorted(deckStats), 'Deck');
    html += wrTable(tr('Fraktionen'), sorted(factionStats), tr('Fraktion'));
    html += wrTable(tr('Klassen'), sorted(classStats), tr('Klasse'));
    html += renderCardAnalysis(cardStats, totalGames);
    } catch (e) { console.error("Auswertung abgebrochen:", e); html += tr`<div style="color:#f87171;">Fehler in der Auswertung: ${esc(e.message)} – angezeigt ist der Teil bis dahin.</div>`; }
    ui.content.innerHTML = (ui.warn || '') + html;
    addLog(tr`🧪 ${title}: ${totalGames} Spiele${stopReason ? ` (abgebrochen, ${pct(totalGames, totalPlanned)})` : ''}.`, "log-turn");
    // Auswertung lokal ablegen (reports/sim/, nur mit dem lokalen Server .claude/serve.ps1)
    try {
        const tab = o => sorted(o).map(([k, v]) => ({ name: k, games: v.games, wins: v.wins, wr: +(v.wins / v.games).toFixed(4) }));
        const A = analyzeCardStats(cardStats, Math.max(6, Math.floor(totalGames / 150)));
        simSaveFile(`${simStamp()}_${title.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}.json`, {
            title, date: new Date().toISOString(), ...(persona ? { persona } : {}), games: totalGames, planned: totalPlanned, gamesPerMatchup, stopped: stopReason || null, timeouts, secs: +secs,
            firstPlayer: { wins: firstWins, wr: +(firstWins / Math.max(1, totalGames)).toFixed(4) },
            decks: tab(deckStats), factions: tab(factionStats), classes: tab(classStats), cards: { byCost: A.byCost, quests: A.quests } });
    } catch (e) { console.warn('Auswertung nicht gespeichert:', e); }
    return { stopped: !!stopReason, games: totalGames, ui, persona };
}
// Hinweis auf erzwungene CPU-Stile (Debug-Menü „Tests“): Simulationsergebnis und Deck-Rangliste sind dann nicht mit normalen Läufen vergleichbar
function simPersonaNote(p) {
    if (!p) return '';
    const n = pid => esc(p[pid] || tr('Zufällig'));
    return tr`<div style="color:#fbbf24;font-weight:bold;margin-bottom:8px;">⚠️ Erzwungener CPU-Stil – P1: ${n(1)}, P2: ${n(2)}. Nicht mit normalen Läufen vergleichbar (sonst wählt jede CPU zufällig einen zu ihrem Deck passenden Stil).</div>`;
}
// CPU-vs-CPU-Simulation und Deck-Rangliste nur mit vollständigen Decks (mind. 60 Karten ohne Held, CR-Deckbau)
const SIM_MIN_CARDS = 60;
const simDeckOk = d => !!(d && Array.isArray(d.cards) && d.cards.length >= SIM_MIN_CARDS);
// Rangliste: Schlüssel der Decks, die zu klein sind (eigene und Turnier-Listen) – bleiben trotz alter Daten unsichtbar
function drShortKeys() {
    const out = new Set();
    try { for (const d of [...loadCustomDecks().filter(d => d && CARDS[d.hero] && d.cards && !isTourneyDeck(d)), ...Object.values(drTourney())]) if (!simDeckOk(d)) { const k = drKey(d); if (k) out.add(k); } } catch (e) {}
    return out;
}
// Turnier-Decks (js/tourneydecks.js) für die Simulation: direkt aus den Listen, unabhängig von "Deine Decks"
function tourneySimDecks() {
    const shortEvent = e => e.replace(/World Championship[^,]*, [^0-9]*(\d{4})/, 'Worlds $1').replace(/DMF: ([^,]+), [^0-9]*(\d{4})/, 'DMF $1 $2').replace(/^([A-Za-z]+) Classic, [^0-9]*(\d{4})/, '$1 $2');
    return TOURNEY_DECKS.map((text, i) => {
        const th = tourneyHead(text), head = th && [null, th.label, th.player, th.event];
        const r = dbParseList(text, null), hero = CARDS[r.heroId];
        if (!hero || !r.cards.length || tourneyMissing(text).length) return null;
        const name = head ? `#${head[1]} ${head[2].trim().split(' ').slice(-1)[0]} · ${shortEvent(head[3].trim())}` : `Turnier-Deck ${i + 1}`;
        return { id: `tourney_sim_${i + 1}`, hero: hero.id, faction: hero.faction, class: hero.class, name, cards: r.cards };
    }).filter(Boolean);
}
// Alle eigenen Decks und alle spielbaren Turnier-Decks gegeneinander
async function runAllDecksSimulation(gamesPerMatchup) {
    const decks = drAllDecks(), nOwn = decks.filter(d => !String(d.id).startsWith('tourney_sim_')).length;
    const pr = {};
    const r = await runSimulation(gamesPerMatchup, decks, tr`Alle Decks (${nOwn} eigene + ${decks.length - nOwn} Turnier-Decks)`, null, { onGame: (a, b, res) => drPairAdd(pr, a, b, res) });
    if (r && r.ui) drReport(r.ui, r.stopped ? null : drFromFullRun(decks, pr, r.persona));
}

// --- DECK-RANGLISTE (Winrate CPU gegen CPU) ---
// Grundlage ist ein Lauf „Alle Decks“. Neue oder geänderte Decks spielen danach nur gegen das bestehende Feld
// (runNewDecksSimulation) statt alle gegen alle. Gespeichert in localStorage und – mit dem lokalen Server – in
// reports/sim/deckstats.json (die neuere Fassung gewinnt, Ports haben getrennte localStorage).
// decks[key] = { name, g, w, wr, n, h }: wr = Mittel der Winrates gegen n Gegner (Spiegel zählt 50 %), g/w = Spiele/Siege,
// h = Fingerabdruck der Liste (anders → Deck gilt als neu). pairs['A|B'] (A < B) = { g, w } aus Sicht von A.
const DECK_RATING_KEY = 'wow_tcg_deck_ratings';
const DR = { data: null, rev: 0, best: null, bestRev: -1, tsim: null };
// Stufen der besten Decks (Anteil der Rangliste von oben): Gold 5 %, Silber bis 12 %, Bronze bis 20 % – der Rest unmarkiert
const DR_TIERS = [['gold', .05, 'Gold'], ['silver', .12, 'Silber'], ['bronze', .2, 'Bronze']];
const DR_TOP = DR_TIERS[DR_TIERS.length - 1][1];
function drLoad() {
    if (!DR.data) { try { DR.data = JSON.parse(localStorage.getItem(DECK_RATING_KEY) || 'null'); } catch (e) {} }
    if (!DR.data || !DR.data.decks) DR.data = { v: 1, decks: {}, pairs: {} };
    if (!DR.data.pairs) DR.data.pairs = {};
    return DR.data;
}
function drStore(toFile) {
    DR.rev++;
    try { localStorage.setItem(DECK_RATING_KEY, JSON.stringify(DR.data)); } catch (e) { console.warn('Deck-Rangliste nicht gespeichert:', e); }
    if (toFile) simSaveFile('deckstats.json', DR.data);
}
// Beim Start: Datei vom lokalen Server übernehmen, wenn sie neuer ist
function drSyncFromFile() {
    if (!/^https?:$/.test(location.protocol)) return Promise.resolve();
    return fetch('reports/sim/deckstats.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(f => {
        if (!f || !f.decks) return;
        const cur = drLoad();
        if (Object.keys(cur.decks).length && (cur.updated || '') >= (f.updated || '')) return;
        DR.data = f; drLoad(); drStore(false);
        if (typeof MM !== 'undefined' && MM.el && typeof mmFillProps === 'function') try { mmFillProps(); } catch (e) {}
    }).catch(() => {});
}
// Meta-Rangliste: eigenes Feld (nur Meta-Decks gegeneinander: runMetaSimulation oder bin/metasim.js), Format wie
// deckstats.json mit Schlüsseln M:<key>. localStorage und reports/sim/metastats.json (die neuere Fassung gewinnt).
const META_RATING_KEY = 'wow_tcg_meta_ratings', MDR = { data: null };
const metaDrKey = d => 'M:' + String(d.id).replace(/^custom_meta_/, '');
function mdrLoad() {
    if (!MDR.data) try { MDR.data = JSON.parse(localStorage.getItem(META_RATING_KEY) || 'null'); } catch (e) {}
    return MDR.data && MDR.data.decks ? MDR.data : null;
}
function mdrStore(data) { MDR.data = data; try { localStorage.setItem(META_RATING_KEY, JSON.stringify(data)); } catch (e) { console.warn('Meta-Rangliste nicht gespeichert:', e); } }
function mdrSyncFromFile() {
    if (!/^https?:$/.test(location.protocol)) return Promise.resolve();
    return fetch('reports/sim/metastats.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(f => {
        if (!f || !f.decks) return;
        const cur = mdrLoad(); if (cur && (cur.updated || '') >= (f.updated || '')) return;
        mdrStore(f);
    }).catch(() => {});
}
// Fingerabdruck einer Liste: Held + sortierte Karten
function drHash(d) {
    const s = d.hero + ':' + d.cards.map(String).sort().join(',');
    let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
}
function drTourney() {
    if (!DR.tsim) { DR.tsim = {}; try { tourneySimDecks().forEach(d => DR.tsim[+d.id.replace('tourney_sim_', '')] = d); } catch (e) {} }
    return DR.tsim;
}
// Schlüssel: Turnier-Decks (übernommen custom_tourney_N oder Simulation tourney_sim_N) über den Simulationsnamen, eigene über die ID
function drKey(d) {
    const id = String(d.id || ''), m = id.match(/^(?:custom_tourney|tourney_sim)_(\d+)$/);
    if (m) { const t = drTourney()[+m[1]]; return t ? 'T:' + t.name : null; }
    return id ? 'O:' + id : null;
}
// Eintrag eines Decks, wenn er zu dessen aktueller Liste passt (sonst null). Alte Einträge nur mit Namen ('N:', aus den
// ersten Screenshots) gehen beim ersten Treffer auf die Deck-ID über; ein Eintrag ohne Fingerabdruck übernimmt den aktuellen.
function drEntry(d, data = drLoad()) {
    if (!d || !d.cards || !CARDS[d.hero]) return null;
    const k = drKey(d); if (!k) return null;
    let e = data.decks[k];
    const nk = !e && k.startsWith('O:') && Object.keys(data.decks).find(x => x.startsWith('N:') && x.slice(2).replace(/\s+/g, ' ') === d.name.replace(/\s+/g, ' '));
    if (nk) { e = data.decks[k] = data.decks[nk]; delete data.decks[nk]; DR.rev++; }
    if (!e) return null;
    const ref = k.startsWith('T:') ? drTourney()[+String(d.id).replace(/\D+/g, '')] : d;   // Turnier: die Original-Liste zählt
    if (!e.h) { e.h = drHash(ref); DR.rev++; }
    return e.h === drHash(d) ? e : null;
}
// Die besten eigenen Decks (oberste DR_TOP der eigenen Decks in der Rangliste; Turnier-Decks 'T:' bekommen keine Sterne): Schlüssel → Platz
function drBest() {
    const data = drLoad();
    if (DR.bestRev !== DR.rev || !DR.best) {
        const short = drShortKeys(), list = Object.entries(data.decks).filter(([k]) => !short.has(k) && !k.startsWith('T:')).sort((a, b) => b[1].wr - a[1].wr);
        const tierOf = i => DR_TIERS.find(t => i < Math.ceil(list.length * t[1]));
        DR.best = new Map(list.slice(0, Math.ceil(list.length * DR_TOP)).map(([k], i) => [k, { rank: i + 1, tier: tierOf(i) }])); DR.bestRev = DR.rev;
    }
    return DR.best;
}
// Für die Deck-Box: { rank, wr } bei einem Top-Deck, sonst null
function deckTopInfo(d) {
    try { if (!simDeckOk(d)) return null; const e = drEntry(d); if (!e) return null; const r = drBest().get(drKey(d)); return r ? { rank: r.rank, tier: r.tier[0], wr: e.wr } : null; } catch (err) { return null; }
}
// Alle Decks des Felds: eigene (ohne übernommene Turnier-Decks) und alle spielbaren Turnier-Listen.
// Doppelte IDs (gleiche ID, andere Liste – kommt in alten Deck-Listen vor) nur einmal, sonst wäre das Deck jedes Mal „neu“.
function drAllDecks() {
    const own = loadCustomDecks().filter(d => d && CARDS[d.hero] && d.cards && d.cards.length && !isTourneyDeck(d) && !CU.inDeck(d));   // angepasste Karten: nicht in der Rangliste
    const seen = new Set();
    return [...own, ...tourneySimDecks()].filter(simDeckOk).filter(d => { const k = drKey(d) || d.id; if (seen.has(k)) return false; seen.add(k); return true; });
}
const drPairKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
function drPairGet(pairs, a, b) { const p = pairs[drPairKey(a, b)]; return p && (a < b ? p : { g: p.g, w: p.g - p.w }); }
function drPairAdd(pr, deckA, deckB, res, keyOf = drKey) {
    const a = keyOf(deckA), b = keyOf(deckB); if (!a || !b || a === b) return;   // Spiegel zählt fest 50 %
    const p = pr[drPairKey(a, b)] || (pr[drPairKey(a, b)] = { g: 0, w: 0 });
    p.g++; if ((res.winner === 1) === (a < b)) p.w++;
}
// Voller Lauf: Rangliste neu
// Rangliste aus den Paarungen eines vollen Laufs: wr = Mittel der Winrates gegen jedes Deck (Spiegel 50 %)
function drRanked(decks, pr, keyOf = drKey) {
    const keys = [...new Set(decks.map(keyOf).filter(Boolean))], out = {};
    for (const k of keys) {
        let s = 0, n = 0, g = 0, w = 0;
        for (const o of keys) { if (o === k) continue; const p = drPairGet(pr, k, o); if (!p || !p.g) continue; s += p.w / p.g; n++; g += p.g; w += p.w; }
        const d = decks.find(x => keyOf(x) === k);
        if (n) out[k] = { name: d.name, g, w, wr: +((s + .5) / (n + 1)).toFixed(5), n: n + 1, h: drHash(d) };
    }
    return out;
}
function drFromFullRun(decks, pr, persona) {
    const keys = [...new Set(decks.map(drKey).filter(Boolean))], out = drRanked(decks, pr);
    DR.data = { v: 1, field: keys.length, updated: new Date().toISOString(), source: tr('Alle Decks'), ...(persona ? { persona } : {}), decks: out, pairs: pr };
    drStore(true);
    return { full: true, keys };
}
// Eintrag samt Paarungen herausnehmen; die Winrate der Gegner ohne ihn neu mitteln (ohne Paarungsdaten: geschätzt aus seiner Gesamt-Winrate)
function drRemove(data, k) {
    const e = data.decks[k]; if (!e) return;
    delete data.decks[k];
    for (const [o, x] of Object.entries(data.decks)) {
        const p = drPairGet(data.pairs, o, k), r = p && p.g ? p.w / p.g : 1 - e.wr;
        if (x.n > 1) { x.wr = +((x.wr * x.n - r) / (x.n - 1)).toFixed(5); x.n--; }
        if (p) { x.g -= p.g; x.w -= p.w; }
        delete data.pairs[drPairKey(o, k)];
    }
}
// Neue/geänderte Decks spielen gegen alle eingeordneten (und untereinander), je Gegner gamesPerOpp Spiele (beide Reihenfolgen).
async function runNewDecksSimulation(gamesPerOpp) {
    const all = drAllDecks(), data = drLoad();
    if (!Object.keys(data.decks).length) { showToast(tr('Noch keine Rangliste – zuerst einmal „Alle Decks“ simulieren.'), false, 4000); return; }
    const fresh = all.filter(d => !drEntry(d, data)), field = all.filter(d => drEntry(d, data));
    if (!fresh.length) { showToast(tr('Alle Decks sind schon eingeordnet.'), false, 3000); return; }
    const pairs = [];
    fresh.forEach((d, i) => {
        for (const o of field) pairs.push([d, o], [o, d]);
        for (const o of fresh.slice(i + 1)) pairs.push([d, o], [o, d]);
    });
    const pr = {};
    const r = await runSimulation(Math.max(1, Math.ceil(gamesPerOpp / 2)), [], tr`Neue Decks einordnen (${fresh.length} neu, ${field.length} im Feld)`, pairs,
        { onGame: (a, b, res) => drPairAdd(pr, a, b, res) });
    if (!r || !r.ui) return;
    if (r.stopped) { drReport(r.ui, null); return; }
    // Alte Fassungen geänderter Decks heraus. Einträge fehlender Decks bleiben: auf einem anderen Port (eigener localStorage)
    // fehlen sonst alle eigenen Decks – ein gelöschtes Deck verschiebt die übrigen nur um ~1/n seiner Paarung.
    for (const d of fresh) drRemove(data, drKey(d));
    const fieldKeys = field.map(drKey), freshKeys = fresh.map(drKey);
    for (const d of fresh) {
        const k = drKey(d); let s = 0, n = 0, g = 0, w = 0;
        for (const o of [...fieldKeys, ...freshKeys]) { if (o === k) continue; const p = drPairGet(pr, k, o); if (!p || !p.g) continue; s += p.w / p.g; n++; g += p.g; w += p.w; }
        data.decks[k] = { name: d.name, g, w, wr: +((s + .5) / (n + 1)).toFixed(5), n: n + 1, h: drHash(d), added: new Date().toISOString() };
    }
    for (const o of fieldKeys) {
        const x = data.decks[o]; if (!x) continue;
        for (const k of freshKeys) { const p = drPairGet(pr, o, k); if (!p || !p.g) continue; x.wr = +((x.wr * x.n + p.w / p.g) / (x.n + 1)).toFixed(5); x.n++; x.g += p.g; x.w += p.w; }
    }
    Object.assign(data.pairs, pr);
    if (r.persona) data.persona = r.persona;                                                  // Rangliste mit erzwungenem CPU-Stil: Hinweis bleibt bis zum nächsten vollen Lauf
    data.field = Object.keys(data.decks).length; data.updated = new Date().toISOString();
    drStore(true);
    drReport(r.ui, { keys: freshKeys });
}
// Rangliste unter die Auswertung des Laufs (neue Decks hervorgehoben)
function drReport(ui, res) {
    if (!res) { ui.content.insertAdjacentHTML('afterbegin', tr`<div style="color:#fbbf24;margin-bottom:8px;">Deck-Rangliste nicht geändert (Lauf abgebrochen).</div>`); return; }
    const short = drShortKeys(), data = drLoad(), list = Object.entries(data.decks).filter(([k]) => !short.has(k)).sort((a, b) => b[1].wr - a[1].wr), best = drBest(), hi = new Set(res.full ? [] : res.keys);
    const meta = mdrLoad(), mlist = meta ? Object.entries(meta.decks).sort((a, b) => b[1].wr - a[1].wr) : [];
    let h = '<div class="dr-main-head">' + simPersonaNote(data.persona) + tr`<h3 style="color:var(--gold);">Deck-Rangliste (gegen alle ${list.length} Decks)</h3><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;">Winrate = Mittel der Winrates gegen jedes Deck. ★ Gold = Top ${Math.round(DR_TIERS[0][1] * 100)} %, Silber bis ${Math.round(DR_TIERS[1][1] * 100)} %, Bronze bis ${Math.round(DR_TIERS[2][1] * 100)} % – in den Deck-Boxen markiert. Gespeichert in reports/sim/deckstats.json.</div></div>`;
    // Filter nur für die Anzeige: Zeilen ein-/ausblenden, Plätze und Daten bleiben wie sie sind
    const nT = list.filter(([k]) => k.startsWith('T:')).length, fb = (f, l) => `<button type="button" data-f="${f}" style="padding:2px 10px;margin-right:4px;border-radius:4px;border:1px solid var(--gold);background:${f === 'all' ? 'var(--gold)' : 'transparent'};color:${f === 'all' ? '#000' : 'var(--gold)'};cursor:pointer;font-size:12px;">${esc(l)}</button>`;
    h += `<div class="dr-filter" style="margin-bottom:6px;font-size:12px;">${fb('all', tr`Alle (${list.length})`)}${fb('own', tr`Eigene Decks (${list.length - nT})`)}${fb('t', tr`Turnier-Decks (${nT})`)}${mlist.length ? fb('meta', tr`Meta-Decks (${mlist.length})`) : ''}<span style="color:var(--text-dim);margin-left:6px;">${esc(tr('★ nur für eigene Decks'))}</span></div>`;
    h += tr`<table class="dr-main"><tr><th>#</th><th>Deck</th><th>Spiele</th><th>Siege</th><th>Winrate</th></tr>`;
    list.forEach(([k, e], i) => {
        const col = e.wr >= .5 ? '#4ade80' : '#f87171';
        h += `<tr data-kind="${k.startsWith('T:') ? 't' : 'own'}"${hi.has(k) ? ' style="background:rgba(250,204,21,.13)"' : ''}><td>${i + 1}</td><td>${best.has(k) ? `<span style="color:${{ gold: '#facc15', silver: '#d4d8de', bronze: '#d08a4a' }[best.get(k).tier[0]]}">★</span> ` : ''}${esc(e.name)}${hi.has(k) ? tr` <b style="color:#facc15">neu</b>` : ''}</td><td>${e.g}</td><td>${e.w}</td><td style="color:${col};font-weight:bold;">${(e.wr * 100).toFixed(1)}%</td></tr>`;
    });
    h += '</table>';
    // Meta-Decks: eigenes Feld (spielen nur gegeneinander) – eigene Tabelle statt Zeilen in der Rangliste oben
    if (mlist.length) {
        const md = meta.updated ? new Date(meta.updated).toLocaleString() : '?';
        h += `<div class="dr-meta" style="display:none">` + simPersonaNote(meta.persona) + tr`<h3 style="color:var(--gold);">Meta-Decks (gegeneinander, ${mlist.length} Decks)</h3><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;">Eigenes Feld: die Meta-Decks spielen nur gegeneinander, Winrate = Mittel der Winrates gegen jedes Meta-Deck. Stand: ${md}${meta.games ? ' · ' + tr`${meta.games} Spiele` : ''}. Gespeichert in reports/sim/metastats.json.</div>`;
        h += tr`<table><tr><th>#</th><th>Deck</th><th>Spiele</th><th>Siege</th><th>Winrate</th></tr>`;
        mlist.forEach(([k, e], i) => h += `<tr><td>${i + 1}</td><td>${esc(e.name)}</td><td>${e.g}</td><td>${e.w}</td><td style="color:${e.wr >= .5 ? '#4ade80' : '#f87171'};font-weight:bold;">${(e.wr * 100).toFixed(1)}%</td></tr>`);
        h += '</table></div>';
    }
    ui.content.insertAdjacentHTML('afterbegin', '<div class="dr-rank">' + h + '</div>');
    const box = ui.content.querySelector('.dr-rank'); if (!box) return;
    const show = (el, on) => { if (el) el.style.display = on ? '' : 'none'; };
    const pick = b => {
        const f = b.dataset.f;
        box.querySelectorAll('.dr-filter button').forEach(x => { const on = x === b; x.style.background = on ? 'var(--gold)' : 'transparent'; x.style.color = on ? '#000' : 'var(--gold)'; });
        show(box.querySelector('.dr-main-head'), f !== 'meta'); show(box.querySelector('table.dr-main'), f !== 'meta'); show(box.querySelector('.dr-meta'), f === 'meta');
        box.querySelectorAll('tr[data-kind]').forEach(r => r.style.display = f === 'all' || r.dataset.kind === f ? '' : 'none');
    };
    box.querySelectorAll('.dr-filter button').forEach(b => b.onclick = () => pick(b));
    const mb = (res.meta || !list.length) && box.querySelector('.dr-filter button[data-f="meta"]'); if (mb) pick(mb);   // nach einem Meta-Lauf / ohne Rangliste: gleich die Meta-Decks
}
// Debug-Menü „Deck-Rangliste ansehen“: aktuellen Stand im Simulationsfenster zeigen (vorher neuere Datei übernehmen)
function showDeckRanking() {
    if (SIM_STOP.running) { openDecisionModal(tr('Deck-Rangliste'), esc(tr('Gerade läuft eine Simulation – die Rangliste steht danach in ihrem Fenster.')), [{ label: tr('OK'), action: () => {} }]); return; }
    Promise.all([drSyncFromFile(), mdrSyncFromFile()]).then(() => {
        const data = drLoad(), n = Object.keys(data.decks).length + (mdrLoad() ? 1 : 0);
        document.getElementById('sim-title').textContent = tr('Deck-Rangliste');
        document.getElementById('sim-modal').style.display = 'flex';
        for (const id of ['sim-stop-btn', 'sim-bg-btn']) { const b = document.getElementById(id); if (b) b.style.display = 'none'; }
        const d = data.updated ? new Date(data.updated) : null;
        document.getElementById('sim-progress-text').textContent = d ? tr`Stand: ${d.toLocaleString()}` + (data.source ? ` · ${data.source}` : '') : '';
        document.getElementById('sim-progress-eta').textContent = '';
        document.getElementById('sim-progress-bar').style.width = '100%';
        const content = document.getElementById('sim-content');
        content.innerHTML = n ? '' : `<div style="color:var(--text-dim);">${esc(tr('Noch keine Rangliste – zuerst „Alle Decks“ simulieren.'))}</div>`;
        if (n) drReport({ content }, { keys: [] });
    });
}
// Lokale Dateien (reports/sim/) über den Spiel-Server .claude/serve.ps1 – anderswo (Cloudflare, file://) still ohne
function simSaveFile(name, obj) {
    if (!/^https?:$/.test(location.protocol) || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return Promise.resolve(false);
    return fetch('__save/' + name, { method: 'POST', body: JSON.stringify(obj, null, 1) }).then(r => r.ok, () => false);
}
function simStamp() { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; }
if (typeof window !== 'undefined' && typeof fetch === 'function') setTimeout(drSyncFromFile, 0);
async function runTourneySimulation(gamesPerMatchup) {
    const decks = tourneySimDecks().filter(simDeckOk);
    await runSimulation(gamesPerMatchup, decks, tr`Turnierdeck-Simulation (${decks.length} Decks)`);
}

// Meta-Deck-Simulation: alle Meta-Decks (META_DECKS, ohne Raid-/Dungeon-Decks) gegeneinander, wie die Turnierdeck-Simulation.
// Name mit Klasse („Death Knight: Mill“ – Archetyp-Namen wiederholen sich je Klasse). Dasselbe in Node mit Detail-Log je
// Partie: bin/metasim.js. Ergebnis: eigene Rangliste (mdr…, „Deck-Rangliste ansehen“ → Meta-Decks), nur bei vollem Lauf.
function metaSimDecks() { return typeof META_DECKS === 'undefined' ? [] : META_DECKS.map(m => { const d = metaDeckBuild(m); return d && { ...d, name: `${d.class}: ${d.name}` }; }).filter(d => d && simDeckOk(d)); }
async function runMetaSimulation(gamesPerMatchup) {
    const decks = metaSimDecks(), pr = {}, title = tr`Meta-Deck-Simulation (${decks.length} Decks)`;
    const r = await runSimulation(gamesPerMatchup, decks, title, null, { onGame: (a, b, res) => drPairAdd(pr, a, b, res, metaDrKey) });
    if (!r || !r.ui) return;
    if (r.stopped) { r.ui.content.insertAdjacentHTML('afterbegin', tr`<div style="color:#fbbf24;margin-bottom:8px;">Meta-Rangliste nicht geändert (Lauf abgebrochen).</div>`); return; }
    const data = { v: 1, field: decks.length, updated: new Date().toISOString(), source: title, ...(r.persona ? { persona: r.persona } : {}), games: r.games, decks: drRanked(decks, pr, metaDrKey), pairs: pr };
    mdrStore(data); simSaveFile('metastats.json', data);
    drReport(r.ui, { keys: [], meta: true });
}

// Combo-CPU-Test (Debug-Menü): neue gegen alte CPU (aiOld 'combo') im selben Deck, beide als starke CPU (searchBestAction) wie im Spiel.
// Testdecks: alle eigenen, Turnier- und Meta-Decks mit Combo-Profil (aiComboProfile), dazu bis zu 6 andere Decks als Kontrolle (dürfen
// nicht schlechter werden). Je Deck n Partien, der Sitz der neuen CPU wechselt. Wie bin/metasim.js --search --ab mirror (docs/testen.md).
function comboTestDecks() {
    const all = [], seen = new Set();
    for (const d of [...drAllDecks(), ...metaSimDecks()]) { const k = d.hero + ':' + d.cards.slice().sort((a, b) => a - b).join(','); if (!seen.has(k)) { seen.add(k); all.push(d); } }
    const combo = all.filter(d => aiComboProfile(d.hero, d.cards));
    const ctrl = all.filter(d => !combo.includes(d)).sort(() => Math.random() - 0.5).slice(0, 6);
    return { combo, ctrl };
}
// Ergebnis (auch Zwischenstand alle COMBO_TEST_SAVE Partien, damit ein geschlossenes Fenster nichts verliert): localStorage und über den
// lokalen Server reports/sim/combotest.json. Ein erneuter Klick auf den Knopf bietet "Letztes Ergebnis ansehen" an (comboTestShow).
const COMBO_TEST_KEY = 'wowtcg_combotest', COMBO_TEST_SAVE = 5;
function comboTestLoad() { try { return JSON.parse(localStorage.getItem(COMBO_TEST_KEY) || 'null'); } catch (e) { return null; } }
function comboTestSave(data) { try { localStorage.setItem(COMBO_TEST_KEY, JSON.stringify(data)); } catch (e) { /* voll: Datei reicht */ } simSaveFile('combotest.json', data); }
// Tabelle aus gespeicherten Zeilen [{ name, ctl, g, w }]
function comboTestHtml(data) {
    const pct = (w, g) => g ? Math.round(100 * w / g) + ' %' : '–', pm = (w, g) => g ? ' ± ' + Math.round(196 * Math.sqrt(Math.max(w * (g - w), g / 4) / g) / g) : '';
    const rows = list => list.map(e => { const c = e.g && e.w / e.g > 0.5 ? '#4ade80' : e.g && e.w / e.g < 0.5 ? '#f87171' : ''; return `<tr><td>${esc(e.name)}</td><td>${e.g}</td><td>${e.w}</td><td style="color:${c};font-weight:bold;">${pct(e.w, e.g)}${pm(e.w, e.g)}</td></tr>`; }).join('');
    const head = t => `<h3 style="color:var(--gold);">${t}</h3><table><tr><th>${tr('Deck')}</th><th>${tr('Partien')}</th><th>${tr('Siege neue CPU')}</th><th>${tr('Quote')}</th></tr>`;
    const total = list => { const s = list.reduce((o, e) => ({ g: o.g + e.g, w: o.w + e.w }), { g: 0, w: 0 }); return `<tr style="border-top:2px solid var(--border);"><td><b>${tr('Gesamt')}</b></td><td>${s.g}</td><td>${s.w}</td><td><b>${pct(s.w, s.g)}${pm(s.w, s.g)}</b></td></tr></table>`; };
    const combo = data.rows.filter(e => !e.ctl), ctrl = data.rows.filter(e => e.ctl);
    return `<div style="font-size:12px;color:var(--text-dim);margin-bottom:8px;">${tr('Gleiches Deck auf beiden Seiten: eine Seite neue CPU (mit Combo-Erkennung), die andere die alte. Über 50 % = die neue CPU gewinnt öfter. Beide spielen als starke CPU wie im Spiel (eine Partie dauert etwa eine Minute je Kern).')}</div>`
        + head(tr('Combo-Decks')) + rows(combo) + total(combo)
        + (ctrl.length ? head(tr('Kontrolle: normale Decks (sollen nicht schlechter werden)')) + rows(ctrl) + total(ctrl) : '');
}
// Gespeichertes Ergebnis im Simulationsfenster zeigen (ohne Abbrechen-/Hintergrund-Knöpfe)
function comboTestShow(data) {
    const modal = document.getElementById('sim-modal');
    document.getElementById('sim-title').textContent = tr('Combo-CPU-Test: neue gegen alte CPU');
    document.getElementById('sim-progress-bar').style.width = `${Math.round(100 * data.done / Math.max(1, data.planned))}%`;
    document.getElementById('sim-progress-eta').textContent = '';
    const when = new Date(data.date).toLocaleString(LANG === 'de' ? 'de-DE' : 'en-GB');
    document.getElementById('sim-progress-text').textContent = data.done < data.planned ? tr`Stand ${when}: ${data.done} von ${data.planned} Spielen (nicht fertig gespielt).` : tr`Stand ${when}: ${data.done} Spiele.`;
    document.getElementById('sim-content').innerHTML = comboTestHtml(data);
    ['sim-stop-btn', 'sim-bg-btn'].forEach(id => { const b = document.getElementById(id); if (b) b.style.display = 'none'; });
    modal.style.display = 'flex';
}
async function runComboCpuTest(n) {
    if (SIM_STOP.running) { simBadge().onclick(); showToast(tr('Es läuft schon eine Simulation.'), false, 3000); return; }
    const { combo, ctrl } = comboTestDecks();
    if (!combo.length) { showToast(tr('Kein Deck mit Combo-Profil gefunden.'), false, 3000); return; }
    SIM_STOP.running = true;
    try {
        const ui = simProgressUI(tr('Combo-CPU-Test: neue gegen alte CPU'));
        const jobs = []; for (let i = 0; i < n; i++) for (const d of [...combo, ...ctrl]) jobs.push({ d, seat: i % 2 ? 2 : 1 });
        const st = new Map([...combo, ...ctrl].map(d => [d, { name: d.name, ctl: ctrl.includes(d), g: 0, w: 0 }]));
        let done = 0, k = 0, stop = null;
        const take = () => { if (stop) return null; if (SIM_STOP.req) { stop = tr('vom Nutzer abgebrochen'); return null; } return k < jobs.length ? jobs[k++] : null; };
        const seats = j => ({ [j.seat === 1 ? 2 : 1]: { combo: true } });   // der andere Sitz spielt mit der alten CPU
        const data = () => ({ v: 1, date: new Date().toISOString(), perDeck: n, done, planned: jobs.length, stopped: stop || null, rows: [...st.values()] });
        const render = () => { ui.content.innerHTML = (ui.warn || '') + comboTestHtml(data()); };
        const record = (j, res) => { const e = st.get(j.d); e.g++; if (res.winner === j.seat) e.w++; done++; ui.step(done, jobs.length); render(); if (done % COMBO_TEST_SAVE === 0) comboTestSave(data()); };
        render();
        const pool = simPool();
        if (pool) ui.mode = tr`${pool.length} Kerne`;
        if (pool) await Promise.all(pool.map(async w => {
            let j;
            while (!SIM_POOL.failed && (j = take())) {
                try { record(j, await simInWorker(w, j.d, j.d, null, null, { seats: seats(j), search: true })); }
                catch (e) { if (e && e.fatal) { if (!SIM_POOL.failed) simPoolBroken(); k--; return; } console.error('Combo-CPU-Test:', e && e.msg || e); }
            }
        }));
        let j;
        while ((j = take())) {
            try { record(j, simulateOneGameSeats(j.d, j.d, seats(j), true)); } catch (e) { console.error('Combo-CPU-Test:', e); }
            await simYield();
        }
        if (done) comboTestSave(data());
        ui.done(stop ? tr('abgebrochen') : tr('fertig'));
        ui.progress.textContent = stop ? tr`Abgebrochen (${stop}) – ${done} von ${jobs.length} Spielen.` : tr`Fertig – ${done} Spiele in ${((performance.now() - ui.t0) / 1000).toFixed(1)}s.`;
        ui.eta.textContent = '';
    } finally { SIM_STOP.running = false; }
}

// All-Cards-Test: jedes Spiel zwei zufällige Helden mit Zufallsdecks aus allen für sie legalen Karten
async function runSimulationAllCards(numGames) {
    const heroes = Object.values(CARDS).filter(c => c.type === 'Hero').map(c => c.id);
    const rnd = () => randomLegalDeck(heroes[Math.floor(Math.random() * heroes.length)]);
    await runSimulation(numGames, [], "All-Cards-Test", [() => [rnd(), rnd()]]);
}

// --- TEST-SETUPS ---
// Extremes Late-Game: viele Ressourcen, Handkarten, Ausrüstung, laufende Fähigkeiten, Allies, Totems, Friedhof
function loadQuickTest() {
    UNDO.stack = [];
    const a = GAME_DECKS.find(d => d.id === 'alliance_paladin'), b = GAME_DECKS.find(d => d.id === 'horde_shaman');
    G = buildLateGameState(a, b);
    G.real = true; G.humans = [1];
    UI.reset();
    addLog(tr("⚡ Late-Game-Test geladen: viele Ressourcen, Handkarten, Ausrüstung, Fähigkeiten, Allies und Friedhofskarten."), "log-turn");
    render();
}

// Tod-Test (Debug): Tod-Animation je nach Wucht (deathAnim, ui.js) ausprobieren. Gegner hat textlose Allies mit 1–6 Leben,
// auf der Hand Direktschaden 1–6 (je Schadensart andere Farbe) und Vanquish (zerstören ohne Schaden), eigene kampfbereite
// Allies (3 und 8 ATK) für Kampf-Kills. Der gegnerische Held steht 3 Schaden vor dem Tod. Erneut klicken = Szene neu.
function loadDeathTest() {
    loadQuickTest();
    const p = G.p1, o = G.p2;
    const free = c => { c.allowedClasses = null; c.allowedFactions = null; c.heroReq = null; c.talentReq = null; c.talentSpec = null; c.raceReq = null; return c; };
    const ally = (id, pid) => Object.assign(makeCardInst(id, false, pid), { joinedTurn: 0 });
    p.resources = Array.from({ length: 150 }, () => ({ card: makeCardInst(192, false, 1), faceUp: false, exhausted: false }));
    p.hand = [33, 52, 56, 113, 31, 7101, 7101, 171].filter(id => CARDS[id]).map(id => free(makeCardInst(id, false, 1)));   // 1 … 6 Schaden, Vanquish
    p.allies = [192, 13122].filter(id => CARDS[id]).map(id => ally(id, 1));                                            // 3/3 und 8/6 zum Angreifen
    for (const pl of [p, o]) { pl.hero.armors = []; pl.hero.weapons = []; pl.ongoing = []; }                       // übersichtlich, nichts verhindert Schaden
    o.allies = [14140, 228, 192, 2167, 1193, 175].filter(id => CARDS[id]).map(id => ally(id, 2));                        // 1 … 6 Leben
    o.hand = Array.from({ length: 10 }, () => makeCardInst(192, false, 2));
    p.hero.damage = 0; o.hero.damage = Math.max(0, hpOf(G, o.hero) - 3); G.placedResource = true;
    addLog(tr('💀 Tod-Test: Gegner-Allies mit 1–6 Leben, Schaden 1–6 auf der Hand, Vanquish und zwei Angreifer. Je mehr Schaden und Overkill, desto heftiger die Zerstörung – ab Wucht 6 explodiert die Karte. Der gegnerische Held hat noch 3 Leben.'), "log-turn");
    render();
}
// Effekt-Test (Debug): Zauber-Effekte und Sounds ausprobieren. Auf der Hand je Effekt-Art (spellfx.js SPX_T) eine Karte,
// dazu Mehrfach-Treffer: Orlund im Spiel + Abwurf-Karten (je Abwurf ein Geschoss) und verteilter Schaden. Kartenbeschränkungen
// (Klasse, Fraktion, Held) sind hier aufgehoben, Ressourcen reichlich, gegnerische Allies als Ziele.
function loadFxTest() {
    loadQuickTest();
    const p = G.p1, o = G.p2;
    const free = c => { c.allowedClasses = null; c.allowedFactions = null; c.heroReq = null; c.talentReq = null; c.talentSpec = null; c.raceReq = null; return c; };
    const byName = n => Object.values(CARDS).find(c => c.name === n && c.type === 'Ability' && !c.isToken);
    p.resources = Array.from({ length: 150 }, () => ({ card: makeCardInst(192, false, 1), faceUp: false, exhausted: false }));   // reicht für alle Karten (neu laden = wieder voll)
    p.hand = [];
    const seen = new Set();
    if (typeof SPELL_NAME !== 'undefined') for (const [name, line] of Object.entries(SPELL_NAME)) {
        const t = String(line).split(/[ .]/)[0], c = byName(name);
        if (!c || seen.has(t) || c.xCost || c.attach || /can't play|can't attack|skip|end your turn|loses? the game/i.test(c.text || '')) continue;   // nichts, was die Szene sperrt (Ice Block)
        const inst = free(makeCardInst(c.id, false, 1));
        if (canPlayCard(G, 1, inst)) continue;                                            // braucht etwas (Bear Form …): nächste Karte dieser Art
        seen.add(t); p.hand.push(inst);
    }
    [12077, 11068, 2059].forEach(id => CARDS[id] && p.hand.push(free(makeCardInst(id, false, 1))));   // verteilter Schaden, Abwurf (Orlund), Pact of Shadow
    if (CARDS[10113]) p.allies.push(Object.assign(makeCardInst(10113, false, 1), { joinedTurn: 1 }));   // Orlund: 3 Schatten je Abwurf des Gegners
    // Gegnerseite leer räumen: keine Rüstung (verhindert Schaden), keine Totems/Dauereffekte (leiten Ziele um) – nur Allies ohne Text
    o.hero.armors = []; o.hero.weapons = []; o.ongoing = []; o.allies = [];
    const filler = Object.values(CARDS).filter(c => c.type === 'Ally' && !c.text && !c.isToken && (c.hp || 0) >= 4).slice(0, 5);
    filler.forEach(c => o.allies.push(Object.assign(makeCardInst(c.id, false, 2), { joinedTurn: 1 })));
    o.hand = Array.from({ length: 10 }, () => makeCardInst(192, false, 2));
    o.hero.damage = 0; p.hero.damage = 0; G.placedResource = true;
    addLog(tr`✨ Effekt-Test: ${p.hand.length} Karten mit verschiedenen Zauber-Effekten. Mehrfach-Treffer: Abwurf-Karten (Orlund) und verteilter Schaden.`, "log-turn");
    render();
}

// Abfragen-Test (Debug): die VERWICKELTEN Entscheidungen des Spiels nacheinander – mehrere Ziele verschiedener Art, Kosten +
// Ziel + Auslöser, gleichzeitige Auslöser (Reihenfolge), Friedhofsziele, X + Modus + Ziel, Gegnerkarten, bei denen du wählst,
// mehrere Schadensverhinderungen, Antworten mit Ziel auf einen Gegnerzauber, Angriff auf zwei Verteidiger, geheime Zahlen …
// Jeder Schritt baut ein eigenes Feld (reichlich Ressourcen, Kartenbeschränkungen aufgehoben); das Panel links führt durch.
const PT = { step: 0 };
const PT_STEPS = [
    { t: 'Kosten, Ziel und zwei gleichzeitige Auslöser', h: 'Nutze Mezzik Darkspark: Ziel wählen, dann einen eigenen Ally zerstören. Dadurch lösen Mojo Masher Shakko und Ven\'dango gleichzeitig aus und fragen je nach einem optionalen Ziel (gegnerische Fähigkeit bzw. Ausrüstung). Ändert die Reihenfolge etwas, fragt das Spiel zuerst, welcher Auslöser zuerst kommt.',
      set: k => { k.allies(1, 207, 10134, 10135); k.foeStuff(); } },
    { t: 'Zwei Ziele mit Gegenteil + Kosten', h: 'Nutze Prophet Velen: Schaden an einem gegnerischen Ziel, Heilung an einem eigenen, dann einen Draenei als Kosten erschöpfen.',
      set: k => { k.allies(1, 2138, ...k.race('Draenei', 2)); } },
    { t: 'Drei Ziele inklusive Friedhof', h: 'Spiele Vicious Circle: erst die Ziele – einen eigenen Ally, der zerstört wird, und einen Ally aus deinem Friedhof für die Hand –, beim Auflösen dann „Ally aus der Hand ins Spiel bringen?“.',
      set: k => { k.hand(1, 6104, k.plain(1, 20)[0]); k.allies(1, ...k.plain(2, 22)); } },
    { t: 'Abwerfen, Friedhof ins Spiel, eigener Ally zurück', h: 'Spiele Full Circle: erst die Ziele – ein Ally aus dem Friedhof, der ins Spiel kommt, und ein eigener Ally für die Hand –, beim Auflösen dann „Einen Ally abwerfen?“.',
      set: k => { k.hand(1, 6060, k.plain(1, 20)[0]); k.allies(1, ...k.plain(2, 22)); } },
    { t: 'X, Modus und Ziel', h: 'Spiele Meltdown: X wählen, dann Modus (Schaden an einem Ally oder Waffe mit Kosten X zerstören), dann das Ziel.',
      set: k => { k.hand(1, 8037); k.foeStuff(); } },
    { t: 'Schaden auf eigene und gegnerische Allies verteilen', h: 'Spiele War of Attrition: Schaden auf deine Allies verteilen – danach verteilt der Gegner genauso viel auf seine.',
      set: k => { k.hand(1, 7089); k.allies(1, ...k.plain(2, 22)); } },
    { t: 'Eigene Allies opfern, dann Gegner-Allies zerstören', h: 'Spiele Vorden the Shadowbringer: beliebig viele eigene Allies zerstören, danach je einen gegnerischen.',
      set: k => { k.hand(1, 2191); k.allies(1, ...k.plain(2, 22)); k.allies(2, ...k.plain(2, 24)); } },
    { t: 'Geheime Zahl', h: 'Spiele Barak the Shamed: beide Spieler wählen geheim eine Zahl – der Höhere bekommt Barak und so viel Schaden.',
      set: k => { k.hand(1, 227); } },
    { t: 'Kartentyp nennen, verdeckt entfernen, Gegner rät', h: 'Nutze Liar\'s Tongue Gloves: einen Kartentyp nennen, eine Handkarte verdeckt entfernen – der Gegner rät.',
      set: k => { k.armor(1, 3204); k.hand(1, 165, 24, k.plain(1, 20)[0]); } },
    { t: 'Angriff auf zwei Verteidiger', h: 'Greif mit Uberserc an: erstes Ziel wählen, dann „Weiteren Verteidiger wählen?“.',
      set: k => { k.allies(1, 23024); } },
    { t: 'Gegner: Du wählst drei Allies in Reihenfolge', h: 'Der Gegner spielt Fel-Acid Breath: Du wählst nacheinander, welcher deiner Allies 3, 2 und 1 Schaden bekommt.',
      set: k => { k.allies(1, ...k.plain(2, 22)); k.foeHand(3329); }, foe: k => k.foePlay() },
    { t: 'Gegner: Ally zurück und abwerfen', h: 'Der Gegner spielt Soul Rend: Du wählst einen deiner Allies für die Hand und wirfst danach eine Karte ab.',
      set: k => { k.allies(1, ...k.plain(2, 22)); k.hand(1, 165, 52, 24); k.foeHand(2062); }, foe: k => k.foePlay() },
    { t: 'Gegner: drei Allies oben aufs Deck', h: 'Der Gegner spielt Piercing Howl: Du wählst nacheinander drei deiner Allies, die oben auf dein Deck kommen.',
      set: k => { k.allies(1, ...k.plain(3, 22)); k.foeHand(4117); }, foe: k => k.foePlay() },
    { t: 'Gegner: zwei Schilde – welcher zuerst?', h: 'Der Gegner spielt Lightning Bolt auf deinen Helden. Dein Held hat zwei Schutzeffekte (2 und 5 mit Rückschlag) – welcher wirkt zuerst?',
      set: k => { k.foeHand(113); k.shields(); }, foe: k => k.foePlay([[k.me.hero.uid]]) },
    { t: 'Gegner: Schaden mit Nebenwirkung → Rüstung', h: 'Der Gegner nutzt Lt. Commander Dudefella gegen deinen Helden (danach kann er nicht angreifen). Rüstung benutzen?',
      set: k => { k.allies(2, 203); k.armor(1, 283); k.me.allies = []; }, foe: k => k.foePower(203, [[k.me.hero.uid]]) },
    { t: 'Gegner: Zauber auf der Kette – mit Ziel antworten', h: 'Der Gegner spielt Lightning Bolt auf deinen Ally. Antworte mit Guarded by the Light oder Mark of the Wild – das Antwort-Ziel wählst du, während der Gegnerzauber noch auf der Kette liegt.',
      set: k => { k.hand(1, 2049, 24); k.foeHand(113); }, foe: k => k.foePlay([[k.me.allies[0].uid]]) },
];
function ptFree(c) { c.allowedClasses = null; c.allowedFactions = null; c.heroReq = null; c.talentReq = null; c.talentSpec = null; c.raceReq = null; return c; }
function ptPlain(n, skip = 0) { return Object.values(CARDS).filter(c => c.type === 'Ally' && !c.text && !c.isToken && !c.unique && (c.hp || 0) >= 3).slice(skip, skip + n).map(c => c.id); }
function loadPromptTest(step) {
    if (typeof mmHide === 'function') mmHide();
    PT.step = Math.max(0, Math.min(PT_STEPS.length - 1, step === undefined ? PT.step : step));
    const st = PT_STEPS[PT.step];
    const a = GAME_DECKS.find(d => d.id === 'alliance_paladin'), b = GAME_DECKS.find(d => d.id === 'horde_shaman');
    UNDO.stack = []; hideGameOver();
    G = newGameState(a.hero, a.cards, b.hero, b.cards);
    G.real = true; G.humans = [1];
    const foeTurn = !!st.foe;
    G.turn = foeTurn ? 7 : 6; G.activePlayer = foeTurn ? 2 : 1; G.phase = 'main'; G.placedResource = true; G.lastTurnOf = { 1: 6, 2: foeTurn ? 7 : 5 };
    const plain = ptPlain(12);
    for (const p of [G.p1, G.p2]) {
        p.hand = []; p.allies = []; p.ongoing = []; p.hero.armors = []; p.hero.weapons = []; p.hero.damage = 3;
        p.resources = Array.from({ length: 15 }, () => ({ card: makeCardInst(plain[0], false, p.id), faceUp: false, exhausted: false }));
        p.graveyard = plain.slice(8, 11).map(id => makeCardInst(id, false, p.id));
    }
    const pl = pid => getPlayer(G, pid), card = (id, pid) => ptFree(makeCardInst(id, false, pid));
    const ally = (id, pid) => Object.assign(card(id, pid), { joinedTurn: 0, exhausted: false });
    const k = {
        me: G.p1, foe: G.p2, card, ally,
        plain: (n, skip) => ptPlain(n, skip),
        race: (r, n) => Object.values(CARDS).filter(c => c.type === 'Ally' && c.race === r && !c.text && !c.isToken && !c.unique).slice(0, n).map(c => c.id),
        allies: (pid, ...ids) => ids.forEach(id => pl(pid).allies.push(ally(id, pid))),
        hand: (pid, ...ids) => ids.forEach(id => pl(pid).hand.push(card(id, pid))),
        armor: (pid, id) => pl(pid).hero.armors.push(Object.assign(card(id, pid), { exhausted: false })),
        weapon: (pid, id) => pl(pid).hero.weapons.push(Object.assign(card(id, pid), { exhausted: false })),
        ongoing: (pid, id) => pl(pid).ongoing.push(Object.assign(card(id, pid), { exhausted: false })),
        foeHand: (...ids) => { G.p2.hand = ids.map(id => card(id, 2)); },
        foeStuff: () => { k.weapon(2, 331); k.ongoing(2, 66); },                                    // Ziele für „Fähigkeit/Ausrüstung“: Krol Blade, Devotion Aura
        // Zwei verschiedene Schadensverhinderungen am eigenen Helden (wie nach Desperate Block und Holy Shield gegen den gegnerischen Helden)
        shields: () => { addTM(G.p1.hero, { k: 'shield', v: 2, turn: G.turn }); addTM(G.p1.hero, { k: 'shield', v: 5, turn: G.turn, srcUid: G.p2.hero.uid, reflect: true }); },
        foePlay: (targets) => applyAction(G, { type: 'PLAY_CARD', handIdx: 0, ...(targets ? { targets } : {}) }, false, 2),
        foePower: (id, targets) => { const c = G.p2.allies.find(x => x.id === id); applyAction(G, { type: 'ACTIVATE', srcUid: c.uid, key: (FX[id].powers[0] || {}).key, targets }, false, 2); },
    };
    k.allies(1, plain[1]); G.p1.allies[0].damage = 1;                                                // verletzt: Heilziel
    k.allies(2, plain[2], plain[3]);
    if (!G.p2.hand.length) G.p2.hand = plain.slice(4, 7).map(id => card(id, 2));
    st.set(k);
    UI.reset(); UI.handOrder = null;
    addLog(tr`🧪 Abfragen-Test ${PT.step + 1}/${PT_STEPS.length}: ${tr(st.t)}`, 'log-turn');
    refreshDisplay(G); render(); ptPanel();
    if (st.foe) { const g = G; setTimeout(() => { if (G !== g) return; st.foe(k); render(); playEventAnimations(); if (!G.pending || G.pending.pid !== 1) driveCpu(); }, 900); }
}
function ptPanel() {
    let box = document.getElementById('pt-panel');
    if (box && box.dataset.kind) { box.remove(); box = null; }
    if (!box) {
        box = document.createElement('div'); box.id = 'pt-panel';
        box.innerHTML = '<div class="pt-head"><b></b><button type="button" class="pt-x" aria-label="Close">✕</button></div><div class="pt-title"></div><div class="pt-hint"></div>'
            + '<div class="pt-btns"><button type="button" class="pt-prev">◀</button><button type="button" class="pt-again"></button><button type="button" class="pt-next success"></button></div>';
        document.body.appendChild(box);
        box.querySelector('.pt-prev').onclick = () => loadPromptTest(PT.step - 1);
        box.querySelector('.pt-again').onclick = () => loadPromptTest(PT.step);
        box.querySelector('.pt-next').onclick = () => loadPromptTest(PT.step + 1);
        box.querySelector('.pt-x').onclick = () => box.remove();
    }
    const st = PT_STEPS[PT.step];
    box.querySelector('.pt-head b').textContent = tr`🧪 Abfragen-Test ${PT.step + 1}/${PT_STEPS.length}`;
    box.querySelector('.pt-title').textContent = tr(st.t);
    box.querySelector('.pt-hint').textContent = tr(st.h);
    box.querySelector('.pt-again').textContent = tr('↻ Nochmal');
    box.querySelector('.pt-next').textContent = tr('Weiter ▶');
    box.querySelector('.pt-prev').disabled = PT.step === 0;
    box.querySelector('.pt-next').disabled = PT.step === PT_STEPS.length - 1;
}

// Puzzle-Test (Debug): feste Spielstände aus puzzles.js nacheinander, Bedienung wie beim Abfragen-Test. Der Gegner folgt dem
// Skript des Puzzles (main.js driveCpu, engine.js priorityStep/aiPick). Ergebnis und Lösung im Panel statt im Endbildschirm.
// Deckbau (pz.pool): erst Karten wählen (Panel), dann mit dieser Hand starten. Fehlersuche (pz.shown): Zugfolge vorspielen, Fehler anklicken.
const PZS = { idx: 0, sol: false, sel: [], hand: null, ans: null, auto: 0 };
function loadPuzzle(i, hand) {
    if (typeof mmHide === 'function') mmHide();
    PZS.idx = Math.max(0, Math.min(PUZZLES.length - 1, i === undefined ? PZS.idx : i)); PZS.sol = false; PZS.ans = null; PZS.auto++;
    const pz = PUZZLES[PZS.idx];
    PZS.hand = pz.pool ? hand || null : null; if (!hand) PZS.sel = [];
    UNDO.stack = []; hideGameOver();
    G = buildPuzzleState(pz, pz.pool ? PZS.hand || [] : undefined); G.real = true; G.humans = [1];
    if (pz.pool && !PZS.hand) G.puzzle.choosing = true;                                    // noch keine Hand: Spielfeld nur ansehen
    UI.reset(); UI.handOrder = null;
    addLog(tr`🧩 Puzzle ${pz.id}: ${tr(pz.t)}`, 'log-turn');
    refreshDisplay(G); render(); pzPanel();
    if (G.activePlayer !== 1 && !G.puzzle.choosing) { const g = G; setTimeout(() => { if (G === g && !G.gameOver) driveCpu(); }, 900); }
}
function pzStars(n) { return '★'.repeat(n); }
// Schritt einer Zugfolge als Satz (Fehlersuche)
function pzStepText(st) {
    const [kind, rest = ''] = st.split(/:(.*)/s), [head, tg] = rest.split('>'), name = head.split('#')[0];
    if (kind === 'play') return tg ? tr`Spielt ${name} auf ${tg.split(',').join(', ')}` : tr`Spielt ${name}`;
    if (kind === 'act') return tg ? tr`Aktiviert ${name} → ${tg.split(',').join(', ')}` : tr`Aktiviert ${name}`;
    if (kind === 'atk') return tr`${name} greift ${tg} an`;
    if (kind === 'pick') return rest === '-' ? tr('Wählt: Nein / nicht schützen') : tr`Wählt ${rest}`;
    if (kind === 'wait') return tr('Wartet, bis Kette und Kampf vorbei sind');
    if (kind === 'pass') return tr('Passt');
    if (kind === 'end') return tr('Beendet den Zug');
    return st;
}
// Zugfolge auf dem Spielfeld vorspielen (wie ein Mensch: humanAct), fehlende Fenster mit Passen
async function pzAutoPlay(steps) {
    const run = ++PZS.auto, g = G, live = () => PZS.auto === run && G === g && !puzResult(G);
    const ready = async () => { for (let i = 0; i < 150; i++) { await sleep(120); if (!live()) return false; if (UI.busy || (typeof _cpuRunning !== 'undefined' && _cpuRunning)) continue; const d = G.pending; if ((d && d.pid === 1) || (!d && isIdle(G) && G.activePlayer === 1)) return true; } return false; };
    for (const st of steps) {
        for (let n = 0; n < 30; n++) {
            if (!(await ready())) return;
            if (st === 'wait') { const d = G.pending; if (!d || canActMain(G, 1)) break; const no = d.kind === 'choose' && (d.opts.find(o => o.v === 0 || o.v === false || o.v === '__none') || d.opts[0]); humanAct(no ? { type: 'CHOOSE', v: no.v } : { type: 'PASS' }); continue; }
            const a = puzOptions(G).find(o => puzStepMatch(G, o, st)) || puzBuild(G, st);
            if (a) { await sleep(500); if (live()) humanAct({ ...a }); break; }
            const d = G.pending; if (d && d.kind === 'priority' && st !== 'pass') { humanAct({ type: 'PASS' }); continue; }
            return;
        }
    }
    for (let n = 0; n < 40; n++) {                                                         // Rest: passen, Zug beenden
        if (!(await ready())) return;
        const o = puzOptions(G), d = G.pending;
        const a = d && d.kind === 'choose' ? (o.find(x => x.v === 0 || x.v === false || x.v === '__none') || o[0]) : o.find(x => x.type === 'PASS') || o.find(x => x.type === 'END_TURN');
        if (!a) return; humanAct({ ...a });
    }
}
function pzPanel() {
    let box = document.getElementById('pt-panel');
    if (box && box.dataset.kind !== 'pz') { box.remove(); box = null; }
    if (!box) {
        box = document.createElement('div'); box.id = 'pt-panel'; box.dataset.kind = 'pz';
        box.innerHTML = '<div class="pt-head"><b></b><button type="button" class="pt-x" aria-label="Close">✕</button></div><select class="pz-pick"></select>'
            + '<div class="pt-title"></div><div class="pz-goal"></div><div class="pz-ai"></div><div class="pz-extra"></div><div class="pz-res"></div><div class="pz-sol"></div>'
            + '<div class="pt-btns"><button type="button" class="pt-prev">◀</button><button type="button" class="pt-again"></button><button type="button" class="pt-next success"></button></div>'
            + '<div class="pt-btns"><button type="button" class="pz-showsol"></button></div>';
        document.body.appendChild(box);
        box.querySelector('.pt-prev').onclick = () => loadPuzzle(PZS.idx - 1);
        box.querySelector('.pt-again').onclick = () => loadPuzzle(PZS.idx);
        box.querySelector('.pt-next').onclick = () => loadPuzzle(PZS.idx + 1);
        box.querySelector('.pt-x').onclick = () => box.remove();
        box.querySelector('.pz-showsol').onclick = () => { PZS.sol = !PZS.sol; pzPanel(); };
        const sel = box.querySelector('.pz-pick');
        for (const c of PUZ_CATS) {
            const g = document.createElement('optgroup'); g.label = tr(c.t);
            PUZZLES.forEach((p, k) => { if (p.cat !== c.id) return; const o = document.createElement('option'); o.value = k; o.textContent = `${p.id} ${pzStars(p.stars)} ${tr(p.t)}`; g.appendChild(o); });
            sel.appendChild(g);
        }
        sel.onchange = () => loadPuzzle(+sel.value);
    }
    const pz = PUZZLES[PZS.idx], res = G && G.puzzle && G.puzzle.id === pz.id ? puzResult(G) : null;
    const cat = PUZ_CATS.find(c => c.id === pz.cat);
    box.querySelector('.pt-head b').textContent = tr`🧩 Puzzle ${PZS.idx + 1}/${PUZZLES.length} · ${tr(cat.t)}`;
    box.querySelector('.pz-pick').value = PZS.idx;
    box.querySelector('.pt-title').textContent = `${pzStars(pz.stars)} ${tr(pz.t)}`;
    const bz = puzBase(pz);
    box.querySelector('.pz-goal').textContent = pz.shown ? tr('Diese Zugfolge scheitert. Welcher Schritt ist der Fehler?')
        : [tr(PUZ_GOALS[puzWin(bz)]), ...Object.keys(bz.cond || {}).map(k => puzCondText(k, bz.cond[k]))].join(' ');
    box.querySelector('.pz-ai').textContent = bz.ai ? tr`Gegner: ${tr(bz.ai)}` : '';
    pzExtra(box, pz);
    const r = box.querySelector('.pz-res');
    r.textContent = res ? (res.ok ? tr`✓ Gelöst! ${res.why}` : tr`✗ Nicht gelöst: ${res.why}`) : '';
    r.className = 'pz-res' + (res ? (res.ok ? ' ok' : ' bad') : '');
    box.querySelector('.pz-sol').textContent = PZS.sol || (pz.shown && PZS.ans !== null) ? tr(pz.sol) : '';
    box.querySelector('.pz-showsol').textContent = PZS.sol ? tr('Lösung verbergen') : tr('Lösung zeigen');
    box.querySelector('.pt-again').textContent = tr('↻ Nochmal');
    box.querySelector('.pt-next').textContent = tr('Weiter ▶');
    box.querySelector('.pt-prev').disabled = PZS.idx === 0;
    box.querySelector('.pt-next').disabled = PZS.idx === PUZZLES.length - 1;
}
// Zusatz im Panel: Deckbau = Vorrat zum Anklicken + Start, Fehlersuche = Schritte zum Anklicken + Vorspielen
function pzExtra(box, pz) {
    const x = box.querySelector('.pz-extra'); x.innerHTML = '';
    const btn = (txt, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.onclick = fn; x.appendChild(b); return b; };
    if (pz.pool && !PZS.hand) {
        const head = document.createElement('div'); head.className = 'pz-xhead'; head.textContent = tr`Wähle ${pz.pick} Karten (${PZS.sel.length}/${pz.pick}):`; x.appendChild(head);
        const ord = pz.pool.map((id, k) => k).sort((i, j) => (CARDS[pz.pool[i]].cost || 0) - (CARDS[pz.pool[j]].cost || 0) || CARDS[pz.pool[i]].name.localeCompare(CARDS[pz.pool[j]].name));   // Reihenfolge verrät nichts
        ord.forEach(k => { const id = pz.pool[k];
            const on = PZS.sel.includes(k), b = btn(CARDS[id].name + ' (' + (CARDS[id].cost || 0) + ')', 'pz-chip' + (on ? ' on' : ''), () => {
                PZS.sel = on ? PZS.sel.filter(v => v !== k) : PZS.sel.length < pz.pick ? [...PZS.sel, k] : PZS.sel; pzPanel(); });
            b.onmouseenter = () => { if (typeof showCardPreview === 'function') showCardPreview(id); };
        });
        const go = btn(tr('▶ Mit diesen Karten spielen'), 'pz-go success', () => loadPuzzle(PZS.idx, PZS.sel.map(k => pz.pool[k])));
        go.disabled = PZS.sel.length !== pz.pick;
        return;
    }
    if (pz.pool && PZS.hand) btn(tr('↺ Andere Karten wählen'), 'pz-go', () => loadPuzzle(PZS.idx));
    if (!pz.shown) return;
    pz.shown.forEach((st, k) => {
        const cls = 'pz-step' + (PZS.ans === null ? '' : k === pz.err ? ' ok' : k === PZS.ans ? ' bad' : '');
        btn(`${k + 1}. ${pzStepText(st)}`, cls, () => { if (PZS.ans === null) { PZS.ans = k; pzPanel(); } });
    });
    if (PZS.ans !== null) { const r = document.createElement('div'); r.className = 'pz-res ' + (PZS.ans === pz.err ? 'ok' : 'bad'); r.textContent = PZS.ans === pz.err ? tr('✓ Richtig erkannt!') : tr`✗ Nein – der Fehler ist Schritt ${pz.err + 1}.`; x.appendChild(r); }
    btn(tr('▶ Zugfolge vorspielen'), 'pz-go', () => { loadPuzzle(PZS.idx); const ans = PZS.ans; pzAutoPlay(pz.shown); PZS.ans = ans; pzPanel(); });
    btn(tr('▶ Richtig spielen'), 'pz-go', () => { const ans = PZS.ans; loadPuzzle(PZS.idx); PZS.ans = ans; pzPanel(); pzAutoPlay(puzBase(pz).line); });
}
// Puzzle vorbei (gelöst oder nicht): Ergebnis im Panel statt Endbildschirm
if (typeof showGameOver === 'function') {
    const _pzGo0 = showGameOver;
    showGameOver = function () { if (G && G.puzzle) { pzPanel(); return; } return _pzGo0.apply(this, arguments); };
}

// Kompakt-Test (Debug): Wie sähe das Spiel mit kompakten Feldkarten aus (wie MTG Arena)? Normales Spiel, nur Karten auf dem
// Feld zeigen nur das Artwork (Namensleiste oben und Textfeld unten ausgeblendet). Schalter im Panel links, Body-Klasse compact-field.
function loadCompactTest() {
    if (typeof mmHide === 'function') mmHide();
    const a = GAME_DECKS.find(d => d.id === 'alliance_paladin'), b = GAME_DECKS.find(d => d.id === 'horde_shaman');
    UNDO.stack = []; hideGameOver();
    G = newGameState(a.hero, a.cards, b.hero, b.cards);
    G.real = true; G.humans = [1];
    G.turn = 6; G.activePlayer = 1; G.phase = 'main'; G.placedResource = true; G.lastTurnOf = { 1: 6, 2: 5 };
    const plain = ptPlain(14);
    for (const p of [G.p1, G.p2]) {
        p.hand = p.deck.splice(0, 5).map(id => makeCardInst(id, false, p.id)); p.allies = []; p.hero.damage = 3;
        p.resources = Array.from({ length: 8 }, () => ({ card: makeCardInst(plain[0], false, p.id), faceUp: false, exhausted: false }));
        p.graveyard = plain.slice(10, 13).map(id => makeCardInst(id, false, p.id));
    }
    const ally = (id, pid) => Object.assign(ptFree(makeCardInst(id, false, pid)), { joinedTurn: 0, exhausted: false });
    plain.slice(1, 5).forEach(id => G.p1.allies.push(ally(id, 1)));
    plain.slice(5, 9).forEach(id => G.p2.allies.push(ally(id, 2)));
    G.p1.allies[0].damage = 1; G.p2.allies[1].exhausted = true;
    document.body.classList.add('compact-field');
    UI.reset(); UI.handOrder = null;
    addLog(tr('🧪 Kompakt-Test: Feldkarten zeigen nur das Artwork'), 'log-turn');
    refreshDisplay(G); render();
    let box = document.getElementById('pt-panel');
    if (box) box.remove();
    box = document.createElement('div'); box.id = 'pt-panel'; box.dataset.kind = 'kt';
    box.innerHTML = '<div class="pt-head"><b></b><button type="button" class="pt-x" aria-label="Close">✕</button></div><div class="pt-hint"></div>'
        + '<div class="pt-btns"><button type="button" class="pt-tog success"></button><button type="button" class="pt-3d"></button><button type="button" class="pt-again"></button></div>';
    document.body.appendChild(box);
    const upd = () => { box.querySelector('.pt-tog').textContent = document.body.classList.contains('compact-field') ? tr('Kompakt: an') : tr('Kompakt: aus');
        box.querySelector('.pt-3d').textContent = document.body.classList.contains('persp-field') ? tr('3D: an') : tr('3D: aus'); };
    // 3D-Perspektive (gefälscht) mit Test-Hintergrund (backgrounds/bonus, nicht in der Zufallsauswahl)
    // Einstellungen (Bild, Kamerawinkel, Bildwerte) bleiben in localStorage; Werte gehen als CSS-Variablen an body (style.css)
    const BGS = ['test_fort.webp', 'test_valley1.jpg', 'test_valley2.jpg'];
    // Tageszeiten: je ein Bild + Licht auf den Karten (b/sat/sep) + Schatten (Richtung folgt dem Sonnenstand, abends lang und schwach)
    const TOD_NONE = { b: 1, sat: 1, sep: 0, tint: 'rgba(0,0,0,0)', bgt: 'rgba(0,0,0,0)' };   // tint: Farbschleier (soft-light) auf Karten, bgt auf dem Bild; Karten nie unter 0,85 Helligkeit
    const TOD = [
        { n: 'Morgen', f: 'tod_morgen.jpg', b: 0.97, sat: 0.9, sep: 0, tint: 'rgba(255,140,175,.45)', bgt: 'rgba(240,120,170,.25)', shx: 16, shy: 9, shb: 10, sho: 0.5 },
        { n: 'Mittag', f: 'tod_mittag.jpg', b: 1.05, sat: 1.12, sep: 0, tint: 'rgba(255,250,215,.2)', bgt: 'rgba(255,245,200,.08)', shx: 2, shy: 7, shb: 5, sho: 0.7 },
        { n: 'Nachmittag', f: 'tod_nachmittag.jpg', b: 1, sat: 1.15, sep: 0.12, tint: 'rgba(255,160,30,.5)', bgt: 'rgba(255,140,20,.22)', shx: -13, shy: 11, shb: 8, sho: 0.6 },
        { n: 'Nacht', f: 'tod_abend.jpg', b: 0.88, sat: 0.85, sep: 0, tint: 'rgba(110,60,230,.6)', bgt: 'rgba(80,40,220,.38)', shx: -20, shy: 14, shb: 16, sho: 0.38 },
    ];
    // Wechsel: neues Bild als zweite Ebene einblenden, Licht- und Schattenwerte gleiten mit (@property in style.css, nur während .tod-anim)
    const setTod = i => {
        const t = TOD[i]; P.tod = i; P.bg = -1;
        for (const k of ['shx', 'shy', 'shb', 'sho']) P[k] = t[k];
        const url = 'backgrounds/bonus/' + t.f, img = new Image();
        img.onload = () => {
            const base = MATCH_BG.layer; if (!base) { setMatchBackgroundFixed(url); return; }
            const top = document.createElement('div'); top.className = 'mbg-layer tod-fade'; top.style.backgroundImage = `url("${url}")`;
            base.after(top); base.parentNode.classList.add('on');
            requestAnimationFrame(() => requestAnimationFrame(() => top.classList.add('in')));
            setTimeout(() => { base.style.backgroundImage = `url("${url}")`; top.remove(); }, 1700);
        };
        img.src = url;
        document.body.classList.add('tod-anim'); clearTimeout(setTod.t); setTod.t = setTimeout(() => document.body.classList.remove('tod-anim'), 1700);
        apply(); showVals();
    };
    const P = Object.assign({ bg: 0, tod: -1, tilt: 28, tilt2: 16, blur: 0, sat: 1, gray: 0, light: 0.8, shx: 4, shy: 12, shb: 8, sho: 0.6 }, JSON.parse(localStorage.getItem('perspTest') || '{}'));
    const SL = [['tilt', 'Kamerawinkel', 0, 55, 1, '°'], ['tilt2', 'Winkel Held/Ressourcen/Deck', 0, 45, 1, '°'], ['blur', 'Unschärfe', 0, 8, 0.5, 'px'], ['sat', 'Farbe', 0, 2, 0.05, ''], ['gray', 'Schwarz/Weiß', 0, 1, 0.05, ''], ['light', 'Helligkeit', 0.1, 1.3, 0.05, ''],
        ['shx', 'Schatten X', -30, 30, 1, 'px'], ['shy', 'Schatten Y', -10, 40, 1, 'px'], ['shb', 'Schatten weich', 0, 30, 1, 'px'], ['sho', 'Schatten Stärke', 0, 1, 0.05, '']];
    const apply = () => { const s = document.body.style; s.setProperty('--p-tilt', P.tilt + 'deg'); s.setProperty('--p-tilt2', P.tilt2 + 'deg'); s.setProperty('--p-blur', P.blur + 'px');
        s.setProperty('--p-shx', P.shx + 'px'); s.setProperty('--p-shy', P.shy + 'px'); s.setProperty('--p-shb', P.shb + 'px'); s.setProperty('--p-sho', P.sho);
        const L = TOD[P.tod] || TOD_NONE; s.setProperty('--tod-b', L.b); s.setProperty('--tod-sat', L.sat); s.setProperty('--tod-sep', L.sep); s.setProperty('--tod-tint', L.tint); s.setProperty('--tod-bgt', L.bgt);
        s.setProperty('--p-sat', P.sat); s.setProperty('--p-gray', P.gray); s.setProperty('--p-light', P.light); localStorage.setItem('perspTest', JSON.stringify(P)); };
    const ctl = document.createElement('div'); ctl.className = 'pt-3dctl';
    ctl.innerHTML = '<div class="pt-btns pt-bgs">' + BGS.map((f, i) => `<button type="button" data-i="${i}">${tr`Bild ${i + 1}`}</button>`).join('') + '</div>'
        + '<div class="pt-btns pt-tods">' + TOD.map((t, i) => `<button type="button" data-i="${i}">${tr(t.n)}</button>`).join('') + '</div>'
        + SL.map(([k, l, a, b, st]) => `<label><span>${tr(l)} <b data-v="${k}"></b></span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}"></label>`).join('');
    box.appendChild(ctl);
    const showVals = () => { SL.forEach(([k, , , , , u]) => { ctl.querySelector(`[data-v="${k}"]`).textContent = P[k] + u; ctl.querySelector(`[data-k="${k}"]`).value = P[k]; });
        ctl.querySelectorAll('.pt-bgs button').forEach(b => b.classList.toggle('success', +b.dataset.i === P.bg));
        ctl.querySelectorAll('.pt-tods button').forEach(b => b.classList.toggle('success', +b.dataset.i === P.tod)); };
    ctl.querySelectorAll('input').forEach(inp => inp.oninput = () => { P[inp.dataset.k] = +inp.value; apply(); showVals(); });
    ctl.querySelectorAll('.pt-bgs button').forEach(b => b.onclick = () => { P.bg = +b.dataset.i; P.tod = -1; apply(); showVals(); setMatchBackgroundFixed('backgrounds/bonus/' + BGS[P.bg]); });
    apply(); showVals();
    ctl.querySelectorAll('.pt-tods button').forEach(b => b.onclick = () => setTod(+b.dataset.i));
    const set3d = on => { document.body.classList.toggle('persp-field', on); ctl.style.display = on ? '' : 'none';
        if (on) { if (TOD[P.tod]) { setMatchBackgroundFixed('backgrounds/bonus/' + TOD[P.tod].f); apply(); } else setMatchBackgroundFixed('backgrounds/bonus/' + BGS[Math.max(0, P.bg)]); } else if (typeof pickMatchBackground === 'function') pickMatchBackground(); };
    ctl.style.display = 'none';
    box.querySelector('.pt-3d').onclick = () => { set3d(!document.body.classList.contains('persp-field')); upd(); };
    if (document.body.classList.contains('persp-field')) set3d(true);
    box.querySelector('.pt-head b').textContent = tr('🧪 Kompakt-Test');
    box.querySelector('.pt-hint').textContent = tr('Normales Spiel, nur die Karten auf dem Feld zeigen bloß das Artwork. Mit dem Schalter vergleichen.');
    box.querySelector('.pt-again').textContent = tr('↻ Nochmal');
    box.querySelector('.pt-tog').onclick = () => { document.body.classList.toggle('compact-field'); upd(); render(); };
    box.querySelector('.pt-again').onclick = () => loadCompactTest();
    box.querySelector('.pt-x').onclick = () => { box.remove(); document.body.classList.remove('compact-field'); if (document.body.classList.contains('persp-field')) set3d(false); render(); };
    upd();
}

// Karten-Test (Debug): jede Karte nacheinander auf die Hand, Set für Set (Heroes of Azeroth zuerst).
// Alle Karten außer Tokens; Helden: statt einer Handkarte wird dein Held getauscht.
// Jeder Schritt baut ein frisches Feld mit verschiedenen Karten auf beiden Seiten; Position bleibt gespeichert.
const CT = { list: null, idx: +(localStorage.getItem('cardTestIdx') || 0) };
function ctList() {
    if (CT.list) return CT.list;
    CT.list = Object.values(CARDS).filter(c => !c.isToken).map(c => c.id).sort(collSort);
    return CT.list;
}
function loadCardTest(idx) {
    if (typeof mmHide === 'function') mmHide();
    const list = ctList();
    CT.idx = Math.max(0, Math.min(list.length - 1, idx === undefined ? CT.idx : idx));
    localStorage.setItem('cardTestIdx', CT.idx);
    const tc = CARDS[list[CT.idx]];
    ctScene(tc);
    addLog(tr`🧪 Karten-Test ${CT.idx + 1}/${list.length}: ${tc.name}`, 'log-turn');
    refreshDisplay(G); render(); ctPanel(tc);
}
// Spielstand für Karten-Test und Masken-Test: Testkarte auf der Hand, Allies und Ausrüstung auf beiden Seiten
function ctScene(tc) {
    // Held passend zu Klasse/Fraktion der Karte, Gegner von der anderen Fraktion
    const isHero = tc.type === 'Hero';
    const cls = isHero ? tc.class : (tc.allowedClasses || [])[0], fac = isHero ? tc.faction : (tc.allowedFactions || [])[0];
    const a = GAME_DECKS.find(d => d.class === cls && (!fac || d.faction === fac)) || GAME_DECKS.find(d => fac && d.faction === fac && d.id !== 'horde_shaman')
        || GAME_DECKS.find(d => d.id === 'alliance_paladin');
    const b = GAME_DECKS.find(d => d.faction !== a.faction && d.class !== a.class) || GAME_DECKS.find(d => d.id === 'horde_shaman');
    UNDO.stack = []; hideGameOver();
    G = newGameState(isHero ? tc.id : a.hero, a.cards, b.hero, b.cards);
    G.real = true; G.humans = [1];
    G.turn = 6; G.activePlayer = 1; G.phase = 'main'; G.placedResource = true; G.lastTurnOf = { 1: 6, 2: 5 };
    const vals = Object.values(CARDS);
    const plain = ptPlain(14);
    const prot = vals.filter(c => c.type === 'Ally' && c.text === 'Protector' && !c.unique && !c.isToken).map(c => c.id);
    const fero = vals.filter(c => c.type === 'Ally' && /^Ferocity/.test(c.text || '') && !c.unique && !c.isToken).map(c => c.id);
    const gear = t => vals.filter(c => c.type === t && !c.text && !c.isToken).map(c => c.id);
    const weapons = gear('Weapon'), armors = gear('Armor');
    const card = (id, pid) => ptFree(makeCardInst(id, false, pid));
    const ally = (id, pid) => Object.assign(card(id, pid), { joinedTurn: 0, exhausted: false });
    const equip = (id, pid) => Object.assign(card(id, pid), { exhausted: false });
    for (const p of [G.p1, G.p2]) {
        p.ongoing = []; p.hero.damage = 4;
        p.resources = Array.from({ length: 15 }, () => ({ card: makeCardInst(plain[0], false, p.id), faceUp: false, exhausted: false }));
    }
    const me = G.p1, foe = G.p2;
    // Eigene Seite: verletzter Ally, Protector, Ferocity-Ally, Waffe, Rüstung; Hand: Testkarte + drei weitere
    me.allies = [ally(plain[1], 1), ally(prot[0] || plain[2], 1), ally(fero[0] || plain[3], 1)]; me.allies[0].damage = 2;
    me.hero.weapons = weapons[0] ? [equip(weapons[0], 1)] : []; me.hero.armors = armors[0] ? [equip(armors[0], 1)] : [];
    me.hand = [card(isHero ? plain[2] : tc.id, 1), card(165, 1), card(24, 1), card(plain[4], 1)];
    me.graveyard = [plain[5], plain[6], 113, weapons[1] || 331].filter(id => CARDS[id]).map(id => makeCardInst(id, false, 1));
    // Gegner: vier Allies (einer verletzt, ein Protector), Waffe, Rüstung, Dauereffekt, volle Hand, Friedhof
    foe.allies = [ally(plain[7], 2), ally(plain[8], 2), ally(prot[1] || plain[9], 2), ally(fero[1] || plain[10], 2)]; foe.allies[1].damage = 1;
    foe.hero.weapons = [equip(331, 2)]; foe.hero.armors = armors[1] ? [equip(armors[1], 2)] : [];
    foe.ongoing = CARDS[66] ? [equip(66, 2)] : [];
    foe.hand = [plain[11], plain[12], 113, 192].filter(id => CARDS[id]).map(id => card(id, 2));
    foe.graveyard = [plain[13], plain[5], 2049].filter(id => CARDS[id]).map(id => makeCardInst(id, false, 2));
    UI.reset(); UI.handOrder = null;
}
function ctPanel(tc) {
    let box = document.getElementById('pt-panel');
    if (box && box.dataset.kind !== 'ct') { box.remove(); box = null; }
    if (!box) {
        box = document.createElement('div'); box.id = 'pt-panel'; box.dataset.kind = 'ct';
        box.innerHTML = '<div class="pt-head"><b></b><button type="button" class="pt-x" aria-label="Close">✕</button></div><div class="pt-title"></div>'
            + '<div class="pt-btns"><button type="button" class="pt-prev">◀</button><button type="button" class="pt-again"></button><button type="button" class="pt-next success"></button></div>'
            + '<div class="ct-search" style="display:flex;gap:4px;margin-top:6px;"><input type="text" class="ct-q" list="ct-names" autocomplete="off" style="flex:1;min-width:0;font-size:11px;background:#0a0705;border:1px solid var(--border);color:var(--text-main);padding:3px 5px;border-radius:3px;"><button type="button" class="ct-go" style="padding:3px 8px;">🔍</button></div><datalist id="ct-names"></datalist>';
        document.body.appendChild(box);
        box.querySelector('.pt-prev').onclick = () => loadCardTest(CT.idx - 1);
        box.querySelector('.pt-again').onclick = () => loadCardTest(CT.idx);
        box.querySelector('.pt-next').onclick = () => loadCardTest(CT.idx + 1);
        box.querySelector('.pt-x').onclick = () => box.remove();
        const q = box.querySelector('.ct-q'), go = () => ctSearch(q.value);
        box.querySelector('.ct-go').onclick = go;
        q.onkeydown = e => { if (e.key === 'Enter') go(); };
        q.onchange = () => { if (ctList().some(id => CARDS[id].name === q.value)) go(); };   // Auswahl aus der Vorschlagsliste
        q.placeholder = tr('Karte suchen (Name oder Nr.) …');
        const dl = box.querySelector('#ct-names'); [...new Set(ctList().map(id => CARDS[id].name))].forEach(n => { const o = document.createElement('option'); o.value = n; dl.appendChild(o); });
    }
    const n = ctList().length;
    box.querySelector('.pt-head b').textContent = tr`🧪 Karten-Test ${CT.idx + 1}/${n}`;
    box.querySelector('.pt-title').textContent = tc.name;
    box.querySelector('.pt-again').textContent = tr('↻ Nochmal');
    box.querySelector('.pt-next').textContent = tr('Weiter ▶');
    box.querySelector('.pt-prev').disabled = CT.idx === 0;
    box.querySelector('.pt-next').disabled = CT.idx === n - 1;
}
// Suche: Nummer = Position in der Liste; genauer Name = diese Karte; sonst nächster Treffer im Namen ab der aktuellen Karte (erneut Enter = weiter)
function ctSearch(q) {
    const list = ctList(), t = (q || '').trim().toLowerCase(); if (!t) return;
    if (/^\d+$/.test(t)) { loadCardTest(+t - 1); return; }
    let i = list.findIndex(id => CARDS[id].name.toLowerCase() === t);
    if (i < 0) for (let k = 1; k <= list.length; k++) { const j = (CT.idx + k) % list.length; if (CARDS[list[j]].name.toLowerCase().includes(t)) { i = j; break; } }
    if (i >= 0) loadCardTest(i);
    else { const b = document.querySelector('#pt-panel .ct-q'); if (b) { b.style.borderColor = '#f87171'; setTimeout(() => b.style.borderColor = '', 800); } }
}

// Masken-Test (Debug): Feld wie im Karten-Test, alle Karten mit Gebrauchsspuren. Im Panel eine Maske für alle Karten oder
// alle gemischt (jede Karte eine andere), dazu Stärke und Spiegelung (im Spiel zufällig).
const MK = { id: 0, op: 1, fx: false, fy: false };   // id 0 = gemischt; op = Deckkraft (im Spiel zufällig 0–1)
const MK_OUT = [1, 7, 12];                              // aussortiert, nur hier zum Vergleich
const mkNames = () => ({ 3: tr('Abgewetzt'), 4: tr('Knick'), 5: tr('Kaffee'), 6: tr('Kratzer'), 7: tr('Leicht'), 10: tr('Gekritzel'), 13: tr('Risse'), 14: tr('Eis'),
    17: tr('Runen'), 18: tr('Papier'), 19: tr('Kanten'), 20: tr('Tinte'), 1: tr('Brandlöcher'), 12: tr('Wasserflecken') });
function loadMaskTest() {
    if (typeof mmHide === 'function') mmHide();
    document.getElementById("decision-modal").style.display = "none";
    const first = t => Object.values(CARDS).find(c => c.type === t && !c.isToken && c.set === CARDS[165].set);
    ctScene(CARDS[183]);
    G.p1.hand.push(...['Quest', 'Weapon', 'Armor'].map(first).filter(Boolean).map(c => ptFree(makeCardInst(c.id, false, 1))));
    addLog(tr("🩹 Masken-Test geladen (100%)!"), "log-turn");
    refreshDisplay(G); mkApply();
}
function mkCards() {
    const f = p => [...p.hand, p.hero, ...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing];
    return [...f(G.p1), ...f(G.p2)];
}
function mkApply() {
    const flip = [MK.fx && 'scaleX(-1)', MK.fy && 'scaleY(-1)'].filter(Boolean).join(' ') || 'none';
    mkCards().forEach((c, i) => {
        c.hasDamageMask = c.maskTest = true; c.isFoil = false;
        c.maskId = MK.id || DAMAGE_MASKS[i % DAMAGE_MASKS.length];
        c.maskStyle = flip; c.maskOpacity = MK.op;
    });
    render(); mkPanel();
}
function mkPanel() {
    let box = document.getElementById('pt-panel');
    if (box && box.dataset.kind !== 'mk') { box.remove(); box = null; }
    const names = mkNames();
    if (!box) {
        box = document.createElement('div'); box.id = 'pt-panel'; box.dataset.kind = 'mk';
        const chip = (id, txt) => `<button type="button" class="pz-chip" data-id="${id}">${txt}</button>`;
        box.innerHTML = `<div class="pt-head"><b>${tr('🩹 Masken-Test')}</b><button type="button" class="pt-x" aria-label="Close">✕</button></div>`
            + `<div class="pz-extra">${chip(0, tr('Alle gemischt'))}${DAMAGE_MASKS.map(id => chip(id, `${id} ${names[id]}`)).join('')}`
            + `<div class="pz-xhead">${tr('Aussortiert (nicht im Spiel)')}</div>${MK_OUT.map(id => chip(id, `${id} ${names[id]}`)).join('')}</div>`
            + `<div class="pt-3dctl"><label><span>${tr('Stärke')} <b class="mk-v"></b></span><input type="range" class="mk-op" min="0" max="100" step="5"></label></div>`
            + `<div class="pt-btns"><button type="button" class="mk-fx">↔ ${tr('Spiegeln')}</button><button type="button" class="mk-fy">↕ ${tr('Spiegeln')}</button></div>`;
        document.body.appendChild(box);
        box.querySelectorAll('.pz-chip').forEach(b => b.onclick = () => { MK.id = +b.dataset.id; mkApply(); });
        box.querySelector('.mk-op').oninput = e => { MK.op = e.target.value / 100; mkApply(); };
        box.querySelector('.mk-fx').onclick = () => { MK.fx = !MK.fx; mkApply(); };
        box.querySelector('.mk-fy').onclick = () => { MK.fy = !MK.fy; mkApply(); };
        box.querySelector('.pt-x').onclick = () => box.remove();
    }
    box.querySelectorAll('.pz-chip').forEach(b => b.classList.toggle('on', +b.dataset.id === MK.id));
    box.querySelector('.mk-op').value = Math.round(MK.op * 100);
    box.querySelector('.mk-v').textContent = Math.round(MK.op * 100) + ' %';
    box.querySelector('.mk-fx').classList.toggle('success', MK.fx);
    box.querySelector('.mk-fy').classList.toggle('success', MK.fy);
}

// Deck-Builder (Vollbild): Filter im Pop-up, ein Klick daneben schließt es.
// Am Filter-Knopf zeigt eine Zahl, wie viele Filter aktiv sind (Typ, Kosten, Set).
(function () {
    const pop = document.getElementById('db-filter-pop'), fbtn = document.getElementById('db-filter-btn');
    const badge = () => {
        const n = (document.querySelector('#db-type-chips .on') || {}).dataset?.type !== 'All' ? 1 : 0;
        const k = (document.querySelector('#db-cost-chips .on') || {}).dataset?.cost !== 'all' ? 1 : 0;
        const s = document.getElementById('db-set-filter').value !== 'all' ? 1 : 0;
        const x = dbCtxShown().filter(f => DBF.ctx[f.k]).length;   // Zusatzfilter je Typ (Ally, Ausrüstung, Fähigkeit)
        document.getElementById('db-filter-badge').textContent = n + k + s + x || '';
    };
    window.dbFilterBadge = badge;
    fbtn.onclick = (e) => { e.stopPropagation(); pop.classList.toggle('open'); fbtn.classList.toggle('on', pop.classList.contains('open')); };
    pop.addEventListener('click', (e) => { e.stopPropagation(); setTimeout(badge, 0); });
    pop.addEventListener('change', badge);
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#db-filter-pop, #db-filter-btn')) { pop.classList.remove('open'); fbtn.classList.remove('on'); }
    });
})();
// Löschen: nur für ein gespeichertes eigenes Deck sichtbar (renderDBDeck ruft dbDeleteVis)
(function () {
    const del = document.getElementById('db-delete-btn');
    const saved = () => loadCustomDecks().find(d => d.id === currentDeckBuilder.id);
    window.dbDeleteVis = () => { del.style.display = saved() ? '' : 'none'; };
    del.onclick = () => {
        const deck = saved(); if (!deck) return;
        uiConfirm(tr('Löschen'), tr`„${deck.name}“ löschen?`, tr('Löschen'), () => {
            saveCustomDecks(loadCustomDecks().filter(d => d.id !== deck.id));
            DB_RET = null; dbHide(); openDeckOverview();
        });
    };
})();
// Zoom −/+: Kartengröße im Pool links (Mindestbreite je Kachel), gemerkt in localStorage
(function () {
    // Kleinste Stufe 125: bei 100 sind so viele Karten gleichzeitig zu sehen, dass das Scrollen ruckelt (gemessen 19.12.2026)
    const STEPS = [125, 150, 180, 220, 270];
    let i = 1;
    try { const v = +localStorage.getItem('db-zoom'); if (STEPS.includes(v)) i = STEPS.indexOf(v); else if (v && v < STEPS[0]) i = 0; } catch (e) {}
    const out = document.getElementById('db-zoom-out'), inn = document.getElementById('db-zoom-in');
    const apply = () => {
        document.getElementById('db-pool-cards').style.setProperty('--db-tile', STEPS[i] + 'px');
        out.disabled = i === 0; inn.disabled = i === STEPS.length - 1; dbPoolLayout();
        try { localStorage.setItem('db-zoom', STEPS[i]); } catch (e) {}
    };
    out.onclick = () => { if (i > 0) { i--; apply(); } };
    inn.onclick = () => { if (i < STEPS.length - 1) { i++; apply(); } };
    apply();
})();

// --- TISCH-ANSICHT (Test): das Deck liegt unten als echte Kartenstapel, nach Kosten gruppiert (Quests/Locations zuletzt).
// Jede Kopie ist eine Karte im Stapel, leicht nach oben versetzt; helle Kante und Schatten trennen die Karten, auch wo die
// Kartenränder schwarz sind. Antippen einer Pool-Karte lässt sie zum Stapel fliegen (kurze Animation, CLAUDE.md Regel 5),
// mit der Maus geht auch Ziehen. Ein Stapel angetippt nimmt eine Kopie weg, aus dem Tisch in den Pool gezogen ebenso.
// Sideboard, Warnungen, Auto-Fill bleiben in der Spalte links. Umschalter im ⋯-Menü, gemerkt in localStorage.
const DB_LAYOUT_KEY = 'wow_tcg_db_layout';
function dbLayoutApply() {
    let on = false; try { on = localStorage.getItem(DB_LAYOUT_KEY) === 'table'; } catch (e) {}
    DB_TABLE.on = on;
    document.getElementById('deck-builder-modal').classList.toggle('db-table', on);
    dbLayoutPlace();
    const b = document.getElementById('db-layout-btn');
    if (b) { b.textContent = on ? tr('Listen-Ansicht') : tr('Tisch-Ansicht (Test)'); b.title = on ? tr('Deck wieder als Liste rechts zeigen') : tr('Deck als Kartenstapel auf dem Tisch statt als Liste (Test)'); }
}
document.getElementById('db-layout-btn').onclick = () => {
    try { localStorage.setItem(DB_LAYOUT_KEY, DB_TABLE.on ? 'list' : 'table'); } catch (e) {}
    dbLayoutApply(); renderDBDeck(); dbPoolLayout();
};
// Tisch-Ansicht ohne Deck-Spalte: Name/Speichern/⋯/× kommen in die Suchzeile, Held, Fortschritt und Spielen links ins Dock,
// Meldungen über den Pool. Zurück (Liste oder Sammlung): alles an den alten Platz. Gleiche Elemente – keine doppelten Knöpfe.
// Der Held liegt als Karte auf dem Tisch (dbTableRender); Stern und Spielen stehen neben dem Namen, der Fortschritt als Leiste oben im Dock.
const DB_PLACE = { orig: null };
function dbLayoutPlace() {
    const els = { head: document.querySelector('.db-dh-row.db-deck-only'), prog: document.querySelector('.db-progress-row'),
        fav: document.getElementById('db-fav-btn'), play: document.getElementById('db-save-btn'), warn: document.getElementById('db-warnings') };
    if (!DB_PLACE.orig) DB_PLACE.orig = Object.fromEntries(Object.entries(els).map(([k, e]) => [k, { p: e.parentNode, n: e.nextSibling }]));
    if (DB_TABLE.on && !DBC.on) {
        document.querySelector('.db-toolbar').appendChild(els.head);
        const save = document.getElementById('db-save-only-btn');
        els.head.insertBefore(els.fav, save); els.head.insertBefore(els.play, save);
        // Fortschritt als „Level-Leiste“ 0–60 an der Heldenkarte (dbTableRender hängt ihn dort ein); bis dahin im verborgenen Halter
        (document.querySelector('#db-tbl-area .db-tbl-hero') || document.getElementById('db-tbl-info')).append(els.prog);
        document.querySelector('.db-pool').appendChild(els.warn);
    } else for (const k of ['warn', 'prog', 'play', 'fav', 'head']) {   // in umgekehrter Reihenfolge, damit die gemerkten Nachbarn schon stehen
        const o = DB_PLACE.orig[k]; if (els[k].parentNode !== o.p) o.p.insertBefore(els[k], o.n && o.n.parentNode === o.p ? o.n : null);
    }
}
function dbTableRender(highlightId) {
    const dock = document.getElementById('db-tbl-area'); if (!dock) return;
    document.getElementById('db-table-dock').classList.toggle('full', currentDeckBuilder.cards.length >= 60);   // Heldenbild erst bei vollem Deck
    const counts = {}; currentDeckBuilder.cards.forEach(id => counts[id] = (counts[id] || 0) + 1);
    const hero = dbHero(), key = c => c.type === 'Quest' || c.type === 'Location' ? 'Q' : Math.min(7, c.cost || 0);
    const groups = new Map([0, 1, 2, 3, 4, 5, 6, 7, 'Q'].map(k => [k, []]));
    Object.keys(counts).map(Number).filter(id => CARDS[id])
        .sort((a, b) => DB_TYPES.indexOf(dbTypeOf(CARDS[a])) - DB_TYPES.indexOf(dbTypeOf(CARDS[b])) || CARDS[a].name.localeCompare(CARDS[b].name))
        .forEach(id => groups.get(key(CARDS[id])).push(id));
    const prog = document.querySelector('.db-progress-row');
    if (prog && dock.contains(prog)) document.getElementById('db-tbl-info').appendChild(prog);   // nicht mit wegwerfen
    dock.innerHTML = '';
    // Der Held liegt als erste Karte auf dem Tisch (Gold-Kante); antippen öffnet die Heldenwahl
    const hc = document.createElement('div'); hc.className = 'db-stack db-tbl-hero' + (hero ? '' : ' empty');
    hc.title = hero ? tr`${hero.name} – antippen zum Wechseln` : tr('Held wählen');
    if (hero) { const k2 = document.createElement('div'); k2.className = 'db-stk'; k2.style.setProperty('--i', 0); dbRowArt(k2, hero.id); hc.appendChild(k2); hc.onmouseenter = () => dbHoverShow(hero.id, hc); hc.onmouseleave = dbHoverHide; }
    else hc.innerHTML = `<span>${esc(tr('Held'))}</span>`;
    hc.onclick = () => { dbHoverHide(); openDBHeroPicker(!!DBF.cls); };
    if (prog) hc.appendChild(prog);   // Deck-Fortschritt wie eine Level-Leiste des Helden (0–60)
    dock.appendChild(hc);
    if (!currentDeckBuilder.cards.length) { dock.insertAdjacentHTML('beforeend', `<div class="db-tbl-empty">${esc(tr('Tippe Karten an oder ziehe sie hierher – sie landen als Stapel auf dem Tisch.'))}</div>`); dbTableFit(); return; }
    let target = null;
    // Gruppen je Kosten: die Stapel brechen einzeln um (keine Lücke am Zeilenende); eine Gruppe beginnt mit etwas Abstand
    groups.forEach((ids, k) => {
        if (!ids.length) return;
        const g = document.createElement('div'); g.className = 'db-tbl-grp';
        const row = document.createElement('div'); row.className = 'db-tbl-stacks';
        ids.forEach((id, j) => {
            const c = CARDS[id], cnt = counts[id], st = document.createElement('div');
            st.className = 'db-stack' + (j === 0 ? ' grp-start' : '') + (hero && !dbLegal(c, hero) ? ' illegal' : '') + (id === highlightId ? ' land' : '');
            st.dataset.id = id; st.style.setProperty('--n', Math.min(cnt, 4)); st.title = `${c.name} ×${cnt}`;
            for (let i = Math.min(cnt, 4) - 1; i >= 0; i--) {   // hinterste Kopie zuerst, die vorderste liegt obenauf
                const k2 = document.createElement('div'); k2.className = 'db-stk'; k2.style.setProperty('--i', i);
                dbRowArt(k2, id); st.appendChild(k2);
            }
            if (cnt > 4) st.insertAdjacentHTML('beforeend', `<span class="db-stk-n">×${cnt}</span>`);   // „Unlimited“-Karten
            // − / + auf dem Stapel (Maus: beim Überfahren, Touch: immer sichtbar); + folgt den Deck-Regeln von dbAdd und ist bei der
            // Höchstzahl grau, − bei der letzten Kopie nimmt den Stapel vom Tisch
            const ctl = document.createElement('div'); ctl.className = 'db-stk-ctl';
            ctl.innerHTML = `<button data-a="-" title="${esc(tr('Eine Kopie weniger'))}">−</button><button data-a="+" title="${esc(tr('Eine Kopie mehr'))}">+</button>`;
            ctl.querySelector('[data-a="-"]').onclick = (e) => { e.stopPropagation(); dbHoverHide(); dbRemove(id); };
            const plus = ctl.querySelector('[data-a="+"]'); plus.disabled = cnt >= dbMax(c);
            plus.onclick = (e) => { e.stopPropagation(); dbHoverHide(); DB_TABLE.src = null; dbAdd(id); };
            ctl.onpointerdown = (e) => e.stopPropagation(); ctl.ondragstart = (e) => e.preventDefault();
            st.appendChild(ctl);
            st.onclick = () => dbRemove(id);
            st.onmouseenter = () => dbHoverShow(id, st); st.onmouseleave = dbHoverHide;
            st.oncontextmenu = (e) => e.preventDefault();
            if (!DB_COARSE) { st.draggable = true; st.ondragstart = (e) => { dbHoverHide(); e.dataTransfer.setData('text/x-db-stack', id); e.dataTransfer.effectAllowed = 'move'; }; }
            if (id === highlightId) target = st;
            row.appendChild(st);
        });
        g.appendChild(row); dock.appendChild(g);
    });
    dbTableFit();
    if (typeof coachTableHero === 'function') coachTableHero();   // Held als Deck-Coach (Gesicht), ab 60 Karten
    if (target && DB_TABLE.src) dbFly(DB_TABLE.src, target);
}
// Eine oder mehr Reihen: Kartengröße aus der Dock-Höhe; wenige Karten liegen mit Luft nebeneinander, viele rücken zusammen
// nur leicht. Wäre in einer Reihe mehr als ein Viertel jeder Karte verdeckt, kommt eine weitere Reihe (kleinere Karten, dafür
// mehr von jeder sichtbar); erst wenn auch das nicht reicht, überlappen die Karten stärker (Nutzer 19.12.2026).
// Ab starker Überlappung werden die Karten kleiner (bis zu einer Mindestgröße). Der Held (erstes Element) überlappt nie.
function dbTableFit() {
    const area = document.getElementById('db-tbl-area'); if (!area || !area.clientWidth) return;
    const items = [...area.querySelectorAll('.db-stack')], n = items.length; if (!n) return;
    const cs = getComputedStyle(area), W = area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const H = area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const isG = items.map(e => e.classList.contains('grp-start')), GAP = 6, MIN_STEP = .34, OFF = .035, ONE_ROW = .75;
    // Reihe = Liste von Indizes; Held-Reihe: Held + erster Stapel voll, dann Schritte; sonst erster Stapel voll, dann Schritte
    const rowStep = (row, w, gg) => { const hero = row[0] === 0, k = row.length - (hero ? 1 : 0), g = row.filter(i => isG[i]).length;
        return k > 1 ? (W - (hero ? 2 : 1) * w - g * gg) / (k - 1) : w; };
    const lay = rows => {
        // Höhe je Reihe: Karte (1,4 × Breite) plus drei versetzte Kopien darüber (je OFF × Breite)
        let w = Math.max(40, (H - (rows.length - 1) * GAP) / rows.length / (1.4 + 3 * OFF + .01));
        const steps = gg => Math.min(...rows.map(r => rowStep(r, w, gg)));
        let gg = Math.min(26, w * .18), step = steps(gg);
        if (step < w * .55) { gg = Math.min(gg, 8); step = steps(gg); }
        if (step < w * MIN_STEP) {   // stärker überlappen als ~1/3 Kartenbreite? Dann lieber kleiner
            w = Math.max(Math.min(w, 70), Math.min(...rows.map(r => { const hero = r[0] === 0, k = r.length - (hero ? 1 : 0), g = r.filter(i => isG[i]).length;
                return (W - g * gg) / ((hero ? 2 : 1) + MIN_STEP * Math.max(0, k - 1)); })));
            step = steps(gg);
        }
        step = Math.min(step, w + 18);   // wenige Karten: höchstens etwas Luft dazwischen
        return { rows, w, step, gg, seen: Math.min(step, w) };   // sichtbare Breite je Karte
    };
    const all = items.map((_, i) => i);
    // r Reihen, so gleich lang wie möglich; die Held-Reihe bekommt bei ungleicher Teilung die kürzere (der Held überlappt nicht)
    const split = r => { const out = [], base = Math.floor(n / r), extra = n % r; let p = 0;
        for (let k = 0; k < r; k++) { const len = base + (k >= r - extra ? 1 : 0); out.push(all.slice(p, p + len)); p += len; } return out; };
    let best = lay([all]);
    // Eine Reihe mehr, solange mehr als ein Viertel jeder Karte verdeckt ist und man je Karte in der neuen Aufteilung kaum
    // weniger sieht (kleinere, aber freiere Karten). Die Höhe zieht der Spieler selbst – hoher Kasten = mehr Reihen, größere Karten.
    for (let r = 2; r <= 8 && n >= r * 3 && best.step < best.w * ONE_ROW; r++) {
        const next = lay(split(r)); if (next.seen < best.seen * .8) break; best = next;
    }
    // Feste Reihen (eigene Behälter ohne Umbruch): kein ungewolltes Umbrechen, auch wenn ein Pixel Rundung fehlt
    const old = [...area.children];
    best.rows.forEach(r => { const row = document.createElement('div'); row.className = 'db-tbl-row'; r.forEach(i => row.appendChild(items[i])); area.appendChild(row); });
    old.forEach(e => { if (e.classList.contains('db-tbl-empty')) area.querySelector('.db-tbl-row')?.appendChild(e); else if (e.parentNode === area && !e.classList.contains('db-stack') && !e.querySelector('.db-stack')) e.remove(); });   // nur leere alte Behälter (Held/Stapel stecken schon in den Reihen)
    area.classList.toggle('two', best.rows.length > 1);
    area.style.setProperty('--cw', best.w.toFixed(1) + 'px');
    area.style.setProperty('--mr', (best.step - best.w).toFixed(1) + 'px');
    area.style.setProperty('--gg', best.gg.toFixed(1) + 'px');
    if (typeof coachOpen === 'function' && coachOpen()) coachPlace();   // Sprechblase folgt dem Helden (Dock-Höhe, Fenster)
    area.style.setProperty('--off', (-Math.max(3, best.w * OFF)).toFixed(1) + 'px');   // mind. 3 px: Kopien noch zählbar
}
// Dock-Höhe selbst ziehen: Griff oben am Dock (Lasche mit Linien, Zeiger ↕), Grenzen: mind. 140 px, darüber bleiben
// mind. 220 px für die Kartenliste. Gemerkt als Anteil der Pool-Höhe (passt so zu jeder Fenstergröße); Doppelklick = Standard.
(function () {
    const KEY = 'wow_tcg_db_dock_h', dock = document.getElementById('db-table-dock'), grip = document.getElementById('db-dock-grip');
    try { const v = +localStorage.getItem(KEY); if (v > 0) dock.style.setProperty('--dock-h', v + '%'); } catch (e) {}
    grip.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return; e.preventDefault(); grip.setPointerCapture(e.pointerId);
        const pool = dock.parentElement, y0 = e.clientY, h0 = dock.offsetHeight; dock.classList.add('resizing');
        const move = (ev) => { const ph = pool.clientHeight, hh = Math.max(140, Math.min(ph - 220, h0 - (ev.clientY - y0)));
            dock.style.setProperty('--dock-h', (hh / ph * 100).toFixed(2) + '%'); };
        const up = () => { grip.removeEventListener('pointermove', move); dock.classList.remove('resizing');
            try { localStorage.setItem(KEY, parseFloat(dock.style.getPropertyValue('--dock-h')) || ''); } catch (e) {} dbPoolLayout(); };
        grip.addEventListener('pointermove', move);
        grip.addEventListener('pointerup', up, { once: true }); grip.addEventListener('pointercancel', up, { once: true });
    });
    grip.ondblclick = () => { dock.style.removeProperty('--dock-h'); try { localStorage.removeItem(KEY); } catch (e) {} dbPoolLayout(); };
})();
if (window.ResizeObserver) new ResizeObserver(() => { if (DB_TABLE.on) dbTableFit(); }).observe(document.getElementById('db-tbl-area'));
// Flug von der Pool-Karte zum Stapel: ein Bild fliegt (transform), der Stapel federt beim Landen
function dbFly(tile, target) {
    const img = tile.querySelector('img.card-image-layer'), a = tile.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!img || !a.width || !b.width) return;
    const f = document.createElement('div'); f.className = 'db-fly';
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;background-image:url("${img.currentSrc || img.src}")`;
    document.getElementById('deck-builder-modal').appendChild(f);   // im Builder-Fenster, sonst liegt sie unter ihm (z-index)
    const dx = b.left - a.left, dy = b.top - a.top, s = b.width / a.width;
    f.animate([{ transform: 'translate(0,0) scale(1) rotate(0)' }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(${(1 + s) / 2}) rotate(-6deg)`, offset: .55 },
        { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(0)` }], { duration: 380, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = () => f.remove();
}
// Ziehen: Pool-Karte auf den Tisch bzw. die Liste = hinzufügen; Stapel in den Pool = eine Kopie weg
(function () {
    const drop = (el, type, act) => {
        el.addEventListener('dragover', e => { if (e.dataTransfer.types.includes(type)) { e.preventDefault(); el.classList.add('drop'); } });
        el.addEventListener('dragleave', e => { if (!el.contains(e.relatedTarget)) el.classList.remove('drop'); });
        el.addEventListener('drop', e => { el.classList.remove('drop'); const id = +e.dataTransfer.getData(type); if (id && CARDS[id]) { e.preventDefault(); act(id); } });
    };
    drop(document.getElementById('db-table-dock'), 'text/x-db-card', dbAdd);
    drop(document.getElementById('db-deck-cards'), 'text/x-db-card', dbAdd);
    drop(document.getElementById('db-pool-cards'), 'text/x-db-stack', dbRemove);
})();

// --- TESTMATCH: eigenes Deck und Gegner-Deck wählen (Menü „Tests“), gemerkt in localStorage.
// Gilt nur für „Spielen“ hier (nicht für „Neues Spiel“); leer = Zufall. "Simulieren": CPU vs CPU nur mit diesen beiden Decks.
const TM_KEY = 'wow_tcg_test_decks';
function testMatchDecks() {
    let v = {}; try { v = JSON.parse(localStorage.getItem(TM_KEY) || '{}') || {}; } catch (e) {}
    const ok = id => pickDeck(id) && String(id).startsWith('custom_');                   // Start-Decks gibt es in der Auswahl nicht mehr
    return { p: ok(v.p) ? v.p : '', o: ok(v.o) ? v.o : '' };
}
(function () {
    // Zwei Deck-Schaltflächen: Klick öffnet die Deck-Übersicht zur Auswahl (mit „Zufall“)
    const sp = document.getElementById('tm-deck-p'), so = document.getElementById('tm-deck-o');
    const fill = () => { const cur = testMatchDecks(); deckSlotButton(sp, pickDeck(cur.p)); deckSlotButton(so, pickDeck(cur.o)); };
    const set = (k, d) => { const cur = testMatchDecks(); cur[k] = d ? d.id : ''; try { localStorage.setItem(TM_KEY, JSON.stringify(cur)); } catch (e) {} fill(); };
    window.addEventListener('load', fill);   // pickDeck steht erst in main.js (lädt danach)
    sp.onclick = () => openDeckOverview({ title: tr('Dein Deck'), random: true, current: testMatchDecks().p, pick: d => set('p', d) });
    so.onclick = () => openDeckOverview({ title: tr('Gegner-Deck'), random: true, current: testMatchDecks().o, pick: d => set('o', d) });
    document.getElementById('tm-play').onclick = () => confirmLeaveGame(() => { const tm = testMatchDecks(); document.getElementById("log-area").innerHTML = ""; initGame(tm.p || null, tm.o || null); });
    document.getElementById('tm-sim').onclick = () => {
        const tm = testMatchDecks();
        const a = pickDeck(tm.p), b = pickDeck(tm.o);
        if (!a || !b) { showToast(tr('Wähle zuerst beide Decks (nicht Zufall).'), false, 3000); return; }
        uiAskNumber(tr('Testmatch-Simulation'), tr`Wie viele Spiele? ${a.name} gegen ${b.name}, beide Reihenfolgen (Standard: 100)`, 100, 1,
            n => runSimulation(Math.ceil(n / 2), [], tr`Testmatch: ${a.name} vs ${b.name}`, [[a, b], [b, a]]).catch(e => console.error(e)));
    };
    // Versteckt für Tests: CPU-Spielstil je Spieler erzwingen (ai.js AI_PERSONA_FORCE, gemerkt in localStorage) – gilt ab der
    // nächsten Partie bzw. Simulation; Zufällig = normal (zum Deck passender Zufallsstil)
    for (const pid of [1, 2]) {
        const sel = document.getElementById('tm-persona-' + pid); if (!sel) continue;
        sel.innerHTML = `<option value="">${esc(tr('Zufällig'))}</option>` + Object.keys(AI_PERSONAS).map(k => `<option value="${k}">${k}</option>`).join('');
        const mark = () => { sel.style.borderColor = sel.value ? '#fbbf24' : ''; };
        sel.value = AI_PERSONA_FORCE[pid] || ''; mark();
        sel.onchange = () => { aiPersonaForceSet(pid, sel.value); mark(); };
    }
})();

// --- DECK-SICHERUNG: eigene Decks liegen im localStorage des Browsers (je Gerät und Adresse).
// "Sichern" speichert sie als JSON-Datei, "Wiederherstellen" ergänzt sie daraus (gleiche ID = überschreiben).
// Zusätzlich bittet das Spiel den Browser, den Speicher nicht automatisch zu räumen (Storage API persist).
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
document.getElementById('deck-backup-btn').onclick = () => {
    const list = loadCustomDecks(), coll = collHas() ? collLoad() : null;   // die Sammlung kommt mit in die Datei
    if (!list.length && !coll) { showToast(tr('Keine eigenen Decks zum Sichern.'), false, 3000); return; }
    const blob = new Blob([JSON.stringify({ app: 'wow-tcg', saved: new Date().toISOString(), decks: list, ...(coll ? { collection: coll } : {}) }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `wow_tcg_decks_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast(tr`${list.length} Decks gesichert`, false, 3000);
};
document.getElementById('deck-restore-btn').onclick = () => document.getElementById('deck-restore-file').click();
document.getElementById('deck-restore-file').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let decks, coll = null;
    try { const j = JSON.parse(await f.text()); decks = Array.isArray(j) ? j : j.decks; coll = !Array.isArray(j) && j.collection; } catch (err) { decks = null; }
    decks = (decks || []).filter(d => d && d.id && CARDS[d.hero] && Array.isArray(d.cards));
    // Sammlung aus der Sicherung: je Karte die größere Anzahl (nichts geht verloren)
    if (coll && typeof coll === 'object') {
        const c = collLoad(); let k = 0;
        for (const [id, n] of Object.entries(coll)) if (n > (c[id] || 0)) { c[id] = Math.floor(n); k++; }
        if (k) { collSave(); showToast(tr`Sammlung wiederhergestellt (${k} Karten ergänzt)`, false, 3000); }
        if (!decks.length) return;
    }
    if (!decks.length) { showToast(tr('Keine Decks in dieser Datei gefunden.'), false, 3000); return; }
    const list = loadCustomDecks();
    decks.forEach(d => { const i = list.findIndex(x => x.id === d.id); if (i >= 0) list[i] = d; else list.push(d); });
    if (saveCustomDecks(list)) { showToast(tr`${decks.length} Decks wiederhergestellt`, false, 3000); openDeckOverview(); }
};
