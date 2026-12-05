// ============================================================================
// KARTENDATEN – Timewalkers Justice (Set timewalkers justice, Karten-IDs 28001–28008)
// Erzeugt mit bin/setgen.js aus der Official Card Reference (docs/wow_ocr_110329.txt): Werte, Typzeilen, Regeltexte.
// Das Verhalten jeder Karte steht in js/cardfx29.js (FX[id]).
// ============================================================================
Ar(28001,"Hood of Hidden Flesh",1,1,'Cloth','Head','Ma,Pr,Lo',"When this armor enters play, look at the top three cards of your deck. Remove one from the game face down and put the rest on the bottom of your deck. <p> If you control seven or more resources: [Activate] >>> Put the card you removed this way into your hand.",{set:64,num:1,rarity:'Epic'});
Ar(28002,"Jaw of Repudiation",2,1,'Plate','Head','Dk,Pa,Wa',"(8) >>> Your hero deals 8 melee damage to target hero.",{set:64,num:2,rarity:'Epic'});
Ar(28003,"Nocturnal Gaze",4,1,'Leather','Head','Dr,Ro',"While you have no cards in your hand, your hero has Assault 2.",{set:64,num:3,rarity:'Epic'});
Ar(28004,"Zeherah's Dragonskull Crown",2,1,'Mail','Head','Hu,Sh',"(2) >>> Target ally has Ferocity this turn. <p> (2) >>> Target ally has Assault 1 this turn.",{set:64,num:4,rarity:'Epic'});
It(28005,"Violet Signet of the Archmage",3,'Ring',2,'Dr,Ma,Pa,Pr,Sh,Lo',"(2), [Activate], Turn a face-up resource you control face down >>> Add a charge counter to this item. <p> [Basic] [Activate] >>> You pay (1) less to play your next ability this turn for each charge counter on this item.",{set:64,num:5,rarity:'Epic'});
It(28006,"Violet Signet of the Grand Restorer",6,'Ring',2,'Dr,Pa,Pr,Sh',"[Activate] >>> Put target card from your graveyard on the bottom of your deck. Then, your hero heals damage from itself equal to that card's cost.",{set:64,num:6,rarity:'Epic'});
It(28007,"Violet Signet of the Great Protector",3,'Ring',2,'Dk,Dr,Pa,Wa',"Your hero has Protector. <p> While you control five or more allies, your hero has +12 [Health].",{set:64,num:7,rarity:'Epic'});
It(28008,"Violet Signet of the Master Assassin",6,'Ring',2,'Dr,Hu,Ro,Sh',"[Basic] (X), [Activate], Destroy this item >>> Destroy all abilities, allies, and equipment with cost X..",{set:64,num:8,rarity:'Epic'});

// Typzeilen und Texte exakt aus der OCR
const OCR91_timewalkers_justice = {
28001:["Equipment—Armor—Cloth, Head (1), 1 DEF","When this armor enters play, look at the top three cards of your deck. Remove one from the game face down and put the rest on the bottom of your deck. <p> If you control seven or more resources: [Activate] >>> Put the card you removed this way into your hand."],
28002:["Equipment—Armor—Plate, Head (1), 1 DEF","(8) >>> Your hero deals 8 melee damage to target hero."],
28003:["Equipment—Armor—Leather, Head (1), 1 DEF","While you have no cards in your hand, your hero has Assault 2."],
28004:["Equipment—Armor—Mail, Head (1), 1 DEF","(2) >>> Target ally has Ferocity this turn. <p> (2) >>> Target ally has Assault 1 this turn."],
28005:["Equipment—Item, Ring (2)","(2), [Activate], Turn a face-up resource you control face down >>> Add a charge counter to this item. <p> [Basic] [Activate] >>> You pay (1) less to play your next ability this turn for each charge counter on this item."],
28006:["Equipment—Item, Ring (2)","[Activate] >>> Put target card from your graveyard on the bottom of your deck. Then, your hero heals damage from itself equal to that card's cost."],
28007:["Equipment—Item, Ring (2)","Your hero has Protector. <p> While you control five or more allies, your hero has +12 [Health]."],
28008:["Equipment—Item, Ring (2)","[Basic] (X), [Activate], Destroy this item >>> Destroy all abilities, allies, and equipment with cost X.."],
};
Object.assign(OCR, OCR91_timewalkers_justice);
applyOCR(OCR91_timewalkers_justice);

// ============================================================================ zweites Set dieser Datei
It(28101,"Druid and Priest Statue Set",3,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"[Basic] (X), [Activate], Destroy this item >>> Put an X [Nature] / X [Health] Wisp ally token into play with Mend X and Protector.",{set:65,num:1,rarity:'Epic'});
It(28102,"Kaldorei Wind Chimes",1,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"This item enters play with three chime counters. <p> [Basic] [Activate], Remove a chime counter from this item, choose a [Horde] or [Alliance] race >>> Your hero heals 1 damage from itself for each ally you control of the chosen race.",{set:65,num:2,rarity:'Epic'});
It(28103,"Tyrande's Favorite Doll",1,'Trinket',2,'Dr,Ma,Pa,Pr,Sh,Lo',"When this item enters play, name a card. <p> Friendly players pay (1) less to play cards with that name, to a minimum of (1).",{set:65,num:3,rarity:'Epic'});
Ar(28104,"Headdress of the First Shaman",6,1,'Mail','Head','Hu,Sh',"At the start of your turn, choose one of the following and put it into play: 2 [Fire] / 1 [Health] Fire Elemental ally token, 2 [Melee] / 1 [Health] Earth Elemental ally token, 2 [Nature] / 1 [Health] Air Elemental ally token, or 2 [Frost] / 1 [Health] Water Elemental ally token. <p> While you control a [Fire], a [Frost], a [Melee], and a [Nature] ally, your hero has Assault 8.",{set:65,num:4,rarity:'Epic'});
It(28105,"Arrival of the Naaru",4,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"Exhaust an ally you control >>> Add a meditation counter to this item. <p> While this item has five or more meditation counters: [Basic] [Activate], Destroy this item >>> Put a 5 [Holy] / 5 [Health] Naaru ally token into play with Absorb and Protector.",{set:65,num:5,rarity:'Epic'});

It(28106,"The Last Relic of Argus",2,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"You pay (1) less to complete quests. <p> When you complete a quest, your hero heals 3 damage from itself.",{set:65,num:6,rarity:'Epic'});   // von Hand: Typzeile in der OCR umbrochen
// Typzeilen und Texte exakt aus der OCR
const OCR92_timewalkers_crafted = {
28101:["Equipment—Item","[Basic] (X), [Activate], Destroy this item >>> Put an X [Nature] / X [Health] Wisp ally token into play with Mend X and Protector."],
28102:["Equipment—Item","This item enters play with three chime counters. <p> [Basic] [Activate], Remove a chime counter from this item, choose a [Horde] or [Alliance] race >>> Your hero heals 1 damage from itself for each ally you control of the chosen race."],
28103:["Equipment—Item, Trinket (2)","When this item enters play, name a card. <p> Friendly players pay (1) less to play cards with that name, to a minimum of (1)."],
28104:["Equipment—Armor—Mail, Head (1), 1 DEF","At the start of your turn, choose one of the following and put it into play: 2 [Fire] / 1 [Health] Fire Elemental ally token, 2 [Melee] / 1 [Health] Earth Elemental ally token, 2 [Nature] / 1 [Health] Air Elemental ally token, or 2 [Frost] / 1 [Health] Water Elemental ally token. <p> While you control a [Fire], a [Frost], a [Melee], and a [Nature] ally, your hero has Assault 8."],
28105:["Equipment—Item","Exhaust an ally you control >>> Add a meditation counter to this item. <p> While this item has five or more meditation counters: [Basic] [Activate], Destroy this item >>> Put a 5 [Holy] / 5 [Health] Naaru ally token into play with Absorb and Protector."],
28106:["Equipment—Item","You pay (1) less to complete quests. <p> When you complete a quest, your hero heals 3 damage from itself."],
};
Object.assign(OCR, OCR92_timewalkers_crafted);
applyOCR(OCR92_timewalkers_crafted);
