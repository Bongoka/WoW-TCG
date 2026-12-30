// ============================================================================
// ZAUBER-EFFEKTE – eigene Animation und Original-Sound je Ability (nur Darstellung, keine Regeln)
//
// Ablauf: resolveCard (engine.js) meldet beim Auflösen einer Ability fxEvent { t: 'spell', id, uid, src, tg }
// (src = Held des Spielers, tg = gewählte Ziele). playFxEvents (ui.js) ruft playSpellFx; Schadens- und
// Heilzahlen danach erscheinen erst beim Einschlag. Nur echte Partien (fxEvent prüft s.real), nichts in
// Simulation, KI-Kopien und Regeltests.
//
// Zuordnung (erster Treffer gilt):
//   1. SPELL_ID[Karten-ID]   2. SPELL_NAME[Kartenname] (alle Drucke)   3. SPELL_PATTERN (Namensmuster)
//   4. Rückfall: Element (Schadensart › Text › Schule/Klasse) + Wirkung (Schaden an einem/allen, Heilung,
//      Verhindern, Zerstören, Anlegen, Ziehen …) – dezenter, mit dem Sound der Schule
//
// Ein Eintrag ist eine Zeile:  'vorlage.palette vorlage2.palette>self @sound x1.2'
//   vorlage  : SPX_T – nova bolt arrow beam lightning shield heal roots smoke slash claw aura rain ground
//              dash grip drain poof morph freeze explode
//   .palette : SPX_PAL – frost fire arcane holy shadow fel nature vine moon lightning mana heal steel blood
//              poison unholy rage earth (ohne: Palette aus Element/Schule der Karte)
//   >ziel    : self (eigener Held), opp (gegnerischer Held), side (gegnerische Seite); Standard: Ziele des Zaubers
//   @sound   : Schlüssel aus SPELL_SND (Datei sounds/spells/<datei>.ogg), mehrere mit Komma
//   xN       : Größe
// Zauber mit Vorbild in WoW 1.12 zeigen dessen Original-Effekt (spellfx_orig.js, Liste SPXO_SPELL in spellfx_map.js).
// Neue Zauber: eine Zeile in SPELL_NAME (oder SPELL_ID) ergänzen.
// ============================================================================

// ---------------------------------------------------------------- Paletten (hell → dunkel)
const SPX_PAL = {
    frost:     ['#ffffff', '#c7f0ff', '#5cc8ff', '#1d6fd1'],
    fire:      ['#fff6c2', '#ffd24a', '#ff7a1a', '#c81e0a'],
    arcane:    ['#fff0ff', '#f5a8ff', '#c26bff', '#6a1fd1'],
    holy:      ['#ffffff', '#fff3c4', '#ffd75e', '#e09b12'],
    shadow:    ['#f0e4ff', '#b48cff', '#6b2fd6', '#25103f'],
    fel:       ['#f4ffd6', '#b6ff4a', '#4fbf10', '#1b5208'],
    nature:    ['#f2ffe0', '#a8f080', '#3fbf3a', '#14692a'],
    vine:      ['#d8f5a0', '#7dbb2e', '#4b7a1c', '#3a2a12'],
    moon:      ['#ffffff', '#e2e6ff', '#9fa8ff', '#5a4fd8'],
    lightning: ['#ffffff', '#dff4ff', '#8ecbff', '#4b62ff'],
    mana:      ['#f0feff', '#a6f4ff', '#2ed2f0', '#0a6f9a'],
    heal:      ['#f4fff4', '#c4ffc8', '#55e07a', '#13914a'],
    steel:     ['#ffffff', '#e6edf5', '#a8b8cc', '#4a5a70'],
    blood:     ['#ffe0e0', '#ff7a7a', '#d81e1e', '#5c0808'],
    poison:    ['#f4ffd0', '#c8f05a', '#6fa818', '#2e4a08'],
    unholy:    ['#eaffd8', '#9be86a', '#3f8f3a', '#1a2e14'],
    rage:      ['#fff0d0', '#ffb04a', '#f0441a', '#7a1004'],
    earth:     ['#fff2d6', '#e0b878', '#a0703a', '#4a3018']
};
// Schadensart (fxEvent dmg.dt) → Palette
const SPX_DT = { Fire: 'fire', Frost: 'frost', Arcane: 'arcane', Holy: 'holy', Shadow: 'shadow', Nature: 'nature', Melee: 'steel', Ranged: 'steel' };
// Schule (je Klasse, sonst allgemein) → Palette
const SPX_SCHOOL = {
    'Druid:Balance': 'moon', 'Druid:Restoration': 'heal', 'Druid:Feral': 'steel',
    'Hunter:Marksmanship': 'steel', 'Hunter:Beast Mastery': 'rage', 'Hunter:Survival': 'nature',
    'Paladin:Protection': 'holy', 'Warrior:Protection': 'steel',
    'Shaman:Restoration': 'mana', 'Shaman:Elemental': 'lightning', 'Shaman:Enhancement': 'nature',
    'Rogue:Subtlety': 'shadow', 'Death Knight:Frost': 'frost',
    Arcane: 'arcane', Fire: 'fire', Frost: 'frost', Holy: 'holy', Discipline: 'holy', Retribution: 'holy', Protection: 'holy',
    Shadow: 'shadow', Affliction: 'shadow', Demonology: 'fel', Destruction: 'fire', Traitor: 'fel',
    Restoration: 'heal', Balance: 'moon', Feral: 'steel', Elemental: 'lightning', Enhancement: 'nature',
    Arms: 'steel', Fury: 'rage', Combat: 'steel', Assassination: 'poison', Subtlety: 'shadow',
    Marksmanship: 'steel', Survival: 'nature', 'Beast Mastery': 'rage', Blood: 'blood', Unholy: 'unholy'
};

// ---------------------------------------------------------------- Sounds (thewowdb.com, Blizzard-Originale aus dem WoW-Client)
// Schlüssel = Datei sounds/spells/<schlüssel>.ogg, Wert = FileDataID auf thewowdb.com (/sounds/file/<id>/, zum Nachladen)
const SPELL_SND = {
    cast_fire: 569764, cast_frost: 569765, cast_shadow: 569766, cast_nature: 569767, cast_holy: 569763,
    fireball_hit: 568461, pyroblast_hit: 1392377, fire_nova: 569062, flamestrike: 568641, immolate: 569153, rain_of_fire: 569173, incinerate_hit: 569016,
    living_bomb: 1693051, lava_burst: 569666, fire_ward: 569262,
    frost_nova: 569378, frost_hit: 568542, chains_of_ice: 568741, ice_block: 568316, frost_armor: 569286, frost_ward: 568083, cone_of_cold: 568982,
    icy_touch: 569063, freezing_trap: 1454153,
    arcane_explosion: 568678, arcane_missile_hit: 569631, polymorph: 568873, counterspell: 568860, blink: 569735, mage_armor: 569432, arcane_shot: 1591768, mana_burn: 568713,
    divine_shield: 569738, holy_light: 569383, heal: 569570, flash_heal: 569419, greater_heal: 568017, renew: 569376, smite: 569402, holy_hit: 569771, holy_hit_low: 569768,
    holy_fire: 569770, hammer_wrath: 567966, exorcism: 568618, hammer_justice: 569344, lay_on_hands: 568145, devotion_aura: 569679, blessing: 568274, seal: 569015,
    resurrection: 568667, holy_protection: 568491, buff: 568735, dispel: 568392, avenging_wrath: 568175, divine_storm: 569213, crusader_strike: 1253380,
    avengers_shield: 1360126, penance: 1708153, hammer_righteous: 569272,
    sw_pain: 569138, mind_blast: 569220, shadowform: 569040, fear: 567950, curse: 569079, shadow_hit: 568670, corruption: 568208, drain: 569031, shadowfury: 569474,
    shadow_ward: 569668, demon_armor: 568355, banish: 569407, mind_sear: 598547,
    entangling_roots: 568636, resto_hit: 568917, rejuvenation: 569594, tranquility: 568379, moonfire: 569023, starfire: 568008, starfall: 569361,
    thorns: 569022, insect_swarm: 568681, hibernate: 568774, hurricane: 568555, wild_growth: 569008, innervate: 1602219, cyclone: 569413, lightning_hit: 568516,
    chain_lightning: 566735, lightning_shield: 569084, earth_shock: 2576255, purge: 568736, totem: 562732, chain_heal: 1937576, earth_shield: 568743, bloodlust: 568812,
    heroism: 569013, ghost_wolf: 569026,
    bear: 544953, cat: 562394, rend: 568003, swipe: 568398, charge: 568712, stealth: 569423, vanish: 568798, backstab: 569555, sinister_strike: 569227, mutilate: 568080,
    gouge: 568415, kidney_shot: 569110, execute: 567983, cold_blood: 568961, sprint: 568146, kick: 567944, blind: 568719, fan_of_knives: 1301167,
    shadowstep: 568893, killing_spree: 1413289,
    strike: 569098, swing: 569828, whirlwind: 568519, thunderclap: 569222, battle_shout: 568028, taunt: 568268, challenging_shout: 569236, defensive_stance: 568510,
    shield_wall: 569473, shield_bash: 567879, cleave: 568227, hamstring: 569396, recklessness: 569491, disarm: 568994, mortal_strike: 1267929,
    arrow_hit: 567672, aimed_shot: 1313130, multi_shot: 1318263, explosive_trap: 1602233, kill_command: 568075, bestial_wrath: 1451134, aspect: 568862,
    death_grip: 1589475, death_and_decay: 1589468, army_of_the_dead: 3092190, anti_magic_shell: 568163, obliterate: 568257, frost_strike: 568404, death_coil: 1343035,
    plague_strike: 568441, blood_boil: 568686, heart_strike: 1278526, mind_freeze: 568927, death_gate: 568179
};
// Rückfall-Sounds: je Vorlage, sonst je Palette (Einschlag) bzw. Zauberklang der Schule (Stärkungen)
const SPX_SND_T = { heal: 'heal', shield: 'divine_shield', smoke: 'curse', poof: 'stealth', morph: 'polymorph', roots: 'entangling_roots', freeze: 'chains_of_ice', drain: 'drain', grip: 'death_grip', dash: 'charge', claw: 'rend' };
const SPX_SND_PAL = { fire: 'fireball_hit', frost: 'frost_hit', arcane: 'arcane_missile_hit', holy: 'holy_hit_low', shadow: 'shadow_hit', fel: 'shadow_hit', nature: 'cast_nature', vine: 'cast_nature',
    moon: 'moonfire', lightning: 'lightning_hit', mana: 'resto_hit', heal: 'resto_hit', steel: 'swing', blood: 'rend', poison: 'corruption', unholy: 'plague_strike', rage: 'strike', earth: 'cast_nature' };
const SPX_SND_CAST = { fire: 'cast_fire', frost: 'cast_frost', arcane: 'cast_shadow', holy: 'cast_holy', shadow: 'cast_shadow', fel: 'cast_shadow', unholy: 'cast_shadow', steel: 'battle_shout', rage: 'battle_shout', blood: 'battle_shout' };
function spxDefaultSnd(t, pn) { return t === 'aura' ? (SPX_SND_CAST[pn] || 'cast_nature') : (SPX_SND_T[t] || SPX_SND_PAL[pn] || null); }

// ---------------------------------------------------------------- Zuordnung
// Einzelne Drucke (Vorrang vor dem Namen), z. B. die Death-Knight-Fassung von Death Coil
const SPELL_ID = {
    3706: 'bolt.unholy @cast_shadow,death_coil'
};
// Gleicher Zauber in allen Sets
const SPELL_NAME = {
    // Druid
    'Innervate': 'aura.mana x1.2 @innervate', 'Entangling Roots': 'roots @cast_nature,entangling_roots', 'Strangling Roots': 'roots @entangling_roots', 'Tanglevine': 'roots @entangling_roots', 'Stranglevine': 'roots @entangling_roots',
    'Moonfire': 'beam.moon @cast_shadow,moonfire', 'Sunfire': 'beam.fire @cast_shadow,moonfire', 'Moonflare': 'beam.moon @moonfire', 'Starfire': 'beam.moon x1.3 @starfire', 'Starshot': 'bolt.moon @starfall',
    'Wrath': 'bolt.nature @cast_nature,resto_hit', 'Hurricane': 'rain.lightning @hurricane', 'Typhoon': 'nova.mana @hurricane', 'Insect Swarm': 'smoke.poison @insect_swarm',
    'Healing Touch': 'heal.heal @cast_nature,resto_hit', 'Regrowth': 'heal.heal @resto_hit', 'Lifebloom': 'heal.heal @rejuvenation', 'Nourish': 'heal.heal @resto_hit',
    'Tranquility': 'heal.heal ground.nature>self @tranquility', 'Rebirth': 'beam.nature heal.nature @resurrection', 'Mark of the Wild': 'aura.arcane @buff', 'Gift of the Wild': 'aura.arcane @buff',
    'Thorns': 'aura.vine @thorns', 'Barkskin': 'shield.earth>self @divine_shield', 'Hibernate': 'morph.nature @hibernate', 'Cyclone': 'morph.nature @cyclone', 'Force of Nature': 'ground.vine>self @wild_growth',
    'Cat Form': 'aura.rage>self @cat', 'Bear Form': 'aura.earth>self @bear', 'Dire Bear Form': 'aura.earth>self @bear', 'Moonkin Form': 'aura.moon>self @starfire', 'Tree of Life': 'aura.nature>self @wild_growth',
    'Travel Form': 'poof.nature>self @cast_nature', 'Aquatic Form': 'poof.mana>self @cast_nature', 'Flight Form': 'poof.nature>self @cast_nature', 'Eclipse': 'aura.moon>self @starfire',
    'Claw': 'claw.steel @rend', 'Shred': 'claw.blood @rend', 'Rake': 'claw.blood @rend', 'Maul': 'claw.steel x1.2 @rend', 'Ravage': 'claw.blood x1.2 @rend', 'Lacerate': 'claw.blood @rend', 'Swipe': 'claw.steel @swipe',
    'Bash': 'explode.steel x0.6 @strike', 'Feral Charge': 'dash.steel @charge', "Tiger's Fury": 'aura.rage>self @cat', 'Berserk': 'aura.rage>self @bear', 'Savage Roar': 'aura.rage>self @cat',
    'Demoralizing Roar': 'nova.rage x0.7 @taunt', "Nature's Swiftness": 'aura.nature>self @cast_nature',
    // Mage
    'Frost Nova': 'nova.frost freeze.frost @frost_nova', 'Ice Nova': 'nova.frost freeze.frost @frost_nova', 'Arcane Explosion': 'nova.arcane @arcane_explosion', 'Supernova': 'nova.arcane x1.3 @arcane_explosion',
    'Blast Wave': 'nova.fire @fire_nova', "Dragon's Breath": 'nova.fire @fire_nova', 'Cone of Cold': 'nova.frost @cone_of_cold', 'Arctic Blast': 'nova.frost @cone_of_cold',
    'Fireball': 'bolt.fire @cast_fire,fireball_hit', 'Pyroblast': 'bolt.fire explode.fire x1.4 @cast_fire,pyroblast_hit', 'Frostbolt': 'bolt.frost @cast_frost,frost_hit', 'Ice Lance': 'arrow.frost @cast_frost,frost_hit',
    'Fire Blast': 'explode.fire x0.8 @fireball_hit', 'Scorch': 'explode.fire x0.7 @fireball_hit', 'Flamestrike': 'ground.fire @flamestrike', 'Blizzard': 'rain.frost @cast_frost,frost_hit',
    'Arcane Missiles': 'bolt.arcane x0.8 @arcane_missile_hit', 'Arcane Blast': 'bolt.arcane x1.2 @cast_shadow,arcane_missile_hit', 'Living Bomb': 'smoke.fire @living_bomb',
    'Polymorph': 'morph.arcane @polymorph', 'Polymorph: Penguin': 'morph.arcane @polymorph', 'Megamorph': 'morph.arcane @polymorph', 'Metalmorph': 'morph.steel @polymorph',
    'Counterspell': 'bolt.arcane>opp @counterspell', 'Spellsteal': 'drain.arcane @counterspell', 'Blink': 'poof.arcane>self @blink', 'Invisibility': 'poof.arcane>self @stealth', 'Mirror Image': 'aura.arcane>self @blink',
    'Ice Block': 'freeze.frost>self shield.frost>self @ice_block', 'Frost Armor': 'aura.frost>self @frost_armor', 'Molten Armor': 'aura.fire>self @fire_ward', 'Mage Armor': 'aura.arcane>self @mage_armor',
    'Mana Shield': 'shield.arcane>self @divine_shield', 'Frost Ward': 'shield.frost>self @frost_ward', 'Arcane Intellect': 'aura.arcane @buff', 'Arcane Brilliance': 'aura.arcane @buff',
    'Evocation': 'aura.mana>self @mage_armor', 'Arcane Power': 'aura.arcane>self @lightning_shield', 'Icy Veins': 'aura.frost>self @frost_armor', 'Combustion': 'aura.fire>self @fire_ward',
    'Presence of Mind': 'aura.arcane>self @mage_armor', 'Cold Snap': 'aura.frost>self @frost_ward', 'Deep Freeze': 'freeze.frost @chains_of_ice', 'Frostbite': 'freeze.frost @chains_of_ice',
    'Slow': 'smoke.arcane @arcane_missile_hit', 'Amplify Magic': 'shield.arcane @divine_shield', 'Dampen Magic': 'shield.arcane @divine_shield',
    // Paladin
    'Divine Shield': 'shield.holy>self @cast_holy,divine_shield', 'Blessing of Protection': 'shield.holy @divine_shield', 'Holy Shield': 'shield.holy>self @divine_shield',
    'Holy Light': 'beam.holy heal.holy @cast_holy,holy_light', 'Flash of Light': 'heal.holy @flash_heal', 'Lay on Hands': 'beam.holy heal.holy x1.3 @lay_on_hands',
    'Hammer of Justice': 'bolt.holy @hammer_justice', 'Hammer of Wrath': 'bolt.holy x1.2 @hammer_wrath', 'Consecration': 'ground.holy @holy_hit_low', 'Exorcism': 'beam.holy @exorcism',
    'Holy Shock': 'bolt.holy @holy_hit', 'Avenging Wrath': 'aura.holy>self x1.3 @avenging_wrath', 'Divine Storm': 'nova.holy @divine_storm',
    'Crusader Strike': 'slash.holy @crusader_strike', 'Holy Strike': 'slash.holy @strike', "Avenger's Shield": 'bolt.holy @avengers_shield', 'Hammer of the Righteous': 'explode.holy @hammer_righteous',
    'Judgement of Light': 'beam.holy @holy_hit_low', 'Judgement of Wisdom': 'beam.holy @holy_hit_low', 'Cleanse': 'heal.holy @dispel', 'Redemption': 'beam.holy @resurrection',
    'Penance': 'beam.holy @penance', 'Divine Favor': 'aura.holy>self @seal', 'Divine Illumination': 'aura.holy>self @seal',
    // Priest
    'Power Word: Shield': 'shield.holy @divine_shield', 'Pain Suppression': 'shield.holy @divine_shield', 'Psychic Scream': 'nova.shadow smoke.shadow @fear', 'Psychic Shriek': 'nova.shadow smoke.shadow @fear',
    'Shadow Word: Pain': 'smoke.shadow @cast_shadow,sw_pain', 'Shadow Word: Death': 'bolt.shadow @shadow_hit', 'Mind Blast': 'explode.shadow x0.8 @cast_shadow,mind_blast', 'Mind Spike': 'bolt.shadow @mind_blast',
    'Mind Control': 'morph.shadow @curse', 'Dominate': 'morph.shadow @curse', 'Brainwash': 'morph.shadow @curse', 'Mind Sear': 'nova.shadow @mind_sear', 'Shadowform': 'aura.shadow>self @shadowform',
    'Dispersion': 'poof.shadow>self @shadowform', 'Fade': 'poof.shadow>self @stealth', 'Vampiric Touch': 'smoke.shadow @sw_pain', 'Devouring Plague': 'smoke.shadow drain.shadow @curse',
    'Flash Heal': 'heal.holy @flash_heal', 'Heal': 'heal.holy @heal', 'Lesser Heal': 'heal.holy @heal', 'Greater Heal': 'beam.holy heal.holy @greater_heal', 'Renew': 'heal.holy @renew',
    'Prayer of Healing': 'heal.holy @holy_light', 'Circle of Healing': 'heal.holy @holy_light', 'Binding Heal': 'heal.holy @flash_heal', 'Prayer of Mending': 'heal.holy @renew',
    'Smite': 'beam.holy @cast_holy,smite', 'Holy Fire': 'beam.fire @holy_fire', 'Holy Nova': 'nova.holy heal.holy @holy_hit', 'Inner Fire': 'aura.holy>self @seal',
    'Power Word: Fortitude': 'aura.holy @buff', 'Prayer of Fortitude': 'aura.holy @buff', 'Divine Spirit': 'aura.holy @holy_protection', 'Prayer of Spirit': 'aura.holy @holy_protection',
    'Prayer of Shadow Protection': 'aura.shadow @holy_protection', 'Power Infusion': 'aura.holy @lightning_shield', 'Mana Burn': 'drain.arcane @mana_burn', 'Mind Vision': 'smoke.arcane @banish',
    'Mind Soothe': 'smoke.arcane @banish', 'Dispel Magic': 'aura.holy @dispel', 'Mass Dispel': 'nova.holy x0.7 @dispel', 'Lightwell': 'aura.holy>self @holy_light', 'Resurrection': 'beam.holy @resurrection',
    'Levitate': 'aura.arcane @buff', 'Inner Focus': 'aura.holy>self @seal',
    // Rogue
    'Backstab': 'slash.steel x1.1 @backstab', 'Sinister Strike': 'slash.steel @sinister_strike', 'Eviscerate': 'slash.blood n3 @execute', 'Ambush': 'slash.shadow x1.2 @backstab', 'Mutilate': 'slash.poison n2 @mutilate',
    'Gouge': 'slash.steel @gouge', 'Kidney Shot': 'explode.steel x0.6 @kidney_shot',
    'Rupture': 'slash.blood @rend', 'Garrote': 'slash.blood @rend', 'Vanish': 'poof.shadow>self @vanish', 'Stealth': 'poof.shadow>self @stealth', 'Prowl': 'poof.shadow>self @stealth',
    'Shadowmeld': 'poof.shadow>self @stealth', 'Sap': 'morph.shadow @gouge', 'Blind': 'smoke.shadow @blind', 'Sprint': 'aura.steel>self @sprint', 'Adrenaline Rush': 'aura.rage>self @sprint',
    'Evasion': 'shield.steel>self @stealth', 'Cloak of Shadows': 'shield.shadow>self @stealth', 'Cold Blood': 'aura.blood>self @cold_blood', 'Kick': 'slash.steel @kick', 'Fan of Knives': 'nova.steel @fan_of_knives',
    'Shadowstep': 'dash.shadow @shadowstep', 'Killing Spree': 'slash.steel n3 @killing_spree', 'Blade Flurry': 'aura.steel>self @swing', 'Slice and Dice': 'aura.steel>self @cleave', 'Deadly Throw': 'arrow.steel @swing',
    'Envenom': 'slash.poison @mutilate', 'Feint': 'poof.steel>self @kick', 'Shiv': 'slash.poison @swing', 'Premeditation': 'aura.shadow>self @blink',
    // Shaman
    'Lightning Bolt': 'lightning @cast_nature,lightning_hit', 'Chain Lightning': 'lightning @chain_lightning', 'Greater Chain Lightning': 'lightning x1.2 @chain_lightning', 'Fork Lightning': 'lightning @chain_lightning',
    'Thunderstorm': 'nova.lightning @chain_lightning', 'Bloodlust': 'aura.rage>self x1.3 @bloodlust', 'Heroism': 'aura.holy>self x1.3 @heroism',
    'Chain Heal': 'heal.mana @chain_heal', 'Greater Chain Heal': 'heal.mana @chain_heal', 'Healing Wave': 'heal.mana @resto_hit', 'Earth Shield': 'shield.earth @earth_shield', 'Water Shield': 'shield.mana>self @lightning_shield',
    'Lightning Shield': 'shield.lightning>self @lightning_shield', 'Earth Shock': 'bolt.earth @earth_shock', 'Frost Shock': 'bolt.frost @frost_hit', 'Flame Shock': 'bolt.fire @fireball_hit', 'Lava Burst': 'bolt.fire x1.3 @cast_fire,lava_burst',
    'Purge': 'aura.mana @purge', 'Hex': 'morph.nature @curse', 'Ghost Wolf': 'poof.lightning>self @ghost_wolf', 'Stormstrike': 'slash.lightning n2 @strike', 'Wind Shear': 'arrow.mana @kick',
    'Feral Spirit': 'aura.lightning>self @ghost_wolf', 'Ancestral Spirit': 'beam.mana @resurrection', 'Reincarnation': 'beam.mana @resurrection', 'Flametongue Weapon': 'aura.fire>self @fire_ward',
    'Windfury Weapon': 'aura.mana>self @cast_nature', 'Rockbiter Weapon': 'aura.earth>self @resto_hit', 'Fire Nova Totem': 'aura.fire>self @totem',
    // Warlock
    'Shadow Bolt': 'bolt.shadow @cast_shadow,shadow_hit', 'Fear': 'smoke.shadow @fear', 'Horrify': 'smoke.shadow @fear', 'Corruption': 'smoke.shadow @cast_shadow,corruption',
    'Immolate': 'explode.fire x0.8 @cast_fire,immolate', 'Rain of Fire': 'rain.fire @rain_of_fire', 'Hellfire': 'nova.fire x1.2 @fire_nova', 'Death Coil': 'bolt.shadow @cast_shadow,shadow_hit',
    'Siphon Life': 'drain.shadow @drain', 'Drain Mana': 'drain.mana @drain', 'Drain Essence': 'drain.shadow @drain', 'Steal Essence': 'drain.shadow @drain', 'Dark Pact': 'drain.shadow @drain',
    'Life Tap': 'aura.blood>self @cast_shadow', 'Incinerate': 'bolt.fire @cast_fire,incinerate_hit', 'Shadowburn': 'explode.shadow @mind_blast', 'Shadowfury': 'nova.shadow @shadowfury',
    'Banish': 'morph.fel @banish', 'Banish to the Nether': 'morph.fel @banish', 'Enslave Demon': 'morph.fel @curse', 'Demon Armor': 'aura.fel>self @demon_armor', 'Fel Armor': 'aura.fel>self @demon_armor',
    'Shadow Ward': 'shield.shadow>self @shadow_ward', 'Unstable Affliction': 'smoke.shadow @sw_pain', 'Haunt': 'bolt.shadow smoke.shadow @shadow_hit', 'Soul Link': 'aura.shadow>self @divine_shield',
    'Soulstone': 'aura.arcane @cast_shadow', 'Soulshatter': 'nova.shadow x0.7 @shadowfury',
    // Warrior
    'Charge': 'dash.steel @charge', 'Intercept': 'dash.steel @charge', 'Intervene': 'dash.steel @charge', 'Mortal Strike': 'slash.steel x1.2 @mortal_strike', 'Heroic Strike': 'slash.steel @strike',
    'Execute': 'slash.blood x1.3 @execute', 'Overpower': 'slash.steel @strike', 'Revenge': 'slash.steel @strike', 'Mocking Blow': 'slash.steel @strike', 'Slam': 'slash.steel x1.1 @shield_bash',
    'Victory Rush': 'slash.steel @strike', 'Devastate': 'slash.steel @strike', 'Rend': 'slash.blood @rend', 'Hamstring': 'slash.blood @hamstring', 'Cleave': 'slash.steel n2 @cleave',
    'Whirlwind': 'nova.steel @whirlwind', 'Thunder Clap': 'nova.earth @thunderclap', 'War Stomp': 'nova.earth @thunderclap', 'Shield Slam': 'explode.steel x0.8 @shield_bash', 'Shield Bash': 'explode.steel x0.7 @shield_bash',
    'Shield Wall': 'shield.steel>self @shield_wall', 'Shield Block': 'shield.steel>self @shield_wall', 'Last Stand': 'shield.rage>self @shield_wall', 'Battle Shout': 'aura.rage>self @battle_shout',
    'Commanding Shout': 'aura.rage>self @battle_shout', 'Demoralizing Shout': 'nova.rage x0.7 @battle_shout', 'Piercing Howl': 'nova.rage x0.7 @battle_shout', 'Challenging Shout': 'nova.rage x0.7 @challenging_shout',
    'Taunt': 'smoke.rage @taunt', 'Recklessness': 'aura.rage>self @recklessness', 'Death Wish': 'aura.blood>self @battle_shout', 'Berserker Rage': 'aura.rage>self @recklessness', 'Bloodrage': 'aura.blood>self @recklessness',
    'Rampage': 'aura.rage>self @recklessness', 'Defensive Stance': 'aura.steel>self @defensive_stance', 'Berserker Stance': 'aura.rage>self @defensive_stance', 'Disarm': 'slash.steel @disarm', 'Dismantle': 'slash.steel @disarm',
    'Heroic Throw': 'arrow.steel @strike', 'Sunder Armor': 'slash.steel @strike', 'Retaliation': 'shield.rage>self @disarm', 'Spell Reflection': 'shield.arcane>self @shield_wall', 'Pummel': 'slash.steel @kick',
    // Hunter
    'Aimed Shot': 'arrow.steel x1.3 @aimed_shot', 'Multi-Shot': 'arrow.steel @multi_shot,arrow_hit', 'Arcane Shot': 'arrow.arcane @arcane_shot', 'Explosive Shot': 'arrow.fire explode.fire @explosive_trap',
    'Volley': 'rain.steel @arrow_hit', 'Hail of Arrows': 'rain.steel @arrow_hit', 'Rain of Arrows': 'rain.steel @arrow_hit', 'Freezing Trap': 'freeze.frost @freezing_trap', 'Ice Trap': 'freeze.frost @freezing_trap',
    'Frost Trap': 'freeze.frost @freezing_trap', 'Freezing Arrow': 'arrow.frost freeze.frost @freezing_trap', 'Explosive Trap': 'explode.fire @explosive_trap', 'Conflagration Trap': 'explode.fire @explosive_trap',
    'Immolation Trap': 'explode.fire @immolate', 'Snake Trap': 'smoke.poison @corruption', 'Serpent Sting': 'arrow.poison smoke.poison @arrow_hit,corruption', 'Viper Sting': 'arrow.poison smoke.mana @arrow_hit,corruption',
    'Scorpid Sting': 'arrow.poison smoke.poison @arrow_hit,corruption', "Hunter's Mark": 'smoke.blood @aspect', 'Kill Command': 'aura.rage @kill_command', 'Bestial Wrath': 'aura.rage x1.2 @bestial_wrath',
    'The Beast Within': 'aura.rage>self x1.2 @bestial_wrath', 'Rapid Fire': 'aura.steel>self @aspect', 'Feign Death': 'poof.steel>self @stealth', 'Raptor Strike': 'slash.steel @strike', 'Mongoose Bite': 'slash.steel @strike',
    'Wing Clip': 'slash.steel @hamstring', 'Scatter Shot': 'arrow.steel @arrow_hit', 'Intimidation': 'nova.rage x0.7 @taunt', 'Misdirection': 'aura.steel @aspect',
    // Death Knight
    'Death Grip': 'grip.shadow @death_grip', 'Death and Decay': 'ground.unholy @death_and_decay', 'Army of the Dead': 'ground.unholy>self @army_of_the_dead', 'Raise Dead': 'ground.unholy>self @army_of_the_dead',
    'Anti-Magic Shell': 'shield.unholy>self @anti_magic_shell', 'Obliterate': 'slash.frost n2 @obliterate', 'Frost Strike': 'slash.frost @frost_strike', 'Icy Touch': 'bolt.frost @icy_touch',
    'Plague Strike': 'slash.unholy @plague_strike', 'Blood Strike': 'slash.blood @heart_strike', 'Rune Strike': 'slash.steel @frost_strike', 'Blood Boil': 'nova.blood @blood_boil',
    'Mind Freeze': 'bolt.frost>opp @mind_freeze', 'Death Gate': 'poof.unholy>self @death_gate', 'Corpse Explosion': 'explode.unholy @blood_boil', 'Death Pact': 'drain.unholy @drain', 'Blood Plague': 'smoke.blood @plague_strike',
    'Frost Fever': 'smoke.frost @icy_touch', 'Pestilence': 'nova.unholy @plague_strike', 'Dark Command': 'smoke.shadow @taunt', 'Death Shock': 'bolt.unholy @death_coil', 'Chill': 'freeze.frost @chains_of_ice',
    'Brittilize': 'freeze.frost @chains_of_ice', 'Blood Presence': 'aura.blood>self @cast_shadow', 'Frost Presence': 'aura.frost>self @cast_frost', 'Unholy Presence': 'aura.unholy>self @cast_shadow'
};
// Namensmuster für alle übrigen (erster Treffer gilt; ohne @sound: Rückfall-Sound der Vorlage/Palette)
const SPELL_PATTERN = [
    [/Totem$/, 'aura.earth>self @totem'],
    [/^Seal of/, 'aura.holy>self @seal'],
    [/^(Greater )?Blessing of/, 'aura.holy @blessing'],
    [/ Aura$/, 'aura>self @devotion_aura'],
    [/^Aspect of/, 'aura.nature>self @aspect'],
    [/^Curse of|Clinging Curse|Suspended Curse/, 'smoke.shadow @curse'],
    [/Poison$/, 'aura.poison>self @corruption'],
    [/Shout$/, 'aura.rage>self @battle_shout'],
    [/Stance$|Presence$/, 'aura>self @defensive_stance'],
    [/Form$/, 'aura>self'],
    [/Weapon$/, 'aura>self'],
    [/Armor$/, 'aura>self'],
    [/Fear|Scream|Shriek|Horrify|Terror/, 'nova.shadow smoke.shadow @fear'],
    [/Resurrect|Rebirth|Redemption|Raise from|Return/, 'beam.holy @resurrection'],
    [/Lightning|Thunder(?!ing)|Storm Shock|Stormfire/, 'lightning'],
    [/Nova\b|Explosion$|Stomp/, 'nova'],
    [/^Rain of|Blizzard|Hail of|Whiteout/, 'rain'],
    [/Consecrat|Decay|Sacred Circle|Tainted Earth/, 'ground'],
    [/Shot$|Arrow|Snipe/, 'arrow @arrow_hit'],
    [/Trap$/, 'explode'],
    [/Bolt$|Missile|Blast$|Burst$|Shock$|Lance$|Coil$/, 'bolt'],
    [/Strike$|Blow$|Slash|Stab|Rend|Wound|Slice|Bite$|Maul|Smash|Slam$|Cleave|Execute|Behead|Butcher|Pierce|Skewer|Puncture|Demolish|Pulverize|Crush|Carnage|Massacre|Slaughter/, 'slash'],
    [/Claw|Shred|Rake|Swipe|Ravage/, 'claw'],
    [/Charge$|Rush$|Leap|Intercept/, 'dash @charge'],
    [/Drain|Siphon|Leech|Steal |Tap$/, 'drain'],
    [/Vanish|Stealth|Disappear|Poof|Fade|Escape|Feign|Shadowmeld/, 'poof>self @vanish'],
    [/morph|Hex\b|Polymorph|Transfigure|Dominat|Control|Enslave|Brainwash|Convert|Banish/, 'morph'],
    [/Freez|Frozen|Ice Trap|Tomb of Ice|Chill|Winter's Grasp|Icy Torment/, 'freeze'],
    [/Roots|Vine|Entangl|Earthbind|Immobilize|^Pin$/, 'roots'],
    [/Explo|Bomb|Combust|Detonate|Annihilate|Meltdown|Inferno|Eruption/, 'explode'],
    [/Shield$|Ward$|Barrier|Protection$|Bulwark|Guard$/, 'shield'],
    [/Plague|Fever|Sting$|Corruption|Agony|Affliction|Pain$|Anguish|Torment|Misery|Doom|Haunt|Blight/, 'smoke'],
    [/Heal|Mend|Renew|Prayer|Rejuven|Regrowth|Nourish|Restor|Revitaliz|Recover|Convalesc/, 'heal'],
    [/Smite|fire$|Judgement|Exorcism|Wrath\b|Searing Light|Holy Fire|Starshot|Moonflare/, 'beam']
];

// ============================================================================
// Laufzeit
// ============================================================================
const SPX = { on: true, vol: 0.5, cv: null, g: null, dpr: 1, raf: 0, list: [], spr: {}, buf: {}, raw: {}, game: null, parsed: {} };
try { SPX.on = localStorage.getItem('wow_tcg_spellfx') !== '0'; } catch (e) { }
SPX.orig = true;                                                                 // Original-Effekte aus WoW 1.12 (spellfx_orig.js), wo es sie gibt; false = immer die gemalten Vorlagen
try { SPX.orig = localStorage.getItem('wow_tcg_spellfx_style') !== 'painted'; } catch (e) { }
const S_TAU = Math.PI * 2;

function spxCanvas() {
    if (!SPX.cv) {
        const cv = document.createElement('canvas'); cv.id = 'spell-fx';
        cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9790;';
        document.body.appendChild(cv); SPX.cv = cv; SPX.g = cv.getContext('2d');
    }
    const d = Math.min(1.5, window.devicePixelRatio || 1), w = Math.round(VP.w * d), h = Math.round(VP.h * d);   // VP: ohne Zwangs-Layout je Bild
    if (SPX.cv.width !== w || SPX.cv.height !== h) { SPX.cv.width = w; SPX.cv.height = h; }
    SPX.dpr = d; SPX.cv.style.display = '';
    return SPX.g;
}
// Ein Effekt: draw(g, k 0..1, ms seit Start)
function spxAdd(delay, dur, draw) {
    SPX.list.push({ t0: performance.now() + delay, dur, draw });
    if (!SPX.raf) SPX.raf = requestAnimationFrame(spxFrame);
}
function spxFrame(now) {
    SPX.raf = 0;
    const g = spxCanvas();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SPX.cv.width, SPX.cv.height);
    g.setTransform(SPX.dpr, 0, 0, SPX.dpr, 0, 0);
    SPX.list = SPX.list.filter(e => {
        const el = now - e.t0; if (el >= e.dur) return false; if (el < 0) return true;
        g.save(); let ok = true;
        try { e.draw(g, el / e.dur, el); } catch (err) { ok = false; console.warn('spellfx', err); }
        g.restore(); return ok;
    });
    if (SPX.list.length) SPX.raf = requestAnimationFrame(spxFrame);
    else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SPX.cv.width, SPX.cv.height); SPX.cv.style.display = 'none'; }
}
// Weiches Leuchten (vorgerenderter Verlauf je Farbe) – schnell auch auf Tablets
function spxSprite(col) {
    let s = SPX.spr[col]; if (s) return s;
    s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, col); gr.addColorStop(0.22, col + 'd0'); gr.addColorStop(0.55, col + '40'); gr.addColorStop(1, col + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (SPX.spr[col] = s);
}
function sGlow(g, x, y, r, col, a) { if (a <= 0 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(spxSprite(col), x - r, y - r, r * 2, r * 2); }
const sLerp = (a, b, k) => a + (b - a) * k;
const sClamp = k => k < 0 ? 0 : k > 1 ? 1 : k;
const sEaseOut = k => 1 - Math.pow(1 - k, 3);
const sEaseIn = k => k * k;
const sFade = (k, a = 0.12, b = 0.7) => k < a ? k / a : k > b ? Math.max(0, 1 - (k - b) / (1 - b)) : 1;
const sRnd = (a, b) => a + Math.random() * (b - a);

// ---------------------------------------------------------------- Gemalte Texturen (icons/fx/*.webp: weiß, Helligkeit = Deckkraft)
// Eingefärbt je Palette in vier Stufen (dunkle Stellen P[3] … hellste P[0]) – nur über Compositing, nie getImageData:
// so geht es auch bei direkt geöffneter index.html (file://). Fertige Farben liegen in SPX.tint; je Partie neu (spxPreload).
const SPX_TEX = ['bubble', 'wave', 'icering', 'iceburst', 'iceframe', 'icesheet', 'shard', 'impact', 'flare', 'flame', 'smoke', 'rune', 'crest', 'slash', 'vines'];
// Lage des Rings in der Textur (Anteil des halben Bildes) – so trifft der Ring genau den gewünschten Radius
const SPX_RINGR = { bubble: 0.89, wave: 0.79, icering: 0.6, rune: 0.95 };
function spxTexLoad() {
    if (SPX.tex) return SPX.tex;
    SPX.tex = {}; SPX.tint = {};
    for (const n of SPX_TEX) { const im = new Image(); im.src = 'icons/fx/' + n + '.webp'; SPX.tex[n] = im; if (im.decode) im.decode().catch(() => { }); }
    return SPX.tex;
}
function spxWarm() { return Promise.all(Object.values(spxTexLoad()).map(i => i.decode().catch(() => { }))); }   // Prüfstand/Tests: warten, bis alles da ist
// dark: nur die dunkelste Farbe (Rauchschatten, deckend gezeichnet)
function spxTint(name, P, dark) {
    const im = spxTexLoad()[name]; if (!im || !im.complete || !im.naturalWidth) return null;
    if (name === 'vines') return im;
    const key = name + P[0] + P[2] + P[3] + (dark ? 'd' : ''); if (SPX.tint[key]) return SPX.tint[key];
    const w = im.naturalWidth, h = im.naturalHeight, mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const out = mk(), og = out.getContext('2d'), tmp = mk(), tg = tmp.getContext('2d');
    const layer = (col, sq) => {                                                          // sq: so oft mit sich selbst malnehmen (Helligkeit hoch 1, 2, 4, 8)
        tg.globalCompositeOperation = 'copy'; tg.drawImage(im, 0, 0);
        tg.globalCompositeOperation = 'destination-in'; for (let i = 0; i < sq; i++) tg.drawImage(tmp, 0, 0);
        tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, w, h);
        og.drawImage(tmp, 0, 0);
    };
    if (dark) layer(P[3], 0); else { layer(P[3], 0); layer(P[2], 1); layer(P[1], 2); layer(P[0], 3); }
    return (SPX.tint[key] = out);
}
// Welche Texturen eine Vorlage braucht: beim Partiestart in Ruhepausen einfärben, sonst ruckelt der erste Zauber
const SPX_USE = { nova: 'wave impact', bolt: 'smoke impact flare wave', arrow: 'shard impact flare wave', beam: 'impact wave flare', lightning: 'impact', shield: 'bubble smoke flare wave', heal: 'rune smoke flare', roots: '',
    smoke: 'smoke', slash: 'slash impact flare', claw: 'slash impact flare', aura: 'rune wave flare', rain: 'smoke', ground: 'rune wave', dash: 'smoke impact flare wave', grip: 'smoke flame flare impact wave',
    drain: 'smoke flare', poof: 'smoke', morph: 'rune smoke flare', freeze: 'iceframe icesheet iceburst shard smoke flare', explode: 'impact wave smoke' };
const SPX_USE_KIND = { ice: 'icering iceburst shard smoke', fire: 'flame', smoke: 'smoke', light: 'flare' };
function spxWarmTints(pairs) {
    const jobs = new Map(), add = (n, pn, dark) => { if (SPX_PAL[pn]) jobs.set(n + pn + (dark ? 'd' : ''), [n, SPX_PAL[pn], dark]); };
    for (const [t, pn] of pairs) {
        const kind = spxKind(pn), crest = t === 'shield' && (pn === 'steel' || pn === 'rage'), own = t === 'shield' && kind !== 'ice' || t === 'aura' || t === 'heal' || t === 'freeze' || t === 'slash' || t === 'claw';
        const need = (crest ? 'crest flare wave' : SPX_USE[t] || '') + (own ? '' : ' ' + SPX_USE_KIND[kind]);
        for (const n of need.split(' ')) if (n) add(n, pn);
        if (/smoke|slash/.test(need) && !own || t === 'slash' || t === 'claw') add(own ? 'slash' : 'smoke', pn, true);
    }
    const q = [...jobs.values()], idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 60), game = SPX.game;
    const step = () => { if (SPX.game !== game || !q.length) return; if (!SPX.raf) { const j = q.shift(), c = spxTint(...j); if (c && c.getContext) { const w = spxWarmCv(); w.drawImage(c, 0, 0, 1, 1); } } idle(step); };   // nicht während ein Effekt läuft
    spxWarm().then(() => idle(step));
}
function spxWarmCv() { return SPX.warm || (SPX.warm = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')); }
// Textur mittig zeichnen; w/h = Größe, rot = Drehung, sy = Stauchung nach der Drehung (liegende Kreise)
function sTex(g, name, P, x, y, w, h, a, rot = 0, sy = 1, dark = false) {
    if (a <= 0.004 || w <= 0 || h <= 0) return;
    const c = spxTint(name, P, dark); if (!c) return;
    g.save(); if (g.globalCompositeOperation === 'lighter') g.globalCompositeOperation = 'screen';   // screen: überlagertes Leuchten brennt nicht zu Weiß aus
    g.globalAlpha = Math.min(1, a); g.translate(x, y); if (sy !== 1) g.scale(1, sy); if (rot) g.rotate(rot);
    g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
}
// Ring-Textur so, dass der Ring auf Radius r liegt
function sRing(g, name, P, x, y, r, a, rot = 0, sy = 1) { const d = 2 * r / SPX_RINGR[name]; sTex(g, name, P, x, y, d, d, a, rot, sy); }
// Weicher senkrechter Lichtstreif (statt gezeichneter Linie)
function sStreak(g, x, y, w, h, col, a) { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(spxSprite(col), x - w, y - h / 2, w * 2, h); }
// Lichtsäule: seitlich weich, oben hell, läuft unten sanft aus (vorgerendert je Farbe)
function sColumn(g, x, y0, y1, w, col, a) {
    if (a <= 0) return; const key = '|' + col; let s = SPX.spr[key];
    if (!s) {
        s = SPX.spr[key] = document.createElement('canvas'); s.width = 64; s.height = 128; const c = s.getContext('2d');
        let gr = c.createLinearGradient(0, 0, 64, 0); [[0, '00'], [0.2, '18'], [0.36, '70'], [0.5, 'ff'], [0.64, '70'], [0.8, '18'], [1, '00']].forEach(([o, h]) => gr.addColorStop(o, col + h)); c.fillStyle = gr; c.fillRect(0, 0, 64, 128);
        gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#000'); gr.addColorStop(0.62, '#000'); gr.addColorStop(0.85, '#0006'); gr.addColorStop(1, '#0000'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = gr; c.fillRect(0, 0, 64, 128);
    }
    g.globalAlpha = Math.min(1, a); g.drawImage(s, x - w / 2, y0, w, y1 - y0);
}
// Wie eine Schule „aufschlägt“: Eis splittert, Feuer lodert, Schatten raucht, sonst Lichtfunken
const spxKind = pn => pn === 'frost' ? 'ice' : pn === 'fire' || pn === 'rage' ? 'fire' : pn === 'fel' ? 'fire' : ['shadow', 'unholy', 'poison', 'earth'].includes(pn) ? 'smoke' : 'light';
const spxPalName = P => { for (const k in SPX_PAL) if (SPX_PAL[k] === P) return k; return ''; };

// Funkenregen aus einem Punkt
function spxBurst(x, y, P, o = {}) {
    const n = o.n || 18, ps = [];
    for (let i = 0; i < n; i++) {
        const a = o.ang != null ? o.ang + (Math.random() - 0.5) * (o.spread || S_TAU) : Math.random() * S_TAU;
        ps.push({ a, v: (o.spd || 0.28) * sRnd(0.35, 1.1), s: (o.size || 7) * sRnd(0.5, 1.2), c: P[i % 3], l: sRnd(0.55, 1) });
    }
    spxAdd(o.delay || 0, o.dur || 750, (g, k, el) => {
        g.globalCompositeOperation = 'lighter';
        for (const p of ps) {
            const kk = k / p.l; if (kk >= 1) continue;
            const d = p.v * el * (1 - kk * 0.55);
            sGlow(g, x + Math.cos(p.a) * d, y + Math.sin(p.a) * d + (o.grav || 0) * el * el * 0.0006 - (o.rise || 0) * el, p.s * (1 - kk * 0.7), p.c, 1 - kk);
        }
    });
}
// Druckwelle
function spxRing(x, y, r0, r1, P, o = {}) {
    const rot = Math.random() * S_TAU;
    spxAdd(o.delay || 0, o.dur || 500, (g, k) => {
        g.globalCompositeOperation = 'lighter';
        sRing(g, o.tex || 'wave', P, x, y, sLerp(r0, r1, sEaseOut(k)), Math.pow(1 - k, 1.4) * (o.a || 0.9), rot + k * 0.25, o.sy || 1);
    });
}
function spxFlash(t, P, o = {}) {
    spxAdd(o.delay || 0, o.dur || 380, (g, k) => { g.globalCompositeOperation = 'lighter'; sGlow(g, t.x, t.y, t.w * (o.r || 0.9) * (0.7 + k * 0.6), P[o.c || 1], (1 - k) * (o.a || 0.9)); });
}
// Wolken aus einer Textur (Rauch, Flammen, Eisnebel): quellen auf, drehen sich, verwehen
function spxPuffs(x, y, P, o = {}) {
    const n = o.n || 7, ps = [], tex = o.tex || 'smoke';
    for (let i = 0; i < n; i++) { const a = i / n * S_TAU + sRnd(-0.5, 0.5); ps.push({ a, d: sRnd(0.25, 1) * (o.r || 60), s: sRnd(0.7, 1.25) * (o.size || 80), r: sRnd(0, S_TAU), v: sRnd(-0.9, 0.9), t: sRnd(0, 0.18) }); }
    spxAdd(o.delay || 0, o.dur || 800, (g, k) => {
        for (const p of ps) {
            const kk = (k - p.t) / (1 - p.t); if (kk <= 0) continue;
            const e = sEaseOut(kk), px = x + Math.cos(p.a) * p.d * e, py = y + Math.sin(p.a) * p.d * e - (o.rise || 0) * kk, sz = p.s * (0.45 + 0.75 * e), al = Math.min(1, kk * 9) * Math.pow(1 - kk, 1.3) * (o.a || 1), rot = p.r + p.v * kk;
            if (o.dark) { g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, px, py, sz * 1.15, sz * 1.15, al * o.dark, rot, 1, true); }
            g.globalCompositeOperation = 'lighter'; sTex(g, tex, P, px, py, sz, sz, al * (o.lit == null ? 1 : o.lit), rot);
        }
    });
}
// Splitter fliegen weg, drehen sich und fallen
function spxShards(x, y, P, o = {}) {
    const n = o.n || 9, ps = [];
    for (let i = 0; i < n; i++) { const a = i / n * S_TAU + sRnd(-0.3, 0.3); ps.push({ a, x: x + Math.cos(a) * (o.rx || 0) * sRnd(0.4, 1), y: y + Math.sin(a) * (o.ry || 0) * sRnd(0.4, 1), v: sRnd(0.5, 1.1) * (o.spd || 0.22), s: sRnd(0.55, 1.15) * (o.size || 34), sp: sRnd(-3, 3), l: sRnd(0.7, 1) }); }
    spxAdd(o.delay || 0, o.dur || 700, (g, k, el) => {
        for (const p of ps) {
            const kk = k / p.l; if (kk >= 1) continue;
            const d = p.v * el * (1 - kk * 0.4), px = p.x + Math.cos(p.a) * d, py = p.y + Math.sin(p.a) * d + el * el * 0.00022, rot = p.a + Math.PI / 2 + p.sp * kk, al = kk < 0.55 ? 1 : 1 - (kk - 0.55) / 0.45;
            g.globalCompositeOperation = 'source-over'; sTex(g, 'shard', P, px, py, p.s * 0.2, p.s, al, rot);
            g.globalCompositeOperation = 'lighter'; sTex(g, 'shard', P, px, py, p.s * 0.2, p.s, al * 0.3, rot);
        }
    });
}
// Einschlag am Ziel je nach Schule: Eis splittert, Feuer lodert, Schatten raucht, Licht sprüht Funken
function spxImpact(t, P, delay, s = 1) {
    const kind = spxKind(spxPalName(P)), rot = sRnd(0, S_TAU);
    spxFlash(t, P, { delay, r: 0.85 * s, a: 0.8 });
    spxAdd(delay, kind === 'ice' ? 620 : 480, (g, k) => {
        const e = sEaseOut(k), d = t.w * s, a = Math.pow(1 - k, 1.5);
        if (kind === 'ice') { g.globalCompositeOperation = 'source-over'; sTex(g, 'iceburst', P, t.x, t.y, d * (0.7 + 0.75 * e), d * (0.7 + 0.75 * e), a, rot); }
        g.globalCompositeOperation = 'lighter';
        if (kind === 'ice') sTex(g, 'iceburst', P, t.x, t.y, d * (0.7 + 0.75 * e), d * (0.7 + 0.75 * e), a * 0.3, rot);
        else sTex(g, 'impact', P, t.x, t.y, d * (0.6 + 1.1 * e), d * (0.6 + 1.1 * e), a, rot);
        sTex(g, 'flare', P, t.x, t.y, d * (1.5 - 0.5 * k), d * (1.5 - 0.5 * k), a * a, 0.2);
    });
    if (kind === 'ice') { spxShards(t.x, t.y, P, { delay, n: 8, spd: 0.24 * s, size: 30 * s }); spxPuffs(t.x, t.y, P, { delay, n: 5, r: t.w * 0.4 * s, size: t.w * 0.7 * s, dur: 900, a: 0.35 }); }
    else if (kind === 'fire') spxPuffs(t.x, t.y, P, { delay, tex: 'flame', n: 5, r: t.w * 0.26 * s, size: t.w * 0.72 * s, dur: 620, rise: 18, dark: 0.35 });
    else if (kind === 'smoke') spxPuffs(t.x, t.y, P, { delay, n: 6, r: t.w * 0.34 * s, size: t.w * 0.75 * s, dur: 820, rise: 14, dark: 0.7 });
    spxBurst(t.x, t.y, P, { delay, n: Math.round(12 * s), spd: 0.3 * s, size: 4.5 });
    spxRing(t.x, t.y, t.w * 0.15, t.w * 0.75 * s, P, { delay, dur: 450, a: 0.7 });
}
// Zackige Linie (Blitz) mit festem Zufall je Zeitfenster → flackert
function spxJag(a, b, seed, rough = 0.18) {
    let r = seed * 9301 + 49297; const R = () => { r = (r * 9301 + 49297) % 233280; return r / 233280 - 0.5; };
    let pts = [{ x: a.x, y: a.y }, { x: b.x, y: b.y }], off = Math.hypot(b.x - a.x, b.y - a.y) * rough;
    for (let lv = 0; lv < 5; lv++) {
        const np = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
            const p = pts[i - 1], q = pts[i], dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, o = R() * off;
            np.push({ x: (p.x + q.x) / 2 - dy / L * o, y: (p.y + q.y) / 2 + dx / L * o }, q);
        }
        pts = np; off *= 0.5;
    }
    return pts;
}
function spxPath(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); }

// ============================================================================
// Vorlagen. C = { src, tg[], pal (Farben), pn (Name), s (Größe), at(uid) (Startzeit je Ziel), sideR }
// Rückgabe: { uid: ms bis zum Einschlag } (für Schadenszahlen)
// ============================================================================
const SPX_T = {
    // Ring, der sich vom Zaubernden über das Feld ausbreitet (Frost Nova, Feuer-Nova, Arcane Explosion, Holy Nova, Thunder Clap)
    nova(C) {
        const o = C.src, P = C.pal, tg = C.tg, dur = 1000;
        const R = Math.max(innerHeight * 0.45, ...tg.map(t => Math.hypot(t.x - o.x, t.y - o.y) + t.w * 0.7));
        const rad = k => R * (1 - Math.pow(1 - k, 2.2));
        const kind = C.pn === 'steel' ? 'blade' : spxKind(C.pn), rot = sRnd(0, S_TAU);
        spxAdd(0, 420, (g, k) => { g.globalCompositeOperation = 'lighter'; sGlow(g, o.x, o.y, o.w * (0.9 + k * 1.2) * C.s, P[1], (1 - k) * 0.8); sGlow(g, o.x, o.y, o.w * 1.6 * C.s, P[2], (1 - k) * 0.7);
            sTex(g, kind === 'ice' ? 'iceburst' : 'impact', P, o.x, o.y, o.w * (1 + k * 2.2) * C.s, o.w * (1 + k * 2.2) * C.s, 1 - k, rot); });
        // Mitgetragene Teilchen: Eissplitter, Flammen, Rauch, Klingen oder Funken
        const N = { ice: 110, fire: 26, smoke: 24, blade: 14, light: 40 }[kind], sh = [];
        for (let i = 0; i < N; i++) sh.push({ a: i / N * S_TAU + sRnd(-0.12, 0.12), f: sRnd(0.84, 1.02), s: sRnd(0.7, 1.3), c: P[i % 3], r: sRnd(-0.35, 0.35), v: sRnd(-1.2, 1.2) });
        spxAdd(0, dur, (g, k) => {
            const r = rad(k), a = 1 - sEaseIn(k);
            g.globalCompositeOperation = 'lighter';
            const gr = g.createRadialGradient(o.x, o.y, r * 0.35, o.x, o.y, r * 1.02);
            gr.addColorStop(0, P[3] + '00'); gr.addColorStop(0.7, P[2] + '1c'); gr.addColorStop(0.93, P[2] + '55'); gr.addColorStop(1, P[2] + '00');
            g.globalAlpha = a * 0.8; g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, r * 1.02, 0, S_TAU); g.fill();
            // Der gemalte Eisring nur nah am Zaubernden (sonst würde er riesig und deckte das Feld zu), außen tragen ihn einzelne Splitter
            if (kind === 'ice') { g.globalCompositeOperation = 'source-over'; const near = a * sClamp(1.5 - r / (o.w * 2.6)); sRing(g, 'icering', P, o.x, o.y, r * 0.86, near * 0.7, rot + 0.4); sRing(g, 'icering', P, o.x, o.y, r * 0.95, near, rot); g.globalCompositeOperation = 'lighter'; sRing(g, 'wave', P, o.x, o.y, r, a * 0.8, -rot); }
            else { sRing(g, 'wave', P, o.x, o.y, r, a, rot + k * 0.3); sRing(g, 'wave', P, o.x, o.y, r * 0.93, a * 0.5, -rot - k * 0.4); }
            for (const p of sh) {
                const d = r * p.f, x = o.x + Math.cos(p.a) * d, y = o.y + Math.sin(p.a) * d;
                if (kind === 'ice') { const L = o.w * 0.62 * p.s * C.s * Math.min(1, r / (o.w * 2.2)), sp = p.a + Math.PI / 2 + p.r * 0.7; g.globalCompositeOperation = 'source-over'; sTex(g, 'shard', P, x, y, L * 0.2, L, a, sp); g.globalCompositeOperation = 'lighter'; }
                else if (kind === 'blade') { const L = 130 * p.s * C.s; sTex(g, 'slash', P, x, y, L, L * 0.24, a, p.a + Math.PI / 2 + p.r * 0.5); }
                else if (kind === 'light') sTex(g, 'flare', P, x, y, 38 * p.s * C.s * (1.1 - k * 0.5), 38 * p.s * C.s * (1.1 - k * 0.5), a, p.r);
                else { const z = (kind === 'fire' ? 78 : 105) * p.s * C.s * (0.5 + 0.8 * k); if (kind === 'smoke') { g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, x, y, z * 1.1, z * 1.1, a * 0.5, p.a + p.v * k, 1, true); g.globalCompositeOperation = 'lighter'; }
                    sTex(g, kind === 'fire' ? 'flame' : 'smoke', P, x, y, z, z, a * 0.75, p.a + p.v * k); }
            }
        });
        const hits = {};
        tg.forEach(t => {
            const d = Math.hypot(t.x - o.x, t.y - o.y), kk = 1 - Math.pow(1 - Math.min(0.98, d / R), 1 / 2.2);
            hits[t.uid] = kk * dur;
            spxBurst(t.x, t.y, P, { delay: kk * dur, n: 10, spd: 0.2, size: 5 });
            if (kind === 'ice') spxShards(t.x, t.y, P, { delay: kk * dur, n: 6, spd: 0.16, size: 28 });
        });
        return hits;
    },
    // Geschoss mit Schweif (Fireball, Frostbolt, Shadow Bolt, Death Coil …)
    bolt(C) {
        const P = C.pal, o = C.src, hits = {}, kind = spxKind(C.pn);
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 120, dist = Math.hypot(t.x - o.x, t.y - o.y) || 1, T = Math.max(300, Math.min(650, dist / 1.4));
            const nx = -(t.y - o.y) / dist, ny = (t.x - o.x) / dist, bend = sRnd(-0.18, 0.18) * dist;
            const pos = k => { const e = k * (0.6 + 0.4 * k); return { x: sLerp(o.x, t.x, e) + nx * bend * Math.sin(Math.PI * e), y: sLerp(o.y, t.y, e) + ny * bend * Math.sin(Math.PI * e) }; };
            const sz = 20 * C.s, tail = [], tex = kind === 'fire' ? 'flame' : 'smoke';
            for (let j = 0; j < 13; j++) tail.push({ r: sRnd(0, S_TAU), ox: sRnd(-1, 1), oy: sRnd(-1, 1) });
            spxAdd(d0, T, (g, k, el) => {
                g.globalCompositeOperation = 'lighter';
                for (let j = 12; j >= 1; j--) {
                    const kk = k - j * 0.024; if (kk < 0) continue; const p = pos(kk), q = tail[j], u = j / 13, z = sz * (2.6 - u * 0.9), x = p.x + q.ox * u * sz * 0.7, y = p.y + q.oy * u * sz * 0.7;
                    if (kind === 'smoke') { g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, x, y, z * 1.4, z * 1.4, (1 - u) * 0.6, q.r + el / 300, 1, true); g.globalCompositeOperation = 'lighter'; }
                    sGlow(g, p.x, p.y, sz * (1.4 - u), P[2], (1 - u) * 0.35);
                    sTex(g, tex, P, x, y, z, z, (1 - u) * (kind === 'light' ? 0.5 : 0.85), q.r + el / 260);
                }
                const p = pos(k), p2 = pos(Math.min(1, k + 0.02)), p1 = pos(Math.max(0, k - 0.02)), dir = Math.atan2(p2.y - p1.y, p2.x - p1.x);
                sGlow(g, p.x, p.y, sz * 2.2, P[2], 0.7);
                if (kind === 'ice') {
                    for (const [off, len, rr] of [[-0.42, 3.2, -0.1], [0.42, 3.2, 0.1], [0, 5, 0]]) {
                        const x = p.x - Math.sin(dir) * off * sz, y = p.y + Math.cos(dir) * off * sz;
                        g.globalCompositeOperation = 'source-over'; sTex(g, 'shard', P, x, y, sz * len * 0.24, sz * len, 1, dir + Math.PI / 2 + rr);
                        g.globalCompositeOperation = 'lighter'; sTex(g, 'shard', P, x, y, sz * len * 0.24, sz * len, 0.8, dir + Math.PI / 2 + rr);
                    }
                } else if (kind === 'fire') { sTex(g, 'flame', P, p.x, p.y, sz * 3.4, sz * 3.4, 1, el / 90); sTex(g, 'flame', P, p.x, p.y, sz * 2.4, sz * 2.4, 1, -el / 70); sGlow(g, p.x, p.y, sz * 0.9, P[0], 0.9); }
                else { sTex(g, 'smoke', P, p.x, p.y, sz * 4.2, sz * 4.2, 1, el / 110); sTex(g, 'flame', P, p.x, p.y, sz * 2.8, sz * 2.8, 0.9, -el / 90); sGlow(g, p.x, p.y, sz * 1.1, P[1], 0.8); sGlow(g, p.x, p.y, sz * 0.6, P[0], 1); sTex(g, 'flare', P, p.x, p.y, sz * 3.6, sz * 3.6, 0.55, el / 400); }
            });
            spxImpact(t, P, d0 + T, C.s);
            spxHit(hits, t.uid, d0 + T);
        });
        return hits;
    },
    // Schneller Pfeil / Schuss (Aimed Shot, Arcane Shot, Multi-Shot)
    arrow(C) {
        const P = C.pal, o = C.src, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 70, dist = Math.hypot(t.x - o.x, t.y - o.y) || 1, T = Math.max(160, Math.min(320, dist / 3)), dir = Math.atan2(t.y - o.y, t.x - o.x);
            spxAdd(d0, T + 120, (g, k, el) => {
                const kh = sClamp(el / T), kt = sClamp((el - 90) / T);
                const hx = sLerp(o.x, t.x, kh), hy = sLerp(o.y, t.y, kh), tx = sLerp(o.x, t.x, kt), ty = sLerp(o.y, t.y, kt), L = Math.hypot(hx - tx, hy - ty), a = kh < 1 ? 1 : 1 - (el - T) / 120;
                g.globalCompositeOperation = 'lighter';
                g.save(); g.translate((hx + tx) / 2, (hy + ty) / 2); g.rotate(dir + Math.PI / 2); sStreak(g, 0, 0, 11 * C.s, L * 1.25, P[2], a * 0.8); sStreak(g, 0, -L * 0.1, 4 * C.s, L, P[0], a); g.restore();
                if (kh < 1) { sTex(g, 'shard', P, hx, hy, 11 * C.s, 52 * C.s, 1, dir + Math.PI / 2); sTex(g, 'shard', P, hx, hy, 11 * C.s, 52 * C.s, 1, dir + Math.PI / 2); sGlow(g, hx, hy, 14 * C.s, P[1], 0.6); }
            });
            spxImpact(t, P, d0 + T, 0.8 * C.s);
            spxHit(hits, t.uid, d0 + T);
        });
        return hits;
    },
    // Lichtsäule von oben (Moonfire, Smite, Holy Light, Hammer of Wrath, Starfire)
    beam(C) {
        const P = C.pal, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 90, w = t.w * 0.55 * C.s, rot = sRnd(0, S_TAU), rays = [];
            for (let j = 0; j < 7; j++) rays.push({ x: sRnd(-0.42, 0.42), w: sRnd(0.05, 0.16), v: sRnd(-0.12, 0.12), a: sRnd(0.35, 0.8) });
            spxAdd(d0, 950, (g, k) => {
                const a = k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88, ww = w * (k < 0.12 ? 0.25 + 0.75 * k / 0.12 : 1 - (k - 0.12) * 0.55);
                const y0 = Math.min(-20, t.y - t.h), y1 = t.y + t.h * 0.62;
                g.globalCompositeOperation = 'lighter';
                sColumn(g, t.x, y0, y1, ww * 2.6, P[2], a * 0.6); sColumn(g, t.x, y0, y1, ww * 1.4, P[1], a * 0.6); sColumn(g, t.x, y0, y1, ww * 0.5, P[0], a * 0.85);
                for (const r of rays) sColumn(g, t.x + (r.x + r.v * k) * w * 2, y0, y1 - t.h * 0.3 * r.a, w * r.w * 2.4, P[1], a * r.a * 0.6);
                sGlow(g, t.x, t.y, t.w * 0.75 * C.s, P[1], a * 0.55);
                sTex(g, 'impact', P, t.x, t.y, t.w * (1 + k * 0.8) * C.s, t.w * (1 + k * 0.8) * C.s, a * a, rot);
                sRing(g, 'wave', P, t.x, t.y + t.h * 0.42, t.w * (0.35 + 0.5 * sEaseOut(k)) * C.s, a * 0.9, rot, 0.3);
                sTex(g, 'flare', P, t.x, t.y, t.w * 1.6 * C.s, t.w * 1.6 * C.s, a * a * 0.9);
            });
            spxBurst(t.x, t.y, P, { delay: d0 + 120, n: 14, spd: 0.15, rise: 0.08, size: 5 });
            hits[t.uid] = d0 + 130;
        });
        return hits;
    },
    // Blitz, springt von Ziel zu Ziel (Lightning Bolt, Chain Lightning)
    lightning(C) {
        const P = C.pal, pts = [C.src, ...C.tg], hits = {};
        for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i], d0 = C.at(b.uid) + (i - 1) * 150, rot = sRnd(0, S_TAU);
            spxAdd(d0, 520, (g, k, el) => {
                const al = k < 0.08 ? 1 : 1 - (k - 0.08) / 0.92, step = Math.floor(el / 45), seed = step + i * 17;
                const path = spxJag(a, b, seed, 0.15);
                g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
                const forks = [[7, 0.5, 1], [14, -0.6, 0.8], [21, 0.4, 0.7]].map(([q, turn, len], m) => { const p = path[q], dir = Math.atan2(b.y - a.y, b.x - a.x) + turn + Math.sin(seed * 3 + m) * 0.3, L = 90 * len * C.s; return spxJag(p, { x: p.x + Math.cos(dir) * L, y: p.y + Math.sin(dir) * L }, seed + 3 + m, 0.25); });
                [[22, P[3], 0.12], [12, P[3], 0.25], [6, P[2], 0.6], [2.2, P[0], 1]].forEach(([lw, c, aa]) => {
                    g.globalAlpha = al * aa; g.strokeStyle = c; g.lineWidth = lw * C.s; spxPath(g, path); g.stroke();
                    if (lw < 15) for (const f of forks) { g.lineWidth = lw * 0.5 * C.s; spxPath(g, f); g.stroke(); }
                });
                sGlow(g, b.x, b.y, b.w * 0.6, P[1], al * 0.6); sGlow(g, a.x, a.y, a.w * 0.35, P[1], al * 0.6);
                sTex(g, 'impact', P, b.x, b.y, b.w * (0.9 + k * 0.5) * C.s, b.w * (0.9 + k * 0.5) * C.s, al, rot + step);
            });
            spxBurst(b.x, b.y, P, { delay: d0 + 30, n: 16, spd: 0.35, size: 4 });
            hits[b.uid] = d0 + 40;
        }
        return hits;
    },
    // Schutz: magische Schulen als Energieblase, Stahl/Wut (Shield Wall, Last Stand …) als leuchtendes Schild vor der Karte
    shield(C) {
        const P = C.pal, hits = {}, crest = C.pn === 'steel' || C.pn === 'rage', ice = C.pn === 'frost';
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 100, rx = t.w * 0.76 * C.s, ry = t.h * 0.64 * C.s, rot = sRnd(0, S_TAU), tw = [];
            for (let j = 0; j < 7; j++) tw.push({ a: sRnd(0, S_TAU), r: sRnd(0.86, 1), t: j / 7, s: sRnd(20, 40) });
            spxAdd(d0, 1600, (g, k, el) => {
                const u = sClamp(k / 0.14), sc = 1 + (1 - u) * (crest ? 0.55 : -0.45) + Math.sin(u * Math.PI) * 0.06 + (k > 0.7 ? (k - 0.7) * 0.35 : 0);
                const a = sClamp(k / 0.06) * (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3), pulse = 0.88 + 0.12 * Math.sin(el / 130);
                if (crest) {
                    const h = t.h * 1.16 * C.s * sc, w = h * 0.723;
                    g.globalCompositeOperation = 'source-over'; sTex(g, 'crest', P, t.x, t.y, w, h, a * 0.9);
                    g.globalCompositeOperation = 'lighter'; sTex(g, 'crest', P, t.x, t.y, w, h, a * 0.4 * pulse);
                    const sw = sClamp((k - 0.16) / 0.3);                                          // Glanzlicht läuft einmal über den Rand
                    if (sw > 0 && sw < 1) sTex(g, 'flare', P, t.x - w * 0.34 + w * 0.68 * sw, t.y - h * 0.33, t.w * 0.8, t.w * 0.8, Math.sin(Math.PI * sw) * a, sw);
                    return;
                }
                const ys = ry / rx;
                g.globalCompositeOperation = 'lighter';
                g.save(); g.translate(t.x, t.y); g.scale(sc, sc * ys);
                const gr = g.createRadialGradient(0, -rx * 0.25, rx * 0.2, 0, 0, rx);                // leichte Tönung, zum Rand dichter
                gr.addColorStop(0, P[2] + '00'); gr.addColorStop(0.7, P[2] + '22'); gr.addColorStop(0.97, P[2] + '6a'); gr.addColorStop(1, P[2] + '00');
                g.globalAlpha = a * pulse; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, S_TAU); g.fill();
                g.restore();
                if (ice) { g.globalCompositeOperation = 'source-over'; sRing(g, 'icering', P, t.x, t.y, rx * 0.92 * sc, a * 0.95, rot, ys); g.globalCompositeOperation = 'lighter'; }
                sRing(g, 'bubble', P, t.x, t.y, rx * sc, a * pulse * (ice ? 0.6 : 0.95), rot + el / 1500, ys);
                sRing(g, 'bubble', P, t.x, t.y, rx * sc * 0.985, a * (ice ? 0.2 : 0.5), -rot - el / 1100, ys);
                sTex(g, 'smoke', P, t.x - rx * 0.36, t.y - ry * 0.56, rx * 0.95, rx * 0.5, a * 0.3, -0.5);   // weicher Glanz oben links
                if (C.pn === 'lightning') for (let m = 0; m < 3; m++) {                                 // Lightning Shield: Funken springen über den Rand
                    const st = Math.floor(el / 70), b0 = m / 3 * S_TAU + el / 420, b1 = b0 + 0.75, pt = b => ({ x: t.x + Math.cos(b) * rx * sc, y: t.y + Math.sin(b) * ry * sc }), pa = spxJag(pt(b0), pt(b1), st * 5 + m, 0.22);
                    g.lineJoin = 'round'; [[7, P[2], 0.35], [1.8, P[0], 1]].forEach(([lw, c, aa]) => { g.globalAlpha = a * aa; g.strokeStyle = c; g.lineWidth = lw; spxPath(g, pa); g.stroke(); });
                }
                for (const s of tw) { const q = (k * 2.2 + s.t) % 1, al = Math.pow(Math.sin(Math.PI * q), 3) * a; sTex(g, 'flare', P, t.x + Math.cos(s.a + el / 2600) * rx * s.r * sc, t.y + Math.sin(s.a + el / 2600) * ry * s.r * sc, s.s, s.s, al, q); }
            });
            spxFlash(t, P, { delay: d0, r: 1.1, a: 0.6 });
            spxRing(t.x, t.y, t.w * 0.5, t.w * 1.15 * C.s, P, { delay: d0 + (crest ? 180 : 60), dur: 520, a: 0.8 });
            hits[t.uid] = d0 + 150;
        });
        return hits;
    },
    // Heilung: Lichtkreis unter dem Ziel, aufsteigende Funken und Lichtsterne (Holy Light, Healing Wave, Renew, Rejuvenation)
    heal(C) {
        const P = C.pal, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 90, ps = [], rot = sRnd(0, S_TAU);
            for (let j = 0; j < 26; j++) ps.push({ x: sRnd(-0.48, 0.48) * t.w, y: sRnd(0.05, 0.5) * t.h, d: sRnd(0, 0.45), s: sRnd(2.5, 6) * C.s, c: P[j % 2], star: j % 3 === 0, r: sRnd(-0.5, 0.5) });
            spxAdd(d0, 1400, (g, k, el) => {
                g.globalCompositeOperation = 'lighter';
                const a = Math.sin(Math.PI * k);
                sGlow(g, t.x, t.y, t.w * 0.85 * C.s, P[2], a * 0.4);
                sRing(g, 'rune', P, t.x, t.y + t.h * 0.42, t.w * 0.62 * C.s, a * 0.9, rot + el / 1400, 0.3);
                sTex(g, 'smoke', P, t.x, t.y + t.h * (0.3 - k * 0.5), t.w * 1.15 * C.s, t.w * 1.15 * C.s, a * 0.4, rot + k * 0.8);
                for (const p of ps) {
                    const kk = (k - p.d) / (1 - p.d); if (kk <= 0) continue;
                    const x = t.x + p.x + Math.sin(el / 220 + p.x) * 5, y = t.y + p.y - kk * t.h * 0.9, al = Math.sin(Math.PI * kk);
                    if (p.star) { sTex(g, 'flare', P, x, y, p.s * 9, p.s * 9, al, p.r + kk * 0.6); sGlow(g, x, y, p.s * 2, P[2], al * 0.5); }
                    else { sGlow(g, x, y, p.s, p.c, al); sStreak(g, x, y + p.s * 2.5, p.s * 0.5, p.s * 6, P[1], al * 0.4); }
                }
            });
            hits[t.uid] = d0 + 250;
        });
        return hits;
    },
    // Ranken wachsen von unten um das Ziel (Entangling Roots, Earthbind)
    roots(C) {
        const P = SPX_PAL.vine, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 100, w = t.w * 1.32 * C.s, h = t.h * 1.22 * C.s;
            spxAdd(d0, 1900, (g, k, el) => {
                const grow = sEaseOut(sClamp(k / 0.35)), a = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1, sq = 1 - 0.05 * Math.sin(sClamp((k - 0.3) / 0.14) * Math.PI);   // zieht sich einmal zusammen
                const bot = t.y + h * 0.53, top = bot - h * 1.06 * grow;
                g.save(); g.beginPath(); g.moveTo(t.x - w, bot + 20);                                  // unregelmäßige Wuchskante statt gerader Schnitt
                for (let q = 0; q <= 14; q++) g.lineTo(t.x - w / 2 + w * q / 14, top + (grow < 1 ? Math.sin(q * 2.7) * h * 0.07 + (q % 2) * h * 0.05 : -30));
                g.lineTo(t.x + w, bot + 20); g.closePath(); g.clip();
                g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
                sTex(g, 'vines', P, t.x, t.y, w * sq, h, a); g.restore();
                g.globalCompositeOperation = 'lighter'; sGlow(g, t.x, t.y + t.h * 0.4, t.w * 0.8, SPX_PAL.nature[2], Math.sin(Math.PI * sClamp(k / 0.5)) * 0.45);
            });
            spxPuffs(t.x, t.y + t.h * 0.46, SPX_PAL.earth, { delay: d0, n: 6, r: t.w * 0.6, size: t.w * 0.55, dur: 800, a: 0.5, dark: 0.7 });
            spxBurst(t.x, t.y + t.h * 0.45, SPX_PAL.nature, { delay: d0, n: 12, spd: 0.12, rise: 0.05, size: 4 });
            hits[t.uid] = d0 + 400;
        });
        return hits;
    },
    // Dunkler Rauch / Fluch (Shadow Word: Pain, Corruption, Curse of Agony, Fear); Feuer-Paletten lodern
    smoke(C) {
        const P = C.pal, hits = {}, fire = spxKind(C.pn) === 'fire';
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 90, ps = [];
            for (let j = 0; j < 12; j++) ps.push({ a: j / 12 * S_TAU + sRnd(-0.3, 0.3), r: sRnd(0.12, 0.52), s: sRnd(0.65, 1.05), dir: j % 2 ? 1 : -1, r0: sRnd(0, S_TAU) });
            spxAdd(d0, 1600, (g, k, el) => {
                const a = Math.sin(Math.PI * Math.min(1, k * 1.3)) * (k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1);
                for (let pass = 0; pass < 2; pass++) for (const p of ps) {
                    const ang = p.a + el / 800 * p.dir, rr = p.r * t.w * (0.6 + k * 0.6), x = t.x + Math.cos(ang) * rr, y = t.y + Math.sin(ang) * rr * 1.1 - k * t.h * 0.2, z = p.s * t.w * (0.75 + k * 0.45) * C.s, rot = p.r0 + el / 1100 * p.dir;
                    if (!pass) { g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, x, y, z * 1.15, z * 1.15, a * (fire ? 0.4 : 0.75), rot, 1, true); }
                    else { g.globalCompositeOperation = 'lighter'; sTex(g, fire ? 'flame' : 'smoke', P, x, y, z * 0.85, z * 0.85, a * (fire ? 0.55 : 0.5), -rot); }
                }
                g.globalCompositeOperation = 'lighter'; sGlow(g, t.x, t.y, t.w * 0.5, P[2], a * 0.35);
            });
            spxBurst(t.x, t.y, P, { delay: d0 + 200, n: 12, spd: 0.14, rise: 0.05, size: 3.5, dur: 1200 });
            hits[t.uid] = d0 + 200;
        });
        return hits;
    },
    // Klingenhieb quer über das Ziel (Backstab, Mortal Strike, Execute); n Hiebe (x2/x3 → claw)
    slash(C) {
        const P = C.pal, hits = {}, n = C.n || 1;
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 90;
            for (let j = 0; j < n; j++) {
                const ang = (C.claw ? -1.1 : -0.75 + j * 0.9) + sRnd(-0.12, 0.12), L = t.h * (C.claw ? 1 : 1.2) * C.s, off = C.claw ? (j - (n - 1) / 2) * t.w * 0.22 : 0;
                const cx = t.x + Math.cos(ang + Math.PI / 2) * off, cy = t.y + Math.sin(ang + Math.PI / 2) * off, flip = j % 2 && !C.claw ? -1 : 1;
                spxAdd(d0 + j * (C.claw ? 40 : 110), 560, (g, k) => {
                    const head = sEaseOut(sClamp(k / 0.26)), fade = sClamp((k - 0.26) / 0.74), a = Math.pow(1 - fade, 1.6), H = L * 0.3 * (1 - fade * 0.55);
                    g.translate(cx, cy); g.rotate(ang); g.scale(1, flip);
                    const x0 = -L / 2 + fade * L * 0.12, w = L * head;                                 // zieht sich vom Ansatz über das Ziel, dünnt dann aus
                    g.globalCompositeOperation = 'source-over'; sTex(g, 'slash', P, x0 + w / 2, 0, w, H * 1.5, a * 0.45, 0, 1, true);
                    g.globalCompositeOperation = 'lighter'; sTex(g, 'slash', P, x0 + w / 2, 0, w, H * 1.3, a * 0.9); sTex(g, 'slash', P, x0 + w / 2, 0, w, H * 0.8, a * (C.pn === 'blood' ? 0.35 : 1));
                    if (head < 0.98) sTex(g, 'flare', P, x0 + w * 0.94, 0, 60 * C.s, 60 * C.s, 1, 0.4);
                });
            }
            const sp = C.pn === 'steel' ? ['#ffffff', '#ffe9a8', '#ff6a3d', '#7a2a10'] : P, r0 = sRnd(0, S_TAU);
            spxAdd(d0 + 110, 300, (g, k) => { g.globalCompositeOperation = 'lighter'; const z = t.w * (0.55 + 0.6 * sEaseOut(k)) * C.s; sTex(g, 'impact', sp, t.x, t.y, z, z, (1 - k) * 0.9, r0); });
            spxBurst(t.x, t.y, sp, { delay: d0 + 120, n: 14, spd: 0.4, size: 3.2, grav: 1 });
            if (C.pn === 'steel' || C.pn === 'blood' || C.pn === 'rage') spxBurst(t.x, t.y, SPX_PAL.blood.slice(1).concat('#5c0808'), { delay: d0 + 140, n: 8, spd: 0.18, size: 4, grav: 2 });
            if (C.pn === 'frost') spxShards(t.x, t.y, P, { delay: d0 + 120, n: 8, spd: 0.24, size: 28 });
            hits[t.uid] = d0 + 130;
        });
        return hits;
    },
    // Drei Krallenspuren (Claw, Shred, Maul, Swipe)
    claw(C) { return SPX_T.slash({ ...C, n: C.n || 3, claw: true }); },
    // Aufsteigendes Leuchten über einem Runenkreis (Stärkung: Innervate, Bloodlust, Battle Shout, Avenging Wrath, Formen, Auren)
    aura(C) {
        const P = C.pal, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 80, st = [], rot = sRnd(0, S_TAU);
            for (let j = 0; j < 16; j++) st.push({ x: sRnd(-0.5, 0.5) * t.w, v: sRnd(0.2, 0.42), o: sRnd(0, 400), L: sRnd(0.25, 0.6) * t.h, w: sRnd(2.5, 6), c: P[1 + j % 2], f: j % 3 === 0 });
            spxAdd(d0, 1600, (g, k, el) => {
                const a = Math.sin(Math.PI * k), by = t.y + t.h * 0.42;
                g.globalCompositeOperation = 'lighter';
                g.save(); g.translate(t.x, by); g.scale(1, 0.3); sGlow(g, 0, 0, t.w * 1.0 * C.s, P[2], a * 0.8); g.restore();
                sRing(g, 'rune', P, t.x, by, t.w * 0.72 * C.s * (0.7 + 0.3 * sEaseOut(sClamp(k * 3))), a, rot + el / 1200, 0.3);
                sRing(g, 'wave', P, t.x, by - t.h * 0.95 * sEaseOut(k), t.w * 0.62 * C.s, a * 0.55, -rot, 0.26);   // Lichtring steigt an der Karte hoch
                sGlow(g, t.x, t.y, t.w * 0.8 * C.s, P[2], a * 0.3);
                for (const s of st) {
                    const H = t.h * 1.1, q = ((el * s.v + s.o) % H) / H, y = by - q * H, x = t.x + s.x, al = a * Math.sin(Math.PI * q);
                    sStreak(g, x, y, s.w * C.s, s.L, s.c, al * 0.9);
                    if (s.f) sTex(g, 'flare', P, x, y - s.L * 0.2, 30 * C.s, 30 * C.s, al, q);
                }
            });
            hits[t.uid] = d0 + 300;
        });
        return hits;
    },
    // Regen aus Geschossen über einem Bereich (Blizzard, Rain of Fire, Hurricane, Volley)
    rain(C) {
        const P = C.pal, R = C.area, drops = [], kind = C.pn === 'steel' ? 'arrow' : spxKind(C.pn), mist = [];
        for (let j = 0; j < 64; j++) drops.push({ x: sRnd(R.x0, R.x1), y: sRnd(R.y0, R.y1), t: sRnd(0, 800), c: P[j % 3], s: sRnd(0.65, 1.3), r: sRnd(0, S_TAU) });
        for (let j = 0; j < 9; j++) mist.push({ x: sLerp(R.x0, R.x1, (j + 0.5) / 9), y: sRnd(R.y0 + (R.y1 - R.y0) * 0.3, R.y1), s: sRnd(0.8, 1.3), r: sRnd(0, S_TAU), v: sRnd(-0.5, 0.5) });
        const F = 380, dx = -0.35 * innerHeight * 0.5, dy = -innerHeight * 0.5, dir = Math.atan2(-dy, -dx) + Math.PI / 2;
        spxAdd(C.at(null), 1500, (g, k, el) => {
            const a = sFade(k, 0.1, 0.75), mz = (R.x1 - R.x0) / 9 * 3;
            for (const m of mist) {                                                                        // Boden: Nebel, Glut oder Staub
                if (kind === 'smoke' || kind === 'fire') { g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, m.x, m.y, mz * m.s, mz * m.s * 0.7, a * 0.35, m.v * k, 1, true); }
                g.globalCompositeOperation = 'lighter'; sTex(g, 'smoke', P, m.x + m.v * k * 60, m.y, mz * m.s, mz * m.s * 0.7, a * (kind === 'arrow' ? 0.12 : 0.32), m.v * k);
            }
            g.globalCompositeOperation = 'lighter';
            for (const d of drops) {
                const e = el - d.t; if (e < 0) continue;
                if (e < F) {
                    const u = e / F, x = d.x + dx * (1 - u), y = d.y + dy * (1 - u), L = 62 * d.s * C.s, fa = Math.min(1, u * 5);
                    g.save(); g.translate(x + dx * 0.06, y + dy * 0.06); g.rotate(dir); sStreak(g, 0, 0, 5 * d.s * C.s, L * 2.2, P[2], fa * 0.55); g.restore();
                    if (kind === 'ice' || kind === 'arrow') { const w = L * (kind === 'arrow' ? 0.1 : 0.2); g.globalCompositeOperation = 'source-over'; sTex(g, 'shard', P, x, y, w, L, fa, dir + Math.PI); g.globalCompositeOperation = 'lighter'; sTex(g, 'shard', P, x, y, w, L, fa * 0.7, dir + Math.PI); }
                    else if (kind === 'fire') { sTex(g, 'flame', P, x, y, 40 * d.s * C.s, 40 * d.s * C.s, fa, d.r + el / 120); sTex(g, 'flame', P, x + dx * 0.05, y + dy * 0.05, 28 * d.s * C.s, 28 * d.s * C.s, fa * 0.6, d.r - el / 120); sGlow(g, x, y, 9 * d.s, P[0], fa); }
                    else { sGlow(g, x, y, 11 * d.s * C.s, P[1], fa * 0.9); sTex(g, 'flare', P, x, y, 34 * d.s, 34 * d.s, fa * 0.7, d.r); }
                } else if (e < F + 320) {
                    const u = (e - F) / 320, z = (26 + 62 * sEaseOut(u)) * d.s * C.s;
                    sGlow(g, d.x, d.y, z * 0.45, P[2], (1 - u) * 0.5);
                    sTex(g, kind === 'ice' ? 'iceburst' : kind === 'fire' ? 'flame' : 'impact', P, d.x, d.y, z, z, Math.pow(1 - u, 1.3) * (kind === 'ice' ? 0.75 : 1), d.r, kind === 'ice' ? 0.6 : 1);
                }
            }
        });
        const hits = {}; C.tg.forEach(t => { hits[t.uid] = C.at(null) + F + 100; }); return hits;
    },
    // Leuchtender Runenkreis unter einem Bereich (Consecration, Death and Decay)
    ground(C) {
        const P = C.pal, R = C.area, cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2, rx = (R.x1 - R.x0) * 0.6, ry = (R.y1 - R.y0) * 0.55, ps = [], kind = spxKind(C.pn), rot = sRnd(0, S_TAU);
        for (let j = 0; j < 34; j++) ps.push({ a: sRnd(0, S_TAU), r: Math.sqrt(Math.random()), d: sRnd(0, 0.6), c: P[j % 3], s: sRnd(0.7, 1.3), q: sRnd(0, S_TAU), v: sRnd(-1, 1) });
        spxAdd(C.at(null), 1900, (g, k, el) => {
            const a = sFade(k, 0.15, 0.7), open = 0.75 + 0.25 * sEaseOut(sClamp(k * 4)), pulse = 0.85 + 0.15 * Math.sin(el / 160);
            g.globalCompositeOperation = 'lighter';
            g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx * open); gr.addColorStop(0, P[2] + '50'); gr.addColorStop(0.6, P[2] + '34'); gr.addColorStop(1, P[2] + '00');
            g.globalAlpha = a * pulse; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, S_TAU); g.fill(); g.restore();
            sRing(g, 'rune', P, cx, cy, rx * 0.92 * open, a * pulse, rot + el / 3200, ry / rx);
            sRing(g, 'wave', P, cx, cy, rx * 0.94 * open, a * 0.8, -rot - el / 1800, ry / rx);
            for (const p of ps) {
                const kk = (k - p.d) / 0.4; if (kk <= 0 || kk >= 1) continue; const x = cx + Math.cos(p.a) * p.r * rx * 0.9, y = cy + Math.sin(p.a) * p.r * ry * 0.9 - kk * 60, al = Math.sin(Math.PI * kk);
                if (kind === 'light' || kind === 'ice') { sTex(g, 'flare', P, x, y, 34 * p.s * C.s, 34 * p.s * C.s, al, p.v * kk); sStreak(g, x, y + 8, 3 * p.s, 46 * p.s, P[1], al * 0.6); }
                else {
                    const z = (kind === 'fire' ? 74 : 92) * p.s * C.s * (0.6 + 0.6 * kk);
                    g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, x, y, z, z, al * (kind === 'fire' ? 0.3 : 0.6), p.q + p.v * kk, 1, true);
                    g.globalCompositeOperation = 'lighter'; sTex(g, kind === 'fire' ? 'flame' : 'smoke', P, x, y, z * 0.9, z * 0.9, al * 0.7, p.q + p.v * kk);
                }
            }
        });
        const hits = {}; C.tg.forEach(t => { hits[t.uid] = C.at(null) + 250; }); return hits;
    },
    // Ansturm vom Zaubernden zum Ziel (Charge, Intercept, Feral Charge)
    dash(C) {
        const P = C.pal, o = C.src, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 80, T = 300, dist = Math.hypot(t.x - o.x, t.y - o.y) || 1, nx = -(t.y - o.y) / dist, ny = (t.x - o.x) / dist, dir = Math.atan2(t.y - o.y, t.x - o.x), dust = [];
            for (let j = 0; j < 9; j++) dust.push({ u: j / 9, r: sRnd(0, S_TAU), off: sRnd(-0.25, 0.25) * o.w, s: sRnd(0.6, 1.1) });
            spxAdd(d0, T + 350, (g, k, el) => {
                const kh = sEaseIn(sClamp(el / T)), kt = sEaseIn(sClamp((el - 120) / T)), a = el < T ? 1 : Math.max(0, 1 - (el - T) / 150);
                for (const d of dust) { if (d.u > kh) continue; const age = sClamp((kh - d.u) * 0.6 + Math.max(0, el - T) / 350), x = sLerp(o.x, t.x, d.u) + nx * d.off, y = sLerp(o.y, t.y, d.u) + ny * d.off, z = o.w * d.s * (0.4 + age * 0.7); g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, x, y, z, z, (1 - age) * 0.45, d.r, 1, true); g.globalCompositeOperation = 'lighter'; sTex(g, 'smoke', P, x, y, z, z, (1 - age) * 0.25, d.r); }
                g.globalCompositeOperation = 'lighter';
                const hx = sLerp(o.x, t.x, kh), hy = sLerp(o.y, t.y, kh), tx = sLerp(o.x, t.x, kt), ty = sLerp(o.y, t.y, kt), L = Math.hypot(hx - tx, hy - ty);
                for (let m = -2; m <= 2; m++) {
                    const ox = nx * m * o.w * 0.14, oy = ny * m * o.w * 0.14;
                    g.save(); g.translate((hx + tx) / 2 + ox, (hy + ty) / 2 + oy); g.rotate(dir + Math.PI / 2); sStreak(g, 0, 0, (m ? 5 : 11) * C.s, L * (1.3 - Math.abs(m) * 0.15), m ? P[1] : P[0], a * (0.9 - Math.abs(m) * 0.2)); g.restore();
                }
                sGlow(g, hx, hy, o.w * 0.45 * C.s, P[2], el < T ? 0.7 : 0);
            });
            spxImpact(t, P, d0 + T, 1.1 * C.s);
            spxRing(t.x, t.y, t.w * 0.2, t.w * 1.1, P, { delay: d0 + T, dur: 520 });
            hits[t.uid] = d0 + T;
        });
        return hits;
    },
    // Schattenhand greift das Ziel und zieht es heran (Death Grip)
    grip(C) {
        const P = C.pal, o = C.src, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 100, dist = Math.hypot(t.x - o.x, t.y - o.y) || 1, N = Math.max(10, Math.round(dist / 34)), nx = -(t.y - o.y) / dist, ny = (t.x - o.x) / dist, rr = Array.from({ length: N + 1 }, () => sRnd(0, S_TAU));
            spxAdd(d0, 1100, (g, k, el) => {
                const reach = k < 0.3 ? sEaseOut(k / 0.3) : k < 0.45 ? 1 : 1 - sEaseIn((k - 0.45) / 0.4);
                if (reach <= 0) return;
                const ex = sLerp(o.x, t.x, reach), ey = sLerp(o.y, t.y, reach), at = u => { const w = Math.sin(u * 9 - el / 90) * 16 * Math.sin(Math.PI * u); return { x: sLerp(o.x, ex, u) + nx * w, y: sLerp(o.y, ey, u) + ny * w }; };
                for (let pass = 0; pass < 2; pass++) for (let j = 0; j <= N; j++) {
                    const p = at(j / N), z = 62 * C.s * (0.7 + 0.5 * j / N);
                    if (!pass) { g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, p.x, p.y, z * 1.2, z * 1.2, 0.75, rr[j] + el / 500, 1, true); }
                    else { g.globalCompositeOperation = 'lighter'; sTex(g, 'smoke', P, p.x, p.y, z * 0.75, z * 0.75, 0.75, rr[j] - el / 400); }
                }
                const path = []; for (let j = 0; j <= 40; j++) path.push(at(j / 40));
                g.lineCap = g.lineJoin = 'round'; [[9, P[2], 0.3], [2.2, P[1], 0.85]].forEach(([lw, c, aa]) => { g.globalAlpha = aa; g.strokeStyle = c; g.lineWidth = lw * C.s; spxPath(g, path); g.stroke(); });
                sGlow(g, ex, ey, 40 * C.s, P[2], 0.8); sTex(g, 'smoke', P, ex, ey, 130 * C.s, 130 * C.s, 1, el / 160); sTex(g, 'flame', P, ex, ey, 84 * C.s, 84 * C.s, 0.9, -el / 120); sGlow(g, ex, ey, 16 * C.s, P[0], 0.8); sTex(g, 'flare', P, ex, ey, 90 * C.s, 90 * C.s, 0.8, el / 300);
            });
            spxImpact(t, P, d0 + 330, 0.8);
            hits[t.uid] = d0 + 330;
        });
        return hits;
    },
    // Lebensfluss vom Ziel zum Zaubernden (Drain Life, Siphon Life, Mana Burn)
    drain(C) {
        const P = C.pal, o = C.src, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 100, ps = [];
            for (let j = 0; j < 34; j++) ps.push({ d: j / 34 * 0.55, w: sRnd(-1, 1), c: P[j % 3], puff: j % 2 === 0, r: sRnd(0, S_TAU), s: sRnd(0.7, 1.3) });
            spxAdd(d0, 1500, (g, k, el) => {
                const dist = Math.hypot(o.x - t.x, o.y - t.y) || 1, nx = -(o.y - t.y) / dist, ny = (o.x - t.x) / dist;
                for (const p of ps) {
                    const u = (k - p.d) / 0.45; if (u <= 0 || u >= 1) continue;
                    const off = Math.sin(u * Math.PI * 2 + p.w * 3) * 26 * p.w, x = sLerp(t.x, o.x, u) + nx * off, y = sLerp(t.y, o.y, u) + ny * off, al = Math.sin(Math.PI * u);
                    if (p.puff) { const z = 58 * p.s * C.s; g.globalCompositeOperation = 'source-over'; sTex(g, 'smoke', P, x, y, z * 1.2, z * 1.2, al * 0.5, p.r + el / 400, 1, true); g.globalCompositeOperation = 'lighter'; sTex(g, 'smoke', P, x, y, z, z, al * 0.8, p.r - el / 400); }
                    else { g.globalCompositeOperation = 'lighter'; sGlow(g, x, y, 7 * p.s * C.s, p.c, al); sTex(g, 'flare', P, x, y, 26 * p.s, 26 * p.s, al * 0.7, p.r); }
                }
                g.globalCompositeOperation = 'lighter';
                sGlow(g, t.x, t.y, t.w * 0.5, P[2], (1 - k) * 0.5); sTex(g, 'smoke', P, t.x, t.y, t.w * (1.7 - k * 1.1), t.w * (1.7 - k * 1.1), Math.sin(Math.PI * Math.min(1, k * 1.4)) * 0.8, -el / 220);
                sGlow(g, o.x, o.y, o.w * 0.6, P[2], Math.sin(Math.PI * k) * 0.3);
            });
            hits[t.uid] = d0 + 100;
        });
        return hits;
    },
    // Rauchwolke (Vanish, Stealth, Feign Death, Blink)
    poof(C) {
        const P = C.pal, hits = {}, grey = [P[0], '#8a8a9c', '#5a5a6c', '#1c1c26'];
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 80;
            spxPuffs(t.x, t.y, grey, { delay: d0, n: 11, r: t.w * 0.62, size: t.w * 0.95, dur: 1000, rise: 22, dark: 0.9, lit: 0.55 });
            spxPuffs(t.x, t.y, P, { delay: d0, n: 6, r: t.w * 0.4, size: t.w * 0.8, dur: 800, rise: 26, a: 0.6 });
            spxFlash(t, P, { delay: d0, r: 0.8, a: 0.6 });
            spxBurst(t.x, t.y, P, { delay: d0, n: 12, spd: 0.16, size: 4 });
            hits[t.uid] = d0 + 150;
        });
        return hits;
    },
    // Verwandlung: Funkenspirale über einem Runenkreis, dann Knall (Polymorph, Hex, Cyclone, Sap)
    morph(C) {
        const P = C.pal, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 100, rot = sRnd(0, S_TAU);
            spxAdd(d0, 1100, (g, k, el) => {
                g.globalCompositeOperation = 'lighter';
                const u = sClamp(k / 0.7), R = t.w * 0.85 * (1 - u * 0.85) * C.s, on = k < 0.72 ? 1 : 0, sm = Math.min(1, k * 6);
                if (on) {
                    sRing(g, 'rune', P, t.x, t.y, t.w * 0.8 * (1 - u * 0.5) * C.s, sm * 0.75, rot + el / 260); sTex(g, 'smoke', P, t.x, t.y, R * 2.6, R * 2.6, sm * 0.7, -el / 220);
                    for (let m = 0; m < 18; m++) { const ang = m / 18 * S_TAU + el / 140, rr = R * (0.7 + 0.3 * Math.sin(m)), x = t.x + Math.cos(ang) * rr, y = t.y + Math.sin(ang) * rr * 1.2; sGlow(g, x, y, 5 * C.s, P[m % 3], sm); if (m % 2) sTex(g, 'flare', P, x, y, 30 * C.s, 30 * C.s, sm * 0.9, ang); }
                }
                if (k > 0.68) { const q = (k - 0.68) / 0.32; sGlow(g, t.x, t.y, t.w * (0.6 + q * 0.6) * C.s, P[1], (1 - q) * 0.8); sTex(g, 'flare', P, t.x, t.y, t.w * 2 * C.s, t.w * 2 * C.s, 1 - q, q * 0.4); }
            });
            spxPuffs(t.x, t.y, P, { delay: d0 + 760, n: 8, r: t.w * 0.5, size: t.w * 0.75, dur: 700, a: 0.8 });
            spxBurst(t.x, t.y, P, { delay: d0 + 760, n: 18, spd: 0.3, size: 5 });
            hits[t.uid] = d0 + 770;
        });
        return hits;
    },
    // Eis schließt das Ziel ein und zerspringt (Freezing Trap, Ice Block, Deep Freeze)
    freeze(C) {
        const P = SPX_PAL[C.pn] && C.pn !== 'steel' ? C.pal : SPX_PAL.frost, hits = {};
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 80, tw = [], rot = sRnd(0, S_TAU), flip = Math.random() < 0.5 ? -1 : 1, BR = 0.82;
            for (let j = 0; j < 8; j++) tw.push({ x: sRnd(-0.5, 0.5) * t.w, y: sRnd(-0.5, 0.5) * t.h, t: j / 8, s: sRnd(22, 44) });
            // Maße der Rahmen-Textur: Kartenrand liegt bei 60 % der Breite und 72 % der Höhe
            spxAdd(d0, 1700, (g, k, el) => {
                const grow = sEaseOut(sClamp(k / 0.22)), br = sClamp((k - BR) / (1 - BR)), a = 1 - sClamp(br * 3);
                if (br < 0.34) {
                    const sheet = sClamp((k - 0.04) / 0.2) * a, w = t.w * 1.02, h = t.h * 1.02, r = t.w * 0.05;
                    g.save(); g.beginPath(); if (g.roundRect) g.roundRect(t.x - w / 2, t.y - h / 2, w, h, r); else g.rect(t.x - w / 2, t.y - h / 2, w, h); g.clip();
                    const gr = g.createRadialGradient(t.x, t.y, t.w * 0.15 * (1 - grow), t.x, t.y, t.h * 0.62);               // Frost zieht vom Rand zur Mitte
                    gr.addColorStop(0, P[3] + '30'); gr.addColorStop(0.6, P[2] + '60'); gr.addColorStop(1, P[1] + 'a0');
                    g.globalAlpha = sheet * 0.6; g.fillStyle = gr; g.fillRect(t.x - w / 2, t.y - h / 2, w, h);
                    g.translate(t.x, t.y); g.scale(flip, 1); sTex(g, 'icesheet', P, 0, 0, w, h, sheet * 0.6);
                    g.globalCompositeOperation = 'lighter'; const sh = ((el / 900) % 1.6) - 0.3; g.rotate(0.35); sStreak(g, (sh - 0.5) * t.w * 2, 0, t.w * 0.14, t.h * 2.4, P[0], sheet * 0.35); g.restore();   // Lichtreflex wandert über das Eis
                    const fs = 1.22 - 0.22 * grow, fw = t.w / 0.6 * 0.98 * fs, fh = t.h / 0.72 * 0.98 * fs;
                    g.save(); g.translate(t.x, t.y); g.scale(flip, 1);
                    g.globalCompositeOperation = 'source-over'; sTex(g, 'iceframe', P, 0, 0, fw, fh, grow * a); sTex(g, 'iceframe', P, 0, 0, fw * 0.95, fh * 0.96, grow * a * 0.7);
                    g.globalCompositeOperation = 'lighter'; sTex(g, 'iceframe', P, 0, 0, fw, fh, grow * a * 0.12); g.restore();
                    for (const s of tw) { const q = (k * 2.4 + s.t) % 1; sTex(g, 'flare', P, t.x + s.x, t.y + s.y, s.s, s.s, Math.pow(Math.sin(Math.PI * q), 4) * grow * a, q); }
                }
                g.globalCompositeOperation = 'lighter'; sGlow(g, t.x, t.y, t.w * 0.9, P[2], (1 - br) * 0.28 * grow);
                if (br > 0) { const z = t.w * (1 + 1.1 * sEaseOut(br)); g.globalCompositeOperation = 'source-over'; sTex(g, 'iceburst', P, t.x, t.y, z, z * 1.2, 1 - br, rot); g.globalCompositeOperation = 'lighter'; sTex(g, 'iceburst', P, t.x, t.y, z, z * 1.2, (1 - br) * 0.25, rot); }
            });
            spxPuffs(t.x, t.y, P, { delay: d0, n: 9, r: t.w * 0.95, size: t.w * 0.7, dur: 1100, a: 0.4 });
            spxShards(t.x, t.y, P, { delay: d0 + 1700 * BR, n: 16, rx: t.w * 0.5, ry: t.h * 0.5, spd: 0.24, size: 42, dur: 800 });
            spxBurst(t.x, t.y, P, { delay: d0 + 1400, n: 16, spd: 0.3, grav: 1.5, size: 4 });
            hits[t.uid] = d0 + 200;
        });
        return hits;
    },
    // Große Explosion (Pyroblast-Einschlag, Explosive Trap, Corpse Explosion)
    explode(C) {
        const P = C.pal, hits = {}, kind = spxKind(C.pn);
        C.tg.forEach((t, i) => {
            const d0 = C.at(t.uid) + i * 120, rot = sRnd(0, S_TAU), s = C.s;
            spxFlash(t, P, { delay: d0, r: 1.4 * s, c: 1, dur: 260 });
            spxFlash(t, P, { delay: d0, r: 2.0 * s, c: 2, dur: 650, a: 0.55 });
            if (kind === 'fire' || kind === 'smoke') {
                spxPuffs(t.x, t.y, ['#8a7a74', '#5a4c48', '#3a302e', '#1a1414'], { delay: d0 + 140, n: 8, r: t.w * 0.75 * s, size: t.w * 0.95 * s, dur: 1150, rise: 45, dark: 0.75, lit: 0.25 });
                spxPuffs(t.x, t.y, P, { delay: d0, tex: kind === 'fire' ? 'flame' : 'smoke', n: 9, r: t.w * 0.62 * s, size: t.w * 1.05 * s, dur: 760, rise: 20, dark: kind === 'smoke' ? 0.7 : 0 });
                if (kind === 'fire') spxPuffs(t.x, t.y, P, { delay: d0, tex: 'flame', n: 4, r: t.w * 0.2 * s, size: t.w * 1.15 * s, dur: 520 });
            } else if (kind === 'ice') { spxShards(t.x, t.y, P, { delay: d0, n: 16, spd: 0.34 * s, size: 44 * s }); spxPuffs(t.x, t.y, P, { delay: d0, n: 6, r: t.w * 0.6 * s, size: t.w * 0.9 * s, dur: 1000, a: 0.5 }); }
            spxAdd(d0, 460, (g, k) => { const z = t.w * (1.1 + 1.6 * sEaseOut(k)) * s; g.globalCompositeOperation = 'lighter'; sTex(g, kind === 'ice' ? 'iceburst' : 'impact', P, t.x, t.y, z, z, Math.pow(1 - k, 1.3), rot); });
            spxRing(t.x, t.y, t.w * 0.2, t.w * 1.6 * s, P, { delay: d0, dur: 600 });
            spxBurst(t.x, t.y, P, { delay: d0, n: 30, spd: 0.45 * s, size: 5, grav: 0.8 });
            hits[t.uid] = d0 + 40;
        });
        if (C.tg.length && C.s >= 1.2 && typeof screenShake === 'function') setTimeout(() => screenShake(0.7), C.at(C.tg[0].uid) + 40);
        return hits;
    }
};
// Vorlagen, die ohne Ziel am eigenen Helden spielen (sonst: gegnerischer Held bzw. gegnerische Seite)
// Einschlagzeiten: bei mehreren Treffern auf dasselbe Ziel eine Liste (je Treffer ein Geschoss)
function spxHit(hits, uid, ms) { const h = hits[uid]; hits[uid] = h == null ? ms : Array.isArray(h) ? [...h, ms] : [h, ms]; }
// Geschoss-Vorlagen: trifft ein Zauber dasselbe Ziel mehrmals (z. B. "deals 1 damage three times"), fliegt je Treffer ein eigenes
// Geschoss – leicht versetzt und auf leicht anderer Bahn (bolt: zufällige Krümmung je Geschoss)
const SPX_MULTI = new Set(['bolt', 'arrow']);
const SPX_SELF = new Set(['aura', 'shield', 'heal', 'poof']);
const SPX_MELEE = new Set(['slash', 'claw', 'dash']);
const SPX_AREA = new Set(['nova', 'rain', 'ground']);
// Vorlagen mit eigener Standardfarbe (sonst Element der Karte)
const SPX_TPAL = { lightning: 'lightning', roots: 'vine' };

// ============================================================================
// Auswahl: Eintrag finden und zerlegen
// ============================================================================
function spxParse(line) {
    if (SPX.parsed[line]) return SPX.parsed[line];
    const out = { parts: [], snd: [], s: 1 };
    for (const tok of String(line).trim().split(/\s+/)) {
        if (!tok) continue;
        if (tok[0] === '@') out.snd.push(...tok.slice(1).split(','));
        else if (/^x[\d.]+$/.test(tok)) out.s = +tok.slice(1);
        else if (/^n\d$/.test(tok)) out.n = +tok.slice(1);
        else { const m = tok.match(/^([a-z]+)(?:\.([a-z]+))?(?:>([a-z]+))?$/); if (m && SPX_T[m[1]]) out.parts.push({ t: m[1], pal: m[2] || null, who: m[3] || null }); }
    }
    return (SPX.parsed[line] = out);
}
function spxCardPal(card, dt) {
    if (dt && SPX_DT[dt] && dt !== 'Melee' && dt !== 'Ranged') return SPX_DT[dt];
    const m = (card.text || '').match(/\b(arcane|fire|frost|holy|nature|shadow) damage/i);
    if (m) return SPX_DT[m[1][0].toUpperCase() + m[1].slice(1).toLowerCase()];
    const cl = (card.allowedClasses || [])[0], sc = card.school;
    if (sc && SPX_SCHOOL[cl + ':' + sc]) return SPX_SCHOOL[cl + ':' + sc];
    if (sc && SPX_SCHOOL[sc]) return SPX_SCHOOL[sc];
    if (dt && SPX_DT[dt]) return SPX_DT[dt];
    return { Druid: 'nature', Hunter: 'nature', Mage: 'arcane', Paladin: 'holy', Priest: 'holy', Rogue: 'steel', Shaman: 'lightning', Warlock: 'shadow', Warrior: 'rage', 'Death Knight': 'frost' }[cl] || 'holy';
}
// Rückfall: Vorlage aus der Wirkung (Text und tatsächliche Ereignisse)
function spxGuess(card, info, pal) {
    const txt = card.text || '', melee = ['steel', 'rage', 'blood', 'poison'].includes(pal) || info.dt === 'Melee';
    if (info.dmg.length) {
        if (info.dmg.length > 1 && /\beach\b|\ball\b/i.test(txt)) return melee ? 'slash' : 'nova';
        if (info.dt === 'Ranged') return 'arrow';
        if (melee) return 'slash';
        if (pal === 'lightning') return 'lightning';
        if (pal === 'holy' || pal === 'moon') return 'beam';
        return 'bolt';
    }
    if (info.heal.length) return 'heal';
    if (/prevent|can't be damaged/i.test(txt)) return 'shield';
    if (/destroy target|destroy each|destroy all/i.test(txt)) return ['shadow', 'fel', 'unholy'].includes(pal) ? 'smoke' : 'explode';
    if (/Curse|Poison|Sting|Plague|Fever|Hex|Corruption|Agony/.test(card.name) || (card.attach && ['shadow', 'poison', 'unholy', 'fel'].includes(pal))) return 'smoke';
    if (/exhaust target|can't (attack|ready)|doesn't ready/i.test(txt)) return pal === 'frost' ? 'freeze' : pal === 'vine' || pal === 'nature' ? 'roots' : 'morph';
    return 'aura';
}
function spxEntry(card) {
    if (SPELL_ID[card.id]) return { line: SPELL_ID[card.id], own: true };
    if (SPELL_NAME[card.name]) return { line: SPELL_NAME[card.name], own: true };
    for (const [re, line] of SPELL_PATTERN) if (re.test(card.name)) return { line, own: true, pat: true };
    return null;
}

// ============================================================================
// Sound: Dateien je Partie vorladen (nur was die Decks brauchen), über WebAudio abspielen
// ============================================================================
const SPX_MAXLEN = 2.6;   // Sekunden: längere Sounds werden ausgeblendet
function spxSndFile(key) { return SPELL_SND[key] ? 'sounds/spells/' + key + '.ogg' : null; }
function spxLoad(key) {
    const url = spxSndFile(key); if (!url || SPX.raw[key]) return SPX.raw[key];
    SPX.raw[key] = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
    return SPX.raw[key];
}
async function spxDecode(key) {
    if (SPX.buf[key]) return SPX.buf[key];
    const ab = await spxLoad(key); if (!ab) return null;
    sfx.init(); if (!sfx.ctx) return null;
    try { SPX.buf[key] = await sfx.ctx.decodeAudioData(ab.slice(0)); } catch (e) { SPX.buf[key] = null; }
    return SPX.buf[key];
}
function spxPlaySnd(key, delay = 0, vol = 1) {
    if (!key || typeof sfx === 'undefined' || sfx.muted) return;
    spxDecode(key).then(b => {
        if (!b || sfx.muted) return;
        try {
            const ctx = sfx.ctx, src = ctx.createBufferSource(), gn = ctx.createGain(), t0 = ctx.currentTime + delay / 1000;
            src.buffer = b; src.connect(gn); gn.connect(sfx.out || ctx.destination);
            gn.gain.setValueAtTime(SPX.vol * vol, t0);
            if (b.duration > SPX_MAXLEN) { gn.gain.setValueAtTime(SPX.vol * vol, t0 + SPX_MAXLEN - 0.6); gn.gain.linearRampToValueAtTime(0.0001, t0 + SPX_MAXLEN); src.stop(t0 + SPX_MAXLEN + 0.05); }   // lange Schleifen (Flamestrike, Drain Life) ausblenden
            src.start(t0);
        } catch (e) { }
    });
}
// Zu Beginn einer Partie die Sounds der Abilities beider Decks laden
function spxPreload(s) {
    if (!s || SPX.game === s) return;
    const sig = [s.p1, s.p2].map(p => p && p.hero ? p.hero.uid + ':' + p.hero.id : '').join();
    if (SPX.game && SPX.sig === sig && s.turn > 1) { SPX.game = s; return; }               // dieselbe Partie als Kopie (Rückgängig)
    SPX.sig = sig; SPX.game = s;
    spxTexLoad(); SPX.tint = {};                                                         // Texturen laden, Farben der letzten Partie freigeben
    SPX_ATK_SND.forEach(spxLoad);                                                        // Kampf-Sounds (spxCombatFx) immer
    const warm = [['slash', 'steel'], ['claw', 'blood'], ['arrow', 'steel']];                 // Kampf braucht diese immer
    const ids = new Set(), sheets = new Set();
    for (const p of [s.p1, s.p2]) if (p) [...(p.deck || []), ...(p.hand || [])].forEach(x => ids.add(x && typeof x === 'object' ? x.id : x));
    for (const id of ids) {
        const c = CARDS[id]; if (!c || c.type !== 'Ability') continue;
        const e = spxEntry(c), pal = spxCardPal(c), og = typeof spxoList === 'function' ? spxoList(c) : null;
        if (og) og.forEach(q => sheets.add(q[2]));
        if (e) { const sp = spxParse(e.line); sp.parts.forEach(p => (!og || SPX_MELEE.has(p.t)) && warm.push([p.t, p.pal || SPX_TPAL[p.t] || pal])); if (sp.snd.length) sp.snd.forEach(spxLoad); else spxLoad(spxDefaultSnd(sp.parts[0] && sp.parts[0].t, (sp.parts[0] && sp.parts[0].pal) || pal)); }
        else { spxLoad(SPX_SND_PAL[pal]); spxLoad(SPX_SND_CAST[pal] || 'cast_nature'); if (!og) warm.push([spxGuess(c, { dmg: [], heal: [] }, pal), pal]); }
    }
    if (SPX.on) { spxWarmTints(warm); if (typeof spxoPreload === 'function') spxoPreload(sheets); }
}

// ============================================================================
// Abspielen. e = { t:'spell', id, uid, src, tg }, evs = übrige Ereignisse dieses Durchgangs
// Rückgabe: (uid, k) => Verzögerung für Schadens-/Heilzahlen (oder null = wie bisher)
// ============================================================================
function spxRect(uid, prevRects) {
    const n = uid && document.querySelector(`#arena [data-uid="${CSS.escape(uid)}"]`);
    const r = n ? n.getBoundingClientRect() : prevRects && prevRects.get(uid);
    return r && r.width ? { uid, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null;
}
function spxSideArea(heroUid, tg) {
    const pts = [...tg];
    const opp = G && heroUid ? (G.p1.hero.uid === heroUid ? G.p2 : G.p1) : null;
    if (opp) { const h = spxRect(opp.hero.uid); if (h) pts.push(h); opp.allies.forEach(a => { const r = spxRect(a.uid); if (r) pts.push(r); }); }
    if (!pts.length) return { x0: innerWidth * 0.25, x1: innerWidth * 0.75, y0: innerHeight * 0.15, y1: innerHeight * 0.4 };
    return { x0: Math.min(...pts.map(p => p.x - p.w / 2)), x1: Math.max(...pts.map(p => p.x + p.w / 2)), y0: Math.min(...pts.map(p => p.y - p.h / 2)), y1: Math.max(...pts.map(p => p.y + p.h / 2)) };
}
function playSpellFx(e, evs, prevRects) {
    if (!SPX.on || !e || !CARDS[e.id]) return null;
    const card = CARDS[e.id];
    if (typeof G !== 'undefined') spxPreload(G);
    // Was der Zauber tatsächlich getan hat (bis zum nächsten Zauber)
    const info = { dmg: [], heal: [], dt: null, other: [], cnt: {} };
    for (const x of evs) {
        if (x === e) continue; if (x.t === 'spell') break;
        if (x.t === 'dmg') { if (!info.dmg.includes(x.uid)) info.dmg.push(x.uid); info.dt = info.dt || x.dt; info.cnt[x.uid] = (info.cnt[x.uid] || 0) + 1; }
        else if (x.t === 'heal') { if (!info.heal.includes(x.uid)) info.heal.push(x.uid); }
        else if (x.uid) info.other.push(x.uid);
    }
    const ent = spxEntry(card), pal = spxCardPal(card, info.dt);
    let spec = ent ? spxParse(ent.line) : { parts: [{ t: spxGuess(card, info, pal), pal: null, who: null }], snd: [], s: 0.8 };
    if (!spec.parts.length) return null;
    if (!spec.snd.length) { const p0 = spec.parts[0], d = spxDefaultSnd(p0.t, p0.pal || pal); spec = { ...spec, snd: d ? [d] : [] }; }
    const src = spxRect(e.src, prevRects) || { uid: null, x: innerWidth / 2, y: innerHeight * 0.8, w: 120, h: 170 };
    const oppHero = G && e.src ? (G.p1.hero.uid === e.src ? G.p2.hero : G.p1.hero) : null;
    const rects = uids => [...new Set(uids)].map(u => spxRect(u, prevRects)).filter(Boolean);
    // Ziel "Spieler" (Innervate: "Target player draws …") → dessen Held
    const heroOf = u => (u === 1 || u === 2 || u === 'p1' || u === 'p2') && G ? getPlayer(G, +String(u).replace('p', '')).hero.uid : u;
    const declared = rects((e.tg || []).map(heroOf).filter(u => typeof u === 'string'));
    const affected = rects([...info.dmg, ...info.heal]);
    const lag = document.querySelector('.fx-showcase') ? 450 : 0;   // CPU-Karte landet noch (landShowcase)
    let at = () => lag, hitsAll = {}, og = typeof spxoList === 'function' ? spxoList(card) : null;
    if (og && !spxoReady(og)) og = null;                                                  // Bögen noch nicht geladen: diesmal der gemalte Effekt
    spec.parts.forEach((p, i) => {
        const pn = p.pal || SPX_TPAL[p.t] || pal, P = SPX_PAL[pn] || SPX_PAL.holy;
        let tg;
        if (p.who === 'self') tg = [src];
        else if (p.who === 'opp') tg = rects([oppHero && oppHero.uid]);
        else tg = (p.t === 'heal' && info.heal.length) ? rects(info.heal) : (p.t !== 'heal' && info.dmg.length && !declared.length) ? rects(info.dmg) : declared.length ? declared : affected.length ? affected : null;
        if (!tg || !tg.length) tg = SPX_SELF.has(p.t) || !oppHero ? [src] : SPX_AREA.has(p.t) ? [] : rects([oppHero.uid]);
        if (SPX_MULTI.has(p.t)) tg = tg.flatMap(t => Array(Math.max(1, Math.min(8, info.cnt[t.uid] || 1))).fill(t));   // je Treffer ein Geschoss
        const C = { src, tg, pal: P, pn, s: spec.s, n: spec.n, at, area: (p.t === 'rain' || p.t === 'ground') ? spxSideArea(p.who === 'self' ? (oppHero && oppHero.uid) : e.src, tg) : null };
        if (p.t === 'ground' && p.who === 'self') C.area = spxSideArea(oppHero && oppHero.uid, [src]);
        if (og && i) return;                                                               // das Original ist ein Ganzes, weitere Vorlagen entfallen
        if (og) { if (!C.area && og.some(q => q[0] === 'field')) C.area = spxSideArea(e.src, tg); if (SPX_MELEE.has(p.t)) SPX_T[p.t](C); }   // Nahkampf: im Original schwingt die Waffe selbst, hier der gemalte Hieb dazu
        const hits = (og ? spxoPlay(og, C, lag) : SPX_T[p.t](C)) || {};
        const t0 = v => Array.isArray(v) ? v[0] : v;
        if (i === 0) { hitsAll = hits; const first = Object.values(hits).map(t0); const d = first.length ? Math.min(...first) : lag; at = uid => uid != null && hits[uid] != null ? t0(hits[uid]) : d; }
        else for (const [u, ms] of Object.entries(hits)) if (hitsAll[u] == null) hitsAll[u] = ms;
    });
    // Sound: erster zum Start, zweiter (Einschlag) beim ersten Treffer
    const allHits = Object.values(hitsAll).flatMap(v => Array.isArray(v) ? v : [v]);
    const firstHit = allHits.length ? Math.min(...allHits) : 0;
    const vol = ent ? 1 : 0.6;
    if (spec.snd[0]) spxPlaySnd(spec.snd[0], lag, vol);
    if (spec.snd[1]) spxPlaySnd(spec.snd[1], Math.max(lag, firstHit - 60), vol);
    const fallback = firstHit;
    // occ: wievielter Treffer auf dieses Ziel – bei mehreren Geschossen die Zahl beim jeweiligen Einschlag
    return (uid, k, occ = 0) => { const h = hitsAll[uid];
        if (Array.isArray(h)) return h[Math.min(occ, h.length - 1)] + (occ >= h.length ? (occ - h.length + 1) * 140 : 0);
        return (h != null ? h : fallback) + Math.min(k, 6) * 40 + occ * 140; };
}
// ============================================================================
// Angriffe und Schaden mit Quelle (Kampfschaden, Ally-/Heldenfähigkeiten, Auslöser wie Orlund, Flip-Kräfte):
// Effekt und WoW-Sound passend zu Waffe und Schadensart – wie die Ability-Karten (Bogen = Pfeil wie Chimera Shot,
// Feuer-Ally = Feuerball wie Fireball, Dolch = Backstab, Bestie = Krallen …). Nahkampf: Angreifer macht einen Ausfallschritt.
// Der Klang kommt auch bei „Zauber-Effekte Aus“ (nur das Bild fehlt dann), stumm nur über „Sound Aus“.
// ============================================================================
// Elementarschaden: Geschoss und Einschlag der passenden Ability (Fireball, Frostbolt, Arcane Missiles, Shadow Bolt, Smite, Wrath)
const SPX_ATK_ELEM = {
    Fire:   { t: 'bolt', pn: 'fire',   hit: 'fireball_hit' },
    Frost:  { t: 'bolt', pn: 'frost',  hit: 'frost_hit' },
    Arcane: { t: 'bolt', pn: 'arcane', hit: 'arcane_missile_hit' },
    Shadow: { t: 'bolt', pn: 'shadow', hit: 'shadow_hit' },
    Holy:   { t: 'beam', pn: 'holy',   hit: 'smite' },
    Nature: { t: 'bolt', pn: 'nature', hit: 'resto_hit' }
};
// Waffen: Vorlage, Farbe, Sound (Einschlag), Größe, Anzahl Hiebe
const SPX_ATK_WPN = {
    Bow:       { t: 'arrow', pn: 'steel', snd: 'arrow_hit' },                 // wie Chimera Shot / Steady Shot
    Crossbow:  { t: 'arrow', pn: 'steel', snd: 'arrow_hit', s: 1.25 },        // schwerer Bolzen
    Gun:       { t: 'arrow', pn: 'rage',  snd: 'arrow_hit', s: 0.85 },        // Leuchtspur
    Shuriken:  { t: 'arrow', pn: 'steel', snd: 'fan_of_knives', s: 0.8 },
    Knife:     { t: 'arrow', pn: 'steel', snd: 'fan_of_knives', s: 0.8 },
    Thrown:    { t: 'arrow', pn: 'steel', snd: 'fan_of_knives', s: 0.8 },
    Wand:      { t: 'bolt',  pn: 'arcane', snd: 'arcane_missile_hit', s: 0.7 },
    Sword:     { t: 'slash', pn: 'steel', snd: 'sinister_strike' },
    Axe:       { t: 'slash', pn: 'steel', snd: 'cleave', s: 1.1 },
    Polearm:   { t: 'slash', pn: 'steel', snd: 'mortal_strike', s: 1.2 },
    Mace:      { t: 'slash', pn: 'steel', snd: 'shield_bash', s: 1.1 },
    Staff:     { t: 'slash', pn: 'steel', snd: 'swing' },
    Dagger:    { t: 'slash', pn: 'steel', snd: 'backstab', s: 0.9, n: 2 },
    Fist:      { t: 'slash', pn: 'steel', snd: 'kick', n: 2 },
    'Warglaive Sword': { t: 'slash', pn: 'fel', snd: 'sinister_strike', n: 2 },
    'Fishing Pole':    { t: 'slash', pn: 'steel', snd: 'swing', s: 0.8 }
};
// Bestien und Ungeheuer greifen ohne Waffe mit Klauen/Pranken an, schwere Wesen mit einem wuchtigen Schlag
const SPX_ATK_BEAST = /^(Bear|Tiger|Cat|Wolf|Worg|Raptor|Boar|Gorilla|Owl|Scorpid|Dragonhawk|Turtle|Serpent|Beast|Ravager|Spider|Hyena|Felhunter|Bat|Crocolisk|Gryphon|Hippogryph|Wyvern|Dragon|Whelp|Ghoul|Nerubian|Gnoll|Crab)$/;
const SPX_ATK_HEAVY = /^(Abomination|Infernal|Abyssal|Doomguard|Ogre|Ancient|Giant|Golem|Mechanical|Construct)$/;
const SPX_ATK_SND = ['arrow_hit', 'fan_of_knives', 'arcane_missile_hit', 'sinister_strike', 'cleave', 'mortal_strike', 'shield_bash', 'swing', 'backstab', 'kick',
    'strike', 'rend', 'swipe', 'fireball_hit', 'frost_hit', 'shadow_hit', 'smite', 'resto_hit', 'taunt', 'renew'];
// Stil eines Angriffs/Schadens: { t: Vorlage, pn: Palette, snd: [Sounds beim Einschlag], s: Größe, n, melee }
function spxAttackStyle(e) {
    const card = e.sid != null ? CARDS[e.sid] : null, dt = e.dt || 'Melee', el = SPX_ATK_ELEM[dt];
    const sz = 0.75 + Math.min(0.55, (e.amt || 1) * 0.07);
    const w = e.wsub && SPX_ATK_WPN[e.wsub];
    if (w) {
        const ranged = w.t !== 'slash';
        if (el && ranged) return { t: w.t === 'arrow' ? 'arrow' : el.t, pn: el.pn, snd: [el.hit], s: sz * (w.s || 1), melee: false };   // Zauberstab mit Element, Frostbogen
        if (el) return { t: 'slash', pn: el.pn, snd: [w.snd, el.hit], s: sz * (w.s || 1), n: w.n, melee: true };   // Feuerschwert: Hieb + Element
        return { t: w.t, pn: w.pn, snd: [w.snd], s: sz * (w.s || 1), n: w.n, melee: !ranged };
    }
    if (el) return { t: el.t, pn: el.pn, snd: [el.hit], s: sz, melee: false };
    if (dt === 'Ranged' || e.wslot === 'Ranged') return { t: 'arrow', pn: 'steel', snd: ['arrow_hit'], s: sz, melee: false };
    const kinds = card ? [card.race, ...(card.allyTypes || [])].filter(Boolean) : [];
    if (kinds.some(k => SPX_ATK_BEAST.test(k))) return { t: 'claw', pn: 'blood', snd: [kinds.some(k => /Bear|Gorilla|Ravager|Dragon/.test(k)) ? 'swipe' : 'rend'], s: sz, melee: true };
    if (kinds.some(k => SPX_ATK_HEAVY.test(k))) return { t: 'slash', pn: 'rage', snd: ['shield_bash'], s: sz * 1.25, melee: true };
    return { t: 'slash', pn: 'steel', snd: ['strike'], s: sz, melee: true };
}
// Angreifer/Quelle macht einen kurzen Schritt zum Ziel (eigene CSS-Eigenschaft translate: verträgt sich mit dem Kippen erschöpfter Karten)
function spxLunge(uid, t, delay, dur, k = 0.28) {
    const n = uid && document.querySelector(`#arena [data-uid="${CSS.escape(uid)}"]`); if (!n || !n.animate || !t) return;
    const r = n.getBoundingClientRect(), dx = (t.x - (r.left + r.width / 2)) * k, dy = (t.y - (r.top + r.height / 2)) * k;
    try {
        n.animate([{ translate: '0px 0px' }, { translate: `${dx}px ${dy}px`, offset: 0.4, easing: 'cubic-bezier(.2,.8,.3,1)' }, { translate: '0px 0px' }],
            { duration: dur, delay, easing: 'cubic-bezier(.5,0,.75,0)' });
    } catch (err) { }
}
// e: fxEvent dmg mit src; idx: wievielter Angriff in diesem Durchgang (Gegenschlag des Verteidigers etwas später)
// Rückgabe: ms bis zum Einschlag (die Schadenszahl erscheint dann) oder null
function spxCombatFx(e, prevRects, idx = 0) {
    if (!e || !e.src || e.src === e.uid) return null;
    const st = spxAttackStyle(e), t = spxRect(e.uid, prevRects), src = spxRect(e.src, prevRects);
    if (!t) return null;
    const d0 = idx * 190 + sRnd(0, 30);
    let hitAt;
    if (SPX.on && src) {
        if (st.melee) spxLunge(e.src, t, Math.max(0, d0 - 60), 360);
        else spxLunge(e.src, { x: src.x - (t.x - src.x), y: src.y - (t.y - src.y) }, d0, 220, 0.04);   // kleiner Rückstoß beim Schuss
        const hits = SPX_T[st.t]({ src, tg: [t], pal: SPX_PAL[st.pn] || SPX_PAL.steel, pn: st.pn, s: st.s, n: st.n, at: () => d0 }) || {};
        const h = hits[t.uid]; hitAt = Array.isArray(h) ? h[0] : h;
    }
    if (hitAt == null) hitAt = d0 + (st.melee ? 120 : 260);
    st.snd.forEach((k, i) => spxPlaySnd(k, Math.max(0, hitAt - (i ? 20 : 70)), i ? 0.55 : 0.85));
    return hitAt;
}
// Schaden ohne Zauber, aber mit Quelle (Ally- und Heldenfähigkeiten, Auslöser wie Orlund, Flip-Kräfte) – gleiche Zuordnung wie im Kampf
function spxDmgBolt(e, prevRects, idx) { return spxCombatFx(e, prevRects, idx); }
// Schaden/Heilung ohne Quelle und ohne Zauber-Effekt (oder Zauber-Effekte aus): nur der Einschlag-Sound der Schadensart
function spxPlainSnd(e, delay) {
    if (e.t === 'heal') return spxPlaySnd('renew', delay, 0.4);
    const el = SPX_ATK_ELEM[e.dt]; spxPlaySnd(el ? el.hit : e.dt === 'Ranged' ? 'arrow_hit' : 'strike', Math.max(0, delay - 60), 0.6);
}

// Einstellung "Zauber-Effekte An/Aus": Optionen → Darstellung (js/options.js)
