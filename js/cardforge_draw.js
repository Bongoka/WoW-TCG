// ============================================================================
// KARTENSCHMIEDE – ZEICHNER: setzt aus Daten eine fertige Karte auf ein Canvas (Oberfläche: js/cardforge.js, lädt erst bei Benutzung).
//   CFD.draw(canvas, karte, { px, art })  → Promise; px = Breite in Pixeln, art = geladenes Bild (oder null)
// Zwei Stile: 'ud' = Upper Deck (Block 1–4), 'cz' = neue Karten (ab Worldbreaker). Rahmen und Symbole liegen in forge/.
// Alle Maße in Karteneinheiten (750 × 1050, Rahmen 690 × 990 bei 30/30), ausgemessen an rund 800 Original-Scans, die dafür am
// Rahmen ausgerichtet wurden: Name, Typzeile, Zahlen und Text sitzen im Median auf 0–2 Einheiten genau wie gedruckt.
// Text: **fett**  _kursiv_  Zeilenwechsel = Absatz  [3] [X] Kosten  [act] Erschöpfen  [->] Pfeil  [basic]  [fire] [melee] … Schadensart
//       [health] [armor]  [alliance] [horde] [both] [monster] [scourge]  [druid] [mage] … Klasse
// ============================================================================
const CFD = (() => {
    'use strict';
    const W = 750, H = 1050, DIR = 'forge/';
    const CLASSES = ['Death Knight', 'Druid', 'Hunter', 'Mage', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior'];
    const CLASSES_NEW = ['Death Knight', 'Demon Hunter', 'Druid', 'Hunter', 'Mage', 'Monk', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior'];
    const DAMAGE = ['Melee', 'Ranged', 'Arcane', 'Fire', 'Frost', 'Holy', 'Nature', 'Shadow', 'Chaos'];
    const RARITY = ['Common', 'Uncommon', 'Rare', 'Epic'];
    const SETS = ['AZEROTH', 'DARK PORTAL', 'OUTLAND', 'LEGION', 'BETRAYER', 'ILLIDAN', 'DRUMS', 'GLADIATORS', 'HONOR', 'SCOURGEWAR', 'WRATHGATE', 'ICECROWN', 'ONYXIA', 'MOLTEN CORE', 'MAGTHERIDON', 'BLACK TEMPLE',
        'NAXXRAMAS', 'DARKMOON FAIRE', 'KNIGHT', 'GRAND MELEE', 'WINTER VEIL', 'BC CRAFTED', 'BC PROMO', 'CAT PROMO'];
    const low = s => s.toLowerCase().replace(/ /g, '');

    // ---------------------------------------------------------------- Rahmen: je Stil und Typ die Fraktionen
    // cz 'g' = Steinrahmen der Dungeon-Decks (aus rund 120 Scans gemittelt; Ring links oben trägt Emblem oder Kosten)
    // ea: Rahmen der Extended Art (fehlt = keine), back: Heldenrückseite
    const FRAMES = {
        ud: {
            hero: ['a', 'h', 'n', 's', 'm', 'ta', 'th'], master: [''], ally: ['a', 'h', 'n', 'b', 's', 'd', 'y', 'ra', 'rh'],
            ability: [''], equip: [''], quest: ['', 'd', 'y'], location: [''],
        },
        cz: { hero: ['a', 'h', 'n', 'b', 'm', 's', 'g'], master: [''], ally: ['a', 'h', 'n', 'b', 'm', 's', 'g'], ability: ['', 'g'], equip: ['', 'g'], quest: [''], location: [''] },
    };
    const EA = { ud: ['ally', 'ability', 'equip', 'quest', 'location'], cz: ['ally', 'ability', 'equip'] };
    // Seitenleiste der Ausrüstung: Zahl der Klassen (0 = ohne)
    const RAILS = { ud: [9, 10, 0], cz: [10, 12, 0] };
    // Embleme: [x, y, Breite, Höhe] in Karteneinheiten. RAID sitzt oben rechts in der Ecke (alter Stil), DUNGEON im Steinring (Held: im Banner)
    const RAID = { ony: [610, 30, 113, 107], mc: [589, 30, 135, 105], mag: [587, 30, 137, 108], naxx: [599, 30, 120, 114] };
    const DUNGEON = { dm: [69, 59, 74, 72], sm: [70, 62, 74, 80], sk: [72, 66, 68, 70], boss: [55, 51, 99, 99] };
    // Wasserzeichen im Textfeld (Raid-Beute, Dungeon-Decks)
    const MARKS = { ony: [278, 753, 200, 189], mc: [274, 755, 209, 186], mag: [251, 751, 254, 191], naxx: [277, 752, 201, 191], dm: [253, 727, 248, 215], sm: [253, 732, 248, 229], sk: [253, 751, 248, 193] };
    const GOLD = '#a17c22';                                                       // Kartenrand der Raid- und Dungeon-Decks
    const TYPES = ['hero', 'master', 'ally', 'ability', 'equip', 'quest', 'location'];

    // ---------------------------------------------------------------- Maße
    const NAME = {
        ud: { ability: [191, 73, 37.6, 445], equip: [187, 73, 37.2, 510], quest: [154.5, 74, 37.4, 480], 'quest-d': [198, 74, 37.4, 436], 'quest-y': [198, 74, 37.4, 436], location: [154.5, 74, 37.4, 480], master: [191, 73, 36, 440],
            'hero-a': [166.5, 73, 36, 410], 'hero-h': [166.5, 73, 36, 410], 'hero-ta': [172.5, 73, 36, 405], 'hero-th': [172.5, 73, 36, 405], 'hero-m': [175, 73, 36, 410], 'hero-n': [221, 73, 36.6, 365], 'hero-s': [221, 73, 36.6, 365],
            'ally-a': [205, 73, 37.5, 442], 'ally-h': [205, 73, 37.5, 442], 'ally-ra': [205, 73, 37.5, 442], 'ally-rh': [205, 73, 37.5, 442], 'ally-n': [228, 73, 37.5, 420], 'ally-b': [228, 73, 37.5, 350], 'ally-s': [221, 73, 37.5, 426], 'ally-d': [201, 73, 37.5, 442], 'ally-y': [201, 73, 37.5, 442] },
        cz: { ability: [191, 74, 37.6, 450], equip: [188.5, 74, 37.2, 455], quest: [154.5, 74, 37.4, 480], location: [154.5, 74, 37.4, 480], master: [191, 80, 37, 460],
            hero: [181, 74, 36.6, 400], 'hero-g': [188, 74, 36.6, 400], ally: [205, 74, 37.5, 440], 'ally-n': [228, 74, 37.5, 420], 'ally-b': [228, 74, 37.5, 340] },
    };
    // Mitte der Kostenziffer
    const COST = {
        ud: { ability: [101, 87], equip: [102, 81], master: [101, 90], 'ally-a': [128, 79], 'ally-h': [102, 81.5], 'ally-n': [101.5, 85], 'ally-b': [101.5, 85], 'ally-s': [102, 87], 'ally-d': [103, 87], 'ally-y': [103, 87], 'ally-ra': [102, 87], 'ally-rh': [102, 87],
            'ea-ability': [80, 782], 'ea-equip': [76, 785], 'ea-ally-a': [105.5, 781.5], 'ea-ally-h': [85, 783], 'ea-ally-n': [83, 783], 'ea-ally-b': [84, 785], 'ea-ally-s': [83, 787], 'ea-ally-d': [85, 785], 'ea-ally-y': [86, 786] },
        cz: { ability: [101, 88.5], equip: [101, 84], master: [99.5, 99], 'ally-a': [127.5, 79.5], 'ally-h': [101.5, 83.5], 'ally-n': [103, 87], 'ally-b': [103, 87], 'ally-m': [102, 92], 'ally-s': [102, 92], 'ally-g': [104, 100], 'ability-g': [104, 100], 'equip-g': [104, 100],
            'ea-ability': [80.5, 640], 'ea-equip': [84, 644], 'ea-ally-a': [103, 775], 'ea-ally-h': [83, 775], 'ea-ally-n': [84, 781], 'ea-ally-b': [84, 781], 'ea-ally-m': [83, 779], 'ea-ally-s': [83, 779] },
    };
    // Extended Art: Name (Mitte), Typzeile (links, Grundlinie), Textfeld (oben)
    const EXT = {
        ud: { ability: [789, 118, 842, 878], ally: [789, 136, 842, 878], equip: [737, 58, 842, 878], quest: [789, 86, 842, 878], location: [789, 108, 842, 878] },
        cz: { ability: [643, 160, 695, 727], ally: [792, 160, 843, 877], equip: [643, 160, 695, 727] },
    };

    // ---------------------------------------------------------------- Bilder und Schriften (einmal geladen, dann aus dem Speicher)
    const cache = new Map(), ready = new Map();
    function load(name) {
        if (!cache.has(name)) cache.set(name, new Promise(res => {
            const i = new Image(); i.onload = () => { ready.set(name, i); res(i); }; i.onerror = () => { ready.set(name, null); res(null); };
            i.src = encodeURI(DIR + name + '.webp');
        }));
        return cache.get(name);
    }
    let fonts = null;
    const FONT = { name: 'CF Name', text: 'CF Text', bold: 'CF Bold', italic: 'CF Italic', flavor: 'CF Flavor', artist: 'CF Artist', set: 'CF Set' };
    function loadFonts() {
        return fonts = fonts || Promise.all([['name', 'cardtext/fonts/belwe-bold'], ['text', 'cardtext/fonts/tradegothic-18'], ['bold', 'cardtext/fonts/tradegothic-20'], ['italic', 'cardtext/fonts/tradegothic-oblique'],
            ['flavor', DIR + 'fonts/flavor'], ['artist', DIR + 'fonts/artist'], ['set', DIR + 'fonts/set']].map(([k, f]) => {
            const ff = new FontFace(FONT[k], `url(${f}.ttf)`); document.fonts.add(ff); return ff.load().catch(e => console.warn('Kartenschmiede: Schrift ' + f, e));
        }));
    }
    const mc = document.createElement('canvas').getContext('2d'), widths = new Map();
    // Breite bei Schriftgröße 1
    function em(font, s) {
        const k = font + '|' + s; let w = widths.get(k);
        if (w === undefined) { if (widths.size > 8000) widths.clear(); mc.font = `200px "${FONT[font]}"`; widths.set(k, w = mc.measureText(s).width / 200); }
        return w;
    }

    // ---------------------------------------------------------------- Grundbausteine
    let g = null, hide = '', box = null;                                          // hide: Feld, das gerade direkt auf der Karte bearbeitet wird; box: Lage des letzten Regeltexts
    const put = (name, x, y, w, h) => { const i = ready.get(name); if (i) g.drawImage(i, x, y, w || i.width, h || i.height); return i; };
    const centre = (name, x, y, size) => { const i = ready.get(name); if (i) { const k = size / Math.max(i.width, i.height); g.drawImage(i, x - i.width * k / 2, y - i.height * k / 2, i.width * k, i.height * k); } };
    // Weiße Schrift mit schwarzem Rand; wird kleiner, wenn der Platz nicht reicht. Rückgabe: Breite
    function label(s, x, y, size, max, align = 'left', o = {}) {
        if (!s) return 0;
        s = s.replace(/'/g, '’');
        const e = em(o.font || 'name', s); if (max && e * size > max) size = max / e;
        const w = e * size;
        g.font = `${size}px "${FONT[o.font || 'name']}"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
        const left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
        g.lineWidth = (o.stroke || 4) * 2; g.strokeStyle = o.rim || '#000'; g.strokeText(s, left, y);
        g.fillStyle = o.ink || '#fff'; g.fillText(s, left, y);
        return w;
    }
    // Ziffer: die sichtbare Form (nicht die Schriftbreite) sitzt genau auf (x, y).
    function number(v, x, y, size) {
        const t = String(v); g.font = `${size}px "${FONT.name}"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const m = g.measureText(t), w = em('name', t) * size;
        label(t, x - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 + w / 2, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, size, 0, 'center', { stroke: Math.max(3, size / 14), ink: '#fff' });
    }

    // ---------------------------------------------------------------- Symbole im Kartentext: Breite in em, gezeichnet in einem Feld der Höhe 1 em
    const ALIAS = { activate: 'act', exhaust: 'act', '→': '->', '>>>': '->', power: '->', dk: 'deathknight', dh: 'demonhunter' };
    const TXT = new Set(['alliance', 'horde', 'both', 'monster', 'scourge', 'neutral', 'health', 'armor', ...DAMAGE.map(low)]);
    const CLS = new Set(CLASSES_NEW.map(low));
    const PATHS = {
        // zwei Karten mit Drehpfeil
        act: [new Path2D('M10 50 36 15l26 9'), new Path2D('M42 32 66 8l26 24v10'), new Path2D('M41 36h44a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H41a8 8 0 0 1-8-8V44a8 8 0 0 1 8-8Z'), new Path2D('M4 27C24 6 57 10 65 34v21h13L64 77 49 55h8V38C52 22 28 16 4 27Z')],
        arrow: new Path2D('M0 47h64V31l36 24-36 24V63H0Z'),
    };
    function symbol(k, style) {
        k = ALIAS[k.toLowerCase()] || k.toLowerCase().replace(/ /g, '');
        if (k === '->') return { w: 1.1, k };
        if (k === 'act') return { w: 1.04, k };
        if (k === 'basic') return { w: 1.98, k, img: 'cz/basic' };
        if (TXT.has(k)) return { w: ['alliance', 'horde', 'both', 'monster', 'scourge'].includes(k) ? .78 : k === 'health' ? .74 : 1.08, k, img: 'txt/' + k };
        if (CLS.has(k)) return { w: 1.08, k, img: (style === 'ud' && k !== 'monk' && k !== 'demonhunter' ? 'ud/class-' : 'cz/class-') + k };
        if (/^(\d{1,2}|x)$/i.test(k)) return { w: k.length > 1 ? .92 : .84, k: k.toUpperCase(), cost: true };
        return null;
    }
    function drawSymbol(s, x, y, size, ink, paper) {
        // y = Grundlinie der Zeile
        const top = y - size * .8;
        if (s.img) {
            const i = ready.get(s.img); if (!i) return;
            const h = s.k === 'basic' ? size * .68 : size * (CLS.has(s.k) ? 1.18 : 1.02), w = i.width / i.height * h;
            g.drawImage(i, x + (s.w * size - w) / 2, top + size * .43 - h / 2, w, h); return;
        }
        g.save();
        if (s.cost) {
            const r = size * .375, cx = x + s.w * size / 2, cy = top + size * .46;
            g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
            const f = size * (s.k.length > 1 ? .5 : .62); g.font = `${f}px "${FONT.name}"`; g.fillStyle = paper; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(s.k, cx, cy + f * .31);
        } else if (s.k === '->') {
            g.translate(x + size * .02, top - size * .06); g.scale(size * 1.06 / 100, size / 100); g.fillStyle = ink; g.fill(PATHS.arrow);
        } else {
            g.translate(x, top - size * .06); g.scale(size / 98, size / 98); g.strokeStyle = ink; g.fillStyle = paper; g.lineJoin = 'round';
            const [a, b, c, d] = PATHS.act; g.lineWidth = 5; g.stroke(a); g.fill(b); g.stroke(b); g.fill(c); g.lineWidth = 7; g.stroke(c); g.fillStyle = ink; g.fill(d);
        }
        g.restore();
    }

    // ---------------------------------------------------------------- Textsatz
    // Schlüsselwörter, die auf den Karten fett gedruckt sind
    const KEY_LINE = /^((?:[^.:*\n]{2,60}? (?:Hero Required|Reputation|Required))|(?:[^.:*\n]{2,60}? (?:benötigt|Ruf)))(?=\.?\s*(?:\(|$))/;
    const KEY_WORD = /(^|[^*\p{L}-])(Ongoing:|Reward:|Deckbuilding:|Death Rattle|Protector|Elusive|Ferocity|Stealth|Untargetable|Long-Range|Diplomacy|Conspicuous|Assault(?: \d+)?|Mend(?: \d+)?|Aberration|Smash|Sabotage|Inspire|Empower|Stash|Delve|Find Treasure|Shadowmeld|Berserking|War Stomp|Hardiness|Escape Artist|Will of the Forsaken|Totem|Dual Wield|Thrown|Preparation|Vigilance|Harmonize|Paragon|Bloodrush|Andauernd:|Belohnung:|Deckbau:|Todesröcheln|Beschützer|Schwer fassbar|Wildheit|Verstohlenheit|Unberührbar|Diplomatie)(?![\p{L}*])/gu;
    function autoBold(p) {
        if (p.includes('**')) return p;
        const m = KEY_LINE.exec(p); if (m) return '**' + m[1] + '**' + p.slice(m[1].length);
        return p.replace(KEY_WORD, '$1**$2**');
    }
    // Text → Absätze → Wörter → Stücke gleicher Schrift oder Symbole
    function parse(text, style) {
        return text.replace(/\r/g, '').trimEnd().split('\n').map(par => {                // leere Zeilen bleiben als Abstand stehen
            const words = []; let word = [], bold = false, ital = false;
            const end = () => { if (word.length) words.push(word); word = []; };
            for (const t of autoBold(par.trim()).split(/(\*\*|_|\[[^\]\n]{1,14}\]|>>>|\s+)/)) {
                if (!t) continue;
                if (t === '**') { bold = !bold; continue; }
                if (t === '_') { ital = !ital; continue; }
                if (!t.trim()) { end(); continue; }
                const s = t === '>>>' ? symbol('->', style) : t[0] === '[' && symbol(t.slice(1, -1), style);
                word.push(s ? { s, w: s.w } : { t: t.replace(/'/g, '’').replace(/(^|[(\s])"/g, '$1“').replace(/"/g, '”'), f: bold ? 'bold' : ital ? 'italic' : 'text' });
            }
            end();
            for (const w of words) for (const p of w) if (p.t) p.w = em(p.f, p.t);
            return words.map(w => ({ p: w, w: w.reduce((n, x) => n + x.w, 0) }));
        });
    }
    function wrap(words, max, sp) {
        const lines = []; let line = [], w = 0;
        for (const x of words) {
            const add = (line.length ? sp : 0) + x.w;
            if (line.length && w + add > max) { lines.push({ line, w }); line = [x]; w = x.w; } else { line.push(x); w += add; }
        }
        if (line.length) lines.push({ line, w });
        return lines;
    }
    // Regeltext im Feld b: { x, r, top, low, bottom, size, lh, gap }. Wie gedruckt beginnen ein oder zwei Zeilen tiefer (low), ab drei Zeilen oben.
    function body(text, b, style, ink, paper) {
        if (!text.trim()) { box = { x: b.x, w: b.r - b.x, y: b.low, bottom: b.bottom, size: b.size, lh: b.lh, gap: b.gap, empty: .7, single: false, ink, paper }; return; } const ps = parse(text, style);
        const sp = em('text', ' '), max = b.r - b.x; let size = b.size, ls, n, h, empty; const EMPTY = .7;                  // Leerzeile: etwas niedriger als eine Textzeile
        for (; ; size -= .5) {
            ls = ps.map(p => p.length ? wrap(p, max / size, sp) : [{ line: [], w: 0 }]); empty = ls.filter(l => !l[0].line.length).length; n = ls.reduce((a, l) => a + l.length, 0) - empty;
            h = (n - 1) * size * b.lh + (ls.length - 1 - empty) * size * b.gap + empty * size * EMPTY + size;
            if ((h <= b.bottom - b.top && !ls.some(l => l.some(x => x.w * size > max + 1))) || size <= 11) break;
        }
        const single = ls.length - empty < 5 && ls.every(l => l.length === 1); box = { x: b.x, w: max, y: n < 3 && b.low + h <= b.bottom ? b.low : b.top, bottom: b.bottom, size, lh: b.lh, gap: b.gap, empty: EMPTY, single, ink, paper }; if (hide === 'text') return size;                         // nur einzeilige Absätze stehen in der Mitte
        let y = (n < 3 && b.low + h <= b.bottom ? b.low : b.top) + size * .885;
        ls.forEach((lines, pi) => {
            if (!lines[0].line.length) { y += size * EMPTY; return; }
            if (pi) y += size * b.gap;
            const last = lines[0].line[lines[0].line.length - 1].p[0], head = lines.length === 1 && lines[0].line.every(w => w.p.every(p => p.f === 'bold' || p.s)) && /^(Required|benötigt)\.?$/.test(last.t || '');   // „… Hero Required“ steht mittig
            for (const l of lines) {
                let x = single || head ? b.x + (max - l.w * size) / 2 : b.x;
                for (const w of l.line) {
                    for (const p of w.p) {
                        if (p.s) drawSymbol(p.s, x, y, size, ink, paper);
                        else { g.font = `${size}px "${FONT[p.f]}"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = ink; g.fillText(p.t, x, y); }
                        x += p.w * size;
                    }
                    x += sp * size;
                }
                y += size * b.lh;
            }
        });
        return size;
    }
    // Flavortext: kursiv, mittig, wächst von unten nach oben. Rückgabe: Zahl der Zeilen
    function flavor(text, ink, max) {
        const ls = text.replace(/\r/g, '').split('\n').map(s => s.trim().replace(/'/g, '’').replace(/(^|[(\s])"/g, '$1“').replace(/"/g, '”')).filter(Boolean); if (!ls.length) return 0;
        let size = 21, out;
        const fit = s => ls.flatMap(l => wrap(l.split(/\s+/).map(t => ({ t, w: em('flavor', t) })), max / s, em('flavor', ' ')).map(x => x.line.map(w => w.t).join(' ')));
        for (out = fit(size); out.length > Math.max(3, ls.length) && size > 15;) out = fit(size -= .5);
        out = out.slice(0, 5);
        g.font = `${size}px "${FONT.flavor}"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = ink;
        out.forEach((l, i) => g.fillText(l, 385, 965 - (out.length - 1 - i) * size * .95));
        return out.length;
    }

    // ---------------------------------------------------------------- Typzeile: Wörter in der Sprache der Karte
    const WORDS = {
        en: { hero: 'Hero', master: 'Master Hero', ally: 'Ally', ability: 'Ability', equip: 'Equipment', quest: 'Quest', location: 'Location', join: (a, b) => a + ' ' + b, instant: 'Instant', scourge: 'Scourge', monster: 'Monster', arena: 'Arena', dungeon: 'Dungeon', art: 'Art by' },
        de: { hero: 'Held', master: 'Meister-Held', ally: 'Verbündeter', ability: 'Fähigkeit', equip: 'Ausrüstung', quest: 'Quest', location: 'Ort', join: (a, b) => a + '-' + b, instant: 'Sofort', scourge: 'Geißel', monster: 'Monster', arena: 'Arena', dungeon: 'Dungeon', art: 'Illustration' },
    };
    // Typwort (links in der Typzeile): eigenes Wort (Feld word, z. B. „Token Ally“) oder automatisch
    function typeWord(c) {
        if (c.word) return c.word;
        const T = WORDS[c.lang] || WORDS.en; let t = T[c.type];
        if (c.type === 'equip' && c.style === 'ud') return c.sub ? '' : t;        // alte Karten: nur „Weapon — Dagger“
        if (['hero', 'ally', 'master'].includes(c.type) && c.frame === 's') t = T.join(T.scourge, t);
        if (c.style === 'cz' && ['hero', 'ally'].includes(c.type) && c.frame === 'm') t = T.join(T.monster, t);
        if (isStone(c) && c.type !== 'equip') t = T.join(T.dungeon, t);
        if (c.type === 'ally' && /^r/.test(c.frame)) t = T.join(T.arena, t);
        if (c.instant && c.style === 'ud' && ['ability', 'ally', 'master'].includes(c.type)) t = T.join(T.instant, t);
        return t;
    }
    const typeText = c => [typeWord(c), c.sub].filter(Boolean).join(' — ');
    function types(c, x, y, right, size) {
        const wr = c.tag ? em('name', c.tag.replace(/'/g, '’')) * size : 0, tag = wr ? label(c.tag, right, y, size, (right - x) * .6, 'right', { stroke: 3 }) : 0;
        if (hide !== 'sub') label(typeText(c), x, y, size, right - x - tag - (tag ? 14 : 0), 'left', { stroke: 3 });
    }

    // ---------------------------------------------------------------- Aufbau einer Karte
    const two = c => c.style === 'ud' && c.type === 'hero' && /^(a|h|ta|th)$/.test(c.frame);   // Helden mit zwei Typzeilen
    const isBack = c => c.type === 'hero' && c.view === 'back';
    const isEA = c => c.view === 'ea' && EA[c.style].includes(c.type);
    const isStone = c => c.style === 'cz' && c.frame === 'g';
    // Welche Embleme passen auf diese Karte? (alter Stil: nur wo die Ecke rechts oben frei ist)
    const emblems = c => isBack(c) || isEA(c) ? [] : isStone(c) ? Object.keys(DUNGEON) : c.style === 'ud' && (['ability', 'quest', 'location', 'master'].includes(c.type) || c.type === 'ally' && /^[ns]$/.test(c.frame)) ? Object.keys(RAID) : [];
    const marks = c => c.type === 'master' || isBack(c) || isEA(c) ? [] : Object.keys(MARKS);
    const isTotem = c => /totem/i.test([c.sub, c.tag].join(' ')) || /Ability Ally/.test(c.word || '');
    // Gültige Werte erzwingen (Wechsel von Stil oder Typ)
    function fix(c) {
        const f = FRAMES[c.style][c.type];
        const near = { ta: 'a', th: 'h', ra: 'a', rh: 'h', d: 'n', y: 'n', m: 'n', b: 'n', g: 'n' }[c.frame];
        if (!f.includes(c.frame)) c.frame = f.includes(c.frame0) ? c.frame0 : near && f.includes(near) ? near : f[0];
        if (f.length > 1 && c.frame) c.frame0 = c.frame;
        if (c.view === 'back' && c.type !== 'hero') c.view = '';
        if (c.view === 'ea' && !EA[c.style].includes(c.type)) c.view = '';
        // Zahlen, die es bei dieser Kartenart nicht gibt: Leben und Angriff bei Fähigkeiten nur auf Totems, Angriff bei Ausrüstung nur auf Waffen
        if (c.type === 'ability' && !isTotem(c)) c.atk = c.hp = ''; if (c.type === 'equip' && c.strike === '' && c.hp === '') c.atk = '';
        if (c.edge !== 'g') c.edge = '';
        const all = { ...c, view: '' };                                            // Emblem und Wasserzeichen bleiben beim Wechsel zu Extended Art oder Rückseite gemerkt
        if (!emblems(all).includes(c.emblem)) c.emblem = ''; if (!marks(all).includes(c.mark)) c.mark = '';
        if (isStone(c) && c.type === 'equip') c.rail = 0;                          // Dungeon-Ausrüstung hat keine Klassenleiste
        if (!RAILS[c.style].includes(c.rail)) c.rail = RAILS[c.style][c.classes.includes('Death Knight') ? 1 : 0];
        return c;
    }
    const base = f => f.replace(/^r/, '');
    function frameFile(c) {
        const s = c.style + '/', f = c.style === 'cz' && (c.frame === 'b' || c.frame === 'g' && (isBack(c) || isEA(c))) ? 'n' : c.frame;
        if (isBack(c)) return s + 'back-' + f;
        if (isEA(c)) return s + 'ea-' + c.type + (c.type === 'ally' ? '-' + base(f) : '');
        if (c.type === 'equip') return s + 'equip' + (isStone(c) ? '-g' : c.rail);
        return s + c.type + (f ? '-' + f : '');
    }
    const statR = c => c.type === 'equip' ? (c.strike !== '' ? ['strike', c.strike] : c.armor !== '' ? ['armor', c.armor] : c.hp !== '' ? ['health', c.hp] : null) : c.type === 'location' ? (c.cap !== '' ? ['capacity', c.cap] : null) : c.type === 'quest' ? null : c.hp !== '' ? ['health', c.hp] : null;
    const hasAtk = c => c.atk !== '' && !['quest', 'location'].includes(c.type);
    const setKey = c => { const n = (c.set || '').trim().toUpperCase(); return n.length > 3 ? SETS.filter(s => n.startsWith(s) || s.startsWith(n)).sort((a, b) => b.length - a.length)[0] : undefined; };
    const railClasses = c => c.style === 'ud' ? (c.rail === 9 ? CLASSES.slice(1) : CLASSES) : c.rail === 12 ? CLASSES_NEW : CLASSES;
    const classIcon = (c, n) => (c.style === 'ud' && CLASSES.includes(n) ? 'ud/class-' : 'cz/class-') + low(n);
    // Welche Bilder braucht die Karte?
    function needs(c) {
        const L = [frameFile(c)], r = statR(c), k = setKey(c);
        if (r) L.push('stat/' + r[0]); if (hasAtk(c)) L.push('stat/' + low(c.atkType));
        L.push('set/' + (k && c.style === 'ud' ? low(k) : '_block'));
        if (c.type === 'equip' && !isBack(c)) {
            const strip = isEA(c), n = c.style === 'ud' ? (strip ? (c.rail === 9 ? 'ud/strip9-' : 'ud/strip10-') : `ud/rail${c.rail}-`) : 'cz/rail-';
            if (c.rail || strip) for (const x of railClasses(c)) { if (c.classes.includes(x)) L.push(n + low(x)); else if (strip && c.style === 'ud') L.push('ud/class-' + low(x)); }
            if (c.style === 'cz' && c.rail === 12) L.push('cz/rail-bg');
        } else c.classes.forEach(x => L.push(classIcon(c, x)));
        if (c.style === 'cz') { L.push('cz/instant', 'cz/basic', 'cz/instant-border', 'cz/banner-a', 'cz/banner-h', 'cz/banner-m', 'cz/banner-s', 'cz/hero-flag-b', 'cz/back-flag-b'); if (c.type === 'master') L.push('cz/master-cost'); }
        else L.push('ud/banner-a', 'ud/banner-h', 'cz/banner-m', 'cz/banner-s', 'ud/back-health');
        if (emblems(c).includes(c.emblem)) L.push('emb/' + c.emblem); if (marks(c).includes(c.mark)) L.push('wm/' + c.mark); if (isStone(c)) L.push('set/_skull');
        for (const m of (c.text || '').matchAll(/\[([^\]\n]{1,14})\]/g)) { const s = symbol(m[1], c.style); if (s && s.img) L.push(s.img); }
        return [...new Set(L)];
    }

    function banner(c, x = 658, y = 30) {
        const f = c.side || '', d = c.style + '/banner-';
        if (f === 'a' || f === 'h') c.style === 'ud' ? put(d + f, x, y) : put(d + f, 650, y, 65, 80);
        else if (f === 'b') { if (c.style === 'ud') { put(d + 'a', x - 54, y); put(d + 'h', x, y); } else { put(d + 'a', 598, y, 65, 80); put(d + 'h', 650, y, 65, 80); } }
        else if (f === 'm' || f === 's') put('cz/banner-' + f, 650, y, 65, 80);
    }
    // Emblem: im Steinring nur, solange dort keine Kosten stehen; Rückgabe: Breite, um die der Name kürzer wird
    function emblem(c) {
        if (!emblems(c).includes(c.emblem)) return 0;
        const name = 'emb/' + c.emblem;
        if (RAID[c.emblem]) { put(name, ...RAID[c.emblem]); return 636 - RAID[c.emblem][0] + 4; }
        const [x, y, w, h] = DUNGEON[c.emblem], k = 1.07;
        if (c.type === 'hero') { const z = c.emblem === 'boss' ? .84 : k; put(name, 94.5 + (x + w / 2 - 104) * z - w * z / 2, 109 + (y + h / 2 - 102) * z - h * z / 2, w * z, h * z); }
        else if (c.cost === '') put(name, x, y);
        return 0;
    }
    // Wasserzeichen: Raid in eigener Farbe; Dungeon als reine Form, die den Papierton der Kartenart annimmt (gemessen)
    const MARK_INK = { ally: '#cf9400', hero: '#b03b00', equip: '#a6a6a6', '': '#bf9ea6' }; let markCv = null;
    function mark(c) {
        const i = marks(c).includes(c.mark) && ready.get('wm/' + c.mark); if (!i) return; let src = i;
        if (DUNGEON[c.mark]) { src = markCv = markCv || document.createElement('canvas'); src.width = i.width; src.height = i.height; const t = src.getContext('2d'); t.drawImage(i, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = MARK_INK[c.type] || MARK_INK['']; t.fillRect(0, 0, i.width, i.height); }
        g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(src, ...MARKS[c.mark]); g.restore();
    }
    function classRow(c, x, y, size, step) { [...c.classes].sort().reverse().forEach((n, i) => centre(classIcon(c, n), x - i * step, y, CLASSES.includes(n) && c.style === 'ud' ? size : size * .9)); }
    function stat(kind, value, side, small) {
        const S = { l: [30, 863, 79.5, 968.5], health: [562.5, 863, 667, 965], armor: [562.5, 863, 669.5, 961.5], strike: [562.5, 863, 670, 961.5] }[side === 'l' ? 'l' : kind], i = ready.get('stat/' + low(kind));
        if (kind === 'capacity') { put('stat/capacity', 604, 906); number(value, 659, 966, String(value).length > 2 ? 50 : 58); return; }
        if (kind === 'Chaos') { if (small) put('stat/chaos', -5, 915, 160, 140); else put('stat/chaos', -17, 880, 210, 183); number(value, small ? 67 : 78, small ? 981 : 969, small ? 50 : 60); return; }
        let [x, y, nx, ny] = S;
        if (small) { const k = .76, tx = side === 'l' ? 67 : 684, ty = 981; if (i) g.drawImage(i, tx - (nx - x) * k, ty - (ny - y) * k, i.width * k, i.height * k); number(value, tx, ty, 50); return; }
        if (i) g.drawImage(i, x, y); number(value, nx, ny, 60);
    }
    function stats(c, small) {
        if (hasAtk(c)) stat(c.atkType, c.atk, 'l', small);
        const r = statR(c); if (r) stat(r[0], r[1], 'r', small);
    }
    // Fußzeile: Set-Symbol, Set und Nummer, Künstler, Rechte
    function foot(c) {
        const dark = c.style === 'cz', ink = { Epic: '#623a8c', Rare: '#2654a4', Uncommon: '#007a3d', Common: '#fff' }[c.rarity], rim = c.rarity === 'Common' ? '#000' : '#fff';
        const set = (c.set || '').trim(), sep = !dark && /^(AZEROTH|DARK PORTAL)$/i.test(set) ? '/' : ' / ', s = [set.toUpperCase(), c.num ? c.num + (c.max ? sep + c.max : '') : ''].filter(Boolean).join(' ');
        const col = RARITY.indexOf(c.rarity), k = setKey(c), sym = !dark && k ? 'set/' + low(k) : c.block || (dark && s) ? 'set/_block' : '';
        let w = 0; const skull = isStone(c) && !c.block && s && ready.get('set/_skull');               // Dungeon-Decks: Totenkopf statt Blockzeichen
        if (s) w = label(s, 376, 1008, 20, 215, 'right', { font: 'set', ink, rim, stroke: 1.4 });
        if (skull) g.drawImage(skull, 376 - w - 5 - 34, 982, 34, 34);
        const i = !skull && sym && ready.get(sym);
        if (i) {
            const iw = i.width / 4, kx = sym === 'set/_block' ? 1 : .529, x = 376 - w - 7 - iw * kx;
            g.drawImage(i, iw * col, 0, iw, i.height, x, 1000 - i.height * kx / 2, iw * kx, i.height * kx);
            if (sym === 'set/_block' && c.block) { g.font = `19px "${FONT.set}"`; g.textAlign = 'center'; g.fillStyle = rim; g.fillText(c.block, x + iw / 2, 1006); }
        }
        g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
        const line = (t, y, max) => { if (!t) return; let z = 17; const e = em('artist', t); if (e * z > max) z = max / e; g.font = `${z}px "${FONT.artist}"`; if (dark) { g.lineWidth = 2.4; g.strokeStyle = '#000'; g.strokeText(t, 396, y); } g.fillStyle = dark ? '#fff' : '#000'; g.fillText(t, 396, y); };
        if (c.artist) line((WORDS[c.lang] || WORDS.en).art + ': ' + c.artist, 1000, 215);
        line(c.copy, 1016, 215);
    }

    function front(c) {
        const s = c.style, key = c.type + (c.frame ? '-' + (c.frame) : ''), N = NAME[s][key] || NAME[s][c.type], ink = c.type === 'master' ? '#fff' : '#111', paper = c.type === 'master' ? '#111' : '#fff';
        put(frameFile(c), 30, 30, 690, 990); mark(c);
        // Ecke rechts oben: Emblem, Klassen oder Banner
        let off = emblem(c);
        if (off) { /* das Raid-Emblem belegt die Ecke */ }
        else if (c.type === 'hero') {
            if (s === 'cz' && c.frame === 'b') put('cz/hero-flag-b', 35, 29);
            if (c.classes.length > 1) { classRow(c, 679, 68, 76, 68); off = 68 * (c.classes.length - 2); } else c.classes.forEach(n => centre(classIcon(c, n), 647, s === 'ud' ? 90 : 97, s === 'ud' ? (CLASSES.includes(n) ? 120 : 112) : 118));
        } else if (c.type === 'equip') {
            const n = railClasses(c);
            if (s === 'ud' && c.rail) { const [y0, st] = c.rail === 10 ? [126, 51.6] : [128, 56.45]; n.forEach((x, i) => { if (c.classes.includes(x)) put(`ud/rail${c.rail}-` + low(x), 636, 30 + Math.round(y0 + st * i - st / 2)); }); }
            else if (s === 'cz' && c.rail) { if (c.rail === 12) put('cz/rail-bg', 653, 35); n.forEach((x, i) => { if (c.classes.includes(x)) put('cz/rail-' + low(x), 646, c.rail === 12 ? 35 + 51.7 * i : 131 + 50.8 * i); }); }
            if (c.side && !(s === 'cz' && c.rail === 12)) { banner(c); off = 55; }
        } else if (c.type === 'ally' && /^(a|h|ra|rh|b)$/.test(c.frame) && !(s === 'cz' && c.frame === 'b')) { /* Banner ist im Rahmen */ }
        else if (s === 'cz' && c.type === 'ally' && c.frame === 'b') banner({ ...c, side: 'b' });
        else if (s === 'cz' && c.type === 'ally' && c.frame === 's') { /* im Rahmen */ }
        else if (c.classes.length) { classRow(c, 679, 68, s === 'ud' ? 76 : 73, s === 'ud' ? 68 : 71); off = 70 * (c.classes.length - 1); }
        else if (c.side) { banner(c); off = c.side === 'b' ? 54 : 0; }
        if (s === 'cz' && c.type === 'master') put('cz/master-cost', 30, 29, 132, 137);
        label(c.name, N[0], N[1], N[2], N[3] - off + (c.type === 'hero' && isStone(c) && !c.classes.length ? 95 : 0));
        const cc = COST[s][key] || COST[s][c.type]; if (cc && c.cost !== '') number(c.cost, cc[0], cc[1], s === 'cz' && c.type === 'master' ? 58 : 55);
        // Typzeile
        const plate = s === 'cz' && ['ability', 'ally', 'equip', 'master'].includes(c.type) && (c.instant ? 'cz/instant' : c.basic ? 'cz/basic' : '');
        if (plate) { if (c.instant) put('cz/instant-border', 15, 26, 710, 999); put(plate, 15, 668, 114, 41); }
        if (two(c)) {
            const r1 = label(c.tag, 673.5, 691, 20, 280, 'right', { stroke: 3 }), r2 = label(c.tag2, 673.5, 720, 20, 280, 'right', { stroke: 3 });
            if (hide !== 'sub') label(typeText(c), 79.5, 691, 20, 580 - r1, 'left', { stroke: 3 }); label(c.sub2, 79.5, 720, 20, 580 - r2, 'left', { stroke: 3 });
        } else {
            const d = c.type === 'hero' && c.sub2 && !c.tag ? { ...c, tag: c.sub2 } : c;
            if (s === 'ud') types(d, c.type === 'ally' || c.type === 'master' ? 93 : c.type === 'equip' || c.type === 'hero' ? 92 : 91, 695, c.type === 'hero' ? 671 : c.type === 'equip' ? 662 : c.frame === 's' ? 670 : c.type === 'ally' ? 656 : 661, 25.4);
            else types(d, plate ? 147.5 : c.type === 'equip' ? 77 : 92.5, c.type === 'master' ? 700 : 696, 678, 25.4);
        }
        stats(c, false);
        // Text
        const icons = !!statR(c) || hasAtk(c), n = flavor(c.flavor || '', ink, icons ? 440 : 560);
        let bottom = n ? 965 - n * 20 - 5 : 962; if (icons) bottom = Math.min(bottom, 894);
        const T2 = two(c);
        body(c.text || '', { x: 48, r: 709, top: T2 ? 752 : 728, low: T2 ? 795 : 771.5, bottom, size: 38, lh: 1.21, gap: .4 }, s, ink, paper);
        foot(c);
    }

    function extended(c) {
        const s = c.style, f = c.type === 'ally' ? '-' + base(c.frame) : '', [ny, tx, ty, by] = EXT[s][c.type];
        put(frameFile(c), 30, 30, 690, 990);
        if (c.type === 'equip') {
            const n = railClasses(c.rail ? c : { ...c, rail: 10 });
            if (s === 'ud') { const nine = c.rail === 9; n.forEach((x, i) => { const cx = Math.round((nine ? 153 : 115) + 54.45 * i) + 30; if (c.classes.includes(x)) put((nine ? 'ud/strip9-' : 'ud/strip10-') + low(x), cx - 30, 761); else { g.globalAlpha = .35; centre('ud/class-' + low(x), cx, 783, 50); g.globalAlpha = 1; } }); }
            else CLASSES_NEW.forEach((x, i) => { if (c.classes.includes(x)) put('cz/rail-' + low(x), 646, 35 + 51.7 * i); });
        } else if (s === 'ud') {
            if (c.type === 'ally' && /^(a|h|b)$/.test(base(c.frame))) { /* Banner ist im Rahmen */ }
            else if (c.classes.length) classRow(c, 683, 787, 62, 56); else if (c.side) banner(c, 658, 748);
        } else classRow(c, 679, c.type === 'ability' ? 637 : 787, 73, 71);
        const mid = s === 'cz' || c.type !== 'equip' ? 375 : 375;
        label(c.name, mid, ny, s === 'ud' ? 32.5 : 31, 420 - (c.classes.length > 1 && c.type !== 'equip' ? 56 * (c.classes.length - 1) : 0), 'center');
        const cc = COST[s]['ea-' + c.type + f]; if (cc && c.cost !== '') number(c.cost, cc[0], cc[1], s === 'ud' ? 48 : c.type === 'equip' ? 40 : 52);
        types(c, tx, ty, s === 'cz' && c.type === 'ally' && /^(a|h|s)$/.test(base(c.frame)) ? 627 : 662, 25);
        stats(c, true);
        const icons = !!statR(c) || hasAtk(c);
        body(c.text || '', { x: 48, r: 709, top: by, low: by, bottom: icons ? 942 : 966, size: s === 'cz' && c.type !== 'ally' ? 36 : icons ? 24 : 28, lh: 1.13, gap: .14 }, s, '#111', '#fff');
        foot(c);
    }

    // Heldenrückseite: Leiste mit Leben, Name und Banner; Text (Deckbau-Regeln …) in einem hellen Feld darunter
    function back(c) {
        const ud = c.style === 'ud', b = { x: 154, r: 650, size: 21, lh: 1.1, gap: .4 }; let up = 0;
        const text = (c.text || '').trim();
        if (text) {
            const ps = parse(text, c.style), ls = ps.map(p => wrap(p, (b.r - b.x) / b.size, em('text', ' '))), n = ls.reduce((a, l) => a + l.length, 0);
            up = Math.min(600, Math.max(0, Math.round((n - 1) * b.size * b.lh + (ls.length - 1) * b.size * b.gap + b.size + 24 - 34)));
            const y = 985 - up, gr = g.createLinearGradient(30, 0, 100, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.84)');
            g.fillStyle = gr; g.fillRect(30, y, 690, 1020 - y);
        }
        if (ud) {
            const i = ready.get(frameFile(c)); if (i) g.drawImage(i, 0, 0, 690, up ? 128 : 150, 30, 870 - up, 690, up ? 128 : 150);
            if (c.hp !== '') { put('ud/back-health', 190, 886 - up); number(c.hp, 213, 923 - up, 56); }
            label(c.name, 312, 958 - up, 25.4, 262);
        } else {
            const i = ready.get(frameFile(c)), y = 843 - up; if (i) g.drawImage(i, 30, y);
            if (!text) { g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(30, 1000, 690, 20); g.restore(); }
            if (c.frame === 'b') put('cz/back-flag-b', 584, y);
            if (c.classes.length > 1) c.classes.slice(0, 2).forEach((n, j) => centre(classIcon(c, n), 92 + j * 60, y + 52, 70)); else c.classes.forEach(n => centre(classIcon(c, n), 116, y + 52, 86));
            if (c.hp !== '') number(c.hp, 213, y + 47, 52);
            label(c.name, 310, y + 84, 25, 245);
        }
        if (text || hide === 'text') body(text, { ...b, top: 994 - up, low: 994 - up, bottom: 1022 }, c.style, '#111', '#fff');
    }

    // Wo steht was? Für die Bedienung auf der Karte: Zahlen [x, y, Radius], Zeilen { x, y (Mitte), size, w, align, font }
    function spots(c) {
        const s = c.style, key = c.type + (c.frame ? '-' + c.frame : ''), N = {}, T = {}, ea = isEA(c), bk = isBack(c), f = c.type === 'ally' ? '-' + base(c.frame) : '';
        const line = (x, y, size, w, align = 'left', font = 'name') => ({ x, y: y - size * .3, size, w, align, font });
        if (bk) { N.hp = s === 'ud' ? [213, 923, 34] : [213, 890, 34]; T.name = s === 'ud' ? line(312, 958, 25.4, 262) : line(310, 927, 25, 245); return { N, T }; }
        if (ea) {
            const [ny, tx, ty] = EXT[s][c.type], w = s === 'ud' ? 32.5 : 31; T.name = line(165, ny, w, 420, 'center'); T.sub = line(tx, ty, 25, 340); T.tag = line(470, ty, 25, 192, 'right');
            const cc = COST[s]['ea-' + c.type + f]; if (cc) N.cost = [cc[0], cc[1], 34];
        } else {
            const M = NAME[s][key] || NAME[s][c.type], cc = COST[s][key] || COST[s][c.type]; T.name = line(M[0], M[1], M[2], M[3] - 40); if (cc) N.cost = [cc[0], cc[1], 42];
            if (two(c)) { T.sub = line(79.5, 691, 20, 330); T.sub2 = line(79.5, 720, 20, 330); T.tag = line(425, 691, 20, 248.5, 'right'); T.tag2 = line(425, 720, 20, 248.5, 'right'); }
            else { const y = s === 'ud' ? 695 : c.type === 'master' ? 700 : 696, x = s === 'cz' && (c.instant || c.basic) ? 147 : 92; T.sub = line(x, y, 25.4, 365); if (!['quest', 'location'].includes(c.type)) T[c.type === 'hero' ? 'sub2' : 'tag'] = line(465, y, 25.4, 197, 'right'); }
            T.flavor = { x: 155, y: 946, size: 21, w: 440, h: 62, align: 'center', font: 'flavor' };
        }
        const r = statR(c) || (['hero', 'master', 'ally'].includes(c.type) || isTotem(c) ? ['health'] : c.type === 'location' && /Battleground|Objective|Arena|Schlachtfeld|Ziel/i.test(c.sub) ? ['capacity'] : null);
        if (['ally', 'master'].includes(c.type) || c.type === 'equip' && c.strike !== '' || c.type === 'ability' && isTotem(c) && c.style === 'cz' || c.atk !== '' && ['hero', 'equip', 'ability'].includes(c.type)) N.atk = ea ? [67, 981, 36] : [79.5, 968.5, 40];
        if (r) N[{ health: 'hp', capacity: 'cap' }[r[0]] || r[0]] = ea ? [684, 981, 36] : r[0] === 'capacity' ? [659, 966, 42] : [668, 963, 40];
        T.set = { x: 130, y: 1000, size: 20, w: 250, align: 'right', font: 'set' }; T.artist = line(396, 1000, 17, 200, 'left', 'artist'); T.copy = line(396, 1016, 17, 200, 'left', 'artist');
        return { N, T };
    }
    // Symbol als Bild für den Texteditor (gezeichnete Symbole; Bild-Symbole kommen direkt aus forge/)
    const symUrl = new Map();
    function symSrc(k, style) {
        const s = symbol(k, style); if (!s) return null; if (s.img) return { w: s.w, src: DIR + s.img + '.webp' };
        const id = s.k; if (!symUrl.has(id)) { const cv = document.createElement('canvas'), z = 96, old = g; cv.width = Math.ceil(s.w * z); cv.height = z; g = cv.getContext('2d'); drawSymbol(s, 0, z * .8, z, '#111', '#fff'); g = old; symUrl.set(id, cv.toDataURL()); }
        return { w: s.w, src: symUrl.get(id) };
    }

    // Artwork: füllt sein Fenster, verschiebbar (x, y von −1 bis 1), zoombar (z ab 1), drehbar (rot in Grad) und spiegelbar (flip, flipV)
    const artBox = c => isBack(c) || isEA(c) ? [30, 30, 690, 990] : c.style === 'ud' ? [30, 87, 690, 585] : [30, 92, 690, 580];
    // Gedreht wird um die Mitte des Fensters; das Bild wächst dabei so weit mit, dass nie eine leere Ecke bleibt.
    // ow, oh = Überstand entlang der Bildachsen, um so viel lässt es sich verschieben
    function artFit(c, iw, ih) {
        const [x, y, w, h] = artBox(c), a = c.art || {}, r = (a.rot || 0) * Math.PI / 180, co = Math.abs(Math.cos(r)), si = Math.abs(Math.sin(r)), bw = w * co + h * si, bh = w * si + h * co;
        const k = Math.max(bw / iw, bh / ih) * (a.z || 1) * (r ? 1.003 : 1), dw = iw * k, dh = ih * k, ow = dw - bw, oh = dh - bh;
        return { r, dw, dh, ow, oh, cx: x + w / 2, cy: y + h / 2, ox: -ow / 2 * (a.x || 0), oy: -oh / 2 * (a.y || 0) };
    }
    // Farbregler als eine Farbmatrix: Farbton, Sättigung, Wärme, Helligkeit, Kontrast (selbst gerechnet, ctx.filter fehlt in Safari)
    function artMatrix(a) {
        if (!['hue', 'sat', 'bri', 'con', 'warm'].some(k => a[k])) return null;
        const L = [.2126, .7152, .0722], mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
        const t = (a.hue || 0) * Math.PI / 180, co = Math.cos(t), si = Math.sin(t), s = 1 + (a.sat || 0) / 100, w = (a.warm || 0) / 100, b = 1 + (a.bri || 0) / 100 * .6, n = a.con || 0, k = 1 + n / 100 * (n > 0 ? 1 : .7);
        const HUE = [[-.213, -.715, .928], [.143, .140, -.283], [-.787, .715, .072]], gray = [.213, .715, .072];
        const H = [0, 1, 2].map(i => [0, 1, 2].map(j => gray[j] + co * ((i === j) - gray[j]) + si * HUE[i][j])), S = [0, 1, 2].map(i => [0, 1, 2].map(j => L[j] * (1 - s) + (i === j ? s : 0)));
        const gain = [1 + .2 * w, 1 + .03 * w, 1 - .26 * w].map(v => v * b * k);
        return { m: mul(S, H).map((r, i) => r.map(v => v * gain[i])), o: 127.5 * (1 - k) };
    }
    let artCv = null;
    function drawArt(img, q, c, scale) {
        const a = c.art || {}, f = artFit(c, q[2], q[3]), M = artMatrix(a), [x, y, w, h] = artBox(c);
        const put = t => { t.save(); t.translate(f.cx, f.cy); t.rotate(f.r); t.translate(f.ox, f.oy); t.scale(a.flip ? -1 : 1, a.flipV ? -1 : 1); t.drawImage(img, ...q, -f.dw / 2, -f.dh / 2, f.dw, f.dh); t.restore(); };
        if (!M) put(g);
        else {
            artCv = artCv || document.createElement('canvas'); const cw = artCv.width = Math.ceil(w * scale), ch = artCv.height = Math.ceil(h * scale), t = artCv.getContext('2d', { willReadFrequently: true });
            t.imageSmoothingQuality = 'high'; t.setTransform(scale, 0, 0, scale, -x * scale, -y * scale); put(t);
            try {
                const D = t.getImageData(0, 0, cw, ch), d = D.data, [[a0, a1, a2], [b0, b1, b2], [c0, c1, c2]] = M.m, o = M.o;
                for (let i = 0; i < d.length; i += 4) { const R = d[i], G = d[i + 1], B = d[i + 2]; d[i] = a0 * R + a1 * G + a2 * B + o; d[i + 1] = b0 * R + b1 * G + b2 * B + o; d[i + 2] = c0 * R + c1 * G + c2 * B + o; }
                t.putImageData(D, 0, 0);
            } catch (e) {}                                                          // index.html direkt geöffnet: Bildpunkte gesperrt, Farben bleiben wie sie sind
            g.drawImage(artCv, x, y, cw / scale, ch / scale);
        }
        if (a.vig) {                                                                // dunkler Rand
            const R = Math.hypot(w, h) / 2, v = g.createRadialGradient(f.cx, f.cy, R * .38, f.cx, f.cy, R * .98); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a.vig / 100 * .95})`);
            g.fillStyle = v; g.fillRect(x, y, w, h);
        }
    }
    const round = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

    // Stempel neben Set und Nummer (nur im Spiel, c.stamp = { ink: Farbe, t: Wort }): volle Druckfarbe, leicht schräg, abgenutzt.
    // Steht flach in der Goldleiste; mit Künstlerzeile rückt er kleiner etwas höher, damit sie lesbar bleibt
    function stamp(c) {
        const e = c.stamp, z = 3, w0 = 260, h0 = 70, cv = document.createElement('canvas'), s = cv.getContext('2d'); cv.width = w0 * z; cv.height = h0 * z;
        const font = `22px "${FONT.set}"`, sp = 1.5; s.scale(z, z); s.font = font; if ('letterSpacing' in s) s.letterSpacing = sp + 'px';
        const w = s.measureText(e.t).width - sp + 26, h = 33, credit = c.artist || c.copy, x = c.set || c.num ? 388 + w / 2 * (credit ? .8 : 1) : W / 2, y = credit ? 973 : 997, m = credit ? .8 : 1;
        s.translate(w0 / 2, h0 / 2); s.rotate(-.045);
        const box = (d, r) => { s.beginPath(); s.roundRect(-w / 2 + d, -h / 2 + d, w - 2 * d, h - 2 * d, r); };
        s.fillStyle = '#fff'; box(-1.8, 6.5); s.fill(); s.fillStyle = e.ink; box(0, 5); s.fill(); s.lineWidth = 1.3; s.strokeStyle = 'rgba(255,255,255,.9)'; box(3.4, 2.5); s.stroke();
        s.fillStyle = '#fff'; s.textAlign = 'left'; s.textBaseline = 'alphabetic'; s.fillText(e.t, -w / 2 + 13, 7.9);
        s.setTransform(z, 0, 0, z, 0, 0); s.globalCompositeOperation = 'destination-out'; let q = 11; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
        for (let i = 0; i < 1000; i++) { s.fillStyle = `rgba(0,0,0,${R() * .75})`; s.beginPath(); s.arc(R() * w0, R() * h0, .3 + R() * .9, 0, 7); s.fill(); }
        g.drawImage(cv, x - w0 * m / 2, y - h0 * m / 2, w0 * m, h0 * m);
    }

    let queue = Promise.resolve();
    async function paint(canvas, c, o) {
        c = { ...c }; const H0 = o.hide || ''; if (H0 && H0 !== 'text') c[H0] = '';
        await loadFonts(); await Promise.all(needs(c).map(load));
        const px = Math.round(o.px || W), k = px / W; const ph = Math.round(px * H / W); if (canvas.width !== px || canvas.height !== ph) { canvas.width = px; canvas.height = ph; }
        hide = H0; g = canvas.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
        g.save(); round(0, 0, W, H, 40); g.clip(); g.fillStyle = c.edge === 'g' ? GOLD : '#000'; g.fillRect(0, 0, W, H);
        if (c.edge === 'g' && !isStone(c)) { round(21, 21, 708, 1008, 43); g.fillStyle = '#050201'; g.fill(); }      // Raid-Decks: dünne schwarze Linie im Goldrand, Dungeon-Decks ohne
        g.save(); round(30, 30, 690, 990, 34); g.clip();
        const [ax, ay, aw, ah] = artBox(c), img = o.art, cr = c.art && c.art.crop;
        g.save(); g.beginPath(); g.rect(ax, ay, aw, ah); g.clip();
        if (img && (img.naturalWidth || img.width)) {
            const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, q = cr ? [cr[0] * iw, cr[1] * ih, cr[2] * iw, cr[3] * ih] : [0, 0, iw, ih];
            drawArt(img, q, c, k);
        } else {                                                                    // noch kein Bild: ruhiger, warmer Verlauf
            const gr = g.createRadialGradient(375, ay + ah * .42, 20, 375, ay + ah * .45, aw * .8); gr.addColorStop(0, '#5a4022'); gr.addColorStop(.55, '#2a1c10'); gr.addColorStop(1, '#0f0a06');
            g.fillStyle = gr; g.fillRect(ax, ay, aw, ah);
        }
        g.restore();
        if (isBack(c)) back(c); else if (isEA(c)) extended(c); else front(c);
        if (c.stamp && !isBack(c)) stamp(c);
        g.restore(); g.restore();
        return canvas;
    }
    return {
        W, H, GOLD, RAID, DUNGEON, MARKS, emblems, marks, isStone, CLASSES, CLASSES_NEW, DAMAGE, RARITY, SETS, FRAMES, EA, autoBold, spots, symSrc, textBox: () => box, RAILS, TYPES, FONT, WORDS, low, fix, two, isBack, isEA, frameFile, artBox, artFit, typeText, typeWord, setKey, railClasses, needs, symbol, load,
        // nacheinander zeichnen (gemeinsamer Zeichenkontext)
        draw: (canvas, c, o = {}) => queue = queue.catch(() => {}).then(() => paint(canvas, c, o)),
        preload: () => loadFonts(),
    };
})();
