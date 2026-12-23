// --- ÖFFENTLICHE DECKS (Public Decks) ---
// Im Deck-Builder „Veröffentlichen“: das Deck landet auf dem Server (Durable Object "Decks" im Worker wowtcg-net, server/net/worker.js;
// erreichbar unter /pdeck über die Pages-Funktion server/pages/functions/pdeck). Gespeichert wird nur Name, Ersteller (optional),
// Held und die Karten kompakt ("id36*n,…", pubEncode). Andere Spieler finden die Decks in der Deck-Übersicht im Ordner
// „Öffentliche Decks“; Aufrufe zählen je Spieler (zufällige Kennung pubUid) einmal.
// Bearbeiten/Zurückziehen: beim Veröffentlichen erzeugt das Spiel einen zufälligen Schlüssel und merkt ihn sich hier im Browser
// (PUB_OWN_KEY: öffentliche ID → { k, d: lokale Deck-ID }). Nur mit ihm nimmt der Server Änderungen an. Er geht nicht über den
// Deck-Abgleich auf andere Geräte und nicht ins Deck-Archiv.
const PUB_SRV_KEY = 'wow_tcg_pub_server', PUB_OWN_KEY = 'wow_tcg_pub_own', PUB_CREATOR_KEY = 'wow_tcg_pub_creator', PUB_UID_KEY = 'wow_tcg_uid';
const PUB_NAME_MAX = 40, PUB_CREATOR_MAX = 24;
const PUB = { list: null, err: null, loading: null, t: 0, sort: 'top', viewed: new Set() };
function pubLsGet(k, def) { try { const v = localStorage.getItem(k); return v == null ? def : v; } catch (e) { return def; } }
function pubLsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
// Server: ?pdeck=… oder localStorage (Entwicklung: http://127.0.0.1:8787/pdeck), auf Cloudflare Pages dieselbe Domain, sonst wowtcg.pages.dev
function pubServer() {
    let o = null;
    try { o = new URLSearchParams(location.search).get('pdeck'); if (o) localStorage.setItem(PUB_SRV_KEY, o); else o = localStorage.getItem(PUB_SRV_KEY); } catch (e) {}
    if (o) return o.replace(/\/$/, '');
    try { if (/\.pages\.dev$/.test(location.hostname)) return location.origin + '/pdeck'; } catch (e) {}
    return 'https://wowtcg.pages.dev/pdeck';
}
const pubRand = n => { let s = ''; while (s.length < n) s += Math.random().toString(36).slice(2); return s.slice(0, n); };
// Anonyme Kennung dieses Browsers – nur fürs Zählen der Aufrufe (jeder Spieler zählt je Deck einmal)
function pubUid() { let u = pubLsGet(PUB_UID_KEY, ''); if (!/^[a-z0-9]{8,16}$/.test(u)) { u = pubRand(12); pubLsSet(PUB_UID_KEY, u); } return u; }
function pubOwn() { try { return JSON.parse(pubLsGet(PUB_OWN_KEY, '{}')) || {}; } catch (e) { return {}; } }
function pubOwnSave(o) { pubLsSet(PUB_OWN_KEY, JSON.stringify(o)); }
// Eigene Veröffentlichung eines lokalen Decks: [öffentliche ID, { k, d }] oder null
function pubOwnOf(localId) { if (!localId) return null; const e = Object.entries(pubOwn()).find(([, v]) => v && v.d === localId); return e ? [+e[0], e[1]] : null; }
const pubIsMine = pid => !!pubOwn()[pid];

// Karten kompakt: je Karte "id36" (Karten-ID zur Basis 36) und "*n" für die Anzahl, wenn mehr als 1 – nach ID sortiert, mit Komma
function pubEncode(cards) {
    const n = new Map(); cards.forEach(id => n.set(+id, (n.get(+id) || 0) + 1));
    return [...n.keys()].sort((a, b) => a - b).map(id => id.toString(36) + (n.get(id) > 1 ? '*' + n.get(id) : '')).join(',');
}
function pubDecode(str) {
    const out = [];
    for (const tok of String(str || '').split(',')) {
        const m = /^([0-9a-z]+)(?:\*(\d+))?$/.exec(tok); if (!m) continue;
        const id = parseInt(m[1], 36); for (let i = 0; i < (m[2] ? +m[2] : 1); i++) out.push(id);
    }
    return out;
}

// --- Namensvorschlag: bis zu drei passende Merkmale (Volk, Talentbaum, Thema, Tempo) und der kurze Heldenname ---
// Klasse und Fraktion nur im Notfall (sieht man an der Deckbox). Merkmale bleiben englisch (Spielbegriffe wie Aggro, Control).
const PUB_TITLES = new Set(['lady', 'lord', 'king', 'queen', 'prince', 'princess', 'high', 'highlord', 'archmage', 'archbishop', 'archdruid', 'captain', 'general',
    'sir', 'master', 'grand', 'overlord', 'warchief', 'chieftain', 'chief', 'bishop', 'father', 'mother', 'brother', 'sister', 'the', 'commander', 'elder',
    'marshal', 'field', 'admiral', 'baron', 'baroness', 'count', 'countess', 'duke', 'magister', 'priestess', 'warlord', 'apothecary', 'deacon',
    'anchorite', 'farseer', 'seer', 'battlemaster', 'ambassador', 'lieutenant', 'sergeant', 'champion', 'crusader', 'scout', 'doctor', 'professor',
    'ringleader', 'warmaster', 'spellweaver', 'witch', 'argent', 'confessor', 'imp', 'plague', 'dark', 'magus', 'sniper', 'pharaoh', 'guardian']);
// Kurzname: ohne Zusatz nach Komma, „the“, „of“; Titel vorne überspringen („Lady Liadrin“ → Liadrin); ohne Titel bei drei und mehr Wörtern das letzte („Mojo Mender Ja'nah“ → Ja'nah)
function pubHeroShort(hero) {
    if (!hero) return '';
    const w = String(hero.name).replace(/"[^"]*"\s*/g, '').split(',')[0].replace(/\s+(the|of)\s.*$/i, '').trim().split(/\s+/);    // „Omedus the Punisher“ → Omedus
    const i = w.findIndex(x => !PUB_TITLES.has(x.toLowerCase()));
    return i < 0 ? w[w.length - 1] : i === 0 && w.length >= 3 ? w[w.length - 1] : w[i];
}
// Völker: Verbündete dieses Volks zählen immer; spielbare Völker auch über Namen/Text (Stadt, Volksname), andere nur über „<Volk> ally/allies“
const PUB_RACES = [
    ['Human', /\b(Humans?|Stormwind|Elwynn|Westfall)\b/], ['Dwarf', /\b(Dwarf|Dwarves|Dwarven|Ironforge|Bronzebeard|Wildhammer)\b/],
    ['Gnome', /\b(Gnomes?|Gnomish|Gnomeregan)\b/], ['Night Elf', /\b(Night Elf|Night Elves|Darnassus|Darnassian|Kaldorei|Teldrassil)\b/],
    ['Draenei', /\b(Draenei|Exodar)\b/], ['Worgen', /\b(Worgen|Gilneas|Gilnean)\b/], ['Orc', /\b(Orcs?|Orcish|Orgrimmar)\b/],
    ['Troll', /\b(Trolls?|Darkspear|Sen'jin)\b/], ['Tauren', /\b(Tauren|Thunder Bluff|Mulgore)\b/], ['Undead', /\b(Undead|Forsaken|Undercity)\b/],
    ['Blood Elf', /\b(Blood Elf|Blood Elves|Silvermoon|Sin'dorei)\b/], ['Goblin', /\b(Goblins?|Bilgewater|Kezan)\b/], ['Pandaren', /\b(Pandaren)\b/],
    ['Demon', /\bDemon (ally|allies)\b/], ['Dragonkin', /\bDragonkin\b/], ['Elemental', /\bElemental (ally|allies)\b/], ['Murloc', /\bMurlocs?\b/],
    ['Mechanical', /\bMechanical (ally|allies)\b/], ['Beast', /\bBeast (ally|allies)\b/],
];
function pubDeckTraits(heroId, cards) {
    const hero = CARDS[heroId], cs = cards.map(id => CARDS[id]).filter(Boolean), out = [];
    if (!cs.length) return out;
    const nonQ = cs.filter(c => c.type !== 'Quest' && c.type !== 'Location'), N = Math.max(1, nonQ.length);
    const allies = cs.filter(c => c.type === 'Ally'), abil = cs.filter(c => c.type === 'Ability');
    const weapons = cs.filter(c => c.type === 'Weapon').length, gear = cs.filter(c => ['Weapon', 'Armor', 'Item'].includes(c.type)).length;
    const quests = cs.filter(c => c.type === 'Quest').length, avg = nonQ.reduce((a, c) => a + (c.cost || 0), 0) / N, aShare = allies.length / N;
    // Tempo (genau eines): Rush, Aggro, Control oder Midrange
    if (avg <= 2.3 && aShare >= 0.4) out.push({ k: 'speed', n: 'Rush', s: 0.9 });
    else if (avg <= 2.9 && aShare >= 0.35) out.push({ k: 'speed', n: 'Aggro', s: 0.8 });
    else if (avg >= 3.6 || (aShare <= 0.2 && abil.length >= 28)) out.push({ k: 'speed', n: 'Control', s: 0.75 });
    else out.push({ k: 'speed', n: 'Midrange', s: 0.3 });
    // Talent: viele Talent-Karten einer Richtung oder viele Fähigkeiten aus einem Talentbaum
    const spec = {}, school = {};
    cs.forEach(c => { const t = cardTalentSpec(c); if (t && t !== 'Traitor') spec[t] = (spec[t] || 0) + 1; });
    abil.forEach(c => { if (c.school && c.school !== 'Traitor') school[c.school] = (school[c.school] || 0) + 1; });
    const tal = {};
    for (const [t, n] of Object.entries(spec)) if (n >= 4) tal[t] = Math.max(tal[t] || 0, n / 8);
    for (const [t, n] of Object.entries(school)) if (n >= 10 && n >= abil.length * 0.45) tal[t] = Math.max(tal[t] || 0, n / 20);
    const tBest = Object.entries(tal).sort((a, b) => b[1] - a[1])[0];
    if (tBest) out.push({ k: 'talent', n: tBest[0], s: Math.min(1.2, tBest[1]) });
    // Volk: Verbündete des Volks, dazu Karten, die es nennen (Stormwind, Menschen-Quests …)
    const race = {};
    cs.forEach(c => {
        const types = ' ' + (c.allyTypes || []).join(' ') + ' ', txt = c.name + ' ' + (c.text || '');
        for (const [r, re] of PUB_RACES) if (types.includes(' ' + r + ' ') || re.test(txt)) { race[r] = (race[r] || 0) + 1; break; }
    });
    const rBest = Object.entries(race).sort((a, b) => b[1] - a[1])[0];
    if (rBest && rBest[1] >= 12) out.push({ k: 'race', n: rBest[0], s: Math.min(1.2, rBest[1] / 24) });
    // Thema
    const pets = allies.filter(c => c.isPet).length, big = allies.filter(c => (c.cost || 0) >= 6).length;
    if (pets >= 10) out.push({ k: 'theme', n: 'Pets', s: pets / 16 });
    if (big >= 8) out.push({ k: 'theme', n: 'Monster', s: big / 12 });
    if (aShare >= 0.6) out.push({ k: 'theme', n: 'Allies', s: (aShare - 0.45) * 2.5 });
    if (weapons >= 10) out.push({ k: 'theme', n: 'Weapons', s: weapons / 16 });
    else if (gear >= 14) out.push({ k: 'theme', n: 'Gear', s: gear / 18 });
    if (quests >= 14) out.push({ k: 'theme', n: 'Quest', s: quests / 18 });                    // 8–12 Quests hat fast jedes Deck
    if (hero) {                                                                              // Notfall: Klasse, sonst Fraktion
        if (hero.class && DB_CLASSES.includes(hero.class)) out.push({ k: 'class', n: hero.class, s: 0.05 });
        else if (hero.faction && hero.faction !== 'Neutral') out.push({ k: 'faction', n: hero.faction, s: 0.04 });
    }
    return out;
}
function pubSuggestName(heroId, cards) {
    const hero = CARDS[heroId], short = pubHeroShort(hero), traits = pubDeckTraits(heroId, cards);
    const ORDER = ['race', 'talent', 'theme', 'class', 'faction', 'speed'];
    let pick = traits.filter(t => t.s >= 0.25).sort((a, b) => b.s - a.s);
    const strong = pick.filter(t => t.k !== 'class' && t.k !== 'faction');
    pick = (strong.length >= 2 ? strong : pick).slice(0, 3);                                 // Klasse/Fraktion nur, wenn sonst kaum etwas passt
    const name = p => [short, p.slice().sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k)).map(t => t.n).join(' ')].filter(Boolean).join(' – ');
    while (pick.length > 1 && name(pick).length > 32) pick = pick.slice(0, -1);
    return name(pick) || (hero ? hero.name : 'Deck');
}

// --- Prüfen vor dem Veröffentlichen ---
const pubDefaultName = hero => hero ? `${hero.class || hero.faction} – ${hero.name}` : '';
function pubNameErr(nm, creator) {
    const e = [];
    if (!nm) e.push(tr('Das Deck braucht einen Namen.'));
    else if (nm.length < 3) e.push(tr('Der Deckname ist zu kurz (mindestens 3 Zeichen).'));
    else if (nm.length > PUB_NAME_MAX) e.push(tr`Der Deckname ist zu lang (höchstens ${PUB_NAME_MAX} Zeichen).`);
    else if (typeof profanityHit === 'function' && profanityHit(nm)) e.push(tr('Der Deckname enthält ein unerlaubtes Wort.'));
    if (creator.length > PUB_CREATOR_MAX) e.push(tr`Dein Name ist zu lang (höchstens ${PUB_CREATOR_MAX} Zeichen).`);
    else if (creator && typeof profanityHit === 'function' && profanityHit(creator)) e.push(tr('Dein Name enthält ein unerlaubtes Wort.'));
    return e;
}
function pubProblems(nm, creator) {
    const errs = [], warns = [], hero = dbHero(), cards = currentDeckBuilder.cards, n = cards.length;
    if (!hero) errs.push(tr('Kein Held gewählt.'));
    if (n < 60) errs.push(tr`Nur ${n} von 60 Karten – ein Deck braucht mindestens 60.`);
    const ids = [...new Set(cards)], unknown = ids.filter(id => !CARDS[id] || CARDS[id].isToken || CARDS[id].type === 'Hero');
    if (unknown.length) errs.push(tr`${unknown.length} Karte(n) dürfen nicht ins Deck (Token oder Held).`);
    if (hero) {
        const bad = ids.filter(id => CARDS[id] && !unknown.includes(id) && !dbLegal(CARDS[id], hero));
        if (bad.length) errs.push(tr`${bad.length} Karte(n) passen nicht zu ${hero.name}: ${bad.slice(0, 3).map(id => CARDS[id].name).join(', ')}${bad.length > 3 ? ' …' : ''}`);
        const mix = talentMixErr(hero, cards); if (mix) errs.push(tr`Talente mehrerer Richtungen (${mix.join(', ')}) – ${hero.name} darf nur eine.`);
        if (factionMixErr(hero, cards)) errs.push(tr`${hero.name} darf Alliance- oder Horde-Karten spielen, aber nicht beide.`);
    }
    const over = ids.filter(id => CARDS[id] && cards.filter(x => x === id).length > dbMax(CARDS[id]));
    if (over.length) errs.push(tr`Mehr als 4 Kopien: ${over.slice(0, 3).map(id => CARDS[id].name).join(', ')}`);
    errs.push(...pubNameErr(nm, creator));
    if (hero && nm && nm === pubDefaultName(hero)) errs.push(tr('Gib dem Deck einen eigenen Namen (oder nimm den Vorschlag).'));
    const issues = ids.filter(id => typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[id]);
    if (issues.length) warns.push(tr`Im Spiel nicht vollständig umgesetzt (⚠): ${issues.map(id => CARDS[id].name).join(', ')}`);
    if (n > 60) warns.push(tr`${n} Karten – mehr als 60 sind erlaubt, machen das Deck aber unbeständiger.`);
    return { errs, warns };
}

// --- Server ---
async function pubReq(op, body) {
    try {
        const r = await fetch(pubServer() + (op ? '/' + op : ''), body ? { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) } : { cache: 'no-store' });
        let j = null; try { j = await r.json(); } catch (e) {}
        return { status: r.status, ok: r.ok, j: j || {} };
    } catch (e) { return { status: 0, ok: false, j: { err: 'net' } }; }
}
const PUB_ERR = () => ({
    net: tr('Server nicht erreichbar – bist du online?'), rate: tr('Zu viele Versuche – bitte in ein paar Minuten noch einmal.'),
    name: tr`Der Deckname muss 3 bis ${PUB_NAME_MAX} Zeichen haben.`, creator: tr`Dein Name darf höchstens ${PUB_CREATOR_MAX} Zeichen haben.`,
    bad_name: tr('Der Deckname enthält ein unerlaubtes Wort.'), bad_creator: tr('Dein Name enthält ein unerlaubtes Wort.'),
    cards: tr('Die Kartenliste ist ungültig (mindestens 60 Karten).'), hero: tr('Kein gültiger Held.'), full: tr('Der Server ist voll.'),
    key: tr('Dieses öffentliche Deck wurde auf einem anderen Gerät veröffentlicht.'), gone: tr('Dieses Deck ist nicht mehr öffentlich.'), off: tr('Öffentliche Decks sind gerade nicht verfügbar.'),
});
const pubErrText = r => r.j.err === 'dup' ? tr`Genau dieses Deck ist schon öffentlich: „${r.j.nm}“.` : PUB_ERR()[r.j.err] || tr`Fehler ${r.status}`;
// Liste vom Server (höchstens alle 30 s neu); Decks mit unbekanntem Helden fallen weg, unbekannte Karten werden ausgelassen
function pubLoad(force = false) {
    if (PUB.loading) return PUB.loading;
    if (!force && PUB.list && Date.now() - PUB.t < 30000) return Promise.resolve(PUB.list);
    PUB.loading = pubReq('', null).then(r => {
        PUB.loading = null;
        if (!r.ok || !Array.isArray(r.j.d)) { PUB.err = pubErrText(r); return PUB.list; }
        PUB.err = null; PUB.t = Date.now();
        PUB.list = r.j.d.filter(x => CARDS[x[3]] && CARDS[x[3]].type === 'Hero').map(([pid, nm, cr, h, c, v, ct, mt]) => {
            const hero = CARDS[h], all = pubDecode(c), cards = all.filter(id => CARDS[id]);
            return { id: 'pub_' + pid, pid, name: nm, by: cr || '', hero: h, faction: hero.faction, class: hero.class, cards, views: v | 0, ct, mt, pub: true,
                ...(cards.length < all.length ? { miss: [tr`${all.length - cards.length} unbekannte Karte(n)`] } : {}) };
        });
        // Eigene Veröffentlichungen, die es auf dem Server nicht mehr gibt, vergessen
        const own = pubOwn(), have = new Set(PUB.list.map(d => d.pid)); let ch = false;
        for (const pid of Object.keys(own)) if (!have.has(+pid)) { delete own[pid]; ch = true; }
        if (ch) pubOwnSave(own);
        return PUB.list;
    });
    return PUB.loading;
}
// Aufruf zählen (eigene Decks nicht; je Deck einmal je Sitzung – der Server zählt je Spieler ohnehin nur einmal)
function pubView(deck) {
    if (!deck || !deck.pub || deck.metaKey || PUB.viewed.has(deck.pid) || pubIsMine(deck.pid)) return;
    PUB.viewed.add(deck.pid);
    pubReq('view', { id: deck.pid, u: pubUid() }).then(r => { if (r.ok && r.j.v != null) deck.views = r.j.v; });
}
// Öffentliches Deck in die eigenen Decks übernehmen (ID custom_pub_<id>); vorhandenes bleibt unverändert.
// Rückgabe: das lokale Deck (added = neu übernommen) oder null
// Schon vorhandene eigene Fassung eines öffentlichen Decks (übernommenes Meta-Deck, eigenes Original, früher übernommen) oder null
function pubLocal(deck, list = loadCustomDecks()) {
    const own = pubOwn()[deck.pid];
    if (deck.metaKey) { const m = list.find(d => d.id === 'custom_meta_' + deck.metaKey); if (m) return m; }   // Meta-Deck: das schon übernommene öffnen
    if (own && list.some(d => d.id === own.d)) return list.find(d => d.id === own.d);                       // eigenes Deck: das Original öffnen
    return list.find(d => d.id === 'custom_pub_' + deck.pid) || null;
}
function pubImport(deck) {
    const list = loadCustomDecks(), have = pubLocal(deck, list), id = 'custom_pub_' + deck.pid;
    if (have) return { ...have, added: false };
    const d = { id, hero: deck.hero, faction: deck.faction, class: deck.class, name: deck.name, cards: [...deck.cards], ...(deck.by ? { by: deck.by } : {}) };   // Ersteller: im Deck-Builder „von …“
    if (!saveCustomDecks([...list, d])) return null;
    const after = loadCustomDecks();
    const got = after.find(x => x.id === id);
    return got ? { ...got, added: true } : { ...(after.find(x => !isTourneyDeck(x) && deckSig(x) === deckSig(d)) || d), added: false };   // gleiches Deck schon vorhanden (deckDedup)
}
// Solange es kaum öffentliche Decks gibt: die 100 Meta-Decks (js/metadecks.js) als öffentliche Decks von „tcgbrowser“,
// Aufrufe = Zahl der Decks im Archetyp (Meta-Bericht), Datum = 1. Januar des letzten Jahres (älter als echte Veröffentlichungen)
let PUB_META = null;
function pubMetaDecks() {
    if (PUB_META) return PUB_META;
    if (typeof META_DECKS === 'undefined' || typeof metaDeckBuild !== 'function' || typeof CARDS === 'undefined') return [];
    PUB_META = META_DECKS.map((m, i) => {
        const d = metaDeckBuild(m); if (!d) return null;
        const y = +String(m.years || '').split(/[–-]/).pop() || 2013;
        return { id: 'pub_meta_' + m.key, pid: 'meta_' + m.key, metaKey: m.key, name: m.name, by: 'tcgbrowser', hero: d.hero, faction: d.faction, class: d.class,
            cards: d.cards, views: m.decks | 0, ct: Date.UTC(y, 0, 1) - i, mt: 0, pub: true };
    }).filter(Boolean);
    return PUB_META;
}
const pubAll = () => [...(PUB.list || []), ...pubMetaDecks()];
const pubByViews = (a, b) => b.views - a.views || b.ct - a.ct;
// Ordner für die Deck-Übersicht (features.js openDeckOverview): wie der Meta-Ordner (Filter Klasse/Fraktion/Epoche), Reihenfolge nach PUB.sort
function pubFolder(onLoad) {
    if (!PUB.list || Date.now() - PUB.t > 30000) pubLoad().then(() => onLoad && onLoad());
    const own = pubOwn(), all = pubAll();
    const list = (PUB.sort === 'mine' ? all.filter(d => own[d.pid]) : PUB.sort === 'new' ? all.filter(d => !d.metaKey) : all.slice()).filter(d => !PUB.by || d.by === PUB.by);   // PUB.by: nur ein Ersteller   // „Neu“: nur echte Veröffentlichungen
    list.sort(PUB.sort === 'new' ? (a, b) => b.ct - a.ct : pubByViews);
    return { key: 'pub', meta: true, pub: true, loading: !all.length && !PUB.list && !PUB.err, err: !all.length && !PUB.list && PUB.err, total: all.length,
        decks: list.map((d, i) => ({ deck: d, m: { place: i, cls: d.class || '' } })) };
}

// --- Fenster „Deck veröffentlichen“ (Deck-Builder) ---
function pubModal() {
    let m = document.getElementById('pub-modal'); if (m) return m;
    m = document.createElement('div'); m.id = 'pub-modal';
    m.innerHTML = `<div class="modal-box">
        <h3 id="pub-title"></h3>
        <div id="pub-status" class="db-dim"></div>
        <label class="pub-lbl" for="pub-name">${esc(tr('Deckname'))}</label>
        <input type="text" id="pub-name" maxlength="${PUB_NAME_MAX}" autocomplete="off" spellcheck="false">
        <div class="pub-suggest"><span class="db-dim">${esc(tr('Vorschlag:'))}</span> <button id="pub-sugg" title="${esc(tr('Vorschlag übernehmen'))}"></button></div>
        <label class="pub-lbl" for="pub-creator">${esc(tr('Dein Name (optional, öffentlich sichtbar)'))}</label>
        <input type="text" id="pub-creator" maxlength="${PUB_CREATOR_MAX}" autocomplete="off" spellcheck="false" placeholder="${esc(tr('leer = ohne Namen'))}">
        <ul id="pub-problems"></ul>
        <div class="db-dim pub-note">${esc(tr('Veröffentlicht werden Held, Karten, Deckname und dein Name. Das Sideboard bleibt privat.'))}</div>
        <div class="pub-actions"><button id="pub-del" class="danger"></button><span></span><button id="pub-cancel">${esc(tr('Abbrechen'))}</button><button id="pub-ok" class="success"></button></div>
    </div>`;
    document.body.appendChild(m);
    const close = () => { m.style.display = 'none'; };
    m.addEventListener('click', e => { if (e.target === m) close(); });
    m.querySelector('#pub-cancel').onclick = close;
    m.querySelector('#pub-name').oninput = () => pubCheck();
    m.querySelector('#pub-creator').oninput = () => pubCheck();
    m.querySelector('#pub-sugg').onclick = () => { m.querySelector('#pub-name').value = m.querySelector('#pub-sugg').textContent; pubCheck(); };
    m.querySelector('#pub-ok').onclick = pubPublish;
    m.querySelector('#pub-del').onclick = pubWithdraw;
    m.addEventListener('keydown', e => { if (e.key === 'Escape') close(); else if (e.key === 'Enter' && e.target.tagName === 'INPUT') pubPublish(); });
    return m;
}
const pubVals = () => ({ nm: document.getElementById('pub-name').value.replace(/\s+/g, ' ').trim(), cr: document.getElementById('pub-creator').value.replace(/\s+/g, ' ').trim() });
// Probleme live anzeigen: Fehler (rot) sperren den Knopf, Hinweise (gelb) nicht
function pubCheck(extraErr) {
    const { nm, cr } = pubVals(), { errs, warns } = pubProblems(nm, cr), ul = document.getElementById('pub-problems');
    if (extraErr) errs.unshift(extraErr);
    ul.innerHTML = errs.map(t => `<li class="bad">⚠ ${esc(t)}</li>`).join('') + warns.map(t => `<li class="warn">${esc(t)}</li>`).join('');
    document.getElementById('pub-ok').disabled = errs.length > 0 || !!document.getElementById('pub-modal').dataset.busy;
    return errs.length === 0;
}
function pubOpen() {
    if (currentDeckBuilder.cards.some(CU.is) || currentDeckBuilder.side.some(CU.is)) { dbFlash(tr('Decks mit angepassten Karten lassen sich nicht veröffentlichen.')); return; }
    const m = pubModal(), hero = dbHero(), own = pubOwnOf(currentDeckBuilder.id), pd = own && PUB.list && PUB.list.find(d => d.pid === own[0]);
    delete m.dataset.busy; delete m.dataset.sure;
    const cur = (currentDeckBuilder.name || '').trim(), sugg = hero ? pubSuggestName(hero.id, currentDeckBuilder.cards) : '';
    document.getElementById('pub-title').textContent = own ? tr('Öffentliches Deck') : tr('Deck veröffentlichen');
    document.getElementById('pub-name').value = cur && !(hero && cur === pubDefaultName(hero)) ? cur : '';
    document.getElementById('pub-creator').value = pd ? pd.by : pubLsGet(PUB_CREATOR_KEY, '');
    const sb = document.getElementById('pub-sugg'); sb.textContent = sugg; sb.parentElement.style.display = sugg ? '' : 'none';
    const del = document.getElementById('pub-del'); del.style.display = own ? '' : 'none'; del.textContent = tr('Zurückziehen');
    document.getElementById('pub-ok').textContent = own ? tr('Aktualisieren') : tr('Veröffentlichen');
    pubStatus(own);
    m.style.display = 'flex';
    pubCheck();
    setTimeout(() => { const i = document.getElementById(document.getElementById('pub-name').value ? 'pub-creator' : 'pub-name'); i.focus(); }, 30);
    if (own) pubLoad(true).then(() => { if (m.style.display === 'flex') pubStatus(pubOwnOf(currentDeckBuilder.id)); });
}
function pubStatus(own) {
    const st = document.getElementById('pub-status'), pd = own && PUB.list && PUB.list.find(d => d.pid === own[0]);
    st.style.display = own ? '' : 'none';
    if (!own) return;
    const when = pd ? new Date(pd.ct).toLocaleDateString(LANG === 'de' ? 'de-DE' : 'en-GB') : '…';
    st.textContent = pd ? tr`Öffentlich seit ${when} · ${pd.views} Aufrufe` : tr('Öffentlich');
}
async function pubPublish() {
    const m = pubModal(); if (m.dataset.busy || !pubCheck()) return;
    const { nm, cr } = pubVals(), ok = document.getElementById('pub-ok');
    m.dataset.busy = '1'; ok.disabled = true; ok.textContent = tr('Sende …');
    const done = (err) => { delete m.dataset.busy; ok.textContent = pubOwnOf(currentDeckBuilder.id) ? tr('Aktualisieren') : tr('Veröffentlichen'); pubCheck(err); };
    // Erst lokal speichern (mit dem Namen aus dem Fenster)
    currentDeckBuilder.name = nm; document.getElementById('db-name').value = nm;
    const d = dbSave(); if (!d) { done(tr('Speichern fehlgeschlagen.')); return; }
    if (d.name !== nm) {                                                                     // gleiches Deck gab es schon (dbSave nimmt es): Name aus dem Fenster gilt
        const list = loadCustomDecks(), x = list.find(y => y.id === d.id);
        if (x) { x.name = d.name = nm; saveCustomDecks(list); }
        currentDeckBuilder.name = nm; document.getElementById('db-name').value = nm;
    }
    pubLsSet(PUB_CREATOR_KEY, cr);
    let own = pubOwnOf(d.id);
    const body = { nm, cr, h: d.hero, c: pubEncode(d.cards), k: own ? own[1].k : pubRand(24) };
    if (own) body.id = own[0];
    let r = await pubReq('pub', body);
    if (own && (r.status === 404 || r.status === 403)) {                                    // auf dem Server weg bzw. fremder Schlüssel: neu veröffentlichen
        const o = pubOwn(); delete o[own[0]]; pubOwnSave(o); own = null;
        delete body.id; body.k = pubRand(24); r = await pubReq('pub', body);
    }
    if (!r.ok || !r.j.id) { done(pubErrText(r)); return; }
    const o = pubOwn(); o[r.j.id] = { k: body.k, d: d.id, t: Date.now() }; pubOwnSave(o);
    PUB.t = 0;                                                                              // Liste beim nächsten Öffnen neu laden
    delete m.dataset.busy; m.style.display = 'none';
    pubBtnSync();
    dbFlash(own ? tr`„${nm}“ aktualisiert – auch öffentlich.` : tr`„${nm}“ ist jetzt öffentlich (Deck-Übersicht → Öffentliche Decks).`);
}
async function pubWithdraw() {
    const m = pubModal(), own = pubOwnOf(currentDeckBuilder.id), b = document.getElementById('pub-del');
    if (!own || m.dataset.busy) return;
    if (!m.dataset.sure) { m.dataset.sure = '1'; b.textContent = tr('Wirklich zurückziehen?'); return; }   // zweiter Klick zieht zurück
    m.dataset.busy = '1'; b.disabled = true;
    const r = await pubReq('del', { id: own[0], k: own[1].k });
    b.disabled = false; delete m.dataset.busy;
    if (!r.ok && r.status !== 404) { delete m.dataset.sure; b.textContent = tr('Zurückziehen'); pubCheck(pubErrText(r)); return; }
    const o = pubOwn(); delete o[own[0]]; pubOwnSave(o);
    PUB.t = 0; m.style.display = 'none';
    pubBtnSync(); dbFlash(tr('Das Deck ist nicht mehr öffentlich.'));
}
// Knopf im Deck-Builder: zeigt, ob das geladene Deck öffentlich ist
function pubBtnSync() {
    const b = document.getElementById('db-publish-btn'); if (!b) return;
    const on = !!pubOwnOf(currentDeckBuilder.id);
    b.classList.toggle('on', on); b.textContent = on ? tr('Öffentlich') : tr('Veröffentlichen');
    b.title = on ? tr('Öffentliches Deck: Namen ändern, aktualisieren oder zurückziehen') : tr('Deck öffentlich teilen – andere Spieler finden es in der Deck-Übersicht');
}
if (typeof document !== 'undefined' && document.getElementById('db-publish-btn')) {
    document.getElementById('db-publish-btn').onclick = pubOpen;
    const rdb = renderDBDeck;
    renderDBDeck = function (...a) { const r = rdb.apply(this, a); pubBtnSync(); return r; };
}
