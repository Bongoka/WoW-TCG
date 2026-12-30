// ============================================================================
// CPU-KI: Bewertung über die echten Engine-Werte (atkOf/hpOf/…), Suche über
// Kopien des Zustands (cloneState). Entscheidungen innerhalb von Effekten
// (Ziele, "you may", Protector, Waffenschlag) trifft die Engine per aiPick.
// ============================================================================
// Bewertung verändert den Zustand nicht: Dauereffekte und active() dabei nur einmal je Karte berechnen (readScope, engine.js)
function evaluateState(s, pid) { return readScope(s, () => evaluateStateNow(s, pid)); }
// Barak the Shamed (227): geheimes Gebot von pid. Nur das offene Brett zählt, nie die schon gewählte Zahl des Gegners (a.bids).
// Wert = Barak bei mir UND nicht beim Gegner (wie 5/5 spielen und 5/5 zerstören): je Seite eine Kopie mit Barak, dazu Schaden am Helden.
// Limit r(x) = höchstes Gebot b, bei dem "x bekommt Barak mit b Schaden" noch mindestens so gut ist wie "Gegner bekommt ihn umsonst".
// Gebot wie bei einer verdeckten Erstpreis-Auktion mit offenem Brett: knapp über dem Limit des Gegners (Gleichstand entscheidet
// der Besitzer), nie über dem eigenen – wer weniger Wert davon hat, bietet sein Limit und lässt den anderen teuer bezahlen.
var AI_BARAK_EXP = 2, AI_BARAK_SWING = 0.5;
function aiBarakBid(s, uid, owner, pid) {
    if (s.pids && pid !== owner && !isFoePid(s, pid, owner)) return 0;                      // Mitspieler überbieten einander nicht
    const foeId = getOpponent(s, pid).id;
    const cap = x => { const h = getPlayer(s, x).hero; return Math.max(0, hpOf(s, h) - h.damage - 1); };   // kein Limit (Kartentext), nur nicht tot bieten
    const withBarak = to => { const c = cloneState(s); c._aiSim = true; c._batch = []; const b = findCharacter(c, uid); if (b && ctrlOf(c, b) !== to) changeControl(c, b, to); return c; };
    const sOf = { [pid]: withBarak(pid), [foeId]: withBarak(foeId) };
    const val = (who, n, x) => { const c = sOf[who], h = getPlayer(c, who).hero, d0 = h.damage; h.damage = d0 + n; try { return evaluateState(c, x); } finally { h.damage = d0; } };
    // Gebotenes Leben wird mit jedem Punkt teurer (je weniger danach bleibt, desto wertvoller der nächste Punkt): Aufschlag je Punkt
    // (Startleben / Restleben)^AI_BARAK_EXP − 1 zusätzlich zu evaluateState (dort über 12 Leben linear 1 je Punkt)
    const lifeCost = (x, b) => { const h0 = hpOf(s, getPlayer(s, x).hero), left = h0 - getPlayer(s, x).hero.damage; let e = 0;
        for (let h = left - b; h < left; h++) e += Math.pow(h0 / Math.max(1, h), AI_BARAK_EXP) - 1; return e; };
    // Nur der halbe Wechsel zählt (AI_BARAK_SWING, Nutzerwunsch): sonst bot die CPU bei vollem Leben immer das Maximum (5/5 ≈ 23 Punkte je Seite)
    const limit = (x, y) => { const free = val(x, 0, x), lose = free - AI_BARAK_SWING * (free - val(y, 0, x)); let r = -1; for (let b = 0; b <= cap(x); b++) { if (val(x, b, x) - lifeCost(x, b) >= lose) r = b; else break; } return r; };
    const rMe = limit(pid, foeId), rFoe = limit(foeId, pid);
    let bid = Math.max(0, Math.min(rMe, rFoe + (owner === pid ? 0 : 1)));
    // Zufall (aus mekfels' Barak-KI): Gebot × 0,7 … 1,4 – sonst bietet die CPU in gleicher Lage immer gleich und ist mit +1 zu schlagen;
    // nie über dem eigenen Limit
    bid = Math.min(Math.round(bid * (0.7 + Math.random() * 0.7)), Math.max(0, rMe));
    // Todesgefahr (aus mekfels' Barak-KI): tötet der Gegner pid im nächsten Zug ohnehin (auch, wenn er Barak bekommt), kostet Leben
    // nichts mehr – Barak ist die Chance, das Spiel zu drehen: 60–100 % des restlichen Lebens
    const b = findCharacter(s, uid);
    if (typeof aiLethalNext === 'function' && aiLethalNext(s, foeId, b ? Math.max(0, atkOf(s, b)) : 0)) bid = Math.max(bid, Math.round(cap(pid) * (0.6 + Math.random() * 0.4)));
    // Mehr als der Gegner überhaupt bieten kann, ist verschenkt (Gleichstand: der Besitzer wählt)
    bid = Math.min(bid, cap(foeId) + (owner === pid ? 0 : 1));
    if (typeof isBoss === 'function' && isBoss(s, pid)) bid = Math.min(bid, Math.floor(cap(pid) / 4));   // Raid-Boss: sein Leben ist das Ziel aller Raider – The Betrayer bot 23 von 41 und fiel daran
    return Math.max(0, Math.min(bid, cap(pid)));
}
// Wird diese erschöpfte Karte im nächsten Ready-Schritt ihres Controllers bereit? (CR 501.1a; dieselben Sperren wie engine.js turn 'ready':
// "can't ready during … next ready step", Entangling Roots, Earthbind Totem, Hamstring & Co., READY_BLOCK)
function aiReadiesNext(s, c) {
    if (!c.exhausted) return true;
    if ((c.tm || []).some(m => m.k === 'noReady')) return false;
    if (isAllyLike(c) && attachedTo(s, c.uid, 20).length) return false;
    if (isAllyLike(c) && foePids(s, ctrlOf(s, c)).some(i => totemsOf(getPlayer(s, i)).some(t => t.id === 107))) return false;
    if (auraAny(s, 'noReady', c) || READY_BLOCK.some(f => f(s, c))) return false;
    return true;
}
function evaluateStateNow(s, pid) {
    if (s.gameOver) return s.winner && teamOf(s, s.winner) === teamOf(s, pid) ? AI_WIN : (s.winner ? AI_LOSS : 0);
    // Mehrspieler mit mehreren Gegnern (Raid-Boss): Mittel der Bewertungen gegen jeden einzelnen Gegner (s.focus lenkt getOpponent)
    if (s.pids && !s._evalFoe) {
        const f = foePids(s, pid), out = s.raid && isBoss(s, pid) && !aiOld(pid, 'bosskill') ? s.pids.filter(i => getPlayer(s, i).out && isFoePid(s, pid, i)) : [];
        if (f.length > 1 || (f.length && out.length)) {
            // 2 gegen 2 (nicht Raid): das Team gewinnt erst, wenn beide Gegner gefallen sind – jeder Gegner zählt voll. Im Mittel zählte
            // Schaden an einem Gegner (Leben, Allies, Karten) nur halb, eigene Verluste aber voll: die CPU griff kaum an, Partien liefen
            // ~95 Züge bis zum leeren Deck. Darum die Gegnerposten je Bewertung mal Anzahl Gegner (s._foeK) – im Mittel = eigene Posten
            // + Summe der Gegnerposten.
            // Raid-Boss genauso (jeder Raider voll) und dazu ein Fokusziel (aiBossFocus): Schaden auf alle zu verteilen bringt nichts,
            // ein ausgeschalteter Raider dagegen viel – die Posten des Ziels zählen AI_FOCUS_W-fach, so bündelt der Boss Angriffe und Zauber
            const old = s.focus, oldK = s._foeK; let sum = 0; s._evalFoe = true; s._killLow = s.raid && isBoss(s, pid) && !aiOld(pid, 'bosskill') ? AI_KILL.low : 1;
            const raidNew = s.raid && isBoss(s, pid) && !aiOld(pid, 'bossfocus'), focus = raidNew ? aiBossFocus(s, f) : null;
            const k0 = (s.team && !s.raid && !aiOld(pid, 'teamsum')) || raidNew ? f.length : 1;
            try { for (const i of f) { s.focus = { ...(old || {}), [pid]: i }; s._foeK = k0 * (i === focus ? AI_FOCUS_W : 1); sum += evaluateStateNow(s, pid); } } finally { s.focus = old; s._evalFoe = false; s._foeK = oldK; delete s._killLow; }
            return sum / f.length + out.reduce((n, i) => n + aiKillValue(s, pid, getPlayer(s, i)), 0);
        }
    }
    const me = getPlayer(s, pid), opp = getOpponent(s, pid);
    // Raid: spätere Boss-Stufen zählen als Restleben (Stufe 1 auf 0 Leben ist nicht das Ende)
    const reserve = p => typeof raidHpReserve === 'function' ? raidHpReserve(s, p) : 0;
    // Ein Held, der nicht zerstört werden kann (Raid: Majordomo Executus ohne Lebenspunkte, Spirit of Redemption), hat höchstens 0 Leben übrig –
    // vorher zählte jeder weitere Schaden als immer tieferes Minus-Leben samt Zuschlag "fast besiegt": Searing Totem bewertete Majordomo
    // mit 355 Schaden bei 736, den letzten Flamewaker Healer bei 5,5 – die Raider schlugen endlos auf den Boss ein
    const left = h => { const v = hpOf(s, h) - h.damage; return v < 0 && !aiOld(pid, 'indestrhp') && isIndestructible(s, h) ? 0 : v; };
    const myHp = left(me.hero) + reserve(me), oppHp = left(opp.hero) + reserve(opp);
    // Warsong Gulch (warsong.js): ein Heldentod kostet nur die Siegpunkte (Held wird geheilt) – Lebens-Posten zählen je nach Siegpunkten
    const wsgOn = !!(s.wsg && !s.wsg.done && typeof wsgHpF === 'function'), advF = i => s.adv && s.adv.heroGoal === false && i === s.adv.boss ? ADV_HERO_F : 1,   // Held ist nicht das Missionsziel: zählt wie ein starker Verbündeter
        hfMe = wsgOn ? wsgHpF(s, pid) : advF(pid), hfOpp = wsgOn ? wsgHpF(s, opp.id) : advF(opp.id);
    if (s.agm && agmTf(s, 'fate')) { if (myHp <= 0 && !isIndestructible(s, me.hero)) return AI_WIN; if (oppHp <= 0 && !isIndestructible(s, opp.hero)) return AI_LOSS; }   // Reversal of Fate (agm.js): wer verlieren würde, gewinnt
    if (myHp <= 0 && !isIndestructible(s, me.hero) && !wsgOn) return AI_LOSS;   // Spirit of Redemption (Set wrathgate): 0 Leben, aber nicht zerstörbar
    if (oppHp <= 0 && !isIndestructible(s, opp.hero) && !wsgOn) return AI_WIN;
    // Sicher bevorstehende Zerstörung (A Final Sacrifice): eigener Held = verloren, Ally zählt schon nicht mehr
    const doomed = aiDoomed(s);
    if (doomed.has(me.hero.uid) && !isIndestructible(s, me.hero) && !wsgOn) return AI_LOSS + 1;
    if (doomed.has(opp.hero.uid) && !isIndestructible(s, opp.hero) && !wsgOn) return AI_WIN - 1;
    let score = 0;
    const kF = s._evalFoe && s._foeK || 1;   // Gewicht der Gegnerposten (2 gegen 2: Anzahl Gegner, s. oben)
    // Leben aus Fähigkeiten, die sich bald selbst zerstören (Last Stand: +20 Health, Erhalt kostet jeden Zug zwei Karten):
    // schützt nur vor einem tödlichen Angriff im kommenden Gegnerzug (Prüfung "lethal" unten mit vollem Leben), zählt aber nicht
    // als dauerhaftes Leben – vorher spielte die CPU Last Stand in Zug 1 bei vollem Leben, weil +20 Leben je +20 zählten
    const ong = !aiOld(pid, 'ongval'), myHpL = ong ? myHp - aiFragileHp(me) : myHp, oppHpL = ong ? oppHp - aiFragileHp(opp) : oppHp;
    score += myHpL * awp(s, pid, 'hpMe') * hfMe - oppHpL * awp(s, pid, 'hpOpp') * kF * hfOpp;
    if (myHpL <= 6) score -= (7 - myHpL) * 14 * hfMe; else if (myHpL <= 12) score -= (13 - myHpL) * 3 * hfMe;
    // Zuschlag für einen fast besiegten Gegner – beim Aggro-Deck (Deck-Plan) stärker, beim Control-Deck schwächer
    const low = awp(s, pid, 'low') * (s._evalFoe && s._killLow || 1);
    if (oppHpL <= 6) score += (7 - oppHpL) * 16 * low * kF * hfOpp; else if (oppHpL <= 12) score += (13 - oppHpL) * 3 * low * kF * hfOpp;
    // Lage je Seite für die Schlüsselwörter: Angreifer, Protectors, mittlere ATK, Handkarten der Gegenseite
    // Gebunden (Hardpacked Snowball, Deep Freeze, Cyclone …: "can't attack/protect"): greift nicht an bzw. schützt nicht –
    // vorher zählten ATK, Protector und Waffe voll, die CPU warf einen Schneeball nie weiter und befreite ihren Helden nie
    const lockOn = !aiOld(pid, 'lock'), lockA = c => lockOn && (hasTM(s, c, 'cantAttack') || kwHas(s, c, 'cantAttack')),
        lockP = c => lockOn && (hasTM(s, c, 'cantProtect') || kwHas(s, c, 'cantProtect'));
    const sideInfo = p => { const al = alliesOf(p).filter(a => !a.isTotem && !doomed.has(a.uid)); let atk = 0, n = 0, prot = 0;
        for (const a of al) { const x = lockA(a) ? 0 : atkOf(s, a, {}); if (x > 0) { n++; atk += x; } if (hasProtector(s, a) && !a.exhausted && !lockP(a)) prot++; }
        if (p.hero.weapons.length && !lockA(p.hero)) n++;
        return { attackers: Math.min(n, 3), protectors: Math.min(prot, 2), avgAtk: n ? atk / n : 0, hand: Math.min(p.hand.length, 7) }; };
    const infoMe = sideInfo(me), infoOpp = sideInfo(opp);
    // Eigener Zug: was beim Gegner erschöpft ist, wird in seinem Ready-Schritt wieder bereit (CR 501.1a) – zählt nur dann als erschöpft,
    // wenn es in diesem Zug noch darauf ankommt (Bedrohung unten, Protector bei weiteren eigenen Angriffen mit ATK)
    const oppNext = s.activePlayer === pid && !aiOld(pid, 'oppready');
    let atkLeft; const myAtkLeft = () => atkLeft !== undefined ? atkLeft : (atkLeft = partyOf(me).some(c => canAttackNow(s, c, me) && atkOf(s, c, { attacking: true }) > 0));
    const allyVal = (a, mine) => {
        const atk = a.isTotem ? 0 : atkOf(s, a, {}), rem = Math.max(0, hpOf(s, a) - (a.damage || 0));
        // Greift mehrmals pro Zug an (macht sich nach dem Angriff selbst bereit: Windseer Tarus, Zy'lah Manslayer, Ras'fari …): ATK zählt mehr –
        // vorher gleich bewertet, ein ATK-Bonus ging so nie bevorzugt an diesen Ally (auch nicht an den eines Mitspielers)
        const re = !a.isTotem && !aiOld(pid, 'reattack') && AI_REATTACK.test((CARDS[a.id] || {}).text || '') && active(s, a) ? AI_REATTACK_F : 1;
        // Gebunden: ATK zählt nur noch beim Verteidigen (Schaden zurück) – etwa ein Drittel
        const la = !a.isTotem && atk > 0 && lockA(a) ? 0.35 : 1;
        let v = 3.5 + atk * re * la * (mine ? awp(s, pid, 'atkMine') : awp(s, pid, 'atkOpp')) + rem * (mine ? awp(s, pid, 'hpAllyMine') : awp(s, pid, 'hpAllyOpp'));
        if (a.isTotem) v += 3 + (a.cost || 0);
        if (!aiOld(pid, 'allytext')) v += aiAllyFx(s, a) * AI_FX_W;
        // Schlüsselwörter nach Lage (Gegenseite = die, gegen die das Schlüsselwort wirkt): Protector/Elusive je Angreifer,
        // Stealth je Protector, Long-Range nach der ATK der Verteidiger, Untargetable nach den Handkarten (mögliche Entfernung)
        const o = mine ? infoOpp : infoMe;
        // Erschöpfte eigene Protectors schützen im Gegnerzug nicht (erst im eigenen Zug wieder bereit)
        // Blatt der Vorausschau nach dem Gegnerzug (s._readyNext): eigene erschöpfte Allies werden als Nächstes bereit (CR 501.2) – den
        // Schutz, der im Gegnerzug fehlte, hat die Simulation dort schon ausgespielt; ihn am Blatt noch einmal abzuziehen, bestrafte
        // jeden Angriff doppelt (die CPU griff mit Protectors kaum noch an)
        const exh = a.exhausted && !(mine && s._readyNext === pid && !(a.tm || []).some(m => m.k === 'noReady'));
        // Gegnerischer Protector erschöpft: nützt nur, solange in diesem Zug noch eigene Angriffe mit ATK kommen – sonst ist er bis
        // zum nächsten eigenen Zug wieder bereit (CR 501.1a; Nutzer 13.12.2026: Held mit 0 ATK griff nur an, damit er abfängt)
        const oExh = a.exhausted && !(!mine && oppNext && !myAtkLeft() && aiReadiesNext(s, a));
        if (hasProtector(s, a) && !lockP(a)) { const pv = 1.5 + 1.5 * o.attackers; v += mine ? (exh ? pv / 3 : pv) : (oExh ? pv / 4 : pv + 0.5); }
        if (hasElusive(s, a)) v += (mine ? 1 : 1.3) + 0.8 * o.attackers;
        // Nach Forge (Magic-KI, CreatureEvaluator): Evasion je Angriffspunkt (Flying +10 je Power bei 15 je Power selbst),
        // Schutz vor Entfernung anteilig zum Kartenwert (Hexproof +35 bei rund 190 für einen 3/3 ≈ 18 %)
        const kwNew = !aiOld(pid, 'kwscale');
        if (atk > 0 && kwHas(s, a, 'stealth')) v += kwNew ? atk * (0.4 + 0.5 * o.protectors) : 0.5 + 1.5 * o.protectors;
        if (atk > 0 && kwHas(s, a, 'longRange')) v += 0.3 * o.avgAtk;
        if (kwHas(s, a, 'untargetable')) v += kwNew ? (3.5 + atk * 2.2 + rem * 1.5) * (o.hand ? 0.12 : 0.04) : 0.25 * o.hand;
        if (mine && !exh) v += 0.6;
        // Bleibt im nächsten Bereitmachen erschöpft (Leeroy Jenkins, Gouge, Hammer of Justice …): greift im nächsten
        // eigenen Zug nicht an und schützt bis dahin nicht
        if (a.exhausted && (a.tm || []).some(m => m.k === 'noReady')) v -= atk * (mine ? 1.4 : 1.6) + (hasProtector(s, a) ? 2.5 : 0);
        return v;
    };
    const hits = [];
    // allyMine/allyOpp: Gesamtwert eigener bzw. gegnerischer Allies (Regler für Selbstspiel: Tauschen und Zerstören höher/niedriger)
    // Messung 11/2026 (echte Suche, 400 ms, eigene Decks, je ~176 Partien gegen Standard): allyOpp 0,75/1,3/1,6 → 48/50/51 %,
    // allyMine 0,75/1,25 → 47/51 % – alles im Rauschen (± 7,4); die Zurückhaltung kam vom Zeitbudget der Finalisten, nicht vom Ally-Wert
    const wMine = aw(pid, 'allyMine'), wOpp = aw(pid, 'allyOpp');
    // Enslaved Abyssal (7077): ohne Dämon-/Dämonologie-Karte in diesem Zug wechselt er am Zugende zum Gegner – zählt dann schon als dessen Ally,
    // so spielt die CPU vorher eine passende Karte (s. aiAbyssalLeaving)
    alliesOf(me).forEach(a => { if (doomed.has(a.uid)) return; if (aiAbyssalLeaving(s, a)) score -= allyVal(a, false) * kF * wOpp; else score += allyVal(a, true) * wMine; });
    // Im eigenen Zug: was beim Gegner erschöpft ist, greift nach seinem Ready-Schritt wieder an (oppNext) – vorher fiel es aus der
    // Bedrohung: die CPU griff mit 0 ATK an, nur damit ein Protector abfängt und "erschöpft" bleibt (Nutzer 13.12.2026)
    alliesOf(opp).forEach(a => { if (doomed.has(a.uid)) return; if (aiAbyssalLeaving(s, a)) { score += allyVal(a, true) * wMine; return; } score -= allyVal(a, false) * kF * wOpp; if (!a.isTotem && (!a.exhausted || hasFerocity(s, a) || (oppNext && aiReadiesNext(s, a))) && !lockA(a)) hits.push(atkOf(s, a, { attacking: true })); });
    const ow = !lockA(opp.hero) && opp.hero.weapons.find(w => !w.exhausted || (oppNext && aiReadiesNext(s, w)));
    if (ow) hits.push(weaponAtk(s, ow, { attacking: true }));
    // Raid/Dungeon: der Boss greift ohne Waffe mit eigener ATK an ("+N ATK while attacking") – fehlte in der Bedrohung: die CPU-Raider griffen mit
    // ihren Protectors an und standen im Boss-Zug ohne Schutz da (Rückmeldung 30.12.2026). Dazu ein Puffer für Karten aus der Boss-Hand
    const vsBoss = s.raid && isBoss(s, opp.id) && !isBoss(s, pid) && !aiOld(pid, 'protkeep');
    if (vsBoss && !ow && !opp.hero.raidGone && !lockA(opp.hero)) { const x = atkOf(s, opp.hero, { attacking: true }); if (x > 0) hits.push(x); }
    // Eigene bereite Protectors fangen je einen Angreifer ab (die stärksten; Stealth-Angreifer bleiben unberücksichtigt) –
    // vorher zählte die ganze gegnerische ATK, auch wenn eigene Protectors bereitstanden
    hits.sort((x, y) => y - x);
    // Raid/Dungeon: auch bereite Protectors der Mitspieler schützen den eigenen Helden (CR 602.2: jeder Gegner des Angreifers)
    const team = s.pids && !aiOld(pid, 'teamhelp');
    const protOf = p => alliesOf(p).filter(a => !a.isTotem && !a.exhausted && hasProtector(s, a) && !doomed.has(a.uid) && !lockP(a)).length;
    const prot = aiOld(pid, 'lethalprot') ? 0 : team ? livePids(s).filter(i => !isFoePid(s, pid, i)).reduce((n, i) => n + protOf(getPlayer(s, i)), 0) : protOf(me);
    const threat = hits.slice(prot).reduce((x, y) => x + y, 0);
    if (myHp <= threat) score -= wsgOn ? (s.wsg.vp[pid] || 0) * WSG_W.vp * 0.8 : aw(pid, 'lethal') * hfMe;
    const near = hp => vsBoss && threat > 0 && hp > threat && hp <= threat + AI_PROT_NEAR ? aw(pid, 'lethal') * 0.4 : 0;   // knapp: Protector lieber bereit lassen
    score -= near(myHp);
    // Eigene Handkarten nach Nutzen (spielbare, gute Karten mehr wert als tote); gegnerische Hand ist verdeckt: pauschal
    // Raid/2 gegen 2: im eigenen Zug zählen Karten über dem Handlimit kaum (am Zugende abgeworfen, CR 503.2a) – so zieht die CPU
    // mit Innervate & Co. nicht selbst, wenn sie ohnehin abwerfen müsste und ein Mitspieler die Karten nutzen kann
    if (team && s.activePlayer === pid && me.hand.length > maxHandSize(s, me)) {
        const hv = me.hand.map(c => handCardValue(s, me, c)).sort((x, y) => y - x), max = maxHandSize(s, me);
        hv.forEach((v, k) => score += k < max ? v : v * AI_TEAM_OVER);
    } else me.hand.forEach(c => score += handCardValue(s, me, c));
    // Invocation: "This turn, resources you control have '[Activate] >>> Draw a card.'" – jede bereite Ressource ist diesen Zug
    // eine Karte. Vorher zählte nur, was bis zur nächsten Entscheidung geschah (2 bezahlt, Karte zerstört, nichts gezogen):
    // die KI aktivierte Invocation praktisch nie. Etwas unter dem Wert einer gezogenen Karte, damit sie danach auch zieht.
    if (!aiOld(pid, 'invoc') && pes(s, pid, 'invoc5062').length) score += aiResDrawValue(s, me) * Math.min(getReadyRes(me), me.deck.length);
    // Gegnerische Handkarten (= Wert von Discard). Messung 13.12.2026 (bin/discardtune.js, schnelle Sim-KI, Deck "shadow discard" gegen
    // die 15 Archiv-Decks, je 1200 Partien): oppCard 2,5 → 40,8 %, 5 → 45,1 %, 7,5 → 47,3 %, 10 → 47,8 %, 12,5 → 48,1 %, 20 → 46,8 %;
    // andere Decks unverändert (±1 %). Abknickende Kurve (ab 5 Karten weniger) brachte nichts, ab 5 Karten gar nicht mehr zählen −4 %;
    // Stufen (letzte Handkarte am meisten, jede weitere weniger: 26/22/18/14…, 32/26/20…, 40/32/24…, 20/17/14…, 16/14/12…, 14/13/12…)
    // je 1200 Partien: 46–48 % – keine besser als linear, je steiler, desto schlechter.
    // Raid/Dungeon nicht gemessen: dort der alte Wert (oppCardRaid) – der Boss füllt seine Hand beim Stufenwechsel neu (Ragnaros erwacht
    // mit 7 Karten), mit 11 je Karte griff die KI den letzten Flamewaker Healer nicht mehr an (Test #386)
    score -= opp.hand.length * awp(s, pid, s.raid ? 'oppCardRaid' : 'oppCard') * kF;
    if (s._qg && !s.raid) score += aiQuestGiftValue(s, pid, kF);                                  // Quest-Geschenk an den Gegner (s. aiQuestMark)
    // Leeres Deck: wer ziehen muss und nicht kann, verliert (CR 410.6b). Vorher kein Posten – die CPU zog mit Quests und
    // "Draw a card" bis zum letzten Blatt und schied im 2 gegen 2 mit vollem Leben aus. Ab wenigen Karten kostet jede gezogene
    // mehr, als sie auf der Hand bringt; die Gegenseite genauso (zählt für mich)
    if (!aiOld(pid, 'deckout')) score -= aiDeckRisk(s, me, true) - aiDeckRisk(s, opp) * kF;
    // Ressourcen sind bis 8 sehr wertvoll – jede verlorene kostet dauerhaft Tempo (z. B. Twig of the World Tree);
    // darüber hinaus kaum noch. Eigene Ressourcen zu zerstören lohnt sich so nur für sehr viel Wirkung.
    const nRes = me.resources.length;
    score += Math.min(nRes, 8) * aw(pid, 'res') + Math.max(0, nRes - 8) * 1;
    // Gegnerische Ressourcen genauso – vorher kein Posten: gegnerische Ressourcen zu zerstören (Band of Vile Aggression,
    // Caddrick Von Styler) war für die KI wirkungslos
    if (!aiOld(pid, 'oppres')) { const oRes = opp.resources.length; score -= (Math.min(oRes, 8) * aw(pid, 'res') + Math.max(0, oRes - 8) * 1) * kF; }
    // Ungenutztes Mana ist nichts wert – außer man hält es im eigenen Zug für ein Instant im gegnerischen Zug bereit
    // (nicht in den Vergleichen der Antworten im Gegnerzug: deren Endpunkt ist der eigene Zugbeginn, die Karte zählte sonst doppelt –
    // Cat Form "+1 ATK while attacking" war auf der Hand 5,4 mehr wert als im Spiel)
    if (s.activePlayer === pid && !s.noHold) score += aiHoldValue(s, me);
    // Gleichstand brechen: bereite Ressourcen (und offene Locations) sind ein klein wenig wert – so verliert eine Kraft ohne Wirkung
    // (Kallas Sunflame ohne andere [Fire]-Allies, Tanks for Everything ohne erschöpfte Plattenrüstung) knapp gegen Nichtstun
    score += 0.05 * getReadyRes(me);
    // … ebenso bereite eigene Kraftquellen ohne Mana-Kosten ([Activate]: Galvanize, Optimize, Blazing Hippogryph …)
    for (const c of [...(me.ongoing || []), ...me.hero.armors, ...me.hero.weapons, ...alliesOf(me)]) if (!c.exhausted && FX[c.id] && FX[c.id].powers) score += 0.05;
    // Ein noch nicht genutzter Helden-Flip (einmal pro Spiel) ist etwas wert – verschwendet man ihn ohne Wirkung
    // (z. B. Gorebelly ohne Waffe), sinkt die Bewertung; genutzt wird er nur, wenn er mehr bringt
    // Klau-Flip (Xia: "Flip Xia >>> Gain control of target ally", einmal pro Spiel): eine feste Drohung, unabhängig vom Brett. Vorher zählte
    // nur, was die Vorausschau sah – jeder ausgespielte Ally wurde sofort gestohlen (doppelter Verlust), also spielte die CPU gegen Xia
    // bis Zug 7–11 keinen Ally (Fel Onslaught, Community-Logs 12/2026). Der Klau kommt so oder so: AI_STEAL_THREAT zählt, solange der
    // Flip nicht genutzt ist – ein kleiner Ally als Köder lohnt sich, und Xia stiehlt nur, was mehr wert ist als die Drohung
    const st = !aiOld(pid, 'flipthreat');
    if (heroFlipLeft(me.hero)) score += st && heroFlipSteal(me.hero) ? AI_STEAL_THREAT : AI_FLIP_VALUE;
    if (heroFlipLeft(opp.hero)) score -= (st && heroFlipSteal(opp.hero) ? AI_STEAL_THREAT : AI_FLIP_VALUE * 0.5) * kF;
    if (aiOld(pid, 'readyw')) {
        if (!me.hero.exhausted) score += 1.5;
        me.hero.weapons.forEach(w => { score += 3 + weaponAtk(s, w, {}) * 1.5; if (!w.exhausted) score += 2; });
    } else {
        // Bereiter Held / bereite Waffe: nur ein kleiner Gleichstandsbrecher (ein Angriff ohne Schaden lohnt sich so nicht).
        // Vorher +1,5 bzw. +2 fest – Held und Waffe werden erst im eigenen nächsten Zug wieder bereit, der Abzug blieb also
        // auch nach dem Gegnerzug voll stehen: Waffen mit 1–2 ATK (Dagger-Decks) griffen einen gesunden Helden nie an.
        // Echten Wert hat eine bereite Waffe im Gegnerzug nur zum Zurückschlagen (CR 303.2: Zuschlagen auch als Verteidiger) –
        // also nur, wenn die Gegenseite angreifende Allies hat und die Schlagkosten bereitliegen. Es zählen die Schläge eines
        // Kampfs wie in EK.strikeDo: ein Schlag, mit Dual Wield ein zweiter derselben Art, mit Sextuple Wield (Mother Misery)
        // beliebig viele Nahkampfwaffen – solange das bereite Mana reicht.
        // nur ein Held, der bereit etwas kann (Angriff oder Waffe) – sonst zahlte die KI (4) für Curse of Weakness auf einem Helden ohne Waffe
        // mit 0 ATK und rechnete das auch dem Menschen zu, verfluchte also den nutzlosen Helden statt Exarch Onaala (Nutzer 27.12.2026)
        if (!me.hero.exhausted && (aiOld(pid, 'readyhero0') || me.hero.weapons.length > 0 || atkOf(s, me.hero, {}) > 0)) score += aw(pid, 'readyHero');
        // Angreifer der Gegenseite im nächsten Zug (dann wieder bereit): Allies mit ATK – und der Held selbst mit ATK oder Waffe
        // (im Waffen-Spiegelmatch der wichtigste: sonst schlug die CPU mit Mother Misery kaum noch zurück)
        const foeAtk = alliesOf(opp).some(a => !a.isTotem && !doomed.has(a.uid) && atkOf(s, a, {}) > 0) || opp.hero.weapons.length > 0 || atkOf(s, opp.hero, {}) > 0;
        const hlA = lockA(me.hero) ? 0.3 : 1;                                                   // gebundener Held: Waffe nur zum Zurückschlagen
        me.hero.weapons.forEach(w => { score += 3 + weaponAtk(s, w, {}) * 1.5 * hlA; if (!w.exhausted) score += aw(pid, 'readyWeapon'); });
        let def = 0;
        if (foeAtk && !cantStrike(s, pid)) {
            const ws = me.hero.weapons.filter(w => !w.exhausted && !cantExhaust(s, w))
                .map(w => ({ w, v: Math.min(aw(pid, 'strikeBackCap'), aw(pid, 'strikeBack') * weaponAtk(s, w, { defending: true })), c: strikeAltFor(s, pid, w) ? 0 : strikeCost(s, me, w) }))
                .sort((x, y) => y.v - x.v);
            let mana = getReadyRes(me), first = null, n = 0;
            for (const x of ws) {
                if (x.c > mana || x.v <= 0) continue;
                if (first) {
                    const more = x.w.slot === first.slot && ((x.w.slot === 'Melee' && (sextupleWield(s, pid) || (infiniteWield(s, pid) && !x.w.twoHanded && !first.twoHanded) || (n < 2 && hasDualWield(s, pid)))) || (x.w.slot === 'Ranged' && n < 2 && hasRangedDualWield(s, pid)));
                    if (!more) continue;
                } else first = x.w;
                mana -= x.c; def += x.v; n++;
            }
        }
        // Raid / 2 gegen 2: der Gegner greift nur einen der Mitspieler an – im Mittel trifft es mich nur anteilig;
        // greift er einen anderen an, sind Waffe und dafür aufgehobenes Mana für diesen Zug verschenkt
        const mates = s.pids ? Math.max(1, livePids(s).filter(i => !isFoePid(s, pid, i)).length) : 1;
        score += def / mates;
    }
    // Rüstungen und Gegenstände mit eigener Wirkung (Schaden verstärken, Karten ziehen, Kräfte …) sind mehr wert als ihr DEF –
    // sonst spielt die KI z. B. Chromatic Cloak (0 DEF, +1 Fähigkeitsschaden) nie aus
    me.hero.armors.forEach(a => { score += 2 + defOf(s, a) * 1.2 + aiFxWorth(a, 0.9); if (!a.exhausted) score += 0.5; });
    const olA = lockA(opp.hero) ? 0.3 : 1;
    opp.hero.weapons.forEach(w => { score -= (3.5 + weaponAtk(s, w, {}) * 1.8 * olA) * kF; });
    opp.hero.armors.forEach(a => { score -= (2 + defOf(s, a) * 1.2 + aiFxWorth(a, 0.9)) * kF; });
    // Laufende Fähigkeiten zählen für ihren Controller (mit eigener Wirkung etwas mehr)
    // Defensive Reaktionskarten (Power Word: Shield, Vanish …) wirken nur gegen Angriffe: im Spiel so viel wert wie die Angreifer der Gegenseite
    // Ohne Abwehr: nach Wirkung (aiOngoingVal) – vorher pauschal nach Kosten, auch wenn die Wirkung schon in den Werten steckte
    const ongV = o => o.fd ? 6 + (o.cost || 0) * 0.8 : ong ? aiOngoingVal(o) : 2.5 + (o.cost || 0) * 0.6 + aiFxWorth(o, 0.3);
    (me.ongoing || []).forEach(o => score += !o.fd && aiDefensive(o) ? 1 + 1.2 * infoOpp.attackers : ongV(o));
    (opp.ongoing || []).forEach(o => score -= (!o.fd && aiDefensive(o) ? 1 + 1.2 * infoMe.attackers : ongV(o)) * kF);
    if (!aiOld(pid, 'cold')) score += aiColdTerm(s, pid, myHp, oppHp);
    const cpf = aiComboOf(s, pid); if (cpf) score += aiComboBoardValue(s, pid, cpf) + aiComboHandValue(s, pid, cpf);   // Combo: Motoren im Spiel (Kalecgos, Cerrik …), Payoff-Fortschritt auf der Hand
    if (s.strand && typeof strandEval === 'function') score += strandEval(s, pid);
    if (s.agm) score += agmEval(s);                                                        // Arena Grand Melee: Raid Boss, Sabotage-Ziel (agm.js)
    if (s.raid && s.raid.id === 'naxx') score += nxEval(s, pid);                           // Naxxramas: Quarters, Boss-Mechaniken (raid_naxx.js)
    if (s.raid && s.raid.id === 'bt') score += btEval(s, pid);                             // Black Temple: Boss-Mechaniken, Threat Level (raid_bt.js)
    if (s.raid && s.raid.id === 'cot') score += cotEval(s, pid);                           // Caverns of Time: Heldenstapel, Wächter-Zähler, Raid Warnings (raid_cot.js)
    if (s.raid && s.raid.id === 'ice') score += iceEval(s, pid);                           // Icecrown Citadel: Fury of Frostmourne, Flips (raid_ice.js)
    if (wsgOn) score += wsgEval(s, pid);                                                   // Warsong Gulch: Siegpunkte, Flaggenträger (warsong.js)       // Strand of the Ancients: Siegpunkte, Schutt, Zeit (strand.js)
    // Raid: Mitspieler (gleiches Team) zählen mit – Leben, Allies, Ausscheiden. Ohne diesen Posten traf die Raider-KI
    // Mitspieler mit verteiltem Schaden ohne Abzug (Gok Stormhammer, Cleave) und half ihnen nie (Heilung, Schutz)
    if (s.pids && !aiOld(pid, 'team')) for (const i of s.pids) {
        if (i === pid || isFoePid(s, pid, i)) continue;
        const t = getPlayer(s, i);
        // Ausscheiden muss deutlich schlechter sein als 1 Leben: vorher −18 gegen −21 bei 1 Leben – die KI liess einen Mitspieler
        // lieber fallen, als ihn knapp am Leben zu halten. Wenig Leben zählt wie beim eigenen Helden (nur mit dem Team-Gewicht);
        // ein Angriff, der ihn sicher tötet, wie beim eigenen Helden (lethal)
        if (aiOld(pid, 'teamhelp')) {
            if (t.out) { score -= AI_TEAM_W * 30; continue; }
            const hp = Math.max(0, hpOf(s, t.hero) - t.hero.damage);
            score += AI_TEAM_W * (hp * awp(s, pid, 'hpMe') - (hp <= 6 ? (7 - hp) * 6 : 0));
        } else {
            if (t.out) { score -= AI_TEAM_W * (AI_TEAM_OUT + (vsBoss ? aw(pid, 'lethal') : 0)); continue; }   // mit Boss-Angriff zählt auch 1 Leben als tödlich bedroht (s. vsBoss) – Ausscheiden bleibt klar schlechter
            const hp = Math.max(0, hpOf(s, t.hero) - t.hero.damage + reserve(t));
            score += AI_TEAM_W * (hp * awp(s, pid, 'hpMe') - (hp <= 6 ? (7 - hp) * 14 : hp <= 12 ? (13 - hp) * 3 : 0) - (hp <= threat ? aw(pid, 'lethal') : near(hp)));
            // Handkarten und Ressourcen des Mitspielers (vorher gar nicht gezählt: Innervate auf den Mitspieler, Bereitmachen seiner
            // Ressourcen und "target player discards" auf den Mitspieler waren für die CPU gleichgültig). Bereites Mana nur im Zug eines
            // anderen: dort kann er damit antworten (aiHoldValue: Schaden verhindern, Kampftricks …), im eigenen Zug macht er ohnehin bereit
            // Handlimit: der Mitspieler zieht noch eine Karte und spielt meist ein paar aus – was über Handlimit + 1 hinausgeht, wirft er
            // wahrscheinlich ab (Innervate nicht an den, der schon eine volle Hand hat)
            const tv = t.hand.map(c => handCardValue(s, t, c)).sort((x, y) => y - x), tmax = maxHandSize(s, t) + 1;
            tv.forEach((v, k) => score += AI_TEAM_HAND * (k < tmax ? v : v * AI_TEAM_OVER));
            const nR = t.resources.length;
            score += AI_TEAM_W * (Math.min(nR, 8) * aw(pid, 'res') + Math.max(0, nR - 8));
            if (s.activePlayer !== i) score += AI_TEAM_W * (aiHoldValue(s, t) + 0.05 * getReadyRes(t));
        }
        // Allies des Mitspielers kämpfen für dasselbe Team: fast wie eigene (vorher 0,6 – ein Anhang wie +2/+2 ging immer an den
        // eigenen Ally, auch wenn der des Mitspielers mehr daraus macht); ein kleiner Vorzug für eigene bleibt als Gleichstandsbrecher
        const wa = aiOld(pid, 'teamhelp') ? AI_TEAM_W : AI_TEAM_ALLY;
        alliesOf(t).forEach(a => { if (!doomed.has(a.uid)) score += wa * allyVal(a, true); });
    }
    for (const f of AI_EVAL) score += f(s, pid);                                            // Spielpläne der Fraktionen (Abenteuermodus)
    if (vsBoss && s.raid.timing && !aiOld(pid, 'timing')) score += s.raid.timing;           // Zeitpunkt der Phasenwechsel (raidTiming)
    // Raid-eigene Lagebewertung (Magtheridon: offene Manticron Cubes vor der Blast Nova)
    if (s.raid && typeof raidDef === 'function' && raidDef(s) && raidDef(s).aiEval) score += raidDef(s).aiEval(s, pid);
    return score;
}
// Zeitpunkt eines Phasenwechsels (Onyxia) bzw. Boss-Kills (Molten Core) für die CPU-Raider: kein fester Bonus (Nutzer 30.12.2026), sondern
// nach der Lage im Augenblick des Wechsels – einmal festgehalten (s.raid.timing), danach verändert er keine Entscheidung mehr.
// Gezählt wird nur, was Warten zusätzlich kostet oder bringt: Ressourcen und verdeckte Minions werden durch Warten nie weniger.
// Onyxia: jede Stufe zieht eine Karte mehr (warten, solange ihr Feld stärker ist); Stufe 1 zerstört ab 10 Ressourcen einen Helden (vorher
// wechseln – die Kraft verfällt mit der Stufe); Stufe 3 zerstört ab 20 Ressourcen alle Helden (dann nicht mehr leichtfertig hinein).
// Molten Core: die Minions kommen beim Boss-Tod als Allies, egal wann – die Bewertung sah sie nur als Verlust durch den Kill, die Raider
// schoben ihn hinaus und es wurden mehr. Darum zählen sie schon vorher, umso mehr, je besser das Team mit ihnen fertig wird und je mehr
// Raider vor dem Boss noch am Zug sind (sie greifen erst im Boss-Zug an).
const AI_TIMING = { base: 4, attacker: 3, board: 0.5, mcMinion: 10 };
function raidTiming(s) {
    if (!s.raid || (s.raid.id !== 'onyxia' && s.raid.id !== 'mc')) return;
    const b = bossP(s), f = foePids(s, b.id), n = b.resources.length, lim = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
    const power = p => alliesOf(p).filter(a => !a.isTotem).reduce((x, a) => x + 2 + atkOf(s, a, {}) * 1.5 + Math.max(0, hpOf(s, a) - (a.damage || 0)), 0);
    const mine = f.reduce((x, i) => x + power(getPlayer(s, i)), 0), foe = power(b);
    // Angreifer des Zugspielers, die nach dem Wechsel noch zuschlagen können
    const act = f.includes(s.activePlayer) ? getPlayer(s, s.activePlayer) : null;
    const more = act ? alliesOf(act).filter(a => (!s.battle || a.uid !== s.battle.att) && canAttackNow(s, a, act) && atkOf(s, a, { attacking: true }) > 0).length : 0;
    let v = AI_TIMING.base + AI_TIMING.attacker * Math.min(more, 3);
    if (s.raid.id === 'onyxia') {
        v += lim((mine - foe) * AI_TIMING.board, -20, 12);
        if (s.raid.stage === 1 && !b.hero.flipped && n >= 7) v += Math.min(n - 6, 4) * 10;
        if (s.raid.stage === 2) v += n >= 19 ? -40 : n >= 10 ? Math.min(n - 9, 6) * 3 : 0;
    } else {
        const order = turnOrder(s), at = i => (order.indexOf(i) - order.indexOf(b.id) + order.length) % order.length;
        const left = act ? f.filter(i => at(i) > at(act.id)).length / Math.max(1, f.length - 1) : 0;
        v += n * AI_TIMING.mcMinion * lim(0.7 + 0.3 * left + (mine - foe - n * 10) / 120, 0.4, 1.3);
    }
    s.raid.timing = (s.raid.timing || 0) + v;
}
const AI_PROT_NEAR = 5;   // Puffer (Leben) über der sichtbaren Bedrohung durch den Boss, s. near
// Fokusziel des Raid-Bosses: der Raider, der am leichtesten und lohnendsten auszuschalten ist – wenig Leben (inkl. Rüstung nicht,
// die schützt nur einmal) abzüglich der Gefahr seiner Klasse (offen sichtbar am Helden): Priest (Heilung, Discard) und Mage
// (Counterspells, wenig Leben) zuerst, dann Heiler (Shaman, Druid, Paladin). Ein angeschlagener Raider bleibt so das Ziel
const AI_FOCUS_W = 1.6, AI_FOCUS_CLASS = { Priest: 4, Mage: 4, Shaman: 2, Druid: 2, Paladin: 1, Warlock: 1 };
function aiBossFocus(s, f) {
    let best = null, bv = Infinity;
    for (const i of f) {
        const p = getPlayer(s, i), hp = hpOf(s, p.hero) - p.hero.damage;
        const v = hp - (AI_FOCUS_CLASS[p.className] || 0);
        if (v < bv || (v === bv && i < best)) { bv = v; best = i; }
    }
    return best;
}
// Ausgeschalteter Raider (Raid-Boss): fester Wert, sonst fiele mit ihm der Zuschlag "fast besiegt" weg – ein Raider mit 1 Leben war dem Boss
// rund 160 Punkte lieber als ein toter, er ließ ihn stehen und griff andere an (Rückmeldung 30.12.2026). Darum: der Zuschlag bei 0 Leben
// bleibt erhalten, der Wechsel des Fokusziels wird ausgeglichen, dazu ein Bonus nach dem, was der Raider noch konnte (p.outInfo, engine.js
// eliminate: Handkarten, Allies, Waffen). Der Kill zählt immer
// deutlich mehr als der ganze Zuschlag bei 1 Leben (Nutzer), bei einem Raider ohne Karten und Allies aber am wenigsten – dann können
// ein sehr starker Ally oder mehrere Allies eines anderen das bessere Ziel sein.
// low: Zuschlag "fast besiegt" des Bosses (kleiner, das Gewicht liegt auf dem Ausschalten); base/pot: Bonus ohne bzw. mit vollen Möglichkeiten
const AI_KILL = { low: 0.2, base: 70, pot: 40 };
function aiKillValue(s, pid, p) {
    const o = p.outInfo || { hand: 3, allies: 1, weapons: 0, res: 5, hp: 28 }, res = Math.min(o.res, 8) * aw(pid, 'res');
    const pot = Math.min(1, 0.15 * o.hand + 0.2 * o.allies + 0.2 * o.weapons);
    return AI_FOCUS_W * 7 * 16 * awp(s, pid, 'low') * AI_KILL.low + (AI_FOCUS_W - 1) * (o.hp * awp(s, pid, 'hpOpp') + res)
        + AI_KILL.base + AI_KILL.pot * pot - AI_FOCUS_W * res * (1 - pot);   // Ressourcen ohne Karten und Allies sind kaum etwas wert
}
// Abzug für ein fast leeres Deck: (N − Karten)² · W, bei 0 Karten zusätzlich AI_DECK_EMPTY (der nächste Zug zieht ins Leere).
// Raid-Boss (leeres Deck verliert nicht / wird neu gemischt): 0
// own = das eigene Deck der CPU: viel steiler (AI_DECK_OWN, Index = Karten im Deck). Combo-Decks rechneten sich je gezogener Karte 20–80
// Punkte aus und zogen sich trotz des kleinen Abzugs leer (Thoros gegen Thoros, Nutzer 21.12.2026). 0 Karten = so gut wie verloren,
// nur ein Sieg im selben Zug ist mehr wert. Antwort-Angebote des Menschen (aiPlan.human): kleiner Abzug, er entscheidet selbst.
const AI_DECK_N = 6, AI_DECK_W = 0.8, AI_DECK_EMPTY = 25, AI_DECK_OWN = [5000, 300, 190, 120, 75, 45, 28, 16, 8, 3];
function aiDeckRisk(s, p, own) {
    own = own && !(p.aiPlan && p.aiPlan.human);
    const d = p.deck.length; if (d >= (own ? AI_DECK_OWN.length : AI_DECK_N) || p.out) return 0;
    if (NO_DECKOUT.some(f => f(s, p)) || NO_DECK_LOSS.some(f => f(s, p)) || DECK_REFILL.some(f => f(s, p))) return 0;
    if (own) return AI_DECK_OWN[d];
    return (AI_DECK_N - d) * (AI_DECK_N - d) * AI_DECK_W + (d ? 0 : AI_DECK_EMPTY);
}
// Mitspieler: Gewicht für Leben/Allies/Ressourcen, Ausscheiden, Handkarten (fast wie eigene – das Team nutzt sie), eigene Karten über dem Handlimit
const AI_TEAM_W = 0.6, AI_TEAM_OUT = 150, AI_TEAM_HAND = 0.9, AI_TEAM_OVER = 0.25, AI_TEAM_ALLY = 0.9;
// Allies, die sich nach dem (ersten) Angriff selbst bereit machen – meist gegen Bezahlung oder unter Bedingung: ATK zählt 1,5-fach
const AI_REATTACK = /When this ally (attacks|exhausts|enters combat) for the first time (each|on each of your) turns?\b[^<]*?\bready (him|her|it|this ally)\b|When this ally deals combat damage to an ally, ready (him|her|it|this ally)\b/i, AI_REATTACK_F = 1.5;
// Everlasting Cold (Set honor): "At the start of your turn, your hero deals 1 frost damage to attached character, or 2 if that
// character didn't attack on its controller's last turn." – im Zug des Betroffenen kostet "noch nicht angegriffen" einen
// Schaden mehr. So greift die KI mit dem verfluchten Charakter an, wenn der Angriff sonst nichts kostet; ob er schadet
// (starke Verteidiger, Gegner, die gegen Erschöpfte mehr Schaden machen), entscheidet die Suche über den Angriff selbst.
function aiColdTerm(s, pid, myHp, oppHp) {
    let v = 0;
    for (const p of allPl(s)) for (const o of p.ongoing || []) {
        if (o.id !== 10034 || !o.attachedTo) continue;
        const t = findCharacter(s, o.attachedTo); if (!t) continue;
        const tc = ctrlOf(s, t); if (s.activePlayer !== tc || t.lastAtk11 === s.turn) continue;
        let w;
        if (t.type === 'Hero') { const hp = tc === pid ? myHp : oppHp; w = Math.max(2, hp <= 8 ? 10 : hp <= 14 ? 3 : 1); }
        else { const rem = hpOf(s, t) - (t.damage || 0); w = rem === 2 ? 3.5 + atkOf(s, t, {}) * 2.2 + 1.5 : 1.6; }   // 2 statt 1 Schaden tötet
        v += tc === pid ? -w : w;
    }
    return v;
}

// Zusatzwert einer Karte im Spiel, die eine eigene Wirkung hat (Dauereffekt, Auslöser, Kraft): je Kostenpunkt (bis 6)
function aiFxWorth(c, perCost) {
    // Kartentext = eigene Wirkung (auch die direkt in engine.js umgesetzten, z. B. Chromatic Cloak)
    return ((CARDS[c.id] || {}).text || '').trim() ? Math.min(c.cost || 0, 6) * perCost : 0;
}
// Kartentext eines Allys (Nutzer 24.12.2026: Anduin 0/4 zählte weniger als ein 3/3 ohne Text): was er jede Runde bringt oder bei anderen
// auslöst, je Karten-ID einmal aus dem Text bestimmt. Nicht gezählt: Wirkungen beim Ausspielen (schon geschehen), reine Werte-Auren
// ("other … have +1 ATK": stecken in den Werten der anderen, hier nur ein kleiner Zuschlag für kommende Allies) und Nachteile.
const AI_FX_N = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5 }, AI_FX_CAP = 12;
const aiFxNum = (t, re, d = 1) => { const m = re.exec(t); return m ? AI_FX_N[String(m[1]).toLowerCase()] || +m[1] || d : 0; };
function aiEffectWorth(t) {
    let v = 0;
    if (/search your deck[^.]*put (it|them|that \w+) into play/i.test(t)) v += 9;
    else if (/search your deck/i.test(t)) v += 3.5;
    v += 3 * aiFxNum(t, /put (a|an|one|two|three|four|\d+) [^.]*tokens? into play/i);
    if (/(put|play) [^.]*from (your|any|a) graveyard[^.]*into play|play [^.]*from your (graveyard|hand)/i.test(t)) v += 5; else if (/from (your|any|a) graveyard into your hand/i.test(t)) v += 3;
    if (!/(opponent|its controller|that player|each player) draws?/i.test(t)) v += 3 * Math.min(3, aiFxNum(t, /\bdraw (a|one|two|three|four|\d+) (additional )?cards?/i));
    if (/deals? [^.]*damage to (target|each|all|any|up to|an opposing|that|attached|two|three|(your |an )?opponent)/i.test(t)) v += Math.min(8, 1.5 * Math.max(1, aiFxNum(t, /deals? (\d+)/i))) * (/damage to (each|all)/i.test(t) ? 1.6 : 1);
    if (/gain control of target/i.test(t)) v += 8; else if (/destroy (target|all|each|an opposing)/i.test(t)) v += 6;
    if (/interrupt target/i.test(t)) v += 5;
    if (/exhaust (up to \w+ )?target/i.test(t)) v += 2.5;
    if (/\bready (target|your hero|up to|another|a|an|all|one|two)\b/i.test(t)) v += 2.5;
    if (/heals? /i.test(t)) v += Math.min(4, 0.7 * Math.max(1, aiFxNum(t, /heals? (?:up to )?(\d+)/i)));
    if (/prevent (the next |all |up to )?/i.test(t)) v += 2;
    if (/(target|each) (opponent|player|opposing hero)[^.]*discards?/i.test(t)) v += 3;
    if (/\+\d+ (ATK|\[Health\]|\/)|\+\d+ \/ \+\d+/i.test(t)) v += Math.min(4, aiFxNum(t, /\+(\d+)/));
    return v || 1;
}
const AI_FX_BAD = /destroy this ally|(damage|deals) (?:(?!equal)[^.])*to (your hero|itself|this ally)\b|\byou (must |can't |lose |skip )|\bunless you\b|^discard |, discard |can't (attack|protect|ready)|each player|opponent (draws|gains|chooses)|remove this ally/i;
const AI_FX_ONCE = /enters play|enters? the (game|battlefield)|Battlecry|^As this|when you play this|Death ?Rattle|when this ally (is destroyed|leaves play|dies)|when you reveal|to play,/i;
const AI_FX_AURA = /^(while [^,]*, )?(all |other |your other |friendly |other friendly |opposing |each other )?[\w\[\]' -]*?\b(allies|ally|heroes|hero|weapons|\w+s)( and allies)?( in your party| you control)?( also)? (has|have|cost|costs)\b/i;
const AI_FX_TEXT = {};
function aiTextWorth(id) {
    if (AI_FX_TEXT[id] !== undefined) return AI_FX_TEXT[id];
    const d = CARDS[id] || {}; let v = 0;
    const text = (d.text || '').replace(/\((?!\d+\)|X\))[^)]*\)/g, ' ').replace(/"[^"]*"/g, 'POWER').replace(/<p>/g, '. ').replace(/([a-z]) (?=(When|At the|\[Activate\]|\(\d+\)|Other) )/g, '$1. ');
    let last = 0;
    for (const raw of text.split(/\.(?:\s+|$)/)) {
        const t = raw.trim(); if (!t) continue;
        if (/^(if|then|that|those|it|he|she|they)\b/i.test(t) && !/>>>/.test(t)) { v += last && !AI_FX_BAD.test(t) ? last * 0.3 * Math.min(6, aiEffectWorth(t)) : 0; continue; }
        last = 0;
        if (AI_FX_ONCE.test(t)) continue;
        const pw = t.split('>>>');
        if (pw.length > 1) {
            const own = /destroy (this|\w+)( ally)?\s*$|destroy this|remove this|put this ally|counters?\s*$/i.test(pw[0]), sac = /destroy (an|another|a)|sacrifice|discard|remove/i.test(pw[0]);
            const mana = aiFxNum(pw[0], /\((\d+)\)/, 0); last = own ? 0.3 : sac ? 0.6 : Math.max(0.35, 1 - mana * 0.15);
            v += last * aiEffectWorth(pw[1]); continue;
        }
        if (AI_FX_BAD.test(t)) continue;
        if (/^at the (start|end) of/i.test(t)) { last = 1; v += aiEffectWorth(t.replace(/^[^,]*,/, '')); continue; }
        if (/^(the first time|when|whenever|each time)\b/i.test(t)) { last = /this ally|\bwhen (he|she|it)\b/i.test(t.split(',')[0]) ? 0.4 : 0.6; v += last * aiEffectWorth(t.replace(/^[^,]*,/, '')); continue; }
        if (AI_FX_AURA.test(t)) v += 1;
    }
    return (AI_FX_TEXT[id] = Math.min(AI_FX_CAP, Math.round(v * 100) / 100));
}
// Eigene Werte einzelner Karten: AI_ALLY_FX (engine.js)
function aiAllyFx(s, c) {
    if (!c || (c.type !== 'Ally' && !c.isTotem)) return 0;
    const own = AI_ALLY_FX[c.id], v = own === undefined ? (c.isTotem ? 0 : aiTextWorth(c.id)) : typeof own === 'function' ? own(s, c) : own;
    return v && active(s, c) ? v : 0;
}
// Laufende Fähigkeiten nach Wirkung statt nach Kosten (je Karten-ID einmal aus dem Text nach "Ongoing:" bestimmt):
// - static: nur Werte/Schlüsselwörter ("Allies you control have +1 ATK", "… have Protector", "Your hero has +20 [Health]") – die
//   Wirkung steckt schon in ATK/Leben/Protector der Bewertung; die Fähigkeit selbst zählt nur noch wenig (sonst doppelt:
//   Battle Shout ohne eigene Allies war mehr wert als auf der Hand)
// - temp: "At end of turn, destroy this ability" – nach diesem Zug weg; upkeep: "At the start of your turn, destroy this ability
//   unless you …" – kostet jeden Zug etwas
// - sonst (Auslöser, Kräfte, Verhindern, "can't", Verbilligen …): Wirkung für die Bewertung unsichtbar – Wert nach Kosten wie bisher
const ADV_HERO_F = 0.3;
const AI_FX_W = 0.8;                                                                     // Gewicht des Kartentexts eines Allys
const AI_ONG_KIND = {};
const AI_ONG_TEMP = /\bat (the )?end of (the |each )?turn, destroy this ability\.?|\bat the start of (the|your) next turn, destroy this ability\.?/gi;
const AI_ONG_UPKEEP = /\bat the start of your turn, destroy this ability unless [^.]*\.?/gi;
const AI_ONG_STATIC = /^(your hero|(all |other )?(friendly )?(allies|heroes and allies|armor|weapons|melee weapons|pets|ally tokens)( you control)?|opposing (allies|heroes and allies)|attached (ally|character|hero|weapon))\s+(has|have)\s+([+-]\d+ (ATK|\[Health\]|\[DEF\])|[+-]\d+ \/ [+-]\d+|Protector|Elusive|Stealth|Untargetable|Long-Range|Ferocity)$/i;
function aiOngKind(id) {
    if (AI_ONG_KIND[id]) return AI_ONG_KIND[id];
    const text = ((CARDS[id] || {}).text || '').replace(/<p>/g, ' ').replace(/\([^)]*\)/g, ' ');
    const i = text.search(/Ongoing:/i); let o = i < 0 ? '' : text.slice(i + 8);
    const temp = AI_ONG_TEMP.test(o), upkeep = AI_ONG_UPKEEP.test(o); AI_ONG_TEMP.lastIndex = AI_ONG_UPKEEP.lastIndex = 0;
    const hp = /\byour hero has \+(\d+) \[Health\]/i.exec(o);
    o = o.replace(AI_ONG_TEMP, ' ').replace(AI_ONG_UPKEEP, ' ');
    const parts = o.split('.').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const stat = parts.length > 0 && parts.every(x => AI_ONG_STATIC.test(x));
    return (AI_ONG_KIND[id] = { stat, temp, upkeep, heroHp: hp && (temp || upkeep) ? +hp[1] : 0 });
}
function aiOngoingVal(o) {
    const k = aiOngKind(o.id);
    let v = k.stat ? 0.8 : 2.5 + (o.cost || 0) * 0.6 + aiFxWorth(o, 0.3);
    if (k.temp) v *= 0.3; else if (k.upkeep) v *= 0.7;
    return v;
}
// Leben des Helden aus eigenen Fähigkeiten, die sich bald selbst zerstören (siehe aiOngKind) – nicht dauerhaft
function aiFragileHp(p) { let n = 0; for (const o of p.ongoing || []) if (!o.fd) n += aiOngKind(o.id).heroHp; return n; }
// Endwerte: Sieg +2 Mio., Niederlage −1 Mio. – liegen über bzw. unter jeder anderen Bewertung
const AI_WIN = 2e6, AI_LOSS = -1e6;
// Karten, deren Zerstörung schon fest eingeplant ist (verzögerte Effekte in s.pe) – je Eintrag: s → Liste von uids
const AI_DOOM = [
    s => (s.pe || []).filter(m => m.k === 'sacrifice10' && !m.done).map(m => m.uid),   // A Final Sacrifice: "At the start of the next turn, destroy it."
    // Weldon/Alexi Barov: "At the end of the next turn, destroy them." – im Zug, an dessen Ende sie sterben, zählen sie nicht mehr
    // (vorher verschwendete die CPU z. B. Lionars Flip auf einen Bauern und griff in sterbende Beschützer an)
    s => [].concat(...(s.pe || []).filter(m => m.k === 'peasants9' && !m.done && m.at <= s.turn).map(m => m.uids || [])),
    // Token mit "At end of turn, destroy this ally." (Peasant 9004, Skeleton 9401, Spirit of Northrend 3654)
    s => [...alliesOf(s.p1), ...alliesOf(s.p2)].filter(a => AI_EOT_TOKENS.has(a.id)).map(a => a.uid),
    // X-51 Nether-Rocket: "At end of turn, destroy it."
    s => (s.delayed || []).filter(d => d.k === '5216:boom' && d.a).map(d => d.a.uid),
    // Im eigenen Zug des Controllers (Nutzer 10.12.2026): Naolin Sunsurge ohne gespielte Fähigkeit und unverletzter Brok Bloodcaller
    // sterben am Zugende – zählen nicht mehr, so spielt die CPU vorher eine Fähigkeit bzw. greift mit Brok einen Ally an
    s => [...alliesOf(s.p1), ...alliesOf(s.p2)].filter(a => aiLostAtEOT(s, a)).map(a => a.uid),
];
function aiLostAtEOT(s, a) {
    if (a.id !== 1225 && a.id !== 6148 && a.id !== 1227) return false;
    const pid = ctrlOf(s, a); if (!pid || s.activePlayer !== pid) return false;
    if (a.id === 6148) return !(a.damage > 0);
    if (a.id === 1227) return !tms(s, a, 'dealtDmg').length;                                // Outrider Zarg ohne Schaden in diesem Zug (Nutzer 12.12.2026): greift lieber an, als am Zugende umsonst zu sterben
    return !pes(s, pid, 'playedCard').some(m => m.type === 'Ability');
}

// ---------------------------------------------------------------- Karten mit Bedingung (Nutzer 10.12.2026)
// Die CPU spielt sie nur, wenn sie die Bedingung erfüllen kann – sonst wären sie verschenkt. Menschen spielen frei.
// Angriffskraft im nächsten eigenen Zug gegen das restliche Leben des Gegners; jeder gegnerische Protector fängt einen der stärksten Angreifer ab
function aiLethalNext(s, pid, extraAtk) {
    const p = getPlayer(s, pid), o = getOpponent(s, pid), left = hpOf(s, o.hero) - (o.hero.damage || 0);
    const atk = extraAtk ? [extraAtk] : [];
    for (const x of [p.hero].concat(alliesOf(p))) if (x && !x.isTotem && !x.cantAttack && !hasTM(s, x, 'cantAttack')) atk.push(Math.max(0, atkOf(s, x)));
    atk.sort((a, b) => b - a);
    const prot = alliesOf(o).filter(a => !a.isTotem && hasProtector(s, a)).length;
    return atk.slice(prot).reduce((n, v) => n + v, 0) >= left;
}
// Bedrohung für den eigenen Helden: ATK aller gegnerischen Charaktere, die angreifen können
function aiThreatOn(s, pid) {
    const o = getOpponent(s, pid); let n = 0;
    for (const x of [o.hero].concat(alliesOf(o))) if (x && !x.isTotem && !x.cantAttack && !hasTM(s, x, 'cantAttack')) n += Math.max(0, atkOf(s, x, { attacking: true }));
    if (s.battle && s.battle.def === getPlayer(s, pid).hero.uid) { const a = findCharacter(s, s.battle.att); if (a && ctrlOf(s, a) !== o.id) n += Math.max(0, atkOf(s, a, { attacking: true })); }
    return n;
}
// Heilung, die ein Charakter bis zum Beginn des nächsten eigenen Zuges (also im Zug seines Controllers) bekommen kann:
// Mend aller Charaktere seines Controllers, "At the start of … turn … heal(s) N" auf dessen Karten im Spiel und auf Anhängen am Ziel
function aiExpectedHeal(s, t) {
    const pid = ctrlOf(s, t); if (!pid) return 0;
    const p = getPlayer(s, pid), txt = c => (c && (c.text || (CARDS[c.id] || {}).text)) || '';
    let h = 0;
    for (const c of [p.hero].concat(alliesOf(p))) if (c) h += (typeof mendList === 'function' ? mendList(s, c) : []).reduce((n, v) => n + v, 0);
    const attached = allPl(s).flatMap(x => x.ongoing.filter(o => o.attachedTo === t.uid));
    const srcs = [...alliesOf(p), ...p.ongoing, ...p.hero.weapons, ...p.hero.armors, p.hero, ...attached.filter(o => !p.ongoing.includes(o))];
    const re = /At the start of (?:each|your) turn,[^.]*?heals? (\d+|all) damage/i;
    for (const c of srcs) { const m = re.exec(txt(c)); if (m) h += m[1] === 'all' ? 99 : +m[1]; }
    return h;
}
// Heilung für den eigenen Helden bis zum Abwerfen von Last Stand: Instant-Heilungen auf der Hand (Ressourcen sind zu Beginn des
// eigenen Zuges wieder bereit, CR 501.1a; Antwort auf den Auslöser möglich) und Heilungen zu Beginn des Zuges (Mend u. a.)
function aiLastStandHeal(s, pid, hand) {
    const p = getPlayer(s, pid), txt = c => c.text || (CARDS[c.id] || {}).text || '';
    let budget = p.resources.length, h = aiExpectedHeal(s, p.hero);
    const heals = hand.filter(c => /^Instant/.test(c.typeLine || (CARDS[c.id] || {}).typeLine || '') && /heals? (\d+) damage/i.test(txt(c)) && !/heals? \d+ damage from target ally\b/i.test(txt(c)))
        .map(c => ({ n: +/heals? (\d+) damage/i.exec(txt(c))[1], cost: c.cost || 0 })).sort((a, b) => b.n - a.n);
    for (const x of heals) if (x.cost <= budget) { budget -= x.cost; h += x.n; }
    return h;
}
// Karten, die bis zum eigenen Zugbeginn (Abwerfen im Bereitmachschritt, vor dem Ziehen, CR 501.1a) noch auf die Hand kommen
// (Nutzer 10.12.2026): Quests, die sich nur gegen Bezahlen abschließen lassen und Karten ziehen, und Instant-Karten auf der
// Hand, die Karten ziehen (zählen netto: die Karte selbst geht von der Hand).
const AI_DRAW_N = { a: 1, one: 1, two: 2, three: 3, four: 4 };
function aiDrawsBeforeUpkeep(s, pid, hand, budget) {
    const p = getPlayer(s, pid), txt = c => c.text || (CARDS[c.id] || {}).text || '';
    // nur unbedingtes Ziehen (Satz beginnt nicht mit When/If/At …), abzüglich "then discard N" im selben Satz; "Discard your hand" zählt nicht
    const num = w => AI_DRAW_N[w.toLowerCase()] || +w || 0;
    const drawN = t => { let n = 0;
        for (const sen of t.split(/(?<=\.)\s+|<p>|Choose one(?: or more)?:|; or /i)) {
            const m = /\bdraw (a|one|two|three|four|\d+) cards?\b/i.exec(sen);
            if (!m || /^\s*(When|Whenever|If|At |While|As long)/i.test(sen) || /(opponent|each player|target player|its controller) draws/i.test(sen) || /discard your hand/i.test(sen)
                || /\b(for each|unless|if)\b/i.test(sen.slice(m.index))) continue;                  // abhängige Anzahl/Bedingung: nicht sicher
            const d = /then[^.]*?discard (a|one|two|three|four|\d+) cards?/i.exec(sen);
            n = Math.max(n, num(m[1]) - (d ? num(d[1]) : 0));
        }
        return n; };
    // when: '' = jederzeit, 'opp' = nur im Zug des Gegners, 'own' = nur im eigenen Zug
    const opts = [];
    for (const r of p.resources) {
        if (!r.faceUp || !isQuestish(r.card)) continue;
        // nur reines Bezahlen ohne weitere Bedingung
        const t = txt(r.card), i = t.search(/Pay \(\d+\) to complete this quest/i), pre = i < 0 ? null : t.slice(0, i).trim();
        if (pre === null || !/^(On (an opponent's|your) turn:)?$/i.test(pre)) continue;
        const n = drawN((t.split(/Reward:/i)[1]) || ''); if (n > 0) opts.push({ n, cost: questCostOf(s, p, r.card), when: /opponent/i.test(pre) ? 'opp' : /your/i.test(pre) ? 'own' : '' });
    }
    for (const c of hand) if (/^Instant/.test(c.typeLine || (CARDS[c.id] || {}).typeLine || '')) { const n = drawN(txt(c)) - 1; if (n > 0) opts.push({ n, cost: c.cost || 0, when: '' }); }
    opts.sort((a, b) => b.n / Math.max(1, b.cost) - a.n / Math.max(1, a.cost));
    // Zwei Fenster (CR 501.1a: im Bereitmachschritt werden erst alle Ressourcen bereit, dann löst der Effekt aus – Antwort mit
    // Quests (CR 702.2) und Instants vor dem Abwerfen möglich): zuerst der eigene Zugbeginn mit allen Ressourcen, dann der
    // Zug des Gegners mit dem, was jetzt noch bereit ist
    let k = 0; const used = new Set();
    let own = p.resources.length;
    for (const o of opts) if (o.when !== 'opp' && o.cost <= own) { own -= o.cost; k += o.n; used.add(o); }
    for (const o of opts) if (!used.has(o) && o.when !== 'own' && o.cost <= budget) { budget -= o.cost; k += o.n; }
    return k;
}
const aiHandAfter = (s, pid, c) => getPlayer(s, pid).hand.filter(h => h.uid !== c.uid);
const aiResAfter = (s, pid, c) => getReadyRes(getPlayer(s, pid)) - (c.cost || 0);
const aiDemonChar = (s, x) => !!x && (typeof isDemon8 === 'function' ? isDemon8(s, x) : hasType(x, 'Demon'));
const AI_COND_SKIP = {
    // Scraps: "At the start of your turn, destroy this ally unless you remove an ally in a graveyard from the game."
    4039: (s, pid) => !allPl(s).some(p => p.graveyard.some(x => isAllyCard(x))),
    // Infernal: Abwerfen geschieht im Bereitmachschritt, vor dem Ziehen (CR 501.1a/501.2a) – nach dem Ausspielen muss noch eine Karte auf der Hand sein
    127: (s, pid, c) => { const h = aiHandAfter(s, pid, c); return h.length + (h.length < 1 ? aiDrawsBeforeUpkeep(s, pid, h, aiResAfter(s, pid, c)) : 0) < 1; },
    // Naolin Sunsurge: stirbt am Zugende ohne gespielte Fähigkeit – nur, wenn noch eine Fähigkeit bezahlbar ist (oder schon eine gespielt wurde)
    1225: (s, pid, c) => !pes(s, pid, 'playedCard').some(m => m.type === 'Ability') && !aiHandAfter(s, pid, c).some(h => h.type === 'Ability' && (h.cost || 0) <= aiResAfter(s, pid, c)),
    // Brok Bloodcaller (Ferocity): ohne angreifbaren Ally stirbt er unverletzt – außer sein Angriff ist tödlich
    6148: (s, pid, c) => !alliesOf(getOpponent(s, pid)).some(a => !a.isTotem && atkOf(s, a) > 0) && !aiLethalNext(s, pid, c.atk || 0),
    // Divine Hymn: am Ende des eigenen Zuges zerstört, wenn kein eigener Ally
    14075: (s, pid) => !alliesOf(getPlayer(s, pid)).some(a => ctrlOf(s, a) === pid),
    // Fel Fury: mit Dämon (in der Gruppe oder noch in diesem Zug bezahlbar) normal; ohne nur, wenn sich der 1 Schaden lohnt
    13076: (s, pid, c) => {
        const p = getPlayer(s, pid), o = getOpponent(s, pid);
        if (aiDemonChar(s, p.hero) || alliesOf(p).some(a => aiDemonChar(s, a))) return false;
        if (aiHandAfter(s, pid, c).some(h => h.type === 'Ally' && hasType(h, 'Demon') && (h.cost || 0) <= aiResAfter(s, pid, c))) return false;
        const hit = q => alliesOf(q).filter(a => !a.isTotem && !aiDemonChar(s, a)), dies = q => hit(q).filter(a => hpOf(s, a) - (a.damage || 0) <= 1).length;
        return !(dies(o) > dies(p) || hit(o).length >= hit(p).length + 2);
    },
    // Last Stand: nur, wenn der eigene Held sonst stirbt – und nur, wenn sie zu Beginn ihres Zuges (vor dem Ziehen, CR 501.1a)
    // zwei Karten abwerfen kann oder bis dahin genug heilen kann, um unter das normale Leben zu kommen
    143: (s, pid, c) => {
        const p = getPlayer(s, pid), h = p.hero, threat = aiThreatOn(s, pid), hp = hpOf(s, h);
        if (threat < hp - (h.damage || 0)) return true;
        const rest = aiHandAfter(s, pid, c);
        if (rest.length + aiDrawsBeforeUpkeep(s, pid, rest, aiResAfter(s, pid, c)) >= 2) return false;
        return (h.damage || 0) + threat - aiLastStandHeal(s, pid, rest) >= hp;
    },
    // Bleed: nur an ein Ziel, das zu Beginn des nächsten eigenen Zuges noch verletzt ist (Heilung bis dahin abgezogen)
    10075: (s, pid, c, o) => { const t = o && o.targets && o.targets[0] && findCharacter(s, o.targets[0][0]); return !t || ctrlOf(s, t) === pid || (t.damage || 0) - aiExpectedHeal(s, t) <= 0; },
};
for (const id in AI_COND_SKIP) {
    const f = FX[id] = FX[id] || {}, own = f.aiSkip, g = AI_COND_SKIP[id];
    f.aiSkip = (s, pid, c, o) => (own && own(s, pid, c, o)) || (!isHuman(s, pid) && g(s, pid, c, o || {}));
}
const AI_EOT_TOKENS = new Set([9004, 9401, 3654]);
function aiDoomed(s) { const out = new Set(); for (const f of AI_DOOM) for (const u of f(s)) out.add(u); return out; }
// Leben linear (je Punkt); bei wenig Leben kommen oben die starken Zuschläge dazu
const AI_HP_W = { me: 1.0, opp: 1.6 };
// Gewichte der Bewertung, je Spieler überschreibbar (AI_W[pid] = { hpOpp: 1.2, … }) – zum Nachjustieren per Selbstspiel
// (bin/aicompare.js --w): eine Variante spielt gegen die Standard-CPU, ausgewertet Partie für Partie gegen den Nulllauf
const AI_W_DEF = { hpMe: AI_HP_W.me, hpOpp: AI_HP_W.opp, atkMine: 2.2, atkOpp: 2.6, hpAllyMine: 1.5, hpAllyOpp: 1.6, lethal: 50, oppCard: 11, oppCardRaid: 2.5, res: 7, card: 2.6, low: 1,
    readyHero: 0.3, readyWeapon: 0.3, strikeBack: 0.6, strikeBackCap: 2, allyMine: 1, allyOpp: 1 };   // bereiter Held/Waffe, Zurückschlagen je ATK (höchstens Cap je Waffe)
const AI_W = { 1: null, 2: null };
const aw = (pid, k) => (AI_W[pid] && AI_W[pid][k] !== undefined ? AI_W[pid][k] : AI_W_DEF[k]);
// Gewicht mit dem Deck-Plan des Spielers (p.aiPlan, aiDeckPlan): ein Aggro-Deck wertet gegnerisches Leben höher, eigenes
// Leben und Handkarten niedriger, ein Control-Deck umgekehrt
// … und mit dem Spielstil der CPU (pl.persona, AI_PERSONAS) – nur für die CPU, der Mensch hat keinen (aiHumanNoPersona)
const awp = (s, pid, k) => { let w = aw(pid, k); const pl = getPlayer(s, pid).aiPlan; if (!pl) return w;
    if (pl.w && pl.w[k] && !aiOld(pid, 'plan')) w *= pl.w[k];
    const ps = pl.persona && AI_PERSONAS[pl.persona]; if (ps && ps.w[k] && !aiOld(pid, 'persona')) w *= ps.w[k];
    return w; };

// ---------------------------------------------------------------- Deck-Plan (Win-Condition)
// Liest beim Spielstart die Deckliste: Kostenkurve, teuerste Karten, schnelle Bedrohungen (billige Allies/Waffen, Stealth,
// Ferocity …), Direktschaden auf Helden, Entfernung, Kartenziehen, Heilung. Daraus aggro (0–1) und control (0–1) und die
// Faktoren für die Bewertung. Mehrfach-Deckbau ist egal: es zählt der Anteil im Deck.
const AI_PLAN_BURN = /damage to (target|each|an?) (opposing |enemy )?hero\b|damage to target (opposing )?hero or ally|damage to (your opponent|each opponent|the opposing hero|opposing heroes)|damage to target opposing hero/i;
const AI_PLAN_FAST = /\bFerocity\b|\bStealth\b|\bAmbush\b|\bHaste\b|\bAssault\b|can attack (the turn|this turn)|\+\d+ ATK\b/i;
const AI_PLAN_REMOVAL = /destroy (target|all|each) (opposing |non-?[a-z]+ )?(ally|allies|character)|damage to (target|each) (opposing )?ally|damage to (each|all) (opposing )?(allies|characters)|return target (opposing )?ally/i;
const AI_PLAN_DRAW = /\bdraw (a|two|three|four|\d+|X) cards?\b|\bdraws? a card\b/i;
const AI_PLAN_HEAL = /\bheal\b|\bheals\b|\bprevent\b/i;
const clamp01 = x => Math.max(0, Math.min(1, x));
function aiDeckPlan(heroId, cards, pid) {
    const list = (cards || []).map(id => CARDS[id]).filter(c => c && !isQuestish(c) && c.type !== 'Location');
    const n = list.length; if (n < 10) return null;
    let sum = 0, cheap = 0, burn = 0, fast = 0, rem = 0, draw = 0, heal = 0, big = 0, allies = 0;
    const costs = [];
    for (const c of list) {
        const cost = c.xCost ? 4 : (c.cost || 0), t = c.text || ''; sum += cost; costs.push(cost);
        const threat = (c.type === 'Ally' && (c.atk || 0) > 0) || c.type === 'Weapon';
        if (c.type === 'Ally') allies++;
        if (threat && cost <= 3) cheap++;
        if (AI_PLAN_BURN.test(t)) burn++;
        if (AI_PLAN_FAST.test(t)) fast++;
        if (AI_PLAN_REMOVAL.test(t)) rem++;
        if (AI_PLAN_DRAW.test(t)) draw++;
        if (AI_PLAN_HEAL.test(t)) heal++;
        if (cost >= 6) big++;
    }
    const avg = sum / n, f = x => x / n;   // Anteile im Deck
    costs.sort((a, b) => b - a);
    const top = costs[Math.min(costs.length - 1, Math.max(0, Math.round(n * 0.08) - 1))];   // teuerste Karten (oberste ~8 %)
    const aggro = clamp01(0.4 * clamp01((3.3 - avg) / 1.1) + 0.25 * clamp01(f(cheap) / 0.45) + 0.15 * clamp01(f(burn) / 0.15)
        + 0.2 * clamp01(f(fast) / 0.2) - 0.25 * clamp01(f(big) / 0.12));
    const control = clamp01(0.35 * clamp01((avg - 2.9) / 1.0) + 0.25 * clamp01(f(rem) / 0.15) + 0.15 * clamp01(f(draw) / 0.1)
        + 0.1 * clamp01(f(heal) / 0.1) + 0.15 * clamp01(f(big) / 0.12) - 0.2 * clamp01(f(cheap) / 0.45));
    const t = aggro - control, style = t >= 0.25 ? 'aggro' : t <= -0.25 ? 'control' : 'midrange';
    // Nur Aggro-Decks bekommen andere Gewichte: Selbstspiel mit Turnier-Decks (11/2026, je 800 Partienpaare gegen den Nulllauf)
    // – Control-/Midrange-Anpassungen (eigenes Leben, Handkarten höher) kosteten 2–5 Prozentpunkte, Aggro mild ±0
    const A = style === 'aggro' ? t : 0;
    const w = { hpOpp: 1 + AI_PLAN_K.hpOpp * A, hpMe: 1 - AI_PLAN_K.hpMe * A, card: 1 - AI_PLAN_K.card * A,
        oppCard: 1 - 0.2 * A, atkMine: 1 + 0.15 * A, low: 1 + AI_PLAN_K.low * A };
    for (const k in w) w[k] = Math.round(w[k] * 100) / 100;
    return { style, persona: aiPickPersona(pid, style), aggro: Math.round(aggro * 100) / 100, control: Math.round(control * 100) / 100, avg: Math.round(avg * 100) / 100, top, w,
        combo: aiComboProfile(heroId, cards),   // Combo-CPU: Rollen der Karten (aiComboProfile), null bei normalen Decks
        deckKey: heroId + '|' + (cards || []).filter(id => CARDS[id]).slice().sort((a, b) => a - b).join(',') };   // Combo-Labor (aiComboLabApply)
}
// Stärke der Anpassung je Aggro-Anteil (per Selbstspiel justiert, bin/aicompare.js --plan)
const AI_PLAN_K = { hpOpp: 0.3, hpMe: 0.15, card: 0.15, low: 0.4 };
// ---------------------------------------------------------------- Spielstile der CPU (Abwechslung)
// Je Partie wählt die CPU im Hintergrund einen Spielstil, der zu ihrem Deck-Plan passt (styles). Er verschiebt die Gewichte
// der Bewertung leicht (Faktoren je Gewicht). Aufgenommen ist nur, was im Selbstspiel gegen die Standard-CPU nicht schlechter
// abschnitt; "balanced" = Standard. Messung 11/2026 (Turnier-Decks, je 800 Partienpaare gegen den Nulllauf, Δ Prozentpunkte
// aggro/control/midrange): reckless −3,2/+0,7/−1,2, guardian −1,2/0/−3,6, trader −1,1/+0,7/−2,4, hoarder −3,0/+2,0/−2,4, swarm −0,9/−0,7/+1,2.
// Aggro-Decks spielen deshalb nur ausgewogen (sie spielen über den Deck-Plan ohnehin anders).
const AI_PERSONAS = {
    balanced: { styles: ['aggro', 'midrange', 'control'], w: {} },
    reckless: { styles: ['control'], w: { hpOpp: 1.2, hpMe: 0.85, low: 1.3 } },                 // Draufgänger: auf den Helden
    guardian: { styles: ['control'], w: { hpMe: 1.2, atkOpp: 1.1, low: 0.9 } },                  // Vorsichtig: eigenes Leben schützen
    trader:   { styles: ['control'], w: { atkOpp: 1.15, hpAllyOpp: 1.15, atkMine: 1.05 } },     // Brett-Kontrolle: Allies tauschen
    hoarder:  { styles: ['control'], w: { card: 1.2, oppCard: 1.2 } },                           // Kartenvorteil
    swarm:    { styles: ['midrange'], w: { atkMine: 1.15, hpAllyMine: 1.15 } },                   // Brett aufbauen
};
// Erzwungener Spielstil je Spieler (Messung, bin/aicompare.js --persona NAME; Debug-Menü „Tests“ → CPU-Stil P1/P2): null = zufällig.
// Gilt unabhängig vom Deck-Plan (auch Aggro-Decks, die sonst nur ausgewogen spielen). Spieler 3 … 6 (Raid/Dungeon-Raider) folgen P1,
// der Boss P2 (spielt der Mensch den Boss, gilt für Raider 2 ebenfalls P1, siehe newRaidState).
const AI_PERSONA_FORCE = { 1: null, 2: null };
const AI_PERSONA_KEY = 'wow_tcg_ai_persona';
// Gemerkte Wahl aus dem Debug-Menü (nur im Browser-Hauptfenster; Worker und Node bekommen sie mitgegeben bzw. haben keine)
(function aiPersonaForceLoad() {
    try {
        if (typeof localStorage === 'undefined' || typeof document === 'undefined') return;
        const v = JSON.parse(localStorage.getItem(AI_PERSONA_KEY) || '{}') || {};
        for (const pid of [1, 2]) AI_PERSONA_FORCE[pid] = AI_PERSONAS[v[pid]] ? v[pid] : null;
    } catch (e) {}
})();
function aiPersonaForceSet(pid, name) {
    AI_PERSONA_FORCE[pid] = AI_PERSONAS[name] ? name : null;
    try { localStorage.setItem(AI_PERSONA_KEY, JSON.stringify({ 1: AI_PERSONA_FORCE[1], 2: AI_PERSONA_FORCE[2] })); } catch (e) {}
}
// Aktuelle Wahl als Kopie ({ 1, 2 }) oder null, wenn kein Stil erzwungen ist (Simulation: an die Worker, Hinweis im Ergebnis)
function aiPersonaForced() { return AI_PERSONA_FORCE[1] || AI_PERSONA_FORCE[2] ? { 1: AI_PERSONA_FORCE[1], 2: AI_PERSONA_FORCE[2] } : null; }
function aiPickPersona(pid, style) {
    const r = Math.random();                       // immer genau eine Zufallszahl – erzwungene Stile verschieben den Zufall nicht
    const f = AI_PERSONA_FORCE[pid > 2 ? 1 : pid];
    if (f) return f;
    const l = Object.keys(AI_PERSONAS).filter(k => AI_PERSONAS[k].styles.includes(style || 'midrange'));
    return l[Math.floor(r * l.length)] || 'balanced';
}
// Der Mensch hat keinen Spielstil: seine Antwort-Angebote (respondOptions) rechnet dieselbe Bewertung
function aiHumanNoPersona(s) { for (const pid of s.humans || []) { const pl = getPlayer(s, pid).aiPlan; if (pl && pl.persona) pl.persona = null; if (pl) { pl.combo = null; pl.noCombo = true; pl.human = true; } } }

const AI_FLIP_VALUE = 4;
const heroFlipLeft = h => !h.flipped && !!(FX[h.id] && (FX[h.id].powers || []).some(pw => pw.flip));
// Flip, der einen gegnerischen Ally stiehlt (FX-Kraft mit aiSteal) – Wert etwa der Tausch eines mittleren Allys (weg bei mir, dazu beim Gegner)
const AI_STEAL_THREAT = 18;
const heroFlipSteal = h => !!(FX[h.id] && (FX[h.id].powers || []).some(pw => pw.flip && pw.aiSteal));
// Mana für den Zug des Gegners zurückhalten: Instants, die gerade dann wirken (unterbrechen, Schaden verhindern,
// Kampftricks, Angreifer entfernen), lohnen sich nur mit bereitem Mana. Bewertet wird das wertvollste bezahlbare –
// im Gegnerzug spielt man meist eins. Andere Instants (Karten ziehen …) spielt die KI ohnehin mit übrigem Mana am
// gegnerischen Zugende (respondOptions). Nur im eigenen Zug: dort entscheidet sich, ob Mana übrig bleibt.
// Auch Karten für den Beginn des Gegnerzugs (Pin: "can't play allies this turn", Brain Freeze, Burgle: "You control them")
const AI_REACTIVE = /\bInterrupt\b|\bprevent\b|remove (all )?attackers|\battacking\b|\bdefending\b|in combat|would be dealt|can't attack|\bexhaust target\b|can't (play|draw)\b|you control them\b/i;
const AI_REACTIVE_OLD = /\bInterrupt\b|\bprevent\b|remove (all )?attackers|\battacking\b|\bdefending\b|in combat|would be dealt|can't attack|\bexhaust target\b/i;   // vor den Antwort-Zeitpunkten (Vergleich)
function aiHoldValue(s, p) {
    const ready = getReadyRes(p); if (!ready) return 0;
    let best = 0;
    for (const c of p.hand) {
        const hf = FX[c.id] && FX[c.id].aiHold; if (hf) { best = Math.max(best, hf(s, p, c, ready)); continue; }   // eigene Regel der Karte (Defias-Schleichklinge)
        // Sofort-Verbündete zählen wie Sofort-Fähigkeiten: sie wirken im Gegnerzug (erschöpfen, abfangen, Schaden) und bringen einen Körper mit
        const instAlly = c.type === 'Ally' && c.instant && !aiOld(p.id, 'instally');
        if (isQuestish(c) || c.type === 'Location' || !c.instant || !(instAlly || (aiOld(p.id, 'reactive') ? AI_REACTIVE_OLD : AI_REACTIVE).test(c.text || ''))) continue;
        const cost = getPlayCost(s, p, c); if (cost > ready) continue;
        best = Math.max(best, aiOld(p.id, 'holddef') ? 3 + cost * 1.2 : 1.5 + cost * 0.8);
    }
    return best;
}

// Erwarteter Wert einer noch zu ziehenden Karte (Invocation): Durchschnitt der Handkartenwerte der obersten Deckkarten – die Ziehreihenfolge
// ist für die KI verdeckt, als Stichprobe gelten die obersten acht. Etwas abgeschlagen (0,8), damit das echte Ziehen danach mehr wert ist.
function aiResDrawValue(s, p) {
    const ids = p.deck.slice(-8); if (!ids.length) return 0;
    return 0.8 * ids.reduce((x, id) => x + handCardValue(s, p, makeCardInst(id, false, p.id)), 0) / ids.length;
}

// ---------------------------------------------------------------- Handkarten und Ressourcen
// Wert einer eigenen Handkarte: bald spielbar und teurer (meist stärker) = mehr wert; unspielbar = fast nichts
function handCardValue(s, p, c) {
    if (!c) return 0;
    if (isQuestish(c)) return 2.5;
    if (c.type === 'Location') return locsOf(p).length ? 1.2 : 2.6;              // Location (Set drums): eine offene lohnt, weitere kaum
    const R = p.resources.length, cpf = aiComboOf(s, p.id), cost = cpf ? aiComboEffCost(cpf, c) : c.xCost ? 4 : (c.cost || 0);   // Combo: Kalecgos zählt wie nach einem Combo-Zug
    let v = awp(s, p.id, 'card') + Math.min(cost, 8) * 0.18;
    // Noch nicht spielbar: je Zug Wartezeit 15 % weniger (ab dem nächsten Zug mit einer Ressource mehr). Vorher zog die KI erst
    // ab "Ressourcen + 3" ab – ein 8er bei 5 Ressourcen war mehr wert als ein sofort spielbarer 3er (4,0 gegen 3,1)
    if (aiOld(p.id, 'handdelay')) { if (cost > R + 3) v -= Math.min(1.6, (cost - R - 3) * 0.4); }
    else { const delay = Math.max(0, cost - R - 1); if (delay) v *= Math.pow(0.85, delay); }
    if (R >= 5 && cost <= 2) v -= 0.6;                                   // im Lategame wenig Wirkung
    // Haltewert: lohnt sich erst als Antwort (Angriff, Schaden). Kleiner als früher: zusammen mit dem Mana-Zurückhalten
    // (aiHoldValue) war ein Desperate Block (Kosten 2) auf der Hand 11,9 wert – fast so viel wie ein 3/3 im Spiel (15,2)
    if (aiDefensive(c)) return Math.max(0.8, v) + (aiOld(p.id, 'holddef') ? AI_HOLD_DEF + cost * 0.8 : AI_HOLD_DEF_NEW + cost * 0.5);
    return Math.max(0.8, v);
}
// Defensive Reaktionskarten: wirken gegen Angriffe/Schaden (Power Word: Shield, Vanish, Divine Shield …) – ausspielen nur,
// wenn es jetzt mehr bringt als der Haltewert (z. B. einen Ally vor tödlichem Schaden retten, Angreifer entfernen)
const AI_HOLD_DEF = 2.5, AI_HOLD_DEF_NEW = 1.2;
const AI_DEFENSIVE_RE = /\bprevent\b|remove (all )?attackers|would be dealt|\bElusive\b|\bStealth\b/i;
function aiDefensive(c) { const d = c && CARDS[c.id]; return !!(d && d.instant && d.type === 'Ability' && AI_DEFENSIVE_RE.test(d.text || '')); }
// Teuerste nützliche Karte in Hand und Deck (X-Kosten zählen wie 6): so viele Ressourcen braucht man höchstens
function maxUsefulCost(p) {
    let m = 0;
    const look = c => { if (!c || isQuestish(c) || c.type === 'Location') return; m = Math.max(m, c.xCost ? 6 : (c.cost || 0)); };
    p.hand.forEach(look); p.deck.forEach(id => look(CARDS[id]));
    return Math.min(m, 10);
}
// Soll in diesem Zug noch eine Ressource gelegt werden? Grundsätzlich jeden Zug – außer man hat schon genug
// für die teuerste Karte, die noch kommen kann (mit etwas Reserve für zwei Karten pro Zug bei voller Hand).
function wantResource(s, p) {
    const R = p.resources.length, need = maxUsefulCost(p);
    // Threat Level (Black Temple, R504.2a): was darüber liegt, muss am Zugende zerstört werden – nur legen, wenn eine Handkarte genau diese
    // eine Ressource noch braucht. Vorher verbrannten die CPU-Raider so jede Runde eine Handkarte
    const thr = typeof btThreatOf === 'function' ? btThreatOf(s, p.id) : 0;
    if (thr && R >= thr) { const rdy = getReadyRes(p); return p.hand.length > 2 && p.hand.some(c => !isQuestish(c) && c.type !== 'Location' && !c.xCost && (c.cost || 0) >= 4 && getPlayCost(s, p, c, 0) === rdy + 1 && !playBlocked(s, p.id, c)); }
    // Combo-Payoff auf der Hand (Kalecgos): ab AI_COMBO_RES Ressourcen ist jede Karte seiner Art mehr wert als eine Ressource (je Karte (3)
    // weniger) – dann nur noch Karten legen, die er nicht braucht (zweiter Kalecgos, Karten anderer Art)
    const cpf = aiComboOf(s, p.id), pay = cpf && p.hand.find(c => cpf.roles[c.id] && cpf.roles[c.id].selfRed);
    if (pay && R >= AI_COMBO_RES) { const k = cpf.roles[pay.id].selfKind; return p.hand.some(c => c !== pay && (c.id === pay.id || !aiComboIsKind(k, c)) && !isQuestish(c) && c.type !== 'Location'); }
    if (R < need) return true;
    return R < need + 2 && p.hand.length >= 5;
}
// Welche Handkarte wird verdeckte Ressource? Die mit dem geringsten Nutzen jetzt:
// früh sind sehr teure Karten (7–8 bei 2–3 Ressourcen) nutzlos, spät (ab 5 Ressourcen) billige Karten.
function resourceKeepValue(s, p, c) {
    if (!c) return 0;
    const cpf = aiComboOf(s, p.id), R = p.resources.length + 1, cost = cpf ? aiComboEffCost(cpf, c) : c.xCost ? 4 : (c.cost || 0);
    let v = 5 + cost * 0.3 + (c.type === 'Ally' ? 0.8 : 0);
    // Combo-Teile nicht als Ressource: Payoff und Motor am wenigsten, dann Ermöglicher und Treibstoff (aiComboProfile)
    const cr = cpf && cpf.roles[c.id];
    // Treibstoff nur halten, wenn ein Payoff mit eigener Senkung im Deck auf ihn wartet (Kalecgos) – in Motor-Decks kostete das Tempo
    // (feral: 25 statt 34 Ressourcen in 12 Partien gegen die alte CPU)
    if (cr) v += cr.payoff || cr.engine ? AI_COMBO_KEEP.piece : cr.enabler ? AI_COMBO_KEEP.enabler : cr.fuel && aiComboHasSelfRed(cpf) ? AI_COMBO_KEEP.fuel : 0;
    // Zweiter Kalecgos auf der Hand: nur einer wird gespielt – zuerst als Ressource; Karten der Art halten, solange ein Payoff wartet
    if (cr && cr.selfRed && p.hand.filter(x => x.id === c.id).length > 1) v -= AI_COMBO_KEEP.piece + 2;
    if (cpf && p.hand.some(x => x.id !== c.id && cpf.roles[x.id] && cpf.roles[x.id].selfRed && aiComboIsKind(cpf.roles[x.id].selfKind, c))) v += AI_COMBO_KEEP.fuelPay;
    if (cost > R + 2) v -= (cost - R - 2) * 1.5;                         // zu teuer für die nächsten Züge
    if (R >= 5 && cost <= 2) v -= (R - 3) * 0.8;                          // zu billig für das Lategame
    v -= (p.hand.filter(x => x.id === c.id).length - 1) * 1.5;           // Duplikate
    // Stash (CR Glossar): als verdeckte Ressource bringt die Karte trotzdem etwas (Feludius: Frost-Ally → Water Elemental-Token) – lieber legen (Nutzer 15.12.2026)
    if (s && typeof stashUseful16 === 'function' && stashUseful16(s, p.id, c)) v -= 2.5;
    const kp = AI_KEEP[c.id]; if (kp !== undefined) v += typeof kp === 'function' ? kp(s, p, c) : kp;
    return v;
}
// Ressourcen-Aktion für diesen Zug (oder null): Quest offen, wenn bald abschließbar, sonst die nutzloseste Karte verdeckt
function chooseResourceAction(s, pid, legal) {
    const p = getPlayer(s, pid);
    const res = legal.filter(a => a.type === 'PLACE_RESOURCE');
    if (!res.length) return null;
    // Brann (Set mists) / Gladiator's Maul: Aktion legt die oberste Deckkarte (handIdx -1) – Karte von dort lesen, sonst Absturz bei p.hand[-1]
    const cardOf = a => a.fromDeckTop ? (p.deck.length ? makeCardInst(p.deck[p.deck.length - 1], false, p.id) : null) : p.hand[a.handIdx];
    const qUp = res.find(a => { const c = a.faceUp && cardOf(a); return !!c && (c.type === 'Location' ? !locsOf(p).length : questCostOf(s, p, c) <= p.resources.length + 1); });   // Location offen nur, wenn noch keine offen liegt
    // Quests und Locations können nur als Ressource gelegt werden (CR 306.1) – auf der Hand nützen sie nichts. Offen gelegt bringen
    // sie eine Ressource und ihre Wirkung (Belohnung, Kraft) und kosten keine andere Karte: immer legen, auch wenn die Ressourcen
    // schon für die teuerste Karte reichen (die Grenze wantResource gilt nur für verdeckte – die kosten eine Handkarte), auch eine
    // zweite Location und Quests, die noch nicht abschließbar sind. Vorher blieb die CPU bei 6–7 Ressourcen stehen, Quests auf der
    // Hand (Holy Combo 2). Vorrang: was jetzt abschließbar ist (qUp), sonst die günstigste Quest, dann Locations. Kosten mit Rabatt (questCostOf: A Question of Gluttony je Handkarte)
    if (!aiOld(pid, 'questres')) {
        const up = res.filter(a => a.faceUp && cardOf(a) && (isQuestish(cardOf(a)) || cardOf(a).type === 'Location'));
        const rank = a => { const c = cardOf(a); return isQuestish(c) ? questCostOf(s, p, c) : 50 + locsOf(p).length; };
        if (qUp) return qUp;
        if (up.length) return up.sort((a, b) => rank(a) - rank(b))[0];
    }
    // Abenteuermodus, Gegner-Spieler: Ressourcen kommen durch Ereignisse, der Tausch bringt keine zusätzliche – nur Quests und Orte (oben) lohnen
    if (s.adv && pid === s.adv.boss && !advExtraRes(s, pid)) return null;
    if (!wantResource(s, p)) return null;
    if (qUp) return qUp;
    let down = res.filter(a => !a.faceUp);
    if (!down.length) return res[0];
    // Cenarion Thicket offen oder auf der Hand (Nutzer 16.12.2026): Abwurf-Karten nicht verdeckt legen, solange andere da sind – sie machen
    // aus der Quest "(1): Ziehe eine Karte" (Quest, dann wirft der Gegner die geschenkte Karte gleich wieder ab)
    if (!aiOld(pid, 'questgift') && [...p.resources.filter(r => r.faceUp).map(r => r.card), ...p.hand].some(aiGiftQuest)) {
        const keep = down.filter(a => a.fromDeckTop || !aiDiscardCard(p.hand[a.handIdx])); if (keep.length) down = keep;
    }
    down.sort((a, b) => resourceKeepValue(s, p, a.fromDeckTop ? null : p.hand[a.handIdx]) - resourceKeepValue(s, p, b.fromDeckTop ? null : p.hand[b.handIdx]));
    return down[0];
}
// Ressource für Lethal (L34, Mother Misery gegen Obliveron): wantResource legt keine Ressource mehr, sobald sie für die teuerste
// Karte reichen. Im Siegzug braucht man aber oft mehr als eine Karte: Maimgor's Bite (4) plus die Schläge mit Sinister Revenge und
// Black Amnesty (je 1) = 6 bei 5 Ressourcen – ohne die sechste 22 statt 26 Schaden, der Gegner überlebte mit 1 Leben. Legt die Regel
// nichts und ist die Lage ohne sie verloren (searchBestActionCore), prüft eine kleine Suche mit der zusätzlichen Ressource, ob der Zug
// sicher gewinnt (turnWins); nur dann wird gelegt.
// Verdeckt geprüft werden die zwei nutzlosesten verschiedenen Karten (die Ressourcenkarte fehlt danach auf der Hand).
const AI_RESLETHAL_DEPTH = 2, AI_RESLETHAL_NODES = 60, AI_RESLETHAL_MS = 2500;
function resourceLethal(s, pid, legal) {
    if (aiOld(pid, 'reslethal') || s.gameOver || (s.adv && pid === s.adv.boss)) return null;
    const p = getPlayer(s, pid), seen = new Set();
    const down = legal.filter(a => a.type === 'PLACE_RESOURCE' && !a.faceUp && p.hand[a.handIdx])
        .sort((a, b) => resourceKeepValue(s, p, p.hand[a.handIdx]) - resourceKeepValue(s, p, p.hand[b.handIdx]))
        .filter(a => { const id = p.hand[a.handIdx].id; if (seen.has(id)) return false; seen.add(id); return true; }).slice(0, 2);
    const budget = { n: 0 };
    for (const a of down) {
        if (!aiTimeLeft()) return null;
        const ns = simApply(s, a, pid);
        if (ns && turnWins(ns, pid, AI_RESLETHAL_DEPTH, budget)) return a;
    }
    return null;
}
// Gewinnt pid noch in diesem Zug? Angriffe (einzeln und als Angriffsplan) und davor bis zu depth andere Aktionen (Waffe, Fähigkeit,
// Kraft). Höchstens AI_RESLETHAL_NODES Simulationen je Aufruf (budget wird geteilt).
function turnWins(s, pid, depth, budget) {
    const won = st => st && st.gameOver && st.winner === pid;
    const legal = aiDistinct(s, getLegalActions(s, pid).filter(a => a.type !== 'PLACE_RESOURCE'));
    for (const a of legal.filter(x => x.type === 'ATTACK')) {
        if (++budget.n > AI_RESLETHAL_NODES || !aiTimeLeft()) return false;
        if (won(simApply(s, a, pid))) return true;
    }
    if (attackPlans(s, pid).some(pl => won(pl.state))) return true;
    if (depth <= 0) return false;
    for (const a of legal.filter(x => x.type !== 'ATTACK')) {
        if (++budget.n > AI_RESLETHAL_NODES || !aiTimeLeft()) return false;
        const ns = simApply(s, a, pid); if (!ns) continue;
        if (won(ns) || (!ns.gameOver && turnWins(ns, pid, depth - 1, budget))) return true;
    }
    return false;
}
// Schneller Vorab-Wert einer Aktion (für die Reihenfolge in der Suche): ein Schritt simulieren und bewerten
// Zeitbudget der Suche (ms): danach die einfachere Variante (erste Aktionen, nur Einzel-Gegenaktionen)
const AI_BUDGET = { expert: 2500, hard: 2500, normal: 1200 }, AI_FINAL_MS = 4000;   // AI_FINAL_MS: Notbremse für die Gegnerzüge der Finalisten
let _aiDeadline = Infinity;
// Zeitlimit je CPU-Zug (Nutzer 20.12.2026: Holy Combo dachte auf dem Tablet minutenlang nach): höchstens AI_TURN_MS Denkzeit je Zug
// insgesamt (alle Entscheidungen eines Spielers in einem Zug derselben Partie, s.logId) und höchstens AI_DECIDE_MS je Entscheidung.
// _aiHardEnd begrenzt alle Teilbudgets (Suche, Finalisten, Lethal-Prüfung, Combo-Suche); ist der Zug aufgebraucht, entscheidet die
// CPU für den Rest des Zuges mit der schnellen Simulations-KI (fastAiAction, ohne Vorausschau) – lieber etwas schwächer als lange warten.
// Das Combo-Labor zählt nicht mit (einmal je Deckliste, im Browser schon beim Spielstart im Hintergrund gerechnet).
const AI_TURN_MS = 8500, AI_DECIDE_MS = 3500, AI_COMBO_MIN_MS = 400;
const AI_TIME = { k: 1 };   // Anteil der Denkzeit (Debug-Menü „CPU-Tempo“, main.js cpuBoost): 1 = normal, kleiner = kürzer und etwas schwächer
// Wird die Zeit knapp (unter AI_ONEWORLD_MS übrig), rechnet die Vorausschau nur noch mit einer geschätzten Gegnerhand statt mehreren
// Welten (Nutzer 20.12.2026: die Welten brachten wenig Siegrate, kosten aber je Kandidat das Doppelte)
const AI_ONEWORLD_MS = 2000;   // 8,5 s: Luft für die schnellen Entscheidungen danach (Ziel: ≤ 10 s je Zug)
let _aiHardEnd = Infinity, _aiTurnDepth = 0;
const AI_TURN = { key: null, used: 0 };
const aiDl = ms => Math.min(performance.now() + ms, _aiHardEnd);
const aiHardLeft = () => _aiHardEnd - performance.now();
const aiTimeLeft = () => performance.now() < _aiDeadline;
function quickOrder(s, pid, acts, keep) {
    if (acts.length <= keep) return acts;
    if (!aiTimeLeft()) return acts.slice(0, keep);
    const scored = [];
    for (const a of acts.slice(0, 40)) { if (!aiTimeLeft()) break; const ns = simApply(s, a, pid); if (ns) scored.push({ a, v: evaluateState(ns, pid) }); }
    if (scored.length < keep) return acts.slice(0, keep);
    scored.sort((x, y) => y.v - x.v);
    return scored.slice(0, keep).map(x => x.a);
}
// Gegnerischen Zug durchspielen (schnelle KI, mehrere Aktionen hintereinander, z. B. alle Angriffe)
// ---------------------------------------------------------------- Faire Sicht: keine verdeckten Informationen
// Die CPU kennt nur, was ein Spieler an ihrer Stelle weiß: die eigene Hand, die eigene Deckliste (aber nicht die Reihenfolge) und
// alles Offene. Verdeckt gezogene Handkarten der Gegner (c.aiHid, drawCards) und ihr Deck kennt sie nicht. Während einer
// CPU-Entscheidung (aiFairRun) ersetzt cloneState sie in jeder Kopie durch eine Stichprobe (Determinization): unbekannte Karten
// aus allen für den gegnerischen Helden legalen Karten, schon gesehene Karten mit weiteren Kopien bevorzugt; das eigene Deck wird
// gemischt. Gleicher Startwert je Entscheidung = alle Varianten einer Entscheidung spielen in derselben „Welt“; die Finalisten
// werden zusätzlich in weiteren Welten geprüft (AI_WORLDS) und gemittelt. aiOld(pid, 'fair') = alte Sicht (Messung).
var AI_VIEW = null;
const AI_COPIES = 3, AI_SEEN_SHARE = 0.5;   // angenommene Kopien je gesehener Karte; höchstens dieser Anteil der Unbekannten daraus
const AI_WORLDS = { hard: 2, normal: 2 };   // 2 Welten: Bedenkzeit normal Ø ~0,7 s (90 % unter 1,7 s); 3 Welten (schwer) brauchten Ø 1,3 s, 90 % bis 3,6 s
const AI_PESS = 0.35;   // Anteil der schlimmsten gegnerischen Einzelaktion an der Bewertung des Gegnerzugs (1 = alt: nur das Schlimmste)
function aiRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function aiViewSeed(s, pid) {
    let h = (2166136261 ^ pid) >>> 0;
    const mix = v => { h = Math.imul(h ^ (v | 0), 16777619) >>> 0; };
    // Nur Zug und verdeckte Gegnerkarten: dieselbe geschätzte Hand für alle Aktionen eines Zuges (sonst „fürchtet“ die CPU von
    // Aktion zu Aktion andere Karten); neu geschätzt wird, wenn der Gegner zieht oder eine verdeckte Karte ausspielt
    mix(s.turn || 0);
    for (const p of allPl(s)) if (p.id !== pid) { mix(p.hand.filter(c => c && c.aiHid).length); mix(p.deck.length); }
    return h;
}
// Gewichtung des Pools: alle legalen Karten gleich wahrscheinlich ergäbe Decks mit 56 % Allies und vielen teuren Karten. Ziel ist
// ein typisches Casual-Deck (Schätzung zwischen Pool und den Archiv-/Turnierdecks: dort 26 % Allies, 33 % Fähigkeiten, 21 % Quests,
// Kurve mit Schwerpunkt 1–4). Je Held werden Typ- und Kostenfaktoren so bestimmt, dass der Pool diese Anteile trifft.
const AI_DECK_TYPE = { Ally: 0.40, Ability: 0.26, Weapon: 0.08, Armor: 0.05, Item: 0.02, Quest: 0.15, Location: 0.01, 'Master Hero': 0.005 };
const AI_DECK_COST = [0.04, 0.12, 0.18, 0.19, 0.17, 0.12, 0.08, 0.05, 0.05];   // Kosten 0 … 8+ (ohne Quests)
const _aiPool = {};
function aiPoolFor(hero) {
    const d = hero && CARDS[hero.id]; if (!d) return { ids: [], cum: [] };
    if (_aiPool[d.id]) return _aiPool[d.id];
    const pl = { hero: d, faction: d.faction, className: d.class };
    const ids = Object.values(CARDS).filter(c => c.type !== 'Hero' && !c.isToken && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[c.id]) &&
        cardMatchesPlayer(c, pl) && talentReqOk(c, d)).map(c => c.id);
    const ck = id => Math.min(8, Math.max(0, CARDS[id].cost | 0)), nT = {}, w = ids.map(() => 1);
    ids.forEach(id => { const ty = CARDS[id].type; nT[ty] = (nT[ty] || 0) + 1; });
    ids.forEach((id, i) => { const ty = CARDS[id].type; w[i] = (AI_DECK_TYPE[ty] !== undefined ? AI_DECK_TYPE[ty] : 0.01) / nT[ty]; });
    const nq = ids.map((id, i) => !isQuestish(CARDS[id]) ? i : -1).filter(i => i >= 0), sC = Array(9).fill(0); let sAll = 0;
    for (const i of nq) { sC[ck(ids[i])] += w[i]; sAll += w[i]; }
    for (const i of nq) { const k = ck(ids[i]); w[i] *= AI_DECK_COST[k] / (sC[k] / sAll); }
    let acc = 0; const cum = w.map(x => (acc += x));
    return (_aiPool[d.id] = { ids, cum });
}
function aiPoolPick(pool, rnd) {
    const x = rnd() * pool.cum[pool.cum.length - 1]; let lo = 0, hi = pool.cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (pool.cum[m] < x) lo = m + 1; else hi = m; }
    return pool.ids[lo];
}
// n unbekannte Karten von p schätzen (Hand + Deck, gemischt)
function aiGuessCards(c, p, hidden, n, rnd) {
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pool = aiPoolFor(p.hero);
    // Raid-Boss und Sonderhelden ohne Kartenpool: das Raid-Deck ist bekannt, nur die Reihenfolge nicht
    if (pool.ids.length < 20 || (typeof isBoss === 'function' && isBoss(c, p.id))) return shuf([...p.deck, ...hidden.map(x => deckId(x))]);
    const seen = {}, add = x => { if (x && x.id && !x.isToken && CARDS[x.id] && (x.owner === undefined || x.owner === p.id)) seen[x.id] = (seen[x.id] || 0) + 1; };
    for (const q of allPl(c)) q.allies.forEach(add);
    [...p.graveyard, ...p.removed, ...(p.ongoing || []), ...p.hero.weapons, ...p.hero.armors, ...p.hand.filter(x => x && !x.aiHid)].forEach(add);
    p.resources.forEach(r => r.faceUp && add(r.card));
    const out = [], cnt = { ...seen }, bag = [];
    for (const id in seen) for (let k = seen[id]; k < AI_COPIES; k++) bag.push(CARDS[id].id);
    for (const id of shuf(bag).slice(0, Math.floor(n * AI_SEEN_SHARE))) { out.push(id); cnt[id] = (cnt[id] || 0) + 1; }
    for (let g = 0; out.length < n && g < n * 50; g++) { const id = aiPoolPick(pool, rnd); if ((cnt[id] || 0) >= 4 && !CARDS[id].unlimited) continue; cnt[id] = (cnt[id] || 0) + 1; out.push(id); }
    while (out.length < n) out.push(aiPoolPick(pool, rnd));
    return shuf(out);
}
function aiDeterminize(c, pid, seed) {
    c._fair = pid;
    const rnd = aiRng(seed), r0 = Math.random; Math.random = rnd;   // makeCardInst würfelt uid/Folie: nicht den Zufall der Partie verbrauchen
    try {
        if (c.raid && c.raid.ctPile) cotShufflePile(c, rnd);                              // Caverns of Time: welche Helden noch im Stapel liegen, ist verdeckt
        if (c.agm) agmShuffleHidden(c, rnd);                                              // Arena-Deck: Reihenfolge ist für alle verdeckt
        for (const p of allPl(c)) {
            if (p.id === pid) { const a = p.deck; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } continue; }
            if (p.out || teamOf(c, p.id) === teamOf(c, pid)) continue;
            const idx = []; p.hand.forEach((x, i) => { if (x && x.aiHid) idx.push(i); });
            const n = idx.length + p.deck.length; if (!n) continue;
            const ids = aiGuessCards(c, p, idx.map(i => p.hand[i]), n, rnd);
            for (const i of idx) { const nc = makeCardInst(ids.pop(), false, p.hand[i].owner || p.id); nc.aiHid = 1; p.hand[i] = nc; }
            p.deck = ids;
        }
    } finally { Math.random = r0; }
}
// Stufe Meister (s.aiOmni[pid], main.js): sieht alles wie früher – Hände, Decks und ihre Reihenfolge –, rechnet mit dem
// schlimmsten Gegenzug (alte Wertung) und nimmt immer den besten Zug
function aiOmni(s, pid) { return !!(s && s.aiOmni && s.aiOmni[pid]); }
// Mulligan der Stufe Meister: kennt die Reihenfolge des eigenen Decks und vergleicht die Starthand samt den nächsten Ziehungen mit
// dem Durchschnitt von 40 möglichen neuen Händen. Wert einer Hand = in den Zügen 1–5 ausgegebene Ressourcen (je Zug eine Ressource
// mehr, dann die teuersten bezahlbaren Karten spielen) – eine gute Kurve schlägt Einzelkarten. Die Ressource selbst kostet hier keine
// Handkarte: sonst galten teure Karten als nützliches „Ressourcenfutter“ und die CPU tauschte billige gegen teure (Unsinn zu Spielbeginn)
function aiMullScore(hand, draws, onDraw) {
    const h = hand.map(id => CARDS[id]).filter(c => c && !isQuestish(c) && c.type !== 'Location'), dr = draws.map(id => CARDS[id]).filter(Boolean);
    let used = 0, di = 0;
    for (let t = 1; t <= 5; t++) {
        if ((t > 1 || onDraw) && di < dr.length) { const c = dr[di++]; if (!isQuestish(c) && c.type !== 'Location') h.push(c); }
        let left = t;
        for (const c of h.slice().sort((x, y) => (y.cost || 0) - (x.cost || 0))) if ((c.cost || 0) <= left) { left -= c.cost || 0; used += c.cost || 0; h.splice(h.indexOf(c), 1); }
    }
    return used;
}
function aiExpertMulligan(s, pid) {
    const p = getPlayer(s, pid), n = p.hand.length, onDraw = s.activePlayer !== pid;
    const keep = aiMullScore(p.hand.map(c => c.id), p.deck.slice(-5).reverse(), onDraw);
    const all = [...p.hand.map(c => deckId(c)), ...p.deck], rnd = aiRng(all.length * 7919 + n);
    let sum = 0;
    for (let k = 0; k < 40; k++) {
        const a = all.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        sum += aiMullScore(a.slice(0, n), a.slice(n, n + 5), onDraw);
    }
    return sum / 40 > keep + 1;
}
// Mulligan im Hearthstone-Stil (Hausregel): welche Karten tauschen? Alle Teilmengen der Hand (bis 2^8) werden mit aiMullScore
// bewertet. Ehrlich: Ersatz und nächste Ziehungen aus dem eigenen Deck geschätzt (Zusammensetzung bekannt, Reihenfolge nicht,
// 12 Stichproben); Meister sieht den Ersatz (oberste Karten) genau. Getauscht wird nur bei mehr als 0,5 Gewinn.
function aiHsMulliganPick(s, pid) { return aiRuleMulligan(s, pid).map(c => c.uid); }
function aiHsMulliganEV(s, pid) {
    const p = getPlayer(s, pid), h = p.hand, n = h.length, omni = aiOmni(s, pid), onDraw = s.activePlayer !== pid;
    if (!n || n > 8 || !p.deck.length) return [];
    const ids = h.map(c => c.id), rnd = aiRng(p.deck.length * 131 + n * 7 + ids.length);
    const samples = omni ? 1 : 12, decks = [];
    for (let k = 0; k < samples; k++) {
        if (omni) { decks.push(p.deck.slice().reverse()); continue; }          // oberste Karte zuerst (drawCards nimmt vom Ende)
        const a = p.deck.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } decks.push(a);
    }
    const val = mask => { let sum = 0; for (const d of decks) { const keep = ids.filter((_, i) => !(mask >> i & 1)), m = n - keep.length;
        sum += aiMullScore([...keep, ...d.slice(0, m)], d.slice(m, m + 5), onDraw); } return sum / decks.length; };
    const base = val(0); let best = 0, bv = base;
    for (let mask = 1; mask < (1 << n); mask++) { const v = val(mask); if (v > bv + 1e-9) { bv = v; best = mask; } }
    return bv > base + 0.5 ? h.filter((_, i) => best >> i & 1).map(c => c.uid) : [];
}
// Mulligan nach Spielerregeln (Hausregel-Mulligan und Standard): welche Karten der Starthand wegkommen. Eine ideale Hand hat je eine
// Karte zu 1, 2, 3 und 4 sowie 2–3 früh erfüllbare Quests (statt der dritten auch ein 5er). Weg kommen:
// - teure Karten (ab cut; Aggro-Decks laut Deck-Plan schon ab cutAggro)
// - Quests über qMax und späte Quests (Erfüllen kostet ab qLate oder braucht viele Allies/Friedhofskarten)
// - mehr als eine Location, ein Pet, dieselbe einzigartige Karte doppelt (nur eine davon kann ins Spiel)
// - zwei Karten gleicher Kosten ab dupFrom (auf der Kurve passt nur eine; die schwächere kommt weg), bei 1–2 mehr als lowMax
const AI_MULL = { cut: 6, cutAggro: 4, qMax: 3, qLate: 4, dupFrom: 3, lowMax: 2, stdSwap: 4 };
const AI_MULL_LATEQ = /\b(?:three|four|five|six|seven|\d+) or more\b|in your graveyard|from your graveyard|graveyard has/i;
function aiMullCardVal(c) { const d = CARDS[c.id] || c; return d.type === 'Ally' ? (d.atk || 0) + (d.hp || d.health || 0) + 0.5 : 1 + (d.cost || 0) * 0.1; }
function aiRuleMulligan(s, pid, P = AI_MULL) {
    const p = getPlayer(s, pid), hand = p.hand.slice(), out = new Set();
    const aggro = p.aiPlan && p.aiPlan.style === 'aggro', cut = aggro ? P.cutAggro : P.cut, D = c => CARDS[c.id] || c;
    const quests = hand.filter(c => isQuestish(D(c)));
    const late = c => (D(c).questCost || 0) >= P.qLate || AI_MULL_LATEQ.test(D(c).text || '');
    quests.filter(late).forEach(c => out.add(c));
    quests.filter(c => !out.has(c)).sort((a, b) => (D(a).questCost || 0) - (D(b).questCost || 0)).slice(P.qMax).forEach(c => out.add(c));
    const rest = hand.filter(c => !isQuestish(D(c)));
    // Combo: Payoffs und Motoren bleiben (eine Kopie, siehe gleiche Kosten unten), Kalecgos & Co. zählen mit den erwarteten Kosten
    const cpf = aiComboOf(s, pid), piece = c => { const r = cpf && cpf.roles[D(c).id]; return !!(r && (r.payoff || r.engine)); }, mc = c => cpf ? aiComboEffCost(cpf, D(c)) : (D(c).cost || 0);
    rest.filter(c => mc(c) >= cut && !piece(c)).forEach(c => out.add(c));
    const once = (pred) => rest.filter(c => !out.has(c) && pred(D(c))).slice(1).forEach(c => out.add(c));
    once(d => d.type === 'Location'); once(d => !!d.isPet);
    const seenU = new Set(); rest.forEach(c => { if (out.has(c) || !D(c).unique) return; if (seenU.has(D(c).name)) out.add(c); else seenU.add(D(c).name); });
    const byCost = {}; rest.filter(c => !out.has(c) && D(c).type !== 'Location').forEach(c => { const k = D(c).cost || 0; (byCost[k] = byCost[k] || []).push(c); });
    for (const k in byCost) { const l = byCost[k].sort((a, b) => aiMullCardVal(b) - aiMullCardVal(a)), keep = +k >= P.dupFrom ? 1 : P.lowMax; l.slice(keep).forEach(c => out.add(c)); }
    return hand.filter(c => out.has(c));
}
// Spannungs-Regelung (nur echte Partien gegen Menschen, s.aiDda aus main.js; nie Stufe Meister, nie Ork – der spielt ohnehin blind):
// Liegt die CPU weit vorn, nimmt sie ab und zu einen etwas schwächeren ihrer besten Züge. Nie „Zug beenden“ statt einer Aktion, nie
// einen Zug mit drohender Niederlage; Lethal wird vorher schon gespielt. Vorsprung = (eigene Bewertung − die des Gegners) / 2
const AI_DDA = { hard: { lead: 60, tol: 3, p: 0.3 }, normal: { lead: 40, tol: 8, p: 0.5 } };
function aiEaseOff(s, pid, difficulty, results, best) {
    const c = AI_DDA[difficulty]; if (!c || !s.aiDda || !best || !best.action || aiOmni(s, pid) || aiOld(pid, 'dda')) return best;
    const lead = (evaluateState(s, pid) - evaluateState(s, oppId(s, pid))) / 2;
    if (!(lead >= c.lead && lead < 1e5) || Math.random() > c.p) return best;
    const tol = c.tol * Math.min(2, lead / c.lead);
    const alt = results.filter(r => r.action && r !== best && r.score >= best.score - tol && r.score > AI_LOSS + 1 && r.score < 99999);
    return alt.length ? alt[Math.floor(Math.random() * alt.length)] : best;
}
// Entscheidung der CPU pid mit fairer Sicht: nur auf dem Ausgangszustand (Kopien sind schon "Welten"), nicht für Menschen
function aiFairRun(s, pid, fn) {
    if (AI_VIEW || !s || s.look || s._fair || aiOld(pid, 'fair') || aiOmni(s, pid) || (typeof isHuman === 'function' && isHuman(s, pid))) return fn();
    AI_VIEW = { pid, seed: aiViewSeed(s, pid) };
    try { return fn(); } finally { AI_VIEW = null; }
}

function simulateOppTurn(s, oppId, maxSteps = 8) {
    for (let i = 0; i < maxSteps && !s.gameOver && s.activePlayer === oppId && aiTimeLeft(); i++) {
        const d = fastAiAction(s, oppId, 15);
        if (!d || !d.action) break;
        if (!applyAction(s, d.action, true, oppId)) break;
        autoResolve(s);
    }
    return s;
}

// Gleichwertige Angriffe nur einmal prüfen: z. B. 17 identische Dwarf-Warrior-Token gegen 30 Ziele ergäben sonst
// über 500 Angriffe, die alle simuliert würden. Gleich = gleiche Karte im gleichen Zustand (ohne uid/Optik) und
// nicht von Effekten über die uid betroffen; die Engine-Aktionen selbst bleiben unverändert.
const AI_SIG_SKIP = new Set(['uid', 'isFoil', 'hasDamageMask', 'maskId', 'maskStyle', 'maskOpacity']);
function aiDistinct(s, acts) {
    if (acts.length < 30) return acts;
    const refs = JSON.stringify([s.pe, s.delayed, s.lastAttack, s.lastProtect]), sigs = {};
    const sig = uid => {
        if (uid in sigs) return sigs[uid];
        const l = locate(s, uid), c = l && l.c;
        return sigs[uid] = (!c || l.zone !== 'party' || refs.includes(uid)) ? uid
            : l.pid + JSON.stringify(c, (k, v) => AI_SIG_SKIP.has(k) ? undefined
                // joinedTurn zählt nur relativ (Engine vergleicht mit s.turn bzw. dem Zugbeginn): neu / seit Zugbeginn / länger
                : k === 'joinedTurn' ? (v === s.turn ? 'now' : v < turnStartOf(s, l.pid) ? 'old' : v < s.turn ? 'mid' : v) : v);
    };
    const seen = new Set();
    return acts.filter(a => {
        if (a.type !== 'ATTACK') return true;
        const k = sig(a.attackerUid) + '→' + sig(a.defenderUid);
        if (seen.has(k)) return false; seen.add(k); return true;
    });
}

function simApply(s, act, pid) { const c = cloneState(s); if (!applyAction(c, act, true, pid)) return null; autoResolve(c); if (act.type === 'COMPLETE_QUEST' && !act.qpid) aiQuestMark(s, c, pid); return c; }

// ---------------------------------------------------------------- Quests (Nutzer 16.12.2026)
// Quests, die dem Gegner Karten schenken ("You and target opponent each draw a card"), ließ die KI immer liegen: jede gegnerische
// Handkarte zählt −11 (oppCard, für Abwurf-Decks eingestellt), die eigene gezogene nur ~3. Nutzer: auch schwache Quests sollen
// genutzt werden. Darum zählt eine geschenkte Karte, solange sie noch auf der gegnerischen Hand ist, nur wie eine schwache eigene
// (AI_GIFT_CARD). Wird sie im selben Zug wieder abgeworfen (Quest → Mind Spike, Zweischritt über die Suchtiefe), fällt der Ausgleich weg.
// Kartenleere KI (0–2 Handkarten vor der Quest): jede durch die Quest gezogene eigene Karte zählt zusätzlich AI_FEW_BONUS.
const AI_GIFT_CARD = 2.5, AI_FEW_BONUS = 2;
const aiCardText = c => !c ? '' : (c.text || (CARDS[c.id] || {}).text || '');
// Quest, die dem Gegner eine Karte schenkt (einzige: What's Wrong at Cenarion Thicket? – "You and target opponent each draw a card")
const aiGiftQuest = c => !!c && c.type === 'Quest' && /opponent each draws? a card/i.test(aiCardText(c));
// Karte, die den Gegner abwerfen lässt (Mind Spike, Mind Blast, Shadow Word: Pain, Hypnotic Blade …)
const aiDiscardCard = c => !!c && c.type !== 'Quest' && /(target player|its controller|that character's controller|opponent|each opponent|that player) discards/i.test(aiCardText(c));
// Aktion lässt den Gegner in diesem Zug abwerfen: nach der Simulation weniger Handkarten und mehr im Friedhof
const aiDiscardAct = (s, sim, pid) => { if (!sim) return false; const o = getOpponent(s, pid).id, a = getPlayer(s, o), b = getPlayer(sim, o);
    return b.hand.length < a.hand.length && b.graveyard.length > a.graveyard.length; };
const aiSameAct = (a, b) => a.type === b.type && a.handIdx === b.handIdx && a.srcUid === b.srcUid && a.key === b.key && a.mode === b.mode && a.x === b.x
    && JSON.stringify(a.targets || null) === JSON.stringify(b.targets || null);
const aiGiftQuestAct = (s, pid, legal) => (legal || getLegalActions(s, pid)).find(a => a.type === 'COMPLETE_QUEST' && !a.qpid && aiGiftQuest((getPlayer(s, pid).resources[a.resIdx] || {}).card));
// Zweischritt (Nutzer 16.12.2026, Punkt 1): Pläne "Cenarion Thicket, dann Abwurf" – kommen immer in die engere Wahl der Suche,
// auch wenn die Quest für sich allein schlecht abschneidet (bei mehreren spielbaren Verbündeten fiel sie sonst aus der Vorauswahl).
// Ergebnis: [{ first: Quest-Aktion, state: Zustand nach Quest + bestem Abwurf }]
function questDiscardPlans(s, pid, legal) {
    if (aiOld(pid, 'questgift') || s.pids) return [];
    const q = aiGiftQuestAct(s, pid, legal); if (!q) return [];
    const ns = simApply(s, q, pid); if (!ns) return [];
    let best = null;
    for (const b of aiDistinct(ns, getLegalActions(ns, pid).filter(a => a.type === 'PLAY_CARD' || a.type === 'ACTIVATE'))) {
        if (!aiTimeLeft()) break;
        const ns2 = simApply(ns, b, pid); if (!ns2 || !aiDiscardAct(ns, ns2, pid)) continue;
        const v = evaluateState(ns2, pid); if (!best || v > best.v) best = { v, state: ns2 };
    }
    return best ? [{ first: q, state: best.state }] : [];
}
// Vorrang (Nutzer 16./17.12.2026: "Cenarius MUSS in Kombination mit Abwerfen passieren"): Liegt Cenarion Thicket offen und kann die KI
// danach im selben Zug einen Abwurf bezahlen, schließt sie zuerst die Quest ab und spielt direkt danach den besten Abwurf – vor allem
// anderen außer Lethal. s.aiQD merkt sich den laufenden Zweischritt (Spieler, Zug).
function questDiscardFirst(s, pid, legal) {
    if (aiOld(pid, 'questgift') || s.pids) return null;
    const discActs = st => aiDistinct(st, getLegalActions(st, pid).filter(a => a.type === 'PLAY_CARD' || a.type === 'ACTIVATE'))
        .map(a => ({ a, sim: simApply(st, a, pid) })).filter(x => x.sim && aiDiscardAct(st, x.sim, pid));
    if (s.aiQD && s.aiQD.pid === pid && s.aiQD.turn === s.turn) {
        delete s.aiQD;
        const d = discActs(s).sort((x, y) => evaluateState(y.sim, pid) - evaluateState(x.sim, pid))[0];
        return d ? { action: d.a, score: 0, reason: 'Abwurf nach Cenarion Thicket: ' + d.a.desc } : null;
    }
    const q = aiGiftQuestAct(s, pid, legal); if (!q) return null;
    const ns = simApply(s, q, pid); if (!ns || !discActs(ns).length) return null;
    s.aiQD = { pid, turn: s.turn };
    return { action: q, score: 0, reason: 'Cenarion Thicket vor Abwurf: ' + q.desc };
}
// Wählt die Suche einen Abwurf, obwohl Cenarion Thicket noch offen ist und derselbe Abwurf danach noch geht: erst die Quest
// (die geschenkte Karte wirft der Gegner gleich wieder ab – die Quest wird zu "(1): Ziehe eine Karte").
function questBeforeDiscard(s, pid, best) {
    if (!best || !best.action || aiOld(pid, 'questgift') || s.pids || best.action.type === 'COMPLETE_QUEST') return null;
    const q = aiGiftQuestAct(s, pid); if (!q) return null;
    if (!aiDiscardAct(s, simApply(s, best.action, pid), pid) && !(best.action.type === 'PLAY_CARD' && aiDiscardCard(getPlayer(s, pid).hand[best.action.handIdx]))) return null;
    const ns = simApply(s, q, pid); if (!ns) return null;
    return getLegalActions(ns, pid).some(b => aiSameAct(b, best.action)) ? q : null;
}
function aiQuestMark(s0, c, pid) {
    if (aiOld(pid, 'questgift') || s0.pids) return;                                                 // nur 1 gegen 1
    const opp = getOpponent(s0, pid).id, h0 = getPlayer(s0, opp).hand.length, m0 = getPlayer(s0, pid).hand.length;
    const n = Math.max(0, getPlayer(c, opp).hand.length - h0), own = Math.max(0, getPlayer(c, pid).hand.length - m0);
    const g = c._qg && c._qg.pid === pid ? c._qg : null;
    c._qg = { pid, opp, h0: g ? g.h0 : h0, n: (g ? g.n : 0) + n, few: (g ? g.few : 0) + (m0 <= 2 ? own : 0) };
}
function aiQuestGiftValue(s, pid, kF) {
    const g = s._qg; if (!g || g.pid !== pid) return 0;
    const left = Math.max(0, Math.min(g.n, getPlayer(s, g.opp).hand.length - g.h0));
    return left * (awp(s, pid, 'oppCard') * kF - AI_GIFT_CARD) + Math.min(g.few, getPlayer(s, pid).hand.length) * AI_FEW_BONUS;
}
// Quest ohne Zug-Beschränkung im eigenen Zug nur, wenn die gezogene Karte danach noch spielbar ist (oder dem Gegner etwas geschenkt
// wird, das ein Folgezug wieder abwerfen lassen kann) – sonst am Ende des Gegnerzugs (respondOptions 'end'), die Ressourcen bleiben frei.
function aiQuestWait(s, sim, act, pid) {
    if (act.type !== 'COMPLETE_QUEST' || act.qpid || s.activePlayer !== pid || aiOld(pid, 'questgift')) return false;
    const r = getPlayer(s, pid).resources[act.resIdx], t = r && (r.card.text || (CARDS[r.card.id] || {}).text || '');
    if (!t || /On (your|an opponent's) turn/i.test(t) || (sim._qg && sim._qg.n > 0)) return false;
    const had = new Set(getPlayer(s, pid).hand.map(c => c.uid)), hand = getPlayer(sim, pid).hand;
    const fresh = new Set(hand.filter(c => !had.has(c.uid)).map(c => c.uid));
    if (!fresh.size) return false;
    return !getLegalActions(sim, pid).some(a => a.type === 'PLAY_CARD' && hand[a.handIdx] && fresh.has(hand[a.handIdx].uid));
}

// Angriffsplan: mehrere Angriffe auf den gegnerischen Helden hintereinander. Ein einzelner Angriff in einen
// Protector (z. B. King Magni 6/8) sieht schlecht aus, erschöpft ihn aber – danach kommen die übrigen Angriffe
// durch. Das sieht die Bewertung nach nur einer Aktion nicht. Zwei Reihenfolgen: schwächste Angreifer zuerst
// (opfern sich in die Protectors) bzw. stärkste zuerst. Ergebnis: erster Angriff + Zustand nach dem ganzen Plan.
function attackPlans(s, pid) {
    // Angreifer ohne ATK (Held ohne Waffe) gehören nicht in den Plan: sie machen keinen Schaden, erschöpfen sich aber – in der
    // Reihenfolge "schwächste zuerst" war sonst der Held mit 0 ATK der erste Angriff, obwohl erst die übrigen etwas brachten.
    // Ob ein 0-ATK-Angriff für sich etwas bringt (Auslöser beim Angriff), bewertet die Suche als Einzelaktion.
    const hasHeroAttack = st => getAttackActions(st, pid).filter(a => { if (a.defenderUid !== getOpponent(st, pid).hero.uid) return false;
        const x = findCharacter(st, a.attackerUid); return !x || atkOf(st, x, { attacking: true }) > 0; });
    if (hasHeroAttack(s).length < 2) return [];
    const plans = [];
    for (const order of ['weak', 'strong']) {
        const c = cloneState(s); let first = null;
        for (let i = 0; i < 25 && !c.gameOver; i++) {
            if (c.pending) { autoResolve(c); continue; }
            const atks = hasHeroAttack(c); if (!atks.length) break;
            const pow = a => { const x = findCharacter(c, a.attackerUid); return x ? atkOf(c, x, { attacking: true }) * 10 + Math.max(0, hpOf(c, x) - (x.damage || 0)) : 0; };
            atks.sort((a, b) => order === 'weak' ? pow(a) - pow(b) : pow(b) - pow(a));
            if (!applyAction(c, atks[0], true, pid)) break;
            autoResolve(c); if (!first) first = atks[0];
        }
        if (first) plans.push({ first, state: c });
    }
    return plans;
}

// Lethal über mehrere eigene Aktionen ohne Angriff (Nutzer 08.12.2026): Searing Light – "(2), Discard an ability >>> 3" zweimal,
// dann "Destroy this ability >>> 3" = 9. Die Einzelbewertung zerstörte die Fähigkeit sofort (spart Mana und Handkarte) und verpasste
// so den Sieg. Gesucht wird nur, wenn der gegnerische Held wenig Leben hat, und nur über Aktionen, die ihm Schaden zufügen
// (Tiefe 4, höchstens 80 Simulationen). Angriffe deckt attackPlans ab. Ergebnis: erste Aktion eines Siegwegs oder null.
// Opfer-Kette (Nutzer 10.12.2026, Opfer-Deck): Ritual Sacrifice / Shadows of Death mit vielen Allies und Inspiring Presence brauchen
// 6–10 gleichartige Schritte („alle auf einmal opfern“) – zu tief für die Suche oben und oft bei mehr als 12 Leben. Darum zusätzlich
// eine gierige Kette bis AI_BURN_CHAIN_HP: je Schritt die Aktion, die dem gegnerischen Helden am meisten Schaden zufügt
// (höchstens AI_BURN_CHAIN Schritte / AI_BURN_CHAIN_NODES Simulationen). Gespielt wird nur ein sicherer Siegweg.
const AI_BURN_HP = 12, AI_BURN_DEPTH = 4, AI_BURN_NODES = 80, AI_BURN_CHAIN_HP = 40, AI_BURN_CHAIN = 16, AI_BURN_CHAIN_NODES = 240;
function burnLethal(s, pid, clock) {
    const oppLeft = st => { const h = getOpponent(st, pid).hero; return hpOf(st, h) - (h.damage || 0); };
    if (!s || s.gameOver) return null;
    const left = oppLeft(s);
    if (left > AI_BURN_CHAIN_HP) return null;
    if (left <= AI_BURN_HP) { const a = burnLethalDeep(s, pid, clock, oppLeft); if (a) return a; }
    // Kette nur mit einer wiederholbaren Kraft außer dem Helden (Ongoing-Fähigkeit, Ally, Ausrüstung) – sonst kostet sie bei jeder Entscheidung Zeit
    const hero = getPlayer(s, pid).hero;
    if (!getLegalActions(s, pid).some(a => a.type === 'ACTIVATE' && a.srcUid !== hero.uid)) return null;
    return burnChain(s, pid, clock, oppLeft);
}
function burnChain(s, pid, clock, oppLeft) {
    let st = s, first = null, nodes = 0;
    for (let d = 0; d < AI_BURN_CHAIN; d++) {
        const left = oppLeft(st); let best = null, bestLeft = left, bestSt = null;
        for (const a of aiDistinct(st, getLegalActions(st, pid).filter(a => a.type !== 'ATTACK' && a.type !== 'PLACE_RESOURCE'))) {
            if (++nodes > AI_BURN_CHAIN_NODES || (clock && !aiTimeLeft())) return null;
            const ns = simApply(st, a, pid); if (!ns) continue;
            if (ns.gameOver) { if (ns.winner === pid) return first || a; continue; }
            const l = oppLeft(ns); if (l < bestLeft) { bestLeft = l; best = a; bestSt = ns; }
        }
        if (!best) return null;
        if (!first) first = best;
        st = bestSt;
    }
    return null;
}
function burnLethalDeep(s, pid, clock, oppLeft) {
    let nodes = 0;
    const acts = st => aiDistinct(st, getLegalActions(st, pid).filter(a => a.type !== 'ATTACK' && a.type !== 'PLACE_RESOURCE'));
    const wins = (st, depth) => {                                   // gibt es von hier einen Siegweg nur über Schaden am Helden?
        const left = oppLeft(st);
        for (const a of acts(st)) {
            if (++nodes > AI_BURN_NODES || (clock && !aiTimeLeft())) return false;
            const ns = simApply(st, a, pid); if (!ns) continue;
            if (ns.gameOver) { if (ns.winner === pid) return true; continue; }
            if (depth < AI_BURN_DEPTH && oppLeft(ns) < left && wins(ns, depth + 1)) return true;
        }
        return false;
    };
    const left0 = oppLeft(s);
    for (const a of acts(s)) {
        if (++nodes > AI_BURN_NODES || (clock && !aiTimeLeft())) return null;
        const ns = simApply(s, a, pid); if (!ns) continue;
        if (ns.gameOver) { if (ns.winner === pid) return a; continue; }
        if (oppLeft(ns) < left0 && wins(ns, 2)) return a;
    }
    return null;
}

// Wirkungslose Aktion (Fähigkeit oder Kraft, deren Ergebnis am Spiel nichts ändert – Strength of Battle ohne Shaman/Warrior,
// Piana ohne Ziel): ein Mensch würde sie nie wählen. Vergleich über eine knappe Signatur ohne Hand, Friedhof und Bezahlen.
// noPay: Erschöpfen offener Ressourcen ignorieren (beim Ausspielen ist das Bezahlen, keine Wirkung – Healing Touch mit Locations bezahlt)
function aiStateSig(s, skipUid, noPay) {
    const card = c => c.uid === skipUid ? '' : `${c.id}:${c.damage || 0}:${c.exhausted ? 1 : 0}:${(c.tm || []).length}:${JSON.stringify(c.counters || {})}:${c.attachedTo || ''}`;
    // Bonus-Zone (Strand of the Ancients, Warsong Gulch): Schutt-Zähler, erschöpft und Flaggenträger sind Wirkungen, die die
    // knappe Signatur sonst übersähe – die Schutt-Kraft von Helden/Allies galt dadurch als wirkungslos und wurde nie genutzt.
    const strandCard = c => c.uid === skipUid ? '' : `${c.id}:${c.exhausted ? 1 : 0}:${JSON.stringify(c.counters || {})}:${c.claimedBy || ''}`;
    const side = p => [p.hero, ...p.allies, ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])].map(card).join(',') + `|s${(p.strand || []).map(strandCard).join('.')}` + `|h${p.hand.length}|d${p.deck.length}|r${p.resources.length}|f${p.resources.filter(r => r.faceUp).map(r => r.card.id + (r.exhausted && !noPay ? 'x' : '')).join('.')}|${p.hero.flipped ? 'F' : ''}`;
    return allPl(s).map(side).join('#') + '#' + (s.pe || []).filter(m => m.k !== 'playedCard').length + '#' + (s.gameOver ? 1 : 0) + '#' + (s.battle ? s.battle.att + '>' + s.battle.def : '') + (s.agm ? agmSig(s) : '');   // Kampf: "aus dem Kampf entfernen" ist eine Wirkung
}
// Sofort-Verbündete (Instant Ally: Tristan Rapidstrike, Bhenn Checks-the-Sky, Katoka Dreadblade …) sind wie Sofort-Fähigkeiten
// mit Körper: ihr Effekt wirkt vor allem im Zug des Gegners (abfangen, erschöpfen vor dem Angriff, Schaden). Im eigenen Zug spielt
// die KI sie deshalb nicht – gespielt werden sie im Gegnerzug (respondOptions), notfalls am Ende des Gegnerzugs als Körper.
// Ausnahmen: Lethal (vor aiUseless geprüft), volle Hand (sonst Abwurf) und Karten mit eigenem Effekt im eigenen Zug
// ("If it's your turn …", Katoka) – dort entscheidet die Bewertung.
function aiInstantAlly(c) { const d = c && CARDS[c.id]; return !!(d && d.type === 'Ally' && d.instant); }
function aiHoldInstantAlly(s, act, pid) {
    if (act.type !== 'PLAY_CARD' || act.gyUid || s.activePlayer !== pid || aiOld(pid, 'instally')) return false;
    const p = getPlayer(s, pid), c = p.hand[act.handIdx];
    if (!aiInstantAlly(c) || /\bif it'?s your turn\b/i.test(CARDS[c.id].text || '')) return false;
    if (FX[c.id] && FX[c.id].retreat && !FX[c.id].aiRespond) return false;                     // Rückzug (Abenteuermodus): Kampfschrei jeden Zug nutzen
    return p.hand.length <= maxHandSize(s, p);
}
// Rak Skyfury (Nutzer 08.12.2026): als 1/1 für 1 wertlos, seine Stärke ist "ready your hero and a Weapon". Im eigenen Zug nur ausspielen,
// wenn der Held erschöpft ist und eine Waffe trägt, danach genug Ressourcen zum erneuten Zuschlagen bleiben und der zweite Angriff
// etwas bringt (gegnerischer Held erleidet Schaden oder ein gegnerischer Verbündeter stirbt). Sonst zurückhalten.
// Ausnahmen: Lethal (vor aiUseless geprüft) und volle Hand.
function aiHoldRak(s, sim, act, pid) {
    if (act.type !== 'PLAY_CARD' || act.gyUid || s.activePlayer !== pid) return false;
    const p = getPlayer(s, pid), c = p.hand[act.handIdx];
    if (!c || c.id !== 257 || p.hand.length > maxHandSize(s, p)) return false;
    if (!p.hero.exhausted || !p.hero.weapons.length) return true;
    const sp = getPlayer(sim, pid), opp = getOpponent(sim, pid);
    if (sp.hero.exhausted || !sp.hero.weapons.some(w => !w.exhausted && getReadyRes(sp) >= strikeCost(sim, sp, w))) return true;
    const hp0 = opp.hero.damage || 0, al0 = opp.allies.map(a => a.uid);
    for (const a of getAttackActions(sim, pid)) {
        if (a.attackerUid !== sp.hero.uid) continue;
        const r = simApply(sim, a, pid); if (!r) continue;
        const o = getOpponent(r, pid);
        if (r.gameOver && r.winner === pid) return false;
        if ((o.hero.damage || 0) > hp0 || al0.some(u => !o.allies.some(x => x.uid === u))) return false;
    }
    return true;
}
// Angriff mit 0 ATK, der außer dem Erschöpfen nichts bewirkt (kein Auslöser beim Angriff, kein Schaden): nie wählen. Geprüft wird
// ohne Beschützen – sonst sah die Suche nur "Mensch lässt durch, 0 Schaden" bzw. hielt den Abfang durch einen bereiten Protector
// für Gewinn. Nutzer 27.12.2026: feindlicher Held mit 0 ATK griff jede Runde an, auch in einen bereiten Beschützer (3 Schaden),
// und mit Duty Bound stand er danach erschöpft statt als Protector bereit
function aiZeroAttack(s, act, pid) {
    if (act.type !== 'ATTACK' || aiOld(pid, 'zeroatk')) return false;
    const att = findCharacter(s, act.attackerUid); if (!att || atkOf(s, att, { attacking: true }) > 0) return false;
    const c = cloneState(s); addPE(c, pid, { k: 'noProtectOpp' });
    const base = cloneState(c), sim = simApply(c, act, pid); if (!sim) return false;
    const b = findCharacter(base, act.attackerUid), x = findCharacter(sim, act.attackerUid);
    if (b) b.exhausted = true;
    // Schaden am Angreifer selbst ist keine Wirkung, sondern ein Nachteil (Nutzer 27.12.2026: Held mit 0 ATK griff Mias the Putrid 1/1 an
    // und nahm nur 1 Schaden – vorher galt das als "etwas bewirkt")
    if (b && x) b.damage = x.damage;
    // Merker des Kampfs selbst (angegriffen, wer wen getroffen hat) sind keine Wirkung – bei Angreifer und Verteidiger in beiden Ständen entfernen
    const REC = new Set(['attacked', 'dealtDmg', 'dealtDt', 'hitBy']);
    for (const st of [base, sim]) {
        for (const u of [act.attackerUid, act.defenderUid]) { const ch = findCharacter(st, u); if (ch && ch.tm) ch.tm = ch.tm.filter(m => !(m.turn === st.turn && REC.has(m.k))); }
        st.pe = (st.pe || []).filter(m => !(m.turn === st.turn && m.k === 'allyHitHero'));
    }
    return aiStateSig(base) === aiStateSig(sim);
}
function aiUseless(s, sim, act, pid) {
    if (!sim || !act) return false;
    if (aiHoldInstantAlly(s, act, pid)) return true;
    if (aiHoldRak(s, sim, act, pid)) return true;
    if (aiQuestWait(s, sim, act, pid)) return true;
    if (act.type === 'COMPLETE_QUEST' && !act.qpid) { const r = getPlayer(s, pid).resources[act.resIdx], f = r && FX[r.card.id]; if (f && f.questSkip && f.questSkip(s, pid)) return true; }
    if (aiZeroAttack(s, act, pid)) return true;
    if (act.type === 'ACTIVATE') { const a = cloneState(s), src = findCharacter(a, act.srcUid), b = findCharacter(sim, act.srcUid); if (src && b) src.exhausted = b.exhausted; return aiStateSig(a) === aiStateSig(sim); }
    if (act.type === 'PLAY_CARD') { const c = getPlayer(s, pid).hand[act.handIdx]; if (!c || c.type !== 'Ability' || CARDS[c.id].ongoing || /\b(reveal|look at|search)\b/i.test(CARDS[c.id].text || '')) return false;
        // Hand: die gespielte Karte fehlt danach – in einer Kopie ebenfalls entfernen
        const a = cloneState(s); getPlayer(a, pid).hand.splice(act.handIdx, 1);
        return aiStateSig(a, null, true) === aiStateSig(sim, null, true); }
    return false;
}
// Ermöglicher: ein Anhang, der eine Kraft erst nutzbar macht (Ziel "with an attachment"). Die Kraft allein sieht die Suche erst
// eine Ebene später, und den Anhang auf einen gegnerischen Ally bewertet sie für sich schlecht – so fand sie Rembas Plan nie.
// Ergebnis: [{ first: Anhang-Aktion, state: Zustand nach Anhang + bester neuer Kraft }]
function enablerPlans(s, pid, legal) {
    const sig = a => a.srcUid + '|' + a.key + '|' + JSON.stringify(a.targets || []);
    const before = new Set(legal.filter(a => a.type === 'ACTIVATE').map(sig));
    const out = [];
    for (const a of legal) {
        if (a.type !== 'PLAY_CARD' || !aiTimeLeft()) continue;
        const c = getPlayer(s, pid).hand[a.handIdx]; if (!c || !c.attach) continue;
        const ns = simApply(s, a, pid); if (!ns) continue;
        let best = null;
        for (const b of getLegalActions(ns, pid)) {
            if (b.type !== 'ACTIVATE' || before.has(sig(b))) continue;
            const ns2 = simApply(ns, b, pid); if (!ns2) continue;
            const v = evaluateState(ns2, pid); if (!best || v > best.v) best = { v, state: ns2 };
        }
        if (best) out.push({ first: a, state: best.state });
        if (out.length >= 3) break;
    }
    return out;
}
// "Must attack if able" (Lynda Steele, Mocking Blow, Curse of Frenzy …): solange ein Pflichtangriff möglich ist, darf der
// Zugspieler bei leerer Kette nicht passen (CR 600.2). Die Suche vergleicht aber auch "Nichtstun" – fand sie den Angriff
// schlecht, wollte die CPU den Zug beenden, das Zugende wurde abgelehnt, und sie fragte endlos neu (Lynda Steele im Zugende-Fenster).
function aiForcedAttack(state, pid, dec) {
    if ((dec && dec.action) || !state || state.gameOver || !canActMain(state, pid) || !mustAttack(state, pid).length) return dec;
    let best = null, bv = -Infinity;
    for (const a of getAttackActions(state, pid)) {
        const sim = simApply(state, a, pid), v = sim ? evaluateState(sim, pid) : -Infinity;
        if (!best || v > bv) { best = a; bv = v; }
    }
    return best ? { action: best, score: bv, reason: best.desc } : dec;
}
// Feste Abläufe statt Suche (AI_SCRIPT in engine.js, Dungeon)
function aiScripted(s, pid) { for (const f of AI_SCRIPT) { const d = f(s, pid); if (d !== undefined) return d; } return undefined; }
function searchBestAction(state, playerId, difficulty = 'normal') {
    if (_aiTurnDepth || difficulty === 'easy') return searchBestActionFair(state, playerId, difficulty);
    if (state) aiComboLabApply(state, playerId);                                                  // Labor außerhalb des Zeitlimits
    const t0 = performance.now(), key = state && state.logId ? state.logId + '|' + state.turn + '|' + playerId : null;
    if (!key || AI_TURN.key !== key) { AI_TURN.key = key; AI_TURN.used = 0; }
    if (AI_TURN.used >= AI_TURN_MS * AI_TIME.k) {                                                             // Zug aufgebraucht: schnelle KI
        try { return fastAiAction(state, playerId, 15); } finally { AI_TURN.used += performance.now() - t0; }
    }
    _aiHardEnd = t0 + Math.max(0, Math.min(AI_DECIDE_MS * AI_TIME.k, AI_TURN_MS * AI_TIME.k - AI_TURN.used)); _aiTurnDepth++;
    try { return searchBestActionFair(state, playerId, difficulty); }
    finally { _aiTurnDepth--; _aiHardEnd = Infinity; AI_TURN.used += performance.now() - t0; }
}
function searchBestActionFair(state, playerId, difficulty) { return aiFairRun(state, playerId, () => { const sc = aiScripted(state, playerId); if (sc !== undefined) return sc; return aiForcedAttack(state, playerId, searchBestActionCore(state, playerId, difficulty)); }); }
// Detail-Log: bewertete Finalisten, wenn die Suche "Zug beenden" wählte (searchBestAction liefert dann null)
let AI_LAST_PASS = null;
function searchBestActionCore(state, playerId, difficulty = 'normal') {
    AI_LAST_PASS = null;
    if (difficulty !== 'easy') aiComboLabApply(state, playerId);   // Combo-Labor: einmal je Deckliste (meist schon beim Spielstart im Hintergrund gerechnet)
    let legal = getLegalActions(state, playerId);
    if (legal.length === 0) return null;
    const legal0 = legal;
    const oppPid = getOpponent(state, playerId).id;
    _aiDeadline = aiDl(Math.min((AI_BUDGET[difficulty] || 1200) * AI_TIME.k, aiHardLeft() * 0.35));
    // Ressource zuerst und nach eigener Regel (ob überhaupt und welche Karte) – nicht über die Bewertung
    if (difficulty !== 'easy') {
        const ra = chooseResourceAction(state, playerId, legal);
        if (ra) return { action: ra, score: 0, reason: ra.desc };
        legal = legal.filter(a => a.type !== 'PLACE_RESOURCE');
        if (!legal.length) return null;
    }
    legal = aiDistinct(state, legal);
    // Lethal durch mehrere Angriffe zuerst prüfen – sonst kann die Zeit schon beim Bewerten der Einzelaktionen ablaufen
    // und der Angriffsplan unten wird gar nicht mehr betrachtet (fand die Suche nach dummen Fehlern: "Lethal verpasst")
    if (difficulty !== 'easy') for (const pl of attackPlans(state, playerId)) if (pl.state.gameOver && pl.state.winner === playerId) return { action: pl.first, score: 99999, reason: 'Lethal (Angriffsplan): ' + pl.first.desc };
    if (difficulty !== 'easy') { const bl = burnLethal(state, playerId, true); if (bl) return { action: bl, score: 99999, reason: 'Lethal (Schadensfolge): ' + bl.desc }; }
    if (difficulty !== 'easy') { const qd = questDiscardFirst(state, playerId, legal); if (qd) return qd; }   // Cenarion Thicket + Abwurf vor allem anderen
    // Combo-CPU: laufenden Combo-Plan fortsetzen, solange der Zustand dem geplanten entspricht (aiComboContinue)
    if (difficulty !== 'easy' && !aiOld(playerId, 'combo')) { const cc = aiComboContinue(state, playerId, legal0); if (cc) return cc; }
    const scored = [];
    for (const act of legal) {
        const sim = simApply(state, act, playerId);
        if (!sim) continue;
        if (sim.gameOver && sim.winner === playerId) return { action: act, score: 99999, reason: 'Lethal: ' + act.desc };
        if (aiUseless(state, sim, act, playerId)) continue;                                // wirkungslos: nie wählen
        scored.push({ act, sim, score: evaluateState(sim, playerId) });
    }
    if (!scored.length) { const cd = difficulty !== 'easy' && !aiOld(playerId, 'combo') && aiComboDecide(state, playerId, difficulty, null); return cd || null; }   // nur "wirkungslose" Karten: vielleicht Combo-Treibstoff
    if (difficulty === 'easy') {   // zufällig, aber nie die letzte Karte ziehen
        const p0 = getPlayer(state, playerId), ok = p0.deck.length ? scored.filter(x => aiDeckRisk(x.sim, getPlayer(x.sim, playerId), true) < AI_DECK_OWN[0]) : scored;
        if (!ok.length) return null;
        const it = ok[Math.floor(Math.random() * ok.length)]; return { action: it.act, score: 0, reason: it.act.desc }; }
    scored.sort((a, b) => b.score - a.score);
    const big = difficulty === 'hard' || difficulty === 'expert';
    const beamWidth = big ? 5 : 3;
    const maxDepth = big ? 3 : 2;
    const width2 = big ? 20 : 12, finalists = big ? 6 : 4, threatN = big ? 8 : 5;
    const stay = () => ({ state: cloneState(state), firstAction: null, score: evaluateState(state, playerId) });
    let beam = scored.slice(0, beamWidth + 2).map(x => ({ state: x.sim, firstAction: x.act, score: x.score }));
    beam.push(stay());
    // Angriffspläne (mehrere Angriffe hintereinander) als eigene Kandidaten – der Gegnerzug wird unten mitbewertet
    if (aiTimeLeft()) for (const pl of attackPlans(state, playerId)) beam.push({ state: pl.state, firstAction: pl.first, score: evaluateState(pl.state, playerId), plan: true });
    // Ermöglicher-Pläne (Anhang → neue Kraft, z. B. Power Word: Shield auf gegnerischen Ally → Remba übernimmt ihn): beide Schritte zusammen
    if (aiTimeLeft()) for (const pl of enablerPlans(state, playerId, legal)) beam.push({ state: pl.state, firstAction: pl.first, score: evaluateState(pl.state, playerId), plan: true });
    // Cenarion Thicket, dann Abwurf (questDiscardPlans) – bleibt unten auf jeden Fall unter den Finalisten
    const qPlans = difficulty === 'easy' ? [] : questDiscardPlans(state, playerId, legal).map(pl => ({ state: pl.state, firstAction: pl.first, score: evaluateState(pl.state, playerId), plan: true }));
    beam.push(...qPlans);
    for (let d = 1; d < maxDepth; d++) {
        const cands = beam.slice();
        for (const it of beam) {
            if (it.state.gameOver || !it.firstAction || !aiTimeLeft()) continue;
            // die vielversprechendsten statt der ersten Aktionen weiterverfolgen; Ressourcen regelt chooseResourceAction
            const acts = quickOrder(it.state, playerId, aiDistinct(it.state, getLegalActions(it.state, playerId).filter(a => a.type !== 'PLACE_RESOURCE' && !aiHoldInstantAlly(it.state, a, playerId))), width2);
            for (const act of acts) { const ns = simApply(it.state, act, playerId); if (!ns) continue; cands.push({ state: ns, firstAction: it.firstAction, score: evaluateState(ns, playerId) }); }
        }
        cands.sort((a, b) => b.score - a.score);
        beam = cands.slice(0, beamWidth);
        if (!beam.some(b => !b.firstAction)) beam.push(stay());
    }
    let best = null; const results = [];
    if (!beam.slice(0, finalists).some(b => !b.firstAction)) beam.splice(Math.min(beam.length, finalists - 1), 0, stay());   // Nichtstun immer als Vergleich
    for (const qp of qPlans) if (!beam.slice(0, finalists).some(b => b.firstAction === qp.firstAction)) beam.splice(0, 0, qp);   // Quest + Abwurf immer im Vergleich
    // Gleiche Vorausschau für alle Finalisten: lief das Zeitbudget hier ab, bekam der zuletzt geprüfte (meist "Zug beenden") nur einen
    // abgebrochenen Gegnerzug – sah harmlos aus und gewann. So passte die CPU mit 5 bereiten Angreifern (Holy Combo 2: Nichtstun +7,9
    // statt −12,0 bei voller Rechnung). Der Gegnerzug ist auf simulateOppTurn-Schritte begrenzt; AI_FINAL_MS nur als Notbremse
    const finEnd = aiDl(Math.min(AI_FINAL_MS, aiHardLeft() * 0.5)), finT0 = performance.now(), finN = Math.max(1, Math.min(finalists, beam.length));
    if (!aiOld(playerId, 'fairfinal')) _aiDeadline = finEnd;
    // Gegnerzug je Finalist: (a) ein ganzer gieriger Zug mit mehreren Aktionen, (b) die schlimmste Einzelaktion. Früher zählte nur
    // das Schlechtere (min) – die CPU spielte dadurch übervorsichtig. Jetzt: gieriger Zug, nur zum Teil (AI_PESS) Richtung
    // schlimmster Einzelaktion gezogen; ein tödlicher Konter bleibt dadurch klar sichtbar. Mit fairer Sicht in mehreren Welten
    // (verschiedene geschätzte Gegnerhände, AI_WORLDS) gemittelt – kein Zug, der nur gegen eine bestimmte Hand gut ist
    const worlds = AI_VIEW && AI_VIEW.pid === playerId && aiHardLeft() > AI_ONEWORLD_MS ? (AI_WORLDS[difficulty] || 1) : 1, pess = aiOld(playerId, 'pess') || aiOmni(state, playerId) ? 1 : AI_PESS;
    for (const [fi, it] of beam.slice(0, finalists).entries()) {
        if (!aiOld(playerId, 'fairfinal') && finEnd < Infinity) _aiDeadline = finT0 + (finEnd - finT0) * (fi + 1) / finN;
        let sum = 0, wsum = 0;
        for (let w = 0; w < worlds; w++) {
            const s = cloneState(it.state);
            if (w > 0) aiDeterminize(s, playerId, AI_VIEW.seed + 7919 * w);
            if (!s.gameOver) advanceTurn(s, true);
            if (s.gameOver) { const v = evaluateState(s, playerId); sum += v; wsum += v; continue; }
            const turn = simulateOppTurn(cloneState(s), oppPid);
            // Blatt: kommt danach mein Zug (1 gegen 1), sind meine Allies dann wieder bereit (allyVal, s._readyNext)
            const leaf = st => { if (aiOld(playerId, 'leafready') || nextPid(st, oppPid) !== playerId) return evaluateState(st, playerId); st._readyNext = playerId; try { return evaluateState(st, playerId); } finally { delete st._readyNext; } };
            const tv = leaf(turn); let worst = tv;
            const threat = aiDistinct(s, getLegalActions(s, oppPid)).filter(a => a.type === 'ATTACK' || a.type === 'PLAY_CARD').slice(0, threatN);
            for (const oa of threat) { const os = simApply(s, oa, oppPid); if (!os) continue; const v = leaf(os); if (v < worst) worst = v; }
            sum += tv - pess * (tv - worst); wsum += worst;
        }
        const score = sum / worlds, worst = wsum / worlds;
        results.push({ action: it.firstAction, score, worst, now: it.score, reason: it.firstAction ? it.firstAction.desc : tr('Zug beenden') });
    }
    // Rausch-Toleranz: Unterschiede unter 1 Punkt in der Vorausschau sind Rauschen der Gegner-Simulation. Unter allen Kandidaten
    // nahe am besten zählt die jetzige Lage – wie ein Mensch (Healing Touch heilte sonst einen Unverletzten, Boris flippte für
    // 1 Heilung, Piana heilte niemanden; bei sicherem Verlust hofft man so auf einen Fehler des Gegners)
    const top = Math.max(...results.map(r => r.score));
    // Ohne weitere Ressource ist alles verloren (L34: jede Option −1000000)? Dann prüfen, ob eine zusätzliche Ressource den Sieg in
    // diesem Zug bringt – eigenes Zeitfenster, die Suche oben ist schon fertig. Nur hier, weil die Prüfung teuer ist (je Angriff ~20 ms)
    if (difficulty !== 'easy' && Math.max(...results.map(r => r.worst)) <= AI_LOSS + 1) {
        _aiDeadline = aiDl(AI_RESLETHAL_MS);
        const rl = resourceLethal(state, playerId, legal0);
        if (rl) return { action: rl, score: 99999, reason: 'Ressource für Lethal: ' + rl.desc };
    }
    const near = results.filter(r => r.score >= top - (top > AI_LOSS + 1 && top < 99999 ? 1 : 0));
    best = near.sort((a, b) => b.now - a.now || b.score - a.score)[0] || null;
    best = aiEaseOff(state, playerId, difficulty, results, best);
    // Ziel verfeinern: unter den Geschwister-Varianten (gleiche Karte/Kraft, gleiches X und gleicher Modus, nur andere Ziele) zählt die
    // jetzige Lage – die Vorausschau entscheidet, ob gespielt wird, nicht worauf (Boris heilte sonst einen Unverletzten statt sich)
    if (best && best.action && best.action.targets && (best.action.type === 'PLAY_CARD' || best.action.type === 'ACTIVATE')) {
        const a = best.action, same = b => b.type === a.type && b.handIdx === a.handIdx && b.srcUid === a.srcUid && b.key === a.key && b.x === a.x && b.mode === a.mode && b.gyUid === a.gyUid;
        const sib = scored.filter(x => same(x.act)).sort((p, q) => q.score - p.score)[0], mine = scored.find(x => x.act === a);
        if (sib && mine && sib.act !== a && sib.score > mine.score + 0.01) best = { ...best, action: sib.act, reason: sib.act.desc };
    }
    // Detail-Log (gamelog.js): die bewerteten Finalisten (Vorausschau-Wert und jetzige Lage) mitgeben
    const alts = results.map(r => ({ d: String(r.reason || ''), s: Math.round(r.score * 100) / 100, now: Math.round(r.now * 100) / 100 })).sort((a, b) => b.s - a.s);
    if (best && best.action) best.alts = alts; else AI_LAST_PASS = alts;
    const qb = questBeforeDiscard(state, playerId, best);                                   // Abwurf gewählt: erst Cenarion Thicket
    if (qb) return { action: qb, score: best.score, reason: 'Quest vor Abwurf: ' + qb.desc, alts };
    const normal = (best && best.action) ? best : aiOwnTurnQuest(state, playerId, legal0);
    // Combo-CPU: tiefere Suche über die Combo-Karten; ihr Plan ersetzt die normale Wahl nur, wenn er bis nach dem Gegnerzug besser ist
    if (!aiOld(playerId, 'combo')) { const cd = aiComboDecide(state, playerId, difficulty, normal); if (cd) { cd.alts = alts; return cd; } }
    return normal;
}

// Schnelle KI für Simulationen: Ressource legen (Heuristik), dann gierig die
// beste Aktion nach einem Zug Vorausschau – nur wenn sie die Lage verbessert.
function fastAiAction(state, pid, maxCands = 40) { return aiFairRun(state, pid, () => { const sc = aiScripted(state, pid); if (sc !== undefined) return sc; return aiForcedAttack(state, pid, fastAiActionCore(state, pid, maxCands)); }); }
// Buff/Waffe, dann Angriff (Block-7-Bericht 20.12.2026: Malice from Beyond „Your hero has +3 ATK and Stealth this turn“ 198-mal im Deck,
// nie gespielt): die schnelle KI schaut nur eine Aktion voraus – ein ATK-Bonus für diesen Zug ist allein wertlos, erst der Angriff
// danach bringt etwas. Gewinnt eine Aktion angriffsbereite ATK (aiAttackPower: je möglichem Angreifer die ATK beim Angriff), zählt
// zusätzlich der beste Angriff bzw. Angriffsplan im Zustand danach. Ergebnis: Bewertung oder -Infinity.
function aiAttackPower(s, pid) {
    const m = new Map();
    // Held: dazu die beste Waffe, deren Schlag jetzt bezahlbar ist (strikeOptions prüft bereite Ressourcen gegen die Schlagkosten) –
    // eine gerade gespielte Waffe zählt also nur, wenn nach dem Ausspielen noch genug Ressourcen für den Schlag übrig sind (Nutzer 20.12.2026)
    const hero = getPlayer(s, pid).hero, wAtk = () => strikeOptions(s, pid).reduce((mx, w) => Math.max(mx, weaponAtk(s, w, { attacking: true })), 0);
    for (const a of getAttackActions(s, pid)) { const x = findCharacter(s, a.attackerUid); if (x && !m.has(x.uid)) m.set(x.uid, Math.max(0, atkOf(s, x, { attacking: true }) + (x.uid === hero.uid ? wAtk() : 0))); }
    let n = 0; for (const v of m.values()) n += v; return n + 1;   // +1: 0 bleibt vom „noch nicht berechnet“ unterscheidbar
}
function aiBuffThenAttack(s, sim, pid, pow0) {
    if (!sim || sim.gameOver || sim.pending || aiAttackPower(sim, pid) <= pow0) return -Infinity;
    let v = -Infinity;
    for (const a of getAttackActions(sim, pid).slice(0, 8)) {
        const ns = simApply(sim, a, pid); if (!ns) continue;
        if (ns.gameOver && ns.winner === pid) return Infinity;
        v = Math.max(v, evaluateState(ns, pid));
    }
    for (const pl of attackPlans(sim, pid)) v = Math.max(v, evaluateState(pl.state, pid));
    return v;
}
function fastAiActionCore(state, pid, maxCands = 40) {
    const legal = getLegalActions(state, pid);
    if (!legal.length) return null;
    const ra = chooseResourceAction(state, pid, legal);   // gleiche Ressourcen-Regel wie die große Suche
    if (ra) return { action: ra, reason: ra.desc };
    const bl = burnLethal(state, pid, false); if (bl) return { action: bl, reason: 'Lethal (Schadensfolge)' };
    const base = evaluateState(state, pid);
    let best = null, bv = base + 0.5, pow0 = null;
    const cands = aiDistinct(state, legal.filter(a => a.type !== 'PLACE_RESOURCE'));
    for (const act of cands.length > maxCands ? cands.slice(0, maxCands) : cands) {
        const sim = simApply(state, act, pid);
        if (!sim) continue;
        if (sim.gameOver && sim.winner === pid) return { action: act, reason: 'Lethal' };
        if (aiUseless(state, sim, act, pid)) continue;
        let v = evaluateState(sim, pid);
        if (act.type !== 'ATTACK') v = Math.max(v, aiBuffThenAttack(state, sim, pid, pow0 || (pow0 = aiAttackPower(state, pid))));
        if (v > bv) { bv = v; best = act; }
    }
    // Mehrere Angriffe zusammen können besser sein als jeder einzelne (Protector erschöpfen, dann durch)
    for (const pl of attackPlans(state, pid)) {
        const v = evaluateState(pl.state, pid);
        if (v > bv) { bv = v; best = pl.first; }
    }
    return best ? { action: best, score: bv, reason: best.desc } : aiOwnTurnQuest(state, pid, legal, base);
}
// Quests, die nur im eigenen Zug gehen („On your turn:“, „[Basic]“): alle anderen schließt die KI am Zugende des Gegners ab
// (respondOptions – die Ressourcen werden danach ohnehin bereit), diese hier also nie (Meta-Deck-Simulation 18.12.2026: The Caverns
// of Time und The Root of All Evil 0 von 92-mal). Darum beim Passen mit übrigen Ressourcen, wenn die Belohnung kaum etwas kostet –
// das Erschöpfen zählt in der Bewertung, die Ressource wird aber im nächsten eigenen Zug wieder bereit.
function aiQuestOwnTurnOnly(c) { const t = (CARDS[c.id] || {}).text || '', i = t.search(/Pay \(\d+\) to complete this quest/i); return i > 0 && /your turn|\[Basic\]/i.test(t.slice(0, i)); }
function aiOwnTurnQuest(s, pid, legal, base = evaluateState(s, pid)) {
    if (aiOld(pid, 'ownquest')) return null;
    const p = getPlayer(s, pid);
    for (const act of legal) {
        if (act.type !== 'COMPLETE_QUEST' || act.qpid) continue;
        const r = p.resources[act.resIdx]; if (!r || !aiQuestOwnTurnOnly(r.card)) continue;
        const sim = simApply(s, act, pid); if (!sim || aiUseless(s, sim, act, pid)) continue;
        const v = evaluateState(sim, pid);
        if (v >= base - 0.3) return { action: act, score: v, reason: act.desc + ' (geht nur im eigenen Zug)' };
    }
    return null;
}

// ---------------------------------------------------------------- Combo-CPU (Nutzer 18.12.2026)
// Combo-Decks gewinnen über viele Karten in einem Zug: "this turn"-Rabatte, Payoffs, die mitzählen, was in diesem Zug schon gespielt
// wurde (Kalecgos: (3) weniger je Fähigkeit), Motoren, die bei jeder gespielten Karte einer Art auslösen (Cerrik Blooddawn wird bereit,
// Dannon Spellsurge +2 ATK), Quest-Ketten (The Rider of Frost). Die normale Suche (Tiefe 2) sieht davon nichts: eine Fähigkeit mit X = 0
// ist für sie wirkungslos, Kalecgos für 21 nie bezahlbar, die Reihenfolge (Rabatt zuerst, Angriff nach den Fähigkeiten) zufällig.
// 1. aiComboProfile liest beim Spielstart die Deckliste (Kartentexte) und gibt jeder Karte ihre Rolle: payoff (zählt Karten einer Art in
//    diesem Zug), engine (löst bei jeder Karte der Art aus), enabler (Rabatt in diesem Zug, Ressourcen bereit machen, aus dem Friedhof
//    spielen) und fuel (billige Karten der Art, X-Kosten, Ersatzkosten, Karten, die eine Karte ziehen). Stärke je Art aus Payoffs/Motoren
//    und Treibstoff im Deck.
// 2. Combo-Teile werden gehalten: nicht als Ressource (resourceKeepValue), kein Mulligan wegen hoher Grundkosten (aiComboEffCost).
// 3. aiComboDecide sucht im eigenen Zug tiefer (Strahlsuche über ganze Zugfolgen, auch "wirkungslose" Treibstoff-Karten) und vergleicht
//    das Zugende samt Gegnerzug mit der normalen Wahl; gewinnt der Plan, spielt die CPU ihn Schritt für Schritt (AI_COMBO_RUN).
// aiOld(pid, 'combo') = alte CPU (Messung mit bin/metasim.js --decks … --ab paired|mirror).
const AI_COMBO_NOUN = '(abilit(?:y|ies)|all(?:y|ies)|cards?|quests?|equipment|weapons?|armors?|items?)';
const AI_COMBO_RE = {
    // "for each (other) ability you('ve) played this turn" (Kalecgos, Sudden Shot, Rain of Arrows)
    count: new RegExp('\\bfor each (?:other )?(?:non-?ongoing )?(?:\\[?\\w+\\]? )?' + AI_COMBO_NOUN + '\\b[^.]*?\\byou(?:\'ve| have)? (?:played|completed)\\b[^.]*?\\bthis turn', 'i'),
    // "If you('ve) played an ability this turn" (Forces of Jaedenar, Goetia, Arcane Foresight, Lady Sira'kess: "three or more Frost … cards")
    cond: new RegExp('\\bif you(?:\'ve| have)? (?:played|completed) (?:an?|another|two or more|three or more|\\w+ or more) (?:other )?(?:non-?ongoing )?(?:\\[?\\w+\\]? )?(?:and/or \\[?\\w+\\]? )?' + AI_COMBO_NOUN + '\\b[^.]*?\\bthis turn', 'i'),
    // Motoren: "When you play an ability" (Cerrik, Dannon, Kyria, Kalecgos), "When you complete a quest"
    engine: new RegExp('\\bwhen(?:ever)? you (?:play|complete) (?:an?|your first|another) (?:non-?ongoing |nonongoing )?(?:\\[?\\w+\\]? )?(?:or \\[?\\w+\\]? )?' + AI_COMBO_NOUN + '\\b', 'i'),
    faceUp: /\bwhen(?:ever)? you place a resource face up\b/i,
    enters: /\bwhen (?:this or )?another [^.]*?\ball(?:y|ies) enters? play under your control/i,
    // Rabatte in diesem Zug: "You pay (1) less to play abilities this turn", "… to complete your next quest this turn"
    less: new RegExp('\\byou pay \\((\\d+)\\) less to (play|complete) (?:abilities|allies|quests|cards|equipment|your next [^.]*?' + AI_COMBO_NOUN + ')[^.]*?\\bthis turn', 'i'),
    questLess: /\byou pay \((\d+)\) less to complete quests\b/i,
    ready: /\bready (?:up to )?(?:a|an|one|two|three|four|five|\d+|x|all)?\s*(?:of )?(?:the )?(?:face-up )?resources?\b/i,
    recur: new RegExp('\\bplay (?:target|an?) (?:\\w+ )?' + AI_COMBO_NOUN + '[^.]*?from your graveyard this turn|\\bcomplete quests from (?:your graveyard|the top of your deck)', 'i'),
    selfRed: /\byou pay \((\d+)\) less to play [^.]*?\bfor each (?:other )?(?:non-?ongoing )?(\w+)/i,
    win: /\byou win the game\b/i,
    draw: /\bdraw (?:a|one|two|three|\d+) cards?\b/i,
    alt: /\brather than pay\b/i,
};
// Art einer Combo aus dem Hauptwort des Kartentexts
function aiComboKindOf(w) {
    w = String(w || '').toLowerCase();
    if (w.startsWith('abilit')) return 'Ability';
    if (w.startsWith('all')) return 'Ally';
    if (w.startsWith('quest')) return 'Quest';
    if (/^(equipment|weapon|armor|item)/.test(w)) return 'Equipment';
    if (w.startsWith('card')) return 'Card';
    return null;
}
// Gehört Karte c zur Art k (zählt sie für Payoffs/Motoren dieser Art)?
function aiComboIsKind(k, c) {
    if (!c) return false;
    if (k === 'Ability') return c.type === 'Ability';
    if (k === 'Ally') return c.type === 'Ally';
    if (k === 'Quest') return c.type === 'Quest';
    if (k === 'Equipment') return c.type === 'Weapon' || c.type === 'Armor' || c.type === 'Item';
    if (k === 'FaceUp') return isQuestish(c) || c.type === 'Location';
    if (k === 'Card') return !isQuestish(c) && c.type !== 'Location' && c.type !== 'Hero';
    return false;
}
const AI_COMBO_CACHE = {};
const AI_COMBO_MIN = 0.4;   // ab dieser Stärke gilt ein Deck als Combo-Deck
// Mindest-Kern einer Art (Gewicht starker Payoffs und Motoren): Browser-Combo-Test 18.12.2026 – Decks, deren Profil nur aus Rabatten und
// bedingten Payoffs bestand (Bunnies: Quest-Rabatte, bounce: Forces of Jaedenar), gewannen mit Combo-CPU 20 bzw. 40 % gegen die alte
const AI_COMBO_CORE = 3;
// Kartentext-Merkmale je Karten-ID einmal bestimmen (Bewertung läuft tausendfach): copy = "copy it" (Kalecgos), reready = "ready this ally" (Cerrik)
const AI_COMBO_TXT = { copy: /\bcopy it\b/i, reready: /\bready this ally\b/i }, _aiComboTxt = {};
function aiComboTextHas(id, k) { const key = id + ':' + k; if (!(key in _aiComboTxt)) _aiComboTxt[key] = AI_COMBO_TXT[k].test(aiComboText(CARDS[id])); return _aiComboTxt[key]; }
function aiComboText(c) {   // Klammern samt verschachtelter Kosten weg ("(Haste: You pay (2) less …)"), Kosten wie (1)/(X) bleiben
    const t = String((c && c.text) || '').replace(/<p>/g, ' '); let out = '', d = 0, buf = '';
    for (const ch of t) {
        if (ch === '(') { d++; buf += ch; continue; }
        if (d) { buf += ch; if (ch === ')' && !--d) { out += /^\((?:\d+|X)\)$/.test(buf) ? buf : ' '; buf = ''; } continue; }
        out += ch;
    }
    return (out + (d ? ' ' : '')).replace(/\s+/g, ' ');
}   // Erinnerungstext weg, Kosten wie (1) bleiben
// lab: Paare aus dem Combo-Labor (aiComboLab) – ein Motor im Spiel mit mindestens AI_LAB.fan Partnern einer Art zählt wie ein erkannter Motor
function aiComboProfile(heroId, cards, lab) {
    const ids = (cards || []).filter(id => CARDS[id]);
    if (ids.length < 10) return null;
    const key = heroId + ':' + ids.slice().sort((a, b) => a - b).join(',') + (lab ? ':L' + lab.length : '');
    if (key in AI_COMBO_CACHE) return AI_COMBO_CACHE[key];
    const cnt = {}; ids.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
    const roles = {}, kinds = {};
    const K = k => kinds[k] || (kinds[k] = { payoff: 0, engine: 0, enabler: 0, fuel: 0, w: 0, core: 0 });
    // Gewicht je Kopie: starker Payoff (zählt mit, eigene Senkung) 1,5, bedingter Payoff ("If you played …") 0,5, Motor 1, Ermöglicher 0,5
    // core: nur starke Payoffs und Motoren – Rabatte und bedingte Payoffs allein machen kein Combo-Deck (Bunnies: 14 Quest-Rabatte, kein Quest-Payoff)
    const role = (id, r, k, n, w) => { const o = roles[id] || (roles[id] = {}); if (!o[r]) { o[r] = k; K(k)[r] += n; K(k).w += n * w; if (r === 'engine' || w >= 1.5 || id === heroId) K(k).core += n * Math.max(w, id === heroId ? 1 : 0); } };   // Held: immer im Spiel, sein Text ist der Plan (The Rider of Frost)
    const list = [...Object.keys(cnt).map(Number), heroId].filter(id => CARDS[id]);
    for (const id of list) {
        const c = CARDS[id], t = aiComboText(c), n = id === heroId ? 4 : cnt[id];   // Held: immer da – zählt wie vier Kopien
        let m;
        if ((m = AI_COMBO_RE.count.exec(t)) && aiComboKindOf(m[1])) role(id, 'payoff', aiComboKindOf(m[1]), n, 1.5);
        if ((m = AI_COMBO_RE.cond.exec(t)) && aiComboKindOf(m[1])) role(id, 'payoff', aiComboKindOf(m[1]), n, 0.5);
        if ((m = AI_COMBO_RE.engine.exec(t)) && aiComboKindOf(m[1])) role(id, 'engine', aiComboKindOf(m[1]), n, 1);
        if (AI_COMBO_RE.faceUp.test(t)) role(id, 'engine', 'FaceUp', n, 0.5);
        if (AI_COMBO_RE.enters.test(t)) role(id, 'engine', 'Ally', n, 0.5);
        if ((m = AI_COMBO_RE.less.exec(t))) { const k = m[2].toLowerCase() === 'complete' ? 'Quest' : aiComboKindOf(m[3] || (/abilities/i.test(m[0]) ? 'ability' : /allies/i.test(m[0]) ? 'ally' : /quests/i.test(m[0]) ? 'quest' : /equipment/i.test(m[0]) ? 'equipment' : 'card')); if (k) { role(id, 'enabler', k, n, 0.5); K(k).core += n; } }   // Rabatt nur in diesem Zug: lohnt sich nur im Combo-Zug → Kern (The Rider of Frost)
        if (AI_COMBO_RE.questLess.test(t)) role(id, 'enabler', 'Quest', n, 0.5);
        if (AI_COMBO_RE.ready.test(t) && !/\bready (?:this|target|your hero|it|him|her)\b/i.test(t.slice(Math.max(0, t.search(AI_COMBO_RE.ready) - 2)))) role(id, 'enabler', 'Mana', n, 0.5);
        if ((m = AI_COMBO_RE.recur.exec(t))) role(id, 'enabler', m[1] ? aiComboKindOf(m[1]) || 'Card' : 'Quest', n, 0.5);
        if (AI_COMBO_RE.win.test(t)) role(id, 'payoff', 'Win', n, 1.5);
        if ((m = AI_COMBO_RE.selfRed.exec(t)) && FX[id] && FX[id].selfCost) { const o = roles[id] || (roles[id] = {}); o.selfRed = +m[1]; o.selfKind = aiComboKindOf(m[2]) || 'Card'; if (!o.payoff) role(id, 'payoff', o.selfKind, n, 1.5); }
        else if (FX[id] && FX[id].selfCost && c.type === 'Master Hero') { const o = roles[id] || (roles[id] = {}); o.selfRed = 0; o.selfKind = 'Card'; }
    }
    // Combo-Labor: Karte, die im Spiel bleibt (Ally, Ausrüstung, laufende Fähigkeit) und vor mindestens AI_LAB.fan verschiedenen Karten einer
    // Art deutlich mehr bringt (Dannon Spellsurge vor Fähigkeiten, Crabbyfin vor Murlocs) = Motor dieser Art, die Partner = Treibstoff.
    // Einmalige Vorbereitungen (Gouge vor Backstab) bleiben außen vor – zwei Schritte sieht die normale Suche selbst
    const labKind = c => c.type === 'Ability' ? 'Ability' : c.type === 'Ally' ? 'Ally' : ['Weapon', 'Armor', 'Item'].includes(c.type) ? 'Equipment' : null;
    const fan = {};
    for (const x of lab || []) { const A = CARDS[x.a], B = CARDS[x.b], k = B && labKind(B); if (!A || !k || !cnt[x.a] || (A.type === 'Ability' && !A.ongoing)) continue; (fan[x.a + ':' + k] = fan[x.a + ':' + k] || []).push(x); }
    for (const [fk, xs] of Object.entries(fan)) {
        if (new Set(xs.map(x => x.b)).size < AI_LAB.fan) continue;
        const [a, k] = fk.split(':'), id = +a;
        role(id, 'engine', k, cnt[id], 1); roles[id].lab = xs.map(x => x.b);
        for (const x of xs) if (cnt[x.b]) { const o = roles[x.b] || (roles[x.b] = {}); if (!o.fuel) { o.fuel = k; K(k).fuel += cnt[x.b]; } }
    }
    // Treibstoff: billige Karten der Art (Kosten ≤ 1, X-Kosten, Ersatzkosten) und Karten, die eine Karte ziehen (Kosten ≤ 2); Quests ≤ 2
    for (const k of Object.keys(kinds)) {
        if (k === 'Win' || k === 'Mana') continue;
        for (const id of Object.keys(cnt).map(Number)) {
            const c = CARDS[id]; if (!aiComboIsKind(k, c) || (roles[id] && (roles[id].payoff === k))) continue;
            const t = aiComboText(c), cost = c.type === 'Quest' ? (c.questCost || 0) : (c.cost || 0);
            const fuel = c.xCost || AI_COMBO_RE.alt.test(t) || cost <= 1 || (cost <= 2 && AI_COMBO_RE.draw.test(t) && !/\bif\b[^.]*draw/i.test(t));
            if (fuel) { const o = roles[id] || (roles[id] = {}); if (!o.fuel) { o.fuel = k; kinds[k].fuel += cnt[id]; } }
        }
    }
    // Stärke je Art: Gewicht der Payoffs, Motoren und Ermöglicher (bis 6) × Treibstoff (bis 14 Kopien); Ressourcen bereit machen zählt für jede Art
    let main = null, score = 0;
    const mana = (kinds.Mana || {}).w || 0;
    for (const [k, v] of Object.entries(kinds)) {
        if (k === 'Mana') continue;
        v.score = k === 'Win' ? Math.min(1, v.payoff / 4) * 0.6 : Math.min(1, (v.w + (v.w ? mana : 0)) / 6) * Math.min(1, v.fuel / 14);
        if (k !== 'Win' && v.core < AI_COMBO_CORE) v.score = 0;   // ohne Kern (Payoff/Motor) kein Combo-Deck dieser Art
        v.score = Math.round(v.score * 100) / 100;
        if (v.score > score) { score = v.score; main = k; }
    }
    // Erwartete Senkung bei eigenen Kosten (Kalecgos: (3) je Fähigkeit) – so viele Karten der Art schafft ein Combo-Zug etwa
    const fuelOf = k => (kinds[k] || {}).fuel || 0;
    for (const id in roles) { const r = roles[id]; if (r.selfRed) r.expect = Math.max(2, Math.min(6, Math.round(fuelOf(r.selfKind) / 6))); }
    const prof = score >= AI_COMBO_MIN ? { main, score, kinds, roles } : null;
    return (AI_COMBO_CACHE[key] = prof);
}
// Combo-Profil des Spielers, wenn die neue CPU es nutzt (nicht für Menschen, nicht in der alten CPU)
function aiComboOf(s, pid) {
    if (aiOld(pid, 'combo')) return null;
    const p = getPlayer(s, pid), pl = p && p.aiPlan; if (!pl || pl.noCombo) return null;
    const lab = pl.deckKey && AI_LAB_PROF[pl.deckKey];                                       // Profil mit Combo-Labor (aiComboLabApply)
    return lab !== undefined ? lab : (pl.combo || null);
}
// Kosten, mit denen die CPU für Ressource, Mulligan und Handwert rechnet: Payoffs mit eigener Senkung nach einem typischen Combo-Zug
function aiComboHasSelfRed(prof) { if (prof._selfRed === undefined) prof._selfRed = Object.values(prof.roles).some(r => r.selfRed); return prof._selfRed; }
function aiComboEffCost(prof, c) {
    const cost = c.xCost ? 4 : (c.cost || 0), r = prof && prof.roles[c.id];
    if (!r || r.selfRed === undefined) return cost;
    return r.selfRed ? Math.max(1, cost - r.selfRed * r.expect) : Math.ceil(cost / 2);
}
// ---------------------------------------------------------------- Combo-Zug: Wert im Spiel, Suche, Ausführung
// Ein Motor im Spiel (Cerrik, Dannon, Kalecgos als Held …) bringt bei jeder weiteren Karte seiner Art etwas, das die Bewertung erst
// sieht, wenn es passiert: je Karte der Art auf der Hand AI_COMBO_W.perCard (Kopieren wie Kalecgos: perCopy), dazu ein Grundwert.
// copyBase: Partien mit ausgespieltem Kalecgos gewann die CPU zu 3/6 (sonst ~15 %) – mit 10 nahm sie erreichbare Kalecgos-Züge oft nicht
const AI_COMBO_W = { engine: 2, perCard: 0.8, perCopy: 2.5, copyBase: 18, cards: 5, hand: 8 };
const AI_COMBO_RES = 6;   // ab so vielen Ressourcen legt die CPU mit wartendem Payoff keine Karten seiner Art mehr als Ressource (wantResource)
const AI_COMBO_KEEP = { piece: 3, enabler: 1.5, fuel: 0.8, fuelPay: 2 };   // Zuschlag auf resourceKeepValue: Payoff/Motor, Ermöglicher, Treibstoff, Karte der Art bei wartendem Payoff
function aiComboBoardValue(s, pid, prof) {
    const p = getPlayer(s, pid); let v = 0;
    const engines = [p.hero, ...alliesOf(p), ...(p.ongoing || []), ...p.hero.weapons, ...p.hero.armors].filter(c => c && prof.roles[c.id] && prof.roles[c.id].engine);
    if (!engines.length) return 0;
    for (const e of engines) {
        const k = prof.roles[e.id].engine, n = Math.min(AI_COMBO_W.cards, p.hand.filter(c => aiComboIsKind(k === 'FaceUp' ? 'FaceUp' : k, c)).length);
        const copy = aiComboTextHas(e.id, 'copy');   // Kalecgos: jede weitere Fähigkeit wirkt doppelt – der Grund für die ganze Kombo
        // Bonus je Handkarte nur für Kopier-Motoren: sonst verliert die Bewertung bei jeder ausgespielten Karte der Art den Bonus und die CPU
        // hortet (feral: Vengeance of the Illidari im Spiel, jede Fähigkeit auf der Hand +0,8 – Browser-Combo-Test 20 % gegen die alte CPU)
        v += AI_COMBO_W.engine + (copy ? AI_COMBO_W.copyBase + n * AI_COMBO_W.perCopy : 0);
    }
    return v;
}
// Payoff mit eigener Senkung auf der Hand (Kalecgos: (3) weniger je Fähigkeit): Wert nach Fortschritt – wie nah ist er mit den Karten
// der Art auf der Hand (billigste zuerst, je Karte selfRed weniger) und allen Ressourcen (nächster Zug) an bezahlbar? Quadratisch bis
// AI_COMBO_W.hand: jede weitere Treibstoff-Karte zählt mehr. So hält die CPU Treibstoff zurück, statt ihn einzeln zu verbrauchen
// (Meta-Test 18.12.2026: Kalecgos 17-mal gezogen, nie gespielt – die Fähigkeiten gingen vorher in kleinen Zügen weg).
function aiComboHandValue(s, pid, prof) {
    const p = getPlayer(s, pid), seen = new Set(); let v = 0;
    for (const c of p.hand) {
        const r = prof.roles[c.id]; if (!r || !r.selfRed || seen.has(c.id)) continue; seen.add(c.id);   // je Payoff nur eine Kopie
        const cost = Math.max(1, c.cost || 0), R = p.resources.length;
        const fuel = p.hand.filter(h => h.id !== c.id && aiComboIsKind(r.selfKind, h)).map(h => h.xCost ? 0 : (h.cost || 0)).sort((a, b) => a - b);
        let best = R / cost, spent = 0, n = 0;
        for (const f of fuel) { spent += f; n++; best = Math.max(best, (R - spent + n * r.selfRed) / cost); }
        v += AI_COMBO_W.hand * Math.pow(Math.min(1, best), 2);
    }
    return v;
}
// Combo-Suche: Strahlsuche über Folgen eigener Aktionen (Tiefe bis AI_COMBO.depth, je Knoten höchstens AI_COMBO.acts Aktionen,
// Angriffe nur mit Motoren). Rangfolge der Knoten = Bewertung + Wegweiser (aiComboPotential), bester Plan = höchste echte Bewertung.
const AI_COMBO = { ms: 1500, nodes: 500, depth: 12, width: 5, acts: 14, perSrc: 2, perCard: 4, margin: 1.5, finish: 8, finishCands: 16, plans: 2, worlds: 2 };
// Wegweiser: je Punkt erreichter Senkung, Payoff in Reichweite (so viel wie ein Payoff im Spiel etwa bringt – sonst verdrängt ein sofort starker
// Zug wie Avatar of the Wild mit X = 8 alle Wege zu Kalecgos aus dem Strahl), je gesparten Kostenpunkt in diesem Zug
const AI_COMBO_POT = { red: 1, reach: 15, save: 0.6, reready: 3 };
const AI_COMBO_RUN = {};   // laufender Plan je Spieler: { turn, steps: [{ key, sig, desc }], i, gain }
// Kein Plan besser als die normale Wahl: in diesem Zug erst wieder suchen, wenn neue Karten auf die Hand kommen oder Mana bereit wird
// (sonst rechnete die Suche nach jeder normalen Aktion neu – normale Aktionen nehmen nur Möglichkeiten weg)
const AI_COMBO_NONE = {};
let _aiComboBusy = false;
// Karte, die eine Aktion spielt, nutzt oder mit der sie angreift (Hand, Friedhof, Ressourcenreihe, Spiel)
function aiCardByUid(s, uid) {
    if (!uid) return null;
    const l = locate(s, uid); if (l) return l.c;
    for (const p of allPl(s)) for (const z of [p.hand, p.graveyard, p.removed || []]) { const c = z.find(x => x && x.uid === uid); if (c) return c; }
    for (const p of allPl(s)) { const r = p.resources.find(x => x.card && x.card.uid === uid); if (r) return r.card; }
    return null;
}
function aiActCard(s, pid, a) {
    const p = getPlayer(s, pid);
    if (a.type === 'PLAY_CARD') return a.gyUid ? aiCardByUid(s, a.gyUid) : p.hand[a.handIdx];
    if (a.type === 'COMPLETE_QUEST') { const r = (a.qpid ? getPlayer(s, a.qpid) : p).resources[a.resIdx]; return r && r.card; }
    if (a.type === 'COMPLETE_QUEST_ZONE') return aiCardByUid(s, a.uid);
    if (a.type === 'ACTIVATE') return aiCardByUid(s, a.srcUid);
    if (a.type === 'ATTACK') return aiCardByUid(s, a.attackerUid);
    return null;
}
// Kennung einer Aktion unabhängig von Handposition und Zustand (zum Wiederfinden im echten Spiel und in anderen Welten): Karten über
// Karten-ID und Besitzer statt uid – im Plan entstandene Token (Tiger aus Avatar of the Wild) haben in jeder Welt eine andere uid
function aiActSig(s, pid, a) {
    const c = aiActCard(s, pid, a), ref = u => { const l = locate(s, u), x = l ? l.c : aiCardByUid(s, u); return x ? x.id + '@' + (l ? l.pid : x.owner || '') : String(u); };
    return [a.type, c ? c.id : '?', a.type === 'ACTIVATE' ? a.key : '', a.x === undefined || a.x === null ? '' : a.x, a.mode === undefined ? '' : a.mode,
        JSON.stringify((a.targets || []).map(tg => (tg || []).map(ref))), a.defenderUid ? ref(a.defenderUid) : '', a.type === 'ATTACK' || a.type === 'ACTIVATE' ? ref(a.attackerUid || a.srcUid) : '', a.gyUid ? 'gy' : '', a.qpid || ''].join('|');
}
// Zustand aus Sicht des Combo-Spielers: Brett (aiStateSig), eigene Hand, bereites Mana, Spieler-Effekte dieses Zuges
function aiComboKey(s, pid) {
    const p = getPlayer(s, pid);
    return aiStateSig(s) + '#' + p.hand.map(c => c.id).sort((a, b) => a - b).join('.') + '#' + p.graveyard.length + '#' + getReadyRes(p) + '#'
        + (s.pe || []).filter(m => m.pid === pid && m.turn === s.turn).map(m => m.k + (m.used ? 'u' : '')).sort().join('.') + '#' + (s.chain || []).length;
}
// Vorsortierung ohne Simulation: Payoff, Ermöglicher, Motor, Treibstoff, andere Karten der Art, Rest; billige zuerst
function aiComboRank(prof, c, a) {
    const r = (c && prof.roles[c.id]) || {};
    let v = r.payoff ? 5 : r.enabler ? 4 : r.engine ? 3.5 : r.fuel ? 3 : aiComboIsKind(prof.main, c) ? 2 : 0;
    if (a.type === 'COMPLETE_QUEST' || a.type === 'COMPLETE_QUEST_ZONE') v += 1;
    if (c && a.type === 'PLAY_CARD') v -= Math.min(6, c.cost || 0) * 0.2;
    return v;
}
// root: uids der Handkarten zu Planbeginn – im Plan gezogene Karten spielt er nicht (in einer anderen Welt wäre es eine andere Karte;
// nach dem echten Ziehen plant die CPU ohnehin neu)
function aiComboActs(s, pid, prof, root) {
    const per = {}, perCard = {}, out = [], hand = getPlayer(s, pid).hand;
    for (const a of aiDistinct(s, getLegalActions(s, pid))) {
        if (a.type === 'PLACE_RESOURCE' || a.type === 'END_TURN') continue;
        const c = aiActCard(s, pid, a), r = c && prof.roles[c.id];
        if (root && a.type === 'PLAY_CARD' && !a.gyUid && c && !root.has(c.uid) && hand.includes(c)) continue;
        if (a.type === 'ATTACK' && !(r && r.engine)) continue;                 // Angriffe nur mit Motoren (Cerrik, Dannon), den Rest macht die normale Suche
        const id = c ? c.id : a.type, src = a.type === 'ATTACK' ? 'T' + a.attackerUid : a.type === 'ACTIVATE' ? 'A' + a.srcUid + a.key : id + ':' + (a.x === undefined ? '' : a.x) + ':' + (a.mode === undefined ? '' : a.mode);
        if ((per[src] = (per[src] || 0) + 1) > AI_COMBO.perSrc) continue;
        if ((perCard[id] = (perCard[id] || 0) + 1) > AI_COMBO.perCard) continue;
        out.push({ a, v: aiComboRank(prof, c, a) });
    }
    out.sort((x, y) => y.v - x.v);
    return out.slice(0, AI_COMBO.acts).map(x => x.a);
}
// Kann Payoff c in diesem Zug noch bezahlt werden? Gelockert: Karten der Art auf der Hand, billigste zuerst, jede senkt um selfRed
function aiComboReach(s, pid, prof, c) {
    const p = getPlayer(s, pid), r = prof.roles[c.id], ready = getReadyRes(p);
    let need = getPlayCost(s, p, c); if (need <= ready) return true;
    if (!r || !r.selfRed) return false;
    const fuel = p.hand.filter(h => h !== c && aiComboIsKind(r.selfKind, h)).map(h => getPlayCost(s, p, h)).sort((a, b) => a - b);
    let spent = 0;
    for (const f of fuel) { spent += f; need -= r.selfRed; if (spent > ready) break; if (spent + Math.max(0, need) <= ready) return true; }
    return false;
}
// Wegweiser der Suche (verfällt am Zugende, zählt nie für die Wahl selbst): erreichte Senkung bei Payoffs, Payoff in Reichweite,
// Rabatte in diesem Zug auf Handkarten und offene Quests (Divine Illumination zuerst, The Rider of Frost vor den anderen Quests)
function aiComboPotential(s, pid, prof) {
    const p = getPlayer(s, pid); let v = 0;
    for (const c of p.hand) {
        if (isQuestish(c) || c.type === 'Location') continue;
        const r = prof.roles[c.id], base = c.xCost ? 0 : (c.cost || 0), now = getPlayCost(s, p, c);
        if (r && r.selfRed !== undefined) { v += Math.max(0, base - now) * AI_COMBO_POT.red; if (aiComboReach(s, pid, prof, c)) v += AI_COMBO_POT.reach; }
        else if (base > now) v += (base - now) * AI_COMBO_POT.save;
    }
    for (const r of p.resources) if (r.faceUp && r.card && r.card.type === 'Quest') { const base = r.card.questCost || 0, now = questCostOf(s, p, r.card); if (base > now) v += (base - now) * AI_COMBO_POT.save; }
    // Motor, den die nächste Karte seiner Art wieder bereit macht (Cerrik Blooddawn: "When you play an ability, ready this ally"), ist
    // erschöpft und eine solche Karte noch bezahlbar: erst angreifen, dann die Fähigkeit – vorher verpuffte der Auslöser meist (120 von 167)
    const ready = getReadyRes(p);
    for (const a of alliesOf(p)) {
        const r = prof.roles[a.id]; if (!a.exhausted || !r || !r.engine || !aiComboTextHas(a.id, 'reready')) continue;
        if (p.hand.some(c => aiComboIsKind(r.engine, c) && getPlayCost(s, p, c) <= ready)) v += AI_COMBO_POT.reready;
    }
    return v;
}
// Lohnt sich die Suche? Combo-Teil auf der Hand oder Motor im Spiel und mindestens zwei Karten der Art (bzw. offene Quests bei Quest-Combos)
function aiComboLive(s, pid, prof) {
    const p = getPlayer(s, pid), R = c => (c && prof.roles[c.id]) || {};
    const kinds = Object.keys(prof.kinds).filter(k => prof.kinds[k].score >= AI_COMBO_MIN);
    const n = p.hand.filter(c => R(c).fuel || R(c).payoff || R(c).enabler || kinds.some(k => aiComboIsKind(k, c))).length
        + (kinds.includes('Quest') ? p.resources.filter(r => r.faceUp && r.card && r.card.type === 'Quest').length : 0);
    const piece = p.hand.some(c => R(c).payoff || R(c).engine || R(c).enabler) || [p.hero, ...alliesOf(p), ...(p.ongoing || []), ...p.resources.filter(r => r.faceUp).map(r => r.card)].some(c => R(c).engine || R(c).payoff || R(c).enabler);
    return piece && n >= 2;
}
function aiComboSearch(state, pid, prof, budget) {
    const end = Math.min(performance.now() + (budget ? budget.ms : AI_COMBO.ms), _aiHardEnd), maxNodes = budget ? budget.nodes : AI_COMBO.nodes; let nodes = 0;
    let beam = [{ st: state, path: [] }];
    const seen = new Set([aiComboKey(state, pid)]), found = [], root = new Set(getPlayer(state, pid).hand.map(c => c.uid));
    for (let d = 0; d < AI_COMBO.depth && beam.length; d++) {
        const next = [];
        outer: for (const nd of beam) {
            const key0 = aiComboKey(nd.st, pid);
            for (const a of aiComboActs(nd.st, pid, prof, root)) {
                if (++nodes > maxNodes || performance.now() > end) break outer;
                const ns = simApply(nd.st, a, pid); if (!ns) continue;
                const step = { key: key0, sig: aiActSig(nd.st, pid, a), desc: a.desc }, ac = a.type === 'PLAY_CARD' && aiActCard(nd.st, pid, a), ar = ac && prof.roles[ac.id];
                if (ns.gameOver) { if (ns.winner === pid) return [{ st: ns, path: [...nd.path, step], real: AI_WIN, win: true }]; continue; }
                const k = aiComboKey(ns, pid); if (seen.has(k)) continue; seen.add(k);
                const real = evaluateState(ns, pid), it = { st: ns, path: [...nd.path, step], real, g: real + aiComboPotential(ns, pid, prof), pay: nd.pay || !!(ar && (ar.payoff || ar.engine)) };
                next.push(it); found.push(it);
            }
        }
        next.sort((x, y) => y.g - x.g);
        beam = next.slice(0, AI_COMBO.width);
    }
    // Die besten Pläne mit verschiedenem ersten Schritt – und immer der beste, der einen Payoff oder Motor ausspielt (Kalecgos): sofort sieht
    // ein großer Tiger oft besser aus, erst der Vergleich nach dem Gegnerzug zeigt den Wert der Kombo
    found.sort((x, y) => y.real - x.real);
    const out = [], firsts = new Set(), pay = found.find(it => it.pay);
    for (const it of found) { const f = it.path[0].sig; if (firsts.has(f)) continue; firsts.add(f); out.push(it); if (out.length >= AI_COMBO.plans) break; }
    if (pay && !out.includes(pay)) out.push(pay);
    return out;
}
// Rest des Zuges wie die schnelle KI (ohne Combo), dann Gegnerzug wie bei den Finalisten (gieriger Zug, anteilig die schlimmste Einzelaktion)
function aiComboFinish(st, pid) {
    let s = st;
    for (let i = 0; i < AI_COMBO.finish && !s.gameOver && s.activePlayer === pid; i++) {
        const d = fastAiActionCore(s, pid, AI_COMBO.finishCands); if (!d || !d.action) break;
        const ns = simApply(s, d.action, pid); if (!ns) break; s = ns;
    }
    return s;
}
function aiComboTurnScore(st, pid) {
    const oppPid = getOpponent(st, pid).id, s = cloneState(st);
    if (!s.gameOver) advanceTurn(s, true);
    if (s.gameOver) return evaluateState(s, pid);
    const leaf = x => { if (nextPid(x, oppPid) !== pid) return evaluateState(x, pid); x._readyNext = pid; try { return evaluateState(x, pid); } finally { delete x._readyNext; } };
    const tv = leaf(simulateOppTurn(cloneState(s), oppPid)); let worst = tv;
    for (const oa of aiDistinct(s, getLegalActions(s, oppPid)).filter(a => a.type === 'ATTACK' || a.type === 'PLAY_CARD').slice(0, 5)) { const os = simApply(s, oa, oppPid); if (!os) continue; const v = leaf(os); if (v < worst) worst = v; }
    return tv - AI_PESS * (tv - worst);
}
// Plan in einer anderen Welt nachspielen (eigenes Deck anders gemischt, Gegnerhand neu geschätzt): Schritte über ihre Kennung; fehlt einer
// (andere Karte gezogen), geht es mit den übrigen weiter – so zählt ein Plan nicht nur, weil die Suche in ihrer Welt eine gute Karte zog
function aiComboReplay(state, pid, path, seed) {
    let s = cloneState(state), miss = false; aiDeterminize(s, pid, seed);
    for (const st of path) {
        if (s.gameOver || s.activePlayer !== pid) break;
        const a = getLegalActions(s, pid).find(x => aiActSig(s, pid, x) === st.sig); if (!a) { miss = true; continue; }
        const ns = simApply(s, a, pid); if (ns) s = ns;
    }
    return { st: s, miss };
}
// Neu planen in einer Welt, in der der Plan abwich (andere Karten gezogen): kleine Combo-Suche ab dort, bester Zustand (echte Bewertung) –
// so wie die CPU im echten Spiel nach dem Ziehen neu plant; ohne Abweichung nur die gierige Fortsetzung
const AI_COMBO_REPLAN = { ms: 400, nodes: 160 };
function aiComboAdapt(st, pid, prof) {
    const plans = aiComboSearch(st, pid, prof, AI_COMBO_REPLAN), base = evaluateState(st, pid);
    let best = st, bv = base;
    for (const p of plans) if (p.win) return p.st; else if (p.real > bv) { bv = p.real; best = p.st; }
    return best;
}
// Gierige Combo-Fortsetzung (Strahlbreite 1, Wegweiser wie die Suche, auch "wirkungslose" Karten): was die CPU in dieser Welt nach dem
// Neuplanen noch spielen würde – Ergebnis ist der beste Zustand auf dem Weg (echte Bewertung)
function aiComboGreedy(st, pid, prof) {
    let s = st, best = st, bv = evaluateState(st, pid);
    const root = new Set(getPlayer(st, pid).hand.map(c => c.uid));
    for (let d = 0; d < AI_COMBO.depth && !s.gameOver && s.activePlayer === pid; d++) {
        let nx = null, ng = -Infinity;
        for (const a of aiComboActs(s, pid, prof, root)) {
            const ns = simApply(s, a, pid); if (!ns) continue;
            if (ns.gameOver) { if (ns.winner === pid) return ns; continue; }
            const r = evaluateState(ns, pid), g = r + aiComboPotential(ns, pid, prof);
            if (r > bv) { bv = r; best = ns; }
            if (g > ng) { ng = g; nx = ns; }
        }
        if (!nx) break; s = nx;
    }
    return best;
}
// Wert eines Plans bis nach dem Gegnerzug, gemittelt über AI_COMBO.worlds Welten (Welt 0 = die der Suche, Endzustand st): in jeder
// Welt nachspielen, gierig weiter kombinieren (nur Pläne: prof), Rest des Zuges wie die schnelle KI, dann der Gegnerzug. Die normale Wahl
// bekommt keine Combo-Fortsetzung gutgeschrieben – sonst gewann immer "jetzt normal, Combo später", und später nie die Combo
function aiComboPlanScore(state, pid, path, st, prof) {
    const worlds = AI_VIEW && AI_VIEW.pid === pid && aiHardLeft() > AI_ONEWORLD_MS ? AI_COMBO.worlds : 1; let sum = 0;
    for (let w = 0; w < worlds; w++) {
        const r = w ? aiComboReplay(state, pid, path, AI_VIEW.seed + 104729 * w) : { st, miss: false };
        const x = !prof ? r.st : r.miss ? aiComboAdapt(r.st, pid, prof) : aiComboGreedy(r.st, pid, prof);
        sum += aiComboTurnScore(aiComboFinish(x, pid), pid);
    }
    return sum / worlds;
}
// Laufenden Plan fortsetzen, solange der Zustand dem geplanten entspricht (sonst neu planen)
function aiComboContinue(state, pid, legal) {
    const run = AI_COMBO_RUN[pid];
    if (!run || run.turn !== state.turn || run.i >= run.steps.length) { AI_COMBO_RUN[pid] = null; return null; }
    const st = run.steps[run.i];
    if (st.key !== aiComboKey(state, pid)) { AI_COMBO_RUN[pid] = null; return null; }
    const act = legal.find(a => aiActSig(state, pid, a) === st.sig);
    if (!act) { AI_COMBO_RUN[pid] = null; return null; }
    run.i++;
    return { action: act, score: run.gain, reason: `Combo ${run.i}/${run.steps.length}: ${act.desc}` };
}
// Combo-Plan gegen die normale Wahl: beide bis zum Zugende (schnelle KI) und durch den Gegnerzug; der Plan muss um AI_COMBO.margin besser sein
function aiComboDecide(state, pid, difficulty, normal) {
    // nur 1 gegen 1 (Raid/2 gegen 2: andere Zugfolge, dort fehlt der Gegnerzug-Vergleich), nur im eigenen Zug bei leerer Kette
    if (difficulty === 'easy' || aiHardLeft() < AI_COMBO_MIN_MS || state.look || state.pids || _aiComboBusy || state.activePlayer !== pid || state.pending || (state.chain || []).length) return null;
    const prof = aiComboOf(state, pid); if (!prof || !aiComboLive(state, pid, prof)) return null;
    const me = getPlayer(state, pid), hand = me.hand.map(c => c.uid), ready = getReadyRes(me), none = AI_COMBO_NONE[pid];
    if (none && none.turn === state.turn && ready <= none.ready && hand.every(u => none.hand.includes(u))) return null;
    AI_COMBO_NONE[pid] = null;
    _aiComboBusy = true; const dl = _aiDeadline;
    try {
        _aiDeadline = aiDl(AI_COMBO.ms + 4000);
        const plans = aiComboSearch(state, pid, prof); if (!plans.length) { AI_COMBO_NONE[pid] = { turn: state.turn, hand, ready }; return null; }
        if (plans[0].win) { const p = plans[0]; AI_COMBO_RUN[pid] = { turn: state.turn, steps: p.path, i: 0, gain: 99999 }; return aiComboStart(state, pid); }
        const nAct = normal && normal.action, nSt = nAct ? simApply(state, nAct, pid) : cloneState(state);
        const nScore = nSt ? aiComboPlanScore(state, pid, nAct ? [{ sig: aiActSig(state, pid, nAct) }] : [], nSt, null) : -Infinity;
        let best = null;
        for (const [pi, p] of plans.entries()) {
            if (pi && aiHardLeft() <= 0) break;                                                    // Zeit um: nur der beste Plan zählt
            if (nAct && p.path.length === 1 && p.path[0].sig === aiActSig(state, pid, nAct)) continue;   // nur die normale Wahl
            const v = aiComboPlanScore(state, pid, p.path, p.st, prof);
            if (v > nScore + AI_COMBO.margin && (!best || v > best.v)) best = { p, v };
        }
        if (!best) { AI_COMBO_NONE[pid] = { turn: state.turn, hand, ready }; return null; }
        AI_COMBO_RUN[pid] = { turn: state.turn, steps: best.p.path, i: 0, gain: Math.round((best.v - nScore) * 100) / 100 };
        return aiComboStart(state, pid);
    } finally { _aiComboBusy = false; _aiDeadline = dl; }
}
function aiComboStart(state, pid) {
    const legal = getLegalActions(state, pid), r = aiComboContinue(state, pid, legal);
    if (!r) AI_COMBO_RUN[pid] = null;
    return r;
}
// ---------------------------------------------------------------- Combo-Labor (Nutzer 18.12.2026)
// Die Textmuster oben erkennen nur bekannte Wortlaute. Das Labor findet Zusammenspiel auch ohne passendes Muster: in einer Testlage
// (eigener Held, genug Ressourcen, ein gegnerischer Ally als Ziel) spielt es je Kartenpaar (A, B) des Decks A allein, B allein, A dann B
// und B dann A – mit der echten Engine – und vergleicht: Wert(beide) − Wert(A) − Wert(B) + Wert(keine). Zählt nur, wenn die Reihenfolge
// den Unterschied macht (A vor B deutlich besser als B vor A): Dannon Spellsurge vor einer Fähigkeit (+2 ATK), Crabbyfin vor Murlocs.
// Synergien ohne Reihenfolge (ein Ally und eine Ausrüstung, die Allies stärkt) sieht die normale Suche selbst – sie machen kein Combo-Deck
// (Meta Blue Hunter: Edwin VanCleef ↔ Viewless Wings in beiden Reihenfolgen +22). Die erste Karte gilt als Motor/Ermöglicher, die zweite als Treibstoff;
// das Ergebnis ergänzt das Combo-Profil (auch Decks ohne erkanntes Muster bekommen so eins). Läuft einmal je Deckliste: im Browser
// gleich beim Spielstart im CPU-Hintergrund-Thread, während der Mensch über den Mulligan nachdenkt (main.js → aiworker.js 'prep'), sonst
// bei der ersten Entscheidung; das Ergebnis bleibt je Deckliste gespeichert (AI_LAB_CACHE).
const AI_LAB = { cards: 16, ms: 3500, thr: 2.5, rel: 0.25, fan: 3, oppDeck: 'horde_warrior' };
const AI_LAB_CACHE = {}, AI_LAB_PROF = {};   // Labor-Paare und fertiges Profil je Deckliste (der Spielzustand bleibt unverändert)
function aiLabState(heroId, cards, handIds, mana) {
    const o = GAME_DECKS.find(d => d.id === AI_LAB.oppDeck) || GAME_DECKS[0];
    const s = newGameState(heroId, cards, o.hero, o.cards);
    s.turn = 7; s.activePlayer = 1; s.lastTurnOf = { 1: 7, 2: 6 }; s.placedResource = true; s.phase = 'main'; s.real = false; s.humans = [];
    const P = getPlayer(s, 1), Q = getPlayer(s, 2);
    for (let i = 0; i < mana; i++) P.resources.push({ card: makeCardInst(192, false, 1), faceUp: false, exhausted: false });
    for (let i = 0; i < 5; i++) Q.resources.push({ card: makeCardInst(192, false, 2), faceUp: false, exhausted: false });
    const al = makeCardInst(262, false, 2); al.joinedTurn = 1; Q.allies.push(al);
    P.hero.damage = 6;                                                                       // Heilung soll etwas bringen können
    P.hand = handIds.map(id => makeCardInst(id, false, 1));
    return s;
}
// Bester Zustand nach dem Ausspielen der Handkarte mit ID id (alle Varianten: Ziele, X, Modus)
function aiLabBest(st, id) {
    const p = getPlayer(st, 1); let best = null;
    for (const a of getLegalActions(st, 1)) {
        if (a.type !== 'PLAY_CARD' || a.gyUid) continue;
        const c = p.hand[a.handIdx]; if (!c || c.id !== id) continue;
        const ns = simApply(st, a, 1); if (!ns || ns.gameOver) continue;
        const v = evaluateState(ns, 1); if (!best || v > best.v) best = { v, st: ns };
    }
    return best;
}
// Paare, bei denen die Reihenfolge zählt: [{ a, b, seq }] – a zuerst gespielt, b danach; seq = Vorteil von A vor B gegenüber B vor A
function aiComboLab(heroId, cards) {
    const key = heroId + '|' + cards.slice().sort((x, y) => x - y).join(',');
    if (key in AI_LAB_CACHE) return AI_LAB_CACHE[key];
    const cnt = {}; cards.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
    const cand = Object.keys(cnt).map(Number).filter(id => { const c = CARDS[id]; return c && !['Quest', 'Location', 'Hero', 'Master Hero'].includes(c.type) && (c.xCost || (c.cost || 0) <= 6) && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[id]); })
        .sort((a, b) => cnt[b] - cnt[a] || a - b).slice(0, AI_LAB.cards);
    const out = [], end = performance.now() + AI_LAB.ms, r0 = Math.random, dl = _aiDeadline;
    Math.random = aiRng(cards.length * 7919 + heroId);                                          // eigener Zufall: die Partie bleibt unberührt
    _aiDeadline = Infinity;
    try {
        for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) {
            if (performance.now() > end) break;
            const A = cand[i], B = cand[j], cost = id => CARDS[id].xCost ? 2 : (CARDS[id].cost || 0);
            const s = aiLabState(heroId, cards, [A, B], Math.min(12, cost(A) + cost(B) + 1)), v0 = evaluateState(s, 1);
            const a1 = aiLabBest(s, A), b1 = aiLabBest(s, B); if (!a1 && !b1) continue;
            const vA = a1 ? a1.v : v0, vB = b1 ? b1.v : v0, ab = a1 && aiLabBest(a1.st, B), ba = b1 && aiLabBest(b1.st, A);
            const alone = vA + vB - v0, sAB = ab ? ab.v - alone : -Infinity, sBA = ba ? ba.v - alone : -Infinity, scale = Math.abs(vA - v0) + Math.abs(vB - v0);
            for (const [x, y, s1, s2] of [[A, B, sAB, sBA], [B, A, sBA, sAB]]) {
                const seq = s1 - Math.max(0, s2);
                if (seq >= AI_LAB.thr && seq >= AI_LAB.rel * scale) out.push({ a: x, b: y, seq: Math.round(seq * 10) / 10 });
            }
        }
    } catch (e) { /* Labor ist nur ein Zusatz – ein Fehler darf die Partie nicht stören */ }
    finally { Math.random = r0; _aiDeadline = dl; }
    return (AI_LAB_CACHE[key] = out);
}
// Labor-Ergebnis ins Combo-Profil des Spielers übernehmen (einmal je Deckliste gerechnet, danach aus AI_LAB_CACHE): beim Spielstart im
// CPU-Hintergrund-Thread (aiworker.js 'prep'), sonst bei der ersten Entscheidung. Nicht für die alte CPU und nicht für Menschen.
function aiComboLabApply(s, pid) {
    if (!s || s.look || aiOld(pid, 'combo') || (typeof isHuman === 'function' && isHuman(s, pid))) return;
    const pl = getPlayer(s, pid) && getPlayer(s, pid).aiPlan;
    if (!pl || pl.noCombo || !pl.deckKey || pl.deckKey in AI_LAB_PROF) return;
    const [h, list] = pl.deckKey.split('|'), hero = +h, cards = (list || '').split(',').filter(Boolean).map(Number);
    let prof = pl.combo || null;
    if (cards.length >= 10 && CARDS[hero]) { const lab = aiComboLab(hero, cards); if (lab.length) prof = aiComboProfile(hero, cards, lab) || prof; }
    AI_LAB_PROF[pl.deckKey] = prof;
}
