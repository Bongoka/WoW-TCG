// Vergleich alte gegen neue CPU in der Simulation: node bin/aicompare.js [--n 100] [--seed 1] [--out datei.json]
// Beide Seiten spielen dasselbe Deck (Spiegelmatch); die alte CPU (AI_LEGACY in engine.js) sitzt abwechselnd auf Platz 1
// und 2, so hebt sich der Vorteil des Startspielers auf. Die Decks bestehen zu gut einem Drittel aus den Karten, deren
// Zeitpunkt im Gegnerzug zählt (laut reports/zeitpunkt.json: angeboten zu Zugbeginn, beim Angriff, im Kampf oder auf einen
// Link – Instants auf der Hand und Allies/Ausrüstung mit solchen Kräften), der Rest sind zufällige legale Karten des Helden.
// Ausgabe: Siege der neuen CPU mit 95-%-Intervall; mit --out die Rohdaten (zum Zusammenführen mehrerer Prozesse).
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..');
const ARGV = process.argv.slice(2);
const arg = (k, d) => { const i = ARGV.indexOf(k); return i < 0 ? d : ARGV[i + 1]; };
const out = (...a) => console.log(...a), exit = process.exit.bind(process), errOut = process.stderr;   // die Engine definiert eine globale Funktion "process"
globalThis.window = globalThis; globalThis.alert = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of ['i18n_en','i18n','utils', 'gamelog', 'cards','cards2','cards3','cards4','cards5','cards6','cards7','cards8','cards9','cards10','cards11','cards12','cards13','cards14','cards15','cards16','cards17','cards18', 'cards19', 'cards20', 'cards21','cards22', 'cards23','cards24','cards25', 'cards26', 'cards27', 'cards28', 'cards29', 'cards30', 'cards31', 'cards32', 'cards33', 'cards34','cards35', 'cards36','decks','cardblocks', 'customcards', 'state','engine','cardfx','cardfx2','cardfx3','cardfx4','cardfx5','cardfx6','cardfx7','cardfx8','cardfx9','cardfx10','cardfx11','cardfx12','cardfx13','cardfx14','cardfx15','cardfx16','cardfx17', 'cardfx19', 'cardfx20', 'cardfx21', 'cardfx22', 'cardfx23', 'cardfx24', 'cardfx25', 'cardfx26', 'cardfx27', 'cardfx28', 'cardfx29', 'cardfx30', 'cardfx31', 'cardfx32', 'cardfx33', 'cardfx34', 'cardfx35', 'cardfx36', 'raid', 'raid_mc', 'dungeon', 'raid_naxx', 'raid_bt', 'raid_mag', 'raid_ice', 'dungeon_sfk', 'dungeon_sm', 'dungeon_wc', 'dungeon_scholo', 'raid_cot', 'strand','warsong','agm','ai','simcore','coach','tests'])
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' });

const rows = JSON.parse(fs.readFileSync(path.join(ROOT, 'reports', 'zeitpunkt.json'), 'utf8'));
const TIMED = /^(Ready|Zugbeginn|Angriff|Kampf|Link)/;
const timed = new Set(rows.filter(r => !r.err && (r.kind === 'hand' || r.kind === 'power') && [...(r.offered || []), ...(r.cpu || []), ...((r.rich || {}).offered || [])].some(m => TIMED.test(m))).map(r => r.id));
const N = +arg('--n', 100), seed0 = +arg('--seed', 1);
const heroes = ctHeroes().filter(h => !h.set);
function deckFor(heroId, rnd) {
    const legal = legalCardsFor(heroId).filter(id => !CARD_ISSUES[id] && !CARDS[id].reputation);
    const pool = legal.filter(id => timed.has(id));
    const cards = [], cnt = {};
    for (let g = 0; cards.length < 22 && pool.length && g < 500; g++) { const id = pool[Math.floor(rnd() * pool.length)]; if ((cnt[id] || 0) >= 2) continue; cnt[id] = (cnt[id] || 0) + 2; cards.push(id, id); }
    const allies = legal.filter(id => CARDS[id].type === 'Ally' && !CARDS[id].unique);
    for (let g = 0; cards.length < 60 && g < 5000; g++) { const arr = rnd() < 0.6 && allies.length ? allies : legal, id = arr[Math.floor(rnd() * arr.length)]; if (!id || (cnt[id] || 0) >= 4 || CARDS[id].unique && cnt[id]) continue; cnt[id] = (cnt[id] || 0) + 1; cards.push(id); }
    return { hero: heroId, cards, nTimed: cards.filter(id => timed.has(id)).length };
}
const res = [];
// Endlosschleifen der Engine je Partie mitschreiben (process() meldet "Engine-Schleife abgebrochen")
let loops = 0, loopWhy = []; const ce0 = console.error; console.error = (...m) => { if (/Engine-Schleife/.test(String(m[0]))) { loops++; if (loopWhy.length < 3) loopWhy.push(m.slice(1).join(' ')); } else ce0(...m); };
const t0 = Date.now();
for (let i = 0; i < N; i++) {
    const sd = seed0 + i, rnd = seededRandom(sd * 7919);
    // --decks zufall: zufällige legale Decks statt der Instant-Decks (für Änderungen an der allgemeinen Bewertung)
    const h = heroes[Math.floor(rnd() * heroes.length)].id, deck = arg('--decks') === 'zufall' ? (() => { const r0 = Math.random; Math.random = rnd; try { return { ...randomLegalDeck(h), nTimed: 0 }; } finally { Math.random = r0; } })() : deckFor(h, rnd);
    const legacySeat = sd % 2 ? 1 : 2;
    // --nur MERKMAL: die "neue" Seite hat nur dieses Merkmal (alle anderen alt) – zeigt, was es allein bringt
    const FEATS = ['start', 'react', 'tempo', 'noHold', 'half', 'reactive', 'cold', 'oppres', 'handdelay', 'holddef', 'kwscale', 'lethalprot', 'plan', 'persona', 'readyw', 'reslethal', 'strikeprev', 'fair', 'pess'], only = arg('--nur');
    const newSide = only ? Object.fromEntries(FEATS.filter(f => !only.split(',').includes(f)).map(f => [f, true])) : false;
    AI_LEGACY[1] = legacySeat === 1 ? true : newSide; AI_LEGACY[2] = legacySeat === 2 ? true : newSide;
    // --basis neu: beide Seiten mit allen neuen Merkmalen (nur --w unterscheidet sie); --w '{"hpOpp":1.2}': Gewichte der neuen Seite
    if (arg('--basis') === 'neu') AI_LEGACY[legacySeat] = false;
    if (arg('--oldfeat')) AI_LEGACY[legacySeat] = Object.fromEntries(arg('--oldfeat').split(',').map(f => [f, true]));   // nur diese Merkmale alt
    AI_W[1] = AI_W[2] = null; if (arg('--w')) AI_W[legacySeat === 1 ? 2 : 1] = JSON.parse(arg('--w'));
    Math.random = seededRandom(sd);
    loops = 0; loopWhy = [];
    let r; try { r = simulateOneGame(deck, deck); } catch (e) { res.push({ sd, err: e.message }); continue; }
    res.push({ sd, hero: h, nTimed: deck.nTimed, newWon: r.winner !== legacySeat, turns: r.turns, timeout: r.timeout, loops, ...(loops ? { loopWhy } : {}) });
    if (!arg("--out")) errOut.write(`\r${i + 1}/${N}`);
}
if (arg('--out')) { fs.writeFileSync(arg('--out'), JSON.stringify(res)); exit(0); }
const ok = res.filter(r => !r.err), w = ok.filter(r => r.newWon).length, p = w / ok.length, ci = 1.96 * Math.sqrt(p * (1 - p) / ok.length);
out(`\nNeue CPU gewinnt ${w} von ${ok.length} (${(100 * p).toFixed(1)} % ± ${(100 * ci).toFixed(1)}), ${res.length - ok.length} Fehler, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
