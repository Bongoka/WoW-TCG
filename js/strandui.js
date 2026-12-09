// ============================================================================
// STRAND OF THE ANCIENTS – Oberfläche (UI). Die Strand-Karten liegen wie Allies in den Reihen des Spielfelds (renderBattlefield in ui.js)
// und sind wie andere Karten im Spiel bedienbar (decorateInPlay). Im Spiel zählt nur die Zeit: auf der Mittellinie steht dezent der
// Timer (Zeitmarken); Runde und Siegpunkte erst am Ende im Endbildschirm (showGameOver), der Rundenwechsel als Banner.
// Regeln: js/strand.js, Stil: css/strand.css.
// ============================================================================
function renderStrandStrip() {
    let bar = document.getElementById('strand-strip');
    const on = !!(G && G.strand);
    if (!on) { if (bar) bar.remove(); UI.strandRound = undefined; return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'strand-strip'; (document.getElementById('battlefield-zone') || document.body).appendChild(bar); }
    const st = G.strand;
    const tip = tr`Zeitmarken: am Ende jedes Zuges des Angreifers eine weniger`;
    const html = `<span class="ss-time${st.time <= 3 ? ' low' : ''}"><i>⏳</i>${st.time}</span>`;
    if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; }
    bar.title = tip;
    if (UI.strandRound !== st.round) { if (UI.strandRound !== undefined && !G.gameOver) showTurnBanner(tr`Runde ${st.round}: ${strandWho(st.aggr)} greift an!`); UI.strandRound = st.round; }
}
const strandWho = pid => pid === viewP('bot').id && !G.spectate && !G.hotseat ? tr('Du') : getPlayer(G, pid).hero.name;
if (typeof render === 'function') {
    const _strandRender0 = render;
    render = function () {
        const r = _strandRender0.apply(this, arguments);
        try { renderStrandStrip(); } catch (e) { console.error('Strand-Timer', e); }
        return r;
    };
}
// Auswertung: Siegpunkte (und bei Gleichstand die zerstörten Tore) im Endbildschirm
if (typeof showGameOver === 'function') {
    const _strandGo0 = showGameOver;
    showGameOver = function () {
        const r = _strandGo0.apply(this, arguments);
        try {
            const st = G && G.strand, sub = document.getElementById('go-sub');
            if (st && st.done && sub) {
                const a = 1, b = 2, v = p => st.vp[p] || 0, g = p => st.gates[p] || 0;
                sub.textContent = tr`Siegpunkte: ${strandWho(a)} ${v(a)} : ${v(b)} ${strandWho(b)}` + (v(a) === v(b) ? ' · ' + tr`Zerstörte Tore: ${g(a)} : ${g(b)}` : '');
            }
        } catch (e) { console.error('Strand-Auswertung', e); }
        return r;
    };
}
