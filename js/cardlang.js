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
const clNeu = s => s >= 30 && s !== 33 && ![31, 34, 36, 37, 38, 39, 41, 42, 43, 45, 101].includes(s);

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
// Offizielle Sets, die es nur als normales Bild gibt (Beute, Crafted, Badges, Starter, Promos): gleicher Rahmen an denselben Stellen wie die Scans
const CL_PLAIN = new Set([4, 5, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 34, 36, 37, 38, 39, 41, 42, 43, 45, 52]);
// Kartenbild → Ebene. Nur wenn wirklich der Scan (bzw. bei CL_PLAIN das normale Bild) der Vorderseite geladen ist, nie Extended Art.
function clApply(img, face) {
    const m = CLANG.on && CLANG.ready && /cards\/([^/]+?)( scans)?(?: small| big)?\/[^/]*?-(\d+) (.*?)( \((?:Back|EA)\))?\.webp/.exec(decodeURI(img.src || ''));
    if (m) clText('');
    const set = m && !m[5] && CLANG.dir[m[1]], k0 = set && (m[2] || CL_PLAIN.has(+set)) ? set + ':' + +m[3] : '', k = k0 && CLANG.file[k0 + ' ' + m[4]] || k0, b = k ? clBuild(k) : null, key = b ? k : '';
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
// ---------------------------------------------------------------- Kartennamen in der Oberfläche
// Intern bleiben alle Namen englisch (Regeln, Decklisten, Export, Detail-Log). Übersetzt wird erst, was auf dem Bildschirm steht: Ein Beobachter
// ersetzt in neu gezeichneten Texten und Tooltips englische Kartennamen durch die deutschen – so stimmt es überall (Decklisten, Log, Abfragen …),
// ohne dass jede Stelle davon wissen muss. Einzeln stehende Begriffe (Allies, Fire …) ebenso.
// Nicht übersetzt: Eingabefelder (Import/Export), Chat, Spieler- und Decknamen (CL_SKIP).
const CL_SKIP = 'textarea, input, script, style, svg, [contenteditable], .ct-layer, #mp-chat, #error-banner, .deck-tile-name, .deck-slot-name, .dbc-deck-name, .dfh-name, .no-cl';
// Kartennamen, die auch gewöhnliche Wörter sind: nur übersetzen, wenn sie allein stehen
const CL_COMMON = new Set(('Strike Power Shadow Heal Stealth Fear Charge Wisdom' + (LANG === 'de' ? '' : ' Slow Blind Kick Revenge Withdraw Darkness Reload Dominate Freeze Endure Execute Exhaustion Corruption Sneak Renew Scorch Resurrection'
    + ' Redemption Shelter Spark Smash Rend Bash Blink Slam Claw Ambush Chill Vigor Volley Fang Shred Aftermath Showdown Opportunity Counterattack Feedback Overload Optimize Equalize Invocation Diversion Blackout Outbreak Plunder Purge Cleanse Wrath Betrayal Shredder Bear Boar Snake Hound Chicken Skeleton Peasant Phoenix Necromancer Huntress Abomination')).split(' '));
const CLN = { seen: new WeakMap(), nodes: new Set(), cache: new Map(), obs: null };
// Englischer → deutscher Name (nur Unterschiede)
function clNames() {
    if (CLANG.nm) return CLANG.nm;
    clText(''); const N = {}, D = CARD_LANG.de;
    for (const l of D.names.trim().split('\n')) { const [a, b] = l.split('|'); N[a] = b; }
    for (const k in CLANG.card) { const e = CLANG.card[k].name, d = CLANG.txt[k].name; if (d && d !== e) N[e] = d; }
    return CLANG.nm = N;
}
function clIndex() {
    const N = clNames(), I = CLN.idx = new Map();
    for (const n in N) { const m = /[\p{L}\p{N}]+/u.exec(n); if (!m) continue; if (!I.has(m[0])) I.set(m[0], []); I.get(m[0]).push([n, m.index, N[n]]); }
    for (const a of I.values()) a.sort((x, y) => y[0].length - x[0].length);
    const D = CARD_LANG.de, W = Object.keys(D.woerter).sort((a, b) => b.length - a.length).join('|');
    for (const n in D.setNamen) if (n.includes(' ')) { const w = /^[\p{L}]+/u.exec(n)[0]; I.set(w, [[n, 0, D.setNamen[n]], ...(I.get(w) || [])].sort((x, y) => y[0].length - x[0].length)); }
    CLN.term = { ...D.typ, ...D.woerter, ...D.begriffe, ...D.setNamen };
    CLN.word = new RegExp('(?<![\\p{L}\\[])(' + W + ')(?![\\p{L}\\]])', 'gu');
}
// „Ally“ in einem deutschen Satz: Endung nach dem Wort davor (einen Ally → einen Verbündeten, eigener Ally → eigener Verbündeter)
function clAlly(s) {
    return s.replace(/((?:[\p{L}\p{N}\[\]{}]+-)*)(Ally|Allies|Allys)(?!\p{L})(-(?=\p{L}))?/gu, (m, pre, w, comp, at) => {
        const vor = s.slice(0, at).replace(/["„“»>]+$/, ''), ws = (/[^.:;!?()\n]*$/.exec(vor)[0].match(/[\p{L}\p{N}{}]+|[,\/]/gu) || []).map(x => x.toLowerCase()); let p = ws[ws.length - 1] || '';
        let e;
        if (comp) return pre + 'Verbündeten-';
        if (w === 'Allys') return pre + 'Verbündeten';
        // „Held oder Ally“, „Helden/Ally“: Fall des anderen Wortes
        if (/^(oder|und|bzw|\/|,)$/.test(p) && w === 'Ally') { const q = ws.slice(0, -1).reverse().find(x => /held|hero|ally|charakter|waffe|ausrüstung|ziel/.test(x)) || ''; e = /helden$/.test(q) || /(^| )(einen|den|keinen|welchen|diesen|jeden|einem|jedem|an|zerstöre|erschöpfe|eigenen|gegnerischen)( |$)/.test(ws.slice(-6).join(' ')) ? 'en' : 'er'; }
        else if (w === 'Ally') e = /^(der|dieser|jeder|jener|welcher)$/.test(p) || /^(?!zerstöre|erschöpfe|kontrolliere|je$|eine?$|keine?$).*[^aeiou]e$/.test(p) && p.length > 3 ? 'e'
            : /^(von|zu|mit|bei|am|vom|zum)$/.test(p) ? 'em' : /^(an|auf|über|für|je|pro|um|statt|zerstöre|erschöpfe|kontrolliere|gegen|den|dem|des)$/.test(p) || /(en|em|es|des)$/.test(p) && !/^(werden|erhalten|haben|können|kosten|ziehen|zerstören|erschöpfen|es|dieses)$/.test(p) ? 'en' : 'er';
        else e = /^(die|deine|alle|diese|keine|beide|ihre|seine|eure|welche|der|aller|deiner|seiner|ihrer|den)$/.test(p) || /^.{2,}(en|em)$/.test(p) && !/^(zerstören|entfernen|haben|kosten|erhalten|werden|können|bringen|machen|wenn|sollen|dürfen|ziehen)$/.test(p) || /^(von|mit|bei|zu|aus|unter)$/.test(p) || /^(?:.* )?(mit|von|bei|aus|unter|den|allen)( \S+)? $/.test(ws.slice(-3).join(' ') + ' ') ? 'en' : 'e';
        // „Ziel-Ally zerstören?“: Objekt der Grundform am Satzende
        if (e === 'er' && !/er$|^(ein|kein)$/.test(p)) { const c = /^[^.:;!?()\n]*/.exec(s.slice(at + m.length))[0]; if (/(^|\s)\p{Ll}+(en|ern|eln)\s*$/u.test(c) && !/\b(kann|darf|muss|wird|hat|ist|können|dürfen|müssen|werden|haben|sind)\b/.test(c)) e = 'en'; }
        return pre + 'Verbündet' + e;
    });
}
// Spielbegriffe in deutschen Sätzen (nur bei deutscher Oberfläche)
function clWords(s) {
    if (LANG !== 'de') return s;
    for (const [re, to] of CARD_LANG.de.wendungen) s = s.replace(re, to);
    s = s.replace(/(?<!\p{L})([A-Z]\p{L}+(?: [A-Z]\p{L}+)?)(?=-(?:[A-Z]\p{L}+-)*(?:Ally|Allies|Talente?|Reputation|Fähigkeit(?:en)?|Karten?|Held(?:en)?|Tokens?|Spielsteine?|Kopie|Marken?)(?!\p{L}))/gu, (m, a) => { const T = CLN.term, own = Object.prototype.hasOwnProperty, i = a.lastIndexOf(' ') + 1; return own.call(T, a) ? T[a] : own.call(T, a.slice(i)) ? a.slice(0, i) + T[a.slice(i)] : m; });
    return clAlly(s).replace(CLN.word, (m, a) => CARD_LANG.de.woerter[a]);
}
// Text mit übersetzten Namen
function clNamesIn(s) {
    if (s.length < 2 || !/[A-Z]/.test(s)) return s;
    let out = CLN.cache.get(s); if (out !== undefined) return out;
    const N = CLANG.nm, own = Object.prototype.hasOwnProperty;
    const m = /^(\s*)([\s\S]*?)(\s*(?:\(\d+\)|[×x]\s?\d+)?\s*)$/.exec(s), core = m[2];
    if (own.call(N, core) && !own.call(CARD_LANG.de.woerter, core)) out = m[1] + N[core] + m[3];
    else if (core.split(' · ').every(x => /^\d+$/.test(x) || own.call(CLN.term, x) || own.call(N, x))) out = m[1] + core.split(' · ').map(x => own.call(CLN.term, x) ? CLN.term[x] : own.call(N, x) ? N[x] : x).join(' · ') + m[3];
    else {
        const re = /[\p{L}\p{N}]+/gu; let r, last = 0; out = '';
        while ((r = re.exec(s))) {
            const list = CLN.idx.get(r[0]); if (!list) continue;
            for (const [n, off, d] of list) {
                const a = r.index - off, e = a + n.length;
                if (a < last || !s.startsWith(n, a) || (a > 0 && /[\p{L}\p{N}'’-]/u.test(s[a - 1])) || /^(?:[\p{L}\p{N}]|['’-]\p{L})/u.test(s.slice(e, e + 2)) || CL_COMMON.has(n) || /^ (?:of|the|and|to|for|in)\b/.test(s.slice(e, e + 5)) || / (?:of|the) $/.test(s.slice(Math.max(0, a - 5), a))) continue;   // Teil eines anderen englischen Namens
                out += clWords(s.slice(last, a)) + d; last = e; re.lastIndex = e; break;
            }
        }
        out += clWords(s.slice(last));
    }
    if (CLN.cache.size > 6000) CLN.cache.clear();
    CLN.cache.set(s, out); return out;
}
// Ein Text- oder title-Knoten; das Original wird gemerkt (Umschalten zurück auf Englisch)
function clNode(n, attr) {
    const cur = attr ? n.getAttribute('title') : n.nodeValue; if (!cur) return;
    const key = attr ? 't' : 'v', o = CLN.seen.get(n) || {}; if (o[key] && o[key][1] === cur) return;
    const p = attr ? n : n.parentElement; if (!p || p.closest(attr ? '.no-cl' : CL_SKIP) || (p.tagName === 'OPTION' && !p.hasAttribute('value'))) return;
    const de = clNamesIn(cur); if (de === cur) return;
    o[key] = [cur, de]; CLN.seen.set(n, o); CLN.nodes.add(new WeakRef(n));
    if (CLN.nodes.size > 20000) for (const w of CLN.nodes) { const x = w.deref(); if (!x || !x.isConnected) CLN.nodes.delete(w); }
    if (attr) n.setAttribute('title', de); else n.nodeValue = de;
}
function clTree(root) {
    if (root.nodeType === 3) return clNode(root);
    if (root.nodeType !== 1 || root.closest('.ct-layer, svg')) return;
    if (root.title) clNode(root, true);
    root.querySelectorAll('[title]').forEach(e => clNode(e, true));
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) clNode(n);
}
function clNamesOn() {
    if (CLN.obs) return; if (!CLN.idx) { clNames(); clIndex(); }
    CLN.obs = new MutationObserver(list => { for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(n => { if (n.isConnected) clTree(n); });
        else if (m.type === 'characterData') clNode(m.target); else clNode(m.target, true); } });
    clTree(document.body);
    CLN.obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title'] });
}
function clNamesOff() {
    if (!CLN.obs) return; CLN.obs.disconnect(); CLN.obs = null;
    for (const w of CLN.nodes) { const n = w.deref(), o = n && CLN.seen.get(n); if (!o) continue;
        if (o.v && n.nodeValue === o.v[1]) n.nodeValue = o.v[0]; if (o.t && n.getAttribute('title') === o.t[1]) n.setAttribute('title', o.t[0]); }
    CLN.nodes.clear(); CLN.seen = new WeakMap();
}
// Suche: deutscher Name, Typzeile und Text einer Karte in Kleinbuchstaben ('' bei englischen Karten)
function cardDeText(c, full = true) {
    if (!CLANG.on || !CLANG.ready) return '';
    const n = clNames()[c.name] || ''; if (!full) return n.toLowerCase();
    const h = CLN.hay || (CLN.hay = new Map()); let t = h.get(c.id);
    if (t === undefined) { const x = CLANG.txt[clKey(c)]; t = [n, Object.values(clType(c)).join(' '), x ? x.body.replace(/[*_]/g, '').replace(/¶/g, ' ') : ''].join('\n').toLowerCase(); h.set(c.id, t); }
    return t;
}
// Import: normalisierter deutscher Name → englische Namen (auch bei englischen Karten; Texte müssen geladen sein)
function cardDeIndex() {
    if (typeof CARD_LANG === 'undefined' || !CARD_LANG.de.names) return null;
    if (!CLN.de) { CLN.de = {}; const N = clNames(); for (const e in N) { const k = dbNorm(N[e]); (CLN.de[k] = CLN.de[k] || []).push(dbNorm(e)); } }
    return CLN.de;
}
function cardLangLoad() {
    return loadFeature('cardlang').then(() => Promise.all(CL_FILES.map(([n, f]) => {
        const ff = new FontFace(n, `url(cardtext/fonts/${f}.ttf)`); document.fonts.add(ff); return ff.load();
    }))).then(() => { CLANG.ready = true; if (CLANG.on) clNamesOn(); });
}
function setCardLang(v) {
    CLANG.on = v === 'de'; optSet(CARD_LANG_KEY, CLANG.on ? 'de' : null);
    if (!CLANG.on) clNamesOff(); else if (CLANG.ready) clNamesOn();
    (CLANG.on && !CLANG.ready ? cardLangLoad() : Promise.resolve()).then(optRerenderImgs, () => { CLANG.on = false; optSet(CARD_LANG_KEY, null); });
}
// Beim Start: Deutsch gewählt → Texte und Schriften laden, dann neu zeichnen
CLANG.on = cardLang() === 'de';
if (CLANG.on) window.addEventListener('load', () => { cardLangLoad().then(optRerenderImgs, () => { CLANG.on = false; }); });
