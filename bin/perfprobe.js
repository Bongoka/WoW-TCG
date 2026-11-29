#!/usr/bin/env node
// Performance-Messung im echten Browser (Chrome über das DevTools-Protokoll, ohne Zusatzpakete).
// Misst je Szenario: Auslastung je Thread (JS/Stil/Layout/Zeichnen, Compositor, Raster, GPU), Anzahl und Kosten von
// Stil-Neuberechnung/Layout/Paint, die teuersten JS-Funktionen, Timer/rAF/Event-Handler je Aufrufstelle, DOM-Änderungen
// je Element, laufende Animationen (Anteil der Zeit, animierte Eigenschaften, nur Compositor oder Neuzeichnen) und welche
// Elemente neu gezeichnet werden.
//
//   node bin/perfprobe.js                       alle Szenarien: menu, idle (eigener Zug, keine Eingabe), watch (CPU gegen CPU)
//   node bin/perfprobe.js idle watch            nur diese
//   Optionen: --secs N (Messdauer je Szenario, Standard 15)  --w 1280 --h 800 --dpr 2 (Tablet-Bildschirm)
//             --cpu 4 (CPU künstlich 4× langsamer)  --headed (sichtbares Fenster, echte GPU)  --trace (Trace-Datei speichern,
//             in Chrome DevTools > Performance laden)  --out DIR (Standard perf-out/)
//   Tablet (App mit WebView-Debugging, per USB):  adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof de.wowtcg.game)
//             node bin/perfprobe.js --connect 9222 --secs 30     → misst die laufende App, während man spielt
//             (Timer, die vor dem Verbinden angelegt wurden, zählt die Timer-Liste nicht; alles andere schon)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
const ARGS = process.argv.slice(2);
const opt = (k, d) => { const i = ARGS.indexOf('--' + k); return i >= 0 ? ARGS[i + 1] : d; };
const flag = k => ARGS.includes('--' + k);
const SECS = +opt('secs', 15), W = +opt('w', 1280), H = +opt('h', 800), DPR = +opt('dpr', 2), CPU = +opt('cpu', 1);
const OUT = path.resolve(opt('out', path.join(ROOT, 'perf-out')));
const CONNECT = opt('connect', null);
const PCJS = flag('pcjs') ? path.resolve(opt('pcjs-dir', ROOT)) : null;              // --connect --pcjs: Gerät lädt das Spiel vom PC (USB, adb reverse) – A/B-Vergleich; --pcjs-dir DIR: Dateien zuerst aus DIR
const VALUED = new Set(['serial', 'css', 'js', 'secs', 'w', 'h', 'dpr', 'cpu', 'out', 'connect', 'pcjs-dir', 'tag']);
const TAG = opt('tag', '');
const XCSS = opt('css', ''), XJS = opt('js', '');                                    // nach dem Aufbau: CSS einfügen / JS ausführen (z. B. eine Animation probeweise aus)
const SCEN = ARGS.filter((a, i) => !a.startsWith('--') && !(i > 0 && ARGS[i - 1].startsWith('--') && VALUED.has(ARGS[i - 1].slice(2))));
const SCENARIOS = SCEN.length ? SCEN : ['menu', 'idle', 'watch'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- kleiner statischer Server ----------
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.gif': 'image/gif' };
function serve(overlay, port = 0, host = '127.0.0.1') {
    return new Promise(res => {
        const srv = http.createServer((q, r) => {
            let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
            const f = overlay && fs.existsSync(path.join(overlay, p)) ? path.join(overlay, p) : path.join(ROOT, p);
            if (!f.startsWith(ROOT) && !(overlay && f.startsWith(overlay))) { r.writeHead(403); return r.end(); }
            fs.stat(f, (e, st) => {
                if (e) { r.writeHead(404); return r.end(); }
                if (st.isDirectory()) {                                                      // Ordnerliste (Hintergründe, Musik …)
                    const items = fs.readdirSync(f).map(n => `<a href="${encodeURIComponent(n)}">${n}</a>`).join('\n');
                    r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(`<html><body>${items}</body></html>`);
                }
                r.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': overlay !== undefined ? 'no-store' : 'max-age=3600' });
                fs.createReadStream(f).pipe(r);
            });
        });
        srv.listen(port, host, () => res(srv));
    });
}

// ---------- DevTools-Protokoll ----------
class CDP {
    constructor(url) { this.url = url; this.id = 0; this.cb = new Map(); this.h = {}; }
    open() { return new Promise((r, j) => { this.ws = new WebSocket(this.url); this.ws.onopen = () => r(this); this.ws.onerror = j;
        this.ws.onmessage = m => { const d = JSON.parse(m.data);
            if (d.id) { const c = this.cb.get(d.id); this.cb.delete(d.id); if (c) d.error ? c.j(new Error(d.error.message)) : c.r(d.result); }
            else (this.h[d.method] || []).forEach(f => f(d.params)); }; }); }
    send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((r, j) => this.cb.set(id, { r, j })); }
    on(m, f) { (this.h[m] || (this.h[m] = [])).push(f); }
    once(m) { return new Promise(r => { const f = p => { this.h[m] = this.h[m].filter(x => x !== f); r(p); }; this.on(m, f); }); }
    async eval(expr, awaitPromise = true) {
        const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true });
        if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
        return r.result.value;
    }
}
const getJSON = url => new Promise((r, j) => http.get(url, res => { let b = ''; res.on('data', d => b += d); res.on('end', () => { try { r(JSON.parse(b)); } catch (e) { j(e); } }); }).on('error', j));

function findChrome() {
    const c = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'];
    return c.find(f => fs.existsSync(f));
}
async function launch() {
    const exe = findChrome(); if (!exe) throw new Error('Kein Chrome/Edge gefunden');
    const port = 9300 + Math.floor(Math.random() * 600);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wtcg-perf-'));
    const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required',
        '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', `--window-size=${W},${H + 100}`, 'about:blank'];
    if (!flag('headed')) args.unshift('--headless=new');
    const proc = spawn(exe, args, { stdio: 'ignore' });
    for (let i = 0; i < 60; i++) { try { await getJSON(`http://127.0.0.1:${port}/json/version`); break; } catch (e) { await sleep(250); } }
    return { proc, port, dir };
}
async function pageTarget(port) {
    const list = await getJSON(`http://127.0.0.1:${port}/json/list`);
    const pages = list.filter(t => t.type === 'page');
    return pages.find(t => /index\.html|localhost|127\.0\.0\.1|file:|appassets/.test(t.url)) || pages[0];
}

// ---------- Messcode in der Seite ----------
// Zählt Timer/rAF/Event-Handler je Aufrufstelle (Anzahl, Zeit), DOM-Änderungen je Element und tastet laufende Animationen ab.
const INSTR = String.raw`(() => {
  if (window.__perf) return;
  const P = window.__perf = { on: false, timers: {}, muts: {}, mutN: 0, anims: {}, samples: 0, t0: 0 };
  const oST = window.setTimeout, oSI = window.setInterval, oRAF = window.requestAnimationFrame;
  const site = () => { const s = (new Error().stack || '').split('\n');
    for (let i = 3; i < s.length; i++) { const l = s[i]; if (/perfprobe|__perf/.test(l)) continue;
      const m = l.match(/at (?:(.*?) \()?.*?([^\/\s()]+?\.js)(?:\?[^:]*)?:(\d+):\d+\)?\s*$/); if (m) return (m[1] ? m[1].replace(/^Object\./, '') + ' ' : '') + m[2] + ':' + m[3]; }
    return '?'; };
  const rec = (k) => P.timers[k] || (P.timers[k] = { n: 0, ms: 0, max: 0 });
  const timed = (r, cb, self, x) => { if (!P.on) return cb.apply(self, x); const t = performance.now();
    try { return cb.apply(self, x); } finally { const d = performance.now() - t; r.n++; r.ms += d; if (d > r.max) r.max = d; } };
  const wrapT = (kind, orig) => function (cb, ...a) { if (typeof cb !== 'function') return orig.call(window, cb, ...a);
    const r = rec(kind + ' ' + site()); return orig.call(window, function (...x) { return timed(r, cb, this, x); }, ...a); };
  window.setTimeout = wrapT('timeout', oST); window.setInterval = wrapT('interval', oSI); window.requestAnimationFrame = wrapT('raf', oRAF);
  const WM = new WeakMap(), oAdd = EventTarget.prototype.addEventListener, oRem = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, o) { if (typeof fn !== 'function') return oAdd.call(this, type, fn, o);
    let w = WM.get(fn); if (!w) { const r = rec('event ' + type + ' ' + site()); w = function (...x) { return timed(r, fn, this, x); }; WM.set(fn, w); }
    return oAdd.call(this, type, w, o); };
  EventTarget.prototype.removeEventListener = function (type, fn, o) { return oRem.call(this, type, (fn && WM.get(fn)) || fn, o); };
  const desc = (n) => { if (!n) return '?'; let e = n.nodeType === 1 ? n : n.parentElement; const own = e ? e.tagName.toLowerCase() + (e.classList && e.classList[0] ? '.' + e.classList[0] : '') : '#text';
    let a = e; while (a && !a.id) a = a.parentElement; return (a ? '#' + a.id : 'doc') + (a === e ? '' : ' ' + own); };
  const start = () => {
    new MutationObserver(list => { if (!P.on) return; for (const m of list) { P.mutN++;
      const k = m.type === 'attributes' ? 'attr ' + m.attributeName : m.type === 'childList' ? 'children' : 'text';
      const key = k + ' @ ' + desc(m.target); const r = P.muts[key] || (P.muts[key] = { n: 0, add: 0 }); r.n++; if (m.addedNodes) r.add += m.addedNodes.length; } })
      .observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    oSI.call(window, () => { if (!P.on || !document.getAnimations) return; P.samples++; const seen = new Set();
      for (const a of document.getAnimations()) { if (a.playState !== 'running') continue;
        const t = a.effect && a.effect.target; const name = a.animationName ? 'css ' + a.animationName : a.transitionProperty ? 'transition ' + a.transitionProperty : 'js ' + (a.id || 'animate()');
        const key = name + ' @ ' + (t ? desc(t) + (t.nodeType === 1 && t.id ? '' : '') : '?'); if (seen.has(key)) { P.anims[key].multi = true; continue; } seen.add(key);
        let props = []; try { const kf = a.effect.getKeyframes(); props = [...new Set(kf.flatMap(f => Object.keys(f).filter(x => !['offset', 'easing', 'composite', 'computedOffset'].includes(x))))]; } catch (e) {}
        if (a.transitionProperty) props = [a.transitionProperty];
        const r = P.anims[key] || (P.anims[key] = { n: 0, props, count: 0 }); r.n++; } }, 250);
  };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
  P.reset = () => { for (const r of Object.values(P.timers)) { r.n = 0; r.ms = 0; r.max = 0; } P.muts = {}; P.mutN = 0; P.anims = {}; P.samples = 0; P.t0 = performance.now(); };
  P.dump = () => ({ timers: P.timers, muts: P.muts, mutN: P.mutN, anims: P.anims, samples: P.samples, ms: performance.now() - P.t0,
    dom: document.getElementsByTagName('*').length, imgs: document.images.length, visibleImgs: [...document.images].filter(i => i.offsetParent).length });
})();`;

// ---------- Auswertung ----------
const TRACE_CATS = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'v8.execute', 'blink', 'cc', 'gpu', 'viz',
    'toplevel', 'disabled-by-default-devtools.timeline.paint'].join(',');
function analyzeTrace(evs, secs) {
    const thr = {}, proc = {};
    for (const e of evs) if (e.ph === 'M') { if (e.name === 'thread_name') thr[e.pid + ':' + e.tid] = e.args.name; if (e.name === 'process_name') proc[e.pid] = e.args.name; }
    // Renderer der Seite: der CrRendererMain mit den meisten Ereignissen
    const cnt = {}; for (const e of evs) if (e.ph === 'X') { const k = e.pid + ':' + e.tid; cnt[k] = (cnt[k] || 0) + 1; }
    const mains = Object.keys(thr).filter(k => thr[k] === 'CrRendererMain').sort((a, b) => (cnt[b] || 0) - (cnt[a] || 0));
    const mainKey = mains[0], rpid = mainKey && mainKey.split(':')[0];
    const gpid = Object.keys(proc).find(p => /GPU/i.test(proc[p]));
    const busy = {}, byName = {};
    const groups = k => { const [pid] = k.split(':'), n = thr[k] || '?';
        if (pid === rpid) return n === 'CrRendererMain' ? 'Seite: Hauptthread (JS, Stil, Layout, Paint)' : n === 'Compositor' ? 'Seite: Compositor' : /Raster|TileWorker/.test(n) ? 'Seite: Raster' : null;
        if (/CrGpuMain|GpuMain/.test(n)) return 'GPU: Hauptthread';                      // WebView: GPU-Threads im App-Prozess
        if (/VizCompositor/.test(n)) return 'GPU: Viz (Bild zusammensetzen)';
        return null; };
    const perThread = {};
    for (const e of evs) if (e.ph === 'X' && e.dur != null) { const k = e.pid + ':' + e.tid; (perThread[k] || (perThread[k] = [])).push(e); }
    for (const [k, list] of Object.entries(perThread)) {
        const g = groups(k); if (!g) continue;
        list.sort((a, b) => a.ts - b.ts || b.dur - a.dur);
        let end = -1, sum = 0; for (const e of list) { if (e.ts >= end) { sum += e.dur; end = e.ts + e.dur; } }    // nur oberste Ebene
        busy[g] = (busy[g] || 0) + sum / 1000;
        if (k === mainKey || (k.split(':')[0] === rpid && /Raster|TileWorker|Compositor/.test(thr[k] || ''))) for (const e of list) {
            const r = byName[e.name] || (byName[e.name] = { n: 0, ms: 0 }); r.n++; r.ms += e.dur / 1000; }
    }
    // Paint je Element (nodeId → später aufgelöst)
    const paints = {};
    for (const e of perThread[mainKey] || []) if (e.name === 'Paint') { const d = e.args && e.args.data || {}; const id = d.nodeId || 0;
        const r = paints[id] || (paints[id] = { n: 0, ms: 0, area: 0 }); r.n++; r.ms += e.dur / 1000;
        if (d.clip && d.clip.length >= 8) r.area += Math.abs((d.clip[2] - d.clip[0]) * (d.clip[5] - d.clip[1])); }
    const frames = evs.filter(e => e.name === 'BeginMainThreadFrame' && e.pid + '' === rpid).length;
    const drawn = evs.filter(e => (e.name === 'DrawFrame' || e.name === 'Graphics.Pipeline.DrawAndSwap') && (e.ph === 'X' || e.ph === 'b' || e.ph === 'I')).length;
    return { busy, byName, paints, frames, drawn, secs };
}
function analyzeProfile(p) {
    const byId = new Map(p.nodes.map(n => [n.id, n])); const parent = new Map();
    for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
    const per = (p.endTime - p.startTime) / 1000 / Math.max(1, p.samples.length);        // ms je Probe
    const key = n => { const f = n.callFrame; if (!f.url) return f.functionName || '(anon)'; return (f.functionName || '(anonym)') + ' ' + f.url.split('/').pop().split('?')[0] + ':' + (f.lineNumber + 1); };
    const self = {}, total = {}, file = {};
    for (const s of p.samples) {
        const n = byId.get(s); const k = key(n); self[k] = (self[k] || 0) + per;
        const u = n.callFrame.url ? n.callFrame.url.split('/').pop().split('?')[0] : n.callFrame.functionName; file[u] = (file[u] || 0) + per;
        const seen = new Set(); let id = s; while (id != null) { const m = byId.get(id); const kk = key(m); if (!seen.has(kk)) { seen.add(kk); total[kk] = (total[kk] || 0) + per; } id = parent.get(id); }
    }
    return { self, total, file };
}
const COMP_ONLY = new Set(['transform', 'opacity', 'translate', 'rotate', 'scale', 'offsetDistance', 'offset-distance']);
const top = (o, n, f = v => v) => Object.entries(o).sort((a, b) => f(b[1]) - f(a[1])).slice(0, n);
const fm = x => x >= 100 ? Math.round(x) + '' : x.toFixed(1);
const pad = (s, n) => (s + '').padEnd(n);

async function nodeNames(c, ids) {
    const out = {};
    try { await c.send('DOM.getDocument', { depth: 0 });
        const r = await c.send('DOM.pushNodesByBackendIdsToFrontend', { backendNodeIds: ids.map(Number) });
        for (let i = 0; i < ids.length; i++) { const nid = r.nodeIds[i]; if (!nid) { out[ids[i]] = '(weg)'; continue; }
            try { const d = (await c.send('DOM.describeNode', { nodeId: nid })).node; const a = {}; for (let j = 0; j < (d.attributes || []).length; j += 2) a[d.attributes[j]] = d.attributes[j + 1];
                out[ids[i]] = d.nodeName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.class ? '.' + a.class.trim().split(/\s+/).slice(0, 3).join('.') : ''); } catch (e) { out[ids[i]] = '?'; } }
    } catch (e) {}
    return out;
}

function report(name, T, Pr, D, names) {
    const L = [], secs = T.secs;
    L.push(`\n================ ${name} (${secs} s) ================`);
    L.push('Auslastung (Anteil eines Kerns):');
    for (const [g, ms] of top(T.busy, 10)) L.push(`  ${pad(g, 48)} ${pad(fm(ms / secs / 10) + ' %', 8)} (${fm(ms)} ms)`);
    L.push(`Bilder: Hauptthread-Frames ${T.frames} (${fm(T.frames / secs)}/s), gezeichnet ${T.drawn} (${fm(T.drawn / secs)}/s)`);
    const want = ['RunTask', 'FunctionCall', 'TimerFire', 'FireAnimationFrame', 'EventDispatch', 'EvaluateScript', 'v8.compile', 'MinorGC', 'MajorGC', 'V8.GC_SCAVENGER', 'UpdateLayoutTree', 'Layout',
        'PrePaint', 'Paint', 'PaintImage', 'Layerize', 'UpdateLayer', 'Commit', 'Decode Image', 'ImageDecodeTask', 'RasterTask', 'ParseHTML', 'HitTest', 'ScheduleStyleRecalculation', 'InvalidateLayout', 'Animation'];
    L.push('Hauptthread/Raster je Vorgang (Anzahl · Zeit, verschachtelt):');
    for (const w of want) { const r = T.byName[w]; if (r) L.push(`  ${pad(w, 26)} ${pad(r.n + '×', 9)} ${pad(fm(r.n / secs) + '/s', 9)} ${fm(r.ms)} ms`); }
    if (Pr) {
        L.push('JS: teuerste Funktionen (Eigenzeit):');
        for (const [k, ms] of top(Pr.self, 18)) L.push(`  ${pad(fm(ms) + ' ms', 10)} ${k}`);
        L.push('JS: inklusive Aufrufe darunter:');
        for (const [k, ms] of top(Pr.total, 14).filter(([k]) => !/^\((root|program|idle)\)/.test(k))) L.push(`  ${pad(fm(ms) + ' ms', 10)} ${k}`);
        L.push('JS: je Datei (Eigenzeit):');
        for (const [k, ms] of top(Pr.file, 10)) L.push(`  ${pad(fm(ms) + ' ms', 10)} ${k}`);
    }
    if (D) {
        L.push(`Timer / rAF / Events je Aufrufstelle (Aufrufe · Zeit · längster):`);
        for (const [k, r] of top(D.timers, 22, r => r.ms + r.n * 0.002).filter(([, r]) => r.n)) L.push(`  ${pad(r.n + '×', 8)} ${pad(fm(r.n / secs) + '/s', 9)} ${pad(fm(r.ms) + ' ms', 10)} max ${pad(fm(r.max), 6)} ${k}`);
        L.push(`DOM-Änderungen: ${D.mutN} (${fm(D.mutN / secs)}/s) · DOM-Knoten ${D.dom} · Bilder ${D.imgs} (sichtbar ${D.visibleImgs})`);
        for (const [k, r] of top(D.muts, 16, r => r.n)) L.push(`  ${pad(r.n + '×', 8)} ${pad(fm(r.n / secs) + '/s', 9)} ${k}${r.add ? ' (+' + r.add + ' Knoten)' : ''}`);
        L.push(`Laufende Animationen (Anteil der Messzeit · animierte Eigenschaften · Kosten):`);
        for (const [k, r] of top(D.anims, 25, r => r.n)) { const comp = r.props.length && r.props.every(p => COMP_ONLY.has(p));
            L.push(`  ${pad(Math.round(100 * r.n / Math.max(1, D.samples)) + ' %', 6)} ${pad(comp ? 'Compositor' : 'NEUZEICHNEN', 12)} ${pad(r.props.join(',').slice(0, 40), 41)} ${k}${r.multi ? ' (mehrfach)' : ''}`); }
    }
    L.push('Neu gezeichnete Elemente (Paint-Aufrufe · Zeit):');
    for (const [id, r] of top(T.paints, 15, r => r.ms)) L.push(`  ${pad(r.n + '×', 8)} ${pad(fm(r.n / secs) + '/s', 9)} ${pad(fm(r.ms) + ' ms', 10)} ${names[id] || (id === '0' ? '(Dokument)' : 'Knoten ' + id)}`);
    return L.join('\n');
}

// ---------- Szenarien ----------
async function waitFor(c, expr, ms, step = 250) { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.eval(expr)) return true; } catch (e) {} await sleep(step); } return false; }
async function setup(c, name) {
    await waitFor(c, `document.readyState === 'complete' && typeof initGame === 'function'`, 60000);
    await sleep(3000);
    if (name === 'menu') { await waitFor(c, `!!document.querySelector('#main-menu') && getComputedStyle(document.querySelector('#main-menu')).display !== 'none'`, 15000); await sleep(2000); return; }
    if (name === 'idle') {
        await c.eval(`try { localStorage.setItem(MULLIGAN_KEY, 'standard'); if (typeof RES_HINT_OFF_KEY !== 'undefined') localStorage.setItem(RES_HINT_OFF_KEY, '1'); } catch (e) {} initGame(null, null, { 1: 'human', 2: 'cpu' }); true`);
        const t = Date.now();
        while (Date.now() - t < 120000) {
            const st = await c.eval(`(() => { if (typeof canMain === 'function' && canMain()) return 'main';
                const m = document.getElementById('decision-modal'); if (m && getComputedStyle(m).display !== 'none') { const b = m.querySelector('button'); if (b) { b.click(); return 'click'; } }
                return 'wait'; })()`).catch(() => 'wait');
            if (st === 'main') break; await sleep(400);
        }
        await sleep(4000); return;                                                       // Zug-Banner abklingen lassen
    }
    if (name === 'cpuwait') {                                                          // CPU-Zug, während sie überlegt: Zug-Leuchten am Gegner, CPU-Anzeige
        await setup(c, 'idle'); await c.eval(`document.getElementById('top-dock').classList.add('turn-active'); updateCpuStatus(true, 'CPU'); true`); await sleep(1500); return;
    }
    if (name === 'watch') { await c.eval(`initGame(null, null, { 1: 'cpu', 2: 'cpu' }); true`); await sleep(8000); return; }
    throw new Error('Unbekanntes Szenario ' + name);
}
// --shots: statt zu messen Bilder zum optischen Vergleich – alle Animationen an festen Zeitpunkten angehalten (vorher/nachher gleich)
async function shots(c, name) {
    await c.eval(`(() => { const dm = document.getElementById('decision-modal'); if (dm) dm.style.display = 'none'; const T = document.querySelectorAll('.hp-bar'); T.forEach((b, i) => b.classList.add(i ? 'critical' : 'low', 'low'));
        const h = [...document.querySelectorAll('#bot-hand .card-wrapper')]; if (h[0]) h[0].classList.add('choice-target'); if (h[1]) h[1].classList.add('loc-ready');
        const e = document.getElementById('big-end-turn'); if (e) e.style.display = 'block';
        const hw = document.querySelector('#bot-dock .card-wrapper'); if (hw && !hw.querySelector('.hero-forms')) hw.insertAdjacentHTML('beforeend', '<div class="hero-forms"><div class="hero-form form-cat"><img src="icons/forms/cat.webp"></div></div>');
        return true; })()`);
    await sleep(1500);
    for (const t of [0, 300, 550, 800, 1100, 1400]) {
        await c.eval(`document.getAnimations().forEach(a => { try { a.pause(); a.currentTime = ${t}; } catch (e) {} }); true`);
        await sleep(300);
        const r = await c.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(OUT, `shot-${name}-${t}.png`), Buffer.from(r.data, 'base64'));
    }
    console.log('Bilder:', name);
}
// --power: Stromverbrauch statt Profil – Android zählt die entnommene Ladung (Coulomb-Zähler, batterystats „Discharge“).
// Nur ohne Ladekabel aussagekräftig (adb über WLAN: Entwickleroptionen → Kabelloses Debugging). --serial GERÄT wählt das Gerät.
function adbRun(args) {
    const adb = [path.join(ROOT, 'scrcpy-win64-v5.0.1', 'adb.exe'), 'adb'].find(x => x === 'adb' || fs.existsSync(x));
    const ser = opt('serial', ''); return require('child_process').spawnSync(adb, (ser ? ['-s', ser] : []).concat(args), { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout || '';
}
async function power(c, name, secs) {
    if (/USB powered: true|AC powered: true/.test(adbRun(['shell', 'dumpsys', 'battery']))) console.log('WARNUNG: Gerät lädt – Messung nicht aussagekräftig');
    adbRun(['shell', 'dumpsys', 'batterystats', '--reset']);
    const t0 = Date.now(); await sleep(secs * 1000); const s = (Date.now() - t0) / 1000;
    const out = adbRun(['shell', 'dumpsys', 'batterystats']);
    const m = out.match(/Discharge:\s*([\d.]+)\s*mAh/), mAh = m ? +m[1] : NaN;
    const line = `${name}: ${fm(mAh)} mAh in ${Math.round(s)} s = ${fm(mAh / s * 3600)} mA im Schnitt`;
    console.log(line); fs.appendFileSync(path.join(OUT, 'power.txt'), new Date().toISOString() + ' ' + line + '\n');
}
async function measure(c, name, secs) {
    if (flag('shots')) return shots(c, name);
    if (flag('power')) return power(c, name, secs);
    if (XCSS) await c.eval(`(() => { const st = document.createElement('style'); st.textContent = ${JSON.stringify(XCSS)}; document.head.appendChild(st); return true; })()`);
    if (XJS) await c.eval(XJS);
    if (XCSS || XJS) await sleep(800);
    console.log('Zustand:', await c.eval(`JSON.stringify({ G: typeof G !== 'undefined' && !!G, turn: typeof G !== 'undefined' && G && G.turn, main: typeof canMain === 'function' && canMain(),
        anims: document.getAnimations().length, timerKeys: window.__perf ? Object.keys(__perf.timers).length : -1, vis: document.visibilityState, dock: document.querySelectorAll('.hero-dock.turn-active').length, body: document.body.className, endBtn: !!document.querySelector('[class*=end]'), menu: document.querySelector('#main-menu') && document.querySelector('#main-menu').style.display })`).catch(e => e.message));
    await c.eval(`window.__perf && (__perf.reset(), __perf.on = true); true`);
    await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 }); await c.send('Profiler.start');
    const done = new Promise(r => c.on('Tracing.tracingComplete', r));
    await c.send('Tracing.start', { categories: TRACE_CATS, transferMode: 'ReturnAsStream' });
    await sleep(secs * 1000);
    const D = await c.eval(`window.__perf ? (__perf.on = false, __perf.dump()) : null`);
    await c.send('Tracing.end');
    const { profile } = await c.send('Profiler.stop');
    const fin = await done;
    let raw = ''; for (;;) { const r = await c.send('IO.read', { handle: fin.stream, size: 1 << 22 }); raw += r.base64Encoded ? Buffer.from(r.data, 'base64').toString() : r.data; if (r.eof) break; }
    await c.send('IO.close', { handle: fin.stream });
    const trace = JSON.parse(raw); const evs = Array.isArray(trace) ? trace : trace.traceEvents;
    if (flag('trace')) fs.writeFileSync(path.join(OUT, `trace-${name}.json`), raw);
    const T = analyzeTrace(evs, secs), Pr = analyzeProfile(profile);
    const ids = top(T.paints, 15, r => r.ms).map(([id]) => id).filter(id => id !== '0');
    const names = await nodeNames(c, ids);
    const txt = report(name, T, Pr, D, names);
    console.log(txt);
    fs.writeFileSync(path.join(OUT, `perf-${name}.txt`), txt);
    fs.writeFileSync(path.join(OUT, `perf-${name}.json`), JSON.stringify({ busy: T.busy, byName: T.byName, frames: T.frames, drawn: T.drawn, js: top(Pr.self, 60), timers: D && D.timers, muts: D && D.muts, anims: D && D.anims, samples: D && D.samples }, null, 1));
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    if (CONNECT) {                                                                        // laufende App / laufender Browser
        const t = await pageTarget(+CONNECT); if (!t) throw new Error('Keine Seite am Port ' + CONNECT);
        console.log('Verbunden mit', t.url);
        const c = await new CDP(t.webSocketDebuggerUrl).open();
        await c.send('Runtime.enable'); await c.send('Page.enable');
        if (!SCEN.length) { await c.eval(INSTR + '; true'); await measure(c, 'geraet', SECS); c.ws.close(); process.exit(0); }   // frei spielen, nur mitmessen
        await c.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTR });
        let srv = null;
        if (PCJS) {                                                                         // eigener Server, das Gerät erreicht ihn über adb reverse
            const PORT = 8899; srv = await serve(PCJS === ROOT ? null : PCJS, PORT);   // no-store: sonst nimmt das Gerät beim nächsten Lauf die zwischengespeicherte Fassung
            const adb = [path.join(ROOT, 'scrcpy-win64-v5.0.1', 'adb.exe'), 'adb'].find(x => x === 'adb' || fs.existsSync(x));
            require('child_process').spawnSync(adb, ['reverse', 'tcp:' + PORT, 'tcp:' + PORT]);
            await c.send('Page.navigate', { url: 'http://localhost:' + PORT + '/index.html?perfprobe' }); await sleep(4000);
            console.log('Spiel vom PC:', PCJS);
        }
        for (const name of SCEN) {                                                          // Szenarien auf dem Gerät: Seite neu laden (Messcode von Anfang an)
            await c.send('Page.reload', { ignoreCache: false }); await sleep(1500);
            await setup(c, name); await measure(c, 'geraet-' + name + (TAG ? '-' + TAG : ''), SECS);
        }
        if (PCJS && !flag('stay')) await c.send('Page.navigate', { url: t.url });           // App wieder auf ihre eigene Seite
        c.ws.close(); console.log(`\nErgebnisse: ${OUT}`); process.exit(0);
    }
    const srv = await serve(), sport = srv.address().port;
    const B = await launch();
    try {
        for (const name of SCENARIOS) {
            const t = await pageTarget(B.port);
            const c = await new CDP(t.webSocketDebuggerUrl).open();
            await c.send('Page.enable'); await c.send('Runtime.enable');
            await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
            if (CPU > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: CPU });
            await c.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTR });
            await c.send('Page.navigate', { url: `http://127.0.0.1:${sport}/index.html?perfprobe` });
            await setup(c, name);
            await measure(c, name, SECS);
            await c.send('Page.navigate', { url: 'about:blank' }); c.ws.close();
        }
    } finally { try { B.proc.kill(); } catch (e) {} srv.close(); }
    console.log(`\nErgebnisse: ${OUT}`);
    process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
