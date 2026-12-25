// ============================================================================
// ANGEPASSTE KARTEN: spielbare Kopien von Originalkarten mit anderen Kosten, Werten oder Schlüsselwörtern (Kartenschmiede).
// Das Original wird nie verändert. Alles, was die Kopie ausmacht, steckt in ihrer Kennung – eine Zahl ab 2^50:
//   Original (17 Bit) · Kosten (5) · Wert 1 (7) · Wert 2 (7) · Schlüsselwörter (6) · Assault (4) · Mend (4)
// Deshalb brauchen Worker, Simulation, Spielstand und Deck-Abgleich nichts außer der Kennung (CU.ensure baut die Karte daraus).
// Neue Karten aus Bausteinen (cardblocks.js), auch Helden (deck.hero), Quests und Orte, haben Kennungen ab 2^51: Prüfsumme ihrer Beschreibung (def). Die Beschreibung reist mit dem Deck
// (deck.defs) und dem Spieler (p.cuDefs); eine Kennung gilt nur, wenn sie zur Beschreibung passt.
// In CARDS/FX stehen die Kopien NICHT aufzählbar: Nachschlagen geht überall, Booster, Zufall, Tests und Listen über alle Karten sehen sie nie.
// Im Spiel trägt die Karte die ID des Originals (makeCardInst: upgradedFrom), damit alle Kartenregeln greifen; c.cu merkt sich die Kopie.
// DOM-frei (läuft auch in den Workern); das Bild malt js/customcards_ui.js.
// ============================================================================
const CU = (() => {
    const BASE = 2 ** 50, OWN = 2 ** 51, KEY = 'wow_tcg_custom_cards', KEY_DEFS = 'wow_tcg_custom_defs', DEFS = new Map();
    const KW = ['protector', 'elusive', 'ferocity', 'stealth', 'longRange', 'untargetable'], NUM = ['assault', 'mend'];
    const EN = { protector: 'Protector', elusive: 'Elusive', ferocity: 'Ferocity', stealth: 'Stealth', longRange: 'Long-Range', untargetable: 'Untargetable', assault: 'Assault', mend: 'Mend' };
    const DE = { protector: 'Beschützer', elusive: 'Unangreifbar', ferocity: 'Wildheit', stealth: 'Verstohlenheit', longRange: 'Reichweite', untargetable: 'Als Ziel unwählbar', assault: 'Sturmangriff', mend: 'Heilen' };
    const TYPES = ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'];
    const LIMIT = { cost: 31, v1: 99, v2: 99, assault: 15, mend: 15 };
    const slots = c => c.type === 'Ally' ? ['atk', 'hp'] : c.type === 'Weapon' ? ['atk', 'strike'] : c.type === 'Armor' ? ['def'] : [];
    const is = id => typeof id === 'number' && id >= BASE;
    // ---------------------------------------------------------------- Baustein-Karten: Beschreibung ↔ Kennung
    const isOwn = id => typeof id === 'number' && id >= OWN;
    const isNew = id => isOwn(id) && !(def(id) || {}).re;                                  // ganz neue Karte (CUSTOM); sonst geänderte Originalkarte (REBALANCED)
    function hash(str) {                                                                    // cyrb53, auf 50 Bit gekürzt
        let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
        a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
        return ((2097151 & b) % 262144) * 4294967296 + (a >>> 0);
    }
    const stored = () => { try { return JSON.parse(localStorage.getItem(KEY_DEFS) || '{}') || {}; } catch (e) { return {}; } };
    // Beschreibung prüfen und merken → Kennung oder null (want: Kennung, die herauskommen muss)
    function define(d, want) { const c = CB.clean(d); if (!c) return null; const id = OWN + hash(JSON.stringify(c)); if (want && id !== want) return null; DEFS.set(id, c); return id; }
    function def(id) { if (!isOwn(id)) return null; if (!DEFS.has(id)) { const d = stored()[id]; if (d) define(d, id); } return DEFS.get(id) || null; }
    const learn = o => { if (o && typeof o === 'object') for (const k in o) if (!DEFS.has(+k)) define(o[k], +k); };
    const auras = () => [...DEFS.keys()].filter(id => FX[id] && FX[id].aura);
    const defsOf = ids => { const o = {}; for (const id of new Set(ids)) { const d = def(id); if (d) o[id] = d; } return Object.keys(o).length ? o : null; };
    const can = c => !!c && !c.isToken && !c.cu && !c.upgradedFrom && TYPES.includes(c.type) && Number.isInteger(c.id) && c.id < 131072 && Number.isInteger(c.cost);
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));

    // Eigenschaften einer Karte, die sich anpassen lassen
    function props(c) {
        const o = { cost: c.cost || 0 }; for (const k of slots(c)) o[k] = c[k] || 0;
        if (c.type === 'Ally') { for (const k of KW) o[k] = !!c[k]; for (const k of NUM) o[k] = +c[k] || 0; }
        return o;
    }
    // Original + geänderte Eigenschaften → Kennung (unverändert: die ID des Originals)
    function encode(baseId, ch) {
        const b = CARDS[baseId]; if (!can(b)) return null;
        const p = { ...props(b), ...ch }, s = slots(b), base = props(b); let same = true;
        p.cost = clamp(p.cost, 0, LIMIT.cost); s.forEach((k, i) => p[k] = clamp(p[k], k === 'hp' && base.hp > 0 ? 1 : 0, i ? LIMIT.v2 : LIMIT.v1)); for (const k of NUM) p[k] = clamp(p[k], 0, LIMIT[k]);
        if (b.type === 'Ally') for (const k of locked(b)) p[k] = base[k];
        for (const k in base) if ((base[k] || 0) !== (p[k] || 0)) same = false;
        if (same) return baseId;
        let n = baseId; n = n * 32 + p.cost; n = n * 128 + (s[0] ? p[s[0]] : 0); n = n * 128 + (s[1] ? p[s[1]] : 0);
        n = n * 64 + KW.reduce((x, k, i) => x + (p[k] ? 1 << i : 0), 0); n = n * 16 + p.assault * (b.type === 'Ally'); n = n * 16 + p.mend * (b.type === 'Ally');
        return BASE + n;
    }
    function decode(id) {
        if (!Number.isSafeInteger(id) || !is(id) || isOwn(id)) return null;
        let n = id - BASE; const take = m => { const r = n % m; n = Math.floor(n / m); return r; };
        const mend = take(16), assault = take(16), kw = take(64), v2 = take(128), v1 = take(128), cost = take(32), b = CARDS[n]; if (!can(b)) return null;
        const p = { cost }, s = slots(b); if (s[0]) p[s[0]] = v1; if (s[1]) p[s[1]] = v2;
        if (b.type === 'Ally') { KW.forEach((k, i) => { p[k] = !!(kw >> i & 1); }); p.assault = assault; p.mend = mend; }
        return encode(n, p) === id ? { base: n, p } : null;                                // nur gültige, eindeutige Kennungen
    }

    // ---------------------------------------------------------------- Kartentext: nur die Schlüsselwörter am Anfang ändern sich, der Rest bleibt wörtlich
    const word = (k, n, de) => (de ? DE : EN)[k] + (NUM.includes(k) ? ' ' + n : '');
    const REM = '(?:\\s*_?\\([^()]*[a-zà-ÿ]{3}[^()]*\\)_?)?';                           // Erinnerungstext
    // „… Hero Required“, Ruf und Talent stehen gedruckt vor den Schlüsselwörtern
    const REQ = [/^[^.:()]{2,60}?(?:Hero Required|Reputation|Talent)\b\.?(?: \([^()]*\))?\s+(?=\S)/, /^\*\*(?:[^*]{2,60}?(?:erforderlich|Talent)|Ruf: [^*]{2,40})\*\*\.?(?: _\([^()]*\)_)?\s+(?=\S)/];
    // Schlüsselwörter am Textanfang abtrennen: { pre, list: [Schlüssel], rest }
    function lead(text, de) {
        let t = text || ''; const pre = (REQ[+!!de].exec(t) || [''])[0]; t = t.slice(pre.length); const list = [], N = de ? DE : EN, re = new RegExp('^(?:\\*\\*)?(' + Object.values(N).join('|').replace('Long-', 'Long-?') + ')( \\d+)?(?:\\*\\*)?' + REM + '(?:\\s*,\\s*|\\.\\s+|\\s+|\\.?$)', 'i');
        for (let m; (m = re.exec(t));) {
            const k = Object.keys(N).find(x => N[x].toLowerCase().replace('-', '') === m[1].toLowerCase().replace('-', '')); if (NUM.includes(k) !== !!m[2]) break;
            if (!NUM.includes(k) && /^[a-zà-ÿ]/.test(t.slice(m[0].length))) break;              // „Stealth allies …“ ist kein Schlüsselwort der Karte
            list.push(k); t = t.slice(m[0].length);
        }
        return { pre: pre.trimEnd(), list, rest: t };
    }
    // Schlüsselwörter, die mitten im Text stehen (Bedingung, zweiter Absatz …), lassen sich nicht wegnehmen
    function locked(c) { const l = lead(c.text, false).list; return [...KW, ...NUM].filter(k => c[k] && !l.includes(k)); }
    // text: Text des Originals (englisch oder deutsch), p: gewünschte Eigenschaften
    function text(c, p, src = c.text || '', de = false, br = ' ') {
        if (c.type !== 'Ally') return src;
        const o = props(c), all = [...KW, ...NUM]; if (all.every(k => (o[k] || 0) === (p[k] || 0))) return src;
        const L = locked(c), l = lead(src, de), kws = all.filter(k => p[k] && !L.includes(k)).map(k => de ? `**${word(k, p[k], de)}**` : word(k, p[k], de));   // deutsche Texte tragen ihr Fett selbst
        return [l.pre, kws.join(', '), l.rest].filter(Boolean).join(br);
    }
    // Was ist anders als beim Original? [{ k, from, to, good }] – good: besser für den Spieler
    function diff(id) {
        const w = isOwn(id) && def(id), d = w && w.re ? { base: w.re, p: props(CB.card(w, id)) } : decode(id); if (!d) return []; const o = props(CARDS[d.base]), out = [];
        for (const k in o) if ((o[k] || 0) !== (d.p[k] || 0)) out.push({ k, from: o[k], to: d.p[k], good: k === 'cost' || k === 'strike' ? d.p[k] < o[k] : d.p[k] > o[k] });
        return out;
    }

    // ---------------------------------------------------------------- Karte bauen
    const put = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
    function make(id) {
        if (!is(id)) return !!CARDS[id]; if (CARDS[id]) return true;
        if (isOwn(id)) {
            const d = def(id); if (!d) return false; put(CARDS, id, CB.card(d, id));
            if (typeof FX !== 'undefined') { put(FX, id, CB.fx(d, id)); if (FX[id].aura && AURA_IDS) AURA_IDS.add(id); }
            if (typeof SEARCH_REVEALS !== 'undefined' && !d.re) SEARCH_REVEALS.set(d.name, true);
            return true;
        }
        const d = decode(id); if (!d) return false;
        const b = CARDS[d.base], p = d.p, c = { ...b, ...p, id, cu: id, upgradedFrom: d.base, text: text(b, p) };
        if (b.type === 'Ally') { c.cuKw = {}; for (const k of KW) { c.cuKw[k] = p[k]; if (!p[k]) delete c[k]; } for (const k of NUM) if (!p[k]) delete c[k]; if (b.kw) c.kw = { ...b.kw }; }
        if (b.typeLine) { let tl = b.typeLine;
            if (p.atk !== undefined) tl = tl.replace(/(, )\d+( (?:ATK|\[))/, `$1${p.atk}$2`); if (p.hp !== undefined) tl = tl.replace(/\d+ Health/, p.hp + ' Health');
            if (p.strike !== undefined) tl = tl.replace(/\d+ Strike/, p.strike + ' Strike'); if (p.def !== undefined) tl = tl.replace(/\d+( (?:\[)?DEF)/, p.def + '$1'); c.typeLine = tl; }
        put(CARDS, id, c); if (typeof FX !== 'undefined' && FX[d.base]) put(FX, id, FX[d.base]);
        return true;
    }
    const ensure = ids => { let ok = true; for (const id of ids || []) if (is(id) && !make(id)) ok = false; return ok; };
    // Decks (gespeichert oder von einem anderen Gerät): Karten bereitstellen, unlesbare Kennungen herausnehmen
    function deck(d) {
        if (!d || !Array.isArray(d.cards)) return d; if (d.defs) learn(d.defs);
        if (is(d.hero)) make(d.hero);                                                       // eigener Held
        for (const k of ['cards', 'side']) if (Array.isArray(d[k]) && d[k].some(is) && !ensure(d[k])) d[k] = d[k].filter(x => !is(x) || CARDS[x]);
        return d;
    }
    const ids = d => [d.hero, ...(d.cards || []), ...(d.side || [])].filter(is), inDeck = d => !!d && ids(d).length > 0;
    // Spielzustand (Worker, gespeicherte Partie): jeder Spieler trägt die Kennungen seines Decks in p.cu (createPlayerState)
    const state = s => { for (const k in s) if (/^p\d+$/.test(k) && s[k] && s[k].cu) { learn(s[k].cuDefs); ensure(s[k].cu); } };
    // Deck zum Speichern oder Weitergeben: Beschreibungen seiner Baustein-Karten anhängen
    const pack = d => { if (d.defs) learn(d.defs); const { defs, ...r } = d, x = defsOf(ids(d)); return x ? { ...r, defs: x } : r; };

    // ---------------------------------------------------------------- Meine angepassten Karten (localStorage), neueste zuerst
    function list() { let l = []; try { l = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {} return (Array.isArray(l) ? l : []).filter(id => is(id) && make(id)); }
    const save = l => { try { localStorage.setItem(KEY, JSON.stringify([...new Set(l)])); return true; } catch (e) { return false; } };
    const keep = f => { const o = stored(); f(o); try { localStorage.setItem(KEY_DEFS, JSON.stringify(o)); return true; } catch (e) { return false; } };
    const add = (id, old) => make(id) && (!isOwn(id) || keep(o => { if (old !== id) delete o[old]; o[id] = def(id); })) && save([id, ...list().filter(x => x !== id && x !== old)]);
    const drop = id => { def(id); const ok = save(list().filter(x => x !== id)); if (isOwn(id)) keep(o => { delete o[id]; }); return ok; };
    return { BASE, OWN, isOwn, isNew, define, def, learn, defsOf, auras, pack, ids, KEY, KW, NUM, EN, DE, LIMIT, is, can, props, slots, encode, decode, lead, locked, text, diff, make, ensure, deck, inDeck, state, list, add, drop, cards: () => list().map(id => CARDS[id]) };
})();
