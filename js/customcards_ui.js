// ============================================================================
// ANGEPASSTE KARTEN, Oberfläche (Regeln und Kennungen: customcards.js): Kartenbild mit den neuen Werten (gemalt von der
// Kartenschmiede, lädt erst, wenn eine solche Karte zu sehen ist), Plakette, Warnung vor der Partie, Kurztest beim Speichern.
// ============================================================================
const CUI = { img: new Map(), chain: Promise.resolve() };

// ---------------------------------------------------------------- Texte
const cuPropName = k => ({ cost: tr('Kosten'), atk: tr('Angriff'), hp: tr('Leben'), def: tr('Rüstung'), strike: tr('Schlagkosten') }[k] || (LANG === 'de' ? CU.DE : CU.EN)[k]);
// „Kosten 4 → 2 · Elusive entfernt“
function cuDiffText(id) {
    if (CU.isNew(id)) return tr('eigene Karte aus Bausteinen');
    return (CU.isOwn(id) ? (l => l.length ? l.join(' · ') + ' · ' : '')(cuDiffList(id)) + tr('Effekte geändert') : cuDiffList(id).join(' · '));
}
function cuDiffList(id) {
    return CU.diff(id).map(d => typeof d.to === 'boolean' || CU.NUM.includes(d.k) && !(d.from && d.to) ? (d.to ? tr`${cuPropName(d.k)}${typeof d.to === 'number' ? ' ' + d.to : ''} neu` : tr`${cuPropName(d.k)} entfernt`) : `${cuPropName(d.k)} ${d.from} → ${d.to}`);
}
// Kennzeichen: Stempel neben Set und Nummer, REBALANCED (geänderte Originalkarte) bzw. CUSTOM (neue Karte), gemalt im Kartenbild (CFD stamp).
// Solange das Bild noch fehlt, zeichnet .cfx-cu denselben Stempel grob nach (cards.css; .cu-done blendet ihn aus)
const CU_STAMP = own => own ? { ink: '#0b6455', t: 'CUSTOM' } : { ink: '#5a2f8c', t: 'REBALANCED' };
function cuBadge(id) { const own = CU.isNew(id), b = document.createElement('div'); b.className = 'cfx-cu' + (own ? ' own' : ''); b.textContent = CU_STAMP(own).t; return b; }

// ---------------------------------------------------------------- Kartenbild
const cuImgKey = id => id + (typeof CLANG !== 'undefined' && CLANG.on && CLANG.ready ? 'de' : '');
// Fertiges Bild (Adresse) oder null; fehlt es, wird es gemalt und in alle sichtbaren Karten eingesetzt
function cuImg(id, back = false) {
    const e = CUI.img.get(cuImgKey(id) + (back ? 'b' : '')); if (!e) cuPaint(id, back); return e && e.url || null;
}
// back: Heldenrückseite (umgedrehter Held, Zoom)
function cuPaint(id, back = false) {
    const key = cuImgKey(id) + (back ? 'b' : ''), old = CUI.img.get(key); if (old) return old.done;
    const e = { url: null, done: null }; CUI.img.set(key, e);
    return e.done = CUI.chain = CUI.chain.then(async () => {
        if (!/^https?:$/.test(location.protocol)) return;                                   // index.html direkt geöffnet: Bilder sind gesperrt, es bleibt das Original mit Plakette
        await loadFeature('forge'); let c; const own = CU.def(id), d = !own && CU.decode(id); if (!own && !d) return;
        if (own) c = cfbCard(own); else { const b = CARDS[d.base]; c = await cfCardOf(b); CFD.fix(c); cfPlayApply(c, b, d.p); } c.stamp = CU_STAMP(CU.isNew(id)); if (back === true) c.view = 'back';
        const cv = document.createElement('canvas'); await CFD.draw(cv, cfView(c), { px: 750, art: await cfArt(cfArtOf(c)) });
        const blob = await new Promise(r => cv.toBlob(r, 'image/webp', .92)); if (!blob) return;
        e.url = URL.createObjectURL(blob);
        const at = `.card-visual[data-cu="${id}"]${back === true ? '[data-cu-back]' : ':not([data-cu-back])'}`;
        document.querySelectorAll(at + ' img.card-image-layer').forEach(i => { i.src = e.url; });
        if (back !== true && CARDS[id].type === 'Hero') { document.querySelectorAll(`.dbox-art[data-cu-hero="${id}"]`).forEach(x => { x.style.backgroundImage = `url("${e.url}")`; }); const bg = document.getElementById('db-hero-bg'); if (bg && currentDeckBuilder && currentDeckBuilder.heroId === id) bg.style.backgroundImage = `url("${e.url}")`; }   // Deck-Box und Deck-Builder
        document.querySelectorAll(at).forEach(f => { if (f.querySelector('img.card-image-layer')) return; const i = new Image(); i.className = 'card-image-layer'; i.draggable = false; i.onload = () => f.classList.add('has-img'); i.src = e.url; f.appendChild(i); });   // Baustein-Karten haben kein Ersatzbild
    }).catch(err => console.warn('Angepasste Karte: Bild', err));
}
const cuPrepare = ids => Promise.all([...new Set(ids)].filter(CU.is).map(id => cuPaint(id)));

// ---------------------------------------------------------------- Karten mit freiem Text: im Deck-Builder zu sehen (Filter „Angepasste Karten“), aber nicht spielbar
// Sie liegen nur in der Kartenschmiede (IndexedDB); CU_FREE_KEY merkt sich ihre Zahl, damit der Deck-Builder die Schmiede nur bei Bedarf lädt
const CU_FREE_KEY = 'wow_tcg_free_cards';
const cuFreeN = () => { try { return +localStorage.getItem(CU_FREE_KEY) || 0; } catch (e) { return 0; } };
const cuIsFree = id => typeof id === 'string' && id.startsWith('free_');
async function cuFreeLoad() {                                                              // nur angesehene, unveränderte Vorlagen (Helden, Quests …) zählen nicht
    await loadFeature('forge'); const type = c => ({ hero: 'Hero', master: 'Master Hero', ally: 'Ally', ability: 'Ability', quest: 'Quest', location: 'Location' })[c.type] || (c.strike !== '' ? 'Weapon' : c.armor !== '' ? 'Armor' : 'Item');
    CUI.free = (await cfAllCards()).filter(c => c.name && cfFree(c) && !(c.tpl && c.tpl.text === c.text)).map(c => ({ id: 'free_' + c.id, free: true, name: c.name, type: type(c), cost: +c.cost || 0, text: cfPlain(c.text || ''), src: c }));
    try { localStorage.setItem(CU_FREE_KEY, String(CUI.free.length)); } catch (e) {}
    return CUI.free;
}
function cuFreeImg(id) {
    const c = (CUI.free || []).find(x => x.id === id); if (!c) return 'data:,'; if (c.url) return c.url;
    if (!c.busy) c.busy = CUI.chain = CUI.chain.then(async () => {
        const v = { ...c.src, view: '' }, cv = document.createElement('canvas'); await CFD.draw(cv, cfView(v), { px: 750, art: await cfArt(cfArtOf(v)) }); const b = await new Promise(r => cv.toBlob(r, 'image/webp', .92)); if (!b) return;
        c.url = URL.createObjectURL(b); document.querySelectorAll(`.card-visual[data-cu="${id}"] img.card-image-layer`).forEach(i => { i.src = c.url; });
    }).catch(e => console.warn('Freie Karte: Bild', e));
    return c.src.thumb || 'data:,';
}
function cuFreeBadge() { const b = document.createElement('div'); b.className = 'cfx-free'; b.textContent = '⚠'; b.title = tr('Nur zum Ansehen und Drucken'); return b; }

// ---------------------------------------------------------------- Vor der Partie: Gegner mit angepassten Karten
// foes: Decks der Gegner; go startet die Partie
function cuAsk(foes, go) {
    const ids = [...new Set(foes.filter(Boolean).flatMap(d => CU.ids({ hero: d.hero, cards: d.cards })))]; if (!ids.length) { go(); return; }
    const names = ids.map(id => `<b>${esc(CARDS[id].name)}</b> <span class="cu-diff">${esc(cuDiffText(id))}</span>`);
    openDecisionModal(tr('Angepasste Karten'), `${esc(tr('Achtung: Der Gegner benutzt angepasste Karten. Möchtest du trotzdem spielen?'))}<div class="cu-list">${names.slice(0, 8).join('<br>')}${names.length > 8 ? '<br>…' : ''}</div>`, [
        { label: tr('Trotzdem spielen'), cls: 'success', action: go }, { label: tr('Abbrechen'), action: () => {} }]);
}

// Geänderte Karte in allen eigenen Decks austauschen → Zahl der Decks
function cuSwapDecks(old, id) {
    const list = loadCustomDecks(); let n = 0;
    for (const d of list) if (CU.ids(d).includes(old)) { n++; if (d.hero === old) d.hero = id; d.cards = d.cards.map(x => x === old ? id : x); if (d.side) d.side = [...new Set(d.side.map(x => x === old ? id : x))]; }
    return n && saveCustomDecks(list) ? n : 0;
}

// ---------------------------------------------------------------- Kurztest: schnelle Partien im Hintergrund (simworker.js), findet Abstürze und Endlosschleifen
// Deck, in dem die Karte sicher vorkommt: Held, der sie spielen darf, dazu Karten dieses Helden
function cuTestDeck(id) {
    const card = CARDS[id], own = card.type === 'Hero', ok = own ? [] : GAME_DECKS.filter(d => dbLegal(card, CARDS[d.hero], null)), pick = l => l[Math.floor(Math.random() * l.length)];
    let hero = own ? card : ok.length ? CARDS[pick(ok).hero] : null;
    if (!hero) { const l = Object.values(CARDS).filter(h => h.type === 'Hero' && !h.isToken && dbLegal(card, h, null)); hero = l.length ? pick(l) : null; }
    if (!hero) return null;
    const base = (GAME_DECKS.find(d => d.hero === hero.id) || pick(GAME_DECKS.filter(d => CARDS[d.hero].class === hero.class && CARDS[d.hero].faction === hero.faction)) || { cards: [] }).cards.filter(x => dbLegal(CARDS[x], hero, null));
    const fill = Object.values(CARDS).filter(c => !c.isToken && ['Ally', 'Weapon', 'Ability', 'Quest'].includes(c.type) && (c.cost || 0) < 6 && dbLegal(c, hero, null));
    const cards = [...base.slice(0, 52)]; while (cards.length < (own ? 60 : 52)) cards.push(pick(fill).id);
    return CU.pack({ id: 'cu_test', hero: hero.id, cards: own ? cards : [...cards, ...Array(8).fill(id)] });                 // 8 Kopien: kommt in fast jeder Partie auf die Hand
}
// → { ok, n, err? }; ok: null = nicht prüfbar (kein Worker). progress(fertig, gesamt)
function cuTest(id, progress = () => {}, games = 6, maxMs = 60000) {
    const deck = cuTestDeck(id); if (!deck) return Promise.resolve({ ok: false, n: 0, err: tr('Kein Held darf diese Karte spielen.') });
    const foe = { id: 'cu_foe', ...(({ hero, cards }) => ({ hero, cards }))(GAME_DECKS[Math.floor(Math.random() * GAME_DECKS.length)]) };
    return new Promise(res => {
        const ver = ((document.querySelector('script[src*="main.js"]') || {}).src || '').replace(/^[^?]*/, ''), W = []; let next = 0, n = 0, over = false;
        const end = r => { if (over) return; over = true; clearTimeout(T); W.forEach(w => w.terminate()); res({ n, ...r }); };
        const T = setTimeout(() => end(n ? { ok: true } : { ok: false, err: tr('Die Testpartien kommen zu keinem Ende.') }), maxMs);
        const job = w => { if (next >= games) return; const i = next++; w.postMessage({ a: i % 2 ? foe : deck, b: i % 2 ? deck : foe, lang: LANG }); };
        try {
            for (let k = 0; k < Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); k++) {
                const w = new Worker('js/simworker.js' + ver); W.push(w);
                w.onerror = e => { e.preventDefault(); end({ ok: null }); };
                w.onmessage = e => { if (e.data.error) { end({ ok: false, err: e.data.error }); return; } n++; progress(n, games); if (n >= games) end({ ok: true }); else job(w); };
                job(w);
            }
        } catch (e) { end({ ok: null }); }
    });
}
