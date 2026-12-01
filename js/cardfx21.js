// ============================================================================
// VERHALTEN – Twilight (Set twilight, Karten-IDs 20001–20220)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_twilight.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    20501: { id: 20501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Twisted Death Pact
    20502: { id: 20502, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Favor of Nature, Jessa the Lifebound
    20503: { id: 20503, name: "Fire Elemental", type: 'Ally', cost: 0, atk: 0, hp: 0, atkType: 'Fire', faction: 'Neutral', race: "Fire Elemental", allyTypes: ["Fire","Elemental"], text: "", isToken: true },   // Burning Winds – X/X: Werte setzt die Karte (von Hand)
    20504: { id: 20504, name: "Air Elemental", type: 'Ally', cost: 0, atk: 0, hp: 0, atkType: 'Nature', faction: 'Neutral', race: "Air Elemental", allyTypes: ["Air","Elemental"], text: "", isToken: true },   // Burning Winds – X/X: Werte setzt die Karte (von Hand)
    20505: { id: 20505, name: "Colossus", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Colossus", allyClass: 'Warrior', allyTypes: ["Colossus","Warrior"], text: "", isToken: true },   // Colossus Smash
    20506: { id: 20506, name: "Worgen", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Worgen", allyTypes: ["Worgen"], text: "Ferocity", ferocity: true, isToken: true },   // Lord Darius Crowley
    20507: { id: 20507, name: "Onyxia", type: 'Ally', cost: 0, atk: 8, hp: 8, atkType: 'Fire', faction: 'Neutral', race: "Black Dragonkin", allyTypes: ["Black","Dragonkin"], text: "", isToken: true },   // Nefarian
    20508: { id: 20508, name: "Twilight Dragonkin", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Twilight Dragonkin", allyTypes: ["Twilight","Dragonkin"], text: "Ferocity", ferocity: true, isToken: true },   // Sinestra
    20509: { id: 20509, name: "Fire Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Fire', faction: 'Neutral', race: "Fire Elemental", allyTypes: ["Fire","Elemental"], text: "", isToken: true },   // Ignacious
    20510: { id: 20510, name: "Water Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Frost', faction: 'Neutral', race: "Water Elemental", allyTypes: ["Water","Elemental"], text: "", isToken: true },   // Feludius
    20511: { id: 20511, name: "Air Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Air Elemental", allyTypes: ["Air","Elemental"], text: "", isToken: true },   // Arion
    20512: { id: 20512, name: "Earth Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Earth Elemental", allyTypes: ["Earth","Elemental"], text: "", isToken: true },   // Terrastra
    20513: { id: 20513, name: "Egg", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Egg", allyTypes: ["Egg"], text: "", isToken: true },   // Corrupted Egg Shell
    20514: { id: 20514, name: "Twilight Dragonkin", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Twilight Dragonkin", allyTypes: ["Twilight","Dragonkin"], text: "", isToken: true },   // Twilight Citadel
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[20026] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 5, 'Frost'); } } };   // Glacial Strike: Your hero deals 5 frost damage to target ally.
FX[20109] = {};   // Frizzle Stumbleshade: Untargetable
FX[20116] = {};   // Kelsa Wildfire: Ferocity (This ally can attack immediately.)
FX[20117] = {};   // Knight Karia: Protector (This ally may exhaust to become the defender when an opposi
FX[20122] = {};   // Roger Ulric
FX[20131] = {};   // Banok Sunrock: Protector (This ally may exhaust to become the defender when an opposi
FX[20135] = {};   // Falixia Frizzleblast: Elusive (This ally can't be attacked.)
FX[20140] = {};   // Gordash Firetooth
FX[20176] = {};   // Nightsaber Cub: Ferocity (This ally can attack immediately.)
FX[20200] = {};   // Obsidium Executioner

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    20001: 'Noch nicht umgesetzt (setgen).',   // Auralyn the Light of Dawn
    20002: 'Noch nicht umgesetzt (setgen).',   // Bladesinger Alyssa
    20003: 'Noch nicht umgesetzt (setgen).',   // Deragor the Earthsworn
    20004: 'Noch nicht umgesetzt (setgen).',   // Jasmia, Nature's Chosen
    20005: 'Noch nicht umgesetzt (setgen).',   // Kavar the Bloodthirsty
    20006: 'Noch nicht umgesetzt (setgen).',   // Nomak the Blazingclaw
    20007: 'Noch nicht umgesetzt (setgen).',   // Soul-Eater Morgania
    20008: 'Noch nicht umgesetzt (setgen).',   // Trilik the Light's Spark
    20009: 'Noch nicht umgesetzt (setgen).',   // Vad of the Four Winds
    20010: 'Noch nicht umgesetzt (setgen).',   // Zane the Sniper
    20011: 'Noch nicht umgesetzt (setgen).',   // Amah the Sun's Grace
    20012: 'Noch nicht umgesetzt (setgen).',   // Amaxi the Cruel
    20013: 'Noch nicht umgesetzt (setgen).',   // Dar'thael the Bloodsworn
    20014: 'Noch nicht umgesetzt (setgen).',   // Dragonslayer Drux
    20015: 'Noch nicht umgesetzt (setgen).',   // Earthseer Nakza
    20016: 'Noch nicht umgesetzt (setgen).',   // Flame Keeper Rizzli
    20017: 'Noch nicht umgesetzt (setgen).',   // Samael the Bloodpoint
    20018: 'Noch nicht umgesetzt (setgen).',   // Sumi'jin, Guardian of Cenarius
    20020: 'Noch nicht umgesetzt (setgen).',   // Zazel the Greedy
    20021: 'Noch nicht umgesetzt (setgen).',   // Deathwing the Destroyer
    20022: 'Noch nicht umgesetzt (setgen).',   // Black Death
    20023: 'Noch nicht umgesetzt (setgen).',   // Dark Simulacrum
    20024: 'Noch nicht umgesetzt (setgen).',   // Favor of Undeath
    20025: 'Noch nicht umgesetzt (setgen).',   // Frozen Core
    20027: 'Noch nicht umgesetzt (setgen).',   // Hungering Cold
    20028: 'Noch nicht umgesetzt (setgen).',   // Necrotic Strike
    20029: 'Noch nicht umgesetzt (setgen).',   // Twisted Death Pact
    20030: 'Noch nicht umgesetzt (setgen).',   // Favor of Nature
    20031: 'Noch nicht umgesetzt (setgen).',   // Fierce Cat Form
    20032: 'Noch nicht umgesetzt (setgen).',   // Living Roots
    20034: 'Noch nicht umgesetzt (setgen).',   // Tears of Aessina
    20035: 'Noch nicht umgesetzt (setgen).',   // Twisted Wrath
    20036: 'Noch nicht umgesetzt (setgen).',   // Wild Growth
    20037: 'Noch nicht umgesetzt (setgen).',   // Wild Mushroom
    20038: 'Noch nicht umgesetzt (setgen).',   // Camouflage
    20039: 'Noch nicht umgesetzt (setgen).',   // Cinder
    20040: 'Noch nicht umgesetzt (setgen).',   // Disengage
    20041: 'Noch nicht umgesetzt (setgen).',   // Explosive Hunt
    20042: 'Noch nicht umgesetzt (setgen).',   // Favor of the Hunt
    20044: 'Noch nicht umgesetzt (setgen).',   // Master Marksman
    20045: 'Noch nicht umgesetzt (setgen).',   // Nag the Twisted
    20046: 'Noch nicht umgesetzt (setgen).',   // Blazing Debris
    20047: 'Noch nicht umgesetzt (setgen).',   // Favor of the Arcane
    20049: 'Noch nicht umgesetzt (setgen).',   // Flame Orb
    20050: 'Noch nicht umgesetzt (setgen).',   // Glaciate
    20051: 'Noch nicht umgesetzt (setgen).',   // Pyromaniac
    20052: 'Noch nicht umgesetzt (setgen).',   // Ring of Frost
    20053: 'Noch nicht umgesetzt (setgen).',   // Twisted Arcana
    20054: 'Noch nicht umgesetzt (setgen).',   // Beacon of Light
    20056: 'Noch nicht umgesetzt (setgen).',   // Favor of the Light
    20057: 'Noch nicht umgesetzt (setgen).',   // Guardian of Ancient Kings
    20058: 'Noch nicht umgesetzt (setgen).',   // Hammer of Retribution
    20059: 'Noch nicht umgesetzt (setgen).',   // Hand of Protection
    20060: 'Noch nicht umgesetzt (setgen).',   // Twisted Light
    20061: 'Noch nicht umgesetzt (setgen).',   // Word of Glory
    20062: 'Noch nicht umgesetzt (setgen).',   // Favor of Spirit
    20064: 'Noch nicht umgesetzt (setgen).',   // Holy Blaze
    20065: 'Noch nicht umgesetzt (setgen).',   // Inner Will
    20066: 'Noch nicht umgesetzt (setgen).',   // Power Word: Absorb
    20067: 'Noch nicht umgesetzt (setgen).',   // Power Word: Barrier
    20068: 'Noch nicht umgesetzt (setgen).',   // Psychic Melt
    20069: 'Noch nicht umgesetzt (setgen).',   // Twisted Mind Spike
    20070: 'Noch nicht umgesetzt (setgen).',   // Break Steel
    20071: 'Noch nicht umgesetzt (setgen).',   // Favor of Mischief
    20073: 'Noch nicht umgesetzt (setgen).',   // Revealing Strike
    20074: 'Noch nicht umgesetzt (setgen).',   // Smoke Bomb
    20075: 'Noch nicht umgesetzt (setgen).',   // Swindle
    20076: 'Noch nicht umgesetzt (setgen).',   // Twisted Massacre
    20077: 'Noch nicht umgesetzt (setgen).',   // Vicious Strike
    20078: 'Noch nicht umgesetzt (setgen).',   // Burning Winds
    20079: 'Noch nicht umgesetzt (setgen).',   // Cleanse Spirit
    20080: 'Noch nicht umgesetzt (setgen).',   // Favor of the Elements
    20082: 'Noch nicht umgesetzt (setgen).',   // Inferno Totem
    20084: 'Noch nicht umgesetzt (setgen).',   // Riptide
    20085: 'Noch nicht umgesetzt (setgen).',   // Twisted Fire Nova
    20086: 'Noch nicht umgesetzt (setgen).',   // Chaos Bolt
    20087: 'Noch nicht umgesetzt (setgen).',   // Demonic Corruption
    20088: 'Noch nicht umgesetzt (setgen).',   // Favor of the Nether
    20089: 'Noch nicht umgesetzt (setgen).',   // Fel Immolation
    20091: 'Noch nicht umgesetzt (setgen).',   // Selora
    20092: 'Noch nicht umgesetzt (setgen).',   // Twisted Infernal
    20093: 'Noch nicht umgesetzt (setgen).',   // Void Rip
    20094: 'Noch nicht umgesetzt (setgen).',   // Colossus Smash
    20095: 'Noch nicht umgesetzt (setgen).',   // Demoralizing Strike
    20096: 'Noch nicht umgesetzt (setgen).',   // Executioner's Mark
    20097: 'Noch nicht umgesetzt (setgen).',   // Favor of Steel
    20098: 'Noch nicht umgesetzt (setgen).',   // Heroic Leap
    20099: 'Noch nicht umgesetzt (setgen).',   // Shockwave
    20101: 'Noch nicht umgesetzt (setgen).',   // Twisted Rampage
    20102: 'Noch nicht umgesetzt (setgen).',   // Frozen Frenzy
    20103: 'Noch nicht umgesetzt (setgen).',   // Council of Three Hammers
    20104: 'Noch nicht umgesetzt (setgen).',   // Fool's Gold
    20105: 'Noch nicht umgesetzt (setgen).',   // Abbie Whizzleblade
    20106: 'Noch nicht umgesetzt (setgen).',   // Alrak Stonecrack
    20107: 'Noch nicht umgesetzt (setgen).',   // Brel Blazebeard
    20108: 'Noch nicht umgesetzt (setgen).',   // Chandra Marlight
    20110: 'Noch nicht umgesetzt (setgen).',   // Gardos Gravefang
    20111: 'Noch nicht umgesetzt (setgen).',   // Haratha Hammerflame
    20112: 'Noch nicht umgesetzt (setgen).',   // Javeer
    20113: 'Noch nicht umgesetzt (setgen).',   // Jerrak Krandle
    20114: 'Noch nicht umgesetzt (setgen).',   // Jessa the Lifebound
    20115: 'Noch nicht umgesetzt (setgen).',   // Kalan Howland
    20118: 'Noch nicht umgesetzt (setgen).',   // Lord Darius Crowley
    20119: 'Noch nicht umgesetzt (setgen).',   // Lyrana of Eldre'Thalas
    20120: 'Noch nicht umgesetzt (setgen).',   // Maurice Steelson
    20121: 'Noch nicht umgesetzt (setgen).',   // Prince Anduin Wrynn
    20123: 'Noch nicht umgesetzt (setgen).',   // Stacia Markton
    20124: 'Noch nicht umgesetzt (setgen).',   // Stargazer Ronal
    20125: 'Noch nicht umgesetzt (setgen).',   // Tania Falan
    20126: 'Noch nicht umgesetzt (setgen).',   // Vakus the Inferno
    20127: 'Noch nicht umgesetzt (setgen).',   // Windspeaker Nuvu
    20128: 'Noch nicht umgesetzt (setgen).',   // Abysswalker Rakax
    20129: 'Noch nicht umgesetzt (setgen).',   // Azami'tal the Flamebender
    20130: 'Noch nicht umgesetzt (setgen).',   // Azizi Daggerflick
    20132: 'Noch nicht umgesetzt (setgen).',   // Blood Knight Adrenna
    20133: 'Noch nicht umgesetzt (setgen).',   // Commander Molotov
    20134: 'Noch nicht umgesetzt (setgen).',   // Dagax the Butcher
    20136: 'Noch nicht umgesetzt (setgen).',   // Flamebringer Gaxix
    20137: 'Noch nicht umgesetzt (setgen).',   // Gavin Haverston
    20139: 'Noch nicht umgesetzt (setgen).',   // Gollom Skybang
    20141: 'Noch nicht umgesetzt (setgen).',   // High Chieftain Baine Bloodhoof
    20142: 'Noch nicht umgesetzt (setgen).',   // High Guard Braxx
    20143: 'Noch nicht umgesetzt (setgen).',   // Jaga'zul the Wild's Fury
    20144: 'Noch nicht umgesetzt (setgen).',   // Kraxos Chizzlecoin
    20145: 'Noch nicht umgesetzt (setgen).',   // Kyroth Steelspite
    20146: 'Noch nicht umgesetzt (setgen).',   // Rakala Deathsmash
    20147: 'Noch nicht umgesetzt (setgen).',   // Sahama Brighthorn
    20148: 'Noch nicht umgesetzt (setgen).',   // Shade Emissary Vaxxod
    20149: 'Noch nicht umgesetzt (setgen).',   // Warchief Garrosh Hellscream
    20150: 'Noch nicht umgesetzt (setgen).',   // Wildweaver Masa'zun
    20151: 'Noch nicht umgesetzt (setgen).',   // Yazli Earthspark
    20152: 'Noch nicht umgesetzt (setgen).',   // Zor'dul Deathbinder
    20153: 'Noch nicht umgesetzt (setgen).',   // Nefarian
    20154: 'Noch nicht umgesetzt (setgen).',   // Obsidia
    20155: 'Noch nicht umgesetzt (setgen).',   // Obsidian Drakonid
    20156: 'Noch nicht umgesetzt (setgen).',   // Obsidian Drudge
    20157: 'Noch nicht umgesetzt (setgen).',   // Obsidian Enforcer
    20158: 'Noch nicht umgesetzt (setgen).',   // Obsidian Pyrewing
    20159: 'Noch nicht umgesetzt (setgen).',   // Obsidian Skyterror
    20160: 'Noch nicht umgesetzt (setgen).',   // Sinestra
    20161: 'Noch nicht umgesetzt (setgen).',   // Twilight Corruptor
    20162: 'Noch nicht umgesetzt (setgen).',   // Twilight Drake
    20163: 'Noch nicht umgesetzt (setgen).',   // Twilight Emissary
    20164: 'Noch nicht umgesetzt (setgen).',   // Twilight Shadowdrake
    20165: 'Noch nicht umgesetzt (setgen).',   // Twilight Wyrmkiller
    20166: 'Noch nicht umgesetzt (setgen).',   // Caelestrasz
    20167: 'Noch nicht umgesetzt (setgen).',   // Merithra
    20168: 'Noch nicht umgesetzt (setgen).',   // Arygos
    20169: 'Noch nicht umgesetzt (setgen).',   // Anachronos
    20170: 'Noch nicht umgesetzt (setgen).',   // Ignacious
    20171: 'Noch nicht umgesetzt (setgen).',   // Feludius
    20172: 'Noch nicht umgesetzt (setgen).',   // Arion
    20173: 'Noch nicht umgesetzt (setgen).',   // Terrastra
    20174: 'Noch nicht umgesetzt (setgen).',   // Cho'gall
    20175: 'Noch nicht umgesetzt (setgen).',   // Amani Dragonhawk
    20177: 'Noch nicht umgesetzt (setgen).',   // Thrall, Guardian of the Elements
    20178: 'Noch nicht umgesetzt (setgen).',   // Battleplate of the Apocalypse
    20179: 'Noch nicht umgesetzt (setgen).',   // Double Attack Handguards
    20180: 'Noch nicht umgesetzt (setgen).',   // Flame Pillar Leggings
    20181: 'Noch nicht umgesetzt (setgen).',   // Polished Helm of Valor
    20182: 'Noch nicht umgesetzt (setgen).',   // Proto-Handler's Gauntlets
    20183: 'Noch nicht umgesetzt (setgen).',   // Stained Shadowcraft Cap
    20184: 'Noch nicht umgesetzt (setgen).',   // Tarnished Raging Berserker's Helm
    20185: 'Noch nicht umgesetzt (setgen).',   // Tattered Dreadmist Mask
    20186: 'Noch nicht umgesetzt (setgen).',   // Corrupted Egg Shell
    20187: 'Noch nicht umgesetzt (setgen).',   // Darkmoon Card: Hurricane
    20188: 'Noch nicht umgesetzt (setgen).',   // Akirus the Worm-Breaker
    20189: 'Noch nicht umgesetzt (setgen).',   // Axe of the Eclipse
    20190: 'Noch nicht umgesetzt (setgen).',   // Blade of the Burning Sun
    20191: 'Noch nicht umgesetzt (setgen).',   // Blade of the Witching Hour
    20192: 'Noch nicht umgesetzt (setgen).',   // Chelley's Staff of Dark Mending
    20193: 'Noch nicht umgesetzt (setgen).',   // Claws of Torment
    20194: 'Noch nicht umgesetzt (setgen).',   // Cookie's Stirring Rod
    20195: 'Noch nicht umgesetzt (setgen).',   // Crul'korak, the Lightning's Arc
    20196: 'Noch nicht umgesetzt (setgen).',   // Darklight Torch
    20197: 'Noch nicht umgesetzt (setgen).',   // Dragonheart Piercer
    20198: 'Noch nicht umgesetzt (setgen).',   // Elementium Poleaxe
    20199: 'Noch nicht umgesetzt (setgen).',   // Lava Spine
    20201: 'Noch nicht umgesetzt (setgen).',   // Organic Lifeform Inverter
    20202: 'Noch nicht umgesetzt (setgen).',   // Shalug'doom, the Axe of Unmaking
    20203: 'Noch nicht umgesetzt (setgen).',   // Twilight's Hammer
    20204: 'Noch nicht umgesetzt (setgen).',   // Volatile Thunderstick
    20205: 'Noch nicht umgesetzt (setgen).',   // Battle of Life and Death
    20206: 'Noch nicht umgesetzt (setgen).',   // Blackout
    20207: 'Noch nicht umgesetzt (setgen).',   // The Crucible of Carnage: The Twilight Terror
    20208: 'Noch nicht umgesetzt (setgen).',   // Devoured
    20209: 'Noch nicht umgesetzt (setgen).',   // Enter the Dragon Queen
    20210: 'Noch nicht umgesetzt (setgen).',   // Far from the Nest
    20211: 'Noch nicht umgesetzt (setgen).',   // Fire the Cannon
    20212: 'Noch nicht umgesetzt (setgen).',   // A Fiery Reunion
    20213: 'Noch nicht umgesetzt (setgen).',   // Last of Her Kind
    20214: 'Noch nicht umgesetzt (setgen).',   // The Maw of Iso'rath
    20215: 'Noch nicht umgesetzt (setgen).',   // Mercy for the Bound
    20216: 'Noch nicht umgesetzt (setgen).',   // Mr. Goldmine's Wild Ride
    20217: 'Noch nicht umgesetzt (setgen).',   // Twilight Extermination
    20218: 'Noch nicht umgesetzt (setgen).',   // Unbinding
    20219: 'Noch nicht umgesetzt (setgen).',   // The Worldbreaker
    20220: 'Noch nicht umgesetzt (setgen).',   // Twilight Citadel
    20019: 'Noch nicht umgesetzt (setgen).',   // Suncaller Haruh
    20083: 'Noch nicht umgesetzt (setgen).',   // Primal Strike
});

// ============================================================================
// VON HAND UMGESETZT – jede Karte nach ihrem Text (docs/wow_ocr_130305.txt, Official Card Reference 2013)
// Gemeinsame Hilfen aus cardfx9.js (fxMix, onEnter …), cardfx6.js (onDestroyed), cardfx16.js (flip16, stash16, heirloom16, ABERR16, TIM16 …),
// cardfx20.js (ownAllies20, ownChars20, ownOther20, dtCard20, dealtDt20, allyDmg20, abilitiesCtrl20, heroIs20 …)
// ============================================================================
const TOK21 = { ghoul: 20501, treant: 20502, fireX: 20503, airX: 20504, colossus: 20505, worgen: 20506, onyxia: 20507, twiFero: 20508, fire: 20509, water: 20510, air: 20511, earth: 20512, egg: 20513, twi: 20514 };
const tok21 = (s, pid, kind, n = 1, extra = {}) => { for (let i = 0; i < n; i++) makeToken(s, TOK21[kind], pid, extra); };
// Dragonkin-Farben (Twilight): Black, Blue, Bronze, Green, Red, Twilight – Proto-Handler's Gauntlets (20182): "Dragonkin you control are also the chosen color."
const DK_COLORS21 = ['Black', 'Blue', 'Bronze', 'Green', 'Red', 'Twilight'];
const isDk21 = c => !!c && isDragonkin16(c);
const dkColors21 = (s, c) => { if (!isDk21(c)) return []; const l = DK_COLORS21.filter(col => hasType(c, col) || (' ' + (c.race || '') + ' ').includes(' ' + col + ' Dragonkin '));
    const pid = ctrlOf(s, c); if (pid) for (const a of me(s, pid).hero.armors) if (a.id === 20182 && a.color21 && active(s, a) && ctrlOf(s, a) === pid && !l.includes(a.color21)) l.push(a.color21); return l; };
// Zerstörte Karte (snap aus dem died-Ereignis): Dragonkin der Farbe col? (Farbe aus allyTypes/race; Proto-Handler's Gauntlets des bisherigen Controllers zählt mit)
const dkSnapIs21 = (s, snap, col) => { const c = { allyTypes: snap.allyTypes || [], race: snap.race || '', type: snap.type }; if (!isDk21(c)) return false;
    if (hasType(c, col) || (' ' + c.race + ' ').includes(' ' + col + ' Dragonkin ')) return true; const pid = snap.wasCtrl; return !!pid && me(s, pid).hero.armors.some(a => a.id === 20182 && a.color21 === col && active(s, a)); };
const dkIs21 = (s, c, col) => dkColors21(s, c).includes(col);
const ownDk21 = (s, pid, col) => ownChars20(s, pid, c => col ? dkIs21(s, c, col) : isDk21(c));
const dkColorCount21 = (s, pid) => new Set(ownDk21(s, pid).flatMap(c => dkColors21(s, c))).size;
// "if an ability, ally, or equipment was destroyed this turn" (irgendein Spieler)
onEvt('died', (s, d) => { const t = d.snap && d.snap.type; if (t === 'Ability' || t === 'Ally' || t === 'Weapon' || t === 'Armor' || t === 'Item' || (CARDS[d.snap.id] && isAllyCard(CARDS[d.snap.id]))) s.w21 = { turn: s.turn, destroyed: true }; });
const destroyedThisTurn21 = s => !!(s.w21 && s.w21.turn === s.turn && s.w21.destroyed);
// "As an additional cost to play this …, destroy an ability, ally, or equipment you control." (Twisted …)
const ownAAE21 = (s, pid) => allPl(s).flatMap(p => nonHeroCards(s, p)).filter(c => ctrlOf(s, c) === pid && (c.type === 'Ability' || isAllyLike(c) || isEquip(c))).map(c => c.uid);
const twisted21 = (id) => ({ canPlay: (s, pid) => ownAAE21(s, pid).length > 0 || tr('Du brauchst eine eigene Fähigkeit, einen Ally oder eine Ausrüstung zum Zerstören'),
    addCost: (s, it) => mustPick(s, it.pl, tr`${CARDS[id].name}: eigene Fähigkeit, Ally oder Ausrüstung zerstören`, CARDS[id].name, ownAAE21(s, it.pl), 'E:destroyCost12', {}, u => { const c = findCharacter(s, u); return c ? (c.isToken ? 3 : 0) - cardValue(s, c) : 0; }) });
const myTurn21 = (s, pid) => s.activePlayer === pid;

// ==== JOB A ====

// ==== JOB B ====

// ==== JOB C ====

// ==== JOB D ====

// ==== JOB E ====

// ==== CLAUDE ====

// ---------------------------------------------------------------- HELDEN (1–20): "[Front]: (N) >>> Flip <Held> face down. [Back]: …" (flip16, CR Glossar Flip)
const startBack21 = (id, k, cond) => ({ on: { startOfTurn: (s, c, d, pid) => { if (back16(c) && d.pid === pid && (!cond || cond(s, pid))) trig(s, { id, k, a: { pid, uid: c.uid } }); } } });
const foeAllyDied21 = (s, d, pid) => isAllyCard(CARDS[d.snap.id] || {}) && !!d.snap.wasCtrl && isFoePid(s, pid, d.snap.wasCtrl);
// Auralyn the Light of Dawn: "Mend 2"
FX[20001] = flip16(20001, 4, { mendN: (s, c) => back16(c) ? 2 : 0 });
// Bladesinger Alyssa: "When Alyssa deals combat damage to an ally, she also deals that much melee damage to target hero in that ally's party."
FX[20002] = flip16(20002, 5, { on: { dmg: (s, c, d, pid) => { if (!back16(c) || !d.combat || !(d.amt > 0) || d.src !== c.uid) return; const t = findCharacter(s, d.tgt); if (t && isAllyLike(t)) trig(s, { id: 20002, k: 'go', a: { pid, uid: c.uid, n: d.amt, party: d.tpid || ctrlOf(s, t) } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr`Bladesinger Alyssa: ${a.n} Nahkampfschaden an den Helden dieser Gruppe`, 'Bladesinger Alyssa', targetCands(s, a.pid, { hero: true, filter: h => ctrlOf(s, h) === a.party }), '20002:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: a.n, dt: 'Melee' }); } } });
// Deragor the Earthsworn: "At the start of your turn, target up to three heroes and/or allies. Deragor heals 3, 2, and 1 damage from them, respectively."
FX[20003] = flip16(20003, 6, { ...startBack21(20003, 'go'),
    k: { go: (s, a) => { const l = targetCands(s, a.pid, { char: true }); if (l.length) pickN15(s, a.pid, tr('Deragor the Earthsworn: bis zu drei Ziele (heilt 3, 2 und 1 in dieser Reihenfolge)'), 'Deragor the Earthsworn', l, 3, '20003:do', a); },
        do: (s, a, list) => (list || []).slice(0, 3).forEach((u, i) => { if (findCharacter(s, a.uid) && findCharacter(s, u)) heal(s, a.uid, u, 3 - i); }) } });
// Jasmia, Nature's Chosen: "When an ally enters play under your control, Jasmia may heal all damage from a second target ally."
FX[20004] = flip16(20004, 4, { on: { allyEnters: (s, c, d, pid) => { if (back16(c) && d.pid === pid) trig(s, { id: 20004, k: 'go', a: { pid, uid: c.uid, ent: d.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Jasmia: einem zweiten Ziel-Ally allen Schaden heilen?'), "Jasmia, Nature's Chosen", targetCands(s, a.pid, { ally: true, filter: c => c.uid !== a.ent }), '20004:do', a, u => { const c = findCharacter(s, u); return c && friendOf(s, c, a.pid) ? c.damage || 0 : -1; }),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t && findCharacter(s, a.uid) && t.damage > 0) heal(s, a.uid, v, t.damage); } } });
// Kavar the Bloodthirsty: "At the start of your turn, you may exhaust target card." (auch Ressourcen, CR 415.8a – wie Thud!)
FX[20005] = flip16(20005, 4, { ...startBack21(20005, 'go'),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Kavar the Bloodthirsty: Ziel-Karte erschöpfen?'), 'Kavar the Bloodthirsty', [...targetCands(s, a.pid, { char: true, ability: true, equipment: true }), ...allResCands(s)], '20005:do', a,
            u => { const l = locate(s, u) || {}; return isFoePid(s, a.pid, l.pid) ? ((l.zone === 'resource' ? l.res.exhausted : (l.c || {}).exhausted) ? 0 : 2) : -5; }),
        do: (s, a, v) => { const l = v && locate(s, v); if (!l) return; if (l.zone === 'resource') l.res.exhausted = true; else { const c = findCharacter(s, v); if (c) exhaust(s, c); } } } });
// Nomak the Blazingclaw: "When Nomak deals fire damage for the first time on each of your turns, allies you control have Assault 1 this turn. This power triggers only once per turn."
FX[20006] = flip16(20006, 4, { on: { dmg: (s, c, d, pid) => { if (!back16(c) || d.src !== c.uid || d.dt !== 'Fire' || !(d.amt > 0) || s.activePlayer !== pid || c.nomak21 === s.turn) return; c.nomak21 = s.turn; trig(s, { id: 20006, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => ownAllies20(s, a.pid).forEach(x => addTM(x, { k: 'assault', v: 1, turn: s.turn })) } });
// Soul-Eater Morgania: "When an opposing ally is destroyed, Morgania heals 1 damage from herself."
FX[20007] = flip16(20007, 2, { on: { died: (s, c, d, pid) => { if (back16(c) && foeAllyDied21(s, d, pid)) trig(s, { id: 20007, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const h = findCharacter(s, a.uid); if (h && h.damage > 0) heal(s, h.uid, h.uid, 1); } } });
// Trilik the Light's Spark: "You pay (1) less to play your first ally each turn."
const alliesPlayed21 = (s, pid) => pes(s, pid, 'playedCard').filter(m => m.turn === s.turn && CARDS[m.id] && isAllyCard(CARDS[m.id])).length;
FX[20008] = flip16(20008, 4, { aura: { cost: (s, src, sp, pid, card) => back16(src) && pid === sp && isAllyCard(card) && !alliesPlayed21(s, pid) ? -1 : 0 } });
// Vad of the Four Winds: "At the end of your turn, you may ready Vad."
FX[20009] = flip16(20009, 4, { on: { endOfTurn: (s, c, d, pid) => { if (back16(c) && d.pid === pid) trig(s, { id: 20009, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const h = findCharacter(s, a.uid); if (h && h.exhausted) yesNo(s, a.pid, tr('Vad of the Four Winds: Vad bereit machen?'), 'Vad of the Four Winds', '20009:do', a, true); },
        do: (s, a, v) => { const h = findCharacter(s, a.uid); if (v && h) readyCard(s, h); } } });
// Zane the Sniper: "You pay (1) less to strike with Ranged weapons."
FX[20010] = flip16(20010, 2, { aura: { strike: (s, src, sp, pid, w) => back16(src) && pid === sp && w.slot === 'Ranged' ? -1 : 0 } });
// Amah the Sun's Grace: "At the start of your turn, Amah may heal 1 damage from herself and 1 damage from target ally."
FX[20011] = flip16(20011, 4, { ...startBack21(20011, 'go'),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Amah: 1 Schaden von sich und 1 von einem Ziel-Ally heilen?'), "Amah the Sun's Grace", targetCands(s, a.pid, { ally: true }), '20011:do', a, u => { const c = findCharacter(s, u); return c && friendOf(s, c, a.pid) ? (c.damage > 0 ? 2 : 1) : -1; }),
        do: (s, a, v) => { const h = findCharacter(s, a.uid); if (!v || !h) return; if (h.damage > 0) heal(s, h.uid, h.uid, 1); if (findCharacter(s, v)) heal(s, h.uid, v, 1); } } });
// Amaxi the Cruel: "If an opposing ally would be destroyed by fatal damage, you may remove it from the game instead." (Ersatzeffekt: Wahl vor der Zerstörung, engine.js FATAL_ASK/FATAL_DEST)
FX[20012] = flip16(20012, 4, {});
FATAL_ASK.push((s, a) => { for (const p of allPl(s)) { const h = p.hero; if (h.id !== 20012 || !back16(h) || !active(s, h) || !isFoePid(s, p.id, ctrlOf(s, a))) continue;
    const m = a.fatal21 = a.fatal21 || {}; if (p.id in m) continue; m[p.id] = false;
    yesNo(s, p.id, tr`Amaxi the Cruel: ${a.name} aus dem Spiel entfernen statt zerstören?`, 'Amaxi the Cruel', 'E:amaxi21', { pid: p.id, uid: a.uid }, true); return true; } return false; });
EK.amaxi21 = (s, a, v) => { const c = findCharacter(s, a.uid); if (c && c.fatal21) c.fatal21[a.pid] = !!v; };
FATAL_DEST.push((s, a) => a.fatal21 && Object.values(a.fatal21).some(Boolean) ? 'removed' : null);
// Dar'thael the Bloodsworn: "Protector"
FX[20013] = flip16(20013, 4, { aura: { kw: (s, src, sp, c, k) => back16(src) && k === 'protector' && c.uid === src.uid } });
// Dragonslayer Drux: "When an opposing ally is destroyed, Drux may deal 1 frost damage to target hero."
FX[20014] = flip16(20014, 4, { on: { died: (s, c, d, pid) => { if (back16(c) && foeAllyDied21(s, d, pid)) trig(s, { id: 20014, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mayPick(s, a.pid, tr('Dragonslayer Drux: 1 Frostschaden an Ziel-Held?'), 'Dragonslayer Drux', targetCands(s, a.pid, { hero: true }), '20014:do', a), do: (s, a, v) => allyDmg20(s, a, v, 1, 'Frost') } });
// Earthseer Nakza: "At the start of your turn, Nakza may heal all damage from target ally you control."
FX[20015] = flip16(20015, 4, { ...startBack21(20015, 'go'),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Earthseer Nakza: eigenem Ziel-Ally allen Schaden heilen?'), 'Earthseer Nakza', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '20015:do', a, u => (findCharacter(s, u) || {}).damage || 0),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t && t.damage > 0 && findCharacter(s, a.uid)) heal(s, a.uid, v, t.damage); } } });
// Flame Keeper Rizzli: "At the start of your turn, Rizzli may deal fire damage to target hero or ally equal to the ATK of a [Fire] ally you control."
const fireAllies21 = (s, pid) => ownAllies20(s, pid, c => c.atkType === 'Fire');
FX[20016] = flip16(20016, 5, { ...startBack21(20016, 'go', (s, pid) => fireAllies21(s, pid).length > 0),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Flame Keeper Rizzli: Feuerschaden (ATK eines eigenen Feuer-Allies)?'), 'Flame Keeper Rizzli', targetCands(s, a.pid, { char: true }), '20016:pick', a),
        pick: (s, a, v) => { if (!v) return; const l = fireAllies21(s, a.pid); if (!l.length) return; const b = { ...a, t: v };
            if (l.length === 1) { q(s, { op: 'call', k: '20016:do', a: b, v: l[0].uid }); return; }
            ask(s, { pid: a.pid, prompt: tr('Flame Keeper Rizzli: ATK welches Feuer-Allies?'), src: 'Flame Keeper Rizzli', opts: l.map(c => ({ label: `${c.name} (${atkOf(s, c, {})})`, v: c.uid, ai: atkOf(s, c, {}) })), k: '20016:do', a: b }); },
        do: (s, a, v) => { const c = v && findCharacter(s, v), n = c ? Math.max(0, atkOf(s, c, {})) : 0; if (n > 0) allyDmg20(s, a, a.t, n, 'Fire'); } } });
// Samael the Bloodpoint: "Ranged weapons you control have Assault 1."
FX[20017] = flip16(20017, 2, { aura: { assault: (s, src, sp, c) => back16(src) && c.type === 'Weapon' && c.slot === 'Ranged' && ctrlOf(s, c) === sp ? 1 : 0 } });
// Sumi'jin, Guardian of Cenarius: "When an ally enters play under your control, Sumi'jin may heal 1 damage from herself."
FX[20018] = flip16(20018, 3, { on: { allyEnters: (s, c, d, pid) => { if (back16(c) && d.pid === pid) trig(s, { id: 20018, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const h = findCharacter(s, a.uid); if (h && h.damage > 0) yesNo(s, a.pid, tr('Sumi\'jin: 1 Schaden von sich heilen?'), "Sumi'jin, Guardian of Cenarius", '20018:do', a, true); },
        do: (s, a, v) => { const h = findCharacter(s, a.uid); if (v && h && h.damage > 0) heal(s, h.uid, h.uid, 1); } } });
// Suncaller Haruh: "Hero—Tauren Priest, [Front]: 27, [Back]: 32 Health <p> [Front]: (2) >>> Flip Haruh face down. [Back]: (Haruh has +5 [Health].)"
FX[20019] = flip16(20019, 2, { aura: { hp: (s, src, sp, c) => back16(src) && c.uid === src.uid ? 5 : 0 } });
// Zazel the Greedy: "Assault 2"
FX[20020] = flip16(20020, 6, { assaultN: (s, c) => back16(c) ? 2 : 0 });
for (let id = 20001; id <= 20020; id++) delete CARD_ISSUES[id];
