// ============================================================================
// STRAND OF THE ANCIENTS – Oberfläche (UI). Die Strand-Karten liegen wie Allies in den Reihen des Spielfelds (renderBattlefield in ui.js)
// und sind wie andere Karten im Spiel bedienbar (decorateInPlay). Im Spiel zählt nur die Zeit: auf der Mittellinie steht dezent der
// Timer (Zeitmarken); Runde und Siegpunkte erst am Ende im Endbildschirm (showGameOver), der Rundenwechsel als Banner.
// Regeln: js/strand.js, Stil: css/strand.css.
// ============================================================================
function renderStrandStrip() {
    let bar = document.getElementById('strand-strip');
    const on = !!(G && G.strand);
    if (!on) { if (bar) bar.remove(); UI.strandRound = undefined; UI.strandBg = UI.strandRub = null; return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'strand-strip'; (document.getElementById('battlefield-zone') || document.body).appendChild(bar); }
    const st = G.strand;
    const tip = tr`Zeitmarken: am Ende jedes Zuges des Angreifers eine weniger`;
    const html = `<span class="ss-time${st.time <= 3 ? ' low' : ''}"><i>⏳</i>${st.time}</span>`;
    if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; }
    bar.title = tip;
    strandBgSync(UI.strandRound !== undefined && UI.strandRound !== st.round);
    if (UI.strandRound !== st.round) { if (UI.strandRound !== undefined && !G.gameOver) showTurnBanner(tr`Runde ${st.round}: ${strandWho(st.aggr)} greift an!`); UI.strandRound = st.round; }
}
// Hintergrund: das Schlachtfeld mit genau den Toren, die in dieser Runde zerstört sind. backgrounds/bonus/strand_<Tore>.webp,
// Buchstaben in der Reihenfolge g b p r y, '0' = alle heil. Es gibt alle 10 Zustände, die die Karten zulassen (Lila erst nach Blau,
// Rot erst nach Grün, Gelb zuletzt). Fällt das gelbe Tor in Runde 1, bleibt das zerstörte Bild kurz stehen, bevor Runde 2 beginnt.
const STRAND_BG = [[STRAND.GREEN, 'g'], [STRAND.BLUE, 'b'], [STRAND.PURPLE, 'p'], [STRAND.RED, 'r'], [STRAND.YELLOW, 'y']];
const strandBgKey = st => STRAND_BG.filter(([id]) => st.gone.includes(id)).map(e => e[1]).join('') || '0';
function strandBgSync(newRound) {
    if (document.body.classList.contains('persp-field')) return;                          // Perspektiven-Test: eigener Hintergrund
    const st = G.strand, B = UI.strandBg || (UI.strandBg = { url: '', gen: -1, hold: 0 });
    if (newRound && st.gates[strandOther(G, st.aggr)] === STRAND_BG.length) { B.hold = Date.now() + 2600; setTimeout(() => { if (G && G.strand && UI.strandBg === B) strandBgSync(); }, 2650); }
    const url = `backgrounds/bonus/strand_${Date.now() < B.hold ? 'gbpry' : strandBgKey(st)}.webp`;
    if ((B.url === url && B.gen === MATCH_BG.gen) || MATCH_BG.bad.has(url)) return;
    setMatchBackgroundFixed(url, B.url !== '' && B.gen === MATCH_BG.gen);                 // gen: anderer Hintergrund angefordert (neue Partie) → ohne Überblenden
    B.url = url; B.gen = MATCH_BG.gen;
}
// Schutt auf der Strand-Karte: Turm rechts im Bild über der Namenszeile, Schutt / Stärke – wie die Zähler offener Locations
// (ui.js locCapBadge). Kommt Schutt dazu, springt die Zahl kurz (einmalig, nur transform).
function strandBadge(node, c) {
    locCapBadge(node, c, { cap: c.strength, title: tr`Schutt: ${rubbleOf(c)} von ${c.strength} – bei ${c.strength} zerstört` });
    const b = node.querySelector('.loc-cap'); if (!b) return;
    const n = rubbleOf(c), M = UI.strandRub || (UI.strandRub = new Map()), o = M.get(c.uid);
    b.classList.add('rubble'); b.classList.toggle('has', n > 0);
    if (!o || o.n !== n) M.set(c.uid, { n, t: o && n > o.n ? performance.now() : -1e9 });
    const dt = performance.now() - M.get(c.uid).t;
    if (dt < 700) { b.classList.add('bump'); b.style.animationDelay = -Math.round(dt) + 'ms'; }   // neu gezeichnet: Animation läuft weiter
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
