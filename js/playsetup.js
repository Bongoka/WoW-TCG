// ============================================================================
// SPIELEN – ein Bildschirm für alle Modi: 1 gegen 1, 2 gegen 2, Raid, Dungeon – am Gerät oder online.
// Oben der Modus und rechts „Am Gerät | Online“, bei Raid/Dungeon darunter die Begegnungen als Box, in der Mitte die
// Plätze (Deck-Box + Steuerung, Seiten mit „VS“ dazwischen), unten eine Statuszeile und der Start-Knopf.
// Online: „Online“ erstellt sofort eine eigene Lobby für den gewählten Modus (Code oben rechts); dieselben Plätze zeigen
// den Raum (NET.room, online.js); einer anderen Lobby tritt man per Code bei (Chat und Lobby-Liste kommen später anders).
// Das Fenster hat eine feste Größe; beim Umschalten wird nichts neu aufgebaut: psMorph gleicht das DOM nur ab (Bilder laden
// nicht neu, Animationen laufen nicht erneut), Bereiche klappen weich auf/zu (.ps-fold), Plätze gleiten an ihre neue Stelle.
// Regeln und Starts bleiben, wo sie sind: initGame (main.js), initRaid (raidui.js), netHost/netStart/netJoin (online.js);
// hier nur die Oberfläche und der Start des 2 gegen 2 am Gerät (initTeam, auch als Hotseat).
// ============================================================================
const PS_KEY = 'wow_tcg_play_ui';
const PLAY_KEY = 'wow_tcg_play_setup';                                                 // 1 gegen 1 (Decks, Spieler/CPU) – wie bisher
const PS_MODES = ['duel', 'team', 'raid', 'bonus'];   // Raids und Dungeons teilen sich einen Reiter; bonus: Battlegrounds (nur am Gerät)
const PS_MODE_LABEL = { duel: () => tr('1 gegen 1'), team: () => tr('Teams'), raid: () => tr('Raid & Dungeon'), bonus: () => tr('Bonus') };
// Bonus-Modi (1 gegen 1 mit eigenen Regeln): Strand of the Ancients (strand.js), Warsong Gulch (warsong.js), Arena Grand Melee (agm.js) – Wahl in der Mitte statt „VS“
// art: Ausschnitt der Modus-Karten (backgrounds/bonus, aus cards/strand bzw. cards/warsong) – Kachel und Fenster-Hintergrund
const PS_BONUS = { strand: { name: 'Strand of the Ancients', art: 'backgrounds/bonus/strand.webp', rules: 'cards/strand scans/STRAND-8 Rules Card.webp', sub: () => tr('Tore stürmen · zwei Runden'), hint: () => tr('Zwei Runden: Jeder greift einmal die Tore an – wer mehr Siegpunkte holt, gewinnt.') },
    warsong: { name: 'Warsong Gulch', art: 'backgrounds/bonus/warsong.webp', bg: 'backgrounds/bonus/warsong_map.webp', rules: 'cards/warsong scans/WARSONG-3 Rules Card.webp', sub: () => tr('Flaggen erobern · 3 Siegpunkte'), hint: () => tr('Erobere die gegnerische Flagge und halte sie bis zu deinem Zugbeginn – wer zuerst 3 Siegpunkte hat, gewinnt.') },
    arena: { name: 'Arena Grand Melee', kind: 'Arena', art: 'backgrounds/bonus/arena.webp', rules: 'cards/arena scans/ARENA-115 Rules Card.webp', sub: () => tr('Jeder Zug · eine Arena-Karte'), hint: () => tr('In jedem Zug deckt der Zugspieler eine Karte des gemeinsamen Arena-Decks auf – sie verändert die Regeln für alle.') } };
const PS = { el: null, mode: 'duel', raid: 'onyxia', bonus: 'strand', team: null, anim: false, h: [] };
try {
    const o = JSON.parse(localStorage.getItem(PS_KEY) || 'null');
    if (o) {
        if (PS_MODES.includes(o.mode)) PS.mode = o.mode;
        if (typeof o.raid === 'string') PS.raid = o.raid;
        if (PS_BONUS[o.bonus]) PS.bonus = o.bonus;
        if (o.mode === 'strand') { PS.mode = 'bonus'; PS.bonus = 'strand'; }                // früher eigener Reiter „Strand of the Ancients“
        if (o.mode === 'dungeon') { PS.mode = 'raid'; if (typeof o.dungeon === 'string') PS.raid = o.dungeon; }   // früher eigener Reiter „Dungeon“
        if (Array.isArray(o.team)) PS.team = o.team;
    } else if (typeof RAID_UI !== 'undefined' && RAIDS[RAID_UI.raid]) PS.raid = RAID_UI.raid;   // alte Raid-Einstellung übernehmen
} catch (e) {}
// Teams am Gerät: bis zu 5 je Seite, gerade Plätze = Team A, ungerade = Team B; ohne Einstellung 2 gegen 2, die übrigen Plätze sind aus
const PS_TEAM_MAX = 5;
PS.team = Array.from({ length: PS_TEAM_MAX * 2 }, (_, i) => { const x = (PS.team || [])[i] || {}; return { c: ['human', 'cpu', 'off'].includes(x.c) ? x.c : i === 0 ? 'human' : i < 4 ? 'cpu' : 'off', d: x.d || '' }; });
for (const k of [0, 1]) if (!PS.team.some((x, i) => i % 2 === k && x.c !== 'off')) PS.team[k].c = 'cpu';           // je Seite mindestens einer
const psTeamOn = k => PS.team.map((x, i) => i).filter(i => i % 2 === k && PS.team[i].c !== 'off');
const psSave = () => { try { localStorage.setItem(PS_KEY, JSON.stringify({ mode: PS.mode, raid: PS.raid, bonus: PS.bonus, team: PS.team })); } catch (e) {} };
const psClick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); };

// Regelkarten (Info-Knopf): Bonus-Modi zeigen die gedruckte Karte, Raids und Dungeons eine eigene im selben Pergament-Stil (psRaidRules)
// Regelkarte eines Bonus-Modus groß zeigen (Info-Knopf auf der Kachel); Klick oder Esc schließt
function psRulesCard(k) {
    const b = PS_BONUS[k]; if (!b || !b.rules) return;
    document.querySelectorAll('.ps-rules').forEach(o => o.remove());
    const el = document.createElement('div'); el.className = 'ps-rules';
    el.innerHTML = `<figure><img src="${esc(encodeURI(b.rules))}" alt="${esc(b.name)}"><figcaption>${esc(b.name)} – ${esc(tr('Regeln'))}</figcaption></figure>`;
    const close = () => { document.removeEventListener('keydown', key, true); el.classList.add('out'); setTimeout(() => el.remove(), 180); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } };
    el.addEventListener('click', () => { psClick(); close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(el);
}
// Regelkarte eines Raids oder Dungeons (Info-Knopf am Boss-Platz und in der Auswahl): Texte in raidrules.js (lädt erst hier), nur Regeln, keine Spoiler.
// Klick daneben, × oder Esc schließt
function psRaidRules(id) {
    const R = RAIDS[id]; if (!R) return;
    loadFeature('raidrules').then(() => {
        const D = RAID_RULES[id]; if (!D) return;
        document.querySelectorAll('.ps-rules').forEach(o => o.remove());
        const e = x => esc(x[LANG === 'de' ? 0 : 1]);
        const rows = l => l.map(x => `<li><b>${e(x[0])}</b><span>${e(x[1])}</span></li>`).join('');
        const track = l => '<ol class="rr-track">' + [1, 2, 3, 4].map(n => `<li><i>${n}</i><b>Level ${n}</b></li>${l[n - 1] ? `<li class="to"><span>${e(l[n - 1])}</span></li>` : ''}`).join('') + '</ol>';
        const el = document.createElement('div'); el.className = 'ps-rules rr';
        el.innerHTML = `<div class="rr-card" role="dialog" aria-modal="true" aria-label="${esc(R.name)} – ${esc(tr('Regeln'))}"><button class="rr-x" title="${esc(tr('Schließen'))}" aria-label="${esc(tr('Schließen'))}">×</button>`
            + `<h2>${esc(R.name)}</h2><p class="rr-goal">${e(D.goal)}</p><div class="rr-body" tabindex="0">`
            + D.sec.map(s => `<h3>${e(s.h)}</h3>` + (s.steps ? `<ol class="rr-steps n${s.steps.length}">${rows(s.steps)}</ol>` : s.track ? track(s.track) : `<ul class="rr-rules">${rows(s.rules)}</ul>`)).join('') + '</div></div>';
        const close = () => { document.removeEventListener('keydown', key, true); el.classList.add('out'); setTimeout(() => el.remove(), 180); };
        const key = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); close(); } };
        el.addEventListener('click', ev => { if (ev.target === el || ev.target.closest('.rr-x')) { psClick(); close(); } });
        document.addEventListener('keydown', key, true);
        document.body.appendChild(el);
        el.querySelector('.rr-body').focus({ preventScroll: true });                        // Pfeiltasten scrollen
    }).catch(() => {});
}
// Alle Begegnungen und die gewählte: erst die Dungeons, dann die Raids, jeweils nach RAIDS[id].order, bei Gleichstand nach Namen.
// Neue Einträge ordnen sich damit von selbst ein (ohne order: ans Ende ihrer Gruppe).
const psOrd = R => typeof R.order === 'number' ? R.order : 999;
const psIsDg = R => !!R.dungeon && !R.raidGroup;                                       // raidGroup: Raid ohne Boss-Spieler (Caverns of Time) – läuft wie ein Dungeon, steht bei den Raids
const psEncs = () => Object.values(RAIDS).sort((a, b) => (psIsDg(a) === psIsDg(b) ? 0 : psIsDg(a) ? -1 : 1)
    || psOrd(a) - psOrd(b) || String(a.name).localeCompare(String(b.name)));
function psEnc() {
    const l = psEncs();
    if (!l.some(R => R.id === PS.raid) && l[0]) PS.raid = l[0].id;
    return PS.raid;
}
const psRaidMode = (mode = PS.mode) => mode === 'raid';
// Online-Modus (NET_MODES) zum Bildschirm-Modus und zurück
const psNetSel = () => ({ mode: psRaidMode() ? 'raid' : PS.mode, raid: psRaidMode() ? psEnc() : (netModeSel().raid || 'onyxia') });
const psModeOfRoom = r => r.mode;
const psInRoom = () => !!(NET.role && NET.room);

// ---------------------------------------------------------------- 1 gegen 1 am Gerät (Einstellung wie bisher)
function playSetup() {
    let v = {}; try { v = JSON.parse(localStorage.getItem(PLAY_KEY) || '{}') || {}; } catch (e) {}
    const ok = id => !!id && String(id).startsWith('custom_') && !!pickDeck(id);           // gelöschte Decks → wieder Zufall
    return { p: ok(v.p) ? v.p : '', o: ok(v.o) ? v.o : '', c1: v.c1 === 'cpu' ? 'cpu' : 'human', c2: v.c2 === 'human' ? 'human' : 'cpu' };
}
function setPlaySetup(patch) {
    const m = { ...playSetup(), ...patch };
    try { localStorage.setItem(PLAY_KEY, JSON.stringify(m)); } catch (e) {}
    psRefresh();
    return m;
}
// VS: beide gewählten Decks spielen im Hintergrund gegeneinander (vsSim, online.js)
const PS_VS = vsSim(() => document.getElementById('ps-vs'), () => { const m = playSetup(); return [pickDeck(m.p), pickDeck(m.o)]; },
    () => tr('Wähle zuerst beide Decks (nicht Zufall).'));
// Deck-Builder „Spielen“ mit einem Deck: 1 gegen 1 am Gerät mit diesem Deck auf Platz 1
function openPlaySetup(patch) { if (patch) setPlaySetup(patch); openPlay({ mode: 'duel' }); }

// ---------------------------------------------------------------- Fenster
// Feste Größe (css/play.css). Kopf: Modus-Reiter, rechts ohne Lobby „Code + Beitreten“ und „Hosten“, in einer Lobby
// Verbindung, Code, Sichtbarkeit und „Lobby schließen/verlassen“. Fuß: eigener Name (✎ ändern), Statuszeile, Start.
function psBuild() {
    if (PS.el) return PS.el;
    const el = document.createElement('div'); el.id = 'play'; el.className = 'ps'; el.hidden = true;
    el.innerHTML = `<div class="ps-box">
        <button class="ps-x" title="${tr('Schließen')}">×</button>
        <header class="ps-head"><nav class="ps-modes"></nav>
            <span class="ps-join"><input class="ps-code" maxlength="8" placeholder="${tr('Code')}"><button class="ps-join-go">${tr('Beitreten')}</button></span>
            <span class="ps-online"></span></header>
        <div class="ps-main"><div class="ps-board"></div></div>
        <footer class="ps-foot">
            <span class="ps-me"><span class="ps-me-n"></span><input class="ps-name" maxlength="20" hidden><button class="ps-me-edit" title="${tr('Namen ändern')}">✎</button></span>
            <p class="ps-status"></p><button class="ps-go success"></button></footer>
    </div>`;
    document.body.appendChild(el);
    PS.el = el;
    el.addEventListener('click', e => { if (e.target === el) closePlay(); });
    el.querySelector('.ps-x').onclick = () => { psClick(); closePlay(); };
    // Ein Knopf je Aktion (data-h → PS.h): jeder Klick außer „VS“ beendet eine laufende VS-Simulation
    // Wischen über eine Deck-Box mit Pfeilen (1 gegen 1): nach links = nächstes, nach rechts = voriges Einsteigerdeck; der Klick danach öffnet nicht die Übersicht
    let sw = null, swT = 0;
    el.addEventListener('pointerdown', e => { const s0 = e.target.closest && e.target.closest('.ps-hovnav'); sw = s0 && s0.querySelector('.ps-arr') ? { s: s0, x: e.clientX, y: e.clientY } : null; });
    el.addEventListener('pointerup', e => {
        if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y, s0 = sw.s; sw = null;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        const arr = s0.querySelector(dx < 0 ? '.ps-arr.next' : '.ps-arr.prev'); if (!arr) return;
        swT = Date.now(); arr.click();
    });
    el.addEventListener('pointercancel', () => { sw = null; });
    el.addEventListener('click', e => { if (Date.now() - swT < 400 && e.target.closest && e.target.closest('.ps-deck')) { e.stopPropagation(); e.preventDefault(); } }, true);
    el.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
        if (!b.classList.contains('mp-vs')) { PS_VS.stop(); netVsStop(); }
        if (b.dataset.h === undefined || b.disabled) return;
        const fn = PS.h[+b.dataset.h]; if (!fn) return;
        psClick(); fn(b);
    });
    // Einmal-Animationen (Einblenden neuer Plätze, Hüpfer der gewählten Box) entfernen sich selbst
    el.addEventListener('animationend', e => { if (e.target.classList) e.target.classList.remove('ps-new', 'pick'); });
    // Deck-Boxen neigen sich zur Maus wie im Hauptmenü (--tx/--ty, css/play.css)
    el.addEventListener('pointermove', e => {
        const d = e.target.closest && e.target.closest('.ps-deck, .ps-encpick .rsu-raid'); if (!d) return;
        const r = d.getBoundingClientRect();
        d.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); d.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    // Name: Text mit ✎ – Klick macht daraus ein Eingabefeld (Enter/Verlassen speichert, Esc bricht ab)
    const me = el.querySelector('.ps-me'), name = el.querySelector('.ps-name'), shown = el.querySelector('.ps-me-n');
    const edit = on => { me.classList.toggle('edit', on); name.hidden = !on; shown.hidden = on; if (on) { name.value = netName(); name.focus(); name.select(); } };
    const save = () => {
        if (name.hidden) return;
        const v = name.value.trim().slice(0, 20);
        if (v && v !== netName()) {
            try { localStorage.setItem(NET_NAME_KEY, v); } catch (e) {}
            if (NET.role === 'host' && NET.room) { const i = netMySeat(); if (i >= 0) NET.room.seats[i].name = v; netAnnounce(true); netSyncRoom(); }   // eigener Platz in der eigenen Lobby
        }
        shown.textContent = netName(); edit(false);
    };
    el.querySelector('.ps-me-edit').onmousedown = e => { if (!name.hidden) e.preventDefault(); };   // Klick auf ✎ beim Bearbeiten: speichert (kein doppeltes blur)
    el.querySelector('.ps-me-edit').onclick = () => { psClick(); if (name.hidden) edit(true); else save(); };
    shown.onclick = () => edit(true);
    name.onblur = save;
    name.onkeydown = e => { if (e.key === 'Enter') save(); else if (e.key === 'Escape') { e.stopPropagation(); name.value = netName(); save(); } };
    const code = el.querySelector('.ps-code');
    const join = () => { if (!code.value.trim()) { code.focus(); return; } psClick(); const c = code.value; code.value = ''; netJoin(c); psRefresh(); };
    el.querySelector('.ps-join-go').onclick = join;
    code.onkeydown = e => { if (e.key === 'Enter') join(); };
    return el;
}
// o.where: 'online' erstellt eine eigene Lobby (falls man in keiner ist), o.join: Code einer Lobby, der man beitritt
function openPlay(o = {}) {
    let first = PS_ROULETTE_ALWAYS; try { first = first || !localStorage.getItem(PLAY_KEY); } catch (e) {}   // noch nie Decks gewählt: Roulette mit Einsteigerdecks
    const el = psBuild();
    if (PS_MODES.includes(o.mode)) PS.mode = o.mode;
    if (o.join) netJoin(o.join);
    else if (o.where === 'online' && !NET.role) { psHost(); return; }                    // netHost öffnet den Raum selbst (netShowRoom)
    psSave();
    el.querySelector('.ps-me-n').textContent = netName();
    psCrestPreload();
    psRender();
    if (first && PS.mode === 'duel' && !NET.role) psRoulette();
    if (!el.hidden) return;
    el.hidden = false; void el.offsetWidth; el.classList.add('in');
}
// true = Roulette bei jedem Öffnen von „Spielen“ (nur zum Testen; überschreibt dann jedes Mal die gewählten Decks)
const PS_ROULETTE_ALWAYS = false;
// Einsteigerdecks (Starterdecks, js/starterdecks.js): Klassen-Starter 2013 und die Champion-Decks ohne Monster-Helden;
// nur die, die noch in den eigenen Decks sind. Pfeile an der Deck-Box blättern durch sie, das Roulette landet auf zweien davon.
const PS_BEGIN_CHAMPS = ['champion-jainaproudmoore', 'champion-darkladysylvanaswindrunner'];
const psBeginnerDecks = () => typeof STARTER_DECKS === 'undefined' ? [] : STARTER_DECKS.filter(m => m.cat === 'class2013' || PS_BEGIN_CHAMPS.includes(m.key))
    .map(m => pickDeck('custom_starter_' + m.key)).filter(d => d && String(d.id).startsWith('custom_starter_'));
const psShuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
// Band aus Deck-Boxen an Platz si (1 gegen 1): ersetzt die Box durch einen waagerechten Streifen (Nachbarn halb sichtbar)
// und schiebt ihn per CSS-Transition (nur transform, kurz) von Box i0 zu Box i1; Name/Held folgen der Box in der Mitte.
// decks: Decks (null = Zufalls-Box). Rückgabe: false, wenn der Platz fehlt (done wird dann sofort aufgerufen).
function psReel(si, decks, i0, i1, dur, ease, done) {
    const seat = PS.el && PS.el.querySelectorAll('.ps-board .ps-seat')[si], old = seat && seat.querySelector('.ps-deck .dbox');
    if (!psOpen() || !old || PS.mode !== 'duel') { done(); return false; }
    const cs = getComputedStyle(old), W = old.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight), P = W * .45;
    const reel = document.createElement('div'); reel.className = 'ps-reel'; reel.style.width = (W + 2 * P) + 'px'; reel.style.margin = `0 ${-P}px`;
    const strip = document.createElement('div'); strip.className = 'ps-reel-strip';
    strip.innerHTML = decks.map(d => `<div class="ps-reel-it" style="width:${W}px">${d ? deckBoxHTML(d, 'big') : PS_RND_BOX}</div>`).join('');
    reel.appendChild(strip); old.replaceWith(reel); const items = [...strip.children];
    const crest = seat.querySelector('.ps-crest'); if (crest) crest.style.opacity = '0';
    const nm = seat.querySelector('.ps-name-d'), sub = seat.querySelector('.ps-sub');
    let shown = -1, fin = false;
    const label = () => {
        if (fin || !reel.isConnected) return;
        const rc = reel.getBoundingClientRect(), cx = rc.left + rc.width / 2; let k = 0, bd = 1e9;
        items.forEach((it, n) => { const r = it.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - cx); if (dd < bd) { bd = dd; k = n; } });
        if (k !== shown) { shown = k; const d = decks[k]; if (nm) nm.textContent = d ? d.name : tr('Zufall'); if (sub) sub.textContent = psHero(d); }
        setTimeout(label, 50);
    };
    const end = () => { if (fin) return; fin = true; done(); };
    strip.addEventListener('transitionend', end, { once: true }); setTimeout(end, dur + 400);
    strip.style.transform = `translateX(${P - i0 * W}px)`; void strip.offsetWidth;
    strip.style.transition = `transform ${dur}ms ${ease}`;
    strip.style.transform = `translateX(${P - i1 * W}px)`;
    label();
    return true;
}
// Erstes Öffnen: beide Deck-Boxen laufen als Band durch viele Decks und halten auf zwei Einsteigerdecks verschiedener Klassen
// (möglichst Allianz gegen Horde)
function psRoulette() {
    const B = psShuffle(psBeginnerDecks()); if (B.length < 2) return;
    const a = B[0], b = B.find(d => d.class !== a.class && d.faction !== a.faction) || B.find(d => d.class !== a.class) || B[1];
    const pool = psShuffle((typeof loadCustomDecks === 'function' ? loadCustomDecks() : []).filter(d => d && CARDS[d.hero] && d.cards && d.cards.length >= 30 && String(d.name).length <= 26 && d.id !== a.id && d.id !== b.id));   // kurze Namen (Turnier-Namen sprengen den Platz)
    const N = 16, seqs = [[...pool.slice(0, N), a], [...pool.slice(N, 2 * N + 4), b]];
    if (seqs.some(q => q.length < 6)) { setPlaySetup({ p: a.id, o: b.id }); return; }
    seqs.flat().forEach(d => deckBoxHTML(d, 'big'));                                   // Heldenbilder schon laden (dboxImg)
    let left = 2;
    const finish = () => { if (--left) return; PS.spin = false; if (typeof sfx !== 'undefined') sfx.play('draw'); setPlaySetup({ p: a.id, o: b.id }); };
    PS.spin = true;
    setTimeout(() => seqs.forEach((seq, si) => psReel(si, seq, 0, seq.length - 1, 2600 + si * 600, 'cubic-bezier(.16, .72, .22, 1.02)', finish)), 450);
}
// Pfeil an der Box: das nächste/vorige Einsteigerdeck gleitet von rechts/links herein (gleiches Band), dann gespeichert
function psStep(si, key, cur, target, dir) {
    if (PS.spin) return;
    PS.spin = true;
    if (typeof sfx !== 'undefined') sfx.play('click');
    const done = () => { PS.spin = false; setPlaySetup({ [key]: target.id }); };
    if (dir > 0) psReel(si, [cur, target], 0, 1, 420, 'cubic-bezier(.25, .8, .3, 1)', done);
    else psReel(si, [target, cur], 1, 0, 420, 'cubic-bezier(.25, .8, .3, 1)', done);
}
function closePlay() {
    if (!PS.el || PS.el.hidden) return;
    PS_VS.stop(); netVsStop(); psEncPickClose();
    PS.el.classList.remove('in'); PS.el.hidden = true;
}
const psOpen = () => !!(PS.el && !PS.el.hidden);
function psRefresh() { if (psOpen()) psRender(); }

// ---------------------------------------------------------------- DOM abgleichen statt neu aufbauen
// Bestehende Knoten bleiben und werden nur angepasst (Bilder laden nicht neu, Einblend-Animationen laufen nicht erneut,
// CSS-Übergänge wie der Reiter-Strich laufen weich). Geschwister mit data-key werden über den Schlüssel zugeordnet
// (ein Platz bleibt derselbe, auch wenn er die Seite wechselt). Neue Plätze bekommen .ps-new (Einblenden).
const PS_TRANSIENT = ['ps-new', 'pick'];
function psMorph(el, html) {
    const t = document.createElement('template'); t.innerHTML = html;
    psMorphKids(el, t.content);
}
function psMorphKids(a, b) {
    const keyed = new Map();
    for (const n of a.childNodes) if (n.nodeType === 1 && n.dataset.key) keyed.set(n.dataset.key, n);
    const news = [...b.childNodes];
    news.forEach((nb, j) => {
        const cur = a.childNodes[j] || null, key = nb.nodeType === 1 ? nb.dataset.key : null;
        let m = null;
        if (key) { m = keyed.get(key) || null; if (m && m.nodeName !== nb.nodeName) m = null; if (m) keyed.delete(key); }
        else for (let c = cur; c; c = c.nextSibling) {                                    // ohne Schlüssel: nächstes Gegenstück gleicher Art (Tag + erste Klasse)
            if (c.nodeType === nb.nodeType && c.nodeName === nb.nodeName && !(c.nodeType === 1 && (c.dataset.key || c.classList[0] !== nb.classList[0]))) { m = c; break; }
            if (nb.nodeType !== 1) break;                                                // Text nur an gleicher Stelle
        }
        if (!m) {
            if (nb.nodeType === 1) { if (nb.matches('.ps-seat')) nb.classList.add('ps-new'); nb.querySelectorAll('.ps-seat').forEach(s => s.classList.add('ps-new')); }
            a.insertBefore(nb, cur); return;
        }
        if (m !== cur) a.insertBefore(m, cur);
        psMorphNode(m, nb);
    });
    while (a.childNodes.length > news.length) a.lastChild.remove();
}
function psMorphNode(a, b) {
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    for (const at of [...a.attributes]) if (!b.hasAttribute(at.name) && at.name !== 'style') a.removeAttribute(at.name);   // style ohne Vorgabe: gehört der Maus-Neigung
    for (const at of b.attributes) {
        let v = at.value;
        if (at.name === 'class') { const keep = PS_TRANSIENT.filter(c => a.classList.contains(c) && !b.classList.contains(c)); if (keep.length) v = (v + ' ' + keep.join(' ')).trim(); }
        if (a.getAttribute(at.name) !== v) a.setAttribute(at.name, v);
    }
    if ('disabled' in a && a.disabled !== b.disabled) a.disabled = b.disabled;
    psMorphKids(a, b);
}
// Plätze gleiten an ihre neue Stelle (FLIP): Lage vorher merken, nach dem Abgleich vom alten Ort aus hinfahren
function psFlip(root, change) {
    const rect = n => n.getBoundingClientRect(), before = new Map();
    root.querySelectorAll('[data-key]').forEach(n => { if (n.matches('.ps-seat, .ps-vs')) before.set(n, rect(n)); });
    change();
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const [n, r0] of before) {
        if (!n.isConnected || n.classList.contains('ps-new')) continue;
        const r1 = rect(n), dx = r0.left - r1.left, dy = r0.top - r1.top, sx = r1.width ? r0.width / r1.width : 1;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01) continue;
        if (n.animate) n.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 380, easing: 'cubic-bezier(.2, .8, .3, 1)' });
    }
}

// ---------------------------------------------------------------- Darstellung
function psRender() {
    const el = PS.el; if (!el || PS.spin && PS.mode === 'duel') return;   // Roulette läuft (psRoulette): Boxen nicht zurücksetzen
    const online = !!NET.role;
    PS.h = [];
    const h = fn => PS.h.push(fn) - 1;
    const room = psInRoom() ? NET.room : null;
    if (room) { PS.mode = psModeOfRoom(room); if (room.mode === 'raid' && RAIDS[room.raid]) PS.raid = room.raid; }
    const host = NET.role === 'host', lobby = !room || room.status === 'lobby', canPick = !room || (host && lobby);
    const R = psRaidMode() ? RAIDS[psEnc()] : null;
    el.classList.toggle('online', online);
    el.dataset.mode = PS.mode;
    psMorph(el.querySelector('.ps-modes'), PS_MODES.filter(k => !(online && k === 'bonus')).map(k => `<button class="ps-mode${PS.mode === k ? ' on' : ''}" data-h="${h(() => psSetMode(k))}"${!canPick && PS.mode !== k ? ' disabled' : ''}>${esc(PS_MODE_LABEL[k]())}</button>`).join(''));
    // Rechts oben: ohne Lobby Beitreten per Code und „Hosten“; in der Lobby Verbindung, Code, Sichtbarkeit (Host), Schließen/Verlassen
    el.querySelector('.ps-join').hidden = online;
    const priv = netPrivate(), spect = room && room.spect || [];
    psMorph(el.querySelector('.ps-online'), !online
        ? `<button class="ps-host success" data-h="${h(psHost)}" title="${tr('Lobby erstellen')}"><i class="ps-globe"></i>${tr('Hosten')}</button>`
        : (NET.code ? `<span class="ps-codebox"><span id="mp-status"></span><span>${tr('Lobby-Code')}</span><code>${esc(NET.code)}</code>`
            + `<button class="ps-copy" title="${tr('Code kopieren')}" data-h="${h(() => { try { navigator.clipboard.writeText(NET.code); showToast(tr('Code kopiert'), false); } catch (e) {} })}">⧉</button></span>` : '')
          + (host && lobby ? `<button class="ps-vis${priv ? ' priv' : ''}" data-h="${h(() => netSetPrivate(!priv))}" title="${priv ? tr('Nicht in der Liste – beitreten nur mit dem Code') : tr('In der Lobby-Liste sichtbar, jeder kann beitreten')}">${priv ? tr('Nur mit Code') : tr('Öffentlich')}</button>` : '')
          + (spect.length ? `<span class="ps-spect" title="${esc(tr`Zuschauer: ${spect.join(', ')}`)}">👁 ${spect.length}</span>` : '')
          + `<button class="ps-close danger" data-h="${h(psCloseLobby)}">${host ? tr('Lobby schließen') : !room ? tr('Abbrechen') : tr('Lobby verlassen')}</button>`);
    PS.canPick = canPick;                                                                // Raid/Dungeon wählen: Pfeile am Boss-Platz (psEncNav)
    const box = el.querySelector('.ps-box');
    const bonusArt = PS.mode === 'bonus' && !online && PS_BONUS[PS.bonus] ? PS_BONUS[PS.bonus].bg || PS_BONUS[PS.bonus].art : null;   // Bonus: Kunst des gewählten Modus hinter dem Fenster
    box.style.setProperty('--ps-bg', R ? `url('${new URL(encodeURI(RAID_TILE_ART[R.id] || 'backgrounds/' + R.bg), location.href).href.replace(/'/g, '%27')}')` : bonusArt ? `url('${new URL(bonusArt, location.href).href}')` : 'none');
    // Mitte: Plätze (Am Gerät, eigene oder fremde Lobby)
    const board = el.querySelector('.ps-board'), connecting = NET.role && !NET.room;
    let foot;
    psFlip(board, () => {
        board.classList.remove('ps-stack'); psSetN(board, 0);                                                               // Standard je Modus (css), Raid setzt es selbst
        if (connecting) { psMorph(board, `<div class="ps-wait">${esc(tr`Verbinde mit Lobby ${NET.code} …`)}</div>`); foot = { go: tr('Beitreten'), dis: true }; }
        else if (room) foot = psRenderRoom(board, h, room, R);
        else foot = psRenderLocal(board, h, R);
    });
    // Fuß: Statuszeile, Start
    const go = el.querySelector('.ps-go'), st = el.querySelector('.ps-status');
    st.textContent = foot.err || foot.note || foot.status || ''; st.classList.toggle('err', !!foot.err); st.classList.toggle('note', !foot.err && !!foot.note);
    if (go.textContent !== foot.go) go.textContent = foot.go;
    go.disabled = !!foot.dis || !!foot.err; go.classList.toggle('on', !!foot.on);
    go.dataset.h = h(() => foot.fn && foot.fn());
    if (PS.mode === 'duel' && !room) PS_VS.render();
    if (room) netRenderVs();
    netStatus();
}
// Ein Platz: Kopf, Deck-Box, Name, Unterzeile, Steuerung (Umschalter) und einzelne Knöpfe
// x = { key, cls, head, box, boxKey, boxH (Klick-Handler-Nr.), name, sub, tag, seg: [{label, on, h, dis, title}], btns: [{label, cls, h}] }
// key: derselbe Platz bleibt beim Umschalten erhalten (psMorph); boxKey: neue Box (mit Einblenden) nur bei anderem Deck/Boss
// nav: { prev, next, prevT, nextT } – Pfeile links/rechts der Box (Raid/Dungeon blättern, psEncNav)
// info: Handler-Nr. des Info-Knopfs „i“ (Regelkarte, psRaidRules)
// step: { label, title, prev, next, prevT, nextT, dis } – „‹ Stufe ›“ unter der Box (Dungeon-Schwierigkeit, psDgStep)
function psSeat(x, k) {
    const bk = esc(String(x.boxKey || '-'));
    const inner = (x.crest ? `<i class="ps-crest" style="background-image:url('${esc(x.crest)}')"></i>` : '') + x.box;
    const box = x.boxH !== undefined ? `<button class="mp-deckbox ps-deck" data-key="${bk}" data-h="${x.boxH}" title="${esc(x.boxTitle || tr('Deck wählen'))}">${inner}</button>`
        : `<div class="mp-deckbox ps-deck" data-key="${bk}">${inner}</div>`;
    return `<div class="ps-seat ${x.cls || ''}" data-key="${esc(x.key || 'k' + k)}" style="--k:${k}">
        ${x.info !== undefined ? `<button class="ps-bm-info" data-key="info" title="${esc(tr('Regeln ansehen'))}" aria-label="${esc(tr('Regeln ansehen'))}" data-h="${x.info}">i</button>` : ''}${x.head ? `<b class="ps-head-n">${esc(x.head)}</b>` : ''}${x.nav ? `<div class="ps-pick"><button class="ps-arr prev" data-h="${x.nav.prev}" title="${esc(x.nav.prevT)}" aria-label="${esc(x.nav.prevT)}"><i></i></button>${box}<button class="ps-arr next" data-h="${x.nav.next}" title="${esc(x.nav.nextT)}" aria-label="${esc(x.nav.nextT)}"><i></i></button></div>` : box}
        <span class="ps-name-d">${esc(x.name || '')}</span><small class="ps-sub">${x.tag || esc(x.sub || '')}</small>
        ${x.step ? `<span class="ps-step${x.step.dis ? ' dis' : ''}">${x.step.dis ? '' : `<button class="ps-sarr prev" data-h="${x.step.prev}" title="${esc(x.step.prevT)}" aria-label="${esc(x.step.prevT)}"><i></i></button>`}`
            + `<b title="${esc(x.step.title)}">${esc(x.step.label)}</b>${x.step.dis ? '' : `<button class="ps-sarr next" data-h="${x.step.next}" title="${esc(x.step.nextT)}" aria-label="${esc(x.step.nextT)}"><i></i></button>`}</span>` : ''}
        ${x.seg && x.seg.length ? `<span class="mp-vis-tog ps-seg">${x.seg.map(s => `<button class="${s.on ? 'on' : ''}" data-h="${s.h}"${s.dis ? ' disabled' : ''}${s.title ? ` title="${esc(s.title)}"` : ''}>${esc(s.label)}</button>`).join('')}</span>` : ''}
        ${(x.btns || []).map(b => `<button class="ps-small ${b.cls || ''}" data-h="${b.h}">${esc(b.label)}</button>`).join('')}</div>`;
}
// Seiten mit „VS“ dazwischen; groups = [{ title, cls, seats: [x …], add: HTML am Ende (z. B. „+“ für einen weiteren Raid-Platz) }]
// „+“-Knopf: nächsten ausgeschalteten Raid-Platz wieder dazunehmen (Handler-Nr. h)
const psAddBtn = (h, key = 'add') => `<button class="ps-add" data-key="${key}" data-h="${h}" title="${esc(tr('Platz hinzufügen'))}">+</button>`;
// Plätze nebeneinander (für die Boxgröße, css/play.css --n): Raid mit Boss, sichtbaren Raidern und ggf. „+“
const psSetN = (board, n) => { if (n) board.style.setProperty('--n', n.toFixed(2)); else board.style.removeProperty('--n'); };
function psBoard(groups, vs) {
    let k = 0;
    return `<div class="ps-sides n${groups.length}">` + groups.map((g, i) => (i ? `<div class="ps-vs" data-key="vs${i}">${vs || '<span class="ps-vs-t">VS</span>'}</div>` : '')
        + `<div class="ps-side ${g.cls || ''}" data-key="${esc(g.key || 'side' + i)}">${g.title ? `<div class="ps-side-h">${esc(g.title)}</div>` : ''}<div class="ps-side-seats">${g.seats.map(x => psSeat(x, k++)).join('')}${g.add || ''}</div></div>`).join('') + '</div>';
}
// Zufallsdeck: dieselbe 3D-Box (neutral), mit Fragezeichen auf Front, Medaillon und Deckel
const PS_RND_BOX = '<div class="dbox neutral big ps-rnd"><div class="dbox-3d"><div class="dbox-f dbox-front"><div class="dbox-art"><b>?</b></div>'
    + '<div class="dbox-flap"><span class="dbox-medal">?</span></div><i class="dbox-gloss"></i></div>'
    + '<div class="dbox-f dbox-side"></div><div class="dbox-f dbox-top"><b>?</b></div></div><div class="dbox-shadow"></div></div>';
const psDeckBox = d => d && CARDS[d.hero] ? deckBoxHTML(d, 'big') : PS_RND_BOX;
// 1 gegen 1: Wappen des Volks hinter der Deck-Box (crests/<volk>.webp); Helden ohne eigenes Wappen zeigen das ihrer Fraktion
const PS_CREST = { Human: 'human', Dwarf: 'dwarf', Gnome: 'gnome', 'Night Elf': 'nightelf', Draenei: 'draenei', Worgen: 'worgen',
    Orc: 'orc', Troll: 'troll', Tauren: 'tauren', Undead: 'undead', 'Blood Elf': 'bloodelf', Goblin: 'goblin', Alliance: 'alliance', Horde: 'horde' };
const psCrest = d => { const H = d && CARDS[d.hero]; const k = H && (PS_CREST[H.race] || PS_CREST[H.faction]); return k ? `crests/${k}.webp` : null; };
function psCrestPreload() { if (psCrestPreload.done || typeof Image === 'undefined') return; psCrestPreload.done = new Set(Object.values(PS_CREST)).forEach(k => { new Image().src = `crests/${k}.webp`; }) || true; }
const psHero = d => d && CARDS[d.hero] ? CARDS[d.hero].name : '';

// Am Gerät
function psRenderLocal(board, h, R) {
    if (PS.mode === 'duel' || PS.mode === 'bonus') {
        const m = playSetup(), bonus = PS.mode === 'bonus' ? (PS_BONUS[PS.bonus] ? PS.bonus : 'strand') : null;
        const seat = n => {
            const key = n === 1 ? 'p' : 'o', ck = n === 1 ? 'c1' : 'c2', d = pickDeck(m[key]);
            const B = psBeginnerDecks(), bi = d ? B.findIndex(x => x.id === d.id) : -1, at = k => B[((bi < 0 ? (k > 0 ? -1 : 0) : bi) + k + B.length) % B.length];
            const nav = B.length > 1 ? { prev: h(() => psStep(n - 1, key, d, at(-1), -1)), next: h(() => psStep(n - 1, key, d, at(1), 1)), prevT: at(-1).name, nextT: at(1).name } : null;
            return { key: 't' + (n - 1), boxKey: d ? d.id : 'rnd', cls: 'c-' + m[ck] + ' ps-hovnav', nav, box: psDeckBox(d), crest: psCrest(d), name: d ? d.name : tr('Zufall'), sub: psHero(d),
                boxH: h(() => openDeckOverview({ title: tr`Deck für Spieler ${n}`, random: true, current: m[key], pick: deck => setPlaySetup({ [key]: deck ? deck.id : '' }) })),
                seg: [['human', tr('Spieler')], ['cpu', 'CPU']].map(([v, label]) => ({ label, on: m[ck] === v, h: h(() => setPlaySetup({ [ck]: v })) })) };
        };
        const bonusPick = () => `<span class="ps-bonus">${Object.entries(PS_BONUS).map(([k, b]) => `<span class="ps-bwrap"><button class="ps-bmode ${k}${k === bonus ? ' on' : ''}" data-key="bm-${k}" style="--art:url('${esc(new URL(b.art, location.href).href)}')" data-h="${h(() => { if (PS.bonus !== k) { psClick(); PS.bonus = k; psSave(); psRender(); } })}">`
            + `<i class="ps-bm-art"></i><i class="ps-bm-shade"></i><span class="ps-bm-t"><small class="ps-bm-k">${b.kind || 'Battleground'}</small><b>${esc(b.name)}</b><small>${esc(b.sub())}</small></span></button>`
            + `<button class="ps-bm-info" data-key="bi-${k}" title="${esc(tr('Regeln ansehen'))}" aria-label="${esc(tr('Regeln ansehen'))}" data-h="${h(() => psRulesCard(k))}">i</button></span>`).join('')}</span>`;
        psMorph(board, psBoard([{ key: 'A', seats: [seat(1)] }, { key: 'B', seats: [seat(2)] }], bonus ? bonusPick() : `<button class="mp-vs" id="ps-vs" data-h="${h(() => PS_VS.toggle())}"></button>`));
        const both = m.c1 === 'human' && m.c2 === 'human', none = m.c1 === 'cpu' && m.c2 === 'cpu';
        const st = both ? tr('Hotseat: Ihr wechselt euch an diesem Gerät ab.') : none ? tr('CPU gegen CPU: zum Zuschauen.') : tr('Du gegen die CPU.');
        if (bonus) return { status: st + ' ' + PS_BONUS[bonus].hint(), go: tr('Spiel starten'), fn: () => psStartBonus(bonus) };
        return { status: st, go: tr('Spiel starten'), fn: psStartDuel };
    }
    if (PS.mode === 'team') {
        const s = PS.team;
        const seat = i => {
            const x = s[i], d = x.d ? pickDeck(x.d) : null;
            return { key: 't' + i, boxKey: d ? d.id : 'rnd', cls: 'c-' + x.c, box: psDeckBox(d), name: d ? d.name : tr('Zufall'), sub: psHero(d),
                boxH: h(() => openDeckOverview({ title: tr`Deck für Platz ${i + 1}`, random: true, current: x.d, pick: deck => { x.d = deck ? deck.id : ''; psSave(); psRefresh(); } })),
                seg: [['human', tr('Spieler')], ['cpu', 'CPU'], ...(psTeamOn(i % 2).length > 1 ? [['off', tr('Aus')]] : [])].map(([v, label]) => ({ label, on: x.c === v, h: h(() => { x.c = v; psSave(); psRefresh(); }) })) };
        };
        // Teams = die beiden Seiten um das VS; „+“ nimmt einen Platz dazu (als CPU), „Aus“ nimmt ihn weg. Ab 4 auf einer Seite stehen die Teams untereinander, hochkant schon ab 5 Plätzen (sonst passen die „+“ nicht mehr daneben)
        const on = [psTeamOn(0), psTeamOn(1)], big = Math.max(on[0].length, on[1].length), stack = big > 3 || on[0].length + on[1].length > 4 && innerWidth <= 860 && innerHeight > innerWidth;
        const add = k => { const f = s.findIndex((x, i) => i % 2 === k && x.c === 'off'); return f < 0 ? '' : psAddBtn(h(() => { s[f].c = 'cpu'; psSave(); psRefresh(); }), 'add' + k); };
        psSetN(board, (stack ? big : on[0].length + on[1].length) + 0.85); board.classList.toggle('ps-stack', stack);
        psMorph(board, psBoard([{ key: 'A', seats: on[0].map(seat), add: add(0) }, { key: 'B', seats: on[1].map(seat), add: add(1) }]));
        // Mehrere Spieler am Gerät (Hotseat): Teamkameraden wechseln per Kamera, zwischen den Teams kommt der Zwischenbildschirm
        const hum = s.map((x, i) => i).filter(i => s[i].c === 'human'), inA = hum.filter(i => i % 2 === 0).length, inB = hum.length - inA;
        const status = !hum.length ? tr('Nur CPU: zum Zuschauen.')
            : hum.length === 1 ? tr`${on[hum[0] % 2].length} gegen ${on[1 - hum[0] % 2].length}: Du und die CPU.`
            : inA && inB ? tr`Hotseat: ${hum.length} Spieler wechseln sich an diesem Gerät ab – vor jedem Wechsel zum anderen Team ein Zwischenbildschirm.`
            : tr`Hotseat: ${hum.length} Spieler wechseln sich an diesem Gerät ab – die Kamera fährt jeweils zu dem, der dran ist.`;
        return { status, go: tr('Spiel starten'), fn: psStartTeam };
    }
    // Raid / Dungeon: Boss-Platz gegen die Raider
    raidEnter(R.id);
    const seats = RAID_UI.seats, lab = { human: tr('Spieler'), cpu: 'CPU', off: tr('Aus') };
    const hasModes = R.dungeon || !!R.modes, DGM = hasModes ? dgModesOf(R.id) : DG_MODES, dgm = hasModes ? dgModeKey(R.id, RAID_UI.dgMode) : 'novice';   // modes: Naxxramas (Normal, Heroic)
    const boss = { key: 'boss', boxKey: 'b-' + R.id, cls: 'ps-boss c-' + (R.dungeon ? 'cpu' : RAID_UI.boss), box: raidBoxHTML(R.id, 'big'), name: R.name,
        sub: hasModes ? tr(DGM[dgm].hint || DG_MODE_HINT[dgm]) : R.bossName, boxH: h(psEncPick), boxTitle: tr('Raid oder Dungeon wählen'), nav: psEncNav(h, R), info: h(() => psRaidRules(R.id)),
        step: hasModes ? psDgStep(h, R, dgm, v => { RAID_UI.dgMode = v; raidSave(); psRefresh(); }) : null,
        seg: R.dungeon ? null
            : [['human', tr('Spieler')], ['cpu', 'CPU']].map(([v, label]) => ({ label, on: RAID_UI.boss === v, h: h(() => { RAID_UI.boss = v; raidSave(); psRefresh(); }) })) };
    const raider = i => {
        const x = seats[i], d = x.c !== 'off' && x.d ? pickDeck(x.d) : null;
        return { key: 'r' + i, boxKey: x.c === 'off' ? 'off' : d ? d.id : 'rnd', cls: 'c-' + x.c, box: x.c === 'off' ? '<div class="dbox-special ps-empty">+</div>' : psDeckBox(d),
            name: x.c === 'off' ? tr('Platz frei') : d ? d.name : tr('Zufall'), sub: x.c === 'off' ? '' : d ? psHero(d) : tr('Deck derselben Fraktion'),
            step: R.boxDecks && x.c !== 'off' ? psBoxStep(h, R, i) : null,
            boxTitle: x.c === 'off' ? tr('Platz belegen') : null,
            boxH: h(() => { if (x.c === 'off') { x.c = 'cpu'; raidSave(); psRefresh(); return; }
                openDeckOverview({ title: tr`Deck für Platz ${i + 1}`, random: true, current: x.d, pick: deck => { x.d = deck ? deck.id : (raidFreeBox(R, seats.filter(y => y !== x && y.c !== 'off').map(y => y.d))[0] || { id: '' }).id; raidSave(); psRefresh(); } }); }),   // „Zufall“ bei Box-Decks: das freie Box-Deck
            seg: ['human', 'cpu', 'off'].map(v => ({ label: lab[v], on: x.c === v, h: h(() => { x.c = v; raidSave(); psRefresh(); }) })) };
    };
    // Ausgeschaltete Plätze werden nicht gezeigt (mehr Platz für die Boxen); „+“ nimmt den nächsten wieder dazu (als CPU)
    const shown = seats.map((x, i) => i).filter(i => seats[i].c !== 'off'), off = shown.length < R.maxRaiders ? seats.findIndex(x => x.c === 'off') : -1;
    const add = off >= 0 ? psAddBtn(h(() => { seats[off].c = 'cpu'; if (R.boxDecks) seats[off].d = (raidFreeBox(R, shown.map(i => seats[i].d))[0] || { id: '' }).id; raidSave(); psRefresh(); })) : '';
    psSetN(board, shown.length + 1.55 + (add ? .35 : 0));                         // + Pfeile am Boss-Platz
    psMorph(board, psBoard([{ key: 'boss', cls: 'ps-bossside', seats: [boss] }, { key: 'raid', cls: 'ps-raidside', seats: shown.map(raider), add }]));
    const chk = raidSeatCheck(R.id, seats), humans = chk.used.filter(x => x.c === 'human').length, n = chk.used.length;
    const status = raidBossHuman(R.id) ? (humans ? tr`Hotseat: Du spielst den Boss gegen ${n} Raider (${humans} davon Spieler) – vor jedem Wechsel ein Zwischenbildschirm.` : tr`Du spielst den Boss gegen ${n} CPU-Raider.`)
        : humans > 1 ? tr`Hotseat: ${humans} Spieler wechseln sich an diesem Gerät ab – die Kamera fährt jeweils zu dem, der dran ist.`
        : humans === 1 ? (n > 1 ? tr`Du und ${n - 1} CPU-Mitspieler.` : tr('Du allein gegen den Boss.')) : tr('Nur CPU: zum Zuschauen.');
    return { status, err: chk.err, note: chk.note, go: psIsDg(R) ? tr('Dungeon starten') : tr('Raid starten'), fn: psStartRaid };
}
// Online: Plätze des Raums (Host stellt offen / CPU / aus ein, jeder setzt sich auf freie Plätze, eigenes Deck wählen)
function psRenderRoom(board, h, r, R) {
    const M = NET_MODES[r.mode] || NET_MODES.duel, host = NET.role === 'host', lobby = r.status === 'lobby', mine = netMySeat();
    const kindLab = { open: tr('Frei'), cpu: 'CPU', off: tr('Aus') };
    let raiderNo = 0;
    const seat = (x, i) => {
        const d = i === mine && lobby ? netOwnDeckMsg() : x.deck;
        const n = x.boss ? 0 : ++raiderNo;
        const o = { key: x.boss ? 'boss' : r.mode === 'raid' ? 'r' + (i - 1) : 't' + i, boxKey: x.boss ? 'b-' + r.raid : x.kind === 'off' ? 'off' : d ? (d.hero + '|' + (d.name || '')) : 'rnd', cls: 'k-' + x.kind + (x.kind === 'human' ? ' c-human' : x.kind === 'off' ? ' c-off' : '') + (i === mine ? ' me' : '') + (x.boss ? ' ps-boss' : ''),
            head: x.kind === 'human' && !x.boss ? x.name : '',                                // nur Spielernamen (online), keine Platz-Nummern
            box: x.boss ? raidBoxHTML(r.raid, 'big') : x.kind === 'off' ? '<div class="dbox-special ps-empty">+</div>' : psDeckBox(d),
            name: x.boss ? (R ? R.name : x.label || 'Boss') : d ? d.name || '' : x.kind === 'cpu' ? tr('Zufallsdeck') : x.kind === 'open' ? tr('Frei') : tr('Aus'),
            sub: x.boss ? (x.kind === 'human' ? x.name : 'CPU') : psHero(d), seg: [], btns: [], crest: r.mode === 'duel' ? psCrest(d) : null };
        if (x.boss && R) o.info = h(() => psRaidRules(R.id));                              // Regelkarte: für alle in der Lobby
        if (x.boss && R && host && lobby) { o.boxH = h(psEncPick); o.boxTitle = tr('Raid oder Dungeon wählen'); o.nav = psEncNav(h, R); }   // Host wählt die Begegnung über die Box
        if (x.kind === 'human' && !x.boss) o.tag = x.away ? `<em class="away">${tr('getrennt')}</em>` : lobby && i !== mine ? `<em class="${x.ready ? 'on' : ''}">${x.ready ? tr('✓ bereit') : tr('nicht bereit')}</em>` : null;
        if (i === mine && lobby && !x.boss) o.boxH = h(() => openDeckOverview({ title: tr('Dein Deck'), current: NET.me.deck, pick: dd => {
            NET.me.deck = dd.id; try { localStorage.setItem(NET_DECK_KEY, dd.id); } catch (e) {}
            if (host) { r.seats[i].deck = netDeckMsg(dd); r.seats[i].own = true; netAnnounce(); netSyncRoom(); } else { netSendDeck(); psRefresh(); } } }));
        if (host && lobby && i !== mine) {
            const kinds = x.boss ? (R && R.noHumanBoss ? [] : ['open', 'cpu']) : M.noOff ? ['open', 'cpu'] : ['open', 'cpu', 'off'];
            o.seg = kinds.map(k => ({ label: kindLab[k], on: x.kind === k, h: h(() => netHostSeatKind(i, k)) }));
            if (x.boss && R && R.dungeon) o.seg = [];                                       // Dungeon: statt Frei/CPU die Schwierigkeit (unten)
            if (x.kind === 'cpu' && !x.boss) o.boxH = h(() => openDeckOverview({ title: tr('Deck der CPU'), current: null, pick: dd => { r.seats[i].deck = netDeckMsg(dd); r.seats[i].own = true; netSyncRoom(); } }));
        }
        // Dungeon: Schwierigkeit am Dungeon-Platz – der Host stellt sie ein, Mitspieler sehen sie (room.dg, NET_MODES.raid.build)
        if (x.boss && R && (R.dungeon || R.modes)) {
            const DGM = dgModesOf(R.id), dg = dgModeKey(R.id, r.dg);
            o.sub = (R.dungeon ? '' : (x.kind === 'human' ? x.name : 'CPU') + ' · ') + tr(DGM[dg].hint || DG_MODE_HINT[dg]);
            if (R.dungeon) o.seg = [];
            o.step = psDgStep(h, R, dg, v => { r.dg = v; RAID_UI.dgMode = v; raidSave(); netAnnounce(); netSyncRoom(); }, !(host && lobby));
        }
        if (lobby && x.kind === 'open' && i !== mine) o.btns.push({ label: tr('Hierher setzen'), cls: 'success', h: h(() => host ? netHostSeat(NET.cid, i) : netSend('host', { t: 'seat', i })) });
        if (!lobby && x.kind === 'cpu' && x.pid && mine < 0) o.btns.push({ label: tr('Platz übernehmen'), cls: 'success', h: h(() => netSend('host', { t: 'seat', i })) });
        if (!host && lobby && i === mine) o.btns.push({ label: tr('Zuschauen'), h: h(() => netSend('host', { t: 'unseat' })) });
        return o;
    };
    // Seiten nach Team in Sitzreihenfolge
    const teams = [];
    // Raid: ausgeschaltete Plätze ausgeblendet, der Host nimmt sie mit „+“ wieder dazu (als offenen Platz)
    const hideOff = r.mode === 'raid', offI = hideOff && host && lobby ? r.seats.findIndex(x => x.kind === 'off' && !x.boss) : -1;
    r.seats.forEach((x, i) => { if (hideOff && x.kind === 'off' && !x.boss) return; let t = teams.find(t => t.team === x.team); if (!t) teams.push(t = { team: x.team, seats: [] }); t.seats.push(seat(x, i)); });
    const groups = teams.map((t, k) => ({ key: t.team === 'boss' ? 'boss' : t.team === 'raid' ? 'raid' : 'AB'[k] || 'g' + k, title: '',
        cls: t.team === 'boss' ? 'ps-bossside' : t.team === 'raid' ? 'ps-raidside' : '', seats: t.seats,
        add: t.team === 'raid' && offI >= 0 ? psAddBtn(h(() => netHostSeatKind(offI, 'open'))) : '' }));
    psSetN(board, hideOff ? r.seats.filter(x => x.kind !== 'off' || x.boss).length + .2 + (offI >= 0 ? .35 : 0) + (host && lobby ? .35 : 0) : 0);
    psMorph(board, psBoard(groups, r.mode === 'duel' && lobby ? `<button class="mp-vs" id="mp-vs" title="${tr('Simulation: beide Decks spielen im Hintergrund gegeneinander')}" data-h="${h(() => NET_VS.toggle())}"></button>` : ''));
    if (!lobby) return { status: mine < 0 ? tr('Du schaust zu.') : '', go: tr('Zur Partie'), fn: () => { closePlay(); if (typeof mmVisible === 'function' && mmVisible()) mmHide(); } };
    // Eigene Lobby: kein „Verlassen“ (zurück geht es mit „Am Gerät“); Mitspieler verlassen eine fremde Lobby und sind wieder in ihrer eigenen
    if (host) { const why = netStartProblem(); return { status: why || '', note: why ? null : netStartNote(), go: tr('Spiel starten'), dis: !!why, fn: netStart }; }
    return { status: mine < 0 ? tr('Wähle einen freien Platz.') : '', note: mine < 0 ? null : netStartNote(), go: NET.me.ready ? tr('✓ Bereit') : tr('Bereit'), dis: mine < 0, on: NET.me.ready,
        fn: () => { NET.me.ready = !NET.me.ready; netSend('host', { t: 'ready', on: NET.me.ready, prio: typeof prioManual === 'function' ? prioManual() : false }); psRefresh(); } };
}

// ---------------------------------------------------------------- Bedienung
function psSetMode(k) {
    if (PS.mode === k) return;
    PS.mode = k; psSave();
    if (psInRoom()) { const s = psNetSel(); netSetMode(s.mode, s.raid); }
    psRender();
}
// Klick auf die Boss-Box: Auswahl aller Raids und Dungeons als 3D-Boxen über dem Fenster (eine Liste, Raids zuerst).
// Klick auf eine Box wählt sie, Klick daneben, × oder Esc schließt. Die neue Box am Boss-Platz dreht sich herein (raid.css).
function psEncPick() {
    if (!PS.canPick) return;
    const box = PS.el.querySelector('.ps-box');
    let p = box.querySelector('.ps-encpick');
    if (!p) {
        p = document.createElement('div'); p.className = 'ps-encpick';
        p.addEventListener('click', e => {
            if (p.classList.contains('picking')) return;
            const b = e.target.closest('.rsu-raid');
            if (b) {                                                                 // gewählte Box springt hoch, die anderen treten zurück, dann zu
                if (typeof sfx !== 'undefined') sfx.play('flip');
                b.classList.add('chosen'); p.classList.add('picking');
                clearTimeout(PS.pickT); PS.pickT = setTimeout(() => { psEncPickClose(); psSetEnc(b.dataset.id); }, 300);
                return;
            }
            if (e.target === p || e.target === p.firstElementChild || e.target.closest('.ps-encpick-x')) { psClick(); psEncPickClose(); }
        });
        box.appendChild(p);
    }
    const cur = psEnc(), l = psEncs();
    let k = 0;
    const tile = x => `<span class="ps-encw"><button class="rsu-raid${x.id === cur ? ' on' : ''}" data-id="${esc(x.id)}" style="--i:${k++}" title="${esc(x.intro ? tr(x.intro) : '')}">`
        + `${raidBoxHTML(x.id, 'big')}<b>${esc(x.name)}</b></button></span>`;   // nur der Name; Regelkarte (i) nur am Boss-Platz
    const grp = (title, xs) => xs.length ? `<div class="ps-encgrp"><div class="ps-encgrp-h">${title}</div><div class="ps-encgrp-l">${xs.map(tile).join('')}</div></div>` : '';
    p.innerHTML = `<div class="ps-encpick-in"><button class="ps-encpick-x" title="${tr('Schließen')}">×</button><div class="ps-encpick-h">${tr('Raid oder Dungeon wählen')}</div>`
        + `<div class="ps-encgrps">${grp(tr('Dungeons'), l.filter(psIsDg))}${grp(tr('Raids'), l.filter(x => !psIsDg(x)))}</div></div>`;
    // Eine Reihe (Dungeons | Raids), wenn alle Kacheln hineinpassen – sonst Gruppen untereinander mit Umbruch
    p.classList.remove('picking', 'stack');
    const inner = p.firstElementChild, tw = parseFloat(getComputedStyle(p).getPropertyValue('--tw')) || 158;
    if (l.length * tw + (p.querySelectorAll('.ps-encgrp').length - 1) * 37 > inner.clientWidth - 8) p.classList.add('stack');
    void p.offsetWidth; p.classList.add('in');
    PS.pickEsc = e => { if (e.key === 'Escape' && !document.querySelector('.ps-rules')) { e.stopPropagation(); e.preventDefault(); psEncPickClose(); } };
    document.addEventListener('keydown', PS.pickEsc, true);
}
function psEncPickClose() {
    const p = PS.el && PS.el.querySelector('.ps-encpick'); if (p) p.classList.remove('in');
    if (PS.pickEsc) { document.removeEventListener('keydown', PS.pickEsc, true); PS.pickEsc = null; }
}
// Dungeon-Schwierigkeit als „‹ Stufe ›“: blättert im Kreis durch die Stufen des Dungeons (dgModesOf); dis = nur anzeigen
function psDgStep(h, R, cur, set, dis) {
    const M = dgModesOf(R.id), ks = Object.keys(M), i = Math.max(0, ks.indexOf(cur)), at = k => ks[(i + k + ks.length) % ks.length];
    const lab = k => tr(M[k].label);
    return { label: lab(ks[i]), title: tr(M[ks[i]].hint || DG_MODE_HINT[ks[i]]), prev: h(() => set(at(-1))), next: h(() => set(at(1))), prevT: lab(at(-1)), nextT: lab(at(1)), dis: !!dis };
}
// Raider-Platz mit Box-Decks (Icecrown Citadel): „‹ Jaina ›“ wechselt das Deck, belegte tauschen
function psBoxStep(h, R, i) {
    const B = R.boxDecks, at = B.findIndex(d => d.id === RAID_UI.seats[i].d), nm = k => B[at < 0 ? 0 : (at + k + B.length) % B.length].name, go = k => h(() => { raidBoxCycle(R, i, k); psRefresh(); });
    return { label: at < 0 ? tr('Eigenes Deck') : tr('Box-Deck'), title: tr('Deck aus der Raid-Box wählen'), prev: go(-1), next: go(1), prevT: nm(-1), nextT: nm(1), dis: false };
}
// Pfeile am Boss-Platz: vorheriger/nächster Raid bzw. Dungeon in der Reihenfolge der Auswahl (im Kreis)
function psEncNav(h, R) {
    const l = psEncs(), i = Math.max(0, l.findIndex(x => x.id === R.id)), at = k => l[(i + k + l.length) % l.length];
    return { prev: h(() => psSetEnc(at(-1).id)), next: h(() => psSetEnc(at(1).id)), prevT: at(-1).name, nextT: at(1).name };
}
function psSetEnc(id) {
    if (!RAIDS[id] || PS.raid === id) return;
    PS.raid = id; psSave();
    if (psInRoom()) netSetMode('raid', id);
    psRender();
}
// Lobby schließen (Host) bzw. verlassen (Mitspieler, auch während des Verbindens) – zurück zum Spiel am Gerät.
// Sind andere Spieler da, fragt der Host vorher nach.
function psCloseLobby() {
    if (!NET.role) return;
    const others = NET.role === 'host' && NET.room && NET.room.seats.some(x => x.kind === 'human' && x.cid !== NET.cid);
    const go = () => { netLeave(true); psRender(); };
    if (others) uiConfirm(tr('Lobby verlassen?'), tr('Deine Mitspieler bleiben in der Lobby zurück.'), tr('Lobby schließen'), go); else go();
}
function psHost() { if (PS.mode === 'bonus') { PS.mode = 'duel'; psSave(); } netLobbyConnect();   // Bonus-Modi gibt es (noch) nicht online
    netModeSave(psNetSel()); netHost(); }
// Deck-Übersicht „Zuletzt“: die Decks der menschlichen Spieler als gespielt merken (deckRecentTouch, features.js)
function psTouchDecks(m) { if (typeof deckRecentTouch !== 'function') return; if (m.c1 !== 'cpu' && m.p) deckRecentTouch(m.p); if (m.c2 === 'human' && m.o) deckRecentTouch(m.o); }
// Decks, die gegen den Menschen spielen (beide Menschen bzw. nur Zuschauen: beide): angepasste Karten vorher ansagen (customcards_ui.js)
const psFoes = m => (m.c1 === m.c2 ? [m.p, m.o] : m.c1 === 'human' ? [m.o] : [m.p]).map(k => k && pickDeck(k));
function psStartDuel() {
    const m = playSetup();
    cuAsk(psFoes(m), () => confirmLeaveGame(() => { closePlay(); psTouchDecks(m); document.getElementById('log-area').innerHTML = ''; initGame(m.p || null, m.o || null, { 1: m.c1, 2: m.c2 }); }));
}
function psStartBonus(mode) {   // 'strand' | 'warsong' | 'arena' (initGame in main.js)
    const m = playSetup();
    cuAsk(psFoes(m), () => confirmLeaveGame(() => { closePlay(); psTouchDecks(m); document.getElementById('log-area').innerHTML = ''; initGame(m.p || null, m.o || null, { 1: m.c1, 2: m.c2 }, mode); }));
}
function psStartRaid() {
    const id = psEnc(); raidEnter(id); raidSave();
    if (raidSeatCheck(id, RAID_UI.seats).err) return;
    confirmLeaveGame(() => { closePlay(); document.getElementById('log-area').innerHTML = ''; initRaid(id, RAID_UI.seats.map(x => ({ ...x }))); });
}
function psStartTeam() { const two = [...psTeamOn(0), ...psTeamOn(1)].map(i => PS.team[i]);
    if (two.length === 2) { cuAsk(two.filter(x => x.c === 'cpu').map(x => x.d && pickDeck(x.d)), () => confirmLeaveGame(() => { closePlay(); document.getElementById('log-area').innerHTML = ''; initGame(two[0].d || null, two[1].d || null, { 1: two[0].c, 2: two[1].c }); })); return; }   // 1 gegen 1
    const me = PS.team.findIndex(x => x.c === 'human') % 2, many = new Set(PS.team.flatMap((x, i) => x.c === 'human' ? [i % 2] : [])).size !== 1;   // Gegner: das andere Team
    cuAsk(PS.team.filter((x, i) => x.c !== 'off' && (many || i % 2 !== me)).map(x => x.d && pickDeck(x.d)), () => confirmLeaveGame(() => { closePlay(); document.getElementById('log-area').innerHTML = ''; initTeam(PS.team.map(x => ({ ...x }))); })); }

// ---------------------------------------------------------------- Teams am Gerät (1–5 je Seite, auch ungleich)
// Plätze in Sitzreihenfolge A, B, A, B (newTeamState, online.js). Der erste Mensch wird Spieler 1 (unten); mehrere Menschen
// spielen per Hotseat wie im Raid (G.hotseat, hotseatSwap in main.js: wer handelt, sitzt unten; G.raidSeat = Platz je Spieler-ID).
// Teamkameraden wechseln per Kamera, zwischen Gegnern kommt der Zwischenbildschirm (hotseatCoop). Ohne Menschen: zuschauen.
// Sitzreihenfolge: belegte Plätze beider Teams gleichmäßig gemischt (2 gegen 2: A, B, A, B; 1 gegen 5: der eine sitzt in der Mitte der anderen)
function teamSeats(seats) {
    const l = [0, 1].map(k => seats.filter((x, i) => i % 2 === k && x.c !== 'off'));
    return l.flatMap((a, k) => a.map((x, i) => ({ ...x, t: k ? 'B' : 'A', k: (i + 0.5) / a.length + k * 1e-6 }))).sort((x, y) => x.k - y.k);
}
function initTeam(all) {
    const seats = teamSeats(all);
    if (typeof mmHide === 'function') mmHide();
    if (typeof netLeaveGame === 'function') netLeaveGame();
    if (typeof tutStop === 'function') tutStop();
    hotseatHide();
    UNDO.stack = [];
    if (typeof VIEW !== 'undefined') VIEW.on = false;
    if (typeof pickMatchBackground === 'function') pickMatchBackground();
    const pool = randomDeckPool(), used = new Set(seats.map(x => x.d).filter(Boolean));
    const decks = seats.map(x => x.d ? pickDeck(x.d) : null);
    for (let i = 0; i < decks.length; i++) if (!decks[i]) {                               // Zufall: möglichst verschiedene Decks
        const free = pool.filter(d => !used.has(d.id)), l = free.length ? free : pool, d = l[Math.floor(Math.random() * l.length)];
        used.add(d.id); decks[i] = pickDeck(d.id) || d;
    }
    const humanIdx = seats.map((x, i) => x.c === 'human' ? i : -1).filter(i => i >= 0);
    hideGameOver();
    const t = newTeamState(decks, seats.map(x => x.t), humanIdx.length ? humanIdx[0] : 0);
    G = t.s;
    G.real = true; G.humans = humanIdx.map(i => t.pidOf[i]);
    G.raidSeat = {}; t.pidOf.forEach((pid, i) => { G.raidSeat[pid] = i + 1; });          // Platz (Zugreihenfolge) je Spieler-ID (Hotseat-Bildschirm, Ergebnis)
    if (G.humans.length > 1) G.hotseat = { seat: G.raidSeat[1] };
    if (!G.humans.length) G.spectate = true;
    UI.reset(); UI.handOrder = null;
    dealOpeningHands(G);
    if (typeof cpuSetOmni === 'function') cpuSetOmni(G);
    for (const pid of G.pids) if (!isHuman(G, pid)) aiMulligan(G, pid, typeof mulliganMode === 'function' ? mulliganMode() : 'standard');   // dieselbe Mulligan-Art wie der Mensch
    refreshDisplay(G);
    resetBanter();
    const go = () => {
        render(); playEventAnimations();
        if (G.hotseat) { G.hotseat.go = true; render(); }                                 // Hotseat: ab jetzt Wechsel zu dem, der handeln muss
        if (G.activePlayer === 1 && isIdle(G) && isHuman(G, 1)) { showTurnBanner(tr('Dein Zug!')); return; }
        if (!isHuman(G, G.activePlayer)) { showTurnBanner(tr`${getPlayer(G, G.activePlayer).hero.name} ist am Zug!`); setTimeout(driveCpu, 900); }
    };
    render();
    whenImagesReady(G, () => {
        if (G.spectate) { go(); return; }
        // Starthand: jeder Mensch nacheinander (Hotseat: vorher Wechsel), gemerkt über die Plätze – die Spieler-IDs tauschen bei jedem Wechsel
        const mull = left => {
            if (mulliganMode() === 'hs') { UI.handSeen = new Set(G.p1.hand.map(c => c.uid)); render(); openHsMulligan(() => next(left)); return; }
            render();
            openDecisionModal(tr('Starthand'), tr('Möchtest du deine Starthand behalten oder einmal neu ziehen (Mulligan)?'), [
                { label: tr('Behalten'), cls: 'success', action: () => next(left) },
                { label: 'Mulligan', action: () => { doMulligan(G, 1); refreshDisplay(G); next(left); } }
            ]);
            document.getElementById('decision-modal').classList.add('peek');
        };
        const next = left => {
            if (!left.length) { go(); return; }
            const pid = +Object.keys(G.raidSeat).find(k => G.raidSeat[k] === left[0]);
            hotseatHandoff(tr('Starthand'), () => mull(left.slice(1)), pid);
        };
        mull(G.humans.slice(1).map(pid => G.raidSeat[pid]));
    });
}
