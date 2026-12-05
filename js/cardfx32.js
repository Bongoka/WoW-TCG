// ============================================================================
// VERHALTEN – Helden-Decks 2011 (Hogger, Murkdeep, Jaina, Elderlimb, Sylvanas; Karten-IDs 31001–31401, Daten in js/cards32.js)
// Alle Helden: "[Front]: (N) >>> Flip <Held> face down. [Back]: …" über flip16 (Rückseite wirkt nur umgedreht, back16).
// Deckbau "You can't put [Horde] or [Alliance] cards in your deck" der Monster-Helden: über das Monster-Tag (wie Set Crown).
// ============================================================================
Object.assign(CARDS, {
    31090: { id: 31090, name: "Gnoll", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Gnoll", allyTypes: ["Gnoll"], text: "", monster: true, isToken: true },   // Hogger
});
const sot32 = id => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid && back16(c)) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });
// Hogger: Rückseite "Summon Minion": zu deinem Zugbeginn 1/1-Gnoll-Monster-Token ins Spiel
FX[31001] = flip16(31001, 5, { on: sot32(31001), k: { sot: (s, a) => makeToken(s, 31090, a.pid) } });
// Muzzle: keine Fähigkeit
FX[31016] = {};
// Murkdeep: Rückseite "RwlRwlRwl!": kommt ein Murloc-Ally unter deiner Kontrolle ins Spiel → 1 Natur an gegnerischen Ziel-Helden und heilt 1 an sich selbst
FX[31101] = flip16(31101, 4, { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (back16(c) && d.pid === pid && a && hasType(a, 'Murloc')) trig(s, { id: 31101, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Murkdeep: 1 Naturschaden an gegnerischen Ziel-Helden'), 'Murkdeep', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '31101:do', a),
        do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1, 'Nature', { ability: false }); q(s, { op: 'call', k: '31101:heal', a }); },
        heal: (s, a) => { const h = findCharacter(s, a.uid); if (h) heal(s, h.uid, h.uid, 1); } } });
// Jaina Proudmoore: Rückseite "Frost Focus": Frostschaden von Jaina an einem gegnerischen Helden oder Ally +1
FX[31201] = flip16(31201, 3, { aura: { dmgOut: (s, src, sp, from, t, o) => back16(src) && from && from.uid === src.uid && o && o.dt === 'Frost' && t && (t.type === 'Hero' || isAllyLike(t)) && isFoePid(s, sp, ctrlOf(s, t)) ? 1 : 0 } });
// Elderlimb: Rückseite "Ancient's Lore": zu deinem Zugbeginn heilt er 4 an sich selbst, wenn du einen Treant kontrollierst
FX[31301] = flip16(31301, 4, { on: sot32(31301), k: { sot: (s, a) => { const h = findCharacter(s, a.uid); if (h && ownAllies20(s, a.pid, c => hasType(c, 'Treant')).length) heal(s, h.uid, h.uid, 4); } } });
// Dark Lady Sylvanas Windrunner: Rückseite "Song of Sylvanas": Sylvanas und eigene Allies Assault 1
FX[31401] = flip16(31401, 5, { aura: { assault: (s, src, sp, c) => back16(src) && (c.uid === src.uid || (isAllyLike(c) && ctrlOf(s, c) === sp)) ? 1 : 0 } });
