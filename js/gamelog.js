// ============================================================================
// DETAIL-LOG (nur Englisch, Debug-Werkzeug): zeichnet in echten Partien (s.real) alles auf – Aktionen, Kette, Prioritäten,
// Entscheidungen (Mensch und CPU samt Bewertungen), Ereignisse, Schaden, Zustandsänderungen (Diff), Zugübersichten, JS-Fehler.
// Die Aufzeichnung läuft immer (auch im normalen Log-Modus): wenige hundert Objekte je Zug, nur in der echten Partie –
// KI-Kopien und Simulationen (real=false) schreiben nichts. Angezeigt wird erst, wenn das Detail-Fenster offen ist.
// Lokal (localhost über .claude/serve.ps1) landet jede Partie als Textdatei in reports/logs/ (Zugwechsel und Spielende);
// anderswo (Cloudflare) nur über "Copy" / "Export". Verdeckte Informationen (Hand, Deck, verdeckte Ressourcen, Optionen
// einer Entscheidung) tragen hid=Spieler: im Fenster für andere während der Partie maskiert, in der Datei vollständig.
// Engine-Haken: D(s, …) in engine.js (Aktionen, Entscheidungen, Kette, Schaden, Zugschritte), Zustands-Diff in process().
// ============================================================================
const DLOG = { cur: null, max: 60000, seq: 0, panel: null, shown: 0, flushT: null, saveT: null, inL: false };
const DL_EN = t => (typeof I18N_EN !== 'undefined' && I18N_EN[t]) || t;
const DL_PL = pid => 'P' + pid;
function dlUid(u) { return u && !/^hero_/.test(u) ? '#' + String(u).slice(-4) : ''; }   // Helden sind eindeutig
function dlName(s, uid) {
    if (!uid) return '-';
    try { const l = locate(s, uid); if (l && l.c) return l.c.name + dlUid(uid); } catch (e) {}
    const c = typeof findCharacter === 'function' ? findCharacter(s, uid) : null; if (c) return c.name + dlUid(uid);
    for (const it of [...(s.chain || []), s.chainPrep].filter(Boolean)) { const k = it.card || it.res; if (k && k.uid === uid) return k.name + dlUid(uid); }   // gerade auf der Kette
    return '?' + dlUid(uid);
}
function dlCard(c) { return c ? (c.name || (CARDS[c.id] || {}).name || '?') + dlUid(c.uid) : '-'; }

// Neue Partie erkennen: der Zustand trägt eine Log-Kennung (überlebt Rückgängig und Online-Sicht, Kopien sind ohnehin nicht real)
function dlFor(s) {
    if (!s) return null;
    if (!s.logId) s.logId = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (DLOG.cur && DLOG.cur.id === s.logId) return DLOG.cur;
    if (DLOG.cur && !DLOG.cur.saved) dlSave(true);
    if (DLOG.cur && !DLOG.cur.uploaded && DLOG.cur.rows.length > 50) dlUpload(DLOG.cur);   // abgebrochene Partie
    const t0 = Date.now(), d = new Date(t0), z = n => String(n).padStart(2, '0');
    const g = DLOG.cur = { id: s.logId, t0, rows: [], snap: null, chainIds: [], flags: new Set(), ended: false, saved: false, dropped: 0,
        stamp: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}` };
    DLOG.shown = 0; if (DLOG.panel) DLOG.panel.innerHTML = '';
    try { g.header = dlHeader(s); } catch (e) { g.header = 'header failed: ' + e.message; }
    try { g.viewers = s.online ? [1] : allPl(s).map(p => p.id); g.mode = dlModeName(s); } catch (e) {}
    dlPing(s);
    return g;
}
// Meldet dem Betreiber anonym Partiestarts und gespeicherte Decks (server/pages/functions/ping.js -> lokaler Monitor).
// Nur auf der echten Website (https, nicht lokal); auf einem Gerät abschalten: localStorage.setItem('wowtcgNoPing', '1').
// Die Android-App (https://appassets.androidplatform.net/, nur im Gerät) meldet direkt an die Website (no-cors, daher text/plain);
// relativ landete /ping im Asset-Loader der App und kam nie an.
const WOW_SITE = 'https://wowtcg.pages.dev';
const wowApp = () => typeof location !== 'undefined' && location.hostname === 'appassets.androidplatform.net';
function wowPost(path, body, gz) {
    if (wowApp()) return fetch(WOW_SITE + path, { method: 'POST', mode: 'no-cors', keepalive: !gz, headers: { 'Content-Type': 'text/plain' }, body });
    return fetch(path, { method: 'POST', keepalive: !gz, headers: { 'Content-Type': gz ? 'application/gzip' : 'application/json' }, body });
}
function wowPing(data) {
    try {
        if (typeof location === 'undefined' || location.protocol !== 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
        if (localStorage.getItem('wowtcgNoPing')) return;
        wowPost('/ping', JSON.stringify(data)).catch(() => {});
    } catch (e) {}
}
function dlModeName(s) { return s.raid ? 'Raid' : s.rl ? 'Roguelike' : s.online ? 'Online' : s.hotseat ? 'Hotseat' : !(s.humans || []).length ? 'CPU vs CPU' : 'gegen CPU'; }
function dlPing(s) {
    if (!s.real || s.online && s.spectate || allPl(s).some(p => p.cu)) return;            // Partien mit angepassten Karten zählen nicht
    const mode = dlModeName(s);
    try { wowPing({ kind: 'game', mode, heroes: allPl(s).map(p => p.hero.name + ((s.humans || []).includes(p.id) ? ' (Mensch)' : '')), lang: typeof LANG !== 'undefined' ? LANG : '' }); } catch (e) {}
}
// Partie-Log an den Betreiber (Option „Partie-Logs senden“, Standard an): beim Spielende, bei 🐞 und bei abgebrochenen
// Partien. Wie beim Export ohne verdeckte Karten des Online-Gegners; gzip, nach R2 über server/pages/functions/plog.js.
const LOG_SEND_KEY = 'wowtcgNoLogs';
function dlUploadOn() {
    try { return location.protocol === 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !localStorage.getItem(LOG_SEND_KEY); } catch (e) { return false; }
}
function dlUpload(g, bug) {
    try {
        if (!g || !g.rows.length || !dlUploadOn() || typeof CompressionStream === 'undefined') return false;
        g.uploaded = true;
        const text = dlogText(g, { viewers: g.viewers || null });
        const gz = new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip')));
        const q = `id=${encodeURIComponent(g.id)}&mode=${encodeURIComponent(g.mode || '?')}&turn=${g.rows[g.rows.length - 1].n | 0}&end=${g.ended ? 1 : 0}&bug=${bug ? 1 : 0}`;
        gz.arrayBuffer().then(b => { if (b.byteLength < 4e6) wowPost('/plog?' + q, b, true).catch(() => {}); }).catch(() => {});
        return true;
    } catch (e) { return false; }
}
const PING_DECKS = {};   // je Deck höchstens alle 10 Minuten melden (Speichern passiert oft)
function deckPing(deck) {
    try {
        if (!deck || CU.inDeck(deck) || Date.now() - (PING_DECKS[deck.id] || 0) < 600000) return;
        PING_DECKS[deck.id] = Date.now();
        const n = {}; deck.cards.forEach(id => n[id] = (n[id] || 0) + 1);
        const cards = Object.keys(n).map(id => `${n[id]}x ${(CARDS[id] || {}).name || id}`).sort((a, b) => a.slice(a.indexOf(' ')).localeCompare(b.slice(b.indexOf(' '))));
        wowPing({ kind: 'deck', hero: (CARDS[deck.hero] || {}).name || deck.hero, name: deck.name, count: deck.cards.length, cards });
    } catch (e) {}
}
function dlHeader(s) {
    const pl = allPl(s), ver = (typeof document !== 'undefined' && document.querySelector) ? ((document.querySelector('script[src*="engine.js"]') || {}).src || '').replace(/^.*\?v=/, '') : '';
    const mode = s.raid ? 'raid' : s.rl ? 'roguelike' : s.online ? 'online' : s.hotseat ? 'hotseat' : s.spectate ? 'cpu-vs-cpu' : (s.humans || []).length ? 'vs-cpu' : 'sim';
    const lines = [`WoW TCG detailed log · ${new Date().toISOString()} · build ${ver || '?'} · mode ${mode}${s.strand ? ' (strand)' : ''}${s.wsg ? ' (warsong)' : ''}${s.agm ? ' (arena)' : ''}`,
        `lang ${typeof LANG !== 'undefined' ? LANG : '?'} · difficulty ${typeof cpuDifficulty === 'function' ? cpuDifficulty() : '?'} · humans [${(s.humans || []).join(',')}] · start player ${DL_PL(s.activePlayer)}`];   // vorläufig: ausgelost wird erst nach dem Austeilen (dlHead setzt den echten ein)
    for (const p of pl) {
        const ctl = (s.humans || []).includes(p.id) ? 'human' : 'CPU', per = p.aiPlan && p.aiPlan.persona ? ` persona ${p.aiPlan.persona}` : '';
        const ids = {}; p.deck.forEach(id => ids[id] = (ids[id] || 0) + 1); p.hand.forEach(c => ids[c.id] = (ids[c.id] || 0) + 1);
        const list = Object.keys(ids).map(id => `${ids[id]}x ${(CARDS[id] || {}).name || id}`).sort((a, b) => a.slice(a.indexOf(' ')).localeCompare(b.slice(b.indexOf(' '))));
        lines.push(`${DL_PL(p.id)} = ${p.hero.name} [${p.hero.id}] (${ctl}${per}) · deck ${p.deck.length + p.hand.length} cards`);
        lines.push(`   decklist (hidden P${p.id}): ${list.join(', ')}`);
    }
    return lines.join('\n');
}
// Eine Zeile. cat: kurze Kategorie (act, ai, ask, pick, chain, res, prio, evt, dmg, diff, turn, phase, log, ui, err, end)
// o.pid: wem sie gehört, o.hid: verdeckt für alle außer diesem Spieler, o.pub: öffentliche Fassung dafür
function dlog(s, cat, msg, o) {
    try {
        const g = dlFor(s); if (!g) return;
        if (g.rows.length >= DLOG.max) { g.dropped++; return; }
        if ((s.turn || 0) <= 1) g.startAp = s.activePlayer;   // Zugspieler in Zug 1 = Startspieler (das Los fällt erst nach dem Austeilen)
        g.rows.push({ t: Date.now() - g.t0, n: s.turn || 0, ap: s.activePlayer, ph: s.phase || '', c: cat, m: msg, pid: o && o.pid || 0, hid: o && o.hid || 0, pub: o && o.pub || null });
        dlSchedule();
    } catch (e) { /* das Log darf das Spiel nie stören */ }
}
// Zeilen von außerhalb der Engine (Oberfläche, Rückgängig, Online-Gast): an die laufende Partie hängen
function dlogUi(msg, cls, pid) {
    if (DLOG.inL || !msg || typeof G === 'undefined' || !G || !G.real) return;
    dlog(G, cls === 'log-hit' ? 'ui!' : 'ui', String(msg), { pid });
}

// ---------------------------------------------------------------- Beschreibungen
function dlAction(s, a, pid) {
    const p = getPlayer(s, pid), tg = a.targets && a.targets.flat().length ? ' -> ' + a.targets.map(t => t.map(u => dlName(s, u)).join(' + ')).join(' | ') : '';
    const xm = (a.x !== undefined && a.x !== null ? ` X=${a.x}` : '') + (a.mode !== undefined ? ` mode=${a.mode}` : '') + (a.free ? ' (free)' : '');
    switch (a.type) {
        case 'PLAY_CARD': {
            let c = null, from = 'hand';
            if (a.gyUid) { const l = locate(s, a.gyUid); c = l && l.c; from = String(a.gyUid).startsWith('deck:') ? 'deck top' : (l ? l.zone : '?'); if (!c && String(a.gyUid).startsWith('deck:')) { const o = getPlayer(s, +String(a.gyUid).slice(5)); c = o && o.deck.length ? CARDS[o.deck[o.deck.length - 1]] : null; } }
            else c = p.hand[a.handIdx];
            const known = c && typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[c.id] ? ' ⚠known issue (CARD_ISSUES)' : '';
            return { m: `PLAY ${dlCard(c)} [${c ? c.type : '?'}${c && c.cost !== undefined ? ' cost ' + c.cost : ''}${c ? ' id ' + c.id : ''}] from ${from}${xm}${tg}${known}` };
        }
        case 'ACTIVATE': { const src = findCharacter(s, a.srcUid); let pw = null; try { pw = getPower(s, src, a.key); } catch (e) {}
            return { m: `ACTIVATE ${dlName(s, a.srcUid)} power "${DL_EN((pw && (pw.label || pw.text)) || a.key)}" [${a.key}]${xm}${tg}` }; }
        case 'ATTACK': return { m: `${a.sabotage ? 'SABOTAGE' : 'ATTACK'} ${dlName(s, a.attackerUid)} -> ${dlName(s, a.defenderUid)}` };
        case 'PLACE_RESOURCE': {
            const c = a.fromDeckTop ? { name: (CARDS[p.deck[p.deck.length - 1]] || {}).name } : p.hand[a.handIdx];
            const m = `RESOURCE ${a.faceUp ? 'face up' : 'face down'}: ${dlCard(c)}${a.fromDeckTop ? ' (from deck top)' : ''}`;
            return a.faceUp ? { m } : { m, hid: pid, pub: `RESOURCE face down` };
        }
        case 'COMPLETE_QUEST': { const r = typeof questResOf === 'function' ? questResOf(s, p, a) : null; return { m: `COMPLETE QUEST ${dlCard(r && r.card)}` }; }
        case 'COMPLETE_QUEST_ZONE': return { m: `COMPLETE QUEST ${dlName(s, a.uid)} (from other zone)` };
        case 'CHOOSE': {
            const d = s.pending, o = d && d.opts ? d.opts.find(x => typeof sameV === 'function' ? sameV(x.v, a.v) : x.v === a.v) : null;
            return { m: `CHOOSE "${o ? DL_EN(String(o.label)) : JSON.stringify(a.v)}"${d ? ` for "${DL_EN(String(d.prompt || ''))}"` : ''}`, hid: pid, pub: 'CHOOSE (hidden)' };
        }
        case 'PASS': return { m: 'PASS' };
        case 'END_TURN': {
            // Für die CPU-Auswertung (bin/logcheck.js): was beim Zugende noch möglich gewesen wäre
            let left = '';
            try { const la = getLegalActions(s, pid), rdy = p.resources.filter(r => !r.exhausted).length;
                const play = la.filter(x => x.type === 'PLAY_CARD').length, att = la.filter(x => x.type === 'ATTACK' && !x.sabotage && atkOf(s, findCharacter(s, x.attackerUid), {}) > 0).length, act = la.filter(x => x.type === 'ACTIVATE').length;
                // Spielbare Karten ohne Instants (die hält die CPU absichtlich für den Gegnerzug zurück): echte Kandidaten für verschenkte Züge
                const main = [...new Set(la.filter(x => x.type === 'PLAY_CARD' && x.handIdx !== undefined && !x.gyUid).map(x => p.hand[x.handIdx]).filter(c => c && !c.instant).map(c => c.name))];
                left = ` · unused: ready res ${rdy}, playable ${play}, attacks ${att}, powers ${act}${la.some(x => x.type === 'PLACE_RESOURCE') ? ', resource not placed' : ''}; non-instant ${main.length}${main.length ? ': ' + main.join(', ') : ''}`; } catch (e) {}
            return { m: 'END TURN (pass in action phase)' + left };
        }
    }
    return { m: a.type + ' ' + JSON.stringify(a) };
}
function dlChainDesc(s, it) {
    if (!it) return '-';
    if (it.kind === 'card') return `card ${dlCard(it.card)}` + (it.x !== undefined && it.x !== null ? ` X=${it.x}` : '');
    if (it.kind === 'proposal') return `attack ${dlName(s, it.att)} -> ${it.sabotage ? 'sabotage ' : ''}${dlName(s, it.def)}`;
    if (it.kind === 'resource') return it.faceUp ? `resource ${dlCard(it.res)} (face up)` : `resource (face down)`;
    return `${it.kind} ${DL_EN(it.srcName || '') || dlName(s, it.src)}${it.src ? dlUid(it.src) : ''}: ${DL_EN(it.label || 'power')}`;
}
function dlTargets(s, it) { return it && it.targets && it.targets.flat().length ? ' -> ' + it.targets.map(t => t.map(u => dlName(s, u)).join(' + ')).join(' | ') : ''; }
// Ereignisdaten lesbar: Karten-uids → Name#uid, Spieler → Pn, Karten → Name
function dlData(s, data) {
    if (!data || typeof data !== 'object') return data === undefined ? '' : String(data);
    const out = [];
    for (const k of Object.keys(data)) {
        const v = data[k]; if (v === undefined || v === null || v === false) continue;
        if (k === 'snap' && v && typeof v === 'object') { out.push(`card=${v.name || '?'}${dlUid(v.uid)}`); continue; }
        if (k === 'card' && v && typeof v === 'object') { out.push(`card=${dlCard(v)}`); continue; }
        if (/pid$|^pl$|^by$|^hp$/.test(k) && typeof v === 'number') { out.push(`${k}=${DL_PL(v)}`); continue; }
        if (typeof v === 'string' && /^([a-z]{1,3}_[a-z0-9]{6,}|hero_\d+)$/.test(v)) { out.push(`${k}=${dlName(s, v)}`); continue; }
        if (Array.isArray(v)) { if (!v.length) continue; out.push(`${k}=[${v.map(x => typeof x === 'string' && /^([a-z]{1,3}_|hero_)/.test(x) ? dlName(s, x) : (typeof x === 'object' ? JSON.stringify(x) : x)).join(', ')}]`); continue; }
        if (typeof v === 'object') { out.push(`${k}=${JSON.stringify(v).slice(0, 80)}`); continue; }
        out.push(`${k}=${v}`);
    }
    return out.join(' ');
}
// Ereignisse: verdeckte Teile (gezogene Karte, Hand verlassen) nur für den Besitzer
function dlEvt(s, name, data) {
    if (name === 'drew') { const p = data.pid; dlog(s, 'evt', `drew ${DL_PL(p)}: ${dlName(s, data.uid)}`, { pid: p, hid: p, pub: `drew ${DL_PL(p)}: 1 card` }); return; }
    if (name === 'handLeft') { const p = data.pid; dlog(s, 'evt', `handLeft ${DL_PL(p)}: ${dlName(s, data.uid)}`, { pid: p, hid: p, pub: `handLeft ${DL_PL(p)}` }); return; }
    dlog(s, 'evt', `${name} ${dlData(s, data)}`);
}

// ---------------------------------------------------------------- Zustands-Diff
// Momentaufnahme der sichtbaren Werte; Diff an jedem Ruhepunkt der Engine (Priorität, Ende von process) – fängt alles,
// was keine eigene Log-Zeile hat (Stat-Änderungen, Marken, Bereitmachen, Kontrollwechsel, Zonenwechsel …)
// Reine Buchführung der Engine (wer hat angegriffen/geschadet/gespielt …) – im Diff nur Rauschen
const DL_BOOK = /^(playedCard|hitBy|hitByHero|dealtDt|dealtDmg|attacked|allyHitHero|allyDied|equipDied|heroDmgTotal|heroCombatHero|heroCombatAlly|heroElemDmg|heroFatalAlly|heroHealed|heroFire|questDone|rfgPlayUid|fireAbilityBy|abil\d+)$/;
const dlEff = l => l.map(m => m.k).filter(k => k && !DL_BOOK.test(k)).join(',');
function dlSnap(s) {
    const cards = {}, pls = {};
    for (const e of inPlay(s)) {
        const c = e.c; if (!c || !c.uid) continue;
        const ch = isChar(c), cnt = c.counters && Object.keys(c.counters).length ? Object.keys(c.counters).filter(k => c.counters[k]).map(k => k + ':' + c.counters[k]).join(',') : '';
        cards[c.uid] = { n: c.name, z: e.zone, p: e.pid, x: !!c.exhausted, f: !!c.flipped, k: cnt, at: c.attachedTo || '', e: dlEff(c.tm || []),
            a: ch ? atkOf(s, c, {}) : (c.type === 'Weapon' ? weaponAtk(s, c, {}) : null), h: ch ? hpOf(s, c) : null, d: ch ? (c.damage || 0) : null };
    }
    for (const p of allPl(s)) pls[p.id] = { hand: p.hand.length, deck: p.deck.length, gy: p.graveyard.length, rfg: (p.removed || []).length,
        res: p.resources.length, rdy: p.resources.filter(r => !r.exhausted).length, up: p.resources.filter(r => r.faceUp).map(r => r.card.name).join(', '),
        // Zähler auf offenen Locations (Eye of the Storm …) und Spieler-Effekte "this turn" (nächster Schlag billiger, Schaden verhindern …)
        loc: p.resources.filter(r => r.faceUp && r.card && r.card.counters).map(r => Object.keys(r.card.counters).filter(k => r.card.counters[k]).map(k => r.card.name + ' ' + k + ':' + r.card.counters[k]).join(',')).filter(Boolean).join('; '),
        pe: dlEff((s.pe || []).filter(m => m.pid === p.id && !m.used)) };
    return { cards, pls };
}
function dlZoneOf(s, uid) {
    const l = locate(s, uid); if (!l) return 'gone (token/copy ceased to exist)';
    return `${l.zone}${l.pid ? ' of ' + DL_PL(l.pid) : ''}`;
}
function dlDiff(s) {
    try {
        if (!s || !s.real) return;
        const g = dlFor(s); if (!g) return;
        // Kette: neue Glieder
        const ids = (s.chain || []).map(it => it.id);
        for (const it of s.chain || []) if (!g.chainIds.includes(it.id)) {
            const hid = it.kind === 'resource' && !it.faceUp ? it.pl : 0;
            dlog(s, 'chain', `+ link ${ids.indexOf(it.id) + 1}: ${DL_PL(it.pl)} ${dlChainDesc(s, it)}${dlTargets(s, it)}${hid ? ' = ' + dlCard(it.res) : ''}`, { pid: it.pl, hid, pub: hid ? `+ link ${ids.indexOf(it.id) + 1}: ${DL_PL(it.pl)} resource (face down)` : null });
        }
        g.chainIds = ids;
        const now = dlSnap(s), old = g.snap; g.snap = now;
        if (!old) return;
        for (const u of Object.keys(now.cards)) {
            const a = old.cards[u], b = now.cards[u], nm = b.n + dlUid(u);
            if (!a) { dlog(s, 'diff', `+ ${nm} enters ${b.z} of ${DL_PL(b.p)}${b.a !== null ? ` (${b.a}/${b.h}${b.d ? ' dmg ' + b.d : ''})` : ''}${b.x ? ' exhausted' : ''}${b.at ? ' attached to ' + dlName(s, b.at) : ''}${b.k ? ' [' + b.k + ']' : ''}`, { pid: b.p }); continue; }
            const ch = [];
            if (a.p !== b.p) ch.push(`controller ${DL_PL(a.p)}->${DL_PL(b.p)}`);
            if (a.z !== b.z) ch.push(`zone ${a.z}->${b.z}`);
            if (a.a !== b.a) ch.push(`ATK ${a.a}->${b.a}`);
            if (a.h !== b.h) ch.push(`HP ${a.h}->${b.h}`);
            if (a.d !== b.d) ch.push(`damage ${a.d}->${b.d}${b.h !== null ? ` (${Math.max(0, b.h - b.d)} left)` : ''}`);
            if (a.x !== b.x) ch.push(b.x ? 'exhausted' : 'readied');
            if (a.f !== b.f) ch.push(b.f ? 'flipped' : 'unflipped');
            if (a.k !== b.k) ch.push(`counters [${a.k}]->[${b.k}]`);
            if (a.e !== b.e) ch.push(`effects [${a.e}]->[${b.e}]`);
            if (a.at !== b.at) ch.push(`attached ${a.at ? dlName(s, a.at) : '-'}->${b.at ? dlName(s, b.at) : '-'}`);
            if (ch.length) dlog(s, 'diff', `~ ${nm}: ${ch.join(', ')}`, { pid: b.p });
        }
        for (const u of Object.keys(old.cards)) if (!now.cards[u]) { const a = old.cards[u]; dlog(s, 'diff', `- ${a.n}${dlUid(u)} left ${a.z} of ${DL_PL(a.p)} -> ${dlZoneOf(s, u)}`, { pid: a.p }); }
        for (const pid of Object.keys(now.pls)) {
            const a = old.pls[pid], b = now.pls[pid]; if (!a) continue;
            const ch = [];
            for (const k of ['hand', 'deck', 'gy', 'rfg', 'res', 'rdy']) if (a[k] !== b[k]) ch.push(`${k === 'rdy' ? 'ready res' : k} ${a[k]}->${b[k]}`);
            if (a.up !== b.up) ch.push(`face-up res [${a.up}]->[${b.up}]`);
            if (a.loc !== b.loc) ch.push(`location counters [${a.loc}]->[${b.loc}]`);
            if (a.pe !== b.pe) ch.push(`player effects [${a.pe}]->[${b.pe}]`);
            if (ch.length) dlog(s, 'diff', `~ ${DL_PL(pid)}: ${ch.join(', ')}`, { pid: +pid });
        }
        dlCheck(s, g);
        if (s.gameOver && !g.ended) dlEnd(s);
    } catch (e) { try { dlog(s, 'err', 'log diff failed: ' + e.message); } catch (e2) {} }
}
// ---------------------------------------------------------------- Regel-Prüfungen (Invarianten)
// An Ruhepunkten (nichts in Warteschlange/Kette/Entscheidung) muss der Zustand regelkonform sein. Verstöße erscheinen als
// Kategorie 'rule!' – im Spiel rot, bin/logcheck.js sammelt sie. Jede Meldung einmal je Zug.
function dlFlag(s, g, key, msg) { const k = s.turn + '|' + key; if (g.flags.has(k)) return; g.flags.add(k); dlog(s, 'rule!', msg); }
function dlCheck(s, g) {
    if (s.gameOver || s.queue.length || s.chain.length || s.pending || (s.waitTrig || []).length || s.chainPrep) return;
    const seen = new Map(), uniq = {};
    const note = (c, where) => { if (!c || !c.uid) return; if (seen.has(c.uid) && seen.get(c.uid) !== where) dlFlag(s, g, 'dup' + c.uid, `RULE duplicate card instance ${dlCard(c)} in ${seen.get(c.uid)} and ${where} (engine bug: card copied instead of moved)`); else seen.set(c.uid, where); };
    for (const p of allPl(s)) {
        p.hand.forEach(c => note(c, `hand of P${p.id}`)); p.graveyard.forEach(c => note(c, `graveyard of P${p.id}`)); (p.removed || []).forEach(c => note(c, `removed of P${p.id}`));
        p.resources.forEach(r => r.card && !r.card.allyRes6 && note(r.card, `resources of P${p.id}`));
    }
    for (const e of inPlay(s)) {
        const c = e.c; if (!c || getPlayer(s, e.pid).out) continue;   // ausgeschiedene Raider: Held bleibt im Zustand, spielt aber nicht mehr mit
        if (!c.allyRes6 && !c.allyItem9) note(c, `${e.zone} of P${e.pid}`);
        if (isChar(c) && e.zone !== 'strand') {
            // Indestructible verhindert auch das Zerstören bei 0 Leben (Majordomo Executus hat im Raid gar keine Lebenspunkte)
            const hp = hpOf(s, c), immune = kwHas(s, c, 'forsaken') || isInvincible(s, c) || hasTM(s, c, 'rlNoLeave');
            if (hp <= 0 && !immune && !isIndestructible(s, c)) dlFlag(s, g, 'hp0' + c.uid, `RULE ${dlCard(c)} has ${hp} health but is still in play (CR 410.6a: characters with 0 health are destroyed)`);
            else if ((c.damage || 0) >= hp && hp > 0 && !immune && !isIndestructible(s, c) && !(FX[c.id] && FX[c.id].noFatal && active(s, c))) dlFlag(s, g, 'fatal' + c.uid, `RULE ${dlCard(c)} has fatal damage ${c.damage}/${hp} but is still in play (CR 410.6a pre-priority check)`);
            const a = atkOf(s, c, {}); if (a < 0) dlFlag(s, g, 'atk' + c.uid, `RULE ${dlCard(c)} has negative ATK ${a}`);
        }
        if (c.unique || (c.limitTags && c.limitTags.Unique)) (uniq[e.pid + '|' + c.name] = uniq[e.pid + '|' + c.name] || []).push(c);
    }
    for (const k in uniq) if (uniq[k].length > 1) dlFlag(s, g, 'uq' + k, `RULE uniqueness: P${k.split('|')[0]} controls ${uniq[k].length}x ${uniq[k][0].name} (CR 414.3a)`);
    // Höchste Erlaubnis dieses Zuges merken: verlässt z. B. Emerald Lifewarden nach der zweiten Ressource das Spiel, war das Legen trotzdem regelkonform
    const ra = resAllowance(s); if (g.resTurn !== s.turn) { g.resTurn = s.turn; g.resMax = ra; } else g.resMax = Math.max(g.resMax, ra);
    if ((s.resPlaced || 0) > g.resMax) dlFlag(s, g, 'res', `RULE P${s.activePlayer} placed ${s.resPlaced} resources this turn, allowed ${g.resMax} (CR 412.1)`);
    for (const p of allPl(s)) if (p.resources.filter(r => !r.exhausted).length > p.resources.length) dlFlag(s, g, 'rr' + p.id, `RULE P${p.id} ready resources exceed total`);
}
// Zugwechsel: der Spieler, dessen Zug endete, darf nicht über dem Handlimit sein (CR 415.4b, Wrap-up 503.2); die Kette ist leer
function dlTurnChecks(s, g) {
    const prev = g.lastAp ? getPlayer(s, g.lastAp) : null;
    if (prev && !prev.out && prev.hand.length > maxHandSize(s, prev)) dlFlag(s, g, 'hand' + prev.id, `RULE P${prev.id} ended turn with ${prev.hand.length} cards in hand, max ${maxHandSize(s, prev)} (CR 415.4b / 503.2)`);
    if (s.chain.length) dlFlag(s, g, 'chain', `RULE new turn starts with ${s.chain.length} link(s) on the chain`);
    g.lastAp = s.activePlayer;
}
// Übersicht beim Zugbeginn: Leben, Hand, Deck, Ressourcen, Party, Ausrüstung, laufende Effekte
function dlBoard(s) {
    const out = [];
    for (const p of allPl(s)) {
        if (p.out) { out.push(`  ${DL_PL(p.id)} eliminated`); continue; }
        const h = p.hero, st = c => `${c.name}${dlUid(c.uid)} ${atkOf(s, c, {})}/${hpOf(s, c)}${c.damage ? ' dmg ' + c.damage : ''}${c.exhausted ? ' (exh)' : ''}`;
        out.push(`  ${DL_PL(p.id)} ${h.name}${h.flipped ? ' (flipped)' : ''}: ${Math.max(0, hpOf(s, h) - (h.damage || 0))}/${hpOf(s, h)} HP · hand ${p.hand.length} · deck ${p.deck.length} · gy ${p.graveyard.length} · removed ${(p.removed || []).length} · resources ${p.resources.filter(r => !r.exhausted).length}/${p.resources.length}`);
        out.push(`     party: ${p.allies.map(st).join('; ') || '-'}`);
        const eq = [...h.weapons.map(w => `${w.name}${dlUid(w.uid)} ${weaponAtk(s, w, {})} ATK${w.exhausted ? ' (exh)' : ''}`), ...h.armors.filter(a => !a.allyItem9).map(a => `${a.name}${dlUid(a.uid)}${a.exhausted ? ' (exh)' : ''}`)];
        if (eq.length) out.push(`     equipment: ${eq.join('; ')}`);
        if ((p.ongoing || []).length) out.push(`     ongoing: ${p.ongoing.map(c => c.name + dlUid(c.uid) + (c.attachedTo ? ' @' + dlName(s, c.attachedTo) : '')).join('; ')}`);
        const up = p.resources.filter(r => r.faceUp); if (up.length) out.push(`     face-up resources: ${up.map(r => r.card.name + (r.exhausted ? ' (exh)' : '')).join('; ')}`);
    }
    return out.join('\n');
}
function dlTurn(s) {
    try {
        const p = getPlayer(s, s.activePlayer);
        dlTurnChecks(s, dlFor(s));
        dlog(s, 'turn', `===== TURN ${s.turn} · ${DL_PL(p.id)} ${p.hero.name} =====\n${dlBoard(s)}`, { pid: p.id });
        const hands = allPl(s).filter(x => !x.out).map(x => ({ x, m: `  hand ${DL_PL(x.id)}: ${x.hand.map(dlCard).join(', ') || '-'}` }));
        hands.forEach(h => dlog(s, 'turn', h.m, { pid: h.x.id, hid: h.x.id, pub: `  hand ${DL_PL(h.x.id)}: ${h.x.hand.length} cards` }));
        dlSave();
    } catch (e) { dlog(s, 'err', 'turn summary failed: ' + e.message); }
}
function dlEnd(s) {
    const g = dlFor(s); if (!g || g.ended) return;
    g.ended = true;
    // Ausgeschiedene Spieler als "out" (auch wenn der Held noch Leben hatte, z. B. von Volcanic Lair zerstört)
    const hpTxt = p => p.out ? 'out' : `${Math.max(0, hpOf(s, p.hero) - (p.hero.damage || 0))} HP`;
    let hp = ''; try { hp = allPl(s).map(p => `${DL_PL(p.id)} ${hpTxt(p)}`).join(', '); } catch (e) {}
    let win = s.winner ? DL_PL(s.winner) + ' ' + getPlayer(s, s.winner).hero.name : 'none (draw)';
    try {
        // Mehrspieler: es gewinnt ein Team (s.winner ist nur dessen Anführer, evtl. schon ausgeschieden) – Überlebende getrennt nennen
        const team = s.winnerTeam || (s.pids && s.winner ? teamOf(s, s.winner) : null);
        if (s.pids && team) win = `team ${team} · survivors ${allPl(s).filter(p => !p.out && teamOf(s, p.id) === team).map(p => `${DL_PL(p.id)} ${p.hero.name} ${hpTxt(p)}`).join(', ') || '-'}`;
    } catch (e) {}
    dlog(s, 'end', `GAME OVER · winner ${win} · turn ${s.turn} · ${hp}`);
    try { dlog(s, 'end', 'final board\n' + dlBoard(s)); } catch (e) {}
    dlSave(true);
    dlUpload(g);
}

// ---------------------------------------------------------------- Text
// opts.full: alles; sonst verdeckte Zeilen anderer Spieler maskiert (viewers = Spieler, die sie sehen dürfen)
function dlRowText(r, viewers) {
    const masked = r.hid && viewers && !viewers.includes(r.hid);
    const m = masked ? (r.pub || '(hidden)') : r.m;
    const t = (r.t / 1000).toFixed(1).padStart(7);
    return `${t}s T${String(r.n).padStart(2)} ${(r.ph || '').slice(0, 6).padEnd(6)} ${r.c.padEnd(5)} ${r.pid ? DL_PL(r.pid) : '  '} ${m}`;
}
function dlViewers(s, forExport) {
    if (!s) return null;
    const all = allPl(s).map(p => p.id);
    if (s.online) return [1];                                                                // online: nie fremde Hände (auch nicht im Export)
    if (forExport || s.gameOver || s.spectate || !(s.humans || []).length) return all;
    return s.humans.slice();
}
// Kopf mit dem echten Startspieler (beim Anlegen des Logs ist noch nicht ausgelost, siehe dlog)
function dlHead(g) { return g.startAp ? g.header.replace(/ · start player \S+/, ' · start player ' + DL_PL(g.startAp)) : g.header; }
function dlogText(g, o = {}) {
    g = g || DLOG.cur; if (!g) return '';
    const viewers = o.full ? null : o.viewers;
    const head = o.full || !viewers ? dlHead(g) : dlHead(g).split('\n').filter(l => !/decklist \(hidden P(\d+)\)/.test(l) || viewers.includes(+l.match(/hidden P(\d+)/)[1])).join('\n');
    return head + '\n' + (g.dropped ? `(${g.dropped} rows dropped: limit ${DLOG.max})\n` : '') + '\n' + g.rows.map(r => dlRowText(r, viewers)).join('\n') + '\n';
}

// ---------------------------------------------------------------- Lokal speichern (nur Entwicklungs-Server)
function dlLocal() {
    return typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && typeof fetch === 'function';
}
function dlFileName(g) {
    const hs = (g.header.match(/^P\d+ = ([^\[]+)\[/gm) || []).map(x => x.replace(/^P\d+ = /, '').replace(/\[$/, '').trim().replace(/[^A-Za-z0-9]+/g, '-').slice(0, 24));
    return `${g.stamp}_${hs.join('_vs_') || 'game'}_${g.id.slice(-4)}.txt`;
}
// Gespeichert wird beim Zugwechsel (gebündelt) und am Spielende; now=true sofort
function dlSave(now) {
    const g = DLOG.cur; if (!g || !g.rows.length || !dlLocal()) return;
    if (!now) { if (!DLOG.saveT) DLOG.saveT = setTimeout(() => { DLOG.saveT = null; dlSave(true); }, 1500); return; }
    clearTimeout(DLOG.saveT); DLOG.saveT = null;
    const text = dlogText(g, { full: true }), name = dlFileName(g);
    g.saved = g.ended;
    fetch('__log/' + name, { method: 'POST', body: text }).then(r => {
        // Älterer Server ohne __log/ (läuft seit dem Autostart): über den Speicherweg der Simulation (reports/sim/)
        if (!r.ok) return fetch('__save/gamelog_' + name.replace(/\.txt$/, '.json'), { method: 'POST', body: JSON.stringify({ text }) });
    }).catch(() => {});
}
if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pagehide', () => { if (DLOG.cur && !DLOG.cur.saved) dlSave(true); });
    // JS-Fehler und abgefangene Fehlermeldungen (console.error) gehören in den Detail-Log der laufenden Partie
    window.addEventListener('error', e => { if (typeof G !== 'undefined' && G && G.real) dlog(G, 'err', `JS error: ${e.message} @ ${(e.filename || '').replace(/^.*\//, '')}:${e.lineno}:${e.colno}${e.error && e.error.stack ? '\n' + e.error.stack : ''}`); });
    window.addEventListener('unhandledrejection', e => { if (typeof G !== 'undefined' && G && G.real) dlog(G, 'err', `unhandled rejection: ${e.reason && (e.reason.stack || e.reason.message) || e.reason}`); });
    if (typeof console !== 'undefined' && console.error && !console.error._dl) {
        const ce = console.error.bind(console), f = (...a) => { ce(...a); try { if (typeof G !== 'undefined' && G && G.real) dlog(G, 'err', a.map(x => x && x.stack ? x.stack : typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ').slice(0, 2000)); } catch (e) {} };
        f._dl = true; console.error = f;
    }
}

// ---------------------------------------------------------------- Fenster (Umschalter Standard / Detail)
function dlMode() { try { return localStorage.getItem('wow_tcg_log_mode') === 'detail' ? 'detail' : 'simple'; } catch (e) { return 'simple'; } }
function dlSetMode(m) {
    try { localStorage.setItem('wow_tcg_log_mode', m); } catch (e) {}
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('log-detail', m === 'detail');
    const b = document.getElementById('btn-log-mode'); if (b) { b.textContent = m === 'detail' ? tr('Detail-Log') : tr('Standard-Log'); b.classList.toggle('on', m === 'detail'); }
    if (m === 'detail') { DLOG.shown = 0; if (DLOG.panel) DLOG.panel.innerHTML = ''; dlFlush(); }
}
function dlSchedule() { if (!DLOG.flushT && DLOG.panel && document.body.classList.contains('log-detail')) DLOG.flushT = setTimeout(dlFlush, 120); }
// ---- Filter (nur Anzeige; Datei, Kopieren und Export enthalten immer alles). Probleme (rule!, err, rej, BUG) sind nie ausblendbar.
const DL_GROUPS = [
    { k: 'play', label: 'Spielzüge', on: true, cats: ['act', 'log', 'ui', 'ui!'] },
    { k: 'chain', label: 'Kette', on: true, cats: ['chain', 'res'] },
    { k: 'dmg', label: 'Schaden', on: true, cats: ['dmg'] },
    { k: 'diff', label: 'Änderungen', on: true, cats: ['diff'] },
    { k: 'turn', label: 'Zugübersicht', on: true, cats: ['turn', 'end'] },
    { k: 'cpu', label: 'CPU-Gedanken', on: false, cats: ['ai', 'ask', 'pick'] },
    { k: 'evt', label: 'Ereignisse', on: false, cats: ['evt'] },
    { k: 'prio', label: 'Priorität & Phasen', on: false, cats: ['prio', 'phase'] },
    { k: 'time', label: 'Zeit', on: false, cats: [] }
];
const DL_CAT_GROUP = {}; DL_GROUPS.forEach(g => g.cats.forEach(c => DL_CAT_GROUP[c] = g.k));
const DL_PROBLEM = { 'rule!': 1, err: 1, rej: 1, BUG: 1 };
const DL_ICON = { act: '▶', log: '•', ui: 'ⓘ', 'ui!': '⛔', chain: '⛓', res: '✔', dmg: '💥', turn: '⏳', end: '🏁', ai: '🧠', ask: '❓', pick: '☑', evt: '·', prio: '⏸', phase: '⏱', 'rule!': '⚠', err: '⛔', rej: '🚫', BUG: '🐞' };
function dlFilters() {
    let o = {}; try { o = JSON.parse(localStorage.getItem('wow_tcg_dlog_filters') || '{}') || {}; } catch (e) {}
    const f = {}; DL_GROUPS.forEach(g => f[g.k] = o[g.k] === undefined ? g.on : !!o[g.k]); return f;
}
function dlApplyFilters() {
    const f = dlFilters(), box = DLOG.panel; if (!box) return;
    DL_GROUPS.forEach(g => { box.classList.toggle('hide-' + g.k, !f[g.k]); const b = document.querySelector(`#dlog-chips [data-g="${g.k}"]`); if (b) b.classList.toggle('on', f[g.k]); });
}
function dlToggleFilter(k) {
    const f = dlFilters(); f[k] = !f[k];
    try { localStorage.setItem('wow_tcg_dlog_filters', JSON.stringify(f)); } catch (e) {}
    const box = DLOG.panel, atBottom = box && box.scrollTop + box.clientHeight >= box.scrollHeight - 30;
    dlApplyFilters(); if (atBottom) box.scrollTop = box.scrollHeight;
}
// Text einer Zeile als HTML: Karten-Kennungen (#ab12) gedämpft, Pfeile, Pn als farbige Marke
function dlFmt(t) {
    return esc(t).replace(/ -&gt; /g, ' → ').replace(/-&gt;/g, '→').replace(/(^|[^&])#([a-z0-9_]{2,4})\b/gi, '$1<i class="dl-uid">#$2</i>')
        .replace(/\bP([1-8])\b/g, '<b class="dl-p dl-p$1">P$1</b>');
}
function dlRowEl(r, viewers, prevTurn) {
    const masked = r.hid && viewers && !viewers.includes(r.hid);
    let m = masked ? (r.pub || '(hidden)') : r.m;
    const g = DL_PROBLEM[r.c] ? 'prob' : (DL_CAT_GROUP[r.c] || 'play');
    const d = document.createElement('div');
    d.className = `dl-row dl-${r.c.replace(/\W/g, '')} g-${g}${r.pid ? ' dl-pl' + r.pid : ''}${masked ? ' dl-masked' : ''}`;
    // Doppelte Kurzzeilen des normalen Logs ("▶ Karte"), die die act-Zeile schon genauer zeigt
    if (r.c === 'log' && /^▶/.test(m)) d.classList.add('g-dup');
    const lines = m.split('\n'); let first = lines.shift();
    if (r.c === 'turn' && /^===== TURN/.test(first)) {
        const t = /TURN (\d+) · P(\d+) (.*?) =====/.exec(first) || [];
        d.className += ' dl-banner';
        d.innerHTML = `<div class="dl-bhead"><span class="dl-bturn">${esc(tr('Zug'))} ${esc(t[1] || r.n)}</span><b class="dl-p dl-p${esc(t[2] || '')}">P${esc(t[2] || '')}</b> <span class="dl-bname">${esc(t[3] || '')}</span><span class="dl-t">${(r.t / 1000).toFixed(1)}s</span></div>`
            + `<div class="dl-sub">${lines.map(l => `<div class="${/^\s{2}P\d/.test(l) ? 'dl-bpl' : 'dl-bline'}">${dlFmt(l.trim())}</div>`).join('')}</div>`;
        return d;
    }
    let ic = DL_ICON[r.c] || '·', who = '';
    if (r.c === 'diff') { const c0 = first[0]; ic = c0 === '+' ? '➕' : c0 === '-' ? '➖' : '✎'; d.classList.add(c0 === '+' ? 'dl-add' : c0 === '-' ? 'dl-rem' : 'dl-chg'); first = first.slice(2); }
    const wm = /^(human|CPU) P(\d+): (.*)$/.exec(first); if (wm) { who = wm[1] === 'CPU' ? '<span class="dl-who cpu">CPU</span>' : '<span class="dl-who hum">👤</span>'; first = wm[3]; }
    if (r.c === 'act') { const am = /^(PLAY|ACTIVATE|ATTACK|SABOTAGE|RESOURCE|COMPLETE QUEST|CHOOSE|PASS|END TURN)\b/.exec(first); if (am) { first = first.slice(am[0].length); who += `<span class="dl-verb v-${am[1].split(' ')[0].toLowerCase()}">${esc(am[1])}</span>`;
        ic = { PLAY: '🃏', ACTIVATE: '✴', ATTACK: '⚔', SABOTAGE: '🗡', RESOURCE: '💠', COMPLETE: '📜', CHOOSE: '☑', PASS: '⏭', END: '⏹' }[am[1].split(' ')[0]] || ic; } }
    if (r.c === 'res') first = first.replace(/^RESOLVE link \d+: /, '');
    d.innerHTML = `<span class="dl-t">${(r.t / 1000).toFixed(1)}</span><span class="dl-ic">${ic}</span><span class="dl-m">${who}${dlFmt(first)}</span>`
        + (lines.length ? `<div class="dl-sub">${lines.map(l => `<div>${dlFmt(l)}</div>`).join('')}</div>` : '');
    if (prevTurn !== null && prevTurn !== r.n) d.classList.add('dl-newturn');
    return d;
}
// Neue Zeilen anhängen (kein Neuaufbau); höchstens die letzten 3000 Zeilen im Fenster, alles Weitere über Copy/Export
function dlFlush() {
    DLOG.flushT = null;
    const box = DLOG.panel, g = DLOG.cur; if (!box || !document.body.classList.contains('log-detail')) return;
    if (!g) { box.innerHTML = `<div class="dl-empty">${esc(tr('Noch keine Partie.'))}</div>`; return; }
    const q = (document.getElementById('dlog-filter') || {}).value || '', ql = q.toLowerCase();
    const atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 30;
    const viewers = dlViewers(typeof G !== 'undefined' ? G : null, false);
    if (DLOG.shown > g.rows.length || DLOG.shown === 0) { DLOG.shown = 0; box.innerHTML = ''; DLOG.lastTurn = null; }
    const start = Math.max(DLOG.shown, g.rows.length - 3000), frag = document.createDocumentFragment();
    if (DLOG.shown === 0) {
        const h = document.createElement('details'); h.className = 'dl-head';
        h.innerHTML = `<summary>${esc(tr('Partie-Info'))}</summary><pre>${esc(viewers ? dlogText({ ...g, rows: [] }, { viewers }).trim() : dlHead(g))}</pre>`; frag.appendChild(h);
    }
    for (let i = start; i < g.rows.length; i++) {
        const r = g.rows[i];
        if (ql && !dlRowText(r, viewers).toLowerCase().includes(ql)) continue;
        frag.appendChild(dlRowEl(r, viewers, DLOG.lastTurn)); DLOG.lastTurn = r.n;
    }
    DLOG.shown = g.rows.length; box.appendChild(frag);
    while (box.childElementCount > 3200) box.removeChild(box.children[1]);
    const nProb = g.rows.reduce((n, r) => n + (DL_PROBLEM[r.c] ? 1 : 0), 0), pb = document.getElementById('dlog-probs');
    if (pb) { pb.style.display = nProb ? '' : 'none'; pb.textContent = `⚠ ${nProb}`; }
    if (atBottom || start === 0) box.scrollTop = box.scrollHeight;
}
// Zum nächsten Problem (Regelverstoß, Fehler, Bug) springen
function dlNextProblem() {
    const box = DLOG.panel; if (!box) return;
    const all = [...box.querySelectorAll('.g-prob')]; if (!all.length) return;
    const top = box.scrollTop + 10, next = all.find(e => e.offsetTop > top) || all[0];
    box.scrollTop = next.offsetTop - 20; next.classList.remove('dl-flash'); void next.offsetWidth; next.classList.add('dl-flash');
}
function dlRefilter() { if (DLOG.panel) { DLOG.panel.innerHTML = ''; DLOG.shown = 0; dlFlush(); } }
function dlExportText() { const s = typeof G !== 'undefined' ? G : null; return dlogText(DLOG.cur, { viewers: dlViewers(s, true) }); }
function dlCopy() {
    const t = dlExportText(); if (!DLOG.cur) { if (typeof showToast === 'function') showToast(tr('Noch keine Partie.')); return; }
    const ok = () => { if (typeof showToast === 'function') showToast(tr('Detail-Log kopiert.')); };
    const fb = () => { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} ta.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
}
function dlExport() {
    if (!DLOG.cur) { if (typeof showToast === 'function') showToast(tr('Noch keine Partie.')); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dlExportText()], { type: 'text/plain;charset=utf-8' }));
    a.download = 'wowtcg_' + dlFileName(DLOG.cur); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Bug markieren: Notiz des Spielers als BUG-Zeile in den Log, sofort speichern – die Stelle ist später im Log auffindbar
function dlMarkBug() {
    const s = typeof G !== 'undefined' ? G : null;
    if (!s || !s.real) { if (typeof showToast === 'function') showToast(tr('Noch keine Partie.')); return; }
    const note = typeof prompt === 'function' ? prompt(tr('Was ist falsch? (kommt mit dem aktuellen Spielstand in den Detail-Log)'), '') : '';
    if (note === null) return;
    let board = ''; try { board = '\n' + dlBoard(s); } catch (e) {}
    dlog(s, 'BUG', `BUG MARKED BY PLAYER: ${note || '(no note)'}${board}`);
    dlSave(true);
    const sent = !dlLocal() && dlUpload(DLOG.cur, true);
    if (typeof showToast === 'function') showToast(dlLocal() ? tr('Bug markiert und Log gespeichert.') : sent ? tr('Bug markiert und an den Entwickler gesendet – danke!') : tr('Bug markiert – bitte den Log exportieren.'));
}
// Automatische Bug-Meldung (Endlos-Schleifen, engine.js loopStop/aiLoopGuard): BUG-Zeile mit Spielstand, speichern, wie 🐞 senden – je Grund einmal je Partie
function dlAutoBug(s, key, msg) {
    try {
        const g = dlFor(s); if (!g) return;
        g.autoBugs = g.autoBugs || {}; if (g.autoBugs[key]) return; g.autoBugs[key] = 1;
        let board = ''; try { board = '\n' + dlBoard(s); } catch (e) {}
        dlog(s, 'BUG', msg + board);
        dlSave(true);
        if (!dlLocal()) dlUpload(g, true);
    } catch (e) { /* das Log darf das Spiel nie stören */ }
}
function dlInitUi() {
    const area = document.getElementById('log-area'); if (!area || document.getElementById('dlog-area')) return;
    const bar = document.createElement('div'); bar.id = 'dlog-bar';
    bar.innerHTML = `<button id="btn-log-mode" type="button"></button><button id="btn-log-bug" type="button" title="${esc(tr('Bug an dieser Stelle markieren'))}">🐞</button><span class="dlog-tools"><input id="dlog-filter" type="search" placeholder="${esc(tr('Filter …'))}"><button id="dlog-probs" type="button" style="display:none" title="${esc(tr('Zum nächsten Problem springen'))}"></button><button id="btn-log-copy" type="button">${esc(tr('Kopieren'))}</button><button id="btn-log-export" type="button">${esc(tr('Export'))}</button></span><div id="dlog-chips">${DL_GROUPS.map(g => `<button type="button" data-g="${g.k}">${esc(tr(g.label))}</button>`).join('')}</div>`;
    area.parentNode.insertBefore(bar, area);
    const box = document.createElement('div'); box.id = 'dlog-area'; area.parentNode.insertBefore(box, area.nextSibling); DLOG.panel = box;
    document.getElementById('btn-log-mode').onclick = () => dlSetMode(dlMode() === 'detail' ? 'simple' : 'detail');
    document.getElementById('btn-log-copy').onclick = dlCopy;
    document.getElementById('btn-log-bug').onclick = dlMarkBug;
    document.getElementById('btn-log-export').onclick = dlExport;
    document.getElementById('dlog-probs').onclick = dlNextProblem;
    bar.querySelectorAll('#dlog-chips button').forEach(b => b.onclick = () => dlToggleFilter(b.dataset.g));
    let ft = null; document.getElementById('dlog-filter').oninput = () => { clearTimeout(ft); ft = setTimeout(dlRefilter, 200); };
    dlSetMode(dlMode()); dlApplyFilters();
}
if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dlInitUi); else setTimeout(dlInitUi, 0);
}
