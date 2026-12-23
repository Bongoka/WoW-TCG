// ============================================================================
// PUZZLES (Debug-Menü „Puzzle-Test“, features.js loadPuzzle): feste Spielstände mit festgelegter Hand, Leben, Ressourcen
// und einem Gegner, der immer dasselbe tut (Skript statt KI). Karten aus Heroes of Azeroth (1–361), wo nötig Through the
// Dark Portal (1001–1319) und Fires of Outland (2001–2246). Beide Seiten halten die Deckbau-Regeln ein (Klasse, Fraktion, Talent; Nutzer 20.12.2026).
// Läuft auch in Node (Regeltest: jede Lösung wird durchgespielt, die Ablenkungen scheitern).
//
// Konventionen: Helden sind umgedreht (keine Heldenkraft, ATK 0), außer flip: false. life = verbleibendes Leben.
// Alle Karten bereit, Allies seit Zugbeginn im Spiel (nicht frisch). Ressource legen ist nicht erlaubt (placedResource);
// gezogen wird ein unbezahlbarer Füller (Rise to the Challenge, 15). Der Gegner hat nur, was dasteht.
// Gegner-Skript: script = Aktionen in seinem Zug der Reihe nach (geht eine nicht, die nächste), respond(s) = Antwort, wenn
// er Priorität hat, protect = schützt jeden Angriff, wenn er kann, yes = beantwortet Ja/Nein-Fragen immer mit Ja.
// Ziele (win): lethal = gegnerischer Held stirbt in diesem Zug; survive = du lebst, wenn dein nächster Zug beginnt;
// kill = alle gegnerischen Allies zerstört in diesem Zug; discard = der Gegner hat keine Handkarten mehr; lethal2 = Zweizüger
// (dein Zug, Gegnerzug nach Skript, dein nächster Zug). Zusatzbedingungen (cond): noAllyLoss, noAttack, noHand.
// ============================================================================
const PUZ_FILLER = 167;                                                                   // Rise to the Challenge: gezogene Karten nie bezahlbar
const PUZ_CATS = [
    { id: 'lethal', t: 'Lethal' },
    { id: 'survive', t: 'Überleben' },
    { id: 'special', t: 'Sondermission' },
    { id: 'twoturn', t: 'Zweizüger' },
    { id: 'resource', t: 'Ressourcen' },
    { id: 'hero', t: 'Held-Rätsel' },
    { id: 'build', t: 'Deckbau' },
    { id: 'error', t: 'Fehlersuche' },
];
// Ziel-Texte je Art (Anzeige im Panel)
const PUZ_GOALS = {
    lethal: 'Besiege den gegnerischen Helden in diesem Zug.',
    survive: 'Überlebe den Zug des Gegners.',
    kill: 'Zerstöre in diesem Zug alle gegnerischen Allies.',
    discard: 'Der Gegner muss in diesem Zug alle Handkarten abwerfen.',
    lethal2: 'Besiege den gegnerischen Helden bis zum Ende deines nächsten Zuges.',
};
const PUZ_CONDS = {
    noAllyLoss: 'Kein eigener Ally darf zerstört werden.',
    noAttack: 'Kein Charakter darf angreifen.',
    noHand: 'Spiele keine Karte aus der Hand.',
};
// Zusatzbedingungen mit Zahl: maxRes = höchstens so viele Ressourcen ausgeben (Ressourcen-Puzzles)
function puzCondText(k, v) { return k === 'maxRes' ? tr`Gib höchstens ${v} Ressourcen aus.` : tr(PUZ_CONDS[k]); }
// Deckbau (pick): Wähle genau pick Karten aus pool – sie sind deine Hand. Fehlersuche (base, shown, err): eine vorgespielte
// Zugfolge im Spielstand von base scheitert, Schritt err (ab 0) ist der Fehler, fix = richtige Zugfolge.

// Bausteine für Skripte: Ziele des Gegners
const PZ = {
    myHero: s => s.p1.hero.uid,
    myAlly: id => s => { const c = s.p1.allies.find(a => a.id === id); return c && c.uid; },
    foeAlly: id => s => { const c = s.p2.allies.find(a => a.id === id); return c && c.uid; },
    topCard: (pl, id) => s => { const it = [...(s.chain || [])].reverse().find(x => x.kind === 'card' && x.pl === pl && (!id || x.card.id === id)); return it && it.card.uid; },
};

const PZ_PROT = 'Beschützt jeden Angriff mit mindestens 1 ATK, wenn er kann.';
// Puzzle: me/foe = Seiten (hero, life, res, allies, weapons, armors, ongoing, hand), ai = Verhalten des Gegners (Text),
// sol = Lösung, line = Lösungsweg für den Regeltest, bad = Köder-Wege, die scheitern müssen.
// Schritte: 'play:Karte>Ziel,Ziel', 'play:Karte#X>Ziel', 'act:Karte>Ziel', 'atk:Angreifer>Verteidiger', 'pick:Text', 'end' (Zugende),
// 'pass', 'wait' (passen, bis Kette und Kampf vorbei sind). pick: Kartenname der Wahl oder '-' für Nein/Durchlassen.
// Fehlende Prioritätsfenster werden mit Passen übersprungen.
const PUZZLES = [
    // ------------------------------------------------------------ Lethal
    { id: 'L1', cat: 'lethal', stars: 2, t: 'Schatten vor dem Wächter',
      me: { hero: 11, res: 4, weapons: [331], hand: [103, 102, 105, 1087] },
      foe: { hero: 8, life: 7, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Stealth (1), dann mit Krol Blade angreifen (1): Igvand darf nicht schützen, 3 Schaden. Erst danach Sinister Strike (2): 1 + 3 = 4. Zusammen 7. Sinister Strike zwischen Stealth und Angriff zerstört Stealth, weil dein Held Schaden verursacht. Waylay erschöpft Igvand, kostet aber zu viel.',
      line: ['play:Stealth', 'atk:Kayleitha>Warrax', 'pick:Krol Blade', 'wait', 'play:Sinister Strike>Warrax'],
      bad: [['play:Stealth', 'wait', 'play:Sinister Strike>Warrax', 'wait', 'atk:Kayleitha>Warrax', 'pick:Krol Blade']] },
    { id: 'L2', cat: 'lethal', stars: 3, t: 'Zweimal im Schatten',
      me: { hero: 11, res: 9, weapons: [336], armors: [288], hand: [103, 104, 1087, 91] },
      foe: { hero: 8, life: 7, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Stealth (1), Angriff mit Thrash Blade (2): 3 Schaden (Eye of Rend +1), Igvand darf nicht schützen. Thrash Blade macht Held und Waffe beim ersten Treffer wieder bereit. Veil of Night (3) gibt erneut Stealth, zweiter Angriff (2): wieder 3. Shiv (1): 7. Genau 9 Ressourcen. Der Treffer zerstört Stealth – ohne Veil of Night schützt Igvand den zweiten Angriff.',
      line: ['play:Stealth', 'atk:Kayleitha>Warrax', 'pick:Thrash Blade', 'wait', 'play:Veil of Night', 'wait', 'atk:Kayleitha>Warrax', 'pick:Thrash Blade', 'wait', 'play:Shiv>Warrax'],
      bad: [['play:Stealth', 'atk:Kayleitha>Warrax', 'pick:Thrash Blade', 'wait', 'atk:Kayleitha>Warrax', 'pick:Thrash Blade', 'wait', 'play:Shiv>Warrax']] },
    { id: 'L3', cat: 'lethal', stars: 3, t: 'Leeroy kommt zuletzt',
      me: { hero: 3, res: 4, allies: [45, 192], hand: [198] },
      foe: { hero: 9, life: 8, allies: [253] }, protect: true, ai: PZ_PROT,
      sol: 'Rayder aktivieren: Allies +2 ATK beim Angreifen. Kor greift an, Ophelia schützt und ist danach erschöpft. Jetzt Leeroy (4) mit Ferocity: 6 + 2 (Rayder, gilt auch für später gespielte Allies) = 8. Früher gespielt erschöpft Leeroy Rayder und Kor, und Ophelia schützt gegen Leeroy.',
      line: ['act:Rayder', 'atk:Kor Cindervein>Gorebelly', 'wait', 'play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Gorebelly'],
      bad: [['play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Gorebelly']] },
    { id: 'L4', cat: 'lethal', stars: 3, t: 'Das Finale der Kombos',
      me: { hero: 11, heroExh: true, res: 8, weapons: [315], hand: [99, 102, 91, 97, 1087, 1082] },
      foe: { hero: 9, life: 13 },
      sol: 'Gouge (1) auf den Helden, Sinister Strike (2): 3 Schaden, Backstab (3) auf den erschöpften Helden: 5, Eviscerate (2) mit den drei Combos aus dem Friedhof: 5. Zusammen 13. Dein Held ist erschöpft und kann nicht angreifen – die Reihenfolge der Combos entscheidet. Shiv und Kick machen nur 1 bzw. 2 Schaden – zu wenig pro Ressource.',
      line: ['play:Gouge>Gorebelly', 'play:Sinister Strike>Gorebelly', 'play:Backstab>Gorebelly', 'play:Eviscerate#3>Gorebelly'],
      bad: [['play:Kick>Gorebelly', 'play:Shiv>Gorebelly', 'play:Sinister Strike>Gorebelly', 'play:Eviscerate#2>Gorebelly']] },
    { id: 'L5', cat: 'lethal', stars: 4, t: 'Thangals Doppelhieb',
      me: { hero: 16, flip: false, res: 8, ongoing: [29], hand: [25, 25, 25, 17] },
      foe: { hero: 9, life: 8 },
      sol: 'Maul (2), Maul (2): je +1 ATK für diesen Zug, eine Maul wird wegen Form (1) zerstört, die +1 ATK bleiben. Angriff: 2 (Mauls) + 2 (Predatory Strikes) = 4. Thangal umdrehen (3): Thangal ist wieder bereit. Zweiter Angriff: 4. Drei Mauls und ein Angriff schaffen nur 5.',
      line: ['play:Maul', 'play:Maul', 'pick:Maul', 'atk:Thangal>Gorebelly', 'pass', 'act:Thangal', 'atk:Thangal>Gorebelly'],
      bad: [['play:Maul', 'play:Maul', 'pick:Maul', 'play:Maul', 'pick:Maul', 'atk:Thangal>Gorebelly']] },
    { id: 'L6', cat: 'lethal', stars: 4, t: 'Leeroys Opfer',
      me: { hero: 2, res: 7, allies: [207], hand: [198, 134, 163, 166] },
      foe: { hero: 8, life: 9, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Spiele Leeroy (4). Solange sein Eintritts-Effekt noch auf der Kette liegt: Lie in Wait (1) auf Leeroy (+1) – und erst wenn es abgehandelt ist, Mezzik aktivieren und Leeroy zerstören: 7 Schattenschaden, die Igvand nicht abfangen kann. Steal Essence (2): 9. Aktivierst du Mezzik direkt als Antwort auf Lie in Wait, zählt Leeroy noch mit 6. Wartest du zu lange, erschöpft Leeroy Mezzik. Rally the Troops ist zu teuer.',
      line: ['play:Leeroy Jenkins', 'pass', 'play:Lie in Wait>Leeroy Jenkins,Crazy Igvand', 'pass', 'act:Mezzik Darkspark>Warrax', 'pick:Leeroy', 'wait', 'play:Steal Essence>Warrax'],
      bad: [['play:Leeroy Jenkins', 'pass', 'play:Lie in Wait>Leeroy Jenkins,Crazy Igvand', 'act:Mezzik Darkspark>Warrax', 'pick:Leeroy', 'wait', 'play:Steal Essence>Warrax'],
            ['play:Leeroy Jenkins', 'pass', 'act:Mezzik Darkspark>Warrax', 'pick:Leeroy', 'wait', 'play:Steal Essence>Warrax'],
            ['play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Warrax', 'wait', 'play:Steal Essence>Warrax']] },
    { id: 'L7', cat: 'lethal', stars: 5, t: 'Die Flöte des Feuers',
      me: { hero: 11, res: 7, weapons: [315], armors: [310], hand: [257, 91, 93, 102] },
      foe: { hero: 8, life: 11, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Piccolo (1) erschöpft alle Helden und Allies: Igvand kann nicht schützen und der gegnerische Held ist erschöpft – aber deiner auch. Rak Skyfury (1) macht deinen Helden wieder bereit (Piccolo vorher oder als Antwort auf Rak). Angriff mit Barman Shanker (2): 4 Schaden. Noch während des Angriffs Backstab (3): 3 + 4 = 7, denn Barman hat im Angriff auf einen erschöpften Helden +2. Zusammen 11. Nach dem Kampf macht Backstab nur 5. Es geht auch ohne Schlag: Angriff ohne Waffe, im Kampf Backstab (7) und Sinister Strike (5) – dann bleibt 1 Schaden übrig.',
      line: ['act:Piccolo of the Flaming Fire', 'play:Rak Skyfury', 'atk:Kayleitha>Warrax', 'pick:Barman Shanker', 'play:Backstab>Warrax'],
      bad: [['act:Piccolo of the Flaming Fire', 'play:Rak Skyfury', 'atk:Kayleitha>Warrax', 'pick:Barman Shanker', 'wait', 'play:Backstab>Warrax']] },
    { id: 'L8', cat: 'lethal', stars: 3, t: 'Echo im Schatten',
      me: { hero: 11, res: 4, allies: [259], hand: [103, 105, 1087, 1082, 93] },
      foe: { hero: 9, life: 10, allies: [236] }, protect: true, ai: PZ_PROT,
      sol: 'Stealth (1), dann Waylay (2) auf Fa’tafi: Mit Stealth macht Waylay Schaden in Höhe ihres Lebens (6). Skorn schickt 6 Schattenschaden an den gegnerischen Helden, Fa’tafi stirbt. Shiv (1) auf den Helden: 1, Skorn greift ungeschützt an: 3. Zusammen 10. Shiv vor Waylay zerstört Stealth. Greift Skorn zuerst an, schützt Fa’tafi und Skorn stirbt.',
      line: ['play:Stealth', 'wait', 'play:Waylay>Fa\'tafi', 'wait', 'play:Shiv>Gorebelly', 'atk:Skorn, Mistress of Shadow>Gorebelly'],
      bad: [['play:Stealth', 'wait', 'play:Shiv>Gorebelly', 'wait', 'play:Waylay>Fa\'tafi', 'atk:Skorn, Mistress of Shadow>Gorebelly']] },
    { id: 'L9', cat: 'lethal', stars: 4, t: 'Chromies Zeitsprung',
      me: { hero: 8, res: 4, allies: [277, 192], hand: [198, 144, 163] },
      foe: { hero: 4, life: 14, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Kor greift an, Igvand schützt und bleibt erschöpft. Spiele Leeroy (4) und aktiviere Chromie, bevor sein Eintritts-Effekt sie erschöpft: Extrazug. Leeroy greift mit Ferocity an (6). Im Extrazug ist Leeroy wieder bereit, Igvand nicht (der Gegner hatte keinen Ready-Step): Lie in Wait (+1) und Angriff (7), Mocking Blow (1). Zusammen 14. Ohne Leeroy im ersten Zug sind es weniger.',
      line: ['atk:Kor Cindervein>Graccus', 'wait', 'play:Leeroy Jenkins', 'pass', 'act:Chromie', 'wait', 'atk:Leeroy Jenkins>Graccus', 'end',
             'play:Lie in Wait>Leeroy Jenkins,Crazy Igvand', 'atk:Leeroy Jenkins>Graccus', 'wait', 'play:Mocking Blow>Graccus'],
      bad: [['atk:Kor Cindervein>Graccus', 'act:Chromie', 'play:Mocking Blow>Graccus', 'end', 'atk:Kor Cindervein>Graccus', 'play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Graccus'],
            ['atk:Kor Cindervein>Graccus', 'wait', 'play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Graccus']] },
    { id: 'L10', cat: 'lethal', stars: 3, t: 'Omedus’ Urteil',
      me: { hero: 12, flip: false, res: 8, hand: [88, 82, 80, 89, 78] },
      foe: { hero: 4, life: 7, hand: [PUZ_FILLER, PUZ_FILLER, PUZ_FILLER, PUZ_FILLER, PUZ_FILLER] }, ai: 'Hat 5 Karten auf der Hand.',
      sol: 'Shadowform (3), Mind Spike (2): 2 Schattenschaden, der Gegner wirft 2 Karten ab, 3 bleiben. Omedus umdrehen (3): 7 − 3 = 4, mit Shadowform 5. Zusammen 7. Smite ist Holy und zerstört Shadowform, Mind Blast ist zu teuer für alles zusammen.',
      line: ['play:Shadowform', 'pass', 'play:Mind Spike>Graccus', 'pass', 'act:Omedus the Punisher>Graccus'],
      bad: [['play:Mind Blast>Graccus', 'act:Omedus the Punisher>Graccus']] },
    // ------------------------------------------------------------ Überleben
    { id: 'S4', cat: 'survive', stars: 2, t: 'Erschöpfen im Vorschlag',
      me: { hero: 4, life: 3, res: 4, hand: [159, 68, 2049, 152] },
      foe: { hero: 9, allies: [262, 269, 246] },
      script: [{ attack: 262 }, { attack: 269 }, { attack: 246 }], ai: 'Greift nacheinander mit Vaerik, Mal’wi und Kagra deinen Helden an.',
      sol: 'Antworte auf den Angriffsvorschlag: Exhaustion (2) auf Vaerik, Hammer of Justice (2) auf Mal’wi. Der Angreifer wird erschöpft, der Angriff ist beim Auflösen nicht mehr möglich. Kagra macht 1 Schaden. Ist der Angriff erst durch, ist der Angreifer schon erschöpft.',
      line: ['play:Exhaustion>Vaerik Proudhoof', 'play:Hammer of Justice>Watcher Mal\'wi'],
      bad: [['play:Hammer of Justice>Kagra of the Crossroads', 'play:Exhaustion>Vaerik Proudhoof']] },
    { id: 'S5', cat: 'survive', stars: 2, t: 'Jin’lak und der zweite Beschützer',
      me: { hero: 4, life: 4, res: 2, allies: [181, 192], hand: [161, 1058, 65] },
      foe: { hero: 9, res: 3, allies: [244, 262] },
      script: [{ power: 244, to: [PZ.myAlly(181)] }, { attack: 262 }], ai: 'Jin’lak (3): Donna kann nicht schützen. Dann greift Vaerik deinen Helden an.',
      sol: 'Guard Duty (2) auf Kor gibt ihm Protector, er schützt gegen Vaerik. Guard Duty auf Donna bringt nichts, sie darf nicht schützen.',
      line: ['play:Guard Duty>Kor Cindervein', 'pick:Kor Cindervein'],
      bad: [['play:Guard Duty>Donna Calister']] },
    { id: 'S1', cat: 'survive', stars: 3, t: 'Donnas Wache',
      me: { hero: 8, life: 3, res: 2, allies: [181], hand: [144, 141, 172, 148] },
      foe: { hero: 4, allies: [187, 175, 192] },
      script: [{ attack: 175 }, { attack: 192 }], ai: 'Hannah: Deine Helden und Allies können nicht schützen. Anika und Kor greifen nacheinander deinen Helden an.',
      sol: 'Mocking Blow (1) auf Hannah, abwarten, dann Execute (1) auf die jetzt beschädigte Hannah. Ohne Hannah darf Donna schützen: Sie fängt Anika ab und wird beim Angriff von Kor wieder bereit. Stalwart Protector hilft nicht: Wegen Hannah darf auch dein Held nicht schützen. Withdraw kostet 3.',
      line: ['play:Mocking Blow>Hannah the Unstoppable', 'pass', 'play:Execute>Hannah the Unstoppable', 'pick:Donna', 'pick:Donna'],
      bad: [['play:Stalwart Protector', 'play:Mocking Blow>Kor Cindervein']] },
    { id: 'S3', cat: 'survive', stars: 3, t: 'Frost Nova zur rechten Zeit',
      me: { hero: 5, life: 3, res: 4, hand: [55, 56, 51] },
      foe: { hero: 9, res: 3, allies: [262], hand: [264] },
      script: [{ play: 264 }, { attack: 262 }, { attack: 264 }], ai: 'Spielt Vesh’ral (Ferocity), dann greifen Vaerik und Vesh’ral deinen Helden an.',
      sol: 'Warte, bis Vesh’ral im Spiel ist und Vaerik angreifen will. Dann Frost Nova (4): Vaerik und Vesh’ral können nicht angreifen, Vesh’ral (1 Leben) stirbt. Als Antwort auf Vesh’ral trifft Frost Nova sie nicht, sie liegt noch auf der Kette. Frostbolt hält nur einen auf.',
      line: ['pass', 'play:Frost Nova'],
      bad: [['play:Frost Nova'], ['play:Frostbolt>Vaerik Proudhoof']] },
    { id: 'S2', cat: 'survive', stars: 3, t: 'Gegenzauber-Duell',
      me: { hero: 5, life: 6, res: 5, hand: [51, 51, 1052, 48] },
      foe: { hero: 15, res: 9, hand: [53, 56, 51] },
      script: [{ play: 53, to: [PZ.myHero] }, { play: 56, to: [PZ.myHero] }],
      respond: s => { const t = PZ.topCard(1, 51)(s); return t && !(s.puzzle.used || {}).cs ? (s.puzzle.used = { cs: 1 }, { play: 51, to: [() => t] }) : null; },
      ai: 'Fireball auf deinen Helden, dann Frostbolt. Kontert deinen ersten Counterspell.',
      sol: 'Counterspell A (2) auf Fireball, der Gegner kontert A, dann Counterspell B (2) auf seinen Counterspell (oder auch auf Fireball). Die Kette löst von oben auf: Fireball wird unterbrochen, Frostbolt macht nur 3. Mana Shield hilft nur gegen Kampfschaden von Allies, Blink nur beim Verteidigen.',
      line: ['play:Counterspell>Fireball', 'play:Counterspell>Counterspell'],
      bad: [['play:Counterspell>Fireball']] },
    { id: 'S6', cat: 'survive', stars: 3, t: 'Sarmoths Opfer',
      me: { hero: 2, life: 2, res: 2, allies: [130], hand: [1139, 152, 120, 161] },
      foe: { hero: 9, allies: [262, 269] },
      script: [{ attack: 262 }, { attack: 269 }], ai: 'Vaerik und Mal’wi greifen an – wegen Sarmoth nur Sarmoth, solange das geht.',
      sol: 'Desperate Block (2) auf Sarmoth verhindert 2 der 5 Schaden von Vaerik: Er überlebt mit 1 Leben und muss danach auch Mal’wi abfangen – dass er dabei stirbt, ist egal. Sneak macht Sarmoth unangreifbar, dann treffen beide Angriffe deinen Helden. Corruption wirkt erst in deinem Zug.',
      line: ['play:Desperate Block>Sarmoth'],
      bad: [['play:Sneak>Sarmoth'], ['play:Corruption>Vaerik Proudhoof']] },
    { id: 'S7', cat: 'survive', stars: 3, t: 'Schildschlag',
      me: { hero: 8, life: 6, res: 3, armors: [302], hand: [147, 147, 152, 148] },
      foe: { hero: 15, res: 7, allies: [262], hand: [53, 56] },
      script: [{ play: 53, to: [PZ.myHero] }, { play: 56, to: [PZ.myHero] }, { attack: 262 }], ai: 'Fireball und Frostbolt auf deinen Helden, dann greift Vaerik an.',
      sol: 'Shield Bash kostet nichts, wenn du Wall of the Dead erschöpfst – das geht nur einmal. Den zweiten Shield Bash bezahlst du (3). Ziel muss der gegnerische Held sein, nur dann darfst du unterbrechen: einer gegen Fireball, einer gegen Frostbolt. Vaerik macht 5, du hast noch 1 Leben. Mit einem Ally als Ziel unterbricht Shield Bash nichts.',
      line: ['play:Shield Bash>Ta\'zo', 'pick:Wall of the Dead', 'pick:Fireball', 'pass', 'play:Shield Bash>Ta\'zo', 'pick:Frostbolt'],
      bad: [['play:Shield Bash>Vaerik Proudhoof', 'pick:Wall of the Dead', 'play:Shield Bash>Ta\'zo', 'pick:Fireball']] },
    { id: 'S8', cat: 'survive', stars: 3, t: 'Zweimal Tarus',
      me: { hero: 8, life: 6, res: 1, allies: [180], hand: [170, 144, 152, 148] },
      foe: { hero: 9, res: 1, allies: [271, 262] },
      script: [{ attack: 271 }, { attack: 271 }, { attack: 262 }], yes: true, ai: 'Windseer Tarus greift deinen Helden an, zahlt (1), wird bereit und greift erneut an. Dann Vaerik.',
      sol: 'Sudden Reversal (1) auf Igvand, er schützt gegen den ersten Angriff von Tarus: Mit 4 ATK tötet er Tarus, der zweite Angriff fällt aus. Vaerik macht 5, 1 Leben bleibt. Schützt Igvand gegen Vaerik, machen die beiden Tarus-Angriffe zusammen 6.',
      line: ['play:Sudden Reversal>Crazy Igvand', 'pick:Crazy Igvand'],
      bad: [['pick:-', 'pick:-', 'play:Sudden Reversal>Crazy Igvand', 'pick:Crazy Igvand']] },
    { id: 'S9', cat: 'survive', stars: 4, t: 'Vexras Rache',
      me: { hero: 5, life: 3, res: 3, hand: [52, 56, 152, 158] },
      foe: { hero: 9, allies: [265, 246] },
      script: [{ attack: 265 }, { attack: 246 }], ai: 'Vexra und Kagra greifen deinen Helden an.',
      sol: 'Vexra macht beim Sterben 1 Schaden pro Karte in deiner Hand, gezählt erst beim Auflösen. Spiele also zuerst Sneak und Caught Off-Guard (je 1, Ziel egal) und töte Vexra erst dann mit Fire Blast (1): Nur Frostbolt bleibt, 1 Schaden. Kagra macht noch 1. Frostbolt auf Vexra kostet alle Ressourcen, dann treffen dich 3.',
      line: ['play:Sneak>Kagra of the Crossroads', 'play:Caught Off-Guard>Kagra of the Crossroads', 'play:Fire Blast>Vexra Darkfall'],
      bad: [['play:Frostbolt>Vexra Darkfall'], ['play:Fire Blast>Vexra Darkfall']] },
    { id: 'S10', cat: 'survive', stars: 3, t: 'Kampfrausch',
      me: { hero: 1, life: 5, res: 3, hand: [77, 159, 1077, 87] },
      foe: { hero: 9, res: 16, allies: [262], hand: [273, 154, 236] },
      script: [{ play: 273 }, { play: 154 }, { play: 236 }, { attack: 262 }, { attack: 273 }, { attack: 236 }], ai: 'Spielt Ya’mon, Lust for Battle und Fa’tafi, dann greifen alle deinen Helden an.',
      sol: 'Lust for Battle gibt allen Allies Ferocity. Exhaustion (2) auf Vaerik und, sobald Lust for Battle im Spiel ist, Dispel Magic (1) darauf: Ya’mon und Fa’tafi sind frisch und dürfen ohne Ferocity nicht angreifen. Renew heilt erst zu Beginn deines Zuges, Shadow Word: Pain kostet alle Ressourcen und hält keinen Angreifer auf.',
      line: ['play:Exhaustion>Vaerik Proudhoof', 'play:Dispel Magic>Lust for Battle'],
      bad: [['play:Exhaustion>Vaerik Proudhoof'], ['play:Shadow Word: Pain>Vaerik Proudhoof'], ['play:Renew>Boris Brightbeard', 'play:Exhaustion>Vaerik Proudhoof']] },
    // ------------------------------------------------------------ Sondermissionen
    { id: 'P1', cat: 'special', win: 'survive', cond: { noAllyLoss: 1 }, stars: 2, t: 'Flammenstoß',
      me: { hero: 1, life: 20, res: 3, allies: [192, { id: 204, dmg: 2 }], hand: [78, 160, 1077, 152] },
      foe: { hero: 15, res: 7, hand: [54] },
      script: [{ play: 54 }], ai: 'Spielt Flamestrike: 3 Feuerschaden an jeden deiner Charaktere.',
      sol: 'Als Antwort auf Flamestrike: Flash Heal (1) auf Maxum, er hat dann keinen Schaden und überlebt 3. Fall Back (2) auf Kor, denn 3 Schaden töten ihn trotz jeder Heilung. Renew heilt erst zu Beginn deines Zuges.',
      line: ['play:Flash Heal>Maxum Ironbrew', 'play:Fall Back>Kor Cindervein'],
      bad: [['play:Fall Back>Maxum Ironbrew']] },
    { id: 'P2', cat: 'special', win: 'lethal', cond: { noAllyLoss: 1 }, stars: 2, t: 'Lhurgs Falle',
      me: { hero: 9, res: 2, allies: [262, 269], hand: [137, 144, 141, 146] },
      foe: { hero: 4, life: 9, allies: [199] },
      respond: s => { const l = s.p2.allies.find(a => a.id === 199 && !a.exhausted); const t = l && s.p1.allies.find(a => a.exhausted); return t ? { power: 199, to: [() => t.uid] } : null; },
      ai: 'Lhurg zerstört sofort jeden erschöpften Ally von dir.',
      sol: 'Charge (1) auf Lhurg: Erschöpft kann er seine Kraft nicht nutzen. Dann greifen Vaerik und Mal’wi an (8), Mocking Blow (1) auf den Helden: 9. Mocking Blow und Execute auf Lhurg töten ihn zwar, dann fehlt aber 1 Schaden. Rend wirkt erst in deinem nächsten Zug.',
      line: ['play:Charge>Lhurg Venomblade', 'atk:Vaerik Proudhoof>Graccus', 'atk:Watcher Mal\'wi>Graccus', 'play:Mocking Blow>Graccus'],
      bad: [['atk:Vaerik Proudhoof>Graccus', 'play:Charge>Lhurg Venomblade'],
            ['play:Mocking Blow>Lhurg Venomblade', 'wait', 'play:Execute>Lhurg Venomblade', 'wait', 'atk:Vaerik Proudhoof>Graccus', 'wait', 'atk:Watcher Mal\'wi>Graccus'],
            ['play:Rend>Graccus', 'play:Charge>Lhurg Venomblade', 'atk:Vaerik Proudhoof>Graccus', 'wait', 'atk:Watcher Mal\'wi>Graccus']] },
    { id: 'C3', cat: 'special', win: 'lethal', cond: { noHand: 1 }, stars: 2, t: 'Vom Brett',
      me: { hero: 3, res: 6, weapons: [336], armors: [288, 307, 283], allies: [185] },
      foe: { hero: 4, life: 18 },
      sol: 'Jeder Angriff macht 6 (Ring 1, Thrash Blade 2, Eye of Rend 1, Breastplate 2). Angriff 1 (2): Thrash Blade macht Held und Waffe bereit. Angriff 2 (2). Galway aktivieren: Held und Waffe bereit. Angriff 3 (2). Thrash Blade wirkt nur beim ersten Treffer.',
      line: ['atk:Elendril>Graccus', 'pick:Thrash Blade', 'atk:Elendril>Graccus', 'pick:Thrash Blade', 'act:Galway Steamwhistle', 'atk:Elendril>Graccus', 'pick:Thrash Blade'] },
    { id: 'C4', cat: 'special', win: 'kill', stars: 3, t: 'Die Wache bricht',
      me: { hero: 10, res: 7, hand: [106, 113, 109, 116] },
      foe: { hero: 4, allies: [188, 188, 188, 182] },
      sol: 'Chain Lightning (5) mit 3, 2, 1 auf die drei Guards, Frost Shock (2) auf Dorric. Danach sterben die Guards in Wellen: erst die mit 3 Schaden, dann haben die anderen 1 Leben weniger, und so weiter. Lightning Bolt und Frost Shock töten nicht alle.',
      line: ['play:Chain Lightning>Ironforge Guards,Ironforge Guards,Ironforge Guards', 'play:Frost Shock>Dorric the Martyr'],
      bad: [['play:Lightning Bolt>Ironforge Guards', 'play:Frost Shock>Ironforge Guards']] },
    { id: 'C5', cat: 'special', win: 'lethal', cond: { noAttack: 1 }, stars: 3, t: 'Skorns Echo',
      me: { hero: 15, res: 8, allies: [259], hand: [54, 52, 55, 56] },
      foe: { hero: 9, life: 14, allies: [249, 253, 236] },
      sol: 'Flamestrike (7): 3 auf den Helden und je 3 auf die drei Allies. Skorn antwortet für jeden Ally mit 3 Schattenschaden auf den Helden: 12. Fire Blast (1): 14. Frost Nova trifft auch alle, aber nur mit 1.',
      line: ['play:Flamestrike', 'play:Fire Blast>Gorebelly'],
      bad: [['play:Frost Nova', 'wait', 'play:Frostbolt>Gorebelly', 'wait', 'play:Fire Blast>Gorebelly']] },
    { id: 'P3', cat: 'special', win: 'survive', cond: { noAllyLoss: 1 }, stars: 3, t: 'Unverwundbar',
      me: { hero: 14, life: 3, res: 1, allies: [42], hand: [35, 170, 163, 158] },
      foe: { hero: 9, allies: [276] },
      script: [{ attack: 276 }, { attack: 276 }, { attack: 276 }, { attack: 276 }], ai: 'Zy’lah greift deinen Helden an, sooft sie bereit ist.',
      sol: 'Zy’lah wird bereit, sooft sie einem Ally Kampfschaden zufügt. Bestial Wrath (1) auf Old Bones: +3 ATK, und aller Schaden an ihm wird verhindert. Er schützt: Zy’lah fügt keinen Schaden zu, wird nicht bereit und stirbt an 7 Schaden. Sudden Reversal tötet sie auch, aber Old Bones stirbt mit.',
      line: ['play:Bestial Wrath>Old Bones', 'pick:Old Bones'],
      bad: [['play:Sudden Reversal>Old Bones', 'pick:Old Bones']] },
    { id: 'Z1', cat: 'twoturn', stars: 3, t: 'Leeroy muss warten',
      me: { hero: 8, res: 4, allies: [175, 192], hand: [198, 144, 152] },
      foe: { hero: 4, life: 17, allies: [180] }, protect: true, ai: PZ_PROT + ' Tut in seinem Zug nichts.',
      sol: 'Zug 1: Kor greift zuerst an (Igvand schützt), dann Anika (5), Mocking Blow (1). Zug 2: wieder Kor als Köder, Anika (5), erst danach Leeroy (4) mit Ferocity (6). Zusammen 17. Leeroy im ersten Zug erschöpft Anika und Kor, sie werden im zweiten Zug nicht bereit.',
      line: ['atk:Kor Cindervein>Graccus', 'wait', 'atk:Anika Berlyn>Graccus', 'wait', 'play:Mocking Blow>Graccus', 'end',
             'atk:Kor Cindervein>Graccus', 'wait', 'atk:Anika Berlyn>Graccus', 'wait', 'play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Graccus'],
      bad: [['atk:Kor Cindervein>Graccus', 'wait', 'atk:Anika Berlyn>Graccus', 'wait', 'play:Leeroy Jenkins', 'wait', 'atk:Leeroy Jenkins>Graccus', 'end',
             'atk:Leeroy Jenkins>Graccus', 'wait', 'play:Mocking Blow>Graccus']] },
    { id: 'P5', cat: 'special', win: 'discard', stars: 3, t: 'Kopflos',
      me: { hero: 12, res: 11, hand: [88, 80, 82, 77, 89] },
      foe: { hero: 4, life: 30, ongoing: [66], hand: [PUZ_FILLER, PUZ_FILLER, PUZ_FILLER, PUZ_FILLER, PUZ_FILLER] }, ai: 'Hat 5 Karten auf der Hand. Devotion Aura verhindert 1 Schaden.',
      sol: 'Dispel Magic (1) auf Devotion Aura, sonst wird von jedem Zauber 1 Schaden verhindert. Shadowform (3), Mind Blast (5): 3 Schaden, 3 Karten. Mind Spike (2): 2 Schaden, 2 Karten. Genau 11 Ressourcen. Smite ist Holy und zerstört Shadowform.',
      line: ['play:Dispel Magic>Devotion Aura', 'play:Shadowform', 'play:Mind Blast>Graccus', 'play:Mind Spike>Graccus'],
      bad: [['play:Shadowform', 'play:Mind Blast>Graccus', 'play:Mind Spike>Graccus']] },
    { id: 'P7', cat: 'special', win: 'lethal', cond: { noHand: 1 }, stars: 3, t: 'Opfer im Angriff',
      me: { hero: 4, res: 3, allies: [207, 175], ongoing: [{ id: 62, on: 175 }], hand: [166, 1058, 163] },
      foe: { hero: 8, life: 6, allies: [180, 222] }, protect: true, ai: PZ_PROT,
      sol: 'Anika greift an (Blessing of Might: +1 ATK beim Angreifen), ein Beschützer fängt sie ab. Noch im Kampf zerstört Mezzik die angreifende Anika: 6 Schattenschaden. Vor oder nach dem Kampf hat Anika nur 5 ATK. Mit Rally the Troops wäre es einfach – aber die Hand ist tabu.',
      line: ['atk:Anika Berlyn>Warrax', 'pass', 'act:Mezzik Darkspark>Warrax', 'pick:Anika'],
      bad: [['atk:Anika Berlyn>Warrax', 'wait', 'act:Mezzik Darkspark>Warrax', 'pick:Anika']] },
    // ------------------------------------------------------------ Zweizüger (dein Zug, Gegnerzug nach Skript, dein nächster Zug)
    { id: 'Z2', cat: 'twoturn', stars: 3, t: 'Langsames Gift',
      me: { hero: 2, res: 4, hand: [120, 134, 132, 128] },
      foe: { hero: 9, life: 6 }, ai: 'Tut in seinem Zug nichts.',
      sol: 'Zug 1: Corruption (2) und Steal Essence (2): 2 Schaden. Zu Beginn deines nächsten Zuges tickt Corruption: 1. Zug 2: Shadow Bolt (3): 3. Zusammen 6. Shadow Bolt zuerst bringt nur 3 + 2 = 5: Dauerschaden gehört in den ersten Zug.',
      line: ['play:Corruption>Gorebelly', 'play:Steal Essence>Gorebelly', 'end', 'play:Shadow Bolt>Gorebelly'],
      bad: [['play:Shadow Bolt>Gorebelly', 'end', 'play:Corruption>Gorebelly', 'play:Steal Essence>Gorebelly']] },
    // ------------------------------------------------------------ Held-Rätsel (je Azeroth-Held eines, die Heldenkraft ist der Schlüssel)
    { id: 'H1', cat: 'hero', cond: { noAllyLoss: 1 }, stars: 2, t: 'Boris’ kleine Heilung',
      me: { hero: 1, flip: false, res: 1, allies: [217, { id: 192, dmg: 2 }], hand: [170, 152] },
      foe: { hero: 9, life: 4, allies: [248] }, protect: true, ai: PZ_PROT,
      sol: 'Ka’tali schützt den ersten Angriff und macht 1 Schaden – genug für Sha’lin (1 Leben) oder den angeschlagenen Kor. Boris (X = 1) heilt Kor, Kor greift zuerst an und überlebt. Sha’lin trifft ungeschützt: 4. Greift Sha’lin zuerst an, stirbt sie.',
      line: ['act:Boris Brightbeard#1>Kor Cindervein', 'atk:Kor Cindervein>Gorebelly', 'wait', 'atk:Sha\'lin Nightwind>Gorebelly'],
      bad: [['act:Boris Brightbeard#1>Kor Cindervein', 'atk:Sha\'lin Nightwind>Gorebelly', 'wait', 'atk:Kor Cindervein>Gorebelly']] },
    { id: 'H2', cat: 'hero', win: 'kill', stars: 3, t: 'Dizdemonas Blutzoll',
      me: { hero: 2, flip: false, life: 6, res: 5, hand: [134, 120, 128] },
      foe: { hero: 9, allies: [236, 246] },
      sol: 'Steal Essence (2) tötet Kagra und heilt Dizdemona um 2: 8 Leben. Erst danach Dizdemona (3) mit X = 6 oder 7 auf Fa’tafi – sie überlebt. Steal Essence auf Fa’tafi lässt Kagra übrig, und ohne die Heilung kann Dizdemona höchstens 5 Schaden auf sich legen.',
      line: ['play:Steal Essence>Kagra of the Crossroads', 'wait', 'act:Dizdemona#7>Fa\'tafi'],
      bad: [['play:Steal Essence>Fa\'tafi', 'wait', 'act:Dizdemona#7>Kagra of the Crossroads']] },
    { id: 'H3', cat: 'hero', stars: 2, t: 'Elendrils Bogen',
      me: { hero: 3, flip: false, res: 7, hand: [311, 319, 33, 1042] },
      foe: { hero: 9, life: 6 },
      sol: 'Elendril (1): Fernkampfwaffen +3 ATK – das gilt auch für eine Waffe, die erst danach ins Spiel kommt (CR 714.3e). Ancient Bone Bow (3), Angriff mit Schlag (2): 2 + 3 = 5. Wing Clip (1): 6. Die Dwarven Hand Cannon hat nur 1 ATK.',
      line: ['act:Elendril', 'play:Ancient Bone Bow', 'atk:Elendril>Gorebelly', 'pick:Ancient Bone Bow', 'wait', 'play:Wing Clip>Gorebelly'],
      bad: [['play:Dwarven Hand Cannon', 'act:Elendril', 'atk:Elendril>Gorebelly', 'pick:Dwarven Hand Cannon']] },
    { id: 'H4', cat: 'hero', win: 'survive', stars: 2, t: 'Graccus’ Schild',
      me: { hero: 4, flip: false, life: 4, res: 3, hand: [2050, 2049, 158] },
      foe: { hero: 15, res: 4, allies: [246], hand: [53] },
      script: [{ play: 53, to: [PZ.myHero] }, { attack: 246 }], ai: 'Fireball (4 Schaden) auf deinen Helden, dann greift Kagra an.',
      sol: 'Graccus (3) verhindert die nächsten 3 Schaden an deinem Helden – auch als Antwort auf Fireball. Fireball macht 1, Kagra 1: 2 Leben bleiben. Hammer of the Righteous und Caught Off-Guard halten nur Kagra auf – Fireball allein tötet dich, und Guarded by the Light schützt nur Allies.',
      line: ['act:Graccus>Graccus'],
      bad: [['play:Caught Off-Guard>Kagra of the Crossroads']] },
    { id: 'H5', cat: 'hero', win: 'survive', stars: 2, t: 'Litoris Eisblick',
      me: { hero: 5, flip: false, life: 5, res: 3, hand: [52, 158, 170] },
      foe: { hero: 9, res: 3, allies: [262, 269], hand: [264] },
      script: [{ play: 264 }, { attack: 262 }, { attack: 269 }, { attack: 264 }], ai: 'Spielt Vesh’ral (Ferocity), dann greifen Vaerik, Mal’wi und Vesh’ral deinen Helden an.',
      sol: 'Litori (2): Vaerik kann nicht angreifen. Fire Blast (1) auf Vesh’ral, sobald sie im Spiel ist. Mal’wi macht 3, 2 Leben bleiben. Caught Off-Guard schwächt Vaerik nur um 2: Dann treffen dich 3 + 3.',
      line: ['act:Litori Frostburn>Vaerik Proudhoof', 'play:Fire Blast>Vesh\'ral'],
      bad: [['play:Caught Off-Guard>Vaerik Proudhoof', 'play:Fire Blast>Vesh\'ral']] },
    { id: 'H6', cat: 'hero', stars: 3, t: 'Moonshadows neues Blatt',
      me: { hero: 6, flip: false, res: 6, hand: [22, 23, 27, 24], deck: Array(16).fill(52), topId: 52 },
      foe: { hero: 9, life: 6 }, ai: 'Dein Deck besteht nur aus Fire Blasts (Puzzle-Regel: beim Mischen kommen die Fire Blasts nach oben).',
      sol: 'Moonshadow (3) mischt deine 4 Handkarten ins Deck und zieht 4 Fire Blasts. Mit den 3 übrigen Ressourcen: 3 × 2 = 6. Innervate (4) zieht nur 3 Fire Blasts, für die dann 2 Ressourcen bleiben. Natural Selection vorher verkleinert die Hand.',
      line: ['act:Moonshadow', 'play:Fire Blast>Gorebelly', 'play:Fire Blast>Gorebelly', 'play:Fire Blast>Gorebelly'],
      bad: [['play:Natural Selection>Gorebelly', 'act:Moonshadow']] },
    { id: 'H7', cat: 'hero', win: 'kill', stars: 2, t: 'Timmos Hinrichtung',
      me: { hero: 7, flip: false, res: 8, hand: [99, 93, 1087, 105] },
      foe: { hero: 9, allies: [236, { id: 273, exh: true }] },
      sol: 'Timmo (5) und Coup de Grâce (2) zerstören je einen erschöpften Ally. Ya’mon ist schon erschöpft, Fa’tafi erschöpft Gouge (1). Genau 8. Waylay kostet 1 mehr als Gouge, dann fehlt eine Ressource.',
      line: ['play:Gouge>Fa\'tafi', 'act:Timmo Shadestep>Fa\'tafi', 'play:Coup de Grâce>Ya\'mon'],
      bad: [['play:Waylay>Fa\'tafi', 'act:Timmo Shadestep>Fa\'tafi', 'play:Shiv>Ya\'mon']] },
    { id: 'H8', cat: 'hero', win: 'survive', cond: { noAllyLoss: 1 }, stars: 2, t: 'Warrax hält stand',
      me: { hero: 8, flip: false, life: 6, res: 1, allies: [192], hand: [170, 152] },
      foe: { hero: 9, allies: [262, 246] },
      script: [{ attack: 262, def: PZ.myAlly(192) }, { attack: 262 }, { attack: 246, def: PZ.myAlly(192) }, { attack: 246 }], ai: 'Vaerik und Kagra greifen Kor an (geht das nicht, deinen Helden).',
      sol: 'Warrax (1) bekommt Protector und schützt Kor vor Vaerik: 5 Schaden, 1 Leben bleibt. Kagra macht Kor nur 1 Schaden. Mit Sneak greifen beide deinen Helden an (6), mit Sudden Reversal sterben Kor und Vaerik gemeinsam.',
      line: ['act:Warrax', 'pick:Warrax'],
      bad: [['play:Sneak>Kor Cindervein'], ['play:Sudden Reversal>Kor Cindervein']] },
    { id: 'H9', cat: 'hero', stars: 2, t: 'Gorebellys Rabatt',
      me: { hero: 9, flip: false, res: 3, weapons: [337], hand: [142, 144, 286] },
      foe: { hero: 4, life: 8 },
      sol: 'Gorebelly (1): Der nächste Schlag kostet 3 weniger, also nichts. Heroic Strike (1), Angriff mit Truesilver Champion: 7. Mocking Blow (1): 8. Ohne Gorebelly kostet der Schlag 3, mit Edgemaster’s Handguards immer noch 2.',
      line: ['act:Gorebelly', 'play:Heroic Strike', 'atk:Gorebelly>Graccus', 'pick:Truesilver Champion', 'wait', 'play:Mocking Blow>Graccus'],
      bad: [['play:Heroic Strike', 'play:Mocking Blow>Graccus']] },
    { id: 'H10', cat: 'hero', stars: 3, t: 'Grennans Opfergabe',
      me: { hero: 10, flip: false, res: 5, allies: [{ id: 273, dmg: 2 }, 246], hand: [109] },
      foe: { hero: 4, life: 8, allies: [222], ongoing: [66] }, protect: true, ai: PZ_PROT + ' Devotion Aura verhindert 1 Schaden an jedem seiner Charaktere.',
      sol: 'Ya’mon hat +1 ATK pro Schaden. Kagra greift zuerst an (Warden Tonarin schützt). Grennan (5) trifft deinen Ya’mon mit 3 (9 ATK) und heilt deinen Helden. Ya’mon trifft ungeschützt: 9 − 1 = 8. Grennan auf den gegnerischen Helden bringt wegen Devotion Aura nur 2 + 5.',
      line: ['atk:Kagra of the Crossroads>Graccus', 'wait', 'act:Grennan Stormspeaker>Ya\'mon,Grennan Stormspeaker', 'wait', 'atk:Ya\'mon>Graccus'],
      bad: [['atk:Kagra of the Crossroads>Graccus', 'wait', 'act:Grennan Stormspeaker>Graccus,Grennan Stormspeaker', 'wait', 'atk:Ya\'mon>Graccus']] },
    { id: 'H11', cat: 'hero', win: 'kill', stars: 2, t: 'Kayleitha im Schatten',
      me: { hero: 11, flip: false, life: 3, res: 4, weapons: [331], hand: [103, 104, 1087] },
      foe: { hero: 9, allies: [{ id: 236, dmg: 3 }] },
      sol: 'Stealth (1), dann Kayleitha (2): Solange sie Stealth hat, wird aller Kampfschaden an ihr verhindert. Angriff auf Fa’tafi mit Krol Blade (1): 3 Schaden töten sie, die 3 Schaden zurück werden verhindert. Veil of Night gibt auch Stealth, schützt aber nicht vor Kampfschaden.',
      line: ['play:Stealth', 'act:Kayleitha', 'atk:Kayleitha>Fa\'tafi', 'pick:Krol Blade'],
      bad: [['play:Veil of Night', 'atk:Kayleitha>Fa\'tafi', 'pick:Krol Blade']] },
    { id: 'H12', cat: 'hero', stars: 2, t: 'Omedus’ Strafe',
      me: { hero: 12, flip: false, res: 5, hand: [82, 251, 88] },
      foe: { hero: 4, life: 6, hand: [PUZ_FILLER, PUZ_FILLER, PUZ_FILLER] }, ai: 'Hat 3 Karten auf der Hand.',
      sol: 'Mind Spike (2): 1 Schaden, der Gegner wirft 1 Karte ab. Erst wenn Mind Spike abgehandelt ist, Omedus (3): 7 − 2 = 5. Zusammen 6. Mias lässt auch 1 Karte abwerfen, macht aber keinen Schaden. Shadowform ist zu teuer für alles zusammen.',
      line: ['play:Mind Spike>Graccus', 'wait', 'act:Omedus the Punisher>Graccus'],
      bad: [['play:Mias the Putrid', 'act:Omedus the Punisher>Graccus']] },
    { id: 'H13', cat: 'hero', stars: 3, t: 'Radaks Opfer',
      me: { hero: 13, flip: false, res: 6, allies: [127, 246], hand: [134] },
      foe: { hero: 8, life: 12, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Kagra greift zuerst an (Igvand schützt), Infernal trifft mit 6. Danach zerstört Radak (X = 6) den erschöpften Infernal: 6. Zusammen 12. Greift Infernal zuerst an, kommt nur Kagra (1) durch. Opferst du Infernal vor dem Angriff, fehlen seine 6 Kampfschaden.',
      line: ['atk:Kagra of the Crossroads>Warrax', 'wait', 'atk:Infernal>Warrax', 'wait', 'act:Radak Doombringer>Warrax'],
      bad: [['atk:Infernal>Warrax', 'wait', 'atk:Kagra of the Crossroads>Warrax', 'wait', 'act:Radak Doombringer>Warrax']] },
    { id: 'H14', cat: 'hero', stars: 2, t: 'Sen’zirs Rückruf',
      me: { hero: 14, flip: false, res: 8, allies: [274], gy: [38, 36], hand: [33] },
      foe: { hero: 9, life: 6 }, ai: 'In deinem Friedhof: Fury und Bloodclaw.',
      sol: 'Sen’zir (3) holt Fury aus dem Friedhof, Fury (5) hat Ferocity und greift mit Zorm (+1 beim Angreifen) an: 6. Bloodclaw ist billiger, darf frisch aber nicht angreifen.',
      line: ['act:Sen\'zir Beastwalker', 'pick:Fury', 'play:Fury', 'atk:Fury>Gorebelly'],
      bad: [['act:Sen\'zir Beastwalker', 'pick:Bloodclaw', 'play:Bloodclaw', 'play:Arcane Shot>Gorebelly', 'atk:Zorm Stonefury>Gorebelly']] },
    { id: 'H15', cat: 'hero', win: 'kill', stars: 3, t: 'Ta’zo gegen die Wache',
      me: { hero: 15, flip: false, res: 4, hand: [52, 1053, 55] },
      foe: { hero: 8, allies: [188, 188, 188] },
      sol: 'Jede Ironforge Guard hat +1 Leben pro anderer Guard (1/3). Ta’zo (3) tötet eine, die anderen haben nur noch 2 Leben. Fire Blast (1) tötet die zweite, die letzte hat 1 Leben: Scorch (0). Frost Nova trifft alle, tötet aber keine.',
      line: ['act:Ta\'zo>Ironforge Guards', 'wait', 'play:Fire Blast>Ironforge Guards', 'wait', 'play:Scorch>Ironforge Guards'],
      bad: [['play:Frost Nova', 'wait', 'play:Scorch>Ironforge Guards']] },
    { id: 'H16', cat: 'hero', stars: 2, t: 'Thangals Bärenhieb',
      me: { hero: 16, flip: false, res: 5, ongoing: [29], hand: [17, 25, 18] },
      foe: { hero: 8, life: 4, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Bash (2) erschöpft Igvand und gibt Bear Form: Thangal hat 2 ATK (Predatory Strikes). Angriff: 2. Thangal umdrehen (3) macht ihn bereit, zweiter Angriff: 2. Mit Maul schützt Igvand den ersten Angriff.',
      line: ['play:Bash>Crazy Igvand', 'atk:Thangal>Warrax', 'pass', 'act:Thangal', 'atk:Thangal>Warrax'],
      bad: [['play:Maul', 'atk:Thangal>Warrax', 'pass', 'act:Thangal', 'atk:Thangal>Warrax']] },
    // ------------------------------------------------------------ Ressourcen (genug Ressourcen da – aber nur wenige dürfen ausgegeben werden)
    { id: 'R1', cat: 'resource', cond: { maxRes: 7 }, stars: 3, t: 'Dreimal zuschlagen?',
      me: { hero: 9, res: 10, weapons: [336], hand: [142, 257, 145, 144] },
      foe: { hero: 4, life: 16 },
      sol: 'Heroic Strike (1): Thrash Blade hat 5 ATK. Angriff (2): Thrash Blade macht Held und Waffe beim ersten Treffer wieder bereit. Zweiter Angriff (2): 10. Mortal Strike (2): 1 + 5 = 6. Zusammen 16 für genau 7 Ressourcen. Rak Skyfury für einen dritten Angriff kostet 8.',
      line: ['play:Heroic Strike', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'play:Mortal Strike>Graccus'],
      bad: [['play:Heroic Strike', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'play:Rak Skyfury', 'wait', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'play:Mocking Blow>Graccus']] },
    { id: 'R2', cat: 'resource', cond: { maxRes: 6 }, stars: 4, t: 'Der billige Dolch',
      me: { hero: 11, res: 10, weapons: [315], hand: [99, 91, 102, 1082, 2069, 1087] },
      foe: { hero: 8, life: 12, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Gouge (1) erschöpft den gegnerischen Helden. Angriff ohne Schlag: Dein Held hat 0 ATK, Igvand schützt also nicht. Solange dein Held einen erschöpften Helden angreift, hat Barman Shanker 4 ATK – noch im Kampf Backstab (3): 7, Sinister Strike (2): 5. Zusammen 12 für 6 Ressourcen.',
      line: ['play:Gouge>Warrax', 'atk:Kayleitha>Warrax', 'pick:-', 'play:Backstab>Warrax', 'play:Sinister Strike>Warrax'],
      bad: [['play:Kick>Warrax', 'play:Jackknife>Warrax', 'play:Shiv>Warrax', 'play:Sinister Strike>Warrax']] },
    // ------------------------------------------------------------ Deckbau (wähle Karten aus dem Vorrat – sie sind deine Hand)
    { id: 'B1', cat: 'build', pick: 2, pool: [142, 144, 144, 257, 286, 289, 168, 137, 1139], stars: 2, t: 'Zwei Karten für den Schmied',
      me: { hero: 9, res: 8, weapons: [336] },
      foe: { hero: 4, life: 15 },
      sol: 'Heroic Strike und Rak Skyfury. Heroic Strike: Thrash Blade hat 5 ATK. Zwei Angriffe (Thrash Blade macht beim ersten Treffer bereit), dann Rak Skyfury: Held und Waffe wieder bereit, dritter Angriff. 15 für 8 Ressourcen. Edgemaster’s Handguards sparen zu wenig, Girdle of Uther ist zu teuer.',
      solPick: [142, 257], line: ['play:Heroic Strike', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'play:Rak Skyfury', 'wait', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade'],
      bad: [{ pick: [142, 286], line: ['play:Heroic Strike', 'play:Edgemaster\'s Handguards', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade', 'wait', 'atk:Gorebelly>Graccus', 'pick:Thrash Blade'] }] },
    { id: 'B2', cat: 'build', pick: 3, pool: [99, 91, 102, 103, 1087, 1082, 1090, 105, 93], stars: 4, t: 'Drei Karten für Kayleitha',
      me: { hero: 11, res: 6, weapons: [315] },
      foe: { hero: 8, life: 12, allies: [180] }, protect: true, ai: PZ_PROT,
      sol: 'Gouge, Backstab und Sinister Strike. Gouge (1) auf den Helden, Angriff ohne Schlag (0 ATK: Igvand schützt nicht). Im Kampf hat Barman Shanker 4 ATK, weil dein Held einen erschöpften Helden angreift: Backstab (3) 7, Sinister Strike (2) 5. Mit Stealth und Schlag kommst du nicht hin.',
      solPick: [99, 91, 102], line: ['play:Gouge>Warrax', 'atk:Kayleitha>Warrax', 'pick:-', 'play:Backstab>Warrax', 'play:Sinister Strike>Warrax'],
      bad: [{ pick: [103, 1087, 102], line: ['play:Stealth', 'atk:Kayleitha>Warrax', 'pick:Barman Shanker', 'wait', 'play:Sinister Strike>Warrax', 'wait', 'play:Shiv>Warrax'] }] },
    // ------------------------------------------------------------ Fehlersuche (Spielstand eines anderen Puzzles, vorgespielte Zugfolge scheitert)
    { id: 'F1', cat: 'error', base: 'L3', stars: 1, t: 'Leeroy zu früh?',
      shown: ['play:Leeroy Jenkins', 'act:Rayder', 'wait', 'atk:Leeroy Jenkins>Gorebelly'], err: 0,
      sol: 'Fehler: Leeroy kommt zuerst. Sein Eintritts-Effekt erschöpft Rayder und Kor. Erst Rayder aktivieren und Kor angreifen lassen (Ophelia schützt einmal), dann Leeroy.' },
    { id: 'F2', cat: 'error', base: 'S8', stars: 2, t: 'Der falsche Moment',
      shown: ['pick:-', 'pick:-', 'play:Sudden Reversal>Crazy Igvand', 'pick:Crazy Igvand'], err: 0,
      sol: 'Igvand muss schon den ersten Angriff von Tarus abfangen (Sudden Reversal vorher): Dann stirbt Tarus und greift kein zweites Mal an. So kommen beide Tarus-Angriffe durch (6).' },
    { id: 'F3', cat: 'error', base: 'L8', stars: 2, t: 'Stealth verloren',
      shown: ['play:Stealth', 'wait', 'play:Shiv>Gorebelly', 'wait', 'play:Waylay>Fa\'tafi', 'atk:Skorn, Mistress of Shadow>Gorebelly'], err: 2,
      sol: 'Shiv vor Waylay: Dein Held verursacht Schaden, Stealth wird zerstört – Waylay macht dann keinen Schaden. Erst Waylay, dann Shiv.' },
];

function puzIdx(id) { return PUZZLES.findIndex(p => p.id === id); }
function puzOf(s) { const pz = s && s.puzzle ? PUZZLES[puzIdx(s.puzzle.id)] : null; return pz && pz.base ? puzBase(pz) : pz; }
// Fehlersuche: Spielstand, Gegner und Ziel kommen vom Puzzle base
function puzBase(pz) { if (!pz.base) return pz; const b = PUZZLES[puzIdx(pz.base)]; return Object.assign({}, b, { id: pz.id, cat: pz.cat, win: puzWin(b) }); }
function puzWin(pz) { return pz.win || (pz.cat === 'twoturn' ? 'lethal2' : pz.cat === 'resource' || pz.cat === 'hero' || pz.cat === 'build' ? 'lethal' : pz.cat); }
function puzSpent(s) { return s.puzzle && s.puzzle.res0 !== undefined ? s.puzzle.res0 - getReadyRes(s.p1) : 0; }

// Spielstand eines Puzzles aufbauen (reines JSON, s.puzzle = { id, res })
function buildPuzzleState(pz, pickHand) {
    pz = puzBase(pz);
    const meHero = pz.me.hero, foeHero = pz.foe.hero;
    const s = newGameState(meHero, [], foeHero, []);
    const foeTurn = puzWin(pz) === 'survive';
    s.turn = foeTurn ? 7 : 6; s.activePlayer = foeTurn ? 2 : 1; s.phase = 'main'; s.placedResource = true;
    s.lastTurnOf = { 1: 6, 2: foeTurn ? 7 : 5 };
    s.puzzle = { id: pz.id, res: null, start: s.turn, step: 0, foeTurns: 0 };
    s.stopAll = true;                                                                      // jedes Fenster anhalten, in dem du etwas tun kannst
    const mk = (id, pid) => { const c = makeCardInst(id, false, pid); c.allowedClasses = null; c.allowedFactions = null; c.heroReq = null; c.talentReq = null; c.raceReq = null; return c; };
    for (const [p, d] of [[s.p1, pz.me], [s.p2, pz.foe]]) {
        p.mulliganed = true;
        p.hero.flipped = d.flip === false ? false : true;
        if (d.heroExh) p.hero.exhausted = true;                                             // Held erschöpft (kein Angriff)
        if (d.life !== undefined) p.hero.damage = Math.max(0, (CARDS[d.hero].hp || 0) - d.life);
        // Hand nach Kosten und Name sortiert: die Reihenfolge im Puzzle verrät sonst, welche Karten Köder sind (standen immer rechts)
        p.hand = (p.id === 1 && pickHand ? pickHand : d.hand || []).map(id => mk(id, p.id)).sort((x, y) => (x.cost || 0) - (y.cost || 0) || x.name.localeCompare(y.name));
        p.deck = d.deck ? d.deck.slice() : Array(20).fill(PUZ_FILLER);                     // deck: oberste Karte zuletzt
        p.graveyard = (d.gy || []).map(id => mk(id, p.id));
        if (d.topId) p.puzTop = d.topId;
        p.resources = Array.from({ length: d.res || 0 }, () => ({ card: makeCardInst(PUZ_FILLER, false, p.id), faceUp: false, exhausted: false }));
        const spec = x => typeof x === 'number' ? { id: x } : x;
        for (const a of (d.allies || []).map(spec)) {
            const c = mk(a.id, p.id); c.joinedTurn = a.fresh ? s.turn : 0; c.exhausted = !!a.exh; if (a.dmg) c.damage = a.dmg;
            if (CARDS[a.id].totem) c.isTotem = true;
            p.allies.push(c);
        }
        for (const id of d.weapons || []) p.hero.weapons.push(Object.assign(mk(id, p.id), { exhausted: false }));
        for (const id of d.armors || []) p.hero.armors.push(Object.assign(mk(id, p.id), { exhausted: false }));
        for (const o of (d.ongoing || []).map(spec)) {                                  // on: angehängt an den eigenen Ally mit dieser ID
            const c = Object.assign(mk(o.id, p.id), { exhausted: false });
            if (o.on) { const h = p.allies.find(x => x.id === o.on); if (h) c.attachedTo = h.uid; }
            p.ongoing.push(c);
        }
    }
    refreshDisplay(s);
    s.puzzle.res0 = getReadyRes(s.p1);
    return s;
}

// Puzzle-Regel topId (Moonshadow): Mischen legt alle Karten mit dieser ID nach oben – sonst hinge das Puzzle am Zufall
if (typeof shuffleInPlace === 'function') {
    const _pzShuf = shuffleInPlace;
    shuffleInPlace = function (p) { if (p && p.puzTop) { const top = p.puzTop; p.deck = [...p.deck.filter(id => id !== top), ...p.deck.filter(id => id === top)]; return; } return _pzShuf.apply(this, arguments); };
}
// Skript-Schritt → Aktion (oder null, wenn nicht möglich)
function puzAction(s, st) {
    const pid = 2, p = s.p2, tg = st.to ? st.to.map(f => { const u = f(s); return u ? [u] : null; }) : null;
    if (tg && tg.some(x => !x)) return null;
    let a = null;
    if (st.play) { const i = p.hand.findIndex(c => c.id === st.play); if (i < 0) return null; a = { type: 'PLAY_CARD', handIdx: i, ...(tg ? { targets: tg } : {}) }; }
    else if (st.attack) {
        const c = p.allies.find(x => x.id === st.attack); if (!c) return null;
        // Ziel: st.def, sonst dein Held, sonst das erste erlaubte Ziel (Sarmoth: "can attack only this ally if able")
        const ts = attackTargets(s, c).map(x => x.uid);
        const d = st.def ? st.def(s) : ts.includes(s.p1.hero.uid) ? s.p1.hero.uid : ts[0];
        if (!d) return null;
        a = { type: 'ATTACK', attackerUid: c.uid, defenderUid: d };
    } else if (st.power) {
        const c = p.allies.find(x => x.id === st.power) || (p.hero.id === st.power ? p.hero : null); if (!c) return null;
        const pw = (FX[c.id] && FX[c.id].powers || [])[st.k || 0]; if (!pw) return null;
        a = { type: 'ACTIVATE', srcUid: c.uid, key: pw.key, ...(tg ? { targets: tg } : {}) };
    }
    if (!a) return null;
    a.actorId = pid;
    return validateAction(s, a, pid) ? null : a;
}
// Nächste Aktion im Gegnerzug (driveCpu) oder null = Zug beenden
function puzCpuAction(s) {
    const pz = puzOf(s); if (!pz || !pz.script) return null;
    while (s.puzzle.step < pz.script.length) {
        const st = pz.script[s.puzzle.step++];
        const a = puzAction(s, st); if (a) return a;
    }
    return null;
}
// Antwort des Gegners, wenn er Priorität hat (engine.js priorityStep): Aktion oder null = passen
function puzRespond(s, pid) {
    const pz = puzOf(s); if (!pz || !pz.respond || pid !== 2) return null;
    const st = pz.respond(s); return st ? puzAction(s, st) : null;
}
// Entscheidungen des Gegners (engine.js aiPick): schützt immer, wenn protect; sonst undefined = normale KI
function puzPick(s, d) {
    const pz = puzOf(s); if (!pz || d.pid !== 2) return undefined;
    // yes: Ja/Nein-Fragen immer mit Ja (Windseer Tarus zahlt immer)
    if (pz.yes && d.opts.some(o => o.v === false || o.v === 0)) { const y = d.opts.find(o => o.v === true || o.v === 1); if (y) return y.v; }
    // Schützt jeden Angriff mit mindestens 1 ATK (ein Held mit 0 ATK ist kein Köder)
    if (d.k === 'E:protectDo') {
        const o = d.opts.find(x => x.v !== '__none'), b = s.battle, att = b && findCharacter(s, b.att); if (!pz.protect || !o || !att) return '__none';
        const w = b.strikeA ? findCharacter(s, b.strikeA) : null;                         // geschlagene Waffe wie im Kampfschaden (engine.js combatPacket)
        const atk = atkOf(s, att, { attacking: true, weapon: att.type === 'Hero' ? w : null }) + (att.type !== 'Hero' && w ? weaponAtk(s, w, { attacking: true }) : 0);
        return atk > 0 ? o.v : '__none';
    }
    return undefined;
}
// Ergebnis festhalten und die Partie beenden (wie warsong.js)
function puzEnd(s, ok, why) {
    if (s.puzzle.res) return;
    s.puzzle.res = { ok, why };
    s.gameOver = true; s.winner = ok ? 1 : 2; s.queue = []; s.win = null; s.pending = null; s.battle = null; s.chain = [];
}
// Ergebnis ohne Ende der Partie durch die Engine (Held gestorben): aus gameOver/winner ableiten
function puzResult(s) {
    if (!s || !s.puzzle) return null;
    if (s.puzzle.res) return s.puzzle.res;
    if (!s.gameOver) return null;
    const pz = puzOf(s), w = puzWin(pz);
    const mr = pz.cond && pz.cond.maxRes, sp = puzSpent(s);
    if (s.winner === 1 && mr !== undefined && sp > mr) return { ok: false, why: tr`Gegnerischer Held besiegt – aber mit ${sp} statt höchstens ${mr} Ressourcen.` };
    if (s.winner === 1 && (w === 'lethal' || w === 'lethal2' || w === 'survive')) return { ok: true, why: tr('Gegnerischer Held besiegt.') };
    return { ok: false, why: s.winner === 2 ? tr('Dein Held wurde besiegt.') : s.winner === 1 ? tr('Gegnerischer Held besiegt – aber das war nicht das Ziel.') : tr('Unentschieden.') };
}
// Zugwechsel: Überleben geschafft bzw. Zug ohne Lösung vorbei
TURN_START_RULE.push((s, p) => {
    const pz = puzOf(s); if (!pz || s.puzzle.res) return;
    const w = puzWin(pz);
    if (p.id === 2) s.puzzle.foeTurns++;
    s.placedResource = true;                                                               // Puzzle-Regel: keine Ressource legen (auch im zweiten Zug)
    if (w === 'survive' && p.id === 1) puzEnd(s, true, tr('Überlebt!'));
    else if (w !== 'survive' && p.id === 2 && (w !== 'lethal2' || s.puzzle.foeTurns > 1)) puzEnd(s, false, tr('Dein Zug ist vorbei.'));
});
onEvt('destroyed', (s, d) => {
    const pz = puzOf(s); if (!pz || s.puzzle.res || !d.snap || d.snap.type !== 'Ally') return;
    if (pz.cond && pz.cond.noAllyLoss && d.snap.wasCtrl === 1) puzEnd(s, false, tr`${d.snap.name} wurde zerstört.`);
    else if (puzWin(pz) === 'kill' && d.snap.wasCtrl === 2 && !s.p2.allies.length && s.p1.hero.damage < hpOf(s, s.p1.hero)) puzEnd(s, true, tr('Alle gegnerischen Allies zerstört.'));
});
onEvt('proposes', (s, d) => { const pz = puzOf(s); if (pz && !s.puzzle.res && pz.cond && pz.cond.noAttack && d.apid === 1) puzEnd(s, false, tr('Ein Charakter hat angegriffen.')); });
onEvt('cardPlayed', (s, d) => { const pz = puzOf(s); if (pz && !s.puzzle.res && pz.cond && pz.cond.noHand && d.pid === 1 && d.fromHand) puzEnd(s, false, tr('Du hast eine Karte aus der Hand gespielt.')); });
onEvt('cardDiscarded', (s, d) => { const pz = puzOf(s); if (pz && !s.puzzle.res && puzWin(pz) === 'discard' && d.pid === 2 && !s.p2.hand.length) puzEnd(s, true, tr('Die Hand des Gegners ist leer.')); });

// ---------------------------------------------------------------- Durchspielen ohne Oberfläche (Regeltest)
// Gegner und Engine laufen weiter, bis du entscheiden musst oder das Puzzle entschieden ist
function puzSettle(s) {
    for (let n = 0; n < 400; n++) {
        if (s.gameOver) return;
        if (s.pending) { if (s.pending.pid === 1) return; const d = s.pending; s.pending = null; s.queue.unshift({ op: 'call', k: d.k, a: d.a, v: aiPick(s, d) }); process(s); continue; }
        if (!isIdle(s)) { process(s); if (!s.pending && !isIdle(s) && !s.gameOver && !resumeStalled(s, 'puzzle')) return; continue; }
        if (s.activePlayer === 1) return;
        const a = puzCpuAction(s);
        if (!a || !applyAction(s, a, true, 2)) applyAction(s, { type: 'END_TURN', actorId: 2 }, true, 2);
    }
}
// Passt eine Aktion zum Schritt? 'play:Karte#X>Ziel,Ziel', 'act:Karte>Ziel', 'atk:A>B', 'pick:Text', 'end', 'pass'
function puzStepMatch(s, a, st) {
    const [kind, rest = ''] = st.split(/:(.*)/s), [head, tgts] = rest.split('>'), [name, x] = head.split('#');
    const nm = u => nameOf(s, u);
    const tgOk = () => !tgts || JSON.stringify((a.targets || []).flat().map(nm)) === JSON.stringify(tgts.split(','));
    if (kind === 'pass') return a.type === 'PASS';
    if (kind === 'end') return a.type === 'END_TURN';
    // pick: Name der gewählten Karte (sprachunabhängig), '-' = Nein/Durchlassen, sonst Text der Möglichkeit
    if (kind === 'pick') { if (a.type !== 'CHOOSE') return false; if (rest === '-') return a.v === '__none' || a.v === 0 || a.v === false;
        const n = typeof a.v === 'string' && locate(s, a.v) ? nm(a.v) : ''; return (!!n && n.includes(rest)) || String(a.desc || '').includes(rest); }
    if (kind === 'atk') return a.type === 'ATTACK' && nm(a.attackerUid) === name && nm(a.defenderUid) === tgts;
    if (kind === 'act') return a.type === 'ACTIVATE' && nm(a.srcUid) === name && (x === undefined || +a.x === +x) && tgOk();
    if (kind === 'play') { const c = a.type === 'PLAY_CARD' && getPlayer(s, 1).hand[a.handIdx]; return !!c && c.name === name && (x === undefined || +a.x === +x) && tgOk(); }
    return false;
}
// Aktion direkt aus dem Schritt bauen, wenn die Engine sie nicht aufzählt (getLegalActions bietet bei mehreren Zielen höchstens
// 16 Kombinationen an – im Spiel klickt man frei). Nur 'play'/'act' mit Zielen, geprüft mit validateAction.
function puzBuild(s, st) {
    const [kind, rest = ''] = st.split(/:(.*)/s), [head, tgts] = rest.split('>'), [name, x] = head.split('#');
    if (!tgts || (kind !== 'play' && kind !== 'act')) return null;
    const used = [], uidOf = n => { const e = inPlay(s).find(e => e.c.name === n && !used.includes(e.c.uid)); if (e) used.push(e.c.uid); return e && e.c.uid; };
    const targets = tgts.split(',').map(n => [uidOf(n)]); if (targets.some(t => !t[0])) return null;
    let a;
    if (kind === 'play') { const i = s.p1.hand.findIndex(c => c.name === name); if (i < 0) return null; a = { type: 'PLAY_CARD', handIdx: i, targets }; }
    else { const e = inPlay(s).find(e => e.pid === 1 && e.c.name === name && FX[e.c.id] && FX[e.c.id].powers); if (!e) return null; a = { type: 'ACTIVATE', srcUid: e.c.uid, key: FX[e.c.id].powers[0].key, targets }; }
    if (x !== undefined) a.x = +x;
    a.actorId = 1;
    return validateAction(s, a, 1) ? null : a;
}
function puzOptions(s) {
    const acts = getLegalActions(s, 1).filter(a => a.type !== 'PLACE_RESOURCE');
    if (!s.pending && canActMain(s, 1)) acts.push({ type: 'END_TURN', actorId: 1 });
    return acts;
}
// Spielt die Schritte durch (fehlende Fenster: Passen) und danach passend zu Ende: { ok, why } oder Fehler im Schritt
function puzRunLine(id, steps, pickHand) {
    const s = buildPuzzleState(PUZZLES[puzIdx(id)], pickHand); s.humans = [1]; s.real = false;
    puzSettle(s);
    for (const st of steps) {
        if (st === 'wait') {                                                                // passen, bis die Kette leer und kein Kampf mehr ist
            for (let n = 0; n < 40 && !puzResult(s) && !canActMain(s, 1); n++) {
                const d = s.pending; if (!d || d.pid !== 1) break;
                const no = d.kind === 'choose' && ((d.opts || []).find(o => o.v === 0 || o.v === false || o.v === '__none') || d.opts[0]);
                applyAction(s, d.kind === 'choose' ? { type: 'CHOOSE', v: no.v, actorId: 1 } : { type: 'PASS', actorId: 1 }, true, 1); puzSettle(s);
            }
            continue;
        }
        let a = null;
        for (let n = 0; n < 25 && !puzResult(s); n++) {
            a = puzOptions(s).find(o => puzStepMatch(s, o, st)); if (a) break;
            const d = s.pending, no = d && d.kind === 'choose' && !st.startsWith('pick:') && (d.opts || []).find(o => o.v === 0 || o.v === false);
            const p = d && d.kind === 'priority' && st !== 'pass' ? { type: 'PASS' } : no ? { type: 'CHOOSE', v: no.v } : null;
            if (!p) break;
            applyAction(s, { ...p, actorId: 1 }, true, 1); puzSettle(s);
        }
        if (puzResult(s)) return { ...puzResult(s), early: st };
        if (!a && !s.pending && canActMain(s, 1)) a = puzBuild(s, st);
        if (!a && s.pending && s.pending.kind === 'priority') a = puzBuild(s, st);
        if (!a) return { ok: false, why: 'Schritt nicht möglich: ' + st, stuck: true, opts: puzOptions(s).map(o => o.desc || o.type) };
        applyAction(s, { ...a, actorId: 1 }, true, 1); puzSettle(s);
    }
    // Rest: passen, Fragen mit „Nein“/erster Möglichkeit beantworten, Zug beenden
    for (let n = 0; n < 80 && !puzResult(s); n++) {
        const d = s.pending, o = puzOptions(s);
        const a = d && d.kind === 'choose' ? (o.find(x => x.v === 0 || x.v === false || x.v === '__none') || o[0]) : o.find(x => x.type === 'PASS') || o.find(x => x.type === 'END_TURN');
        if (!a) break;
        applyAction(s, { ...a, actorId: 1 }, true, 1); puzSettle(s);
    }
    return puzResult(s) || { ok: false, why: 'kein Ergebnis', stuck: true };
}
