// ============================================================================
// VERHALTEN – Tomb (Set tomb, Karten-IDs 23001–23202)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_tomb.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    23501: { id: 23501, name: "Tol'vir Ritualist", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Tol'vir Ritualist", allyTypes: ["Tol'vir","Ritualist"], text: "", monster: true, isToken: true },   // Dark Pharaoh Tekahn
    23502: { id: 23502, name: "Earth Elemental", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Earth Elemental", allyTypes: ["Earth","Elemental"], text: "Protector", protector: true, isToken: true },   // Thrall the Earth-Warder
    23503: { id: 23503, name: "Bloodworm", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Bloodworm", allyTypes: ["Bloodworm"], text: "", monster: true, isToken: true },   // Blood Parasite
    23504: { id: 23504, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Raise the Dead, Kraven the Gravebound
    23505: { id: 23505, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Wild Rejuvination, Wild Wrath, Jarius Blackwood
    23506: { id: 23506, name: "Earth Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Earth Elemental", allyTypes: ["Earth","Elemental"], text: "", isToken: true },   // Thrall's Patience
    23507: { id: 23507, name: "Spider", type: 'Ally', cost: 0, atk: 1, hp: 6, atkType: 'Melee', faction: 'Neutral', race: "Spider", allyTypes: ["Spider"], text: "Protector", protector: true, isToken: true },   // Galvano the Beast Lord
    23508: { id: 23508, name: "Wolf", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Wolf", allyTypes: ["Wolf"], text: "Ferocity, Sentinel", ferocity: true, sentinel: true, isToken: true },   // Galvano the Beast Lord
    23509: { id: 23509, name: "Monkey", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: "Monkey", allyTypes: ["Monkey"], text: "", isToken: true },   // Galvano the Beast Lord
    23510: { id: 23510, name: "Crocolisk", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Crocolisk", allyTypes: ["Crocolisk"], text: "", monster: true, isToken: true },   // Lockmaw
    23511: { id: 23511, name: "Pygmy", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Pygmy", allyTypes: ["Pygmy"], text: "", monster: true, isToken: true },   // Pygmy Pyramid
    23512: { id: 23512, name: "Air Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Air Elemental", allyTypes: ["Air","Elemental"], text: "", isToken: true },   // Siamat, Lord of the South Wind
    23513: { id: 23513, name: "Void Seeker", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Shadow', faction: 'Neutral', race: "Void Seeker", allyTypes: ["Void","Seeker"], text: "", isToken: true },   // Helm of Setesh
    23514: { id: 23514, name: "Construct", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Arcane', faction: 'Neutral', race: "Construct", allyTypes: ["Construct"], text: "", isToken: true },   // Isiset, Construct of Magic
    23515: { id: 23515, name: "Construct", type: 'Ally', cost: 0, atk: 6, hp: 6, atkType: 'Fire', faction: 'Neutral', race: "Construct", allyTypes: ["Construct"], text: "Protector", protector: true, isToken: true },   // Rajh, Construct of the Sun
    23516: { id: 23516, name: "Void Wurm", type: 'Ally', cost: 0, atk: 0, hp: 4, atkType: 'Shadow', faction: 'Neutral', race: "Void Wurm", allyTypes: ["Void","Wurm"], text: "", isToken: true },   // Setesh, Construct of Destruction
    23517: { id: 23517, name: "Flame Cat", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Fire', faction: 'Neutral', race: "Flame Cat", allyTypes: ["Flame","Cat"], text: "", monster: true, isToken: true },   // Fandral's Flamescythe
    23518: { id: 23518, name: "Fire Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Fire', faction: 'Neutral', race: "Fire Elemental", allyTypes: ["Fire","Elemental"], text: "", isToken: true },   // Ko'gun, Hammer of the Firelord
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[23072] = { resolve: (s, it) => { drawCards(s, me(s, it.pl), 2); } };   // Wisdom: Draw two cards.
FX[23076] = {};   // Baradis Darkstone
FX[23077] = {};   // Bishop Ketodo: Mend 1 (At the start of your turn, this ally may heal 1 damage from ta
FX[23078] = {};   // Crankston Deathspark: Elusive (This ally can't be attacked.) Protector (This ally may exhaus
FX[23086] = {};   // Kalaan
FX[23100] = {};   // Dakturak: Stealth (This ally can't be protected against.)
FX[23106] = {};   // Kaelzin: Mend 2 (At the start of your turn, this ally may heal 2 damage from ta
FX[23113] = {};   // Sunstalker Maelan
FX[23115] = {};   // Trickster Tesslah: Assault 2 (This ally has +2 ATK on your turn.)
FX[23117] = {};   // Wrex: Protector (This ally may exhaust to become the defender when an opposi
FX[23125] = {};   // Neferset Champion: Protector (This ally may exhaust to become the defender when an opposi
FX[23126] = {};   // Neferset Flamecaller: Sentinel (The first time this ally exhausts each turn, ready it.)
FX[23127] = {};   // Neferset Frostbringer: Sentinel (The first time this ally exhausts each turn, ready it.)
FX[23128] = {};   // Neferset Runecaster: Protector (This ally may exhaust to become the defender when an opposi
FX[23133] = {};   // Neferset Shieldguard: Mend 1, Protector, Sentinel (The first time this ally exhausts each tu
FX[23142] = {};   // Zuglisch
FX[23189] = {};   // Lava Bolt Crossbow: Long-Range (When you strike with this weapon on your turn, defenders d

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    23001: 'Noch nicht umgesetzt (setgen).',   // Dark Pharaoh Tekahn
    23002: 'Noch nicht umgesetzt (setgen).',   // The Forgotten
    23003: 'Noch nicht umgesetzt (setgen).',   // Nexus-Theif Asar
    23004: 'Noch nicht umgesetzt (setgen).',   // Augh
    23005: 'Noch nicht umgesetzt (setgen).',   // High Guardian Malosun
    23006: 'Noch nicht umgesetzt (setgen).',   // Jasani, Shrine Keeper
    23007: 'Noch nicht umgesetzt (setgen).',   // Mistress Nesala
    23008: 'Noch nicht umgesetzt (setgen).',   // Mogdar the Frozenheart
    23009: 'Noch nicht umgesetzt (setgen).',   // Thrall the Earth-Warder
    23010: 'Noch nicht umgesetzt (setgen).',   // Blood Parasite
    23011: 'Noch nicht umgesetzt (setgen).',   // Boundless Winter
    23012: 'Noch nicht umgesetzt (setgen).',   // Frozen Strength
    23013: 'Noch nicht umgesetzt (setgen).',   // Raise the Dead
    23014: 'Noch nicht umgesetzt (setgen).',   // Siphon of Undeath
    23015: 'Noch nicht umgesetzt (setgen).',   // Mark of Restoration
    23016: 'Noch nicht umgesetzt (setgen).',   // Natural Purification
    23017: 'Noch nicht umgesetzt (setgen).',   // Primal Madness
    23018: 'Noch nicht umgesetzt (setgen).',   // Wild Rejuvination
    23019: 'Noch nicht umgesetzt (setgen).',   // Wild Wrath
    23020: 'Noch nicht umgesetzt (setgen).',   // Cobra Sting
    23021: 'Noch nicht umgesetzt (setgen).',   // Hunter's Focus
    23022: 'Noch nicht umgesetzt (setgen).',   // Interfering Shot
    23023: 'Noch nicht umgesetzt (setgen).',   // Obliterating Trap
    23025: 'Noch nicht umgesetzt (setgen).',   // Boundless Magic
    23026: 'Noch nicht umgesetzt (setgen).',   // Firestarter
    23027: 'Noch nicht umgesetzt (setgen).',   // Polymorph: Pig
    23028: 'Noch nicht umgesetzt (setgen).',   // Spark of Brilliance
    23029: 'Noch nicht umgesetzt (setgen).',   // Wildfire
    23030: 'Noch nicht umgesetzt (setgen).',   // Blessing of Resolution
    23031: 'Noch nicht umgesetzt (setgen).',   // Divine Redemption
    23032: 'Noch nicht umgesetzt (setgen).',   // Hammer of Vengeance
    23033: 'Noch nicht umgesetzt (setgen).',   // Hand of Devotion
    23034: 'Noch nicht umgesetzt (setgen).',   // Monstrous Vengeance
    23035: 'Noch nicht umgesetzt (setgen).',   // Tower of Radiance
    23036: 'Noch nicht umgesetzt (setgen).',   // Faithful Dispel
    23037: 'Noch nicht umgesetzt (setgen).',   // Mind Shatter
    23038: 'Noch nicht umgesetzt (setgen).',   // Monstrous Intervention
    23039: 'Noch nicht umgesetzt (setgen).',   // Power Word: Resurrection
    23040: 'Noch nicht umgesetzt (setgen).',   // Shadow Word: Corruption
    23041: 'Noch nicht umgesetzt (setgen).',   // Shadowy Apparition
    23042: 'Noch nicht umgesetzt (setgen).',   // Decisive Strike
    23043: 'Noch nicht umgesetzt (setgen).',   // Extortion
    23044: 'Noch nicht umgesetzt (setgen).',   // Monstrous Rush
    23045: 'Noch nicht umgesetzt (setgen).',   // Restless Blades
    23046: 'Noch nicht umgesetzt (setgen).',   // Slaughter
    23047: 'Noch nicht umgesetzt (setgen).',   // Trickster's Reflex
    23048: 'Noch nicht umgesetzt (setgen).',   // Ancestral Revival
    23049: 'Noch nicht umgesetzt (setgen).',   // Arc Heal
    23050: 'Noch nicht umgesetzt (setgen).',   // Call of Lightning
    23051: 'Noch nicht umgesetzt (setgen).',   // Force of Earth
    23052: 'Noch nicht umgesetzt (setgen).',   // Unleashed Rage
    23053: 'Noch nicht umgesetzt (setgen).',   // Boundless Hellfire
    23054: 'Noch nicht umgesetzt (setgen).',   // Dark Intent
    23055: 'Noch nicht umgesetzt (setgen).',   // Drain Soul
    23056: 'Noch nicht umgesetzt (setgen).',   // Frenzied Doomguard
    23057: 'Noch nicht umgesetzt (setgen).',   // Hand of Gul'dan
    23058: 'Noch nicht umgesetzt (setgen).',   // Champion's Shout
    23059: 'Noch nicht umgesetzt (setgen).',   // Concussion Blow
    23060: 'Noch nicht umgesetzt (setgen).',   // Fearless Strike
    23061: 'Noch nicht umgesetzt (setgen).',   // Guardian's Endurance
    23062: 'Noch nicht umgesetzt (setgen).',   // Terrifying Shout
    23063: 'Noch nicht umgesetzt (setgen).',   // Thrall's Desire
    23064: 'Noch nicht umgesetzt (setgen).',   // Thrall's Doubt
    23065: 'Noch nicht umgesetzt (setgen).',   // Thrall's Fury
    23066: 'Noch nicht umgesetzt (setgen).',   // Thrall's Patience
    23067: 'Noch nicht umgesetzt (setgen).',   // Courage
    23068: 'Noch nicht umgesetzt (setgen).',   // Monstrous Heal
    23069: 'Noch nicht umgesetzt (setgen).',   // Monstrous Regeneration
    23070: 'Noch nicht umgesetzt (setgen).',   // Monstrous Strength
    23071: 'Noch nicht umgesetzt (setgen).',   // Power
    23073: 'Noch nicht umgesetzt (setgen).',   // Aaron Goodchilde
    23074: 'Noch nicht umgesetzt (setgen).',   // Alaria the Huntress
    23075: 'Noch nicht umgesetzt (setgen).',   // Ashton Barstow
    23079: 'Noch nicht umgesetzt (setgen).',   // Darkstalker Soran
    23080: 'Noch nicht umgesetzt (setgen).',   // Earthseer Dambrak
    23081: 'Noch nicht umgesetzt (setgen).',   // Elementalist Arax
    23082: 'Noch nicht umgesetzt (setgen).',   // Goetia
    23083: 'Noch nicht umgesetzt (setgen).',   // Gretta Grindstone
    23084: 'Noch nicht umgesetzt (setgen).',   // Jaelen the Ripper
    23085: 'Noch nicht umgesetzt (setgen).',   // Jarius Blackwood
    23087: 'Noch nicht umgesetzt (setgen).',   // Kedan Burstbeard
    23088: 'Noch nicht umgesetzt (setgen).',   // Kraven the Gravebound
    23089: 'Noch nicht umgesetzt (setgen).',   // Naasi
    23090: 'Noch nicht umgesetzt (setgen).',   // Philosopher Kirilenko
    23091: 'Noch nicht umgesetzt (setgen).',   // Renzo Soulfang
    23092: 'Noch nicht umgesetzt (setgen).',   // Sergeant Corsetti
    23093: 'Noch nicht umgesetzt (setgen).',   // Shadowseer Thraner
    23094: 'Noch nicht umgesetzt (setgen).',   // Taliax the Ironjaw
    23095: 'Noch nicht umgesetzt (setgen).',   // Velen, Prophet of the Naaru
    23096: 'Noch nicht umgesetzt (setgen).',   // Zalabar the Dark Tinkerer
    23097: 'Noch nicht umgesetzt (setgen).',   // Amara Kells
    23098: 'Noch nicht umgesetzt (setgen).',   // Brulu Breaks-the-Land
    23099: 'Noch nicht umgesetzt (setgen).',   // Daedak the Graveborne
    23101: 'Noch nicht umgesetzt (setgen).',   // Deathguard Ashleigh
    23102: 'Noch nicht umgesetzt (setgen).',   // Galvano the Beast Lord
    23103: 'Noch nicht umgesetzt (setgen).',   // Grok Goreblade
    23104: 'Noch nicht umgesetzt (setgen).',   // Harudu Cloudshot
    23105: 'Noch nicht umgesetzt (setgen).',   // Ishael Bloodlight
    23108: 'Noch nicht umgesetzt (setgen).',   // Nadina the Red
    23109: 'Noch nicht umgesetzt (setgen).',   // Raso'jin
    23110: 'Noch nicht umgesetzt (setgen).',   // Seraxa Brightmix
    23111: 'Noch nicht umgesetzt (setgen).',   // Sludgelauncher Krillzix
    23112: 'Noch nicht umgesetzt (setgen).',   // Soulstealer Adams
    23114: 'Noch nicht umgesetzt (setgen).',   // Thanu Sunhorn
    23116: 'Noch nicht umgesetzt (setgen).',   // Veliana Felblood
    23118: 'Noch nicht umgesetzt (setgen).',   // Yunzo the Hexer
    23119: 'Noch nicht umgesetzt (setgen).',   // Zanrix Steelboot
    23120: 'Noch nicht umgesetzt (setgen).',   // Zindalan
    23121: 'Noch nicht umgesetzt (setgen).',   // General Husam
    23122: 'Noch nicht umgesetzt (setgen).',   // Harbinger Sefu
    23124: 'Noch nicht umgesetzt (setgen).',   // Neferset Bladelord
    23129: 'Noch nicht umgesetzt (setgen).',   // Neferset Scorpid Keeper
    23130: 'Noch nicht umgesetzt (setgen).',   // Neferset Sentry
    23131: 'Noch nicht umgesetzt (setgen).',   // Neferset Shadowlancer
    23132: 'Noch nicht umgesetzt (setgen).',   // Neferset Shadowstalker
    23134: 'Noch nicht umgesetzt (setgen).',   // Okumet, Herald of the Light
    23135: 'Noch nicht umgesetzt (setgen).',   // Taluret, Herald of Faith
    23136: 'Noch nicht umgesetzt (setgen).',   // Dun'zarg
    23137: 'Noch nicht umgesetzt (setgen).',   // Gorlash, Herald of the Elements
    23138: 'Noch nicht umgesetzt (setgen).',   // Korbash the Devastator
    23139: 'Noch nicht umgesetzt (setgen).',   // Mok'drul
    23140: 'Noch nicht umgesetzt (setgen).',   // Zog, Herald of Death
    23141: 'Noch nicht umgesetzt (setgen).',   // Zores, Herald of War
    23143: 'Noch nicht umgesetzt (setgen).',   // Frizzlight
    23144: 'Noch nicht umgesetzt (setgen).',   // Nargle, Fang of the Swarm
    23145: 'Noch nicht umgesetzt (setgen).',   // Ragespike
    23146: 'Noch nicht umgesetzt (setgen).',   // Shiverspine
    23147: 'Noch nicht umgesetzt (setgen).',   // Slimefin
    23148: 'Noch nicht umgesetzt (setgen).',   // Swifteye
    23149: 'Noch nicht umgesetzt (setgen).',   // Kresss, Herald of the Hunt
    23150: 'Noch nicht umgesetzt (setgen).',   // Pythisss, Herald of Frost
    23151: 'Noch nicht umgesetzt (setgen).',   // Araxian, Herald of Trickery
    23152: 'Noch nicht umgesetzt (setgen).',   // Bazul, Herald of the Fel
    23153: 'Noch nicht umgesetzt (setgen).',   // Akhet
    23154: 'Noch nicht umgesetzt (setgen).',   // Lockmaw
    23155: 'Noch nicht umgesetzt (setgen).',   // Obsidian Colossus
    23156: 'Noch nicht umgesetzt (setgen).',   // Pygmy Firebreather
    23157: 'Noch nicht umgesetzt (setgen).',   // Pygmy Pyramid
    23158: 'Noch nicht umgesetzt (setgen).',   // Renshol, Herald of Nature
    23159: 'Noch nicht umgesetzt (setgen).',   // Siamat, Lord of the South Wind
    23160: 'Noch nicht umgesetzt (setgen).',   // Sand Scarab
    23161: 'Noch nicht umgesetzt (setgen).',   // Aggra
    23163: 'Noch nicht umgesetzt (setgen).',   // White Camel
    23164: 'Noch nicht umgesetzt (setgen).',   // Anraphet's Regalia
    23165: 'Noch nicht umgesetzt (setgen).',   // Bulwark of the Primordial Mound
    23166: 'Noch nicht umgesetzt (setgen).',   // Flickering Cowl
    23167: 'Noch nicht umgesetzt (setgen).',   // Flickering Shoulders
    23168: 'Noch nicht umgesetzt (setgen).',   // Gloves of Dissolving Smoke
    23170: 'Noch nicht umgesetzt (setgen).',   // Helm of Setesh
    23171: 'Noch nicht umgesetzt (setgen).',   // Mantle of Master Cho
    23172: 'Noch nicht umgesetzt (setgen).',   // Pauldrons of Roaring Flame
    23173: 'Noch nicht umgesetzt (setgen).',   // Poison Fang Bracers
    23174: 'Noch nicht umgesetzt (setgen).',   // Scalp of the Bandit Prince
    23175: 'Noch nicht umgesetzt (setgen).',   // Ammunae, Construct of Life
    23176: 'Noch nicht umgesetzt (setgen).',   // Isiset, Construct of Magic
    23177: 'Noch nicht umgesetzt (setgen).',   // Rajh, Construct of the Sun
    23178: 'Noch nicht umgesetzt (setgen).',   // Setesh, Construct of Destruction
    23179: 'Noch nicht umgesetzt (setgen).',   // Apparatus of Khaz'goroth
    23180: 'Noch nicht umgesetzt (setgen).',   // Rune of Zeth
    23181: 'Noch nicht umgesetzt (setgen).',   // Spurious Sarcophagus
    23182: 'Noch nicht umgesetzt (setgen).',   // Variable Pulse Lightning Capacitor
    23183: 'Noch nicht umgesetzt (setgen).',   // Barim's Main Gauche
    23184: 'Noch nicht umgesetzt (setgen).',   // Biting Wind
    23185: 'Noch nicht umgesetzt (setgen).',   // Fandral's Flamescythe
    23187: 'Noch nicht umgesetzt (setgen).',   // Hammer of Sparks
    23188: 'Noch nicht umgesetzt (setgen).',   // Ko'gun, Hammer of the Firelord
    23190: 'Noch nicht umgesetzt (setgen).',   // Obsidium Cleaver
    23191: 'Noch nicht umgesetzt (setgen).',   // Overpowered Chicken Splitter
    23192: 'Noch nicht umgesetzt (setgen).',   // Ruthless Gladiator's Decapitator
    23193: 'Noch nicht umgesetzt (setgen).',   // Scepter of Power
    23194: 'Noch nicht umgesetzt (setgen).',   // Spire of Scarlet Pain
    23195: 'Noch nicht umgesetzt (setgen).',   // Zoid's Firelit Greatsword
    23196: 'Noch nicht umgesetzt (setgen).',   // The Defense of Nahom
    23197: 'Noch nicht umgesetzt (setgen).',   // The Fall of Neferset City
    23198: 'Noch nicht umgesetzt (setgen).',   // Gnomebliteration
    23199: 'Noch nicht umgesetzt (setgen).',   // Tailgunner!
    23200: 'Noch nicht umgesetzt (setgen).',   // Thieving Little Pluckers
    23201: 'Noch nicht umgesetzt (setgen).',   // Traitors!
    23202: 'Noch nicht umgesetzt (setgen).',   // Uldum
});

// ============================================================================
// Handarbeit Tomb of the Forgotten (Hilfen aus cardfx22.js/cardfx23.js: empower22, delve22, eternal22, isMonster22, tok23, atk6_23 …)
// ============================================================================
const TOK24 = { ritualist: 23501, earthEle5: 23502, bloodworm: 23503, ghoul: 23504, treant: 23505, earthEle2: 23506, spider: 23507, wolf: 23508, monkey: 23509,
    croc: 23510, pygmy: 23511, airEle: 23512, voidSeeker: 23513, construct1: 23514, construct6: 23515, voidWurm: 23516, flameCat: 23517, fireEle: 23518 };
const tok24 = (s, pid, kind, n = 1, extra = {}) => { const out = []; for (let i = 0; i < n; i++) out.push(makeToken(s, TOK24[kind], pid, extra)); return out; };
const ownEquip24 = (s, pid) => { const h = heroOf(s, pid); return [...h.weapons, ...h.armors].filter(c => ctrlOf(s, c) === pid); };
const ownTokens24 = (s, pid) => ownAllies20(s, pid, c => !!c.isToken);
const hasAttach24 = (s, c) => !!c && allPl(s).some(p => (p.ongoing || []).some(o => o.attachedTo === c.uid));
const attachCount24 = (s, c) => !c ? 0 : allPl(s).reduce((n, p) => n + (p.ongoing || []).filter(o => o.attachedTo === c.uid).length, 0);
const isAspect24 = c => !!c && c.type === 'Ability' && (c.subtypes || []).includes('Aspect') && (c.subtypes || []).includes('Thrall');
// Schaden je Charakter in diesem Zug (Cobra Sting: "dealt 5 or more damage this turn"; Asar: "dealt damage three or more times this turn")
onEvt('dmg', (s, d) => { if (!(d.amt > 0)) return; if (!s.dmg24 || s.dmg24.turn !== s.turn) s.dmg24 = { turn: s.turn, amt: {}, n: {} }; s.dmg24.amt[d.tgt] = (s.dmg24.amt[d.tgt] || 0) + d.amt; s.dmg24.n[d.tgt] = (s.dmg24.n[d.tgt] || 0) + 1; });
const dmgTurn24 = (s, uid) => s.dmg24 && s.dmg24.turn === s.turn ? (s.dmg24.amt[uid] || 0) : 0;
const hitsTurn24 = (s, uid) => s.dmg24 && s.dmg24.turn === s.turn ? (s.dmg24.n[uid] || 0) : 0;
// Zusätzliche Typen über Dauereffekte (engine.js hasType: c.xTypes) – Polymorph: Pig
STATE_FIX.push(s => { for (const p of allPl(s)) for (const c of alliesOf(p)) { const pig = allPl(s).some(q2 => (q2.ongoing || []).some(o => o.id === 23027 && o.attachedTo === c.uid));
    if (pig && !(c.xTypes || []).includes('Pig')) c.xTypes = [...(c.xTypes || []), 'Pig']; else if (!pig && c.xTypes && c.xTypes.includes('Pig')) { c.xTypes = c.xTypes.filter(x => x !== 'Pig'); if (!c.xTypes.length) delete c.xTypes; } } return false; });

// ---------------------------------------------------------------- Helden (1–9)
// Deckbau der Tomb-Monster-Helden: keine [Horde]/[Alliance]-Karten (1–3), zusätzlich keine Talente (4–8)
// Talent-Karte: "Talent" in der Typzeile (c.talentCard), fett gedrucktes "[Talent Spec] Talent" (c.talentSpec) oder ältere
// "<Talent Spec> Hero Required" (CR 100.2b, c.talentReq außer Traitor) – cardTalentSpec deckt beide letzteren ab
const isTalentCard24 = c => !!(c.talentCard || cardTalentSpec(c) || /\bTalent \(You can't put/.test(c.text || ''));
const tombDeck24 = (noTalent) => (c, h) => c.faction !== 'Horde' && c.faction !== 'Alliance' && !(noTalent && isTalentCard24(c)) && cardMatchesPlayerBase24(c, h);
const cardMatchesPlayerBase24 = (c, h) => (!c.allowedClasses || !c.allowedClasses.length || c.allowedClasses.some(k => hasHeroClass(h, k))) && heroReqOk(h, c);
for (const id of [23001, 23002, 23003]) HERO_DECK_RULES[id] = tombDeck24(false);
for (const id of [23004, 23005, 23006, 23007, 23008]) { HERO_DECK_RULES[id] = tombDeck24(true); FX[id] = {}; }
// Zwei Klassen laut Typzeile (CR 206.1a; Engine: heroClasses/hasHeroClass); `class` bleibt die bisherige für Anzeige/KI
Object.assign(CARDS[23004], { classes: ['Mage', 'Warrior'] });        // Augh: Monster Hero—Pygmy Mage Warrior
Object.assign(CARDS[23005], { classes: ['Paladin', 'Priest'] });       // High Guardian Malosun: Tol'vir Paladin Priest
Object.assign(CARDS[23006], { classes: ['Druid', 'Hunter'] });        // Jasani: Dryad Druid Hunter
Object.assign(CARDS[23007], { classes: ['Rogue', 'Warlock'] });       // Mistress Nesala: Succubus Demon Rogue Warlock
Object.assign(CARDS[23008], { classes: ['Death Knight', 'Shaman'] }); // Mogdar: Ogre Death Knight Shaman
// Dark Pharaoh Tekahn: (8) weniger mit sieben Allies im Friedhof; Rückseite: zu Zugbeginn zwei 1/1-Tol'vir-Ritualist-Monster
FX[23001] = flip16(23001, 8, { aura: flipLess22((s, pid) => me(s, pid).graveyard.filter(c => isAllyCard(CARDS[c.id])).length >= 7),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && back16(c)) trig(s, { id: 23001, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok24(s, a.pid, 'ritualist', 2) } });
// The Forgotten: (8) weniger mit Fähigkeit, Ally und Ausrüstung; Rückseite: Kampfschaden an gegnerischem Helden → heilt sich um so viel
FX[23002] = flip16(23002, 8, { aura: flipLess22((s, pid) => { const p = me(s, pid); return (p.ongoing || []).some(o => ctrlOf(s, o) === pid) && ownAllies20(s, pid).length > 0 && ownEquip24(s, pid).length > 0; }),
    on: { dmg: (s, c, d, pid) => { if (back16(c) && d.combat && d.src === c.uid && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 23002, k: 'go', a: { uid: c.uid, n: d.amt } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, a.uid, a.n); } } });
// Nexus-Thief Asar: (8) weniger, wenn ein gegnerischer Held in diesem Zug dreimal Schaden bekam; Rückseite: zu Zugbeginn 1 Nahkampf je eigenem Monster an gegnerischen Ziel-Helden
FX[23003] = flip16(23003, 8, { aura: flipLess22((s, pid) => foePids(s, pid).some(i => hitsTurn24(s, heroOf(s, i).uid) >= 3)),
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && back16(c)) trig(s, { id: 23003, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Asar: gegnerischer Ziel-Held'), 'Nexus-Theif Asar', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '23003:do', a),
        do: (s, a, v) => { const n = ownMonsters22(s, a.pid).length; if (v && n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: n, dt: 'Melee' }); } } });
// Thrall the Earth-Warder (Master Hero): Assault 5, Mend 5; Schaden an gegnerischem Helden → 5/5-Earth-Elemental mit Protector
Object.assign(CARDS[23009], { assault: 5, mend: 5 });
FX[23009] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 23009, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => tok24(s, a.pid, 'earthEle5') } };
for (let id = 23001; id <= 23009; id++) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Fähigkeiten (10–71)
// Blood Parasite: drei 1/1-Bloodworm-Monster; Ongoing: wird ein eigener Token-Ally zerstört, heilt er 2 an deinem Helden
FX[23010] = { resolve: (s, it) => tok24(s, it.pl, 'bloodworm', 3),
    on: { died: (s, c, d, pid) => { if (d.snap.isToken && d.snap.wasCtrl === pid && isAllyCard(CARDS[d.snap.id] || {})) trig(s, { id: 23010, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 2); } } };   // Quelle ist der zerstörte Token (letzte Info) – geheilt wird über den Helden
// Boundless Winter: Eternal; Held +1 ATK je eigener Ressource
FX[23011] = fxMix(eternal22('Boundless Winter'), { resolve: (s, it) => addTM(heroOf(s, it.pl), { k: 'atk', v: resCount22(s, it.pl), turn: s.turn }) });
// Frozen Strength: an Ziel-Ally, dann Delve; angehängter Ally +4 ATK
FX[23012] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { attachTo16(s, it); delve22(s, it.pl, 'Frozen Strength'); }, aura: attachAura(4, 0) };
// Raise the Dead: 3/3-Ghoul
FX[23013] = { resolve: (s, it) => tok24(s, it.pl, 'ghoul') };
// Siphon of Undeath: Ziel-Ally zerstören; mit eigenem Ghoul heilt dein Held 5 an sich
FX[23014] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); if (ownAllies20(s, it.pl, c => hasType(c, 'Ghoul')).length) { const h = heroOf(s, it.pl); heal(s, h.uid, h.uid, 5); } } };
// Mark of Restoration: an eigenen Ally +2/+2; greift er an, heilt er so viel wie seine ATK an jedem anderen eigenen Helden und Ally
FX[23015] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), resolve: attachTo16, aura: attachAura(2, 2),
    on: { attacks: (s, c, d, pid) => { if (c.attachedTo && d.att === c.attachedTo) trig(s, { id: 23015, k: 'go', a: { pid, uid: c.attachedTo } }); } },
    k: { go: (s, a) => { const al = findCharacter(s, a.uid); if (!al) return; const n = atkOf(s, al, {}); if (n > 0) ownChars20(s, ctrlOf(s, al) || a.pid, c => c.uid !== al.uid).forEach(c => heal(s, al.uid, c.uid, n)); } } };
// Natural Purification: Ziel-Fähigkeit oder -Ausrüstung mit Kosten ≤ Anzahl eigener Token-Allies zerstören
FX[23016] = { slots: (s, pid) => [{ label: tr('Fähigkeit oder Ausrüstung'), cands: targetCands(s, pid, { ability: true, equipment: true, filter: c => (c.cost || 0) <= ownTokens24(s, pid).length }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (t && (t.cost || 0) <= ownTokens24(s, it.pl).length) destroy(s, t); } };
// Primal Madness: Held hat Assault 3, Mend 3, Protector und Stealth; am Ende deines Zuges darfst du ihn bereit machen
FX[23017] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 3 : 0, mend: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 3 : 0,
        kw: (s, src, sp, c, k) => (k === 'protector' || k === 'stealth') && c.uid === heroOf(s, sp).uid },
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && heroOf(s, pid).exhausted) trig(s, { id: 23017, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Primal Madness: Held bereit machen?'), 'Primal Madness', '23017:do', a, true), do: (s, a, v) => { if (v) readyCard(s, heroOf(s, a.pid)); } } };
// Wild Rejuvination: an eigenen Helden; zu Zugbeginn 1/1-Treant, wenn er unbeschädigt ist, sonst heilt er 1 an sich
FX[23018] = { slots: (s, pid) => [{ label: tr('Eigener Held'), cands: [heroOf(s, pid).uid], harm: false }], resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 23018, k: 'go', a: { pid, h: c.attachedTo } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); if (!(h.damage > 0)) tok24(s, a.pid, 'treant'); else heal(s, h.uid, h.uid, 1); } } };
// Wild Wrath: 2 Natur an Ziel-Ally, 1/1-Treant
FX[23019] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Nature'); tok24(s, it.pl, 'treant'); } };
// Cobra Sting: an gegnerischen Helden; zu Zugbeginn 1 Natur an ihn; am Zugende, wenn er in diesem Zug 5+ Schaden bekam, alle eigenen Ressourcen bereit
FX[23020] = { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 23020, k: 'dmg', a: { pid, h: c.attachedTo } }); },
        endOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo && dmgTurn24(s, c.attachedTo) >= 5) trig(s, { id: 23020, k: 'res', a: { pid } }); } },
    k: { dmg: (s, a) => { if (findCharacter(s, a.h)) heroDmg(s, a.pid, a.h, 1, 'Nature'); }, res: (s, a) => me(s, a.pid).resources.forEach(r => { r.exhausted = false; }) } };
// Hunter's Focus: Ziel-Ally +2 ATK und Long-Range
FX[23021] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'longRange', turn: s.turn }); } } };
// Interfering Shot: angehängter Ally kann deinen Helden nicht angreifen
FX[23022] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: attachTo16 };
ATTACK_FILTER.push((s, att, list) => { const l = attachedTo(s, att.uid, 23022).filter(o => active(s, o)); if (!l.length) return list; const hs = l.map(o => heroOf(s, ctrlOf(s, o)).uid); return list.filter(d => !hs.includes(d.uid)); });
// Obliterating Trap: Trap; angreifenden Ziel-Ally zerstören, Kosten 4+ → Delve
FX[23023] = { alt: TRAP, slots: (s, pid) => [{ label: tr('Angreifender Ally'), cands: targetCands(s, pid, { ally: true, filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const big = (t.cost || 0) >= 4; destroy(s, t); if (big) delve22(s, it.pl, 'Obliterating Trap'); } };
// Boundless Magic: Eternal; so viele oberste Karten ansehen wie eigene Ressourcen, eine auf die Hand, Rest unter das Deck
FX[23025] = fxMix(eternal22('Boundless Magic'), { resolve: (s, it) => { const n = resCount22(s, it.pl); if (n > 0) q(s, { op: 'call', k: 'E:lookPick', a: { pid: it.pl, n, src: 'Boundless Magic' } }); } });
// Firestarter: 1 Feuer an jeden gegnerischen Helden und Ally, 4 an jeden, der in diesem Zug Feuerschaden bekam
FX[23026] = { resolve: (s, it) => opposingChars(s, it.pl).forEach(c => heroDmg(s, it.pl, c.uid, tms(s, c, 'dealtDt').some(m => m.dt === 'Fire') ? 4 : 1, 'Fire')) };
// Polymorph: Pig: an gegnerischen Ally; er wird 1/1 und ist auch ein Pig; wird er zerstört, heilt dein Held 3 an sich
FX[23027] = { slots: slotAlly(tr('Gegnerischer Ally'), true, { side: 'enemy' }), resolve: (s, it) => { attachTo16(s, it); },
    on: { died: (s, c, d, pid) => { if (c.attachedTo && d.snap.uid === c.attachedTo) trig(s, { id: 23027, k: 'heal', a: { pid } }); } },
    k: { heal: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 3); } } };
STAT_SET.push((s, c, kind) => { const o = attachedTo(s, c.uid, 23027).filter(x => active(s, x)); return o.length ? { v: 1, t: 1e9 } : null; });
// Spark of Brilliance: zwei Karten ziehen, dann eine Handkarte oben aufs Deck
FX[23028] = { resolve: (s, it) => { drawCards(s, me(s, it.pl), 2); q(s, { op: 'call', k: '23028:top', a: { pid: it.pl } }); },
    k: { top: (s, a) => { const p = me(s, a.pid); if (!p.hand.length) return; ask(s, { pid: a.pid, prompt: tr('Spark of Brilliance: Karte oben aufs Deck legen'), src: 'Spark of Brilliance',
            opts: p.hand.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: -(c.cost || 0) })), k: '23028:do', a }); },
        do: (s, a, v) => { const p = me(s, a.pid), i = p.hand.findIndex(c => c.uid === v); if (i < 0) return; const c = p.hand.splice(i, 1)[0]; p.deck.push(c.id); L(s, tr`${p.hero.name} legt eine Karte oben aufs Deck.`, '', a.pid); } } };
// Wildfire: 5 Feuer an Ziel oder 1 Feuer an jeden Gegner
FX[23029] = { modes: (s, pid) => [{ label: tr('5 Feuerschaden an Ziel-Held oder -Ally'), v: 'one', ai: 2 }, { label: tr('1 Feuerschaden an jeden gegnerischen Helden und Ally'), v: 'all', ai: opposingChars(s, pid).length }],
    slots: (s, pid, c, ctx) => ctx && ctx.mode === 'all' ? [] : slotChar(tr('Ziel'), true)(s, pid),
    resolve: (s, it) => { if (it.mode === 'all') opposingChars(s, it.pl).forEach(c => heroDmg(s, it.pl, c.uid, 1, 'Fire')); else { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 5, 'Fire'); } } };
// Blessing of Resolution: an eigenen Monster-Ally; +2/+2 für diese und jede andere angehängte Fähigkeit
FX[23030] = { slots: slotAllyF23(tr('Eigener Monster-Ally'), false, c => isMonster22(c), 'friendly'), resolve: attachTo16,
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo ? 2 * attachCount24(s, c) : 0, hp: (s, src, sp, c) => c.uid === src.attachedTo ? 2 * attachCount24(s, c) : 0 } };
// Divine Redemption: Ally aus deinem Friedhof ins Spiel und diese Fähigkeit anhängen; +5/+5, Protector, Invincible
FX[23031] = { slots: (s, pid) => [{ label: tr('Ally im eigenen Friedhof'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id])), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u || !gyCard(s, u)) return; fromGyToPlay(s, u, it.pl); const c = findCharacter(s, u); if (c && (locate(s, u) || {}).zone === 'party') it.attachTo = u; },
    aura: { ...attachAura(5, 5), kw: (s, src, sp, c, k) => (k === 'protector' || k === 'invincible') && !!src.attachedTo && c.uid === src.attachedTo } };
// Hammer of Vengeance: bereiten gegnerischen Ziel-Ally erschöpfen; dein Held darf unverhinderbaren Heiligschaden in Höhe von dessen ATK an einen anderen Ziel-Ally machen; Delve
FX[23032] = { slots: (s, pid) => [{ label: tr('Bereiter gegnerischer Ally'), cands: targetCands(s, pid, { ally: true, side: 'enemy', filter: c => !c.exhausted }), harm: true },
        { label: tr('Anderer Ziel-Ally (Heiligschaden)'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 1, harm: true, notSame: 0 }],
    resolve: (s, it) => { const a = T1(s, it, 0), u2 = T(it, 1)[0]; if (a) { exhaust(s, a); const n = atkOf(s, a, {}); if (u2 && u2 !== a.uid && n > 0 && findCharacter(s, u2)) heroDmg(s, it.pl, u2, n, 'Holy', { unprev: true }); } delve22(s, it.pl, 'Hammer of Vengeance'); } };
// Hand of Devotion: nur im Zug eines Gegners; Held hat Protector und Sentinel in diesem Zug
FX[23033] = { canPlay: (s, pid) => s.activePlayer !== pid || tr('Nur im Zug eines Gegners'), resolve: (s, it) => { const h = heroOf(s, it.pl); addTM(h, { k: 'protector', turn: s.turn }); addTM(h, { k: 'sentinel', turn: s.turn }); } };
// Monstrous Vengeance: wird ein eigener Monster-Ally zerstört, darfst du einen gegnerischen Ziel-Ally zerstören; am Zugende zerstören
FX[23034] = { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl === pid && isMonster22(CARDS[d.snap.id]) && isAllyCard(CARDS[d.snap.id])) trig(s, { id: 23034, k: 'ask', a: { pid } }); },
        endOfTurn: (s, c, d, pid) => trig(s, { id: 23034, k: 'end', a: { uid: c.uid } }) },
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Monstrous Vengeance: gegnerischen Ally zerstören?'), 'Monstrous Vengeance', targetCands(s, a.pid, { ally: true, side: 'enemy' }), 'E:optDestroy', a),
        end: (s, a) => { const c = findCharacter(s, a.uid); if (c) destroy(s, c); } } };
// Tower of Radiance: kommt mit vier radiance counters; zu Zugbeginn einen entfernen, keiner mehr → zerstören; Held Assault 1 und Mend 1 je Zähler
FX[23035] = { enterCounters: { radiance: 4 },
    aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? ((src.counters || {}).radiance || 0) : 0, mend: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? ((src.counters || {}).radiance || 0) : 0 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23035, k: 'tick', a: { uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, 'radiance', 1); if (!((c.counters || {}).radiance > 0)) destroy(s, c); } } };
// Faithful Dispel: Ziel-Fähigkeit zerstören, Karte ziehen
FX[23036] = { slots: (s, pid) => [{ label: tr('Ziel-Fähigkeit'), cands: targetCands(s, pid, { ability: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); drawCards(s, me(s, it.pl), 1); } };
// Mind Shatter: 3 Schatten an Ziel; bekam ein Held so Schaden, wirft sein Controller eine Karte ab
FX[23037] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 3, 'Shadow', { after: { k: '23037:chk', a: { uid: t.uid } } }); },
    k: { chk: (s, a) => { const t = findCharacter(s, a.uid); if (a.dealt > 0 && t && t.type === 'Hero') q(s, { op: 'call', k: 'E:discard', a: { pid: ctrlOf(s, t), n: 1, src: 'Mind Shatter' } }); } } };
// Monstrous Intervention: eigene Monster-Helden und -Allies sind in diesem Zug Invincible
FX[23038] = { resolve: (s, it) => ownMonsters22(s, it.pl).forEach(c => addTM(c, { k: 'invincible', turn: s.turn })) };
// Power Word: Resurrection: an Ziel-Ally; greift er an, darfst du einen Ally mit geringeren Kosten aus deinem Friedhof ins Spiel bringen
FX[23039] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16,
    on: { attacks: (s, c, d, pid) => { if (c.attachedTo && d.att === c.attachedTo) trig(s, { id: 23039, k: 'ask', a: { pid, uid: c.attachedTo } }); } },
    k: { ask: (s, a) => { const al = findCharacter(s, a.uid); if (!al) return; const cst = al.cost || 0;
            mayPick(s, a.pid, tr('Power Word: Resurrection: Ally aus dem Friedhof ins Spiel?'), 'Power Word: Resurrection', gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && (c.cost || 0) < cst), '23039:do', a, u => ((gyCard(s, u) || {}).c || {}).cost || 0); },
        do: (s, a, v) => { if (v && gyCard(s, v)) fromGyToPlay(s, v, a.pid); } } };
// Shadow Word: Corruption: an eigenen Monster-Ally +1/+1; Kampfschaden an einem Helden → oberste drei Karten seines Controllers entfernen
FX[23040] = { slots: slotAllyF23(tr('Eigener Monster-Ally'), false, c => isMonster22(c), 'friendly'), resolve: attachTo16, aura: attachAura(1, 1),
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 23040, k: 'go', a: { pid, opp: d.tpid } }); } },
    k: { go: (s, a) => rfgTop24(s, a.opp, 3, 'Shadow Word: Corruption') } };
const rfgTop24 = (s, pid, n, src) => { const p = me(s, pid); if (!p) return 0; let k = 0; for (; k < n && p.deck.length; k++) { const x = makeCardInst(p.deck.pop(), false, pid); x.faceDown = false; (p.removed = p.removed || []).push(x); } if (k) L(s, tr`${src}: ${k} Karte(n) von ${p.hero.name} aus dem Spiel entfernt.`, '', pid); return k; };
// Decisive Strike: Ziel erschöpfen und 2 Nahkampfschaden
FX[23042] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; exhaust(s, t); heroDmg(s, it.pl, t.uid, 2, 'Melee'); } };
// Extortion: gegnerischen Ziel-Ally bereit machen und bis Zugende übernehmen; Ferocity und Stealth, greift nur Helden an
FX[23043] = { slots: slotAlly(tr('Gegnerischer Ally'), true, { side: 'enemy' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const from = ctrlOf(s, t); readyCard(s, t); changeControl(s, t, it.pl); for (const k of ['ferocity', 'stealth', 'onlyHeroes24']) addTM(t, { k, turn: s.turn });
        s.delayed = s.delayed || []; s.delayed.push({ at: 'nextEnd', k: '23043:back', a: { uid: t.uid, to: from }, pid: it.pl, srcId: 23043, srcName: 'Extortion' }); },
    k: { back: (s, a) => { const t = findCharacter(s, a.uid); if (t && (locate(s, t.uid) || {}).zone === 'party') changeControl(s, t, a.to); } } };
ATTACK_FILTER.push((s, att, list) => hasTM(s, att, 'onlyHeroes24') ? list.filter(d => d.type === 'Hero') : list);
// Monstrous Rush: Finishing Move – bis zu fünf [Rogue]-Fähigkeiten aus dem Friedhof entfernen; so viele aus Assault 3, Long-Range, Sentinel, Smash, Stealth wählen; Ziel-Monster hat sie in diesem Zug
const rogueAbGy24 = (s, pid) => me(s, pid).graveyard.filter(c => (CARDS[c.id] || c).type === 'Ability' && ((CARDS[c.id] || c).allowedClasses || []).includes('Rogue'));
const RUSH24 = [['assault3', 'Assault 3'], ['longRange', 'Long-Range'], ['sentinel', 'Sentinel'], ['smash', 'Smash'], ['stealth', 'Stealth']];
FX[23044] = { xRange: (s, pid) => ({ min: 0, max: Math.min(5, rogueAbGy24(s, pid).length) }), slots: slotChar(tr('Ziel-Monster'), false, { filter: c => isMonster22(c) }),
    addCost: (s, it) => { let n = it.x || 0; for (const c of [...rogueAbGy24(s, it.pl)]) { if (n <= 0) break; gyRemove(s, c.uid); n--; } const k = it.x || 0;
        if (k <= 0 || k >= 5) { it.rush24 = k >= 5 ? RUSH24.map(r => r[0]) : []; finishPrep(s); return; }
        pickN15(s, it.pl, tr('Monstrous Rush: Kräfte wählen'), 'Monstrous Rush', RUSH24.map(([v, label], i) => ({ label, v, ai: 5 - i })), k, '23044:pick', {}); },
    resolve: (s, it) => { const t = T1(s, it); if (!t || !isMonster22(t)) return; for (const k of it.rush24 || []) addTM(t, k === 'assault3' ? { k: 'assault', v: 3, turn: s.turn } : { k, turn: s.turn }); },
    k: { pick: (s, a, list) => { const it = s.chainPrep; if (!it) return; it.rush24 = list || []; finishPrep(s); } } };
// Restless Blades: eigene Waffen +1 ATK; Held hat Infinite Wield
FX[23045] = { aura: { watk: (s, src, sp, w) => ctrlOf(s, w) === sp ? 1 : 0, kw: (s, src, sp, c, k) => k === 'infiniteWield' && c.uid === heroOf(s, sp).uid } };
// Slaughter: Ziel-Ally oder -Waffe mit Kosten ≤ 4 zerstören; wenn ja, so viele +1-ATK-Zähler auf eine eigene Waffe wie dessen ATK
FX[23046] = { slots: (s, pid) => [{ label: tr('Ally oder Waffe (Kosten ≤ 4)'), cands: targetCands(s, pid, { ally: true, weapon: true, filter: c => (c.cost || 0) <= 4 }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t || (t.cost || 0) > 4) return; const n = t.type === 'Weapon' ? weaponAtk(s, t) : atkOf(s, t, {}); if (!destroy(s, t) || n <= 0) return;
        const ws = heroOf(s, it.pl).weapons; if (!ws.length) return; mustPick(s, it.pl, tr`Slaughter: ${n} +1-ATK-Zähler auf welche Waffe?`, 'Slaughter', ws.map(w => w.uid), '23046:do', { n }); },
    k: { do: (s, a, v) => { const w = v && findCharacter(s, v); if (w) addCounter(s, w, 'atk1', a.n); } } };
// Trickster's Reflex: eigene Monster haben in diesem Zug Stealth und können von Gegnern nicht anvisiert werden
FX[23047] = { resolve: (s, it) => ownMonsters22(s, it.pl).forEach(c => { addTM(c, { k: 'stealth', turn: s.turn }); addTM(c, { k: 'spellshield', turn: s.turn }); }) };
// Ancestral Revival: nur im Zug eines Gegners; in diesem Zug zerstörten Ally aus deinem Friedhof ins Spiel, mit Schaden = Health − 1
FX[23048] = { canPlay: (s, pid) => s.activePlayer !== pid || tr('Nur im Zug eines Gegners'),
    slots: (s, pid) => [{ label: tr('In diesem Zug zerstörter Ally'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id]) && c.gyTurn24 === s.turn), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u || !gyCard(s, u)) return; fromGyToPlay(s, u, it.pl); const c = findCharacter(s, u); if (c) c.damage = Math.max(0, hpOf(s, c) - 1); } };
onEvt('died', (s, d) => { const l = gyCard(s, d.snap.uid); if (l) l.c.gyTurn24 = s.turn; });
// Arc Heal: 4 Heilung beliebig auf eigene Ziel-Helden und -Allies verteilen
FX[23049] = { slots: (s, pid) => [{ label: tr('Eigene Ziele (4 Heilung verteilen)'), cands: targetCands(s, pid, { char: true, side: 'friendly' }), min: 1, max: 4, harm: false }],
    payExtra: (s, it) => divideHealCost(4)(s, it), resolve: (s, it) => T(it).forEach(u => heroHeal(s, it.pl, u, (it.extra.div || {})[u] || 0)) };
// Call of Lightning: 5 Natur beliebig verteilt
FX[23050] = { slots: (s, pid) => [{ label: tr('Ziele (5 Naturschaden verteilen)'), cands: targetCands(s, pid, { char: true }), min: 1, max: 5, harm: true }], addCost: divideAddCost(() => 5),
    resolve: (s, it) => T(it).forEach(u => { const n = (it.extra.div || {})[u] || 0; if (n > 0 && findCharacter(s, u)) heroDmg(s, it.pl, u, n, 'Nature'); }) };
// Force of Earth: Ziel +1 ATK und Sentinel
FX[23051] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 1, turn: s.turn }); addTM(t, { k: 'sentinel', turn: s.turn }); } } };
// Unleashed Rage: an eigenen Ally; Held hat Assault X (X = ATK des angehängten Allies)
FX[23052] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    aura: { assault: (s, src, sp, c) => { if (c.uid !== heroOf(s, sp).uid || !src.attachedTo) return 0; const a = findCharacter(s, src.attachedTo); return a ? atkOf(s, a, {}) : 0; } } };
// Boundless Hellfire: Eternal; 1 Feuer je eigener Ressource an jeden Helden und Ally
FX[23053] = fxMix(eternal22('Boundless Hellfire'), { resolve: (s, it) => { const n = resCount22(s, it.pl); if (n > 0) allPl(s).flatMap(p => partyOf(p)).forEach(c => heroDmg(s, it.pl, c.uid, n, 'Fire')); } });
// Dark Intent: Zusatzkosten 2 Schaden auf deinen Helden; an eigenen Ally +2/+2; würde er einem gegnerischen Ally tödlichen Kampfschaden zufügen, wird dieser stattdessen entfernt
FX[23054] = { slots: slotAlly(tr('Eigener Ally'), false, { side: 'friendly' }), addCost: (s, it) => { putDamage(s, heroOf(s, it.pl), 2); finishPrep(s); }, resolve: attachTo16, aura: attachAura(2, 2) };
FATAL_DEST.push((s, a) => { const h = (a.tm || []).filter(m => m.k === 'hitBy' && m.cmb && m.turn === s.turn).pop(); if (!h) return null; const src = findCharacter(s, h.by);
    return src && isFoePid(s, ctrlOf(s, src), ctrlOf(s, a)) && attachedTo(s, src.uid, 23054).some(o => active(s, o)) ? 'removed' : null; });
// Drain Soul: 2 Schatten an Ziel-Ally, Held heilt 2 an sich
FX[23055] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Shadow'); const h = heroOf(s, it.pl); heal(s, h.uid, h.uid, 2); } };
// Hand of Gul'dan: 6 Schatten an Ziel; bekommt ein Ally so tödlichen Schaden, Token-Kopie unter deiner Kontrolle, auch ein Demon
FX[23057] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 6, 'Shadow', { after: { k: '23057:chk', a: { pid: it.pl, uid: t.uid, id: t.id } } }); },
    k: { chk: (s, a) => { const t = findCharacter(s, a.uid); if (!(a.dealt > 0) || !t || !isAllyLike(t) || (t.damage || 0) < hpOf(s, t)) return;
        const tk = makeToken(s, a.id, a.pid, { isToken: true, allyTypes: [...new Set([...((CARDS[a.id] || {}).allyTypes || []), 'Demon'])] }); if (tk && t.b && (t.b.atk !== tk.atk || t.b.hp !== tk.hp)) { tk.b = { ...tk.b, atk: t.b.atk, hp: t.b.hp }; tk.atk = t.b.atk; tk.hp = t.b.hp; } } } };
// Champion's Shout: eigene Allies +1/+1 je eigener Ausrüstung
FX[23058] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? ownEquip24(s, sp).length : 0, hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? ownEquip24(s, sp).length : 0 } };
// Concussion Blow: Ziel erschöpfen; Ongoing: (1), [Activate] >>> nächster Schaden an erschöpftem Ziel in diesem Zug doppelt
FX[23059] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); },
    powers: [actPow('conc', tr('Nächster Schaden am erschöpften Ziel doppelt'), { cost: 1, slots: slotChar(tr('Erschöpftes Ziel'), true, { filter: c => !!c.exhausted }),
        resolve: (s, it) => { const t = T1(s, it); if (t && t.exhausted) addTM(t, { k: 'dbl24', turn: s.turn }); } })] };
DMG_FINAL.push((s, o, t, src, amt) => { if (!(amt > 0) || !t.tm) return amt; const m = t.tm.find(x => x.k === 'dbl24' && x.turn === s.turn && !x.used); if (!m) return amt; m.used = true; return amt * 2; });
// Fearless Strike: eigene Waffen +4 ATK in diesem Zug
FX[23060] = { resolve: (s, it) => addPE(s, it.pl, { k: 'fearless24', v: 4 }) };
WATK_MODS.push((s, w) => { const pid = ctrlOf(s, w); return pid && s.pe ? pes(s, pid, 'fearless24').reduce((n, m) => n + m.v, 0) : 0; });
// Guardian's Endurance: Held hat Protector; +5 [Health], solange du eine Ausrüstung kontrollierst
FX[23061] = { aura: { kw: (s, src, sp, c, k) => k === 'protector' && c.uid === heroOf(s, sp).uid, hp: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && ownEquip24(s, sp).length ? 5 : 0 } };
// Terrifying Shout: Ziel-Ally oder -Ausrüstung oben auf das Deck seines Besitzers
FX[23062] = { slots: (s, pid) => [{ label: tr('Ally oder Ausrüstung'), cands: targetCands(s, pid, { ally: true, equipment: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) leavePlay(s, t, 'deckTop', { destroyed: false }); } };
// Aspect of Thrall: Ongoing: in deinem Zug eine eigene Aspect-of-Thrall-Fähigkeit erschöpfen >>> Wirkung
const aspectCands24 = (s, pid) => (me(s, pid).ongoing || []).filter(o => isAspect24(o) && !o.exhausted && ctrlOf(s, o) === pid);
const aspect24 = (id, label, o) => ({ ...(o.extra || {}), powers: [{ key: 'aspect', label, myTurn: true, slots: o.slots,
        canUse: (s, pid) => aspectCands24(s, pid).length > 0 || tr('Keine bereite Aspect-of-Thrall-Fähigkeit'),
        payExtra: (s, it, src) => ask(s, { pid: it.pl, prompt: tr`${CARDS[id].name}: Aspect of Thrall erschöpfen`, src: CARDS[id].name, opts: aspectCands24(s, it.pl).map(c => ({ label: c.name, v: c.uid, ai: c.uid === src.uid ? 2 : 1 })), k: 'E:aspectPay24', a: {} }),
        resolve: o.go }] });
EK.aspectPay24 = (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v); if (!it || !c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); finishPrep(s); };
FX[23063] = aspect24(23063, tr('Held heilt 1 an Ziel'), { slots: slotChar(tr('Ziel'), false), go: (s, it) => { const t = T(it)[0]; if (t) heroHeal(s, it.pl, t, 1); } });
FX[23064] = aspect24(23064, tr('Karte ziehen, dann abwerfen'), { go: (s, it) => { drawCards(s, me(s, it.pl), 1); q(s, { op: 'call', k: 'E:discard', a: { pid: it.pl, n: 1, src: "Thrall's Doubt" } }); } });
FX[23065] = aspect24(23065, tr('1 Feuerschaden an gegnerischen Ziel-Helden'), { slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }), go: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 1, 'Fire'); } });
// Thrall's Patience: 2/1-Earth-Elemental; greift dein Held an und du kontrollierst vier erschöpfte Aspect-of-Thrall-Fähigkeiten → alle vier zerstören, dann Thrall the Earth-Warder aus Deck/Hand ins Spiel
FX[23066] = aspect24(23066, tr('2/1-Earth-Elemental'), { go: (s, it) => tok24(s, it.pl, 'earthEle2'),
    extra: { on: { attacks: (s, c, d, pid) => { if (d.att === heroOf(s, pid).uid && (me(s, pid).ongoing || []).filter(o => isAspect24(o) && o.exhausted && ctrlOf(s, o) === pid).length >= 4) trig(s, { id: 23066, k: 'thrall', a: { pid } }); } },
        k: { thrall: (s, a) => { const p = me(s, a.pid); const l = (p.ongoing || []).filter(o => isAspect24(o) && o.exhausted && ctrlOf(s, o) === a.pid); if (l.length < 4) return; let n = 0; for (const o of l.slice(0, 4)) if (destroy(s, o)) n++; if (n < 4) return;
            const hi = p.hand.findIndex(c => c.id === 23009); let c = null; if (hi >= 0) c = p.hand.splice(hi, 1)[0]; else { const di = p.deck.lastIndexOf(23009); if (di >= 0) { p.deck.splice(di, 1); c = makeCardInst(23009, false, a.pid); } shuffleInPlace(p); }
            if (c) { L(s, tr`Thrall's Patience: ${c.name} kommt ins Spiel.`, '', a.pid); becomeHero(s, p, c); } } } } });
// Courage / Power: angehängter Ally +2 [Health] / +2 ATK
FX[23067] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(0, 2) };
FX[23071] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(2, 0) };
// Monstrous Heal: Held heilt 3 an jedem eigenen Monster
FX[23068] = { resolve: (s, it) => ownMonsters22(s, it.pl).forEach(c => heroHeal(s, it.pl, c.uid, 3)) };
// Monstrous Regeneration: an eigenen Monster-Ally +1/+1 und Mend 1
FX[23069] = { slots: slotAllyF23(tr('Eigener Monster-Ally'), false, c => isMonster22(c), 'friendly'), resolve: attachTo16, aura: { ...attachAura(1, 1), mend: (s, src, sp, c) => c.uid === src.attachedTo ? 1 : 0 } };
// Monstrous Strength: eigene Monster +2 ATK
FX[23070] = { resolve: (s, it) => ownMonsters22(s, it.pl).forEach(c => addTM(c, { k: 'atk', v: 2, turn: s.turn })) };
for (let id = 23010; id <= 23071; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Allies (24, 41, 56, 73–120)
// Uberserc: "This ally can attack two opposing heroes and/or allies at the same time." (Mehrere Verteidiger: engine.js multiAtkOf)
FX[23024] = { multiAtk: 2 };
// Shadowy Apparition: Ferocity; +1 ATK beim Angriff auf Helden je gegnerischer entfernter Karte; Schaden an einem Helden → stattdessen so viele oberste Karten seines Controllers entfernen; am Ende deines Zuges auf die Hand
const foeRemoved24 = (s, pid) => foePids(s, pid).reduce((n, i) => n + ((me(s, i) || {}).removed || []).length, 0);
FX[23041] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && ctx && ctx.attacking && ctx.target && ctx.target.type === 'Hero' ? foeRemoved24(s, sp) : 0 },
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23041, k: 'back', a: { uid: c.uid } }); } },
    k: { back: (s, a) => { const c = findCharacter(s, a.uid); if (c && (locate(s, c.uid) || {}).zone === 'party') bounce(s, c); } } };
DMG_FINAL.push((s, o, t, src, amt) => { if (!(amt > 0) || !src || src.id !== 23041 || t.type !== 'Hero' || !active(s, src)) return amt; rfgTop24(s, ctrlOf(s, t), amt, 'Shadowy Apparition'); return 0; });
// Frenzied Doomguard: Smash; Smash-Schaden +2
FX[23056] = { aura: { dmgOut: (s, src, sp, from, t, o) => from && from.uid === src.uid && o && o.smash ? 2 : 0 } };
// Aaron Goodchilde: Eternal, Protector; zerstört → Held darf 1 Nahkampf je eigener Ressource an beschädigten Ziel-Ally
FX[23073] = fxMix(eternal22('Aaron Goodchilde'), { leave: onDestroyed(23073),
    k: { died: (s, a) => mayPick(s, a.pid, tr('Aaron Goodchilde: Schaden an beschädigten Ziel-Ally?'), 'Aaron Goodchilde', targetCands(s, a.pid, { ally: true, filter: c => (c.damage || 0) > 0 }), '23073:do', a),
        do: (s, a, v) => { const n = resCount22(s, a.pid); if (v && n > 0) heroDmg(s, a.pid, v, n, 'Melee'); } } });
// Alaria the Huntress: +4 ATK beim Angriff auf einen Helden
FX[23074] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && ctx && ctx.attacking && ctx.target && ctx.target.type === 'Hero' ? 4 : 0 } };
// Ashton Barstow: (2) weniger, wenn ein Gegner einen Ally mit Kosten 4+ kontrolliert
FX[23075] = { selfCost: (s, pid) => opposingChars(s, pid, true).some(c => (c.cost || 0) >= 4) ? -2 : 0 };
// Darkstalker Soran: Elusive; erster Kampfschaden an verteidigendem Helden (einmal je Partie) → hat bis zum Verlassen "eigene Allies +2/+2"
FX[23079] = { on: { dmg: (s, c, d, pid) => { if (c.soran24 || d.src !== c.uid || !d.combat || !(d.amt > 0) || !s.battle || !isDefUid(s, d.tgt) || (findCharacter(s, d.tgt) || {}).type !== 'Hero') return; if (s.soran24 && s.soran24[c.uid]) return;
        (s.soran24 = s.soran24 || {})[c.uid] = 1; c.soran24 = true; } },
    aura: { atk: (s, src, sp, c) => src.soran24 && isAllyLike(c) && ctrlOf(s, c) === sp ? 2 : 0, hp: (s, src, sp, c) => src.soran24 && isAllyLike(c) && ctrlOf(s, c) === sp ? 2 : 0 } };
// Earthseer Dambrak: Harmonize; spielst du einen anderen Ally mit Kosten 4+, darfst du (1) zahlen und eine Karte ziehen
FX[23080] = { on: { cardPlayed: (s, c, d, pid) => { const k = d.card; if (d.pid === pid && k && k.uid !== c.uid && isAllyCard(CARDS[k.id] || k) && ((CARDS[k.id] || k).cost || 0) >= 4) trig(s, { id: 23080, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr('Earthseer Dambrak: (1) zahlen und eine Karte ziehen?'), 'Earthseer Dambrak', '23080:do', a, true); },
        do: (s, a, v) => { if (v && payRes(me(s, a.pid), 1)) drawCards(s, me(s, a.pid), 1); } } };
// Elementalist Arax: Assault 1 und Mend 1 je eigener Ausrüstung
FX[23081] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid ? ownEquip24(s, sp).length : 0, mend: (s, src, sp, c) => c.uid === src.uid ? ownEquip24(s, sp).length : 0 } };
// Goetia: (3) weniger, wenn du in diesem Zug eine Fähigkeit gespielt hast
onEvt('cardPlayed', (s, d) => { if (d.card && (CARDS[d.card.id] || d.card).type === 'Ability') addPE(s, d.pid, { k: 'abil24' }); });
FX[23082] = { selfCost: (s, pid) => s.pe && pes(s, pid, 'abil24').length ? -3 : 0 };
// Gretta Grindstone: +1 [Health] und Protector mit eigener Rüstung
const hasArmor24 = (s, pid) => heroOf(s, pid).armors.some(a => a.type === 'Armor');
FX[23083] = { aura: { hp: (s, src, sp, c) => c.uid === src.uid && hasArmor24(s, sp) ? 1 : 0, kw: (s, src, sp, c, k) => k === 'protector' && c.uid === src.uid && hasArmor24(s, sp) } };
// Jaelen the Ripper: Elusive, Stealth; fügt er tödlichen Schaden zu, auch 5 Nahkampf an gegnerischen Ziel-Helden
FX[23084] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.fatal && d.amt > 0) trig(s, { id: 23084, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Jaelen the Ripper: 5 Nahkampfschaden an gegnerischen Helden'), 'Jaelen the Ripper', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '23084:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 5, dt: 'Melee' }); } } };
// Jarius Blackwood: wird an eigenem Helden/Ally geheilt, darfst du (1) zahlen → 1/1-Treant
FX[23085] = { on: { healed: (s, c, d, pid) => { if (d.amt > 0 && d.tpid === pid) trig(s, { id: 23085, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => { if (getReadyRes(me(s, a.pid)) >= 1) yesNo(s, a.pid, tr('Jarius Blackwood: (1) zahlen für einen 1/1-Treant?'), 'Jarius Blackwood', '23085:do', a, true); }, do: (s, a, v) => { if (v && payRes(me(s, a.pid), 1)) tok24(s, a.pid, 'treant'); } } };
// Kedan Burstbeard: Eintritt mit eigener Ausrüstung → darf 1 Arkan an jeden gegnerischen Ally
FX[23087] = { enter: (s, c, pid) => { if (ownEquip24(s, pid).length) trig(s, { id: 23087, k: 'ask', a: { pid, uid: c.uid } }); },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Kedan Burstbeard: 1 Arkanschaden an jeden gegnerischen Ally?'), 'Kedan Burstbeard', '23087:do', a, true),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) opposingChars(s, a.pid, true).forEach(c => dealDamage(s, { src: a.uid, tgt: c.uid, amt: 1, dt: 'Arcane' })); } } };
// Kraven the Gravebound: Eintritt → darfst einen anderen eigenen Ally zerstören; wenn ja, 3/3-Ghoul
FX[23088] = { enter: (s, c, pid) => trig(s, { id: 23088, k: 'ask', a: { pid, uid: c.uid } }),
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Kraven the Gravebound: anderen eigenen Ally zerstören?'), 'Kraven the Gravebound', ownAllies20(s, a.pid, c => c.uid !== a.uid).map(c => c.uid), '23088:do', a, u => (findCharacter(s, u) || {}).isToken ? 2 : -1),
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c && destroy(s, c)) tok24(s, a.pid, 'ghoul'); } } };
// Naasi: Protector; Eintritt → heilt 2 an Ziel
FX[23089] = { enter: (s, c, pid) => trig(s, { id: 23089, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Naasi: 2 Schaden heilen'), 'Naasi', targetCands(s, a.pid, { char: true }), '23089:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? (findCharacter(s, u).damage || 0) : -5),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) heal(s, a.uid, v, 2); } } };
// Philosopher Kirilenko: Protector; Eintritt mit 15+ Schaden am eigenen Helden → heilt 7 an ihm
FX[23090] = { enter: (s, c, pid) => { if ((heroOf(s, pid).damage || 0) >= 15) trig(s, { id: 23090, k: 'go', a: { pid, uid: c.uid } }); }, k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, 7); } } };
// Renzo Soulfang: zu Zugbeginn, mit weniger Ressourcen als jeder Gegner → 3 Schatten an jeden gegnerischen Helden, heilt je Schaden 1 an deinem Helden
FX[23091] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && foePids(s, pid).filter(i => !me(s, i).out).every(i => resCount22(s, pid) < resCount22(s, i))) trig(s, { id: 23091, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => foePids(s, a.pid).filter(i => !me(s, i).out).forEach(i => dealDamage(s, { src: a.uid, tgt: heroOf(s, i).uid, amt: 3, dt: 'Shadow', after: { k: '23091:heal', a } })),
        heal: (s, a) => { if (a.dealt > 0 && findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.dealt); } } };
// Sergeant Corsetti: Eintritt → 2 Nahkampf an erschöpften gegnerischen Ziel
FX[23092] = { enter: (s, c, pid) => trig(s, { id: 23092, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Sergeant Corsetti: 2 Nahkampfschaden an erschöpftes Ziel'), 'Sergeant Corsetti', targetCands(s, a.pid, { char: true, side: 'enemy', filter: c => !!c.exhausted }), '23092:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 2, dt: 'Melee' }); } } };
// Shadowseer Thraner: Eintritt → oberste Karte aufdecken; Fähigkeit/Ally/Ausrüstung → Ziel-Gegner entfernt so viele oberste Karten wie deren Kosten
FX[23093] = { enter: (s, c, pid) => trig(s, { id: 23093, k: 'go', a: { pid } }),
    k: { go: (s, a) => revealTop22(s, a.pid, 'Shadowseer Thraner', '23093:chk', a),
        chk: (s, a) => { const cd = CARDS[a.top]; /* aufgedeckte Karte (auch nach Warp) */ if (!cd || !(cd.type === 'Ability' || isAllyCard(cd) || isEquip(cd)) || !(cd.cost > 0)) return; pickOpp22(s, a.pid, 'Shadowseer Thraner', '23093:opp', { ...a, n: cd.cost }); },
        opp: (s, a, v) => { if (v) rfgTop24(s, v, a.n, 'Shadowseer Thraner'); } } };
// Taliax the Ironjaw: Protector; mit Waffe doppelte ATK, mit Rüstung doppelte [Health]
FX[23094] = { aura: { atk: (s, src, sp, c, ctx) => { if (c.uid !== src.uid || !heroOf(s, sp).weapons.length || src._tal24) return 0; src._tal24 = 1; try { return atkOf(s, c, ctx); } finally { delete src._tal24; } },
    hp: (s, src, sp, c) => { if (c.uid !== src.uid || !hasArmor24(s, sp) || src._tal24h) return 0; src._tal24h = 1; try { return hpOf(s, c); } finally { delete src._tal24h; } } } };
// Velen, Prophet of the Naaru: am Ende deines Zuges 5 unverhinderbarer Heiligschaden an gegnerischen [Horde]- oder Monster-Ziel; tödlich → Karte ziehen
FX[23095] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23095, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Velen: 5 Heiligschaden an [Horde]- oder Monster-Ziel'), 'Velen, Prophet of the Naaru', targetCands(s, a.pid, { char: true, side: 'enemy', filter: c => facIs(c, 'Horde') || isMonster22(c) }), '23095:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 5, dt: 'Holy', unprev: true, after: { k: '23095:chk', a: { ...a, t: v } } }); },
        chk: (s, a) => { const t = findCharacter(s, a.t); if (a.dealt > 0 && (!t || (t.damage || 0) >= hpOf(s, t))) drawCards(s, me(s, a.pid), 1); } } };
// Zalabar the Dark Tinkerer: Elusive; am Ende deines Zuges 1 Schatten je Ally im Friedhof des Ziel-Helden-Controllers an diesen Helden, dann heilt er so viel an deinem Helden
FX[23096] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23096, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Zalabar: Ziel-Held'), 'Zalabar the Dark Tinkerer', targetCands(s, a.pid, { hero: true }), '23096:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? -5 : me(s, ctrlOf(s, findCharacter(s, u))).graveyard.filter(c => isAllyCard(CARDS[c.id])).length),
        do: (s, a, v) => { const h = v && findCharacter(s, v); if (!h || !findCharacter(s, a.uid)) return; const n = me(s, ctrlOf(s, h)).graveyard.filter(c => isAllyCard(CARDS[c.id])).length; if (n > 0) dealDamage(s, { src: a.uid, tgt: v, amt: n, dt: 'Shadow', after: { k: '23096:heal', a } }); },
        heal: (s, a) => { if (a.dealt > 0 && findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.dealt); } } };
// Amara Kells: Eintritt → 2 Arkan an Ziel-Held
FX[23097] = { enter: (s, c, pid) => trig(s, { id: 23097, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Amara Kells: 2 Arkanschaden an Ziel-Held'), 'Amara Kells', targetCands(s, a.pid, { hero: true }), '23097:do', a), do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 2, dt: 'Arcane' }); } } };
// Brulu Breaks-the-Land: Smash; je Smash-Schaden ein 1/1-Treant
FX[23098] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.smash && d.amt > 0) trig(s, { id: 23098, k: 'go', a: { pid, n: d.amt } }); } }, k: { go: (s, a) => tok24(s, a.pid, 'treant', a.n) } };
// Daedak the Graveborne: Eternal, Protector; zerstört → 1 Schatten je eigener Ressource an gegnerischen Ziel-Helden, dann heilt dein Held so viel an sich
FX[23099] = fxMix(eternal22('Daedak the Graveborne'), { leave: onDestroyed(23099),
    k: { died: (s, a) => mustPick(s, a.pid, tr('Daedak: gegnerischer Ziel-Held'), 'Daedak the Graveborne', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '23099:do', a),
        do: (s, a, v) => { const n = resCount22(s, a.pid); if (v && n > 0) heroDmg(s, a.pid, v, n, 'Shadow', { after: { k: '23099:heal', a } }); },
        heal: (s, a) => { if (a.dealt > 0) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.dealt); } } } });
// Deathguard Ashleigh: Ausrüstung (2) billiger (min. 1); eigene Waffen +2 ATK, eigene Rüstungen +2 [DEF]
FX[23101] = { aura: { cost: (s, src, sp, pid, card) => pid === sp && isEquip(card) ? { min1: 2 } : 0, watk: (s, src, sp, w) => ctrlOf(s, w) === sp ? 2 : 0, def: (s, src, sp, a) => a.type === 'Armor' && ctrlOf(s, a) === sp ? 2 : 0 } };
// Galvano the Beast Lord: Eintritt → Loyal Spider (1/6 Protector), Angry Wolf (2/1 Ferocity, Sentinel) oder Cunning Monkey (2/2 Stealth?)
// Grok Goreblade: +2/+2 mit eigener Ausrüstung
FX[23103] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && ownEquip24(s, sp).length ? 2 : 0, hp: (s, src, sp, c) => c.uid === src.uid && ownEquip24(s, sp).length ? 2 : 0 } };
// Harudu Cloudshot: +4 ATK beim Angriff auf einen Ally mit Kosten 4+
FX[23104] = { aura: { atk: (s, src, sp, c, ctx) => c.uid === src.uid && ctx && ctx.attacking && ctx.target && isAllyLike(ctx.target) && (ctx.target.cost || 0) >= 4 ? 4 : 0 } };
// Ishael Bloodlight: Protector und Sentinel, solange eine Fähigkeit an ihm hängt
FX[23105] = { aura: { kw: (s, src, sp, c, k) => (k === 'protector' || k === 'sentinel') && c.uid === src.uid && hasAttach24(s, src) } };
// Nadina the Red: Protector; am Ende jedes gegnerischen Zuges ohne Schaden am eigenen Helden darfst du eine Karte ziehen
FX[23108] = { on: { endOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid) && !hurtThisTurn(s, heroOf(s, pid).uid)) trig(s, { id: 23108, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Nadina the Red: Karte ziehen?'), 'Nadina the Red', '23108:do', a, true), do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
// Raso'jin: Protector; Eintritt → zwei 1/1-Treants; +1 ATK je eigenem Token-Ally
FX[23109] = { enter: (s, c, pid) => trig(s, { id: 23109, k: 'go', a: { pid } }), k: { go: (s, a) => tok24(s, a.pid, 'treant', 2) },
    aura: { atk: (s, src, sp, c) => c.uid === src.uid ? ownTokens24(s, sp).length : 0 } };
// Seraxa Brightmix: Elusive; eigene Allies mit angehängter Fähigkeit +2/+2
FX[23110] = { aura: { atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasAttach24(s, c) ? 2 : 0, hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && hasAttach24(s, c) ? 2 : 0 } };
// Sludgelauncher Krillzix: Eintritt → darfst oberste Karte aufdecken; Fähigkeit/Ally/Ausrüstung → Naturschaden in Höhe ihrer Kosten an jeden anderen Helden und Ally
FX[23111] = { enter: (s, c, pid) => trig(s, { id: 23111, k: 'ask', a: { pid, uid: c.uid } }),
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Sludgelauncher Krillzix: oberste Karte aufdecken?'), 'Sludgelauncher Krillzix', '23111:do', a, true),
        do: (s, a, v) => { if (v) revealTop22(s, a.pid, 'Sludgelauncher Krillzix', '23111:hit', a); },
        hit: (s, a) => { const cd = CARDS[a.top]; /* "If you reveal …": auch nach Warp */ if (!cd || !(cd.type === 'Ability' || isAllyCard(cd) || isEquip(cd)) || !(cd.cost > 0) || !findCharacter(s, a.uid)) return;
            allPl(s).flatMap(p => partyOf(p)).filter(c => c.uid !== a.uid).forEach(c => dealDamage(s, { src: a.uid, tgt: c.uid, amt: cd.cost, dt: 'Nature' })); } } };
// Soulstealer Adams: tödlicher Kampfschaden beim Angriff → Karte ziehen
FX[23112] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.fatal && d.amt > 0 && s.battle && s.battle.att === c.uid) trig(s, { id: 23112, k: 'go', a: { pid } }); } }, k: { go: (s, a) => drawCards(s, me(s, a.pid), 1) } };
// Thanu Sunhorn: Protector; wird dein Held geheilt, darf er so viel an einem Ziel-Ally heilen
FX[23114] = { on: { healed: (s, c, d, pid) => { if (d.amt > 0 && d.tgt === heroOf(s, pid).uid) trig(s, { id: 23114, k: 'ask', a: { pid, n: d.amt } }); } },
    k: { ask: (s, a) => mayPick(s, a.pid, tr`Thanu Sunhorn: ${a.n} an Ziel-Ally heilen?`, 'Thanu Sunhorn', targetCands(s, a.pid, { ally: true, filter: c => (c.damage || 0) > 0 }), '23114:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -5),
        do: (s, a, v) => { if (v) heroHeal(s, a.pid, v, a.n); } } };
// Veliana Felblood: am Ende deines Zuges darfst du einen anderen eigenen Ally zerstören → 5 Feuer an gegnerischen Ziel-Helden
FX[23116] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && ownAllies20(s, pid, x => x.uid !== c.uid).length) trig(s, { id: 23116, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Veliana Felblood: anderen eigenen Ally zerstören?'), 'Veliana Felblood', ownAllies20(s, a.pid, c => c.uid !== a.uid).map(c => c.uid), '23116:kill', a, u => (findCharacter(s, u) || {}).isToken ? 2 : -2),
        kill: (s, a, v) => { const c = v && findCharacter(s, v); if (c && destroy(s, c)) mustPick(s, a.pid, tr('Veliana Felblood: 5 Feuerschaden an gegnerischen Helden'), 'Veliana Felblood', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '23116:do', a); },
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 5, dt: 'Fire' }); } } };
// Yunzo the Hexer: (X), [Activate] >>> X Schatten an gegnerischen Ziel-Helden, dann heilt er so viel an deinem Helden
FX[23118] = { powers: [actPow('yunzo', tr('X Schattenschaden, heilen'), { cost: 'X', xRange: (s, pid) => ({ min: 0, max: getReadyRes(me(s, pid)) }), slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }),
    resolve: (s, it, src) => { const t = T(it)[0], c = src || findCharacter(s, it.src); if (t && c && (it.x || 0) > 0) dealDamage(s, { src: c.uid, tgt: t, amt: it.x, dt: 'Shadow', after: { k: '23118:heal', a: { pid: it.pl, uid: c.uid } } }); } })],
    k: { heal: (s, a) => { if (a.dealt > 0 && findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.dealt); } } };
// Zanrix Steelboot: (3), eigene Ausrüstung erschöpfen >>> Ziel-Ally erschöpfen
FX[23119] = { powers: [{ key: 'zanrix', label: tr('Ziel-Ally erschöpfen'), cost: 3, slots: slotAlly(tr('Ziel-Ally'), true),
    canUse: (s, pid) => ownEquip24(s, pid).some(e => !e.exhausted) || tr('Keine bereite Ausrüstung'),
    payExtra: (s, it) => ask(s, { pid: it.pl, prompt: tr('Zanrix Steelboot: Ausrüstung erschöpfen'), src: 'Zanrix Steelboot', opts: ownEquip24(s, it.pl).filter(e => !e.exhausted).map(e => ({ label: e.name, v: e.uid, ai: 1 })), k: 'E:exhPay24', a: {} }),
    resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } }] };
EK.exhPay24 = (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v); if (!it || !c) return abortPrep(s, tr('Keine Karte')); exhaust(s, c); finishPrep(s); };
// Zindalan: Harmonize; Eintritt → 0/3-Earth-Totem mit „Ongoing: Harmonize.“
FX[23120] = { enter: (s, c, pid) => trig(s, { id: 23120, k: 'go', a: { pid } }), k: { go: (s, a) => makeToken(s, 23519, a.pid) } };
CARDS[23519] = { id: 23519, name: 'Earth Totem', type: 'Ally', cost: 0, atk: 0, hp: 3, atkType: 'Nature', faction: 'Neutral', race: 'Totem', allyTypes: ['Totem'], totem: true, text: 'Ongoing: Harmonize.', harmonize: true, isToken: true };
for (const id of [23041, 23056, ...Array.from({ length: 48 }, (_, i) => 23073 + i)]) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
// Galvano the Beast Lord: Eintritt → Loyal Spider (1/6 Protector), Angry Wolf (2/1 Ferocity, Sentinel) oder Cunning Monkey (2/2, Schaden an gegnerischem Helden → Karte ziehen)
CARDS[23509].text = 'When this ally deals damage to an opposing hero, draw a card.';
FX[23509] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 23509, k: 'go', a: { pid } }); } }, k: { go: (s, a) => drawCards(s, me(s, a.pid), 1) } };
FX[23102] = { enter: (s, c, pid) => trig(s, { id: 23102, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => ask(s, { pid: a.pid, prompt: tr('Galvano the Beast Lord: Token wählen'), src: 'Galvano the Beast Lord', opts: [{ label: 'Loyal Spider (1/6, Protector)', v: 'spider', ai: 1 }, { label: 'Angry Wolf (2/1, Ferocity, Sentinel)', v: 'wolf', ai: 2 }, { label: 'Cunning Monkey (2/2)', v: 'monkey', ai: 2 }], k: '23102:do', a }),
        do: (s, a, v) => { if (v) tok24(s, a.pid, v); } } };
delete CARD_ISSUES[23102];
// Lor'themar Theron: oberste Karte jedes Spielers offen; in deinem Zug dürfen so offene Karten gespielt werden – Spielen vom Deck kennt die Engine nicht
// Lor'themar Theron: alle spielen mit offener oberster Deckkarte; im eigenen Zug darf sein Controller jede so aufgedeckte Karte spielen (Kosten normal)
const lorOf24 = s => allPl(s).flatMap(p => p.allies.filter(a => a.id === 23107 && active(s, a)));
FX[23107] = {};
TOP_VISIBLE.push(s => lorOf24(s).length > 0);
DECKTOP_PLAY.push((s, pid) => s.activePlayer === pid && lorOf24(s).some(a => ctrlOf(s, a) === pid) ? { free: false } : null);

// ---------------------------------------------------------------- Allies (121–163)
// General Husam: Protector, Sentinel; kommt mit vier +1/+1-Zählern; greift ein eigener Ally an → +1/+1-Zähler; Schaden an ihm → stattdessen so viele +1/+1-Zähler entfernen
FX[23121] = { enterCounters: { pp1: 4 }, on: { attacks: (s, c, d, pid) => { const a = findCharacter(s, d.att); if (a && isAllyLike(a) && ctrlOf(s, a) === pid) trig(s, { id: 23121, k: 'add', a: { uid: c.uid } }); } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'pp1', 1); } } };
DMG_FINAL.push((s, o, t, src, amt) => { if (!(amt > 0) || t.id !== 23121 || !active(s, t)) return amt; const n = (t.counters || {}).pp1 || 0; if (!n) return amt; const k = Math.min(n, amt); removeCounter(s, t, 'pp1', k); return amt - k; });
// Harbinger Sefu: 1+ Ausrüstung → Stealth, 2+ → Ferocity, 3+ → Sentinel
FX[23122] = { aura: { kw: (s, src, sp, c, k) => { if (c.uid !== src.uid) return false; const n = ownEquip24(s, sp).length; return (k === 'stealth' && n >= 1) || (k === 'ferocity' && n >= 2) || (k === 'sentinel' && n >= 3); } } };
// Neferset Bladelord / Scorpid Keeper / Shadowlancer: Eintritt mit eigener Ausrüstung → Ferocity / Ziel-Gegner wirft eine Karte seiner Wahl ab / Held +2 ATK beim Angriff
const equipEnter24 = (id, go) => ({ enter: (s, c, pid) => { if (ownEquip24(s, pid).length) trig(s, { id, k: 'eq', a: { pid, uid: c.uid } }); }, k: { eq: go } });
FX[23123] = {};   // High Oracle Naseem: Protector (Flag); "all standard classes in all zones" über allyTypes in den Kartendaten (cards24.js)
FX[23124] = equipEnter24(23124, (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'ferocity', turn: s.turn }); });
FX[23129] = fxMix(equipEnter24(23129, (s, a) => pickOpp22(s, a.pid, 'Neferset Scorpid Keeper', '23129:opp', a)), { k: { opp: (s, a, v) => { if (v) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Neferset Scorpid Keeper' } }); } } });
FX[23131] = equipEnter24(23131, (s, a) => { const h = heroOf(s, a.pid); addTM(h, { k: 'atkVsHero', v: 2, turn: s.turn }); addTM(h, { k: 'atkVsAlly', v: 2, turn: s.turn }); });
// Neferset Sentry: in deinem Zug einen anderen eigenen Ally erschöpfen >>> +2 ATK in diesem Zug
FX[23130] = { powers: [{ key: 'sentry', label: tr('+2 ATK (anderen Ally erschöpfen)'), myTurn: true,
    canUse: (s, pid, c) => ownAllies20(s, pid, x => !c || (x.uid !== c.uid && !x.exhausted && !cantExhaust(s, x))).length > 0 || tr('Kein anderer bereiter Ally'),
    payExtra: (s, it, src) => ask(s, { pid: it.pl, prompt: tr('Neferset Sentry: anderen Ally erschöpfen'), src: 'Neferset Sentry', opts: ownAllies20(s, it.pl, x => x.uid !== src.uid && !x.exhausted && !cantExhaust(s, x)).map(x => ({ label: x.name, v: x.uid, ai: x.isToken ? 2 : 1 })), k: 'E:exhPay24', a: {} }),
    resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addTM(c, { k: 'atk', v: 2, turn: s.turn }); } }] };
// Neferset Shadowstalker: Sentinel; greift er an, hat ein anderer Ziel-Held oder -Ally +2 ATK in diesem Zug
FX[23132] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 23132, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Neferset Shadowstalker: anderes Ziel +2 ATK'), 'Neferset Shadowstalker', targetCands(s, a.pid, { char: true, filter: c => c.uid !== a.uid }), '23132:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -2),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } } };
// Herolds (Empower): Okumet (Paladin), Taluret (Priest), Gorlash (Shaman), Mok'drul (Monster), Zog (Death Knight), Zores (Warrior), Kresss (Hunter), Pythisss (Mage), Araxian (Rogue), Bazul (Warlock), Pygmy Firebreather (Monster), Renshol (Druid)
FX[23134] = empower22(23134, 'Paladin', (s, a) => mustPick(s, a.pid, tr('Okumet: nächste 3 Schaden an Ziel verhindern'), 'Okumet, Herald of the Light', targetCands(s, a.pid, { char: true }), '23134:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -5));
FX[23134].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'shield', v: 3, turn: s.turn }); };
FX[23135] = empower22(23135, 'Priest', (s, a) => ask(s, { pid: a.pid, prompt: tr('Taluret: Ziel-Spieler mischt alle Allies aus seinem Friedhof ins Deck?'), src: 'Taluret, Herald of Faith',
    opts: [{ label: tr('Niemand'), v: 0, ai: 0 }, ...allPl(s).filter(p => !p.out).map(p => ({ label: p.hero.name, v: p.id, plSelf: p.id === a.pid, plFoe: p.id !== a.pid, ai: p.id === a.pid ? p.graveyard.filter(c => isAllyCard(CARDS[c.id])).length : -1 }))], k: '23135:do', a }));
FX[23135].k.do = (s, a, v) => { const p = v && me(s, v); if (!p || gyLocked(s, v)) return; const l = p.graveyard.filter(c => isAllyCard(CARDS[c.id])); if (!l.length) return; p.graveyard = p.graveyard.filter(c => !l.includes(c)); l.forEach(c => p.deck.push(deckId(c))); shuffleInPlace(p); L(s, tr`Taluret: ${l.length} Allies ins Deck gemischt.`, '', a.pid); };
FX[23137] = empower22(23137, 'Shaman', (s, a) => divideDamage(s, a.pid, null, a.uid, 4, 'Nature', { char: true }, 'Gorlash, Herald of the Elements'));
FX[23139] = empower22(23139, 'Monster', (s, a) => ownChars20(s, a.pid).forEach(c => { addTM(c, { k: 'atk', v: 3, turn: s.turn }); addTM(c, { k: 'smash', turn: s.turn }); }));
FX[23140] = empower22(23140, 'Death Knight', (s, a) => pickOpp22(s, a.pid, 'Zog, Herald of Death', '23140:opp', a)); FX[23140].k.opp = (s, a, v) => { if (v) millN(s, v, 3); };
FX[23141] = empower22(23141, 'Warrior', (s, a) => { const ws = heroOf(s, a.pid).weapons; if (ws.length) mustPick(s, a.pid, tr('Zores: Ziel-Waffe +2 ATK, Zuschlagen (2) billiger'), 'Zores, Herald of War', ws.map(w => w.uid), '23141:do', a, u => weaponAtk(s, findCharacter(s, u))); });
FX[23141].k.do = (s, a, v) => { const w = v && findCharacter(s, v); if (w) { addTM(w, { k: 'atk', v: 2, turn: s.turn }); addPE(s, a.pid, { k: 'zores24', w: w.uid }); } };
STRIKE_MODS14.push((s, pid, w) => s.pe ? -2 * pes(s, pid, 'zores24').filter(m => m.w === w.uid).length : 0);
FX[23149] = empower22(23149, 'Hunter', (s, a) => pickN22(s, a.pid, tr('Kresss: bis zu zwei Ziele für 2 Fernkampfschaden'), 'Kresss, Herald of the Hunt', targetCands(s, a.pid, { char: true }), 2, '23149:do', a, 0));
FX[23149].k.do = (s, a, list) => (list || []).forEach(u => { if (findCharacter(s, u) && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: u, amt: 2, dt: 'Ranged' }); });
FX[23150] = empower22(23150, 'Mage', (s, a) => yesNo(s, a.pid, tr('Pythisss: zwei Karten ziehen?'), 'Pythisss, Herald of Frost', '23150:do', a, true)); FX[23150].k.do = (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 2); };
FX[23151] = empower22(23151, 'Rogue', (s, a) => addTM(heroOf(s, a.pid), { k: 'atk', v: 4, turn: s.turn }));
FX[23152] = empower22(23152, 'Warlock', (s, a) => mustPick(s, a.pid, tr('Bazul: 3 Schattenschaden an gegnerischen Helden'), 'Bazul, Herald of the Fel', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '23152:do', a));
FX[23152].k.do = (s, a, v) => { if (v && findCharacter(s, a.uid)) { dealDamage(s, { src: a.uid, tgt: v, amt: 3, dt: 'Shadow' }); heal(s, a.uid, heroOf(s, a.pid).uid, 3); } };
FX[23156] = empower22(23156, 'Monster', (s, a) => drawCards(s, me(s, a.pid), 1));
FX[23158] = empower22(23158, 'Druid', (s, a) => mustPick(s, a.pid, tr('Renshol: 3 Schaden an eigenem Ziel heilen'), 'Renshol, Herald of Nature', targetCands(s, a.pid, { char: true, side: 'friendly' }), '23158:do', a, u => findCharacter(s, u).damage || 0));
FX[23158].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (!t || !findCharacter(s, a.uid)) return; const before = t.damage || 0; heal(s, a.uid, v, 3); q(s, { op: 'call', k: '23158:tok', a: { ...a, t: v, before } }); };
FX[23158].k.tok = (s, a) => { const t = findCharacter(s, a.t); const n = Math.max(0, a.before - ((t && t.damage) || 0)); if (n > 0) tok24(s, a.pid, 'treant', n); };
// Dun'zarg: greift er zum ersten Mal im Zug an, hat er in diesem Zug +4 ATK, solange du einen anderen Ogre kontrollierst
FX[23136] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid && c.dun24 !== s.turn) c.dun24 = s.turn; } },
    aura: { atk: (s, src, sp, c) => c.uid === src.uid && src.dun24 === s.turn && ownChars20(s, sp, x => x.uid !== src.uid && hasType(x, 'Ogre')).length ? 4 : 0 } };
// Korbash the Devastator: Conspicuous; Eintritt → je eigenem Ogre einen gegnerischen Ziel-Helden/-Ally erschöpfen; sie können in diesem und im nächsten Zug nicht bereit werden
FX[23138] = { enter: (s, c, pid) => trig(s, { id: 23138, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const n = ownChars20(s, a.pid, x => hasType(x, 'Ogre')).length; const l = targetCands(s, a.pid, { char: true, side: 'enemy' }); if (n && l.length) pickN22(s, a.pid, tr`Korbash: ${Math.min(n, l.length)} gegnerische Ziele erschöpfen`, 'Korbash the Devastator', l, Math.min(n, l.length), '23138:do', a); },
        do: (s, a, list) => (list || []).forEach(u => { const t = findCharacter(s, u); if (t) { exhaust(s, t); t.korb24 = s.turn + 1; } }) } };
READY_BLOCK.push((s, c) => c.korb24 !== undefined && s.turn <= c.korb24);
// Frizzlight: Schaden dieses und anderer eigener Murloc-Allies ist unverhinderbar
DMG_PRE.push((s, o) => { const src = o.src && findCharacter(s, o.src); if (!src || !isMurloc22(src)) return; const pid = ctrlOf(s, src); if (pid && ownAllies20(s, pid, c => c.id === 23143 && active(s, c)).length) o.unprev = true; });
FX[23143] = { murloc24: true };
// Nargle, Fang of the Swarm: am Ende eines gegnerischen Zuges entfernen; wenn ja, alle Nicht-Murloc-Allies zerstören, dann bringen alle Spieler ihre Murloc-Allies aus dem Friedhof ins Spiel
FX[23144] = { on: { endOfTurn: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 23144, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c || removeFromGame(s, c) === false || (locate(s, a.uid) || {}).zone !== 'removed') return;
            allPl(s).flatMap(p => alliesOf(p)).filter(x => !isMurloc22(x)).forEach(x => destroy(s, x)); q(s, { op: 'call', k: '23144:back', a }); },
        back: (s, a) => allPl(s).forEach(p => { if (gyLocked(s, p.id)) return; p.graveyard.filter(x => isAllyCard(CARDS[x.id]) && hasType(CARDS[x.id], 'Murloc')).map(x => x.uid).forEach(u => fromGyToPlay(s, u, p.id)); }) } };
// Ragespike: dieser und andere eigene Murlocs Assault 1
FX[23145] = { aura: { assault: (s, src, sp, c) => isMurloc22(c) && ctrlOf(s, c) === sp ? 1 : 0 } };
// Shiverspine: fügt dieser oder ein anderer eigener Murloc einem gegnerischen Helden Schaden zu, heilt dieser Ally so viel an deinem Helden
FX[23146] = { on: { dmg: (s, c, d, pid) => { const a = findCharacter(s, d.src); if (a && isMurloc22(a) && ctrlOf(s, a) === pid && d.amt > 0 && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 23146, k: 'go', a: { pid, uid: c.uid, n: d.amt } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, a.n); } } };
// Slimefin: dieser und andere eigene Murlocs können von Gegnern nicht anvisiert werden
FX[23147] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && isMurloc22(c) && ctrlOf(s, c) === sp } };
// Swifteye: +3/+3 je eigenem Murloc-Helden und -Ally (auch sich selbst)
const murlocN24 = (s, pid) => ownChars20(s, pid, c => hasType(c, 'Murloc')).length;
FX[23148] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? 3 * murlocN24(s, sp) : 0, hp: (s, src, sp, c) => c.uid === src.uid ? 3 * murlocN24(s, sp) : 0 } };
// Akhet: Protector; solange er der einzige Ally im Spiel ist, doppelte ATK und [Health] und Sentinel
const akhetAlone24 = (s, src) => allPl(s).every(p => alliesOf(p).every(c => c.uid === src.uid));
FX[23153] = { aura: { atk: (s, src, sp, c, ctx) => { if (c.uid !== src.uid || !akhetAlone24(s, src) || src._ak24) return 0; src._ak24 = 1; try { return atkOf(s, c, ctx); } finally { delete src._ak24; } },
    hp: (s, src, sp, c) => { if (c.uid !== src.uid || !akhetAlone24(s, src) || src._ak24h) return 0; src._ak24h = 1; try { return hpOf(s, c); } finally { delete src._ak24h; } },
    kw: (s, src, sp, c, k) => k === 'sentinel' && c.uid === src.uid && akhetAlone24(s, src) } };
// Lockmaw: Eintritt → darfst gegnerischen beschädigten Ziel-Ally zerstören; wenn ja, je Schaden an ihm ein 1/1-Crocolisk-Monster
FX[23154] = { enter: (s, c, pid) => trig(s, { id: 23154, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Lockmaw: beschädigten gegnerischen Ally zerstören?'), 'Lockmaw', targetCands(s, a.pid, { ally: true, side: 'enemy', filter: c => (c.damage || 0) > 0 }), '23154:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const n = t.damage || 0; if (destroy(s, t) && n > 0) tok24(s, a.pid, 'croc', n); } } };
// Obsidian Colossus: Protector; würde er zerstört, stattdessen allen Schaden entfernen, erschöpfen und drei stone counters; zu Zugbeginn einen entfernen, keiner mehr → bereit;
// mit stone counter kann er nicht bereit werden und ist Invincible
LEAVE_BLOCK.push((s, c, dest, info) => { if (c.id !== 23155 || !info.destroyed || !active(s, c)) return false; c.damage = 0; c.exhausted = true; addCounter(s, c, 'stone', 3); L(s, tr`Obsidian Colossus wird zu Stein statt zerstört.`, '', ctrlOf(s, c)); return true; });
FX[23155] = { aura: { kw: (s, src, sp, c, k) => k === 'invincible' && c.uid === src.uid && ((src.counters || {}).stone || 0) > 0, noReady: (s, src, sp, c) => c.uid === src.uid && ((src.counters || {}).stone || 0) > 0 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && ((c.counters || {}).stone || 0) > 0) trig(s, { id: 23155, k: 'tick', a: { uid: c.uid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; removeCounter(s, c, 'stone', 1); if (!((c.counters || {}).stone > 0)) { c.exhausted = false; evt(s, 'readied', { uid: c.uid }); } } } };
// Pygmy Pyramid: Monster Hero Required; Elusive, Mend 2, Protector; zerstört → drei 1/1-Pygmy-Monster (Elusive / Mend 2 / Protector)
FX[23157] = { leave: onDestroyed(23157), k: { died: (s, a) => { tok24(s, a.pid, 'pygmy', 1, { elusive: true, text: 'Elusive' }); tok24(s, a.pid, 'pygmy', 1, { mend: 2, text: 'Mend 2' }); tok24(s, a.pid, 'pygmy', 1, { protector: true, text: 'Protector' }); } } };
// Siamat: Monster Hero Required; Eintritt → alle [Horde]- und [Alliance]-Allies erschöpfen; sie können nicht bereit werden; zu Zugbeginn je erschöpftem solchen Ally ein 2/1-Air-Elemental
const facAlly24 = c => isAllyLike(c) && (facIs(c, 'Horde') || facIs(c, 'Alliance'));
FX[23159] = { enter: (s, c, pid) => trig(s, { id: 23159, k: 'exh', a: { pid } }), aura: { noReady: (s, src, sp, c) => facAlly24(c) },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23159, k: 'air', a: { pid } }); } },
    k: { exh: (s, a) => allPl(s).flatMap(p => alliesOf(p)).filter(facAlly24).forEach(c => exhaust(s, c)), air: (s, a) => { const n = allPl(s).flatMap(p => alliesOf(p)).filter(c => facAlly24(c) && c.exhausted).length; if (n) tok24(s, a.pid, 'airEle', n); } } };
READY_BLOCK.push((s, c) => facAlly24(c) && allPl(s).some(p => alliesOf(p).some(x => x.id === 23159 && active(s, x))));
// Sand Scarab: würde ein gegnerischer Ally zerstört, darfst du ihn stattdessen aus dem Spiel entfernen
const scarabOf24 = (s, c) => { const pid = ctrlOf(s, c); return pid ? allPl(s).filter(p => isFoePid(s, p.id, pid) && alliesOf(p).some(x => x.id === 23160 && active(s, x))).map(p => p.id) : []; };
LEAVE_BLOCK.push((s, c, dest, info) => { if (!info.destroyed || info.scarab24 || !isAllyLike(c) || dest !== 'graveyard') return false; const l = scarabOf24(s, c); if (!l.length) return false;
    q(s, { op: 'call', k: 'E:scarab24', a: { pid: l[0], uid: c.uid, info } }); return true; });
EK.scarab24 = (s, a) => { if (!findCharacter(s, a.uid)) return; yesNo(s, a.pid, tr`Sand Scarab: ${findCharacter(s, a.uid).name} stattdessen aus dem Spiel entfernen?`, 'Sand Scarab', 'E:scarab24Do', a, true); };
EK.scarab24Do = (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; if (v) leavePlay(s, c, 'removed', { ...a.info, scarab24: true }); else leavePlay(s, c, 'graveyard', { ...a.info, scarab24: true }); };
FX[23160] = { scarab24: true };
// Aggra: Eintritt → zwei aus Assault 4, Elusive, Mend 4, Untargetable wählen; hat sie, bis sie das Spiel verlässt
FX[23161] = { enter: (s, c, pid) => trig(s, { id: 23161, k: 'go', a: { pid, uid: c.uid } }),
    aura: { assault: (s, src, sp, c) => c.uid === src.uid && (src.aggra24 || []).includes('assault') ? 4 : 0, mend: (s, src, sp, c) => c.uid === src.uid && (src.aggra24 || []).includes('mend') ? 4 : 0,
        kw: (s, src, sp, c, k) => c.uid === src.uid && (src.aggra24 || []).includes(k) },
    k: { go: (s, a) => pickN15(s, a.pid, tr('Aggra: Schlüsselwörter wählen'), 'Aggra', [{ label: 'Assault 4', v: 'assault', ai: 3 }, { label: 'Elusive', v: 'elusive', ai: 4 }, { label: 'Mend 4', v: 'mend', ai: 2 }, { label: 'Untargetable', v: 'untargetable', ai: 3 }], 2, '23161:set', a),
        set: (s, a, list) => { const c = findCharacter(s, a.uid); if (c) c.aggra24 = list || []; } } };
// Harrison Jones: zu Zugbeginn eigene Fähigkeit/Ausrüstung und gegnerische Karte gleichen Typs tauschen – Kontrollwechsel von Fähigkeiten/Ausrüstung kennt die Engine nicht
// Harrison Jones: zu deinem Zugbeginn eigene Ziel-Fähigkeit oder -Ausrüstung, dann gegnerische Ziel-Karte, die einen Kartentyp mit ihr teilt
// (CR 300.1/300.1c: Ability oder Equipment – Waffe, Rüstung und Item sind alle Equipment; Totems sind Fähigkeiten); Kontrolle tauschen.
// Kontrolle folgt der Zone (ctrlOf): Ausrüstung wechselt in die Heldenreihe des anderen, Fähigkeiten in dessen ongoing (Anhänge bleiben angehängt).
// Zu viele Waffen/Plätze danach: Zustandsprüfung „Welche Karte willst du behalten?“ (CR 414.3)
const kind24 = c => !c ? null : isEquip(c) ? 'Equipment' : (c.type === 'Ability' || c.isTotem) ? 'Ability' : null;
function moveCtrl24(s, c, toPid) {
    const l = locate(s, c.uid); if (!l || l.pid === toPid) return; const from = me(s, l.pid), to = me(s, toPid);
    if (l.zone === 'party') { changeControl(s, c, toPid); return; }                                         // Totem
    if (l.zone === 'equip') { const arr = from.hero.weapons.includes(c) ? from.hero.weapons : from.hero.armors; arr.splice(arr.indexOf(c), 1); (c.type === 'Weapon' ? to.hero.weapons : to.hero.armors).push(c); }
    else if (l.zone === 'ongoing') { from.ongoing.splice(from.ongoing.indexOf(c), 1); (to.ongoing = to.ongoing || []).push(c); }
    else return;
    c.joinedTurn = s.turn; L(s, tr`🔀 ${c.name}`, '', toPid); if (isFoePid(s, l.pid, toPid)) msAdd(s, toPid, 'steal');
}
const hjCands24 = (s, pid, side, k) => targetCands(s, pid, { ability: true, equipment: true, side }).filter(u => { const c = findCharacter(s, u); return kind24(c) && (!k || kind24(c) === k); });
FX[23162] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23162, k: 'mine', a: { pid, uid: c.uid } }); } },
    k: { mine: (s, a) => { const l = hjCands24(s, a.pid, 'friendly'); if (!l.length) return;
            mustPick(s, a.pid, tr('Harrison Jones: eigene Fähigkeit oder Ausrüstung zum Tauschen (Ziel)'), 'Harrison Jones', l, '23162:opp', a, u => -cardValue(s, findCharacter(s, u))); },
        opp: (s, a, v) => { const m = v && findCharacter(s, v); if (!m) return; const l = hjCands24(s, a.pid, 'enemy', kind24(m)); if (!l.length) return;
            mustPick(s, a.pid, tr`Harrison Jones: gegnerische Karte zum Tausch gegen ${m.name} (Ziel)`, 'Harrison Jones', l, '23162:swap', { ...a, mine: v }, u => cardValue(s, findCharacter(s, u))); },
        swap: (s, a, v) => { const m = findCharacter(s, a.mine), o = v && findCharacter(s, v); if (!m || !o) return; const mp = ctrlOf(s, m), op = ctrlOf(s, o);
            if (mp !== a.pid || !op || !isFoePid(s, mp, op)) return; moveCtrl24(s, m, op); moveCtrl24(s, o, mp); } } };
// White Camel: legst du eine Ressource offen, hat er in diesem Zug +3 ATK und Sentinel
FX[23163] = { on: { resFaceUp: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23163, k: 'go', a: { uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) { addTM(c, { k: 'atk', v: 3, turn: s.turn }); addTM(c, { k: 'sentinel', turn: s.turn }); } } } };
for (let id = 23121; id <= 23163; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Ausrüstung (23164–23195)
// Anraphet's Regalia: dein Held hat Mend 1
FX[23164] = { aura: { mend: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 : 0 } };
// Bulwark of the Primordial Mound (Instant): beim Eintritt Ziel-gegnerischen Helden oder -Ally erschöpfen
FX[23165] = { enter: (s, c, pid) => trig(s, { id: 23165, k: 'go', a: { pid } }),
    k: { go: (s, a) => mustPick(s, a.pid, tr('Bulwark of the Primordial Mound: gegnerischen Helden oder Ally erschöpfen'), 'Bulwark of the Primordial Mound', targetCands(s, a.pid, { char: true, side: 'enemy' }), '23165:do', a, u => findCharacter(s, u).exhausted ? 0 : 2),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) exhaust(s, t); } } };
// Flickering Cowl: in deinem Zug (1), [Activate] >>> Ziel-Ally +1 / -1
FX[23166] = { powers: [actPow('cowl', tr('Ziel-Ally +1 / -1'), { cost: 1, myTurn: true, slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 1, turn: s.turn }); addTM(t, { k: 'hp', v: -1, turn: s.turn }); } } })] };
// Flickering Shoulders: in deinem Zug [Activate] >>> Ziel-Ally hat Smash
FX[23167] = { powers: [actPow('shoulders', tr('Ziel-Ally erhält Smash'), { myTurn: true, slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'smash', turn: s.turn }); } })] };
// Gloves of Dissolving Smoke: greift ein eigener Ally an, hat dein Held +1 ATK in diesem Zug
FX[23168] = { on: { attacks: (s, c, d, pid) => { const a = findCharacter(s, d.att); if (a && isAllyLike(a) && ctrlOf(s, a) === pid) trig(s, { id: 23168, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => addTM(heroOf(s, a.pid), { k: 'atk', v: 1, turn: s.turn }) } };
// Helm of Blazing Glory: bei 5 oder weniger verbleibender Gesundheit ATK eigener Waffen und [DEF] eigener Rüstungen verdoppeln (CR 716.1e)
// Magni, the Mountain King (Zwergen-Held) und der Helm hängen voneinander ab (CR 719.3); „double“ wirkt zuletzt (CR 719.4): Gesundheit des Helden ohne Verdopplung
let blazingOff24 = 0;
const blazingRaw24 = f => { blazingOff24++; try { return f(); } finally { blazingOff24--; } };
const blazing24 = (s, pid) => { if (!pid || blazingOff24) return 0; const h = heroOf(s, pid); if (!h.armors.some(x => x.id === 23169 && active(s, x))) return 0; if (blazingRaw24(() => hpOf(s, h)) - (h.damage || 0) > 5) return 0; return h.armors.filter(x => x.id === 23169 && active(s, x)).length; };
WATK_MULT.push((s, w) => { const n = blazing24(s, ctrlOf(s, w)); return n ? 2 ** n : 1; });
DEF_MULT.push((s, a) => { if (a.type !== 'Armor') return 1; const n = blazing24(s, ctrlOf(s, a)); return n ? 2 ** n : 1; });
// Helm of Setesh: in deinem Zug (4), [Activate] >>> 2/2-Void-Seeker; eigene Token-Allies haben Assault 1
FX[23170] = { aura: { assault: (s, src, sp, c) => isAllyLike(c) && c.isToken && ctrlOf(s, c) === sp ? 1 : 0 },
    powers: [actPow('setesh', tr('2/2-Void-Seeker ins Spiel bringen'), { cost: 4, myTurn: true, resolve: (s, it) => tok24(s, it.pl, 'voidSeeker') })] };
// Mantle of Master Cho: [Activate], Standardklasse benennen >>> eigener Ziel-Ally hat diese Klasse und verliert alle anderen in diesem Zug
STATE_FIX.push(s => { for (const p of allPl(s)) for (const c of alliesOf(p)) if (c.origCls && c.origCls.turn !== s.turn) { if (c.origCls.c === undefined) delete c.allyClass; else c.allyClass = c.origCls.c; c.allyTypes = c.origCls.t; delete c.origCls; } return false; });
FX[23171] = { powers: [actPow('cho', tr('Eigener Ziel-Ally erhält benannte Klasse'), { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }],
    payExtra: (s, it) => ask(s, { pid: it.pl, prompt: tr('Mantle of Master Cho: Standardklasse benennen'), src: 'Mantle of Master Cho', opts: CLASSES14.map(c => ({ label: c, v: c, ai: isCls22(heroOf(s, it.pl), c) ? 2 : 1 })), k: '23171:nm', a: {} }),
    resolve: (s, it) => { const t = T1(s, it), cls = it.cho24; if (!t || !cls) return;
        if (!t.origCls) t.origCls = { c: t.allyClass, t: t.allyTypes || [], turn: s.turn }; else t.origCls.turn = s.turn;
        t.allyClass = cls; t.allyTypes = [...(t.origCls.t || []).filter(x => !CLASSES14.includes(x)), cls];
        L(s, tr`${t.name} ist in diesem Zug ${cls}.`, '', it.pl); } })],
    k: { nm: (s, a, v) => { const it = s.chainPrep; if (!it) return; it.cho24 = v; finishPrep(s); } } };
// Pauldrons of Roaring Flame: (2) >>> dein Held hat Protector in diesem Zug
FX[23172] = { powers: [{ key: 'pauldrons', label: tr('Held erhält Protector'), cost: 2, resolve: (s, it) => addTM(heroOf(s, it.pl), { k: 'protector', turn: s.turn }) }] };
// Poison Fang Bracers: Eintritt → zwei 1/1-Treants; (2), [Activate] >>> 1 Naturschaden an gegnerischen Ziel-Helden je eigenem Token-Ally
FX[23173] = { enter: (s, c, pid) => trig(s, { id: 23173, k: 'go', a: { pid } }), k: { go: (s, a) => tok24(s, a.pid, 'treant', 2) },
    powers: [actPow('bracers', tr('1 Naturschaden je eigenem Token-Ally an gegnerischen Helden'), { cost: 2, slots: tgtHero16(tr('Gegnerischer Held'), true, { side: 'enemy' }),
        resolve: (s, it) => { const t = T(it)[0], n = ownTokens24(s, it.pl).length; if (t && n) heroDmg(s, it.pl, t, n, 'Nature'); } })] };
// Scalp of the Bandit Prince: spielst du eine Karte mit Kosten 6+, scalp counter; zu Zugbeginn bei 3+ scalp counters 6 Nahkampfschaden an gegnerischen Ziel-Helden
FX[23174] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && ((CARDS[d.card.id] || d.card).cost || 0) >= 6) trig(s, { id: 23174, k: 'add', a: { pid, uid: c.uid } }); },
        startOfTurn: (s, c, d, pid) => { if (d.pid === pid && ((c.counters || {}).scalp || 0) >= 3) trig(s, { id: 23174, k: 'hit', a: { pid, uid: c.uid } }); } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'scalp', 1); },
        hit: (s, a) => { const c = findCharacter(s, a.uid); if (!c || ((c.counters || {}).scalp || 0) < 3) return;
            mustPick(s, a.pid, tr('Scalp of the Bandit Prince: gegnerischer Ziel-Held'), 'Scalp of the Bandit Prince', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '23174:do', a, () => 1); },
        do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 6, 'Melee'); } } };

// Konstrukte (23175–23178): Zugbeginn + Auslöser → power counter; am Zugende bei 5+ zerstören, dann Tokens
CARDS[23520] = { id: 23520, name: 'Bloodpetal', type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Nature', faction: 'Neutral', race: 'Bloodpetal', allyTypes: ['Bloodpetal'], text: 'Mend 1', mend: 1, isToken: true };
Object.assign(CARDS[23514], { text: 'If your hero would deal non-combat damage, it deals that much +1 instead.' });
FX[23514] = { aura: { dmgOut: (s, src, sp, from, t, o) => from && from.uid === heroOf(s, sp).uid && !o.combat ? 1 : 0 } };
Object.assign(CARDS[23516], { text: 'Assault 4', assault: 4 });
const construct24 = (id, name, extraOn, done, extra = {}) => ({ ...extra,
    on: { ...extraOn, startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'pw', a: { pid, uid: c.uid } }); },
        endOfTurn: (s, c, d, pid) => { if (d.pid === pid && ((c.counters || {}).power || 0) >= 5) trig(s, { id, k: 'end', a: { pid, uid: c.uid } }); } },
    k: { pw: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'power', 1); },
        end: (s, a) => { const c = findCharacter(s, a.uid); if (!c || ((c.counters || {}).power || 0) < 5) return; if (destroy(s, c)) done(s, a.pid); } } });
FX[23175] = construct24(23175, 'Ammunae', { healed: (s, c, d, pid) => { if (d.amt > 0 && d.tpid === pid) trig(s, { id: 23175, k: 'pw', a: { pid, uid: c.uid } }); } },
    (s, pid) => { for (let i = 0; i < 6; i++) makeToken(s, 23520, pid); },
    { aura: { heal: (s, src, sp, healer, t) => t && ctrlOf(s, t) === sp ? 1 : 0 } });
FX[23176] = construct24(23176, 'Isiset', { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && (CARDS[d.card.id] || d.card).type === 'Ability') trig(s, { id: 23176, k: 'pw', a: { pid, uid: c.uid } }); } },
    (s, pid) => tok24(s, pid, 'construct1', 3),
    { aura: { dmgOut: (s, src, sp, from, t, o) => from && from.uid === heroOf(s, sp).uid && !o.combat ? 1 : 0 } });
FX[23177] = construct24(23177, 'Rajh', { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && isAllyCard(CARDS[d.card.id] || d.card)) trig(s, { id: 23177, k: 'pw', a: { pid, uid: c.uid } }); } },
    (s, pid) => tok24(s, pid, 'construct6'),
    { aura: heroKw23('protector') });
FX[23178] = construct24(23178, 'Setesh', { dmg: (s, c, d, pid) => { if (d.amt > 0 && d.combat && d.src === heroOf(s, pid).uid && isFoePid(s, pid, d.tpid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 23178, k: 'pw', a: { pid, uid: c.uid } }); } },
    (s, pid) => tok24(s, pid, 'voidWurm', 2),
    { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 : 0 } });
// Apparatus of Khaz'goroth: dein Held hat Assault 1
FX[23179] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 1 : 0 } };
// Rune of Zeth: Eintritt → Delve; (4), [Activate], zerstören >>> zwei Karten ziehen
FX[23180] = { enter: (s, c, pid) => trig(s, { id: 23180, k: 'go', a: { pid } }), k: { go: (s, a) => delve22(s, a.pid, 'Rune of Zeth') },
    powers: [actPow('zeth', tr('Zwei Karten ziehen'), { cost: 4, selfCost: selfDestroyCost, resolve: (s, it) => drawCards(s, me(s, it.pl), 2) })] };
// Spurious Sarcophagus: [Activate] >>> Karte aus deinem Friedhof entfernen, revive counter; [Activate], fünf revive counters entfernen >>> so entfernte Karte auf die Hand
const sarcList24 = (s, c) => { const p = c && me(s, ctrlOf(s, c)); return p ? (c.sarc24 || []).map(u => (p.removed || []).find(x => x.uid === u)).filter(Boolean) : []; };
FX[23181] = { powers: [
    actPow('sarcRm', tr('Karte aus deinem Friedhof entfernen'), { canUse: (s, pid) => me(s, pid).graveyard.length > 0 || tr('Friedhof leer'),
        resolve: (s, it, src) => { const g = gyCands(s, it.pl, () => true); if (!g.length) return;
            ask(s, { pid: it.pl, prompt: tr('Spurious Sarcophagus: Karte aus deinem Friedhof entfernen'), src: 'Spurious Sarcophagus', opts: g.map(u => ({ label: nameOf(s, u), v: u, ai: (findCharacter(s, u) || {}).cost || 0 })), k: '23181:rm', a: { pid: it.pl, v: (src || {}).uid || it.src } }); } }),
    actPow('sarcBack', tr('So entfernte Karte auf die Hand'), { canUse: (s, pid, c) => !c || (((c.counters || {}).revive || 0) >= 5 && sarcList24(s, c).length > 0) || tr('Braucht 5 revive counter'),
        selfCost: (s, it, src) => removeCounter(s, src, 'revive', 5),
        resolve: (s, it, src) => { const c = src || findCharacter(s, it.src), l = sarcList24(s, c); if (!l.length) return;
            ask(s, { pid: it.pl, prompt: tr('Spurious Sarcophagus: Karte auf die Hand nehmen'), src: 'Spurious Sarcophagus', opts: l.map(x => ({ label: x.name, v: x.uid, card: x.id, ai: x.cost || 0 })), k: '23181:back', a: { pid: it.pl, v: c.uid } }); } })],
    k: { rm: (s, a, v) => { const l = v && gyCard(s, v); if (!l || gyLocked(s, l.pid)) return; gyRemove(s, v); if (!(me(s, l.pid).removed || []).some(x => x.uid === v)) return;
            L(s, tr`Spurious Sarcophagus: ${l.c.name} aus dem Spiel entfernt.`, '', a.pid); const c = findCharacter(s, a.v); if (c) { c.sarc24 = [...(c.sarc24 || []), v]; addCounter(s, c, 'revive', 1); } },
        back: (s, a, v) => { const p = me(s, a.pid), i = (p.removed || []).findIndex(x => x.uid === v); if (i < 0) return; const x = p.removed.splice(i, 1)[0]; resetInst(x); p.hand.push(x);
            L(s, tr`↩ ${x.name} auf die Hand (Spurious Sarcophagus).`, '', a.pid); const c = findCharacter(s, a.v); if (c) c.sarc24 = (c.sarc24 || []).filter(u => u !== v); } } };
// Variable Pulse Lightning Capacitor: spielst du eine Fähigkeit, darfst du einen overload counter hinzufügen;
// in deinem Zug (2), [Activate], zerstören >>> alle Fähigkeiten, Allies und Ausrüstung mit Kosten ≤ overload counters zerstören
FX[23182] = { on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && (CARDS[d.card.id] || d.card).type === 'Ability') trig(s, { id: 23182, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Variable Pulse Lightning Capacitor: overload counter hinzufügen?'), 'Variable Pulse Lightning Capacitor', '23182:add', a, true); },
        add: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'overload', 1); } },
    powers: [actPow('pulse', tr('Alles mit Kosten ≤ overload counters zerstören'), { cost: 2, myTurn: true,
        selfCost: (s, it, src) => { it.over24 = ((src.counters || {}).overload || 0); destroy(s, src, { cause: 'cost' }); },
        aiSkip: (s, pid, c) => { if (!c) return true; const n = (c.counters || {}).overload || 0; const val = x => isFoePid(s, pid, ctrlOf(s, x)) ? 1 : -1;
            let v = 0; for (const p of allPl(s)) for (const x of [...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])]) if (x.uid !== c.uid && (x.cost || 0) <= n) v += val(x); return v < 2; },
        resolve: (s, it) => { const n = it.over24 || 0; const l = [];
            for (const p of allPl(s)) for (const x of [...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])]) if ((x.cost || 0) <= n && (x.type === 'Ability' || isAllyLike(x) || isEquip(x))) l.push(x);
            for (const x of l) destroy(s, x); } })] };
// Barim's Main Gauche: +3 ATK je eigenem Ally mit 6+ ATK
FX[23183] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid ? 3 * atk6_23(s, sp).length : 0 } };
// Biting Wind: (3), [Activate] >>> 1 Frostschaden an Ziel-Held oder -Ally; so verletzt → kann in diesem Zug nicht angreifen oder schützen
FX[23184] = { powers: [actPow('biting', tr('1 Frostschaden, Ziel kann nicht angreifen oder schützen'), { cost: 3, slots: slotChar(tr('Ziel'), true),
    resolve: (s, it) => { const u = T(it)[0]; if (u && findCharacter(s, u)) heroDmg(s, it.pl, u, 1, 'Frost', { after: { k: 'E:frostBlast23', a: { t: u } } }); } })] };
// Fandral's Flamescythe: Eintritt → 2/2-Flame-Cat-Monster
FX[23185] = { enter: (s, c, pid) => trig(s, { id: 23185, k: 'go', a: { pid } }), k: { go: (s, a) => tok24(s, a.pid, 'flameCat') } };
// Feeding Frenzy: Dual Wield; zu Zugbeginn zerstören, außer du entfernst einen Ally aus deinem Friedhof
FX[23186] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23186, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const g = gyLocked(s, a.pid) ? [] : gyCands(s, a.pid, x => isAllyCard(x));
            const opts = g.map(u => ({ label: nameOf(s, u), v: u, ai: 5 - ((findCharacter(s, u) || {}).cost || 0) / 10 })); opts.push({ label: tr('Nichts entfernen (Waffe zerstören)'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Feeding Frenzy: Ally aus deinem Friedhof entfernen?'), src: 'Feeding Frenzy', opts, k: '23186:do', a }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; if (v && gyCard(s, v)) { gyRemove(s, v); if (!gyCard(s, v)) return; } destroy(s, c); } } };
// Hammer of Sparks: am Ende deines Zuges 2 Feuerschaden an Ziel-Held je eigenem Ally mit 6+ ATK
FX[23187] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 23187, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Hammer of Sparks: Ziel-Held'), 'Hammer of Sparks', targetCands(s, a.pid, { hero: true }), '23187:do', a, u => isFoePid(s, a.pid, ctrlOf(s, findCharacter(s, u))) ? 2 : -2),
        do: (s, a, v) => { const n = atk6_23(s, a.pid).length; if (v && n) heroDmg(s, a.pid, v, 2 * n, 'Fire'); } } };
// Ko'gun: wurde einem gegnerischen Helden in diesem Zug 6+ Schaden zugefügt: [Activate] >>> drei 2/1-Feuerelementare
FX[23188] = { powers: [actPow('kogun', tr('Drei 2/1-Feuerelementare'), { canUse: (s, pid) => foePids(s, pid).some(i => dmgTurn24(s, heroOf(s, i).uid) >= 6) || tr('Kein gegnerischer Held hat 6 Schaden erlitten'),
    resolve: (s, it) => tok24(s, it.pl, 'fireEle', 3) })] };
// Obsidium Cleaver: Zuschlagen (3) billiger, solange du einen Ally mit angehängter Fähigkeit kontrollierst
FX[23190] = { aura: { strike: (s, src, sp, pid, w) => pid === sp && w && w.uid === src.uid && ownAllies20(s, sp, c => hasAttach24(s, c)).length ? -3 : 0 } };
// Overpowered Chicken Splitter: beim Eintritt zahlst du in diesem Zug (4) weniger, um mit ihm zuzuschlagen
FX[23191] = { enter: (s, c, pid) => trig(s, { id: 23191, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) c.chick24 = s.turn; } },
    aura: { strike: (s, src, sp, pid, w) => pid === sp && w && w.uid === src.uid && src.chick24 === s.turn ? -4 : 0 } };
// Ruthless Gladiator's Decapitator: beim Zuschlagen darfst du einen Ziel-Ally aus einem Friedhof entfernen; dann +ATK = dessen ATK
FX[23192] = { on: { strike: (s, c, d, pid) => { if (d.pid === pid && d.weapon === c.uid) trig(s, { id: 23192, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const l = []; for (const p of allPl(s)) if (!gyLocked(s, p.id)) for (const x of p.graveyard) if (isAllyCard(x)) l.push(x);
            if (!l.length) return; const opts = l.map(x => ({ label: x.name, v: x.uid, card: x.id, ai: (CARDS[x.id] || x).atk || 0 })); opts.push({ label: tr('Keinen'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Ruthless Gladiator\'s Decapitator: Ally aus einem Friedhof entfernen?'), src: "Ruthless Gladiator's Decapitator", opts, k: '23192:do', a }); },
        do: (s, a, v) => { const g = v && gyCard(s, v); if (!g) return; const n = (CARDS[g.c.id] || g.c).atk || 0; gyRemove(s, v); if (gyCard(s, v)) return;
            const w = findCharacter(s, a.uid); if (w && n) addTM(w, { k: 'atk', v: n, turn: s.turn }); } } };
// Scepter of Power: eigenen Ally erschöpfen >>> tone counter; ab vier tone counters Harmonize
const exhAllyPow24 = (key, label, src, resolve) => ({ key, label, canUse: (s, pid) => ownAllies20(s, pid, x => !x.exhausted && !cantExhaust(s, x)).length > 0 || tr('Kein bereiter Ally'),
    payExtra: (s, it) => ask(s, { pid: it.pl, prompt: tr`${src}: eigenen Ally erschöpfen`, src, opts: ownAllies20(s, it.pl, x => !x.exhausted && !cantExhaust(s, x)).map(x => ({ label: x.name, v: x.uid, ai: x.isToken ? 2 : 1 })), k: 'E:exhPay24', a: {} }),
    aiSkip: (s, pid) => s.activePlayer === pid, resolve });
FX[23193] = { powers: [exhAllyPow24('scepter', tr('tone counter hinzufügen'), 'Scepter of Power', (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addCounter(s, c, 'tone', 1); })],
    aura: { kw: (s, src, sp, c, k) => k === 'harmonize' && c.uid === src.uid && ((src.counters || {}).tone || 0) >= 4 } };
// Spire of Scarlet Pain: in deinem Zug (2), [Activate] >>> 1 Feuerschaden je eigenem Ally an Ziel; erschöpft ein eigener Ally, darfst du diese Waffe bereit machen
FX[23194] = { powers: [actPow('spire', tr('1 Feuerschaden je eigenem Ally'), { cost: 2, myTurn: true, slots: slotChar(tr('Ziel'), true),
        resolve: (s, it) => { const t = T(it)[0], n = ownAllies20(s, it.pl).length; if (t && n) heroDmg(s, it.pl, t, n, 'Fire'); } })],
    on: { exhausted: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && isAllyLike(a) && ctrlOf(s, a) === pid) trig(s, { id: 23194, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.exhausted) yesNo(s, a.pid, tr('Spire of Scarlet Pain bereit machen?'), 'Spire of Scarlet Pain', '23194:do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Zoid's Firelit Greatsword: eigenen Ally erschöpfen >>> charge counter; ab sechs charge counters +6 ATK
FX[23195] = { powers: [exhAllyPow24('zoid', tr('charge counter hinzufügen'), "Zoid's Firelit Greatsword", (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addCounter(s, c, 'charge', 1); })],
    aura: { watk: (s, src, sp, w) => w.uid === src.uid && ((src.counters || {}).charge || 0) >= 6 ? 6 : 0 } };

// ---------------------------------------------------------------- Quests (23196–23201) und Location (23202)
const allyClasses24 = (s, pid) => CLASSES14.filter(cl => ownAllies20(s, pid, c => isClassAlly(c, cl)).length > 0);
FX[23196] = { questCond: (s, pid) => allyClasses24(s, pid).length >= 2 ? null : tr('Du brauchst Allies mit zwei Klassen'), reward: (s, pid) => drawCards(s, me(s, pid), 2) };
FX[23197] = { questCond: myTurnQ12, reward: (s, pid) => { const p = me(s, pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1];
        L(s, tr`👁 The Fall of Neferset City: ${CARDS[id].name}`, '', pid); fxReveal(s, pid, id, 'The Fall of Neferset City');
        if (deckRevealedTop(s, pid, 1, 'The Fall of Neferset City', { k: '23197:chk', a: { pid, id } })) return; FX[23197].k.chk(s, { pid, id }); },
    k: { chk: (s, a) => { const pid = a.pid; if (!isAllyCard(CARDS[a.id])) return;   // aufgedeckte Karte (auch nach Warp)
        mustPick(s, pid, tr('The Fall of Neferset City: eigener Ziel-Ally +2 ATK und Ferocity'), 'The Fall of Neferset City', targetCands(s, pid, { ally: true, side: 'friendly' }), '23197:do', { pid }, u => findCharacter(s, u).exhausted ? 0 : 2); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'ferocity', turn: s.turn }); } } } };
// Gnomebliteration: (5) zahlen und beliebig viele Allies aus deinem Friedhof entfernen; Belohnung: eine Karte, bei fünf oder mehr zwei
FX[23198] = { questExtra: (s, pid) => q(s, { op: 'call', k: '23198:pick', a: { pid, n: 0 } }),
    reward: (s, pid) => { const g = s.gnome24 && s.gnome24.pid === pid ? s.gnome24.n : 0; delete s.gnome24; drawCards(s, me(s, pid), g >= 5 ? 2 : 1); },
    k: { pick: (s, a) => { const g = gyLocked(s, a.pid) ? [] : gyCands(s, a.pid, c => isAllyCard(c)); if (!g.length) { q(s, { op: 'call', k: '23198:done', a }); return; }
            const opts = g.map(u => ({ label: nameOf(s, u), v: u, ai: 1 })); opts.push({ label: tr('Fertig'), v: 0, ai: a.n >= 5 ? 2 : 0 });
            ask(s, { pid: a.pid, prompt: tr`Gnomebliteration: Ally aus deinem Friedhof entfernen (${a.n} entfernt)`, src: 'Gnomebliteration', opts, k: '23198:do', a, auto: false }); },
        do: (s, a, v) => { if (!v) { q(s, { op: 'call', k: '23198:done', a }); return; } gyRemove(s, v); q(s, { op: 'call', k: '23198:pick', a: { ...a, n: a.n + (gyCard(s, v) ? 0 : 1) } }); },
        done: (s, a) => { s.gnome24 = { pid: a.pid, n: a.n }; q(s, { op: 'call', k: 'E:questPay', a: {} }); } } };
FX[23199] = { questCond: (s, pid) => ownAllies20(s, pid, c => hasAttach24(s, c)).length ? null : tr('Du brauchst einen Ally mit angehängter Fähigkeit'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[23200] = { questCond: (s, pid) => ownEquip24(s, pid).length >= 2 ? null : tr('Du brauchst zwei Ausrüstungen'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// Traitors!: ein Gegner wählt: du ziehst eine Karte, oder dein Held heilt 3 Schaden an sich
FX[23201] = { reward: (s, pid) => pickOpp22(s, pid, 'Traitors!', '23201:opp', { pid }),
    k: { opp: (s, a, v) => { if (!v) return; const h = heroOf(s, a.pid);
            ask(s, { pid: v, prompt: tr('Traitors!: Gegner zieht eine Karte oder heilt 3 Schaden?'), src: 'Traitors!',
                opts: [{ label: tr('Gegner zieht eine Karte'), v: 'draw', ai: (h.damage || 0) >= 3 ? 1 : -2 }, { label: tr('Gegner heilt 3 Schaden'), v: 'heal', ai: (h.damage || 0) >= 3 ? 0 : 3 }], k: '23201:do', a }); },
        do: (s, a, v) => { if (v === 'heal') heroHeal(s, a.pid, heroOf(s, a.pid).uid, 3); else drawCards(s, me(s, a.pid), 1); } } };
// Uldum: (2), [Activate] >>> Ziel-Waffe +3 ATK oder Ziel-Rüstung +3 [DEF] in diesem Zug
FX[23202] = { powers: [
    actPow('uldumW', tr('Ziel-Waffe +3 ATK'), { cost: 2, slots: (s, pid) => [{ label: tr('Ziel-Waffe'), cands: targetCands(s, pid, { weapon: true }), harm: false }],
        resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 3, turn: s.turn }); } }),
    actPow('uldumA', tr('Ziel-Rüstung +3 [DEF]'), { cost: 2, slots: (s, pid) => [{ label: tr('Ziel-Rüstung'), cands: targetCands(s, pid, { armor: true }), harm: false }],
        resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'def', v: 3, turn: s.turn }); } })] };
for (let id = 23164; id <= 23202; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
