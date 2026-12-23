// ============================================================================
// RAID: Naxxramas (DOM-frei). Regelheft docs/wow_raid_naxx.txt, Kartentexte docs/wow_naxx_cards.txt (aus den Karten-Scans, erzeugt aus
// den Daten hier). Set 100 "naxxramas raid": IDs 36400 + Kartennummer (1–66), Tokens 36500 + Token-Nummer (1–17).
// Ablauf: Der Raid-Leader wählt ein Quarter; jedes Quarter ist ein eigenes "Spiel" (alle setzen zurück, 7 Karten, Mulligan, der Boss
// beginnt ohne zu ziehen). Ist der letzte Boss eines Quarters besiegt, dreht es sich um (Bonus bis zum Ende des Raids) und der
// Leader wählt das nächste oder Frostwyrm Lair – dorthin geht es ohne Zurücksetzen. Kel'Thuzad besiegt = Sieg der Raider.
// Quarters liegen in der Bonus-Zone p.strand des Bosses (engine.js: im Spiel, aber für normale Karten kein Ziel – "Raiders can't
// interact with these cards in any way"). Ein besiegter Boss ist raidGone (Regeln dafür in raid_mc.js: kein Ziel, kein Angriff …).
// Spieler merkt sich der Raid über den Platz (s.raidSeat, Boss = 0), nie über die Spieler-ID (Hotseat/Online tauschen die IDs).
// ============================================================================
const NX = { SET: 100, BASE: 36400, TOK: 36500, ARACHNID: 36401, CONSTRUCT: 36405, MILITARY: 36410, PLAGUE: 36418, LAIR: 36422 };
const nxId = n => NX.BASE + n, nxTk = n => NX.TOK + n;
const NX_B = { ANUB: 36402, FAER: 36403, MAEX: 36404, PATCH: 36406, GROB: 36407, GLUTH: 36408, THAD: 36409, RAZ: 36411, GOTH: 36412, FOUR: 36413,
    NOTH: 36419, HEIG: 36420, LOAT: 36421, SAPH: 36423, KT: 36424 };
const NX_HORSE = [36414, 36415, 36416, 36417], NX_CAT = 36466;
const NX_MARK = { CREEP: 36438, ICE: 36439, FROST: 36440 };
const NX_T = { CRYPT: 36501, WORSH: 36502, CHOW: 36503, STAL: 36504, FEUG: 36505, UNDER: 36506, UDK: 36507, URID: 36508, SDK: 36509, SRID: 36510,
    CHAMP: 36511, WARR: 36512, SPORE: 36513, WEAV: 36514, ABOM: 36515, SOLD: 36516, GUARD: 36517 };
// Bosse je Quarter in der gedruckten Reihenfolge
const NX_ORDER = { [NX.ARACHNID]: [NX_B.ANUB, NX_B.FAER, NX_B.MAEX], [NX.CONSTRUCT]: [NX_B.PATCH, NX_B.GROB, NX_B.GLUTH, NX_B.THAD],
    [NX.MILITARY]: [NX_B.RAZ, NX_B.GOTH, NX_B.FOUR], [NX.PLAGUE]: [NX_B.NOTH, NX_B.HEIG, NX_B.LOAT], [NX.LAIR]: [NX_B.SAPH, NX_B.KT] };
const NX_QUARTERS = [NX.CONSTRUCT, NX.ARACHNID, NX.PLAGUE, NX.MILITARY];                  // Regelheft: vom leichtesten zum schwersten
// Assault und Conspicuous je Seite [vorn, hinten]
const NX_ASSAULT = { 36402: [2, 0], 36403: [5, 8], 36404: [8, 12], 36406: [10, 12], 36407: [7, 10], 36408: [6, 6], 36409: [10, 15], 36411: [4, 10], 36419: [3, 0], 36420: [5, 0], 36421: [8, 8] };
const NX_CONSP = new Set([36406, 36407, 36408, 36409]);
// Token-Vorrat der Box: mehr gibt es nicht ("If … none available because they're all already in play, skip"). Vom Nutzer an der Box nachgezählt
// (22.12.2026): 25 zweiseitige Tokens, Vorder-/Rückseite 2× 1/2, 3× 3/15, 2× 3/16, 2× 6/14, 4× 7/9, 2× 8/10, 11/14, 11/16, 2× 12/17, 13/Fungal Creep,
// Icebolt/Frost Blast, vier Horsemen (beide Seiten gleich); 4 und 5 einseitig (Mini-Bosse). Zwei Seiten eines Tokens werden nie zugleich über den
// Vorrat hinaus gebraucht (andere Bosse; Unrelenting wird erst beim Tod zu Spectral), deshalb reicht die Anzahl je Seite.
const NX_POOL = { [NX_T.CRYPT]: 2, [NX_T.CHOW]: 5, [NX_T.WARR]: 2, [NX_T.CHAMP]: 2, [NX_T.GUARD]: 2,
    [NX_T.WORSH]: 2, [NX_T.UNDER]: 2, [NX_T.STAL]: 1, [NX_T.FEUG]: 1, [NX_T.SPORE]: 1, [NX_T.UDK]: 4, [NX_T.URID]: 2, [NX_T.SDK]: 4, [NX_T.SRID]: 2 };

// ---------------------------------------------------------------- Kartendaten (Texte wie gedruckt)
(function () {
    const R = { set: NX.SET, rarity: 'Uncommon', raidOnly: true, noTest: true };
    const put = (id, d) => Object.defineProperty(CARDS, id, { value: d, enumerable: false, writable: true, configurable: true });   // nicht im Deck-Builder, in Boostern, in den Kartentests
    const hide = id => { const v = CARDS[id]; delete CARDS[id]; put(id, v); };
    const quarter = (num, name, text, back, x = {}) => put(nxId(num), { id: nxId(num), name, type: 'Quarter', cost: 0, text, backText: back, num, ...R, rarity: 'Rare', nxQuarter: true, typeLine: 'Location', ...x });
    quarter(1, 'The Arachnid Quarter', "If a raiding hero or ally would deal non-combat damage, it deals that much -1 instead. <p> On your turn: [Activate] >>> Put a Web Wrap from your graveyard into your hand. <p> When a Boss is destroyed, destroy all Naxxramas tokens. <p> When Maexxna is destroyed, flip this card.",
        "When this card flips to this side, say \"Who dares violate the sanctity of my domain? Be warned, all who trespass here are doomed!\" <p> If a raiding hero or ally would deal non-combat damage, it deals that much +1 instead.");
    quarter(5, 'The Construct Quarter', "At the end of your turn, if the Boss is face up and not Immune, add a rage counter. Then, if there are three or more, flip the Boss. <p> On your turn: [Activate] >>> Put a Mortal Wound from your graveyard into your hand. <p> When a Boss is destroyed, remove all rage counters and destroy all Naxxramas tokens. <p> When Thaddius is destroyed, flip this card.",
        "When this card flips to this side, say \"Fools, you think yourselves triumphant? You have only taken one step closer to the abyss!\" <p> At the end of the raid leader's turn, add a rage counter if there are less than three. <p> Any raider: Remove three rage counters >>> Turn all raiding heroes face up.");
    quarter(10, 'The Military Quarter', "Weapons have -1 ATK. <p> Armor have -1 [DEF]. <p> On your turn: [Activate] >>> Put a Harvest Soul from your graveyard into your hand. <p> When a Boss is destroyed, destroy all Naxxramas tokens. <p> When The Four Horsemen is destroyed, flip this card.",
        "When this card flips to this side, say \"I grow tired of these games. Proceed, and I will banish your souls to oblivion!\" <p> Weapons have +1 ATK. <p> Armor have +1 [DEF].");
    quarter(18, 'The Plague Quarter', "Raiding allies have -1 / -1. <p> On your turn: [Activate] >>> Put a Decrepit Fever from your graveyard into your hand. <p> When a Boss is destroyed, destroy all Naxxramas tokens. <p> When Loatheb is destroyed, flip this card.",
        "When this card flips to this side, say \"You have no idea what horrors lie ahead. You have seen nothing! The frozen heart of Naxxramas awaits you!\" <p> Raiding allies have +1 / +1.");
    quarter(22, 'Frostwyrm Lair', "When raiders enter Frostwyrm Lair, the Boss player shuffles his graveyard into his deck, then draws cards until he has seven. <p> [Activate] >>> Draw a card. <p> When Sapphiron is dealt damage, he deals 1 frost damage to its source. <p> When Sapphiron is destroyed, flip this card.",
        "When this card flips to this side, put three random Kel'Thuzad allies into play. <p> At the start of each player's turn, put three random Kel'Thuzad allies into play. <p> Kel'Thuzad has Immune until nine Kel'Thuzad allies have entered play. <p> [Activate] >>> Draw a card.");
    const boss = (num, name, hp, race, text, back, x = {}) => {
        H(nxId(num), name, hp, null, 'Neutral', null, text);
        Object.assign(CARDS[nxId(num)], { num, ...R, rarity: 'Rare', boss: true, race, heroTypes: race.split(' '), backText: back, atkType: 'Melee', typeLine: `Boss Hero—${race}` }, x);
        hide(nxId(num));
    };
    boss(2, "Anub'Rekhan", 6, 'Crypt Lord', "Assault 2 <p> At the start of your turn, Anub'Rekhan deals 2 melee damage to a random raiding hero. <p> On your turn: (3) >>> Flip Anub'Rekhan face down.",
        "When Anub'Rekhan flips to this side, put a Crypt Guard into play. <p> Anub'Rekhan can't attack. <p> When a hero or ally deals combat damage to Anub'Rekhan, he deals 2 nature damage to that character. <p> At the start of your turn, flip Anub'Rekhan.");
    boss(3, 'Grand Widow Faerlina', 9, 'Human Widow', 'Assault 5 <p> At the start of your turn, Faerlina deals 3 fire damage to each raiding hero. <p> On your turn: (6) >>> Flip Faerlina face down.', 'Assault 8 <p> (2) >>> Ready Faerlina.', { typeLine: 'Boss Hero—Human Widow, Naxxramas Worshipper: 2', nxTokens: [NX_T.WORSH, NX_T.WORSH] });
    boss(4, 'Maexxna', 18, 'Giant Spider', "Assault 8 <p> At the start of your turn, heroes and allies in target raider's party lose and can't have powers this turn. <p> On your turn: (9) >>> Flip Maexxna face down.", "Assault 12 <p> At the start of your turn, if you didn't take the last turn, take an extra turn after this one.");
    boss(6, 'Patchwerk', 6, 'Abomination', 'Conspicuous, Assault 10', 'Conspicuous, Assault 12 <p> At the start of your turn, you may destroy target ally.');
    boss(7, 'Grobbulus', 15, 'Flesh Giant', 'Conspicuous, Assault 7 <p> At the start of your turn, put a poison counter on a random raiding hero. Then, Grobbulus deals 3 nature damage to each hero for each poison counter on it. <p> When Grobbulus is destroyed, remove all poison counters from play.',
        'Conspicuous, Assault 10 <p> At the end of your turn, Grobbulus deals 10 nature damage to each hero for each poison counter on it. <p> When Grobbulus is destroyed, remove all poison counters from play.');
    boss(8, 'Gluth', 18, 'Plague-dog', "Conspicuous, Assault 6 <p> At the start of each raider's turn, put a Zombie Chow into play. <p> On your turn: Destroy a Zombie Chow >>> Gluth heals 3 damage from himself.",
        'Conspicuous, Assault 6 <p> When Gluth flips to this side, put damage on each raiding hero until it has damage equal to its [Health] -6. <p> When Gluth is destroyed, remove 15 damage from each raiding hero.');
    boss(9, 'Thaddius', 50, 'Flesh Titan', "While Stalagg or Feugen is in play, Thaddius has Immune and loses and can't have other powers. <p> Conspicuous, Assault 10 <p> At the start of each raider's turn, Thaddius deals 10 nature damage to his hero if that raider controls an odd number of characters. Otherwise, his hero deals 10 nature damage to Thaddius.",
        'Conspicuous, Assault 15 <p> At the start of your turn, Thaddius deals 10 nature damage to each opposing hero and ally.', { typeLine: 'Boss Hero—Flesh Titan, Stalagg and Feugen: 1', nxTokens: [NX_T.STAL, NX_T.FEUG] });
    boss(11, 'Instructor Razuvious', 6, 'Human Death Knight', 'Assault 4 <p> When a Death Knight Understudy leaves your control, flip Razuvious face down.', 'Assault 10 <p> Razuvious must attack if able and can attack only a Death Knight Understudy if able.', { typeLine: 'Boss Hero—Human Death Knight, Death Knight Understudy: 2', nxTokens: [NX_T.UNDER, NX_T.UNDER] });
    boss(12, 'Gothik the Harvester', 6, 'Human Necromancer', 'Immune <p> When Gothik enters play, see Gothik rules. <p> Once per game: At the start of your turn, put two Unrelenting Riders into play. <p> When the last Spectral ally leaves your control, flip Gothik.',
        'On your turn: [Activate] >>> Gothik deals 4 shadow damage to target ally. <p> When Gothik is destroyed, he deals 4 shadow damage to each raiding hero.', { typeLine: 'Boss Hero—Human Necromancer, Unrelenting Death Knight: 4', nxTokens: [NX_T.UDK, NX_T.UDK, NX_T.UDK, NX_T.UDK] });
    boss(13, 'The Four Horsemen', 0, 'Horsemen', "Immune <p> At the start of your turn, the raid leader flips a Horseman face down. <p> Each Horseman can't leave play unless all four have fatal damage. <p> When a Horseman is dealt fatal damage, flip this card face down.",
        "Immune <p> At the start of your turn, the raid leader flips a Horseman face down. <p> Each Horseman can't leave play unless all four have fatal damage. <p> Each Horseman has 0 ATK and can't gain ATK while it has fatal damage. <p> When all four Horsemen leave play, destroy this card.", { typeLine: 'Boss Hero—Horsemen, Horseman: 4', nxTokens: NX_HORSE });
    boss(19, 'Noth the Plaguebringer', 4, 'Human Necromancer', 'Assault 3 <p> At the end of your turn, put a Plagued Warrior into play and flip Noth.', "Elusive <p> Noth can't attack. <p> At the end of your turn, put a Plagued Champion into play and flip Noth.");
    boss(20, 'Heigan the Unclean', 8, 'Human Necromancer', 'Assault 5 <p> At the start of your turn, roll a die. If you roll odds, Heigan deals that much nature damage to each exhausted raiding hero and ally. <p> At the end of your turn, flip Heigan.',
        "Heigan can't attack. <p> When a hero or ally deals combat damage to Heigan, he deals 3 nature damage to that character. <p> At the start of your turn, roll a die. If you roll evens, Heigan deals that much nature damage to each ready raiding hero and ally. <p> At the end of your turn, flip Heigan.");
    boss(21, 'Loatheb', 30, 'Bog Beast', 'Assault 8 <p> At the end of your turn, Loatheb deals 3 shadow damage to each raiding hero. Flip Loatheb.', 'Assault 8 <p> At the end of your turn, Loatheb deals 3 shadow damage to each raiding ally. Destroy Fungal Creep, put Spore into play, and flip Loatheb.', { typeLine: 'Boss Hero—Bog Beast, Spore: 1', nxTokens: [NX_T.SPORE] });
    boss(23, 'Sapphiron', 20, 'Frost Wyrm', 'When Sapphiron exhausts, he deals 5 melee damage to target raiding hero. <p> At the end of your turn, Sapphiron deals 5 shadow damage to a random raiding hero and heals 1 damage from himself for each damage dealt this way. Flip Sapphiron.',
        "[Melee] cards can't attack or exhaust. <p> At the start of your turn, Sapphiron deals 5 frost damage to a random raiding hero, and then attach Icebolt to it. <p> Any raider: Discard a card >>> Put a shelter counter on your hero or each ally you control.", { nxAtk: 5 });
    boss(24, "Kel'Thuzad", 33, 'Lich', "When Kel'Thuzad loses Immune, gain control of up to one target raiding ally. Then, search a raiding deck, graveyard, hand, and removed from game zone for up to one ally each and put them into play. <p> At the end of your turn, flip Kel'Thuzad.",
        "At the end of each raider's turn, Kel'Thuzad deals 30 frost damage to his hero. <p> Any raider: Exhaust a [Melee] card you control >>> This turn, prevent all damage that would be dealt to your hero this way.", { nxAtk: 3, atkType: 'Frost' });
    // Allies: Horsemen (Tokens mit zwei Seiten), Mr. Bigglesworth (kein Token), Naxxramas-Tokens (Bildnummer 100 + Token-Nummer)
    const al = (id, num, name, atk, hp, atkType, race, klass, text, x = {}) => put(id, { id, name, type: 'Ally', cost: 0, atk, hp, atkType, faction: 'Neutral', race, allyClass: klass || null, allyTypes: [race, ...(x.types || [])], text, num, ...R, isToken: true, nxTok: true, ...x });
    const ho = (num, name, atk, atkType, race, text, back, x = {}) => al(nxId(num), num, name, atk, 10, atkType, race, 'Death Knight', text, { backText: back, rarity: 'Rare', types: ['Horseman'], horseman: true, typeLine: `Ally Token—${race} Death Knight Horseman`, ...x });
    ho(14, "Thane Korth'azz", 5, 'Melee', 'Dwarf', 'At the end of your turn, the raid leader chooses a raiding ally. This ally deals 5 fire damage to it.', 'At the end of your turn, this ally deals 5 fire damage to each raiding ally.');
    ho(15, 'Lady Blaumeux', 3, 'Shadow', 'Human', 'Long-Range <p> At the end of your turn, the raid leader chooses a raiding ability or equipment. Remove it from the game.', 'Long-Range <p> At the end of your turn, remove all raiding abilities and equipment from the game.', { longRange: true });
    ho(16, 'Baron Rivendare', 5, 'Melee', 'Human', 'At the end of your turn, the raid leader chooses a raider. That raider discards a random card.', 'At the end of your turn, each raider discards a random card.');
    ho(17, 'Sir Zeliek', 3, 'Holy', 'Human', 'Long-Range <p> At the end of your turn, the raid leader chooses a raiding hero. This ally deals 5 unpreventable holy damage to it.', 'Long-Range <p> At the end of your turn, this ally deals 5 unpreventable holy damage to each raiding hero.', { longRange: true });
    al(NX_CAT, 66, 'Mr. Bigglesworth', 0, 1, 'Melee', 'Cat', null, "This ally can't attack. <p> When this ally is destroyed, say \"No!!! A curse upon you, interlopers! The armies of the Lich King will hunt you down. You will not escape your fate . . .\"", { isToken: false, nxTok: false, rarity: 'Epic', cantAttack: true, typeLine: 'Ally—Cat' });
    const tk = (n, name, atk, hp, atkType, race, text, x = {}) => al(nxTk(n), 100 + n, name, atk, hp, atkType, race, x.klass || null, text, { rarity: 'Common', typeLine: `Ally Token—${race}${x.klass ? ' ' + x.klass : ''}`, ...x });
    tk(1, 'Crypt Guard', 4, 4, 'Melee', 'Crypt Fiend', 'When this ally enters play, you may search your deck for a Web Wrap and put it into play attached to target raiding hero or ally.');
    tk(2, 'Naxxramas Worshipper', 1, 5, 'Fire', 'Human', 'Any raider: Exhaust a Priest you control >>> Gain control of this ally. <p> Any raider who controls this ally: Destroy this ally >>> Flip Faerlina face up.', { types: ['Worshipper'], typeLine: 'Ally Token—Human Worshipper' });
    tk(3, 'Zombie Chow', 3, 3, 'Melee', 'Zombie', 'Any raider: Exhaust a Death Knight, Hunter, Paladin, Shaman, or Warrior you control >>> Exhaust this ally.');
    tk(4, 'Stalagg', 0, 10, 'Melee', 'Wight', "Conspicuous, Assault 5 <p> When this ally enters play, raiding heroes and allies have -5 ATK this turn. <p> At the start of the Boss player's turn, if Feugen is not in play, he puts him into play.", { conspicuous: true, assault: 5 });
    tk(5, 'Feugen', 0, 10, 'Melee', 'Wight', "Conspicuous, Assault 5 <p> When this ally enters play, he deals 2 shadow damage to each raiding hero and ally. <p> At the start of the Boss player's turn, if Stalagg is not in play, he puts him into play.", { conspicuous: true, assault: 5 });
    tk(6, 'Death Knight Understudy', 1, 15, 'Melee', 'Human', 'Any raider: Exhaust a non-token ally you control >>> Gain control of this ally.', { klass: 'Death Knight' });
    tk(7, 'Unrelenting Death Knight', 2, 1, 'Melee', 'Human', 'When this ally leaves play, the Boss player puts a Spectral Death Knight into play.', { klass: 'Death Knight' });
    tk(8, 'Unrelenting Rider', 2, 2, 'Melee', 'Human', 'Ferocity <p> When this ally leaves play, the Boss player puts a Spectral Rider into play.', { klass: 'Death Knight', ferocity: true });
    tk(9, 'Spectral Death Knight', 2, 1, 'Melee', 'Spectral', "When this ally deals combat damage to a hero or ally, he also deals 1 melee damage to each other hero and ally in that character's party.", { klass: 'Death Knight' });
    tk(10, 'Spectral Rider', 2, 2, 'Melee', 'Spectral', 'Ferocity <p> When this ally is dealt damage, he deals 1 shadow damage to its source.', { klass: 'Death Knight', ferocity: true });
    tk(11, 'Plagued Champion', 1, 1, 'Shadow', 'Skeleton', 'Protector', { protector: true });
    tk(12, 'Plagued Warrior', 1, 1, 'Melee', 'Skeleton', 'When this ally deals combat damage to a hero, he also deals that much melee damage to each other raiding hero.');
    tk(13, 'Spore', 0, 4, 'Melee', 'Spore', "This ally can't attack. <p> Raiding heroes and allies can't be healed. <p> When this ally is dealt fatal damage by a hero or ally, attach Fungal Creep to that character's controller's hero.", { cantAttack: true });
    const KT = { nxKt: true };
    tk(14, 'Soul Weaver', 2, 2, 'Shadow', 'Banshee', "Melee Resistance <p> When this ally enters play, put target non-hero raiding card into its owner's hand.", { ...KT, typeLine: "Ally Token—Banshee, Kel'Thuzad" });
    tk(15, 'Unstoppable Abomination', 4, 4, 'Melee', 'Abomination', "This ally can't be protected against. <p> Damage that this ally would deal is unpreventable.", { ...KT, typeLine: "Ally Token—Abomination, Kel'Thuzad" });
    tk(16, 'Soldier of the Frozen Wastes', 3, 1, 'Melee', 'Skeleton', 'When this ally enters play, draw a card.', { ...KT, typeLine: "Ally Token—Skeleton, Kel'Thuzad" });
    tk(17, 'Guardian of Icecrown', 0, 0, 'Melee', 'Crypt Lord', 'Protector <p> This ally has +1 / +1 for each face-up Event in play.', { protector: true });
    // Main Deck (52 Karten: 13 Fähigkeiten je 4×)
    const ab = (num, name, cost, text, x = {}) => { Ab(nxId(num), name, cost, null, null, text, { num, ...R, typeLine: `${x.instant ? 'Instant ' : ''}Ability—Naxxramas`, ...x }); hide(nxId(num)); };
    const ATT = { ongoing: true, attach: true };
    ab(25, 'Condemnation', 5, "Target up to one hero or ally each raider controls. The Boss deals X unpreventable holy damage to each target, where X is the highest cost among cards in that target's party.");
    ab(26, 'Decrepit Fever', 2, "Attach to target raiding hero. <p> Ongoing: If a hero or ally in attached hero's party would deal damage, it deals that much -3 instead. <p> When a hero or ally in attached hero's party deals damage, destroy this ability.", ATT);
    ab(27, 'Detonate Mana', 5, "Target raider discards three random cards. The Boss deals 2 shadow damage to that raider's hero for each card discarded this way.");
    ab(28, 'Disrupting Shout', 2, 'Interrupt target card. If you do, remove it from the game.', { instant: true });
    ab(29, 'Frostbolt Volley', 3, "The Boss deals 3 frost damage to each raiding hero and ally. A character dealt damage this way can't attack this turn.", { instant: true });
    ab(30, 'Harvest Soul', 4, 'Attach to target raiding ally. <p> Ongoing: You control attached ally. <p> Put 1 damage on attached ally >>> The Boss heals 1 damage from itself.', ATT);
    ab(31, 'Jagged Knife', 3, "Target two raiding abilities, two raiding allies, or two raiding equipment. Exhaust the first. If you do, it can't ready during its controller's next ready step, and destroy the second.", { instant: true });
    ab(32, 'Locust Swarm', 3, 'Each raider turns a resource he controls face down. Draw a card for each resource turned this way.');
    ab(33, 'Meteor', 5, 'The Boss deals 15 fire damage, divided as the raid leader chooses, to any number of raiding heroes. When a hero is dealt damage this way, its controller destroys an ability, ally, or equipment he controls.');
    ab(34, 'Mortal Wound', 2, 'Attach to target raiding hero, and the Boss deals 3 melee damage to it. <p> Ongoing: At the end of your turn, add a fester counter. <p> If attached hero would be healed, it is healed that much -1 for each fester counter instead. <p> When all damage is healed from attached hero, destroy this ability.', ATT);
    ab(35, 'Shadow Fissure', 6, 'Target up to one raiding ability, up to one raiding ally, and up to one raiding equipment. Remove them from the game.');
    ab(36, 'Unyielding Pain', 1, 'Ongoing: [Activate] >>> This turn, target hero or ally you control has Assault 2, and combat damage that it would deal is unpreventable.', { ongoing: true });
    ab(37, 'Web Wrap', 2, "Attach to target raiding hero or ally. <p> Ongoing: At the start of your turn, the Boss deals 3 nature damage to attached character. <p> Attached character can't attack or exhaust, and loses and can't have powers. <p> This ability can be attacked or targeted like an ally.", { ...ATT, hp: 3, nxWrap: true });
    // Marks: eigener Kartentyp, keine Fähigkeiten, Raider können nicht mit ihnen interagieren
    const mark = (num, name, of, text) => put(nxId(num), { id: nxId(num), name, type: 'Mark', cost: 0, text, num, ...R, isToken: true, nxTok: true, nxMark: true, typeLine: `${of}'s Mark Token` });
    mark(38, 'Fungal Creep', 'Loatheb', "Ongoing: If a hero or ally in attached hero's party would deal or heal damage, it deals or heals that much +2 instead. <p> When Loatheb is destroyed, destroy Fungal Creep.");
    mark(39, 'Icebolt', 'Sapphiron', "Ongoing: When Icebolt attaches to a hero, put a shelter counter on that hero and each ally in its party. <p> Attached hero can't attack, exhaust, or be dealt damage. <p> At the end of your turn, destroy Icebolt, and then Sapphiron deals 150,000 unpreventable frost damage to each raiding hero and ally without a shelter counter. Remove all shelter counters from play and flip Sapphiron.");
    mark(40, 'Frost Blast', "Kel'Thuzad", "Ongoing: Attached hero can't attack, exhaust, or be dealt damage. <p> At the start of your turn, destroy Frost Blast, and then Kel'Thuzad deals 10 frost damage to attached hero.");
    // Events (20 Naxxramas, 5 Kel'Thuzad – diese kommen offen in die Ressourcenreihe)
    const ev = (num, name, text) => put(nxId(num), { id: nxId(num), name, type: 'Event', cost: 0, text, num, ...R, raidEvent: true, ktEvent: num > 60, typeLine: num > 60 ? `Kel'Thuzad Event ${num - 60}` : `Naxxramas Event ${num - 40}` });
    ev(41, 'Assembled Masses', "Target hero or ally you control has Assault 3 this turn. <p> If you're in the Construct Quarter, it has an additional Assault 3 and can't be protected against this turn.");
    ev(42, "Broodmother's Rage", "Target a raider. Heroes and allies he controls lose and can't have powers this turn. <p> If you're in the Arachnid Quarter, all raiding heroes and allies lose and can't have powers this turn.");
    ev(43, "The Cat's Meow", 'If Mr. Bigglesworth is in play, he heals 5 damage from each raiding hero, and each raider draws a card. <p> Otherwise, the Boss deals 5 meowlee damage to each raiding hero, and each raider discards a card.');
    ev(44, 'The Chill of Undeath', "Turn all raiding heroes face down. <p> If you're in Frostwyrm Lair, the Boss deals 5 frost damage to each raiding hero.");
    ev(45, 'Debacle', 'The raid leader turns three raiding resources face down.');
    ev(46, 'Debilitating Nausea', "Target raider can't play cards this turn. <p> If you're in the Plague Quarter, he also can't play cards on his next turn.");
    ev(47, 'Fortuitous Gift', 'The raid leader chooses one: He draws three cards; or each raider draws a card.');
    ev(48, 'Frigid Hopelessness', "The raid leader chooses one: The Boss deals 9 frost damage to the raid leader's hero; or it deals 3 frost damage to each raiding hero.");
    ev(49, 'A Grave Bargain', 'You pay (1) less to play cards this turn.');
    ev(50, 'Hastened Preparation', 'The raid leader chooses one: He readies all of his resources; or each raider readies two of his resources.');
    ev(51, 'Ice-Cold Refreshment', 'Draw three cards.');
    ev(52, 'Inevitable Failure', "Look at target raider's hand and choose a card. He discards that card.");
    ev(53, 'Premature Departure', 'The raid leader destroys a raiding ability, ally, and equipment.');
    ev(54, 'Punish the Greedy', 'The raider with the most cards in hand discards one. The raider with the most face-up resources turns one face down. The Boss deals 5 frost damage to the raiding hero with the least damage. <p> The Boss player decides any ties.');
    ev(55, 'Ruthless Precision', "Destroy target raiding equipment. <p> If you're in the Military Quarter, the Boss deals melee damage to that equipment's controller's hero equal to its cost.");
    ev(56, 'Shadow of Obliteration', 'Remove all cards in raiding graveyards from the game.');
    ev(57, 'Shadowy Intrusion', 'The raid leader chooses one: He discards three cards; or each raider discards a card.');
    ev(58, 'Tempt Your Fate', "Each player rolls a die. Each raider who rolls higher than the Boss player takes an extra turn after that raider's next turn. Each raider who rolls lower than the Boss player skips his next turn.");
    ev(59, 'Timely Respite', 'The raid leader chooses one: His hero heals 6 damage from itself; or each raiding hero heals 2 damage from itself.');
    ev(60, 'Unholy Mending', 'When you play an ability this turn, the Boss heals 2 damage from target hero or ally you control.');
    ev(61, "Kel'Thuzad's Blast", "Ongoing: At the end of your turn, Kel'Thuzad deals 5 frost damage to a random raiding hero, and then attach Frost Blast to it.");
    ev(62, "Kel'Thuzad's Detonation", 'Ongoing: At the end of your turn, each raider destroys three resources he controls.');
    ev(63, "Kel'Thuzad's Fissure", 'Ongoing: At the end of your turn, target up to one raiding ability, up to one raiding ally, and up to one raiding equipment. Remove them from the game.');
    ev(64, "Kel'Thuzad's Guardians", 'Ongoing: At the end of your turn, put a Guardian of Icecrown into play.');
    ev(65, "Kel'Thuzad's Volley", "Ongoing: At the end of your turn, Kel'Thuzad deals 3 frost damage to each raiding hero and ally.");
})();
const NX_MAIN_DECK = []; for (let n = 25; n <= 37; n++) for (let i = 0; i < 4; i++) NX_MAIN_DECK.push(nxId(n));
const NX_EVENT_DECK = []; for (let n = 41; n <= 60; n++) NX_EVENT_DECK.push(nxId(n));
const NX_KT_EVENTS = [61, 62, 63, 64, 65].map(nxId);

// ---------------------------------------------------------------- Zugriff
const isNx = s => !!(s && s.raid && s.raid.id === 'naxx');
const nxHero = s => bossP(s).hero;
const nxLive = (s, id) => isNx(s) && !nxHero(s).raidGone && nxHero(s).id === id;
const nxSeat = (s, pid) => s.raidSeat[pid] || 0;
const nxPidOf = (s, seat) => +(Object.keys(s.raidSeat).find(k => s.raidSeat[k] === seat) || 0);
const nxLeadPid = s => nxPidOf(s, s.raid.leadSeat || 1);                                  // Raid-Leader: bleibt es bis zum Ende, auch wenn sein Held gefallen ist
const nxLeadP = s => getPlayer(s, nxLeadPid(s));
const nxIn = (s, q0) => isNx(s) && s.raid.quarter === q0;                                 // "If you're in the … Quarter"
const nxQCard = (s, id) => (bossP(s).strand || []).find(c => c.id === id) || null;
const nxQOn = (s, id, back) => { if (!isNx(s)) return false; const c = nxQCard(s, id); return !!c && !!c.flipped === back; };
const nxFoe = (s, c) => { const p = c && ctrlOf(s, c); return !!p && isFoePid(s, s.raid.boss, p); };   // "raiding"
const nxRaiders = s => foePids(s, s.raid.boss);
const nxTokAll = (s, id) => allPl(s).flatMap(p => p.allies.filter(a => a.id === id));
const nxMarkOn = (s, id) => (bossP(s).ongoing || []).find(o => o.id === id) || null;
const nxWithMark = (s, c, ...ids) => isNx(s) && !!c && c.type === 'Hero' && (bossP(s).ongoing || []).some(o => ids.includes(o.id) && o.attachedTo === c.uid);
const nxThadLock = s => nxLive(s, NX_B.THAD) && !nxHero(s).flipped && (nxTokAll(s, NX_T.STAL).length > 0 || nxTokAll(s, NX_T.FEUG).length > 0);
const nxHorses = s => allPl(s).flatMap(p => p.allies.filter(a => a.horseman));
const nxFatal = (s, c) => (c.damage || 0) >= hpOf(s, c);
const nxAllFatal = s => { const l = nxHorses(s); return l.length > 0 && l.every(c => nxFatal(s, c)); };
const nxImmuneNow = s => nxThadLock(s) || (nxLive(s, NX_B.GOTH) && !nxHero(s).flipped) || nxLive(s, NX_B.FOUR) || (nxLive(s, NX_B.KT) && nxQOn(s, NX.LAIR, true) && (s.raid.ktIn || 0) < 9);
const nxImmune = (s, c) => isNx(s) && !!c && c.type === 'Hero' && c === nxHero(s) && nxImmuneNow(s);
const nxClass = (c, ...ks) => ks.some(k => c.type === 'Hero' ? hasHeroClass(c, k) : isClassAlly(c, k));
const nxMelee = c => !!c && c.type !== 'Hero' && c.atkType === 'Melee' || !!c && c.type === 'Weapon' && (c.dmgType || (c.slot === 'Ranged' ? 'Ranged' : 'Melee')) === 'Melee';   // [Melee]-Karten: Allies und Waffen mit dem Nahkampf-Symbol
const nxDraw = (s, pid, n) => { const p = getPlayer(s, pid); if (p && !p.out) drawCards(s, p, n); };
const nxDiscard = (s, pid, n, src) => q(s, { op: 'call', k: 'E:discard', a: { pid, n, src } });
const nxRandHero = s => { const l = oppHeroes(s, s.raid.boss); s._hidden = true; return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
const nxAbils = s => oppAbilities(s, s.raid.boss);

RAIDS.naxx = {
    id: 'naxx', name: 'Naxxramas', bossName: "Kel'Thuzad", order: 3, stages: 1, stageDraw: false, eventPhase: true, ownStart: true, stdHand: true, noRefill: true, bossMulligan: true,
    bg: 'Naxxramas Raid Deck.webp', minRaiders: 1, maxRaiders: 5, recRaiders: 3,
    intro: "Vier Quarters mit dreizehn Bossen in frei wählbarer Reihenfolge: Jedes besiegte Quarter stärkt den Raid, dann geht es mit frischen Decks weiter – oder direkt in Frostwyrm Lair zu Sapphiron und Kel'Thuzad. Heroic: höchstens drei Raider, alle vier Quarters sind Pflicht, Gefallene stehen nicht wieder auf.",
    modes: { normal: { label: 'Normal', hint: 'Quarters frei wählbar' }, heroic: { label: 'Heroic', hint: 'Alle Quarters, keine Wiederbelebung' } },
    checkMode: (mode, n) => mode === 'heroic' && n > 3 ? tr('Heroic Mode: höchstens drei Raider.') : null,
    bossHero: () => NX_B.KT,
    get mainDeck() { return NX_MAIN_DECK; }, get eventDeck() { return NX_EVENT_DECK; },
    setup(s) {
        const p = bossP(s);
        s.raid.mode = this.modes[s.raid.mode] ? s.raid.mode : 'normal';
        s.raid.nxStart = {};                                                                // Start-Decks je Platz ("return their decks to their starting configurations")
        for (const i of s.pids) if (i !== s.raid.boss) { const r = getPlayer(s, i); s.raid.nxStart[nxSeat(s, i)] = { hero: r.hero.id, cards: r.deck.slice() }; }
        Object.assign(s.raid, { quarter: 0, bossIdx: 0, cleared: [], beaten: 0, ktIn: 0, leadSeat: 1, gothik: null });
        p.strand = []; p.hero.raidGone = true; p.hero.boss = true;                         // bis zur Wahl des Quarters ist kein Boss im Spiel
        for (const i of s.pids) getPlayer(s, i).mulliganed = true;                          // Starthand und Mulligan folgen erst nach der Wahl (nxReset)
    },
    begin(s) {
        const human = s.pids.filter(i => i !== s.raid.boss && isHuman(s, i)).map(i => nxSeat(s, i)).sort((a, b) => a - b)[0];
        s.raid.leadSeat = human || 1;                                                       // "The raiders choose one raider to be the raid leader": der erste Mensch, sonst Platz 1
        s.activePlayer = s.raid.boss; s.phase = 'start';
        nxAskQuarter(s); flushBatch(s);
    },
    status(s) {
        const c = CARDS[s.raid.quarter], h = nxHero(s), l = NX_ORDER[s.raid.quarter] || [];
        return `${c ? c.name : 'Naxxramas'}` + (h.raidGone ? '' : ` · ${h.name} (${s.raid.bossIdx + 1}/${l.length})`) + ` · ${tr`${s.raid.cleared.length}/4 Quarters`} · ${tr`${s.raid.events.length} Events`}`;
    },
    // Restleben für die KI: alle Bosse, die noch kommen (auch der nicht gewählten Quarters) – sinkt mit jedem Fortschritt
    hpReserve(s) {
        const cur = s.raid.quarter, sum = l => l.reduce((n, id) => n + (id === NX_B.FOUR ? 40 : CARDS[id].hp || 0), 0);
        let n = 0;
        if (cur) n += sum(NX_ORDER[cur].slice(s.raid.bossIdx + (nxHero(s).raidGone ? 0 : 1)));
        if (cur !== NX.LAIR) { n += sum(NX_ORDER[NX.LAIR]); for (const x of NX_QUARTERS) if (x !== cur && !s.raid.cleared.includes(x)) n += sum(NX_ORDER[x]); }
        if (nxLive(s, NX_B.FOUR)) n += nxHorses(s).reduce((a, c) => a + Math.max(0, hpOf(s, c) - (c.damage || 0)), 0);
        return n;
    },
    // "Each Boss can't be destroyed unless it has fatal damage or 0 health … can't lose the game … unless Kel'Thuzad is destroyed."
    onBossFatal(s, p, fatal) {
        if (p.hero.raidGone) return true;
        if (!fatal) { L(s, tr`${p.hero.name} kann nur durch tödlichen Schaden zerstört werden.`, '', p.id); return true; }
        if (p.hero.id === NX_B.KT) return false;
        nxBossDown(s); return true;
    },
};

// ---------------------------------------------------------------- Quarter wählen, Raid zurücksetzen, Bosse
function nxAsk(s, prompt, src, opts, k, a = {}, x = {}) { ask(s, { pid: nxLeadPid(s), prompt, src, opts, k, a, auto: false, ...x }); }
function nxAskQuarter(s) {
    const left = NX_QUARTERS.filter(i => !s.raid.cleared.includes(i)), n = s.raid.cleared.length;
    const lair = n > 0 && (s.raid.mode !== 'heroic' || !left.length);                    // Heroic Mode: erst alle vier Quarters
    // CPU-Leader: die leichteren zuerst, nach zwei Quarters in Frostwyrm Lair (jeder Bonus hilft, jedes weitere Quarter kostet)
    nxAsk(s, tr('Raid-Leader: Welches Quarter betretet ihr als Nächstes?'), 'Naxxramas', [...left.map((id, i) => ({ label: CARDS[id].name, v: id, card: id, ai: 10 - i })),
        ...(lair ? [{ label: tr("Frostwyrm Lair (Sapphiron, Kel'Thuzad)"), v: NX.LAIR, card: NX.LAIR, ai: n >= 2 ? 20 : 0 }] : [])], 'E:nxChosen');
}
EK.nxChosen = (s, a, v) => { if (v === NX.LAIR) nxEnterLair(s); else nxReset(s, v); };
function nxPutQuarter(s, id) {
    const p = bossP(s), c = makeCardInst(id, false, p.id);
    c.hasDamageMask = false; c.isFoil = false; c.flipped = false; c.joinedTurn = s.turn;
    p.strand = (p.strand || []).concat(c); s.raid.quarter = id; s.raid.bossIdx = 0;
    L(s, tr`🏰 Der Raid betritt ${c.name}.`, 'log-turn', p.id);
}
// "Resetting the Raid": Gefallene stehen auf (nicht im Heroic Mode), alle Decks zurück und gemischt, Helden offen, 7 Karten, Mulligan, der Boss beginnt
function nxReset(s, id) {
    const B = s.raid.boss, old = bossP(s);
    Object.assign(s, { queue: [], _batch: [], chain: [], chainPrep: null, win: null, battle: null, waitTrig: [], pe: [], delayed: [], extraTurn: null, skip: {}, placedResource: false, resPlaced: 0, resolvingPl: null, resolvingCard: null });
    if (s.turn > 1 || s.raid.cleared.length) s.turn++;
    for (const i of s.pids) {
        const o = getPlayer(s, i); if (o.out && s.raid.mode === 'heroic') continue;
        const d = i === B ? { hero: NX_B.KT, cards: NX_MAIN_DECK.slice() } : s.raid.nxStart[nxSeat(s, i)], p = createPlayerState(i, d.hero, d.cards.slice());
        p.stats = o.stats; p.aiPlan = o.aiPlan;
        if (i === B) p.strand = (old.strand || []).filter(c => s.raid.cleared.includes(c.id));   // "The only cards that remain in play are face-down Quarters that have been cleared."
        s['p' + i] = p;
    }
    Object.assign(s.raid, { events: shuffleDeck(NX_EVENT_DECK.slice()), eventGy: [], gothik: null, riders: false, prevSeat: null, curSeat: null, xturn: {}, nausea: {}, ktIn: 0, noDraw: s.turn });
    s.activePlayer = B; s.phase = 'start'; s.lastTurnOf = {}; s.firstTurnOf = {};
    s.pids.forEach(i => { s.lastTurnOf[i] = i === B ? s.turn : 0; });
    nxPutQuarter(s, id);
    nxNewBoss(s, NX_ORDER[id][0]);
    putIntoPlay(s, makeCardInst(NX_CAT, false, B), B);
    for (const i of livePids(s)) { MS_NODRAW = true; drawCards(s, getPlayer(s, i), startHandSize(getPlayer(s, i))); MS_NODRAW = false; }
    q(s, { op: 'call', k: 'E:nxMull', a: { order: turnOrder(s) } });
}
EK.nxMull = (s, a) => {
    if (!a.order.length) { for (const i of s.pids) getPlayer(s, i).mulliganed = true; s.queue.push({ op: 'turn', step: 'ready' }); return; }
    const pid = a.order[0];
    ask(s, { pid, prompt: tr('Starthand behalten oder einmal neu ziehen (Mulligan)?'), src: tr('Starthand'), auto: false, k: 'E:nxMullDo', a,
        opts: [{ label: tr('Behalten'), v: 0, ai: 1 }, { label: 'Mulligan', v: 1, ai: aiWantsMulligan(s, pid) ? 2 : 0 }] });
};
EK.nxMullDo = (s, a, v) => { if (v) { getPlayer(s, a.order[0]).mulliganed = false; doMulligan(s, a.order[0]); } q(s, { op: 'call', k: 'E:nxMull', a: { order: a.order.slice(1) } }); };
SKIP_DRAW_STEP.push((s, pid) => isNx(s) && isBoss(s, pid) && s.raid.noDraw === s.turn);    // "The Boss player skips drawing a card during the first draw step."
// "Entering Frostwyrm Lair does not reset the raid."
function nxEnterLair(s) {
    const p = bossP(s);
    nxPutQuarter(s, NX.LAIR);
    p.deck = shuffleDeck([...p.deck, ...p.graveyard.map(c => deckId(c))]); p.graveyard = [];
    L(s, tr('Der Boss mischt seinen Friedhof ins Deck und zieht auf sieben Karten.'), '', p.id);
    if (p.hand.length < 7) drawCards(s, p, 7 - p.hand.length);
    nxNewBoss(s, NX_B.SAPH);
}
function nxNewBoss(s, id) {
    const p = bossP(s), d = CARDS[id];
    p.hero = { ...d, uid: newUid('hero_'), isFoil: false, damage: 0, exhausted: false, weapons: [], armors: [], tm: [], counters: {}, owner: p.id, flipped: false, b: { atk: 0, hp: d.hp || 0, def: 0, strike: 0 } };
    L(s, tr`💀 ${d.name} betritt den Kampf!`, 'log-turn', p.id);
    fxEvent(s, { t: 'raidStage', stage: s.raid.beaten + 1, uid: p.hero.uid, name: d.name });
    if (id === NX_B.GOTH) nxGothikSides(s);
    // "As part of Kel'Thuzad entering play": übrige Events (Deck und Friedhof) aus dem Spiel, die fünf Kel'Thuzad-Events werden das Event-Deck
    if (id === NX_B.KT) { p.removed.push(...s.raid.events.map(x => makeCardInst(x, false, p.id)), ...s.raid.eventGy); s.raid.events = shuffleDeck(NX_KT_EVENTS.slice()); s.raid.eventGy = []; }
    for (const t of d.nxTokens || []) nxToken(s, t);
}
// Token ins Spiel, solange im Vorrat einer übrig ist
function nxToken(s, id) {
    if (NX_POOL[id] && nxTokAll(s, id).length >= NX_POOL[id]) { L(s, tr`${CARDS[id].name}: Alle Tokens sind schon im Spiel.`, '', s.raid.boss); return null; }
    return makeToken(s, id, s.raid.boss);
}
// Boss zerstört: Er bleibt als "raidGone" stehen, bis der nächste kommt. Reihenfolge nach dem Regelheft: seine eigene Wirkung,
// alle Naxxramas-Tokens zerstören, dann der nächste Boss bzw. das Quarter umdrehen
function nxBossDown(s) {
    const p = bossP(s), h = p.hero; if (h.raidGone) return;
    L(s, tr`☠ ${h.name} ist besiegt!`, 'log-turn', p.id);
    if (s.battle && (s.battle.att === h.uid || s.battle.def === h.uid)) endBattle(s, tr('Boss besiegt'));
    for (const o of allPl(s).flatMap(x => x.ongoing).filter(x => x.attachedTo === h.uid)) leavePlay(s, o, 'graveyard', { cause: 'hostLeft' });
    h.raidGone = true; h.exhausted = true; s.raid.beaten++;
    fxEvent(s, { t: 'raidStage', stage: 0, uid: h.uid, name: h.name, down: true });
    pushTrig(s, p.id, s.raid.quarter, [{ op: 'call', k: 'E:nxBossEnd', a: { id: h.id, back: !!h.flipped, uid: h.uid } }, { op: 'call', k: 'E:nxTokensOff', a: {} }, { op: 'call', k: 'E:nxAdvance', a: {} }]);
}
NO_INTERRUPT.push((s, it) => isNx(s) && it.kind === 'trigger' && nxHero(s).raidGone && it.srcId === s.raid.quarter);
EK.nxBossEnd = (s, a) => {
    const hs = oppHeroes(s, s.raid.boss);
    if (a.id === NX_B.GROB) for (const p of allPl(s)) if (p.hero.counters) delete p.hero.counters.poison;
    if (a.id === NX_B.GLUTH && a.back) hs.forEach(h => { if (h.damage > 0) { const n = Math.min(15, h.damage); h.damage -= n; L(s, tr`${n} Schaden wird von ${h.name} entfernt.`, '', ctrlOf(s, h)); } });
    if (a.id === NX_B.GOTH && a.back) hs.forEach(h => bossDmg(s, h.uid, 4, 'Shadow'));
    if (a.id === NX_B.LOAT) nxMarkOff(s, NX_MARK.CREEP);
    s.raid.gothik = null;
};
EK.nxTokensOff = (s) => {
    const qc = nxQCard(s, s.raid.quarter); if (qc && qc.counters && qc.id === NX.CONSTRUCT) qc.counters.rage = 0;
    for (const p of allPl(s)) for (const a of p.allies.filter(x => x.nxTok)) destroy(s, a);
    for (const id of Object.values(NX_MARK)) nxMarkOff(s, id);
};
EK.nxAdvance = (s) => {
    const l = NX_ORDER[s.raid.quarter], next = l[s.raid.bossIdx + 1];
    if (s.raid.quarter === NX.LAIR) {
        s.raid.bossIdx++; nxNewBoss(s, NX_B.KT); nxFlipQuarter(s);
        s.raid.ktPool = shuffleDeck([NX_T.SOLD, NX_T.WEAV, NX_T.ABOM].flatMap(x => [x, x, x])); s.raid.ktIn = 0;
        nxKtAllies(s); return;
    }
    if (next) { s.raid.bossIdx++; nxNewBoss(s, next); return; }
    nxFlipQuarter(s); s.raid.cleared.push(s.raid.quarter);
    L(s, tr`🏆 ${CARDS[s.raid.quarter].name} ist geschafft!`, 'log-turn', s.raid.boss);
    nxAskQuarter(s);
};
function nxFlipQuarter(s) {
    const c = nxQCard(s, s.raid.quarter); if (!c || c.flipped) return;
    c.flipped = true; c.exhausted = false; c.counters = {};
    fxEvent(s, { t: 'flip', uid: c.uid, back: true });
    const say = /say "([^"]+)"/.exec(c.backText || ''); if (say) { L(s, `💀 Kel'Thuzad: "${say[1]}"`, 'log-turn', s.raid.boss); fxEvent(s, { t: 'nxSay', text: say[1] }); }
}
// Boss umdrehen (to: true = verdeckt/Rückseite, false = offen, ohne = wechseln)
function nxFlip(s, to) {
    const h = nxHero(s), B = s.raid.boss; if (h.raidGone) return;
    const back = to === undefined ? !h.flipped : to; if (!!h.flipped === back) return;
    h.flipped = back;
    L(s, tr`🔄 ${h.name} wird umgedreht.`, '', B);
    fxEvent(s, { t: 'flip', uid: h.uid, back });
    evt(s, 'heroFlipped', { pid: B, uid: h.uid });
    if (back && h.id === NX_B.ANUB) pushTrig(s, B, h.id, [{ op: 'call', k: 'E:nxTok', a: { id: NX_T.CRYPT } }], h.uid);
    if (back && h.id === NX_B.GLUTH) pushTrig(s, B, h.id, [{ op: 'call', k: 'E:nxDecimate', a: {} }], h.uid);
    if (h.id === NX_B.RAZ) { h.tm = (h.tm || []).filter(m => m.k !== 'mustAttack'); if (back) addTM(h, { k: 'mustAttack' }); }   // "must attack if able"
}
EK.nxFlip = (s, a) => { if (a.id === undefined || nxLive(s, a.id)) nxFlip(s, a.to); };
EK.nxTok = (s, a) => { for (let i = 0; i < (a.n || 1); i++) nxToken(s, a.id); };
EK.nxDecimate = (s) => oppHeroes(s, s.raid.boss).forEach(h => { const n = hpOf(s, h) - 6 - (h.damage || 0); if (n > 0) { putDamage(s, h, n); L(s, tr`${n} Schaden auf ${h.name}.`, '', ctrlOf(s, h)); } });

// ---------------------------------------------------------------- Zugverfolgung, zusätzliche und ausgesetzte Züge
TURN_START_RULE.push((s, p) => {
    if (!isNx(s)) return;
    s.raid.prevSeat = s.raid.curSeat; s.raid.curSeat = nxSeat(s, p.id);
    const n = s.raid.nausea || {}, k = nxSeat(s, p.id);
    if (n[k]) { delete n[k]; addPE(s, p.id, { k: 'noCards' }); }                          // Debilitating Nausea: "he also can't play cards on his next turn"
});
onEvt('endOfTurn', (s, d) => {
    if (!isNx(s)) return; const k = nxSeat(s, d.pid), x = s.raid.xturn || {};
    if (d.pid !== s.raid.boss && x[k] > 0) { x[k]--; s.extraTurn = { pid: d.pid, src: 'Tempt Your Fate' }; }   // "takes an extra turn after that raider's next turn"
});

// ---------------------------------------------------------------- Immune, Assault, Schlüsselwörter und Werte
// "A Boss with Immune can't attack or be attacked, damaged, or targeted."
CANT_ATTACK.push((s, c) => { if (!isNx(s) || c.raidGone) return false; if (nxImmune(s, c) || nxWithMark(s, c, NX_MARK.ICE, NX_MARK.FROST) || nxWrapped(s, c)) return true;
    if (c === nxHero(s)) return !!c.flipped && (c.id === NX_B.ANUB || c.id === NX_B.NOTH || c.id === NX_B.HEIG);
    return nxLive(s, NX_B.SAPH) && !!nxHero(s).flipped && nxMelee(c); });
UNTARGET_BY.push((s, c, byPid) => isNx(s) && (nxImmune(s, c) || c.type === 'Mark' || c.type === 'Quarter' || (!!s.raid.gothik && !nxShare(nxSides(s, null, byPid), nxSides(s, c)))));
DMG_FINAL.push((s, o, t, src, amt, sp) => {
    if (!isNx(s) || amt <= 0) return amt;
    if (nxImmune(s, t) || nxWithMark(s, t, NX_MARK.ICE, NX_MARK.FROST)) return 0;
    if (s.raid.gothik && !nxShare(src ? nxSides(s, src) : nxSides(s, null, sp), nxSides(s, t))) return 0;
    if (src && isChar(src) && nxFoe(s, src)) {
        if (!o.combat && nxQOn(s, NX.ARACHNID, false)) amt -= 1;
        amt -= 3 * nxFevers(s, src).length;
    }
    return Math.max(0, amt);
});
const nxFevers = (s, c) => { const p = ctrlP(s, c); return p ? attachedTo(s, p.hero.uid, nxId(26)).filter(o => active(s, o)) : []; };
const nxCreep = (s, c) => { const m = nxMarkOn(s, NX_MARK.CREEP), p = m && c && isChar(c) ? ctrlP(s, c) : null; return !!p && m.attachedTo === p.hero.uid; };
DMG_ADD.push((s, o, t, src) => !isNx(s) || !src || !isChar(src) ? 0 : (!o.combat && nxFoe(s, src) && nxQOn(s, NX.ARACHNID, true) ? 1 : 0) + (nxCreep(s, src) ? 2 : 0));
HEAL_EXTRA.push((s, healer, t) => !isNx(s) ? 0 : (healer && nxCreep(s, healer) ? 2 : 0) - attachedTo(s, t.uid, nxId(34)).filter(o => active(s, o)).reduce((n, o) => n + ((o.counters || {}).fester || 0), 0));
HEAL_BLOCK.push((s, t) => isNx(s) && ((nxFoe(s, t) && nxTokAll(s, NX_T.SPORE).some(c => active(s, c))) || (!!s.raid.gothik && !!s.resolvingPl && !nxShare(nxSides(s, null, s.resolvingPl), nxSides(s, t)))));
KW_GAIN.push((s, c, k) => {
    if (!isNx(s) || !c) return false;
    if (c.type === 'Hero' && c === nxHero(s) && !c.raidGone) { if (k === 'conspicuous') return NX_CONSP.has(c.id) && !nxThadLock(s); if (k === 'elusive') return c.id === NX_B.NOTH && !!c.flipped; }
    if (k === 'cantProtect' && s.raid.gothik && s.battle) { const att = findCharacter(s, s.battle.att); return !!att && !nxShare(nxSides(s, att), nxSides(s, c)); }   // "Only Unrelenting Protectors can protect against Unrelenting attackers."
    return false;
});
ASSAULT_EXTRA.push((s, c) => { if (!isNx(s) || c.type !== 'Hero' || c !== nxHero(s) || c.raidGone || nxThadLock(s)) return 0; const a = NX_ASSAULT[c.id]; return a ? a[c.flipped ? 1 : 0] : 0; });
STAT_MODS.push((s, c, kind) => {
    if (!isNx(s) || (kind !== 'atk' && kind !== 'hp')) return 0;
    let v = 0;
    if (kind === 'atk' && c.type === 'Hero' && c === nxHero(s) && !c.raidGone && !c.flipped) v += CARDS[c.id].nxAtk || 0;   // gedruckte ATK (Sapphiron 5, Kel'Thuzad 3) nur auf der Vorderseite
    if (isAllyLike(c) && (s.raid.cleared.includes(NX.PLAGUE) || s.raid.quarter === NX.PLAGUE) && nxFoe(s, c)) v += nxQOn(s, NX.PLAGUE, true) ? 1 : nxQOn(s, NX.PLAGUE, false) ? -1 : 0;
    if (c.id === NX_T.GUARD && active(s, c)) v += allPl(s).reduce((n, p) => n + p.resources.filter(r => r.faceUp && r.card && r.card.type === 'Event').length, 0);
    if (kind === 'atk' && isChar(c) && pes(s, s.raid.boss, 'nxStalagg').length && nxFoe(s, c)) v -= 5 * pes(s, s.raid.boss, 'nxStalagg').length;
    return v;
});
STAT_SET.push((s, c, kind) => kind === 'atk' && c.horseman && nxLive(s, NX_B.FOUR) && nxHero(s).flipped && nxFatal(s, c) ? { v: 0, t: 1e9 } : null);   // "has 0 ATK and can't gain ATK while it has fatal damage"
WATK_MODS.push(s => nxQOn(s, NX.MILITARY, false) ? -1 : nxQOn(s, NX.MILITARY, true) ? 1 : 0);
DEF_MODS.push((s, a) => a.type !== 'Armor' ? 0 : nxQOn(s, NX.MILITARY, false) ? -1 : nxQOn(s, NX.MILITARY, true) ? 1 : 0);
// "Attached hero can't attack, exhaust …" (Icebolt, Frost Blast), Web Wrap, Sapphiron (Rückseite): "[Melee] cards can't attack or exhaust"
CANT_EXHAUST.push((s, c) => isNx(s) && (nxWithMark(s, c, NX_MARK.ICE, NX_MARK.FROST) || nxWrapped(s, c) || (nxLive(s, NX_B.SAPH) && !!nxHero(s).flipped && nxMelee(c))
    || (!!s.raid.gothik && !!s.resolvingPl && !nxShare(nxSides(s, null, s.resolvingPl), nxSides(s, c)))));
const nxWrapped = (s, c) => !!c && isNx(s) && isChar(c) && attachedTo(s, c.uid, nxId(37)).length > 0;
// "lose and can't have powers": Web Wrap, Maexxna, Broodmother's Rage; Thaddius, solange Stalagg oder Feugen im Spiel ist
const nxNoPow = (s, c) => isNx(s) && !!c && ((c.type === 'Hero' && c === nxHero(s) && nxThadLock(s)) || (isChar(c) && !c.nxWrap && (nxWrapped(s, c) || (pes(s, null, 'nxNoPow').length > 0 && pes(s, ctrlOf(s, c), 'nxNoPow').length > 0))));
NO_POWERS.push(nxNoPow); KW_LOST.push(nxNoPow);
// Angriffe: Immune, besiegter Boss, Web Wrap "like an ally", Razuvious nur auf Understudies, Gothik-Seiten
ATTACK_EXTRA.push((s, att, pid) => isNx(s) && isFoePid(s, pid, s.raid.boss) ? bossP(s).ongoing.filter(o => o.nxWrap) : []);
ATTACK_FILTER.push((s, att, list) => {
    if (!isNx(s)) return list;
    const h = nxHero(s); list = list.filter(d => d !== h || !(h.raidGone || nxImmuneNow(s)));
    if (s.raid.gothik) list = list.filter(d => nxShare(nxSides(s, att), nxSides(s, d)));
    if (att === h && h.id === NX_B.RAZ && h.flipped) { const x = list.filter(d => d.id === NX_T.UNDER); if (x.length) list = x; }
    return list;
});
STATE_FIX.push(s => { if (!isNx(s)) return false; const w = bossP(s).ongoing.find(o => o.nxWrap && (o.damage || 0) >= hpOf(s, o)); if (!w) return false; return destroy(s, w); });
// Marks und Quarters: kein Effekt entfernt sie (nur die eigenen Regeln: s.raid.force); hostLeft = der Held ist weg
LEAVE_BLOCK.push((s, c, dest, info) => {
    if (!isNx(s) || s.raid.force || info.cause === 'hostLeft' || info.cause === 'limit') return false;
    if (c.type === 'Mark' || c.type === 'Quarter') return true;
    if (c.horseman) return !nxAllFatal(s) && !nxHero(s).raidGone;
    return !!s.raid.gothik && info.cause !== 'damage' && !!s.resolvingPl && !nxShare(nxSides(s, null, s.resolvingPl), nxSides(s, c));
});
INDESTR.push((s, c) => isNx(s) && ((c.type === 'Hero' && c === nxHero(s) && c.id === NX_B.FOUR) || (!!c.horseman && !nxAllFatal(s) && !nxHero(s).raidGone)));
CTRL_BLOCK.push((s, c) => isNx(s) && !!c.horseman);                                        // "These ally tokens can't leave the Boss player's party until all of them have been dealt fatal damage."
GY_ROUTE.push((s, c) => isNx(s) && c.id === NX_CAT ? bossP(s).removed : null);              // die Katze gehört zu keinem Deck (Frostwyrm Lair mischt den Friedhof ins Deck)

// ---------------------------------------------------------------- Gothik-Regeln: Spectral / Unrelenting
// Gerade Zahl: die Raider links vom Boss (die ersten im Uhrzeigersinn) sind Unrelenting, die rechts Spectral. Ungerade: der mittlere beides,
// links von ihm (nach ihm im Uhrzeigersinn) Spectral, rechts Unrelenting. Der Boss ist beides, Karten wie ihr Controller – außer
// Karten mit "Spectral"/"Unrelenting" im Namen. Wer eine Eigenschaft teilt, kann miteinander interagieren.
function nxGothikSides(s) {
    const l = turnOrderFrom(s, s.raid.boss).filter(i => i !== s.raid.boss), n = l.length, m = {};
    l.forEach((pid, i) => { m[nxSeat(s, pid)] = n % 2 && i === (n - 1) / 2 ? 'SU' : i < n / 2 ? 'U' : 'S'; });
    s.raid.gothik = m;
    L(s, tr`Gothik: ${l.map(pid => `${getPlayer(s, pid).hero.name} (${{ S: 'Spectral', U: 'Unrelenting', SU: 'Spectral + Unrelenting' }[m[nxSeat(s, pid)]]})`).join(', ')}`, 'log-turn', s.raid.boss);
}
function nxSides(s, c, pid) {
    if (c) { if (c.id === NX_T.SDK || c.id === NX_T.SRID) return 'S'; if (c.id === NX_T.UDK || c.id === NX_T.URID) return 'U'; const l = locate(s, c.uid); pid = l ? l.pid : pid; }
    return !pid || pid === s.raid.boss ? 'SU' : (s.raid.gothik || {})[nxSeat(s, pid)] || 'SU';
}
const nxShare = (a, b) => [...a].some(x => b.includes(x));
MOD_GATE.push((s, src, t) => !isNx(s) || !s.raid.gothik || nxShare(nxSides(s, src), nxSides(s, t)));
// "When the last Spectral ally leaves your control, flip Gothik." – Spectral-Allies: die Tokens mit dem Typ Spectral
const nxSpectral = c => c.id === NX_T.SDK || c.id === NX_T.SRID;
function nxGothikCheck(s) { if (nxLive(s, NX_B.GOTH) && !nxHero(s).flipped && !bossP(s).allies.some(nxSpectral)) pushTrig(s, s.raid.boss, NX_B.GOTH, [{ op: 'call', k: 'E:nxGothikFlip', a: {} }], nxHero(s).uid); }
EK.nxGothikFlip = (s) => { if (nxLive(s, NX_B.GOTH) && !nxHero(s).flipped) { nxFlip(s, true); s.raid.gothik = null; } };   // "Each player remains Spectral, Unrelenting, or both until Gothik flips"

// ---------------------------------------------------------------- Marks
function nxAttachMark(s, id, hostUid) {
    const h = findCharacter(s, hostUid), p = bossP(s); if (!h || h.type !== 'Hero' || nxMarkOn(s, id)) return null;
    const c = makeCardInst(id, true, p.id); c.isToken = true; c.attachedTo = h.uid; c.joinedTurn = s.turn; c.attachTs = s.attachSeq = (s.attachSeq || 0) + 1;
    p.ongoing.push(c); L(s, tr`✨ ${c.name} wird an ${h.name} angehängt.`, '', p.id); evt(s, 'entersPlay', { uid: c.uid, pid: p.id });
    if (id === NX_MARK.ICE) nxShelter(s, partyOf(getPlayer(s, ctrlOf(s, h))));
    return c;
}
function nxMarkOff(s, id) { const m = nxMarkOn(s, id); if (!m) return false; s.raid.force = true; try { return destroy(s, m); } finally { s.raid.force = false; } }
function nxShelter(s, cards) { cards.forEach(c => { c.counters = { ...(c.counters || {}), shelter: ((c.counters || {}).shelter || 0) + 1 }; }); }
EK.nxAttachMark = (s, a) => nxAttachMark(s, a.id, a.uid);
FX[NX_MARK.CREEP] = {};
FX[NX_MARK.ICE] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { k: 'nxBlizzard', a: {} }); } } };
EK.nxBlizzard = (s) => {
    nxMarkOff(s, NX_MARK.ICE);
    if (nxLive(s, NX_B.SAPH)) [...oppHeroes(s, s.raid.boss), ...oppAllies(s, s.raid.boss)].filter(c => !((c.counters || {}).shelter > 0)).forEach(c => bossDmg(s, c.uid, 150000, 'Frost', { unprev: true }));
    q(s, { op: 'call', k: 'E:nxShelterOff', a: {} });
};
EK.nxShelterOff = (s) => { for (const p of allPl(s)) for (const c of partyOf(p)) if (c.counters) delete c.counters.shelter; if (nxLive(s, NX_B.SAPH)) nxFlip(s); };
FX[NX_MARK.FROST] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { k: 'nxFrostBlast', a: { uid: c.attachedTo } }); } } };
EK.nxFrostBlast = (s, a) => { nxMarkOff(s, NX_MARK.FROST); if (nxLive(s, NX_B.KT) && findCharacter(s, a.uid)) bossDmg(s, a.uid, 10, 'Frost'); };

// ---------------------------------------------------------------- Quarters
const nxFetch = (id, qid) => ({ key: 'fetch', label: tr`Aktivieren: ${CARDS[id].name} aus dem Friedhof auf die Hand`, act: true, cost: 0, myTurn: true,
    canUse: (s, pid) => !nxQOn(s, qid, false) ? tr('Nur auf der Vorderseite') : me(s, pid).graveyard.some(c => c.id === id) || tr`Kein ${CARDS[id].name} im Friedhof`,
    resolve: (s, it) => { const p = me(s, it.pl), i = p.graveyard.findIndex(c => c.id === id); if (i < 0) return; const c = p.graveyard.splice(i, 1)[0]; p.hand.push(c); L(s, tr`${c.name} kommt auf die Hand.`, '', p.id); } });
FX[NX.ARACHNID] = { powers: [nxFetch(nxId(37), NX.ARACHNID)] };
FX[NX.MILITARY] = { powers: [nxFetch(nxId(30), NX.MILITARY)] };
FX[NX.PLAGUE] = { powers: [nxFetch(nxId(26), NX.PLAGUE)] };
FX[NX.CONSTRUCT] = { powers: [nxFetch(nxId(34), NX.CONSTRUCT),
        { key: 'rage', label: tr('Drei Rage-Zähler entfernen: alle Raider-Helden aufdecken'), anyPlayer: true, cost: 0,
          canUse: (s, pid, src) => isBoss(s, pid) ? tr('Nur für Raider') : !src.flipped ? tr('Nur auf der Rückseite') : (src.counters || {}).rage >= 3 || tr('Weniger als drei Rage-Zähler'),
          aiSkip: s => !oppHeroes(s, s.raid.boss).some(h => h.flipped),
          selfCost: (s, it, src) => { src.counters = { ...src.counters, rage: src.counters.rage - 3 }; },
          resolve: s => oppHeroes(s, s.raid.boss).forEach(h => { if (h.flipped) { h.flipped = false; fxEvent(s, { t: 'flip', uid: h.uid, back: false }); L(s, tr`${h.name} wird wieder aufgedeckt.`, '', ctrlOf(s, h)); } }) }],
    on: { endOfTurn: (s, c, d, pid) => { if (!c.flipped ? d.pid === pid : d.pid === nxLeadPid(s)) trig(s, { id: NX.CONSTRUCT, k: 'add', a: {} }); } },
    k: { add: (s) => { const c = nxQCard(s, NX.CONSTRUCT); if (!c) return; const n = (c.counters || {}).rage || 0;
        if (c.flipped) { if (n < 3) c.counters = { ...(c.counters || {}), rage: n + 1 }; return; }
        const h = nxHero(s); if (!h.raidGone && !h.flipped && !nxImmuneNow(s)) { c.counters = { ...(c.counters || {}), rage: n + 1 }; L(s, tr`Rage-Zähler: ${n + 1}`, '', s.raid.boss); }
        if (((c.counters || {}).rage || 0) >= 3) nxFlip(s, true); } } };
FX[NX.LAIR] = { powers: [{ key: 'draw', label: tr('Aktivieren: eine Karte ziehen'), act: true, cost: 0, resolve: (s, it) => drawCards(s, me(s, it.pl), 1) }],
    on: { startOfTurn: (s, c) => { if (c.flipped && (s.raid.ktPool || []).length) trig(s, { id: NX.LAIR, k: 'more', a: {} }); },
        damaged: (s, c, d) => { if (!c.flipped && nxLive(s, NX_B.SAPH) && d.tgt === nxHero(s).uid && d.amt > 0 && d.src) trig(s, { id: NX.LAIR, k: 'aura', a: { src: d.src } }); } },
    k: { more: s => nxKtAllies(s), aura: (s, a) => { if (nxLive(s, NX_B.SAPH) && findCharacter(s, a.src)) bossDmg(s, a.src, 1, 'Frost', { ability: false }); } } };
// Drei zufällige der übrigen Kel'Thuzad-Allies (je drei Soldier, Soul Weaver, Unstoppable Abomination); mit dem neunten verliert Kel'Thuzad Immune
function nxKtAllies(s) {
    const l = (s.raid.ktPool || []).splice(0, 3); s._hidden = true;
    for (const id of l) { s.raid.ktIn++; makeToken(s, id, s.raid.boss); }
    if (l.length && s.raid.ktIn === 9 && nxLive(s, NX_B.KT) && !nxHero(s).flipped) pushTrig(s, s.raid.boss, NX_B.KT, [{ op: 'call', k: 'E:nxShadows', a: {} }], nxHero(s).uid);
}

// ---------------------------------------------------------------- Bosse
const nxMine = (id, back, fn) => (s, c, d, pid) => { if (d.pid === pid && !!c.flipped === back) fn(s, c, d, pid); };
const nxE = (s, k, a = {}) => q(s, { op: 'trig', k, a });
const nxHeroesDmg = (s, n, dt, o) => oppHeroes(s, s.raid.boss).forEach(h => bossDmg(s, h.uid, n, dt, o));
const nxAlliesDmg = (s, n, dt, o) => oppAllies(s, s.raid.boss).forEach(h => bossDmg(s, h.uid, n, dt, o));
EK.nxRandDmg = (s, a) => { const h = nxRandHero(s); if (h) { L(s, tr`Zufällig gewählt: ${h.name}`, '', s.raid.boss); bossDmg(s, h.uid, a.n, a.dt); } };
EK.nxHeroDmg = (s, a) => nxHeroesDmg(s, a.n, a.dt);
EK.nxAllyDmg = (s, a) => nxAlliesDmg(s, a.n, a.dt);
// "When a hero or ally deals combat damage to [Boss], he deals N nature damage to that character." (Rückseite)
const nxThorns = (n) => (s, c, d) => { if (c.flipped && d.combat && d.tgt === c.uid && d.amt > 0 && d.src && isChar(findCharacter(s, d.src))) nxE(s, 'nxHit', { uid: d.src, n, dt: 'Nature' }); };
EK.nxHit = (s, a) => { if (findCharacter(s, a.uid)) bossDmg(s, a.uid, a.n, a.dt); };
const nxFlipPow = (cost, name) => ({ key: 'flipd', label: tr`${name} umdrehen`, cost, myTurn: true, canUse: (s, pid, src) => !src.flipped || tr('Nur auf der Vorderseite'), resolve: s => nxFlip(s, true) });
FX[NX_B.ANUB] = { powers: [nxFlipPow(3, "Anub'Rekhan")],
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid !== pid) return; if (c.flipped) nxE(s, 'nxFlip', { id: NX_B.ANUB, to: false }); else nxE(s, 'nxRandDmg', { n: 2, dt: 'Melee' }); }, damaged: nxThorns(2) } };
FX[NX_B.FAER] = { powers: [nxFlipPow(6, 'Faerlina'), { key: 'ready', label: tr('Faerlina bereit machen'), cost: 2, canUse: (s, pid, src) => !!src.flipped || tr('Nur auf der Rückseite'), aiSkip: (s, pid, src) => !src.exhausted, resolve: s => { if (nxLive(s, NX_B.FAER)) readyCard(s, nxHero(s)); } }],
    on: { startOfTurn: nxMine(0, false, s => nxE(s, 'nxHeroDmg', { n: 3, dt: 'Fire' })) } };
FX[NX_B.MAEX] = { powers: [nxFlipPow(9, 'Maexxna')],
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid !== pid) return; if (!c.flipped) nxE(s, 'nxWebAsk'); else if (s.raid.prevSeat !== 0) nxE(s, 'nxExtra'); } } };
const nxPlOpt = (s, i, ai) => ({ label: getPlayer(s, i).hero.name, v: i, pl: i, heroUid: getPlayer(s, i).hero.uid, ai });   // pl/heroUid: Held anklickbar, Spieler-ID wird bei Hotseat/Online mitgetauscht (pidSwap)
const nxRaiderOpts = (s, ai) => nxRaiders(s).map(i => nxPlOpt(s, i, ai(i)));
EK.nxWebAsk = (s) => ask(s, { pid: s.raid.boss, prompt: tr('Maexxna: Wessen Helden und Allies verlieren in diesem Zug ihre Kräfte?'), src: 'Maexxna', opts: nxRaiderOpts(s, i => partyOf(getPlayer(s, i)).length), k: 'E:nxNoPow', a: {} });
EK.nxNoPow = (s, a, v) => { addPE(s, v, { k: 'nxNoPow' }); L(s, tr`${getPlayer(s, v).hero.name}: Held und Allies verlieren in diesem Zug ihre Kräfte.`, '', v); };
EK.nxExtra = (s) => { s.extraTurn = { pid: s.raid.boss, src: 'Maexxna' }; };
FX[NX_B.PATCH] = { on: { startOfTurn: nxMine(0, true, s => nxE(s, 'nxPatch')) } };
EK.nxPatch = (s) => mayPick(s, s.raid.boss, tr('Patchwerk: Ziel-Ally zerstören?'), 'Patchwerk', targetCands(s, s.raid.boss, { ally: true }), 'E:optDestroy', {});
FX[NX_B.GROB] = { on: { startOfTurn: nxMine(0, false, s => nxE(s, 'nxPoison')), endOfTurn: nxMine(0, true, s => nxE(s, 'nxPoisonDmg', { n: 10 })) } };
EK.nxPoison = (s) => { const h = nxRandHero(s); if (h) { h.counters = { ...(h.counters || {}), poison: ((h.counters || {}).poison || 0) + 1 }; L(s, tr`Grobbulus: Gift-Zähler auf ${h.name} (${h.counters.poison}).`, '', ctrlOf(s, h)); } EK.nxPoisonDmg(s, { n: 3 }); };
EK.nxPoisonDmg = (s, a) => livePids(s).map(i => getPlayer(s, i).hero).filter(h => (h.counters || {}).poison > 0).forEach(h => bossDmg(s, h.uid, a.n * h.counters.poison, 'Nature'));
FX[NX_B.GLUTH] = { on: { startOfTurn: (s, c, d, pid) => { if (!c.flipped && isFoePid(s, d.pid, pid)) nxE(s, 'nxTok', { id: NX_T.CHOW }); } },
    powers: [{ key: 'eat', label: tr('Zombie Chow zerstören: Gluth heilt 3'), cost: 0, myTurn: true, aiSkip: (s, pid, src) => (src.damage || 0) < 3,
        canUse: (s, pid, src) => src.flipped ? tr('Nur auf der Vorderseite') : me(s, pid).allies.some(a => a.id === NX_T.CHOW) || tr('Kein Zombie Chow'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Gluth: Welchen Zombie Chow fressen?'), 'Gluth', me(s, it.pl).allies.filter(a => a.id === NX_T.CHOW).map(a => a.uid), 'E:nxPayKill', {}, u => findCharacter(s, u).exhausted ? 1 : 0),
        resolve: (s, it) => { const h = nxHero(s); if (nxLive(s, NX_B.GLUTH)) heal(s, h.uid, h.uid, 3); } }] };
EK.nxPayKill = (s, a, v) => { const c = findCharacter(s, v); if (!c || !destroy(s, c, { cause: 'cost' })) { abortPrep(s, tr('Nicht möglich')); return; } q(s, { op: 'call', k: 'E:finishPrep', a: {} }); };
FX[NX_B.THAD] = { on: { startOfTurn: (s, c, d, pid) => { if (!c.flipped && isFoePid(s, d.pid, pid)) nxE(s, 'nxPolarity', { pid: d.pid }); else if (c.flipped && d.pid === pid) nxE(s, 'nxTesla'); } } };
EK.nxPolarity = (s, a) => { const p = getPlayer(s, a.pid), h = nxHero(s); if (!p || p.out || !nxLive(s, NX_B.THAD)) return;
    if (partyOf(p).length % 2) bossDmg(s, p.hero.uid, 10, 'Nature'); else dealDamage(s, { src: p.hero.uid, tgt: h.uid, amt: 10, dt: 'Nature' }); };
EK.nxTesla = (s) => { nxHeroesDmg(s, 10, 'Nature'); nxAlliesDmg(s, 10, 'Nature'); };
FX[NX_B.RAZ] = {};
function nxUnderstudyGone(s) { if (nxLive(s, NX_B.RAZ) && !nxHero(s).flipped) pushTrig(s, s.raid.boss, NX_B.RAZ, [{ op: 'call', k: 'E:nxFlip', a: { id: NX_B.RAZ, to: true } }], nxHero(s).uid); }
FX[NX_B.GOTH] = { on: { startOfTurn: nxMine(0, false, s => { if (!s.raid.riders) nxE(s, 'nxRiders'); }) },
    powers: [{ key: 'bolt', label: tr('Aktivieren: 4 Schattenschaden an Ziel-Ally'), act: true, cost: 0, myTurn: true, canUse: (s, pid, src) => !!src.flipped || tr('Nur auf der Rückseite'),
        slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) bossDmg(s, t.uid, 4, 'Shadow'); } }] };
EK.nxRiders = (s) => { if (s.raid.riders) return; s.raid.riders = true; EK.nxTok(s, { id: NX_T.URID, n: 2 }); };
FX[NX_B.FOUR] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) nxE(s, 'nxHorseAsk'); },
    damaged: (s, c, d) => { const t = findCharacter(s, d.tgt); if (!c.flipped && t && t.horseman && nxFatal(s, t)) nxE(s, 'nxFlip', { id: NX_B.FOUR, to: true }); } } };
EK.nxHorseAsk = (s) => { const l = nxHorses(s).filter(c => !c.flipped); if (l.length) nxAsk(s, tr('Raid-Leader: Welcher Horseman wird umgedreht (stärkere Rückseite)?'), 'The Four Horsemen', l.map(c => ({ label: c.name, v: c.uid, ai: { 36414: 2, 36415: 3, 36416: 4, 36417: 1 }[c.id] })), 'E:nxHorseFlip'); };
EK.nxHorseFlip = (s, a, v) => { const c = findCharacter(s, v); if (!c || c.flipped) return; c.flipped = true; L(s, tr`🔄 ${c.name} wird umgedreht.`, '', s.raid.boss); fxEvent(s, { t: 'flip', uid: c.uid, back: true }); };
FX[NX_B.NOTH] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) nxE(s, 'nxNoth', { id: c.flipped ? NX_T.CHAMP : NX_T.WARR }); } } };
EK.nxNoth = (s, a) => { nxToken(s, a.id); if (nxLive(s, NX_B.NOTH)) nxFlip(s); };
FX[NX_B.HEIG] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) nxE(s, 'nxDance', { back: !!c.flipped }); }, endOfTurn: (s, c, d, pid) => { if (d.pid === pid) nxE(s, 'nxFlip', { id: NX_B.HEIG }); }, damaged: nxThorns(3) } };
EK.nxDance = (s, a) => rollD6(s, 'Heigan the Unclean', 'E:nxDanceGo', a);
EK.nxDanceGo = (s, a) => { const r = a.roll; L(s, tr`Heigan: gewürfelt ${r}.`, '', s.raid.boss); if ((r % 2 === 1) === !!a.back) return;
    [...oppHeroes(s, s.raid.boss), ...oppAllies(s, s.raid.boss)].filter(c => isExhausted(s, c) !== !!a.back).forEach(c => bossDmg(s, c.uid, r, 'Nature')); };
FX[NX_B.LOAT] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) nxE(s, 'nxLoatheb', { back: !!c.flipped }); } } };
EK.nxLoatheb = (s, a) => { if (!a.back) nxHeroesDmg(s, 3, 'Shadow'); else nxAlliesDmg(s, 3, 'Shadow'); q(s, { op: 'call', k: 'E:nxLoatheb2', a }); };
EK.nxLoatheb2 = (s, a) => { if (a.back) { nxMarkOff(s, NX_MARK.CREEP); nxToken(s, NX_T.SPORE); } if (nxLive(s, NX_B.LOAT)) nxFlip(s); };
FX[NX_B.SAPH] = { on: {
        exhausted: (s, c, d) => { if (d.uid === c.uid && !c.flipped) nxE(s, 'nxClaw'); },
        endOfTurn: nxMine(0, false, s => nxE(s, 'nxDrain')), startOfTurn: nxMine(0, true, s => nxE(s, 'nxIcebolt')) },
    powers: [{ key: 'shelter', label: tr('Karte abwerfen: Shelter-Zähler auf deinen Helden oder deine Allies'), anyPlayer: true, cost: 0,
        canUse: (s, pid, src) => isBoss(s, pid) ? tr('Nur für Raider') : !src.flipped ? tr('Nur auf der Rückseite') : me(s, pid).hand.length > 0 || tr('Keine Handkarte'),
        aiSkip: (s, pid) => partyOf(me(s, pid)).every(c => (c.counters || {}).shelter > 0),
        modes: (s, pid) => [{ label: tr('Shelter für deinen Helden'), v: 'hero', ai: 3 }, { label: tr('Shelter für jeden deiner Allies'), v: 'allies', ai: 1 }],
        payExtra: (s, it) => { const p = me(s, it.pl); mustPick(s, it.pl, tr('Welche Karte wirfst du ab?'), 'Sapphiron', p.hand.map(c => c.uid), 'E:nxPayDiscard', {}, u => -cardHandValue(s, p, p.hand.find(c => c.uid === u))); },
        resolve: (s, it) => { const p = me(s, it.pl); nxShelter(s, it.mode === 'hero' ? [p.hero] : alliesOf(p)); L(s, tr`Shelter-Zähler: ${it.mode === 'hero' ? p.hero.name : tr('alle Allies')}`, '', p.id); } }] };
EK.nxPayDiscard = (s, a, v) => { EK.discardDo(s, {}, v); q(s, { op: 'call', k: 'E:finishPrep', a: {} }); };
EK.nxClaw = (s) => mustPick(s, s.raid.boss, tr('Sapphiron: Welcher Held bekommt 5 Nahkampfschaden?'), 'Sapphiron', targetCands(s, s.raid.boss, { hero: true, side: 'enemy' }), 'E:nxClawDo', {});
EK.nxClawDo = (s, a, v) => { if (v) bossDmg(s, v, 5, 'Melee'); };
EK.nxDrain = (s) => { const h = nxRandHero(s); if (h) bossDmg(s, h.uid, 5, 'Shadow', { after: { k: 'E:nxDrainHeal', a: {} } }); q(s, { op: 'call', k: 'E:nxFlip', a: { id: NX_B.SAPH } }); };
EK.nxDrainHeal = (s, a) => { if (a.dealt > 0 && nxLive(s, NX_B.SAPH)) heal(s, nxHero(s).uid, nxHero(s).uid, a.dealt); };
EK.nxIcebolt = (s) => { const h = nxRandHero(s); if (!h) return; bossDmg(s, h.uid, 5, 'Frost'); q(s, { op: 'call', k: 'E:nxAttachMark', a: { id: NX_MARK.ICE, uid: h.uid } }); };
const nxWardCards = (s, pid) => { const p = me(s, pid); return [...p.allies, ...p.hero.weapons].filter(c => nxMelee(c) && !c.exhausted && !cantExhaust(s, c)); };
FX[NX_B.KT] = { on: { endOfTurn: (s, c, d, pid) => { if (!c.flipped && d.pid === pid) nxE(s, 'nxFlip', { id: NX_B.KT, to: true }); else if (c.flipped && isFoePid(s, d.pid, pid)) nxE(s, 'nxFrostbolt', { pid: d.pid }); } },
    powers: [{ key: 'ward', label: tr("[Melee]-Karte erschöpfen: Kel'Thuzads 30 Frostschaden an deinem Helden verhindern"), anyPlayer: true, cost: 0,
        canUse: (s, pid, src) => isBoss(s, pid) ? tr('Nur für Raider') : !src.flipped ? tr('Nur auf der Rückseite') : nxWardCards(s, pid).length > 0 || tr('Keine bereite [Melee]-Karte'),
        aiSkip: (s, pid) => s.activePlayer !== pid || pes(s, pid, 'nxWard').length > 0,
        payExtra: (s, it) => mustPick(s, it.pl, tr('Welche [Melee]-Karte erschöpfen?'), "Kel'Thuzad", nxWardCards(s, it.pl).map(c => c.uid), 'E:mcPayExhaust', {}, u => -atkOf(s, findCharacter(s, u))),
        resolve: (s, it) => { addPE(s, it.pl, { k: 'nxWard' }); L(s, tr`${me(s, it.pl).hero.name} ist in diesem Zug vor Kel'Thuzads Frostschaden geschützt.`, '', it.pl); } }] };
EK.nxFrostbolt = (s, a) => { const p = getPlayer(s, a.pid); if (p && !p.out && nxLive(s, NX_B.KT)) bossDmg(s, p.hero.uid, 30, 'Frost', { nxBolt: true }); };
DMG_PREVENT_ALL.push((s, t, tpid, src, o) => isNx(s) && !!o && !!o.nxBolt && pes(s, tpid, 'nxWard').length > 0);
// "gain control of up to one target raiding ally. Then, search a raiding deck, graveyard, hand, and removed from game zone for up to one ally each and put them into play."
EK.nxShadows = (s) => { mayPick(s, s.raid.boss, tr("Kel'Thuzad: Welchen Ally übernehmen?"), "Kel'Thuzad", targetCands(s, s.raid.boss, { ally: true, side: 'enemy' }), 'E:nxTake', {}); q(s, { op: 'call', k: 'E:nxSearch', a: { zones: ['deck', 'graveyard', 'hand', 'removed'] } }); };
EK.nxTake = (s, a, v) => { const c = v && findCharacter(s, v); if (c) changeControl(s, c, s.raid.boss); };
const NX_ZONE = { deck: () => tr('Deck'), graveyard: () => tr('Friedhof'), hand: () => tr('Hand'), removed: () => tr('aus dem Spiel entfernte Karten') };
const nxZoneAllies = (s, pid, z) => { const p = getPlayer(s, pid); return z === 'deck' ? p.deck.map((id, i) => ({ i, id })).filter(x => isAllyCard(CARDS[x.id])) : p[z].map((c, i) => ({ i, id: c.id, c })).filter(x => x.c && isAllyCard(x.c) && !x.c.isToken); };
const nxBest = (s, pid, z) => Math.max(-1, ...nxZoneAllies(s, pid, z).map(x => 2 + (CARDS[x.id].cost || 0)));
EK.nxSearch = (s, a) => { const z = a.zones[0]; if (!z) return; s._hidden = true;
    ask(s, { pid: s.raid.boss, prompt: tr`Kel'Thuzad: Wen durchsuchen (${NX_ZONE[z]()})?`, src: "Kel'Thuzad", opts: [...nxRaiderOpts(s, i => nxBest(s, i, z)), { label: tr('Keinen'), v: 0, ai: 0 }], k: 'E:nxSearchIn', a: { z }, auto: false });
    q(s, { op: 'call', k: 'E:nxSearch', a: { zones: a.zones.slice(1) } }); };             // danach die nächste Zone
EK.nxSearchIn = (s, a, v) => { if (!v) return; const l = nxZoneAllies(s, v, a.z), seen = new Set(); 
    const opts = l.filter(x => !seen.has(x.id) && seen.add(x.id)).map(x => ({ label: CARDS[x.id].name, v: x.id, card: x.id, ai: 2 + (CARDS[x.id].cost || 0) }));
    ask(s, { pid: s.raid.boss, prompt: tr`Kel'Thuzad: Welcher Ally kommt unter deiner Kontrolle ins Spiel?`, src: "Kel'Thuzad", show: l.map(x => x.id), opts: [...opts, { label: tr('Keinen'), v: 0, ai: 0 }], k: 'E:nxSearchDo', a: { z: a.z, pid: v }, auto: false }); };
EK.nxSearchDo = (s, a, v) => { const p = getPlayer(s, a.pid); let c = null;
    if (v) { if (a.z === 'deck') { const i = p.deck.indexOf(v); if (i >= 0) { p.deck.splice(i, 1); c = makeCardInst(v, false, p.deckOwner || p.id); } } else { const i = p[a.z].findIndex(x => x.id === v); if (i >= 0) c = p[a.z].splice(i, 1)[0]; } }
    if (a.z === 'deck') p.deck = shuffleDeck(p.deck);
    if (c) { if (a.z === 'hand') evt(s, 'handLeft', { pid: p.id, uid: c.uid }); c.owner = c.owner || p.id; putIntoPlay(s, c, s.raid.boss); } };

// ---------------------------------------------------------------- Tokens, Horsemen, Mr. Bigglesworth
const nxPayPick = (label, src, list) => ({ canPay: list, payExtra: (s, it) => mustPick(s, it.pl, label, src, list(s, it.pl).map(c => c.uid), 'E:mcPayExhaust', {}, u => { const c = findCharacter(s, u); return c.type === 'Hero' ? 1 : -atkOf(s, c); }) });
const nxReadyClass = (...ks) => (s, pid) => partyOf(me(s, pid)).filter(c => !c.exhausted && !cantExhaust(s, c) && nxClass(c, ...ks));
const nxRaiderPow = (key, label, pay, none, resolve, x = {}) => ({ key, label, anyPlayer: true, cost: 0, payExtra: pay.payExtra, resolve, ...x,
    canUse: (s, pid, src) => isBoss(s, pid) ? tr('Nur für Raider') : x.cant && x.cant(s, pid, src) ? x.cant(s, pid, src) : pay.canPay(s, pid).length > 0 || none });
const nxGain = (s, it) => { const c = findCharacter(s, it.src), l = c && locate(s, c.uid); if (l && l.zone === 'party') changeControl(s, c, it.pl); };
const nxOwn = (s, pid, src) => ctrlOf(s, src) === pid ? tr('Du kontrollierst diesen Ally schon') : null;
FX[NX_T.CRYPT] = { enter: (s, c, pid) => trig(s, { k: 'nxCrypt', a: { pid } }) };
EK.nxCrypt = (s, a) => { const p = getPlayer(s, a.pid); if (!p.deck.includes(nxId(37))) { L(s, tr('Crypt Guard: Kein Web Wrap im Deck.'), '', p.id); return; } mayPick(s, p.id, tr('Crypt Guard: Wer wird von Web Wrap aus dem Deck eingesponnen?'), 'Crypt Guard', targetCands(s, p.id, { char: true, side: 'enemy' }).filter(u => !(findCharacter(s, u) || {}).nxWrap), 'E:nxCryptDo', a, u => aiTargetValue(s, p.id, u, true) - (nxWrapped(s, findCharacter(s, u)) ? 30 : 0)); };
EK.nxCryptDo = (s, a, v) => { if (!v) return; const p = getPlayer(s, a.pid), i = p.deck.indexOf(nxId(37)); if (i < 0) return; p.deck.splice(i, 1); p.deck = shuffleDeck(p.deck); s._hidden = true; putIntoPlay(s, makeCardInst(nxId(37), false, p.id), p.id, { host: v }); };
FX[NX_T.WORSH] = { powers: [nxRaiderPow('gain', tr('Priest erschöpfen: diesen Ally übernehmen'), nxPayPick(tr('Welchen Priest erschöpfen?'), 'Naxxramas Worshipper', nxReadyClass('Priest')), tr('Kein bereiter Priest'), nxGain, { cant: nxOwn }),
    { key: 'faer', label: tr('Zerstören: Faerlina aufdecken'), cost: 0, canUse: (s, pid) => isBoss(s, pid) ? tr('Nur für Raider') : true, aiSkip: s => !nxLive(s, NX_B.FAER) || !nxHero(s).flipped, selfCost: selfDestroyCost, resolve: s => { if (nxLive(s, NX_B.FAER)) nxFlip(s, false); } }] };
FX[NX_T.CHOW] = { powers: [nxRaiderPow('stun', tr('Death Knight, Hunter, Paladin, Shaman oder Warrior erschöpfen: diesen Ally erschöpfen'), nxPayPick(tr('Wen erschöpfen?'), 'Zombie Chow', nxReadyClass('Death Knight', 'Hunter', 'Paladin', 'Shaman', 'Warrior')), tr('Niemand Passendes ist bereit'),
    (s, it) => { const c = findCharacter(s, it.src); if (c) exhaust(s, c); }, { aiSkip: (s, pid, src) => src.exhausted })] };
const nxPartner = (id, name) => (s, c, d) => { if (d.pid === s.raid.boss && !nxTokAll(s, id).length) nxE(s, 'nxPartner', { id }); };
EK.nxPartner = (s, a) => { if (!nxTokAll(s, a.id).length) nxToken(s, a.id); };
FX[NX_T.STAL] = { enter: (s, c, pid) => trig(s, { k: 'nxStalagg', a: {} }), on: { startOfTurn: nxPartner(NX_T.FEUG) } };
EK.nxStalagg = (s) => { addPE(s, s.raid.boss, { k: 'nxStalagg' }); L(s, tr('Stalagg: Helden und Allies der Raider haben in diesem Zug −5 ATK.'), '', s.raid.boss); };
FX[NX_T.FEUG] = { enter: (s, c, pid) => trig(s, { k: 'nxFeugen', a: { uid: c.uid } }), on: { startOfTurn: nxPartner(NX_T.STAL) } };
EK.nxFeugen = (s, a) => { const c = findCharacter(s, a.uid); [...oppHeroes(s, s.raid.boss), ...oppAllies(s, s.raid.boss)].forEach(t => dealDamage(s, { src: c ? c.uid : null, srcPl: s.raid.boss, tgt: t.uid, amt: 2, dt: 'Shadow' })); };
FX[NX_T.UNDER] = { ctrlChanged: (s, c, from) => { if (from === s.raid.boss) nxUnderstudyGone(s); },
    powers: [nxRaiderPow('gain', tr('Ally (kein Token) erschöpfen: diesen Ally übernehmen'), nxPayPick(tr('Welchen Ally erschöpfen?'), 'Death Knight Understudy', (s, pid) => me(s, pid).allies.filter(c => !c.isToken && !c.exhausted && !cantExhaust(s, c))), tr('Kein bereiter Ally'), nxGain, { cant: nxOwn })] };
onEvt('left', (s, d) => {
    if (!isNx(s) || !d.snap) return; const id = d.snap.id;
    if (id === NX_T.UNDER && d.snap.wasCtrl === s.raid.boss) nxUnderstudyGone(s);
    if (id === NX_T.UDK) pushTrig(s, s.raid.boss, id, [{ op: 'call', k: 'E:nxTok', a: { id: NX_T.SDK } }]);
    if (id === NX_T.URID) pushTrig(s, s.raid.boss, id, [{ op: 'call', k: 'E:nxTok', a: { id: NX_T.SRID } }]);
    if (nxSpectral(d.snap) && d.snap.wasCtrl === s.raid.boss) nxGothikCheck(s);
    if (NX_HORSE.includes(id) && nxLive(s, NX_B.FOUR) && !nxHorses(s).length) nxBossDown(s);   // "When all four Horsemen leave play, destroy this card."
    if (id === NX_CAT && d.dest === 'graveyard') L(s, "🐈 Kel'Thuzad: \"No!!! A curse upon you, interlopers! The armies of the Lich King will hunt you down. You will not escape your fate . . .\"", 'log-turn', s.raid.boss);
});
FX[NX_T.UDK] = {}; FX[NX_T.URID] = {}; FX[NX_CAT] = {}; FX[NX_T.CHAMP] = {}; FX[NX_T.GUARD] = {};
const nxSpecCtrl = (s, c, from) => { if (from === s.raid.boss) nxGothikCheck(s); };
FX[NX_T.SDK] = { ctrlChanged: nxSpecCtrl, on: { damaged: (s, c, d) => { if (d.src === c.uid && d.combat && d.amt > 0 && d.tgt) nxE(s, 'nxWhirl', { uid: c.uid, tgt: d.tgt, pid: d.tpid }); } } };
EK.nxWhirl = (s, a) => { const p = getPlayer(s, a.pid); if (p && !p.out) partyOf(p).filter(x => x.uid !== a.tgt).forEach(x => dealDamage(s, { src: a.uid, tgt: x.uid, amt: 1, dt: 'Melee' })); };
FX[NX_T.SRID] = { ctrlChanged: nxSpecCtrl, on: { damaged: (s, c, d) => { if (d.tgt === c.uid && d.amt > 0 && d.src && d.src !== c.uid) nxE(s, 'nxBack', { uid: c.uid, tgt: d.src }); } } };
EK.nxBack = (s, a) => { if (findCharacter(s, a.tgt)) dealDamage(s, { src: a.uid, srcPl: s.raid.boss, tgt: a.tgt, amt: 1, dt: 'Shadow' }); };
FX[NX_T.WARR] = { on: { damaged: (s, c, d) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero') nxE(s, 'nxPlague', { uid: c.uid, tgt: t.uid, n: d.amt }); } } };
EK.nxPlague = (s, a) => oppHeroes(s, s.raid.boss).filter(h => h.uid !== a.tgt).forEach(h => dealDamage(s, { src: a.uid, srcPl: s.raid.boss, tgt: h.uid, amt: a.n, dt: 'Melee' }));
FX[NX_T.SPORE] = { on: { damaged: (s, c, d) => { const src = d.src && findCharacter(s, d.src); if (d.tgt === c.uid && d.amt > 0 && src && isChar(src) && nxFatal(s, c)) nxE(s, 'nxAttachMark', { id: NX_MARK.CREEP, uid: ctrlP(s, src).hero.uid }); } } };
FX[NX_T.WEAV] = { ...resist('Melee'), enter: (s, c, pid) => trig(s, { k: 'nxWeaver', a: {} }) };
// "target non-hero raiding card": alle Karten im Spiel außer Helden – auch Ressourcen (CR 415.8a: die Ressourcenreihe gehört zur Spielzone)
EK.nxWeaver = (s) => { const B = s.raid.boss, res = nxRaiders(s).flatMap(i => getPlayer(s, i).resources.map(r => r.card.uid));
    mustPick(s, B, tr('Soul Weaver: Welche Karte geht auf die Hand ihres Besitzers?'), 'Soul Weaver', [...targetCands(s, B, { ally: true, ability: true, equipment: true, side: 'enemy' }), ...res], 'E:nxWeaverDo', {}, u => res.includes(u) ? 3 : aiTargetValue(s, B, u, true)); };
EK.nxWeaverDo = (s, a, v) => { const l = v && locate(s, v); if (!l) return; if (l.zone !== 'resource') { bounce(s, l.c); return; }
    const p = getPlayer(s, l.pid); p.resources.splice(p.resources.indexOf(l.res), 1); resetInst(l.c); getPlayer(s, l.c.owner || l.pid).hand.push(l.c); L(s, tr`↩ ${l.res.faceUp ? l.c.name : tr('verdeckte Ressource')}`, '', l.pid); evt(s, 'resDestroyed', { pid: l.pid, uid: l.c.uid, left: true }); };
FX[NX_T.ABOM] = { aura: { noProtect: (s, src, sp, att) => !!att && att.uid === src.uid, unprev: (s, src, sp, from) => !!from && from.uid === src.uid } };
FX[NX_T.SOLD] = { enter: (s, c, pid) => trig(s, { k: 'draw', a: { pid, n: 1 } }) };
const nxHorseFx = (id, front, back) => { FX[id] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: c.flipped ? 'back' : 'front', a: { uid: c.uid } }); } }, k: { front, back } }; };
const nxFrom = (s, a, u, n, dt, o = {}) => dealDamage(s, { src: a.uid, srcPl: s.raid.boss, tgt: u, amt: n, dt, ...o });
const nxLeast = (s, u) => -cardValue(s, findCharacter(s, u));
nxHorseFx(36414, (s, a) => { const l = oppAllies(s, s.raid.boss).map(c => c.uid); if (l.length) mustPick(s, nxLeadPid(s), tr("Raid-Leader: Welcher Ally bekommt 5 Feuerschaden (Korth'azz)?"), "Thane Korth'azz", l, 'E:nxFire5', a, u => nxLeast(s, u)); }, (s, a) => oppAllies(s, s.raid.boss).forEach(c => nxFrom(s, a, c.uid, 5, 'Fire')));
EK.nxFire5 = (s, a, v) => { if (v) nxFrom(s, a, v, 5, 'Fire'); };
nxHorseFx(36415, (s) => { const l = [...nxAbils(s), ...oppEquip(s, s.raid.boss)].map(c => c.uid); if (l.length) mustPick(s, nxLeadPid(s), tr('Raid-Leader: Welche Fähigkeit oder Ausrüstung wird aus dem Spiel entfernt (Blaumeux)?'), 'Lady Blaumeux', l, 'E:nxRfg', {}, u => nxLeast(s, u)); }, (s) => [...nxAbils(s), ...oppEquip(s, s.raid.boss)].forEach(c => removeFromGame(s, c)));
EK.nxRfg = (s, a, v) => { const c = v && findCharacter(s, v), nm = c && c.name, pid = c && ctrlOf(s, c); if (c && removeFromGame(s, c)) L(s, tr`${nm} wird aus dem Spiel entfernt.`, 'log-hit', pid); };
nxHorseFx(36416, (s) => nxAsk(s, tr('Raid-Leader: Wer wirft eine zufällige Karte ab (Rivendare)?'), 'Baron Rivendare', nxRaiderOpts(s, i => getPlayer(s, i).hand.length), 'E:nxRandDiscard', { n: 1 }), (s) => nxRaiders(s).forEach(i => nxRandDiscard(s, i, 1)));
function nxRandDiscard(s, pid, n) { const p = getPlayer(s, pid); let k = 0; s._hidden = true; for (; k < n && p.hand.length; k++) { const m = p.hand.length; EK.discardDo(s, {}, p.hand[Math.floor(Math.random() * m)].uid); if (p.hand.length === m) break; } return k; }
EK.nxRandDiscard = (s, a, v) => { if (v) nxRandDiscard(s, v, a.n); };
nxHorseFx(36417, (s, a) => mustPick(s, nxLeadPid(s), tr('Raid-Leader: Welcher Held bekommt 5 heiligen Schaden (Zeliek)?'), 'Sir Zeliek', oppHeroes(s, s.raid.boss).map(h => h.uid), 'E:nxHoly5', a, u => { const h = findCharacter(s, u); return hpOf(s, h) - h.damage; }), (s, a) => oppHeroes(s, s.raid.boss).forEach(h => nxFrom(s, a, h.uid, 5, 'Holy', { unprev: true })));
EK.nxHoly5 = (s, a, v) => { if (v) nxFrom(s, a, v, 5, 'Holy', { unprev: true }); };

// ---------------------------------------------------------------- Main Deck
const nxRaiderModes = ai => (s, pid) => nxRaiders(s).filter(i => !PLAYER_OPT_FILTER.some(f => f(s, i))).map(i => nxPlOpt(s, i, ai ? ai(s, i) : partyOf(getPlayer(s, i)).length));
const nxOppSlot = (label, spec, x = {}) => (s, pid) => [{ label, cands: targetCands(s, pid, { ...spec, side: 'enemy' }), harm: true, ...x }];
FX[nxId(25)] = { slots: (s, pid) => nxRaiders(s).map(i => ({ label: tr`Held oder Ally von ${getPlayer(s, i).hero.name}`, cands: targetCands(s, pid, { char: true, side: 'enemy', filter: c => ctrlOf(s, c) === i }), min: 0, max: 1, harm: true })),
    resolve: (s, it) => (it.targets || []).flat().forEach(u => { const p = ctrlP(s, findCharacter(s, u)); if (p) bossDmg(s, u, Math.max(0, ...partyOf(p).map(c => c.cost || 0)), 'Holy', { unprev: true }); }) };
FX[nxId(26)] = { slots: nxOppSlot(tr('Raider-Held'), { hero: true }), resolve: (s, it) => { it.attachTo = T(it)[0]; },
    on: { damaged: (s, c, d) => { const src = d.src && findCharacter(s, d.src), p = src && isChar(src) ? ctrlP(s, src) : null; if (d.amt > 0 && p && p.hero.uid === c.attachedTo) trig(s, { k: 'destroyOngoing', a: { uid: c.uid } }); } } };
FX[nxId(27)] = { modes: nxRaiderModes((s, i) => getPlayer(s, i).hand.length), resolve: (s, it) => { const p = getPlayer(s, it.mode); if (!p || p.out) return; const n = nxRandDiscard(s, p.id, 3); if (n) bossDmg(s, p.hero.uid, 2 * n, 'Shadow'); } };
FX[nxId(28)] = { slots: (s, pid) => [{ label: tr('Karte auf der Kette'), cands: chainCards(s, x => x.type !== 'Event'), harm: true, ai: u => { const i = s.chain.find(x => x.card && x.card.uid === u); return i && isFoePid(s, i.pl, pid) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0], x = (s.chain || []).find(i => i.card && i.card.uid === u); if (u && interruptUid(s, u) && x) x.interruptTo = 'removed'; } };
FX[nxId(29)] = { resolve: (s, it) => [...oppHeroes(s, it.pl), ...oppAllies(s, it.pl)].forEach(c => bossDmg(s, c.uid, 3, 'Frost', { after: { k: 'E:nxChilled', a: { uid: c.uid } } })) };
EK.nxChilled = (s, a) => { const c = findCharacter(s, a.uid); if (c && a.dealt > 0) addTM(c, { k: 'cantAttack', turn: s.turn }); };
CTRL_ATTACH_IDS.push(nxId(30));
FX[nxId(30)] = { slots: nxOppSlot(tr('Raider-Ally'), { ally: true }), resolve: (s, it) => { it.attachTo = T(it)[0]; }, entered: FX[4078].entered, leave: FX[81].leave,
    powers: [{ key: 'drain', label: tr('1 Schaden auf den Ally legen: Der Boss heilt 1'), cost: 0, canUse: (s, pid, src) => { const t = findCharacter(s, src.attachedTo); return !!t && !nxFatal(s, t) || tr('Kein angehängter Ally'); }, aiSkip: s => nxHero(s).raidGone || !(nxHero(s).damage > 0),
        selfCost: (s, it, src) => putDamage(s, findCharacter(s, src.attachedTo), 1), resolve: s => { const h = nxHero(s); if (!h.raidGone) heal(s, h.uid, h.uid, 1); } }] };
FX[nxId(31)] = { distinct: true, modes: (s, pid) => [['ability', tr('Zwei Fähigkeiten')], ['ally', tr('Zwei Allies')], ['equipment', tr('Zwei Ausrüstungen')]].filter(([k]) => targetCands(s, pid, { [k]: true, side: 'enemy' }).length > 1).map(([v, label]) => ({ label, v, ai: v === 'ally' ? 2 : 1 })),
    canPlay: (s, pid) => ['ability', 'ally', 'equipment'].some(k => targetCands(s, pid, { [k]: true, side: 'enemy' }).length > 1) || tr('Keine zwei passenden Ziele'),
    slots: (s, pid, c, ctx) => { const l = targetCands(s, pid, { [ctx.mode || 'ally']: true, side: 'enemy' }); return [{ label: tr('Zuerst: Diese Karte erschöpfen'), cands: l, harm: true, ai: u => aiTargetValue(s, pid, u, true) * 0.5 - (findCharacter(s, u).exhausted ? 50 : 0) }, { label: tr('Dann: Diese Karte zerstören'), cands: l, harm: true }]; },
    resolve: (s, it) => { const a = T1(s, it, 0), b = T1(s, it, 1); if (!a || a.exhausted) return; exhaust(s, a); if (!a.exhausted) return; addTM(a, { k: 'noReady' }); if (b) destroy(s, b); } };
FX[nxId(32)] = { resolve: (s, it) => nxRaiders(s).forEach(i => nxTurnOne(s, i, 'Locust Swarm', true)) };
// Ein Raider dreht eine seiner offenen Ressourcen um (draw: der Boss zieht dafür eine Karte)
function nxTurnOne(s, pid, src, draw) { const l = getPlayer(s, pid).resources.filter(r => r.faceUp).map(r => r.card.uid); if (l.length) mustPick(s, pid, tr`${src}: Welche offene Ressource drehst du um?`, src, l, 'E:nxTurnRes', { draw }, u => -((findCharacter(s, u) || {}).questCost === undefined ? 2 : 1)); }
EK.nxTurnRes = (s, a, v) => { const l = v && locate(s, v); if (!l || !l.res || !l.res.faceUp) return; turnResDown(s, v); if (a.draw && !l.res.faceUp) drawCards(s, bossP(s), 1); };
// Meteor: der Raid-Leader teilt 15 Feuerschaden auf – Held für Held, der letzte bekommt den Rest
FX[nxId(33)] = { resolve: (s) => q(s, { op: 'call', k: 'E:nxMeteor', a: { left: 15, heroes: oppHeroes(s, s.raid.boss).map(h => h.uid), div: {} } }) };
EK.nxMeteor = (s, a) => {
    const [u, ...rest] = a.heroes, h = u && findCharacter(s, u); if (!u) { for (const k in a.div) if (a.div[k] > 0) bossDmg(s, k, a.div[k], 'Fire', { after: { k: 'E:nxMeteorHit', a: { uid: k } } }); return; }
    if (!rest.length || a.left <= 0 || !h) { EK.nxMeteorSet(s, a, rest.length ? 0 : a.left); return; }
    const rem = x => { const c = findCharacter(s, x); return Math.max(0.5, hpOf(s, c) - (c.damage || 0) - 1); }, share = a.left * rem(u) / a.heroes.reduce((n, x) => n + rem(x), 0);
    nxAsk(s, tr`Meteor: Wie viel der übrigen ${a.left} Feuerschaden nimmt ${h.name}?`, 'Meteor', Array.from({ length: a.left + 1 }, (_, n) => ({ label: tr`${n} Feuerschaden an ${h.name}`, v: n, ai: -Math.abs(n - share) - (n >= hpOf(s, h) - h.damage ? 40 : 0) })), 'E:nxMeteorSet', a, { number: true });
};
EK.nxMeteorSet = (s, a, v) => q(s, { op: 'call', k: 'E:nxMeteor', a: { left: a.left - v, heroes: a.heroes.slice(1), div: { ...a.div, [a.heroes[0]]: v } } });
EK.nxMeteorHit = (s, a) => { const h = findCharacter(s, a.uid), pid = h && ctrlOf(s, h); if (!(a.dealt > 0) || !pid || getPlayer(s, pid).out) return; pushTrig(s, s.raid.boss, nxId(33), [{ op: 'call', k: 'E:nxSacrifice', a: { pid } }]); };
EK.nxSacrifice = (s, a) => { const p = getPlayer(s, a.pid); if (p.out) return; const l = [...p.ongoing, ...p.allies, ...p.hero.weapons, ...p.hero.armors].map(c => c.uid); if (l.length) mustPick(s, a.pid, tr('Meteor: Eigene Fähigkeit, Ally oder Ausrüstung zerstören'), 'Meteor', l, 'E:optDestroy', {}, u => nxLeast(s, u)); };
FX[nxId(34)] = { slots: nxOppSlot(tr('Raider-Held'), { hero: true }), resolve: (s, it) => { const t = T1(s, it); if (!t) return; it.attachTo = t.uid; bossDmg(s, t.uid, 3, 'Melee'); },
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: nxId(34), k: 'fester', a: { uid: c.uid } }); }, healed: (s, c, d) => { const h = findCharacter(s, c.attachedTo); if (d.tgt === c.attachedTo && h && !(h.damage > 0)) trig(s, { k: 'destroyOngoing', a: { uid: c.uid } }); } },
    k: { fester: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'fester', 1); } } };
const nxFissureSlots = (s, pid) => [['ability', tr('Bis zu eine Fähigkeit')], ['ally', tr('Bis zu ein Ally')], ['equipment', tr('Bis zu eine Ausrüstung')]].map(([k, label]) => ({ label, cands: targetCands(s, pid, { [k]: true, side: 'enemy' }), min: 0, max: 1, harm: true }));
FX[nxId(35)] = { slots: nxFissureSlots, distinct: true, resolve: (s, it) => (it.targets || []).flat().forEach(u => EK.nxRfg(s, {}, u)) };
FX[nxId(36)] = { powers: [{ key: 'pain', label: tr('Aktivieren: Ziel hat in diesem Zug Assault 2, sein Kampfschaden ist nicht verhinderbar'), act: true, cost: 0, aiSkip: (s, pid) => s.activePlayer !== pid,
    slots: (s, pid) => [{ label: tr('Eigener Held oder Ally'), cands: targetCands(s, pid, { char: true, side: 'friendly' }), harm: false, side: 'friendly', ai: u => { const c = findCharacter(s, u); return canAttackNow(s, c, me(s, pid)) ? 10 + atkOf(s, c, { attacking: true }) : 0; } }],
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'assault', v: 2, turn: s.turn }); addTM(t, { k: 'nxUnprev', turn: s.turn }); } } }] };
FX[nxId(37)] = { slots: (s, pid) => [{ label: tr('Raider-Held oder -Ally'), cands: targetCands(s, pid, { char: true, side: 'enemy' }), harm: true, ai: u => aiTargetValue(s, pid, u, true) - (nxWrapped(s, findCharacter(s, u)) ? 40 : 0) }], resolve: (s, it) => { it.attachTo = T(it)[0]; },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) nxE(s, 'nxHit', { uid: c.attachedTo, n: 3, dt: 'Nature' }); } } };

// ---------------------------------------------------------------- Events
const nxEv = (num, f) => { FX[nxId(num)] = { noInterrupt: true, ...f }; };
nxEv(41, { slots: (s, pid) => [{ label: tr('Eigener Held oder Ally'), cands: targetCands(s, pid, { char: true, side: 'friendly' }), harm: false, side: 'friendly', ai: u => { const c = findCharacter(s, u); return (canAttackNow(s, c, me(s, pid)) ? 10 : 0) + atkOf(s, c); } }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const c = nxIn(s, NX.CONSTRUCT); addTM(t, { k: 'assault', v: 3, turn: s.turn }); if (c) { addTM(t, { k: 'assault', v: 3, turn: s.turn }); addTM(t, { k: 'noProtectAtt', turn: s.turn }); } L(s, tr`${t.name} hat in diesem Zug Assault ${c ? 6 : 3}.`, '', it.pl); } });
nxEv(42, { modes: nxRaiderModes(), resolve: (s, it) => (nxIn(s, NX.ARACHNID) ? nxRaiders(s) : [it.mode]).forEach(i => EK.nxNoPow(s, {}, i)) });
nxEv(43, { resolve: (s, it) => { const cat = allPl(s).flatMap(p => p.allies).find(a => a.id === NX_CAT), hs = oppHeroes(s, it.pl);
    if (cat) { hs.forEach(h => heal(s, cat.uid, h.uid, 5)); nxRaiders(s).forEach(i => nxDraw(s, i, 1)); } else { nxHeroesDmg(s, 5, 'Melee'); nxRaiders(s).forEach(i => nxDiscard(s, i, 1, "The Cat's Meow")); } } });
nxEv(44, { resolve: (s, it) => { oppHeroes(s, it.pl).forEach(h => { if (!h.flipped) { h.flipped = true; fxEvent(s, { t: 'flip', uid: h.uid, back: true }); L(s, tr`🔄 ${h.name} wird umgedreht.`, '', ctrlOf(s, h)); } }); if (nxIn(s, NX.LAIR)) nxHeroesDmg(s, 5, 'Frost'); } });
nxEv(45, { resolve: (s) => { const l = nxRaiders(s).flatMap(i => getPlayer(s, i).resources.filter(r => r.faceUp).map(r => r.card.uid)); if (l.length) pickN(s, nxLeadPid(s), tr('Raid-Leader: Welche offene Ressource wird umgedreht?'), 'Debacle', l, Math.min(3, l.length), 'E:nxTurnList', {}); } });
EK.nxTurnList = (s, a, list) => (list || []).forEach(u => turnResDown(s, u));
nxEv(46, { modes: nxRaiderModes((s, i) => getPlayer(s, i).hand.length), resolve: (s, it) => { addPE(s, it.mode, { k: 'noCards' }); if (nxIn(s, NX.PLAGUE)) s.raid.nausea[nxSeat(s, it.mode)] = 1; L(s, nxIn(s, NX.PLAGUE) ? tr`${getPlayer(s, it.mode).hero.name} kann in diesem und in seinem nächsten Zug keine Karten spielen.` : tr`${getPlayer(s, it.mode).hero.name} kann in diesem Zug keine Karten spielen.`, '', it.mode); } });
const nxTwo = (src, l1, l2, k, aiMe) => (s) => nxAsk(s, tr('Raid-Leader: Was wählst du?'), src, [{ label: l1, v: 1, ai: nxLeadP(s).out ? -5 : aiMe(s) }, { label: l2, v: 2, ai: 0 }], k);
nxEv(47, { resolve: nxTwo('Fortuitous Gift', tr('Ich ziehe drei Karten'), tr('Jeder Raider zieht eine Karte'), 'E:nxGift', s => 3 - nxRaiders(s).length - 0.5) });
EK.nxGift = (s, a, v) => { if (v === 1) nxDraw(s, nxLeadPid(s), 3); else nxRaiders(s).forEach(i => nxDraw(s, i, 1)); };
nxEv(48, { resolve: nxTwo('Frigid Hopelessness', tr('9 Frostschaden an meinem Helden'), tr('3 Frostschaden an jedem Raider-Helden'), 'E:nxFrigid', s => { const h = nxLeadP(s).hero, m = Math.min(...oppHeroes(s, s.raid.boss).map(x => hpOf(s, x) - x.damage)); return m <= 3 && hpOf(s, h) - h.damage > 12 ? 5 : -5; }) });
EK.nxFrigid = (s, a, v) => { if (v === 1) { const p = nxLeadP(s); if (!p.out) bossDmg(s, p.hero.uid, 9, 'Frost'); } else nxHeroesDmg(s, 3, 'Frost'); };
nxEv(49, { resolve: (s, it) => { addPE(s, it.pl, { k: 'nxBargain' }); L(s, tr('A Grave Bargain: Karten des Bosses kosten in diesem Zug (1) weniger.'), '', it.pl); } });
COST_MODS.push((s, pid) => isNx(s) && isBoss(s, pid) ? -pes(s, pid, 'nxBargain').length : 0);
nxEv(50, { resolve: nxTwo('Hastened Preparation', tr('Ich mache alle meine Ressourcen bereit'), tr('Jeder Raider macht zwei Ressourcen bereit'), 'E:nxHasten', s => { const ex = i => getPlayer(s, i).resources.filter(r => r.exhausted).length; return ex(nxLeadPid(s)) - nxRaiders(s).reduce((n, i) => n + Math.min(2, ex(i)), 0); }) });
EK.nxHasten = (s, a, v) => { const rdy = (p, n) => p.resources.filter(r => r.exhausted).slice(0, n).forEach(r => { r.exhausted = false; }); if (v === 1) rdy(nxLeadP(s), 99); else nxRaiders(s).forEach(i => rdy(getPlayer(s, i), 2)); };
nxEv(51, { resolve: (s, it) => drawCards(s, me(s, it.pl), 3) });
nxEv(52, { modes: nxRaiderModes((s, i) => getPlayer(s, i).hand.length), resolve: (s, it) => { const p = getPlayer(s, it.mode); if (!p || p.out || !p.hand.length) return; s._hidden = true;
    ask(s, { pid: it.pl, prompt: tr`Inevitable Failure: Welche Karte wirft ${p.hero.name} ab?`, src: 'Inevitable Failure', show: p.hand.map(c => c.id), opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: cardHandValue(s, p, c) })), k: 'E:discardDo', a: {}, auto: false }); } });
nxEv(53, { resolve: (s) => { for (const k of ['ability', 'ally', 'equipment']) q(s, { op: 'call', k: 'E:nxDepart', a: { k } }); } });
EK.nxDepart = (s, a) => { const l = (a.k === 'ability' ? nxAbils(s) : a.k === 'ally' ? oppAllies(s, s.raid.boss) : oppEquip(s, s.raid.boss)).map(c => c.uid); const t = { ability: tr('Raid-Leader: Welche Fähigkeit der Raider zerstören?'), ally: tr('Raid-Leader: Welchen Ally der Raider zerstören?'), equipment: tr('Raid-Leader: Welche Ausrüstung der Raider zerstören?') }[a.k];
    if (l.length) mustPick(s, nxLeadPid(s), t, 'Premature Departure', l, 'E:optDestroy', {}, u => nxLeast(s, u)); };
// Punish the Greedy: drei Schritte, Gleichstand entscheidet der Boss-Spieler
nxEv(54, { resolve: (s) => { for (const step of ['hand', 'res', 'hero']) q(s, { op: 'call', k: 'E:nxGreedy', a: { step } }); } });
EK.nxGreedy = (s, a) => { const val = { hand: p => p.hand.length, res: p => p.resources.filter(r => r.faceUp).length, hero: p => -(p.hero.damage || 0) }[a.step], l = nxRaiders(s).map(i => getPlayer(s, i)); if (!l.length) return;
    const top = Math.max(...l.map(val)), t = l.filter(p => val(p) === top); if (a.step !== 'hero' && top <= 0) return;
    const pr = { hand: tr('Punish the Greedy: Gleichstand – wer wirft eine Karte ab?'), res: tr('Punish the Greedy: Gleichstand – wer dreht eine Ressource um?'), hero: tr('Punish the Greedy: Gleichstand – wer bekommt 5 Frostschaden?') }[a.step];
    if (t.length > 1) ask(s, { pid: s.raid.boss, prompt: pr, src: 'Punish the Greedy', opts: t.map(p => nxPlOpt(s, p.id, -(hpOf(s, p.hero) - p.hero.damage))), k: 'E:nxGreedyDo', a }); else EK.nxGreedyDo(s, a, t[0].id); };
EK.nxGreedyDo = (s, a, v) => { if (a.step === 'hand') nxDiscard(s, v, 1, 'Punish the Greedy'); else if (a.step === 'res') nxTurnOne(s, v, 'Punish the Greedy', false); else bossDmg(s, getPlayer(s, v).hero.uid, 5, 'Frost'); };
nxEv(55, { slots: nxOppSlot(tr('Ausrüstung eines Raiders'), { equipment: true }), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const p = ctrlP(s, t), n = t.cost || 0; destroy(s, t); if (nxIn(s, NX.MILITARY) && p && !p.out && n > 0) bossDmg(s, p.hero.uid, n, 'Melee'); } });
nxEv(56, { resolve: (s) => { nxRaiders(s).forEach(i => { const p = getPlayer(s, i); if (gyLocked(s, i) || !p.graveyard.length) return; L(s, tr`${p.graveyard.length} Karten aus dem Friedhof von ${p.hero.name} werden aus dem Spiel entfernt.`, '', i); p.removed.push(...p.graveyard); p.graveyard = []; }); } });
nxEv(57, { resolve: nxTwo('Shadowy Intrusion', tr('Ich werfe drei Karten ab'), tr('Jeder Raider wirft eine Karte ab'), 'E:nxIntrude', s => nxLeadP(s).hand.length ? nxRaiders(s).length - 3 - 0.5 : 5) });
EK.nxIntrude = (s, a, v) => { if (v === 1) { if (!nxLeadP(s).out) nxDiscard(s, nxLeadPid(s), 3, 'Shadowy Intrusion'); } else nxRaiders(s).forEach(i => nxDiscard(s, i, 1, 'Shadowy Intrusion')); };
nxEv(58, { resolve: (s, it) => q(s, { op: 'call', k: 'E:nxTempt', a: { order: [it.pl, ...nxRaiders(s)], got: [] } }) });
EK.nxTempt = (s, a) => { const i = a.order[a.got.length]; if (i !== undefined) { rollD6(s, 'Tempt Your Fate', 'E:nxTemptGot', a); return; }
    const b = a.got[0]; L(s, tr`Tempt Your Fate: Boss ${b}, ${a.order.slice(1).map((p, k) => `${getPlayer(s, p).hero.name} ${a.got[k + 1]}`).join(', ')}`, 'log-turn', a.order[0]);
    a.order.slice(1).forEach((p, k) => { const r = a.got[k + 1]; if (r > b) { const x = s.raid.xturn; x[nxSeat(s, p)] = (x[nxSeat(s, p)] || 0) + 1; } else if (r < b) { s.skip = s.skip || {}; s.skip[p] = (s.skip[p] || 0) + 1; } }); };
EK.nxTemptGot = (s, a) => q(s, { op: 'call', k: 'E:nxTempt', a: { order: a.order, got: [...a.got, a.roll] } });
nxEv(59, { resolve: nxTwo('Timely Respite', tr('Mein Held heilt 6'), tr('Jeder Raider-Held heilt 2'), 'E:nxRespite', s => Math.min(6, nxLeadP(s).hero.damage || 0) - oppHeroes(s, s.raid.boss).reduce((n, h) => n + Math.min(2, h.damage || 0), 0)) });
EK.nxRespite = (s, a, v) => { if (v === 1) { const p = nxLeadP(s); if (!p.out) heal(s, p.hero.uid, p.hero.uid, 6); } else oppHeroes(s, s.raid.boss).forEach(h => heal(s, h.uid, h.uid, 2)); };
nxEv(60, { resolve: (s, it) => { addPE(s, it.pl, { k: 'nxMending' }); L(s, tr('Unholy Mending: Jede Fähigkeit des Bosses heilt in diesem Zug 2.'), '', it.pl); } });
onEvt('cardPlayed', (s, d) => { if (!isNx(s) || d.pid !== s.raid.boss || !d.card || d.card.type !== 'Ability') return; pes(s, d.pid, 'nxMending').forEach(() => pushTrig(s, d.pid, nxId(60), [{ op: 'call', k: 'E:nxMend', a: {} }])); });
EK.nxMend = (s) => { const B = s.raid.boss, h = nxHero(s); mustPick(s, B, tr('Unholy Mending: Wen heilt der Boss um 2?'), 'Unholy Mending', targetCands(s, B, { char: true, side: 'friendly' }), 'E:doHeal', { src: h.uid, amt: 2 }, u => healValue(s, B, u, 2)); };
// Kel'Thuzad-Events: liegen offen in der Ressourcenreihe, "Ongoing: At the end of your turn, …"
for (const id of NX_KT_EVENTS) FX[id] = { noInterrupt: true, resolve: () => {} };
onEvt('endOfTurn', (s, d) => { if (!isNx(s) || d.pid !== s.raid.boss) return; for (const r of bossP(s).resources) if (r.faceUp && r.card && r.card.ktEvent) pushTrig(s, d.pid, r.card.id, [{ op: 'call', k: 'E:nxKtEvent', a: { id: r.card.id } }], r.card.uid); });
EK.nxKtEvent = (s, a) => { const B = s.raid.boss; switch (a.id) {
    case nxId(61): { const h = nxRandHero(s); if (!h) return; bossDmg(s, h.uid, 5, 'Frost'); q(s, { op: 'call', k: 'E:nxAttachMark', a: { id: NX_MARK.FROST, uid: h.uid } }); return; }
    case nxId(62): nxRaiders(s).forEach(i => { const p = getPlayer(s, i), l = p.resources.map(r => r.card.uid); if (l.length) pickN(s, i, tr("Kel'Thuzad's Detonation: Welche eigene Ressource zerstören?"), "Kel'Thuzad's Detonation", l, Math.min(3, l.length), 'E:nxKillRes', {}); }); return;
    case nxId(63): nxFissureSlots(s, B).forEach(sl => { if (sl.cands.length) mayPick(s, B, tr`Kel'Thuzad's Fissure: ${sl.label} aus dem Spiel entfernen?`, "Kel'Thuzad's Fissure", sl.cands, 'E:nxRfg', {}); }); return;
    case nxId(64): nxToken(s, NX_T.GUARD); return;
    case nxId(65): nxHeroesDmg(s, 3, 'Frost'); nxAlliesDmg(s, 3, 'Frost');
} };
EK.nxKillRes = (s, a, list) => (list || []).forEach(u => destroyResource(s, u));

// ---------------------------------------------------------------- KI-Bewertung: was die normale Bewertung nicht sieht
// Ergebnis aus Sicht von pid. r = gut für die Raider
// Bisheriger Schaden an den Bossen (besiegte zählen voll): Die normale Bewertung sieht nur das riesige Restleben aller Bosse (hpReserve),
// ein Treffer war darin fast nichts wert – die Raider griffen lieber gar nicht an und ließen selbst besiegbare Bosse stehen.
// Als Summe statt als Restleben: Der nächste Boss mit voller Gesundheit macht den Sieg nicht wieder schlechter.
const NX_DMG_W = { raid: 4, boss: 1.2, kill: 100 };
function nxDealt(s) {
    const mx = id => id === NX_B.FOUR ? 40 : CARDS[id].hp || 0, sum = l => l.reduce((n, id) => n + mx(id), 0), h = nxHero(s), d = c => Math.min(hpOf(s, c), c.damage || 0);
    const l = NX_ORDER[s.raid.quarter] || [], n = s.raid.cleared.filter(q => q !== s.raid.quarter).reduce((k, q) => k + sum(NX_ORDER[q] || []), 0) + sum(l.slice(0, s.raid.bossIdx));
    if (h.raidGone) return n + (l[s.raid.bossIdx] ? mx(l[s.raid.bossIdx]) : 0);
    return n + (h.id === NX_B.FOUR ? nxHorses(s).reduce((k, c) => k + d(c), 0) : Math.max(0, d(h)));
}
function nxEval(s, pid) {
    const h = nxHero(s), boss = isBoss(s, pid), rs = nxRaiders(s).map(i => getPlayer(s, i)); let r = 0;
    r += 300 * s.raid.cleared.length + NX_DMG_W.kill * s.raid.beaten;                                 // Fortschritt: ein Quarter ist mehr wert als das eigene Feld (der Raid setzt danach zurück)
    if (s.raid.quarter) r += NX_DMG_W[boss ? 'boss' : 'raid'] * nxDealt(s);
    // Mr. Bigglesworth nützt den Raidern (The Cat's Meow: heilen und ziehen statt Schaden und Abwerfen) – ihn zu töten verschwendet Karten und Angriffe
    if (nxTokAll(s, NX_CAT).length) r += s.raid.events && s.raid.events.includes(nxId(43)) ? 14 : 8;
    if (h.raidGone) return boss ? -r : r;
    const own = p => boss ? 1 : p.id === pid ? 1 : 0.6;
    const left = c => Math.max(0, hpOf(s, c) - (c.damage || 0));
    if (NX_CONSP.has(h.id)) { const c = nxQCard(s, NX.CONSTRUCT); if (c && !c.flipped) r -= 4 * ((c.counters || {}).rage || 0) + (h.flipped ? 25 : 0); }
    if (h.id === NX_B.GROB) for (const p of rs) r -= 7 * ((p.hero.counters || {}).poison || 0) * own(p);
    if (h.id === NX_B.ANUB && h.flipped) r -= 6;
    if (h.id === NX_B.FAER && h.flipped) r -= 18;
    if (h.id === NX_B.FAER) for (const p of rs) r += p.allies.filter(a => a.id === NX_T.WORSH).length * (h.flipped ? 14 : 5);
    if (h.id === NX_B.MAEX && h.flipped) r -= 25;
    if (h.id === NX_B.GOTH && h.flipped) r += 12;
    if (h.id === NX_B.FOUR) for (const c of nxHorses(s)) r += nxFatal(s, c) ? 14 : 0;
    if (nxThadLock(s)) r -= 15;                                                            // Stalagg und Feugen müssen fallen (zusammen, sonst holt einer den anderen zurück)
    else if (h.id === NX_B.THAD && !h.flipped) for (const p of rs) r += partyOf(p).length % 2 ? -11 * own(p) : 11 * own(p);   // gerade Zahl: Thaddius nimmt den Schaden
    if (h.id === NX_B.SAPH && h.flipped) for (const p of rs) {                             // vor dem Blizzard: Shelter auf Held und Allies
        if (!((p.hero.counters || {}).shelter > 0)) r -= 60 * own(p);
        for (const a of p.allies) if (!((a.counters || {}).shelter > 0)) r -= (1 + atkOf(s, a) * 1.2 + left(a) * 0.7) * own(p);
    }
    if (h.id === NX_B.KT && h.flipped) for (const p of rs) {                               // 30 Frostschaden am Ende des eigenen Zuges
        if (s.activePlayer === p.id && !pes(s, p.id, 'nxWard').length && s.phase !== 'end') r -= (nxWardCards(s, p.id).length ? 12 : 70) * own(p);
        else if (s.activePlayer !== p.id) r += Math.min(2, [...p.allies, ...p.hero.weapons].filter(nxMelee).length) * 8 * own(p);   // [Melee]-Karten für den nächsten Zug
    }
    for (const p of rs) if (pes(s, p.id, 'nxNoPow').length) r -= 2;
    r -= bossP(s).ongoing.filter(o => o.nxWrap).reduce((n, o) => { const t = findCharacter(s, o.attachedTo); return n + (t ? (t.type === 'Hero' ? 8 : 4 + atkOf(s, t)) : 0) + 1.5 * left(o); }, 0);
    return boss ? -r : r;
}
// Ist ein Boss besiegt, wartet auf der Kette nur noch der Übergang (neuer Boss, zufällige Kel'Thuzad-Allies). Antworten der CPU darauf zählen ohne
// diesen Übergang – sonst bewertete sie zufällige Folgen und schlug dafür sogar auf Allies der Mitspieler ein
function nxCalm(s) { if (!isNx(s) || !nxHero(s).raidGone) return s; const i = (s.chain || []).findIndex(it => (it.steps || []).some(x => x.k === 'E:nxAdvance')); if (i < 0) return s; const c = cloneState(s); c.chain[i].steps = c.chain[i].steps.filter(x => x.k !== 'E:nxAdvance'); return c; }
{ const v0 = respondValue, s0 = respondStayValue; respondValue = (s, pid, act, later, endWin) => v0(nxCalm(s), pid, act, later, endWin); respondStayValue = (s, pid) => s0(nxCalm(s), pid); }
