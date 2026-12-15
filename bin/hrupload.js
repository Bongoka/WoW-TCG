#!/usr/bin/env node
// High-Res-Zoom: lädt die Ordner "cards/<set> big" (1432 px: normal, Extended Art, Heldenrückseite) sowie "<set> small" und "<set>"
// in den R2-Bucket wowtcg-hr (Schlüssel "<Ordner>/<Datei>"); die Pages-Funktion server/pages/functions/hr/[[path]].js liefert sie unter
// https://wowtcg.pages.dev/hr/… aus. Nur neue oder geänderte Dateien (Merker ../wowtcg-hr-uploaded.json: Größe + Zeit).
//   node bin/hrupload.js           hochladen (wird von bin/cfdeploy.js aufgerufen)
//   node bin/hrupload.js --dry     nur zählen
//   node bin/hrupload.js --all     alles neu hochladen
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), BUCKET = 'wowtcg-hr', STATE = path.join(ROOT, '..', 'wowtcg-hr-uploaded.json');
const CHUNK = 250;                                                                        // Dateien je wrangler-Aufruf (Fortschritt wird je Teil gemerkt)
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
process.chdir(ROOT);
let done = {}; try { if (!process.argv.includes('--all')) done = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) {}
const todo = [];
// Dazu "<set> small" und "<set>" (bearbeitet, ohne Scans) für Hand/Spielfeld im Stil des HD-Zooms (main.js hrStyleCandidates)
for (const d of fs.readdirSync('cards').filter(d => !/ scans( small)?$/.test(d) && fs.statSync(`cards/${d}`).isDirectory()).sort())
    for (const f of fs.readdirSync(`cards/${d}`)) {
        if (!f.endsWith('.webp') || f.includes('..')) continue;              // ".." im Namen lehnt die R2-API ab (403), z. B. "Life... and Death"
        const key = `${d}/${f}`, st = fs.statSync(`cards/${key}`), sig = `${st.size}:${Math.round(st.mtimeMs)}`;
        if (done[key] !== sig) todo.push({ key, sig, file: path.resolve('cards', key) });
    }
console.log(`High-Res (R2 ${BUCKET}): ${todo.length} neue/geänderte Dateien` + (todo.length ? '' : ' – nichts zu tun'));
if (!todo.length || process.argv.includes('--dry')) process.exit(0);
const list = path.join(ROOT, '..', 'wowtcg-hr-bulk.json');
for (let i = 0; i < todo.length; i += CHUNK) {
    const part = todo.slice(i, i + CHUNK);
    fs.writeFileSync(list, JSON.stringify(part.map(({ key, file }) => ({ key, file }))));
    // Cloudflare bremst zu viele Anfragen (429): wenige parallel, bei Fehler bis zu 6× mit wachsender Pause wiederholen
    let ok = false, err = '';
    for (let t = 0; t < 6 && !ok; t++) {
        if (t) { console.log(`  Pause ${30 * t} s, neuer Versuch …`); sleep(30000 * t); }
        const r = spawnSync('npx', ['-y', 'wrangler', 'r2', 'bulk', 'put', BUCKET, '--remote', '-f', `"${list}"`, '--ct', 'image/webp',
            '--cc', '"public, max-age=31536000"', '--concurrency', '4'], { stdio: ['ignore', 'ignore', 'pipe'], shell: true,
            env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
        ok = !r.status; if (!ok) err = String(r.stderr || '').trim().split('\n').slice(-6).join('\n');
    }
    if (!ok) { console.error(err); console.error(`Upload abgebrochen (Teil ab ${i}) – erneut starten, Hochgeladenes bleibt gemerkt.`); process.exit(1); }
    for (const t of part) done[t.key] = t.sig;
    fs.writeFileSync(STATE, JSON.stringify(done));
    console.log(`  ${Math.min(i + CHUNK, todo.length)}/${todo.length}`);
}
fs.rmSync(list, { force: true });
