// ============================================================================
// WARSONG GULCH – Oberfläche (UI). Die Flaggen stehen vorn in der Ally-Reihe ihres Teams (renderBattlefield in ui.js); eine geclaimte
// Flagge verschwindet dort und hängt als Wimpel direkt am tragenden Ally (Nutzerwunsch: auf einen Blick lesbar). Die Siegpunkte stehen
// während der Partie dezent auf der Mittellinie (Nutzerwunsch), am Ende im Endbildschirm (showGameOver).
// Regeln: js/warsong.js, Stil: css/warsong.css. Keine Dauer-Animationen (CLAUDE.md, Regel 5): nur einmalige Einblendungen.
// ============================================================================
const wsgWho = pid => pid === viewP('bot').id && !G.spectate && !G.hotseat ? tr('Du') : getPlayer(G, pid).hero.name;
const wsgImg = id => { try { const u = imageCandidatesAll(id, 'ea', 'small')[0]; return u ? new URL(u, location.href).href : ''; } catch (e) { return ''; } };
function renderWsgStrip() {
    let bar = document.getElementById('wsg-strip');
    const on = !!(G && G.wsg);
    if (!on) { if (bar) bar.remove(); UI.wsgVp = undefined; UI.wsgCarry = undefined; return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'wsg-strip'; (document.getElementById('battlefield-zone') || document.body).appendChild(bar); }
    const st = G.wsg, bot = viewP('bot').id, top = viewP('top').id;
    const flagOf = pid => (getPlayer(G, pid).strand || []).find(c => c.wsgFlag);
    const side = pid => { const f = flagOf(pid), v = st.vp[pid] || 0;
        const pips = Array.from({ length: WSG.WIN }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('');
        return `<span class="wsg-side ${f && f.id === WSG.HORDE ? 'horde' : 'alliance'}" title="${esc(wsgWho(pid))}"><b>${v}</b><span class="wsg-pips">${pips}</span></span>`; };
    const html = `${side(bot)}<span class="wsg-sep">:</span>${side(top)}`;
    if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; }
    bar.title = tr`Siegpunkte (Ziel: ${WSG.WIN}) – zu Beginn deines Zuges gibt es einen Punkt, wenn nur dein Ally eine Flagge trägt`;
    // Punkt erzielt / verloren: kurzes Banner
    const vp = `${st.vp[1] || 0}:${st.vp[2] || 0}`;
    if (UI.wsgVp !== undefined && UI.wsgVp !== vp && !G.gameOver) {
        const [o1, o2] = UI.wsgVp.split(':').map(Number), up = [1, 2].find(pid => (st.vp[pid] || 0) > (pid === 1 ? o1 : o2));
        if (up) showTurnBanner(tr`Siegpunkt für ${wsgWho(up)}! (${st.vp[bot] || 0} : ${st.vp[top] || 0})`);
    }
    UI.wsgVp = vp;
}
// Wimpel am Träger: die Flaggenkarte klein an der oberen Ecke des Allies (Klick/Hover zeigt den Ally wie gewohnt)
function renderWsgCarriers() {
    if (!G || !G.wsg) return;
    const seen = UI.wsgCarry || new Set(), now = new Set();
    for (const { c, pid } of wsgFlags(G)) {
        const a = wsgCarrier(G, c); if (!a) continue;
        now.add(a.uid + c.uid);
        document.querySelectorAll(`#top-allies [data-uid="${a.uid}"], #bot-allies [data-uid="${a.uid}"]`).forEach(n => {
            if (n.querySelector('.wsg-carry')) return;
            const t = document.createElement('div');
            t.className = 'wsg-carry ' + (c.id === WSG.HORDE ? 'horde' : 'alliance') + (UI.wsgCarry && !seen.has(a.uid + c.uid) ? ' new' : '');
            t.title = tr`${a.name} trägt die Flagge von ${wsgWho(pid)}`;
            const img = wsgImg(c.id); if (img) t.style.backgroundImage = `url("${img}")`;
            n.appendChild(t);
        });
    }
    UI.wsgCarry = now;
}
if (typeof render === 'function') {
    const _wsgRender0 = render;
    render = function () {
        const r = _wsgRender0.apply(this, arguments);
        try { renderWsgStrip(); renderWsgCarriers(); } catch (e) { console.error('Warsong-Anzeige', e); }
        return r;
    };
}
// Auswertung: Siegpunkte im Endbildschirm
if (typeof showGameOver === 'function') {
    const _wsgGo0 = showGameOver;
    showGameOver = function () {
        const r = _wsgGo0.apply(this, arguments);
        try {
            const st = G && G.wsg, sub = document.getElementById('go-sub');
            if (st && st.done && sub) sub.textContent = tr`Siegpunkte: ${wsgWho(1)} ${st.vp[1] || 0} : ${st.vp[2] || 0} ${wsgWho(2)}`;
        } catch (e) { console.error('Warsong-Auswertung', e); }
        return r;
    };
}
