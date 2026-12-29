// ============================================================================
// REGELKARTEN für Raids und Dungeons (Info-Knopf „i“ im Spielen-Bildschirm; Fenster: psRaidRules in playsetup.js).
// Lädt erst beim ersten Öffnen (LAZY_JS.raidrules). Jeder Text zweisprachig [Deutsch, Englisch] wie im Changelog, nicht über tr/i18n_en.
//
// NUR REGELN, KEINE SPOILER (Vorgabe des Nutzers): Die Karte erklärt, wie man diesen Raid oder Dungeon spielt – Ziel, Ablauf, Sonderregeln,
// Schwierigkeit. Nie verraten, was passieren wird: keine Bosse und ihre Kräfte, keine einzelnen Karten, keine Überraschungen, keine Taktik.
//   goal: das Ziel in einem Satz · sec: Abschnitte { h: Überschrift, steps | rules | track }
//   steps: Ablauf mit Nummern, rules: beides [Stichwort, Text] · track: Level-Leiste der Dungeons
// Neuer Raid = neuer Eintrag (Regeltest #500).
// ============================================================================
const RAID_RULES = (() => {
    const H = { boss: ['Zug des Bosses', "The Boss's turn"], turn: ['Zug des Dungeons', "The Dungeon's turn"], here: ['Besonders in diesem Raid', 'Special in this raid'],
        all: ['Gilt in jedem Raid', 'True for every raid'], dg: ['Besonderheiten', 'Special rules'], mode: ['Schwierigkeit', 'Difficulty'] };
    const TEAM = [['Ein Team', 'One team'], ['Ihr gewinnt gemeinsam, auch wer schon gefallen ist. Protectors schützen alle Raider.', 'You win together, even those who have fallen. Protectors protect all raiders.']];
    const FALLEN = [['Gefallene Helden', 'Fallen heroes'], ['Fällt ein Raider-Held, verlassen alle Karten dieses Spielers das Spiel.', "When a raider's hero falls, all of that player's cards leave the game."]];
    const ACT = [['Aktionen', 'Actions'], ['Der Boss spielt Karten und greift an. Er legt selbst keine Ressourcen.', "The Boss plays cards and attacks. It doesn't place resources itself."]];
    // Grundlagen nach den Raid Rules (R100–R101)
    const every = hand => ({ h: H.all, rules: [TEAM, FALLEN,
        [['Bosse besiegen', 'Defeating Bosses'], ['Bosse sterben nur durch tödlichen Schaden, nicht durch Effekte, die Helden zerstören.', 'Bosses die only to fatal damage, not to effects that destroy heroes.']],
        [['Immune', 'Immune'], ['Der Boss kann nicht angegriffen, verletzt oder als Ziel gewählt werden. Wie ihr das beendet, steht auf seiner Karte.', "The Boss can't be attacked, damaged or targeted. Its card tells you how to end this."]],
        [['Vorteile des Bosses', 'Boss advantages'], [`Handlimit ${hand}. Ein leeres Deck lässt ihn nicht verlieren.`, `Maximum hand size ${hand}. An empty deck doesn't make it lose.`]],
        [['Fraktion', 'Faction'], ['Laut Regeln gehören alle Raider zur Allianz oder alle zur Horde. Gemischte Gruppen könnt ihr trotzdem spielen.', 'By the rules, all raiders are Alliance or all are Horde. You can still play mixed groups.']],
    ] });
    // Dungeons nach dem Dungeon-Regelheft; own: Wailing Caverns und Scholomance (eigene Kosten, Stufennamen, Zusatzregeln)
    const dungeon = own => ({ goal: ['Besiegt den Dungeon-Helden (50 Leben). Niemand spielt den Dungeon, er spielt sich selbst.', 'Defeat the Dungeon hero (50 health). Nobody plays the Dungeon, it plays itself.'], sec: [
        { h: H.turn, steps: [
            [['Level Up', 'Level Up'], ['Der Dungeon prüft, ob sein Held aufsteigt. Schaden auf ihm bleibt dabei.', 'The Dungeon checks whether its hero levels up. Damage on him stays.']],
            [['MARKED', 'MARKED'], ['Der Zufall bestimmt einen eurer Helden zum Ziel dieses Zuges.', 'One of your heroes is randomly chosen as the target this turn.']],
            [['Flip', 'Flip'], ['Der Dungeon deckt so viele Karten auf, wie bei „Flip“ steht, und spielt sie kostenlos. Ihr könnt sie unterbrechen.', 'The Dungeon reveals as many cards as its “Flip” value and plays them for free. You can interrupt them.']],
            [['Angriff', 'Attack'], ['Sein Held und seine Allies greifen den MARKED-Helden an.', 'Its hero and allies attack the MARKED hero.']],
        ] },
        { h: ['Wann der Dungeon-Held aufsteigt', 'When the Dungeon hero levels up'], track: [
            ['Ein Raider-Held hat 10 Schaden', 'A raiding hero has 10 damage'], ['Ein Raider-Held hat 20 Schaden', 'A raiding hero has 20 damage'], ['Ein Raider-Held ist gefallen', 'A raiding hero has fallen']] },
        { h: H.dg, rules: [
            [['Boss-Allies', 'Boss allies'], ['Solange ein Ally mit „Boss“ im Spiel ist, könnt ihr den Dungeon-Helden nicht angreifen. Fähigkeiten treffen ihn weiterhin.', "While an ally with “Boss” is in play, you can't attack the Dungeon hero. Abilities can still hit him."]],
            [['Keine Hand', 'No hand'], ['Dungeon-Karten, die ihr auf die Hand zurückschickt, kommen oben auf das Dungeon-Deck.', "Dungeon cards you return to hand go on top of the Dungeon deck instead."]],
            own ? [['Kosten', 'Costs'], ['Dungeon-Allies zählen als Kosten 4, Boss-Allies als 8. Tokens bis 3/3 zählen als 0, größere als 4.', 'Dungeon allies count as cost 4, Boss allies as 8. Tokens up to 3/3 count as 0, larger ones as 4.']]
                : [['Kosten', 'Costs'], ['Alle Dungeon-Karten zählen als Kosten 0.', 'All Dungeon cards count as cost 0.']],
            ...(own ? [[['Tabu', 'Off limits'], ['Dungeon-Deck und Dungeon-Friedhof könnt ihr nicht beeinflussen.', "You can't interact with the Dungeon deck or graveyard."]],
                [['Ohne ATK', 'No ATK'], ['Dungeon-Charaktere mit 0 ATK greifen nur mit Assault an.', 'Dungeon characters with 0 ATK attack only if they have Assault.']],
                [TEAM[0], [0, 1].map(i => TEAM[1][i] + ' ' + FALLEN[1][i])]] : [TEAM, FALLEN]),
        ] },
        { h: H.mode, rules: own ? [
            [['Story und Normal', 'Story and Normal'], ['Start auf Level 1. Bei Story beginnt ihr, bei Normal der Dungeon.', 'Starts at Level 1. You go first on Story, the Dungeon on Normal.']],
            [['Heroic, Mythic und Mythic+', 'Heroic, Mythic and Mythic+'], ['Start auf Level 2, bei beiden Mythic-Stufen auf Level 3. Bei Mythic+ beginnt der Dungeon mit einem Boss-Ally statt eines Flips.', 'Starts at Level 2, on both Mythic settings at Level 3. On Mythic+ the Dungeon opens with a Boss ally instead of a flip.']],
        ] : [
            [['Novice und Experienced', 'Novice and Experienced'], ['Start auf Level 1. Bei Novice beginnt ihr, bei Experienced der Dungeon.', 'Starts at Level 1. You go first on Novice, the Dungeon on Experienced.']],
            [['Heroic und Legendary', 'Heroic and Legendary'], ['Start auf Level 2 bzw. Level 3, der Dungeon beginnt.', 'Starts at Level 2 or Level 3, the Dungeon goes first.']],
        ] },
    ] });
    return {
        onyxia: { goal: ['Besiegt Onyxia dreimal, einmal in jeder ihrer drei Stufen.', 'Defeat Onyxia three times, once in each of her three stages.'], sec: [
            { h: H.boss, steps: [
                [['Ziehen', 'Draw'], ['Onyxia zieht so viele Karten, wie die Stufe hoch ist: 1, 2 oder 3.', 'Onyxia draws as many cards as the stage number: 1, 2 or 3.']],
                [['Event', 'Event'], ['Sie deckt ein Event auf und führt es aus. Danach wird es verdeckt zu ihrer Ressource.', 'She reveals an Event and carries it out. It then becomes her face-down resource.']],
                ACT ] },
            { h: H.here, rules: [
                [['Nächste Stufe', 'Next stage'], ['Bei tödlichem Schaden kommt sofort die nächste Stufe, ohne Schaden. Anhänge und laufende Effekte bleiben auf ihr.', 'Fatal damage brings in the next stage at once, undamaged. Attachments and lasting effects stay on her.']],
                [['Events', 'Events'], ['Ihr könnt sie nicht unterbrechen.', "You can't interrupt them."]],
                [['Stage X Only', 'Stage X Only'], ['Karten mit diesem Hinweis sind nur in ihrer Stufe spielbar.', 'Cards with this note can be played only during that stage.']],
                [['Beginn', 'Start'], ['Onyxia beginnt und zieht in ihrem ersten Zug nicht.', "Onyxia goes first and doesn't draw on her first turn."]],
            ] }, every(10)] },
        mc: { goal: ['Besiegt alle Bosse, einen nach dem anderen.', 'Defeat all Bosses, one after another.'], sec: [
            { h: H.boss, steps: [
                [['Ziehen', 'Draw'], ['Der Boss-Spieler zieht eine Karte.', 'The Boss player draws a card.']],
                [['Neuer Boss', 'New Boss'], ['Ist kein Boss im Spiel, erscheint jetzt der nächste.', 'If no Boss is in play, the next one appears now.']],
                [['Minion', 'Minion'], ['Eine Karte vom Minion-Deck kommt verdeckt als Ressource ins Spiel.', 'A card from the Minion deck enters play face down as a resource.']],
                ACT ] },
            { h: H.here, rules: [
                [['Boss besiegt', 'Boss defeated'], ['Alle seine verdeckten Minions drehen sich um und werden zu Allies. Der nächste Boss kommt erst im nächsten Boss-Zug.', "All of its face-down Minions turn over and become allies. The next Boss doesn't arrive until the next Boss turn."]],
                [['Runen', 'Runes'], ['Viele Bosse bringen eine Rune mit. Sie wirkt, solange der Boss lebt. Danach bezahlt sie nur noch Kosten.', 'Many Bosses bring a rune. It works while the Boss lives. After that it only pays costs.']],
                [['Minions und Tokens', 'Minions and tokens'], ['Sie verlassen das Spiel nur, wenn sie zerstört werden. Zurückschicken geht nicht.', "They leave play only by being destroyed. They can't be returned."]],
                [['Beginn', 'Start'], ['Der Raider links vom Boss beginnt. Alle ziehen in ihrem ersten Zug.', 'The raider to the left of the Boss goes first. Everyone draws on their first turn.']],
            ] }, every(10)] },
        naxx: { goal: ['Kämpft euch durch die Quarters und besiegt den letzten Boss in Frostwyrm Lair.', 'Fight your way through the Quarters and defeat the final Boss in Frostwyrm Lair.'], sec: [
            { h: H.boss, steps: [
                [['Ziehen', 'Draw'], ['Der Boss-Spieler zieht eine Karte.', 'The Boss player draws a card.']],
                [['Event', 'Event'], ['Er deckt ein Event auf und führt es aus. Danach wird es zu seiner Ressource. Unterbrechen geht nicht.', "They reveal an Event and carry it out. It then becomes their resource. You can't interrupt it."]],
                ACT ] },
            { h: H.here, rules: [
                [['Raid-Leader', 'Raid leader'], ['Einer von euch wählt das nächste Quarter und entscheidet, wenn eine Karte den Raid-Leader fragt.', 'One of you picks the next Quarter and decides whenever a card asks the raid leader.']],
                [['Quarters', 'Quarters'], ['Jedes hat mehrere Bosse und eine eigene Regel gegen euch. Ist es geschafft, hilft euch seine Rückseite bis zum Ende.', 'Each has several Bosses and its own rule against you. Once cleared, its other side helps you until the end.']],
                [['Neustart', 'Fresh start'], ['Vor jedem neuen Quarter bekommt ihr volle Decks und neue Hände. Gefallene kehren zurück.', 'Before each new Quarter you get full decks and new hands. The fallen return.']],
                [['Frostwyrm Lair', 'Frostwyrm Lair'], ['Ihr dürft nach jedem geschafften Quarter hinein. Hier gibt es keinen Neustart.', 'You may enter after any cleared Quarter. There is no fresh start here.']],
                [['Boss besiegt', 'Boss defeated'], ['Seine Tokens verschwinden und der nächste Boss erscheint sofort.', 'Its tokens disappear and the next Boss appears at once.']],
                [['Beginn', 'Start'], ['In jedem Quarter beginnt der Boss, ohne im ersten Zug zu ziehen.', 'In each Quarter the Boss goes first, without drawing on that turn.']],
                [['Heroic', 'Heroic'], ['Höchstens drei Raider. Alle vier Quarters sind Pflicht und Gefallene kehren nicht zurück.', "Three raiders at most. All four Quarters are mandatory and the fallen don't return."]],
            ] }, every(7)] },
        bt: { goal: ['Besiegt neun Bosse hintereinander.', 'Defeat nine Bosses in a row.'], sec: [
            { h: H.boss, steps: [
                [['Ziehen', 'Draw'], ['Der Boss-Spieler zieht eine Karte.', 'The Boss player draws a card.']],
                [['Minion', 'Minion'], ['Eine Karte vom Minion-Deck kommt verdeckt als Ressource ins Spiel.', 'A card from the Minion deck enters play face down as a resource.']],
                ACT ] },
            { h: H.here, rules: [
                [['Threat Level', 'Threat Level'], ['Die Zahl oben rechts auf der Boss-Karte. Habt ihr am Ende eures Zuges mehr Ressourcen, müsst ihr die überzähligen zerstören.', 'The number at the top right of the Boss card. If you have more resources at the end of your turn, you must destroy the extra ones.']],
                [['Events', 'Events'], ['Die meisten Bosse bringen verdeckte Events als Ressourcen mit. Sie lösen erst aus, wenn der Boss stirbt, und sind nicht unterbrechbar.', "Most Bosses bring face-down Events as resources. They go off only when the Boss dies and can't be interrupted."]],
                [['Boss besiegt', 'Boss defeated'], ['Erst lösen seine Events aus. Dann werden seine Minions zu Allies und sofort erscheint der nächste Boss.', 'First its Events go off. Then its Minions become allies and the next Boss appears at once.']],
                [['Beginn', 'Start'], ['Der Raider links vom Boss beginnt. Alle ziehen in ihrem ersten Zug.', 'The raider to the left of the Boss goes first. Everyone draws on their first turn.']],
                [['Heroic und Epic', 'Heroic and Epic'], ['Der Boss-Spieler hat stärkere Decks. Heroic erlaubt höchstens drei Raider.', 'The Boss player has stronger decks. Heroic allows three raiders at most.']],
            ] }, every(10)] },
        mag: { goal: ['Befreit Magtheridon aus seinen Ketten und besiegt ihn dann. Nur entfesselt kann er fallen.', 'Free Magtheridon from his chains, then defeat him. He can only fall once he is unleashed.'], sec: [
            { h: H.boss, steps: [
                [['Bereit machen', 'Ready'], ['Er macht seine Karten bereit und legt ein Blood verdeckt als Ressource. Entfesselt kommt zusätzlich ein Blood ins Spiel.', 'He readies his cards and places a Blood face down as a resource. Once unleashed, a Blood also enters play.']],
                [['Ziehen', 'Draw'], ['Eine Karte, entfesselt zwei.', 'One card, two once unleashed.']],
                ACT,
            ] },
            { h: H.here, rules: [
                [['In Ketten', 'Chained'], ['Er kann nicht angreifen, kein Ziel sein und keinen Schaden bekommen. Er wird entfesselt, sobald kein Channeler mehr da ist oder seine fünfte Ressource liegt.', "He can't attack, be targeted or be dealt damage. He is unleashed once no Channeler is left or his fifth resource is placed."]],
                [['Blood', 'Blood'], ['Blood im Spiel macht ihn stärker. Ihr könnt es nicht beeinflussen.', "Blood in play makes him stronger. You can't interact with it."]],
                [['Manticron Cubes', 'Manticron Cubes'], ['In eurem Zug könnt ihr Helden und Allies erschöpfen, auch frisch gespielte: Jeder hält dann einen der fünf Cubes, bis er wieder bereit wird.', 'On your turn, you may exhaust heroes and allies, even ones just played: each then holds one of the five Cubes until it readies.']],
                [["Magtheridon's Lair", "Magtheridon's Lair"], ['Dreht sich am Ende jedes Boss-Zuges. Zeigt sie zu Beginn seines Zuges „Nova“ und ein Cube ist frei, bekommen alle eure Helden und Allies 10 Schaden. Dreht sie auf „Cooldown“, bekommt jeder mit Cube 2 Schaden, und alle Cubes lösen sich.', "Flips at the end of each Boss turn. If it shows “Nova” at the start of his turn and a Cube is free, all your heroes and allies take 10 damage. When it flips to “Cooldown”, everyone with a Cube takes 2 damage and all Cubes detach."]],
                [['Beginn', 'Start'], ['Die Raider beginnen. Alle ziehen in ihrem ersten Zug.', 'The raiders go first. Everyone draws on their first turn.']],
            ] }, { ...every(10), rules: every(10).rules.filter(r => r[0][0] !== 'Immune') }] },
        ice: { goal: ['Drei Helden gegen einen: Besiegt gemeinsam den Lich King.', 'Three heroes against one: defeat the Lich King together.'], sec: [
            { h: H.here, rules: [
                [['Feste Helden', 'Fixed heroes'], ['Jaina, Sylvanas und Tirion haben eigene Decks aus der Raid-Box. Allianz und Horde kämpfen hier zusammen.', 'Jaina, Sylvanas and Tirion have their own decks from the raid box. Alliance and Horde fight together here.']],
                [['Keine Boss-Regeln', 'No Boss rules'], ['Der Lich King spielt wie ein normaler Spieler: Er legt Ressourcen, hat Handlimit 7 und verliert mit leerem Deck.', 'The Lich King plays like a normal player: he places resources, has a maximum hand size of 7 and loses with an empty deck.']],
                [['Helden umdrehen', 'Flipping heroes'], ['Was es kostet, steht auf der Karte. Danach gilt der Text der Rückseite.', 'The card shows the cost. After that, the text on the other side applies.']],
                [['Lich King Events', 'Lich King Events'], ['Er legt und bezahlt sie wie Quests. Karten, die von Quests sprechen, betreffen sie aber nicht.', "He places and pays for them like quests. But cards that mention quests don't affect them."]],
                [['Beginn', 'Start'], ['Der Lich King beginnt. Alle ziehen in ihrem ersten Zug, auch er.', 'The Lich King goes first. Everyone draws on their first turn, including him.']],
                TEAM, FALLEN,
            ] }] },
        cot: { goal: ['Besiegt alle Helden des verdeckten Stapels. Niemand spielt die Caverns, sie spielen sich selbst.', 'Defeat every hero in the face-down pile. Nobody plays the Caverns, they play themselves.'], sec: [
            { h: ['Zug der Caverns', "The Caverns' turn"], steps: [
                [['MARKED', 'MARKED'], ['Der Zufall bestimmt einen eurer Helden zum Ziel dieses Zuges.', 'One of your heroes is randomly chosen as the target this turn.']],
                [['Zugbeginn', 'Start of turn'], ['Effekte „zu Beginn des Zuges“ treten ein.', '“At the start of the turn” effects happen.']],
                [['Flip', 'Flip'], ['Die Caverns decken so viele Karten auf, wie bei „Flip“ steht, und spielen sie kostenlos. Ihr könnt sie unterbrechen.', 'The Caverns reveal as many cards as the “Flip” value and play them for free. You can interrupt them.']],
                [['Angriff', 'Attack'], ['Ihr Held und ihre Allies greifen den MARKED-Helden an.', 'Their hero and allies attack the MARKED hero.']],
            ] },
            { h: H.here, rules: [
                [['Heldenstapel', 'Hero pile'], ['Der Zufall stellt ihn zusammen. Fällt ein Held, kommt sofort der nächste, ohne Schaden.', 'It is put together at random. When a hero falls, the next one appears at once, undamaged.']],
                [['Entrance', 'Entrance'], ['Diese Kraft wirkt, wenn ein Held ins Spiel kommt. Nur beim allerersten nicht.', 'This power happens when a hero enters play, except for the very first one.']],
                [['Boss-Allies', 'Boss allies'], ['Solange einer im Spiel ist, könnt ihr den Helden nicht angreifen, nur mit Fähigkeiten treffen. Stirbt er durch Schaden, darf jeder Raider eine Karte ziehen.', "While one is in play, you can't attack the hero, only hit him with abilities. If it dies to damage, each raider may draw a card."]],
                [['Events', 'Events'], ['Sie sind weder Fähigkeiten noch Quests. Manche bleiben im Spiel. Wie ihr sie loswerdet, steht auf der Karte.', 'They are neither abilities nor quests. Some stay in play. The card tells you how to get rid of them.']],
                [['Keine Hand', 'No hand'], ['Caverns-Karten, die ihr auf die Hand zurückschickt, kommen oben auf ihr Deck.', 'Caverns cards you return to hand go on top of their deck instead.']],
                TEAM, FALLEN,
            ] },
            { h: H.mode, rules: [
                [['Novice und Experienced', 'Novice and Experienced'], ['Drei Helden. Bei Novice beginnt ihr, bei Experienced die Caverns.', 'Three heroes. You go first on Novice, the Caverns on Experienced.']],
                [['Heroic und Legendary', 'Heroic and Legendary'], ['Fünf bis sieben bzw. alle acht Helden, die Caverns beginnen.', 'Five to seven or all eight heroes, the Caverns go first.']],
            ] }] },
        deadmines: dungeon(false), sfk: dungeon(false), sm: dungeon(false), wc: dungeon(true), scholo: dungeon(true),
    };
})();
