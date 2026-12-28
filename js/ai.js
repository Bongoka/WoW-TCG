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
        const f = foePids(s, pid);
        if (f.length > 1) {
            // 2 gegen 2 (nicht Raid): das Team gewinnt erst, wenn beide Gegner gefallen sind – jeder Gegner zählt voll. Im Mittel zählte
            // Schaden an einem Gegner (Leben, Allies, Karten) nur halb, eigene Verluste aber voll: die CPU griff kaum an, Partien liefen
            // ~95 Züge bis zum leeren Deck. Darum die Gegnerposten je Bewertung mal Anzahl Gegner (s._foeK) – im Mittel = eigene Posten
            // + Summe der Gegnerposten.
            // Raid-Boss genauso (jeder Raider voll) und dazu ein Fokusziel (aiBossFocus): Schaden auf alle zu verteilen bringt nichts,
            // ein ausgeschalteter Raider dagegen viel – die Posten des Ziels zählen AI_FOCUS_W-fach, so bündelt der Boss Angriffe und Zauber
            const old = s.focus, oldK = s._foeK; let sum = 0; s._evalFoe = true;
            const raidNew = s.raid && isBoss(s, pid) && !aiOld(pid, 'bossfocus'), focus = raidNew ? aiBossFocus(s, f) : null;
            const k0 = (s.team && !s.raid && !aiOld(pid, 'teamsum')) || raidNew ? f.length : 1;
            try { for (const i of f) { s.focus = { ...(old || {}), [pid]: i }; s._foeK = k0 * (i === focus ? AI_FOCUS_W : 1); sum += evaluateStateNow(s, pid); } } finally { s.focus = old; s._evalFoe = false; s._foeK = oldK; }
            return sum / f.length;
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
    const wsgOn = !!(s.wsg && !s.wsg.done && typeof wsgHpF === 'function'), hfMe = wsgOn ? wsgHpF(s, pid) : 1, hfOpp = wsgOn ? wsgHpF(s, opp.id) : 1;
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
    const low = awp(s, pid, 'low');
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
    // Eigene bereite Protectors fangen je einen Angreifer ab (die stärksten; Stealth-Angreifer bleiben unberücksichtigt) –
    // vorher zählte die ganze gegnerische ATK, auch wenn eigene Protectors bereitstanden
    hits.sort((x, y) => y - x);
    // Raid/Dungeon: auch bereite Protectors der Mitspieler schützen den eigenen Helden (CR 602.2: jeder Gegner des Angreifers)
    const team = s.pids && !aiOld(pid, 'teamhelp');
    const protOf = p => alliesOf(p).filter(a => !a.isTotem && !a.exhausted && hasProtector(s, a) && !doomed.has(a.uid) && !lockP(a)).length;
    const prot = aiOld(pid, 'lethalprot') ? 0 : team ? livePids(s).filter(i => !isFoePid(s, pid, i)).reduce((n, i) => n + protOf(getPlayer(s, i)), 0) : protOf(me);
    const threat = hits.slice(prot).reduce((x, y) => x + y, 0);
    if (myHp <= threat) score -= wsgOn ? (s.wsg.vp[pid] || 0) * WSG_W.vp * 0.8 : aw(pid, 'lethal');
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
    // Leeres Deck: wer ziehen muss und nicht kann, verliert (CR 410.6b). Vorher kein Posten – die CPU zog mit Quests und
    // "Draw a card" bis zum letzten Blatt und schied im 2 gegen 2 mit vollem Leben aus. Ab wenigen Karten kostet jede gezogene
    // mehr, als sie auf der Hand bringt; die Gegenseite genauso (zählt für mich)
    if (!aiOld(pid, 'deckout')) score -= aiDeckRisk(s, me) - aiDeckRisk(s, opp) * kF;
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
        if (!me.hero.exhausted) score += aw(pid, 'readyHero');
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
    const ongV = o => ong ? aiOngoingVal(o) : 2.5 + (o.cost || 0) * 0.6 + aiFxWorth(o, 0.3);
    (me.ongoing || []).forEach(o => score += aiDefensive(o) ? 1 + 1.2 * infoOpp.attackers : ongV(o));
    (opp.ongoing || []).forEach(o => score -= (aiDefensive(o) ? 1 + 1.2 * infoMe.attackers : ongV(o)) * kF);
    if (!aiOld(pid, 'cold')) score += aiColdTerm(s, pid, myHp, oppHp);
    if (s.strand && typeof strandEval === 'function') score += strandEval(s, pid);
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
            if (t.out) { score -= AI_TEAM_W * AI_TEAM_OUT; continue; }
            const hp = Math.max(0, hpOf(s, t.hero) - t.hero.damage + reserve(t));
            score += AI_TEAM_W * (hp * awp(s, pid, 'hpMe') - (hp <= 6 ? (7 - hp) * 14 : hp <= 12 ? (13 - hp) * 3 : 0) - (hp <= threat ? aw(pid, 'lethal') : 0));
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
    // Raid-eigene Lagebewertung (Magtheridon: offene Manticron Cubes vor der Blast Nova)
    if (s.raid && typeof raidDef === 'function' && raidDef(s) && raidDef(s).aiEval) score += raidDef(s).aiEval(s, pid);
    return score;
}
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
// Abzug für ein fast leeres Deck: (N − Karten)² · W, bei 0 Karten zusätzlich AI_DECK_EMPTY (der nächste Zug zieht ins Leere).
// Ab 3 Karten ist eine gezogene Karte so mehr Verlust als Gewinn. Raid-Boss (leeres Deck verliert nicht / wird neu gemischt): 0
const AI_DECK_N = 6, AI_DECK_W = 0.8, AI_DECK_EMPTY = 25;
function aiDeckRisk(s, p) {
    const d = p.deck.length; if (d >= AI_DECK_N || p.out) return 0;
    if (NO_DECKOUT.some(f => f(s, p)) || DECK_REFILL.some(f => f(s, p))) return 0;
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
// Laufende Fähigkeiten nach Wirkung statt nach Kosten (je Karten-ID einmal aus dem Text nach "Ongoing:" bestimmt):
// - static: nur Werte/Schlüsselwörter ("Allies you control have +1 ATK", "… have Protector", "Your hero has +20 [Health]") – die
//   Wirkung steckt schon in ATK/Leben/Protector der Bewertung; die Fähigkeit selbst zählt nur noch wenig (sonst doppelt:
//   Battle Shout ohne eigene Allies war mehr wert als auf der Hand)
// - temp: "At end of turn, destroy this ability" – nach diesem Zug weg; upkeep: "At the start of your turn, destroy this ability
//   unless you …" – kostet jeden Zug etwas
// - sonst (Auslöser, Kräfte, Verhindern, "can't", Verbilligen …): Wirkung für die Bewertung unsichtbar – Wert nach Kosten wie bisher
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
function aiFragileHp(p) { let n = 0; for (const o of p.ongoing || []) n += aiOngKind(o.id).heroHp; return n; }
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
        if (!r.faceUp || r.card.type !== 'Quest') continue;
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
    const list = (cards || []).map(id => CARDS[id]).filter(c => c && c.type !== 'Quest' && c.type !== 'Location');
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
    return { style, persona: aiPickPersona(pid, style), aggro: Math.round(aggro * 100) / 100, control: Math.round(control * 100) / 100, avg: Math.round(avg * 100) / 100, top, w };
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
function aiHumanNoPersona(s) { for (const pid of s.humans || []) { const pl = getPlayer(s, pid).aiPlan; if (pl && pl.persona) pl.persona = null; } }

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
        // Sofort-Verbündete zählen wie Sofort-Fähigkeiten: sie wirken im Gegnerzug (erschöpfen, abfangen, Schaden) und bringen einen Körper mit
        const instAlly = c.type === 'Ally' && c.instant && !aiOld(p.id, 'instally');
        if (c.type === 'Quest' || c.type === 'Location' || !c.instant || !(instAlly || (aiOld(p.id, 'reactive') ? AI_REACTIVE_OLD : AI_REACTIVE).test(c.text || ''))) continue;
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
    if (c.type === 'Quest') return 2.5;
    if (c.type === 'Location') return locsOf(p).length ? 1.2 : 2.6;              // Location (Set drums): eine offene lohnt, weitere kaum
    const R = p.resources.length, cost = c.xCost ? 4 : (c.cost || 0);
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
    const look = c => { if (!c || c.type === 'Quest' || c.type === 'Location') return; m = Math.max(m, c.xCost ? 6 : (c.cost || 0)); };
    p.hand.forEach(look); p.deck.forEach(id => look(CARDS[id]));
    return Math.min(m, 10);
}
// Soll in diesem Zug noch eine Ressource gelegt werden? Grundsätzlich jeden Zug – außer man hat schon genug
// für die teuerste Karte, die noch kommen kann (mit etwas Reserve für zwei Karten pro Zug bei voller Hand).
function wantResource(s, p) {
    const R = p.resources.length, need = maxUsefulCost(p);
    if (R < need) return true;
    return R < need + 2 && p.hand.length >= 5;
}
// Welche Handkarte wird verdeckte Ressource? Die mit dem geringsten Nutzen jetzt:
// früh sind sehr teure Karten (7–8 bei 2–3 Ressourcen) nutzlos, spät (ab 5 Ressourcen) billige Karten.
function resourceKeepValue(s, p, c) {
    if (!c) return 0;
    const R = p.resources.length + 1, cost = c.xCost ? 4 : (c.cost || 0);
    let v = 5 + cost * 0.3 + (c.type === 'Ally' ? 0.8 : 0);
    if (cost > R + 2) v -= (cost - R - 2) * 1.5;                         // zu teuer für die nächsten Züge
    if (R >= 5 && cost <= 2) v -= (R - 3) * 0.8;                          // zu billig für das Lategame
    v -= (p.hand.filter(x => x.id === c.id).length - 1) * 1.5;           // Duplikate
    return v;
}
// Ressourcen-Aktion für diesen Zug (oder null): Quest offen, wenn bald abschließbar, sonst die nutzloseste Karte verdeckt
function chooseResourceAction(s, pid, legal) {
    const p = getPlayer(s, pid);
    const res = legal.filter(a => a.type === 'PLACE_RESOURCE');
    if (!res.length) return null;
    const qUp = res.find(a => a.faceUp && (p.hand[a.handIdx].type === 'Location' ? !locsOf(p).length : questCostOf(s, p, p.hand[a.handIdx]) <= p.resources.length + 1));   // Location offen nur, wenn noch keine offen liegt
    // Quests und Locations können nur als Ressource gelegt werden (CR 306.1) – auf der Hand nützen sie nichts. Offen gelegt bringen
    // sie eine Ressource und ihre Wirkung (Belohnung, Kraft) und kosten keine andere Karte: immer legen, auch wenn die Ressourcen
    // schon für die teuerste Karte reichen (die Grenze wantResource gilt nur für verdeckte – die kosten eine Handkarte), auch eine
    // zweite Location und Quests, die noch nicht abschließbar sind. Vorher blieb die CPU bei 6–7 Ressourcen stehen, Quests auf der
    // Hand (Holy Combo 2). Vorrang: was jetzt abschließbar ist (qUp), sonst die günstigste Quest, dann Locations. Kosten mit Rabatt (questCostOf: A Question of Gluttony je Handkarte)
    if (!aiOld(pid, 'questres')) {
        const up = res.filter(a => a.faceUp && ['Quest', 'Location'].includes(p.hand[a.handIdx].type));
        const rank = a => { const c = p.hand[a.handIdx]; return c.type === 'Quest' ? questCostOf(s, p, c) : 50 + locsOf(p).length; };
        if (qUp) return qUp;
        if (up.length) return up.sort((a, b) => rank(a) - rank(b))[0];
    }
    if (!wantResource(s, p)) return null;
    if (qUp) return qUp;
    const down = res.filter(a => !a.faceUp);
    if (!down.length) return res[0];
    down.sort((a, b) => resourceKeepValue(s, p, p.hand[a.handIdx]) - resourceKeepValue(s, p, p.hand[b.handIdx]));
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
    if (aiOld(pid, 'reslethal') || s.gameOver) return null;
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
const AI_BUDGET = { hard: 2500, normal: 1200 }, AI_FINAL_MS = 4000;   // AI_FINAL_MS: Notbremse für die Gegnerzüge der Finalisten
let _aiDeadline = Infinity;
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

function simApply(s, act, pid) { const c = cloneState(s); if (!applyAction(c, act, true, pid)) return null; autoResolve(c); return c; }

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
    return allPl(s).map(side).join('#') + '#' + (s.pe || []).filter(m => m.k !== 'playedCard').length + '#' + (s.gameOver ? 1 : 0) + '#' + (s.battle ? s.battle.att + '>' + s.battle.def : '');   // Kampf: "aus dem Kampf entfernen" ist eine Wirkung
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
function aiUseless(s, sim, act, pid) {
    if (!sim || !act) return false;
    if (aiHoldInstantAlly(s, act, pid)) return true;
    if (aiHoldRak(s, sim, act, pid)) return true;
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
function searchBestAction(state, playerId, difficulty = 'normal') { const sc = aiScripted(state, playerId); if (sc !== undefined) return sc; return aiForcedAttack(state, playerId, searchBestActionCore(state, playerId, difficulty)); }
// Detail-Log: bewertete Finalisten, wenn die Suche "Zug beenden" wählte (searchBestAction liefert dann null)
let AI_LAST_PASS = null;
function searchBestActionCore(state, playerId, difficulty = 'normal') {
    AI_LAST_PASS = null;
    let legal = getLegalActions(state, playerId);
    if (legal.length === 0) return null;
    const legal0 = legal;
    const oppPid = getOpponent(state, playerId).id;
    _aiDeadline = performance.now() + (AI_BUDGET[difficulty] || 1200);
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
    const scored = [];
    for (const act of legal) {
        const sim = simApply(state, act, playerId);
        if (!sim) continue;
        if (sim.gameOver && sim.winner === playerId) return { action: act, score: 99999, reason: 'Lethal: ' + act.desc };
        if (aiUseless(state, sim, act, playerId)) continue;                                // wirkungslos: nie wählen
        scored.push({ act, sim, score: evaluateState(sim, playerId) });
    }
    if (!scored.length) return null;
    if (difficulty === 'easy') { const it = scored[Math.floor(Math.random() * scored.length)]; return { action: it.act, score: 0, reason: it.act.desc }; }
    scored.sort((a, b) => b.score - a.score);
    const beamWidth = difficulty === 'hard' ? 5 : 3;
    const maxDepth = difficulty === 'hard' ? 3 : 2;
    const width2 = difficulty === 'hard' ? 20 : 12, finalists = difficulty === 'hard' ? 6 : 4, threatN = difficulty === 'hard' ? 8 : 5;
    const stay = () => ({ state: cloneState(state), firstAction: null, score: evaluateState(state, playerId) });
    let beam = scored.slice(0, beamWidth + 2).map(x => ({ state: x.sim, firstAction: x.act, score: x.score }));
    beam.push(stay());
    // Angriffspläne (mehrere Angriffe hintereinander) als eigene Kandidaten – der Gegnerzug wird unten mitbewertet
    if (aiTimeLeft()) for (const pl of attackPlans(state, playerId)) beam.push({ state: pl.state, firstAction: pl.first, score: evaluateState(pl.state, playerId), plan: true });
    // Ermöglicher-Pläne (Anhang → neue Kraft, z. B. Power Word: Shield auf gegnerischen Ally → Remba übernimmt ihn): beide Schritte zusammen
    if (aiTimeLeft()) for (const pl of enablerPlans(state, playerId, legal)) beam.push({ state: pl.state, firstAction: pl.first, score: evaluateState(pl.state, playerId), plan: true });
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
    // Gleiche Vorausschau für alle Finalisten: lief das Zeitbudget hier ab, bekam der zuletzt geprüfte (meist "Zug beenden") nur einen
    // abgebrochenen Gegnerzug – sah harmlos aus und gewann. So passte die CPU mit 5 bereiten Angreifern (Holy Combo 2: Nichtstun +7,9
    // statt −12,0 bei voller Rechnung). Der Gegnerzug ist auf simulateOppTurn-Schritte begrenzt; AI_FINAL_MS nur als Notbremse
    if (!aiOld(playerId, 'fairfinal')) _aiDeadline = performance.now() + AI_FINAL_MS;
    for (const it of beam.slice(0, finalists)) {
        const s = cloneState(it.state);
        if (!s.gameOver) advanceTurn(s, true);
        let score;
        if (s.gameOver) score = evaluateState(s, playerId);
        else {
            // Gegnerzug: (a) ein ganzer gieriger Zug mit mehreren Aktionen, (b) die schlimmste Einzelaktion – das Schlechtere zählt
            const turn = simulateOppTurn(cloneState(s), oppPid);
            // Blatt: kommt danach mein Zug (1 gegen 1), sind meine Allies dann wieder bereit (allyVal, s._readyNext)
            const leaf = st => { if (aiOld(playerId, 'leafready') || nextPid(st, oppPid) !== playerId) return evaluateState(st, playerId); st._readyNext = playerId; try { return evaluateState(st, playerId); } finally { delete st._readyNext; } };
            let worst = leaf(turn);
            const threat = aiDistinct(s, getLegalActions(s, oppPid)).filter(a => a.type === 'ATTACK' || a.type === 'PLAY_CARD').slice(0, threatN);
            for (const oa of threat) { const os = simApply(s, oa, oppPid); if (!os) continue; const v = leaf(os); if (v < worst) worst = v; }
            score = worst;
        }
        results.push({ action: it.firstAction, score, now: it.score, reason: it.firstAction ? it.firstAction.desc : tr('Zug beenden') });
    }
    // Rausch-Toleranz: Unterschiede unter 1 Punkt in der Vorausschau sind Rauschen der Gegner-Simulation. Unter allen Kandidaten
    // nahe am besten zählt die jetzige Lage – wie ein Mensch (Healing Touch heilte sonst einen Unverletzten, Boris flippte für
    // 1 Heilung, Piana heilte niemanden; bei sicherem Verlust hofft man so auf einen Fehler des Gegners)
    const top = Math.max(...results.map(r => r.score));
    // Ohne weitere Ressource ist alles verloren (L34: jede Option −1000000)? Dann prüfen, ob eine zusätzliche Ressource den Sieg in
    // diesem Zug bringt – eigenes Zeitfenster, die Suche oben ist schon fertig. Nur hier, weil die Prüfung teuer ist (je Angriff ~20 ms)
    if (difficulty !== 'easy' && top <= AI_LOSS + 1) {
        _aiDeadline = performance.now() + AI_RESLETHAL_MS;
        const rl = resourceLethal(state, playerId, legal0);
        if (rl) return { action: rl, score: 99999, reason: 'Ressource für Lethal: ' + rl.desc };
    }
    const near = results.filter(r => r.score >= top - (top > AI_LOSS + 1 && top < 99999 ? 1 : 0));
    best = near.sort((a, b) => b.now - a.now || b.score - a.score)[0] || null;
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
    return (best && best.action) ? best : null;
}

// Schnelle KI für Simulationen: Ressource legen (Heuristik), dann gierig die
// beste Aktion nach einem Zug Vorausschau – nur wenn sie die Lage verbessert.
function fastAiAction(state, pid, maxCands = 40) { const sc = aiScripted(state, pid); if (sc !== undefined) return sc; return aiForcedAttack(state, pid, fastAiActionCore(state, pid, maxCands)); }
function fastAiActionCore(state, pid, maxCands = 40) {
    const legal = getLegalActions(state, pid);
    if (!legal.length) return null;
    const ra = chooseResourceAction(state, pid, legal);   // gleiche Ressourcen-Regel wie die große Suche
    if (ra) return { action: ra, reason: ra.desc };
    const bl = burnLethal(state, pid, false); if (bl) return { action: bl, reason: 'Lethal (Schadensfolge)' };
    const base = evaluateState(state, pid);
    let best = null, bv = base + 0.5;
    const cands = aiDistinct(state, legal.filter(a => a.type !== 'PLACE_RESOURCE'));
    for (const act of cands.length > maxCands ? cands.slice(0, maxCands) : cands) {
        const sim = simApply(state, act, pid);
        if (!sim) continue;
        if (sim.gameOver && sim.winner === pid) return { action: act, reason: 'Lethal' };
        if (aiUseless(state, sim, act, pid)) continue;
        const v = evaluateState(sim, pid);
        if (v > bv) { bv = v; best = act; }
    }
    // Mehrere Angriffe zusammen können besser sein als jeder einzelne (Protector erschöpfen, dann durch)
    for (const pl of attackPlans(state, pid)) {
        const v = evaluateState(pl.state, pid);
        if (v > bv) { bv = v; best = pl.first; }
    }
    return best ? { action: best, score: bv, reason: best.desc } : null;
}
