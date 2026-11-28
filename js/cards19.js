// ============================================================================
// KARTENDATEN – Dungeon Treasure (Loot der Dungeon Decks Deadmines / Shadowfang Keep / Scarlet Monastery)
// Set 52 "dungeon treasure", IDs 18001–18060 = 18000 + Kartennummer.
// Tokens: Defias Thug 18101 (Edwin VanCleef), Ashbringer 18102 (Alexandros Mograine), Hound 18103 (Dog Whistle); Ghoul = 11501 (Lord Godfrey).
// Regeltexte nach den gedruckten Karten (nicht in der Card Reference). Verhalten in js/cardfx19.js (FX[id]).
// Treasure Cards sind immer Foil (TREASURE_SETS, cards15.js).
// ============================================================================
(function () {
    const S = 52, B = 18000;
    const o = (num, rarity, x = {}) => ({ set: S, num, rarity, ...x });
    // Fähigkeiten 1–10: neutral (keine Klasse), Ongoing
    const ab = (num, name, cost, text) => Ab(B + num, name, cost, null, null, text, o(num, 'Common', { ongoing: true }));
    ab(1, 'Bestial Instinct', 2, "Ongoing: When a Hunter ally enters play under your control or a friendly player's control, target ally has Ferocity this turn.");
    ab(2, 'Cover of the Light', 1, "Ongoing: When a Paladin ally enters play under your control or a friendly player's control, it heals 3 damage from target hero or ally.");
    ab(3, 'Earthen Guidance', 3, "Ongoing: When a Shaman ally enters play under your control or a friendly player's control, it deals 2 nature damage to target opposing ally.");
    ab(4, "Executioner's Strikes", 3, "Ongoing: When a Warrior ally enters play under your control or a friendly player's control, you may destroy target damaged ally.");
    ab(5, 'Faithful Prayer', 1, "Ongoing: When a Priest ally enters play under your control or a friendly player's control, it heals 1 damage from each friendly hero and ally.");
    ab(6, 'Focused Flames', 3, "Ongoing: When a Mage ally enters play under your control or a friendly player's control, it deals 1 fire damage to each opposing ally.");
    ab(7, 'Hand of Frost', 3, "Ongoing: When a Death Knight ally enters play under your control or a friendly player's control, target hero or ally has Assault 2 this turn.");
    ab(8, 'Nether Blast', 1, "Ongoing: When a Warlock ally enters play under your control or a friendly player's control, your hero deals 1 shadow damage to target opposing hero and heals damage from itself equal to the damage dealt this way.");
    ab(9, 'Poison Tipped', 2, "Ongoing: When a Rogue ally enters play under your control or a friendly player's control, your hero deals 2 nature damage to each opposing hero.");
    ab(10, 'Stargaze', 4, "Ongoing: When a Druid ally enters play under your control or a friendly player's control, target player draws a card.");
    // Allies: A(id, name, cost, atk, atkType, hp, faction, race, class, text, extra)
    const al = (num, name, cost, atk, dt, hp, fac, race, klass, text, rar, x = {}) => A(B + num, name, cost, atk, dt, hp, fac, race, klass, text, o(num, rar, x));
    al(11, 'Bloodfang Berserker', 2, 0, 'Melee', 3, 'Alliance', 'Worgen', 'Warrior', "Ferocity (This ally can attack immediately.) <p> This ally has +2 ATK while attacking a damaged hero or ally.", 'Common', { ferocity: true });
    al(12, 'Crime Scene Alarm-o-Bot', 1, 0, 'Melee', 4, 'Alliance', 'Mechanical', '', "Protector <p> When an opposing hero or ally attacks, you may ready this ally.", 'Common', { protector: true, allyTypes: ['Mechanical', 'Sentry'] });
    al(13, 'Lieutenant Horatio Laine', 3, 4, 'Melee', 2, 'Alliance', 'Human', '', "At the end of your turn, target opponent reveals the top card of his deck. If it's an ally, remove it from the game. If it's a weapon, you may put it into play under your control.", 'Uncommon');
    al(14, 'Packleader Ivar Bloodfang', 6, 3, 'Melee', 6, 'Alliance', 'Worgen', 'Warrior', "Aberration <p> Once per turn: Growl >>> Allies you control have Assault 2 this turn.", 'Uncommon');
    al(15, 'Scarlet Renegade', 1, 1, 'Melee', 2, 'Alliance', 'Human', 'Warrior', "This ally has Assault 1 for each Scarlet Renegade you and other friendly players control (including himself).", 'Common');
    al(16, 'Stormwind Investigator', 2, 3, 'Melee', 2, 'Alliance', 'Human', 'Hunter', "When this ally enters play, you may look at the top card of target player's deck. You may put that card into his graveyard.", 'Common');
    al(17, 'Deathstalker Commander Belmont', 3, 2, 'Melee', 4, 'Horde', 'Undead', 'Rogue', "On your turn: [Activate] >>> Allies you control with cost 4 or less have +2 ATK this turn.", 'Uncommon');
    al(18, 'Forsaken Blightspreader', 2, 1, 'Shadow', 1, 'Horde', 'Undead', 'Warlock', "When this ally deals damage to an opposing ally, destroy that ally.", 'Common');
    al(19, 'Forsaken Royal Dreadguard', 2, 2, 'Melee', 3, 'Horde', 'Undead', 'Rogue', "At the start of your turn, this ally deals 1 melee damage to target hero for each Forsaken Royal Dreadguard you and other friendly players control (including himself).", 'Common');
    al(20, 'High Warlord Cromush', 6, 5, 'Melee', 5, 'Horde', 'Orc', 'Warrior', "Protector (Cromush may exhaust to become the defender when an opposing hero or ally attacks.) <p> While Cromush has exactly 1 remaining [Health], he has Assault 10.", 'Uncommon', { protector: true });
    al(21, 'Kagtha', 3, 2, 'Melee', 4, 'Horde', 'Orc', 'Rogue', "Opposing heroes and allies lose and can't have Elusive and Untargetable.", 'Uncommon');
    al(22, 'Shattered Hand Assassin', 3, 3, 'Melee', 2, 'Horde', 'Orc', 'Rogue', "Stealth <p> When this ally enters play, exhaust target opposing ally. It can't ready during its controller's next ready step.", 'Common', { stealth: true });
    al(23, 'Admiral Ripsnarl', 3, 2, 'Melee', 3, 'Neutral', 'Worgen', 'Rogue', "Ferocity, Stealth <p> At the end of each turn, if Ripsnarl is damaged, you may put him into his owner's hand.", 'Rare', { ferocity: true, stealth: true });
    al(24, 'Alexandros Mograine', 7, 7, 'Holy', 7, 'Neutral', 'Spirit', 'Paladin', "Protector <p> When Alexandros is destroyed, you may put a 6 [Holy] / 0 [Strike] Two-Handed Sword weapon token named Ashbringer into play with Melee (1) and Invincible.", 'Epic', { protector: true });
    al(25, 'Archmage Arugal', 8, 4, 'Shadow', 4, 'Neutral', 'Human', 'Mage', "Elusive <p> When Arugal enters play, gain control of target opposing ally while Arugal remains under your control. <p> While you control that ally, it has +4 / +4.", 'Epic', { elusive: true });
    al(26, 'Baron Ashbury', 4, 1, 'Shadow', 5, 'Neutral', 'Undead', 'Priest', "When Ashbury enters play, he deals shadow damage to each opposing ally equal to that ally's remaining [Health] -1.", 'Rare');
    al(27, 'Edwin VanCleef', 4, 5, 'Melee', 3, 'Neutral', 'Human', 'Rogue', "Stealth, Untargetable <p> When Edwin enters play, put two 1 [Melee] / 1 [Health] Defias Thug ally tokens into play with \"This ally can protect allies with VanCleef in their names.\" <p> When Edwin is destroyed, you may put an ally named Vanessa VanCleef from your hand into play.", 'Epic', { stealth: true, untargetable: true });
    al(28, 'Herod, The Scarlet Champion', 4, 5, 'Melee', 4, 'Neutral', 'Human', 'Warrior', "At the start of your turn, choose one: This turn, Herod has +3 ATK and attacks opposing heroes and allies at random; or Herod attacks normally this turn.", 'Uncommon');
    al(29, 'High Inquisitor Whitemane', 5, 2, 'Holy', 8, 'Neutral', 'Human', 'Priest', "When Whitemane attacks, you may put target ally from your graveyard on top of your deck. She heals damage from your hero equal to the cost of that ally.", 'Rare');
    al(30, 'Lord Godfrey', 6, 2, 'Shadow', 6, 'Neutral', 'Undead', '', "At the start of your turn, put two 3 [Melee] / 3 [Health] Ghoul ally tokens into play. <p> At the end of your turn, Godfrey deals 1 shadow damage to target opposing hero or ally for each Ghoul you control.", 'Epic');
    al(31, 'Mercenary Dominic', 3, 3, 'Melee', 3, 'Neutral', 'Undead', 'Rogue', "Once per turn: (2) >>> Your hero has Assault 2 this turn. (It has +2 ATK on your turn.)", 'Uncommon');
    al(32, 'Scarlet Commander Renault Mograine', 5, 5, 'Holy', 5, 'Neutral', 'Human', 'Paladin', "Protector <p> If Renault would be dealt damage while defending, you may have any amount of it dealt to your hero instead.", 'Epic', { protector: true });
    al(33, 'Vanessa VanCleef', 5, 4, 'Nature', 5, 'Neutral', 'Human', 'Rogue', "Stealth, Untargetable <p> When Vanessa enters play, she may deal 4 nature damage to target exhausted hero or ally.", 'Rare', { stealth: true, untargetable: true });
    al(34, '"Captain" Cookie', 6, 4, 'Nature', 4, 'Neutral', 'Murloc', '', "As Cookie enters play, reveal the top five cards of your deck. Remove all revealed Murlocs from the game and put the rest on the bottom of your deck. <p> Cookie enters play with the printed powers of all Murlocs removed this way.", 'Epic', { monster: true, imgName: 'Captain Cookie' });
    al(35, 'Mining Monkey', 3, 2, 'Melee', 2, 'Neutral', 'Monkey', '', "When this ally enters play, each friendly player may draw a card (including you).", 'Common');
    al(36, 'Prototype Reaper', 3, 1, 'Melee', 1, 'Neutral', 'Mechanical', '', "When this ally enters play, leaves play, exhausts, or readies, it may deal 1 melee damage to target ally.", 'Common', { monster: true, allyTypes: ['Mechanical', 'Reaper'] });
    Ar(B + 37, 'Aegis of the Scarlet Commander', 5, 2, 'Shield', 'Off-Hand', 'Pa,Sh,Wa', "When this armor prevents damage, your hero deals 2 unpreventable holy damage to target opposing hero.", o(37, 'Uncommon'));
})();

const OCR52_dungeon_treasure = {
18001: ['Ability', CARDS[18001].text], 18002: ['Ability', CARDS[18002].text], 18003: ['Ability', CARDS[18003].text], 18004: ['Ability', CARDS[18004].text],
18005: ['Ability', CARDS[18005].text], 18006: ['Ability', CARDS[18006].text], 18007: ['Ability', CARDS[18007].text], 18008: ['Ability', CARDS[18008].text],
18009: ['Ability', CARDS[18009].text], 18010: ['Ability', CARDS[18010].text],
18011: ['Ally—Worgen Warrior, 0 [Melee] / 3 Health', CARDS[18011].text],
18012: ['Ally—Mechanical Sentry, 0 [Melee] / 4 Health', CARDS[18012].text],
18013: ['Ally—Human Investigator, Horatio Laine (1), 4 [Melee] / 2 Health', CARDS[18013].text],
18014: ['Ally—Worgen Warrior, Ivar (1), 3 [Melee] / 6 Health', CARDS[18014].text],
18015: ['Ally—Human Warrior, 1 [Melee] / 2 Health', CARDS[18015].text],
18016: ['Ally—Human Hunter, 3 [Melee] / 2 Health', CARDS[18016].text],
18017: ['Ally—Undead Rogue, Belmont (1), 2 [Melee] / 4 Health', CARDS[18017].text],
18018: ['Ally—Undead Warlock, 1 [Shadow] / 1 Health', CARDS[18018].text],
18019: ['Ally—Undead Rogue, 2 [Melee] / 3 Health', CARDS[18019].text],
18020: ['Ally—Orc Warrior, Cromush (1), 5 [Melee] / 5 Health', CARDS[18020].text],
18021: ['Ally—Orc Rogue, Kagtha (1), 2 [Melee] / 4 Health', CARDS[18021].text],
18022: ['Ally—Orc Rogue, 3 [Melee] / 2 Health', CARDS[18022].text],
18023: ['Ally—Worgen Rogue, Ripsnarl (1), 2 [Melee] / 3 Health', CARDS[18023].text],
18024: ['Ally—Spirit Paladin, Alexandros (1), 7 [Holy] / 7 Health', CARDS[18024].text],
18025: ['Ally—Human Mage, Arugal (1), 4 [Shadow] / 4 Health', CARDS[18025].text],
18026: ['Ally—Undead Priest, Ashbury (1), 1 [Shadow] / 5 Health', CARDS[18026].text],
18027: ['Ally—Human Rogue, Edwin VanCleef (1), 5 [Melee] / 3 Health', CARDS[18027].text],
18028: ['Ally—Human Warrior, Herod (1), 5 [Melee] / 4 Health', CARDS[18028].text],
18029: ['Ally—Human Priest, Whitemane (1), 2 [Holy] / 8 Health', CARDS[18029].text],
18030: ['Ally—Undead Lord, Godfrey (1), 2 [Shadow] / 6 Health', CARDS[18030].text],
18031: ['Ally—Undead Rogue, Mercenary Dominic (1), 3 [Melee] / 3 Health', CARDS[18031].text],
18032: ['Ally—Human Paladin, Renault (1), 5 [Holy] / 5 Health', CARDS[18032].text],
18033: ['Ally—Human Rogue, Vanessa VanCleef (1), 4 [Nature] / 5 Health', CARDS[18033].text],
18034: ['Monster Ally—Murloc Cook, Cookie (1), 4 [Nature] / 4 Health', CARDS[18034].text],
18035: ['Ally—Monkey, 2 [Melee] / 2 Health', CARDS[18035].text],
18036: ['Monster Ally—Mechanical Reaper, 1 [Melee] / 1 Health', CARDS[18036].text],
18037: ['Equipment—Armor—Shield, Off-Hand (1), 2 DEF', CARDS[18037].text],
};
Object.assign(OCR, OCR52_dungeon_treasure);
applyOCR(OCR52_dungeon_treasure);
// Monster (CR 202.4): kein Ally-Typ
CARDS[18034].allyTypes = ['Murloc', 'Cook']; CARDS[18036].allyTypes = ['Mechanical', 'Reaper'];

// ---------------------------------------------------------------- Tokens
Object.assign(CARDS, {
    18101: { id: 18101, name: 'Defias Thug', type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: 'Defias Thug', allyTypes: ['Defias', 'Thug'], text: 'This ally can protect allies with VanCleef in their names.', isToken: true },
    18102: { id: 18102, name: 'Ashbringer', type: 'Weapon', cost: 0, atk: 6, strike: 0, wsub: 'Sword', slot: 'Melee', twoHanded: true, dmgType: 'Holy', limitTags: { Melee: 1 }, text: 'Invincible', isToken: true },
    18103: { id: 18103, name: 'Hound', type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: 'Hound', allyTypes: ['Hound'], text: 'Protector', protector: true, isToken: true },
});

// ---------------------------------------------------------------- Karten 38–60 (Ausrüstung, Quests, Locations)
(function () {
    const S = 52, B = 18000, o = (num, rarity, x = {}) => ({ set: S, num, rarity, ...x });
    Ar(B + 38, 'Chain of the Scarlet Crusade', 6, 5, 'Mail', 'Chest', 'Hu,Sh', "At the start of your turn, add a scarlet counter to this armor. <p> Your hero and allies you control have Assault 1 for each scarlet counter.", o(38, 'Uncommon', { armorSet: true }));
    Ar(B + 39, 'Defias Brotherhood Vest', 2, 1, 'Leather', 'Chest', 'Dr,Ro', "While you control four or more allies, allies you control have Assault 1 and Stealth.", o(39, 'Uncommon'));
    Ar(B + 40, 'Phantom Armor', 3, 6, 'Plate', 'Chest', 'Dk,Pa,Wa', "This armor can prevent only melee ([Melee]) damage.", o(40, 'Common'));
    Ar(B + 41, 'Robes of Arugal', 3, 1, 'Cloth', 'Chest', 'Ma,Pr,Lo', "When an ally enters play under your control or a friendly player's control, it may deal 1 arcane damage to target hero.", o(41, 'Uncommon'));
    It(B + 42, "Deadman's Hand", 2, 'Ring', 2, null, "Allies you control have Assault 1 while an opponent controls more allies than you.", o(42, 'Common'));
    It(B + 43, 'Dog Whistle', 4, 'Trinket', 2, null, "When this item enters play, put a 2 [Melee] / 2 [Health] Hound ally token into play with Protector. <p> On your turn: (4), [Activate] >>> Put a 2 [Melee] / 2 [Health] Hound ally token into play with Protector.", o(43, 'Common'));
    It(B + 44, 'Fel Steed Saddlebags', 2, 'Bag', 5, null, "When you place a resource, if you control exactly four resources, draw a card. <p> When you place a resource, if you control exactly eight resources, destroy this item. If you do, draw a card.", o(44, 'Common'));
    W(B + 45, 'Arced War Axe', 2, 3, 3, 'Axe', 'Melee', 'Dk,Pa,Sh,Wa', "You pay (3) less to strike with this weapon while you control three or more allies.", o(45, 'Uncommon', { twoHanded: true }));
    W(B + 46, "Butcher's Cleaver", 2, 2, 2, 'Axe', 'Melee', 'Dk,Hu,Pa,Ro,Sh,Wa', "This weapon has +2 ATK while your hero is attacking a hero with 15 or more damage.", o(46, 'Common'));
    W(B + 47, 'Buzzer Blade', 3, 2, 1, 'Dagger', 'Melee', 'Ro', "Dual Wield (You can control a second one-handed Melee weapon instead of an Off-Hand equipment. You can strike with a second Melee weapon during the same combat.) <p> When your hero deals fatal damage to an ally while attacking, you may destroy target equipment.", o(47, 'Uncommon'));
    W(B + 48, "Cookie's Tenderizer", 4, 1, 0, 'Mace', 'Melee', 'Dk,Pa,Ro,Sh,Wa', "When your hero deals combat damage to a hero or ally with this weapon, allies you control have +1 ATK while attacking that character this turn.", o(48, 'Common'));
    W(B + 49, 'Emberstone Staff', 4, 1, 4, 'Staff', 'Melee', 'Ma,Pr,Lo', "When you play an ability, you may add an emberstone counter to this weapon. <p> This weapon has +1 ATK and you pay (1) less to strike with it for each emberstone counter on it.", o(49, 'Uncommon', { twoHanded: true }));
    W(B + 50, 'Hand of Righteousness', 3, 1, 1, 'Mace', 'Melee', 'Dr,Pa,Pr,Sh', "(1) >>> Damage that target hero or ally would deal this turn is unpreventable.", o(50, 'Common'));
    W(B + 51, 'Meteor Shard', 2, 1, 1, 'Dagger', 'Melee', 'Ro', "When you strike with this weapon, you may reveal the top card of target opponent's deck. If it's an ability, ally, or equipment with cost 4 or less, this weapon has +3 ATK this turn.", o(51, 'Rare'));
    W(B + 52, "Mograine's Might", 3, 1, 1, 'Mace', 'Melee', 'Dk,Pa,Wa', "When a [Holy] ally enters play under your control, this weapon has +X ATK this turn, where X is that ally's ATK.", o(52, 'Uncommon', { twoHanded: true, dmgType: 'Holy' }));
    W(B + 53, "Odo's Ley Staff", 3, 1, 3, 'Staff', 'Melee', 'Dr,Ma,Pr,Lo', "When you draw a card, your hero heals 1 damage from target hero or ally.", o(53, 'Common', { twoHanded: true }));
    W(B + 54, "Smite's Reaver", 4, 4, 2, 'Axe', 'Melee', 'Dk,Pa,Ro,Sh,Wa', "When you strike with this weapon, you may exhaust target hero or ally. <p> When you strike with this weapon for the first time each turn, you may ready it and your hero at the end of this combat.", o(54, 'Rare'));
    Q(B + 55, 'Battle for the Scarlet Monastery', 'Neutral', 6, "Pay (6) to complete this quest. <p> Reward: Draw a card for each other card you control with Scarlet in its name.", o(55, 'Common'));
    Q(B + 56, 'The Dark Side of the Light', 'Neutral', 5, "Pay (5) to complete this quest. <p> Reward: If you control a [Holy] card, draw a card. If you control a [Shadow] card, draw a card.", o(56, 'Common'));
    Q(B + 57, 'The Defias Kingpin', 'Neutral', 5, "You pay (1) less to complete this quest for each opposing ally in play. <p> On your turn: Pay (5) to complete this quest. <p> Reward: Draw a card.", o(57, 'Common'));
    Loc(B + 58, 'The Deadmines', 'Neutral', "If an ally you controlled was destroyed this turn: [Activate] >>> Draw a card, then discard a card.", o(58, 'Rare'));
    Loc(B + 59, 'Scarlet Monastery', 'Neutral', "(1), [Activate] >>> Target hero or ally that was healed this turn has Assault 2 this turn.", o(59, 'Rare'));
    Loc(B + 60, 'Shadowfang Keep', 'Neutral', "[Activate], Destroy an ally you control >>> You pay (2) less to play your next ally this turn.", o(60, 'Rare'));
})();
const OCR52b_dungeon_treasure = {
18038: ['Equipment—Armor Set—Mail, Chest (1), Wrist (1), Hands (1), Waist (1), Legs (1), Feet (1), 5 DEF', CARDS[18038].text],
18039: ['Equipment—Armor—Leather, Chest (1), 1 DEF', CARDS[18039].text],
18040: ['Equipment—Armor—Plate, Chest (1), 6 DEF', CARDS[18040].text],
18041: ['Equipment—Armor—Cloth, Chest (1), 1 DEF', CARDS[18041].text],
18042: ['Equipment—Item, Ring (2)', CARDS[18042].text],
18043: ['Equipment—Item, Trinket (2)', CARDS[18043].text],
18044: ['Equipment—Item, Bag (5)', CARDS[18044].text],
18045: ['Equipment—2H Weapon—Axe, Melee (1), 3 ATK, 3 Strike', CARDS[18045].text],
18046: ['Equipment—1H Weapon—Axe, Melee (1), 2 ATK, 2 Strike', CARDS[18046].text],
18047: ['Equipment—1H Weapon—Dagger, Melee (1), 2 ATK, 1 Strike', CARDS[18047].text],
18048: ['Equipment—1H Weapon—Mace, Melee (1), 1 ATK, 0 Strike', CARDS[18048].text],
18049: ['Equipment—2H Weapon—Staff, Melee (1), 1 ATK, 4 Strike', CARDS[18049].text],
18050: ['Equipment—1H Weapon—Mace, Melee (1), 1 ATK, 1 Strike', CARDS[18050].text],
18051: ['Equipment—1H Weapon—Dagger, Melee (1), 1 ATK, 1 Strike', CARDS[18051].text],
18052: ['Equipment—2H Weapon—Mace, Melee (1), 1 [Holy] ATK, 1 Strike', CARDS[18052].text],
18053: ['Equipment—2H Weapon—Staff, Melee (1), 1 ATK, 3 Strike', CARDS[18053].text],
18054: ['Equipment—1H Weapon—Axe, Melee (1), 4 ATK, 2 Strike', CARDS[18054].text],
18055: ['Quest', CARDS[18055].text], 18056: ['Quest', CARDS[18056].text], 18057: ['Quest', CARDS[18057].text],
18058: ['Location', CARDS[18058].text], 18059: ['Location', CARDS[18059].text], 18060: ['Location', CARDS[18060].text],
};
Object.assign(OCR, OCR52b_dungeon_treasure);
applyOCR(OCR52b_dungeon_treasure);
