let _cfgImgPath = "AZEROTH-{id}-EA.png";
// Kartenbilder je Set in cards/<set>…: "<set> big" (sehr hoch aufgelöst, 1432 px), "<set>" (Zoom, 716 px), "<set> small"
// (Hand/Spielfeld/Deck Builder, 358 px), "<set> scans" / "<set> scans small" (fotografierte Originalkarten, 745/372 px,
// ohne Extended Art). Dateien überall: "<PRÄFIX>-<Nr> <Kartenname>[ (EA)| (Back)].webp" (cardImgBase), z. B.
// "AZEROTH-100 Lobotomize (EA).webp", Heldenrückseite "AZEROTH-1 Boris Brightbeard (Back).webp".
const SET_IMG = { 1: ['azeroth', 'AZEROTH'], 2: ['dark portal', 'DARK PORTAL'], 3: ['outland', 'OUTLAND'], 4: ['onyxia treasure', 'ONYXIA'], 5: ['molten core treasure', 'MOLTEN CORE'], 6: ['legion', 'LEGION'], 7: ['betrayer', 'BETRAYER'], 8: ['illidan', 'ILLIDAN'], 9: ['drums', 'DRUMS'], 10: ['gladiator', 'GLADIATORS'], 11: ['honor', 'HONOR'], 12: ['scourgewar', 'SCOURGEWAR'], 13: ['wrathgate', 'WRATHGATE'], 14: ['icecrown', 'ICECROWN'], 15: ['grand melee', 'GRAND MELEE'], 16: ['magtheridon treasure', 'MAGTHERIDON'], 17: ['black temple treasure', 'BLACK TEMPLE'], 18: ['naxxramas treasure', 'NAXXRAMAS'], 19: ['citadel treasure', 'CITADEL'], 20: ['death knight starter', 'KNIGHT'], 21: ['drums crafted', 'DRUMS CRAFTED'], 22: ['bc crafted', 'BC CRAFTED'], 23: ['gladiator crafted', 'GLADIATORS CRAFTED'], 24: ['honor crafted', 'HONOR CRAFTED'], 25: ['scourgewar crafted', 'SCOURGEWAR CRAFTED'], 26: ['wrathgate crafted', 'WRATHGATE CRAFTED'], 27: ['icecrown crafted', 'ICECROWN CRAFTED'], 28: ['winter veil', 'WINTER VEIL'], 29: ['darkmoon faire', 'DARKMOON FAIRE'], 30: ['worldbreaker', 'WORLDBREAKER'], 31: ['class', 'CLASS'], 33: ['black temple raid', 'BLACK TEMPLE RAID'], 34: ['drums starter', 'DRUMS STARTER'], 35: ['worldbreaker crafted', 'WORLDBREAKER CRAFTED'], 36: ['badge', 'BADGE'], 37: ['icecrown badge', 'ICECROWN BADGE'], 38: ['scourgewar badge', 'SCOURGEWAR BADGE'], 39: ['wrathgate badge', 'WRATHGATE BADGE'], 40: ['worldbreaker badge', 'WORLDBREAKER BADGE'], 41: ['bc promo', 'BC PROMO'], 42: ['cat promo', 'CAT PROMO'], 43: ['wotlk promo', 'WOTLK PROMO'], 44: ['holiday', 'HOLIDAY'], 45: ['blizzcon', 'BLIZZCON'], 46: ['onyxia raid', 'ONYXIA RAID'], 47: ['onyxia event', 'ONYXIA EVENT'], 48: ['molten core raid', 'MOLTEN CORE RAID'], 49: ['deadmines dungeon', 'DEADMINES'], 50: ['shadowfang keep dungeon', 'SHADOWFANG KEEP'], 51: ['scarlet monastery dungeon', 'SCARLET MONASTERY'], 52: ['dungeon treasure', 'DUNGEON TREASURE'], 53: ['wailing caverns dungeon', 'WAILING CAVERNS'], 54: ['scholomance dungeon', 'SCHOLOMANCE'], 55: ['elements', 'ELEMENTS'], 56: ['twilight', 'TWILIGHT'], 57: ['throne', 'THRONE'], 58: ['crown', 'CROWN'], 59: ['tomb', 'TOMB'], 60: ['ancients', 'ANCIENTS'], 61: ['betrayal', 'BETRAYAL'], 62: ['aspects treasure', 'ASPECTS TREASURE'], 63: ['timewalkers', 'TIMEWALKERS'], 64: ['timewalkers justice', 'TIMEWALKERS JUSTICE'], 65: ['timewalkers crafted', 'TIMEWALKERS CRAFTED'], 66: ['aftermath justice', 'AFTERMATH JUSTICE'], 67: ['aftermath crafted', 'AFTERMATH CRAFTED'], 68: ['alliance dk', 'ALLIANCE DK'], 69: ['alliance druid', 'ALLIANCE DRUID'], 70: ['alliance hunter', 'ALLIANCE HUNTER'], 71: ['alliance mage', 'ALLIANCE MAGE'], 72: ['alliance paladin', 'ALLIANCE PALADIN'], 73: ['alliance priest', 'ALLIANCE PRIEST'], 74: ['alliance rogue', 'ALLIANCE ROGUE'], 75: ['alliance shaman', 'ALLIANCE SHAMAN'], 76: ['alliance warlock', 'ALLIANCE WARLOCK'], 77: ['alliance warrior', 'ALLIANCE WARRIOR'], 78: ['horde dk', 'HORDE DK'], 79: ['horde druid', 'HORDE DRUID'], 80: ['horde hunter', 'HORDE HUNTER'], 81: ['horde mage', 'HORDE MAGE'], 82: ['horde paladin', 'HORDE PALADIN'], 83: ['horde priest', 'HORDE PRIEST'], 84: ['horde rogue', 'HORDE ROGUE'], 85: ['horde shaman', 'HORDE SHAMAN'], 86: ['horde warlock', 'HORDE WARLOCK'], 87: ['horde warrior', 'HORDE WARRIOR'], 88: ['hogger', 'HOGGER'], 89: ['murkdeep', 'MURKDEEP'], 90: ['jaina', 'JAINA'], 91: ['elderlimb', 'ELDERLIMB'], 92: ['sylvanas', 'SYLVANAS'], 93: ['winter veil 2011', 'WINTER VEIL'], 94: ['reign', 'REIGN'], 95: ['caverns treasure', 'CAVERNS TREASURE'], 96: ['strand', 'STRAND'], 97: ['warsong', 'WARSONG'], 98: ['mists', 'MISTS'], 99: ['arena', 'ARENA'], 104: ['magtheridon raid', 'MAGTHERIDON RAID'], 100: ['naxxramas raid', 'NAXXRAMAS RAID'], 101: ['black temple raid', 'BLACK TEMPLE RAID'], 102: ['citadel raid', 'CITADEL RAID'], 103: ['caverns raid', 'CAVERNS RAID'] };
const SET_IMG_PREFIX = { 2: 'DARKPORTAL', 3: 'OUTLAND', 4: 'ONYXIA', 5: 'MOLTENCORE' };   // alte Ablage cards/<PRÄFIX>-<Nr>.png (Rückfall)
// Einstellung Kartenbilder: 'edited' Normal, 'scans' Original-Scans, 'hq' Normal + High Resolution (Zoom aus "<set> big").
// Nötig ist nur der Ordner "<set>" – alle anderen sind optional, fehlende Bilder fallen auf die vorhandenen zurück.
const IMG_STYLE_KEY = 'wow_tcg_img_style';
// Bildqualität je Bereich: Handkarten (auch Listen, Deck-Builder), Karten im Spiel, große Zoom-Karte (auch Booster).
// 'small' = "<set> small" (358 px), 'norm' = "<set>" (716 px), 'big' = "<set> big" (1432 px; Scans: es gibt nur klein/normal)
const IMG_Q_KEYS = { hand: 'wow_tcg_img_q_hand', field: 'wow_tcg_img_q_field', zoom: 'wow_tcg_img_q_zoom' };
const IMG_Q_DEF = { hand: 'small', field: 'small', zoom: 'norm' };
// Frühere Einstellung (ein Wert für alles) einmalig übernehmen: "hq" = große Zoom-Karte, "small" = überall kleine Bilder
try {
    const old = localStorage.getItem(IMG_STYLE_KEY);
    if (old === 'hq') localStorage.setItem(IMG_Q_KEYS.zoom, 'big');
    if (old === 'small') Object.values(IMG_Q_KEYS).forEach(k => localStorage.setItem(k, 'small'));
    if (old === 'hq' || old === 'small') localStorage.setItem(IMG_STYLE_KEY, 'edited');
} catch (e) {}
const imgStyle = () => { try { return localStorage.getItem(IMG_STYLE_KEY) || 'edited'; } catch (e) { return 'edited'; } };
const useScans = () => imgStyle() === 'scans';
function imgQ(area) {
    try { const v = localStorage.getItem(IMG_Q_KEYS[area]); return ['small', 'norm', 'big'].includes(v) ? v : IMG_Q_DEF[area]; } catch (e) { return IMG_Q_DEF[area]; }
}
// Kartenname als Dateiname: Akzente weg, ’ → ', : → ' -', / → '-', "?*<>| weg, " . . ." → "...", Punkte/Leerzeichen am Ende weg
const imgFileName = name => name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'").replace(/:/g, ' -').replace(/\//g, '-')
    .replace(/["?*<>|]/g, '').replace(/ \. \. \./g, '...').replace(/\s+/g, ' ').replace(/[. ]+$/, '').trim();
const cardImgBase = cd => `${SET_IMG[cd.set || 1][1]}-${cd.set ? cd.num : cd.id} ${imgFileName(cd.imgName || cd.name)}`;
const IMG_SUF = { '': '', '-EA': ' (EA)', '-Back': ' (Back)' };
// Optionale Ordner, die es nicht gibt (beim Start einmal geprüft): werden dann gar nicht erst angefragt
const IMG_DIR_MISSING = new Set();
function probeImageDirs(done) {
    let open = 0;
    const finish = () => { if (--open === 0 && done) done(); };
    // Probe: die ersten drei Karten je Set (einzelne Bilder dürfen fehlen, ohne dass der Ordner als fehlend gilt) – ein Durchlauf
    // über alle Karten statt einer je Set (beim Start ~100 × alle Karten)
    const firstsBySet = {};
    for (const k of Object.getOwnPropertyNames(CARDS)) { const c = CARDS[k];   // auch nicht aufzählbare Raid-Karten (cards18.js)
        if (!c.isToken && !c.scanOnly && (c.set ? c.num : c.id) <= 3) (firstsBySet[c.set || 1] = firstsBySet[c.set || 1] || []).push(c); }
    for (const [set, [dir, pre]] of Object.entries(SET_IMG)) {
        const firsts = firstsBySet[+set] || []; if (!firsts.length) continue;
        const ed = firsts.map(c => `${cardImgBase(c)}.webp`), ea = [...ed, ...firsts.map(c => `${cardImgBase(c)}${IMG_SUF['-EA']}.webp`)];   // manche Sets liegen online nur als Extended Art
        const tries = { [dir]: ea, [dir + ' small']: ea, [dir + ' big']: ea, [dir + ' scans']: ed, [dir + ' scans small']: ed };
        for (const [folder, files] of Object.entries(tries)) {
            if (typeof IMG_DIRS !== 'undefined' && !IMG_DIRS.includes(folder)) { IMG_DIR_MISSING.add(folder); continue; }   // laut js/imgindex.js nicht vorhanden
            open++; let k = 0; const img = new Image();
            img.onload = finish;
            img.onerror = () => { if (++k < files.length) img.src = imgV(encodeURI(`cards/${folder}/${files[k]}`)); else { IMG_DIR_MISSING.add(folder); finish(); } };
            img.src = imgV(encodeURI(`cards/${folder}/${files[0]}`));
        }
    }
    if (open === 0 && done) done();                                                       // nichts zu prüfen
}
// Menü: Optionen ohne Bilder sperren (Grundlage: Set 1). Ist die gewählte Option nicht installiert, gilt "Normal".
function updateImgStyleOptions() {
    const av = optImgAvail();
    // Gewählte Option nicht installiert (z. B. Paket nur mit Scans): erste vorhandene nehmen
    if (av.style[imgStyle()] === false) {
        const pick = ['edited', 'scans'].find(k => av.style[k]);
        if (pick) { try { localStorage.setItem(IMG_STYLE_KEY, pick); } catch (e) {} if (G) render(); }
    }
    // Qualitätsstufen: nicht installierte sind in den Optionen gesperrt (fehlt die gewählte, nimmt das Spiel die nächstbeste)
    if (typeof MM !== 'undefined' && MM.el && !MM.el.querySelector('.mm-opt').hidden) optRender();
}
// Token-Bilder: "Tokens small/<Name>.webp" (Hand/Spielfeld), "Tokens/<Name>.webp" (große Vorschau).
// Auf GitHub liegen nur diese Tokens (Whitelist am Ende von .gitignore) – neue Einträge dort ergänzen.
const TOKEN_IMG = { 17201: 'Onyxian Whelp', 17401: 'Firesworn', 17402: 'Flamewaker', 17403: 'Flamewaker Elite', 17404: 'Flamewaker Healer', 17405: 'Flamewaker Protector', 17406: 'Son of Flame', 17407: 'Flamewaker Priest', 17408: 'Core Rager', 17409: 'Lava Spawn', 9001: 'Mechanical Yeti', 9002: 'Tooga', 9003: 'Charlotte', 9004: 'Peasant', 9005: 'Dwarf', 9101: 'Mechanical Dragonling', 9102: 'Wisp', 9103: 'Misha', 9105: 'Hogger', 9107: 'Spirit Guide',
    9104: 'Earth Elemental', 9106: 'Draenei Survivor', 9201: 'Treant', 9202: 'Fire Elemental', 9203: 'Boar', 9204: 'Ringo', 9401: 'Skeleton',
    9501: 'Fel Reaver', 9502: 'Chicken', 9503: 'Mechanical Chicken', 9601: 'Snake', 9602: 'Bear', 9603: 'Naga', 9604: 'Naga Distiller', 9605: 'Bessy',
    3652: 'Flame of Azzinoth 1', 3653: 'Flame of Azzinoth 2', 3655: 'Snake', 3656: 'Dwarf', 3657: 'Undead - Champion Deck', 9801: 'Felhunter Demon', 9802: 'Peasant',
    9804: 'Pandaren', 9805: 'Halaani', 9901: 'Treant - Champion Deck', 9906: 'Arena Gladiator', 10505: 'Wolf', 11501: 'Ghoul - Champion Deck', 11503: 'Spirit Wolf',
    11504: 'Blighthound', 12501: 'Treant - Champion Deck', 12504: 'Spider - Wrathgate', 12505: 'Father Kamaros - Wrathgate', 13502: 'Treant - Champion Deck', 18101: 'Defias Thug' };
// Bild-Adressen, die schon einmal fehlten (404), nicht erneut anfragen: Extended Art u. a. fehlen bei manchen Karten,
// sonst probiert jede neu gezeichnete Karte dieselben Dateien wieder durch
const IMG_BAD = new Set();
const imgKey404 = u => { try { return decodeURI(new URL(u, location.href).pathname); } catch (e) { return u; } };
function imgFailed(url) { if (url) IMG_BAD.add(imgKey404(url)); }
window.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.src) imgFailed(t.src); }, true);
// q: Qualitätsstufe ('small' | 'norm' | 'big'); ohne Angabe die Einstellung des Bereichs (Zoom-Modi: Zoom, sonst Handkarten)
function getImageCandidates(id, mode = 'ea', q) {
    if (cuIsFree(id)) return [cuFreeImg(id)];
    if (CU.is(id)) { const own = cuImg(id, mode === 'back' && CARDS[id].type === 'Hero'), l = CU.isOwn(id) ? ['data:,'] : getImageCandidates(CARDS[id].upgradedFrom, mode, q); return own ? [own, ...l] : l; }   // angepasste Karte: eigenes Bild (customcards_ui.js)
    const all = imageCandidatesAll(id, mode, q), ok = all.filter(u => !IMG_BAD.has(imgKey404(u)));
    return ok.length ? ok : all.slice(-1);
}
// Welche Karten eine Extended Art haben (js/imgindex.js, erzeugt von bin/imgindex.sh): ohne EA wird die EA-Datei
// gar nicht erst angefragt (spart je Karte und Größe einen 404). Ohne Index: wie bisher erst EA probieren.
const IMG_EA_SET = {};
function hasEA(dir, num) {
    if (typeof IMG_EA === 'undefined' || !(dir in IMG_EA)) return true;
    let s = IMG_EA_SET[dir];
    if (!s) {
        s = IMG_EA_SET[dir] = new Set();
        for (const r of IMG_EA[dir].split(',')) { if (!r) continue; const [a, b] = r.split('-').map(Number); for (let n = a; n <= (b || a); n++) s.add(n); }
    }
    return s.has(+num);
}
// High-Res-Zoom (Optionen → Darstellung): nur die große Zoom-Karte lädt "<set> big" (1432 px) – 'ea' Extended Art (ohne EA:
// normales Bild), 'nr' normales Bild, 'off' wie bisher (Scan bzw. Zoom-Qualität). Fehlt das Bild oder lädt es nicht, bleibt
// die Zoom-Karte beim bisherigen Bild (Liste in renderer.js dahinter). Auf Cloudflare sagt IMG_HR (js/imgindex.js von
// bin/cfdeploy.js), welche Karten ein High-Res-Bild haben (Bilder im R2-Bucket, IMG_HR_BASE); lokal gilt der Ordner "<set> big" samt IMG_EA.
const IMG_HR_KEY = 'wow_tcg_img_hr';
const imgHr = () => { try { const v = localStorage.getItem(IMG_HR_KEY); return v === 'ea' || v === 'nr' ? v : 'off'; } catch (e) { return 'off'; } };
const IMG_HR_SET = {};
function hrHas(dir, num, kind) {
    if (typeof IMG_HR === 'undefined') return !IMG_DIR_MISSING.has(dir + ' big') && (kind !== 'ea' || hasEA(dir, num));
    const r = IMG_HR[dir] && IMG_HR[dir][kind]; if (!r) return false;
    let s = IMG_HR_SET[dir + '|' + kind];
    if (!s) {
        s = IMG_HR_SET[dir + '|' + kind] = new Set();
        for (const p of r.split(',')) { if (!p) continue; const [a, b] = p.split('-').map(Number); for (let n = a; n <= (b || a); n++) s.add(n); }
    }
    return s.has(+num);
}
// back: Heldenrückseite (Zoom zeigt sie neben der Vorderseite)
const langScan = id => typeof cardLangScan === 'function' && cardLangScan(id);              // übersetzte Karten gibt es nur als Scan (cardlang.js)
function hrCandidates(id, variant = imgHr(), back = false) {
    if (CU.is(id) || cuIsFree(id) || langScan(id)) return [];
    const cd = CARDS[id];
    if (variant === 'off' || !cd || cd.isToken || TOKEN_IMG[id]) return [];
    const si = SET_IMG[cd.set || 1]; if (!si) return [];
    const [dir] = si, num = cd.set ? cd.num : id, base = cardImgBase(cd);
    const root = typeof IMG_HR_BASE !== 'undefined' ? IMG_HR_BASE : 'cards/';                // Cloudflare: R2 über /hr/ (bin/cfdeploy.js)
    const f = suf => encodeURI(`${root}${dir} big/${base}${suf}.webp`);
    if (back) return hrHas(dir, num, 'b') ? [f(IMG_SUF['-Back'])] : [];
    const out = [];
    if (variant === 'ea' && cd.type !== 'Hero' && hrHas(dir, num, 'ea')) out.push(f(IMG_SUF['-EA']));
    if (hrHas(dir, num, 'n')) out.push(f(''));
    return out.filter(u => !IMG_BAD.has(imgKey404(u)));
}
// Bildstil für Hand und Spielfeld (Optionen → Darstellung, getrennt vom HD-Zoom, Nutzer 15.12.2026): 'nr' normales bearbeitetes Bild, 'ea' Extended Art
// (ohne EA: normales Bild), statt der Scans. Online liegen "<set> small" (358 px) und "<set>" (716 px) dafür ebenfalls im R2-Bucket
// (bin/hrupload.js, Index IMG_HR[Ordner].s… / .m…); lokal die Ordner selbst. q: Qualitätsstufe, back: Heldenrückseite.
// Liefert [] bei 'off' – dann wie bisher (Scans bzw. Kartenbilder-Einstellung).
const IMG_FIELD_KEY = 'wow_tcg_img_field';
const imgField = () => { try { const v = localStorage.getItem(IMG_FIELD_KEY); return v === 'ea' || v === 'nr' ? v : 'off'; } catch (e) { return 'off'; } };
function hrStyleCandidates(id, q, back = false) {
    if (langScan(id)) return [];
    const variant = imgField(), cd = CARDS[id];
    if (variant === 'off' || !cd || cd.isToken || TOKEN_IMG[id]) return [];
    const si = SET_IMG[cd.set || 1]; if (!si) return [];
    const [dir] = si, num = cd.set ? cd.num : id, base = cardImgBase(cd);
    const kinds = back ? ['b'] : variant === 'ea' && cd.type !== 'Hero' ? ['ea', 'n'] : ['n'];
    const SUF = { n: '', ea: IMG_SUF['-EA'], b: IMG_SUF['-Back'] };
    const online = typeof IMG_HR !== 'undefined', root = online ? IMG_HR_BASE : 'cards/';
    const sizes = { small: [' small', ''], norm: ['', ' small'], big: online ? ['', ' small'] : [' big', '', ' small'] }[q] || ['', ' small'];
    const has = (sz, k) => online ? hrHas(dir, num, (sz === ' small' ? 's' : sz === ' big' ? '' : 'm') + k)
        : !IMG_DIR_MISSING.has(dir + sz) && (k !== 'ea' || hasEA(dir, num));
    return sizes.flatMap(sz => kinds.filter(k => has(sz, k)).map(k => encodeURI(`${root}${dir}${sz}/${base}${SUF[k]}.webp`)));
}
// Cloudflare: IMG_V (js/imgindex.js von bin/cfdeploy.js) hängt ?v= an Karten-/Token-Bilder. Pages lieferte fehlende Dateien als
// index.html mit Status 200 und 30 Tagen Cache – ein vor dem Hochladen angefragtes Bild blieb im Browser so kaputt; neue Nummer = neue Adresse.
const imgV = u => typeof IMG_V !== 'undefined' && IMG_V && u && !u.includes('?') ? `${u}?v=${IMG_V}` : u;
function imageCandidatesAll(id, mode = 'ea', q) { return imageCandidatesRaw(id, mode, q).map(imgV); }
function imageCandidatesRaw(id, mode = 'ea', q) {
    const cd = CARDS[id];
    if (!q) q = imgQ(mode === 'full' || mode === 'eaBig' ? 'zoom' : 'hand');
    if (TOKEN_IMG[id]) {
        const big = encodeURI(`Tokens/${TOKEN_IMG[id]}.webp`), small = encodeURI(`Tokens small/${TOKEN_IMG[id]}.webp`);
        return q === 'small' ? [small, big] : [big, small];
    }
    const si = cd && SET_IMG[cd.set || 1]; if (!si) return [];
    const [dir] = si, num = cd.set ? cd.num : id, base = cardImgBase(cd);
    const ea = hasEA(dir, num);
    const ed = (folder, suf) => cd.scanOnly || IMG_DIR_MISSING.has(folder) ||   /* scanOnly: Black Temple – Bosse, Events … gibt es nur als Scan (Set 33 teilt sich den Ordner) */ (suf === '-EA' && !ea) ? [] : [encodeURI(`cards/${folder}/${base}${IMG_SUF[suf]}.webp`)];
    // Ordner in der Reihenfolge der gewählten Stufe; fehlt die Datei, die nächstbeste Größe
    const order = { small: [' small', '', ' big'], norm: ['', ' big', ' small'], big: [' big', '', ' small'] }[q];
    const at = sfx => order.flatMap(o => sfx.flatMap(s => ed(dir + o, s)));      // je Ordner: zuerst die erste Variante (z. B. EA)
    const old = SET_IMG_PREFIX[cd.set] ? [`cards/${SET_IMG_PREFIX[cd.set]}-${num}-EA.png`, `cards/${SET_IMG_PREFIX[cd.set]}-${num}.png`] : [_cfgImgPath.replace("{id}", cd.imgId || cd.upgradedFrom || id)];
    // Modi: 'ea' Hand/Spielfeld (Extended Art bevorzugt), 'full' Zoom/Booster (normales Bild), 'back' Heldenrückseite,
    // 'eaCard' / 'eaBig' Extended-Art-Karte aus dem Booster – die gibt es nur bearbeitet, auch wenn Scans gewählt sind
    if (mode === 'eaBig') return [...at(['-EA', '']), ...old];
    const sc = (folder, back) => IMG_DIR_MISSING.has(`${dir} ${folder}`) ? [] : [encodeURI(`cards/${dir} ${folder}/${base}${back ? IMG_SUF['-Back'] : ''}.webp`)];
    const scans = back => q === 'small' ? [...sc('scans small', back), ...sc('scans', back)] : [...sc('scans', back), ...sc('scans small', back)];   // Scans: nur klein und normal
    if (mode === 'eaCard') return [...at(['-EA', '']), ...scans(false), ...old];
    // Hand/Spielfeld im gewählten Bildstil (hrStyleCandidates); dahinter die bisherige Reihe als Ersatz
    const hs = mode === 'ea' || mode === 'back' ? hrStyleCandidates(id, q, mode === 'back') : [];
    if (hs.length) return [...hs, ...imageCandidatesRawBase(id, mode, q, cd, at, scans, old)];
    return imageCandidatesRawBase(id, mode, q, cd, at, scans, old);
}
function imageCandidatesRawBase(id, mode, q, cd, at, scans, old) {
    if (useScans() || langScan(id)) {
        const back = mode === 'back';                                                          // ohne Scan: bearbeitetes Bild
        return [...scans(back), ...(back ? at(['-Back']) : []), ...at(['']), ...(back ? scans(false) : []), ...old];   // Rückseite ohne Bild (Unleashed Magtheridon): Vorderseite
    }
    if (mode === 'back') return [...at(['-Back']), ...scans(true), ...getImageCandidates(id, 'ea', q)];
    // Extended Art ist die vollständige Karte – die normale Fassung liegt nur für Karten ohne EA online (siehe .gitignore)
    const noEA = cd.type === 'Hero';                                                       // Helden haben keine Extended Art
    return [...at(noEA ? [''] : ['-EA', '']), ...scans(false), ...old];
}
function getCardColor(card) {
    if (card.type === 'Weapon' || card.type === 'Armor' || card.type === 'Item') return '#a89880';
    if (card.faction === 'Alliance') return '#60a5fa';
    if (card.faction === 'Horde') return '#f87171';
    if (card.type === 'Ability' && card.allowedClasses && card.allowedClasses.length) {
        const c = {'Druid':'#f97316','Hunter':'#22c55e','Mage':'#06b6d4','Paladin':'#eab308','Priest':'#f3f4f6','Rogue':'#a855f7','Shaman':'#4f46e5','Warlock':'#8b5cf6','Warrior':'#b45309','Death Knight':'#c41e3a'};
        return c[card.allowedClasses[0]] || '#e8dcc8';
    }
    return '#e8dcc8';
}
// Schadensart-Symbol: Allies haben ihre gedruckte Angriffsart ([Melee], [Ranged], [Holy] …)
const DMG_ICONS = ['Arcane', 'Fire', 'Frost', 'Holy', 'Melee', 'Nature', 'Ranged', 'Shadow'];
function getDamageIcon(card) {
    if (card.type === 'Ally' && card.atkType && DMG_ICONS.includes(card.atkType)) return `${card.atkType}.png`;
    if (card.type === 'Weapon') return card.slot === 'Ranged' ? 'Ranged.png' : 'Melee.png';
    if (card.type === 'Weapon' || card.type === 'Hero' || card.type === 'Ally') {
        if (card.class === 'Hunter') return 'Ranged.png';
        if (card.class === 'Mage') return 'Fire.png';
        if (card.class === 'Warlock') return 'Shadow.png';
        if (card.class === 'Priest' || card.class === 'Paladin') return 'Holy.png';
        if (card.class === 'Druid' || card.class === 'Shaman') return 'Nature.png';
    }
    return 'Melee.png';
}

// ============================================================================
// RÜCKGÄNGIG (Undo): eigene Aktionen im eigenen Zug Schritt für Schritt zurücknehmen – auch mitten in einer
// eigenen Entscheidung (z. B. „Welche Karte willst du behalten?“: Karte zurück auf die Hand, Ressourcen erstattet).
// Nicht möglich, sobald verdeckte Informationen aufgedeckt wurden (Karte gezogen, Deck durchsucht/gemischt,
// Karte verlässt die Gegnerhand) oder Zufall im Spiel war (undoVerdict, engine.js). Entscheidungen der CPU
// (Protector, Ziele, Kräfte) beenden es nicht mehr (Nutzer 27.12.2026).
// ============================================================================
const UNDO = { stack: [], max: 30 };
function takeUndoSnapshot() {
    if (G._hidden || G._oppDecided) UNDO.stack = [];                                      // außerhalb einer Aktion aufgedeckt / Gegner entschied (driveCpu → process)
    return structuredClone({ ...G, _undo: null, _hidden: false, _oppDecided: false });
}
function describeUndoAction(snap, action) {
    const p = snap.p1;
    if (action.type === 'PLACE_RESOURCE') { const c = p.hand[action.handIdx]; return c ? tr`Ressource (${c.name})` : tr('Ressource'); }
    if (action.type === 'PLAY_CARD') { const c = p.hand[action.handIdx]; return c ? c.name : tr('Karte'); }
    if (action.type === 'COMPLETE_QUEST') { const r = p.resources[action.resIdx]; return r && r.card ? `${r.card.resEvent ? 'Event' : 'Quest'} ${r.card.name}` : 'Quest'; }
    if (action.type === 'COMPLETE_QUEST_ZONE') return action.desc || 'Quest';
    if (action.type === 'ATTACK') return tr('Angriff');
    if (action.type === 'ACTIVATE') return tr('Kraft');
    if (action.type === 'CHOOSE') { const o = snap.pending && (snap.pending.opts || []).find(x => sameV(x.v, action.v)); return o ? tr`Auswahl (${o.label})` : tr('Auswahl'); }
    return tr('Aktion');
}
function commitUndoSnapshot(snap, action) {
    if (G.pending && G.pending.kind === 'think') { UNDO.deferred = { snap, action, g: G }; return; }   // CPU rechnet noch (cpuThink): danach einordnen
    const v = undoVerdict(snap, G, action, 1);
    if (v === 'clear') { UNDO.stack = []; return; }
    // Abgeschlossene Aktionen der eigenen Aktionsphase und eigene offene Entscheidungen landen im Verlauf
    if (v !== 'push') return;
    UNDO.stack.push({ snap, desc: describeUndoAction(snap, action) });
    if (UNDO.stack.length > UNDO.max) UNDO.stack.shift();
}
function canUndo() {
    if (typeof TUT !== 'undefined' && TUT.active) return false; if (!G || G.online) return false;
    if (G._hidden || G._oppDecided) { UNDO.stack = []; return false; }
    return UNDO.stack.length > 0 && G.activePlayer === 1 && !UI.busy && !G.gameOver && (isIdle(G) || !!(G.pending && G.pending.pid === 1));
}
function undoLastAction() {
    if (!canUndo()) return;
    const { snap, desc } = UNDO.stack.pop();
    G = snap; G.real = true; G.humans = G.hotseat ? [1, 2] : [1];
    UI.reset();
    UI.handSeen = new Set(G.p1.hand.map(c => c.uid));   // zurückgenommene Karten nicht "anfliegen" lassen
    UI.oppSeen = new Set(G.p2.hand.map(c => c.uid));
    addLog(tr`↶ Rückgängig: ${desc}`, "log-turn");
    render();
}

// ============================================================================
// LETZTE PARTIE MERKEN: nur Mensch gegen CPU (nicht CPU gegen CPU, Hotseat, online, Tutorial, Raid, Roguelike).
// Gespeichert wird der ganze Zustand (reines JSON, ~50 KB, wenige ms) einmal je Zug an der ersten ruhigen Stelle
// und beim Schließen/Neuladen des Tabs. Beim Seitenstart geht die Partie dort weiter (resumeLastMatch).
// Nur ein Spielstand: eine neue Partie (initGame) oder das Partieende löscht ihn.
// ============================================================================
const SAVE_KEY = 'wow_tcg_lastmatch';
const SAVE = { g: null, turn: -1 };                                                     // g: die Partie, die gespeichert werden darf
function saveStable(s) { return !UI.busy && !s.gameOver && (s.pending ? s.pending.kind !== 'think' && s.pending.pid === 1 : isIdle(s)); }
function saveMatchNow() {
    const s = G;
    if (!s || s !== SAVE.g || !s.real || s.online) return;
    if (s.gameOver) { clearSavedMatch(); return; }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, t: Date.now(), decks: _lastDecks, s: { ...s, _undo: null, fxq: [] } })); SAVE.turn = s.turn; } catch (e) {}
}
// Aus render(): einmal je Zug speichern, sobald die Partie ruht
function saveMatchTick() {
    if (!G || G !== SAVE.g) return;
    if (G.gameOver) { if (SAVE.turn !== 'end') { clearSavedMatch(); SAVE.turn = 'end'; } return; }
    if (G.turn !== SAVE.turn && saveStable(G)) saveMatchNow();
}
function clearSavedMatch() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
window.addEventListener('pagehide', () => { if (G && G === SAVE.g && !G.gameOver && saveStable(G)) saveMatchNow(); });
function resumeLastMatch() {
    let d = null; try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    if (!d || d.v !== 1 || !d.s || d.s.gameOver || !d.s.p1 || !d.s.p2) return false;
    CU.state(d.s);
    if (!CARDS[d.s.p1.hero && d.s.p1.hero.id] || !CARDS[d.s.p2.hero && d.s.p2.hero.id]) { clearSavedMatch(); return false; }
    if (typeof mmHide === 'function') mmHide();
    hideGameOver(); UNDO.stack = [];
    G = d.s; G.real = true; G.humans = [1]; G.fxq = [];
    SAVE.g = G; SAVE.turn = G.turn;
    _lastDecks = d.decks || null;
    if (typeof pickMatchBackground === 'function') pickMatchBackground();
    if (_lastDecks && _lastDecks[3] === 'warsong' && typeof setMatchBackgroundFixed === 'function') setMatchBackgroundFixed('backgrounds/bonus/warsong_map.webp');
    UI.reset(); UI.handOrder = null;
    UI.handSeen = new Set(G.p1.hand.map(c => c.uid)); UI.oppSeen = new Set(G.p2.hand.map(c => c.uid));   // Handkarten nicht neu „anfliegen“ lassen
    if (cpuWorkerUsable()) cpuWorkerCall(G, { pid: 2, prep: true }, () => null).catch(() => {});   // Combo-Labor der CPU wie beim Spielstart
    resetBanter();
    addLog(tr('↻ Letzte Partie fortgesetzt'), 'log-turn');
    render();
    whenImagesReady(G, () => {
        render();
        showToast(tr('Letzte Partie fortgesetzt'), false, 2500);
        if (G.activePlayer === 1 && isIdle(G) && !G.pending) showTurnBanner(tr('Dein Zug!'));
        setTimeout(driveCpu, 900);                                                      // CPU am Zug / offene Abläufe weiterführen
    });
    return true;
}

// ============================================================================
// SPIELSTART
// ============================================================================
// Mulligan-Art: 'standard' (ganze Hand neu, CR 101.2) oder 'hs' (Hearthstone-Stil, Hausregel)
const MULLIGAN_KEY = 'wow_tcg_mulligan_mode';
function mulliganMode() { try { return localStorage.getItem(MULLIGAN_KEY) === 'standard' ? 'standard' : 'hs'; } catch (e) { return 'hs'; } }   // Standard: Hearthstone-Stil
// Lokal (localhost oder direkt geöffnete Datei) = Entwicklung: Tests und Debug sichtbar
const IS_DEV = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]', '::1'].includes(location.hostname);
// Decks für Zufalls-Matches: eigene + Turnier-Decks; nur falls keine da sind, die Start-Decks
function randomDeckPool() {
    let list = []; try { list = JSON.parse(localStorage.getItem('wow_tcg_custom_decks') || '[]'); } catch (e) {}
    list = list.filter(d => d && CARDS[d.hero] && d.cards && d.cards.length && !CU.inDeck(d));   // Zufall nie mit angepassten Karten
    return list.length ? list : GAME_DECKS;
}
function pickDeck(key) {
    let d = GAME_DECKS.find(x => x.id === key) || (typeof iceBoxDeck === 'function' && iceBoxDeck(key));   // Box-Decks der Raider (Icecrown Citadel)
    if (!d && key && String(key).startsWith('custom_')) {
        try { d = JSON.parse(localStorage.getItem('wow_tcg_custom_decks') || '[]').find(x => x.id === key); } catch (e) {}
    }
    return CU.deck(d);
}
let _lastDecks = null;   // für "Nochmal" auf dem Endbildschirm: [Deck 1, Deck 2, Steuerung]
// Steuerung je Platz: { 1: 'human' | 'cpu', 2: 'human' | 'cpu' } (Hauptmenü „Spielen“, mainmenu.js)
//  - Mensch gegen CPU (Standard): der Mensch ist immer Spieler 1 im Zustand (unten). Sitzt er auf Platz 2, tauschen die Decks.
//  - Mensch gegen Mensch (Hotseat, G.hotseat): beide entscheiden selbst (G.humans = [1, 2]). Wer gerade handelt, ist immer
//    Spieler 1 im Zustand – beim Wechsel wird der ganze Zustand gespiegelt (netMirror wie beim Online-Gast), davor ein
//    schwarzer Zwischenbildschirm (hotseatCheck). G.hotseat.seat = Platz, der gerade unten sitzt.
//  - CPU gegen CPU (G.spectate): niemand entscheidet, driveCpu spielt beide Seiten; Platz 1 bleibt unten.
// Kartenbilder einer neuen Partie vorladen (alle Modi): jede Karte aller Spieler in Spielfeld-/Handgröße (preloadCardImages,
// renderer.js), zuerst Helden und Starthände, dann die Decks – sonst erscheinen aufgedeckte Karten kurz ohne Bild.
// Ladebalken erst, wenn es dauert; nach spätestens 25 s geht es trotzdem los (der Rest lädt im Spiel nach).
function preloadMatchImages(s) {
    if (typeof preloadCardImages !== 'function' || !s) return Promise.resolve();
    const first = [], rest = [];
    const walk = (o, out, d) => {
        if (!o || typeof o !== 'object' || d > 4) return;
        if (Array.isArray(o)) { for (const x of o) walk(x, out, d + 1); return; }
        if (o.id != null && CARDS[o.id]) out.push(o.cu || o.id);
        for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v, out, d + 1);
    };
    for (const pid of s.pids || [1, 2]) { const p = getPlayer(s, pid); if (!p) continue; walk(p.hero, first, 0); walk(p.hand, first, 0); walk(p, rest, 0); }
    let bar = null, pct = 0;
    const upd = () => { const b = bar && bar.querySelector('b'); if (b) b.style.width = pct + '%'; };
    const t = setTimeout(() => {
        bar = document.createElement('div'); bar.className = 'match-loading';
        bar.innerHTML = `<small>${esc(tr('Kartenbilder werden geladen …'))}</small><i><b></b></i>`;
        document.body.appendChild(bar); upd();
    }, 300);
    const load = () => preloadCardImages([...first, ...rest], (n, tot) => { pct = tot ? Math.round(100 * n / tot) : 100; upd(); });
    const cu = allPl(s).flatMap(p => p.cu || []), done = cu.length ? cuPrepare(cu).then(load) : load();   // angepasste Karten zuerst malen
    return Promise.race([done, new Promise(r => setTimeout(r, 25000))]).then(() => { clearTimeout(t); if (bar) bar.remove(); });
}
// fn erst, wenn die Bilder da sind – und nur, wenn die Partie dann noch läuft (nicht inzwischen eine andere gestartet)
function whenImagesReady(s, fn) { preloadMatchImages(s).then(() => { if (G === s) fn(); }); }
function initGame(seedPlayerDeck = null, seedOppDeck = null, ctl = null, mode = null) {   // mode 'strand': Strand of the Ancients (strand.js), 'warsong': Warsong Gulch (warsong.js), 'arena': Arena Grand Melee (agm.js)
    if (typeof mmHide === 'function') mmHide();                                         // ein Spiel startet: Hauptmenü weg
    if (typeof netLeaveGame === 'function') netLeaveGame();                             // neues Spiel beendet eine Online-Partie
    if (typeof tutStop === 'function') tutStop();                                       // neues Spiel beendet ein laufendes Tutorial
    hotseatHide();
    UNDO.stack = [];
    clearSavedMatch(); SAVE.g = null; SAVE.turn = -1;                                    // neue Partie: alter Spielstand weg
    if (typeof pickMatchBackground === 'function') pickMatchBackground();                // je Partie ein neuer Hintergrund
    ctl = { 1: ctl && ctl[1] === 'cpu' ? 'cpu' : 'human', 2: ctl && ctl[2] === 'human' ? 'human' : 'cpu' };
    // Ohne festes Deck: Zufall aus eigenen und Turnier-Decks (Start-Decks nur für Tests)
    const keys = randomDeckPool().map(d => d.id);
    const pKey = seedPlayerDeck || keys[Math.floor(Math.random() * keys.length)];
    let oKey = seedOppDeck || keys[Math.floor(Math.random() * keys.length)];
    if (oKey === pKey && keys.length > 1 && !seedOppDeck) oKey = keys[(keys.indexOf(pKey) + 1) % keys.length];
    let pDeck = pickDeck(pKey) || GAME_DECKS[0], oDeck = pickDeck(oKey) || GAME_DECKS[1];
    _lastDecks = [pDeck.id, oDeck.id, ctl, mode];
    const hot = ctl[1] === 'human' && ctl[2] === 'human', watch = ctl[1] === 'cpu' && ctl[2] === 'cpu';
    if (ctl[1] === 'cpu' && ctl[2] === 'human') [pDeck, oDeck] = [oDeck, pDeck];       // der Mensch sitzt unten
    hideGameOver();
    G = newGameState(pDeck.hero, pDeck.cards, oDeck.hero, oDeck.cards);
    G.real = true; G.humans = hot ? [1, 2] : watch ? [] : [1];
    if (hot) G.hotseat = { seat: 1 };
    if (watch) G.spectate = true;
    UI.reset(); UI.handOrder = null;                                                     // neue Partie: Hand in Ziehreihenfolge
    dealOpeningHands(G);
    cpuSetOmni(G);
    if (!hot) aiMulligan(G, 2, mulliganMode());                                        // CPU: dieselbe Mulligan-Art wie der Mensch
    if (watch) aiMulligan(G, 1, mulliganMode());
    // Combo-Labor (ai.js aiComboLabApply): die CPU prüft ihre Deckliste im Hintergrund-Thread, während der Mensch über den Mulligan nachdenkt
    if (!hot && cpuWorkerUsable()) for (const pid of watch ? [1, 2] : [2]) cpuWorkerCall(G, { pid, prep: true }, () => null).catch(() => {});
    refreshDisplay(G);
    resetBanter();
    const startPlay = () => {
        if (G.agm) { agmFirst(G); refreshDisplay(G); render(); }                          // Arena Grand Melee: erste Arena-Karte nach dem Mulligan
        if (!hot && !watch) { SAVE.g = G; SAVE.turn = -1; saveMatchTick(); }            // ab jetzt (nach dem Mulligan) wird die Partie gemerkt
        if (hot) { G.hotseat.go = true; if (G.activePlayer === 1) showTurnBanner(tr("Dein Zug!")); hotseatCheck(); return; }   // go: erst nach beiden Starthänden wechseln
        if (watch) { setTimeout(driveCpu, 900); return; }
        const wait = G.agm ? 2900 : 0, g0 = G, ban = m => wait ? setTimeout(() => { if (G === g0) showTurnBanner(m); }, wait) : showTurnBanner(m);   // Arena: erst die aufgedeckte Karte zeigen
        if (G.activePlayer === 2) { ban(tr("CPU ist am Zug!")); setTimeout(driveCpu, 900 + wait); }
        else ban(tr("Dein Zug!"));
        setTimeout(() => cpuSay('greet'), 1400);
        // Einmaliger Bedienhinweis beim allerersten Spiel
        let seen = true; try { seen = localStorage.getItem('wow_tcg_hint_seen') === '1'; localStorage.setItem('wow_tcg_hint_seen', '1'); } catch (e) {}
        if (!seen) setTimeout(() => showToast(matchMedia('(hover: none)').matches ? tr('Karten ziehen zum Ausspielen · gedrückt halten: Karte groß ansehen') : tr('Karten ziehen oder anklicken zum Ausspielen · Maus darüber: Karte groß ansehen'), false, 6000), 1800);
    };
    const mulligan = (done) => {
        if (mulliganMode() === 'hs') {
            // Starthand erscheint im Mulligan-Fenster, nicht noch einmal auf der Hand
            UI.handSeen = new Set(G.p1.hand.map(c => c.uid));
            render();
            openHsMulligan(done);
            return;
        }
        render();
        // Mulligan (CR 101.2: einmal)
        openDecisionModal(tr("Starthand"), tr("Möchtest du deine Starthand behalten oder einmal neu ziehen (Mulligan)?"), [
            { label: tr("Behalten"), cls: "success", action: done },
            { label: "Mulligan", action: () => { doMulligan(G, 1); refreshDisplay(G); done(); } }
        ]);
        document.getElementById('decision-modal').classList.add('peek');                    // die Starthand bleibt unten sichtbar
    };
    // Startspieler zufällig (Hausregel statt CR 101.1 "Gewinner des Wurfs wählt" – erspart die Abfrage);
    // wer beginnt, zeigt das Banner nach dem Mulligan
    if (Math.random() < 0.5) { G.activePlayer = 2; G.lastTurnOf = { 1: 0, 2: 1 }; }
    // Strand of the Ancients: der Startspieler ist der erste Angreifer ("The aggressor goes first"); Strand-Karten ins Spiel
    if (mode === 'strand' && typeof strandBegin === 'function') strandBegin(G, { 1: { hero: pDeck.hero, cards: pDeck.cards }, 2: { hero: oDeck.hero, cards: oDeck.cards } });
    if (mode === 'arena' && typeof agmBegin === 'function') agmBegin(G, agmAltDecks({ 1: pDeck.id, 2: oDeck.id }));   // Arena Grand Melee: gemeinsames Arena-Deck (agm.js)
    if (mode === 'warsong' && typeof wsgBegin === 'function') wsgBegin(G);                // Warsong Gulch: je Team eine Flagge (warsong.js)
    if (mode === 'warsong' && typeof setMatchBackgroundFixed === 'function') setMatchBackgroundFixed('backgrounds/bonus/warsong_map.webp');   // Karte von Warsong Gulch, mittig
    render();
    whenImagesReady(G, () => {
        if (watch) { render(); startPlay(); return; }
        // Hotseat: erst Platz 1, dann (nach dem Zwischenbildschirm) Platz 2 – jeder sieht nur seine eigene Starthand
        if (hot) { mulligan(() => hotseatHandoff(tr('Starthand'), () => mulligan(startPlay))); return; }
        mulligan(startPlay);
    });
}

// ---------------------------------------------------------------- Hotseat: Zwischenbildschirm und Brett-Flip
// Platz (1/2 im Hauptmenü) des Spielers, der im Zustand pid ist
// Raid (G.raidSeat): Platz 1–5 der Raid-Einrichtung je Spieler-ID
function seatOf(pid) { return G && G.raidSeat ? G.raidSeat[pid] || pid : G && G.hotseat ? (pid === 1 ? G.hotseat.seat : 3 - G.hotseat.seat) : pid; }
// Wer muss jetzt handeln? Offene Entscheidung, sonst (Ruhe) der Zugspieler.
// Raid: eine freiwillige Reaktion (Prioritätsfenster) holt nie das Gerät – es gehört dem menschlichen Zugspieler bzw. bleibt im Zug
// eines CPU-Spielers (Boss) bei dem, der es gerade hat. Andere Mitspieler zeigen ihr Fenster als pochende Tafel (raidSoftWait, raidui.js).
function hotseatActor(s) {
    if (s.gameOver) return 0;
    if (s.pending) {
        if (s.raid && s.pending.kind === 'priority') return isHuman(s, s.activePlayer) ? s.activePlayer : isHuman(s, 1) ? 1 : s.pending.pid;
        // 2 gegen 2: kann ein Teamkamerad dessen, der das Gerät hat, reagieren, bleibt es dort (weiche Tafel wie im Raid, raidSoftWait)
        if (s.team && s.pending.kind === 'priority' && isHuman(s, 1) && s.team[s.pending.pid] === s.team[1]) return 1;
        return s.pending.pid;
    }
    return isIdle(s) ? s.activePlayer : 0;
}
// Nach jeder Aktion: muss ein anderer Mensch ran, kommt der Zwischenbildschirm (erst nach den Animationen).
// Raid-Hotseat: mehrere menschliche Raider – wer handelt, wird Spieler 1 (pidSwap 1 ⇄ seine ID)
const HOTSEAT = { el: null, open: false, timer: 0 };
function hotseatCheck() {
    if (!G || !G.hotseat || !G.hotseat.go || G.gameOver || HOTSEAT.open || HOTSEAT.timer) return;
    const who = hotseatActor(G);
    if (!who || who === 1 || !isHuman(G, who)) return;
    if (typeof raidSoftWait === 'function' && raidSoftWait()) return;                    // Raid: Tafel pocht statt Zwischenbildschirm (raidui.js)
    const g0 = G, t0 = Date.now();
    const wait = () => {
        HOTSEAT.timer = 0;
        if (G !== g0 || !G.hotseat || G.gameOver || hotseatActor(G) !== who) return;
        if (UI.busy || UI.flipWait || Date.now() - t0 < 350) { HOTSEAT.timer = setTimeout(wait, 120); return; }
        const turn = G.activePlayer === who && (!G.pending || G.pending.kind === 'priority');
        const sub = turn ? tr('ist am Zug') : G.pending.kind === 'priority' ? tr('kann reagieren') : tr('muss entscheiden');
        hotseatHandoff(sub, () => { if (G.activePlayer === 1 && (!G.pending || G.pending.pid !== 1)) showTurnBanner(tr('Dein Zug!')); }, who);
    };
    HOTSEAT.timer = setTimeout(wait, 120);
}
// Alle Menschen im selben Team (Koop-Raid): sie dürfen ihre Hände sehen – kein Zwischenbildschirm, die Kamera wechselt direkt.
// Sitzen Gegner am selben Gerät (1 gegen 1, später 2 gegen 2), bleibt der Zwischenbildschirm.
function hotseatCoop(s = G) { return !!(s && s.team && s.humans && new Set(s.humans.map(p => s.team[p])).size <= 1); }
// Schwarzer Bildschirm „Spieler X“ – Tipp: Brett drehen (Spieler to ⇄ 1, im 1 gegen 1 immer 2), dann ausblenden
function hotseatHandoff(sub, after, to = 2) {
    if (hotseatCoop()) {                                                                    // Koop: Kamera zum Spieler, dann tauschen (er sitzt nun unten)
        const g0 = G; HOTSEAT.open = true;
        const go = () => { HOTSEAT.open = false; if (G !== g0 || G.gameOver) return; hotseatSwap(to); after && after(); };
        if (typeof raidCamMove === 'function' && VIEW.on && VIEW.bot !== to) { raidCamMove('bot', to, 'cut'); setTimeout(go, 320); } else go();
        return;
    }
    let el = HOTSEAT.el;
    if (!el) {
        el = HOTSEAT.el = document.createElement('div'); el.id = 'hotseat';
        el.innerHTML = `<button class="hs-menu">${tr('Hauptmenü')}</button><div class="hs-who"></div><div class="hs-hero"></div><div class="hs-sub"></div><div class="hs-tap">${tr('Tippen, wenn du bereit bist')}</div>`;
        el.querySelector('.hs-menu').onclick = e => { e.stopPropagation(); if (typeof openMainMenu === 'function') openMainMenu(); };
        document.body.appendChild(el);
    }
    const next = seatOf(to);
    el.querySelector('.hs-who').textContent = G.raid && isBoss(G, to) ? tr('Boss') : tr`Spieler ${next}`;   // Raid: der Boss hat keinen Platz
    el.querySelector('.hs-hero').textContent = getPlayer(G, to).hero.name;
    el.querySelector('.hs-sub').textContent = sub;
    HOTSEAT.open = true; el.classList.remove('out'); el.style.display = 'flex';
    if (window.cardPreview) window.cardPreview.hide();
    const g0 = G;
    el.onclick = () => {
        if (G !== g0) { hotseatHide(); return; }
        el.onclick = null;
        hotseatSwap(to);
        if (typeof sfx !== 'undefined') sfx.play('flip');
        el.classList.add('out');
        setTimeout(() => { if (el.classList.contains('out')) { el.style.display = 'none'; HOTSEAT.open = false; } after && after(); }, 380);
    };
}
function hotseatHide() { clearTimeout(HOTSEAT.timer); HOTSEAT.timer = 0; HOTSEAT.open = false; if (HOTSEAT.el) HOTSEAT.el.style.display = 'none'; }
// Zustand spiegeln: der nächste Spieler wird Spieler 1 (unten). G bleibt dasselbe Objekt (driveCpu, Endbildschirm merken es sich)
function hotseatSwap(to = 2) {
    const sw = v => v === 1 ? to : v === to ? 1 : v;
    const s = pidSwap({ ...G, _undo: null, fxq: [] }, 1, to);
    s.real = true; s.humans = G.humans.map(sw); s.hotseat = { ...G.hotseat, seat: s.raidSeat ? s.raidSeat[1] : 3 - G.hotseat.seat };
    if (s.raid && typeof VIEW !== 'undefined' && VIEW.on) { VIEW.bot = 1; VIEW.top = sw(VIEW.top); if (typeof CAM !== 'undefined') CAM.active = s.activePlayer; }   // Raid: Kamera auf den neuen Spieler 1
    for (const k of Object.keys(G)) delete G[k];
    Object.assign(G, s);
    UNDO.stack = [];                                                                        // Rückgängig nur innerhalb der eigenen Sicht
    UI.reset(); UI.destroyPick = null;
    UI.handSeen = new Set(G.p1.hand.map(c => c.uid)); UI.oppSeen = new Set(G.p2.hand.map(c => c.uid));
    UI.resPrev = {};
    // Log-Farben aus Sicht des neuen Spielers
    if (to === 2) document.querySelectorAll('#log-area .log-entry').forEach(r => { const me = r.classList.contains('log-me'), op = r.classList.contains('log-opp'); r.classList.toggle('log-me', op); r.classList.toggle('log-opp', me); });
    render();
}

// Menschliche Aktion ausführen; danach ggf. die CPU weiterlaufen lassen
function humanAct(action) {
    if (!G || G.gameOver || UI.busy || G.spectate) return false;                          // CPU gegen CPU: nur zuschauen
    if (typeof tutAllows === 'function' && !tutAllows(action)) return false;               // Tutorial: nur der erklärte Schritt
    // Karte würde ein Limit verletzen (Unique, zweite Waffe, Totem, Form …): keine Vorab-Warnung – danach fragt das Spielfeld
    // „Welche Karte willst du behalten?“ (ein Klick, daneben Rückgängig; CR 414.3).
    // Nachfragen nur, wenn sich eine eigene Karte dadurch selbst zerstört (Moonkin Form bei Innervate, Flight Form beim Angriff …)
    if ((action.type === 'PLAY_CARD' || action.type === 'ATTACK') && !action.limitOk) {
        const card = action.type === 'ATTACK' ? null : action.gyUid ? G.p1.graveyard.find(c => c.uid === action.gyUid) : G.p1.hand[action.handIdx];
        const lost = action.type === 'ATTACK'
            ? (action.attackerUid === G.p1.hero.uid ? selfDestroyWarning([['attacks', { att: action.attackerUid, def: action.defenderUid, apid: 1, first: true }]]) : [])
            : card ? selfDestroyWarning([['cardPlayed', { pid: 1, card }], ...(action.gyUid ? [] : [['handLeft', { pid: 1, uid: card.uid }]])]) : [];
        if (lost.length) {
            const lines = [tr`Achtung: Dadurch wird ${lost.join(', ')} zerstört.`];
            const title = card ? tr`${card.name} spielen?` : tr('Angreifen?'), yes = card ? tr('Trotzdem spielen') : tr('Trotzdem angreifen');
            uiConfirm(title, lines.join(' '), yes, () => humanAct({ ...action, limitOk: true }));
            return false;
        }
    }
    // Raid-Hotseat: ein Mitspieler könnte reagieren – der Zugspieler spielt weiter, also passt der Mitspieler (raidSoftWait, raidui.js).
    // Handkarte über ihre uid wiederfinden: die Auflösung der Kette kann die Hand verändert haben
    if (typeof raidSoftWait === 'function' && raidSoftWait() && action.type !== 'PASS' && action.type !== 'CHOOSE') {
        const uid = action.handIdx >= 0 && !action.gyUid ? (G.p1.hand[action.handIdx] || {}).uid : null;
        raidSoftPass();
        if (uid) { const i = G.p1.hand.findIndex(c => c.uid === uid); if (i < 0) { UI.reset(); render(); playEventAnimations(); return false; } action = { ...action, handIdx: i }; }
    }
    if (action.limitOk) { action = { ...action }; delete action.limitOk; }
    // Online: der Gast schickt seine Aktion an den Host, der Host rechnet erst, wenn beide den Mulligan hinter sich haben
    if (G.online) {
        if (NET.role === 'guest') return netGuestAct(action);
        if (NET.role !== 'host') { showToast(tr('Die Online-Partie ist beendet.')); return false; }
        if (!netBothReady()) { showToast(tr('Warte auf den Mulligan des Gegners …')); return false; }
    }
    const dmgBefore = G.p2.hero.damage;
    const why = validateAction(G, { ...action, actorId: 1 }, 1);
    const ok = applyAction(G, { ...action, actorId: 1 }, false, 1);
    if (ok && G.online) netPush();
    if (!ok && why && typeof showToast === 'function') showToast(why);                 // Grund sichtbar auf dem Spielfeld
    UI.reset();
    render();
    playEventAnimations();
    cpuReact(dmgBefore);
    if (ok) setTimeout(driveCpu, 30);
    if (ok && G.hotseat) hotseatCheck();
    return ok;
}
function endTurn() {
    if (!G || G.gameOver || UI.busy || G.spectate) return;
    // Raid-Hotseat: im Reaktionsfenster eines Mitspielers heißt der Knopf „Weiter“ – der Mitspieler passt, das Spiel läuft weiter
    if (typeof raidSoftWait === 'function' && raidSoftWait()) { raidSoftPass(); UI.reset(); render(); playEventAnimations(); setTimeout(driveCpu, 30); return; }
    if (!canActMain(G, 1)) { const m = tr("Du kannst den Zug gerade nicht beenden (offene Entscheidung oder Kette)."); addLog(m, "log-hit"); showToast(m); return; }
    const err = validateAction(G, { type: 'END_TURN' }, 1);
    if (err) { addLog(err, "log-hit"); showToast(err); return; }
    sfx.play('turn');
    UNDO.stack = [];
    humanAct({ type: 'END_TURN' });
}

// CPU-Tempo (gemerkt): 'normal' oder 'fast' (kürzere Pausen, keine Denkpausen). Ein Klick/Tipp aufs Spielfeld
// während des CPU-Zugs überspringt die restlichen Pausen dieses Zugs.
const CPU_SPEED_KEY = 'wow_tcg_cpu_speed';
function cpuSpeed() { try { return localStorage.getItem(CPU_SPEED_KEY) === 'fast' ? 'fast' : 'normal'; } catch (e) { return 'normal'; } }
// Zusätzliche Stufen nur im Debug-Menü rechts (gemerkt, Standard aus): p = Pausen, a = Dauer der Karten- und Pfeil-Animationen im CPU-Zug,
// t = Denkzeit der CPU (weniger = etwas schwächer). Aus: es gilt nur das CPU-Tempo aus den Optionen
const CPU_BOOST_KEY = 'wow_tcg_cpu_boost';
const CPU_BOOST = { fast: { p: 0.25, a: 0.5, t: 0.5 }, turbo: { p: 0.08, a: 0.3, t: 0.25 }, max: { p: 0, a: 0.12, t: 0.1 } };
function cpuBoost() { try { return CPU_BOOST[localStorage.getItem(CPU_BOOST_KEY)] || null; } catch (e) { return null; } }
const cpuAnim = () => { const b = _cpuRunning && !(G && G.online) && cpuBoost(); return b ? b.a : 1; };
const cpuThinkK = () => { const b = !(G && G.online) && cpuBoost(); return b ? b.t : 1; };
function cpuBoostUi() {
    const el = document.getElementById('side-boost'); if (!el) return;
    let cur = ''; try { cur = localStorage.getItem(CPU_BOOST_KEY) || ''; } catch (e) {} if (!CPU_BOOST[cur]) cur = '';
    el.title = tr('Noch schnellere CPU-Züge: kürzere Pausen und Animationen, und die CPU denkt kürzer (spielt dadurch etwas schwächer). Aus: Tempo wie in den Optionen.');
    el.innerHTML = `<span>${esc(tr('CPU-Tempo'))}</span><div>${[['', tr('Aus')], ['fast', tr('Schneller')], ['turbo', 'Turbo'], ['max', 'Blitz']].map(([v, l]) => `<button data-v="${v}" class="${v === cur ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
    el.querySelectorAll('button').forEach(b => { b.onclick = () => { try { b.dataset.v ? localStorage.setItem(CPU_BOOST_KEY, b.dataset.v) : localStorage.removeItem(CPU_BOOST_KEY); } catch (e) {} cpuBoostUi(); }; });
}
const CPU_SKIP = { on: false, wake: new Set() };
function cpuSleep(ms) {
    if (CPU_SKIP.on) return menuPauseGate();
    const bo = !(G && G.online) && cpuBoost(); if (bo) ms = ms * bo.p / (cpuSpeed() === 'fast' ? 0.35 : 1);   // Stufen des Debug-Menüs ersetzen das Tempo der Optionen
    return new Promise(r => { const t = setTimeout(() => { CPU_SKIP.wake.delete(w); r(); }, ms * (cpuSpeed() === 'fast' ? 0.35 : 1)); const w = () => { clearTimeout(t); r(); }; CPU_SKIP.wake.add(w); }).then(menuPauseGate);
}
// Hauptmenü offen: die CPU wartet, bis es wieder zu ist (mainmenu.js mmGamePaused; online keine Pause)
async function menuPauseGate() { while (typeof mmGamePaused === 'function' && mmGamePaused()) await sleep(150); }
function skipCpuPauses() { if (!_cpuRunning || CPU_SKIP.on) return; CPU_SKIP.on = true; CPU_SKIP.wake.forEach(w => w()); CPU_SKIP.wake.clear(); }

// CPU-Entscheidung: im Hintergrund (js/aiworker.js), damit die Seite nicht einfriert. Geht kein Worker
// (z. B. index.html direkt von der Festplatte geöffnet) oder antwortet er nicht, rechnet das Spiel wie bisher selbst.
const CPU_WORKER = { w: null, broken: false, seq: 0, wait: new Map() };
// Stufe Meister: die CPU-Spieler sehen alles (ai.js aiOmni) – vor jeder Entscheidung neu, falls die Stufe im Spiel geändert wurde
// aiDda: Spannungs-Regelung (ai.js aiEaseOff) nur in Partien gegen Menschen – nie in Simulationen oder CPU gegen CPU
function cpuSetOmni(s) { const ex = typeof cpuDifficulty === 'function' && cpuDifficulty() === 'expert'; s.aiOmni = ex ? { 1: !isHuman(s, 1), 2: !isHuman(s, 2) } : null; s.aiDda = !ex && !!(s.humans && s.humans.length) && !s.spectate; }
function cpuDecide(s, pid, difficulty) {
    cpuSetOmni(s);
    // Antwortet der Worker zu lange nicht (Tablet, Combo-Suche): schnelle KI statt der großen Suche im Hauptthread (die fror die Seite
    // ein – die angekündigte Karte blieb minutenlang in der Mitte stehen) – siehe cpuWorkerCall
    const fast = () => { const c = cloneState(s); c.real = false; return fastAiAction(c, pid, 15) || null; };
    return cpuWorkerCall(s, { pid, difficulty }, () => searchBestAction(s, pid, difficulty) || (AI_LAST_PASS ? { action: null, alts: AI_LAST_PASS } : null), fast);
}
// Antwort-Vorausschau einer CPU (s.pending 'think', engine.js priorityStep) im Worker: [{a, gain}] oder []
function cpuRespond(s, pid) {
    cpuSetOmni(s);
    const st = () => { const c = deepCopy({ ...s, _undo: null, fxq: null }); c.pending = null; return c; };   // Zustand vor dem Anhalten, Menschen bleiben (wie im Hauptthread)
    return cpuWorkerCall(s, { pid, respond: true, state: st() }, () => { const c = st(); c.real = false; const o = respondOptions(c, pid)[0]; return o ? [o] : []; });
}
// Antwort-Vorausschau im Hintergrund: nur die laufende Partie im Browser mit Worker (nicht online, nicht im Tutorial)
function cpuAsyncRespond(s) { return s === G && (!s.online || netCpuHere()) && cpuWorkerUsable() && !(typeof TUT !== 'undefined' && TUT.active); }
function cpuWorkerUsable() { return !CPU_WORKER.broken && typeof Worker !== 'undefined'; }
const CPU_WORKER_TIMEOUT = 15000, CPU_DECIDE_TIMEOUT = 12000;   // ms; Entscheidungen sind in der KI auf 3,5 s (Zug: 10 s) begrenzt
function cpuWorkerCall(s, msg, sync, fast) {
    const sync0 = sync; sync = () => { AI_TIME.k = cpuThinkK(); try { return sync0(); } finally { AI_TIME.k = 1; } };
    if (!cpuWorkerUsable()) return Promise.resolve(sync());
    if (!CPU_WORKER.w) {
        try {
            CPU_WORKER.w = new Worker('js/aiworker.js' + ((document.querySelector('script[src*="main.js"]') || {}).src || '').replace(/^[^?]*/, ''));   // gleiche Version wie die Seite (Cache)
            CPU_WORKER.w.onmessage = (e) => { const r = CPU_WORKER.wait.get(e.data.id); if (!r) return; CPU_WORKER.wait.delete(e.data.id); r(e.data.error ? 'error' : e.data.opts || e.data.dec); };
            CPU_WORKER.w.onerror = () => { CPU_WORKER.broken = true; for (const r of CPU_WORKER.wait.values()) r('error'); CPU_WORKER.wait.clear(); };
        } catch (e) { CPU_WORKER.broken = true; return Promise.resolve(sync()); }
    }
    const id = ++CPU_WORKER.seq;
    return new Promise(resolve => {
        const done = (dec) => { clearTimeout(t); if (dec === 'error') { CPU_WORKER.broken = true; resolve(sync()); } else resolve(dec); };
        // Zeitüberschreitung mit schneller Ersatz-KI: Worker beenden (er rechnete sonst weiter, alle folgenden Aufträge stünden dahinter)
        // und beim nächsten Auftrag neu starten – nie die große Suche im Hauptthread
        const t = setTimeout(() => {
            if (!CPU_WORKER.wait.delete(id)) return;
            if (!fast) { done('error'); return; }
            try { CPU_WORKER.w.terminate(); } catch (e) {}
            CPU_WORKER.w = null; for (const r of CPU_WORKER.wait.values()) r(null); CPU_WORKER.wait.clear();   // andere offene Aufträge: ohne Ergebnis, Worker bleibt nutzbar
            let d = null; try { d = fast(); } catch (e) {}
            resolve(d);
        }, fast ? CPU_DECIDE_TIMEOUT : CPU_WORKER_TIMEOUT);
        CPU_WORKER.wait.set(id, done);
        CPU_WORKER.w.postMessage({ ...msg, think: cpuThinkK(), state: msg.state || cloneState(s), id, lang: LANG });
    });
}
// Offene Antwort-Vorausschauen (s.pending 'think') der Reihe nach im Hintergrund rechnen, dann läuft die Partie dort weiter, wo
// priorityStep angehalten hat (respondDecide, process). Rückgängig: die eigene Aktion davor wird erst danach eingeordnet (UNDO.deferred).
const CPU_MIN_THINK = 700;   // ms: kürzeste sichtbare Bedenkzeit je CPU-Aktion (echte Rechenzeit zählt mit)
const CPU_THINK = { busy: null };
function cpuThink() { return CPU_THINK.busy || (CPU_THINK.busy = cpuThinkRun()); }
async function cpuThinkRun() {
    try {
        while (G && !G.gameOver && G.pending && G.pending.kind === 'think') {
            const g0 = G, d = G.pending;
            const slow = setTimeout(() => updateCpuStatus(true, tr("CPU analysiert...")), 250);
            const opts = await cpuRespond(G, d.who);
            clearTimeout(slow);
            if (G !== g0 || G.pending !== d) break;                                         // neues Spiel / Rückgängig
            G.pending = null;
            if (respondDecide(G, d.who, opts || [], false)) process(G);
            refreshDisplay(G);
            if (!(G.pending && G.pending.kind === 'think')) updateCpuStatus(false);
            render(); playEventAnimations();
        }
    } catch (e) { console.error('CPU-Antwort-Fehler:', e); }
    finally { CPU_THINK.busy = null; }
    if (G && !(G.pending && G.pending.kind === 'think') && UNDO.deferred) { const u = UNDO.deferred; UNDO.deferred = null; if (u.g === G) { commitUndoSnapshot(u.snap, u.action); render(); } }
    if (G && !G.gameOver) { if (G.hotseat) hotseatCheck(); setTimeout(driveCpu, 30); }
}

// Online: CPU-Plätze (2 gegen 2, Raid, übernommene Plätze) rechnet der Host, sobald alle Starthände gewählt sind
function netCpuHere() { return typeof NET !== 'undefined' && NET.role === 'host' && !!G && G.online && netAllReady(); }
// Kann bei diesem Angriff kein Gegner etwas tun? Keine Antwort (Instant, Kraft, Helden-Flip, Quest – getPriorityActions)
// und kein Protector, der blocken dürfte (protectorsFor). Nur für die Optik (Angriffswelle in driveCpu), auf einer Kopie.
function foesIdle(s, pid, act) {
    try {
        const c = cloneState(s); c.real = false; c.humans = [];
        const def = findCharacter(c, act.defenderUid);
        if (!def || !findCharacter(c, act.attackerUid)) return false;
        c.battle = { att: act.attackerUid, def: act.defenderUid, apid: pid, dpid: ctrlOf(c, def) };
        if (protectorsFor(c).length) return false;
        c.battle = null;
        return foePids(c, pid).every(f => !getPriorityActions(c, f).length);
    } catch (e) { return false; }
}
// Wachhund (Nutzer 20.12.2026: "wenn das Spiel nicht weiterläuft, ist das das Schlimmste"): ändert sich die Partie WATCHDOG_MS lang nicht,
// obwohl kein Mensch gefragt ist (CPU denkt nicht mehr, Worker antwortet nie, Animation endet nie, niemand treibt den Zug), wird sie
// angestoßen: CPU-Lauf neu starten, offene CPU-Frage passen, stehenden Zug fortsetzen; beim zweiten Mal im selben Zug den CPU-Zug beenden.
// Jeder Eingriff: 'err' im Detail-Log und automatische Bug-Meldung (gamelog.js dlAutoBug). Prüft alle 5 s ohne Neuzeichnen (CLAUDE.md Regel 5).
const WATCHDOG_MS = 30000, WATCHDOG = { gen: 0, sig: '', t: 0, kickTurn: -1, kickSig: '' };
function watchdogSig(s) {
    return [s.turn, s.activePlayer, s.phase, s.queue.length, s.chain.length, s.win ? s.win.prio + ':' + s.win.passes : '', s.pending ? s.pending.kind + ':' + (s.pending.pid || s.pending.who) : '',
        s.battle ? s.battle.step : '', allPl(s).map(p => [p.hand.length, p.deck.length, p.graveyard.length, p.hero.damage, p.allies.length, p.resources.length, p.resources.filter(r => r.exhausted).length].join('.')).join(',')].join('|');
}
// Wartet die Partie zu Recht auf einen Menschen (oder ist sie gar nicht sichtbar)? Dann zählt die Zeit nicht.
function watchdogHumanWait(s) {
    if (s.online || s.gameOver || (typeof document !== 'undefined' && document.hidden)) return true;
    if (typeof mmGamePaused === 'function' && mmGamePaused()) return true;
    if (typeof TUT !== 'undefined' && TUT.active) return true;
    if (HOTSEAT.open || UI.modalWait) return true;
    const mull = document.getElementById('hs-mulligan'); if (mull && mull.style.display && mull.style.display !== 'none') return true;
    if (s.pending) return s.pending.kind !== 'think' && isHuman(s, s.pending.pid);
    return isIdle(s) && isHuman(s, s.activePlayer);
}
function watchdogTick() {
    const s = typeof G !== 'undefined' ? G : null, now = Date.now();
    if (!s || !s.real || watchdogHumanWait(s)) { WATCHDOG.sig = ''; WATCHDOG.t = now; return; }
    const sig = watchdogSig(s);
    if (sig !== WATCHDOG.sig) { WATCHDOG.sig = sig; WATCHDOG.t = now; return; }
    if (now - WATCHDOG.t >= WATCHDOG_MS) { WATCHDOG.t = now; watchdogKick(s, sig); }
}
function watchdogKick(s, sig) {
    const d = s.pending, again = WATCHDOG.kickTurn === s.turn && WATCHDOG.kickSig === sig;
    const what = `turn ${s.turn}, P${s.activePlayer}, phase ${s.phase}, pending ${d ? d.kind + ' P' + (d.pid || d.who) : '-'}, queue ${s.queue.length}, chain ${s.chain.length}, cpu loop ${_cpuRunning ? 'running' : 'idle'}`;
    if (typeof dlAutoBug === 'function') dlAutoBug(s, 'watchdog:' + s.phase + (again ? ':again' : ''), `AUTO: WATCHDOG – no progress for ${WATCHDOG_MS / 1000} s (${what})${again ? ' – second time this turn: ending the turn' : ' – restarting the CPU'}`);
    if (typeof dlog === 'function') dlog(s, 'err', `WATCHDOG: no progress for ${WATCHDOG_MS / 1000} s (${what})`);
    WATCHDOG.kickTurn = s.turn; WATCHDOG.kickSig = sig;
    // Alten CPU-Lauf abhängen (er hört bei der nächsten Gelegenheit auf, gen) und Hintergrund-Rechnung verwerfen
    WATCHDOG.gen++; _cpuRunning = false; CPU_THINK.busy = null; UI.busy = false; UI.flipWait = null; CPU_SKIP.on = false;
    if (CPU_WORKER.w) { try { CPU_WORKER.w.terminate(); } catch (e) {} CPU_WORKER.w = null; }
    CPU_WORKER.wait.clear();
    try {
        if (d && d.kind === 'think') { s.pending = null; if (respondDecide(s, d.who, [], false)) process(s); }          // Antwort-Vorausschau kam nie: passen
        else if (d && !isHuman(s, d.pid)) { s.pending = null; if (d.kind === 'priority') passPriority(s); else s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) }); process(s); }
        if (!s.pending && !isIdle(s)) { process(s); if (!s.pending && !isIdle(s) && resumeStalled(s, 'watchdog')) process(s); }
        if (again && isIdle(s) && !isHuman(s, s.activePlayer)) { forceEndTurn(s, 'watchdog'); process(s); }
    } catch (e) { console.error('Wachhund-Fehler:', e); }
    updateCpuStatus(false); render(); playEventAnimations();
    setTimeout(driveCpu, 30);
}
setInterval(watchdogTick, 5000);
// CPU steuern: läuft, solange die CPU am Zug ist und keine Entscheidung des Menschen offen ist
let _cpuRunning = false;
async function driveCpu() {
    if (_cpuRunning || !G || G.gameOver || (G.online && !netCpuHere())) return;            // online: CPU-Plätze steuert nur der Host (nach allen Starthänden)
    _cpuRunning = true;
    let steps = 0, announced = false, turnOf = null, rush = false, fails = 0;
    const game = G, gen = WATCHDOG.gen;                                    // gen: hat der Wachhund die CPU neu gestartet, hört dieser Lauf auf
    try {
        while (!G.gameOver && G === game && gen === WATCHDOG.gen) {
            await menuPauseGate();
            if (G.gameOver || G !== game || gen !== WATCHDOG.gen) break;
            if (UI.flipWait) await UI.flipWait;                       // Flip eines Helden erst ganz zeigen (heroFlipAnim)
            if (UI.modalWait) await UI.modalWait;                     // Auswertungsfenster (Barak: ui.js barakFx) erst bestätigen
            if (G.pending && G.pending.kind === 'think') { await cpuThink(); continue; }   // Antwort einer CPU im Hintergrund (cpuThink)
            if (G.pending) break;                                     // Mensch muss entscheiden
            if (!isIdle(G)) {
                process(G);
                if (!G.pending && !isIdle(G) && resumeStalled(G, 'driveCpu')) process(G);   // Partie stand still (engine.js resumeStalled)
                render(); if (G.pending || !isIdle(G)) break;
            }
            const pid = G.activePlayer;                               // CPU gegen CPU: beide Seiten, sonst nur Spieler 2
            if (isHuman(G, pid)) break;
            if (turnOf !== G.turn) { turnOf = G.turn; steps = 0; announced = false; rush = false; fails = 0; }
            if (!announced) { announced = true; CPU_SKIP.on = false; showTurnBanner(G.raid ? tr`${getPlayer(G, pid).hero.name} ist am Zug!` : G.spectate ? tr`Spieler ${pid} ist am Zug!` : tr("CPU ist am Zug!")); UI.busy = true; render(); await cpuSleep(700); if (pid === 2) cpuSay('turn', 0.35); }
            updateCpuStatus(true, tr("CPU analysiert..."));
            // Keine künstliche Denkpause mehr: die echte Rechenzeit zählt. Rechnet die CPU länger (ab 0,9 s), zeigt sie die Denk-Sprechblase;
            // war sie schneller als CPU_MIN_THINK, wartet sie den Rest (sonst wirken Züge sofort und mechanisch)
            const tThink = performance.now();
            const bubble = !rush && steps > 0 && cpuSpeed() === 'normal' && !CPU_SKIP.on && pid === 2 ? setTimeout(() => cpuSay('think'), 900) : null;
            // Rechnet sie länger, immer eine Denk-Sprechblase (auch beim ersten Schritt), bei sehr langer Rechnung noch eine – sonst wirkt das Spiel eingefroren
            const longT = pid === 2 ? [setTimeout(cpuSayThinking, 2500), setTimeout(cpuSayThinking, 6500)] : [];
            const g0 = G;
            const tutA = G.puzzle && typeof puzCpuAction === 'function' ? puzCpuAction(G) : typeof TUT !== 'undefined' && TUT.active ? tutCpuAction(G) : undefined;   // Tutorial/Puzzle: festes Drehbuch statt KI
            const dec = tutA !== undefined ? (tutA ? { action: tutA, reason: tutA.type === 'PLACE_RESOURCE' ? tr('Ressource') : tutA.type === 'PLAY_CARD' ? G.p2.hand[tutA.handIdx].name : nameOf(G, tutA.attackerUid || tutA.srcUid) } : null)
                : steps < 25 ? await cpuDecide(G, pid, cpuDifficulty()) : null;
            clearTimeout(bubble); longT.forEach(clearTimeout);
            if (!rush) { const left = (steps > 0 ? CPU_MIN_THINK : 250) - (performance.now() - tThink); if (left > 0) await cpuSleep(left); }
            if (G !== g0 || G.gameOver || gen !== WATCHDOG.gen) break;                      // inzwischen neues Spiel / Spiel vorbei / Wachhund
            if (!dec || !dec.action) {
                updateCpuStatus(true, tr("CPU beendet Zug."));
                if (typeof dlog === 'function') dlog(G, 'ai', `CPU P${pid} ends turn (${steps >= 25 ? 'step limit 25' : 'no action better than passing'})${dec && dec.alts ? '\n' + dec.alts.map(a => `      ${a.s.toFixed(2).padStart(9)} (now ${a.now.toFixed(2)})  ${DL_EN(a.d)}`).join('\n') : ''}`, { pid });
                await cpuSleep(400);
                if (G !== g0 || gen !== WATCHDOG.gen) break;                                // inzwischen neues Spiel: nicht dessen Zug beenden
                if (!applyAction(G, { type: 'END_TURN', actorId: pid }, false, pid)) {
                    // Zugende abgelehnt (Pflichtangriff, CR 600.2): sonst fragte die CPU endlos neu und das Spiel hing
                    const forced = getAttackActions(G, pid)[0];
                    if (forced) { await flashArrow(forced.attackerUid, forced.defenderUid); await animateAttack(forced.attackerUid, forced.defenderUid); applyAction(G, forced, false, pid); }
                    else { console.error('CPU kann den Zug nicht beenden', validateAction(G, { type: 'END_TURN' }, pid)); forceEndTurn(G, 'CPU cannot end turn: ' + validateAction(G, { type: 'END_TURN' }, pid)); process(G); }   // nie hängen bleiben
                }
                render(); playEventAnimations();
                if (G.activePlayer === 1 && isIdle(G) && isHuman(G, 1)) showTurnBanner(tr("Dein Zug!"));
                continue;
            }
            updateCpuStatus(true, `CPU: ${dec.reason}`);
            if (typeof dlog === 'function') dlog(G, 'ai', `CPU P${pid} chooses: ${DL_EN(String(dec.reason || ''))}${typeof dec.score === 'number' ? ' (score ' + Math.round(dec.score * 100) / 100 + ')' : ''}${dec.alts ? '\n' + dec.alts.map(a => `      ${a.s.toFixed(2).padStart(9)} (now ${a.now.toFixed(2)})  ${DL_EN(a.d)}`).join('\n') : ''}`, { pid });
            const played = dec.action.type === 'PLAY_CARD' ? getPlayer(G, pid).hand[dec.action.handIdx] : null;
            if (pid === 2 && dec.action.type === 'ATTACK') cpuSay('attack', 0.35);
            else if (pid === 2 && played && (played.cost || 0) >= 5) cpuSay('big', 0.6);
            // Gespielte Karte groß in der Mitte zeigen, Angriffe mit Pfeil ankündigen
            let show = null;
            // Angriffswelle: kann kein Gegner irgendetwas tun (foesIdle), laufen die Angriffe optisch fast gleichzeitig –
            // nur kurzer Pfeil, keine Pausen; die Engine handelt sie wie immer einzeln nacheinander ab
            const quick = dec.action.type === 'ATTACK' && !dec.action.sabotage && foesIdle(G, pid, dec.action);
            if (played) { show = await showcaseCpuCard(played, dec.action.handIdx, pid); await cpuSleep(950); }
            else if (!quick) await cpuSleep(rush ? 250 : 500);
            if (quick) await flashArrow(dec.action.attackerUid, dec.action.defenderUid, 260 * cpuAnim());
            else if (dec.action.type === 'ATTACK') { await flashArrow(dec.action.attackerUid, dec.action.defenderUid, 650 * cpuAnim()); await animateAttack(dec.action.attackerUid, dec.action.defenderUid); }
            if (G !== g0 || gen !== WATCHDOG.gen) { if (show) show.remove(); break; }        // während der Animation neu gestartet: Aktion gehört zur alten Partie
            rush = quick;
            const dmgBefore = G.p2.hero.damage;
            // Aktion wirkt nicht (abgelehnt): ignorieren; nach drei Fehlschlägen im Zug beendet die CPU ihn (sonst bis zu 25 Denkrunden)
            if (!applyAction(G, dec.action, false, pid) && ++fails >= 3) { if (typeof dlog === 'function') dlog(G, 'err', `CPU P${pid}: ${fails} rejected actions this turn – ending turn`, { pid }); steps = 25; }
            steps++;
            render();
            if (show) { await landShowcase(show, played.uid); if ((played.cost || 0) >= 7) screenShake(1.2); }
            playEventAnimations();
            if (pid === 2) cpuReact(dmgBefore);
            await cpuSleep(rush ? 80 : 350);
        }
    } catch (e) {
        console.error("CPU-Fehler:", e);
    } finally {
        if (gen !== WATCHDOG.gen) return;                                                    // der Wachhund hat inzwischen neu gestartet: nichts zurücksetzen
        UI.busy = false;
        updateCpuStatus(false);
        _cpuRunning = false;
        render();
        if (G !== game && G && !G.gameOver) setTimeout(driveCpu, 50);                          // inzwischen ein neues Spiel: dort weiter
        if (!G.gameOver && G.activePlayer === 1 && isIdle(G) && G._turnBannerFor !== G.turn) { G._turnBannerFor = G.turn; }
    }
}
// Debug: die CPU spielt den aktuellen eigenen Zug mit derselben KI wie für ihre Decks (cpuDecide/searchBestAction),
// beendet ihn aber nicht – jede Aktion läuft über humanAct, also bleibt "Rückgängig" möglich (soweit erlaubt)
let _autoMine = false;
async function autoPlayMyTurn() {
    if (_autoMine || !G || G.gameOver || G.online || G.activePlayer !== 1) { if (G && G.activePlayer !== 1) showToast(tr('Nur in deinem Zug')); return; }
    _autoMine = true;
    G._noAutoEnd = G.turn;                                                                // Zug bleibt offen: kein Auto-Zugende, Rückgängig möglich
    const g0 = G, wait = ms => new Promise(r => setTimeout(r, ms));
    try {
        for (let steps = 0; steps < 25 && G === g0 && !G.gameOver && G.activePlayer === 1; steps++) {
            while (UI.busy) await wait(100);
            const d = G.pending;
            if (d && d.pid === 1) {                                                         // eigene Entscheidung wie die KI
                if (d.kind === 'priority') { const o = respondOptions(G, 1)[0]; humanAct(o ? o.a : { type: 'PASS' }); }
                else humanAct({ type: 'CHOOSE', v: aiPick(G, d) });
                await wait(350); continue;
            }
            if (!canActMain(G, 1)) break;
            updateCpuStatus(true, tr("CPU analysiert..."));
            const dec = await cpuDecide(G, 1, cpuDifficulty());
            if (G !== g0 || !dec || !dec.action || !canActMain(G, 1)) break;
            while (UI.busy) await wait(100);
            if (!humanAct(dec.action)) break;
            await wait(450);
        }
    } finally { _autoMine = false; updateCpuStatus(false); render(); }
}

function updateCpuStatus(active, text = "") {
    const box = document.getElementById("cpu-status-box"), txt = document.getElementById("cpu-status-text");
    if (active) { box.style.display = "flex"; txt.textContent = text; }
    else box.style.display = "none";
}

// ---------------------------------------------------------------- Debug: Karte auf die Hand spawnen
// Treffer für eine Kartensuche: ID, exakter Name, sonst eindeutiger Namensanfang, sonst Namensbestandteil.
// Helden und Spielsteine (Token) werden nie angeboten.
function debugCardMatches(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    if (/^\d+$/.test(q)) { const c = CARDS[+q]; return c && c.type !== 'Hero' && !c.isToken ? [+q] : []; }
    const ids = Object.keys(CARDS).map(Number).filter(id => { const c = CARDS[id]; return c && c.type !== 'Hero' && !c.isToken; });
    const low = id => String(CARDS[id].name).toLowerCase();
    const exact = ids.filter(id => low(id) === q);
    if (exact.length) return exact;
    const prefix = ids.filter(id => low(id).startsWith(q));
    if (prefix.length) return prefix;
    return ids.filter(id => low(id).includes(q));
}
// Vorschlagsliste einmalig füllen (alphabetisch, ohne Doppelte)
function debugFillSpawnList() {
    const list = document.getElementById('dbg-spawn-list');
    if (!list || list.dataset.filled) return;
    const names = [...new Set(Object.values(CARDS).filter(c => c && c.type !== 'Hero' && !c.isToken).map(c => c.name))];
    names.sort((a, b) => String(a).localeCompare(String(b), 'en'));
    list.innerHTML = names.map(n => `<option value="${esc(n)}"></option>`).join('');
    list.dataset.filled = '1';
}
function debugSpawnCard() {
    const input = document.getElementById('dbg-spawn-name');
    if (!input) return;
    const q = input.value.trim();
    if (!G || G.gameOver) { showToast(tr('Kein laufendes Spiel.')); return; }
    if (G.pending) { showToast(tr('Gerade läuft eine Entscheidung.')); return; }
    const ids = debugCardMatches(q);
    if (!ids.length) { showToast(tr`Karte nicht gefunden: ${q}`); return; }
    // Mehrere Drucke desselben Namens: bevorzugt eine Karte mit eigenem Effekt (FX)
    const id = ids.find(x => FX[x]) || ids[0];
    const otherNames = [...new Set(ids.map(x => CARDS[x].name))];
    if (otherNames.length > 1) showToast(tr`Mehrdeutig: ${otherNames.slice(0, 4).join(', ')}`, false);
    const inst = makeCardInst(id, false, 1);
    inst.debugSpawn = true;                                                             // wird am Spielende wieder entfernt
    G.p1.hand.push(inst);
    L(G, tr`🛠 Debug: ${CARDS[id].name} auf die Hand gelegt.`);
    input.value = '';
    process(G); refreshDisplay(G); render();
}

// Debug: Größe der Zoom-Karte live einstellen. Das Feld bleibt offen, bis "Fertig" gedrückt wird; solange steht
// immer eine Zoom-Karte in der Mitte (über einer Karte zeigt die echte Vorschau die neue Größe an ihrem Platz).
function openZoomTune() {
    document.body.classList.remove('side-open');
    let box = document.getElementById('zoom-tune');
    if (!box) {
        box = document.createElement('div'); box.id = 'zoom-tune';
        box.innerHTML = `<b>${esc(tr('Größe der Zoom-Karte'))}</b><input type="range" min="25" max="98" step="1"><span class="zt-val"></span>
            <div class="zt-btns"><button type="button" class="zt-auto">${esc(tr('Automatisch'))}</button><button type="button" class="zt-done success">${esc(tr('Fertig'))}</button></div>`;
        document.body.appendChild(box);
        const range = box.querySelector('input'), val = box.querySelector('.zt-val');
        const show = () => {
            const pct = zoomCardPct(), W = zoomCardW(), H = Math.round(W * 1.4);
            range.value = pct || Math.round(H / innerHeight * 100);
            val.textContent = (pct ? tr`${pct} % der Bildschirmhöhe` : tr`Automatisch (${Math.round(H / innerHeight * 100)} %)`) + ` · ${W} × ${H} px`;
            zoomDemo(true);
        };
        range.oninput = () => { try { localStorage.setItem(ZOOM_SIZE_KEY, range.value); } catch (e) {} show(); };
        box.querySelector('.zt-auto').onclick = () => { try { localStorage.removeItem(ZOOM_SIZE_KEY); } catch (e) {} show(); };
        box.querySelector('.zt-done').onclick = () => { zoomDemo(false); box.remove(); };
        box._show = show;
    }
    box._show();
}

function bootGame() {
    translateDom();                                                                       // feste Texte der Seite (Englisch)
    document.body.classList.add('dev');                                                // Tests und Debug (Menü rechts „Tests“) überall sichtbar – auf Wunsch auch auf GitHub Pages (Handy-Tests)
    if (matchMedia('(hover: none)').matches) { const h = document.querySelector('.db-hint'); if (h) h.textContent = tr('Tippen: hinzufügen · „−“ in der Deckliste: entfernen'); }
    // Tastatur: Leertaste/Enter = Zug beenden, Strg+Z = Rückgängig, Esc = Fenster schließen / Abbrechen
    const openModals = () => ['decision-modal', 'deck-builder-modal', 'sim-modal', 'deck-overview-modal', 'graveyard-modal', 'booster-modal', 'db-io-modal', 'choice-modal', 'hs-mulligan', 'gameover']
        .map(id => document.getElementById(id)).filter(m => m && getComputedStyle(m).display !== 'none');
    document.addEventListener('keydown', (e) => {
        if (e.target.closest && e.target.closest('input, textarea, select')) return;
        const open = openModals();
        if (e.key === 'Escape') {
            const dm = open.find(m => m.id === 'decision-modal');
            if (dm) { const b = [...dm.querySelectorAll('#decision-actions button')].find(x => x.textContent === tr('Abbrechen')); if (b) b.click(); return; }
            const close = open.find(m => ['sim-modal', 'deck-overview-modal', 'graveyard-modal'].includes(m.id) && !m.classList.contains('pick'));
            if (close) { if (close.id === 'sim-modal') { if (SIM_STOP.running) simToBackground(); else document.getElementById('sim-close-btn').click(); } else close.style.display = 'none'; }   // laufende Simulation: Esc = im Hintergrund weiter
            else if (open.length) {}
            else if (typeof psOpen === 'function' && psOpen()) closePlay();                    // Spielen-Bildschirm (auch über der Partie) schließen
            else if (typeof mmVisible === 'function' && mmVisible()) mmEscape();               // im Hauptmenü: Unterfenster zu bzw. zurück ins Spiel
            else if (typeof openMainMenu === 'function' && !['rl-root', 'learn-modal', 'hotseat'].some(id => { const x = document.getElementById(id); return x && getComputedStyle(x).display !== 'none'; })) openMainMenu();   // Esc im Spiel: Hauptmenü
            return;
        }
        if (open.length || !G || G.gameOver || (typeof mmVisible === 'function' && mmVisible())) return;   // Hauptmenü offen: Partie dahinter nicht bedienbar
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (canActMain(G, 1)) endTurn(); }
        else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (canUndo()) undoLastAction(); }
    });
    document.documentElement.lang = LANG;
    // Menü rechts: Maus auf den Reiter/ins Menü → auf, Maus raus → nach kurzer Pause zu (nicht, solange ein Auswahlfeld darin aktiv ist).
    // Antippen des Reiters (Touch) klappt auf; ein Tipp außerhalb klappt wieder zu.
    const side = document.getElementById("side-panel"), tab = document.getElementById("side-tab");
    let sideTimer = 0;
    const openSide = () => { clearTimeout(sideTimer); if (!document.body.classList.contains('side-open')) sideZoomSync(); document.body.classList.add('side-open'); };
    const closeSide = (delay = 350) => { clearTimeout(sideTimer); sideTimer = setTimeout(() => { if (side.contains(document.activeElement) && (document.activeElement.tagName === 'SELECT' || document.activeElement.type === 'range')) return; document.body.classList.remove('side-open'); }, delay); };
    tab.addEventListener('mouseenter', openSide); tab.onclick = openSide;
    side.addEventListener('mouseenter', openSide); side.addEventListener('mouseleave', () => closeSide());
    document.addEventListener('pointerdown', e => { if (document.body.classList.contains('side-open') && !side.contains(e.target) && e.target !== tab) closeSide(0); });
    side.addEventListener('change', e => { if (e.target.tagName === 'SELECT' || e.target.type === 'range') e.target.blur(); });
    // Vollbild (ohne Browserleisten): Knopf im Menü; auf Touch-Geräten automatisch beim ersten Antippen, dazu Querformat
    const fsBtn = document.getElementById("btn-fullscreen");
    const fsEl = document.documentElement, fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    const enterFs = () => { const r = fsEl.requestFullscreen || fsEl.webkitRequestFullscreen; if (!r || fsOn()) return; Promise.resolve(r.call(fsEl)).then(() => { try { if (!document.body.classList.contains('pf-game')) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); };
    const updFs = () => { fsBtn.textContent = fsOn() ? tr('Vollbild aus') : tr('Vollbild'); };
    fsBtn.onclick = () => { if (fsOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else enterFs(); };
    document.addEventListener('fullscreenchange', updFs); document.addEventListener('webkitfullscreenchange', updFs);
    if (!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen)) fsBtn.style.display = 'none';   // z. B. iPhone: dort über den Startbildschirm
    // Handy/Tablet (Touch): jedes Antippen holt den Vollbildmodus zurück, falls er verlassen wurde (Zurück-Geste o. Ä.).
    // Ohne Berührung geht es nicht – Browser erlauben Vollbild nur als Reaktion auf eine Eingabe. Der Knopf ist dort überflüssig.
    if (matchMedia('(pointer: coarse)').matches && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) {
        document.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch' && !fsOn()) enterFs(); }, true);
        fsBtn.style.display = 'none';
    }
    updFs();
    document.getElementById("btn-end-turn").onclick = endTurn;
    document.getElementById("big-end-turn").onclick = endTurn;
    document.getElementById("btn-cancel-action").onclick = cancelAction;
    document.getElementById("btn-undo").onclick = undoLastAction;
    document.getElementById("btn-test-setup").onclick = loadQuickTest;
    document.getElementById("btn-run-tests").onclick = () => loadFeature('tests').then(runAutomatedTests);   // tests.js erst beim Klick
    document.getElementById("btn-auto-turn").onclick = autoPlayMyTurn;
    cpuBoostUi();
    document.getElementById("btn-draw").onclick = () => { if (!G.pending) { drawCards(G, G.p1, 1); process(G); refreshDisplay(G); render(); } };
    document.getElementById("btn-spawn-card").onclick = debugSpawnCard;
    document.getElementById("btn-zoom-tune").onclick = openZoomTune;
    document.getElementById("btn-fx-test").onclick = () => { if (typeof mmHide === 'function') mmHide(); loadFxTest(); };
    document.getElementById("btn-prompt-test").onclick = () => loadPromptTest(0);
    document.getElementById("btn-compact-test").onclick = () => loadCompactTest();
    document.getElementById("btn-puzzle-test").onclick = () => loadPuzzle(0);
    document.getElementById("btn-card-test").onclick = () => loadCardTest();
    document.getElementById("btn-death-test").onclick = () => { if (typeof mmHide === 'function') mmHide(); loadDeathTest(); };
    const spawnInput = document.getElementById("dbg-spawn-name");
    spawnInput.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); debugSpawnCard(); } };
    debugFillSpawnList();
    setTimeout(netBackground, 3000);                                                      // im Hintergrund verbinden: Hinweise auf neue Lobbys
    document.getElementById("sim-close-btn").onclick = () => { SIM_STOP.req = true; SIM_STOP.closed = true; document.getElementById("sim-modal").style.display = "none"; const b = document.getElementById("sim-badge"); if (b) b.style.display = "none"; };   // laufende Simulation beenden (keine Hintergrund-Anzeige)
    document.getElementById("deck-overview-close-btn").onclick = () => { document.getElementById("deck-overview-modal").style.display = "none"; };
    document.getElementById("graveyard-close-btn").onclick = () => { document.getElementById("graveyard-modal").style.display = "none"; };
    document.getElementById("graveyard-modal").onclick = (e) => { if (e.target.id === "graveyard-modal" && !e.target.classList.contains('pick')) e.target.style.display = "none"; };   // Auswahl im Friedhof: nur über die Knöpfe
    document.getElementById("btn-mask-test").onclick = loadMaskTest;

    // Simulationen: Anzahl über das spieleigene Eingabefenster (statt prompt)
    const simRun = async (fn) => { try { await fn(); } catch (e) { console.error(e); document.getElementById("sim-content").innerHTML = tr`<div style="color:#f87171;">Fehler: ${esc(e.message)}</div>`; } };
    // Alle eigenen Decks (ohne Turnier-Decks) gegeneinander, jede Paarung in beiden Reihenfolgen
    document.getElementById("btn-simulate").onclick = () => {
        const decks = loadCustomDecks().filter(d => d && CARDS[d.hero] && simDeckOk(d) && !isTourneyDeck(d));
        if (decks.length < 2) { showToast(tr('Du brauchst mindestens zwei eigene Decks mit 60 Karten.'), false, 3000); return; }
        uiAskNumber(tr('CPU vs CPU Simulation'), tr`Wie viele Spiele pro Deck-Paar? (${decks.length} eigene Decks = ${decks.length * decks.length} Paarungen; Standard: 3)`, 3, 1,
            n => simRun(() => runSimulation(n, decks, tr`CPU vs CPU – eigene Decks (${decks.length})`)));
    };
    document.getElementById("btn-simulate-tourney").onclick = () => {
        const n0 = tourneySimDecks().filter(simDeckOk).length;
        uiAskNumber(tr('Turnierdeck-Simulation'), tr`Wie viele Spiele pro Deck-Paar? (${n0} Decks = ${n0 * n0} Paarungen; Standard: 1)`, 1, 1, n => simRun(() => runTourneySimulation(n)));
    };
    document.getElementById("btn-simulate-meta").onclick = () => {
        const n0 = metaSimDecks().length;
        if (n0 < 2) { showToast(tr('Keine spielbaren Meta-Decks gefunden.'), false, 3000); return; }
        uiAskNumber(tr('Meta-Deck-Simulation'), tr`Wie viele Spiele pro Deck-Paar? (${n0} Decks = ${n0 * n0} Paarungen; Standard: 1)`, 1, 1, n => simRun(() => runMetaSimulation(n)));
    };
    const comboBtn = document.getElementById("btn-combo-test");
    if (comboBtn) comboBtn.onclick = () => {
        const { combo, ctrl } = comboTestDecks();
        if (!combo.length) { showToast(tr('Kein Deck mit Combo-Profil gefunden.'), false, 3000); return; }
        const ask = () => uiAskNumber(tr('Combo-CPU-Test'), tr`Wie viele Partien je Deck? (${combo.length} Combo-Decks + ${ctrl.length} zur Kontrolle; neue gegen alte CPU, Sitz wechselt; Standard: 10)`, 10, 2, n => simRun(() => runComboCpuTest(n)));
        const last = comboTestLoad();   // letztes Ergebnis (gespeichert in runComboCpuTest)
        if (!last || SIM_STOP.running) { ask(); return; }
        openDecisionModal(tr('Combo-CPU-Test'), esc(tr`Letzter Lauf: ${last.done} von ${last.planned} Spielen, ${new Date(last.date).toLocaleString(LANG === 'de' ? 'de-DE' : 'en-GB')}.`), [
            { label: tr('Letztes Ergebnis ansehen'), cls: 'success', action: () => comboTestShow(last) },
            { label: tr('Neu starten'), action: ask },
            { label: tr('Abbrechen'), action: () => {} }]);
    };
    const allBtn = document.getElementById("btn-simulate-alldecks");
    if (allBtn) allBtn.onclick = () => {
        const n0 = drAllDecks().length;
        const askFull = () => uiAskNumber(tr('Alle Decks'), tr`Wie viele Spiele pro Deck-Paar? (${n0} Decks = ${n0 * n0} Paarungen; Standard: 1)`, 1, 1, n => simRun(() => runAllDecksSimulation(n)));
        const askNew = () => uiAskNumber(tr('Neue Decks einordnen'), tr('Wie viele Spiele gegen jedes Deck im Feld? (beide Reihenfolgen; Standard: 4)'), 4, 2, n => simRun(() => runNewDecksSimulation(n)));
        // Gibt es schon eine Rangliste: komplett neu oder nur die Decks, die noch nicht (oder in alter Fassung) drinstehen
        const data = drLoad(), nRated = Object.keys(data.decks).length;
        if (!nRated) { askFull(); return; }
        const nMiss = drAllDecks().filter(d => !drEntry(d, data)).length;
        const btns = [{ label: tr('Komplett neu'), action: askFull }];
        if (nMiss) btns.unshift({ label: tr`Nur fehlende (${nMiss})`, cls: 'success', action: askNew });
        btns.push({ label: tr('Abbrechen'), action: () => {} });
        openDecisionModal(tr('Alle Decks'), esc(nMiss ? tr`${nRated} Decks sind schon in der Statistik, ${nMiss} fehlen (neu oder geändert). Kompletten Test machen oder nur die fehlenden Decks gegen das Feld testen?`
            : tr`Alle ${nRated} Decks sind schon in der Statistik. Kompletten Test neu machen?`), btns);
    };
    const newBtn = document.getElementById("btn-simulate-newdecks");
    if (newBtn) newBtn.onclick = () => uiAskNumber(tr('Neue Decks einordnen'), tr('Wie viele Spiele gegen jedes Deck im Feld? (beide Reihenfolgen; Standard: 4)'), 4, 2, n => simRun(() => runNewDecksSimulation(n)));
    const rankBtn = document.getElementById("btn-deck-ranking");
    if (rankBtn) rankBtn.onclick = showDeckRanking;
    document.getElementById("btn-simulate-all").onclick = () =>
        uiAskNumber(tr('All-Cards Test'), tr("Wie viele All-Cards-Spiele? (Standard: 100)"), 100, 10, n => simRun(() => runSimulationAllCards(n)));

    const imgPathInput = document.getElementById("cfg-img-path");
    if (imgPathInput) {
        _cfgImgPath = imgPathInput.value.trim() || "AZEROTH-{id}-EA.png";
        imgPathInput.onchange = (e) => { _cfgImgPath = e.target.value.trim() || "AZEROTH-{id}-EA.png"; render(); };
    }
    document.getElementById("go-again").onclick = () => { if (G && G.online) { netBackToRoom(); return; } document.getElementById("log-area").innerHTML = ""; if (G && G.raid && typeof initRaid === 'function') { initRaid(G.raid.id, RAID_UI.seats.map(x => ({ ...x }))); return; } if (G && G.team && typeof initTeam === 'function') { initTeam(PS.team.map(x => ({ ...x }))); return; } initGame(..._lastDecks); };   // Raid / 2 gegen 2: gleiche Plätze
    // Neues Spiel: Spielen-Bildschirm im Hauptmenü (zuletzt gewählter Modus)
    document.getElementById("go-new").onclick = () => { if (G && G.online) { netBackToRoom(); return; } hideGameOver(); if (typeof openPlay === 'function') { openMainMenu(); openPlay(); } else { document.getElementById("log-area").innerHTML = ""; initGame(); } };
    document.getElementById("go-close").onclick = hideGameOver;
    // Einstellungen (Schwierigkeit, Tempo, Ton, Bilder …): Hauptmenü → Optionen (js/options.js)
    // Klick/Tipp auf eine freie Stelle (nicht auf Karten – die will man während des CPU-Zugs lesen) überspringt die Pausen
    document.getElementById("arena").addEventListener('click', (e) => { if (G && !isHuman(G, G.activePlayer) && !e.target.closest('.card-wrapper, button')) skipCpuPauses(); });
    probeImageDirs(updateImgStyleOptions);
    // Untermenü "Tests"
    const more = document.getElementById("side-more");
    more.open = false;                                                                  // startet immer eingeklappt
    try { sfx.muted = localStorage.getItem('wow_tcg_muted') === '1'; } catch (e) {}     // Ton (Optionen → Audio)
    initUiHandlers();
    if (typeof openMainMenu === 'function') openMainMenu(true); else initGame();   // Start im Hauptmenü (mainmenu.js), sofort deckend
    resumeLastMatch();                                                                  // gemerkte Partie gegen die CPU: direkt weiterspielen
    // Abdeckung vom Seitenstart weich ausblenden, sobald das Hauptmenü steht
    const cover = document.getElementById('boot-cover');
    if (cover) requestAnimationFrame(() => { cover.classList.add('gone'); setTimeout(() => cover.remove(), 1000); });
}
// Bausteine, die erst bei Benutzung laden (Start schneller, Tablet): Name → Dateien in Reihenfolge. Neue große Modi
// (z. B. eine Kampagne) hier eintragen statt in index.html und vor dem Öffnen loadFeature('name') abwarten.
// Gleiche Versionsnummer wie main.js (Cache). Jede Datei läuft als eigene kurze Aufgabe – die Seite bleibt bedienbar.
const LAZY_JS = {
    roguelike: ['rl_enemy_decks', 'roguelike_data', 'roguelike', 'roguelike_debug'],   // rl_enemy_decks: gespeicherte Gegnerdecks (Galerie-Editor)   // Hauptmenü „Roguelike“ (mainmenu.js); der KI-Worker lädt roguelike_data selbst
    forge: ['cardforge_breaks', 'cardforge_draw', 'cardforge_tpl', 'cardforge', 'cardforge_print', 'cardforge_blocks'],                            // Hauptmenü „Kartenschmiede“ (eigene Karten bauen; css/cardforge.css lädt cardforge.js)
    raidrules: ['raidrules'],                                          // Regelkarten der Raids und Dungeons (Info-Knopf im Spielen-Bildschirm)
    changelog: ['changelog'],                                          // Hauptmenü „Neuigkeiten“
    cardlang: ['cardtext', 'cardlang_de', 'cardlang_tone', 'cardlang_de_2', 'cardlang_de_3', 'cardlang_de_6', 'cardlang_de_7', 'cardlang_de_8', 'cardlang_de_9', 'cardlang_de_10', 'cardlang_de_11', 'cardlang_de_12', 'cardlang_de_13', 'cardlang_de_14', 'cardlang_de_30', 'cardlang_de_55', 'cardlang_de_56', 'cardlang_de_57', 'cardlang_de_58', 'cardlang_de_59', 'cardlang_de_60', 'cardlang_de_61', 'cardlang_de_94', 'cardlang_de_0', 'cardlang_de_namen'],   // Optionen → Darstellung „Kartensprache“ (cardlang.js)
    tests: ['tests'],                                                  // Seitenleiste „Tests“
};
const LAZY_FILES = {};
function loadJsFile(f) {
    if (LAZY_FILES[f]) return LAZY_FILES[f];
    const ver = ((document.querySelector('script[src*="main.js"]') || {}).src || '').replace(/^[^?]*/, '');
    return LAZY_FILES[f] = new Promise((res, rej) => {
        const el = document.createElement('script'); el.src = 'js/' + f + '.js' + ver;
        el.onload = () => res();
        el.onerror = () => { delete LAZY_FILES[f]; el.remove(); showToast(tr`Laden fehlgeschlagen: ${f}.js`, true, 3000); rej(new Error(f)); };
        document.body.appendChild(el);
    });
}
function loadFeature(name) {
    return (LAZY_JS[name] || []).reduce((p, f) => p.then(() => loadJsFile(f)), Promise.resolve());
}

// Bildschirm bleibt an, solange eine Partie läuft (Screen Wake Lock; Tablets/Handys gingen sonst aus, während die CPU
// zieht oder man überlegt). Ohne Unterstützung (ältere Browser, file://) passiert einfach nichts.
const WAKE = { lock: null, busy: false };
function wakeUpdate() {
    if (!('wakeLock' in navigator) || WAKE.busy) return;
    const want = document.visibilityState === 'visible' && typeof G !== 'undefined' && !!G && !G.gameOver && wakeOn();   // Optionen → Allgemein
    if (want && !WAKE.lock) {
        WAKE.busy = true;
        navigator.wakeLock.request('screen').then(l => { WAKE.lock = l; l.addEventListener('release', () => { WAKE.lock = null; }); })
            .catch(() => {}).finally(() => { WAKE.busy = false; });
    } else if (!want && WAKE.lock) { WAKE.lock.release().catch(() => {}); WAKE.lock = null; }
}
document.addEventListener('visibilitychange', wakeUpdate);
// Liegt ein deckendes Vollbild-Fenster über dem Spielfeld (Hauptmenü, Deck-Builder, Deck-Übersicht, Booster, Simulation,
// Roguelike), wird das Spielfeld unsichtbar geschaltet. Sonst zeichnet der Browser das verdeckte Brett weiter mit: auf dem
// Tablet (hohe Pixeldichte) reichte dann der Grafikspeicher nicht und Karten im Fenster blieben leer (Chrome: "tile memory limits exceeded").
const COVER_IDS = ['main-menu', 'deck-builder-modal', 'deck-overview-modal', 'booster-modal', 'sim-modal', 'rl-root', 'forge'];   // je ID statt querySelectorAll mit Liste: die lief über den ganzen DOM (Tablet bis 10 ms, 4× je Sekunde)
setInterval(() => {
    const arena = document.getElementById('arena'); if (!arena) return;
    const covered = COVER_IDS.map(id => document.getElementById(id)).filter(Boolean).some(e => {
        if (e.style.display === 'none') return false;                                        // per Inline-Stil zu: ohne Stil-Abfrage überspringen
        if (e.id === 'main-menu' && e.classList.contains('has-board')) return false;           // Hauptmenü mit Partie dahinter: Spielfeld scheint abgedunkelt durch
        const cs = getComputedStyle(e);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .99 && !e.classList.contains('out');
    });
    const v = covered ? 'hidden' : '';
    if (arena.style.visibility !== v) arena.style.visibility = v;
}, 250);
// Tablet-App (android/, window.WTCG): Bildrate nach Bedarf. Solange sich etwas bewegt (Animationsschleifen über
// requestAnimationFrame, CSS-Animationen/Übergänge), meldet die Seite das; steht das Bild, schaltet die App das Display herunter.
// App ab 1.4 (WTCG.alwaysHigh): Rate bleibt immer hoch – kein Melden mehr (sparte das Umschalten, das beim Tippen hakte)
if (window.WTCG && typeof window.WTCG.active === 'function' && typeof window.WTCG.alwaysHigh !== 'function') {
    let lastRaf = 0;
    const raf0 = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = cb => { lastRaf = performance.now(); return raf0(cb); };
    setInterval(() => {
        const moving = performance.now() - lastRaf < 400
            || (document.getAnimations ? document.getAnimations().some(a => a.playState === 'running') : false);
        if (moving) try { window.WTCG.active(); } catch (e) {}
    }, 300);
}
// FPS-Anzeige zum Vergleichen von Browsern/Geräten: nur mit "?fps" in der Adresse (z. B. http://localhost:8080/?fps)
if (/[?&]fps\b/.test(location.search)) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:6px;top:6px;z-index:2147483647;pointer-events:none;font:700 14px monospace;color:#7CFC00;background:rgba(0,0,0,.7);padding:3px 6px;border-radius:4px';
    document.documentElement.appendChild(el);
    let n = 0, t0 = performance.now(), worst = 0, last = t0;
    const loop = (t) => { n++; worst = Math.max(worst, t - last); last = t;
        if (t - t0 >= 500) { el.textContent = `${Math.round(n * 1000 / (t - t0))} fps · max ${worst.toFixed(1)} ms`; n = 0; t0 = t; worst = 0; }
        requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
}
setInterval(wakeUpdate, 3000);

if (document.readyState === 'loading') window.addEventListener("DOMContentLoaded", bootGame);
else bootGame();
