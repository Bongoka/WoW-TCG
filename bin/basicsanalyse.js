#!/usr/bin/env node
// Auswertung der Grundlagen-Simulation (bin/basicsim.js): liest alle reports/sim/basics/<test>_*/run.json und schreibt
// reports/sim/basics/analyse_<test>.md (Tabellen) und analyse_<test>.json.
//   node bin/basicsanalyse.js [quests|curve]      (ohne Angabe beide)
// Siegrate des Ablegers gegen das unveränderte Deck: je Paar (gleicher Seed, beide Sitze) Punktwert 0 / ½ / 1, KI aus der Streuung
// der Paare. Absolute Lage des Optimums: Bradley-Terry-Modell über Klassen (Quest-Zahl bzw. Ø-Kosten): Stärke f(Klasse), jede Partie
// ist f(Ableger) − f(Original) desselben Decks – Deck-Eigenheiten fallen heraus.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), BASE = path.join(ROOT, 'reports', 'sim', 'basics');
const tests = process.argv[2] ? [process.argv[2]] : ['quests', 'curve'];
const pct = x => (100 * x).toFixed(1);
const sig = x => 1 / (1 + Math.exp(-x));

for (const TEST of tests) {
    const runs = fs.readdirSync(BASE).filter(f => f.startsWith(TEST + '_') && fs.existsSync(path.join(BASE, f, 'run.json'))).map(f => JSON.parse(fs.readFileSync(path.join(BASE, f, 'run.json'), 'utf8')));
    if (!runs.length) { console.error(`keine Läufe für ${TEST}`); continue; }
    const decks = {}, variants = {};
    for (const r of runs) { for (const d of r.decks) decks[d.key] = d; r.variants.forEach(v => variants[v.deck + '|' + v.step] = v); }
    const games = runs.flatMap(r => r.games.map(g => ({ ...g, V: r.variants[g.v] })));
    const ok = games.filter(g => !g.crash);
    const L = [];
    L.push(`# Grundlagen-Simulation – ${TEST === 'quests' ? 'Test 1: Quest-Anzahl' : 'Test 2: Manakurve'}`, '',
        `${runs.length} Lauf/Läufe, ${ok.length} Partien (${games.length - ok.length} Abstürze ausgelassen, ${ok.filter(g => g.timeout).length} Zeitlimit = nach Lebenspunkten gewertet), ${Object.keys(decks).length} Decks, ${Object.keys(variants).length} Varianten. Rechenzeit ${runs.map(r => (r.secs / 60).toFixed(0) + ' min').join(' + ')}.`, '');

    // Paare: gleicher Seed, beide Sitze → Punktwert
    const pairKey = g => `${g.V.deck}|${g.V.step}|${g.pair}`;
    const pairs = {};
    for (const g of ok) { const k = pairKey(g); (pairs[k] = pairs[k] || { V: g.V, w: 0, n: 0 }); pairs[k].w += g.winner === g.vseat ? 1 : 0; pairs[k].n++; }
    const P = Object.values(pairs).map(p => ({ ...p, s: p.w / p.n }));
    const stat = list => {
        if (!list.length) return null;
        const n = list.length, m = list.reduce((a, p) => a + p.s, 0) / n;
        const sd = Math.sqrt(list.reduce((a, p) => a + (p.s - m) ** 2, 0) / Math.max(1, n - 1));
        const se = Math.max(sd, 0.3) / Math.sqrt(n);
        return { n, g: list.reduce((a, p) => a + p.n, 0), m, lo: m - 1.96 * se, hi: m + 1.96 * se };
    };
    const fmt = s => s ? `${pct(s.m)} % (${pct(s.lo)}–${pct(s.hi)}), n=${s.g}` : '–';
    const stepsAll = [...new Set(P.map(p => p.V.step))].sort((a, b) => a - b);
    const D = k => decks[k];
    const groups = [['gesamt', () => true], ['Aggro', p => D(p.V.deck).arch === 'Aggro'], ['Midrange', p => D(p.V.deck).arch === 'Midrange'], ['Control', p => D(p.V.deck).arch === 'Control'],
        ['Upper Deck', p => D(p.V.deck).epoch === 'UDE'], ['Cryptozoic', p => D(p.V.deck).epoch === 'CZE'], ['Meta-Decks', p => D(p.V.deck).src === 'meta'], ['Turnierdecks', p => D(p.V.deck).src === 'tourney']];
    const sLabel = TEST === 'quests' ? s => `${s}·Q` : s => `${s > 0 ? '+' : ''}${s}`;
    L.push(`## Siegrate des Ablegers je Stufe (50 % = so gut wie das Original; 95 %-KI aus Paaren)`, '');
    L.push(`| Gruppe | ${stepsAll.map(sLabel).join(' | ')} |`, `|---|${stepsAll.map(() => '---').join('|')}|`);
    const summary = {};
    for (const [name, f] of groups) {
        const row = stepsAll.map(s => { const st = stat(P.filter(p => p.V.step === s && f(p))); (summary[name] = summary[name] || {})[s] = st; return st ? `${pct(st.m)} ±${pct((st.hi - st.lo) / 2)} (${st.g})` : '–'; });
        L.push(`| ${name} | ${row.join(' | ')} |`);
    }
    L.push('');

    // Bradley-Terry über Klassen eines Merkmals: Ableger gegen Original
    function bt(title, feat, bins, filter = () => true, ref = null) {
        const G = ok.filter(g => filter(g)).map(g => ({ a: bins(feat(g.V)), b: bins(feat(D(g.V.deck))), y: g.winner === g.vseat ? 1 : 0 })).filter(x => x.a !== null && x.b !== null && x.a !== x.b);
        const labels = [...new Set(G.flatMap(x => [x.a, x.b]))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
        if (labels.length < 2) return null;
        const K = labels.length, idx = Object.fromEntries(labels.map((l, i) => [l, i])), th = new Array(K).fill(0), lam = 0.05;
        const cnt = new Array(K).fill(0); G.forEach(x => { cnt[idx[x.a]]++; cnt[idx[x.b]]++; });
        let H = null;
        for (let it = 0; it < 50; it++) {
            const g = th.map((t, i) => -lam * t); H = labels.map((_, i) => labels.map((__, j) => i === j ? -lam : 0));
            for (const x of G) { const i = idx[x.a], j = idx[x.b], p = sig(th[i] - th[j]), r = x.y - p, w = p * (1 - p);
                g[i] += r; g[j] -= r; H[i][i] -= w; H[j][j] -= w; H[i][j] += w; H[j][i] += w; }
            // Newton-Schritt: (−H) δ = g
            const A = H.map((row, i) => [...row.map(v => -v), g[i]]);
            for (let c = 0; c < K; c++) { let piv = c; for (let r = c + 1; r < K; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r; [A[c], A[piv]] = [A[piv], A[c]];
                for (let r = 0; r < K; r++) if (r !== c) { const fct = A[r][c] / A[c][c]; for (let k = c; k <= K; k++) A[r][k] -= fct * A[c][k]; } }
            let mx = 0; for (let i = 0; i < K; i++) { const dl = A[i][K] / A[i][i]; th[i] += dl; mx = Math.max(mx, Math.abs(dl)); }
            if (mx < 1e-6) break;
        }
        // Kovarianz = (−H)^-1
        const inv = (() => { const M = H.map((row, i) => [...row.map(v => -v), ...labels.map((_, j) => i === j ? 1 : 0)]);
            for (let c = 0; c < K; c++) { let piv = c; for (let r = c + 1; r < K; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r; [M[c], M[piv]] = [M[piv], M[c]];
                const d = M[c][c]; for (let k = 0; k < 2 * K; k++) M[c][k] /= d; for (let r = 0; r < K; r++) if (r !== c) { const fct = M[r][c]; for (let k = 0; k < 2 * K; k++) M[r][k] -= fct * M[c][k]; } }
            return M.map(row => row.slice(K)); })();
        // Bezug: beste Klasse oder vorgegebene; Siegrate jeder Klasse gegen die Bezugsklasse
        const best = th.indexOf(Math.max(...th)), r0 = ref !== null && idx[ref] !== undefined ? idx[ref] : best;
        const rows = labels.map((l, i) => { const d = th[i] - th[r0], v = inv[i][i] + inv[r0][r0] - 2 * inv[i][r0], se = Math.sqrt(Math.max(0, v));
            return { bin: l, n: cnt[i], wr: sig(d), lo: sig(d - 1.96 * se), hi: sig(d + 1.96 * se), th: th[i] }; });
        L.push(`### ${title}`, '', `Siegrate jeder Klasse gegen die stärkste Klasse **${labels[best]}** (dort 50 %), Bradley-Terry, ${G.length} Partien mit verschiedener Klasse; n = Partien mit Beteiligung der Klasse.`, '',
            `| Klasse | ${rows.map(r => r.bin).join(' | ')} |`, `|---|${rows.map(() => '---').join('|')}|`,
            `| vs. beste | ${rows.map((r, i) => i === best ? '**50 (Bezug)**' : `${pct(rows[i].wr)} (${pct(rows[i].lo)}–${pct(rows[i].hi)})`).join(' | ')} |`,
            `| n | ${rows.map(r => r.n).join(' | ')} |`, '');
        return { title, best: labels[best], rows };
    }
    const BT = [];
    const ORDER = ['0', '1-3', '4-6', '7-9', '10-12', '13-15', '16-19', '20-24', '25+', '<1.25', '1.25-1.75', '1.75-2.25', '2.25-2.75', '2.75-3.25', '3.25-3.75', '3.75-4.25', '4.25+', '<12', '12-17', '18-23', '24-29', '30-35', '36+', '0-2', '3-5', '6-8', '9-11', '12-15', '16+'];
    const binQ = q => q === 0 ? '0' : q <= 3 ? '1-3' : q <= 6 ? '4-6' : q <= 9 ? '7-9' : q <= 12 ? '10-12' : q <= 15 ? '13-15' : q <= 19 ? '16-19' : q <= 24 ? '20-24' : '25+';
    const binA = a => a < 1.25 ? '<1.25' : a < 1.75 ? '1.25-1.75' : a < 2.25 ? '1.75-2.25' : a < 2.75 ? '2.25-2.75' : a < 3.25 ? '2.75-3.25' : a < 3.75 ? '3.25-3.75' : a < 4.25 ? '3.75-4.25' : '4.25+';
    const early = x => x.b[0] + x.b[1], late = x => x.b[4] + x.b[5];
    const binE = e => e < 12 ? '<12' : e < 18 ? '12-17' : e < 24 ? '18-23' : e < 30 ? '24-29' : e < 36 ? '30-35' : '36+';
    const binL = e => e < 3 ? '0-2' : e < 6 ? '3-5' : e < 9 ? '6-8' : e < 12 ? '9-11' : e < 16 ? '12-15' : '16+';
    if (TEST === 'quests') {
        L.push('## Absolute Quest-Zahl (Bradley-Terry)', '');
        BT.push(bt('Alle Decks', v => v.Q, binQ));
        for (const a of ['Aggro', 'Midrange', 'Control']) BT.push(bt(`${a} (Ø-Kosten des Originals ${a === 'Aggro' ? '< 2.25' : a === 'Midrange' ? '2.25–2.85' : '> 2.85'})`, v => v.Q, binQ, g => D(g.V.deck).arch === a));
        for (const e of ['UDE', 'CZE']) BT.push(bt(e === 'UDE' ? 'Upper Deck' : 'Cryptozoic', v => v.Q, binQ, g => D(g.V.deck).epoch === e));
    } else {
        L.push('## Absolute Ø-Kosten der Nicht-Quests (Bradley-Terry)', '');
        BT.push(bt('Alle Decks', v => v.avg, binA));
        for (const a of ['Aggro', 'Midrange', 'Control']) BT.push(bt(`${a} (Original)`, v => v.avg, binA, g => D(g.V.deck).arch === a));
        for (const e of ['UDE', 'CZE']) BT.push(bt(e === 'UDE' ? 'Upper Deck' : 'Cryptozoic', v => v.avg, binA, g => D(g.V.deck).epoch === e));
        const qb = q => q <= 6 ? 'Q≤6' : q <= 11 ? 'Q7-11' : 'Q≥12';
        for (const q of ['Q≤6', 'Q7-11', 'Q≥12']) BT.push(bt(`Decks mit ${q} Quests`, v => v.avg, binA, g => qb(D(g.V.deck).Q) === q));
        L.push('## Kostenstufen (Bradley-Terry über Kartenanzahl)', '');
        BT.push(bt('Karten mit Kosten 0–2 (Frühphase)', early, binE));
        BT.push(bt('Karten mit Kosten 5+ (Spätphase)', late, binL));
    }

    // Glatte Schätzung des Optimums: logistisches Modell P(Ableger gewinnt) = σ(w·(φ(Ableger) − φ(Original))), φ quadratisch
    // (optional mit Wechselwirkung), Bootstrap über Decks (Decks mit Zurücklegen ziehen) für das Konfidenzintervall
    function fitLR(G, k) {
        const w = new Array(k).fill(0), lam = 1e-3;
        for (let it = 0; it < 40; it++) {
            const g = w.map(x => -lam * x), H = w.map((_, i) => w.map((__, j) => i === j ? lam : 0));
            for (const x of G) { let z = 0; for (let i = 0; i < k; i++) z += w[i] * x.d[i]; const p = sig(z), r = x.y - p, q = p * (1 - p);
                for (let i = 0; i < k; i++) { g[i] += r * x.d[i]; for (let j = 0; j < k; j++) H[i][j] += q * x.d[i] * x.d[j]; } }
            const A = H.map((row, i) => [...row, g[i]]);
            for (let c = 0; c < k; c++) { let piv = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r; [A[c], A[piv]] = [A[piv], A[c]];
                for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= k; j++) A[r][j] -= f * A[c][j]; } }
            let mx = 0; for (let i = 0; i < k; i++) { const dl = A[i][k] / A[i][i]; w[i] += dl; mx = Math.max(mx, Math.abs(dl)); }
            if (mx < 1e-7) break;
        }
        return w;
    }
    // x(v): Merkmal (Q bzw. Ø), z(deck): Wechselwirkungs-Größe; φ = [x, x², x·z]
    function quad(title, xOf, zOf, zVals, filter = () => true, scale = 1, zName = z => z + ': ') {
        const rows = ok.filter(filter).map(g => { const d = D(g.V.deck), xv = xOf(g.V) / scale, xo = xOf(d) / scale, z = zOf ? zOf(d) : 0;
            return { deck: g.V.deck, y: g.winner === g.vseat ? 1 : 0, d: zOf ? [xv - xo, xv * xv - xo * xo, (xv - xo) * z] : [xv - xo, xv * xv - xo * xo] }; });
        const k = zOf ? 3 : 2, byDeck = {}; rows.forEach(r => (byDeck[r.deck] = byDeck[r.deck] || []).push(r));
        const keys = Object.keys(byDeck); if (keys.length < 3) return null;
        const opt = (w, z) => { const b = w[1]; if (b >= 0) return null; return -(w[0] + (zOf ? w[2] * z : 0)) / (2 * b) * scale; };
        const w0 = fitLR(rows, k), zs = zOf ? zVals : [null];
        let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        const boots = zs.map(() => []); let noMax = 0;
        for (let b = 0; b < 300; b++) {
            const G = []; for (let i = 0; i < keys.length; i++) G.push(...byDeck[keys[Math.floor(rnd() * keys.length)]]);
            const w = fitLR(G, k); if (w[1] >= 0) { noMax++; continue; }
            zs.forEach((z, i) => boots[i].push(opt(w, z)));
        }
        const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
        // Flachheit: Siegrate eines Decks, das um ±Δ vom Optimum abweicht, gegen das Deck im Optimum
        const loss = dx => sig(w0[1] * (dx / scale) ** 2);
        const out = zs.map((z, i) => ({ z, opt: opt(w0, z), lo: q(boots[i], 0.025), hi: q(boots[i], 0.975) }));
        L.push(`### ${title}`, '', `${rows.length} Partien, ${keys.length} Decks; Bootstrap über Decks (300×${noMax ? `, davon ${noMax} ohne Maximum` : ''}).`, '');
        for (const o of out) L.push(`- ${o.z !== null ? zName(o.z) : ''}Optimum **${o.opt === null ? 'kein Maximum' : o.opt.toFixed(TEST === 'quests' ? 1 : 2)}** (95 %-KI ${isNaN(o.lo) ? '–' : o.lo.toFixed(TEST === 'quests' ? 1 : 2)}–${isNaN(o.hi) ? '–' : o.hi.toFixed(TEST === 'quests' ? 1 : 2)})`);
        const dd = TEST === 'quests' ? [2, 4, 6, 8, 12] : [0.25, 0.5, 0.75, 1, 1.5];
        L.push(`- Abweichung vom Optimum → Siegrate gegen das Deck im Optimum: ${dd.map(x => `±${x}: ${pct(loss(x))} %`).join(', ')}`, '');
        return { title, w: w0, out, loss: Object.fromEntries(dd.map(x => [x, loss(x)])) };
    }
    const QUAD = [];
    if (TEST === 'quests') {
        L.push('## Glatte Schätzung (quadratisch, Bootstrap über Decks)', '');
        QUAD.push(quad('Alle Decks', v => v.Q, null, null, () => true, 10));
        for (const a of ['Aggro', 'Midrange', 'Control']) QUAD.push(quad(a, v => v.Q, null, null, g => D(g.V.deck).arch === a, 10));
        for (const e of ['UDE', 'CZE']) QUAD.push(quad(e === 'UDE' ? 'Upper Deck' : 'Cryptozoic', v => v.Q, null, null, g => D(g.V.deck).epoch === e, 10));
        QUAD.push(quad('Optimum in Abhängigkeit von den Ø-Kosten (Wechselwirkung Q × Ø)', v => v.Q, d => d.avg, [1.5, 2, 2.5, 3, 3.5, 4], () => true, 10, z => `Ø-Kosten ${z}: `));
    } else {
        L.push('## Glatte Schätzung (quadratisch, Bootstrap über Decks)', '');
        QUAD.push(quad('Alle Decks', v => v.avg, null, null));
        for (const a of ['Aggro', 'Midrange', 'Control']) QUAD.push(quad(`${a} (Original)`, v => v.avg, null, null, g => D(g.V.deck).arch === a));
        for (const e of ['UDE', 'CZE']) QUAD.push(quad(e === 'UDE' ? 'Upper Deck' : 'Cryptozoic', v => v.avg, null, null, g => D(g.V.deck).epoch === e));
        QUAD.push(quad('Optimum in Abhängigkeit von der Quest-Zahl (Wechselwirkung Ø × Q)', v => v.avg, d => d.Q, [0, 4, 8, 12, 16], () => true, 1, z => `${z} Quests: `));
        QUAD.push(quad('Optimum in Abhängigkeit von den Ø-Kosten des Originals (Wechselwirkung Ø × Ø_orig)', v => v.avg, d => d.avg, [1.5, 2, 2.5, 3, 3.5], () => true, 1, z => `Original Ø ${z}: `));
    }

    // Zugmetriken: Ableger minus Original je Stufe
    const mets = [['Züge gesamt (Partie)', g => g.turns, false], ['eigene Züge', g => g.vs.t, true], ['ungenutzte Ressourcen je eigenem Zug', g => g.vs.free / Math.max(1, g.vs.t), true],
        ['Züge ohne gespielte Karte (Anteil)', g => g.vs.idle / Math.max(1, g.vs.t), true], ['Züge mit leerer Hand am Ende (Anteil)', g => g.vs.empty / Math.max(1, g.vs.t), true],
        ['Zugbeginn mit ≤ 1 Handkarte (Anteil)', g => g.vs.low / Math.max(1, g.vs.t), true], ['„steckt fest“: ≥2 frei, ≥2 Handkarten, nichts gespielt (Anteil)', g => g.vs.stuck / Math.max(1, g.vs.t), true],
        ['Karten gespielt in den eigenen Zügen 1–4', g => g.vs.e4n, true], ['ungenutzte Ressourcen in den Zügen 1–4', g => g.vs.e4free, true], ['abgeschlossene Quests je Partie', g => g.vs.quests, true]];
    const other = { 'eigene Züge': g => g.os.t, 'ungenutzte Ressourcen je eigenem Zug': g => g.os.free / Math.max(1, g.os.t), 'Züge ohne gespielte Karte (Anteil)': g => g.os.idle / Math.max(1, g.os.t),
        'Züge mit leerer Hand am Ende (Anteil)': g => g.os.empty / Math.max(1, g.os.t), 'Zugbeginn mit ≤ 1 Handkarte (Anteil)': g => g.os.low / Math.max(1, g.os.t),
        '„steckt fest“: ≥2 frei, ≥2 Handkarten, nichts gespielt (Anteil)': g => g.os.stuck / Math.max(1, g.os.t), 'Karten gespielt in den eigenen Zügen 1–4': g => g.os.e4n,
        'ungenutzte Ressourcen in den Zügen 1–4': g => g.os.e4free, 'abgeschlossene Quests je Partie': g => g.os.quests };
    const mean = (l, f) => l.length ? l.reduce((a, g) => a + f(g), 0) / l.length : NaN;
    L.push('## Spielverlauf je Stufe (Ableger; in Klammern das Original in denselben Partien)', '');
    L.push(`| Messwert | ${stepsAll.map(sLabel).join(' | ')} |`, `|---|${stepsAll.map(() => '---').join('|')}|`);
    const metJ = {};
    for (const [name, f, two] of mets) {
        L.push(`| ${name} | ${stepsAll.map(s => { const l = ok.filter(g => g.V.step === s); const a = mean(l, f), b = two && other[name] ? mean(l, other[name]) : null; (metJ[name] = metJ[name] || {})[s] = [a, b];
            return b === null ? a.toFixed(2) : `${a.toFixed(2)} (${b.toFixed(2)})`; }).join(' | ')} |`);
    }
    L.push('');

    // je Deck
    L.push('## Je Deck (Siegrate des Ablegers je Stufe, Partien je Zelle in Klammern)', '');
    L.push(`| Deck | Epoche | Typ | Q | Ø | Kurve 0-1/2/3/4/5/6+ | ${stepsAll.map(sLabel).join(' | ')} |`, `|---|---|---|---|---|---|${stepsAll.map(() => '---').join('|')}|`);
    const perDeck = {};
    for (const k of Object.keys(decks)) {
        const d = decks[k];
        L.push(`| ${k} ${d.name.replace(/\|/g, '/')} | ${d.epoch} | ${d.arch} | ${d.Q} | ${d.avg.toFixed(2)} | ${d.b.join('/')} | ${stepsAll.map(s => { const v = variants[k + '|' + s]; const l = ok.filter(g => g.V.deck === k && g.V.step === s);
            if (!l.length) return '–'; const w = l.filter(g => g.winner === g.vseat).length; (perDeck[k] = perDeck[k] || {})[s] = [w, l.length];
            return `${Math.round(100 * w / l.length)} (${l.length})${TEST === 'quests' ? ' Q' + v.Q : ' Ø' + v.avg.toFixed(1)}`; }).join(' | ')} |`);
    }
    L.push('');
    fs.writeFileSync(path.join(BASE, `analyse_${TEST}.md`), L.join('\n') + '\n');
    fs.writeFileSync(path.join(BASE, `analyse_${TEST}.json`), JSON.stringify({ test: TEST, games: ok.length, summary, bt: BT.filter(Boolean), quad: QUAD.filter(Boolean), metrics: metJ, perDeck }, null, 1));
    console.error(`${TEST}: ${ok.length} Partien → reports/sim/basics/analyse_${TEST}.md`);
}
