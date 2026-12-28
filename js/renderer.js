(function () {
    'use strict';
    const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
    const escH = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
    function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    // Bild-Cache: Merkt sich pro Karte (und Bildmodus) die Datei, die erfolgreich geladen wurde.
    // Bei jedem render() werden die Karten neu gebaut; ohne Cache startete jedes Bild unsichtbar
    // und wurde erst nach dem Laden eingeblendet -> alle Karten blitzten kurz schwarz auf.
    const IMG_OK = new Map();
    // Foil-Arten (css/cards.css): n1 = Prisma-Holo (sanft), n5 = Magic-Foil 1999
    window.randomFoil = () => ['n1', 'n5'][Math.floor(Math.random() * 2)];
    // Zähler-Symbole (icons/counters, aus dem WoW Icon Pack): capture = Warsong-Flagge, honor = PvP-Ehre, arena = Gladiatorenwaffe
    const COUNTER_ICONS = { capture: 'capture', honor: 'honor', arena: 'arena' };

    // Vengeful Gladiator's Vestments, Gladiator's Regalia, Scourgeborne Battlegear: EA-Bild ohne gedruckten DEF
    const EA_NO_DEF = new Set([7215, 7209, 3418]);
    // Wert-Icons direkt aus den Karten (bin/staticons.py, samt gedrucktem Schatten): Datei, Breite (% der Kartenbreite), Stelle der Zahl im Bild (%)
    const STAT_ICON = { Chaos: ['Chaos.png', 17.2, 48, 56], Health: ['print/Health.webp', 20.81, 66.7, 65.8], Armor: ['print/Armor.webp', 20.81, 67.7, 65.8], Strike: ['print/Strike.webp', 20.81, 68.6, 65.8] };
    for (const k of ['Arcane', 'Fire', 'Frost', 'Holy', 'Melee', 'Nature', 'Ranged', 'Shadow']) STAT_ICON[k] = [`print/${k}.webp`, 22.77, 27.8, 67.8];
    window.STAT_ICON = STAT_ICON;                                                         // auch für übersetzte Karten (cardlang.js)
    const statIcon = (file, alt) => { const [f, w, u, v] = STAT_ICON[file.replace('.png', '')] || [file, 16.5, 50, 50]; return `<img src="Bottom Icons/${f}" alt="${alt}" style="--w:${w};--u:${u};--v:${v}">`; };
    // Verdeckt gespielte Karte (Abenteuermodus, Hinterhalt): leere Karte ihres Typs mit Fragezeichen, ohne Namen und Werte, nur mit Kosten. Nur der Besitzer sieht die echte Karte: klein darauf und beim Vergrößern
    const fdImg = (type, big) => `cards/abenteuer/spiel/Verdeckt${big ? '' : ' small'}/${type === 'Weapon' || type === 'Armor' ? 'Equipment' : type}.webp`;
    function createCardDOM(card, isField = false, forceFoil = null, opts = {}) {
        if (card.fd) {
            const own = typeof G !== 'undefined' && G && typeof ctrlOf === 'function' && (ctrlOf(G, card) || (G.chain || []).filter(it => it.card && it.card.uid === card.uid).map(it => it.pl)[0]) === 1;
            const w = createCardDOM({ uid: card.uid, id: 'fd-' + card.type, type: card.type, name: card.name, exhausted: card.exhausted }, isField, null, { ...opts, stats: false, imgSrc: fdImg(card.type), noDamage: true });
            w._cfx = own ? { ...w._cfx, cardId: card.id } : { ...w._cfx, cardId: null, fd: fdImg(card.type, true) };
            if (card.cost !== undefined) {                                                  // Kosten sind für beide sichtbar (Nutzer 25.12.2026): Zahl statt „?“ im Kostensymbol
                const cc = el('div', 'cfx-fd-cost ' + (card.type === 'Ally' ? 'ally' : card.type === 'Ability' ? 'ability' : 'equip')); cc.textContent = card.cost;
                w.querySelector('.card-visual').appendChild(cc);
            }
            const list = own && typeof getImageCandidates === 'function' ? getImageCandidates(card.id, 'ea', typeof imgQ === 'function' ? imgQ('field') : undefined) : [];
            if (list.length) {                                                              // eigene Karte: die echte klein unten rechts darauf (Nutzer 25.12.2026)
                const mini = new Image(); let i = 0; mini.className = 'cfx-fd-mini'; mini.alt = ''; mini.draggable = false; mini.decoding = 'sync';
                mini.onerror = () => { if (++i < list.length) mini.src = list[i]; else mini.remove(); };
                mini.src = list[0]; w.querySelector('.card-visual').appendChild(mini);
            }
            return w;
        }
        const wrap = el('div', 'card-wrapper' + (isField ? '' : ' hand-card'));
        wrap.dataset.uid = card.uid;
        if (card.exhausted) wrap.classList.add('is-exhausted');
        const seed = hashStr(String(card.uid || card.id || card.name || 'x'));
        wrap._cfx = { uid: card.uid, seed, cardId: card.cu || card.id, previewMode: opts.previewMode || null };   // previewMode 'ea': Vorschau mit Extended Art
        const rot = el('div', 'cfx-rot');
        const tilt = el('div', 'cfx-tilt');
        const face = el('div', 'card-visual');
        rot.appendChild(tilt); tilt.appendChild(face); wrap.appendChild(rot);
        const color = (typeof getCardColor === 'function') ? getCardColor(card) : '#e8dcc8';
        const text = el('div', 'cfx-text');
        text.innerHTML =
            `<div class="cfx-top"><span style="color:${color}">${escH(card.name)}</span><span class="cfx-cost">${card.cost !== undefined ? card.cost : ''}</span></div>` +
            `<div class="cfx-sub">${escH(card.type)}</div>` +
            `<div class="cfx-body">${escH(card.text || '')}</div>`;
        face.appendChild(text);
        
        // Stats nur zeichnen, wenn opts.stats nicht false ist (Booster setzt es auf false)
        if (opts.stats !== undefined ? opts.stats : isField) {
            const statsBar = el('div', 'cfx-stats-bar');
            if (card.type === 'Ally' || card.type === 'Hero' || card.isTotem || card.agmBoss) {
                const finalAtk = (card.atk || 0) + (card.tempAtkBonus || 0);
                const atkIcon = (typeof getDamageIcon === 'function') ? getDamageIcon(card) : 'Melee.png';
                const atkEl = el('div', 'cfx-stat-badge lean');
                // NEU: 0 ATK -> opacity 0
                if (finalAtk <= 0) atkEl.style.opacity = '0';
                atkEl.innerHTML = `${statIcon(atkIcon, 'ATK')}<span>${card.inf ? '∞' : finalAtk}</span>`;   // ∞-Token einer Endlos-Schleife (engine.js loopStop)
                if (card.type !== 'Hero' && card.b) {                                         // erhöhter Wert grün, verringerter rot
                    if (finalAtk > (card.b.atk || 0)) atkEl.classList.add('buffed');
                    else if (finalAtk < (card.b.atk || 0)) atkEl.classList.add('debuffed');
                }
                statsBar.appendChild(atkEl);

                const hpEl = el('div', 'cfx-stat-badge right hp-badge');
                hpEl.id = 'hp-badge-' + card.uid;
                // Schaden über dem Tod hinaus (Gift of Nature u. a.) als negativer Wert, damit Heilung sichtbar bleibt
                const maxHp = card.hp || 0, dmg = card.damage || 0, hpLeft = maxHp - dmg;
                const baseHp = card.b && card.b.hp !== undefined ? card.b.hp : maxHp;
                if (card.inf) hpEl.innerHTML = `${statIcon('Health.png', 'HP')}<span>∞</span>`;
                else if (dmg > 0 && maxHp > baseHp) {                                          // Schaden + Extra-Leben: aktuell (rot) / Maximum (grün)
                    hpEl.classList.add('split');
                    hpEl.innerHTML = `${statIcon('Health.png', 'HP')}<span><b class="hp-cur">${hpLeft}</b><b class="hp-max">/${maxHp}</b></span>`;
                } else {
                    hpEl.innerHTML = `${statIcon('Health.png', 'HP')}<span>${hpLeft}</span>`;
                    if (dmg > 0 || maxHp < baseHp) hpEl.classList.add('debuffed');           // Schaden oder verringertes Leben: rot
                    else if (maxHp > baseHp) hpEl.classList.add('buffed');                    // erhöhtes Leben: grün
                }
                if (hpLeft < 0) hpEl.classList.add('overkill');
                statsBar.appendChild(hpEl);
            } else if (card.type === 'Weapon') {
                const atkEl = el('div', 'cfx-stat-badge lean');
                const wAtk = (card.atk || 0) + (card.tempAtkBonus || 0);
                atkEl.innerHTML = `${statIcon('Melee.png', 'ATK')}<span>${wAtk}</span>`;
                if (card.b && wAtk > (card.b.atk || 0)) atkEl.classList.add('buffed');
                statsBar.appendChild(atkEl);
                const strikeEl = el('div', 'cfx-stat-badge right');
                strikeEl.innerHTML = `${statIcon('Strike.png', 'STRIKE')}<span>${card.strike || 0}</span>`;
                statsBar.appendChild(strikeEl);
            } else if (card.type === 'Armor') {
                const defEl = el('div', 'cfx-stat-badge right def-badge');                       // Rüstung: DEF unten rechts
                defEl.innerHTML = `${statIcon('Armor.png', 'DEF')}<span>${card.def || 0}</span>`;
                statsBar.appendChild(defEl);
            }
            face.appendChild(statsBar);
        }
        
        // Zähler (counters) auf Karten im Spiel – Locations: capture/honor/arena; ATK/DEF-Zähler stecken schon in den Werten
        const cnt = card.counters && Object.entries(card.counters).filter(([k, n]) => n > 0 && k !== 'atk1' && k !== 'def');
        if (cnt && cnt.length) {
            const box = el('div', 'cfx-counters');
            for (const [k, n] of cnt) {
                const ch = el('div', 'cfx-counter' + (COUNTER_ICONS[k] ? '' : ' generic'));
                ch.title = `${n} ${k} counter${n === 1 ? '' : 's'}`;
                ch.innerHTML = `<img src="icons/counters/${COUNTER_ICONS[k] || 'generic'}.webp" alt=""><span>${n}</span>`;
                box.appendChild(ch);
            }
            face.appendChild(box);
        }
        // opts.imgSrc: fest vorgegebenes Bild (Bild-Test-Szene)
        // Bildqualität (Einstellung je Bereich): Karten im Spiel / Handkarten; Zoom- und Booster-Modi wählen selbst
        const mode = opts.imageMode || (card.flipped && (card.horseman || card.nxQuarter) ? 'back' : 'ea');   // Naxxramas: umgedrehte Horsemen und Quarters zeigen ihre Rückseite
        const q = opts.imgQ || ((mode === 'ea' || mode === 'back') && typeof imgQ === 'function' ? imgQ(isField ? 'field' : 'hand') : undefined);
        const cands = opts.imgSrc ? [opts.imgSrc] : (typeof getImageCandidates === 'function') ? getImageCandidates(card.cu || card.id, mode, q) : [`AZEROTH-${card.id}-EA.png`];
        const imgKey = (card.cu || card.id) + '|' + cands[0];
        const img = new Image();
        img.className = 'card-image-layer';
        img.alt = card.name || '';
        img.draggable = false;
        const known = IMG_OK.get(imgKey);
        if (known) {
            // Schon einmal geladen: sofort sichtbar, synchron dekodieren (kein Einblenden, kein Aufblitzen)
            img.decoding = 'sync';
            face.classList.add('has-img');
            img.src = known;
        } else {
            img.decoding = 'async';
            let i = 0;
            img.onload = () => { face.classList.add('has-img'); IMG_OK.set(imgKey, img.src); };
            img.onerror = () => { i++; if (i < cands.length) img.src = cands[i]; else img.remove(); };
            img.src = cands[0];
        }
        face.appendChild(img);
        if (typeof cardLangHook === 'function') cardLangHook(img, face);                  // übersetzte Karten (cardlang.js)
        // Aktuelle Kosten auf der Hand (opts.costNow): Plakette genau über dem gedruckten Kostensymbol
        // (normale Karte oben links, Extended Art links an der Namensleiste: Klasse img-ea)
        const costBase = opts.costBase !== undefined ? opts.costBase : card.cost;          // Quests: Abschlusskosten (Symbol "!")
        if (isField) { const ea = () => face.classList.toggle('img-ea', /\(EA\)|%28EA%29/.test(img.src)); queueMicrotask(ea); img.addEventListener('load', ea); }   // Kompakt-Test: Ausschnitt je Bildart
        if (opts.costNow !== undefined && costBase !== undefined && opts.costNow !== costBase) {
            const cb = el('div', 'cfx-cost-now ' + (opts.costNow < costBase ? 'down' : 'up')); cb.textContent = opts.costNow;
            face.appendChild(cb);
            const markEa = () => face.classList.toggle('img-ea', /\(EA\)|%28EA%29/.test(img.src));
            if (known) markEa(); else img.addEventListener('load', markEa);
        }
        // Rüstungssets, deren Extended-Art-Bild keinen DEF-Wert zeigt (Nutzer 14.12.2026): DEF-Plakette an der Stelle des gedruckten Werts,
        // nur wenn wirklich das EA-Bild geladen ist und keine Wertleiste (Spielfeld) daneben steht. Zeigt den aktuellen Wert.
        if (EA_NO_DEF.has(card.upgradedFrom || card.id) && !face.querySelector('.cfx-stats-bar')) {
            const dp = el('div', 'cfx-def-print'); dp.innerHTML = `<span>${card.def || 0}</span>`; dp.title = 'DEF';
            const base = CARDS[card.cu || card.upgradedFrom || card.id];
            if (base && (card.def || 0) > (base.def || 0)) dp.classList.add('up'); else if (base && (card.def || 0) < (base.def || 0)) dp.classList.add('down');
            face.appendChild(dp);
            const markEa = () => face.classList.toggle('def-ea', /\(EA\)|%28EA%29/.test(img.src));
            if (known) markEa(); else img.addEventListener('load', markEa);
        }
        // Bekannte Abweichung vom Kartentext (CARD_ISSUES): Warnzeichen auf der Karte
        if (typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[card.id]) {
            const iss = el('div', 'cfx-issue'); iss.textContent = '⚠'; iss.title = tr('Nicht vollständig umgesetzt: ') + tr(CARD_ISSUES[card.id]);
            face.appendChild(iss);
        }

        // Angepasste Karte (customcards.js): Plakette und Kennung für das nachgereichte Bild
        if (card.cu && typeof cuBadge === 'function') { face.dataset.cu = card.cu; if (mode === 'back') face.dataset.cuBack = 1; face.appendChild(cuBadge(card.cu)); const done = () => face.classList.toggle('cu-done', /^blob:/.test(img.src)); done(); img.addEventListener('load', done); }

        if (card.free && typeof cuFreeBadge === 'function') { face.dataset.cu = card.id; face.appendChild(cuFreeBadge()); }

        // Treasure Cards (Raid-Loot: TREASURE_SETS in cards15.js) sind immer Foil – feste Foil-Art je Karte, damit sie beim Neuzeichnen nicht wechselt
        const treasure = TREASURE_SETS.has(card.set) && !card.isToken;
        const foilClass = forceFoil !== null ? forceFoil : treasure ? ['n1', 'n5'][card.id % 2] : (card.isFoil && (typeof foilOn !== 'function' || foilOn()) ? randomFoil() : null);   // Optionen → Zufällige Foils (Treasure immer)
        if (foilClass) { const foil = el('div', `cfx-foil ${foilClass}`); face.appendChild(foil); }
        face.appendChild(el('div', 'cfx-glare'));

        // Damage Mask
        if (card.hasDamageMask && !opts.noDamage && (card.maskTest || typeof dmgOn !== 'function' || dmgOn())) {   // Optionen → Gebrauchsspuren (Masken-Test zeigt sie immer)
            const mask = document.createElement("img");
            const maskNum = card.maskId || 1;
            const maskName = maskFile(maskNum), maskNameUp = maskName.replace('damaged', 'Damaged');
            const maskPaths = [`cards/${maskName}`, maskName, `cards/${maskNameUp}`, maskNameUp];
            let mIdx = 0;
            mask.className = "damage-mask";
            mask.alt = "";
            mask.decoding = 'sync';
            if (card.maskStyle && card.maskStyle !== 'none') mask.style.transform = card.maskStyle;
            mask.style.opacity = card.maskOpacity !== undefined ? card.maskOpacity : 1;
            
            const maskKey = 'mask|' + maskNum;
            const knownMask = IMG_OK.get(maskKey);
            if (knownMask) mask.src = knownMask;
            else {
                mask.onload = () => IMG_OK.set(maskKey, mask.src);
                mask.onerror = () => {
                    mIdx++;
                    if (mIdx < maskPaths.length) mask.src = maskPaths[mIdx];
                    else { console.warn(`${maskName} in keinem Pfad gefunden!`); mask.remove(); }
                };
                mask.src = maskPaths[0];
            }
            face.appendChild(mask);
        }

        // Roguelike-Aufwertung: violetter Rahmen und der Effekt als eingedrucktes Feld, immer an derselben Stelle: unten im Bild direkt
        // über dem Typbalken (Nutzer 27.12.2026 – vorher je nach Karte an drei verschiedenen Stellen)
        const upEff = card.upgradeEffect && typeof RL !== 'undefined' && RL.EFFECTS && RL.EFFECTS[card.upgradeEffect];
        // Roguelike-Regel (RL_NOFAC, engine.js): Hinweis im selben Feld wie eine Aufwertung – im Roguelike-Menü (rlCtx) und in der Partie (G.rl)
        const noFacId = +(card.upgradedFrom || baseCardId(card.id));
        const noFac = typeof RL_NOFAC !== 'undefined' && RL_NOFAC.has(noFacId) && (card.rlCtx || (typeof G !== 'undefined' && G && G.rl));
        // Token als echte Karte (makeToken mit der ID einer normalen Karte, z. B. Elite "Grunt-Nachschub"): Hinweis "Token" im selben Feld
        // (Nutzer 27.12.2026). Offizielle Token-Karten tragen "Token" schon im Kartentext.
        const realTok = card.isToken && CARDS[baseCardId(card.id)] && !CARDS[baseCardId(card.id)].isToken;
        const notes = [upEff ? tr(upEff.text) : '', noFac ? tr(rlNoFacText(noFacId)) : '', realTok ? tr('Token') : ''].filter(Boolean);
        if (upEff) face.classList.add('rl-up');                                               // violetter Rahmen nur bei Aufwertung
        if (notes.length) {
            const up = el('div', 'card-up-text');
            up.textContent = notes.join(' · ');
            face.appendChild(up);
        }

        wrap.addEventListener('wheel', (e) => {
            if (!card.hasDamageMask) return;
            const maskEl = wrap.querySelector('.damage-mask');
            if (!maskEl) return;
            e.preventDefault(); e.stopPropagation();
            let currentOpacity = parseFloat(maskEl.style.opacity);
            if (isNaN(currentOpacity)) currentOpacity = 1;
            const step = 0.05;
            let newOpacity = e.deltaY > 0 ? currentOpacity - step : currentOpacity + step;
            newOpacity = Math.max(0, Math.min(1, newOpacity));
            maskEl.style.opacity = newOpacity;
            card.maskOpacity = newOpacity;
            if (S.live && S.live.wrap === wrap && S.live.clone) {
                const previewMask = S.live.clone.querySelector('.damage-mask');
                if (previewMask) previewMask.style.opacity = newOpacity;
            }
        }, { passive: false });

        return wrap;
    }
    window.createCardDOM = createCardDOM;
    // Kartenbilder vorladen (Raid-Start): dieselben Kandidaten wie createCardDOM (Modus 'ea', Qualität Spielfeld und Hand),
    // das geladene Bild landet in IMG_OK – die Karte erscheint dann beim Aufdecken sofort. ids in Wunsch-Reihenfolge.
    // onProgress(fertig, gesamt); Ergebnis: Promise, erfüllt, wenn alle geladen oder endgültig fehlgeschlagen sind.
    window.preloadCardImages = (ids, onProgress) => {
        const jobs = [], seen = new Set();
        const qs = typeof imgQ === 'function' ? [...new Set([imgQ('field'), imgQ('hand')])] : [undefined];
        for (const id of ids) for (const q of qs) {
            if (typeof getImageCandidates !== 'function') break;
            const cands = getImageCandidates(id, 'ea', q); if (!cands.length) continue;
            const key = id + '|' + cands[0];
            if (seen.has(key) || IMG_OK.has(key)) continue;
            seen.add(key); jobs.push({ key, cands });
        }
        const total = jobs.length; let done = 0, next = 0;
        if (onProgress) onProgress(0, total);
        if (!total) return Promise.resolve();
        return new Promise(res => {
            const fin = () => { done++; if (onProgress) onProgress(done, total); if (done === total) res(); else run(); };
            const run = () => {
                if (next >= total) return;
                const { key, cands } = jobs[next++]; let i = 0;
                const img = new Image(); img.decoding = 'async';
                img.onload = () => { IMG_OK.set(key, img.src); fin(); };
                img.onerror = () => { if (typeof imgFailed === 'function') imgFailed(img.src); if (++i < cands.length) img.src = cands[i]; else fin(); };
                img.src = cands[0];
            };
            for (let k = 0; k < Math.min(12, total); k++) run();                           // höchstens 12 Anfragen gleichzeitig
        });
    };

    const S = { live: null, pv: null, last: null, raf: 0 };
    const VARS = ['--rx', '--ry', '--lift', '--mx', '--my', '--h'];
    function ensurePreview() {
        if (S.pv) return S.pv;
        const pv = el('div', 'card-wrapper');
        pv.id = 'cfx-preview';
        pv.appendChild(el('div', 'cfx-rot'));
        document.body.appendChild(pv);
        S.pv = pv;
        return pv;
    }
    // Breite der Zoom-Karte: Einstellung (Höhe in % der Bildschirmhöhe, Debug-Menü „Zoom-Karte: Größe einstellen“), sonst automatisch
    const ZOOM_KEY = 'wow_tcg_zoom_h';
    function zoomPct() { try { const v = parseFloat(localStorage.getItem(ZOOM_KEY)); return v >= 20 && v <= 100 ? v : null; } catch (e) { return null; } }
    function zoomW() {
        const pct = zoomPct();
        if (pct) return Math.round(Math.min(window.innerHeight * pct / 100 / 1.4, window.innerWidth * 0.6));
        return Math.round(Math.min(440, window.innerHeight * 0.86 / 1.4, window.innerWidth * 0.45));
    }
    window.zoomCardW = zoomW; window.zoomCardPct = zoomPct; window.ZOOM_SIZE_KEY = ZOOM_KEY;
    // Einstellen der Größe: solange aktiv, steht eine Zoom-Karte in der Bildschirmmitte (eine echte Vorschau über einer Karte hat Vorrang)
    const D = { on: false };
    function demoCard() {
        const g = typeof G !== 'undefined' && G;
        if (g && g.p1) { const c = g.p1.hand.find(x => x.type !== 'Hero') || g.p1.allies[0] || g.p1.hero; if (c) return c; }
        const id = Object.keys(CARDS).find(k => CARDS[k].type === 'Ally' && !CARDS[k].isToken);
        return id ? { ...CARDS[id], id: +id } : null;
    }
    function showDemo() {
        if (!D.on || S.live) return;
        const c = demoCard(); if (!c) return;
        const pv = ensurePreview();
        const node = createCardDOM(c, false, null, { imageMode: c.type === 'Hero' || (typeof useScans === 'function' && useScans()) ? 'full' : 'eaBig' });   // 'eaBig' ignoriert Scans
        pv.firstChild.replaceChildren(node.querySelector('.cfx-tilt'));
        setBack(pv, null);
        const W = zoomW(), H = Math.round(W * 1.4);
        pv.style.setProperty('--cw', W + 'px');
        pv.style.left = Math.round((window.innerWidth - W) / 2) + 'px';
        pv.style.top = Math.max(0, Math.round((window.innerHeight - H) / 2)) + 'px';
        hideKeywords();
        pv.style.display = 'block'; pv.classList.add('show');
    }
    window.zoomDemo = (on) => {
        D.on = !!on;
        if (D.on) showDemo();
        else if (!S.live && S.pv) { S.pv.classList.remove('show'); S.pv.style.display = 'none'; }
    };
    // Helden mit Text auf der Rückseite ("[Back]: …", u. a. Deckbau-Regeln der Dämonen-Helden, Sets icecrown, elements …):
    // Rückseite rechts neben der Zoom-Karte – sonst sieht man diesen Text nirgends (das kleine Bild zeigt nur eine Seite)
    const BACK_GAP = 12;
    const hasBackText = id => { const cd = CARDS[id]; return !!cd && cd.type === 'Hero' && /\[Back\]/.test(cd.text || ''); };
    // Übernommene Kräfte (Hesriana, Skullchewer, Shade of Aran …): die Karte, deren Kräfte die Karte im Spiel gerade hat, steht an derselben Stelle
    function borrowedId(uid) {
        const g = typeof G !== 'undefined' && G; if (!g || !uid || typeof findCharacter !== 'function') return null;
        const c = findCharacter(g, uid); if (!c) return null;
        if (c.hes11 && typeof hesrianaOk === 'function' && hesrianaOk(g, c)) return c.hes11.id;
        return c.cookie19 && c.cookie19.length === 1 ? c.cookie19[0] : null;
    }
    function setBack(pv, id, uid) {
        let b = pv.querySelector('.cfx-back');
        const bor = borrowedId(uid);
        if ((!bor && !hasBackText(id)) || typeof getImageCandidates !== 'function') { if (b) b.hidden = true; pv._back = false; return; }
        if (!b) { b = el('div', 'cfx-back'); b.appendChild(el('img')); pv.appendChild(b); }
        const img = b.firstChild, list = bor ? getImageCandidates(bor, 'full', imgQ('zoom')).concat(getImageCandidates(bor, 'ea'))
            : getImageCandidates(id, 'back', imgQ('zoom')).filter(u => /%20\(Back\)\.\w+(\?|$)/.test(u));
        if (!bor && typeof CU !== 'undefined' && CU.is(id)) { const u = cuImg(id, true); if (u) list.push(u); }                        // eigener Held (customcards_ui.js)
        if (typeof hrCandidates === 'function') list.unshift(...(bor ? hrCandidates(bor) : hrCandidates(id, undefined, true)));
        if (!list.length) { b.hidden = true; pv._back = false; return; }
        let k = 0;
        img.onerror = () => { imgFailed(img.src); if (++k < list.length) img.src = list[k]; else { b.hidden = true; pv._back = false; if (S.live) placePreview(S.live); } };
        img.src = list[0]; b.hidden = false; pv._back = true;
    }
    function placePreview(L) {
        const pv = S.pv;
        const r = (L.anchor || L.wrap.querySelector('.cfx-rot')).getBoundingClientRect();
        const W = zoomW();
        const H = Math.round(W * 1.4);
        pv.style.setProperty('--cw', W + 'px');
        // Rückseite: gleich groß, bei Platzmangel kleiner; unter halber Breite gar nicht (dann nur die Vorderseite)
        const BW = pv._back ? Math.min(W, window.innerWidth - W - BACK_GAP - 16) : 0, two = BW >= W * 0.5;
        const b = pv.querySelector('.cfx-back'); if (b) { b.style.display = two ? '' : 'none'; if (two) b.style.setProperty('--bw', BW + 'px'); }
        const TW = two ? W + BACK_GAP + BW : W;
        const roomR = window.innerWidth - r.right, roomL = r.left;
        // Touch: lieber links neben die Karte (die rechte Hand verdeckt sonst die Zoom-Karte), solange dort Platz ist
        let x = (S.touch && roomL >= TW + 22) ? r.left - 14 - TW : (roomR >= roomL) ? r.right + 14 : r.left - 14 - TW;
        x = clamp(x, 8, window.innerWidth - TW - 8);
        const y = clamp(r.top + r.height / 2 - H / 2, 8, window.innerHeight - H - 8);
        pv.style.left = x + 'px';
        pv.style.top = y + 'px';
        placeKeywords(x, y, TW, x >= r.right);
    }
    // Keyword-Kästen neben der Zoom-Karte (auf der vom Original abgewandten Seite, sonst auf der anderen)
    function ensureKw() {
        let k = document.getElementById('kw-boxes');
        if (!k) { k = el('div'); k.id = 'kw-boxes'; document.body.appendChild(k); }
        return k;
    }
    function fillKeywords(meta) {
        const k = ensureKw();
        const list = !meta.fd && typeof cardKeywords === 'function' ? cardKeywords(meta.uid, meta.cardId) : [];
        const issue = typeof CARD_ISSUES !== 'undefined' && (CARD_ISSUES[meta.cardId] && tr(CARD_ISSUES[meta.cardId]));
        const cu = typeof CU !== 'undefined' && CU.is(meta.cardId) ? `<div class="kw-box"><div class="kw-name">${escH(CU.isNew(meta.cardId) ? tr('Eigene Karte') : tr('Angepasste Karte'))}</div><div class="kw-text">${escH(CU.isNew(meta.cardId) ? tr('Selbst gebaut, kein Original.') : cuDiffText(meta.cardId))}</div></div>` : '';
        k.innerHTML = cu + (issue ? tr`<div class="kw-box kw-issue"><div class="kw-name">⚠ Nicht vollständig umgesetzt</div><div class="kw-text">${escH(issue)}</div></div>` : '')
            + list.map(kw => `<div class="kw-box"><div class="kw-name">${escH(kw.name)}</div><div class="kw-text">${escH(kw.text)}</div></div>`).join('');
        k.style.display = list.length || issue || cu ? 'flex' : 'none';
    }
    function placeKeywords(x, y, W, previewRightOfCard) {
        const k = document.getElementById('kw-boxes'); if (!k || k.style.display === 'none') return;
        const KW = 240, gap = 12;
        let kx = previewRightOfCard ? x + W + gap : x - gap - KW;
        if (kx + KW > window.innerWidth - 8) kx = x - gap - KW;
        if (kx < 8) kx = x + W + gap;
        k.style.left = clamp(kx, 8, window.innerWidth - KW - 8) + 'px';
        k.style.top = y + 'px';
    }
    function hideKeywords() { const k = document.getElementById('kw-boxes'); if (k) k.classList.remove('show'); }
    function localPos(wrap, e) {
        const r = wrap.getBoundingClientRect();
        if (wrap.classList.contains('is-exhausted')) {
            const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            return { x: clamp(dy / r.width + 0.5, 0, 1), y: clamp(-dx / r.height + 0.5, 0, 1) };
        }
        return { x: clamp((e.clientX - r.left) / r.width, 0, 1), y: clamp((e.clientY - r.top) / r.height, 0, 1) };
    }
    function applyFx(node, L, now, maxTilt, lift) {
        const dx = (L.x - 0.5) * 2, dy = (L.y - 0.5) * 2;
        // Nur geänderte Werte setzen: jede gesetzte Variable lässt den Stil der ganzen Karte neu berechnen
        // (ruht der Finger, wäre das sonst in jedem Frame ~2 ms auf dem Tablet)
        const v = [(-dy * maxTilt * L.h).toFixed(2) + 'deg', (dx * maxTilt * L.h).toFixed(2) + 'deg', (-L.h * lift).toFixed(2) + 'px',
            (L.x * 100).toFixed(1) + '%', (L.y * 100).toFixed(1) + '%', L.h.toFixed(3)];
        // Kippen (--rx/--ry/--lift, in cards.css als nicht vererbt registriert) an der Karte; Lichtpunkt (--mx/--my/--h) nur an
        // Glanz und Foil – sonst berechnet jede Änderung den Stil aller Kind-Elemente der Karte neu (Tablet: ~1,5 ms pro Bild)
        const last = node._fxv || (node._fxv = []);
        const fx = node._fxEls || (node._fxEls = [...node.querySelectorAll('.cfx-glare, .cfx-foil')]);
        for (let i = 0; i < 6; i++) if (last[i] !== v[i]) {
            last[i] = v[i];
            if (i < 3) node.style.setProperty(VARS[i], v[i]); else fx.forEach(e => e.style.setProperty(VARS[i], v[i]));
        }
    }
    function clearFx(node) {
        if (!node) return; node.classList.remove('cfx-live'); node._fxv = null;
        VARS.forEach(v => node.style.removeProperty(v));
        (node._fxEls || []).forEach(e => VARS.forEach(v => e.style.removeProperty(v))); node._fxEls = null;
    }
    function finish(L) { clearFx(L.tilt); if (S.live === L) { S.live = null; hideKeywords(); if (S.pv) { S.pv.classList.remove('show'); S.pv.style.display = 'none'; } showDemo(); } }
    function tick(now) {
        const L = S.live;
        if (!L) { S.raf = 0; return; }
        // Neu gezeichnet (Aktion im Spiel): Vorschau an die neue Karte mit derselben Kennung hängen statt zu schließen
        if (L.anchor) { if (!L.anchor.isConnected && !L.releasing) release(); }             // Listenzeile weg (Liste neu gezeichnet)
        else if (!L.wrap.isConnected && !L.releasing) { const n = sameCard(L.wrap); if (n) adopt(L, n); else release(); }
        // Nachziehen nach Zeit statt je Frame (ausgelegt auf 60 Hz): bei 90/120/144 Hz gleich schnell und gleich weich
        const f = Math.min(4, Math.max(0, (now - (L.tPrev || now - 16.667)) / 16.667)); L.tPrev = now;
        const kxy = 1 - Math.pow(1 - 0.22, f), kh = 1 - Math.pow(1 - 0.18, f);
        L.x += (L.tx - L.x) * kxy; L.y += (L.ty - L.y) * kxy; L.h += ((L.releasing ? 0 : 1) - L.h) * kh;
        applyFx(L.tilt, L, now, 7, L.lift);
        if (L.clone && !L.releasing) applyFx(L.clone, L, now, 13, 0);
        if (L.releasing && L.h < 0.01) { finish(L); S.raf = 0; return; }
        S.raf = requestAnimationFrame(tick);
    }
    function sameCard(old) {
        const uid = old.dataset.uid; if (!uid || uid === 'undefined') return null;
        return [...document.querySelectorAll(`.card-wrapper[data-uid="${CSS.escape(uid)}"]`)].find(e => e !== S.pv && !e.classList.contains('no-fx') && e.querySelector('.cfx-tilt')) || null;
    }
    function adopt(L, n) {
        clearFx(L.tilt);
        L.wrap = n; L.tilt = n.querySelector('.cfx-tilt'); L.tilt.classList.add('cfx-live');
        placePreview(L);
        if (T.wrap) T.wrap = n;                                                           // Touch: gedrückt gehaltene Karte
    }
    function release() { const L = S.live; if (!L || L.releasing) return; L.releasing = true; L.tx = 0.5; L.ty = 0.5; hideKeywords(); if (S.pv) S.pv.classList.remove('show'); }
    // anchor: Element, das keine Karte ist (Zeile der Deck-Liste u. a.) – Vorschau daneben, Kippen nach der Maus über dem Element
    function enter(wrap, anchor) {
        if (S.live) finish(S.live);
        const tilt = wrap.querySelector('.cfx-tilt');
        if (!tilt || !wrap._cfx) return;
        const meta = wrap._cfx;
        const spin = (S.last && S.last.uid === meta.uid) ? S.last.spin : Math.random() * 360;
        S.last = { uid: meta.uid, spin };
        const pv = ensurePreview();
        const clone = tilt.cloneNode(true);
        const sb = clone.querySelector('.cfx-stats-bar'); if (sb) sb.remove();
        const pimg = clone.querySelector('.card-image-layer');
        if (!meta.fd) clone.querySelectorAll('.cfx-fd-mini, .cfx-fd-cost').forEach(n => n.remove());   // eigene verdeckte Karte: groß nur die echte Karte
        // Die Kopie erbt keinen onload-Handler: war das Bild der Karte beim Kopieren noch nicht geladen, fehlte ihr "has-img"
        // und das Bild blieb unsichtbar (opacity 0) – die Zoom-Karte zeigte nur Text. Sichtbar schalten, sobald ein Bild da ist.
        const cface = clone.querySelector('.card-visual');
        if (pimg && cface) { const ok = () => { if (pimg.naturalWidth) cface.classList.add('has-img'); }; pimg.addEventListener('load', ok); ok(); }
        if (pimg && cface && typeof cardLangHook === 'function') cardLangHook(pimg, cface);
        if (pimg && meta.fd) pimg.src = meta.fd;                                          // verdeckte Karte des Gegners
        if (pimg && meta.cardId != null && typeof getImageCandidates === 'function') {
            // Vorschau in derselben Variante wie die kleine Karte (das tatsächlich geladene Bild entscheidet):
            // Extended Art → große Extended Art, sonst das normale Bild. Geflippte Helden zeigen hier die Vorderseite,
            // damit man die benutzte Flip-Kraft nachlesen kann.
            const shown = decodeURI((tilt.querySelector('.card-image-layer') || {}).src || '');
            const list = meta.previewMode === 'ea' || / \(EA\)\.\w+(\?|$)/.test(shown) ? getImageCandidates(meta.cardId, 'eaBig')
                : getImageCandidates(meta.cardId, 'full').concat(getImageCandidates(meta.cardId, 'ea'));
            if (typeof hrCandidates === 'function') list.unshift(...hrCandidates(meta.cardId));   // High-Res-Zoom (Optionen); sonst wie bisher
            let k = 0; const probe = new Image(); probe.fetchPriority = 'high';
            if (/ \(Back\)\.\w+(\?|$)/.test(shown)) pimg.style.visibility = 'hidden';            // Rückseite nicht kurz aufblitzen lassen
            // Erst fertig dekodieren, dann tauschen: bis dahin bleibt das kleine Bild stehen (die Karte wird „scharfgestellt“),
            // statt dass das große Bild beim Zeichnen dekodiert wird und Vorschau samt Kippen hängt (Tablet)
            const swap = () => { pimg.src = probe.src; pimg.style.visibility = ''; };
            // (höchstens 300 ms warten: decode() kann in verborgenen Seiten liegen bleiben)
            probe.onload = () => { if (probe.decode) Promise.race([probe.decode(), new Promise(r => setTimeout(r, 300))]).then(swap, swap); else swap(); };
            probe.onerror = () => { imgFailed(probe.src); k++; if (k < list.length) probe.src = list[k]; };
            probe.src = list[0];
        }
        pv.firstChild.replaceChildren(clone);
        setBack(pv, meta.cardId, meta.uid);
        clone.classList.add('cfx-live');
        tilt.classList.add('cfx-live');
        pv.style.display = 'block';
        const L = { wrap, tilt, clone, x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, h: 0, spin, seed: meta.seed, t0: performance.now(), releasing: false, lift: wrap.classList.contains('hand-card') ? 14 : 8, anchor: anchor || null };
        S.live = L;
        fillKeywords(meta);
        placePreview(L);
        void pv.offsetWidth;
        pv.classList.add('show');
        const kw = document.getElementById('kw-boxes'); if (kw && kw.style.display !== 'none') kw.classList.add('show');
        if (typeof sfx !== 'undefined' && sfx && sfx.play) sfx.play('hover');
        if (!S.raf) S.raf = requestAnimationFrame(tick);
    }
    document.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const t = e.target;
        const A = S.live && !S.live.releasing && S.live.anchor;
        if (A) {                                                                           // Vorschau zu einer Listenzeile: folgt der Maus über der Zeile
            if (A.isConnected && A.contains(t)) { const p = localPos(A, e); S.live.tx = p.x; S.live.ty = p.y; if (!S.raf) S.raf = requestAnimationFrame(tick); return; }
            release();
        }
        const w = (t && t.closest) ? t.closest('.card-wrapper:not(#cfx-preview):not(.no-fx)') : null;
        const cur = S.live && !S.live.releasing ? S.live.wrap : null;
        if (w !== cur) { if (S.live && !S.live.releasing) release(); if (w) enter(w); }
        if (w && S.live && S.live.wrap === w) { const p = localPos(w, e); S.live.tx = p.x; S.live.ty = p.y; }
        if (S.live && !S.raf) S.raf = requestAnimationFrame(tick);
    }, { passive: true });
    // Dieselbe Zoom-Karte (3D, Größe, Keywords) für Elemente, die keine Karte sind: Deck-Liste im Deck-Builder, Coach
    window.cardPreview = {
        show(cardId, anchor) {
            if (!CARDS[cardId] || !anchor) return;
            // Zuerst das kleine Bild – dasselbe wie im Zeilen-Ausschnitt der Deckliste, also meist schon geladen und dekodiert:
            // die Zoom-Karte steht sofort, das große Bild ersetzt es, sobald es dekodiert ist (enter)
            // Mit Original-Scans keine Extended Art erzwingen ('ea' → 'eaBig' ignoriert die Einstellung): die Vorschau
            // folgt dann dem tatsächlich geladenen Bild (Scan → großer Scan)
            const scans = typeof useScans === 'function' && useScans();
            const node = createCardDOM({ ...CARDS[cardId], uid: 'pv_' + cardId }, false, null, { previewMode: scans ? null : 'ea', imgQ: 'small' });
            enter(node, anchor);
        },
        hide() { if (S.live && S.live.anchor) release(); }
    };
    document.addEventListener('pointerdown', () => { if (S.live) release(); }, true);
    // Ziehen beginnt: Zoom weg – außer beim eingebauten Ziehen des Handy-Browsers während Gedrückthalten (wird in ui.js blockiert)
    document.addEventListener('dragstart', (e) => { if (e.isTrusted && T.wrap) return; if (S.live) finish(S.live); }, true);
    // Touch (kein Hover): Tippen wirkt wie ein Klick; Gedrückthalten zeigt die Zoom-Karte, bis der Finger losgelassen wird.
    // Fingerzittern bewegt nichts; erst ein deutliches Losziehen startet das Ziehen der Karte (ui.js, touchZoomShown).
    // Nach dem Zoom löst das Loslassen keinen Klick aus.
    const T = { timer: 0, wrap: null, x: 0, y: 0, shown: false, eatClick: false };
    const HOLD_MS = 380, MOVE_PX = 16;
    window.touchZoomShown = () => T.shown;
    // Ziehen beginnt (ui.js): Zoom-Timer stoppen, offenen Zoom schließen – Zoom und Ziehen nie gleichzeitig
    window.touchZoomCancel = () => { clearTimeout(T.timer); T.wrap = null; if (T.shown) { T.shown = false; release(); } };
    // Zoom offen: Finger über der gehaltenen Karte kippt die Zoom-Karte in 3D wie die Maus (Finger darüber = innerhalb)
    window.touchZoomInside = (x, y) => {
        if (!T.shown || !S.live) return false;
        const r = S.live.wrap.getBoundingClientRect(), m = 10;
        return x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m;
    };
    const touchTilt = (x, y) => {
        const L = S.live; if (!T.shown || !L || L.releasing) return;
        const p = localPos(L.wrap, { clientX: x, clientY: y }); L.tx = p.x; L.ty = p.y;
        if (!S.raf) S.raf = requestAnimationFrame(tick);
    };
    const touchEnd = () => { clearTimeout(T.timer); if (T.shown) { release(); T.eatClick = true; setTimeout(() => { T.eatClick = false; }, 450); } T.shown = false; T.wrap = null; };
    document.addEventListener('pointerdown', (e) => {
        S.touch = e.pointerType === 'touch';                                              // letzte Eingabe: Touch → Zoom-Karte links (placePreview)
        if (e.pointerType !== 'touch') return;
        const w = e.target && e.target.closest ? e.target.closest('.card-wrapper:not(#cfx-preview):not(.no-fx)') : null;
        clearTimeout(T.timer); T.wrap = w; T.shown = false; T.x = e.clientX; T.y = e.clientY;
        if (w) T.timer = setTimeout(() => { if (T.wrap === w && w.isConnected) { enter(w); T.shown = true; touchTilt(T.x, T.y); } }, HOLD_MS);
    }, { passive: true });
    document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'touch' || !T.wrap) return;
        if (T.shown) { touchTilt(e.clientX, e.clientY); return; }                         // Zoom offen: bleibt bis zum Loslassen, kippt mit
        if (Math.hypot(e.clientX - T.x, e.clientY - T.y) > MOVE_PX) { clearTimeout(T.timer); T.wrap = null; }
    }, { passive: true });
    // Manche Handy-Browser brechen die Pointer-Events beim langen Drücken ab – Touch-Events laufen weiter
    document.addEventListener('touchmove', (e) => { if (T.shown && e.touches.length) touchTilt(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    document.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') touchEnd(); }, { passive: true });
    // Bricht der Browser die Berührung ab (z. B. beim langen Drücken), bleibt ein offener Zoom bis zum echten Loslassen (touchend)
    document.addEventListener('pointercancel', (e) => { if (e.pointerType === 'touch' && !T.shown) touchEnd(); }, { passive: true });
    document.addEventListener('touchend', (e) => { if (T.shown && !e.touches.length) touchEnd(); }, { passive: true });
    document.addEventListener('click', (e) => { if (T.eatClick) { T.eatClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('contextmenu', (e) => { if (e.target && e.target.closest && e.target.closest('.card-wrapper')) e.preventDefault(); });
    document.documentElement.addEventListener('mouseleave', () => { if (!T.shown) release(); });
    window.addEventListener('blur', () => { if (!T.shown) release(); });
    window.addEventListener('resize', () => { if (S.live) placePreview(S.live); else showDemo(); });
})();