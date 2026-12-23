// ============================================================================
// HAUPTMENÜ: erscheint beim Start (und über „Hauptmenü“ im Menü rechts).
// Hintergrund: Spielmatten aus "backgrounds/" (klar, nicht abgedunkelt), wechseln langsam und folgen der Maus (Parallax),
// davor aufsteigende Glut. Links Titel + Knöpfe, rechts die Deck-Box „Meine Decks“ (Deck-Übersicht) und ein Booster-Stapel.
// ============================================================================
const MM = { el: null, raf: 0, hot: 0, run: false, spT: 0, obs: null, covered: undefined, mx: 0, my: 0, tx: 0, ty: 0, bgTimer: 0, bgFiles: null, bgFront: 0, sparks: [] };

function mmBuild() {
    if (MM.el) return MM.el;
    const el = document.createElement('div'); el.id = 'main-menu';
    el.innerHTML = `
        <div class="mm-bg"><div class="mm-bg-layer"></div><div class="mm-bg-layer"></div></div>
        <div class="mm-sparks"></div>
        <div class="mm-shade"></div>
        <div class="mm-content">
            <div class="mm-left">
                <div class="mm-title"><img class="mm-logo" src="icons/logo_s.webp" alt="World of Warcraft Trading Card Game" draggable="false"><i class="mm-logo-shine"></i></div>
                <nav class="mm-nav">
                    <button class="mm-btn mm-continue" data-a="continue"><span>${tr('Spiel fortsetzen')}</span></button>
                    <button class="mm-btn mm-primary" data-a="quick"><span>${tr('Spielen')}</span></button>
                    <button class="mm-btn mm-rl" data-a="roguelike"><span>${tr('Roguelike')}</span></button>
                    <div class="mm-sep"></div>
                    <button class="mm-btn" data-a="forge"><span>${tr('Kartenschmiede')}</span></button>
                    <button class="mm-btn" data-a="learn"><span>${tr('Regeln lernen')}</span></button>
                    <button class="mm-btn mm-faq" data-a="faq"><span>FAQ</span></button>
                </nav>
            </div>
            <div class="mm-props">
                <button class="mm-prop mm-decks" data-a="decks" title="${tr('Meine Decks')}"><div class="mm-deckbox"></div><span class="mm-plate">${tr('Meine Decks')}</span></button>
                <button class="mm-prop mm-boosters" data-a="booster" title="${tr('Booster öffnen')}"><div class="mm-pile"></div><span class="mm-plate">${tr('Booster öffnen')}</span></button>
            </div>
        </div>
        <button class="mm-gear-btn" title="${tr('Optionen')}">&#9881;&#xFE0E;</button>
        <button class="mm-news-btn" title="${tr('Neuigkeiten')}">${tr('Neuigkeiten')}<i></i></button>
        <div class="mm-options mm-news" hidden><div class="mm-opt-box mm-news-box"><h2>${tr('Neuigkeiten')}</h2>
            <div class="mm-news-tabs"><button data-t="top" class="on">${tr('Highlights')}</button><button data-t="days">${tr('Alle Änderungen')}</button><button data-t="fun">${tr('Pannen')}</button><button data-t="legal">${tr('Rechtliches')}</button></div>
            <div class="mm-news-body"></div><button class="mm-news-close success">${tr('Schließen')}</button></div></div>
        <div class="mm-options mm-opt" hidden><div class="mm-opt-box opt-box"><div class="opt-top"><h2>${tr('Optionen')}</h2><button class="opt-x" title="${tr('Schließen')}" aria-label="${tr('Schließen')}">&times;</button></div><div class="mm-opt-body"></div><button class="mm-opt-close success">${tr('Fertig')}</button></div></div>`;
    document.body.appendChild(el);
    // Logo: erst die kleine Fassung (31 KB, sofort da), die volle (1000 px) ersetzt sie, sobald geladen
    const big = new Image(); big.onload = () => { const lg = el.querySelector('.mm-logo'); if (lg) lg.src = big.src; }; big.src = 'icons/logo.webp';
    MM.el = el;
    el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => mmAction(b, b.dataset.a, e)));
    el.addEventListener('pointermove', e => { MM.mx = e.clientX / innerWidth - .5; MM.my = e.clientY / innerHeight - .5; mmWake(0); });
    // Deck-Box und Booster neigen sich der Maus zu
    el.querySelectorAll('.mm-prop').forEach(p => p.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;                                          // Touch: kein Neigen (jede Bewegung zeichnete die Booster mit Schatten-Filter neu → Ruckeln)
        const r = p.getBoundingClientRect(); p.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); p.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }));
    el.querySelector('.mm-opt-close').onclick = el.querySelector('.opt-x').onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); mmCloseOptions(); };
    el.querySelector('.mm-news-btn').onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); mmOpenNews(); };
    el.querySelector('.mm-gear-btn').onclick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); mmOpenOptions(); };   // Zahnrad: Optionen auch, wenn die Knopfleiste nicht ganz passt (Handy)
    if (typeof clChromeInit === 'function') clChromeInit(el);
    el.querySelector('.mm-news-close').onclick = mmCloseNews;
    el.querySelector('.mm-news').addEventListener('click', e => { if (e.target.classList.contains('mm-options')) mmCloseNews(); });
    el.querySelectorAll('.mm-news-tabs button').forEach(b => b.onclick = () => mmNewsTab(b.dataset.t));
    mmNewsDot();
    el.querySelector('.mm-opt').addEventListener('click', e => { if (e.target.classList.contains('mm-options')) mmCloseOptions(); });
    return el;
}
// Deck-Box zeigt ein eigenes Deck (sonst ein Turnier-Deck), der Stapel je Set einen Booster
function mmFillProps() {
    const decks = loadCustomDecks().filter(d => d && CARDS[d.hero] && d.cards);
    const d = decks.find(x => !isTourneyDeck(x)) || decks[0];
    MM.el.querySelector('.mm-deckbox').innerHTML = d ? deckBoxHTML(d, 'big') : '<div class="dbox-special">+</div>';
    const pile = MM.el.querySelector('.mm-pile');
    pile.innerHTML = BOOSTER_SETS.slice(-4).map((b, i, a) => `<img class="mm-pack" style="--k:${i - (a.length - 1) / 2}" src="${encodeURI(b.imgs[b.imgs.length - 1])}" alt="" draggable="false" onerror="this.src='${BOOSTER_FALLBACK}'">`).join('');
}
function openMainMenu(boot) {
    if (typeof initMatchBackground === 'function') initMatchBackground();             // Ordnerliste der Matten (über http)
    const el = mmBuild();
    mmFillProps();
    const hasGame = !!(G && !G.gameOver);
    el.classList.toggle('has-game', hasGame);                                          // laufende Partie scheint durch (pausiert, nicht bedienbar; online läuft sie weiter)
    el.classList.toggle('has-board', !!G);                                              // auch nach Partieende: letztes Spielfeld (Karten …) abgedunkelt dahinter
    document.body.classList.toggle('mm-board-off', !G);                                 // ohne Partie (Seitenstart): Spielfeld nie sichtbar (auch nicht, wenn das Menü kurz verdeckt/ausgeblendet ist)
    document.body.classList.add('mm-open');
    MM.covered = undefined; el.style.visibility = '';
    el.classList.remove('out'); el.classList.toggle('boot', !!boot); el.style.display = 'flex';   // boot: beim Seitenstart ohne Einblenden (sonst schiene das Spielfeld durch)
    void el.offsetWidth; el.classList.add('in');
    document.body.classList.remove('side-open', 'pf-game');                              // Menü: Hochformat-Hinweis wieder an
    try { if (document.fullscreenElement || document.webkitFullscreenElement) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}   // Menü: im Vollbild wieder Querformat
    if (!G && !clOn()) mmBackground(true); else { clearInterval(MM.bgTimer); MM.bgTimer = 0; }   // Classic: keine Matten (alte Website)
    mmWatch(true); mmWake(800);
    if (typeof clMenuShown === 'function') clMenuShown();
}
function mmHide() {
    if (!MM.el || MM.el.style.display === 'none') return;
    mmCloseOptions(); mmCloseNews(); if (typeof closePlay === 'function') closePlay();
    document.body.classList.remove('mm-board-off', 'mm-open');
    document.body.classList.add('pf-game');                                             // Spielfeld darf ins Hochformat
    try { screen.orientation.unlock(); } catch (e) {}                                   // Vollbild-Sperre aufs Querformat lösen
    MM.el.classList.remove('in'); MM.el.classList.add('out');
    clearInterval(MM.bgTimer); MM.bgTimer = 0;
    setTimeout(() => { if (MM.el.classList.contains('out')) { MM.el.style.display = 'none'; cancelAnimationFrame(MM.raf); MM.raf = 0; mmWatch(false); mmSparksRun(false); } }, 450);
}
// Esc im Hauptmenü: offenes Unterfenster schließen, sonst zurück in die laufende Partie
function mmEscape() {
    if (!MM.el) return;
    if (typeof clFaqOpen === 'function' && clFaqOpen()) clCloseFaq();
    else if (typeof psOpen === 'function' && psOpen()) closePlay();
    else if (!MM.el.querySelector('.mm-opt').hidden) mmCloseOptions();
    else if (!MM.el.querySelector('.mm-news').hidden) mmCloseNews();
    else if (MM.el.classList.contains('has-game') && G && !G.gameOver) mmHide();
}
// Partie pausiert, solange das Hauptmenü offen ist (Online-Partien laufen weiter)
function mmGamePaused() { return (mmVisible() || (typeof OPTS !== 'undefined' && !!OPTS.bt)) && !!G && !G.gameOver && !G.online; }   // OPTS.bt: Spielfeld-Größe am Spielfeld (options.js)
function mmVisible() { return !!(MM.el && MM.el.style.display !== 'none' && !MM.el.classList.contains('out')); }
// Klick: kurzer Druck-Effekt + Lichtpuls an der Klickstelle, dann die Aktion
function mmAction(btn, a, e) {
    if (typeof sfx !== 'undefined') sfx.play('click');
    btn.classList.remove('mm-hit'); void btn.offsetWidth; btn.classList.add('mm-hit');
    mmBurst(e.clientX, e.clientY);
    const go = {
        continue: () => mmHide(),
        quick: () => openPlay(),
        learn: () => openLearnMenu(),
        faq: () => clOpenFaq(),
        news: () => mmOpenNews(),
        roguelike: () => { mmHide(); loadFeature('roguelike').then(() => RL.openClassSelect()).catch(e => { console.error(e); openMainMenu(); }); },   // roguelike*.js erst jetzt (main.js loadFeature)
        forge: () => loadFeature('forge').then(() => openForge()).catch(e => console.error(e)),       // cardforge*.js erst jetzt
        decks: () => openDeckOverview(),
        booster: () => { MM.el.querySelector('.mm-boosters').classList.add('burst'); setTimeout(() => { MM.el.querySelector('.mm-boosters').classList.remove('burst'); bModal().style.display = "flex"; boosterPicker(); }, 260); },
    }[a];
    if (go) setTimeout(go, a === 'booster' ? 0 : 120);
}
// Optionen: Reiter mit allen Einstellungen (js/options.js)
function mmOpenOptions() {
    optRender(MM.el.querySelector('.mm-opt-body'));
    const o = MM.el.querySelector('.mm-opt'); o.hidden = false; void o.offsetWidth; o.classList.add('in');
}
function mmCloseOptions() {
    if (!MM.el) return;
    const o = MM.el.querySelector('.mm-opt'); if (o.hidden) return;
    o.classList.remove('in'); o.hidden = true;
}

// ---------------------------------------------------------------- Neuigkeiten (Changelog aus js/changelog.js)
// Dezenter Knopf unten rechts; Punkt am Knopf, solange es seit dem letzten Öffnen neue Highlights gibt.
const NEWS_KEY = 'wow_tcg_news_seen';
// Datum des neuesten Highlights (CHANGELOG.top[0][0]) für den Punkt am Neuigkeiten-Knopf – changelog.js lädt erst beim Klick.
// Muss zu js/changelog.js passen (bin/ruletests.js prüft das)
const NEWS_LAST = '2026-12-23';
// Rechtlicher Hinweis (Tab „Rechtliches“): bewusst nur Englisch (Wunsch des Nutzers). Markenzeilen nach den
// Blizzard Trademark Usage Guidelines (blizzard.com/legal/38fd0408-8431-469a-99bc-2cd9eb9462c8).
const LEGAL_NOTICE = [
    ['Unofficial fan project',
     'This game is a free, non-commercial fan project made by fans for fans. It is not affiliated with, endorsed, sponsored, or approved by Blizzard Entertainment, Inc., The Upper Deck Company, or Cryptozoic Entertainment. Nothing in this project should be understood as an official product or as implying any relationship with these companies.'],
    ['Trademarks',
     'World of Warcraft® and Warcraft® are trademarks or registered trademarks of Blizzard Entertainment, Inc., in the U.S. and/or other countries. Blizzard Entertainment® is a trademark or registered trademark of Blizzard Entertainment, Inc., in the U.S. and/or other countries. Upper Deck is a trademark of The Upper Deck Company. Cryptozoic is a trademark of Cryptozoic Entertainment. All other trademarks are the property of their respective owners.'],
    ['Copyright',
     'The World of Warcraft Trading Card Game was published under license from Blizzard Entertainment by The Upper Deck Company (2006–2010) and by Cryptozoic Entertainment (2010–2013). All card names, card texts, card artwork, game rules, logos, characters, and other related content are © Blizzard Entertainment, Inc., The Upper Deck Company, Cryptozoic Entertainment, and the respective artists. All rights remain with their respective owners. This project claims no ownership of any of this material.'],
    ['Non-commercial use',
     'This project is provided free of charge. It is not sold, and no money is made from it. Content owned by the rights holders is used solely for non-commercial fan purposes, to preserve and play a discontinued card game.'],
    ['Removal on request',
     'If you are a rights holder and object to any content in this project, please get in touch. The content in question will be removed promptly.'],
    ['No warranty',
     'This software is provided "as is", without warranty of any kind. Use at your own risk.'],
];
function mmNewsDate(d) {
    try { return new Date(d + 'T12:00:00').toLocaleDateString(LANG === 'de' ? 'de-DE' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d; }
}
function mmNewsDot() {
    let seen = ''; try { seen = localStorage.getItem(NEWS_KEY) || ''; } catch (e) {}
    const last = typeof CHANGELOG !== 'undefined' && CHANGELOG.top.length ? CHANGELOG.top[0][0] : NEWS_LAST;
    MM.el.querySelector('.mm-news-btn').classList.toggle('new', !!last && last > seen);
}
function mmNewsTab(t) {
    const L = LANG === 'de' ? 0 : 1, body = MM.el.querySelector('.mm-news-body');
    MM.el.querySelectorAll('.mm-news-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    const C = typeof CHANGELOG !== 'undefined' ? CHANGELOG : { top: [], days: [] };
    if (t === 'top') {
        // Highlights gleicher Tage unter einem Datum
        const g = []; C.top.forEach(([d, de, en]) => { const x = g[g.length - 1]; if (x && x.d === d) x.l.push(L ? en : de); else g.push({ d, l: [L ? en : de] }); });
        body.innerHTML = g.map(x => `<div class="mm-news-day"><time>${mmNewsDate(x.d)}</time><ul>${x.l.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('');
    } else if (t === 'fun') {
        const f = (C.fun || []).slice().sort((a, b) => a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0);
        body.innerHTML = `<p class="mm-news-intro">${tr('Dinge, die schiefgingen – und inzwischen behoben sind.')}</p>`
            + f.map(([d, de, en]) => { const [h, x] = L ? en : de; return `<div class="mm-news-fun"><time>${mmNewsDate(d)}</time><b>${esc(h)}</b><p>${esc(x)}</p></div>`; }).join('');
    } else if (t === 'legal') {
        body.innerHTML = `<p class="mm-news-intro">Legal notice / disclaimer</p>` + LEGAL_NOTICE.map(([h, x]) => `<div class="mm-news-fun"><b>${esc(h)}</b><p>${esc(x)}</p></div>`).join('');
    } else body.innerHTML = C.days.map(([d, l]) => `<div class="mm-news-day small"><time>${mmNewsDate(d)}</time><ul>${l.map(p => `<li>${esc(p[L])}</li>`).join('')}</ul></div>`).join('');
    body.scrollTop = 0;
}
function mmOpenNews() {
    if (typeof CHANGELOG === 'undefined') { loadFeature('changelog').then(mmOpenNews, () => {}); return; }   // changelog.js erst beim ersten Öffnen
    mmNewsTab('top');
    const o = MM.el.querySelector('.mm-news'); o.hidden = false; void o.offsetWidth; o.classList.add('in');
    try { if (typeof CHANGELOG !== 'undefined' && CHANGELOG.top.length) localStorage.setItem(NEWS_KEY, CHANGELOG.top[0][0]); } catch (e) {}
    mmNewsDot();
}
function mmCloseNews() {
    if (!MM.el) return;
    const o = MM.el.querySelector('.mm-news'); if (o.hidden) return;
    o.classList.remove('in'); o.hidden = true;
}

// ---------------------------------------------------------------- Hintergrund: Matten im Wechsel, Parallax, Glut
function mmBackground(first) {
    const layers = MM.el.querySelectorAll('.mm-bg-layer');
    const files = (typeof MATCH_BG !== 'undefined' ? MATCH_BG.files : []).slice();
    const show = (left) => {
        if (!files.length || left <= 0) return;
        const f = files.splice(Math.floor(Math.random() * files.length), 1)[0], url = 'backgrounds/' + encodeURIComponent(f);
        const img = new Image();
        img.onload = () => {
            MM.bgFront = 1 - MM.bgFront;
            const l = layers[MM.bgFront], other = layers[1 - MM.bgFront];
            l.style.backgroundImage = `url("${url}")`;
            l.style.setProperty('--ox', (Math.random() * 60 + 20).toFixed(0) + '%'); l.style.setProperty('--oy', (Math.random() * 60 + 20).toFixed(0) + '%');
            l.classList.remove('kb'); void l.offsetWidth; l.classList.add('on', 'kb'); other.classList.remove('on');
        };
        img.onerror = () => show(left - 1);
        img.src = url;
    };
    if (first || !layers[MM.bgFront].classList.contains('on')) show(files.length);
    clearInterval(MM.bgTimer);
    MM.bgTimer = setInterval(() => show(files.length || ((typeof MATCH_BG !== 'undefined' ? MATCH_BG.files : []).length)), 60000);   // Matte wechselt einmal pro Minute (so lange dauert auch der langsame Zoom)
}
// Liegt ein (fast) undurchsichtiges Vollbild-Fenster über dem Menü (Deck-Übersicht, Deck-Builder, Booster, Roguelike …),
// wird das Menü unsichtbar und die Glut pausiert: Tablets (hohe Pixeldichte) gehen sonst die Grafik-Kacheln aus und das Fenster
// wird nur teilweise gezeichnet (Xiaomi Pad 7: untere Hälfte samt Schließen-Knopf fehlte).
function mmCovered() {
    const z0 = parseInt(getComputedStyle(MM.el).zIndex) || 0;
    return [...document.body.children].some(e => {
        if (e === MM.el || e.tagName === 'SCRIPT' || e.id === 'boot-cover') return false;   // Start-Abdeckung blendet aus: das Menü muss darunter schon sichtbar sein
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || (parseInt(cs.zIndex) || 0) <= z0 || +cs.opacity < .99) return false;
        const r = e.getBoundingClientRect();
        if (r.left > 1 || r.top > 1 || r.right < innerWidth - 1 || r.bottom < innerHeight - 1) return false;
        const a = cs.backgroundColor.match(/[\d.]+/g);                                  // rgb(…) = deckend, rgba(…) ab 85 %
        return cs.backgroundImage !== 'none' || !!(a && (a.length < 4 || +a[3] >= .85));
    });
}
// Ein Glutfunke als fertiges Bild (Verlauf wie zuvor je Funke: hell-gelb → orange → transparent), skaliert gezeichnet
function mmSparkSprite() {
    if (MM.spr) return MM.spr;
    const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S * 2;
    const c = cv.getContext('2d'), g = c.createRadialGradient(S, S, 0, S, S, S);
    g.addColorStop(0, 'rgba(255,220,140,1)'); g.addColorStop(.35, 'rgba(255,140,40,.55)'); g.addColorStop(1, 'rgba(255,90,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, S * 2, S * 2);
    return (MM.spr = cv);
}
// Glut als GPU-Animation: jeder Funke ist ein Element mit vorausberechneter Bahn (Web-Animation aus transform/opacity) –
// dieselben Formeln wie früher je Bild (60-Hz-Schritte), aber der Compositor bewegt sie; der Hauptthread rechnet nur beim Entstehen.
// Früher: Canvas jedes Bild neu (Tablet, 120 Hz: ~16 % Hauptthread + ~12 % Compositor, bin/perfprobe.js).
function mmSparkUrl() { return MM.sprUrl || (MM.sprUrl = mmSparkSprite().toDataURL()); }
function mmSparkAdd(s) {
    const box = MM.sbox || (MM.sbox = MM.el.querySelector('.mm-sparks'));
    const R = s.r * 4, ms = 1000 / 60, pts = [], step = s.burst ? 2 : 15;
    // Bahn wie früher: je Bild erst bewegen, dann (falls noch lebendig) zeichnen
    for (;;) {
        s.x += s.vx + (s.burst ? 0 : Math.sin((s.y + s.r * 40) / 90) * .12); s.y += s.vy;
        if (s.burst) { s.vy += .12; s.vx *= .96; s.life -= .03; } else s.life -= .0011;
        if (s.life <= 0 || s.y < -20) break;
        pts.push([s.x - R, s.y - R, Math.min(1, s.life * 1.4) * (s.burst ? 1 : .8)]);
    }
    if (!pts.length) return;
    const N = pts.length, idx = [];
    for (let i = 0; i < N; i += step) idx.push(i);
    if (idx[idx.length - 1] !== N - 1) idx.push(N - 1);
    const outer = document.createElement('i'), inner = document.createElement('i');
    outer.className = 'mm-spark'; inner.style.cssText = `width:${2 * R}px;height:${2 * R}px;background-image:url(${mmSparkUrl()})`;
    outer.appendChild(inner); box.appendChild(outer);
    s.el = outer;
    if (!s.burst) outer.style.transform = `translate(${(-MM.tx * 26 * s.depth).toFixed(2)}px, ${(-MM.ty * 16 * s.depth).toFixed(2)}px)`;   // Parallax (nur bei Mausbewegung neu)
    const at = i => ({ transform: `translate(${pts[i][0].toFixed(2)}px, ${pts[i][1].toFixed(2)}px)`, opacity: pts[i][2] });
    // Jedes Bild steht bis zum nächsten (wie früher); das letzte bis zum Ende, dann ist der Funke weg
    s.inner = inner; s.kf = idx.map(i => ({ offset: i / N, ...at(i) })).concat([{ offset: 1, ...at(N - 1) }]); s.dur = N * ms; s.t = 0;
    MM.sparks.push(s);
    if (MM.run) mmSparkAnim(s);
}
// Animation (neu) starten ab s.t. Angehalten wird durch Entfernen (Stelle in s.t gemerkt): eine pausierte Web-Animation
// erzwang auf dem Tablet weiter 120 Bilder/s im Hauptthread, auch bei ausgeblendetem Menü.
function mmSparkAnim(s) {
    s.anim = s.inner.animate(s.kf, { duration: s.dur, easing: 'linear' });
    s.anim.currentTime = s.t;
    s.anim.onfinish = () => { s.el.remove(); MM.sparks = MM.sparks.filter(x => x !== s); };
}
function mmBurst(x, y) {
    for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4;
        mmSparkAdd({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1, r: 1 + Math.random() * 2.2, burst: true }); }
}
// Neue Funken wie früher: je Bild mit 12 % Wahrscheinlichkeit, solange weniger als 28 schweben – als Wartezeit gezogen (gleiche Verteilung)
function mmSparkSpawn() {
    clearTimeout(MM.spT); MM.spT = 0; if (!MM.run) return;
    if (MM.sparks.filter(s => !s.burst).length < 28)
        mmSparkAdd({ x: Math.random() * innerWidth, y: innerHeight + 10, vx: (Math.random() - .5) * .15, vy: -(.15 + Math.random() * .35), life: 1, r: .8 + Math.random() * 2, depth: .4 + Math.random() * .9 });
    const frames = Math.max(1, Math.ceil(Math.log(1 - Math.random()) / Math.log(1 - .12)));
    MM.spT = setTimeout(mmSparkSpawn, frames * 1000 / 60);
}
// Glut läuft nur, solange das Menü sichtbar und nicht verdeckt ist (sonst angehalten, wie früher)
function mmSparksRun(on) {
    if (MM.run === on) return; MM.run = on;
    MM.sparks.forEach(s => {
        if (on) { if (!s.anim) mmSparkAnim(s); }
        else if (s.anim) { s.t = s.anim.currentTime || 0; s.anim.onfinish = null; s.anim.cancel(); s.anim = null; }
    });
    if (on) mmSparkSpawn(); else { clearTimeout(MM.spT); MM.spT = 0; }
}
// Verdeckt-Prüfung und Parallax laufen nur, solange sich etwas ändert: nach DOM-Änderungen oder Übergängen außerhalb des Menüs
// jedes Bild (wie früher, damit beim Schließen eines Fensters kein Bild lang das Spielfeld durchscheint), bei Mausbewegung,
// bis der Hintergrund nachgezogen hat. Sonst steht die Schleife – das Menü kostet im Stillstand fast nichts.
function mmWake(ms) {
    MM.hot = Math.max(MM.hot || 0, performance.now() + ms);
    if (!MM.raf && MM.el && MM.el.style.display !== 'none') MM.raf = requestAnimationFrame(mmTick);
}
function mmCoverCheck() {
    const c = mmCovered();
    if (c !== MM.covered) { MM.covered = c; MM.el.style.visibility = c ? 'hidden' : ''; }
    mmSparksRun(!c && !clOn());                                                        // Classic: keine Glut (alte Website)
}
function mmWatch(on) {
    if (!on) { if (MM.obs) MM.obs.disconnect(); return; }
    if (!MM.obs) {
        const outside = n => !!n && !(MM.el && MM.el.contains(n));
        MM.obs = new MutationObserver(list => {
            if (!list.some(m => outside(m.target))) return;
            if (MM.el.style.display !== 'none') { mmCoverCheck(); mmWake(700); }       // sofort (vor dem nächsten Bild) und noch eine Weile jedes Bild
        });
        const ev = (t, ms) => document.addEventListener(t, e => { if (outside(e.target) && MM.el.style.display !== 'none') mmWake(ms); }, true);
        ev('transitionrun', 1500); ev('animationstart', 1500); ev('transitionend', 150); ev('animationend', 150);
    }
    MM.obs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
}
function mmTick() {
    MM.raf = 0;
    if (!MM.el || MM.el.style.display === 'none') return;
    const now = performance.now();
    mmCoverCheck();
    // Verdeckt (Deck-Übersicht, Builder …): Schleife ruht – das Schließen des Fensters weckt sie über den MutationObserver (mmWatch).
    // Vorher lief sie verdeckt jedes Bild weiter (getComputedStyle aller Fenster je Bild, Tablet ruckelte in der Deck-Übersicht)
    let more = now < MM.hot || MM.covered === undefined;
    if (!MM.covered) {
        // Alle Bewegungen nach Zeit (ausgelegt auf 60 Hz): bei 90/120/144 Hz gleich schnell, nur flüssiger
        const f = Math.min(4, Math.max(0, (now - (MM.tPrev && now - MM.tPrev < 200 ? MM.tPrev : now - 16.667)) / 16.667)); MM.tPrev = now;
        // Parallax: Hintergrund folgt der Maus träge, die Glut davor stärker (Tiefe)
        const kp = 1 - Math.pow(1 - .015, f);
        MM.tx += (MM.mx - MM.tx) * kp; MM.ty += (MM.my - MM.ty) * kp;
        // Verschiebung direkt als transform der Ebenen (gleiche Werte wie --px/--py in style.css): eine geerbte
        // Variable am Menü ließe jedes Bild den Stil des ganzen Menüs neu berechnen (Tablet: ~3,5 ms pro Bild beim Berühren)
        const pxs = MM.tx.toFixed(4), pys = MM.ty.toFixed(4);
        if (pxs !== MM.pxs || pys !== MM.pys) {
            MM.pxs = pxs; MM.pys = pys;
            const bg = MM.bgEl || (MM.bgEl = MM.el.querySelector('.mm-bg')), pr = MM.prEl || (MM.prEl = MM.el.querySelector('.mm-props'));
            if (bg) bg.style.transform = `translate3d(${(MM.tx * -16).toFixed(2)}px, ${(MM.ty * -10).toFixed(2)}px, 0)`;
            if (pr) pr.style.transform = `translate3d(${(MM.tx * 8).toFixed(2)}px, ${(MM.ty * 5).toFixed(2)}px, 0)`;
            for (const s of MM.sparks) if (!s.burst && s.el) s.el.style.transform = `translate(${(-MM.tx * 26 * s.depth).toFixed(2)}px, ${(-MM.ty * 16 * s.depth).toFixed(2)}px)`;
        }
        if (Math.abs(MM.mx - MM.tx) > 1e-4 || Math.abs(MM.my - MM.ty) > 1e-4) more = true;   // noch nicht nachgezogen
    } else MM.tPrev = 0;
    if (more) MM.raf = requestAnimationFrame(mmTick);
}
document.getElementById('btn-main-menu').onclick = () => openMainMenu();

// ---------------------------------------------------------------- Musik: beim Spielstart die ersten 35 s, ein- und ausgeblendet
// Browser erlauben Ton erst nach einer Bedienung – ist er blockiert, startet die Musik mit dem ersten Klick bzw. Tastendruck.
const MM_MUSIC = { el: null, started: false, len: 35, vol: .45, fadeIn: .6 };
function mmMusicStart() {
    if (MM_MUSIC.started || (typeof sfx !== 'undefined' && sfx.muted)) return;
    const a = MM_MUSIC.el || (MM_MUSIC.el = Object.assign(new Audio('music/menu.mp3'), { preload: 'auto' }));
    a.volume = 0;
    a.play().then(() => {
        MM_MUSIC.started = true;
        ['pointerdown', 'keydown'].forEach(t => removeEventListener(t, mmMusicStart, true));
        const t0 = performance.now();
        // Timer statt requestAnimationFrame: läuft auch im Hintergrund-Tab weiter, die Musik endet sicher nach 35 s
        // Beim Ein-/Ausblenden alle 50 ms, dazwischen (Lautstärke konstant) höchstens alle 500 ms – spart ~20 Weckrufe je Sekunde;
        // Ton aus hält die Musik direkt an (main.js, Sound-Knopf)
        const tick = () => {
            const t = (performance.now() - t0) / 1000;
            if (a.paused || t >= MM_MUSIC.len || (typeof sfx !== 'undefined' && sfx.muted)) { a.pause(); return; }
            a.volume = MM_MUSIC.vol * musicGain() * Math.max(0, Math.min(1, t / MM_MUSIC.fadeIn, (MM_MUSIC.len - t) / 4));   // kurz ein-, 4 s ausblenden
            const hold = MM_MUSIC.len - 4 - t;                                                 // Sekunden bis zum Ausblenden
            setTimeout(tick, t < MM_MUSIC.fadeIn || hold <= 0 ? 50 : Math.max(50, Math.min(500, hold * 1000)));
        };
        setTimeout(tick, 50);
    }).catch(() => {});
}
mmMusicStart();
['pointerdown', 'keydown'].forEach(t => addEventListener(t, mmMusicStart, true));
