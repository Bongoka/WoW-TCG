// ============================================================================
// KARTENTEXT – setzt übersetzten Text als SVG über ein Kartenbild. Kennt kein bestimmtes Spiel:
// Maße, Schriften und Symbole kommen aus dem Layout, damit das Modul später unverändert ins kit/ des TCG-Templates passt.
//
//   CardText.svg(layout, text, opts) → { svg, report }
//   text:   { name, type, typeR, type2, type2R, body, flavor }
//   Zeichen im Text: **fett**  _kursiv_  \n = Absatz  {3} {X} = Kosten  {act} = Aktivieren  {->} = Pfeil  \u00AD = Trennstelle
//   report: { size, lines, over, small } – für die automatische Prüfung aller Karten
// Alle Maße in Karteneinheiten (viewBox), das SVG passt sich damit jeder Kartengröße an.
// ============================================================================
(function (G) {
    'use strict';
    const cv = document.createElement('canvas').getContext('2d'), cache = new Map();
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const r2 = v => Math.round(v * 100) / 100;
    // Breite bei Schriftgröße 1 (gemessen bei 200 px)
    function em(font, s) { const k = font + '|' + s; let w = cache.get(k); if (w === undefined) { cv.font = `200px "${font}"`; cache.set(k, w = cv.measureText(s).width / 200); } return w; }

    // Symbole: Breite in em, Zeichnung in einem Feld von 100 × 100 (Grundlinie bei y = 86)
    const SYM = {
        act: { w: 1.02, draw: (f, b) => `<path d="M12 48 38 14l22 8" fill="none" stroke="${f}" stroke-width="5"/><path d="M44 30 66 8l24 22v8" fill="${b}" stroke="${f}" stroke-width="5"/><rect x="33" y="36" width="60" height="54" rx="8" fill="${b}" stroke="${f}" stroke-width="7"/><path d="M4 26C24 6 56 10 64 34v20h13L63 76 48 54h8V38C52 22 28 16 4 26Z" fill="${f}"/>` },
        '->': { w: .92, draw: f => `<path d="M6 55h56V40l32 21-32 21V67H6Z" fill="${f}"/>` },
        cost: { w: .96, draw: (f, b, t, font) => `<circle cx="48" cy="54" r="45" fill="${f}"/><text x="48" y="77" text-anchor="middle" font-family="${font}" font-size="66" fill="${b}">${esc(t)}</text>` },
    };

    // Text → Absätze aus Wörtern; ein Wort besteht aus Stücken gleicher Schrift oder Symbolen
    function parse(body, F) {
        return body.split('\n').map(p => {
            const words = []; let word = [], bold = false, ital = false;
            const end = () => { if (word.length) words.push(word); word = []; };
            for (const t of p.split(/(\*\*|_|\{[^}]+\}|\s+)/)) {
                if (!t) continue;
                if (t === '**') bold = !bold; else if (t === '_') ital = !ital;
                else if (/^\s+$/.test(t)) end();
                else if (t[0] === '{') word.push({ sym: t.slice(1, -1) });
                else word.push({ t, font: bold ? F.bold : ital ? F.italic : F.text });
            }
            end(); return words;
        });
    }
    let track = 0;                                                               // Sperrung des Kartentexts in em
    const symOf = k => SYM[k] || SYM.cost;
    const tw = (f, t) => em(f, t) + track * t.length;
    const wEm = w => w.reduce((n, p) => n + (p.sym ? symOf(p.sym).w : tw(p.font, p.t.replace(/\u00AD/g, ''))), 0);
    // Bei Bedarf an einer Trennstelle teilen
    function split(word, max) {
        for (let i = word.length - 1; i >= 0; i--) {
            const p = word[i]; if (p.sym) continue;
            // auch nach einem Bindestrich im Wort (Allianz-Zwerg-Krieger …)
            const hy = [...p.t.matchAll(/[A-Za-zÄÖÜäöüß]-(?=[A-ZÄÖÜ][a-zäöüß])/g)].map(m => m.index + 2);
            for (const k of hy.reverse()) { const a = [...word.slice(0, i), { ...p, t: p.t.slice(0, k) }]; if (wEm(a) <= max) return [a, [{ ...p, t: p.t.slice(k) }, ...word.slice(i + 1)]]; }
            const cut = p.t.split('\u00AD');
            for (let k = cut.length - 1; k > 0; k--) {
                const a = [...word.slice(0, i), { ...p, t: cut.slice(0, k).join('') + '-' }];
                if (wEm(a) <= max) return [a, [{ ...p, t: cut.slice(k).join('\u00AD') }, ...word.slice(i + 1)]];
            }
        }
        return null;
    }
    function wrap(words, max, space) {
        const lines = []; let line = [], w = 0; const q = words.slice();
        while (q.length) {
            const x = q.shift(), n = wEm(x), add = (line.length ? space : 0) + n;
            if (w + add <= max) { line.push(x); w += add; continue; }
            const s = split(x, max - w - (line.length ? space : 0));
            if (s) { line.push(s[0]); w += (line.length > 1 ? space : 0) + wEm(s[0]); lines.push({ line, w }); q.unshift(s[1]); line = []; w = 0; }
            else { if (line.length) lines.push({ line, w }); line = [x]; w = n; }
        }
        if (line.length) lines.push({ line, w });
        return lines;
    }
    // Einzeilige Leiste (Name, Typzeile): wird schmaler gesetzt, wenn der Platz nicht reicht
    function bar(o, s, font, rep, key) {
        if (!s) return '';
        const w = em(font, s), size = Math.min(o.size, o.max / w), sw = size * (o.stroke || .17);
        if (size < o.size * .72) rep.small.push(key);
        rep.bars[key] = r2(size);
        return `<text x="${o.x}" y="${r2(o.y - (o.size - size) * .3)}" text-anchor="${o.anchor || 'start'}" font-family="${font}" font-size="${r2(size)}" fill="#fff" stroke="#000" stroke-width="${r2(sw)}" stroke-linejoin="round" paint-order="stroke">${esc(s)}</text>`;
    }

    G.CardText = { SYM, svg(L, T, o = {}) {
        const F = o.fonts, rep = { size: 0, lines: 0, over: false, small: [], bars: {} }, out = [];
        const ink = L.ink || '#111', paper = L.paper || '#fff';
        out.push(bar(L.name, T.name, F.name, rep, 'name'));
        // Typzeile links und rechts teilen sich die Breite
        for (const [k, a, b] of [['type', T.type, T.typeR], ['type2', T.type2, T.type2R]]) {
            const t = L[k]; if (!t || !a) continue;
            const room = t.r - t.x, wl = em(F.name, a), wr = b ? em(F.name, b) + 1 : 0, size = Math.min(t.size, room / (wl + wr));
            out.push(bar({ x: t.x, y: t.y, size, max: 1e9, stroke: t.stroke }, a, F.name, rep, k));
            if (b) out.push(bar({ x: t.r, y: t.y, size, max: 1e9, anchor: 'end', stroke: t.stroke }, b, F.name, rep, k + 'R'));
            if (size < t.size * .72) rep.small.push(k);
        }
        // Flavortext: zentriert, wächst von unten nach oben
        const B = L.body; let bottom = B.bottom;
        track = 0; if (T.flavor) {
            // Vorgegebene Zeilen werden eher etwas kleiner gesetzt als neu umbrochen
            const f = L.flavor, sp = em(F.flavor, ' '), given = T.flavor.split('\n'); let size = f.size, ls;
            const mk = s => given.flatMap(p => wrap(p.split(' ').map(t => [{ t, font: F.flavor }]), f.w / s, sp));
            for (ls = mk(size); ls.length > (given.length > 1 ? given.length : 3) && size > f.size * .8;) ls = mk(size -= .5);
            const lh = size * .9; ls.forEach((l, i) => out.push(`<text x="${f.x}" y="${r2(f.y - (ls.length - 1 - i) * lh)}" text-anchor="middle" font-family="${F.flavor}" font-size="${r2(size)}" fill="${ink}">${esc(l.line.map(w => w[0].t).join(' '))}</text>`));
            bottom = Math.min(bottom, f.y - (ls.length - 1) * lh - size * 1.05);
        }
        // Regeltext: größte Schrift, die passt
        if (T.body) {
            track = B.track || 0; const ps = parse(T.body, F), sp = tw(F.text, ' '), LH = B.lh || 1.1, GAP = B.gap || .24;
            const fit = box => {
                const W = box.r - box.x, room = Math.min(bottom, box.bottom) - box.top;
                for (let size = B.size; ; size -= .5) {
                    const ls = ps.map(p => wrap(p, W / size, sp)), n = ls.reduce((a, l) => a + l.length, 0), h = (n - 1) * size * LH + (ls.length - 1) * size * GAP + size * .95;
                    if ((h <= room && !ls.some(l => l.some(x => x.w * size > W + 1))) || size <= B.min) return { box, size, ls, n, h, over: h > room + 1 || ls.some(l => l.some(x => x.w * size > W + 1)) };
                }
            };
            // Mehrere mögliche Textflächen (z. B. über den Wert-Icons oder schmal dazwischen): die mit der größten Schrift
            const best = (B.boxes || [B]).map(fit).sort((p, q) => (p.over - q.over) || (q.size - p.size))[0], { size, h } = best, ps2 = best.ls, X0 = best.box.x, W = best.box.r - X0, top = best.box.top, low = Math.min(bottom, best.box.bottom);
            rep.size = size; rep.lines = best.n; rep.over = best.over; if (size < B.min + 1) rep.small.push('body');
            const allShort = B.align !== 'left' && ps2.every(l => l.length === 1);                       // nur einzeilige Absätze stehen auf den Karten mittig
            const mid = Math.max(top + h / 2, Math.min(low - h / 2, best.box.mid || B.mid || (top + low) / 2));
            let y = mid - h / 2 + size * .76;
            ps2.forEach((ls, pi) => {
                if (pi) y += size * GAP;
                const centre = allShort || (ls.length === 1 && /^\*\*[^*]+\*\*$/.test(T.body.split('\n')[pi]));
                for (const l of ls) {
                    let x = centre ? X0 + (W - l.w * size) / 2 : X0, run = '', rx = 0, rf = '';
                    const flush = () => { if (run) out.push(`<text x="${r2(rx)}" y="${r2(y)}" font-family="${rf}" font-size="${size}" letter-spacing="${r2(track * size)}" fill="${ink}">${esc(run)}</text>`); run = ''; };
                    l.line.forEach((w, wi) => {
                        if (wi) { x += sp * size; flush(); }
                        for (const p of w) {
                            if (p.sym) { flush(); const S = symOf(p.sym); out.push(`<g transform="translate(${r2(x)} ${r2(y - size * .86)}) scale(${r2(size) / 100})">${S.draw(ink, paper, p.sym, F.name)}</g>`); x += S.w * size; }
                            else { const t = p.t.replace(/\u00AD/g, ''); flush(); run = t; rx = x; rf = p.font; x += tw(p.font, t) * size; }
                        }
                    });
                    flush(); y += size * LH;
                }
            });
        }
        return { svg: `<svg class="ct-svg" viewBox="0 0 ${L.w} ${L.h}" xmlns="http://www.w3.org/2000/svg" text-rendering="geometricPrecision" aria-hidden="true">${out.join('')}</svg>`, report: rep };
    } };
})(globalThis);
