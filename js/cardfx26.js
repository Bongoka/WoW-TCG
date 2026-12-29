// ============================================================================
// VERHALTEN – Betrayal (Set betrayal, Karten-IDs 25001–25202)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_betrayal.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    25501: { id: 25501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Timeless Undeath
    25502: { id: 25502, name: "Ancient", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Nature', faction: 'Neutral', race: "Ancient", allyTypes: ["Ancient"], text: "Protector", protector: true, monster: true, isToken: true },   // Living Seed
    25503: { id: 25503, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Timeless Bounty
    25504: { id: 25504, name: "Hydra Beast", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Frost', faction: 'Neutral', race: "Hydra Beast", allyTypes: ["Hydra","Beast"], text: "", monster: true, isToken: true },   // Gahz'rilla
    25505: { id: 25505, name: "Hydra Beast", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Frost', faction: 'Neutral', race: "Hydra Beast", allyTypes: ["Hydra","Beast"], text: "Protector", protector: true, monster: true, isToken: true },   // Gahz'rilla
    25506: { id: 25506, name: "Water Elemental", type: 'Ally', cost: 0, atk: 2, hp: 1, atkType: 'Frost', faction: 'Neutral', race: "Water Elemental", allyTypes: ["Water","Elemental"], text: "", isToken: true },   // Frost Stasis
    25507: { id: 25507, name: "Spirit", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Holy', faction: 'Neutral', race: "Spirit", allyTypes: ["Spirit"], text: "Absorb", isToken: true },   // Power Word: Spirit – Schlüsselwort prüfen: Absorb
    25508: { id: 25508, name: "Felguard Demon", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Melee', faction: 'Neutral', race: "Felguard Demon", allyTypes: ["Felguard","Demon"], text: "Ferocity", ferocity: true, monster: true, isToken: true },   // Curse of the Fel
    25509: { id: 25509, name: "Human", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Alliance', race: "Human", allyClass: 'Warrior', allyTypes: ["Human","Warrior"], text: "Protector", protector: true, isToken: true },   // Danath Trollbane, Xander Blackcrow, Capital City, Lordaeron
    25510: { id: 25510, name: "Lothar", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Melee', faction: 'Neutral', race: "Spirit", allyTypes: ["Spirit"], text: "", isToken: true },   // General Turalyon
    25511: { id: 25511, name: "Worgen", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Alliance', race: "Worgen", allyTypes: ["Worgen"], text: "", isToken: true },   // Loremaster Pooth
    25512: { id: 25512, name: "Egg", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Egg", allyTypes: ["Egg"], text: "", isToken: true },   // Thane Kurdran Wildhammer
    25513: { id: 25513, name: "Orc", type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Horde', race: "Orc", allyClass: 'Warrior', allyTypes: ["Orc","Warrior"], text: "", isToken: true },   // Draka, Blackrock Spire
    25514: { id: 25514, name: "Coyote Spirit", type: 'Ally', cost: 0, atk: 4, hp: 4, atkType: 'Melee', faction: 'Neutral', race: "Coyote Spirit", allyTypes: ["Coyote","Spirit"], text: "", monster: true, isToken: true },   // Don Carlos' Famous Hat
    25515: { id: 25515, name: "Raven Spirit", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Arcane', faction: 'Neutral', race: "Raven Spirit", allyTypes: ["Raven","Spirit"], text: "", isToken: true },   // Atiesh, Greatstaff of the Guardian
    25516: { id: 25516, name: "Demon", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Fire', faction: 'Neutral', race: "Demon", allyTypes: ["Demon"], text: "", monster: true, isToken: true },   // Warglaive of Azzinoth, 4 DkRoWa
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[25014] = {};   // Bitey: Smash (If this ally would deal more than fatal combat damage to a defe
FX[25022] = { resolve: (s, it) => { opposingChars(s, it.pl, true).forEach(c => heroDmg(s, it.pl, c.uid, 1, 'Fire')); } };   // Flame Volley: Your hero deals 1 fire damage to each opposing ally.
FX[25067] = { powers: [actPow('p1', "This ally deals 1 ranged damage to target hero or ally.", { slots: (s, pid) => [{ label: tr('Ziel'), cands: targetCands(s, pid, { char: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t && findCharacter(s, it.src)) dealDamage(s, { src: it.src, tgt: t, amt: 1, dt: 'Ranged' }); } } })] };   // Elistari Silverwind: Elusive [Activate] >>> This ally deals 1 ranged damage to target hero 
FX[25071] = {};   // Human Footman
FX[25083] = {};   // Night Elf Moon Priestess
FX[25084] = {};   // Night Elf Ranger: Assault 2 (This ally has +2 ATK on your turn.)
FX[25101] = {};   // Orc Flamecaller
FX[25106] = {};   // Tauren Deathwalker
FX[25109] = {};   // Tauren Plainsrider: Long-Range (Defenders deal no combat damage to this ally.)
FX[25133] = {};   // Darkwater Crocolisk
FX[25145] = {};   // Greater Fleshbeast
FX[25153] = {};   // Servant of Terestian: Elusive (This ally can't be attacked.)
FX[25155] = {};   // Shadowmoon Mage
FX[25110] = {};   // Tauren Sunhoof: Protector (Flag)
FX[25162] = { enter: (s, c, pid) => trig(s, { id: 25162, k: 'go', a: { pid } }),   // Vile Watcher: "you may look at the top card of each opponent's deck" – reine Information, nur für Menschen angezeigt
    k: { go: (s, a) => { if (!s.real || !(s.humans || []).includes(a.pid)) return; foePids(s, a.pid).forEach(i => { const p = getPlayer(s, i); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; s._hidden = true;
            ask(s, { pid: a.pid, prompt: tr`Vile Watcher: oberste Karte von ${p.hero.name} ist ${CARDS[id].name}.`, src: 'Vile Watcher', show: [id], opts: [{ label: tr('OK'), v: 1, ai: 1 }], k: '25162:ok', a: {} }); }); },
        ok: () => {} } };
FX[25165] = {};   // Wrathguard Defender: Protector (Flag)
FX[25163] = {};   // Voidshrieker: Protector (This ally may exhaust to become the defender when an opposi

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    25001: 'Noch nicht umgesetzt (setgen).',   // Aegwynn, Guardian of Tirisfal
    25002: 'Noch nicht umgesetzt (setgen).',   // Bone Shield
    25003: 'Noch nicht umgesetzt (setgen).',   // Corruption of the Ages
    25004: 'Noch nicht umgesetzt (setgen).',   // Grim Touch
    25005: 'Noch nicht umgesetzt (setgen).',   // Hand of Dread
    25006: 'Noch nicht umgesetzt (setgen).',   // Soul Pox
    25007: 'Noch nicht umgesetzt (setgen).',   // Timeless Undeath
    25008: 'Noch nicht umgesetzt (setgen).',   // Ancient Moonkin Form
    25009: 'Noch nicht umgesetzt (setgen).',   // Feral Prowess
    25010: 'Noch nicht umgesetzt (setgen).',   // Living Seed
    25011: 'Noch nicht umgesetzt (setgen).',   // Roar of the Ages
    25012: 'Noch nicht umgesetzt (setgen).',   // Thorns of Nordrassil
    25013: 'Noch nicht umgesetzt (setgen).',   // Timeless Bounty
    25015: 'Noch nicht umgesetzt (setgen).',   // Gahz'rilla
    25016: 'Noch nicht umgesetzt (setgen).',   // Intervening Shot
    25017: 'Noch nicht umgesetzt (setgen).',   // Piercing Shots
    25018: 'Noch nicht umgesetzt (setgen).',   // Timeless Aim
    25019: 'Noch nicht umgesetzt (setgen).',   // Wrath of the Ages
    25020: 'Noch nicht umgesetzt (setgen).',   // Arcane Shock
    25021: 'Noch nicht umgesetzt (setgen).',   // Critical Mass
    25023: 'Noch nicht umgesetzt (setgen).',   // Frost Stasis
    25024: 'Noch nicht umgesetzt (setgen).',   // Secrets of the Ages
    25025: 'Noch nicht umgesetzt (setgen).',   // Timeless Arcana
    25026: 'Noch nicht umgesetzt (setgen).',   // Blessing of the Pure
    25027: 'Noch nicht umgesetzt (setgen).',   // Crusade of Kings
    25028: 'Noch nicht umgesetzt (setgen).',   // Guardian of the Ages
    25029: 'Noch nicht umgesetzt (setgen).',   // Light of Dawn
    25030: 'Noch nicht umgesetzt (setgen).',   // Light's Vengeance
    25031: 'Noch nicht umgesetzt (setgen).',   // Timeless Light
    25032: 'Noch nicht umgesetzt (setgen).',   // Dark Deliverance
    25033: 'Noch nicht umgesetzt (setgen).',   // Holy Word: Hope
    25034: 'Noch nicht umgesetzt (setgen).',   // Power Word: Spirit
    25035: 'Noch nicht umgesetzt (setgen).',   // Prayer of the Ages
    25036: 'Noch nicht umgesetzt (setgen).',   // Psychic Horror
    25037: 'Noch nicht umgesetzt (setgen).',   // Timeless Agony
    25038: 'Noch nicht umgesetzt (setgen).',   // Fast-Acting Poison
    25039: 'Noch nicht umgesetzt (setgen).',   // No Mercy
    25040: 'Noch nicht umgesetzt (setgen).',   // Timeless Deception
    25041: 'Noch nicht umgesetzt (setgen).',   // Venomous Wounds
    25042: 'Noch nicht umgesetzt (setgen).',   // Cloudburst
    25043: 'Noch nicht umgesetzt (setgen).',   // Freezing Rain Totem
    25044: 'Noch nicht umgesetzt (setgen).',   // Magma Blast
    25045: 'Noch nicht umgesetzt (setgen).',   // Static Shock
    25046: 'Noch nicht umgesetzt (setgen).',   // Storm of the Ages
    25047: 'Noch nicht umgesetzt (setgen).',   // Timeless Winds
    25048: 'Noch nicht umgesetzt (setgen).',   // Curse of the Fel
    25049: 'Noch nicht umgesetzt (setgen).',   // Demonic Rebirth
    25050: 'Noch nicht umgesetzt (setgen).',   // Fel Inversion
    25051: 'Noch nicht umgesetzt (setgen).',   // Ritual of the Ages
    25052: 'Noch nicht umgesetzt (setgen).',   // Thoglos
    25053: 'Noch nicht umgesetzt (setgen).',   // Timeless Shadow
    25054: 'Noch nicht umgesetzt (setgen).',   // Bastion of Defense
    25055: 'Noch nicht umgesetzt (setgen).',   // Brutal Steel
    25056: 'Noch nicht umgesetzt (setgen).',   // Fortified Defenses
    25057: 'Noch nicht umgesetzt (setgen).',   // Fury of the Ages
    25058: 'Noch nicht umgesetzt (setgen).',   // Timeless Resilience
    25059: 'Noch nicht umgesetzt (setgen).',   // Legacy of Betrayal
    25060: 'Noch nicht umgesetzt (setgen).',   // More Work?
    25061: 'Noch nicht umgesetzt (setgen).',   // Sigil of the Legion
    25062: 'Noch nicht umgesetzt (setgen).',   // Archdruid Fandral Staghelm
    25063: 'Noch nicht umgesetzt (setgen).',   // Belthira the Black Thorn
    25064: 'Noch nicht umgesetzt (setgen).',   // Danath Trollbane
    25065: 'Noch nicht umgesetzt (setgen).',   // Darris Leafshade
    25066: 'Noch nicht umgesetzt (setgen).',   // Dwarf Demolitionist
    25068: 'Noch nicht umgesetzt (setgen).',   // General Turalyon
    25069: 'Noch nicht umgesetzt (setgen).',   // Gnomish Flying Machine
    25070: 'Noch nicht umgesetzt (setgen).',   // Human Darkweaver
    25072: 'Noch nicht umgesetzt (setgen).',   // Human Knight
    25073: 'Noch nicht umgesetzt (setgen).',   // Human Operative
    25074: 'Noch nicht umgesetzt (setgen).',   // Human Peasant
    25075: 'Noch nicht umgesetzt (setgen).',   // Human Sniper
    25076: 'Noch nicht umgesetzt (setgen).',   // Khadgar
    25077: 'Noch nicht umgesetzt (setgen).',   // Lady Voltaire
    25078: 'Noch nicht umgesetzt (setgen).',   // Loremaster Pooth
    25079: 'Noch nicht umgesetzt (setgen).',   // Myro Lumastis
    25080: 'Noch nicht umgesetzt (setgen).',   // Night Elf Arcanist
    25081: 'Noch nicht umgesetzt (setgen).',   // Night Elf Bladedancer
    25082: 'Noch nicht umgesetzt (setgen).',   // Night Elf Grovewalker
    25085: 'Noch nicht umgesetzt (setgen).',   // Night Elf Swiftblade
    25086: 'Noch nicht umgesetzt (setgen).',   // Thane Kurdran Wildhammer
    25087: 'Noch nicht umgesetzt (setgen).',   // Virendra Moonglow
    25088: 'Noch nicht umgesetzt (setgen).',   // Xander Blackcrow
    25089: 'Noch nicht umgesetzt (setgen).',   // Blood Knight Lynesta
    25090: 'Noch nicht umgesetzt (setgen).',   // Chora Cloudspeaker
    25091: 'Noch nicht umgesetzt (setgen).',   // Dohna Darksky
    25092: 'Noch nicht umgesetzt (setgen).',   // Draka
    25093: 'Noch nicht umgesetzt (setgen).',   // Durotan
    25094: 'Noch nicht umgesetzt (setgen).',   // Farseer Horgath
    25095: 'Noch nicht umgesetzt (setgen).',   // Goblin Sapper
    25096: 'Noch nicht umgesetzt (setgen).',   // Korah Icefang
    25097: 'Noch nicht umgesetzt (setgen).',   // Korgen Skullcleaver
    25098: 'Noch nicht umgesetzt (setgen).',   // Magatha Grimtotem
    25099: 'Noch nicht umgesetzt (setgen).',   // Makuna Hatada
    25100: 'Noch nicht umgesetzt (setgen).',   // Orc Blackblade
    25102: 'Noch nicht umgesetzt (setgen).',   // Orc Grunt
    25103: 'Noch nicht umgesetzt (setgen).',   // Orc Necrolyte
    25104: 'Noch nicht umgesetzt (setgen).',   // Orc Peon
    25105: 'Noch nicht umgesetzt (setgen).',   // Orgrim Doomhammer
    25107: 'Noch nicht umgesetzt (setgen).',   // Tauren Lightcaller
    25108: 'Noch nicht umgesetzt (setgen).',   // Tauren Mystic
    25111: 'Noch nicht umgesetzt (setgen).',   // Tauren Tracker
    25112: 'Noch nicht umgesetzt (setgen).',   // Tauren Wildmender
    25113: 'Noch nicht umgesetzt (setgen).',   // Troll Axethrower
    25114: 'Noch nicht umgesetzt (setgen).',   // Zafira Ragebolt
    25115: 'Noch nicht umgesetzt (setgen).',   // Zul'jin
    25116: 'Noch nicht umgesetzt (setgen).',   // Bianca, Timewalker Mage
    25117: 'Noch nicht umgesetzt (setgen).',   // Enabrin, Timewalker Druid
    25118: 'Noch nicht umgesetzt (setgen).',   // Lyra, Timewalker Embermage
    25119: 'Noch nicht umgesetzt (setgen).',   // Moro, Timewalker Druid
    25120: 'Noch nicht umgesetzt (setgen).',   // Nazzik, Timewalker Trickster
    25121: 'Noch nicht umgesetzt (setgen).',   // Nehru, Timewalker Hunter
    25122: 'Noch nicht umgesetzt (setgen).',   // Timewalker Juggernaut
    25123: 'Noch nicht umgesetzt (setgen).',   // Timewalker Shadowseer
    25124: 'Noch nicht umgesetzt (setgen).',   // Timewalker Smasher
    25125: 'Noch nicht umgesetzt (setgen).',   // Timewalker Vanguard
    25126: 'Noch nicht umgesetzt (setgen).',   // Watsun, Timewalker Lightshield
    25127: 'Noch nicht umgesetzt (setgen).',   // Zor'ka, Timewalker Shaman
    25128: 'Noch nicht umgesetzt (setgen).',   // Arcane Anomaly
    25129: 'Noch nicht umgesetzt (setgen).',   // Arcane Protector
    25130: 'Noch nicht umgesetzt (setgen).',   // The Big Bad Wolf
    25131: 'Noch nicht umgesetzt (setgen).',   // Bigbelly, Furbolg Chieftain
    25132: 'Noch nicht umgesetzt (setgen).',   // Blackfang Tarantula
    25134: 'Noch nicht umgesetzt (setgen).',   // Doom Commander Zaakuul
    25135: 'Noch nicht umgesetzt (setgen).',   // Doomguard Soldier
    25136: 'Noch nicht umgesetzt (setgen).',   // Durnholde Tracking Hound
    25137: 'Noch nicht umgesetzt (setgen).',   // Enslaved Red Dragon
    25138: 'Noch nicht umgesetzt (setgen).',   // Eredar Deathbringer
    25139: 'Noch nicht umgesetzt (setgen).',   // Ethereal Spellfilcher
    25140: 'Noch nicht umgesetzt (setgen).',   // Ethereal Thief
    25141: 'Noch nicht umgesetzt (setgen).',   // Felguard Annihilator
    25142: 'Noch nicht umgesetzt (setgen).',   // Frostwolf
    25143: 'Noch nicht umgesetzt (setgen).',   // Furbolg Shaman
    25144: 'Noch nicht umgesetzt (setgen).',   // Ghostly Charger
    25146: 'Noch nicht umgesetzt (setgen).',   // Highland Lion
    25147: 'Noch nicht umgesetzt (setgen).',   // Karazhan Concubine
    25148: 'Noch nicht umgesetzt (setgen).',   // Kil'rek
    25149: 'Noch nicht umgesetzt (setgen).',   // Moroes
    25150: 'Noch nicht umgesetzt (setgen).',   // Nightbane
    25151: 'Noch nicht umgesetzt (setgen).',   // Prince Malchezaar
    25152: 'Noch nicht umgesetzt (setgen).',   // Ravenous Furbolg
    25154: 'Noch nicht umgesetzt (setgen).',   // Shade of Aran
    25156: 'Noch nicht umgesetzt (setgen).',   // Shivarra Deathspeaker
    25157: 'Noch nicht umgesetzt (setgen).',   // Snappyfin
    25158: 'Noch nicht umgesetzt (setgen).',   // Spawn of Hyakiss
    25159: 'Noch nicht umgesetzt (setgen).',   // Spawn of Rokad
    25160: 'Noch nicht umgesetzt (setgen).',   // Spawn of Shadikith
    25161: 'Noch nicht umgesetzt (setgen).',   // Terestian Illhoof
    25164: 'Noch nicht umgesetzt (setgen).',   // Wildhammer Gryphon
    25166: 'Noch nicht umgesetzt (setgen).',   // Floating Spellbook
    25167: 'Noch nicht umgesetzt (setgen).',   // Don Carlos' Famous Hat
    25168: 'Noch nicht umgesetzt (setgen).',   // Durotan's Battle Harness
    25169: 'Noch nicht umgesetzt (setgen).',   // Gauntlets of the Ancient Frostwolf
    25170: 'Noch nicht umgesetzt (setgen).',   // Khadgar's Kilt of Abjuration
    25171: 'Noch nicht umgesetzt (setgen).',   // Mantle of Abrahmis
    25172: 'Noch nicht umgesetzt (setgen).',   // Royal Crest of Lordaeron
    25173: 'Noch nicht umgesetzt (setgen).',   // VanCleef's Boots
    25174: 'Noch nicht umgesetzt (setgen).',   // Dark Portal Hearthstone
    25175: 'Noch nicht umgesetzt (setgen).',   // Time-Bending Gem
    25177: 'Noch nicht umgesetzt (setgen).',   // Atiesh, Greatstaff of the Guardian
    25178: 'Noch nicht umgesetzt (setgen).',   // Bloodfire Greatstaff
    25179: 'Noch nicht umgesetzt (setgen).',   // Moroes' Lucky Pocket Watch
    25179: 'Noch nicht umgesetzt (setgen).',   // Moroes' Lucky Pocket Watch
    25180: 'Noch nicht umgesetzt (setgen).',   // Fool's Bane
    25181: 'Noch nicht umgesetzt (setgen).',   // Hellscream Slicer
    25182: 'Noch nicht umgesetzt (setgen).',   // Lothar's Edge
    25183: 'Noch nicht umgesetzt (setgen).',   // Millennium Blade
    25184: 'Noch nicht umgesetzt (setgen).',   // Quel'Serrar
    25185: 'Noch nicht umgesetzt (setgen).',   // Riftmaker
    25186: 'Noch nicht umgesetzt (setgen).',   // Shard of the Virtuous
    25187: 'Noch nicht umgesetzt (setgen).',   // Staff of Infinite Mysteries
    25188: 'Noch nicht umgesetzt (setgen).',   // Time-Shifted Dagger
    25189: 'Noch nicht umgesetzt (setgen).',   // Vagaries of Time
    25190: 'Noch nicht umgesetzt (setgen).',   // Warglaive of Azzinoth, 4 DkRoWa
    25191: 'Noch nicht umgesetzt (setgen).',   // Windrunner's Bow
    25192: 'Noch nicht umgesetzt (setgen).',   // Assault on Blackrock Spire
    25193: 'Noch nicht umgesetzt (setgen).',   // The Fall of Lordaeron
    25194: 'Noch nicht umgesetzt (setgen).',   // The Black Morass
    25195: 'Noch nicht umgesetzt (setgen).',   // A Demonic Presence
    25196: 'Noch nicht umgesetzt (setgen).',   // Escape from Durnholde
    25197: 'Noch nicht umgesetzt (setgen).',   // The Master's Touch
    25198: 'Noch nicht umgesetzt (setgen).',   // Medivh's Journal
    25199: 'Noch nicht umgesetzt (setgen).',   // The Opening of the Dark Portal
    25200: 'Noch nicht umgesetzt (setgen).',   // Taretha's Diversion
    25201: 'Noch nicht umgesetzt (setgen).',   // Capital City, Lordaeron
    25202: 'Noch nicht umgesetzt (setgen).',   // Blackrock Spire
});

// ============================================================================ Handarbeit Betrayal of the Guardian
const TOK26 = { ghoul: 25501, ancient: 25502, treant: 25503, hydra4: 25504, hydra2: 25505, waterEle: 25506, spirit: 25507, felguard: 25508, human: 25509, lothar: 25510,
    worgen: 25511, egg: 25512, orc: 25513, coyote: 25514, raven: 25515, demon: 25516 };
const tok26 = (s, pid, kind, n = 1, extra = {}) => { const out = []; for (let i = 0; i < n; i++) out.push(makeToken(s, TOK26[kind], pid, extra)); return out; };
// Daten-Korrekturen: Typzeile von Ancient Moonkin Form (OCR zog "Moonkin Form, Form (1)" in den Text), Tokens mit Zusatztexten
Object.assign(CARDS[25008], { text: 'Ongoing: If your hero would deal or heal damage, it deals or heals that much +1 instead. <p> While you control five or more Ongoing abilities: [Activate] >>> Draw a card.', ongoing: true, subtypes: ['Moonkin Form'], limitTags: { Form: 1 } });
if (typeof OCR !== 'undefined' && OCR[25008]) OCR[25008] = ['Instant Ability—Balance Moonkin Form, Form (1)', CARDS[25008].text];
Object.assign(CARDS[25504], { protector: true, text: 'Protector. When this ally is dealt fatal damage, put two 2 [Frost] / 2 [Health] Hydra Beast Monster ally tokens into play with Protector.' });
Object.assign(CARDS[25505], { protector: true });
// Absorb (gedruckt): Blood Knight Lynesta, Tauren Lightcaller, Spirit-Token
for (const id of [25089, 25107, 25507]) CARDS[id].absorb = true;
// Rassen: [Horde]/[Alliance]-Rassen (CR-Glossar "Rift", "Echo"); RACES25 (cardfx25.js)
const raceCounts26 = (s, pid) => RACES25.map(r => ownAllies20(s, pid, c => hasType(c, r)).length);
// Rift (CR-Glossar): "As you play this card, choose a [Horde] or [Alliance] race. This card costs (1) less to play for each ally you control of the chosen race."
// Die Wahl wirkt nur auf die Kosten – gewählt wird immer die Rasse mit den meisten eigenen Allies (für den Spieler stets die beste Wahl).
const riftN26 = (s, pid) => Math.max(0, ...raceCounts26(s, pid));
const rift26 = { selfCost: (s, pid) => -riftN26(s, pid) };
// "two or more allies that share a [Horde] or [Alliance] race" (Echo, Moro …)
const twin26 = (s, pid) => riftN26(s, pid) >= 2;
// Echo (CR-Glossar): "When you play this ability, if you control two or more allies that share a [Horde] or [Alliance] race, copy this ability."
// Doppelprüfung (CR 703.2): beim Auslösen und beim Auflösen. Die Kopie wird nicht "gespielt" (kein erneutes Echo).
const ECHO26 = {};
onEvt('cardPlayed', (s, d) => { const c = d.card; if (!c || c.isCopy || !ECHO26[c.id] || !twin26(s, d.pid)) return;
    pushTrig(s, d.pid, c.id, [{ op: 'call', k: 'E:echo26', a: { pid: d.pid, uid: c.uid, name: c.name } }]); });
EK.echo26 = (s, a) => { if (!twin26(s, a.pid)) return; copyChainCard(s, a.pid, a.uid, tr`${a.name} (Echo)`); };
// Absorb (CR-Glossar): "When this character deals combat damage to a hero, it heals that much damage from your hero." Jede Instanz löst aus;
// ein Held hat Absorb, solange er mit einer Waffe mit Absorb verbunden ist.
const absorbN26 = (s, c, d) => { let n = 0;
    if (c.type !== 'Hero' && printedKw(c, 'absorb')) n++;
    n += tms(s, c, 'absorb').length;
    if (auraAny(s, 'kw', c, 'absorb') || kwGain(s, c, 'absorb')) n++;
    if (c.type === 'Hero') n += (d.weapons || []).filter(u => { const w = findCharacter(s, u); return w && printedKw(w, 'absorb'); }).length;
    return KW_LOST.length && kwLostAll(s, c) ? 0 : n; };
onEvt('dmg', (s, d) => { if (!d.combat || !(d.amt > 0)) return; const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Hero') return;
    const c = d.src && findCharacter(s, d.src); if (!c || !isChar(c) || (isAllyLike(c) && !active(s, c))) return; const pid = ctrlOf(s, c); if (!pid) return;
    const n = absorbN26(s, c, d); for (let i = 0; i < n; i++) pushTrig(s, pid, c.id, [{ op: 'call', k: 'E:absorb26', a: { pid, uid: c.uid, n: d.amt } }], c.uid); });
EK.absorb26 = (s, a) => { const h = heroOf(s, a.pid); heal(s, findCharacter(s, a.uid) ? a.uid : h.uid, h.uid, a.n); };
// Unity: "while/if you control three or more Human allies"
const unity26 = (s, pid) => ownAllies20(s, pid, c => hasType(c, 'Human')).length >= 3;
const ongoingCount26 = (s, pid) => (me(s, pid).ongoing || []).filter(o => ctrlOf(s, o) === pid).length;
const ctrlOngoing26 = (s, pid, id) => (me(s, pid).ongoing || []).some(o => o.id === id && ctrlOf(s, o) === pid && active(s, o));
// "your hero dealt combat damage to a hero this turn" (s.w16, cardfx16.js)
const heroHitHero26 = (s, pid) => { const m = s.w16; if (!m || m.turn !== s.turn) return false; return Object.entries(m.heroHit).some(([u, l]) => l.includes(pid) && (findCharacter(s, u) || {}).type === 'Hero'); };
// "Trigger" einer Karte (CR 703.5): alle ausgelösten Kräfte auslösen, als wäre ihr Ereignis eingetreten
function triggerCard26(s, c, pid) {
    const on = (FX[c.id] || {}).on || {};
    for (const [name, h] of Object.entries(on)) {
        const cands = name === 'startOfTurn' || name === 'endOfTurn' ? [pid, ...allPl(s).map(p => p.id).filter(i => i !== pid)].map(i => ({ pid: i }))
            : name === 'exhausted' && c.attachedTo ? [{ uid: c.attachedTo }] : [];
        for (const d of cands) { const n0 = (s.waitTrig || []).length; asTrigger(s, c, pid, () => h(s, c, d, pid)); if ((s.waitTrig || []).length > n0) break; }
    }
}
// Deck nach Karte durchsuchen (mit Filter), aufdecken, auf die Hand
EK.search26 = (s, a) => { const p = me(s, a.pid); s._hidden = true; const ids = [...new Set(p.deck)].filter(id => !a.filter || DECK_FILTER26[a.filter](CARDS[id]));
    if (!ids.length) { shuffleInPlace(p); return; }
    ask(s, { pid: a.pid, prompt: tr`${a.src}: Karte aus dem Deck suchen`, src: a.src, opts: ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })), k: 'E:search26Do', a }); };
EK.search26Do = (s, a, v) => { const p = me(s, a.pid), i = p.deck.lastIndexOf(v); if (i < 0) return; p.deck.splice(i, 1);
    L(s, tr`👁 ${a.src}: ${CARDS[v].name}`, '', a.pid); fxReveal(s, a.pid, v, a.src);
    if (searchReveals(a.src) && deckRevealed(s, a.pid, [v], a.src, { k: 'E:searchPut22', a: { pid: a.pid } })) return;   // "… reveal it": Warp (Reign of Fire)
    p.hand.push(makeCardInst(v, false, a.pid)); shuffleInPlace(p); };
const DECK_FILTER26 = { ally: c => isAllyCard(c) };
ATK_MULT.push((s, c) => { const n = tms(s, c, 'atkX2').length; return n ? 2 ** n : 1; });
const ownAllyAura26 = (atk, hp) => ({ atk: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? atk : 0, hp: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? hp : 0 });
const onStart26 = (id, fn) => ({ startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id, k: 'sot', a: { pid, uid: c.uid } }); } });

// ---------------------------------------------------------------- Fähigkeiten Death Knight / Druid / Hunter
// Bone Shield: Ongoing: (1) [Activate], Ally in gegnerischem Friedhof entfernen >>> bone counter; Waffen +1 ATK, Rüstungen +1 DEF je Zähler
const boneGy26 = (s, pid) => foePids(s, pid).flatMap(i => gyLocked(s, i) ? [] : me(s, i).graveyard.filter(c => isAllyCard(CARDS[c.id] || c)).map(c => c.uid));
FX[25002] = { powers: [actPow('bone', tr('Bone counter hinzufügen'), { cost: 1, canUse: (s, pid) => boneGy26(s, pid).length > 0 || tr('Kein Ally in einem gegnerischen Friedhof'),
        payExtra: (s, it) => mustPick(s, it.pl, tr('Bone Shield: Ally aus gegnerischem Friedhof entfernen'), 'Bone Shield', boneGy26(s, it.pl), '25002:pay', {}),
        resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addCounter(s, c, 'bone', 1); } })],
    k: { pay: (s, a, v) => { const l = v && gyCard(s, v); if (!l) return abortPrep(s, tr('Keine Karte')); const p = me(s, l.pid); p.graveyard.splice(p.graveyard.indexOf(l.c), 1); (p.removed = p.removed || []).push(l.c); finishPrep(s); } },
    aura: { watk: (s, src, sp, w) => ctrlOf(s, w) === sp ? ((src.counters || {}).bone || 0) : 0, def: (s, src, sp, a) => a.type === 'Armor' && ctrlOf(s, a) === sp ? ((src.counters || {}).bone || 0) : 0 } };
// Corruption of the Ages: Rift; 5 Schatten an Ziel-Held, heilt sich um den zugefügten Schaden
FX[25003] = { ...rift26, slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 5, 'Shadow', { after: { k: 'E:drain26', a: { pid: it.pl } } }); } };
EK.drain26 = (s, a) => { if (a.dealt > 0) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, a.dealt); } };
// Grim Touch: an eigenen Ally; Assault 1 je Karte in gegnerischen Friedhöfen; greift er an, legt der Ziel-Gegner die obersten drei Karten in den Friedhof
FX[25004] = { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    aura: { assault: (s, src, sp, c) => c.uid === src.attachedTo ? foePids(s, sp).reduce((n, i) => n + me(s, i).graveyard.length, 0) : 0 },
    on: { attacks: (s, c, d, pid) => { if (c.attachedTo && d.att === c.attachedTo) trig(s, { id: 25004, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => pickOpp22(s, a.pid, 'Grim Touch', '25004:mill', a), mill: (s, a, v) => { if (v) millN(s, v, 3); } } };
// Hand of Dread: 1 Schatten je Karte im Friedhof des Controllers
FX[25005] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const n = me(s, ctrlOf(s, t)).graveyard.length; if (n > 0) heroDmg(s, it.pl, t.uid, n, 'Shadow'); } };
// Soul Pox: an gegnerischen Helden; zu deinem Zugbeginn 1 Schatten; stirbt ein gegnerischer Ally, heilt dein Held 1
FX[25006] = { slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }), resolve: attachTo16,
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo) trig(s, { id: 25006, k: 'tick', a: { pid, uid: c.uid } }); },
        died: (s, c, d, pid) => { const sn = d.snap; if (sn && isFoePid(s, pid, sn.wasCtrl) && isAllyCard(CARDS[sn.id] || {})) trig(s, { id: 25006, k: 'heal', a: { pid } }); } },
    k: { tick: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.attachedTo) heroDmg(s, a.pid, c.attachedTo, 1, 'Shadow'); }, heal: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 1); } } };
// Timeless Undeath: Echo; 3/3-Ghoul
ECHO26[25007] = 1; FX[25007] = { resolve: (s, it) => tok26(s, it.pl, 'ghoul') };
// Ancient Moonkin Form: Held verursacht/heilt +1; bei fünf oder mehr Ongoing-Fähigkeiten: [Activate] >>> Karte ziehen
FX[25008] = { aura: { heal: (s, src, sp, healer, t, amt) => healer && healer.type === 'Hero' && healer.uid === heroOf(s, sp).uid ? 1 : 0 },
    powers: [actPow('moonkin', tr('Karte ziehen'), { canUse: (s, pid) => ongoingCount26(s, pid) >= 5 || tr('Weniger als fünf Ongoing-Fähigkeiten'), resolve: (s, it) => drawCards(s, me(s, it.pl), 1) })] };
DMG_FINAL.push((s, o, t, src, amt) => { if (!(amt > 0) || !src || src.type !== 'Hero') return amt; const pid = ctrlOf(s, src);
    return amt + (me(s, pid).ongoing || []).filter(x => x.id === 25008 && !x.attachedTo && ctrlOf(s, x) === pid && active(s, x)).length; });
// Feral Prowess: 2 Nahkampf, 4 an erschöpftes Ziel
FX[25009] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, isExhausted(s, t) ? 4 : 2, 'Melee'); } };
// Living Seed: an deinen Helden; zu Zugbeginn growth counter, Heilung je Zähler; ab vier Zählern zerstören → 4/4-Ancient
FX[25010] = { slots: (s, pid) => [{ label: tr('Dein Held'), cands: [heroOf(s, pid).uid], harm: false }], resolve: attachTo16,
    on: onStart26(25010),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; addCounter(s, c, 'growth', 1); const n = (c.counters || {}).growth || 0; const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, n);
            q(s, { op: 'call', k: '25010:end', a }); },
        end: (s, a) => { const c = findCharacter(s, a.uid); if (!c || ((c.counters || {}).growth || 0) < 4) return; destroy(s, c); if (!findCharacter(s, a.uid) || (locate(s, a.uid) || {}).zone === 'graveyard') tok26(s, a.pid, 'ancient'); } } };
// Roar of the Ages: Rift; eigene Allies +3/+3
FX[25011] = { ...rift26, aura: ownAllyAura26(3, 3) };
// Thorns of Nordrassil: an Charakter; zu deinem Zugbeginn 1 Natur, 2 bei einer weiteren eigenen Ongoing-Fähigkeit
FX[25012] = { slots: slotChar(tr('Ziel'), true), resolve: attachTo16, on: onStart26(25012),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !c.attachedTo) return; const other = (me(s, a.pid).ongoing || []).some(o => o.uid !== c.uid && ctrlOf(s, o) === a.pid);
            heroDmg(s, a.pid, c.attachedTo, other ? 2 : 1, 'Nature'); } } };
// Timeless Bounty: Echo; zwei 1/1-Treants
ECHO26[25013] = 1; FX[25013] = { resolve: (s, it) => tok26(s, it.pl, 'treant', 2) };
// Gahz'rilla / Hydra-Token: tödlicher Schaden → zwei Hydra-Tokens
const hydra26 = (id, kind) => ({ on: { dmg: (s, c, d, pid) => { if (d.tgt === c.uid && d.fatal && d.amt > 0) trig(s, { id, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok26(s, a.pid, kind, 2) } });
FX[25015] = hydra26(25015, 'hydra4'); FX[25504] = hydra26(25504, 'hydra2');
// Intervening Shot: eigenen verteidigenden Ally auf die Hand, 5 Fernkampf an Ziel-Angreifer
FX[25016] = { slots: (s, pid) => [{ label: tr('Eigener verteidigender Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly', filter: c => isDefNow25(s, c) }), harm: false },
        { label: tr('Ziel-Angreifer'), cands: targetCands(s, pid, { char: true, filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const a = T1(s, it, 0); if (a) bounce(s, a); const b = T(it, 1)[0]; if (b && findCharacter(s, b)) heroDmg(s, it.pl, b, 5, 'Ranged'); } };
// Piercing Shots: Schaden eigener Helden und Allies ist unverhinderbar; am Zugende ziehen, wenn ein gegnerischer Held in diesem Zug 5+ Schaden erlitt
FX[25017] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && foePids(s, pid).some(i => dmgTurn24(s, heroOf(s, i).uid) >= 5)) trig(s, { id: 25017, k: 'draw', a: { pid } }); } },
    k: { draw: (s, a) => yesNo(s, a.pid, tr('Piercing Shots: Karte ziehen?'), 'Piercing Shots', '25017:do', a, true), do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
DMG_PRE.push((s, o) => { if (o.unprev || !o.src) return; const c = findCharacter(s, o.src); if (!c || !isChar(c)) return; const pid = ctrlOf(s, c); if (pid && ctrlOngoing26(s, pid, 25017)) o.unprev = true; });
// Timeless Aim: Echo; 2 Fernkampf an Ziel
ECHO26[25018] = 1; FX[25018] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 2, 'Ranged'); } };
// Wrath of the Ages: Rift; ATK des Ziel-Allys verdoppeln, Smash
FX[25019] = { ...rift26, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atkX2', turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); } } };

// ---------------------------------------------------------------- Mage, Paladin, Priest, Rogue
// Arcane Shock: 2 Arkan an gegnerischen Ziel-Ally; so verletzter Ally verliert in diesem Zug seine Kräfte
FX[25020] = { slots: slotAlly(tr('Gegnerischer Ziel-Ally'), true, { side: 'enemy' }), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 2, 'Arcane', { after: { k: 'E:shock26', a: { u: t.uid } } }); } };
EK.shock26 = (s, a) => { const c = findCharacter(s, a.u); if (c && a.dealt > 0) addTM(c, { k: 'noPowers', turn: s.turn }); };
// Critical Mass: aufdecken bis zwei Karten gleicher Kosten; je aufgedeckter Karte 1 Feuer an jeden gegnerischen Helden und Ally; aufgedeckte Karten ins Deck mischen
FX[25021] = { resolve: (s, it) => { const p = me(s, it.pl); const seen = new Set(); let n = 0;
        for (let i = p.deck.length - 1; i >= 0; i--) { const c = CARDS[p.deck[i]]; n++; fxReveal(s, it.pl, c.id, 'Critical Mass'); const k = c.cost || 0; if (seen.has(k)) break; seen.add(k); }
        L(s, tr`Critical Mass: ${n} Karte(n) aufgedeckt.`, '', it.pl);
        if (deckRevealedTop(s, it.pl, n, 'Critical Mass', { k: '25021:dmg', a: { pl: it.pl, n } })) return; FX[25021].k.dmg(s, { pl: it.pl, n }); },
    k: { dmg: (s, a) => { const n = a.n;   // zählt auch per Warp entfernte Karten ("for each card revealed")
        if (n > 0) opposingChars(s, a.pl).forEach(c => heroDmg(s, a.pl, c.uid, n, 'Fire'));
        shuffleInPlace(me(s, a.pl)); } } };
// Frost Stasis: an gegnerischen Ally; kann nicht angreifen oder erschöpfen; wird er verletzt, zerstören und drei 2/1-Wasserelementare
FX[25023] = { slots: slotAlly(tr('Gegnerischer Ziel-Ally'), true, { side: 'enemy' }), resolve: attachTo16,
    aura: { ...attachedKw16('cantAttack'), cantExhaust: (s, src, sp, c) => !!src.attachedTo && c.uid === src.attachedTo },
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.tgt === c.attachedTo && d.amt > 0) trig(s, { id: 25023, k: 'go', a: { pid, t: c.attachedTo } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.t); if (t) destroy(s, t); tok26(s, a.pid, 'waterEle', 3); } } };
// Secrets of the Ages: Rift; Token-Kopie eines eigenen Ziel-Allys
const copyAlly26 = (s, pid, t) => { const src = CARDS[t.id] || t; return makeToken(s, t.id, pid, { name: t.name, allyClass: t.allyClass, allyTypes: (t.allyTypes || src.allyTypes) ? [...(t.allyTypes || src.allyTypes)] : undefined, race: t.race, monster: t.monster }); };
FX[25024] = { ...rift26, slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: (s, it) => { const t = T1(s, it); if (t) copyAlly26(s, it.pl, t); } };
// Timeless Arcana: Echo; Karte ziehen
ECHO26[25025] = 1; FX[25025] = { resolve: (s, it) => drawCards(s, me(s, it.pl), 1) };
// Blessing of the Pure: an eigenen Ally, +2/+2; kommt sie ins Spiel, darfst du eine Ziel-Fähigkeit zerstören
FX[25026] = { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: attachTo16, aura: attachAura(2, 2),
    enter: (s, c, pid) => trig(s, { id: 25026, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => mayPick(s, a.pid, tr('Blessing of the Pure: Ziel-Fähigkeit zerstören?'), 'Blessing of the Pure', targetCands(s, a.pid, { ability: true }).filter(u => u !== a.uid), '25026:do', a),
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c); } } };
// Crusade of Kings: kommt mit X crusade counters ins Spiel; Allies mit Kosten = Zähler haben +1/+1 je Zähler
const crusade26 = (s, src, c) => { const n = (src.counters || {}).crusade || 0; return isAllyLike(c) && (c.cost || 0) === n ? n : 0; };
FX[25027] = { xRange: () => ({ min: 0, max: 10 }), resolve: (s, it) => { it.card.crusade26 = it.x || 0; },
    entered: (s, c) => { c.counters = { ...(c.counters || {}), crusade: c.crusade26 || 0 }; },
    aura: { atk: (s, src, sp, c) => crusade26(s, src, c), hp: (s, src, sp, c) => crusade26(s, src, c) } };
// Guardian of the Ages: Rift
FX[25028] = { ...rift26 };
// Light of Dawn: an Ziel-Ally, dein Held heilt allen Schaden; holy counter je geheiltem Schaden; +1/+1 je Zähler, Absorb
FX[25029] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { attachTo16(s, it); const t = T1(s, it); it.card.holy26 = t ? (heroHeal(s, it.pl, t.uid, 'all') || 0) : 0; },
    entered: (s, c) => { c.counters = { ...(c.counters || {}), holy: c.holy26 || 0 }; },
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo ? ((src.counters || {}).holy || 0) : 0, hp: (s, src, sp, c) => c.uid === src.attachedTo ? ((src.counters || {}).holy || 0) : 0, ...attachedKw16('absorb') } };
// Light's Vengeance: +3 ATK, Schaden unverhinderbar
FX[25030] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 3, turn: s.turn }); addTM(t, { k: 'unprevOut', turn: s.turn }); } } };
// Timeless Light: Echo; 3 Heilung
ECHO26[25031] = 1; FX[25031] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T(it)[0]; if (t) heroHeal(s, it.pl, t, 3); } };
// Dark Deliverance: 3 Schatten an Ziel-Ally; tödlich → 3 Heilung
FX[25032] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) heroDmg(s, it.pl, t.uid, 3, 'Shadow', { after: { k: 'E:deliv26', a: { pid: it.pl, u: t.uid } } }); } };
EK.deliv26 = (s, a) => { const c = findCharacter(s, a.u); if (a.dealt > 0 && (!c || (c.damage || 0) >= hpOf(s, c))) { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 3); } };
// Holy Word: Hope: +3 [Health]; wird der angehängte Ally beim Verteidigen verletzt, heilt dein Held 3
FX[25033] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(0, 3),
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.tgt === c.attachedTo && d.amt > 0 && isDefNow25(s, findCharacter(s, d.tgt))) trig(s, { id: 25033, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, h.uid, h.uid, 3); } } };
// Power Word: Spirit: Kampfschaden des angehängten Allys an einem Helden → 2/2-Spirit mit Absorb
FX[25034] = { slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: attachTo16,
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 25034, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => tok26(s, a.pid, 'spirit') } };
// Prayer of the Ages: Rift; Ziel-Ally aus deinem Friedhof ins Spiel
FX[25035] = { ...rift26, slots: (s, pid) => [{ label: tr('Ally in deinem Friedhof'), cands: gyLocked(s, pid) ? [] : gyCands(s, pid, c => isAllyCard(CARDS[c.id] || c)), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }],
    resolve: (s, it) => { const u = T(it)[0]; if (u && gyCard(s, u)) fromGyToPlay(s, u, it.pl); } };
// Psychic Horror: bis zu je eine gegnerische Fähigkeit, Ally und Ausrüstung auf die Hand ihres Besitzers
FX[25036] = { slots: (s, pid) => [{ label: tr('Gegnerische Fähigkeit (optional)'), cands: targetCands(s, pid, { ability: true, side: 'enemy' }), harm: true, min: 0, max: 1 },
        { label: tr('Gegnerischer Ally (optional)'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), harm: true, min: 0, max: 1 },
        { label: tr('Gegnerische Ausrüstung (optional)'), cands: targetCands(s, pid, { equipment: true, side: 'enemy' }), harm: true, min: 0, max: 1 }],
    resolve: (s, it) => { for (let i = 0; i < 3; i++) { const c = T1(s, it, i); if (c) bounce(s, c); } } };
// Timeless Agony: Echo; Ziel-Gegner entfernt die obersten drei Karten seines Decks
ECHO26[25037] = 1; FX[25037] = { resolve: (s, it) => pickOpp22(s, it.pl, 'Timeless Agony', '25037:go', { pid: it.pl }), k: { go: (s, a, v) => { if (v) rfgTop24(s, v, 3, 'Timeless Agony'); } } };
// Fast-Acting Poison: zu deinem Zugbeginn 1 Natur an den angehängten Charakter
FX[25038] = { slots: poisonSlots, resolve: attachTo16, on: onStart26(25038), k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.attachedTo) heroDmg(s, a.pid, c.attachedTo, 1, 'Nature'); } } };
// No Mercy: Finishing Move; alle gegnerischen Allies und Ausrüstung mit Kosten ≤ Anzahl entfernter Fähigkeiten zerstören
FX[25039] = { xRange: (s, pid) => ({ min: 0, max: Math.min(5, rogueAbGy24(s, pid).length) }),
    addCost: (s, it) => { let n = it.x || 0, k = 0; for (const c of [...rogueAbGy24(s, it.pl)]) { if (n <= 0) break; gyRemove(s, c.uid); if (!gyCard(s, c.uid)) k++; n--; } it.nm26 = k; finishPrep(s); },
    resolve: (s, it) => { const n = it.nm26 || 0; foePids(s, it.pl).forEach(i => { const o = me(s, i); [...alliesOf(o), ...o.hero.weapons, ...o.hero.armors].filter(c => (c.cost || 0) <= n).forEach(c => destroy(s, c)); }); } };
// Timeless Deception: Echo; Ziel-Gegner wählt und wirft eine Karte ab
ECHO26[25040] = 1; FX[25040] = { resolve: (s, it) => pickOpp22(s, it.pl, 'Timeless Deception', '25040:go', { pid: it.pl }), k: { go: (s, a, v) => { if (v) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Timeless Deception', by: a.pid } }); } } };
// Venomous Wounds: am Ende deines Zuges, wenn dein Held in diesem Zug einem Helden Kampfschaden zufügte, jedes eigene Poison auslösen (CR 703.5)
FX[25041] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && heroHitHero26(s, pid)) trig(s, { id: 25041, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => (me(s, a.pid).ongoing || []).filter(o => isPoison(o) && ctrlOf(s, o) === a.pid && active(s, o)).forEach(o => triggerCard26(s, o, a.pid)) } };
// Cloudburst: 4 Heilung an jedem eigenen Charakter; je so geheiltem Charakter bis zu eine Karte aus dem Friedhof auf die Hand; aus dem Spiel entfernen
FX[25042] = { resolve: (s, it) => { it.dest = 'removed'; const h = heroOf(s, it.pl); let n = 0; [h, ...ownAllies20(s, it.pl)].forEach(c => { if ((heal(s, h.uid, c.uid, 4) || 0) > 0) n++; });
        if (n > 0) q(s, { op: 'call', k: '25042:pick', a: { pid: it.pl, left: n, self: it.card.uid } }); },
    k: { pick: (s, a) => { if (a.left <= 0 || gyLocked(s, a.pid)) return; mayPick(s, a.pid, tr`Cloudburst: Karte aus dem Friedhof auf die Hand (noch ${a.left})`, 'Cloudburst', gyCands(s, a.pid, c => c.uid !== a.self), '25042:do', a); },
        do: (s, a, v) => { if (!v) return; fromGyToHand(s, v); q(s, { op: 'call', k: '25042:pick', a: { ...a, left: a.left - 1 } }); } } };
// Freezing Rain Totem: kommt er ins Spiel, 1 Frost an jeden gegnerischen Helden und Ally; zu deinem Zugbeginn 2 Frost an gegnerischen Ziel-Helden
FX[25043] = { enter: (s, c, pid) => trig(s, { id: 25043, k: 'nova', a: { pid, uid: c.uid } }), on: onStart26(25043),
    k: { nova: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; opposingChars(s, a.pid).forEach(t => dealDamage(s, { src: c.uid, tgt: t.uid, amt: 1, dt: 'Frost' })); },
        sot: (s, a) => mustPick(s, a.pid, tr('Freezing Rain Totem: 2 Frost an gegnerischen Ziel-Helden'), 'Freezing Rain Totem', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '25043:hit', a),
        hit: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) dealDamage(s, { src: c.uid, tgt: v, amt: 2, dt: 'Frost' }); } } };
// Magma Blast: 1 Feuer an Ziel-Ally oder 3 Feuer an Ziel-Held
FX[25044] = { modes: () => [{ label: tr('1 Feuer an Ziel-Ally'), v: 0, ai: 1 }, { label: tr('3 Feuer an Ziel-Held'), v: 1, ai: 2 }],
    slots: (s, pid, card, it) => [{ label: tr('Ziel'), cands: targetCands(s, pid, it && it.mode === 1 ? { hero: true } : { ally: true }), harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, it.mode === 1 ? 3 : 1, 'Fire'); } };
// Static Shock: an eigenen Ally oder eigene Waffe; erschöpft sie sich → static counter; +1 ATK je Zähler; wird sie zerstört, 1 Natur je Zähler an gegnerischen Ziel-Helden
const static26 = (src, c) => c.uid === src.attachedTo ? ((src.counters || {}).static || 0) : 0;
FX[25045] = { slots: (s, pid) => [{ label: tr('Eigener Ally oder eigene Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true, side: 'friendly' }), harm: false }], resolve: attachTo16,
    aura: { atk: (s, src, sp, c) => static26(src, c), watk: (s, src, sp, w) => static26(src, w) },
    on: { exhausted: (s, c, d, pid) => { if (c.attachedTo && d.uid === c.attachedTo) trig(s, { id: 25045, k: 'add', a: { uid: c.uid } }); },
        died: (s, c, d, pid) => { if (c.attachedTo && d.snap && d.snap.uid === c.attachedTo) { const n = (c.counters || {}).static || 0; if (n) trig(s, { id: 25045, k: 'zap', a: { pid, n } }); } } },
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'static', 1); },
        zap: (s, a) => mustPick(s, a.pid, tr`Static Shock: ${a.n} Natur an gegnerischen Ziel-Helden`, 'Static Shock', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '25045:hit', a),
        hit: (s, a, v) => { if (v) heroDmg(s, a.pid, v, a.n, 'Nature'); } } };
// Storm of the Ages: Rift; X Natur beliebig auf Ziel-Helden und/oder -Allies verteilt
FX[25046] = { ...rift26, xRange: () => ({ min: 1, max: 20 }), slots: (s, pid, card, it) => [{ label: tr('Ziele (X Naturschaden verteilt)'), cands: targetCands(s, pid, { char: true }), min: 1, max: Math.max(1, (it && it.x) || 1), harm: true }],
    addCost: (s, it) => divideAddCost(() => it.x || 0)(s, it), resolve: (s, it) => T(it).forEach(u => { const n = (it.extra.div || {})[u] || 0; if (n > 0 && findCharacter(s, u)) heroDmg(s, it.pl, u, n, 'Nature'); }) };
// Timeless Winds: Echo; Ziel-Ally oder -Waffe +2 ATK
ECHO26[25047] = 1; FX[25047] = { slots: (s, pid) => [{ label: tr('Ziel-Ally oder -Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true }), harm: false }], resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } };

// ---------------------------------------------------------------- Warlock, Warrior, neutrale Fähigkeiten
// Curse of the Fel: an gegnerischen Helden; zu deinem Zugbeginn 2 Schatten; dann bei 15+ Schaden zerstören → 5/5-Felguard mit Ferocity
FX[25048] = { slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }), resolve: attachTo16, on: onStart26(25048),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (!c || !c.attachedTo) return; heroDmg(s, a.pid, c.attachedTo, 2, 'Shadow'); q(s, { op: 'call', k: '25048:end', a }); },
        end: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!h || (h.damage || 0) < 15) return; destroy(s, c);
            if ((locate(s, a.uid) || {}).zone !== 'ongoing' && !(me(s, a.pid).ongoing || []).some(o => o.uid === a.uid)) tok26(s, a.pid, 'felguard'); } } };
// Demonic Rebirth: tritt ein Demon unter deiner Kontrolle ein → nether counter; [Basic] [Activate], zerstören >>> Ziel-Demon-Ally mit Kosten ≤ Zähler aus deinem Friedhof ins Spiel
const isDemon26 = c => !!c && (hasType(c, 'Demon') || (c.allyTypes || []).includes('Demon'));
FX[25049] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (a && ctrlOf(s, a) === pid && isDemon26(a)) trig(s, { id: 25049, k: 'add', a: { uid: c.uid } }); } },
    powers: [{ key: 'rebirth', label: tr('Demon aus dem Friedhof ins Spiel'), act: true, basic: true,
        slots: (s, pid, src) => { const n = ((src && src.counters) || {}).nether || 0; return [{ label: tr('Demon-Ally in deinem Friedhof'), cands: gyLocked(s, pid) ? [] : gyCands(s, pid, c => isAllyCard(CARDS[c.id] || c) && isDemon26(CARDS[c.id] || c) && (c.cost || 0) <= n), harm: false, ai: u => (gyCard(s, u).c.cost || 0) }]; },
        selfCost: (s, it, src) => { it.n26 = (src.counters || {}).nether || 0; selfDestroyCost(s, it, src); },
        resolve: (s, it) => { const u = T(it)[0], l = u && gyCard(s, u); if (l && (l.c.cost || 0) <= (it.n26 || 0)) fromGyToPlay(s, u, it.pl); } }],
    k: { add: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'nether', 1); } } };
// Fel Inversion: +4/-2
FX[25050] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 4, turn: s.turn }); addTM(t, { k: 'hp', v: -2, turn: s.turn }); } } };
// Ritual of the Ages: Rift; Ally aus dem Deck suchen, aufdecken, auf die Hand
FX[25051] = { ...rift26, resolve: (s, it) => q(s, { op: 'call', k: 'E:search26', a: { pid: it.pl, src: 'Ritual of the Ages', filter: 'ally' } }) };
// Thoglos: kann deinen Helden schützen; tödlicher Schaden → heilt 5 an deinem Helden
FX[25052] = { canProtect: (s, c, def) => def.type === 'Hero' && ctrlOf(s, def) === ctrlOf(s, c),
    on: { dmg: (s, c, d, pid) => { if (d.tgt === c.uid && d.fatal && d.amt > 0) trig(s, { id: 25052, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, findCharacter(s, a.uid) ? a.uid : h.uid, h.uid, 5); } } };
// Timeless Shadow: Echo; Ziel-Gegner wählt einen eigenen Ally und gibt ihn auf die Hand seines Besitzers
ECHO26[25053] = 1; FX[25053] = { resolve: (s, it) => pickOpp22(s, it.pl, 'Timeless Shadow', '25053:opp', { pid: it.pl }),
    k: { opp: (s, a, v) => { if (!v) return; const l = ownAllies20(s, v).map(c => c.uid); if (l.length) mustPick(s, v, tr('Timeless Shadow: eigenen Ally auf die Hand geben'), 'Timeless Shadow', l, '25053:do', a, u => -cardValue(s, findCharacter(s, u))); },
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) bounce(s, c); } } };
// Bastion of Defense: +4/+4, Protector und "At the end of your turn, you may ready this ally."
FX[25054] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: { ...attachAura(4, 4), ...attachedKw16('protector') },
    on: { endOfTurn: (s, c, d, pid) => { const t = c.attachedTo && findCharacter(s, c.attachedTo); if (t && d.pid === ctrlOf(s, t)) trig(s, { id: 25054, k: 'go', a: { pid: d.pid, t: t.uid } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.t); if (t && t.exhausted) yesNo(s, a.pid, tr`Bastion of Defense: ${t.name} spielbereit machen?`, 'Bastion of Defense', '25054:do', a, true); },
        do: (s, a, v) => { const t = findCharacter(s, a.t); if (v && t) readyCard(s, t); } } };
// Brutal Steel: angehängte Waffe +10 ATK
FX[25055] = { slots: (s, pid) => [{ label: tr('Ziel-Waffe'), cands: targetCands(s, pid, { weapon: true }), harm: false }], resolve: attachTo16, aura: { watk: (s, src, sp, w) => w.uid === src.attachedTo ? 10 : 0 } };
// Fortified Defenses: dein Held hat Protector; bei fünf oder mehr eigenen Allies: [Activate] >>> Ziel-Held oder -Ally spielbereit machen
FX[25056] = { aura: heroKw23('protector'),
    powers: [actPow('fort', tr('Ziel-Held oder -Ally spielbereit machen'), { canUse: (s, pid) => ownAllies20(s, pid).length >= 5 || tr('Weniger als fünf eigene Allies'), slots: slotChar(tr('Ziel'), false),
        resolve: (s, it) => { const t = T1(s, it); if (t) readyCard(s, t); } })] };
// Fury of the Ages: Rift; eigene Allies haben Ferocity
FX[25057] = { ...rift26, aura: { kw: (s, src, sp, c, k) => k === 'ferocity' && isAllyLike(c) && ctrlOf(s, c) === sp } };
// Timeless Resilience: Echo; die nächsten 2 Schaden verhindern
ECHO26[25058] = 1; FX[25058] = { slots: slotChar(tr('Ziel'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'shield', v: 2 }); } };
// Legacy of Betrayal: gegnerischen Ziel-Ally und alle gegnerischen Allies gleichen Namens entfernen; Deck, Friedhof und Hand seines Controllers nach Allies dieses Namens durchsuchen und entfernen.
// Ongoing: [Basic] Zerstören >>> du darfst einen der so entfernten Allies spielen (Kosten normal)
FX[25059] = { slots: slotAlly(tr('Gegnerischer Ziel-Ally'), true, { side: 'enemy' }),
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; const name = t.name, opid = ctrlOf(s, t), got = [];
        foePids(s, it.pl).forEach(i => alliesOf(me(s, i)).filter(c => c.name === name).forEach(c => { if (removeFromGame(s, c) !== false) got.push(c.uid); }));
        const o = me(s, opid); s._hidden = true;
        if (!deckLocked(s, opid)) for (let i = o.deck.length - 1; i >= 0; i--) if (CARDS[o.deck[i]].name === name && isAllyCard(CARDS[o.deck[i]])) { const c = makeCardInst(o.deck.splice(i, 1)[0], false, opid); (o.removed = o.removed || []).push(c); got.push(c.uid); }
        if (!gyLocked(s, opid)) for (const c of o.graveyard.filter(c => c.name === name && isAllyCard(CARDS[c.id] || c))) { o.graveyard.splice(o.graveyard.indexOf(c), 1); o.removed.push(c); got.push(c.uid); }
        for (const c of o.hand.filter(c => c.name === name && isAllyCard(CARDS[c.id] || c))) { o.hand.splice(o.hand.indexOf(c), 1); o.removed.push(c); got.push(c.uid); }
        shuffleInPlace(o); L(s, tr`Legacy of Betrayal: ${got.length}× ${name} aus dem Spiel entfernt.`, '', it.pl); it.card.lob26 = got; },
    powers: [{ key: 'lob', label: tr('Zerstören: entfernten Ally spielen'), basic: true, selfCost: (s, it, src) => { it.lob26 = [...(src.lob26 || [])]; selfDestroyCost(s, it, src); },
        canUse: (s, pid, src) => lobCands26(s, src && src.lob26).length > 0 || tr('Kein entfernter Ally'),
        resolve: (s, it) => { const l = lobCands26(s, it.lob26).filter(c => !canPlayImmediately(s, it.pl, c)); if (!l.length) return;
            mayPick(s, it.pl, tr('Legacy of Betrayal: entfernten Ally spielen?'), 'Legacy of Betrayal', l.map(c => c.uid), '25059:play', { pid: it.pl }); } }],
    k: { play: (s, a, v) => { if (!v) return; const l = locate(s, v); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); playImmediately(s, a.pid, l.c, {}); } } };
const lobCands26 = (s, uids) => (uids || []).map(u => locate(s, u)).filter(l => l && l.zone === 'removed').map(l => l.c);
// More Work?: erschöpfen; wird im nächsten Bereitmachen seines Controllers nicht spielbereit
FX[25060] = { slots: slotChar(tr('Ziel'), true), resolve: (s, it) => { const t = T1(s, it); if (t) { exhaust(s, t); addTM(t, { k: 'noReady', turn: undefined, once: true }); } } };
// Sigil of the Legion: +1/+1, +2/+2 bei einem Demon
FX[25061] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16,
    aura: { atk: (s, src, sp, c) => c.uid === src.attachedTo ? (isDemon26(c) ? 2 : 1) : 0, hp: (s, src, sp, c) => c.uid === src.attachedTo ? (isDemon26(c) ? 2 : 1) : 0 } };
for (let id = 25002; id <= 25061; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Allies Alliance (25062–25088)
// Archdruid Fandral Staghelm: [Activate] >>> Ziel-Ally hat in diesem Zug Absorb, Ferocity, Sentinel und Stealth
FX[25062] = { powers: [actPow('fandral', tr('Ziel-Ally: Absorb, Ferocity, Sentinel, Stealth'), { slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (t) for (const k of ['absorb', 'ferocity', 'sentinel', 'stealth']) addTM(t, { k, turn: s.turn }); } })] };
// Belthira the Black Thorn: Haste 3; Kampfschaden an einem Helden → oberste Karte seines Controllers entfernen, dann Deck, Friedhof und Hand nach Karten gleichen Namens durchsuchen und entfernen
FX[25063] = { ...haste25(3), on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 25063, k: 'go', a: { pid, opp: d.tpid } }); } },
    k: { go: (s, a) => { const o = me(s, a.opp); if (!o || !deckN(s, o)) return; const top = makeCardInst(o.deck.pop(), false, a.opp); (o.removed = o.removed || []).push(top); const name = top.name;
            L(s, tr`Belthira the Black Thorn: ${name} aus dem Spiel entfernt.`, '', a.pid); fxReveal(s, a.pid, top.id, 'Belthira the Black Thorn'); let n = 0; s._hidden = true;
            for (let i = o.deck.length - 1; i >= 0; i--) if (CARDS[o.deck[i]].name === name) { o.removed.push(makeCardInst(o.deck.splice(i, 1)[0], false, a.opp)); n++; }
            if (!gyLocked(s, a.opp)) for (const c of o.graveyard.filter(c => c.name === name)) { o.graveyard.splice(o.graveyard.indexOf(c), 1); o.removed.push(c); n++; }
            for (const c of o.hand.filter(c => c.name === name)) { o.hand.splice(o.hand.indexOf(c), 1); o.removed.push(c); n++; }
            shuffleInPlace(o); if (n) L(s, tr`Belthira the Black Thorn: ${n} weitere Karte(n) namens ${name} entfernt.`, '', a.pid); } } };
// Danath Trollbane: fügt er Schaden zu → 1/1-Human-Warrior mit Protector
FX[25064] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.amt > 0) trig(s, { id: 25064, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok26(s, a.pid, 'human') } };
// Darris Leafshade: Haste 2; einmal pro Zug: [Basic] (2) >>> eigene Allies +2 ATK
FX[25065] = { ...haste25(2), powers: [{ key: 'darris', label: tr('Eigene Allies +2 ATK'), cost: 2, basic: true, once: 'turn',
    resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'atk', v: 2, turn: s.turn })) }] };
// Dwarf Demolitionist / Goblin Sapper: Kampfschaden an verteidigendem Helden → darf sich zerstören; dann 7 Feuer an diesen Helden bzw. Ziel-Ressource zerstören
const selfBlow26 = (id, label) => ({ on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero' && isDefNow25(s, findCharacter(s, d.tgt))) trig(s, { id, k: 'ask', a: { pid, uid: c.uid, h: d.tgt } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, label, CARDS[id].name, id + ':do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (!c) return; destroy(s, c); if (findCharacter(s, a.uid) && (locate(s, a.uid) || {}).zone !== 'graveyard') return; q(s, { op: 'call', k: id + ':go', a }); } } });
FX[25066] = selfBlow26(25066, tr('Dwarf Demolitionist: zerstören und 7 Feuer an den Helden?'));
FX[25066].k.go = (s, a) => { if (findCharacter(s, a.h)) dealDamage(s, { src: a.uid, tgt: a.h, amt: 7, dt: 'Fire' }); };
// General Turalyon: kommt er ins Spiel, 4/4-Spirit "Lothar" mit Ferocity und Lothar (1); Invincible, solange du einen Ally namens Lothar kontrollierst
Object.assign(CARDS[25510], { ferocity: true, limitTags: { Lothar: 1 }, text: 'Ferocity, Lothar (1)' });
FX[25068] = { enter: (s, c, pid) => trig(s, { id: 25068, k: 'go', a: { pid } }), k: { go: (s, a) => tok26(s, a.pid, 'lothar') },
    aura: { kw: (s, src, sp, c, k) => k === 'invincible' && c.uid === src.uid && ownAllies20(s, sp, x => x.name === 'Lothar').length > 0 } };
// Gnomish Flying Machine: [Basic] (1), [Activate] >>> oberste Karte aufdecken; Ally → andere eigene Allies +1 ATK
FX[25069] = { powers: [actPow('gfm', tr('Oberste Karte aufdecken'), { cost: 1, basic: true,
    resolve: (s, it) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1]; L(s, tr`👁 Gnomish Flying Machine: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.pl, id, 'Gnomish Flying Machine');
        const a = { pl: it.pl, src: it.src, id }; if (deckRevealedTop(s, it.pl, 1, 'Gnomish Flying Machine', { k: '25069:chk', a })) return; FX[25069].k.chk(s, a); } })],
    k: { chk: (s, it) => { if (isAllyCard(CARDS[it.id])) ownAllies20(s, it.pl, c => c.uid !== it.src).forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })); } } };   // aufgedeckte Karte (auch nach Warp)
// Unity-Auslöser beim Eintreten (Bedingung beim Auslösen und Auflösen, CR 703.2)
const unityEnter26 = (id, go) => ({ enter: (s, c, pid) => { if (unity26(s, pid)) trig(s, { id, k: 'u', a: { pid, uid: c.uid } }); }, k: { u: (s, a) => { if (unity26(s, a.pid)) go(s, a); } } });
// Human Darkweaver: Unity: Ziel-Gegner entfernt die obersten drei Karten seines Decks
FX[25070] = unityEnter26(25070, (s, a) => pickOpp22(s, a.pid, 'Human Darkweaver', '25070:go', a)); FX[25070].k.go = (s, a, v) => { if (v) rfgTop24(s, v, 3, 'Human Darkweaver'); };
// Human Knight: zu deinem Zugbeginn heilt er 2 an deinem Helden
FX[25072] = { on: onStart26(25072), k: { sot: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, 2); } } };
// Human Operative: Unity: Assault 2 und Stealth
FX[25073] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && unity26(s, sp) ? 2 : 0, kw: (s, src, sp, c, k) => k === 'stealth' && c.uid === src.uid && unity26(s, sp) } };
// Human Peasant / Orc Peon: darf eine eigene offene Ressource verdeckt umdrehen; dann 1 Nahkampf an Ziel bzw. Ziel-Ally +2 ATK
const turnDownEnter26 = (id, prompt) => ({ enter: (s, c, pid) => trig(s, { id, k: 'ask', a: { pid, uid: c.uid } }),
    k: { ask: (s, a) => { const l = me(s, a.pid).resources.filter(r => r.faceUp).map(r => r.card.uid); if (l.length) mayPick(s, a.pid, prompt, CARDS[id].name, l, id + ':down', a); },
        down: (s, a, v) => { if (!v) return; const l = locate(s, v); if (!l || !l.res || !l.res.faceUp) return; turnResDown(s, v); q(s, { op: 'call', k: id + ':go', a }); } } });
FX[25074] = turnDownEnter26(25074, tr('Human Peasant: eigene offene Ressource verdeckt umdrehen?'));
FX[25074].k.go = (s, a) => mustPick(s, a.pid, tr('Human Peasant: 1 Nahkampfschaden an Ziel'), 'Human Peasant', targetCands(s, a.pid, { char: true }), '25074:hit', a);
FX[25074].k.hit = (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Melee' }); };
// Human Sniper: Unity: eigener Ziel-Ally hat Long-Range
FX[25075] = unityEnter26(25075, (s, a) => mustPick(s, a.pid, tr('Human Sniper: eigener Ally erhält Long-Range'), 'Human Sniper', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '25075:go', a));
FX[25075].k.go = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'longRange', turn: s.turn }); };
// Khadgar: Fähigkeiten kosten (2) weniger, mindestens (1); spielst du eine Fähigkeit, darfst du Khadgar spielbereit machen
FX[25076] = { aura: { cost: (s, src, sp, pid, card) => pid === sp && card.type === 'Ability' ? { min1: 2 } : 0 },
    on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && (CARDS[d.card.id] || d.card).type === 'Ability') trig(s, { id: 25076, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => { const c = findCharacter(s, a.uid); if (c && c.exhausted) yesNo(s, a.pid, tr('Khadgar spielbereit machen?'), 'Khadgar', '25076:do', a, true); }, do: (s, a, v) => { const c = findCharacter(s, a.uid); if (v && c) readyCard(s, c); } } };
// Lady Voltaire: Unity: würde ein anderer eigener Human-Ally Schaden erleiden, darf er stattdessen ihr zugefügt werden (Ersatzeffekt mit Wahl)
DMG_ASK.push((s, o, tl) => { const t = tl.c; if (o.redirected || o.volt26 || !((o.amt || 0) > 0) || !isAllyLike(t) || !hasType(t, 'Human')) return null;
    const v = ownAllies20(s, tl.pid, c => c.id === 25077 && c.uid !== t.uid && active(s, c))[0]; if (!v || !unity26(s, tl.pid)) return null;
    ask(s, { pid: tl.pid, prompt: tr`Lady Voltaire: ${o.amt} Schaden an ${t.name} stattdessen ihr zufügen?`, src: 'Lady Voltaire', opts: [{ label: tr('Ja'), v: v.uid, ai: hpOf(s, v) - (v.damage || 0) > o.amt ? 1 : 0 }, { label: tr('Nein'), v: 0, ai: 0.5 }], k: '25077:do', a: { o }, auto: false });
    return 'ask'; });
FX[25077] = { k: { do: (s, a, v) => dmgStep(s, v && findCharacter(s, v) ? { ...a.o, tgt: v, redirected: true, volt26: true } : { ...a.o, volt26: true }) } };
// Loremaster Pooth: schließt du eine Quest ab, darfst du einen 2/2-Worgen ins Spiel bringen
FX[25078] = { on: { questDone: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 25078, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Loremaster Pooth: 2/2-Worgen ins Spiel bringen?'), 'Loremaster Pooth', '25078:do', a, true), do: (s, a, v) => { if (v) tok26(s, a.pid, 'worgen'); } } };
// Myro Lumastis: Unity: gegnerischen Ziel-Ally entfernen; verlässt Myro das Spiel, bringt dessen Besitzer ihn ins Spiel
FX[25079] = unityEnter26(25079, (s, a) => mustPick(s, a.pid, tr('Myro Lumastis: gegnerischen Ally entfernen'), 'Myro Lumastis', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '25079:go', a));
FX[25079].k.go = (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; if (removeFromGame(s, t) !== false && (locate(s, v) || {}).zone === 'removed') (s.myro26 = s.myro26 || {})[a.uid] = v; };
FX[25079].leave = (s, snap) => { const u = s.myro26 && s.myro26[snap.uid]; if (!u) return; delete s.myro26[snap.uid]; const l = locate(s, u); if (l && l.zone === 'removed') pushTrig(s, l.pid, 25079, [{ op: 'call', k: '25079:back', a: { u } }]); };
FX[25079].k.back = (s, a) => { const l = locate(s, a.u); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); putIntoPlay(s, l.c, l.pid); };
// Night Elf Arcanist / Bladedancer / Swiftblade: Haste
FX[25080] = haste25(3); FX[25081] = haste25(2); FX[25085] = haste25(2); FX[25082] = {};
// Thane Kurdran Wildhammer: kommt er ins Spiel, 0/1-Egg; zu deinem Zugbeginn wird ein eigener Ziel-Egg-Ally zum 6/6-Gryphon Beast Monster "Sky'ree" mit Sky'ree (1)
FX[25086] = { enter: (s, c, pid) => trig(s, { id: 25086, k: 'egg', a: { pid } }), on: onStart26(25086),
    k: { egg: (s, a) => tok26(s, a.pid, 'egg'),
        sot: (s, a) => { const l = targetCands(s, a.pid, { ally: true, side: 'friendly', filter: c => hasType(c, 'Egg') }); if (l.length) mustPick(s, a.pid, tr('Thane Kurdran Wildhammer: Egg wird zu Sky\'ree'), 'Thane Kurdran Wildhammer', l, '25086:go', a); },
        go: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; Object.assign(t, { name: "Sky'ree", atk: 6, hp: 6, atkType: 'Melee', race: 'Gryphon Beast', allyTypes: ['Gryphon', 'Beast'], monster: true, limitTags: { "Sky'ree": 1 }, b: { ...(t.b || {}), atk: 6, hp: 6 } });
            L(s, tr`Ein Egg wird zu Sky'ree.`, '', a.pid); } } };
// Virendra Moonglow: Haste 2; kommt sie ins Spiel und du kontrollierst einen anderen Night-Elf-Ally, darfst du eine Ziel-Fähigkeit zerstören
FX[25087] = { ...haste25(2), enter: (s, c, pid) => { if (nightElves25(s, pid, c.uid).length) trig(s, { id: 25087, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { if (!nightElves25(s, a.pid, a.uid).length) return; mayPick(s, a.pid, tr('Virendra Moonglow: Ziel-Fähigkeit zerstören?'), 'Virendra Moonglow', targetCands(s, a.pid, { ability: true }), '25087:do', a); },
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c); } } };
// Xander Blackcrow: zwei 1/1-Human-Warrior mit Protector; +1/+1 je anderem eigenen Human-Ally
const xander26 = (s, src, sp, c) => c.uid === src.uid ? ownAllies20(s, sp, x => x.uid !== src.uid && hasType(x, 'Human')).length : 0;
FX[25088] = { enter: (s, c, pid) => trig(s, { id: 25088, k: 'go', a: { pid } }), k: { go: (s, a) => tok26(s, a.pid, 'human', 2) }, aura: { atk: xander26, hp: xander26 } };

// ---------------------------------------------------------------- Allies Horde (25089–25115)
// Blood Knight Lynesta: Absorb; +3/+4, solange ein Gegner einen [Alliance]- oder Monster-Helden kontrolliert
const lyn26 = (s, sp) => foePids(s, sp).some(i => { const h = heroOf(s, i); return h.faction === 'Alliance' || isMonster22(h); });
FX[25089] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && lyn26(s, sp) ? 3 : 0, hp: (s, src, sp, c) => c.uid === src.uid && lyn26(s, sp) ? 4 : 0 } };
// Chora Cloudspeaker: Tribe: eigene Allies +1 ATK
FX[25090] = tribe25(25090, (s, a) => ownAllies20(s, a.pid).forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })));
// Dohna Darksky: andere eigene Tauren-Allies +2 [Health]
FX[25091] = { aura: { hp: (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && hasType(c, 'Tauren') ? 2 : 0 } };
// Draka: ohne Handkarten: Kampfschaden an einem Helden → 2/2-Orc-Warrior mit Ferocity, der nur Helden angreifen kann
Object.assign(CARDS[25513], { ferocity: true, text: 'Ferocity. This ally can attack only heroes.' });
ATTACK_FILTER.push((s, att, list) => att.id === 25513 ? list.filter(d => d.type === 'Hero') : list);
FX[25092] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && !me(s, pid).hand.length && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 25092, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => tok26(s, a.pid, 'orc') } };
// Durotan: kommt er ins Spiel, Hand abwerfen; kann eigene Draka- und Thrall-Allies schützen
FX[25093] = { enter: (s, c, pid) => trig(s, { id: 25093, k: 'go', a: { pid } }), k: { go: (s, a) => { const p = me(s, a.pid); for (const c of [...p.hand]) EK.discardDo(s, {}, c.uid); } },
    canProtect: (s, c, def) => isAllyLike(def) && ctrlOf(s, def) === ctrlOf(s, c) && /^(Draka|Thrall)\b/.test(def.name) };
// Farseer Horgath: Bloodrush: zu deinem Zugbeginn darfst du ihn aus deinem Friedhof auf die Hand nehmen
onEvt('startOfTurn', (s, d) => { const p = me(s, d.pid); if (!p || gyLocked(s, d.pid) || !bloodrush25(s, d.pid)) return;
    for (const c of p.graveyard.filter(c => c.id === 25094)) pushTrig(s, d.pid, 25094, [{ op: 'call', k: '25094:ask', a: { pid: d.pid, u: c.uid } }]); });
FX[25094] = { k: { ask: (s, a) => { if (gyCard(s, a.u) && bloodrush25(s, a.pid)) yesNo(s, a.pid, tr('Farseer Horgath aus dem Friedhof auf die Hand nehmen?'), 'Farseer Horgath', '25094:do', a, true); },
    do: (s, a, v) => { if (v && gyCard(s, a.u)) fromGyToHand(s, a.u); } } };
FX[25095] = selfBlow26(25095, tr('Goblin Sapper: zerstören und eine Ziel-Ressource zerstören?'));
FX[25095].k.go = (s, a) => { const l = allResCands(s); if (l.length) mustPick(s, a.pid, tr('Goblin Sapper: Ziel-Ressource zerstören'), 'Goblin Sapper', l, '25095:res', a); };
FX[25095].k.res = (s, a, v) => { const l = v && locate(s, v); if (l && l.zone === 'resource') destroyResource(s, v); };
// Korah Icefang: ATK eines Ziel-Allys verdoppeln
FX[25096] = { enter: (s, c, pid) => trig(s, { id: 25096, k: 'ask', a: { pid } }), k: { ask: (s, a) => mustPick(s, a.pid, tr('Korah Icefang: ATK eines Ziel-Allys verdoppeln'), 'Korah Icefang', targetCands(s, a.pid, { ally: true }), '25096:go', a),
    go: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atkX2', turn: s.turn }); } } };
// Korgen Skullcleaver: einen anderen eigenen Ally zerstören >>> Ziel-Orc-Ally hat Ferocity
FX[25097] = { powers: [{ key: 'korgen', label: tr('Ziel-Orc: Ferocity'), canUse: (s, pid, src) => ownAllies20(s, pid, c => c.uid !== src.uid).length > 0 || tr('Kein anderer eigener Ally'),
    slots: slotAlly(tr('Ziel-Orc-Ally'), false, { filter: c => hasType(c, 'Orc') }),
    payExtra: (s, it, src) => mustPick(s, it.pl, tr('Korgen Skullcleaver: anderen eigenen Ally zerstören'), 'Korgen Skullcleaver', ownAllies20(s, it.pl, c => c.uid !== src.uid).map(c => c.uid), '25097:pay', {}, u => -cardValue(s, findCharacter(s, u))),
    resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'ferocity', turn: s.turn }); } }],
    k: { pay: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return abortPrep(s, tr('Keine Karte')); destroy(s, c, { cause: 'cost' }); finishPrep(s); } } };
// Magatha Grimtotem: Tribe: heilt 5 an deinem Helden; dein Held hat Assault 5, solange er unverletzt ist
FX[25098] = tribe25(25098, (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, 5); });
FX[25098].aura = { assault: (s, src, sp, c) => c.type === 'Hero' && c.uid === heroOf(s, sp).uid && !(c.damage > 0) ? 5 : 0 };
// Makuna Hatada: [Basic] (5) >>> diese und andere eigene Allies +5 ATK, Absorb und Smash
FX[25099] = { powers: [{ key: 'makuna', label: tr('Eigene Allies +5 ATK, Absorb, Smash'), cost: 5, basic: true,
    resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => { addTM(c, { k: 'atk', v: 5, turn: s.turn }); addTM(c, { k: 'absorb', turn: s.turn }); addTM(c, { k: 'smash', turn: s.turn }); }) }] };
// Orc Blackblade: Bloodrush: Ziel-Gegner wählt und wirft eine Karte ab
FX[25100] = { enter: (s, c, pid) => { if (bloodrush25(s, pid)) trig(s, { id: 25100, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { if (bloodrush25(s, a.pid)) pickOpp22(s, a.pid, 'Orc Blackblade', '25100:opp', a); }, opp: (s, a, v) => { if (v) q(s, { op: 'call', k: 'E:discard', a: { pid: v, n: 1, src: 'Orc Blackblade', by: a.pid } }); } } };
for (let id = 25062; id <= 25100; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
delete CARD_ISSUES[25082];
// Orc Grunt: Bloodrush: Ferocity
FX[25102] = { aura: { kw: (s, src, sp, c, k) => k === 'ferocity' && c.uid === src.uid && bloodrush25(s, sp) } };
// Orc Necrolyte: 2 Schatten an gegnerischen Ziel-Helden, heilt 2 an deinem Helden
FX[25103] = { enter: (s, c, pid) => trig(s, { id: 25103, k: 'ask', a: { pid, uid: c.uid } }),
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Orc Necrolyte: 2 Schatten an gegnerischen Ziel-Helden'), 'Orc Necrolyte', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '25103:go', a),
        go: (s, a, v) => { if (!findCharacter(s, a.uid)) return; if (v) dealDamage(s, { src: a.uid, tgt: v, amt: 2, dt: 'Shadow' }); heal(s, a.uid, heroOf(s, a.pid).uid, 2); } } };
FX[25104] = turnDownEnter26(25104, tr('Orc Peon: eigene offene Ressource verdeckt umdrehen?'));
FX[25104].k.go = (s, a) => mustPick(s, a.pid, tr('Orc Peon: Ziel-Ally +2 ATK'), 'Orc Peon', targetCands(s, a.pid, { ally: true }), '25104:hit', a);
FX[25104].k.hit = (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); };
// Orgrim Doomhammer: Kampfschaden an einem Helden → dessen Controller wählt und zerstört je Schaden eine Karte
const ownCards26 = (s, pid) => { const p = me(s, pid); return [...alliesOf(p), ...p.hero.weapons, ...p.hero.armors, ...(p.ongoing || [])].filter(c => ctrlOf(s, c) === pid).map(c => c.uid).concat(p.resources.map(r => r.card.uid)); };
FX[25105] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.amt > 0 && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 25105, k: 'go', a: { opp: d.tpid, n: d.amt } }); } },
    k: { go: (s, a) => { if (a.n <= 0) return; const l = ownCards26(s, a.opp); if (!l.length) return;
            mustPick(s, a.opp, tr`Orgrim Doomhammer: eigene Karte zerstören (noch ${a.n})`, 'Orgrim Doomhammer', l, '25105:do', a, u => { const x = locate(s, u); return x && x.zone === 'resource' ? -3 : -cardValue(s, x ? x.c : null); }); },
        do: (s, a, v) => { const l = v && locate(s, v); if (l) { if (l.zone === 'resource') destroyResource(s, v); else destroy(s, l.c); } q(s, { op: 'call', k: '25105:go', a: { ...a, n: a.n - 1 } }); } } };
// Tauren Mystic: Tribe: 1 Natur an Ziel-Held, heilt 1 an deinem Helden
FX[25108] = tribe25(25108, (s, a) => mustPick(s, a.pid, tr('Tauren Mystic: 1 Natur an Ziel-Held'), 'Tauren Mystic', targetCands(s, a.pid, { hero: true }), '25108:go', a));
FX[25108].k.go = (s, a, v) => { if (!findCharacter(s, a.uid)) return; if (v) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Nature' }); heal(s, a.uid, heroOf(s, a.pid).uid, 1); };
// Tauren Tracker: greift er an, 1 Fernkampf an Ziel-Held
FX[25111] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 25111, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Tauren Tracker: 1 Fernkampf an Ziel-Held'), 'Tauren Tracker', targetCands(s, a.pid, { hero: true }), '25111:go', a), go: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Ranged' }); } } };
// Tauren Wildmender: heilt 3 an deinem Helden
FX[25112] = { enter: (s, c, pid) => trig(s, { id: 25112, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, 3); } } };
// Troll Axethrower / Zul'jin: +1 ATK je Schaden auf ihm
const dmgAtk26 = { atk: (s, src, sp, c) => c.uid === src.uid ? (c.damage || 0) : 0 };
FX[25113] = { aura: dmgAtk26 };
// Zafira Ragebolt: für sie und jeden anderen eigenen Orc-Ally darfst du eine eigene Ressource spielbereit machen
FX[25114] = { enter: (s, c, pid) => trig(s, { id: 25114, k: 'go', a: { pid, n: 1 + ownAllies20(s, pid, x => x.uid !== c.uid && hasType(x, 'Orc')).length } }),
    k: { go: (s, a) => { if (a.n <= 0) return; const l = me(s, a.pid).resources.filter(r => r.exhausted).map(r => r.card.uid); if (!l.length) return;
            mayPick(s, a.pid, tr`Zafira Ragebolt: Ressource spielbereit machen (noch ${a.n})`, 'Zafira Ragebolt', l, '25114:do', a); },
        do: (s, a, v) => { if (!v) return; const l = locate(s, v); if (l && l.res) l.res.exhausted = false; q(s, { op: 'call', k: '25114:go', a: { ...a, n: a.n - 1 } }); } } };
// Zul'jin: einmal pro Zug: [Basic] 1 Schaden auf Zul'jin legen >>> Zul'jin spielbereit machen
FX[25115] = { aura: dmgAtk26, powers: [{ key: 'zuljin', label: tr("1 Schaden auf Zul'jin: spielbereit machen"), basic: true, once: 'turn', selfCost: (s, it, src) => putDamage(s, src, 1),
    resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) readyCard(s, c); } }] };

// ---------------------------------------------------------------- Timewalker (25116–25127): "While you control two or more allies that share a [Horde] or [Alliance] race"
const twinUse26 = (s, pid) => twin26(s, pid) || tr('Keine zwei eigenen Allies gleicher [Horde]/[Alliance]-Rasse');
FX[25116] = { powers: [actPow('bianca', tr('Ziel-Ally kann nicht angreifen oder erschöpfen'), { canUse: twinUse26, slots: slotAlly(tr('Ziel-Ally'), true),
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'cantAttack', turn: s.turn }); addTM(t, { k: 'cantExhaust', turn: s.turn }); } } })] };
FX[25117] = { powers: [actPow('enabrin', tr('Karte ziehen'), { canUse: twinUse26, resolve: (s, it) => drawCards(s, me(s, it.pl), 1) })] };
FX[25118] = { powers: [actPow('lyra', tr('5 Feuer an Ziel-Held'), { canUse: twinUse26, slots: tgtHero16(tr('Ziel-Held'), true),
    resolve: (s, it, src) => { const t = T(it)[0], c = src || findCharacter(s, it.src); if (t && c) dealDamage(s, { src: c.uid, tgt: t, amt: 5, dt: 'Fire' }); } })] };
FX[25119] = { aura: { kw: (s, src, sp, c, k) => k === 'sentinel' && c.uid === src.uid && twin26(s, sp) } };
// Nazzik: Kampfschaden an verteidigendem Helden → eines wählen (Controller wirft ab / du ziehst); mit zwei Allies gleicher Rasse darfst du beides
FX[25120] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero' && isDefNow25(s, t)) trig(s, { id: 25120, k: 'ask', a: { pid, opp: d.tpid } }); } },
    k: { ask: (s, a) => { const opts = [{ label: tr('Gegner wirft eine Karte ab'), v: 'a', ai: 1 }, { label: tr('Du ziehst eine Karte'), v: 'b', ai: 1.5 }]; if (twin26(s, a.pid)) opts.push({ label: tr('Beides'), v: 'ab', ai: 3 });
            ask(s, { pid: a.pid, prompt: tr('Nazzik: Wähle'), src: 'Nazzik, Timewalker Trickster', opts, k: '25120:do', a }); },
        do: (s, a, v) => { if (String(v).includes('a')) q(s, { op: 'call', k: 'E:discard', a: { pid: a.opp, n: 1, src: 'Nazzik', by: a.pid } }); if (String(v).includes('b')) drawCards(s, me(s, a.pid), 1); } } };
FX[25121] = { powers: [{ key: 'nehru', label: tr('Assault 2 in diesem Zug'), cost: 2, canUse: twinUse26, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addTM(c, { k: 'assault', v: 2, turn: s.turn }); } }] };
// Eintritts-Auslöser mit Bedingung "two or more allies that share a race" (CR 703.2: beim Auslösen und Auflösen)
const twinEnter26 = (id, go) => ({ enter: (s, c, pid) => { if (twin26(s, pid)) trig(s, { id, k: 'tw', a: { pid, uid: c.uid } }); }, k: { tw: (s, a) => { if (twin26(s, a.pid)) go(s, a); } } });
FX[25122] = twinEnter26(25122, (s, a) => mayPick(s, a.pid, tr('Timewalker Juggernaut: verletzten Ziel-Ally zerstören?'), 'Timewalker Juggernaut', targetCands(s, a.pid, { ally: true, damaged: true }), '25122:do', a));
FX[25122].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); };
FX[25123] = twinEnter26(25123, (s, a) => ownAllies20(s, a.pid).forEach(c => addTM(c, { k: 'absorb', turn: s.turn })));
FX[25124] = twinEnter26(25124, (s, a) => mustPick(s, a.pid, tr('Timewalker Smasher: eigener Ally +4 ATK und Smash'), 'Timewalker Smasher', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '25124:do', a));
FX[25124].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t) { addTM(t, { k: 'atk', v: 4, turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); } };
FX[25125] = twinEnter26(25125, (s, a) => mustPick(s, a.pid, tr('Timewalker Vanguard: 3 Nahkampf an Ziel-Held'), 'Timewalker Vanguard', targetCands(s, a.pid, { hero: true }), '25125:do', a));
FX[25125].k.do = (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 3, dt: 'Melee' }); };
// Watsun: zu deinem Zugbeginn eines wählen: Heilung = ATK an deinem Helden oder unverhinderbarer Heiligschaden = ATK an Ziel-Held; mit zwei Allies gleicher Rasse darfst du beides
FX[25126] = { on: onStart26(25126),
    k: { sot: (s, a) => { if (!findCharacter(s, a.uid)) return; const opts = [{ label: tr('Heilung an deinem Helden'), v: 'a', ai: 1 }, { label: tr('Heiligschaden an Ziel-Held'), v: 'b', ai: 1.5 }]; if (twin26(s, a.pid)) opts.push({ label: tr('Beides'), v: 'ab', ai: 3 });
            ask(s, { pid: a.pid, prompt: tr('Watsun: Wähle'), src: 'Watsun, Timewalker Lightshield', opts, k: '25126:do', a }); },
        do: (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; if (String(v).includes('a')) heal(s, c.uid, heroOf(s, a.pid).uid, atkOf(s, c));
            if (String(v).includes('b')) mustPick(s, a.pid, tr('Watsun: Heiligschaden an Ziel-Held'), 'Watsun, Timewalker Lightshield', targetCands(s, a.pid, { hero: true }), '25126:hit', a); },
        hit: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) { const n = atkOf(s, c); if (n > 0) dealDamage(s, { src: c.uid, tgt: v, amt: n, dt: 'Holy', unprev: true }); } } } };
FX[25127] = { powers: [actPow('zorka', tr('2 Natur verteilt'), { basic: true, canUse: twinUse26, slots: (s, pid) => [{ label: tr('Ziele (2 Naturschaden verteilt)'), cands: targetCands(s, pid, { char: true }), min: 1, max: 2, harm: true }],
    payExtra: (s, it) => divideAddCost(() => 2)(s, it),
    resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (!c) return; T(it).forEach(u => { const n = (it.extra.div || {})[u] || 0; if (n > 0 && findCharacter(s, u)) dealDamage(s, { src: c.uid, tgt: u, amt: n, dt: 'Nature' }); }); } })] };

// ---------------------------------------------------------------- Monster-Allies (25128–25166)
FX[25128] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? me(s, sp).hand.length : 0 } };
// The Big Bad Wolf: Ziel-Ally kann nicht angreifen oder erschöpfen, verliert seine Kräfte und ist 0/5, bis Big Bad das Spiel verlässt; Big Bad muss ihn angreifen;
// fügt Big Bad ihm tödlichen Kampfschaden zu, hat er +5/+5 und Invincible
const bbw26 = (s, c) => { const m = s.bbw26; if (!m) return null; for (const [b, t] of Object.entries(m)) if (t === c.uid) { const bb = findCharacter(s, b); if (bb && isAllyLike(bb)) return bb; } return null; };
FX[25130] = { enter: (s, c, pid) => trig(s, { id: 25130, k: 'ask', a: { pid, uid: c.uid } }),
    leave: (s, snap) => { if (s.bbw26) delete s.bbw26[snap.uid]; },
    k: { ask: (s, a) => mustPick(s, a.pid, tr('The Big Bad Wolf: gegnerischer Ziel-Ally'), 'The Big Bad Wolf', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '25130:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid) && findCharacter(s, v)) (s.bbw26 = s.bbw26 || {})[a.uid] = v; },
        win: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; addTM(c, { k: 'atk', v: 5 }); addTM(c, { k: 'hp', v: 5 }); addTM(c, { k: 'invincible' }); } },
    aura: { mustAttack: (s, src, sp, c) => c.uid === src.uid && !!(s.bbw26 && s.bbw26[src.uid] && findCharacter(s, s.bbw26[src.uid])) },
    on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && d.fatal && d.amt > 0 && s.bbw26 && s.bbw26[c.uid] === d.tgt) trig(s, { id: 25130, k: 'win', a: { uid: c.uid } }); } } };
KW_GAIN.push((s, c, k) => (k === 'cantAttack') && !!s.bbw26 && !!bbw26(s, c));
CANT_EXHAUST.push((s, c) => !!s.bbw26 && !!bbw26(s, c));
NO_POWERS.push((s, c) => !!s.bbw26 && !!bbw26(s, c));
STAT_SET.push((s, c, kind) => { if ((kind !== 'atk' && kind !== 'hp') || !s.bbw26 || !bbw26(s, c)) return null; return { v: kind === 'atk' ? 0 : 5, t: 1e9 }; });
ATTACK_FILTER.push((s, att, list) => { const t = s.bbw26 && s.bbw26[att.uid]; if (!t || !list.some(d => d.uid === t)) return list; return list.filter(d => d.uid === t); });
// Bigbelly: +1/+1 je Karte in allen Friedhöfen
const gyAll26 = s => allPl(s).reduce((n, p) => n + p.graveyard.length, 0);
FX[25131] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? gyAll26(s) : 0, hp: (s, src, sp, c) => c.uid === src.uid ? gyAll26(s) : 0 } };
// Doom Commander Zaakuul: wird ein anderer eigener Nicht-Token-Ally zerstört, Token-Kopie, die zusätzlich Demon und Monster ist
FX[25134] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.uid !== c.uid && sn.wasCtrl === pid && !sn.isToken && isAllyCard(CARDS[sn.id] || {})) trig(s, { id: 25134, k: 'go', a: { pid, id: sn.id, name: sn.name } }); } },
    k: { go: (s, a) => { const cd = CARDS[a.id]; makeToken(s, a.id, a.pid, { isToken: true, monster: true, allyTypes: [...new Set([...(cd.allyTypes || []), 'Demon'])] }); } } };
// Doomguard Soldier: Assault 3, solange du einen anderen Demon kontrollierst
FX[25135] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && ownAllies20(s, sp, x => x.uid !== src.uid && isDemon26(x)).length ? 3 : 0 } };
// Durnholde Tracking Hound: zu deinem Zugbeginn verliert ein Ziel-Ally in diesem Zug Elusive
KW_LOSE.push((s, c, k) => !!c.tm && tms(s, c, 'lose26').some(m => m.kw === k));
FX[25136] = { on: onStart26(25136), k: { sot: (s, a) => mustPick(s, a.pid, tr('Durnholde Tracking Hound: Ziel-Ally verliert Elusive'), 'Durnholde Tracking Hound', targetCands(s, a.pid, { ally: true }), '25136:do', a),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'lose26', kw: 'elusive', turn: s.turn }); } } };
// Enslaved Red Dragon / Wildhammer Gryphon: +2 ATK und Spellshield bzw. Elusive, solange ein Gegner einen [Alliance]- bzw. [Horde]-Helden kontrolliert
// Roguelike: ohne Fraktionsbedingung, Bonus immer (rlNoFac, engine.js – Nutzer 27.12.2026)
const foeHero26 = (s, sp, fac, id) => rlNoFac(s, id) || foePids(s, sp).some(i => heroOf(s, i).faction === fac);
FX[25137] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && foeHero26(s, sp, 'Alliance', 25137) ? 2 : 0, kw: (s, src, sp, c, k) => k === 'spellshield' && c.uid === src.uid && foeHero26(s, sp, 'Alliance', 25137) } };
FX[25164] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid && foeHero26(s, sp, 'Horde', 25164) ? 2 : 0, kw: (s, src, sp, c, k) => k === 'elusive' && c.uid === src.uid && foeHero26(s, sp, 'Horde', 25164) } };
// Eredar Deathbringer: wird ein anderer eigener Ally zerstört, heilt er 4 an deinem Helden
FX[25138] = { on: { died: (s, c, d, pid) => { const sn = d.snap; if (sn && sn.uid !== c.uid && sn.wasCtrl === pid && isAllyCard(CARDS[sn.id] || {})) trig(s, { id: 25138, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const h = heroOf(s, a.pid); heal(s, findCharacter(s, a.uid) ? a.uid : h.uid, h.uid, 4); } } };
// Ethereal Spellfilcher: Kontrolle über Ziel-Fähigkeit; angehängt → darf neu angehängt werden
FX[25139] = { enter: (s, c, pid) => trig(s, { id: 25139, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Ethereal Spellfilcher: Kontrolle über Ziel-Fähigkeit'), 'Ethereal Spellfilcher', targetCands(s, a.pid, { ability: true }).filter(u => ctrlOf(s, findCharacter(s, u)) !== a.pid), '25139:do', a),
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (!c) return; takeAbility(s, c, a.pid); if (c.attachedTo) { const f = FX[c.id] || {}; const sl = f.slots ? targetSlots(s, a.pid, f, c, {}) : []; const l = sl.length ? sl[0].cands.filter(u => u !== c.attachedTo) : [];
            if (l.length) mayPick(s, a.pid, tr('Ethereal Spellfilcher: neu anhängen?'), 'Ethereal Spellfilcher', l, '25139:re', { uid: c.uid }); } },
        re: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v && findCharacter(s, v)) c.attachedTo = v; } } };
// Ethereal Thief: Kontrolle über Ziel-Rüstung oder -Item
FX[25140] = { enter: (s, c, pid) => trig(s, { id: 25140, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Ethereal Thief: Kontrolle über Ziel-Rüstung oder -Item'), 'Ethereal Thief', targetCands(s, a.pid, { equipment: true, filter: c => c.type !== 'Weapon' && ctrlOf(s, c) !== a.pid }), '25140:do', a),
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) moveEquip(s, c, a.pid); } } };
// Felguard Annihilator: wird er zerstört, 1 Nahkampf an gegnerischen Ziel-Helden oder -Ally
FX[25141] = { leave: onDestroyed(25141), k: { died: (s, a) => mustPick(s, a.pid, tr('Felguard Annihilator: 1 Nahkampf an gegnerisches Ziel'), 'Felguard Annihilator', targetCands(s, a.pid, { char: true, side: 'enemy' }), '25141:do', a),
    do: (s, a, v) => { if (v) dealDamage(s, { src: a.uid, tgt: v, amt: 1, dt: 'Melee' }); } } };
// Frostwolf / Highland Lion: diese und andere eigene Allies +1 ATK beim Angriff auf [Alliance]- bzw. [Horde]-Helden und -Allies
// Roguelike: ohne Fraktionsbedingung, gilt gegen jedes Angriffsziel (rlNoFac, engine.js – Nutzer 27.12.2026)
const vsFac26 = (fac, id) => ({ atk: (s, src, sp, c, ctx) => isAllyLike(c) && ctrlOf(s, c) === sp && ctx && ctx.attacking && ctx.target && (rlNoFac(s, id) || ctx.target.faction === fac) ? 1 : 0 });
FX[25142] = { aura: vsFac26('Alliance', 25142) }; FX[25146] = { aura: vsFac26('Horde', 25146) };
// Furbolg Shaman: mit fünf oder mehr Karten im Friedhof darf er 5 Natur an Ziel-Held verursachen
FX[25143] = { enter: (s, c, pid) => { if (me(s, pid).graveyard.length >= 5) trig(s, { id: 25143, k: 'ask', a: { pid, uid: c.uid } }); },
    k: { ask: (s, a) => { if (me(s, a.pid).graveyard.length >= 5) mayPick(s, a.pid, tr('Furbolg Shaman: 5 Natur an Ziel-Held?'), 'Furbolg Shaman', targetCands(s, a.pid, { hero: true }), '25143:do', a); },
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 5, dt: 'Nature' }); } } };
// Ghostly Charger: hast du in diesem Zug eine Ressource offen gelegt: [Basic] [Activate] >>> Ziel-Ally Ferocity und Stealth
onEvt('resEnters', (s, d) => { if (d.placed && d.faceUp) { const m = s.resUp26 = s.resUp26 && s.resUp26.turn === s.turn ? s.resUp26 : { turn: s.turn, pids: [] }; if (!m.pids.includes(d.pid)) m.pids.push(d.pid); } });
const resUp26 = (s, pid) => !!s.resUp26 && s.resUp26.turn === s.turn && s.resUp26.pids.includes(pid);
FX[25144] = { powers: [actPow('charger', tr('Ziel-Ally: Ferocity und Stealth'), { basic: true, canUse: (s, pid) => resUp26(s, pid) || tr('Keine Ressource offen gelegt'), slots: slotAlly(tr('Ziel-Ally'), false),
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'ferocity', turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } } })] };
// Karazhan Concubine: darf einen Ziel-Ally erschöpfen; er wird im nächsten Bereitmachen nicht spielbereit
FX[25147] = { enter: (s, c, pid) => trig(s, { id: 25147, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Karazhan Concubine: Ziel-Ally erschöpfen?'), 'Karazhan Concubine', targetCands(s, a.pid, { ally: true }), '25147:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) { exhaust(s, t); addTM(t, { k: 'noReady', turn: undefined, once: true }); } } } };
// Kil'rek: [Activate] >>> 1 Feuer je eigenem Demon-Ally an gegnerischen Ziel-Helden
FX[25148] = { powers: [actPow('kilrek', tr('Feuer an gegnerischen Ziel-Helden'), { slots: tgtHero16(tr('Gegnerischer Ziel-Held'), true, { side: 'enemy' }),
    resolve: (s, it, src) => { const t = T(it)[0], c = src || findCharacter(s, it.src); const n = ownAllies20(s, it.pl, isDemon26).length; if (t && c && n > 0) dealDamage(s, { src: c.uid, tgt: t, amt: n, dt: 'Fire' }); } })] };
// Moroes: Kampfschaden an verteidigendem Helden → zufällig eines von drei 2/2-Spirit-Monster-Tokens
Object.assign(CARDS, {
    25517: { id: 25517, name: 'Spirit', type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Shadow', faction: 'Neutral', race: 'Spirit', allyClass: 'Priest', allyTypes: ['Priest', 'Spirit'], text: 'Absorb', absorb: true, monster: true, isToken: true },
    25518: { id: 25518, name: 'Spirit', type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Holy', faction: 'Neutral', race: 'Spirit', allyClass: 'Paladin', allyTypes: ['Paladin', 'Spirit'], text: 'Protector', protector: true, monster: true, isToken: true },
    25519: { id: 25519, name: 'Spirit', type: 'Ally', cost: 0, atk: 2, hp: 2, atkType: 'Melee', faction: 'Neutral', race: 'Spirit', allyClass: 'Warrior', allyTypes: ['Warrior', 'Spirit'], text: 'Ferocity', ferocity: true, monster: true, isToken: true } });
FX[25149] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero' && isDefNow25(s, t)) trig(s, { id: 25149, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => makeToken(s, [25517, 25518, 25519][Math.floor(Math.random() * 3)], a.pid) } };
// Nightbane: 10 Feuer beliebig auf gegnerische Ziel-Helden und -Allies verteilt
FX[25150] = { enter: (s, c, pid) => trig(s, { id: 25150, k: 'go', a: { pid, uid: c.uid } }), k: { go: (s, a) => divideDamage(s, a.pid, null, a.uid, 10, 'Fire', { char: true, side: 'enemy' }, 'Nightbane') } };
for (let id = 25101; id <= 25150; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
FX[25129] = {}; FX[25132] = {};
// Prince Malchezaar: zu deinem Zugbeginn oberste Karte aufdecken; ungerade Kosten → darfst sie ohne Kosten spielen; sonst 6/6-Infernal Demon Monster
Object.assign(CARDS, { 25520: { id: 25520, name: 'Infernal', type: 'Ally', cost: 0, atk: 6, hp: 6, atkType: 'Fire', faction: 'Neutral', race: 'Infernal Demon', allyTypes: ['Infernal', 'Demon'], text: '', monster: true, isToken: true } });
FX[25151] = { on: onStart26(25151),
    k: { sot: (s, a) => { const p = me(s, a.pid); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1], c = CARDS[id]; L(s, tr`👁 Prince Malchezaar: ${c.name}`, '', a.pid); fxReveal(s, a.pid, id, 'Prince Malchezaar');
            if (deckRevealedTop(s, a.pid, 1, 'Prince Malchezaar', { k: '25151:chk', a: { ...a, id } })) return; FX[25151].k.chk(s, { ...a, id, ids: [id] }); },
        chk: (s, b) => { const { ids, warpOut, ...a } = b, id = a.id, c = CARDS[id];   // Kosten der aufgedeckten Karte (auch nach Warp); spielen nur, wenn noch oben
            if ((c.cost || 0) % 2 === 1) { if (!ids.length) return; const inst = makeCardInst(id, false, a.pid); if (canPlayImmediately(s, a.pid, inst, { free: true, fromDeck: true })) return;
                yesNo(s, a.pid, tr`Prince Malchezaar: ${c.name} ohne Kosten spielen?`, 'Prince Malchezaar', '25151:play', { ...a, id }, true); }
            else makeToken(s, 25520, a.pid); },
        play: (s, a, v) => { if (!v) return; const p = me(s, a.pid); if (!p.deck.length || p.deck[p.deck.length - 1] !== a.id) return; const c = makeCardInst(p.deck.pop(), false, a.pid); playImmediately(s, a.pid, c, { free: true, fromDeck: true }); } } };
// Ravenous Furbolg: greift er an, legt ein Ziel-Spieler die oberste Karte seines Decks in den Friedhof
FX[25152] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid) trig(s, { id: 25152, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => ask(s, { pid: a.pid, prompt: tr('Ravenous Furbolg: Welcher Spieler?'), src: 'Ravenous Furbolg', opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: isFoePid(s, a.pid, i) ? 2 : 0, plFoe: isFoePid(s, a.pid, i), plSelf: i === a.pid })), k: '25152:do', a }),
        do: (s, a, v) => { if (v) millN(s, v, 1); } } };
// Shade of Aran: beim Eintreten und zu Beginn deines Zuges darfst du einen anderen Ally wählen – Aran hat bis zum Beginn deines nächsten Zuges alle Kräfte dieses Allys
// (Kräfte wie bei "Captain" Cookie über c.cookie19: Schlüsselwörter, Dauereffekte, Auslöser, Kräfte)
const aranPick26 = (s, c, pid) => { const l = allPl(s).flatMap(p => alliesOf(p)).filter(x => x.uid !== c.uid && x.type === 'Ally').map(x => x.uid); if (!l.length) return;
    mayPick(s, pid, tr('Shade of Aran: Kräfte eines anderen Allys übernehmen?'), 'Shade of Aran', l, '25154:pick', { uid: c.uid }, u => cardValue(s, findCharacter(s, u))); };
FX[25154] = { entered: (s, c, pid) => aranPick26(s, c, pid), k: { pick: (s, a, v) => { const c = findCharacter(s, a.uid), t = v && findCharacter(s, v); if (c && t) { c.cookie19 = [t.id]; L(s, tr`Shade of Aran übernimmt die Kräfte von ${t.name}.`, '', ctrlOf(s, c)); } } } };
onEvt('startOfTurn', (s, d) => { for (const c of ownAllies20(s, d.pid, x => x.id === 25154)) { delete c.cookie19; aranPick26(s, c, d.pid); } });
// Shivarra Deathspeaker: darf 3 Feuer an einen Ziel-Helden mit 15 oder mehr Schaden verursachen
FX[25156] = { enter: (s, c, pid) => trig(s, { id: 25156, k: 'ask', a: { pid, uid: c.uid } }),
    k: { ask: (s, a) => mayPick(s, a.pid, tr('Shivarra Deathspeaker: 3 Feuer an Ziel-Held mit 15+ Schaden?'), 'Shivarra Deathspeaker', targetCands(s, a.pid, { hero: true, filter: h => (h.damage || 0) >= 15 }), '25156:do', a),
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: 3, dt: 'Fire' }); } } };
// Snappyfin: Murloc-Allies auf deiner Hand sind instant
FX[25157] = { aura: { allyInstant: (s, src, sp, pid, card) => pid === sp && hasType(card, 'Murloc') && me(s, pid).hand.includes(card) } };
// Spawn of Hyakiss: +1/+1 je anderem eigenen Beast-Ally
const hyakiss26 = (s, src, sp, c) => c.uid === src.uid ? ownAllies20(s, sp, x => x.uid !== src.uid && hasType(x, 'Beast')).length : 0;
FX[25158] = { aura: { atk: hyakiss26, hp: hyakiss26 } };
// Spawn of Rokad: kontrolliert ein Gegner einen Ally mit Kosten 6+, +4 ATK und Ferocity
const rokad26 = (s, pid) => foePids(s, pid).some(i => alliesOf(me(s, i)).some(c => (c.cost || 0) >= 6));
FX[25159] = { enter: (s, c, pid) => { if (rokad26(s, pid)) trig(s, { id: 25159, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && rokad26(s, a.pid)) { addTM(c, { k: 'atk', v: 4, turn: s.turn }); addTM(c, { k: 'ferocity', turn: s.turn }); } } } };
// Spawn of Shadikith: [Basic] (4) >>> alle gegnerischen Helden und Allies erschöpfen
FX[25160] = { powers: [{ key: 'shadikith', label: tr('Alle gegnerischen Helden und Allies erschöpfen'), cost: 4, basic: true, resolve: (s, it) => opposingChars(s, it.pl).forEach(c => exhaust(s, c)) }] };
// Portal (CR-Glossar): oberste drei Karten aufdecken; darf einen aufgedeckten Demon-Ally mit Kosten < Kosten dieser Karte ins Spiel bringen; Rest unter das Deck
// Reign of Fire: Varimathras ("If you would reveal three cards with a Portal power, reveal six cards instead"), Mal'Ganis (beliebig viele statt einer Karte),
// Warp / "revealed from your deck" über deckRevealed (engine.js)
const portalMod26 = (s, pid, k) => inPlay(s).some(e => e.pid === pid && FX[e.c.id] && FX[e.c.id][k] && active(s, e.c));
function portal26(s, pid, limit, src) { const p = me(s, pid); const n = Math.min(portalMod26(s, pid, 'portalSix') ? 6 : 3, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
    L(s, tr`👁 ${src}: ${ids.map(id => CARDS[id].name).join(', ')}`, '', pid); fxReveal(s, pid, ids, src);
    if (deckRevealed(s, pid, ids, src, { k: 'E:portal26b', a: { pid, limit, src } })) return;
    EK.portal26b(s, { pid, limit, src, ids }); }
EK.portal26b = (s, a) => { const { pid, limit, src } = a, ids = a.ids;
    const ok = ids.map((id, i) => ({ id, i })).filter(x => isAllyCard(CARDS[x.id]) && isDemon26(CARDS[x.id]) && (cdOf(x).cost || 0) < limit);
    if (!ok.length) { putBottom(s, pid, ids); return; }
    ask(s, { pid, prompt: tr`${src}: Demon-Ally ins Spiel bringen?`, src, opts: [...ok.map(x => ({ label: CARDS[x.id].name, v: x.i + 1, card: x.id, ai: (cdOf(x).cost || 0) + 1 })), { label: tr('Keinen'), v: 0, ai: 0 }], k: 'E:portal26', a: { pid, ids, limit, src, multi: portalMod26(s, pid, 'portalMulti'), taken: [] } }); };
EK.portal26 = (s, a, v) => {
    const taken = [...(a.taken || [])]; if (v) taken.push(v - 1);
    if (v && a.multi) {   // Mal'Ganis: "you may choose any number of cards and put them into play instead"
        const ok = a.ids.map((id, i) => ({ id, i })).filter(x => !taken.includes(x.i) && isAllyCard(CARDS[x.id]) && isDemon26(CARDS[x.id]) && (cdOf(x).cost || 0) < a.limit);
        if (ok.length) { ask(s, { pid: a.pid, prompt: tr`${a.src}: weiteren Demon-Ally ins Spiel bringen?`, src: a.src, opts: [...ok.map(x => ({ label: CARDS[x.id].name, v: x.i + 1, card: x.id, ai: (cdOf(x).cost || 0) + 1 })), { label: tr('Keinen'), v: 0, ai: 0 }], k: 'E:portal26', a: { ...a, taken } }); return; }
    }
    taken.forEach(i => putIntoPlay(s, makeCardInst(a.ids[i], false, a.pid), a.pid));
    putBottom(s, a.pid, a.ids.filter((x, i) => !taken.includes(i))); };
// Terestian Illhoof: beim Eintreten Portal; am Ende deines Zuges darfst du einen anderen eigenen Demon-Ally zerstören → Schattenschaden = dessen Kosten an gegnerischen Ziel-Helden oder -Ally
FX[25161] = { enter: (s, c, pid) => trig(s, { id: 25161, k: 'portal', a: { pid, cost: c.cost || 5 } }),
    on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 25161, k: 'ask', a: { pid, uid: c.uid } }); } },
    k: { portal: (s, a) => portal26(s, a.pid, a.cost, 'Terestian Illhoof'),
        ask: (s, a) => mayPick(s, a.pid, tr('Terestian Illhoof: anderen eigenen Demon-Ally zerstören?'), 'Terestian Illhoof', ownAllies20(s, a.pid, x => x.uid !== a.uid && isDemon26(x)).map(x => x.uid), '25161:kill', a),
        kill: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const n = t.cost || 0; destroy(s, t); if (findCharacter(s, v) && (locate(s, v) || {}).zone !== 'graveyard') return;
            mustPick(s, a.pid, tr`Terestian Illhoof: ${n} Schatten an gegnerisches Ziel`, 'Terestian Illhoof', targetCands(s, a.pid, { char: true, side: 'enemy' }), '25161:hit', { ...a, n }); },
        hit: (s, a, v) => { if (v && a.n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, tgt: v, amt: a.n, dt: 'Shadow' }); } } };
// Floating Spellbook: kein Handkartenlimit
FX[25166] = { aura: { handSize: (s, src, sp, pid) => pid === sp ? 1000 : 0 } };
for (const id of [25129, 25132, 25151, 25152, 25154, 25156, 25157, 25158, 25159, 25160, 25161, 25166]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Ausrüstung (25167–25191)
// Don Carlos' Famous Hat: kommt sie ins Spiel, 4/4-Coyote Spirit; kann Schaden an eigenen Coyote-Allies verhindern
FX[25167] = { enter: (s, c, pid) => trig(s, { id: 25167, k: 'go', a: { pid } }), k: { go: (s, a) => tok26(s, a.pid, 'coyote') } };
ALLY_ARMOR.push((s, t) => hasType(t, 'Coyote') ? (a => a.id === 25167 && active(s, a)) : null);
// Durotan's Battle Harness: zu deinem Zugbeginn +1 [DEF]-Zähler
FX[25168] = { on: onStart26(25168), k: { sot: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'def', 1); } } };
// Gauntlets of the Ancient Frostwolf: [Basic] (2), [Activate] >>> eigener Ziel-Ally +2 ATK und Smash
FX[25169] = { powers: [actPow('gauntlets', tr('Eigener Ally +2 ATK und Smash'), { cost: 2, basic: true, slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }),
    resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: 2, turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); } } })] };
// Khadgar's Kilt of Abjuration: [Basic] (2), [Activate] >>> gegnerische Allies verlieren in diesem Zug ihre Kräfte (betroffen: die beim Auflösen im Spiel sind)
FX[25170] = { powers: [actPow('kilt', tr('Gegnerische Allies verlieren ihre Kräfte'), { cost: 2, basic: true, resolve: (s, it) => opposingChars(s, it.pl, true).forEach(c => addTM(c, { k: 'noPowers', turn: s.turn })) })] };
// Mantle of Abrahmis: kommt eine andere Rüstung oder Waffe unter deiner Kontrolle ins Spiel → +1-ATK-Zähler auf eigene Ziel-Waffe oder +1-[DEF]-Zähler auf eigene Ziel-Rüstung
FX[25171] = { on: { entersPlay: (s, c, d, pid) => { const e = findCharacter(s, d.uid); if (e && e.uid !== c.uid && d.pid === pid && (e.type === 'Weapon' || e.type === 'Armor')) trig(s, { id: 25171, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => { const h = heroOf(s, a.pid), opts = []; if (targetCands(s, a.pid, { weapon: true, side: 'friendly' }).length) opts.push({ label: tr('+1-ATK-Zähler auf eigene Waffe'), v: 'w', ai: 2 });
            if (targetCands(s, a.pid, { armor: true, side: 'friendly' }).length) opts.push({ label: tr('+1-[DEF]-Zähler auf eigene Rüstung'), v: 'a', ai: 1 }); if (!opts.length) return;
            ask(s, { pid: a.pid, prompt: tr('Mantle of Abrahmis: Wähle'), src: 'Mantle of Abrahmis', opts, k: '25171:mode', a }); },
        mode: (s, a, v) => mustPick(s, a.pid, tr('Mantle of Abrahmis: Ziel'), 'Mantle of Abrahmis', targetCands(s, a.pid, v === 'w' ? { weapon: true, side: 'friendly' } : { armor: true, side: 'friendly' }), '25171:do', { ...a, m: v }),
        do: (s, a, v) => { const c = v && findCharacter(s, v); if (c) addCounter(s, c, a.m === 'w' ? 'atk1' : 'def', 1); } } };
// Royal Crest of Lordaeron: dein Held hat Protector; zu deinem Zugbeginn +1 [DEF]-Zähler je eigenem Ally; Assault 10 bei 10 oder mehr [DEF]
FX[25172] = { on: onStart26(25172), k: { sot: (s, a) => { const c = findCharacter(s, a.uid), n = ownAllies20(s, a.pid).length; if (c && n) addCounter(s, c, 'def', n); } },
    aura: { ...heroKw23('protector'), assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && defOf(s, src) >= 10 ? 10 : 0 } };
// VanCleef's Boots: kommt sie ins Spiel, "Demon" oder eine [Horde]-/[Alliance]-Rasse wählen; [Activate] >>> oberste drei aufdecken, einen Ally der Rasse auf die Hand, Rest unter das Deck
FX[25173] = { enter: (s, c, pid) => trig(s, { id: 25173, k: 'ask', a: { pid, uid: c.uid } }),
    k: { ask: (s, a) => ask(s, { pid: a.pid, prompt: tr("VanCleef's Boots: Rasse wählen"), src: "VanCleef's Boots", opts: ['Demon', ...RACES25].map(r => ({ label: r, v: r, ai: (me(s, a.pid).deckCards || []).length })), k: '25173:set', a, auto: false }),
        set: (s, a, v) => { const c = findCharacter(s, a.uid); if (c && v) { c.race26 = v; L(s, tr`VanCleef's Boots: ${v} gewählt.`, '', a.pid); } } },
    powers: [actPow('boots', tr('Oberste drei aufdecken'), { canUse: (s, pid, src) => !!(src && src.race26) || tr('Keine Rasse gewählt'),
        resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); const r = c && c.race26; if (!r) return; revealPick26(s, it.pl, 3, id => isAllyCard(CARDS[id]) && hasType(CARDS[id], r), "VanCleef's Boots"); } })] };
// "Reveal the top N cards. Put a revealed [Karte] into your hand and the rest on the bottom of your deck."
function revealPick26(s, pid, n, pred, src) { const p = me(s, pid); n = Math.min(n, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
    L(s, tr`👁 ${src}: ${ids.map(id => CARDS[id].name).join(', ')}`, '', pid); fxReveal(s, pid, ids, src);
    const okPos = ids.map((id, i) => i).filter(i => pred(ids[i]));   // passende Karten jetzt bestimmen (Prädikat ist keine JSON-Fortsetzung)
    if (deckRevealed(s, pid, ids, src, { k: 'E:revealPick26b', a: { pid, src, all: ids, okPos } })) return;   // Warp (Reign of Fire)
    EK.revealPick26b(s, { pid, src, all: ids, okPos, ids, warpOut: [] }); }
EK.revealPick26b = (s, a) => { const { pid, src } = a, ids = a.ids;
    const okIds = a.okPos.filter(i => !a.warpOut.includes(i)).map(i => a.all[i]);
    const ok = ids.map((id, i) => ({ id, i })).filter(x => { const k = okIds.indexOf(x.id); if (k < 0) return false; okIds.splice(k, 1); return true; });
    if (!ok.length) { putBottom(s, pid, ids); return; }
    if (ok.length === 1) { EK.revealPick26(s, { pid, ids }, ok[0].i + 1); return; }
    ask(s, { pid, prompt: tr`${src}: Karte auf die Hand nehmen`, src, opts: ok.map(x => ({ label: CARDS[x.id].name, v: x.i + 1, card: x.id, ai: cdOf(x).cost || 0 })), k: 'E:revealPick26', a: { pid, ids } }); };
EK.revealPick26 = (s, a, v) => { const ids = [...a.ids]; const id = ids.splice(v - 1, 1)[0]; me(s, a.pid).hand.push(makeCardInst(id, false, a.pid)); putBottom(s, a.pid, ids); };
// Dark Portal Hearthstone: [Basic] [Activate] >>> eigenen Ziel-Ally auf die Hand seines Besitzers
FX[25174] = { powers: [actPow('dph', tr('Eigenen Ally auf die Hand'), { basic: true, slots: slotAlly(tr('Eigener Ziel-Ally'), false, { side: 'friendly' }), resolve: (s, it) => { const t = T1(s, it); if (t) bounce(s, t); } })] };
// Time-Bending Gem: legst du eine Ressource offen, hat dein Held in diesem Zug Assault 1
FX[25175] = { on: { resEnters: (s, c, d, pid) => { if (d.pid === pid && d.placed && d.faceUp) trig(s, { id: 25175, k: 'go', a: { pid } }); } }, k: { go: (s, a) => addTM(heroOf(s, a.pid), { k: 'assault', v: 1, turn: s.turn }) } };
// Atiesh: zu deinem Zugbeginn oberste Karte entfernen; [Basic] [Activate] >>> je so entferntem Ally ein 1/1-Raven Spirit, je Fähigkeit 1 Heilung an Ziel, je Ausrüstung 1 Arkan an jeden gegnerischen Helden
const atiesh26 = (s, c) => (c.atiesh26 || []).map(u => locate(s, u)).filter(l => l && l.zone === 'removed').map(l => l.c);
FX[25177] = { on: onStart26(25177),
    k: { sot: (s, a) => { const c = findCharacter(s, a.uid), p = me(s, a.pid); if (!c || !p.deck.length) return; const x = makeCardInst(p.deck.pop(), false, a.pid); x.faceDown = false; (p.removed = p.removed || []).push(x);
            (c.atiesh26 = c.atiesh26 || []).push(x.uid); L(s, tr`Atiesh: ${x.name} aus dem Spiel entfernt.`, '', a.pid); fxReveal(s, a.pid, x.id, 'Atiesh'); },
        heal: (s, a) => { if (a.n <= 0) return; mustPick(s, a.pid, tr`Atiesh: 1 Heilung an Ziel (noch ${a.n})`, 'Atiesh', targetCands(s, a.pid, { char: true }), '25177:healDo', a); },
        healDo: (s, a, v) => { if (v) heroHeal(s, a.pid, v, 1); q(s, { op: 'call', k: '25177:heal', a: { ...a, n: a.n - 1 } }); } },
    powers: [actPow('atiesh', tr('Entfernte Karten nutzen'), { basic: true, resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (!c) return; const l = atiesh26(s, c);
        tok26(s, it.pl, 'raven', l.filter(x => isAllyCard(CARDS[x.id] || x)).length);
        const ab = l.filter(x => (CARDS[x.id] || x).type === 'Ability').length; if (ab) q(s, { op: 'call', k: '25177:heal', a: { pid: it.pl, n: ab } });
        const eq = l.filter(x => isEquip(CARDS[x.id] || x)).length; for (let i = 0; i < eq; i++) opposingChars(s, it.pl).filter(h => h.type === 'Hero').forEach(h => heroDmg(s, it.pl, h.uid, 1, 'Arcane')); } }),
        // Zweite Kraft: Atiesh als Kosten zerstören (Liste der entfernten Karten vorher merken), dann nacheinander je eine Karte sofort ohne Kosten
        // spielen (wie Warp über den auflösenden Link; die nächste Wahl erst, wenn die vorige Karte auf der Kette liegt – Warteschlange vorne)
        { key: 'atiesh2', label: tr('Atiesh zerstören: entfernte Karten ohne Kosten spielen'), cost: 12, basic: true,
            payExtra: (s, it, src) => { it.ati26 = (src.atiesh26 || []).slice(); if (!destroy(s, src)) return abortPrep(s, tr('Atiesh kann nicht zerstört werden')); finishPrep(s); },
            resolve: (s, it) => q(s, { op: 'call', k: '25177:play', a: { pid: it.pl, uids: it.ati26 || [] } }) }] };
FX[25177].k.play = (s, a) => { const l = a.uids.map(u => locate(s, u)).filter(x => x && x.zone === 'removed' && !canPlayImmediately(s, a.pid, x.c, { free: true })).map(x => x.c); if (!l.length) return;
    ask(s, { pid: a.pid, prompt: tr('Atiesh: Welche so entfernte Karte ohne Kosten spielen?'), src: 'Atiesh, Greatstaff of the Guardian',
        opts: [...l.map(c => ({ label: c.name, v: c.uid, card: c.uid, ai: 1 + (c.cost || 0) })), { label: tr('Fertig'), v: '__done', ai: 0 }], k: '25177:pick', a }); };
FX[25177].k.pick = (s, a, v) => { if (!v || v === '__done') return; const l = locate(s, v); if (!l || l.zone !== 'removed') return; const o = me(s, l.pid); o.removed.splice(o.removed.indexOf(l.c), 1);
    playImmediately(s, a.pid, l.c, { free: true, fromRfg: l.pid }); q(s, { op: 'call', k: '25177:play', a: { ...a, uids: a.uids.filter(u => u !== v) } }); };
// Bloodfire Greatstaff: (3), [Activate] >>> Ziel-Ally erschöpfen
FX[25178] = { powers: [actPow('bfg', tr('Ziel-Ally erschöpfen'), { cost: 3, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) exhaust(s, t); } })] };
// Moroes' Lucky Pocket Watch: (2), [Activate] >>> oberste Karte aufdecken; das nächste Mal in diesem Zug Schaden an deinem Helden um deren Kosten verhindern
FX[25179] = { powers: [actPow('watch', tr('Oberste Karte aufdecken (Schaden verhindern)'), { cost: 2,
    resolve: (s, it) => { const p = me(s, it.pl); if (!p.deck.length) return; const id = p.deck[p.deck.length - 1], n = CARDS[id].cost || 0; L(s, tr`👁 Moroes' Lucky Pocket Watch: ${CARDS[id].name}`, '', it.pl); fxReveal(s, it.pl, id, "Moroes' Lucky Pocket Watch");
        if (deckRevealedTop(s, it.pl, 1, "Moroes' Lucky Pocket Watch", { k: '25179:sh', a: { pl: it.pl, n } })) return; FX[25179].k.sh(s, { pl: it.pl, n }); } })],
    k: { sh: (s, a) => addTM(heroOf(s, a.pl), { k: 'shield', v: a.n, once: true, turn: s.turn }) } };   // Kosten der aufgedeckten Karte (auch nach Warp)
// Despair: Kampfschaden deines Helden mit dieser Waffe an einem Helden → dessen Controller deckt die obersten drei auf; +1-ATK-Zähler je aufgedecktem Ally, dann alle in den Friedhof ihres Besitzers
FX[25290] = { on: { damaged: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.combat && d.amt > 0 && t && t.type === 'Hero' && (d.weapon === c.uid || (d.weapons || []).includes(c.uid))) trig(s, { id: 25290, k: 'go', a: { opp: ctrlOf(s, t), uid: c.uid } }); } },
    k: { go: (s, a) => { const p = me(s, a.opp); if (!p) return; const n = Math.min(3, deckN(s, p)); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
        L(s, tr`👁 Despair: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.opp); fxReveal(s, a.opp, ids, 'Despair');
        if (deckRevealed(s, a.opp, ids, 'Despair', { k: '25290:gy', a: { ...a, all: ids } })) return; FX[25290].k.gy(s, { ...a, all: ids, ids }); },
    gy: (s, a) => { const p = me(s, a.opp), ids = a.ids;   // Zähler je aufgedecktem Ally (auch per Warp entfernt), Friedhof nur für die übrigen
        const w = findCharacter(s, a.uid), k = a.all.filter(id => isAllyCard(CARDS[id])).length; if (w && k) addCounter(s, w, 'atk1', k);
        ids.forEach(id => p.graveyard.push(makeCardInst(id, false, p.deckOwner || a.opp))); } } };
// Fool's Bane: (1) mehr je Karte in gegnerischen Händen
FX[25180] = { selfCost: (s, pid) => foePids(s, pid).reduce((n, i) => n + me(s, i).hand.length, 0) };
// Dual Wield auf Waffen
const dw26 = { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid };
// Hellscream Slicer: kontrolliert ein Gegner einen [Alliance]-Helden, +1-ATK-Zähler auf diese und jede andere eigene Waffe
FX[25181] = { aura: dw26, enter: (s, c, pid) => { if (foeHero26(s, pid, 'Alliance')) trig(s, { id: 25181, k: 'go', a: { pid } }); },
    k: { go: (s, a) => { if (foeHero26(s, a.pid, 'Alliance')) heroOf(s, a.pid).weapons.forEach(w => addCounter(s, w, 'atk1', 1)); } } };
// Lothar's Edge: kontrolliert ein Gegner einen [Horde]-Helden, kostet das Zuschlagen in diesem Zug (3) weniger
FX[25182] = { enter: (s, c, pid) => { if (foeHero26(s, pid, 'Horde')) trig(s, { id: 25182, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c && foeHero26(s, a.pid, 'Horde')) c.lothar26 = s.turn; } },
    aura: { strike: (s, src, sp, pid, w) => w && w.uid === src.uid && src.lothar26 === s.turn ? -3 : 0 } };
// Millennium Blade: mit einer anderen eigenen Waffe +1 ATK und (1) weniger zum Zuschlagen
const otherW26 = (s, src, sp) => heroOf(s, sp).weapons.some(w => w.uid !== src.uid);
FX[25183] = { aura: { ...dw26, watk: (s, src, sp, w) => w.uid === src.uid && otherW26(s, src, sp) ? 1 : 0, strike: (s, src, sp, pid, w) => w && w.uid === src.uid && otherW26(s, src, sp) ? -1 : 0 } };
// Quel'Serrar: dein Held +5 [Health]
FX[25184] = { aura: { hp: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 5 : 0 } };
// Riftmaker: Rift; Dual Wield; eigene Allies Assault 1
FX[25185] = { ...rift26, aura: { ...dw26, assault: (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp ? 1 : 0 } };
// Shard of the Virtuous: zu deinem Zugbeginn heilt dein Held 1 je eigenem Ally; +3 ATK, solange dein Held unverletzt ist
FX[25186] = { on: onStart26(25186), k: { sot: (s, a) => { const n = ownAllies20(s, a.pid).length, h = heroOf(s, a.pid); if (n) heal(s, h.uid, h.uid, n); } },
    aura: { watk: (s, src, sp, w) => w.uid === src.uid && !(heroOf(s, sp).damage > 0) ? 3 : 0 } };
// Staff of Infinite Mysteries: (4), [Activate], zerstören >>> Deck des Ziel-Gegners nach einer Karte durchsuchen, dann benennt er eine Karte. Getroffen → er nimmt sie auf die Hand;
// sonst wird sie entfernt und du darfst sie ohne Kosten spielen
FX[25187] = { powers: [actPow('staff', tr('Gegnerisches Deck durchsuchen'), { cost: 4, selfCost: selfDestroyCost, resolve: (s, it) => pickOpp22(s, it.pl, 'Staff of Infinite Mysteries', '25187:opp', { pid: it.pl }) })],
    k: { opp: (s, a, v) => { const o = v && me(s, v); if (!o || !o.deck.length) return; s._hidden = true; const ids = [...new Set(o.deck)];
            ask(s, { pid: a.pid, prompt: tr('Staff of Infinite Mysteries: Karte aus dem gegnerischen Deck suchen'), src: 'Staff of Infinite Mysteries', opts: ids.map(id => ({ label: CARDS[id].name, v: id, card: id, ai: CARDS[id].cost || 0 })), k: '25187:got', a: { ...a, opp: v } }); },
        got: (s, a, v) => { if (!v) return; ask(s, { pid: a.opp, prompt: tr('Staff of Infinite Mysteries: Karte benennen'), src: 'Staff of Infinite Mysteries', opts: nameOptions(s, a.opp, c => c.type !== 'Hero'), k: '25187:nm', a: { ...a, id: v } }); },
        nm: (s, a, v) => { const o = me(s, a.opp), i = o.deck.lastIndexOf(a.id); if (i < 0) return; if (deckLocked(s, o.id)) { shuffleInPlace(o); return; } o.deck.splice(i, 1); const c = makeCardInst(a.id, false, a.opp); shuffleInPlace(o);
            L(s, tr`Staff of Infinite Mysteries: gesucht ${c.name}, benannt ${v}.`, '', a.pid); fxReveal(s, a.pid, a.id, 'Staff of Infinite Mysteries');
            if (v === c.name) { o.hand.push(c); return; } (o.removed = o.removed || []).push(c);
            if (!canPlayImmediately(s, a.pid, c, { free: true })) yesNo(s, a.pid, tr`Staff of Infinite Mysteries: ${c.name} ohne Kosten spielen?`, 'Staff of Infinite Mysteries', '25187:play', { ...a, u: c.uid }, true); },
        play: (s, a, v) => { if (!v) return; const l = locate(s, a.u); if (!l || l.zone !== 'removed') return; const p = me(s, l.pid); p.removed.splice(p.removed.indexOf(l.c), 1); playImmediately(s, a.pid, l.c, { free: true }); } } };
// Time-Shifted Dagger: kommt sie ins Spiel, ATK und [Health] eines Ziel-Allys in diesem Zug tauschen
let SWAP26 = false;
STAT_SET.push((s, c, kind) => { if ((kind !== 'atk' && kind !== 'hp') || SWAP26 || !c.tm || !isAllyLike(c)) return null; const m = tms(s, c, 'swap26'); if (!m.length || m.length % 2 === 0) return null;
    SWAP26 = true; try { return { v: kind === 'atk' ? hpOf(s, c) : atkOf(s, c), t: m[m.length - 1].t || 0 }; } finally { SWAP26 = false; } });
FX[25188] = { enter: (s, c, pid) => trig(s, { id: 25188, k: 'ask', a: { pid } }),
    k: { ask: (s, a) => mustPick(s, a.pid, tr('Time-Shifted Dagger: ATK und [Health] eines Ziel-Allys tauschen'), 'Time-Shifted Dagger', targetCands(s, a.pid, { ally: true }), '25188:do', a),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'swap26', turn: s.turn, t: (s.tmSeq26 = (s.tmSeq26 || 0) + 1) + 1e6 }); } } };
// Vagaries of Time: [Basic] (3), [Activate] >>> oberste Karte aufdecken; darfst sie erschöpft als zusätzliche Ressource legen
FX[25189] = { powers: [actPow('vagaries', tr('Oberste Karte als zusätzliche Ressource'), { cost: 3, basic: true, resolve: (s, it) => extraRes16(s, it.pl, { exhausted: true, may: true, src: 'Vagaries of Time' }) })] };
// Warglaive of Azzinoth: Dual Wield; Kampfschaden mit dieser Waffe an einem Helden → 3/3-Demon Monster "Flame of Azzinoth"; zu deinem Zugbeginn mit zwei solchen +10 ATK
Object.assign(CARDS[25190], { name: 'Warglaive of Azzinoth', cost: 4, allowedClasses: ['Death Knight', 'Rogue', 'Warrior'] });
Object.assign(CARDS[25516], { name: 'Flame of Azzinoth' });
FX[25190] = { aura: dw26,
    on: { dmg: (s, c, d, pid) => { if (d.combat && d.amt > 0 && d.src === heroOf(s, pid).uid && (d.weapons || []).includes(c.uid) && (findCharacter(s, d.tgt) || {}).type === 'Hero') trig(s, { id: 25190, k: 'flame', a: { pid } }); },
        startOfTurn: (s, c, d, pid) => { if (d.pid === pid && ownAllies20(s, pid, x => x.name === 'Flame of Azzinoth').length >= 2) trig(s, { id: 25190, k: 'pump', a: { pid, uid: c.uid } }); } },
    k: { flame: (s, a) => tok26(s, a.pid, 'demon'), pump: (s, a) => { const c = findCharacter(s, a.uid); if (c && ownAllies20(s, a.pid, x => x.name === 'Flame of Azzinoth').length >= 2) addTM(c, { k: 'atk', v: 10, turn: s.turn }); } } };
// Windrunner's Bow: bei 5 oder weniger verbleibender Gesundheit doppelte ATK und Long-Range
const low5_26 = (s, pid) => { const h = heroOf(s, pid); return hpOf(s, h) - (h.damage || 0) <= 5; };
FX[25191] = { strikeLR: (s, w) => low5_26(s, ctrlOf(s, w)) };
WATK_MULT.push((s, w) => w.id === 25191 && active(s, w) && low5_26(s, ctrlOf(s, w)) ? 2 : 1);
for (let id = 25167; id <= 25191; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Quests und Locations (25192–25202)
const basicQ26 = (s, pid) => canActMain(s, pid) ? null : tr('[Basic]: nur in deiner Aktionsphase bei leerer Kette');
FX[25192] = { questCond: (s, pid) => ownAllies20(s, pid, c => c.faction === 'Alliance').length >= 3 ? null : tr('Du brauchst drei [Alliance]-Allies'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[25193] = { questCond: basicQ26, reward: (s, pid) => ownAllies20(s, pid, c => c.faction === 'Horde').forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })) };
FX[25194] = { questCond: (s, pid) => pes(s, pid, 'playedCard').some(m => m.type === 'Ability' && !(CARDS[m.id] || {}).ongoing) ? null : tr('Du hast in diesem Zug keine Nicht-Ongoing-Fähigkeit gespielt'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// A Demonic Presence: ein Gegner wählt: dein Held heilt 2 oder 2 Schatten an dessen Helden; mit einem eigenen Demon-Ally muss er beides wählen
FX[25195] = { reward: (s, pid) => pickOpp22(s, pid, 'A Demonic Presence', '25195:opp', { pid }),
    k: { opp: (s, a, v) => { if (!v) return; if (ownAllies20(s, a.pid, isDemon26).length) { q(s, { op: 'call', k: '25195:do', a: { ...a, opp: v }, v: 'ab' }); return; }
            ask(s, { pid: v, prompt: tr('A Demonic Presence: Wähle'), src: 'A Demonic Presence', opts: [{ label: tr('Gegnerischer Held heilt 2'), v: 'a', ai: 1 }, { label: tr('2 Schatten an deinen Helden'), v: 'b', ai: 0 }], k: '25195:do', a: { ...a, opp: v } }); },
        do: (s, a, v) => { const h = heroOf(s, a.pid); if (String(v).includes('a')) heal(s, h.uid, h.uid, 2); if (String(v).includes('b')) heroDmg(s, a.pid, heroOf(s, a.opp).uid, 2, 'Shadow'); } } };
// Escape from Durnholde: oberste drei ansehen, eine oben lassen, Rest unter das Deck
FX[25196] = { reward: (s, pid) => { const p = me(s, pid), n = Math.min(3, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse(); s._hidden = true;
        ask(s, { pid, prompt: tr('Escape from Durnholde: Welche Karte bleibt oben?'), src: 'Escape from Durnholde', opts: ids.map((id, i) => ({ label: CARDS[id].name, v: i + 1, card: id, ai: CARDS[id].cost || 0 })), k: '25196:do', a: { pid, ids } }); },
    k: { do: (s, a, v) => { const ids = [...a.ids]; const top = ids.splice((v || 1) - 1, 1)[0]; const p = me(s, a.pid); putBottom(s, a.pid, ids); p.deck.push(top); } } };
// The Master's Touch: oberste zwei aufdecken, eine auf die Hand, die andere in den Friedhof
FX[25197] = { questCond: basicQ26, reward: (s, pid) => { const p = me(s, pid), n = Math.min(2, p.deck.length); if (!n) return; const ids = p.deck.splice(p.deck.length - n, n).reverse();
        L(s, tr`👁 The Master's Touch: ${ids.map(id => CARDS[id].name).join(', ')}`, '', pid); fxReveal(s, pid, ids, "The Master's Touch");
        if (deckRevealed(s, pid, ids, "The Master's Touch", { k: '25197:go', a: { pid } })) return; FX[25197].k.go(s, { pid, ids }); },
    k: { go: (s, a) => { const pid = a.pid, p = me(s, pid), ids = a.ids, n = ids.length; if (!n) return;   // a.ids: nach Warp übrige Karten
        if (n === 1) { p.hand.push(makeCardInst(ids[0], false, pid)); return; }
        ask(s, { pid, prompt: tr("The Master's Touch: Karte auf die Hand"), src: "The Master's Touch", opts: ids.map((id, i) => ({ label: CARDS[id].name, v: i + 1, card: id, ai: CARDS[id].cost || 0 })), k: '25197:do', a: { pid, ids } }); },
        do: (s, a, v) => { const ids = [...a.ids], p = me(s, a.pid); const h = ids.splice((v || 1) - 1, 1)[0]; p.hand.push(makeCardInst(h, false, a.pid)); for (const id of ids) p.graveyard.push(makeCardInst(id, false, a.pid)); } } };
// Medivh's Journal: Hand eines Ziel-Spielers ansehen
FX[25198] = { reward: (s, pid) => ask(s, { pid, prompt: tr("Medivh's Journal: Wessen Hand ansehen?"), src: "Medivh's Journal", opts: livePids(s).map(i => ({ label: me(s, i).hero.name, v: i, plV: 1, ai: i === pid ? 0 : 1, plFoe: isFoePid(s, pid, i), plSelf: i === pid })), k: '25198:do', a: { pid } }),
    k: { do: (s, a, v) => { if (v && v !== a.pid) showHand(s, a.pid, v, "Medivh's Journal"); } } };
// The Opening of the Dark Portal: Rasse wählen, oberste vier aufdecken, einen Ally der Rasse auf die Hand, Rest unter das Deck
FX[25199] = { reward: (s, pid) => ask(s, { pid, prompt: tr('The Opening of the Dark Portal: Rasse wählen'), src: 'The Opening of the Dark Portal',
        opts: RACES25.map(r => ({ label: r, v: r, ai: me(s, pid).deck.slice(-4).filter(id => isAllyCard(CARDS[id]) && hasType(CARDS[id], r)).length })), k: '25199:do', a: { pid }, auto: false }),
    k: { do: (s, a, v) => { if (v) revealPick26(s, a.pid, 4, id => isAllyCard(CARDS[id]) && hasType(CARDS[id], v), 'The Opening of the Dark Portal'); } } };
// Taretha's Diversion: gegnerische offene Ziel-Ressource verdeckt umdrehen; war es eine Location, darfst du ziehen
FX[25200] = { questCond: basicQ26, reward: (s, pid) => { const l = foePids(s, pid).flatMap(i => me(s, i).resources.filter(r => r.faceUp).map(r => r.card.uid)); if (l.length) mustPick(s, pid, tr("Taretha's Diversion: gegnerische offene Ressource umdrehen"), "Taretha's Diversion", l, '25200:do', { pid }); },
    k: { do: (s, a, v) => { const l = v && locate(s, v); if (!l || !l.res || !l.res.faceUp) return; const loc = l.c.type === 'Location'; turnResDown(s, v); if (loc) yesNo(s, a.pid, tr("Taretha's Diversion: Karte ziehen?"), "Taretha's Diversion", '25200:draw', a, true); },
        draw: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
// Capital City, Lordaeron: Unity: [Basic] (1), [Activate] >>> 1/1-Human-Warrior mit Protector
FX[25201] = { powers: [actPow('capital', tr('1/1-Human-Warrior ins Spiel bringen'), { cost: 1, basic: true, canUse: (s, pid) => unity26(s, pid) || tr('Du brauchst drei Human-Allies'), resolve: (s, it) => tok26(s, it.pl, 'human') })] };
// Blackrock Spire: Bloodrush: [Basic] (2), [Activate] >>> 2/2-Orc-Warrior mit Ferocity, der nur Helden angreifen kann
FX[25202] = { powers: [actPow('brs', tr('2/2-Orc-Warrior ins Spiel bringen'), { cost: 2, basic: true, canUse: (s, pid) => bloodrush25(s, pid) || tr('Kein gegnerischer Held hat mehr Schaden als deiner'), resolve: (s, it) => tok26(s, it.pl, 'orc') })] };
for (let id = 25192; id <= 25202; id++) if (FX[id] && Object.keys(FX[id]).length && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Aegwynn, Guardian of Tirisfal (Master Hero)
// Wird dein Held zu Aegwynn, drei tirisfal counters; [Activate], Zähler entfernen >>> Ziel-Ally Elusive; [Activate], Zähler entfernen >>> ziehen, dann abwerfen;
// ohne Zähler: [Activate] >>> Token-Kopie jedes eigenen Allys
const tiris26 = c => ((c && c.counters) || {}).tirisfal || 0;
const tirisCost26 = (s, it, src) => { src.counters = { ...(src.counters || {}), tirisfal: Math.max(0, tiris26(src) - 1) }; };
FX[25001] = { becomes: true, k: { becomes: (s, a) => { const h = me(s, a.pid).hero; if (h.id === 25001) addCounter(s, h, 'tirisfal', 3); },
        draw: (s, a) => { drawCards(s, me(s, a.pid), 1); q(s, { op: 'call', k: 'E:discard', a: { pid: a.pid, n: 1, src: 'Aegwynn' } }); } },
    powers: [actPow('aeg1', tr('Zähler entfernen: Ziel-Ally Elusive'), { canUse: (s, pid, src) => tiris26(src) > 0 || tr('Keine tirisfal counters'), selfCost: tirisCost26, slots: slotAlly(tr('Ziel-Ally'), false),
            resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'elusive', turn: s.turn }); } }),
        actPow('aeg2', tr('Zähler entfernen: ziehen, dann abwerfen'), { canUse: (s, pid, src) => tiris26(src) > 0 || tr('Keine tirisfal counters'), selfCost: tirisCost26,
            resolve: (s, it) => q(s, { op: 'call', k: '25001:draw', a: { pid: it.pl } }) }),
        actPow('aeg3', tr('Token-Kopie jedes eigenen Allys'), { canUse: (s, pid, src) => tiris26(src) === 0 || tr('Aegwynn hat noch tirisfal counters'),
            resolve: (s, it) => ownAllies20(s, it.pl).forEach(c => copyAlly26(s, it.pl, c)) })] };
delete CARD_ISSUES[25001];
FX[25107] = {};   // Tauren Lightcaller: Absorb (gedruckt, onEvt 'dmg' oben)
delete CARD_ISSUES[25107]; delete CARD_ISSUES[25164];
