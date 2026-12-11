// ============================================================================
// VERHALTEN – Throne (Set throne, Karten-IDs 21001–21263)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_throne.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    21501: { id: 21501, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Fama'sin the Lifeseer, Boundless Wild, Fungal Growth
    21502: { id: 21502, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Ghoulmaster Kalisa, Deathbringer Kor'ush, Death's Duo
    21503: { id: 21503, name: "Fungal Behemoth", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Fungal Behemoth", allyTypes: ["Fungal","Behemoth"], text: "", isToken: true },   // Fungal Growth
    21504: { id: 21504, name: "Demon Skull", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Shadow', faction: 'Neutral', race: "Demon Skull", allyTypes: ["Demon","Skull"], text: "", monster: true, isToken: true },   // Nether Balance
    21505: { id: 21505, name: "Peasant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Peasant", allyTypes: ["Peasant"], text: "", isToken: true },   // Militia Commander Balor
    21506: { id: 21506, name: "Mazu'kon", type: 'Ally', cost: 0, atk: 6, hp: 6, atkType: 'Nature', faction: 'Horde', race: "Troll", allyClass: 'Shaman', allyTypes: ["Troll","Shaman"], text: "Ferocity", ferocity: true, isToken: true },   // Mazu'kon
    21508: { id: 21508, name: "Air Totem", type: 'Ally', cost: 0, atk: 0, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Totem", allyTypes: ["Totem"], text: "", isToken: true },   // Erunak Stonespeaker
    21509: { id: 21509, name: "Earth Totem", type: 'Ally', cost: 0, atk: 0, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Totem", allyTypes: ["Totem"], text: "", isToken: true },   // Erunak Stonespeaker
    21510: { id: 21510, name: "Fire Totem", type: 'Ally', cost: 0, atk: 0, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Totem", allyTypes: ["Totem"], text: "", isToken: true },   // Erunak Stonespeaker
    21511: { id: 21511, name: "Water Totem", type: 'Ally', cost: 0, atk: 0, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Totem", allyTypes: ["Totem"], text: "", isToken: true },   // Erunak Stonespeaker
    21512: { id: 21512, name: "Class Token", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "", allyTypes: [], text: "", isToken: true },   // Shroud of Cooperation (Klasse beim Erzeugen)
    21507: { id: 21507, name: "Crab", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Crab", allyTypes: ["Crab"], text: "", monster: true, isToken: true },   // Crabbyfin
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[21057] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { { const t = T1(s, it, 0); if (t) exhaust(s, t); } drawCards(s, me(s, it.pl), 1); } };   // Hammer of the Zealot: Exhaust target ally. Draw a card.
FX[21100] = {};   // Burdok Brewshot
FX[21101] = {};   // Corin Stallnorth
FX[21104] = {};   // Dradam Chillblade: Protector (This ally may exhaust to become the defender when an opposi
FX[21113] = {};   // Hunrik Blackiron
FX[21116] = {};   // Kara Vesstal
FX[21119] = {};   // Larrisa Valorshield: Protector (This ally may exhaust to become the defender when an opposi
FX[21127] = {};   // Shaylith Swiftblade: Elusive (This ally can't be attacked.)
FX[21128] = {};   // Tallie Sprinklelight: Mend 1 (At the start of your turn, this ally may heal 1 damage from ta
FX[21142] = {};   // Asoren Darksnout: Protector (This ally may exhaust to become the defender when an opposi
FX[21146] = {};   // Draga'zal
FX[21149] = {};   // Hesawa Stormwalker
FX[21154] = {};   // Jumahko Thundersky: Protector (This ally may exhaust to become the defender when an opposi
FX[21156] = {};   // Kazbaz: Protector (This ally may exhaust to become the defender when an opposi
FX[21168] = {};   // Samantha Galvington
FX[21169] = {};   // Shala'zum: Protector (This ally may exhaust to become the defender when an opposi
FX[21177] = {};   // Gilblin Bully: Protector (This ally may exhaust to become the defender when an opposi
FX[21188] = {};   // Murloc Coastrunner
FX[21194] = {};   // Drugush the Crusher
FX[21208] = {};   // Naz'jar Myrmidon: Protector (This ally may exhaust to become the defender when an opposi
FX[21226] = {};   // Wentletrap Vest
FX[21250] = {};   // Lightning Whelk Axe

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    21001: 'Noch nicht umgesetzt (setgen).',   // Anaka the Light's Bulwark
    21002: 'Noch nicht umgesetzt (setgen).',   // Barathex, Undeath's Hand
    21003: 'Noch nicht umgesetzt (setgen).',   // High Magus Olvek
    21004: 'Noch nicht umgesetzt (setgen).',   // Janvaru the Thunderspeaker
    21005: 'Noch nicht umgesetzt (setgen).',   // Master Sniper Simon McKey
    21006: 'Noch nicht umgesetzt (setgen).',   // Sana the Black Blade
    21007: 'Noch nicht umgesetzt (setgen).',   // Skodis the Nethertwister
    21008: 'Noch nicht umgesetzt (setgen).',   // Steelguard Adamson
    21009: 'Noch nicht umgesetzt (setgen).',   // Tinker Priest Cassie
    21010: 'Noch nicht umgesetzt (setgen).',   // Wildseer Varel
    21011: 'Noch nicht umgesetzt (setgen).',   // Drazul the Molten
    21012: 'Noch nicht umgesetzt (setgen).',   // Fama'sin the Lifeseer
    21013: 'Noch nicht umgesetzt (setgen).',   // Gaxtro, Bilgewater Marksman
    21014: 'Noch nicht umgesetzt (setgen).',   // Ghoulmaster Kalisa
    21015: 'Noch nicht umgesetzt (setgen).',   // High Priestess Neeri
    21016: 'Noch nicht umgesetzt (setgen).',   // Jak the Bilgewater Bruiser
    21017: 'Noch nicht umgesetzt (setgen).',   // Joleera
    21018: 'Noch nicht umgesetzt (setgen).',   // Rohashu, Zealot of the Sun
    21019: 'Noch nicht umgesetzt (setgen).',   // Samaku, Hand of the Tempest
    21020: 'Noch nicht umgesetzt (setgen).',   // Voidbringer Jindal'an
    21021: 'Noch nicht umgesetzt (setgen).',   // Deathbringer Kor'ush
    21022: 'Noch nicht umgesetzt (setgen).',   // Grglmrgl
    21023: 'Noch nicht umgesetzt (setgen).',   // Lady Sira'kess
    21024: 'Noch nicht umgesetzt (setgen).',   // Rawrbrgle
    21025: 'Noch nicht umgesetzt (setgen).',   // Neptulon
    21026: 'Noch nicht umgesetzt (setgen).',   // Brittle Bones
    21027: 'Noch nicht umgesetzt (setgen).',   // Claws of the Dead
    21028: 'Noch nicht umgesetzt (setgen).',   // Death's Duo
    21029: 'Noch nicht umgesetzt (setgen).',   // Infestation
    21030: 'Noch nicht umgesetzt (setgen).',   // Monstrous Essence
    21031: 'Noch nicht umgesetzt (setgen).',   // Plagued Mind
    21032: 'Noch nicht umgesetzt (setgen).',   // Skullchewer
    21033: 'Noch nicht umgesetzt (setgen).',   // Boundless Wild
    21034: 'Noch nicht umgesetzt (setgen).',   // Fungal Growth
    21035: 'Noch nicht umgesetzt (setgen).',   // Mark of Goldrinn
    21036: 'Noch nicht umgesetzt (setgen).',   // Stalwart Bear Form
    21037: 'Noch nicht umgesetzt (setgen).',   // Verdant Boon
    21038: 'Noch nicht umgesetzt (setgen).',   // Wild Roots
    21039: 'Noch nicht umgesetzt (setgen).',   // Bestial Revival
    21040: 'Noch nicht umgesetzt (setgen).',   // Chompers
    21041: 'Noch nicht umgesetzt (setgen).',   // Clamps
    21042: 'Noch nicht umgesetzt (setgen).',   // Concussive Barrage
    21043: 'Noch nicht umgesetzt (setgen).',   // Monstrous Mark
    21044: 'Noch nicht umgesetzt (setgen).',   // Roar of the Beast
    21045: 'Noch nicht umgesetzt (setgen).',   // Track Enemy
    21046: 'Noch nicht umgesetzt (setgen).',   // Char
    21047: 'Noch nicht umgesetzt (setgen).',   // Focus Magic
    21048: 'Noch nicht umgesetzt (setgen).',   // Glacial Tomb
    21049: 'Noch nicht umgesetzt (setgen).',   // Molten Scorch
    21050: 'Noch nicht umgesetzt (setgen).',   // Monstrous Frostbolt Volley
    21051: 'Noch nicht umgesetzt (setgen).',   // Touch of Brilliance
    21052: 'Noch nicht umgesetzt (setgen).',   // Vortex
    21053: 'Noch nicht umgesetzt (setgen).',   // Blessing of the Light
    21054: 'Noch nicht umgesetzt (setgen).',   // Blessing of the Righteous
    21055: 'Noch nicht umgesetzt (setgen).',   // Boundless Might
    21056: 'Noch nicht umgesetzt (setgen).',   // Grand Crusader
    21058: 'Noch nicht umgesetzt (setgen).',   // Righteous Cleanse
    21059: 'Noch nicht umgesetzt (setgen).',   // Boundless Shadows
    21060: 'Noch nicht umgesetzt (setgen).',   // Chakra
    21061: 'Noch nicht umgesetzt (setgen).',   // Power Word: Purity
    21062: 'Noch nicht umgesetzt (setgen).',   // Power Word: Vitality
    21063: 'Noch nicht umgesetzt (setgen).',   // Psychic Screech
    21064: 'Noch nicht umgesetzt (setgen).',   // Tendrils of Darkness
    21065: 'Noch nicht umgesetzt (setgen).',   // Disorienting Blow
    21066: 'Noch nicht umgesetzt (setgen).',   // Distraction Technique
    21067: 'Noch nicht umgesetzt (setgen).',   // Poison Bomb
    21068: 'Noch nicht umgesetzt (setgen).',   // Seeping Poison
    21069: 'Noch nicht umgesetzt (setgen).',   // Vendetta
    21070: 'Noch nicht umgesetzt (setgen).',   // Boundless Life
    21071: 'Noch nicht umgesetzt (setgen).',   // Earthen Might
    21072: 'Noch nicht umgesetzt (setgen).',   // Lava Shock
    21073: 'Noch nicht umgesetzt (setgen).',   // Shock of the Elements
    21074: 'Noch nicht umgesetzt (setgen).',   // Spark of Life
    21075: 'Noch nicht umgesetzt (setgen).',   // Windguard Totem
    21076: 'Noch nicht umgesetzt (setgen).',   // Fel Summon
    21077: 'Noch nicht umgesetzt (setgen).',   // Grimnar
    21078: 'Noch nicht umgesetzt (setgen).',   // Hellisa
    21079: 'Noch nicht umgesetzt (setgen).',   // Nether Balance
    21080: 'Noch nicht umgesetzt (setgen).',   // Soul Cleave
    21081: 'Noch nicht umgesetzt (setgen).',   // Soul Swap
    21082: 'Noch nicht umgesetzt (setgen).',   // Armsman
    21083: 'Noch nicht umgesetzt (setgen).',   // Augment Steel
    21084: 'Noch nicht umgesetzt (setgen).',   // Bloodsurge
    21085: 'Noch nicht umgesetzt (setgen).',   // Furious Strike
    21086: 'Noch nicht umgesetzt (setgen).',   // Monstrous Cleave
    21087: 'Noch nicht umgesetzt (setgen).',   // Rallying Swarm
    21088: 'Noch nicht umgesetzt (setgen).',   // Monstrous Strike
    21089: 'Noch nicht umgesetzt (setgen).',   // Monstrous Upheaval
    21090: 'Noch nicht umgesetzt (setgen).',   // RwlRwlRwlRwl!
    21091: 'Noch nicht umgesetzt (setgen).',   // Unleash the Swarm!
    21092: 'Noch nicht umgesetzt (setgen).',   // Face of Fear
    21093: 'Noch nicht umgesetzt (setgen).',   // Rallying Cry of the Dragonslayer
    21094: 'Noch nicht umgesetzt (setgen).',   // Strength of Will
    21095: 'Noch nicht umgesetzt (setgen).',   // Surge of Power
    21096: 'Noch nicht umgesetzt (setgen).',   // Arcanomage Misti
    21097: 'Noch nicht umgesetzt (setgen).',   // Ardon Almaster
    21098: 'Noch nicht umgesetzt (setgen).',   // Balrak Stoutstone
    21099: 'Noch nicht umgesetzt (setgen).',   // Braeo Darkpaw
    21102: 'Noch nicht umgesetzt (setgen).',   // Dastrin Bowman
    21103: 'Noch nicht umgesetzt (setgen).',   // Davius, Herald of Nature
    21105: 'Noch nicht umgesetzt (setgen).',   // Dulvar, Hand of the Light
    21106: 'Noch nicht umgesetzt (setgen).',   // Evaax, Herald of Death
    21107: 'Noch nicht umgesetzt (setgen).',   // Faenis the Tranquil
    21108: 'Noch nicht umgesetzt (setgen).',   // Faithseer Jasmina
    21109: 'Noch nicht umgesetzt (setgen).',   // Fumdol Mountainfrost
    21110: 'Noch nicht umgesetzt (setgen).',   // Funken Fusemissile
    21111: 'Noch nicht umgesetzt (setgen).',   // Grumdak, Herald of the Hunt
    21112: 'Noch nicht umgesetzt (setgen).',   // Hadrack the Devoted
    21114: 'Noch nicht umgesetzt (setgen).',   // Jaema, Herald of the Light
    21115: 'Noch nicht umgesetzt (setgen).',   // Kaelon, Herald of the Flame
    21117: 'Noch nicht umgesetzt (setgen).',   // Kieron the Loaner
    21118: 'Noch nicht umgesetzt (setgen).',   // Laetho Moonbranch
    21120: 'Noch nicht umgesetzt (setgen).',   // Lodur, Herald of the Elements
    21121: 'Noch nicht umgesetzt (setgen).',   // Malar Silverfrost
    21122: 'Noch nicht umgesetzt (setgen).',   // Maloc, Herald of Trickery
    21123: 'Noch nicht umgesetzt (setgen).',   // Mekkatorque, King of the Gnomes
    21124: 'Noch nicht umgesetzt (setgen).',   // Militia Commander Balor
    21125: 'Noch nicht umgesetzt (setgen).',   // Sebastian Malak
    21126: 'Noch nicht umgesetzt (setgen).',   // Shanla, Herald of Faith
    21129: 'Noch nicht umgesetzt (setgen).',   // Trista, Herald of the Fel
    21130: 'Noch nicht umgesetzt (setgen).',   // Vaakia
    21131: 'Noch nicht umgesetzt (setgen).',   // Valak the Vortex
    21132: 'Noch nicht umgesetzt (setgen).',   // Vandos, Herald of War
    21133: 'Noch nicht umgesetzt (setgen).',   // Vindicator Saaris
    21134: 'Noch nicht umgesetzt (setgen).',   // Wuzlo Grindergear
    21135: 'Noch nicht umgesetzt (setgen).',   // Xuurvis
    21136: 'Noch nicht umgesetzt (setgen).',   // Zintix the Frostbringer
    21137: 'Noch nicht umgesetzt (setgen).',   // Akasi, Herald of Nature
    21138: 'Noch nicht umgesetzt (setgen).',   // Alana the Woebringer
    21139: 'Noch nicht umgesetzt (setgen).',   // Alethia Brightsong
    21140: 'Noch nicht umgesetzt (setgen).',   // Amano, Herald of the Sun
    21141: 'Noch nicht umgesetzt (setgen).',   // Anastina, Herald of the Fel
    21143: 'Noch nicht umgesetzt (setgen).',   // Baxtan, Herald of the Flame
    21144: 'Noch nicht umgesetzt (setgen).',   // Daroka Venomfist
    21145: 'Noch nicht umgesetzt (setgen).',   // Deatheater Stroud
    21147: 'Noch nicht umgesetzt (setgen).',   // Eralysa Sunshot
    21148: 'Noch nicht umgesetzt (setgen).',   // Hagtrix the Mindsifter
    21150: 'Noch nicht umgesetzt (setgen).',   // Izzy Quizfiz
    21151: 'Noch nicht umgesetzt (setgen).',   // Jagrok, Herald of Trickery
    21152: 'Noch nicht umgesetzt (setgen).',   // Jaron, Herald of the Hunt
    21153: 'Noch nicht umgesetzt (setgen).',   // Jex'ali
    21155: 'Noch nicht umgesetzt (setgen).',   // Kalam'ti
    21157: 'Noch nicht umgesetzt (setgen).',   // Kelena Ashford, 3 Horde
    21158: 'Noch nicht umgesetzt (setgen).',   // Kinza, Mistress of the Elements
    21159: 'Noch nicht umgesetzt (setgen).',   // Krezza the Explosive
    21160: 'Noch nicht umgesetzt (setgen).',   // Kromdar, Herald of War
    21161: 'Noch nicht umgesetzt (setgen).',   // Lordann the Bloodreaver
    21162: 'Noch nicht umgesetzt (setgen).',   // Mazu'kon
    21163: 'Noch nicht umgesetzt (setgen).',   // Moro Wildmesa
    21164: 'Noch nicht umgesetzt (setgen).',   // Nazuk Darkblood
    21165: 'Noch nicht umgesetzt (setgen).',   // Parexia, Herald of the Shadows
    21166: 'Noch nicht umgesetzt (setgen).',   // Prazo Whiptrick
    21167: 'Noch nicht umgesetzt (setgen).',   // Runzik Shrapnelwhiz
    21170: 'Noch nicht umgesetzt (setgen).',   // Treespeaker Onaha
    21171: 'Noch nicht umgesetzt (setgen).',   // Vol'jin, Darkspear Chieftain
    21172: 'Noch nicht umgesetzt (setgen).',   // Vuza'jin
    21173: 'Noch nicht umgesetzt (setgen).',   // Yana'mi
    21174: 'Noch nicht umgesetzt (setgen).',   // Zarixx, Herald of Death
    21175: 'Noch nicht umgesetzt (setgen).',   // Zizzlix Drizzledrill
    21176: 'Noch nicht umgesetzt (setgen).',   // Zudzo, Herald of the Elements
    21178: 'Noch nicht umgesetzt (setgen).',   // Gilblin Deathscrounger
    21179: 'Noch nicht umgesetzt (setgen).',   // Gilblin Hoarder
    21180: 'Noch nicht umgesetzt (setgen).',   // Gilblin Plunderer
    21181: 'Noch nicht umgesetzt (setgen).',   // Gilblin Trickster
    21182: 'Noch nicht umgesetzt (setgen).',   // Bobbler
    21183: 'Noch nicht umgesetzt (setgen).',   // Brighteye
    21184: 'Noch nicht umgesetzt (setgen).',   // Bubblegil
    21185: 'Noch nicht umgesetzt (setgen).',   // Chumly
    21186: 'Noch nicht umgesetzt (setgen).',   // Crabbyfin
    21187: 'Noch nicht umgesetzt (setgen).',   // Gobbler
    21189: 'Noch nicht umgesetzt (setgen).',   // Nibbler
    21190: 'Noch nicht umgesetzt (setgen).',   // Slippyfist
    21191: 'Noch nicht umgesetzt (setgen).',   // Snurky
    21192: 'Noch nicht umgesetzt (setgen).',   // Swarmtooth
    21193: 'Noch nicht umgesetzt (setgen).',   // Buldrug
    21195: 'Noch nicht umgesetzt (setgen).',   // Neph'Lahim
    21196: 'Noch nicht umgesetzt (setgen).',   // Tar'gak the Felcrazed
    21197: 'Noch nicht umgesetzt (setgen).',   // Thrug the Hurler
    21198: 'Noch nicht umgesetzt (setgen).',   // Zor'chal the Shadowseer
    21199: 'Noch nicht umgesetzt (setgen).',   // Commander Ulthok
    21200: 'Noch nicht umgesetzt (setgen).',   // Faceless Sapper
    21201: 'Noch nicht umgesetzt (setgen).',   // Faceless Watcher
    21202: 'Noch nicht umgesetzt (setgen).',   // Deep Subjugator
    21203: 'Noch nicht umgesetzt (setgen).',   // Mindbender Ghur'sha
    21204: 'Noch nicht umgesetzt (setgen).',   // Idra'kess Enchantress
    21205: 'Noch nicht umgesetzt (setgen).',   // Idra'kess Mistress
    21206: 'Noch nicht umgesetzt (setgen).',   // Lady Naz'jar
    21207: 'Noch nicht umgesetzt (setgen).',   // Naz'jar Harpooner
    21209: 'Noch nicht umgesetzt (setgen).',   // Naz'jar Sorceress
    21210: 'Noch nicht umgesetzt (setgen).',   // Sira'kess Tide Priestess
    21211: 'Noch nicht umgesetzt (setgen).',   // Abyssal Seahorse
    21212: 'Noch nicht umgesetzt (setgen).',   // Gnash
    21213: 'Noch nicht umgesetzt (setgen).',   // Kolorath
    21214: 'Noch nicht umgesetzt (setgen).',   // Nespirah
    21215: 'Noch nicht umgesetzt (setgen).',   // Ozumat
    21216: 'Noch nicht umgesetzt (setgen).',   // Revenant of Neptulon
    21217: 'Noch nicht umgesetzt (setgen).',   // Servant of Neptulon
    21218: 'Noch nicht umgesetzt (setgen).',   // Unstable Corruption
    21219: 'Noch nicht umgesetzt (setgen).',   // Wasteland Tallstrider
    21220: 'Noch nicht umgesetzt (setgen).',   // Bloat the Bubble Fish
    21221: 'Noch nicht umgesetzt (setgen).',   // Erunak Stonespeaker
    21222: 'Noch nicht umgesetzt (setgen).',   // Toshe Chaosrender
    21223: 'Noch nicht umgesetzt (setgen).',   // Periwinkle Cloak
    21224: 'Noch nicht umgesetzt (setgen).',   // Shroud of Cooperation
    21225: 'Noch nicht umgesetzt (setgen).',   // Triton Legplates
    21227: 'Noch nicht umgesetzt (setgen).',   // Big Cauldron of Battle
    21228: 'Noch nicht umgesetzt (setgen).',   // Blessing of the Old God
    21229: 'Noch nicht umgesetzt (setgen).',   // Bottled Cunning
    21230: 'Noch nicht umgesetzt (setgen).',   // Bottled Death
    21231: 'Noch nicht umgesetzt (setgen).',   // Bottled Elements
    21232: 'Noch nicht umgesetzt (setgen).',   // Bottled Knowledge
    21233: 'Noch nicht umgesetzt (setgen).',   // Bottled Life
    21234: 'Noch nicht umgesetzt (setgen).',   // Bottled Light
    21235: 'Noch nicht umgesetzt (setgen).',   // Bottled Mind
    21236: 'Noch nicht umgesetzt (setgen).',   // Bottled Rage
    21237: 'Noch nicht umgesetzt (setgen).',   // Bottled Spite
    21238: 'Noch nicht umgesetzt (setgen).',   // Bottled Void
    21239: 'Noch nicht umgesetzt (setgen).',   // Bottled Wild
    21240: 'Noch nicht umgesetzt (setgen).',   // Nautilus Ring
    21241: 'Noch nicht umgesetzt (setgen).',   // Ring of the Great Whale
    21242: 'Noch nicht umgesetzt (setgen).',   // Severed Visionary Tentacle
    21243: 'Noch nicht umgesetzt (setgen).',   // Throwing Starfish
    21244: 'Noch nicht umgesetzt (setgen).',   // Breathstone-Infused Longbow
    21245: 'Noch nicht umgesetzt (setgen).',   // Cerith Spire Staff
    21246: 'Noch nicht umgesetzt (setgen).',   // Dawnblaze Blade
    21247: 'Noch nicht umgesetzt (setgen).',   // Dirk's Command
    21248: 'Noch nicht umgesetzt (setgen).',   // Downfall Hammer
    21249: 'Noch nicht umgesetzt (setgen).',   // Eel Cutter
    21251: 'Noch nicht umgesetzt (setgen).',   // Potentate's Letter Opener
    21252: 'Noch nicht umgesetzt (setgen).',   // Sorrow's End
    21253: 'Noch nicht umgesetzt (setgen).',   // Throat Slasher
    21254: 'Noch nicht umgesetzt (setgen).',   // The Culmination of Our Efforts
    21255: 'Noch nicht umgesetzt (setgen).',   // The Last Living Lorekeeper
    21258: 'Noch nicht umgesetzt (setgen).',   // Seeds of Their Demise
    21259: 'Noch nicht umgesetzt (setgen).',   // Setting an Example
    21260: 'Noch nicht umgesetzt (setgen).',   // Wake of Destruction
    21261: 'Noch nicht umgesetzt (setgen).',   // Waking the Beast
    21262: 'Noch nicht umgesetzt (setgen).',   // Waters of Elune
    21263: 'Noch nicht umgesetzt (setgen).',   // Throne of the Tides
});

// ============================================================================
// VON HAND UMGESETZT – jede Karte nach ihrem Text (docs/wow_ocr_130305.txt, Official Card Reference 2013)
// Gemeinsame Hilfen aus cardfx9.js (fxMix, onEnter …), cardfx6.js (onDestroyed), cardfx12.js (flipPow-Helden, deathRattle, isClassAlly),
// cardfx16.js (attachTo16, tgtHero16, topN16 …), cardfx20.js (ownAllies20, ownChars20, allyDmg20 …), cardfx21.js (dealtDt20, myTurn21 …)
// ============================================================================
const TOK22 = { treant: 21501, ghoul: 21502, behemoth: 21503, skull: 21504, peasant: 21505, mazukon: 21506, crab: 21507 };
const tok22 = (s, pid, kind, n = 1, extra = {}) => { for (let i = 0; i < n; i++) makeToken(s, TOK22[kind], pid, extra); };
const isMonster22 = c => !!c && (!!c.monster || (!!c.tm && c.tm.some(m => m.k === 'monster')));   // TM 'monster': "becomes … Monster hero" (Magical Ogre Idol, Set Crown)                                     // Monster-Tag (Typzeile "Monster Ally—…", "Monster Hero—…")
const ownMonsters22 = (s, pid, exceptUid) => ownChars20(s, pid, c => isMonster22(c) && c.uid !== exceptUid);
const isMurloc22 = c => !!c && isAllyLike(c) && hasType(c, 'Murloc');
const resCount22 = (s, pid) => me(s, pid).resources.length;
// Klasse eines Helden oder Allies ("Paladin hero or ally"); "Monster" = Monster-Tag
const isCls22 = (c, cls) => !!c && (cls === 'Monster' ? isMonster22(c) : c.type === 'Hero' || c.type === 'Master Hero' ? c.class === cls || (c.classes || []).includes(cls) : isClassAlly(c, cls));
// Empower <Klasse> (CR Glossar "Empower"): "if you control another <Klasse> hero or ally" – Doppelprüfung (CR 703.2) beim Auslösen und Auflösen
const empowerOk22 = (s, pid, cls, selfUid) => ownChars20(s, pid, c => c.uid !== selfUid && isCls22(c, cls)).length > 0;
const empower22 = (id, cls, go) => ({ enter: (s, c, pid) => { if (empowerOk22(s, pid, cls, c.uid)) trig(s, { id, k: 'emp', a: { pid, uid: c.uid } }); },
    k: { emp: (s, a) => { if (empowerOk22(s, a.pid, cls, a.uid)) go(s, a); } } });

// Delve (CR Glossar): "Look at the top two cards of your deck. Put any number of them on top of your deck in any order, and the rest on the bottom."
const delveVal22 = (s, pid, id) => { const c = CARDS[id]; if (!c) return 0; const r = me(s, pid).resources.length; const cost = c.cost || 0; return c.type === 'Quest' ? 0.6 : cost <= r + 1 ? 2 + cost * 0.3 : 1 - (cost - r) * 0.3; };
const delve22 = (s, pid, src) => q(s, { op: 'call', k: 'E:delve22', a: { pid, src } });
EK.delve22 = (s, a) => {
    const p = me(s, a.pid), n = Math.min(2, p.deck.length); if (!n) return;
    const ids = p.deck.splice(p.deck.length - n, n).reverse();   // ids[0] = oberste Karte
    L(s, tr`👁 ${p.hero.name} sieht sich die obersten ${n} Karten an (Delve).`, '', a.pid);
    const v = id => delveVal22(s, a.pid, id), nm = id => CARDS[id].name;
    const opts = n === 1 ? [{ label: tr`${nm(ids[0])} oben lassen`, v: 'T0', ai: v(ids[0]) }, { label: tr`${nm(ids[0])} unter das Deck`, v: 'B', ai: 1 }]
        : [{ label: tr`Oben: ${nm(ids[0])}, darunter ${nm(ids[1])}`, v: 'T01', ai: v(ids[0]) * 1.5 + v(ids[1]) * 0.8 },
           { label: tr`Oben: ${nm(ids[1])}, darunter ${nm(ids[0])}`, v: 'T10', ai: v(ids[1]) * 1.5 + v(ids[0]) * 0.8 },
           { label: tr`Nur ${nm(ids[0])} oben, ${nm(ids[1])} unter das Deck`, v: 'T0', ai: v(ids[0]) * 1.5 + 0.8 },
           { label: tr`Nur ${nm(ids[1])} oben, ${nm(ids[0])} unter das Deck`, v: 'T1', ai: v(ids[1]) * 1.5 + 0.8 },
           { label: tr('Beide unter das Deck'), v: 'B', ai: 1.5 + 0.8 }];
    s._hidden = true;
    ask(s, { pid: a.pid, prompt: tr`${a.src || 'Delve'}: Delve – welche Karten bleiben oben?`, src: a.src || 'Delve', show: ids, opts, k: 'E:delveDo22', a: { pid: a.pid, ids }, auto: false });
};
EK.delveDo22 = (s, a, v) => {
    // Nach Position aufteilen, nicht nach Karten-ID: zwei gleiche Karten oben (2× dieselbe) – vorher verschwand bei "nur eine oben" die andere
    const p = me(s, a.pid), ids = a.ids, ti = v === 'T01' ? [0, 1] : v === 'T10' ? [1, 0] : v === 'T0' ? [0] : v === 'T1' ? [1] : [];
    const top = ti.filter(i => i < ids.length).map(i => ids[i]), bottom = ids.filter((id, i) => !ti.includes(i));
    for (const id of bottom) p.deck.unshift(id);
    for (let i = top.length - 1; i >= 0; i--) p.deck.push(top[i]);
    L(s, tr`${p.hero.name} legt ${top.length} Karte(n) oben und ${bottom.length} unter das Deck.`, '', a.pid);
};
// Eternal (CR Glossar): "When this card enters your graveyard from anywhere, you may shuffle it into your deck." (Wächter wie Death Rattle, cardfx12.js)
const eternal22 = (name) => deathRattle((s, a) => { if (!gyCard(s, a.uid)) return; yesNo(s, a.pid, tr`${name}: Eternal – zurück ins Deck mischen?`, name, 'E:eternalDo22', a, true); });
EK.eternalDo22 = (s, a, v) => { if (!v) return; const l = gyCard(s, a.uid); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); resetInst(l.c);
    const owner = me(s, l.c.owner || l.pid); owner.deck = shuffleDeck(owner.deck.concat([deckId(l.c)])); L(s, tr`♻ ${l.c.name} wird ins Deck gemischt (Eternal).`, '', owner.id); };
// "remove target ally in an opposing graveyard from the game"
const foeGyAllies22 = (s, pid, pred = () => true) => foePids(s, pid).flatMap(i => me(s, i).graveyard).filter(c => isAllyCard(CARDS[c.id]) && pred(c)).map(c => c.uid);
// Ziel-Spieler "target opponent" (Mehrspieler: Wahl, sonst der Gegner)
// Bis zu n Ziele nacheinander wählen (pickN15 erwartet Optionen, keine uids)
const pickN22 = (s, pid, prompt, src, uids, n, k, a, harm = true) => pickN15(s, pid, prompt, src, uids.map(u => ({ label: targetLabel(s, u, pid), v: u, ai: aiTargetValue(s, pid, u, harm) })), n, k, a);
const pickOpp22 = (s, pid, src, k, a) => { const o = foePids(s, pid).filter(i => !me(s, i).out); if (o.length <= 1) { q(s, { op: 'call', k, a, v: o[0] || oppPid(s, pid) }); return; }
    ask(s, { pid, prompt: tr`${src}: Welcher Gegner?`, src, opts: o.map(i => ({ label: me(s, i).hero.name, v: i, plFoe: true, ai: 1 })), k, a }); };

// ---------------------------------------------------------------- HELDEN (1–20): "(N), Flip <Held> >>> …" (Kraft einmal pro Spiel, flipPow, cardfx2.js)
const flip22 = (label, cost, o) => ({ powers: [flipPow(label, cost, o)] });
// Anaka the Light's Bulwark: "On your turn: (4), Flip Anaka >>> Target hero or ally you control has Invincible this turn."
FX[21001] = flip22(tr('Eigenes Ziel hat Invincible in diesem Zug'), 4, { myTurn: true, slots: slotChar(tr('Eigener Held oder Ally'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'invincible', turn: s.turn }); } });
// Barathex, Undeath's Hand: "(6), Flip Barathex >>> Put target ally from an opposing graveyard into play under your control. If you do, that ally also has Ferocity,
// "This ally can attack only heroes.", and "At end of turn, destroy this ally.""
FX[21002] = flip22(tr('Ally aus gegnerischem Friedhof ins Spiel'), 6, { slots: (s, pid) => [{ label: tr('Ally im gegnerischen Friedhof'), cands: foeGyAllies22(s, pid), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u || !gyCard(s, u)) return; fromGyToPlay(s, u, it.pl); const c = findCharacter(s, u); if (c && ctrlOf(s, c) === it.pl) { c.barathex22 = s.turn; addTM(c, { k: 'ferocity' }); } } });
FX[21002].on = { endOfTurn: (s, c, d, pid) => { for (const a of alliesOf(me(s, pid))) if (a.barathex22) trig(s, { id: 21002, k: 'eot', a: { uid: a.uid } }); } };
FX[21002].k = { eot: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.barathex22) destroy(s, c); } };
// "This ally can attack only heroes." (verliehen, solange die Karte im Spiel ist)
ATTACK_FILTER.push((s, att, list) => att.barathex22 ? list.filter(d => d.type === 'Hero') : list);
// High Magus Olvek: "(1), Flip Olvek >>> Choose "ability," "ally," or "equipment," then reveal the top card of your deck. If it has the chosen type, put it into your hand."
const typeModes22 = (list) => (s, pid) => list.map(t => ({ label: { ability: tr('Fähigkeit'), ally: tr('Ally'), equipment: tr('Ausrüstung'), quest: tr('Quest') }[t], v: t, ai: t === 'ally' ? 3 : t === 'ability' ? 2 : 1 }));
const isKind22 = (c, t) => !!c && (t === 'ability' ? c.type === 'Ability' : t === 'ally' ? isAllyCard(c) : t === 'equipment' ? isEquip(c) : t === 'quest' ? c.type === 'Quest' : false);
FX[21003] = flip22(tr('Typ wählen, oberste Karte aufdecken'), 1, { modes: typeModes22(['ability', 'ally', 'equipment']),
    resolve: (s, it) => revealTop22(s, it.pl, 'High Magus Olvek', '21003:chk', { pid: it.pl, mode: it.mode }) });
FX[21003].k = { chk: (s, a) => { const p = me(s, a.pid), id = a.ids[0]; if (id && isKind22(CARDS[id], a.mode)) { p.deck.pop(); p.hand.push(makeCardInst(id, false, a.pid)); L(s, tr`${CARDS[id].name} kommt auf die Hand.`, '', a.pid); } } };
// Janvaru the Thunderspeaker: "(4), Flip Janvaru >>> Choose one: Janvaru deals 4 nature damage to target hero; or Janvaru heals 4 damage from himself."
FX[21004] = flip22(tr('4 Naturschaden an Ziel-Held oder 4 heilen'), 4, { modes: (s, pid) => [{ label: tr('4 Naturschaden an Ziel-Held'), v: 1, ai: 3 }, { label: tr('Janvaru heilt 4 Schaden von sich'), v: 2, ai: Math.min(4, heroOf(s, pid).damage || 0) - 1 }],
    slots: (s, pid, c, ctx) => ctx.mode === 1 ? tgtHero16(tr('Ziel-Held'), true)(s, pid) : [],
    resolve: (s, it) => { const h = findCharacter(s, it.src); if (!h) return; if (it.mode === 1) { const t = T(it)[0]; if (t) dealDamage(s, { src: h.uid, tgt: t, amt: 4, dt: 'Nature' }); } else heal(s, h.uid, h.uid, 4); } });
// Master Sniper Simon McKey: "On your turn: (2), Flip Simon >>> Simon deals ranged damage to target hero or ally equal to the ATK of a Pet you control."
const pets22 = (s, pid) => ownAllies20(s, pid, c => !!c.isPet);
FX[21005] = flip22(tr('Fernkampfschaden = ATK eines eigenen Pets'), 2, { myTurn: true, canUse: (s, pid) => pets22(s, pid).length > 0 || tr('Du brauchst ein Pet'), slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; const l = pets22(s, it.pl); if (!l.length) return; const a = { pid: it.pl, uid: it.src, t };
        if (l.length === 1) q(s, { op: 'call', k: '21005:do', a, v: l[0].uid }); else ask(s, { pid: it.pl, prompt: tr('Simon McKey: ATK welches Pets?'), src: 'Master Sniper Simon McKey', opts: l.map(c => ({ label: `${c.name} (${atkOf(s, c, {})})`, v: c.uid, ai: atkOf(s, c, {}) })), k: '21005:do', a }); } });
FX[21005].k = { do: (s, a, v) => { const c = v && findCharacter(s, v), n = c ? Math.max(0, atkOf(s, c, {})) : 0; if (n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: a.t, amt: n, dt: 'Ranged' }); } };
// Sana the Black Blade: "On your turn: (3), Flip Sana >>> Sana deals 3 melee damage to target exhausted hero or ally."
FX[21006] = flip22(tr('3 Nahkampfschaden an erschöpftes Ziel'), 3, { myTurn: true, slots: slotChar(tr('Erschöpftes Ziel'), true, { exhausted: true }),
    resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 3, dt: 'Melee' }); } });
// Skodis the Nethertwister: "(5), Flip Skodis >>> Skodis deals 3 shadow damage to target hero or ally and heals 1 damage from himself for each damage dealt this way."
FX[21007] = flip22(tr('3 Schattenschaden, heilt sich um den Schaden'), 5, { slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 3, dt: 'Shadow', after: { k: 'E:drainHeal22', a: { uid: it.src } } }); } });
EK.drainHeal22 = (s, a) => { const h = findCharacter(s, a.uid); if (h && a.dealt > 0) heal(s, h.uid, h.uid, a.dealt); };
// Steelguard Adamson: "(3), Flip Adamson >>> Choose one: Add a +1 ATK counter to target weapon; or add a +1 [DEF] counter to target armor."
FX[21008] = flip22(tr('+1 ATK-Zähler auf Waffe oder +1 DEF-Zähler auf Rüstung'), 3, { modes: (s, pid) => [{ label: tr('+1 ATK-Zähler auf Ziel-Waffe'), v: 1, ai: 2 }, { label: tr('+1 DEF-Zähler auf Ziel-Rüstung'), v: 2, ai: 1 }],
    slots: (s, pid, c, ctx) => [{ label: ctx.mode === 2 ? tr('Ziel-Rüstung') : tr('Ziel-Waffe'), cands: targetCands(s, pid, ctx.mode === 2 ? { armor: true, filter: x => x.type === 'Armor' } : { weapon: true }), harm: false, ai: u => ctrlOf(s, findCharacter(s, u)) === pid ? 3 : -3 }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addCounter(s, t, it.mode === 2 ? 'def1' : 'atk1', 1); } });
// Tinker Priest Cassie: "On your turn: (5), Flip Cassie >>> Target opponent chooses an ability, ally, and equipment he controls. Put each of them into its owner's hand."
FX[21009] = flip22(tr('Gegner gibt je eine Fähigkeit, einen Ally und eine Ausrüstung auf die Hand'), 5, { myTurn: true,
    resolve: (s, it) => pickOpp22(s, it.pl, 'Tinker Priest Cassie', '21009:opp', { pid: it.pl }) });
FX[21009].k = { opp: (s, a, v) => { if (!v) return; for (const kind of ['ability', 'ally', 'equipment']) q(s, { op: 'call', k: '21009:pick', a: { opp: v, kind } }); q(s, { op: 'call', k: '21009:bounce', a: { opp: v } }); },
    pick: (s, a) => { const p = me(s, a.opp), l = allPl(s).flatMap(x => nonHeroCards(s, x)).filter(c => ctrlOf(s, c) === a.opp && (a.kind === 'ability' ? c.type === 'Ability' && !isAllyLike(c) : a.kind === 'ally' ? isAllyLike(c) && c.type !== 'Ability' : isEquip(c)));
        if (!l.length) return; ask(s, { pid: a.opp, prompt: tr`Tinker Priest Cassie: Welche ${a.kind === 'ability' ? tr('Fähigkeit') : a.kind === 'ally' ? tr('Ally') : tr('Ausrüstung')} kommt auf die Hand?`, src: 'Tinker Priest Cassie', opts: l.map(c => ({ label: targetLabel(s, c.uid, a.opp), v: c.uid, ai: -cardValue(s, c) })), k: '21009:chosen', a }); },
    chosen: (s, a, v) => { (s.cassie22 || (s.cassie22 = [])).push(v); },
    bounce: (s, a) => { const l = s.cassie22 || []; delete s.cassie22; for (const u of l) { const c = findCharacter(s, u); if (c) bounce(s, c); } } };
// Wildseer Varel: "On your turn: (4), Flip Varel >>> Search your deck for an attachment, reveal it, and put it into your hand."
const isAttach22 = c => !!c && c.type === 'Ability' && !!c.attach;
FX[21010] = flip22(tr('Anhang aus dem Deck suchen'), 4, { myTurn: true, resolve: (s, it) => q(s, { op: 'call', k: 'E:search22', a: { pid: it.pl, src: 'Wildseer Varel', pred: 'attach' } }) });
// Suche im eigenen Deck nach einer Karte, aufdecken, auf die Hand; danach mischen (CR 415.9h)
const SEARCH22 = { attach: c => isAttach22(c), petDemon: c => isAllyCard(c) && (!!c.isPet || hasType(c, 'Demon')), murloc: c => isAllyCard(c) && hasType(c, 'Murloc') };
EK.search22 = (s, a) => { const p = me(s, a.pid), f = SEARCH22[a.pred]; const ids = [...new Set(p.deck.filter(id => f(CARDS[id])))];
    const opts = ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) + 1 })); opts.push({ label: tr('Nichts nehmen'), v: 0, ai: 0 });
    s._hidden = true; ask(s, { pid: a.pid, prompt: tr`${a.src}: Welche Karte aus dem Deck?`, src: a.src, opts, k: 'E:searchDo22', a, auto: false }); };
EK.searchDo22 = (s, a, v) => { const p = me(s, a.pid); if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0) { p.deck.splice(i, 1); L(s, tr`🔎 ${p.hero.name} sucht ${CARDS[v].name} und nimmt sie auf die Hand.`, '', a.pid); fxReveal(s, a.pid, [v], a.src);
        if (searchReveals(a.src) && deckRevealed(s, a.pid, [v], a.src, { k: 'E:searchPut22', a: { pid: a.pid } })) return;   // "… reveal it": Warp (Reign of Fire)
        p.hand.push(makeCardInst(v, false, a.pid)); } }
    p.deck = shuffleDeck(p.deck); };
EK.searchPut22 = (s, a) => { const p = me(s, a.pid); a.ids.forEach(v => p.hand.push(makeCardInst(v, false, a.pid))); p.deck = shuffleDeck(p.deck); };
// Drazul the Molten: "(3), Flip Drazul >>> Drazul deals 4 fire damage to target hero or ally that was dealt damage this turn."
FX[21011] = flip22(tr('4 Feuerschaden an ein in diesem Zug beschädigtes Ziel'), 3, { slots: (s, pid) => slotChar(tr('Ziel (in diesem Zug beschädigt)'), true, { filter: c => hurtThisTurn(s, c.uid) })(s, pid),
    resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 4, dt: 'Fire' }); } });
// Fama'sin the Lifeseer: "On your turn: (5), Flip Fama'sin >>> Put three 1 [Melee] / 1 [Health] Treant ally tokens into play."
FX[21012] = flip22(tr('Drei 1/1 Treants'), 5, { myTurn: true, resolve: (s, it) => tok22(s, it.pl, 'treant', 3) });
// Gaxtro, Bilgewater Marksman: "If Gaxtro is defending: (2), Flip Gaxtro >>> Remove target attacker from combat, and Gaxtro deals 1 ranged damage to it."
FX[21013] = flip22(tr('Angreifer aus dem Kampf entfernen, 1 Fernkampfschaden'), 2, { canUse: (s, pid, src) => (!!s.battle && isDefUid(s, src.uid)) || tr('Nur wenn Gaxtro verteidigt'),
    slots: (s, pid) => [{ label: tr('Angreifer'), cands: s.battle ? targetCands(s, pid, { char: true, filter: c => c.uid === s.battle.att }) : [], harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; removeFromCombat(s, t); if (findCharacter(s, t)) dealDamage(s, { src: it.src, tgt: t, amt: 1, dt: 'Ranged' }); } });
// Ghoulmaster Kalisa: "On your turn: (2), Discard an ally, flip Kalisa >>> Put a 3 [Melee] / 3 [Health] Ghoul ally token into play."
FX[21014] = flip22(tr('Ally abwerfen: 3/3 Ghoul'), 2, { myTurn: true, canUse: (s, pid) => me(s, pid).hand.some(c => isAllyCard(CARDS[c.id])) || tr('Du brauchst einen Ally auf der Hand'),
    payExtra: (s, it) => { const l = me(s, it.pl).hand.filter(c => isAllyCard(CARDS[c.id])); if (!l.length) return abortPrep(s, tr('Keine Karte zum Abwerfen'));
        ask(s, { pid: it.pl, prompt: tr('Ghoulmaster Kalisa: Ally abwerfen'), src: 'Ghoulmaster Kalisa', opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -cardHandValue(s, me(s, it.pl), c) })), k: 'E:discardCostDo', a: {} }); },
    resolve: (s, it) => tok22(s, it.pl, 'ghoul') });
// High Priestess Neeri: "(3), Flip Neeri >>> Remove the top three cards of target opponent's deck from the game. Neeri heals 2 damage from herself for each ally removed this way."
FX[21015] = flip22(tr('Oberste drei Karten des Gegners entfernen'), 3, { modes: (s, pid) => foePids(s, pid).filter(i => !me(s, i).out).map(i => ({ label: me(s, i).hero.name, v: i, plFoe: true, ai: 1 })),
    resolve: (s, it) => { const p = me(s, it.mode); if (!p) return; const n = Math.min(3, p.deck.length); const ids = p.deck.splice(p.deck.length - n, n).reverse();
        for (const id of ids) p.removed.push(makeCardInst(id, false, p.deckOwner || p.id)); L(s, tr`${ids.map(id => CARDS[id].name).join(', ') || '–'} aus dem Spiel entfernt.`, '', it.pl); fxReveal(s, it.pl, ids, 'High Priestess Neeri');
        const n2 = ids.filter(id => isAllyCard(CARDS[id])).length, h = findCharacter(s, it.src); if (h && n2 > 0) heal(s, h.uid, h.uid, 2 * n2); } });
// Jak the Bilgewater Bruiser: "On your turn: (4), Flip Jak >>> Ready Jak and target weapon you control. You pay (4) less to strike with it this turn."
FX[21016] = flip22(tr('Jak und eigene Waffe bereit, Zuschlag −4'), 4, { myTurn: true, slots: (s, pid) => [{ label: tr('Eigene Waffe'), cands: targetCands(s, pid, { weapon: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { const h = findCharacter(s, it.src); if (h) readyCard(s, h); const w = T1(s, it); if (w) { readyCard(s, w); w.jak22 = s.turn; } } });
FX[21016].aura = { strike: (s, src, sp, pid, w) => w.jak22 === s.turn ? -4 : 0 };
// Joleera: "On your turn: (2), Flip Joleera >>> Joleera has +2 ATK this turn."
FX[21017] = flip22(tr('+2 ATK in diesem Zug'), 2, { myTurn: true, resolve: (s, it) => { const h = findCharacter(s, it.src); if (h) addTM(h, { k: 'atk', v: 2, turn: s.turn }); } });
// Rohashu, Zealot of the Sun: "(4), Flip Rohashu >>> Rohashu deals 3 unpreventable holy damage to target hero or ally."
FX[21018] = flip22(tr('3 unverhinderbarer Heiligschaden'), 4, { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 3, dt: 'Holy', unprev: true }); } });
// Samaku, Hand of the Tempest: "(1), Flip Samaku >>> Delve"
FX[21019] = flip22(tr('Delve'), 1, { resolve: (s, it) => delve22(s, it.pl, 'Samaku, Hand of the Tempest') });
// Voidbringer Jindal'an: "(X), Flip Jindal'an >>> Reveal the top X cards of your deck. Put a revealed Demon into your hand and the rest on the bottom of your deck."
FX[21020] = flip22(tr('X Karten aufdecken, einen Dämon auf die Hand'), 'X', {
    resolve: (s, it) => { const p = me(s, it.pl), n = Math.min(it.x || 0, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
        L(s, tr`👁 ${p.hero.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ')}`, '', it.pl); fxReveal(s, it.pl, ids, "Voidbringer Jindal'an");
        if (deckRevealed(s, it.pl, ids, "Voidbringer Jindal'an", { k: '21020:pick', a: { pid: it.pl } })) return; FX[21020].k.pick(s, { pid: it.pl, ids }); } });
FX[21020].k = { pick: (s, a) => { const it = { pl: a.pid }, p = me(s, a.pid), ids = a.ids;   // a.ids: nach Warp übrige Karten
        const dem = ids.map((id, i) => ({ id, i })).filter(o => isAllyCard(CARDS[o.id]) && hasType(CARDS[o.id], 'Demon'));
        if (!dem.length) { p.deck.unshift(...ids.slice().reverse()); return; }
        s.jindal22 = ids; ask(s, { pid: it.pl, prompt: tr("Voidbringer Jindal'an: Welchen Dämon auf die Hand?"), src: "Voidbringer Jindal'an", opts: dem.map(o => ({ label: CARDS[o.id].name, v: o.i, card: o.id, ai: CARDS[o.id].cost || 0 })), k: '21020:take', a: { pid: it.pl } }); },
    take: (s, a, i) => { const p = me(s, a.pid), ids = s.jindal22 || []; delete s.jindal22; const id = ids[i]; if (id) p.hand.push(makeCardInst(id, false, a.pid)); const rest = ids.filter((x, j) => j !== i); p.deck.unshift(...rest.reverse()); } };
for (let id = 21001; id <= 21020; id++) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Monster-Helden (21–24): "[Front]: (8) >>> Flip … face down. You pay (8) less to flip … if …"
// Deckbuilding "You can't put [Horde] or [Alliance] cards in your deck." – folgt schon aus CR 100.2a (Monster-Helden haben kein Fraktionssymbol).
const flipLess22 = (cond) => ({ powerCost: (s, src, sp, pid, pw, s2) => s2 && s2.uid === src.uid && pw.key === 'flip16' && !src.flipped && cond(s, sp) ? -8 : 0 });
// Deathbringer Kor'ush: "You pay (8) less to flip Kor'ush if an ally you controlled with 6 or more ATK was destroyed this turn. [Back]: At the start of your turn,
// you may pay (3) and remove target ally in an opposing graveyard from the game. If you do, put a 3 [Melee] / 3 [Health] Ghoul ally token into play under your control."
DESTROY_PRE.push((s, c) => { if (isAllyLike(c) && atkOf(s, c) >= 6) { const p = ctrlOf(s, c); if (p) (s.kor22 || (s.kor22 = {}))[p] = s.turn; } });
FX[21021] = flip16(21021, 8, { aura: flipLess22((s, pid) => (s.kor22 || {})[pid] === s.turn),
    on: { startOfTurn: (s, c, d, pid) => { if (back16(c) && d.pid === pid && foeGyAllies22(s, pid).length) trig(s, { id: 21021, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (getReadyRes(me(s, a.pid)) < 3) return; mayPick(s, a.pid, tr("Deathbringer Kor'ush: (3) zahlen und Ally aus gegnerischem Friedhof entfernen?"), "Deathbringer Kor'ush", foeGyAllies22(s, a.pid), '21021:do', a); },
        do: (s, a, v) => { if (!v || !gyCard(s, v)) return; if (!payRes(me(s, a.pid), 3)) return; const l = gyCard(s, v); if (gyLocked(s, l.pid)) return; gyRemove(s, v); L(s, tr`${l.c.name} wird aus dem Spiel entfernt.`, '', a.pid); tok22(s, a.pid, 'ghoul'); } } });
// Grglmrgl: "You pay (8) less to flip Grglmrgl if an opposing hero was dealt 8 or more damage this turn. [Back]: Monster allies you control have Ferocity."
onEvt('dmg', (s, d) => { if (!(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero') return; const m = s.hdmg22 && s.hdmg22.turn === s.turn ? s.hdmg22 : (s.hdmg22 = { turn: s.turn, by: {} }); m.by[d.tpid] = (m.by[d.tpid] || 0) + d.amt; });
const heroDealt22 = (s, pid) => s.hdmg22 && s.hdmg22.turn === s.turn ? s.hdmg22.by[pid] || 0 : 0;
FX[21022] = flip16(21022, 8, { aura: { ...flipLess22((s, pid) => foePids(s, pid).some(o => heroDealt22(s, o) >= 8)),
    kw: (s, src, sp, c, k) => back16(src) && k === 'ferocity' && isAllyLike(c) && isMonster22(c) && ctrlOf(s, c) === sp } });
// Lady Sira'kess: "You pay (8) less to flip Sira'kess if you played three or more Frost and/or [Frost] cards this turn. [Back]: [Activate] >>> Sira'kess deals 1 frost damage
// to target hero or ally. <p> (2) >>> Exhaust target hero or ally that was dealt frost ([Frost]) damage this turn."
onEvt('cardPlayed', (s, d) => { if (d.card && isFrostCard(d.card)) { const m = s.frost22 && s.frost22.turn === s.turn ? s.frost22 : (s.frost22 = { turn: s.turn, by: {} }); m.by[d.pid] = (m.by[d.pid] || 0) + 1; } });
onEvt('dmg', (s, d) => { if (d.amt > 0 && dtHas(d, 'Frost')) { const m = s.fdmg22 && s.fdmg22.turn === s.turn ? s.fdmg22 : (s.fdmg22 = { turn: s.turn, uids: {} }); m.uids[d.tgt] = (m.uids[d.tgt] || 0) + d.amt; } });   // Summe: Cerith Spire Staff ("10 or more frost damage this turn")
const frostPlayed22 = (s, pid) => s.frost22 && s.frost22.turn === s.turn ? s.frost22.by[pid] || 0 : 0;
const frostHit22 = (s, uid) => !!(s.fdmg22 && s.fdmg22.turn === s.turn && s.fdmg22.uids[uid]);
FX[21023] = flip16(21023, 8, { aura: flipLess22((s, pid) => frostPlayed22(s, pid) >= 3),
    powers: [actPow('sira1', tr('1 Frostschaden an Ziel'), { canUse: (s, pid, src) => back16(src) || tr('Erst nach dem Umdrehen'), slots: slotChar(tr('Ziel'), true),
            resolve: (s, it) => { const t = T(it)[0]; if (t) dealDamage(s, { src: it.src, tgt: t, amt: 1, dt: 'Frost' }); } }),
        { key: 'sira2', label: tr('Ziel mit Frostschaden in diesem Zug erschöpfen'), cost: 2, canUse: (s, pid, src) => back16(src) || tr('Erst nach dem Umdrehen'),
            slots: (s, pid) => [{ label: tr('Ziel (Frostschaden in diesem Zug)'), cands: targetCands(s, pid, { char: true, filter: c => frostHit22(s, c.uid) }), harm: true }],
            resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }] });
// Rawrbrgle: "You pay (8) less to flip Rawrbrgle if you control five or more Murloc allies. [Back]: Monster allies you control have +1 / +1."
const monAlly22 = (s, src, sp, c) => back16(src) && isAllyLike(c) && isMonster22(c) && ctrlOf(s, c) === sp ? 1 : 0;
FX[21024] = flip16(21024, 8, { aura: { ...flipLess22((s, pid) => ownAllies20(s, pid, isMurloc22).length >= 5), atk: monAlly22, hp: monAlly22 } });
// Neptulon (Master Hero, ohne Klassen-Bedingung): "Fire Resistance <p> When your hero becomes Neptulon, reveal the top ten cards of your deck. Remove all revealed
// Frost and [Frost] cards from the game, and put the rest on the bottom of your deck. <p> Tidal Surge: Allies you control have +1 / +1 for each card removed this way."
// "Tidal Surge" ist nur ein Name der Kraft (kein Schlüsselwort).
const nep22 = (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? src.nep22 || 0 : 0;
FX[21025] = fxMix(resist('Fire'), { aura: { atk: nep22, hp: nep22 },
    becomes: true, k: { becomes: (s, a) => { const p = me(s, a.pid), h = p.hero; if (h.id !== 21025) return; let ids = a.ids;   // a.ids: nach Warp übrige Karten
        if (!ids) { const n = Math.min(10, p.deck.length); ids = p.deck.splice(p.deck.length - n, n).reverse();
            L(s, tr`👁 ${h.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ') || '–'}`, '', a.pid); fxReveal(s, a.pid, ids, 'Neptulon');
            if (deckRevealed(s, a.pid, ids, 'Neptulon', { k: '21025:becomes', a })) return; }
        const fr = ids.filter(id => isFrostCard(CARDS[id])); for (const id of fr) p.removed.push(makeCardInst(id, false, a.pid));
        p.deck.unshift(...ids.filter(id => !isFrostCard(CARDS[id])).reverse()); h.nep22 = (h.nep22 || 0) + fr.length; L(s, tr`${fr.length} Frost-Karten aus dem Spiel entfernt (Tidal Surge +${fr.length} / +${fr.length}).`, '', a.pid); } } });
for (let id = 21021; id <= 21025; id++) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Fähigkeiten Death Knight / Druid (26–39)
// Hero-Anhang mit "At the start of your turn … Then, if attached hero has 15 or more damage, destroy this ability. If you do, …"
const tick15_22 = (id, n, dt, then) => ({ slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h) return; heroDmg(s, a.pid, h.uid, n, dt, { abilityId: id, abilityUid: a.uid }); q(s, { op: 'call', k: id + ':chk', a }); },
        chk: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h || (h.damage || 0) < 15) return; if (destroy(s, c)) then(s, a); },
        ...then.k } });
// Brittle Bones: "Frost Talent <p> Attach to target opposing hero. <p> Ongoing: At the start of your turn, your hero deals 2 frost damage to attached hero. Then, if attached
// hero has 15 or more damage, destroy this ability. If you do, destroy two target non-hero cards."
const nonHeroInPlay22 = (s, pid) => [...targetCands(s, pid, { ally: true, ability: true, equipment: true }), ...allPl(s).flatMap(p => p.resources).map(r => r.card.uid).filter(u => !untargetableBy(s, findCharacter(s, u) || {}, pid))];
const bb22 = (s, a) => { const l = nonHeroInPlay22(s, a.pid); if (l.length) pickN22(s, a.pid, tr('Brittle Bones: zwei Nicht-Helden-Karten zerstören'), 'Brittle Bones', l, Math.min(2, l.length), '21026:kill', a); };
bb22.k = { kill: (s, a, list) => (list || []).slice(0, 2).forEach(u => { const l = locate(s, u); if (!l) return; if (l.zone === 'resource') destroyResource(s, u); else { const c = findCharacter(s, u); if (c) destroy(s, c); } }) };
FX[21026] = tick15_22(21026, 2, 'Frost', bb22);
// Infestation: "… 1 shadow damage … If you do, put two 3 [Melee] / 3 [Health] Ghoul ally tokens into play."
const inf22 = (s, a) => tok22(s, a.pid, 'ghoul', 2); inf22.k = {};
FX[21029] = tick15_22(21029, 1, 'Shadow', inf22);
// Claws of the Dead: "Opposing allies have -3 ATK this turn. <p> Delve"
FX[21027] = { resolve: (s, it) => { opposingChars(s, it.pl, true).forEach(c => addTM(c, { k: 'atk', v: -3, turn: s.turn })); delve22(s, it.pl, 'Claws of the Dead'); } };
// Death's Duo: "Remove two target allies in an opposing graveyard from the game. If you do, put two 3 [Melee] / 3 [Health] Ghoul ally tokens into play."
FX[21028] = { slots: (s, pid) => [{ label: tr('Zwei Allies in gegnerischen Friedhöfen'), cands: foeGyAllies22(s, pid), min: 2, max: 2, harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const l = T(it).filter(u => gyCard(s, u) && !gyLocked(s, gyCard(s, u).pid)); if (l.length < 2) return; l.forEach(u => gyRemove(s, u)); L(s, tr`Zwei Allies werden aus dem Spiel entfernt.`, '', it.pl); tok22(s, it.pl, 'ghoul', 2); } };
// Monstrous Essence: "Ongoing: When a Monster ally you control is destroyed, your hero deals shadow damage to target hero equal to that ally's ATK and heals damage
// from itself equal to that ally's [Health]." (letzte bekannte Werte, CR 710.4)
DESTROY_PRE.push((s, c) => { if (isAllyLike(c)) (s.lastHp22 || (s.lastHp22 = {}))[c.uid] = { atk: Math.max(0, atkOf(s, c)), hp: Math.max(0, hpOf(s, c)) }; });
const lastStats22 = (s, snap) => (s.lastHp22 || {})[snap.uid] || { atk: snap.atk || 0, hp: snap.hp || 0 };
FX[21030] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid || !isAllyCard(CARDS[d.snap.id]) || !CARDS[d.snap.id].monster) return; const st = lastStats22(s, d.snap); trig(s, { id: 21030, k: 'go', a: { pid, uid: c.uid, atk: st.atk, hp: st.hp } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr`Monstrous Essence: ${a.atk} Schattenschaden an Ziel-Held`, 'Monstrous Essence', targetCands(s, a.pid, { hero: true }), '21030:do', a),
        do: (s, a, v) => { if (v && a.atk > 0) heroDmg(s, a.pid, v, a.atk, 'Shadow', { abilityId: 21030, abilityUid: a.uid }); if (a.hp > 0) heroHeal(s, a.pid, heroOf(s, a.pid).uid, a.hp); } } };
// Plagued Mind: "Attach to target hero. <p> Ongoing: When attached hero's controller draws a card, your hero deals 1 shadow damage to attached hero."
FX[21031] = { slots: tgtHero16(tr('Ziel-Held'), true), resolve: attachTo16,
    on: { drew: (s, c, d, pid) => { const h = c.attachedTo && findCharacter(s, c.attachedTo); if (h && ctrlOf(s, h) === d.pid) trig(s, { id: 21031, k: 'go', a: { pid, uid: c.uid, h: h.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.h)) heroDmg(s, a.pid, a.h, 1, 'Shadow', { abilityId: 21031, abilityUid: a.uid }); } } };
// Skullchewer: "As this ally enters play, you may remove an ally in an opposing graveyard from the game. If you do, this ally has that card's printed powers."
// (Kräfte wie bei "Captain" Cookie über c.cookie19; Selbstbezüge meinen Skullchewer, CR 200.1a)
FX[21032] = { asEnters: (s, it) => { const l = foeGyAllies22(s, it.pl); if (!l.length) { q(s, { op: 'call', k: 'E:asEntered', a: { it } }); return; }
        ask(s, { pid: it.pl, prompt: tr('Skullchewer: Ally aus gegnerischem Friedhof entfernen und seine Kräfte erhalten?'), src: 'Skullchewer', opts: [...l.map(u => ({ label: targetLabel(s, u, it.pl), v: u, ai: ((gyCard(s, u) || {}).c || {}).cost || 0 })), { label: tr('Nein'), v: 0, ai: 0 }], k: '21032:do', a: { it }, auto: false }); },
    k: { do: (s, a, v) => { let set = {}; const l = v && gyCard(s, v); if (l && !gyLocked(s, l.pid)) { gyRemove(s, v); L(s, tr`Skullchewer erhält die Kräfte von ${l.c.name}.`, '', a.it.pl); set = { cookie19: [l.c.id] }; } q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set } }); } } };
// Boundless Wild: "Eternal <p> For each resource you control, put a 1 [Melee] / 1 [Health] Treant ally token into play."
FX[21033] = fxMix(eternal22('Boundless Wild'), { resolve: (s, it) => tok22(s, it.pl, 'treant', resCount22(s, it.pl)) });
// Fungal Growth: "Balance Talent <p> Ongoing: At the end of your turn, you may put a 5 [Melee] / 5 [Health] Fungal Behemoth ally token into play if you control
// five or more allies. Otherwise, you may put a 1 [Melee] / 1 [Health] Treant ally token into play."
FX[21034] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21034, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const big = ownAllies20(s, a.pid).length >= 5; yesNo(s, a.pid, big ? tr('Fungal Growth: 5/5 Fungal Behemoth ins Spiel bringen?') : tr('Fungal Growth: 1/1 Treant ins Spiel bringen?'), 'Fungal Growth', '21034:do', { ...a, big }, true); },
        do: (s, a, v) => { if (v) tok22(s, a.pid, a.big ? 'behemoth' : 'treant'); } } };
// Mark of Goldrinn: "Attach to target ally. <p> Ongoing: Attached ally has +5 / +5."
FX[21035] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(5, 5) };
// Stalwart Bear Form: "Target up to two opposing allies. Your hero deals 2 melee damage to each of them. <p> Ongoing: Your hero has Protector and +5 [Health]."
FX[21036] = { slots: (s, pid) => [{ label: tr('Bis zu zwei gegnerische Allies'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), min: 0, max: 2, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) heroDmg(s, it.pl, u, 2, 'Melee'); }),
    aura: { kw: (s, src, sp, c, k) => k === 'protector' && c.uid === heroOf(s, sp).uid, hp: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 5 : 0 } };
// Verdant Boon: "Put a 1 [Melee] / 1 [Health] Treant ally token into play, or three if you control an ally token."
FX[21037] = { resolve: (s, it) => tok22(s, it.pl, 'treant', ownAllies20(s, it.pl, c => !!c.isToken).length ? 3 : 1) };
// Wild Roots: "Attach to target ally and exhaust it, then Delve. <p> Ongoing: Attached ally can't ready."
FX[21038] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { attachTo16(s, it); const t = T1(s, it); if (t) exhaust(s, t); delve22(s, it.pl, 'Wild Roots'); },
    aura: { noReady: (s, src, sp, c) => c.uid === src.attachedTo } };
// Bestial Revival: "Ongoing: When this ability enters play, put target Pet from your graveyard into play if its cost is less than or equal to the number of
// resources you control. <p> You can control an additional Pet."
FX[21039] = { enterTrig: (s, c, pid) => trig(s, { id: 21039, k: 'go', a: { pid } }),
    aura: { tagLimit: (s, src, sp, pid, t) => pid === sp && t === 'Pet' ? 1 : 0 },
    k: { go: (s, a) => { const l = gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && !!c.isPet); if (l.length) mustPick(s, a.pid, tr('Bestial Revival: Pet aus dem Friedhof'), 'Bestial Revival', l, '21039:do', a, u => ((gyCard(s, u) || {}).c || {}).cost || 0); },
        do: (s, a, v) => { const l = v && gyCard(s, v); if (l && (l.c.cost || 0) <= resCount22(s, a.pid)) fromGyToPlay(s, v, a.pid); } } };
for (const id of [21026, 21027, 21028, 21029, 21030, 21031, 21032, 21033, 21034, 21035, 21036, 21037, 21038, 21039]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Hunter / Mage / Paladin (40–58)
// Chompers: "Once per turn, on your turn: Destroy a Murloc you control >>> Ready this ally. It heals all damage from itself."
FX[21040] = { powers: [{ key: 'chomp', label: tr('Eigenen Murloc zerstören: bereit machen und voll heilen'), cost: 0, once: 'turn', myTurn: true,
    canUse: (s, pid) => ownChars20(s, pid, isMurloc22).length > 0 || tr('Du brauchst einen Murloc'),
    payExtra: (s, it) => { const l = ownChars20(s, it.pl, isMurloc22); if (!l.length) return abortPrep(s, tr('Kein Murloc')); ask(s, { pid: it.pl, prompt: tr('Chompers: Welchen Murloc zerstören?'), src: 'Chompers', opts: l.map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: 'E:destroyCost12', a: {} }); },
    resolve: (s, it) => { const c = findCharacter(s, it.src); if (!c) return; readyCard(s, c); if (c.damage > 0) heal(s, c.uid, c.uid, c.damage); } }] };
// Clamps: "(2), [Activate] >>> Exhaust up to two target allies."
FX[21041] = { powers: [actPow('clamps', tr('Bis zu zwei Allies erschöpfen'), { cost: 2, slots: (s, pid) => [{ label: tr('Bis zu zwei Allies'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 2, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) exhaust(s, c); }) })] };
// Concussive Barrage: "Marksmanship Talent <p> Your hero deals 2 ranged damage to target hero or ally. That damage is doubled for each other card named Concussive Barrage
// in your graveyard." (CR Glossar "Doubled": je Karte einmal verdoppeln)
FX[21042] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (!t) return; const n = me(s, it.pl).graveyard.filter(c => c.name === 'Concussive Barrage' && c.uid !== (it.card || {}).uid).length; heroDmg(s, it.pl, t, 2 * Math.pow(2, n), 'Ranged'); } };
// Monstrous Mark: "Attach to target hero or ally. <p> Ongoing: Monster heroes and allies you control have Assault 2 while in combat with attached character. <p>
// When this ability is destroyed, its owner may put it from his graveyard into his hand."
FX[21043] = { slots: slotChar(tr('Ziel'), true), resolve: attachTo16,
    aura: { assault: (s, src, sp, c) => src.attachedTo && isChar(c) && isMonster22(c) && ctrlOf(s, c) === sp && inCombatWith(s, c.uid, src.attachedTo) ? 2 : 0 },
    leave: (s, snap, dest, info) => { if (info && info.destroyed) pushTrig(s, snap.owner || snap.wasCtrl, 21043, [{ op: 'trig', id: 21043, k: 'back', a: { pid: snap.owner || snap.wasCtrl, uid: snap.uid } }]); },
    k: { back: (s, a) => { if (gyCard(s, a.uid)) yesNo(s, a.pid, tr('Monstrous Mark: aus dem Friedhof auf die Hand?'), 'Monstrous Mark', '21043:do', a, true); }, do: (s, a, v) => { if (v) fromGyToHand(s, a.uid); } } };
// Roar of the Beast: "Target Monster ally has +3 ATK this turn. Target non-Monster ally has -3 ATK this turn."
FX[21044] = { slots: (s, pid) => [{ label: tr('Monster-Ally (+3 ATK)'), cands: targetCands(s, pid, { ally: true, filter: isMonster22 }), harm: false }, { label: tr('Nicht-Monster-Ally (−3 ATK)'), cands: targetCands(s, pid, { ally: true, filter: c => !isMonster22(c) }), harm: true }],
    resolve: (s, it) => { const a = T1(s, it, 0), b = T1(s, it, 1); if (a) addTM(a, { k: 'atk', v: 3, turn: s.turn }); if (b) addTM(b, { k: 'atk', v: -3, turn: s.turn }); } };
// Track Enemy: "Attach to target hero or ally you control, then Delve. <p> Ongoing: When attached character deals damage to an opposing hero, Delve."
FX[21045] = { slots: slotChar(tr('Eigener Held oder Ally'), false, { side: 'friendly' }), resolve: (s, it) => { attachTo16(s, it); delve22(s, it.pl, 'Track Enemy'); },
    on: { dmg: (s, c, d, pid) => { if (!c.attachedTo || d.src !== c.attachedTo || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (t && t.type === 'Hero' && isFoePid(s, pid, d.tpid)) trig(s, { id: 21045, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => delve22(s, a.pid, 'Track Enemy') } };
// Char: "Attach to target hero. <p> Ongoing: At the start of your turn, your hero deals 1 fire damage to attached hero for each card in its controller's hand."
FX[21046] = { slots: tgtHero16(tr('Ziel-Held'), true), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 21046, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h) return; const n = me(s, ctrlOf(s, h)).hand.length; if (n > 0) heroDmg(s, a.pid, h.uid, n, 'Fire', { abilityId: 21046, abilityUid: a.uid }); } } };
// Focus Magic: "Arcane Talent <p> Reveal the top card of your deck and put it into your hand. Then, search your deck for up to three cards with the same name as
// the revealed card, reveal them, and put them into your hand." (Suchen: danach mischen, CR 415.9h)
// Warp / "revealed from your deck": erst die oberste Karte, dann die gesuchten (beide Male aufgedeckt); der Name gilt auch nach Warp
FX[21047] = { resolve: (s, it) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck.pop(); L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.pl, [id], 'Focus Magic');
        const a = { pid: it.pl, nm: CARDS[id].name }; if (deckRevealed(s, it.pl, [id], 'Focus Magic', { k: '21047:search', a })) return; FX[21047].k.search(s, { ...a, ids: [id] }); },
    k: { search: (s, a) => { const p = me(s, a.pid), nm = a.nm, got = []; a.ids.forEach(id => p.hand.push(makeCardInst(id, false, a.pid)));
        for (let i = p.deck.length - 1; i >= 0 && got.length < 3; i--) if (CARDS[p.deck[i]] && CARDS[p.deck[i]].name === nm) { got.push(p.deck[i]); p.deck.splice(i, 1); }
        if (got.length) { L(s, tr`🔎 ${p.hero.name} nimmt ${got.length}× ${nm} aus dem Deck.`, '', a.pid); fxReveal(s, a.pid, got, 'Focus Magic'); }
        if (got.length && deckRevealed(s, a.pid, got, 'Focus Magic', { k: '21047:take', a: { pid: a.pid } })) return; FX[21047].k.take(s, { pid: a.pid, ids: got }); },
        take: (s, a) => { const p = me(s, a.pid); for (const x of a.ids) p.hand.push(makeCardInst(x, false, a.pid)); p.deck = shuffleDeck(p.deck); } } };
// Glacial Tomb: "Attach to target ally. <p> Ongoing: Attached ally can't attack or exhaust."
FX[21048] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: attachTo16, aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.attachedTo, cantExhaust: (s, src, sp, c) => c.uid === src.attachedTo } };
// Molten Scorch: "Your hero deals 3 fire damage to target hero or ally. <p> Delve"
FX[21049] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Fire'); delve22(s, it.pl, 'Molten Scorch'); } };
// Monstrous Frostbolt Volley: "Target Monster hero or ally you control deals frost damage equal to its ATK to each opposing hero and ally."
FX[21050] = { slots: (s, pid) => [{ label: tr('Eigener Monster-Held oder -Ally'), cands: targetCands(s, pid, { char: true, side: 'friendly', filter: isMonster22 }), harm: false, ai: u => atkOf(s, findCharacter(s, u), {}) }],
    resolve: (s, it) => { const c = T1(s, it); if (!c) return; const n = Math.max(0, atkOf(s, c, {})); if (n > 0) opposingChars(s, it.pl).forEach(t => dealDamage(s, { src: c.uid, tgt: t.uid, amt: n, dt: 'Frost', ability: true })); } };
// Touch of Brilliance: "Attach to target ally you control. <p> Ongoing: When attached ally deals combat damage to an opposing hero, draw a card."
const foeHeroHit22 = (s, pid, d) => { if (!(d.amt > 0)) return false; const t = findCharacter(s, d.tgt); return !!t && t.type === 'Hero' && isFoePid(s, pid, d.tpid); };
FX[21051] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 21051, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Vortex: "Monster allies in your hand are instant this turn until you play a Monster ally."
FX[21052] = { resolve: (s, it) => addPE(s, it.pl, { k: 'vortex22' }) };
INSTANT_EXTRA.push((s, p, card) => !!card && isAllyCard(card) && !!card.monster && p.hand.includes(card) && pes(s, p.id, 'vortex22').some(m => !m.used));
onEvt('cardPlayed', (s, d) => { if (d.card && isAllyCard(d.card) && d.card.monster) pes(s, d.pid, 'vortex22').forEach(m => m.used = true); });
// Blessing of the Light: "Attach to target ally you control. <p> Ongoing: Attached ally has +1 /+1. <p> When attached ally deals damage to an opposing hero, it also heals
// that much damage from your hero."
FX[21053] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), resolve: attachTo16, aura: attachAura(1, 1),
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && foeHeroHit22(s, pid, d)) trig(s, { id: 21053, k: 'go', a: { pid, src: d.src, n: d.amt } }); } },
    k: { go: (s, a) => heal(s, a.src, heroOf(s, a.pid).uid, a.n) } };
// Blessing of the Righteous: "Attach to target ally you control. <p> Ongoing: Attached ally has +3 / +3 and Protector. <p> When attached ally is destroyed, it heals
// 6 damage from your hero."
DESTROY_PRE.push((s, c) => { if (!isAllyLike(c)) return; for (const p of allPl(s)) for (const o of p.ongoing || []) if (o.id === 21054 && o.attachedTo === c.uid && active(s, o)) { const pid = ctrlOf(s, o); pushTrig(s, pid, 21054, [{ op: 'trig', id: 21054, k: 'died', a: { pid, src: c.uid } }]); } });
FX[21054] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    aura: { ...attachAura(3, 3), kw: (s, src, sp, c, k) => k === 'protector' && c.uid === src.attachedTo },
    k: { died: (s, a) => heal(s, a.src, heroOf(s, a.pid).uid, 6) } };
// Boundless Might: "Eternal <p> Choose one: Target weapon has +1 ATK this turn for each resource you control; or target armor has +1 [DEF] this turn for each resource you control."
FX[21055] = fxMix(eternal22('Boundless Might'), { modes: (s, pid) => [{ label: tr('Ziel-Waffe +1 ATK je Ressource'), v: 1, ai: 2 }, { label: tr('Ziel-Rüstung +1 DEF je Ressource'), v: 2, ai: 1 }],
    slots: (s, pid, c, ctx) => [{ label: ctx.mode === 2 ? tr('Ziel-Rüstung') : tr('Ziel-Waffe'), cands: targetCands(s, pid, ctx.mode === 2 ? { armor: true, filter: x => x.type === 'Armor' } : { weapon: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: it.mode === 2 ? 'def' : 'atk', v: resCount22(s, it.pl), turn: s.turn }); } });
// Grand Crusader: "Protection Talent <p> Ongoing: Allies you control with cost 2 or less have +2 / +2."
const gc22 = (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && (c.cost || 0) <= 2 ? 2 : 0;
FX[21056] = { aura: { atk: gc22, hp: gc22 } };
// Righteous Cleanse: "Destroy target ability. <p> Delve"
FX[21058] = { slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); delve22(s, it.pl, 'Righteous Cleanse'); } };
for (const id of [21040, 21041, 21042, 21043, 21044, 21045, 21046, 21047, 21048, 21049, 21050, 21051, 21052, 21053, 21054, 21055, 21056, 21058]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Priest / Rogue / Shaman / Warlock / Warrior / Neutral (59–95)
// Boundless Shadows: "Eternal <p> Target player removes a card from the top of his deck from the game for each resource you control."
FX[21059] = fxMix(eternal22('Boundless Shadows'), { modes: playerModes(-3, 3),
    resolve: (s, it) => { const p = me(s, it.mode); if (!p) return; const n = Math.min(resCount22(s, it.pl), p.deck.length); const ids = p.deck.splice(p.deck.length - n, n).reverse();
        for (const id of ids) p.removed.push(makeCardInst(id, false, p.deckOwner || p.id)); L(s, tr`${p.hero.name} entfernt ${n} Karten oben vom Deck aus dem Spiel.`, '', it.pl); fxReveal(s, it.pl, ids, 'Boundless Shadows'); } });
// Chakra: "Holy Talent <p> Ongoing: If your hero or an ally you control would deal damage, it deals that much +1 instead. <p> If your hero or an ally you control would
// heal damage, it heals that much +1 instead."
const heroOrAlly22 = (s, c, sp) => !!c && (c.type === 'Hero' || isAllyLike(c)) && ctrlOf(s, c) === sp;
FX[21060] = { aura: { dmgOut: (s, src, sp, from) => heroOrAlly22(s, from, sp) ? 1 : 0, heal: (s, src, sp, healer) => heroOrAlly22(s, healer, sp) ? 1 : 0 } };
// Power Word: Purity: "Attach to target ally, and your hero heals all damage from it. <p> Ongoing: Attached ally has +2 [Health] and Mend 2."
FX[21061] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { attachTo16(s, it); const t = T1(s, it); if (t && t.damage > 0) heroHeal(s, it.pl, t.uid, t.damage); },
    aura: { hp: (s, src, sp, c) => c.uid === src.attachedTo ? 2 : 0, mend: (s, src, sp, c) => c.uid === src.attachedTo ? 2 : 0 } };
// Power Word: Vitality: "Attach to target ally you control. <p> Ongoing: Attached ally has +3 [Health]."
FX[21062] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), resolve: attachTo16, aura: attachAura(0, 3) };
// Psychic Screech: "Put target ally into its owner's hand. <p> Delve"
FX[21063] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) bounce(s, t); delve22(s, it.pl, 'Psychic Screech'); } };
// Tendrils of Darkness: "Your hero deals 5 shadow damage to target ally. When that ally is destroyed this turn, its controller discards a card."
FX[21064] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; addTM(t, { k: 'tendrils22', turn: s.turn, pid: it.pl }); heroDmg(s, it.pl, t.uid, 5, 'Shadow'); } };
DESTROY_PRE.push((s, c) => { const m = tms(s, c, 'tendrils22')[0]; if (!m) return; const ctrl = ctrlOf(s, c); if (ctrl) pushTrig(s, m.pid, 21064, [{ op: 'call', k: 'E:discard', a: { pid: ctrl, n: 1, src: 'Tendrils of Darkness' } }]); });
// Disorienting Blow: "Exhaust target hero or ally. It can't ready during its controller's next ready step. <p> Delve"
FX[21065] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) { exhaust(s, t); addTM(t, { k: 'noReady' }); } delve22(s, it.pl, 'Disorienting Blow'); } };
// Distraction Technique: "Ongoing: When an ally or equipment enters play under your control, your hero has Assault 1 this turn, and you may exhaust target hero or ally."
const dt22 = (s, c, d, pid) => { const x = findCharacter(s, d.uid); if (x && d.pid === pid && (isAllyLike(x) || isEquip(x)) && x.uid !== c.uid) trig(s, { id: 21066, k: 'go', a: { pid } }); };
FX[21066] = { on: { allyEnters: dt22, entersPlay: (s, c, d, pid) => { const x = findCharacter(s, d.uid); if (x && isEquip(x)) dt22(s, c, d, pid); } },
    k: { go: (s, a) => { addTM(heroOf(s, a.pid), { k: 'assault', v: 1, turn: s.turn }); mayPick(s, a.pid, tr('Distraction Technique: Ziel erschöpfen?'), 'Distraction Technique', targetCands(s, a.pid, { char: true }), '21066:do', a); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) exhaust(s, t); } } };
// Poison Bomb: "Your hero deals 3 nature damage to each opposing hero and ally. <p> Ongoing: This ability enters play with three gas counters on it. <p> At the start
// of your turn, remove a gas counter from this ability. If you do, your hero deals 1 nature damage to each opposing hero and ally. Then, if no gas counters remain, destroy this ability."
FX[21067] = { enterCounters: { gas: 3 }, resolve: (s, it) => opposingChars(s, it.pl).forEach(c => heroDmg(s, it.pl, c.uid, 3, 'Nature')),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21067, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !((c.counters || {}).gas > 0)) return; removeCounter(s, c, 'gas', 1); opposingChars(s, a.pid).forEach(t => heroDmg(s, a.pid, t.uid, 1, 'Nature', { abilityId: 21067, abilityUid: a.uid })); q(s, { op: 'call', k: '21067:chk', a }); },
        chk: (s, a) => { const c = findCharacter(s, a.uid); if (c && !((c.counters || {}).gas > 0)) destroy(s, c); } } };
// Seeping Poison: "Attach to target hero or ally that was dealt combat damage by your hero this turn. <p> Ongoing: At the start of your turn, your hero deals 1 nature damage
// to attached character. Then, look at the top card of its controller's deck."
FX[21068] = { slots: poisonSlots, resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 21068, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid), t = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!t) return; heroDmg(s, a.pid, t.uid, 1, 'Nature', { abilityId: 21068, abilityUid: a.uid }); q(s, { op: 'call', k: '21068:look', a: { ...a, owner: ctrlOf(s, t) } }); },
        look: (s, a) => { const p = me(s, a.owner); if (!p || !p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 ${me(s, a.pid).hero.name} sieht sich die oberste Karte von ${p.hero.name} an.`, '', a.pid);
            ask(s, { pid: a.pid, prompt: tr`Seeping Poison: oberste Karte von ${p.hero.name}`, src: 'Seeping Poison', show: [id], opts: [{ label: 'OK', v: 1, ai: 1 }], k: 'E:noop22', a: {} }); } } };
EK.noop22 = () => {};
// Vendetta: "Assassination Talent <p> Destroy target exhausted ally, or gain control of it if you have no cards in your hand."
FX[21069] = { slots: slotAlly(tr('Erschöpfter Ally'), true, { exhausted: true }), resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (!me(s, it.pl).hand.length && ctrlOf(s, t) !== it.pl) changeControl(s, t, it.pl); else if (me(s, it.pl).hand.length) destroy(s, t); } };
// Boundless Life: "Eternal <p> Your hero heals 1 damage from itself and each ally you control for each resource you control."
FX[21070] = fxMix(eternal22('Boundless Life'), { resolve: (s, it) => { const n = resCount22(s, it.pl); if (n > 0) ownChars20(s, it.pl).forEach(c => heroHeal(s, it.pl, c.uid, n)); } });
// Earthen Might: "Your hero heals 3 damage from target hero or ally. Then, if that character is undamaged, it also has +3 ATK this turn."
FX[21071] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T(it)[0]; if (!t) return; heroHeal(s, it.pl, t, 3); q(s, { op: 'call', k: '21071:chk', a: { uid: t } }); },
    k: { chk: (s, a) => { const c = findCharacter(s, a.uid); if (c && !(c.damage > 0)) addTM(c, { k: 'atk', v: 3, turn: s.turn }); } } };
// Lava Shock: "Your hero deals 4 fire damage to target ally. <p> Delve"
FX[21072] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Fire'); delve22(s, it.pl, 'Lava Shock'); } };
// Shock of the Elements: "As an additional cost to play this ability, you may exhaust two allies you control. <p> Your hero deals 2 nature damage to target hero or ally,
// or 6 if you paid the additional cost."
const readyOwn22 = (s, pid) => ownAllies20(s, pid, c => !c.exhausted && !cantExhaust(s, c));
FX[21073] = { slots: slotChar(tr('Ziel'), true),
    addCost: (s, it) => { if (readyOwn22(s, it.pl).length < 2) { finishPrep(s); return; } yesNo(s, it.pl, tr('Shock of the Elements: zwei eigene Allies erschöpfen (6 statt 2 Schaden)?'), 'Shock of the Elements', '21073:yes', {}, true); },
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, it.extra && it.extra.shock22 ? 6 : 2, 'Nature'); },
    k: { yes: (s, a, v) => { if (!v) { finishPrep(s); return; } q(s, { op: 'call', k: '21073:pick', a: { n: 0 } }); },
        pick: (s, a) => { const it = s.chainPrep, l = readyOwn22(s, it.pl); if (a.n >= 2 || !l.length) { if (a.n >= 2) it.extra.shock22 = true; finishPrep(s); return; }
            ask(s, { pid: it.pl, prompt: tr`Shock of the Elements: Ally ${a.n + 1}/2 erschöpfen`, src: 'Shock of the Elements', opts: l.map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: '21073:ex', a }); },
        ex: (s, a, v) => { const c = v && findCharacter(s, v); if (c) exhaust(s, c); q(s, { op: 'call', k: '21073:pick', a: { n: a.n + 1 } }); } } };
// Spark of Life: "Restoration Talent <p> Put target ally from your graveyard into play if its cost is less than or equal to the number of resources you control. If you do,
// attach this ability to it. <p> Ongoing: Attached ally has "When this ally attacks for the first time each turn, ready it." <p> When this ability leaves play, destroy attached ally."
FX[21074] = { slots: (s, pid) => [{ label: tr('Ally im eigenen Friedhof'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id])), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (!l || (l.c.cost || 0) > resCount22(s, it.pl)) return; fromGyToPlay(s, u, it.pl); const c = findCharacter(s, u); if (c && ctrlOf(s, c) === it.pl) { it.attachTo = u; it.card.attach = true; } },
    on: { attacks: (s, c, d, pid) => { if (c.attachedTo && d.att === c.attachedTo && d.first) trig(s, { id: 21074, k: 'ready', a: { uid: d.att } }); } },
    leave: (s, snap) => { if (snap.attachedTo) pushTrig(s, snap.wasCtrl, 21074, [{ op: 'trig', id: 21074, k: 'kill', a: { uid: snap.attachedTo } }]); },
    k: { ready: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); }, kill: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } };
// Windguard Totem: "Ongoing: At the start of each opponent's turn, you may ready all allies you control."
FX[21075] = { on: { startOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 21075, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { if (ownAllies20(s, a.pid, c => c.exhausted).length) yesNo(s, a.pid, tr('Windguard Totem: alle eigenen Allies bereit machen?'), 'Windguard Totem', '21075:do', a, true); },
        do: (s, a, v) => { if (v) ownAllies20(s, a.pid).forEach(c => readyCard(s, c)); } } };
// Fel Summon: "Delve <p> Reveal the top two cards of your deck. Put all revealed allies into your hand and the rest on the bottom of your deck."
FX[21076] = { resolve: (s, it) => { delve22(s, it.pl, 'Fel Summon'); q(s, { op: 'call', k: '21076:rev', a: { pid: it.pl } }); },
    k: { rev: (s, a) => { const p = me(s, a.pid); let ids = a.ids;   // a.ids: nach Warp übrige Karten
        if (!ids) { const n = Math.min(2, p.deck.length); if (!n) return; ids = p.deck.splice(p.deck.length - n, n).reverse(); L(s, tr`👁 ${p.hero.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, a.pid, ids, 'Fel Summon');
            if (deckRevealed(s, a.pid, ids, 'Fel Summon', { k: '21076:rev', a })) return; }
        for (const id of ids) if (isAllyCard(CARDS[id])) p.hand.push(makeCardInst(id, false, a.pid)); p.deck.unshift(...ids.filter(id => !isAllyCard(CARDS[id])).reverse()); } } };
// Grimnar: "Protector <p> This ally has +1 /+1 for each ally in your graveyard."
const grim22 = (s, src, sp, c) => c.uid === src.uid ? me(s, sp).graveyard.filter(x => isAllyCard(CARDS[x.id])).length : 0;
FX[21077] = { aura: { atk: grim22, hp: grim22 } };
// Hellisa: "When this ally enters play, you may exhaust target ready opposing ally. If you do, that ally deals shadow damage equal to its ATK to its controller's hero."
FX[21078] = fxMix(onEnter(21078, 'go'), { k: { go: (s, a) => mayPick(s, a.pid, tr('Hellisa: bereiten gegnerischen Ally erschöpfen?'), 'Hellisa', targetCands(s, a.pid, { ally: true, side: 'enemy', filter: c => !c.exhausted }), '21078:do', a),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (!t || t.exhausted || cantExhaust(s, t)) return; exhaust(s, t); if (!t.exhausted) return; const n = Math.max(0, atkOf(s, t, {})); if (n > 0) dealDamage(s, { src: t.uid, tgt: heroOf(s, ctrlOf(s, t)).uid, amt: n, dt: 'Shadow' }); } } });
// Nether Balance: "Ongoing: When this ability enters play, your hero deals 5 shadow damage to target ally. <p> When an opposing ally is destroyed, you may pay (2).
// If you do, put a 2 [Shadow] / 2 [Health] Demon Skull Monster ally token into play."
FX[21079] = { enterTrig: (s, c, pid) => trig(s, { id: 21079, k: 'enter', a: { pid, uid: c.uid } }),
    on: { died: (s, c, d, pid) => { if (isAllyCard(CARDS[d.snap.id] || {}) && d.snap.wasCtrl && isFoePid(s, pid, d.snap.wasCtrl)) trig(s, { id: 21079, k: 'died', a: { pid } }); } },
    k: { enter: (s, a) => mustPick(s, a.pid, tr('Nether Balance: 5 Schattenschaden an Ziel-Ally'), 'Nether Balance', targetCands(s, a.pid, { ally: true }), '21079:dmg', a),
        dmg: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 5, 'Shadow', { abilityId: 21079, abilityUid: a.uid }); },
        died: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 2) yesNo(s, a.pid, tr('Nether Balance: (2) zahlen für einen 2/2 Demon Skull?'), 'Nether Balance', '21079:pay', a, true); },
        pay: (s, a, v) => { if (v && payRes(me(s, a.pid), 2)) tok22(s, a.pid, 'skull'); } } };
// Soul Cleave: "As an additional cost to play this ability, destroy an ally you control. <p> Destroy up to two target allies."
FX[21080] = { canPlay: (s, pid) => ownAllies20(s, pid).length > 0 || tr('Du brauchst einen eigenen Ally zum Zerstören'),
    slots: (s, pid) => [{ label: tr('Bis zu zwei Allies'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 2, harm: true }],
    addCost: (s, it) => mustPick(s, it.pl, tr('Soul Cleave: eigenen Ally zerstören'), 'Soul Cleave', ownAllies20(s, it.pl).map(c => c.uid), 'E:destroyCost12', {}, u => { const c = findCharacter(s, u); return c ? (c.isToken ? 3 : 0) - cardValue(s, c) : 0; }),
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) destroy(s, c); }) };
// Soul Swap: "Affliction Talent <p> Your hero deals shadow damage to target hero equal to half its remaining health, rounded up, and heals 1 damage from itself for each damage dealt this way."
FX[21081] = { slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = Math.ceil(Math.max(0, hpOf(s, t) - (t.damage || 0)) / 2); if (n > 0) heroDmg(s, it.pl, t.uid, n, 'Shadow', { after: { k: 'E:drainHeal22', a: { uid: heroOf(s, it.pl).uid } } }); } };
// Armsman: "Ongoing: Your hero has Assault 1 for each armor and item you control."
FX[21082] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? me(s, sp).hero.armors.filter(a => (a.type === 'Armor' || a.type === 'Item') && ctrlOf(s, a) === sp).length : 0 } };
// Augment Steel: "Put target equipment from your graveyard into play if its cost is less than or equal to the number of resources you control. It enters play with three
// +1 ATK counters if it's a weapon, or three +1 [DEF] counters if it's an armor."
FX[21083] = { slots: (s, pid) => [{ label: tr('Ausrüstung im eigenen Friedhof'), cands: gyCands(s, pid, c => isEquip(CARDS[c.id])), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (!l || (l.c.cost || 0) > resCount22(s, it.pl)) return; const ty = l.c.type;
        l.c.counters = { ...(l.c.counters || {}), ...(ty === 'Weapon' ? { atk1: 3 } : ty === 'Armor' ? { def1: 3 } : {}) }; fromGyToPlay(s, u, it.pl); } };
// Bloodsurge: "Fury Talent <p> Ongoing: If a hero would deal damage, it deals double that much instead."
FX[21084] = { aura: { dmgDbl: (s, src, sp, from) => from && from.type === 'Hero' ? 1 : 0 } };
// Furious Strike: "Your hero has +3 ATK this combat. <p> Delve"
FX[21085] = { resolve: (s, it) => { if (s.battle) addTM(heroOf(s, it.pl), { k: 'atk', v: 3, turn: s.turn, combat: s.battle.id }); delve22(s, it.pl, 'Furious Strike'); } };
// Monstrous Cleave: "Target up to two allies. Your hero deals 4 melee damage to the first target. If you control two or more Monster heroes and/or allies, your hero
// deals 4 melee damage to the second target."
FX[21086] = { slots: (s, pid) => [{ label: tr('Erstes Ziel'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: true }, { label: tr('Zweites Ziel'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: true }],
    resolve: (s, it) => { const a = T(it, 0)[0], b = T(it, 1)[0]; if (a) heroDmg(s, it.pl, a, 4, 'Melee'); if (b && ownMonsters22(s, it.pl).length >= 2) heroDmg(s, it.pl, b, 4, 'Melee'); } };
// Rallying Swarm: "Ongoing: If an equipment entered play under your control this turn: [Activate] >>> Search your deck for an Unlimited Murloc and put it into play."
onEvt('entersPlay', (s, d) => { const c = findCharacter(s, d.uid); if (c && isEquip(c)) (s.eq22 || (s.eq22 = {}))[d.pid] = s.turn; });
FX[21087] = { powers: [actPow('swarm', tr('Unlimited Murloc aus dem Deck ins Spiel'), { canUse: (s, pid) => (s.eq22 || {})[pid] === s.turn || tr('Erst nachdem in diesem Zug eine eigene Ausrüstung ins Spiel kam'),
    resolve: (s, it) => { const p = me(s, it.pl), ids = [...new Set(p.deck.filter(id => isAllyCard(CARDS[id]) && hasType(CARDS[id], 'Murloc') && CARDS[id].unlimited))];
        const opts = ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })); opts.push({ label: tr('Nichts nehmen'), v: 0, ai: -1 });
        s._hidden = true; ask(s, { pid: it.pl, prompt: tr('Rallying Swarm: Welchen Unlimited Murloc ins Spiel?'), src: 'Rallying Swarm', opts, k: '21087:do', a: { pid: it.pl }, auto: false }); } })],
    k: { do: (s, a, v) => { const p = me(s, a.pid); if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0) { p.deck.splice(i, 1); putIntoPlay(s, makeCardInst(v, false, a.pid), a.pid); } } p.deck = shuffleDeck(p.deck); } } };
// Monstrous Strike: "Target hero or ally has +1 ATK this turn, or +4 if it's a Monster."
FX[21088] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: isMonster22(t) ? 4 : 1, turn: s.turn }); } };
// Monstrous Upheaval: "Your hero deals 2 melee damage to target hero or ally for each Monster hero and ally you control."
FX[21089] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0], n = 2 * ownMonsters22(s, it.pl).length; if (t && n > 0) heroDmg(s, it.pl, t, n, 'Melee'); } };
// RwlRwlRwlRwl!: "Murloc allies you control have +1 ATK and Ferocity this turn."
FX[21090] = { resolve: (s, it) => ownAllies20(s, it.pl, isMurloc22).forEach(c => { addTM(c, { k: 'atk', v: 1, turn: s.turn }); addTM(c, { k: 'ferocity', turn: s.turn }); }) };
// Unleash the Swarm!: "Reveal the top seven cards of your deck. Put all revealed Murloc allies with cost 1 or less into play and the rest on the bottom of your deck."
FX[21091] = { resolve: (s, it) => { const p = me(s, it.pl), n = Math.min(7, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); L(s, tr`👁 ${p.hero.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ')}`, '', it.pl); fxReveal(s, it.pl, ids, 'Unleash the Swarm!');
        if (deckRevealed(s, it.pl, ids, 'Unleash the Swarm!', { k: '21091:put', a: { pid: it.pl } })) return; FX[21091].k.put(s, { pid: it.pl, ids }); },
    k: { put: (s, a) => { const it = { pl: a.pid }, p = me(s, a.pid), ids = a.ids;   // a.ids: nach Warp übrige Karten
    const ok = id => isAllyCard(CARDS[id]) && hasType(CARDS[id], 'Murloc') && (CARDS[id].cost || 0) <= 1; p.deck.unshift(...ids.filter(id => !ok(id)).reverse());
    for (const id of ids.filter(ok)) putIntoPlay(s, makeCardInst(id, false, it.pl), it.pl); } } };
// Face of Fear: "Put target ally into its owner's hand."
FX[21092] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) bounce(s, t); } };
// Rallying Cry of the Dragonslayer / Strength of Will: "Attach to target ally. <p> Ongoing: Attached ally has +1 / +1." / "+2 / +2."
FX[21093] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(1, 1) };
FX[21094] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(2, 2) };
// Surge of Power: "Ongoing: Token allies you control have +1 / +1."
const sop22 = (s, src, sp, c) => isAllyLike(c) && c.isToken && ctrlOf(s, c) === sp ? 1 : 0;
FX[21095] = { aura: { atk: sop22, hp: sop22 } };
for (let id = 21059; id <= 21095; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Allies (96–140)
const selfDealtFoeHero22 = (id, k) => ({ on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && foeHeroHit22(s, pid, d)) trig(s, { id, k, a: { pid, uid: c.uid, n: d.amt, h: d.tgt } }); } } });
// Arcanomage Misti: "When this ally deals damage to an opposing hero, draw that many cards."
FX[21096] = fxMix(selfDealtFoeHero22(21096, 'go'), { k: { go: (s, a) => drawCards(s, me(s, a.pid), a.n) } });
// Ardon Almaster: "When this ally enters play, he deals 2 shadow damage to target ally you control."
FX[21097] = fxMix(onEnter(21097, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Ardon Almaster: 2 Schattenschaden an eigenen Ally'), 'Ardon Almaster', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '21097:do', a, u => -cardValue(s, findCharacter(s, u))), do: (s, a, v) => allyDmg20(s, a, v, 2, 'Shadow') } });
// Balrak Stoutstone: "This ally can protect other allies."
FX[21098] = { canProtect: (s, c, def) => isAllyLike(def) && def.uid !== c.uid };
// Braeo Darkpaw: "This ally has +2 / +2 for each attachment attached to him."
const braeo22 = (s, src, sp, c) => c.uid === src.uid ? 2 * allPl(s).flatMap(p => p.ongoing || []).filter(o => o.attachedTo === src.uid).length : 0;
FX[21099] = { aura: { atk: braeo22, hp: braeo22 } };
// Dastrin Bowman: "Pets you control have Long-Range."
FX[21102] = { aura: { kw: (s, src, sp, c, k) => k === 'longRange' && !!c.isPet && isAllyLike(c) && ctrlOf(s, c) === sp } };
// Davius, Herald of Nature: "Empower Druid: … reveal the top card of your deck. You may place it into your resource row exhausted as an additional resource."
FX[21103] = empower22(21103, 'Druid', (s, a) => extraRes16(s, a.pid, { exhausted: true, may: true, src: 'Davius, Herald of Nature' }));
// Dulvar, Hand of the Light: "Prevent all damage that attackers would deal to this ally. <p> When this ally deals damage to an opposing hero, he heals that much damage from your hero."
FX[21105] = fxMix(selfDealtFoeHero22(21105, 'go'), { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && from && s.battle && s.battle.att === from.uid ? amt : 0 },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } } });
// Evaax, Herald of Death: "Empower Death Knight: … destroy target opposing ally."
FX[21106] = empower22(21106, 'Death Knight', (s, a) => mustPick(s, a.pid, tr('Evaax: gegnerischen Ally zerstören'), 'Evaax, Herald of Death', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '21106:do', a));
FX[21106].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && empowerOk22(s, a.pid, 'Death Knight', a.uid)) destroy(s, t); };
// Faenis the Tranquil: "At the end of your turn, this ally heals 1 damage from each hero and ally you control for each ally you control."
FX[21107] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21107, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (!findCharacter(s, a.uid)) return; const n = ownAllies20(s, a.pid).length; if (n > 0) ownChars20(s, a.pid).forEach(c => heal(s, a.uid, c.uid, n)); } } };
// Faithseer Jasmina: "If this ally would be dealt non-fatal damage, prevent it. <p> When you play an ability, ally, or equipment, you may put a +1 / +1 counter on this ally."
FX[21108] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && amt < hpOf(s, t) - (t.damage || 0) ? amt : 0,
        atk: (s, src, sp, c) => c.uid === src.uid ? ((src.counters && src.counters.pp1) || 0) : 0, hp: (s, src, sp, c) => c.uid === src.uid ? ((src.counters && src.counters.pp1) || 0) : 0 },
    on: { cardPlayed: (s, c, d, pid) => { const k = d.card; if (d.pid === pid && k && k.uid !== c.uid && (k.type === 'Ability' || isAllyCard(k) || isEquip(k))) trig(s, { id: 21108, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Faithseer Jasmina: +1/+1-Zähler?'), 'Faithseer Jasmina', '21108:do', a, true); }, do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'pp1', 1); } } };
// Fumdol Mountainfrost / Alethia Brightsong / Naz'jar Harpooner: "When this ally enters play, Delve."
for (const id of [21109, 21139, 21207]) FX[id] = fxMix(onEnter(id, 'go'), { k: { go: (s, a) => delve22(s, a.pid, CARDS[id].name) } });
// Funken Fusemissile: "When this ally enters play, you may put another ally you control into its owner's hand."
FX[21110] = fxMix(onEnter(21110, 'go'), { k: { go: (s, a) => mayPick(s, a.pid, tr('Funken Fusemissile: anderen eigenen Ally auf die Hand?'), 'Funken Fusemissile', ownAllies20(s, a.pid, c => c.uid !== a.uid).map(c => c.uid), '21110:do', a, u => { const c = findCharacter(s, u); return c ? (c.damage || 0) - 1 : -1; }),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) bounce(s, t); } } });
// Grumdak, Herald of the Hunt: "Empower Hunter: … this ally has +2 ATK, Ferocity and Long-Range this turn."
FX[21111] = empower22(21111, 'Hunter', (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; addTM(c, { k: 'atk', v: 2, turn: s.turn }); addTM(c, { k: 'ferocity', turn: s.turn }); addTM(c, { k: 'longRange', turn: s.turn }); });
// Hadrack the Devoted: "If this ally would be dealt damage, prevent all but 1 of it."
FX[21112] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && amt > 1 ? amt - 1 : 0 } };
// Jaema, Herald of the Light: "Empower Paladin: … this ally heals 4 damage from target hero or ally, and you draw a card."
FX[21114] = empower22(21114, 'Paladin', (s, a) => mustPick(s, a.pid, tr('Jaema: 4 heilen bei Ziel'), 'Jaema, Herald of the Light', targetCands(s, a.pid, { char: true }), '21114:do', a));
FX[21114].k.do = (s, a, v) => { if (!empowerOk22(s, a.pid, 'Paladin', a.uid)) return; if (v && findCharacter(s, a.uid)) heal(s, a.uid, v, 4); drawCards(s, me(s, a.pid), 1); };
// Kaelon, Herald of the Flame: "Empower Mage: … this ally deals 5 fire damage to target hero."
FX[21115] = empower22(21115, 'Mage', (s, a) => mustPick(s, a.pid, tr('Kaelon: 5 Feuerschaden an Ziel-Held'), 'Kaelon, Herald of the Flame', targetCands(s, a.pid, { hero: true }), '21115:do', a));
FX[21115].k.do = (s, a, v) => { if (empowerOk22(s, a.pid, 'Mage', a.uid)) allyDmg20(s, a, v, 5, 'Fire'); };
// Kieron the Loaner: "When this ally enters play, each opponent draws 3 cards. <p> At the end of each turn, if an opponent has no cards in his hand, destroy his hero."
FX[21117] = fxMix(onEnter(21117, 'go'), { on: { endOfTurn: (s, c, d, pid) => { for (const o of foePids(s, pid)) if (!me(s, o).out && !me(s, o).hand.length) trig(s, { id: 21117, k: 'kill', a: { pid, opp: o } }); } },
    k: { go: (s, a) => foePids(s, a.pid).forEach(o => { if (!me(s, o).out) drawCards(s, me(s, o), 3); }),
        kill: (s, a) => { const p = me(s, a.opp); if (p && !p.out && !p.hand.length) destroy(s, p.hero); } } });
// Laetho Moonbranch: "When this ally enters play, you may put a 1 [Melee] / 1 [Health] Treant ally token into play."
FX[21118] = fxMix(onEnter(21118, 'go'), { k: { go: (s, a) => yesNo(s, a.pid, tr('Laetho Moonbranch: 1/1 Treant ins Spiel?'), 'Laetho Moonbranch', '21118:do', a, true), do: (s, a, v) => { if (v) tok22(s, a.pid, 'treant'); } } });
// Lodur, Herald of the Elements: "Empower Shaman: … target opposing ally becomes 1 / 1 and is also a Frog this turn."
STAT_SET.push((s, c) => { const m = tms(s, c, 'set22'); return m.length ? { v: m[m.length - 1].v, t: m[m.length - 1].ts } : null; });
NO_POWERS.push((s, c) => hasTM(s, c, 'voljin22'));   // Vol'jin: "loses and can't have powers … until it leaves play" (TM ohne Zug, endet beim Zonenwechsel)
const frog22 = (s, c, turn) => { const ts = s.statSeq22 = (s.statSeq22 || 0) + 1; addTM(c, { k: 'set22', v: 1, ts, ...(turn ? { turn } : {}) }); addTM(c, { k: 'addType', t: 'Frog', ...(turn ? { turn } : {}) }); return ts; };
FX[21120] = empower22(21120, 'Shaman', (s, a) => mustPick(s, a.pid, tr('Lodur: gegnerischer Ally wird 1/1 und ein Frosch'), 'Lodur, Herald of the Elements', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '21120:do', a));
FX[21120].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && empowerOk22(s, a.pid, 'Shaman', a.uid)) frog22(s, t, s.turn); };
// Malar Silverfrost: "Protector <p> When this ally enters play, opposing allies have -1 [Health] this turn."
FX[21121] = fxMix(onEnter(21121, 'go'), { k: { go: (s, a) => opposingChars(s, a.pid, true).forEach(c => addTM(c, { k: 'hp', v: -1, turn: s.turn })) } });
// Maloc, Herald of Trickery: "Empower Rogue: … gain control of target opposing equipment."
const takeEquip22 = (s, w, toPid) => { const l = locate(s, w.uid); if (!l || l.zone !== 'equip' || l.pid === toPid) return; const from = me(s, l.pid), to = me(s, toPid);
    const arr = w.type === 'Weapon' ? 'weapons' : 'armors'; from.hero[arr].splice(from.hero[arr].indexOf(w), 1); to.hero[arr].push(w); w.joinedTurn = s.turn; L(s, tr`🔀 ${w.name}`, '', toPid); evt(s, 'entersPlay', { uid: w.uid, pid: toPid, ctrl: true }); };
FX[21122] = empower22(21122, 'Rogue', (s, a) => mustPick(s, a.pid, tr('Maloc: gegnerische Ausrüstung übernehmen'), 'Maloc, Herald of Trickery', targetCands(s, a.pid, { equipment: true, side: 'enemy' }), '21122:do', a));
FX[21122].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && empowerOk22(s, a.pid, 'Rogue', a.uid)) takeEquip22(s, t, a.pid); };
// Mekkatorque, King of the Gnomes: "At the start of your turn, you may put target equipment from any graveyard into play under your control. <p> Mekkatorque has +2 / +2 for each equipment you control."
const mek22 = (s, src, sp, c) => c.uid === src.uid ? 2 * me(s, sp).hero.weapons.concat(me(s, sp).hero.armors).filter(e => ctrlOf(s, e) === sp).length : 0;
FX[21123] = { aura: { atk: mek22, hp: mek22 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21123, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Mekkatorque: Ausrüstung aus einem Friedhof ins Spiel?'), 'Mekkatorque, King of the Gnomes', allPl(s).flatMap(p => p.graveyard).filter(c => isEquip(CARDS[c.id])).map(c => c.uid), '21123:do', a, u => ((gyCard(s, u) || {}).c || {}).cost || 0),
        do: (s, a, v) => { if (v && gyCard(s, v)) fromGyToPlay(s, v, a.pid); } } };
// Militia Commander Balor: "This ally can protect Peasants. <p> At the start of your turn, you may put two 1 [Melee] / 1 [Health] Peasant ally tokens into play. <p>
// Peasants you control can be exhausted to pay costs as though they were resources." (engine.js extraPayersBase)
FX[21124] = { canProtect: (s, c, def) => hasType(def, 'Peasant'),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21124, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Militia Commander Balor: zwei 1/1 Peasants ins Spiel?'), 'Militia Commander Balor', '21124:do', a, true), do: (s, a, v) => { if (v) tok22(s, a.pid, 'peasant', 2); } } };
// Sebastian Malak: "This ally has +2 ATK while in combat with a Monster."
FX[21125] = { aura: { atk: (s, src, sp, c) => { if (c.uid !== src.uid || !s.battle) return 0; const o = s.battle.att === c.uid ? s.battle.def : isDefUid(s, c.uid) ? s.battle.att : null; return o && isMonster22(findCharacter(s, o)) ? 2 : 0; } } };
// Shanla, Herald of Faith: "Empower Priest: … destroy target opposing ability, and all other opposing abilities with the same name as it."
FX[21126] = empower22(21126, 'Priest', (s, a) => mustPick(s, a.pid, tr('Shanla: gegnerische Fähigkeit (und gleichnamige) zerstören'), 'Shanla, Herald of Faith', targetCands(s, a.pid, { ability: true, side: 'enemy' }), '21126:do', a));
FX[21126].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (!t || !empowerOk22(s, a.pid, 'Priest', a.uid)) return; const nm = t.name;
    const others = foePids(s, a.pid).flatMap(i => [...(me(s, i).ongoing || []), ...totemsOf(me(s, i))]).filter(o => o.uid !== t.uid && o.name === nm); destroy(s, t); others.forEach(o => { if (findCharacter(s, o.uid)) destroy(s, o); }); };
// Trista, Herald of the Fel: "Empower Warlock: … search your deck for a Pet or Demon ally, reveal it, and put it into your hand."
FX[21129] = empower22(21129, 'Warlock', (s, a) => q(s, { op: 'call', k: 'E:search22', a: { pid: a.pid, src: 'Trista, Herald of the Fel', pred: 'petDemon' } }));
// Vaakia: "When this ally attacks, she deals 1 fire damage to target hero."
FX[21130] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 21130, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Vaakia: 1 Feuerschaden an Ziel-Held'), 'Vaakia', targetCands(s, a.pid, { hero: true }), '21130:do', a), do: (s, a, v) => allyDmg20(s, a, v, 1, 'Fire') } };
// Valak the Vortex: "When this ally attacks, you may discard an ability. If you do, he deals arcane damage to target ally equal to the cost of that ability."
FX[21131] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid && me(s, pid).hand.some(x => x.type === 'Ability')) trig(s, { id: 21131, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const l = me(s, a.pid).hand.filter(x => x.type === 'Ability'); if (!l.length) return; ask(s, { pid: a.pid, prompt: tr('Valak the Vortex: Fähigkeit abwerfen?'), src: 'Valak the Vortex', opts: [...l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: (c.cost || 0) - cardHandValue(s, me(s, a.pid), c) / 2 })), { label: tr('Nein'), v: 0, ai: 0 }], k: '21131:disc', a, auto: false }); },
        disc: (s, a, v) => { if (!v) return; const c = me(s, a.pid).hand.find(x => x.uid === v); if (!c) return; const n = c.cost || 0; EK.discardDo(s, {}, v); if (!gyCard(s, v)) return;
            mustPick(s, a.pid, tr`Valak the Vortex: ${n} Arkanschaden an Ziel-Ally`, 'Valak the Vortex', targetCands(s, a.pid, { ally: true }), '21131:do', { ...a, n }); },
        do: (s, a, v) => { if (a.n > 0) allyDmg20(s, a, v, a.n, 'Arcane'); } } };
// Vandos, Herald of War / Akasi, Herald of Nature: "reveal the top five cards of your deck. Put all revealed equipment/attachments into your hand and the rest on the bottom"
// kind: 'equip' | 'attach' | Typ für isKind22 (Fortsetzung nach Warp braucht einen JSON-Schlüssel statt einer Funktion)
const TOP5_22 = { equip: c => isEquip(c), attach: c => isAttach22(c) };
const top5ToHand22 = (s, pid, src, kind) => { const p = me(s, pid), n = Math.min(5, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
    L(s, tr`👁 ${p.hero.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ')}`, '', pid); fxReveal(s, pid, ids, src);
    if (deckRevealed(s, pid, ids, src, { k: 'E:top5ToHand22', a: { pid, kind } })) return; EK.top5ToHand22(s, { pid, kind, ids }); };
EK.top5ToHand22 = (s, a) => { const p = me(s, a.pid), pid = a.pid, ids = a.ids, pred = TOP5_22[a.kind] || (c => isKind22(c, a.kind));
    for (const id of ids) if (pred(CARDS[id])) p.hand.push(makeCardInst(id, false, pid)); p.deck.unshift(...ids.filter(id => !pred(CARDS[id])).reverse()); };
FX[21132] = empower22(21132, 'Warrior', (s, a) => top5ToHand22(s, a.pid, 'Vandos, Herald of War', 'equip'));
FX[21137] = empower22(21137, 'Druid', (s, a) => top5ToHand22(s, a.pid, 'Akasi, Herald of Nature', 'attach'));
// Vindicator Saaris: "When this ally enters play, each opponent destroys an equipment he controls until he controls only one."
const eqOf22 = (s, pid) => [...me(s, pid).hero.weapons, ...me(s, pid).hero.armors].filter(e => ctrlOf(s, e) === pid);
FX[21133] = fxMix(onEnter(21133, 'go'), { k: { go: (s, a) => foePids(s, a.pid).forEach(o => q(s, { op: 'call', k: '21133:one', a: { opp: o } })),
    one: (s, a) => { const l = eqOf22(s, a.opp); if (l.length <= 1) return; ask(s, { pid: a.opp, prompt: tr`Vindicator Saaris: Ausrüstung zerstören (bis nur eine übrig ist)`, src: 'Vindicator Saaris', opts: l.map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: '21133:kill', a }); },
    kill: (s, a, v) => { const c = v && findCharacter(s, v); if (!c || !destroy(s, c)) return; q(s, { op: 'call', k: '21133:one', a }); } } });
// Wuzlo Grindergear: "Weapons you control have Assault 2."
FX[21134] = { aura: { assault: (s, src, sp, c) => c.type === 'Weapon' && ctrlOf(s, c) === sp ? 2 : 0 } };
// Xuurvis: "When 1 or more damage is healed from this ally, you may draw a card."
FX[21135] = { on: { healed: (s, c, d, pid) => { if (d.tgt === c.uid && d.amt > 0) trig(s, { id: 21135, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Xuurvis: Karte ziehen?'), 'Xuurvis', '21135:do', a, true), do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
// Zintix the Frostbringer: "When this ally deals damage to an opposing hero, you may search your deck for an attachment that could target that hero. Play it immediately,
// targeting that hero, without paying its cost." (playImmediately, engine.js)
const attachCanTarget22 = (s, pid, id, hUid) => { const c = CARDS[id], f = FX[id]; if (!isAttach22(c) || !f || !f.slots || !cardMatchesPlayer(c, me(s, pid))) return false; try { const sl = targetSlots(s, pid, f, c, {}); return sl.length > 0 && sl[0].cands.includes(hUid); } catch (e) { return false; } };
FX[21136] = fxMix(selfDealtFoeHero22(21136, 'go'), { k: { go: (s, a) => { const p = me(s, a.pid), ids = [...new Set(p.deck.filter(id => attachCanTarget22(s, a.pid, id, a.h)))];
        const opts = ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) + 1 })); opts.push({ label: tr('Nicht suchen'), v: 0, ai: 0 });
        s._hidden = true; ask(s, { pid: a.pid, prompt: tr('Zintix the Frostbringer: Anhang aus dem Deck auf diesen Helden spielen?'), src: 'Zintix the Frostbringer', opts, k: '21136:do', a, auto: false }); },
    do: (s, a, v) => { const p = me(s, a.pid); if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0 && findCharacter(s, a.h)) { p.deck.splice(i, 1); p.deck = shuffleDeck(p.deck); const card = makeCardInst(v, false, a.pid); L(s, tr`🔎 ${p.hero.name} spielt ${card.name} aus dem Deck.`, '', a.pid); fxReveal(s, a.pid, [v], 'Zintix the Frostbringer');
            playImmediately(s, a.pid, card, { free: true, fromDeck: true }); s.chainPrep.targets = [[a.h]]; return; } } p.deck = shuffleDeck(p.deck); } } });
// Alana the Woebringer: "At the start of your turn, remove the top half of target opponent's deck from the game, rounded up."
FX[21138] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21138, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => pickOpp22(s, a.pid, 'Alana the Woebringer', '21138:do', a),
        do: (s, a, v) => { const p = v && me(s, v); if (!p) return; const n = Math.ceil(p.deck.length / 2); const ids = p.deck.splice(p.deck.length - n, n); for (const id of ids) p.removed.push(makeCardInst(id, false, p.deckOwner || p.id)); L(s, tr`${p.hero.name}: ${n} Karten oben vom Deck aus dem Spiel entfernt.`, '', a.pid); } } };
// Amano, Herald of the Sun: "Empower Paladin: … each ally you control with cost 2 or less has +X ATK this turn, where X is its ATK."
FX[21140] = empower22(21140, 'Paladin', (s, a) => ownAllies20(s, a.pid, c => (c.cost || 0) <= 2).map(c => [c, Math.max(0, atkOf(s, c, {}))]).forEach(([c, x]) => { if (x > 0) addTM(c, { k: 'atk', v: x, turn: s.turn }); }));
for (let id = 21096; id <= 21140; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Allies (141–176)
// Anastina, Herald of the Fel: "Empower Warlock: … this ally deals 2 shadow damage to each opposing hero and ally."
FX[21141] = empower22(21141, 'Warlock', (s, a) => { if (findCharacter(s, a.uid)) opposingChars(s, a.pid).forEach(c => dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: c.uid, amt: 2, dt: 'Shadow' })); });
// Baxtan, Herald of the Flame: "Empower Mage: … this ally deals 3 fire damage divided as you choose to any number of target heroes and/or allies."
FX[21143] = empower22(21143, 'Mage', (s, a) => divideDamage(s, a.pid, null, a.uid, 3, 'Fire', { char: true }, 'Baxtan, Herald of the Flame'));
// Daroka Venomfist: "When this ally attacks, exhaust target opposing ally. (A protector exhausted this way can't protect this combat.)"
FX[21144] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 21144, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Daroka Venomfist: gegnerischen Ally erschöpfen'), 'Daroka Venomfist', targetCands(s, a.pid, { ally: true, side: 'enemy', filter: c => !c.exhausted }), '21144:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) exhaust(s, t); } } };
// Deatheater Stroud: "When damage is healed from an opposing ally, this ally deals that much shadow damage to that ally's controller's hero."
FX[21145] = { on: { healed: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (t && isAllyLike(t) && d.amt > 0 && isFoePid(s, pid, d.tpid)) trig(s, { id: 21145, k: 'go', a: { pid, uid: c.uid, n: d.amt, opp: d.tpid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid) && me(s, a.opp)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.opp).uid, amt: a.n, dt: 'Shadow' }); } } };
// Eralysa Sunshot: "When this ally enters play, she deals 2 ranged damage to target opposing Monster hero or ally."
FX[21147] = fxMix(onEnter(21147, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Eralysa Sunshot: 2 Fernkampfschaden an gegnerisches Monster'), 'Eralysa Sunshot', targetCands(s, a.pid, { char: true, side: 'enemy', filter: isMonster22 }), '21147:do', a), do: (s, a, v) => allyDmg20(s, a, v, 2, 'Ranged') } });
// Hagtrix the Mindsifter: "At the start of your turn, each opponent discards a card. <p> When an opponent discards a card, this ally heals damage from your hero equal to that card's cost."
FX[21148] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21148, k: 'disc', a: { pid } }); },
        discarded: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) { const l = locate(s, d.uid), n = l && l.c ? (CARDS[l.c.id] || {}).cost || 0 : 0; trig(s, { id: 21148, k: 'heal', a: { pid, uid: c.uid, n } }); } } },
    k: { disc: (s, a) => foePids(s, a.pid).filter(i => !me(s, i).out).forEach(i => q(s, { op: 'call', k: 'E:discard', a: { pid: i, n: 1, src: 'Hagtrix the Mindsifter' } })),
        heal: (s, a) => { if (a.n > 0 && findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } } };
// Izzy Quizfiz: "(2) >>> Ready this ally."
FX[21150] = { powers: [{ key: 'izzy', label: tr('Diesen Ally bereit machen'), cost: 2, resolve: (s, it, src) => { const c = findCharacter(s, src.uid); if (c) readyCard(s, c); } }] };
// Jagrok, Herald of Trickery: "Empower Rogue: … you may destroy target exhausted ally."
FX[21151] = empower22(21151, 'Rogue', (s, a) => mayPick(s, a.pid, tr('Jagrok: erschöpften Ally zerstören?'), 'Jagrok, Herald of Trickery', targetCands(s, a.pid, { ally: true, filter: c => c.exhausted }), '21151:do', a));
FX[21151].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && t.exhausted && empowerOk22(s, a.pid, 'Rogue', a.uid)) destroy(s, t); };
// Jaron, Herald of the Hunt: "Empower Hunter: … destroy target attacking ally."
FX[21152] = empower22(21152, 'Hunter', (s, a) => mustPick(s, a.pid, tr('Jaron: angreifenden Ally zerstören'), 'Jaron, Herald of the Hunt', targetCands(s, a.pid, { ally: true, filter: c => !!s.battle && s.battle.att === c.uid }), '21152:do', a));
FX[21152].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && s.battle && s.battle.att === t.uid && empowerOk22(s, a.pid, 'Hunter', a.uid)) destroy(s, t); };
// Jex'ali: "When this ally enters play, she heals 4 damage from your hero. Then, if your hero is undamaged, you may draw a card."
FX[21153] = fxMix(onEnter(21153, 'go'), { k: { go: (s, a) => { const h = heroOf(s, a.pid); if (findCharacter(s, a.uid)) heal(s, a.uid, h.uid, 4); if (!(heroOf(s, a.pid).damage > 0)) yesNo(s, a.pid, tr('Jex\'ali: Karte ziehen?'), 'Jex\'ali', '21153:do', a, true); },
    do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } });
// Kalam'ti: "When this ally enters play, he deals 3 fire damage to each opposing hero and ally that was dealt damage this turn."
FX[21155] = fxMix(onEnter(21155, 'go'), { k: { go: (s, a) => { if (findCharacter(s, a.uid)) opposingChars(s, a.pid).filter(c => hurtThisTurn(s, c.uid)).forEach(c => dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: c.uid, amt: 3, dt: 'Fire' })); } } });
// Kelena Ashford: "When this ally enters play, if you control a Demon or Pet, she deals 4 fire damage to target hero."
const kelena22 = (s, pid) => ownAllies20(s, pid, c => hasType(c, 'Demon') || !!c.isPet).length > 0 || hasType(heroOf(s, pid), 'Demon');
FX[21157] = { enter: (s, c, pid) => { if (kelena22(s, pid)) trig(s, { id: 21157, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { if (kelena22(s, a.pid)) mustPick(s, a.pid, tr('Kelena Ashford: 4 Feuerschaden an Ziel-Held'), 'Kelena Ashford', targetCands(s, a.pid, { hero: true }), '21157:do', a); }, do: (s, a, v) => allyDmg20(s, a, v, 4, 'Fire') } };
// Kinza, Mistress of the Elements: "When you play a non-Ongoing ability, you may pay (2). If you do, copy that ability."
FX[21158] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && d.card.type === 'Ability' && !d.card.ongoing) trig(s, { id: 21158, k: 'ask', a: { pid, uid: c.uid, card: d.card.uid } }); } },
    k: { ask: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 2 && (s.chain || []).some(i => i.kind === 'card' && i.card && i.card.uid === a.card)) yesNo(s, a.pid, tr('Kinza: (2) zahlen und die Fähigkeit kopieren?'), 'Kinza, Mistress of the Elements', '21158:do', a, true); },
        do: (s, a, v) => { if (v && payRes(me(s, a.pid), 2)) copyChainCard(s, a.pid, a.card, 'Kinza, Mistress of the Elements'); } } };
// Krezza the Explosive: "When this ally deals damage to an opposing hero, she also deals 2 arcane damage to target opposing ally."
FX[21159] = fxMix(selfDealtFoeHero22(21159, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Krezza: 2 Arkanschaden an gegnerischen Ally'), 'Krezza the Explosive', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '21159:do', a), do: (s, a, v) => allyDmg20(s, a, v, 2, 'Arcane') } });
// Kromdar, Herald of War: "Empower Warrior: … you may destroy target damaged ally."
FX[21160] = empower22(21160, 'Warrior', (s, a) => mayPick(s, a.pid, tr('Kromdar: beschädigten Ally zerstören?'), 'Kromdar, Herald of War', targetCands(s, a.pid, { ally: true, filter: c => (c.damage || 0) > 0 }), '21160:do', a));
FX[21160].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && (t.damage || 0) > 0 && empowerOk22(s, a.pid, 'Warrior', a.uid)) destroy(s, t); };
// Lordann the Bloodreaver: "Protector <p> This ally has +3 / +3 while your hero has 15 or more damage."
const lordann22 = (s, src, sp, c) => c.uid === src.uid && (heroOf(s, sp).damage || 0) >= 15 ? 3 : 0;
FX[21161] = { aura: { atk: lordann22, hp: lordann22 } };
// Mazu'kon: "Ferocity <p> When this ally is destroyed, put a 6 [Nature] / 6 [Health] Troll Shaman ally token named Mazu'kon into play with Ferocity."
FX[21162] = { leave: onDestroyed(21162), k: { died: (s, a) => tok22(s, a.pid, 'mazukon') } };
// Moro Wildmesa: "When this ally enters play, target ally has +3 ATK this turn."
FX[21163] = fxMix(onEnter(21163, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Moro Wildmesa: Ally erhält +3 ATK'), 'Moro Wildmesa', targetCands(s, a.pid, { ally: true }), '21163:do', a, u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === a.pid ? 3 + (c.exhausted ? 0 : 2) : -5; }),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: 3, turn: s.turn }); } } });
// Nazuk Darkblood: "(2) >>> This ally has Ferocity this turn."
FX[21164] = { powers: [{ key: 'nazuk', label: tr('Ferocity in diesem Zug'), cost: 2, resolve: (s, it, src) => { const c = findCharacter(s, src.uid); if (c) addTM(c, { k: 'ferocity', turn: s.turn }); } }] };
// Parexia, Herald of the Shadows: "Empower Priest: … target opponent discards two random cards."
FX[21165] = empower22(21165, 'Priest', (s, a) => pickOpp22(s, a.pid, 'Parexia, Herald of the Shadows', '21165:do', a));
FX[21165].k.do = (s, a, v) => { const o = v && me(s, v); if (!o || !empowerOk22(s, a.pid, 'Priest', a.uid)) return;
    for (let i = 0; i < 2 && o.hand.length; i++) { const c = o.hand[Math.floor(Math.random() * o.hand.length)]; L(s, tr`Parexia: ${o.hero.name} wirft zufällig ${c.name} ab.`, '', a.pid); EK.discardDo(s, {}, c.uid); if (o.hand.includes(c)) break; } };
// Prazo Whiptrick: "You pay (3) less to play this ally if you played an equipment this turn."
onEvt('cardPlayed', (s, d) => { if (d.card && isEquip(d.card)) (s.eqp22 || (s.eqp22 = {}))[d.pid] = s.turn; });
FX[21166] = { selfCost: (s, pid) => (s.eqp22 || {})[pid] === s.turn ? -3 : 0 };
// Runzik Shrapnelwhiz: "When this ally enters play, he deals 1 ranged damage to target opposing ally."
FX[21167] = fxMix(onEnter(21167, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Runzik: 1 Fernkampfschaden an gegnerischen Ally'), 'Runzik Shrapnelwhiz', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '21167:do', a), do: (s, a, v) => allyDmg20(s, a, v, 1, 'Ranged') } });
// Treespeaker Onaha: "When damage is healed from this ally, put that many 1 [Melee] / 1 [Health] Treant ally tokens into play."
FX[21170] = { on: { healed: (s, c, d, pid) => { if (d.tgt === c.uid && d.amt > 0) trig(s, { id: 21170, k: 'go', a: { pid, n: d.amt } }); } }, k: { go: (s, a) => tok22(s, a.pid, 'treant', a.n) } };
// Vol'jin, Darkspear Chieftain: "At the end of your turn, target opposing [Alliance] or Monster ally becomes 1 / 1, loses and can't have powers, and is also a Frog
// until it leaves play (even if Vol'jin leaves play)."
FX[21171] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21171, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Vol\'jin: gegnerischer Alliance- oder Monster-Ally wird ein Frosch'), 'Vol\'jin, Darkspear Chieftain', targetCands(s, a.pid, { ally: true, side: 'enemy', filter: c => c.faction === 'Alliance' || isMonster22(c) }), '21171:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; frog22(s, t); addTM(t, { k: 'voljin22' }); } } };
// Vuza'jin: "(2) >>> Token allies you control have +1 ATK this turn."
FX[21172] = { powers: [{ key: 'vuzajin', label: tr('Eigene Token-Allies +1 ATK'), cost: 2, canUse: (s, pid) => ownAllies20(s, pid, c => c.isToken).length > 0 || tr('Keine Token-Allies'),
    resolve: (s, it) => ownAllies20(s, it.pl, c => c.isToken).forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })) }] };
// Yana'mi: "When you attach an ability to a hero or ally, draw a card."
FX[21173] = { on: { entersPlay: (s, c, d, pid) => { if (d.pid !== pid) return; const x = findCharacter(s, d.uid), h = x && x.type === 'Ability' && x.attachedTo && findCharacter(s, x.attachedTo);
    if (h && (h.type === 'Hero' || isAllyLike(h))) trig(s, { id: 21173, k: 'go', a: { pid } }); } }, k: { go: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Zarixx, Herald of Death: "Empower Death Knight: … put a 3/3 Ghoul ally token into play, and token allies you control have +1 ATK and Ferocity this turn."
FX[21174] = empower22(21174, 'Death Knight', (s, a) => { tok22(s, a.pid, 'ghoul'); ownAllies20(s, a.pid, c => c.isToken).forEach(c => { addTM(c, { k: 'atk', v: 1, turn: s.turn }); addTM(c, { k: 'ferocity', turn: s.turn }); }); });
// Zizzlix Drizzledrill: "Opponents can't target this ally."
FX[21175] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && c.uid === src.uid } };
// Zudzo, Herald of the Elements: "Empower Shaman: … deals 3 nature damage to target hero or ally and heals 3 damage from a second target hero or ally."
FX[21176] = empower22(21176, 'Shaman', (s, a) => mustPick(s, a.pid, tr('Zudzo: 3 Naturschaden an Ziel'), 'Zudzo, Herald of the Elements', targetCands(s, a.pid, { char: true }), '21176:dmg', a));
FX[21176].k.dmg = (s, a, v) => { const b = { ...a, t1: v }; mustPick(s, a.pid, tr('Zudzo: 3 Schaden heilen bei zweitem Ziel'), 'Zudzo, Herald of the Elements', targetCands(s, a.pid, { char: true }).filter(u => u !== v), '21176:heal', b, u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === a.pid ? Math.min(3, c.damage || 0) : -3; }); };
FX[21176].k.heal = (s, a, v) => { if (!findCharacter(s, a.uid) || !empowerOk22(s, a.pid, 'Shaman', a.uid)) return; const t = a.t1 && findCharacter(s, a.t1); if (t) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: t.uid, amt: 3, dt: 'Nature' }); if (v && findCharacter(s, v)) heal(s, a.uid, v, 3); };
for (let id = 21141; id <= 21176; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Monster-Allies (177–222)
// Enrage (CR Glossar): "As this card enters play, you may reveal the top card of your deck." – hier mit "When you reveal an ally this way, +2 ATK und Ferocity this turn"
const enrage22 = (id) => ({ asEnters: (s, it) => { if (!me(s, it.pl).deck.length) { q(s, { op: 'call', k: 'E:asEntered', a: { it, set: { enr22: 0 } } }); return; }
        yesNo(s, it.pl, tr`${CARDS[id].name}: Enrage – oberste Karte aufdecken?`, CARDS[id].name, 'E:enrage22', { it, id }, true); },
    enter: (s, c, pid) => { if (c.enr22 === s.turn) trig(s, { id, k: 'enr', a: { pid, uid: c.uid } }); },
    k: { enr: (s, a) => { const c = findCharacter(s, a.uid); if (c) { addTM(c, { k: 'atk', v: 2, turn: s.turn }); addTM(c, { k: 'ferocity', turn: s.turn }); } } } });
EK.enrage22 = (s, a, v) => { const set = { enr22: 0 }, p = me(s, a.it.pl);
    if (v && p.deck.length) { const top = p.deck[p.deck.length - 1]; L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[top].name}`, '', p.id); fxReveal(s, p.id, top, CARDS[a.id].name); if (isAllyCard(CARDS[top])) set.enr22 = s.turn;
        if (deckRevealedTop(s, p.id, 1, CARDS[a.id].name, { k: 'E:enrage22b', a: { it: a.it, set } })) return; }   // Warp: "When you reveal an ally" gilt trotzdem
    q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set } }); };
EK.enrage22b = (s, a) => q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: a.set } });
const murlocEnters22 = (id, k) => ({ on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && isMurloc22(a)) trig(s, { id, k, a: { pid, uid: c.uid, who: d.uid } }); } } });
const murlocAura22 = (v) => (s, src, sp, c) => isMurloc22(c) && ctrlOf(s, c) === sp ? v : 0;
// "Reveal the top card of your deck." – Karte bleibt oben; Warp / "revealed from your deck" über deckRevealedTop. Fortsetzung k bekommt
// a.top (die aufgedeckte Karte, auch nach Warp – für "its cost" u. ä.) und a.ids ([top], oder [] wenn Warp sie entfernt hat). Leeres Deck: k wird nicht gerufen.
const revealTop22 = (s, pid, src, k, a = {}) => { const p = me(s, pid); if (!p.deck.length) return; const top = p.deck[p.deck.length - 1]; L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[top].name}`, '', pid); fxReveal(s, pid, top, src);
    const b = { ...a, top }; if (deckRevealedTop(s, pid, 1, src, { k, a: b })) return; callK(s, k, { ...b, ids: [top], warpOut: [] }); };
EK.noop22 = () => {};
// Gilblin Deathscrounger: nur Helden angreifen; zu Zugbeginn aus dem Friedhof zurück (anderen Monster-Ally aus dem Friedhof entfernen)
ATTACK_FILTER.push((s, att, list) => att.id === 21178 && active(s, att) ? list.filter(d => d.type === 'Hero') : list);
onEvt('startOfTurn', (s, d) => { const p = me(s, d.pid); if (p) p.graveyard.filter(c => c.id === 21178).forEach(c => pushTrig(s, p.id, 21178, [{ op: 'trig', id: 21178, k: 'gy', a: { pid: p.id, uid: c.uid } }], c.uid)); });
FX[21178] = { k: { gy: (s, a) => { if (!gyCard(s, a.uid)) return; mayPick(s, a.pid, tr('Gilblin Deathscrounger: anderen Monster-Ally im Friedhof entfernen, um ihn ins Spiel zu bringen?'), 'Gilblin Deathscrounger',
        gyCands(s, a.pid, x => x.uid !== a.uid && isAllyCard(CARDS[x.id]) && isMonster22(CARDS[x.id])), '21178:do', a, u => 3 - (CARDS[(gyCard(s, u) || { c: {} }).c.id] || {}).cost || 0); },
    do: (s, a, v) => { if (!v || !gyCard(s, v) || !gyCard(s, a.uid)) return; gyRemove(s, v); if (gyCard(s, v)) return; fromGyToPlay(s, a.uid, a.pid); } } };
// Gilblin Hoarder: "[Activate] >>> Put target equipment you control into its owner's hand."
FX[21179] = { powers: [actPow('hoard', tr('Eigene Ausrüstung auf die Hand'), { slots: (s, pid) => [{ label: tr('Eigene Ausrüstung'), cands: targetCands(s, pid, { equipment: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) bounce(s, t); } })] };
// Gilblin Plunderer: "Empower Monster: … you may destroy target equipment."
FX[21180] = empower22(21180, 'Monster', (s, a) => mayPick(s, a.pid, tr('Gilblin Plunderer: Ausrüstung zerstören?'), 'Gilblin Plunderer', targetCands(s, a.pid, { equipment: true }), '21180:do', a));
FX[21180].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && empowerOk22(s, a.pid, 'Monster', a.uid)) destroy(s, t); };
// Gilblin Trickster: "When an equipment enters play under your control, Delve."
FX[21181] = { on: { entersPlay: (s, c, d, pid) => { const x = findCharacter(s, d.uid); if (x && isEquip(x) && ctrlOf(s, x) === pid) trig(s, { id: 21181, k: 'go', a: { pid } }); } }, k: { go: (s, a) => delve22(s, a.pid, 'Gilblin Trickster') } };
// Bobbler / Bubblegil / Chumly / Slippyfist / Snurky: "This and other Murloc allies you control have …"
FX[21182] = { aura: { assault: murlocAura22(2) } };
FX[21184] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && isMurloc22(c) && ctrlOf(s, c) === sp } };
FX[21185] = { aura: { atk: murlocAura22(1), hp: murlocAura22(1) } };
FX[21190] = { aura: { kw: (s, src, sp, c, k) => k === 'elusive' && isMurloc22(c) && ctrlOf(s, c) === sp && !c.exhausted } };
FX[21191] = { aura: { kw: (s, src, sp, c, k) => k === 'stealth' && isMurloc22(c) && ctrlOf(s, c) === sp } };
// Brighteye: Murloc kommt ins Spiel → dieser Ally heilt 3 Schaden bei Ziel-Held oder -Ally
FX[21183] = fxMix(murlocEnters22(21183, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Brighteye: 3 Schaden heilen'), 'Brighteye', targetCands(s, a.pid, { char: true }), '21183:do', a, u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === a.pid ? Math.min(3, c.damage || 0) : -3; }),
    do: (s, a, v) => { if (v && findCharacter(s, v)) heal(s, a.uid, v, 3); } } });
// Crabbyfin: Murloc kommt ins Spiel → darf 1/1 Crab-Monster-Token
FX[21186] = fxMix(murlocEnters22(21186, 'go'), { k: { go: (s, a) => yesNo(s, a.pid, tr('Crabbyfin: 1/1 Crab ins Spiel?'), 'Crabbyfin', '21186:do', a, true), do: (s, a, v) => { if (v) tok22(s, a.pid, 'crab'); } } });
// Gobbler: Angriff → darf Murloc aus dem Deck suchen; Gobbler oder ein anderer eigener Murloc-Ally wird zerstört → jeder Gegner zerstört einen eigenen Ally
const gobbler22 = (s, pid) => foePids(s, pid).filter(i => !me(s, i).out).forEach(i => q(s, { op: 'call', k: '21187:each', a: { pid: i } }));
FX[21187] = { leave: onDestroyed(21187),
    on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 21187, k: 'search', a: { pid } }); },
        died: (s, c, d, pid) => { const cd = CARDS[d.snap.id]; if (d.snap.wasCtrl === pid && d.snap.uid !== c.uid && isAllyCard(cd) && hasType(cd, 'Murloc')) trig(s, { id: 21187, k: 'died', a: { pid } }); } },
    k: { search: (s, a) => q(s, { op: 'call', k: 'E:search22', a: { pid: a.pid, pred: 'murloc', src: 'Gobbler' } }), died: (s, a) => gobbler22(s, a.pid),
        each: (s, a) => { const l = ownAllies20(s, a.pid); if (l.length) mustPick(s, a.pid, tr('Gobbler: Einen eigenen Ally zerstören'), 'Gobbler', l.map(c => c.uid), '21187:do', a, u => -cardValue(s, findCharacter(s, u))); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
// Nibbler: Murloc kommt ins Spiel → er macht 1 Nahkampfschaden an gegnerischen Ziel-Helden
FX[21189] = fxMix(murlocEnters22(21189, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Nibbler: 1 Nahkampfschaden an gegnerischen Helden'), 'Nibbler', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '21189:do', a),
    do: (s, a, v) => { if (v && findCharacter(s, v) && findCharacter(s, a.who)) dealDamage(s, { src: a.who, srcPl: a.pid, tgt: v, amt: 1, dt: 'Melee' }); } } });
// Swarmtooth: Murloc kommt ins Spiel → darf oberste Karte aufdecken; Murloc → auf die Hand
FX[21192] = fxMix(murlocEnters22(21192, 'go'), { k: { go: (s, a) => { if (me(s, a.pid).deck.length) yesNo(s, a.pid, tr('Swarmtooth: oberste Karte aufdecken?'), 'Swarmtooth', '21192:do', a, true); },
    do: (s, a, v) => { if (v) revealTop22(s, a.pid, 'Swarmtooth', '21192:put', a); },
    put: (s, a) => { const p = me(s, a.pid), top = a.ids[0]; if (top && hasType(CARDS[top], 'Murloc')) { p.deck.pop(); p.hand.push(makeCardInst(top, false, a.pid)); } } } });
// Buldrug / Zor'chal the Shadowseer / Faceless Sapper: Enrage
FX[21193] = enrage22(21193); FX[21198] = enrage22(21198); FX[21200] = enrage22(21200);
// Neph'Lahim: Smash (Kartendaten) – andere eigene Ogre-Helden und -Allies haben Assault 2 und Smash
const ogre22 = (s, src, sp, c) => c.uid !== src.uid && (c.type === 'Hero' || isAllyLike(c)) && ctrlOf(s, c) === sp && hasType(c, 'Ogre');
FX[21195] = { aura: { assault: (s, src, sp, c) => ogre22(s, src, sp, c) ? 2 : 0, kw: (s, src, sp, c, k) => k === 'smash' && ogre22(s, src, sp, c) } };
// Tar'gak the Felcrazed: (1) weniger je eigenem Monster-Held und -Ally
FX[21196] = { selfCost: (s, pid) => -ownMonsters22(s, pid).length };
// Thrug the Hurler: "Empower Monster: … 4 melee damage to target hero or ally."
FX[21197] = empower22(21197, 'Monster', (s, a) => mustPick(s, a.pid, tr('Thrug: 4 Nahkampfschaden an Ziel'), 'Thrug the Hurler', targetCands(s, a.pid, { char: true }), '21197:do', a));
FX[21197].k.do = (s, a, v) => { if (v && empowerOk22(s, a.pid, 'Monster', a.uid)) allyDmg20(s, a, v, 4, 'Melee'); };
// Commander Ulthok: Monster Hero Required (Kartendaten monsterReq); Fähigkeit/Ally/Ausrüstung benennen, beim Ziel-Gegner Deck, Friedhof und Hand durchsuchen und alle gleichnamigen Karten entfernen
FX[21199] = fxMix(onEnter(21199, 'go'), { k: { go: (s, a) => pickOpp22(s, a.pid, 'Commander Ulthok', '21199:opp', a),
    opp: (s, a, v) => { if (!v) return; const o = me(s, v), seen = {}; [...o.hand, ...o.graveyard].forEach(c => { seen[c.name] = (seen[c.name] || 0) + 1; }); o.deck.forEach(id => { const n = CARDS[id].name; seen[n] = (seen[n] || 0) + 1; });
        ask(s, { pid: a.pid, prompt: tr('Commander Ulthok: Fähigkeit, Ally oder Ausrüstung benennen'), src: 'Commander Ulthok', opts: nameOptions(s, a.pid, c => c.type === 'Ability' || isAllyCard(c) || isEquip(c), c => (seen[c.name] || 0) * 3 + (c.cost || 0) * 0.1), k: '21199:do', a: { ...a, opp: v }, auto: false }); },
    do: (s, a, v) => { const o = me(s, a.opp); if (!o || !v) return; const n = [];
        for (const c of o.hand.filter(c => c.name === v)) { o.hand.splice(o.hand.indexOf(c), 1); (o.removed = o.removed || []).push(c); evt(s, 'handLeft', { pid: o.id, uid: c.uid }); n.push(c.name); }
        for (const c of o.graveyard.filter(c => c.name === v)) { if (gyLocked(s, o.id)) break; gyRemove(s, c.uid); n.push(c.name); }
        const keep = []; for (const id of o.deck) { if (CARDS[id].name === v) { (o.removed = o.removed || []).push(makeCardInst(id, false, o.id)); n.push(v); } else keep.push(id); } o.deck = shuffleDeck(keep);
        L(s, tr`Commander Ulthok: „${v}“ – ${n.length} Karte(n) von ${o.hero.name} aus dem Spiel entfernt.`, '', a.pid); } } });
// Faceless Watcher: nur spielbar mit drei oder mehr eigenen Monster-Helden und/oder -Allies
FX[21201] = { canPlay: (s, pid) => ownMonsters22(s, pid).length >= 3 || tr('Erst mit drei eigenen Monstern') };
// Deep Subjugator: +2/+2, solange du einen anderen Merciless One kontrollierst
const subj22 = (s, src, sp, c) => c.uid === src.uid && ownChars20(s, sp, x => x.uid !== src.uid && hasType(x, 'Merciless One')).length > 0 ? 2 : 0;
FX[21202] = { aura: { atk: subj22, hp: subj22 } };
// Mindbender Ghur'sha: je nach Anzahl anderer eigener Monster Ferocity (1+), Assault 4 (2+), Invincible (3+)
const ghur22 = (s, src) => ownMonsters22(s, ctrlOf(s, src), src.uid).length;
FX[21203] = { aura: { kw: (s, src, sp, c, k) => c.uid === src.uid && ((k === 'ferocity' && ghur22(s, src) >= 1) || (k === 'invincible' && ghur22(s, src) >= 3)), assault: (s, src, sp, c) => c.uid === src.uid && ghur22(s, src) >= 2 ? 4 : 0 } };
// Idra'kess Enchantress: [Activate], diesen und zwei andere eigene Allies zerstören >>> Ozumat aus Hand und/oder Deck ins Spiel
FX[21204] = { powers: [actPow('ozumat', tr('Ozumat aus Hand oder Deck ins Spiel'), { canUse: (s, pid, c) => ownAllies20(s, pid, x => !c || x.uid !== c.uid).length >= 2 || tr('Du brauchst zwei weitere eigene Allies'),
    payExtra: (s, it, src) => pickN22(s, it.pl, tr('Idra\'kess Enchantress: zwei weitere eigene Allies zerstören'), 'Idra\'kess Enchantress', ownAllies20(s, it.pl, x => x.uid !== src.uid).map(c => c.uid), 2, '21204:pay', { src: src.uid }, false),
    resolve: (s, it) => { const p = me(s, it.pl), opts = []; const h = p.hand.find(c => c.name === 'Ozumat'); if (h) opts.push({ label: tr('Ozumat aus der Hand'), v: 'hand', ai: 2 });
        if (p.deck.some(id => CARDS[id].name === 'Ozumat')) opts.push({ label: tr('Ozumat aus dem Deck'), v: 'deck', ai: 3 }); opts.push({ label: tr('Nichts'), v: 0, ai: 0 });
        s._hidden = true; ask(s, { pid: it.pl, prompt: tr('Idra\'kess Enchantress: Ozumat suchen'), src: 'Idra\'kess Enchantress', opts, k: '21204:do', a: { pid: it.pl }, auto: false }); } })],
    k: { pay: (s, a, v) => { const it = s.chainPrep; if (!it || !v || v.length < 2) return abortPrep(s, tr('Keine zwei Allies')); const self = findCharacter(s, a.src); if (self) destroy(s, self, { cause: 'cost' }); v.forEach(u => { const c = findCharacter(s, u); if (c) destroy(s, c, { cause: 'cost' }); }); finishPrep(s); },
        do: (s, a, v) => { const p = me(s, a.pid); if (v === 'hand') { const c = p.hand.find(x => x.name === 'Ozumat'); if (c) { p.hand.splice(p.hand.indexOf(c), 1); evt(s, 'handLeft', { pid: p.id, uid: c.uid }); putIntoPlay(s, c, p.id); } }
            else if (v === 'deck') { const i = p.deck.findIndex(id => CARDS[id].name === 'Ozumat'); if (i >= 0) { const id = p.deck.splice(i, 1)[0]; putIntoPlay(s, makeCardInst(id, false, p.id), p.id); } }
            if (v !== 'hand') p.deck = shuffleDeck(p.deck); } } };
// Idra'kess Mistress: Angriff → 1 Frostschaden an jeden [Horde]- und [Alliance]-Helden und -Ally
FX[21205] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 21205, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (!findCharacter(s, a.uid)) return; allPl(s).flatMap(p => [p.hero, ...alliesOf(p)]).filter(c => c.faction === 'Horde' || c.faction === 'Alliance').forEach(c => dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: c.uid, amt: 1, dt: 'Frost' })); } } };
// Lady Naz'jar: (3), zwei eigene Naga-Helden und/oder -Allies erschöpfen >>> 5 Frostschaden; ein so getroffener Charakter kann in diesem Zug nicht angreifen oder erschöpfen
const naga22 = (s, pid) => ownChars20(s, pid, c => hasType(c, 'Naga') && !c.exhausted && !cantExhaust(s, c));
FX[21206] = { powers: [{ key: 'nazjar', label: tr('5 Frostschaden an Ziel'), cost: 3, canUse: (s, pid) => naga22(s, pid).length >= 2 || tr('Du brauchst zwei bereite Naga'), slots: slotChar(tr('Ziel'), true),
    payExtra: (s, it) => pickN22(s, it.pl, tr('Lady Naz\'jar: zwei Naga erschöpfen'), 'Lady Naz\'jar', naga22(s, it.pl).map(c => c.uid), 2, '21206:pay', {}, false),
    resolve: (s, it, src) => { const t = T(it)[0]; if (t && findCharacter(s, src.uid)) dealDamage(s, { src: src.uid, srcPl: it.pl, tgt: t, amt: 5, dt: 'Frost', after: { k: '21206:hit', a: { t } } }); } }],
    k: { pay: (s, a, v) => { const it = s.chainPrep; if (!it || !v || v.length < 2) return abortPrep(s, tr('Keine zwei Naga')); v.forEach(u => { const c = findCharacter(s, u); if (c) exhaust(s, c); }); finishPrep(s); },
        hit: (s, a) => { const t = a.dealt > 0 && findCharacter(s, a.t); if (t) { addTM(t, { k: 'cantAttack', turn: s.turn }); addTM(t, { k: 'cantExhaust', turn: s.turn }); } } } };
// Naz'jar Sorceress: "[Activate] >>> Target ally can't attack this turn."
FX[21209] = { powers: [actPow('sorc', tr('Ziel-Ally kann nicht angreifen'), { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'cantAttack', turn: s.turn }); } })] };
// Sira'kess Tide Priestess: "Empower Monster: … you may put target ally from your graveyard into your hand."
FX[21210] = empower22(21210, 'Monster', (s, a) => mayPick(s, a.pid, tr('Sira\'kess Tide Priestess: Ally aus dem Friedhof auf die Hand?'), 'Sira\'kess Tide Priestess', gyCands(s, a.pid, x => isAllyCard(CARDS[x.id])), '21210:do', a, u => (CARDS[(gyCard(s, u) || { c: {} }).c.id] || {}).cost || 0));
FX[21210].k.do = (s, a, v) => { if (v && gyCard(s, v) && empowerOk22(s, a.pid, 'Monster', a.uid)) fromGyToHand(s, v); };
// Abyssal Seahorse: (1), [Activate] >>> oberste Karte aufdecken; Quest oder Location → erschöpft als zusätzliche Ressource
FX[21211] = { powers: [actPow('seahorse', tr('Oberste Karte aufdecken'), { cost: 1, canUse: (s, pid) => me(s, pid).deck.length > 0 || tr('Deck leer'),
    resolve: (s, it) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; const t = CARDS[id].type;
        if (t === 'Quest' || t === 'Location') extraRes16(s, it.pl, { exhausted: true, src: 'Abyssal Seahorse' }); else revealTop22(s, it.pl, 'Abyssal Seahorse', 'E:noop22'); } })] };
// Gnash: "When Gnash enters play, destroy all allies with cost 3 or less."
FX[21212] = fxMix(onEnter(21212, 'go'), { k: { go: (s, a) => allPl(s).flatMap(p => alliesOf(p)).filter(c => (c.cost || 0) <= 3).forEach(c => destroy(s, c)) } });
// Kolorath: "When Kolorath enters play, put all non-[Frost] allies into their owner's hands."
FX[21213] = fxMix(onEnter(21213, 'go'), { k: { go: (s, a) => allPl(s).flatMap(p => alliesOf(p)).filter(c => c.atkType !== 'Frost').forEach(c => { if (findCharacter(s, c.uid)) bounce(s, c); }) } });
// Nespirah: Schaden an einen gegnerischen Helden wird stattdessen beliebig auf gegnerische Helden und/oder Allies verteilt
FX[21214] = {};
DMG_PRE.push((s, o) => { if (o.nesp22 || !(o.amt > 0)) return; const src = o.src && findCharacter(s, o.src); if (!src || src.id !== 21214 || !active(s, src)) return;
    const t = findCharacter(s, o.tgt), pid = ctrlOf(s, src); if (!t || t.type !== 'Hero' || !isFoePid(s, pid, ctrlOf(s, t))) return;
    const full = { ...o, nesp22: true }; o.amt = 0; q(s, { op: 'call', k: 'E:nesp22', a: { pid, o: full, left: full.amt, map: {} } }); });
EK.nesp22 = (s, a) => { if (a.left <= 0) { for (const u in a.map) if (findCharacter(s, u)) dealDamage(s, { ...a.o, tgt: u, amt: a.map[u] }); return; }
    mustPick(s, a.pid, tr`Nespirah: 1 Schaden zuweisen (noch ${a.left})`, 'Nespirah', opposingChars(s, a.pid).map(c => c.uid), 'E:nesp22Add', a); };
EK.nesp22Add = (s, a, v) => { const m = { ...a.map }; m[v] = (m[v] || 0) + 1; q(s, { op: 'call', k: 'E:nesp22', a: { ...a, left: a.left - 1, map: m } }); };
// Ozumat: Ferocity (Daten), Eternal; wird er Ziel einer gegnerischen Karte oder Wirkung → 10 Schattenschaden an den Helden dieses Gegners
FX[21215] = fxMix(eternal22('Ozumat'), { on: { targeted: (s, c, d, pid) => { if (d.uids.includes(c.uid) && isFoePid(s, pid, d.pl)) trig(s, { id: 21215, k: 'go', a: { pid, uid: c.uid, opp: d.pl } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid) && me(s, a.opp)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.opp).uid, amt: 10, dt: 'Shadow' }); } } });
// Revenant of Neptulon: Frost- oder [Frost]-Karte gespielt → darf 2 Frostschaden an Ziel-Held oder -Ally
FX[21216] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && isFrostCard(d.card)) trig(s, { id: 21216, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) mayPick(s, a.pid, tr('Revenant of Neptulon: 2 Frostschaden an Ziel?'), 'Revenant of Neptulon', targetCands(s, a.pid, { char: true }), '21216:do', a); }, do: (s, a, v) => allyDmg20(s, a, v, 2, 'Frost') } };
// Servant of Neptulon: [Activate] >>> nächste Frost- oder [Frost]-Karte in diesem Zug kostet (1) weniger
COST_MODS.push((s, pid, card) => isFrostCard(card) ? -pes(s, pid, 'serv22').filter(m => !m.used).length : 0);
onEvt('cardPlayed', (s, d) => { if (d.card && isFrostCard(d.card)) pes(s, d.pid, 'serv22').forEach(m => m.used = true); });
FX[21217] = { powers: [actPow('serv', tr('Nächste Frost-Karte (1) billiger'), { resolve: (s, it) => addPE(s, it.pl, { k: 'serv22' }) })] };
// Unstable Corruption: Kampfschaden an gegnerischen Helden → darf eine Token-Kopie erschöpft ins Spiel bringen
FX[21218] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 21218, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Unstable Corruption: Token-Kopie ins Spiel?'), 'Unstable Corruption', '21218:do', a, true), do: (s, a, v) => { if (!v) return; const t = makeToken(s, 21218, a.pid, { isToken: true }); if (t) exhaust(s, t); } } };
// Wasteland Tallstrider: Angriff → darf oberste Karte aufdecken; Quest oder Location → dieser und andere eigene Allies +2 ATK und Ferocity in diesem Zug
FX[21219] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 21219, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { if (me(s, a.pid).deck.length) yesNo(s, a.pid, tr('Wasteland Tallstrider: oberste Karte aufdecken?'), 'Wasteland Tallstrider', '21219:do', a, true); },
        do: (s, a, v) => { if (v) revealTop22(s, a.pid, 'Wasteland Tallstrider', '21219:atk', a); },
        atk: (s, a) => { const t = CARDS[a.top].type; if (t !== 'Quest' && t !== 'Location') return;   // "If you revealed …": auch nach Warp
            ownAllies20(s, a.pid).forEach(c => { addTM(c, { k: 'atk', v: 2, turn: s.turn }); addTM(c, { k: 'ferocity', turn: s.turn }); }); } } };
// Bloat the Bubble Fish: "(1) >>> This ally has +1 ATK this turn."
FX[21220] = { powers: [{ key: 'bloat', label: tr('+1 ATK in diesem Zug'), cost: 1, resolve: (s, it, src) => { const c = findCharacter(s, src.uid); if (c) addTM(c, { k: 'atk', v: 1, turn: s.turn }); } }] };
// Erunak Stonespeaker: beim Eintritt ein 0/2 Air-, Earth-, Fire- oder Water-Totem-Token; "Exhaust a Totem you control >>>" Air/Earth/Fire/Water
const TOTEM22 = { Air: 21508, Earth: 21509, Fire: 21510, Water: 21511 };
const totems22 = (s, pid, kind) => ownAllies20(s, pid, c => hasType(c, 'Totem') && (c.totem || c.name || '').startsWith(kind) && !c.exhausted && !cantExhaust(s, c));
const erunakPow22 = (kind, label, go) => ({ key: 'erunak' + kind, label, canUse: (s, pid) => totems22(s, pid, kind).length > 0 || tr`Kein bereites ${kind} Totem`,
    payExtra: (s, it) => { const l = totems22(s, it.pl, kind); ask(s, { pid: it.pl, prompt: tr`Welches ${kind} Totem erschöpfen?`, src: 'Erunak Stonespeaker', opts: l.map(t => ({ label: t.name, v: t.uid, ai: 1 })), k: '21221:pay', a: {} }); },
    resolve: (s, it, src) => { const c = findCharacter(s, src.uid); if (c) go(s, c, it.pl); } });
FX[21221] = fxMix(onEnter(21221, 'go'), { powers: [
        erunakPow22('Air', tr('Air: Erunak bereit machen'), (s, c) => readyCard(s, c)),
        erunakPow22('Earth', tr('Earth: Erunak hat Protector in diesem Zug'), (s, c) => addTM(c, { k: 'protector', turn: s.turn })),
        erunakPow22('Fire', tr('Fire: Erunak +5 ATK in diesem Zug'), (s, c) => addTM(c, { k: 'atk', v: 5, turn: s.turn })),
        erunakPow22('Water', tr('Water: Erunak heilt 5 Schaden bei sich'), (s, c) => heal(s, c.uid, c.uid, 5))],
    k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Erunak Stonespeaker: Welches Totem?'), src: 'Erunak Stonespeaker', opts: Object.keys(TOTEM22).map((k, i) => ({ label: k + ' Totem', v: k, ai: [3, 2, 4, 1][i] })), k: '21221:tok', a }),
        tok: (s, a, v) => { if (TOTEM22[v]) makeToken(s, TOTEM22[v], a.pid); },
        pay: (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v); if (!it || !c) return abortPrep(s, tr('Kein Totem')); exhaust(s, c); finishPrep(s); } } });
// Toshe Chaosrender: Gegner können keine Quests abschließen; +1/+1 je gegnerischer verdeckter Ressource
const toshe22 = (s, src, sp, c) => c.uid === src.uid ? foePids(s, sp).reduce((n, i) => n + me(s, i).resources.filter(r => !r.faceUp).length, 0) : 0;
FX[21222] = { aura: { noQuest: (s, src, sp, pid) => isFoePid(s, sp, pid), atk: toshe22, hp: toshe22 } };
// "You can complete opposing quests. (You get the rewards.)" – engine.js OPP_QUEST (COMPLETE_QUEST mit qpid)
OPP_QUEST.push((s, pid) => me(s, pid).allies.some(a => a.id === 21222 && active(s, a) && ctrlOf(s, a) === pid));
for (let id = 21177; id <= 21222; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];
CARD_ISSUES[21215] = 'Ozumat: löst nur aus, wenn er beim Spielen einer Karte oder Kraft als Ziel gewählt wird – nicht bei ausgelösten Effekten, die ihr Ziel erst beim Auflösen wählen.';

// ---------------------------------------------------------------- Ausrüstung (223–253)
// Periwinkle Cloak: in deinem Zug (2), [Activate] >>> jeder Spieler wirft eine Karte ab ODER jeder Spieler zieht eine Karte
FX[21223] = { powers: [actPow('peri', tr('Jeder wirft ab oder jeder zieht'), { cost: 2, myTurn: true,
    modes: (s, pid) => [{ label: tr('Jeder Spieler wirft eine Karte ab'), v: 'disc', ai: me(s, oppPid(s, pid)).hand.length - me(s, pid).hand.length }, { label: tr('Jeder Spieler zieht eine Karte'), v: 'draw', ai: 1 }],
    resolve: (s, it) => allPl(s).filter(p => !p.out).forEach(p => { if (it.mode === 'draw') drawCards(s, p, 1); else q(s, { op: 'call', k: 'E:discard', a: { pid: p.id, n: 1, src: 'Periwinkle Cloak' } }); }) })] };
// Shroud of Cooperation: beim Eintritt eine Klasse wählen; in deinem Zug (2), [Activate] >>> 1/1-Ally-Token dieser Klasse
FX[21224] = { asEnters: (s, it) => ask(s, { pid: it.pl, prompt: tr('Shroud of Cooperation: Klasse wählen'), src: 'Shroud of Cooperation', opts: CLASSES14.map(c => ({ label: c, v: c, ai: isCls22(heroOf(s, it.pl), c) ? 2 : 1 })), k: '21224:cls', a: { it } }),
    powers: [actPow('shroud', tr('1/1-Ally-Token der gewählten Klasse'), { cost: 2, myTurn: true, canUse: (s, pid, c) => !c || !!c.cls22 || tr('Keine Klasse gewählt'),
        resolve: (s, it, src) => { const cls = src.cls22; if (cls) makeToken(s, 21512, it.pl, { name: tr`${cls}-Token`, allyClass: cls, allyTypes: [cls] }); } })],
    k: { cls: (s, a, v) => q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: { cls22: v } } }) } };
// Triton Legplates: Ende jedes gegnerischen Zuges ohne Schaden am eigenen Helden → darf triton counter; in deinem Zug [Activate], fünf entfernen >>> Assault 10 und unverhinderbarer Kampfschaden
FX[21225] = { on: { endOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid) && !hurtThisTurn(s, heroOf(s, pid).uid)) trig(s, { id: 21225, k: 'add', a: { pid, uid: c.uid } }); } },
    powers: [actPow('triton', tr('Assault 10, unverhinderbarer Kampfschaden'), { myTurn: true, canUse: (s, pid, c) => !c || ((c.counters || {}).triton || 0) >= 5 || tr('Braucht fünf triton counters'),
        selfCost: (s, it, src) => removeCounter(s, src, 'triton', 5),
        resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'assault', v: 10, turn: s.turn }); addTM(h, { k: 'unprevCombat', turn: s.turn }); } })],
    k: { add: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Triton Legplates: triton counter hinzufügen?'), 'Triton Legplates', '21225:do', a, true); }, do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'triton', 1); } } };
// Big Cauldron of Battle: zu Zugbeginn zufällig Pain / Mind / Cunning / Power / Time (Time: zwei weitere Male)
FX[21227] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21227, k: 'roll', a: { pid, n: 1 } }); } },
    k: { roll: (s, a) => { const p = me(s, a.pid), h = p.hero; let n = a.n;
        while (n-- > 0) { const r = ['Pain', 'Mind', 'Cunning', 'Power', 'Time'][Math.floor(Math.random() * 5)]; L(s, tr`Big Cauldron of Battle: ${r}`, '', a.pid);
            if (r === 'Pain') heroDmg(s, a.pid, h.uid, 1, 'Arcane');
            else if (r === 'Mind') drawCards(s, p, 1);
            else if (r === 'Cunning') foePids(s, a.pid).filter(i => !me(s, i).out).forEach(i => q(s, { op: 'call', k: 'E:discard', a: { pid: i, n: 1, src: 'Big Cauldron of Battle' } }));
            else if (r === 'Power') opposingChars(s, a.pid).forEach(c => heroDmg(s, a.pid, c.uid, 3, 'Melee'));
            else n += 2; } } } };
// Blessing of the Old God: beim Eintritt eine Karte ziehen; [Activate], Klasse benennen und zerstören >>> eigener Ziel-Ally hat diese Klasse und verliert alle anderen in diesem Zug
const restoreCls22 = (c) => { if (c && c.cls22o) { c.allyClass = c.cls22o.allyClass; c.allyTypes = c.cls22o.allyTypes; delete c.cls22o; } };
STATE_FIX.push(s => { if (!s.cls22n) return false; let left = 0;
    for (const p of allPl(s)) for (const c of [...p.hand, ...p.graveyard, ...(p.removed || []), ...alliesOf(p)]) if (c.cls22o) { if (c.cls22o.turn !== s.turn || !findCharacter(s, c.uid) || !isAllyLike(c)) restoreCls22(c); else left++; }
    if (!left) delete s.cls22n; return false; });
FX[21228] = fxMix(onEnter(21228, 'draw'), { powers: [actPow('oldgod', tr('Klasse benennen: eigener Ally hat nur diese Klasse'), { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }],
        modes: (s, pid) => CLASSES14.map(c => ({ label: c, v: c, ai: isCls22(heroOf(s, pid), c) ? 2 : 1 })), selfCost: selfDestroyCost,
        resolve: (s, it) => { const t = T1(s, it), cls = it.mode; if (!t || !cls) return; if (!t.cls22o) t.cls22o = { allyClass: t.allyClass, allyTypes: t.allyTypes, turn: s.turn }; t.cls22o.turn = s.turn;
            t.allyClass = cls; t.allyTypes = [...(t.cls22o.allyTypes || []).filter(x => !CLASSES14.includes(x)), cls]; s.cls22n = 1; L(s, tr`${t.name} ist in diesem Zug ${cls}.`, '', it.pl); } })],
    k: { draw: (s, a) => drawCards(s, me(s, a.pid), 1) } });
// Bottled …: beim Eintritt Wirkung; "On your turn: Exhaust a <Klasse> hero or ally you control and destroy this item >>>" dieselbe Wirkung
const bottleCls22 = (s, pid, cls) => ownChars20(s, pid, c => isCls22(c, cls) && !c.exhausted && !cantExhaust(s, c));
const bottle22 = (id, cls, label, o) => fxMix(onEnter(id, 'enter'), { powers: [{ key: 'bottle', label, myTurn: true, slots: o.slots,
        canUse: (s, pid) => bottleCls22(s, pid, cls).length > 0 || tr`Du brauchst einen bereiten ${cls}`,
        payExtra: (s, it, src) => ask(s, { pid: it.pl, prompt: tr`${CARDS[id].name}: ${cls} erschöpfen`, src: CARDS[id].name, opts: bottleCls22(s, it.pl, cls).map(c => ({ label: c.name, v: c.uid, ai: c.type === 'Hero' ? 1 : 2 })), k: `${id}:pay`, a: { src: src.uid } }),
        resolve: (s, it) => o.go(s, it.pl, T(it, 0)[0], it) }],
    k: { enter: (s, a) => { if (!o.slots) { o.go(s, a.pid, null, null); return; } const sl = o.slots(s, a.pid)[0]; mustPick(s, a.pid, tr`${CARDS[id].name}: ${sl.label}`, CARDS[id].name, sl.cands, `${id}:tgt`, a); },
        tgt: (s, a, v) => { if (v) o.go(s, a.pid, v, null); },
        pay: (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v), self = findCharacter(s, a.src); if (!it || !c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); if (self) destroy(s, self, { cause: 'cost' }); finishPrep(s); } } });
const atkStealth22 = (s, pid, u) => { const t = u && findCharacter(s, u); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } };
FX[21229] = bottle22(21229, 'Rogue', tr('+2 ATK und Stealth'), { slots: slotChar(tr('Ziel-Held oder -Ally'), false), go: atkStealth22 });
FX[21230] = bottle22(21230, 'Death Knight', tr('Ziel-Ally -2 Health'), { slots: slotAlly(tr('Ziel-Ally'), true), go: (s, pid, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'hp', v: -2, turn: s.turn }); } });
FX[21231] = bottle22(21231, 'Shaman', tr('Ziel bereit machen'), { slots: slotChar(tr('Ziel-Held oder -Ally'), false), go: (s, pid, u) => { const t = u && findCharacter(s, u); if (t) readyCard(s, t); } });
FX[21232] = bottle22(21232, 'Mage', tr('Zwei ziehen, eine abwerfen'), { go: (s, pid) => { drawCards(s, me(s, pid), 2); q(s, { op: 'call', k: 'E:discard', a: { pid, n: 1, src: 'Bottled Knowledge' } }); } });
FX[21233] = bottle22(21233, 'Druid', tr('1/1 Treant'), { go: (s, pid) => tok22(s, pid, 'treant') });
FX[21234] = bottle22(21234, 'Paladin', tr('Ally mit Kosten ≤ 2 aus dem Friedhof ins Spiel'), { slots: (s, pid) => [{ label: tr('Ally (Kosten ≤ 2) im eigenen Friedhof'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id]) && (CARDS[c.id].cost || 0) <= 2), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    go: (s, pid, u) => { if (u && gyCard(s, u)) fromGyToPlay(s, u, pid); } });
FX[21235] = bottle22(21235, 'Priest', tr('Ziel-Gegner wirft ab'), { go: (s, pid) => pickOpp22(s, pid, 'Bottled Mind', 'E:bottleMind22', { pid }) });
EK.bottleMind22 = (s, a, v) => { if (v) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Bottled Mind' } }); };
FX[21236] = bottle22(21236, 'Warrior', tr('Eigener Held und Allies +1 ATK'), { go: (s, pid) => ownChars20(s, pid).forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })) });
FX[21237] = bottle22(21237, 'Monster', tr('1 Naturschaden an jeden Gegner'), { go: (s, pid) => opposingChars(s, pid).forEach(c => heroDmg(s, pid, c.uid, 1, 'Nature')) });
FX[21238] = bottle22(21238, 'Warlock', tr('3 Schattenschaden an gegnerischen Helden, heilen'), { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }),
    go: (s, pid, u) => { if (u && findCharacter(s, u)) heroDmg(s, pid, u, 3, 'Shadow', { after: { k: 'E:drainHeal22', a: { uid: heroOf(s, pid).uid } } }); } });
FX[21239] = bottle22(21239, 'Hunter', tr('Long-Range in diesem Zug'), { slots: slotChar(tr('Ziel-Held oder -Ally'), false), go: (s, pid, u) => { const t = u && findCharacter(s, u); if (t) addTM(t, { k: 'longRange', turn: s.turn }); } });
// Nautilus Ring: kein Handlimit; zu Zugbeginn heilt dein Held Schaden in Höhe deiner Handkarten
FX[21240] = { aura: { handSize: (s, src, sp, pid) => pid === sp ? 1000 : 0 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21240, k: 'go', a: { pid } }); } }, k: { go: (s, a) => { const n = me(s, a.pid).hand.length, h = heroOf(s, a.pid); if (n > 0) heal(s, h.uid, h.uid, n); } } };
// Ring of the Great Whale: Heilung an eigenen Helden und Allies +2
FX[21241] = { aura: { heal: (s, src, sp, healer, t, amt) => t && (t.type === 'Hero' || isAllyLike(t)) && ctrlOf(s, t) === sp ? 2 : 0 } };
// Severed Visionary Tentacle: beim Eintritt oberste drei Karten des Ziel-Gegners verdeckt entfernen; spielt der Gegner eine Karte oder legt eine Ressource offen,
// darfst du eine davon aufdecken – bei gleichem Namen diesen Gegenstand zerstören und, wenn ja, 10 Schattenschaden an den Helden des Gegners
FX[21242] = fxMix(onEnter(21242, 'go'), { on: { cardPlayed: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid) && d.card && (c.tent22 || []).length) trig(s, { id: 21242, k: 'ask', a: { pid, uid: c.uid, opp: d.pid, name: d.card.name } }); },
        resFaceUp: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid) && (c.tent22 || []).length) trig(s, { id: 21242, k: 'ask', a: { pid, uid: c.uid, opp: d.pid, name: CARDS[d.id].name } }); } },
    k: { go: (s, a) => pickOpp22(s, a.pid, 'Severed Visionary Tentacle', '21242:rm', a),
        rm: (s, a, v) => { const o = v && me(s, v), c = findCharacter(s, a.uid); if (!o) return; const l = [];
            for (let i = 0; i < 3 && o.deck.length; i++) { const x = makeCardInst(o.deck.pop(), false, o.id); x.faceDown = true; (o.removed = o.removed || []).push(x); l.push(x.uid); }
            if (c) c.tent22 = l; L(s, tr`Severed Visionary Tentacle: ${l.length} Karte(n) von ${o.hero.name} verdeckt entfernt.`, '', a.pid); },
        ask: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const o = me(s, a.opp); const l = (c.tent22 || []).map(u => (o.removed || []).find(x => x.uid === u)).filter(Boolean); if (!l.length) return;
            const opts = l.map(x => ({ label: x.name, v: x.uid, card: x.id, ai: x.name === a.name ? 10 : -1 })); opts.push({ label: tr('Nichts aufdecken'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr`Severed Visionary Tentacle: Karte aufdecken? (${a.name})`, src: 'Severed Visionary Tentacle', opts, k: '21242:rev', a, auto: false }); },
        rev: (s, a, v) => { if (!v) return; const o = me(s, a.opp), x = (o.removed || []).find(y => y.uid === v); if (!x) return; L(s, tr`👁 Severed Visionary Tentacle: ${x.name}`, '', a.pid); fxReveal(s, a.pid, x.id, 'Severed Visionary Tentacle');
            const c = findCharacter(s, a.uid); if (x.name !== a.name || !c) return; if (destroy(s, c) && me(s, a.opp)) heroDmg(s, a.pid, heroOf(s, a.opp).uid, 10, 'Shadow'); } } });
// Throwing Starfish: zu Zugbeginn darf ein starfish counter dazu; (2), einen entfernen >>> 1 Nahkampfschaden an Ziel-Held oder -Ally
FX[21243] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21243, k: 'add', a: { pid, uid: c.uid } }); } },
    powers: [{ key: 'starfish', label: tr('1 Nahkampfschaden an Ziel'), cost: 2, canUse: (s, pid, c) => !c || ((c.counters || {}).starfish || 0) > 0 || tr('Kein starfish counter'), slots: slotChar(tr('Ziel'), true),
        selfCost: (s, it, src) => removeCounter(s, src, 'starfish', 1), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 1, 'Melee'); } }],
    k: { add: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Throwing Starfish: starfish counter hinzufügen?'), 'Throwing Starfish', '21243:do', a, true); }, do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'starfish', 1); } } };
// Breathstone-Infused Longbow: Long-Range (Daten); Allies mit Kosten 6 oder mehr kosten (2) weniger
FX[21244] = { aura: { cost: (s, src, sp, pid, card) => pid === sp && isAllyCard(card) && (CARDS[card.id] || card).cost >= 6 ? -2 : 0 } };
// Cerith Spire Staff: Schaden deines Helden wird zu Frostschaden; Zugende: 10 Frostschaden an gegnerischen Ziel-Helden, der in diesem Zug 10 oder mehr Frostschaden erhielt
DMG_PRE.push((s, o) => { const src = o.src && findCharacter(s, o.src); if (!src || src.type !== 'Hero') return; const pid = ctrlOf(s, src);
    if (me(s, pid).hero.weapons.some(w => w.id === 21245 && active(s, w))) { o.dt = 'Frost'; delete o.dt2; } });
const cerith22 = (s, pid) => targetCands(s, pid, { hero: true, side: 'enemy', filter: c => ((s.fdmg22 && s.fdmg22.turn === s.turn && s.fdmg22.uids[c.uid]) || 0) >= 10 });
FX[21245] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && cerith22(s, pid).length) trig(s, { id: 21245, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Cerith Spire Staff: 10 Frostschaden an gegnerischen Helden'), 'Cerith Spire Staff', cerith22(s, a.pid), '21245:do', a), do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 10, 'Frost'); } } };
// Dawnblaze Blade: zu Zugbeginn darf ein +1 ATK counter dazu
FX[21246] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 21246, k: 'add', a: { pid, uid: c.uid } }); } },
    k: { add: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Dawnblaze Blade: +1 ATK counter hinzufügen?'), 'Dawnblaze Blade', '21246:do', a, true); }, do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'atk1', 1); } } };
// Dirk's Command / Throat Slasher: +2 / +1 ATK, solange dein Held einen beschädigten / erschöpften Helden oder Ally angreift
const heroAttacking22 = (s, w, pred) => { const pid = ctrlOf(s, w); if (!s.battle || !pid || s.battle.att !== heroOf(s, pid).uid) return false; const d = findCharacter(s, s.battle.def); return !!d && pred(d); };
FX[21247] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid && heroAttacking22(s, w, d => (d.damage || 0) > 0) ? 2 : 0 } };
FX[21253] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid && heroAttacking22(s, w, d => !!d.exhausted) ? 1 : 0, kw: (s, src, sp, c, k) => k === 'dualWield' && c.type === 'Hero' && ctrlOf(s, c) === sp } };
// Downfall Hammer: beim Zuschlagen darf ein Ziel-Held oder -Ally erschöpft werden
FX[21248] = { on: { strike: (s, c, d, pid) => { if (d.pid === pid && d.weapon === c.uid) trig(s, { id: 21248, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Downfall Hammer: Ziel erschöpfen?'), 'Downfall Hammer', targetCands(s, a.pid, { char: true, filter: c => !c.exhausted }), '21248:do', a), do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) exhaust(s, t); } } };
// Eel Cutter: (1), [Activate] >>> eigene Allies haben Assault 1 in diesem Zug
FX[21249] = { powers: [actPow('eel', tr('Eigene Allies Assault 1'), { cost: 1, resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'assault', v: 1, turn: s.turn })) })] };
// Potentate's Letter Opener: in deinem Zug (3), [Activate], Held erschöpfen >>> 2 Feuerschaden an Ziel
FX[21251] = { powers: [actPow('letter', tr('2 Feuerschaden an Ziel'), { cost: 3, myTurn: true, exhaustHero: true, canUse: (s, pid) => (!heroOf(s, pid).exhausted && !cantExhaust(s, heroOf(s, pid))) || tr('Dein Held ist erschöpft'),
    slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Fire'); } })] };
// Sorrow's End: oberste Karte offen; Kosten ≥ 3 → +3 ATK; Kosten ≤ 3 → Zuschlagen (3) billiger
const sorrowTop22 = (s, pid) => { const p = me(s, pid); return p && p.deck.length ? (CARDS[p.deck[p.deck.length - 1]].cost || 0) : null; };
FX[21252] = { revealTop: true, aura: { watk: (s, src, sp, w) => { if (w.uid !== src.uid) return 0; const c = sorrowTop22(s, sp); return c !== null && c >= 3 ? 3 : 0; },
    strike: (s, src, sp, pid, w) => { if (!w || w.uid !== src.uid) return 0; const c = sorrowTop22(s, sp); return c !== null && c <= 3 ? -3 : 0; } } };
for (let id = 21223; id <= 21253; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Quests (254–262) und Location (263)
// The Culmination of Our Efforts: Typ wählen, oberste fünf aufdecken, eine passende auf die Hand, Rest unter das Deck
FX[21254] = { reward: (s, pid) => ask(s, { pid, prompt: tr('The Culmination of Our Efforts: Kartentyp wählen'), src: 'The Culmination of Our Efforts', opts: typeModes22(['ability', 'ally', 'equipment', 'quest'])(s, pid), k: '21254:do', a: { pid } }),
    k: { do: (s, a, v) => top5ToHand22(s, a.pid, 'The Culmination of Our Efforts', v) } };
FX[21255] = { questCond: myTurnQ12, reward: (s, pid) => { const h = heroOf(s, pid); heal(s, h.uid, h.uid, 3); drawCards(s, me(s, pid), 1); } };
// Reoccupation: Friedhof ins Deck mischen, dann alle Karten der gegnerischen Friedhöfe aus dem Spiel entfernen (Karte fehlte bisher: OCR hatte sie an Renzo Soulfang angehängt)
FX[21256] = { questCond: myTurnQ12, reward: (s, pid) => { const p = me(s, pid); p.graveyard.splice(0).forEach(c => p.deck.push(c.id)); shuffleInPlace(p);
    foePids(s, pid).forEach(i => { const o = me(s, i); if (!o) return; const l = o.graveyard.splice(0); (o.removed = o.removed || []).push(...l); if (l.length) L(s, tr`Reoccupation: ${l.length} Karte(n) aus dem Friedhof von ${o.hero.name} entfernt.`, '', pid); }); } };
// Rescue the Earthspeaker!: nur ohne Handkarten
FX[21257] = { questCond: (s, pid) => me(s, pid).hand.length === 0 ? null : tr('Du darfst keine Karten auf der Hand haben'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[21258] = { reward: (s, pid) => delve22(s, pid, 'Seeds of Their Demise') };
FX[21259] = { questCond: (s, pid) => myTurnQ12(s, pid) || (me(s, pid).graveyard.filter(c => isAllyCard(CARDS[c.id])).length >= 3 ? null : tr('Du brauchst drei Allies im Friedhof')), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[21260] = { questCond: (s, pid) => ownMonsters22(s, pid).length >= 2 ? null : tr('Du brauchst zwei Monster'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[21261] = { reward: (s, pid) => revealTop22(s, pid, 'Waking the Beast', '21261:put', { pid }),
    k: { put: (s, a) => { const p = me(s, a.pid), top = a.ids[0]; if (top && isAllyCard(CARDS[top]) && isMonster22(CARDS[top])) { p.deck.pop(); p.hand.push(makeCardInst(top, false, a.pid)); } } } };
FX[21262] = { questCond: myTurnQ12, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// Throne of the Tides: (1), [Activate] >>> Delve
FX[21263] = { powers: [actPow('throne', tr('Delve'), { cost: 1, resolve: (s, it) => delve22(s, it.pl, 'Throne of the Tides') })] };
for (let id = 21254; id <= 21263; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];
