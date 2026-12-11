// ============================================================================
// OPTIONEN (Hauptmenü → Zahnrad): Reiter Spiel · Audio · Darstellung · Allgemein.
// Für Tablets gebaut: jede Option mit sichtbarer Erklärung (keine Tooltips), große Schaltflächen (mind. 44 px hoch),
// Schieberegler mit großem Griff. Die Werte liegen wie bisher je Option in localStorage (Schlüssel bei den Funktionen,
// die sie lesen: ui.js, main.js, utils.js, spellfx.js, online.js, classic.js).
// ============================================================================
const OPTS = { tab: 'game', items: [], el: null, resetT: 0 };
const optSet = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const optGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
// CPU-Stärke (früher Auswahlfeld im Menü rechts): Ork (easy) · Normal · Schlau (hard, Standard) – Werte bleiben easy/normal/hard
const DIFF_KEY = 'wow_tcg_difficulty';
function cpuDifficulty() { const d = optGet(DIFF_KEY, 'hard'); return ['easy', 'normal', 'hard'].includes(d) ? d : 'hard'; }
// Bildschirm während einer Partie anlassen (main.js wakeUpdate); Standard an
const WAKE_KEY = 'wow_tcg_wake';
const wakeOn = () => optGet(WAKE_KEY, '1') !== '0';
// Alle Schlüssel, die „Alles zurücksetzen“ löscht (Sprache, Decks, Spielstände und Online-Name bleiben)
const OPT_RESET_KEYS = [DIFF_KEY, 'wow_tcg_cpu_speed', 'wow_tcg_auto_end_turn', 'wow_tcg_prio_manual', 'wow_tcg_mulligan_mode', 'wow_tcg_rules_text',
    'wow_tcg_res_hint_off', 'wow_tcg_muted', 'wow_tcg_vol_music', 'wow_tcg_vol_fx', 'wow_tcg_bg_mute', 'wow_tcg_spellfx', 'wow_tcg_ui_zoom',
    'wow_tcg_img_style', 'wow_tcg_img_q_hand', 'wow_tcg_img_q_field', 'wow_tcg_img_q_zoom', 'wow_tcg_img_hr', 'wow_tcg_vibrate', 'wow_tcg_mp_popups', WAKE_KEY];

function optRerenderImgs() { if (G) render(); const db = document.getElementById('deck-builder-modal'); if (db && db.style.display === 'flex' && typeof renderDBAll === 'function') renderDBAll(); }
function optSetMuted(m) {
    sfx.muted = m; optSet('wow_tcg_muted', m ? '1' : '0');
    // Ton aus: Musik sofort anhalten (deren Lautstärke-Timer prüfen in der ruhigen Phase nur noch selten)
    if (m && typeof MM_MUSIC !== 'undefined' && MM_MUSIC.el && !MM_MUSIC.el.paused) MM_MUSIC.el.pause();
    if (m && typeof RM !== 'undefined' && RM.cur && !RM.cur.dead && typeof raidMusicFade === 'function') raidMusicFade(RM.cur, 0.5);
}
function optApplyZoom(v, final) {
    optSet(UI_ZOOM_KEY, String(v)); applyUiZoom();
    cancelAnimationFrame(OPTS.zoomRaf); OPTS.zoomRaf = requestAnimationFrame(() => { if (G) layoutBoard(false); });
    if (final) optRerenderImgs();
}
// Verfügbare Bildordner (main.js probeImageDirs): Stil und Qualitätsstufen, die nicht installiert sind, sind gesperrt
function optImgAvail() {
    const miss = f => typeof IMG_DIR_MISSING !== 'undefined' && IMG_DIR_MISSING.has(f);
    const style = { edited: !(miss('azeroth') && miss('azeroth small')), scans: !(miss('azeroth scans') && miss('azeroth scans small')) };
    const q = useScans() ? { small: !miss('azeroth scans small'), norm: !miss('azeroth scans'), big: false }
        : { small: !miss('azeroth small'), norm: !miss('azeroth'), big: !miss('azeroth big') };
    return { style, q };
}

// Liste der Optionen. seg: [[Wert, Text]] (Knopfreihe), range: [min, max, Einheit], btn: Knopf mit Aktion, head: Gruppenkopf.
// sub: gehört zum Gruppenkopf darüber (eingerückt, ohne eigene Erklärung). show: nur anzeigen, wenn erfüllt.
function optItems() {
    const onOff = [['1', tr('An')], ['0', tr('Aus')]], av = optImgAvail();
    const notInst = tr('nicht installiert');
    // "Hoch" (Ordner "<set> big") gibt es nur lokal installiert – auf der Website (Cloudflare) gar nicht anbieten, sonst sucht man, wie man es installiert
    const qBig = IS_DEV || av.q.big;
    const imgQ3 = [['small', tr('Klein')], ['norm', tr('Normal')], ...(qBig ? [['big', tr('Hoch')]] : [])].map(([v, t]) => [v, t, !av.q[v] && notInst]);
    return [
        // ---------------------------------------------------------------- Spiel
        { tab: 'game', label: tr('CPU-Stärke'), desc: tr('Ork: Die CPU haut einfach drauf – sie wählt blind unter den möglichen Zügen. Normal rechnet mehrere Züge voraus. Schlau rechnet weiter voraus, prüft mehr Gegenzüge und denkt länger nach.'),
          seg: [['easy', tr('Ork')], ['normal', tr('Normal')], ['hard', tr('Schlau')]], get: cpuDifficulty, set: v => optSet(DIFF_KEY, v) },
        { tab: 'game', label: tr('CPU-Tempo'), desc: tr('Pausen zwischen den Aktionen der CPU. Schnell: etwa ein Drittel so lang. Ein Tipp auf eine freie Stelle des Spielfelds überspringt die Pausen des laufenden CPU-Zugs.'),
          seg: [['normal', tr('Normal')], ['fast', tr('Schnell')]], get: cpuSpeed, set: v => optSet(CPU_SPEED_KEY, v) },
        { tab: 'game', label: tr('Zug automatisch beenden'), desc: tr('Beendet deinen Zug von selbst, sobald du nichts mehr tun kannst.'),
          seg: onOff, get: () => autoEndTurn() ? '1' : '0', set: v => { optSet(AUTO_END_KEY, v === '1' ? 'on' : 'off'); if (G) render(); } },
        { tab: 'game', label: tr('Antwort-Gelegenheiten'), desc: tr('Automatisch: Das Spiel hält nur an, wenn ein Instant, eine Kraft oder eine Quest gerade sinnvoll ist. Jedes Fenster: Es hält in jedem Prioritätsfenster an, in dem du etwas tun kannst.'),
          seg: [['auto', tr('Automatisch')], ['all', tr('Jedes Fenster')]], get: () => prioManual() ? 'all' : 'auto', set: v => { optSet(PRIO_KEY, v === 'all' ? 'on' : 'off'); if (G) G.stopAll = prioManual(); } },
        { tab: 'game', label: tr('Mulligan'), desc: tr('Hearthstone: Du tauschst einzelne Karten deiner Starthand aus (Hausregel). Standard: offizielle Regel – einmal die ganze Hand neu ziehen. Gilt ab der nächsten Partie.'),
          seg: [['hs', tr('Hearthstone')], ['standard', tr('Standard')]], get: mulliganMode, set: v => optSet(MULLIGAN_KEY, v) },
        { tab: 'game', label: tr('Regeltexte'), desc: tr('Erklärungen der Schlüsselwörter an der großen Karte: Casual kurz und einfach, Expert mit den offiziellen Regeltexten.'),
          seg: [['casual', 'Casual'], ['expert', 'Expert']], get: rulesTextMode, set: v => optSet(RULES_TEXT_KEY, v) },
        { tab: 'game', label: tr('Ressourcen-Tipp'), desc: tr('Hast du in deinem Zug noch keine Ressource gelegt, zeigt das Spiel nach einer Weile, welche Karte du am ehesten entbehren kannst.'),
          seg: onOff, get: () => resHintOff() ? '0' : '1', set: v => optSet(RES_HINT_OFF_KEY, v === '1' ? null : '1') },
        // ---------------------------------------------------------------- Audio
        { tab: 'audio', label: tr('Ton'), desc: tr('Schaltet Musik und alle Geräusche ein oder aus.'),
          seg: onOff, get: () => sfx.muted ? '0' : '1', set: v => optSetMuted(v === '0') },
        { tab: 'audio', label: tr('Musik'), desc: tr('Titelmusik im Hauptmenü und Musik in Raids und Dungeons.'), dim: () => sfx.muted,
          range: [0, 100, ' %'], get: () => volPct('music'), set: v => optSet(VOL_KEYS.music, String(v)) },
        { tab: 'audio', label: tr('Effekte'), desc: tr('Kartengeräusche, Zauber- und Kampfsounds, Boss-Stimmen und Booster.'), dim: () => sfx.muted,
          range: [0, 100, ' %'], get: () => volPct('fx'), set: v => { optSet(VOL_KEYS.fx, String(v)); sfx.setFxVol(); },
          done: () => sfx.play('click') },                                                   // Probeton beim Loslassen
        { tab: 'audio', label: tr('Im Hintergrund stumm'), desc: tr('Kein Ton, solange das Spiel nicht zu sehen ist – anderer Tab, andere App oder Bildschirm aus.'),
          seg: onOff, get: () => bgMuteOn() ? '1' : '0', set: v => { optSet(BG_MUTE_KEY, v); sfx.setFxVol(); } },
        // ---------------------------------------------------------------- Darstellung
        { tab: 'view', label: tr('Oberflächen-Stil'), desc: tr('Classic: die Optik der alten offiziellen Website von 2007. Gespielt wird genau gleich.'),
          seg: [['modern', 'Modern'], ['classic', 'Classic']], get: () => clOn() ? 'classic' : 'modern', set: v => { if ((v === 'classic') !== clOn()) clToggle(); } },
        { tab: 'view', label: tr('Zauber-Effekte'), desc: tr('Animationen von Zaubern, Fähigkeiten und Angriffen auf dem Spielfeld (die Sounds bleiben). Aus spart Akku auf Tablets und Handys.'),
          seg: onOff, get: () => SPX.on ? '1' : '0', set: v => { SPX.on = v === '1'; optSet('wow_tcg_spellfx', v); } },
        { tab: 'view', label: tr('Spielfeld-Größe'), desc: tr('Größe der Karten und Abstände auf dem Spielfeld.'),
          range: [UI_ZOOM_MIN, UI_ZOOM_MAX, ' %'], get: uiZoom, live: v => optApplyZoom(v, false), set: v => optApplyZoom(v, true) },
        { tab: 'view', label: tr('Kartenbilder'), desc: tr('Normal: bearbeitete Bilder, scharf, mit verbesserten Texten und Extended Art. Original-Scans: fotografierte Originalkarten (ohne Extended Art – im Booster gibt es dafür eine Foil-Karte).'),
          seg: [['edited', tr('Normal'), !av.style.edited && notInst], ['scans', tr('Original-Scans'), !av.style.scans && notInst]], get: () => useScans() ? 'scans' : 'edited',
          set: v => { optSet(IMG_STYLE_KEY, v); updateImgStyleOptions(); optRerenderImgs(); } },
        { tab: 'view', head: true, label: tr('Bildqualität'), desc: qBig ? tr('Klein = 358 Pixel breit (lädt am wenigsten Daten), Normal = 716, Hoch = 1432 Pixel. Hoch nur, wenn installiert; Original-Scans gibt es nur klein und normal.')
            : tr('Klein = 358 Pixel breit (lädt am wenigsten Daten), Normal = 716 Pixel.') },
        ...[['hand', tr('Handkarten')], ['field', tr('Spielfeld')], ['zoom', tr('Zoom-Karte')]].map(([area, label]) => (
            { tab: 'view', sub: true, label, seg: imgQ3, get: () => imgQ(area), set: v => { optSet(IMG_Q_KEYS[area], v); optRerenderImgs(); } })),
        // Nur die Zoom-Karte; die Vorschau darunter blendet beim Umschalten live zwischen den drei Fassungen um (keep: kein Neuzeichnen)
        { tab: 'view', label: tr('HD-Zoom'), desc: tr('Die große Zoom-Karte in HD (1432 Pixel), als normale Karte oder Extended Art. Karten ohne HD-Bild zeigen weiter das bisherige Bild. Lädt pro Zoom etwa 300 KB.'),
          seg: [['off', useScans() ? tr('Scan') : tr('Aus')], ['nr', 'HD'], ['ea', 'HD Extended Art']], get: imgHr, hrPreview: true, keep: true,
          set: v => { optSet(IMG_HR_KEY, v === 'off' ? null : v); optHrShow(v); } },
        { tab: 'view', label: tr('Vibration'), desc: tr('Kurze Vibration beim Ausspielen, bei Treffern und Zerstörung.'), show: () => typeof hapticAvailable === 'function' && hapticAvailable(),
          seg: onOff, get: () => hapticOn() ? '1' : '0', set: v => { optSet(HAPTIC_KEY, v); if (v === '1') haptic('hit'); } },
        // ---------------------------------------------------------------- Allgemein
        { tab: 'general', label: tr('Sprache'), desc: tr('Sprache der Oberfläche. Kartennamen und Kartentexte bleiben englisch wie auf den Originalkarten.'),
          seg: [['en', 'English'], ['de', 'Deutsch']], get: () => LANG, set: v => { if (v !== LANG) confirmLeaveGame(() => setLang(v)); }, keep: true },
        { tab: 'general', label: tr('Lobby-Hinweise'), desc: tr('Kurzer Hinweis, wenn jemand eine offene Online-Lobby erstellt.'),
          seg: onOff, get: () => netPopupsOn() ? '1' : '0', set: v => { optSet(NET_POPUP_KEY, v === '1' ? 'on' : 'off'); if (typeof netBackground === 'function') netBackground(); } },
        { tab: 'general', label: tr('Bildschirm anlassen'), desc: tr('Während einer Partie geht der Bildschirm nicht von selbst aus (Tablet, Handy). Aus spart Akku, wenn du länger überlegst.'),
          show: () => 'wakeLock' in navigator, seg: onOff, get: () => wakeOn() ? '1' : '0', set: v => { optSet(WAKE_KEY, v); if (typeof wakeUpdate === 'function') wakeUpdate(); } },
        { tab: 'general', label: tr('Tipps wieder zeigen'), desc: tr('Zeigt den Bedienhinweis beim ersten Spiel und den Ressourcen-Tipp wieder.'),
          btn: tr('Tipps zurücksetzen'), act: b => { optSet('wow_tcg_hint_seen', null); optSet(RES_HINT_OFF_KEY, null); b.textContent = tr('Erledigt ✓'); b.disabled = true; } },
        { tab: 'general', label: tr('Standardwerte'), desc: tr('Setzt alle Optionen zurück. Sprache, Decks, Spielstände und dein Online-Name bleiben erhalten.'),
          btn: tr('Alles zurücksetzen'), danger: true, act: b => optResetAll(b) },
        // Anonyme Statistik (js/gamelog.js wowPing): klein am Ende, Standard an
        { tab: 'general', small: true, label: tr('Anonyme Statistik'), desc: tr('Um das Spiel zu verbessern, werden Partiestarts (Modus, Helden) und gespeicherte Decks (Held, Kartenliste) anonym übermittelt – ohne Namen, Kennung oder IP-Adresse.'),
          seg: onOff, get: () => optGet('wowtcgNoPing', null) ? '0' : '1', set: v => optSet('wowtcgNoPing', v === '1' ? null : '1') },
        { tab: 'general', small: true, label: tr('Partie-Logs senden'), desc: tr('Nach jeder Partie und beim Markieren eines Bugs (🐞) wird das Spielprotokoll anonym übermittelt, damit Fehler gefunden und behoben werden. Verdeckte Karten deiner Online-Gegner bleiben verborgen.'),
          seg: onOff, get: () => optGet('wowtcgNoLogs', null) ? '0' : '1', set: v => optSet('wowtcgNoLogs', v === '1' ? null : '1') },
    ];
}
const OPT_TABS = () => [['game', tr('Spiel')], ['audio', tr('Audio')], ['view', tr('Darstellung')], ['general', tr('Allgemein')]];

// Zwei Tipps statt Rückfrage-Fenster: erst „Wirklich?“, nach 4 s wieder normal
function optResetAll(b) {
    if (!b.classList.contains('confirm')) {
        b.classList.add('confirm'); b.textContent = tr('Wirklich zurücksetzen?');
        clearTimeout(OPTS.resetT); OPTS.resetT = setTimeout(() => { if (b.isConnected) { b.classList.remove('confirm'); b.textContent = tr('Alles zurücksetzen'); } }, 4000);
        return;
    }
    clearTimeout(OPTS.resetT);
    OPT_RESET_KEYS.forEach(k => optSet(k, null));
    optSetMuted(false); sfx.setFxVol(); SPX.on = true;
    if (clOn()) clToggle(); try { localStorage.removeItem(CL_KEY); } catch (e) {}
    applyUiZoom(); if (G) { G.stopAll = prioManual(); layoutBoard(false); }
    updateImgStyleOptions(); optRerenderImgs();
    if (typeof netBackground === 'function') netBackground();
    if (typeof wakeUpdate === 'function') wakeUpdate();
    optRender();
}

function optRowHTML(it, i) {
    const txt = `<div class="opt-txt"><b>${esc(it.label)}</b>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}</div>`;
    if (it.head) return `<div class="opt-row opt-head">${txt}</div>`;
    let ctl = '';
    if (it.seg) {
        const cur = String(it.get());
        ctl = `<div class="opt-seg" role="radiogroup" aria-label="${esc(it.label)}">${it.seg.map(([v, t, off]) =>
            `<button type="button" role="radio" data-i="${i}" data-v="${esc(v)}" class="${v === cur ? 'on' : ''}" aria-checked="${v === cur}"${off ? ' disabled' : ''}>${esc(t)}${off ? `<small>${esc(off)}</small>` : ''}</button>`).join('')}</div>`;
    } else if (it.range) {
        const [mn, mx, unit] = it.range, v = it.get();
        ctl = `<div class="opt-range"><input type="range" data-i="${i}" min="${mn}" max="${mx}" step="1" value="${v}" aria-label="${esc(it.label)}" style="--p:${((v - mn) / (mx - mn) * 100).toFixed(1)}%"><output>${v}${unit}</output></div>`;
    } else if (it.btn) {
        ctl = `<button type="button" class="opt-btn${it.danger ? ' danger' : ''}" data-i="${i}">${esc(it.btn)}</button>`;
    }
    if (it.hrPreview) return `<div class="opt-row opt-hr"><div class="opt-hr-l">${txt}<div class="opt-ctl">${ctl}</div></div>${optHrPreviewHTML()}</div>`;
    return `<div class="opt-row${it.sub ? ' opt-sub' : ''}${it.small ? ' opt-small' : ''}${it.dim && it.dim() ? ' opt-dim' : ''}">${txt}<div class="opt-ctl">${ctl}</div></div>`;
}
// High-Res-Vorschau rechts neben Text und Knöpfen: drei Fassungen derselben Karte übereinander (Lobotomize – Extended Art
// und viel Text), sichtbar ist die gewählte – Umschalten blendet sofort über, ohne Scrollen
const OPT_HR_CARD = 100;
function optHrPreviewHTML() {
    const cur = imgHr(), first = l => l[0] || '';
    const layers = [['off', first(getImageCandidates(OPT_HR_CARD, 'full', imgQ('zoom'))), useScans() ? tr('Scan · 745 px') : tr('Bisheriges Bild')],
        ['nr', first(hrCandidates(OPT_HR_CARD, 'nr')), 'HD · 1432 px'], ['ea', first(hrCandidates(OPT_HR_CARD, 'ea')), 'HD Extended Art · 1432 px']];
    return `<div class="opt-hrpv">${layers.map(([v, src, cap]) => `<figure data-v="${v}" class="${v === cur ? 'on' : ''}">${src ? `<img src="${esc(src)}" alt="" decoding="async">` : `<span>${esc(tr('nicht verfügbar'))}</span>`}<figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>`;
}
// Umschalten ohne Neuzeichnen der Seite: Knöpfe und Vorschau-Ebene direkt umstellen (Überblenden per opacity)
function optHrShow(v) {
    const row = OPTS.el && OPTS.el.querySelector('.opt-hr'); if (!row) return;
    row.querySelectorAll('.opt-seg button').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    row.querySelectorAll('.opt-hrpv figure').forEach(f => f.classList.toggle('on', f.dataset.v === v));
}
// Ganze Optionsseite in box (.mm-opt-body) zeichnen; ohne box: die zuletzt benutzte neu zeichnen
function optRender(box) {
    if (box) OPTS.el = box; box = OPTS.el; if (!box) return;
    OPTS.items = optItems().filter(it => !it.show || it.show());
    const tabs = OPT_TABS(), scroll = box.querySelector('.opt-list');
    const keepScroll = scroll && box.dataset.cur === OPTS.tab ? scroll.scrollTop : 0;
    box.dataset.cur = OPTS.tab;
    box.innerHTML = `<div class="opt-tabs" role="tablist">${tabs.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" class="${k === OPTS.tab ? 'on' : ''}" aria-selected="${k === OPTS.tab}">${esc(t)}</button>`).join('')}</div>
        <div class="opt-list">${OPTS.items.map((it, i) => it.tab === OPTS.tab ? optRowHTML(it, i) : '').join('')}</div>`;
    box.querySelector('.opt-list').scrollTop = keepScroll;
    if (box.dataset.wired) return;
    box.dataset.wired = '1';
    box.addEventListener('click', e => {
        const tb = e.target.closest('.opt-tabs [data-tab]');
        if (tb) { if (tb.dataset.tab !== OPTS.tab) { sfx.play('click'); OPTS.tab = tb.dataset.tab; optRender(); } return; }
        const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return;
        const it = OPTS.items[+b.dataset.i]; if (!it) return;
        sfx.play('click');
        if (it.btn) { it.act(b); return; }
        if (b.classList.contains('on')) return;
        it.set(b.dataset.v);
        if (!it.keep) optRender();
    });
    // Schieberegler: beim Ziehen sofort anwenden (Lautstärke hörbar, Spielfeld-Größe sichtbar), beim Loslassen endgültig
    box.addEventListener('input', e => {
        const r = e.target; if (r.type !== 'range') return;
        const it = OPTS.items[+r.dataset.i], [mn, mx, unit] = it.range, v = +r.value;
        r.style.setProperty('--p', ((v - mn) / (mx - mn) * 100).toFixed(1) + '%'); r.nextElementSibling.textContent = v + unit;
        (it.live || it.set)(v);
    });
    box.addEventListener('change', e => {
        const r = e.target; if (r.type !== 'range') return;
        const it = OPTS.items[+r.dataset.i]; it.set(+r.value); if (it.done) it.done();
    });
}
