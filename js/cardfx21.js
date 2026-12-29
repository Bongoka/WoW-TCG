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
// Zerstörte Dragonkin-Allies: letzten bekannten ATK (inkl. Modifikatoren) merken (Akirus, Colossus Smash)
DESTROY_PRE.push((s, c) => { if (isAllyLike(c) && isDragonkin16(c)) { (s._dkAtkDestroyed || (s._dkAtkDestroyed = {}))[c.uid] = atkOf(s, c); } });
DESTROY_PRE.push((s, c) => { if (isAllyLike(c)) { (s._destroyedAllyAtk || (s._destroyedAllyAtk = {}))[c.uid] = atkOf(s, c); } });

// Alrak Stonecrack: "When this ally is destroyed, put target opposing ally into its owner's hand."
FX[20106] = { leave: onDestroyed(20106),
    k: { died: (s, a) => mustPick(s, a.pid, tr('Alrak Stonecrack: Ziel-Ally auf die Hand seines Besitzers'), 'Alrak Stonecrack', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '20106:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) leavePlay(s, t, 'hand', { destroyed: false }); } } };
delete CARD_ISSUES[20106];

// Jessa the Lifebound: "When this ally is destroyed, put three 1 [Melee] / 1 [Health] Treant ally tokens into play."
FX[20114] = { leave: onDestroyed(20114),
    k: { died: (s, a) => tok21(s, a.pid, 'treant', 3) } };
delete CARD_ISSUES[20114];

// Haratha Hammerflame: "When this ally is destroyed, she may deal 3 fire damage to target opposing hero."
FX[20111] = { leave: onDestroyed(20111),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Haratha Hammerflame: 3 Feuerschaden an gegnerischen Helden?'), 'Haratha Hammerflame', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '20111:do', a),
         do: (s, a, v) => { if (v) dealDamage(s, { src: null, srcPl: a.pid, tgt: v, amt: 3, dt: 'Fire' }); } } };
delete CARD_ISSUES[20111];

// Rakala Deathsmash: "When this ally is destroyed, target opposing ally has -3 ATK this turn."
FX[20146] = { leave: onDestroyed(20146),
    k: { died: (s, a) => mustPick(s, a.pid, tr('Rakala Deathsmash: Ziel-Ally −3 ATK'), 'Rakala Deathsmash', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '20146:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: -3, turn: s.turn }); } } };
delete CARD_ISSUES[20146];

// Kalan Howland: "When this ally is destroyed, target player discards a card."
FX[20115] = { leave: onDestroyed(20115),
    k: { died: (s, a) => { const opts = playerModes(-5, 3)(s, a.pid).map(o => ({ label: o.label, v: o.v, ai: o.ai })); ask(s, { pid: a.pid, prompt: tr('Kalan Howland: Welcher Spieler wirft eine Karte ab?'), src: 'Kalan Howland', opts, k: '20115:do', a, auto: false }); },
         do: (s, a, v) => { if (v) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Kalan Howland' } }); } } };
delete CARD_ISSUES[20115];

// Zor'dul Deathbinder: "When this ally is destroyed, you may draw a card."
FX[20152] = { leave: onDestroyed(20152),
    k: { died: (s, a) => yesNo(s, a.pid, tr("Zor'dul Deathbinder: Karte ziehen?"), "Zor'dul Deathbinder", '20152:do', a, true),
         do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
delete CARD_ISSUES[20152];

// Jaga'zul the Wild's Fury: "When this ally is destroyed, you may put him from the graveyard into his owner's resource row face down and exhausted."
FX[20143] = { leave: onDestroyed(20143),
    k: { died: (s, a) => yesNo(s, a.pid, tr("Jaga'zul the Wild's Fury: Aus dem Friedhof in die Ressourcenreihe legen?"), "Jaga'zul the Wild's Fury", '20143:do', a, true),
         do: (s, a, v) => { if (!v) return; const l = gyCard(s, a.uid); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); resetInst(l.c); const owner = me(s, l.c.owner || l.pid); owner.resources.push({ card: l.c, faceUp: false, exhausted: true }); evt(s, 'resEnters', { pid: owner.id, faceUp: false, uid: l.c.uid, id: l.c.id }); L(s, tr`${l.c.name} kommt verdeckt und erschöpft in die Ressourcenreihe.`, '', owner.id); } } };
delete CARD_ISSUES[20143];

// Gardos Gravefang: "When this ally is destroyed, you may put target card in a graveyard on the bottom of its owner's deck."
FX[20110] = { leave: onDestroyed(20110),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Gardos Gravefang: Karte aus einem Friedhof unter das Deck legen?'), 'Gardos Gravefang', allPl(s).flatMap(p => p.graveyard).map(c => c.uid), '20110:do', a),
         do: (s, a, v) => { const l = gyCard(s, v); if (!l || gyLocked(s, l.pid)) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); resetInst(l.c); const owner = me(s, l.c.owner || l.pid); owner.deck.unshift(deckId(l.c)); L(s, tr`${l.c.name} kommt unter das Deck seines Besitzers.`, '', owner.id); } } };
delete CARD_ISSUES[20110];

// Stargazer Ronal: "When this ally is destroyed, you may shuffle target player's graveyard into his deck."
FX[20124] = { leave: onDestroyed(20124),
    k: { died: (s, a) => { const opts = allPl(s).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, plV: 1, ai: p.id === a.pid ? 1 : 0 })); opts.push({ label: tr('Nein'), v: 0, ai: 0 }); ask(s, { pid: a.pid, prompt: tr('Stargazer Ronal: Friedhof eines Spielers ins Deck mischen?'), src: 'Stargazer Ronal', opts, k: '20124:do', a, auto: false }); },
         do: (s, a, v) => { if (!v) return; const p = me(s, v); if (gyLocked(s, v)) return; const ids = p.graveyard.map(c => deckId(c)); p.deck = shuffleDeck(p.deck.concat(ids)); p.graveyard = []; L(s, tr`${p.hero.name} mischt seinen Friedhof in sein Deck.`, '', p.id); } } };
delete CARD_ISSUES[20124];

// Gollom Skybang: "When this ally is destroyed, you may turn target face-up resource face down."
FX[20139] = { leave: onDestroyed(20139),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Gollom Skybang: Ressource verdeckt umdrehen?'), 'Gollom Skybang', allPl(s).flatMap(p => p.resources).filter(r => r.faceUp).map(r => r.card.uid), '20139:do', a),
         do: (s, a, v) => { if (v) turnResDown(s, v); } } };
delete CARD_ISSUES[20139];

// Sahama Brighthorn: "When this ally is destroyed, your hero may heal 4 damage from target hero or ally."
FX[20147] = { leave: onDestroyed(20147),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Sahama Brighthorn: 4 heilen bei Ziel?'), 'Sahama Brighthorn', targetCands(s, a.pid, { char: true }), '20147:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) heal(s, heroOf(s, a.pid).uid, t.uid, 4); } } };
delete CARD_ISSUES[20147];

// Blood Knight Adrenna: "When this ally is destroyed, prevent all damage that would be dealt to target ally you control this turn."
FX[20132] = { leave: onDestroyed(20132),
    k: { died: (s, a) => mustPick(s, a.pid, tr('Blood Knight Adrenna: Ziel-Ally vor allen Schaden schützen'), 'Blood Knight Adrenna', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '20132:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'preventAll', turn: s.turn }); } } };
delete CARD_ISSUES[20132];

// Obsidian Drakonid: "When this or another Black or Twilight Dragonkin ally you control is destroyed, you may destroy target ability."
FX[20155] = { leave: onDestroyed(20155),
    on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!(dkSnapIs21(s, d.snap, 'Black') || dkSnapIs21(s, d.snap, 'Twilight'))) return; if (!active(s, c)) return; trig(s, { id: 20155, k: 'died', a: { pid } }); } },
    k: { died: (s, a) => mayPick(s, a.pid, tr('Obsidian Drakonid: Fähigkeit zerstören?'), 'Obsidian Drakonid', targetCands(s, a.pid, { ability: true }), '20155:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20155];

// Obsidian Drudge: "... you may destroy target equipment."
FX[20156] = { leave: onDestroyed(20156),
    on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!(dkSnapIs21(s, d.snap, 'Black') || dkSnapIs21(s, d.snap, 'Twilight'))) return; if (!active(s, c)) return; trig(s, { id: 20156, k: 'died', a: { pid } }); } },
    k: { died: (s, a) => mayPick(s, a.pid, tr('Obsidian Drudge: Ausrüstung zerstören?'), 'Obsidian Drudge', targetCands(s, a.pid, { equipment: true }), '20156:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20156];

// Obsidian Enforcer: "... you may destroy target [Horde] or [Alliance] ally."
FX[20157] = { leave: onDestroyed(20157),
    on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!(dkSnapIs21(s, d.snap, 'Black') || dkSnapIs21(s, d.snap, 'Twilight'))) return; if (!active(s, c)) return; trig(s, { id: 20157, k: 'died', a: { pid } }); } },
    // Roguelike: ohne Fraktionsbedingung (rlNoFac, engine.js – Nutzer 27.12.2026)
    k: { died: (s, a) => mayPick(s, a.pid, rlNoFac(s, 20157) ? tr('Obsidian Enforcer: Ally zerstören?') : tr('Obsidian Enforcer: [Horde]- oder [Alliance]-Ally zerstören?'), 'Obsidian Enforcer', targetCands(s, a.pid, { ally: true, filter: c => rlNoFac(s, 20157) || facIs(c, 'Horde') || facIs(c, 'Alliance') }), '20157:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20157];

// Obsidian Pyrewing: "... you may destroy target face-up resource."
FX[20158] = { leave: onDestroyed(20158),
    on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!(dkSnapIs21(s, d.snap, 'Black') || dkSnapIs21(s, d.snap, 'Twilight'))) return; if (!active(s, c)) return; trig(s, { id: 20158, k: 'died', a: { pid } }); } },
    k: { died: (s, a) => mayPick(s, a.pid, tr('Obsidian Pyrewing: Verdeckte? face-up Ressource zerstören?'), 'Obsidian Pyrewing', allPl(s).flatMap(p => p.resources).filter(r => r.faceUp).map(r => r.card.uid), '20158:do', a),
         do: (s, a, v) => { if (v) destroyResource(s, v); } } };
delete CARD_ISSUES[20158];

// Obsidian Skyterror: "... you may destroy target Dragonkin ally."
FX[20159] = { leave: onDestroyed(20159),
    on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!(dkSnapIs21(s, d.snap, 'Black') || dkSnapIs21(s, d.snap, 'Twilight'))) return; if (!active(s, c)) return; trig(s, { id: 20159, k: 'died', a: { pid } }); } },
    k: { died: (s, a) => mayPick(s, a.pid, tr('Obsidian Skyterror: Dragonkin-Ally zerstören?'), 'Obsidian Skyterror', targetCands(s, a.pid, { ally: true, filter: c => isDragonkin16(c) }), '20159:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20159];

// Darklight Torch: "When this weapon is destroyed, you may destroy target ability."
FX[20196] = { leave: onDestroyed(20196),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Darklight Torch: Fähigkeit zerstören?'), 'Darklight Torch', targetCands(s, a.pid, { ability: true }), '20196:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20196];

// Organic Lifeform Inverter: "When this weapon is destroyed, you may destroy target ally."
FX[20201] = { leave: onDestroyed(20201),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Organic Lifeform Inverter: Ally zerstören?'), 'Organic Lifeform Inverter', targetCands(s, a.pid, { ally: true }), '20201:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20201];

// Lava Spine: "When this weapon is destroyed, you may destroy target equipment."
FX[20199] = { leave: onDestroyed(20199),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Lava Spine: Ausrüstung zerstören?'), 'Lava Spine', targetCands(s, a.pid, { equipment: true }), '20199:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20199];

// Chelley's Staff of Dark Mending: "When an ally you control is destroyed, your hero heals damage from itself equal to that ally's cost."
FX[20192] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!active(s, c)) return; const cost = d.snap.cost || 0; if (cost <= 0) return; trig(s, { id: 20192, k: 'heal', a: { pid, cost } }); } },
    k: { heal: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.cost); } } };
delete CARD_ISSUES[20192];

// Akirus the Worm-Breaker: "When a Dragonkin ally is destroyed, you may put X +1 ATK counters on this weapon, where X was the ATK of that Dragonkin."
FX[20188] = { on: { died: (s, c, d, pid) => { if (!isAllyCard(CARDS[d.snap.id])) return; const card = { allyTypes: d.snap.allyTypes || [], race: d.snap.race || '', type: d.snap.type }; if (!isDragonkin16(card)) return; if (!active(s, c)) return; const x = (s._dkAtkDestroyed && s._dkAtkDestroyed[d.snap.uid]) || d.snap.atk || 0; if (x <= 0) return; trig(s, { id: 20188, k: 'ask', a: { pid, uid: c.uid, x } }); } },
    k: { ask: (s, a) => { const w = findCharacter(s, a.uid); if (!w) return; yesNo(s, a.pid, tr`Akirus the Worm-Breaker: ${a.x} +1-ATK-Zähler hinzufügen?`, 'Akirus the Worm-Breaker', '20188:do', a, true); },
         do: (s, a, v) => { if (!v) return; const w = findCharacter(s, a.uid); if (w) addCounter(s, w, 'atk1', a.x); } } };
delete CARD_ISSUES[20188];

// Darkmoon Card: Hurricane: "When this item enters or leaves play, your hero deals 1 nature damage to each opposing ally."
FX[20187] = { enter: (s, c, pid) => trig(s, { id: 20187, k: 'go', a: { pid } }),
    leave: (s, snap) => pushTrig(s, snap.wasCtrl, 20187, [{ op: 'trig', id: 20187, k: 'go', a: { pid: snap.wasCtrl } }]),
    k: { go: (s, a) => opposingChars(s, a.pid, true).forEach(al => heroDmg(s, a.pid, al.uid, 1, 'Nature', { ability: false })) } };
delete CARD_ISSUES[20187];

// Colossus Smash (Ability): play effect + ongoing trigger
FX[20094] = { resolve: (s, it) => tok21(s, it.pl, 'colossus'),
    on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl !== pid) return; if (!isAllyCard(CARDS[d.snap.id])) return; if (!active(s, c)) return; const atk = (s._destroyedAllyAtk && s._destroyedAllyAtk[d.snap.uid]) || d.snap.atk || 0; if (atk < 5) return; trig(s, { id: 20094, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Colossus Smash: Ausrüstung zerstören?'), 'Colossus Smash', targetCands(s, a.pid, { equipment: true }), '20094:do', a),
         do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20094];

// ==== JOB B ====
// 20128 Abysswalker Rakax: When this ally enters play, he may deal 1 fire damage to target ally. If that ally has fatal damage, remove it from the game.
FX[20128] = { enter: (s, c, pid) => trig(s, { id: 20128, k: 'go', a: { pid, uid: c.uid } }) , k: { go: (s, a) => mayPick(s, a.pid, tr('Abysswalker Rakax: 1 Feuerschaden an Ziel-Ally?'), 'Abysswalker Rakax', targetCands(s, a.pid, { ally: true }), '20128:do', a), do: (s, a, v) => { if (!v) return; dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Fire', after: { k: '20128:rm', a: { uid: v } } }); }, rm: (s, a, dealt) => { const t = findCharacter(s, a.uid); if (t && (t.damage || 0) >= hpOf(s, t)) removeFromGame(s, t); } } };
delete CARD_ISSUES[20128];

// 20142 High Guard Braxx: When this ally enters play, he may deal 2 melee damage to target damaged hero or ally.
FX[20142] = { enter: (s, c, pid) => trig(s, { id: 20142, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => mayPick(s, a.pid, tr('High Guard Braxx: 2 Nahkampfschaden an beschädigtes Ziel?'), 'High Guard Braxx', targetCands(s, a.pid, { char: true, damaged: true }), '20142:do', a), do: (s, a, v) => { if (v) allyDmg20(s, a, v, 2, 'Melee'); } } };
delete CARD_ISSUES[20142];

// 20162 Twilight Drake: When this ally enters play, if an ability, ally, or equipment was destroyed this turn, target player discards a card.
FX[20162] = { enter: (s, c, pid) => { if (destroyedThisTurn21(s)) trig(s, { id: 20162, k: 'go', a: { pid, uid: c.uid } }); }, k: { go: (s, a) => { if (!destroyedThisTurn21(s)) return; ask(s, { pid: a.pid, prompt: tr('Twilight Drake: Welcher Spieler wirft eine Karte ab?'), src: 'Twilight Drake', opts: allPl(s).map(p => ({ label: p.id === a.pid ? tr('Du selbst') : p.hero.name, v: p.id, ...(p.id === a.pid ? { plSelf: true } : { plFoe: true }), ai: p.id === a.pid ? -2 : 2 })), k: '20162:do', a }); }, do: (s, a, v) => { if (v && destroyedThisTurn21(s)) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Twilight Drake' } }); } } };
delete CARD_ISSUES[20162];

// 20165 Twilight Wyrmkiller: When this ally enters play, if an ability, ally, or equipment was destroyed this turn, this ally has Ferocity this turn.
FX[20165] = { enter: (s, c, pid) => { if (destroyedThisTurn21(s)) trig(s, { id: 20165, k: 'go', a: { pid, uid: c.uid } }); }, k: { go: (s, a) => { if (!destroyedThisTurn21(s)) return; const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'ferocity', turn: s.turn }); } } };
delete CARD_ISSUES[20165];

// 20161 Twilight Corruptor: When this ally enters play, if an ability, ally, or equipment was destroyed this turn, this ally may deal 2 shadow damage to each opposing hero and ally.
FX[20161] = { enter: (s, c, pid) => { if (destroyedThisTurn21(s)) trig(s, { id: 20161, k: 'go', a: { pid, uid: c.uid } }); }, k: { go: (s, a) => { if (!destroyedThisTurn21(s)) return; yesNo(s, a.pid, tr('Twilight Corruptor: 2 Schattenschaden an jeden gegnerischen Helden und Ally?'), 'Twilight Corruptor', '20161:do', a, true); }, do: (s, a, v) => { if (!v || !destroyedThisTurn21(s)) return; const c = findCharacter(s, a.uid); if (!c) return; opposingChars(s, a.pid).forEach(t => dealDamage(s, { src: a.uid, tgt: t.uid, amt: 2, dt: 'Shadow' })); } } };
delete CARD_ISSUES[20161];

// 20164 Twilight Shadowdrake: When this ally enters play, if an ability, ally, or equipment was destroyed this turn, this ally may deal 4 shadow damage to target hero.
FX[20164] = { enter: (s, c, pid) => { if (destroyedThisTurn21(s)) trig(s, { id: 20164, k: 'go', a: { pid, uid: c.uid } }); }, k: { go: (s, a) => { if (!destroyedThisTurn21(s)) return; mayPick(s, a.pid, tr('Twilight Shadowdrake: 4 Schattenschaden an Ziel-Held?'), 'Twilight Shadowdrake', targetCands(s, a.pid, { hero: true }), '20164:do', a); }, do: (s, a, v) => { if (v && destroyedThisTurn21(s)) allyDmg20(s, a, v, 4, 'Shadow'); } } };
delete CARD_ISSUES[20164];

// 20163 Twilight Emissary: When this ally enters play, if an ability, ally, or equipment was destroyed this turn, you may put target Death Knight or Shaman ally from your graveyard into your hand.
FX[20163] = { enter: (s, c, pid) => { if (destroyedThisTurn21(s)) trig(s, { id: 20163, k: 'go', a: { pid, uid: c.uid } }); }, k: { go: (s, a) => { if (!destroyedThisTurn21(s)) return; mayPick(s, a.pid, tr('Twilight Emissary: DK- oder Schamanen-Ally aus dem Friedhof auf die Hand?'), 'Twilight Emissary', gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && (c.allyClass === 'Death Knight' || c.allyClass === 'Shaman')), '20163:do', a); }, do: (s, a, v) => { if (v && destroyedThisTurn21(s) && gyCard(s, v)) fromGyToHand(s, v); } } };
delete CARD_ISSUES[20163];

// 20150 Wildweaver Masa'zun: When this ally enters play, she heals 3 damage from each hero and ally you control.
FX[20150] = { enter: (s, c, pid) => trig(s, { id: 20150, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => { const c = findCharacter(s, a.uid); ownChars20(s, a.pid).forEach(t => heal(s, c ? c.uid : null, t.uid, 3)); } } };
delete CARD_ISSUES[20150];

// 20091 Selora: When this ally enters play, target ally has +1 / -1 this turn.
FX[20091] = { enter: (s, c, pid) => trig(s, { id: 20091, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => mustPick(s, a.pid, tr('Selora: Ziel-Ally'), 'Selora', targetCands(s, a.pid, { ally: true }), '20091:do', a), do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) { addTM(t, { k: 'atk', v: 1, turn: s.turn }); addTM(t, { k: 'hp', v: -1, turn: s.turn }); } } } };
delete CARD_ISSUES[20091];

// 20105 Abbie Whizzleblade: When this ally enters play, target hero or ally has +1 ATK and a second target hero or ally has -1 ATK this turn.
FX[20105] = { enter: (s, c, pid) => trig(s, { id: 20105, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => mustPick(s, a.pid, tr('Abbie Whizzleblade: Ziel mit +1 ATK'), 'Abbie Whizzleblade', targetCands(s, a.pid, { char: true }), '20105:plus', a), plus: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: 1, turn: s.turn }); const cands = targetCands(s, a.pid, { char: true }).filter(u => u !== v); if (cands.length) mustPick(s, a.pid, tr('Abbie Whizzleblade: Ziel mit -1 ATK'), 'Abbie Whizzleblade', cands, '20105:minus', { ...a, first: v }); }, minus: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: -1, turn: s.turn }); } } };
delete CARD_ISSUES[20105];

// 20123 Stacia Markton: When this ally enters play, target hero or ally you control has Long-Range this turn.
FX[20123] = { enter: (s, c, pid) => trig(s, { id: 20123, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => mustPick(s, a.pid, tr('Stacia Markton: Ziel mit Long-Range'), 'Stacia Markton', targetCands(s, a.pid, { char: true, side: 'friendly' }), '20123:do', a), do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'longRange', turn: s.turn }); } } };
delete CARD_ISSUES[20123];

// 20125 Tania Falan: When this ally enters play, you may draw a card. If you do, discard a card.
FX[20125] = { enter: (s, c, pid) => trig(s, { id: 20125, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => yesNo(s, a.pid, tr('Tania Falan: eine Karte ziehen?'), 'Tania Falan', '20125:draw', a, true), draw: (s, a, v) => { if (!v) return; const p = me(s, a.pid); if (!p.deck.length) return; drawCards(s, p, 1); q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Tania Falan' } }); } } };
delete CARD_ISSUES[20125];

// 20120 Maurice Steelson: When this ally enters play, your hero and allies you control have Assault 1 this turn.
FX[20120] = { enter: (s, c, pid) => trig(s, { id: 20120, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => { const h = heroOf(s, a.pid); addTM(h, { k: 'assault', v: 1, turn: s.turn }); ownAllies20(s, a.pid).forEach(c => addTM(c, { k: 'assault', v: 1, turn: s.turn })); } } };
delete CARD_ISSUES[20120];

// 20191 Blade of the Witching Hour: When this weapon enters play, your hero may deal 4 fire damage to target opposing hero or ally.
FX[20191] = { enter: (s, c, pid) => trig(s, { id: 20191, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => mayPick(s, a.pid, tr('Blade of the Witching Hour: 4 Feuerschaden an Ziel?'), 'Blade of the Witching Hour', targetCands(s, a.pid, { char: true, side: 'enemy' }), '20191:do', a), do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 4, 'Fire', { ability: false }); } } };
delete CARD_ISSUES[20191];

// 20039 Cinder: At the start of your turn, this ally may deal 1 fire damage to target hero or ally.
FX[20039] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20039, k: 'go', a: { pid, uid: c.uid } }); } }, k: { go: (s, a) => mayPick(s, a.pid, tr('Cinder: 1 Feuerschaden an Ziel?'), 'Cinder', targetCands(s, a.pid, { char: true }), '20039:do', a), do: (s, a, v) => { if (v) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Fire' }); } } };
delete CARD_ISSUES[20039];

// 20180 Flame Pillar Leggings: At the start of your turn, your hero may deal 1 fire damage to target hero.
FX[20180] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20180, k: 'go', a: { pid, uid: c.uid } }); } }, k: { go: (s, a) => mayPick(s, a.pid, tr('Flame Pillar Leggings: 1 Feuerschaden an Ziel-Held?'), 'Flame Pillar Leggings', targetCands(s, a.pid, { hero: true }), '20180:do', a), do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1, 'Fire', { ability: false }); } } };
delete CARD_ISSUES[20180];

// 20134 Dagax the Butcher: Ferocity, Stealth. This ally can attack only heroes. At the end of your turn, destroy this ally.
FX[20134] = fxMix({ aura: { atkBlock: (s, src, sp, att, d) => att.uid === src.uid && d.type !== 'Hero' } }, { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20134, k: 'go', a: { pid, uid: c.uid } }); } } }, { k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } });
delete CARD_ISSUES[20134];

// 20126 Vakus the Inferno: Aberration, Ferocity. This ally can attack only heroes. At the end of your turn, destroy this ally.
FX[20126] = fxMix(ABERR16, { aura: { atkBlock: (s, src, sp, att, d) => att.uid === src.uid && d.type !== 'Hero', kw: (s, src, sp, c, k) => c.uid === src.uid && k === 'ferocity' } }, { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20126, k: 'go', a: { pid, uid: c.uid } }); } } }, { k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } });
delete CARD_ISSUES[20126];

// 20108 Chandra Marlight: Aberration.
FX[20108] = ABERR16;
delete CARD_ISSUES[20108];

// 20169 Anachronos: At the end of your turn, for each Bronze Dragonkin you control, you may ready a resource you control.
FX[20169] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20169, k: 'go', a: { pid, uid: c.uid } }); } }, k: { go: (s, a) => { const n = ownDk21(s, a.pid, 'Bronze').length; if (n > 0) q(s, { op: 'call', k: '20169:loop', a: { pid: a.pid, left: n } }); }, loop: (s, a) => { if (a.left <= 0) return; const res = me(s, a.pid).resources.filter(r => r.exhausted && !READY_BLOCK.some(f => f(s, r.card))); if (!res.length) return; mayPick(s, a.pid, tr('Anachronos: Ressource bereit machen?'), 'Anachronos', res.map(r => r.card.uid), '20169:res', { pid: a.pid, left: a.left - 1 }); }, res: (s, a, v) => { if (v) { const r = me(s, a.pid).resources.find(x => x.card.uid === v); if (r) r.exhausted = false; } q(s, { op: 'call', k: '20169:loop', a: { pid: a.pid, left: a.left } }); } } };
delete CARD_ISSUES[20169];

// 20127 Windspeaker Nuvu: When this ally attacks for the first time each turn, ready him.
FX[20127] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid && d.first) trig(s, { id: 20127, k: 'go', a: { pid, uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
delete CARD_ISSUES[20127];

// 20151 Yazli Earthspark: When this ally attacks, she may deal 2 nature damage to target hero.
FX[20151] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 20151, k: 'go', a: { pid, uid: c.uid } }); } }, k: { go: (s, a) => mayPick(s, a.pid, tr('Yazli Earthspark: 2 Naturschaden an Ziel-Held?'), 'Yazli Earthspark', targetCands(s, a.pid, { hero: true }), '20151:do', a), do: (s, a, v) => { if (v) allyDmg20(s, a, v, 2, 'Nature'); } } };
delete CARD_ISSUES[20151];

// 20112 Javeer: Protector. When this ally protects for the first time each turn, ready him.
FX[20112] = { on: { protects: (s, c, d, pid) => { if (d.uid !== c.uid) return; if (!c._jav21 || c._jav21.turn !== s.turn) c._jav21 = { turn: s.turn, n: 0 }; if (c._jav21.n === 0) { c._jav21.n = 1; trig(s, { id: 20112, k: 'go', a: { pid, uid: c.uid } }); } else c._jav21.n++; } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
delete CARD_ISSUES[20112];

// ==== JOB C ====
// 20098 Heroic Leap: Exhaust up to two target heroes and/or allies. Your hero deals 1 melee damage to each character exhausted this way.
FX[20098] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziele'), cands: targetCands(s, pid, { char: true }), min: 0, max: 2, harm: true }],
    resolve: (s, it) => {
        const hit = [];
        T(it).forEach(u => { const c = findCharacter(s, u); if (c && !c.exhausted && !cantExhaust(s, c)) { exhaust(s, c); hit.push(u); } });
        hit.forEach(u => { if (findCharacter(s, u)) heroDmg(s, it.pl, u, 1, 'Melee'); });
    } };
delete CARD_ISSUES[20098];

// 20141 High Chieftain Baine Bloodhoof: Prevent all damage that would be dealt to this ally while you control another [Horde] ally.
FX[20141] = { selfPrevent: (s, t, tpid, src, o, amt) => ownAllies20(s, tpid, c => c.uid !== t.uid && facIs(c, 'Horde')).length > 0 ? amt : 0 };
delete CARD_ISSUES[20141];

// 20040 Disengage: Remove target attacker from combat, and your hero deals 1 ranged damage to it.
FX[20040] = { slots: (s, pid) => [{ label: tr('Angreifer'), cands: s.battle ? targetCands(s, pid, { char: true, filter: c => c.uid === s.battle.att }) : [], harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (!t) return; removeFromCombat(s, t); if (findCharacter(s, t)) heroDmg(s, it.pl, t, 1, 'Ranged'); } };
delete CARD_ISSUES[20040];

// 20066 Power Word: Absorb: The next time damage would be dealt to target hero or ally this turn, prevent it. Draw a card.
FX[20066] = { slots: (s, pid) => [{ label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, { char: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 1, whole: true, turn: s.turn }); drawCards(s, me(s, it.pl), 1); } };
delete CARD_ISSUES[20066];

// 20059 Hand of Protection: The next time target ally would be dealt damage this turn, prevent it.
FX[20059] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 1, whole: true, turn: s.turn }); } };
delete CARD_ISSUES[20059];

// 20046 Blazing Debris: Your hero deals 3 fire damage to each of up to two target heroes and/or allies.
FX[20046] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziele'), cands: targetCands(s, pid, { char: true }), min: 0, max: 2, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) heroDmg(s, it.pl, u, 3, 'Fire'); }) };
delete CARD_ISSUES[20046];

// 20052 Ring of Frost: Your hero deals 2 frost damage to each ready opposing ally.
FX[20052] = { resolve: (s, it) => opposingChars(s, it.pl, true).filter(c => !c.exhausted).forEach(c => heroDmg(s, it.pl, c.uid, 2, 'Frost')) };
delete CARD_ISSUES[20052];

// 20077 Vicious Strike: Your hero deals 3 melee damage to target ally with cost 4 or less.
FX[20077] = { slots: (s, pid) => [{ label: tr('Ziel-Ally (Kosten 4 oder weniger)'), cands: targetCands(s, pid, { ally: true, filter: c => (c.cost || 0) <= 4 }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) <= 4) heroDmg(s, it.pl, t.uid, 3, 'Melee'); } };
delete CARD_ISSUES[20077];

// 20041 Explosive Hunt: Your hero deals 8 fire damage to target Demon, Dragonkin, or Elemental ally.
FX[20041] = { slots: (s, pid) => [{ label: tr('Ziel-Ally (Demon, Dragonkin oder Elemental)'), cands: targetCands(s, pid, { ally: true, filter: c => isDemon8(s, c) || isDk21(c) || isElemental20(c) }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t && (isDemon8(s, t) || isDk21(t) || isElemental20(t))) heroDmg(s, it.pl, t.uid, 8, 'Fire'); } };
delete CARD_ISSUES[20041];

// 20064 Holy Blaze: Your hero deals 4 unpreventable holy damage to each of up to two target allies.
FX[20064] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziel-Allies'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 2, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) heroDmg(s, it.pl, u, 4, 'Holy', { unprev: true }); }) };
delete CARD_ISSUES[20064];

// 20034 Tears of Aessina: Your hero heals 2 damage from each of up to two target heroes and/or allies.
FX[20034] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziele'), cands: targetCands(s, pid, { char: true }), min: 0, max: 2, harm: false }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) heroHeal(s, it.pl, u, 2); }) };
delete CARD_ISSUES[20034];

// 20095 Demoralizing Strike: Target ally or weapon has -3 ATK this turn.
FX[20095] = { slots: (s, pid) => [{ label: tr('Ziel-Ally oder -Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: -3, turn: s.turn }); } };
delete CARD_ISSUES[20095];

// 20050 Glaciate: Target opposing ally can't attack this turn. Draw a card.
FX[20050] = { slots: (s, pid) => [{ label: tr('Gegnerischer Ally'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'cantAttack', turn: s.turn }); drawCards(s, me(s, it.pl), 1); } } };
delete CARD_ISSUES[20050];

// 20075 Swindle: Ready target opposing equipment, then gain control of it until end of turn.
FX[20075] = { slots: (s, pid) => [{ label: tr('Gegnerische Ausrüstung'), cands: targetCands(s, pid, { equipment: true, side: 'enemy' }), harm: false }],
    resolve: (s, it) => {
        const t = T1(s, it); if (!t) return;
        readyCard(s, t);
        const l = locate(s, t.uid); if (!l || l.zone !== 'equip') return;
        const fromPid = l.pid, toPid = it.pl; if (fromPid === toPid) return;
        const from = getPlayer(s, fromPid), to = getPlayer(s, toPid);
        const arrFrom = from.hero.weapons.includes(t) ? from.hero.weapons : from.hero.armors;
        const idx = arrFrom.indexOf(t); if (idx < 0) return;
        arrFrom.splice(idx, 1);
        const arrTo = (t.type === 'Weapon') ? to.hero.weapons : to.hero.armors;
        arrTo.push(t);
        t.swindleFrom = fromPid; t.swindleTurn = s.turn;
    } };
onEvt('endOfTurn', (s, d) => {
    for (const pid of allPl(s).map(p => p.id)) {
        const p = getPlayer(s, pid);
        for (const arr of [p.hero.weapons, p.hero.armors]) {
            for (let i = arr.length - 1; i >= 0; i--) {
                const c = arr[i];
                if (c && c.swindleFrom && c.swindleFrom !== pid && c.swindleTurn === s.turn) {
                    const owner = getPlayer(s, c.swindleFrom);
                    const targetArr = (c.type === 'Weapon') ? owner.hero.weapons : owner.hero.armors;
                    arr.splice(i, 1);
                    targetArr.push(c);
                    delete c.swindleFrom; delete c.swindleTurn;
                }
            }
        }
    }
});
delete CARD_ISSUES[20075];

// 20099 Shockwave: Put target ally on top of its owner's deck. Your hero deals melee damage equal to that ally's cost to its controller's hero.
FX[20099] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = t.cost || 0; const ctrl = ctrlOf(s, t); if (leavePlay(s, t, 'deckTop')) { if (ctrl && n > 0) heroDmg(s, it.pl, heroOf(s, ctrl).uid, n, 'Melee'); } } };
delete CARD_ISSUES[20099];

// 20079 Cleanse Spirit: Destroy target ability. If you do, your hero heals 3 damage from target hero or ally.
FX[20079] = { slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true },
        { label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, { char: true }), harm: false }],
    resolve: (s, it) => { const ab = T(it, 0)[0], ch = T(it, 1)[0]; const c = ab && findCharacter(s, ab); if (c && destroy(s, c)) { if (ch && findCharacter(s, ch)) heroHeal(s, it.pl, ch, 3); } } };
delete CARD_ISSUES[20079];

// 20070 Break Steel: Destroy target exhausted equipment. If you do, your hero deals 2 melee damage to its controller's hero.
FX[20070] = { slots: (s, pid) => [{ label: tr('Ziel-Ausrüstung (erschöpft)'), cands: targetCands(s, pid, { equipment: true, exhausted: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const ctrl = ctrlOf(s, t); if (destroy(s, t)) { if (ctrl) heroDmg(s, it.pl, heroOf(s, ctrl).uid, 2, 'Melee'); } } };
delete CARD_ISSUES[20070];

// 20068 Psychic Melt: Target opponent chooses and destroys an ally he controls.
FX[20068] = { modes: (s, pid) => foePids(s, pid).map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: ownAllies20(s, o).length })), resolve: (s, it) => {
        const opp = me(s, it.mode); const allies = opp ? ownAllies20(s, opp.id).map(a => a.uid) : [];
        if (!allies.length) return;
        mustPick(s, opp.id, tr('Psychic Melt: Welchen Ally zerstören?'), 'Psychic Melt', allies, '20068:do', { pid: it.pl });
    },
    k: { do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c); } } };
delete CARD_ISSUES[20068];

// 20058 Hammer of Retribution: Exhaust up to three target heroes and/or allies.
FX[20058] = { slots: (s, pid) => [{ label: tr('Bis zu drei Ziele'), cands: targetCands(s, pid, { char: true }), min: 0, max: 3, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { const c = findCharacter(s, u); if (c) exhaust(s, c); }) };
delete CARD_ISSUES[20058];

// 20093 Void Rip: Remove target ally from the game.
FX[20093] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t) removeFromGame(s, t); } };
delete CARD_ISSUES[20093];

// 20102 Frozen Frenzy: Allies you control have Assault 6 this turn.
FX[20102] = { resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'assault', v: 6, turn: s.turn })) };
delete CARD_ISSUES[20102];

// 20083 Primal Strike: Target ally or weapon has +3 ATK this turn.
FX[20083] = { slots: (s, pid) => [{ label: tr('Ziel-Ally oder -Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 3, turn: s.turn }); } };
delete CARD_ISSUES[20083];

// 20031 Fierce Cat Form: Target ally has Assault 2 this turn. Ongoing: Your hero has Assault 1.
FX[20031] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 2, turn: s.turn }); },
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 : 0 } };
delete CARD_ISSUES[20031];

// 20061 Word of Glory: Ongoing: Your hero has Protector and Mend 1.
FX[20061] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && c.uid === heroOf(s, sp).uid,
        mend: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 : 0 } };
delete CARD_ISSUES[20061];

// 20082 Inferno Totem: Ongoing: At the start of your turn, this Totem deals 4 fire damage to target opposing hero.
FX[20082] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20082, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Inferno Totem: 4 Feuerschaden an gegnerischen Helden'), 'Inferno Totem', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '20082:do', a),
        do: (s, a, v) => { const c = findCharacter(s, a.uid); const t = v && findCharacter(s, v); if (c && t) dealDamage(s, { src: c.uid, tgt: t.uid, amt: 4, dt: 'Fire' }); } } };
delete CARD_ISSUES[20082];

// 20037 Wild Mushroom: Ongoing: enters play with three fungus counters; at start of turn remove one; if none remain, destroy and deal 5 nature damage (+5 per other Wild Mushroom you control) to target hero.
FX[20037] = { enterCounters: { fungus: 3 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20037, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => {
            const c = findCharacter(s, a.uid); if (!c) return;
            removeCounter(s, c, 'fungus', 1);
            if (((c.counters || {}).fungus || 0) > 0) return;
            const ctrl = ctrlOf(s, c) || a.pid;
            if (!destroy(s, c)) return;
            const others = (me(s, ctrl).ongoing || []).filter(o => o.id === 20037).length;
            const amt = 5 + 5 * others;
            mustPick(s, ctrl, tr`Wild Mushroom: ${amt} Naturschaden an Ziel-Held`, 'Wild Mushroom', targetCands(s, ctrl, { hero: true }), '20037:do', { ...a, pid: ctrl, amt });
        },
        do: (s, a, v) => { if (v && (a.amt || 0) > 0) heroDmg(s, a.pid, v, a.amt, 'Nature'); } } };
delete CARD_ISSUES[20037];

// ==== JOB D ====
// Favor-Zyklus: gemeinsamer Baustein
function favor21(id, run) {
    DESTROY_PRE.push((s, c) => {
        if (!isAllyLike(c)) return;
        for (const p of allPl(s)) for (const o of [...p.ongoing]) {
            if (o.id === id && o.attachedTo === c.uid && active(s, o)) {
                const pid = ctrlOf(s, o);
                pushTrig(s, pid, id, [{ op: 'trig', id, k: 'destroyed', a: { pid } }]);
            }
        }
    });
    return {
        slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true, filter: c => friendOf(s, c, pid) }), harm: false }],
        resolve: attachTo16,
        aura: { assault: (s, src, sp, c) => !!src.attachedTo && c.uid === src.attachedTo ? 2 : 0 },
        k: { destroyed: (s, a) => run(s, a) }
    };
}

// 20047 Favor of the Arcane: "Attach to target friendly ally. ... When attached ally is destroyed, draw a card."
FX[20047] = favor21(20047, (s, a) => drawCards(s, me(s, a.pid), 1));
delete CARD_ISSUES[20047];

// 20030 Favor of Nature: "... put two 1 [Melee] / 1 [Health] Treant ally tokens into play."
FX[20030] = favor21(20030, (s, a) => tok21(s, a.pid, 'treant', 2));
delete CARD_ISSUES[20030];

// 20071 Favor of Mischief: "... target opponent discards a card."
FX[20071] = favor21(20071, (s, a) => {
    const opps = foePids(s, a.pid);
    if (opps.length <= 1) {
        const o = opps[0]; if (o != null) q(s, { op: 'call', k: 'E:discard', a: { pid: o, n: 1, src: 'Favor of Mischief' } });
    } else {
        ask(s, { pid: a.pid, prompt: tr('Favor of Mischief: Welcher Gegner wirft ab?'), src: 'Favor of Mischief', opts: opps.map(o => ({ label: me(s, o).hero.name, v: o, plV: 1, ai: partyOf(me(s, o)).length })), k: '20071:opp', a: {} });
    }
});
FX[20071].k.opp = (s, a, v) => { if (v != null) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Favor of Mischief' } }); };
delete CARD_ISSUES[20071];

// 20024 Favor of Undeath: "... target opposing ally has -1 [Health] this turn."
FX[20024] = favor21(20024, (s, a) => mustPick(s, a.pid, tr('Gegnerischer Ally'), 'Favor of Undeath', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '20024:do', a));
FX[20024].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'hp', v: -1, turn: s.turn }); };
delete CARD_ISSUES[20024];

// 20062 Favor of Spirit: "... you may destroy target ability."
FX[20062] = favor21(20062, (s, a) => mayPick(s, a.pid, tr('Ziel-Fähigkeit'), 'Favor of Spirit', targetCands(s, a.pid, { ability: true }), '20062:do', a));
FX[20062].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); };
delete CARD_ISSUES[20062];

// 20097 Favor of Steel: "... you may destroy target equipment."
FX[20097] = favor21(20097, (s, a) => mayPick(s, a.pid, tr('Ziel-Ausrüstung'), 'Favor of Steel', targetCands(s, a.pid, { equipment: true }), '20097:do', a));
FX[20097].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); };
delete CARD_ISSUES[20097];

// 20088 Favor of the Nether: "... your hero deals 1 fire damage to each opposing hero and ally."
FX[20088] = favor21(20088, (s, a) => opposingChars(s, a.pid).forEach(c => heroDmg(s, a.pid, c.uid, 1, 'Fire')));
delete CARD_ISSUES[20088];

// 20042 Favor of the Hunt: "... your hero deals 2 fire damage to target hero or ally."
FX[20042] = favor21(20042, (s, a) => mustPick(s, a.pid, tr('Ziel'), 'Favor of the Hunt', targetCands(s, a.pid, { char: true }), '20042:do', a));
FX[20042].k.do = (s, a, v) => { if (v) heroDmg(s, a.pid, v, 2, 'Fire'); };
delete CARD_ISSUES[20042];

// 20080 Favor of the Elements: "... your hero deals 3 fire damage to target hero."
FX[20080] = favor21(20080, (s, a) => mustPick(s, a.pid, tr('Ziel-Held'), 'Favor of the Elements', targetCands(s, a.pid, { hero: true }), '20080:do', a));
FX[20080].k.do = (s, a, v) => { if (v) heroDmg(s, a.pid, v, 3, 'Fire'); };
delete CARD_ISSUES[20080];

// 20056 Favor of the Light: "... your hero heals 5 damage from target hero or ally."
FX[20056] = favor21(20056, (s, a) => mustPick(s, a.pid, tr('Ziel'), 'Favor of the Light', targetCands(s, a.pid, { char: true }), '20056:do', a));
FX[20056].k.do = (s, a, v) => { if (v) heroHeal(s, a.pid, v, 5); };
delete CARD_ISSUES[20056];

// 20025 Frozen Core: "Attach to target ally. Ongoing: Attached ally has -2 / -2."
FX[20025] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: attachTo16, aura: attachAura(-2, -2) };
delete CARD_ISSUES[20025];

// 20096 Executioner's Mark: "Attach to target ally. Ongoing: When attached ally is dealt damage, destroy it."
FX[20096] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: attachTo16,
    on: { dmg: (s, c, d) => { if (c.attachedTo && d.tgt === c.attachedTo && d.amt > 0) trig(s, { id: 20096, k: 'destroy', a: { uid: c.attachedTo } }); } },
    k: { destroy: (s, a) => { const t = findCharacter(s, a.uid); if (t) destroy(s, t); } } };
delete CARD_ISSUES[20096];

// 20089 Fel Immolation: "Attach to target hero, and your hero deals 2 fire damage to it. Ongoing: At the start of your turn, your hero deals 2 fire damage to attached hero."
FX[20089] = fxMix({ slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { attachTo16(s, it); const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Fire'); } }, attachTick16(20089, 2, 'Fire'));
delete CARD_ISSUES[20089];

// 20022 Black Death: "Attach to target opposing hero. Ongoing: At the start of your turn, your hero deals 1 shadow damage to attached hero, or 2 if there are no allies in its party."
FX[20022] = { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 20022, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); const h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h) return; const n = alliesOf(me(s, ctrlOf(s, h))).length === 0 ? 2 : 1; heroDmg(s, a.pid, h.uid, n, 'Shadow', { abilityId: 20022, abilityUid: a.uid }); } } };
delete CARD_ISSUES[20022];

// 20049 Flame Orb: "Attach to target opposing hero. Ongoing: At the start of your turn, add an ember counter to this ability, and your hero deals 1 fire damage to attached hero. Then, you may destroy this ability. If you do, your hero deals 1 fire damage to target hero or ally for each ember counter that was on this ability."
FX[20049] = { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 20049, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => {
            const c = findCharacter(s, a.uid); if (!c || !c.attachedTo) return;
            addCounter(s, c, 'ember', 1);
            const h = findCharacter(s, c.attachedTo); if (h) heroDmg(s, a.pid, h.uid, 1, 'Fire', { abilityId: 20049, abilityUid: a.uid });
            const n = (c.counters && c.counters.ember) || 0;
            yesNo(s, a.pid, tr`Flame Orb: zerstören und ${n} Feuerschaden?`, 'Flame Orb', '20049:destroy', a, n > 0);
        },
        destroy: (s, a, v) => {
            if (!v) return;
            const c = findCharacter(s, a.uid); if (!c) return;
            const n = (c.counters && c.counters.ember) || 0;
            if (!destroy(s, c)) return;
            mustPick(s, a.pid, tr('Ziel'), 'Flame Orb', targetCands(s, a.pid, { char: true }), '20049:dmg', { pid: a.pid, n });
        },
        dmg: (s, a, v) => { if (v && a.n > 0) heroDmg(s, a.pid, v, a.n, 'Fire'); } } };
delete CARD_ISSUES[20049];

// 20145 Kyroth Steelspite: "Opponents can't strike with weapons."
FX[20145] = {};
STRIKE_BLOCK.push((s, pid) => allPl(s).some(p => alliesOf(p).some(a => a.id === 20145 && active(s, a) && isFoePid(s, ctrlOf(s, a), pid))));
delete CARD_ISSUES[20145];

// 20193 Claws of Torment: "Your hero has Dual Wield."
FX[20193] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && heroIs20(s, sp, c) } };
delete CARD_ISSUES[20193];

// 20189 Axe of the Eclipse: "This weapon has +2 ATK while an opponent controls more allies than you."
// "while an opponent controls more allies than you"
const foeMoreAllies21 = (s, pid) => foePids(s, pid).some(o => ownAllies20(s, o).length > ownAllies20(s, pid).length);
FX[20189] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid && foeMoreAllies21(s, sp) ? 2 : 0 } };
delete CARD_ISSUES[20189];

// 20137 Gavin Haverston: "This ally has Ferocity and Long-Range while an opponent controls more allies than you."
FX[20137] = { aura: { kw: (s, src, sp, c, k) => (k === 'ferocity' || k === 'longRange') && c.uid === src.uid && foeMoreAllies21(s, sp) } };
delete CARD_ISSUES[20137];

// 20136 Flamebringer Gaxix: "This ally has +2 / +2 while you control another [Fire] card."
FX[20136] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && cardsInPlayOf(s, me(s, sp)).some(x => x.uid !== src.uid && ctrlOf(s, x) === sp && dtCard20(x, 'Fire')) ? 2 : 0,
    hp: (s, src, sp, c) => c.uid === src.uid && cardsInPlayOf(s, me(s, sp)).some(x => x.uid !== src.uid && ctrlOf(s, x) === sp && dtCard20(x, 'Fire')) ? 2 : 0 } };
delete CARD_ISSUES[20136];

// 20154 Obsidia: "This ally has +1 / +1 for each other Black and Twilight Dragonkin you control."
FX[20154] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? ownChars20(s, sp, a => a.uid !== src.uid && (dkIs21(s, a, 'Black') || dkIs21(s, a, 'Twilight'))).length : 0,
    hp: (s, src, sp, c) => c.uid === src.uid ? ownChars20(s, sp, a => a.uid !== src.uid && (dkIs21(s, a, 'Black') || dkIs21(s, a, 'Twilight'))).length : 0 } };
delete CARD_ISSUES[20154];

// 20166 Caelestrasz: "Allies you control have +1 / +1 for each Red Dragonkin you control."
FX[20166] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? ownDk21(s, sp, 'Red').length : 0,
    hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? ownDk21(s, sp, 'Red').length : 0 } };
delete CARD_ISSUES[20166];

// 20195 Crul'korak, the Lightning's Arc: "[Nature] allies you control have Assault X, where X is the ATK of this weapon."
FX[20195] = { aura: { assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && c.atkType === 'Nature' ? weaponAtk(s, src, {}) : 0 } };
delete CARD_ISSUES[20195];

// 20057 Guardian of Ancient Kings: Holy/Protection/Retribution abilities
FX[20057] = { aura: { mend: (s, src, sp, c) => c.uid === src.uid && abilitiesCtrl20(s, sp).some(a => a.school === 'Holy') ? 2 : 0,
    kw: (s, src, sp, c, k) => k === 'protector' && c.uid === src.uid && abilitiesCtrl20(s, sp).some(a => a.school === 'Protection'),
    assault: (s, src, sp, c) => c.uid === src.uid && abilitiesCtrl20(s, sp).some(a => a.school === 'Retribution') ? 2 : 0 } };
delete CARD_ISSUES[20057];

// ==== JOB E ====

// Tracking: Allies that dealt damage this turn (für The Maw of Iso'rath)
onEvt('dmg', (s, d) => {
    if (!(d.amt > 0)) return;
    const src = d.src && findCharacter(s, d.src);
    if (!src || !isAllyLike(src)) return;
    const pid = ctrlOf(s, src);
    if (!pid) return;
    const m = s.maw21 = (s.maw21 && s.maw21.turn === s.turn) ? s.maw21 : { turn: s.turn, allies: {} };
    const r = m.allies[pid] = m.allies[pid] || {};
    r[src.uid] = true;
});
const mawAllies21 = (s, pid) => (s.maw21 && s.maw21.turn === s.turn && s.maw21.allies[pid]) ? Object.keys(s.maw21.allies[pid]).length : 0;

// Tracking: [Fire]/[Frost]/[Melee]/[Nature] ally entered play this turn (Mercy for the Bound)
onEvt('allyEnters', (s, d) => {
    const c = findCharacter(s, d.uid);
    if (!c || !isAllyLike(c)) return;
    const pid = d.pid || ctrlOf(s, c);
    if (!pid) return;
    if (!['Fire','Frost','Melee','Nature'].includes(c.atkType)) return;
    const m = s.mercy21 = (s.mercy21 && s.mercy21.turn === s.turn) ? s.mercy21 : { turn: s.turn, pids: {} };
    m.pids[pid] = true;
});
const mercy21 = (s, pid) => !!(s.mercy21 && s.mercy21.turn === s.turn && s.mercy21.pids[pid]);

// Volatile Thunderstick
FX[20204] = { on: { strike: (s, c, d, pid) => {
    if (d.pid !== pid) return;
    if (!active(s, c)) return;
    const w = findCharacter(s, d.weapon);
    if (!w || w.slot !== 'Ranged') return;
    trig(s, { id: 20204, k: 'go', a: { pid, uid: c.uid } });
} }, k: { go: (s, a) => {
    const c = findCharacter(s, a.uid); if (!c) return;
    const tCands = targetCands(s, a.pid, { char: true });
    if (!tCands.length) return;
    mustPick(s, a.pid, tr('Volatile Thunderstick: 1 Naturschaden an Ziel'), 'Volatile Thunderstick', tCands, '20204:do', a);
}, do: (s, a, v) => {
    const t = v && findCharacter(s, v); if (t) heroDmg(s, a.pid, t.uid, 1, 'Nature', { ability: false });
} } };

// Cookie's Stirring Rod
// Cookie's Stirring Rod: "Long-Range <p> When your hero deals damage with this weapon, reveal the top card of your deck. If it's an [Arcane] card, put it into your hand."
FX[20194] = { on: { dmg: (s, c, d, pid) => { if (d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid)) trig(s, { id: 20194, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1], cd = CARDS[id];
        L(s, tr`👁 ${p.hero.name} deckt auf: ${cd.name}`, '', a.pid); const arc = dtCard20(cd, 'Arcane'); fxReveal(s, a.pid, id, "Cookie's Stirring Rod", 'reveal', { to: arc ? 'hand' : 'deck' });
        if (deckRevealedTop(s, a.pid, 1, "Cookie's Stirring Rod", { k: '20194:put', a })) return; FX[20194].k.put(s, { ...a, ids: [id] }); },
    put: (s, a) => { const p = me(s, a.pid), id = a.ids[0]; if (id && dtCard20(CARDS[id], 'Arcane')) { p.deck.pop(); p.hand.push(makeCardInst(id, false, p.deckOwner || a.pid)); } } } };   // nach Warp: Karte weg
FX[20130] = fxMix(TIM16, { powers: [actPow('azizi', tr('Ziel-Ally mit Kosten 4 oder weniger erschöpfen'), { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true, filter: c => (c.cost || 0) <= 4 }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } })] });

FX[20148] = fxMix(TIM16, { powers: [actPow('vaxxod', tr('2 Schattenschaden an Ziel-Ally und sich selbst'), { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); const src = findCharacter(s, it.src); if (!t || !src) return; dealDamage(s, { src: it.src, tgt: t.uid, amt: 2, dt: 'Shadow' }); dealDamage(s, { src: it.src, tgt: it.src, amt: 2, dt: 'Shadow' }); } })] });

FX[20133] = fxMix(TIM16, { powers: [{ key: 'molotov', label: tr('Anderen Ally zerstören: Feuerschaden = dessen Kosten'), act: true,
    canUse: (s, pid, src) => ownAllies20(s, pid).filter(a => a.uid !== src.uid).length > 0 || tr('Kein anderer Ally'),
    payExtra: (s, it) => { const l = ownAllies20(s, it.pl).filter(a => a.uid !== it.src); ask(s, { pid: it.pl, prompt: tr('Commander Molotov: Welchen eigenen Ally zerstören?'), src: 'Commander Molotov', opts: l.map(a => ({ label: a.name, v: a.uid, ai: -cardValue(s, a) })), k: 'E:molotovDestroy21', a: {} }); },
    slots: (s, pid) => [{ label: tr('Ziel-Held oder -Ally'), cands: targetCands(s, pid, { char: true }), harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (!t || !findCharacter(s, it.src)) return; const cost = (it.extra && it.extra.destroyedCost) || 0; if (cost > 0) dealDamage(s, { src: it.src, tgt: t, amt: cost, dt: 'Fire' }); } }] });
EK.molotovDestroy21 = (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Kein Ally')); const it = s.chainPrep; if (it) { it.extra = it.extra || {}; it.extra.destroyedCost = c.cost || 0; } destroy(s, c, { cause: 'cost' }); finishPrep(s); };

// Sinestra
FX[20160] = { powers: [{ key: 'sinestra', myTurn: true, label: tr('Andere eigene Nicht-Token-Karte zerstören: zwei Twilight Dragonkin Tokens'),
    canUse: (s, pid, src) => ownOther20(s, pid, src.uid).filter(uid => { const c = findCharacter(s, uid); return c && !c.isToken && (c.type === 'Ability' || isAllyLike(c) || isEquip(c)); }).length > 0 || tr('Keine eigene non-token Fähigkeit, Ally oder Ausrüstung'),
    payExtra: (s, it) => { const l = ownOther20(s, it.pl, it.src).filter(uid => { const c = findCharacter(s, uid); return c && !c.isToken && (c.type === 'Ability' || isAllyLike(c) || isEquip(c)); }); ask(s, { pid: it.pl, prompt: tr('Sinestra: Welche eigene Fähigkeit, Ally oder Ausrüstung zerstören?'), src: 'Sinestra', opts: l.map(uid => { const c = findCharacter(s, uid); return { label: c.name, v: uid, ai: -cardValue(s, c) }; }), k: 'E:destroyCost12', a: {} }); },
    resolve: (s, it) => { if (findCharacter(s, it.src)) tok21(s, it.pl, 'twiFero', 2); } }] };

// Double Attack Handguards
FX[20179] = { powers: [actPow('handguards', tr('Ziel-Ally erhält Assault = seine ATK'), { cost: 3, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: atkOf(s, t), turn: s.turn }); } })] };

// Elementium Poleaxe
FX[20198] = { powers: [actPow('poleaxe', tr('Held erhält Assault 1 je Token-Ally'), { resolve: (s, it) => { const n = ownAllies20(s, it.pl, c => !!c.isToken).length; if (n) addTM(heroOf(s, it.pl), { k: 'assault', v: n, turn: s.turn }); } })] };

// Blade of the Burning Sun
FX[20190] = { powers: [actPow('burningSun', tr('Oberste Karte aufdecken: Allies erhalten Assault X'), { exhaustHero: true, resolve: (s, it) => {
    const p = me(s, it.pl); if (!p.deck.length) return;
    const id = p.deck[p.deck.length - 1];
    L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id] ? CARDS[id].name : id}`, '', it.pl);
    if (deckRevealedTop(s, it.pl, 1, 'Blade of the Burning Sun', { k: '20190:chk', a: { pl: it.pl, id } })) return; FX[20190].k.chk(s, { pl: it.pl, id }); } })],
    k: { chk: (s, it) => {   // aufgedeckte Karte (auch nach Warp)
    const cd = CARDS[it.id];
    const fire = !!cd && ((isAllyCard(cd) && cd.atkType === 'Fire') || (isEquip(cd) && (cd.dmgType === 'Fire' || cd.atkType === 'Fire')));
    if (fire && cd.cost) {
        ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'assault', v: cd.cost, turn: s.turn }));
    }
} } };

// Heirloom stash allies
FX[20113] = heirloom16(20113);
FX[20144] = heirloom16(20144);

// Heirloom armors
FX[20181] = fxMix({ powers: [actPow('polishedHelm', tr('Eigene Allies erhalten Assault 3'), { canUse: (s, pid, src) => heirlooms16(src) >= 3 || tr('Braucht 3 heirloom counter'), resolve: (s, it) => { if (heirlooms16(findCharacter(s, it.src)) >= 3) ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'assault', v: 3, turn: s.turn })); } })] }, heirloom16(20181));

FX[20185] = fxMix({ powers: [actPow('tatteredMask', tr('Oberste drei Karten: eine auf die Hand'), { canUse: (s, pid, src) => heirlooms16(src) >= 3 || tr('Braucht 3 heirloom counter'), resolve: (s, it) => {
    const p = me(s, it.pl); const top = topN16(p, 3); if (!top.length) return;
    L(s, tr`👁 ${p.hero.name} deckt auf: ${top.map(x => CARDS[x].name).join(', ')}`, '', it.pl);
    fxReveal(s, it.pl, top, CARDS[20185].name, 'reveal', { skip: it.pl });
    if (top.length === 1) { p.deck.pop(); p.hand.push(makeCardInst(top[0], false, p.deckOwner || it.pl)); return; }
    ask(s, { pid: it.pl, prompt: tr`${CARDS[20185].name}: Welche Karte auf die Hand?`, src: CARDS[20185].name, show: top, opts: top.map((x, i) => ({ label: CARDS[x].name, v: i, card: x, ai: CARDS[x].cost || 0 })), k: '20185:pick', a: { pid: it.pl, n: top.length } });
} })] }, heirloom16(20185));
FX[20185].k = { pick: (s, a, v) => { const p = me(s, a.pid); const ids = p.deck.splice(p.deck.length - a.n, a.n).reverse(); const keep = v >= 0 ? ids[v] : null; if (keep !== null && keep !== undefined) p.hand.push(makeCardInst(keep, false, p.deckOwner || a.pid)); p.deck.unshift(...ids.filter((x, i) => i !== v)); } };

FX[20184] = fxMix({ powers: [actPow('berserkerHelm', tr('Bis zu drei eigene Karten bereit machen'), { canUse: (s, pid, src) => heirlooms16(src) >= 3 || tr('Braucht 3 heirloom counter'),
    slots: (s, pid, card) => [{ label: tr('Eigene Karten'), cands: [...targetCands(s, pid, { char: true, ability: true, equipment: true, filter: c => c.uid !== (card && card.uid) && ctrlOf(s, c) === pid }), ...me(s, pid).resources.map(r => r.card.uid)], min: 0, max: 3, harm: false }],
    resolve: (s, it) => T(it).forEach(u => { const l = locate(s, u); if (l && l.zone === 'resource') { l.res.exhausted = false; return; } const c = findCharacter(s, u); if (c) readyCard(s, c); }) })] }, heirloom16(20184));

FX[20183] = fxMix({ powers: [actPow('shadowcraftCap', tr('3 Naturschaden an Ziel'), { myTurn: true, canUse: (s, pid, src) => heirlooms16(src) >= 3 || tr('Braucht 3 heirloom counter'),
    slots: slotChar(tr('Ziel-Held oder -Ally'), true),
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Nature', { ability: false }); } })] }, heirloom16(20183));

// Twilight Citadel location
FX[20220] = { powers: [actPow('twiCitadel', tr('Twilight Dragonkin Token ins Spiel'), { cost: 1, myTurn: true, resolve: (s, it) => tok21(s, it.pl, 'twi', 1) })] };

// Quests
FX[20212] = { questCond: (s, pid) => dealtDt20(s, pid, 'Fire') ? null : tr('Ein eigener Held oder Ally muss in diesem Zug Feuerschaden zugefügt haben'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };

FX[20214] = { questCond: (s, pid) => mawAllies21(s, pid) >= 3 ? null : tr('Drei oder mehr eigene Allies müssen in diesem Zug Schaden zugefügt haben'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };

FX[20215] = { questCond: (s, pid) => {
    if (s.activePlayer !== pid) return tr('Nur in deinem Zug');
    if (!mercy21(s, pid)) return tr('Kein passender Ally ist in diesem Zug ins Spiel gekommen');
    return null;
}, reward: (s, pid) => drawCards(s, me(s, pid), 1) };

FX[20207] = { questCond: (s, pid) => {
    if (s.activePlayer !== pid) return tr('Nur in deinem Zug');
    if (!destroyedThisTurn21(s)) return tr('In diesem Zug muss eine Fähigkeit, ein Ally oder eine Ausrüstung zerstört worden sein');
    return null;
}, reward: (s, pid) => drawCards(s, me(s, pid), 1) };

FX[20217] = { questCond: (s, pid) => s.activePlayer !== pid ? tr('Nur in deinem Zug') : ownAAE21(s, pid).length ? null : tr('Du brauchst eine eigene Fähigkeit, einen Ally oder eine Ausrüstung'),
    questExtra: (s, pid) => mustPick(s, pid, tr('Twilight Extermination: eigene Fähigkeit, Ally oder Ausrüstung zerstören'), 'Twilight Extermination', ownAAE21(s, pid), '20217:pay', { pid }, u => { const c = findCharacter(s, u); return c ? (c.isToken ? 3 : 0) - cardValue(s, c) : 0; }),
    reward: (s, pid) => drawCards(s, me(s, pid), 1),
    k: { pay: (s, a, u) => { const c = u && findCharacter(s, u); if (c) destroy(s, c, { cause: 'cost' }); q(s, { op: 'call', k: 'E:questPay', a: {} }); } } };

FX[20218] = { questCond: myTurnQ12, reward: (s, pid) => {
    const opps = foePids(s, pid);
    if (opps.length <= 1) q(s, { op: 'call', k: 'E:unbindingLook21', a: { pid, opp: opps[0] || oppPid(s, pid) } });
    else ask(s, { pid, prompt: tr('Unbinding: Welcher Gegner?'), src: 'Unbinding', opts: opps.map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: 1 })), k: 'E:unbindingLook21', a: { pid } });
} };
EK.unbindingLook21 = (s, a, v) => { const opp = a.opp || v, p = opp && me(s, opp); if (!p || !p.deck.length) return; const id = p.deck[p.deck.length - 1];
    L(s, tr`👁 ${me(s, a.pid).hero.name} sieht sich die oberste Karte von ${p.hero.name} an.`, '', a.pid);
    ask(s, { pid: a.pid, prompt: tr`Unbinding: ${CARDS[id].name} aus dem Spiel entfernen?`, src: 'Unbinding', show: [id], opts: [{ label: tr('Entfernen'), v: 1, ai: 1 + (CARDS[id].cost || 0) / 10 }, { label: tr('Liegen lassen'), v: 0, ai: 0.5 }], k: 'E:unbindingRemove21', a: { pid: a.pid, opp, id } }); };
EK.unbindingRemove21 = (s, a, v) => { if (!v) return; const p = me(s, a.opp); if (!deckN(s, p) || p.deck[p.deck.length - 1] !== a.id) return; p.deck.pop(); p.removed.push(makeCardInst(a.id, false, p.deckOwner || a.opp)); L(s, tr`${CARDS[a.id].name} wird aus dem Spiel entfernt.`, '', a.pid); };
FX[20210] = { questCond: myTurnQ12, reward: (s, pid) => mustPick(s, pid, tr('Far from the Nest: Ally mit Kosten 3 oder weniger aus dem Friedhof ins Spiel'), 'Far from the Nest', gyCands(s, pid, c => isAllyCard(CARDS[c.id]) && (c.cost || 0) <= 3), '20210:do', { pid }, u => (gyCard(s, u) || {}).c.cost || 0) };
FX[20210].k = { do: (s, a, v) => { const l = v && gyCard(s, v); if (l) fromGyToPlay(s, v, a.pid); } };

FX[20206] = { questCond: myTurnQ12, reward: (s, pid) => { const l = faceUpResCands(s); if (l.length) pickN15(s, pid, tr('Blackout: bis zu zwei offene Ressourcen (die erste wird verdeckt, die zweite mit Black/Twilight Dragonkin)'), 'Blackout', l, 2, '20206:do', { pid }); },
    k: { do: (s, a, list) => { const [u1, u2] = list || []; if (u1) turnResDown(s, u1); if (u2 && (ownDk21(s, a.pid, 'Black').length || ownDk21(s, a.pid, 'Twilight').length)) turnResDown(s, u2); } } };
FX[20213] = { reward: (s, pid) => mustPick(s, pid, tr('Last of Her Kind: Dragonkin aus dem Friedhof auf die Hand'), 'Last of Her Kind', gyCands(s, pid, c => isDragonkin20(c)), '20213:do', { pid }, u => (gyCard(s, u) || {}).c.cost || 0) };
FX[20213].k = { do: (s, a, v) => { if (v) fromGyToHand(s, v); } };

FX[20211] = reveal5_16(20211, c => dtCard20(c, 'Fire'), tr('Feuer'));

FX[20205] = { questCond: myTurnQ12, questSelfLess: (s, pid) => allPl(s).flatMap(p => [p.hero, ...alliesOf(p)]).filter(c => (c.damage || 0) > 0).length, reward: (s, pid) => drawCards(s, me(s, pid), 1) };

for (const id of [20113,20130,20133,20144,20148,20160,20179,20181,20183,20184,20185,20190,20194,20198,20204,20205,20206,20207,20210,20211,20212,20213,20214,20215,20217,20218,20220]) delete CARD_ISSUES[id];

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
FX[20006] = flip16(20006, 4, { on: { dmg: (s, c, d, pid) => { if (!back16(c) || d.src !== c.uid || !dtHas(d, 'Fire') || !(d.amt > 0) || s.activePlayer !== pid || c.nomak21 === s.turn) return; c.nomak21 = s.turn; trig(s, { id: 20006, k: 'go', a: { pid } }); } },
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

// ---------------------------------------------------------------- Master Hero (CR 301.4), ohne Klassen-Bedingung
// Deathwing the Destroyer: "As an additional cost to play, destroy any number of cards you control. You pay (5) less to play Deathwing for each card destroyed this way. <p> Assault 5 <p> At the start of your turn, target opponent destroys two cards he controls."
// "cards you control" = Karten im Spiel einschließlich Ressourcen (CR 415.8a); der eigene Held wird nicht angeboten (seine Zerstörung = sofortige Niederlage, CR 102.1a).
// Anzahl = X (xRange), Kosten -5 je Karte (selfCost); eine bereite Ressource ist nur wählbar, solange die übrigen bereiten Ressourcen die Kosten noch decken.
const ctrlCards21 = (s, pid) => [...nonHeroCards(s, me(s, pid)).filter(c => ctrlOf(s, c) === pid).map(c => c.uid), ...me(s, pid).resources.map(r => r.card.uid)];
const destroyAny21 = (s, u) => { const l = locate(s, u); if (!l) return false; if (l.zone === 'resource') return destroyResource(s, u) !== false; const c = findCharacter(s, u); return !!c && destroy(s, c); };
const cardAi21 = (s, u) => { const l = locate(s, u) || {}; if (l.zone === 'resource') return l.res.exhausted ? 2 : 1; const c = findCharacter(s, u); return c ? (c.isToken ? 3 : 0) - cardValue(s, c) : 0; };
// X höchstens so groß, dass nach dem Zerstören noch genug bereite Ressourcen für die Kosten bleiben
// "cards you control" schließt den eigenen Helden ein (CR 102.1a: wird er zerstört, verliert sein Spieler sofort) – Held zuletzt zerstören
const dwCards21 = (s, pid) => [...ctrlCards21(s, pid), me(s, pid).hero.uid];
const dwAi21 = (s, u, pid) => u === me(s, pid).hero.uid ? -1000 : cardAi21(s, u);
const dwKill21 = (s, l, pid) => [...l].sort((a, b) => (a === me(s, pid).hero.uid) - (b === me(s, pid).hero.uid)).forEach(u => destroyAny21(s, u));
const dwRange21 = (s, pid, card) => { const p = me(s, pid), all = dwCards21(s, pid), R = getReadyRes(p), E = all.length - p.resources.filter(r => !r.exhausted).length; let lo = -1, hi = 0;
    for (let x = 0; x <= all.length; x++) if (R - Math.max(0, x - E) >= getPlayCost(s, p, card || CARDS[20021], x)) { if (lo < 0) lo = x; hi = x; } return lo < 0 ? { min: 0, max: 0 } : { min: lo, max: hi }; };
FX[20021] = { xRange: (s, pid, card) => dwRange21(s, pid, card), selfCost: (s, pid, card, x) => -5 * (x || 0),
    addCost: (s, it) => { it.extra.dw21 = []; q(s, { op: 'call', k: '20021:pick', a: {} }); },
    assaultN: (s, c) => c.type === 'Hero' ? 5 : 0,
    on: { startOfTurn: (s, c, d, pid) => { if (c.type === 'Hero' && d.pid === pid) trig(s, { id: 20021, k: 'opp', a: { pid } }); } },
    k: { pick: (s) => { const it = s.chainPrep; if (!it) return; const n = it.x || 0, got = it.extra.dw21, p = me(s, it.pl);
            if (got.length >= n) { dwKill21(s, got, it.pl); if (s.gameOver || me(s, it.pl).out) { s.chainPrep = null; return; } finishPrep(s); return; }
            const cost = getPlayCost(s, p, it.card, n), readyLeft = getReadyRes(p) - got.filter(u => { const l = locate(s, u); return l && l.zone === 'resource' && !l.res.exhausted; }).length;
            const l = dwCards21(s, it.pl).filter(u => { if (got.includes(u)) return false; const lc = locate(s, u); return !(lc && lc.zone === 'resource' && !lc.res.exhausted && readyLeft - 1 < cost); });
            if (!l.length) return abortPrep(s, tr('Keine passende Karte'));
            ask(s, { pid: it.pl, prompt: tr`Deathwing the Destroyer: eigene Karte zerstören (${got.length + 1}/${n})`, src: 'Deathwing the Destroyer', opts: l.map(u => ({ label: targetLabel(s, u, it.pl), v: u, ai: dwAi21(s, u, it.pl) })), k: '20021:add', a: {} }); },
        add: (s, a, v) => { const it = s.chainPrep; if (!it || !v) return; it.extra.dw21.push(v); q(s, { op: 'call', k: '20021:pick', a: {} }); },
        opp: (s, a) => { const fo = foePids(s, a.pid); if (fo.length === 1) { q(s, { op: 'call', k: '20021:who', a, v: fo[0] }); return; }
            ask(s, { pid: a.pid, prompt: tr('Deathwing the Destroyer: Welcher Gegner zerstört zwei eigene Karten?'), src: 'Deathwing the Destroyer', opts: fo.map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: ctrlCards21(s, o).length })), k: '20021:who', a }); },
        who: (s, a, o) => { if (o) q(s, { op: 'call', k: '20021:his', a: { pid: o, list: [] } }); },
        his: (s, a) => { const l = dwCards21(s, a.pid).filter(u => !a.list.includes(u));
            if (a.list.length >= 2 || !l.length) { dwKill21(s, a.list, a.pid); return; }
            ask(s, { pid: a.pid, prompt: tr`Deathwing the Destroyer: Welche eigene Karte zerstörst du? (${a.list.length + 1}/2)`, src: 'Deathwing the Destroyer', opts: l.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: dwAi21(s, u, a.pid) })), k: '20021:his2', a }); },
        his2: (s, a, v) => q(s, { op: 'call', k: '20021:his', a: { ...a, list: [...a.list, v] } }) } };
delete CARD_ISSUES[20021];

// ---------------------------------------------------------------- "As an additional cost to play this …, destroy an ability, ally, or equipment you control." (twisted21)
// Twisted Wrath: "… <p> Your hero deals 5 nature damage to target hero."
FX[20035] = { ...twisted21(20035), slots: tgtHero16(tr('Ziel-Held')), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 5, 'Nature'); } };
// Twisted Arcana: "… <p> Draw two cards."
FX[20053] = { ...twisted21(20053), resolve: (s, it) => drawCards(s, me(s, it.pl), 2) };
// Twisted Death Pact: "… <p> Put a 3 [Melee] / 3 [Health] Ghoul ally token into play."
FX[20029] = { ...twisted21(20029), resolve: (s, it) => tok21(s, it.pl, 'ghoul') };
// Twisted Massacre: "… <p> Destroy all exhausted opposing allies."
FX[20076] = { ...twisted21(20076), resolve: (s, it) => opposingChars(s, it.pl, true).filter(c => isExhausted(s, c)).forEach(c => destroy(s, c)) };
// Twisted Light: "… <p> Prevent the next 3 damage that target friendly hero or ally would be dealt this turn. <p> Your hero deals 3 unpreventable holy damage to target opposing hero or ally."
FX[20060] = { ...twisted21(20060), slots: (s, pid) => [{ label: tr('Befreundeter Held oder Ally (nächste 3 Schaden verhindern)'), cands: targetCands(s, pid, { char: true, filter: c => friendOf(s, c, pid) }), harm: false },
        { label: tr('Gegnerischer Held oder Ally (3 Heiligschaden)'), cands: targetCands(s, pid, { char: true, side: 'enemy' }), harm: true }],
    resolve: (s, it) => { const f = T1(s, it, 0); if (f) addTM(f, { k: 'shield', v: 3, turn: s.turn }); const e = T(it, 1)[0]; if (e && findCharacter(s, e)) heroDmg(s, it.pl, e, 3, 'Holy', { unprev: true }); } };
// Twisted Rampage: "… <p> Ready your hero and all Melee weapons you control. Melee weapons you control have +2 ATK, and you pay (2) less to strike with them this turn."
const meleeW21 = (s, pid) => me(s, pid).hero.weapons.filter(w => ctrlOf(s, w) === pid && w.slot === 'Melee');
FX[20101] = { ...twisted21(20101), resolve: (s, it) => { readyCard(s, heroOf(s, it.pl)); const l = meleeW21(s, it.pl); l.forEach(w => { readyCard(s, w); addTM(w, { k: 'atk', v: 2, turn: s.turn }); }); addPE(s, it.pl, { k: 'rampage21', uids: l.map(w => w.uid) }); } };
STRIKE_MODS14.push((s, pid, w) => pes(s, pid, 'rampage21').some(m => m.uids.includes(w.uid)) ? -2 : 0);
// Twisted Fire Nova: "… <p> Your hero deals 7 fire damage divided as you choose to any number of target heroes and/or allies."
FX[20085] = { canPlay: twisted21(20085).canPlay, slots: (s, pid) => [{ label: tr('Ziele (7 Feuerschaden verteilt)'), cands: targetCands(s, pid, { char: true }), min: 1, max: 7, harm: true }],
    addCost: (s, it) => mustPick(s, it.pl, tr('Twisted Fire Nova: eigene Fähigkeit, Ally oder Ausrüstung zerstören'), 'Twisted Fire Nova', ownAAE21(s, it.pl), '20085:pay', {}, u => { const c = findCharacter(s, u); return c ? (c.isToken ? 3 : 0) - cardValue(s, c) : 0; }),
    resolve: (s, it) => T(it).forEach(u => { const n = (it.extra.div || {})[u] || 0; if (n > 0 && findCharacter(s, u)) heroDmg(s, it.pl, u, n, 'Fire'); }),
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v), it = s.chainPrep; if (!c || !it) return abortPrep(s, tr('Keine Karte')); destroy(s, c, { cause: 'cost' }); divideAddCost(() => 7)(s, it); } } };
// Twisted Mind Spike: "… <p> Your hero deals 3 shadow damage to target ally. Then, its controller discards a card."
FX[20069] = { ...twisted21(20069), slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const pid = ctrlOf(s, t); heroDmg(s, it.pl, t.uid, 3, 'Shadow'); if (pid) q(s, { op: 'call', k: 'E:discard', a: { pid, n: 1, src: 'Twisted Mind Spike' } }); } };
// Twisted Infernal: "… <p> Ferocity"
FX[20092] = twisted21(20092);
// Nag the Twisted: "… <p> When this ally enters play, you may destroy target ally or equipment with cost 4 or more."
FX[20045] = fxMix(twisted21(20045), onEnter(20045, 'go'), { k: { go: (s, a) => mayPick(s, a.pid, tr('Nag the Twisted: Ally oder Ausrüstung mit Kosten 4+ zerstören?'), 'Nag the Twisted', targetCands(s, a.pid, { ally: true, equipment: true, filter: c => (c.cost || 0) >= 4 }), 'E:optDestroy', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : 3) } });
[20035, 20053, 20029, 20076, 20060, 20101, 20085, 20069, 20092, 20045].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- "As this … enters play" (engine.js resolveCard: f.asEnters → E:asEntered)
// Shalug'doom, the Axe of Unmaking: "As this weapon enters play, destroy any number of abilities, allies, and/or equipment you control. <p> This weapon enters play with a +1 ATK counter on it for each card destroyed this way."
FX[20202] = { asEnters: (s, it) => q(s, { op: 'call', k: '20202:pick', a: { it, list: [] } }),
    k: { pick: (s, a) => { const l = ownAAE21(s, a.it.pl).filter(u => !a.list.includes(u));
            if (!l.length) { q(s, { op: 'call', k: '20202:do', a }); return; }
            askMany(s, a.it.pl, tr`Shalug'doom: eigene Fähigkeit, Ally oder Ausrüstung zerstören (${a.list.length} gewählt)`, "Shalug'doom, the Axe of Unmaking", l, '20202:add', a, u => { const c = findCharacter(s, u); return c ? (c.isToken ? 2 : -1) - cardValue(s, c) / 4 : 0; }); },
        add: (s, a, v) => { if (!v || v === '__done') { q(s, { op: 'call', k: '20202:do', a }); return; } q(s, { op: 'call', k: '20202:pick', a: { ...a, list: [...a.list, v] } }); },
        do: (s, a) => { let n = 0; a.list.forEach(u => { const c = findCharacter(s, u); if (c && destroy(s, c)) n++; }); q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: n ? { counters: { ...(a.it.card.counters || {}), atk1: n } } : {} } }); } } };
delete CARD_ISSUES[20202];

// ---------------------------------------------------------------- Elementar-Aszendenten: "When this or another [X] card you control is destroyed, … <p> [X] allies you own everywhere have 'Stash: Put a 2 [X] / 1 [Health] <X> Elemental ally token into play.'"
// "this or another": eigene Zerstörung über leave (die Karte ist beim died-Ereignis schon weg), andere über died. [X]-Karte = Schadensart der Karte (dtCard20, Kartendaten).
// Verliehener Stash: STASH_GRANT (cardfx16.js) – gilt, solange der Aszendent im Spiel ist und du ihn kontrollierst ("allies you own everywhere": Allies, deren Besitzer du bist).
const asc21 = (id, dt, tok, k2) => {
    const go = (s, pid) => pushTrig(s, pid, id, [{ op: 'trig', id, k: 'asc', a: { pid } }]);
    return { leave: (s, snap, dest, info) => { if (info && info.destroyed && snap.wasCtrl) go(s, snap.wasCtrl); },
        on: { died: (s, c, d, pid) => { if (d.snap.uid !== c.uid && d.snap.wasCtrl === pid && dtCard20(CARDS[d.snap.id], dt)) go(s, pid); } },
        k: { asc: k2, stash21: (s, a) => tok21(s, a.pid, tok) } };
};
STASH_GRANT.push((s, c, pid) => { if (!c || !isAllyCard(CARDS[c.id] || {}) || (c.owner || pid) !== pid) return [];
    const dt = CARDS[c.id].atkType, src = { Frost: 20171, Fire: 20170, Melee: 20173, Nature: 20172 }[dt]; if (!src) return [];
    const has = nonHeroCards(s, me(s, pid)).some(x => x.id === src && ctrlOf(s, x) === pid && active(s, x)); if (!has) return [];
    return [{ id: src, k: 'stash21', label: tr`${CARDS[TOK21[{ Frost: 'water', Fire: 'fire', Melee: 'earth', Nature: 'air' }[dt]]].name}-Token (${CARDS[src].name})` }]; });
// Feludius: "… [Frost] card … destroyed, you may look at the top card of your deck. If you do, you may put it into your graveyard."
FX[20171] = asc21(20171, 'Frost', 'water', (s, a) => { const p = me(s, a.pid); if (p.deck.length) yesNo(s, a.pid, tr('Feludius: oberste Karte deines Decks ansehen?'), 'Feludius', '20171:look', a, true); });
FX[20171].k.look = (s, a, v) => { const p = me(s, a.pid); if (!v || !p.deck.length) return; const id = p.deck[p.deck.length - 1];
    ask(s, { pid: a.pid, prompt: tr`Feludius: ${CARDS[id].name} in den Friedhof legen?`, src: 'Feludius', show: [id], opts: [{ label: tr('In den Friedhof'), v: 1, ai: (CARDS[id].cost || 0) > 4 ? 1 : 0 }, { label: tr('Oben lassen'), v: 0, ai: 0.5 }], k: '20171:mill', a }); };
FX[20171].k.mill = (s, a, v) => { if (v) millN(s, a.pid, 1); };
// Ignacious: "… [Fire] card … destroyed, you may turn target resource face down."
FX[20170] = asc21(20170, 'Fire', 'fire', (s, a) => mayPick(s, a.pid, tr('Ignacious: Ziel-Ressource verdeckt umdrehen?'), 'Ignacious', faceUpResCands(s), '20170:do', a, u => isFoePid(s, a.pid, locate(s, u).pid) ? 2 : -2));
FX[20170].k.do = (s, a, v) => { if (v) turnResDown(s, v); };
// Terrastra: "… [Melee] card … destroyed, your hero has +1 ATK this turn."
FX[20173] = asc21(20173, 'Melee', 'earth', (s, a) => addTM(heroOf(s, a.pid), { k: 'atk', v: 1, turn: s.turn }));
// Arion: "… [Nature] card … destroyed, your hero may deal 1 nature damage to target hero."
FX[20172] = asc21(20172, 'Nature', 'air', (s, a) => mayPick(s, a.pid, tr('Arion: 1 Naturschaden an Ziel-Held?'), 'Arion', targetCands(s, a.pid, { hero: true }), '20172:do', a));
FX[20172].k.do = (s, a, v) => { if (v) heroDmg(s, a.pid, v, 1, 'Nature', { ability: false }); };
[20171, 20170, 20173, 20172].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Dragonkin-Farben
// Proto-Handler's Gauntlets: "As this armor enters play, choose one of the following: Black, Blue, Bronze, Green, Red, or Twilight. <p> Dragonkin you control are also the chosen color." (dkColors21)
FX[20182] = { asEnters: (s, it) => { const pid = it.pl, have = new Set(ownDk21(s, pid).flatMap(c => dkColors21(s, c)));
    ask(s, { pid, prompt: tr("Proto-Handler's Gauntlets: Welche Farbe?"), src: "Proto-Handler's Gauntlets", opts: DK_COLORS21.map(col => ({ label: col, v: col, ai: have.has(col) ? 0 : 1 })), k: '20182:do', a: { it } }); },
    k: { do: (s, a, v) => q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: v ? { color21: v } : {} } }) } };
// Dragonheart Piercer: "This weapon has +1 ATK for each different color among Dragonkin you control."
FX[20197] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid ? dkColorCount21(s, sp) : 0 } };
// Enter the Dragon Queen: "Pay (4) to complete this quest. <p> Reward: Draw a card for each different color among Dragonkin you control."
FX[20209] = { reward: (s, pid) => { const n = dkColorCount21(s, pid); if (n) drawCards(s, me(s, pid), n); } };
// Merithra: "When a resource you control is turned face down, this ally deals nature damage to target hero or ally equal to the number of Green Dragonkin you control."
FX[20167] = fxMix(resDown16(20167, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Merithra: Naturschaden (je grünem Dragonkin)'), 'Merithra', targetCands(s, a.pid, { char: true }), '20167:do', a),
    do: (s, a, v) => { const n = ownDk21(s, a.pid, 'Green').length; if (n > 0) allyDmg20(s, a, v, n, 'Nature'); } } });
[20182, 20197, 20209, 20167].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Loot: Amani Dragonhawk, Fool's Gold
// Amani Dragonhawk: "As this ally enters play, choose 'ability,' 'ally,' or 'equipment.' <p> Opposing cards of the chosen type lose and can't have powers." (engine.js NO_POWERS wie Conqueror Yun'zon)
const amaniKind21 = (c, k) => k === 'ability' ? c.type === 'Ability' || !!c.isTotem : k === 'ally' ? isAllyLike(c) : k === 'equipment' ? isEquip(c) : false;
const amaniSrc21 = s => allPl(s).flatMap(p => p.allies.filter(x => x.id === 20175 && x.amani21));
const amaniHits21 = (s, x, c) => x.uid !== c.uid && amaniKind21(c, x.amani21) && isFoePid(s, ctrlOf(s, x), ctrlOf(s, c));
// ein Dragonhawk, der selbst von einem gegnerischen Dragonhawk getroffen wird, wirkt nicht (eine Ebene, ohne Rekursion über active())
FX[20175] = { asEnters: (s, it) => ask(s, { pid: it.pl, prompt: tr('Amani Dragonhawk: Welche Kartenart verliert ihre Kräfte?'), src: 'Amani Dragonhawk',
        opts: [{ label: tr('Fähigkeit'), v: 'ability', ai: 1 }, { label: tr('Ally'), v: 'ally', ai: 2 }, { label: tr('Ausrüstung'), v: 'equipment', ai: 1.5 }], k: '20175:do', a: { it } }),
    k: { do: (s, a, v) => q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: v ? { amani21: v } : {} } }) } };
NO_POWERS.push((s, c) => { const l = amaniSrc21(s); if (!l.length || !ctrlOf(s, c)) return false; return l.some(x => amaniHits21(s, x, c) && !l.some(y => amaniHits21(s, y, x))); });
// Fool's Gold: "Ongoing: At the end of your turn, each opponent draws a card. <p> On your turn: Destroy another ability, ally, or equipment you control >>> Target player gains control of this ability."
FX[20104] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20104, k: 'draw', a: { pid } }); } },
    k: { draw: (s, a) => foePids(s, a.pid).forEach(o => drawCards(s, me(s, o), 1)) },
    powers: [{ key: 'fool', label: tr('Eigene Karte zerstören: Ziel-Spieler übernimmt Fool\'s Gold'), myTurn: true,
        canUse: (s, pid, src) => ownAAE21(s, pid).some(u => u !== src.uid) || tr('Keine andere eigene Fähigkeit, Ally oder Ausrüstung'),
        payExtra: (s, it) => ask(s, { pid: it.pl, prompt: tr("Fool's Gold: Welche eigene Karte zerstören?"), src: "Fool's Gold", opts: ownAAE21(s, it.pl).filter(u => u !== it.src).map(u => ({ label: targetLabel(s, u, it.pl), v: u, ai: cardAi21(s, u) })), k: 'E:destroyCost12', a: {} }),
        modes: playerModes(-3, 3), resolve: (s, it) => { const c = findCharacter(s, it.src); if (c && it.mode && ctrlOf(s, c) !== it.mode) changeControl(s, c, it.mode); } }] };
[20175, 20104].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Ongoing-Fähigkeiten mit Zählern / Verhinderung
// Power Word: Barrier: "Ongoing: This ability enters play with two bubble counters. <p> If a hero or ally you control would be dealt damage, remove a bubble counter from this ability. If you do, prevent that damage. Then, if none remain, destroy this ability." (engine.js DMG_PREVENT_ONE)
FX[20067] = { enterCounters: { bubble: 2 } };
DMG_PREVENT_ONE.push((s, t, tpid) => { const b = (me(s, tpid).ongoing || []).find(o => o.id === 20067 && !o.attachedTo && ctrlOf(s, o) === tpid && active(s, o) && ((o.counters || {}).bubble || 0) > 0); if (!b) return false;
    removeCounter(s, b, 'bubble', 1); L(s, tr`🫧 Power Word: Barrier verhindert den Schaden an ${t.name}.`, '', tpid);
    if (!((b.counters || {}).bubble > 0)) q(s, { op: 'call', k: '20067:end', a: { uid: b.uid } }); return true; });
FX[20067].k = { end: (s, a) => { const b = findCharacter(s, a.uid); if (b && !((b.counters || {}).bubble > 0)) destroy(s, b); } };
// Beacon of Light: "Holy Talent <p> Attach to target ally. <p> Ongoing: When damage is healed from a hero or ally you control, add that many light counters to this ability. <p> Attached ally has +1 / +1 for each light counter on this ability."
const lights21 = c => (c.counters || {}).light || 0;
FX[20054] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16,
    on: { healed: (s, c, d, pid) => { if (d.tpid === pid && d.amt > 0) trig(s, { id: 20054, k: 'add', a: { uid: c.uid, n: d.amt } }); } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'light', a.n); } },
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo ? lights21(src) : 0, hp: (s, src, sp, c) => c.uid === src.attachedTo ? lights21(src) : 0 } };
// Wild Growth: "Restoration Talent <p> Your hero heals all damage from each ally you control. Then, this ability enters play with a growth counter for each ally healed this way. <p> Ongoing: Your hero has Mend 1 for each growth counter on this ability."
FX[20036] = { resolve: (s, it) => { let n = 0; ownAllies20(s, it.pl).forEach(c => { if (c.damage > 0 && heroHeal(s, it.pl, c.uid, 'all') > 0) n++; }); if (n) it.card.counters = { ...(it.card.counters || {}), growth: n }; },
    aura: { mend: (s, src, sp, c) => heroIs20(s, sp, c) ? Array((src.counters || {}).growth || 0).fill(1) : 0 } };
// Riptide: "Restoration Talent <p> Your hero heals 5 damage from target hero or ally. Then, this ability enters play with a tide counter for each damage healed this way. <p> Ongoing: [Activate], Remove a tide counter from this ability >>> Target hero or ally has Assault 1 this turn. If no tide counters remain, destroy this ability."
FX[20084] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T(it)[0]; const n = t ? heroHeal(s, it.pl, t, 5) : 0; if (n > 0) it.card.counters = { ...(it.card.counters || {}), tide: n }; },
    powers: [actPow('tide', tr('tide counter entfernen: Ziel erhält Assault 1'), { canUse: (s, pid, src) => ((src.counters || {}).tide || 0) > 0 || tr('Kein tide counter'), selfCost: (s, it, src) => removeCounter(s, src, 'tide', 1),
        slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'assault', v: 1, turn: s.turn }); const c = findCharacter(s, it.src); if (c && !((c.counters || {}).tide > 0)) destroy(s, c); } })] };
// Hungering Cold: "Frost Talent <p> Ongoing: When an opposing hero or ally exhausts, your hero deals 1 frost damage to it."
FX[20027] = { on: { exhausted: (s, c, d, pid) => { const t = d.uid && findCharacter(s, d.uid); if (t && isChar(t) && isFoePid(s, pid, ctrlOf(s, t))) trig(s, { id: 20027, k: 'go', a: { pid, uid: c.uid, t: t.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.t)) heroDmg(s, a.pid, a.t, 1, 'Frost', { abilityId: 20027, abilityUid: a.uid }); } } };
// Master Marksman: "Marksmanship Talent <p> Ongoing: Your hero has Ranged Dual Wield. <p> Ranged weapons you control have +1 ATK, and you pay (1) less to strike with them."
FX[20044] = { aura: { kw: (s, src, sp, c, k) => k === 'rangedDualWield' && heroIs20(s, sp, c), watk: (s, src, sp, w) => ctrlOf(s, w) === sp && w.slot === 'Ranged' ? 1 : 0, strike: (s, src, sp, pid, w) => pid === sp && w.slot === 'Ranged' ? -1 : 0 } };
[20067, 20054, 20036, 20084, 20027, 20044].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Kosten senken
// Inner Will: "You pay (X) less to play your next card this turn, where X is the highest cost among abilities, allies, and equipment you control."
FX[20065] = { resolve: (s, it) => { const x = ownAAE21(s, it.pl).reduce((m, u) => Math.max(m, (findCharacter(s, u) || {}).cost || 0), 0); if (x > 0) addPE(s, it.pl, { k: 'nextCardLess', v: x }); } };
// Arygos: "You pay (1) less to play abilities for each Blue Dragonkin you control, to a minimum of (1)."
FX[20168] = { aura: { cost: (s, src, sp, pid, card) => pid === sp && card.type === 'Ability' ? { min1: ownDk21(s, sp, 'Blue').length } : 0 } };
// Necrotic Strike: "You pay (3) less to play this ability if an opposing hero or ally was healed this turn. <p> Your hero deals 3 shadow damage to target hero or ally."
onEvt('healed', (s, d) => { if (!(d.amt > 0) || !d.tpid) return; const m = s.h21 = s.h21 && s.h21.turn === s.turn ? s.h21 : { turn: s.turn, pids: {} }; m.pids[d.tpid] = true; });
const foeHealed21 = (s, pid) => !!(s.h21 && s.h21.turn === s.turn && Object.keys(s.h21.pids).some(p => isFoePid(s, pid, +p)));
FX[20028] = { selfCost: (s, pid) => foeHealed21(s, pid) ? -3 : 0, slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Shadow'); } };
// Pyromaniac: "Fire Talent <p> You pay (1) less to play this ability for each [Fire] card you control. <p> Your hero deals 10 fire damage to target hero or ally."
FX[20051] = { selfCost: (s, pid) => -cardsInPlayOf(s, me(s, pid)).filter(c => ctrlOf(s, c) === pid && dtCard20(c, 'Fire')).length, slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 10, 'Fire'); } };
[20065, 20168, 20028, 20051].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Allies mit Sonderregeln
// Warchief Garrosh Hellscream: "When another [Horde] ally enters play under your control, it has Assault 2, Ferocity, and 'At the end of your turn, destroy this ally.' this turn."
FX[20149] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && a.uid !== c.uid && facIs(a, 'Horde')) trig(s, { id: 20149, k: 'go', a: { pid, t: a.uid } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.t); if (!t) return; addTM(t, { k: 'assault', v: 2, turn: s.turn }); addTM(t, { k: 'ferocity', turn: s.turn }); addTM(t, { k: 'eotKill21', turn: s.turn }); } } };
onEvt('endOfTurn', (s, d) => { for (const a of alliesOf(me(s, d.pid))) if (ctrlOf(s, a) === d.pid && hasTM(s, a, 'eotKill21')) pushTrig(s, d.pid, 20149, [{ op: 'call', k: 'E:eotKill21', a: { uid: a.uid } }], a.uid); });
EK.eotKill21 = (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); };
// Azami'tal the Flamebender: "When this ally enters play, he deals X fire damage to target hero or ally, where X is the cost of another [Fire] ally or equipment you control. <p> Stash: If an opposing non-hero card would be destroyed this turn, remove it from the game instead."
const fireOther21 = (s, pid, uid) => [...ownAllies20(s, pid), ...equipOf16(s, pid).filter(e => ctrlOf(s, e) === pid)].filter(c => c.uid !== uid && dtCard20(c, 'Fire'));
FX[20129] = fxMix(onEnter(20129, 'go'), stash16(tr('Zerstörte gegnerische Karten werden in diesem Zug entfernt'), (s, a) => addPE(s, a.pid, { k: 'azami21' })),
    { k: { go: (s, a) => { if (findCharacter(s, a.uid) && fireOther21(s, a.pid, a.uid).length) mustPick(s, a.pid, tr("Azami'tal: Feuerschaden an Ziel"), "Azami'tal the Flamebender", targetCands(s, a.pid, { char: true }), '20129:t', a); },
        t: (s, a, v) => { const l = fireOther21(s, a.pid, a.uid); if (!v || !l.length) return; const b = { ...a, t: v };
            if (l.length === 1) { q(s, { op: 'call', k: '20129:do', a: b, v: l[0].cost || 0 }); return; }
            ask(s, { pid: a.pid, prompt: tr("Azami'tal: Kosten welcher Feuer-Karte?"), src: "Azami'tal the Flamebender", opts: l.map(c => ({ label: `${c.name} (${c.cost || 0})`, v: c.cost || 0, ai: c.cost || 0 })), k: '20129:do', a: b }); },
        do: (s, a, v) => { if (v > 0) allyDmg20(s, a, a.t, v, 'Fire'); } } });
DESTROY_PRE.push((s, c) => { const pid = ctrlOf(s, c); if (pid && c.type !== 'Hero' && allPl(s).some(p => isFoePid(s, p.id, pid) && pes(s, p.id, 'azami21').length)) c.azami21 = true; });
GY_REPLACE_UID.push((s, c) => { if (!c.azami21) return false; delete c.azami21; return true; });
RES_GY.push((s, c) => { const o = c.owner; if (!o || !allPl(s).some(p => isFoePid(s, p.id, o) && pes(s, p.id, 'azami21').length)) return false; me(s, o).removed.push(c); L(s, tr`${c.name} wird aus dem Spiel entfernt.`, '', o); return true; });
// Lyrana of Eldre'Thalas: "When this ally enters play, she deals fire damage to each opposing hero and ally equal to the number of [Fire] cards you control. <p> Stash: Fire damage that your hero and allies you control would deal is unpreventable this turn."
FX[20119] = fxMix(onEnter(20119, 'go'), stash16(tr('Feuerschaden deines Helden und deiner Allies ist unverhinderbar'), (s, a) => addPE(s, a.pid, { k: 'lyrana21' })),
    { k: { go: (s, a) => { if (!findCharacter(s, a.uid)) return; const n = cardsInPlayOf(s, me(s, a.pid)).filter(c => ctrlOf(s, c) === a.pid && dtCard20(c, 'Fire')).length; if (n > 0) opposingChars(s, a.pid).forEach(c => allyDmg20(s, a, c.uid, n, 'Fire')); } } });
DMG_PRE.push((s, o) => { if (o.dt !== 'Fire' || !o.src) return; const c = findCharacter(s, o.src); const pid = c && isChar(c) && ctrlOf(s, c); if (pid && pes(s, pid, 'lyrana21').length) o.unprev = true; });
// Lord Darius Crowley: "Aberration <p> When this ally enters play, you may howl. If you do, put three 1 [Melee] / 1 [Health] Worgen ally tokens into play with Ferocity."
FX[20118] = fxMix(ABERR16, onEnter(20118, 'go'), { k: { go: (s, a) => yesNo(s, a.pid, tr('Lord Darius Crowley: Heulst du? (Dann drei Worgen-Tokens)'), 'Lord Darius Crowley', '20118:do', a, true), do: (s, a, v) => { if (v) { L(s, tr('🐺 Aaaauuuuu!'), '', a.pid); tok21(s, a.pid, 'worgen', 3); } } } });
// Brel Blazebeard: "Elusive <p> When your hero or another ally you control deals fire damage, this ally has Assault 2 this turn."
FX[20107] = { on: { dmg: (s, c, d, pid) => { if (!dtHas(d, 'Fire') || !(d.amt > 0) || !d.src || d.src === c.uid) return; const x = findCharacter(s, d.src); if (x && (x.type === 'Hero' || isAllyLike(x)) && ctrlOf(s, x) === pid) trig(s, { id: 20107, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'assault', v: 2, turn: s.turn }); } } };
// Gerwixicks (Twilight-138, fehlte wegen verschmolzener Zeile in docs/wow_ocr_130305.txt):
// "When an ally you control deals fire ([Fire]) damage, your hero has Assault 1 this turn." – jede Ally, auch er selbst; zweite Schadensart zählt mit (dtHas)
FX[20138] = { on: { dmg: (s, c, d, pid) => { if (!dtHas(d, 'Fire') || !(d.amt > 0) || !d.src) return; const x = findCharacter(s, d.src); if (x && isAllyLike(x) && ctrlOf(s, x) === pid) trig(s, { id: 20138, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); if (h) addTM(h, { k: 'assault', v: 1, turn: s.turn }); } } };
[20149, 20129, 20119, 20118, 20107].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Kartenarten (CR 2xx: Ability, Ally, Equipment, Quest, Location, Hero; Totem = Ability und Ally)
const cardTypes21 = cd => { if (!cd) return []; const t = []; if (cd.type === 'Ability' || cd.totem || cd.isTotem) t.push('Ability'); if (isAllyCard(cd) || cd.totem || cd.isTotem) t.push('Ally');
    if (cd.type === 'Weapon' || cd.type === 'Armor' || cd.type === 'Item' || isEquip(cd)) t.push('Equipment'); if (cd.type === 'Quest') t.push('Quest'); if (cd.type === 'Location') t.push('Location'); if (cd.type === 'Hero' || cd.type === 'Master Hero') t.push('Hero'); return t; };
const shareType21 = (a, b) => cardTypes21(a).some(x => cardTypes21(b).includes(x));
// Revealing Strike: "Combat Talent <p> Target opponent reveals the top card of his deck, and then he reveals his hand and discards all cards that share a card type with the revealed card."
FX[20073] = { modes: (s, pid) => foePids(s, pid).map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: me(s, o).hand.length })),
    resolve: (s, it) => { const p = me(s, it.mode); if (!p || !p.deck.length) return; const id = p.deck[p.deck.length - 1];
        L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', it.mode); fxReveal(s, it.mode, id, 'Revealing Strike', 'reveal');
        const a = { mode: it.mode, id }; if (deckRevealedTop(s, it.mode, 1, 'Revealing Strike', { k: '20073:hand', a })) return; FX[20073].k.hand(s, a); },
    k: { hand: (s, it) => { const p = me(s, it.mode), id = it.id; if (!p) return;   // Kartentyp der aufgedeckten Karte (auch nach Warp)
        if (p.hand.length) { L(s, tr`👁 ${p.hero.name} zeigt die Hand: ${p.hand.map(c => c.name).join(', ')}`, '', it.mode); fxReveal(s, it.mode, p.hand.map(c => c.id), 'Revealing Strike', 'reveal', { skip: it.mode }); }
        p.hand.filter(c => shareType21(CARDS[c.id], CARDS[id])).forEach(c => q(s, { op: 'call', k: 'E:discardDo', a: {}, v: c.uid })); } } };
// Chaos Bolt: "Destruction Talent <p> Reveal the top card of target opponent's deck and remove it from the game. If it's an ability, ally, or equipment, your hero deals shadow damage to that opponent's hero equal to the cost of that revealed card, and you may play it this turn. (Pay costs as normal.)" (rfgPlayUid: canPlayFromRemoved)
FX[20086] = { modes: (s, pid) => foePids(s, pid).map(o => ({ label: me(s, o).hero.name, v: o, plFoe: true, ai: 1 })),
    resolve: (s, it) => { const p = me(s, it.mode); if (!p || !p.deck.length) return; const lock = deckLocked(s, p.id), id = lock ? p.deck[p.deck.length - 1] : p.deck.pop();   // Raid-Deck (R101.3c): nur aufdecken und Schaden
        if (lock) { L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.mode, id, 'Chaos Bolt', 'reveal', { to: 'deck' }); FX[20086].k.rm(s, { pl: it.pl, mode: it.mode, id, ids: [] }); return; }
        L(s, tr`👁 ${p.hero.name} deckt auf: ${CARDS[id].name} – aus dem Spiel entfernt.`, '', it.pl); fxReveal(s, it.mode, id, 'Chaos Bolt', 'removed');
        const a = { pl: it.pl, mode: it.mode, id }; if (deckRevealed(s, it.mode, [id], 'Chaos Bolt', { k: '20086:rm', a })) return; FX[20086].k.rm(s, { ...a, ids: [id] }); },
    k: { rm: (s, a) => { const p = me(s, a.mode); if (!p) return; const c = a.ids.length ? makeCardInst(a.id, false, p.deckOwner || a.mode) : null; if (c) p.removed.push(c);   // nach Warp: schon entfernt (Warp)
        const cd = CARDS[a.id]; if (!cardTypes21(cd).some(t => t === 'Ability' || t === 'Ally' || t === 'Equipment')) return;
        if ((cd.cost || 0) > 0) heroDmg(s, a.pl, p.hero.uid, cd.cost, 'Shadow');   // Kosten der aufgedeckten Karte (auch nach Warp)
        if (c) addPE(s, a.pl, { k: 'rfgPlayUid', uid: c.uid }); } } };
// Dark Simulacrum: "Play target ability in an opposing graveyard immediately without paying its cost." (playImmediately, engine.js – wie Tyrygosa)
FX[20023] = { slots: (s, pid) => [{ label: tr('Fähigkeit in einem gegnerischen Friedhof'), cands: foePids(s, pid).flatMap(o => me(s, o).graveyard.filter(c => c.type === 'Ability').map(c => c.uid)), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }],
    resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (!l || gyLocked(s, l.pid)) return; if (canPlayImmediately(s, it.pl, l.c, { free: true })) { L(s, tr`Dark Simulacrum: ${l.c.name} kann nicht gespielt werden.`, '', it.pl); return; }
        q(s, { op: 'trig', id: 20023, k: 'play', a: { pid: it.pl, u } }); },
    k: { play: (s, a) => { const l = gyCard(s, a.u); if (!l) return; const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); playImmediately(s, a.pid, l.c, { free: true }); } } };
// Demonic Corruption: "When the next opposing ally enters play this turn, put a token copy of that ally into play under your control. That copy is also a Demon."
FX[20087] = { resolve: (s, it) => addPE(s, it.pl, { k: 'demCorr21' }) };
onEvt('allyEnters', (s, d) => { const a = findCharacter(s, d.uid); if (!a || a.isToken && a.demCopy21) return; for (const m of (s.pe || []).filter(x => x.k === 'demCorr21' && x.turn === s.turn && !x.used))
    if (isFoePid(s, m.pid, d.pid)) { m.used = true; pushTrig(s, m.pid, 20087, [{ op: 'call', k: 'E:demCorr21', a: { pid: m.pid, id: a.id, uid: a.uid } }]); } });
EK.demCorr21 = (s, a) => { const src = findCharacter(s, a.uid), cd = CARDS[a.id]; const t = makeToken(s, a.id, a.pid, { isToken: true, demCopy21: true, allyTypes: [...new Set([...((src || cd).allyTypes || []), 'Demon'])] });
    if (src && src.b && cd && (src.b.atk !== cd.atk || src.b.hp !== cd.hp)) { t.b = { ...t.b, atk: src.b.atk, hp: src.b.hp }; t.atk = src.b.atk; t.hp = src.b.hp; } };
// Smoke Bomb: "Ongoing: Opposing heroes and allies attack at random. <p> Opponents pay (2) more to play abilities that target a hero or ally you control."
// "attack at random": Angriffsziel wird zufällig aus den legalen Zielen bestimmt (engine.js ATTACK_RANDOM)
FX[20074] = { aura: { cost: (s, src, sp, pid, card, targets) => isFoePid(s, sp, pid) && card.type === 'Ability' && (targets || []).flat().some(u => { const c = findCharacter(s, u); return c && isChar(c) && ctrlOf(s, c) === sp; }) ? 2 : 0 } };
ATTACK_RANDOM.push((s, att) => { const pid = ctrlOf(s, att); return !!pid && allPl(s).some(p => isFoePid(s, p.id, pid) && (p.ongoing || []).some(o => o.id === 20074 && !o.attachedTo && ctrlOf(s, o) === p.id && active(s, o))); });
// Camouflage: "Ongoing: On your turn: (2), [Activate] >>> Remove target ally you control from the game. If you do, put it into play under your control at the end of the next opponent's turn."
FX[20038] = { powers: [actPow('camo', tr('Eigenen Ally entfernen, kommt nach dem nächsten gegnerischen Zug zurück'), { cost: 2, myTurn: true, slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const tok = !!t.isToken; removeFromGame(s, t); const l = locate(s, t.uid); if (tok || !l || l.zone !== 'removed') return; addPE(s, it.pl, { k: 'camo21', uid: t.uid, until: 'game', after: s.turn }); } })] };
onEvt('endOfTurn', (s, d) => { for (const m of (s.pe || []).filter(x => x.k === 'camo21' && !x.used && x.after < s.turn && isFoePid(s, x.pid, d.pid))) { m.used = true; pushTrig(s, m.pid, 20038, [{ op: 'call', k: 'E:camo21', a: { pid: m.pid, uid: m.uid } }]); } });
EK.camo21 = (s, a) => { const o = allPl(s).find(p => p.removed.some(c => c.uid === a.uid)); if (!o) return; const c = o.removed.find(x => x.uid === a.uid); o.removed.splice(o.removed.indexOf(c), 1); resetInst(c); putIntoPlay(s, c, a.pid); };
[20073, 20086, 20023, 20087, 20074, 20038].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Allies / Ausrüstung mit Sonderregeln
// Thrall, Guardian of the Elements: "You pay (8) less to play this ally if you control each of the following: [Fire] card, [Frost] card, [Melee] card, and [Nature] card. <p> Other abilities, allies, and equipment you control can't be destroyed."
const thrallOk21 = (s, pid) => ['Fire', 'Frost', 'Melee', 'Nature'].every(dt => cardsInPlayOf(s, me(s, pid)).some(c => ctrlOf(s, c) === pid && dtCard20(c, dt)));
FX[20177] = { selfCost: (s, pid) => thrallOk21(s, pid) ? -8 : 0, aura: { kw: (s, src, sp, c, k) => k === 'indestructible' && c.uid !== src.uid && ctrlOf(s, c) === sp && (c.type === 'Ability' || isAllyLike(c) || isEquip(c)) } };
// Prince Anduin Wrynn: "Other friendly Humans can protect this ally. <p> Other friendly allies have +1 / +1 for each different card type you control."
const typesCtrl21 = (s, pid) => new Set([...cardsInPlayOf(s, me(s, pid)).filter(c => ctrlOf(s, c) === pid).flatMap(c => cardTypes21(c)), ...me(s, pid).resources.filter(r => r.faceUp).flatMap(r => cardTypes21(r.card))]).size;
FX[20121] = { aura: { protectFor: (s, src, sp, c, def) => def.uid === src.uid && c.uid !== src.uid && friendOf(s, c, sp) && hasType(c, 'Human'),
    atk: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && friendOf(s, c, sp) ? typesCtrl21(s, sp) : 0, hp: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && friendOf(s, c, sp) ? typesCtrl21(s, sp) : 0 } };
// Twilight's Hammer: "On your turn: [Activate]; Exhaust your hero; destroy another ability, ally, or equipment you control >>> Gain control of target opposing card if it shares a card type with that destroyed card."
FX[20203] = { powers: [actPow('hammer', tr('Eigene Karte zerstören: gleichartige gegnerische Karte übernehmen'), { myTurn: true, exhaustHero: true,
    canUse: (s, pid, src) => ownAAE21(s, pid).some(u => u !== src.uid) || tr('Keine andere eigene Fähigkeit, Ally oder Ausrüstung'),
    slots: (s, pid) => [{ label: tr('Gegnerische Karte'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true, side: 'enemy' }), harm: true }],
    payExtra: (s, it) => ask(s, { pid: it.pl, prompt: tr("Twilight's Hammer: Welche eigene Karte zerstören?"), src: "Twilight's Hammer", opts: ownAAE21(s, it.pl).filter(u => u !== it.src).map(u => ({ label: targetLabel(s, u, it.pl), v: u, ai: cardAi21(s, u) + (T(it)[0] && shareType21(findCharacter(s, u), findCharacter(s, T(it)[0])) ? 5 : 0) })), k: '20203:pay', a: {} }),
    resolve: (s, it) => { const t = T1(s, it); const h = it.extra.hammer21; if (t && h && shareType21(t, { ...CARDS[h.id], isTotem: h.totem })) changeControl(s, t, it.pl); } })],
    k: { pay: (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v); if (!it || !c) return abortPrep(s, tr('Keine Karte')); it.extra.hammer21 = { id: c.id, type: c.type, totem: !!(c.totem || c.isTotem) }; destroy(s, c, { cause: 'cost' }); finishPrep(s); } } };
// Battleplate of the Apocalypse: "On your turn: [Activate] >>> When target ally you control deals damage to an opposing ally this turn, destroy both allies."
FX[20178] = { powers: [actPow('bplate', tr('Eigener Ally: trifft er einen gegnerischen Ally, werden beide zerstört'), { myTurn: true, slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'bplate21', turn: s.turn, pid: it.pl }); } })] };
onEvt('dmg', (s, d) => { if (!(d.amt > 0) || !d.src) return; const a = findCharacter(s, d.src), t = findCharacter(s, d.tgt); if (!a || !t || !isAllyLike(a) || !isAllyLike(t) || !a.tm) return;
    for (const m of tms(s, a, 'bplate21')) if (isFoePid(s, ctrlOf(s, a), ctrlOf(s, t))) pushTrig(s, m.pid, 20178, [{ op: 'call', k: 'E:bplate21', a: { u1: a.uid, u2: t.uid } }]); });
EK.bplate21 = (s, a) => [a.u1, a.u2].forEach(u => { const c = findCharacter(s, u); if (c) destroy(s, c); });
// Corrupted Egg Shell: "While you control an Egg ally token, your hero has Protector. <p> At the end of your turn, put a 0 [Shadow] / 1 [Health] Egg ally token into play. <p> At the start of your turn, you may destroy this item. If you do, all Egg ally tokens you control as you do become 8 [Shadow] / 8 [Health] Twilight Dragonkin."
const eggs21 = (s, pid) => ownAllies20(s, pid, c => !!c.isToken && hasType(c, 'Egg'));
FX[20186] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && heroIs20(s, sp, c) && eggs21(s, sp).length > 0 },
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20186, k: 'egg', a: { pid } }); }, startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20186, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { egg: (s, a) => tok21(s, a.pid, 'egg'),
        ask: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Corrupted Egg Shell: zerstören? Eier werden 8/8 Twilight Dragonkin.'), 'Corrupted Egg Shell', '20186:do', a, eggs21(s, a.pid).length >= 2); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (!c || !destroy(s, c)) return;
            eggs21(s, a.pid).forEach(e => { e.b = { ...(e.b || {}), atk: 8, hp: 8 }; e.atk = 8; e.hp = 8; e.atkType = 'Shadow'; e.race = 'Twilight Dragonkin'; e.allyTypes = ['Twilight', 'Dragonkin']; L(s, tr`🥚 ${e.name} wird zu einem 8/8 Twilight Dragonkin.`, '', a.pid); }); } } };
// Cho'gall: "At the start of your turn, destroy an ability, ally, or equipment you control. <p> At the end of your turn, destroy target opposing ability, ally, or equipment."
FX[20174] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20174, k: 'own', a: { pid } }); }, endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 20174, k: 'foe', a: { pid } }); } },
    k: { own: (s, a) => { const l = ownAAE21(s, a.pid); if (l.length) ask(s, { pid: a.pid, prompt: tr("Cho'gall: Welche eigene Fähigkeit, Ally oder Ausrüstung zerstören?"), src: "Cho'gall", opts: l.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: cardAi21(s, u) })), k: 'E:optDestroy', a }); },
        foe: (s, a) => mustPick(s, a.pid, tr("Cho'gall: gegnerische Fähigkeit, Ally oder Ausrüstung zerstören"), "Cho'gall", targetCands(s, a.pid, { ally: true, ability: true, equipment: true, side: 'enemy' }), 'E:optDestroy', a) } };
[20177, 20121, 20203, 20178, 20186, 20174].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Quests
// The Worldbreaker: "Pay (8) and turn all other quests you control named The Worldbreaker face down to complete this quest. <p> Reward: Your hero has Assault 5 and [Fire] this turn, plus an additional Assault 5 this turn for each other quest turned face down this way."
// [Fire] = zusätzliche Schadensart (CR 205.1, 408.3a: Kampfschaden hat alle Schadensarten der Quelle) → dt2 über DMG_PRE
FX[20219] = { questExtra: (s, pid, r) => { const p = me(s, pid); let n = 0; p.resources.filter(x => x.faceUp && x.card.type === 'Quest' && x.card.name === 'The Worldbreaker' && x.card.uid !== r.card.uid).forEach(x => { turnResDown(s, x.card.uid); n++; });
        addPE(s, pid, { k: 'wb21', n }); q(s, { op: 'call', k: 'E:questPay', a: {} }); },
    reward: (s, pid) => { const m = pes(s, pid, 'wb21').filter(x => !x.used).pop(); const n = m ? m.n : 0; if (m) m.used = true; const h = heroOf(s, pid);
        addTM(h, { k: 'assault', v: 5 * (1 + n), turn: s.turn }); addTM(h, { k: 'gainDt21', dt: 'Fire', turn: s.turn }); } };
DMG_PRE.push((s, o) => { if (!o.combat || !o.src) return; const c = findCharacter(s, o.src); if (!c || !c.tm) return; const m = tms(s, c, 'gainDt21').find(x => x.dt !== o.dt); if (m && !o.dt2) o.dt2 = m.dt; });
// Devoured: "If all quests you control are named Devoured: Pay (3) to complete this quest. <p> Reward: Draw a card." (gilt für offene Quests in der Ressourcenreihe)
FX[20208] = { questCond: (s, pid) => me(s, pid).resources.filter(r => r.faceUp && r.card.type === 'Quest').every(r => r.card.name === 'Devoured') ? null : tr('Alle deine Quests müssen Devoured heißen'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// Mr. Goldmine's Wild Ride: "Pay (6) to complete this quest. <p> Reward: Reveal the top three cards of your deck. You may put any number of revealed cards with different card types into your hand and the rest on the bottom of your deck."
FX[20216] = { reward: (s, pid) => { const p = me(s, pid), top = topN16(p, 3); if (!top.length) return; L(s, tr`👁 ${p.hero.name} deckt auf: ${top.map(x => CARDS[x].name).join(', ')}`, '', pid); fxReveal(s, pid, top, "Mr. Goldmine's Wild Ride", 'reveal', { skip: pid });
        if (deckRevealedTop(s, pid, top.length, "Mr. Goldmine's Wild Ride", { k: '20216:start', a: { pid } })) return;   // Warp (Reign of Fire)
        q(s, { op: 'call', k: '20216:pick', a: { pid, n: top.length, top, took: [] } }); },
    k: { start: (s, a) => { if (a.ids.length) q(s, { op: 'call', k: '20216:pick', a: { pid: a.pid, n: a.ids.length, top: a.ids, took: [] } }); }, pick: (s, a) => { const used = a.took.flatMap(i => cardTypes21(CARDS[a.top[i]])); const opts = a.top.map((x, i) => ({ x, i })).filter(e => !a.took.includes(e.i) && !cardTypes21(CARDS[e.x]).some(t => used.includes(t)))
            .map(e => ({ label: CARDS[e.x].name, v: e.i, card: e.x, ai: 1 + (CARDS[e.x].cost || 0) / 10 }));
            if (!opts.length) { q(s, { op: 'call', k: '20216:done', a }); return; }
            ask(s, { pid: a.pid, prompt: tr("Mr. Goldmine's Wild Ride: Karte mit anderer Kartenart auf die Hand?"), src: "Mr. Goldmine's Wild Ride", show: a.top, opts: [...opts, { label: tr('Fertig'), v: -1, ai: 0 }], k: '20216:add', a }); },
        add: (s, a, v) => { if (v === -1 || v === undefined || v === null) { q(s, { op: 'call', k: '20216:done', a }); return; } q(s, { op: 'call', k: '20216:pick', a: { ...a, took: [...a.took, v] } }); },
        done: (s, a) => { const p = me(s, a.pid), n = a.n; if (p.deck.length < n) return; const cards = p.deck.splice(p.deck.length - n, n).reverse();   // cards[i] = a.top[i]
            const hand = [], rest = []; cards.forEach((id, i) => (a.took.includes(i) ? hand : rest).push(id));
            hand.forEach(id => p.hand.push(makeCardInst(id, false, p.deckOwner || a.pid))); rest.forEach(id => p.deck.unshift(id));
            if (hand.length) L(s, tr`${p.hero.name} nimmt ${hand.map(x => CARDS[x].name).join(', ')} auf die Hand.`, '', a.pid); } } };
[20219, 20208, 20216].forEach(id => delete CARD_ISSUES[id]);

// ---------------------------------------------------------------- Tokens mit Namen und "Name (1)" (CR 207: Tag-Limit wie bei Karten)
CARDS[20507].limitTags = { Onyxia: 1 };   // Nefarian: "… Black Dragonkin ally token named Onyxia into play with Onyxia (1)."
Object.assign(CARDS, {
    20515: { id: 20515, name: "Muradin Bronzebeard", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Dwarf", allyClass: 'Warrior', allyTypes: ["Dwarf", "Warrior"], text: "Protector", protector: true, limitTags: { Muradin: 1 }, isToken: true },   // Council of Three Hammers
    20516: { id: 20516, name: "Moira Thaurissan", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Holy', faction: 'Neutral', race: "Dwarf", allyClass: 'Priest', allyTypes: ["Dwarf", "Priest"], text: "Mend 5", mend: 5, limitTags: { Moira: 1 }, isToken: true },   // Council of Three Hammers
    20517: { id: 20517, name: "Falstad Wildhammer", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Nature', faction: 'Neutral', race: "Dwarf", allyTypes: ["Dwarf", "High Thane"], text: "Ferocity", ferocity: true, limitTags: { Falstad: 1 }, isToken: true },   // Council of Three Hammers
});
// Nefarian: "When this ally enters play, put an 8 [Fire] / 8 [Health] Black Dragonkin ally token named Onyxia into play with Onyxia (1)."
FX[20153] = fxMix(onEnter(20153, 'go'), { k: { go: (s, a) => tok21(s, a.pid, 'onyxia') } });
// Council of Three Hammers: "Put a 5 [Melee] / 5 [Health] Dwarf Warrior ally token named Muradin Bronzebeard with Protector and Muradin (1), a 5 [Holy] / 5 [Health] Dwarf Priest ally token named Moira Thaurissan with Mend 5 and Moira (1), and a 5 [Nature] / 5 [Health] Dwarf High Thane ally token named Falstad Wildhammer with Ferocity and Falstad (1) into play."
FX[20103] = { resolve: (s, it) => [20515, 20516, 20517].forEach(id => makeToken(s, id, it.pl)) };
// Burning Winds: "If you control one or more non-token [Fire] allies, put an X [Fire] / X [Health] Fire Elemental ally token into play, where X is the highest cost among [Fire] allies you control. <p> … [Nature] … Air Elemental …"
const windTok21 = (s, pid, dt, id) => { const l = ownAllies20(s, pid, c => c.atkType === dt); if (!l.some(c => !c.isToken)) return; const x = l.reduce((m, c) => Math.max(m, c.cost || 0), 0);
    makeToken(s, id, pid, { atk: x, hp: x, b: { ...(CARDS[id].b || {}), atk: x, hp: x } }); };
FX[20078] = { resolve: (s, it) => { windTok21(s, it.pl, 'Fire', TOK21.fireX); windTok21(s, it.pl, 'Nature', TOK21.airX); } };
[20153, 20103, 20078].forEach(id => delete CARD_ISSUES[id]);

// Living Roots: an Ziel-Ally; "can't attack or exhaust unless its controller pays (2)" (Steuer wie Wyvern Sting, cardfx16.js exTax16/EXHAUST_TAX)
FX[20032] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: attachTo16, aura: exTax16 };
