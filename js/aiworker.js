// ============================================================================
// CPU-ENTSCHEIDUNG IM HINTERGRUND (Web Worker): dieselben Dateien wie das Spiel, ohne Oberfläche.
// So friert die Seite während der Suche nicht ein (Hover, Animationen laufen weiter).
// Nachricht: { id, state, pid, difficulty, lang } → Antwort { id, dec: { action, reason } | null } oder { id, error }
// ============================================================================
self.window = self;
const AIW_VERSION = self.location.search;                                                      // Versionsnummer der Seite (gegen veraltete Dateien im Cache)
importScripts(...['i18n_en', 'i18n', 'utils', 'gamelog', 'cards', 'cards2', 'cards3', 'cards4', 'cards5', 'cards6', 'cards7', 'cards8', 'cards9', 'cards10', 'cards11', 'cards12', 'cards13', 'cards14', 'cards15', 'cards16', 'cards17', 'cards18', 'cards19','cards20', 'cards21', 'cards22', 'cards23', 'cards24', 'cards25', 'cards26', 'cards27', 'cards28', 'cards29', 'cards30', 'cards31', 'cards32', 'cards33', 'cards34', 'cards35', 'cards36', 'decks', 'cardblocks', 'customcards', 'state', 'engine', 'cardfx', 'cardfx2', 'cardfx3', 'cardfx4', 'cardfx5', 'cardfx6', 'cardfx7', 'cardfx8', 'cardfx9', 'cardfx10', 'cardfx11', 'cardfx12', 'cardfx13', 'cardfx14', 'cardfx15', 'cardfx16', 'cardfx17', 'cardfx19','cardfx20', 'cardfx21', 'cardfx22', 'cardfx23', 'cardfx24', 'cardfx25', 'cardfx26', 'cardfx27', 'cardfx28', 'cardfx29', 'cardfx30', 'cardfx31', 'cardfx32', 'cardfx33', 'cardfx34', 'cardfx35', 'cardfx36', 'raid', 'raid_mc', 'dungeon', 'raid_naxx', 'raid_bt', 'raid_mag', 'raid_ice', 'dungeon_sfk', 'dungeon_sm', 'dungeon_wc', 'dungeon_scholo', 'raid_cot', 'strand', 'warsong', 'agm', 'ai', 'rl_enemy_decks', 'roguelike_data'].map(f => f + '.js' + AIW_VERSION));
// Roguelike-Kampf: synthetische Karten (Aufwertungen RLUP_…, Abbilder RLTOK_…) gibt es nur zur Laufzeit –
// hier aus den Kennungen im Zustand neu erzeugen und die Artefakt-Hooks einschalten, damit die Vorausschau stimmt.
function rlPrepare(state) {
    if (!state || !state.rl || typeof RL === 'undefined') return;
    RL.installHooks();
    const ids = new Set();
    const scan = v => { if (typeof v === 'string' && (v.indexOf('RLUP_') === 0 || v.indexOf('RLTOK_') === 0)) ids.add(v); };
    for (const p of [state.p1, state.p2]) {
        (p.deck || []).forEach(scan);
        for (const z of ['hand', 'allies', 'graveyard', 'removed', 'ongoing']) (p[z] || []).forEach(c => { if (c) { scan(c.id); scan(c.rlUp); } });
        (p.resources || []).forEach(r => r && r.card && (scan(r.card.id), scan(r.card.rlUp)));
        if (p.hero) [...(p.hero.weapons || []), ...(p.hero.armors || [])].forEach(c => { scan(c.id); scan(c.rlUp); });
    }
    for (const id of ids) {
        if (CARDS[id]) continue;
        let m = /^RLUP_(\d+)_(.+)$/.exec(id);
        if (m) { const key = RL.upgraded(+m[1], m[2]); if (key !== id && CARDS[key]) { CARDS[id] = CARDS[key]; FX[id] = FX[key]; } continue; }
        m = /^RLTOK_(\d+)$/.exec(id);
        if (m && RL.twinToken) RL.twinToken(+m[1]);
    }
}
self.onmessage = (e) => {
    const { id, state, pid, difficulty, lang } = e.data;
    try {
        LANG = lang || LANG;
        AI_TIME.k = e.data.think || 1;                                                     // kürzere Denkzeit (Debug-Menü „CPU-Tempo“)
        if (state) CU.state(state);                                                        // angepasste Karten aus ihrer Kennung bauen (customcards.js)
        // Antwort-Vorausschau einer CPU im Prioritätsfenster (engine.js priorityStep → s.pending 'think'): dieselbe respondOptions
        // wie sonst im Hauptthread, auf dem Zustand vor dem Anhalten (Menschen bleiben Menschen, Spielstile wie in der echten Partie)
        // Combo-Labor (ai.js aiComboLabApply): beim Spielstart die eigene Deckliste prüfen, während der Mensch über den Mulligan nachdenkt;
        // das Ergebnis bleibt hier gespeichert (AI_LAB_CACHE) und gilt für alle weiteren Entscheidungen. Fehler nie melden (sonst Haupt-Thread)
        if (e.data.prep) {
            try { if (typeof aiComboLabApply === 'function') { state.real = false; state.humans = []; aiComboLabApply(state, pid); } } catch (x) {}
            self.postMessage({ id, dec: null });
            return;
        }
        if (e.data.respond) {
            rlPrepare(state);
            if (typeof aiHumanNoPersona === 'function') aiHumanNoPersona(state);
            state.pending = null; state.real = false;
            const o = respondOptions(state, pid)[0];
            self.postMessage({ id, opts: o ? [{ a: o.a, gain: o.gain }] : [] });
            return;
        }
        state.real = false; state.humans = [];
        rlPrepare(state);
        const dec = searchBestAction(state, pid, difficulty);
        self.postMessage({ id, dec: dec && dec.action ? { action: dec.action, reason: dec.reason, score: dec.score, alts: dec.alts } : AI_LAST_PASS ? { action: null, alts: AI_LAST_PASS } : null });
    } catch (err) { self.postMessage({ id, error: String(err && err.message || err) }); }
};
