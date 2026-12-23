// ============================================================================
// ARENA GRAND MELEE – Oberfläche: Arena-Deck und laufende Arena-Karten am Rand der Mittellinie. Regeln: js/agm.js, Stil: css/agm.css.
// Raid Boss (A Common Enemy) und A Welcome Distraction stehen als Angriffsziel vorn in der Reihe des Gegners (bonusRow in ui.js) und
// werden hier nicht noch einmal gezeigt (CLAUDE.md Regel 6). Keine Dauer-Animationen (Regel 5).
// ============================================================================
function renderAgmStrip() {
    let bar = document.getElementById('agm-strip');
    if (!G || !G.agm) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'agm-strip'; (document.getElementById('battlefield-zone') || document.body).appendChild(bar); }
    const shown = G.agm.play.filter(e => !['16', '110'].includes(String(e.id - AGM.BASE)));
    const key = shown.map(e => e.id + (e.keep ? 'k' : '')).join(',') + '|' + G.agm.deck.length + '|' + G.agm.gy.length;
    if (bar.dataset.key === key) return;
    const old = new Set((bar.dataset.key || '').split('|')[0].split(',')); bar.dataset.key = key; bar.innerHTML = '';
    const deck = document.createElement('div'); deck.className = 'agm-deck'; deck.title = tr`Arena-Deck: ${G.agm.deck.length} · Arena-Friedhof: ${G.agm.gy.length}`;
    deck.innerHTML = `<b>${G.agm.deck.length}</b>`; bar.appendChild(deck);
    for (const e of shown) {
        const slot = document.createElement('div'); slot.className = 'agm-card' + (e.keep ? ' keep' : '') + (old.has(e.id + (e.keep ? 'k' : '')) ? '' : ' new');
        slot.appendChild(createCardDOM({ ...CARDS[e.id], uid: 'agmplay_' + e.id, damage: 0, exhausted: false }, true, null, { stats: false, noDamage: true }));
        bar.appendChild(slot);
    }
}
if (typeof render === 'function') {
    const _agmRender0 = render;
    render = function () {
        const r = _agmRender0.apply(this, arguments);
        try { renderAgmStrip(); } catch (e) { console.error('Arena-Anzeige', e); }
        return r;
    };
}
// Weitere Decks für Master of Disguise: Mensch die eigenen Decks, CPU sechs zufällige aus ihrem Vorrat
function agmAltDecks(ids) {
    const out = {}, take = l => l.map(d => pickDeck(d.id)).filter(d => d && d.hero && d.cards && d.cards.length >= 40).map(d => ({ n: d.name, h: d.hero, c: d.cards }));
    for (const pid of [1, 2]) { const l = randomDeckPool().filter(d => d.id !== ids[pid]); out[pid] = take(isHuman(G, pid) ? l : shuffleDeck(l.slice()).slice(0, 6)); }
    return out;
}
