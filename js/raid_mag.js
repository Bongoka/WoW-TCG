// ============================================================================
// RAID: Magtheridon's Lair (DOM-frei). Regeln: Raid Rules R400–R403 (docs/wow_raid_rules.txt), Kartentexte docs/wow_raid_magtheridon.txt.
// Ablauf: Chained Magtheridon (unangreifbar, nimmt keinen Schaden) mit fünf Channelern. Verlässt der letzte Channeler die Party
// oder legt der Boss seine fünfte Ressource, wird Magtheridon entfesselt (R402.1): Blood, fünf Cubes, Lair (Cooldown), Swap zu
// Unleashed Magtheridon. Boss-Zug (R401): Ready (+ Blood als Ressource, entfesselt zusätzlich ein Blood ins Spiel), Draw (1 bzw. 2).
// Blood im Spiel = s.raid.blood (Zahl, R402.2d), Cubes = s.raid.cubes (je Cube die uid des Trägers oder null), Lair = s.raid.lair
// ('cooldown' | 'nova'). Raider kommen an Blood/Cubes/Lair nur über die Cube-Kraft heran (R402.2b, R402.3a, R402.4a).
// ============================================================================
const MAG = { CHAINED: 18201, UNLEASHED: 18202, ABYSSAL: 18233, BLOOD: 18241, CUBE: 18242, LAIR: 18243, MIND: 18216 };
const MAG_CHANNELERS = [18234, 18235, 18236, 18237, 18238];
const isMag = s => !!s && !!s.raid && s.raid.id === 'mag';
const magHero = s => bossP(s).hero;
const magChained = s => isMag(s) && magHero(s).id === MAG.CHAINED;
const magUnl = s => isMag(s) && magHero(s).id === MAG.UNLEASHED;              // "If Magtheridon is Unleashed"
const magBlood = s => isMag(s) ? s.raid.blood || 0 : 0;                          // "Blood in play"
const magIsChan = c => !!c && !!(CARDS[c.id] || {}).channeler;
const magIsHero = (s, c) => isMag(s) && !!c && c === magHero(s);
const magWarlock = c => !!c && (c.allyClass === 'Warlock' || (c.allyTypes || []).includes('Warlock'));
// KI: jeder noch lebende Channeler zählt als Restleben des Bosses (Fortschritt Richtung Entfesseln)
const MAG_CHAN_W = 4;

RAIDS.mag = {
    id: 'mag', name: "Magtheridon's Lair", bossName: 'Magtheridon', order: 3, stages: 1, stageDraw: false, eventPhase: false,
    bg: 'Fires of Outlands.webp', box: false, minRaiders: 1, maxRaiders: 5, recRaiders: 4,
    intro: 'Fünf Channeler halten Magtheridon in Ketten. Besiegt sie – oder er befreit sich mit seiner fünften Ressource. Entfesselt wächst seine Macht mit jedem Blood; nur die Manticron-Würfel schützen vor seiner Blast Nova.',
    bossHero: () => MAG.CHAINED,
    get mainDeck() { return MAG_MAIN_DECK; },
    bossMulligan: true,                                                                  // R400.3: alle dürfen mulligan
    // R400.2: Chained Magtheridon und fünf Channeler im Spiel; R400.4: der Raider links vom Boss beginnt, alle ziehen im ersten Draw-Step
    setup(s) {
        const p = bossP(s);
        Object.assign(s.raid, { blood: 0, resPlaced: 0, cubes: null, lair: null, wlLeft: {}, unleashing: false, blind: [], magHit: null });
        p.hero.boss = true; p.hero.atkType = 'Melee';
        const first = s.pids.find(i => i !== s.raid.boss);
        s.activePlayer = first; s.lastTurnOf = { [first]: 1 }; s.pids.forEach(i => { if (i !== first) s.lastTurnOf[i] = 0; });
        s.firstDrawOk = true;
        s.raid.setupChan = true;
    },
    begin(s) {
        s.phase = 'main';
        if (s.raid.setupChan) {
            s.raid.setupChan = false;
            const p = bossP(s);
            for (const id of MAG_CHANNELERS) { const c = makeCardInst(id, false, p.id); putIntoPlay(s, c, p.id); c.joinedTurn = 0; }
            drawCards(s, getPlayer(s, s.activePlayer), 1);
        }
    },
    hpReserve(s) {
        if (!magChained(s)) return 0;
        let n = 0; for (const a of bossP(s).allies) if (magIsChan(a)) n += Math.max(0, hpOf(s, a) - (a.damage || 0)) + MAG_CHAN_W;
        return n;
    },
    status(s) {
        const chan = bossP(s).allies.filter(magIsChan).length;
        if (magChained(s)) return `Magtheridon (Chained) · ${tr`${chan} Channeler`} · ${tr`${s.raid.resPlaced || 0}/5 Ressourcen`}`;
        const att = (s.raid.cubes || []).filter(Boolean).length;
        return `Magtheridon (Unleashed) · ${tr`${magBlood(s)} Blood`} · ${tr`${att}/5 Cubes angehängt`} · Lair: ${s.raid.lair === 'nova' ? 'Nova' : 'Cooldown'}`;
    },
    // R100.2: Unleashed Magtheridon mit tödlichem Schaden → die Raider gewinnen; R101.3a: nur durch tödlichen Schaden
    onBossFatal(s, p, fatal) {
        if (!fatal) { L(s, tr`${p.hero.name} kann nur durch tödlichen Schaden zerstört werden.`, '', p.id); return true; }
        return p.hero.id !== MAG.UNLEASHED;
    },
    // KI: Raider – offene Cubes, während die Lair auf Nova liegt, kosten zu Beginn des Boss-Zuges 10 Feuerschaden an allem.
    // Boss – Dauerkarten, Blood-Vorrat, bereiter Magtheridon und der Rhythmus der Lair (magBossEval)
    aiEval(s, pid) {
        if (!isMag(s)) return 0;
        const b = magBossEval(s); if (isBoss(s, pid)) return b;
        if (s.raid.lair !== 'nova' || !s.raid.cubes) return -b;
        // jeder freie Cube wiegt schwerer als ein Angriff des Charakters (der Angriff erschöpft ihn, dann kann er keinen Cube mehr halten)
        const open = s.raid.cubes.filter(u => !u).length;
        return (open ? -(40 + open * 30) : 0) - b;
    },
};

// ---------------------------------------------------------------- KI des Bosses
// Zuschläge zur allgemeinen Bewertung, die Dauerkarten nur nach Kosten zählt: vorher blieben Demonic Fury, Redouble Effort, Terrifying Presence
// und Violent Reflex die ganze Partie auf der Hand (bin/magcheck.js --ki). Zahl oder (s, Karte) => Zahl.
const MAG_ONG_V = { 18207: 4, 18208: 3, 18212: 5, 18221: s => magUnl(s) ? 8 : 3, 18223: (s, c) => 2 + 1.5 * ((c.counters || {}).curse || 0), 18227: 6, 18229: 3, 18230: 5 };
const MAG_BLOOD_CARDS = new Set([18209, 18213, 18215, 18219, 18220, 18223, 18224]);       // werden mit jedem Blood stärker oder brauchen einen Vorrat
function magBossEval(s) {
    const p = bossP(s), h = p.hero; let v = 0;
    for (const o of p.ongoing) { const w = MAG_ONG_V[o.id]; if (w && active(s, o)) v += typeof w === 'function' ? w(s, o) : w; }
    if (!magUnl(s)) return v;
    v += magBlood(s) * (2.5 + 0.8 * Math.min(4, p.hand.filter(c => MAG_BLOOD_CARDS.has(c.id)).length)) * (h.flipped ? 1.6 : 1);
    if (s.activePlayer === p.id && !h.exhausted) v += Math.min(6, 0.4 * atkOf(s, h, { attacking: true }));   // Redouble Effort: ein zweiter Angriff
    // Die Lair dreht am Ende seines Zuges noch einmal: Blast Nova lohnt, wenn sie gerade auf Nova liegt (danach im nächsten Zug wieder Nova)
    if ((s.activePlayer === p.id) === (s.raid.lair === 'cooldown')) v += 12;
    return v;
}
// Demonic Fury zuerst: nutzt er sie, wird die nächste Karte (2) billiger – nur, wenn danach wirklich eine Karte mit Kosten spielbar ist
AI_SCRIPT.push((s, pid) => {
    if (!isMag(s) || !isBoss(s, pid) || !canActMain(s, pid) || pes(s, pid, 'nextCardLess').length) return undefined;
    const p = getPlayer(s, pid); if (!p.ongoing.some(o => o.id === 18212 && !o.exhausted)) return undefined;
    const a = getLegalActions(s, pid).find(x => x.type === 'ACTIVATE' && x.key === 'df'); if (!a) return undefined;
    const sim = simApply(s, a, pid); if (!sim) return undefined;
    const base = evaluateState(sim, pid);
    const gain = getLegalActions(sim, pid).some(x => { if (x.type !== 'PLAY_CARD') return false; const c = getPlayer(sim, pid).hand[x.handIdx]; if (!c || (c.cost || 0) < 1 && !c.xCost) return false;
        const after = simApply(sim, x, pid); return !!after && evaluateState(after, pid) > base; });
    return gain ? { action: a, reason: tr('Demonic Fury: die nächste Karte wird billiger') } : undefined;
});

// ---------------------------------------------------------------- Blood (R402.2)
function magGainBlood(s, n = 1) {
    for (let i = 0; i < n; i++) {
        s.raid.blood = (s.raid.blood || 0) + 1;
        L(s, tr`🩸 Magtheridon erhält ein Blood (${s.raid.blood} im Spiel).`, '', s.raid.boss);
        // Unleashed (Vorderseite): "When the tenth Blood enters play, flip Magtheridon."
        if (s.raid.blood === 10 && magUnl(s) && !magHero(s).flipped) pushTrig(s, s.raid.boss, MAG.UNLEASHED, [{ op: 'call', k: 'E:magFlipUnl', a: {} }], magHero(s).uid);
    }
}
// R402.2c: zerstörte Bloods gehen zurück auf den Stapel (kein Friedhof)
function magPayBlood(s, n) { s.raid.blood = Math.max(0, (s.raid.blood || 0) - n); L(s, tr`🩸 ${n} Blood zerstört (${s.raid.blood} im Spiel).`, '', s.raid.boss); }
const magBloodCost = n => ({ canUse: s => magBlood(s) >= n || tr`Braucht ${n} Blood im Spiel`, selfCost: s => magPayBlood(s, n) });
EK.magFlipUnl = (s) => { const h = magHero(s); if (!magUnl(s) || h.flipped) return; h.flipped = true; L(s, tr`🔄 ${h.name} wird umgedreht: +2 ATK je Blood beim Angriff.`, 'log-turn', s.raid.boss); fxEvent(s, { t: 'flip', uid: h.uid, back: true }); evt(s, 'heroFlipped', { pid: s.raid.boss, uid: h.uid }); };

// ---------------------------------------------------------------- Zug des Bosses (R401)
// R401.1a: im Ready-Step legt der Boss ein Blood verdeckt und bereit als Ressource, entfesselt erhält er zusätzlich ein Blood – ohne Kette
TURN_START_RULE.push((s, p) => {
    if (!isMag(s) || p.id !== s.raid.boss) return;
    const c = makeCardInst(MAG.BLOOD, false, p.id);
    p.resources.push({ card: c, faceUp: false, exhausted: false });
    s.raid.resPlaced = (s.raid.resPlaced || 0) + 1;
    L(s, tr`🩸 Ein Blood kommt als Ressource in die Ressourcenreihe (${p.resources.length}).`, '', p.id);
    evt(s, 'resEnters', { pid: p.id, faceUp: false, uid: c.uid, id: c.id });
    if (magChained(s) && s.raid.resPlaced === 5) magUnleashTrig(s);                       // "you place your fifth resource"
    if (magUnl(s)) magGainBlood(s);
});
// R401.1b: Draw-Step – eine Karte, entfesselt zwei
DRAW_STEP_N.push((s, p, n) => isMag(s) && isBoss(s, p.id) && magUnl(s) ? 2 : n);

// ---------------------------------------------------------------- Chained Magtheridon und Entfesseln (R402.1)
KW_GAIN.push((s, c, k) => k === 'untargetable' && magIsHero(s, c) && c.id === MAG.CHAINED);
CANT_ATTACK.push((s, c) => magIsHero(s, c) && c.id === MAG.CHAINED);
DMG_PRE.push((s, o) => { if (!isMag(s) || !o.tgt) return; const t = findCharacter(s, o.tgt); if (t && t.id === MAG.CHAINED && magIsHero(s, t)) o.amt = 0; });
// R402.1a: Ein Channeler, der das Spiel verlassen würde, wird stattdessen aus dem Spiel entfernt
DEST_SWAP.push((s, c, dest) => isMag(s) && magIsChan(c) && dest !== 'removed' && !c.isToken ? 'removed' : null);
// "Warlocks that have left your party" (je Spieler) und "When the last Channeler leaves your party"
function magLeftParty(s, snap, fromPid) {
    if (magWarlock(snap)) s.raid.wlLeft[fromPid] = (s.raid.wlLeft[fromPid] || 0) + 1;
    if (fromPid === s.raid.boss && magIsChan(snap) && magChained(s) && !bossP(s).allies.some(magIsChan)) magUnleashTrig(s);
}
onEvt('left', (s, d) => { if (isMag(s) && d.snap && d.snap.wasCtrl && (d.snap.type === 'Ally')) magLeftParty(s, { ...d.snap, allyClass: (CARDS[d.snap.id] || {}).allyClass }, d.snap.wasCtrl); });
function magUnleashTrig(s) {
    if (s.raid.unleashing || !magChained(s)) return;
    s.raid.unleashing = true;
    pushTrig(s, s.raid.boss, MAG.CHAINED, [{ op: 'call', k: 'E:magUnleash', a: {} }], magHero(s).uid);
}
// "This triggers an effect that can't be interrupted by players."
NO_INTERRUPT.push((s, it) => isMag(s) && it.kind === 'trigger' && it.srcId === MAG.CHAINED);
EK.magUnleash = (s) => {
    s.raid.unleashing = false;
    if (!magChained(s)) return;
    const p = bossP(s), h = p.hero;
    h.flipped = true; fxEvent(s, { t: 'flip', uid: h.uid, back: true });
    s.raid.cubes = [null, null, null, null, null];                                        // fünf Cubes ins Spiel (Mitte, nicht angehängt)
    magGainBlood(s);
    L(s, tr('🔥 Magtheridon: „I am UNLEASHED!“'), 'log-turn', p.id);
    s.raid.lair = 'cooldown';                                                             // Lair mit der Cooldown-Seite nach oben
    magSwap(s);
};
// R101.4: Swap – neue Karte offen, bereit, unbeschädigt; Anhänge, Zähler und Modifikatoren bleiben
function magSwap(s) {
    const p = bossP(s), h = p.hero, d = CARDS[MAG.UNLEASHED];
    const keep = { uid: h.uid, weapons: h.weapons, armors: h.armors, tm: h.tm, counters: h.counters, owner: h.owner, isFoil: h.isFoil, hasDamageMask: h.hasDamageMask, maskId: h.maskId, maskStyle: h.maskStyle, maskOpacity: h.maskOpacity };
    for (const k of Object.keys(h)) delete h[k];
    Object.assign(h, { ...d }, keep, { damage: 0, exhausted: false, flipped: false, boss: true, usedTurn: {}, b: { atk: 0, hp: d.hp || 0, def: 0, strike: 0 } });
    s.raid.stage = 2;
    L(s, tr`🔥 Magtheridon ist entfesselt – ${d.hp} Leben!`, 'log-turn', p.id);
    fxEvent(s, { t: 'raidStage', stage: 2, uid: h.uid });                                // Oberfläche: Stufenwechsel wie bei Onyxia ("Stufe 2")
    if (s.battle && (s.battle.att === h.uid || s.battle.def === h.uid)) endBattle(s, tr('Magtheridon entfesselt'));
}
// Unleashed: "+1 ATK while attacking for each Blood in play" (Rückseite +2)
STAT_MODS.push((s, c, kind, ctx) => {
    if (kind !== 'atk' || !isMag(s) || !ctx || !ctx.attacking || !magIsHero(s, c) || c.id !== MAG.UNLEASHED) return 0;
    return magBlood(s) * (c.flipped ? 2 : 1);
});

// ---------------------------------------------------------------- Lair (R402.4)
function magFlipLair(s) {
    if (!s.raid.lair) return;
    if (s.raid.lair === 'nova') {
        s.raid.lair = 'cooldown';
        L(s, tr("🌀 Magtheridon's Lair dreht auf Cooldown."), '', s.raid.boss);
        // R402.4d: 2 Schaden auf jeden Charakter mit Cube, dann alle Cubes lösen
        for (const u of s.raid.cubes || []) { const c = u && findCharacter(s, u); if (c) { putDamage(s, c, 2); L(s, tr`${c.name} erhält 2 Schaden (Cube).`, '', ctrlOf(s, c)); } }
        s.raid.cubes = (s.raid.cubes || []).map(() => null);
    } else {
        s.raid.lair = 'nova';
        L(s, tr("💥 Magtheridon's Lair dreht auf Nova: Ohne angehängte Cubes trifft zu Beginn von Magtheridons Zug die Blast Nova."), 'log-turn', s.raid.boss);
    }
}
EK.magLairFlip = (s) => magFlipLair(s);
// R402.4b: am Ende jedes Boss-Zuges dreht die Lair
onEvt('endOfTurn', (s, d) => { if (isMag(s) && s.raid.lair && d.pid === s.raid.boss) pushTrig(s, s.raid.boss, MAG.LAIR, [{ op: 'call', k: 'E:magLairFlip', a: {} }]); });
// R402.4c: Nova – zu Beginn des Boss-Zuges, wenn ein Cube frei ist: 10 Feuerschaden an jedem gegnerischen Charakter
const magOpenCubes = s => (s.raid.cubes || []).filter(u => !u).length;
onEvt('startOfTurn', (s, d) => { if (isMag(s) && s.raid.lair === 'nova' && d.pid === s.raid.boss && magOpenCubes(s) > 0) pushTrig(s, s.raid.boss, MAG.LAIR, [{ op: 'call', k: 'E:magNova', a: {} }]); });
EK.magNova = (s) => {
    if (s.raid.lair !== 'nova' || !magOpenCubes(s)) return;
    L(s, tr`💥 Blast Nova: ${magOpenCubes(s)} Cube(s) frei – 10 Feuerschaden an jedem gegnerischen Helden und Ally!`, 'log-turn', s.raid.boss);
    const h = magHero(s);
    [...oppHeroes(s, s.raid.boss), ...oppAllies(s, s.raid.boss)].forEach(c => dealDamage(s, { src: h.uid, tgt: c.uid, amt: 10, dt: 'Fire', ability: false }));
};

// ---------------------------------------------------------------- Cubes (R402.3)
// Kraft jedes Raider-Charakters: "Exhaust a hero or ally in your party >>> Attach this Cube to that character while that character remains exhausted."
const magCubeOn = (s, uid) => (s.raid.cubes || []).includes(uid);
FX_GRANT.magCube = { label: tr('Erschöpfen: Manticron Cube anhängen'), cost: 0, myTurn: true,
    canUse: (s, pid, src) => {
        if (!isMag(s) || !s.raid.cubes) return tr('Keine Cubes im Spiel');
        if (src.exhausted) return tr('Bereits erschöpft');
        if (magCubeOn(s, src.uid)) return tr('Hat schon einen Cube');
        if (attachedTo(s, src.uid, MAG.MIND).length) return tr('Mind Exhaustion: kann keinen Cube anhängen');
        return true;
    },
    selfCost: (s, it, src) => exhaust(s, src),
    resolve: (s, it) => {
        const c = findCharacter(s, it.src); if (!c || !c.exhausted || magCubeOn(s, c.uid)) return;
        const free = s.raid.cubes.indexOf(null);
        if (free >= 0) { s.raid.cubes[free] = c.uid; L(s, tr`🧊 ${c.name} hält einen Manticron Cube (${s.raid.cubes.filter(Boolean).length}/5).`, '', it.pl); return; }
        // Alle Cubes hängen schon: einer wechselt zu diesem Charakter (R402.3a)
        mustPick(s, it.pl, tr`Welcher Charakter gibt seinen Cube an ${c.name} ab?`, 'Manticron Cube', s.raid.cubes.slice(), 'E:magCubeMove', { uid: c.uid }, u => { const x = findCharacter(s, u); return x && x.type === 'Hero' ? 0 : 1; });
    } };
// KI der Raider: liegt die Lair auf Nova und ist ein Cube frei, besetzt jede Raider-KI in ihrem Zug zuerst so viele freie Cubes,
// wie sie kann (die Blast Nova trifft mit 10 Feuerschaden die ganze Gruppe). Ausnahme: sie kann Magtheridon in diesem Zug besiegen.
// Den Cube bekommt der Charakter, dessen Erschöpfen am wenigsten kostet: verglichen wird, was er sonst Bestes täte
// (Angriff oder eigene Kraft, bewertet mit evaluateState) – ein Ally mit starker Kraft nutzt sie, im Zweifel hält der Held den Cube.
function magCanKill(s, pid) {
    const h = magHero(s); if (!magUnl(s) || h.raidGone) return false;
    const won = st => !!st && (st.gameOver ? (st.winnerTeam || teamOf(st, st.winner)) === teamOf(s, pid) : false);
    if (burnLethal(s, pid, false)) return true;
    if (attackPlans(s, pid).some(pl => won(pl.state))) return true;
    return getAttackActions(s, pid).some(a => a.defenderUid === h.uid && won(simApply(s, a, pid)));
}
AI_SCRIPT.push((s, pid) => {
    if (!isMag(s) || isBoss(s, pid) || s.raid.lair !== 'nova' || !s.raid.cubes || !magOpenCubes(s) || !canActMain(s, pid)) return undefined;
    const legal = getLegalActions(s, pid), avail = legal.filter(a => a.type === 'ACTIVATE' && a.key === 'magCube');
    if (!avail.length || magCanKill(s, pid)) return undefined;
    const base = evaluateState(s, pid);
    const lost = a => {                                        // was der Charakter sonst Bestes täte (Gewinn gegenüber Nichtstun)
        let best = 0;
        for (const o of legal) {
            if (!((o.type === 'ATTACK' && o.attackerUid === a.srcUid) || (o.type === 'ACTIVATE' && o.srcUid === a.srcUid && o.key !== 'magCube'))) continue;
            const sim = simApply(s, o, pid); if (sim) best = Math.max(best, evaluateState(sim, pid) - base);
        }
        return best;
    };
    const cost = avail.map(a => ({ a, v: lost(a), hero: findCharacter(s, a.srcUid).type === 'Hero' }));
    cost.sort((x, y) => x.v - y.v || x.hero - y.hero);          // gleicher Verlust: lieber ein Ally als der Held
    return { action: cost[0].a, reason: tr('Manticron Cube gegen die Blast Nova') };
});
EK.magCubeMove =(s, a, v) => { const i = s.raid.cubes.indexOf(v), c = findCharacter(s, a.uid); if (i < 0 || !c || !c.exhausted) return; s.raid.cubes[i] = c.uid; L(s, tr`🧊 Der Cube wechselt von ${nameOf(s, v)} zu ${c.name}.`, '', ctrlOf(s, c)); };
CARD_GRANTS.push((s, c, pid) => isMag(s) && s.raid.cubes && pid && !isBoss(s, pid) && c && (c.type === 'Hero' || isAllyLike(c)) && locate(s, c.uid) && ['hero', 'party'].includes(locate(s, c.uid).zone) ? ['magCube'] : null);
// Wird ein Charakter bereit oder verlässt er das Spiel, löst sich sein Cube
const magDetach = (s, uid, why) => { if (!isMag(s) || !s.raid.cubes) return; const i = s.raid.cubes.indexOf(uid); if (i < 0) return; s.raid.cubes[i] = null; if (why) L(s, tr`🧊 ${why}: Der Cube löst sich.`, '', s.raid.boss); };
onEvt('readied', (s, d) => magDetach(s, d.uid, nameOf(s, d.uid)));
onEvt('left', (s, d) => magDetach(s, d.snap && d.snap.uid, d.snap && d.snap.name));

// ---------------------------------------------------------------- Channeler
// "can attack only heroes and has +X ATK while attacking, where X is 1 plus the number of Warlocks that have left your party"
ATTACK_FILTER.push((s, att, list) => isMag(s) && magIsChan(att) ? list.filter(d => d.type === 'Hero') : list);
STAT_MODS.push((s, c, kind, ctx) => kind === 'atk' && isMag(s) && ctx && ctx.attacking && magIsChan(c) ? 1 + ((s.raid.wlLeft || {})[ctrlOf(s, c)] || 0) : 0);
const magChanFx = (power) => ({ powers: [power], ctrlChanged: (s, c, from) => magLeftParty(s, c, from) });
const magAbyssal = (s, pid) => { makeToken(s, MAG.ABYSSAL, pid); L(s, tr('Ein Abyssal (6/6) kommt ins Spiel.'), '', pid); };
const magSummon = { key: 'abyssal', label: tr('(3), Aktivieren: Abyssal ins Spiel bringen'), act: true, cost: 3, myTurn: true, resolve: (s, it) => magAbyssal(s, it.pl) };
FX[18234] = magChanFx(magSummon);
FX[18235] = magChanFx(magSummon);
FX[18236] = magChanFx({ key: 'mend', label: tr('Aktivieren: allen Schaden von eigenem Ally heilen'), act: true, cost: 0, myTurn: true,
    slots: (s, pid) => [{ label: tr('Welcher eigene Ally wird vollständig geheilt?'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false, ai: u => findCharacter(s, u).damage || 0 }],
    resolve: (s, it) => { const t = T1(s, it); if (t && t.damage) heal(s, it.src, t.uid, t.damage); } });
const magRaiderModes = (s, pid) => foePids(s, pid).map(i => ({ label: getPlayer(s, i).hero.name, v: i, ai: partyOf(getPlayer(s, i)).length }));
const magShadow = { key: 'shadow', label: tr('(3), Aktivieren: 1 Schattenschaden an jeden Charakter eines Raiders'), act: true, cost: 3, myTurn: true, modes: magRaiderModes,
    resolve: (s, it) => { const o = getPlayer(s, it.mode); if (o && !o.out) partyOf(o).forEach(c => dealDamage(s, { src: it.src, tgt: c.uid, amt: 1, dt: 'Shadow', ability: false })); } };
FX[18237] = magChanFx(magShadow);
FX[18238] = magChanFx(magShadow);

// ---------------------------------------------------------------- Raid-Deck
const magSlotChar = (label) => (s, pid) => [{ label, cands: targetCands(s, pid, { char: true }), harm: true }];
const magChainSlot = (label) => (s, pid) => [{ label, cands: chainCards(s, c => ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(c.type)), harm: true,
    ai: u => { const it = s.chain.find(i => i.card && i.card.uid === u); return it && isFoePid(s, pid, it.pl) ? 5 : -10; } }];
FX[18203] = { resolve: (s, it) => magAbyssal(s, it.pl),                                                             // Abyssal Reinforcements
    powers: [{ key: 'ar', label: tr('Zwei Blood zerstören: Abyssal ins Spiel bringen'), cost: 0, myTurn: true, ...magBloodCost(2), resolve: (s, it) => magAbyssal(s, it.pl) }] };
FX[18204] = { slots: magSlotChar(tr('Wer bekommt 2 Nahkampfschaden?')),                                           // Bathe in Blood
    resolve: (s, it) => { const t = T1(s, it); if (t) bossDmg(s, t.uid, 2, 'Melee'); if (magUnl(s)) magGainBlood(s); } };
FX[18205] = { resolve: (s) => magFlipLair(s) };                                                                     // Blast Nova
// Blindside: Hände aus dem Spiel; am Ende des nächsten Boss-Zuges zurück auf die Hand der Besitzer
FX[18206] = { resolve: (s, it) => {
    const back = [];
    for (const i of foePids(s, it.pl)) { const p = getPlayer(s, i); if (!p.hand.length) continue; const cs = p.hand.splice(0); p.removed.push(...cs); back.push(...cs.map(c => c.uid)); cs.forEach(c => evt(s, 'handLeft', { pid: i, uid: c.uid })); L(s, tr`Blindside: ${p.hero.name} entfernt ${cs.length} Handkarten aus dem Spiel.`, '', i); }
    if (back.length) s.raid.blind.push({ turn: s.turn, uids: back });
} };
onEvt('endOfTurn', (s, d) => {
    if (!isMag(s) || d.pid !== s.raid.boss || !(s.raid.blind || []).length) return;
    const due = s.raid.blind.filter(b => b.turn < s.turn); if (!due.length) return;
    s.raid.blind = s.raid.blind.filter(b => b.turn >= s.turn);
    pushTrig(s, s.raid.boss, 18206, [{ op: 'call', k: 'E:magBlindBack', a: { uids: due.flatMap(b => b.uids) } }]);
});
EK.magBlindBack = (s, a) => { for (const p of allPl(s)) { const back = p.removed.filter(c => a.uids.includes(c.uid)); if (!back.length) continue; p.removed = p.removed.filter(c => !a.uids.includes(c.uid)); p.hand.push(...back); L(s, tr`Blindside: ${back.length} Karten kehren auf die Hand von ${p.hero.name} zurück.`, '', p.id); } };
FX[18207] = { powers: [{ key: 'bs', label: tr('Blood Siphon zerstören: drei Karten ziehen'), cost: 0, selfCost: selfDestroyCost, resolve: (s, it) => drawCards(s, getPlayer(s, it.pl), 3) }] };
FX[18208] = { powers: [{ key: 'bh', label: tr('Broken Hopes zerstören: Fähigkeit oder Ausrüstung zerstören'), cost: 0, selfCost: selfDestroyCost,
    slots: (s, pid) => [{ label: tr('Welche Fähigkeit oder Ausrüstung wird zerstört?'), cands: targetCands(s, pid, { ability: true, equipment: true }), harm: true }],
    resolve: (s, it) => { const u = T(it)[0]; if (u) destroyIn(s, u); } }] };
FX[18209] = { slots: magChainSlot(tr('Welche Karte wird unterbrochen?')),                                         // Brush Aside
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; const x = (s.chain || []).find(i => i.card && i.card.uid === u); interruptUid(s, u);
        const o = x && getPlayer(s, x.pl); if (o && !o.out) bossDmg(s, o.hero.uid, magBlood(s), 'Melee'); } };
// Cleave Apart: Ziel ist der Spieler; die drei Karten wählt der Boss beim Auflösen (R403)
FX[18210] = { modes: magRaiderModes, resolve: (s, it) => q(s, { op: 'call', k: 'E:magCleave', a: { boss: it.pl, pid: it.mode, step: 0 } }) };
EK.magCleave = (s, a) => {
    const o = getPlayer(s, a.pid); if (!o || o.out || a.step > 2) return;
    const lists = [o.ongoing.filter(c => ctrlOf(s, c) === o.id), o.allies.filter(c => !c.exhausted), [...o.hero.weapons, ...o.hero.armors]];
    const labels = [tr('Cleave Apart: Welche Fähigkeit wird zerstört?'), tr('Cleave Apart: Welcher bereite Ally wird zerstört?'), tr('Cleave Apart: Welche Ausrüstung wird zerstört?')];
    const l = lists[a.step].filter(c => !isIndestructible(s, c)).map(c => c.uid);
    const next = { ...a, step: a.step + 1 };
    if (!l.length) { q(s, { op: 'call', k: 'E:magCleave', a: next }); return; }
    mustPick(s, a.boss, labels[a.step], 'Cleave Apart', l, 'E:magCleaveDo', next, u => cardValue(s, findCharacter(s, u)));
};
EK.magCleaveDo = (s, a, v) => { if (v) destroyIn(s, v); q(s, { op: 'call', k: 'E:magCleave', a }); };
// Deadly Sweep: je Raider bis zu ein Ziel unter seiner Kontrolle
FX[18211] = { slots: (s, pid) => foePids(s, pid).map(i => ({ label: tr`${getPlayer(s, i).hero.name}: Welche Fähigkeit, Ally oder Ausrüstung wird zerstört?`, cands: targetCands(s, pid, { ally: true, ability: true, equipment: true }).filter(u => ctrlOf(s, findCharacter(s, u)) === i), min: 0, max: 1, harm: true })),
    resolve: (s, it) => (it.targets || []).flat().forEach(u => destroyIn(s, u)) };
FX[18212] = { entered: (s, c) => { c.exhausted = true; },                                                         // Demonic Fury
    powers: [{ key: 'df', label: tr('Aktivieren: nächste Karte in diesem Zug kostet (2) weniger'), act: true, cost: 0, resolve: (s, it) => addPE(s, it.pl, { k: 'nextCardLess', v: 2 }) }] };
// Fel Ruination: die Raider zerstören zusammen so viele eigene Karten, wie Bloods im Spiel sind (R403)
FX[18213] = { canPlay: (s) => magBlood(s) >= 7 || tr('Erst ab sieben Blood im Spiel'),
    resolve: (s, it) => q(s, { op: 'call', k: 'E:magFel', a: { left: magBlood(s) } }) };
EK.magFel = (s, a) => {
    if (a.left <= 0) return;
    const who = raidChooser(s); if (!who) return;
    const l = foePids(s, s.raid.boss).flatMap(i => { const o = getPlayer(s, i); return [...o.ongoing.filter(c => ctrlOf(s, c) === i), ...o.allies, ...o.hero.weapons, ...o.hero.armors]; }).filter(c => !isIndestructible(s, c)).map(c => c.uid);
    if (!l.length) return;
    mustPick(s, who, tr`Fel Ruination: Welche eigene Karte wird zerstört? (noch ${a.left})`, 'Fel Ruination', l, 'E:magFelDo', { left: a.left - 1 }, u => -cardValue(s, findCharacter(s, u)));
};
EK.magFelDo = (s, a, v) => { if (v) destroyIn(s, v); q(s, { op: 'call', k: 'E:magFel', a }); };
// Fiery Pits: 15 Schaden, von den Raidern verteilt (Charakter für Charakter, höchstens bis zum tödlichen Schaden)
FX[18214] = { resolve: (s, it) => q(s, { op: 'call', k: 'E:magPits', a: { left: 15, done: [] } }) };
EK.magPits = (s, a) => {
    const room = c => Math.max(0, hpOf(s, c) - (c.damage || 0));
    const cs = foePids(s, s.raid.boss).flatMap(i => partyOf(getPlayer(s, i))).filter(c => !a.done.includes(c.uid) && room(c) > 0);
    if (a.left <= 0 || !cs.length) return;
    const who = raidChooser(s); if (!who) return;
    if (!a.plan) a = { ...a, plan: magPitsPlan(s, cs, a.left) };
    mustPick(s, who, tr`Fiery Pits: Wer bekommt Schaden? (noch ${a.left})`, 'Fiery Pits', cs.map(c => c.uid), 'E:magPitsChar', a, u => a.plan[u] ? 100 + a.plan[u] : -cardValue(s, findCharacter(s, u)));
};
// KI-Verteilung (Raider): 1) Helden mit dem meisten Restleben, jeder behält mindestens 11 (übersteht die Blast Nova mit 10);
// 2) erst dann die wertlosesten Allies; 3) Rest auf die Helden mit dem meisten Restleben (höchstens bis zum tödlichen Schaden)
function magPitsPlan(s, cs, left) {
    const room = c => Math.max(0, hpOf(s, c) - (c.damage || 0)), plan = {};
    const heroes = cs.filter(c => c.type === 'Hero').sort((x, y) => room(y) - room(x));
    for (const h of heroes) { const n = Math.min(left, Math.max(0, room(h) - 11)); if (n) { plan[h.uid] = n; left -= n; } }
    for (const c of cs.filter(c => c.type !== 'Hero').sort((x, y) => cardValue(s, x) - cardValue(s, y))) { const n = Math.min(left, room(c)); if (n) { plan[c.uid] = n; left -= n; } }
    while (left > 0) {
        const h = heroes.filter(h => room(h) - (plan[h.uid] || 0) > 0).sort((x, y) => (room(y) - (plan[y.uid] || 0)) - (room(x) - (plan[x.uid] || 0)))[0];
        if (!h) break; plan[h.uid] = (plan[h.uid] || 0) + 1; left--;
    }
    return plan;
}
EK.magPitsChar = (s, a, v) => {
    const c = findCharacter(s, v); if (!c) return;
    const max = Math.min(a.left, Math.max(0, hpOf(s, c) - (c.damage || 0))), want = (a.plan && a.plan[v]) || max;
    const opts = []; for (let x = 1; x <= max; x++) opts.push({ label: String(x), v: x, ai: -Math.abs(x - want) });
    ask(s, { pid: raidChooser(s), prompt: tr`Fiery Pits: Wie viel Schaden erhält ${c.name}?`, src: 'Fiery Pits', opts, k: 'E:magPitsSet', a: { ...a, cur: v }, slider: true });
};
EK.magPitsSet = (s, a, v) => { const c = findCharacter(s, a.cur); if (c && v > 0) { putDamage(s, c, v); L(s, tr`Fiery Pits: ${c.name} erhält ${v} Schaden.`, '', ctrlOf(s, c)); } q(s, { op: 'call', k: 'E:magPits', a: { left: a.left - (v || 0), done: [...a.done, a.cur], plan: a.plan } }); };
// Magtheridon's Rage: ein Ally plus einer je Blood, X Nahkampfschaden an jedem
FX[18215] = { slots: (s, pid) => [{ label: tr('Welche Allies bekommen X Nahkampfschaden?'), cands: targetCands(s, pid, { ally: true }), min: 1, max: 1 + magBlood(s), harm: true }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) bossDmg(s, u, it.x || 0, 'Melee'); }) };
FX[18216] = { slots: magSlotChar(tr('Wer bekommt Mind Exhaustion und 4 Feuerschaden?')),                          // Mind Exhaustion
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; it.attachTo = t.uid; bossDmg(s, t.uid, 4, 'Fire'); if (magCubeOn(s, t.uid)) L(s, tr`${t.name} behält seinen Cube, kann aber keinen neuen anhängen.`, '', it.pl); } };
// One Fell Swoop: Zusatzkosten Magtheridon erschöpfen; nicht unterbrechbar
FX[18217] = { noInterrupt: true,
    canPlay: (s, pid) => magBlood(s) < 15 ? tr('Erst ab fünfzehn Blood im Spiel') : getPlayer(s, pid).hero.exhausted ? tr('Magtheridon ist erschöpft') : true,
    addCost: (s, it) => { exhaust(s, getPlayer(s, it.pl).hero); finishPrep(s); },
    resolve: (s, it) => [...oppHeroes(s, it.pl), ...oppAllies(s, it.pl)].forEach(c => bossDmg(s, c.uid, 30, 'Melee')) };
// Path of Ruin: Zahl beim Auflösen wählen (Schieberegler)
FX[18218] = { resolve: (s, it) => {
    const all = [...oppAbilities(s, it.pl), ...oppAllies(s, it.pl), ...oppEquip(s, it.pl)];
    const max = Math.max(0, ...all.map(c => c.cost || 0));
    const opts = []; for (let x = max; x >= 0; x--) { const hit = all.filter(c => (c.cost || 0) === x); opts.push({ label: String(x), v: x, ai: hit.reduce((n, c) => n + 1 + cardValue(s, c), 0) }); }
    ask(s, { pid: it.pl, prompt: tr('Path of Ruin: Welche Kosten werden zerstört?'), src: 'Path of Ruin', opts, k: 'E:magRuin', a: { pid: it.pl }, slider: true });
} };
EK.magRuin = (s, a, v) => { L(s, tr`Path of Ruin: Kosten ${v}.`, '', a.pid); [...oppAbilities(s, a.pid), ...oppAllies(s, a.pid), ...oppEquip(s, a.pid)].filter(c => (c.cost || 0) === v).forEach(c => destroy(s, c)); };
// Power Returns: Kraft aus dem Friedhof
FX[18219] = { resolve: (s, it) => drawCards(s, getPlayer(s, it.pl), magBlood(s)),
    powers: [{ key: 'pr', fromGy: true, cost: 0, label: tr('Blood zerstören: Power Returns auf die Hand'), ...magBloodCost(1),
        resolve: (s, it) => { const p = getPlayer(s, it.pl), i = p.graveyard.findIndex(c => c.uid === it.src); if (i < 0) return; p.hand.push(p.graveyard.splice(i, 1)[0]); L(s, tr('Power Returns kommt auf die Hand.'), '', it.pl); } }] };
// Rampant Destruction: je Blood eine gegnerische Fähigkeit oder Ausrüstung (nicht als Ziel)
FX[18220] = { resolve: (s, it) => q(s, { op: 'call', k: 'E:magRampant', a: { left: magBlood(s), pid: it.pl } }) };
EK.magRampant = (s, a) => {
    if (a.left <= 0) return;
    const l = [...oppAbilities(s, a.pid), ...oppEquip(s, a.pid)].filter(c => !isIndestructible(s, c)).map(c => c.uid); if (!l.length) return;
    mustPick(s, a.pid, tr`Rampant Destruction: Welche Fähigkeit oder Ausrüstung wird zerstört? (noch ${a.left})`, 'Rampant Destruction', l, 'E:magRampantDo', { ...a, left: a.left - 1 }, u => cardValue(s, findCharacter(s, u)));
};
EK.magRampantDo = (s, a, v) => { if (v) destroyIn(s, v); q(s, { op: 'call', k: 'E:magRampant', a }); };
onEvt('discarded', (s, d) => {
    if (!isMag(s) || d.pid !== s.raid.boss) return;
    const c = getPlayer(s, d.pid).graveyard.find(x => x.uid === d.uid); if (!c || c.id !== 18220) return;
    const by = d.by != null ? d.by : s.resolvingPl;                                         // d.by: Waffen-Auslöser (Brain Hacker) ohne Kette
    if (by === undefined || by === null || !isFoePid(s, by, d.pid)) return;                 // nur durch gegnerische Karten/Effekte
    pushTrig(s, d.pid, 18220, [{ op: 'call', k: 'E:magRampantBack', a: { uid: d.uid } }]);
});
EK.magRampantBack = (s, a) => yesNo(s, s.raid.boss, tr('Rampant Destruction aus dem Friedhof auf die Hand nehmen?'), 'Rampant Destruction', 'E:magRampantBackDo', a, true);
EK.magRampantBackDo = (s, a, v) => { if (!v) return; const p = bossP(s), i = p.graveyard.findIndex(c => c.uid === a.uid); if (i >= 0) { p.hand.push(p.graveyard.splice(i, 1)[0]); L(s, tr('Rampant Destruction kommt auf die Hand.'), '', p.id); } };
// Redouble Effort: Magtheridon bereit; danach greift er in diesem Zug keinen Helden zweimal an
FX[18221] = { powers: [{ key: 're', label: tr('Aktivieren: Magtheridon bereit machen'), act: true, cost: 0,
    resolve: (s, it) => { const h = getPlayer(s, it.pl).hero; readyCard(s, h); addPE(s, it.pl, { k: 'magRedouble' }); L(s, tr('Redouble Effort: Magtheridon ist bereit, kann in diesem Zug aber keinen Helden zweimal angreifen.'), '', it.pl); } }] };
onEvt('attacks', (s, d) => { if (!isMag(s) || d.att !== magHero(s).uid) return; const t = findCharacter(s, d.def); if (!t || t.type !== 'Hero') return;
    if (!s.raid.magHit || s.raid.magHit.turn !== s.turn) s.raid.magHit = { turn: s.turn, list: [] }; s.raid.magHit.list.push(t.uid); });
ATTACK_FILTER.push((s, att, list) => {
    if (!isMag(s) || att !== magHero(s) || !pes(s, s.raid.boss, 'magRedouble').length || !s.raid.magHit || s.raid.magHit.turn !== s.turn) return list;
    return list.filter(d => !(d.type === 'Hero' && s.raid.magHit.list.includes(d.uid)));
});
// Sadistic Choice: der gewählte Raider entscheidet über die beiden aufgedeckten Karten
FX[18222] = { modes: magRaiderModes, resolve: (s, it) => {
    const p = getPlayer(s, it.pl);
    for (let i = 0; i < 2 && !p.deck.length && p.graveyard.length; i++) DECK_REFILL.some(f => f(s, p));
    const ids = p.deck.slice(-2).reverse(); if (!ids.length) return; p.deck.splice(p.deck.length - ids.length, ids.length);
    L(s, tr`Sadistic Choice: ${ids.map(id => CARDS[id].name).join(', ')}`, '', it.pl);
    fxReveal(s, p.id, ids, 'Sadistic Choice', 'reveal');
    const v = ids.reduce((n, id) => n + (CARDS[id].cost || 0), 0);
    ask(s, { pid: it.mode, prompt: tr`Sadistic Choice: ${ids.map(id => CARDS[id].name).join(', ')} – wohin?`, src: 'Sadistic Choice',
        opts: [{ label: tr('Auf Magtheridons Hand'), v: 'hand', ai: -v }, { label: tr('In seinen Friedhof (er zieht zwei Karten)'), v: 'gy', ai: -6 }], k: 'E:magSadistic', a: { ids, boss: it.pl } });
} };
EK.magSadistic = (s, a, v) => { const p = getPlayer(s, a.boss); const cs = a.ids.map(id => makeCardInst(id, false, p.id));
    if (v === 'hand') { p.hand.push(...cs); L(s, tr('Sadistic Choice: Die Karten kommen auf Magtheridons Hand.'), '', a.boss); }
    else { p.graveyard.push(...cs); L(s, tr('Sadistic Choice: Die Karten kommen in den Friedhof – Magtheridon zieht zwei Karten.'), '', a.boss); drawCards(s, p, 2); } };
// Sow Destruction: curse counter = Blood beim Eintreten; zu Beginn des Zuges +1 und Feuerschaden am gegnerischen Helden mit dem wenigsten Schaden
FX[18223] = { entered: (s, c) => { c.counters = { ...(c.counters || {}), curse: magBlood(s) }; },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 18223, k: 'tick', a: { uid: c.uid, pid } }); } },
    k: { tick: (s, a) => {
            const c = getPlayer(s, a.pid).ongoing.find(o => o.uid === a.uid); if (!c) return;
            c.counters.curse = (c.counters.curse || 0) + 1;
            const hs = oppHeroes(s, a.pid); if (!hs.length) return;
            const least = Math.min(...hs.map(h => h.damage || 0)), tied = hs.filter(h => (h.damage || 0) === least);
            if (tied.length === 1) { bossDmg(s, tied[0].uid, c.counters.curse, 'Fire'); return; }
            mustPick(s, a.pid, tr`Sow Destruction: Wer bekommt ${c.counters.curse} Feuerschaden? (Gleichstand)`, 'Sow Destruction', tied.map(h => h.uid), '18223:hit', { n: c.counters.curse }, u => -(hpOf(s, findCharacter(s, u)) - findCharacter(s, u).damage)); },
         hit: (s, a, v) => { if (v) bossDmg(s, v, a.n, 'Fire'); } } };
// Spirit Wrench: Schaden vom gegnerischen Helden entfernen und auf einen zweiten Helden legen
FX[18224] = { distinct: true, canPlay: (s) => magBlood(s) >= 7 || tr('Erst ab sieben Blood im Spiel'),
    slots: (s, pid) => [{ label: tr('Von welchem gegnerischen Helden wird aller Schaden entfernt?'), cands: targetCands(s, pid, { hero: true, side: 'enemy' }), harm: false, ai: u => findCharacter(s, u).damage || 0 },
        { label: tr('Auf welchen Helden kommt dieser Schaden?'), cands: targetCands(s, pid, { hero: true }), harm: true }],
    resolve: (s, it) => { const a = T1(s, it, 0), b = T1(s, it, 1); if (!a) return; const n = a.damage || 0; a.damage = 0; L(s, tr`Spirit Wrench: ${n} Schaden von ${a.name} entfernt.`, '', it.pl);
        if (b && n) { putDamage(s, b, n); L(s, tr`Spirit Wrench: ${b.name} erhält ${n} Schaden.`, '', it.pl); } } };
FX[18225] = { slots: (s, pid) => [{ label: tr('Welche zwei gegnerischen Allies werden erschöpft und treffen sich gegenseitig?'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), min: 2, max: 2, harm: true }],
    resolve: (s, it) => { const [a, b] = T(it).map(u => findCharacter(s, u)); [a, b].forEach(c => { if (c) exhaust(s, c); });
        if (a && b) { const da = atkOf(s, a), db = atkOf(s, b); if (da > 0) dealDamage(s, { src: a.uid, tgt: b.uid, amt: da, dt: 'Melee', ability: false }); if (db > 0) dealDamage(s, { src: b.uid, tgt: a.uid, amt: db, dt: 'Melee', ability: false }); } } };
// Swath of Destruction: Ally zerstören, dann Ressource und Abwurf über die Wahl der Raider weitergereicht
FX[18226] = { canPlay: (s) => magBlood(s) >= 1 || tr('Erst ab einem Blood im Spiel'),
    slots: (s, pid) => [{ label: tr('Welcher gegnerische Ally wird zerstört?'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const first = ctrlOf(s, t); destroy(s, t); q(s, { op: 'call', k: 'E:magSwath', a: { chooser: first, pids: [first], step: 1 } }); } };
EK.magSwath = (s, a) => {
    const l = foePids(s, s.raid.boss).filter(i => !a.pids.includes(i)); if (!l.length || !getPlayer(s, a.chooser) || getPlayer(s, a.chooser).out) return;
    const what = a.step === 1 ? tr('zerstört eine eigene Ressource') : tr('wirft eine Karte ab');
    ask(s, { pid: a.chooser, prompt: tr`Swath of Destruction: Welcher Raider ${what}?`, src: 'Swath of Destruction', opts: l.map(i => ({ label: getPlayer(s, i).hero.name, v: i, ai: a.step === 1 ? getPlayer(s, i).resources.length : getPlayer(s, i).hand.length })), k: 'E:magSwathDo', a });
};
EK.magSwathDo = (s, a, v) => {
    const p = getPlayer(s, v); if (!p) return;
    if (a.step === 1) { if (p.resources.length) mustPick(s, v, tr('Swath of Destruction: Welche eigene Ressource wird zerstört?'), 'Swath of Destruction', p.resources.map(r => r.card.uid), 'E:mcDestroyRes', {}, u => { const r = p.resources.find(x => x.card.uid === u); return r && r.exhausted ? 1 : 0; });
        q(s, { op: 'call', k: 'E:magSwath', a: { chooser: v, pids: [...a.pids, v], step: 2 } }); }
    else q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Swath of Destruction' } });
};
// Terrifying Presence: gegnerische Allies kommen erschöpft ins Spiel; [Activate] >>> Ziel-Ally erschöpfen
FX[18227] = { powers: [{ key: 'tp', label: tr('Aktivieren: Ziel-Ally erschöpfen'), act: true, cost: 0,
    slots: (s, pid) => [{ label: tr('Welcher Ally wird erschöpft?'), cands: targetCands(s, pid, { ally: true, filter: c => !c.exhausted }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }] };
onEvt('allyEnters', (s, d) => {
    if (!isMag(s) || !isFoePid(s, s.raid.boss, d.pid)) return;
    if (!allPl(s).some(p => p.ongoing.some(o => o.id === 18227 && !o.attachedTo && ctrlOf(s, o) === s.raid.boss && active(s, o)))) return;
    const c = findCharacter(s, d.uid); if (c) c.exhausted = true;
});
// Toss About: "Each raiding player rolls a die. If one or more players roll odd, Magtheridon deals 1 melee damage to each of those
// players' heroes, and then all raiding players roll again." (R403) – je Wurf erst der Schaden, dann wird geprüft, wer gefallen ist
// (ausgeschiedene Raider würfeln nicht mehr), dann der nächste Wurf; Ende, sobald alle zugleich gerade würfeln
FX[18228] = { canPlay: (s) => magBlood(s) >= 1 || tr('Erst ab einem Blood im Spiel'), resolve: (s, it) => { q(s, { op: 'call', k: 'E:magTossRoll', a: { pl: it.pl, round: 1 } }); } };
EK.magTossRoll = (s, a) => {
    if (s.gameOver) return;
    const ps = foePids(s, a.pl); if (!ps.length) return;
    const rolls = ps.map(i => ({ i, r: 1 + Math.floor(Math.random() * 6) }));
    L(s, tr`Toss About, Wurf ${a.round}: ${rolls.map(x => getPlayer(s, x.i).hero.name + ' ' + x.r).join(', ')}`, '', a.pl);
    const odd = rolls.filter(x => x.r % 2); if (!odd.length) return;
    odd.forEach(x => bossDmg(s, getPlayer(s, x.i).hero.uid, 1, 'Melee'));
    q(s, { op: 'call', k: 'E:magTossNext', a });
};
// nach dem Schaden: gefallene Helden ausscheiden lassen (Zustandsprüfung), erst danach neu würfeln
EK.magTossNext = (s, a) => {
    if (s.gameOver) return;
    const n0 = s.queue.length, ch = stateBased(s); flushBatch(s);
    if (ch && (a.g || 0) < 50) { s.queue.splice(s.queue.length - n0, 0, { op: 'call', k: 'E:magTossNext', a: { ...a, g: (a.g || 0) + 1 } }); return; }
    EK.magTossRoll(s, { pl: a.pl, round: a.round + 1 });
};
// Trample Underfoot
FX[18229] = { slots: magSlotChar(tr('Wer bekommt 2 Nahkampfschaden?')), resolve: (s, it) => { const t = T1(s, it); if (t) bossDmg(s, t.uid, 2, 'Melee'); },
    on: { exhausted: (s, c, d, pid) => { if (isMag(s) && d.uid === magHero(s).uid) trig(s, { id: 18229, k: 'hit', a: { pid } }); } },
    k: { hit: (s, a) => mustPick(s, a.pid, tr('Trample Underfoot: Wer bekommt 2 Nahkampfschaden?'), 'Trample Underfoot', targetCands(s, a.pid, { char: true }), '18229:do', a),
         do: (s, a, v) => { if (v) bossDmg(s, v, 2, 'Melee'); } } };
// Violent Reflex
FX[18230] = { on: { damaged: (s, c, d, pid) => { if (isMag(s) && d.tgt === magHero(s).uid && d.amt > 0 && d.src && d.src !== d.tgt) trig(s, { id: 18230, k: 'hit', a: { src: d.src } }); } },
    k: { hit: (s, a) => { if (findCharacter(s, a.src)) dealDamage(s, { src: magHero(s).uid, tgt: a.src, amt: 1, dt: 'Melee', ability: false }); } } };
// Whiplash: je Karte über sieben auf der Hand einen gegnerischen Ally erschöpfen (nicht als Ziel)
FX[18231] = { resolve: (s, it) => { const n = Math.max(0, getPlayer(s, it.pl).hand.length - 7); q(s, { op: 'call', k: 'E:magWhip', a: { left: n, pid: it.pl } }); if (magUnl(s)) magGainBlood(s); } };
EK.magWhip = (s, a) => { if (a.left <= 0) return; const l = oppAllies(s, a.pid).filter(c => !c.exhausted).map(c => c.uid); if (!l.length) return;
    mustPick(s, a.pid, tr`Whiplash: Welcher gegnerische Ally wird erschöpft? (noch ${a.left})`, 'Whiplash', l, 'E:magWhipDo', { ...a, left: a.left - 1 }, u => cardValue(s, findCharacter(s, u))); };
EK.magWhipDo = (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); q(s, { op: 'call', k: 'E:magWhip', a }); };
FX[18232] = { slots: magChainSlot(tr('Welche Karte wird unterbrochen?')),                                          // Will of the Legion
    resolve: (s, it) => { const u = T(it)[0]; if (u) interruptUid(s, u); if (magUnl(s)) magGainBlood(s); } };
// Pit Lord's Armor / Glaive: nur mit Unleashed Magtheridon
const magUnlOnly = (s) => magUnl(s) || tr('Nur wenn Magtheridon entfesselt ist');
FX[18239] = { canPlay: magUnlOnly,
    powers: [{ key: 'pla', label: tr('Blood zerstören: Magtheridon kein Ziel der Raider, Karten nicht unterbrechbar'), cost: 0, ...magBloodCost(1),
        resolve: (s, it) => { addPE(s, it.pl, { k: 'magArmor' }); L(s, tr("Pit Lord's Armor: In diesem Zug ist Magtheridon kein Ziel für Raider, und Magtheridons Karten können nicht unterbrochen werden."), '', it.pl); } }] };
UNTARGET_BY.push((s, c, byPid) => isMag(s) && magIsHero(s, c) && byPid !== undefined && isFoePid(s, byPid, s.raid.boss) && pes(s, s.raid.boss, 'magArmor').length > 0);
NO_INTERRUPT.push((s, it) => isMag(s) && it.pl === s.raid.boss && pes(s, s.raid.boss, 'magArmor').length > 0);
FX[18240] = { canPlay: magUnlOnly,
    on: { damaged: (s, c, d, pid) => { if (!isMag(s) || !d.combat || d.src !== magHero(s).uid || !d.amt) return; const t = findCharacter(s, d.tgt); if (t && isChar(t)) trig(s, { id: 18240, k: 'go', a: { pid, n: d.amt, first: d.tgt } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr`Pit Lord's Glaive: Wer bekommt zusätzlich ${a.n} Nahkampfschaden?`, "Pit Lord's Glaive", targetCands(s, a.pid, { char: true }).filter(u => u !== a.first), '18240:do', a),
         do: (s, a, v) => { if (v) dealDamage(s, { src: magHero(s).uid, tgt: v, amt: a.n, dt: 'Melee', ability: false }); } } };
