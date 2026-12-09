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
    if (!on) { if (bar) bar.remove(); UI.wsgPrev = undefined; UI.wsgFx = []; UI.wsgCarry = undefined; return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'wsg-strip'; (document.getElementById('battlefield-zone') || document.body).appendChild(bar); }
    const st = G.wsg, bot = viewP('bot').id, top = viewP('top').id;
    const flagOf = pid => (getPlayer(G, pid).strand || []).find(c => c.wsgFlag);
    const side = pid => { const f = flagOf(pid), v = st.vp[pid] || 0;
        const pips = Array.from({ length: WSG.WIN }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('');
        return `<span class="wsg-side ${f && f.id === WSG.HORDE ? 'horde' : 'alliance'}" title="${esc(wsgWho(pid))}"><b>${v}</b><span class="wsg-pips">${pips}</span></span>`; };
    const html = `${side(bot)}<span class="wsg-sep">:</span>${side(top)}`;
    if (bar.dataset.html !== html) { bar.dataset.html = html; bar.innerHTML = html; }
    bar.title = tr`Siegpunkte (Ziel: ${WSG.WIN}) – zu Beginn deines Zuges gibt es einen Punkt, wenn nur dein Ally eine Flagge trägt`;
    wsgDiff(st);
}
// ---- Game Feel: Ereignisse aus dem Zustandsvergleich (Flagge erobert / frei / heimgebracht, Siegpunkte verloren) mit Klang und
// einmaligen Effekten. Alles nur einmal abgespielt und danach entfernt (CLAUDE.md Regel 5); ohne Bewegung bei prefers-reduced-motion.
const wsgCalm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wsgTeam = pid => { const f = (getPlayer(G, pid).strand || []).find(c => c.wsgFlag); return f && f.id === WSG.HORDE ? 'horde' : 'alliance'; };
const WSG_COL = { horde: ['#ff5a32', '#ffb060', '#ffe0a0'], alliance: ['#4f8fff', '#a8cbff', '#f0d27a'] };
// Vorher/Nachher: Siegpunkte je Team und wer welche Flagge trägt
function wsgDiff(st) {
    const carry = {}; for (const { c } of wsgFlags(G)) carry[c.uid] = c.claimedBy || null;
    const now = { vp: { 1: st.vp[1] || 0, 2: st.vp[2] || 0 }, carry };
    const pr = UI.wsgPrev; UI.wsgPrev = now; UI.wsgFx = UI.wsgFx || [];
    if (!pr) return;
    let scored = false;
    for (const pid of [1, 2]) {
        if (now.vp[pid] > pr.vp[pid]) { scored = true; UI.wsgFx.push({ k: 'score', pid, v: now.vp[pid], from: Object.values(pr.carry).filter(Boolean) }); }
        else if (now.vp[pid] < pr.vp[pid]) UI.wsgFx.push({ k: 'lost', pid, n: pr.vp[pid] - now.vp[pid], old: pr.vp[pid] });
    }
    for (const [fu, a] of Object.entries(carry)) {
        const b = pr.carry[fu];
        if (a && a !== b) UI.wsgFx.push({ k: 'claim', flag: fu, ally: a });
        else if (!a && b && !scored) UI.wsgFx.push({ k: 'free', flag: fu });
    }
}
function wsgRunFx() {
    const fx = UI.wsgFx; if (!fx || !fx.length) return; UI.wsgFx = [];
    for (const e of fx) try { WSG_FX[e.k](e); } catch (x) { console.error('Warsong-Effekt', x); }
}
const wsgNode = uid => document.querySelector(`#top-allies [data-uid="${uid}"], #bot-allies [data-uid="${uid}"]`);
const wsgRect = n => n && n.getBoundingClientRect();
function wsgFloat(r, text, team, delay = 0) {
    if (!r) return;
    const el = document.createElement('div'); el.className = 'wsg-float ' + team; el.textContent = text;
    el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + r.height * .35) + 'px';
    document.body.appendChild(el);
    if (wsgCalm()) { setTimeout(() => el.remove(), 1400); return; }
    el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-65%) scale(1.2)', opacity: 1, offset: .16 },
        { transform: 'translate(-50%,-80%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-150%) scale(.92)', opacity: 0 }],
        { duration: 1500, delay, easing: 'ease-out', fill: 'backwards' }).finished.then(() => el.remove());
}
function wsgRing(r, team, delay = 0, size = 1.6) {
    if (!r || wsgCalm()) return;
    const el = document.createElement('div'); el.className = 'wsg-ring ' + team;
    const d = Math.max(r.width, r.height); Object.assign(el.style, { left: (r.left + r.width / 2) + 'px', top: (r.top + r.height / 2) + 'px', width: d + 'px', height: d + 'px' });
    document.body.appendChild(el);
    el.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 }],
        { duration: 650, delay, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' }).finished.then(() => el.remove());
}
const wsgBurst = (r, team, n, delay = 0) => { if (r && !wsgCalm() && typeof burstParticles === 'function') burstParticles(r, WSG_COL[team], n, delay); };
function wsgRestart(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
// Siegpunkt-Leiste: Seite eines Teams (links = unten/eigene Sicht)
const wsgSideEl = pid => document.querySelectorAll('#wsg-strip .wsg-side')[pid === viewP('bot').id ? 0 : 1];
const WSG_FX = {
    claim(e) {
        const fl = findCharacter(G, e.flag), an = wsgNode(e.ally), r = wsgRect(an), team = fl && fl.id === WSG.HORDE ? 'horde' : 'alliance';
        wsgFile(team === 'horde' ? 'PVPFlagTakenHorde' : 'PVPFlagTaken', 'claim');
        wsgRing(r, team); wsgBurst(r, team, 18, 60);
        wsgFloat(r, tr('Flagge erobert!'), team, 120);
        if (an) wsgRestart(an.querySelector('.wsg-carry'), 'new');
        haptic('hit');
    },
    free(e) {
        const fl = findCharacter(G, e.flag), n = wsgNode(e.flag), r = wsgRect(n), team = fl && fl.id === WSG.HORDE ? 'horde' : 'alliance';
        wsgFile('PVPFlagReturned', 'drop');
        if (n && !wsgCalm()) n.animate([{ transform: 'translateY(-38%) rotate(-8deg) scale(1.12)', opacity: 0 }, { transform: 'translateY(4%) rotate(1deg)', opacity: 1, offset: .62 },
            { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)' });
        wsgRing(r, team, 300, 1.3); wsgFloat(r, tr('Flagge zurück!'), team, 200);
    },
    score(e) {
        const team = wsgTeam(e.pid), side = wsgSideEl(e.pid), pip = side && side.querySelectorAll('.wsg-pips i')[e.v - 1];
        const mine = e.pid === viewP('bot').id || G.spectate || G.hotseat;
        const from = e.from.map(wsgNode).find(Boolean), fr = wsgRect(from), tr0 = wsgRect(pip);
        const ARRIVE = fr && tr0 && !wsgCalm() ? 620 : 0;
        // Wimpel fliegt vom Träger in die Siegpunkt-Leiste
        if (ARRIVE) {
            wsgBurst(fr, team, 14); wsgRing(fr, team);
            const f = document.createElement('div'); f.className = 'wsg-fly ' + team; document.body.appendChild(f);
            const x0 = fr.left + fr.width / 2, y0 = fr.top + fr.height / 2, x1 = tr0.left + tr0.width / 2, y1 = tr0.top + tr0.height / 2;
            const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * .25 - 60;
            f.animate([{ transform: `translate(${x0}px,${y0}px) translate(-50%,-50%) scale(1.4) rotate(-12deg)`, opacity: 0 },
                { transform: `translate(${mx}px,${my}px) translate(-50%,-50%) scale(1.9) rotate(8deg)`, opacity: 1, offset: .45 },
                { transform: `translate(${x1}px,${y1}px) translate(-50%,-50%) scale(.6) rotate(0)`, opacity: 1 }],
                { duration: ARRIVE, easing: 'cubic-bezier(.4,0,.6,1)' }).finished.then(() => f.remove());
        }
        if (pip) pip.classList.remove('on');                                                // leuchtet erst, wenn der Wimpel ankommt
        setTimeout(() => {
            if (pip) { pip.classList.add('on'); wsgRestart(pip, 'pop'); }
            wsgRestart(document.getElementById('wsg-strip'), 'bump');
            wsgRing(wsgRect(pip), team, 0, 3);
            wsgFile(team === 'horde' ? 'PVPFlagCapturedHorde' : 'PVPFlagCaptured', mine ? 'score' : 'scoreFoe'); haptic('hit');
            wsgSplash(e.pid, team);
        }, ARRIVE);
        // beide Flaggen kehren heim
        for (const { c } of wsgFlags(G)) { const n = wsgNode(c.uid); if (n && !wsgCalm()) n.animate([{ transform: 'translateY(-30%) scale(1.1)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: ARRIVE + 250, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' }); }
    },
    lost(e) {
        const team = wsgTeam(e.pid), side = wsgSideEl(e.pid);
        wsgSnd('lose'); haptic('hit');
        if (side) { side.querySelectorAll('.wsg-pips i').forEach((p, i) => { if (i < e.old) { p.style.animationDelay = (e.old - 1 - i) * 90 + 'ms'; wsgRestart(p, 'lost'); } }); wsgRestart(side, 'shake'); }
        const hero = document.getElementById((e.pid === viewP('bot').id ? 'bot' : 'top') + '-hero-card-container');
        wsgFloat(wsgRect(hero), tr`−${e.n} Siegpunkt(e)`, team, 150);
    }
};
// Große Einblendung beim Heimbringen: Wimpel schwingt ein, Strahlen, Name und Stand
function wsgSplash(pid, team) {
    document.querySelectorAll('.wsg-splash').forEach(o => o.remove());
    const st = G.wsg, bot = viewP('bot').id, top = viewP('top').id, won = (st.vp[pid] || 0) >= WSG.WIN;
    const el = document.createElement('div'); el.className = 'wsg-splash ' + team + (wsgCalm() ? ' calm' : '');
    el.innerHTML = `<i class="wsg-sp-rays"></i><i class="wsg-sp-ring"></i><i class="wsg-sp-flag"></i>`
        + `<div class="wsg-sp-txt"><small>${esc(won ? tr('Sieg!') : tr('Siegpunkt!'))}</small><b>${esc(wsgWho(pid))}</b><em>${st.vp[bot] || 0} : ${st.vp[top] || 0}</em></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}
// WoW-Flaggenklänge (sounds/warsong/<name>.ogg): Taken/TakenHorde nach der eroberten Flagge, Captured/CapturedHorde nach dem
// punktenden Team, Returned wenn eine Flagge frei wird. Einmal geladen und dekodiert, über den Effekt-Bus von sfx (Effekt-Lautstärke);
// fehlt eine Datei, spielt der eigene Klang (wsgSnd).
const WSG_SND = {};
// so laut wie die Kampfklänge (spellfx.js spxPlaySnd: SPX.vol × 0,6 für Nebenklänge) – die Dateien sind ähnlich laut abgemischt
const WSG_SND_VOL = () => (typeof SPX !== 'undefined' ? SPX.vol : 0.5) * 0.6;
function wsgFile(name, fallback) {
    if (typeof sfx === 'undefined' || sfx.muted) return;
    try {
        sfx.init(); if (!sfx.ctx || !sfx.bus) return;
        WSG_SND[name] = WSG_SND[name] || fetch('sounds/warsong/' + name + '.ogg').then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && sfx.ctx.decodeAudioData(ab)).catch(() => null);
        WSG_SND[name].then(b => {
            if (typeof wsgMusicDuck === 'function') wsgMusicDuck();                         // Musik kurz leiser, der Klang bleibt vorn
            if (!b) { wsgSnd(fallback); return; }
            const s = sfx.ctx.createBufferSource(), g = sfx.ctx.createGain(); g.gain.value = WSG_SND_VOL(); s.buffer = b; s.connect(g); g.connect(sfx.bus); s.start();
        });
    } catch (x) { /* ohne Ton */ }
}
// Klänge (WebAudio über den Effekt-Bus von sfx, Lautstärke wie die Kartengeräusche): Blechbläser aus zwei verstimmten Sägezähnen
// mit sich öffnendem Tiefpass, Trommel aus tiefem Ton und Rauschen
function wsgBrass(t, f, dur, vol) {
    const c = sfx.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.exponentialRampToValueAtTime(f * 6, t + .07); lp.frequency.exponentialRampToValueAtTime(f * 2.5, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * SFX_CARD_VOL, t + .035); g.gain.setValueAtTime(vol * SFX_CARD_VOL * .8, t + dur * .7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const d of [-6, 6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + .05); }
    lp.connect(g); g.connect(sfx.bus);
}
function wsgDrum(t, vol, f = 110) { sfx.tone(t, f, f * .4, .4, vol); sfx.nz(t, .22, { type: 'lowpass', f0: 900, f1: 120, q: .7, vol: vol * .7, att: .003 }); }
function wsgSnd(kind) {
    if (typeof sfx === 'undefined' || sfx.muted) return;
    try {
        sfx.init(); if (!sfx.ctx || !sfx.bus) return;
        const t = sfx.ctx.currentTime + .01; sfx.v = { p: 1, d: 1, g: SFX_CARD_VOL };
        if (kind === 'claim') {                                                          // Tuch reißt los, kurzer Hornruf
            sfx.nz(t, .3, { f0: 450, f1: 2600, q: .7, vol: .26, att: .12 }); sfx.tick(t + .28, .12, 3000);
            wsgBrass(t + .16, 392, .16, .09); wsgBrass(t + .32, 587, .42, .1);
        } else if (kind === 'drop') {                                                    // Flagge flattert zu Boden, dumpfer Aufschlag
            sfx.nz(t, .38, { f0: 2400, f1: 380, q: .8, vol: .2, att: .05 }); sfx.thock(t + .34, .34);
            wsgBrass(t + .1, 330, .3, .05);
        } else if (kind === 'score') {                                                   // Trommeln und Dur-Fanfare
            wsgDrum(t, .5); wsgDrum(t + .14, .32);
            [[262, 0], [330, .13], [392, .26]].forEach(([f, d]) => wsgBrass(t + .1 + d, f, .15, .08));
            for (const f of [523, 392, 659]) wsgBrass(t + .5, f, 1.1, .075);
            wsgDrum(t + .5, .55, 90); sfx.tone(t + .5, 2093, 2080, 1.3, .02); sfx.tone(t + .55, 1568, 1560, 1.2, .018);
        } else if (kind === 'scoreFoe') {                                                // dasselbe in Moll, dunkler
            wsgDrum(t, .5, 95); wsgDrum(t + .14, .32, 95);
            [[262, 0], [311, .13], [392, .26]].forEach(([f, d]) => wsgBrass(t + .1 + d, f, .15, .07));
            for (const f of [262, 311, 392]) wsgBrass(t + .5, f, 1.0, .07);
            wsgDrum(t + .5, .55, 75);
        } else if (kind === 'lose') {                                                    // absteigendes Horn
            wsgBrass(t, 392, .22, .08); wsgBrass(t + .2, 311, .22, .08); wsgBrass(t + .4, 233, .7, .09); wsgDrum(t + .4, .45, 70);
        }
    } catch (x) { /* ohne Ton */ }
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
// ---- Musik: wie die Raid-Musik (raidui.js) keine Dauerbeschallung, sondern Ausschnitte aus music/warsong/pvp1–5.mp3 zu Ereignissen –
// einblenden, 24–38 s spielen, ausblenden. Ausgewählt nach Lautstärkeverlauf und Charakter der Stücke:
//   pvp1 (47 s) heller, steigert sich bis zum Höhepunkt bei ~38 s · pvp2 (53 s) laut, trommellastig, viel Bass
//   pvp3 (40 s) getragen-episch, wenig Schläge, langsamer Einsatz · pvp4 (63 s) baut auf, zweite Hälfte ruhiger
//   pvp5 (62 s) gleichmäßig bewegt, mittlere Lautstärke
// [Datei, Startsekunde, Länge in s]. Stufen wie RM_LVL: Höheres verdrängt Laufendes, Gleiches/Niedrigeres verfällt; Nebenanlässe (1)
// nur nach WM_GAP Ruhe. Flaggenklänge (wsgFile) ducken die Musik kurz, Ereignisse mit Flaggenklang setzen erst danach ein.
const WSG_MUSIC = {
    start: [['warsong/pvp4', 0, 30]],                                     // Partie beginnt: Aufbau
    claim: [['warsong/pvp2', 0, 24], ['warsong/pvp2', 26, 24]],           // Flagge erobert: Trommeln
    leadAlliance: [['warsong/pvp1', 0, 28], ['warsong/pvp5', 0, 30]],     // Allianz geht in Führung: hellere Stücke
    leadHorde: [['warsong/pvp2', 8, 28], ['warsong/pvp5', 30, 30]],       // Horde geht in Führung: Trommeln
    carnage: [['warsong/pvp2', 20, 30], ['warsong/pvp4', 8, 26]],         // viele Allies kurz hintereinander gefallen
    match: [['warsong/pvp3', 0, 38]],                                     // einem Team fehlt nur noch eine Flagge
    win: [['warsong/pvp1', 16, 30]],                                      // Steigerung bis zum Höhepunkt
    lose: [['warsong/pvp4', 36, 26]],                                     // ruhiger Ausklang
};
const WM_LVL = { win: 3, lose: 3, start: 2, match: 2, claim: 1, leadAlliance: 1, leadHorde: 1, carnage: 1 };
const WM_VOL = 0.4, WM_IN = 2, WM_OUT = 4, WM_GAP = 25000, WM_DEAD = 3, WM_DEAD_MS = 20000, WM_DUCK = 0.35;
const WM = { cur: null, end: 0, last: null, g: null, prev: null, lead: 0, match: {}, dead: [], over: false, duck: 0 };
const wsgMusicOn = () => !!(G && G.wsg && G.real && G === WM.g && !document.body.classList.contains('mm-open'));
function wsgMusicFade(me, sec) {
    if (WM.cur === me) { WM.cur = null; WM.end = performance.now(); }
    return typeof raidMusicFade === 'function' ? raidMusicFade(me, sec) : Promise.resolve();   // blendet me.a aus, löscht me.iv
}
function wsgMusicStop(sec = 1) { if (WM.cur && !WM.cur.dead) wsgMusicFade(WM.cur, sec); }
// Flaggenklang: Musik für ms leiser
function wsgMusicDuck(ms = 2600) { WM.duck = performance.now() + ms; const me = WM.cur; if (me && me.tick && !me.dead) { clearTimeout(me.iv); me.tick(); } }
async function wsgMusic(kind, delay = 0) {
    if (!wsgMusicOn() || typeof sfx === 'undefined' || sfx.muted || typeof raidMusicSrc !== 'function') return;
    const list = WSG_MUSIC[kind]; if (!list) return;
    const lvl = WM_LVL[kind] || 1;
    const free = () => { const b = WM.cur; return !(b && lvl <= b.lvl) && !(!b && lvl === 1 && performance.now() - WM.end < WM_GAP); };
    if (!free()) return;                                                                          // es läuft schon Musik / kurz nach einem Stück: Ruhe
    if (delay) { await new Promise(r => setTimeout(r, delay)); if (!wsgMusicOn() || !free()) return; }
    const busy = WM.cur, pool = list.length > 1 ? list.filter(p => p !== WM.last) : list, p = pool[Math.floor(Math.random() * pool.length)];
    const me = WM.cur = { lvl, a: null, iv: 0, dead: false, tick: null }; WM.last = p;
    if (busy) await wsgMusicFade(busy, 0.8);
    if (typeof MM_MUSIC !== 'undefined' && MM_MUSIC.el && !MM_MUSIC.el.paused) MM_MUSIC.el.pause();   // Menümusik nie darunter
    const src = await Promise.race([raidMusicSrc(p[0]), new Promise(r => setTimeout(() => r(null), 6000))]);
    const gone = () => me.dead || WM.cur !== me || !wsgMusicOn() || sfx.muted;
    if (gone() || !src) { if (WM.cur === me) wsgMusicFade(me, 0); return; }
    const a = me.a = new Audio(src); a.volume = 0; a.preload = 'auto';
    await new Promise(r => { if (a.readyState >= 1) return r(); a.addEventListener('loadedmetadata', r, { once: true }); a.addEventListener('error', r, { once: true }); setTimeout(r, 4000); });
    if (gone()) { if (WM.cur === me) wsgMusicFade(me, 0); return; }
    try { a.currentTime = p[1]; await a.play(); } catch (e) { wsgMusicFade(me, 0); return; }
    if (gone()) { a.pause(); return; }
    const t0 = performance.now(), len = p[2];
    // Timer statt requestAnimationFrame (CLAUDE.md Regel 5): beim Ein-/Ausblenden und Ducken alle 50 ms, sonst höchstens alle 500 ms;
    // endet mit dem Ausschnitt. Partie verlassen / Menü / Ton aus → ausblenden; „Im Hintergrund stumm“ steckt in musicGain().
    const tick = me.tick = () => {
        if (me.dead) return;
        const now = performance.now(), t = (now - t0) / 1000;
        if (t >= len || a.ended) { wsgMusicFade(me, 0); return; }
        if (!wsgMusicOn() || sfx.muted) { wsgMusicFade(me, 0.6); return; }
        const duck = now < WM.duck;
        a.volume = WM_VOL * musicGain() * (duck ? WM_DUCK : 1) * Math.max(0, Math.min(1, t / WM_IN, (len - t) / WM_OUT));
        const hold = len - WM_OUT - t;
        me.iv = setTimeout(tick, t < WM_IN || hold <= 0 ? 50 : duck ? Math.min(500, Math.max(50, WM.duck - now)) : Math.max(50, Math.min(500, hold * 1000)));
    };
    tick();
}
// Bei jeder Anzeige: Ereignisse aus dem Vorher/Nachher (eigener Stand, unabhängig von den Effekten)
function wsgMusicWatch() {
    if (!G || !G.wsg || !G.real) return;
    const st = G.wsg;
    if (WM.g !== G) {
        // Anderes Zustandsobjekt: neue Partie – oder dieselbe nach „Rückgängig“ (Schnappschuss trägt die Kennung st.mus mit)
        const same = WM.g && WM.g.wsg && st.mus && WM.g.wsg.mus === st.mus;
        WM.g = G; WM.prev = null;
        if (!same) {
            st.mus = st.mus || Math.random().toString(36).slice(2);
            wsgMusicStop(0.6); Object.assign(WM, { lead: 0, match: {}, dead: [], over: false, end: 0 });
            for (let i = 1; i <= 5; i++) raidMusicSrc('warsong/pvp' + i);                          // vorladen
            if ((G.turn || 1) <= 2 && !G.gameOver) wsgMusic('start', 600);
        }
    }
    if (G.gameOver) {
        if (!WM.over) { WM.over = true; wsgMusicStop(0.8);
            const neutral = G.spectate || G.hotseat || G.winner == null;
            wsgMusic(neutral || G.winner === viewP('bot').id ? 'win' : 'lose', 1200); }
        return;
    }
    const allies = new Set(); for (const p of allPl(G)) for (const a of p.allies || []) allies.add(a.uid);
    const carry = {}; for (const { c } of wsgFlags(G)) carry[c.uid] = c.claimedBy || null;
    const now = { vp: { 1: st.vp[1] || 0, 2: st.vp[2] || 0 }, allies, carry };
    const pr = WM.prev; WM.prev = now; if (!pr) return;
    // Gefallene Allies (vom Spielfeld in einen Friedhof): WM_DEAD in WM_DEAD_MS
    const grave = new Set(); for (const p of allPl(G)) for (const c of p.graveyard || []) grave.add(c.uid);
    const t = performance.now();
    for (const u of pr.allies) if (!allies.has(u) && grave.has(u)) WM.dead.push(t);
    WM.dead = WM.dead.filter(x => t - x < WM_DEAD_MS);
    if (WM.dead.length >= WM_DEAD) { WM.dead = []; wsgMusic('carnage', 900); }
    // Siegpunkte: nur noch eine Flagge (WIN − 1) vor Führung; Führungswechsel
    for (const pid of [1, 2]) if (now.vp[pid] < WSG.WIN - 1) delete WM.match[pid];
    const up = [1, 2].find(pid => now.vp[pid] > pr.vp[pid]);
    if (up && now.vp[up] === WSG.WIN - 1 && !WM.match[up]) { WM.match[up] = true; wsgMusic('match', 2600); }
    else {
        const lead = now.vp[1] > now.vp[2] ? 1 : now.vp[2] > now.vp[1] ? 2 : 0;
        if (up && lead && lead !== WM.lead) wsgMusic(wsgTeam(lead) === 'horde' ? 'leadHorde' : 'leadAlliance', 2600);
        if (now.vp[1] !== pr.vp[1] || now.vp[2] !== pr.vp[2]) WM.lead = lead;
    }
    if (Object.entries(carry).some(([f, a]) => a && a !== pr.carry[f])) wsgMusic('claim', 1800);   // nach dem Flaggenklang
}
if (typeof openMainMenu === 'function') { const _wsgMenu0 = openMainMenu; openMainMenu = function () { try { wsgMusicStop(0.6); } catch (e) { /* ohne Ton */ } return _wsgMenu0.apply(this, arguments); }; }
if (typeof render === 'function') {
    const _wsgRender0 = render;
    render = function () {
        const r = _wsgRender0.apply(this, arguments);
        try { renderWsgStrip(); renderWsgCarriers(); wsgRunFx(); } catch (e) { console.error('Warsong-Anzeige', e); }
        try { wsgMusicWatch(); } catch (e) { console.error('Warsong-Musik', e); }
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
