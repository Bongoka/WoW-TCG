// ============================================================================
// SPIELFELD-HINTERGRUND: je Partie ein zufälliges Bild aus dem Ordner "backgrounds",
// davon ein zufälliger Ausschnitt – etwas gedämpft und leicht weich, damit die Karten klar hervorstechen.
// Ein Browser darf bei direkt geöffneter index.html keinen Ordner auflisten – daher diese Liste.
// Über einen Webserver (http) kommen neue Bilder im Ordner automatisch dazu. Fehlt ein Bild
// (oder der ganze Ordner), wird ein anderes probiert bzw. der normale Hintergrund bleibt.
// ============================================================================
const BG_FILES = [
    'Aleyah Dawnborn Regional Qualifier.webp',
    'Aspect of the Hawk.webp',
    'Blood of Gladiators sneak preview.webp',
    'Brewfest Swift Brewfest Ram 2011.webp',
    'Continental-National Qualifier Finalist Essence of Mending 2009.webp',
    'Continental Championship Edwin VanCleef 2012.webp',
    'Continental Championship Krog the Deathfist 2010.webp',
    'Continental Championship Rexxar 2013.webp',
    'Crusade Engineer Spitzpatrick Judge.webp',
    'Darkmoon Faire Illidan 2009.webp',
    'Darkmoon Faire Lich King.webp',
    'Epic Collection Icecrown.webp',
    'Epic Collection Scourgewar.webp',
    'Fields of Honor Sneak Preview.webp',
    'Fires of Outlands.webp',
    'Fires of Outlands release.webp',
    'Fires of Outlands sneak preview.webp',
    "Hallow's End Headless Horseman.webp",
    'Heroes of Azeroth.webp',
    'Hero of the Year 2009.webp',
    'Korean Rexxar.webp',
    'Leeeeeroy Jenkins.webp',
    'Litori Frostburn.webp',
    'Lt. Commander Dudefella and Wyneth Harridan Penny Arcade.webp',
    'March of the Legion.webp',
    "Onyxia's Lair Raid Deck.webp",
    'Phadalus the Enlighted regional Qualifier 2007.webp',
    'Servants of the Betrayer Sneak Preview.webp',
    'The Hunt for Illidan Sneak Preview.webp',
    'Through the Dark Portal.webp',
    'Through the Dark Portal release.webp',
    "Zy'lah Manslayer.webp",
];
// gen: Nummer der letzten Anforderung – nur deren Bild wird gesetzt (sonst gewann beim Start das zuletzt geladene Bild: der zufällige
// Hintergrund überschrieb den festen von Warsong Gulch oder Onyxia, wenn er später fertig lud)
const MATCH_BG = { layer: null, files: BG_FILES.slice(), gen: 0, bad: new Set() };   // bad: feste Bilder, die nicht geladen werden konnten

function initMatchBackground() {
    if (MATCH_BG.layer) return;
    const wrap = document.createElement('div'); wrap.id = 'match-bg';
    const layer = document.createElement('div'); layer.className = 'mbg-layer';
    wrap.appendChild(layer);
    // Seite am Zug: dasselbe Bild scharf und farbiger, je Hälfte eine Ebene (weicher Rand an der Mittellinie, mbgTurn)
    for (const side of ['top', 'bot']) { const a = document.createElement('div'); a.className = 'mbg-act ' + side; wrap.appendChild(a); }
    document.body.prepend(wrap);
    MATCH_BG.layer = layer;
    // Über http: Ordnerliste des Servers lesen, damit neue Bilder ohne Listenänderung dazukommen
    if (/^https?:/.test(location.protocol)) fetch('backgrounds/').then(r => r.ok ? r.text() : '').then(html => {
        const found = [...html.matchAll(/href="([^"?#]+\.(?:webp|jpe?g|png))"/gi)].map(m => decodeURIComponent(m[1].split('/').pop()));
        found.forEach(f => { if (!MATCH_BG.files.includes(f)) MATCH_BG.files.push(f); });
    }).catch(() => {});
}
// Neues Bild für eine Partie: zufälliges Bild, zufälliger Ausschnitt (leichte Vergrößerung + Bezugspunkt)
function pickMatchBackground() {
    initMatchBackground();
    const pool = MATCH_BG.files.slice(), gen = ++MATCH_BG.gen;
    const tryNext = (left) => {
        if (!pool.length || left <= 0) return;
        const f = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        const url = 'backgrounds/' + encodeURIComponent(f);
        const img = new Image();
        img.onload = () => {
            if (gen !== MATCH_BG.gen) return;                                          // inzwischen anderer Hintergrund angefordert
            const l = MATCH_BG.layer;
            l.style.transform = `scale(${(1.05 + Math.random() * 0.2).toFixed(3)})`;
            l.style.transformOrigin = `${(10 + Math.random() * 80).toFixed(1)}% ${(10 + Math.random() * 80).toFixed(1)}%`;
            l.style.backgroundImage = `url("${url}")`;
            l.parentNode.classList.add('on'); mbgSyncAct();
        };
        img.onerror = () => { if (gen === MATCH_BG.gen) tryNext(left - 1); };
        img.src = url;
    };
    tryNext(pool.length);   // alle probieren: online (GitHub Pages) liegt nur eine kleine Auswahl der Liste
}
// Fester Hintergrund ohne Zufallsausschnitt: Bildmitte genau in der Bildschirmmitte (Warsong Gulch: Karte des Battlegrounds)
// fade: vom bisherigen Bild kurz überblenden (Strand of the Ancients: Tor zerstört)
function setMatchBackgroundFixed(url, fade = false) {
    initMatchBackground();
    const img = new Image(), gen = ++MATCH_BG.gen;
    img.onload = () => { if (gen !== MATCH_BG.gen) return; if (fade) mbgFadeOld(); const l = MATCH_BG.layer; l.style.transform = 'none'; l.style.transformOrigin = '50% 50%'; l.style.backgroundImage = `url("${url}")`; l.parentNode.classList.add('on'); mbgSyncAct(); };
    img.onerror = () => { MATCH_BG.bad.add(url); if (gen === MATCH_BG.gen) pickMatchBackground(); };
    img.src = url;
}
// Kopien der drei Ebenen mit dem alten Bild liegen kurz darüber und blenden aus (nur opacity, danach entfernt – Regel 5)
function mbgFadeOld() {
    const wrap = MATCH_BG.layer.parentNode;
    if (!wrap.classList.contains('on') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const old = [...wrap.querySelectorAll('.mbg-layer, .mbg-act')], last = old[old.length - 1];
    const copies = old.map(e => { const c = e.cloneNode(false), o = +getComputedStyle(e).opacity; return { c, o }; }).filter(x => x.o > 0);
    last.after(...copies.map(x => x.c));
    for (const { c, o } of copies) {
        c.className += ' mbg-old'; c.style.transition = 'none';
        c.animate([{ opacity: o }, { opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {}).then(() => c.remove());
    }
}
// Hintergrund aus einer festen Auswahl (Roguelike: Bilder passend zum Akt). Fehlt ein Bild, wird ein anderes probiert.
function pickMatchBackgroundFrom(files) {
    const keep = MATCH_BG.files;
    MATCH_BG.files = (files && files.length) ? files.slice() : keep;
    try { pickMatchBackground(); } finally { MATCH_BG.files = keep; }
}

// ---------------------------------------------------------------- Seite am Zug hervorheben
// Der Hintergrund ist gedämpft (unscharf, wenig Farbe). Die Hälfte des Spielers am Zug (oben bzw. unten) zeigt dasselbe Bild schärfer
// und farbiger; beim Zugwechsel blenden die beiden Ebenen kurz über (nur opacity → GPU, danach Ruhe, CLAUDE.md Regel 5).
// Raid und 2 gegen 2 (G.pids) haben eigene Hintergründe (raidBgSync) – dort nicht.
function mbgSyncAct() {
    const l = MATCH_BG.layer; if (!l) return;
    l.parentNode.querySelectorAll('.mbg-act:not(.mbg-old)').forEach(a => { a.style.backgroundImage = l.style.backgroundImage; a.style.transform = l.style.transform; a.style.transformOrigin = l.style.transformOrigin; });
}
function mbgTurn() {
    const wrap = document.getElementById('match-bg'); if (!wrap) return;
    const on = typeof G !== 'undefined' && G && !G.pids && !G.gameOver && typeof viewP === 'function';
    const side = on ? (G.activePlayer === viewP('bot').id ? 'bot' : 'top') : '';
    if (wrap.dataset.act !== side) wrap.dataset.act = side;
    if (on) { const ti = document.getElementById('turn-indicator'), r = ti && ti.getBoundingClientRect();
        const mid = Math.round(r && r.height ? r.top + r.height / 2 : innerHeight / 2) + 'px';
        if (wrap.style.getPropertyValue('--amid') !== mid) wrap.style.setProperty('--amid', mid); }
}
// Karte gespielt: kurzes Spotlight um die Karte (sonst Bildschirmmitte) – der übrige Hintergrund dunkelt leicht ab.
// Kurzer Effekt, nur opacity/transform, danach werden die Ebenen entfernt – nichts läuft im Ruhezustand weiter (Regel 5).
function mbgGlow(rect) {
    const wrap = document.getElementById('match-bg');
    if (!wrap || !wrap.classList.contains('on') || (typeof G !== 'undefined' && G && G.pids)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || wrap.querySelectorAll('.mbg-dim').length >= 2) return;
    const x = rect && rect.width ? rect.left + rect.width / 2 : innerWidth / 2, y = rect && rect.height ? rect.top + rect.height / 2 : innerHeight / 2;
    const R = Math.max(150, Math.min(360, (rect && rect.height ? rect.height : 200) * 1.9));   // Radius des hellen Bereichs
    const dim = document.createElement('div'); dim.className = 'mbg-dim';
    dim.style.background = `radial-gradient(circle at ${x}px ${y}px, transparent ${R * 0.55}px, rgba(0,0,0,.5) ${R * 2.4}px)`;
    wrap.appendChild(dim);                                                            // über beiden Hälften (Ebene der Seite am Zug)
    const ms = 650;
    dim.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {}).then(() => dim.remove());
}
addEventListener('load', () => {
    if (typeof render !== 'function') return;
    const r0 = render;
    render = function () { const r = r0.apply(this, arguments); try { mbgTurn(); } catch (e) {} return r; };
});
