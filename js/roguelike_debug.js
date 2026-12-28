// ============================================================================
// ROGUELIKE-DEBUGGALERIE – rein additive Nachschlage-UI.
// Zeigt alle Artefakte, Ereignisse und Gegner-Decks (Reiter Kartenaufwertungen entfernt, Nutzer 15.12.2026).
// Wird NICHT von der Engine oder vom normalen Spiel verwendet.
// ============================================================================
(function () {
    'use strict';
    const R = window.RL = window.RL || {};
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const state = { tab: 'artifacts', q: '', arch: 'all', cat: 'all', rar: 'all', limit: 36, scen: 'all', evcat: 'all' };
    let overlay = null;
    let searchTimer = 0;


    function openDebug(tab) {
        if (tab) state.tab = tab;
        if (overlay) overlay.remove();
        overlay = document.createElement('div');
        overlay.className = 'rl-overlay rl-debug';
        overlay.innerHTML = `<div class="rl-overlay-box rl-dbg-box">
            <div class="rl-overlay-head">
                <h2>${tr('Galerie')} <small id="rl-dbg-count"></small></h2>
                <button class="rl-btn small danger" data-close>×</button>
            </div>
            <div class="rl-dbg-tabs">
                <button class="rl-dbg-tab" data-tab="artifacts">Artefakte</button>
                <button class="rl-dbg-tab" data-tab="events">${tr('Ereignisse')}</button>
                <button class="rl-dbg-tab" id="rl-dbg-enemies" title="Öffnet die Deck-Übersicht mit allen festen Gegner-Decks (bearbeitbar)">Gegner-Decks</button>
            </div>
            <div class="rl-dbg-toolbar">
                <input type="search" id="rl-dbg-search" placeholder="Suchen (Name, Text, ID) …" autocomplete="off">
                <select id="rl-dbg-arch" class="rl-dbg-select"></select>
                <select id="rl-dbg-cat" class="rl-dbg-select"></select>
                <select id="rl-dbg-rar" class="rl-dbg-select">
                    <option value="all">${esc(tr('Alle Seltenheiten'))}</option>${R.RARITY_KEYS.map(k => `<option value="${k}">${esc(tr(R.RARITY_NAMES[k]))}</option>`).join('')}
                </select>
            </div>
            <div class="rl-dbg-info" id="rl-dbg-info"></div>
            <div class="rl-dbg-content" id="rl-dbg-content"></div>
        </div>`;
        document.body.appendChild(overlay);
        overlay.querySelector('[data-close]').onclick = close;
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        overlay.querySelectorAll('.rl-dbg-tab').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; state.limit = 36; render(); });
        overlay.querySelector('#rl-dbg-enemies').onclick = openEnemyDecks;
        const search = overlay.querySelector('#rl-dbg-search');
        search.value = state.q;
        search.oninput = () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => { state.q = search.value; state.limit = 36; render(); }, 120);
        };
        // Reiter Ereignisse: die beiden Auswahllisten filtern Szenario bzw. Art
        overlay.querySelector('#rl-dbg-arch').onchange = e => { if (state.tab === 'events') state.scen = e.target.value; else state.arch = e.target.value; state.limit = 36; render(); };
        overlay.querySelector('#rl-dbg-cat').onchange = e => { if (state.tab === 'events') state.evcat = e.target.value; else state.cat = e.target.value; state.limit = 36; render(); };
        // Artefakte: Filter nach Seltenheit (Nutzer 15.12.2026, ersetzt den Akt-Filter)
        overlay.querySelector('#rl-dbg-rar').onchange = e => { state.rar = e.target.value; state.limit = 36; render(); };
        render();
        setTimeout(() => { try { search.focus(); } catch (e) { } }, 60);
    }

    function close() { if (overlay) { overlay.remove(); overlay = null; } }

    // Gegner-Decks (Nutzer 15.12.2026): alle festen Decks, mit denen im Roguelike gespielt wird – je Szenario normale Kämpfe bzw.
    // Anführer, Elites, Boss (R.enemyDeckEntries) –, angezeigt in der normalen Deck-Übersicht. Klick öffnet das Deck im Deck-Builder
    // (regelfrei): Karten und Held ändern, speichern (js/rl_enemy_decks.js, mit dem Commit für alle), „Original“ stellt das Deck aus
    // roguelike_data.js her. ✎ = bearbeitet.
    function openEnemyDecks() {
        if (typeof openDeckOverview !== 'function') return;
        const groups = R.enemyDeckEntries(), byKey = {};
        const label = e => (e.kind === 'boss' ? 'Boss: ' : '') + tr(e.name) + (e.elite ? ' (Elite)' : '');
        const list = groups.map(g => ({ head: `${tr('Szenario')} ${g.sid} · ${tr(g.name)}`, decks: g.decks.map(e => {
            const h = CARDS[e.obj.hero]; byKey[e.key] = e;
            return { id: 'rl_dbg_' + e.key, key: e.key, name: label(e) + (R.enemyDeckEdited(e.key) ? ' ✎' : ''), hero: h.id, class: h.class, faction: h.faction, cards: e.obj.deck.slice() };
        }) }));
        // Bearbeiten nur über den lokalen Spiel-Server (R.canEditEnemyDecks); sonst zeigt ein Klick die Kartenliste, „Zurück“ zur Übersicht
        const edit = R.canEditEnemyDecks();
        openDeckOverview({ title: edit ? tr('Gegner-Decks (Klick: bearbeiten, ✎ = bearbeitet)') : tr('Gegner-Decks'), list, zIndex: 99800,
            pick: d => { const e = byKey[d.key]; if (edit) editEnemyDeck(e, label(e)); else if (R.showCardList) R.showCardList(label(e), e.obj.deck.slice(), openEnemyDecks); } });
    }
    function editEnemyDeck(e, name) {
        if (!e || typeof openEnemyDeckBuilder !== 'function') return;
        openEnemyDeckBuilder({ id: 'rl_dbg_' + e.key, hero: e.obj.hero, name, cards: e.obj.deck.slice() }, {
            save: (hero, cards) => R.saveEnemyDeck(e.key, hero, cards),
            reset: () => R.saveEnemyDeck(e.key, null).then(ok => ok && { hero: e.obj.hero, cards: e.obj.deck.slice() }),
            edited: () => R.enemyDeckEdited(e.key),
            onClose: openEnemyDecks
        });
    }
    R.openEnemyDecks = openEnemyDecks;

    function render() {
        if (!overlay) return;
        const isEv = state.tab === 'events';
        overlay.querySelectorAll('.rl-dbg-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
        const archSel = overlay.querySelector('#rl-dbg-arch');
        const catSel = overlay.querySelector('#rl-dbg-cat');
        archSel.style.display = isEv ? '' : 'none';
        overlay.querySelector('#rl-dbg-rar').style.display = isEv ? 'none' : '';
        if (isEv) {
            const scens = R.SCENARIOS.concat(R.FINALES).filter(sc => R.EVENTS.some(e => e.scen && e.scen.includes(sc.id)));
            archSel.innerHTML = `<option value="all">${esc(tr('Alle Szenarien'))}</option>` + scens.map(sc => `<option value="${esc(sc.id)}">${esc(sc.id + ' · ' + tr(sc.name))}</option>`).join('');
            archSel.value = state.scen;
            catSel.innerHTML = `<option value="all">${esc(tr('Alle Arten'))}</option>` + Object.keys(R.EVENT_CATS).map(k => `<option value="${k}">${esc(tr(R.EVENT_CATS[k].label))}</option>`).join('');
            catSel.value = state.evcat;
            renderEvents(overlay.querySelector('#rl-dbg-content'), state.q.trim().toLowerCase());
            return;
        }
        const cats = [...new Set(R.ARTIFACTS.concat(R.BOSS_ARTIFACTS || []).map(a => R.artCategory(a)))].sort((a, b) => a.localeCompare(b, 'de'));
        catSel.innerHTML = '<option value="all">Alle Kategorien</option>' + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
        catSel.value = state.cat;
        overlay.querySelector('#rl-dbg-rar').value = state.rar;
        const q = state.q.trim().toLowerCase();
        const content = overlay.querySelector('#rl-dbg-content');
        renderArtifacts(content, q);
    }

    function renderArtifacts(content, q) {
        const rows = R.ARTIFACTS.concat(R.BOSS_ARTIFACTS || []).filter(a => {
            if (state.cat !== 'all' && R.artCategory(a) !== state.cat) return false;
            if (state.rar !== 'all' && R.artRarityKey(a) !== state.rar) return false;
            if (!q) return true;
            return (a.name + ' ' + a.text + ' ' + a.id + ' ' + R.artCategory(a)).toLowerCase().includes(q);
        }).slice().sort((a, b) => R.artCategory(a).localeCompare(R.artCategory(b), 'de') || String(a.name).localeCompare(String(b.name), 'de'));
        const shown = rows.slice(0, state.limit);
        overlay.querySelector('#rl-dbg-count').textContent = (R.ARTIFACTS.length + (R.BOSS_ARTIFACTS || []).length) + ' Artefakte';
        const cats = new Set(rows.map(a => R.artCategory(a)));
        overlay.querySelector('#rl-dbg-info').innerHTML = `Zeige <b>${shown.length}</b> von <b>${rows.length}</b> Artefakten in <b>${cats.size}</b> Kategorien` + (state.rar !== 'all' ? ` (${esc(tr(R.RARITY_NAMES[state.rar]))})` : '') + '.';
        content.innerHTML = '';
        if (!rows.length) { content.innerHTML = '<p class="rl-dbg-empty">Keine Treffer.</p>'; return; }
        const grid = document.createElement('div'); grid.className = 'rl-dbg-artgrid';
        for (const a of shown) {
            const cls = R.classByKey((R.CLASSES.find(c => c.art === a.id) || {}).key || '');
            const el = document.createElement('div');
            el.className = 'rl-dbg-art rq-' + R.artRarityKey(a);
            el.innerHTML = `<div class="rl-dbg-arthead"><span class="rl-dbg-articon">${R.artIconHtml(a)}</span>
                <div><b>${esc(a.name)}</b><small>${esc(R.artCategory(a))} · <span class="rl-dbg-rq">${esc(R.artRarityName(a))}</span>${a.price ? ' · ' + a.price + ' 🪙' : ''}</small></div></div>
                ${cls ? `<div class="rl-dbg-artacts">Startartefakt ${esc(cls.name)}</div>` : ''}
                <p>${esc(a.text)}</p>
                <div class="rl-dbg-artid">#${esc(a.id)}</div>`;
            grid.appendChild(el);
        }
        content.appendChild(grid);
        if (rows.length > shown.length) {
            const more = document.createElement('button');
            more.className = 'rl-btn ghost rl-dbg-more';
            more.textContent = `Weitere ${Math.min(36, rows.length - shown.length)} anzeigen (${shown.length}/${rows.length})`;
            more.onclick = () => { state.limit += 36; render(); };
            content.appendChild(more);
        }
    }

    // Ereignisse (Nutzer 15.12.2026): je Szenario alle Ereignisse mit Art, Text und allen Wahlmöglichkeiten („Wahl > Wirkung“),
    // Folgestufen (stage) eingerückt darunter. Nur ansehen.
    function evChoicesHtml(choices) {
        return '<ul class="rl-dbg-evch">' + (choices || []).map(c => {
            let hint = tr(c.hint || '');
            if (c.removeCost) { let p = '?'; try { p = R.removeCost(null, 'event'); } catch (e) { } hint = hint.replace('{0}', p); }
            const stage = (c.do || []).find(st => st.t === 'stage');
            return `<li><b>${esc(tr(c.label))}</b> &gt; ${esc(hint)}${stage ? `<div class="rl-dbg-evstage">${esc(tr(stage.text || ''))}</div>` + evChoicesHtml(stage.choices) : ''}</li>`;
        }).join('') + '</ul>';
    }
    function renderEvents(content, q) {
        const txt = c => [c.label, c.hint, ...(c.do || []).flatMap(st => [st.title, st.text, st.hint, st.winText, st.loseText, ...(st.choices || []).flatMap(txt)])];
        const rows = R.EVENTS.filter(e => {
            if (state.scen !== 'all' && !(e.scen || []).includes(state.scen)) return false;
            if (state.evcat !== 'all' && e.cat !== state.evcat) return false;
            if (!q) return true;
            return [e.title, e.text, ...e.choices.flatMap(txt)].filter(Boolean).map(s => s + ' ' + tr(s)).join(' ').toLowerCase().includes(q);
        });
        overlay.querySelector('#rl-dbg-count').textContent = tr`${R.EVENTS.length} Ereignisse`;
        overlay.querySelector('#rl-dbg-info').innerHTML = esc(tr`${rows.length} Ereignisse. Auf der Karte ist nur die Art zu sehen, der Inhalt erst beim Betreten.`);
        content.innerHTML = '';
        if (!rows.length) { content.innerHTML = `<p class="rl-dbg-empty">${esc(tr('Keine Treffer.'))}</p>`; return; }
        for (const sc of R.SCENARIOS.concat(R.FINALES)) {
            const list = rows.filter(e => (e.scen || []).includes(sc.id)); if (!list.length) continue;
            content.insertAdjacentHTML('beforeend', `<h3 class="rl-dbg-evhead">${esc(sc.id + ' · ' + tr(sc.name))} <small>${list.length}</small></h3>`);
            const grid = document.createElement('div'); grid.className = 'rl-dbg-artgrid';
            for (const e of list) {
                const cat = R.EVENT_CATS[e.cat];
                const el = document.createElement('div'); el.className = 'rl-dbg-art rl-dbg-ev';
                el.innerHTML = `<div class="rl-dbg-arthead"><span class="rl-dbg-articon">${cat ? `<img src="WoW Icon Pack/${encodeURI(cat.img)}" alt="">` : esc(e.icon || '')}</span>
                    <div><b>${esc(e.icon || '')} ${esc(tr(e.title))}</b><small>${esc(cat ? tr(cat.label) : '')}</small></div></div>
                    <p>${esc(tr(e.text))}</p>${evChoicesHtml(e.choices)}<div class="rl-dbg-artid">#${esc(e.id)}</div>`;
                grid.appendChild(el);
            }
            content.appendChild(grid);
        }
    }

    // Kein Eintrag im Hauptmenü: die Galerie öffnen die Knöpfe „Galerie“ im Roguelike-Startbildschirm und im Run-HUD (roguelike.js)
    R.openDebug = openDebug;
    R.debugGallery = { open: openDebug, close, state };
})();
