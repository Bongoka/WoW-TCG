// Siegesrunde (reine Show, ändert am Spielstand nichts): fällt der gegnerische Held durch einen Angriff, greifen danach noch
// alle eigenen Charaktere an, die jetzt tatsächlich angreifen dürften (bereit, ohne Summoning Sickness, kein "can't attack",
// Held ein erlaubtes Ziel, Zusatzkosten bezahlbar – geprüft mit validateAction). Jeder trifft mit seinem echten Angriffswert;
// ein Overkill-Zähler zählt mit, ein Ton steigt mit jedem Treffer höher, die Treffer kommen immer schneller.
// Der letzte Schlag ist das Finale: der Gegner zerbricht, der Zähler fliegt groß in die Mitte, dann der Siegbildschirm.
// Tippen/Klicken oder eine Taste überspringt. Nur kurze Effekte (keine Dauer-Animation, CLAUDE.md Regel 5).
const VLAP = { g: null, on: false, after: false, done: false, timers: [], meter: null, val: 0, riser: null, skipFn: null, els: [] };
const VLAP_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];      // Dur-Pentatonik aufwärts (Halbtöne)
const VLAP_COL = ['#ef4444', '#f97316', '#f59e0b', '#facc15', '#fde047', '#fef3c7', '#ffffff'];

// Läuft gerade eine Siegesrunde? Dann wartet der Siegbildschirm (showGameOver) bis zu ihrem Ende.
// Danach nur noch einmal (vlapShow), nicht ein zweites Mal durch den Zeitgeber von checkGameOverScreen.
function vlapHold() {
    if (VLAP.g !== G) return false;
    if (VLAP.on) { VLAP.after = true; return true; }
    return VLAP.done;
}
function vlapShow() { VLAP.done = false; showGameOver(); VLAP.done = true; }
function vlapLater(ms, fn) { const id = setTimeout(() => { if (VLAP.on && VLAP.g === G) fn(); }, Math.max(0, ms)); VLAP.timers.push(id); }
const vlapNode = uid => document.querySelector(`#arena [data-uid="${CSS.escape(uid)}"]`);
const vlapW = () => VP.w || window.innerWidth, vlapH = () => VP.h || window.innerHeight;

// Nur 1 gegen 1, nur wenn ein Angriff den Helden des Verlierers getötet hat und der Sieger am Gerät sitzt (Hotseat/Zuschauen: immer)
function vlapEligible(kill, e) {
    if (!G || !G.real || !G.gameOver || !G.winner || !e || !e.combat || !kill || !kill.hero) return false;
    if (G.raid || G.team || allPl(G).length !== 2 || VLAP.g === G) return false;
    if (!(G.winner === 1 || G.hotseat || G.spectate)) return false;
    const loser = getOpponent(G, G.winner);
    return !!(loser && loser.hero && loser.hero.uid === e.uid);
}
// Wer dürfte jetzt noch den gefallenen Helden angreifen? Auf einer Kopie, in der die Partie noch läuft und der Kampf vorbei ist –
// dort gelten alle Angriffsregeln der Engine (CR 601.2a Summoning Sickness, Exhausted, "can't attack", Elusive, Winter's Grasp …).
// Nur im eigenen Zug in der Aktionsphase; jeder mit seinem echten Angriffswert (> 0).
function vlapHitters(win, lose) {
    let s; try { s = cloneState(G); } catch (err) { return []; }
    if (s.activePlayer !== win.id || s.phase !== 'main') return [];
    s.gameOver = false; s.winner = null; s.pending = null; s.battle = null; s.chain = []; s.queue = []; s.win = null;
    const sp = getPlayer(s, win.id), sh = getOpponent(s, win.id).hero;
    const out = [];
    for (const c of [...(sp.allies || []), sp.hero]) {
        if (!c) continue;
        let ok = false, atk = 0;
        try { ok = !validateAction(s, { type: 'ATTACK', attackerUid: c.uid, defenderUid: sh.uid }, win.id); } catch (err) { ok = false; }
        if (!ok) continue;
        try { atk = attackPower(findCharacter(G, c.uid), lose.hero) || 0; } catch (err) { atk = 0; }
        if (atk > 0 && vlapNode(c.uid)) out.push({ uid: c.uid, atk, hero: c.type === 'Hero' });
    }
    const x = u => vlapNode(u).getBoundingClientRect().left;
    const allies = out.filter(h => !h.hero).sort((a, b) => x(a.uid) - x(b.uid));             // Allies von links nach rechts, der Held zuletzt
    return [...allies, ...out.filter(h => h.hero)];
}

// ---------------------------------------------------------------- Klang (WebAudio über den Kompressor von sfx)
function vlapAudio() {
    if (typeof sfx === 'undefined' || sfx.muted) return null;
    try { sfx.init(); } catch (err) { return null; }
    return sfx.ctx && sfx.bus ? sfx.ctx : null;
}
function vlapOsc(c, t, f, type, vol, dur, bend = 1) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f * bend, t); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(f, t + 0.035);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfx.bus); o.start(t); o.stop(t + dur + 0.05);
}
// Heller Glockenschlag; f = Grundton (steigt mit jedem Treffer)
function vlapDing(ms, f, vol) {
    const c = vlapAudio(); if (!c) return;
    const t = c.currentTime + ms / 1000;
    [[1, 'triangle', 1, 0.5], [2, 'sine', 0.4, 0.35], [3.003, 'sine', 0.16, 0.22], [0.5, 'sine', 0.35, 0.3]].forEach(([m, type, v, dur]) => vlapOsc(c, t, f * m, type, vol * v, dur, 0.93));
}
// Anschwellender Ton unter der ganzen Runde: verstimmte Sägezähne, Filter öffnet sich, Tonhöhe steigt bis zum Finale
function vlapRiserStart(ms, durMs) {
    const c = vlapAudio(); if (!c) return;
    const t = c.currentTime + ms / 1000, T = t + durMs / 1000;
    const f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5200, T);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.4); g.gain.exponentialRampToValueAtTime(0.11, T);
    f.connect(g); g.connect(sfx.bus);
    const osc = [0.996, 1.004, 2.001].map((d, i) => {
        const o = c.createOscillator(); o.type = i === 2 ? 'square' : 'sawtooth';
        o.frequency.setValueAtTime(98 * d, t); o.frequency.exponentialRampToValueAtTime(784 * d, T);
        const og = c.createGain(); og.gain.value = i === 2 ? 0.25 : 0.5; o.connect(og); og.connect(f);
        o.start(t); return o;
    });
    VLAP.riser = { g, osc, c };
}
function vlapRiserStop(ms = 0, fade = 0.06) {
    const r = VLAP.riser; if (!r) return; VLAP.riser = null;
    try {
        const t = r.c.currentTime + ms / 1000;
        r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(0.0001, t, fade);
        r.osc.forEach(o => o.stop(t + fade * 8));
    } catch (err) { }
}
// Tiefer Schlag
function vlapBoom(ms, vol = 0.6) {
    const c = vlapAudio(); if (!c) return;
    const t = c.currentTime + ms / 1000, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g); g.connect(sfx.bus); o.start(t); o.stop(t + 1);
}
// Finale: tiefer Schlag + strahlender Dur-Akkord, der langsam ausklingt
function vlapFinaleSnd(ms, f0) {
    const c = vlapAudio(); if (!c) return;
    vlapBoom(ms);
    const t = c.currentTime + ms / 1000;
    [1, 1.26, 1.498, 2, 2.52, 3].forEach((m, i) => vlapOsc(c, t + 0.04 + i * 0.025, f0 * m, i % 2 ? 'sine' : 'triangle', 0.09, 1.8 + i * 0.12));
}

// ---------------------------------------------------------------- Overkill-Zähler
// Mittig über x, aber ganz im Bild (Breite des Elements + Reserve, falls es noch wächst)
function vlapClampX(el, x, extra) {
    const W = vlapW(), half = (el.offsetWidth + extra) / 2 + 8;
    el.style.left = (half * 2 >= W ? W / 2 : Math.max(half, Math.min(W - half, x))) + 'px';
}
function vlapEl(cls, html) { const el = document.createElement('div'); el.className = cls; if (html != null) el.innerHTML = html; document.body.appendChild(el); VLAP.els.push(el); return el; }
function vlapMeter(r, start) {
    const el = vlapEl('vlap-meter', `<div class="vlap-in"><div class="vlap-lbl">${esc(tr('OVERKILL'))}</div><div class="vlap-val">${start}</div></div>`);
    const below = r.top + r.height / 2 < vlapH() / 2;                                   // Held oben: Zähler darunter, sonst darüber
    el.style.top = (below ? r.bottom + 6 : r.top - 6) + 'px';
    if (!below) el.classList.add('above');
    vlapClampX(el, r.left + r.width / 2, 60);
    el.firstChild.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1.4)', fill: 'backwards' });
    VLAP.meter = el; VLAP.val = start;
}
// Zahl zählt kurz hoch (nur während des Hochzählens ein Bild je Frame) und springt dabei auf
function vlapMeterAdd(amt, pow, col) {
    const el = VLAP.meter; if (!el) return;
    const v = el.querySelector('.vlap-val'), a = VLAP.val, b = VLAP.val + amt, t0 = performance.now(), D = 260;
    VLAP.val = b;
    const step = now => { const k = Math.min(1, (now - t0) / D); v.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    v.style.color = col;
    v.animate([{ transform: 'scale(1)' }, { transform: `scale(${1.35 + pow * 0.8}) rotate(${(Math.random() < 0.5 ? 1 : -1) * 4}deg)`, offset: .25 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
}

// ---------------------------------------------------------------- Ein Treffer auf den gefallenen Helden
// pow 0..1 = wie weit die Runde ist (Wucht der Effekte, Farbe). Rückgabe: ms bis zum Einschlag
function vlapStrike(h, heroUid, i, pow, finale) {
    const c = findCharacter(G, h.uid); if (!c) return 200;
    const wc = c.type === 'Hero' ? (c.weapons || [])[0] : null;                         // Held: Hieb/Schuss mit seiner Waffe
    const e = { t: 'dmg', uid: heroUid, amt: h.atk, dt: 'Melee', combat: true, hero: true, src: h.uid, sid: c.id, wsub: wc ? wc.wsub || null : null, wslot: wc ? wc.slot || null : null };
    let hitAt = typeof spxCombatFx === 'function' ? spxCombatFx(e, new Map(), 0) : null;
    if (hitAt == null) hitAt = 140;
    const node = vlapNode(heroUid); if (!node) return hitAt;
    const r0 = node.getBoundingClientRect();
    const col = VLAP_COL[Math.min(VLAP_COL.length - 1, Math.round(pow * (VLAP_COL.length - 1)))];
    const ox = (Math.random() - 0.5) * r0.width * 0.5, oy = -r0.height * (0.05 + Math.random() * 0.15);
    const r = { left: r0.left + ox, top: r0.top + oy, width: r0.width, height: r0.height, right: r0.right + ox, bottom: r0.bottom + oy };
    floatNumber(r, `−${h.atk}`, col, '', hitAt, finale ? 2.2 : 1.05 + pow * 0.9);         // echte Zahl, nur die Größe wächst
    burstParticles(r0, finale ? ['#fff', '#fde68a', '#f59e0b'] : [col, '#fff', '#ef4444'], Math.round(14 + pow * 22), hitAt);
    if (!finale) hitFlash(node, col, hitAt);
    vlapDing(hitAt, 392 * Math.pow(2, VLAP_SCALE[Math.min(i, VLAP_SCALE.length - 1)] / 12), 0.16 + pow * 0.06);
    vlapLater(hitAt, () => {
        vlapMeterAdd(h.atk, pow, col);
        if (finale) return;
        const hn = vlapNode(heroUid);
        if (hn) try {                                                                    // Held wird zurückgeschleudert
            const k = 6 + pow * 14;
            hn.animate([{ scale: '1', rotate: '0deg' }, { scale: `${0.9 - pow * 0.06}`, rotate: `${(i % 2 ? 1 : -1) * k * 0.4}deg`, offset: .2 }, { scale: '1', rotate: '0deg' }],
                { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' });
        } catch (err) { }
        screenShake(Math.min(1.8, 0.35 + pow * 1.2));
        if (pow > 0.6) screenFlash(col, 0, 0.05 + pow * 0.06);
    });
    return hitAt;
}

// ---------------------------------------------------------------- Ablauf
// node/r: Held des Verlierers, delay: Einschlag des tödlichen Treffers, kill: deathPlan-Eintrag, e: tödlicher Schaden
// Rückgabe true = übernommen (die Helden-Zerstörung kommt erst mit dem letzten Schlag)
function victoryLap(node, r, delay, kill, e) {
    if (!vlapEligible(kill, e)) return false;
    const win = getPlayer(G, G.winner), lose = getOpponent(G, G.winner), heroUid = e.uid;
    const hits = vlapHitters(win, lose); if (!hits.length) return false;                 // niemand darf mehr angreifen: wie bisher
    const n = hits.length, last = hits[n - 1];
    VLAP.g = G; VLAP.on = true; VLAP.after = false; VLAP.done = false; VLAP.timers = []; VLAP.els = [];
    let hp = 0; try { hp = hpOf(G, lose.hero); } catch (err) { }
    const over0 = Math.max(0, (lose.hero.damage || 0) - hp);                              // Overkill des tödlichen Treffers
    // Zeitplan: Treffer kommen immer schneller; vor dem letzten holt der Schläger aus
    const T0 = delay + 850; let t = T0;
    const times = hits.slice(0, -1).map((h, i) => { const at = t; t += Math.max(200, 560 * Math.pow(0.84, i)); return at; });
    const tWind = t + (n > 1 ? 220 : 0), tStrike = tWind + 520;
    vlapLater(T0 - 280, () => { const h = vlapNode(heroUid); vlapMeter(h ? h.getBoundingClientRect() : r, over0); });
    vlapRiserStart(T0 - 200, tStrike - T0 + 450);
    hits.slice(0, -1).forEach((h, i) => vlapLater(times[i], () => vlapStrike(h, heroUid, i, i / n, false)));
    vlapLater(tWind, () => {                                                             // Ausholen: wird groß und leuchtet
        const hn = vlapNode(last.uid);
        if (hn) try {
            hn.animate([{ scale: '1', filter: 'none' }, { scale: '1.16', filter: 'brightness(1.5) drop-shadow(0 0 18px #fbbf24)', offset: .85 }, { scale: '1.12', filter: 'brightness(1.7) drop-shadow(0 0 24px #fde68a)' }],
                { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' });
        } catch (err) { }
    });
    vlapLater(tStrike, () => {
        const hit = vlapStrike(last, heroUid, n - 1, 1, true);
        vlapRiserStop(hit);
        vlapFinaleSnd(hit + 20, 523.25);
        vlapLater(hit, () => {
            const h = vlapNode(heroUid), rr = h ? h.getBoundingClientRect() : r;
            screenFlash('#fff', 0, 0.35);
            if (h) heroDeathAnim(h, rr, 70, { ...kill, tier: 3, I: 1.8, P: VLAP.val, dt: 'Fire', hero: true });
            vlapLater(1100, vlapTally);
        });
    });
    // Überspringen: Tippen, Klicken oder Taste
    const skip = ev => { if (ev && ev.type === 'keydown' && /^(Shift|Control|Alt|Meta)$/.test(ev.key)) return; vlapSkip(); };
    VLAP.skipFn = skip;
    setTimeout(() => { if (VLAP.skipFn === skip) { document.addEventListener('pointerdown', skip, true); document.addEventListener('keydown', skip, true); } }, delay + 400);
    return true;
}
// Zum Schluss: der Overkill fliegt groß in die Mitte und schlägt dort ein, kurz stehen lassen, dann der Siegbildschirm
function vlapTally() {
    const m = VLAP.meter; if (!m) { vlapFinish(); return; }
    m.querySelector('.vlap-val').textContent = VLAP.val;                                 // falls das Hochzählen noch lief
    const dim = vlapEl('vlap-dim');
    dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' });
    const mr = m.getBoundingClientRect(), cx = vlapW() / 2, cy = vlapH() * 0.4;
    m.classList.remove('above'); m.classList.add('tally');
    m.style.left = mr.left + 'px'; m.style.top = mr.top + 'px'; m.style.transform = 'none';   // Zentrierung (translate −50 %) würde sonst mitskaliert
    const dx = cx - (mr.left + mr.width / 2), dy = cy - (mr.top + mr.height / 2), S = Math.min(2.4, vlapW() * 0.8 / Math.max(1, mr.width));
    m.animate([{ translate: '0px 0px', scale: '1' }, { translate: `${dx}px ${dy}px`, scale: `${S * 1.18}`, offset: .75 }, { translate: `${dx}px ${dy}px`, scale: `${S}` }],
        { duration: 600, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
    vlapLater(450, () => {                                                               // Einschlag in der Mitte
        vlapBoom(0, 0.45); screenShake(0.9);
        const R = { left: cx - 120, top: cy - 60, width: 240, height: 120 };
        burstParticles(R, ['#fde68a', '#fff', '#f59e0b'], 34, 0);
        floatShock(R, 120, 60, ['#fde68a', '#f59e0b', '#ea580c'], 0, 1.6, 520);
    });
    vlapLater(2400, vlapFinish);
}

function vlapCleanup() {
    VLAP.timers.forEach(clearTimeout); VLAP.timers = [];
    if (VLAP.skipFn) { document.removeEventListener('pointerdown', VLAP.skipFn, true); document.removeEventListener('keydown', VLAP.skipFn, true); VLAP.skipFn = null; }
    vlapRiserStop(0, 0.03);
    const els = VLAP.els; VLAP.els = []; VLAP.meter = null;
    els.forEach(el => { if (el.isConnected) el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished.then(() => el.remove()); });
}
function vlapFinish() {
    if (!VLAP.on) return;
    VLAP.on = false; vlapCleanup();
    if (VLAP.after && VLAP.g === G) { VLAP.after = false; setTimeout(() => { if (VLAP.g === G) vlapShow(); }, 150); }
}
// Übersprungen: sofort zum Siegbildschirm, der Held bleibt verschwunden
function vlapSkip() {
    if (!VLAP.on) return;
    const g = VLAP.g; VLAP.on = false; vlapCleanup();
    if (g !== G) return;
    const loser = getOpponent(G, G.winner);
    if (loser && loser.hero) { UI.heroFallen = { g: G, uid: loser.hero.uid }; document.querySelectorAll(`#arena [data-uid="${CSS.escape(loser.hero.uid)}"]`).forEach(n => { n.style.visibility = 'hidden'; }); }
    VLAP.after = false; vlapShow();
}
