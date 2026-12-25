// ============================================================================
// KARTENSCHMIEDE (Hauptmenü): eigene Karten bauen. Gezeichnet wird in js/cardforge_draw.js (CFD), Aussehen in css/cardforge.css –
// beides lädt erst beim Öffnen (LAZY_JS in main.js).
//   Mitte: die Karte selbst, hier stellt man alles ein, jede Angabe an genau einer Stelle: Maus über einer Zahl zeigt − und + (Tippen
//          auf dem Tablet), Klick auf einen Text schreibt direkt auf der Karte, Klick auf das Set öffnet Symbol, Nummer und Seltenheit.
//          Das Artwork lässt sich hineinziehen, einfügen (Strg+V), verschieben und zoomen.
//   Links: Aussehen (Stil, Typ, Rahmen, Klasse, Banner), rechts: im Spiel benutzen, speichern. Jede Karte speichert sich selbst (IndexedDB „wow_tcg_forge“) und liegt in „Meine Karten“.
// Karte (reines JSON): style, type, frame, view ('' | 'ea' | 'back'), name, cost, atk, atkType, hp, armor, strike, cap, classes, side (Banner),
//   sub/tag (Typzeile links/rechts), sub2/tag2 (zweite Zeile bei Helden), text/textB (Vorder-/Rückseite), flavor, set, num, max, block, rarity,
//   base/tpl/kw/play (Kopie einer Originalkarte: ID, unveränderte Vorlage, Schlüsselwörter, Kennung im Spiel – customcards.js),
//   artist, copy, lang, rail, instant, basic (Schild der neuen Karten), edge ('' schwarz | 'g' gold), emblem, mark (Wasserzeichen), word (eigenes Typwort), art { id | src, crop, x, y, z, rot, flip, flipV, hue, sat, bri, con, warm, vig, full }
// ============================================================================
const FORGE_DRAFT = 'wow_tcg_forge_last';
const CF = { el: null, c: null, undo: [], redo: [], snap: '', imgs: new Map(), db: null, paintT: 0, saveT: 0, pop: null, list: [] };

const cfQ = s => CF.el.querySelector(s), cfAll = s => [...CF.el.querySelectorAll(s)];
const cfClick = () => { if (typeof sfx !== 'undefined') sfx.play('click'); };
// Kartensprache der Schmiede: gilt für neue Karten, Vorlagen und „Zurücksetzen“, bis man umschaltet (unabhängig von der Sprache im Spiel)
const CF_LANG = 'wow_tcg_forge_lang';
const cfLang = () => { let v = ''; try { v = localStorage.getItem(CF_LANG); } catch (e) {} return v === 'de' || v === 'en' ? v : LANG === 'de' || (typeof CLANG !== 'undefined' && CLANG.on) ? 'de' : 'en'; };
const cfBlank = () => ({ id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), style: 'ud', type: 'ally', frame: 'a', view: '', name: '', cost: '3', atk: '3', atkType: 'Melee', hp: '3', armor: '', strike: '', cap: '',
    classes: [], side: '', sub: '', tag: '', sub2: '', tag2: '', text: '', textB: '', flavor: '', set: '', num: '', max: '', block: '', rarity: 'Common', artist: '', copy: '', lang: cfLang(), rail: 10, instant: false, basic: false, edge: '', emblem: '', mark: '', word: '', art: null, mt: 0 });
// Übliche Startwerte je Kartentyp
const CF_NONE = { cost: '', atk: '', hp: '', armor: '', strike: '', cap: '' };
const CF_START = { hero: { ...CF_NONE, hp: '28' }, master: { ...CF_NONE, cost: '10', atk: '4', hp: '30' }, ally: { ...CF_NONE, cost: '3', atk: '3', hp: '3' }, ability: { ...CF_NONE, cost: '2' }, equip: { ...CF_NONE, cost: '3', atk: '2', strike: '2' }, quest: CF_NONE, location: CF_NONE };
// Karte, wie der Zeichner sie braucht: Rückseite zeigt ihren eigenen Text
const cfView = c => ({ ...c, text: (CFD.isBack(c) ? c.textB : c.text) || '', art: cfArtOf(c) });
// Artwork der gezeigten Seite: Rückseite und Extended Art dürfen ein eigenes, ganzseitiges Bild haben (art.full)
const cfFull = c => !!(c.art && c.art.full && (CFD.isBack(c) || CFD.isEA(c)));
const cfArtOf = c => cfFull(c) ? c.art.full : c.art;
const cfArtSet = (patch, o) => { const c = CF.c; cfSet({ art: cfFull(c) ? { ...c.art, full: { ...c.art.full, ...patch } } : { ...c.art, ...patch } }, o); };

// ---------------------------------------------------------------- Speicher (IndexedDB: Karten und eigene Bilder)
function cfDb() {
    return CF.db = CF.db || new Promise((res, rej) => {
        const r = indexedDB.open('wow_tcg_forge', 1);
        r.onupgradeneeded = () => { r.result.createObjectStore('cards', { keyPath: 'id' }); r.result.createObjectStore('art'); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
}
const cfTx = (store, mode, fn) => cfDb().then(db => new Promise((res, rej) => { const t = db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }));
const cfAllCards = () => cfTx('cards', 'readonly', s => s.getAll()).then(l => l.sort((a, b) => b.mt - a.mt), () => []);
// Unberührte neue Karten landen nicht in der Sammlung
const cfWorth = c => !!(c.name || c.text || c.textB || c.art || c.flavor || c.sub);
function cfSave() {
    clearTimeout(CF.saveT); const c = CF.c; if (!c || !cfWorth(c)) return Promise.resolve();
    c.mt = Date.now(); const copy = JSON.parse(JSON.stringify(c));
    try { localStorage.setItem(FORGE_DRAFT, c.id); } catch (e) {}
    return cfThumb(copy).then(t => { copy.thumb = t; return cfTx('cards', 'readwrite', s => s.put(copy)); }).catch(e => console.warn('Kartenschmiede: speichern', e));
}
// Nur zum Ansehen und Drucken: freier Text oder ein Kartentyp, den es als eigene Karte nicht gibt
const cfFree = c => { const s = cfPlayBase(c) ? cfPlayState(c) : cfbState(c); return !!(s.free || s.off); };
// Kleines Vorschaubild für die Sammlung
async function cfThumb(c) {
    const cv = document.createElement('canvas'); await CFD.draw(cv, cfView(c), { px: 300, art: await cfArt(cfArtOf(c)) });
    try { return cv.toDataURL('image/webp', .85); } catch (e) { return ''; }                        // index.html direkt geöffnet (file://): Bilder sind gesperrt
}

// ---------------------------------------------------------------- Artwork
function cfLoadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
// Geladenes Bild zu einem Artwork-Eintrag (eigene Bilder aus der Datenbank, Vorlagen aus dem Kartenordner)
function cfArt(a) {
    if (!a) return Promise.resolve(null);
    const k = a.id || a.src; if (CF.imgs.has(k)) return CF.imgs.get(k);
    const p = a.id ? cfTx('art', 'readonly', s => s.get(a.id)).then(b => b ? cfLoadImg(URL.createObjectURL(b)) : null, () => null) : cfLoadImg(a.src);
    CF.imgs.set(k, p); return p;
}
async function cfTakeFile(file) {
    if (!file || !/^image\//.test(file.type)) { showToast(tr('Das ist kein Bild.')); return; }
    const url = URL.createObjectURL(file), i = await cfLoadImg(url);
    if (!i) { showToast(tr('Das Bild lässt sich nicht öffnen.')); return; }
    // Riesige Fotos auf eine Größe bringen, die für den Druck reicht
    const k = Math.min(1, 2200 / Math.max(i.naturalWidth, i.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(i.naturalWidth * k); cv.height = Math.round(i.naturalHeight * k);
    const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    const blob = await new Promise(r => cv.toBlob(r, 'image/webp', .93)), id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    try { await cfTx('art', 'readwrite', s => s.put(blob, id)); } catch (e) { CF.imgs.set(id, Promise.resolve(cv)); }
    const c = CF.c, a = { id, x: 0, y: 0, z: 1 };
    cfSet({ art: c.art && (CFD.isBack(c) || cfFull(c)) ? { ...c.art, full: a } : a }); cfClick();         // Rückseite: eigenes Bild, sonst gilt eins für alles
}

// ---------------------------------------------------------------- Karte ändern: zeichnen, merken, sichern
function cfSet(patch, o = {}) {
    // Sprache oder Kartentyp gewechselt: der Text aus dem Baukasten wird neu geschrieben, eigener Text bleibt
    const follow = !('text' in patch) && ['lang', 'type', 'strike', 'armor', 'hp', ...(CF.c.type === 'hero' ? ['name'] : [])].some(k => k in patch) && !cfPlayBase(CF.c) && (CF.c.text + CF.c.textB).trim() && cfbSynced(CF.c);
    Object.assign(CF.c, patch); if (patch.cost && CFD.isStone(CF.c) && CF.c.type !== 'hero') CF.c.emblem = '';      // Steinring: entweder Kosten oder Emblem
    CFD.fix(CF.c); if (follow) Object.assign(CF.c, cfbTexts(CF.c));
    cfChanged(o.quiet);
    if (!o.keep) cfSync();
}
function cfChanged(quiet) {
    cfPaint(); clearTimeout(CF.saveT); CF.saveT = setTimeout(cfSave, 900);
    clearTimeout(CF.undoT); CF.undoT = setTimeout(cfMark, quiet ? 500 : 0);                             // Tippen und Ziehen: ein Schritt je Pause
}
function cfMark() {
    clearTimeout(CF.undoT); const now = JSON.stringify({ ...CF.c, mt: 0 }); if (now === CF.snap) return;
    if (CF.snap) { CF.undo.push(CF.snap); CF.edited = true; if (CF.idle) CF.idle(); } if (CF.undo.length > 120) CF.undo.shift(); CF.snap = now; CF.redo = []; cfUndoBtns();
}
function cfStep(from, to) {
    if (CF.edit) cfEditEnd(); cfMark(); if (!from.length) return;
    to.push(CF.snap); CF.snap = from.pop(); CF.c = JSON.parse(CF.snap); if (CF.pop && CF.pop.k !== 'adj') cfPopClose(); cfSync(); cfPaint(); cfUndoBtns(); clearTimeout(CF.saveT); CF.saveT = setTimeout(cfSave, 900);
}
function cfUndoBtns() { cfQ('[data-a=undo]').disabled = !CF.undo.length; cfQ('[data-a=redo]').disabled = !CF.redo.length; }
function cfUse(c) {
    CF.c = CFD.fix({ ...cfBlank(), ...c }); delete CF.c.thumb; cfbAdopt(CF.c); CF.undo = []; CF.redo = []; CF.snap = JSON.stringify({ ...CF.c, mt: 0 });
    CF.edit = null; if (CF.el) cfQ('.cf-edit').innerHTML = ''; cfPopClose(); cfSync(); cfUndoBtns(); return cfPaint();
}
// Neu zeichnen: höchstens einmal je Bild, in der Auflösung des Bildschirms
function cfPaint() {
    if (CF.painting) { CF.again = true; return CF.painting; }
    CF.painting = new Promise(r => { requestAnimationFrame(r); setTimeout(r, 60); }).then(async () => {
        const cv = cfQ('.cf-canvas'), w = cv.clientWidth || 400, art = await cfArt(cfArtOf(CF.c));
        CF.artImg = art; const st = cfStampOf(CF.c); CF.el.classList.toggle('stamped', !!st); await CFD.draw(cv, { ...cfView(CF.c), stamp: st ? CU_STAMP(st === 'custom') : null }, { hide: CF.edit || '', px: Math.min(1125, Math.round(w * Math.min(2, devicePixelRatio || 1))), art }); cfHot(); if (CF.edit) cfEditPlace();
    }).catch(e => console.error(e)).then(() => { CF.painting = null; if (CF.again) { CF.again = false; return cfPaint(); } });
    return CF.painting;
}

// ---------------------------------------------------------------- Namen in der Oberfläche
const cfTypeName = t => ({ hero: tr('Held'), master: tr('Meisterheld'), ally: tr('Verbündeter'), ability: tr('Fähigkeit'), equip: tr('Ausrüstung'), quest: tr('Quest'), location: tr('Ort') }[t]);
const cfFrameName = (c, f) => f === 'n' && c.style === 'ud' && c.type === 'hero' ? tr('Argentumkreuzzug') : f === 'm' && c.style === 'ud' ? tr('Dämonen')
    : { a: tr('Allianz'), h: tr('Horde'), n: tr('Neutral'), b: tr('Allianz und Horde'), s: tr('Geißel'), m: tr('Monster'), d: tr('Aldor'), y: tr('Seher'), ra: tr('Arena (Allianz)'), rh: tr('Arena (Horde)'), g: 'Dungeon', ta: tr('Verräter (Allianz)'), th: tr('Verräter (Horde)'), '': tr('Normal') }[f];
const cfSignName = k => ({ ony: "Onyxia's Lair", mc: 'Molten Core', mag: "Magtheridon's Lair", naxx: 'Naxxramas', dm: 'The Deadmines', sm: 'Scarlet Monastery', sk: 'Shadowfang Keep', boss: 'Boss' })[k];
const cfClassName = n => n === 'Monk' ? tr('Mönch') : n === 'Demon Hunter' ? tr('Dämonenjäger') : DB_CLASS_DE[n] || n;
const cfDmgName = n => ({ Melee: tr('Nahkampf'), Ranged: tr('Distanz'), Arcane: tr('Arkan'), Fire: tr('Feuer'), Frost: tr('Frost'), Holy: tr('Heilig'), Nature: tr('Natur'), Shadow: tr('Schatten'), Chaos: tr('Chaos') }[n]);
const cfRarName = n => ({ Common: tr('Gewöhnlich'), Uncommon: tr('Ungewöhnlich'), Rare: tr('Selten'), Epic: tr('Episch') }[n]);
const cfClassImg = n => 'forge/' + (CF.c.style === 'ud' && CFD.CLASSES.includes(n) ? 'ud' : 'cz') + '/class-' + CFD.low(n) + '.webp';
// Ecke eines Rahmens als Bildchen: so sieht jede Auswahl genau aus wie später die Karte
const cfCorner = (style, type, frame, rail) => style === 'cz' && type === 'master' ? 'background:#17100a url("forge/cz/master-cost.webp") center/88% no-repeat' : `background-image:url("forge/${CFD.frameFile({ style, type, frame, view: '', rail: rail === undefined ? (style === 'ud' ? 9 : 10) : rail })}.webp")`;

// ---------------------------------------------------------------- Fenster
function cfBuild() {
    if (CF.el) return CF.el;
    const el = document.createElement('div'); el.id = 'forge'; el.className = 'cf no-cl'; el.hidden = true;
    el.innerHTML = `
    <header class="cf-head">
        <button class="cf-ic" data-a="close" title="${tr('Zurück')}">‹</button><h1>${tr('Kartenschmiede')}</h1>
        <span class="cf-sp"></span>
        <button class="cf-ic" data-a="undo" title="${tr('Rückgängig')} (${tr('Strg+Z')})">↶</button><button class="cf-ic" data-a="redo" title="${tr('Wiederholen')} (${tr('Strg+Y')})">↷</button><button class="cf-b cf-reset" data-a="reset" title="${tr('Alles auf Anfang: zurück zur Vorlage bzw. zur leeren Karte (lässt sich rückgängig machen)')}">↺ ${tr('Zurücksetzen')}</button>
        <span class="cf-gap"></span>
        <button class="cf-b" data-a="new">${tr('Neue Karte')}</button><button class="cf-b" data-a="tpl">${tr('Vorlage wählen')}</button><button class="cf-b" data-a="mine">${tr('Meine Karten')}</button>
    </header>
    <main class="cf-main">
        <section class="cf-look">
            <div class="cf-seg" data-seg="style"><button data-v="ud">Upper Deck<small>${tr('Block 1–4')}</small></button><button data-v="cz">Cryptozoic<small>${tr('ab Block 5')}</small></button></div>
            <div class="cf-types"></div>
            <div class="cf-g cf-frames-g"><h2>${tr('Rahmen')}</h2><div class="cf-frames"></div></div>
            <div class="cf-g cf-edge-g"><h2>${tr('Kartenrand')}</h2><div class="cf-seg small" data-seg="edge"><button data-v=""><i class="cf-dot"></i>${tr('Schwarz')}</button><button data-v="g"><i class="cf-dot gold"></i>${tr('Gold')}</button></div></div>
            <div class="cf-g cf-kind-g"><h2>${tr('Ausrüstungsart')}</h2><div class="cf-seg small" data-seg="kind"></div></div>
            <div class="cf-g cf-class-g"><h2>${tr('Klasse')}</h2><div class="cf-classes"></div><div class="cf-seg small" data-seg="rail"></div></div>
            <div class="cf-g cf-side-g"><h2>${tr('Banner')}</h2><div class="cf-seg small" data-seg="side"></div></div>
            <div class="cf-g cf-emb-g"><h2>${tr('Emblem')}</h2><div class="cf-signs"></div></div>
            <div class="cf-g cf-mark-g"><h2>${tr('Wasserzeichen')}</h2><div class="cf-signs"></div></div>
        </section>
        <section class="cf-stage">
            <div class="cf-tilt"><canvas class="cf-canvas" width="750" height="1050"></canvas><div class="cf-hots"></div><div class="cf-drop"><b></b><i></i></div><div class="cf-gloss"></div><div class="cf-warn" hidden>⚠</div><div class="cf-edit"></div></div>
            <div class="cf-under"><div class="cf-seg" data-seg="view"></div>
                <div class="cf-artbar"><button class="cf-b" data-a="pick">${tr('Bild wählen')}</button><button class="cf-b cf-adjb" data-a="adj" title="${tr('Bild drehen, spiegeln und Farben ändern')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h10M17 7h4M3 17h4M11 17h10"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></svg><span>${tr('Anpassen')}</span></button><input type="range" class="cf-rng cf-zoom" min="100" max="400" value="100" title="${tr('Bild vergrößern')}"><button class="cf-ic small" data-a="recentre" title="${tr('Bild zurücksetzen')}">⟲</button></div></div>
        </section>
        <section class="cf-text">
            <div class="cf-g cf-play"></div>
            <div class="cf-end"><div class="cf-seg small" data-seg="lang" title="${tr('Sprache der Karte')}"><button data-v="de">DE</button><button data-v="en">EN</button></div><span class="cf-sp"></span>
                <button class="cf-ic" data-a="more" title="${tr('Mehr')}">⋯</button><button class="cf-go" data-a="png">${tr('Als Bild speichern')}</button></div>
        </section>
    </main>
    <aside class="cf-over" hidden><header><h2></h2><input class="cf-find" type="search" placeholder="${tr('Karte suchen …')}"><span class="cf-sp"></span><button class="cf-b" data-m="print" data-a="mine">‹ ${tr('Meine Karten')}</button><button class="cf-b" data-m="mine" data-a="print">${tr('Druckbogen')}</button><button class="cf-b" data-m="mine" data-a="backup" title="${tr('Alle eigenen Karten samt Bildern in einer Datei')}">${tr('Alle sichern')}</button><button class="cf-b" data-m="mine" data-a="import">${tr('Datei öffnen')}</button><button class="cf-ic" data-a="over-close" title="${tr('Schließen')}">×</button></header><nav class="cf-cats"></nav><div class="cf-grid"></div>
        <footer class="cp-bar"><div class="cf-seg small" data-seg="paper"><button data-v="a4">A4</button><button data-v="letter">Letter</button></div><button class="cf-tog" data-a="cpmarks">${tr('Schnittmarken')}</button><button class="cf-tog" data-a="cpbacks">${tr('Heldenrückseiten')}</button><button class="cf-tog cp-clear" data-a="cpclear"></button><span class="cf-sp"></span><span class="cp-sum"></span><button class="cf-go" data-a="cpgo">${tr('PDF speichern')}</button></footer></aside>
    <div class="cf-pop" hidden></div>
    <input type="file" class="cf-file" accept="image/*" hidden><input type="file" class="cf-json" accept=".json,application/json" hidden>`;
    document.body.appendChild(el); CF.el = el; cfWire(); return el;
}

function cfWire() {
    const el = CF.el;
    el.addEventListener('click', e => {
        const seg = e.target.closest('.cf-seg button'); if (seg) { cfSeg(seg.parentElement.dataset.seg, seg.dataset.v); return; }
        const b = e.target.closest('[data-a]'); if (b && !b.disabled) { cfAction(b.dataset.a, b); return; }
        if (CF.pop && !e.target.closest(CF.pop.k === 'adj' ? '.cf-pop, .cf-stage' : '.cf-pop, .cf-hot')) cfPopClose();   // beim Bildanpassen lässt sich das Bild weiter ziehen
    });
    el.addEventListener('change', e => { if (e.target.dataset.bl !== undefined) { cfClick(); cfbChange(e.target); } });
    el.addEventListener('input', e => {
        if (e.target.dataset.bl !== undefined) return; const k = e.target.dataset.k; if (!k) { if (e.target.classList.contains('cf-zoom')) cfZoom(e.target.value / 100); else if (e.target.dataset.adj) cfAdjSet(e.target); return; }
        cfSet({ [k]: e.target.value }, { keep: true, quiet: true }); if (k === 'set') cfSyncSet(); cfPlaySync();   // Felder im Set-Fenster
    });
    // Klick neben das Feld beendet das Schreiben auf der Karte
    el.addEventListener('pointerdown', e => {
        // Von einem Textfeld direkt ins nächste: gleich öffnen, denn das Beenden zeichnet die Stellen neu und der Klick ginge verloren
        const to = CF.edit && e.target.closest('.cf-hot.txt'), k = to && !e.target.closest('button') && to.dataset.h;
        if (k && k !== 'set') { e.preventDefault(); cfClick(); cfEditEnd(); cfEdit(k); return; }
        if (CF.edit && !e.target.closest('.cf-edit, .cf-pop')) cfEditEnd(); if (!e.target.closest('.cf-hot')) cfAll('.cf-hot.open').forEach(b => b.classList.remove('open')); }, true);
    cfQ('.cf-file').onchange = e => { cfTakeFile(e.target.files[0]); e.target.value = ''; };
    cfQ('.cf-json').onchange = e => { cfImport(e.target.files[0]); e.target.value = ''; };
    cfQ('.cf-find').oninput = () => { clearTimeout(CF.findT); CF.findT = setTimeout(() => cfList(), 140); };
    el.addEventListener('paste', e => { const f = [...(e.clipboardData || {}).files || []].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); cfTakeFile(f); } });
    // Datei auf die Karte ziehen
    let deep = 0; const drag = on => cfQ('.cf-stage').classList.toggle('dragging', on);
    el.addEventListener('dragenter', e => { e.preventDefault(); deep++; drag(true); }); el.addEventListener('dragover', e => e.preventDefault());
    el.addEventListener('dragleave', () => { if (--deep <= 0) { deep = 0; drag(false); } });
    el.addEventListener('drop', e => { e.preventDefault(); deep = 0; drag(false); const f = e.dataTransfer.files[0]; if (f) /json/.test(f.type + f.name) ? cfImport(f) : cfTakeFile(f); });
    document.addEventListener('keydown', e => {
        if (el.hidden) return;
        const k = e.key.toLowerCase();
        if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (CF.pop) cfPopClose(); else if (CF.edit) cfEditEnd(); else if (!cfQ('.cf-over').hidden) cfOverClose(); else if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) document.activeElement.blur(); else cfClose(); return; }
        if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); e.stopImmediatePropagation(); if (k === 'y' || e.shiftKey) cfStep(CF.redo, CF.undo); else cfStep(CF.undo, CF.redo); return; }
        e.stopPropagation();                                                                               // Tasten gehören der Schmiede, nicht der Partie dahinter
    }, true);
    addEventListener('resize', () => { if (!el.hidden) cfPaint(); });
    cfStage(); cfIdle();
}

// Artwork direkt auf der Karte: ziehen = verschieben, Mausrad bzw. zwei Finger = zoomen; ohne Bild öffnet ein Klick die Dateiauswahl
function cfStage() {
    const st = cfQ('.cf-tilt'), P = new Map(); let start = null, moved = false;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inArt = e => { const r = st.getBoundingClientRect(), [x, y, w, h] = CFD.artBox(CF.c), px = (e.clientX - r.left) / r.width * CFD.W, py = (e.clientY - r.top) / r.height * CFD.H; return px >= x && px <= x + w && py >= y && py <= y + h; };
    const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    st.addEventListener('pointerdown', e => {
        if (e.button || e.target.closest('.cf-hot, .cf-edit') || !inArt(e)) return;
        P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; const a = cfArtOf(CF.c) || {};
        start = { x: e.clientX, y: e.clientY, ax: a.x || 0, ay: a.y || 0, z: a.z || 1, d: P.size === 2 ? dist() : 0 };
        st.setPointerCapture(e.pointerId); st.style.transform = '';
    });
    st.addEventListener('pointermove', e => {
        if (P.has(e.pointerId)) {
            P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!CF.c.art || !CF.artImg) { moved = moved || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6; return; }
            if (P.size === 2 && start.d) { moved = true; cfZoom(start.z * dist() / start.d); return; }
            const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!moved && Math.hypot(dx, dy) < 4) return;
            moved = true; st.classList.add('grab');
            // Weg in Karteneinheiten → Anteil des Überstands (−1 … 1)
            const k = CFD.W / st.getBoundingClientRect().width, cr = cfArtOf(CF.c).crop, i = CF.artImg, iw = (i.naturalWidth || i.width) * (cr ? cr[2] : 1), ih = (i.naturalHeight || i.height) * (cr ? cr[3] : 1);
            const { r, ow, oh } = CFD.artFit(cfView(CF.c), iw, ih), co = Math.cos(r), si = Math.sin(r), f = (d, over) => over > 1 ? -2 * d * k / over : 0, lim = v => Math.max(-1, Math.min(1, v));
            cfArtSet({ x: lim(start.ax + f(dx * co + dy * si, ow)), y: lim(start.ay + f(dy * co - dx * si, oh)) }, { keep: true, quiet: true }); return;
        }
        if (calm || e.pointerType !== 'mouse' || CF.pop || CF.edit) { st.style.transform = ''; return; }
        if (e.target.closest('.cf-hot.num')) return;                                           // Karte neigt sich leicht zur Maus
        const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        st.style.transform = `perspective(1400px) rotateX(${(-y * 3.4).toFixed(2)}deg) rotateY(${(x * 3.4).toFixed(2)}deg)`; cfQ('.cf-gloss').style.transform = `translate(${(x * 34).toFixed(1)}%, ${(y * 34).toFixed(1)}%)`;
    });
    const up = e => { if (!P.delete(e.pointerId)) return; st.classList.remove('grab'); if (P.size) { const [p] = P.values(), a = cfArtOf(CF.c) || {}; start = { x: p.x, y: p.y, ax: a.x || 0, ay: a.y || 0, z: a.z || 1, d: 0 }; return; } if (e.type === 'pointerup' && !moved && !CF.c.art) cfQ('.cf-file').click(); };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('pointerleave', () => { st.style.transform = ''; cfQ('.cf-gloss').style.transform = ''; });
    st.addEventListener('wheel', e => { if (!CF.c.art || !inArt(e)) return; e.preventDefault(); cfZoom((cfArtOf(CF.c).z || 1) * Math.exp(-e.deltaY / 900)); }, { passive: false });
}
function cfZoom(z) { if (!CF.c.art) return; z = Math.max(1, Math.min(4, z)); cfArtSet({ z }, { keep: true, quiet: true }); const r = cfQ('.cf-zoom'); r.value = z * 100; r.style.setProperty('--p', (z - 1) / 3 * 100 + '%'); }

// ---------------------------------------------------------------- Aktionen
function cfSeg(k, v) {
    cfClick(); const c = CF.c;
    if (k === 'paper') { CP.paper = v; cpSync(); return; }
    if (k === 'rail') v = +v;
    if (k === 'lang') { try { localStorage.setItem(CF_LANG, v); } catch (e) {} cfLangTo(v); return; }
    if (k === 'kind') { const n = c.strike || c.armor || '1'; cfSet({ strike: '', armor: '', hp: '', ...(v === 'item' ? {} : { [v]: n }), atk: v === 'strike' ? c.atk || '1' : '' }); return; }
    if (k === 'style' && v !== c.style) { cfSet({ style: v, rail: c.type === 'equip' && c.rail === 0 ? 0 : -1 }); return; }
    cfSet({ [k]: v });
}
function cfAction(a, b) {
    if (a !== 'step') cfClick();
    ({
        close: cfClose, undo: () => cfStep(CF.undo, CF.redo), redo: () => cfStep(CF.redo, CF.undo),
        new: () => { cfSave(); const c = CF.c; cfUse({ ...cfBlank(), style: c.style, type: c.type, frame: c.frame, lang: c.lang, ...CF_START[c.type], rail: c.rail, set: c.set, max: c.max, block: c.block, artist: c.artist, copy: c.copy, num: /^\d+$/.test(c.num) ? String(+c.num + 1) : '' }); setTimeout(() => cfEdit('name'), 80); }, reset: cfReset,
        tpl: () => cfOver('tpl'), mine: () => cfSave().then(() => cfOver('mine')), 'over-close': cfOverClose, import: () => cfQ('.cf-json').click(),
        pick: () => cfQ('.cf-file').click(), recentre: () => { if (CF.c.art) cfArtSet({ x: 0, y: 0, z: 1, flip: false, flipV: false, ...Object.fromEntries(Object.keys(CB.ART).map(k => [k, 0])) }); },
        // Spiegeln kippt genau das, was gerade zu sehen ist: Drehung und Lage gehen mit
        adj: () => cfPopAdj(), adj0: () => cfArtSet({ [b.dataset.v]: 0 }), turn: () => cfArtSet({ rot: cfDeg((cfArtOf(CF.c).rot || 0) + +b.dataset.d) }),
        flip: () => { const a = cfArtOf(CF.c), v = b.dataset.v === 'v'; cfArtSet({ rot: cfDeg(-(a.rot || 0)), ...(v ? { flipV: !a.flipV, y: -(a.y || 0) } : { flip: !a.flip, x: -(a.x || 0) }) }); },
        png: () => cfPng(), more: () => cfPopMenu(b, [[tr('Bild kopieren'), cfCopy], ...(CF.c.type === 'hero' ? [[tr('Beide Seiten als Bild'), () => cfPng(true)]] : []), [tr('Druckbogen (PDF)'), () => cpOpen(true)], [tr('Als Datei zum Weitergeben'), cfExport], [tr('Datei öffnen'), () => cfQ('.cf-json').click()]]),
        type: () => { if (b.dataset.v !== CF.c.type) cfSet({ type: b.dataset.v, view: '', word: '', ...CF_START[b.dataset.v] }); }, frame: () => cfFrameTo(b.dataset.v),
        // Emblem im Steinring: dort steht sonst die Kostenzahl
        emb: () => cfSet({ emblem: b.dataset.v, ...(b.dataset.v && CFD.isStone(CF.c) && CF.c.type !== 'hero' ? { cost: '' } : {}) }), mark: () => cfSet({ mark: b.dataset.v }),
        print: () => cpOpen(), backup: cpBackup, cpgo: cpGo, cpmarks: () => { CP.marks = !CP.marks; cpSync(); }, cpbacks: () => { CP.backs = !CP.backs; cpSync(); }, cpclear: () => { if (CP.busy) return; if (cpCount()) CP.n.clear(); else CP.all.forEach(c => CP.n.set(c.id, 1)); cpSync(); },
        cls: () => { const n = b.dataset.v, one = ['hero'].includes(CF.c.type), L = CF.c.classes; cfSet({ classes: L.includes(n) ? L.filter(x => x !== n) : one && L.length > 1 ? [L[1], n] : [...L, n] }); },
        clsall: () => { const all = CFD.railClasses(CF.c); cfSet({ classes: CF.c.classes.length >= all.length ? [] : [...all] }); },
        rar: () => cfSet({ rarity: b.dataset.v }), instant: () => cfSet({ instant: !CF.c.instant, basic: false }), basic: () => cfSet({ basic: !CF.c.basic, instant: false }), dmg: () => { cfSet({ atkType: b.dataset.v, atk: CF.c.atk === '' ? '1' : CF.c.atk }); }, costx: () => cfSet({ cost: CF.c.cost === 'X' ? '1' : 'X' }),
        step: () => { if (typeof sfx !== 'undefined') sfx.play('click'); cfStepVal(b.dataset.v, +b.dataset.d); },
        sym: () => cfInsert(b.dataset.v), syms: () => cfPopSyms(b), setpick: () => { cfSet({ set: b.dataset.v }); const i = cfQ('.cf-pop [data-k=set]'); if (i) i.value = b.dataset.v; },
        fmt: () => cfFmt(b.dataset.v), kw: () => cfPlayKw(b.dataset.v, !(CF.c.kw || {})[b.dataset.v]), kwn: () => cfPlayKw(b.dataset.v, Math.max(0, Math.min(CU.LIMIT[b.dataset.v], ((CF.c.kw || {})[b.dataset.v] || 0) + +b.dataset.d))),
        detach: cfbDetach, play: cfPlayAdd, unplay: () => { CU.drop(CF.c.play); cfPlaySync(); showToast(tr('Aus der Kartenauswahl genommen. Decks, die sie schon enthalten, behalten sie.'), false, 3600); },
    }[a] || (() => { if (/^b(add2?|del|flag|text|n)$/.test(a)) cfbAction(a, b); }))();
}
// Rahmen wechseln: Dungeon-Karten haben gedruckt immer Goldrand und keine Klassenleiste; beim Verlassen geht beides zurück
function cfFrameTo(f) {
    const c = CF.c, was = CFD.isStone(c), now = c.style === 'cz' && f === 'g', eq = c.type === 'equip';
    cfSet({ frame: f, ...(was === now ? {} : now ? { edge: 'g', ...(eq ? { classes: [] } : {}) } : { edge: '', ...(eq ? { rail: 10, classes: [...CFD.CLASSES] } : {}) }) });
}
// Wert ändern: Zahl hoch/runter, unter 0 = leer („–“)
function cfStepVal(k, d) {
    const v = CF.c[k], n = v === '' ? (d > 0 ? 0 : -1) : (parseInt(v) || 0) + d, max = k === 'cap' ? 999 : 99;
    cfSet({ [k]: n < 0 && !['strike', 'armor'].includes(k) ? '' : String(Math.max(0, Math.min(max, n))) }, { quiet: true });
}
// ---------------------------------------------------------------- Bedienfelder nach der Karte ausrichten
function cfSync() {
    const c = CF.c, el = CF.el, on = (s, v) => el.querySelectorAll(s + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
    el.dataset.type = c.type; el.dataset.style = c.style; el.classList.toggle('two', CFD.two(c));
    on('[data-seg=edge]', c.edge); on('[data-seg=style]', c.style); on('[data-seg=lang]', c.lang);
    cfQ('.cf-types').innerHTML = CFD.TYPES.map(t => `<button data-a="type" data-v="${t}" class="${t === c.type ? 'on' : ''}"><i style='${cfCorner(c.style, t, CFD.FRAMES[c.style][t].includes(c.frame) ? c.frame : CFD.FRAMES[c.style][t][0])}'></i><span>${cfTypeName(t)}</span></button>`).join('');
    const F = CFD.FRAMES[c.style][c.type]; cfQ('.cf-frames-g').hidden = F.length < 2;
    cfQ('.cf-frames').innerHTML = F.map(f => `<button data-a="frame" data-v="${f}" title="${esc(cfFrameName(c, f))}" class="${f === c.frame ? 'on' : ''}"><i style='${cfCorner(c.style, c.type, f)}'></i>${f === 'b' && c.style === 'cz' ? '<em>½</em>' : ''}</button>`).join('') + `<span class="cf-fname">${esc(cfFrameName(c, c.frame))}</span>`;
    // Klassen: bei Ausrüstung die der Leiste, sonst alle, die es im Stil gab (Mönch und Dämonenjäger nur in den neuen Karten)
    const eq = c.type === 'equip', cl = eq ? (c.rail ? CFD.railClasses(c) : []) : c.style === 'ud' ? CFD.CLASSES : CFD.CLASSES_NEW, noCls = c.type === 'location' || (c.type === 'ally' && /^(a|h|b|ra|rh)$/.test(c.frame));
    cfQ('.cf-class-g').hidden = noCls; cfQ('.cf-kind-g').hidden = !eq; const kd = c.strike !== '' ? 'strike' : c.armor !== '' ? 'armor' : 'item';
    cfQ('[data-seg=kind]').innerHTML = eq ? [['strike', tr('Waffe')], ['armor', tr('Rüstung')], ['item', tr('Gegenstand')]].map(([v, n]) => `<button data-v="${v}" class="${v === kd ? 'on' : ''}">${n}</button>`).join('') : '';
    cfQ('.cf-classes').innerHTML = cl.map(n => `<button data-a="cls" data-v="${n}" title="${esc(cfClassName(n))}" class="${c.classes.includes(n) ? 'on' : ''}"><img src="${cfClassImg(n)}" alt="" draggable="false"></button>`).join('') + (eq && c.rail ? `<button class="cf-all" data-a="clsall">${tr('Alle')}</button>` : '');
    const rail = cfQ('[data-seg=rail]'); rail.hidden = !eq; rail.innerHTML = eq ? CFD.RAILS[c.style].map(r => `<button data-v="${r}" class="${r === c.rail ? 'on' : ''}">${r ? tr`${r} Klassen` : tr('Ohne Leiste')}</button>`).join('') : '';
    const bn = !['hero', 'master'].includes(c.type) && !(c.type === 'ally' && c.frame !== 'n' && c.frame !== 'm') && !(c.classes.length && !eq);
    cfQ('.cf-side-g').hidden = !bn; cfQ('[data-seg=side]').innerHTML = bn ? [['', tr('Keins')], ['a', tr('Allianz')], ['h', tr('Horde')], ['b', tr('Beide')], ['m', tr('Monster')]].map(([v, n]) => `<button data-v="${v}" class="${v === (c.side || '') ? 'on' : ''}">${n}</button>`).join('') : '';
    const sign = (box, a, dir, L, v, name) => { const g = cfQ(box); g.hidden = !L.length; g.querySelector('.cf-signs').innerHTML = L.length ? [''].concat(L).map(k => `<button data-a="${a}" data-v="${k}" title="${esc(k ? name(k) : tr('Keins'))}" aria-label="${esc(k ? name(k) : tr('Keins'))}" class="${k === v ? 'on' : ''}">${k ? `<img src="forge/${dir}/${k}.webp" alt="" draggable="false">` : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M6.500 17.500l11-11"/></svg>'}</button>`).join('') : ''; };
    sign('.cf-emb-g', 'emb', 'emb', CFD.emblems(c), c.emblem, cfSignName); sign('.cf-mark-g', 'mark', 'wm', CFD.marks(c), c.mark, cfSignName);
    const V = cfQ('[data-seg=view]'), views = c.type === 'hero' ? [['', tr('Vorderseite')], ['back', tr('Rückseite')]] : CFD.EA[c.style].includes(c.type) ? [['', tr('Normal')], ['ea', 'Extended Art']] : [];
    V.hidden = !views.length; V.innerHTML = views.map(([v, n]) => `<button data-v="${v}" class="${v === c.view ? 'on' : ''}">${n}</button>`).join('');
    cfSyncSet(); cfPlaySync();
    const z = cfQ('.cf-zoom'), a = cfArtOf(c); z.disabled = cfQ('[data-a=recentre]').disabled = !a; z.value = a ? (a.z || 1) * 100 : 100; z.style.setProperty('--p', a ? ((a.z || 1) - 1) / 3 * 100 + '%' : '0%');
    cfQ('[data-a=pick]').textContent = a ? tr('Anderes Bild') : tr('Bild wählen'); cfAdjSync();
}
function cfSyncSet() {
    if (!CF.pop || CF.pop.k !== 'set') return;
    const c = CF.c, k = c.style === 'ud' && CFD.setKey(c);
    cfAll('.cf-pop .cf-sets button').forEach(b => { b.classList.toggle('on', b.dataset.v === k); b.firstElementChild.style.backgroundPositionX = CFD.RARITY.indexOf(c.rarity) / 3 * 100 + '%'; });
    cfQ('.cf-pop .cf-rar').innerHTML = CFD.RARITY.map(r => `<button data-a="rar" data-v="${r}" class="cfr-${r.toLowerCase()}${r === c.rarity ? ' on' : ''}">${cfRarName(r)}</button>`).join('');
}

// ---------------------------------------------------------------- Bedienung auf der Karte
// Alle Stellen kommen aus dem Zeichner (CFD.spots), Zahlen: Kreis mit − und +, Texte: Klick schreibt an Ort und Stelle
const CF_NUM = ['cost', 'atk', 'hp', 'armor', 'strike', 'cap'];
const cfPc = v => (v * 100).toFixed(3) + '%';
const cfNumName = k => ({ cost: tr('Kosten'), atk: tr('Angriff'), hp: tr('Leben'), armor: tr('Rüstung'), strike: tr('Schlagkosten'), cap: tr('Kapazität') }[k]);
function cfHot() {
    const c = CF.c, box = cfQ('.cf-hots'), P = cfPc, S = CFD.spots(c), t = c.type, back = CFD.isBack(c);
    const hint = { name: tr('Kartenname'), sub2: tr('Talent'), tag: CFD.two(c) ? tr('Beruf') : t === 'equip' ? tr('Platz') : t === 'ability' ? 'Totem, Form …' : 'Unique', tag2: tr('Zweiter Beruf'), flavor: tr('Spruch'), artist: tr('Künstler'), copy: '© 2026', text: tr('Kartentext'), set: tr('Set') };
    // Typzeile: linke und rechte Zone so breit wie ihr Text, damit nichts übereinander liegt; bleibt rechts kaum Platz, steht dort nur der Federkiel
    const R = !CFD.two(c) && (S.T.tag ? 'tag' : S.T.sub2 ? 'sub2' : ''); let tight = false;
    if (R && S.T.sub) {
        const l = S.T.sub, q = S.T[R], end = q.x + q.w, m = CF.mc = CF.mc || document.createElement('canvas').getContext('2d'), w = (x, z) => { m.font = `${z}px "${CFD.FONT.name}"`; return m.measureText(x || '').width; };
        const from = c[R] ? end - Math.min(q.w, w(c[R], q.size) + 30) : Math.min(end - 44, Math.max(q.x, l.x + w(CFD.typeText(c), l.size) + 18)); q.w = end - from; q.x = from; l.w = from - l.x - 14; tight = !c[R] && q.w < 120;
    }
    if (tight) hint[R] = S.T[R].w < 60 ? '' : ' ';
    const sig = JSON.stringify([S, c.atkType, CF_NUM.map(k => c[k] === ''), c.cost === 'X', c.instant, c.basic, Object.keys(hint).map(k => !(k === 'text' ? cfView(c).text : c[k])), CF.edit, c.lang, !!c.art, c.frame, c.side, c.classes, c.rail, c.emblem]);
    if (sig === CF.hotSig) return cfDropSync(); CF.hotSig = sig;
    const open = (box.querySelector('.cf-hot.open') || { dataset: {} }).dataset.h, icon = (a, v, n, src, on) => `<button data-a="${a}" data-v="${v}" title="${esc(n)}" class="${on ? 'on' : ''}"><img src="${src}" alt="" draggable="false"></button>`;
    const ext = k => k === 'atk' ? CFD.DAMAGE.map(d => icon('dmg', d, cfDmgName(d), `forge/txt/${CFD.low(d)}.webp`, d === c.atkType)).join('')
        : k === 'cost' ? `<button data-a="costx" class="cf-tog${c.cost === 'X' ? ' on' : ''}">X</button>` : '';
    let h = Object.entries(S.N).map(([k, [x, y, r]]) => {
        const e = c[k] === '', X = ext(k);
        return `<div class="cf-hot num${e ? ' empty' : ''}${k === open ? ' open' : ''}" data-h="${k}" title="${esc(cfNumName(k))}" style="left:${P(x / CFD.W)};top:${P(y / CFD.H)};--r:${(r / CFD.W * 100).toFixed(3)}">${X ? `<div class="cf-ext ${k === 'cost' ? 'below' : k === 'atk' ? 'up' : 'up right'}">${X}</div>` : ''}<i class="cf-glow"></i>${e ? '<span>+</span>' : ''}<button data-a="step" data-v="${k}" data-d="-1" aria-label="${esc(cfNumName(k))} −">−</button><button data-a="step" data-v="${k}" data-d="1" aria-label="${esc(cfNumName(k))} +">+</button></div>`;
    }).join('');
    // Leere Felder zeigen ihren Namen blass in der echten Kartenschrift, wie ein noch nicht gedruckter Aufdruck; paper: dunkle Tinte auf hellem Papier
    const paper = k => ['text', 'flavor'].includes(k) ? t !== 'master' || CFD.isEA(c) : ['set', 'artist', 'copy'].includes(k) && c.style === 'ud';
    const line = (k, x, y, w, hh, val, more = '', L = {}) => `<div class="cf-hot txt${val ? '' : ' empty'}${['name', 'text'].includes(k) ? '' : ' soft'}${paper(k) ? ' paper' : ''}" data-h="${k}" data-al="${L.align || 'center'}" style="left:${P(x / CFD.W)};top:${P(y / CFD.H)};width:${P(w / CFD.W)};height:${P(hh / CFD.H)};--fs:${((L.size || 34) / CFD.W).toFixed(4)};--ff:'${CFD.FONT[L.font || 'text']}'"><i class="cf-glow"></i>${val || !hint[k] ? (hint[k] || k === 'sub' && !tight ? `<u class="cf-pen">${CF_QUILL}</u>` : '') : `<span>${CF_QUILL}${esc(hint[k])}</span>`}${more}</div>`;
    for (const [k, L] of Object.entries(S.T)) if (k !== CF.edit) {
        const hh = L.h || L.size * 1.35, tog = k === 'sub' && ['master', 'ally', 'ability', 'equip'].includes(t) ? `<div class="cf-ext up"><button class="cf-tog${c.instant ? ' on' : ''}" data-a="instant">${tr('Sofort (Instant)')}</button>${c.style === 'cz' && t !== 'master' ? `<button class="cf-tog${c.basic ? ' on' : ''}" data-a="basic">Basic</button>` : ''}</div>` : '';
        h += line(k, L.x - 6, L.y - hh / 2, L.w + 12, hh, k === 'sub' ? CFD.typeText(c) : k === 'set' ? c.set || c.num : c[k], tog, L);
    }
    if (CF.edit !== 'text') { const b = cfTextArea(); h += line('text', b.x, b.y, b.w, b.h, back ? c.textB : c.text); }
    // Artwork und die Ecke rechts oben (Klassen, Banner): leuchten mit; die Ecke führt zu ihrer Auswahl
    const A = CFD.artBox(c), z = (k, x, y, w, hh, n = '', to = '') => `<div class="cf-hot zone" data-h="${k}" data-to="${to}" title="${esc(n)}" style="left:${P(x / CFD.W)};top:${P(y / CFD.H)};width:${P(w / CFD.W)};height:${P(hh / CFD.H)}"><i class="cf-glow"></i></div>`;
    h = z('art', A[0] + 6, A[1] + 26, A[2] - 12, (back || CFD.isEA(c) ? 640 : A[3]) - 34) + h;
    if (!back && !CFD.isEA(c)) {
        const n = c.classes.length, em = CFD.emblems(c).includes(c.emblem) && CFD.RAID[c.emblem];
        if (em) h += z('look', em[0], em[1], 714 - em[0], em[3], tr('Emblem'), '.cf-emb-g');
        else if (CFD.isStone(c) && t === 'hero') { h += z('look', 40, 34, 108, 160, tr('Emblem'), '.cf-emb-g'); if (n) h += z('look', 592, 36, 112, 112, tr('Klasse'), '.cf-class-g'); }
        else if (t === 'equip' && c.rail) h += z('look', 638, 126, 76, 510, tr('Klasse'), '.cf-class-g');
        else if (n && t !== 'equip' && t !== 'ally') h += t === 'hero' && n === 1 ? z('look', 592, 36, 112, 112, tr('Klasse'), '.cf-class-g') : z('look', 642 - 70 * (n - 1), 32, 74 + 70 * (n - 1), 74, tr('Klasse'), '.cf-class-g');
        else if (t === 'ally' && /^(a|h|ra|rh|b)$/.test(c.frame)) h += z('look', c.frame === 'b' ? 598 : 652, 32, c.frame === 'b' ? 116 : 62, 78, tr('Rahmen'), '.cf-frames-g');
        else if (t !== 'ally' && c.side) h += z('look', c.side === 'b' ? 598 : 652, 32, c.side === 'b' ? 116 : 62, 78, tr('Banner'), '.cf-side-g');
    }
    box.innerHTML = h; box.classList.toggle('blank', !c.art);
    box.querySelectorAll('.cf-hot').forEach(b => {
        const k = b.dataset.h;
        if (b.classList.contains('zone')) { if (b.dataset.to) b.onclick = () => { cfClick(); cfLead(b.dataset.to); }; }
        else if (b.classList.contains('num')) {
            // Ohne Maus: Antippen zeigt − und +; Mausrad über der Zahl zählt auch
            b.onclick = e => { if (e.target.closest('button')) return; const on = b.classList.contains('open'); cfAll('.cf-hot.open').forEach(x => x.classList.remove('open')); b.classList.toggle('open', !on); if (c[k] === '') cfStepVal(k, 2); };
            b.onwheel = e => { e.preventDefault(); e.stopPropagation(); cfStepVal(k, e.deltaY < 0 ? 1 : -1); };
        } else b.onclick = e => { if (e.target.closest('button')) return; if (CF.edit === k) return; cfClick(); k === 'set' ? cfPopSet(b) : cfEdit(k); };
    });
    cfDropSync(); cfNear();
}
const CF_QUILL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.500 2.500C14.200 2.800 8.700 6.200 6.900 12.700L3.500 21.200l1.400.5 2.300-5.500c1 .2 2 .2 3 .1l-.9-1.600 2.500 1.200c1.900-.6 3.400-1.700 4.500-3.200l-2.300-.3 3.200-1.100c1.900-2.700 3.300-5.800 4.300-8.800zM17.200 6.300 8.400 14l-.6-.7z"/></svg>';
// Auswahl neben der Karte zeigen, die zu dieser Stelle gehört: hinscrollen und einmal aufleuchten
function cfLead(sel) { const g = cfQ(sel); if (!g) return; g.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); g.classList.remove('lead'); void g.offsetWidth; g.classList.add('lead'); setTimeout(() => g.classList.remove('lead'), 1300); }
// Leuchten nach Nähe: --n (0 … 1) je Zone aus dem Abstand zur Maus, --mx/--my: Glanzpunkt auf dem Rand. Rechnet nur, wenn sich die Maus bewegt
function cfNear() {
    const p = CF.mouse, L = cfAll('.cf-hot'), cw = cfQ('.cf-tilt').offsetWidth, off = !p || CF.edit || CF.pop || cfQ('.cf-tilt').classList.contains('grab');
    const R = off ? [] : [...L].map(b => b.querySelector('.cf-glow').getBoundingClientRect());                 // erst alles messen, dann schreiben
    L.forEach((b, i) => {
        if (off) { b.style.setProperty('--n', 0); return; }
        const r = R[i], d = Math.hypot(Math.max(r.left - p.x, 0, p.x - r.right), Math.max(r.top - p.y, 0, p.y - r.bottom)), n = Math.max(0, 1 - d / (cw * .3)) ** 2;
        b.style.setProperty('--n', n.toFixed(3)); if (n) { b.style.setProperty('--mx', (p.x - r.left).toFixed(0) + 'px'); b.style.setProperty('--my', (p.y - r.top).toFixed(0) + 'px'); }
    });
}
// Schimmerwelle: Wer die Karte noch nie oder länger nicht berührt hat, sieht alle Stellen nacheinander aufleuchten. Einzelne kurze Wellen, dazwischen ruht alles
const CF_KNOWN = 'wow_tcg_forge_known';
function cfIdle() {
    const el = cfQ('.cf-hots'), root = CF.el, known = () => { try { return !!localStorage.getItem(CF_KNOWN); } catch (e) { return true; } }; let T = 0, q = 0;
    const rest = () => CF.edited ? 30000 : known() ? 8000 : 6500;                                          // schon etwas bearbeitet: nur noch selten
    const plan = ms => { clearTimeout(T); T = setTimeout(wave, ms); };
    const wave = () => {
        if (!root.isConnected) return; const busy = root.hidden || !root.offsetWidth || document.hidden || CF.edit || CF.pop || !cfQ('.cf-over').hidden;
        if (!busy) { cfAll('.cf-hot').forEach(b => b.style.setProperty('--t', (parseFloat(b.style.top) * 9 + parseFloat(b.style.left) * 3).toFixed(0) + 'ms')); el.classList.add('wave'); setTimeout(() => el.classList.remove('wave'), 2900); }
        plan(rest());
    };
    const touched = () => { el.classList.remove('wave'); plan(rest()); }; CF.idle = touched;
    root.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return; CF.mouse = { x: e.clientX, y: e.clientY }; if (e.target.closest('.cf-tilt')) touched();
        if (!q) q = requestAnimationFrame(() => { q = 0; cfNear(); });
    });
    root.addEventListener('pointerleave', () => { CF.mouse = null; cfNear(); });
    cfQ('.cf-tilt').addEventListener('pointerdown', () => { touched(); try { localStorage.setItem(CF_KNOWN, '1'); } catch (e) {} });
    plan(known() ? 8000 : 1400);
}
function cfDropSync() {
    const c = CF.c, P = cfPc, drop = cfQ('.cf-drop'), [x, y, w, h] = CFD.artBox(c); drop.hidden = !!c.art; Object.assign(drop.style, { left: P(x / CFD.W), top: P(y / CFD.H), width: P(w / CFD.W), height: P((CFD.isBack(c) || CFD.isEA(c) ? 640 : h) / CFD.H) });
    if (!drop.querySelector('svg')) drop.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 48 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" d="M5 4h38l-2 3v26l2 3H5l2-3V7zM11 9.500h26v21H11z"/><path fill="currentColor" d="M12 29.500l7.500-10 5 6 4-4.500 7.500 8.500zM29 13.500a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z"/></svg>');
    drop.querySelector('b').textContent = tr('Bild hierher ziehen oder antippen'); drop.querySelector('i').textContent = tr('Einfügen mit Strg+V geht auch');
}
// Feld des Regeltexts in Karteneinheiten
function cfTextArea() {
    const c = CF.c, b = CFD.textBox() || { x: 48, w: 661, y: 728, bottom: 894 };
    if (CFD.isBack(c)) return { x: 150, y: c.textB ? Math.min(b.y - 6, 980) : 984, w: 504, h: c.textB ? 1020 - Math.min(b.y - 6, 980) : 36 };
    const y = CFD.isEA(c) ? b.y - 4 : CFD.two(c) ? 744 : 718; return { x: 42, y, w: 673, h: (CFD.isEA(c) ? 940 : c.flavor ? 905 : 892) - y };
}

// ---------------------------------------------------------------- Schreiben direkt auf der Karte
// CF.edit = Feld, das gerade offen ist: der Zeichner lässt es weg (hide), an derselben Stelle liegt das Eingabefeld in der Kartenschrift
function cfEdit(k) {
    if (CF.edit) cfEditEnd(true); cfPopClose(); const c = CF.c, box = cfQ('.cf-edit'), S = CFD.spots(c).T; if (k !== 'text' && !S[k]) return;
    CF.edit = k; CF.hotSig = '';
    if (k === 'text') {
        box.innerHTML = `<div class="cf-bar">${cfBarHtml()}</div><div class="cf-rich" contenteditable="true" spellcheck="false"></div>`;
        const t = box.lastChild; t.innerHTML = cfToHtml(cfView(c).text, c.style); try { document.execCommand('defaultParagraphSeparator', false, 'div'); document.execCommand('styleWithCSS', false, false); } catch (e) {}
        t.oninput = () => { cfSet({ [CFD.isBack(CF.c) ? 'textB' : 'text']: cfFromHtml(t) }, { keep: true, quiet: true }); clearTimeout(CF.liveT); CF.liveT = setTimeout(cfbLive, 220); };   // Effekte erkennen: erst in der Tipp-Pause
        t.onpaste = e => { const f = (e.clipboardData.files || [])[0]; if (f) return; e.preventDefault(); document.execCommand('insertHTML', false, cfToHtml(e.clipboardData.getData('text/plain').replace(/\r/g, ''), CF.c.style)); };
        box.firstChild.onmousedown = e => e.preventDefault();                                // Auswahl im Text bleibt stehen
        cfEditPlace(); t.focus(); const r = document.createRange(); r.selectNodeContents(t); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    } else {
        const multi = k === 'flavor'; box.innerHTML = multi ? '<textarea class="cf-line" rows="3" spellcheck="false"></textarea>' : '<input class="cf-line" maxlength="90" autocomplete="off" spellcheck="false">';
        const i = box.firstChild; i.value = k === 'sub' ? CFD.typeText(c) : c[k] || '';
        i.oninput = e => { e.stopPropagation(); cfSet(k === 'sub' ? cfTypeSplit(i.value) : { [k]: i.value }, { keep: true, quiet: true }); cfPlaySync(); };
        i.onkeydown = e => {
            if (e.key === 'Enter' && !multi) { e.preventDefault(); cfEditEnd(); }
            if (e.key === 'Tab') { e.preventDefault(); const L = ['name', 'sub', 'tag', 'sub2', 'tag2', 'text', 'flavor', 'artist', 'copy'].filter(x => x === 'text' || CFD.spots(CF.c).T[x]); cfEdit(L[(L.indexOf(k) + (e.shiftKey ? L.length - 1 : 1)) % L.length]); }
        };
        cfEditPlace(); i.focus(); i.select();
    }
    cfPaint();
}
function cfEditEnd(next) { if (!CF.edit) return; const own = CF.edit === 'text'; CF.edit = null; if (own) cfbFinish(); if (own) cfSync(); CF.hotSig = ''; cfQ('.cf-edit').innerHTML = ''; if (!next) { cfMark(); cfPaint(); } }
// Eingabefeld auf die Stelle legen, an der sonst der Text gezeichnet wird
function cfEditPlace() {
    const k = CF.edit, c = CF.c, i = cfQ('.cf-line, .cf-rich'); if (!i) return; const u = cfQ('.cf-canvas').clientWidth / CFD.W, px = v => (v * u).toFixed(2) + 'px';
    if (k === 'text') {
        const b = CFD.textBox(); if (!b) return; const bar = cfQ('.cf-bar'), A = cfTextArea();
        Object.assign(i.style, { left: px(b.x), width: px(b.w + 6), top: px(b.y - b.size * (b.lh - 1) * .75), minHeight: px(Math.max(b.size * 1.2, b.bottom - b.y)), fontSize: px(b.size), lineHeight: b.lh, color: b.ink, caretColor: b.ink, textAlign: b.single ? 'center' : 'left' });
        i.style.setProperty('--gap', b.gap + 'em'); i.style.setProperty('--lh', b.lh + 'em'); i.style.setProperty('--empty', b.empty + 'em'); bar.style.bottom = px(CFD.H - A.y + 8); return;
    }
    const L = CFD.spots(c).T[k]; if (!L) return cfEditEnd(); const h = L.h || L.size * 1.5, dark = k === 'name' || /^(sub|tag)/.test(k);
    Object.assign(i.style, { left: px(L.x - 6), top: px(L.y - h / 2), width: px(L.w + 12), height: px(h), fontSize: px(L.size), textAlign: L.align, fontFamily: `"${CFD.FONT[L.font]}", Georgia, serif` }); i.classList.toggle('dark', dark);
}
// Typzeile links als ein Text: „Ally — Night Elf Druid“ → Typwort und Rest
function cfTypeSplit(v) {
    const auto = CFD.typeWord({ ...CF.c, word: '', sub: '' }), full = CFD.typeWord({ ...CF.c, word: '', sub: 'x' }), m = /^(.*?)\s+[—–-]+\s*(.*)$/.exec(v);
    if (!full) return { word: '', sub: v === auto ? '' : v };                                          // Ausrüstung im alten Stil: „Weapon — Dagger“ ohne Typwort
    if (!m) return v.trim() === auto ? { word: '', sub: '' } : { word: v, sub: '' };
    return { word: m[1] === auto ? '' : m[1], sub: m[2] };
}
// Werkzeugleiste über dem Kartentext
const cfBarHtml = () => `<button data-a="fmt" data-v="bold" title="${tr('Fett')} (${tr('Strg+B')})"><b>B</b></button><button data-a="fmt" data-v="italic" title="${tr('Kursiv')} (${tr('Strg+I')})"><i>I</i></button><u></u>`
    + ['1', '2', '3', 'X', '->', 'act', ...(CF.c.style === 'cz' ? ['basic'] : [])].map(k => cfSymBtn(k, { '->': tr('Pfeil'), act: tr('Erschöpfen'), basic: 'Basic' }[k] || tr('Kosten (Zahl oder X)'))).join('') + `<u></u><button class="cf-moresym" data-a="syms" title="${tr('Alle Symbole')}">⋯</button>`;
const cfSymBtn = (k, title) => { const s = CFD.symSrc(k, CF.c.style); return s ? `<button data-a="sym" data-v="${esc(k)}" title="${esc(title)}"><img src="${s.src}" alt="" draggable="false"></button>` : ''; };
const cfFmt = v => { const t = cfQ('.cf-rich'); if (!t) return; t.focus(); document.execCommand(v); t.oninput(); };
const cfInsert = k => { const t = cfQ('.cf-rich'); if (!t) return; t.focus(); document.execCommand('insertHTML', false, cfSymHtml(k, CF.c.style)); t.oninput(); };
const cfSymHtml = (k, style) => { const s = CFD.symSrc(k, style); return s ? `<img class="cf-sy" data-s="${esc(k)}" src="${s.src}" style="width:${s.w}em" draggable="false">` : esc('[' + k + ']'); };
// Kartentext (**fett**, _kursiv_, [Symbol], Zeilen) ↔ Editor
function cfToHtml(text, style) {
    return (text || '').split('\n').map(l => {
        let b = false, i = false, h = '';
        for (const t of CFD.autoBold(l).split(/(\*\*|_|\[[^\]\n]{1,14}\]|>>>)/)) {
            if (!t) continue; if (t === '**') { h += b ? '</b>' : '<b>'; b = !b; continue; } if (t === '_') { h += i ? '</i>' : '<i>'; i = !i; continue; }
            h += t === '>>>' ? cfSymHtml('->', style) : t[0] === '[' && CFD.symbol(t.slice(1, -1), style) ? cfSymHtml(t.slice(1, -1), style) : esc(t);
        }
        return `<div>${h + (i ? '</i>' : '') + (b ? '</b>' : '') || '<br>'}</div>`;
    }).join('');
}
function cfFromHtml(root) {
    const L = [[]], add = (t, b, i) => { const l = L[L.length - 1], p = l[l.length - 1]; if (p && p.b === b && p.i === i) p.t += t; else l.push({ t, b, i }); }; let fresh = true;
    const walk = (n, b, i) => {
        if (n.nodeType === 3) { const t = n.nodeValue.replace(/\u00a0/g, ' ').replace(/[\n*_]/g, ''); if (t) { add(t, b, i); fresh = false; } return; }
        if (n.nodeType !== 1) return;
        if (n.tagName === 'IMG') { add(`[${n.dataset.s}]`, b, i); fresh = false; return; }
        if (n.tagName === 'BR') { const last = !n.nextSibling && n.parentNode !== root; if (!last) { L.push([]); fresh = true; } else fresh = false; return; }
        const blk = /^(DIV|P)$/.test(n.tagName), w = n.style.fontWeight; if (blk && n !== root && !fresh) L.push([]); if (blk && n !== root) fresh = true;
        const B = /^(B|STRONG)$/.test(n.tagName) || w === 'bold' || +w >= 600 ? true : w === 'normal' || w === '400' ? false : b, I = /^(I|EM)$/.test(n.tagName) || n.style.fontStyle === 'italic' ? true : i;
        n.childNodes.forEach(x => walk(x, B, I)); if (blk && n !== root) fresh = false;
    };
    walk(root, false, false);
    const mark = (t, m) => t.trim() ? t.replace(/^(\s*)([\s\S]*?)(\s*)$/, (x, p, q, r) => p + m + q + m + r) : t;
    return L.map(l => { const s = l.map(r => { let t = r.t; if (r.i) t = mark(t, '_'); if (r.b) t = mark(t, '**'); return t; }).join(''), plain = s.replace(/\*\*/g, ''); return CFD.autoBold(plain) === s ? plain : s; }).join('\n');   // Schlüsselwörter sind von selbst fett: ohne Sterne speichern
}

// ---------------------------------------------------------------- Kleine Wähler
function cfPopAt(r, html, k) {
    const p = cfQ('.cf-pop'); p.innerHTML = html; p.hidden = false; CF.pop = { k }; const b = p.getBoundingClientRect(), m = 10;
    p.style.left = Math.max(m, Math.min(innerWidth - b.width - m, r.left + r.width / 2 - b.width / 2)) + 'px';
    p.style.top = (r.bottom + b.height + m + 6 > innerHeight ? Math.max(m, r.top - b.height - 8) : r.bottom + 8) + 'px';
}
function cfPopClose() { if (!CF.pop) return; cfQ('.cf-pop').hidden = true; CF.pop = null; }
function cfPopMenu(b, items) {
    if (CF.pop && CF.pop.k === 'menu') return cfPopClose();
    cfPopAt(b.getBoundingClientRect(), `<div class="cf-menu">${items.map(([n], i) => `<button data-i="${i}">${esc(n)}</button>`).join('')}</div>`, 'menu');
    cfAll('.cf-pop [data-i]').forEach(x => x.onclick = e => { e.stopPropagation(); cfClick(); cfPopClose(); items[+x.dataset.i][1](); });
}
function cfPopSyms(b) {
    if (CF.pop && CF.pop.k === 'syms') return cfPopClose();
    const cls = CF.c.style === 'ud' ? CFD.CLASSES : CFD.CLASSES_NEW, F = [['alliance', tr('Allianz')], ['horde', tr('Horde')], ['both', tr('Beide')], ['monster', tr('Monster')], ['scourge', tr('Geißel')], ['health', tr('Leben')], ['armor', tr('Rüstung')]];
    cfPopAt(b.getBoundingClientRect(), `<div class="cf-syms">${CFD.DAMAGE.map(d => cfSymBtn(CFD.low(d), cfDmgName(d))).join('')}${F.map(([k, n]) => cfSymBtn(k, n)).join('')}${cls.map(n => cfSymBtn(CFD.low(n), cfClassName(n))).join('')}${[4, 5, 6, 7, 8, 9, 10].map(n => cfSymBtn(String(n), tr('Kosten (Zahl oder X)'))).join('')}</div>`, 'syms');
    cfQ('.cf-pop').onmousedown = e => { if (CF.pop && CF.pop.k === 'syms') e.preventDefault(); };
}
// Bild anpassen: drehen, spiegeln, Farben. Steht neben der Karte (hochkant darunter), damit man das Bild dabei sieht
const cfDeg = v => { v = ((v + 180) % 360 + 360) % 360 - 180; return v === -180 ? 180 : v; };
const CF_ADJ = { rot: () => tr('Drehung'), hue: () => tr('Farbton'), sat: () => tr('Sättigung'), bri: () => tr('Helligkeit'), con: () => tr('Kontrast'), warm: () => tr('Wärme'), vig: () => tr('Dunkler Rand') };
function cfPopAdj() {
    if (CF.pop && CF.pop.k === 'adj') return cfPopClose(); if (!CF.c.art) return;
    const ib = (a, d, t, s) => `<button class="cf-ic" data-a="${a}" ${d} title="${t}">${s}</button>`;
    const html = `<div class="cf-adj"><div class="cf-adjtop">${ib('turn', 'data-d="-90"', tr('Nach links drehen'), '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6"/><path d="M4.600 10A8.200 8.200 0 1 1 4 14"/></svg>')}${ib('turn', 'data-d="90"', tr('Nach rechts drehen'), '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4v6h-6"/><path d="M19.400 10A8.200 8.200 0 1 0 20 14"/></svg>')}<span class="cf-sp"></span>${ib('flip', 'data-v="h"', tr('Waagerecht spiegeln'), '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18" stroke-dasharray="2.500 2.500"/><path d="M9 7v10H3zM15 7v10h6z"/></svg>')}${ib('flip', 'data-v="v"', tr('Senkrecht spiegeln'), '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18" stroke-dasharray="2.500 2.500"/><path d="M7 9h10V3zM7 15h10v6z"/></svg>')}</div>`
        + Object.keys(CF_ADJ).map(k => `<label><span>${CF_ADJ[k]()}</span><input type="range" class="cf-rng" data-adj="${k}" min="${CB.ART[k][0]}" max="${CB.ART[k][1]}" step="1"></label><button data-a="adj0" data-v="${k}" title="${tr('Regler zurücksetzen')}"></button>`).join('') + '</div>';
    if (matchMedia('(max-aspect-ratio: 1/1)').matches) cfQ('.cf-main').scrollTop = 0;
    cfPopAt(cfQ('.cf-adjb').getBoundingClientRect(), html, 'adj'); cfAdjSync();
    const p = cfQ('.cf-pop'), t = cfQ('.cf-tilt').getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    if (innerWidth - t.right > w + 24) { p.style.left = t.right + 14 + 'px'; p.style.top = Math.max(10, Math.min(innerHeight - h - 10, t.bottom - h)) + 'px'; }
    else p.style.top = Math.max(10, innerHeight - h - 8) + 'px';
}
// Beim Ziehen rasten Drehung bei jedem rechten Winkel und die übrigen Regler bei 0 ein; mit den Pfeiltasten geht jeder Wert
function cfAdjSet(i) {
    const k = i.dataset.adj, by = k === 'rot' ? 90 : 1000; let v = +i.value; if (i.matches(':active') && Math.abs(v - Math.round(v / by) * by) <= 2) v = Math.round(v / by) * by;
    cfArtSet({ [k]: v }, { keep: true, quiet: true }); cfAdjSync();
}
function cfAdjSync() {
    const a = cfArtOf(CF.c), b = cfQ('.cf-adjb'); b.disabled = !a; b.classList.toggle('on', !!a && Object.keys(CB.artFx(a)).length > 0);
    if (!CF.pop || CF.pop.k !== 'adj') return; if (!a) return cfPopClose();
    cfAll('.cf-pop [data-adj]').forEach(i => {
        const k = i.dataset.adj, v = a[k] || 0, [lo, hi] = CB.ART[k], p = n => (n - lo) / (hi - lo) * 100 + '%'; i.value = v; i.style.setProperty('--a', p(Math.min(0, v))); i.style.setProperty('--p', p(Math.max(0, v)));
        const n = i.parentElement.nextElementSibling; n.textContent = (v > 0 && lo ? '+' : v < 0 ? '−' : '') + Math.abs(v) + (k === 'rot' || k === 'hue' ? '°' : ''); n.classList.toggle('on', !!v);
    });
    cfQ('.cf-pop [data-v=h]').classList.toggle('on', !!a.flip); cfQ('.cf-pop [data-a=flip][data-v=v]').classList.toggle('on', !!a.flipV);
}
// Set, Nummer und Seltenheit: alles, was unten auf der Karte in einer Zeile steht
function cfPopSet(b) {
    if (CF.pop && CF.pop.k === 'set') return cfPopClose();
    const c = CF.c, f = (k, n, cls) => `<label class="cf-f ${cls}"><span>${n}</span><input data-k="${k}" maxlength="40" autocomplete="off" spellcheck="false" value="${esc(String(c[k] || ''))}"></label>`;
    cfPopAt(b.getBoundingClientRect(), `<div class="cf-setpop">${c.style === 'ud' ? `<div class="cf-sets">${CFD.SETS.map(s => `<button data-a="setpick" data-v="${s}" title="${s}"><i style='background-image:url("forge/set/${CFD.low(s)}.webp")'></i></button>`).join('')}</div>` : ''}
        <div class="cf-setrow">${f('set', tr('Set'), '')}${f('num', tr('Nummer'), 'tiny')}${f('max', tr('von'), 'tiny')}${c.style === 'cz' ? f('block', tr('Block'), 'tiny') : ''}</div><div class="cf-rar"></div></div>`, 'set'); cfSyncSet();
}

// ---------------------------------------------------------------- Vorlagen (alle Karten des Spiels) und eigene Sammlung
function cfOver(mode) {
    CF.mode = mode; const o = cfQ('.cf-over'); o.hidden = false; void o.offsetWidth; o.classList.add('in'); o.dataset.mode = mode;
    o.querySelector('h2').textContent = mode === 'tpl' ? tr('Vorlage wählen') : mode === 'print' ? tr('Druckbogen') : tr('Meine Karten'); const f = cfQ('.cf-find'); f.value = ''; CF.cat = '';
    cfList(); if (matchMedia('(hover: hover)').matches) f.focus();
}
function cfOverClose() { const o = cfQ('.cf-over'); o.classList.remove('in'); o.hidden = true; }
async function cfList() {
    if (CF.io) { CF.io.disconnect(); CF.io = null; }
    const q = cfQ('.cf-find').value.trim().toLowerCase(), g = cfQ('.cf-grid'), mode = CF.mode;
    if (mode === 'print') { cpList(q); return; }
    if (mode === 'mine') {
        const all = await cfAllCards(), L = all.filter(c => !q || (c.name + ' ' + c.sub + ' ' + c.text).toLowerCase().includes(q));
        g.innerHTML = L.map(c => `<div class="cf-item" data-id="${c.id}"><button class="cf-open">${c.thumb ? `<img src="${c.thumb}" alt="" draggable="false">` : '<i></i>'}</button><b>${cfFree(c) ? `<i class="cf-tri" title="${tr('Nur zum Ansehen und Drucken')}">⚠</i> ` : ''}${esc(c.name || tr('Ohne Namen'))}</b><span><button data-d="copy">${tr('Kopie')}</button><button data-d="del">${tr('Löschen')}</button></span></div>`).join('')
            || `<p class="cf-empty">${q ? tr('Nichts gefunden.') : tr('Noch keine eigenen Karten. Alles, was du baust, landet von selbst hier.')}</p>`;
        g.querySelectorAll('.cf-item').forEach(it => {
            const c = all.find(x => x.id === it.dataset.id);
            it.querySelector('.cf-open').onclick = () => { cfClick(); cfUse(c); cfOverClose(); };
            it.querySelector('[data-d=copy]').onclick = () => { cfClick(); cfUse({ ...c, id: cfBlank().id }); cfSave(); cfOverClose(); };
            const del = it.querySelector('[data-d=del]'); del.onclick = () => {
                cfClick(); if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = tr('Wirklich?'); setTimeout(() => { if (del.isConnected) { del.classList.remove('sure'); del.textContent = tr('Löschen'); } }, 2500); return; }
                const mine = CF.c.id === c.id; clearTimeout(CF.saveT); cfTx('cards', 'readwrite', s => s.delete(c.id)).then(() => { if (mine) cfUse(cfBlank()); const ids = x => x.art ? [x.art.id, x.art.full && x.art.full.id].filter(Boolean) : [], rest = new Set(all.filter(x => x !== c).flatMap(ids)); ids(c).filter(i => !rest.has(i)).forEach(i => cfTx('art', 'readwrite', s => s.delete(i))); cfList(); });
            };
        });
        return;
    }
    // Vorlagen: Übersicht mit ausgesuchten Beispielen je Kategorie (cardforge_tpl.js); eine Kategorie oder die Suche zeigt alle passenden Karten
    if (!CF.pool) CF.pool = Object.values(CARDS).filter(c => !c.isToken && SET_IMG[c.set || 1] && ['Hero', 'Master Hero', 'Ally', 'Ability', 'Weapon', 'Armor', 'Item', 'Quest', 'Location'].includes(c.type));
    const G = cfTplGroups(), cat = G.find(x => x.k === CF.cat), nav = cfQ('.cf-cats');
    const go = k => { cfClick(); CF.cat = k; cfList(); };
    nav.innerHTML = [{ k: '', t: tr('Übersicht') }, ...G].map(x => `<button data-k="${x.k}" class="${x.k === CF.cat ? 'on' : ''}">${x.t}</button>`).join('');
    nav.querySelectorAll('button').forEach(b => { b.onclick = () => go(b.dataset.k); });
    const on = nav.querySelector('.on'); if (on.offsetLeft < nav.scrollLeft || on.offsetLeft + on.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = on.offsetLeft - 40;
    const deN = CLANG.on && CLANG.ready ? clNames() : {}, tile = (c, hint) => `<div class="cf-item tpl" data-id="${c.id}"><button class="cf-open"><img alt="" draggable="false" decoding="async"></button><b>${esc(deN[c.name] || c.name)}</b>${hint ? `<small>${hint}</small>` : ''}</div>`;
    const wire = () => g.querySelectorAll('.tpl:not(.set)').forEach(it => {
        it.classList.add('set'); const c = CARDS[it.dataset.id], i = it.querySelector('img'), src = cfSrcs(c, [' small', ' scans small', '', ' scans']); let k = 0;
        i.onerror = () => { if (++k < src.length) i.src = src[k]; else it.remove(); }; i.src = src[0];
        it.querySelector('.cf-open').onclick = () => { cfClick(); cfFromCard(c); };
    });
    g.scrollTop = 0;
    if (!q && !cat) {
        g.innerHTML = G.map(x => `<h3>${x.t}<button class="cf-viewall" data-k="${x.k}">${tr`Alle ${CF.pool.filter(c => c.type === x.k).length} ansehen`} ›</button></h3>` + x.l.filter(([id]) => CARDS[id]).map(([id, h]) => tile(CARDS[id], h)).join('')).join('');
        g.querySelectorAll('.cf-viewall').forEach(b => { b.onclick = () => go(b.dataset.k); }); wire(); return;
    }
    const de = c => typeof cardDeText === 'function' ? cardDeText(c, false) : '', name = c => (c.name + '\n' + de(c)).toLowerCase(), pool = cat ? CF.pool.filter(c => c.type === cat.k) : CF.pool;
    const hint = new Map(cat && !q ? cat.l : []), hits = q ? pool.filter(c => name(c).includes(q) || (c.typeLine || '').toLowerCase().includes(q)).sort((a, b) => (name(b).startsWith(q) - name(a).startsWith(q)) || a.name.localeCompare(b.name))
        : [...[...hint.keys()].map(id => CARDS[id]).filter(Boolean), ...pool.filter(c => !hint.has(c.id))];
    if (!hits.length) { g.innerHTML = `<p class="cf-empty">${tr('Nichts gefunden.')}</p>`; return; }
    // Endlos scrollen: Kommt das Ende der Liste in die Nähe, hängen sich die nächsten Karten von selbst an
    g.innerHTML = '<i class="cf-tail"></i>'; const end = g.firstChild; let n = 0;
    const io = CF.io = new IntersectionObserver(es => {
        if (!es[es.length - 1].isIntersecting) return;
        end.insertAdjacentHTML('beforebegin', hits.slice(n, n += 60).map(c => tile(c, hint.get(c.id))).join('')); wire();
        io.unobserve(end); if (n < hits.length) io.observe(end);
    }, { root: g, rootMargin: '1400px 0px' });
    io.observe(end);
}
const cfSrcs = (c, sizes) => sizes.map(s => SET_IMG[c.set || 1][0] + s).filter(d => !IMG_DIR_MISSING.has(d)).map(d => imgV(encodeURI(`cards/${d}/${cardImgBase(c)}.webp`)));
// Absätze wie auf der gedruckten Karte: der Regeltext des Spiels steht in einer Zeile, die Stellen kommen aus cardforge_breaks.js (bin/cardbreaks.js)
function cfParas(cd) {
    const txt = cd.text || '', m = new RegExp('(?:^|;)' + cd.id + ':([^;]+)').exec(CF_BREAKS); if (!m) return txt;
    const W = [...txt.matchAll(/[\p{L}\p{N}'’]+/gu)].map(x => [x.index, x.index + x[0].length]); let out = '', at = 0;
    for (const n of m[1].split(',').map(Number).sort((a, b) => Math.abs(a) - Math.abs(b))) {
        const j = Math.abs(n); if (!W[j]) continue;
        const a = W[j - 1][1], gap = txt.slice(a, W[j][0]), k = gap.search(/\s\S*$/); if (k < 0) continue;
        out += txt.slice(at, a) + (n < 0 ? gap.slice(0, k).replace(/\.$/, '') : gap.slice(0, k)).trimEnd() + '\n'; at = a + k + 1;
    }
    return out + txt.slice(at);
}
// Deutscher Text mit weniger Absätzen als die gedruckte Karte: gleiche Stellen nehmen, wenn beide Fassungen gleich viele Sätze haben
function cfParasDe(body, en) {
    const cut = (t, more) => [...new Set([...t.matchAll(/[.)“”"][*_]*\s+(?=[*_]*[\p{Lu}\d[({„“"])|\s*\n\s*/gu), ...more].map(m => m.index + m[0].length))].sort((a, b) => a - b);
    const D = cut(body, [...body.matchAll(/^\*\*[^*:]+\*\*(?:, \*\*[^*:]+\*\*)*(?: _\([^()]*\)_)? (?=[*_]*[\p{Lu}[({])/gu), ...body.matchAll(/ (?=\*\*(?:Andauernd|Belohnung|Deckbau):)/g)]), E = cut(en, []);
    if (D.length !== E.length || body.split('\n').length >= en.split('\n').length) return body;
    for (let i = D.length - 1; i >= 0; i--) if (/\n\s*$/.test(en.slice(0, E[i]))) body = body.slice(0, D[i]).trimEnd() + '\n' + body.slice(D[i]);
    return body;
}
// ---------------------------------------------------------------- Im Spiel benutzen: Kopie einer Originalkarte mit anderen Kosten, Werten, Schlüsselwörtern
const CF_SLOT = { cost: 'cost', atk: 'atk', hp: 'hp', def: 'armor', strike: 'strike' };                 // Eigenschaft im Spiel → Feld der Schmiede
const CF_FIXED = { name: () => tr('Name'), type: () => tr('Kartentyp'), sub: () => tr('Typzeile'), tag: () => tr('Typzeile'), word: () => tr('Typzeile'), frame: () => tr('Rahmen'), atkType: () => tr('Schadensart'), instant: () => tr('Sofort (Instant)'), basic: () => 'Basic', side: () => tr('Banner'), classes: () => tr('Klasse') };
const cfPlain = t => t.replace(/[*_]/g, '').replace(/\s+/g, ' ').trim();                             // fett, kursiv und Absätze ändern die Karte im Spiel nicht
const cfKwOf = b => Object.fromEntries(Object.entries(CU.props(b)).filter(([k]) => !CF_SLOT[k]));
const cfPlayTpl = c => JSON.parse(JSON.stringify(Object.fromEntries([...Object.keys(CF_FIXED), ...Object.values(CF_SLOT), 'text', 'lang'].map(k => [k, c[k]]))));
const cfPlayBase = c => c.tpl && c.kw && typeof c.tpl.text === 'string' && CU.can(CARDS[c.base]) ? CARDS[c.base] : null;
const cfPlayText = (c, b, p) => CU.text(b, p, c.tpl.text, c.tpl.lang === 'de', '\n');
// Gemalte Spielkarte: Eigenschaften p auf eine frisch übernommene Vorlage anwenden
function cfPlayApply(c, b, p) { for (const k in CF_SLOT) if (p[k] !== undefined && p[k] !== CU.props(b)[k]) c[CF_SLOT[k]] = String(p[k]); c.text = cfPlayText(c, b, p); }
// Was wäre die Karte im Spiel? { id } oder { why: Grund, warum es nicht geht }
function cfPlayState(c) {
    const b = cfPlayBase(c); if (!b) return { none: true };
    const bad = Object.keys(CF_FIXED).filter(k => JSON.stringify(c[k] || '') !== JSON.stringify(c.tpl[k] || '')).map(k => CF_FIXED[k]());
    const ch = { ...c.kw }, own = CU.props(b);
    for (const k in CF_SLOT) { const f = CF_SLOT[k]; if (c[f] === c.tpl[f]) continue; if (own[k] === undefined || !/^\d{1,2}$/.test(c[f]) || (k === 'cost' && +c[f] > CU.LIMIT.cost) || (k === 'hp' && +c[f] < 1)) bad.push({ cost: tr('Kosten'), atk: tr('Angriff'), hp: tr('Leben'), def: tr('Rüstung'), strike: tr('Schlagkosten') }[k]); else ch[k] = +c[f]; }
    if (cfPlain(c.text) !== cfPlain(cfPlayText(c, b, { ...own, ...c.kw }))) bad.push(tr('Kartentext'));
    if (bad.length === 1 && CF.guess && CF.guess.text === c.text) return { why: tr`Meintest du „${cfPlain(cfbText({ ...c, ...CF.guess }))}“?`, free: true, guess: true };
    if (bad.length) return { why: tr`Nicht spielbar, weil geändert: ${[...new Set(bad)].join(', ')}. Im Spiel gehen andere Kosten, Werte und Schlüsselwörter. „Zurücksetzen“ holt das Original zurück.`, reset: true };
    const id = CU.encode(b.id, ch); return id === b.id ? { same: true } : { id };
}
// Knöpfe der Schlüsselwörter; ro: fest im Text stehende, die sich nicht wegnehmen lassen
function cfKwHtml(kw, lang, ro) {
    const N = lang === 'de' ? CU.DE : CU.EN, dis = k => ro.includes(k) ? ` disabled title="${tr('Steht mitten im Kartentext und bleibt deshalb.')}"` : '';
    return `<div class="cf-kws">${CU.KW.map(k => `<button class="cf-tog${kw[k] ? ' on' : ''}" data-a="kw" data-v="${k}"${dis(k)}>${N[k]}</button>`).join('')}${cfPlayBase(CF.c) ? '' : ['smash', 'sentinel', 'conspicuous'].map(k => `<button class="cf-tog${kw[k] ? ' on' : ''}" data-a="kw" data-v="${k}">${CB.KW2[k][lang === 'de' ? 1 : 0]}</button>`).join('')}</div><div class="cf-vals">${CU.NUM.map(k => `<div class="cf-step"><span>${N[k]}</span><div><button data-a="kwn" data-v="${k}" data-d="-1" aria-label="−"${dis(k)}>−</button><b>${kw[k] || '–'}</b><button data-a="kwn" data-v="${k}" data-d="1" aria-label="+"${dis(k)}>+</button></div></div>`).join('')}</div>`;
}
function cfPlaySync() {
    const c = CF.c, box = cfQ('.cf-play'), b = cfPlayBase(c), s = b ? cfPlayState(c) : cfbState(c); if (CF.testing) return;
    let h = `<h2>${b ? tr('Im Spiel benutzen') : tr('Baukasten')}</h2>`; if (b) { if (b.type === 'Ally') h += cfKwHtml(c.kw, c.lang, CU.locked(b)); } else h += cfbHtml(c);
    const inGame = s.id && CU.list().includes(s.id);
    if (!s.off) h += `<p class="${s.live ? 'ok' : s.why ? 'no' : inGame ? 'ok' : ''}">${s.why ? esc(s.why) : s.same ? tr('Noch wie das Original. Ändere Kosten, Werte oder Schlüsselwörter – das Original bleibt dabei unberührt.') : inGame ? '✓ ' + (b ? tr('Im Spiel. Du findest sie im Deck-Builder neben dem Original.') : c.type === 'hero' ? tr('Im Spiel. Du findest ihn im Deck-Builder bei der Heldenwahl.') : tr('Im Spiel. Du findest sie im Deck-Builder unter „Angepasste Karten“.')) : b ? esc(cuDiffText(s.id)) : tr('Fertig zum Spielen.')}</p>`;
    h += `<div class="cf-playbtns">${s.free ? `<button class="cf-b" data-a="btext">${s.guess ? tr('Ja, übernehmen') : tr('Text aus den Bausteinen schreiben')}</button>` : inGame ? `<button class="cf-b" data-a="unplay">${tr('Aus dem Spiel nehmen')}</button>` : s.id ? `<button class="cf-go" data-a="play">${c.play ? tr('Änderung übernehmen') : tr('Ins Spiel übernehmen')}</button>` : ''}${b && !inGame ? `<button class="cf-b" data-a="detach" title="${tr('Name, Bild und Werte bleiben. Mit einem neuen Namen wird daraus eine ganz neue Karte.')}">${cfbParse(c) || cfbParse(c, c.tpl.text) ? tr('Effekte bearbeiten') : tr('Effekte neu bauen')}</button>` : ''}</div>`;
    const foc = document.activeElement, key = foc && box.contains(foc) && foc.dataset.bl !== undefined ? `[data-bl="${foc.dataset.bl}"][data-bk="${foc.dataset.bk}"]` : ''; box.innerHTML = h; if (key) { const f = box.querySelector(key); if (f) f.focus(); }
    const warn = cfQ('.cf-warn'); warn.hidden = !(cfWorth(c) && (s.off || s.free)); warn.title = s.why || '';
}
// Schlüsselwort umschalten: der Text folgt, solange er nicht von Hand geändert wurde
function cfPlayKw(k, v) {
    if (!cfPlayBase(CF.c)) { cfbSet((L, n) => { n.kw = { ...(n.kw || {}), [k]: v }; }); return; }
    const c = CF.c, b = cfPlayBase(c), own = CU.props(b), kw = { ...c.kw, [k]: v }, free = cfPlain(c.text) === cfPlain(cfPlayText(c, b, { ...own, ...c.kw }));
    cfSet({ kw, ...(free ? { text: cfPlayText(c, b, { ...own, ...kw }) } : {}) });
}
// Übernehmen: erst ein paar schnelle Partien im Hintergrund (cuTest), dann steht die Karte im Deck-Builder
async function cfPlayAdd() {
    const c = CF.c, s = cfPlayBase(c) ? cfPlayState(c) : cfbState(c); if (!s.id || CF.testing || !CU.make(s.id)) return;
    const b = cfQ('[data-a=play]'), say = n => { b.textContent = tr`Kurztest … ${n}/6`; }; b.disabled = true; b.classList.add('busy'); say(0); CF.testing = true;
    let r; try { r = await cuTest(s.id, say); } catch (e) { r = { ok: null }; } CF.testing = false;
    if (r.ok === false) { cfPlaySync(); showToast(tr`Nicht übernommen – der Kurztest ist fehlgeschlagen: ${r.err}`, true, 6000); return; }
    const n = c.play && c.play !== s.id ? cuSwapDecks(c.play, s.id) : 0;
    CU.add(s.id, c.play); c.play = s.id; cfSave(); cuPaint(s.id); cfPlaySync(); if (n) { showToast(tr`Änderung übernommen, auch in ${n} Deck(s).`, false, 3600); return; }
    showToast(r.ok ? tr`„${CARDS[s.id].name}“ ist im Spiel – ${r.n} Testpartien ohne Fehler.` : tr`„${CARDS[s.id].name}“ ist im Spiel (der Kurztest war hier nicht möglich).`, false, 4200);
}
// Karte des Spiels übernehmen: Werte, Texte und das Artwork aus dem Kartenbild
async function cfTemplate(cd, lang = cfLang()) {
    if (lang === 'de' && !CLANG.ready) await cardLangLoad().catch(e => console.warn('Deutsche Kartentexte', e));
    const c = await cfCardOf(cd, lang); c.from = cd.id; CFD.fix(c); if (CU.can(cd)) { c.base = cd.id; c.kw = cfKwOf(cd); c.tpl = cfPlayTpl(c); }
    c.orig = { ...cfPlayTpl(c), style: c.style, textB: c.textB }; return c;
}
// Ganze Karte umstellen: Alles, was noch wie in der Vorlage steht (englisch oder deutsch), kommt aus der anderen Fassung; selbst Geschriebenes bleibt
async function cfLangTo(v, quiet) {
    if (CF.edit) cfEditEnd(); const c = CF.c, cd = CARDS[c.from || c.base]; if (!cd) { cfSet({ lang: v }); return; }
    const E = await cfTemplate(cd, 'en'), D = await cfTemplate(cd, 'de'); if (CF.c !== c) return;
    const T = v === 'de' ? D : E, b = cfPlayBase(c), p = b && { ...CU.props(b), ...c.kw }, patch = { lang: v };
    if (v === 'de' && D.lang !== 'de') { patch.lang = 'en'; if (!quiet) showToast(tr('Von dieser Karte gibt es keine deutsche Fassung.'), true, 3600); }
    for (const f of ['name', 'sub', 'sub2', 'tag', 'tag2', 'word', 'textB']) if (c[f] === E[f] || c[f] === D[f]) patch[f] = T[f];
    if (b) { if ([E, D].some(x => cfPlain(c.text) === cfPlain(cfPlayText(x, b, p)))) patch.text = cfPlayText(T, b, p); patch.tpl = T.tpl; }
    else if (!cfbSynced(c) || !c.text.trim()) { if (c.text && (c.text === E.text || c.text === D.text)) patch.text = T.text; if (c.tpl) patch.tpl = T.tpl; }
    patch.orig = T.orig; cfSet(patch);
}
async function cfFromCard(cd) { const c = await cfTemplate(cd); cfOverClose(); cfSave(); cfUse(c); }
// Alles auf Anfang: Karten aus einer Vorlage wieder wie die Vorlage, sonst eine leere Karte dieses Typs. Lässt sich rückgängig machen
async function cfReset() {
    if (CF.edit) cfEditEnd(); cfMark(); const c = CF.c, cd = CARDS[c.from || c.base];
    const n = cd ? await cfTemplate(cd) : { ...cfBlank(), style: c.style, type: c.type, ...CF_START[c.type], rail: -1 }; if (CF.c !== c) return;
    n.id = c.id; if (c.play) n.play = c.play; CF.c = CFD.fix(n); cfPopClose(); cfSync(); cfChanged(); showToast(cd ? tr('Zurück zur Vorlage') : tr('Leere Karte'), false, 1800);
}
async function cfCardOf(cd, lang = typeof CLANG !== 'undefined' && CLANG.on ? 'de' : 'en') {
    const S = cd.set || 1, cz = clNeu(S), t = { Hero: 'hero', 'Master Hero': 'master', Ally: 'ally', Ability: 'ability', Quest: 'quest', Location: 'location' }[cd.type] || 'equip', tl = cd.typeLine || '', txt = cfParas(cd);
    const de = lang === 'de' && typeof CLANG !== 'undefined' && CLANG.ready ? clText(clKey(cd)) : null;
    const f0 = { Alliance: 'a', Horde: 'h' }[cd.faction] || 'n', both = cd.type === 'Ally' && cd.allowedFactions && cd.allowedFactions.length === 2;
    let frame = both ? 'b' : f0;
    if (cd.faction === 'Monster' || /\bMonster\b/.test(tl)) frame = 'm';
    if (/Scourge (Ally|Hero)/.test(tl) || (!cz && S === 14 && /Scourge Hero Required/.test(txt) && t === 'ally')) frame = 's';
    if (!cz) {
        const r = /(Aldor|Scryer) Reputation/.exec(txt); if (r && ['ally', 'quest'].includes(t)) frame = r[1] === 'Aldor' ? 'd' : 'y'; else if (t === 'quest') frame = '';
        if (/^Gladiator /.test(cd.name) && t === 'ally') frame = 'r' + f0;
        if (t === 'hero') { if (/Traitor/.test(tl) && f0 !== 'n') frame = 't' + f0; else if (f0 === 'n') frame = /Argent/.test(txt) ? 'n' : S === 8 ? 'm' : S === 14 ? 's' : 'n'; }
    }
    // Typzeile zerlegen: „Hero—Dwarf Priest (Holy), Enchanting/Tailoring, 26 Health“
    const parts = tl.split(', ').filter(p => !/Health|\bATK\b|\bDEF\b|Strike$|^\d|\[/.test(p)); let sub = (parts[0] || '').replace(/^(?:(?:Instant|Basic|Monster|Scourge|Arena|Token) )*(?:Master Hero|Hero|Ability Ally|Equipment Ally|Ally|Ability|Equipment|Quest|Location)(?: Set)?—?/, '').replace(/—/g, ' — '), sub2 = '', tag = parts.slice(1).join(', '), tag2 = '';
    if (!cz) sub = sub.replace(/\b[12]H Weapon/, m => m[0] === '2' ? 'Two-Handed Weapon' : 'Weapon');
    if (t === 'hero') { const m = /^(.*?) \((.+)\)$/.exec(sub); if (m) { sub = m[1]; sub2 = m[2]; } [tag, tag2 = ''] = tag.split('/'); }
    if (de) { const y = clType(cd); if (t === 'hero') { sub = y.type.replace(/^\S+ — /, ''); sub2 = y.type2 || sub2; tag = y.typeR || ''; tag2 = y.type2R || ''; } else { sub = y.type.includes(' — ') || t === 'equip' ? y.type.replace(t === 'equip' && !cz ? /^$/ : /^[^—]+ — /, '') : ''; tag = y.typeR || ''; } }
    const clean = s => s.replace(/\s*>>>\s*/g, ' [->] ').replace(/\{(act|->|\d+|X)\}/g, '[$1]').replace(/\[Activate\]/g, '[act]').replace(/(^|[\s,“"(/])\((\d+|X)\)/g, '$1[$2]')
        .replace(/ (Ongoing:|Reward:|Deckbuilding:)/g, '\n$1').replace(/^((?:[\w' ]+ (?:or [\w' ]+ )?(?:Hero Required|Reputation)))\.?\s+(?=\S)/, '$1\n').replace(/[ \t]*\n\s*/g, '\n').trim();
    let front = de ? de.body : txt, rear = ''; const m = /^\[Front\]:?\s*([\s\S]*?)\s*\[Back\]:?\s*([\s\S]*)$/.exec(txt); if (m) { front = de ? de.body : m[1]; rear = m[2]; }
    if (de) front = cfParasDe(front, m ? m[1] : txt);
    // Kapazität des Ortes, besonderes Typwort (z. B. „Monster Master Hero“)
    let cap = ''; if (t === 'location') sub = sub.replace(/\s*\((\d+)\)$/, (m, n) => { cap = n; return ''; });
    const head = (/^[^—,]+/.exec(tl) || [''])[0].replace(/^(Instant|Basic) /, ''), auto = CFD.typeWord({ style: cz ? 'cz' : 'ud', type: t, frame, lang: 'en', sub }), word = !de && head && auto && head !== auto && !(t === 'equip' && !cz) ? head : '';
    const all = Object.values(CARDS).filter(x => (x.set || 1) === S && !x.isToken), max = Math.max(...all.map(x => x.set ? +x.num || 0 : x.id));
    const eq = t === 'equip', c = { ...cfBlank(), style: cz ? 'cz' : 'ud', type: t, frame, name: (de && de.name) || cd.name, lang: de ? 'de' : 'en', cost: ['hero', 'quest', 'location'].includes(t) ? '' : String(cd.cost === undefined ? '' : cd.cost),
        atk: cd.type === 'Weapon' || (cd.atkType && t !== 'quest') ? String(cd.atk || 0) : '', atkType: cd.atkType && CFD.DAMAGE.includes(cd.atkType) ? cd.atkType : cd.type === 'Weapon' && /Ranged/.test(tl) ? 'Ranged' : 'Melee', hp: cd.hp || cd.totemHp ? String(cd.hp || cd.totemHp) : '',
        armor: cd.type === 'Armor' ? String(cd.def || 0) : '', strike: cd.type === 'Weapon' ? String(cd.strike || 0) : '', classes: eq ? (cd.allowedClasses && cd.allowedClasses.length ? [...cd.allowedClasses] : [...CFD.CLASSES]) : t === 'hero' ? (cd.class ? [cd.class] : []) : t === 'ally' ? (cd.isPet ? [...(cd.allowedClasses || [])] : []) : t === 'location' || t === 'master' ? [] : [...(cd.allowedClasses || [])],
        side: ['ability', 'quest', 'equip', 'location'].includes(t) && ({ Alliance: 'a', Horde: 'h' }[(cd.allowedFactions || []).length === 1 ? cd.allowedFactions[0] : cd.faction]) || '', sub, sub2, tag, tag2, text: clean(front), textB: clean(rear), instant: /^Instant/.test(tl), basic: /^Basic/.test(tl), word, cap, max: max > 1 ? String(max) : '', block: cz ? String({ 30: 5, 55: 5, 56: 5, 57: 6, 58: 6, 59: 6, 60: 7, 61: 7, 94: 7 }[S] || 5) : '',
        rarity: CFD.RARITY.includes(cd.rarity) ? cd.rarity : 'Uncommon', set: SET_IMG[S][1].replace(/ TREASURE$/, ''), num: String(cd.set ? cd.num : cd.id), rail: cz ? 10 : S >= 11 && ![15, 16, 18].includes(S) ? 10 : 9 };
    c.classes = c.classes.filter(n => CFD.CLASSES_NEW.includes(n)); if (c.classes.includes('Death Knight') && eq && !cz) c.rail = 10;
    for (const src of cfSrcs(cd, [' big', '', ' scans', ' small', ' scans small'])) if (await cfLoadImg(src)) { c.art = { src, crop: [.0447, .0868, .9106, .5555], x: 0, y: 0, z: 1 }; break; }
    // Ganzseitiges Bild für Extended Art bzw. Rückseite: aus der EA-Fassung oder der gedruckten Rückseite, ohne deren Schrift; sonst ein engerer Ausschnitt ohne Goldleisten
    if (c.art) {
        const suf = t === 'hero' ? ' (Back)' : ' (EA)', crop = t === 'hero' ? [.05, .04, .9, rear ? .7 : .8] : [.05, .04, .9, t === 'ability' || eq ? .62 : .67]; c.art.full = { src: c.art.src, crop: [.06, .125, .88, .49], x: 0, y: 0, z: 1 };
        if (t === 'hero' || CFD.EA[c.style].includes(t)) for (const s0 of cfSrcs(cd, [' big', '', ' scans'])) { const src = s0.replace(/\.webp/, encodeURI(suf) + '.webp'); if (await cfLoadImg(src)) { c.art.full = { src, crop, x: 0, y: -1, z: 1 }; break; } }
    }
    if (t !== 'master') c.mark = { ONYXIA: 'ony', 'MOLTEN CORE': 'mc', MAGTHERIDON: 'mag', NAXXRAMAS: 'naxx' }[c.set] || '';      // Raid-Beute: Wasserzeichen wie gedruckt
    c.tpl = { text: c.text, lang: c.lang };
    return c;
}

// ---------------------------------------------------------------- Ausgabe
const cfFileName = c => (c.name || tr('Karte')).replace(/[\\/:*?"<>|]/g, '').trim() || 'card';
function cfDownload(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }
// Karte in Druckgröße (1500 × 2100 = 63 × 88 mm bei 600 dpi)
async function cfBlob(c) {
    const cv = document.createElement('canvas'); await CFD.draw(cv, cfView(c), { px: 1500, art: await cfArt(cfArtOf(c)) });
    return new Promise((res, rej) => { try { cv.toBlob(b => b ? res(b) : rej(new Error('leer')), 'image/png'); } catch (e) { rej(e); } });
}
const cfBlocked = () => showToast(tr('Dafür muss das Spiel über eine Adresse laufen (nicht als Datei geöffnet).'), true, 4200);
async function cfPng(both) {
    const c = CF.c, go = cfQ('.cf-go'); go.classList.add('busy');
    try { for (const v of both ? ['', 'back'] : [c.view]) cfDownload(await cfBlob({ ...c, view: v }), cfFileName(c) + (v === 'back' ? ' ' + tr('(Rückseite)') : v === 'ea' ? ' (EA)' : '') + '.png'); showToast(tr('Bild gespeichert'), false); cfSave(); } catch (e) { console.warn(e); cfBlocked(); }
    go.classList.remove('busy');
}
async function cfCopy() {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': cfBlob(CF.c) })]); showToast(tr('Bild kopiert'), false); } catch (e) { console.warn(e); showToast(tr('Kopieren geht in diesem Browser nicht – speichere das Bild stattdessen.'), true, 3600); }
}
// Weitergeben: eine Datei mit allem, auch dem eigenen Artwork
async function cfExport() {
    const c = await cfPack(CF.c);
    cfDownload(new Blob([JSON.stringify({ wowtcgCard: 1, card: c })], { type: 'application/json' }), cfFileName(c) + '.json'); showToast(tr('Datei gespeichert – andere öffnen sie mit „Datei öffnen“.'), false, 3600);
}
// Karte aus einer Datei: nur bekannte Felder mit dem richtigen Typ übernehmen, bekommt eine neue Kennung
async function cfReadCard(src) {
    if (!src || typeof src !== 'object') throw new Error('Format');
    const b = cfBlank(), c = { ...b };
    for (const k in b) if (k !== 'id' && k !== 'art' && typeof src[k] === typeof b[k]) c[k] = typeof src[k] === 'string' ? src[k].slice(0, 4000) : src[k];
    if (!CFD.FRAMES[c.style]) c.style = 'ud'; if (!CFD.TYPES.includes(c.type)) c.type = 'ally'; if (!['', 'ea', 'back'].includes(c.view)) c.view = ''; if (!CFD.RARITY.includes(c.rarity)) c.rarity = 'Common'; if (!CFD.DAMAGE.includes(c.atkType)) c.atkType = 'Melee';
    c.classes = (Array.isArray(src.classes) ? src.classes : []).filter(n => CFD.CLASSES_NEW.includes(n));
    const num = (v, lo, hi, f) => typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : f;
    const art = async (a, n) => {
        if (!a || typeof a !== 'object') return null; const p = { x: num(a.x, -1, 1, 0), y: num(a.y, -1, 1, 0), z: num(a.z, 1, 4, 1), ...CB.artFx(a) };
        if (typeof a.data === 'string' && /^data:image\/(webp|png|jpeg);base64,/.test(a.data)) { const id = 'a' + b.id + n, blob = await (await fetch(a.data)).blob(); await cfTx('art', 'readwrite', s => s.put(blob, id)); return { id, ...p }; }
        if (typeof a.src === 'string' && /^cards\/[^:\\]+\.webp(\?v=\d+)?$/.test(a.src) && !a.src.includes('..')) return { src: a.src, ...(Array.isArray(a.crop) && a.crop.length === 4 && a.crop.every(v => num(v, 0, 1, -1) === v) ? { crop: a.crop } : {}), ...p };
        return null;
    };
    // Spielbares mitnehmen: Baustein-Zeilen bzw. das Original, von dem die Kopie stammt
    if (src.kw && typeof src.kw === 'object') { c.kw = {}; for (const k of CU.KW) if (src.kw[k]) c.kw[k] = true; for (const k of CU.NUM) c.kw[k] = Math.max(0, Math.min(CU.LIMIT[k], Math.round(+src.kw[k]) || 0)); }
    if (CU.can(CARDS[src.base]) && c.kw) { const t = await cfTemplate(CARDS[src.base], c.lang); c.base = c.from = t.base; c.tpl = t.tpl; } else if (Array.isArray(src.blocks)) c.blocks = src.blocks.slice(0, CB.MAX_LINES).map(l => CB.cleanLine(l, cfbType(c))).filter(Boolean);
    c.art = await art(src.art, ''); const full = c.art && await art(src.art.full, 'f'); if (full) c.art.full = full;
    return c;
}
// Einzelne Karte öffnen oder eine ganze Sicherung (cpBackup) einlesen
async function cfImport(file) {
    if (!file) return;
    try {
        const d = JSON.parse(await file.text());
        if (d && d.wowtcgCards && Array.isArray(d.cards)) { cfOver('mine'); await cpRestore(d.cards); if (CF.mode === 'mine') cfList(); return; }
        const c = await cfReadCard(d && d.wowtcgCard && d.card);
        cfOverClose(); await cfSave(); await cfUse(c); cfSave(); showToast(tr('Karte geöffnet'), false);
    } catch (e) { console.warn(e); showToast(tr('Das ist keine Karten-Datei.')); }
}

// ---------------------------------------------------------------- Öffnen und schließen
function cfCss() {
    if (CF.css) return CF.css;
    const ver = ((document.querySelector('script[src*="main.js"]') || {}).src || '').replace(/^[^?]*/, '');
    return CF.css = new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/cardforge.css' + ver; l.onload = l.onerror = () => res(); document.head.appendChild(l); });
}
async function openForge() {
    await Promise.all([cfCss(), CFD.preload()]);
    const el = cfBuild(); el.hidden = false; void el.offsetWidth; el.classList.add('in');
    setTimeout(() => { const T = CF.c && cfbType(CF.c), de = cfLang() === 'de'; if (T) cfbVoc(T, de); }, 900);      // Verzeichnis für das Erkennen der Effekte vorbereiten
    if (!CF.c) {
        let id = ''; try { id = localStorage.getItem(FORGE_DRAFT) || ''; } catch (e) {}
        const last = id && await cfTx('cards', 'readonly', s => s.get(id)).catch(() => null);
        await cfUse(last || cfBlank());
        if (last && last.tpl && last.tpl.lang && last.tpl.lang !== last.lang) cfLangTo(last.lang, true);      // früher gespeichert: nur die Typzeile war umgestellt
    } else cfPaint();
}
function cfClose() { if (CF.edit) cfEditEnd(); cfMark(); cfSave().then(cuFreeLoad).catch(() => {}); cfPopClose(); cfOverClose(); const el = CF.el; el.classList.remove('in'); setTimeout(() => { if (!el.classList.contains('in')) el.hidden = true; }, 260); }
const forgeOpen = () => !!(CF.el && !CF.el.hidden);
