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
function cpuDifficulty() { const d = optGet(DIFF_KEY, 'hard'); return ['easy', 'normal', 'hard', 'expert'].includes(d) ? d : 'hard'; }
// Bildschirm während einer Partie anlassen (main.js wakeUpdate); Standard an
const WAKE_KEY = 'wow_tcg_wake';
const wakeOn = () => optGet(WAKE_KEY, '1') !== '0';
// Gebrauchsspuren (Damage-Masken, renderer.js): Standard an; aus = alle Karten sauber (nur Optik, der Spielzustand bleibt gleich)
const DMG_KEY = 'wow_tcg_damage_fx';
const dmgOn = () => optGet(DMG_KEY, '1') !== '0';
// Zufällige Foils (renderer.js): Standard an; aus = Karten mit zufälligem Foil (isFoil) glänzen nicht. Treasure-Karten bleiben
// immer Foil, Booster-Foils (Foil-Platz beim Öffnen) auch – nur Optik, der Spielzustand bleibt gleich
const FOIL_KEY = 'wow_tcg_foils';
const foilOn = () => optGet(FOIL_KEY, '1') !== '0';
// Alle Schlüssel, die „Alles zurücksetzen“ löscht (Sprache, Decks, Spielstände und Online-Name bleiben)
const OPT_RESET_KEYS = [DIFF_KEY, 'wow_tcg_cpu_speed', 'wow_tcg_cpu_boost', 'wow_tcg_auto_end_turn', 'wow_tcg_prio_manual', 'wow_tcg_mulligan_mode', 'wow_tcg_rules_text',
    'wow_tcg_res_hint_off', 'wow_tcg_muted', 'wow_tcg_vol_music', 'wow_tcg_vol_fx', 'wow_tcg_bg_mute', 'wow_tcg_spellfx', 'wow_tcg_spellfx_style', 'wow_tcg_ui_zoom',
    'wow_tcg_img_style', 'wow_tcg_img_q_hand', 'wow_tcg_img_q_field', 'wow_tcg_img_q_zoom', 'wow_tcg_img_hr', 'wow_tcg_vibrate', 'wow_tcg_mp_popups', WAKE_KEY, DMG_KEY, FOIL_KEY];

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
        { tab: 'game', label: tr('CPU-Stärke'), desc: tr('Ork: Die CPU haut einfach drauf – sie wählt blind unter den möglichen Zügen. Normal rechnet mehrere Züge voraus. Schlau rechnet weiter voraus, prüft mehr Gegenzüge und denkt länger nach. Meister ist die härteste Stufe: Sie spielt immer den stärksten Zug, den sie findet, und wählt ihre Starthand besonders genau.'),
          seg: [['easy', tr('Ork')], ['normal', tr('Normal')], ['hard', tr('Schlau')], ['expert', tr('Meister')]], get: cpuDifficulty, set: v => optSet(DIFF_KEY, v) },
        { tab: 'game', label: tr('CPU-Tempo'), desc: tr('Pausen zwischen den Aktionen der CPU. Schnell: etwa ein Drittel so lang. Ein Tipp auf eine freie Stelle des Spielfelds überspringt die Pausen des laufenden CPU-Zugs.'),
          seg: [['normal', tr('Normal')], ['fast', tr('Schnell')]], get: cpuSpeed, set: v => optSet(CPU_SPEED_KEY, v) },
        { tab: 'game', label: tr('Zug automatisch beenden'), desc: tr('Beendet deinen Zug von selbst, sobald du nichts mehr tun kannst.'),
          seg: onOff, get: () => autoEndTurn() ? '1' : '0', set: v => { optSet(AUTO_END_KEY, v === '1' ? 'on' : 'off'); if (G) render(); } },
        { tab: 'game', label: tr('Antwort-Gelegenheiten'), desc: tr('Automatisch: Das Spiel hält nur an, wenn ein Instant, eine Kraft oder eine Quest gerade sinnvoll ist, und fragt für eine Karte samt allem, was sie auslöst, nur einmal. Jedes Fenster: Es hält in jedem Prioritätsfenster an, in dem du etwas tun kannst.'),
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
        // ---------------------------------------------------------------- Darstellung (Wichtigstes zuerst)
        // Kartenqualität ganz oben: HD-Zoom mit Vorschaukarte rechts; der Gebrauchsspuren-Schalter (join) steht in derselben Zeile
        // und legt die Maske sofort über die Vorschau (keep: kein Neuzeichnen, Überblenden per opacity)
        { tab: 'view', key: 'hr', label: tr('HD-Zoom'), desc: tr('Zoom-Karte in 1432 px (ca. 300 KB). Ohne HD-Bild bleibt das bisherige.'),
          seg: [['off', useScans() ? tr('Scan') : tr('Normal')], ['nr', 'HD'], ['ea', 'HD Extended Art']], get: imgHr, hrPreview: true, keep: true,
          set: v => { optSet(IMG_HR_KEY, v === 'off' ? null : v); optHrShow(v); } },
        { tab: 'view', key: 'dmg', join: true, label: tr('Gebrauchsspuren'), desc: tr('Kratzer und Schmutz auf manchen Karten.'),
          seg: onOff, get: () => dmgOn() ? '1' : '0', keep: true, set: v => { optSet(DMG_KEY, v === '1' ? null : '0'); optDmgShow(v); optRerenderImgs(); } },
        { tab: 'view', key: 'foil', join: true, label: tr('Zufällige Foils'), desc: tr('Treasure-Karten bleiben Foil.'),
          seg: onOff, get: () => foilOn() ? '1' : '0', keep: true, set: v => { optSet(FOIL_KEY, v === '1' ? null : '0'); optFoilShow(v); optRerenderImgs(); } },
        // Bildstil für Hand und Spielfeld, getrennt vom HD-Zoom (Nutzer 15.12.2026); online aus R2 wie der HD-Zoom (main.js hrStyleCandidates)
        { tab: 'view', label: tr('Hand & Spielfeld'), desc: tr('Kartenbilder auf der Hand und dem Spielfeld.'),
          seg: [['off', useScans() ? tr('Scan') : tr('Standard')], ['nr', tr('Normal')], ['ea', 'Extended Art']], get: imgField,
          set: v => { optSet(IMG_FIELD_KEY, v === 'off' ? null : v); optRerenderImgs(); } },
        // Spielfeld-Größe: kurz ein Beispiel-Spielfeld zeigen, dort mit Regler einstellen, „Fertig“ führt zurück (optBoardTest)
        { tab: 'view', label: tr('Spielfeld-Größe'), desc: tr('Karten und Abstände auf dem Spielfeld.') + ' ' + tr`Jetzt: ${uiZoom()} %` + (uiZoomAuto() ? ' ' + tr('(automatisch passend zum Fenster)') : ''),
          range: [UI_ZOOM_MIN, UI_ZOOM_MAX, ' %'], get: uiZoom, live: v => optApplyZoom(v, false), set: v => { optApplyZoom(v, true); optZoomDesc(); },
          btn2: tr('Am Spielfeld einstellen'), act: () => optBoardTest(), zoomRow: true },
        { tab: 'view', label: tr('Kartensprache'), desc: tr('Deutsche Namen und Texte auf den Karten (Original-Scan) und deutsche Kartennamen im ganzen Spiel.'), show: () => av.style.scans,
          seg: [['en', 'English'], ['de', 'Deutsch']], get: cardLang, set: setCardLang },
        // Nur anbieten, wenn beide Bildarten da sind (online gibt es nur die Scans)
        { tab: 'view', label: tr('Kartenbilder'), desc: tr('Normal: bearbeitet, mit Extended Art. Scans: fotografierte Originalkarten.'),
          show: () => av.style.edited && av.style.scans,
          seg: [['edited', tr('Normal')], ['scans', tr('Original-Scans')]], get: () => useScans() ? 'scans' : 'edited',
          set: v => { optSet(IMG_STYLE_KEY, v); updateImgStyleOptions(); optRerenderImgs(); } },
        { tab: 'view', head: true, label: tr('Bildqualität'), desc: qBig ? tr('Klein 358 px · Normal 716 px · Hoch 1432 px (nur installiert, keine Scans).')
            : tr('Klein 358 px · Normal 716 px.') },
        ...[['hand', tr('Handkarten')], ['field', tr('Spielfeld')], ['zoom', tr('Zoom-Karte')]].map(([area, label]) => (
            { tab: 'view', sub: true, label, seg: imgQ3, get: () => imgQ(area), set: v => { optSet(IMG_Q_KEYS[area], v); optRerenderImgs(); } })),
        { tab: 'view', label: tr('Zauber-Effekte'), desc: tr('Animationen auf dem Spielfeld. Aus spart Akku.'),
          seg: onOff, get: () => SPX.on ? '1' : '0', set: v => { SPX.on = v === '1'; optSet('wow_tcg_spellfx', v); } },
        { tab: 'view', label: tr('Effekt-Stil'), desc: tr('Original: Zauber sehen aus wie in WoW Classic, neuere wie in Wrath. Zauber ohne Vorbild bleiben gemalt.'), show: () => SPX.on,
          seg: [['orig', tr('Original')], ['painted', tr('Gemalt')]], get: () => SPX.orig ? 'orig' : 'painted', set: v => { SPX.orig = v === 'orig'; optSet('wow_tcg_spellfx_style', v); SPX.game = null; SPX.sig = ''; } },
        { tab: 'view', label: tr('Vibration'), desc: tr('Kurze Vibration beim Ausspielen, bei Treffern und Zerstörung.'), show: () => typeof hapticAvailable === 'function' && hapticAvailable(),
          seg: onOff, get: () => hapticOn() ? '1' : '0', set: v => { optSet(HAPTIC_KEY, v); if (v === '1') haptic('hit'); } },
        // Spaß-Option zuletzt
        { tab: 'view', label: tr('Oberflächen-Stil'), desc: tr('Classic: Optik der alten offiziellen Website von 2007.'),
          seg: [['modern', 'Modern'], ['classic', 'Classic']], get: () => clOn() ? 'classic' : 'modern', set: v => { if ((v === 'classic') !== clOn()) clToggle(); } },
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
    optSetMuted(false); sfx.setFxVol(); SPX.on = true; SPX.orig = true;
    if (clOn()) clToggle(); try { localStorage.removeItem(CL_KEY); } catch (e) {}
    applyUiZoom(); if (G) { G.stopAll = prioManual(); layoutBoard(false); }
    updateImgStyleOptions(); optRerenderImgs();
    if (typeof netBackground === 'function') netBackground();
    if (typeof wakeUpdate === 'function') wakeUpdate();
    optRender();
}

const optTxtHTML = it => `<div class="opt-txt"><b>${esc(it.label)}</b>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}</div>`;
function optRowHTML(it, i) {
    const txt = optTxtHTML(it);
    if (it.head) return `<div class="opt-row opt-head">${txt}</div>`;
    const ctl = optCtlHTML(it, i);
    if (it.hrPreview) {
        // Einträge mit join (direkt dahinter) stehen links mit in dieser Zeile
        let more = '';
        for (let j = i + 1; OPTS.items[j] && OPTS.items[j].join; j++) more += `<div class="opt-join">${optTxtHTML(OPTS.items[j])}<div class="opt-ctl">${optCtlHTML(OPTS.items[j], j)}</div></div>`;
        return `<div class="opt-row opt-hr"><div class="opt-hr-l">${txt}<div class="opt-ctl">${ctl}</div>${more}</div>${optHrPreviewHTML()}</div>`;
    }
    return `<div class="opt-row${it.sub ? ' opt-sub' : ''}${it.small ? ' opt-small' : ''}${it.dim && it.dim() ? ' opt-dim' : ''}${it.zoomRow ? ' opt-zoomrow' : ''}">${txt}<div class="opt-ctl">${ctl}</div></div>`;
}
function optCtlHTML(it, i) {
    let ctl = '';
    if (it.seg) {
        const cur = String(it.get());
        ctl = `<div class="opt-seg" role="radiogroup" aria-label="${esc(it.label)}"${it.key ? ` data-k="${it.key}"` : ''}>${it.seg.map(([v, t, off]) =>
            `<button type="button" role="radio" data-i="${i}" data-v="${esc(v)}" class="${v === cur ? 'on' : ''}" aria-checked="${v === cur}"${off ? ' disabled' : ''}>${esc(t)}${off ? `<small>${esc(off)}</small>` : ''}</button>`).join('')}</div>`;
    } else if (it.range) {
        const [mn, mx, unit] = it.range, v = it.get();
        ctl = `<div class="opt-range"><input type="range" data-i="${i}" min="${mn}" max="${mx}" step="1" value="${v}" aria-label="${esc(it.label)}" style="--p:${((v - mn) / (mx - mn) * 100).toFixed(1)}%"><output>${v}${unit}</output></div>`;
        if (it.btn2) ctl = `<div class="opt-ctl2">${ctl}<button type="button" class="opt-btn" data-i="${i}" data-b2="1">${esc(it.btn2)}</button></div>`;
    } else if (it.btn) {
        ctl = `<button type="button" class="opt-btn${it.danger ? ' danger' : ''}" data-i="${i}">${esc(it.btn)}</button>`;
    }
    return ctl;
}
// High-Res-Vorschau rechts neben Text und Knöpfen: drei Fassungen derselben Karte übereinander, sichtbar ist die gewählte –
// Umschalten blendet sofort über, ohne Scrollen. Die Karte ist bei jedem Öffnen der Optionen eine zufällige, die alle drei
// Fassungen hat (bisheriges Bild, HD, HD Extended Art); lädt eine davon doch nicht, kommt die nächste (optHrVerify).
const OPT_HR_CARD = 100;                                                                // Ersatz, falls keine passende Karte gefunden wird
function optHrPool() {
    const miss = f => IMG_DIR_MISSING.has(f);
    return Object.values(CARDS).filter(cd => {
        if (cd.isToken || TOKEN_IMG[cd.id] || cd.type === 'Hero') return false;
        const si = SET_IMG[cd.set || 1]; if (!si) return false;
        const [dir] = si, num = cd.set ? cd.num : cd.id;
        if (miss(useScans() ? dir + ' scans' : dir)) return false;
        return hrHas(dir, num, 'n') && hrHas(dir, num, 'ea');                       // lokal prüft hrHas('ea') die EA über IMG_EA
    }).map(cd => cd.id);
}
function optHrPick() {
    const pool = (OPTS.hrPool = OPTS.hrPool || optHrPool()).filter(id => !(OPTS.hrBad || new Set()).has(id));
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : OPT_HR_CARD;
}
const optHrUrls = id => [getImageCandidates(id, 'full', imgQ('zoom'))[0], hrCandidates(id, 'nr')[0], hrCandidates(id, 'ea')[0]];
// Alle drei Bilder der Vorschaukarte laden; fehlt eins, die Karte merken und eine andere nehmen (höchstens 6 Versuche)
function optHrVerify(id, tries = 0) {
    const urls = optHrUrls(id);
    let left = urls.length, bad = urls.some(u => !u);
    const done = () => {
        if (!bad || tries >= 6 || OPTS.hrCard !== id) return;
        (OPTS.hrBad = OPTS.hrBad || new Set()).add(id);
        OPTS.hrCard = optHrPick();
        const pv = OPTS.el && OPTS.el.querySelector('.opt-hrpv'); if (pv) pv.outerHTML = optHrPreviewHTML();
        optHrVerify(OPTS.hrCard, tries + 1);
    };
    if (bad) { done(); return; }
    urls.forEach(u => { const im = new Image(); im.onload = () => { if (!--left) done(); }; im.onerror = () => { bad = true; if (!--left) done(); }; im.src = u; });
}
function optHrPreviewHTML() {
    if (!OPTS.hrCard) { OPTS.hrCard = optHrPick(); optHrVerify(OPTS.hrCard); }
    const id = OPTS.hrCard, cur = imgHr(), first = l => l[0] || '';
    const layers = [['off', first(getImageCandidates(id, 'full', imgQ('zoom'))), useScans() ? tr('Scan · 745 px') : tr('Bisheriges Bild')],
        ['nr', first(hrCandidates(id, 'nr')), 'HD · 1432 px'], ['ea', first(hrCandidates(id, 'ea')), 'HD Extended Art · 1432 px']];
    if (!OPTS.hrFoil) OPTS.hrFoil = randomFoil();
    return `<div class="opt-hrpv${dmgOn() ? ' dmg' : ''}${foilOn() ? ' foil' : ''}">${layers.map(([v, src, cap]) => `<figure data-v="${v}" class="${v === cur ? 'on' : ''}">${src ? `<img src="${esc(src)}" alt="" decoding="async">` : `<span>${esc(tr('nicht verfügbar'))}</span>`}<figcaption>${esc(cap)}</figcaption></figure>`).join('')}<i class="cfx-foil opt-hrfoil ${OPTS.hrFoil}"></i><img class="opt-hrdmg" src="cards/damaged4.png" alt="" decoding="async"><i class="opt-hrglare"></i></div>`;
}
// Umschalten ohne Neuzeichnen der Seite: Knöpfe und Vorschau-Ebene direkt umstellen (Überblenden per opacity)
// 3D-Kippen und Vergrößern der Vorschaukarte unter der Maus (wie die Karten im Spiel, renderer.js applyFx: Kippen + Lichtpunkt).
// Keine zweite Karte: die Vorschau selbst wird dafür kurz position:fixed (ein Platzhalter hält die Zeile) und wächst Richtung
// Fenstermitte auf bis zu ~92 % der Fensterhöhe. Die Schleife läuft nur, solange sich etwas bewegt (Maus, Wachsen, Zurückschwingen).
const HRT = { pv: null, x: .5, y: .5, tx: .5, ty: .5, h: 0, on: false, raf: 0, tPrev: 0, big: null };
function optTiltMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const pv = e.target.closest && e.target.closest('.opt-hrpv');
    if (pv) {
        const r = pv.getBoundingClientRect();
        if (HRT.pv !== pv) { optTiltClear(); HRT.pv = pv; HRT.x = HRT.tx; HRT.y = HRT.ty; }
        HRT.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); HRT.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); HRT.on = true;
    } else HRT.on = false;
    if (!HRT.raf && HRT.pv) { HRT.tPrev = 0; HRT.raf = requestAnimationFrame(optTiltTick); }
}
// Maus verlässt die Optionen (oder die große Karte): zurückschwingen – die Schleife steht evtl. gerade still, also anstoßen
function optTiltLeave() { HRT.on = false; if (!HRT.raf && HRT.pv) { HRT.tPrev = 0; HRT.raf = requestAnimationFrame(optTiltTick); } }
// Vorschau aus der Zeile lösen: an derselben Stelle fixiert, Platzhalter gleicher Größe davor
function optBigStart(pv) {
    const r = pv.getBoundingClientRect(), sp = document.createElement('div');
    if (!pv._lv) { pv._lv = 1; pv.addEventListener('pointerleave', optTiltLeave); }   // fixiert kann sie über den Rand der Optionen ragen
    sp.className = 'opt-hrpv-sp'; sp.style.cssText = `width:${r.width}px;height:${r.height}px`;
    pv.before(sp);
    Object.assign(pv.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: '100000' });
    const S = Math.max(1, Math.min(innerHeight * .92 / r.height, innerWidth * .92 / r.width, 4));
    const cx = r.left + r.width / 2, half = r.width * S / 2;
    HRT.big = { sp, S, dx: Math.min(innerWidth - half - 8, Math.max(half + 8, cx)) - cx, dy: innerHeight / 2 - (r.top + r.height / 2) };
}
function optTiltClear() {
    const pv = HRT.pv; HRT.pv = null; HRT.h = 0;
    if (HRT.big) { HRT.big.sp.remove(); HRT.big = null; }
    if (!pv) return;
    ['transform', 'position', 'left', 'top', 'width', 'height', 'margin', 'zIndex'].forEach(k => pv.style[k] = '');
    pv.querySelectorAll('.opt-hrglare, .opt-hrfoil').forEach(g => g.style.cssText = '');
}
function optTiltTick(now) {
    HRT.raf = 0;
    const pv = HRT.pv; if (!pv || !pv.isConnected) { optTiltClear(); return; }
    if (HRT.on && !HRT.big) optBigStart(pv);
    const f = Math.min(4, Math.max(0, (now - (HRT.tPrev || now - 16.667)) / 16.667)); HRT.tPrev = now;
    const kxy = 1 - Math.pow(1 - .22, f), kh = 1 - Math.pow(1 - .18, f);
    HRT.x += (HRT.tx - HRT.x) * kxy; HRT.y += (HRT.ty - HRT.y) * kxy; HRT.h += ((HRT.on ? 1 : 0) - HRT.h) * kh;
    if (!HRT.on && HRT.h < .01) { optTiltClear(); return; }
    const settled = HRT.on && Math.abs(HRT.tx - HRT.x) < .0005 && Math.abs(HRT.ty - HRT.y) < .0005 && 1 - HRT.h < .002;
    if (settled) { HRT.x = HRT.tx; HRT.y = HRT.ty; HRT.h = 1; }
    const h = HRT.h, dx = (HRT.x - .5) * 2, dy = (HRT.y - .5) * 2, T = 8, B = HRT.big;
    pv.style.transform = `translate(${(B.dx * h).toFixed(1)}px, ${(B.dy * h).toFixed(1)}px) scale(${(1 + (B.S - 1) * h).toFixed(4)}) perspective(900px) rotateX(${(-dy * T * h).toFixed(2)}deg) rotateY(${(dx * T * h).toFixed(2)}deg)`;
    const mx = (HRT.x * 100).toFixed(1) + '%', my = (HRT.y * 100).toFixed(1) + '%';
    pv.querySelectorAll('.opt-hrglare, .opt-hrfoil').forEach(g => { g.style.setProperty('--mx', mx); g.style.setProperty('--my', my); });
    const g = pv.querySelector('.opt-hrglare'); if (g) g.style.opacity = h.toFixed(3);
    if (!settled) HRT.raf = requestAnimationFrame(optTiltTick);
}
function optFoilShow(v) {
    optSegShow('foil', v);
    const pv = OPTS.el && OPTS.el.querySelector('.opt-hrpv'); if (pv) pv.classList.toggle('foil', v === '1');
}
function optSegShow(k, v) {
    if (OPTS.el) OPTS.el.querySelectorAll(`.opt-seg[data-k="${k}"] button`).forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
}
function optHrShow(v) {
    optSegShow('hr', v);
    if (OPTS.el) OPTS.el.querySelectorAll('.opt-hrpv figure').forEach(f => f.classList.toggle('on', f.dataset.v === v));
}
function optDmgShow(v) {
    optSegShow('dmg', v);
    const pv = OPTS.el && OPTS.el.querySelector('.opt-hrpv'); if (pv) pv.classList.toggle('dmg', v === '1');
}

// ---------------------------------------------------------------- Spielfeld-Größe am Beispiel-Spielfeld
// Das Hauptmenü tritt kurz zurück: läuft eine Partie, ist ihr Spielfeld zu sehen (bleibt pausiert, Klicks sperrt die
// Ebene #opt-bt); sonst ein Beispiel-Spielfeld (Start-Decks, nicht echt: kein Log/Ton, keine CPU, keine Bedienung).
// Oben ein Feld mit Regler, „Automatisch“ und „Fertig“ – Fertig (oder Esc) stellt alles wieder her und zeigt die Optionen.
function optBoardTest() {
    if (OPTS.bt || !MM.el) return;
    const prevG = G, demo = !G;
    if (demo) {
        const [a, b] = [GAME_DECKS.find(d => d.id === 'alliance_hunter') || GAME_DECKS[0], GAME_DECKS.find(d => d.id === 'horde_warrior') || GAME_DECKS[1]];
        G = newGameState(a.hero, a.cards, b.hero, b.cards);
        G.real = false; G.humans = [1]; G.spectate = true; G.boardTest = true;
        dealOpeningHands(G);
        // Ein paar Allies aufs Feld und Ressourcen in die Ablage, damit beide Reihen und Leisten zu sehen sind
        // Im Deck stehen nur Kartennummern – Instanzen erst beim Hinlegen
        const field = (p, n) => { for (let i = 0; i < p.deck.length && n > 0;) { const id = p.deck[i]; if (CARDS[id] && CARDS[id].type === 'Ally') { p.deck.splice(i, 1); p.allies.push(Object.assign(makeCardInst(id, false, p.id), { joinedTurn: 0 })); n--; } else i++; } };
        const res = (p, n) => { for (let k = 0; k < n && p.deck.length; k++) p.resources.push({ card: makeCardInst(p.deck.shift(), false, p.id), exhausted: false, faceUp: false }); };
        field(G.p1, 3); field(G.p2, 3); res(G.p1, 4); res(G.p2, 4);
        // Ausrüstung und Ongoing-Fähigkeiten (Zufall aus Heroes of Azeroth), damit auch die Gegenstands-Reihe zu sehen ist – nur Optik
        const pool = f => Object.values(CARDS).filter(c => c.id <= 361 && f(c)).map(c => c.id);
        const weap = pool(c => c.type === 'Weapon'), arm = pool(c => c.type === 'Armor'), ong = pool(c => c.type === 'Ability' && c.ongoing);
        const rnd = (l, n) => [...l].sort(() => Math.random() - .5).slice(0, n);
        for (const p of [G.p1, G.p2]) {
            const inst = id => Object.assign(makeCardInst(id, false, p.id), { joinedTurn: 0 });
            p.hero.weapons.push(...rnd(weap, 1).map(inst));
            p.hero.armors.push(...rnd(arm, 2).map(inst));
            p.ongoing.push(...rnd(ong, 2).map(inst));
        }
        UI.reset();
        if (typeof pickMatchBackground === 'function') pickMatchBackground();
    }
    OPTS.bt = { prevG, demo, boardOff: document.body.classList.contains('mm-board-off') };
    // Menü wirklich ausblenden (keine Glut/Parallax im Hintergrund); die Partie bleibt über OPTS.bt pausiert (mmGamePaused)
    MM.el.style.display = 'none'; cancelAnimationFrame(MM.raf); MM.raf = 0; mmWatch(false); mmSparksRun(false);
    document.body.classList.remove('mm-board-off');
    render(); layoutBoard(false);
    const v = uiZoom(), [mn, mx] = [UI_ZOOM_MIN, UI_ZOOM_MAX];
    const el = document.createElement('div'); el.id = 'opt-bt';
    el.innerHTML = `<div class="opt-bt-box"><b>${esc(tr('Spielfeld-Größe'))}</b>
        <div class="opt-range"><input type="range" min="${mn}" max="${mx}" step="1" value="${v}" aria-label="${esc(tr('Spielfeld-Größe'))}" style="--p:${((v - mn) / (mx - mn) * 100).toFixed(1)}%"><output>${v} %</output></div>
        <div class="opt-bt-btns"><button type="button" class="opt-btn" data-a="auto">${esc(tr('Automatisch'))}</button><button type="button" class="opt-btn opt-bt-done" data-a="done">${esc(tr('Fertig'))}</button></div></div>`;
    document.body.appendChild(el);
    const r = el.querySelector('input'), out = el.querySelector('output');
    const show = v => { r.value = v; r.style.setProperty('--p', ((v - mn) / (mx - mn) * 100).toFixed(1) + '%'); out.textContent = v + ' %'; };
    r.addEventListener('input', () => { show(+r.value); optApplyZoom(+r.value, false); });
    r.addEventListener('change', () => optApplyZoom(+r.value, true));
    el.addEventListener('click', e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        sfx.play('click');
        if (b.dataset.a === 'done') { optBoardTestEnd(); return; }
        optSet(UI_ZOOM_KEY, null); applyUiZoom(); show(uiZoom()); if (G) { layoutBoard(false); optRerenderImgs(); }
    });
    OPTS.btKey = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); optBoardTestEnd(); } };
    addEventListener('keydown', OPTS.btKey, true);
}
function optBoardTestEnd() {
    const bt = OPTS.bt; if (!bt) return;
    OPTS.bt = null;
    removeEventListener('keydown', OPTS.btKey, true);
    const el = document.getElementById('opt-bt'); if (el) el.remove();
    if (bt.demo) { G = bt.prevG; UI.reset(); }
    document.body.classList.toggle('mm-board-off', bt.boardOff);
    if (G) { render(); layoutBoard(false); }
    MM.el.style.display = 'flex'; mmWatch(true); mmWake(800);
    optRender();
}
// Ganze Optionsseite in box (.mm-opt-body) zeichnen; ohne box: die zuletzt benutzte neu zeichnen
function optRender(box) {
    if (box) { OPTS.el = box; OPTS.hrCard = 0; OPTS.hrPool = null; OPTS.hrFoil = null; }                     // Optionen geöffnet: neue Zufallskarte für die Vorschau
    box = OPTS.el; if (!box) return;
    OPTS.items = optItems().filter(it => !it.show || it.show());
    const tabs = OPT_TABS(), scroll = box.querySelector('.opt-list');
    const keepScroll = scroll && box.dataset.cur === OPTS.tab ? scroll.scrollTop : 0;
    box.dataset.cur = OPTS.tab;
    box.innerHTML = `<div class="opt-tabs" role="tablist">${tabs.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" class="${k === OPTS.tab ? 'on' : ''}" aria-selected="${k === OPTS.tab}">${esc(t)}</button>`).join('')}</div>
        <div class="opt-list">${OPTS.items.map((it, i) => it.tab === OPTS.tab && !it.join ? optRowHTML(it, i) : '').join('')}</div>`;
    box.querySelector('.opt-list').scrollTop = keepScroll;
    if (box.dataset.wired) return;
    box.dataset.wired = '1';
    box.addEventListener('pointermove', optTiltMove);
    box.addEventListener('pointerleave', optTiltLeave);
    box.addEventListener('click', e => {
        const tb = e.target.closest('.opt-tabs [data-tab]');
        if (tb) { if (tb.dataset.tab !== OPTS.tab) { sfx.play('click'); OPTS.tab = tb.dataset.tab; optRender(); } return; }
        const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return;
        const it = OPTS.items[+b.dataset.i]; if (!it) return;
        sfx.play('click');
        if (it.btn || b.dataset.b2) { it.act(b); return; }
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

// ---------------------------------------------------------------- Spielfeld-Größe im Partie-Menü rechts
// Derselbe Regler wie in Optionen → Darstellung, direkt in der Partie: beim Ziehen sofort sichtbar, beim Loslassen endgültig.
// sideZoomSync (main.js, beim Aufklappen): Wert auffrischen, falls er in den Optionen oder automatisch geändert wurde.
function sideZoomSync() {
    const el = document.getElementById('side-zoom'); if (!el) return;
    const mn = UI_ZOOM_MIN, mx = UI_ZOOM_MAX, v = uiZoom(), p = v2 => ((v2 - mn) / (mx - mn) * 100).toFixed(1) + '%';
    if (!el.dataset.wired) {
        el.dataset.wired = '1';
        el.innerHTML = `<div class="side-zoom-l">${esc(tr('Spielfeld-Größe'))}</div><div class="opt-range"><input type="range" min="${mn}" max="${mx}" step="1" aria-label="${esc(tr('Spielfeld-Größe'))}"><output></output></div>`;
        const r = el.querySelector('input'), out = el.querySelector('output');
        r.addEventListener('input', () => { const x = +r.value; r.style.setProperty('--p', p(x)); out.textContent = x + ' %'; optApplyZoom(x, false); });
        r.addEventListener('change', () => optApplyZoom(+r.value, true));
    }
    const r = el.querySelector('input'); r.value = v; r.style.setProperty('--p', p(v)); el.querySelector('output').textContent = v + ' %';
}
