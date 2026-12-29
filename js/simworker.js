// ============================================================================
// SIMULATION IM HINTERGRUND (Web Worker): spielt CPU-gegen-CPU-Partien auf einem eigenen Kern.
// runSimulation (features.js) startet mehrere davon (SIM_POOL) und verteilt die Paarungen.
// Nachricht: { a, b, lang, legacy, persona, seats?, search? } (seats/search: simulateOneGameSeats, Combo-CPU-Test) (zwei Decks; legacy und persona = erzwungene CPU-Stile wie in simulateOneGame) → Antwort { res } (Ergebnis wie simulateOneGame, Statistik nur "early")
// oder { error } bei einem Fehler in der Partie. Ein Ladefehler kommt als error-Ereignis beim Worker an.
// ============================================================================
self.window = self;
self.localStorage = self.localStorage || { getItem: () => null, setItem: () => {} };
const SIMW_VERSION = self.location.search;                                                     // Versionsnummer der Seite (gegen veraltete Dateien im Cache)
importScripts(...['i18n_en', 'i18n', 'utils', 'gamelog', 'cards', 'cards2', 'cards3', 'cards4', 'cards5', 'cards6', 'cards7', 'cards8', 'cards9', 'cards10', 'cards11', 'cards12', 'cards13', 'cards14', 'cards15', 'cards16', 'cards17', 'cards18', 'cards19','cards20', 'cards21', 'cards22', 'cards23', 'cards24', 'cards25', 'cards26', 'cards27', 'cards28', 'cards29', 'cards30', 'cards31', 'cards32', 'cards33', 'cards34', 'cards35', 'cards36', 'decks', 'cardblocks', 'customcards', 'state', 'engine', 'cardfx', 'cardfx2', 'cardfx3', 'cardfx4', 'cardfx5', 'cardfx6', 'cardfx7', 'cardfx8', 'cardfx9', 'cardfx10', 'cardfx11', 'cardfx12', 'cardfx13', 'cardfx14', 'cardfx15', 'cardfx16', 'cardfx17', 'cardfx19','cardfx20', 'cardfx21', 'cardfx22', 'cardfx23', 'cardfx24', 'cardfx25', 'cardfx26', 'cardfx27', 'cardfx28', 'cardfx29', 'cardfx30', 'cardfx31', 'cardfx32', 'cardfx33', 'cardfx34', 'cardfx35', 'cardfx36', 'raid', 'raid_mc', 'dungeon', 'raid_naxx', 'raid_bt', 'raid_mag', 'raid_ice', 'dungeon_sfk', 'dungeon_sm', 'dungeon_wc', 'dungeon_scholo', 'raid_cot', 'strand', 'warsong', 'agm', 'ai', 'simcore'].map(f => f + '.js' + SIMW_VERSION));
self.onmessage = (e) => {
    const { a, b, lang, legacy, persona, seats, search } = e.data;
    try {
        LANG = lang || LANG; CU.deck(a); CU.deck(b);                        // angepasste Karten (customcards.js)
        const r = seats ? simulateOneGameSeats(a, b, seats, search) : simulateOneGame(a, b, legacy, persona || null);
        const early = pid => ({ early: (r.stats[pid] && r.stats[pid].early) || {} });
        self.postMessage({ res: { winner: r.winner, turns: r.turns, timeout: r.timeout, stats: { 1: early(1), 2: early(2) } } });
    } catch (err) { self.postMessage({ error: String(err && err.message || err) }); }
};
