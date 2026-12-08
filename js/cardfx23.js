// ============================================================================
// VERHALTEN – Crown (Set crown, Karten-IDs 22001–22198)
// Gerüst erzeugt mit bin/setgen.js: automatisch umgesetzt sind nur Karten, deren Text vollständig aus geprüften Bausteinen
// besteht (setgen --verify-fx). Alle übrigen stehen unten in CARD_ISSUES ("noch nicht umgesetzt") und im Bericht
// reports/setgen_crown.md – beim Umsetzen von Hand den CARD_ISSUES-Eintrag löschen.
// ============================================================================

// ---------------------------------------------------------------- Tokens (aus den Kartentexten)
Object.assign(CARDS, {
    22501: { id: 22501, name: "Ghoul", type: 'Ally', cost: 0, atk: 3, hp: 3, atkType: 'Melee', faction: 'Neutral', race: "Ghoul", allyTypes: ["Ghoul"], text: "", isToken: true },   // Despair of Undeath, Bark and Bite, Velkin Gray
    22502: { id: 22502, name: "Treant", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Treant", allyTypes: ["Treant"], text: "", isToken: true },   // Mark of Elderlimb, Bark and Bite, Tor Earthwalker
    22503: { id: 22503, name: "Void Terror Demon", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Shadow', faction: 'Neutral', race: "Void Terror Demon", allyTypes: ["Void","Terror","Demon"], text: "", monster: true, isToken: true },   // Monstrous Void
    22504: { id: 22504, name: "Wisp", type: 'Ally', cost: 0, atk: 0, hp: 1, atkType: 'Nature', faction: 'Neutral', race: "Wisp", allyTypes: ["Wisp"], text: "", isToken: true },   // Tyrande, High Priestess of Elune
    22505: { id: 22505, name: "Skeleton", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Skeleton", allyTypes: ["Skeleton"], text: "", isToken: true },   // Sylvanas, Queen of the Forsaken
    22506: { id: 22506, name: "Terror Fiend Demon", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Shadow', faction: 'Neutral', race: "Terror Fiend Demon", allyTypes: ["Terror","Fiend","Demon"], text: "", monster: true, isToken: true },   // Prince Xavalis
    22507: { id: 22507, name: "Murloc", type: 'Ally', cost: 0, atk: 1, hp: 1, atkType: 'Melee', faction: 'Neutral', race: "Murloc", allyTypes: ["Murloc"], text: "", monster: true, isToken: true },   // King Bagurgle, Terror of the Tides
    22508: { id: 22508, name: "Blue Dragonkin", type: 'Ally', cost: 0, atk: 5, hp: 5, atkType: 'Arcane', faction: 'Neutral', race: "Blue Dragonkin", allyTypes: ["Blue","Dragonkin"], text: "", isToken: true },   // Dragonwrath, Tarecgosa's Rest
});

// ---------------------------------------------------------------- automatisch umgesetzt
FX[22017] = {};   // McCloud the Fox: Elusive, Ferocity, Stealth
FX[22021] = { slots: (s, pid) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true }), harm: true }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Fire'); } } };   // Flame Lance: Your hero deals 3 fire damage to target ally.
FX[22058] = { slots: (s, pid) => [{ label: tr('Ziel'), cands: targetCands(s, pid, { char: true }), harm: false }], resolve: (s, it) => { { const t = T(it, 0)[0]; if (t) heroHeal(s, it.pl, t, 10); } } };   // The Light's Gaze: Your hero heals 10 damage from target hero or ally.
FX[22079] = {};   // Dar the Beastmaster
FX[22083] = {};   // Flamesinger Zara: Elusive (This ally can't be attacked.)
FX[22089] = {};   // Kalam Blacksteel: Protector (This ally may exhaust to become the defender when an opposi
FX[22091] = {};   // Lucy Elizabeth: Protector (This ally may exhaust to become the defender when an opposi
FX[22092] = {};   // Shalyssa Groveshaper: Harmonize (You pay (1) less to play allies with printed cost 4 or more
FX[22093] = {};   // Targus Roughblade: Stealth (This ally can't be protected against.)
FX[22096] = {};   // Tommi Spazzratchet: Stealth (This ally can't be protected against.)
FX[22102] = {};   // Alyna Sunshower: Elusive (This ally can't be attacked.) Mend 1 (At the start of your tu
FX[22104] = {};   // Drotara the Bloodpoint: Ferocity (This ally can attack immediately.)
FX[22106] = {};   // Grak Foulblade
FX[22111] = {};   // Icaros the Sunward: Protector (This ally may exhaust to become the defender when an opposi
FX[22117] = {};   // Raezi: Harmonize (You pay (1) less to play allies with printed cost 4 or more
FX[22120] = {};   // Thespius Bloodblaze: Elusive (This ally can't be attacked.)
FX[22124] = {};   // Vazu'jin: Elusive (This ally can't be attacked.)
FX[22125] = {};   // Vizo Arctwister
FX[22130] = {};   // Deathsmasher Mogdar
FX[22131] = {};   // Drak'narr: Smash (If this ally would deal more than fatal combat damage to a defe
FX[22134] = KW9.conspicuous;   // Grug the Bonecrusher: Conspicuous (Opposing heroes and allies can protect against this ally.
FX[22140] = KW9.conspicuous;   // Trag'ush: Conspicuous (Opposing heroes and allies can protect against this ally.
FX[22149] = {};   // Baby Murloc
FX[22155] = {};   // Keeper Balos: Harmonize (You pay (1) less to play allies with printed cost 4 or more
FX[22161] = {};   // Neferset Darkcaster
FX[22186] = {};   // Mandible of Beth'tilac

// ---------------------------------------------------------------- von Hand umzusetzen (siehe Bericht)
Object.assign(CARD_ISSUES, {
    22001: 'Noch nicht umgesetzt (setgen).',   // Arisella, Daughter of Cenarius
    22003: 'Noch nicht umgesetzt (setgen).',   // Tyrus Blackhorn
    22004: 'Noch nicht umgesetzt (setgen).',   // Warlord Grok'thol
    22005: 'Noch nicht umgesetzt (setgen).',   // Cenarius, Lord of the Forest
    22006: 'Noch nicht umgesetzt (setgen).',   // Crimson Guard
    22007: 'Noch nicht umgesetzt (setgen).',   // Dark Transformation
    22008: 'Noch nicht umgesetzt (setgen).',   // Despair of Undeath
    22009: 'Noch nicht umgesetzt (setgen).',   // Leeching Fever
    22010: 'Noch nicht umgesetzt (setgen).',   // Vampiric Siphon
    22011: 'Noch nicht umgesetzt (setgen).',   // Ferocious Cat Form
    22012: 'Noch nicht umgesetzt (setgen).',   // Malfurion's Gift
    22013: 'Noch nicht umgesetzt (setgen).',   // Mark of Elderlimb
    22014: 'Noch nicht umgesetzt (setgen).',   // Mark of the Ancients
    22015: 'Noch nicht umgesetzt (setgen).',   // Monstrous Boon
    22016: 'Noch nicht umgesetzt (setgen).',   // Wild Cascade
    22018: 'Noch nicht umgesetzt (setgen).',   // Quick Trap
    22019: 'Noch nicht umgesetzt (setgen).',   // Sniper Training
    22020: 'Noch nicht umgesetzt (setgen).',   // Yertle
    22022: 'Noch nicht umgesetzt (setgen).',   // Frost Blast
    22023: 'Noch nicht umgesetzt (setgen).',   // Ice Barrier
    22024: 'Noch nicht umgesetzt (setgen).',   // Overload
    22025: 'Noch nicht umgesetzt (setgen).',   // Shroud of the Archmage
    22026: 'Noch nicht umgesetzt (setgen).',   // The Art of War
    22027: 'Noch nicht umgesetzt (setgen).',   // Blessing of the Devoted
    22028: 'Noch nicht umgesetzt (setgen).',   // Divine Bulwark
    22029: 'Noch nicht umgesetzt (setgen).',   // Light of the Naaru
    22030: 'Noch nicht umgesetzt (setgen).',   // Vindicator's Shock
    22031: 'Noch nicht umgesetzt (setgen).',   // Borrowed Time
    22032: 'Noch nicht umgesetzt (setgen).',   // Faithful Heal
    22033: 'Noch nicht umgesetzt (setgen).',   // Shadow Word: Despair
    22034: 'Noch nicht umgesetzt (setgen).',   // Shroud of the High Priest
    22035: 'Noch nicht umgesetzt (setgen).',   // Spiritual Imbalance
    22036: 'Noch nicht umgesetzt (setgen).',   // Assassin's Strike
    22037: 'Noch nicht umgesetzt (setgen).',   // Boundless Thievery
    22038: 'Noch nicht umgesetzt (setgen).',   // Hemorrhage
    22039: 'Noch nicht umgesetzt (setgen).',   // Poison the Well
    22040: 'Noch nicht umgesetzt (setgen).',   // Earthquake
    22041: 'Noch nicht umgesetzt (setgen).',   // Frost Arc
    22042: 'Noch nicht umgesetzt (setgen).',   // Monstrous Totem
    22043: 'Noch nicht umgesetzt (setgen).',   // Rage of the Elements
    22044: 'Noch nicht umgesetzt (setgen).',   // Tidal Totem
    22045: 'Noch nicht umgesetzt (setgen).',   // Unleash Inferno
    22046: 'Noch nicht umgesetzt (setgen).',   // Banish Soul
    22047: 'Noch nicht umgesetzt (setgen).',   // Fire and Brimstone
    22048: 'Noch nicht umgesetzt (setgen).',   // Gakuri
    22049: 'Noch nicht umgesetzt (setgen).',   // Monstrous Void
    22050: 'Noch nicht umgesetzt (setgen).',   // Shaafun
    22051: 'Noch nicht umgesetzt (setgen).',   // Shroud of the Nethermancer
    22052: 'Noch nicht umgesetzt (setgen).',   // Bladestorm
    22053: 'Noch nicht umgesetzt (setgen).',   // Boundless Rage
    22054: 'Noch nicht umgesetzt (setgen).',   // Brutal Strike
    22055: 'Noch nicht umgesetzt (setgen).',   // Destructive Disarm
    22056: 'Noch nicht umgesetzt (setgen).',   // Infectious Brutality
    22057: 'Noch nicht umgesetzt (setgen).',   // Hexamorph
    22059: 'Noch nicht umgesetzt (setgen).',   // Master's Embrace
    22060: 'Noch nicht umgesetzt (setgen).',   // Overwhelm
    22061: 'Noch nicht umgesetzt (setgen).',   // Paralyzing Strike
    22062: 'Noch nicht umgesetzt (setgen).',   // Essence of Aggression
    22063: 'Noch nicht umgesetzt (setgen).',   // Essence of Defense
    22064: 'Noch nicht umgesetzt (setgen).',   // Essence of Focus
    22065: 'Noch nicht umgesetzt (setgen).',   // Essence of Light
    22066: 'Noch nicht umgesetzt (setgen).',   // Essence of Rage
    22067: 'Noch nicht umgesetzt (setgen).',   // Essence of War
    22068: 'Noch nicht umgesetzt (setgen).',   // Bark and Bite
    22069: 'Noch nicht umgesetzt (setgen).',   // Bash and Slash
    22070: 'Noch nicht umgesetzt (setgen).',   // Fear and Loathing
    22071: 'Noch nicht umgesetzt (setgen).',   // Preserve and Protect
    22072: 'Noch nicht umgesetzt (setgen).',   // Rime and Freezin'
    22073: 'Noch nicht umgesetzt (setgen).',   // Aeshia Moonstreak
    22074: 'Noch nicht umgesetzt (setgen).',   // Aleksei Brandal
    22075: 'Noch nicht umgesetzt (setgen).',   // Anathel the Eagle-Eye
    22076: 'Noch nicht umgesetzt (setgen).',   // Andrews the Just
    22077: 'Noch nicht umgesetzt (setgen).',   // Archdruid Malfurion Stormrage
    22078: 'Noch nicht umgesetzt (setgen).',   // Bromor the Shadowblade
    22080: 'Noch nicht umgesetzt (setgen).',   // Emree
    22081: 'Noch nicht umgesetzt (setgen).',   // Esala
    22082: 'Noch nicht umgesetzt (setgen).',   // Father Charles
    22084: 'Noch nicht umgesetzt (setgen).',   // Frimzy Fuzzbum
    22085: 'Noch nicht umgesetzt (setgen).',   // Gerrunge the Sadist
    22086: 'Noch nicht umgesetzt (setgen).',   // Graddis Battlebeard
    22087: 'Noch nicht umgesetzt (setgen).',   // Grovewarden Daviak
    22088: 'Noch nicht umgesetzt (setgen).',   // Jeishal
    22090: 'Noch nicht umgesetzt (setgen).',   // Kaldric Stoutwhisker
    22094: 'Noch nicht umgesetzt (setgen).',   // Thadrus, Shield of Teldrassil
    22095: 'Noch nicht umgesetzt (setgen).',   // Tharal Wildbreeze
    22097: 'Noch nicht umgesetzt (setgen).',   // Tyrande, High Priestess of Elune
    22098: 'Noch nicht umgesetzt (setgen).',   // Velkin Gray
    22099: 'Noch nicht umgesetzt (setgen).',   // Wendy Anne
    22100: 'Noch nicht umgesetzt (setgen).',   // Zazzo Dizzleflame
    22101: 'Noch nicht umgesetzt (setgen).',   // Abasha Windstorm
    22103: 'Noch nicht umgesetzt (setgen).',   // Baru Gravehorn
    22105: 'Noch nicht umgesetzt (setgen).',   // Elderguard Brennan
    22107: 'Noch nicht umgesetzt (setgen).',   // Gravelord Adams
    22108: 'Noch nicht umgesetzt (setgen).',   // Hamuul Runetotem
    22109: 'Noch nicht umgesetzt (setgen).',   // Horngrim
    22110: 'Noch nicht umgesetzt (setgen).',   // Ian Lanstrick
    22112: 'Noch nicht umgesetzt (setgen).',   // Kraznix Smolderpain
    22113: 'Noch nicht umgesetzt (setgen).',   // Lazarus Marrowbane
    22114: 'Noch nicht umgesetzt (setgen).',   // Moharu the Skyseer
    22115: 'Noch nicht umgesetzt (setgen).',   // Muluno Sunbreath
    22116: 'Noch nicht umgesetzt (setgen).',   // Nox the Lifedrainer
    22118: 'Noch nicht umgesetzt (setgen).',   // Shoulde the Earthshaker
    22119: 'Noch nicht umgesetzt (setgen).',   // Sylvanas, Queen of the Forsaken
    22121: 'Noch nicht umgesetzt (setgen).',   // Thunderpetal
    22122: 'Noch nicht umgesetzt (setgen).',   // Tor Earthwalker
    22123: 'Noch nicht umgesetzt (setgen).',   // Tristani the Sunblade
    22126: 'Noch nicht umgesetzt (setgen).',   // Vor'zun
    22127: 'Noch nicht umgesetzt (setgen).',   // Witch Doctor Ka'booma
    22128: 'Noch nicht umgesetzt (setgen).',   // Zaza'jun
    22129: 'Noch nicht umgesetzt (setgen).',   // Brogre
    22132: 'Noch nicht umgesetzt (setgen).',   // Dro'gash
    22133: 'Noch nicht umgesetzt (setgen).',   // Grag'tok
    22135: 'Noch nicht umgesetzt (setgen).',   // High Warlord Zogar
    22136: 'Noch nicht umgesetzt (setgen).',   // Krogar the Colossal
    22137: 'Noch nicht umgesetzt (setgen).',   // Krum'shal
    22138: 'Noch nicht umgesetzt (setgen).',   // Throk the Conqueror
    22139: 'Noch nicht umgesetzt (setgen).',   // Torr'nag
    22141: 'Noch nicht umgesetzt (setgen).',   // Jadefire Felsworn
    22142: 'Noch nicht umgesetzt (setgen).',   // Jadefire Hellcaller
    22143: 'Noch nicht umgesetzt (setgen).',   // Jadefire Rogue
    22144: 'Noch nicht umgesetzt (setgen).',   // Jadefire Satyr
    22145: 'Noch nicht umgesetzt (setgen).',   // Jadefire Scout
    22146: 'Noch nicht umgesetzt (setgen).',   // Jadefire Trickster
    22147: 'Noch nicht umgesetzt (setgen).',   // Prince Xavalis
    22148: 'Noch nicht umgesetzt (setgen).',   // Vylokx
    22150: 'Noch nicht umgesetzt (setgen).',   // Bubblesmash
    22151: 'Noch nicht umgesetzt (setgen).',   // Gutfin
    22152: 'Noch nicht umgesetzt (setgen).',   // King Bagurgle, Terror of the Tides
    22153: 'Noch nicht umgesetzt (setgen).',   // Splashtooth
    22154: 'Noch nicht umgesetzt (setgen).',   // Keeper Alinar
    22156: 'Noch nicht umgesetzt (setgen).',   // Keeper Sharus
    22157: 'Noch nicht umgesetzt (setgen).',   // Remulos, Son of Cenarius
    22158: 'Noch nicht umgesetzt (setgen).',   // Ashroot, Ancient of Lore
    22159: 'Noch nicht umgesetzt (setgen).',   // Stonebranch, Ancient of War
    22160: 'Noch nicht umgesetzt (setgen).',   // High Prophet Barim
    22162: 'Noch nicht umgesetzt (setgen).',   // Aessina
    22163: 'Noch nicht umgesetzt (setgen).',   // Gronn Skullcracker
    22164: 'Noch nicht umgesetzt (setgen).',   // Harpy Matriarch
    22165: 'Noch nicht umgesetzt (setgen).',   // Vicious Grell
    22166: 'Noch nicht umgesetzt (setgen).',   // Corrupted Hippogryph
    22167: 'Noch nicht umgesetzt (setgen).',   // Farseer Nobundo
    22168: 'Noch nicht umgesetzt (setgen).',   // Hyjal Stag
    22169: 'Noch nicht umgesetzt (setgen).',   // Muln Earthfury
    22170: 'Noch nicht umgesetzt (setgen).',   // Belt of Absolute Zero
    22171: 'Noch nicht umgesetzt (setgen).',   // Crown of the Ogre King
    22172: 'Noch nicht umgesetzt (setgen).',   // Gravitational Pull
    22173: 'Noch nicht umgesetzt (setgen).',   // Power Generator Hood
    22174: 'Noch nicht umgesetzt (setgen).',   // Spaulders of the Scarred Lady
    22175: 'Noch nicht umgesetzt (setgen).',   // Magical Ogre Idol
    22176: 'Noch nicht umgesetzt (setgen).',   // Miniature Voodoo Mask
    22177: 'Noch nicht umgesetzt (setgen).',   // Vial of Stolen Memories
    22178: 'Noch nicht umgesetzt (setgen).',   // Brainsplinter
    22179: 'Noch nicht umgesetzt (setgen).',   // Branch of Nordrassil
    22180: 'Noch nicht umgesetzt (setgen).',   // Dragonwrath, Tarecgosa's Rest
    22181: 'Noch nicht umgesetzt (setgen).',   // Gurubashi Punisher
    22182: 'Noch nicht umgesetzt (setgen).',   // Irontree Knives
    22183: 'Noch nicht umgesetzt (setgen).',   // Legacy of Arlokk
    22184: 'Noch nicht umgesetzt (setgen).',   // Lumbering Ogre Axe
    22185: 'Noch nicht umgesetzt (setgen).',   // Maimgor's Bite
    22187: 'Noch nicht umgesetzt (setgen).',   // Mandokir's Tribute
    22188: 'Noch nicht umgesetzt (setgen).',   // Reclaimed Ashkandi
    22189: 'Noch nicht umgesetzt (setgen).',   // Skullstealer Greataxe
    22190: 'Noch nicht umgesetzt (setgen).',   // Sulfuras, the Extinguished Hand
    22191: 'Noch nicht umgesetzt (setgen).',   // An Ancient Awakens
    22192: 'Noch nicht umgesetzt (setgen).',   // As Hyjal Burns
    22193: 'Noch nicht umgesetzt (setgen).',   // The Battle Is Won, the War Goes On
    22194: 'Noch nicht umgesetzt (setgen).',   // Black Heart of Flame
    22195: 'Noch nicht umgesetzt (setgen).',   // Cleaning House
    22196: 'Noch nicht umgesetzt (setgen).',   // If You're Not Against Us...
    22197: 'Noch nicht umgesetzt (setgen).',   // Signed in Blood
    22198: 'Noch nicht umgesetzt (setgen).',   // Nordrassil, the World Tree
});

// ============================================================================
// Handarbeit Crown of the Heavens (Hilfen aus cardfx22.js: empower22, delve22, eternal22, enrage22, isMonster22 …)
// ============================================================================
const TOK23 = { ghoul: 22501, treant: 22502, voidTerror: 22503, wisp: 22504, skeleton: 22505, fiend: 22506, murloc: 22507, blueDragon: 22508 };
const tok23 = (s, pid, kind, n = 1, extra = {}) => { const out = []; for (let i = 0; i < n; i++) out.push(makeToken(s, TOK23[kind], pid, extra)); return out; };
const foeHurt15_23 = (s, pid) => foePids(s, pid).some(i => (heroOf(s, i).damage || 0) >= 15);
const atk6_23 = (s, pid, except) => ownAllies20(s, pid, c => c.uid !== except && atkOf(s, c, {}) >= 6);
// Harmonize (CR Glossar): "You pay (1) less to play allies with printed cost 4 or more." – je Karte mit Harmonize (1) weniger
const harmonizeN23 = (s, pid) => { const p = me(s, pid); if (!p) return 0; return [p.hero, ...alliesOf(p), ...(p.ongoing || []), ...p.hero.weapons, ...p.hero.armors].filter(c => ctrlOf(s, c) === pid && kwHas(s, c, 'harmonize')).length; };
COST_MODS.push((s, pid, card) => isAllyCard(card) && (CARDS[card.id] || card).cost >= 4 ? -harmonizeN23(s, pid) : 0);

// ---------------------------------------------------------------- Helden (1–5)
// Arisella: (8) weniger fürs Umdrehen, wenn eigene Allies zusammen 10+ verbleibende Gesundheit haben; Rückseite: Harmonize
FX[22001] = flip16(22001, 8, { aura: { ...flipLess22((s, pid) => ownAllies20(s, pid).reduce((n, c) => n + Math.max(0, hpOf(s, c) - (c.damage || 0)), 0) >= 10),
    kw: (s, src, sp, c, k) => k === 'harmonize' && c.uid === src.uid && back16(src) } });
// Iso'rath: Start- und Handlimit neun Karten; (10) umdrehen; Rückseite 32 Gesundheit und [Activate] >>> Ziel-Nicht-Helden-Karte zerstören; Deckbau ohne Horde/Allianz/Klassenkarten
START_HAND_MODS.push(p => p.hero && p.hero.id === 22002 ? 2 : 0);
HERO_DECK_RULES[22002] = (c, h) => c.faction !== 'Horde' && c.faction !== 'Alliance' && !(c.allowedClasses && c.allowedClasses.length) && !c.classReq && heroReqOk(h, c);
FX[22002] = flip16(22002, 10, { aura: { handSize: (s, src, sp, pid) => pid === sp && src.type === 'Hero' ? 2 : 0, hp: (s, src, sp, c) => c.uid === src.uid && back16(src) ? 11 : 0 },
    powers: [actPow('iso', tr('Ziel-Nicht-Helden-Karte zerstören'), { canUse: (s, pid, src) => back16(src) || tr('Erst nach dem Umdrehen'),
        slots: (s, pid) => [{ label: tr('Nicht-Helden-Karte'), cands: nonHeroInPlay22(s, pid), harm: true }],
        resolve: (s, it) => { const u = T(it)[0]; if (!u) return; const c = findCharacter(s, u); if (c) { destroy(s, c); return; } const l = locate(s, u); if (l && l.zone === 'resource') destroyResource(s, u); } })] });
// Tyrus Blackhorn: (8) weniger, wenn ein gegnerischer Held 15+ Schaden hat; Rückseite: angreifender eigener Demon-Held/-Ally macht Kampfschaden an einem Helden → dessen Controller wirft ab
FX[22003] = flip16(22003, 8, { aura: flipLess22((s, pid) => foeHurt15_23(s, pid)),
    on: { dmg: (s, c, d, pid) => { if (!back16(c) || !d.combat || !(d.amt > 0) || !s.battle) return; const a = findCharacter(s, d.src), t = findCharacter(s, d.tgt);
        if (a && t && t.type === 'Hero' && s.battle.att === a.uid && ctrlOf(s, a) === pid && hasType(a, 'Demon')) trig(s, { id: 22003, k: 'go', a: { pid, opp: d.tpid } }); } },
    k: { go: (s, a) => { if (me(s, a.opp)) q(s, { op: 'call', k: 'E:discard', a: { pid: a.opp, n: 1, src: 'Tyrus Blackhorn' } }); } } });
// Warlord Grok'thol: (8) weniger mit zwei eigenen Allies mit 6+ ATK; Rückseite: Assault 3, Smash
FX[22004] = flip16(22004, 8, { aura: { ...flipLess22((s, pid) => atk6_23(s, pid).length >= 2),
    assault: (s, src, sp, c) => c.uid === src.uid && back16(src) ? 3 : 0, kw: (s, src, sp, c, k) => k === 'smash' && c.uid === src.uid && back16(src) } });
// Cenarius, Lord of the Forest (Master Hero, Druid Demigod): (4) weniger mit zwei eigenen Allies mit Kosten 4+; wird dein Held zu Cenarius → oberste zehn aufdecken, alle Allies ins Spiel, Rest unter das Deck
CARDS[22005].class = 'Druid';
FX[22005] = { selfCost: (s, pid) => ownAllies20(s, pid, c => (c.cost || 0) >= 4).length >= 2 ? -4 : 0,
    becomes: true, k: { becomes: (s, a) => { const p = me(s, a.pid), h = p.hero; if (h.id !== 22005) return; let ids = a.ids;   // a.ids: nach Warp übrige Karten
        if (!ids) { const n = Math.min(10, p.deck.length); ids = p.deck.splice(p.deck.length - n, n).reverse();
            L(s, tr`👁 ${h.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ') || '–'}`, '', a.pid); fxReveal(s, a.pid, ids, 'Cenarius, Lord of the Forest');
            if (deckRevealed(s, a.pid, ids, 'Cenarius, Lord of the Forest', { k: '22005:becomes', a })) return; }
        p.deck.unshift(...ids.filter(id => !isAllyCard(CARDS[id])).reverse()); for (const id of ids.filter(id => isAllyCard(CARDS[id]))) putIntoPlay(s, makeCardInst(id, false, a.pid), a.pid); } } };
for (let id = 22001; id <= 22005; id++) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Fähigkeiten (6–72)
const ownGhouls23 = (s, pid) => ownAllies20(s, pid, c => hasType(c, 'Ghoul'));
const slotAllyF23 = (label, harm, filter, side) => (s, pid) => [{ label, cands: targetCands(s, pid, { ally: true, filter, ...(side ? { side } : {}) }), harm }];
// Crimson Guard: dein Held und eigene Allies mit 6+ ATK haben Protector in diesem Zug
FX[22006] = { resolve: (s, it) => { addTM(heroOf(s, it.pl), { k: 'protector', turn: s.turn }); atk6_23(s, it.pl).forEach(c => addTM(c, { k: 'protector', turn: s.turn })); } };
// Dark Transformation: an Ziel-Ghoul; +7/+7; macht der Ghoul Schaden an einem gegnerischen Helden → gegnerischen Ziel-Ally zerstören
FX[22007] = { slots: slotAllyF23(tr('Ziel-Ghoul'), false, c => hasType(c, 'Ghoul')), resolve: attachTo16, aura: attachAura(7, 7),
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && foeHeroHit22(s, pid, d)) trig(s, { id: 22007, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Dark Transformation: gegnerischen Ally zerstören'), 'Dark Transformation', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '22007:do', a), do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) destroy(s, t); } } };
// Despair of Undeath: 3/3 Ghoul; gegnerische Allies -1 Health je eigenem Ghoul in diesem Zug
FX[22008] = { resolve: (s, it) => { tok23(s, it.pl, 'ghoul'); const n = ownGhouls23(s, it.pl).length; if (n) opposingChars(s, it.pl, true).forEach(c => addTM(c, { k: 'hp', v: -n, turn: s.turn })); } };
// Leeching Fever: an Ziel-Held; zu Zugbeginn 1 Schatten; bei 15+ Schaden zerstören → 5 Schatten an Ziel und 5 heilen
FX[22009] = fxMix(tick15_22(22009, 1, 'Shadow', Object.assign((s, a) => mustPick(s, a.pid, tr('Leeching Fever: 5 Schattenschaden an Ziel'), 'Leeching Fever', targetCands(s, a.pid, { char: true }), '22009:hit', a),
        { k: { hit: (s, a, v) => { const h = heroOf(s, a.pid); if (v && findCharacter(s, v)) heroDmg(s, a.pid, v, 5, 'Shadow'); heal(s, h.uid, h.uid, 5); } } })), { slots: tgtHero16(tr('Ziel-Held'), true) });
// Vampiric Siphon: bis zu zwei Allies zerstören, Held heilt die zusammengerechnete verbleibende Gesundheit der so zerstörten
FX[22010] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Allies'), cands: targetCands(s, pid, { ally: true }), min: 0, max: 2, harm: true }],
    resolve: (s, it) => { let n = 0; T(it).forEach(u => { const c = findCharacter(s, u); if (!c) return; const r = Math.max(0, hpOf(s, c) - (c.damage || 0)); if (destroy(s, c)) n += r; }); const h = heroOf(s, it.pl); if (n > 0) heal(s, h.uid, h.uid, n); } };
// Ferocious Cat Form: dein Held hat Assault 1 je eigenem Monster-Helden und -Ally
FX[22011] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? ownMonsters22(s, sp).length : 0 } };
// Malfurion's Gift: Ally (Kosten ≤ eigene Ressourcen) aus dem Friedhof ins Spiel und daran anhängen; +2/+2; verlässt die Fähigkeit das Spiel → angehängten Ally zerstören
FX[22012] = { slots: (s, pid) => [{ label: tr('Ally im eigenen Friedhof'), cands: gyCands(s, pid, c => isAllyCard(CARDS[c.id]) && (CARDS[c.id].cost || 0) <= resCount22(s, pid)), harm: false, ai: u => ((gyCard(s, u) || {}).c || {}).cost || 0 }],
    resolve: (s, it) => { const u = T(it)[0]; if (!u || !gyCard(s, u) || (CARDS[gyCard(s, u).c.id].cost || 0) > resCount22(s, it.pl)) return; fromGyToPlay(s, u, it.pl); const c = findCharacter(s, u); if (c && isAllyLike(c)) it.attachTo = c.uid; },
    aura: attachAura(2, 2), leave: (s, snap) => { if (snap.attachedTo) pushTrig(s, snap.wasCtrl, 22012, [{ op: 'trig', id: 22012, k: 'gone', a: { t: snap.attachedTo } }]); },
    k: { gone: (s, a) => { const t = findCharacter(s, a.t); if (t) destroy(s, t); } } };
// Mark of Elderlimb: an Ziel-Ally; macht er Schaden an einem gegnerischen Helden → zwei 1/1 Treants
FX[22013] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16,
    on: { dmg: (s, c, d, pid) => { if (c.attachedTo && d.src === c.attachedTo && foeHeroHit22(s, pid, d)) trig(s, { id: 22013, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok23(s, a.pid, 'treant', 2) } };
// Mark of the Ancients: an eigenen Ally; +1/+1 und Harmonize
FX[22014] = { slots: (s, pid) => [{ label: tr('Eigener Ally'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), harm: false }], resolve: attachTo16, aura: { ...attachAura(1, 1), ...attachedKw16('harmonize') } };
// Monstrous Boon: so viele oberste Karten aufdecken wie eigene Monster, alle erschöpft als zusätzliche Ressourcen
FX[22015] = { resolve: (s, it) => { const n = ownMonsters22(s, it.pl).length; for (let i = 0; i < n; i++) q(s, { op: 'call', k: 'E:boon23', a: { pid: it.pl } }); } };
EK.boon23 = (s, a) => extraRes16(s, a.pid, { exhausted: true, src: 'Monstrous Boon' });
// Frost Blast: X Ziele je 1 Frostschaden; so getroffene können in diesem Zug nicht angreifen oder schützen
FX[22022] = { slots: (s, pid, card, it) => [{ label: tr('X Ziele'), cands: targetCands(s, pid, { char: true }), min: it && it.x !== null && it.x !== undefined ? it.x : 0, max: it && it.x !== null && it.x !== undefined ? it.x : 0, harm: true }],
    resolve: (s, it) => T(it).forEach(u => { if (findCharacter(s, u)) heroDmg(s, it.pl, u, 1, 'Frost', { after: { k: 'E:frostBlast23', a: { t: u } } }); }) };
EK.frostBlast23 = (s, a) => { const t = a.dealt > 0 && findCharacter(s, a.t); if (t) { addTM(t, { k: 'cantAttack', turn: s.turn }); addTM(t, { k: 'cantProtect', turn: s.turn }); } };
// Ice Barrier: drei ice counters; Schaden an deinem Helden → einen entfernen und verhindern, ohne Zähler zerstören; zu Zugbeginn 5 Frost an gegnerischen Ziel-Helden
FX[22023] = { enterCounters: { ice: 3 },
    on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22023, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Ice Barrier: 5 Frostschaden an gegnerischen Helden'), 'Ice Barrier', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '22023:do', a), do: (s, a, v) => { if (v) heroDmg(s, a.pid, v, 5, 'Frost'); } } };
DMG_PREVENT_ONE.push((s, t, tpid) => { if (t.type !== 'Hero') return false; const b = (me(s, tpid).ongoing || []).find(o => o.id === 22023 && ctrlOf(s, o) === tpid && active(s, o) && ((o.counters || {}).ice || 0) > 0); if (!b) return false;
    removeCounter(s, b, 'ice', 1); L(s, tr('Ice Barrier verhindert den Schaden.'), '', tpid); if (!((b.counters || {}).ice > 0)) destroy(s, b); return true; });
// Overload: Ziel-Ally (auf der Kette) unterbrechen
FX[22024] = { slots: (s, pid) => [{ label: tr('Ally auf der Kette'), cands: chainCards(s, c => isAllyCard(c)), harm: true, ai: u => { const i = s.chain.find(x => x.card && x.card.uid === u); return i && isFoePid(s, pid, i.pl) ? 5 : -10; } }],
    resolve: (s, it) => { const u = T(it)[0]; if (u) interruptUid(s, u); } };
// Shroud of the Archmage / High Priest / Nethermancer: an deinen Helden; der Held hat drei [Activate]-Kräfte
const shroud23 = (keys) => ({ slots: (s, pid) => [{ label: tr('Dein Held'), cands: [heroOf(s, pid).uid], harm: false }], resolve: attachTo16,
    aura: { grant: (s, src, sp, c) => src.attachedTo === c.uid && c.type === 'Hero' ? keys : [] } });
FX_GRANT.archDraw23 = { label: tr('Karte ziehen'), act: true, resolve: (s, it) => drawCards(s, me(s, it.pl), 1) };
FX_GRANT.archFire23 = { label: tr('4 Feuerschaden an Ziel-Held'), act: true, slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 4, 'Fire'); } };
FX_GRANT.archLock23 = { label: tr('Ziel-Ally kann nicht angreifen oder schützen'), act: true, slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'cantAttack', turn: s.turn }); addTM(t, { k: 'cantProtect', turn: s.turn }); } } };
FX[22025] = shroud23(['archDraw23', 'archFire23', 'archLock23']);
FX_GRANT.hpLess23 = { label: tr('Nächste Karte (2) billiger'), act: true, resolve: (s, it) => addPE(s, it.pl, { k: 'nextCardLess', v: 2 }) };
FX_GRANT.hpHeal23 = { label: tr('Jeden eigenen Charakter um 3 heilen'), act: true, resolve: (s, it) => { const h = heroOf(s, it.pl); friendPids(s, it.pl).forEach(i => ownChars20(s, i).forEach(c => heal(s, h.uid, c.uid, 3))); } };
FX_GRANT.hpMill23 = { label: tr('Oberste fünf Karten eines Spielers entfernen'), act: true, modes: playerModes(-3, 3), resolve: (s, it) => { const p = me(s, it.mode); const n = Math.min(5, p.deck.length); for (let i = 0; i < n; i++) (p.removed = p.removed || []).push(makeCardInst(p.deck.pop(), false, p.id)); L(s, tr`${p.hero.name}: ${n} Karten oben vom Deck aus dem Spiel entfernt.`, '', it.pl); } };
FX[22034] = shroud23(['hpLess23', 'hpHeal23', 'hpMill23']);
FX_GRANT.nmDrain23 = { label: tr('2 Schatten an Ziel-Held, 2 heilen'), act: true, slots: tgtHero16(tr('Ziel-Held'), true), resolve: (s, it) => { const t = T(it)[0], h = heroOf(s, it.pl); if (t) heroDmg(s, it.pl, t, 2, 'Shadow'); heal(s, h.uid, h.uid, 2); } };
FX_GRANT.nmDemon23 = { label: tr('Demon aus dem Deck suchen'), act: true, resolve: (s, it) => q(s, { op: 'call', k: 'E:search22', a: { pid: it.pl, pred: 'demon23', src: 'Shroud of the Nethermancer' } }) };
FX_GRANT.nmFire23 = { label: tr('1 Feuerschaden an jeden Ally'), act: true, resolve: (s, it) => allPl(s).flatMap(p => alliesOf(p)).forEach(c => heroDmg(s, it.pl, c.uid, 1, 'Fire')) };
SEARCH22.demon23 = c => hasType(c, 'Demon') && (c.type === 'Ally' || c.type === 'Hero' || c.type === 'Master Hero');
FX[22051] = shroud23(['nmDrain23', 'nmDemon23', 'nmFire23']);
// The Art of War: zu Zugbeginn heilt dein Held so viel wie die höchste verbleibende Gesundheit eigener Allies; in deinem Zug +X ATK (höchste ATK eigener Allies)
FX[22026] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22026, k: 'go', a: { pid } }); } },
    aura: { atk: (s, src, sp, c) => c.uid === heroOf(s, sp).uid && s.activePlayer === sp ? Math.max(0, ...ownAllies20(s, sp).map(a => atkOf(s, a, {}))) : 0 },
    k: { go: (s, a) => { const n = Math.max(0, ...ownAllies20(s, a.pid).map(c => hpOf(s, c) - (c.damage || 0))); const h = heroOf(s, a.pid); if (n > 0) heal(s, h.uid, h.uid, n); } } };
// Blessing of the Devoted: an Ziel-Ally, bei Kosten ≤ 2 eine Karte ziehen; +3/+3
FX[22027] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); it.attachTo = T(it)[0]; if (t && (t.cost || 0) <= 2) drawCards(s, me(s, it.pl), 1); }, aura: attachAura(3, 3) };
// Divine Bulwark: an Ziel-Ally, +4/+4; würde er zerstört, stattdessen diese Fähigkeit zerstören und den Ally voll heilen
FX[22028] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: attachAura(4, 4) };
LEAVE_BLOCK.push((s, c, dest, info) => { if (!info.destroyed || !isAllyLike(c)) return false; const b = allPl(s).flatMap(p => p.ongoing || []).find(o => o.id === 22028 && o.attachedTo === c.uid && active(s, o)); if (!b) return false;
    const pid = ctrlOf(s, b); if (!destroy(s, b)) return false; L(s, tr`Divine Bulwark wird statt ${c.name} zerstört.`, '', pid); heal(s, heroOf(s, pid).uid, c.uid, 'all'); return true; });
// Light of the Naaru: verteidigenden Ziel-Ally voll heilen, nächste 5 Kampfschaden an ihm in diesem Zug verhindern
FX[22029] = { slots: (s, pid) => [{ label: tr('Verteidigender Ally'), cands: targetCands(s, pid, { ally: true, filter: c => !!s.battle && s.battle.def === c.uid }), harm: false }], resolve: (s, it) => { const t = T1(s, it); if (!t) return; heal(s, heroOf(s, it.pl).uid, t.uid, 'all'); addTM(t, { k: 'shield', v: 5, turn: s.turn, combatOnly: true }); } };
// Vindicator's Shock: 1 unverhinderbarer Heiligschaden an jeden Gegner
FX[22030] = { resolve: (s, it) => opposingChars(s, it.pl).forEach(c => heroDmg(s, it.pl, c.uid, 1, 'Holy', { unprev: true })) };
// Borrowed Time: zu Zugbeginn darf ein clock counter dazu; in deinem Zug fünf entfernen und zerstören >>> zusätzlicher Zug
FX[22031] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22031, k: 'add', a: { pid, uid: c.uid } }); } },
    powers: [{ key: 'borrow', label: tr('Zusätzlicher Zug'), myTurn: true, canUse: (s, pid, c) => !c || ((c.counters || {}).clock || 0) >= 5 || tr('Braucht fünf clock counters'),
        selfCost: (s, it, src) => { removeCounter(s, src, 'clock', 5); destroy(s, src, { cause: 'cost' }); }, resolve: (s, it) => { s.extraTurn = { pid: it.pl }; L(s, tr`⏳ Borrowed Time: ${me(s, it.pl).hero.name} erhält nach diesem Zug einen zusätzlichen Zug.`, '', it.pl); } }],
    k: { add: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Borrowed Time: clock counter hinzufügen?'), 'Borrowed Time', '22031:do', a, true); }, do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'clock', 1); } } };
// Faithful Heal: bis zu zwei eigene Allies; dein Held heilt sich um deren zusammengerechnete ATK
FX[22032] = { slots: (s, pid) => [{ label: tr('Bis zu zwei eigene Allies'), cands: targetCands(s, pid, { ally: true, side: 'friendly' }), min: 0, max: 2, harm: false, ai: u => atkOf(s, findCharacter(s, u), {}) }],
    resolve: (s, it) => { const n = T(it).map(u => findCharacter(s, u)).filter(Boolean).reduce((a, c) => a + atkOf(s, c, {}), 0); const h = heroOf(s, it.pl); if (n > 0) heal(s, h.uid, h.uid, n); } };
// Shadow Word: Despair: 2 Schatten an Ziel-Ally; oberste zwei Karten seines Controllers entfernen
FX[22033] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const pid = ctrlOf(s, t); heroDmg(s, it.pl, t.uid, 2, 'Shadow'); const p = me(s, pid); for (let i = 0; i < 2 && p.deck.length; i++) (p.removed = p.removed || []).push(makeCardInst(p.deck.pop(), false, p.id)); } };
// Spiritual Imbalance: Ziel-Ally -3/-3 in diesem Zug
FX[22035] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) { addTM(t, { k: 'atk', v: -3, turn: s.turn }); addTM(t, { k: 'hp', v: -3, turn: s.turn }); } } };
// Assassin's Strike: 3 Nahkampf an erschöpften Ziel-Ally und 3 an den Helden seines Controllers
FX[22036] = { slots: slotAllyF23(tr('Erschöpfter Ally'), true, c => !!c.exhausted), resolve: (s, it) => { const t = T1(s, it); if (!t) return; const pid = ctrlOf(s, t); heroDmg(s, it.pl, t.uid, 3, 'Melee'); if (me(s, pid)) heroDmg(s, it.pl, heroOf(s, pid).uid, 3, 'Melee'); } };
// Boundless Thievery: Eternal; oberste N (eigene Ressourcen) Karten des Ziel-Gegners aufdecken, darfst einen Ally / eine Ausrüstung sofort spielen (Kosten normal), Rest unter sein Deck
FX[22037] = fxMix(eternal22('Boundless Thievery'), { resolve: (s, it) => pickOpp22(s, it.pl, 'Boundless Thievery', '22037:opp', { pid: it.pl }),
    k: { opp: (s, a, v) => { const o = v && me(s, v); if (!o) return; const n = Math.min(resCount22(s, a.pid), o.deck.length); if (!n) return; const ids = o.deck.splice(o.deck.length - n, n).reverse();
            L(s, tr`👁 ${o.hero.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, v, ids, 'Boundless Thievery');
            if (deckRevealed(s, v, ids, 'Boundless Thievery', { k: '22037:choose', a: { ...a, opp: v } })) return; FX[22037].k.choose(s, { ...a, opp: v, ids }); },   // Warp: Besitzer des Decks entscheidet
        choose: (s, b) => { const { ids, warpOut, ...a } = b, v = a.opp;
            const ok = ids.filter(id => (isAllyCard(CARDS[id]) || isEquip(CARDS[id])) && canPlayImmediately(s, a.pid, makeCardInst(id, false, v)) === true && getPlayCost(s, me(s, a.pid), CARDS[id], 0) <= getReadyRes(me(s, a.pid)));
            const opts = [...new Set(ok)].map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) + 1 })); opts.push({ label: tr('Nichts spielen'), v: 0, ai: 0 });
            ask(s, { pid: a.pid, prompt: tr('Boundless Thievery: Karte sofort spielen?'), src: 'Boundless Thievery', opts, k: '22037:play', a: { ...a, opp: v, ids }, auto: false }); },
        play: (s, a, v) => { const o = me(s, a.opp); const ids = [...a.ids]; if (v) { const i = ids.indexOf(v); ids.splice(i, 1); } o.deck.unshift(...ids.reverse());
            if (v) playImmediately(s, a.pid, makeCardInst(v, false, a.opp), {}); } } });
// Hemorrhage: an Ziel-Held; macht dein Held Kampfschaden an ihm → je geschlagener Waffe ein bleed counter; zu Zugbeginn 1 Nahkampf je bleed counter
onEvt('strike', (s, d) => { if (!s.battle) return; const m = s.strk23 && s.strk23.id === s.battle.id ? s.strk23 : (s.strk23 = { id: s.battle.id, n: {} }); m.n[d.pid] = (m.n[d.pid] || 0) + 1; });
FX[22038] = { slots: tgtHero16(tr('Ziel-Held'), true), resolve: attachTo16,
    on: { dmg: (s, c, d, pid) => { if (!c.attachedTo || d.tgt !== c.attachedTo || !d.combat || !(d.amt > 0) || d.src !== heroOf(s, pid).uid) return; const n = s.battle && s.strk23 && s.strk23.id === s.battle.id ? s.strk23.n[pid] || 0 : 0; if (n) trig(s, { id: 22038, k: 'bleed', a: { uid: c.uid, n } }); },
        startOfTurn: (s, c, d, pid) => { if (d.pid === pid && c.attachedTo && ((c.counters || {}).bleed || 0) > 0) trig(s, { id: 22038, k: 'tick', a: { pid, uid: c.uid } }); } },
    k: { bleed: (s, a) => { const c = findCharacter(s, a.uid); if (c) addCounter(s, c, 'bleed', a.n); },
        tick: (s, a) => { const c = findCharacter(s, a.uid), h = c && c.attachedTo && findCharacter(s, c.attachedTo); const n = c ? (c.counters || {}).bleed || 0 : 0; if (h && n) heroDmg(s, a.pid, h.uid, n, 'Melee'); } } };
// Poison the Well: alle Allies mit Kosten 2 oder weniger zerstören (Tokens kosten 0)
FX[22039] = { resolve: (s, it) => allPl(s).flatMap(p => alliesOf(p)).filter(c => (c.isToken ? 0 : c.cost || 0) <= 2).forEach(c => destroy(s, c)) };
// Earthquake: 2 Nahkampf an jeden Ally, dann jeden Ally mit 5 oder weniger ATK erschöpfen
FX[22040] = { resolve: (s, it) => { allPl(s).flatMap(p => alliesOf(p)).forEach(c => heroDmg(s, it.pl, c.uid, 2, 'Melee')); q(s, { op: 'call', k: 'E:quake23', a: {} }); } };
EK.quake23 = (s) => allPl(s).flatMap(p => alliesOf(p)).filter(c => atkOf(s, c, {}) <= 5).forEach(c => exhaust(s, c));
// Frost Arc: 2 Frostschaden verteilt auf bis zu zwei Ziele
FX[22041] = { slots: (s, pid) => [{ label: tr('Bis zu zwei Ziele (2 Frostschaden verteilt)'), cands: targetCands(s, pid, { char: true }), min: 1, max: 2, harm: true }], addCost: divideAddCost(() => 2),
    resolve: (s, it) => T(it).forEach(u => { const n = (it.extra.div || {})[u] || 0; if (n > 0 && findCharacter(s, u)) heroDmg(s, it.pl, u, n, 'Frost'); }) };
// Monstrous Totem: spielst du einen Monster-Ally aus der Hand → darfst einen gleichnamigen Ally aus dem Deck ins Spiel bringen
FX[22042] = { on: { cardPlayed: (s, c, d, pid) => { const k = d.card; if (d.pid === pid && k && isAllyCard(k) && isMonster22(CARDS[k.id] || k) && !d.fromDeck) trig(s, { id: 22042, k: 'go', a: { pid, name: k.name } }); } },
    k: { go: (s, a) => { const p = me(s, a.pid); if (!p.deck.some(id => CARDS[id].name === a.name && isAllyCard(CARDS[id]))) return; yesNo(s, a.pid, tr`Monstrous Totem: ${a.name} aus dem Deck ins Spiel?`, 'Monstrous Totem', '22042:do', a, true); },
        do: (s, a, v) => { if (!v) return; const p = me(s, a.pid), i = p.deck.findIndex(id => CARDS[id].name === a.name && isAllyCard(CARDS[id])); if (i >= 0) { const id = p.deck.splice(i, 1)[0]; putIntoPlay(s, makeCardInst(id, false, a.pid), a.pid); } p.deck = shuffleDeck(p.deck); } } };
// Rage of the Elements: an Ziel-Ally; Assault 2 und Smash; wird er zerstört und war ein Monster → diese Fähigkeit aus dem Friedhof auf die Hand
FX[22043] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: { assault: (s, src, sp, c) => c.uid === src.attachedTo ? 2 : 0, ...attachedKw16('smash') },
    on: { died: (s, c, d, pid) => { if (c.attachedTo === d.snap.uid && isMonster22(CARDS[d.snap.id] || {})) pushTrig(s, pid, 22043, [{ op: 'trig', id: 22043, k: 'back', a: { uid: c.uid } }]); } },
    k: { back: (s, a) => { if (gyCard(s, a.uid)) fromGyToHand(s, a.uid); } } };
// Tidal Totem: beim Eintritt 3 heilen bei Ziel; Mend 3 (Daten)
FX[22044] = fxMix(onEnter(22044, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Tidal Totem: 3 Schaden heilen'), 'Tidal Totem', targetCands(s, a.pid, { char: true }), '22044:do', a, u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === a.pid ? Math.min(3, c.damage || 0) : -3; }),
    do: (s, a, v) => { if (v && findCharacter(s, v) && findCharacter(s, a.uid)) heal(s, a.uid, v, 3); } } });
// Unleash Inferno: an eigenen Ally oder eigene Waffe; (1) >>> angehängte Karte +2 ATK in diesem Zug
FX[22045] = { slots: (s, pid) => [{ label: tr('Eigener Ally oder eigene Waffe'), cands: targetCands(s, pid, { ally: true, weapon: true, side: 'friendly' }), harm: false }], resolve: attachTo16,
    powers: [{ key: 'inferno', label: tr('Angehängte Karte +2 ATK'), cost: 1, canUse: (s, pid, c) => !c || !!c.attachedTo || tr('Nicht angehängt'), resolve: (s, it, src) => { const t = src.attachedTo && findCharacter(s, src.attachedTo); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } }] };
// Banish Soul: Ziel-Nicht-Demon-Ally aus dem Spiel entfernen
FX[22046] = { slots: slotAllyF23(tr('Nicht-Demon-Ally'), true, c => !hasType(c, 'Demon')), resolve: (s, it) => { const t = T1(s, it); if (t) leavePlay(s, t, 'removed', { destroyed: false }); } };
// Fire and Brimstone: Ziel-Fähigkeit, -Ally oder -Ausrüstung zerstören
FX[22047] = { slots: (s, pid) => [{ label: tr('Fähigkeit, Ally oder Ausrüstung'), cands: targetCands(s, pid, { ally: true, ability: true, equipment: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } };
// Gakuri: [Activate], anderen eigenen Monster- oder Demon-Ally zerstören >>> 4 Feuerschaden an Ziel
const gakuri23 = (s, pid, self) => ownAllies20(s, pid, c => c.uid !== self && (isMonster22(c) || hasType(c, 'Demon')));
FX[22048] = { powers: [actPow('gakuri', tr('4 Feuerschaden an Ziel'), { canUse: (s, pid, c) => gakuri23(s, pid, c && c.uid).length > 0 || tr('Du brauchst einen weiteren Monster- oder Demon-Ally'), slots: slotChar(tr('Ziel'), true),
    payExtra: (s, it, src) => ask(s, { pid: it.pl, prompt: tr('Gakuri: Welchen Ally zerstören?'), src: 'Gakuri', opts: gakuri23(s, it.pl, src.uid).map(c => ({ label: c.name, v: c.uid, ai: -cardValue(s, c) })), k: 'E:destroyCost12', a: {} }),
    resolve: (s, it, src) => { const t = T(it)[0]; if (t && findCharacter(s, src.uid)) dealDamage(s, { src: src.uid, srcPl: it.pl, tgt: t, amt: 4, dt: 'Fire' }); } })] };
// Monstrous Void: nur spielbar, wenn ein gegnerischer Held 15+ Schaden hat; je eigenem Demon/Monster ein 5/5 Void Terror
FX[22049] = { canPlay: (s, pid) => foeHurt15_23(s, pid) || tr('Ein gegnerischer Held braucht 15 oder mehr Schaden'),
    resolve: (s, it) => { const n = ownChars20(s, it.pl, c => hasType(c, 'Demon') || isMonster22(c)).length; tok23(s, it.pl, 'voidTerror', n); } };
// Shaafun: beim Eintritt 1 Schatten je eigenem Demon/Monster an gegnerischen Ziel-Ally
FX[22050] = fxMix(onEnter(22050, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Shaafun: Schattenschaden an gegnerischen Ally'), 'Shaafun', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '22050:do', a),
    do: (s, a, v) => { const n = ownChars20(s, a.pid, c => hasType(c, 'Demon') || isMonster22(c)).length; if (n > 0) allyDmg20(s, a, v, n, 'Shadow'); } } });
// Bladestorm: an eigene Waffe; +3 ATK; beim Eintritt Nahkampfschaden an jeden gegnerischen Ally in Höhe der Waffen-ATK
FX[22052] = { slots: (s, pid) => [{ label: tr('Eigene Waffe'), cands: targetCands(s, pid, { weapon: true, side: 'friendly' }), harm: false }], resolve: attachTo16,
    aura: { watk: (s, src, sp, w) => w.uid === src.attachedTo ? 3 : 0 }, enter: (s, c, pid) => trig(s, { id: 22052, k: 'go', a: { pid, uid: c.uid } }),
    k: { go: (s, a) => { const c = findCharacter(s, a.uid), w = c && c.attachedTo && findCharacter(s, c.attachedTo); if (!w) return; const n = atkOf(s, w, {}); if (n > 0) opposingChars(s, a.pid, true).forEach(x => heroDmg(s, a.pid, x.uid, n, 'Melee')); } } };
// Boundless Rage: Eternal; Ziel-Ally +1 ATK je eigener Ressource in diesem Zug
FX[22053] = fxMix(eternal22('Boundless Rage'), { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: resCount22(s, it.pl), turn: s.turn }); } });
// Brutal Strike: 1 Nahkampf an Ziel-Ally ODER beschädigten Ziel-Ally zerstören
FX[22054] = { modes: () => [{ label: tr('1 Nahkampfschaden an Ziel-Ally'), v: 'dmg', ai: 1 }, { label: tr('Beschädigten Ziel-Ally zerstören'), v: 'kill', ai: 3 }],
    slots: (s, pid, card, ctx) => [{ label: tr('Ziel-Ally'), cands: targetCands(s, pid, { ally: true, filter: ctx && ctx.mode === 'kill' ? c => (c.damage || 0) > 0 : undefined }), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (it.mode === 'kill') { if ((t.damage || 0) > 0) destroy(s, t); } else heroDmg(s, it.pl, t.uid, 1, 'Melee'); } };
// Destructive Disarm: (2) weniger mit eigener Waffe; Ziel-Rüstung oder -Waffe zerstören
FX[22055] = { selfCost: (s, pid) => me(s, pid).hero.weapons.some(w => ctrlOf(s, w) === pid) ? -2 : 0,
    slots: (s, pid) => [{ label: tr('Rüstung oder Waffe'), cands: targetCands(s, pid, { weapon: true, armor: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) destroy(s, t); } };
// Infectious Brutality: in deinem Zug [Activate] >>> Ziel-Ally +2 ATK in diesem Zug
FX[22056] = { powers: [actPow('brut', tr('Ziel-Ally +2 ATK'), { myTurn: true, slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 2, turn: s.turn }); } })] };
// Hexamorph: Ziel-Ally verliert alle Kräfte in diesem Zug; Karte ziehen
FX[22057] = { slots: slotAlly(tr('Ziel-Ally'), true), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'noPowers', turn: s.turn }); drawCards(s, me(s, it.pl), 1); } };
// Master's Embrace: Pet aus dem Deck suchen ODER an Ziel-Pet anhängen (+4/+4)
SEARCH22.pet23 = c => isAllyCard(c) && !!c.isPet;
FX[22059] = { modes: (s, pid) => [{ label: tr('Pet aus dem Deck suchen'), v: 'search', ai: 2 }, { label: tr('An Ziel-Pet anhängen (+4/+4)'), v: 'attach', ai: ownAllies20(s, pid, c => !!c.isPet).length ? 4 : -1 }],
    slots: (s, pid, card, ctx) => ctx && ctx.mode === 'attach' ? [{ label: tr('Ziel-Pet'), cands: targetCands(s, pid, { ally: true, filter: c => !!c.isPet }), harm: false }] : [],
    resolve: (s, it) => { if (it.mode === 'attach') { const t = T1(s, it); if (t) it.attachTo = t.uid; } else { it.dest = 'graveyard'; q(s, { op: 'call', k: 'E:search22', a: { pid: it.pl, pred: 'pet23', src: "Master's Embrace" } }); } },
    aura: attachAura(4, 4) };
// Overwhelm: in deinem Zug (2), [Activate] >>> Token-Kopie eines eigenen Token-Allies; (2), [Activate] >>> eigene Token-Allies +1 ATK
FX[22060] = { powers: [actPow('ow1', tr('Token-Kopie eines eigenen Tokens'), { cost: 2, myTurn: true, slots: slotAllyF23(tr('Eigener Token-Ally'), false, c => !!c.isToken, 'friendly'), resolve: (s, it) => { const t = T1(s, it); if (t) makeToken(s, t.id, it.pl); } }),
    actPow('ow2', tr('Eigene Token-Allies +1 ATK'), { cost: 2, myTurn: true, resolve: (s, it) => ownAllies20(s, it.pl, c => c.isToken).forEach(c => addTM(c, { k: 'atk', v: 1, turn: s.turn })) })] };
// Paralyzing Strike: Ziel-Held, -Ally oder -Ausrüstung erschöpfen; wird im nächsten Bereit-Schritt nicht bereit
FX[22061] = { slots: (s, pid) => [{ label: tr('Held, Ally oder Ausrüstung'), cands: targetCands(s, pid, { char: true, equipment: true }), harm: true }], resolve: (s, it) => { const t = T1(s, it); if (t) { exhaust(s, t); addTM(t, { k: 'noReady' }); } } };
// Essence of …: Kostensenkung je Klasse, an Ziel-Ally, +2/+2 und Schlüsselwort
const essence23 = (c1, c2, extra) => ({ selfCost: (s, pid) => (ownChars20(s, pid, c => isCls22(c, c1)).length ? -2 : 0) + (ownChars20(s, pid, c => isCls22(c, c2)).length ? -2 : 0),
    slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: { ...attachAura(2, 2), ...extra } });
FX[22062] = essence23('Hunter', 'Warlock', attachedKw16('ferocity'));
FX[22063] = essence23('Death Knight', 'Druid', attachedKw16('protector'));
FX[22064] = essence23('Mage', 'Shaman', attachedKw16('elusive'));
FX[22065] = essence23('Paladin', 'Priest', attachedKw16('spellshield'));
FX[22067] = essence23('Rogue', 'Warrior', attachedKw16('stealth'));
FX[22066] = { selfCost: (s, pid) => -ownMonsters22(s, pid).length, slots: slotAlly(tr('Ziel-Ally'), false), resolve: attachTo16, aura: { ...attachAura(2, 2), ...attachedKw16('smash') } };
// Doppel-Empower-Fähigkeiten: je Klasse eine Wirkung, Bedingung beim Auflösen
const has23 = (s, pid, cls) => ownChars20(s, pid, c => isCls22(c, cls)).length > 0;
FX[22068] = { resolve: (s, it) => { if (has23(s, it.pl, 'Death Knight')) tok23(s, it.pl, 'ghoul'); if (has23(s, it.pl, 'Druid')) tok23(s, it.pl, 'treant', 3); } };
FX[22069] = { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (!t) return; if (has23(s, it.pl, 'Rogue')) { addTM(t, { k: 'atk', v: 3, turn: s.turn }); addTM(t, { k: 'stealth', turn: s.turn }); } if (has23(s, it.pl, 'Warrior')) addTM(t, { k: 'dblCombat', turn: s.turn }); } };
FX[22070] = { slots: (s, pid) => [{ label: tr('Gegnerischer Ally, der in diesem Zug ins Spiel kam (Hunter)'), cands: targetCands(s, pid, { ally: true, side: 'enemy', filter: c => c.joinedTurn === s.turn }), min: 0, max: 1, harm: true },
        { label: tr('Gegnerischer Ally auf die Hand (Warlock)'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), min: 0, max: 1, harm: true }],
    resolve: (s, it) => { const a = T(it, 0)[0], b = T(it, 1)[0]; if (a && has23(s, it.pl, 'Hunter')) { const c = findCharacter(s, a); if (c && c.joinedTurn === s.turn) destroy(s, c); } if (b && has23(s, it.pl, 'Warlock')) { const c = findCharacter(s, b); if (c) bounce(s, c); } } };
FX[22071] = { resolve: (s, it) => { if (has23(s, it.pl, 'Paladin')) ownAllies20(s, it.pl).forEach(c => addTM(c, { k: 'protector', turn: s.turn })); if (has23(s, it.pl, 'Priest')) addPE(s, it.pl, { k: 'pnp23' }); } };
DMG_PREVENT_ALL.push((s, t, tpid, src, o) => !!o && !!o.combat && isAllyLike(t) && !!s.battle && s.battle.def === t.uid && pes(s, tpid, 'pnp23').length > 0);
FX[22072] = { slots: (s, pid) => [{ label: tr('Gegnerischer Ally (Mage)'), cands: targetCands(s, pid, { ally: true, side: 'enemy' }), min: 0, max: 1, harm: true }, { label: tr('Gegnerischer Held (Shaman)'), cands: targetCands(s, pid, { hero: true, side: 'enemy' }), min: 0, max: 1, harm: true }],
    resolve: (s, it) => { const a = T(it, 0)[0], b = T(it, 1)[0]; if (a && has23(s, it.pl, 'Mage')) heroDmg(s, it.pl, a, 4, 'Frost'); if (b && has23(s, it.pl, 'Shaman')) heroDmg(s, it.pl, b, 4, 'Frost'); } };
for (let id = 22006; id <= 22072; id++) if (FX[id] && CARD_ISSUES[id]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Allies (73–169)
const healPick23 = (s, pid, u, n) => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === pid ? Math.min(n, c.damage || 0) : -n; };
const enterHeal23 = (id, n) => fxMix(onEnter(id, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr`${CARDS[id].name}: ${n} Schaden heilen`, CARDS[id].name, targetCands(s, a.pid, { char: true }), `${id}:do`, a, u => healPick23(s, a.pid, u, n)),
    do: (s, a, v) => { if (v && findCharacter(s, v)) heal(s, a.uid, v, n); } } });
const enterTreants23 = (id, n) => fxMix(onEnter(id, 'tr'), { k: { tr: (s, a) => tok23(s, a.pid, 'treant', n) } });
const onlyHeroes23 = new Set([22145, 22146]);
ATTACK_FILTER.push((s, att, list) => onlyHeroes23.has(att.id) && active(s, att) ? list.filter(d => d.type === 'Hero') : list);
// Aeshia Moonstreak / Keeper Alinar: beim Eintritt heilen
FX[22073] = enterHeal23(22073, 2);
FX[22154] = enterHeal23(22154, 3);
// Aleksei Brandal: Elusive und Stealth, solange eine Fähigkeit an ihm hängt
FX[22074] = { aura: { kw: (s, src, sp, c, k) => (k === 'elusive' || k === 'stealth') && c.uid === src.uid && allPl(s).some(p => (p.ongoing || []).some(o => o.attachedTo === src.uid && o.type === 'Ability')) } };
// Anathel the Eagle-Eye: Elusive (Daten); Ally mit Kosten 4+ kommt unter deiner Kontrolle ins Spiel → 4 Fernkampf an Ziel-Held
FX[22075] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && (a.cost || 0) >= 4) trig(s, { id: 22075, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) mustPick(s, a.pid, tr('Anathel: 4 Fernkampfschaden an Ziel-Held'), 'Anathel the Eagle-Eye', targetCands(s, a.pid, { hero: true }), '22075:do', a); }, do: (s, a, v) => allyDmg20(s, a, v, 4, 'Ranged') } };
// Andrews the Just: beim Eintritt darf ein Anhang aus dem eigenen Friedhof auf die Hand
FX[22076] = fxMix(onEnter(22076, 'go'), { k: { go: (s, a) => mayPick(s, a.pid, tr('Andrews the Just: Anhang aus dem Friedhof auf die Hand?'), 'Andrews the Just', gyCands(s, a.pid, c => isAttach22(CARDS[c.id])), '22076:do', a, u => (CARDS[(gyCard(s, u) || { c: {} }).c.id] || {}).cost || 0),
    do: (s, a, v) => { if (v && gyCard(s, v)) fromGyToHand(s, v); } } });
// Archdruid Malfurion Stormrage: zu Zugbeginn darfst du ziehen; du darfst in jedem deiner Züge eine zusätzliche Ressource legen
FX[22077] = { aura: { resAllow: (s, src, sp, pid) => pid === sp ? 1 : 0 }, on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22077, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Malfurion: Karte ziehen?'), 'Archdruid Malfurion Stormrage', '22077:do', a, true), do: (s, a, v) => { if (v) drawCards(s, me(s, a.pid), 1); } } };
// Bromor the Shadowblade: Stealth (Daten); schlägt dein Held mit einer Waffe zu → +1 ATK counter auf diese Waffe
FX[22078] = { on: { strike: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22078, k: 'go', a: { w: d.weapon } }); } }, k: { go: (s, a) => { const w = findCharacter(s, a.w); if (w) addCounter(s, w, 'atk1', 1); } } };
// Emree: (2), [Activate] >>> anderen Ziel-Ally bereit machen
FX[22080] = { powers: [actPow('emree', tr('Anderen Ziel-Ally bereit machen'), { cost: 2, slots: (s, pid, card, it) => [{ label: tr('Anderer Ally'), cands: targetCands(s, pid, { ally: true }).filter(u => !it || u !== it.src), harm: false }],
    resolve: (s, it) => { const t = T1(s, it); if (t && t.uid !== it.src) readyCard(s, t); } })] };
// Esala: Assault 4, solange unbeschädigt
FX[22081] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && !(src.damage > 0) ? 4 : 0 } };
// Father Charles: beim Eintritt eigenen Ziel-Ally voll heilen
FX[22082] = fxMix(onEnter(22082, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Father Charles: eigenen Ally voll heilen'), 'Father Charles', targetCands(s, a.pid, { ally: true, side: 'friendly' }), '22082:do', a, u => (findCharacter(s, u) || {}).damage || 0),
    do: (s, a, v) => { if (v && findCharacter(s, v)) heal(s, a.uid, v, 'all'); } } });
// Frimzy Fuzzbum: Elusive (Daten); [Activate] >>> Ziel-Ally hat Elusive in diesem Zug
FX[22084] = { powers: [actPow('frimzy', tr('Ziel-Ally Elusive'), { slots: slotAlly(tr('Ziel-Ally'), false), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'elusive', turn: s.turn }); } })] };
// Gerrunge the Sadist: beim Eintritt 4 Schatten an deinen Helden; wird ein anderer eigener Ally zerstört → heilt 4 bei deinem Helden
FX[22085] = fxMix(onEnter(22085, 'go'), { on: { died: (s, c, d, pid) => { if (d.snap.wasCtrl === pid && d.snap.uid !== c.uid && isAllyCard(CARDS[d.snap.id] || {})) trig(s, { id: 22085, k: 'heal', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.pid).uid, amt: 4, dt: 'Shadow' }); }, heal: (s, a) => { if (findCharacter(s, a.uid)) heal(s, a.uid, heroOf(s, a.pid).uid, 4); } } });
// Graddis Battlebeard: beim Eintritt 4 Natur verteilt auf bis zu vier Ziele; zu Zugbeginn 4 Heilung verteilt auf bis zu vier Ziele
EK.divHeal23 = (s, a) => { if (a.n <= 0 || !findCharacter(s, a.uid)) return; const l = targetCands(s, a.pid, { char: true }).filter(u => a.used.includes(u) || a.used.length < 4); if (!l.length) return;
    const opts = l.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: healPick23(s, a.pid, u, 1) })); opts.push({ label: tr('Fertig'), v: 0, ai: 0 });
    ask(s, { pid: a.pid, prompt: tr`Graddis Battlebeard: 1 Schaden heilen (noch ${a.n})`, src: 'Graddis Battlebeard', opts, k: 'E:divHeal23Do', a }); };
EK.divHeal23Do = (s, a, v) => { if (!v) return; heal(s, a.uid, v, 1); q(s, { op: 'call', k: 'E:divHeal23', a: { ...a, n: a.n - 1, used: a.used.includes(v) ? a.used : [...a.used, v] } }); };
EK.divDmg23 = (s, a) => { if (a.n <= 0 || !findCharacter(s, a.uid)) return; const l = targetCands(s, a.pid, { char: true }).filter(u => a.used.includes(u) || a.used.length < 4); if (!l.length) return;
    const opts = l.map(u => ({ label: targetLabel(s, u, a.pid), v: u, ai: aiTargetValue(s, a.pid, u, true) })); if (a.used.length) opts.push({ label: tr('Fertig'), v: 0, ai: -100 });
    ask(s, { pid: a.pid, prompt: tr`Graddis Battlebeard: 1 Naturschaden verteilen (noch ${a.n})`, src: 'Graddis Battlebeard', opts, k: 'E:divDmg23Do', a }); };
EK.divDmg23Do = (s, a, v) => { if (!v) return; dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: v, amt: 1, dt: 'Nature' }); q(s, { op: 'call', k: 'E:divDmg23', a: { ...a, n: a.n - 1, used: a.used.includes(v) ? a.used : [...a.used, v] } }); };
FX[22086] = fxMix(onEnter(22086, 'go'), { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22086, k: 'mend', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => q(s, { op: 'call', k: 'E:divDmg23', a: { ...a, n: 4, used: [] } }), mend: (s, a) => q(s, { op: 'call', k: 'E:divHeal23', a: { ...a, n: 4, used: [] } }) } });
// Grovewarden Daviak: Protector (Daten); erhält er Schaden → heilt so viel bei deinem Helden
FX[22087] = { on: { dmg: (s, c, d, pid) => { if (d.tgt === c.uid && d.amt > 0) trig(s, { id: 22087, k: 'go', a: { pid, uid: c.uid, n: d.amt } }); } }, k: { go: (s, a) => heal(s, a.uid, heroOf(s, a.pid).uid, a.n) } };
// Jeishal: beim Eintritt gegnerische Ziel-Rüstung zerstören; bei Kosten ≤ 2 eine Karte ziehen
FX[22088] = fxMix(onEnter(22088, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr('Jeishal: gegnerische Rüstung zerstören'), 'Jeishal', targetCands(s, a.pid, { armor: true, side: 'enemy' }), '22088:do', a),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const cheap = (t.cost || 0) <= 2; if (destroy(s, t) && cheap) drawCards(s, me(s, a.pid), 1); } } });
// Kaldric Stoutwhisker: wird bei einem eigenen Helden/Ally Schaden geheilt → Assault 2 in diesem Zug
FX[22090] = { on: { healed: (s, c, d, pid) => { if (d.tpid === pid && d.amt > 0) trig(s, { id: 22090, k: 'go', a: { uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) addTM(c, { k: 'assault', v: 2, turn: s.turn }); } } };
// Nur Schlüsselwörter in den Daten (Harmonize, Mend, Elusive, Protector …)
for (const id of [22092, 22095, 22117, 22155]) FX[id] = FX[id] || {};
// Thadrus: Protector (Daten); kann nicht angreifen; macht er einem Ally Schaden → diesen Ally zerstören
FX[22094] = { aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.uid },
    on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.amt > 0 && t && isAllyLike(t)) trig(s, { id: 22094, k: 'go', a: { t: t.uid } }); } }, k: { go: (s, a) => { const t = findCharacter(s, a.t); if (t) destroy(s, t); } } };
// Tyrande: Elusive (Daten); beim Eintritt beliebig viele [Alliance]-Allies aus dem Friedhof ins Deck mischen, je einer ein 0/1 Wisp; Zugende: je Wisp 1 Natur an gegnerischen Ziel-Helden und 1 heilen bei jedem eigenen Charakter
FX[22097] = fxMix(onEnter(22097, 'go'), { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) { const n = ownAllies20(s, pid, x => hasType(x, 'Wisp')).length; for (let i = 0; i < n; i++) trig(s, { id: 22097, k: 'wisp', a: { pid, uid: c.uid } }); } } },
    k: { go: (s, a) => { const l = gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && CARDS[c.id].faction === 'Alliance'); if (!l.length) return; pickN22(s, a.pid, tr('Tyrande: [Alliance]-Allies ins Deck mischen'), 'Tyrande', l, l.length, '22097:sh', a, false); },
        sh: (s, a, v) => { const p = me(s, a.pid); let n = 0; for (const u of v || []) { const l = gyCard(s, u); if (!l || gyLocked(s, l.pid)) continue; p.graveyard.splice(p.graveyard.indexOf(l.c), 1); p.deck.push(l.c.id); n++; } if (!n) return; p.deck = shuffleDeck(p.deck); tok23(s, a.pid, 'wisp', n); },
        wisp: (s, a) => { if (!findCharacter(s, a.uid)) return; mustPick(s, a.pid, tr('Tyrande: 1 Naturschaden an gegnerischen Helden'), 'Tyrande', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '22097:hit', a); },
        hit: (s, a, v) => { if (!findCharacter(s, a.uid)) return; if (v) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: v, amt: 1, dt: 'Nature' }); ownChars20(s, a.pid).forEach(c => heal(s, a.uid, c.uid, 1)); } } });
// Velkin Gray / Baru Gravehorn: Protector (Daten); beim Eintritt unter Bedingung ein 3/3 Ghoul
const ghoulIf23 = (id, cond) => ({ enter: (s, c, pid) => { if (cond(s, pid)) trig(s, { id, k: 'go', a: { pid } }); }, k: { go: (s, a) => { if (cond(s, a.pid)) yesNo(s, a.pid, tr`${CARDS[id].name}: 3/3 Ghoul ins Spiel?`, CARDS[id].name, `${id}:do`, a, true); }, do: (s, a, v) => { if (v) tok23(s, a.pid, 'ghoul'); } } });
onEvt('died', (s, d) => { if (d.snap && isAllyCard(CARDS[d.snap.id] || {})) (s.died23 || (s.died23 = {}))[d.snap.wasCtrl] = s.turn; });
FX[22098] = ghoulIf23(22098, (s, pid) => (s.died23 || {})[pid] === s.turn);
FX[22103] = ghoulIf23(22103, (s, pid) => me(s, pid).graveyard.filter(c => isAllyCard(CARDS[c.id])).length >= 3);
// Wendy Anne / Kraznix Smolderpain: beim Eintritt Delve
for (const id of [22099, 22112]) FX[id] = fxMix(onEnter(id, 'go'), { k: { go: (s, a) => delve22(s, a.pid, CARDS[id].name) } });
// Zazzo Dizzleflame: in deinem Zug [Activate] >>> anderen Ziel-Ally zerstören; wenn ja, deckt dessen Controller bis zu einem Ally auf, bringt ihn ins Spiel, Rest ins Deck mischen
FX[22100] = { powers: [actPow('zazzo', tr('Anderen Ally zerstören, Ersatz aus dem Deck'), { myTurn: true, slots: (s, pid, card, it) => [{ label: tr('Anderer Ally'), cands: targetCands(s, pid, { ally: true }).filter(u => !it || u !== it.src), harm: true }],
    resolve: (s, it) => { const t = T1(s, it); if (!t || t.uid === it.src) return; const pid = ctrlOf(s, t); if (!destroy(s, t)) return; const p = me(s, pid), seen = [];
        while (p.deck.length) { const id = p.deck.pop(); seen.push(id); if (isAllyCard(CARDS[id])) { L(s, tr`👁 ${p.hero.name} deckt auf: ${seen.map(x => CARDS[x].name).join(', ')}`, '', it.pl); fxReveal(s, pid, seen, 'Zazzo Dizzleflame'); break; } }
        if (deckRevealed(s, pid, seen, 'Zazzo Dizzleflame', { k: '22100:put', a: { pid, all: seen } })) return; FX[22100].k.put(s, { pid, all: seen, ids: seen, warpOut: [] }); } })],
    k: { put: (s, a) => { const p = me(s, a.pid), last = a.all.length - 1, hit = last >= 0 && isAllyCard(CARDS[a.all[last]]) && !a.warpOut.includes(last) ? a.all[last] : null;   // per Warp entfernte Karten fehlen
        p.deck.push(...a.all.filter((x, i) => !a.warpOut.includes(i) && !(hit && i === last))); p.deck = shuffleDeck(p.deck);
        if (hit) putIntoPlay(s, makeCardInst(hit, false, a.pid), a.pid); } } };
// Abasha Windstorm: greift sie zum ersten Mal in einem Zug an, darfst du sie bereit machen
FX[22101] = { on: { attacks: (s, c, d, pid) => { if (d.att === c.uid && d.first) trig(s, { id: 22101, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr('Abasha Windstorm: bereit machen?'), 'Abasha Windstorm', '22101:do', a, true); }, do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Elderguard Brennan: kommt mit 4 Schaden ins Spiel
FX[22105] = { entered: (s, c) => { c.damage = (c.damage || 0) + 4; } };
// Gravelord Adams: beim Spielen beliebig oft (1) zahlen, je (1) ein 3/3 Ghoul
FX[22107] = { on: { cardPlayed: (s, c, d, pid) => {} } };
onEvt('cardPlayed', (s, d) => { if (d.card && d.card.id === 22107) pushTrig(s, d.pid, 22107, [{ op: 'trig', id: 22107, k: 'pay', a: { pid: d.pid } }]); });
FX[22107].k = { pay: (s, a) => { const n = getReadyRes(me(s, a.pid)); const opts = []; for (let i = 0; i <= n; i++) opts.push({ label: tr`${i}× (1) zahlen`, v: i, ai: i }); ask(s, { pid: a.pid, prompt: tr('Gravelord Adams: Wie oft (1) zahlen?'), src: 'Gravelord Adams', opts, k: '22107:do', a }); },
    do: (s, a, v) => { if (v > 0 && payRes(me(s, a.pid), v)) tok23(s, a.pid, 'ghoul', v); } };
// Hamuul Runetotem: Assault 5, Ferocity, Protector (Daten); Zugende: Hamuul bereit machen
FX[22108] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22108, k: 'go', a: { uid: c.uid } }); } }, k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); } } };
// Horngrim: Harmonize (Daten); Gegner können ihn nicht als Ziel wählen
FX[22109] = { aura: { kw: (s, src, sp, c, k) => k === 'spellshield' && c.uid === src.uid } };
// Ian Lanstrick: schließt ein Gegner eine Quest ab → 2 Feuer an seinen Helden
FX[22110] = { on: { questDone: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 22110, k: 'go', a: { pid, uid: c.uid, opp: d.pid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid) && me(s, a.opp)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.opp).uid, amt: 2, dt: 'Fire' }); } } };
// Lazarus Marrowbane: kann deinen Helden schützen
FX[22113] = { canProtect: (s, c, def) => def.type === 'Hero' && ctrlOf(s, def) === ctrlOf(s, c) };
// Moharu the Skyseer: Kampfschaden an gegnerischem Helden → bis zu drei Allies aus der Hand ins Spiel
FX[22114] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 22114, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => { const l = me(s, a.pid).hand.filter(c => isAllyCard(c)).map(c => c.uid); if (!l.length) return;
            pickN15(s, a.pid, tr('Moharu: bis zu drei Allies aus der Hand ins Spiel'), 'Moharu the Skyseer', [...l.map(u => { const c = me(s, a.pid).hand.find(x => x.uid === u); return { label: c.name, v: u, card: c.id, ai: c.cost || 0 }; })], Math.min(3, l.length), '22114:do', a); },
        do: (s, a, v) => { const p = me(s, a.pid); for (const u of v || []) { const c = p.hand.find(x => x.uid === u); if (!c) continue; p.hand.splice(p.hand.indexOf(c), 1); evt(s, 'handLeft', { pid: p.id, uid: u }); putIntoPlay(s, c, p.id); } } } };
// Muluno Sunbreath: zu Zugbeginn heilt er bei Ziel so viel wie seine ATK
FX[22115] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22115, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { const c = findCharacter(s, a.uid); if (!c) return; const n = atkOf(s, c, {}); if (n > 0) mustPick(s, a.pid, tr`Muluno Sunbreath: ${n} heilen`, 'Muluno Sunbreath', targetCands(s, a.pid, { char: true }), '22115:do', { ...a, n }, u => healPick23(s, a.pid, u, n)); },
        do: (s, a, v) => { if (v && findCharacter(s, a.uid)) heal(s, a.uid, v, a.n); } } };
// Nox the Lifedrainer: +1/+1 je Schaden auf gegnerischen Helden
const nox23 = (s, src, sp, c) => c.uid === src.uid ? foePids(s, sp).reduce((n, i) => n + (heroOf(s, i).damage || 0), 0) : 0;
FX[22116] = { aura: { atk: nox23, hp: nox23 } };
// Shoulde the Earthshaker: eigene Allies mit Kosten 4+ haben +2/+2 und Protector
const shoulde23 = (s, src, sp, c) => isAllyLike(c) && ctrlOf(s, c) === sp && (c.cost || 0) >= 4;
FX[22118] = { aura: { atk: (s, src, sp, c) => shoulde23(s, src, sp, c) ? 2 : 0, hp: (s, src, sp, c) => shoulde23(s, src, sp, c) ? 2 : 0, kw: (s, src, sp, c, k) => k === 'protector' && shoulde23(s, src, sp, c) } };
// Sylvanas, Queen of the Forsaken: beim Eintritt beliebig viele [Horde]-Allies im Friedhof entfernen, je einer ein 1/1 Skeleton; Assault 1 je eigenem Skeleton
FX[22119] = fxMix(onEnter(22119, 'go'), { aura: { assault: (s, src, sp, c) => c.uid === src.uid ? ownAllies20(s, sp, x => hasType(x, 'Skeleton')).length : 0 },
    k: { go: (s, a) => { const l = gyCands(s, a.pid, c => isAllyCard(CARDS[c.id]) && CARDS[c.id].faction === 'Horde'); if (l.length) pickN22(s, a.pid, tr('Sylvanas: [Horde]-Allies entfernen'), 'Sylvanas, Queen of the Forsaken', l, l.length, '22119:rm', a, false); },
        rm: (s, a, v) => { let n = 0; for (const u of v || []) { if (!gyCard(s, u)) continue; gyRemove(s, u); if (!gyCard(s, u)) n++; } if (n) tok23(s, a.pid, 'skeleton', n); } } });
// Thunderpetal: Mend 1 (Daten); wird bei einem eigenen Charakter Schaden geheilt → 1 Natur an gegnerischen Ziel-Helden
FX[22121] = { on: { healed: (s, c, d, pid) => { if (d.tpid === pid && d.amt > 0) trig(s, { id: 22121, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) mustPick(s, a.pid, tr('Thunderpetal: 1 Naturschaden an gegnerischen Helden'), 'Thunderpetal', targetCands(s, a.pid, { hero: true, side: 'enemy' }), '22121:do', a); }, do: (s, a, v) => allyDmg20(s, a, v, 1, 'Nature') } };
// Tor Earthwalker: hängst du eine Fähigkeit an einen Helden oder Ally → darf zwei 1/1 Treants
FX[22122] = { on: { entersPlay: (s, c, d, pid) => { if (d.pid !== pid) return; const x = findCharacter(s, d.uid), h = x && x.type === 'Ability' && x.attachedTo && findCharacter(s, x.attachedTo); if (h && (h.type === 'Hero' || isAllyLike(h))) trig(s, { id: 22122, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Tor Earthwalker: zwei 1/1 Treants?'), 'Tor Earthwalker', '22122:do', a, true), do: (s, a, v) => { if (v) tok23(s, a.pid, 'treant', 2); } } };
// Tristani the Sunblade: Stealth (Daten); Kampfschaden an gegnerischem Helden → zufällige Handkarte aufdecken; Nahkampf in Höhe ihrer Kosten, außer der Controller wirft sie ab
FX[22123] = { on: { dmg: (s, c, d, pid) => { if (d.src === c.uid && d.combat && foeHeroHit22(s, pid, d)) trig(s, { id: 22123, k: 'go', a: { pid, uid: c.uid, opp: d.tpid } }); } },
    k: { go: (s, a) => { const o = me(s, a.opp); if (!o || !o.hand.length) return; const c = o.hand[Math.floor(Math.random() * o.hand.length)]; L(s, tr`👁 ${o.hero.name} deckt auf: ${c.name}`, '', a.pid); fxReveal(s, a.opp, c.id, 'Tristani the Sunblade');
            const n = CARDS[c.id].cost || 0; ask(s, { pid: a.opp, prompt: tr`Tristani: ${c.name} abwerfen oder ${n} Nahkampfschaden nehmen?`, src: 'Tristani the Sunblade', opts: [{ label: tr`${c.name} abwerfen`, v: 1, ai: n - cardHandValue(s, o, c) }, { label: tr`${n} Schaden nehmen`, v: 0, ai: 0 }], k: '22123:do', a: { ...a, card: c.uid, n } }); },
        do: (s, a, v) => { if (v) { EK.discardDo(s, {}, a.card); return; } if (a.n > 0 && findCharacter(s, a.uid) && me(s, a.opp)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.opp).uid, amt: a.n, dt: 'Melee' }); } } };
// Vor'zun: beim Eintritt Ziel-Ally Long-Range in diesem Zug
FX[22126] = fxMix(onEnter(22126, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr("Vor'zun: Ziel-Ally erhält Long-Range"), "Vor'zun", targetCands(s, a.pid, { ally: true }), '22126:do', a, u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === a.pid ? 2 : -2; }),
    do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'longRange', turn: s.turn }); } } });
// Witch Doctor Ka'booma: Kampfschaden an verteidigendem Helden → oberste Karte aufdecken, Schatten an deinen Helden in Höhe ihrer Kosten, dann auf die Hand
FX[22127] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero' && s.battle && s.battle.def === t.uid) trig(s, { id: 22127, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => revealTop22(s, a.pid, "Witch Doctor Ka'booma", '22127:dmg', a),
        dmg: (s, a) => { const p = me(s, a.pid), top = a.top; const n = CARDS[top].cost || 0; /* Kosten auch nach Warp; auf die Hand nur, wenn noch im Deck */ if (n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.pid).uid, amt: n, dt: 'Shadow' });
        const i = a.ids.length ? p.deck.lastIndexOf(top) : -1; if (i >= 0) { p.deck.splice(i, 1); p.hand.push(makeCardInst(top, false, a.pid)); } } } };
// Zaza'jun: beim Eintritt zwei 1/1 Treants; eigene Token-Allies haben Assault 1
FX[22128] = fxMix(enterTreants23(22128, 2), { aura: { assault: (s, src, sp, c) => isAllyLike(c) && c.isToken && ctrlOf(s, c) === sp ? 1 : 0 } });
// Brogre: in deinem Zug (2) >>> Ziel-Ogre-Ally +3 ATK in diesem Zug
FX[22129] = { powers: [{ key: 'brogre', label: tr('Ziel-Ogre +3 ATK'), cost: 2, myTurn: true, slots: slotAllyF23(tr('Ziel-Ogre-Ally'), false, c => hasType(c, 'Ogre')), resolve: (s, it) => { const t = T1(s, it); if (t) addTM(t, { k: 'atk', v: 3, turn: s.turn }); } }] };
// Dro'gash: beim Eintritt, wenn 30+ gegnerische Karten aus dem Spiel entfernt sind: Held voll heilen und gegnerischen Ziel-Helden auf 1 Gesundheit bringen (Schatten)
const drogash23 = (s, pid) => foePids(s, pid).reduce((n, i) => n + (me(s, i).removed || []).length, 0) >= 30;
FX[22132] = { enter: (s, c, pid) => { if (drogash23(s, pid)) trig(s, { id: 22132, k: 'go', a: { pid, uid: c.uid } }); },
    k: { go: (s, a) => { if (!drogash23(s, a.pid)) return; heal(s, a.uid, heroOf(s, a.pid).uid, 'all'); mustPick(s, a.pid, tr("Dro'gash: gegnerischer Held"), "Dro'gash", targetCands(s, a.pid, { hero: true, side: 'enemy' }), '22132:do', a); },
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const n = Math.max(0, hpOf(s, t) - (t.damage || 0) - 1); if (n > 0 && findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: v, amt: n, dt: 'Shadow' }); } } };
// Grag'tok: Ally mit 6+ ATK kommt unter deiner Kontrolle ins Spiel → 1 Feuer an jeden Gegner
FX[22133] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && atkOf(s, a, {}) >= 6) trig(s, { id: 22133, k: 'go', a: { pid, uid: c.uid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) opposingChars(s, a.pid).forEach(c => dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: c.uid, amt: 1, dt: 'Fire' })); } } };
// High Warlord Zogar: nur spielbar mit eigenem Ogre-Helden oder -Ally
FX[22135] = { canPlay: (s, pid) => ownChars20(s, pid, c => hasType(c, 'Ogre')).length > 0 || tr('Du brauchst einen Ogre') };
// Krogar the Colossal: Conspicuous (Daten); Empower Monster: darf "ME BIGGEST!" rufen – dann machen er und ein gegnerischer Ziel-Ally einander Nahkampfschaden in Höhe ihrer ATK
FX[22136] = empower22(22136, 'Monster', (s, a) => mayPick(s, a.pid, tr('Krogar: "ME BIGGEST!" rufen und mit gegnerischem Ally kämpfen?'), 'Krogar the Colossal', targetCands(s, a.pid, { ally: true, side: 'enemy' }), '22136:do', a));
FX[22136].k.do = (s, a, v) => { const k = findCharacter(s, a.uid), t = v && findCharacter(s, v); if (!k || !t || !empowerOk22(s, a.pid, 'Monster', a.uid)) return; L(s, tr('Krogar: „ME BIGGEST!“'), '', a.pid);
    const ka = atkOf(s, k, {}), ta = atkOf(s, t, {}); if (ka > 0) dealDamage(s, { src: k.uid, srcPl: a.pid, tgt: t.uid, amt: ka, dt: 'Melee' }); if (ta > 0) dealDamage(s, { src: t.uid, srcPl: ctrlOf(s, t), tgt: k.uid, amt: ta, dt: 'Melee' }); };
// Krum'shal: Empower Monster: Ziel +3 ATK und Smash in diesem Zug
FX[22137] = empower22(22137, 'Monster', (s, a) => mustPick(s, a.pid, tr("Krum'shal: Ziel +3 ATK und Smash"), "Krum'shal", targetCands(s, a.pid, { char: true }), '22137:do', a, u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === a.pid ? 3 : -3; }));
FX[22137].k.do = (s, a, v) => { const t = v && findCharacter(s, v); if (t && empowerOk22(s, a.pid, 'Monster', a.uid)) { addTM(t, { k: 'atk', v: 3, turn: s.turn }); addTM(t, { k: 'smash', turn: s.turn }); } };
// Throk the Conqueror: kann nur angreifen, wenn du einen anderen Ally mit 6+ ATK kontrollierst
FX[22138] = { aura: { kw: (s, src, sp, c, k) => k === 'cantAttack' && c.uid === src.uid && !atk6_23(s, sp, src.uid).length } };
// Torr'nag: Enrage, Smash (Daten)
FX[22139] = enrage22(22139);
// Jadefire Felsworn / Hellcaller: 5 / 4 Schatten an gegnerischen Ziel-Helden, außer dessen Controller zerstört einen eigenen Ally / wirft eine Karte ab
const jadefire23 = (id, n, kind) => fxMix(onEnter(id, 'go'), { k: { go: (s, a) => mustPick(s, a.pid, tr`${CARDS[id].name}: gegnerischer Ziel-Held`, CARDS[id].name, targetCands(s, a.pid, { hero: true, side: 'enemy' }), `${id}:opp`, a),
    opp: (s, a, v) => { const t = v && findCharacter(s, v); if (!t) return; const o = ctrlOf(s, t), p = me(s, o); const l = kind === 'ally' ? ownAllies20(s, o) : p.hand;
        const opts = l.map(c => ({ label: kind === 'ally' ? tr`${c.name} zerstören` : tr`${c.name} abwerfen`, v: c.uid, ai: n * 1.5 - (kind === 'ally' ? cardValue(s, c) : cardHandValue(s, p, c)) })); opts.push({ label: tr`${n} Schattenschaden nehmen`, v: 0, ai: 0 });
        ask(s, { pid: o, prompt: tr`${CARDS[id].name}: ${n} Schaden nehmen oder ${kind === 'ally' ? tr('einen eigenen Ally zerstören') : tr('eine Karte abwerfen')}?`, src: CARDS[id].name, opts, k: `${id}:do`, a: { ...a, t: v } }); },
    do: (s, a, v) => { if (v) { if (kind === 'ally') { const c = findCharacter(s, v); if (c) destroy(s, c); } else EK.discardDo(s, {}, v); return; } if (findCharacter(s, a.uid)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: a.t, amt: n, dt: 'Shadow' }); } } });
FX[22141] = jadefire23(22141, 5, 'ally');
FX[22142] = jadefire23(22142, 4, 'card');
// Jadefire Rogue: solange ein gegnerischer Held 15+ Schaden hat, können gegnerische Allies nicht schützen und verlieren Elusive
FX[22143] = { aura: { kw: (s, src, sp, c, k) => k === 'cantProtect' && isAllyLike(c) && isFoePid(s, sp, ctrlOf(s, c)) && foeHurt15_23(s, sp), kwLose: (s, src, sp, c, k) => k === 'elusive' && isAllyLike(c) && isFoePid(s, sp, ctrlOf(s, c)) && foeHurt15_23(s, sp) } };
// Jadefire Satyr: Assault 2, solange ein gegnerischer Held 15+ Schaden hat
FX[22144] = { aura: { assault: (s, src, sp, c) => c.uid === src.uid && foeHurt15_23(s, sp) ? 2 : 0 } };
// Jadefire Scout / Trickster: greifen nur Helden an (ATTACK_FILTER oben)
FX[22145] = FX[22145] || {}; FX[22146] = FX[22146] || {};
// Prince Xavalis: Zugende, wenn ein gegnerischer Held 15+ Schaden hat → 1/1 Terror Fiend: "Kampfschaden an einem Helden → diesen Helden zerstören"
FX[22147] = { on: { endOfTurn: (s, c, d, pid) => { if (d.pid === pid && foeHurt15_23(s, pid)) trig(s, { id: 22147, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok23(s, a.pid, 'fiend') } };
CARDS[22506].text = 'When this ally deals combat damage to a hero, destroy that hero.';
FX[22506] = { on: { dmg: (s, c, d, pid) => { const t = findCharacter(s, d.tgt); if (d.src === c.uid && d.combat && d.amt > 0 && t && t.type === 'Hero') trig(s, { id: 22506, k: 'go', a: { t: t.uid } }); } },
    k: { go: (s, a) => { const t = findCharacter(s, a.t); if (t) destroy(s, t); } } };
// Vylokx: beim Eintritt 2 Schatten an jeden Nicht-Demon-, Nicht-Monster-Charakter; andere eigene Demon- und Monster-Allies +2/+2
const vyl23 = (s, src, sp, c) => c.uid !== src.uid && isAllyLike(c) && ctrlOf(s, c) === sp && (hasType(c, 'Demon') || isMonster22(c)) ? 2 : 0;
FX[22148] = fxMix(onEnter(22148, 'go'), { aura: { atk: vyl23, hp: vyl23 },
    k: { go: (s, a) => { if (findCharacter(s, a.uid)) allPl(s).flatMap(p => [p.hero, ...alliesOf(p)]).filter(c => !hasType(c, 'Demon') && !isMonster22(c)).forEach(c => dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: c.uid, amt: 2, dt: 'Shadow' })); } } });
// Bubblesmash / Gutfin / King Bagurgle: Murloc-Auren
FX[22150] = { aura: { kw: (s, src, sp, c, k) => k === 'smash' && isMurloc22(c) && ctrlOf(s, c) === sp } };
FX[22151] = { aura: { hp: murlocAura22(1) } };
FX[22152] = { aura: { atk: murlocAura22(2), hp: murlocAura22(2) }, on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22152, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok23(s, a.pid, 'murloc') } };
// Splashtooth: Murloc kommt ins Spiel → darf Delve
FX[22153] = fxMix(murlocEnters22(22153, 'go'), { k: { go: (s, a) => yesNo(s, a.pid, tr('Splashtooth: Delve?'), 'Splashtooth', '22153:do', a, true), do: (s, a, v) => { if (v) delve22(s, a.pid, 'Splashtooth'); } } });
// Keeper Sharus: Elusive (Daten); Harmonize, solange du ein anderes Monster kontrollierst
FX[22156] = { aura: { kw: (s, src, sp, c, k) => k === 'harmonize' && c.uid === src.uid && ownMonsters22(s, sp, src.uid).length > 0 } };
// Remulos: Harmonize (Daten); er oder ein anderer Ally mit Kosten 4+ kommt unter deiner Kontrolle ins Spiel → darf ein 1/1 Treant
FX[22157] = { on: { allyEnters: (s, c, d, pid) => { const a = findCharacter(s, d.uid); if (d.pid === pid && a && (a.cost || 0) >= 4) trig(s, { id: 22157, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => yesNo(s, a.pid, tr('Remulos: 1/1 Treant?'), 'Remulos, Son of Cenarius', '22157:do', a, true), do: (s, a, v) => { if (v) tok23(s, a.pid, 'treant'); } } };
// Ashroot: Protector (Daten); erhält er als Verteidiger Kampfschaden → 1/1 Treant
FX[22158] = { on: { dmg: (s, c, d, pid) => { if (d.tgt === c.uid && d.combat && d.amt > 0 && s.battle && s.battle.def === c.uid) trig(s, { id: 22158, k: 'go', a: { pid } }); } }, k: { go: (s, a) => tok23(s, a.pid, 'treant') } };
// Stonebranch: beim Eintritt zwei 1/1 Treants; eigene Token-Allies haben Ferocity
FX[22159] = fxMix(enterTreants23(22159, 2), { aura: { kw: (s, src, sp, c, k) => k === 'ferocity' && isAllyLike(c) && c.isToken && ctrlOf(s, c) === sp } });
// High Prophet Barim: andere eigene Allies +ATK = Barims ATK und +Health = Barims Health
let BARIM23 = 0;
FX[22160] = { aura: { atk: (s, src, sp, c) => { if (c.uid === src.uid || !isAllyLike(c) || ctrlOf(s, c) !== sp || BARIM23) return 0; BARIM23++; try { return atkOf(s, src, {}); } finally { BARIM23--; } },
    hp: (s, src, sp, c) => { if (c.uid === src.uid || !isAllyLike(c) || ctrlOf(s, c) !== sp || BARIM23) return 0; BARIM23++; try { return hpOf(s, src); } finally { BARIM23--; } } } };
// Aessina: Elusive (Daten); andere eigene Monster-Helden und -Allies +10 Health
FX[22162] = { aura: { hp: (s, src, sp, c) => c.uid !== src.uid && (c.type === 'Hero' || isAllyLike(c)) && ctrlOf(s, c) === sp && isMonster22(c) ? 10 : 0 } };
// Gronn Skullcracker: Monster Hero Required (Daten); aus der Starthand aufdecken → dein Held +3 ATK in deinem ersten Zug; Smash (Daten); +6 ATK je Ogre-Held und -Ally
FX[22163] = { aura: { atk: (s, src, sp, c) => c.uid === src.uid ? 6 * ownChars20(s, sp, x => hasType(x, 'Ogre')).length : 0 } };
onEvt('startOfTurn', (s, d) => { const p = me(s, d.pid); if (!p || p.firstTurn23 !== undefined) return; p.firstTurn23 = s.turn; if (p.hand.some(c => c.id === 22163)) pushTrig(s, p.id, 22163, [{ op: 'trig', id: 22163, k: 'reveal', a: { pid: p.id } }]); });
FX[22163].k = { reveal: (s, a) => yesNo(s, a.pid, tr('Gronn Skullcracker aus der Starthand aufdecken (+3 ATK in deinem ersten Zug)?'), 'Gronn Skullcracker', '22163:do', a, true),
    do: (s, a, v) => { const p = me(s, a.pid); if (!v || !p.hand.some(c => c.id === 22163)) return; fxReveal(s, a.pid, 22163, 'Gronn Skullcracker'); addTM(p.hero, { k: 'atk', v: 3, turn: s.turn }); } };
// Harpy Matriarch: Empower Monster: Ziel-Spieler wählt eine eigene Fähigkeit und zerstört sie
FX[22164] = empower22(22164, 'Monster', (s, a) => ask(s, { pid: a.pid, prompt: tr('Harpy Matriarch: Ziel-Spieler'), src: 'Harpy Matriarch', opts: allPl(s).filter(p => !p.out).map(p => ({ label: p.hero.name, v: p.id, ai: isFoePid(s, a.pid, p.id) ? 3 : -3 })), k: '22164:pl', a }));
FX[22164].k.pl = (s, a, v) => { const l = (me(s, v).ongoing || []).filter(o => o.type === 'Ability' && ctrlOf(s, o) === v); if (!l.length || !empowerOk22(s, a.pid, 'Monster', a.uid)) return;
    mustPick(s, v, tr('Harpy Matriarch: eine eigene Fähigkeit zerstören'), 'Harpy Matriarch', l.map(c => c.uid), '22164:do', a, u => -cardValue(s, findCharacter(s, u))); };
FX[22164].k.do = (s, a, v) => { const c = v && findCharacter(s, v); if (c) destroy(s, c); };
// Vicious Grell: würde er im Zug eines Gegners zerstört, darfst du (1) zahlen – dann stattdessen auf die Hand
LEAVE_BLOCK.push((s, c, dest, info) => { if (c.id !== 22165 || !info.destroyed || info.grell23 || !active(s, c)) return false; const pid = ctrlOf(s, c); if (!isFoePid(s, pid, s.activePlayer) || getReadyRes(me(s, pid)) < 1) return false;
    q(s, { op: 'call', k: 'E:grell23', a: { pid, uid: c.uid, info } }); return true; });
EK.grell23 = (s, a) => { if (!findCharacter(s, a.uid)) return; yesNo(s, a.pid, tr('Vicious Grell: (1) zahlen und auf die Hand statt zerstört?'), 'Vicious Grell', 'E:grell23Do', a, true); };
EK.grell23Do = (s, a, v) => { const c = findCharacter(s, a.uid); if (!c) return; if (v && payRes(me(s, a.pid), 1)) { bounce(s, c); return; } leavePlay(s, c, 'graveyard', { ...a.info, grell23: true }); };
// Corrupted Hippogryph: Gegner zahlen (1) mehr für Quests; legt ein Gegner eine Ressource offen → 3 Natur an seinen Helden
QUEST_COST_MODS.push((s, p, card) => -allPl(s).filter(x => isFoePid(s, x.id, p.id)).reduce((n, x) => n + alliesOf(x).filter(a => a.id === 22166 && active(s, a) && ctrlOf(s, a) === x.id).length, 0));
FX[22166] = { on: { resFaceUp: (s, c, d, pid) => { if (isFoePid(s, pid, d.pid)) trig(s, { id: 22166, k: 'go', a: { pid, uid: c.uid, opp: d.pid } }); } },
    k: { go: (s, a) => { if (findCharacter(s, a.uid) && me(s, a.opp)) dealDamage(s, { src: a.uid, srcPl: a.pid, tgt: heroOf(s, a.opp).uid, amt: 3, dt: 'Nature' }); } } };
// Farseer Nobundo: zu Zugbeginn raten, ob deine oberste Karte mehr oder weniger kostet als die des Ziel-Gegners; beide aufdecken; richtig → ziehen
FX[22167] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22167, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => pickOpp22(s, a.pid, 'Farseer Nobundo', '22167:opp', a),
        opp: (s, a, v) => { const o = v && me(s, v), p = me(s, a.pid); if (!o || !o.deck.length || !p.deck.length) return; const oc = CARDS[o.deck[o.deck.length - 1]].cost || 0;
            ask(s, { pid: a.pid, prompt: tr`Farseer Nobundo: Kostet deine oberste Karte mehr oder weniger als die von ${o.hero.name} (${oc})?`, src: 'Farseer Nobundo', opts: [{ label: tr('Mehr'), v: 'hi', ai: oc < 3 ? 2 : 0 }, { label: tr('Weniger'), v: 'lo', ai: oc >= 3 ? 2 : 0 }], k: '22167:do', a: { ...a, opp: v } }); },
        do: (s, a, v) => { const o = me(s, a.opp), p = me(s, a.pid); if (!o.deck.length || !p.deck.length) return; const mt = p.deck[p.deck.length - 1], ot = o.deck[o.deck.length - 1];
            L(s, tr`👁 Farseer Nobundo: ${CARDS[mt].name} gegen ${CARDS[ot].name}`, '', a.pid); fxReveal(s, a.pid, [mt, ot], 'Farseer Nobundo');
            const b = { pid: a.pid, opp: a.opp, v, mt, ot }; if (deckRevealedTop(s, a.pid, 1, 'Farseer Nobundo', { k: '22167:rev2', a: b })) return; FX[22167].k.rev2(s, b); },   // beide decken auf: Warp je Deckbesitzer
        rev2: (s, a) => { if (deckRevealedTop(s, a.opp, 1, 'Farseer Nobundo', { k: '22167:chk', a: { pid: a.pid, v: a.v, mt: a.mt, ot: a.ot } })) return; FX[22167].k.chk(s, a); },
        chk: (s, a) => { const p = me(s, a.pid), v = a.v, m = CARDS[a.mt].cost || 0, n = CARDS[a.ot].cost || 0;   // Kosten der aufgedeckten Karten (auch nach Warp)
            if ((v === 'hi' && m > n) || (v === 'lo' && m < n)) drawCards(s, p, 1); } } };
TOP_VISIBLE.push((s, p, viewer) => viewer !== undefined && isFoePid(s, viewer, p.id) && me(s, viewer).allies.some(a => a.id === 22167 && active(s, a) && ctrlOf(s, a) === viewer));   // Nobundo: gegnerische oberste Karte jederzeit ansehen
// Hyjal Stag: diesen Ally zerstören, einen bereiten eigenen Monster-Helden oder -Ally erschöpfen >>> dieser Ally heilt 4 bei jenem Charakter
FX[22168] = { powers: [{ key: 'stag', label: tr('Monster erschöpfen, 4 heilen'), canUse: (s, pid) => ownMonsters22(s, pid).some(c => !c.exhausted && !cantExhaust(s, c)) || tr('Kein bereites Monster'),
    payExtra: (s, it, src) => ask(s, { pid: it.pl, prompt: tr('Hyjal Stag: Welches Monster erschöpfen?'), src: 'Hyjal Stag', opts: ownMonsters22(s, it.pl).filter(c => !c.exhausted && !cantExhaust(s, c)).map(c => ({ label: c.name, v: c.uid, ai: c.damage || 0 })), k: '22168:pay', a: { src: src.uid } }),
    resolve: (s, it) => { const t = it.extra.stag23 && findCharacter(s, it.extra.stag23); if (t) heal(s, it.src, t.uid, 4); } }],
    k: { pay: (s, a, v) => { const it = s.chainPrep, c = v && findCharacter(s, v), self = findCharacter(s, a.src); if (!it || !c) return abortPrep(s, tr('Kein Monster')); exhaust(s, c); it.extra.stag23 = v; if (self) destroy(s, self, { cause: 'cost' }); finishPrep(s); } } };
// Muln Earthfury: Harmonize, Protector (Daten); beim Eintritt so viele Karten aufdecken wie eigene Karten mit Harmonize; Allies mit Kosten 4+ auf die Hand, Rest unter das Deck
FX[22169] = fxMix(onEnter(22169, 'go'), { k: { go: (s, a) => { const p = me(s, a.pid); let ids = a.ids;   // a.ids: nach Warp übrige Karten
    if (!ids) { const n = Math.min(harmonizeN23(s, a.pid), p.deck.length); if (!n) return; ids = p.deck.splice(p.deck.length - n, n).reverse();
        L(s, tr`👁 ${p.hero.name} deckt auf: ${ids.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, a.pid, ids, 'Muln Earthfury');
        if (deckRevealed(s, a.pid, ids, 'Muln Earthfury', { k: '22169:go', a })) return; }
    const ok = id => isAllyCard(CARDS[id]) && (CARDS[id].cost || 0) >= 4; p.deck.unshift(...ids.filter(id => !ok(id)).reverse()); for (const id of ids.filter(ok)) p.hand.push(makeCardInst(id, false, a.pid)); } } });
for (let id = 22073; id <= 22169; id++) if (FX[id] && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Nachträge Fähigkeiten (22016, 22018, 22019)
// Wild Cascade: "Ongoing: At the start of your turn, put a token copy of each token ally you control into play."
const copyTok23 = (s, pid, t) => makeToken(s, t.id, pid, { name: t.name, allyClass: t.allyClass, allyTypes: t.allyTypes ? [...t.allyTypes] : t.allyTypes, race: t.race, monster: t.monster });
FX[22016] = { on: { startOfTurn: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22016, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => ownAllies20(s, a.pid, t => t.isToken).forEach(t => copyTok23(s, a.pid, t)) } };
// Quick Trap: Trap; 3 Nahkampfschaden an angreifenden Ziel-Ally
FX[22018] = { alt: TRAP, slots: (s, pid) => [{ label: tr('Angreifender Ally'), cands: targetCands(s, pid, { ally: true, filter: c => isAttackerNow(s, c) }), harm: true }],
    resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, 3, 'Melee'); } };
// Sniper Training: an Ziel-Held; Ongoing: (1) >>> wird der angehängte Held in diesem Zug das nächste Mal von genau 1 Schaden getroffen, sind es 5 (Ersatzeffekt)
FX[22019] = { slots: tgtHero16(tr('Ziel-Held'), true), resolve: attachTo16,
    powers: [{ key: 'snipe', label: tr('Nächster 1 Schaden am angehängten Helden wird 5'), cost: 1, canUse: (s, pid, c) => !c || !!c.attachedTo || tr('Nicht angehängt'),
        aiSkip: (s, pid, c) => !c || !c.attachedTo || ctrlOf(s, findCharacter(s, c.attachedTo)) === pid,
        resolve: (s, it, src) => { if (src && src.attachedTo) addPE(s, it.pl, { k: 'snip23', h: src.attachedTo }); } }] };
DMG_FINAL.push((s, o, t, src, amt) => { if (amt !== 1 || !s.pe) return amt; const m = pes(s, null, 'snip23').find(x => !x.used && x.h === t.uid); if (!m) return amt;
    m.used = true; L(s, tr`Sniper Training: ${t.name} erhält 5 statt 1 Schaden.`, '', m.pid); return 5; });
for (const id of [22016, 22018, 22019]) if (FX[id]) delete CARD_ISSUES[id];

// ---------------------------------------------------------------- Ausrüstung (22170–22190)
// Belt of Absolute Zero: eigene Waffen +1 ATK
FX[22170] = { aura: { watk: (s, src, sp, w) => ctrlOf(s, w) === sp ? 1 : 0 } };
// Crown of the Ogre King: eigene Helden und Allies mit Smash haben Assault 3
FX[22171] = { aura: { assault: (s, src, sp, c) => ctrlOf(s, c) === sp && (c.type === 'Hero' || isAllyLike(c)) && kwHas(s, c, 'smash') ? 3 : 0 } };
// Gravitational Pull: beim Eintritt beliebig viele Ausrüstungen aus der Hand aufdecken → je ein +1 [DEF]-Zähler (CR 710.1a)
const gravEq23 = (s, pid, it, shown) => me(s, pid).hand.filter(c => isEquip(CARDS[c.id] || c) && c.uid !== (it.card || {}).uid && !shown.includes(c.uid));
FX[22172] = { asEnters: (s, it) => q(s, { op: 'call', k: '22172:pick', a: { it, shown: [] } }),
    k: { pick: (s, a) => { const l = gravEq23(s, a.it.pl, a.it, a.shown); if (!l.length) { q(s, { op: 'call', k: '22172:done', a }); return; }
            const opts = l.map(c => ({ label: c.name, v: c.uid, card: c.id, ai: 1 })); opts.push({ label: tr('Fertig'), v: 0, ai: 0 });
            ask(s, { pid: a.it.pl, prompt: tr`Gravitational Pull: Ausrüstung aufdecken (${a.shown.length} aufgedeckt)`, src: 'Gravitational Pull', opts, k: '22172:add', a, auto: false }); },
        add: (s, a, v) => { if (!v) { q(s, { op: 'call', k: '22172:done', a }); return; } const c = me(s, a.it.pl).hand.find(x => x.uid === v);
            if (c) { L(s, tr`👁 Gravitational Pull: ${c.name}`, '', a.it.pl); fxReveal(s, a.it.pl, c.id, 'Gravitational Pull'); } q(s, { op: 'call', k: '22172:pick', a: { ...a, shown: [...a.shown, v] } }); },
        done: (s, a) => { const n = a.shown.length; q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: n ? { counters: { ...((a.it.card || {}).counters || {}), def: n } } : {} } }); } } };
// Power Generator Hood: beim Eintritt Delve
FX[22173] = { enter: (s, c, pid) => trig(s, { id: 22173, k: 'go', a: { pid } }), k: { go: (s, a) => delve22(s, a.pid, 'Power Generator Hood') } };
// Spaulders of the Scarred Lady: Held Assault 2 je eigenem Ally mit 6+ ATK
FX[22174] = { aura: { assault: (s, src, sp, c) => c.uid === heroOf(s, sp).uid ? 2 * atk6_23(s, sp).length : 0 } };
// Magical Ogre Idol: kommt erschöpft ins Spiel; in deinem Zug [Activate], zerstören >>> dein Held wird in diesem Zug ein Ogre-Monster-Held mit +6 ATK und Smash
FX[22175] = { entersExhausted: true, powers: [actPow('idol', tr('Held wird Ogre-Monster mit +6 ATK und Smash'), { myTurn: true, selfCost: selfDestroyCost,
    aiSkip: (s, pid) => !!heroOf(s, pid).exhausted,
    resolve: (s, it) => { const h = heroOf(s, it.pl); for (const m of [{ k: 'monster' }, { k: 'addType', t: 'Ogre' }, { k: 'atk', v: 6 }, { k: 'smash' }]) addTM(h, { ...m, turn: s.turn }); L(s, tr`${h.name} ist in diesem Zug ein Ogre-Monster.`, '', it.pl); } })] };
// Miniature Voodoo Mask: beim Eintritt Fähigkeit oder Ausrüstung mit Kosten ≤ 3 benennen; gegnerische Karten im Spiel mit diesem Namen verlieren ihre Kräfte und können keine haben
FX[22176] = { asEnters: (s, it) => ask(s, { pid: it.pl, prompt: tr('Miniature Voodoo Mask: Fähigkeit oder Ausrüstung (Kosten ≤ 3) benennen'), src: 'Miniature Voodoo Mask',
        opts: nameOptions(s, it.pl, c => (c.type === 'Ability' || isEquip(c)) && (c.cost || 0) <= 3), k: '22176:nm', a: { it } }),
    k: { nm: (s, a, v) => { if (v) L(s, tr`Miniature Voodoo Mask: ${v}`, '', a.it.pl); q(s, { op: 'call', k: 'E:asEntered', a: { it: a.it, set: { vood23: v } } }); } } };
let VOOD23 = false;
NO_POWERS.push((s, c) => { if (VOOD23 || !c || c.type === 'Hero') return false; VOOD23 = true;
    try { const pid = ctrlOf(s, c); return !!pid && allPl(s).some(p => isFoePid(s, p.id, pid) && p.hero.armors.some(m => m.id === 22176 && m.vood23 === c.name)); } finally { VOOD23 = false; } });
// Vial of Stolen Memories: beim Eintritt drei Karten mit verschiedenen Namen suchen, aufdecken, verdeckt entfernen;
// [Activate], Karte benennen >>> zufällige so entfernte Karte ansehen; hat sie den Namen, darfst du sie aufdecken und auf die Hand nehmen
const vialCards23 = (s, c) => { const p = me(s, ctrlOf(s, c)); return p ? (c.vial23 || []).map(u => (p.removed || []).find(x => x.uid === u)).filter(Boolean) : []; };
FX[22177] = { enter: (s, c, pid) => trig(s, { id: 22177, k: 'pick', a: { pid, uid: c.uid, ids: [] } }),
    powers: [actPow('vial', tr('Karte benennen: zufällige entfernte Karte ansehen'), { canUse: (s, pid, c) => !c || vialCards23(s, c).length > 0 || tr('Keine entfernte Karte'),
        payExtra: (s, it, src) => { const names = [...new Set(vialCards23(s, src).map(x => x.name))];
            ask(s, { pid: it.pl, prompt: tr('Vial of Stolen Memories: Karte benennen'), src: 'Vial of Stolen Memories', opts: names.map(n => ({ label: n, v: n, ai: 1 })), k: '22177:nm', a: {} }); },
        resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); const l = c ? vialCards23(s, c) : []; if (!l.length) return; const x = l[Math.floor(Math.random() * l.length)];
            s._hidden = true; L(s, tr`Vial of Stolen Memories: ${it.vialName23 || '?'} benannt.`, '', it.pl);
            if (x.name === it.vialName23) yesNo(s, it.pl, tr`Vial of Stolen Memories: ${x.name} aufdecken und auf die Hand nehmen?`, 'Vial of Stolen Memories', '22177:take', { pid: it.pl, uid: x.uid, v: c.uid }, true); } })],
    k: { pick: (s, a) => { const p = me(s, a.pid), names = a.ids.map(id => CARDS[id].name); const opts = [...new Set(p.deck)].filter(id => !names.includes(CARDS[id].name))
                .filter((id, i, arr) => arr.findIndex(j => CARDS[j].name === CARDS[id].name) === i).map(id => ({ label: CARDS[id].name, v: id, card: id, ai: (CARDS[id].cost || 0) }));
            s._hidden = true; if (a.ids.length >= 3 || !opts.length) { q(s, { op: 'call', k: '22177:rm', a }); return; }
            opts.push({ label: tr('Nichts (mehr) nehmen'), v: 0, ai: -1 });
            ask(s, { pid: a.pid, prompt: tr`Vial of Stolen Memories: Karte mit anderem Namen wählen (${a.ids.length + 1}/3)`, src: 'Vial of Stolen Memories', opts, k: '22177:add', a, auto: false }); },
        add: (s, a, v) => q(s, { op: 'call', k: v ? '22177:pick' : '22177:rm', a: v ? { ...a, ids: [...a.ids, v] } : a }),
        rm: (s, a) => { const p = me(s, a.pid), got = [];
            for (const id of a.ids) { const i = p.deck.lastIndexOf(id); if (i < 0) continue; p.deck.splice(i, 1); got.push(id); }
            if (got.length) { L(s, tr`👁 Vial of Stolen Memories: ${got.map(id => CARDS[id].name).join(', ')}`, '', a.pid); fxReveal(s, a.pid, got, 'Vial of Stolen Memories'); }
            if (deckRevealed(s, a.pid, got, 'Vial of Stolen Memories', { k: '22177:rm2', a: { pid: a.pid, uid: a.uid } })) return;   // "reveal them": Warp (Reign of Fire)
            FX[22177].k.rm2(s, { pid: a.pid, uid: a.uid, ids: got }); },
        rm2: (s, a) => { const p = me(s, a.pid), c = findCharacter(s, a.uid), l = [];
            for (const id of a.ids) { const x = makeCardInst(id, false, a.pid); x.faceDown = true; (p.removed = p.removed || []).push(x); l.push(x.uid); }
            shuffleInPlace(p); if (c) c.vial23 = l; },
        nm: (s, a, v) => { const it = s.chainPrep; if (!it) return; it.vialName23 = v; finishPrep(s); },
        take: (s, a, v) => { if (!v) return; const p = me(s, a.pid), i = (p.removed || []).findIndex(x => x.uid === a.uid); if (i < 0) return; const x = p.removed.splice(i, 1)[0]; delete x.faceDown;
            L(s, tr`👁 Vial of Stolen Memories: ${x.name} auf die Hand`, '', a.pid); fxReveal(s, a.pid, x.id, 'Vial of Stolen Memories'); p.hand.push(makeCardInst(x.id, false, a.pid));
            const v2 = findCharacter(s, a.v); if (v2) v2.vial23 = (v2.vial23 || []).filter(u => u !== a.uid); } } };
// Brainsplinter: Dual Wield; beim Zuschlagen hat ein Ziel-Ally in diesem Zug Stealth
FX[22178] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid },
    on: { strike: (s, c, d, pid) => { if (d.pid === pid && d.weapon === c.uid) trig(s, { id: 22178, k: 'go', a: { pid } }); } },
    k: { go: (s, a) => mustPick(s, a.pid, tr('Brainsplinter: Ziel-Ally erhält Stealth'), 'Brainsplinter', targetCands(s, a.pid, { ally: true }), '22178:do', a, u => ctrlOf(s, findCharacter(s, u)) === a.pid ? 2 : -2),
        do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'stealth', turn: s.turn }); } } };
// Branch of Nordrassil: ziehst du eine Karte, darfst du einen 1/1-Treant ins Spiel bringen
FX[22179] = { on: { drew: (s, c, d, pid) => { if (d.pid === pid) trig(s, { id: 22179, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Branch of Nordrassil: 1/1-Treant ins Spiel bringen?'), 'Branch of Nordrassil', '22179:do', a, true), do: (s, a, v) => { if (v) tok23(s, a.pid, 'treant'); } } };
// Dragonwrath, Tarecgosa's Rest: beim Eintritt oder wenn du eine Fähigkeit spielst, darfst du einen 5/5-Blue-Dragonkin ins Spiel bringen
FX[22180] = { enter: (s, c, pid) => trig(s, { id: 22180, k: 'ask', a: { pid } }),
    on: { cardPlayed: (s, c, d, pid) => { if (d.pid === pid && d.card && (CARDS[d.card.id] || d.card).type === 'Ability') trig(s, { id: 22180, k: 'ask', a: { pid } }); } },
    k: { ask: (s, a) => yesNo(s, a.pid, tr('Dragonwrath: 5/5-Blue-Dragonkin ins Spiel bringen?'), "Dragonwrath, Tarecgosa's Rest", '22180:do', a, true), do: (s, a, v) => { if (v) tok23(s, a.pid, 'blueDragon'); } } };
// Gurubashi Punisher: Zuschlagen (6) billiger, solange du einen Ally mit 6+ ATK kontrollierst
FX[22181] = { aura: { strike: (s, src, sp, pid, w) => pid === sp && w && w.uid === src.uid && atk6_23(s, sp).length ? -6 : 0 } };
// Irontree Knives: kommt erschöpft ins Spiel; Thrown (cardfx10.js)
FX[22182] = { entersExhausted: true, thrown: true, strikeLR: true };
// Legacy of Arlokk: in deinem Zug (2)/(8), [Activate], Held erschöpfen >>> 1 Feuer an Ziel-Ally / 4 Feuer an Ziel-Helden
const arlokk23 = (key, label, cost, slots, n) => actPow(key, label, { cost, myTurn: true, exhaustHero: true, canUse: (s, pid) => (!heroOf(s, pid).exhausted && !cantExhaust(s, heroOf(s, pid))) || tr('Dein Held ist erschöpft'),
    slots, resolve: (s, it) => { const t = T(it)[0]; if (t) heroDmg(s, it.pl, t, n, 'Fire'); } });
FX[22183] = { powers: [arlokk23('arlokk1', tr('1 Feuerschaden an Ziel-Ally'), 2, slotAlly(tr('Ziel-Ally'), true), 1), arlokk23('arlokk4', tr('4 Feuerschaden an Ziel-Held'), 8, tgtHero16(tr('Ziel-Held'), true), 4)] };
// Lumbering Ogre Axe / Reclaimed Ashkandi: dein Held hat Smash
const heroKw23 = kw => ({ kw: (s, src, sp, c, k) => k === kw && c.uid === heroOf(s, sp).uid });
FX[22184] = { aura: heroKw23('smash') };
// Maimgor's Bite: Dual Wield; ATK dieser und anderer eigener Waffen verdoppeln (jede Kopie verdoppelt erneut, CR 716.1e)
FX[22185] = { aura: { kw: (s, src, sp, c, k) => k === 'dualWield' && c.uid === heroOf(s, sp).uid } };
WATK_MULT.push((s, w) => { const pid = ctrlOf(s, w); if (!pid) return 1; const n = me(s, pid).hero.weapons.filter(x => x.id === 22185 && active(s, x)).length; return n ? 2 ** n : 1; });
// Mandokir's Tribute: Long-Range (gedruckt "Longe-Range", engine.js weaponPrintedLR); +3 ATK je eigenem Pet
FX[22187] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid ? 3 * ownAllies20(s, sp, c => hasType(c, 'Pet')).length : 0 } };
// Reclaimed Ashkandi: nur spielbar mit drei oder mehr eigenen Ausrüstungen; Held hat Smash
FX[22188] = { canPlay: (s, pid) => { const h = heroOf(s, pid); return h.weapons.length + h.armors.length >= 3 || tr('Du brauchst drei Ausrüstungen'); }, aura: heroKw23('smash') };
// Skullstealer Greataxe: +1 ATK je eigenem Monster-Held und -Ally
FX[22189] = { aura: { watk: (s, src, sp, w) => w.uid === src.uid ? ownMonsters22(s, sp).length : 0 } };
// Sulfuras, the Extinguished Hand: fügt ein eigener Ally in deinem Zug Schaden zu, darfst du je Schaden einen +1-ATK-Zähler hinzufügen
FX[22190] = { on: { dmg: (s, c, d, pid) => { if (!(d.amt > 0) || s.activePlayer !== pid) return; const a = findCharacter(s, d.src); if (a && isAllyLike(a) && ctrlOf(s, a) === pid) trig(s, { id: 22190, k: 'ask', a: { pid, uid: c.uid, n: d.amt } }); } },
    k: { ask: (s, a) => { if (findCharacter(s, a.uid)) yesNo(s, a.pid, tr`Sulfuras: ${a.n} +1-ATK-Zähler hinzufügen?`, 'Sulfuras, the Extinguished Hand', '22190:do', a, true); },
        do: (s, a, v) => { const c = v && findCharacter(s, a.uid); if (c) addCounter(s, c, 'atk1', a.n); } } };

// ---------------------------------------------------------------- Quests (22191–22197) und Location (22198)
FX[22191] = { questSelfLess: (s, pid) => ownMonsters22(s, pid).length, reward: (s, pid) => drawCards(s, me(s, pid), 1) };
FX[22192] = { reward: (s, pid) => q(s, { op: 'call', k: 'E:lookPick', a: { pid, n: 3, src: 'As Hyjal Burns' } }) };
FX[22193] = { questCond: myTurnQ12, reward: (s, pid) => ask(s, { pid, prompt: tr('The Battle Is Won, the War Goes On: Klasse wählen'), src: 'The Battle Is Won, the War Goes On',
    opts: CLASSES14.map(c => ({ label: c, v: c, ai: isCls22(heroOf(s, pid), c) ? 2 : 1 })), k: '22193:do', a: { pid } }),
    k: { do: (s, a, v) => { if (v) makeToken(s, 21512, a.pid, { name: tr`${v}-Token`, allyClass: v, allyTypes: [v] }); } } };
FX[22194] = { reward: (s, pid) => mustPick(s, pid, tr('Black Heart of Flame: Ziel erhält Smash'), 'Black Heart of Flame', targetCands(s, pid, { char: true }), '22194:do', { pid }, u => ctrlOf(s, findCharacter(s, u)) === pid ? 2 : -2),
    k: { do: (s, a, v) => { const t = v && findCharacter(s, v); if (t) addTM(t, { k: 'smash', turn: s.turn }); } } };
FX[22195] = { questCond: (s, pid) => atk6_23(s, pid).length ? null : tr('Du brauchst einen Ally mit 6 oder mehr ATK'), reward: (s, pid) => drawCards(s, me(s, pid), 1) };
// If You're Not Against Us...: ein Gegner wählt: du ziehst eine Karte, oder dein Held fügt seinem Helden 3 Schattenschaden zu
FX[22196] = { reward: (s, pid) => pickOpp22(s, pid, "If You're Not Against Us...", '22196:opp', { pid }),
    k: { opp: (s, a, v) => { if (!v) return; const h = heroOf(s, v), left = hpOf(s, h) - (h.damage || 0);
            ask(s, { pid: v, prompt: tr`If You're Not Against Us...: Gegner zieht eine Karte oder 3 Schattenschaden an deinen Helden?`, src: "If You're Not Against Us...",
                opts: [{ label: tr('Gegner zieht eine Karte'), v: 'draw', ai: 1 }, { label: tr('3 Schattenschaden an meinen Helden'), v: 'dmg', ai: left > 8 ? 2 : -5 }], k: '22196:do', a: { pid: a.pid, opp: v } }); },
        do: (s, a, v) => { if (v === 'dmg') { if (me(s, a.opp)) heroDmg(s, a.pid, heroOf(s, a.opp).uid, 3, 'Shadow'); } else drawCards(s, me(s, a.pid), 1); } } };
FX[22197] = { reward: (s, pid) => mustPick(s, pid, tr('Signed in Blood: Ziel-Ressource verdeckt umdrehen'), 'Signed in Blood', faceUpResCands(s), '22197:do', { pid }, u => locate(s, u).pid === pid ? -5 : 3),
    k: { do: (s, a, v) => { if (v) turnResDown(s, v); } } };
// Nordrassil, the World Tree: [Activate] >>> life counter; in deinem Zug [Activate], 1 entfernen >>> Held heilt 2 an Ziel; [Activate], 3 entfernen >>> oberste Karte aufdecken, darf als zusätzliche Ressource erschöpft gelegt werden
const life23 = (n) => (s, pid, c) => !c || ((c.counters || {}).life || 0) >= n || tr`Braucht ${n} life counter`;
FX[22198] = { powers: [
    actPow('life', tr('life counter hinzufügen'), { resolve: (s, it, src) => { const c = src || findCharacter(s, it.src); if (c) addCounter(s, c, 'life', 1); } }),
    actPow('heal', tr('Held heilt 2 Schaden an Ziel'), { myTurn: true, canUse: life23(1), selfCost: (s, it, src) => removeCounter(s, src, 'life', 1), slots: slotChar(tr('Ziel'), false),
        resolve: (s, it) => { const t = T(it)[0]; if (t) heroHeal(s, it.pl, t, 2); } }),
    actPow('res', tr('Oberste Karte als zusätzliche Ressource'), { myTurn: true, canUse: life23(3), selfCost: (s, it, src) => removeCounter(s, src, 'life', 3),
        resolve: (s, it) => extraRes16(s, it.pl, { may: true, exhausted: true, src: 'Nordrassil, the World Tree' }) })] };
for (let id = 22170; id <= 22198; id++) if (FX[id] && CARD_ISSUES[id] === 'Noch nicht umgesetzt (setgen).') delete CARD_ISSUES[id];
// Breathstone-Infused Longbow (Throne): Long-Range jetzt über engine.js weaponPrintedLR

// Nachtrag: Yertle (fehlte, CARD_ISSUES war versehentlich gelöscht) – Protector, Eternal; +1 [Health] je eigener Ressource;
// zerstört → Shell-Rüstungs-Token mit [DEF] = Ressourcen beim Zerstören
CARDS[22509] = { id: 22509, name: 'Shell', type: 'Armor', cost: 0, def: 0, asub: null, slot: null, slotMax: 1, faction: 'Neutral', text: '', isToken: true };
FX[22020] = fxMix(eternal22('Yertle'), { aura: { hp: (s, src, sp, c) => c.uid === src.uid ? resCount22(s, sp) : 0 },
    leave: (s, snap, dest, info) => { if (info && info.destroyed && snap.wasCtrl) pushTrig(s, snap.wasCtrl, 22020, [{ op: 'trig', id: 22020, k: 'shell', a: { pid: snap.wasCtrl, n: resCount22(s, snap.wasCtrl) } }]); },
    k: { shell: (s, a) => { makeToken(s, 22509, a.pid, { def: a.n, b: { atk: 0, hp: 0, def: a.n, strike: 0 } }); } } });
delete CARD_ISSUES[22020];
// Tharal Wildbreeze: Druckfehler „Elisuve“ = Elusive
CARDS[22095].elusive = true;

