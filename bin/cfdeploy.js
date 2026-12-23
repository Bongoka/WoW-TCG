#!/usr/bin/env node
// Baut den Upload-Ordner für Cloudflare Pages (../wowtcg-cfdeploy, gleiches Laufwerk für Hardlinks) und lädt ihn hoch.
//   node bin/cfdeploy.js            Ordner bauen und hochladen (npx wrangler pages deploy)
//   node bin/cfdeploy.js --build    nur bauen
// Dazu den Online-Server: Worker wowtcg-net (server/net) und die Pages-Funktion /net (server/pages/functions)
// Nur was das Spiel braucht (Git-Dateien aus GAME_PATHS, kein bin/docs/android/Addon), Kartenbilder = Scans
// ("<set> scans" 745 px, "<set> scans small" 372 px); Karten ohne Scan bekommen das normale Bild ("<set>", "<set> small").
// js/imgindex.js wird für den Upload neu erzeugt (nur hochgeladene Ordner, keine Extended Art) – das Spiel schaltet
// dann selbst auf "Scans" und fragt keine fehlenden Dateien an. Dateien sind Hardlinks (kein Speicherplatz).
const fs = require('fs'), path = require('path'), vm = require('vm'), { execSync, spawnSync } = require('child_process');
// IMG_V: Versionsnummer an den Kartenbild-Adressen (?v=, main.js imgV). Erhöhen, wenn Browser alte Antworten (z. B. die frühere
// index.html statt eines fehlenden Bildes, 30 Tage im Cache) verwerfen sollen – jeder Browser lädt die Kartenbilder dann einmal neu.
const IMG_V = 2;
// Upload-Ordner außerhalb des Spielordners (sonst holt der Tablet-Sync ihn mit), gleiches Laufwerk für Hardlinks
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, '..', 'wowtcg-cfdeploy'), PROJECT = 'wowtcg';
const GAME_PATHS = ['index.html', 'manifest.json', 'js/', 'css/', 'sounds/', 'music/', 'backgrounds/', 'booster/', 'icons/',
    'Bottom Icons/', 'cardtext/', 'Class Icons/', 'Tokens/', 'Tokens small/', 'WoW Icon Pack/', 'Worlds Logo.png', 'Worlds Text ai.png', 'raidart/', 'crests/', 'flashtutorial/', 'forge/'];
process.chdir(ROOT);
fs.rmSync(OUT, { recursive: true, force: true });
let n = 0;
const put = (src, dst = src) => {
    const to = path.join(OUT, dst); fs.mkdirSync(path.dirname(to), { recursive: true });
    try { fs.linkSync(src, to); } catch (e) { fs.copyFileSync(src, to); }
    n++;
};
// 1. Spieldateien aus dem letzten Commit (HEAD), nicht vom Arbeitsbaum: uncommittete Änderungen (z. B. anderer Sitzungen)
//    gehen nie live. Unveränderte Dateien als Hardlink, geänderte mit dem HEAD-Inhalt (git show).
const git = (a, o = {}) => execSync('git ' + a, { maxBuffer: 1 << 30, ...o });
const tracked = git('ls-tree -r -z --name-only HEAD').toString().split('\0').filter(Boolean);
const dirty = new Set(git('diff -z --name-only HEAD').toString().split('\0').filter(Boolean));
const headFile = f => git(`show "HEAD:${f}"`);
const readGame = f => dirty.has(f) ? headFile(f).toString('utf8') : fs.readFileSync(f, 'utf8');
if (dirty.size) console.log(`Uncommittet, wird aus HEAD hochgeladen: ${[...dirty].join(', ')}`);
for (const f of tracked) {
    if (f === 'js/imgindex.js') continue;
    if (!(GAME_PATHS.some(p => p.endsWith('/') ? f.startsWith(p) : f === p) || /^cards\/[^/]+\.(png|webp)$/.test(f))) continue;
    if (!dirty.has(f)) { put(f); continue; }
    const to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, headFile(f)); n++;
}
// 2. Kartenbilder: alle Scans, für Karten ohne Scan das normale Bild (beide Größen, Helden auch die Rückseite)
const ctx = { console, window: { addEventListener() {} }, document: { addEventListener() {} }, navigator: {}, localStorage: { getItem() {}, setItem() {} } }; ctx.self = ctx;
vm.createContext(ctx);
for (const f of tracked.filter(f => /^js\/(cards|dungeon)[^/]*\.js$/.test(f)).map(f => f.slice(3)))   // dungeon*.js: Kartendaten der Dungeons (der Rest der Datei bricht hier ab – egal)
    try { vm.runInContext(readGame('js/' + f).replace(/^(const|let) /gm, 'var '), ctx); } catch (e) {}
vm.runInContext(readGame('js/main.js').split('\n').slice(0, 77).join('\n').replace(/^(const|let) /gm, 'var '), ctx);
const dirs = new Set(), noImg = [];
for (const d of fs.readdirSync('cards')) if (/ scans( small)?$/.test(d)) {
    for (const f of fs.readdirSync('cards/' + d)) if (f.endsWith('.webp')) put(`cards/${d}/${f}`);
    dirs.add(d);
}
for (const id of Object.getOwnPropertyNames(ctx.CARDS)) { const cd = ctx.CARDS[id];   // auch nicht aufzählbare Raid-Karten (cards18.js)
    if (cd.isToken || ctx.TOKEN_IMG[id]) continue;
    const si = ctx.SET_IMG[cd.set || 1]; if (!si) continue;
    const base = ctx.cardImgBase(cd), dir = si[0];
    if (fs.existsSync(`cards/${dir} scans/${base}.webp`)) continue;
    let any = false;
    for (const sz of ['', ' small']) for (const suf of cd.type === 'Hero' ? ['', ' (Back)'] : ['']) {
        const f = `cards/${dir}${sz}/${base}${suf}.webp`;
        if (fs.existsSync(f)) { put(f); dirs.add(dir + sz); any = true; }
    }
    if (!any) noImg.push(base);
}
// Naxxramas: Kartendaten stehen in raid_naxx.js (oben nicht geladen), es gibt keine Scans, und auch Tokens, Quarters und Horsemen haben eigene Bilder bzw. Rückseiten: ganzer Ordner
for (const d of ['naxxramas raid', 'naxxramas raid small']) if (fs.existsSync('cards/' + d)) {
    for (const f of fs.readdirSync('cards/' + d)) if (f.endsWith('.webp')) put(`cards/${d}/${f}`);
    dirs.add(d);
}
// Zusatzbilder in hochgeladenen Kartenordnern ohne Kartennamen (z. B. "Rune Back.webp" der Molten-Core-Runen)
const prefixes = Object.values(ctx.SET_IMG).map(s => s[1] + '-'), extra = [];
for (const d of dirs) if (!/ scans( small)?$/.test(d))
    for (const f of fs.readdirSync('cards/' + d)) if (f.endsWith('.webp') && !prefixes.some(p => f.startsWith(p))) { put(`cards/${d}/${f}`); extra.push(`${d}/${f}`); }
// 2b. High-Res-Zoom (Optionen): "<set> big" (1432 px, Extended Art + normal + Heldenrückseite) liegt nicht auf Pages (Datei-Limit),
//     sondern im R2-Bucket wowtcg-hr (bin/hrupload.js, ausgeliefert unter /hr/ von server/pages/functions/hr). Hier nur der
//     Index IMG_HR[Ordner] = { n, ea, b, sn, sea, sb, mn, mea, mb } (Kartennummern) – nicht in IMG_DIRS, sonst nähmen Hand/Spielfeld sie als Ersatz
const ranges = nums => { const a = [...new Set(nums)].sort((x, y) => x - y), out = [];
    for (let i = 0; i < a.length; i++) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j > i ? `${a[i]}-${a[j]}` : `${a[i]}`); i = j; }
    return out.join(','); };
//     Dazu "<set> small" (Präfix s) und "<set>" (Präfix m) für Hand/Spielfeld im Stil des HD-Zooms (main.js hrStyleCandidates)
const hr = {}; let nHr = 0;
for (const [d] of Object.values(ctx.SET_IMG)) {
    if (hr[d]) continue;
    const e = {};
    for (const [sz, p] of [[' big', ''], [' small', 's'], ['', 'm']]) {
        const folder = `cards/${d}${sz}`; if (!fs.existsSync(folder)) continue;
        const k = { n: [], ea: [], b: [] };
        for (const f of fs.readdirSync(folder)) {
            const m = f.match(/^.+?-(\d+) .*?( \(EA\)| \(Back\))?\.webp$/); if (!m || f.includes('..')) continue;   // "..": nicht in R2 (bin/hrupload.js)
            nHr++;
            k[m[2] === ' (EA)' ? 'ea' : m[2] === ' (Back)' ? 'b' : 'n'].push(+m[1]);
        }
        for (const t in k) if (k[t].length) e[p + t] = ranges(k[t]);
    }
    if (Object.keys(e).length) hr[d] = e;
}
console.log(`High-Res-Zoom: ${nHr} Bilder im Index (R2)`);
// 3. Bildindex nur für den Upload: keine Extended Art, nur vorhandene Ordner
const idx = ['// Erzeugt von bin/cfdeploy.js (Cloudflare-Upload): keine Extended Art, nur hochgeladene Bildordner.',
    'const IMG_EA = {', ...Object.values(ctx.SET_IMG).map(([d]) => `    ${JSON.stringify(d)}: "",`), '};',
    'const IMG_DIRS = [', ...[...dirs].sort().map(d => `    ${JSON.stringify(d)},`), '];',
    '// R2-Bilder: Kartennummern je Ordner in "<Ordner> big" (n normal, ea Extended Art, b Heldenrückseite), "<Ordner> small" (sn, sea, sb), "<Ordner>" (mn, mea, mb)',
    'const IMG_HR = {', ...Object.entries(hr).map(([d, v]) => `    ${JSON.stringify(d)}: ${JSON.stringify(v)},`), '};',
    'const IMG_HR_BASE = "hr/";', `const IMG_V = "${IMG_V}";`, ''].join('\n');
fs.writeFileSync(path.join(OUT, 'js/imgindex.js'), idx); n++;
// Eigene Version für den neu erzeugten Bildindex (Prüfsumme statt der Nummer aus index.html): JS liegt ein Jahr im Browser-Cache (Schritt 4),
// ein neuer Index bei gleicher Spielversion käme sonst nie an. index.html ist ein Hardlink – erst lösen, dann schreiben (Original bleibt)
{ const hv = require('crypto').createHash('md5').update(idx).digest('hex').slice(0, 10), ih = path.join(OUT, 'index.html');
  const html = fs.readFileSync(ih, 'utf8').replace(/(src="js\/imgindex\.js)(\?v=[^"]*)?"/, `$1?v=${hv}"`);
  fs.unlinkSync(ih); fs.writeFileSync(ih, html); }
// 3b. Fehlende Dateien: echte 404 statt index.html mit Status 200 (Pages nimmt ohne 404.html die Startseite als Ersatz;
//     das Spiel hielt sie für ein Bild, der Browser behielt sie 30 Tage – siehe IMG_V)
fs.writeFileSync(path.join(OUT, '404.html'), '<!DOCTYPE html><meta charset="utf-8"><title>404</title>Not found\n'); n++;
// 4. Cache: Bilder/Töne 30 Tage; JS/CSS ein Jahr unverändert (jede Adresse trägt ?v= aus index.html bzw. main.js loadJsFile/Worker –
//    ohne das fragte der Browser bei jedem Start alle ~120 Dateien neu an); index.html prüft Cloudflare ohnehin jedes Mal
fs.writeFileSync(path.join(OUT, '_headers'), ['/js/*', '/css/*'].map(p => `${p}\n  Cache-Control: public, max-age=31536000, immutable`).join('\n') + '\n' + ['/cards/*', '/backgrounds/*', '/booster/*', '/icons/*', '/sounds/*', '/music/*',
    '/Tokens/*', '/Tokens%20small/*', '/WoW%20Icon%20Pack/*', '/Class%20Icons/*', '/Bottom%20Icons/*']
    .map(p => `${p}\n  Cache-Control: public, max-age=2592000`).join('\n') + '\n'); n++;
if (extra.length) console.log('Zusatzbilder:', extra.join('; '));
console.log(`${OUT}: ${n} Dateien` + (noImg.length ? `, ${noImg.length} Karten ganz ohne Bild: ${noImg.slice(0, 10).join('; ')}` : ''));
if (n > 20000) { console.error('Mehr als 20.000 Dateien – Cloudflare Pages lehnt das ab.'); process.exit(1); }
if (process.argv.includes('--build')) process.exit(0);
// High-Res-Zoom-Bilder: neue/geänderte "<set> big" nach R2 (bin/hrupload.js); klappt es nicht, fallen die Zoom-Karten auf das bisherige Bild zurück
if (spawnSync(process.execPath, [path.join(__dirname, 'hrupload.js')], { stdio: 'inherit' }).status) console.log('\n⚠ High-Res-Bilder (R2) nicht vollständig hochgeladen.\n');
// Online-Server (Worker mit Durable Objects, server/net) zuerst – die Pages-Funktion /net (server/pages/functions) bindet ihn.
// Klappt der Worker nicht (z. B. fehlt die workers.dev-Subdomain des Kontos), gehen nur die Spieldateien hoch (Online-Spiel dann ohne Server).
const net = spawnSync('npx', ['-y', 'wrangler', 'deploy'], { stdio: 'inherit', shell: true, cwd: path.join(ROOT, 'server', 'net') });
if (net.status) console.log('\n⚠ Online-Server (server/net) nicht deployt – lade nur die Spieldateien hoch.\n');
const r = spawnSync('npx', ['-y', 'wrangler', 'pages', 'deploy', OUT, '--project-name', PROJECT, '--branch', 'main', '--commit-dirty=true'],
    { stdio: 'inherit', shell: true, cwd: net.status ? ROOT : path.join(ROOT, 'server', 'pages') });   // server/pages: functions/ + wrangler.toml (Bindung an wowtcg-net)
process.exit(r.status);
