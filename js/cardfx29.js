// ============================================================================
// VERHALTEN – Timewalkers Justice (Set timewalkers justice, Karten-IDs 28001–28008)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_timewalkers_justice.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================


// ---------------------------------------------------------------- automatisch umgesetzt

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    28001: 'Noch nicht umgesetzt (setgen).',   // Hood of Hidden Flesh
    28002: 'Noch nicht umgesetzt (setgen).',   // Jaw of Repudiation
    28003: 'Noch nicht umgesetzt (setgen).',   // Nocturnal Gaze
    28004: 'Noch nicht umgesetzt (setgen).',   // Zeherah's Dragonskull Crown
    28005: 'Noch nicht umgesetzt (setgen).',   // Violet Signet of the Archmage
    28006: 'Noch nicht umgesetzt (setgen).',   // Violet Signet of the Grand Restorer
    28007: 'Noch nicht umgesetzt (setgen).',   // Violet Signet of the Great Protector
    28008: 'Noch nicht umgesetzt (setgen).',   // Violet Signet of the Master Assassin
});

// ============================================================================ zweites Set dieser Datei

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    28601: { id: 28601, name: "Wisp", type: 'Ally', cost: 0, atk: 0, hp: 0, atkType: 'Nature', faction: 'Neutral', race: "Wisp", allyTypes: ["Wisp"], text: "", isToken: true },   // Druid and Priest Statue Set – X/X: Werte setzt die Karte (von Hand)
    28602: { id: 28602, name: "Naaru", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Holy', faction: 'Neutral', race: "Naaru", allyTypes: ["Naaru"], text: "Absorb, Protector", protector: true, isToken: true },   // Arrival of the Naaru – Schlüsselwort prüfen: Absorb, Protector
});

// ---------------------------------------------------------------- automatisch umgesetzt

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    28101: 'Noch nicht umgesetzt (setgen).',   // Druid and Priest Statue Set
    28102: 'Noch nicht umgesetzt (setgen).',   // Kaldorei Wind Chimes
    28103: 'Noch nicht umgesetzt (setgen).',   // Tyrande's Favorite Doll
    28104: 'Noch nicht umgesetzt (setgen).',   // Headdress of the First Shaman
    28105: 'Noch nicht umgesetzt (setgen).',   // Arrival of the Naaru
});

// ============================================================================ Handarbeit Timewalkers Justice / Timewalkers Crafted
Object.assign(CARDS, {
    28603: { id: 28603, name: 'Fire Elemental', type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Fire', faction: 'Neutral', race: 'Fire Elemental', allyTypes: ['Fire', 'Elemental'], text: '', isToken: true },
    28604: { id: 28604, name: 'Earth Elemental', type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Melee', faction: 'Neutral', race: 'Earth Elemental', allyTypes: ['Earth', 'Elemental'], text: '', isToken: true },
    28605: { id: 28605, name: 'Air Elemental', type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Nature', faction: 'Neutral', race: 'Air Elemental', allyTypes: ['Air', 'Elemental'], text: '', isToken: true },
    28606: { id: 28606, name: 'Water Elemental', type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Frost', faction: 'Neutral', race: 'Water Elemental', allyTypes: ['Water', 'Elemental'], text: '', isToken: true },   // Headdress of the First Shaman
});
CARDS[28602].absorb = true;
const onStart29 = id => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });
const self29 = (s, it, src) => src || findCharacter(s, it.src);
// Hood of Hidden Flesh: oberste drei ansehen, eine verdeckt entfernen, Rest unter das Deck; mit 7+ Ressourcen: [Activate] >>> entfernte Karte auf die Hand
FX[28001] = { enter: (s, c, pid) => trig(s, { id: 28001, k: 'look', a: { pid, uid: c.uid } }),
    k: { look: (s, a) => { const p = me(s, a.pid), n = Math.min(3, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); s._hidden = true;
            ask(s, { pid: a.pid, prompt: tr('Hood of Hidden Flesh: Karte verdeckt entfernen'), src: 'Hood of Hidden Flesh', opts: ids.map((id, i) => ({ label: CARDS[id].name, v: i + 1, card: id, ai: CARDS[id].cost || 0 })), k: '28001:rm', a: { ...a, ids } }); },
        rm: (s, a, v) => { const ids = [...a.ids], p = me(s, a.pid); const id = ids.splice((v || 1) - 1, 1)[0]; const x = makeCardInst(id, false, a.pid); x.faceDown = true; (p.removed = p.removed || []).push(x);
            const c = findCharacter(s, a.uid); if (c) c.hood29 = x.uid; putBottom(s, a.pid, ids); L(s, tr('Hood of Hidden Flesh: eine Karte verdeckt entfernt.'), '', a.pid); } },
    powers: [actPow('hood', tr('Entfernte Karte auf die Hand'), { canUse: (s, pid, src) => me(s, pid).resources.length >= 7 ? (src.hood29 && (locate(s, src.hood29) || {}).zone === 'removed' ? true : tr('Keine so entfernte Karte')) : tr('Weniger als sieben Ressourcen'),
        resolve: (s, it, src) => { const c = self29(s, it, src), l = c && c.hood29 && locate(s, c.hood29); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); l.c.faceDown = false; me(s, it.pl).hand.push(l.c); delete c.hood29; } })] };
// Jaw of Repudiation: (8) >>> 8 Nahkampf an Ziel-Held
FX[28002] = { powers: [{ key: 'jaw', label: tr('8 Nahkampf an Ziel-Held'), cost: 8, slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 8, 'Melee', { ability: false }); } }] };
// Nocturnal Gaze: ohne Handkarten Assault 2
FX[28003] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && !me(s, sp).hand.length ? 2 : 0 } };
// Zeherah's Dragonskull Crown: (2) >>> Ziel-Ally Ferocity; (2) >>> Ziel-Ally Assault 1
FX[28004] = { powers: [{ key: 'zf', label: tr('Ziel-Ally: Ferocity'), cost: 2, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } },
    { key: 'za', label: tr('Ziel-Ally: Assault 1'), cost: 2, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 1, turn: s.turn }); } }] };
// Violet Signet of the Archmage: (2), [Activate], eigene offene Ressource verdeckt umdrehen >>> charge counter; [Basic] [Activate] >>> nächste Fähigkeit in diesem Zug (1) billiger je Zähler
const upRes29 = (s, pid) => me(s, pid).resources.filter(r => r.faceUp).map(r => r.card.uid);
FX[28005] = { powers: [actPow('arch1', tr('Ressource umdrehen: charge counter'), { cost: 2, canUse: (s, pid) => upRes29(s, pid).length > 0 || tr('Keine offene eigene Ressource'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Violet Signet: offene Ressource verdeckt umdrehen'), 'Violet Signet of the Archmage', upRes29(s, it.pl), '28005:pay', {}),
        resolve: (s, it, src) => { const c = self29(s, it, src); if (c) addCounter(s, c, 'charge', 1); } }),
    actPow('arch2', tr('Nächste Fähigkeit billiger'), { basic: true, resolve: (s, it, src) => { const c = self29(s, it, src), n = ((c && c.counters) || {}).charge || 0; if (n > 0) addPE(s, it.pl, { k: 'arch29', v: n }); } })],
    k: { pay: (s, a, v) => { const l = v && locate(s, v); if (!l || !l.res || !l.res.faceUp) return abortPrep(s, tr('Keine Karte')); turnResDown(s, v); finishPrep(s); } } };
COST_MODS.push((s, pid, card) => card.type === 'Ability' ? -pes(s, pid, 'arch29').filter(m => !m.used).reduce((n, m) => n + m.v, 0) : 0);
onEvt('cardPlayed', (s, d) => { if (d.card && d.card.type === 'Ability') pes(s, d.pid, 'arch29').forEach(m => { m.used = true; }); });
// Violet Signet of the Grand Restorer: [Activate] >>> Ziel-Karte aus deinem Friedhof unter dein Deck; Held heilt sich um deren Kosten
FX[28006] = { powers: [actPow('restorer', tr('Friedhofskarte unter das Deck, heilen'), { slots: (s, pid) => [{ label: tr('Karte in deinem Friedhof'), cands: gyLocked(s, pid) ? [] : gyCands(s, pid, () => true), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }],
    resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (!l) return; const n = (CARDS[l.c.id] || l.c).cost || 0; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); p.deck.unshift(deckId(l.c));
        L(s, tr`${l.c.name} kommt unter das Deck.`, '', it.pl); const h = heroOf(s, it.pl); if (n > 0) heal(s, h.uid, h.uid, n); } })] };
// Violet Signet of the Great Protector: Held Protector; mit fünf oder mehr Allies +12 [Health]
FX[28007] = { aura: { ...heroKw23('protector'), hp: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && alliesOf(me(s, sp)).length >= 5 ? 12 : 0 } };
// Violet Signet of the Master Assassin: [Basic] (X), [Activate], zerstören >>> alle Fähigkeiten, Allies und Ausrüstung mit Kosten X zerstören
FX[28008] = { powers: [actPow('assassin', tr('Alles mit Kosten X zerstören'), { basic: true, cost: 'X', xRange: () => ({ min: 0, max: 20 }), selfCost: selfDestroyCost,
    resolve: (s, it) => { const x = it.x || 0; allPl(s).flatMap(p => [...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])]).filter(c => (c.cost || 0) === x).forEach(c => { if (findCharacter(s, c.uid)) destroy(s, c); }); } })] };

// ---------------------------------------------------------------- Timewalkers Crafted
// Druid and Priest Statue Set: [Basic] (X), [Activate], zerstören >>> X/X-Wisp mit Mend X und Protector
FX[28601] = { mendN: (s, c) => c.mend29 || 0 };
Object.assign(CARDS[28601], { protector: true, text: 'Mend X, Protector' });
FX[28101] = { powers: [actPow('statue', tr('X/X-Wisp mit Mend X und Protector'), { basic: true, cost: 'X', xRange: () => ({ min: 0, max: 20 }), selfCost: selfDestroyCost,
    resolve: (s, it) => { const x = it.x || 0; makeToken(s, 28601, it.pl, { atk: x, hp: x, b: { atk: x, hp: x }, mend29: x, protector: true }); } })] };
// Kaldorei Wind Chimes: drei chime counters; [Basic] [Activate], Zähler entfernen, [Horde]-/[Alliance]-Rasse wählen >>> Held heilt 1 je eigenem Ally der Rasse
FX[28102] = { enterCounters: { chime: 3 },
    powers: [actPow('chimes', tr('Zähler entfernen: heilen je Ally einer Rasse'), { basic: true, canUse: (s, pid, src) => ((src.counters || {}).chime || 0) > 0 || tr('Keine chime counters'),
        selfCost: (s, it, src) => removeCounter(s, src, 'chime', 1),
        payExtra: (s, it) => ask(s, { pid: it.pl, prompt: tr('Kaldorei Wind Chimes: Rasse wählen'), src: 'Kaldorei Wind Chimes', opts: RACES25.map(r => ({ label: r, v: r, ai: ownAllies20(s, it.pl, c => hasType(c, r)).length })), k: '28102:race', a: {}, auto: false }),
        resolve: (s, it) => { const r = it.extra.race29, h = heroOf(s, it.pl); const n = r ? ownAllies20(s, it.pl, c => hasType(c, r)).length : 0; if (n > 0) heal(s, h.uid, h.uid, n); } })],
    k: { race: (s, a, v) => { if (!v) return abortPrep(s, tr('Keine Rasse')); s.chainPrep.extra.race29 = v; finishPrep(s); } } };
// Tyrande's Favorite Doll: kommt sie ins Spiel, eine Karte benennen; befreundete Spieler zahlen (1) weniger für Karten dieses Namens, mindestens (1)
FX[28103] = { enter: (s, c, pid) => trig(s, { id: 28103, k: 'name', a: { pid, uid: c.uid } }),
    k: { name: (s, a) => ask(s, { pid: a.pid, prompt: tr("Tyrande's Favorite Doll: Karte benennen"), src: "Tyrande's Favorite Doll", opts: nameOptions(s, a.pid, c => c.type !== 'Hero' && c.type !== 'Quest' && c.type !== 'Location'), k: '28103:set', a }),
        set: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) { c.named29 = v; L(s, tr`Tyrande's Favorite Doll: ${v} benannt.`, '', a.pid); } } },
    aura: { cost: (s, src, sp, pid, card) => src.named29 && card.name === src.named29 && !isFoePid(s, sp, pid) ? { min1: 1 } : 0 } };
// Headdress of the First Shaman: zu deinem Zugbeginn einen von vier Elementar-Tokens; Assault 8 mit [Fire]-, [Frost]-, [Melee]- und [Nature]-Ally
const ELE29 = [[28603, 'Fire Elemental'], [28604, 'Earth Elemental'], [28605, 'Air Elemental'], [28606, 'Water Elemental']];
FX[28104] = { on: onStart29(28104), k: { sot: (s, a) => ask(s, { pid: a.pid, prompt: tr('Headdress of the First Shaman: Elementar wählen'), src: 'Headdress of the First Shaman',
        opts: ELE29.map(([id, n]) => ({ label: n, v: id, ai: ownAllies20(s, a.pid, c => c.atkType === CARDS[id].atkType).length ? 0 : 1 })), k: '28104:do', a }),
    do: (s, a, v) => { if (v) makeToken(s, v, a.pid); } },
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && ['Fire', 'Frost', 'Melee', 'Nature'].every(t => ownAllies20(s, sp, x => x.atkType === t).length) ? 8 : 0 } };
// Arrival of the Naaru: eigenen Ally erschöpfen >>> meditation counter; mit fünf oder mehr: [Basic] [Activate], zerstören >>> 5/5-Naaru mit Absorb und Protector
const naaruCands29 = (s, pid) => ownAllies20(s, pid, c => !isExhausted(s, c) && !cantExhaust(s, c)).map(c => c.uid);
FX[28105] = { powers: [{ key: 'medit', label: tr('Eigenen Ally erschöpfen: meditation counter'), canUse: (s, pid) => naaruCands29(s, pid).length > 0 || tr('Kein spielbereiter eigener Ally'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Arrival of the Naaru: eigenen Ally erschöpfen'), 'Arrival of the Naaru', naaruCands29(s, it.pl), '28105:pay', {}, u => -cardValue(s, findCharacter(s, u))),
        resolve: (s, it, src) => { const c = self29(s, it, src); if (c) addCounter(s, c, 'meditation', 1); } },
    actPow('naaru', tr('5/5-Naaru ins Spiel bringen'), { basic: true, canUse: (s, pid, src) => ((src.counters || {}).meditation || 0) >= 5 || tr('Weniger als fünf meditation counters'), selfCost: selfDestroyCost,
        resolve: (s, it) => makeToken(s, 28602, it.pl) })],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); finishPrep(s); } } };
// The Last Relic of Argus: Quests (1) billiger; schließt du eine Quest ab, heilt dein Held 3
FX[28106] = { aura: { questLess: (s, src, sp, pid) => pid === sp ? 1 : 0 },
    on: { questDone: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 28106, k: 'go', a: { pid } }); } }, k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 3); } } };

for (const id of [28001, 28002, 28003, 28004, 28005, 28006, 28007, 28008, 28101, 28102, 28103, 28104, 28105, 28106]) delete CARD_ISSUES[id];
