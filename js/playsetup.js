// ============================================================================
// SPIELEN – ein Bildschirm für alle Modi: 1 gegen 1, 2 gegen 2, Raid, Dungeon – am Gerät oder online.
// Oben der Modus und rechts „Am Gerät | Online“, bei Raid/Dungeon darunter die Begegnungen als Box, in der Mitte die
// Plätze (Deck-Box + Steuerung, Seiten mit „VS“ dazwischen), unten eine Statuszeile und der Start-Knopf.
// Online ohne Lobby: offene Lobbys (Beitreten, Code) und „Lobby erstellen“ für den gewählten Modus. In einer Lobby
// zeigen dieselben Plätze den Raum (NET.room, online.js), dazu Code, Sichtbarkeit und Chat.
// Regeln und Starts bleiben, wo sie sind: initGame (main.js), initRaid (raidui.js), netHost/netStart/netJoin (online.js);
// hier nur die Oberfläche und der Start des 2 gegen 2 am Gerät (initTeam).
// ============================================================================
const PS_KEY = 'wow_tcg_play_ui';
const PLAY_KEY = 'wow_tcg_play_setup';                                                 // 1 gegen 1 (Decks, Spieler/CPU) – wie bisher
const PS_MODES = ['duel', 'team', 'raid', 'dungeon'];
const PS_MODE_LABEL = { duel: () => tr('1 gegen 1'), team: () => tr('2 gegen 2'), raid: () => tr('Raid'), dungeon: () => tr('Dungeon') };
const PS = { el: null, mode: 'duel', where: 'local', raid: 'onyxia', dungeon: 'deadmines', team: null, anim: false, h: [] };
try {
    const o = JSON.parse(localStorage.getItem(PS_KEY) || 'null');
    if (o) {
        if (PS_MODES.includes(o.mode)) PS.mode = o.mode;
        if (o.where === 'online') PS.where = 'online';
        if (typeof o.raid === 'string') PS.raid = o.raid;
        if (typeof o.dungeon === 'string') PS.dungeon = o.dungeon;
        if (Array.isArray(o.team)) PS.team = o.team;
    } else if (typeof RAID_UI !== 'undefined' && RAIDS[RAID_UI.raid]) PS[RAIDS[RAID_UI.raid].dungeon ? 'dungeon' : 'raid'] = RAID_UI.raid;   // alte Raid-Einstellung übernehmen
} catch (e) {}
PS.team = Array.from({ length: 4 }, (_, i) => { const x = (PS.team || [])[i] || {}; return { c: i === 0 ? (x.c === 'cpu' ? 'cpu' : 'human') : 'cpu', d: x.d || '' }; });
const psSave = () => { try { localStorage.setItem(PS_KEY, JSON.stringify({ mode: PS.mode, where: PS.where, raid: PS.raid, dungeon: PS.dungeon, team: PS.team })); } catch (e) {} };
const psClick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); };

// Begegnungen je Modus (Raid / Dungeon) und die gewählte
const psEncs = mode => Object.values(RAIDS).filter(R => !!R.dungeon === (mode === 'dungeon'));
function psEnc(mode = PS.mode) {
    const l = psEncs(mode), k = mode === 'dungeon' ? 'dungeon' : 'raid';
    if (!l.some(R => R.id === PS[k]) && l[0]) PS[k] = l[0].id;
    return PS[k];
}
const psRaidMode = (mode = PS.mode) => mode === 'raid' || mode === 'dungeon';
// Online-Modus (NET_MODES) zum Bildschirm-Modus und zurück
const psNetSel = () => ({ mode: psRaidMode() ? 'raid' : PS.mode, raid: psRaidMode() ? psEnc() : (netModeSel().raid || 'onyxia') });
const psModeOfRoom = r => r.mode === 'raid' ? ((RAIDS[r.raid] || {}).dungeon ? 'dungeon' : 'raid') : r.mode;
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
function openPlaySetup(patch) { if (patch) setPlaySetup(patch); if (!NET.role) PS.where = 'local'; openPlay({ mode: 'duel' }); }

// ---------------------------------------------------------------- Fenster
function psBuild() {
    if (PS.el) return PS.el;
    const el = document.createElement('div'); el.id = 'play'; el.className = 'ps'; el.hidden = true;
    el.innerHTML = `<div class="ps-box">
        <button class="ps-x" title="${tr('Schließen')}">×</button>
        <header class="ps-head"><nav class="ps-modes"></nav><span class="ps-where mp-vis-tog"></span></header>
        <div class="ps-encs rsu-raids"></div>
        <div class="ps-net">
            <div class="ps-browsebar">
                <label class="ps-field"><span>${tr('Dein Name')}</span><input class="ps-name" maxlength="20"></label>
                <span class="ps-join"><input class="ps-code" maxlength="8" placeholder="${tr('Code')}"><button class="ps-join-go">${tr('Beitreten')}</button></span>
            </div>
            <div class="ps-roombar"></div>
            <span id="mp-status"></span>
        </div>
        <div class="ps-main">
            <div class="ps-board"></div>
            <div class="ps-lobbies"></div>
        </div>
        <div class="ps-chat"><div id="mp-chat"></div><div class="mp-chat-in"><input id="mp-say" maxlength="300" placeholder="${tr('Nachricht …')}"><button id="mp-send">${tr('Senden')}</button></div></div>
        <footer class="ps-foot"><button class="ps-leave danger"></button><p class="ps-status"></p><button class="ps-go success"></button></footer>
    </div>`;
    document.body.appendChild(el);
    PS.el = el;
    el.addEventListener('click', e => { if (e.target === el) closePlay(); });
    el.querySelector('.ps-x').onclick = () => { psClick(); closePlay(); };
    // Ein Knopf je Aktion (data-h → PS.h): jeder Klick außer „VS“ beendet eine laufende VS-Simulation
    el.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
        if (!b.classList.contains('mp-vs')) { PS_VS.stop(); netVsStop(); }
        if (b.dataset.h === undefined || b.disabled) return;
        const fn = PS.h[+b.dataset.h]; if (!fn) return;
        psClick(); fn(b);
    });
    const name = el.querySelector('.ps-name');
    name.onchange = () => { const v = name.value.trim().slice(0, 20); if (v) try { localStorage.setItem(NET_NAME_KEY, v); } catch (e) {} };
    const code = el.querySelector('.ps-code');
    const join = () => { psClick(); netJoin(code.value); psRefresh(); };
    el.querySelector('.ps-join-go').onclick = join;
    code.onkeydown = e => { if (e.key === 'Enter') join(); };
    const say = el.querySelector('#mp-say');
    const send = () => { netSay(say.value); say.value = ''; };
    el.querySelector('#mp-send').onclick = send; say.onkeydown = e => { if (e.key === 'Enter') send(); };
    return el;
}
function openPlay(o = {}) {
    const el = psBuild();
    if (PS_MODES.includes(o.mode)) PS.mode = o.mode;
    if (o.where) PS.where = o.where;
    if (NET.role) PS.where = 'online';                                                   // in einer Lobby: immer der Raum
    if (PS.where === 'online') netLobbyConnect();
    psSave();
    el.querySelector('.ps-name').value = netName();
    PS.anim = true; psRender(); netStatus(); netRenderChat();
    if (!el.hidden) return;
    el.hidden = false; void el.offsetWidth; el.classList.add('in');
}
function closePlay() {
    if (!PS.el || PS.el.hidden) return;
    PS_VS.stop(); netVsStop();
    PS.el.classList.remove('in'); PS.el.hidden = true;
}
const psOpen = () => !!(PS.el && !PS.el.hidden);
function psRefresh() { if (psOpen()) psRender(); }

// ---------------------------------------------------------------- Darstellung
function psRender() {
    const el = PS.el; if (!el) return;
    PS.h = [];
    const h = fn => PS.h.push(fn) - 1;
    const room = psInRoom() ? NET.room : null, online = PS.where === 'online' || !!NET.role;
    if (room) { PS.mode = psModeOfRoom(room); if (room.mode === 'raid' && RAIDS[room.raid]) PS[PS.mode] = room.raid; }
    const host = NET.role === 'host', lobby = !room || room.status === 'lobby', canPick = !room || (host && lobby);
    const R = psRaidMode() ? RAIDS[psEnc()] : null;
    el.classList.toggle('online', online);
    el.dataset.mode = PS.mode;
    // Modus und Ort
    el.querySelector('.ps-modes').innerHTML = PS_MODES.map(k => `<button class="ps-mode${PS.mode === k ? ' on' : ''}" data-h="${h(() => psSetMode(k))}"${!canPick && PS.mode !== k ? ' disabled' : ''}>${esc(PS_MODE_LABEL[k]())}</button>`).join('');
    el.querySelector('.ps-where').innerHTML = [['local', tr('Am Gerät')], ['online', tr('Online')]].map(([k, lab]) =>
        `<button class="${(k === 'online') === online ? 'on' : ''}" data-h="${h(() => psSetWhere(k))}">${k === 'online' ? '<i class="ps-globe"></i>' : ''}${esc(lab)}</button>`).join('');
    // Begegnungen (Raid / Dungeon)
    const encs = el.querySelector('.ps-encs');
    encs.hidden = !R;
    if (R) encs.innerHTML = psEncs(PS.mode).map((x, i) => `<button class="rsu-raid${x.id === R.id ? ' on' : ''}" style="--i:${i}" data-h="${h(b => psSetEnc(x.id, b))}"${!canPick && x.id !== R.id ? ' disabled' : ''}
            title="${esc(x.intro ? tr(x.intro) : '')}">${raidBoxHTML(x.id)}<b>${esc(x.name)}</b><small>${esc(x.bossName)}</small></button>`).join('');
    const box = el.querySelector('.ps-box');
    box.style.setProperty('--ps-bg', R ? `url('${new URL(encodeURI(RAID_TILE_ART[R.id] || 'backgrounds/' + R.bg), location.href).href.replace(/'/g, '%27')}')` : 'none');
    // Online-Leiste: ohne Lobby Name + Code, in der Lobby Code + Sichtbarkeit
    const browse = online && !NET.role, connecting = NET.role && !NET.room;
    el.querySelector('.ps-net').hidden = !online;
    el.querySelector('.ps-browsebar').hidden = !browse;
    const rb = el.querySelector('.ps-roombar'); rb.hidden = !room;
    if (room) rb.innerHTML = `<span class="ps-codebox">${tr('Lobby-Code')} <code>${esc(NET.code || '')}</code></span>`
        + `<button class="ps-small" title="${tr('Code kopieren')}" data-h="${h(() => { try { navigator.clipboard.writeText(NET.code); showToast(tr('Code kopiert'), false); } catch (e) {} })}">${tr('Kopieren')}</button>`
        + (host ? `<span class="mp-vis-tog"><button data-h="${h(() => netSetPrivate(false))}" class="${netPrivate() ? '' : 'on'}" title="${tr('In der Lobby-Liste sichtbar, jeder kann beitreten')}">${tr('Öffentlich')}</button>`
            + `<button data-h="${h(() => netSetPrivate(true))}" class="${netPrivate() ? 'on' : ''}" title="${tr('Nicht in der Liste – beitreten nur mit dem Code')}">${tr('Nur mit Code')}</button></span>` : '')
        + ((room.spect || []).length ? `<span class="ps-spect">${esc(tr`Zuschauer: ${room.spect.join(', ')}`)}</span>` : '');
    // Mitte: Plätze oder Lobby-Liste
    const board = el.querySelector('.ps-board'), list = el.querySelector('.ps-lobbies');
    board.hidden = browse; list.hidden = !browse;
    let foot;
    if (browse) { psRenderList(list, h); foot = { status: '', go: tr('Lobby erstellen'), fn: psHost }; }
    else if (connecting) { board.innerHTML = `<div class="ps-wait">${esc(tr`Verbinde mit Lobby ${NET.code} …`)}</div>`; foot = { leave: tr('Abbrechen'), go: tr('Beitreten'), dis: true }; }
    else if (room) foot = psRenderRoom(board, h, room, R);
    else foot = psRenderLocal(board, h, R);
    if (PS.anim) { PS.anim = false; board.classList.add('anim'); clearTimeout(PS.animT); PS.animT = setTimeout(() => board.classList.remove('anim'), 700); }
    el.querySelector('.ps-chat').hidden = !room;
    // Fuß: Verlassen, Statuszeile, Start
    const leave = el.querySelector('.ps-leave'), go = el.querySelector('.ps-go'), st = el.querySelector('.ps-status');
    leave.hidden = !foot.leave; leave.textContent = foot.leave || ''; leave.dataset.h = h(() => netLeave(false));
    st.textContent = foot.err || foot.status || ''; st.classList.toggle('err', !!foot.err);
    go.textContent = foot.go; go.disabled = !!foot.dis || !!foot.err; go.classList.toggle('on', !!foot.on);
    go.dataset.h = h(() => foot.fn && foot.fn());
    if (PS.mode === 'duel' && !room && !browse) PS_VS.render();
    if (room) netRenderVs();
}
// Ein Platz: Kopf, Deck-Box, Name, Unterzeile, Steuerung (Umschalter) und einzelne Knöpfe
// x = { cls, head, box, boxH (Klick-Handler-Nr.), name, sub, tag, seg: [{label, on, h, dis, title}], btns: [{label, cls, h}] }
function psSeat(x, k) {
    const box = x.boxH !== undefined ? `<button class="mp-deckbox ps-deck" data-h="${x.boxH}" title="${esc(x.boxTitle || tr('Deck wählen'))}">${x.box}</button>`
        : `<div class="mp-deckbox ps-deck">${x.box}</div>`;
    return `<div class="ps-seat ${x.cls || ''}" style="--k:${k}">
        <b class="ps-head-n">${esc(x.head)}</b>${box}
        <span class="ps-name-d">${esc(x.name || '')}</span><small class="ps-sub">${x.tag || esc(x.sub || '')}</small>
        ${x.seg && x.seg.length ? `<span class="mp-vis-tog ps-seg">${x.seg.map(s => `<button class="${s.on ? 'on' : ''}" data-h="${s.h}"${s.dis ? ' disabled' : ''}${s.title ? ` title="${esc(s.title)}"` : ''}>${esc(s.label)}</button>`).join('')}</span>` : ''}
        ${(x.btns || []).map(b => `<button class="ps-small ${b.cls || ''}" data-h="${b.h}">${esc(b.label)}</button>`).join('')}</div>`;
}
// Seiten mit „VS“ dazwischen; groups = [{ title, cls, seats: [x …] }]
function psBoard(groups, vs) {
    let k = 0;
    return `<div class="ps-sides n${groups.length}">` + groups.map((g, i) => (i ? `<div class="ps-vs">${vs || '<span class="ps-vs-t">VS</span>'}</div>` : '')
        + `<div class="ps-side ${g.cls || ''}">${g.title ? `<div class="ps-side-h">${esc(g.title)}</div>` : ''}<div class="ps-side-seats">${g.seats.map(x => psSeat(x, k++)).join('')}</div></div>`).join('') + '</div>';
}
const psDeckBox = d => d && CARDS[d.hero] ? deckBoxHTML(d, 'big') : '<div class="dbox-special">?</div>';
const psHero = d => d && CARDS[d.hero] ? CARDS[d.hero].name : '';

// Am Gerät
function psRenderLocal(board, h, R) {
    if (PS.mode === 'duel') {
        const m = playSetup();
        const seat = n => {
            const key = n === 1 ? 'p' : 'o', ck = n === 1 ? 'c1' : 'c2', d = pickDeck(m[key]);
            return { cls: 'c-' + m[ck], head: tr`Spieler ${n}`, box: psDeckBox(d), name: d ? d.name : tr('Zufall'), sub: psHero(d),
                boxH: h(() => openDeckOverview({ title: tr`Deck für Spieler ${n}`, random: true, current: m[key], pick: deck => setPlaySetup({ [key]: deck ? deck.id : '' }) })),
                seg: [['human', tr('Spieler')], ['cpu', 'CPU']].map(([v, label]) => ({ label, on: m[ck] === v, h: h(() => setPlaySetup({ [ck]: v })) })) };
        };
        board.innerHTML = psBoard([{ seats: [seat(1)] }, { seats: [seat(2)] }], `<button class="mp-vs" id="ps-vs" data-h="${h(() => PS_VS.toggle())}"></button>`);
        const both = m.c1 === 'human' && m.c2 === 'human', none = m.c1 === 'cpu' && m.c2 === 'cpu';
        return { status: both ? tr('Hotseat: Ihr wechselt euch an diesem Gerät ab.') : none ? tr('CPU gegen CPU: zum Zuschauen.') : tr('Du gegen die CPU.'), go: tr('Spiel starten'), fn: psStartDuel };
    }
    if (PS.mode === 'team') {
        const s = PS.team;
        const seat = i => {
            const x = s[i], d = x.d ? pickDeck(x.d) : null;
            return { cls: 'c-' + x.c, head: tr`Platz ${i + 1}`, box: psDeckBox(d), name: d ? d.name : tr('Zufall'), sub: psHero(d),
                boxH: h(() => openDeckOverview({ title: tr`Deck für Platz ${i + 1}`, random: true, current: x.d, pick: deck => { x.d = deck ? deck.id : ''; psSave(); psRefresh(); } })),
                seg: i === 0 ? [['human', tr('Spieler')], ['cpu', 'CPU']].map(([v, label]) => ({ label, on: x.c === v, h: h(() => { x.c = v; psSave(); psRefresh(); }) })) : null,
                tag: i === 0 ? null : `<i class="ps-cpu">CPU</i>${d ? ' · ' + esc(psHero(d)) : ''}` };
        };
        board.innerHTML = psBoard([{ title: tr`Team ${'A'}`, seats: [seat(0), seat(2)] }, { title: tr`Team ${'B'}`, seats: [seat(1), seat(3)] }]);
        return { status: s[0].c === 'human' ? tr('Du und ein CPU-Partner gegen zwei CPU-Gegner.') : tr('Nur CPU: zum Zuschauen.'), go: tr('Spiel starten'), fn: psStartTeam };
    }
    // Raid / Dungeon: Boss-Platz gegen die Raider
    RAID_UI.raid = R.id;
    const seats = RAID_UI.seats, lab = { human: tr('Spieler'), cpu: 'CPU', off: tr('Frei') };
    const DGM = R.dungeon ? dgModesOf(R.id) : DG_MODES, dgm = R.dungeon ? dgModeKey(R.id, RAID_UI.dgMode) : 'novice';
    const boss = { cls: 'ps-boss c-' + (R.dungeon ? 'cpu' : RAID_UI.boss), head: R.dungeon ? tr('Dungeon') : tr('Boss'), box: raidBoxHTML(R.id, 'big'), name: R.bossName,
        sub: R.dungeon ? tr(DGM[dgm].hint || DG_MODE_HINT[dgm]) : tr('Raid-Deck'),
        seg: R.dungeon ? Object.keys(DGM).map(v => ({ label: tr(DGM[v].label), title: tr(DGM[v].hint || DG_MODE_HINT[v]), on: dgm === v, h: h(() => { RAID_UI.dgMode = v; raidSave(); psRefresh(); }) }))
            : [['human', tr('Spieler')], ['cpu', 'CPU']].map(([v, label]) => ({ label, on: RAID_UI.boss === v, h: h(() => { RAID_UI.boss = v; raidSave(); psRefresh(); }) })) };
    const raider = i => {
        const x = seats[i], d = x.c !== 'off' && x.d ? pickDeck(x.d) : null;
        return { cls: 'c-' + x.c, head: tr`Platz ${i + 1}`, box: x.c === 'off' ? '<div class="dbox-special ps-empty">+</div>' : psDeckBox(d),
            name: x.c === 'off' ? tr('Platz frei') : d ? d.name : tr('Zufall'), sub: x.c === 'off' ? '' : d ? psHero(d) : tr('Deck derselben Fraktion'),
            boxTitle: x.c === 'off' ? tr('Platz belegen') : null,
            boxH: h(() => { if (x.c === 'off') { x.c = 'cpu'; raidSave(); psRefresh(); return; }
                openDeckOverview({ title: tr`Deck für Platz ${i + 1}`, random: true, current: x.d, pick: deck => { x.d = deck ? deck.id : ''; raidSave(); psRefresh(); } }); }),
            seg: ['human', 'cpu', 'off'].map(v => ({ label: lab[v], on: x.c === v, h: h(() => { x.c = v; raidSave(); psRefresh(); }) })) };
    };
    board.innerHTML = psBoard([{ cls: 'ps-bossside', seats: [boss] }, { cls: 'ps-raidside', seats: seats.map((_, i) => raider(i)) }]);
    const chk = raidSeatCheck(R.id, seats), humans = chk.used.filter(x => x.c === 'human').length, n = chk.used.length;
    const status = raidBossHuman(R.id) ? (humans ? tr`Hotseat: Du spielst den Boss gegen ${n} Raider (${humans} davon Spieler) – vor jedem Wechsel ein Zwischenbildschirm.` : tr`Du spielst den Boss gegen ${n} CPU-Raider.`)
        : humans > 1 ? tr`Hotseat: ${humans} Spieler wechseln sich an diesem Gerät ab – die Kamera fährt jeweils zu dem, der dran ist.`
        : humans === 1 ? (n > 1 ? tr`Du und ${n - 1} CPU-Mitspieler.` : tr('Du allein gegen den Boss.')) : tr('Nur CPU: zum Zuschauen.');
    return { status, err: chk.err, go: R.dungeon ? tr('Dungeon starten') : tr('Raid starten'), fn: psStartRaid };
}
// Online: Liste offener Lobbys und laufender Partien
function psRenderList(list, h) {
    const ls = netOpenLobbies();
    list.innerHTML = `<div class="ps-list-h">${tr('Offene Lobbys und laufende Partien')}</div>` + (ls.length ? ls.map(l => {
        const who = (l.players || []).map(p => p.k === 'h' ? esc(p.n) : p.k === 'c' ? 'CPU' : '·').join(', ');
        const label = l.status === 'playing' ? (l.free > 0 ? tr('Mitspielen') : tr('Zuschauen')) : tr('Beitreten');
        return `<div class="ps-lobby${l.status === 'playing' ? ' playing' : ''}"><b>${esc(l.name)}</b>
            <span><i class="mp-tag">${esc(l.modeName || '')}${l.mode === 'raid' && l.sub ? ' · ' + esc(l.sub) : ''}</i>${l.status === 'playing' ? ` <i class="mp-tag live">${tr('läuft')}</i>` : ''} ${who}</span>
            <button class="success" data-h="${h(() => { netJoin(l.code); psRefresh(); })}"${l.status === 'playing' ? ` title="${esc(tr('Du schaust zuerst zu und kannst dann einen CPU-Platz übernehmen.'))}"` : ''}>${label}</button></div>`;
    }).join('') : `<div class="ps-empty-l">${tr('Gerade keine offene Lobby – erstelle eine!')}</div>`);
}
// Online: Plätze des Raums (Host stellt offen / CPU / aus ein, jeder setzt sich auf freie Plätze, eigenes Deck wählen)
function psRenderRoom(board, h, r, R) {
    const M = NET_MODES[r.mode] || NET_MODES.duel, host = NET.role === 'host', lobby = r.status === 'lobby', mine = netMySeat();
    const kindLab = { open: tr('Frei'), cpu: 'CPU', off: tr('Aus') };
    let raiderNo = 0;
    const seat = (x, i) => {
        const d = i === mine && lobby ? netDeckMsg(netMyDeck()) : x.deck;
        const n = x.boss ? 0 : ++raiderNo;
        const o = { cls: 'k-' + x.kind + (x.kind === 'human' ? ' c-human' : x.kind === 'off' ? ' c-off' : '') + (i === mine ? ' me' : '') + (x.boss ? ' ps-boss' : ''),
            head: x.kind === 'human' ? x.name : x.boss ? (R && R.dungeon ? tr('Dungeon') : tr('Boss')) : tr`Platz ${n}`,
            box: x.boss ? raidBoxHTML(r.raid, 'big') : x.kind === 'off' ? '<div class="dbox-special ps-empty">+</div>' : psDeckBox(d),
            name: x.boss ? (R ? R.bossName : x.label || 'Boss') : d ? d.name || '' : x.kind === 'cpu' ? tr('Zufallsdeck') : x.kind === 'open' ? tr('Frei') : tr('Aus'),
            sub: x.boss ? (x.kind === 'human' ? x.name : 'CPU') : psHero(d), seg: [], btns: [] };
        if (x.kind === 'human' && !x.boss) o.tag = x.away ? `<em class="away">${tr('getrennt')}</em>` : lobby && i !== mine ? `<em class="${x.ready ? 'on' : ''}">${x.ready ? tr('✓ bereit') : tr('nicht bereit')}</em>` : null;
        if (i === mine && lobby && !x.boss) o.boxH = h(() => openDeckOverview({ title: tr('Dein Deck'), current: NET.me.deck, pick: dd => {
            NET.me.deck = dd.id; try { localStorage.setItem(NET_DECK_KEY, dd.id); } catch (e) {}
            if (host) { r.seats[i].deck = netDeckMsg(dd); netAnnounce(); netSyncRoom(); } else { netSendDeck(); psRefresh(); } } }));
        if (host && lobby && i !== mine) {
            const kinds = x.boss ? (R && R.noHumanBoss ? [] : ['open', 'cpu']) : M.noOff ? ['open', 'cpu'] : ['open', 'cpu', 'off'];
            o.seg = kinds.map(k => ({ label: kindLab[k], on: x.kind === k, h: h(() => netHostSeatKind(i, k)) }));
            if (x.kind === 'cpu' && !x.boss) o.boxH = h(() => openDeckOverview({ title: tr('Deck der CPU'), current: null, pick: dd => { r.seats[i].deck = netDeckMsg(dd); netSyncRoom(); } }));
        }
        if (lobby && x.kind === 'open' && i !== mine) o.btns.push({ label: tr('Hierher setzen'), cls: 'success', h: h(() => host ? netHostSeat(NET.cid, i) : netSend('host', { t: 'seat', i })) });
        if (!lobby && x.kind === 'cpu' && x.pid && mine < 0) o.btns.push({ label: tr('Platz übernehmen'), cls: 'success', h: h(() => netSend('host', { t: 'seat', i })) });
        if (!host && lobby && i === mine) o.btns.push({ label: tr('Zuschauen'), h: h(() => netSend('host', { t: 'unseat' })) });
        return o;
    };
    // Seiten nach Team in Sitzreihenfolge
    const teams = [];
    r.seats.forEach((x, i) => { let t = teams.find(t => t.team === x.team); if (!t) teams.push(t = { team: x.team, seats: [] }); t.seats.push(seat(x, i)); });
    const groups = teams.map(t => ({ title: r.mode === 'team' ? tr`Team ${t.team}` : '', cls: t.team === 'boss' ? 'ps-bossside' : t.team === 'raid' ? 'ps-raidside' : '', seats: t.seats }));
    board.innerHTML = psBoard(groups, r.mode === 'duel' && lobby ? `<button class="mp-vs" id="mp-vs" title="${tr('Simulation: beide Decks spielen im Hintergrund gegeneinander')}" data-h="${h(() => NET_VS.toggle())}"></button>` : '');
    if (!lobby) return { leave: tr('Lobby verlassen'), status: mine < 0 ? tr('Du schaust zu.') : '', go: tr('Zur Partie'), fn: () => { closePlay(); if (typeof mmVisible === 'function' && mmVisible()) mmHide(); } };
    if (host) { const why = netStartProblem(); return { leave: tr('Lobby verlassen'), status: why || '', go: tr('Spiel starten'), dis: !!why, fn: netStart }; }
    return { leave: tr('Lobby verlassen'), status: mine < 0 ? tr('Wähle einen freien Platz.') : '', go: NET.me.ready ? tr('✓ Bereit') : tr('Bereit'), dis: mine < 0, on: NET.me.ready,
        fn: () => { NET.me.ready = !NET.me.ready; netSend('host', { t: 'ready', on: NET.me.ready, prio: typeof prioManual === 'function' ? prioManual() : false }); psRefresh(); } };
}

// ---------------------------------------------------------------- Bedienung
function psSetMode(k) {
    if (PS.mode === k) return;
    PS.mode = k; PS.anim = true; psSave();
    if (psInRoom()) { const s = psNetSel(); netSetMode(s.mode, s.raid); }
    psRender();
}
function psSetEnc(id, btn) {
    const k = RAIDS[id].dungeon ? 'dungeon' : 'raid';
    if (PS[k] === id) return;
    PS[k] = id; psSave();
    if (psInRoom()) netSetMode('raid', id);
    psRender();
    const b = PS.el.querySelector(`.ps-encs .rsu-raid.on`); if (b) { b.classList.remove('pick'); void b.offsetWidth; b.classList.add('pick'); }   // Box springt beim Wählen kurz hoch
}
function psSetWhere(k) {
    const online = PS.where === 'online' || !!NET.role;
    if ((k === 'online') === online) return;
    if (k === 'local' && NET.role) {                                                     // Lobby verlassen (mit Rückfrage, wenn andere da sind)
        const others = NET.room && NET.room.seats.some(x => x.kind === 'human' && x.cid !== NET.cid);
        const go = () => { netLeave(true); PS.where = 'local'; psSave(); PS.anim = true; psRender(); };
        if (others) uiConfirm(tr('Lobby verlassen?'), tr('Deine Mitspieler bleiben in der Lobby zurück.'), tr('Lobby verlassen'), go); else go();
        return;
    }
    PS.where = k; psSave(); PS.anim = true;
    if (k === 'online') { netLobbyConnect(); netStatus(); }
    psRender();
}
function psHost() { netModeSave(psNetSel()); netHost(); }
function psStartDuel() {
    const m = playSetup();
    confirmLeaveGame(() => { closePlay(); document.getElementById('log-area').innerHTML = ''; initGame(m.p || null, m.o || null, { 1: m.c1, 2: m.c2 }); });
}
function psStartRaid() {
    const id = psEnc(); RAID_UI.raid = id; raidSave();
    if (raidSeatCheck(id, RAID_UI.seats).err) return;
    confirmLeaveGame(() => { closePlay(); document.getElementById('log-area').innerHTML = ''; initRaid(id, RAID_UI.seats.map(x => ({ ...x }))); });
}
function psStartTeam() { confirmLeaveGame(() => { closePlay(); document.getElementById('log-area').innerHTML = ''; initTeam(PS.team.map(x => ({ ...x }))); }); }

// ---------------------------------------------------------------- 2 gegen 2 am Gerät
// Plätze in Sitzreihenfolge A, B, A, B (newTeamState, online.js); Platz 1 = du (oder CPU: zuschauen), die anderen spielt die CPU.
// Mehrere Menschen am Gerät gibt es im 2 gegen 2 (noch) nicht – dafür ist das Online-Spiel da.
function initTeam(seats) {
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
    const human = seats[0].c === 'human';
    hideGameOver();
    G = newTeamState(decks, ['A', 'B', 'A', 'B'], 0).s;
    G.real = true; G.humans = human ? [1] : [];
    if (!human) G.spectate = true;
    UI.reset(); UI.handOrder = null;
    dealOpeningHands(G);
    for (const pid of G.pids) if (!isHuman(G, pid) && aiWantsMulligan(G, pid)) doMulligan(G, pid);
    refreshDisplay(G);
    resetBanter();
    const go = () => {
        render(); playEventAnimations();
        if (isHuman(G, G.activePlayer) && isIdle(G)) showTurnBanner(tr('Dein Zug!'));
        else { showTurnBanner(tr`${getPlayer(G, G.activePlayer).hero.name} ist am Zug!`); setTimeout(driveCpu, 900); }
    };
    render();
    whenImagesReady(G, () => {
        if (G.spectate) { go(); return; }
        if (mulliganMode() === 'hs') { UI.handSeen = new Set(G.p1.hand.map(c => c.uid)); render(); openHsMulligan(go); return; }
        render();
        openDecisionModal(tr('Starthand'), tr('Möchtest du deine Starthand behalten oder einmal neu ziehen (Mulligan)?'), [
            { label: tr('Behalten'), cls: 'success', action: go },
            { label: 'Mulligan', action: () => { doMulligan(G, 1); refreshDisplay(G); go(); } }
        ]);
        document.getElementById('decision-modal').classList.add('peek');
    });
}
