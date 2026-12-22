// ============================================================================
// KARTENSPRACHE – übersetzte Karten ohne neue Kartenbilder: über den englischen Scan kommt ein Leerrahmen (cardtext/plates,
// Rahmen ohne Text, bin/cardplates.js; je Kartentyp einer für alle Karten) und darüber der übersetzte Text als SVG (cardtext.js).
// Texte: cardlang_de.js (Heroes of Azeroth) und je weiterem Set cardlang_de_<Set>.js (eingetragen mit bin/cardlangadd.js). Nur Scans werden übersetzt (Nutzer 22.12.2026: auf Extended Art steht der Name im
// Artwork): Ist Deutsch gewählt, zeigen übersetzte Karten immer den Scan (cardLangScan, main.js), alle anderen bleiben, wie sie sind.
// Schriften wie gedruckt: Belwe Bold (Namen, Typzeile) und Trade Gothic Condensed (Kartentext), aus dem WoWTCGMaker (cardtext/fonts).
// ============================================================================
const CARD_LANG_KEY = 'wow_tcg_card_lang';
const CLANG = { ready: false, on: false, cache: new Map(), txt: null };
const cardLang = () => { try { return localStorage.getItem(CARD_LANG_KEY) === 'de' ? 'de' : 'en'; } catch (e) { return 'en'; } };
const CL_FONTS = { name: 'CT Name', text: 'CT Text', bold: 'CT Bold', italic: 'CT Italic', flavor: 'CT Italic' };
const CL_FILES = [['CT Name', 'belwe-bold'], ['CT Text', 'tradegothic-18'], ['CT Bold', 'tradegothic-20'], ['CT Italic', 'tradegothic-oblique']];

// Maße im 716 × 1000er Kartenbild, an den Scans gemessen
const CL_LAYOUT = (() => {
    const lay = (plate, name, body, o = {}) => ({ w: 716, h: 1000, plate, name: { y: 69, size: 33.9, max: 420, ...name }, type: { x: 88, y: 661, r: 628, size: 23.9 },
        body: { x: 46, r: 677, top: 696, bottom: 912, mid: 778, size: 36, min: 14, lh: 1.12, gap: .28, align: 'left', ...body }, ...o });
    const L = {}, stat = { bottom: 850, mid: 772 }, hero = { x: 73, r: 641, size: 18.6 };
    for (const f of 'ah') L['hero-' + f] = lay('hero-' + f, { x: 158, y: 71, max: 385 }, { top: 710, bottom: 852, mid: 782 }, { type: { ...hero, y: 655.5 }, type2: { ...hero, y: 683.5 } });
    for (const f of 'nm') L['hero-' + f] = lay('hero-' + f, { x: 158, y: 71, max: 385 }, { top: 710, bottom: 852, mid: 782 }, { type: { ...hero, y: 655.5 }, type2: { ...hero, y: 683.5 } });
    for (const f of 'ahnpmq') L['ally-' + f] = lay('ally-' + f, { x: 194, max: 400 }, stat);
    for (const k of ['weapon', 'armor']) L[k] = lay(k, { x: 179, y: 68, max: 485 }, stat);
    L.item = lay('item', { x: 179, y: 68, max: 485 }, {});
    L.ability = lay('ability', { x: 182 }, {}); L['ability-t'] = lay('ability-t', { x: 182 }, stat); L.quest = lay('quest', { x: 148, y: 70, max: 455 }, {});
    L.location = lay('location', { x: 148, y: 70, max: 455 }, {});
    // Rahmen ab worldbreaker („n-“), „-i“ = mit gedrucktem Band „Instant“/„Basic“ links in der Typzeile
    for (const k of Object.keys(L)) {
        const o = L[k], h = k.startsWith('hero'), t = { x: 88, y: 663, r: 622, size: 23.9 };
        L['n-' + k] = { ...o, plate: 'n-' + k, type: t, type2: null, body: h ? { ...o.body, top: 700, mid: 776 } : o.body };
        if (k === 'ability') L['n-' + k + '-i'] = { ...L['n-' + k], plate: 'n-' + k + '-i', type: { ...t, x: 139 } };
    }
    return L;
})();
// Rahmen ab worldbreaker (wie NEU in bin/cardplates.js)
const clNeu = s => s >= 30 && s !== 33 && ![34, 36, 37, 38, 39, 41, 43, 101].includes(s);

function clFamily(c) {
    const f = c.isPet ? 'p' : { Alliance: 'a', Horde: 'h' }[c.faction] || 'n', t = c.type;
    const s = c.set || 1, m = ((CARD_LANG.farbe || {})[s] || {})[c.num], g = m ? (f === 'p' && t === 'Ally' ? 'q' : 'm') : f;
    const k = t === 'Hero' ? 'hero-' + (g === 'p' ? 'n' : g) : t === 'Ally' ? 'ally-' + g : t === 'Ability' ? (c.totem ? 'ability-t' : 'ability') : t.toLowerCase();
    if (m === 'x' || k === 'hero-n') return null;                                           // Sonderrahmen und alte neutrale Helden (zu wenige Karten für einen Leerrahmen)
    return CL_LAYOUT[clNeu(s) ? 'n-' + k + (/^(Instant|Basic)/.test(c.typeLine || '') ? '-i' : '') : k] || null;
}
// Typzeile aus den Kartendaten übersetzen, z. B. "Equipment—1H Weapon—Mace, Melee (1), 2 ATK, 3 Strike"
function clType(c) {
    const D = CARD_LANG.de.typ, re = CLANG.re || (CLANG.re = new RegExp('\\b(' + Object.keys(D).sort((a, b) => b.length - a.length).join('|') + ')\\b', 'g'));
    const de = s => s.replace(re, m => D[m]), parts = (c.typeLine || c.type).split(', '), r = {};
    const neu = clNeu(c.set || 1);
    let left = neu ? parts[0].replace(/^(Instant|Basic) /, '').replace('1H Weapon', 'One-Handed Weapon') : parts[0].replace(/\b1H /, '').replace(/^Equipment—/, '');
    left = left.replace('2H Weapon', 'Two-Handed Weapon');               // wie auf den Scans: „Waffe — Streitkolben“
    const tal = /^(Hero.*?) \((.+)\)$/.exec(left); if (tal) left = tal[1];
    // ab worldbreaker mit Komma zwischen Volk und Klasse („Worgen, Druide“)
    if (neu) left = left.replace(re, m => m + '\u0001').replace(/\u0001 (?!Lord|King|Aspect|Consort|Chieftain|Captain|Guardian|Demigod)/g, ', ').replace(/\u0001/g, '');
    r.type = de(left).replace(/—/g, ' — ');
    if (c.type === 'Hero') { const [p1, p2] = (/Health|\[Front\]/.test(parts[1] || '') ? '' : parts[1] || '').split('/'); r.typeR = de(p1 || ''); r.type2 = tal ? de(tal[2]) : ''; r.type2R = de(p2 || ''); }
    else r.typeR = parts.slice(1).filter(p => !/Health|\bATK\b|\bDEF\b|Strike|\[/.test(p)).map(de).join(', ').replace('Schmuck (', neu ? 'Schmuckstück (' : 'Schmuck (');
    return r;
}
// Karten laufen hier unter „Set:Nummer“
// (mehrere Karten mit derselben Nummer, z. B. holiday: die zweite heißt „44:1b“, die dritte „44:1c“, Reihenfolge wie in CARDS)
const clKey0 = c => (c.set || 1) + ':' + (c.set ? c.num : c.imgId || c.upgradedFrom || c.id);
const clKey = c => { clText(''); return CLANG.kid[c.id] || clKey0(c); };
// Name und Text einer Karte: { name, body } oder null. Bei umdrehbaren Helden nur der Text der Vorderseite, wie gedruckt (die Rückseite bleibt englisch)
function clText(key) {
    if (!CLANG.txt) {
        const T = CLANG.txt = {}; CLANG.card = {}; CLANG.dir = {}; CLANG.kid = {}; CLANG.file = {};
        for (const [set, txt] of Object.entries({ 1: CARD_LANG.de.txt, ...CARD_LANG.de.sets })) {
            CLANG.dir[SET_IMG[set][0]] = set;
            for (const l of txt.trim().split('\n')) { const [id, name, body] = l.split('|'); T[set + ':' + id] = { name, body }; }
        }
        for (const id in CARDS) { const c = CARDS[id]; if (c.isToken) continue; let k = clKey0(c); if (!T[k]) continue;
            if (T[k + 'b']) {
                for (const x of ['', 'b', 'c']) if (!CLANG.card[k + x] || CLANG.card[k + x].name === c.name) { k += x; break; }
                CLANG.kid[id] = k; CLANG.file[clKey0(c) + ' ' + imgFileName(c.name)] = k;
            }
            if (T[k] && !CLANG.card[k]) CLANG.card[k] = c;
        }
    }
    const t = CLANG.txt[key]; if (!t) return null;
    return { name: t.name, body: t.body.replace(/^\[Vorderseite\]:\s*(.*?)¶?\s*\[Rückseite\].*$/, '$1').replace(/¶/g, '\n').replace(/\*/g, '**').replace(/\{a\}/g, '{act}').replace(/>>/g, '{->}').replace(/\((\d+|X)\)/g, '{$1}') };
}
// Fertige Ebene einer Karte (einmal gesetzt, dann aus dem Speicher)
function clBuild(key) {
    if (CLANG.cache.has(key)) return CLANG.cache.get(key);
    const t = clText(key), c = t && CLANG.card[key], L = c && clFamily(c); let out = null;
    if (L) {
        const r = CardText.svg(L, { name: t.name || c.name, ...clType(c), body: t.body }, { fonts: CL_FONTS }), [set, num] = key.split(':'), tone = (set === '1' ? CARD_LANG.tone : (CARD_LANG.tones || {})[set] || [])[parseInt(num)] || 100;
        out = { report: r.report, html: `<img class="ct-plate" alt="" src="cardtext/plates/${L.plate}.webp"${tone === 100 ? '' : ` style="filter:brightness(${tone}%)"`}>` + r.svg };
    }
    CLANG.cache.set(key, out); return out;
}
// Diese Karte als Scan zeigen, weil es sie übersetzt gibt (Bildauswahl in main.js)
function cardLangScan(id) {
    if (!CLANG.on || !CLANG.ready) return false;
    const c = CARDS[id]; return !!c && !c.isToken && !!clText(clKey(c)) && !!clFamily(c);
}
// Kartenbild → Ebene. Nur wenn wirklich der Scan der Vorderseite geladen ist.
function clApply(img, face) {
    const m = CLANG.on && CLANG.ready && /cards\/([^/]+) scans(?: small)?\/[^/]*?-(\d+) (.*?)( \(Back\))?\.webp/.exec(decodeURI(img.src || ''));
    if (m) clText('');
    const k0 = m && !m[4] && CLANG.dir[m[1]] ? CLANG.dir[m[1]] + ':' + +m[2] : '', k = k0 && CLANG.file[k0 + ' ' + m[3]] || k0, b = k ? clBuild(k) : null, key = b ? k : '';
    let l = face.querySelector('.ct-layer');
    if (l && l.dataset.k === key) return;
    if (l) l.remove();
    if (!b) return;
    l = document.createElement('div'); l.className = 'ct-layer'; l.dataset.k = key; l.innerHTML = b.html;
    // Erst zeigen, wenn der Leerrahmen da ist – sonst stünde kurz deutscher über englischem Text
    const i = l.firstChild; i.draggable = false; if (i.complete && i.naturalWidth) l.classList.add('on'); else i.onload = () => l.classList.add('on');
    img.after(l);
}
// Aufruf aus renderer.js für jedes Kartenbild (Karte und Zoom-Karte)
function cardLangHook(img, face) {
    if (!CLANG.on) return;
    img.addEventListener('load', () => clApply(img, face));
    if (img.complete && img.naturalWidth) clApply(img, face);
}
function cardLangLoad() {
    return loadFeature('cardlang').then(() => Promise.all(CL_FILES.map(([n, f]) => {
        const ff = new FontFace(n, `url(cardtext/fonts/${f}.ttf)`); document.fonts.add(ff); return ff.load();
    }))).then(() => { CLANG.ready = true; });
}
function setCardLang(v) {
    CLANG.on = v === 'de'; optSet(CARD_LANG_KEY, CLANG.on ? 'de' : null);
    (CLANG.on && !CLANG.ready ? cardLangLoad() : Promise.resolve()).then(optRerenderImgs, () => { CLANG.on = false; optSet(CARD_LANG_KEY, null); });
}
// Beim Start: Deutsch gewählt → Texte und Schriften laden, dann neu zeichnen
CLANG.on = cardLang() === 'de';
if (CLANG.on) window.addEventListener('load', () => { cardLangLoad().then(optRerenderImgs, () => { CLANG.on = false; }); });
