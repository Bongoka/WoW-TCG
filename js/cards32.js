// ============================================================================
// KARTENDATEN – Helden-Decks 2011 (Hogger, Murkdeep, Jaina, Elderlimb, Sylvanas; Sets 88–92, je Deck ein Set; ID = 31000 + 100·Deck + Nummer)
// Erzeugt mit bin/setgen.js aus der Official Card Reference 2013 (docs/wow_ocr_130305.txt). Nur die neuen Karten –
// die übrigen Deck-Karten sind Nachdrucke. Jaina: verirrtes Anführungszeichen nach „face down.“ aus der OCR entfernt.
// Das Verhalten jeder Karte steht in js/cardfx32.js (FX[id]).
// ============================================================================
H(31001,"Hogger",30,'Warrior','Neutral',null,"[Front]: (5) >>> Flip Hogger face down. [Back]: Summon Minion: At the start of your turn, put a 1 [Melee] / 1 [Health] Gnoll Monster ally token into play. Deckbuilding: You can't put [Horde] or [Alliance] cards in your deck."); Object.assign(CARDS[31001],{set:88,num:1,rarity:'Hero',monster:true});
A(31016,"Muzzle",3,4,'Melee',3,'Neutral',"Gnoll","Warrior","",{set:88,num:16,rarity:'Common',allyTypes:["Gnoll","Warrior"],monster:true});
H(31101,"Murkdeep",28,'Shaman','Neutral',null,"[Front]: (4) >>> Flip Murkdeep face down. [Back]: RwlRwlRwl!: When a Murloc ally enters play under your control, Murkdeep deals 1 nature damage to target opposing hero and heals 1 damage from himself. Deckbuilding: You can't put [Horde] or [Alliance] cards in your deck."); Object.assign(CARDS[31101],{set:89,num:1,rarity:'Hero',monster:true});
H(31201,"Jaina Proudmoore",25,'Mage','Alliance',null,"[Front]: Pay (3) >>> Flip Jaina face down. [Back]: Frost Focus: If Jaina would deal [(Frost)] damage to an opposing hero or ally, she deals that much +1 instead."); Object.assign(CARDS[31201],{set:90,num:1,rarity:'Hero'});
H(31301,"Elderlimb",27,'Druid','Neutral',null,"[Front]: (4) >>> Flip Elderlimb face down. [Back]: Ancient's Lore: At the start of your turn, Elderlimb heals 4 damage from himself if you control a Treant. Deckbuilding: You can't put [Horde] or [Alliance] cards in your deck."); Object.assign(CARDS[31301],{set:91,num:1,rarity:'Hero',monster:true});
H(31401,"Dark Lady Sylvanas Windrunner",28,'Hunter','Horde',null,"[Front]: (5) >>> Flip Sylvanas face down. [Back]: Song of Sylvanas: Sylvanas and allies you control have Assault 1. (They have +1 ATK on your turn.)"); Object.assign(CARDS[31401],{set:92,num:1,rarity:'Hero'});

// Typzeilen und Texte exakt aus der OCR
const OCR32_herodecks = {
31001:["Monster Hero—Gnoll Warrior, 30 Health","[Front]: (5) >>> Flip Hogger face down. [Back]: Summon Minion: At the start of your turn, put a 1 [Melee] / 1 [Health] Gnoll Monster ally token into play. Deckbuilding: You can't put [Horde] or [Alliance] cards in your deck."],
31016:["Monster Ally—Gnoll Warrior, 4 [Melee] / 3 Health",""],
31101:["Monster Hero—Murloc Shaman, 28 Health","[Front]: (4) >>> Flip Murkdeep face down. [Back]: RwlRwlRwl!: When a Murloc ally enters play under your control, Murkdeep deals 1 nature damage to target opposing hero and heals 1 damage from himself. Deckbuilding: You can't put [Horde] or [Alliance] cards in your deck."],
31201:["Hero—Human Mage, 25 Health","[Front]: Pay (3) >>> Flip Jaina face down. [Back]: Frost Focus: If Jaina would deal [(Frost)] damage to an opposing hero or ally, she deals that much +1 instead."],
31301:["Monster Hero—Ancient Druid, 27 Health","[Front]: (4) >>> Flip Elderlimb face down. [Back]: Ancient's Lore: At the start of your turn, Elderlimb heals 4 damage from himself if you control a Treant. Deckbuilding: You can't put [Horde] or [Alliance] cards in your deck."],
31401:["Hero—Undead Hunter, 28 Health","[Front]: (5) >>> Flip Sylvanas face down. [Back]: Song of Sylvanas: Sylvanas and allies you control have Assault 1. (They have +1 ATK on your turn.)"],
};
Object.assign(OCR, OCR32_herodecks);
applyOCR(OCR32_herodecks);
