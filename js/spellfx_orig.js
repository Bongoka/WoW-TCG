// ============================================================================
// ORIGINAL-EFFEKTE aus WoW 1.12, neuere Zauber aus 3.3.5 (nur Darstellung): aufgenommene Effektmodelle als Sprite-Bögen (icons/fx/wow/*.webp).
// Zuordnung und Maße: spellfx_map.js (erzeugt mit tools/vanillafx/bake_all.py). Aufgerufen von playSpellFx (spellfx.js), wenn der
// Kartenname in SPXO_SPELL steht und SPX.orig an ist (Option „Effekt-Stil“); sonst spielt der gemalte Effekt.
// Ablauf wie im Original: Hände laden auf (pre) → Zauber (cast) → Geschoss → Einschlag (impact) → Dauerzustand (state)
// ============================================================================
const SPXO_T0 = 260;                                                             // Ladezeit der Hände in ms (im Original die Zauberzeit)
const SPXO_HOLD = /frost_nova_state|icebarrier|entanglingroots/;                 // wächst einmal und bleibt stehen (Eis, Wurzeln)
const SPXO_ONCE = /frost_nova_state|icebarrier|entanglingroots|huntersmark_impact_head/;
const SPXO_SCALE = [[/icebarrier/, 0.62], [/entanglingroots/, 0.7], [/guardianspirit|dragons_breath/, 0.75], [/mindfreeze/, 1.1]];             // Modelle, die sonst zu groß für eine Karte sind
SPX.sheets = {};
// Einzelne Drucke (#Karten-ID, z. B. Death Coil des Death Knight) vor dem Namen
function spxoList(card) { if (!SPX.orig) return null; const own = SPXO_SPELL['#' + card.id]; return own || (!SPELL_ID[card.id] && Object.hasOwn(SPXO_SPELL, card.name) ? SPXO_SPELL[card.name] : null); }
function spxoSheet(n) {
    if (!SPX.sheets[n]) { const im = SPX.sheets[n] = new Image(); im.src = 'icons/fx/wow/' + n + '.webp'; if (im.decode) im.decode().catch(() => { }); }
    return SPX.sheets[n];
}
const spxoReady = list => list.every(q => { const i = spxoSheet(q[2]); return i.complete && i.naturalWidth; });
// Zu Partiebeginn: nur die Bögen der beiden Decks laden, die der letzten Partie freigeben
function spxoPreload(names) { for (const n in SPX.sheets) if (!names.has(n)) delete SPX.sheets[n]; names.forEach(spxoSheet); }
// Bild zum Zeitpunkt p (0..1), zwischen den Aufnahmen überblendet; u = Pixel je Yard, x/y = Ansatzpunkt des Modells
function spxoFrame(g, n, x, y, u, p, a, loop) {
    const m = SPXO_SHEET[n], im = spxoSheet(n); if (!im.complete || !im.naturalWidth || a <= 0) return;
    const [N, cols, s, cx, cz, ext] = m, f = loop ? (p % 1) * N : Math.min(p, 1) * (N - 1), i = Math.floor(f), w = ext * u, dx = x + cx * u - w / 2, dy = y - cz * u - w / 2;
    const one = (j, al) => { if (loop) j %= N; if (j >= N || al <= 0.01) return; g.globalAlpha = al; g.drawImage(im, j % cols * s, Math.floor(j / cols) * s, s, s, dx, dy, w, w); };
    for (const [op, k] of [['source-over', 1], ['lighter', 0.45]]) { g.globalCompositeOperation = op; one(i, a * k * (op === 'lighter' ? 1 - f + i : 1)); one(i + 1, a * k * (f - i)); }
}
// Ein Effekt an einer Karte. an = base | chest | head | lh | rh; o: dur, loop, fade, k (Größe)
function spxoPart(t, an, n, d, o = {}) {
    const m = SPXO_SHEET[n]; if (!m) return;
    const hand = an === 'lh' || an === 'rh', sc = SPXO_SCALE.find(q => q[0].test(n)), u = t.h / 2.5 * (o.k || 1) * (sc ? sc[1] : an === 'head' ? 1.7 : hand ? 1.5 : 1.25), D = m[6], hold = SPXO_HOLD.test(n), roots = /entanglingroots/.test(n);
    let x = t.x, y = t.y;
    if (an === 'base') y += t.h * 0.42;
    else if (an === 'head') { x -= m[3] * u; y += m[4] * u - t.h * 0.16; }          // Kopf-Effekte (Schädel, Pfeil, Zzz) ganz auf der Karte zeigen
    else if (hand) { x += t.w * (an === 'lh' ? 0.44 : -0.44); y += t.h * 0.1; }
    spxAdd(d, o.dur || D, (g, k, el) => {
        if (roots) { g.beginPath(); g.rect(t.x - t.w * 2, t.y - t.h * 3, t.w * 4, t.h * 3.52); g.clip(); }   // kommen aus dem „Boden“ am unteren Kartenrand
        spxoFrame(g, n, x, y, u, o.loop ? el / D : hold ? Math.min(0.97, el / D) : o.dur ? el / D : k, o.fade ? Math.min(1, k * 8) * (k > 0.8 ? (1 - k) / 0.2 : 1) : 1, o.loop);
    });
}
// C wie bei den Vorlagen (spellfx.js): { src, tg (bei Mehrfach-Treffern mehrmals dasselbe Ziel), area }; lag = Startverzögerung
// Rückgabe: { uid: ms bis zum Einschlag } bzw. Liste je Treffer
function spxoPlay(list, C, lag) {
    const src = C.src, T = C.tg, by = p => list.filter(q => q[0] === p), hits = {}, seen = {};
    const hands = [...by('pre'), ...by('chan')], T0 = lag + (hands.length ? SPXO_T0 : 0), mi = by('missile')[0];
    hands.forEach(([, an, n]) => spxoPart(src, an, n, lag, { dur: SPXO_T0 + 180, loop: true, fade: true }));
    by('cast').forEach(([, an, n]) => spxoPart(src, an, n, T0, an === 'lh' || an === 'rh' ? { dur: 480, fade: true } : {}));
    by('field').forEach(([, , n]) => {                                             // ganzer Bereich (Consecration)
        const m = SPXO_SHEET[n], R = T.length ? { x0: Math.min(...T.map(t => t.x - t.w / 2)), x1: Math.max(...T.map(t => t.x + t.w / 2)), y0: Math.min(...T.map(t => t.y - t.h / 2)), y1: Math.max(...T.map(t => t.y + t.h / 2)) } : C.area;
        const u = Math.max(R.x1 - R.x0, (R.y1 - R.y0) * 1.6) * 1.2 / m[5], x = (R.x0 + R.x1) / 2, y = R.y0 + (R.y1 - R.y0) * 0.85;   // flach am unteren Kartenrand, damit die Karten lesbar bleiben
        spxAdd(T0 + 60, 2100, (g, k, el) => { g.translate(x, y); g.scale(1, 0.55); spxoFrame(g, n, -m[3] * u, m[4] * u, u, el / m[6], Math.min(1, k * 7) * (k > 0.75 ? (1 - k) / 0.25 : 1) * 0.45, true); });
    });
    T.forEach((t, i) => {
        const first = !seen[t.uid]; seen[t.uid] = 1;
        let d = T0 + i * (mi ? 110 : 60);
        if (mi && t.uid !== src.uid) {
            const n = mi[2], m = SPXO_SHEET[n], dist = Math.hypot(t.x - src.x, t.y - src.y), dir = Math.atan2(t.y - src.y, t.x - src.x), fl = Math.max(260, Math.min(600, dist / 1.2)), u = Math.max(t.h / 2, t.h * 0.42 / m[5]), off = first ? 0 : sRnd(-0.3, 0.3) * t.w;
            spxAdd(d, fl, (g, k, el) => { const w = Math.sin(Math.PI * k) * off; g.translate(sLerp(src.x, t.x, k) - Math.sin(dir) * w, sLerp(src.y, t.y, k) + Math.cos(dir) * w); g.rotate(dir); spxoFrame(g, n, 0, 0, u, el / m[6], 1, true); });
            d += fl;
        } else d += 90;
        by('rain').forEach(([, an, n]) => { for (let q = 0; q < 6; q++) spxoPart({ ...t, x: t.x + sRnd(-0.55, 0.55) * t.w, y: t.y + sRnd(-0.25, 0.2) * t.h }, an, n, d + q * 190 + sRnd(0, 90), { k: 0.76 }); });
        by('impact').forEach(([, an, n]) => spxoPart(t, an, n, d));
        if (first) by('state').forEach(([, an, n]) => spxoPart(t, an, n, d + (by('impact').length || /^frost_nova/.test(n) ? 220 : 0), { dur: Math.max(1700, n === 'sheep' ? 2000 : 0), loop: SPXO_SHEET[n][6] < 1500 && !SPXO_ONCE.test(n) || n === 'huntersmark_impact_head', fade: true }));
        if (list.some(q => /(chain)?lightning(bolt)?_impact/.test(q[2])) && !mi) SPX_T.lightning({ src: i ? T[i - 1] : src, tg: [t], pal: SPX_PAL.lightning, pn: 'lightning', s: 0.9, at: () => d - 40 });   // Kettenblitz: im Original ein Strahl zwischen den Zielen
        spxHit(hits, t.uid, d);
    });
    return hits;
}
