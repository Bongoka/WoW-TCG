// ============================================================================
// VERHALTEN – Ancients (Set ancients, Karten-IDs 24001–24240)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_ancients.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    24501: { id: 24501, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Malorne the White Stag, Wild Seeds, Legacy of Stormrage
    24502: { id: 24502, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Beyond the Grave, Death's Decree
    24503: { id: 24503, name: "Lion", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Lion", allyTypes: ["Lion"], text: "Ferocity", ferocity: true, isToken: true },   // Lions, Tigers, and Bears
    24504: { id: 24504, name: "Tiger", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Tiger", allyTypes: ["Tiger"], text: "Stealth", stealth: true, isToken: true },   // Lions, Tigers, and Bears
    24505: { id: 24505, name: "Bear", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Bear", allyTypes: ["Bear"], text: "Protector", protector: true, isToken: true },   // Lions, Tigers, and Bears
    24506: { id: 24506, name: "Rhinoceros Beast", type: 'Ally', cost: 0, atk: 2, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Rhinoceros Beast", allyTypes: ["Rhinoceros","Beast"], text: "Protector, Spellshield", protector: true, monster: true, isToken: true },   // Beast Mastery – Schlüsselwort prüfen: Protector, Spellshield
    24507: { id: 24507, name: "Devilsaur Beast", type: 'Ally', cost: 0, atk: 5, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Devilsaur Beast", allyTypes: ["Devilsaur","Beast"], text: "Smash", smash: true, monster: true, isToken: true },   // Beast Mastery
    24508: { id: 24508, name: "Chimaera Beast", type: 'Ally', cost: 0, atk: 4, hp: 2, atkType: 'Frost', faction: 'Neutral', race: "Chimaera Beast", allyTypes: ["Chimaera","Beast"], text: "Elusive", elusive: true, monster: true, isToken: true },   // Beast Mastery
    24509: { id: 24509, name: "Water Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Frost', faction: 'Neutral', race: "Water Elemental", allyTypes: ["Water","Elemental"], text: "", isToken: true },   // Conjure Elementals
    24510: { id: 24510, name: "Guardian", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Holy', faction: 'Neutral', race: "Guardian", allyTypes: ["Guardian"], text: "", isToken: true },   // Guardian of the Light
    24511: { id: 24511, name: "Fire Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Fire', faction: 'Neutral', race: "Fire Elemental", allyTypes: ["Fire","Elemental"], text: "", isToken: true },   // Scalding Totem
    24512: { id: 24512, name: "Pit Lord Monster Demon", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Pit Lord Monster Demon", allyTypes: ["Pit","Lord","Monster","Demon"], text: "Protector", protector: true, isToken: true },   // Legacy of the Legion
    24513: { id: 24513, name: "Felhound Monster Demon", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Felhound Monster Demon", allyTypes: ["Felhound","Monster","Demon"], text: "Ferocity", ferocity: true, isToken: true },   // Legacy of the Legion
    24514: { id: 24514, name: "Human", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Alliance', race: "Human", allyClass: 'Warrior', allyTypes: ["Human","Warrior"], text: "Protector", protector: true, isToken: true },   // Glory to the Alliance!, Stormwind Summoner, Timewalker Guard
    24515: { id: 24515, name: "Orc", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Horde', race: "Orc", allyClass: 'Warrior', allyTypes: ["Orc","Warrior"], text: "", isToken: true },   // Blood and Thunder!, Garrosh, Son of Grom, Orgrimmar Heartstriker
    24516: { id: 24516, name: "Worgen", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Alliance', race: "Worgen", allyTypes: ["Worgen"], text: "", isToken: true },   // Alpha Prime
    24517: { id: 24517, name: "Infernius", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Fire', faction: 'Neutral', race: "Infernal Demon", allyTypes: ["Infernal","Demon"], text: "", monster: true, isToken: true },   // Torzuk Soulfang
    24518: { id: 24518, name: "Wolf Beast", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Wolf Beast", allyTypes: ["Wolf","Beast"], text: "", monster: true, isToken: true },   // Goldrinn
    24519: { id: 24519, name: "Echo of Tyrande", type: 'Ally', cost: 0, atk: 10, hp: 10, atkType: 'Arcane', faction: 'Neutral', race: "Echo of Tyrande", allyTypes: ["Echo","of","Tyrande"], text: "", monster: true, isToken: true },   // Crescent Wand
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[24071] = { slots: (s, pid) => [{ label: tr('Ziel'), cands: targetCands(s, pid, { char: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Melee'); } } };   // Blitz: Your hero deals 3 melee damage to target hero or ally.
FX[24072] = { slots: (s, pid) => [{ label: tr('Ziel'), cands: targetCands(s, pid, { char: true }), harm: false }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroHeal(s, it.pl, t, 5); } } };   // Focused Heal: Your hero heals 5 damage from target hero or ally.
FX[24081] = { slots: (s, pid) => [{ label: tr('Ziel'), cands: targetCands(s, pid, { char: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 1, 'Melee'); } } };   // Strike: Your hero deals 1 melee damage to target hero or ally.
FX[24085] = {};   // Darkshire Deathsworn: Protector (This ally may exhaust to become the defender when an opposi
FX[24104] = {};   // Northshire Crusader: Protector (This ally may exhaust to become the defender when an opposi
FX[24109] = {};   // SI:7 Assassin
FX[24113] = {};   // Teldrassil Tracker: Elusive (This ally can't be attacked.)
FX[24114] = {};   // Teldrassil Wildguard
FX[24126] = {};   // Dawnhoof Brightcaller
FX[24128] = {};   // Durotar Flamecaster
FX[24129] = {};   // Durotar Frostblade
FX[24139] = {};   // Orgrimmar Killblade: Stealth (This ally can't be protected against.)
FX[24144] = {};   // Ror Tramplehoof: Smash (If this ally would deal more than fatal combat damage to a defe
FX[24151] = {};   // Thunder Bluff Sunwalker: Protector (This ally may exhaust to become the defender when an opposi
FX[24168] = {};   // Child of Goldrinn: Ferocity (This ally can attack immediately.) Stealth (This ally can't 
FX[24170] = {};   // Child of Ursoc: Assault 3 (This ally has +3 ATK on your turn.)
FX[24171] = {};   // Child of Ursol: Mend 1 (At the start of your turn, this ally may heal 1 damage from ta
FX[24175] = {};   // Felguard Marauder
FX[24203] = {};   // Void Terror
FX[24205] = {};   // Warmaul Ogre
FX[24223] = {};   // Axe of the Tauren Chieftains

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    24002: 'Noch nicht umgesetzt (setgen).',   // Beyond the Grave
    24003: 'Noch nicht umgesetzt (setgen).',   // Crushing Death
    24004: 'Noch nicht umgesetzt (setgen).',   // Death's Decree
    24005: 'Noch nicht umgesetzt (setgen).',   // Despair of Winter
    24006: 'Noch nicht umgesetzt (setgen).',   // Ebon Plague
    24007: 'Noch nicht umgesetzt (setgen).',   // Festering Disease
    24008: 'Noch nicht umgesetzt (setgen).',   // Frigid Frailty
    24009: 'Noch nicht umgesetzt (setgen).',   // Ancient Bear Form
    24010: 'Noch nicht umgesetzt (setgen).',   // Euphoria
    24011: 'Noch nicht umgesetzt (setgen).',   // Lions, Tigers, and Bears
    24012: 'Noch nicht umgesetzt (setgen).',   // Mark of Growth
    24013: 'Noch nicht umgesetzt (setgen).',   // Mark of Malorne
    24015: 'Noch nicht umgesetzt (setgen).',   // Wild Seeds
    24016: 'Noch nicht umgesetzt (setgen).',   // Arrowstorm
    24017: 'Noch nicht umgesetzt (setgen).',   // Bear Trap
    24018: 'Noch nicht umgesetzt (setgen).',   // Beast Mastery
    24019: 'Noch nicht umgesetzt (setgen).',   // Endure
    24020: 'Noch nicht umgesetzt (setgen).',   // Furious George
    24021: 'Noch nicht umgesetzt (setgen).',   // Skitter
    24023: 'Noch nicht umgesetzt (setgen).',   // Arcane Unraveling
    24024: 'Noch nicht umgesetzt (setgen).',   // Conjure Elementals
    24025: 'Noch nicht umgesetzt (setgen).',   // Firestorm
    24026: 'Noch nicht umgesetzt (setgen).',   // Ice Prison
    24027: 'Noch nicht umgesetzt (setgen).',   // Manaflow
    24028: 'Noch nicht umgesetzt (setgen).',   // Reckless Fireball
    24029: 'Noch nicht umgesetzt (setgen).',   // Blessing of Vigilance
    24030: 'Noch nicht umgesetzt (setgen).',   // Crusader's Might
    24031: 'Noch nicht umgesetzt (setgen).',   // Divinity
    24032: 'Noch nicht umgesetzt (setgen).',   // Guardian of the Light
    24033: 'Noch nicht umgesetzt (setgen).',   // Hammer of Sanctity
    24034: 'Noch nicht umgesetzt (setgen).',   // Holy Ground
    24035: 'Noch nicht umgesetzt (setgen).',   // Shield of Light
    24036: 'Noch nicht umgesetzt (setgen).',   // Gifted Heal
    24037: 'Noch nicht umgesetzt (setgen).',   // Guardian Spirit
    24038: 'Noch nicht umgesetzt (setgen).',   // Mind Crush
    24039: 'Noch nicht umgesetzt (setgen).',   // Power Word: Tenacity
    24040: 'Noch nicht umgesetzt (setgen).',   // Redeeming Dispel
    24041: 'Noch nicht umgesetzt (setgen).',   // Shadow Word: Devour
    24042: 'Noch nicht umgesetzt (setgen).',   // Spirit Shield
    24043: 'Noch nicht umgesetzt (setgen).',   // Devious Dismantle
    24044: 'Noch nicht umgesetzt (setgen).',   // Guise of the Stalker
    24045: 'Noch nicht umgesetzt (setgen).',   // Hands of Deceit
    24046: 'Noch nicht umgesetzt (setgen).',   // Hidden Strike
    24047: 'Noch nicht umgesetzt (setgen).',   // Kiss of Death
    24048: 'Noch nicht umgesetzt (setgen).',   // Opportunity
    24049: 'Noch nicht umgesetzt (setgen).',   // Volatile Poison
    24050: 'Noch nicht umgesetzt (setgen).',   // Elemental Echo
    24051: 'Noch nicht umgesetzt (setgen).',   // Elemental Purge
    24052: 'Noch nicht umgesetzt (setgen).',   // Gale Force
    24053: 'Noch nicht umgesetzt (setgen).',   // Lava Strike
    24054: 'Noch nicht umgesetzt (setgen).',   // Scalding Totem
    24055: 'Noch nicht umgesetzt (setgen).',   // Spark of Rage
    24056: 'Noch nicht umgesetzt (setgen).',   // Spirit Link Totem
    24057: 'Noch nicht umgesetzt (setgen).',   // Call the Void
    24058: 'Noch nicht umgesetzt (setgen).',   // Demonic Infusion
    24059: 'Noch nicht umgesetzt (setgen).',   // Gaktai
    24060: 'Noch nicht umgesetzt (setgen).',   // Netherpocalypse
    24061: 'Noch nicht umgesetzt (setgen).',   // Nightfall
    24062: 'Noch nicht umgesetzt (setgen).',   // Nimanda
    24063: 'Noch nicht umgesetzt (setgen).',   // Soul Trap
    24064: 'Noch nicht umgesetzt (setgen).',   // Blind Rage
    24065: 'Noch nicht umgesetzt (setgen).',   // Bloodthirsty Shout
    24066: 'Noch nicht umgesetzt (setgen).',   // Combat Stance
    24067: 'Noch nicht umgesetzt (setgen).',   // Decimate
    24068: 'Noch nicht umgesetzt (setgen).',   // Raging Blow
    24069: 'Noch nicht umgesetzt (setgen).',   // Ruthless Execution
    24070: 'Noch nicht umgesetzt (setgen).',   // Strife
    24073: 'Noch nicht umgesetzt (setgen).',   // Legacy of Stormrage
    24074: 'Noch nicht umgesetzt (setgen).',   // Legacy of the Legion
    24075: 'Noch nicht umgesetzt (setgen).',   // Vigilant Guard
    24076: 'Noch nicht umgesetzt (setgen).',   // Glory to the Alliance!
    24077: 'Noch nicht umgesetzt (setgen).',   // Blood and Thunder!
    24079: 'Noch nicht umgesetzt (setgen).',   // Elune's Blessing
    24082: 'Noch nicht umgesetzt (setgen).',   // Alpha Prime
    24083: 'Noch nicht umgesetzt (setgen).',   // Ansem, Timewalker Deathblade
    24084: 'Noch nicht umgesetzt (setgen).',   // Bolin Moonflare
    24086: 'Noch nicht umgesetzt (setgen).',   // Darlon Blacksoul
    24087: 'Noch nicht umgesetzt (setgen).',   // Darnassus Mooncaller
    24088: 'Noch nicht umgesetzt (setgen).',   // Darnassus Shadowblade
    24089: 'Noch nicht umgesetzt (setgen).',   // Darnassus Warrior
    24090: 'Noch nicht umgesetzt (setgen).',   // Delinar Silvershot
    24091: 'Noch nicht umgesetzt (setgen).',   // Eldre'Thalas Sorceress
    24092: 'Noch nicht umgesetzt (setgen).',   // Elysa Lockewood
    24093: 'Noch nicht umgesetzt (setgen).',   // Fimlet Sparklight
    24094: 'Noch nicht umgesetzt (setgen).',   // Hugh Mann
    24095: 'Noch nicht umgesetzt (setgen).',   // Ian Barus
    24096: 'Noch nicht umgesetzt (setgen).',   // Jaal
    24097: 'Noch nicht umgesetzt (setgen).',   // Jarod Shadowsong
    24099: 'Noch nicht umgesetzt (setgen).',   // Lara, Timewalker Commander
    24100: 'Noch nicht umgesetzt (setgen).',   // Lexie Silverblade
    24101: 'Noch nicht umgesetzt (setgen).',   // Lord Kur'talos Ravencrest
    24102: 'Noch nicht umgesetzt (setgen).',   // Nalisa Nightbreeze
    24103: 'Noch nicht umgesetzt (setgen).',   // Northshire Cleric
    24105: 'Noch nicht umgesetzt (setgen).',   // Nyala Shadefury
    24106: 'Noch nicht umgesetzt (setgen).',   // Rhonin the Time-Lost
    24107: 'Noch nicht umgesetzt (setgen).',   // Shadowglen Stalker
    24110: 'Noch nicht umgesetzt (setgen).',   // Stella Bellamy
    24111: 'Noch nicht umgesetzt (setgen).',   // Stormwind Summoner
    24115: 'Noch nicht umgesetzt (setgen).',   // Tessa Black
    24116: 'Noch nicht umgesetzt (setgen).',   // Timewalker Guard
    24117: 'Noch nicht umgesetzt (setgen).',   // Timewalker Lightsworn
    24118: 'Noch nicht umgesetzt (setgen).',   // Timewalker Sentinel
    24119: 'Noch nicht umgesetzt (setgen).',   // Toraan, Eye of O'ros
    24120: 'Noch nicht umgesetzt (setgen).',   // Virgil, Timewalker Marshal
    24121: 'Noch nicht umgesetzt (setgen).',   // Ahul Moonspeaker
    24122: 'Noch nicht umgesetzt (setgen).',   // Baine, Son of Cairne
    24123: 'Noch nicht umgesetzt (setgen).',   // Belmaril, Timewalker Bloodmage
    24127: 'Noch nicht umgesetzt (setgen).',   // Drom'kor, Timewalker Necrolyte
    24130: 'Noch nicht umgesetzt (setgen).',   // Ellen Burroughs
    24131: 'Noch nicht umgesetzt (setgen).',   // Garrosh, Son of Grom
    24132: 'Noch nicht umgesetzt (setgen).',   // Garyk Stormcrier
    24133: 'Noch nicht umgesetzt (setgen).',   // Jevan Grimtotem
    24134: 'Noch nicht umgesetzt (setgen).',   // Kahul the Sunseer
    24135: 'Noch nicht umgesetzt (setgen).',   // Klandark
    24136: 'Noch nicht umgesetzt (setgen).',   // Mulgore Deathwalker
    24137: 'Noch nicht umgesetzt (setgen).',   // Mulgore Guardian
    24138: 'Noch nicht umgesetzt (setgen).',   // Orgrimmar Heartstriker
    24140: 'Noch nicht umgesetzt (setgen).',   // Orgrimmar Marksman
    24141: 'Noch nicht umgesetzt (setgen).',   // Orox Darkhorn
    24142: 'Noch nicht umgesetzt (setgen).',   // Razor Hill Assassin
    24143: 'Noch nicht umgesetzt (setgen).',   // Razor Hill Spiritseer
    24145: 'Noch nicht umgesetzt (setgen).',   // Shaka Deadmark
    24146: 'Noch nicht umgesetzt (setgen).',   // Soulrender Keldah
    24147: 'Noch nicht umgesetzt (setgen).',   // Stafa'jul
    24148: 'Noch nicht umgesetzt (setgen).',   // Takara, Timewalker Warlord
    24149: 'Noch nicht umgesetzt (setgen).',   // Thunder Bluff Spiritwalker
    24150: 'Noch nicht umgesetzt (setgen).',   // Thunder Bluff Steelsnout
    24152: 'Noch nicht umgesetzt (setgen).',   // Thunder Bluff Wildheart
    24153: 'Noch nicht umgesetzt (setgen).',   // Tilu Plainstalker
    24154: 'Noch nicht umgesetzt (setgen).',   // Timewalker Grunt
    24155: 'Noch nicht umgesetzt (setgen).',   // Timewalker Sunguard
    24156: 'Noch nicht umgesetzt (setgen).',   // Toho Bloomhorn
    24157: 'Noch nicht umgesetzt (setgen).',   // Torzuk Soulfang
    24158: 'Noch nicht umgesetzt (setgen).',   // Vorgo, Timewalker Stormlord
    24159: 'Noch nicht umgesetzt (setgen).',   // Xarantaur
    24160: 'Noch nicht umgesetzt (setgen).',   // Zarim Redskull
    24161: 'Noch nicht umgesetzt (setgen).',   // Agamaggan
    24162: 'Noch nicht umgesetzt (setgen).',   // Aviana the Reborn
    24163: 'Noch nicht umgesetzt (setgen).',   // Azgalor the Pit Lord
    24164: 'Noch nicht umgesetzt (setgen).',   // Azzinoth
    24165: 'Noch nicht umgesetzt (setgen).',   // Blazing Infernal
    24166: 'Noch nicht umgesetzt (setgen).',   // Child of Agamaggan
    24167: 'Noch nicht umgesetzt (setgen).',   // Child of Aviana
    24169: 'Noch nicht umgesetzt (setgen).',   // Child of Tortolla
    24172: 'Noch nicht umgesetzt (setgen).',   // Corrupted Furbolg
    24173: 'Noch nicht umgesetzt (setgen).',   // Eye of the Legion
    24174: 'Noch nicht umgesetzt (setgen).',   // Feldrake
    24176: 'Noch nicht umgesetzt (setgen).',   // Frenzied Felhound
    24177: 'Noch nicht umgesetzt (setgen).',   // Frenzyfin
    24178: 'Noch nicht umgesetzt (setgen).',   // Furbolg Avenger
    24179: 'Noch nicht umgesetzt (setgen).',   // Furbolg Chieftain
    24180: 'Noch nicht umgesetzt (setgen).',   // Furbolg Firecaller
    24181: 'Noch nicht umgesetzt (setgen).',   // Goldrinn
    24182: 'Noch nicht umgesetzt (setgen).',   // Hulking Helboar
    24183: 'Noch nicht umgesetzt (setgen).',   // Jadefire Netherseer
    24184: 'Noch nicht umgesetzt (setgen).',   // Jadefire Soulstealer
    24185: 'Noch nicht umgesetzt (setgen).',   // Keening Shivarra
    24186: 'Noch nicht umgesetzt (setgen).',   // Keeper Yarashal
    24187: 'Noch nicht umgesetzt (setgen).',   // Leafbeard, Ancient of Lore
    24188: 'Noch nicht umgesetzt (setgen).',   // Legion Fel Reaver
    24189: 'Noch nicht umgesetzt (setgen).',   // Mo'arg Doomsmith
    24190: 'Noch nicht umgesetzt (setgen).',   // Monstrous Terrorguard
    24191: 'Noch nicht umgesetzt (setgen).',   // Mossbark, Ancient of War
    24192: 'Noch nicht umgesetzt (setgen).',   // Neltharion the Earth-Warder
    24193: 'Noch nicht umgesetzt (setgen).',   // Peroth'arn
    24194: 'Noch nicht umgesetzt (setgen).',   // Rampaging Furbolg
    24195: 'Noch nicht umgesetzt (setgen).',   // Scheming Dreadlord
    24196: 'Noch nicht umgesetzt (setgen).',   // Sinister Watcher
    24197: 'Noch nicht umgesetzt (setgen).',   // Strongroot, Ancient of War
    24198: 'Noch nicht umgesetzt (setgen).',   // Tortolla
    24199: 'Noch nicht umgesetzt (setgen).',   // Trogg Earthrager
    24200: 'Noch nicht umgesetzt (setgen).',   // Unstoppable Abyssal
    24201: 'Noch nicht umgesetzt (setgen).',   // Ursoc the Mighty
    24202: 'Noch nicht umgesetzt (setgen).',   // Ursol the Wise
    24204: 'Noch nicht umgesetzt (setgen).',   // Volatile Terrorfiend
    24206: 'Noch nicht umgesetzt (setgen).',   // Dungard Ironcutter
    24207: 'Noch nicht umgesetzt (setgen).',   // Earthen Crusher
    24208: 'Noch nicht umgesetzt (setgen).',   // Girdle of the Queen's Champion
    24209: 'Noch nicht umgesetzt (setgen).',   // Helm of Thorns
    24210: 'Noch nicht umgesetzt (setgen).',   // Historian's Sash
    24211: 'Noch nicht umgesetzt (setgen).',   // Legguards of the Legion
    24212: 'Noch nicht umgesetzt (setgen).',   // Spaulders of Eternity
    24213: 'Noch nicht umgesetzt (setgen).',   // Darnassus Tabard
    24214: 'Noch nicht umgesetzt (setgen).',   // Demon Hunter's Aspect
    24215: 'Noch nicht umgesetzt (setgen).',   // Grand Marshal's Tome of Power
    24216: 'Noch nicht umgesetzt (setgen).',   // Orgrimmar Tabard
    24217: 'Noch nicht umgesetzt (setgen).',   // Signet of the Timewalker
    24218: 'Noch nicht umgesetzt (setgen).',   // Stormwind Tabard
    24219: 'Noch nicht umgesetzt (setgen).',   // Tabard of the Legion
    24220: 'Noch nicht umgesetzt (setgen).',   // Thunder Bluff Tabard
    24221: 'Noch nicht umgesetzt (setgen).',   // Arathar, the Eye of Flame
    24222: 'Noch nicht umgesetzt (setgen).',   // Axe of Cenarius
    24224: 'Noch nicht umgesetzt (setgen).',   // Crescent Wand
    24225: 'Noch nicht umgesetzt (setgen).',   // Gavel of Peroth'arn
    24226: 'Noch nicht umgesetzt (setgen).',   // High Warlord's Cleaver
    24227: 'Noch nicht umgesetzt (setgen).',   // Pit Lord's Destroyer, 4, DkPaWa, 
    24228: 'Noch nicht umgesetzt (setgen).',   // Scepter of Azshara
    24229: 'Noch nicht umgesetzt (setgen).',   // Stalk of Corruption
    24230: 'Noch nicht umgesetzt (setgen).',   // Trickster's Edge
    24231: 'Noch nicht umgesetzt (setgen).',   // Wand of the Demonsoul
    24233: 'Noch nicht umgesetzt (setgen).',   // The Caverns of Time
    24234: 'Noch nicht umgesetzt (setgen).',   // Documenting the Timeways
    24235: 'Noch nicht umgesetzt (setgen).',   // The End Time
    24236: 'Noch nicht umgesetzt (setgen).',   // In Unending Numbers
    24237: 'Noch nicht umgesetzt (setgen).',   // The Path to the Dragon Soul
    24238: 'Noch nicht umgesetzt (setgen).',   // The Vainglorious
    24239: 'Noch nicht umgesetzt (setgen).',   // The Well of Eternity
    24240: 'Noch nicht umgesetzt (setgen).',   // Zin-Azshari
});

// ============================================================================ Handarbeit War of the Ancients
const TOK25 = { treant: 24501, ghoul: 24502, lion: 24503, tiger: 24504, bear: 24505, rhino: 24506, devilsaur: 24507, chimaera: 24508, waterEle: 24509, guardian: 24510,
    fireEle: 24511, pitLord: 24512, felhound: 24513, human: 24514, orc: 24515, worgen: 24516, infernius: 24517, wolf: 24518, echo: 24519 };
const tok25 = (s, pid, kind, n = 1, extra = {}) => { const out = []; for (let i = 0; i < n; i++) out.push(makeToken(s, TOK25[kind], pid, extra)); return out; };
// Token-Korrekturen (setgen las "Monster" als Rasse, Pet (1) und Zusatztexte fehlen)
Object.assign(CARDS[24506], { race: 'Rhinoceros Beast', isPet: true, limitTags: { Pet: 1 }, spellshield: true, text: 'Protector, Spellshield, Pet (1)' });
Object.assign(CARDS[24507], { isPet: true, limitTags: { Pet: 1 }, text: 'Smash. When this ally deals damage to an opposing hero, that hero can\'t be healed for the rest of the game. Pet (1)' });
Object.assign(CARDS[24508], { isPet: true, limitTags: { Pet: 1 }, text: 'Elusive. When this ally enters play, it deals 1 frost damage to each opposing hero and ally. Pet (1)' });
Object.assign(CARDS[24512], { name: 'Pit Lord', race: 'Pit Lord Demon', allyTypes: ['Pit Lord', 'Demon'], monster: true });
Object.assign(CARDS[24513], { name: 'Felhound', race: 'Felhound Demon', allyTypes: ['Felhound', 'Demon'], monster: true });
Object.assign(CARDS[24510], { protector: true, text: 'Protector. At end of turn, destroy this ally.' });
FX[24507] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24507, k: 'go', a: { t: d.tgt } }); } },
    k: { go: (s, a) => { const h = findCharacter(s, a.t); if (h && !hasTM(s, h, 'noHeal')) addTM(h, { k: 'noHeal' }); } } };
FX[24508] = { enter: (s, c, pid) => trig(s, { id: 24508, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; opposingChars(s, a.pid).forEach(t => dealDamage(s, { src: c.uid, tgt: t.uid, amt: 1, dt: 'Frost' })); } } };
FX[24510] = { on: { endOfTurn: (s, c, d, pid) => trig(s, { id: 24510, k: 'go', a: { uid: c.uid } }) }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } };
const isEquipC25 = c => !!c && isEquip(CARDS[c.id] || c);
const isAbilC25 = c => !!c && (CARDS[c.id] || c).type === 'Ability';

// ---------------------------------------------------------------- Fähigkeiten Death Knight / Druid / Hunter
// Beyond the Grave: Friedhof des Ziel-Gegners entfernen; je Ally Ghoul, je Fähigkeit 2 Schatten + 2 Heilung, je Ausrüstung drei Karten in seinen Friedhof
FX[24002] = { resolve: (s, it) => pickOpp22(s, it.pl, 'Beyond the Grave', '24002:opp', { pid: it.pl }),
    k: { opp: (s, a, v) => { const o = v && me(s, v); if (!o || gyLocked(s, v)) return; const l = o.graveyard.splice(0); (o.removed = o.removed || []).push(...l);
            L(s, tr`Beyond the Grave: ${l.length} Karte(n) aus dem Friedhof von ${o.hero.name} entfernt.`, '', a.pid);
            const al = l.filter(c => isAllyCard(CARDS[c.id] || c)).length, ab = l.filter(isAbilC25).length, eq = l.filter(isEquipC25).length;
            tok25(s, a.pid, 'ghoul', al);
            for (let i = 0; i < ab; i++) heroDmg(s, a.pid, o.hero.uid, 2, 'Shadow', { after: { k: 'E:heal25', a: { pid: a.pid, n: 2 } } });
            for (let i = 0; i < eq; i++) millN(s, v, 3); } } };
EK.heal25 = (s, a) => heroHeal(s, a.pid, heroOf(s, a.pid).uid, a.n);
// Crushing Death: Ziel-Ausrüstung mit Kosten ≤ Karten im Friedhof ihres Controllers zerstören
FX[24003] = { slots: (s, pid) => [{ label: tr('Ziel-Ausrüstung'), cands: targetCands(s, pid, { equipment: true, filter: c => (c.cost || 0) <= me(s, ctrlOf(s, c)).graveyard.length }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) <= me(s, ctrlOf(s, t)).graveyard.length) destroy(s, t); } };
// Death's Decree: Ziel-Ally zerstören, Ghoul
FX[24004] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); tok25(s, it.pl, 'ghoul'); } };
// Despair of Winter: alle Allies zerstören
FX[24005] = { resolve: (s, it) => { for (const p of allPl(s)) for (const c of [...alliesOf(p)]) destroy(s, c); } };
// Ebon Plague / Festering Disease: an Helden; zu deinem Zugbeginn oberste Karte seines Controllers in den Friedhof …
const plague25 = (id, extra) => ({ slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true, ...(id === 24007 ? { side: 'enemy' } : {}) }), harm: true }], resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id, k: 'mill', a: { pid, h: c.attachedTo } }); } },
    k: { mill: (s, a) => { const l = locate(s, a.h); if (!l) return; const o = me(s, l.pid); if (!o.deck.length) return; const id2 = o.deck[o.deck.length - 1]; millN(s, l.pid, 1); extra(s, a, l.pid, CARDS[id2]); } } });
FX[24006] = plague25(24006, (s, a, opid, c) => { if (c && (c.type === 'Ability' || isAllyCard(c) || isEquip(c)) && (c.cost || 0) > 0) millN(s, opid, c.cost); });
FX[24007] = plague25(24007, (s, a, opid, c) => { if (c && isAllyCard(c)) heroHeal(s, a.pid, heroOf(s, a.pid).uid, 1); });
// Frigid Frailty: Ziel-Ally hat 0 ATK und kann in diesem Zug kein ATK erhalten
FX[24008] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk0', turn: s.turn }); } };
STAT_SET.push((s, c, kind) => kind === 'atk' && hasTM(s, c, 'atk0') ? { v: 0, t: 2e9 } : null);
// Ancient Bear Form: Held Protector, +5 [Health] je fünf eigenen Ressourcen
FX[24009] = { aura: { ...heroKw23('protector'), hp: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 5 * Math.floor(resCount22(s, sp) / 5) : 0 } };
// Euphoria: [Basic] [Activate] >>> oberste Karte aufdecken, Kosten ≥ 4 → bliss counter; ab drei bliss counters zahlst du (4) weniger für Karten
FX[24010] = { powers: [actPow('euphoria', tr('Oberste Karte aufdecken (bliss counter)'), { basic: true,
        resolve: (s, it, src) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 Euphoria: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.pl, id, 'Euphoria');
            const a = { uid: (src || {}).uid || it.src, id }; if (deckRevealedTop(s, it.pl, 1, 'Euphoria', { k: '24010:chk', a })) return; FX[24010].k.chk(s, a); } })],
    k: { chk: (s, a) => { const c = findCharacter(s, a.uid); if (c && (cdOf(a).cost || 0) >= 4) addCounter(s, c, 'bliss', 1); } },   // Kosten der aufgedeckten Karte (auch nach Warp)
    aura: { cost: (s, src, sp, pid) => pid === sp && ((src.counters || {}).bliss || 0) >= 3 ? -4 : 0 } };
// Lions, Tigers, and Bears
FX[24011] = { resolve: (s, it) => { tok25(s, it.pl, 'lion'); tok25(s, it.pl, 'tiger'); tok25(s, it.pl, 'bear'); } };
// Mark of Growth: angehängter Held hat Mend 3 / Mark of Malorne: +2 / +3
FX[24012] = { slots: (s, pid) => [{ label: tr('Ziel-Held'), cands: targetCands(s, pid, { hero: true }), harm: false }], resolve: attachTo16, aura: { mend: (s, src, sp, c) => c.uid === src.attachedTo ? 3 : 0 } };
FX[24013] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(2, 3) };
// Wild Attunement: kommen Token-Allies eines Typs unter deiner Kontrolle ins Spiel, so viele +1
FX[24014] = {};
// Wild Seeds: 1 Natur an bis zu drei Ziel-Allies; je tödlich verletztem ein Treant
FX[24015] = { slots: (s, pid) => [{ label: tr('Bis zu drei Ziel-Allies'), cands: targetCands(s, pid, { ally: true }), harm: true, min: 0, max: 3 }],
    resolve: (s, it) => { const l = T(it); l.forEach(u => heroDmg(s, it.pl, u, 1, 'Nature', { after: { k: 'E:seeds25', a: { pid: it.pl, u } } })); } };
EK.seeds25 = (s, a) => { const c = findCharacter(s, a.u); if (a.dealt > 0 && (!c || (c.damage || 0) >= hpOf(s, c))) tok25(s, a.pid, 'treant'); };
// Arrowstorm: 4 Fernkampf an gegnerischen Ziel-Ally mit Kosten ≥ 4
FX[24016] = { slots: (s, pid) => [{ label: tr('Gegnerischer Ally (Kosten ≥ 4)'), cands: targetCands(s, pid, { ally: true, side: 'enemy', filter: c => (c.cost || 0) >= 4 }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 4, 'Ranged'); } };
// Bear Trap: Trap; gegnerischen angreifenden Ziel-Ally aus dem Kampf entfernen, Karte ziehen
FX[24017] = { alt: TRAP, slots: (s, pid) => [{ label: tr('Angreifender Ally'), cands: targetCands(s, pid, { ally: true, side: 'enemy', filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) removeFromCombat(s, t.uid); drawCards(s, me(s, it.pl), 1); } };
// Beast Mastery: eines von drei Pet-Tokens
FX[24018] = { modes: () => [{ label: 'Rotund Rhino', v: 'rhino', ai: 2 }, { label: 'Dire Devilsaur', v: 'devilsaur', ai: 3 }, { label: 'Cruel Chimaera', v: 'chimaera', ai: 3 }],
    resolve: (s, it) => tok25(s, it.pl, it.mode || 'devilsaur') };
// Endure: nur mit ≤ 5 verbleibender Gesundheit; [Activate] >>> Held aus dem Kampf; [Activate] >>> Fähigkeit unterbrechen, die deinen Helden anvisiert
FX[24019] = { canPlay: (s, pid) => { const h = heroOf(s, pid); return hpOf(s, h) - (h.damage || 0) <= 5 || tr('Dein Held hat mehr als 5 Gesundheit'); },
    powers: [actPow('endure1', tr('Held aus dem Kampf entfernen'), { canUse: (s, pid) => (s.battle && (s.battle.att === heroOf(s, pid).uid || isDefUid(s, heroOf(s, pid).uid))) || tr('Held nicht im Kampf'),
            resolve: (s, it) => removeFromCombat(s, heroOf(s, it.pl).uid) }),
        actPow('endure2', tr('Fähigkeit unterbrechen, die deinen Helden anvisiert'), { canUse: (s, pid) => endureT25(s, pid).length > 0 || tr('Keine Fähigkeit zielt auf deinen Helden'),
            resolve: (s, it) => { const l = endureT25(s, it.pl); if (!l.length) return; ask(s, { pid: it.pl, prompt: tr('Endure: Fähigkeit unterbrechen'), src: 'Endure', opts: l.map(x => ({ label: x.card.name, v: x.card.uid, ai: 1 })), k: '24019:int', a: {} }); } })],
    k: { int: (s, a, v) => { if (v) interruptUid(s, v); } } };
const endureT25 = (s, pid) => (s.chain || []).filter(x => x.kind === 'card' && x.card && x.card.type === 'Ability' && !x.interrupted && (x.targets || []).flat().includes(heroOf(s, pid).uid));
for (let id = 24002; id <= 24019; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Hunter-Allies, Mage, Paladin, Priest
// Furious George: verteidigt er, oberste Karte aufdecken; Fähigkeit/Ally/Ausrüstung mit gerader Kosten → aus dem Kampf; Karte unter das Deck. [Activate] >>> 3 Feuer an Ziel-Held
const george25 = (s, c, d, pid) => { if (d.def === c.uid || d.uid === c.uid) trig(s, { id: 24020, k: 'def', a: { pid, uid: c.uid } }); };
FX[24020] = { on: { defends: (s, c, d, pid) => { if (d.def === c.uid) george25(s, c, d, pid); } },
    powers: [actPow('george', tr('3 Feuerschaden an Ziel-Held'), { slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it, src) => { const t = T(it)[0], c = src || findCharacter(s, it.src); if (t && c) dealDamage(s, { src: c.uid, tgt: t, amt: 3, dt: 'Fire' }); } })],
    k: { def: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck.pop(), c = CARDS[id]; L(s, tr`👁 Furious George: ${c.name}`, '', a.pid); fxReveal(s, a.pid, id, 'Furious George');
            if (deckRevealed(s, a.pid, [id], 'Furious George', { k: '24020:bot', a: { ...a, id } })) return; FX[24020].k.bot(s, { ...a, id, ids: [id] }); },
        bot: (s, a) => { const c = CARDS[a.id];   // Bedingung mit der aufgedeckten Karte (auch nach Warp); unter das Deck nur, wenn noch da
            if ((c.type === 'Ability' || isAllyCard(c) || isEquip(c)) && (c.cost || 0) % 2 === 0) removeFromCombat(s, a.uid); if (a.ids.length) putBottom(s, a.pid, a.ids); } } };
// Skitter: Elusive; Kampfschaden an Helden → venom counter; zu deinem Zugbeginn jeden gegnerischen Helden mit 3+ venom counters zerstören
FX[24021] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24021, k: 'ven', a: { t: d.tgt } }); },
        startOfTurn: (s, c, d, pid) => { if (d.pid === pid && foePids(s, pid).some(i => ((heroOf(s, i).counters || {}).venom || 0) >= 3)) trig(s, { id: 24021, k: 'kill', a: { pid } }); } },
    k: { ven: (s, a) => { const h = findCharacter(s, a.t); if (h) addCounter(s, h, 'venom', 1); },
        kill: (s, a) => foePids(s, a.pid).forEach(i => { const h = heroOf(s, i); if (((h.counters || {}).venom || 0) >= 3) destroy(s, h); }) } };
// Arcane Potency: zahlt nur Fähigkeiten – die Engine kennt nur allgemeine Ersatz-Zahler (extraPayers)
FX[24022] = { entersExhausted: true };   // "can be exhausted to pay the cost of abilities as though it were a resource": engine.js extraPayersBase (PAY_FOR)
// Arcane Unraveling: Ziel-Fähigkeit unterbrechen und aus dem Spiel entfernen; keine Ongoing-Fähigkeit → darfst sie sofort ohne Kosten spielen
FX[24023] = { slots: (s, pid) => [{ label: tr('Fähigkeit auf der Kette'), cands: chainCards(s, c => c.type === 'Ability'), harm: true, ai: u => { const i = s.chain.find(x => x.card && x.card.uid === u); return i && isFoePid(s, pid, i.pl) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0], x = u && (s.chain || []).find(i => i.card && i.card.uid === u); if (!x || !interruptUid(s, u)) return; x.interruptTo = 'removed'; x.unravel25 = it.pl; } };
CHAIN_LEAVE.push((s, it, dest) => { if (!it.unravel25 || dest !== 'removed') return false; const pid = it.unravel25, owner = getPlayer(s, it.card.owner || it.pl); resetInst(it.card); owner.removed.push(it.card);
    if (!(CARDS[it.card.id] || it.card).ongoing) q(s, { op: 'call', k: '24023:ask', a: { pid, uid: it.card.uid, o: owner.id } }); return true; });
Object.assign(FX[24023], { k: { ask: (s, a) => { const c = (me(s, a.o).removed || []).find(x => x.uid === a.uid); if (c) yesNo(s, a.pid, tr`Arcane Unraveling: ${c.name} sofort ohne Kosten spielen?`, 'Arcane Unraveling', '24023:play', a, true); },
    play: (s, a, v) => { if (!v) return; const o = me(s, a.o), i = (o.removed || []).findIndex(x => x.uid === a.uid); if (i < 0) return; const c = o.removed[i];
        if (canPlayImmediately(s, a.pid, c, { free: true })) return; o.removed.splice(i, 1); playImmediately(s, a.pid, c, { free: true }); } } });
// Conjure Elementals: zu deinem Zugbeginn darfst du (2) zahlen → 2/1-Water-Elemental, sonst zerstören
FX[24024] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24024, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; if (getReadyRes(me(s, a.pid)) < 2) { q(s, { op: 'call', k: '24024:do', a, v: false }); return; }
            yesNo(s, a.pid, tr('Conjure Elementals: (2) für einen 2/1-Water-Elemental zahlen?'), 'Conjure Elementals', '24024:do', a, true); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && payRes(me(s, a.pid), 2)) tok25(s, a.pid, 'waterEle'); else if (c) destroy(s, c); } } };
// Firestorm: 3 Feuer an jeden Ally
FX[24025] = { resolve: (s, it) => { for (const p of allPl(s)) for (const c of alliesOf(p)) heroDmg(s, it.pl, c.uid, 3, 'Fire'); } };
// Ice Prison: an gegnerischen Ally, Karte ziehen; angehängter Ally kann nicht bereit werden
FX[24026] = { slots: slotAlly(tr('Gegnerischer Ally'), true, { side: 'enemy' }), resolve: (s, it) => { attachTo16(s, it); drawCards(s, me(s, it.pl), 1); } };
READY_BLOCK.push((s, c) => allPl(s).some(p => (p.ongoing || []).some(o => o.id === 24026 && o.attachedTo === c.uid)));
// Manaflow: so viele Karten ziehen wie die höchsten Kosten unter deinen Allies
FX[24027] = { resolve: (s, it) => { const n = Math.max(0, ...ownAllies20(s, it.pl).map(c => c.cost || 0)); if (n) drawCards(s, me(s, it.pl), n); } };
// Reckless Fireball: 4 Feuer an gegnerischen Ziel-Held/-Ally; dessen Controller darf eine Karte abwerfen → sein Held 4 Feuer an ein Ziel seiner Wahl
FX[24028] = { slots: slotChar(tr('Gegnerischer Held oder Ally'), true, { side: 'enemy' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const opid = ctrlOf(s, t); heroDmg(s, it.pl, t.uid, 4, 'Fire'); q(s, { op: 'call', k: '24028:ask', a: { pid: it.pl, opid } }); },
    k: { ask: (s, a) => { const o = me(s, a.opid); if (!o || !o.hand.length) return; const opts = o.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: 2 - (c.cost || 0) / 3 })); opts.push({ label: tr('Nichts abwerfen'), v: 0, ai: 0 });
            ask(s, { pid: a.opid, prompt: tr('Reckless Fireball: Karte abwerfen, um 4 Feuerschaden zurückzugeben?'), src: 'Reckless Fireball', opts, k: '24028:disc', a }); },
        disc: (s, a, v) => { if (!v) return; const o = me(s, a.opid), c = o.hand.find(x => x.uid === v); if (!c) return; EK.discardDo(s, {}, v); if (!o.graveyard.includes(c)) return;
            mustPick(s, a.opid, tr('Reckless Fireball: 4 Feuerschaden an Ziel-Held oder -Ally'), 'Reckless Fireball', targetCands(s, a.opid, { char: true }), '24028:hit', a, u => isFoePid(s, a.opid, ctrlOf(s, findCharacter(s, u))) ? 2 : -3); },
        hit: (s, a, v) => { if (v) heroDmg(s, a.opid, v, 4, 'Fire'); } } };
// Blessing of Vigilance: an eigenen Ally, +5 [Health] und Protector
FX[24029] = { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }], resolve: attachTo16, aura: { ...attachAura(0, 5), ...attachedKw16('protector') } };
// Crusader's Might: Held +ATK gleich dem gesamten [DEF] eigener Rüstung
FX[24030] = { resolve: (s, it) => { const h = heroOf(s, it.pl), n = h.armors.filter(a => a.type === 'Armor').reduce((t, a) => t + defOf(s, a), 0); if (n) addTM(h, { k: 'atk', v: n, turn: s.turn }); } };
// Divinity: Held heilt 5, verdoppelt je weiterer Divinity im Friedhof; liegen vier Divinity im Friedhof, hat dein Held 100 [Health]
FX[24031] = { resolve: (s, it) => { const n = me(s, it.pl).graveyard.filter(c => c.id === 24031).length; heroHeal(s, it.pl, heroOf(s, it.pl).uid, 5 * 2 ** n); } };
STAT_SET.push((s, c, kind) => { if (kind !== 'heroHp') return null; const pid = ctrlOf(s, c), p = pid && me(s, pid); return p && p.graveyard.filter(x => x.id === 24031).length >= 4 ? { v: 100, t: 1 } : null; });
// Guardian of the Light: nur wenn ein gegnerischer Held oder Ally angreift; 5/5-Guardian mit Protector, am Zugende zerstören
FX[24032] = { canPlay: (s, pid) => opposingChars(s, pid).some(c => isAttackerNow(s, c)) || tr('Kein gegnerischer Angreifer'), resolve: (s, it) => tok25(s, it.pl, 'guardian') };
// Hammer of Sanctity: bis zu zwei gegnerische Ziele erschöpfen; können im nächsten Bereitmachen nicht bereit werden
FX[24033] = { slots: (s, pid) => [{ label: tr('Bis zu zwei gegnerische Ziele'), cands: targetCands(s, pid, { char: true, side: 'enemy' }), harm: true, min: 1, max: 2 }],
    resolve: (s, it) => T(it).forEach(u => { const t = findCharacter(s, u); if (t && exhaust(s, t) !== false && t.exhausted) addTM(t, { k: 'noReady' }); }) };
// Holy Ground: 2 unverhinderbare Heiligschaden an jeden gegnerischen Ally, 2 Heilung an jeden befreundeten Ally
FX[24034] = { resolve: (s, it) => { opposingChars(s, it.pl, true).forEach(c => heroDmg(s, it.pl, c.uid, 2, 'Holy', { unprev: true })); friendPids(s, it.pl).forEach(i => alliesOf(me(s, i)).forEach(c => heroHeal(s, it.pl, c.uid, 2))); } };
// Shield of Light: nächste 4 Schaden an verteidigendem Ziel-Ally verhindern
const isDefNow25 = (s, c) => !!c && (s.battle ? isDefUid(s, c.uid) : (s.chain || []).some(x => x.kind === 'proposal' && x.def === c.uid && !x.removed));
FX[24035] = { slots: (s, pid) => [{ label: tr('Verteidigender Ally'), cands: targetCands(s, pid, { ally: true, filter: c => isDefNow25(s, c) }), harm: false }], resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 4, turn: s.turn }); } };
// Gifted Heal: Held heilt 4 an sich; danach unverletzt → Karte ziehen
FX[24036] = { resolve: (s, it) => { const h = heroOf(s, it.pl); heroHeal(s, it.pl, h.uid, 4); if (!(h.damage > 0)) drawCards(s, me(s, it.pl), 1); } };
// Guardian Spirit: Held heilt allen Schaden am befreundeten Ziel-Ally; darfst die verbleibende Gesundheit deines Helden gleich dessen [Health] setzen
FX[24037] = { slots: (s, pid) => [{ label: tr('Befreundeter Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; heroHeal(s, it.pl, t.uid, 'all'); const h = heroOf(s, it.pl), want = hpOf(s, t), now = hpOf(s, h) - (h.damage || 0);
        yesNo(s, it.pl, tr`Guardian Spirit: verbleibende Gesundheit deines Helden auf ${want} setzen (jetzt ${now})?`, 'Guardian Spirit', '24037:set', { pid: it.pl, n: want }, want > now); },
    k: { set: (s, a, v) => { if (!v) return; const h = heroOf(s, a.pid); h.damage = Math.max(0, hpOf(s, h) - a.n); L(s, tr`${h.name} hat jetzt ${a.n} verbleibende Gesundheit.`, '', a.pid); } } };
// Mind Crush: Ziel-Gegner wählt und zerstört einen eigenen Ally; oberste Karten seines Decks = dessen ATK aus dem Spiel
FX[24038] = { resolve: (s, it) => pickOpp22(s, it.pl, 'Mind Crush', '24038:opp', { pid: it.pl }),
    k: { opp: (s, a, v) => { const o = v && me(s, v); if (!o) return; const l = ownAllies20(s, v); if (!l.length) return;
            ask(s, { pid: v, prompt: tr('Mind Crush: eigenen Ally zerstören'), src: 'Mind Crush', opts: l.map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) - atkOf(s, c, {}) })), k: '24038:kill', a: { ...a, opp: v } }); },
        kill: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return; const n = atkOf(s, c, {}); if (!destroy(s, c)) return; const o = me(s, a.opp); let k = 0;
            for (; k < n && deckN(s, o); k++) (o.removed = o.removed || []).push(makeCardInst(o.deck.pop(), false, a.opp));
            if (k) L(s, tr`Mind Crush: ${k} Karte(n) oben vom Deck von ${o.hero.name} entfernt.`, '', a.pid); } } };
// Power Word: Tenacity: angehängter Ally +10 [Health]
FX[24039] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(0, 10) };
// Redeeming Dispel: Ziel-Fähigkeit zerstören oder Ziel-Ally aus deinem Friedhof auf die Hand
FX[24040] = { modes: (s, pid) => [{ label: tr('Ziel-Fähigkeit zerstören'), v: 'ab', ai: 1 }, { label: tr('Ally aus deinem Friedhof auf die Hand'), v: 'gy', ai: 2 }],
    slots: (s, pid, card, ctx) => ctx && ctx.mode === 'gy' ? [{ label: tr('Ally in deinem Friedhof'), cands: gyCands(s, pid, c => isAllyCard(c)), harm: false }]
        : [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u) return; if (it.mode === 'gy') fromGyToHand(s, u); else { const t = findCharacter(s, u); if (t) destroy(s, t); } } };
// Shadow Word: Devour: an gegnerischen Helden; zu deinem Zugbeginn death counter, dann je death counter 1 Schatten an ihn und 1 Heilung
FX[24041] = { slots: (s, pid) => [{ label: tr('Gegnerischer Held'), cands: targetCands(s, pid, { hero: true, side: 'enemy' }), harm: true }], resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 24041, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !c.attachedTo) return; addCounter(s, c, 'death', 1); const n = c.counters.death;
            heroDmg(s, a.pid, c.attachedTo, n, 'Shadow'); heroHeal(s, a.pid, heroOf(s, a.pid).uid, n); } } };
// Spirit Shield: nächsten Schaden an Ziel in diesem Zug verhindern; je verhindertem Schaden heilt dein Held 1 an ihm
FX[24042] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 1, whole: true, healBy: it.pl, turn: s.turn }); } };
EK.spShield25 = (s, a) => { if (findCharacter(s, a.uid)) heroHeal(s, a.pid, a.uid, a.n); };
for (let id = 24020; id <= 24042; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Rogue, Shaman, Warlock, Warrior
// Devious Dismantle: Ziel-Ausrüstung zerstören; Kosten ≤ 4 → ihr Controller wirft eine Karte ab
FX[24043] = { slots: (s, pid) => [{ label: tr('Ziel-Ausrüstung'), cands: targetCands(s, pid, { equipment: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const opid = ctrlOf(s, t), c = t.cost || 0; if (destroy(s, t) && c <= 4) q(s, { op: 'call', k: 'E:discard', a: { pid: opid, n: 1, src: 'Devious Dismantle', by: it.pl } }); } };
// Guise of the Stalker: angehängter Ally +3 ATK, Stealth, Spellshield
FX[24044] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: { ...attachAura(3, 0), ...attachedKw16('stealth', 'spellshield') } };
// Hands of Deceit: Ziel-Gegner nennt eine Zahl, du wählst höher/gleich/niedriger; er deckt seine Hand auf und wirft alle passenden Karten ab
FX[24045] = { resolve: (s, it) => pickOpp22(s, it.pl, 'Hands of Deceit', '24045:opp', { pid: it.pl }),
    k: { opp: (s, a, v) => { const o = v && me(s, v); if (!o) return; const opts = []; for (let i = 0; i <= 12; i++) opts.push({ label: String(i), v: i, ai: -Math.abs(i - 3) });
            ask(s, { pid: v, prompt: tr('Hands of Deceit: Zahl nennen'), src: 'Hands of Deceit', opts, k: '24045:num', a: { ...a, opp: v } }); },
        num: (s, a, v) => { const n = +v || 0, h = me(s, a.opp).hand, cnt = f => h.filter(c => f(c.cost || 0)).length; L(s, tr`Hands of Deceit: ${n}`, '', a.opp);
            ask(s, { pid: a.pid, prompt: tr`Hands of Deceit: höher, gleich oder niedriger als ${n}?`, src: 'Hands of Deceit',
                opts: [{ label: tr('Höher'), v: 'hi', ai: cnt(c => c > n) }, { label: tr('Gleich'), v: 'eq', ai: cnt(c => c === n) }, { label: tr('Niedriger'), v: 'lo', ai: cnt(c => c < n) }], k: '24045:do', a: { ...a, n } }); },
        do: (s, a, v) => { const o = me(s, a.opp); if (!o) return; L(s, tr`👁 Hands of Deceit: ${o.hand.map(c => c.name).join(', ') || '—'}`, '', a.opp); fxReveal(s, a.opp, o.hand.map(c => c.id), 'Hands of Deceit');
            const ok = c => { const x = c.cost || 0; return v === 'hi' ? x > a.n : v === 'lo' ? x < a.n : x === a.n; };
            for (const c of o.hand.filter(ok)) EK.discardDo(s, {}, c.uid); } } };
// Hidden Strike: Ally aus der Hand aufdecken; Nahkampfschaden gleich dessen ATK an erschöpften Ziel-Ally
FX[24046] = { slots: slotAlly(tr('Erschöpfter Ziel-Ally'), true, { exhausted: true }),
    resolve: (s, it) => { const t = T1(s, it), l = me(s, it.pl).hand.filter(c => isAllyCard(c)); if (!t || !l.length) return;
        ask(s, { pid: it.pl, prompt: tr('Hidden Strike: Ally aus der Hand aufdecken'), src: 'Hidden Strike', opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: c.atk || 0 })), k: '24046:do', a: { pid: it.pl, t: t.uid } }); },
    k: { do: (s, a, v) => { const c = me(s, a.pid).hand.find(x => x.uid === v); if (!c) return; L(s, tr`👁 Hidden Strike: ${c.name}`, '', a.pid); fxReveal(s, a.pid, c.id, 'Hidden Strike');
            const n = (CARDS[c.id] || c).atk || 0; if (n && findCharacter(s, a.t)) heroDmg(s, a.pid, a.t, n, 'Melee'); } } };
// Kiss of Death: Finishing Move; zusätzlich bis zu fünf [Rogue]-Fähigkeiten aus dem Friedhof entfernen; Waffen +1 ATK je entfernter Karte
FX[24047] = { xRange: (s, pid) => ({ min: 0, max: Math.min(5, rogueAbGy24(s, pid).length) }),
    addCost: (s, it) => { let n = it.x || 0, k = 0; for (const c of [...rogueAbGy24(s, it.pl)]) { if (n <= 0) break; gyRemove(s, c.uid); if (!gyCard(s, c.uid)) k++; n--; } it.kod25 = k; finishPrep(s); },
    resolve: (s, it) => { const n = it.kod25 || 0; if (n) addGTM(s, it.pl, 'weapons', { k: 'atk', v: n }); } };
// Opportunity: je verschiedener Kosten 5/4/3/2/1 unter deinen Karten ein gegnerisches Ziel (höchste zuerst); Nahkampfschaden gleich diesen Kosten
const oppCosts25 = (s, pid, self) => { const p = me(s, pid), l = [...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])].filter(c => ctrlOf(s, c) === pid).map(c => c.cost || 0);
    if (self) l.push(self.cost || 0); return [5, 4, 3, 2, 1].filter(n => l.includes(n)); };
FX[24048] = { slots: (s, pid, card) => oppCosts25(s, pid, card || CARDS[24048]).map(n => ({ label: tr`Ziel für ${n} Nahkampfschaden`, cands: targetCands(s, pid, { char: true, side: 'enemy' }), harm: true })), distinct: true,
    addCost: (s, it) => { it.opp25 = oppCosts25(s, it.pl, it.card); finishPrep(s); },
    resolve: (s, it) => { const c = it.opp25 || []; (it.targets || []).forEach((l, i) => { const u = l && l[0]; if (u && c[i] && findCharacter(s, u)) heroDmg(s, it.pl, u, c[i], 'Melee'); }); } };
// Volatile Poison: an Ziel-Held, dem dein Held in diesem Zug Kampfschaden zugefügt hat; zu deinem Zugbeginn 4 Natur an ihn
FX[24049] = { slots: (s, pid) => [{ label: tr('Von deinem Helden verletzter Held'), cands: targetCands(s, pid, { hero: true, filter: c => tms(s, c, 'hitBy').some(m => m.cmb && m.by === heroOf(s, pid).uid) }), harm: true }], resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 24049, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.attachedTo) heroDmg(s, a.pid, c.attachedTo, 4, 'Nature'); } } };
// Elemental Echo: an eigenen Ally; fügt er einem verteidigenden Helden Kampfschaden zu → erschöpfte Token-Kopie
FX[24050] = { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }], resolve: attachTo16,
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero' && s.battle && isDefUid(s, d.tgt)) trig(s, { id: 24050, k: 'go', a: { pid, uid: d.src } }); } },
    k: { go: (s, a) => { const x = findCharacter(s, a.uid); if (x) makeToken(s, x.id, a.pid, { exhausted: true }); } } };
// Elemental Purge: Ziel-Fähigkeit zerstören; dann 3 Natur an den Helden ihres Controllers
FX[24051] = { slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const o = ctrlOf(s, t); if (destroy(s, t) && o) heroDmg(s, it.pl, heroOf(s, o).uid, 3, 'Nature'); } };
// Gale Force: Ziel-Ally hat Ferocity
FX[24052] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } };
// Lava Strike: bis zu zwei Ziele; 2 Nahkampf an das erste, 1 Feuer an das zweite
FX[24053] = { slots: (s, pid) => [{ label: tr('Erstes Ziel (2 Nahkampfschaden)'), cands: targetCands(s, pid, { char: true }), harm: true, min: 0 }, { label: tr('Zweites Ziel (1 Feuerschaden)'), cands: targetCands(s, pid, { char: true }), harm: true, min: 0 }], distinct: true,
    resolve: (s, it) => { const a = T(it, 0)[0], b = T(it, 1)[0]; if (a) heroDmg(s, it.pl, a, 2, 'Melee'); if (b) heroDmg(s, it.pl, b, 1, 'Fire'); } };
// Scalding Totem: am Ende deines Zuges flame counter; zerstört → je flame counter ein 2/1-Fire-Elemental; [Basic] (6) >>> diesen Totem zerstören
DESTROY_PRE.push((s, c) => { if (c.id === 24054) { s.scald25 = s.scald25 || {}; s.scald25[c.uid] = (c.counters || {}).flame || 0; } });
FX[24054] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24054, k: 'add', a: { uid: c.uid } }); } },
    leave: (s, snap, dest, info) => { if (!info || !info.destroyed) return; const n = (s.scald25 || {})[snap.uid] || 0; if (s.scald25) delete s.scald25[snap.uid]; if (n && snap.wasCtrl) pushTrig(s, snap.wasCtrl, 24054, [{ op: 'trig', id: 24054, k: 'tok', a: { pid: snap.wasCtrl, n } }]); },
    powers: [{ key: 'scald', label: tr('Diesen Totem zerstören'), cost: 6, basic: true, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) destroy(s, c); } }],
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'flame', 1); }, tok: (s, a) => tok25(s, a.pid, 'fireEle', a.n) } };
// Spark of Rage: zu deinem Zugbeginn zerstören; dann haben deine Allies +3 ATK und Smash in diesem Zug (auch später eintretende)
FX[24055] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24055, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && destroy(s, c)) addPE(s, a.pid, { k: 'spark25' }); } } };
STAT_MODS.push((s, c, kind) => kind === 'atk' && isAllyLike(c) && s.pe ? 3 * pes(s, ctrlOf(s, c), 'spark25').length : 0);
KW_GAIN.push((s, c, k) => k === 'smash' && isAllyLike(c) && !!s.pe && pes(s, ctrlOf(s, c), 'spark25').length > 0);
// Spirit Link Totem: fügt ein eigener Ally einem gegnerischen Helden Schaden zu, heilt dieser Totem so viel an deinem Helden
FX[24056] = { on: { dmg: (s, c, d, pid) => { const a = findCharacter(s, d.src); if (d.amt > 0 && a && isAllyLike(a) && ctrlOf(s, a) === pid && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24056, k: 'go', a: { pid, uid: c.uid, n: d.amt } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } } };
// Call the Void: Ziel-Demon-Ally aus deinem Friedhof auf die Hand
FX[24057] = { slots: (s, pid) => [{ label: tr('Demon in deinem Friedhof'), cands: gyCands(s, pid, c => isAllyCard(c) && hasType(c, 'Demon')), harm: false }], resolve: (s, it) => { const u = T(it)[0]; if (u) fromGyToHand(s, u); } };
// Demonic Infusion: angehängter Ally +3 / -1, verliert alle Rassen und wird ein Monster-Demon
const INFUSE25 = 24058;
FX[24058] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(3, -1) };
STATE_FIX.push(s => { for (const p of allPl(s)) for (const c of alliesOf(p)) { const on = allPl(s).some(q2 => (q2.ongoing || []).some(o => o.id === INFUSE25 && o.attachedTo === c.uid));
    if (on && !c.origRace) { c.origRace = { race: c.race, t: c.allyTypes || [], m: !!c.monster }; c.race = 'Demon'; c.allyTypes = [...c.origRace.t.filter(x => CLASSES14.includes(x)), 'Demon']; c.monster = true; }
    else if (!on && c.origRace) { c.race = c.origRace.race; c.allyTypes = c.origRace.t; if (!c.origRace.m) delete c.monster; delete c.origRace; } } return false; });
// Gaktai: Eintritt → darfst 2 Schaden auf deinen Helden legen; dann Karte ziehen
FX[24059] = { enter: (s, c, pid) => trig(s, { id: 24059, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => { const h = heroOf(s, a.pid); yesNo(s, a.pid, tr('Gaktai: 2 Schaden auf deinen Helden legen und eine Karte ziehen?'), 'Gaktai', '24059:do', a, hpOf(s, h) - (h.damage || 0) > 8); },
        do: (s, a, v) => { if (!v) return; const h = heroOf(s, a.pid), d = h.damage || 0; putDamage(s, h, 2); if ((h.damage || 0) > d) drawCards(s, me(s, a.pid), 1); } } };
// Netherpocalypse: jeder Gegner wählt: 10 Schatten an seinen Helden, alle seine Ressourcen zerstören, oder alle seine Fähigkeiten, Allies und Ausrüstung zerstören
FX[24060] = { resolve: (s, it) => foePids(s, it.pl).filter(i => !me(s, i).out).forEach(i => q(s, { op: 'call', k: '24060:ask', a: { pid: it.pl, opp: i } })),
    k: { ask: (s, a) => { const o = me(s, a.opp); if (!o) return; const h = o.hero, left = hpOf(s, h) - (h.damage || 0), board = [...alliesOf(o), ...o.hero.weapons, ...o.hero.armors, ...(o.ongoing || [])].reduce((n, c) => n + (c.cost || 1), 0);
            ask(s, { pid: a.opp, prompt: tr('Netherpocalypse: Wähle eins'), src: 'Netherpocalypse', opts: [{ label: tr('10 Schattenschaden an meinen Helden'), v: 'dmg', ai: left > 14 ? 10 : -20 },
                { label: tr('Alle meine Ressourcen zerstören'), v: 'res', ai: -o.resources.length * 2 }, { label: tr('Alle meine Fähigkeiten, Allies und Ausrüstung zerstören'), v: 'board', ai: -board }], k: '24060:do', a }); },
        do: (s, a, v) => { const o = me(s, a.opp); if (!o) return;
            if (v === 'dmg') heroDmg(s, a.pid, o.hero.uid, 10, 'Shadow');
            else if (v === 'res') { for (const r of [...o.resources]) destroyResource(s, r.card.uid); }
            else for (const c of [...alliesOf(o), ...o.hero.weapons, ...o.hero.armors, ...(o.ongoing || [])]) if (ctrlOf(s, c) === a.opp) destroy(s, c); } } };
// Nightfall: X Schatten an gegnerisches Ziel, Held heilt X an sich
FX[24061] = { slots: slotChar(tr('Gegnerischer Held oder Ally'), true, { side: 'enemy' }),
    resolve: (s, it) => { const u = T(it)[0], x = it.x || 0; if (u && x) heroDmg(s, it.pl, u, x, 'Shadow', { after: { k: 'E:heal25', a: { pid: it.pl, n: x } } }); } };
// Nimanda: Eintritt → Kontrolle über gegnerischen Ziel-Ally, solange Nimanda unter deiner Kontrolle bleibt; der Ally kann dann nur Helden angreifen
FX[24062] = { enter: (s, c, pid) => trig(s, { id: 24062, k: 'take', a: { pid, uid: c.uid } }),
    k: { take: (s, a) => { if (!findCharacter(s, a.uid)) return; mustPick(s, a.pid, tr('Nimanda: Kontrolle über gegnerischen Ziel-Ally'), 'Nimanda', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '24062:do', a, u => cardValue(s, findCharacter(s, u))); },
        do: (s, a, v) => { const t = v && findCharacter(s, v), c = findCharacter(s, a.uid); if (!t || !c || ctrlOf(s, c) !== a.pid) return; const from = ctrlOf(s, t); changeControl(s, t, a.pid);
            if (ctrlOf(s, t) === a.pid) { t.nim25 = { src: c.uid, ctrl: a.pid, from }; } } } };
STATE_FIX.push(s => { let ch = false; for (const p of allPl(s)) for (const t of [...alliesOf(p)]) { const m = t.nim25; if (!m) continue; const b = findCharacter(s, m.src);
    if (!b || ctrlOf(s, b) !== m.ctrl || !isInPlayZone((locate(s, b.uid) || {}).zone) || ctrlOf(s, t) !== m.ctrl) { delete t.nim25; if (ctrlOf(s, t) === m.ctrl && m.from !== m.ctrl) { changeControl(s, t, m.from); ch = true; } } } return ch; });
ATTACK_FILTER.push((s, att, list) => att.nim25 && ctrlOf(s, att) === att.nim25.ctrl ? list.filter(d => d.type === 'Hero') : list);
// Soul Trap: zusätzlich 5 Schaden auf deinen Helden legen; Ziel-Ally aus dem Spiel entfernen
FX[24063] = { slots: slotAlly(tr('Ziel-Ally'), true), addCost: (s, it) => { putDamage(s, heroOf(s, it.pl), 5); finishPrep(s); },
    resolve: (s, it) => { const t = T1(s, it); if (t) leavePlay(s, t, 'removed'); } };
// Blind Rage: angehängter Ally +3 / +3, greift zufällig an (engine.js ATTACK_RANDOM) und muss jeden Zug angreifen
FX[24064] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: { ...attachAura(3, 3), mustAttack: (s, src, sp, c) => c.uid === src.attachedTo } };
ATTACK_RANDOM.push((s, att) => attachedTo(s, att.uid, 24064).some(o => active(s, o)));
// Bloodthirsty Shout: eigene Helden und Allies +2 ATK in diesem Zug
FX[24065] = { resolve: (s, it) => ownChars20(s, it.pl).forEach(c => addTM(c, { k: 'atk', v: 2, turn: s.turn })) };
// Combat Stance: nur Allies und Stances spielen, keine Quests; jeder eigene Ally hat Assault X (X = seine Kosten)
FX[24066] = { aura: { noPlay: (s, src, sp, pid, card) => pid === sp && !isAllyCard(card) && !((card.subtypes || []).includes('Stance')) ? tr('Combat Stance: nur Allies und Stances') : false,
    noQuest: (s, src, sp, pid) => pid === sp, assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? (c.cost || 0) : 0 } };
// Decimate: bis zu zwei Ziel-Ausrüstungen zerstören
FX[24067] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziel-Ausrüstungen'), cands: targetCands(s, pid, { equipment: true }), harm: true, min: 1, max: 2 }], resolve: (s, it) => T(it).forEach(u => { const t = findCharacter(s, u); if (t) destroy(s, t); }) };
// Raging Blow: 15 Nahkampf an gegnerischen Ziel-Helden
FX[24068] = { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: (s, it) => { const u = T(it)[0]; if (u) heroDmg(s, it.pl, u, 15, 'Melee'); } };
// Ruthless Execution: beschädigten Ziel-Ally zerstören, Karte ziehen
FX[24069] = { slots: slotAlly(tr('Beschädigter Ziel-Ally'), true, { damaged: true }), resolve: (s, it) => { const t = T1(s, it); if (t && (t.damage || 0) > 0) destroy(s, t); drawCards(s, me(s, it.pl), 1); } };
// Strife: Helden haben Assault 3; Schaden ist unverhinderbar und kann nicht geheilt werden
const strife25 = s => allPl(s).some(p => (p.ongoing || []).some(o => o.id === 24070 && active(s, o)));
FX[24070] = { aura: { assault: (s, src, sp, c) => c.type === 'Hero' ? 3 : 0 } };
DMG_PRE.push((s, o) => { if (strife25(s)) o.unprev = true; });
HEAL_BLOCK.push(s => strife25(s));
for (let id = 24043; id <= 24070; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- neutrale Fähigkeiten (24073–24081)
const haste25 = n => ({ selfCost: (s, pid) => pes(s, pid, 'allyHitHero').length ? -n : 0 });   // Haste N (CR-Glossar "Haste")
const humans25 = (s, pid) => ownAllies20(s, pid, c => hasType(c, 'Human')).length;
const nightElves25 = (s, pid, ex) => ownAllies20(s, pid, c => c.uid !== ex && hasType(c, 'Night Elf'));
// Legacy of Stormrage: tritt ein Ally unter deiner Kontrolle ein, darfst du X 1/1-Treants ins Spiel bringen (X = dessen Kosten); spielst du eine Nicht-Ongoing-Fähigkeit, darfst du sie kopieren
FX[24073] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && ctrlOf(s, a) === pid && (a.cost || 0) > 0) trig(s, { id: 24073, k: 'tre', a: { pid, n: a.cost } }); },
        cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && (CARDS[d.card.id] || d.card).type === 'Ability' && !(CARDS[d.card.id] || d.card).ongoing) trig(s, { id: 24073, k: 'cp', a: { pid, uid: d.card.uid } }); } },
    k: { tre: (s, a) => yesNo(s, a.pid, tr`Legacy of Stormrage: ${a.n} 1/1-Treant(s) ins Spiel bringen?`, 'Legacy of Stormrage', '24073:treDo', a, true), treDo: (s, a, v) => { if (v) tok25(s, a.pid, 'treant', a.n); },
        cp: (s, a) => { if ((s.chain || []).some(i => i.card && i.card.uid === a.uid)) yesNo(s, a.pid, tr('Legacy of Stormrage: Fähigkeit kopieren?'), 'Legacy of Stormrage', '24073:cpDo', a, true); },
        cpDo: (s, a, v) => { if (v) copyChainCard(s, a.pid, a.uid, 'Legacy of Stormrage'); } } };
FX[24074] = { resolve: (s, it) => { tok25(s, it.pl, 'pitLord'); tok25(s, it.pl, 'felhound'); } };
// Vigilant Guard: gegnerischer Ziel-Ally muss in diesem Zug deinen Helden angreifen, wenn möglich; Karte ziehen
FX[24075] = { slots: slotAlly(tr('Gegnerischer Ally'), true, { side: 'enemy' }), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'mustAttack', turn: s.turn }); addTM(t, { k: 'vig25', h: heroOf(s, it.pl).uid, turn: s.turn }); } drawCards(s, me(s, it.pl), 1); } };
ATTACK_FILTER.push((s, att, list) => { const m = tms(s, att, 'vig25')[0]; if (!m) return list; const l = list.filter(d => d.uid === m.h); return l.length ? l : list; });
FX[24076] = { resolve: (s, it) => tok25(s, it.pl, 'human', 2) };
Object.assign(CARDS[24515], { ferocity: true, text: 'Ferocity. This ally can attack only heroes.' });
FX[24077] = { resolve: (s, it) => tok25(s, it.pl, 'orc', 2) };
ATTACK_FILTER.push((s, att, list) => att.id === 24515 ? list.filter(d => d.type === 'Hero') : list);
FX[24079] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(3, 3) };

// ---------------------------------------------------------------- Allies Alliance (24082–24108)
// Alpha Prime: Eintritt → je 2/2-Worgen für sich und jeden anderen eigenen Night-Elf-Ally; er und andere eigene Worgen haben Aberration
FX[24082] = { enter: (s, c, pid) => trig(s, { id: 24082, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => tok25(s, a.pid, 'worgen', 1 + nightElves25(s, a.pid, a.uid).length) },
    aura: { prevent: (s, src, sp, t, from, o, amt) => (t.uid === src.uid || (isAllyLike(t) && ctrlOf(s, t) === sp && hasType(t, 'Worgen'))) && !o.combat ? amt : 0 } };
// Ansem: Protector; +4 / +3, solange ein Gegner einen [Horde]- oder Monster-Helden kontrolliert
const ansem25 = (s, sp) => foePids(s, sp).some(i => { const h = heroOf(s, i); return facIs(h, 'Horde') || isMonster22(h); });
FX[24083] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && ansem25(s, sp) ? 4 : 0, hp: (s, src, sp, c) => c.uid === src.uid && ansem25(s, sp) ? 3 : 0 } };
// Bolin Moonflare: tritt ein anderer Night-Elf-Ally unter deiner Kontrolle ein → Feuerschaden gleich dessen Kosten an gegnerischen Ziel-Helden
FX[24084] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && a.uid !== c.uid && ctrlOf(s, a) === pid && hasType(a, 'Night Elf')) trig(s, { id: 24084, k: 'go', a: { pid, uid: c.uid, n: a.cost || 0 } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr`Bolin Moonflare: ${a.n} Feuerschaden an gegnerischen Ziel-Helden`, 'Bolin Moonflare', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '24084:do', a, () => 1),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && a.n) dealDamage(s, { src: c.uid, tgt: v, amt: a.n, dt: 'Fire' }); } } };
// Darlon Blacksoul: Unity – Eintritt mit 3+ Human-Allies → darfst gegnerischen Ziel-Ally auf die Hand seines Besitzers
FX[24086] = { enter: (s, c, pid) => { if (humans25(s, pid) >= 3) trig(s, { id: 24086, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { if (humans25(s, a.pid) < 3) return; mayPick(s, a.pid, tr('Darlon Blacksoul: gegnerischen Ally auf die Hand?'), 'Darlon Blacksoul', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '24086:do', a); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) leavePlay(s, t, 'hand'); } } };
FX[24087] = haste25(2);
// Darnassus Shadowblade: eigene Night-Elf-Allies haben Stealth
FX[24088] = { aura: { kw: (s, src, sp, c, k) => k === 'stealth' && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Night Elf') } };
// Darnassus Warrior: Eintritt → 1 Nahkampf an Ziel-Held
FX[24089] = { enter: (s, c, pid) => trig(s, { id: 24089, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Darnassus Warrior: 1 Nahkampfschaden an Ziel-Held'), 'Darnassus Warrior', targetCands(s, a.pid, { hero: true }), '24089:do', a, u => isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? 2 : -2),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 1, dt: 'Melee' }); } } };
// Delinar Silvershot: Eintritt mit anderem Night-Elf-Ally → 3 Fernkampf an gegnerischen Ziel-Ally
FX[24090] = { enter: (s, c, pid) => { if (nightElves25(s, pid, c.uid).length) trig(s, { id: 24090, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { if (!nightElves25(s, a.pid, a.uid).length) return; mustPick(s, a.pid, tr('Delinar Silvershot: 3 Fernkampfschaden an gegnerischen Ally'), 'Delinar Silvershot', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '24090:do', a, () => 1); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 3, dt: 'Ranged' }); } } };
FX[24091] = { ...haste25(3), enter: (s, c, pid) => trig(s, { id: 24091, k: 'go', a: { pid } }), k: { go: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Elysa Lockewood: Eintritt → darfst Ziel-Ally mit Kosten ≤ 2 aus deinem Friedhof auf die Hand
FX[24092] = { enter: (s, c, pid) => trig(s, { id: 24092, k: 'go', a: { pid } }),
    k: { go: (s, a) => { const g = gyCands(s, a.pid, x => isAllyCard(x) && (x.cost || 0) <= 2); if (g.length) mayPick(s, a.pid, tr('Elysa Lockewood: Ally (Kosten ≤ 2) aus dem Friedhof auf die Hand?'), 'Elysa Lockewood', g, '24092:do', a); },
        do: (s, a, v) => { if (v) fromGyToHand(s, v); } } };
// Fimlet Sparklight: Eintritt → heilt 8 an jedem Helden
FX[24093] = { enter: (s, c, pid) => trig(s, { id: 24093, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => { const c = findCharacter(s, a.uid); allPl(s).forEach(p => heal(s, c ? c.uid : null, p.hero.uid, 8)); } } };
// Hugh Mann: andere eigene Human-Allies +1 / +1
FX[24094] = { aura: { atk: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Human') ? 1 : 0, hp: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Human') ? 1 : 0 } };
// Ian Barus: Unity – gegnerischer Ziel-Ally -3 ATK in diesem Zug
FX[24095] = { enter: (s, c, pid) => { if (humans25(s, pid) >= 3) trig(s, { id: 24095, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { if (humans25(s, a.pid) >= 3) mustPick(s, a.pid, tr('Ian Barus: gegnerischer Ally -3 ATK'), 'Ian Barus', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '24095:do', a, () => 1); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: -3, turn: s.turn }); } } };
// Jaal: [Activate] >>> eigener Ziel-Ally hat Assault 3
FX[24096] = { powers: [actPow('jaal', tr('Eigener Ally erhält Assault 3'), { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 3, turn: s.turn }); } })] };
// Lara, Timewalker Commander: sie und andere eigene Human-Allies +1 / +1 je eigenem Human-Ally
const lara25 = (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Human') ? humans25(s, sp) : 0;
FX[24099] = { aura: { atk: lara25, hp: lara25 } };
// Lexie Silverblade: Haste 2; Eintritt → darfst Ziel-Ally mit Kosten ≤ 2 zerstören
FX[24100] = { ...haste25(2), enter: (s, c, pid) => trig(s, { id: 24100, k: 'go', a: { pid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Lexie Silverblade: Ally mit Kosten ≤ 2 zerstören?'), 'Lexie Silverblade', targetCands(s, a.pid, { ally: true, filter: c => (c.cost || 0) <= 2 }), '24100:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
// Lord Kur'talos Ravencrest: Spellshield; +ATK gleich den Gesamtkosten anderer eigener Allies
FX[24101] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? ownAllies20(s, sp, x => x.uid !== src.uid).reduce((n, x) => n + (x.cost || 0), 0) : 0 } };
// Nalisa Nightbreeze: Elusive; Eintritt → eigener Night-Elf-Ally hat Spellshield in diesem Zug
FX[24102] = { enter: (s, c, pid) => trig(s, { id: 24102, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Nalisa Nightbreeze: Night Elf erhält Spellshield'), 'Nalisa Nightbreeze', targetCands(s, a.pid, { ally: true, side: 'friendly', filter: c => hasType(c, 'Night Elf') }), '24102:do', a, () => 1),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'spellshield', turn: s.turn }); } } };
// Northshire Cleric: Unity – mit 3+ Human-Allies ist Schaden deiner Helden und Allies unverhinderbar
DMG_PRE.push((s, o) => { const src = o.src && findCharacter(s, o.src); if (!src || !isChar(src)) return; const pid = ctrlOf(s, src); if (pid && ownAllies20(s, pid, c => c.id === 24103 && active(s, c)).length && humans25(s, pid) >= 3) o.unprev = true; });
FX[24103] = {};
// Nyala Shadefury: Elusive; andere eigene Night-Elf-Allies haben Assault 2
FX[24105] = { aura: { assault: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Night Elf') ? 2 : 0 } };
// Rhonin the Time-Lost: zu deinem Zugbeginn darf er 1 Arkan an gegnerischen Ziel-Helden; Nicht-Kampfschaden eigener Helden/Allies +1 je eigenem Ally
FX[24106] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24106, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Rhonin: 1 Arkanschaden an gegnerischen Helden?'), 'Rhonin the Time-Lost', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '24106:do', a),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 1, dt: 'Arcane' }); } },
    aura: { dmgOut: (s, src, sp, from, t, o) => from && isChar(from) && ctrlOf(s, from) === sp && !o.combat ? ownAllies20(s, sp).length : 0 } };
FX[24107] = haste25(2);
// Shandris Feathermoon: Haste 4, Ferocity; am Ende deines Zuges auf die Hand. "Discard another card named Shandris Feathermoon >>> Shandris has
// Long-Range and can attack two opposing heroes and/or allies at the same time this turn." (kein [Activate]: Shandris erschöpft dafür nicht)
FX[24108] = { ...haste25(4),
    powers: [{ key: 'shan', label: tr('Shandris abwerfen: Long-Range, greift zwei Gegner gleichzeitig an'),
        canUse: (s, pid) => me(s, pid).hand.some(c => c.name === 'Shandris Feathermoon') || tr('Keine weitere Shandris Feathermoon auf der Hand'),
        payExtra: (s, it) => { const p = me(s, it.pl); ask(s, { pid: it.pl, prompt: tr('Shandris Feathermoon: Welche Karte abwerfen?'), src: 'Shandris Feathermoon', opts: p.hand.filter(c => c.name === 'Shandris Feathermoon').map(c => ({ label: c.name, v: c.uid, card: c.id, ai: 0 })), k: 'E:discardCostDo', a: {} }); },
        resolve: (s, it) => { const c = findCharacter(s, it.src); if (!c) return; addTM(c, { k: 'longRange', turn: s.turn }); addTM(c, { k: 'multiAtk', n: 2, turn: s.turn }); } }],
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24108, k: 'go', a: { uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) leavePlay(s, c, 'hand'); } } };
for (let id = 24073; id <= 24108; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
delete CARD_ISSUES[24103];
// Stella Bellamy: Unity – eigene Allies +2 ATK in diesem Zug
FX[24110] = { enter: (s, c, pid) => { if (humans25(s, pid) >= 3) trig(s, { id: 24110, k: 'go', a: { pid } }); }, k: { go: (s, a) => { if (humans25(s, a.pid) >= 3) ownAllies20(s, a.pid).forEach(c => addTM(c, { k: 'atk', v: 2, turn: s.turn })); } } };
// Stormwind Summoner: zerstört → 1/1-Human-Warrior mit Protector
FX[24111] = { leave: onDestroyed(24111), k: { died: (s, a) => tok25(s, a.pid, 'human') } };
// Tessa Black: +ATK und +[Health] gleich der verbleibenden Gesundheit deines Helden
const tessa25 = (s, src, sp, c) => { if (c.uid !== src.uid) return 0; const h = heroOf(s, sp); return Math.max(0, hpOf(s, h) - (h.damage || 0)); };
FX[24115] = { aura: { atk: tessa25, hp: tessa25 } };
// Timewalker Guard: Eintritt → 1/1-Human-Warrior mit Protector
FX[24116] = { enter: (s, c, pid) => trig(s, { id: 24116, k: 'go', a: { pid } }), k: { go: (s, a) => tok25(s, a.pid, 'human') } };
// Timewalker Lightsworn: Unity – Assault 3 / Timewalker Sentinel: Assault 1 je anderem eigenen Night Elf
FX[24117] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && humans25(s, sp) >= 3 ? 3 : 0 } };
FX[24118] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid ? nightElves25(s, sp, src.uid).length : 0 } };
// Toraan: Kampfschaden an gegnerischem Helden → nächste Karte in diesem Zug (1) billiger je Schaden
FX[24119] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24119, k: 'go', a: { pid, n: d.amt } }); } },
    k: { go: (s, a) => addPE(s, a.pid, { k: 'nextCardLess', v: a.n }) } };
// Virgil: Protector; zu Beginn jedes gegnerischen Zuges alle eigenen Human-Allies bereit machen
FX[24120] = { on: { startOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 24120, k: 'go', a: { pid } }); } }, k: { go: (s, a) => ownAllies20(s, a.pid, c => hasType(c, 'Human')).forEach(c => readyCard(s, c)) } };

// ---------------------------------------------------------------- Allies Horde (24121–24160)
const tribe25 = (id, go) => ({ on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && ctrlOf(s, a) === pid && hasType(a, 'Tauren')) trig(s, { id, k: 'tribe', a: { pid, uid: c.uid, e: a.uid, n: hpOf(s, a), cost: a.cost || 0 } }); } }, k: { tribe: go } });
const bloodrush25 = (s, pid) => { const d = heroOf(s, pid).damage || 0; return foePids(s, pid).some(i => (heroOf(s, i).damage || 0) > d); };
// Ahul Moonspeaker: Tribe – darfst ziehen, dann abwerfen
FX[24121] = tribe25(24121, (s, a) => yesNo(s, a.pid, tr('Ahul Moonspeaker: Karte ziehen und dann eine abwerfen?'), 'Ahul Moonspeaker', '24121:do', a, true));
FX[24121].k.do = (s, a, v) => { if (!v) return; if (drawCards(s, me(s, a.pid), 1)) q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Ahul Moonspeaker' } }); };
// Baine: Protector, War Stomp; durch War Stomp erschöpft → 4 Nahkampf
FX[24122] = fxMix(warStomp(24122), {});
FX[24122].k.stomp = (s, a) => mayPick(s, a.pid, tr('Baine: War Stomp – gegnerischen Helden oder Ally erschöpfen?'), CARDS[24122].name, targetCands(s, a.pid, { char: true, side: 'enemy' }).filter(u => !findCharacter(s, u).exhausted), '24122:ex', a);
FX[24122].k.ex = (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; exhaust(s, t); if (t.exhausted) trig(s, { id: 24122, k: 'hit', a: { ...a, t: t.uid } }); };
FX[24122].k.hit = (s, a) => { const b = findCharacter(s, a.uid); if (b && findCharacter(s, a.t)) dealDamage(s, { src: b.uid, tgt: a.t, amt: 4, dt: 'Melee' }); };
// Belmaril: zu deinem Zugbeginn darfst du eine Token-Kopie eines anderen eigenen Ziel-Allys ins Spiel bringen
FX[24123] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24123, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Belmaril: Token-Kopie eines anderen eigenen Allys?'), 'Belmaril, Timewalker Bloodmage', targetCands(s, a.pid, { ally: true, side: 'friendly', filter: c => c.uid !== a.uid }), '24123:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) makeToken(s, t.id, a.pid); } } };
// Drom'kor: würde er zerstört, darfst du drei Orc-Allies aus deinem Friedhof entfernen → stattdessen erschöpfen und allen Schaden entfernen
LEAVE_BLOCK.push((s, c, dest, info) => { if (c.id !== 24127 || !info || !info.destroyed || info.dromkor25) return false; const pid = ctrlOf(s, c); if (!pid || gyLocked(s, pid)) return false;
    const g = gyCands(s, pid, x => isAllyCard(x) && hasType(x, 'Orc')); if (g.length < 3) return false;
    q(s, { op: 'call', k: '24127:ask', a: { pid, uid: c.uid, info } }); return true; });
FX[24127] = { k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; yesNo(s, a.pid, tr("Drom'kor: drei Orc-Allies aus dem Friedhof entfernen statt zerstört zu werden?"), "Drom'kor, Timewalker Necrolyte", '24127:do', a, true); },
    do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; const g = gyCands(s, a.pid, x => isAllyCard(x) && hasType(x, 'Orc'));
        if (!v || g.length < 3) { leavePlay(s, c, 'graveyard', { ...a.info, dromkor25: true }); return; }
        g.slice(0, 3).forEach(u => gyRemove(s, u)); exhaust(s, c); c.damage = 0; L(s, tr`Drom'kor wird erschöpft statt zerstört.`, '', a.pid); } } };
// Ellen Burroughs: Eintritt → gegnerische Allies verlieren Elusive und Spellshield in diesem Zug
FX[24130] = { enter: (s, c, pid) => trig(s, { id: 24130, k: 'go', a: { pid } }), k: { go: (s, a) => addPE(s, a.pid, { k: 'ellen25' }) } };
KW_LOSE.push((s, c, k) => (k === 'elusive' || k === 'spellshield') && isAllyLike(c) && !!s.pe && (s.pe || []).some(m => m.k === 'ellen25' && m.turn === s.turn && isFoePid(s, m.pid, ctrlOf(s, c))));
// Garrosh, Son of Grom: Ferocity, greift nur Helden an; zu deinem Zugbeginn je eigenem Orc (inkl. ihm) ein 2/2-Orc-Warrior
FX[24131] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24131, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; tok25(s, a.pid, 'orc', ownAllies20(s, a.pid, x => x.uid === c.uid || hasType(x, 'Orc')).length); } } };
ATTACK_FILTER.push((s, att, list) => att.id === 24131 ? list.filter(d => d.type === 'Hero') : list);
// Garyk Stormcrier: Kampfschaden an gegnerischem Helden → eigene Orcs haben Ferocity in diesem Zug (auch später eintretende)
FX[24132] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24132, k: 'go', a: { pid } }); } }, k: { go: (s, a) => addPE(s, a.pid, { k: 'garyk25' }) } };
KW_GAIN.push((s, c, k) => k === 'ferocity' && isAllyLike(c) && !!s.pe && hasType(c, 'Orc') && pes(s, ctrlOf(s, c), 'garyk25').length > 0);
// Jevan Grimtotem: Smash; Tribe – ATK in diesem Zug verdoppeln
FX[24133] = tribe25(24133, (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'atk', v: atkOf(s, c, {}), turn: s.turn }); });
// Kahul the Sunseer: Tribe – heilt deinen Helden um dessen [Health], dann so viel unverhinderbarer Heiligschaden an gegnerischen Ziel-Helden
FX[24134] = tribe25(24134, (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; heal(s, c.uid, heroOf(s, a.pid).uid, a.n);
    mustPick(s, a.pid, tr`Kahul the Sunseer: ${a.n} Heiligschaden an gegnerischen Helden`, 'Kahul the Sunseer', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '24134:do', a, () => 1); });
FX[24134].k.do = (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c && a.n) dealDamage(s, { src: c.uid, tgt: v, amt: a.n, dt: 'Holy', unprev: true }); };
// Klandark: Bloodrush – Kampfschaden beim ersten Angriff im Zug, Gegner hat mehr Schaden → bereit machen
FX[24135] = { on: { dmg: (s, c, d, pid) => { if (d.src !== c.uid || !d.combat || !(d.amt > 0) || !s.battle || s.battle.att !== c.uid || c.klan25 === s.turn) return; c.klan25 = s.turn; if (bloodrush25(s, pid)) trig(s, { id: 24135, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && bloodrush25(s, a.pid)) readyCard(s, c); } } };
// Mulgore Deathwalker: Protector; Tribe – darf 2 Nahkampf an beschädigten Ziel-Ally
FX[24136] = tribe25(24136, (s, a) => mayPick(s, a.pid, tr('Mulgore Deathwalker: 2 Nahkampfschaden an beschädigten Ally?'), 'Mulgore Deathwalker', targetCands(s, a.pid, { ally: true, damaged: true }), '24136:do', a));
FX[24136].k.do = (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 2, dt: 'Melee' }); };
// Mulgore Guardian: kann nicht angreifen; Protector
FX[24137] = { aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.uid } };
// Orgrimmar Heartstriker: Bloodrush – Eintritt → 2/2-Orc-Warrior
FX[24138] = { enter: (s, c, pid) => { if (bloodrush25(s, pid)) trig(s, { id: 24138, k: 'go', a: { pid } }); }, k: { go: (s, a) => { if (bloodrush25(s, a.pid)) tok25(s, a.pid, 'orc'); } } };
// Orgrimmar Marksman: Ferocity; Eintritt → 2/2-Orc-Warrior
FX[24140] = { enter: (s, c, pid) => trig(s, { id: 24140, k: 'go', a: { pid } }), k: { go: (s, a) => tok25(s, a.pid, 'orc') } };
// Orox Darkhorn: Tribe – darfst die oberste Karte des Decks eines Ziel-Spielers aus dem Spiel entfernen
FX[24141] = tribe25(24141, (s, a) => ask(s, { pid: a.pid, prompt: tr('Orox Darkhorn: oberste Karte welches Spielers entfernen?'), src: 'Orox Darkhorn',
    opts: [...allPl(s).filter(p => !p.out && p.deck.length).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, plV: 1, ai: p.id === a.pid ? -1 : 1 })), { label: tr('Keinen'), v: 0, ai: 0 }], k: '24141:do', a }));
FX[24141].k.do = (s, a, v) => { const p = v && me(s, v); if (!p || !p.deck.length) return; const x = makeCardInst(p.deck.pop(), false, v); (p.removed = p.removed || []).push(x); L(s, tr`Orox Darkhorn: ${x.name} aus dem Spiel entfernt.`, '', a.pid); };
// Razor Hill Assassin: Eintritt → eigener Ziel-Ally hat Assault 2 und Stealth
FX[24142] = { enter: (s, c, pid) => trig(s, { id: 24142, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Razor Hill Assassin: eigener Ally erhält Assault 2 und Stealth'), 'Razor Hill Assassin', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '24142:do', a, () => 1),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) { addTM(t, { k: 'assault', v: 2, turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } } } };
// Razor Hill Spiritseer: Bloodrush – Assault 2
FX[24143] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && bloodrush25(s, sp) ? 2 : 0 } };
// Shaka Deadmark: Eintritt → gegnerischer Ziel-Held; eigene Orcs haben +3 ATK im Kampf mit ihm in diesem Zug
FX[24145] = { enter: (s, c, pid) => trig(s, { id: 24145, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Shaka Deadmark: gegnerischer Ziel-Held'), 'Shaka Deadmark', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '24145:do', a, () => 1),
        do: (s, a, v) => { if (v) addPE(s, a.pid, { k: 'shaka25', h: v }); } } };
STAT_MODS.push((s, c, kind) => { if (kind !== 'atk' || !s.pe || !s.battle || !isAllyLike(c) || !hasType(c, 'Orc')) return 0; const pid = ctrlOf(s, c);
    return 3 * pes(s, pid, 'shaka25').filter(m => inCombatWith(s, c.uid, m.h)).length; });
// Soulrender Keldah: greift er an, wählst und zerstörst du eine eigene Ressource
FX[24146] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 24146, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p.resources.length) return; ask(s, { pid: a.pid, prompt: tr('Soulrender Keldah: eigene Ressource zerstören'), src: 'Soulrender Keldah',
            opts: p.resources.map(r => ({ label: r.faceUp ? r.card.name : tr('Verdeckte Ressource'), v: r.card.uid, ai: r.exhausted ? 1 : 0 })), k: '24146:do', a }); },
        do: (s, a, v) => { if (v) destroyResource(s, v); } } };
// Stafa'jul: Eintritt → darfst bis zu zwei gegnerische Ziel-Allies mit Kosten ≤ 3 auf die Hand ihrer Besitzer
FX[24147] = { enter: (s, c, pid) => trig(s, { id: 24147, k: 'go', a: { pid, left: 2, used: [] } }),
    k: { go: (s, a) => { if (a.left <= 0) return; const l = targetCands(s, a.pid, { ally: true, side: 'enemy', filter: c => (c.cost || 0) <= 3 && !a.used.includes(c.uid) }); if (!l.length) { q(s, { op: 'call', k: '24147:bounce', a }); return; } mayPick(s, a.pid, tr`Stafa'jul: gegnerischen Ally (Kosten ≤ 3) auf die Hand? (noch ${a.left})`, "Stafa'jul", l, '24147:do', a); },
        do: (s, a, v) => { if (!v) { q(s, { op: 'call', k: '24147:bounce', a }); return; } const used = [...a.used, v]; if (a.left > 1) { q(s, { op: 'call', k: '24147:go', a: { ...a, left: a.left - 1, used } }); return; } q(s, { op: 'call', k: '24147:bounce', a: { ...a, used } }); },
        bounce: (s, a) => a.used.forEach(u => { const t = findCharacter(s, u); if (t) leavePlay(s, t, 'hand'); }) } };
// Takara: Ferocity, greift nur Helden an; greift sie an, deckt der verteidigende Spieler seine oberste Karte auf – Ally → auf seine Hand
ATTACK_FILTER.push((s, att, list) => att.id === 24148 ? list.filter(d => d.type === 'Hero') : list);
FX[24148] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 24148, k: 'go', a: { pid, dp: ctrlOf(s, findCharacter(s, d.def)) } }); } },
    k: { go: (s, a) => { const o = a.dp && me(s, a.dp); if (!o || !o.deck.length) return; const id = o.deck[o.deck.length - 1]; L(s, tr`👁 Takara: ${CARDS[id].name}`, '', a.dp); fxReveal(s, a.dp, id, 'Takara, Timewalker Warlord');
            if (deckRevealedTop(s, a.dp, 1, 'Takara, Timewalker Warlord', { k: '24148:put', a })) return; FX[24148].k.put(s, { ...a, ids: [id] }); },
        put: (s, a) => { const o = me(s, a.dp), id = a.ids[0]; if (id && isAllyCard(CARDS[id]) && !deckLocked(s, a.dp)) { o.deck.pop(); o.hand.push(makeCardInst(id, false, a.dp)); } } } };   // nach Warp: Karte weg
// Thunder Bluff Spiritwalker: Tribe – Held Assault 2 / Steelsnout: darfst Ziel erschöpfen / Wildheart: heilt 2 an Ziel
FX[24149] = tribe25(24149, (s, a) => addTM(heroOf(s, a.pid), { k: 'assault', v: 2, turn: s.turn }));
FX[24150] = tribe25(24150, (s, a) => mayPick(s, a.pid, tr('Thunder Bluff Steelsnout: Held oder Ally erschöpfen?'), 'Thunder Bluff Steelsnout', targetCands(s, a.pid, { char: true }).filter(u => !findCharacter(s, u).exhausted), 'E:optExhaust', a));
FX[24152] = tribe25(24152, (s, a) => mustPick(s, a.pid, tr('Thunder Bluff Wildheart: 2 Schaden heilen'), 'Thunder Bluff Wildheart', targetCands(s, a.pid, { char: true }), '24152:do', a, u => healValue(s, a.pid, u, 2)));
FX[24152].k.do = (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) heal(s, c.uid, v, 2); };
// Tilu Plainstalker: greift ein gegnerischer Ally mit Kosten ≥ 4 an → 1 Fernkampf an ihn
FX[24153] = { on: { attacks: (s, c, d, pid) => { const a = findCharacter(s, d.att); if (a && isAllyLike(a) && isFoePid(s, pid, ctrlOf(s, a)) && (a.cost || 0) >= 4) trig(s, { id: 24153, k: 'go', a: { uid: c.uid, t: a.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && findCharacter(s, a.t)) dealDamage(s, { src: c.uid, tgt: a.t, amt: 1, dt: 'Ranged' }); } } };
// Timewalker Grunt: Assault 1; zu deinem Zugbeginn darf er 1 Nahkampf je eigenem Orc an Ziel-Held
FX[24154] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24154, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Timewalker Grunt: Nahkampfschaden je Orc an Ziel-Held?'), 'Timewalker Grunt', targetCands(s, a.pid, { hero: true }), '24154:do', a),
        do: (s, a, v) => { const c = findCharacter(s, a.uid), n = ownAllies20(s, a.pid, x => hasType(x, 'Orc')).length; if (v && c && n) dealDamage(s, { src: c.uid, tgt: v, amt: n, dt: 'Melee' }); } } };
// Timewalker Sunguard: Protector; +1 [Health] je anderem eigenen Tauren
FX[24155] = { aura: { hp: (s, src, sp, c) => c.uid === src.uid ? ownAllies20(s, sp, x => x.uid !== src.uid && hasType(x, 'Tauren')).length : 0 } };
// Toho Bloomhorn: Protector; zerstört → darfst ihn verdeckt und erschöpft in die Ressourcenreihe seines Besitzers legen
FX[24156] = { leave: onDestroyed(24156), k: { died: (s, a) => { if (gyCard(s, a.uid)) yesNo(s, a.pid, tr('Toho Bloomhorn: verdeckt als Ressource legen?'), 'Toho Bloomhorn', '24156:do', a, true); },
    do: (s, a, v) => { const l = v && gyCard(s, a.uid); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); const o = me(s, l.c.owner || l.pid);
        o.resources.push({ card: l.c, faceUp: false, exhausted: true }); evt(s, 'resEnters', { pid: o.id, faceUp: false, uid: l.c.uid, id: l.c.id }); L(s, tr`Toho Bloomhorn wird eine Ressource.`, '', a.pid); } } };
// Torzuk Soulfang: Spellshield; Kampfschaden an Helden → darfst (3) zahlen für Infernius (5/5, Infernius (1), Smash)
Object.assign(CARDS[24517], { smash: true, limitTags: { Infernius: 1 }, text: 'Infernius (1), Smash' });
FX[24157] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24157, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 3) yesNo(s, a.pid, tr('Torzuk Soulfang: (3) für Infernius zahlen?'), 'Torzuk Soulfang', '24157:do', a, true); },
        do: (s, a, v) => { if (v && payRes(me(s, a.pid), 3)) tok25(s, a.pid, 'infernius'); } } };
// Vorgo: kommt mit X +1/+1-Zählern; Schaden entfernt stattdessen so viele Zähler, dann ohne Zähler zerstören; Bloodrush – zu deinem Zugbeginn Zähler verdoppeln
FX[24158] = { asEnters: (s, it) => q(s, { op: 'call', k: 'E:asEntered', a: { it, set: { counters: { ...((it.card || {}).counters || {}), pp1: it.x || 0 } } } }),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && bloodrush25(s, pid)) trig(s, { id: 24158, k: 'dbl', a: { pid, uid: c.uid } }); } },
    k: { dbl: (s, a) => { const c = findCharacter(s, a.uid); if (c && bloodrush25(s, a.pid)) { const n = (c.counters || {}).pp1 || 0; if (n) addCounter(s, c, 'pp1', n); } } } };
DMG_FINAL.push((s, o, t, src, amt) => { if (!t || t.id !== 24158 || !(amt > 0)) return amt; const n = Math.min(amt, (t.counters || {}).pp1 || 0); removeCounter(s, t, 'pp1', amt);
    L(s, tr`Vorgo verliert ${n} +1/+1-Zähler statt Schaden.`, '', ctrlOf(s, t)); if (!((t.counters || {}).pp1 > 0)) q(s, { op: 'call', k: 'E:vorgo25', a: { uid: t.uid } }); return 0; });
EK.vorgo25 = (s, a) => { const c = findCharacter(s, a.uid); if (c && !((c.counters || {}).pp1 > 0)) destroy(s, c); };
// Xarantaur: +1 / +1 je Karte in allen Händen; zu Beginn jedes Spielerzuges zieht dieser Spieler eine Karte
const xar25 = (s, src, sp, c) => c.uid === src.uid ? allPl(s).reduce((n, p) => n + p.hand.length, 0) : 0;
FX[24159] = { aura: { atk: xar25, hp: xar25 }, on: { startOfTurn: (s, c, d, pid) => trig(s, { id: 24159, k: 'go', a: { tpid: d.pid } }) }, k: { go: (s, a) => { const p = me(s, a.tpid); if (p && !p.out) drawCards(s, p, 1); } } };
// Zarim Redskull: Bloodrush – Eintritt → gegnerischen Ziel-Ally erschöpfen, kann im nächsten Bereitmachen nicht bereit werden
FX[24160] = { enter: (s, c, pid) => { if (bloodrush25(s, pid)) trig(s, { id: 24160, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { if (bloodrush25(s, a.pid)) mustPick(s, a.pid, tr('Zarim Redskull: gegnerischen Ally erschöpfen'), 'Zarim Redskull', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '24160:do', a, u => findCharacter(s, u).exhausted ? 0 : 2); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) { exhaust(s, t); addTM(t, { k: 'noReady' }); } } } };
for (let id = 24110; id <= 24160; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Monster-Allies (24161–24207)
const monAlly25 = (s, pid, ex) => ownChars20(s, pid, c => isMonster22(c) && c.uid !== ex);
// Agamaggan: Smash; Kampfschaden an erschöpftem Ally → bereit; [Basic] (3) >>> Ziel-Ally erschöpfen
FX[24161] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && isAllyLike(t) && t.exhausted) trig(s, { id: 24161, k: 'rdy', a: { uid: c.uid } }); } },
    powers: [{ key: 'agam', label: tr('Ziel-Ally erschöpfen'), cost: 3, basic: true, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }],
    k: { rdy: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Aviana the Reborn: Elusive; [Activate] >>> anderer eigener Monster-Ally Assault 2 + Smash; [Activate] >>> anderer eigener Monster-Ally Protector
const avSlot25 = (s, pid, c) => [{ label: tr('Anderer eigener Monster-Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: x => isMonster22(x) && (!c || x.uid !== c.uid) }), harm: false }];
FX[24162] = { powers: [actPow('avi1', tr('Monster-Ally: Assault 2 und Smash'), { slots: (s, pid) => avSlot25(s, pid, null), resolve: (s, it) => { const t = T1(s, it); if (t && t.uid !== it.src) { addTM(t, { k: 'assault', v: 2, turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); } } }),
    actPow('avi2', tr('Monster-Ally: Protector'), { slots: (s, pid) => avSlot25(s, pid, null), resolve: (s, it) => { const t = T1(s, it); if (t && t.uid !== it.src) addTM(t, { k: 'protector', turn: s.turn }); } })] };
// Azgalor: Smash; Eintritt → beliebig viele andere eigene Allies zerstören; je zerstörtem eine Karte aus dem Deck suchen
FX[24163] = { enter: (s, c, pid) => trig(s, { id: 24163, k: 'pick', a: { pid, uid: c.uid, l: [] } }),
    k: { pick: (s, a) => { const l = ownAllies20(s, a.pid, x => x.uid !== a.uid && !a.l.includes(x.uid)); if (!l.length) { q(s, { op: 'call', k: '24163:go', a }); return; }
            const opts = l.map(x => ({ label: x.name, v: x.uid, ai: x.isToken ? 2 : -1 })); opts.push({ label: tr('Fertig'), v: 0, ai: 1 });
            ask(s, { pid: a.pid, prompt: tr`Azgalor: anderen eigenen Ally zerstören (${a.l.length} gewählt)`, src: 'Azgalor the Pit Lord', opts, k: '24163:add', a, auto: false }); },
        add: (s, a, v) => q(s, { op: 'call', k: v ? '24163:pick' : '24163:go', a: v ? { ...a, l: [...a.l, v] } : a }),
        go: (s, a) => { let n = 0; for (const u of a.l) { const x = findCharacter(s, u); if (x && destroy(s, x)) n++; } for (let i = 0; i < n; i++) q(s, { op: 'call', k: 'E:search25', a: { pid: a.pid, src: 'Azgalor the Pit Lord' } }); } } };
// Karte aus dem Deck suchen und auf die Hand (danach mischen)
EK.search25 = (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; s._hidden = true; const ids = [...new Set(p.deck)];
    ask(s, { pid: a.pid, prompt: tr`${a.src}: Karte aus dem Deck suchen`, src: a.src, opts: ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })), k: 'E:search25Do', a }); };
EK.search25Do = (s, a, v) => { const p = me(s, a.pid), i = p.deck.lastIndexOf(v); if (i < 0) return; p.deck.splice(i, 1); p.hand.push(makeCardInst(v, false, a.pid)); shuffleInPlace(p); L(s, tr`${a.src}: eine Karte gesucht.`, '', a.pid); };
// Azzinoth: andere eigene Demons dürfen ihn schützen; stirbt ein anderer eigener Demon → 2 Schatten an gegnerischen Ziel-Helden, 2 Heilung
FX[24164] = { aura: { protectFor: (s, src, sp, c, def) => def.uid === src.uid && c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Demon') },
    on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.uid !== c.uid && sn.wasCtrl === pid && ((sn.allyTypes || []).includes('Demon') || /Demon/.test(sn.race || ''))) trig(s, { id: 24164, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Azzinoth: 2 Schattenschaden an gegnerischen Helden'), 'Azzinoth', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '24164:do', a, () => 1),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!v || !c) return; dealDamage(s, { src: c.uid, tgt: v, amt: 2, dt: 'Shadow' }); heal(s, c.uid, heroOf(s, a.pid).uid, 2); } } };
// Blazing Infernal: Eintritt → 1 Feuer an jeden anderen Ally
FX[24165] = { enter: (s, c, pid) => trig(s, { id: 24165, k: 'go', a: { uid: c.uid } }), k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; for (const p of allPl(s)) for (const x of alliesOf(p)) if (x.uid !== c.uid) dealDamage(s, { src: c.uid, tgt: x.uid, amt: 1, dt: 'Fire' }); } } };
// Child of Aviana: Monster-Helden dürfen ihn schützen
FX[24167] = {};
PROTECT_FOR.push((s, c, def) => def.id === 24167 && c.type === 'Hero' && isMonster22(c) && active(s, def) && ctrlOf(s, c) === ctrlOf(s, def));
// Corrupted Furbolg: -1 / -1 je Karte in gegnerischen Friedhöfen
const furb25 = (s, src, sp, c) => c.uid === src.uid ? -foePids(s, sp).reduce((n, i) => n + me(s, i).graveyard.length, 0) : 0;
FX[24172] = { aura: { atk: furb25, hp: furb25 } };
// Eye of the Legion: (1) >>> zufällige Karte in der Hand des Ziel-Gegners ansehen
FX[24173] = { powers: [{ key: 'eye', label: tr('Zufällige Handkarte eines Gegners ansehen'), cost: 1, resolve: (s, it) => pickOpp22(s, it.pl, 'Eye of the Legion', '24173:opp', { pid: it.pl }) }],
    k: { opp: (s, a, v) => { const o = v && me(s, v); if (!o || !o.hand.length) return; const c = o.hand[Math.floor(Math.random() * o.hand.length)]; s._hidden = true; fxReveal(s, a.pid, c.id, 'Eye of the Legion', 'look'); L(s, tr`Eye of the Legion: ${o.hero.name} zeigt eine Karte.`, '', a.pid); } } };
// Feldrake (Mount): legst du eine Ressource offen, darf er 2 Schatten an Ziel-Held
FX[24174] = { on: { resEnters: (s, c, d, pid) => { if (d.pid === pid && d.faceUp) trig(s, { id: 24174, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Feldrake: 2 Schattenschaden an Ziel-Held?'), 'Feldrake', targetCands(s, a.pid, { hero: true }), '24174:do', a),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 2, dt: 'Shadow' }); } } };
// Frenzied Felhound: Eintritt → darf 1 Schatten an Ziel-Ally
FX[24176] = { enter: (s, c, pid) => trig(s, { id: 24176, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Frenzied Felhound: 1 Schattenschaden an Ziel-Ally?'), 'Frenzied Felhound', targetCands(s, a.pid, { ally: true }), '24176:do', a),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) dealDamage(s, { src: c.uid, tgt: v, amt: 1, dt: 'Shadow' }); } } };
// Frenzyfin: zu deinem Zugbeginn darfst du einen Murloc-Ally aus dem Deck ins Spiel bringen
FX[24177] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24177, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); s._hidden = true; const ids = [...new Set(p.deck.filter(id => isAllyCard(CARDS[id]) && hasType(CARDS[id], 'Murloc')))]; if (!ids.length) return;
            const opts = ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })); opts.push({ label: tr('Keinen'), v: 0, ai: -1 });
            ask(s, { pid: a.pid, prompt: tr('Frenzyfin: Murloc aus dem Deck ins Spiel?'), src: 'Frenzyfin', opts, k: '24177:do', a }); },
        do: (s, a, v) => { const p = me(s, a.pid); if (v) { const i = p.deck.lastIndexOf(v); if (i >= 0) { p.deck.splice(i, 1); putIntoPlay(s, makeCardInst(v, false, a.pid), a.pid); } } shuffleInPlace(p); } } };
// Furbolg Avenger / Chieftain / Firecaller: Friedhofs-Schwellen
const gyN25 = (s, pid) => me(s, pid).graveyard.length;
FX[24178] = { aura: { hp: (s, src, sp, c) => c.uid === src.uid && gyN25(s, sp) >= 6 ? 4 : 0, kw: (s, src, sp, c, k) => k === 'protector' && c.uid === src.uid && gyN25(s, sp) >= 6 } };
FX[24179] = { aura: { prevent: (s, src, sp, t, from, o, amt) => t.uid === src.uid && gyN25(s, sp) >= 8 && from && isAllyLike(from) && isAttackerNow(s, from) ? amt : 0 } };
FX[24180] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && gyN25(s, sp) >= 4 ? 2 : 0, kw: (s, src, sp, c, k) => k === 'smash' && c.uid === src.uid && gyN25(s, sp) >= 4 } };
// Goldrinn: Ferocity, Stealth; einmal je Zug Howl/Growl >>> wurden einem gegnerischen Helden 10+ Schaden zugefügt → fünf 1/1-Wolf-Monster
FX[24181] = { powers: [{ key: 'goldrinn', label: tr('Howl: fünf 1/1-Wölfe'), once: 'turn', canUse: (s, pid) => foePids(s, pid).some(i => dmgTurn24(s, heroOf(s, i).uid) >= 10) || tr('Kein gegnerischer Held hat 10 Schaden erlitten'),
    resolve: (s, it) => { if (foePids(s, it.pl).some(i => dmgTurn24(s, heroOf(s, i).uid) >= 10)) tok25(s, it.pl, 'wolf', 5); } }] };
// Hulking Helboar: Eintritt → eigener Ziel-Ally hat Smash
FX[24182] = { enter: (s, c, pid) => trig(s, { id: 24182, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Hulking Helboar: eigener Ally erhält Smash'), 'Hulking Helboar', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '24182:do', a, () => 1),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'smash', turn: s.turn }); } } };
// Jadefire Netherseer: Eintritt → 1 Schatten an gegnerischen Ziel-Helden, außer sein Controller deckt seine Hand auf
FX[24183] = { enter: (s, c, pid) => trig(s, { id: 24183, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Jadefire Netherseer: gegnerischer Ziel-Held'), 'Jadefire Netherseer', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '24183:tgt', a, () => 1),
        tgt: (s, a, v) => { if (!v) return; const o = ctrlOf(s, findCharacter(s, v)); yesNo(s, o, tr('Jadefire Netherseer: Hand aufdecken, um 1 Schattenschaden zu vermeiden?'), 'Jadefire Netherseer', '24183:do', { ...a, t: v, o }, false); },
        do: (s, a, v) => { const p = me(s, a.o); if (v && p) { L(s, tr`👁 ${p.hero.name}: ${p.hand.map(c => c.name).join(', ') || '—'}`, '', a.o); fxReveal(s, a.o, p.hand.map(c => c.id), 'Jadefire Netherseer'); return; }
            const c = findCharacter(s, a.uid); if (c) dealDamage(s, { src: c.uid, tgt: a.t, amt: 1, dt: 'Shadow' }); } } };
// Jadefire Soulstealer: Eintritt → ein Gegner wählt: du ziehst zwei, oder 5 Schatten an seinen Helden und 5 Heilung an deinem
FX[24184] = { enter: (s, c, pid) => trig(s, { id: 24184, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => pickOpp22(s, a.pid, 'Jadefire Soulstealer', '24184:opp', a),
    opp: (s, a, v) => { if (!v) return; const h = heroOf(s, v), left = hpOf(s, h) - (h.damage || 0);
        ask(s, { pid: v, prompt: tr('Jadefire Soulstealer: Gegner zieht zwei Karten, oder 5 Schattenschaden an deinen Helden?'), src: 'Jadefire Soulstealer',
            opts: [{ label: tr('Gegner zieht zwei Karten'), v: 'draw', ai: 1 }, { label: tr('5 Schattenschaden an meinen Helden'), v: 'dmg', ai: left > 12 ? 2 : -5 }], k: '24184:do', a: { ...a, opp: v } }); },
    do: (s, a, v) => { if (v !== 'dmg') { drawCards(s, me(s, a.pid), 2); return; } const c = findCharacter(s, a.uid); if (!c) return; dealDamage(s, { src: c.uid, tgt: heroOf(s, a.opp).uid, amt: 5, dt: 'Shadow' }); heal(s, c.uid, heroOf(s, a.pid).uid, 5); } } };
// Keening Shivarra: zusätzlich eine Karte abwerfen; Eintritt → darfst Monster-Ally (Kosten ≤ 2) aus deinem Friedhof ins Spiel
FX[24185] = { canPlay: (s, pid, card) => me(s, pid).hand.some(c => c.uid !== (card || {}).uid) || tr('Du brauchst eine weitere Handkarte'),
    addCost: (s, it) => { const l = me(s, it.pl).hand.filter(c => c.uid !== it.card.uid); if (!l.length) return abortPrep(s, tr('Keine Karte zum Abwerfen'));
        ask(s, { pid: it.pl, prompt: tr('Keening Shivarra: Karte abwerfen'), src: 'Keening Shivarra', opts: l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -(c.cost || 0) })), k: '24185:disc', a: {} }); },
    enter: (s, c, pid) => trig(s, { id: 24185, k: 'go', a: { pid } }),
    k: { disc: (s, a, v) => { const it = s.chainPrep; if (!it) return; EK.discardDo(s, {}, v); finishPrep(s); },
        go: (s, a) => { const g = gyLocked(s, a.pid) ? [] : gyCands(s, a.pid, x => isAllyCard(x) && isMonster22(CARDS[x.id] || x) && (x.cost || 0) <= 2); if (g.length) mayPick(s, a.pid, tr('Keening Shivarra: Monster-Ally aus dem Friedhof ins Spiel?'), 'Keening Shivarra', g, '24185:do', a); },
        do: (s, a, v) => { if (v && gyCard(s, v)) fromGyToPlay(s, v, a.pid); } } };
// Keeper Yarashal: Eintritt → heilt 5 Schaden, beliebig verteilt auf Monster-Helden und -Allies
FX[24186] = { enter: (s, c, pid) => trig(s, { id: 24186, k: 'go', a: { pid, uid: c.uid, n: 5 } }),
    k: { go: (s, a) => { if (a.n <= 0) return; const l = allPl(s).flatMap(p => partyOf(p)).filter(x => isMonster22(x) && (x.damage || 0) > 0 && !untargetableBy(s, x, a.pid)); if (!l.length) return;
            const opts = l.map(x => ({ label: targetLabel(s, x.uid, a.pid), v: x.uid, ai: isFoePid(s, a.pid, ctrlOf(s, x)) ? -3 : 2 })); opts.push({ label: tr('Fertig'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr`Keeper Yarashal: 1 Schaden heilen (noch ${a.n})`, src: 'Keeper Yarashal', opts, k: '24186:do', a }); },
        do: (s, a, v) => { if (!v) return; const c = findCharacter(s, a.uid); heal(s, c ? c.uid : null, v, 1); q(s, { op: 'call', k: '24186:go', a: { ...a, n: a.n - 1 } }); } } };
// Leafbeard: Eintritt mit Monster-Held → darfst Ziel-Ally erschöpfen, nicht bereit im nächsten Bereitmachen
FX[24187] = { enter: (s, c, pid) => { if (isMonster22(heroOf(s, pid))) trig(s, { id: 24187, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { if (isMonster22(heroOf(s, a.pid))) mayPick(s, a.pid, tr('Leafbeard: Ziel-Ally erschöpfen?'), 'Leafbeard, Ancient of Lore', targetCands(s, a.pid, { ally: true }), '24187:do', a); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) { exhaust(s, t); addTM(t, { k: 'noReady' }); } } } };
// Legion Fel Reaver: zusätzlich einen eigenen Demon-Ally zerstören
const ownDemons25 = (s, pid, ex) => ownAllies20(s, pid, c => hasType(c, 'Demon') && c.uid !== ex);
FX[24188] = { canPlay: (s, pid) => ownDemons25(s, pid).length > 0 || tr('Du brauchst einen eigenen Demon-Ally'),
    addCost: (s, it) => { const l = ownDemons25(s, it.pl); if (!l.length) return abortPrep(s, tr('Kein Demon-Ally'));
        ask(s, { pid: it.pl, prompt: tr('Legion Fel Reaver: eigenen Demon zerstören'), src: 'Legion Fel Reaver', opts: l.map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: '24188:kill', a: {} }); },
    k: { kill: (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v); if (!it || !c) return abortPrep(s, tr('Kein Demon-Ally')); destroy(s, c, { cause: 'cost' }); finishPrep(s); } } };
// Mo'arg Doomsmith: Eintritt → darf 4 Nahkampf an anderen eigenen Ally; dann Held Assault 4
FX[24189] = { enter: (s, c, pid) => trig(s, { id: 24189, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const l = ownAllies20(s, a.pid, x => x.uid !== a.uid); if (!l.length) return; const opts = l.map(x => ({ label: x.name, v: x.uid, ai: hpOf(s, x) - (x.damage || 0) > 4 ? 2 : -1 })); opts.push({ label: tr('Nein'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr("Mo'arg Doomsmith: 4 Nahkampfschaden an anderen eigenen Ally?"), src: "Mo'arg Doomsmith", opts, k: '24189:do', a }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!v || !c) return; dealDamage(s, { src: c.uid, tgt: v, amt: 4, dt: 'Melee', after: { k: '24189:as', a } }); },
        as: (s, a) => { if (a.dealt > 0) addTM(heroOf(s, a.pid), { k: 'assault', v: 4, turn: s.turn }); } } };
// Monstrous Terrorguard: Eintritt → darfst anderen eigenen Demon zerstören; dann Ziel-Ally zerstören
FX[24190] = { enter: (s, c, pid) => trig(s, { id: 24190, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const l = ownDemons25(s, a.pid, a.uid); if (!l.length) return; const opts = l.map(x => ({ label: x.name, v: x.uid, ai: 1 - cardValue(s, x) / 5 })); opts.push({ label: tr('Nein'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Monstrous Terrorguard: anderen eigenen Demon zerstören?'), src: 'Monstrous Terrorguard', opts, k: '24190:kill', a }); },
        kill: (s, a, v) => { const x = v && findCharacter(s, v); if (!x || !destroy(s, x)) return; mustPick(s, a.pid, tr('Monstrous Terrorguard: Ziel-Ally zerstören'), 'Monstrous Terrorguard', targetCands(s, a.pid, { ally: true }), '24190:do', a, u => isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? cardValue(s, findCharacter(s, u)) : -9); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
// Mossbark: nur mit zwei oder mehr eigenen Monster-Helden/-Allies spielbar
FX[24191] = { canPlay: (s, pid) => monAlly25(s, pid).length >= 2 || tr('Du brauchst zwei Monster') };
// Neltharion the Earth-Warder: Smash; beim Eintreten darfst du fünf eigene Nicht-Helden-Karten zerstören, sonst kommt er in den Friedhof
const nelCands25 = (s, pid, ex) => { const p = me(s, pid); return [...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])].filter(c => ctrlOf(s, c) === pid && c.uid !== ex); };
FX[24192] = { asEnters: (s, it) => { const l = nelCands25(s, it.pl, (it.card || {}).uid); if (l.length < 5) { q(s, { op: 'call', k: '24192:fail', a: { it } }); return; }
        yesNo(s, it.pl, tr('Neltharion: fünf eigene Nicht-Helden-Karten zerstören, damit er ins Spiel kommt?'), 'Neltharion the Earth-Warder', '24192:yes', { it, l: [] }, true); },
    k: { yes: (s, a, v) => { if (!v) { q(s, { op: 'call', k: '24192:fail', a }); return; } q(s, { op: 'call', k: '24192:pick', a }); },
        pick: (s, a) => { if (a.l.length >= 5) { q(s, { op: 'call', k: '24192:go', a }); return; } const l = nelCands25(s, a.it.pl, (a.it.card || {}).uid).filter(c => !a.l.includes(c.uid));
            if (l.length < 5 - a.l.length) { q(s, { op: 'call', k: '24192:fail', a }); return; }
            ask(s, { pid: a.it.pl, prompt: tr`Neltharion: Karte zum Zerstören wählen (${a.l.length + 1}/5)`, src: 'Neltharion the Earth-Warder', opts: l.map(c => ({ label: c.name, v: c.uid, ai: -(c.cost || 0) - (c.isToken ? -3 : 0) })), k: '24192:add', a, auto: false }); },
        add: (s, a, v) => q(s, { op: 'call', k: '24192:pick', a: { ...a, l: [...a.l, v] } }),
        go: (s, a) => { let n = 0; for (const u of a.l) { const c = findCharacter(s, u); if (c && destroy(s, c)) n++; } if (n >= 5) q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: {} } }); else q(s, { op: 'call', k: '24192:fail', a }); },
        fail: (s, a) => { const c = a.it.card; if (!c) return; L(s, tr`Neltharion kommt nicht ins Spiel.`, '', a.it.pl); resetInst(c); me(s, c.owner || a.it.pl).graveyard.push(c); } } };
// Peroth'arn: zu deinem Zugbeginn wählt ein Gegner: oberste zehn Karten seines Decks entfernen, oder 10 Schatten an einen eigenen Helden/Ally seiner Wahl
FX[24193] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24193, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => pickOpp22(s, a.pid, "Peroth'arn", '24193:opp', a),
        opp: (s, a, v) => { const o = v && me(s, v); if (!o) return; const l = ownChars20(s, v);
            const opts = [{ label: tr('Oberste zehn Karten meines Decks entfernen'), v: 'mill', ai: o.deck.length > 20 ? 3 : -5 }, ...l.map(c => ({ label: tr`10 Schattenschaden an ${c.name}`, v: c.uid, ai: c.type === 'Hero' ? (hpOf(s, c) - (c.damage || 0) > 12 ? 1 : -20) : 2 - cardValue(s, c) / 3 }))];
            ask(s, { pid: v, prompt: tr("Peroth'arn: Wähle eins"), src: "Peroth'arn", opts, k: '24193:do', a: { ...a, opp: v } }); },
        do: (s, a, v) => { const o = me(s, a.opp); if (!o) return; if (v === 'mill') { let k = 0; for (; k < 10 && deckN(s, o); k++) (o.removed = o.removed || []).push(makeCardInst(o.deck.pop(), false, a.opp)); L(s, tr`Peroth'arn: ${k} Karte(n) von ${o.hero.name} entfernt.`, '', a.opp); return; }
            const c = findCharacter(s, a.uid); if (c && findCharacter(s, v)) dealDamage(s, { src: c.uid, tgt: v, amt: 10, dt: 'Shadow' }); } } };
// Rampaging Furbolg: Eintritt → oberste zwei Karten des Decks eines Ziel-Spielers in seinen Friedhof
FX[24194] = { enter: (s, c, pid) => trig(s, { id: 24194, k: 'go', a: { pid } }),
    k: { go: (s, a) => ask(s, { pid: a.pid, prompt: tr('Rampaging Furbolg: Ziel-Spieler'), src: 'Rampaging Furbolg', opts: allPl(s).filter(p => !p.out).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, plV: 1, ai: p.id === a.pid ? 0 : 1 })), k: '24194:do', a }),
        do: (s, a, v) => { if (v) millN(s, v, 2); } } };
// Scheming Dreadlord: Elusive; Assault 3, solange ein gegnerischer Held 15+ Schaden hat
FX[24195] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && foePids(s, sp).some(i => (heroOf(s, i).damage || 0) >= 15) ? 3 : 0 } };
// Sinister Watcher: Eintritt → oberste drei Karten ansehen, in beliebiger Reihenfolge zurück
FX[24196] = { enter: (s, c, pid) => trig(s, { id: 24196, k: 'go', a: { pid } }), k: { go: (s, a) => q(s, { op: 'call', k: 'E:orderTop25', a: { pid: a.pid, n: 3, src: 'Sinister Watcher' } }) } };
EK.orderTop25 = (s, a) => { const p = me(s, a.pid); const n = Math.min(a.n, p.deck.length); if (n <= 1) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); s._hidden = true;
    q(s, { op: 'call', k: 'E:orderTop25Pick', a: { pid: a.pid, ids, out: [], src: a.src } }); };
EK.orderTop25Pick = (s, a) => { const p = me(s, a.pid); if (a.ids.length <= 1) { const all = [...a.out, ...a.ids]; for (let i = all.length - 1; i >= 0; i--) p.deck.push(all[i]); return; }
    ask(s, { pid: a.pid, prompt: tr`${a.src}: Welche Karte als nächste (von oben)?`, src: a.src, opts: a.ids.map((id, i) => ({ label: CARDS[id].name, v: i + 1, card: id, ai: CARDS[id].cost || 0 })), k: 'E:orderTop25Do', a }); };
EK.orderTop25Do = (s, a, v) => { const i = (+v || 1) - 1, ids = [...a.ids], x = ids.splice(i, 1)[0]; q(s, { op: 'call', k: 'E:orderTop25Pick', a: { ...a, ids, out: [...a.out, x] } }); };
// Strongroot: darf eigene Monster-Helden und -Allies schützen; greift ein gegnerischer Ally an, wird er bereit
FX[24197] = { canProtect: (s, c, def) => isMonster22(def) && ctrlOf(s, def) === ctrlOf(s, c),
    on: { attacks: (s, c, d, pid) => { const a = findCharacter(s, d.att); if (a && isAllyLike(a) && isFoePid(s, pid, ctrlOf(s, a))) trig(s, { id: 24197, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Tortolla: Protector; andere eigene Monster haben Spellshield
FX[24198] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && c.uid !== src.uid && isMonster22(c) && ctrlOf(s, c) === sp } };
// Trogg Earthrager: Eintritt → Ziel-Monster hat Assault 1 je eigenem Monster (inkl. ihm)
FX[24199] = { enter: (s, c, pid) => trig(s, { id: 24199, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Trogg Earthrager: Ziel-Monster erhält Assault'), 'Trogg Earthrager', targetCands(s, a.pid, { char: true, filter: c => isMonster22(c) }), '24199:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -2),
        do: (s, a, v) => { const t = v && findCharacter(s, v), n = monAlly25(s, a.pid).length; if (t && n) addTM(t, { k: 'assault', v: n, turn: s.turn }); } } };
// Unstoppable Abyssal: Eintritt → gegnerischer Ziel-Ally kann nicht schützen
FX[24200] = { enter: (s, c, pid) => trig(s, { id: 24200, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Unstoppable Abyssal: gegnerischer Ally kann nicht schützen'), 'Unstoppable Abyssal', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '24200:do', a, () => 1),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'cantProtect', turn: s.turn }); } } };
// Ursoc the Mighty / Ursol the Wise
const urs25 = (s, pid) => ownAllies20(s, pid, c => c.name === 'Ursoc the Mighty').length > 0 && ownAllies20(s, pid, c => c.name === 'Ursol the Wise').length > 0;
FX[24201] = { canProtect: (s, c, def) => def.name === 'Ursol the Wise' && ctrlOf(s, def) === ctrlOf(s, c) };
DMG_FINAL.push((s, o, t, src, amt) => { if (!src || !o.combat || !(amt > 0) || (src.name !== 'Ursoc the Mighty' && src.name !== 'Ursol the Wise') || !s.battle || s.battle.att !== src.uid) return amt; const pid = ctrlOf(s, src);
    return pid && urs25(s, pid) ? amt * 2 : amt; });
FX[24202] = { canProtect: (s, c, def) => def.name === 'Ursoc the Mighty' && ctrlOf(s, def) === ctrlOf(s, c),
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && urs25(s, pid)) trig(s, { id: 24202, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !urs25(s, a.pid)) return; ownAllies20(s, a.pid, x => x.name === 'Ursoc the Mighty' || x.name === 'Ursol the Wise').forEach(x => heal(s, c.uid, x.uid, 'all')); } } };
// Volatile Terrorfiend: wird in deinem Zug zum ersten Mal ein eigener Ally zerstört → +3 ATK und Smash in diesem Zug
FX[24204] = { on: { died: (s, c, d, pid) => { if (s.activePlayer !== pid || !d.snap || d.snap.wasCtrl !== pid || !isAllyCard(CARDS[d.snap.id] || {})) return; if (s.vt25 === s.turn) return; s.vt25 = s.turn; trig(s, { id: 24204, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) { addTM(c, { k: 'atk', v: 3, turn: s.turn }); addTM(c, { k: 'smash', turn: s.turn }); } } } };
// Dungard Ironcutter: Protector; (1) >>> +2 ATK; (1) >>> nächste 2 Schaden verhindern; am Ende deines Zuges bereit
FX[24206] = { powers: [{ key: 'dung1', label: tr('+2 ATK'), cost: 1, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addTM(c, { k: 'atk', v: 2, turn: s.turn }); } },
        { key: 'dung2', label: tr('Nächste 2 Schaden verhindern'), cost: 1, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addTM(c, { k: 'shield', v: 2, turn: s.turn }); } }],
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24206, k: 'go', a: { uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Earthen Crusher: (1) >>> +1 ATK
FX[24207] = { powers: [{ key: 'crush', label: tr('+1 ATK'), cost: 1, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addTM(c, { k: 'atk', v: 1, turn: s.turn }); } }] };
for (let id = 24161; id <= 24207; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
delete CARD_ISSUES[24167];

// ---------------------------------------------------------------- Malorne (Master Hero), Ausrüstung, Quests, Location
// Malorne: [Basic] (1) >>> Treant; [Basic] (2), zwei eigene Allies erschöpfen >>> oberste Karte als zusätzliche erschöpfte Ressource
FX[24001] = { powers: [{ key: 'mal1', label: tr('1/1-Treant ins Spiel bringen'), cost: 1, basic: true, resolve: (s, it) => tok25(s, it.pl, 'treant') },
    { key: 'mal2', label: tr('Oberste Karte als zusätzliche Ressource'), cost: 2, basic: true,
        canUse: (s, pid) => ownAllies20(s, pid, x => !x.exhausted && !cantExhaust(s, x)).length >= 2 || tr('Du brauchst zwei bereite Allies'),
        payExtra: (s, it) => q(s, { op: 'call', k: '24001:pick', a: { n: 2 } }), resolve: (s, it) => extraRes16(s, it.pl, { exhausted: true, src: 'Malorne the White Stag' }) },
    { key: 'mal3', label: tr('Friedhof ins Deck mischen, beliebig viele Karten ohne Kosten spielen'), cost: 20, basic: true,
        resolve: (s, it) => { const p = me(s, it.pl); if (p.graveyard.length && !gyLocked(s, p.id)) { p.deck.push(...p.graveyard.filter(c => !c.isToken).map(c => deckId(c))); p.graveyard = []; }
            p.deck = shuffleDeck(p.deck); L(s, tr`${p.hero.name} mischt den Friedhof ins Deck.`, '', it.pl); q(s, { op: 'call', k: '24001:deck', a: { pid: it.pl } }); } }],
    k: { pick: (s, a) => { const it = s.chainPrep; if (!it) return; if (a.n <= 0) { finishPrep(s); return; } const l = ownAllies20(s, it.pl, x => !x.exhausted && !cantExhaust(s, x));
            if (!l.length) return abortPrep(s, tr('Kein bereiter Ally')); ask(s, { pid: it.pl, prompt: tr`Malorne: eigenen Ally erschöpfen (noch ${a.n})`, src: 'Malorne the White Stag', opts: l.map(x => ({ label: x.name, v: x.uid, ai: x.isToken ? 2 : 1 })), k: '24001:ex', a }); },
        ex: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Kein Ally')); exhaust(s, c); q(s, { op: 'call', k: '24001:pick', a: { n: a.n - 1 } }); },
        // Je eine Karte aus dem Deck wählen und sofort ohne Kosten spielen (nächste Wahl erst, wenn sie auf der Kette liegt); danach mischen (Suche)
        deck: (s, a) => { const p = me(s, a.pid), own = p.deckOwner || a.pid; const ids = [...new Set(p.deck)].filter(id => CARDS[id] && !canPlayImmediately(s, a.pid, makeCardInst(id, false, own), { free: true }));
            if (!ids.length) { p.deck = shuffleDeck(p.deck); return; }
            ask(s, { pid: a.pid, prompt: tr('Malorne: Welche Karte aus dem Deck ohne Kosten spielen?'), src: 'Malorne the White Stag',
                opts: [...ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: 1 + (CARDS[id].cost || 0) })), { label: tr('Fertig'), v: '__done', ai: 0 }], k: '24001:deckPick', a }); },
        deckPick: (s, a, v) => { const p = me(s, a.pid); if (!v || v === '__done') { p.deck = shuffleDeck(p.deck); return; } const i = p.deck.lastIndexOf(v); if (i < 0) return; p.deck.splice(i, 1);
            playImmediately(s, a.pid, makeCardInst(v, false, p.deckOwner || a.pid), { free: true, fromDeck: a.pid }); q(s, { op: 'call', k: '24001:deck', a }); } } };
// Tabards: [Basic] (3), [Activate] >>> …; (1) weniger je eigenem Ally der Rasse
const tabard25 = (key, race, label, extra) => ({ powers: [actPow(key, label, { cost: 3, basic: extra.basic !== false, ...extra })],
    aura: { powerCost: (s, src, sp, pid, pw, s2) => s2 && s2.uid === src.uid && pw.key === key && pid === sp ? -ownAllies20(s, sp, c => hasType(c, race)).length : 0 } });
FX[24213] = tabard25('tabNE', 'Night Elf', tr('Ziel-Ally +2 ATK'), { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } });
FX[24216] = tabard25('tabOrc', 'Orc', tr('4 Nahkampfschaden an gegnerischen Helden'), { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: (s, it) => { const u = T(it)[0]; if (u) heroDmg(s, it.pl, u, 4, 'Melee'); } });
FX[24218] = tabard25('tabHum', 'Human', tr('1/1-Human-Warrior mit Protector'), { resolve: (s, it) => tok25(s, it.pl, 'human') });
FX[24219] = tabard25('tabDem', 'Demon', tr('Oberste Karte ansehen, evtl. unter das Deck'), { basic: false, resolve: (s, it) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; s._hidden = true;
    yesNo(s, it.pl, tr`Tabard of the Legion: ${CARDS[id].name} unter das Deck legen?`, 'Tabard of the Legion', '24219:do', { pid: it.pl, id }, (CARDS[id].cost || 0) > getReadyRes(p) + 1); } });
FX[24219].k = { do: (s, a, v) => { const p = me(s, a.pid); if (!v || p.deck[p.deck.length - 1] !== a.id) return; p.deck.pop(); putBottom(s, a.pid, [a.id]); } };
FX[24220] = tabard25('tabTau', 'Tauren', tr('Held heilt 3 an sich'), { resolve: (s, it) => heroHeal(s, it.pl, heroOf(s, it.pl).uid, 3) });
// Demon Hunter's Aspect: Held +1 ATK beim Angriff auf Helden, +2 beim Angriff auf Demon-Helden
FX[24214] = { aura: { atk: (s, src, sp, c, ctx) => { if (c.uid !== heroOf(s, sp).uid || !s.battle || s.battle.att !== c.uid) return 0; const d = findCharacter(s, s.battle.def); return d && d.type === 'Hero' ? (hasType(d, 'Demon') ? 2 : 1) : 0; } } };
// Grand Marshal's Tome of Power: (2), [Activate] >>> eigene Allies Assault 1 im Kampf mit Helden, Assault 2 mit [Horde]-Helden
FX[24215] = { powers: [actPow('tome', tr('Allies Assault gegen Helden'), { cost: 2, resolve: (s, it) => addPE(s, it.pl, { k: 'tome25' }) })] };
STAT_MODS.push((s, c, kind) => { if (kind !== 'atk' || !s.pe || !s.battle || !isAllyLike(c) || s.activePlayer !== ctrlOf(s, c)) return 0; const pid = ctrlOf(s, c); if (!pes(s, pid, 'tome25').length) return 0;
    const o = s.battle.att === c.uid ? findCharacter(s, s.battle.def) : isDefUid(s, c.uid) ? findCharacter(s, s.battle.att) : null; return o && o.type === 'Hero' ? (facIs(o, 'Horde') ? 2 : 1) * pes(s, pid, 'tome25').length : 0; });
// Signet of the Timewalker: zu deinem Zugbeginn time counter; bei 4+ zerstören, dann zwei Karten ziehen
FX[24217] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24217, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; addCounter(s, c, 'time', 1); if (c.counters.time >= 4 && destroy(s, c)) drawCards(s, me(s, a.pid), 2); } } };
// Arathar: Long-Range; beim Eintritt +2 ATK in diesem Zug
FX[24221] = { enter: (s, c, pid) => trig(s, { id: 24221, k: 'go', a: { uid: c.uid } }), k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'atk', v: 2, turn: s.turn }); } } };
// Axe of Cenarius: beim Zuschlagen können Held und Waffe im nächsten Bereitmachen nicht bereit werden
FX[24222] = { on: { strike: (s, c, d, pid) => { if (d.pid === pid && d.weapon === c.uid) trig(s, { id: 24222, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); addTM(heroOf(s, a.pid), { k: 'noReady' }); if (c) addTM(c, { k: 'noReady' }); } } };
// Crescent Wand: mit 100+ Karten im Deck: [Basic] (3), [Activate] >>> 10/10-Echo of Tyrande
FX[24224] = { powers: [actPow('wand', tr('10/10-Echo of Tyrande'), { cost: 3, basic: true, canUse: (s, pid) => me(s, pid).deck.length >= 100 || tr('Du brauchst 100 Karten im Deck'), resolve: (s, it) => tok25(s, it.pl, 'echo') })] };
// Gavel of Peroth'arn: spielst du einen Ally mit Kosten = Anzahl deiner Ressourcen, zahlst du in diesem Zug (3) weniger fürs Zuschlagen
FX[24225] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && isAllyCard(CARDS[d.card.id] || d.card) && (d.card.cost || 0) === resCount22(s, pid)) trig(s, { id: 24225, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'gavel25', turn: s.turn }); } },
    aura: { strike: (s, src, sp, pid, w) => pid === sp && w && w.uid === src.uid ? -3 * tms(s, src, 'gavel25').length : 0 } };
// High Warlord's Cleaver: +3 ATK, solange dein Held einen [Alliance]-Helden angreift
FX[24226] = { aura: { watk: (s, src, sp, w) => { if (w.uid !== src.uid || !s.battle || s.battle.att !== heroOf(s, sp).uid) return 0; const d = findCharacter(s, s.battle.def); return d && d.type === 'Hero' && facIs(d, 'Alliance') ? 3 : 0; } } };
// Pit Lord's Destroyer: Kampfschaden mit dieser Waffe und eigenes Monster → darfst +1-ATK-Zähler hinzufügen
FX[24227] = { on: { dmg: (s, c, d, pid) => { if (d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid) && ownMonsters22(s, pid).length) trig(s, { id: 24227, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid) && ownMonsters22(s, a.pid).length) yesNo(s, a.pid, tr("Pit Lord's Destroyer: +1-ATK-Zähler hinzufügen?"), "Pit Lord's Destroyer", '24227:do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'atk1', 1); } } };
// Scepter of Azshara: zu deinem Zugbeginn darfst du eine [Horde]/[Alliance]-Rasse wählen und es zerstören; dann alle Allies zerstören, die nicht diese Rasse haben
FX[24228] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24228, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (!findCharacter(s, a.uid)) return; const val = r => allPl(s).reduce((n, p) => n + alliesOf(p).filter(c => !hasType(c, r)).reduce((m, c) => m + (isFoePid(s, a.pid, ctrlOf(s, c)) ? 1 : -1) * (1 + (c.cost || 0)), 0), 0);
            const opts = RACES25.map(r => ({ label: r, v: r, ai: val(r) - 4 })); opts.push({ label: tr('Nein'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Scepter of Azshara: Rasse wählen und zerstören?'), src: 'Scepter of Azshara', opts, k: '24228:do', a }); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (!c || !destroy(s, c)) return; L(s, tr`Scepter of Azshara: ${v}`, '', a.pid); for (const p of allPl(s)) for (const x of [...alliesOf(p)]) if (!hasType(x, v)) destroy(s, x); } } };
const RACES25 = ['Blood Elf', 'Goblin', 'Orc', 'Tauren', 'Troll', 'Undead', 'Draenei', 'Dwarf', 'Gnome', 'Human', 'Night Elf', 'Worgen'];
// Stalk of Corruption: [Basic] (6), [Activate] >>> 2 Schatten beliebig verteilt
FX[24229] = { powers: [actPow('stalk', tr('2 Schattenschaden verteilen'), { cost: 6, basic: true, resolve: (s, it) => q(s, { op: 'call', k: '24229:go', a: { pid: it.pl, n: 2 } }) })],
    k: { go: (s, a) => { if (a.n <= 0) return; const l = targetCands(s, a.pid, { char: true }); if (!l.length) return;
            ask(s, { pid: a.pid, prompt: tr`Stalk of Corruption: 1 Schattenschaden an Ziel (noch ${a.n})`, src: 'Stalk of Corruption', opts: l.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? 2 : -3 })), k: '24229:do', a }); },
        do: (s, a, v) => { if (!v) return; heroDmg(s, a.pid, v, 1, 'Shadow'); q(s, { op: 'call', k: '24229:go', a: { ...a, n: a.n - 1 } }); } } };
// Trickster's Edge: Dual Wield; kommt mit +1-ATK-Zähler; Kampfschaden an gegnerischem Helden mit dieser Waffe → Zähler verdoppeln
FX[24230] = { enterCounters: { atk1: 1 }, aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid },
    on: { dmg: (s, c, d, pid) => { if (d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid) && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 24230, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) { const n = (c.counters || {}).atk1 || 0; if (n) addCounter(s, c, 'atk1', n); } } } };
// Wand of the Demonsoul: Kampfschaden mit dieser Waffe → Held heilt 1 an sich
FX[24231] = { on: { dmg: (s, c, d, pid) => { if (d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid)) trig(s, { id: 24231, k: 'go', a: { pid } }); } }, k: { go: (s, a) => heroHeal(s, a.pid, heroOf(s, a.pid).uid, 1) } };
// Quests
// Archival Purposes: Pay (4) >>> Karte ziehen
FX[24232] = { reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[24233] = { questCond: (s, pid) => canActMain(s, pid) ? null : tr('[Basic]: nur in deiner Aktionsphase bei leerer Kette'),
    reward: (s, pid) => { const p = me(s, pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1], c = CARDS[id]; L(s, tr`👁 The Caverns of Time: ${c.name}`, '', pid); fxReveal(s, pid, id, 'The Caverns of Time');
        if (deckRevealedTop(s, pid, 1, 'The Caverns of Time', { k: '24233:pe', a: { pid } })) return; FX[24233].k.pe(s, { pid, ids: [id] }); },
    k: { pe: (s, a) => { const id = a.ids[0], c = id && CARDS[id]; if (c && (c.type === 'Ability' || isAllyCard(c) || isEquip(c))) addPE(s, a.pid, { k: 'cavern25', id, n: me(s, a.pid).deck.length }); } } };   // nach Warp: Karte weg
// "you may play it this turn" – solange genau diese Karte oben liegt (gleiche Deckgröße: nicht gezogen, nichts darauf gelegt)
const deckTopMark = (s, pid, owner, id, k) => owner === pid && pes(s, pid, k).some(m => m.id === id && m.n === me(s, owner).deck.length);
DECKTOP_PLAY.push((s, pid, owner, id) => deckTopMark(s, pid, owner, id, 'cavern25') ? { free: false } : null);
FX[24234] = { questSelfLess: (s, pid) => Math.floor(me(s, pid).graveyard.length / 5), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[24235] = { questCond: (s, pid) => resCount22(s, pid) >= 8 ? null : tr('Du brauchst acht Ressourcen'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[24236] = { reward: (s, pid) => { const races = [...new Set(me(s, pid).graveyard.filter(c => isAllyCard(c)).map(c => c.race).filter(Boolean))];
        const opts = (races.length ? races : RACES25).map(r => ({ label: r, v: r, ai: me(s, pid).graveyard.filter(c => isAllyCard(c) && c.race === r).length })); ask(s, { pid, prompt: tr('In Unending Numbers: Rasse benennen'), src: 'In Unending Numbers', opts, k: '24236:do', a: { pid } }); },
    k: { do: (s, a, v) => { const p = me(s, a.pid); if (v && !gyLocked(s, a.pid)) { const l = p.graveyard.filter(c => isAllyCard(c) && hasType(c, v)); p.graveyard = p.graveyard.filter(c => !l.includes(c)); p.deck.push(...l.map(deckId)); shuffleInPlace(p);
            L(s, tr`In Unending Numbers: ${l.length} Allies ins Deck gemischt.`, '', a.pid); } drawCards(s, p, 1); } } };
FX[24237] = { reward: (s, pid) => { drawCards(s, me(s, pid), 1); q(s, { op: 'call', k: 'E:discard', a: { pid, n: 1, src: 'The Path to the Dragon Soul' } }); } };
FX[24238] = { questCond: (s, pid) => canActMain(s, pid) ? null : tr('[Basic]: nur in deiner Aktionsphase bei leerer Kette'), reward: (s, pid) => heroHeal(s, pid, heroOf(s, pid).uid, 3) };
FX[24239] = { questCond: (s, pid) => { const l = ownAllies20(s, pid); return RACES25.some(r => l.filter(c => hasType(c, r)).length >= 2) ? null : tr('Du brauchst zwei Allies mit gleicher [Horde]- oder [Alliance]-Rasse'); }, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// Zin-Azshari: hat ein gegnerischer Held 15+ Schaden: [Basic] [Activate] >>> 1 Arkan an Ziel
FX[24240] = { powers: [actPow('zin', tr('1 Arkanschaden an Ziel'), { basic: true, canUse: (s, pid) => foePids(s, pid).some(i => (heroOf(s, i).damage || 0) >= 15) || tr('Kein gegnerischer Held hat 15 Schaden'),
    slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const u = T(it)[0]; if (u) heroDmg(s, it.pl, u, 1, 'Arcane'); } })] };
for (let id = 24208; id <= 24240; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
// Schlüsselwörter, die setgen nicht erkannte (Komma-Liste ohne Erklärtext)
Object.assign(CARDS[24097], { elusive: true, spellshield: true, stealth: true });
Object.assign(CARDS[24169], { protector: true, spellshield: true });
for (const id of [24097, 24166, 24169]) { FX[id] = FX[id] || {}; delete CARD_ISSUES[id]; }
// Rüstungen (24208–24212)
FX[24208] = { entersExhausted: true };
// Helm of Thorns: (1), [Activate] >>> gegnerischen Ziel-Ally mit Kosten ≤ 2 erschöpfen
FX[24209] = { powers: [actPow('thorns', tr('Gegnerischen Ally (Kosten ≤ 2) erschöpfen'), { cost: 1, slots: (s, pid) => [{ label: tr('Gegnerischer Ally (Kosten ≤ 2)'), cands: targetCands(s, pid, { ally: true, side: 'enemy', filter: c => (c.cost || 0) <= 2 }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } })] };
// Historian's Sash: zu deinem Zugbeginn history counter; drei entfernen >>> Ziel-Quest in diesem Zug (1) billiger
FX[24210] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 24210, k: 'add', a: { uid: c.uid } }); } },
    powers: [{ key: 'sash', label: tr('Ziel-Quest (1) billiger'), canUse: (s, pid, c) => !c || ((c.counters || {}).history || 0) >= 3 || tr('Braucht drei history counter'),
        selfCost: (s, it, src) => removeCounter(s, src, 'history', 3),
        slots: (s, pid) => [{ label: tr('Ziel-Quest'), cands: allPl(s).flatMap(p => p.resources.filter(r => r.faceUp && r.card.type === 'Quest').map(r => r.card.uid)), harm: false }],
        resolve: (s, it) => { const u = T(it)[0]; if (u) addPE(s, it.pl, { k: 'questLess', v: 1, quest: u }); } }],
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'history', 1); } } };
// Legguards of the Legion: beim Eintritt "Demon" oder eine [Horde]/[Alliance]-Rasse benennen; Allies dieser Rasse (1) billiger (min. 1); Held Assault 1 je eigenem Ally dieser Rasse
FX[24211] = { asEnters: (s, it) => ask(s, { pid: it.pl, prompt: tr('Legguards of the Legion: Rasse benennen'), src: 'Legguards of the Legion',
        opts: ['Demon', ...RACES25].map(r => ({ label: r, v: r, ai: me(s, it.pl).deck.filter(id => isAllyCard(CARDS[id]) && hasType(CARDS[id], r)).length + ownAllies20(s, it.pl, c => hasType(c, r)).length })), k: '24211:nm', a: { it } }),
    k: { nm: (s, a, v) => { if (v) L(s, tr`Legguards of the Legion: ${v}`, '', a.it.pl); q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: { legg25: v } } }); } },
    aura: { cost: (s, src, sp, pid, card) => pid === sp && src.legg25 && isAllyCard(card) && hasType(card, src.legg25) ? { min1: 1 } : 0,
        assault: (s, src, sp, c) => src.legg25 && c.uid === heroOf(s, sp).uid ? ownAllies20(s, sp, x => hasType(x, src.legg25)).length : 0 } };
// Spaulders of Eternity: beim Eintritt Held +1 ATK je eigenem Ally in diesem Zug
FX[24212] = { enter: (s, c, pid) => trig(s, { id: 24212, k: 'go', a: { pid } }), k: { go: (s, a) => { const n = ownAllies20(s, a.pid).length; if (n) addTM(heroOf(s, a.pid), { k: 'atk', v: n, turn: s.turn }); } } };
for (let id = 24208; id <= 24212; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
CARDS[24105].elusive = true;   // Nyala Shadefury: OCR "<p >" verhinderte das Erkennen von Elusive
