// ============================================================================
// KARTENSCHMIEDE – DRUCKBOGEN UND SICHERUNG (Oberfläche: js/cardforge.js, lädt mit ihr zusammen).
//   Druckbogen: Karten aus „Meine Karten“ mit Anzahl wählen → PDF, 9 Karten je Seite in Originalgröße (63 × 88 mm), auf Wunsch
//               mit Schnittmarken und Heldenrückseiten. Das PDF entsteht hier im Browser, jede Karte liegt nur einmal darin.
//   Sicherung:  alle eigenen Karten samt Bildern in einer Datei; „Datei öffnen“ liest sie wieder ein (cfImport), Vorhandenes bleibt.
// ============================================================================
const CP = { n: new Map(), paper: 'a4', marks: true, backs: true, busy: false, all: [] };
const CP_MM = 72 / 25.4, CP_PAPER = { a4: [210, 297], letter: [215.9, 279.4] }, CP_W = 63, CP_H = 88, CP_MAX = 99;

// ---------------------------------------------------------------- PDF
// Lage der Karten: [{ x, y }] in mm von links oben, neun je Seite, mittig auf dem Blatt
function cpSlots(paper) {
    const [w, h] = CP_PAPER[paper], x0 = (w - 3 * CP_W) / 2, y0 = (h - 3 * CP_H) / 2;
    return Array.from({ length: 9 }, (_, i) => ({ x: x0 + i % 3 * CP_W, y: y0 + Math.floor(i / 3) * CP_H }));
}
// images: [{ data: Uint8Array (JPEG), w, h }], order: Nummer des Bildes je Karte → Uint8Array
function cpPdf(images, order, paper, marks) {
    const [pw, ph] = CP_PAPER[paper], slots = cpSlots(paper), f = v => (v * CP_MM).toFixed(2), enc = new TextEncoder(), out = [], at = []; let len = 0;
    const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; out.push(b); len += b.length; };
    const obj = (n, head, data) => { at[n] = len; put(`${n} 0 obj\n`); if (data) { put(`<< ${head} /Length ${data.length} >>\nstream\n`); put(data); put('\nendstream'); } else put(`<< ${head} >>`); put('\nendobj\n'); };
    const pages = []; for (let i = 0; i < order.length; i += 9) pages.push(order.slice(i, i + 9));
    const img = i => 3 + i, page = i => 3 + images.length + 2 * i;
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, '/Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >>');                    // Druckdialog: Originalgröße statt „An Seite anpassen“
    obj(2, `/Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => page(i) + ' 0 R').join(' ')}]`);
    images.forEach((m, i) => obj(img(i), `/Type /XObject /Subtype /Image /Width ${m.w} /Height ${m.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, m.data));
    pages.forEach((L, p) => {
        let s = L.map((n, i) => `q ${f(CP_W)} 0 0 ${f(CP_H)} ${f(slots[i].x)} ${f(ph - slots[i].y - CP_H)} cm /I${n} Do Q\n`).join('');
        if (marks) {                                                                                       // kurze Striche außen an jeder Schnittkante
            const cols = Math.min(3, L.length), rows = Math.ceil(L.length / 3), x0 = slots[0].x, y0 = slots[0].y, x1 = x0 + cols * CP_W, y1 = y0 + rows * CP_H, line = (a, b, c, d) => `${f(a)} ${f(ph - b)} m ${f(c)} ${f(ph - d)} l S\n`;
            s += '0.35 w 0 G\n'; for (let i = 0; i <= cols; i++) { const x = x0 + i * CP_W; s += line(x, y0 - 1.5, x, y0 - 6) + line(x, y1 + 1.5, x, y1 + 6); }
            for (let i = 0; i <= rows; i++) { const y = y0 + i * CP_H; s += line(x0 - 1.5, y, x0 - 6, y) + line(x1 + 1.5, y, x1 + 6, y); }
        }
        obj(page(p), `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pw)} ${f(ph)}] /Contents ${page(p) + 1} 0 R /Resources << /XObject << ${[...new Set(L)].map(n => `/I${n} ${img(n)} 0 R`).join(' ')} >> >>`);
        obj(page(p) + 1, '', enc.encode(s));
    });
    const start = len, N = at.length; put(`xref\n0 ${N}\n0000000000 65535 f \n`); for (let i = 1; i < N; i++) put(String(at[i]).padStart(10, '0') + ' 00000 n \n');
    put(`trailer\n<< /Size ${N} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
    const all = new Uint8Array(len); let o = 0; for (const b of out) { all.set(b, o); o += b.length; } return all;
}
// Karte als JPEG: Die runden Ecken bekommen die Farbe des Kartenrands, damit beim Schneiden kein weißer Zwickel bleibt
async function cpImage(c) {
    const cv = document.createElement('canvas'); await CFD.draw(cv, cfView(c), { px: 1116, art: await cfArt(cfArtOf(c)) });
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.fillStyle = c.edge === 'g' ? CFD.GOLD : '#000'; g.fillRect(0, 0, cv.width, cv.height);
    const b = await new Promise((res, rej) => { try { cv.toBlob(x => x ? res(x) : rej(new Error('leer')), 'image/jpeg', .93); } catch (e) { rej(e); } });
    return { data: new Uint8Array(await b.arrayBuffer()), w: cv.width, h: cv.height };
}

// ---------------------------------------------------------------- Auswahl
// Gewählte Karten mit Anzahl; Helden auf Wunsch mit ihrer Rückseite direkt dahinter
const cpPick = () => CP.all.filter(c => CP.n.get(c.id) > 0).map(c => ({ c, n: CP.n.get(c.id), views: c.type === 'hero' ? (CP.backs ? ['', 'back'] : [c.view]) : [c.view] }));
const cpCount = () => cpPick().reduce((a, x) => a + x.n * x.views.length, 0);
async function cpList(q) {
    const g = cfQ('.cf-grid'); CP.all = await cfAllCards(); if (CF.mode !== 'print') return;
    for (const id of [...CP.n.keys()]) if (!CP.all.some(c => c.id === id)) CP.n.delete(id);
    const L = CP.all.filter(c => !q || (c.name + ' ' + c.sub + ' ' + c.text).toLowerCase().includes(q));
    g.innerHTML = L.map(c => `<div class="cf-item cp" data-id="${c.id}"><button class="cf-open" title="${tr('Eine mehr')}">${c.thumb ? `<img src="${c.thumb}" alt="" draggable="false">` : '<i></i>'}<em></em></button><b>${esc(c.name || tr('Ohne Namen'))}</b><div class="cp-n"><button data-d="-1" aria-label="−">−</button><output></output><button data-d="1" aria-label="+">+</button></div></div>`).join('')
        || `<p class="cf-empty">${q ? tr('Nichts gefunden.') : tr('Noch keine eigenen Karten. Alles, was du baust, landet von selbst hier.')}</p>`;
    g.querySelectorAll('.cp').forEach(it => {
        const add = d => { if (CP.busy) return; cfClick(); CP.n.set(it.dataset.id, Math.max(0, Math.min(CP_MAX, (CP.n.get(it.dataset.id) || 0) + d))); cpSync(); };
        it.querySelector('.cf-open').onclick = () => add(1); it.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => add(+b.dataset.d); });
    });
    cpSync();
}
function cpSync() {
    cfAll('.cf-grid .cp').forEach(it => { const n = CP.n.get(it.dataset.id) || 0; it.classList.toggle('on', n > 0); it.querySelector('output').textContent = n; it.querySelector('em').textContent = n ? n + '×' : ''; it.querySelector('[data-d="-1"]').disabled = !n; });
    const n = cpCount(), bar = cfQ('.cp-bar'), hero = CP.all.some(c => c.type === 'hero');
    bar.querySelectorAll('[data-seg=paper] button').forEach(b => b.classList.toggle('on', b.dataset.v === CP.paper));
    bar.querySelector('[data-a=cpmarks]').classList.toggle('on', CP.marks); const bk = bar.querySelector('[data-a=cpbacks]'); bk.classList.toggle('on', CP.backs); bk.hidden = !hero;
    bar.querySelector('.cp-sum').textContent = n ? tr`Karten: ${n} · Seiten: ${Math.ceil(n / 9)}` : tr('Tippe die Karten an, die du drucken willst.');
    bar.querySelector('[data-a=cpclear]').textContent = n ? tr('Auswahl leeren') : tr('Alle auswählen'); bar.querySelector('[data-a=cpclear]').disabled = !CP.all.length; bar.querySelector('[data-a=cpgo]').disabled = !n || CP.busy;
}
// Aus dem Menü „⋯“: die gerade offene Karte ist schon gewählt
async function cpOpen(own) { await cfSave(); if (own && cfWorth(CF.c) && !CP.n.get(CF.c.id)) CP.n.set(CF.c.id, 1); cfOver('print'); }
async function cpGo() {
    const L = cpPick(), go = cfQ('[data-a=cpgo]'); if (!L.length || CP.busy) return; CP.busy = true; go.classList.add('busy');
    try {
        const images = [], order = [], total = L.reduce((a, x) => a + x.views.length, 0);
        for (const x of L) { const at = images.length; for (const v of x.views) { go.textContent = tr`Karte ${images.length + 1} von ${total} …`; images.push(await cpImage({ ...x.c, view: v })); } for (let i = 0; i < x.n; i++) x.views.forEach((v, j) => order.push(at + j)); }
        cfDownload(new Blob([cpPdf(images, order, CP.paper, CP.marks)], { type: 'application/pdf' }), tr('Druckbogen') + '.pdf'); showToast(tr('Druckbogen gespeichert. Beim Drucken „Tatsächliche Größe“ wählen, dann stimmen 63 × 88 mm.'), false, 5200);
    } catch (e) { console.warn('Druckbogen', e); cfBlocked(); }
    CP.busy = false; go.classList.remove('busy'); go.textContent = tr('PDF speichern'); cpSync();
}

// ---------------------------------------------------------------- Sicherung
// Karte zum Weitergeben: eigenes Artwork steckt als Daten darin
async function cfPack(card) {
    const c = JSON.parse(JSON.stringify(card)); delete c.thumb;
    for (const x of [c.art, c.art && c.art.full]) if (x && x.id) { const b = await cfTx('art', 'readonly', s => s.get(x.id)); if (b) { x.data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); delete x.id; } }
    return c;
}
async function cpBackup() {
    await cfSave(); const L = await cfAllCards(); if (!L.length) { showToast(tr('Noch keine eigenen Karten.')); return; }
    const parts = ['{"wowtcgCards":1,"cards":[']; for (let i = 0; i < L.length; i++) parts.push((i ? ',' : '') + JSON.stringify(await cfPack(L[i]))); parts.push(']}');
    const d = new Date(), z = v => String(v).padStart(2, '0'); cfDownload(new Blob(parts, { type: 'application/json' }), `${tr('Meine Karten')} ${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`);
    showToast(tr`${L.length} Karten gesichert. „Datei öffnen“ holt sie zurück, auch auf einem anderen Gerät.`, false, 4200);
}
// Sicherung einlesen: Karten, die es hier schon gibt (gleiche Kennung), bleiben unangetastet
async function cpRestore(list) {
    const have = new Set((await cfAllCards()).map(c => c.id)); let n = 0, skip = 0, bad = 0;
    for (const src of list.slice(0, 5000)) {
        const id = src && typeof src.id === 'string' && /^c[a-z0-9]{6,24}$/.test(src.id) ? src.id : ''; if (id && have.has(id)) { skip++; continue; }
        try {
            const c = await cfReadCard(src); if (id) c.id = id; if (!cfWorth(c)) continue; CFD.fix(c); c.mt = typeof src.mt === 'number' && isFinite(src.mt) ? src.mt : Date.now(); c.thumb = await cfThumb(c); await cfTx('cards', 'readwrite', s => s.put(c)); have.add(c.id); n++;
        } catch (e) { console.warn('Sicherung: Karte', e); bad++; }
    }
    showToast([tr`${n} Karten eingelesen`, skip ? tr`${skip} gab es schon` : '', bad ? tr`${bad} nicht lesbar` : ''].filter(Boolean).join(' · '), !n && !skip, 4200);
}
