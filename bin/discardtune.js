// Discard-Gewichtung messen: "shadow discard" gegen die Archiv-Auswahl (DECK_ARCHIVE_PICKS), nur die Discard-Seite bekommt
// AI_W.oppCard = Standard × Faktor. Gleiche Seeds für jeden Faktor (Auswertung Partie für Partie gegen Faktor 1).
// node bin/discardtune.js --f 0,0.5,1,2,4 --n 40 [--seed 1] [--workers 10] [--key oppCard] [--deck "shadow discard"]
// --v '[{"oppCard":10},{"oppCard":10,"oppCardTail":0.5}]': Gewichts-Varianten der Discard-Seite (erste = Basis für den Vergleich)
// --search MS: volle CPU-Suche wie im Spiel (searchBestAction, Zeitbudget MS je Entscheidung) statt der schnellen Sim-KI
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..');
if (isMainThread) {
    const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : A[i + 1]; };
    const V = arg('--v') ? JSON.parse(arg('--v')) : null, F = V ? V.map((_, i) => i) : arg('--f', '0,0.5,1,2,4').split(',').map(Number), N = +arg('--n', 40), seed0 = +arg('--seed', 1);
    const search = +arg('--search', 0), NO = +arg('--opps', 15);   // --opps: nur die ersten N Gegner (Probelauf)
    const W = +arg('--workers', Math.max(1, Math.min(10, os.cpus().length - 2))), key = arg('--key', 'oppCard'), deckName = arg('--deck', 'shadow discard');
    const jobs = []; for (let i = 0; i < N; i++) for (let o = 0; o < NO; o++) for (const f of F) jobs.push({ sd: seed0 + i, o, f });
    const res = []; let next = 0, done = 0; const t0 = Date.now();
    const pump = w => { if (next < jobs.length) w.postMessage(jobs[next++]); else w.terminate(); };
    for (let k = 0; k < W; k++) { const w = new Worker(__filename, { workerData: { key, deckName, search, V } });
        w.on('message', m => { if (m.ready) return pump(w); res.push(m); done++; if (done % 50 === 0) process.stderr.write(`\r${done}/${jobs.length} ${((Date.now() - t0) / 1000).toFixed(0)} s`); pump(w);
            if (done === jobs.length) report(); }); }
    function report() {
        const out = path.join(ROOT, 'reports', 'discardtune', `${V ? 'var' + Date.now() % 1e6 : key}${search ? '_search' + search : ''}_${F.join('_')}_n${N}_s${seed0}.json`); fs.writeFileSync(out, JSON.stringify(res));
        const by = {}; for (const r of res) (by[r.f] = by[r.f] || []).push(r);
        const base = {}; for (const r of by[V ? 0 : 1] || []) base[r.sd + ':' + r.o] = r.won;
        console.log(`\n${key} (Discard-Seite, ${search ? 'Suche ' + search + ' ms' : 'schnelle Sim-KI'}), ${N} Seeds × 15 Gegner, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
        for (const f of F) { const L = by[f].filter(r => !r.err), w = L.filter(r => r.won).length, p = w / L.length, ci = 1.96 * Math.sqrt(p * (1 - p) / L.length);
            let up = 0, dn = 0; for (const r of L) { const b = base[r.sd + ':' + r.o]; if (b === undefined) continue; if (r.won && !b) up++; if (!r.won && b) dn++; }
            console.log(`  ${V ? JSON.stringify(V[f]) : '×' + f}: ${(100 * p).toFixed(1)} % ± ${(100 * ci).toFixed(1)}  (gegen ×1: +${up} / −${dn}, netto ${up - dn})  Fehler ${by[f].length - L.length}`); }
        const opp = {}; for (const r of res) if (!r.err) { const k = r.opp; opp[k] = opp[k] || {}; opp[k][r.f] = (opp[k][r.f] || 0) + (r.won ? 1 : 0); }
        console.log('  je Gegner (Siege von ' + N + '): ' + F.map(f => '×' + f).join(' '));
        for (const k in opp) console.log('   ' + k.padEnd(28) + F.map(f => String(opp[k][f] || 0).padStart(5)).join(''));
        console.log('  ' + out);
    }
} else {
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.localStorage = { getItem: () => null, setItem: () => {} };
    const files = fs.readFileSync(path.join(ROOT, 'bin', 'aicompare.js'), 'utf8').match(/for \(const f of (\[[^\]]+\])/)[1];
    const ce = console.error; console.error = () => {};
    for (const f of eval(files)) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
    const src = fs.readFileSync(path.join(ROOT, 'js', 'features.js'), 'utf8');
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', 'deckarchive.js'), 'utf8'));
    const picks = eval(src.match(/const DECK_ARCHIVE_PICKS = (\[[\s\S]*?\]);/)[1]);
    let play = simulateOneGame;
    if (workerData.search) { AI_BUDGET.normal = workerData.search;
        const src2 = simulateOneGameCore.toString().replace(/fastAiAction\(s, pid\)/g, "searchBestAction(s, pid, 'normal')").replace(/SIM_MAX_MS/g, '1800000').replace('function simulateOneGameCore', 'function simSearchCore');
        if (!/searchBestAction/.test(src2)) throw new Error('Ersetzung fehlgeschlagen');
        vm.runInThisContext(src2); play = (A, B) => simSearchCore(A, B); }
    const me = DECK_ARCHIVE.find(d => d.name === workerData.deckName);
    const opps = picks.map(id => DECK_ARCHIVE.find(d => d.id === id)).filter(d => d && d.id !== me.id);
    parentPort.on('message', ({ sd, o, f }) => {
        const od = opps[o], seat = (sd + o) % 2 ? 1 : 2;
        AI_W[1] = AI_W[2] = null; AI_W[seat] = workerData.V ? workerData.V[f] : { [workerData.key]: AI_W_DEF[workerData.key] * f };
        Math.random = seededRandom(sd * 1000 + o);
        const A = { hero: me.hero, cards: me.cards }, B = { hero: od.hero, cards: od.cards };
        try { const r = seat === 1 ? play(A, B) : play(B, A); parentPort.postMessage({ sd, o, f, opp: od.name, won: r.winner === seat, turns: r.turns, timeout: r.timeout }); }
        catch (e) { parentPort.postMessage({ sd, o, f, opp: od.name, err: String(e.message).slice(0, 100) }); }
    });
    parentPort.postMessage({ ready: true });
}
