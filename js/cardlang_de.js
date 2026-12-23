// ============================================================================
// DEUTSCHE KARTENTEXTE – Heroes of Azeroth (1–361). Übersetzung des aktuellen Textes aus cards.js mit den Begriffen des
// offiziellen deutschen Regelhefts (2006). Die Regeln selbst laufen immer über den englischen Text.
// Eine Zeile je Karte: Nr|Name|Text. Name leer = bleibt englisch (Personennamen). ¶ = Absatz, *fett*, _kursiv_,
// {a} = Aktivieren, >> = Pfeil, (2)/(X) = Kosten. Typzeilen baut cardlang.js aus CARD_LANG.de.typ.
// Geprüft in tests.js (Zahlen, Kosten und Symbole wie im englischen Text).
// ============================================================================
globalThis.CARD_LANG = globalThis.CARD_LANG || {};
CARD_LANG.de = {
typ: { 'Cookie':'Keks', 'Faire':'Jahrmarkt', 'Iso\'rath':'Iso\'rath', 'Crawling Claw':'Kriechende Klaue', 'Claw':'Klaue', 'Moth':'Motte', 'Mechanostrider':'Roboschreiter', 'Wind Rider':'Windreiter', 'Hawkstrider':'Falkenschreiter', 'Timber Wolf':'Waldwolf', 'Warhorse':'Schlachtross', 'Geist':'Geist', 'Shade':'Schemen', 'Gargoyle':'Gargoyle', 'Rhino':'Rhinozeros', 'Campfire':'Lagerfeuer', 'Seahorse':'Seepferdchen', 'Fish':'Fisch', 'Fox':'Fuchs', 'Gronn':'Gronn', 'Grell':'Grell', 'Apparition':'Erscheinung', 'Desire':'Verlangen', 'Doubt':'Zweifel', 'Patience':'Geduld', 'Colossus':'Koloss', 'Scarab':'Skarabäus', 'Camel':'Kamel', 'Tabard':'Wappenrock', 'Peasant':'Landarbeiter', 'Peon':'Peon', 'Fleshbeast':'Fleischbestie', 'Spellbook':'Zauberbuch', 'Dragon Soul':'Drachenseele', 'Qiraji':'Qiraji', 'Helper':'Helfer', 'Big Bad':'Großer Böser', 'Rabbit':'Hase', 'Squashling':'Kürbissprössling', 'Wolpertinger':'Wolpertinger', 'Monster Master Hero':'Monster-Meister-Held', 'One-Handed Weapon':'Einhandwaffe', 'Water Elemental Lord':'Wasserelementar-Lord', 'Fire Elemental Lord':'Feuerelementar-Lord', 'Air Elemental Lord':'Luftelementar-Lord', 'Earth Elemental Lord':'Erdelementar-Lord', 'Frost Elemental Lord':'Frostelementar-Lord', 'Hero':'Held', 'Instant Ally':'Sofort-Verbündeter', 'Ally':'Verbündeter', 'Instant Ability':'Sofort-Fähigkeit', 'Ability':'Fähigkeit', 'Equipment':'Ausrüstung', 'Two-Handed Weapon':'Zweihandwaffe', 'Weapon':'Waffe', 'Armor':'Rüstung', 'Item':'Gegenstand', 'Quest':'Quest', 'Potion':'Trank',
    'Human':'Mensch', 'Dwarf':'Zwerg', 'Gnome':'Gnom', 'Night Elf':'Nachtelf', 'Orc':'Orc', 'Troll':'Troll', 'Tauren':'Tauren', 'Undead':'Untoter', 'Blood Elf':'Blutelf', 'Goblin':'Goblin',
    'Druid':'Druide', 'Hunter':'Jäger', 'Mage':'Magier', 'Paladin':'Paladin', 'Priest':'Priester', 'Rogue':'Schurke', 'Shaman':'Schamane', 'Warlock':'Hexenmeister', 'Warrior':'Krieger', 'Gambler':'Zocker',
    'Bear Form':'Bärengestalt', 'Bear':'Bär', 'Cat':'Katze', 'Wolf':'Wolf', 'Raptor':'Raptor', 'Turtle':'Schildkröte', 'Hippogryph':'Hippogryph', 'Dragonkin':'Drachkin', 'Imp':'Wichtel', 'Infernal':'Höllenbestie', 'Succubus':'Sukkubus', 'Voidwalker':'Leerwandler', 'Demon':'Dämon',
    'Beast Mastery':'Tierherrschaft', 'Marksmanship':'Treffsicherheit', 'Survival':'Überleben', 'Restoration':'Wiederherstellung', 'Balance':'Gleichgewicht', 'Feral':'Wilder Kampf', 'Arcane':'Arkan', 'Fire':'Feuer', 'Frost':'Frost', 'Holy':'Heilig', 'Protection':'Schutz', 'Retribution':'Vergeltung', 'Discipline':'Disziplin', 'Shadow':'Schatten', 'Assassination':'Meucheln', 'Combat':'Kampf', 'Subtlety':'Täuschung', 'Elemental':'Elementar', 'Enhancement':'Verstärkung', 'Affliction':'Gebrechen', 'Demonology':'Dämonologie', 'Destruction':'Zerstörung', 'Arms':'Waffen', 'Fury':'Furor',
    'Talent':'Talent', 'Blessing':'Segen', 'Combo':'Combo', 'Curse':'Fluch', 'Poison':'Gift', 'Shout':'Ruf',
    'Bow':'Bogen', 'Gun':'Schusswaffe', 'Axe':'Axt', 'Sword':'Schwert', 'Mace':'Streitkolben', 'Dagger':'Dolch', 'Staff':'Stab', 'Polearm':'Stangenwaffe', 'Cloth':'Stoff', 'Leather':'Leder', 'Mail':'Schwere Rüstung', 'Plate':'Platte', 'Shield':'Schild',
    'Pet':'Begleiter', 'Unique':'Einzigartig', 'Unlimited':'Unlimitiert', 'Form':'Gestalt', 'Aspect':'Aspekt', 'Aura':'Aura', 'Seal':'Siegel', 'Stance':'Haltung', 'Earth Totem':'Erdtotem', 'Water Totem':'Wassertotem', 'Fire Totem':'Feuertotem', 'Air Totem':'Lufttotem',
    'Head':'Kopf', 'Back':'Rücken', 'Chest':'Brust', 'Legs':'Beine', 'Off-Hand':'Schildhand', 'Hands':'Hände', 'Waist':'Taille', 'Shoulder':'Schultern', 'Trinket':'Schmuck', 'Neck':'Hals', 'Ring':'Ring', 'Ranged':'Distanz', 'Melee':'Nahkampf',
    'Enchanting':'Verzauberkunst', 'Tailoring':'Schneiderei', 'Mining':'Bergbau', 'Engineering':'Ingenieurskunst', 'Leatherworking':'Lederverarbeitung', 'Blacksmithing':'Schmiedekunst', 'Alchemy':'Alchimie', 'Herbalism':'Kräuterkunde', 'Skinning':'Kürschnerei', 'Jewelcrafting':'Juwelenschleifen',
    'Nature':'Natur', 'Draenei':'Draenei', 'Boar':'Eber', 'Owl':'Eule', 'Scorpid':'Skorpid', 'Doomguard':'Verdammniswache', 'Felhunter':'Teufelsjäger', 'Ancient':'Urtum', 'Wisp':'Irrwisch', 'Abomination':'Monstrosität', 'Banshee':'Banshee', 'Ranger':'Waldläufer', "Mok'Nathal":"Mok'Nathal", 'Beastmaster':'Bestienmeister', 'Repair Bot':'Reparaturbot', 'Gorilla':'Gorilla',
    'Instant':'Sofort', 'Wrist':'Handgelenke', 'Feet':'Füße', 'Crossbow':'Armbrust', 'Wand':'Zauberstab',
    'Dragonhawk':'Drachenfalke', 'Shadowfiend':'Schattengeist', 'Engineer':'Ingenieur', 'Pandaren':'Pandaren', 'Brewmaster':'Braumeister', 'Spectral Tiger':'Spektraltiger',
    // ab legion
    "Lil' XT":'XT der Kleine',     'Deathcharger':'Todesstreitross', 'Rune':'Rune', 'Elekk':'Elekk', 'Nightsaber':'Nachtsäbler', 'Ram':'Widder', 'Kodo':'Kodo',     "Shadow Silhouette":"Schattenriss",     "Location":"Ort", "Traitor":"Verräter", "Unholy":"Unheilig", "Blood":"Blut", "Mount":"Reittier", "Arena Ally":"Arena-Verbündeter", "Arena Equipment":"Arena-Ausrüstung", "Arena Quest":"Arena-Quest", "Arena Ability":"Arena-Fähigkeit", "Monster Ally":"Monster-Verbündeter", "Instant Monster Ally":"Sofort-Monster-Verbündeter", "Monster Hero":"Monster-Held", "Scourge Ally":"Geißel-Verbündeter", "Scourge Hero":"Geißel-Held", 
    "Scourge Master Hero":"Geißel-Meisterheld", "Instant Master Hero":"Sofort-Meisterheld", "Master Hero":"Meisterheld", "Ability Ally":"Fähigkeit Verbündeter", "Basic Ability":"Basis-Fähigkeit", "Basic":"Basis", "Inscription":"Inschriftenkunde", "Worgen":"Worgen", "Death Knight":"Todesritter", "Satyr":"Satyr", "Armor Set":"Rüstungsset", "Red Dragonkin":"Roter Drachkin", "Green Dragonkin":"Grüner Drachkin", "Bronze Dragonkin":"Bronzener Drachkin", 
    "Black Dragonkin":"Schwarzer Drachkin", "Blue Dragonkin":"Blauer Drachkin", "Twilight Dragonkin":"Zwielichtdrachkin", "Infinite Dragonkin":"Ewiger Drachkin", "Black Dragon":"Schwarzer Drache", "City":"Stadt", "Battleground":"Schlachtfeld", "Nerubian":"Neruber", "Fist":"Faustwaffe", "Ogre":"Oger", "Disease":"Krankheit", "Keeper of the Grove":"Hüter des Hains", "Eredar":"Eredar", "Objective":"Ziel", 
    "Naga":"Naga", "Attachment":"Anlage", "Tol'vir":"Tol'vir", "Dreadlord":"Schreckenslord", "Water Elemental":"Wasserelementar", "Fire Elemental":"Feuerelementar", "Air Elemental":"Luftelementar", "Earth Elemental":"Erdelementar", "Frost Elemental":"Frostelementar", "Murloc":"Murloc", "Pit Lord":"Grubenlord", "Mechanical":"Mechanisch", "Arena":"Arena", "Relic":"Relikt", 
    "Lord":"Fürst", "Aspect of Thrall":"Aspekt von Thrall", "Furbolg":"Furbolg", "Abyssal":"Abyssal", "Shuriken":"Shuriken", "Beast":"Wildtier", "Felguard":"Teufelswache", "Terrorguard":"Terrorwache", "Floating Eye":"Schwebendes Auge", "Spider":"Spinne", "Shivarra":"Shivarra", "Shivan":"Shivarra", "Gnoll":"Gnoll", "Warglaive":"Gleve", 
    "Fel Orc":"Teufelsorc", "Spirit":"Geist", "Yeti":"Yeti", "Sting":"Stich", "Wind Serpent":"Windnatter", "Crab":"Krebs", "Crocolisk":"Krokilisk", "Horse":"Pferd", "Vrykul":"Vrykul", "Sublety":"Täuschung", "King":"König", "High Chieftain":"Oberhäuptling", "Consort":"Gemahl", "Guardian":"Wächter", 
    "Faceless One":"Gesichtsloser", "Merciless One":"Gnadenloser", "Ethereal":"Astraler", "Mo'arg":"Mo'arg", "Demigod":"Halbgott", "Void Terror":"Leerenschrecken", "Earthen":"Irdener", "Wrathguard":"Zornwächter", "Monk":"Mönch", "Scourge":"Geißel", "Necromancer":"Totenbeschwörer", "Demonhunter":"Dämonenjäger", "Broken":"Zerschlagener", "Ravager":"Felshetzer", 
    "Figurine":"Figur", "Fortuneteller":"Wahrsager", "Ringleader":"Rädelsführer", "Spore Bat":"Sporensegler", "Sharpshooter":"Scharfschütze", "Panther":"Panther", "Gryphon Rider":"Greifenreiter", "Battlemage":"Kampfmagier", "Elder Sage":"Weiser", "Warden":"Wächter", "Naaru":"Naaru", "Knife":"Messer", "Serpent":"Schlange", "Tallstrider":"Schreiter", 
    "Researcher":"Forscher", "Flight Master":"Flugmeister", "Drunks":"Betrunkene", "Tinker":"Tüftler", "Two-Headed":"Zweiköpfiger", "Ninja":"Ninja", "Battlemaster":"Kampfmeister", "Chicken":"Huhn", "Lich":"Lich", "Wasp":"Wespe", "Dreadsteed":"Schreckensross", "Master":"Meister", "Tiger":"Tiger", "Hyena":"Hyäne", 
    "Taunka":"Taunka", "Skeleton":"Skelett", "Val'kyr":"Val'kyr", "San'layn":"San'layn", "Risen":"Auferstandener", "Drakkari":"Drakkari", "Polar Bear":"Eisbär", "Chimaera":"Schimäre", "Zombie":"Zombie", "Frost Wyrm":"Frostwyrm", "Crypt Lord":"Gruftlord", "Crypt Fiend":"Gruftbestie", "Alchemist":"Alchemist", "Hearthstone":"Ruhestein", 
    "Bat":"Fledermaus", "Finishing Move":"Finishing-Move", "Trade Prince":"Handelsprinz", "Mini-Deconstructor":"Mini-Dekonstruktor", "Cupid":"Amor", "Sentry":"Wachposten", "Investigator":"Ermittler", "Cook":"Koch", "Reaper":"Schnitter", "Bag":"Tasche", "Archdruid":"Erzdruide", "Snake":"Schlange", "Ascendant":"Aszendent", "Ghoul":"Ghul", 
    "Undeat":"Untoter", "Shark":"Hai", "Magi":"Magier", "Sea Witch":"Meerhexe", "Sea Giant":"Meeresriese", "Kraken":"Krake", "Leviathan":"Leviathan", "Dryad":"Dryade", "Baby":"Baby", "Harpy":"Harpyie", "Pygmy":"Pygmäe", "Core Hound":"Kernhund", "Lion":"Löwe", "Djinni":"Dschinn", 
    "Archaeologist":"Archäologe", "Stag":"Hirsch", "Monkey":"Affe", "Avian":"Vogel", "Construct":"Konstrukt", "Trogg":"Trogg", "Off-hand":"Schildhand", "Hydra":"Hydra", "Demolitionist":"Sprengmeister", "Dog":"Hund", "Hound":"Hund", "Gryphon":"Greif", "Shoulders":"Schultern", "Echo":"Echo", 
    "Red Dragonking":"Roter Drachkin", "Sky Captain":"Himmelskapitän", "High Elf":"Hochelf", "Fossil":"Fossil", "Hatchling":"Jungtier", "Golem":"Golem", "Mechagnome":"Mechagnom", "Apothecary":"Apotheker", "Egg Hoarder":"Eierhorter", "Prophet":"Prophet", "Phoenix":"Phönix", "Quillbeast":"Stachelschwein", "Hawk":"Falke", "Stalker":"Pirscher", 
    "Warp Stalker":"Sphärenjäger", "Carrion Bird":"Aasvogel", "Judgement":"Richturteil", "Bandage":"Verband", "Presence":"Präsenz", "Reindeer":"Rentier", "Fishing Pole":"Angelrute", "Rocket":"Rakete", "Crawling Claw":"Kriechende Klaue" },
txt: `
1||In deinem Zug: (X), drehe Boris um >> Boris heilt X Schaden von einem Helden oder Verbündeten deiner Wahl.
2||In deinem Zug: (3), drehe Dizdemona um, lege X Schaden auf sie >> Dizdemona fügt einem Verbündeten deiner Wahl X Schattenschaden zu.
3||(1), drehe Elendril um >> Distanzwaffen, die du kontrollierst, haben in diesem Zug +3 ANG.
4||(3), drehe Graccus um >> Verhindere die nächsten 3 Schaden, die einem Helden oder Verbündeten deiner Wahl in diesem Zug zugefügt werden würden.
5||(2), drehe Litori um >> Ein Held oder Verbündeter deiner Wahl kann in diesem Zug nicht angreifen.
6||(3), drehe Moonshadow um >> Mische deine Hand in dein Deck, dann ziehe so viele Karten.
7||In deinem Zug: (5), drehe Timmo um >> Zerstöre einen erschöpften Verbündeten deiner Wahl.
8||(1), drehe Warrax um >> Warrax hat in diesem Zug *Beschützer*.
9||(1), drehe Gorebelly um >> Du bezahlst (3) weniger, wenn du das nächste Mal in diesem Zug mit einer Nahkampfwaffe zuschlägst.
10||In deinem Zug: (5), drehe Grennan um >> Grennan fügt einem Helden oder Verbündeten deiner Wahl 3 Naturschaden zu und heilt 3 Schaden von einem zweiten Helden oder Verbündeten deiner Wahl.
11||(2), drehe Kayleitha um >> Solange Kayleitha *Verstohlenheit* hat, verhindere allen Kampfschaden, der ihr in diesem Zug zugefügt werden würde.
12|Omedus der Bestrafer|(3), drehe Omedus um >> Omedus fügt einem Helden deiner Wahl Schattenschaden in Höhe von 7 minus der Anzahl der Karten in der Hand seines Beherrschers zu.
13|Radak Verdammnisbringer|In deinem Zug: (X), drehe Radak um, zerstöre einen Begleiter mit Kosten X, den du kontrollierst >> Radak fügt einem Helden oder Verbündeten deiner Wahl X Schattenschaden zu.
14||(3), drehe Sen'zir um >> Lege einen Begleiter aus deinem Friedhof in deine Hand.
15||In deinem Zug: (3), drehe Ta'zo um >> Ta'zo fügt einem Helden oder Verbündeten deiner Wahl 3 Feuerschaden zu.
16||Falls du eine Bärengestalt kontrollierst: (3), drehe Thangal um >> Mache Thangal bereit.
17|Hieb|Erschöpfe einen Helden oder Verbündeten deiner Wahl.¶*Andauernd:* Dein Held hat *Bärengestalt*. _(Hat Beschützer. Zerstöre diese Karte, wenn du mit einer Waffe zuschlägst oder eine Fähigkeit ausspielst, die nicht Wilder Kampf ist.)_
18|Bärengestalt|*Andauernd:* Dein Held hat *Bärengestalt*. _(Hat Beschützer. Zerstöre diese Karte, wenn du mit einer Waffe zuschlägst oder eine Fähigkeit ausspielst, die nicht Wilder Kampf ist.)_¶Wenn diese Fähigkeit zerstört wird, kannst du (2) bezahlen. Falls du dies tust, legt ihr Besitzer sie am Ende des nächsten Zuges aus seinem Friedhof in seine Hand.
19|Kreis des Lebens|*Andauernd:* Wenn ein Verbündeter zerstört wird, kann sein Beherrscher sein Deck nach einem Verbündeten mit demselben Namen durchsuchen und ihn erschöpft ins Spiel legen.
20|Wucherwurzeln|Lege dies an einen Verbündeten deiner Wahl an und erschöpfe ihn.¶*Andauernd:* Der Verbündete, an den dies angelegt ist, kann im Bereitmach-Schritt seines Beherrschers nicht bereit gemacht werden.
21|Wilde Wut|*Andauernd:* Solange du eine Bärengestalt kontrollierst, kannst du (1) bezahlen, wenn deinem Helden Kampfschaden zugefügt wird. Falls du dies tust, ziehe eine Karte.
22|Heilende Berührung|Dein Held heilt 10 Schaden von einem Helden oder Verbündeten deiner Wahl.
23|Anregen|Ein Spieler deiner Wahl zieht drei Karten.
24|Mal der Wildnis|Lege dies an einen Verbündeten deiner Wahl an.¶*Andauernd:* Der Verbündete, an den dies angelegt ist, hat +2 / +2.
25|Zermalmen|Dein Held hat in diesem Zug +1 ANG.¶*Andauernd:* Dein Held hat *Bärengestalt*. _(Hat Beschützer. Zerstöre diese Karte, wenn du mit einer Waffe zuschlägst oder eine Fähigkeit ausspielst, die nicht Wilder Kampf ist.)_
26|Natürliche Verteidigung|*Andauernd:* Rüstungen, die du kontrollierst, haben +1 VRT, solange du eine Bärengestalt kontrollierst.
27|Natürliche Auslese|Wähle eins: Dein Held fügt einem Helden oder Verbündeten deiner Wahl 3 Naturschaden zu; oder dein Held heilt 3 Schaden von einem Helden oder Verbündeten deiner Wahl.
28|Schnelligkeit der Natur|*Wiederherstellung-Held erforderlich*¶Du bezahlst (5) weniger, um deine nächste Karte in diesem Zug auszuspielen.
29|Raubtierschläge|*Wilder Kampf-Held erforderlich*¶*Andauernd:* Solange du eine Bärengestalt oder Katzengestalt kontrollierst, hat dein Held +2 ANG, während er angreift.
30|Urtümliche Genesung|Lege dies an einen Verbündeten deiner Wahl an, und dein Held heilt 2 Schaden von ihm.¶*Andauernd:* Am Ende jedes Zuges heilt dein Held 1 Schaden von dem Verbündeten, an den dies angelegt ist.
31|Sternenfeuer|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 5 Arkanschaden zu. Ziehe eine Karte.
32|Gezielter Schuss|*Treffsicherheit-Held erforderlich*¶Dein Held fügt einem Helden oder Verbündeten deiner Wahl X Distanzschaden zu.
33|Arkaner Schuss|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 1 Arkanschaden zu. Ziehe eine Karte.
34|Aspekt des Falken|*Andauernd:* Falls dein Held Distanzschaden zufügen würde, fügt er stattdessen so viel Schaden +1 zu.
35|Zorn des Wildtiers|*Tierherrschaft-Held erforderlich*¶Ein Begleiter deiner Wahl hat in diesem Zug +3 ANG. Verhindere allen Schaden, der ihm in diesem Zug zugefügt werden würde.
36|Blutklaue|
37|Adlerauge|Schaue dir die obersten vier Karten deines Decks an. Lege eine davon in deine Hand und lege den Rest unter dein Deck.
38||*Wildheit*
39|Todgeweiht|Lege dies an einen gegnerischen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Verbündete, die du kontrollierst, haben +1 ANG, während sie den Charakter angreifen, an den dies angelegt ist.
40|Meister der Jagd|*Andauernd:* Begleiter, die du kontrollierst, haben +2 / +2.
41|Mehrfachschuss|Dein Held fügt bis zu drei Helden und/oder Verbündeten deiner Wahl jeweils 2 Distanzschaden zu.
42||Dieser Verbündete kann deinen Helden beschützen.
43|Schnellfeuer|Wenn du in diesem Zug mit einer Distanzwaffe zuschlägst, kannst du (1) bezahlen. Falls du dies tust, mache diese Waffe und deinen Helden bereit.
44|Gieriger Biss|Ein Verbündeter deiner Wahl hat in diesem Zug +3 ANG. Ein Verbündeter deiner Wahl hat in diesem Zug -3 ANG.
45||{a} >> Verbündete, die du kontrollierst, haben in diesem Zug +2 ANG, während sie angreifen.
46|Humanoide aufspüren|*Andauernd:* Schaue dir am Beginn deines Zuges die oberste Karte deines Decks an. Du kannst sie unter dein Deck legen.
47|Arkane Intelligenz|Lege dies an einen Helden deiner Wahl an, und sein Beherrscher zieht eine Karte.¶*Andauernd:* Die maximale Handgröße des Beherrschers des Helden, an den dies angelegt ist, erhöht sich um drei.
48|Blinzeln|Ziehe eine Karte. Falls dein Held verteidigt, entferne alle Angreifer aus dem Kampf.
49|Hirnfrost|Spieler können in diesem Zug keine Karten ziehen.
50|Kälteeinbruch|*Frost-Held erforderlich*¶Entferne diese Fähigkeit aus dem Spiel. Lege bis zu X Frost-Fähigkeiten mit verschiedenen Namen aus deinem Friedhof in deine Hand.
51|Gegenzauber|Unterbrich eine Fähigkeit deiner Wahl.
52|Feuerschlag|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 Feuerschaden zu.
53|Feuerball|Lege dies an einen Helden oder Verbündeten deiner Wahl an, und dein Held fügt ihm 4 Feuerschaden zu.¶*Andauernd:* Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 1 Feuerschaden zu.
54|Flammenstoß|Dein Held fügt jedem gegnerischen Helden und Verbündeten 3 Feuerschaden zu.
55|Frostnova|Dein Held fügt jedem gegnerischen Helden und Verbündeten 1 Frostschaden zu. Ein Charakter, dem auf diese Weise Schaden zugefügt wird, kann in diesem Zug nicht angreifen.
56|Frostblitz|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 3 Frostschaden zu. Ein Charakter, dem auf diese Weise Schaden zugefügt wird, kann in diesem Zug nicht angreifen.
57|Manaachat|*Andauernd:* (1), zerstöre diese Fähigkeit >> Ziehe zwei Karten.
58|Verwandlung|Lege dies an einen Verbündeten deiner Wahl an.¶*Andauernd:* Der Verbündete, an den dies angelegt ist, kann nicht angreifen oder beschützen, verliert alle Kräfte, kann keine Kräfte haben und ist zusätzlich ein Schaf.
59|Pyroschlag|*Feuer-Held erforderlich*¶Lege dies an einen Helden oder Verbündeten deiner Wahl an, und dein Held fügt ihm 6 Feuerschaden zu.¶*Andauernd:* Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 2 Feuerschaden zu.
60|Griff des Winters|*Andauernd:* Gegnerische Verbündete können Helden oder Verbündete, die du kontrollierst, nur angreifen, falls ihr Beherrscher für jeden Angreifer (1) bezahlt.
61|Welt in Flammen|*Andauernd:* Falls dein Held Feuerschaden zufügen würde, fügt er stattdessen doppelt so viel zu.
62|Segen der Macht|Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Der Charakter, an den dies angelegt ist, hat +1 ANG, während er angreift.
63|Segen des Schutzes|Lege dies an einen Helden oder Verbündeten deiner Wahl an, den du kontrollierst.¶*Andauernd:* Verhindere allen Schaden, der dem Charakter, an den dies angelegt ist, oder von ihm zugefügt werden würde. Zerstöre diese Fähigkeit am Ende des Zuges.
64|Segen der Weisheit|Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Der Charakter, an den dies angelegt ist, hat „{a} >> Ziehe eine Karte.“
65|Reinigung des Glaubens|Zerstöre beliebig viele Fähigkeiten, die an einen freundlichen Helden oder Verbündeten deiner Wahl angelegt sind.
66|Aura der Hingabe|*Andauernd:* Falls einem Helden oder Verbündeten, den du kontrollierst, Schaden zugefügt werden würde, verhindere 1 dieses Schadens.
67|Gottesschild|Zerstöre beliebig viele Fähigkeiten, die an deinen Helden angelegt sind. Verhindere allen Schaden, der deinem Helden in diesem Zug zugefügt werden würde. Dein Held kann in diesem Zug von Gegnern nicht als Ziel gewählt werden.
68|Hammer der Gerechtigkeit|Erschöpfe einen Helden oder Verbündeten deiner Wahl. Er kann im nächsten Bereitmach-Schritt seines Beherrschers nicht bereit gemacht werden. Ziehe eine Karte.
69|Heiliges Licht|Dein Held heilt 5 Schaden von einem Helden oder Verbündeten deiner Wahl. Ziehe eine Karte.
70|Heiliger Schild|*Schutz-Held erforderlich*¶Verhindere die nächsten 5 Schaden, die deinem Helden in diesem Zug von einem Helden oder Verbündeten deiner Wahl zugefügt werden würden. Wenn auf diese Weise Schaden verhindert wird, fügt dein Held diesem Charakter so viel Heiligschaden zu.
71|Aura der Vergeltung|*Andauernd:* Wenn einem Helden oder Verbündeten, den du kontrollierst, Kampfschaden zugefügt wird, fügt er der Quelle dieses Kampfschadens 1 Heiligschaden zu.
72|Heilige Pflicht|*Andauernd:* Dein Held hat *Beschützer*. Wenn dein Held beschützt, heilt er 1 Schaden von sich selbst.
73|Siegel des Lichts|*Andauernd:* Wenn dein Held mit einer Waffe Kampfschaden zufügt, heilt er 2 Schaden von sich selbst.¶(1), zerstöre diese Fähigkeit >> Dein Held heilt 4 Schaden von sich selbst.
74|Siegel der Weisheit|*Andauernd:* Wenn dein Held mit einer Waffe Kampfschaden zufügt, ziehe eine Karte.¶(1), zerstöre diese Fähigkeit >> Ziehe eine Karte.
75|Vom Licht berührt|Dein Held heilt 1 Schaden von einem Helden oder Verbündeten deiner Wahl. Ziehe eine Karte.
76|Züchtigung|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 nicht verhinderbaren Heiligschaden zu.
77|Magiebannung|Zerstöre eine Fähigkeit deiner Wahl.
78|Blitzheilung|Dein Held heilt 4 Schaden von einem Helden oder Verbündeten deiner Wahl.
79|Heilen|Dein Held heilt 7 Schaden von einem Helden oder Verbündeten deiner Wahl.
80|Gedankenschlag|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 Schattenschaden zu. Sein Beherrscher wirft für jeden auf diese Weise zugefügten Schaden eine Karte ab.
81|Gedankenkontrolle|Lege dies an einen Verbündeten deiner Wahl mit Kosten X an.¶*Andauernd:* Du kontrollierst den Verbündeten, an den dies angelegt ist. Wenn du eine Karte ausspielst, zerstöre diese Fähigkeit.
82|Gedankenstachel|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 1 Schattenschaden zu. Sein Beherrscher wirft für jeden auf diese Weise zugefügten Schaden eine Karte ab.
83|Machtwort: Seelenstärke|Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Der Charakter, an den dies angelegt ist, hat +5 Gesundheit.
84|Gebet der Heilung|Dein Held heilt 3 Schaden von jedem Helden und Verbündeten, den du kontrollierst.
85|Psychischer Schrei|Jeder Gegner bringt drei Verbündete, die er kontrolliert, in die Hand ihrer Besitzer.
86|Auferstehung|Lege einen Verbündeten deiner Wahl aus deinem Friedhof ins Spiel, falls seine Kosten kleiner oder gleich der Anzahl der Ressourcen sind, die du kontrollierst.
87|Schattenwort: Schmerz|Lege dies an einen Helden oder Verbündeten deiner Wahl an, und sein Beherrscher wirft eine Karte ab.¶*Andauernd:* Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 1 Schattenschaden zu.
88|Schattengestalt|*Schatten-Held erforderlich*¶*Andauernd:* Falls dein Held Schattenschaden zufügen würde, fügt er stattdessen so viel Schaden +1 zu. Wenn du eine Heilig-Fähigkeit ausspielst, zerstöre diese Fähigkeit.
89|Göttliche Pein|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 4 nicht verhinderbaren Heiligschaden zu.
90|Spirituelle Heilung|*Heilig-Held erforderlich*¶*Andauernd:* Wenn du eine Heilig-Fähigkeit ausspielst, heilt dein Held 2 Schaden von einem Helden oder Verbündeten deiner Wahl.
91|Meucheln|Dein Held fügt einem erschöpften Helden oder Verbündeten deiner Wahl Nahkampfschaden in Höhe von 3 plus dem ANG eines Dolches zu, den du kontrollierst.
92|Kaltblütigkeit|*Meucheln-Held erforderlich*¶Ziehe eine Karte. Wenn dein Held in diesem Zug einem Verbündeten Schaden zufügt, zerstöre diesen Verbündeten.
93|Gnadenstoß|Zerstöre einen erschöpften Verbündeten deiner Wahl.
94|Verkrüppelndes Gift|Lege dies an einen Helden oder Verbündeten deiner Wahl an, dem dein Held in diesem Zug Kampfschaden zugefügt hat.¶*Andauernd:* Erschöpfe am Beginn jedes Zuges den Charakter, an den dies angelegt ist, außer sein Beherrscher bezahlt (3).
95|Tödliches Gift|Lege dies an einen Helden oder Verbündeten deiner Wahl an, dem dein Held in diesem Zug Kampfschaden zugefügt hat.¶*Andauernd:* Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 2 Naturschaden zu.
96|Zerlegen|Zerstöre eine Ausrüstung deiner Wahl.
97|Ausweiden|*Finishing-Move* _(Entferne X Combos in deinem Friedhof aus dem Spiel, um dies auszuspielen, wobei X 5 oder weniger ist.)_¶Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2+X Nahkampfschaden zu.
98|Rüstung schwächen|*Finishing-Move* _(Entferne X Combos in deinem Friedhof aus dem Spiel, um dies auszuspielen, wobei X 5 oder weniger ist.)_¶Zerstöre X Rüstungen deiner Wahl.
99|Solarplexus|Erschöpfe einen Helden oder Verbündeten deiner Wahl. Er kann im nächsten Bereitmach-Schritt seines Beherrschers nicht bereit gemacht werden.
100|Lobotomisieren|Zerstöre eine Ressource deiner Wahl. Falls dein Held *Verstohlenheit* hat, lege die oberste Karte deines Decks verdeckt und erschöpft in deine Ressourcenreihe.
101|Konzentration|*Täuschung-Held erforderlich*¶Durchsuche dein Deck nach bis zu zwei Combos, zeige sie vor und lege sie in deine Hand.
102|Finsterer Stoß|Dein Held fügt einem Helden oder Verbündeten deiner Wahl Nahkampfschaden in Höhe von 1 plus dem ANG einer Nahkampfwaffe zu, die du kontrollierst.
103|Verstohlenheit|*Andauernd:* Dein Held hat *Verstohlenheit*. _(Vor ihm kann nicht beschützt werden.)_ Wenn dein Held Schaden zufügt, zerstöre diese Fähigkeit.¶Wenn diese Fähigkeit zerstört wird, kannst du (2) bezahlen. Falls du dies tust, legt ihr Besitzer sie am Ende des nächsten Zuges aus seinem Friedhof in seine Hand.
104|Schleier der Nacht|Dein Held kann in diesem Zug von Gegnern nicht als Ziel gewählt werden.¶*Andauernd:* Dein Held hat *Verstohlenheit*. _(Vor ihm kann nicht beschützt werden.)_ Wenn dein Held Schaden zufügt, zerstöre diese Fähigkeit.
105|Auflauern|Erschöpfe einen Verbündeten deiner Wahl. Falls dein Held *Verstohlenheit* hat, fügt er diesem Verbündeten Nahkampfschaden in Höhe der Gesundheit dieses Verbündeten zu.
106|Kettenblitzschlag|Wähle bis zu drei Helden und/oder Verbündete als Ziele. Dein Held fügt ihnen der Reihe nach 3, 2 und 1 Naturschaden zu.
107|Totem der Erdbindung|*Andauernd:* Gegnerische Verbündete können im Bereitmach-Schritt ihrer Beherrscher nicht bereit gemacht werden.¶_(Totems sind im Spiel auch Verbündete und können nicht angreifen.)_
108|Elementarfokus|*Elementar-Held erforderlich*¶*Andauernd:* Du bezahlst (1) weniger, um Elementar-Fähigkeiten auszuspielen, mindestens jedoch (1).
109|Frostschock|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 Frostschaden zu. Ein Charakter, dem auf diese Weise Schaden zugefügt wird, kann in diesem Zug nicht angreifen oder beschützen.
110|Geisterwolf|*Andauernd:* Erschöpfe deinen Helden >> Falls dein Held verteidigt, entferne alle angreifenden Verbündeten aus dem Kampf.
111|Totem des heilenden Flusses|*Andauernd:* Am Beginn jedes Zuges heilt diese Fähigkeit 1 Schaden von jedem Helden und Verbündeten, den du kontrollierst.
112|Welle der Heilung|Dein Held heilt 8 Schaden von einem Helden oder Verbündeten deiner Wahl.
113|Blitzschlag|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 4 Naturschaden zu.
114|Reinigen|Zerstöre eine Fähigkeit deiner Wahl, falls sie nicht an einen freundlichen Helden oder Verbündeten angelegt ist.
115|Waffe des Felsbeißers|Lege dies an eine Nahkampfwaffe an, die du kontrollierst.¶*Andauernd:* Die Waffe, an die dies angelegt ist, hat +2 ANG. Dein Held hat *Beschützer*.
116|Totem der Verbrennung|*Andauernd:* Am Beginn jedes Zuges fügt diese Fähigkeit einem Helden oder Verbündeten deiner Wahl 1 Feuerschaden zu.¶_(Totems sind im Spiel auch Verbündete und können nicht angreifen.)_
117|Ruf der Totems|Wähle eins oder mehrere: Falls du ein Lufttotem kontrollierst, mache deinen Helden und eine Nahkampfwaffe, die du kontrollierst, bereit; oder falls du ein Erdtotem kontrollierst, haben Verbündete, die du kontrollierst, in diesem Zug +1 ANG; oder falls du ein Feuertotem kontrollierst, fügt dein Held einem Helden oder Verbündeten deiner Wahl 2 Feuerschaden zu; oder falls du ein Wassertotem kontrollierst, ziehe zwei Karten.
118|Totem des Windzorns|*Andauernd:* Wenn ein Held oder Verbündeter, den du kontrollierst, zum ersten Mal in jedem Zug angreift, kannst du (1) bezahlen. Falls du dies tust, mache diesen Charakter bereit.¶_(Totems sind im Spiel auch Verbündete und können nicht angreifen.)_
119|Waffe des Windzorns|Lege dies an eine Nahkampfwaffe an, die du kontrollierst.¶*Andauernd:* Wenn du zum ersten Mal in jedem Zug mit der Waffe zuschlägst, an die dies angelegt ist, kannst du (1) bezahlen. Falls du dies tust, mache diese Waffe und deinen Helden bereit.
120|Verderbnis|Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 1 Schattenschaden zu. Wenn dieser Charakter zerstört wird, wirft sein Beherrscher eine Karte ab.
121|Fluch der Pein|Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Lege am Beginn deines Zuges eine Pein-Marke hierauf, dann fügt dein Held dem Charakter, an den dies angelegt ist, für jede Pein-Marke 1 Schattenschaden zu.
122|Dunkler Pakt|*Gebrechen-Held erforderlich*¶Zerstöre als zusätzliche Ausspielkosten einen Begleiter, den du kontrollierst. Ziehe X Karten, wobei X die Kosten des zerstörten Begleiters sind.
123|Furcht|Bringe einen gegnerischen Verbündeten deiner Wahl in die Hand seines Besitzers.
124|Verbotenes Wissen|Entferne dein Deck aus dem Spiel.¶*Andauernd:* Falls du eine Karte ziehen würdest, wähle stattdessen eine auf diese Weise entfernte Karte und lege sie in deine Hand.
125||*Unangreifbar*¶(1), {a} >> Dieser Verbündete fügt einem Helden oder Verbündeten deiner Wahl 1 Feuerschaden zu.
126||Du kannst dich entscheiden, diesen Verbündeten in deinem Bereitmach-Schritt nicht bereit zu machen.¶{a} >> Solange dieser Verbündete erschöpft bleibt, kontrollierst du einen Verbündeten deiner Wahl.
127|Höllenbestie|Am Beginn deines Zuges erhält ein Gegner deiner Wahl die Kontrolle über diesen Verbündeten, außer du wirfst eine Karte ab.¶Am Ende deines Zuges fügt dieser Verbündete jedem gegnerischen Helden und Verbündeten 1 Feuerschaden zu.
128|Aderlass|Lege als zusätzliche Ausspielkosten 2 Schaden auf deinen Helden. Ziehe zwei Karten.
129|Feuerregen|*Andauernd:* Zerstöre diese Fähigkeit am Beginn deines Zuges, außer du bezahlst (4). Am Ende deines Zuges fügt dein Held jedem gegnerischen Helden und Verbündeten 1 Feuerschaden zu.
130||Gegnerische Helden und Verbündete können nur diesen Verbündeten angreifen, falls möglich.
131|Das Band durchtrennen|Zerstöre als zusätzliche Ausspielkosten einen Verbündeten, den du kontrollierst. Zerstöre einen Verbündeten deiner Wahl.
132|Schattenblitz|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 3 Schattenschaden zu. Wenn dieser Charakter in diesem Zug zerstört wird, wirft sein Beherrscher eine Karte ab.
133|Seelenverbindung|*Dämonologie-Held erforderlich*¶*Andauernd:* Lege 1 Schaden auf einen Verbündeten, den du kontrollierst >> Verhindere den nächsten 1 Schaden, der deinem Helden in diesem Zug zugefügt werden würde.
134|Essenz stehlen|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 Schattenschaden zu und heilt für jeden auf diese Weise zugefügten Schaden 1 Schaden von sich selbst.
135|Schlachtruf|*Andauernd:* Verbündete, die du kontrollierst, haben +1 ANG.
136|Berserkerhaltung|*Andauernd:* Falls dein Held Schaden zufügen würde, fügt er stattdessen so viel Schaden +1 zu. Falls deinem Helden Schaden zugefügt werden würde, wird ihm stattdessen so viel Schaden +1 zugefügt.
137|Sturmangriff|Erschöpfe einen Helden oder Verbündeten deiner Wahl. Ziehe eine Karte.
138|Spalten|Dein Held fügt bis zu zwei Verbündeten deiner Wahl jeweils X Nahkampfschaden zu, wobei X 1 plus dem ANG einer Nahkampfwaffe ist, die du kontrollierst.
139|Verteidigungshaltung|*Andauernd:* Dein Held hat *Beschützer*. Falls dein Held Schaden zufügen würde, verhindere 1 dieses Schadens. Falls deinem Helden Schaden zugefügt werden würde, verhindere 1 dieses Schadens.
140|Demoralisierender Ruf|*Andauernd:* Gegnerische Verbündete haben -1 ANG.
141|Hinrichten|Zerstöre einen Verbündeten deiner Wahl mit Schaden auf sich.
142|Heldenhafter Stoß|Waffen, die du kontrollierst, haben in diesem Zug +3 ANG.
143|Letztes Gefecht|*Schutz-Held erforderlich*¶*Andauernd:* Dein Held hat +20 Gesundheit. Zerstöre diese Fähigkeit am Beginn deines Zuges, außer du wirfst zwei Karten ab.
144|Spöttischer Schlag|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 1 Nahkampfschaden zu. In diesem Zug muss dieser Charakter angreifen, falls möglich, und kann nur deinen Helden angreifen, falls möglich.
145|Tödlicher Stoß|*Waffen-Held erforderlich*¶Dein Held fügt einem Helden oder Verbündeten deiner Wahl Nahkampfschaden in Höhe von 1 plus dem ANG einer Nahkampfwaffe zu, die du kontrollierst. Dieser Charakter kann in diesem Zug nicht geheilt werden.
146|Verwunden|Lege dies an einen Helden oder Verbündeten deiner Wahl an.¶*Andauernd:* Am Beginn deines Zuges fügt dein Held dem Charakter, an den dies angelegt ist, 1 Nahkampfschaden zu.
147|Schildhieb|Du kannst einen Schild erschöpfen, den du kontrollierst, anstatt die Kosten dieser Fähigkeit zu bezahlen.¶Dein Held fügt einem Helden oder Verbündeten deiner Wahl 1 Nahkampfschaden zu. Falls du einen Helden als Ziel gewählt hast, kannst du eine Fähigkeit unterbrechen, die sein Beherrscher ausgespielt hat.
148|Standhafter Beschützer|*Andauernd:* Dein Held hat *Beschützer*.
149|Rüstung zerreißen|Zerstöre eine Rüstung deiner Wahl.
150|Gesicht zerschmettern|Ein Verbündeter deiner Wahl hat in diesem Zug „{a} >> Zerstöre einen Verbündeten deiner Wahl.“
151|Aus den Schatten|*Andauernd:* Alle Verbündeten sind *unangreifbar*.
152|Herumschleichen|Ein Verbündeter deiner Wahl ist in diesem Zug *unangreifbar*. _(Er kann nicht angegriffen werden.)_
153|Ins Getümmel|Ein Verbündeter deiner Wahl, den du kontrollierst, hat in diesem Zug *Wildheit*. _(Er kann sofort angreifen.)_
154|Kampfeslust|*Andauernd:* Alle Verbündeten haben *Wildheit*.
155|Aufspießen|Bestimme einen Verbündeten, den du kontrollierst. Er fügt einem Verbündeten deiner Wahl Nahkampfschaden in Höhe seines ANG zu.
156|Wegbrennen|Zerstöre eine Fähigkeit deiner Wahl.
157|Ruf den Geist|Lege einen Verbündeten deiner Wahl aus deinem Friedhof in deine Hand.
158|Überrumpelt|Ein Held oder Verbündeter deiner Wahl hat in diesem Zug -2 ANG.
159|Erschöpfung|Erschöpfe einen Verbündeten deiner Wahl.
160|Zurückfallen|Bringe einen Verbündeten deiner Wahl, den du kontrollierst, in die Hand seines Besitzers.
161|Wachdienst|Lege dies an einen Verbündeten deiner Wahl an.¶*Andauernd:* Der Verbündete, an den dies angelegt ist, hat *Beschützer*.
162|Lust auf ein Bier?|Lege dies an einen Verbündeten deiner Wahl an.¶*Andauernd:* Der Verbündete, an den dies angelegt ist, kann nicht angreifen.
163|Auf der Lauer|Ein Verbündeter deiner Wahl hat in diesem Zug +1 ANG. Ein Verbündeter deiner Wahl hat in diesem Zug -1 ANG.
164|Auf die Beine|Spiele diese Fähigkeit nur im Zug eines Gegners.¶Mache einen Verbündeten deiner Wahl, den du kontrollierst, bereit. Er hat in diesem Zug *Beschützer*.
165|Schneller Stoß|Dein Held fügt einem Helden oder Verbündeten deiner Wahl 2 Nahkampfschaden zu.
166|Truppen sammeln|Verbündete, die du kontrollierst, haben in diesem Zug +1 ANG.
167|Mit der Herausforderung wachsen|Lege dies an deinen Helden an und entferne allen Schaden von ihm. Ziehe Karten, bis du deine maximale Handgröße erreichst.¶*Andauernd:* Der Held, an den dies angelegt ist, hat +10 Gesundheit.
168|Zerschmetternder Schlag|Zerstöre eine Ausrüstung deiner Wahl.
169|Geistheiler|*Andauernd:* Am Ende des Zuges jedes Spielers kann dieser Spieler einen Verbündeten aus seinem Friedhof mit Schaden in Höhe von dessen Gesundheit -1 ins Spiel legen.
170|Plötzliche Wende|Ein Verbündeter deiner Wahl hat in diesem Zug +4 ANG, während er verteidigt.
171|Bezwingen|Zerstöre einen Verbündeten deiner Wahl.
172|Zurückziehen|Bringe einen Verbündeten deiner Wahl in die Hand seines Besitzers.
173|Akolythin Demia|In deinem Zug: (1), lege 1 Schaden auf diesen Verbündeten >> Dieser Verbündete fügt einem Helden oder Verbündeten deiner Wahl 1 Schattenschaden zu.
174|Adept Breton|(3), {a} >> Dieser Verbündete fügt jedem gegnerischen Helden und Verbündeten 1 Arkanschaden zu.
175||
176|Lehrling Teep|*Unangreifbar* _(Dieser Verbündete kann nicht angegriffen werden.)_
177||{a}, entferne drei Verbündete in deinem Friedhof aus dem Spiel >> Zerstöre einen Verbündeten deiner Wahl.
178||{a}, zerstöre einen Verbündeten, den du kontrollierst >> Ziehe eine Karte.
179|Braxiss der Schläfer|*Unangreifbar* _(Dieser Verbündete kann nicht angegriffen werden.)_
180|Verrückter Igvand|*Beschützer*
181||*Beschützer*¶Wenn ein gegnerischer Held oder Verbündeter angreift, mache diesen Verbündeten bereit.
182|Dorric der Märtyrer|(1), zerstöre diesen Verbündeten >> Dieser Verbündete heilt allen Schaden von einem Verbündeten deiner Wahl.
183||{a} >> Dieser Verbündete heilt 3 Schaden von einem Helden oder Verbündeten deiner Wahl.
184|Galahandra, Hüterin des Stillen Hains|*Unangreifbar*¶(1), {a} >> Erschöpfe einen Verbündeten deiner Wahl.
185||{a} >> Mache deinen Helden und eine Waffe, die du kontrollierst, bereit.
186||Gegner können in deinem Zug nicht mit Waffen zuschlagen.
187|Hannah die Unaufhaltsame|Gegnerische Helden und Verbündete können nicht beschützen.
188|Wachen von Eisenschmiede|Dieser Verbündete hat +1 Gesundheit für jeden anderen Verbündeten namens Wachen von Eisenschmiede, den du kontrollierst.
189||Dieser Verbündete hat +2 / +2, solange du vier oder mehr Verbündete kontrollierst.
190||{a}, lege 1 Schaden auf diesen Verbündeten >> Ziehe eine Karte.
191|König Magni Bronzebart|Lege am Ende jedes Zuges einen Allianz-Zwerg-Krieger-Verbündeter-Spielstein mit 1 Nahkampf-ANG / 1 Gesundheit ins Spiel.¶Zwerge, die du kontrollierst, haben *Beschützer*.
192||
193||(2), zerstöre diesen Verbündeten >> Bringe eine Fähigkeit deiner Wahl in die Hand ihres Besitzers.
194||{a} >> Dieser Verbündete heilt 1 Schaden von jedem Helden und Verbündeten, den du kontrollierst.
195|Lady Jaina Prachtmeer|Gegnerische Verbündete können nicht angreifen.
196||(2), {a} >> Zerstöre eine Fähigkeit deiner Wahl.
197||*Unangreifbar* _(Dieser Verbündete kann nicht angegriffen werden.)_
198||Wenn dieser Verbündete das Spiel betritt, erschöpfe alle anderen Verbündeten, die du kontrollierst. Sie können in deinem nächsten Bereitmach-Schritt nicht bereit gemacht werden.¶Sage „Leeeerooooy Jenkins!“ >> Dieser Verbündete hat in diesem Zug *Wildheit*.
199||{a} >> Zerstöre einen erschöpften Verbündeten deiner Wahl.
200||Wenn dieser Verbündete das Spiel betritt, ziehe eine Karte.
201|Lord Grayson Schattenbruch|*Beschützer*¶Wenn dieser Verbündete erschöpft wird, heilt er 2 Schaden von einem Helden oder Verbündeten deiner Wahl.
202|Hüter des Wissens Darian|(X), {a} >> Ein Spieler deiner Wahl legt die obersten X Karten seines Decks auf seinen Friedhof.
203|Lt. Commander Dudefella|(1), {a} >> Dieser Verbündete fügt einem Helden oder Verbündeten deiner Wahl 1 Frostschaden zu. Ein Charakter, dem auf diese Weise Schaden zugefügt wird, kann in diesem Zug nicht angreifen.
204||Wenn dieser Verbündete verteidigt, heilt er 2 Schaden von sich selbst.
205||{a} >> Lege einen Verbündeten deiner Wahl aus deinem Friedhof in deine Hand.
206||(5), {a} >> Dieser Verbündete fügt einem Helden oder Verbündeten deiner Wahl 5 Feuerschaden zu.
207||{a}, zerstöre einen Verbündeten, den du kontrollierst >> Dieser Verbündete fügt einem Helden oder Verbündeten deiner Wahl X Schattenschaden zu, wobei X des ANG des zerstörten Verbündeten war.
208|Milo der Gnadenlose|{a} >> Erschöpfe eine Rüstung deiner Wahl.
209||(1), zerstöre diesen Verbündeten >> Zerstöre eine Rüstung oder Waffe deiner Wahl.
210||Andere Verbündete, die du kontrollierst, haben +1 Gesundheit.
211||(1), {a} >> Du kannst eine Karte von deiner Hand verdeckt und erschöpft in deine Ressourcenreihe legen.
212||*Beschützer*¶Wenn dieser Verbündete das Spiel betritt, ziehe eine Karte.
213||Wenn dieser Verbündete einem verteidigenden Helden Kampfschaden zufügt, ziehe eine Karte.
214||*Unangreifbar*¶{a} >> Ein Held oder Verbündeter deiner Wahl hat in diesem Zug +2 ANG, während er angreift.
215|Wachposten Gwynn|Dein Held ist *unangreifbar*.
216||*Unangreifbar*¶(X), {a} >> Dieser Verbündete heilt X Schaden von einem Helden oder Verbündeten deiner Wahl.
217||*Unangreifbar* _(Dieser Verbündete kann nicht angegriffen werden.)_
218||Wenn dieser Verbündete das Spiel betritt, heilt er 3 Schaden von jedem Helden und Verbündeten, den du kontrollierst.
219|Fährtenleser Gallen|Dieser Verbündete hat +1 ANG für jeden Verbündeten, den du kontrollierst.
220||Dein Held hat *Beschützer*.
221||*Beschützer*
222|Aufseherin Tonarin|*Unangreifbar*, *Beschützer*
223||Wenn eine Spinne, die du kontrollierst, einem Verbündeten Kampfschaden zufügt, zerstöre diesen Verbündeten.¶(3) >> Lege einen einzigartigen Spinnen-Verbündeter-Spielstein namens Charlotte mit 1 Nahkampf-ANG / 1 Gesundheit ins Spiel.
224||*Beschützer*¶(3), {a} >> Zerstöre einen untoten Verbündeten deiner Wahl.
225||Wenn dieser Verbündete zerstört wird, fügt er jedem gegnerischen Helden und Verbündeten 1 Feuerschaden zu.
226||Dieser Verbündete hat +3 ANG, während er einen erschöpften Helden oder Verbündeten angreift.
227|Barak der Entehrte|Wenn dieser Verbündete das Spiel betritt, wählt jeder Spieler geheim eine Zahl. Der Spieler, der die höchste Zahl wählt, erhält die Kontrolle über diesen Verbündeten, und du legst so viel Schaden auf den Helden dieses Spielers. Bei einem Gleichstand bestimmst du das Ergebnis.
228||
229||Zerstöre einen Verbündeten, den du kontrollierst >> Zerstöre eine Fähigkeit deiner Wahl.
230|Blutwache Mal'wani|Dieser Verbündete hat +1 ANG für jeden Schaden auf ihm.
231||Wenn dieser Verbündete einem beschädigten Verbündeten Kampfschaden zufügt, zerstöre diesen Verbündeten.
232|Beichtmutter Mildred|(2), zerstöre diesen Verbündeten >> Zerstöre eine Fähigkeit deiner Wahl.
233|Dunkle Klerikerin Jocasta|Wenn dieser Verbündete das Spiel betritt, kannst du einen Verbündeten deiner Wahl aus deinem Friedhof in deine Hand legen.
234|Diakonin Johanna|Einmal pro Zug: (2) >> Dieser Verbündete heilt 2 Schaden von einem Helden oder Verbündeten deiner Wahl.
235|Urahne Moorf|Einmal pro Zug: (1) >> Ein Verbündeter deiner Wahl hat in diesem Zug +2 ANG.
236||*Beschützer*¶Am Beginn jedes Zuges heilt dieser Verbündete 1 Schaden von sich selbst.
237||(1), entferne diesen Verbündeten aus dem Spiel >> Spieler können in diesem Zug keine Karten ziehen.
238||Wenn dieser Verbündete angreift, kannst du eine Rüstung deiner Wahl erschöpfen.
239|Gellrin von den Galgen|Entferne diesen Verbündeten aus dem Spiel >> Ein Spieler deiner Wahl verdeckt eine Quest, die er kontrolliert.
240|Wächter Steelhorn|*Beschützer*¶Dieser Verbündete kann nicht angreifen.
241||Dieser Verbündete hat +3 / +3, solange er der einzige Verbündete ist, den du kontrollierst.
242|Hierophant Caydiem|(3) >> Dieser Verbündete fügt einem Helden oder Verbündeten deiner Wahl 1 Naturschaden zu und heilt 1 Schaden von einem zweiten Helden oder Verbündeten deiner Wahl.
243||Wenn dieser Verbündete das Spiel betritt, kannst du eine Rüstung deiner Wahl zerstören.
244||(3) >> Ein Held oder Verbündeter deiner Wahl kann in diesem Zug nicht beschützen.
245||(7), entferne diesen Verbündeten aus dem Spiel >> Die Spieler legen alle Verbündeten aus ihren Friedhöfen ins Spiel.
246|Kagra von den Kreuzwegen|*Wildheit* _(Dieser Verbündete kann sofort angreifen.)_
247||Wenn dieser Verbündete das Spiel betritt, kannst du einen Verbündeten deiner Wahl in die Hand seines Besitzers bringen.
248||*Beschützer*¶Am Beginn deines Zuges heilt dieser Verbündete 1 Schaden von sich selbst.
249||*Beschützer*¶Mache diesen Verbündeten am Ende deines Zuges bereit.
250||Wenn dieser Verbündete zerstört wird, kannst du ihn aus dem Friedhof seines Besitzers in dessen Hand bringen.
251|Mias der Faulige|Wenn dieser Verbündete das Spiel betritt, wirft ein Spieler deiner Wahl eine Karte ab.
252||*Wildheit* _(Dieser Verbündete kann sofort angreifen.)_
253||*Beschützer*¶(1) >> Entferne einen Verbündeten deiner Wahl in einem Friedhof aus dem Spiel. Falls du dies tust, heilt dieser Verbündete 1 Schaden von sich selbst.
254|Grunzer von Orgrimmar|Dieser Verbündete hat +1 ANG für jeden anderen Verbündeten namens Grunzer von Orgrimmar, den du kontrollierst.
255|Panax der Labile|(X), zerstöre diesen Verbündeten >> Dieser Verbündete fügt jedem Verbündeten X Arkanschaden zu.
256||Andere Verbündete, die du kontrollierst, haben -1 Gesundheit.
257||Wenn dieser Verbündete das Spiel betritt, mache deinen Helden und eine Waffe, die du kontrollierst, bereit.
258||Wenn dieser Verbündete einem verteidigenden Helden Kampfschaden zufügt, wirft der Beherrscher dieses Helden eine Karte ab.
259|Skorn, Herrin des Schattens|Wenn einem Verbündeten Schaden zugefügt wird, fügt dieser Verbündete einem Helden deiner Wahl in der Gruppe jenes Verbündeten so viel Schattenschaden zu.
260||Wenn dieser Verbündete das Spiel betritt, fügt er einem Helden oder Verbündeten deiner Wahl 1 Distanzschaden zu.
261||Dieser Verbündete hat +1 / +1 für jede verdeckte Ressource, die du kontrollierst.
262||
263||Dein Held kann nicht zerstört werden.
264||*Wildheit* _(Dieser Verbündete kann sofort angreifen.)_
265||Wenn dieser Verbündete zerstört wird, fügt er einem Helden deiner Wahl für jede Karte in der Hand seines Beherrschers 1 Arkanschaden zu.
266||Wenn dieser Verbündete angreift, kannst du einen Helden oder Verbündeten deiner Wahl erschöpfen.
267|Kriegshäuptling Thrall|Andere Horde-Verbündete, die du kontrollierst, haben +3 / +3.
268|Kriegsherr Goretooth|Orcs, die du kontrollierst, haben *Wildheit*.
269|Behüter Mal'wi|Wenn ein gegnerischer Verbündeter das Spiel betritt, fügt dieser Verbündete ihm 1 Distanzschaden zu.
270||Am Beginn deines Zuges heilt dieser Verbündete 1 Schaden von jedem Helden und Verbündeten, den du kontrollierst.
271|Windseher Tarus|Wenn dieser Verbündete zum ersten Mal in jedem Zug angreift, kannst du (1) bezahlen. Falls du dies tust, mache ihn bereit.
272||(1), lege 1 Schaden auf diesen Verbündeten >> Bringe einen Verbündeten deiner Wahl in die Hand seines Besitzers.
273||Dieser Verbündete hat +1 ANG für jeden Schaden auf ihm.
274||Verbündete, die du kontrollierst, haben +1 ANG, während sie angreifen.
275||Wenn dieser Verbündete das Spiel betritt, kannst du eine Rüstung oder Waffe deiner Wahl zerstören.
276||*Beschützer*¶Wenn dieser Verbündete einem Verbündeten Kampfschaden zufügt, mache ihn bereit.
277||{a}, entferne diesen Verbündeten aus dem Spiel >> Führe nach diesem Zug einen zusätzlichen Zug aus.
278||(1), {a}, wirf eine Karte ab >> Wirf eine Münze. Falls du den Wurf gewinnst, ziehe zwei Karten. Falls du den Wurf verlierst, kannst du (2) bezahlen, um erneut zu werfen.
279|Salzwasserschnappkiefer|(3) >> Verhindere allen Schaden, der diesem Verbündeten in diesem Zug zugefügt werden würde.
280|Donnerkopfhippogryph|Allianz-Held: *Unangreifbar*.¶Horde-Held: *Wildheit*.
281|Maske des schlechten Mojo|Am Beginn des Zuges jedes Spielers wirft dieser Spieler eine Karte ab.
282|Chromatischer Umhang|Falls dein Held mit einer Fähigkeit Schaden zufügen würde, fügt er stattdessen so viel Schaden +1 zu.
283|Brustplatte des Totschlägers|Waffen, die du kontrollierst, haben +2 ANG.
284|Teufelssaurierhose|Wenn dein Held einem Verbündeten Kampfschaden zufügt, zerstöre diesen Verbündeten.
285|Drakonischer Deflektor|Dein Held hat *Beschützer*.
286|Handschützer des Schwertmeisters|Du bezahlst (1) weniger, um mit Waffen zuzuschlagen.
287|Flammenauge|(1), erschöpfe deinen Helden >> Falls dein Held in diesem Zug Feuerschaden zugefügt hat, fügt er einem Helden oder Verbündeten deiner Wahl 1 Feuerschaden zu.
288|Auge von Rend|Waffen, die du kontrollierst, haben +1 ANG.
289|Uthers Gurt|(4), {a} >> Mache deinen Helden und eine Nahkampfwaffe, die du kontrollierst, bereit.
290|Golemschädelhelm|
291|Grünwelpenrüstung|Wenn ein angreifender Verbündeter deinem Helden Kampfschaden zufügt, kannst du (2) bezahlen. Falls du dies tust, bringe diesen Verbündeten in die Hand seines Besitzers.
292|Helm des Feuers|(5), erschöpfe deinen Helden >> Dein Held fügt einem Helden oder Verbündeten deiner Wahl 3 Feuerschaden zu.
293|Herods Schulterstück|Wenn diese Rüstung das Spiel betritt, kannst du dein Deck nach einer Waffe durchsuchen und sie vorzeigen. Falls du dies tust, mische dein Deck und lege diese Waffe obenauf.
294|Balg der Wildnis|Falls dein Held Schaden heilen würde, heilt er stattdessen so viel Schaden +1.
295|Hörner von Eranikus|Am Beginn deines Zuges kannst du (1) bezahlen. Falls du dies tust, ziehe eine Karte.
296|Unverwundbare Rüstung|Zerstöre zwei Ressourcen, die du kontrollierst >> Mache diese Rüstung bereit.
297|Löwenherzhelm|Schaden, den dein Held zufügen würde, ist nicht verhinderbar.
298|Mondstoffrobe|(2), {a}, erschöpfe deinen Helden >> Ziehe eine Karte.
299|Schädelflammenschild|Wenn dein Held verteidigt, fügt er jedem gegnerischen Helden und Verbündeten 1 Feuerschaden zu.
300|Stulpen der Festung|Waffen, die du kontrollierst, haben +1 ANG und können von Gegnern nicht als Ziel gewählt werden.
301|Echtsilberbrustplatte|Wenn dein Held verteidigt, heilt er 1 Schaden von sich selbst.
302|Mauer der Toten|Entferne einen Verbündeten in deinem Friedhof aus dem Spiel >> Lege eine Knochen-Marke hierauf.¶Diese Rüstung hat +1 VRT für jede Knochen-Marke.
303|Weißsträhnes Chapeau|Wenn diese Rüstung das Spiel betritt, kannst du eine Fähigkeit aus deinem Friedhof in deine Hand legen.
304|Barovs Dienerruf|(2), {a}, zerstöre diesen Gegenstand >> Lege drei Diener-Verbündeter-Spielsteine mit 1 Nahkampf-ANG / 1 Gesundheit, *Wildheit* und „Zerstöre diesen Verbündeten am Ende des Zuges.“ ins Spiel.
305|Ruhestein|(6), {a}, gib das Spiel auf >> Jeder Spieler bestimmt beliebig viele seiner Ausrüstungen, die er besitzt. Diese Ausrüstungen bleiben für das nächste Spiel im Spiel.
306|Lilienkranz|Am Beginn deines Zuges heilt dein Held 1 Schaden von sich selbst, falls du vier oder mehr Karten in der Hand hast.¶(1), zerstöre diesen Gegenstand >> Dein Held heilt für jede Karte in deiner Hand 1 Schaden von sich selbst.
307|Ring der Steinmetzbruderschaft|Dein Held hat +1 ANG, während er angreift.
308|Siegel des Myrmidonen|Dein Held hat +5 Gesundheit.
309|Noggenfogger-Elixier|Zerstöre diesen Gegenstand >> Bestimme einen Verbündeten, den du kontrollierst, und wirf einen Würfel.¶*1–2:* Dieser Verbündete kann in diesem Zug nicht zerstört werden.¶*3–4:* Mache diesen Verbündeten bereit.¶*5–6:* Dieser Verbündete kann in diesem Zug nicht angegriffen werden.
310|Pikkolo des Flammenfeuers|In deinem Zug: (1), {a} >> Erschöpfe alle Helden und Verbündeten.
311|Uralter Knochenbogen|Wenn du mit dieser Waffe zuschlägst, hat dein Held in diesem Kampf *Reichweite*. _(Verteidiger fügen ihm keinen Kampfschaden zu.)_
312|Annihilator|Kampfschaden, den dein Held mit dieser Waffe zufügen würde, ist nicht verhinderbar.
313|Arkanitschnitter|
314|Argentumkreuzfahrer|Am Beginn deines Zuges ziehen du und ein Gegner deiner Wahl jeweils eine Karte.
315|Barmans Schlitzer|Diese Waffe hat +2 ANG, während dein Held einen erschöpften Helden oder Verbündeten angreift.
316|Hirnhacker|Wenn dein Held mit dieser Waffe einem Helden Kampfschaden zufügt, wirft der Beherrscher dieses Helden eine Karte ab.
317|Die grausame Hand von Timmy|Wenn dein Held mit dieser Waffe einem Helden Kampfschaden zufügt, zerstört der Beherrscher dieses Helden eine Ressource, die er kontrolliert.
318|Schicksal|Wenn dein Held mit dieser Waffe Kampfschaden zufügt, lege eine Stärke-Marke hierauf.¶Diese Waffe hat +1 ANG für jede Stärke-Marke.
319|Zwergische Handkanone|Wenn du mit dieser Waffe zuschlägst, hat dein Held in diesem Kampf *Reichweite*. _(Verteidiger fügen ihm keinen Kampfschaden zu.)_¶(2) >> Diese Waffe hat in diesem Zug +1 ANG.
320|Fangzahn der Kristallspinne|Wenn dein Held einem Helden Kampfschaden zufügt, kann der Beherrscher dieses Helden in diesem Zug keine Karten ausspielen oder mit Waffen zuschlagen.
321|Flammenzorn|Wenn dein Held mit dieser Waffe Kampfschaden zufügt, fügt dein Held jedem gegnerischen Helden und Verbündeten 1 Feuerschaden zu.
322|Gabe der Elfenmagier|(2), {a}, erschöpfe deinen Helden >> Schaue dir die oberste Karte deines Decks an. Falls es eine Fähigkeit ist, kannst du sie vorzeigen und in deine Hand legen.
323|Der Hammer der Anmut|(1), {a}, erschöpfe deinen Helden >> Dein Held heilt 2 Schaden von einem Helden oder Verbündeten deiner Wahl.
324|Hand von Edward dem Merkwürdigen|Fähigkeiten, Verbündete und Ausrüstungen in deiner Hand sind Sofort-Karten.
325|Stab des Direktors|Wenn du eine Fähigkeit ausspielst, kannst du einen Helden oder Verbündeten erschöpfen, den du kontrollierst. Falls du dies tust, ziehe eine Karte.
326|Herzsucher|Diese Waffe hat +2 ANG, während dein Held einen Helden oder Verbündeten angreift, dem in diesem Zug Schaden zugefügt wurde.
327|Hypnotische Klinge|In deinem Zug: (3), {a}, erschöpfe deinen Helden >> Ein Spieler deiner Wahl wirft eine Karte ab.
328|Eisklingenhacker|Wenn dein Held einem Verbündeten Kampfschaden zufügt, kann dieser Verbündete im nächsten Bereitmach-Schritt seines Beherrschers nicht bereit gemacht werden.
329|Rute der Illusionen|(1), {a}, erschöpfe deinen Helden >> Entferne deine Hand aus dem Spiel. Lege am Ende des nächsten Zuges die auf diese Weise entfernten Karten in deine Hand.
330|Fokusschwert des Erfinders|(2), {a} >> Falls eine Fähigkeit deiner Wahl an einen Helden oder Verbündeten angelegt ist, lege sie an einen anderen Helden oder Verbündeten an.
331|Krolklinge|
332|Rute der Ogermagier|(2), {a}, erschöpfe deinen Helden >> Dein Held fügt einem Helden oder Verbündeten deiner Wahl 1 Feuerschaden zu.
333|Scharlachroter Kris|
334|Der Zertrümmerer|Wenn dein Held mit dieser Waffe einem Helden Kampfschaden zufügt, zerstöre eine der Waffen des Beherrschers dieses Helden, außer er bezahlt (2).
335|Teebus loderndes Langschwert|(2) >> Diese Waffe hat in diesem Zug +1 ANG.
336|Hauklinge|Wenn dein Held in jedem deiner Züge zum ersten Mal mit dieser Waffe Kampfschaden zufügt, mache diese Waffe und deinen Helden bereit.
337|Echtsilberchampion|Wenn du mit dieser Waffe zuschlägst, verhindere die nächsten 3 Schaden, die deinem Helden in diesem Kampf zugefügt werden würden.
338|Zweig des Weltbaums|Zerstöre eine Ressource, die du kontrollierst >> Du bezahlst (3) weniger, wenn du das nächste Mal in diesem Zug mit dieser Waffe zuschlägst.
339|Gespenstersense|Wenn dein Held Kampfschaden zufügt, heilt er zusätzlich so viel von sich selbst.
340|Die Bruderschaft der Defias|Falls du vier oder mehr Verbündete kontrollierst: Bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Ziehe zwei Karten.
341|Drachkin-Bedrohung|Im Zug eines Gegners: Bezahle (3), um diese Quest abzuschließen.¶*Belohnung:* Mache einen Helden oder Verbündeten, den du kontrollierst, bereit.
342|Der vermisste Diplomat|In deinem Zug: Bezahle (4), um diese Quest abzuschließen.¶*Belohnung:* Durchsuche dein Deck nach einem Verbündeten, zeige ihn vor und lege ihn in deine Hand.
343|Gegenangriff!|Falls ein Gegner mehr Verbündete kontrolliert als du: Bezahle (3), um diese Quest abzuschließen.¶*Belohnung:* Ziehe zwei Karten.
344|Für die Horde!|Bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Horde-Verbündete, die du kontrollierst, haben in diesem Zug +1 ANG, während sie angreifen.
345|Toreks Angriff|Falls einem gegnerischen Helden in diesem Zug von einem Verbündeten, den du kontrolliert hast, Schaden zugefügt wurde: Bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Ziehe eine Karte.
346|Sind wir schon da, Yeti?|Bezahle (6), um diese Quest abzuschließen.¶*Belohnung:* Lege drei Mechanischer-Yeti-Verbündeter-Spielsteine mit 1 Nahkampf-ANG / 1 Gesundheit ins Spiel.
347|Schlacht von Darroheim|Entferne drei Verbündete in deinem Friedhof aus dem Spiel und bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Ziehe eine Karte.
348|Großwildjäger|Bezahle (2), um diese Quest abzuschließen.¶*Belohnung:* Zeige die obersten vier Karten deines Decks vor. Lege eine vorgezeigte Ausrüstung in deine Hand und lege den Rest unter dein Deck.
349|Blaulaubknollen|Bezahle (2), um diese Quest abzuschließen.¶*Belohnung:* Mische deinen Friedhof in dein Deck.
350|Jagd auf A-Me 01|Bezahle (3), um diese Quest abzuschließen.¶*Belohnung:* Lege einen Verbündeten deiner Wahl aus deinem Friedhof in deine Hand.
351|Eine Wollspende|Bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Ziehe eine Karte, dann wirf eine Karte ab.
352|In Träumen|Bezahle (8), um diese Quest abzuschließen.¶*Belohnung:* Ziehe drei Karten.
353|In den Schlund des Wahnsinns|Zerstöre diese Quest, um sie abzuschließen.¶*Belohnung:* Ziehe eine Karte.
354|Ein offenes Geheimnis|Bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Schaue dir die obersten drei Karten deines Decks an. Lege eine davon auf dein Deck und den Rest darunter.
355|Kiblers exotische Tiere|Bezahle (2), um diese Quest abzuschließen.¶*Belohnung:* Zeige die obersten drei Karten deines Decks vor. Lege einen vorgezeigten Verbündeten in deine Hand und lege den Rest unter dein Deck.
356|Der Liebestrank|Erschöpfe zwei Verbündete, die du kontrollierst, und bezahle (1), um diese Quest abzuschließen.¶*Belohnung:* Ziehe eine Karte.
357|Die gefangene Prinzessin|Bezahle (2), um diese Quest abzuschließen.¶*Belohnung:* Zeige die obersten zwei Karten deines Decks vor. Ein Gegner deiner Wahl bestimmt eine davon. Lege diese Karte in deine Hand und lege die andere unter dein Deck.
358|Versunkener Schatz|Bezahle (3), um diese Quest abzuschließen.¶*Belohnung:* Lege eine Ausrüstung deiner Wahl aus deinem Friedhof in deine Hand.
359|Toogas Quest|In deinem Zug: Bezahle (3), um diese Quest abzuschließen.¶*Belohnung:* Lege einen einzigartigen Schildkröten-Verbündeter-Spielstein namens Tooga mit 1 Nahkampf-ANG / 1 Gesundheit ins Spiel. Entferne diesen Verbündeten am Beginn deines nächsten Zuges aus dem Spiel. Falls du dies tust, ziehe zwei Karten.
360|Euer Glück erwartet Euch|Bezahle (3), um diese Quest abzuschließen.¶*Belohnung:* Ziehe eine Karte.
361|Geschrumpfte Riesen|Bezahle (2), um diese Quest abzuschließen.¶*Belohnung:* Zeige die obersten drei Karten deines Decks vor. Lege eine vorgezeigte Fähigkeit in deine Hand und lege den Rest unter dein Deck.
` };
