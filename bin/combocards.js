#!/usr/bin/env node
// Combo-Einstufung aller Karten der Card Reference (Nutzer 18.12.2026): Jede Karte bekommt aus ihrem Kartentext Rollen für Combo-Decks
// (payoff, engine, enabler-cost, enabler-mana, draw, tutor, recursion, bounce, copy, untap, extra-turn, token, fuel, win) mit Art (kind),
// Stärke 1–5 und Regel-Kürzel (why), dazu comboScore 0–1 und Hauptrolle (main, 'none' = eher nicht für Combo-Decks).
// Ausgangspunkt sind die Muster der Combo-CPU in js/ai.js (AI_COMBO_RE, aiComboText – werden geladen, nicht kopiert).
//   node bin/combocards.js            Daten schreiben (js/combo_cards.js) und Zählung ausgeben
//   node bin/combocards.js --compact  zusätzlich docs/combo_karten.md: nur Karten mit Combo-Potential, nach comboScore sortiert
//   node bin/combocards.js --report   zusätzlich Bericht reports/combo_cards.md (und die kompakte Liste)
//   node bin/combocards.js --id 19021 einzelne Karte erklären (ID oder Name, mehrfach erlaubt)
//   node bin/combocards.js --set betrayer [--role engine] [--text]   Karten eines Sets (Bilderordner-Name, all = alle) mit Einstufung
//   node bin/combocards.js --why ramp [--text]                     Karten, die eine bestimmte Regel (Kürzel aus COMBO_RULES) trifft
//   node bin/combocards.js --check    Prüfliste (~25 Karten mit erwarteter Einstufung)
// Daten: js/combo_cards.js = `const COMBO_CARDS = { id: { name, set, type, roles: [{ role, kind, strength, why, sub? }], comboScore, main, issue? } }`
// und `COMBO_RULES` (Kürzel → Erklärung). Als JS-Datei, damit Spiel (Skript-Tag, auch über file://), aiworker (importScripts) und Node (vm) sie laden.
const PROC = process;   // Spieldateien überschreiben process nicht, aber combocheck.js hält es ebenso
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), ARGV = PROC.argv.slice(2);
const args = k => ARGV.reduce((a, x, i) => (x === k && ARGV[i + 1] !== undefined ? a.concat(ARGV[i + 1]) : a), []);
{
    const src = fs.readFileSync(path.join(ROOT, 'bin', 'ruletests.js'), 'utf8');
    const FILES = eval(src.match(/const FILES = (\[[^\]]*\])/)[1]).filter(f => f !== 'tests');
    globalThis.window = globalThis; globalThis.alert = () => {}; globalThis.addEventListener = () => {};
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });
}
const OUT = path.join(ROOT, 'js', 'combo_cards.js'), REPORT = path.join(ROOT, 'reports', 'combo_cards.md');
const SET_IMG = eval('(' + fs.readFileSync(path.join(ROOT, 'js', 'main.js'), 'utf8').match(/const SET_IMG = (\{[^\n]*\});/)[1] + ')');   // Bilderordner je Set
const setName = c => (SET_IMG[c.set || 1] || ['?'])[0];
const ISSUES = typeof CARD_ISSUES !== 'undefined' ? CARD_ISSUES : {};
// Card Reference = Karten mit Text aus der OCR (ohne Token)
const IDS = Object.keys(CARDS).map(Number).filter(id => OCR[id] && !CARDS[id].isToken).sort((a, b) => a - b);

// ---------------------------------------------------------------- Arten aus Wortlauten
// Untertypen (Form, Totem, Murloc, Combo …) aus den Typzeilen: Wort → häufigster Kartentyp
const SUB = {};
{
    const cnt = {};
    for (const id of IDS) {
        const c = CARDS[id], tl = String(c.typeLine || ''), rest = tl.split('—')[1]; if (!rest) continue;
        const ty = ['Weapon', 'Armor', 'Item'].includes(c.type) ? 'Equipment' : c.type === 'Location' ? 'FaceUp' : c.type === 'Quest' ? 'Quest' : c.type === 'Ally' ? 'Ally' : c.type === 'Ability' ? 'Ability' : null;
        if (!ty) continue;
        for (const w of rest.replace(/\([^)]*\)/g, ' ').split(/[,\s]+/)) if (/^[A-Z][a-z']+$/.test(w)) { const o = cnt[w] || (cnt[w] = {}); o[ty] = (o[ty] || 0) + 1; }
    }
    for (const [w, o] of Object.entries(cnt)) SUB[w.toLowerCase()] = Object.entries(o).sort((a, b) => b[1] - a[1])[0][0];
}
const CLASS_WORDS = new Set(['death knight', 'druid', 'hunter', 'mage', 'paladin', 'priest', 'rogue', 'shaman', 'warlock', 'warrior', 'monk', 'demon hunter']);
// Art aus einer Wortgruppe ("Elemental abilities", "a [Fire] ally", "Form", "quest"): Hauptwort zuerst, sonst Untertyp (sub)
function phraseKind(p) {
    // Untertypen nur aus großgeschriebenen Wörtern ("Elemental abilities", "[Hunter] ability", "Form"), nicht "up to one target ability"
    const raw = String(p || '').replace(/[\[\]]/g, '').split(/[^A-Za-z'-]+/).filter(Boolean), ws = raw.map(w => w.toLowerCase());
    const one = w => [w, w.replace(/s$/, ''), w.replace(/es$/, '')].find(x => SUB[x] || CLASS_WORDS.has(x)) || w;   // Einzahl: Totems → totem, Combos → combo
    const subOf = i => /^[A-Z]/.test(raw[i]) ? (CLASS_WORDS.has(ws[i]) ? 'Card' : SUB[one(ws[i])] || null) : null;
    const core = w => /^abilit(y|ies)$/.test(w) ? 'Ability' : /^all(y|ies)$/.test(w) ? 'Ally' : /^quests?$/.test(w) ? 'Quest'
        : /^(equipment|weapons?|armors?|items?)$/.test(w) ? 'Equipment' : /^cards?$/.test(w) ? 'Card' : /^resources?$/.test(w) ? 'Mana'
        : /^locations?$/.test(w) ? 'FaceUp' : null;
    for (let i = 0; i < ws.length; i++) { const k = core(ws[i]); if (k) { const j = ws.slice(0, i).findIndex((_, x) => subOf(x)); return { kind: k, sub: j >= 0 ? cap(one(ws[j])) : undefined }; } }
    for (let i = 0; i < ws.length; i++) { const s = subOf(i); if (s) return { kind: s, sub: cap(one(ws[i])) }; }
    return { kind: null };
}
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const isSelf = (p, c) => /^this\b/i.test(p) || p.toLowerCase().startsWith(c.name.toLowerCase().split(/[ ,]/)[0]);
const SELF = /^(?:this|it\b|him\b|her\b)/i;
const NUMW = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, x: 3, 'that many': 3 };
const num = w => { w = String(w || '').toLowerCase(); return NUMW[w] !== undefined ? NUMW[w] : /^\d+$/.test(w) ? +w : 1; };

// ---------------------------------------------------------------- Regeln
// Jede Regel: code, role, re (auf den Text ohne Erinnerungstext), fn(m, c, t) → { kind, strength, sub? } oder null (kein Treffer)
const R = AI_COMBO_RE;
const COMBO_RULES = {
    count: 'Payoff: zählt Karten der Art, die in diesem Zug gespielt wurden ("for each … you played this turn")',
    cond: 'Payoff: Bedingung "if you\'ve played … this turn"',
    selfRed: 'Payoff: senkt die eigenen Kosten je in diesem Zug gespielter Karte',
    selfRedBoard: 'Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle)',
    thresh: 'Payoff: Schwelle "if you control N or more …"',
    scaleRes: 'Payoff: wirkt je Ressource ("for each resource you control")',
    scaleGy: 'Payoff: wirkt je Karte im Friedhof',
    win: 'Sieg-Bedingung ("you win the game")',
    engine: 'Motor: löst bei jeder gespielten/abgeschlossenen Karte der Art aus ("When you play an ability")',
    engineFirst: 'Motor, einmal je Zug ("your first … each turn")',
    faceUp: 'Motor: löst aus, wenn eine Ressource offen gelegt wird',
    enters: 'Motor: löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt',
    lessTurn: 'Rabatt in diesem Zug ("You pay (N) less to play … this turn")',
    lessNext: 'Rabatt für die nächste Karte ("… your next … this turn")',
    lessStatic: 'Dauerhafter Rabatt ("You pay (N) less to play …")',
    questLess: 'Rabatt auf Quests ("You pay (N) less to complete quests")',
    costsLess: 'Andere Karten kosten weniger ("… cost (N) less")',
    free: 'Spielt Karten ohne Kosten ("without paying its cost")',
    strike: 'Rabatt auf Waffenschläge (nur Angriff)',
    readyAll: 'Macht alle eigenen Ressourcen bereit',
    readyN: 'Macht mehrere eigene Ressourcen bereit',
    ready1: 'Macht eine eigene Ressource bereit',
    ramp: 'Zusätzliche Ressource (Karte in die Ressourcenreihe)',
    drawMany: 'Zieht drei oder mehr Karten bzw. bis zum Handlimit',
    draw2: 'Zieht zwei Karten',
    draw1: 'Zieht eine Karte',
    drawIf: 'Zieht nur unter einer Bedingung ("If …, draw")',
    tutor: 'Sucht eine Karte aus dem Deck auf die Hand',
    tutorTop: 'Sucht eine Karte aus dem Deck und legt sie oben aufs Deck',
    gyHand: 'Holt Karten aus dem Friedhof auf die Hand',
    gyPlay: 'Erlaubt, Karten aus dem Friedhof zu spielen',
    gySelf: 'Kann sich selbst aus dem Friedhof spielen',
    gyIntoPlay: 'Bringt Karten aus dem Friedhof ins Spiel',
    questRecur: 'Quests aus Friedhof/oben vom Deck abschließen',
    deckPlay: 'Spielt Karten oben vom Deck',
    bounceOwn: 'Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen)',
    bounceAny: 'Beliebigen Ally auf die Hand zurück (auch eigenen)',
    copy: 'Kopiert jede gespielte Fähigkeit',
    copyOnce: 'Kopiert eine Fähigkeit/Belohnung einmal',
    readyUnit: 'Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen)',
    readyMany: 'Macht eigene Allies/Helden/Karten bereit ("ready all other allies you control")',
    tokenCopy: 'Erzeugt Token-Kopien',
    gyTop: 'Legt eine Karte aus dem Friedhof oben aufs Deck',
    extraTurn: 'Zusätzlicher Zug',
    token: 'Erzeugt Ally-Token',
    tokenMany: 'Erzeugt mehrere Ally-Token',
    fuelCheap: 'Treibstoff: Kosten 0/1 bzw. Quest ≤ 2',
    fuelX: 'Treibstoff: X-Kosten (mit X = 0 spielbar)',
    fuelAlt: 'Treibstoff: Ersatzkosten ("rather than pay")',
    fuelCantrip: 'Treibstoff: billig (≤ 2) und zieht eine Karte',
};
// Satz, in dem Index i steht (für "Trigger und Wirkung im selben Satz")
function sentenceAt(t, i) { const a = t.lastIndexOf('.', i - 1) + 1, b = t.indexOf('.', i); return [a, b < 0 ? t.length : b]; }
const RULES = [
    // ---- Payoffs (Muster aus ai.js)
    { code: 'count', role: 'payoff', re: R.count, fn: m => ({ ...phraseKind(m[1]), strength: 5 }) },
    // "… equal to 2 plus the number of other abilities you've played this turn" (Rain of Arrows)
    { code: 'count', role: 'payoff', re: /\bthe number of (?:other )?([^.]{1,30}?) you(?:'ve| have)? (?:played|completed) this turn/i, fn: m => ({ ...phraseKind(m[1]), strength: 5 }) },
    { code: 'cond', role: 'payoff', re: R.cond, fn: m => ({ ...phraseKind(m[1]), strength: 3 }) },
    // breiter als ai.js: "If you've played another Arcane or [Arcane] card this turn" (Arcane Focus); "no other cards" ist das Gegenteil
    { code: 'cond', role: 'payoff', re: /\bif you(?:'ve| have)? (?:played|completed) (an?|another|two or more|three or more|\w+ or more) ([^.:;]{1,40}?) this turn/i,
        fn: m => ({ ...phraseKind(m[2]), strength: /or more/i.test(m[1]) ? 4 : 3 }) },
    // eigene Kostensenkung: Ziel muss die Karte selbst sein ("this ability", eigener Name), sonst Staff of the Ruins ("your next ability")
    { code: 'selfRed', role: 'payoff', re: /\byou pay \((\d+)\) less to (?:play|complete) (this \w+|[^.,]{2,40}?) for each (?:other )?([^.]*?)(?:\.|$)/i,
        fn: (m, c) => isSelf(m[2], c) && /\bthis turn\b/i.test(m[3]) ? { ...phraseKind(m[3]), strength: 5, red: +m[1] } : null },
    { code: 'selfRedBoard', role: 'payoff', re: /\byou pay \((\d+)\) less to (?:play|complete) (this \w+|[^.,]{2,40}?) for each (?:other )?([^.]*?)(?:\.|$)|\bthis (\w+) costs? \((\d+)\) less for each ([^.]*)/i,
        fn: (m, c) => m[6] ? { kind: phraseKind(m[6]).kind || 'Card', strength: 2 } : isSelf(m[2], c) && !/\bthis turn\b/i.test(m[3]) ? { kind: phraseKind(m[3]).kind || 'Card', sub: phraseKind(m[3]).sub, strength: 2 } : null },
    // Schwelle; "Play (this ally) only if you control …" ist nur eine Spielbedingung
    { code: 'thresh', role: 'payoff', re: /\bif you control (?:\w+) or more ([^,.:;]{1,40})/i,
        fn: (m, c, t) => { if (/\bplay (?:this \w+ )?only $/i.test(t.slice(Math.max(0, m.index - 30), m.index))) return null; const k = phraseKind(m[1]); return k.kind ? { ...k, strength: 2 } : null; } },
    { code: 'scaleRes', role: 'payoff', re: /\b(?:for each|x is the number of) (?:ready |exhausted |face-up |face-down )?resources? you control\b/i, fn: () => ({ kind: 'Mana', strength: 2 }) },
    { code: 'scaleGy', role: 'payoff', re: /\b(?:for each|x is the number of) ([^.,]{0,30}?)(?:cards? )?in your graveyard\b/i, fn: m => ({ kind: phraseKind(m[1]).kind || 'Card', strength: 2, sub: 'Graveyard' }) },
    { code: 'win', role: 'win', re: /\byou win the game\b/i, fn: () => ({ kind: 'Win', strength: 5 }) },
    // ---- Motoren
    { code: 'engine', role: 'engine', re: /\bwhen(?:ever)? you (play|complete) (a|an|another|your first|one or more|each)\s+([^,.;>]{1,60}?)(?=,|\s+this turn|\s+each turn|\s+from\b|\.|$)/i,
        fn: (m, c, t) => {
            const k = phraseKind(m[3]); if (!k.kind && m[1].toLowerCase() === 'complete') k.kind = 'Quest';
            if (!k.kind) return null;
            // Nachteil statt Motor: "When you play a card, destroy this ability" (Mind Control, Moonkin Form)
            if (/^,?\s*(?:you may )?(?:destroy|remove|sacrifice) this\b/i.test(t.slice(m.index + m[0].length).replace(/^\s*this turn/i, ''))) return null;
            const first =/first/i.test(m[2]) || /^\s*each turn/i.test(t.slice(m.index + m[0].length));
            return { ...k, strength: first ? 2 : 4, code: first ? 'engineFirst' : 'engine' };
        } },
    { code: 'faceUp', role: 'engine', re: R.faceUp, fn: () => ({ kind: 'FaceUp', strength: 3 }) },
    { code: 'enters', role: 'engine', re: /\bwhen(?:ever)? (?:this or )?(?:another|an?|each|one or more) ((?:non-?token )?[^,.]{0,40}?)(?:enters? play under your control|you control enters? play)/i,
        fn: m => { if (/\bresources?\b/i.test(m[1])) return { kind: 'Mana', strength: 3 };
            const sub = (m[1].match(/\b[A-Z][\w'-]*(?: [A-Z][\w'-]*)*/g) || []).filter(w => !/^(?:Ally|Allies)$/.test(w)).join(' ');
            return { kind: 'Ally', sub: sub || undefined, strength: 3 }; } },
    // ---- Rabatte
    { code: 'lessTurn', role: 'enabler-cost', re: /\b(?:you|friendly players) pay \((\d+|X)\) less to (play|complete) ([^.]*?)\bthis turn/i,
        fn: (m, c) => {
            if (SELF.test(m[3]) || isSelf(m[3], c)) return null;
            const k = m[2].toLowerCase() === 'complete' ? { kind: 'Quest' } : phraseKind(m[3]); if (!k.kind) return null;
            const next = /\b(?:your )?next\b|\bthe next\b/i.test(m[3]);
            return { ...k, strength: next ? (+m[1] >= 3 ? 3 : 2) : 4, code: next ? 'lessNext' : 'lessTurn' };
        } },
    { code: 'lessStatic', role: 'enabler-cost', re: /\b(?:you|friendly players) pay \((\d+|X)\) less to (play|complete) ([^.,;]*)/i,
        fn: (m, c) => {
            if (SELF.test(m[3]) || isSelf(m[3], c) || /\bthis turn\b/i.test(m[3])) return null;   // "for each Blue Dragonkin you control" (Arygos) bleibt ein Rabatt
            if (/^(?:quests?|your quests)\b/i.test(m[3]) || m[2].toLowerCase() === 'complete') return { kind: 'Quest', strength: 3, code: 'questLess' };
            const k = phraseKind(m[3]); return k.kind ? { ...k, strength: 3 } : null;
        } },
    { code: 'costsLess', role: 'enabler-cost', re: /\b((?:the next |your )?[^.,;>]{1,40}?) (?:you control |in your hand )?costs? \((\d+)\) less\b/i,
        fn: m => { if (/\b(this|its|it)\b/i.test(m[1])) return null; const k = phraseKind(m[1]); return k.kind ? { ...k, strength: 3 } : null; } },
    { code: 'free', role: 'enabler-cost', re: /\bplay ([^.]{1,60}?) without paying (?:its|their) costs?/i,
        fn: m => { if (SELF.test(m[1])) return null; const k = phraseKind(m[1]); return { kind: k.kind || 'Card', sub: k.sub, strength: 4 }; } },
    { code: 'strike', role: 'enabler-cost', re: /\byou pay \((\d+)\) less (?:the next time you strike|to strike)/i, fn: () => ({ kind: 'Strike', strength: 1 }) },
    // ---- Ressourcen
    { code: 'readyAll', role: 'enabler-mana', re: /\bready all (?:exhausted )?resources(?: you control| exhausted)?\b/i, fn: () => ({ kind: 'Mana', strength: 5 }) },
    { code: 'readyN', role: 'enabler-mana', re: /\bready (up to (?:\w+|that many)|two|three|four|five|x|\d+|that many) (?:of )?(?:exhausted |target |face-up |face-down )?resources(?: you control)?\b/i,
        fn: m => ({ kind: 'Mana', strength: /\bx\b|that many/i.test(m[1]) ? 4 : num(m[1].replace(/^up to /i, '')) >= 3 ? 4 : 3 }) },
    { code: 'ready1', role: 'enabler-mana', re: /\bready (?:a|an|one|target) resources? you control\b|\bready a resource\b(?! of)/i, fn: () => ({ kind: 'Mana', strength: 2 }) },
    { code: 'ramp', role: 'enabler-mana', re: /\bput (?:(?!\.).){0,70}? into your resource row\b|\bas an additional resource\b|\bput [^.]{0,40}? into play as a resource\b/i,
        fn: (m, c, t) => /\b(?:opponent|opposing)\b/i.test(t.slice(sentenceAt(t, m.index)[0], m.index)) ? null : ({ kind: 'Mana', strength: 3 }) },
    // ---- Ziehen, Suchen
    { code: 'drawMany', role: 'draw', re: /\b(?:draw (three|four|five|six|seven|x|\d+|that many) cards|draw cards until)/i, fn: () => ({ kind: 'Card', strength: 4 }) },
    { code: 'draw2', role: 'draw', re: /\bdraw two cards\b/i, fn: () => ({ kind: 'Card', strength: 3 }) },
    { code: 'draw1', role: 'draw', re: /\bdraw (?:a|one) card\b/i,
        fn: (m, c, t) => { const cost = costOf(c); const iff = /\bif\b[^.]*$/i.test(t.slice(sentenceAt(t, m.index)[0], m.index));
            return iff ? { kind: 'Card', strength: 1, code: 'drawIf' } : { kind: 'Card', strength: cost <= 2 ? 2 : 1 }; } },
    { code: 'tutor', role: 'tutor', re: /\bsearch your deck(?: and(?:\/or)? (?:your )?(?:graveyard|hand))? for ([^.]*?)(?:\.|$)/i,
        fn: (m, c, t) => { const k = phraseKind(m[1].replace(/\b(?:and|then|reveal|with cost)\b.*$/i, '')); const sent = t.slice(m.index, sentenceAt(t, m.index)[1] + 60);
            const top = /\bon top\b/i.test(sent) && !/into your hand/i.test(sent);
            return { kind: k.kind || 'Card', sub: k.sub, strength: top ? 2 : 3, code: top ? 'tutorTop' : 'tutor' }; } },
    // ---- Friedhof, Wiederverwendung
    { code: 'gyHand', role: 'recursion', re: /\b(?:put|return) ([^.]{1,100}?) from your graveyard (?:in)?to your hand/i, fn: m => { const k = phraseKind(m[1]); return { kind: k.kind || 'Card', sub: k.sub, strength: 3 }; } },
    { code: 'gyPlay', role: 'recursion', re: /\b(?:you )?(?:can|may) play ([^.]{1,50}?) from your graveyard/i,
        fn: (m, c) => SELF.test(m[1]) ? { kind: kindOfCard(c), strength: 2, code: 'gySelf' } : { ...phraseKind(m[1]), kind: phraseKind(m[1]).kind || 'Card', strength: 4 } },
    { code: 'questRecur', role: 'recursion', re: /\bcomplete quests from (?:your graveyard|the top of your deck)/i, fn: () => ({ kind: 'Quest', strength: 4 }) },
    { code: 'gyIntoPlay', role: 'recursion', re: /\bput ([^.]{1,60}?) from your graveyard (?:into|onto) (?:play|the battlefield)/i, fn: m => ({ kind: phraseKind(m[1]).kind || 'Ally', strength: 3 }) },
    { code: 'deckPlay', role: 'recursion', re: /\bplay ([^.]{1,40}?) from the top of your deck/i, fn: m => ({ kind: phraseKind(m[1]).kind || 'Card', strength: 3 }) },
    // ---- Zurück auf die Hand, Kopieren, Bereitmachen
    { code: 'bounceOwn', role: 'bounce', re: /\b(?:put|return) (target ally you control|target friendly ally|an ally you control|up to \w+ (?:target )?allies you control|this ally|target [^.,]{0,20}?ally you control) (?:in)?to (?:its|their) owners?'?s?'? hands?/i,
        fn: (m, c, t) => /^this ally/i.test(m[1]) && !/\bat (?:the )?end of (?:your )?turn|\b(?:\[Activate\]|>>>)/i.test(t.slice(Math.max(0, m.index - 80), m.index + 5)) ? null : ({ kind: 'Ally', strength: 2 }) },
    { code: 'bounceAny', role: 'bounce', re: /\bput (?:target|up to \w+ target) (?:non-?token )?(?:allies|ally) into (?:its|their) owners?'?s?'? hands?/i, fn: () => ({ kind: 'Ally', strength: 1 }) },
    { code: 'copy', role: 'copy', re: /\bcopy (it|that ability|that|its reward effect|target ability)\b/i,
        fn: (m, c, t) => { const s = t.slice(sentenceAt(t, m.index)[0], m.index); const once = /\bnext\b|\bdestroy this\b|\bat the start of your turn\b/i.test(s) || /\bdestroy this ability\b/i.test(t);
            return { kind: /reward/i.test(m[1]) ? 'Quest' : 'Ability', strength: once ? 3 : 5, code: once ? 'copyOnce' : 'copy' }; } },
    { code: 'readyUnit', role: 'untap', re: /\bready (this ally|your hero|target (?:friendly |non-?hero )?(?:ally|hero|weapon|armor|character)(?: you control)?|that (?:ally|weapon|character|hero)|this (?:weapon|armor|item|equipment)|it|him|her|target \w+ you control)\b/i,
        fn: (m, c, t) => { const pre = t.slice(Math.max(0, m.index - 20), m.index);
            if (/(?:not to|can't|cannot|doesn't|don't) $/i.test(pre) || /^it$/i.test(m[1]) && !/\b(?:ally|hero|weapon|character)\b/i.test(t.slice(Math.max(0, m.index - 120), m.index))) return null;
            // am Zugende / beim gegnerischen Angriff bereit = Verteidigung, kein zweiter Angriff
            const weak = /\b(?:end of|opposing|opponent's turn)\b/i.test(t.slice(sentenceAt(t, m.index)[0], m.index));
            return { kind: /hero/i.test(m[1]) ? 'Hero' : /weapon|armor|item|equipment/i.test(m[1]) ? 'Equipment' : 'Ally', strength: weak ? 1 : 2 }; } },
    // "Ready all other allies you control" (Kronore), "ready a hero or ally you control" (Tempest), "Ready a Ghoul you control" (Death Coil)
    { code: 'readyMany', role: 'untap', re: /\bready (a|an|all|all other|all exhausted|up to \w+(?: target)?) ([^.,;]{1,40}?) you control\b/i,
        fn: (m, c, t) => { if (/\bresources?\b/i.test(m[2])) return null; const all = /^all/i.test(m[1]);
            const weak = /\b(?:end of|opposing|opponent's turn)\b/i.test(t.slice(sentenceAt(t, m.index)[0], m.index));
            const k = /\bhero(?:es)? (?:and|or) all(?:y|ies)\b|^all(?:y|ies)\b/i.test(m[2]) ? { kind: 'Ally' } : phraseKind(m[2]);
            return { kind: k.kind === 'Card' || !k.kind ? 'Ally' : k.kind, sub: k.sub, strength: weak ? 1 : all ? 3 : 2 }; } },
    { code: 'extraTurn', role: 'extra-turn', re: /\btake an? (?:extra|additional) turn\b/i, fn: () => ({ kind: 'Turn', strength: 5 }) },
    // ---- Token
    { code: 'tokenCopy', role: 'token', re: /\bput (?:a|an|one|two|\w+) (?:token )?cop(?:y|ies) of [^.]*?into play/i, fn: () => ({ kind: 'Ally', strength: 2 }) },
    { code: 'gyTop', role: 'recursion', re: /\bput ([^.]{1,60}?) from your graveyard on top of your deck/i, fn: m => ({ kind: phraseKind(m[1]).kind || 'Card', strength: 2 }) },
    { code: 'token', role: 'token', re: /\bput (an?|one|two|three|four|five|x|\d+|that many|up to \w+|[^.]{0,6}?for each)\b[^.]*?(?<!non)tokens? (?:named [^.]*? )?into play/i,
        fn: m => { const many = !/^(an?|one)$/i.test(m[1]); return { kind: 'Ally', strength: many ? 2 : 1, code: many ? 'tokenMany' : 'token' }; } },
];
// Kartentext wie aiComboText (ai.js), aber Erinnerungstext mit Kosten darin ganz entfernen: "Haste 2 (You pay (2) less to play this ally if …)"
// ließ aiComboText als "Haste 2 less to play this ally if …)" stehen. HTML-Reste (<b>Ongoing</b>) weg.
const comboText = c => String((c && c.text) || '').replace(/<p>/g, ' ').replace(/<\/?\w+>/g, '').replace(/\((?!\d+\)|X\))(?:[^()]|\((?:\d+|X)\))*\)/g, ' ').replace(/\s+/g, ' ').trim();
const costOf = c => c.type === 'Quest' ? (c.questCost || 0) : (c.cost || 0);
const kindOfCard = c => c.type === 'Ability' ? 'Ability' : c.type === 'Ally' ? 'Ally' : c.type === 'Quest' ? 'Quest' : ['Weapon', 'Armor', 'Item'].includes(c.type) ? 'Equipment' : c.type === 'Location' ? 'FaceUp' : 'Card';

// ---------------------------------------------------------------- Einstufung einer Karte
function classify(id) {
    const c = CARDS[id], t = comboText(c), roles = [], hits = [];
    const add = (role, kind, strength, why, sub, at, extra) => {
        const old = roles.find(r => r.role === role && r.kind === kind);
        // gleiche Rolle und Art aus mehreren Regeln: stärkste zählt, alle Kürzel bleiben sichtbar (Kalecgos: count,selfRed)
        if (old) { const ws = old.why.split(','); if (!ws.includes(why)) ws.push(why); if (strength > old.strength) { old.strength = strength; ws.unshift(ws.pop()); } old.why = ws.join(','); if (extra) Object.assign(old, extra); return; }
        const r = { role, kind, strength, why }; if (sub) r.sub = sub; if (extra) Object.assign(r, extra); roles.push(r); hits.push({ r, at });
    };
    for (const rule of RULES) {
        const re = new RegExp(rule.re.source, rule.re.flags.includes('g') ? rule.re.flags : rule.re.flags + 'g');
        let m;
        while ((m = re.exec(t))) {
            const o = rule.fn(m, c, t); if (m[0] === '') re.lastIndex++;
            if (!o || !o.kind) continue;
            let s = o.strength, code = o.code || rule.code;
            // Held: Flip-Wirkung nur einmal je Partie
            const [a, b] = sentenceAt(t, m.index), seg = t.slice(Math.max(0, t.lastIndexOf('>>>', m.index) - 40), m.index);
            if ((c.type === 'Hero') && /\bflip\b/i.test(seg)) { s = Math.max(1, s - 1); code += '+flip'; }
            add(rule.role, o.kind, s, code, o.sub, m.index, o.red ? { red: o.red } : null);
        }
    }
    // Wirkung im Satz eines Motors (Cerrik: "When you play an ability, ready this ally") wiederholt sich je Karte: +1
    const eng = hits.filter(h => h.r.role === 'engine');
    for (const h of hits) if (h.r.role !== 'engine' && h.r.role !== 'payoff' && eng.some(e => { const [a, b] = sentenceAt(t, e.at); return h.at > e.at && h.at <= b; })) { h.r.strength = Math.min(5, h.r.strength + 1); h.r.why += '+trig'; }
    // FX: Karte senkt eigene Kosten (selfCost) ohne erkannten Wortlaut – als unsicher vermerken
    // Treibstoff: billige Karten einer Art (wie aiComboProfile)
    const kind = kindOfCard(c), cost = costOf(c);
    if (!['Hero', 'Master Hero', 'Location'].includes(c.type)) {
        const base = kind === 'Ability' || kind === 'Quest' ? 2 : 1, cantrip = roles.some(r => r.role === 'draw' && r.why.startsWith('draw1') && !r.why.startsWith('drawIf'));
        let f = null;
        if (c.xCost) f = { s: base, why: 'fuelX' };
        else if (R.alt.test(t) || /\bplay this [^.]{0,30}without paying\b/i.test(t)) f = { s: base + 1, why: 'fuelAlt' };
        else if (kind === 'Quest' ? cost <= 2 : cost <= 1) f = { s: base + (cost === 0 ? 1 : 0), why: 'fuelCheap' };
        else if (cost <= 2 && cantrip) f = { s: base, why: 'fuelCantrip' };
        if (f && cantrip && f.why !== 'fuelCantrip') f.s++;
        if (f) add('fuel', kind, Math.min(4, f.s), f.why);
    }
    roles.sort((a, b) => b.strength - a.strength);
    const st = roles.map(r => r.strength);
    const comboScore = Math.round(Math.min(1, ((st[0] || 0) + 0.35 * (st[1] || 0) + 0.15 * (st[2] || 0)) / 5) * 100) / 100;
    const o = { name: c.name, set: setName(c), type: c.type, roles, comboScore, main: comboScore >= NONE_BELOW && roles.length ? roles[0].role : 'none' };
    if (ISSUES[id]) o.issue = 1;
    return { o, t, hits };
}
const NONE_BELOW = 0.3;   // darunter (nur schwache Rollen, z. B. "draw a card" auf teurer Karte) gilt die Karte als 'none'

const ALL = {}, TXT = {};
for (const id of IDS) { const { o, t } = classify(id); ALL[id] = o; TXT[id] = t; }
const byName = n => { const l = String(n).toLowerCase(); return IDS.find(id => CARDS[id].name.toLowerCase() === l) || IDS.find(id => CARDS[id].name.toLowerCase().includes(l)); };
const fmtRole = r => `${r.role}:${r.kind}${r.sub ? '(' + r.sub + ')' : ''} ${r.strength}${r.red ? ' −' + r.red + '/Karte' : ''} [${r.why}]`;

// ---------------------------------------------------------------- Aufrufe
if (args('--id').length) {
    for (const q of args('--id')) {
        const id = /^\d+$/.test(q) ? +q : byName(q); const o = ALL[id];
        if (!o) { console.log(q + ': nicht in der Card Reference'); continue; }
        const c = CARDS[id];
        console.log(`${id} ${o.name} · ${o.set} · ${o.type} ${c.type === 'Quest' ? 'q' + c.questCost : c.xCost ? 'X' : c.cost}${o.issue ? ' · ⚠ CARD_ISSUES' : ''}`);
        console.log('  Text: ' + TXT[id]);
        console.log(`  comboScore ${o.comboScore} · main ${o.main}${FX[id] && FX[id].selfCost ? ' · FX.selfCost' : ''}`);
        for (const r of o.roles) console.log('  - ' + fmtRole(r) + ' – ' + r.why.split(',').map(w => COMBO_RULES[w.replace(/\+.*$/, '')] || '').join(' / ') + (/\+trig/.test(r.why) ? ' (wiederholt durch Motor)' : '') + (/\+flip/.test(r.why) ? ' (Flip: einmalig)' : ''));
    }
    PROC.exit(0);
}
if (args('--set').length || args('--why').length) {
    const sets = args('--set'), role = args('--role')[0], why = args('--why')[0];
    for (const id of IDS) { const o = ALL[id]; if (sets.length && !sets.includes(o.set) && !sets.includes('all')) continue; if (role && !o.roles.some(r => r.role === role)) continue;
        if (why && !o.roles.some(r => r.why.split(',').some(w => w.replace(/\+.*$/, '') === why))) continue;
        console.log(`${id}\t${o.comboScore.toFixed(2)}\t${o.main}\t${o.name}\t${o.roles.map(fmtRole).join(' · ')}` + (ARGV.includes('--text') ? '\n\t\t' + TXT[id] : '')); }
    PROC.exit(0);
}
// Prüfliste: Name → erwartete Rollen "role:kind" oder "role:kind:Regel" (alle müssen vorkommen), "!role:kind" = darf nicht vorkommen;
// dritter Eintrag = erwartete Hauptrolle (none = nur schwache Rollen unter NONE_BELOW)
const CHECK = [
    ['Kalecgos', ['payoff:Ability:count', 'payoff:Ability:selfRed', 'copy:Ability:copy'], 'payoff'],
    ['Rain of Arrows', ['payoff:Ability:count']],
    ['Staff of the Ruins', ['enabler-cost:Ability', '!payoff:Ability']],   // senkt die nächste Fähigkeit, nicht sich selbst
    ['Mind Control', ['!engine:Card']],   // "When you play a card, destroy this ability" ist ein Nachteil
    ['Great Kodo', ['engine:FaceUp', 'enabler-cost:Quest', '!enabler-mana:Mana']],   // offen gelegte Ressource ist keine zusätzliche
    ['Crabbyfin', ['engine:Ally', 'token:Ally']],
    ['Arcane Focus', ['payoff:Card', 'enabler-mana:Mana']],
    ['Shadowfiend', ['bounce:Ally', 'enabler-mana:Mana']],
    ['Hunting Preparations', ['enabler-mana:Mana']],
    ['Cerrik Blooddawn', ['engine:Ability', 'untap:Ally']],
    ['Dannon Spellsurge', ['engine:Ability']],
    ['Blood Knight Kyria', ['engine:Ability']],
    ['The Rider of Frost', ['enabler-cost:Quest']],
    ['Potential Energy Source', ['enabler-cost:Quest']],
    ['Aquatic Form', ['recursion:Quest']],
    ['Forces of Jaedenar', ['payoff:Ability']],
    ['Divine Illumination', ['enabler-cost:Ability']],
    ['Sudden Shot', ['payoff:Ability:selfRed']],
    ["Lady Sira'kess", ['payoff:Card']],
    ['Illumination', ['enabler-mana:Mana']],
    ['Aspect of the Viper', ['enabler-mana:Mana']],
    ['Readiness', ['recursion:Ability']],
    ['Chromie', ['extra-turn:Turn']],
    ['The Darkmoon Faire', ['win:Win']],
    ['Premeditation', ['tutor:Ability']],
    ['Lightning Overload', ['copy:Ability']],
    ['Fall Back', ['bounce:Ally']],
    ['Eranikus', ['enabler-mana:Mana']],
    ['Nature\'s Swiftness', ['enabler-cost:Card']],
    ['Diplomacy', ['enabler-cost:Ally']],
    ['Adrenaline Rush', ['enabler-mana:Mana', 'draw:Card']],
    ['Swift Raptor', ['engine:FaceUp']],
    ['Moonshadow', ['draw:Card']],
    [null, [], 'none', c => c.type === 'Ally' && (c.cost || 0) >= 3 && !String(c.text || '').trim() && !c.xCost],   // Vanilla-Ally
    ['Mana Burn', [], 'none'],   // macht gegnerische Ressourcen erschöpft, nicht eigene bereit
];
if (ARGV.includes('--check')) {
    let bad = 0;
    for (const [name, want, main, pred] of CHECK) {
        const id = name ? byName(name) : IDS.find(i => pred(CARDS[i])), o = ALL[id];
        if (!o) { console.log('✗ ' + name + ': nicht gefunden'); bad++; continue; }
        const has = w => { const [ro, k, code] = w.split(':'); return o.roles.some(r => r.role === ro && r.kind === k && (!code || r.why.split(',').some(x => x.replace(/\+.*$/, '') === code))); };
        const miss = want.filter(w => w.startsWith('!') ? has(w.slice(1)) : !has(w));
        const okMain = !main || o.main === main;
        if (miss.length || !okMain) bad++;
        console.log(`${miss.length || !okMain ? '✗' : '✓'} ${o.name} (${id}): ${o.main} ${o.comboScore} – ${o.roles.map(fmtRole).join(' · ') || '–'}${miss.length ? ' · fehlt ' + miss.join(', ') : ''}${okMain ? '' : ' · main soll ' + main}`);
    }
    console.log(bad ? `${bad} Abweichung(en)` : `alle ${CHECK.length} Prüfungen grün`);
    PROC.exit(bad ? 1 : 0);
}

// ---------------------------------------------------------------- Daten schreiben
{
    // Karten ohne jede Rolle fehlen (= none): das Spiel braucht sie nicht, die Datei wird so weniger als halb so groß. Reine Treibstoff-Karten
    // bleiben, weil die CPU (aiComboProfile) Treibstoff je Art für die Deck-Stärke zählt.
    const lines = IDS.filter(id => ALL[id].roles.length).map(id => JSON.stringify(String(id)) + ':' + JSON.stringify(ALL[id]));
    const head = '// Combo-Einstufung der Card Reference – erzeugt von bin/combocards.js (nicht von Hand ändern).\n'
        + '// roles: [{ role, kind, strength 1–5, why (Regel-Kürzel, siehe COMBO_RULES; +trig = wiederholt durch Motor, +flip = Helden-Flip), sub?, red? }]\n'
        + '// Nur Karten mit mindestens einer Rolle; fehlende ID = keine Combo-Rolle (none). Lesbare Liste nach comboScore: docs/combo_karten.md\n';
    fs.writeFileSync(OUT, head + 'const COMBO_RULES = ' + JSON.stringify(COMBO_RULES, null, 1) + ';\nconst COMBO_CARDS = {\n' + lines.join(',\n') + '\n};\n'
        + "if (typeof module !== 'undefined') module.exports = { COMBO_CARDS, COMBO_RULES };\n");
}
const tally = (f) => { const o = {}; for (const id of IDS) for (const k of f(ALL[id])) o[k] = (o[k] || 0) + 1; return o; };
const mainCnt = tally(o => [o.main]), roleCnt = tally(o => [...new Set(o.roles.map(r => r.role))]);
const ROLE_ORDER = ['payoff', 'engine', 'enabler-cost', 'enabler-mana', 'draw', 'tutor', 'recursion', 'bounce', 'copy', 'untap', 'extra-turn', 'token', 'fuel', 'win', 'none'];
console.log(`${IDS.length} Karten eingestuft → ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
console.log('Hauptrolle: ' + ROLE_ORDER.filter(r => mainCnt[r]).map(r => r + ' ' + mainCnt[r]).join(' · '));
console.log('mit Rolle:  ' + ROLE_ORDER.filter(r => roleCnt[r]).map(r => r + ' ' + roleCnt[r]).join(' · '));

// ---------------------------------------------------------------- Kompakte Liste (Nutzer 18.12.2026): nur Karten mit Combo-Potential, nach comboScore
// Combo-Potential = mindestens eine Rolle außer Treibstoff mit Stärke ≥ 2. Reine Treibstoff-Karten nur in einem kurzen Teil je Art.
const COMPACT = path.join(ROOT, 'docs', 'combo_karten.md');
if (ARGV.includes('--compact') || ARGV.includes('--report')) {
    const L = [], P = x => L.push(x), esc = x => String(x).replace(/\|/g, '\\|');
    const KIND_DE = { Ability: 'Fähigkeit', Ally: 'Ally', Quest: 'Quest', Equipment: 'Ausrüstung', Card: 'Karte', FaceUp: 'offene Ressource', Mana: 'Ressourcen', Win: 'Sieg', Turn: 'Zug', Hero: 'Held', Strike: 'Waffenschlag' };
    const pot = id => ALL[id].roles.some(r => r.role !== 'fuel' && r.strength >= 2);
    const top = id => ALL[id].roles.find(r => r.role !== 'fuel');
    const short = r => (COMBO_RULES[r.why.split(',')[0].replace(/\+.*$/, '')] || '').replace(/\s*\("[^"]*"\)/g, '').replace(/^(Payoff|Motor|Treibstoff): /, '')
        + (/\+trig/.test(r.why) ? ', je Karte' : '') + (/\+flip/.test(r.why) ? ', Flip' : '') + (r.red ? `, −${r.red} je Karte` : '');
    const kindTxt = r => (KIND_DE[r.kind] || r.kind) + (r.sub ? ' (' + r.sub + ')' : '');
    const sum = id => ALL[id].roles.reduce((a, r) => a + r.strength, 0);   // bei gleichem Score: mehr Rollen zuerst (Kalecgos vor Chromie)
    const ids = IDS.filter(pot).sort((a, b) => ALL[b].comboScore - ALL[a].comboScore || sum(b) - sum(a) || ALL[a].name.localeCompare(ALL[b].name));
    P('# Combo-Karten (kompakt)'); P('');
    P(`Nur Karten mit Combo-Potential (${ids.length} von ${IDS.length}), sortiert nach comboScore. Erzeugt von \`node bin/combocards.js --compact\`, Stand ${new Date().toISOString().slice(0, 10)}. `
        + 'Combo-Potential = mindestens eine Rolle außer Treibstoff mit Stärke ≥ 2. Rolle:Art = stärkste Rolle (Art = worauf sie sich bezieht, Stärke 1–5), weitere Rollen ab Stärke 2 dahinter. ⚠ = in CARD_ISSUES. '
        + 'Einzelne Karte erklären: `node bin/combocards.js --id <ID|Name>`.'); P('');
    P('Rollen: payoff (belohnt Karten dieses Zuges), engine (löst bei jeder Karte der Art aus), enabler-cost (Rabatt), enabler-mana (Ressourcen bereit/zusätzlich), draw, tutor (Deck durchsuchen), recursion (Friedhof), bounce (zurück auf die Hand), copy, untap (erneut bereit), extra-turn, token, win.'); P('');
    P('| Score | Name | Set | Typ | Rolle:Art | Kurz | weitere Rollen |'); P('|---|---|---|---|---|---|---|');
    for (const id of ids) {
        const o = ALL[id], r = top(id), c = CARDS[id], cost = c.type === 'Quest' ? 'q' + (c.questCost || 0) : c.xCost ? 'X' : (c.cost || 0);
        const more = o.roles.filter(x => x !== r && x.strength >= 2).map(x => `${x.role}:${kindTxt(x)} ${x.strength}`).join(', ');
        P(`| ${o.comboScore.toFixed(2)} | ${esc(o.name)}${o.issue ? ' ⚠' : ''} (${id}) | ${o.set} | ${o.type} ${cost} | **${r.role}**:${esc(kindTxt(r))} ${r.strength} | ${esc(short(r))} | ${esc(more)} |`);
    }
    const fuel = IDS.filter(id => !pot(id) && ALL[id].roles.some(r => r.role === 'fuel' && r.strength >= 2));
    P(''); P(`## Treibstoff ohne weitere Rolle (${fuel.length} Karten)`); P('');
    P('Billige Karten (Kosten 0/1, X-Kosten, Ersatzkosten, billig mit Kartenziehen; Quests ≤ 2), die eine Combo-Kette nur verlängern. Treibstoff der Stärke 1 (billige Allies/Ausrüstung ohne Bonus) fehlt hier. Je Art die stärksten:'); P('');
    const fk = {}; for (const id of fuel) { const r = ALL[id].roles.find(x => x.role === 'fuel'); (fk[r.kind] = fk[r.kind] || []).push([id, r]); }
    for (const [k, xs] of Object.entries(fk).sort((a, b) => b[1].length - a[1].length)) {
        xs.sort((a, b) => b[1].strength - a[1].strength || ALL[b[0]].comboScore - ALL[a[0]].comboScore || ALL[a[0]].name.localeCompare(ALL[b[0]].name));
        P(`- **${KIND_DE[k] || k}** (${xs.length}): ` + xs.slice(0, 25).map(([id, r]) => `${esc(ALL[id].name)} (${id}, ${r.strength}${r.why.startsWith('fuelX') ? ', X' : r.why.startsWith('fuelAlt') ? ', Ersatzkosten' : ''})`).join(', ') + (xs.length > 25 ? ', …' : ''));
    }
    fs.mkdirSync(path.dirname(COMPACT), { recursive: true });
    fs.writeFileSync(COMPACT, L.join('\n') + '\n');
    console.log(`Kompakte Liste: ${path.relative(ROOT, COMPACT)} (${ids.length} Karten mit Combo-Potential, ${fuel.length} reine Treibstoff-Karten)`);
}

// ---------------------------------------------------------------- Bericht
if (ARGV.includes('--report')) {
    const L = [], P = s => L.push(s), esc = s => String(s).replace(/\|/g, '\\|');
    P('# Combo-Einstufung aller Karten (bin/combocards.js)'); P('');
    P(`${IDS.length} Karten der Card Reference (ohne Token), Stand ${new Date().toISOString().slice(0, 10)}. Daten: \`js/combo_cards.js\`. Einzelne Karte: \`node bin/combocards.js --id <ID|Name>\`, Prüfliste: \`--check\`.`); P('');
    P('Stärke 1–5 je Rolle; comboScore = (stärkste + 0,35 × zweite + 0,15 × dritte Rolle) / 5; Hauptrolle `none` unter ' + NONE_BELOW + '.'); P('');
    P('## Zählung'); P(''); P('| Rolle | als Hauptrolle | Karten mit Rolle |'); P('|---|---|---|');
    for (const r of ROLE_ORDER) P(`| ${r} | ${mainCnt[r] || 0} | ${roleCnt[r] || 0} |`);
    P(''); P('### Rollen je Art (Karten mit Stärke ≥ 3)'); P('');
    const rk = {}; for (const id of IDS) for (const r of ALL[id].roles) if (r.strength >= 3) { const k = r.role + '|' + r.kind; rk[k] = (rk[k] || 0) + 1; }
    P('| Rolle | Art | Karten |'); P('|---|---|---|');
    for (const [k, n] of Object.entries(rk).sort((a, b) => ROLE_ORDER.indexOf(a[0].split('|')[0]) - ROLE_ORDER.indexOf(b[0].split('|')[0]) || b[1] - a[1])) { const [r, kd] = k.split('|'); P(`| ${r} | ${kd} | ${n} |`); }
    P(''); P('## Je Set (Hauptrolle)'); P('');
    const cols = ROLE_ORDER.filter(r => mainCnt[r]);
    P('| Set | Karten | ' + cols.join(' | ') + ' | Ø Score |'); P('|---|---|' + cols.map(() => '---|').join('') + '---|');
    const sets = {}; for (const id of IDS) (sets[ALL[id].set] = sets[ALL[id].set] || []).push(ALL[id]);
    const order = Object.keys(sets).sort((a, b) => sets[b].length - sets[a].length);
    for (const s of order) { const xs = sets[s], m = {}; xs.forEach(o => m[o.main] = (m[o.main] || 0) + 1);
        P(`| ${s} | ${xs.length} | ${cols.map(r => m[r] || '').join(' | ')} | ${(xs.reduce((a, o) => a + o.comboScore, 0) / xs.length).toFixed(2)} |`); }
    P(''); P('## Top-Karten je Rolle und Art'); P('');
    for (const role of ROLE_ORDER.filter(r => r !== 'none')) {
        const kinds = {}; for (const id of IDS) for (const r of ALL[id].roles) if (r.role === role) (kinds[r.kind] = kinds[r.kind] || []).push([id, r]);
        const ks = Object.keys(kinds).sort((a, b) => kinds[b].length - kinds[a].length); if (!ks.length) continue;
        P(`### ${role}`); P('');
        for (const k of ks) {
            const top = kinds[k].sort((a, b) => b[1].strength - a[1].strength || ALL[b[0]].comboScore - ALL[a[0]].comboScore).slice(0, role === 'fuel' ? 8 : 12);
            P(`- **${k}** (${kinds[k].length}): ` + top.map(([id, r]) => `${esc(ALL[id].name)} (${id}, ${r.strength}${r.sub ? ', ' + r.sub : ''}${ALL[id].issue ? ', ⚠' : ''})`).join(', '));
        }
        P('');
    }
    P('## Unsichere Fälle zum Nachsehen'); P('');
    const unsure = [
        ['FX.selfCost ohne erkannten Wortlaut (eigene Kostensenkung anders formuliert)', id => FX[id] && FX[id].selfCost && !ALL[id].roles.some(r => /^selfRed/.test(r.why))],
        ['Eigene Kostensenkung im Text, aber kein FX.selfCost', id => ALL[id].roles.some(r => /^selfRed/.test(r.why)) && !(FX[id] && FX[id].selfCost)],
        ['Motor/Payoff mit Untertyp (Art aus Typzeilen geraten)', id => ALL[id].roles.some(r => (r.role === 'engine' || r.role === 'payoff') && r.sub)],
        ['Text klingt nach Combo ("when you play", "less to", "ready a/all/up to", Friedhof, Deck durchsuchen, "copy"), aber keine Rolle erkannt', id => !ALL[id].roles.length && /\b(?:when(?:ever)? you (?:play|complete)|less to (?:play|complete)|ready (?:a|all|up to)\b|from your graveyard|search your deck|copy)\b/i.test(TXT[id])],
        ['Karten mit ⚠ (CARD_ISSUES) und Combo-Rolle', id => ALL[id].issue && ALL[id].roles.length],
        ['"ready target ally" ohne "you control" (kann auch gegnerisch sein)', id => ALL[id].roles.some(r => r.role === 'untap') && /\bready target (?:ally|hero|character)\b(?! you control)/i.test(TXT[id])],
        ['Hohe Stärke nur durch Motor-Satz verstärkt (+trig)', id => ALL[id].roles.some(r => /\+trig/.test(r.why) && r.strength >= 4)],
    ];
    for (const [title, f] of unsure) {
        const xs = IDS.filter(f); P(`### ${title} (${xs.length})`); P('');
        for (const id of xs.slice(0, 40)) P(`- ${id} ${esc(ALL[id].name)} (${ALL[id].set}): ${ALL[id].roles.map(fmtRole).join(' · ') || '–'} — „${esc(TXT[id].slice(0, 140))}${TXT[id].length > 140 ? '…' : ''}“`);
        if (xs.length > 40) P(`- … und ${xs.length - 40} weitere`);
        P('');
    }
    fs.mkdirSync(path.dirname(REPORT), { recursive: true });
    fs.writeFileSync(REPORT, L.join('\n') + '\n');
    console.log('Bericht: ' + path.relative(ROOT, REPORT));
}
