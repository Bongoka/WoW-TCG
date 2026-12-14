// Turnier-Decklisten 2006–2010 (DMF Platz 1 und 2, World Championships Top 8; Worlds: "#5-8" = geteilter Platz 5–8, "#3-4" = Halbfinale, "#3-8" = Top 8, Platz nicht bekannt), Quelle: wow.tcgbrowser.com und Nutzer
// Format wie der Import im Deck Builder (dbParseList); werden beim ersten Start in "Deine Decks" importiert.
const TOURNEY_DECKS = [
`#5-8 Michael Dalton, World Championship San Diego, USA 2007
4 Bloodrage
3 Broan Charges-the-Fight
3 Finkle Einhorn, At Your Service!
1 Gorebelly
4 Heroic Strike
3 Intercept
2 It's a Secret to Everybody
4 Kagella Shadowmark
4 Morlug Soulslaver
4 Mortal Strike
3 Nyn'jah
4 One Draenei's Junk
4 Perdition's Blade
4 Rak Skyfury
4 Scout Omerrta
3 Stronghold Gauntlets
4 Twig of the World Tree
3 Voss Treebender`,
`#4 Matt Loomis, World Championship San Diego, USA 2007
2 Blade Flurry
4 Chipper Ironbane
4 Corki's Ransom
2 Devilsaur Leggings
1 Eskhandar's Collar
4 Eskhandar's Right Claw
4 Eye of Rend
4 Finkle Einhorn, At Your Service!
3 Major Healing Potion
4 One Draenei's Junk
1 Onyxia Hide Backpack
1 Predatory Gloves
1 Rotun Daggerhand
3 Scarlet Kris
3 Sinister Strike
4 Steelsmith Joseph Carroll
4 Striker's Mark
1 Sun-Gilded Shouldercaps
4 Surprise Attacks
1 The Missing Diplomat
4 Timeslicer
2 Warp Splinter's Thorn`,
`#1 Sjoerd Mulder, DMF: London, England 2007
4 Apprentice Merry
2 Chain Lightning
4 Chasing A-Me 01
4 Chipper Ironbane
3 Earth Elemental Totem
1 Finkle Einhorn, At Your Service!
4 Jeleane Nightbreeze
4 Kal'ai the Uplifting
1 King Magni Bronzebeard
4 Korthas Greybeard
4 Kulvo Jadefist
1 Lost!
2 Medoc Spiritwarden
4 Parvink
3 Perdition's Blade
1 Phadalus the Enlightened
1 Prophet Velen
4 Rescue the Survivors!
4 Searing Totem
4 The Defias Brotherhood
2 The Missing Diplomat`,
`#2 Florent Jeudon, DMF: London, England 2007
4 Big Game Hunter
2 Bloodrage
2 Corki's Ransom
2 Deathdealer Breastplate
3 Doomplate Legguards
2 Eskhandar's Collar
4 Eskhandar's Right Claw
3 Girdle of Uther
2 Lionheart Helm
2 Major Healing Potion
2 Manhunt
4 Mortal Strike
2 Scarlet Kris
4 Steelsmith Joseph Carroll
3 Striker's Mark
4 Stronghold Gauntlets
3 Sunken Treasure
4 Timeslicer
4 To Serve Kum'isha
1 Victoria Jaton
4 Wraith Scythe`,
`#1 Martin Goulet, DMF: Philadelphia, USA 2007
4 Apprentice Merry
2 Chain Lightning
4 Chasing A-Me 01
4 Chipper Ironbane
1 Corki's Ransom
3 Earth Elemental Totem
4 Kal'ai the Uplifting
1 King Magni Bronzebeard
4 Korthas Greybeard
4 Kulvo Jadefist
4 Latro Abiectus
1 Lost!
2 Medoc Spiritwarden
4 Parvink
3 Perdition's Blade
1 Phadalus the Enlightened
1 Prophet Velen
4 Rescue the Survivors!
4 Searing Totem
4 The Defias Brotherhood
2 The Missing Diplomat`,
`#2 Eric Prieur, DMF: Philadelphia, USA 2007
3 Big Game Hunter
2 Blade Flurry
3 Corki's Ransom
2 Devilsaur Leggings
4 Eskhandar's Right Claw
4 Eye of Rend
3 Leeroy Jenkins
4 Major Healing Potion
4 One Draenei's Junk
2 Perdition's Blade
2 Predatory Gloves
1 Rotun Daggerhand
2 Scarlet Kris
4 Steelsmith Joseph Carroll
4 Striker's Mark
2 Sun-Gilded Shouldercaps
4 Surprise Attacks
2 The Missing Diplomat
4 Timeslicer
3 Vanish
2 Warp Splinter's Thorn`,
`#1 Bin Lin, DMF: Milan, Italy 2007
3 Apprentice Merry
2 Apprentice Teep
2 Battle of Darrowshire
3 Chain Lightning
3 Chasing A-Me 01
3 Chipper Ironbane
3 Earth Elemental Totem
2 Earth Shock
4 Jeleane Nightbreeze
1 King Magni Bronzebeard
4 Korthas Greybeard
1 Leeroy Jenkins
1 Lost!
3 Moira Darkheart
4 Parvink
4 Perdition's Blade
1 Phadalus the Enlightened
3 Purge
4 Rescue the Survivors!
3 Searing Totem
4 The Defias Brotherhood
2 The Missing Diplomat
2 Vanquish`,
`#2 Alexander Fuchs, DMF: Milan, Italy 2007
4 Big Game Hunter
2 Chasing A-Me 01
4 Eskhandar's Right Claw
1 Hannah the Unstoppable
4 Heroic Strike
3 Intercept
3 Leeroy Jenkins
4 Major Healing Potion
4 Manhunt
4 Mortal Strike
4 One Draenei's Junk
1 Ramstein's Lightning Bolts
4 Steelsmith Joseph Carroll
4 Striker's Mark
4 Stronghold Gauntlets
1 The Missing Diplomat
4 Timeslicer
4 Unen Rataan
1 Vanquish
1 Victoria Jaton`,
`#1 Trevor Jones, DMF: Chicago, USA 2007
3 Battle of Darrowshire
2 Counterattack!
4 Gellrin of the Gallows
1 Gorebelly
4 Heroic Strike
4 Intercept
4 It's a Secret to Everybody
2 Kalnuf Eagleheart
3 Kibler's Exotic Pets
3 Lord Alexander's Battle Axe
4 Mortal Strike
4 Rak Skyfury
4 Scout Omerrta
3 Thunderhead Hippogryph
4 Torek's Assault
4 Twig of the World Tree
4 Vesh'ral
4 Waz'luk`,
`#2 Eric Prieur, DMF: Chicago, USA 2007
3 A New Plague
2 Bhenn Checks-the-Sky
1 Brainwash
2 Cannibalize
3 Counterattack!
2 Dramla Lifebender
4 Gellrin of the Gallows
2 Kibler's Exotic Pets
3 Mind Blast
2 Moko Hunts-at-Dawn
2 Nyn'jah
1 Omedus the Punisher
4 Power Word: Shield
4 Scout Omerrta
3 Shadow Word: Death
3 Taz'dingo
4 The Haunted Mills
4 Thunderhead Hippogryph
4 Torek's Assault
3 Vesh'ral
1 Voss Treebender
4 Waz'luk`,
`#1 Jonas Skali, DMF: Frankfurt, Germany 2007
2 Battle of Darrowshire
3 Bhenn Checks-the-Sky
2 Counterattack!
1 Finkle Einhorn, At Your Service!
4 Gellrin of the Gallows
1 Gorebelly
4 Heroic Strike
1 It's a Secret to Everybody
3 Kibler's Exotic Pets
3 Lord Alexander's Battle Axe
1 Morik
4 Mortal Strike
4 Rak Skyfury
4 Scout Omerrta
1 Stronghold Gauntlets
2 Taz'dingo
1 Test of Faith
4 Thunderhead Hippogryph
4 Torek's Assault
4 Twig of the World Tree
4 Vesh'ral
4 Waz'luk`,
`#2 Andreas Thorpe, DMF: Frankfurt, Germany 2007
3 Aimed Shot
4 Apprentice Merry
4 Apprentice Teep
3 Arcane Shot
3 Battle of Darrowshire
4 Bloodclaw
4 Chasing A-Me 01
2 Chipper Ironbane
3 Chops
1 Elendril
4 Finkle Einhorn, At Your Service!
4 Fury
4 Jeleane Nightbreeze
4 Kibler's Exotic Pets
3 Krol Blade
4 Latro Abiectus
2 Leeroy Jenkins
4 Parvink
2 Vanquish`,
`#1 Chris McMurry, DMF: Austin, USA 2007
4 A Donation of Silk
2 Cannibalize
2 Counterattack!
2 Fel Armor
4 Guardian Steelhorn
3 Guardian Steppestrider
3 In Dreams
2 Infernal
2 Lokholar the Ice Lord
3 Nemesis Skullcap
2 Ophelia Barrows
1 Pagatha Soulbinder
2 Poison Water
3 Rain of Fire
4 Sarmoth
3 Shadow Bolt
3 Shadowburn
3 Shred Soul
1 Sister Rot
2 Spirit Healer
4 Steal Essence
4 The Haunted Mills
2 Zygore Bladebreaker`,
`#2 Tim Batow, DMF: Austin, USA 2007
4 Big Game Hunter
2 Bloodrage
1 Bulkas Wildhorn
4 Counterattack!
4 Cruelty
2 Deathdealer Breastplate
2 Execute
2 Girdle of Uther
4 Guardian Steelhorn
2 Gurubashi Dwarf Destroyer
4 Intercept
2 Lionheart Helm
4 Poison Water
4 Rak Skyfury
3 Scarlet Kris
2 Skullflame Shield
4 Stronghold Gauntlets
2 Sunken Treasure
4 The Princess Trapped
1 Thunderfury, Blessed Blade of the Windseeker
4 Wraith Scythe`,
`#1 Oliver Schmid, DMF: Anaheim, USA 2006
3 Annihilator
4 Chain Lightning
3 Chasing A-Me 01
4 Counterattack!
3 Draconian Deflector
1 For the Horde!
4 Frost Shock
4 Ghost Wolf
1 Grennan Stormspeaker
3 Hur Shieldsmasher
3 Kulan Earthguard
2 Ophelia Barrows
4 Searing Totem
3 Taz'dingo
2 Thunderhead Hippogryph
4 Torek's Assault
3 Vanquish
3 Vesh'ral
4 Your Fortune Awaits You
3 Zy'lah Manslayer`,
`#2 Aaron Vreeland, DMF: Anaheim, USA 2006
3 Aimed Shot
4 Apprentice Teep
3 Arcane Shot
3 Battle of Darrowshire
4 Bloodclaw
3 Chasing A-Me 01
1 Elendril
4 Fury
3 Into the Maw of Madness
4 Kailis Truearc
4 Kibler's Exotic Pets
4 Krol Blade
4 Kryton Barleybeard
4 Latro Abiectus
1 Leeroy Jenkins
4 Mezzik Darkspark
4 Parvink
4 The Defias Brotherhood`,
`#5-8 Matt Markoff, World Championship San Diego, USA 2007
2 Ancient Cornerstone Grimoire
4 Chasing A-Me 01
1 Chen Stormstout
4 Chipper Ironbane
2 Corki's Ransom
4 Eye of Kilrogg
2 Gahz'ridian
3 Hardpacked Snowball
4 Hukkath
2 King Magni Bronzebeard
4 Kulvo Jadefist
4 Life Tap
1 Lord Grayson Shadowbreaker
1 Mazar
1 Medoc Spiritwarden
2 Nemesis Skullcap
3 Parvink
3 Shadowburn
4 Shadowfury
2 Shred Soul
3 Steal Essence
2 The Abominable Greench
4 The Missing Diplomat`,
`#1 Guillaume Matignon, World Championship San Diego, USA 2007
4 A Donation of Silk
3 Avenger's Shield
3 Blessing of Freedom
4 Blessing of Wisdom
3 Counterattack!
2 Guardian Steppestrider
4 Hammer of Justice
2 Hardpacked Snowball
3 Hellreaver
4 Holy Shield
2 Inventor's Focal Sword
2 King Mukla
1 Nathadan
4 One-Thousand-Battles
3 Ophelia Barrows
3 Redemption
4 Solanian's Belongings
2 Tewa Wildmane
2 The Abominable Greench
4 To Serve Kum'isha
2 Vorden the Shadowbringer`,
`#2 Eric Prieur, World Championship San Diego, USA 2007
2 Blade Flurry
3 Corki's Ransom
2 Devilsaur Leggings
1 Eskhandar's Collar
4 Eskhandar's Right Claw
3 Eye of Rend
1 Finkle Einhorn, At Your Service!
1 King Mukla
2 Leeroy Jenkins
4 Major Healing Potion
4 One Draenei's Junk
1 Onyxia Hide Backpack
1 Pads of the Dread Wolf
3 Perdition's Blade
1 Predatory Gloves
1 Rotun Daggerhand
3 Sinister Strike
4 Steelsmith Joseph Carroll
4 Striker's Mark
2 Sun-Gilded Shouldercaps
4 Surprise Attacks
2 The Missing Diplomat
4 Timeslicer
2 Vanish
2 Warp Splinter's Thorn`,
`#5-8 Stefan Urban, World Championship San Diego, USA 2007
1 Chipper Ironbane
3 Corki's Ransom
4 Eskhandar's Right Claw
4 Eye of Rend
3 Finkle Einhorn, At Your Service!
3 Jackknife
3 Leeroy Jenkins
3 Major Healing Potion
4 One Draenei's Junk
2 Predatory Gloves
1 Rotun Daggerhand
4 Scarlet Kris
4 Sinister Strike
4 Steelsmith Joseph Carroll
4 Striker's Mark
4 Surprise Attacks
3 The Missing Diplomat
4 Timeslicer
3 Warp Splinter's Thorn`,
`#5-8 Dusty Hostutler, World Championship Austin, USA 2009
Hero: Emek the Equalizer
2 A Taste of Divinity
2 Call to Arms: Arathi Basin
3 Creeping Shadow
4 Dark Archon Farrum
4 Dethvir the Malignant
3 Disperse Magic
2 Dryad's Wrist Bindings
4 Nathaniel Voran
4 Power Word: Courage
1 Proving Grounds
4 Rise and Be Recognized
4 Searing Light
4 Shadow Word: Anguish
4 Sivandra Darklust
2 Skumm Bag'go
3 Splinter Mind
4 The Last Barov
3 Undercity
3 United Front`,
`#1 William Postlethwait, World Championship Austin, USA 2009
Hero: Spellweaver Jihan
4 Blizzard
3 Heartburn
2 Mana Ruby
4 The Taste of Arcana
3 Elder Achillia
4 Mikael the Blunt
2 Battle Mage's Baton
4 A Question of Gluttony
3 Darkness Calling
3 Spell Suppression
2 Spell Ricochet
3 Arcanite Dragonling
4 Brittilize
4 Everlasting Cold
3 Adam Eternum
3 Dryad's Wrist Bindings
2 Call to Arms: Arathi Basin
3 Rise and Be Recognized
4 Call to Arms: Eye of the Storm`,
`#5-8 Phillip Martin, World Championship Austin, USA 2009
Hero: Pidge Filthfinder
4 Victimize
4 Mikael the Blunt
2 Pappy Ironbane
4 Cuffs of Devastation
3 Talisman of the Alliance
4 A Question of Gluttony
3 Drain Will
4 Magnus Longbarrel
3 Weldon Barov
3 Woodsie Leafsong
2 Outland Sucks!
2 Dominate
2 Hesriana
4 Adam Eternum
4 Dimzer the Prestidigitator
4 Gromble the Apt
4 Rise and Be Recognized
4 Call to Arms: Eye of the Storm`,
`#3-8 Luke Chen, World Championship Austin, USA 2009
Hero: Velindra Sepulchre
4 Blizzard
2 Heartburn
3 Mana Ruby
3 The Taste of Arcana
4 A Question of Gluttony
3 Spell Suppression
1 Spell Ricochet
4 Johnny Rotten
3 The Last Barov
4 Brittilize
4 Everlasting Cold
4 Dark Archon Farrum
4 Dethvir the Malignant
3 Nathaniel Voran
4 Sivandra Darklust
3 Wub's Cursed Hexblade
3 Call to Arms: Arathi Basin
4 Call to Arms: Eye of the Storm`,
`#2 Matt Markoff, World Championship Austin, USA 2009
Hero: Loraala the Frigid
4 Blizzard
4 Heartburn
4 Mana Ruby
4 The Taste of Arcana
4 Elder Achillia
4 Mikael the Blunt
4 A Question of Gluttony
4 Spell Suppression
3 Gladiator Loraala
4 Outland Sucks!
4 Brittilize
4 Everlasting Cold
3 Nether Fissure
4 Adam Eternum
2 Call to Arms: Arathi Basin
4 Call to Arms: Eye of the Storm`,
`#3-4 Remi Lacorre, World Championship Austin, USA 2009
Hero: Velindra Sepulchre
3 Mana Ruby
4 The Taste of Arcana
2 Nea Sunmark
3 Battle Mage's Baton
4 A Question of Gluttony
3 Goblin Rocket Launcher
4 Darkness Calling
4 Conjured Cinnamon Roll
4 Mystic Denial
4 Spell Suppression
2 Gladiator's Regalia
4 Outland Sucks!
3 Auchindoun Spirit Towers
4 Ice Barbs
4 Roaring Blaze
4 Dethvir the Malignant
4 Sivandra Darklust`,
`#3-8 Tim Batow, World Championship Austin, USA 2009
Hero: Velindra Sepulchre
4 Mana Ruby
4 Meltdown
1 Cuffs of Devastation
4 A Question of Gluttony
3 Mystic Denial
4 Spell Suppression
2 Doomsayer Din'ju
4 Johnny Rotten
1 Blue Suede Shoes
3 Gladiator's Regalia
3 Arcanite Dragonling
4 Brittilize
4 Everlasting Cold
4 Zalan Ragewind
1 Wand of Prismatic Focus
2 Wub's Cursed Hexblade
4 Call to Arms: Arathi Basin
4 Rise and Be Recognized
4 Undercity`,
`#3-8 Anssi Alkio, World Championship Austin, USA 2009
Hero: Loraala the Frigid
4 Blizzard
3 Heartburn
4 Mana Ruby
4 The Taste of Arcana
3 Elder Achillia
4 Mikael the Blunt
2 Ossus the Ancient
4 A Question of Gluttony
2 A Rare Bean
4 Brittilize
4 Everlasting Cold
4 Adam Eternum
3 "Bladehands" Spigotgulp
4 Gromble the Apt
2 Wub's Cursed Hexblade
3 Call to Arms: Arathi Basin
2 Concerted Efforts
4 Call to Arms: Eye of the Storm`,
`#5-8 Matt Spreadbury, World Championship San Diego, USA 2007
4 Surprise Attacks
1 Predatory Gloves
1 Sun-Gilded Shouldercaps
4 Timeslicer
2 Warp Splinter's Thorn
4 Corki's Ransom
4 One Draenei's Junk
3 Sinister Strike
2 Devilsaur Leggings
4 Eye of Rend
3 Scarlet Kris
1 The Missing Diplomat
4 Eskhandar's Right Claw
4 Striker's Mark
1 Eskhandar's Collar
1 Onyxia Hide Backpack
2 Blade Flurry
4 Chipper Ironbane
4 Steelsmith Joseph Carroll
3 Major Healing Potion
4 Finkle Einhorn, At Your Service!
1 Rotun Daggerhand`,
`#3 Brad Watson, World Championship San Diego, USA 2007
4 Surprise Attacks
1 Predatory Gloves
1 Sun-Gilded Shouldercaps
4 Timeslicer
2 Warp Splinter's Thorn
4 Corki's Ransom
4 One Draenei's Junk
3 Sinister Strike
2 Devilsaur Leggings
4 Eye of Rend
3 Scarlet Kris
1 The Missing Diplomat
4 Eskhandar's Right Claw
4 Striker's Mark
1 Eskhandar's Collar
1 Onyxia Hide Backpack
2 Blade Flurry
4 Chipper Ironbane
4 Steelsmith Joseph Carroll
3 Major Healing Potion
4 Finkle Einhorn, At Your Service!
1 Rotun Daggerhand`,
`#3-8 Ben Isgur, World Championship Paris, France 2008
4 Tidal Burst
2 Illidan Stormrage
2 Belt of Blasting
3 Sayge
2 The Darkmoon Faire
1 The Abominable Greench
4 Fizzle
2 Chasing A-Me 01
2 The More, the Scarier
3 First Responder Avaressa
4 Ol' Stonewall
1 Scrapper Ironbane
1 Talian Bladebender
3 The Cipher of Damnation
4 The Fel and the Furious
4 Nether Fracture
3 Portal
3 Champion Zosimuus
3 The Bringer of Death
1 Obora the Mad
2 Invocation
4 Antikron the Unyielding
1 Narthadus
2 Deep Sea Salvage`,
`#2 Laurent Pagorek, World Championship Paris, France 2008
4 Tidal Burst
2 Illidan Stormrage
4 Fizzle
2 Swift Discipline
4 One Draenei's Junk
4 Fire Blast
3 Mana Agate
3 Counterattack!
2 The More, the Scarier
4 Blood Knight Kyria
2 Seer's Signet
2 Battle of the Crimson Watch
4 Nether Fracture
1 The Bringer of Death
1 Vor'na the Wretched
4 Invisibility
3 Invocation
4 Metalmorph
4 Blade of Wizardry
4 Solanian's Belongings`,
`#3-8 Jan Palys, World Championship Paris, France 2008
4 Fizzle
2 Corki's Ransom
4 One Draenei's Junk
1 The Missing Diplomat
1 Black Ice Fizzlefreeze
2 The More, the Scarier
4 Water Elemental
2 Scrapper Ironbane
3 Anchorite Kilandra
3 Instructor Giralo
4 Tabards of the Illidari
4 Nether Fracture
4 Champion Zosimuus
4 Antikron the Unyielding
4 Myriam Starcaller
4 Marksman Glous
4 Xanata the Lightsworn
4 Marks of Kil'jaeden
3 Korthas Greybeard`,
`#3-8 Oliver Schmid, World Championship Paris, France 2008
4 Black Felsteel Bracers
2 The Darkmoon Faire
2 Pauldrons of the Crimson Flight
2 Swift Discipline
3 One Draenei's Junk
4 Mortal Strike
3 Rak Skyfury
3 Stronghold Gauntlets
4 Counterattack!
1 Warmaster Bo'jo
4 Pummel
4 Vindicator's Brand
2 Girdle of the Endless Pit
3 Puncture
2 Wreck
4 Whispering Blade of Slaying
4 A Final Blow
4 Eskhandar's Right Claw
3 Perdition's Blade
2 Striker's Mark
1 Slam`,
`#3-8 Matt Markoff, World Championship Paris, France 2008
4 Tidal Burst
3 Illidan Stormrage
4 Fizzle
3 Counterattack!
4 The More, the Scarier
4 Blood Knight Kyria
4 The Fel and the Furious
2 Cold Front
4 Nether Fracture
2 Doshura Risestrider
3 The Bringer of Death
1 Vor'na the Wretched
4 Invisibility
2 Invocation
3 Metalmorph
3 Tomb of Ice
2 Mana-Etched Crown
3 Information Gathering
3 Spellsteal
4 Solanian's Belongings`,
`#1 Jim Fleckenstein, World Championship Paris, France 2008
2 Bonechewer Behemoth
3 Sayge
3 The Darkmoon Faire
3 Earth Shock
2 Crackling Purge
4 Lightning Arc
4 Offender Gora
4 Retainer's Blade
3 Chill
4 Bloodsoul
4 Whispering Blade of Slaying
2 Falling to Corruption
3 Perdition's Blade
1 Kil'zin of the Bloodscalp
4 Storm Shock
4 Sha'kar
4 Dr. Boom!
4 Orders From Lady Vashj
2 Nyn'jah
1 Waz'luk`,
`#3-8 Florent Jeudon, World Championship Paris, France 2008
4 Sayge
4 Fizzle
3 Corki's Ransom
4 One Draenei's Junk
2 Fire Blast
2 The Missing Diplomat
1 Black Ice Fizzlefreeze
4 Water Elemental
1 Scrapper Ironbane
4 Instructor Giralo
4 Nether Fracture
4 Xavar the Resourceful
4 Antikron the Unyielding
4 Myriam Starcaller
4 Marksman Glous
4 Xanata the Lightsworn
4 Marks of Kil'jaeden
2 Korthas Greybeard
2 Finkle Einhorn, At Your Service!`,
`#3-8 Manuel Alvisi, World Championship Paris, France 2008
4 One Draenei's Junk
3 Frost Shock
2 Lightning Bolt
3 Lightning Arc
3 Brok Bloodcaller
4 Offender Gora
3 Lucky Strike Axe
3 Minions of the Shadow Council
3 Elements' Fury
3 Bloodsoul
4 Perdition's Blade
1 Kil'zin of the Bloodscalp
3 Death Shock
4 Storm Shock
3 Tatulla the Reclaimer
4 Vexmaster Nar'jo
4 Marksman Glous
2 Dr. Boom!
3 Orders From Lady Vashj
2 Finkle Einhorn, At Your Service!`,
`#2-8 Ian Johnson, World Championship Indianapolis, USA 2010
1 Pidge Filthfinder
4 Mikael the Blunt
2 Pappy Ironbane
4 A Question of Gluttony
4 Drain Will
4 Hesriana
3 Adam Eternum
3 Dimzer the Prestidigitator
3 Marundal the Kindred
4 Eye of the Storm
3 Corki's Ransom
2 Scrapper Ironbane
4 Dreadsteed
3 Tuskarr Kite
3 Justicar Broxlo Frostnuggle
4 Banish to the Nether
3 Voidfire Wand
4 Eye of Kilrogg
3 Finkle Einhorn, At Your Service!
4 Burly Berta
4 Lady Bancroft
2 Haunting Call`,
`#2-8 Stefan Urban, World Championship Indianapolis, USA 2010
1 Pagatha Soulbinder
4 Hesriana
4 Dethvir the Malignant
3 Undercity
4 Bloodsoul
3 Forces of Jaedenar
4 Signet of Manifested Pain
3 Dreadsteed
4 Tuskarr Kite
4 Broderick Langforth
4 Nathanos Blightcaller
4 Death to the Traitor King
4 Dark Horizon
4 Banish to the Nether
3 Eye of Kilrogg
4 Lesson of the Nether
4 Vuz'din`,
`#1 Jonas Skali, World Championship Indianapolis, USA 2010
1 Nicholas Merrick
4 Blizzard
4 The Taste of Arcana
4 Elder Achillia
4 Mikael the Blunt
3 Spell Suppression
4 Brittilize
4 Everlasting Cold
3 Adam Eternum
4 Eye of the Storm
3 Corki's Ransom
2 Blast Wave
1 The More, the Scarier
2 The Restless Dead
4 Myriam Starcaller
4 Wanted: Hogger
4 Burly Berta
4 Lady Bancroft
2 Wanton Warlord`,
`#2-8 Brad Watson, World Championship Indianapolis, USA 2010
1 Spellweaver Jihan
3 Blizzard
4 The Taste of Arcana
4 Mikael the Blunt
4 A Question of Gluttony
3 Darkness Calling
2 Conjured Cinnamon Roll
3 Mystic Denial
4 Spell Suppression
2 Hardpacked Snowball
2 Roaring Blaze
3 Eye of the Storm
4 Fizzle
2 Slow
2 Flickers from the Past
1 Seer's Signet
4 Nether Fracture
4 Forces of Jaedenar
4 Mana Sapphire
2 Smoldering Blast
2 Netherbreath Spellblade
1 Invocation`,
`#2-8 Niles Rowland, World Championship Indianapolis, USA 2010
1 Lord Benjamin Tremendouson
4 Guardian's Plate Bracers
1 Shuriken of Negation
4 A Question of Gluttony
1 Goblin Rocket Launcher
4 Darkness Calling
3 Bloody Ritual
1 Amani Mask of Death
4 A Rare Bean
3 Keys to the Armory
2 Bonefist Gauntlets
2 Jin'rohk, The Great Apocalypse
1 Lionheart Helm
1 Wraith Scythe
4 Pummel
4 Vindicator's Brand
3 Puncture
1 Girdle of Razuvious
2 Kel'Thuzad
4 Death Wish
4 Reconstruct
3 Greaves of Ancient Evil
3 Tanks for Everything, Dalaran
1 Cloak of the Shadowed Sun`,
`#2-8 Stuart Wright, World Championship Indianapolis, USA 2010
1 Spellweaver Jihan
3 Blizzard
4 The Taste of Arcana
4 Mikael the Blunt
4 A Question of Gluttony
3 Darkness Calling
2 Conjured Cinnamon Roll
3 Mystic Denial
4 Spell Suppression
2 Hardpacked Snowball
2 Roaring Blaze
3 Eye of the Storm
4 Fizzle
2 Slow
2 Flickers from the Past
1 Seer's Signet
4 Nether Fracture
4 Forces of Jaedenar
3 Mana Sapphire
2 Smoldering Blast
2 Netherbreath Spellblade
2 Invocation`,
`#2-8 Hans Joachim Höh, World Championship Indianapolis, USA 2010
1 Pagatha Soulbinder
4 Hesriana
4 Dethvir the Malignant
4 Eye of the Storm
4 Bloodsoul
3 Forces of Jaedenar
4 Signet of Manifested Pain
3 Dreadsteed
4 Tuskarr Kite
4 Broderick Langforth
4 Nathanos Blightcaller
4 Death to the Traitor King
4 Dark Horizon
4 Banish to the Nether
3 Eye of Kilrogg
4 Lesson of the Nether
4 Vuz'din`,
`#2-8 Jeffrey Verwoerd, World Championship Indianapolis, USA 2010
1 Nicholas Merrick
4 Blizzard
4 The Taste of Arcana
4 Elder Achillia
4 Mikael the Blunt
3 Spell Suppression
4 Brittilize
4 Everlasting Cold
3 Eye of the Storm
2 Fizzle
2 One Draenei's Junk
4 Blast Wave
2 Flickers from the Past
3 Nether Fracture
3 Mana Sapphire
4 Wanted: Hogger
2 Finkle Einhorn, At Your Service!
4 Burly Berta
4 Wanton Warlord`,
// --- Milan Classic 2026 (Italien, kein Worlds-Turnier; 11 Listen in Platz-Reihenfolge), Quelle: wowtcgreborn.com/2026-may-milan-classic ---
`#1 Zacaria Minola, Milan Classic, Italy 2026
Hero: Cerripha Sunstreak
1 Kil'jaeden the Deceiver
4 The Taste of Arcana
4 Spell Suppression
1 Boundless Magic
4 Nether Fracture
1 Tuskarr Kite
3 Combustion
3 Secrets of the Ages
4 Mulgore Guardian
4 Chuho Dawnchaser
4 Kahul the Sunseer
3 Daedak the Graveborne
2 Sixto the Earth-Blessed
4 Cairne, Earthmother's Chosen
2 Miniature Voodoo Mask
3 Shadowfang Keep
3 A Question of Gluttony
3 What is Worth Fighting For
3 All Things in Good Time
2 Rituals of Power
2 Solanian's Belongings
// Side deck: 3 Silvermoon City, 1 Miniature Voodoo Mask, 1 Blue Suede Shoes, 1 Engulfing Blaze, 1 Combustion, 1 Nether Fissure, 1 Battle Mage's Baton, 1 The Abominable Greench`,
`#2 Emanuele Lolla, Milan Classic, Italy 2026
Hero: Deacon Marcus Hallow
4 Splintered Thought
4 Shadow Word: Despair
3 Mist of Corrosion
4 Redeeming Dispel
4 Devouring Plague
3 Equalize
4 Ruby Stalker
4 Burly Berta
4 Mikael the Blunt
4 Shadowy Apparition
3 Archdruid Fandral Staghelm
3 Shadowseer Calista
3 Belthira the Black Thorn
2 Eye of the Storm
4 The Ichor of Undeath
4 The Essence of Enmity
3 Mystery Goo
// Side deck: 1 Mist of Corrosion, 1 Equalize, 3 Jeishal, 2 Shanla, Herald of the Faith, 1 Belthira the Black Thorn, 2 Finkle Einhorn, At Your Service!`,
`#3 Edoardo Sandon, Milan Classic, Italy 2026
Hero: Yrdalynn, Mage Hunter Ascendant
4 Kalecgos
4 Eagle Sight
4 Glaciate
4 Hunting Preparations
4 Mana Gem
4 Planned Assault
4 Spark of Brilliance
4 Track into the Mists
3 Forgotten Secrets
2 Boundless Magic
2 Rain of Arrows
4 Sudden Shot
2 Bear Trap
3 Eye of the Storm
4 Seeds of their Demise
4 Forces of Jaedenar
4 A Question of Gluttony
// Side deck: 2 Spell Suppression, 2 Fizzle, 3 Explosive Trap, 2 Gloves of Unerring Aim, 1 Forgotten Vulnerability`,
`#4 Federico Zermian, Milan Classic, Italy 2026
Hero: Souldrinker Bogmara
3 Life Tap
4 Lesson of the Nether
4 Feldrake
4 Bloodsoul
4 Onnekra Bloodfang
3 Rosalyne von Erantor
4 Bazul, Herald of the Fel
4 Dagax the Butcher
4 Takara, Timewalker Warlord
4 Twilight Vanquisher Knolan
4 Cairne, Earthmother's Chosen
3 Miniature Voodoo Mask
4 Bottled Void
4 Akama's Promise
4 Orders From Lady Vashj
3 Finkle Einhorn, At Your Service!
// Side deck: 4 The Promises of Darkness, 3 Skumm Bag'go, 2 Talisman of the Horde, 1 Miniature Voodoo Mask`,
`#5 Omar Ruoti, Milan Classic, Italy 2026
Hero: Tyrus Blackhorn
1 Kil'jaeden the Deceiver
3 The Promises of Darkness
4 Eye of Kilrogg
3 Fel Blaze
3 Banish to the Nether
3 Unholy Power
2 Legacy of Betrayal
1 Shroud of the Nethermancer
4 Jadefire Scout
4 Bazul, Herald of the Fel
3 Maazhum
3 Prince Xavalis
3 Warbringer Arix'amal
3 Doom Commander Zaakuul
2 Zalekor the Ferocious
1 Archimonde, Hand of Sargeras
1 Vylokx
2 Bottled Void
4 If You're Not Against Us . . .
4 What Illidan Wants, Illidan Gets . . .
3 Dreadsteed of Xoroth
3 You Are Rakh'likh, Demon
// Side deck: 3 Suspended Curse, 1 Banish to the Nether, 2 Demonic Torrent, 1 Legacy of Betrayal, 3 Amulet of Spell Shield`,
`#6 Giommaria Carboni, Milan Classic, Italy 2026
Hero: Anaka the Light's Bulwark
4 Holy Shock
3 Sacred Purification
3 Hammer of Justice
3 Penance
3 Burly Berta
3 Chipper Ironbane
3 Mikael the Blunt
3 Adam Eternum
3 Flint Shadowmore
3 Parvink
3 Myriam Starcaller
2 Edwin VanCleef
3 Weldon Barov
2 Muradin Bronzebeard
2 Pappy Ironbane
3 Vindicator's Brand
2 Shadowmourne
3 Eye of the Storm
3 A Question of Gluttony
3 The Defias Brotherhood
3 Rescue the Survivors!
// Side deck: 3 Naisha, 3 Netherbane, 4 Band of the Inevitable`,
`#7 Alessio Venturini, Milan Classic, Italy 2026
Hero: Drazul the Molten
4 The Taste of Arcana
4 Spell Suppression
3 Fire Blast
4 Ice Barrier
4 Nether Fracture
4 Infinite Brilliance
4 Kino the Cold
3 Skumm Bag'go
4 Lordann the Bloodreaver
4 Baxtan, Herald of the Flame
4 Daedak the Graveborne
4 Mazu'kon
3 Cairne, Earthmother's Chosen
4 If You're Not Against Us . . .
4 A Question of Gluttony
3 The Culmination of Our Efforts
// Side deck: 4 Arcane Breach, 2 Vuz'din, 4 Munkin Blackfist`,
`#8 Danny Martucci, Milan Classic, Italy 2026
Hero: Jasani, Shrine Keeper
2 Thrall the Earth-Warder
3 Avatar of the Wild
4 Hibernate
4 Snipe
4 Starshot
3 Natural Repossession
4 Explosive Trap
4 Innervate
4 Hurricane
2 Legacy of the Legion
2 Utopia
4 Yertle
3 Boots of the Whirling Mist
2 Seth's Graphite Fishing Pole
3 Eye of the Storm
4 Zapped Giants
4 No Mere Dream
4 A Question of Gluttony
// Side deck: 2 Spoils of the Hunt, 1 Natural Repossession, 3 Commander Ulthok, 2 Gnash, 2 Taretha's Diversion`,
`#9 Oscar Santaterra, Milan Classic, Italy 2026
Hero: Souldrinker Bogmara
3 Life Tap
4 Lesson of the Nether
4 Feldrake
4 Bloodsoul
4 Onnekra Bloodfang
3 Rosalyne von Erantor
4 Bazul, Herald of the Fel
4 Dagax the Butcher
4 Takara, Timewalker Warlord
4 Twilight Vanquisher Knolan
4 Cairne, Earthmother's Chosen
3 Miniature Voodoo Mask
4 Bottled Void
4 Akama's Promise
4 Orders From Lady Vashj
3 Finkle Einhorn, At Your Service!
// Side deck: 4 The Promises of Darkness, 3 Skumm Bag'go, 1 Miniature Voodoo Mask, 2 Talisman of the Horde`,
`#10 Simone D'Alessandro, Milan Classic, Italy 2026
Hero: Xerandaal, Shade Servitor
4 Mind Spike
3 Leap of Faith
2 Dispersion
1 Tithe
1 Mind Melt
4 Insanity
4 Legacy of the Horde
1 Gathering of Wits
1 Druid of the Talon
4 Great Elekk
2 Emerald Lifewarden
4 Valeera
1 Alana the Hopebringer
2 Arcanium Signet Bands
4 Tihan, Scepter of the Sleeping Emperor
4 Seeds of Their Demise
4 Capture a Mine
4 Concerted Efforts
4 A Rare Bean
2 Proving Grounds
4 What is Worth Fighting For
// Side deck: 3 Dispel Magic, 2 Dispersion, 2 Tithe, 3 Miniature Voodoo Mask`,
`#11 Filippo Andrea D'Angelo, Milan Classic, Italy 2026
Hero: Eadric the Pure
// Hinweis des Veranstalters: Stormwind City ist mit Eadric the Pure nicht legal
3 Guardian of the Light
4 Lesson of the Divine
1 Blessing of Kings
4 Veteran Crusader Aliocha Segard
2 Bernard, Zealot of the Light
4 Sister Colleen Tulley
4 Father Gustav
2 Eris Havenfire
3 Flint Shadowmore
3 Aurius
3 Crusade Engineer Spitzpatrick
2 High Commander Halford Wyrmbane
3 Weldon Barov
3 Crusade Commander Entari
2 Pappy Ironbane
4 Doomhammer
4 Stormwind City
4 Tirion's Gambit
4 Uncatalogued Species
2 Taretha's Diversion
// Side deck: 2 Highlord Tirion Fordring, 3 Sacred Purification, 2 Penance, 3 Band of the Inevitable`,
];

// World Championships als Ordner in der Deck-Übersicht (features.js): Decks gehören über ihre Kopfzeile
// ("…, World Championship <Stadt>, <Land> <Jahr>") zum Ordner. country: Kürzel für die Flagge (WORLDS_FLAGS).
const WORLDS = [
    { year: 2007, city: 'San Diego', country: 'USA' },
    { year: 2008, city: 'Paris', country: 'France' },
    { year: 2009, city: 'Austin', country: 'USA' },
    { year: 2010, city: 'Indianapolis', country: 'USA' },
];
// Weitere Turniere (keine World Championship) als eigene Ordner: Decks gehören über ihre Kopfzeile ("…, <match> …") dazu
const TOURNEY_EVENTS = [
    { key: "milan2026", match: "Milan Classic", name: "Milan Classic", year: 2026, city: "Milan", country: "Italy" },
];
// Helden der Listen, deren Set im Spiel noch fehlt: Fraktion und Klasse für die (gesperrte) Deck-Box
const TOURNEY_HEROES = {
    'Emek the Equalizer': ['Horde', 'Priest'], 'Spellweaver Jihan': ['Alliance', 'Mage'], 'Pidge Filthfinder': ['Alliance', 'Warlock'],
    'Velindra Sepulchre': ['Horde', 'Mage'], 'Loraala the Frigid': ['Alliance', 'Mage'],
};
