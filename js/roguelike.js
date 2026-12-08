// ============================================================================
// ROGUELIKE-MODUS – eigener Run-Modus über einen zusätzlichen Hauptmenü-Punkt.
// Nutzt die bestehende Engine/UI für Kämpfe, verändert aber kein normales Spiel:
//   * eigener Zustand (run) in localStorage
//   * eigener Kartenpool / eigene Startdecks
//   * Kampf-G ist ein normales G mit zusätzlichem, leichtem G.rl
//   * alle Artefakt-/Aufwertungs-Hooks prüfen s.rl
// ============================================================================
(function () {
    'use strict';
    const R = window.RL = window.RL || {};
    const SAVE_KEY = 'wow_tcg_roguelike_run_v1';
    let run = null;
    let root = null, mainEl = null, battleHud = null;
    let watcher = 0;
    let battleCtx = null;
    let pickerCb = null;

    // ---------------------------------------------------------------- kleine Helfer
    const rnd = n => Math.floor(Math.random() * n);
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const uid = () => 'rd_' + Math.random().toString(36).slice(2, 9);
    const esc = s => (typeof window.esc === 'function' ? window.esc(s) : String(s == null ? '' : s)
        .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    function toast(msg) { try { showToast(tr(msg), false, 2600); } catch (e) { } }   // feste Texte übersetzen; Texte mit Werten kommen schon als tr`…`
    // Englisch: Roguelike-Fenster beim Anzeigen übersetzen (translateDom, i18n.js). Erfasst feste Texte und ganze Datentexte
    // (Artefakte, Aufwertungen, Tränke, Ereignisse, Akte …); Texte mit Werten laufen im Code über tr`…`. Schlüssel: i18n_en.js.
    const RL_SCOPE = '#rl-root, .rl-overlay, #rl-battle-hud';
    function rlTranslateWatch() {
        if (typeof LANG === 'undefined' || LANG === 'de' || typeof translateDom !== 'function' || typeof MutationObserver === 'undefined' || !document.body) return;
        new MutationObserver(list => {
            for (const m of list) for (const n of m.addedNodes) {
                const el = n.nodeType === 1 ? n : n.parentElement;
                if (el && el.closest && el.closest(RL_SCOPE)) translateDom(el);
            }
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.body) rlTranslateWatch(); else document.addEventListener('DOMContentLoaded', rlTranslateWatch);

    const NODE_INFO = {
        fight:    { img: 'Weapons/PVP320_C_01.png',        label: 'Kampf',      hint: 'Ein Gegner mit einem Themen-Deck. Sieg: Gold und eine Karte.' },
        elite:    { img: 'Abilities/Rampage.png',          label: 'Elite',      hint: 'Stärkeres Deck und eine Elite-Eigenschaft. Sieg: Artefakt, Trank und mehr Gold.' },
        event:    { img: 'Miscellaneous/QuestionMark.png', label: 'Ereignis',   hint: 'Eine Begegnung mit einer Entscheidung.' },
        shop:     { img: 'Miscellaneous/Bag_10.png',       label: 'Händler',    hint: 'Karten, Artefakte und Tränke kaufen, Karten entfernen.' },
        campfire: { img: 'Spells/Immolation.png',          label: 'Lagerfeuer', hint: 'Trainieren, eine Karte aufwerten oder entfernen.' },
        boss:     { img: 'Miscellaneous/Bone_Skull_02.png', label: 'Boss',      hint: 'Der Wächter dieses Akts.' }
    };

    // ---------------------------------------------------------------- Run-Speicher
    function saveRun() {
        try {
            if (run) localStorage.setItem(SAVE_KEY, JSON.stringify(run));
            else localStorage.removeItem(SAVE_KEY);
        } catch (e) { }
    }
    function loadSavedRun() {
        try {
            const s = localStorage.getItem(SAVE_KEY); if (!s) return null;
            const r = JSON.parse(s);
            if (!r || !r.deck || !r.map) return null;
            if (r.v === 1) {
                // Migration eines alten Ein-Akt-Runs: Akt 1, neue Karte, alter Fortschritt verfällt.
                r.v = 2; r.act = 1;
                r.clsEn = (CARDS[r.hero] && CARDS[r.hero].class) || 'Warrior';
                r.map = genMap(1); r.row = -1; r.node = null; r.visited = {}; r.pending = null;
            }
            if (!r.act) r.act = 1;
            if (!Array.isArray(r.scen)) r.scen = ['S01'];               // Runs von vor dem Szenariopool spielten S01
            if (!Array.isArray(r.potions)) r.potions = [];
            if (!r.clsEn) r.clsEn = (CARDS[r.hero] && CARDS[r.hero].class) || 'Warrior';
            // Synthetische Aufwertungs-IDs gehen beim Neuladen verloren – neu erzeugen.
            if (r.deck && R.upgraded) {
                for (const e of r.deck) {
                    if (e && e.upgradedFrom && !CARDS[e.id]) {
                        const m = /^RLUP_\d+_(.+)$/.exec(String(e.id));   // Effekt der gespeicherten Aufwertung
                        try { e.id = R.upgraded(e.upgradedFrom, m ? m[1] : null); } catch (err) { }
                    }
                }
            }
            return (r.v === 2) ? r : null;
        } catch (e) { return null; }
    }
    function clearRun() { run = null; saveRun(); }

    // ---------------------------------------------------------------- Karten-DOM
    function cardNode(cardOrId, width) {
        const cd = typeof cardOrId === 'object' ? cardOrId : CARDS[cardOrId];
        if (!cd) return document.createElement('div');
        const inst = { ...cd, uid: 'rlv_' + Math.random().toString(36).slice(2, 9), damage: 0, exhausted: false, b: { atk: cd.atk || 0, hp: cd.hp || 0, def: cd.def || 0, strike: cd.strike || 0 } };
        let n;
        try { n = createCardDOM(inst, false, null, { stats: false }); }   // keine Stat-Plaketten: die sind nur für kleine Karten auf dem Spielfeld
        catch (e) { const d = document.createElement('div'); d.className = 'rl-card-fallback'; d.textContent = cd.name; return d; }
        n.classList.add('rl-card');
        n.style.setProperty('--cw', (width || 150) + 'px');
        return n;
    }
    function cardById(id) { return CARDS[id] || CARDS[1]; }

    // ---------------------------------------------------------------- Overlay-Grundgerüst
    function ensureRoot() {
        if (root) return root;
        root = document.createElement('div');
        root.id = 'rl-root';
        root.className = 'rl-root';
        root.innerHTML = '<div class="rl-vignette"></div><div class="rl-shell"><div id="rl-main" class="rl-main"></div></div>';
        document.body.appendChild(root);
        mainEl = root.querySelector('#rl-main');
        return root;
    }
    function showRoot() { ensureRoot(); root.classList.add('on'); root.style.display = 'block'; }
    function hideRoot() { if (root) { root.classList.remove('on'); root.style.display = 'none'; } }
    function setMain(html) { ensureRoot(); showRoot(); applyBg(); mainEl.innerHTML = html; }
    function on(sel, ev, fn) { const n = mainEl.querySelector(sel); if (n) n.addEventListener(ev, fn); }
    function onAll(sel, ev, fn) { mainEl.querySelectorAll(sel).forEach(n => n.addEventListener(ev, fn)); }

    // ---------------------------------------------------------------- Run-HUD
    const ICON = p => 'WoW Icon Pack/' + encodeURI(p);
    // Hintergrund je Akt (Spielmatten aus backgrounds/), außerhalb eines Runs die Azeroth-Matte
    // Hintergründe je Szenario: R.SCENARIOS[].bg (Karte/Boss) und .battleBg (Kämpfe)
    function applyBg() {
        if (!root) return;
        const f = run ? R.block(run.act, run).bg : 'Heroes of Azeroth.webp';
        root.style.setProperty("--rl-bg", `url("${new URL("backgrounds/" + encodeURIComponent(f), location.href).href}")`);   // absolut: var() löst relative URLs sonst vom CSS-Ordner aus auf
    }
    function potionSlotsHtml(clickable) {
        const pots = (run && run.potions) || [];
        let h = '';
        for (let i = 0; i < R.POTION_SLOTS; i++) {
            const p = R.potById(pots[i]);
            h += p ? `<button class="rl-pot${clickable ? ' use' : ''}" data-pot="${i}" title="${esc(tr(p.name) + ' – ' + tr(p.text) + (clickable ? ' ' + tr('(Klicken zum Benutzen)') : ''))}"><img src="${ICON(p.icon)}" alt=""></button>`
                   : `<span class="rl-pot empty" title="${tr('Leerer Trankplatz')}"></span>`;
        }
        return `<div class="rl-pots">${h}</div>`;
    }
    function hudHtml() {
        if (!run) return '';
        const cls = R.classByKey(run.clsKey);
        const block = R.block(run.act, run);
        const arts = (run.artifacts || []).map(id => R.art(id)).filter(Boolean);
        return `<div class="rl-hud">
            <div class="rl-hud-left">
                <div class="rl-class"><img src="${esc(cls ? cls.icon : '')}" alt=""><div><b>${esc(cls ? cls.name : '')}</b><small>${tr`Akt ${run.act}/${R.actCount(run)}`} · ${esc(tr(block.short))}</small></div></div>
                <div class="rl-stat life" title="${tr('Maximales Leben – vor jedem Kampf ist dein Held voll geheilt')}"><span>❤</span><b>${run.maxHp}</b></div>
                <div class="rl-stat gold" title="Gold"><img src="${ICON('Miscellaneous/Coin_02.png')}" alt=""><b>${run.gold}</b></div>
                ${potionSlotsHtml(false)}
            </div>
            <div class="rl-hud-arts" title="Artefakte">${arts.map(a => `<button class="rl-art-ico rarity-${a.rarity}" data-rl="arts" title="${esc(a.name + ' – ' + tr(a.text))}">${R.artIconHtml(a)}</button>`).join('')}</div>
            <div class="rl-hud-right">
                <button class="rl-btn small" data-rl="deck">Deck <b>${run.deck.length}</b></button>
                <button class="rl-btn small danger" data-rl="menu">Menü</button>
            </div>
        </div>`;
    }
    function wireHud() {
        on('[data-rl="deck"]', 'click', openDeckView);
        onAll('[data-rl="arts"]', 'click', openArtsView);
        on('[data-rl="menu"]', 'click', openRunMenu);
    }

    // ---------------------------------------------------------------- Klassenwahl
    function openClassSelect() {
        ensureRoot(); showRoot(); applyBg();
        const saved = loadSavedRun();
        // Schlicht: Titel und Klassensymbole; ein laufender Run als eine Zeile zum Fortsetzen
        mainEl.innerHTML = `
            <div class="rl-pick-screen">
                <h1 class="rl-pick-title">${tr('Wähle deine Klasse')}</h1>
                ${saved ? `<div class="rl-pick-resume">
                    <span>${esc(tr(saved.cls))} · ${tr`Akt ${saved.act}/${R.actCount(saved)}`}</span>
                    <button class="rl-btn primary" id="rl-resume-btn">${tr('Run fortsetzen')}</button>
                    <button class="rl-btn ghost" id="rl-abandon-btn">${tr('Verwerfen')}</button>
                </div>` : ''}
                <div class="rl-pick-grid">
                    ${R.CLASSES.map(c => `
                        <button class="rl-pick-cls" data-cls="${c.key}" style="--cl:${c.color}">
                            <span class="rl-pick-ring"><img src="${esc(c.icon)}" alt=""></span>
                            <span class="rl-pick-name">${esc(tr(c.name))}</span>
                        </button>`).join('')}
                </div>
                <div class="rl-pick-foot">
                    <button class="rl-btn ghost" id="rl-back-menu">${tr('← Hauptmenü')}</button>
                    <button class="rl-btn ghost" id="rl-open-debug">${tr('Debug-Galerie')}</button>
                </div>
            </div>`;
        on('#rl-back-menu', 'click', () => { hideRoot(); if (typeof openMainMenu === 'function') openMainMenu(); });
        on('#rl-open-debug', 'click', () => { if (R.openDebug) R.openDebug(); });
        if (saved) {
            on('#rl-resume-btn', 'click', () => {
                run = saved; if (run.pending) { delete run.pending; saveRun(); }
                if ((run.row < 0) && run.act > 1) openActIntro(() => run.bossPick ? afterActReward() : openMap());
                else openMap();
            });
            on('#rl-abandon-btn', 'click', () => {
                try { uiConfirm(tr('Run verwerfen?'), tr('Der gespeicherte Run wird gelöscht. Das kann nicht rückgängig gemacht werden.'), tr('Verwerfen'), () => { clearRun(); openClassSelect(); }); }
                catch (e) { clearRun(); openClassSelect(); }
            });
        }
        onAll('.rl-pick-cls', 'click', e => {
            const key = e.currentTarget.dataset.cls;
            const cls = R.classByKey(key);
            const start = () => startRun(key);
            if (saved) {
                try { uiConfirm(tr('Neuen Run starten?'), tr('Der gespeicherte Run wird dabei überschrieben.'), tr('Neuen Run starten'), start); return; }
                catch (e) { }
            }
            start();
        });
    }

    function startRun(key) {
        const cls = R.classByKey(key);
        if (!cls) return;
        // Das Startdeck wird gedraftet (openDraft); danach beginnt der Run mit dem gewählten Helden
        const begin = () => openDraft(key, draft => {
            const hero = CARDS[draft.hero];
            const maxHp = hero.hp || 28;
            run = {
                v: 2, act: 1, scen: R.planScenarios(), clsKey: key, cls: cls.name, clsEn: cls.en, hero: draft.hero, faction: hero.faction,
                deck: draft.deck.map(id => ({ uid: uid(), id })), maxHp, hp: maxHp, gold: 55, artifacts: [], potions: [R.randomPotion()],
                priceMod: 1, map: genMap(1), row: -1, node: null, visited: {}, seenEvents: [],
                battles: 0, elites: 0, boss: false, createdAt: Date.now(), goldEarnedTotal: 0
            };
            saveRun();
            openActIntro(() => openMap());
        });
        if (G && !G.gameOver && !G.rl) {
            try { uiConfirm(tr('Laufende Partie beenden?'), tr('Für den Roguelike-Run wird das aktuelle Spiel gegen die CPU beendet.'), tr('Run starten'), begin); return; }
            catch (e) { }
        }
        begin();
    }

    // ---------------------------------------------------------------- Deck-Draft (wie die Hearthstone-Arena)
    // Held mit 3 passenden Karten → drei Karten mit gemeinsamem Thema → starke Einzelkarte … bis das Deck voll ist (R.DRAFT_STEPS).
    // Darstellung: mittiger Titel, drei gleich breite Spalten, Kartengröße aus dem verfügbaren Platz, Fußleiste mit Fortschritt.
    let draftRender = null;
    window.addEventListener('resize', () => { clearTimeout(draftRender && draftRender.t); if (draftRender) draftRender.t = setTimeout(() => { if (mainEl && mainEl.querySelector('.rl-draft-screen')) draftRender(); }, 150); });
    function draftSizes(kind) {
        const vw = Math.min(window.innerWidth, 1840), vh = window.innerHeight;
        const one = vw < 900;                                                          // schmal: eine Spalte untereinander
        const colW = one ? vw - 32 : (vw - 64 - 2 * 28) / 3;
        const availH = one ? 9999 : vh - 330;                                          // Kopf + Fußleiste + Ränder
        const inner = colW - 48;
        if (kind === 'hero') {
            let small = Math.min((inner - 2 * 14) / 3, 190);
            let big = Math.min(inner * 0.66, 300, (availH - 52 - small * 1.4 - 18) / 1.4);
            if (big < small * 1.25) { small = Math.max(80, (availH - 52 - 18) / 1.4 / 2.25); big = Math.min(inner * 0.66, small * 1.25, 300); }
            return { big: Math.max(120, big), small: Math.max(80, small) };
        }
        if (kind === 'pack' || kind === 'quest') return { small: Math.max(90, Math.min(inner / 2.5, (availH - 90) / 1.4, 270)) };   // gefächert: Karten überlappen um ein Viertel
        return { big: Math.max(150, Math.min(inner - 40, (availH - 20) / 1.4, 330)) };
    }
    function openDraft(key, done) {
        const cls = R.classByKey(key); if (!cls) return;
        const draft = R.draftNew(key);
        const TITLE = { hero: 'Wähle deinen Helden', pack: 'Wähle drei Karten', quest: 'Wähle drei Quests', rare: 'Wähle eine Karte' };
        const render = draftRender = () => {
            ensureRoot(); showRoot(); applyBg();
            const kind = R.DRAFT_STEPS[draft.step];
            const n = draft.deck.length;
            const sz = draftSizes(kind);
            // Kostenkurve des bisherigen Decks (0 … 6+)
            const curve = [0, 0, 0, 0, 0, 0, 0]; draft.deck.forEach(id => { curve[Math.min(6, (CARDS[id] && CARDS[id].cost) || 0)]++; });
            const cmax = Math.max(3, ...curve);
            const pips = R.DRAFT_STEPS.map((s, i) => `<i class="${i < draft.step ? 'done' : i === draft.step ? 'now' : ''}${s === 'rare' || s === 'quest' ? ' ' + s : ''}"></i>`).join('');
            mainEl.innerHTML = `
                <div class="rl-draft-screen ${kind}" style="--cl:${cls.color}">
                    <header class="rl-draft-head">
                        <img class="rl-draft-cls" src="${esc(cls.icon)}" alt="">
                        <h1>${tr(TITLE[kind])}</h1>
                        <div class="rl-draft-pips">${pips}</div>
                    </header>
                    <div class="rl-draft-options" id="rl-draft-options"></div>
                    <footer class="rl-draft-foot">
                        <button class="rl-btn ghost" id="rl-draft-back">${tr('← Klassenwahl')}</button>
                        <div class="rl-draft-status">
                            <div class="rl-draft-curve">${curve.map((c, i) => `<span><i style="height:${Math.round(100 * c / cmax)}%"></i><b>${i === 6 ? '6+' : i}</b></span>`).join('')}</div>
                            <div class="rl-draft-count"><b>${n}</b> / ${R.DRAFT_SIZE}</div>
                        </div>
                        <button class="rl-btn ghost" id="rl-draft-deck" ${n ? '' : 'disabled'}>${tr('Deck ansehen')}</button>
                    </footer>
                </div>`;
            const wrap = mainEl.querySelector('#rl-draft-options');
            draft.offers.forEach((o, i) => {
                const b = document.createElement('button');
                b.className = 'rl-draft-opt ' + o.kind;
                const theme = o.kind === 'pack' ? R.draftThemeById(o.theme) : null;
                const h = o.kind === 'hero' ? CARDS[o.hero] : null;
                const label = h ? h.talent : theme ? tr(theme.name) : '';
                b.innerHTML = `${label ? `<div class="rl-draft-label">${esc(label)}</div>` : ''}<div class="rl-draft-cards"></div>`;
                const cardsEl = b.querySelector('.rl-draft-cards');
                if (h) {
                    const top = document.createElement('div'); top.className = 'rl-draft-herorow';
                    top.appendChild(cardNode(h.id, sz.big));
                    const row = document.createElement('div'); row.className = 'rl-draft-row';
                    o.cards.forEach(id => row.appendChild(cardNode(id, sz.small)));
                    cardsEl.append(top, row);
                } else {
                    const row = document.createElement('div'); row.className = 'rl-draft-row';
                    o.cards.forEach(id => row.appendChild(cardNode(id, o.kind === 'rare' ? sz.big : sz.small)));
                    cardsEl.appendChild(row);
                }
                b.onclick = () => { if (R.draftChoose(draft, i)) { draftRender = null; done(draft); } else render(); };
                wrap.appendChild(b);
            });
            on('#rl-draft-deck', 'click', () => { if (n && R.showCardList) R.showCardList(tr('Dein Deck'), draft.deck, null); });
            on('#rl-draft-back', 'click', () => {
                try { uiConfirm(tr('Draft abbrechen?'), tr('Das bisher gewählte Deck geht verloren.'), tr('Abbrechen'), () => { draftRender = null; openClassSelect(); }); }
                catch (e) { draftRender = null; openClassSelect(); }
            });
        };
        render();
    }

    // ---------------------------------------------------------------- Karte
    function genMap(act) {
        act = act || 1;
        // Kurze Akte: WoW-TCG-Duelle dauern länger als StS-Kämpfe. Pro Akt 2–4 Kämpfe (Start, ggf. Kampf/Elite, Boss),
        // dazwischen Ereignisse, Shop und Lagerfeuer. Ein ganzer Run hat damit etwa 10–15 Duelle.
        const ROWS = 6, rows = [];
        const counts = [3, 4, 3, 4, 3, 1];                                                  // eine Stufe breiter als vorher (2, 3, 2, 3, 2, 1) – Nutzerwunsch
        // Typen je Zeile (Nutzer 06.12.2026), alle Typen einer Zeile gleich wahrscheinlich:
        // Zeile 1 Kampf; Zeile 2–3 Lagerfeuer/Ereignis/Kampf; Zeile 4 Elite/Kampf/Shop/Lagerfeuer/Ereignis; Zeile 5 zufällig; Zeile 6 Boss.
        const typeFor = r => {
            if (r === ROWS - 1) return 'boss';
            if (r === ROWS - 2) { const y = Math.random(); return y < 0.35 ? 'fight' : y < 0.5 ? 'elite' : y < 0.75 ? 'event' : y < 0.85 ? 'shop' : 'campfire'; }   // Reihe 5: zufällig (Nutzerwunsch)
            if (r === 0) return 'fight';
            if (r === 1 || r === 2) return R.pick(['campfire', 'event', 'fight']);
            return R.pick(['elite', 'fight', 'shop', 'campfire', 'event']);                  // Zeile 4
        };
        for (let r = 0; r < ROWS; r++) {
            const n = counts[r], nodes = [];
            for (let i = 0; i < n; i++) nodes.push({ id: 'a' + act + 'n' + r + '_' + i, row: r, col: i, type: typeFor(r), next: [] });
            rows.push(nodes);
        }
        // Kanten
        for (let r = 0; r < ROWS - 1; r++) {
            const a = rows[r], b = rows[r + 1];
            const used = new Set();
            a.forEach((n, i) => {
                const t = a.length === 1 ? Math.floor((b.length - 1) / 2) : Math.round(i / (a.length - 1) * (b.length - 1));
                const add = j => { j = clamp(j, 0, b.length - 1); if (!n.next.includes(b[j].id)) n.next.push(b[j].id); used.add(j); };
                add(t);
                if (Math.random() < 0.42) add(t + (Math.random() < 0.5 ? -1 : 1));
            });
            b.forEach((n, j) => {
                if (used.has(j)) return;
                let best = 0, bd = 999;
                a.forEach((_, i) => { const d = Math.abs((a.length === 1 ? 0.5 : i / (a.length - 1)) - (b.length === 1 ? 0.5 : j / (b.length - 1))); if (d < bd) { bd = d; best = i; } });
                if (!a[best].next.includes(n.id)) a[best].next.push(n.id);
            });
        }
        // Je Karte genau 1 Lagerfeuer und 1 Shop, mindestens 1 Elite (Nutzer 06.12.2026). Überzählige Shops/Lagerfeuer werden zu Ereignissen;
        // fehlt ein Typ, kommt er auf einen zufälligen Knoten einer Zeile, in der er vorkommen darf (Elite/Shop: Zeile 4–5, Lagerfeuer: Zeile 2–5).
        const all = () => rows.flat(), cnt = t => all().filter(n => n.type === t).length;
        for (const t of ['shop', 'campfire']) R.shuffle(all().filter(n => n.type === t)).slice(1).forEach(n => { n.type = 'event'; });
        const place = (type, fromRow) => {
            if (cnt(type)) return;
            const safe = n => !['elite', 'shop', 'campfire'].includes(n.type) || cnt(n.type) > 1;                // nie die einzige Elite/den einzigen Shop/das einzige Lagerfeuer überschreiben
            const pool = R.shuffle(rows.slice(fromRow, ROWS - 1).flat().filter(safe));                           // Ort zufällig unter den passenden Reihen
            (pool.length ? pool[0] : R.pick(rows[fromRow])).type = type;
        };
        place('elite', 3); place('shop', 3); place('campfire', 1);
        return rows;
    }
    R.genMap = genMap;                                                                      // für Tests
    function findNode(id) {
        if (!run || !run.map) return null;
        for (const row of run.map) for (const n of row) if (n.id === id) return n;
        return null;
    }
    function availableIds() {
        if (!run) return new Set();
        if (!run.node) return new Set((run.map[0] || []).map(n => n.id));
        const cur = findNode(run.node);
        return new Set(cur ? cur.next : []);
    }

    // ---------------------------------------------------------------- Karte zeichnen
    function cardImg(id) {
        try { return (typeof imageCandidatesAll === 'function' && imageCandidatesAll(id, 'ea', 'norm')[0]) || ''; } catch (e) { return ''; }
    }
    function openMap() {
        if (!run) return;
        ensureRoot(); showRoot();
        const avail = availableIds();
        const rows = run.map, ROWS = rows.length;
        const block = R.block(run.act, run);
        const boss = block.boss;
        const bossImg = cardImg(boss.hero);
        // Position in Prozent der Kartenfläche: Start unten, Boss oben
        const pos = (n) => {
            const row = rows[n.row] || [n];
            const x = (row.length === 1) ? 50 : 14 + (n.col / (row.length - 1)) * 72;
            const y = 92 - (n.row / Math.max(1, ROWS - 1)) * 82;
            return { x, y };
        };
        const edges = [];
        for (const row of rows) for (const n of row) for (const nx of n.next) {
            const t = findNode(nx); if (!t) continue;
            const a = pos(n), b = pos(t);
            const cls = (run.visited[n.id] && run.visited[nx] ? ' done' : '') + (avail.has(nx) && (run.node === n.id || (!run.node && n.row === 0)) ? ' next' : '');
            edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="rl-edge${cls}"/>`);
        }
        const nodeHtml = rows.flat().map(n => {
            const p = pos(n), info = NODE_INFO[n.type] || NODE_INFO.fight;
            const isCur = run.node === n.id, isNext = avail.has(n.id), done = !!run.visited[n.id] && !isCur;
            const st = (isCur ? ' current' : '') + (isNext ? ' next' : '') + (done ? ' done' : '') + (!isCur && !isNext && !done ? ' locked' : '');
            const label = n.type === 'boss' ? tr(boss.name.split(',')[0]) : tr(info.label);
            const img = n.type === 'boss' && bossImg ? `<img class="rl-node-card" src="${bossImg}" alt="">` : `<img src="${ICON(info.img)}" alt="">`;
            return `<div class="rl-node-wrap${st}" style="left:${p.x}%;top:${p.y}%">
                <button class="rl-node ${n.type}${st}" data-node="${n.id}" title="${esc(tr(info.label) + ' – ' + tr(info.hint))}">${img}</button>
                <span class="rl-node-label">${esc(label)}</span>
            </div>`;
        }).join('');
        const legend = ['fight', 'elite', 'event', 'shop', 'campfire'].map(k => `<div class="rl-legend-item" title="${esc(NODE_INFO[k].hint)}"><img src="${ICON(NODE_INFO[k].img)}" alt=""><span>${esc(NODE_INFO[k].label)}</span></div>`).join('');
        setMain(`
            <div class="rl-map-screen">
                ${hudHtml()}
                <div class="rl-map-body">
                    <aside class="rl-map-side">
                        <div class="rl-kicker">${tr`Akt ${run.act} von ${R.actCount(run)}`}</div>
                        <h2 class="rl-map-title">${esc(block.name)}</h2>
                        <p class="rl-map-blurb">${esc(block.blurb)}</p>
                        <div class="rl-boss-preview">
                            ${bossImg ? `<img src="${bossImg}" alt="">` : ''}
                            <div><small>Wächter des Akts</small><b>${esc(boss.name)}</b><i>„${esc(tr(boss.quote || ''))}"</i></div>
                        </div>
                        <div class="rl-legend">${legend}</div>
                    </aside>
                    <div class="rl-map-board">
                        <div class="rl-map">
                            <svg class="rl-map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
                            ${nodeHtml}
                        </div>
                    </div>
                </div>
            </div>`);
        wireHud();
        onAll('.rl-node', 'click', e => {
            const n = findNode(e.currentTarget.dataset.node);
            if (!n) return;
            if (run.node === n.id) { toast('Du stehst bereits hier.'); return; }
            if (!availableIds().has(n.id)) { toast('Dieser Weg ist nicht erreichbar.'); return; }
            enterNode(n);
        });
    }

    function enterNode(n) {
        if (!run) return;
        if (n.type === 'fight' || n.type === 'elite' || n.type === 'boss') {
            run.pending = { node: n.id, kind: n.type };
            saveRun();
            startBattle(n, false);
            return;
        }
        run.node = n.id; run.row = n.row; run.visited[n.id] = true;
        saveRun();
        if (n.type === 'event') openEvent(n);
        else if (n.type === 'shop') openShop(n);
        else if (n.type === 'campfire') openCampfire(n);
        else finishNode(n);
    }
    function finishNode(n) {
        if (!run) return;
        run.node = n.id; run.row = n.row; run.visited[n.id] = true;
        run.pending = null;
        saveRun();
        openMap();
    }

    // ---------------------------------------------------------------- Kampf
    function addStartRes(p, n) {
        for (let i = 0; i < n; i++) {
            if (!p.deck.length) break;
            const id = p.deck.pop();
            p.resources.push({ card: makeCardInst(id, false, p.id), faceUp: false, exhausted: false });
        }
    }
    function startBattle(node, fromEvent) {
        const enemy = R.enemyFor(run, node.type === 'boss' ? 'boss' : node.type);
        battleCtx = { node, enemy, fromEvent: !!fromEvent, finished: false };
        hideRoot();
        // Spielfeld-Hintergrund passend zum Akt (Boss: das Motiv des Akts)
        if (typeof pickMatchBackgroundFrom === 'function') pickMatchBackgroundFrom(enemy.isBoss ? [R.block(run.act, run).bg] : R.block(run.act, run).battleBg);
        if (typeof hideGameOver === 'function') hideGameOver();
        if (typeof tutStop === 'function') tutStop();
        if (typeof netLeaveGame === 'function') netLeaveGame();
        try { UNDO.stack = []; } catch (e) { }
        const pDeck = run.deck.map(e => e.id).filter(id => CARDS[id]);
        // Wachsende Kurve im Akt (Nutzer 06.12.2026): Boss = Zeile 6; ab Akt 2 zusätzlich Leben, 2 Start-Ressourcen, aufgewertete Gegnerkarten
        const late = (run.act || 1) >= 2;
        const stepSc = R.stepScale(enemy.isBoss ? R.BOSS_ROW : node.row, run.act || 1);
        const foeDeck = R.upgradeFoeDeck(enemy.deck, stepSc.ups);
        G = newGameState(run.hero, pDeck, enemy.hero, foeDeck);
        G.real = true; G.humans = [1];
        // Eigenschaften ab Akt 2: normale Gegner ihre eigene ab Position 1, Elites/Boss eine zweite
        const trait1 = enemy.trait || (late ? enemy.posTrait : null) || null, trait2 = late ? (enemy.trait2 || null) : null;
        G.rl = {
            arts: (run.artifacts || []).slice(), f: {}, kind: node.type, pid: 1,
            boss: !!enemy.isBoss, act: run.act || 1, scen: R.scenId(run), goldEarned: 0, played: 0,
            souls: run.souls || 0, cardAtk: { ...(run.cardAtk || {}) }, ctr: { ...(run.ctr || {}) }, elite: trait1, elite2: trait2,
            foeOwn: [...new Set(enemy.deck)]                  // Sammlung des Gegners = seine Deckliste ("from your collection", engine.js collectionOf)
        };
        enemy.traits = [trait1, trait2].filter(Boolean);
        UI.reset(); UI.handOrder = null;
        UI.overFor = G;                                         // Standard-Siegbildschirm unterdrücken
        // Lebensstand aus dem Run übernehmen
        run.hp = run.maxHp;                                     // Jeder Kampf ist fair: volles Leben (kein Lebensverlust zwischen den Kämpfen)
        G.p1.hero.b.hp = run.maxHp; G.p1.hero.hp = run.maxHp;
        G.p1.hero.damage = 0;
        // Gegner
        enemy.hp = Math.round(enemy.hp * stepSc.hp);
        G.p2.hero.b.hp = enemy.hp; G.p2.hero.hp = enemy.hp;
        addStartRes(G.p2, stepSc.res);
        G.p2.rlAnyCard = true;                                  // feste Gegnerdecks dürfen Karten anderer Fraktionen/Klassen spielen (engine.js cardMatchesPlayer)
        G.p2.hero.name = / \(Elite\)$/.test(enemy.name) ? tr(enemy.name.replace(/ \(Elite\)$/, '')) + ' (Elite)' : tr(enemy.name);
        // Boss: im Spiel die ID des Originalhelden, damit seine Kartenregeln greifen (z. B. Lich King: "Allies you control are Scourge")
        if (enemy.isBoss) { const bh = R.block(run.act, run).boss.hero; if (CARDS[bh]) G.p2.hero.id = bh; }
        // Originalgetreu: Beide Spieler beginnen ohne Ressourcen und legen pro Zug eine.
        // Dadurch sind Quests/Locations echte Ressourcen-Karten im Deck.
        // Starthände
        const preHand = R.compassOpening ? R.compassOpening(G, run) : 0;   // Cartographer's Compass: Location startet auf der Hand, dann 6 ziehen
        drawCards(G, G.p1, 7 - preHand);
        drawCards(G, G.p2, 7);
        G.activePlayer = 1; G.turn = 1; G.lastTurnOf = { 1: 1, 2: 0 };
        G.placedResource = false; G.resPlaced = 0; G.phase = 'main';
        if (R.battleStart) { try { R.battleStart(G); } catch (e) { } }
        refreshDisplay(G);
        if (typeof resetBanter === 'function') resetBanter();
        try { render(); } catch (e) { }
        showBattleHud(enemy);
        watcher = setInterval(checkBattleEnd, 450);
        // Kartenbilder vorladen (main.js), dann Mulligan
        if (typeof whenImagesReady === 'function') whenImagesReady(G, battleMulligan); else battleMulligan();
    }
    function battleMulligan() {
        // Mulligan (nutzt das vorhandene Fenster); Boss-Artefakt "Hoard of the Black Dragonflight": kein Mulligan
        // Nach dem Mulligan: Artefakte "nach dem Mulligan" (Cartographer's Compass, Tome of the Kirin Tor)
        const afterMull = () => { if (!G || !G.rl || !R.afterMulligan) return; try { R.afterMulligan(G); process(G); } catch (e) { } try { render(); } catch (e) { } };
        if (R.noMulligan && R.noMulligan(run)) { afterMull(); if (typeof showTurnBanner === 'function') showTurnBanner(tr('Dein Zug!')); return; }
        try {
            openHsMulligan(() => {
                if (!G || !G.rl) return;
                afterMull();
                if (typeof showTurnBanner === 'function') showTurnBanner(tr('Dein Zug!'));
                try { render(); } catch (e) { }
            });
        } catch (e) {
            afterMull();
            if (typeof showTurnBanner === 'function') showTurnBanner(tr('Dein Zug!'));
        }
    }
    // Kampf-HUD: nur Gold, Tränke (zum Benutzen) und Aufgeben. Alles andere zeigt das Spielfeld selbst.
    function showBattleHud(enemy) {
        hideBattleHud();
        battleHud = document.createElement('div');
        battleHud.id = 'rl-battle-hud';
        battleHud.className = 'rl-battle-hud';
        document.body.appendChild(battleHud);
        renderBattleHud();
        // Vor dem Kampf: Deck-Idee des Gegners (und Elite-Eigenschaft) einmal ansagen
        if (enemy) {
            // alle Eigenschaften des Gegners (ab Akt 2 auch normale Gegner und eine zweite bei Elite/Boss)
            const label = enemy.isBoss ? 'Boss' : enemy.kind === 'elite' ? 'Elite' : tr('Eigenschaft');
            const trs = (enemy.traits || (enemy.trait ? [enemy.trait] : [])).map(id => R.ELITE_TRAITS.find(t => t.id === id)).filter(Boolean);
            const msg = (enemy.deckName ? tr`Gegner: ${tr(enemy.deckName) + (enemy.title ? ' (' + enemy.title + ')' : '')}.` + ' ' + tr(enemy.deckIdea || '') : tr`Gegner: ${tr(enemy.name)}.`) + trs.map(t => ` ${label} – ${tr(t.name)}: ${tr(t.text)}`).join('');
            try { showToast(msg, false, 9000); } catch (e) { }
        }
    }
    function renderBattleHud() {
        if (!battleHud || !run) return;
        const gold = run.gold + ((G && G.rl && G.rl.goldEarned) || 0);
        const pv = (G && R.preventOf) ? R.preventOf(G) : 0;
        battleHud.innerHTML = `<div class="rl-bh-main">
            <span class="rl-bh-gold" title="Gold"><img src="${ICON('Miscellaneous/Coin_02.png')}" alt=""><b>${gold}</b></span>
            ${potionSlotsHtml(true)}
            ${battleArtsHtml()}
            ${pv > 0 ? `<span class="rl-bh-prevent" title="${tr`Dein Held verhindert in diesem Zug noch ${pv} Schaden.`}">🛡 ${pv}</span>` : ''}
            ${battleCtx && battleCtx.enemy ? `<button class="rl-bh-foe" id="rl-bh-foe" title="${tr('Gegner und Sonderfähigkeiten')}">👁${foeTraits(battleCtx.enemy).length ? `<b>${foeTraits(battleCtx.enemy).length}</b>` : ''}</button>` : ''}
            ${R.canSurrender(run, battleCtx && battleCtx.enemy) ? `<button class="rl-bh-flag" id="rl-bh-concede" title="${tr('Kampf aufgeben')}">🏳</button>` : ''}
        </div>`;
        battleHud.querySelectorAll('.rl-pot.use').forEach(b => b.onclick = () => usePotionAt(+b.dataset.pot));
        battleHud.querySelectorAll('[data-rl="arts"]').forEach(b => b.onclick = openArtsView);
        battleHud.querySelectorAll('.rl-bh-artuse').forEach(b => b.onclick = () => useArtifactNow(b.dataset.art));
        const fb = battleHud.querySelector('#rl-bh-foe'); if (fb) fb.onclick = () => openFoeView(battleCtx && battleCtx.enemy);
        const c = battleHud.querySelector('#rl-bh-concede');
        if (c) c.onclick = () => {
            if (!R.canSurrender(run, battleCtx && battleCtx.enemy)) return;
            // Bestätigung mit den Folgen (Nutzerwunsch: nie versehentlich aufgeben)
            const lose = R.surrenderCost(run.maxHp), left = R.SURRENDER_MAX - (run.surrenders || 0) - 1;
            uiConfirm(tr('Kampf aufgeben?'),
                tr`Du kehrst zur Karte zurück, zu dem Ort, von dem du gekommen bist, und verlierst ${lose} maximale Leben (${run.maxHp} → ${Math.max(1, run.maxHp - lose)}). Danach kannst du noch ${left} von ${R.SURRENDER_MAX} Mal aufgeben.`,
                tr('Aufgeben'), () => {
                    if (G && !G.gameOver && battleCtx && !battleCtx.finished) { battleCtx.surrendered = true; G.gameOver = true; G.winner = 2; try { render(); } catch (e) { } }
                });
        };
        battleHud.dataset.sig = gold + '|' + pv + '|' + (run.potions || []).join(',') + '|' + battleArtSig();
    }
    // Gegner-Übersicht im Kampf (Nutzerwunsch 07.12.2026): Name, Deck-Idee und alle aktiven Sonderfähigkeiten in Ruhe nachlesen
    function foeTraits(enemy) { return ((enemy && (enemy.traits || (enemy.trait ? [enemy.trait] : []))) || []).map(id => R.ELITE_TRAITS.find(t => t.id === id)).filter(Boolean); }
    function openFoeView(enemy) {
        if (!enemy) return;
        const label = enemy.isBoss ? 'Boss' : enemy.kind === 'elite' ? 'Elite' : tr('Gegner');
        const trs = foeTraits(enemy);
        const name = / \(Elite\)$/.test(enemy.name || '') ? tr(enemy.name.replace(/ \(Elite\)$/, '')) : tr(enemy.name || '');
        const overlay = document.createElement('div');
        overlay.className = 'rl-overlay';
        overlay.innerHTML = `<div class="rl-overlay-box">
            <div class="rl-overlay-head"><h2>${esc(name)} <small>${esc(label)}${enemy.title ? ' · ' + esc(enemy.title) : ''}</small></h2><button class="rl-btn small danger" data-close>×</button></div>
            ${enemy.deckIdea ? `<p class="rl-foe-idea">${esc(tr(enemy.deckIdea))}</p>` : ''}
            <h3 class="rl-foe-head">${tr('Sonderfähigkeiten')} <small>${trs.length}</small></h3>
            ${trs.length ? `<div class="rl-foe-traits">${trs.map(t => `<div class="rl-foe-trait"><b>${esc(tr(t.name))}</b><p>${esc(tr(t.text))}</p></div>`).join('')}</div>`
                : `<p class="rl-foe-none">${tr('Dieser Gegner hat keine aktive Sonderfähigkeit.')}</p>`}
        </div>`;
        document.body.appendChild(overlay);
        overlay.querySelector('[data-close]').onclick = () => overlay.remove();
        overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    }
    // Artefakte in der Kampfleiste: Symbole (Klick: Übersicht) und "Einsetzen" für aktivierbare Artefakte (nur in deinem Zug)
    function battleArtSig() { return (run.artifacts || []).map(id => id + (G && R.artUsable && R.artUsable(G, id) ? '+' : '')).join(','); }
    function battleArtsHtml() {
        const arts = (run.artifacts || []).map(id => R.art(id)).filter(Boolean);
        if (!arts.length) return '';
        const icons = arts.map(a => `<button class="rl-art-ico rarity-${a.rarity}" data-rl="arts" title="${esc(a.name + ' – ' + tr(a.text))}">${R.artIconHtml(a)}</button>`).join('');
        const uses = arts.filter(a => a.use).map(a => {
            const ok = G && R.artUsable(G, a.id);
            return `<button class="rl-btn small rl-bh-artuse" data-art="${a.id}" ${ok ? '' : 'disabled'} title="${esc(a.name + ' – ' + tr(a.text))}">${esc(a.name)}: ${tr(a.use.label)}</button>`;
        }).join('');
        return `<span class="rl-hud-arts" title="${tr('Artefakte')}">${icons}</span>${uses}`;
    }
    function useArtifactNow(id) {
        const a = R.art(id); if (!a || !G || !G.rl) return;
        if (!R.canUsePotion(G)) return toast(tr('Dieses Artefakt kannst du nur in deinem Zug einsetzen, wenn nichts auf der Kette liegt.'));
        if (!R.useArtifact(G, id)) return toast(tr`${a.name} hätte jetzt keine Wirkung.`);
        try { process(G); } catch (e) { }
        try { render(); } catch (e) { }
        try { if (typeof playEventAnimations === 'function') playEventAnimations(); } catch (e) { }
        renderBattleHud();
    }
    function usePotionAt(i) {
        const id = (run.potions || [])[i]; const p = R.potById(id);
        if (!p || !G || !G.rl) return;
        if (!R.canUsePotion(G)) return toast('Tränke kannst du nur in deinem Zug benutzen, wenn nichts auf der Kette liegt.');
        if (!R.usePotion(G, id)) return toast(tr`${tr(p.name)} hätte jetzt keine Wirkung.`);
        run.potions.splice(i, 1); saveRun();
        try { process(G); } catch (e) { }
        try { render(); } catch (e) { }
        try { if (typeof playEventAnimations === 'function') playEventAnimations(); } catch (e) { }
        renderBattleHud();
    }
    function hideBattleHud() { if (battleHud && battleHud.parentNode) battleHud.parentNode.removeChild(battleHud); battleHud = null; }
    function checkBattleEnd() {
        if (!G || !G.rl || !battleCtx || battleCtx.finished) return;
        if (!G.gameOver) {
            // Warnung: nur noch wenige Karten im eigenen Deck (einmal je Kampf) – aus dem leeren Deck ziehen heißt verlieren (CR 410.6b)
            const left = G.p1.deck.length;
            if (!battleCtx.deckWarned && left <= R.DECK_WARN && left > 0) {
                battleCtx.deckWarned = true;
                try { showToast(tr`⚠ Nur noch ${left} Karten in deinem Deck! Musst du aus dem leeren Deck ziehen, verlierst du.`, false, 7000); } catch (e) { }
            }
            if (battleHud) {
                const sig = (run.gold + (G.rl.goldEarned || 0)) + '|' + (R.preventOf ? R.preventOf(G) : 0) + '|' + (run.potions || []).join(',') + '|' + battleArtSig();
                if (battleHud.dataset.sig !== sig) renderBattleHud();
            }
            return;
        }
        battleCtx.finished = true;
        clearInterval(watcher); watcher = 0;
        const ctx = battleCtx;
        const won = G.winner === 1;
        const hpLeft = Math.max(0, hpOf(G, G.p1.hero) - (G.p1.hero.damage || 0));
        const goldEarned = (G.rl.goldEarned || 0);
        // Werte, die den Kampf überdauern (Soulwell, Aufwertung "Blutdurst", Tome of Valor)
        ctx.rl = { souls: G.rl.souls || 0, cardAtk: G.rl.cardAtk || {}, ctr: G.rl.ctr || {}, master: G.rl.master || {}, plays: G.rl.plays || 0, activePl: G.activePlayer };
        setTimeout(() => finishBattle(won, hpLeft, goldEarned, ctx), 700);
    }
    function finishBattle(won, hpLeft, goldEarned, ctx) {
        hideBattleHud();
        G = null;                                                // Timer/CPU stoppen
        if (!run) return;
        if (!won && ctx.surrendered) {
            // Aufgeben: kein Fortschritt (Knoten bleibt offen, Position unverändert), keine Belohnung, -20 % maximale Leben (aufgerundet)
            run.maxHp = Math.max(1, run.maxHp - R.surrenderCost(run.maxHp)); run.hp = run.maxHp;
            run.surrenders = (run.surrenders || 0) + 1;
            run.pending = null;
            saveRun();
            openMap();
            try { toast(tr`Kampf aufgegeben: maximale Leben jetzt ${run.maxHp}.`); } catch (e) { }
            return;
        }
        if (!won) {
            run.battles++;
            openDefeat();
            return;
        }
        run.hp = run.maxHp;
        const enemy = ctx.enemy;
        const gold = (enemy.gold || 15) + goldEarned;
        run.gold += gold;
        run.battles++;
        if (ctx.node.type === 'elite') run.elites++;
        // Artefakt "Momentum"
        if (ctx.rl) {
            run.cardAtk = ctx.rl.cardAtk; run.souls = ctx.rl.souls; run.ctr = ctx.rl.ctr;
            // Aufwertung "Meisterstück": jede Karte, die in diesem Kampf im Spiel war, wächst um +1 ATK (höchstens +6)
            for (const k of Object.keys(ctx.rl.master || {})) run.cardAtk[k] = Math.min(6, (run.cardAtk[k] || 0) + 1);
        }
        for (const id of (run.artifacts || [])) { const a = R.art(id); if (a && a.runWin) { try { a.runWin(run, ctx.rl || null); } catch (e) { } } }
        run.node = ctx.node.id; run.row = ctx.node.row; run.visited[ctx.node.id] = true;
        run.pending = null;
        saveRun();
        if (ctx.node.type === 'boss') {
            if (run.act >= R.actCount(run)) {
                run.boss = true; saveRun();
                openVictory();
            } else {
                advanceAct();
            }
            return;
        }
        // Trank als Beute: Elites immer, normale Kämpfe mit 40 %
        let potion = null;
        if (ctx.node.type === 'elite' || Math.random() < 0.4) { potion = R.randomPotion(); if ((run.potions || []).length < R.POTION_SLOTS) { run.potions.push(potion); saveRun(); } else potion = null; }
        // Feste Seltenheitsverteilung je Kampfart; Elite: mindestens 1 Rare. Collector's Eye: Extra-Karte mind. Uncommon
        const isElite = ctx.node.type === 'elite';
        const cards = R.rewardCards(run, R.REWARD_OFFER, { dist: R.REWARD_DIST[isElite ? 'elite' : 'normal'], minRare: isElite, extra: { n: R.rewardExtraOf(run), rarities: R.EXTRA_RARITIES } });
        // Artefakte: Elites immer; nach dem ersten Sieg des Runs eine Wahl aus drei (darunter das Klassen-Artefakt)
        const first = !run.firstArt && ctx.node.type !== 'elite';
        if (!run.firstArt) { run.firstArt = true; saveRun(); }
        const arts = ctx.node.type === 'elite' ? R.availableArtifacts(run, 3) : first ? R.firstArtifacts(run) : null;
        openReward({ node: ctx.node, cards, gold, arts, first, elite: ctx.node.type === 'elite', potion });
    }

    // ---------------------------------------------------------------- Aktwechsel
    // Abschlusstext eines Akts (Story): erscheint nach dem Sieg über den Boss, vor der Einleitung des nächsten Akts
    function openActOutro(b, cb) {
        ensureRoot(); showRoot();
        setMain(`
            <div class="rl-act-screen">
                <div class="rl-act-head">
                    <div class="rl-kicker">${esc(tr('Abschluss und Übergang'))}</div>
                    <h1>${esc(tr(b.blurb || b.name))}</h1>
                </div>
                <div class="rl-panel wide rl-act-panel">
                    <p class="rl-lead">${esc(tr(b.outro))}</p>
                    <div class="rl-panel-actions">
                        <button class="rl-btn primary" id="rl-act-go">${esc(tr('Weiter →'))}</button>
                    </div>
                </div>
            </div>`);
        on('#rl-act-go', 'click', () => { cb && cb(); });
    }
    function advanceAct() {
        if (!run) return;
        const prevBlock = R.block(run.act || 1, run);
        run.act = Math.min(R.actCount(run), (run.act || 1) + 1);
        run.row = -1; run.node = null; run.visited = {}; run.pending = null;
        run.map = genMap(run.act);
        // Kein Extraleben und keine Heilung beim Aktwechsel (Nutzer 06.12.2026; geheilt wird ohnehin vor jedem Kampf)
        if (R.bossArtifacts) run.bossPick = R.bossArtifacts(run);
        saveRun();
        const intro = () => openActIntro(() => openActReward());
        if (prevBlock.outro) openActOutro(prevBlock, intro); else intro();
    }
    function openActIntro(cb, healed) {
        if (!run) return;
        ensureRoot(); showRoot();
        const b = R.block(run.act, run);
        const boss = b.boss;
        setMain(`
            <div class="rl-act-screen">
                <div class="rl-act-head">
                    <div class="rl-kicker">${tr`Akt ${run.act} von ${R.actCount(run)}`}</div>
                    <h1>${esc(b.name)}</h1>
                </div>
                <div class="rl-panel wide rl-act-panel">
                    <p class="rl-lead">${esc(tr(b.story))}</p>
                    <div class="rl-act-boss">
                        <div class="rl-act-boss-icon">👑</div>
                        <div><small>Boss dieses Akts</small><b>${esc(boss.name)}</b><p>„${esc(tr(boss.quote || ''))}"</p></div>
                    </div>
                    ${healed ? `<div class="rl-act-heal">Der Übergang stärkt dich: <b>${tr`+${healed} maximales Leben`}</b>.</div>` : ''}
                    <div class="rl-act-rules">
                        <span>Dein Deck bleibt erhalten.</span>
                    </div>
                    <div class="rl-panel-actions">
                        <button class="rl-btn primary" id="rl-act-go">Weiter →</button>
                    </div>
                </div>
            </div>`);
        wireHud();
        on('#rl-act-go', 'click', () => { cb && cb(); });
    }
    function openActReward() {
        if (!run) return;
        ensureRoot(); showRoot();
        // Boss-Beute (Nutzer 05.12.2026): 2 Epic + 3 Rare (Collector's Eye: +1 Rare oder Epic), genau 1 Karte wählbar;
        // eine Rare bringt zusätzlich 25 Gold, Überspringen 50 Gold
        const cards = R.rewardCards(run, 0, { quota: R.BOSS_REWARD_QUOTA, extra: { n: R.rewardExtraOf(run), rarities: R.BOSS_EXTRA_RARITIES } });
        const gold = R.BOSS_RARE_GOLD, skipGold = R.BOSS_SKIP_GOLD;
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel wide">
                    <div class="rl-panel-head"><div><div class="rl-kicker">Neuer Akt</div><h2>Beute aus dem Kampf</h2></div></div>
                    <p class="rl-lead">${tr`Wähle 1 Karte für dein Deck. Nimmst du eine Rare, erhältst du zusätzlich ${gold} Gold.`}</p>
                    <div class="rl-reward-row${cards.length > 3 ? ' many' : ''}" id="rl-act-reward-row"></div>
                    <div class="rl-panel-actions"><button class="rl-btn ghost" id="rl-act-skip">${tr`Überspringen (+${skipGold} 🪙)`}</button></div>
                </div>
            </div>`);
        wireHud();
        const row = mainEl.querySelector('#rl-act-reward-row');
        let done = false;
        cards.forEach(id => {
            const slot = document.createElement('button');
            slot.className = 'rl-reward-card';
            slot.dataset.card = id;
            slot.appendChild(cardNode(id, cards.length > 3 ? 150 : 175));
            slot.onclick = () => {
                if (done) return;
                done = true;
                slot.disabled = true; slot.classList.add('picked');
                addCardToRun(id);
                const rare = R.rarityOf(id) === 'Rare';
                if (rare) { run.gold += gold; saveRun(); }
                toast(rare ? tr`${CARDS[id].name} wurde dem Deck hinzugefügt (+${gold} Gold).` : tr`${CARDS[id] ? CARDS[id].name : tr('Karte')} wurde dem Deck hinzugefügt.`);
                afterActReward();
            };
            row.appendChild(slot);
        });
        on('#rl-act-skip', 'click', () => { if (done) return; done = true; run.gold += skipGold; saveRun(); afterActReward(); });
        if (!cards.length) afterActReward();
    }

    // Nach dem Boss: ein Boss-Artefakt (stark, mit Nachteil) aus drei
    function afterActReward() {
        const ids = run.bossPick || (R.bossArtifacts ? R.bossArtifacts(run) : []);
        if (!ids.length) { openMap(); return; }
        run.bossPick = ids; saveRun();                                                     // bleibt beim Neuladen erhalten
        openArtifactChoice(ids, () => { delete run.bossPick; saveRun(); openMap(); }, 'boss');
    }

    // ---------------------------------------------------------------- Belohnung
    function openReward(r) {
        ensureRoot(); showRoot();
        run.gold = run.gold; saveRun();
        const picks = Math.min(R.REWARD_PICKS, r.cards.length);
        const rows = r.cards.map((id, i) => {
            return `<button class="rl-reward-card" data-card="${id}" data-idx="${i}">${i === 0 ? '<span class="rl-reward-glow"></span>' : ''}</button>`;
        }).join('');
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel wide">
                    <div class="rl-panel-head">
                        <div><div class="rl-kicker">Sieg</div><h2>Beute aus dem Kampf</h2></div>
                        <div class="rl-gold-big">+${r.gold} 🪙</div>
                    </div>
                    ${r.potion && R.potById(r.potion) ? `<div class="rl-loot-potion"><img src="${ICON(R.potById(r.potion).icon)}" alt=""><div><small>Trank erbeutet</small><b>${esc(R.potById(r.potion).name)}</b><span>${esc(R.potById(r.potion).text)}</span></div></div>` : ""}
                    <p class="rl-lead" id="rl-reward-lead">${tr`Wähle ${picks} Karten für dein Deck. Jede Karte, die du nicht nimmst, bringt ${R.REWARD_SKIP_GOLD} Gold.`}${r.elite ? ' ' + tr`Nimmst du keine Rare, erhältst du ${R.ELITE_NO_RARE_GOLD} Gold.` : ''}</p>
                    <div class="rl-reward-row${r.cards.length > 3 ? ' many' : ''}" id="rl-reward-row">${rows}</div>
                    <div class="rl-panel-actions">
                        <button class="rl-btn ghost" id="rl-skip"></button>
                    </div>
                </div>
            </div>`);
        wireHud();
        const row = mainEl.querySelector('#rl-reward-row');
        let left = picks, tookRare = false;
        // Elite (Nutzer 05.12.2026): wer keine Rare nimmt, erhält 20 Gold
        const done = () => { if (r.elite && !tookRare) { run.gold += R.ELITE_NO_RARE_GOLD; saveRun(); toast(tr`Keine Rare genommen: +${R.ELITE_NO_RARE_GOLD} Gold.`); } afterCardReward(r); };
        const skipBtn = mainEl.querySelector('#rl-skip'), lead = mainEl.querySelector('#rl-reward-lead');
        const updSkip = () => { if (skipBtn) skipBtn.textContent = left === picks ? tr`Überspringen (+${left * R.REWARD_SKIP_GOLD} 🪙)` : tr`Fertig (+${left * R.REWARD_SKIP_GOLD} 🪙)`; };
        updSkip();
        r.cards.forEach((id, i) => {
            const slot = row.querySelector(`[data-idx="${i}"]`);
            if (!slot) return;
            slot.appendChild(cardNode(id, r.cards.length > 3 ? 150 : 175));
            slot.onclick = () => {
                if (slot.disabled || left <= 0) return;
                slot.disabled = true; slot.classList.add('picked');
                addCardToRun(id); left--;
                if (R.rarityOf(id) === 'Rare') tookRare = true;
                toast(tr`${CARDS[id] ? CARDS[id].name : tr('Karte')} wurde dem Deck hinzugefügt.`);
                if (left <= 0) { done(); return; }
                if (lead) lead.textContent = tr`Wähle noch ${left} Karte(n).`;
                updSkip();
            };
        });
        on('#rl-skip', 'click', () => { run.gold += left * R.REWARD_SKIP_GOLD; left = 0; saveRun(); done(); });
    }
    function afterCardReward(r) {
        if (r.arts && r.arts.length) { openArtifactChoice(r.arts, () => finishNode(r.node), r.first); }
        else finishNode(r.node);
    }
    function openArtifactChoice(ids, cb, first) {
        ensureRoot(); showRoot();
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel wide">
                    <div class="rl-panel-head"><div><div class="rl-kicker">${tr(first === 'boss' ? 'Boss-Beute' : first ? 'Dein erstes Artefakt' : 'Elite-Beute')}</div><h2>${tr('Wähle ein Artefakt')}</h2></div></div>
                    <p class="rl-lead">${tr(first === 'boss' ? 'Wähle ein Boss-Artefakt. Zwei davon sind auf eine Spielweise ausgerichtet, eines nützt jedem Deck. Es gilt für den restlichen Run.' : 'Artefakte gelten für den gesamten Run und verändern die Regeln dauerhaft.')}</p>
                    <div class="rl-artifact-row" id="rl-art-row"></div>
                </div>
            </div>`);
        wireHud();
        const row = mainEl.querySelector('#rl-art-row');
        ids.forEach(id => {
            const a = R.art(id); if (!a) return;
            const b = document.createElement('button');
            b.className = 'rl-artifact-card rarity-' + a.rarity;
            b.innerHTML = `<div class="rl-artifact-icon">${R.artIconHtml(a)}</div><div class="rl-artifact-name">${esc(a.name)}</div><div class="rl-artifact-text">${esc(a.text)}</div><div class="rl-artifact-take">Nehmen →</div>`;
            b.onclick = () => { grantArtifact(id); toast(tr`${a.name} erhalten.`); cb && cb(); };
            row.appendChild(b);
        });
    }
    function addCardToRun(id) {
        if (!CARDS[id]) return;
        run.deck.push({ uid: uid(), id });
        saveRun();
    }
    function grantArtifact(id) {
        if (!id || !R.art(id)) return;
        if (!run.artifacts.includes(id)) run.artifacts.push(id);
        const a = R.art(id); if (a && a.runAcquire) { try { a.runAcquire(run); } catch (e) { } }
        saveRun();
    }

    // ---------------------------------------------------------------- Shop
    function ensureShop(node) {
        if (node.stock) return node.stock;
        node.stock = {
            cards: R.rewardCards(run, 3, { dist: R.REWARD_DIST.shop }),
            arts: R.availableArtifacts(run, 2),
            pots: [R.randomPotion(), R.randomPotion()],
            removal: true,
            rerolls: 0
        };
        saveRun();
        return node.stock;
    }
    function openShop(node) {
        if (!run) return;
        const stock = ensureShop(node);
        const cards = stock.cards.map(id => {
            const cd = CARDS[id] || {};
            const price = R.priceOfCard(id, run);
            return { id, price, sold: false, can: run.gold >= price && !(countBase(id) >= 2) };
        });
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel wide">
                    <div class="rl-panel-head">
                        <div><div class="rl-kicker">Shop</div><h2>Der fahrende Händler</h2></div>
                        <div class="rl-gold-big">🪙 ${run.gold}</div>
                    </div>
                    <div class="rl-shop-section"><h3>Karten</h3><div class="rl-shop-cards" id="rl-shop-cards"></div></div>
                    <div class="rl-shop-section"><h3>Artefakte</h3><div class="rl-artifact-row small" id="rl-shop-arts"></div></div>
                    <div class="rl-shop-section"><h3>Tränke <small>${tr`(${(run.potions || []).length}/${R.POTION_SLOTS} Plätze)`}</small></h3><div class="rl-shop-pots" id="rl-shop-pots"></div></div>
                    <div class="rl-shop-section rl-shop-services">
                        <h3>Dienste</h3>
                        <button class="rl-service" id="rl-remove" ${!stock.removal || run.gold < 45 ? 'disabled' : ''}>
                            <span>🪓 Karte entfernen</span><small>45 🪙 · ${stock.removal ? tr('verfügbar') : tr('verkauft')}</small>
                        </button>
                        <button class="rl-service" id="rl-reroll" ${R.rerollCost(stock) === undefined || run.gold < R.rerollCost(stock) ? 'disabled' : ''}><span>🔄 Sortiment neu</span><small>${R.rerollCost(stock) === undefined ? tr('verbraucht') : R.rerollCost(stock) + ' 🪙'}</small></button>
                    </div>
                    <div class="rl-panel-actions"><button class="rl-btn primary" id="rl-leave-shop">Weiter →</button></div>
                </div>
            </div>`);
        wireHud();
        const cwrap = mainEl.querySelector('#rl-shop-cards');
        cards.forEach((it, i) => {
            if (!it.id) return;
            const b = document.createElement('button'); b.className = 'rl-shop-card' + (it.can ? '' : ' cant');
            b.appendChild(cardNode(it.id, 150));
            const tag = document.createElement('div'); tag.className = 'rl-shop-price';
            tag.textContent = `${it.price} 🪙`;
            b.appendChild(tag);
            b.onclick = () => {
                if (run.gold < it.price) return toast('Nicht genug Gold.');
                if (countBase(it.id) >= 2) return toast('Diese Karte ist bereits zweimal im Deck.');
                run.gold -= it.price; addCardToRun(it.id);
                stock.cards.splice(stock.cards.indexOf(it.id), 1);
                saveRun(); toast('Gekauft.'); openShop(node);
            };
            cwrap.appendChild(b);
        });
        const awrap = mainEl.querySelector('#rl-shop-arts');
        stock.arts.forEach(id => {
            const a = R.art(id); if (!a) return;
            const price = R.artPrice(a, run);   // +7,5 % je Artefakt im Besitz; Shop-Rabatte gelten auch für Artefakte
            const b = document.createElement('button');
            b.className = 'rl-artifact-card rarity-' + a.rarity + (run.gold < price ? ' cant' : '');
            b.innerHTML = `<div class="rl-artifact-icon">${R.artIconHtml(a)}</div><div class="rl-artifact-name">${esc(a.name)}</div><div class="rl-artifact-text">${esc(a.text)}</div><div class="rl-artifact-price">${price} 🪙</div>`;
            b.onclick = () => {
                if (run.gold < price) return toast('Nicht genug Gold.');
                run.gold -= price; grantArtifact(id);
                stock.arts.splice(stock.arts.indexOf(id), 1);
                saveRun(); toast(tr`${a.name} gekauft.`); openShop(node);
            };
            awrap.appendChild(b);
        });
        const pwrap = mainEl.querySelector('#rl-shop-pots');
        if (!stock.pots) stock.pots = [R.randomPotion(), R.randomPotion()];
        stock.pots.forEach((id, i) => {
            const p = R.potById(id); if (!p || !pwrap) return;
            const price = Math.round(p.price * (run.priceMod || 1));
            const full = (run.potions || []).length >= R.POTION_SLOTS;
            const b = document.createElement('button');
            b.className = 'rl-shop-pot' + (run.gold < price || full ? ' cant' : '');
            b.innerHTML = `<img src="${ICON(p.icon)}" alt=""><div><b>${esc(p.name)}</b><span>${esc(p.text)}</span></div><em>${price} 🪙</em>`;
            b.onclick = () => {
                if (full) return toast('Alle Trankplätze sind belegt.');
                if (run.gold < price) return toast('Nicht genug Gold.');
                run.gold -= price; run.potions.push(id); stock.pots.splice(i, 1);
                saveRun(); toast(tr`${tr(p.name)} gekauft.`); openShop(node);
            };
            pwrap.appendChild(b);
        });
        on('#rl-remove', 'click', () => {
            if (!stock.removal) return;
            if (run.gold < 45) return toast('Nicht genug Gold.');
            openDeckPicker('remove', 'Karte entfernen (45 🪙)', e => {
                run.gold -= 45; stock.removal = false; removeDeckEntry(e.uid); saveRun();
                toast('Karte entfernt.'); openShop(node);
            }, () => openShop(node));
        });
        on('#rl-reroll', 'click', () => {
            const cost = R.rerollCost(stock);
            if (cost === undefined) return;
            if (run.gold < cost) return toast('Nicht genug Gold.');
            run.gold -= cost; stock.rerolls = (stock.rerolls || 0) + 1;
            stock.cards = R.rewardCards(run, 3, { dist: R.REWARD_DIST.shop });
            stock.arts = R.availableArtifacts(run, 2);
            stock.pots = [R.randomPotion(), R.randomPotion()];
            saveRun(); openShop(node);
        });
        on('#rl-leave-shop', 'click', () => finishNode(node));
    }
    function countBase(id) {
        const b = R.baseIdOf(id);
        return run.deck.filter(e => R.baseIdOf(e.id) === b).length;
    }

    // ---------------------------------------------------------------- Lagerfeuer
    function openCampfire(node) {
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel">
                    <div class="rl-panel-head"><div><div class="rl-kicker">Lagerfeuer</div><h2>Training und Schmiede</h2></div></div>
                    <p class="rl-lead">Die Flammen knistern. Ein Moment der Ruhe – oder der Vorbereitung.</p>
                    <div class="rl-campfire">
                        <button class="rl-camp-opt" id="rl-rest">
                            <span class="rl-camp-icon">💪</span><b>Trainieren</b><small>+5 maximales Leben.</small>
                        </button>
                        <button class="rl-camp-opt" id="rl-smith">
                            <span class="rl-camp-icon">⚒️</span><b>Schmieden</b><small>Werte eine Karte dauerhaft auf.</small>
                        </button>
                        <button class="rl-camp-opt" id="rl-remove2">
                            <span class="rl-camp-icon">🪓</span><b>Karte entfernen</b><small>Entferne eine Karte aus deinem Deck.</small>
                        </button>
                    </div>
                    <div class="rl-panel-actions"><button class="rl-btn ghost" id="rl-camp-leave">Weiter →</button></div>
                </div>
            </div>`);
        wireHud();
        on('#rl-rest', 'click', () => {
            run.maxHp += 5; run.hp = run.maxHp; saveRun(); toast('+5 maximales Leben.'); finishNode(node);
        });
        on('#rl-smith', 'click', () => {
            openUpgradeChoice(node, e => { upgradeEntry(e); finishNode(node); }, () => openCampfire(node));
        });
        on('#rl-remove2', 'click', () => {
            openDeckPicker('remove', 'Karte entfernen', e => {
                removeDeckEntry(e.uid); saveRun(); toast('Karte entfernt.'); finishNode(node);
            }, () => openCampfire(node));
        });
        on('#rl-camp-leave', 'click', () => finishNode(node));
    }

    // ---------------------------------------------------------------- Ereignisse
    function openEvent(node) {
        let ev = node.eventId ? R.eventById(node.eventId) : null;
        // Ein Ereignis aus einem anderen Szenario ist ungültig (z. B. nach Migration).
        if (ev && ev.scen && !ev.scen.includes(R.scenId(run))) ev = null;
        if (!ev) {
            const all = R.eventsFor(R.scenId(run));
            const pool = all.filter(e => !run.seenEvents.includes(e.id));
            ev = pool.length ? pick(pool) : pick(all);
            node.eventId = ev.id;
            if (!run.seenEvents.includes(ev.id)) run.seenEvents.push(ev.id);
            saveRun();
        }
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel event">
                    <div class="rl-event-icon">${ev.icon}</div>
                    <div class="rl-panel-head"><div><div class="rl-kicker">Ereignis</div><h2>${esc(ev.title)}</h2></div></div>
                    <p class="rl-lead">${esc(ev.text)}</p>
                    <div class="rl-choices" id="rl-choices"></div>
                </div>
            </div>`);
        wireHud();
        const wrap = mainEl.querySelector('#rl-choices');
        ev.choices.forEach(ch => {
            const b = document.createElement('button');
            b.className = 'rl-choice';
            b.innerHTML = `<b>${esc(ch.label)}</b><small>${esc(ch.hint || '')}</small>`;
            b.onclick = () => applyEventChoice(ch, node);
            wrap.appendChild(b);
        });
    }
    function applyEventChoice(ch, node) {
        const done = () => finishNode(node);
        const continuePrompt = () => done();
        if (ch.kind === 'none') return done();
        if (ch.kind === 'heal') {
            run.maxHp += 3; run.hp = run.maxHp; saveRun(); toast('+3 maximales Leben.'); return done();   // alte Spielstände: Heilen gibt es zwischen Kämpfen nicht mehr
        }
        if (ch.kind === 'gold') {
            if (ch.value < 0) {
                if (run.gold < -ch.value) toast('Du hast nicht genug Gold – der Preis wird trotzdem gefordert.');
                run.gold = Math.max(0, run.gold + ch.value);
            } else run.gold += ch.value;
            if (ch.hp) { run.maxHp = Math.max(12, run.maxHp - ch.hp); run.hp = run.maxHp; }
            saveRun();
            toast(ch.value >= 0 ? `+${ch.value} Gold.` : `${ch.value} Gold.`);
            return done();
        }
        if (ch.kind === 'maxhp') {
            run.maxHp += ch.value || 0; run.hp = run.maxHp;
            saveRun(); toast(tr`Maximales Leben: ${run.maxHp}.`); return done();
        }
        if (ch.kind === 'loot') {
            // Fund: Tränke (bei vollen Plätzen Gold je übrigen Trank) und/oder Gold
            let got = 0, gold = ch.gold || 0;
            for (let i = 0; i < (ch.potions || 0); i++) {
                if ((run.potions || []).length < R.POTION_SLOTS) { (run.potions || (run.potions = [])).push(R.randomPotion()); got++; }
                else gold += ch.goldPerMissed || 0;
            }
            run.gold += gold; saveRun();
            toast([got ? tr`${got} Trank/Tränke gefunden.` : '', gold ? `+${gold} Gold.` : ''].filter(Boolean).join(' ') || tr('Du findest nichts.'));
            return done();
        }
        if (ch.kind === 'artifact') {
            if (ch.value && run.gold < ch.value) return toast('Nicht genug Gold.');
            const hpCost = ch.hpFrac ? Math.max(ch.hpMin || 0, Math.ceil(run.maxHp * ch.hpFrac)) : (ch.hp || 0);   // z. B. Ritual: ¼ des maximalen Lebens, mindestens 6
            if (hpCost && run.maxHp - hpCost < 12) return toast('Dein maximales Leben ist zu niedrig für dieses Opfer.');
            const ids = R.availableArtifacts(run, 3, ch.minRarity ? { minRarity: ch.minRarity, legendaryChance: ch.legendaryChance } : null);
            if (!ids.length) { toast('Keine weiteren Artefakte verfügbar.'); return done(); }
            if (hpCost) {
                run.maxHp -= hpCost; run.hp = run.maxHp;
            }
            if (ch.value) run.gold -= ch.value;
            return openEventArtifactPick(ids, node);
        }
        if (ch.kind === 'remove') {
            const cost = (ch.value === undefined || ch.value === null) ? 35 : ch.value;
            if (run.gold < cost) return toast('Nicht genug Gold.');
            openDeckPicker('remove', tr('Karte entfernen') + (cost ? ' (' + cost + ' 🪙)' : ' ' + tr('(kostenlos)')), e => {
                run.gold -= cost; removeDeckEntry(e.uid); saveRun(); toast('Karte entfernt.'); done();
            }, () => openEvent(node));
            return;
        }
        if (ch.kind === 'upgrade') {
            openUpgradeChoice(node, e => { upgradeEntry(e); done(); }, () => openEvent(node));
            return;
        }
        if (ch.kind === 'pickCard') {
            // Eine Karte aus mehreren zur Wahl (Ereignisse, z. B. Deserteur); Kosten/Leben wie bei randomCard
            if (ch.goldCost && run.gold < ch.goldCost) return toast('Nicht genug Gold.');
            const ids = R.rewardCards(run, ch.value || 3);
            if (!ids.length) { toast('Keine Karten verfügbar.'); return done(); }
            if (ch.goldCost) run.gold -= ch.goldCost;
            if (ch.maxhp) { run.maxHp += ch.maxhp; run.hp = run.maxHp; }
            if (ch.hp) { run.maxHp = Math.max(12, run.maxHp - ch.hp); run.hp = run.maxHp; }
            saveRun();
            return openEventCardPick(ids, node);
        }
        if (ch.kind === 'randomCard') {
            const n = ch.value || 1;
            if (ch.goldCost && run.gold < ch.goldCost) return toast('Nicht genug Gold.');
            if (ch.goldCost) run.gold -= ch.goldCost;
            if (ch.maxhp) { run.maxHp += ch.maxhp; run.hp = run.maxHp; }
            const ids = R.rewardCards(run, n);
            ids.forEach(id => addCardToRun(id));
            if (ch.hp) { run.maxHp = Math.max(12, run.maxHp - ch.hp); run.hp = run.maxHp; }
            saveRun(); toast(tr`${ids.length} Karte(n) erhalten.`); return done();
        }
        if (ch.kind === 'chest') {
            if (Math.random() < 0.5) { run.gold += 70; saveRun(); toast('Die Truhe enthält 70 Gold!'); }
            else { run.maxHp = Math.max(12, run.maxHp - 4); run.hp = run.maxHp; saveRun(); toast('Eine Falle! −4 maximales Leben.'); }
            return done();
        }
        if (ch.kind === 'fightElite') {
            // Elite-Kampf aus dem Ereignis; Belohnung wie ein Elite-Knoten
            const vnode = { id: node.id, row: node.row, col: node.col, type: 'elite', next: [] };
            run.pending = { node: node.id, kind: 'elite', fromEvent: true };
            saveRun();
            startBattle(vnode, true);
            return;
        }
        done();
    }
    function openEventCardPick(ids, node) {
        ensureRoot(); showRoot();
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel wide">
                    <div class="rl-panel-head"><div><div class="rl-kicker">${esc(tr('Geschenk'))}</div><h2>${esc(tr('Wähle eine Karte'))}</h2></div></div>
                    <div class="rl-reward-row" id="rl-evcard-row"></div>
                </div>
            </div>`);
        wireHud();
        const row = mainEl.querySelector('#rl-evcard-row');
        ids.forEach(id => {
            const slot = document.createElement('button');
            slot.className = 'rl-reward-card';
            slot.dataset.card = id;
            slot.appendChild(cardNode(id, 175));
            slot.onclick = () => { addCardToRun(id); saveRun(); toast(tr`${CARDS[id] ? CARDS[id].name : tr('Karte')} wurde dem Deck hinzugefügt.`); finishNode(node); };
            row.appendChild(slot);
        });
    }
    function openEventArtifactPick(ids, node) {
        ensureRoot(); showRoot();
        // gleiche Darstellung wie Elite-Beute, danach zurück zum Ereignis
        setMain(`
            <div class="rl-modal-screen">
                ${hudHtml()}
                <div class="rl-panel wide">
                    <div class="rl-panel-head"><div><div class="rl-kicker">Geschenk</div><h2>Wähle ein Artefakt</h2></div></div>
                    <div class="rl-artifact-row" id="rl-art-row"></div>
                </div>
            </div>`);
        wireHud();
        const row = mainEl.querySelector('#rl-art-row');
        ids.forEach(id => {
            const a = R.art(id); if (!a) return;
            const b = document.createElement('button');
            b.className = 'rl-artifact-card rarity-' + a.rarity;
            b.innerHTML = `<div class="rl-artifact-icon">${R.artIconHtml(a)}</div><div class="rl-artifact-name">${esc(a.name)}</div><div class="rl-artifact-text">${esc(a.text)}</div><div class="rl-artifact-take">Nehmen →</div>`;
            b.onclick = () => { grantArtifact(id); toast(tr`${a.name} erhalten.`); finishNode(node); };
            row.appendChild(b);
        });
    }

    // ---------------------------------------------------------------- Deck / Aufwertung
    function deckSorted() {
        const order = { Ally: 0, Ability: 1, Weapon: 2, Armor: 3, Item: 4, Quest: 5, Location: 6 };
        return run.deck.slice().sort((a, b) => {
            const ca = CARDS[a.id] || {}, cb = CARDS[b.id] || {};
            return (order[ca.type] || 9) - (order[cb.type] || 9) || (ca.cost || 0) - (cb.cost || 0) || String(ca.name).localeCompare(String(cb.name));
        });
    }
    function openDeckView() {
        ensureRoot(); showRoot();
        const overlay = document.createElement('div');
        overlay.className = 'rl-overlay';
        overlay.innerHTML = `<div class="rl-overlay-box">
            <div class="rl-overlay-head"><h2>Deck <small>${tr`${run.deck.length} Karten`}</small></h2><button class="rl-btn small danger" data-close>×</button></div>
            <div class="rl-deck-grid" id="rl-deck-grid"></div>
        </div>`;
        document.body.appendChild(overlay);
        const grid = overlay.querySelector('#rl-deck-grid');
        deckSorted().forEach(e => {
            const cell = document.createElement('div'); cell.className = 'rl-deck-cell';
            cell.appendChild(cardNode(e.id, 135));
            const cd = CARDS[e.id] || {};
            const label = document.createElement('div'); label.className = 'rl-deck-cell-name';
            const up = R.archOfCard(e.id);
            label.innerHTML = `<b>${esc(cd.name || '?')}</b>${up ? `<small>✦ ${esc(tr(up.text))}</small>` : ''}`;
            cell.appendChild(label);
            grid.appendChild(cell);
        });
        overlay.querySelector('[data-close]').onclick = () => overlay.remove();
        overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    }
    // Beliebige Kartenliste als Raster (z. B. Gegner-Decks in der Debug-Galerie); gleiche Karten zusammengefasst mit Anzahl
    function showCardList(title, ids, onBack) {
        const order = { Ally: 0, Ability: 1, Weapon: 2, Armor: 3, Item: 4, Quest: 5, Location: 6 };
        const counts = {}; ids.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
        const list = Object.keys(counts).map(k => CARDS[k] ? CARDS[k] : null).filter(Boolean)
            .sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9) || (a.cost || 0) - (b.cost || 0) || String(a.name).localeCompare(String(b.name)));
        const overlay = document.createElement('div');
        overlay.className = 'rl-overlay';
        overlay.style.zIndex = '99850';
        overlay.innerHTML = `<div class="rl-overlay-box">
            <div class="rl-overlay-head"><h2>${esc(tr(title))} <small>${tr`${ids.length} Karten`}</small></h2>
                <div>${onBack ? '<button class="rl-btn small" data-back>‹ Zurück</button> ' : ''}<button class="rl-btn small danger" data-close>×</button></div></div>
            <div class="rl-deck-grid"></div>
        </div>`;
        document.body.appendChild(overlay);
        const grid = overlay.querySelector('.rl-deck-grid');
        for (const cd of list) {
            const cell = document.createElement('div'); cell.className = 'rl-deck-cell';
            cell.appendChild(cardNode(cd.id, 135));
            const label = document.createElement('div'); label.className = 'rl-deck-cell-name';
            label.innerHTML = `<b>${counts[cd.id] > 1 ? counts[cd.id] + '× ' : ''}${esc(cd.name)}</b><small>${esc(cd.type)} · ${cd.cost || 0}</small>`;
            cell.appendChild(label); grid.appendChild(cell);
        }
        const close = () => overlay.remove();
        overlay.querySelector('[data-close]').onclick = close;
        const back = overlay.querySelector('[data-back]'); if (back) back.onclick = () => { close(); onBack(); };
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    }
    R.showCardList = showCardList;
    function openArtsView() {
        if (!battleHud) { ensureRoot(); showRoot(); }                                         // im Kampf nur das Overlay (Spielfeld bleibt sichtbar)
        const arts = (run.artifacts || []).map(id => R.art(id)).filter(Boolean);
        const overlay = document.createElement('div');
        overlay.className = 'rl-overlay';
        overlay.innerHTML = `<div class="rl-overlay-box">
            <div class="rl-overlay-head"><h2>Artefakte <small>${arts.length}</small></h2><button class="rl-btn small danger" data-close>×</button></div>
            <div class="rl-artifact-row small" id="rl-art-grid"></div>
        </div>`;
        document.body.appendChild(overlay);
        const grid = overlay.querySelector('#rl-art-grid');
        arts.forEach(a => {
            const b = document.createElement('div');
            b.className = 'rl-artifact-card rarity-' + a.rarity;
            b.innerHTML = `<div class="rl-artifact-icon">${R.artIconHtml(a)}</div><div class="rl-artifact-name">${esc(a.name)}</div><div class="rl-artifact-text">${esc(a.text)}</div>`;
            grid.appendChild(b);
        });
        overlay.querySelector('[data-close]').onclick = () => overlay.remove();
        overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    }
    function removeDeckEntry(uid) {
        const i = run.deck.findIndex(e => e.uid === uid);
        if (i >= 0) run.deck.splice(i, 1);
    }
    function upgradeEntry(e) {
        if (!e) return false;
        const base = R.baseIdOf(e.id);
        if (e.upgradedFrom || R.archOfCard(e.id)) { toast('Diese Karte ist bereits aufgewertet.'); return false; }
        const cd = CARDS[base] || {};
        if (!['Ally', 'Ability', 'Weapon', 'Armor', 'Item'].includes(cd.type)) { toast('Quests und Locations können nicht aufgewertet werden.'); return false; }
        const up = R.upgraded(base);
        if (up === base) return false;
        e.id = up; e.upgradedFrom = base;
        saveRun();
        const upCd = CARDS[up] || {};
        toast(tr`${upCd.name || tr("Karte")} wurde aufgewertet.`);
        return true;
    }
    function canUpgradeEntry(e) {
        if (!e || e.upgradedFrom) return false;
        const cd = CARDS[e.id] || {};
        return !R.archOfCard(e.id) && ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'].includes(cd.type);
    }
    // Drei zufällige, noch nicht aufgewertete Karten. Die Auswahl bleibt stabil,
    // solange derselbe Knoten geöffnet ist (kein Scrollen durch das ganze Deck).
    function upgradeChoices(node) {
        const entries = () => ((node && node.rlUpgradePicks) || [])
            .map(u => run.deck.find(e => e.uid === u)).filter(Boolean).filter(canUpgradeEntry);
        if (!entries().length) {
            const picks = R.shuffle(run.deck.filter(canUpgradeEntry).map(e => e.uid)).slice(0, 3);
            if (node) node.rlUpgradePicks = picks;
            saveRun();
            return picks.map(u => run.deck.find(e => e.uid === u)).filter(Boolean);
        }
        return entries();
    }
    function openUpgradeChoice(node, cb, cancelCb) {
        ensureRoot(); showRoot();
        const picks = upgradeChoices(node);
        if (!picks.length) { toast('Keine aufwertbare Karte im Deck.'); cancelCb && cancelCb(); return; }
        // Wie der Draft: drei Spalten; je Spalte die Karte vorher → nachher und darunter groß die Aufwertung
        const render = () => {
            if (!mainEl) return;
            const vw = Math.min(window.innerWidth, 1840), vh = window.innerHeight, one = vw < 900;
            const inner = (one ? vw - 32 : (vw - 64 - 2 * 28) / 3) - 48;
            const big = Math.max(130, Math.min((inner - 40) / 1.8, one ? 260 : (vh - 420) / 1.4, 290));
            const small = Math.round(big * 0.8);
            mainEl.innerHTML = `
                <div class="rl-draft-screen upgrade">
                    <header class="rl-draft-head"><h1>${tr('Karte aufwerten')}</h1></header>
                    <div class="rl-draft-options" id="rl-up-options"></div>
                    <footer class="rl-draft-foot">
                        <button class="rl-btn ghost" id="rl-up-back">${tr('← Zurück')}</button>
                        <div class="rl-up-note">${tr('Die Aufwertung ist dauerhaft.')}</div>
                        <span></span>
                    </footer>
                </div>`;
            const wrap = mainEl.querySelector('#rl-up-options');
            picks.forEach(e => {
                const base = R.baseIdOf(e.id), cd = CARDS[base] || {};
                const upId = R.upgraded(base), eff = R.effectForCard(cd);
                const b = document.createElement('button'); b.className = 'rl-draft-opt upgrade';
                b.innerHTML = `<div class="rl-draft-label">${esc(cd.name || '?')}</div>
                    <div class="rl-up-pair"><div class="rl-up-before"></div><span class="rl-up-arrow">➜</span><div class="rl-up-after"></div></div>
                    <div class="rl-up-effect"><span>✦</span>${esc(eff ? tr(eff.text) : '')}</div>`;
                b.querySelector('.rl-up-before').appendChild(cardNode(base, small));
                b.querySelector('.rl-up-after').appendChild(cardNode(upId, big));
                b.onclick = () => { window.removeEventListener('resize', onResize); cb(e); };
                wrap.appendChild(b);
            });
            on('#rl-up-back', 'click', () => { window.removeEventListener('resize', onResize); cancelCb && cancelCb(); });
        };
        let rt = 0;
        const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (mainEl && mainEl.querySelector('.rl-draft-screen.upgrade')) render(); else window.removeEventListener('resize', onResize); }, 150); };
        window.addEventListener('resize', onResize);
        ensureRoot(); showRoot(); applyBg();
        render();
    }
    function openDeckPicker(mode, title, cb, cancelCb) {
        ensureRoot(); showRoot();
        const overlay = document.createElement('div');
        overlay.className = 'rl-overlay picker';
        overlay.innerHTML = `<div class="rl-overlay-box">
            <div class="rl-overlay-head"><h2>${esc(tr(title))}</h2><button class="rl-btn small danger" data-close>×</button></div>
            <p class="rl-lead" id="rl-pick-info">${mode === 'upgrade' ? 'Wähle eine nicht aufgewertete Karte. Aufwertungen sind dauerhaft und verändern die Karte grundlegend.' : 'Wähle eine Karte, die du aus dem Deck entfernen möchtest.'}</p>
            <div class="rl-deck-grid" id="rl-pick-grid"></div>
        </div>`;
        document.body.appendChild(overlay);
        const grid = overlay.querySelector('#rl-pick-grid');
        const info = overlay.querySelector('#rl-pick-info');
        const upgradable = id => {
            const cd = CARDS[id] || {};
            return !R.archOfCard(id) && ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'].includes(cd.type);
        };
        deckSorted().forEach(e => {
            const cd = CARDS[e.id] || {};
            const up = R.archOfCard(e.id);
            const cell = document.createElement('button'); cell.className = 'rl-deck-cell';
            cell.appendChild(cardNode(e.id, 135));
            const label = document.createElement('div'); label.className = 'rl-deck-cell-name';
            label.innerHTML = `<b>${esc(cd.name || '?')}</b>${up ? `<small>✦ ${esc(tr(up.text))}</small>` : ''}`;
            cell.appendChild(label);
            if (mode === 'upgrade' && (up || !upgradable(e.id))) { cell.classList.add('cant'); }
            cell.onmouseenter = () => {
                if (mode === 'upgrade') {
                    const base = R.baseIdOf(e.id);
                    const arch = R.archOfCard(e.id);
                    info.innerHTML = arch ? `<b>${tr("Bereits aufgewertet:")}</b> ${esc(tr(arch.text))}`
                        : upgradable(e.id) ? `<b>${tr("Vorschau:")}</b> [${esc(tr(R.effectForCard(CARDS[base]).text))}]`
                            : `<b>${tr("Nicht aufwertbar:")}</b> ${tr("Quests und Locations sind Ressourcen-Karten.")}`;
                }
            };
            cell.onclick = () => {
                if (mode === 'upgrade' && up) return toast('Diese Karte ist bereits aufgewertet.');
                if (mode === 'upgrade' && !upgradable(e.id)) return toast('Quests und Locations können nicht aufgewertet werden.');
                if (mode === 'remove' && run.deck.length <= 10) return toast('Dein Deck darf nicht kleiner als 10 Karten werden.');
                overlay.remove();
                cb(e);
            };
            grid.appendChild(cell);
        });
        const close = () => { overlay.remove(); cancelCb && cancelCb(); };
        overlay.querySelector('[data-close]').onclick = close;
        overlay.addEventListener('click', ev => { if (ev.target === overlay) close(); });
    }

    // ---------------------------------------------------------------- Menü / Ende
    function openRunMenu() {
        ensureRoot(); showRoot();
        const overlay = document.createElement('div');
        overlay.className = 'rl-overlay';
        overlay.innerHTML = `<div class="rl-overlay-box narrow">
            <div class="rl-overlay-head"><h2>Run-Menü</h2><button class="rl-btn small danger" data-close>×</button></div>
            <div class="rl-menu-list">
                <button class="rl-btn" data-act="menu">Hauptmenü (Run bleibt gespeichert)</button>
                <button class="rl-btn danger" data-act="abandon">Run aufgeben und löschen</button>
                <button class="rl-btn ghost" data-act="close">Zurück</button>
            </div>
        </div>`;
        document.body.appendChild(overlay);
        const close = () => overlay.remove();
        overlay.querySelector('[data-close]').onclick = close;
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        overlay.querySelector('[data-act="close"]').onclick = close;
        overlay.querySelector('[data-act="menu"]').onclick = () => { close(); hideRoot(); hideBattleHud(); if (watcher) { clearInterval(watcher); watcher = 0; } if (typeof openMainMenu === 'function') openMainMenu(); };
        overlay.querySelector('[data-act="abandon"]').onclick = () => {
            try {
                uiConfirm(tr('Run aufgeben?'), tr('Der gesamte Fortschritt dieses Runs wird gelöscht.'), tr('Run aufgeben'), () => {
                    close(); clearRun(); hideRoot(); if (typeof openMainMenu === 'function') openMainMenu();
                });
            } catch (e) { close(); clearRun(); hideRoot(); }
        };
    }
    function openDefeat() {
        ensureRoot(); showRoot();
        saveRun();
        const b = R.block(run.act, run);
        setMain(`
            <div class="rl-end-screen lose">
                <div class="rl-end-icon">☠</div>
                <h1>Der Run endet hier</h1>
                <p class="rl-lead">${tr`Akt ${run.act} · ${esc(tr(b.name))}. Deine Reise durch die Schatten von Azeroth ist vorbei – aber jeder Run lehrt dich etwas.`}</p>
                <div class="rl-stats">
                    <div><b>${run.battles}</b><span>Kämpfe</span></div>
                    <div><b>${run.elites}</b><span>Elites</span></div>
                    <div><b>${run.act}/${R.actCount(run)}</b><span>Akt</span></div>
                    <div><b>${Math.max(1, run.row + 1)}/${(run.map && run.map.length) || 9}</b><span>Ebene</span></div>
                    <div><b>${run.deck.length}</b><span>Karten</span></div>
                    <div><b>${run.artifacts.length}</b><span>Artefakte</span></div>
                    <div><b>${run.gold}</b><span>Gold</span></div>
                </div>
                <div class="rl-end-actions">
                    <button class="rl-btn primary" id="rl-new-run">Neuer Run</button>
                    <button class="rl-btn ghost" id="rl-to-menu">Hauptmenü</button>
                </div>
            </div>`);
        clearRun();
        on('#rl-new-run', 'click', openClassSelect);
        on('#rl-to-menu', 'click', () => { hideRoot(); if (typeof openMainMenu === 'function') openMainMenu(); });
    }
    function openVictory() {
        ensureRoot(); showRoot();
        setMain(`
            <div class="rl-end-screen win">
                <div class="rl-end-icon">👑</div>
                <h1>${esc(tr`${tr(R.block(run.act, run).boss.name)} ist gefallen`)}</h1>
                <p class="rl-lead">${esc(tr(R.block(run.act, run).outro || ''))}</p>
                <div class="rl-stats">
                    <div><b>${run.battles}</b><span>Kämpfe</span></div>
                    <div><b>${run.elites}</b><span>Elites</span></div>
                    <div><b>${R.actCount(run)}/${R.actCount(run)}</b><span>Akte</span></div>
                    <div><b>${run.deck.length}</b><span>Karten</span></div>
                    <div><b>${run.artifacts.length}</b><span>Artefakte</span></div>
                    <div><b>${run.gold}</b><span>Gold</span></div>
                </div>
                <div class="rl-end-actions">
                    <button class="rl-btn primary" id="rl-new-run">Neuer Run</button>
                    <button class="rl-btn ghost" id="rl-to-menu">Hauptmenü</button>
                </div>
            </div>`);
        clearRun();
        on('#rl-new-run', 'click', openClassSelect);
        on('#rl-to-menu', 'click', () => { hideRoot(); if (typeof openMainMenu === 'function') openMainMenu(); });
    }

    // ---------------------------------------------------------------- Hauptmenü-Punkt
    function ensureMenuButton() {
        const nav = document.querySelector('#main-menu .mm-nav');
        if (!nav || nav.querySelector('.mm-rl')) return;
        const b = document.createElement('button');
        b.className = 'mm-btn mm-rl';
        b.innerHTML = `<span>${tr("Roguelike")}</span><small>${tr("Schatten von Azeroth")}</small>`;
        b.addEventListener('click', e => {
            e.preventDefault(); e.stopPropagation();
            try { if (typeof sfx !== 'undefined') sfx.play('click'); } catch (err) { }
            if (typeof mmHide === 'function') mmHide();
            setTimeout(() => { try { openClassSelect(); } catch (err) { console.error(err); } }, 180);
        });
        const after = nav.querySelector('[data-a="quick"]');
        if (after && after.nextSibling) nav.insertBefore(b, after.nextSibling);
        else nav.appendChild(b);
    }
    // Hauptmenü-Aufbau additiv erweitern (nur den neuen Knopf einsetzen)
    if (typeof openMainMenu === 'function') {
        const _openMainMenu = openMainMenu;
        window.openMainMenu = function () {
            const r = _openMainMenu.apply(this, arguments);
            setTimeout(ensureMenuButton, 0);
            return r;
        };
    }
    setTimeout(ensureMenuButton, 400);
    document.addEventListener('DOMContentLoaded', () => setTimeout(ensureMenuButton, 300));

    // ---------------------------------------------------------------- Start
    R.cardNode = cardNode;
    R.openClassSelect = openClassSelect;
    R.openUpgradeChoice = openUpgradeChoice;   // Debug-Galerie / Tests
    R.installHooks();
    R.openRunMenu = openRunMenu;
})();
