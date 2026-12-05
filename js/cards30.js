// ============================================================================
// KARTENDATEN – Aftermath Justice (Set aftermath justice, Karten-IDs 29001–29012)
// Erzeugt mit bin/setgen.js aus der Official Card Reference (docs/wow_ocr_110329.txt): Werte, Typzeilen, Regeltexte.
// Das Verhalten jeder Karte steht in js/cardfx30.js (FX[id]).
// ============================================================================
Ar(29001,"Melodious Slippers",2,1,'Cloth','Feet','Ma,Pr,Lo',"At the end of each turn, if you played two or more abilities this turn, draw a card.",{set:66,num:1,rarity:'Epic'});
Ar(29002,"Moccasins of Verdurous Glooms",2,1,'Mail','Feet','Hu,Sh',"When an ally you control exhausts, you may pay (1). If you do, your hero has Assault 1 this turn. (It has +1 ATK on your turn.)",{set:66,num:2,rarity:'Epic'});
Ar(29003,"Rock Furrow Boots",3,3,'Plate','Feet','Dk,Pa,Wa',"When an armor you control prevents damage, you may add a +1 ATK counter to target weapon.",{set:66,num:3,rarity:'Epic'});
Ar(29005,"Floating Web",5,1,'Cloth','Back','Dk,Pa,Wa',"When this armor enters or leaves play, add a +1 [DEF] counter to this and each other armor you control.",{set:66,num:5,rarity:'Epic'});
Ar(29006,"Haunt of Flies",1,1,'Cloth','Back','Dr,Ma,Pr,Sh,Lo',"When this armor prevents damage on an opponent's turn, add a fly counter to it. <p> Remove three fly counters from this armor >>> Put a 2 [Nature] / 1 [Health] Swarm ally token into play with Ferocity and Stealth.",{set:66,num:6,rarity:'Epic'});
Ar(29007,"Heavenly Breeze",2,1,'Cloth','Back','Dr,Pa,Pr,Sh',"At the start of your turn, add a breeze counter to this armor. <p> (2), [Activate], Remove any number of breeze counters from this armor >>> Your hero heals 1 damage from itself for each counter removed this way.",{set:66,num:7,rarity:'Epic'});
Ar(29008,"Viewless Wings",5,1,'Cloth','Back','Dr,Hu,Ro,Sh',"Allies you control have Assault 1 for each ally you control.",{set:66,num:8,rarity:'Epic'});
It(29009,"Crystalline Brimstone Ring",5,'Ring',2,'Dr,Ma,Pr,Sh,Lo',"Eternal <p> If your hero would be destroyed, you may destroy this item instead. If you do, damage on your hero becomes equal to its printed [Health] minus the number of resources you control.",{set:66,num:9,rarity:'Epic'});
It(29010,"Deflecting Brimstone Band",6,'Ring',2,'Dk,Pa,Wa',"If your hero would be dealt damage by an opposing hero or ally, prevent 1 of it and add a stone counter to this item. <p> Your hero has Assault 1 for each stone counter on this item.",{set:66,num:10,rarity:'Epic'});
It(29011,"Soothing Brimstone Circle",4,'Ring',2,'Dr,Pa,Pr,Sh',"[Activate], Exhaust an ally you control >>> You pay (X) less to complete target quest this turn, where X is the cost of that exhausted ally.",{set:66,num:11,rarity:'Epic'});
It(29012,"Splintered Brimstone Seal",6,'Ring',2,'Dr,Hu,Sh',"(4), [Activate] >>> Play target non-Ongoing ability in your graveyard immediately without paying its cost. The next time it would enter a graveyard from anywhere this turn, remove it from the game instead.",{set:66,num:12,rarity:'Epic'});

Ar(29004,"Treads of Fleeting Joy",2,1,'Leather','Feet','Dr,Ro',"If your hero would deal 5 or more combat damage while attacking, it deals that much +5 instead.",{set:66,num:4,rarity:'Epic'});   // von Hand: Typzeile mit Leerzeichen vor dem Komma
// Typzeilen und Texte exakt aus der OCR
const OCR93_aftermath_justice = {
29001:["Equipment—Armor—Cloth, Feet (1), 1 DEF","At the end of each turn, if you played two or more abilities this turn, draw a card."],
29002:["Equipment—Armor—Mail, Feet (1), 1 DEF","When an ally you control exhausts, you may pay (1). If you do, your hero has Assault 1 this turn. (It has +1 ATK on your turn.)"],
29003:["Equipment—Armor—Plate, Feet (1), 3 DEF","When an armor you control prevents damage, you may add a +1 ATK counter to target weapon."],
29005:["Equipment—Armor—Cloth, Back (1), 1 DEF","When this armor enters or leaves play, add a +1 [DEF] counter to this and each other armor you control."],
29006:["Equipment—Armor—Cloth, Back (1), 1 DEF","When this armor prevents damage on an opponent's turn, add a fly counter to it. <p> Remove three fly counters from this armor >>> Put a 2 [Nature] / 1 [Health] Swarm ally token into play with Ferocity and Stealth."],
29007:["Equipment—Armor—Cloth, Back (1), 1 DEF","At the start of your turn, add a breeze counter to this armor. <p> (2), [Activate], Remove any number of breeze counters from this armor >>> Your hero heals 1 damage from itself for each counter removed this way."],
29008:["Equipment—Armor—Cloth, Back (1), 1 DEF","Allies you control have Assault 1 for each ally you control."],
29009:["Equipment—Item, Ring (2)","Eternal <p> If your hero would be destroyed, you may destroy this item instead. If you do, damage on your hero becomes equal to its printed [Health] minus the number of resources you control."],
29010:["Equipment—Item, Ring (2)","If your hero would be dealt damage by an opposing hero or ally, prevent 1 of it and add a stone counter to this item. <p> Your hero has Assault 1 for each stone counter on this item."],
29011:["Equipment—Item, Ring (2)","[Activate], Exhaust an ally you control >>> You pay (X) less to complete target quest this turn, where X is the cost of that exhausted ally."],
29012:["Equipment—Item, Ring (2)","(4), [Activate] >>> Play target non-Ongoing ability in your graveyard immediately without paying its cost. The next time it would enter a graveyard from anywhere this turn, remove it from the game instead."],
29004:["Equipment—Armor—Leather, Feet (1), 1 DEF","If your hero would deal 5 or more combat damage while attacking, it deals that much +5 instead."],
};
Object.assign(OCR, OCR93_aftermath_justice);
applyOCR(OCR93_aftermath_justice);

// ============================================================================ zweites Set dieser Datei
It(29103,"The Innkeeper's Daughter",5,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"This item enters play with a hearth counter on it for each damage on your hero. <p> On your turn: [Activate], Remove all hearth counters from this item and destroy it >>> Damage on your hero becomes equal to the number of hearth counters removed this way.",{set:67,num:3,rarity:'Epic'});
It(29104,"Puzzle Box of Yogg-Saron",7,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"Players play with the top card of their decks revealed. <p> At the start of each player's turn, if the top card of his deck is a master hero, ability, ally, or equipment, he may play it without paying its cost. <p> [Activate] >>> Shuffle target player's deck.",{set:67,num:4,rarity:'Epic'});
It(29105,"Wisp Amulet",4,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"When a non-token ally in your party is destroyed, put a 0 [Nature] / 1 [Health] Wisp ally token into play. <p> Wisps you control have Harmonize.",{set:67,num:5,rarity:'Epic'});
W(29106,"Nifflevar Bearded Axe",4,4,4,'Axe','Melee','Hu,Ro,Sh',"When your hero deals damage with this weapon, you pay (4) less to complete your next quest this turn.",{set:67,num:6,rarity:'Epic'});
A(29107,"Ultramarine Qiraji Battle Tank",4,0,'Melee',5,'Neutral',"Qiraji","","On your turn: [Activate], Remove an ally in your graveyard from the game >>> Put a 2 [Melee] / 2 [Health] Qiraji Monster ally token into play. (Mounts can't attack or be attacked.)",{set:67,num:7,rarity:'Epic',allyTypes:["Qiraji"],monster:true});
It(29109,"Ring of the Boy Emperor",3,'Ring',2,'Dr,Ma,Pr,Sh,Lo',"When this item enters play, name another ability, ally or equipment. <p> At the start of your turn, if you control the named card, put a destiny counter on this item. <p> [Activate], Remove five destiny counters from this item >>> Destroy target hero.",{set:67,num:9,rarity:'Epic'});

A(29101,"Fossilized Hatchling",1,3,'Melee',3,'Neutral',"Fossil Hatchling","","Play only if you have four or more allies in your graveyard.",{set:67,num:1,rarity:'Epic',allyTypes:["Fossil","Hatchling"],monster:true});   // von Hand: Typzeile nicht erkannt
A(29102,"Fossilized Raptor",4,0,'Melee',4,'Neutral',"Fossil Raptor","","You pay (1) less to complete quests for each ally in your graveyard. <p> (Mounts can't attack or be attacked.)",{set:67,num:2,rarity:'Epic',allyTypes:["Fossil","Raptor"],monster:true});   // von Hand
It(29108,"Voodoo Figurine",3,null,0,'Dk,Dr,Hu,Ma,Pa,Pr,Ro,Sh,Lo,Wa',"This ally has +ATK equal to the combined ATK of weapons you control. <p> This ally has +[Health] equal to the combined [DEF] of armor you control.",{set:67,num:8,rarity:'Epic'});   // von Hand: Typzeile "Equipment Ally—Golem, 0 [Melee] / 0 Health" (Kartentyp nicht umsetzbar, CARD_ISSUES)
// Typzeilen und Texte exakt aus der OCR
const OCR94_aftermath_crafted = {
29103:["Equipment—Item","This item enters play with a hearth counter on it for each damage on your hero. <p> On your turn: [Activate], Remove all hearth counters from this item and destroy it >>> Damage on your hero becomes equal to the number of hearth counters removed this way."],
29104:["Equipment—Item","Players play with the top card of their decks revealed. <p> At the start of each player's turn, if the top card of his deck is a master hero, ability, ally, or equipment, he may play it without paying its cost. <p> [Activate] >>> Shuffle target player's deck."],
29105:["Equipment—Item","When a non-token ally in your party is destroyed, put a 0 [Nature] / 1 [Health] Wisp ally token into play. <p> Wisps you control have Harmonize."],
29106:["Equipment—1H Weapon—Axe, Melee (1), 4 [Melee], 4 Strike","When your hero deals damage with this weapon, you pay (4) less to complete your next quest this turn."],
29107:["Monster Ally—Qiraji, Mount (1), 0 [Melee] / 5 Health","On your turn: [Activate], Remove an ally in your graveyard from the game >>> Put a 2 [Melee] / 2 [Health] Qiraji Monster ally token into play. (Mounts can't attack or be attacked.)"],
29109:["Equipment—Item, Ring (2)","When this item enters play, name another ability, ally or equipment. <p> At the start of your turn, if you control the named card, put a destiny counter on this item. <p> [Activate], Remove five destiny counters from this item >>> Destroy target hero."],
29101:["Monster Ally—Fossil Hatchling, 3 [Melee] / 3 Health","Play only if you have four or more allies in your graveyard."],
29102:["Monster Ally—Fossil Raptor, Mount (1), 0 [Melee] / 4 Health","You pay (1) less to complete quests for each ally in your graveyard. <p> (Mounts can't attack or be attacked.)"],
29108:["Equipment Ally—Golem, 0 [Melee] / 0 Health","This ally has +ATK equal to the combined ATK of weapons you control. <p> This ally has +[Health] equal to the combined [DEF] of armor you control."],
};
Object.assign(OCR, OCR94_aftermath_crafted);
applyOCR(OCR94_aftermath_crafted);
