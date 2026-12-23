// ============================================================================
// ARENA GRAND MELEE – Bonusmodus 1 gegen 1 (Set 99 "arena", IDs 36101–36214 = 36100 + Kartennummer)
// Regeln, Kartentexte und Festlegungen: docs/arena_grand_melee.md (Regelkarte ©2009 UDC, D:\warcraft tcg\Rules\ArenaGrandMelee_Rules.pdf)
//   - Zwischen Draw-Step und Aktionsphase liegt in jedem Zug die AGM-Phase: Der Zugspieler dreht die oberste Karte des gemeinsamen
//     AGM-Decks um und legt sie auf die Kette. Man darf antworten, aber nicht unterbrechen.
//   - Laufende Karten (Ongoing) kommen in die Mitte; dabei gehen alle anderen AGM-Karten aus dem Spiel in den AGM-Friedhof. Mit AGM-Karten
//     im Spiel kann niemand interagieren. Übrige Karten gehen nach der Wirkung in den AGM-Friedhof. Leeres Deck: Friedhof mischen.
//   - "You" ist, wer die Karte umgedreht hat.
// 30 der 114 Karten verlangen etwas außerhalb des Spiels (Telefon, Süßigkeiten, Kleidung …) und sind nicht im Deck: agmOut = Grund.
// Zustand s.agm: deck/gy = Karten-IDs, play = [{ id, by, turn, keep }], tf = Wirkungen "this turn" { Name: { turn, … } }.
// Die Karten gehören keinem Spieler und liegen in keiner Spielerzone. Ausnahme: A Common Enemy (Raid Boss) und A Welcome Distraction
// brauchen ein Angriffsziel – ein Stellvertreter (c.agmObj) steht in der Bonus-Zone p.strand des Gegners des Zugspielers.
// ============================================================================
const AGM = { SET: 99, BASE: 36100, N: 114, TRUCK: 36301, DECK: 36303, CRITTER: 36304, MURLOC: 22507 };
const agmId = n => AGM.BASE + n;
const agmHide = v => Object.defineProperty(CARDS, v.id, { value: v, enumerable: false, writable: true, configurable: true });   // nicht im Deck-Builder, Booster, Kartentests
// on: 1 = Ongoing, 0 = nicht; out: Grund, warum die Karte nicht im digitalen Deck ist
function agmCard(num, name, text, on = 0, out = '') {
    agmHide({ id: agmId(num), name, type: 'Arena', cost: 0, text, set: AGM.SET, num, rarity: 'Common', faction: 'Neutral', typeLine: on ? 'Arena—Ongoing' : 'Arena',
        agmOngoing: !!on, agmOut: out, noTest: true, noResource: true });
    FX[agmId(num)] = FX[agmId(num)] || {};
}
agmCard(1, "All Is Forsaken", "Remove all allies from the game. Each player puts all ally cards from his graveyard into play.");
agmCard(2, "Alternate Ending", "Ongoing: If a player would draw a card from completing a quest, he may put a card from his graveyard into his hand instead.", 1);
agmCard(3, "Appeal to a Higher Power", "Ask someone not playing in this game to choose which player he thinks is winning. Each player not chosen may draw a card.", 0, "Außenstehender");
agmCard(4, "Armory Inventory", "You may search your deck for an ability or equipment card associated with one of your online World of Warcraft characters. If you do, remove it from the game, and you may play it without paying its cost this turn.", 0, "WoW-Charakter");
agmCard(5, "Aura of Fortitude", "Ongoing: Each ally has +X health, where X is its printed health. As Aura of Fortitude leaves play, remove all damage from all allies.", 1);
agmCard(6, "Battle Preparations", "Ongoing: Each player can play his first card on each of his turns without paying its cost.", 1);
agmCard(7, "The Bonds of War", "Ongoing: Players pay 1 less to play cards and use powers of cards that share one or more printed words on their type line with your hero's type line (examples include arcane, dwarf, and rogue).", 1);
agmCard(8, "Brain Blister", "The Arena deals 1 slap damage to each hero for each card in that hero's controller's hand.");
agmCard(9, "Brain Hack", "Each player removes the top card of the deck to his left from the game. He may place that card face up or play it without paying its cost this game (any time he could normally do so).");
agmCard(10, "A Break in the Action", "The Arena heals 5 damage from each hero. Each player may take a break. If he doesn't return within 5 minutes, he loses the game.");
agmCard(11, "Broaden Your Horizons", "Your hero deals 1 arcane damage to target hero or ally for each different set among cards in play you control.");
agmCard(12, "Call to Battle", "Each player may put an ally card from his hand into play.");
agmCard(13, "Can I Borrow Your Quest Log?", "Opponents can't complete quests this turn. You can complete opposing quests this turn.");
agmCard(14, "Choose Wisely", "Each player secretly puts 1 to 6 counters into his hand, and then all players reveal their numbers. Each player with a number that no other player shares puts up to that much damage on any number of heroes and/or allies, divided as he chooses.");
agmCard(15, "Clothed in Arcana", "Ongoing: Each non-ongoing ability card becomes ongoing, and it is also an armor with DEF equal to its cost. When Clothed in Arcana leaves play, destroy all armor.", 1);
agmCard(16, "A Common Enemy", "Ongoing: Players skip flipping Arena cards. The Arena deck is a Raid Boss hero with 1 [Melee] ATK / X health, where X is the number of cards in the Arena graveyard. Heroes and allies can attack only the Raid Boss, and cards and effects must target the Raid Boss if able. When the Raid Boss is dealt fatal damage, put this card into the Arena graveyard, and the turn player flips a new Arena card.", 1);
agmCard(17, "Confusion Contagion", "Ongoing: When an ally is dealt damage, its controller's hero may deal that much nature damage to target undamaged ally.", 1);
agmCard(18, "Copycast", "Ongoing: When a player plays a non-ongoing ability, he copies it. (That player may choose new targets for the copy.)", 1);
agmCard(19, "Creative Cohorts", "Each player may draw a card if he shares a first, middle, or last initial with the artist of a card in play he controls.", 0, "Initialen der Spieler/Künstler");
agmCard(20, "Critter Creation", "Ongoing: All face-down resources are also Critter allies with 1 [Melee] ATK / 1 health, Elusive, and Untargetable.", 1);
agmCard(21, "Curse of Withering", "Ongoing: Each hero and ally has -1 health for each damage on it.", 1);
agmCard(22, "Delayed Reinforcements", "Ongoing: If an ally card would enter play, remove it from the game instead. When Delayed Reinforcements leaves play, the owner of each card removed this way puts that card into his party.", 1);
agmCard(23, "A Demotion in Rank", "Ongoing: If any type of damage would be dealt, noob damage is dealt instead. If damage would be dealt, prevent all but 1 of it.", 1);
agmCard(24, "D.I.S.C.O.", "At the end of each player's turn, he readies all heroes and allies in his party if he can hear music.", 0, "Musik im Raum");
agmCard(25, "Divine Intercession", "Choose a race and remove all damage from heroes and allies of that race. The player to your left chooses a class and removes all damage from heroes and allies of that class.");
agmCard(26, "The Divine Trinity", "Ongoing: When an attacker enters combat with a defender, their controllers play Rock-Paper-Scissors. The loser's character deals no damage this combat.", 1);
agmCard(27, "Dress Code", "Unsleeved cards in play are elusive and untargetable. Cards can't be unsleeved after Dress Code is flipped.", 0, "Kartenhüllen");
agmCard(28, "Effortless Strength", "Opponents can't use hero powers this turn. You can use opposing hero powers this turn.");
agmCard(29, "Elevated Position", "Players skip their turns unless they are standing up. When a player sits down on his turn, end that turn.", 0, "Aufstehen");
agmCard(30, "Enchanted Linen", "If a hero would be dealt damage, prevent X of it, where X is the number of layers that hero's controller is wearing.", 0, "Kleidung");
agmCard(31, "Exotic Pet", "You may write \"Pet (1)\" on the sleeve of an ally you own. If you do, that card also has +2 ATK / +2 health this game.");
agmCard(32, "Fair Fight", "Name a face-up ability, ally, equipment, location, or quest in play. That card is banned. Each player reveals his deck and hand, then removes all cards with that name in all zones from the game.");
agmCard(33, "The Family That Slays Together", "Each player draws a card for each husband, wife, brother, sister, son, daughter, father, and mother he has in the room.", 0, "Familie im Raum");
agmCard(34, "Finishing Move", "You may exchange seats with another player. That player continues your turn and the game with your cards, and you continue the game with his cards (including deck, graveyard, hand, and cards in play).");
agmCard(35, "\"First You Take My WILL, Then My HAND, Now This?!\"", "Ongoing: Players can't pay odd costs.", 1);
agmCard(36, "Flickering Memory", "Choose an opponent and he shuts his eyes for 10 seconds, during which you may make one change to your cards or his cards in play. If that opponent's first guess about what changed is correct, the game reverts to its original state. Otherwise, it stays as is.", 0, "Augen schließen");
agmCard(37, "\"For the Fallen!\"", "Ongoing: When a player strikes with a weapon, he may act it out. If he does, he draws a card.", 0, "Vorspielen");
agmCard(38, "\"For the Light!\"", "Ongoing: When a player plays an ability, he may act it out. If he does, he draws a card.", 0, "Vorspielen");
agmCard(39, "Furious Anger", "Ongoing: Each ally's name becomes Julius. It loses and can't have keywords, and it has +1 ATK for each keyword it loses this way.", 1);
agmCard(40, "Glimpse of the Nether", "Each player may open a sealed World of Warcraft TCG booster pack he owns. If he does, he puts an ability, ally, equipment, location, or quest card from that pack into his hand.");
agmCard(41, "A Grave Resource", "Ongoing: Each player can't play cards from his hand. Each player can play cards from his graveyard (any time he could normally play them).", 1);
agmCard(42, "Graveyard Overpopulation", "Ongoing: When an ally is destroyed, its owner may put an ally card with higher cost from his graveyard into play.", 1);
agmCard(43, "Green Is Envy", "Destroy all opposing rare and epic cards.");
agmCard(44, "\"I AM THE LAWGIVER!\"", "Put a 4 [Melee] ATK / 4 health Lawbringer Truck ally token into play.");
agmCard(45, "In Excess", "Ongoing: When an ally is dealt damage in excess of its health, put damage on its controller's hero equal to the amount of excess damage dealt.", 1);
agmCard(46, "Instant Gratification", "Ongoing: All ability, ally, and equipment cards are instant.", 1);
agmCard(47, "It's Always Hallow's End Somewhere", "Each other player may give you a piece of candy or some other confection. The Arena deals 5 sugar damage to the hero of each player who doesn't.", 0, "Süßigkeiten");
agmCard(48, "\"It's Not All about You, Edward!\"", "Ongoing: Players can't pay even costs (including 0).", 1);
agmCard(49, "\"Join the Explorers' League!\"", "You can place any number of locations and quests this turn.");
agmCard(50, "Just a Friendly Duel", "The Arena heals damage from each hero equal to the number of combined years that hero's controller has been friends with other players in this game.", 0, "Freundschaftsjahre");
agmCard(51, "Legendary Hero", "Ongoing: Heroes and allies lose their race and class and become Night Elf Mohawks. As an additional cost to propose combat, the attacking player must say, \"I pity the fool!\"", 1);
agmCard(52, "Level the Playing Field", "Each player destroys allies in his party until he controls the same number as the player with the fewest allies. Repeat this process for abilities, equipment, and resources.");
agmCard(53, "Lost Quest Log", "Reveal all face-down resources. Turn all revealed quests face up.");
agmCard(54, "Mana Infusion", "Draw cards until you reach your maximum hand size.");
agmCard(55, "Master of Disguise", "You may choose another deck you own. If you do, remove your old deck, graveyard, and hand from the game and swap your new hero into play with the same attachments, damage, and orientation as your old hero. Draw a card from your new deck for each card in your old hand. (Your other cards stay in the game.)");
agmCard(56, "Matchmaker", "Each player reveals cards from the top of his deck until two cards with matching names are revealed from that deck. Each player who revealed the most cards puts both of his matching cards into his hand. All other revealed cards are shuffled into their decks.");
agmCard(57, "Mercenaries for Hire", "Starting with the player to your left, each player chooses an ally in the party of the player to his right. Then, each player gains control of the ally he chose.");
agmCard(58, "Mind Games", "On the count of 3, each player says \"ability,\" \"ally,\" \"equipment,\" \"hero,\" or \"resource.\" For each word said more than once, destroy all cards of that kind.");
agmCard(59, "Mindwipe", "All cards not in play lose and can't gain text this turn.");
agmCard(60, "Mob Mentality", "The Arena deals 1 facsimile damage to each hero and ally for each hero or ally with that character's name in play.");
agmCard(61, "Murloc Invasion", "Each player puts the top card of his deck into his graveyard. Then, he puts X Murloc ally tokens into play with 1 [Melee] ATK / 1 health, where X is that card's cost.");
agmCard(62, "Nat Pagle Knows Best", "Reveal a card from your hand, and then each other player reveals his hand. If any other revealed cards have the same cost as your card, remove those cards and your card from the game. Otherwise, draw a card.");
agmCard(63, "Needing Rainbow", "Each player may do the following for each color he's wearing: White: His hero heals 5 damage from a friendly hero or ally. Blue: Draw a card. Black: Destroy an opposing ally. Red: His hero deals 3 fire damage to an opposing hero or ally. Green: Put a location or quest card from his hand into his resource row face up and ready.", 0, "Kleiderfarben");
agmCard(64, "No Mercy", "Ongoing: Allies can attack only allies with lower cost. (They can't attack heroes.) Heroes can attack only heroes with more damage. (They can't attack allies.)", 1);
agmCard(65, "Off the Beaten Path", "Each player may search his deck for a card from Feast of Winter Veil, Darkmoon Faire, Arena Grand Melee, or any other Collector's Set. If he does, he reveals it and puts it into hand.");
agmCard(66, "Off With Their Heads!", "When an ally is dealt damage this turn, destroy it.");
agmCard(67, "On Even Ground", "The Arena deals 5 evening damage to each Warrior hero; 4 to each Death Knight and Paladin hero; 3 to each Hunter, Shaman, and Warlock hero; 2 to each Druid and Rogue hero; and 1 to each Priest hero. The Arena deals 1 evening damage to each Tauren hero.");
agmCard(68, "Papa Hummel's Old-Fashioned World's Longest Card Name", "Destroy all opposing non-hero cards that have or share the longest name among cards in play.");
agmCard(69, "Patience: Not Always a Virtue", "Each player has 10 seconds to find one World of Warcraft TCG card he owns that's not in the current game and put it on top of his deck.", 0, "echte Sammlung");
agmCard(70, "Peace Offering", "Each player puts a card from his hand into the hand of the player who will celebrate his birthday soonest.", 0, "Geburtstag");
agmCard(71, "Peerless Effort", "Ongoing: Each player may exhaust his hero rather than pay the resource cost of completing a quest.", 1);
agmCard(72, "The Perfect Ally", "Ongoing: Ally cards in all zones lose their powers and have Tatulla the Reclaimer's power. (When Tatulla enters play, target player destroys an ability or equipment he controls.)", 1);
agmCard(73, "\"A Plague upon Thee!\"", "Ongoing: Each hero is in rabid rabbit form (for each damage on it, it has +1 ATK while attacking an ally).", 1);
agmCard(74, "Play the Hand You're Dealt", "Ignoring heroes and resources, count how many cards in play each player controls, then shuffle them all together. Deal each player the number of cards he controlled, and he puts them into play.");
agmCard(75, "Play the Odds", "For each hero and ally, remove all dice being used to track its damage, then roll them and put that much damage on that character.", 0, "keine Schadenswürfel");
agmCard(76, "Plead With the Heavens", "Each player may make a phone call. The first player to get someone to say \"Draw a card\" on speakerphone may draw a card.", 0, "Telefon");
agmCard(77, "Political Savvy", "Each player writes down the name of the player who complains the most. Players reveal their votes. If one player has the most votes, each other player who gives that player a tissue may draw a card.", 0, "Abstimmung, Taschentuch");
agmCard(78, "Polymorph Storm", "Ongoing: All heroes are Sheep. (They can't attack or protect, and they lose and can't have powers.)", 1);
agmCard(79, "Potion of Temporary Immortality", "Ongoing: Other cards can't leave play.", 1);
agmCard(80, "Practice Makes Perfect", "Ongoing: At the end of each turn, turn all quests completed this turn face up.", 1);
agmCard(81, "Protect the Master", "Ongoing: Each deck is also an ally with Protector and 0 [Melee] ATK / X health, where X is the number of cards in that deck. When a deck is dealt damage, put that many of its cards into its owner's graveyard, then remove that much damage from it. A deck can't leave its owner's party.", 1);
agmCard(82, "Quick Draw", "Ongoing: When a player plays an equipment, his hero may deal melee damage to target hero or ally equal to that equipment's cost.", 1);
agmCard(83, "A Ration of Chaos", "Starting with the player to your left, each player flips one Arena card.");
agmCard(84, "The Ravages of War", "The Arena deals 5 collateral damage to each hero in the room.");
agmCard(85, "Reversal of Fate", "Players can't concede this turn. If a player would lose the game this turn, he wins instead.");
agmCard(86, "The Rich Get Richer", "Each player may reveal how much money he has in his pockets. The player with the most money searches his deck for a card and puts it into hand.", 0, "Bargeld");
agmCard(87, "Rule of Thumb", "All abilities, allies, equipment, and quests are unique this turn.");
agmCard(88, "A Second Chance", "Turn all heroes face up. If able this turn, each player may use his hero's flip power without paying its resource cost.");
agmCard(89, "Seeing Double", "Double all (non-damage) counters. The controller of each ally token puts another copy of that token into play.");
agmCard(90, "Shadows and Fiends", "Ongoing: All allies have ferocity. When an ally enters play, put it into its owner's hand at the start of the next turn.", 1);
agmCard(91, "Shadow Sight", "Ongoing: All heroes and allies are Conspicuous.", 1);
agmCard(92, "\"Show Yourselves!\"", "Ongoing: Each Extended Art ally and weapon has +2 ATK, each EA armor has +2 DEF, and each player pays 2 less to play EA abilities and complete EA quests.", 1, "Karten im Spiel haben keine feste Druckfassung");
agmCard(93, "Silence Is Golden", "Ongoing: Players must whisper while speaking. When a player fails to do so, the Arena deals 1 library damage to his hero for each word not whispered.", 1, "Flüstern");
agmCard(94, "Spell Shaping", "Ongoing: Each non-ongoing ability can be played as though it were a copy of any other non-ongoing ability card with the same cost.", 1);
agmCard(95, "Spirit Pact", "Ongoing: If a card would be destroyed, put it into its owner's hand instead.", 1);
agmCard(96, "Steamwheedle Casino", "Starting with the player to your left, each player reveals cards from the top of his deck until he chooses to stop or his revealed cards have a combined cost greater than 21. A player wins if his revealed cards have or share the highest combined cost of 21 or less. Cards with no cost count as 10. Each winner puts the last card he revealed into hand. Shuffle all other revealed cards into their owners' decks.");
agmCard(97, "A Striking Similarity", "Ongoing: You pay 1 less to play cards from the same set as your hero.", 1);
agmCard(98, "\"That Reminds Me . . .\"", "Search your deck for a card with reminder text, reveal it, and put it into hand.", 0, "Erinnerungstexte fehlen in den Kartendaten");
agmCard(99, "\"There Is Nothing I Would Not Do!\"", "Ongoing: Each player must role-play his hero's voice while speaking. When the first player fails to do so, remove this card from the game, and that player becomes The Enemy of Fun. For the rest of the game, when The Enemy of Fun laughs, each other player may draw a card.", 1, "Rollenspiel");
agmCard(100, "Tome of Knowledge", "You may read the flavor text of a card in your hand out loud. If you do, starting with the player to your left, each opponent may guess that card's name once. Then, remove it from the game. The player who guessed it first, or you if nobody guessed it, may place it face up or play it without paying its cost this game (any time he could normally do so).", 0, "keine Flavor-Texte in den Kartendaten");
agmCard(101, "The Twisting Nether", "Turn target player's deck over.");
agmCard(102, "Undercover Agent", "Name a card, then reveal the top five cards of a player's deck. Put all revealed cards with that name into your hand and the rest into that player's graveyard.");
agmCard(103, "Underwater Breathing Contest", "Each player may hold his breath as long as possible. The player who holds his breath the longest may put a card from his graveyard into hand.", 0, "Luft anhalten");
agmCard(104, "Unexpected Gift", "Put Unexpected Gift into your hand. Discard Unexpected Gift into the Arena graveyard >>> Destroy target ability, ally, equipment, or resource.");
agmCard(105, "A Unique Perspective", "You may destroy a non-hero card for each unique card in play.");
agmCard(106, "Vendor-vision", "Each hero may deal up to 6 melee damage to target hero or ally, 1 for each of the following World of Warcraft products that hero's controller is using: deck box, dice, dice box, playmat, sleeves, and t-shirt.", 0, "benutzte Produkte");
agmCard(107, "Verbal Assault", "Your hero may deal X alphabet damage to target ally, where X is the number of words in the names of cards in play you control.");
agmCard(108, "WANTED: Tauren", "The first player to hit the ceiling with a World of Warcraft TCG card he owns may put it into his hand.", 0, "Karte an die Decke werfen");
agmCard(109, "Wartime Efforts", "If you're at a convention, draw three cards. If you're in a store, draw two cards. If you're in a home, draw a card. If you're at work, all players discard their hands.");
agmCard(110, "A Welcome Distraction", "Ongoing: Players skip flipping Arena cards. All heroes have \"Sabotage: A Welcome Distraction.\" When this card is sabotaged, put it into the Arena graveyard, and the turn player flips a new Arena card.", 1);
agmCard(111, "Will of the Titans", "If an ongoing Arena Grand Melee card is in play, it stays in play for the rest of the game. (Other ongoing Arena Grand Melee cards continue to enter and leave play as usual.)");
agmCard(112, "Wordsmithing", "Ongoing: Players may read their cards that say \"or\" as if they said \"and.\"", 1, "jede Karte bräuchte eine zweite Fassung");
agmCard(113, "World Shaper", "Choose a card from the Arena graveyard and reflip it.");
agmCard(114, "\"You Are Dead to Me!\"", "Ongoing: When a card is destroyed, its owner may rip it up. If he does, he may draw a card.", 1, "Karte zerreißen");// Tokens und Stellvertreter
agmHide({ id: AGM.TRUCK, name: 'Lawbringer Truck', type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Melee', faction: 'Neutral', text: '', allyTypes: [], isToken: true });
agmHide({ id: AGM.DECK, name: 'Deck', type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Melee', faction: 'Neutral', text: 'Protector', protector: true, allyTypes: [], isToken: true });
agmHide({ id: AGM.CRITTER, name: 'Critter', type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: 'Critter', allyTypes: ['Critter'], text: 'Elusive Untargetable', elusive: true, untargetable: true, isFaceDownImp: true, isToken: true });

// ---------------------------------------------------------------- Helfer
const agmOn = (s, n) => (s && s.agm && s.agm.play.length && s.agm.play.find(e => e.id === AGM.BASE + n)) || null;   // laufende Karte Nr. n
const agmTf = (s, k) => { const f = s && s.agm && s.agm.tf && s.agm.tf[k]; return f && f.turn === s.turn ? f : null; };   // Wirkung "this turn"
const agmSetTf = (s, k, x = {}) => { s.agm.tf = { ...(s.agm.tf || {}), [k]: { turn: s.turn, ...x } }; };
const agmName = id => CARDS[id].name;
const agmLeft = (s, pid) => turnOrderFrom(s, nextPid(s, pid));                          // "Starting with the player to your left"
const agmDmg = (s, tgt, amt, dt) => { if (amt > 0) dealDamage(s, { src: null, srcPl: null, tgt, amt, dt }); };   // "The Arena deals …"
const agmHeroes = s => livePids(s).map(i => getPlayer(s, i).hero);
const agmChars = s => livePids(s).flatMap(i => partyOf(getPlayer(s, i)));
const agmDeckAlly = c => !!c && c.id === AGM.DECK;
const isPlainAbility = c => !!c && c.type === 'Ability' && !c.ongoing && !c.totem && !c.attach;   // "non-ongoing ability"
// Karten im Spiel, die pid kontrolliert (CR 415.8a: Ressourcen liegen auch in der Spielzone; verdeckte sind leer, CR 412.1b)
const agmCardsOf = (s, pid, o = {}) => inPlay(s).filter(e => e.pid === pid && !e.c.agmObj && !agmDeckAlly(e.c) && !e.c.allyRes6 && !(o.noHero && e.zone === 'hero')).map(e => e.c)
    .concat(o.noRes ? [] : getPlayer(s, pid).resources.filter(r => r.faceUp && r.card).map(r => r.card));
const agmAll = (s, o) => livePids(s).flatMap(i => agmCardsOf(s, i, o));
function agmDestroyAny(s, uid) { const l = locate(s, uid); if (!l) return; if (l.zone === 'resource' || l.c.allyRes6) destroyResource(s, uid); else destroy(s, l.c); }
const agmFoeVal = (s, pid, uid) => { const l = locate(s, uid); if (!l) return 0; const v = l.zone === 'resource' ? 3 : cardValue(s, l.c); return isFoePid(s, pid, l.pid) ? v : -v; };
// Vorübergehend geänderte Werte einer Karte (Name, Rasse, Art): Originale in c.agmRest, zurück beim Verlassen des Spiels (resetInst) oder Ende der Wirkung
function agmPut(c, k, v) { const r = c.agmRest || (c.agmRest = {}); if (!(k in r)) r[k] = c[k] === undefined ? null : c[k]; c[k] = v; }
function agmTake(c, k) { const r = c.agmRest; if (!r || !(k in r)) return; if (r[k] === null) delete c[k]; else c[k] = r[k]; delete r[k]; if (!Object.keys(r).length) delete c.agmRest; }
function agmRestore(c) { if (c.agmRest) for (const k of Object.keys(c.agmRest)) agmTake(c, k); }
// Jeder Spieler der Reihe nach: ruft '<id>:<k>' mit a.who; danach a.end. a.order = noch offene Spieler
function agmEach(s, id, k, a, order) { q(s, { op: 'call', k: 'E:agmEach', a: { ...a, card: id, step: k, order } }); }
EK.agmEach = (s, a) => {
    if (s.gameOver) return;
    if (!a.order.length) { if (a.end) FX[a.card].k[a.end](s, a); return; }
    FX[a.card].k[a.step](s, { ...a, who: a.order[0], order: a.order.slice(1) });
};
const agmNext = (s, a) => q(s, { op: 'call', k: 'E:agmEach', a });
const agmAsk = (s, pid, id, k, a, prompt, opts, o = {}) => ask(s, { pid, prompt, src: agmName(id), srcId: id, opts, k: `${id}:${k}`, a, auto: false, ...o });
const agmTrig = (s, pid, id, k, a) => pushTrig(s, pid, id, [{ op: 'call', k: `${id}:${k}`, a: { pid, ...a } }]);
const agmNo = (label = tr('Nein')) => ({ label, v: 0, ai: 0 });
const agmCardOpt = (c, ai) => ({ label: c.name, v: c.uid, card: c.id, ai });

// ---------------------------------------------------------------- Ablauf
AFTER_DRAW.push(s => s.agm ? 'agm' : null);
const agmSkips = s => !!(agmOn(s, 16) || agmOn(s, 110));                                  // "Players skip flipping Arena cards."
TURN_STEP_FX.agm = (s, p) => {
    s.phase = 'agm';
    if (!agmSkips(s)) agmFlip(s, p.id);
    flushBatch(s);
    s.queue.push({ op: 'window', first: p.id, reason: 'agm' });
    s.queue.push({ op: 'turn', step: 'main' });
};
// Oberste Karte umdrehen und auf die Kette legen (id: eine bestimmte Karte – World Shaper)
function agmFlip(s, pid, id = null) {
    const g = s.agm; if (!g) return;
    if (id === null) {
        if (!g.deck.length && g.gy.length) { g.deck = shuffleDeck(g.gy.slice()); g.gy = []; L(s, tr('Arena-Deck leer: Der Arena-Friedhof wird zum neuen Deck gemischt.'), '', pid); }
        if (!g.deck.length) return;
        id = g.deck.pop(); s._hidden = true;                                               // neue Information: kein Rückgängig
    }
    L(s, tr`⚔ Arena: ${getPlayer(s, pid).hero.name} deckt ${agmName(id)} auf.`, 'log-turn', pid);
    fxEvent(s, { t: 'reveal', ids: [id], pid, src: 'Arena Grand Melee', kind: 'reveal', to: null, skip: null, hold: 1500 });
    s.chain.push({ kind: 'trigger', id: newUid('t_'), pl: pid, src: null, srcId: id, srcName: agmName(id), steps: [{ op: 'call', k: 'E:agmRes', a: { id, pid } }], label: 'Arena', agm: true });
}
NO_INTERRUPT.push((s, it) => !!it.agm);                                                   // "Players can respond to an AGM card, but they can't interrupt it."
EK.agmRes = (s, a) => {
    if (!s.agm) return;
    if (CARDS[a.id].agmOngoing) { agmEnter(s, a.id, a.pid); return; }
    if (FX[a.id].go) FX[a.id].go(s, a.pid, a.id);
    if (!FX[a.id].noGy) q(s, { op: 'call', k: 'E:agmGy', a: { id: a.id } });
};
EK.agmGy = (s, a) => { if (s.agm) s.agm.gy.push(a.id); };
EK.agmFlipQ = (s, a) => agmFlip(s, a.pid);
function agmEnter(s, id, pid) {
    for (const e of s.agm.play.slice()) if (!e.keep) agmLeave(s, e);                      // "put any other AGM cards from play into the AGM graveyard"
    s.agm.play.push({ id, by: pid, turn: s.turn });
    agmSync(s);
}
function agmLeave(s, e) {
    const i = s.agm.play.indexOf(e); if (i < 0) return;
    const f = FX[e.id];
    if (f.asLeaves) f.asLeaves(s, e);                                                     // "As … leaves play" (Ersatz, sofort)
    s.agm.play.splice(i, 1); s.agm.gy.push(e.id);
    if (f.left) f.left(s, e);                                                             // "When … leaves play" (Auslöser)
    agmSync(s);
}
// Zustand an die laufenden Karten angleichen (Stellvertreter, Namen, Rassen, Text, Deck-Allies)
function agmSync(s) {
    const g = s.agm; if (!g) return;
    const odd = agmOn(s, 35), even = agmOn(s, 48), np = odd && even ? 'all' : odd ? 'odd' : even ? 'even' : null;
    const jul = agmOn(s, 39), leg = agmOn(s, 51), prot = agmOn(s, 81), pa = !!agmOn(s, 72), wipe = !!agmTf(s, 'wipe');
    for (const p of allPl(s)) {
        if (np) p.noPay = np; else if (p.noPay) delete p.noPay;
        for (const c of p.allies) {
            if (c.agmRest || jul) { if (jul) { if (c.name !== 'Julius') agmPut(c, 'name', 'Julius'); } else agmTake(c, 'name'); }
        }
        for (const c of [p.hero, ...p.allies]) if (c.agmRest || leg) {
            const hero = c.type === 'Hero', types = (c.allyTypes || []).filter(t => !agmLoses(t, c));
            if (leg) { if (c.race !== 'Night Elf' || (hero ? c.class : c.allyClass) !== 'Mohawk') { agmPut(c, 'race', 'Night Elf'); if (hero) agmPut(c, 'class', 'Mohawk'); else { agmPut(c, 'allyClass', 'Mohawk'); agmPut(c, 'allyTypes', ['Night', 'Elf', 'Mohawk', ...types]); } } }
            else { agmTake(c, 'race'); agmTake(c, 'class'); agmTake(c, 'allyClass'); agmTake(c, 'allyTypes'); }
        }
        // Protect the Master: Stellvertreter des Decks in der Party
        const dk = p.allies.find(agmDeckAlly);
        if (prot && !dk) { const c = makeCardInst(AGM.DECK, false, p.id); c.hasDamageMask = false; c.isFoil = false; c.joinedTurn = s.turn; p.allies.push(c); }
        else if (!prot && dk) p.allies.splice(p.allies.indexOf(dk), 1);
        const d2 = p.allies.find(agmDeckAlly); if (d2) { d2.b.hp = p.deck.length; d2.hp = p.deck.length; }
        // Kein Text: The Perfect Ally (Ally-Karten in allen Zonen, Bit 2), Mindwipe (alle Karten außerhalb des Spiels, Bit 1)
        if (pa || wipe || g.wiped) {
            const mark = (c, inP) => { const b = (wipe && !inP ? 1 : 0) | (pa && c.type === 'Ally' ? 2 : 0); if (b) c.noText = b; else if (c.noText) delete c.noText; };
            [p.hero, ...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing].forEach(c => mark(c, true)); p.resources.forEach(r => r.card && mark(r.card, true));
            [...p.hand, ...p.graveyard, ...p.removed].forEach(c => mark(c, false));
        }
        // "Any time an AGM card would enter a graveyard, it enters the AGM graveyard." (Unexpected Gift)
        for (let i = p.graveyard.length - 1; i >= 0; i--) if (p.graveyard[i].type === 'Arena') g.gy.push(p.graveyard.splice(i, 1)[0].id);
    }
    if (pa || wipe || g.wiped) { for (const it of s.chain) if (it.kind === 'card') { const b = (wipe ? 1 : 0) | (pa && it.card.type === 'Ally' ? 2 : 0); if (b) it.card.noText = b; else delete it.card.noText; } g.wiped = pa || wipe; }
    agmObjSync(s);
}
const AGM_CLASSES = ['Death', 'Knight', 'Druid', 'Hunter', 'Mage', 'Monk', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior'];
const agmLoses = (t, c) => AGM_CLASSES.includes(t) || String(c.race || '').split(' ').includes(t) || t === 'Night' || t === 'Elf' || t === 'Mohawk';
STATE_FIX.push(s => { if (s.agm) agmSync(s); return false; });
CARD_SYNC.push((s, c) => { if (!s.agm) return; if (agmOn(s, 72) && c.type === 'Ally') c.noText = 2; else if (c.noText) delete c.noText; });   // betritt das Spiel: Mindwipe gilt nicht mehr
WRAPUP.push(s => { if (s.agm && s.agm.tf && s.agm.tf.wipe) { delete s.agm.tf.wipe; agmSync(s); } });
// Stellvertreter für Karten, die man angreifen kann (16 Raid Boss, 110 Sabotage-Ziel)
function agmObjSync(s) {
    for (const n of [16, 110]) {
        const e = agmOn(s, n); let c = null;
        const want = getOpponent(s, s.activePlayer);
        for (const p of allPl(s)) { if (!p.strand) continue; const i = p.strand.findIndex(x => x.agmObj === n); if (i < 0) continue; c = p.strand[i]; if (!e || p !== want) p.strand.splice(i, 1); }
        if (!e) continue;
        if (!c) { c = makeCardInst(agmId(n), false, want.id); c.agmObj = n; c.hasDamageMask = false; c.isFoil = false; c.joinedTurn = s.turn; if (n === 16) { c.agmBoss = true; c.atkType = 'Melee'; } }
        want.strand = want.strand || []; if (!want.strand.includes(c)) want.strand.push(c);
        if (n === 16) { c.b.atk = 1; c.b.hp = s.agm.gy.length; c.atk = 1; c.hp = c.b.hp; }  // "1 ATK / X health, where X is the number of cards in the Arena graveyard"
    }
}
function agmBoss(s) { if (!agmOn(s, 16)) return null; for (const p of allPl(s)) { const c = (p.strand || []).find(x => x.agmObj === 16); if (c) return c; } return null; }
const agmFixed = c => !!c && (!!c.agmObj || agmDeckAlly(c));                               // "players can't interact with AGM cards in play", "A deck can't leave its owner's party."
LEAVE_BLOCK.push((s, c) => agmFixed(c));
INDESTR.push((s, c) => agmFixed(c));
{ const cc0 = changeControl; changeControl = (s, c, toPid) => { if (agmDeckAlly(c)) return; return cc0(s, c, toPid); }; }

// ---------------------------------------------------------------- Einmalige Karten
const agmDef = (n, o) => Object.assign(FX[agmId(n)], o);
const agmPutHand = (s, pid, id) => { const p = getPlayer(s, pid), c = makeCardInst(id, false, pid); p.hand.push(c); return c; };
// All Is Forsaken
agmDef(1, { go: (s, pid, id) => { agmChars(s).filter(isAllyLike).forEach(c => removeFromGame(s, c)); q(s, { op: 'call', k: `${id}:back`, a: {} }); },
    k: { back: s => { for (const i of turnOrder(s)) for (const c of getPlayer(s, i).graveyard.filter(c => c.type === 'Ally')) fromGyToPlay(s, c.uid, i); } } });
// Brain Blister
agmDef(8, { go: s => livePids(s).map(i => [getPlayer(s, i).hero.uid, getPlayer(s, i).hand.length]).forEach(([u, n]) => agmDmg(s, u, n, 'slap')) });
// Brain Hack: oberste Karte des Decks links entfernen; diese Partie ohne Kosten spielen (GLOBAL_ALT) bzw. offen legen (agmPlace)
agmDef(9, { go: s => { for (const i of turnOrder(s)) { const o = getPlayer(s, nextPid(s, i)); if (!o.deck.length) continue;
    const c = makeCardInst(o.deck.pop(), false, o.deckOwner || o.id); o.removed.push(c); s._hidden = true;
    (s.agm.hack = s.agm.hack || []).push({ pid: i, uid: c.uid }); addPE(s, i, { k: 'rfgPlayUid', uid: c.uid, until: 'game' });
    fxReveal(s, o.id, [c], 'Brain Hack', 'removed'); L(s, tr`🧠 Brain Hack: ${getPlayer(s, i).hero.name} darf ${c.name} in dieser Partie ohne Kosten spielen.`, '', i); } } });
const agmHacked = (s, pid, uid) => !!(s.agm && s.agm.hack && s.agm.hack.some(h => h.pid === pid && h.uid === uid));
GLOBAL_ALT.push({ label: tr('Ohne Kosten spielen (Brain Hack)'), ai: 5, free: true, can: (s, pid, c) => agmHacked(s, pid, c.uid), pay: s => altDone(s) });
onEvt('cardPlayed', (s, d) => { if (s.agm && s.agm.hack && d.card) agmUnhack(s, d.card.uid); });
function agmUnhack(s, uid) { s.agm.hack = s.agm.hack.filter(h => h.uid !== uid); s.pe = (s.pe || []).filter(m => !(m.k === 'rfgPlayUid' && m.uid === uid && m.until === 'game')); }
const agmHackRes = (s, pid) => allPl(s).flatMap(p => p.removed).filter(c => (c.type === 'Quest' || c.type === 'Location') && agmHacked(s, pid, c.uid));
FX_GRANT.agmPlace = { label: tr('Entfernte Karte offen als Ressource legen (Brain Hack)'), basic: true,
    canUse: (s, pid) => s.placedResource || (s.resPlaced || 0) >= resAllowance(s) ? tr('Du hast in diesem Zug schon eine Ressource gelegt') : RES_BLOCK.some(f => f(s, pid)) ? tr('Du darfst keine Ressourcen legen') : true,
    modes: (s, pid) => agmHackRes(s, pid).filter(c => c.type !== 'Quest' || !questFaceUpBlocked(s, pid)).map(c => ({ label: c.name, v: c.uid, ai: 1 })),
    selfCost: s => { s.resPlaced = (s.resPlaced || 0) + 1; s.placedResource = s.resPlaced >= resAllowance(s); },
    resolve: (s, it) => { const l = locate(s, it.mode); if (!l || l.zone !== 'removed') return; const z = getPlayer(s, l.pid).removed; z.splice(z.indexOf(l.c), 1); resetInst(l.c); agmUnhack(s, l.c.uid);
        getPlayer(s, it.pl).resources.push({ card: l.c, faceUp: true, exhausted: !!(FX[l.c.id] && FX[l.c.id].resExhausted) }); if (FX[l.c.id] && FX[l.c.id].enterRes) FX[l.c.id].enterRes(s, l.c, it.pl);
        evt(s, 'resEnters', { pid: it.pl, faceUp: true, uid: l.c.uid, id: l.c.id, placed: true }); } };
HERO_GRANTS.push((s, h) => s.agm && s.agm.hack && s.agm.hack.length && agmHackRes(s, ctrlOf(s, h)).length ? ['agmPlace'] : []);
// A Break in the Action
agmDef(10, { go: (s, pid, id) => { agmHeroes(s).forEach(h => heal(s, null, h.uid, 5)); livePids(s).filter(i => isHuman(s, i)).forEach(i => q(s, { op: 'call', k: `${id}:ask`, a: { pid: i } })); },
    k: { ask: (s, a) => agmAsk(s, a.pid, 36110, 'go', a, tr('A Break in the Action: Pause machen? Nach mehr als 5 Minuten verlierst du.'), [{ label: tr('Weiterspielen'), v: 0, ai: 1 }, { label: tr('Pause (höchstens 5 Minuten)'), v: 1, ai: 0 }]),
        go: (s, a, v) => { if (v) agmAsk(s, a.pid, 36110, 'back', { ...a, t0: Date.now() }, tr('Pause läuft: Bist du zurück?'), [{ label: tr('Ich bin zurück'), v: 1, ai: 1 }], { keep: true }); },
        back: (s, a) => { if (Date.now() - a.t0 > 300000) lose(s, a.pid, tr('Pause länger als 5 Minuten.')); } } });
// Broaden Your Horizons
const agmSets = (s, pid) => new Set(agmCardsOf(s, pid).filter(c => !c.isToken).map(c => c.set || 1)).size;
agmDef(11, { go: (s, pid, id) => { const n = agmSets(s, pid); mustPick(s, pid, tr`Broaden Your Horizons: Wer bekommt ${n} Arkanschaden?`, agmName(id), targetCands(s, pid, { char: true }), `${id}:hit`, { pid, n }); },
    k: { hit: (s, a, u) => dealDamage(s, { src: heroOf(s, a.pid).uid, tgt: u, amt: a.n, dt: 'Arcane' }) } });
// Call to Battle
agmDef(12, { go: (s, pid, id) => agmEach(s, id, 'ask', { picks: [], end: 'put' }, turnOrder(s)),
    k: { ask: (s, a) => { const l = getPlayer(s, a.who).hand.filter(c => c.type === 'Ally'); if (!l.length) { agmNext(s, a); return; }
            agmAsk(s, a.who, a.card, 'set', a, tr('Call to Battle: Welchen Ally aus deiner Hand ins Spiel bringen?'), [...l.map(c => agmCardOpt(c, 2 + (c.cost || 0))), agmNo(tr('Keinen'))]); },
        set: (s, a, v) => agmNext(s, v ? { ...a, picks: [...a.picks, { pid: a.who, uid: v }] } : a),
        put: (s, a) => a.picks.forEach(x => { const p = getPlayer(s, x.pid), i = p.hand.findIndex(c => c.uid === x.uid); if (i < 0) return; const c = p.hand.splice(i, 1)[0]; evt(s, 'handLeft', { pid: p.id, uid: c.uid }); putIntoPlay(s, c, p.id); }) } });
// Can I Borrow Your Quest Log?
agmDef(13, { go: (s, pid) => agmSetTf(s, 'quest', { pid }) });
QUEST_BLOCK.push((s, pid) => { const f = agmTf(s, 'quest'); return !!f && isFoePid(s, f.pid, pid); });
OPP_QUEST.push((s, pid) => { const f = agmTf(s, 'quest'); return !!f && f.pid === pid; });
// Choose Wisely: geheime Zahl 1–6; wer als Einziger seine Zahl hat, legt so viel Schaden
agmDef(14, { go: (s, pid, id) => agmEach(s, id, 'ask', { picks: [], end: 'show' }, turnOrder(s)),
    k: { ask: (s, a) => agmAsk(s, a.who, a.card, 'set', a, tr('Choose Wisely: Wähle geheim eine Zahl von 1 bis 6. Hat sie sonst niemand, legst du so viel Schaden.'), [1, 2, 3, 4, 5, 6].map(v => ({ label: `X = ${v}`, v, ai: v * 0.6 + Math.random() * 3 })), { noSim: true }),
        set: (s, a, v) => agmNext(s, { ...a, picks: [...a.picks, { pid: a.who, n: v }] }),
        show: (s, a) => { L(s, `Choose Wisely: ${a.picks.map(x => getPlayer(s, x.pid).hero.name + ' ' + x.n).join(', ')}`);
            a.picks.filter(x => a.picks.filter(y => y.n === x.n).length === 1).forEach(x => q(s, { op: 'call', k: `${a.card}:dist`, a: { pid: x.pid, left: x.n } })); },
        dist: (s, a) => { if (a.left <= 0) return; agmAsk(s, a.pid, 36114, 'put', a, tr`Choose Wisely: Wohin 1 Schaden legen? Noch ${a.left}`,
            [...agmChars(s).filter(c => hpOf(s, c) > (c.damage || 0)).map(c => ({ label: targetLabel(s, c.uid, a.pid), v: c.uid, ai: aiTargetValue(s, a.pid, c.uid, true) + 1 })), { label: tr('Fertig'), v: 0, ai: 0 }]); },
        put: (s, a, v) => { if (!v) return; putDamage(s, findCharacter(s, v), 1); q(s, { op: 'call', k: '36114:dist', a: { ...a, left: a.left - 1 } }); } } });
// Divine Intercession
const agmClassOf = c => c.type === 'Hero' ? c.class : c.allyClass;
const agmIsClass = (c, k) => c.type === 'Hero' ? hasHeroClass(c, k) : c.allyClass === k || (c.allyTypes || []).includes(k);
agmDef(25, { go: (s, pid, id) => { q(s, { op: 'call', k: `${id}:ask`, a: { pid, by: 'race' } }); q(s, { op: 'call', k: `${id}:ask`, a: { pid: nextPid(s, pid), by: 'class' } }); },
    k: { ask: (s, a) => { const race = a.by === 'race', vals = [...new Set(agmChars(s).map(c => race ? c.race : agmClassOf(c)).filter(Boolean))].sort(); if (!vals.length) return;
            const heals = v => agmChars(s).filter(c => race ? c.race === v : agmIsClass(c, v)).reduce((n, c) => n + (isFoePid(s, a.pid, ctrlOf(s, c)) ? -1 : 1) * (c.damage || 0), 0);
            agmAsk(s, a.pid, 36125, 'go', a, race ? tr('Divine Intercession: Von welcher Rasse wird aller Schaden entfernt?') : tr('Divine Intercession: Von welcher Klasse wird aller Schaden entfernt?'), vals.map(v => ({ label: v, v, ai: heals(v) }))); },
        go: (s, a, v) => { L(s, `Divine Intercession: ${v}`, '', a.pid); agmChars(s).filter(c => a.by === 'race' ? c.race === v : agmIsClass(c, v)).forEach(c => { c.damage = 0; }); } } });
// Effortless Strength
agmDef(28, { go: (s, pid) => agmSetTf(s, 'heroPw', { pid }) });
POWER_BLOCK.push((s, pid, src, pw) => { if (src.type !== 'Hero' || pw.key === 'agmPlace') return null; const f = agmTf(s, 'heroPw');
    if (f && isFoePid(s, f.pid, pid)) return tr('Effortless Strength: Du kannst in diesem Zug keine Heldenkräfte nutzen'); return agmOn(s, 78) ? tr('Polymorph Storm: Helden haben keine Kräfte') : null; });
OPP_POWER.push((s, pid, src, pw) => { const f = agmTf(s, 'heroPw'); return !!f && f.pid === pid && src.type === 'Hero' && pw.key !== 'agmPlace'; });
// Exotic Pet
agmDef(31, { go: (s, pid, id) => mayPick(s, pid, tr('Exotic Pet: Welcher deiner Allies wird ein Pet (1) mit +2 / +2 für diese Partie?'), agmName(id), agmAll(s).filter(c => c.type === 'Ally' && (c.owner || ctrlOf(s, c)) === pid).map(c => c.uid), `${id}:go`, { pid }, u => { const c = findCharacter(s, u); return ctrlOf(s, c) === pid ? 3 + (c.cost || 0) : -1; }),
    k: { go: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return; c.isPet = true; c.limitTags = { ...(c.limitTags || {}), Pet: 1 }; s.agm.pets = [...(s.agm.pets || []), c.uid]; } } });
STAT_MODS.push((s, c, st) => s.agm && s.agm.pets && isAllyLike(c) ? 2 * s.agm.pets.filter(u => u === c.uid).length : 0);
// Fair Fight
agmDef(32, { go: (s, pid, id) => { const seen = new Set(), l = agmAll(s, { noHero: true }).filter(c => !c.isToken && !seen.has(c.name) && seen.add(c.name)); if (!l.length) return;
        const v = nm => agmAll(s, { noHero: true }).filter(c => c.name === nm).reduce((n, c) => n + agmFoeVal(s, pid, c.uid), 0);
        agmAsk(s, pid, id, 'go', { pid }, tr('Fair Fight: Welche Karte im Spiel wird verbannt? Alle Karten mit diesem Namen werden überall entfernt.'), l.map(c => ({ label: c.name, v: c.uid, ai: v(c.name) }))); },
    k: { go: (s, a, u) => { const c0 = findCharacter(s, u); if (!c0) return; const nm = c0.name; (s.agm.banned = s.agm.banned || []).push(nm); L(s, tr`🚫 Fair Fight: ${nm} ist verbannt.`, 'log-hit', a.pid);
        for (const p of allPl(s)) { fxReveal(s, p.id, p.hand, 'Fair Fight', 'hand'); p.hand.forEach(c => { delete c.aiHid; });
            const dk = p.deck.filter(i => CARDS[i].name === nm); p.deck = p.deck.filter(i => CARDS[i].name !== nm); dk.forEach(i => p.removed.push(makeCardInst(i, false, p.id)));
            for (const z of [p.hand, p.graveyard]) for (const c of z.filter(c => c.name === nm)) { z.splice(z.indexOf(c), 1); getPlayer(s, c.owner || p.id).removed.push(c); if (z === p.hand) evt(s, 'handLeft', { pid: p.id, uid: c.uid }); }
            for (const r of p.resources.filter(r => r.faceUp && r.card.name === nm)) if (!agmOn(s, 79)) { p.resources.splice(p.resources.indexOf(r), 1); resetInst(r.card); getPlayer(s, r.card.owner || p.id).removed.push(r.card); } }
        agmAll(s, { noHero: true, noRes: true }).filter(c => c.name === nm).forEach(c => removeFromGame(s, c)); s._hidden = true; } } });
PLAY_BLOCK14.push((s, pid, c) => s.agm && s.agm.banned && s.agm.banned.includes(c.name) ? tr`Fair Fight: ${c.name} ist verbannt` : null);
// Finishing Move: Plätze tauschen – alle Karten beider Spieler wechseln die Seite, samt allen Verweisen auf Spieler (pidSwap)
agmDef(34, { go: (s, pid, id) => { if (!s.pids) agmAsk(s, pid, id, 'go', { pid }, tr('Finishing Move: Plätze mit dem Gegner tauschen? Du spielst mit seinen Karten weiter, er mit deinen – auch deinen Zug.'), [{ label: tr('Tauschen'), v: 1, ai: 0.5 }, agmNo()]); },
    k: { go: (s, a, v) => { if (v) agmSwapSeats(s); } } });
function agmSwapSeats(s) {
    const keep = { _undo: s._undo, fxq: s.fxq, stopAllP: s.stopAllP, _batch: s._batch };
    const m = pidSwap({ ...s, _undo: null, fxq: null, stopAllP: null, _batch: deepCopy(s._batch || []) }, 1, 2);
    delete keep._batch; Object.assign(s, m, keep);
    for (const p of allPl(s)) { for (const c of p.allies) { if (c.allyRes6) { const r = p.resources.find(x => x.card && x.card.uid === c.uid); if (r) r.card = c; }
        if (c.allyItem9) { const i = p.hero.armors.findIndex(x => x.uid === c.uid); if (i >= 0) p.hero.armors[i] = c; } } }
    L(s, tr('🔄 Finishing Move: Die Spieler tauschen die Plätze – jeder spielt mit den Karten des anderen weiter.'), 'log-turn');
}
// Glimpse of the Nether: Booster wie beim Boosteröffnen (3 Common, 2 Uncommon, 1 Rare/Epic, 1 beliebige), ein zufälliges Set
function agmPack() {
    const by = {}; for (const c of Object.values(CARDS)) if (!c.isToken && c.type !== 'Hero' && typeof c.id === 'number') (by[c.set || 1] = by[c.set || 1] || []).push(c);
    const sets = Object.values(by).filter(l => l.length >= 150), l = shuffleDeck(sets[Math.floor(Math.random() * sets.length)].slice()), rar = c => (typeof RARITIES !== 'undefined' && RARITIES[c.id]) || c.rarity, out = [];
    const take = (n, f) => { for (let i = 0; i < l.length && n > 0; i++) if (!out.includes(l[i]) && f(l[i])) { out.push(l[i]); n--; } };
    take(3, c => rar(c) === 'Common'); take(2, c => rar(c) === 'Uncommon'); const ep = Math.random() < 0.125; take(1, c => rar(c) === (ep ? 'Epic' : 'Rare')); take(1, () => true);
    return out.map(c => c.id);
}
const agmTypes = ['Ability', 'Ally', 'Weapon', 'Armor', 'Item', 'Location', 'Quest'];
agmDef(40, { go: (s, pid, id) => agmEach(s, id, 'open', {}, turnOrder(s)),
    k: { open: (s, a) => { const ids = agmPack(); s._hidden = true; const l = ids.filter(i => agmTypes.includes(CARDS[i].type)); if (!l.length) { agmNext(s, a); return; }
            agmAsk(s, a.who, a.card, 'take', a, tr('Glimpse of the Nether: Welche Karte aus dem Booster nimmst du auf die Hand?'), [...l.map(i => ({ label: CARDS[i].name, v: i, card: i, ai: 1 + (CARDS[i].cost || 0) * 0.5 - ((CARDS[i].cost || 0) > 6 ? 3 : 0) })), agmNo(tr('Keinen Booster öffnen'))]); },
        take: (s, a, v) => { if (v) { agmPutHand(s, a.who, v); L(s, tr`🎁 ${getPlayer(s, a.who).hero.name} nimmt eine Karte aus einem Booster auf die Hand.`, '', a.who); } agmNext(s, a); } } });
// Green Is Envy
const agmRar = c => (typeof RARITIES !== 'undefined' && RARITIES[c.id]) || (CARDS[c.id] || c).rarity;
agmDef(43, { go: (s, pid) => foePids(s, pid).flatMap(i => agmCardsOf(s, i)).filter(c => !c.isToken && ['Rare', 'Epic'].includes(agmRar(c))).forEach(c => agmDestroyAny(s, c.uid)) });
// "I AM THE LAWGIVER!"
agmDef(44, { go: (s, pid) => makeToken(s, AGM.TRUCK, pid) });
// "Join the Explorers' League!"
agmDef(49, { go: (s, pid) => agmSetTf(s, 'league', { pid }) });
RES_FREE.push((s, pid, c) => { const f = agmTf(s, 'league'); return !!f && f.pid === pid && (c.type === 'Quest' || c.type === 'Location'); });
// Level the Playing Field
const AGM_LEVEL = ['ally', 'ability', 'equipment', 'resource'];
const agmKind = (s, pid, k) => { const p = getPlayer(s, pid); return k === 'ally' ? alliesOf(p).filter(c => !agmDeckAlly(c)) : k === 'ability' ? [...p.ongoing, ...totemsOf(p), ...p.hero.armors.filter(c => c.agmArc)] : k === 'equipment' ? [...p.hero.weapons, ...p.hero.armors] : p.resources.map(r => r.card); };
agmDef(52, { go: (s, pid, id) => AGM_LEVEL.forEach(kind => q(s, { op: 'call', k: `${id}:kind`, a: { kind } })),
    k: { kind: (s, a) => { const n = Math.min(...livePids(s).map(i => agmKind(s, i, a.kind).length)); agmEach(s, 36152, 'pick', { kind: a.kind, n, end: 'fin' }, turnOrder(s)); },
        pick: (s, a) => { const l = agmKind(s, a.who, a.kind), n = l.length - a.n; if (n > 0) pickN(s, a.who, { ally: tr('Level the Playing Field: Welche eigenen Allies zerstören?'), ability: tr('Level the Playing Field: Welche eigenen Fähigkeiten zerstören?'), equipment: tr('Level the Playing Field: Welche eigene Ausrüstung zerstören?'), resource: tr('Level the Playing Field: Welche eigenen Ressourcen zerstören?') }[a.kind], agmName(a.card), l.map(c => c.uid), n, '36152:kill', { kind: a.kind }); agmNext(s, a); },
        kill: (s, a, list) => (list || []).forEach(u => { if (a.kind === 'resource') destroyResource(s, u); else agmDestroyAny(s, u); }), fin: () => {} } });
// Lost Quest Log
agmDef(53, { go: s => { for (const p of allPl(s)) { const l = p.resources.filter(r => !r.faceUp && r.card); if (!l.length) continue; fxReveal(s, p.id, l.map(r => (r.card.noaliOrig6 || r.card).id), 'Lost Quest Log', 'reveal');
    l.filter(r => (r.card.noaliOrig6 || r.card).type === 'Quest' && resFaceUpOk(s, r.card.uid)).forEach(r => { r.faceUp = true; L(s, tr`📜 ${(r.card.noaliOrig6 || r.card).name} liegt jetzt offen.`, '', p.id); }); } s._hidden = true; } });
// Mana Infusion
agmDef(54, { go: (s, pid) => { const p = getPlayer(s, pid), n = maxHandSize(s, p) - p.hand.length; if (n > 0) drawCards(s, p, n); } });
// Master of Disguise: anderes eigenes Deck (s.agm.agmAlt[pid] = [{ n, h, c }] aus agmBegin)
agmDef(55, { go: (s, pid, id) => { const l = (s.agm.agmAlt || {})[pid] || []; if (l.length) agmAsk(s, pid, id, 'go', { pid }, tr('Master of Disguise: Mit welchem anderen Deck spielst du weiter? Altes Deck, Friedhof und Hand werden entfernt.'), [...l.map((d, i) => ({ label: d.n, v: i + 1, card: d.h, ai: -1 })), agmNo(tr('Mein Deck behalten'))]); },
    k: { go: (s, a, v) => { if (!v) return; const p = getPlayer(s, a.pid), d = s.agm.agmAlt[a.pid][v - 1], old = p.hero, h = CARDS[d.h], n = p.hand.length;
        p.removed.push(...p.deck.map(i => makeCardInst(i, false, p.id)), ...p.graveyard, ...p.hand); p.graveyard = []; p.hand = []; p.deck = shuffleDeck(d.c.slice());
        const nh = { ...h, uid: old.uid, isFoil: false, weapons: old.weapons, armors: old.armors, damage: old.damage || 0, exhausted: !!old.exhausted, flipped: !!old.flipped, tm: old.tm || [], counters: old.counters || {}, owner: p.id, b: { atk: 0, hp: h.hp || 0, def: 0, strike: 0 } };
        const gone = { ...old, uid: newUid('hero_'), weapons: [], armors: [], tm: [], counters: {}, damage: 0, exhausted: false, rfgLocked: true }; p.removed.push(gone); p.hero = nh;
        p.className = h.class || 'Neutral'; p.faction = h.faction || 'Neutral'; p.talent = h.talent || null; if (typeof aiDeckPlan === 'function') p.aiPlan = aiDeckPlan(d.h, d.c, p.id);
        s.agm.agmAlt = { ...s.agm.agmAlt, [a.pid]: s.agm.agmAlt[a.pid].filter((x, i) => i !== v - 1) };
        L(s, tr`🎭 Master of Disguise: ${old.name} wird zu ${nh.name} und spielt mit einem neuen Deck weiter.`, 'log-turn', p.id); s._hidden = true; if (n) drawCards(s, p, n); } } });
// Matchmaker
agmDef(56, { go: s => { const res = turnOrder(s).map(i => { const p = getPlayer(s, i), seen = {}, ids = []; let pair = null;
        while (p.deck.length && !pair) { const id = p.deck.pop(), nm = CARDS[id].name; ids.push(id); if (seen[nm] !== undefined) pair = [seen[nm], ids.length - 1]; else seen[nm] = ids.length - 1; }
        fxReveal(s, i, ids, 'Matchmaker', 'reveal'); L(s, tr`Matchmaker: ${p.hero.name} deckt ${ids.length} Karten auf${pair ? ' (' + CARDS[ids[pair[0]]].name + ')' : ''}.`, '', i); return { i, ids, pair }; });
    const max = Math.max(...res.map(r => r.ids.length));
    for (const r of res) { const win = r.pair && r.ids.length === max, p = getPlayer(s, r.i); r.ids.forEach((id, k) => { if (win && r.pair.includes(k)) agmPutHand(s, r.i, id); else p.deck.push(id); }); shuffleInPlace(p); } s._hidden = true; } });
// Mercenaries for Hire
const agmRight = (s, pid) => { const o = turnOrderFrom(s, pid); return o[o.length - 1]; };
agmDef(57, { go: (s, pid, id) => agmEach(s, id, 'ask', { picks: [], end: 'fin' }, agmLeft(s, pid)),
    k: { ask: (s, a) => { const l = alliesOf(getPlayer(s, agmRight(s, a.who))).filter(c => !agmDeckAlly(c)); if (!l.length) { agmNext(s, a); return; }
            agmAsk(s, a.who, a.card, 'set', a, tr('Mercenaries for Hire: Welchen gegnerischen Ally übernimmst du?'), l.map(c => ({ label: targetLabel(s, c.uid, a.who), v: c.uid, ai: cardValue(s, c) })), { noSim: true }); },
        set: (s, a, v) => agmNext(s, { ...a, picks: [...a.picks, { pid: a.who, uid: v }] }),
        fin: (s, a) => a.picks.forEach(x => { const c = findCharacter(s, x.uid); if (c) changeControl(s, c, x.pid); }) } });
// Mind Games
const AGM_WORDS = () => [['ability', tr('Fähigkeit')], ['ally', tr('Ally')], ['equipment', tr('Ausrüstung')], ['hero', tr('Held')], ['resource', tr('Ressource')]];
agmDef(58, { go: (s, pid, id) => agmEach(s, id, 'ask', { picks: [], end: 'show' }, turnOrder(s)),
    k: { ask: (s, a) => { const w = k => k === 'hero' ? -5 : livePids(s).reduce((n, i) => n + (isFoePid(s, a.who, i) ? 1 : -1) * agmKind(s, i, k).length, 0) * 0.7 + Math.random() * 2;
            agmAsk(s, a.who, a.card, 'set', a, tr('Mind Games: Sage geheim ein Wort. Sagt es noch jemand, werden alle Karten dieser Art zerstört.'), AGM_WORDS().map(([v, label]) => ({ label, v, ai: w(v) })), { noSim: true }); },
        set: (s, a, v) => agmNext(s, { ...a, picks: [...a.picks, v] }),
        show: (s, a) => { const nm = Object.fromEntries(AGM_WORDS()); L(s, `Mind Games: ${a.picks.map(x => nm[x]).join(', ')}`);
            for (const w of new Set(a.picks.filter((x, i) => a.picks.indexOf(x) !== i))) {
                if (w === 'hero') { const hs = agmHeroes(s).filter(h => !isIndestructible(s, h)); if (hs.length > 1) { s.gameOver = true; s.winner = null; L(s, tr('Unentschieden!')); } else hs.forEach(h => destroy(s, h)); return; }
                livePids(s).flatMap(i => agmKind(s, i, w)).forEach(c => { if (w === 'resource') destroyResource(s, c.uid); else agmDestroyAny(s, c.uid); }); } } } });
// Mindwipe
agmDef(59, { go: s => { agmSetTf(s, 'wipe'); agmSync(s); } });
onEvt('drew', s => { if (s.agm && (s.agm.wiped || agmTf(s, 'wipe'))) agmSync(s); });
// Mob Mentality
agmDef(60, { go: s => { const l = agmChars(s).filter(c => !agmDeckAlly(c)); l.map(c => [c.uid, l.filter(x => x.name === c.name).length]).forEach(([u, n]) => agmDmg(s, u, n, 'facsimile')); } });
// Murloc Invasion
agmDef(61, { go: s => { const l = turnOrder(s).map(i => { const p = getPlayer(s, i); if (!p.deck.length) return [i, 0]; const c = makeCardInst(p.deck.pop(), false, p.deckOwner || p.id); getPlayer(s, c.owner).graveyard.push(c); s._hidden = true;
    fxReveal(s, i, [c], 'Murloc Invasion', 'reveal'); L(s, tr`🐟 Murloc Invasion: ${c.name} (${c.cost || 0})`, '', i); return [i, c.cost || 0]; }); l.forEach(([i, n]) => { for (let k = 0; k < n; k++) makeToken(s, AGM.MURLOC, i); }); } });
// Nat Pagle Knows Best
const agmCosted = c => !['Quest', 'Location', 'Hero', 'Arena'].includes(c.type);
agmDef(62, { go: (s, pid, id) => { const h = getPlayer(s, pid).hand; if (!h.length) { return; }
        agmAsk(s, pid, id, 'show', { pid }, tr('Nat Pagle Knows Best: Welche Handkarte deckst du auf? Hat ein Gegner eine mit gleichen Kosten, werden sie entfernt, sonst ziehst du eine Karte.'), h.map(c => agmCardOpt(c, agmCosted(c) ? -(c.cost || 0) * 0.2 : 1)), { noSim: true }); },
    k: { show: (s, a, u) => { const p = getPlayer(s, a.pid), c = p.hand.find(x => x.uid === u); if (!c) return; fxReveal(s, a.pid, [c], 'Nat Pagle Knows Best', 'reveal'); delete c.aiHid; s._hidden = true; let hit = false;
        for (const i of livePids(s)) { if (i === a.pid) continue; const o = getPlayer(s, i); fxReveal(s, i, o.hand, 'Nat Pagle Knows Best', 'hand'); o.hand.forEach(x => { delete x.aiHid; });
            for (const x of o.hand.filter(x => agmCosted(c) && agmCosted(x) && (x.cost || 0) === (c.cost || 0))) { hit = true; o.hand.splice(o.hand.indexOf(x), 1); getPlayer(s, x.owner || i).removed.push(x); evt(s, 'handLeft', { pid: i, uid: x.uid }); L(s, tr`🎣 ${x.name} wird aus dem Spiel entfernt.`, '', i); } }
        if (hit) { p.hand.splice(p.hand.indexOf(c), 1); getPlayer(s, c.owner || p.id).removed.push(c); evt(s, 'handLeft', { pid: p.id, uid: c.uid }); L(s, tr`🎣 ${c.name} wird aus dem Spiel entfernt.`, '', p.id); } else drawCards(s, p, 1); } } });
// Off the Beaten Path: Sets mit dem Zusatz "Collector's Set" (Feast of Winter Veil, Darkmoon Faire, Arena Grand Melee)
PRED.agmCollector = c => [15, 28, 29, 93].includes(c.set);
agmDef(65, { go: (s, pid) => turnOrder(s).forEach(i => searchDeck(s, i, 'Off the Beaten Path', 'agmCollector')) });
// Off With Their Heads!
agmDef(66, { go: (s, pid) => agmSetTf(s, 'heads', { pid }), k: { kill: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } });
// On Even Ground
const AGM_EVEN = { Warrior: 5, 'Death Knight': 4, Paladin: 4, Hunter: 3, Shaman: 3, Warlock: 3, Druid: 2, Rogue: 2, Priest: 1 };
agmDef(67, { go: s => { const hs = agmHeroes(s); for (const h of hs) for (const k in AGM_EVEN) if (hasHeroClass(h, k)) agmDmg(s, h.uid, AGM_EVEN[k], 'evening'); hs.filter(h => (' ' + (h.race || '') + ' ').includes(' Tauren ')).forEach(h => agmDmg(s, h.uid, 1, 'evening')); } });
// Papa Hummel's …
agmDef(68, { go: (s, pid) => { const all = agmAll(s), max = Math.max(...all.map(c => c.name.length)); foePids(s, pid).flatMap(i => agmCardsOf(s, i, { noHero: true })).filter(c => c.name.length === max).forEach(c => agmDestroyAny(s, c.uid)); } });
// Play the Hand You're Dealt
agmDef(74, { go: s => { const cnt = {}, pool = [], ns = { noHero: true, noRes: true };
    for (const i of turnOrder(s)) { const l = agmCardsOf(s, i, ns).sort((x, y) => (y.attachedTo ? 1 : 0) - (x.attachedTo ? 1 : 0)); cnt[i] = l.length;
        for (const c of l) { const own = c.owner || i; if (!leavePlay(s, c, 'removed', { destroyed: false })) { cnt[i]--; continue; } if (c.isToken) continue; const z = getPlayer(s, own).removed, k = z.indexOf(c); if (k >= 0) { z.splice(k, 1); c.owner = own; pool.push(c); } } }
    const deal = shuffleDeck(pool); s._hidden = true;                                     // Tokens hören außerhalb des Spiels auf zu existieren (CR 410.6d)
    for (const i of turnOrder(s)) for (const c of deal.splice(0, cnt[i])) putIntoPlay(s, c, i); } });
// A Ration of Chaos
agmDef(83, { go: (s, pid) => agmLeft(s, pid).forEach(i => agmFlip(s, i)) });
// The Ravages of War
agmDef(84, { go: s => agmHeroes(s).forEach(h => agmDmg(s, h.uid, 5, 'collateral')) });
// Reversal of Fate
agmDef(85, { go: (s, pid) => agmSetTf(s, 'fate', { pid }) });
LOSE_SWAP.push(s => !!agmTf(s, 'fate'));
// Rule of Thumb (Quests: eigene Prüfung, die Engine kennt Einzigartigkeit nur in Party und Heldenreihe)
agmDef(87, { go: (s, pid) => agmSetTf(s, 'unique', { pid }), k: { kill: (s, a, v) => destroyResource(s, v) } });
UNIQUE_ALL.push(s => !!agmTf(s, 'unique'));
STATE_FIX.push(s => { if (!agmTf(s, 'unique') || agmOn(s, 79)) return false; for (const i of turnOrder(s)) { const qs = getPlayer(s, i).resources.filter(r => r.faceUp && r.card.type === 'Quest'), d = qs.find(r => qs.some(x => x !== r && x.card.name === r.card.name));
    if (d) { agmAsk(s, i, 36187, 'kill', { pid: i }, tr`Rule of Thumb: ${d.card.name} ist Unique. Welche Quest wird zerstört?`, qs.filter(r => r.card.name === d.card.name).map(r => ({ label: r.card.name, v: r.card.uid, ai: r.exhausted ? 1 : 0 }))); return true; } } return false; });
// A Second Chance
agmDef(88, { go: s => { agmHeroes(s).forEach(h => { if (h.flipped) { h.flipped = false; fxEvent(s, { t: 'flip', uid: h.uid, back: false }); } }); agmSetTf(s, 'second'); } });
const agmFreeFlip = (s, pid, pw, src) => !!pw.flip && src && src.type === 'Hero' && ctrlOf(s, src) === pid && !!agmTf(s, 'second');
POWER_COST_MODS.push((s, pid, pw, src, c) => agmFreeFlip(s, pid, pw, src) ? -c : 0);
POWER_FREE.push((s, pid, src, pw) => agmFreeFlip(s, pid, pw, src));
// Seeing Double
const AGM_NOCNT = /From|helwen|reveal|misha|njEquip|silenced|turn/i;                       // gemerkte Karten/Spieler, keine Zähler
agmDef(89, { go: s => { agmChars(s).concat(agmAll(s, { noHero: true })).filter((c, i, a) => a.indexOf(c) === i).forEach(c => { for (const k of Object.keys(c.counters || {})) if (typeof c.counters[k] === 'number' && c.counters[k] > 0 && !AGM_NOCNT.test(k)) addCounter(s, c, k, c.counters[k]); });
    agmChars(s).filter(c => c.type === 'Ally' && c.isToken && !agmDeckAlly(c) && !c.allyRes6).forEach(c => makeToken(s, c.id, ctrlOf(s, c), { b: { ...c.b }, atk: c.b.atk, hp: c.b.hp, ...(c.kw ? { kw: { ...c.kw } } : {}), ...(c.inf ? { inf: 1 } : {}) })); } });
// Steamwheedle Casino: 17 und 4 mit Kartenkosten
const agmCasVal = id => agmCosted(CARDS[id]) && CARDS[id].cost !== undefined ? CARDS[id].cost : 10;
agmDef(96, { go: (s, pid, id) => agmEach(s, id, 'hit', { res: [], ids: [], sum: 0, end: 'fin' }, agmLeft(s, pid)),
    k: { hit: (s, a) => { const p = getPlayer(s, a.who); if (!p.deck.length) { FX[36196].k.stop(s, a); return; } const id = p.deck.pop(); s._hidden = true; const b = { ...a, ids: [...a.ids, id], sum: a.sum + agmCasVal(id) };
            fxReveal(s, a.who, [id], 'Steamwheedle Casino', 'reveal'); L(s, tr`🎰 ${p.hero.name}: ${CARDS[id].name} (${agmCasVal(id)}) – zusammen ${b.sum}`, '', a.who);
            if (b.sum > 21) { FX[36196].k.stop(s, b); return; } const beat = Math.max(-1, ...a.res.filter(r => r.sum <= 21).map(r => r.sum));
            agmAsk(s, a.who, 36196, 'go', b, tr`Steamwheedle Casino: Du hast ${b.sum} von 21. Noch eine Karte aufdecken?`, [{ label: tr('Weiter'), v: 1, ai: b.sum < beat || b.sum < 17 ? 2 : 0 }, { label: tr('Stopp'), v: 0, ai: 1 }], { noSim: true }); },
        go: (s, a, v) => { if (v) q(s, { op: 'call', k: '36196:hit', a }); else FX[36196].k.stop(s, a); },
        stop: (s, a) => agmNext(s, { ...a, res: [...a.res, { pid: a.who, ids: a.ids, sum: a.sum }], ids: [], sum: 0 }),
        fin: (s, a) => { const ok = a.res.filter(r => r.sum <= 21), best = Math.max(-1, ...ok.map(r => r.sum)); for (const r of a.res) { const p = getPlayer(s, r.pid), ids = r.ids.slice(); if (r.sum === best && r.sum <= 21 && ids.length) { const id = ids.pop(); agmPutHand(s, r.pid, id); L(s, tr`🎰 ${p.hero.name} gewinnt mit ${r.sum} und nimmt ${CARDS[id].name} auf die Hand.`, '', r.pid); } p.deck.push(...ids); shuffleInPlace(p); } } } });
// The Twisting Nether: Reihenfolge umgekehrt, das Deck liegt offen
agmDef(101, { go: (s, pid, id) => agmAsk(s, pid, id, 'go', { pid }, tr('The Twisting Nether: Wessen Deck wird umgedreht?'), playerModes(0, 1)(s, pid)),
    k: { go: (s, a, v) => { const p = getPlayer(s, v); p.deck.reverse(); s.agm.agmUp = { ...(s.agm.agmUp || {}), [v]: true }; s._hidden = true; L(s, tr`🌀 The Twisting Nether: Das Deck von ${p.hero.name} liegt jetzt offen und umgedreht.`, '', v); } } });
TOP_VISIBLE.push((s, p) => !!(s.agm && s.agm.agmUp && s.agm.agmUp[p.id]));
// Undercover Agent
agmDef(102, { go: (s, pid, id) => { const mine = {}; getPlayer(s, pid).deck.forEach(i => { mine[CARDS[i].name] = (mine[CARDS[i].name] || 0) + 1; }); agmAsk(s, pid, id, 'who', { pid }, tr('Undercover Agent: Nenne eine Karte. Liegt sie unter den obersten fünf Karten eines Decks, bekommst du sie.'), nameOptions(s, pid, null, c => mine[c.name] || 0), { noSim: true }); },
    k: { who: (s, a, nm) => agmAsk(s, a.pid, 36202, 'go', { ...a, nm }, tr`Undercover Agent: Von wessen Deck die obersten fünf Karten aufdecken (${nm})?`, playerModes(getPlayer(s, a.pid).deck.some(i => CARDS[i].name === nm) ? 2 : 0, 1)(s, a.pid)),
        go: (s, a, v) => { const o = getPlayer(s, v), ids = o.deck.splice(Math.max(0, o.deck.length - 5)).reverse(); s._hidden = true; fxReveal(s, v, ids, 'Undercover Agent', 'reveal');
            for (const id of ids) { const c = makeCardInst(id, false, o.deckOwner || o.id); (c.name === a.nm ? getPlayer(s, a.pid).hand : o.graveyard).push(c); } L(s, tr`🕵 Undercover Agent (${a.nm}): ${ids.map(i => CARDS[i].name).join(', ')}`, '', a.pid); } } });
// Unexpected Gift: kommt auf die Hand; Abwerfen in den Arena-Friedhof zerstört eine Karte
agmDef(104, { noGy: true, go: (s, pid, id) => agmPutHand(s, pid, id),
    powers: [{ key: 'gift', fromHand: true, label: tr('Abwerfen: Ziel-Fähigkeit, -Ally, -Ausrüstung oder -Ressource zerstören'),
        slots: (s, pid) => [{ label: tr('Was wird zerstört?'), harm: true, ai: u => agmFoeVal(s, pid, u), cands: [...targetCands(s, pid, { ability: true }), ...targetCands(s, pid, { ally: true }), ...targetCands(s, pid, { equipment: true }), ...allPl(s).flatMap(p => p.resources.map(r => r.card.uid))].filter((u, i, a) => a.indexOf(u) === i) }],
        selfCost: (s, it, src) => { const p = getPlayer(s, it.pl), i = p.hand.indexOf(src); if (i >= 0) { p.hand.splice(i, 1); s.agm.gy.push(src.id); evt(s, 'handLeft', { pid: p.id, uid: src.uid }); } },
        resolve: (s, it) => { const u = T(it)[0]; if (u) agmDestroyAny(s, u); } }] });
// A Unique Perspective
agmDef(105, { go: (s, pid, id) => { const n = agmAll(s).filter(c => c.unique || (c.limitTags && c.limitTags.Unique) || (UNIQUE_ALL.some(f => f(s)) && c.type !== 'Hero')).length; if (n) pickN(s, pid, tr('A Unique Perspective: Welche Karten zerstören?'), agmName(id), [...agmAll(s, { noHero: true, noRes: true }).map(c => c.uid), ...livePids(s).flatMap(i => getPlayer(s, i).resources.map(r => r.card.uid))], n, `${id}:kill`, { pid }, null, { upTo: true, harm: true }); },
    k: { kill: (s, a, l) => (l || []).forEach(u => agmDestroyAny(s, u)) } });
// Verbal Assault
agmDef(107, { go: (s, pid, id) => { const n = agmCardsOf(s, pid).reduce((k, c) => k + c.name.split(/\s+/).filter(w => /\w/.test(w)).length, 0); mayPick(s, pid, tr`Verbal Assault: Welcher Ally bekommt ${n} Alphabet-Schaden?`, agmName(id), targetCands(s, pid, { ally: true }), `${id}:hit`, { pid, n }); },
    k: { hit: (s, a, u) => { if (u) dealDamage(s, { src: heroOf(s, a.pid).uid, tgt: u, amt: a.n, dt: 'alphabet' }); } } });
// Wartime Efforts: Ort einmal je Partie fragen; CPU-Spieler sitzen am selben Ort. Ohne Menschen: zu Hause
agmDef(109, { go: (s, pid, id) => { const h = livePids(s).find(i => isHuman(s, i)); if (s.agm.place || !h) { FX[id].k.go(s, { pid }, s.agm.place || 'home'); return; }
        agmAsk(s, h, id, 'go', { pid }, tr('Wartime Efforts: Wo spielst du gerade?'), [{ label: tr('Zu Hause (1 Karte)'), v: 'home', ai: 1 }, { label: tr('Im Laden (2 Karten)'), v: 'store', ai: 0 }, { label: tr('Auf einer Convention (3 Karten)'), v: 'con', ai: 0 }, { label: tr('Bei der Arbeit (alle werfen ihre Hand ab)'), v: 'work', ai: 0 }]); },
    k: { go: (s, a, v) => { s.agm.place = v; if (v === 'work') livePids(s).forEach(i => discardHand(s, getPlayer(s, i))); else drawCards(s, getPlayer(s, a.pid), { home: 1, store: 2, con: 3 }[v]); } } });
// Will of the Titans
agmDef(111, { go: s => s.agm.play.forEach(e => { e.keep = true; L(s, tr`${agmName(e.id)} bleibt für den Rest der Partie im Spiel.`); }) });
// World Shaper
agmDef(113, { go: (s, pid, id) => { const l = [...new Set(s.agm.gy)]; if (l.length) agmAsk(s, pid, id, 'go', { pid }, tr('World Shaper: Welche Karte aus dem Arena-Friedhof wird noch einmal aufgedeckt?'), l.map(i => ({ label: agmName(i), v: i, card: i, ai: 0.1 }))); },
    k: { go: (s, a, v) => { const i = s.agm.gy.indexOf(v); if (i >= 0) { s.agm.gy.splice(i, 1); agmFlip(s, a.pid, v); } } } });

// ---------------------------------------------------------------- Laufende Karten
// Alternate Ending
DRAW_REPLACE.push((s, p) => { if (!agmOn(s, 2) || s.resolvingKind !== 'reward' || drawDone('agm2', p) || !p.graveyard.length || gyLocked(s, p.id)) return false;
    agmAsk(s, p.id, 36102, 'go', { pid: p.id, done: drawDoneList() }, tr('Alternate Ending: Welche Karte aus deinem Friedhof auf die Hand nehmen, statt zu ziehen?'), [...p.graveyard.map(c => agmCardOpt(c, cardHandValue(s, p, c) * 0.1)), { label: tr('Normal ziehen'), v: 0, ai: 0.5 }]); return true; });
agmDef(2, { k: { go: (s, a, v) => { if (v) fromGyToHand(s, v); else drawAfterReplace(s, getPlayer(s, a.pid), a.done, 'agm2'); } } });
// Aura of Fortitude
STAT_MODS.push((s, c, st) => st === 'hp' && s.agm && isAllyLike(c) && agmOn(s, 5) ? (c.b ? c.b.hp || 0 : 0) : 0);
agmDef(5, { asLeaves: s => agmChars(s).filter(isAllyLike).forEach(c => { c.damage = 0; }) });
// Battle Preparations: erste Karte im eigenen Zug ohne Kosten. X-Karten wären dabei X = 0 – die spielt man lieber bezahlt (kein Angebot)
GLOBAL_ALT.push({ label: tr('Ohne Kosten spielen (Battle Preparations)'), ai: 5, free: true, can: (s, pid, c) => !!agmOn(s, 6) && !c.xCost && s.activePlayer === pid && !pes(s, pid, 'playedCard').length, pay: s => altDone(s) });
// The Bonds of War: gemeinsame gedruckte Wörter der Typzeile (ohne Werte)
const AGM_TW = new Map();
function agmTypeWords(id) { if (!AGM_TW.has(id)) { const t = String((CARDS[id] || {}).typeLine || (CARDS[id] || {}).type || '').replace(/,?\s*\d+ (\[|Health|DEF|ATK).*$/, ''); AGM_TW.set(id, new Set((t.match(/[A-Za-z][A-Za-z'-]*/g) || []).map(w => w.toLowerCase()))); } return AGM_TW.get(id); }
const agmBond = (s, pid, c) => { if (!s.agm || !c || !agmOn(s, 7)) return 0; const h = agmTypeWords(getPlayer(s, pid).hero.id); for (const w of agmTypeWords(c.id)) if (h.has(w)) return -1; return 0; };
COST_MODS.push((s, pid, c) => agmBond(s, pid, c));
POWER_COST_MODS.push((s, pid, pw, src, c) => c > 0 ? agmBond(s, pid, src) : 0);
// Clothed in Arcana: aufgelöste einmalige Fähigkeiten bleiben als Rüstung mit DEF = Kosten im Spiel
CHAIN_LEAVE.push((s, it, dest) => { if (!s.agm || !agmOn(s, 15) || dest !== 'graveyard' || it.dest !== 'graveyard' || !isPlainAbility(it.card)) return false;
    const c = it.card, p = getPlayer(s, it.pl); resetInst(c); c.owner = c.owner || it.pl; agmPut(c, 'type', 'Armor'); agmPut(c, 'agmArc', true); agmPut(c, 'b', { ...(c.b || {}), def: c.cost || 0 }); agmPut(c, 'def', c.cost || 0); c.joinedTurn = s.turn; p.hero.armors.push(c);
    L(s, tr`✨ ${c.name} bleibt als Rüstung mit ${c.cost || 0} DEF im Spiel.`, '', it.pl); evt(s, 'entersPlay', { uid: c.uid, pid: it.pl }); return true; });
agmDef(15, { left: (s, e) => agmTrig(s, e.by, 36115, 'go', {}), k: { go: s => livePids(s).flatMap(i => getPlayer(s, i).hero.armors.filter(c => c.type === 'Armor')).forEach(c => destroy(s, c)) } });
// A Common Enemy
ATTACK_EXTRA.push(s => { const b = agmBoss(s); return b ? [b] : []; });
ATTACK_FILTER.push((s, att, list) => agmOn(s, 16) ? list.filter(d => d.agmObj === 16) : list);
SABOTAGE_BLOCK.push(s => !!agmOn(s, 16));
onEvt('dmg', (s, d) => { if (!agmOn(s, 16)) return; const b = agmBoss(s); if (b && d.tgt === b.uid && (b.damage || 0) >= hpOf(s, b)) agmTrig(s, s.activePlayer, 36116, 'dead', {}); });
const agmNew = (n, txt) => ({ k: { dead: (s, a) => { const e = agmOn(s, n); if (!e || !txt) return; L(s, txt(), 'log-hit'); agmLeave(s, e); agmFlip(s, s.activePlayer); } } });
agmDef(16, agmNew(16, () => tr('💀 Der Raid Boss ist besiegt!')));
// Confusion Contagion
onEvt('dmg', (s, d) => { if (!agmOn(s, 17) || !d.amt) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t) && !agmDeckAlly(t)) agmTrig(s, d.tpid, 36117, 'ask', { n: d.amt }); });
agmDef(17, { k: { ask: (s, a) => mayPick(s, a.pid, tr`Confusion Contagion: Welcher unverletzte Ally bekommt ${a.n} Naturschaden?`, agmName(36117), targetCands(s, a.pid, { ally: true, filter: c => !(c.damage > 0) }), '36117:go', a),
    go: (s, a, v) => { if (v) dealDamage(s, { src: heroOf(s, a.pid).uid, tgt: v, amt: a.n, dt: 'Nature' }); } } });
// Copycast
onEvt('cardPlayed', (s, d) => { if (agmOn(s, 18) && isPlainAbility(d.card)) agmTrig(s, d.pid, 36118, 'go', { uid: d.card.uid }); });
agmDef(18, { k: { go: (s, a) => copyChainCard(s, a.pid, a.uid, 'Copycast') } });
// Critter Creation: cardfx6.js (wie Imp Mistress Noali)
// Curse of Withering
STAT_MODS.push((s, c, st) => st === 'hp' && s.agm && isChar(c) && !c.agmBoss && agmOn(s, 21) ? -(c.damage || 0) : 0);
// Delayed Reinforcements
ENTER_REPLACE.push((s, c, pid) => { if (!s.agm || c.type !== 'Ally' || c.isToken || !agmOn(s, 22)) return false; const o = getPlayer(s, c.owner || pid); c.owner = o.id; o.removed.push(c); s.agm.late = [...(s.agm.late || []), c.uid];
    L(s, tr`⏳ Delayed Reinforcements: ${c.name} wird vorerst entfernt.`, '', o.id); return true; });
agmDef(22, { left: (s, e) => { const uids = s.agm.late || []; s.agm.late = []; if (uids.length) agmTrig(s, e.by, 36122, 'back', { uids }); },
    k: { back: (s, a) => a.uids.forEach(u => { const l = locate(s, u); if (!l || l.zone !== 'removed') return; const z = getPlayer(s, l.pid).removed; z.splice(z.indexOf(l.c), 1); resetInst(l.c); putIntoPlay(s, l.c, l.c.owner || l.pid); }) } });
// A Demotion in Rank
DMG_PRE.push((s, o) => { if (o.dt && s.agm && agmOn(s, 23)) { o.dt = 'noob'; delete o.dt2; } });
DMG_PREVENT_N.push((s, t, tp, src, o, amt) => s.agm && agmOn(s, 23) ? Math.max(0, amt - 1) : 0);
// The Divine Trinity
onEvt('defends', (s, d) => { if (!agmOn(s, 26) || !s.battle) return; const att = findCharacter(s, d.att), def = findCharacter(s, d.def), ap = att && ctrlOf(s, att), dp = def && ctrlOf(s, def); if (!ap || !dp || ap === dp || def.agmObj) return;
    agmTrig(s, ap, 36126, 'me', { att: d.att, def: d.def, opp: dp }); });
const agmRps = (s, pid, k, a) => agmAsk(s, pid, 36126, k, a, tr('The Divine Trinity: Stein, Papier oder Schere? Der Verlierer macht in diesem Kampf keinen Schaden.'), [['r', tr('Stein')], ['p', tr('Papier')], ['s', tr('Schere')]].map(([v, label]) => ({ label, v, ai: Math.random() })), { noSim: true });
agmDef(26, { k: { me: (s, a) => { if (s.battle) agmRps(s, a.pid, 'opp', a); }, opp: (s, a, v) => agmRps(s, a.opp, 'end', { ...a, mine: v }),
    end: (s, a, v) => { if (!s.battle) return; const nm = { r: tr('Stein'), p: tr('Papier'), s: tr('Schere') }; L(s, `The Divine Trinity: ${nm[a.mine]} – ${nm[v]}`, '', a.pid); if (a.mine === v) { q(s, { op: 'call', k: '36126:me', a }); return; }
        const lost = { r: 'p', p: 's', s: 'r' }[a.mine] === v ? a.att : a.def, c = findCharacter(s, lost); if (c) { addTM(c, { k: 'agmRps', turn: s.turn, combat: s.battle.id }); L(s, tr`${c.name} verliert und macht in diesem Kampf keinen Schaden.`, '', ctrlOf(s, c)); } } } });
DMG_FINAL.push((s, o, t, src, amt) => s.agm && src && s.battle && hasTM(s, src, 'agmRps') ? 0 : amt);
// "First You Take My WILL …" / "It's Not All about You, Edward!": p.noPay (agmSync, engine.js payOk)
// Furious Anger: Name (agmSync), keine Schlüsselwörter, +1 ATK je verlorenem Schlüsselwort
let AGM_KWP = false;                                                                      // Probe: Schlüsselwörter zählen, als läge Furious Anger nicht da
KW_LOST.push((s, c) => !AGM_KWP && !!s.agm && isAllyLike(c) && !!agmOn(s, 39));
const AGM_KWS = ['untargetable', 'longRange', 'conspicuous', 'sentinel', 'smash', 'invincible', 'forsaken', 'dualWield'];
const AGM_KWT = /^(Assault|Mend|Diplomacy|Escape Artist|Inspiring Presence|Shadowmeld|Find Treasure|Arcane Torrent|Berserking|Hardiness|War Stomp|(?:Arcane|Fire|Frost|Holy|Nature|Shadow) Resistance|Dual Wield|Warp|Aberration|Diplomat|Time is Money|Rocket Barrage|Protector|Elusive|Ferocity|Stealth|Untargetable|Long-Range|Conspicuous|Sentinel|Smash|Invincible|Will of the Forsaken)(?: \d+)?(?: \([^)]*\))?[,.;]?\s*/;
const AGM_KWN = new Map();
function agmTextKws(id) { if (!AGM_KWN.has(id)) { let t = String((CARDS[id] || {}).text || '').trim(), m; const out = [];
        while ((m = AGM_KWT.exec(t))) { out.push(m[1]); t = t.slice(m[0].length); }
        for (const w of ['Sabotage', 'Inspire', 'Empower', 'Stash', 'Bloodrush', 'Death Rattle']) if (new RegExp('(^|[ .])' + w + '(?: [A-Z][A-Za-z ]*)?:').test(t)) out.push(w);
        AGM_KWN.set(id, new Set(out)); } return AGM_KWN.get(id); }
function agmKwCount(s, c) {
    AGM_KWP = true;
    try { const l = new Set(active(s, c) ? agmTextKws(c.id) : []), add = (n, f) => { if (f) l.add(n); };
        add('Protector', hasProtector(s, c)); add('Elusive', hasElusive(s, c)); add('Ferocity', hasFerocity(s, c)); add('Stealth', hasStealth(s, c));
        const nm = { untargetable: 'Untargetable', longRange: 'Long-Range', conspicuous: 'Conspicuous', sentinel: 'Sentinel', smash: 'Smash', invincible: 'Invincible', forsaken: 'Will of the Forsaken', dualWield: 'Dual Wield' };
        for (const k of AGM_KWS) add(nm[k], kwHas(s, c, k)); return l.size; } finally { AGM_KWP = false; }
}
STAT_MODS.push((s, c, st) => st === 'atk' && s.agm && !AGM_KWP && isAllyLike(c) && agmOn(s, 39) ? agmKwCount(s, c) : 0);
// A Grave Resource
PLAY_BLOCK14.push((s, pid, c) => s.agm && agmOn(s, 41) && getPlayer(s, pid).hand.includes(c) ? tr('A Grave Resource: Du kannst keine Karten aus der Hand spielen') : null);
GY_PLAY_OK.push((s, pid, c, own) => own === pid && !!agmOn(s, 41));
// Graveyard Overpopulation
onEvt('died', (s, d) => { if (!agmOn(s, 42) || !d.snap || (d.snap.type !== 'Ally' && !d.snap.isTotem)) return; const o = d.snap.owner; if (getPlayer(s, o).graveyard.some(c => c.type === 'Ally' && (c.cost || 0) > (d.snap.cost || 0))) agmTrig(s, o, 36142, 'ask', { cost: d.snap.cost || 0 }); });
agmDef(42, { k: { ask: (s, a) => mayPick(s, a.pid, tr`Graveyard Overpopulation: Welcher Ally mit Kosten über ${a.cost} kommt aus deinem Friedhof ins Spiel?`, agmName(36142), gyCands(s, a.pid, c => c.type === 'Ally' && (c.cost || 0) > a.cost), '36142:go', a, u => { const l = gyCard(s, u); return 1 + (l ? l.c.cost || 0 : 0); }),
    go: (s, a, v) => { if (v) fromGyToPlay(s, v, a.pid); } } });
// In Excess: "put damage" (kein Zufügen, CR 405.3)
onEvt('dmg', (s, d) => { if (!agmOn(s, 45)) return; const t = findCharacter(s, d.tgt); if (!t || !isAllyLike(t) || agmDeckAlly(t)) return; const n = Math.min(d.amt, (t.damage || 0) - hpOf(s, t)); if (n > 0) agmTrig(s, d.tpid, 36145, 'go', { n }); });
agmDef(45, { k: { go: (s, a) => { putDamage(s, heroOf(s, a.pid), a.n); L(s, tr`In Excess: ${a.n} Schaden auf ${heroOf(s, a.pid).name}`, 'log-hit', a.pid); } } });
// Instant Gratification
INSTANT_EXTRA.push((s, p, c) => !!s.agm && ['Ability', 'Ally', 'Weapon', 'Armor', 'Item'].includes(c.type) && !!agmOn(s, 46));
// Legendary Hero: Rasse/Klasse in agmSync; der Ausruf gehört zu den Angriffskosten und fällt automatisch
onEvt('proposes', (s, d) => { if (agmOn(s, 51)) { L(s, `💬 ${getPlayer(s, d.apid).hero.name}: "I pity the fool!"`, 'log-combat', d.apid); } });
// No Mercy
ATTACK_FILTER.push((s, att, list) => !agmOn(s, 64) ? list : isAllyLike(att) ? list.filter(d => isAllyLike(d) && (d.cost || 0) < (att.cost || 0)) : att.type === 'Hero' ? list.filter(d => d.type === 'Hero' && (d.damage || 0) > (att.damage || 0)) : list);
onEvt('dmg', (s, d) => { const f = agmTf(s, 'heads'); if (!f || !d.amt) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t)) agmTrig(s, f.pid, 36166, 'kill', { uid: t.uid }); });   // Off With Their Heads!
// Peerless Effort
QUEST_ALT.push({ label: tr('Helden erschöpfen (Peerless Effort)'), can: (s, p, c) => !!agmOn(s, 71) && c.questCost !== undefined && c.questCost > 0 && !p.hero.exhausted && !cantExhaust(s, p.hero), pay: (s, p) => exhaust(s, p.hero) });
// The Perfect Ally: kein Text (agmSync), stattdessen Tatullas Kraft
NO_POWERS.push((s, c) => !!s.agm && !!c && c.type === 'Ally' && !c.agmObj && !!agmOn(s, 72));
onEvt('allyEnters', (s, d) => { if (!agmOn(s, 72)) return; const c = findCharacter(s, d.uid); if (c && c.type === 'Ally') pushTrig(s, d.pid, 5181, [{ op: 'trig', id: 5181, k: 'ask', a: { pid: d.pid } }], d.uid); });
// "A Plague upon Thee!"
STAT_MODS.push((s, c, st, ctx) => st === 'atk' && s.agm && c.type === 'Hero' && ctx && ctx.attacking && ctx.target && isAllyLike(ctx.target) && agmOn(s, 73) ? c.damage || 0 : 0);
// Polymorph Storm (Kräfte: POWER_BLOCK oben)
CANT_ATTACK.push((s, c) => c.type === 'Hero' && !!agmOn(s, 78));
KW_GAIN.push((s, c, k) => k === 'cantProtect' && c.type === 'Hero' && !!s.agm && !!agmOn(s, 78));
NO_POWERS.push((s, c) => !!s.agm && !!c && c.type === 'Hero' && !!agmOn(s, 78));
// Potion of Temporary Immortality: nichts verlässt das Spiel – auch Helden mit tödlichem Schaden nicht, bis die Karte geht
LEAVE_BLOCK.push(s => !!agmOn(s, 79));
INDESTR.push(s => !!s.agm && !!agmOn(s, 79));
RES_PROTECT.push(s => !!agmOn(s, 79));
LIMIT_OFF.push(s => !!agmOn(s, 79));
// Practice Makes Perfect
onEvt('questDone', (s, d) => { if (!s.agm) return; const g = s.agm; g.qd = g.qd && g.qd.turn === s.turn ? { turn: s.turn, uids: [...g.qd.uids, d.uid] } : { turn: s.turn, uids: [d.uid] }; });
onEvt('endOfTurn', s => { const e = agmOn(s, 80), g = s.agm; if (e && g.qd && g.qd.turn === s.turn) agmTrig(s, e.by, 36180, 'go', { uids: g.qd.uids }); });
agmDef(80, { k: { go: (s, a) => a.uids.forEach(u => { const l = locate(s, u); if (l && l.res && !l.res.faceUp && resFaceUpOk(s, u)) { l.res.faceUp = true; L(s, tr`📜 ${(l.c.noaliOrig6 || l.c).name} liegt wieder offen.`, '', l.pid); } }) } });
// Protect the Master (Stellvertreter in agmSync)
onEvt('dmg', (s, d) => { const e = agmOn(s, 81); if (!e) return; const t = findCharacter(s, d.tgt); if (agmDeckAlly(t)) agmTrig(s, e.by, 36181, 'mill', { uid: t.uid, n: d.amt }); });
agmDef(81, { k: { mill: (s, a) => { const l = locate(s, a.uid); if (!l || !agmDeckAlly(l.c)) return; millN(s, l.pid, a.n); s._hidden = true; l.c.damage = Math.max(0, (l.c.damage || 0) - a.n); agmSync(s); } } });
// Quick Draw
onEvt('cardPlayed', (s, d) => { if (agmOn(s, 82) && d.card && isEquip(d.card) && (d.card.cost || 0) > 0) agmTrig(s, d.pid, 36182, 'ask', { n: d.card.cost || 0 }); });
agmDef(82, { k: { ask: (s, a) => mayPick(s, a.pid, tr`Quick Draw: Wer bekommt ${a.n} Nahkampfschaden?`, agmName(36182), targetCands(s, a.pid, { char: true }), '36182:go', a), go: (s, a, v) => { if (v) dealDamage(s, { src: heroOf(s, a.pid).uid, tgt: v, amt: a.n, dt: 'Melee' }); } } });
// Shadows and Fiends
KW_GAIN.push((s, c, k) => k === 'ferocity' && !!s.agm && isAllyLike(c) && !!agmOn(s, 90));
onEvt('allyEnters', (s, d) => { if (agmOn(s, 90)) s.agm.fiends = [...(s.agm.fiends || []), d.uid]; });
onEvt('startOfTurn', s => { if (s.agm && s.agm.fiends && s.agm.fiends.length) { const uids = s.agm.fiends; s.agm.fiends = []; agmTrig(s, s.activePlayer, 36190, 'go', { uids }); } });
agmDef(90, { k: { go: (s, a) => a.uids.forEach(u => { const l = locate(s, u); if (l && l.zone === 'party' && !agmDeckAlly(l.c)) bounce(s, l.c); }) } });
// Shadow Sight
KW_GAIN.push((s, c, k) => k === 'conspicuous' && !!s.agm && isChar(c) && !c.agmBoss && !!agmOn(s, 91));
// Spell Shaping: beim Spielen wählt der Mensch, als Kopie welcher einmaligen Fähigkeit mit gleichen Kosten. Die CPU spielt das Original ("can").
const agmShapeOpts = (s, pid, c) => { const seen = new Set([c.name]); return Object.values(CARDS).filter(d => isPlainAbility(d) && !d.isToken && !d.raidOnly && typeof d.id === 'number' && (d.cost || 0) === (c.cost || 0) && !!d.xCost === !!c.xCost && !seen.has(d.name) && seen.add(d.name) && targetsPossible(s, pid, FX[d.id] || {}, d)); };
PLAY_ANYWAY.push((s, pid, c) => !!s.agm && isHuman(s, pid) && isPlainAbility(c) && !!agmOn(s, 94));
{ const pi0 = EK.prepItem; EK.prepItem = s => { const it = s.chainPrep;
    if (!it || it.kind !== 'card' || it.shaped || !s.agm || !agmOn(s, 94) || !isHuman(s, it.pl) || !isPlainAbility(it.card) || it.card.noText) return pi0(s);
    it.shaped = true; const own = targetsPossible(s, it.pl, fx(it.card), it.card, it.x, it.mode), l = agmShapeOpts(s, it.pl, it.card).sort((a, b) => a.name.localeCompare(b.name));
    agmAsk(s, it.pl, 36194, 'go', {}, tr`Spell Shaping: Als welche Fähigkeit mit denselben Kosten spielst du ${it.card.name}?`, [...(own ? [{ label: it.card.name, v: '__own', card: it.card.id, ai: 1 }] : []), ...l.map(d => ({ label: d.name, v: d.id, nm: d.id, card: d.id, ai: 0 }))], { cancel: true }); }; }
agmDef(94, { k: { go: (s, a, v) => { if (v === '__cancel') { abortPrep(s, tr('vom Spieler abgebrochen')); return; } const it = s.chainPrep; if (!it) return;
    if (v !== '__own') { const c = it.card, d = CARDS[v]; for (const k of ['id', 'name', 'text', 'typeLine', 'school', 'subtypes', 'talentReq', 'instant', 'xCost', 'trap', 'combo', 'finishing']) if (c[k] !== d[k]) agmPut(c, k, d[k]); it.targets = null; it.mode = null; it.x = undefined; it.firstTarget = null; }
    q(s, { op: 'call', k: 'E:prepItem', a: {} }); } } });
// Spirit Pact
DEST_SWAP.push((s, c, dest, own, info) => s.agm && dest === 'graveyard' && info && info.destroyed && agmOn(s, 95) ? 'hand' : null);
RES_GY.push((s, c) => { if (!s.agm || !agmOn(s, 95)) return false; const l = c.owner; if (!l) return false; getPlayer(s, l).hand.push(c); return true; });
// A Striking Similarity
COST_MODS.push((s, pid, c) => { const e = s.agm && agmOn(s, 97); return e && e.by === pid && c && (c.set || 1) === (getPlayer(s, pid).hero.set || 1) ? -1 : 0; });
// A Welcome Distraction
SABOTAGE_GRANT.push((s, att) => s.agm && att.type === 'Hero' && agmOn(s, 110) ? 'AgmDist' : null);
onEvt('sabotages', (s, d) => { const t = findCharacter(s, d.tgt); if (t && t.agmObj === 110 && agmOn(s, 110)) agmTrig(s, s.activePlayer, 36210, 'dead', {}); });
agmDef(110, agmNew(110, () => tr('A Welcome Distraction ist sabotiert.')));

// ---------------------------------------------------------------- Partie
const agmDeckIds = () => Array.from({ length: AGM.N }, (_, i) => agmId(i + 1)).filter(id => !CARDS[id].agmOut);
// alt: { pid: [{ n: Name, h: Helden-ID, c: Karten-IDs }] } – weitere eigene Decks für Master of Disguise
function agmBegin(s, alt = null) {
    s.agm = { deck: shuffleDeck(agmDeckIds()), gy: [], play: [], tf: {}, agmAlt: alt || {} };
    L(s, tr('⚔ Arena Grand Melee: In jedem Zug wird vor der Aktionsphase eine Arena-Karte aufgedeckt.'), 'log-turn', s.activePlayer);
}
// Erster Zug (kein Draw-Step davor in der Schleife): nach dem Mulligan aufrufen
function agmFirst(s) { if (!s.agm || s.agm.started) return; s.agm.started = true; s.queue.push({ op: 'turn', step: 'agm' }); process(s); }
// DOM-frei (Tests, Simulation)
function newAgmState(hero1, deck1, hero2, deck2, first = 1, o = {}) {
    const s = newGameState(hero1, deck1, hero2, deck2);
    if (first === 2) { s.activePlayer = 2; s.lastTurnOf = { 1: 0, 2: 1 }; }
    dealOpeningHands(s); agmBegin(s, o.alt);
    if (o.deck) s.agm.deck = o.deck.map(agmId).reverse();                                  // feste Reihenfolge (Kartennummern, oberste zuerst)
    if (o.noFlip) s.agm.started = true; else agmFirst(s);
    return s;
}

// ---------------------------------------------------------------- KI (ai.js)
// Raid Boss und A Welcome Distraction gehören niemandem: kleiner Anreiz, sie loszuwerden, wenn Angriffe frei sind (sonst griffe die CPU nie an)
function agmEval(s) { const b = agmBoss(s); return (b ? Math.min(b.damage || 0, hpOf(s, b)) * 0.4 : 0) - (agmOn(s, 16) ? 3 : 0) - (agmOn(s, 110) ? 1.5 : 0); }
const agmSig = s => s.agm ? '|A' + s.agm.play.map(e => e.id).join('.') + ':' + s.agm.gy.length + ':' + ((agmBoss(s) || {}).damage || 0) + ':' + Object.keys(s.agm.tf || {}).join('.') : '';
// Ehrliche CPU: die Reihenfolge des Arena-Decks kennt sie nicht (aiDeterminize)
function agmShuffleHidden(s, rnd) { const a = s.agm && s.agm.deck; if (a) for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }
// Antworten der CPU auf eine Arena-Karte mit Zufall (Choose Wisely, Booster, Mischen …): Die Vorausschau würfelte beim Antworten anders als
// beim Passen, der Unterschied galt als Gewinn – die CPU drehte dafür ihren Helden um. Darum zählt die Antwort hier ohne die Arena-Karte.
const AGM_RANDOM = new Set([9, 14, 40, 56, 58, 61, 62, 74, 83, 96, 102, 113].map(agmId));
function agmCalm(s) { if (!s.agm) return s; const i = (s.chain || []).findIndex(it => it.agm && AGM_RANDOM.has(it.srcId)); if (i < 0) return s; const c = cloneState(s); c.chain[i].steps = []; return c; }
{ const v0 = respondValue, s0 = respondStayValue; respondValue = (s, pid, act, later, endWin) => v0(agmCalm(s), pid, act, later, endWin); respondStayValue = (s, pid) => s0(agmCalm(s), pid); }
