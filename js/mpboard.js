// ============================================================================
// MEHRSPIELER-BRETT (Standard ab 3 Spielern): alle Spieler aller Teams gleichzeitig auf einem Spielfeld (Raid, Dungeon, 2 gegen 2)
// Umschalten im Spiel über den Kamera-Knopf rechts oben unter dem Menü-Reiter (gemerkt in wow_tcg_mpboard). Aus = bisherige Kamera (raidui.js).
// Aufbau: jede Seite (oben das andere Team, unten das eigene) ist ein Band mit einer Tafel je Spieler.
//  - Team mit einem Spieler (Boss): flaches Band – Heldenkarte, Boss-Rahmen (Name, Lebensbalken, Werte), Allies in einer Reihe,
//    rechts Ausrüstung und laufende Fähigkeiten.
//  - Team mit mehreren Spielern: Spalten – am Rand die Heldenkarte mit Lebensbalken wie im 1 gegen 1, daneben Werte
//    (Ressourcen, Hand, Deck, Friedhof) und Ressourcen-Karten, zur Mittellinie hin die Allies; Ausrüstung neben dem Helden (breite
//    Spalten) oder in einer eigenen Reihe. Alle Spalten eines Bands haben dieselbe Kartengröße (ruhiges Raster).
// Die Karten zeichnen die üblichen Renderer (renderBattlefield/renderHeroCard in ui.js) – Klicks, Ziele, Angriffe, Ziehen und
// Effekte funktionieren wie sonst. Die Hand bleibt im Brett-Modus eingefahren und fährt nur über ihr selbst (oder bei einer Wahl
// unter den Handkarten) hoch, damit sie die unterste Reihe nicht verdeckt.
// ============================================================================
const MPB = { on: true, compact: false };                                               // compact: Feldkarten nur mit Artwork (quadratisch, css body.compact-field)
// Standard ab 3 Spielern (Menschen oder CPU): dieses Brett an, kompakte Karten aus; wer umschaltet, behält seine Wahl.
// Einmalig: die gemerkte Wahl aus der Testzeit (damals war aus der Standard) löschen
try { if (!localStorage.getItem('wow_tcg_mpboard_def1')) { localStorage.removeItem('wow_tcg_mpboard'); localStorage.setItem('wow_tcg_mpboard_def1', '1'); } } catch (e) {}
try { MPB.on = localStorage.getItem('wow_tcg_mpboard') !== '0'; MPB.compact = localStorage.getItem('wow_tcg_mpb_compact') === '1'; } catch (e) {}
const mpbActive = () => !!(MPB.on && typeof G !== 'undefined' && G && G.pids && G.pids.length > 2);

function mpbToggle() {
    MPB.on = !MPB.on;
    try { localStorage.setItem('wow_tcg_mpboard', MPB.on ? '1' : '0'); } catch (e) {}
    if (!MPB.on) mpbRemove();
    if (G) { render(); layoutBoard(false); }
}
// Kompakte Karten: eigener Knopf unter dem Kamera-Knopf, nur solange diese Kamera an ist. Die Klasse compact-field gehört auch dem
// Kompakt-Test (features.js) – hier wird sie nur weggenommen, wenn das Brett sie gesetzt hat (MPB.cf)
function mpbCompactToggle() {
    MPB.compact = !MPB.compact;
    try { localStorage.setItem('wow_tcg_mpb_compact', MPB.compact ? '1' : '0'); } catch (e) {}
    if (G) { render(); layoutBoard(false); }
}
function mpbCompactSync(on) {
    if (on) { MPB.cf = true; document.body.classList.add('compact-field'); }
    else if (MPB.cf) { MPB.cf = false; document.body.classList.remove('compact-field'); }
}
const mpbAR = () => MPB.cf ? 1 : 1.4;                                                    // Höhe der Feldkarten im Verhältnis zur Breite
function mpbRemove() {
    mpbCompactSync(false);
    mpbTraysHome();
    const b = document.getElementById('mp-board'); if (b) b.remove();
    mpbSpotsOff();
    document.body.classList.remove('mpb-on');
}

// ---------------------------------------------------------------- Kamera-Knopf (nur in Mehrspieler-Partien)
// Fest am rechten Rand unter dem Menü-Reiter, liegt über dem Spielfeld und gehört zu keiner Leiste: er verschiebt nichts.
const MPB_CAM = {
    all: '<svg viewBox="0 0 20 20"><g fill="currentColor"><rect x="2" y="3" width="7" height="6" rx="1.2"/><rect x="11" y="3" width="7" height="6" rx="1.2"/><rect x="2" y="11" width="7" height="6" rx="1.2"/><rect x="11" y="11" width="7" height="6" rx="1.2"/></g></svg>',
    small: '<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 15.5l4-5 3 3.2 2-2 2.5 3.8z" fill="currentColor"/><circle cx="13" cy="7" r="1.6" fill="currentColor"/></svg>',
    cam: '<svg viewBox="0 0 20 20"><rect x="1.5" y="5" width="11.5" height="10" rx="2" fill="currentColor"/><path d="M14 9l4.5-2.8v7.6L14 11z" fill="currentColor"/></svg>',
};
function mpbButton() {
    let c = document.getElementById('btn-mpc');
    if (!mpbActive()) { if (c) c.remove(); }
    else {
        if (!c) { c = document.createElement('button'); c.id = 'btn-mpc'; c.innerHTML = MPB_CAM.small; c.onclick = mpbCompactToggle; document.body.appendChild(c); }
        c.classList.toggle('on', MPB.compact); c.setAttribute('aria-pressed', MPB.compact);
        c.title = MPB.compact ? tr('Kompakte Karten: an') : tr('Kompakte Karten: aus');
    }
    let b = document.getElementById('btn-mpb');
    const show = !!(G && G.pids && G.pids.length > 2);
    if (!show) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'btn-mpb'; b.onclick = mpbToggle; document.body.appendChild(b); }
    const st = MPB.on ? 'cam' : 'all'; if (b.dataset.to === st) return;                      // zeigt, wohin der Klick führt
    b.dataset.to = st; b.innerHTML = MPB_CAM[st];
    b.title = MPB.on ? tr('Kamera: ein Spieler je Seite') : tr('Kamera: alle Spieler gleichzeitig');
    b.setAttribute('aria-label', b.title);
}

// ---------------------------------------------------------------- Symbole (einfarbig, folgen der Textfarbe)
const MPB_ICON = {
    hand: '<svg viewBox="0 0 16 16"><rect x="2.2" y="3.6" width="6.6" height="9.4" rx="1.2" transform="rotate(-12 5.5 8.3)" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="7.2" y="3" width="6.6" height="9.4" rx="1.2" transform="rotate(10 10.5 7.7)" fill="currentColor"/></svg>',
    deck: '<svg viewBox="0 0 16 16"><rect x="4" y="1.8" width="9" height="11.5" rx="1.3" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2.4" y="3.4" width="9" height="11.5" rx="1.3" fill="currentColor"/></svg>',
    gy: '<svg viewBox="0 0 16 16"><path d="M3.5 14.5V7a4.5 4.5 0 0 1 9 0v7.5z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 5.2v5M6 7.2h4" stroke="currentColor" stroke-width="1.5"/><path d="M1.5 14.5h13" stroke="currentColor" stroke-width="1.5"/></svg>',
};
const mpbChip = (k, txt, title, cls = '') => `<span class="mpb-chip ${cls}" title="${esc(title)}">${MPB_ICON[k]}<b>${txt}</b></span>`;

// ---------------------------------------------------------------- Aufbau (Tafeln bleiben bestehen, der Inhalt wird je render neu gezeichnet)
function mpbEnsure() {
    const bz = document.getElementById('battlefield-zone'); if (!bz) return null;
    const sd = raidSides(), key = sd.top.join(',') + '|' + sd.bot.join(',');
    let board = document.getElementById('mp-board');
    if (board && board.dataset.key === key) return board;
    if (board) { mpbTraysHome(); board.remove(); }
    board = document.createElement('div'); board.id = 'mp-board'; board.dataset.key = key;
    for (const side of ['top', 'bot']) {
        const solo = sd[side].length === 1;
        const band = document.createElement('div'); band.className = 'mpb-side ' + side + (solo ? ' solo' : '');
        for (const pid of sd[side]) {
            const pl = document.createElement('div'); pl.className = 'mpb-pl' + (solo ? ' solo' : ' col'); pl.dataset.pid = pid;
            pl.innerHTML = `<div class="mpb-bg"></div><div class="mpb-hero" id="mpb-h-${pid}"></div><div class="mpb-cnt"></div>
                <div class="mpb-info"><div class="mpb-mana"></div></div>
                <div class="mpb-sep"></div><div class="mpb-field" id="mpb-f-${pid}"></div><div class="mpb-rs"></div>`;
            pl.querySelector('.mpb-cnt').onclick = e => {
                if (!e.target.closest('.mpb-gyb')) return;
                e.stopPropagation(); const p = getPlayer(G, pid); if (p) openGraveyard(p);
            };
            pl.querySelector('.mpb-info').addEventListener('click', () => {                 // weiches Reaktionsfenster (Hotseat): zu diesem Spieler wechseln
                if (typeof raidSoftWait === 'function' && raidSoftWait() && G.pending.pid === pid) hotseatHandoff(tr('kann reagieren'), null, pid);
            });
            band.appendChild(pl);
        }
        board.appendChild(band);
    }
    bz.appendChild(board);
    return board;
}

// ---------------------------------------------------------------- Ressourcen und Quests als kleine Karten in der Tafel
// Die echten Ablagen (#bot-resource-tray = Spieler 1, #top-resource-tray = Gegner im Blick) werden in ihre Tafel umgehängt – so
// bleiben Ablegen per Ziehen (resZone misst die Ablage), Quests abschließen, Animationen und die Raid-Zusätze (Runen, letztes Event)
// unverändert. Die übrigen Spieler bekommen eine eigene Ablage mit demselben Renderer (renderResourceTray). Aus: zurückhängen.
const MPB_TRAY_HOME = {};
function mpbTrayTo(id, host) {
    const t = document.getElementById(id); if (!t || !host || t.parentNode === host) return;
    if (!MPB_TRAY_HOME[id]) MPB_TRAY_HOME[id] = { parent: t.parentNode, next: t.nextSibling };
    host.appendChild(t);
}
function mpbTraysHome() {
    for (const id of Object.keys(MPB_TRAY_HOME)) {
        const t = document.getElementById(id), h = MPB_TRAY_HOME[id]; delete MPB_TRAY_HOME[id];
        if (!t || !h.parent) continue;
        t.style.removeProperty('--rk');
        h.parent.insertBefore(t, h.next && h.next.parentNode === h.parent ? h.next : null);
    }
}

// Alle Spieler zeichnen (aufgerufen an der Stelle, an der render() sonst die gegnerische Reihe zeichnet)
function mpbRenderAll() {
    const board = mpbEnsure(); if (!board) return;
    const sd = raidSides(), picks = choiceUids();
    for (const side of ['top', 'bot']) for (const pid of sd[side]) {
        const p = getPlayer(G, pid), el = board.querySelector(`.mpb-pl[data-pid="${pid}"]`); if (!p || !el) continue;
        MPB_RB0(p, 'mpb-f-' + pid, side === 'top');
        MPB_RH0(p, 'mpb-h-' + pid);
        const rs = el.querySelector('.mpb-rs');
        if (pid === VIEW.bot) mpbTrayTo('bot-resource-tray', rs);
        else if (pid === VIEW.top) mpbTrayTo('top-resource-tray', rs);
        else {
            let box = document.getElementById('mpb-r-' + pid);
            if (!box) { box = document.createElement('div'); box.id = 'mpb-r-' + pid; box.className = 'resource-tray'; rs.appendChild(box); }
            renderResourceTray(p, box.id, false);
        }
        const h = p.hero;
        el.style.setProperty('--cc', (typeof RAID_CLASS_COL !== 'undefined' && RAID_CLASS_COL[p.className]) || '#c9a45a');
        const react = typeof raidSoftWait === 'function' && raidSoftWait() && G.pending.pid === pid;
        const set = (c, on) => el.classList.toggle(c, !!on);
        set('active', G.activePlayer === pid && !G.gameOver); set('me', pid === 1); set('out', p.out); set('react', react);
        set('pick', [h, ...p.allies, ...h.weapons, ...h.armors, ...(p.ongoing || [])].some(c => picks.has(c.uid)));
        set('marked', G.raid && typeof raidDef === 'function' && raidDef(G).dungeon && G.raid.marked === pid && G.activePlayer === G.raid.boss && !p.out);
        if (pid === 1) {                                                                  // Heldenkarte und Lebensbalken zeichnet renderHeroCard wie im 1 gegen 1
            const you = document.createElement('i'); you.className = 'mpb-you'; you.textContent = tr('Du'); document.getElementById('mpb-h-' + pid).appendChild(you);
        }
        const nGy = p.graveyard.length, nRm = (p.removed || []).length;
        const gyAct = pid === 1 && [...p.graveyard, ...(p.removed || [])].some(c => usablePowers(c).length);
        // Unter der Heldenkarte: Hand und Deck ganz klein, daneben der Friedhof als kleiner Knopf
        const gyBtn = `<button class="mpb-gyb${gyAct ? ' can-act' : ''}"${nGy + nRm ? '' : ' disabled'} title="${esc(tr('Friedhof ansehen'))}">${MPB_ICON.gy}<b>${nGy}</b>${nRm ? `<small>+${nRm}</small>` : ''}</button>`;
        el.querySelector('.mpb-cnt').innerHTML = mpbChip('hand', p.hand.length, tr('Handkarten')) + mpbChip('deck', p.deck.length, tr('Deck')) + gyBtn;
        el.title = react ? tr`${h.name} kann reagieren – antippen, um zu wechseln` : '';
    }
}

// ---------------------------------------------------------------- Lage: Grenzen messen, Bänder aufteilen, Karten je Tafel setzen
const MPB_GAP = 6;                                                                        // Abstand zwischen Karten
const mpbSlots = (el, sel) => { const z = el.querySelector(sel); return z ? [...z.children].filter(s => !s.dataset.gap) : []; };
const mpbEx = s => !!s.querySelector(':scope > .card-wrapper.is-exhausted');
const mpbW = (s, w) => mpbEx(s) ? w * mpbAR() : w;                                        // erschöpft: quer, 1,4 × so breit (kompakt: gleich breit)
function mpbPlace(s, x, y, w, z) { s.style.left = Math.round(x) + 'px'; s.style.top = Math.round(y) + 'px'; s.style.bottom = 'auto'; s.style.setProperty('--mw', w + 'px'); s.style.zIndex = z; }
// Held am Rand (x = Abstand vom linken bzw. rechten Rand), darunter Hand- und Deckzahl
function mpbHero(el, x, y, w, rt) {
    const h = el.querySelector('.mpb-hero'), c = el.querySelector('.mpb-cnt'), X = Math.round(x) + 'px';
    h.style.setProperty('--mw', w + 'px');
    Object.assign(h.style, { left: rt ? 'auto' : X, right: rt ? X : 'auto', top: Math.round(y) + 'px' });
    Object.assign(c.style, { left: rt ? 'auto' : X, right: rt ? Math.round(x + 11) + 'px' : 'auto', top: Math.round(y + w * 1.4 + 3) + 'px', minWidth: w + 'px' });
}
// Mana-Juwel der alten Kamera: renderResourceTray zeichnet es in die Ablage, hier zieht es in die Werte-Zeile um
function mpbMana(el) {
    const b = el.querySelector('.mpb-rs .mana-badge'), p = getPlayer(G, +el.dataset.pid); if (!b) return;
    const box = el.querySelector('.mpb-mana'); box.innerHTML = '';
    if (!(p && p.runes && p.runes.length)) box.appendChild(b); else b.remove();             // Runen-Bosse (Molten Core) haben keine Ressourcen
}
// Karten der Reihe nach in Reihen der Breite room packen
function mpbPack(slots, w, room) {
    const rows = []; let cur = [], used = 0;
    for (const s of slots) {
        const sw = mpbW(s, w), need = cur.length ? used + MPB_GAP + sw : sw;
        if (cur.length && need > room) { rows.push(cur); cur = [s]; used = sw; } else { cur.push(s); used = need; }
    }
    if (cur.length) rows.push(cur);
    return rows;
}
// Eine Reihe von x0 bis x1: passt sie nicht, überlappen die Karten gleichmäßig; align 'c' = mittig, 'l' = links, 'r' = rechts
function mpbRow(slots, x0, x1, y, w, z0 = 1, align = 'c') {
    const n = slots.length; if (!n) return;
    const room = x1 - x0, natural = slots.reduce((t, s) => t + mpbW(s, w), 0) + MPB_GAP * (n - 1);
    const k = natural > room && n > 1 ? Math.max(0.12, (room - mpbW(slots[n - 1], w)) / (natural - mpbW(slots[n - 1], w))) : 1;
    const used = natural > room ? room : natural;
    let x = align === 'l' ? x0 : align === 'r' ? x1 - used : x0 + (room - used) / 2;
    slots.forEach((s, i) => {
        mpbPlace(s, x + (mpbEx(s) ? w * (mpbAR() - 1) / 2 : 0), y, w, z0 + i);                          // quer: die Drehung um die Slotmitte ragt 0,2 w zu beiden Seiten
        x += (mpbW(s, w) + MPB_GAP) * k;
    });
}

// Hände wie im 1 gegen 1 (gleiche Überlappung und Fächer), mittig über die volle Breite. layoutBar rechnet mit der Ressourcen-Ablage
// als linker Grenze – die liegt hier in einer Tafel, die Hand würde dadurch zusammengeschoben.
function mpbHands() {
    const hw = UI_DIM.hw, sc = uiScale(), W = innerWidth;
    for (const opp of [false, true]) {
        const hand = document.getElementById(opp ? 'top-hand' : 'bot-hand'); if (!hand) continue;
        const ws = [...hand.children].map(c => opp ? 160 * sc : c.classList.contains('playable') ? hw * 1.1 : hw);
        const h = opp ? { ws, ov0: 45 * sc, ovMax: 65 * sc, ang: 5 } : { ws, ov0: 20 * sc, ovMax: Math.max(20 * sc, (hw - 30 * sc) / 2), ang: 6 };
        const p = barPlan({ start: 8, nr: 0, strip: RES_STRIP, nq: 0, qw: hw, minTray: 0, X0: W / 2, bound: W - 8, hand: h });
        hand.style.setProperty(opp ? '--opp-shift' : '--hand-shift', '0px');
        hand.style.setProperty(opp ? '--opp-ov' : '--hand-ov', p.ov + 'px');
        hand.style.setProperty(opp ? '--opp-fan-ang' : '--fan-ang', p.ang + 'deg');
        UI[opp ? 'oppFanAng' : 'fanAng'] = p.ang;
    }
}

function mpbLayout() {
    const board = document.getElementById('mp-board'), bz = document.getElementById('battlefield-zone');
    if (!board || !bz) return;
    board.querySelectorAll('.mpb-pl').forEach(mpbMana);
    const Z = bz.getBoundingClientRect(), s = uiScale(), fw = fieldW(), A = document.getElementById('arena').getBoundingClientRect();
    // Grenzen fest gerechnet (nicht an den Karten gemessen): das Brett springt nicht, wenn sich Hände füllen, leeren oder hochfahren.
    // oben: sichtbarer Teil der Gegnerhand (css: 48 px); unten: eingefahrene eigene Hand (#bot-hand: 36 % sichtbar) samt der
    // 1,1-fach großen spielbaren Karten. Allein auf einer Seite und im 2 gegen 2 stehen die Helden in den Ecken neben der Hand und
    // reichen bis an den Bildschirmrand (pad); hz = Streifen am Rand, der in der Mitte der Hand gehört.
    const hb = document.getElementById('bot-hand'), hbH = hb ? hb.offsetHeight : 240 * s, sd = raidSides(), duo = sd.top.length === 2 && sd.bot.length === 2;
    const handTop = Math.round(48 * s + 6), handBot = Math.round(hbH * 0.36 - (hbH - 10 * s - UI_DIM.hw * 1.4 * 1.1) + 6), EDGE = 5;
    const hands = duo ? { top: Math.max(handTop, handBot), bot: Math.max(handTop, handBot) } : { top: handTop, bot: handBot };
    const corner = side => duo || sd[side].length === 1;
    const pad = side => corner(side) ? EDGE : hands[side], hz = side => corner(side) ? hands[side] - EDGE : 0;
    const topEdge = A.top + pad('top'), botEdge = A.bottom - pad('bot');
    const left = 4, right = Z.width - 4;
    const top = topEdge - Z.top, H = Math.max(200, botEdge - topEdge);
    Object.assign(board.style, { left: left + 'px', top: top + 'px', width: (right - left) + 'px', height: H + 'px' });
    const GAP = Math.round(6 * s), MID = Math.max(52, Math.round(44 * s));   // Mittelstreifen: Zuganzeige links, Zugknöpfe rechts
    const share = sd.top.length === 1 && sd.bot.length > 1 ? 0.27 : sd.bot.length === 1 && sd.top.length > 1 ? 0.73 : 0.5;
    const inner = H - MID - hz('top') - hz('bot');                                       // Handstreifen zählen nicht zum Feld: der Boss bleibt klein, 2 gegen 2 genau gleich
    const hTop = Math.round(inner * share + hz('top')), hBot = H - MID - hTop;
    const bands = { top: board.querySelector('.mpb-side.top'), bot: board.querySelector('.mpb-side.bot') };
    Object.assign(bands.top.style, { top: '0px', height: hTop + 'px' });
    Object.assign(bands.bot.style, { top: (hTop + MID) + 'px', height: hBot + 'px' });
    const mid = Math.round(top + hTop + MID / 2);
    bz.style.setProperty('--mpb-mid', mid + 'px');
    document.body.style.setProperty('--mpb-mid-vp', Math.round(Z.top + mid) + 'px');   // Hinweis in der Mitte (#aim-banner.flat) auf die Trennlinie
    const R = right - left;
    for (const side of ['top', 'bot']) {
        const pls = [...bands[side].querySelectorAll('.mpb-pl')], n = pls.length;
        const pw = (R - GAP * (n - 1)) / n, ph = side === 'top' ? hTop : hBot;
        pls.forEach((el, i) => Object.assign(el.style, { left: Math.round(i * (pw + GAP)) + 'px', width: Math.round(pw) + 'px', height: ph + 'px' }));
        if (n === 1) mpbSolo(pls[0], pw, ph, fw, s, side, hz(side)); else mpbColumns(pls, pw, ph, fw, s, side, hz(side), duo);
    }
    mpbSpots(board);
}
// Ressourcen-Ablage in der Tafel: so klein, dass sie in den Rahmen w × h passt (höchstens kMax), oben links bzw. (rt) oben rechts bündig
function mpbTray(el, x, y, w, h, kMax, rt) {
    const t = el.querySelector('.mpb-rs > .resource-tray'), rs = el.querySelector('.mpb-rs'); if (!t || !rs) return 0;
    // mehrere offene Quests: überlappen (wie in der Leiste, die Namen bleiben sichtbar), statt die ganze Ablage weiter zu verkleinern
    const hw = UI_DIM.hw, quests = [...t.querySelectorAll('.active-quests-row > .quest-card-large')];
    quests.forEach(q => { q.style.flex = `0 0 ${hw}px`; });
    const th = Math.max(1, t.offsetHeight), kH = Math.min(kMax, h / th);
    if (quests.length > 1 && t.offsetWidth * kH > w) {
        const st = t.querySelector('.res-stack'), room = w / kH - (st ? st.offsetWidth : 0) - hw;
        const qs = Math.max(hw * 0.26, room / (quests.length - 1));
        quests.forEach((q, i) => { if (i < quests.length - 1) q.style.flex = `0 0 ${qs}px`; });
    }
    const tw = Math.max(1, t.offsetWidth), k = Math.max(0.12, Math.min(kH, w / tw));
    Object.assign(rs.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px', width: Math.round(w) + 'px', height: Math.round(h) + 'px' });
    t.style.setProperty('--rk', k.toFixed(3)); rs.classList.toggle('r', !!rt);
    return tw * k;
}

// ---------------------------------------------------------------- Licht je Spieler (statt Kästen)
// Der Spielfeld-Hintergrund ist gedämpft (unscharf, wenig Farbe, backgrounds.js). Je Spieler liegt dasselbe Bild noch einmal darüber –
// schärfer, heller, farbiger – und nur an seinem Platz sichtbar, mit weich auslaufendem Rand (Maske). Wer am Zug ist, bekommt das
// volle Licht, die anderen ein gedämpftes. Wechsel nur über opacity (kurz), im Ruhezustand läuft nichts (Regel 5).
function mpbSpots(board) {
    const wrap = document.getElementById('match-bg'), layer = typeof MATCH_BG !== 'undefined' && MATCH_BG.layer;
    if (!wrap || !layer) return;
    const live = new Set();
    board.querySelectorAll('.mpb-pl').forEach(el => {
        const pid = el.dataset.pid, r0 = el.getBoundingClientRect(); if (!r0.width) return;
        const r = r0;
        live.add(pid);
        let sp = wrap.querySelector(`.mbg-spot[data-pid="${pid}"]`);
        if (!sp) { sp = document.createElement('div'); sp.className = 'mbg-spot'; sp.dataset.pid = pid; sp.innerHTML = '<i></i>'; wrap.insertBefore(sp, wrap.querySelector('.mbg-dim') || null); }
        const img = sp.firstChild;                                                        // Bild (mit dem Zoom der Grundebene) innen, Maske außen: sie bleibt deckungsgleich mit der Tafel
        if (img.style.backgroundImage !== layer.style.backgroundImage) img.style.backgroundImage = layer.style.backgroundImage;
        if (img.style.transform !== layer.style.transform) { img.style.transform = layer.style.transform; img.style.transformOrigin = layer.style.transformOrigin; }
        const F = Math.round(Math.min(30, r.width * 0.14, r.height * 0.14)), g = Math.round(F * 0.3);   // weicher Rand; zwischen den Tafeln bleibt eine dunkle Fuge
        const v = { '--x': (r.left - g) + 'px', '--y': (r.top - g) + 'px', '--w': (r.width + 2 * g) + 'px', '--h': (r.height + 2 * g) + 'px', '--f': F + 'px' };
        for (const k in v) if (sp.style.getPropertyValue(k) !== v[k]) sp.style.setProperty(k, v[k]);
        for (const c of ['active', 'me', 'out', 'marked']) sp.classList.toggle(c, el.classList.contains(c));
    });
    wrap.querySelectorAll('.mbg-spot').forEach(sp => { if (!live.has(sp.dataset.pid)) sp.remove(); });
}
const mpbSpotsOff = () => document.querySelectorAll('#match-bg .mbg-spot').forEach(n => n.remove());

const MPB_CNT = 22;                                                                       // Zeile mit Hand, Deck und Friedhof unter dem Helden
const mpbHeroZone = w => w * 1.4 + 13;                                                    // Platz des Helden: quer gelegt, dazu Lebensbalken
const MPB_TAB = 38;                                                                       // Menü- und Kamera-Reiter in der Ecke oben rechts
function mpbInfo(el, x, y, w, h, m, rt) {                                                // Mana-Juwel, m = Größe
    const i = el.querySelector('.mpb-info'); i.classList.toggle('r', !!rt); i.style.setProperty('--m', m.toFixed(3));
    Object.assign(i.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px', width: Math.round(w) + 'px', height: Math.round(h) + 'px' });
    i.classList.remove('tight');
    const need = () => [...i.children].reduce((t, c) => t + c.getBoundingClientRect().width, 10 * m);
    if (need() > w) i.classList.add('tight');                                            // schmale Spalte: nur „von 7“ neben dem Juwel
    return need();
}
// Team mit nur einem Spieler (Boss): aufgeteilt wie in der alten Kamera – Held mit Lebensbalken in der Ecke, daneben Ausrüstung und
// laufende Fähigkeiten, Allies in der Mitte an der Mittellinie, Ressourcen in der rechten Ecke mit Mana-Juwel
function mpbSolo(el, W, H, fw, s, side, hz) {
    const top = side === 'top', P = Math.round(6 * s), hw = Math.floor(Math.max(40, Math.min(fw, (H - P - MPB_CNT) / 1.4)));
    mpbHero(el, 2, top ? 0 : H - hw * 1.4 - MPB_CNT, hw);
    const w = Math.floor(Math.max(40, Math.min(fw * 1.4 / mpbAR(), (H - hz - P) / mpbAR()))), y = top ? H - P - w * mpbAR() : P;
    const m = Math.min(1, H / (230 * s)), infoH = Math.round(54 * s * m), off = top ? MPB_TAB : 2, tw = Math.round(W * 0.2), tx = W - off - tw;
    const trayH = H - infoH - P * 2 - (top ? 0 : MPB_CNT);
    mpbTray(el, tx, top ? 0 : H - trayH, tw, trayH, 1, true);
    mpbInfo(el, tx, top ? trayH + P : P, tw, infoH, m, true);
    el.querySelector('.mpb-sep').style.display = 'none';
    const allies = mpbSlots(el, '.bf-ally-zone'), eq = mpbSlots(el, '.bf-equip-zone');
    const x0 = 2 + mpbHeroZone(hw) + 10 * s, x1 = tx - 12 * s;
    const eqNat = eq.reduce((t, x) => t + mpbW(x, w) + MPB_GAP, 0) - MPB_GAP, eqW = eq.length ? Math.min((x1 - x0) * 0.4, eqNat) : 0;
    mpbRow(eq, x0, x0 + eqW, y, w, 1, 'l');
    mpbRow(allies, x0 + eqW + (eq.length ? 24 * s : 0), x1, y, w);
}

// Spalten eines Teams. Eigenes Team (unten): Allies oben an der Mittellinie, ganz unten die Helden-Leiste: Heldenkarte mit
// Lebensbalken am Rand, darunter Hand, Deck und Friedhof, daneben Mana-Juwel und darunter groß die Ressourcen/Quests. Ausrüstung: in breiten Spalten
// neben den Ressourcen, sonst als eigene Reihe zwischen Allies und Held. Oberes Team gespiegelt; im 2 gegen 2 (duo) steht der rechte
// Held am rechten Rand. Alle Spalten eines Bands haben dieselbe Kartengröße. hz: Streifen am Rand, den zur Mitte hin die Hand verdeckt.
function mpbColumns(pls, W, H, fw, s, side, hz, duo) {
    const P = Math.round(6 * s), Wf = W - 2 * P, SEP = Math.round(12 * s), GW = 0.62, AR = mpbAR();   // AR: Höhe zu Breite der Feldkarten
    const hw = Math.floor(Math.max(44, Math.min(fw, W * 0.3, H * 0.42 / 1.4))), stripH = Math.round(hw * 1.4 + MPB_CNT);
    const wide = W >= 520 * s;                                                           // Platz für die Ausrüstung neben dem Helden
    const Hf = H - stripH - P - SEP;                                                     // Platz für Allies (und Ausrüstung)
    const top = side === 'top', yStrip = top ? 0 : H - stripH;
    const parts = pls.map(el => ({ el, allies: mpbSlots(el, '.bf-ally-zone'), eq: mpbSlots(el, '.bf-equip-zone') }));
    const need = (pt, w) => {                                                            // Höhe, die eine Spalte bei Kartenbreite w braucht
        const ra = pt.allies.length ? mpbPack(pt.allies, w, Wf).length : 0, re = pt.eq.length && !wide ? 1 : 0;   // Ausrüstung: immer eine Reihe (überlappt bei Bedarf)
        return ra * (w * AR + MPB_GAP) + (re ? (ra ? SEP : 0) + w * GW * AR + MPB_GAP : 0) - MPB_GAP;
    };
    const best = pt => {
        let lo = 30, hi = Math.min(fw, Wf);
        if (need(pt, hi) <= Hf) return hi;
        for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (need(pt, m) <= Hf) lo = m; else hi = m; }
        return lo;
    };
    // Viele Spalten auf wenig Höhe (4 gegen 4, 5 gegen 5): lieber überlappen als winzig – jede Karte bleibt mindestens halb sichtbar
    const lap = pt => {
        const u = pt.allies.reduce((t, x) => t + mpbW(x, 1), 0), e = pt.eq.length && !wide; let top = 0;
        for (let r = 1; r <= 3; r++) {
            const hW = (Hf - (e ? SEP + MPB_GAP : 0) - (r - 1) * MPB_GAP) / (AR * r + (e ? GW * AR : 0)), per = Math.ceil(pt.allies.length / r) || 1, ur = u / (pt.allies.length || 1) * per;
            const wW = MPB.cf ? (Wf - (per - 1) * MPB_GAP) / ur : Wf / (1 + Math.max(0, ur - 1) * 0.5);   // kompakt möglichst nicht überlappen: sonst verdeckt die nächste Karte das Leben
            top = Math.max(top, Math.min(hW, wW));
            if (MPB.cf) top = Math.max(top, Math.min(hW, Wf / (1 + Math.max(0, ur - 1) * 0.5), 58 * s));   // … außer in übervollen Spalten (über 4 Allies): lesbar bleiben
        }
        return Math.min((MPB.cf ? 96 : 76) * s, fw, top);
    };
    const w = Math.floor(Math.min(...parts.map(pt => Math.max(best(pt), lap(pt)))));      // gemeinsame Größe: die kleinste passende
    const rowH = w * AR + MPB_GAP, ew = Math.floor(w * GW), eRowH = ew * AR + MPB_GAP;
    parts.forEach(({ el, allies, eq }, i) => {
        // Helden-Leiste: der Platz für den erschöpften (quer liegenden) Helden ist immer frei, daneben springt nichts
        const rt = duo && i === 1, off = rt ? (top ? MPB_TAB : 8) : 2, hz0 = off + mpbHeroZone(hw) + 8 * s;   // hz0: Held samt Rand
        mpbHero(el, off, yStrip, hw, rt);
        const iw = Math.round(wide ? Math.max(140 * s, W * 0.52 - hz0) : W - P - hz0), ix = Math.round(rt ? W - hz0 - iw : hz0);
        const m = Math.max(0.6, Math.min(1, stripH / (220 * s))), infoH = Math.round(54 * s * m);
        const infoW = mpbInfo(el, ix, yStrip, iw, infoH, m, rt);
        const trayW = mpbTray(el, ix, yStrip + infoH + 4, iw, stripH - infoH - 4, 1, rt);
        // Allies: an der Mittellinie beginnend (unten: von oben nach unten, oben: von unten nach oben), mittig
        const eRow = eq.length && !wide, maxA = Math.max(1, Math.floor((Hf - (eRow ? SEP + eRowH : 0) + MPB_GAP) / rowH));
        let rows = allies.length ? mpbPack(allies, w, Wf) : [];
        if (rows.length > maxA) { const per = Math.ceil(allies.length / maxA); rows = Array.from({ length: maxA }, (_, i) => allies.slice(i * per, (i + 1) * per)).filter(r => r.length); }
        const yA = i => top ? H - P - (i + 1) * rowH + MPB_GAP : P + i * rowH;
        rows.forEach((r, i) => mpbRow(r, P, W - P, yA(i), w, 1 + i * 20));
        const sep = el.querySelector('.mpb-sep'); sep.style.display = 'none';
        if (eq.length && wide) {                                                         // zur Mitte hin, neben den Ressourcen und frei von der Hand
            const room = stripH - (hz || MPB_CNT), cw = Math.floor(Math.min(hw, room / AR)), ey = top ? yStrip + stripH - cw * AR : yStrip;
            const a = hz0 + Math.max(infoW, trayW) + 14 * s;
            if (rt) mpbRow(eq, P, W - a, ey, cw, 100, 'l'); else mpbRow(eq, a, W - P, ey, cw, 100, 'r');
        } else if (eq.length) {                                                          // schmale Spalte: abgesetzt hinter den Allies, etwas kleiner
            const nA = rows.length * rowH - (rows.length ? MPB_GAP : 0);
            const ey = top ? H - P - nA - (rows.length ? SEP : 0) - ew * AR : P + nA + (rows.length ? SEP : 0);
            mpbRow(eq, P, W - P, ey, ew, 100);
            Object.assign(sep.style, { display: rows.length ? '' : 'none', top: Math.round(top ? ey + ew * AR + SEP / 2 : ey - SEP / 2) + 'px', left: P * 2 + 'px', right: P * 2 + 'px' });
        }
    });
}

// ---------------------------------------------------------------- Einhängen in ui.js / raidui.js (globale Funktionen ersetzen)
const MPB_RB0 = renderBattlefield, MPB_RH0 = renderHeroCard;
renderBattlefield = function (p, containerId, isOpponent) {
    if (mpbActive() && (containerId === 'top-allies' || containerId === 'bot-allies')) {
        const row = document.getElementById(containerId); if (row) { row.innerHTML = ''; row.ondragover = row.ondrop = null; }
        if (containerId === 'top-allies') { try { mpbRenderAll(); } catch (e) { console.error('Mehrspieler-Brett', e); } }
        return;
    }
    return MPB_RB0.apply(this, arguments);
};
renderHeroCard = function (p, containerId) {
    if (mpbActive() && (containerId === 'top-hero-card-container' || containerId === 'bot-hero-card-container')) {
        const box = document.getElementById(containerId); if (box) box.innerHTML = '';
        return;
    }
    return MPB_RH0.apply(this, arguments);
};
if (typeof layoutBoard === 'function') {
    const _mpbLB0 = layoutBoard;
    layoutBoard = function () {
        const r = _mpbLB0.apply(this, arguments);
        if (mpbActive()) {
            try {
                mpbHands();
                mpbLayout();
            } catch (e) { console.error('Mehrspieler-Brett (Lage)', e); }
        }
        return r;
    };
}
// Ablagefläche beim Ziehen einer Handkarte: die eigene Tafel leuchtet (statt der ausgeblendeten Reihe)
if (typeof markDropTargets === 'function') {
    const _mpbMD0 = markDropTargets;
    markDropTargets = function () {
        const r = _mpbMD0.apply(this, arguments);
        if (mpbActive() && UI.drag && UI.drag.kind === 'hand' && handPlayable(UI.drag.card) && UI.drag.card.type !== 'Quest') {
            const f = document.getElementById('mpb-f-1'); if (f) f.closest('.mpb-pl').classList.add('dropzone-active');
        }
        return r;
    };
}
if (typeof clearDragHighlights === 'function') {
    const _mpbCD0 = clearDragHighlights;
    clearDragHighlights = function () { document.querySelectorAll('.mpb-pl.dropzone-active').forEach(n => n.classList.remove('dropzone-active')); return _mpbCD0.apply(this, arguments); };
}
// Ressourcen legen per Ziehen: im Brett-Modus ist die Ablage-Zone genau die Ressourcen-Fläche der eigenen Helden-Leiste
// (die übliche Zone reicht weit über die Ablage hinaus – in der Tafel läge sie über den eigenen Allies)
if (typeof resZone === 'function' && typeof inResZone === 'function') {
    const _mpbRZ0 = resZone, _mpbIRZ0 = inResZone;
    resZone = function () {
        if (!mpbActive()) return _mpbRZ0.apply(this, arguments);
        const tray = document.getElementById('bot-resource-tray'), host = tray && tray.closest('.mpb-rs');
        if (!host || !document.body.classList.contains('res-drag')) return null;
        const r = host.getBoundingClientRect(), i = host.closest('.mpb-pl').querySelector('.mpb-info').getBoundingClientRect(); if (!r.width) return null;   // samt der Zeile mit dem Mana-Juwel darüber
        return { left: r.left - 8, right: r.right + 8, top: Math.min(r.top, i.top) - 8, bottom: r.bottom + 8, tray: tray.getBoundingClientRect() };
    };
    inResZone = function (e) {
        if (!mpbActive()) return _mpbIRZ0.apply(this, arguments);
        const z = resZone(); if (!z || e.clientX < z.left || e.clientX > z.right || e.clientY < z.top || e.clientY > z.bottom) return false;
        const under = document.elementsFromPoint(e.clientX, e.clientY);
        return !under.some(x => x.closest && (x.closest('#bot-hand .hand-card-slot') || x.closest('[data-uid].target-drop-valid')));
    };
}
// Hand: im Brett-Modus nur hoch, wenn unter den Handkarten gewählt wird (sonst eingefahren, Kartenköpfe sichtbar)
if (typeof handAutoUp === 'function') {
    const _mpbHA0 = handAutoUp;
    handAutoUp = function (box) {
        const v = _mpbHA0.apply(this, arguments);
        if (!mpbActive() || !v) return v;
        const ch = choiceUids();
        return !!(ch.size && G.p1.hand.some(c => ch.has(c.uid)));
    };
}
// … und beim Darüberfahren nur über der Hand selbst (nicht schon im unteren Viertel des Bildschirms, dort liegt das Brett)
document.addEventListener('mousemove', e => {
    if (!mpbActive() || typeof HAND_UI === 'undefined') return;
    const h = document.getElementById('bot-hand'); if (!h) return;
    const hov = h.contains(e.target);
    if (HAND_UI.hover !== hov) { HAND_UI.hover = hov; applyHandUp(); }
});
// Beim Ziehen gibt es keine mousemove-Ereignisse: die Hand fährt herunter, sobald die Karte sie verlässt – sonst verdeckt sie Ressourcen und Helden
document.addEventListener('dragover', e => {
    if (!mpbActive() || typeof HAND_UI === 'undefined' || !UI.drag) return;
    const h = document.getElementById('bot-hand'), hov = !!(h && h.contains(e.target));
    if (HAND_UI.hover !== hov) { HAND_UI.hover = hov; applyHandUp(); }
}, true);
// Kamera: im Brett-Modus fest – unten Spieler 1 (Hand, Ressourcen), oben der erste Gegner (Ressourcen, Hand); keine Fahrten
if (typeof raidCamFollow === 'function') {
    const _mpbCam0 = raidCamFollow;
    raidCamFollow = function () {
        if (mpbActive()) {
            const sd = raidSides();
            Object.assign(VIEW, { on: true, bot: sd.bot.includes(1) ? 1 : sd.bot[0], top: sd.top[0] });
            CAM.active = G.activePlayer; CAM.busy = false; CAM.queue = null;
            return;
        }
        return _mpbCam0.apply(this, arguments);
    };
}
if (typeof render === 'function') {
    const _mpbRender0 = render;
    render = function () {
        const on = mpbActive();
        document.body.classList.toggle('mpb-on', on); mpbCompactSync(on && MPB.compact);
        if (!on && document.getElementById('mp-board')) mpbRemove();                       // auch beim Wechsel ins 1 gegen 1: zuerst die Ressourcen-Ablagen zurückhängen, sonst gehen sie mit dem Brett verloren
        const r = _mpbRender0.apply(this, arguments);
        try { mpbButton(); } catch (e) { console.error('Mehrspieler-Brett (Knopf)', e); }
        return r;
    };
}
addEventListener('resize', () => { if (mpbActive()) requestAnimationFrame(mpbLayout); });

// ---------------------------------------------------------------- Test-Szene: laufende Mehrspieler-Partie auf ein volles Late-Game-Brett setzen
// Nur zum Ansehen des Layouts (Konsole: mpbFillLate()). Nach dem Vorbild von buildLateGameState (simcore.js): Limits werden geprüft,
// Karten kommen aus den legalen Karten des Helden (Boss: aus seinem Deck, dazu Whelps). Spieler 1 ist danach am Zug.
function mpbFillLate() {
    if (!G || !G.pids) return 'keine Mehrspieler-Partie';
    const s = G, rnd = a => shuffleDeck(a.slice());
    for (const pid of s.pids) {
        const p = getPlayer(s, pid), boss = s.raid && s.raid.boss === pid;
        const pool = boss ? [...new Set(p.deck)] : (typeof legalCardsFor === 'function' ? legalCardsFor(p.hero.id) : [...new Set(p.deck)]);
        const of = pred => rnd(pool.filter(id => CARDS[id] && !CARDS[id].isToken && pred(CARDS[id])));
        const tryAdd = (arr, c) => { arr.push(c); if (findLimitViolation(s, p)) { arr.pop(); return false; } return true; };
        const k = s.pids.indexOf(pid), nA = boss ? 3 : [4, 2, 5, 3, 6][k % 5], nE = boss ? 0 : [2, 3, 1, 2, 3][k % 5];
        let n = 0;
        for (const id of of(c => c.type === 'Ally')) {
            if (n >= nA) break;
            const c = makeCardInst(id, false, pid); c.joinedTurn = 3;
            if (tryAdd(p.allies, c)) { if (n % 3 === 1) c.exhausted = true; if (n % 2 === 0 && c.b && c.b.hp > 2) c.damage = 1; n++; }
        }
        if (boss && CARDS[17201]) for (let i = 0; i < 3; i++) { const w = makeCardInst(17201, false, pid); w.joinedTurn = 3; w.isToken = true; p.allies.push(w); }
        let w = 0;
        for (const id of of(c => c.type === 'Weapon')) { if (w >= 1 || !nE) break; const c = makeCardInst(id, false, pid); c.joinedTurn = 3; if (tryAdd(p.hero.weapons, c)) w++; }
        let ar = 0;
        for (const id of of(c => c.type === 'Armor' || c.type === 'Item')) { if (ar >= nE) break; const c = makeCardInst(id, false, pid); c.joinedTurn = 3; if (tryAdd(p.hero.armors, c)) { if (ar === 1) c.exhausted = true; ar++; } }
        let og = 0;
        for (const id of of(c => c.type === 'Ability' && c.ongoing && !c.attach && !c.totem && !c.bearForm)) { if (og >= (boss ? 2 : k % 2)) break; const c = makeCardInst(id, false, pid); c.joinedTurn = 3; if (tryAdd(p.ongoing, c)) og++; }
        const nr = boss ? 0 : 7 - (k % 3);
        while (p.resources.length < nr && p.deck.length) p.resources.push({ card: makeCardInst(p.deck.pop(), false, pid), faceUp: false, exhausted: p.resources.length % 3 === 0 });
        for (let i = 0; i < 8 + k * 2 && p.deck.length; i++) p.graveyard.push(makeCardInst(p.deck.pop(), false, pid));
        p.hero.damage = Math.floor(hpOf(s, p.hero) * (boss ? 0.45 : [0.3, 0.15, 0.6, 0, 0.4, 0.75][k % 6]));
    }
    s.activePlayer = 1; s.phase = 'main'; s.placedResource = true; s.turn = Math.max(s.turn, 18);
    refreshDisplay(s); render(); layoutBoard(false);
    return 'ok';
}
