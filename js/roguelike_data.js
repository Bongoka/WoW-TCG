// ============================================================================
// ROGUELIKE-DATEN – Klassen, Kartengeneratoren, Aufwertungen, Artefakte,
// Gegner, Ereignisse.  Diese Datei verändert NICHTS am normalen Spiel:
// alle Engine-Hooks prüfen zuerst auf s.rl (nur Roguelike-Kämpfe setzen das).
// ============================================================================
(function () {
    'use strict';
    const R = window.RL = window.RL || {};

    // ---------------------------------------------------------------- Zufall
    R.rnd = n => Math.floor(Math.random() * n);
    R.pick = a => a[Math.floor(Math.random() * a.length)];
    R.shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; };
    R.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // ---------------------------------------------------------------- Klassen
    R.CLASSES = [
        { key: 'warrior', en: 'Warrior', name: 'Krieger', hero: 8, faction: 'Alliance', icon: 'Class Icons/Warrior.png', color: '#c79c6e',
          tag: 'Waffen & Zorn', blurb: 'Setzt auf Waffen, Angriffe und kontrollierte Gewalt.', art: 'bloodpact' },
        { key: 'mage', en: 'Mage', name: 'Magier', hero: 5, faction: 'Alliance', icon: 'Class Icons/Mage.png', color: '#3fc7eb',
          tag: 'Zauber & Überladung', blurb: 'Fähigkeiten sind deine Waffe – billig, häufig und gnadenlos.', art: 'overload_core' },
        { key: 'hunter', en: 'Hunter', name: 'Jäger', hero: 3, faction: 'Alliance', icon: 'Class Icons/Hunter.png', color: '#aad372',
          tag: 'Rudel & Tempo', blurb: 'Viele Allies, früher Druck, tödliche Schwärme.', art: 'beastbond' },
        { key: 'priest', en: 'Priest', name: 'Priester', hero: 1, faction: 'Alliance', icon: 'Class Icons/Priest.png', color: '#ffffff',
          tag: 'Heilung & Standhaftigkeit', blurb: 'Überlebe, heile und drehe lange Kämpfe um.', art: 'sanctuary' },
        { key: 'rogue', en: 'Rogue', name: 'Schurke', hero: 7, faction: 'Alliance', icon: 'Class Icons/Rogue.png', color: '#fff468',
          tag: 'Klingen & Kombos', blurb: 'Stealth, Gifte und Kombos – viele billige Fähigkeiten in einem Zug.', art: 'echo_sigil' },
        { key: 'paladin', en: 'Paladin', name: 'Paladin', hero: null, faction: null, icon: 'Class Icons/Paladin.png', color: '#f58cba',
          tag: 'Licht & Schutz', blurb: 'Zähe Allies, Siegel und Segen halten jede Front.', art: 'kings_blessing' },
        { key: 'shaman', en: 'Shaman', name: 'Schamane', hero: null, faction: null, icon: 'Class Icons/Shaman.png', color: '#0070de',
          tag: 'Totems & Elemente', blurb: 'Totems wirken jeden Zug, Blitze treffen nebenbei.', art: 'lightning_overload' },
        { key: 'warlock', en: 'Warlock', name: 'Hexenmeister', hero: null, faction: null, icon: 'Class Icons/Warlock.png', color: '#8788ee',
          tag: 'Dämonen & Flüche', blurb: 'Leben gegen Karten: Wer früh zahlt, hat später mehr.', art: 'demonic_pact' },
        { key: 'druid', en: 'Druid', name: 'Druide', hero: null, faction: null, icon: 'Class Icons/Druid.png', color: '#ff7d0a',
          tag: 'Gestalt & Natur', blurb: 'Formen, große Allies und Natur.', art: 'natures_grace' },
        { key: 'deathknight', en: 'Death Knight', name: 'Todesritter', hero: null, faction: null, icon: 'Class Icons/Death Knight.png', color: '#c41f3b',
          tag: 'Runen & Seuchen', blurb: 'Jeder gefallene Gegner nährt den Todesritter.', art: 'rune_tap' }
    ];
    R.classByKey = k => R.CLASSES.find(c => c.key === k);

    // ---------------------------------------------------------------- Szenarien
    // Nutzer 07.12.2026: Szenarien sind nicht an einen Akt gebunden. R.SCENARIOS = Szenariopool für Akt 1–3,
    // R.FINALES = Finale-Pool (immer Akt 4). Jedes Szenario kommt pro Run höchstens einmal vor (R.planScenarios).
    R.SCENARIOS = [
        {
            id: 'S01', name: 'Sümpfe des Elends', short: 'Azeroth', color: '#c2703a',
            bg: 'Through the Dark Portal.webp',                                                 // Karten- und Boss-Hintergrund
            battleBg: ['Heroes of Azeroth.webp', 'Through the Dark Portal.webp', 'Through the Dark Portal release.webp', 'Fires of Outlands.webp', 'Fires of Outlands release.webp', 'Fires of Outlands sneak preview.webp', "Onyxia's Lair Raid Deck.webp"],
            sets: [1, 2, 3], setNames: ['Heroes of Azeroth', 'Through the Dark Portal', 'Fires of Outland'],
            blurb: 'Der Verrat am Regiment',
            story: 'Seit Jahren wandert der Geist eines gefallenen Helden der Horde durch die Sümpfe des Elends. Einst führte er ein Regiment in die Schlacht, doch keiner seiner Krieger kehrte zurück. Der Befehl zum Rückzug, der sie hätte retten sollen, kam nie an. Der Geist weiß inzwischen, warum. Der Hauptmann, der die Befehle überbringen sollte, hielt ihn zurück. Er schloss einen Pakt mit einer dämonischen Macht und bezahlte mit den Seelen seiner eigenen Kameraden. Seitdem sind die Gefallenen an den Sumpf gebunden, und der Hauptmann zieht aus ihnen seine Kraft. Heute haust er tief in den Sümpfen, umgeben von abtrünnigen Orks: Patrouillen, Sumpfjäger, Schattenklingen, ein dunkler Schamane und ein verstoßener Hexenmeister. Der Geist bittet dich, den Hauptmann zur Rechenschaft zu ziehen. Solange der Verräter lebt, finden die Seelen des Regiments keinen Frieden.',
            // Abschlusstext nach dem Boss, siehe roguelike.js (Siegbildschirm / openActOutro)
            outro: 'Mit dem Tod des Hauptmanns zerbricht der Pakt. Unter seinen Aufzeichnungen findest du den zurückgehaltenen Rückzugsbefehl, ungeöffnet, mit dem Siegel des Regiments. Der Nebel über dem Sumpf lichtet sich, und eine Seele nach der anderen löst sich aus dem Morast. Zuletzt steht der Geist des Helden vor dir. Er nimmt den Befehl, nickt dir zu und verschwindet mit seinen Kriegern. Das Regiment ist endlich heimgekehrt.',
            // Boss S01 (Story "Der Verrat am Regiment"): fester Deck-Plan (deck), keine Archetypen; Eigenschaft siehe R.ELITE_TRAITS (el_closedranks).
            boss: {
                hero: 5031, name: 'Der verräterische Hauptmann', cls: 'Warrior', faction: 'Horde', talent: undefined,
                gold: 130, trait: 'el_closedranks',
                // Liegt von Spielbeginn an aus (Nutzer 05.12.2026): Stalwart Protector (statt Defensive Stance, Nutzer 11.12.2026) kann nicht
                // zerstört oder aus dem Spiel entfernt werden, Terokk's Quill ist untargetable. Siehe R.battleStart.
                startPlay: [{ id: 148, tm: ['indestructible', 'rlNoRemove', 'untargetable'] }, { id: 4291, tm: ['untargetable'] }],   // untargetable: nicht stehlbar (Spellsteal …), Nutzer 12.12.2026
                blurb: 'Orkische Veteranen, Leibwachen, Kriegsschamanen und Hexenmeister: gegenseitige Verstärkung, Beschützer und Überlegenheit durch zahlreiche Verbündete.',
                quote: 'Die Toten sollten begraben bleiben. Du hättest niemals nach ihnen suchen dürfen.',
                deck: [ // Scout Omerrta, Grunt Baranka, Aknot Whetstone, Munkin Blackfist, Orkahn of Orgrimmar, 2x Drusenna the Vigilant, 2x Garrosh Hellscream, 2x Thrall, Warchief of the Horde, 2x Saurfang the Younger, 2x Varok Saurfang, High Overlord, 2x High Overlord Saurfang, Hota the Bloodsoaked, Warlord Goretooth, Zorm Stonefury, Huzrula, Rula Blackfist, Warchief Thrall, Fortifying Shout, Commanding Shout, Battle Shout, Finishing Shout, Intervene, Execute, Intercept, Ring of Binding, Ornate Adamantium Breastplate, Golem Skull Helm, Merciless Gladiator's Greatsword, Arcanite Reaper, 2x Kor'kron Vanguard, Behead, Withering Shout, Challenging Shout, Taunting Blows, Revenge, Shield Wall, Thunder Clap, Demoralizing Shout, Boots of the Resilient, Stronghold Gauntlets, Berserker Bracers, 4x Hidden Enemies, 2x Torek's Assault, 2x Leader of the Darkcrest, 2x Bolstering Our Defenses, 2x Leader of the Bloodscale
                    1232, 1212, 8120, 7185, 14186, 2155, 11175, 13142, 5175, 3512, 1214, 4188, 268, 274, 11181, 7191, 267, 10085, 1118, 135, 6107, 2094, 141, 1121, 3026, 1259, 290, 7231, 313, 12219, 12219, 13142, 5175, 11175, 1214, 3512, 2155, 7085, 4125, 1117, 6113, 1123, 8081, 1125, 140, 7205, 300, 10153, 1302, 1302, 1302, 1302, 345, 345, 5254, 5254, 7242, 7242, 2238, 2238]
            },
            enemies: [
                { cls: 'Warrior', hero: 9 }, { cls: 'Shaman', hero: 10 }, { cls: 'Rogue', hero: 11 },
                { cls: 'Priest', hero: 12 }, { cls: 'Warlock', hero: 13 }, { cls: 'Hunter', hero: 14 },
                { cls: 'Mage', hero: 15 }, { cls: 'Druid', hero: 16 }, { cls: 'Warrior', hero: 1012 },
                { cls: 'Warlock', hero: 1018 }, { cls: 'Mage', hero: 2011 }, { cls: 'Rogue', hero: 2018 }
            ],
            names: ['Orc-Grunt', 'Dunkelport-Wache', 'Outland-Raider', 'Blutfaust-Legionär', 'Schattenmond-Akolyth', 'Wüstenräuber', 'Portal-Schmuggler'],
            eliteNames: ['Kriegshäuptling der Blutfaust', 'Hüter des Dunklen Portals', 'Outland-Kommandant'],
            banter: ['Der Boden bebt. Etwas Altes wacht hier.', 'Für Azeroth! Für den nächsten Schritt.', 'Das Portal flüstert deinen Namen.']
        },
        // S02 Zul'Farrak (Nutzer 13./14.12.2026): eigene Kartenform "stations" (roguelike.js genStationMap): Boss in der Mitte, 5 Stationen
        // (Anführer), je 2 Wege aus 2 Knoten; nach 3 Siegen folgt zwingend der Boss. wip: noch nicht im Szenariopool (R.planScenarios),
        // bis Ritualzähler, Anführer, Gegnerdecks und Ereignisse stehen.
        {
            id: 'S02', name: "Zul'Farrak", short: 'Tanaris', color: '#d9a441', layout: 'stations', wip: true,
            bg: "Zy'lah Manslayer.webp", battleBg: ["Zy'lah Manslayer.webp"],
            sets: [], setNames: [],
            blurb: 'Das Opfer auf der Pyramide',
            story: "Tief in der Wüste von Tanaris liegt die Trollstadt Zul'Farrak. Auf den Stufen ihrer großen Pyramide hält der Sandwüter-Stamm Gefangene in Käfigen. Ihr Anführer Ukorz Sandwüter will mit ihrem Blut Gahz'rilla erwecken, die gewaltige Hydra aus dem heiligen Teich der Stadt. Jedes Opfer bringt das Ritual näher an sein Ziel. Fünf Anführer des Stammes bewachen die Wege zur Pyramide, und jeder von ihnen leiht Ukorz seine Macht, solange er lebt. Für alle fünf fehlt dir die Zeit. Besiege drei von ihnen, dann musst du dich Ukorz stellen, bevor das Ritual vollendet ist.",
            outro: "Ukorz fällt auf den Stufen der Pyramide, und mit ihm erlischt das Ritual. Das Wasser im heiligen Teich kommt zur Ruhe. Du öffnest die Käfige, und die Gefangenen fliehen hinaus in die Wüste. Hinter euch verstummen die Trommeln von Zul'Farrak.",
            boss: {
                hero: 19020, name: 'Ukorz Sandwüter', cls: 'Death Knight', faction: 'Horde', talent: undefined,
                gold: 130, gahz: true,                                                          // Bossfähigkeit Gahz'rilla (R.gahzTry)
                blurb: 'Trolle des Sandwüter-Stammes: Opferrituale und die Macht der überlebenden Anführer.',
                quote: 'Euer Blut weckt Gahz\'rilla!',
                // Nutzer 15.12.2026: Held Zin'sul (Troll-Todesritter), 16 Trolle + 4 Untote, 20 Fähigkeiten, 5 Waffen, 6 Rüstungen, 9 Quests
                deck: [ // 2x Gor'gar, 2x Ras'fari Bloodfrenzy, Zy'lah Manslayer, Vol'jin, Darkspear Chieftain, Lu'ka de Wall, Iku'tak, 2x Toz'jun, Huro'shal Gutwrench, Raztu'jor, 2x Zi'mo, 2x Jee'zee, Deathlord Jones, Vanessa Fairgraves, Deatheater Stroud, Elderguard Brennan, 2x Blood Strike, 2x Death Strike, 2x Rune Strike, 2x Death Coil, 2x Raise the Dead, 2x Obliterate, Icy Touch, Plague Strike, 2x Horn of Winter, Glacial Strike, Siphon of Undeath, Death's Decree, Blood Presence, Runed Soulblade, Greatsword of the Ebon Blade, Frostmourne, Wraith Spear, Warmace of Menethil, Greathelm of the Scourge Champion, Scourgeborne Battlegear, Riveted Abomination Leggings, Greaves of Ancient Evil, Bitter Cold Armguards, Girdle of Razuvious, 3x Zalazane, 2x Gahz'ridian, 2x Bolstering Our Defenses, 2x Entrenched
                    2162, 2162, 5172, 5172, 276, 21171, 6160, 10131, 14194, 14194, 11180, 11187, 7199, 7199, 7173, 7173, 13129, 3720, 21145, 22105, 3705, 3705, 19025, 19025, 13024, 13024, 3706, 3706, 23013, 23013, 11028, 11028, 3709, 3711, 19028, 19028, 20026, 23014, 24004, 3704, 3723, 3722, 33184, 12200, 14250, 3721, 3418, 3417, 11220, 13170, 3415, 1310, 1310, 1310, 2235, 2235, 7242, 7242, 19210, 19210]
            },
            enemies: [{ cls: 'Warrior', hero: 2013 }]
        }
    ];
    R.isStations = sid => R.scen(sid).layout === 'stations';
    // Stationskarte (S02): Siege bis zum Boss, Aufgeben höchstens so oft, dass noch genug Stationen bleiben
    R.ST_COUNT = 5;
    R.ST_WINS = 3;
    R.ST_SURRENDER_MAX = R.ST_COUNT - R.ST_WINS;
    // Ritualzähler (S02, Nutzer 14.12.2026): Wert im Run (run.ritual), im Kampf s.rl.ritual (null = kein Ritual-Szenario).
    // Zu Beginn des 5./8./11. Gegnerzugs +1 (Boss weiter 14, 17 …). Als Reaktion darauf kann der Spieler das Ritual stören (Nutzer 15.12.2026,
    // vorher in seinem eigenen Zug): Held erschöpfen und (Zug − 1) zahlen, dann bleibt das +1 aus (EK.rlRitual). s.rl.tn zählt die Züge je Spieler.
    R.ritualTurn = (s, n) => (n === 3 && R.leaderOn(s, 'sezz')) || (n >= 5 && (n - 5) % 3 === 0 && (n <= 11 || !!(s && s.rl && s.rl.boss)));
    // Anführer der Stationen (S02, Nutzer 14.12.2026): jede Station hat einen; seine Fähigkeit gilt in ihrem Kampf und im Bosskampf,
    // solange er lebt (Station nicht besiegt – gesperrte zählen als lebend). Im Kampf: s.rl.leaders = [id …].
    // Nutzer 15.12.2026: Der Boss erbt nur die Grundfähigkeiten (normale und Elite-Anführer) – nie Zusätze wie Akt-2-Fähigkeiten oder spätere Elite-Eigenschaften.
    // Gegnerdecks (Nutzer 15.12.2026): feste 60er-Decks, Verteilung je Fähigkeit (viele Verbündete / Ausrüstung / Fähigkeiten), 8–10 Quests,
    // verschiedene Rüstungs-Slots. Helden passend zum Geschlecht der Anführer (Nutzer 15.12.2026): Velratha Mojo Mender Ja'nah, Antu'sul Zunjo of Sen'jin, Sandarr Zag'zil, Theka Jumo'zin, Ruuzlu Raja'sul; Sezz'ziz Runetusk. Talente gelten für Gegner nicht (R.poolFor, im Spiel ohnehin nur Deckbau-Regel).
    R.LEADERS = [
        { id: 'henker', name: 'Sandwüter-Henker', ab: 'Berserking', text: 'Trolle des Gegners haben Berserking (+1 ANG für jeden Schaden auf ihnen).',
            ab2: 'Anstacheln', text2: 'Kommt ein Troll mit mindestens 2 Leben in seine Gruppe, fügt sein Held ihm 1 Nahkampfschaden zu.',   // ab Akt 2 (Nutzer 15.12.2026)
            style: 'aggro', blurb: 'Sandwüter-Krieger, die mit jedem Treffer wütender werden: zähe Trolle, Schlachtrufe und Zweihandwaffen.',
            hero: 6018, deck: [ // 3x Zari'zari, 3x Jee'zee, 3x Zi'mo, 2x Jil'ti, 3x Blood Guard Mal'wani, 2x Troll Axethrower, 2x Sepirion, 2x Nok'tal the Savage, Ya'mon, Ash'ergi, Warcaller Zin'bawa, Vol'jin, 2x Battle Shout, 2x Commanding Shout, 2x Bloodthirsty Shout, 2x Execute, 2x Mortal Strike, 2x Slam, War of Attrition, 2x Intensify Rage, 2x Cleave, Arcanite Reaper, Halberd of Smiting, 2x Annihilator, Singing Crystal Axe, Golem Skull Helm, Ornate Adamantium Breastplate, Stronghold Gauntlets, Berserker Bracers, Boots of the Resilient, 3x Zalazane, 3x Torek's Assault, 2x Bolstering Our Defenses, Gahz'ridian
                7198, 7198, 7198, 7173, 7173, 7173, 7199, 7199, 7199, 7174, 7174, 230, 230, 230, 25113, 25113, 7194, 7194, 7186, 7186, 273, 2152, 1240, 8145, 135, 135, 1118, 1118, 24065, 24065, 141, 141, 145, 145, 1124, 1124, 7089, 4116, 4116, 138, 138, 313, 1275, 312, 312, 4289, 290, 1259, 300, 10153, 7205, 1310, 1310, 1310, 345, 345, 345, 7242, 7242, 2235] },
        { id: 'antusul', name: "Antu'sul", ab: 'Schlangenruf', text: 'Zu Beginn jedes Zuges kommt eine Schlange 1/1 in seine Gruppe.',
            ab2: 'Giftzahn', text2: 'Fügt eine seiner Schlangen beim Angriff einem Verbündeten Kampfschaden zu, wird dieser zerstört.',   // ab Akt 2 (Nutzer 15.12.2026)
            style: 'midrange', blurb: 'Jäger mit Schlangen, Raptoren, Spinnen und Skorpiden: Schüsse, Fallen und Bisse.',
            hero: 30121, deck: [ // 2x Sus'vayin, Loate Grimtusk, Yellowspine, Kuz'vun, Vexmaster Nar'jo, 2x Bloodclaw, 2x Spawn of Hyakiss, 2x Venomstrike, Webster, Brood Mother, 2x Kill Command, Master of the Hunt, 2x Arcane Shot, 2x Multi-Shot, 2x Serpent Sting, 2x Immolation Trap, Freezing Trap, 2x Explosive Trap, Hunter's Mark, 2x Raptor Strike, 2x Bloody Welcome, 2x Quickdraw, Snake Trap, Bestial Wrath, Take the Shot, 2x Arrowstorm, 2x Ancient Bone Bow, Arrowsong, Bloodseeker, Mandokir's Tribute, Elven Chain Boots, Dragonstalker's Helm, Prized Beastmaster's Mantle, Scaled Breastplate of Carnage, Warpwood Binding, 3x Tabards of the Illidari, 2x Kibler's Exotic Pets, 2x Zalazane, Big Game Hunter, 2x The Maw of Iso'rath
                2187, 2187, 13138, 4210, 13137, 5183, 36, 36, 25158, 25158, 1041, 1041, 6043, 33125, 2030, 2030, 40, 33, 33, 41, 41, 4040, 4040, 1035, 1035, 2029, 10028, 10028, 7029, 11047, 11047, 4034, 4034, 8030, 8030, 5055, 35, 2036, 24016, 24016, 311, 311, 3428, 7222, 22187, 1253, 3011, 14223, 7214, 2207, 6250, 6250, 6250, 355, 355, 1310, 1310, 348, 20214, 20214] },
        { id: 'velratha', name: 'Hydromantin Velratha', ab: 'Heilende Wasser', text: 'Nicht-Token-Verbündete in ihrer Gruppe haben Mend 1.',
            ab2: 'Wasserschild', text2: 'Wasserelementare in ihrer Gruppe haben Protector.',   // ab Akt 2 (Nutzer 15.12.2026)
            style: 'control', blurb: 'Heiler und Wasserelementare: Mend auf allen Verbündeten, Priester-Heilung, und Eclipse macht aus ihrer Heilung Schattenschaden beim Gegner.',
            hero: 1015, deck: [ // Tuskmender Jan'zu, Mojo Mistress Zurania, 2x Uh'gali the Elementalist, 2x Kaelzin, 2x Wazzuli Wildmender, 2x Tidal Elemental, 2x Revenant of Neptulon, 3x Eclipse, Serpentcrest Life-Staff, Will of Arlokk, The Essence Focuser, Faith Healer's Boots, Heavenly Breeze, 3x Forces of Jaedenar, 2x Bolstering Our Defenses, 2x Zalazane, 2x Gahz'ridian
                12152, 11185, 13145, 13145, 23106, 23106, 270, 270, 19054, 19054, 21216, 21216, 5079, 5079, 5079, 2218, 1287, 4282, 2197, 29007, 4301, 4301, 4301, 7242, 7242, 1310, 1310, 2235, 2235,
                // Wasserelementare (Nutzer 15.12.2026): 2x Bound Torrent, 2x Neptulon the Tidehunter, Feludius, 2x Servant of Neptulon, 2x Unstable Corruption, Water Elemental –
                // statt der Selbstheiler (Ka'tali, Ja'zaron, Ra'chee, 2x Tuskmender, 2x Zurania), die Heilende Wasser überflüssig macht
                19174, 19174, 19175, 19175, 20171, 21217, 21217, 21218, 21218, 6054,
                // Priester-Umbau (Nutzer 15.12.2026): Heldin Ja'nah ist Priesterin – Priester-Fähigkeiten und -Rüstung statt Schamane; 2× Tidal Elemental bleibt bewusst
                3012, 23164, 3105, 78, 78, 1077, 1077, 5083, 5083, 84, 84, 14075, 14075, 1070, 12062, 76, 76, 2056, 2056, 89, 89] },
        { id: 'duene', name: 'Sandarr der Wüstenräuber', ab: 'Sturmlauf', text: 'Der erste Troll, der in einem Zug in seine Gruppe kommt, hat Ferocity.',
            ab2: 'Raubzug', text2: 'Fügt der Troll, der durch Sturmlauf Ferocity bekommt, in diesem Zug dem Helden des Spielers Kampfschaden zu oder zerstört einen Verbündeten des Spielers durch Kampfschaden, zieht Sandarr eine Karte.',   // ab Akt 2 (Nutzer 15.12.2026)
            style: 'aggro', blurb: 'Schnelle Räuber der Dünen mit Raptoren und Hyänen: billige Angreifer, Gifte und Finishing Moves.',
            hero: 4018, deck: [ // 3x Waz'luk, 2x E'sad, 2x Jin'lak Nightfang, 3x Zulanji, 2x Tanzuri, 2x Witch Doctor Ka'booma, 2x Vesh'ral, 2x Shala'zum, 2x Sha'kar, Uruka the Cutthroat, Ra'za Wildstorm, 2x Bloodclaw, Banzai, Swift Raptor, 2x Sinister Strike, 2x Eviscerate, 2x Shiv, 2x Deadly Poison, Crippling Poison, 2x Vicious Strike, 2x Coup de Grâce, 2x Mutilate, 2x Excessive Force, Backstab, 2x Barman Shanker, Fang of the Crystal Spider, Perdition's Blade, Gutgore Ripper, Pads of the Dread Wolf, Shadowprowler's Chestguard, Eye of Rend, 3x Torek's Assault, 2x Hellfire Fortifications, 2x Zalazane, The Maw of Iso'rath
                1242, 1242, 1242, 2157, 2157, 244, 244, 14201, 14201, 14201, 11191, 11191, 22127, 22127, 264, 264, 21169, 21169, 5178, 5178, 12153, 15190, 36, 36, 12037, 11190, 102, 102, 97, 97, 1087, 1087, 95, 95, 94, 20077, 20077, 93, 93, 2070, 2070, 14088, 14088, 91, 315, 315, 320, 3125, 3123, 1260, 3923, 288, 345, 345, 345, 4305, 4305, 1310, 1310, 20214] },
        { id: 'nekrum', name: 'Nekrum', ab: 'Leichenfresser', text: 'Wird ein Verbündeter des Spielers zerstört, erhält ein Troll des Gegners dauerhaft +1/+1.',
            style: 'control', blurb: 'Schattenblitze, Feuer und Flüche gegen die Verbündeten des Spielers. Jeder Tote nährt seine Trolle und Ghule.',
            hero: 19018, deck: [ // 2x Ka'tali Stonetusk, 2x Ra'waza Stonetusk, 2x Zeni'vun, 2x Watcher Mal'wi, 2x Taz'dingo, Mojo Doctor Zin'tar, Ya'mon, 2x Fa'tafi, 2x Skullchewer, 2x Hungry Ghoul, 3x Shadow Bolt, 2x Drain Soul, 2x Incinerate, 2x Searing Pain, 2x Shadow Burst, 2x Rain of Shadow, 2x Curse of Doom, 2x Corruption, Hellfire, 2x Drain Essence, 2x Fel Blaze, 2x Steal Essence, Curse of Agony, Staff of the Ruins, Damnation, Eredar Wand of Obliteration, Demonfang Ritual Helm, Incursion Vestments, Devil-Stitched Leggings, Mok'Nathal Wildercloak, 3x Wanted: Durn the Hungerer, 2x Minions of the Shadow Council, 3x Forces of Jaedenar, 2x Zalazane
                248, 248, 6165, 6165, 19153, 19153, 269, 269, 260, 260, 5171, 273, 236, 236, 21032, 21032, 33142, 33142, 132, 132, 132, 23055, 23055, 2086, 2086, 14111, 14111, 11101, 11101, 7079, 7079, 12079, 12079, 120, 120, 1108, 12081, 12081, 14106, 14106, 134, 134, 121, 2220, 3432, 3219, 4258, 11221, 4259, 7212, 4318, 4318, 4318, 6244, 6244, 4301, 4301, 4301, 1310, 1310] },
        { id: 'sezz', name: "Schattenpriester Sezz'ziz", ab: 'Früheres Ritual', text: "Das erste Opfer kommt schon im 3. Gegnerzug. Psychischer Schrei: Stört der Spieler ein Ritual, muss er eine eigene Fähigkeit, Ausrüstung oder einen Verbündeten im Spiel auf die Hand nehmen (Sezz'ziz wählt).",
            style: 'control', blurb: 'Schattenpriester mit untoten Dienern: Schattenworte, Gedankenkontrolle und Ablegen von Handkarten.',
            hero: 5025, deck: [ // Hex Doctor No'jin, 2x Vuz'din, 2x Yunzo the Hexer, Uruka the Cutthroat, Doomsayer Din'ju, Flame Bender Ta'jin, Zeni'vun, Confessor Mildred, Dark Cleric Ismantal, Tormentor Emek, Sister Rot, 2x Shadow Word: Pain, 2x Mind Blast, 2x Shadow Word: Death, 2x Mind Spike, Shadowform, 2x Vampiric Touch, Mind Control, 2x Mental Anguish, Psychic Scream, 2x Shadow Word: Anguish, Devouring Plague, 2x Mind Sear, 2x Dispel Magic, Fade, Vampiric Tendrils, Misery, Shadow Weaving, 2x Power Word: Shield, Scepter of the Unholy, Anathema, Damnation, Bad Mojo Mask, Ebonweave Robe, Leggings of Transcendence, Abyss Walker's Boots, Mana-Sphere Shoulderguards, Chromatic Cloak, 3x Forces of Jaedenar, 2x Brother Against Brother, 2x Against the Illidari, 3x Zalazane
                8134, 12154, 12154, 23118, 23118, 12153, 7165, 6154, 19153, 232, 1204, 7197, 1233, 87, 87, 80, 80, 1078, 1078, 82, 82, 88, 2063, 2063, 81, 4073, 4073, 85, 7056, 7056, 11070, 13055, 13055, 77, 77, 5081, 7058, 7054, 4076, 1076, 1076, 4288, 1270, 3432, 281, 3942, 3105, 4255, 5226, 282, 4301, 4301, 4301, 2231, 2231, 6235, 6235, 1310, 1310, 1310] },
        { id: 'zumrah', name: "Hexendoktor Zum'rah", ab: 'Untotenträger', elite: true, text: 'Wird ein Troll des Gegners zerstört, kommt er einmal als Untoter zurück ins Spiel, mit Schaden in Höhe seines aufgedruckten Lebens − 1 (nicht bei Tokens).',
            et: 'Grabwache', etText: 'Muss der Spieler eine Karte abwerfen, kommt ein Ghul-Token 1/1 in seine Gruppe.',   // Elite-Eigenschaft (Nutzer 16.12.2026)
            style: 'midrange', blurb: 'Trolle mit Eintrittseffekten, die als Untote zurückkehren, dazu Ghule, Heilung, Schutz und Wiederbelebung.',
            hero: 8018, deck: [ // 2x Ra'chee, 2x Waz'luk, 2x Taz'dingo, 2x Tez Tez the Patchmonger, Ez'trin, 2x Joja'bee, 2x Jex'ali, Kalam'ti, 2x Ya'za the Vandal, Yoza'tsu, 2x Zaza'jun, Azami'tal the Flamebender, Wildweaver Masa'zun, Mojo Masher Shakko, Mojo Masher Ven'dango, Doomsayer Din'ju, Stafa'jul, Skullchewer, Hungry Ghoul, 2x Power Word: Shield, Renew, 2x Flash Heal, 2x Shadow Word: Death, 2x Shadow Word: Anguish, 2x Resurrection, Spiritual Harmony, Dispel Magic, Prayer of Mending, Woe or Grow, 2x Melt Face, Will of Arlokk, Legacy of Arlokk, Bad Mojo Mask, Hide of the Wild, Faith Healer's Boots, Leggings of Transcendence, Mana-Etched Spaulders, Cuffs of Devastation, 3x A Traitor Among Us, 2x Cycle of Life, 2x Zalazane, Gahz'ridian
                1230, 1230, 1242, 1242, 260, 260, 2189, 2189, 2158, 3816, 3816, 21153, 21153, 21155, 6172, 6172, 19151, 22128, 22128, 20129, 20150, 10134, 10135, 7165, 24147, 21032, 33142, 1076, 1076, 1077, 78, 78, 1078, 1078, 7056, 7056, 86, 86, 14082, 77, 5083, 6074, 5082, 5082, 1287, 22183, 281, 294, 2197, 3105, 6213, 8161, 4317, 4317, 4317, 12207, 12207, 1310, 1310, 2235] },
        { id: 'theka', name: 'Theka die Märtyrerin', ab: 'Hardiness', elite: true, text: 'Trolle des Gegners haben Hardiness (verhindere 1 von jedem Schaden, der ihnen zugefügt würde).',
            et: 'Panzerschild', etText: 'Zu Kampfbeginn liegen 4 Sand Scarabs mit 0 ANG in seiner Gruppe, die nicht angreifen können. Solange ein Scarab in seiner Gruppe ist, hat sein Held Hardiness.',   // Elite-Eigenschaft (Nutzer 16.12.2026)
            style: 'control', blurb: 'Zähe Beschützer mit viel Leben und ein schwer gerüsteter Held: Hardiness, Heilung und Naturzauber.',
            hero: 14014, deck: [ // 2x Ka'tali Stonetusk, 2x Ra'waza Stonetusk, 2x Ja'zaron, 2x Uh'gali the Elementalist, 2x Raezi, Akasi, Herald of Nature, 2x Ja'zoona, 2x Fa'tafi, Lu'ka de Wall, Zulbraka, Zy'lah Manslayer, Mazu'kon, Zerzu, Donatello, Shelly, 2x Mark of the Wild, Barkskin, 2x Natural Defenses, 2x Healing Touch, 2x Entangling Roots, 2x Wrath, Rejuvenation, Savage Bear Form, Gift of the Wild, 2x Thorns, Nature's Majesty, Lifebloom, Twig of the World Tree, Blacksoul Polearm, Cold Forged Hammer, Stormrage Cover, Hauberk of Karabor, Stormrage Legguards, Boots of the Resilient, Gloves of the Frozen Glade, Berserker Bracers, Borak's Belt of Bravery, Demon Hide Spaulders, Cloak of the Shadowed Sun, 2x Bane of the Illidari, 2x Tabards of the Illidari, 2x Zalazane, 2x Bolstering Our Defenses
                248, 248, 6165, 6165, 1215, 1215, 13145, 13145, 22117, 22117, 21137, 4192, 4192, 236, 236, 6160, 14202, 276, 21162, 14200, 19041, 2034, 24, 24, 4019, 26, 26, 22, 22, 20, 20, 1030, 1030, 14040, 14041, 4024, 1028, 1028, 1025, 2023, 338, 19192, 7224, 3019, 6212, 3110, 7205, 13172, 10153, 6206, 4257, 12171, 6237, 6237, 6250, 6250, 1310, 1310, 7242, 7242] },
        { id: 'ruuzlu', name: 'Ruuzlu', ab: 'Unantastbar', elite: true, text: 'Trolle des Gegners haben +1 ANG und können nicht von Fähigkeiten des Spielers als Ziel gewählt werden.',
            style: 'midrange', blurb: 'Schwer bewaffnete Leibwache: wenige unantastbare Trolle, viele Waffen und Rüstungen.',
            hero: 30192, deck: [ // 3x Wysko, 2x Tal'zin, 2x Raztu'jor, Nyn'jah, 2x Ez'trin, Zulbraka, Huro'shal Gutwrench, Conqueror Yun'zon, Ginza Darktusk, 2x Toz'jun, 2x Ra'za Wildstorm, 2x Heroic Strike, 2x Fearless Strike, Dual Wield, Weapon Mastery, Cruelty, 2x Execute, 2x Intercept, 2x Double Time, 2x Keys to the Armory, 2x Annihilator, Singing Crystal Axe, Felstriker, 2x Brutality Blade, Arcanite Reaper, Halberd of Smiting, Merciless Gladiator's Greatsword, Lord Alexander's Battle Axe, Golem Skull Helm, Ornate Adamantium Breastplate, Doomplate Legguards, Boots of the Resilient, Stronghold Gauntlets, Berserker Bracers, Slayer's Waistguard, Pauldrons of the Crimson Flight, Riot Shield, 3x A Final Blow, 2x Bane of the Illidari, Big Game Hunter, 2x Zalazane
                4209, 4209, 4209, 3719, 3719, 11187, 11187, 1226, 2158, 2158, 14202, 11180, 11170, 11176, 14194, 14194, 15190, 15190, 142, 142, 23060, 23060, 1127, 7090, 1119, 141, 141, 1121, 1121, 8085, 8085, 10078, 10078, 312, 312, 4289, 1273, 3119, 3119, 313, 1275, 7231, 3030, 290, 1259, 2195, 7205, 300, 10153, 8166, 2202, 11223, 4300, 4300, 4300, 6237, 6237, 348, 1310, 1310] },
    ];
    // Gegner einer Station: Held, Deck und Spielstil ihres Anführers (S02)
    R.applyLeaderDeck = function (enemy, ld) {
        const h = ld && ld.deck && CARDS[ld.hero];
        if (!h) return enemy;
        return Object.assign(enemy, {
            cls: h.class, hero: h.id, faction: h.faction, title: h.name, hp: h.hp || enemy.hp, arch: null,
            deck: ld.deck.slice(), deckSize: ld.deck.length, style: ld.style || enemy.style,
            deckName: ld.name, deckIdea: ld.blurb || '', quote: ld.blurb || ''
        });
    };
    R.leader = id => R.LEADERS.find(l => l.id === id) || null;
    // Kampfbeginn an einer Station: Aufbau durch Elite-Eigenschaften (nicht im Bosskampf). Theka – Panzerschild: 4 Sand Scarabs mit 0 ANG.
    R.leaderSetup = function (s) {
        if (!s || !s.rl || s.rl.boss) return;
        if (R.leaderOn(s, 'theka')) {
            for (let i = 0; i < 4; i++) { const c = makeCardInst(23160, false, 2); c.rlScarab0 = true; c.joinedTurn = 0; putIntoPlay(s, c, 2); }
            process(s);
        }
    };
    R.leaderOn = (s, id) => !!(s && s.rl && s.rl.leaders && s.rl.leaders.includes(id));
    // Fähigkeiten eines Anführers im Akt act: die erste immer, die zweite (ab2/text2) ab Akt 2 (Nutzer 15.12.2026).
    // Der Boss erbt NUR die Grundfähigkeiten der lebenden Anführer (normale und Elite) – keine Akt-2-Fähigkeiten und keine Elite-Zusatzeigenschaften (Nutzer 15.12.2026).
    // Elite-Eigenschaft (et/etText): nur im eigenen Kampf, schon ab Akt 1 (Nutzer 15./16.12.2026).
    R.leaderAbs = (l, act, boss) => !l ? [] : [{ ab: l.ab, text: l.text }].concat(l.et && !boss ? [{ ab: l.et, text: l.etText }] : [], l.ab2 && !boss && (act || 1) >= 2 ? [{ ab: l.ab2, text: l.text2 }] : []);
    // Anführer auf die Stationen verteilen: normale Stationen aus den normalen, Elite-Stationen aus den Elite-Anführern (ohne Wiederholung)
    R.assignLeaders = function (stations) {
        const pool = { fight: R.shuffle(R.LEADERS.filter(l => !l.elite).map(l => l.id)), elite: R.shuffle(R.LEADERS.filter(l => l.elite).map(l => l.id)) };
        for (const n of stations) n.leader = (pool[n.type === 'elite' ? 'elite' : 'fight']).shift() || null;
    };
    const foeTroll = (s, c) => !!c && isAllyLike(c) && ctrlOf(s, c) === 2 && hasType(c, 'Troll');
    R.installLeaderHooks = function () {
        const on = (s, id) => R.leaderOn(s, id);
        // Henker: Berserking; Ruuzlu: +1 ANG; Nekrum: +1/+1 je Leichenfresser-Marke
        STAT_MODS.push((s, c, st) => {
            if (!s || !s.rl || !s.rl.leaders || !c) return 0;
            let n = 0;
            if (st === 'atk' && foeTroll(s, c)) { if (on(s, 'henker')) n += c.damage || 0; if (on(s, 'ruuzlu')) n += 1; }
            if ((st === 'atk' || st === 'hp') && c.tm && c.tm.length) n += c.tm.filter(m => m.k === 'rlNek').length;
            return n;
        });
        // Velratha: Nicht-Token-Verbündete in seiner Gruppe haben Mend 1 (Nutzer 15.12.2026, vorher nur Trolle)
        MEND_EXTRA.push((s, c) => on(s, 'velratha') && !!c && isAllyLike(c) && !c.isToken && ctrlOf(s, c) === 2 ? 1 : 0);
        // Velratha, zweite Fähigkeit ab Akt 2 (Nutzer 15.12.2026) – Wasserschild: "Wasserelementare in ihrer Gruppe haben Protector." Nicht im Bosskampf.
        KW_GAIN.push((s, c, k) => k === 'protector' && !!s && !!s.rl && !s.rl.boss && (s.rl.act || 1) >= 2 && on(s, 'velratha')
            && !!c && isAllyLike(c) && ctrlOf(s, c) === 2 && hasType(c, 'Water Elemental'));
        // Theka: Hardiness
        DMG_PREVENT_N.push((s, t, tpid, src, o, amt) => on(s, 'theka') && foeTroll(s, t) ? Math.min(1, amt) : 0);
        // Theka, Elite-Eigenschaft (Nutzer 16.12.2026) – Panzerschild: 4 Sand Scarabs (23160) zu Kampfbeginn, 0 ANG, können nicht angreifen
        // (R.leaderSetup). Solange irgendein Scarab in seiner Gruppe ist (auch Token von Cryptfiend's Bite), hat sein Held Hardiness. Nicht im Bosskampf.
        STAT_MODS.push((s, c, st) => st === 'atk' && !!c && c.rlScarab0 ? -((CARDS[c.id] || {}).atk || 0) : 0);
        CANT_ATTACK.push((s, c) => !!c && !!c.rlScarab0);
        DMG_PREVENT_N.push((s, t, tpid, src, o, amt) => on(s, 'theka') && !s.rl.boss && !!t && t.type === 'Hero' && tpid === 2
            && alliesOf(getPlayer(s, 2)).some(x => hasType(x, 'Scarab')) ? Math.min(1, amt) : 0);
        // Ruuzlu: nicht Ziel von Fähigkeiten des Spielers
        UNTARGET_BY.push((s, c, byPid, card) => on(s, 'ruuzlu') && byPid === 1 && !!card && card.type === 'Ability' && foeTroll(s, c));
        // Sandarr der Wüstenräuber: der erste Troll, der in einem Zug in die Gruppe kommt, hat Ferocity
        KW_GAIN.push((s, c, k) => k === 'ferocity' && !!c && on(s, 'duene') && s.rl.dueU === c.uid && s.rl.dueT === s.turn);
        onEvt('allyEnters', (s, d) => {
            if (!on(s, 'duene') || !d || d.pid !== 2 || s.rl.dueT === s.turn) return;
            const c = findCharacter(s, d.uid); if (!foeTroll(s, c)) return;
            s.rl.dueT = s.turn; s.rl.dueU = c.uid;
        });
        // Sandarr, zweite Fähigkeit ab Akt 2 (Nutzer 15.12.2026) – Raubzug: "Fügt der Troll, der durch Sturmlauf Ferocity bekommt, in diesem Zug
        // dem Helden des Spielers Kampfschaden zu oder zerstört einen Verbündeten des Spielers durch Kampfschaden, zieht Sandarr eine Karte."
        // Nur Kampfschaden (angreifend oder verteidigend); Zerstörung beim Auflösen geprüft (nach den Prüfungen vor der Priorität). Nicht im Bosskampf.
        onEvt('dmg', (s, d) => {
            if (!on(s, 'duene') || s.rl.boss || (s.rl.act || 1) < 2 || !d || !d.combat || !(d.amt > 0) || s.gameOver) return;
            if (s.rl.dueT !== s.turn || d.src !== s.rl.dueU) return;
            const t = findCharacter(s, d.tgt), src = findCharacter(s, d.src); if (!t || !src || ctrlOf(s, t) !== 1) return;
            if (t.type === 'Hero') pushTrig(s, 2, src.id, [{ op: 'call', k: 'E:rlRaid', a: {} }]);
            else if (isAllyLike(t) && d.fatal) pushTrig(s, 2, src.id, [{ op: 'call', k: 'E:rlRaid', a: { uid: t.uid } }]);
        });
        // Zum'rah, Elite-Eigenschaft (Nutzer 16.12.2026) – Grabwache: "Muss der Spieler eine Karte abwerfen, kommt ein Ghul-Token 1/1 in seine Gruppe."
        // Ghul 1/1 = Token von Lord Anton Lightbane (16571). Nur im eigenen Kampf, nicht im Bosskampf.
        onEvt('discarded', (s, d) => {
            if (!on(s, 'zumrah') || s.rl.boss || !d || d.pid !== 1 || s.gameOver) return;
            pushTrig(s, 2, getPlayer(s, 2).hero.id, [{ op: 'call', k: 'E:rlGrave', a: {} }]);
        });
        EK.rlGrave = s => {
            if (s.gameOver) return;
            L(s, tr("✦ Grabwache: Ein Ghul kommt in Zum'rahs Gruppe."), 'log-hit', 2);
            makeToken(s, 16571, 2);
        };
        EK.rlRaid = (s, a) => {
            if (s.gameOver) return;
            if (a.uid) { const l = locate(s, a.uid); if (l && isInPlayZone(l.zone)) return; }   // Verbündeter nicht zerstört (z. B. verhindert)
            L(s, tr('✦ Raubzug: Sandarr zieht eine Karte.'), 'log-hit', 2);
            drawCards(s, getPlayer(s, 2), 1);
        };
        // Henker, zweite Fähigkeit ab Akt 2 (Nutzer 15.12.2026): "Kommt ein Troll mit mindestens 2 Leben in seine Gruppe, fügt sein Held ihm
        // 1 Nahkampfschaden zu." Ausgelöster Effekt (Quelle: sein Held); Leben = verbleibende Gesundheit, beim Betreten und beim Auflösen geprüft.
        const trollLife = (s, c) => hpOf(s, c) - (c.damage || 0);
        onEvt('allyEnters', (s, d) => {
            if (!on(s, 'henker') || s.rl.boss || (s.rl.act || 1) < 2 || !d || d.pid !== 2 || s.gameOver) return;   // nicht im Bosskampf (erbt nur Grundfähigkeiten)
            const c = findCharacter(s, d.uid); if (!foeTroll(s, c) || trollLife(s, c) < 2) return;
            pushTrig(s, 2, c.id, [{ op: 'call', k: 'E:rlGoad', a: { uid: c.uid } }]);
        });
        EK.rlGoad = (s, a) => {
            const c = findCharacter(s, a.uid); if (s.gameOver || s.rl.boss || !foeTroll(s, c) || trollLife(s, c) < 2) return;
            L(s, tr`✦ Anstacheln: Der Held des Gegners fügt ${c.name} 1 Nahkampfschaden zu.`, '', 2);
            dealDamage(s, { src: getPlayer(s, 2).hero.uid, srcPl: 2, tgt: c.uid, amt: 1, dt: 'Melee' });
        };
        // Antu'sul, zweite Fähigkeit ab Akt 2 (Nutzer 15.12.2026) – Giftzahn: "Fügt eine seiner Schlangen beim Angriff einem Verbündeten
        // Kampfschaden zu, wird dieser zerstört." Nur als Angreifer (s.battle.att), auch gegen einen Protector; nicht gegen Helden, nicht im Bosskampf.
        onEvt('dmg', (s, d) => {
            if (!on(s, 'antusul') || s.rl.boss || (s.rl.act || 1) < 2 || !d || !d.combat || !(d.amt > 0) || s.gameOver) return;
            if (!s.battle || s.battle.att !== d.src) return;
            const src = findCharacter(s, d.src), t = findCharacter(s, d.tgt);
            if (!src || ctrlOf(s, src) !== 2 || !hasType(src, 'Snake') || !t || !isAllyLike(t) || ctrlOf(s, t) !== 1) return;
            pushTrig(s, 2, src.id, [{ op: 'call', k: 'E:rlFang', a: { uid: t.uid } }]);
        });
        EK.rlFang = (s, a) => {
            const t = findCharacter(s, a.uid); if (!t || s.gameOver) return;
            L(s, tr`✦ Giftzahn: ${t.name} wird zerstört.`, 'log-hit', 2);
            destroy(s, t);
        };
        // Antu'sul: Schlange zu Beginn jedes Zuges – seines und des Spielers (Nutzer 14.12.2026: "Zu Beginn jeden Zuges wird eine Schlange beschworen")
        onEvt('startOfTurn', (s, d) => { if (on(s, 'antusul') && d && !s.gameOver) pushTrig(s, 2, 9601, [{ op: 'call', k: 'E:rlSnake', a: {} }]); });
        EK.rlSnake = s => { if (!s.gameOver) { L(s, tr`✦ Schlangenruf: Eine Schlange schlängelt sich in die Gruppe.`, '', 2); makeToken(s, 9601, 2); } };
        onEvt('died', (s, d) => {
            if (!s || !s.rl || !s.rl.leaders || !d || !d.snap || s.gameOver) return;
            const sn = d.snap, ally = sn.type === 'Ally' || !!CARDS[sn.id] && isAllyLike(CARDS[sn.id]);
            // Nekrum: Verbündeter des Spielers zerstört → ein Troll des Gegners +1/+1 (der stärkste)
            if (on(s, 'nekrum') && ally && sn.wasCtrl === 1) {
                const t = getPlayer(s, 2).allies.filter(c => foeTroll(s, c)).sort((a, b) => (atkOf(s, b, {}) + hpOf(s, b)) - (atkOf(s, a, {}) + hpOf(s, a)))[0];
                if (t) { addTM(t, { k: 'rlNek' }); L(s, tr`✦ Leichenfresser: ${t.name} erhält +1/+1.`, '', 2); }
            }
            // Zum'rah: zerstörter Troll kommt einmal zurück (nicht Tokens, nicht schon zurückgekehrte)
            if (on(s, 'zumrah') && ally && sn.wasCtrl === 2 && sn.owner === 2 && !sn.isToken && sn.dest === 'graveyard'
                && hasType(CARDS[sn.id] || {}, 'Troll') && !(sn.tm || []).some(m => m.k === 'rlZum'))
                pushTrig(s, 2, sn.id, [{ op: 'call', k: 'E:rlZum', a: { uid: sn.uid } }]);
        });
        EK.rlZum = (s, a) => {
            const p = getPlayer(s, 2), i = p.graveyard.findIndex(c => c.uid === a.uid); if (i < 0 || s.gameOver) return;
            const c = p.graveyard.splice(i, 1)[0];
            addTM(c, { k: 'rlZum' }); addTM(c, { k: 'addType', t: 'Undead' });
            L(s, tr`✦ Untotenträger: ${c.name} erhebt sich als Untoter.`, 'log-hit', 2);
            putIntoPlay(s, c, 2, { damage: Math.max(0, ((CARDS[c.id] || {}).hp || 1) - 1) });
        };
    };
    // Sezz'ziz – Psychischer Schrei: nach dem Stören nimmt der Spieler eine eigene Karte im Spiel auf die Hand; Sezz'ziz wählt die teuerste,
    // ein Token nur, wenn sonst nichts da ist (Tokens hören auf der Hand auf zu existieren)
    R.psychicScream = function (s) {
        const p = getPlayer(s, 1);
        const all = [...p.allies, ...p.hero.weapons, ...p.hero.armors, ...p.ongoing].filter(c => c && findCharacter(s, c.uid));
        if (!all.length) return null;
        const pick = all.slice().sort((a, b) => (!!a.isToken - !!b.isToken) || ((b.cost || 0) - (a.cost || 0)))[0];
        L(s, tr`✦ Psychischer Schrei: ${pick.name} muss zurück auf die Hand.`, 'log-hit', 2);
        bounce(s, pick);
        return pick;
    };
    R.ritualOn = s => !!(s && s.rl && s.rl.ritual != null);
    R.ritualTn = (s, pid) => ((s.rl.tn || {})[pid]) || 0;
    // Nächster Gegnerzug mit Opfer (null: in diesem Kampf keines mehr)
    R.ritualNext = s => { for (let n = R.ritualTn(s, 2) + 1; n <= 60; n++) { if (R.ritualTurn(s, n)) return n; if (n > 11 && !s.rl.boss) return null; } return null; };
    // Preis des nächsten Opfers: (Nummer des Opferzugs − 1)
    R.ritualPrice = s => Math.max(0, (R.ritualNext(s) || 0) - 1);
    // Vorwarnung im Spielerzug direkt vor einem Opferzug (Nutzer 15.12.2026): Held bereit lassen und (Preis) offen halten
    R.ritualWarnNow = s => R.ritualOn(s) && s.activePlayer === 1 && R.ritualNext(s) === R.ritualTn(s, 2) + 1;
    // Stören als Reaktion im Gegnerzug (Nutzer 15.12.2026): Zu Beginn des Opferzugs opfert Ukorz; der Spieler darf darauf antworten –
    // Held erschöpfen und (Zug − 1) zahlen, dann bleibt das +1 aus. Kann er nicht (Held erschöpft / zu wenig bereite Ressourcen),
    // sagt ihm ein Fenster warum, und der Zähler steigt. true oder Grund (Text).
    R.ritualCanStop = function (s, n) {
        const p = getPlayer(s, 1);
        if (p.hero.exhausted) return tr('Dein Held ist erschöpft.');
        if (getReadyRes(p) < n - 1) return tr`Du brauchst ${n - 1} bereite Ressourcen (du hast ${getReadyRes(p)}).`;
        return true;
    };
    EK.rlRitual = (s, a) => {
        if (s.gameOver || !R.ritualOn(s)) return;
        const n = a.n, can = R.ritualCanStop(s, n);
        if (can === true) {
            ask(s, { pid: 1, prompt: tr`Ukorz opfert einen Gefangenen! Ritual stören? Dein Held wird erschöpft und du zahlst (${n - 1}).`, src: tr('Ritual'),
                opts: [{ label: tr`Stören (${n - 1})`, v: 1, ai: 1 }, { label: tr('Nicht stören'), v: 0, ai: 0 }], k: 'E:rlRitualAns', a, auto: false });
        } else if (s.real && (s.humans || []).includes(1)) {
            ask(s, { pid: 1, prompt: tr`Ukorz opfert einen Gefangenen! Du kannst das Ritual nicht stören: ${can}`, src: tr('Ritual'),
                opts: [{ label: tr('OK'), v: 0, ai: 0 }], k: 'E:rlRitualAns', a, auto: false });
        } else EK.rlRitualAns(s, a, 0);
    };
    EK.rlRitualAns = (s, a, v) => {
        if (s.gameOver || !R.ritualOn(s)) return;
        const p = getPlayer(s, 1);
        if (v === 1 && R.ritualCanStop(s, a.n) === true && payRes(p, a.n - 1)) {
            exhaust(s, p.hero);
            (s.rl.ritualStop || (s.rl.ritualStop = {}))[a.n] = true;
            L(s, tr('⛧ Du störst das Ritual: kein Opfer in diesem Zug.'), '', 1);
            if (R.leaderOn(s, 'sezz')) s.rl.scream = R.psychicScream(s) ? s.turn : null;
            return;
        }
        s.rl.ritual++;
        L(s, tr`⛧ Opferritual: Der Ritualzähler steigt auf ${s.rl.ritual}.`, 'log-hit', 2);
    };
    // Gahz'rilla (S02-Boss, Nutzer 14.12.2026): nur der Boss des Akts (boss.gahz) kann die echte Karte 25015 beschwören, einmal pro Kampf,
    // in seinem Zug, sobald er die Kosten nach dem aktuellen Ritualzähler zahlen kann: 0–2 gar nicht, 3–5 (9), 6–8 (7), ab 9 (5).
    // Sie hat zusätzlich Will of the Forsaken (dauerhaft, nur sie selbst – die Hydren nicht).
    R.GAHZ_ID = 25015;
    R.gahzOn = s => R.ritualOn(s) && !!s.rl.boss && !!(R.scen(s.rl.scen).boss || {}).gahz;
    R.gahzCost = s => { const r = s.rl.ritual || 0; return r < 3 ? null : r < 6 ? 9 : r < 9 ? 7 : 5; };
    R.gahzTry = function (s) {
        if (!R.gahzOn(s) || s.rl.gahzDone || s.gameOver || s.activePlayer !== 2 || s.phase !== 'main') return false;
        if (s.pending || (s.chain && s.chain.length) || s.battle || (s.waitTrig && s.waitTrig.length)) return false;
        const cost = R.gahzCost(s), p = getPlayer(s, 2);
        if (cost == null || !CARDS[R.GAHZ_ID] || getReadyRes(p) < cost || !payRes(p, cost)) return false;
        s.rl.gahzDone = true;
        const c = makeCardInst(R.GAHZ_ID, false, 2);
        addTM(c, { k: 'forsaken' });
        L(s, tr`🐉 Ukorz zahlt (${cost}) und beschwört Gahz'rilla aus dem heiligen Teich!`, 'log-hit', 2);
        putIntoPlay(s, c, 2);
        return true;
    };
    R.installRitualHooks = function () {
        onEvt('startOfTurn', (s, d) => {
            if (!R.ritualOn(s) || !d) return;
            const tn = s.rl.tn || (s.rl.tn = { 1: 1, 2: 0 });
            tn[d.pid] = (tn[d.pid] || 0) + 1;
            if (d.pid !== 2 || !R.ritualTurn(s, tn[2])) return;
            pushTrig(s, 2, getPlayer(s, 2).hero.id, [{ op: 'call', k: 'E:rlRitual', a: { n: tn[2] } }]);   // Opfer – der Spieler darf darauf reagieren
        });
    };
    R.FINALES = [];
    // Aufgeben (Nutzer 07.12.2026): zurück zum Knoten, von dem man kam (kein Fortschritt, keine Belohnung), höchstens 3x pro Run
    // (über alle Akte), beim Boss nicht möglich. Kosten seit 09.12.2026: 2 zufällige Flüche ins Deck (statt −20 % maximales Leben).
    R.SURRENDER_MAX = 3;
    R.SURRENDER_CURSES = 2;
    R.canSurrender = (run, enemy, station) => !!run && !(enemy && enemy.isBoss) && (station
        // Station (S02, Nutzer 14.12.2026): statt Flüchen +1 Ritualzähler, die Station bleibt gesperrt; eigenes Limit je Akt, nicht das Run-Limit
        ? ((run.st && run.st.blocked) || []).length < R.ST_SURRENDER_MAX
        : (run.surrenders || 0) < R.SURRENDER_MAX);

    // ---------------------------------------------------------------- Flüche (Nutzer 09.12.2026)
    // Eigene Karten nur fürs Spielerdeck im Roguelike (kommen über Ereignisse und Aufgeben). Für alle gilt: nicht als Ressource
    // legbar (noResource, engine.js) und beim Abwerfen auf die maximale Handgröße (CR 415.4b) nicht abwerfbar (noHandDiscard).
    // Ausspielkosten nur bei Flüchen, die auf der Hand schaden; ausgespielt sind sie nur für diesen Kampf weg (Friedhof) –
    // dauerhaft loswerden nur beim Händler, am Lagerfeuer oder über Ereignisse. isToken: außerhalb des Roguelike unsichtbar
    // (Deckbau, Booster, Pools, Kartentests).
    const CURSE_RULE = "Curse. Can't be placed as a resource. Can't be discarded due to maximum hand size.";
    R.CURSES = [
        { id: 'RLCURSE_burden', name: 'Burden', cost: 0, unplayable: true, text: CURSE_RULE + " This card can't be played." },
        { id: 'RLCURSE_guilt', name: "Survivor's Guilt", cost: 2, text: CURSE_RULE + ' At the start of your turn, if this card is in your hand, your hero takes 2 damage.' },
        { id: 'RLCURSE_whispers', name: 'Whispering Voices', cost: 1, text: CURSE_RULE + ' At the end of your turn, if this card is in your hand, discard another random card.' },
        { id: 'RLCURSE_betrayal', name: 'Betrayal', cost: 2, text: CURSE_RULE + " While this card is in your hand, your hero doesn't ready." },
        { id: 'RLCURSE_fever', name: 'Swamp Fever', cost: 2, text: CURSE_RULE + ' While this card is in your hand, the first card you play each turn costs (1) more.' }
    ];
    for (const c of R.CURSES) {
        CARDS[c.id] = { id: c.id, name: c.name, type: 'Ability', cost: c.cost, text: c.text, typeLine: 'Ability—Curse', subtypes: ['Curse'],
            rlCurse: true, isToken: true, noResource: true, noHandDiscard: true, allowedClasses: [], allowedFactions: [], rarity: 'Common' };
        FX[c.id] = c.unplayable ? { canPlay: () => tr('Dieser Fluch kann nicht gespielt werden.'), resolve: () => { } } : { resolve: () => { } };
    }
    R.isCurse = id => !!(CARDS[id] && CARDS[id].rlCurse);
    R.randomCurse = () => R.pick(R.CURSES).id;
    const curseIn = (p, id) => p.hand.filter(c => c.id === id);
    FX.RLCURSE_guilt.k = { go: (s, a) => { const p = getPlayer(s, a.pid); for (const c of curseIn(p, 'RLCURSE_guilt')) { L(s, tr`☠ ${c.name}: 2 Schaden an deinem Helden.`, '', p.id); dealDamage(s, { src: p.hero.uid, tgt: p.hero.uid, amt: 2, sp: p.id }); } } };
    FX.RLCURSE_whispers.k = { go: (s, a) => { const p = getPlayer(s, a.pid);
        for (const w of curseIn(p, 'RLCURSE_whispers')) { if (!p.hand.includes(w)) continue; const other = p.hand.filter(c => c !== w); if (!other.length) continue;
            const c = R.pick(other); L(s, tr`☠ ${w.name}: ${c.name} wird abgeworfen.`, '', p.id); EK.discardDo(s, {}, c.uid); } } };
    // Hooks (einmalig, R.installHooks): Zugbeginn/Zugende, Bereitmachen des Helden, Kosten der ersten Karte
    R.installCurseHooks = function () {
        onEvt('startOfTurn', (s, d) => { if (s.rl && d && curseIn(getPlayer(s, d.pid), 'RLCURSE_guilt').length) trig(s, { id: 'RLCURSE_guilt', k: 'go', a: { pid: d.pid } }); });
        onEvt('endOfTurn', (s, d) => { if (s.rl && d && curseIn(getPlayer(s, d.pid), 'RLCURSE_whispers').length) trig(s, { id: 'RLCURSE_whispers', k: 'go', a: { pid: d.pid } }); });
        onEvt('cardPlayed', (s, d) => { if (s.rl && d) (s.rl.played1 || (s.rl.played1 = {}))[d.pid] = s.turn; });
        READY_BLOCK.push((s, c) => !!(s.rl && c && c.type === 'Hero' && curseIn(getPlayer(s, ctrlOf(s, c)), 'RLCURSE_betrayal').length));
        COST_MODS.push((s, pid, card) => {
            if (!s.rl || (s.rl.played1 || {})[pid] === s.turn) return 0;
            return curseIn(getPlayer(s, pid), 'RLCURSE_fever').length;
        });
    };
    // Szenarien eines Runs: bis zu 3 verschiedene aus dem Szenariopool (Akt 1–3), dahinter 1 aus dem Finale-Pool (Akt 4)
    // Lokaler Test (Nutzer 15.12.2026): R.TEST_ACT1 = Szenario, das immer Akt 1 ist (auch mit wip) – null = normale Auswahl. Regeltests setzen es zurück.
    R.TEST_ACT1 = null;
    R.planScenarios = function () {
        const first = R.TEST_ACT1 && R.SCENARIOS.some(x => x.id === R.TEST_ACT1) ? [R.TEST_ACT1] : [];
        const list = first.concat(R.shuffle(R.SCENARIOS.filter(x => !x.wip && !first.includes(x.id)).map(x => x.id))).slice(0, 3);
        if (R.FINALES.length) list.push(R.pick(R.FINALES).id);
        return list;
    };
    R.scen = id => R.SCENARIOS.concat(R.FINALES).find(x => x.id === id) || R.SCENARIOS[0];
    R.scenId = (run, act) => (run && run.scen && run.scen[(act || run.act || 1) - 1]) || R.SCENARIOS[0].id;
    R.block = (act, run) => R.scen(R.scenId(run, act));                                     // Szenario des Akts im Run
    R.actCount = run => (run && run.scen && run.scen.length) || 1;
    // Kartenpool: Nutzerwunsch – alle 12 Sets (Azeroth bis Icecrown) sind von Anfang an freigeschaltet (feste Liste, nicht aus den Akt-Blöcken).
    R.ALL_SETS = [1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    R.actSets = () => R.ALL_SETS.slice();
    R.setOf = cd => (cd && cd.set) ? cd.set : 1;
    R.heroClassOf = function (run) {
        const cd = run && CARDS[run.hero];
        return (cd && cd.class) || (run && run.clsEn) || 'Neutral';
    };
    R.heroTalentOf = function (run) {
        const cd = run && CARDS[run.hero];
        return (cd && cd.talent) || null;
    };
    // Synthetischer Boss-Held: nutzt das Bild/den Namen des Originalhelden, aber eine
    // spielbare Klasse/Fraktion, damit die KI ihre Karten legal ausspielen kann.
    R.bossHero = function (sid) {
        const b = R.scen(sid), spec = b.boss, id = 900000 + (parseInt(String(b.id).replace(/\D/g, ''), 10) || 0);
        if (!CARDS[id]) {
            const base = CARDS[spec.hero] || CARDS[8];
            CARDS[id] = {
                ...base, id, type: 'Hero', name: tr(spec.name),
                class: spec.cls || base.class, faction: spec.faction || base.faction,
                talent: spec.talent === undefined ? base.talent : spec.talent,
                hp: spec.hp || base.hp, scourge: !!spec.scourge, traitorCards: !!spec.traitorCards, isRlBoss: true,
                ...(spec.text ? { text: tr(spec.text) } : {})
            };
            FX[id] = FX[spec.hero] || {};
        }
        return id;
    };

    // Helden der Gegner (Horde) je Klasse
    R.ENEMY_HERO = { Warrior: 9, Mage: 15, Hunter: 14, Priest: 12, Rogue: 11, Shaman: 10, Warlock: 2, Druid: 16, Paladin: 4 };

    // ---------------------------------------------------------------- Kartenpool
    R.CARD_CACHE = {};
    // Karten, die es im Roguelike gar nicht gibt – weder für den Spieler noch für Gegner
    // (Barak the Shamed war hier seit 08.12.2026; Nutzer 10.12.2026: wieder im Spieler- und Gegnerpool)
    R.RL_EXCLUDE = new Set([]);
    R.ENEMY_EXCLUDE = new Set([]);                                                             // nur für Gegner gesperrte Karten
    R.isPoolCard = function (cd) {
        if (!cd || !cd.id || typeof cd.id !== 'number') return false;
        if (!['Ally', 'Ability', 'Weapon', 'Armor', 'Item', 'Quest', 'Location', 'Master Hero'].includes(cd.type)) return false;   // Master-Helden: Deckkarten (CR 301.4)
        // Karten, die nicht (vollständig) umgesetzt sind (CARD_ISSUES, cards.js: Hearthstone, Lady Katrana Prestor, Through the
        // Dark Portal …), gibt es im Roguelike nicht – weder im Draft noch in Beute, Händler, Ereignissen oder Gegner-Decks (Nutzer)
        if (typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[cd.id]) return false;
        // Set 1 (Heroes of Azeroth) hat kein set/num – dort dient die ID als Kartennummer.
        const set = R.setOf(cd);
        if (!cd.num && set !== 1) return false;
        if (cd.isToken || (typeof TOKEN_IMG !== 'undefined' && TOKEN_IMG[cd.id])) return false;
        if (cd.rarity === 'Hero') return false;
        if (cd.text && /Deckbuilding:/i.test(cd.text)) return false;
        if (cd.noRoguelike) return false;
        if (R.RL_EXCLUDE.has(cd.id)) return false;
        return true;
    };
    // cls = englischer Klassenname (z. B. "Warrior"). act = 1..4; ohne act = alle Akte.
    // opts: heroId, talent, scourge, traitorCards, race.
    // Waffen, die nicht zur Spielweise des Talentbaums passen, gibt es im Roguelike nicht (Draft, Beute, Händler, Ereignisse,
    // Gegner-Decks) – erlaubt bleiben sie nach den Regeln trotzdem. Vorgaben des Nutzers:
    //  - Schamane Enhancement: keine Stäbe.
    //  - Jäger: von den Stäben nur solche für Fernkampfwaffen (Lok'delar, Stave of the Ancient Keepers).
    //  - Druide Feral: Cat/Bear Form enden, sobald er mit einer Waffe zuschlägt – nur Waffen mit einem Effekt, der ohne Zuschlagen
    //    und ohne Erschöpfen des Helden wirkt (Braxxis' Staff of Slumber, Zerstören für einen Effekt, Aktivieren, Dauereffekte).
    R.weaponFitsStyle = function (cd, cls, talent) {
        if (!cd || cd.type !== 'Weapon') return true;
        const staff = cd.wsub === 'Staff';
        if (cls === 'Shaman' && talent === 'Enhancement') return !staff;
        if (cls === 'Hunter' && staff) return /Ranged weapons?/i.test(cd.text || '');
        if (cls === 'Druid' && talent === 'Feral') return R.weaponWorksUnstruck(cd);
        return true;
    };
    // Hat die Waffe einen Effekt, der wirkt, ohne mit ihr zuzuschlagen und ohne den Helden zu erschöpfen?
    // Je Absatz (<p>): Kräfte "Kosten >>> Effekt" zählen, wenn die Kosten den Helden nicht erschöpfen; sonstige Absätze, wenn sie
    // sich nicht nur auf das Zuschlagen/den Kampf mit dieser Waffe beziehen (Strike, Kampfschaden, ATK der Waffe, Keywords).
    R.weaponWorksUnstruck = function (cd) {
        const txt = String((cd && cd.text) || '').replace(/\([^)]*\)/g, ' ');           // Erinnerungstexte in Klammern ignorieren
        if (/\bForm\b/.test(txt)) return true;                                           // Braxxis: verbessert ihn in Gestalt
        for (const raw of txt.split(/<p>/i)) {
            const s = raw.trim(); if (!s) continue;
            const strikeOnly = x => /\bstrike|(?<!non-)combat damage|(dealt|damage) with this weapon|this weapon has|ATK counter|Long-?Range|Dual Wield|Thrown/i.test(x);
            if (s.includes('>>>')) { const [cost, eff] = s.split('>>>'); if (!/Exhaust your hero/i.test(cost) && !strikeOnly(eff)) return true; continue; }
            // "When your hero attacks" / "while attacking": wirkt auch beim Angriff in Gestalt ohne Zuschlagen (Hammer of the Naaru)
            if (strikeOnly(s) && !/When your hero attacks|while (your hero is )?attacking/i.test(s.replace(/this weapon has[^.]*\./gi, ''))) continue;
            if (/enters play exhausted|^[A-Z][a-z]+ Reputation$/i.test(s)) continue;
            return true;
        }
        return false;
    };
    // Karten, die der Spieler im Roguelike nie angeboten bekommt (Draft, Beute, Händler, Ereignisse) – Gegner dürfen sie spielen.
    // Nutzer: Karten, deren einziger Effekt eine Karte "aus der Sammlung" holt – Auswahl aus ~1400 Karten ohne Suche.
    // Rite of Vision (1306), Ritual of Summoning (8074), Flash of Brilliance (12045)
    // Nutzer 27.12.2026: Wyneth Harridan (224), Exorcism (4057), Banish (4103) – Zerstören/Entfernen nur gegen seltene Völker, komplett raus
    R.PLAYER_BANNED = new Set([1306, 8074, 12045, 224, 4057, 4103]);
    // Nutzerwunsch: Die Kartenauswahl des SPIELERS (Draft, Beute, Händler, Ereignisse) ist auf Block 1 und 2 plus Drums of War begrenzt
    // (Sets 1–3, 6–8, 9). Gegner (opts.enemy) nutzen weiter alle Sets. Todesritter-Klassenkarten bleiben Ausnahme (siehe unten).
    // Spielerpool (Nutzer 02.12.2026): Block 1 (1–3), Block 2 (6–8), Drums (9), Death Knight Starter Set (20) und die für Spieler
    // offiziellen Karten des Black Temple Raid (33: Fel Geyser, Charming Courtesan …). Dazu R.RAID_SETS (Schatzkarten).
    // Master-Helden sind spielbare Deckkarten (CR 301.4) und gehören zum Pool – nur Illidan Stormrage nicht für den Spieler.
    // Nutzer 10.12.2026: dazu Drums of War Crafted (21) und Burning Crusade Crafted (22)
    // Nutzer 27.12.2026: dazu Fields of Honor (11) – nicht Blood of Gladiators (10, Arena-Gladiatoren passen nicht ins Roguelike)
    R.PLAYER_SETS = [1, 2, 3, 6, 7, 8, 9, 11, 20, 21, 22, 33];
    R.PLAYER_EXCLUDE = new Set([3301]);
    // Raid-Sets (Treasure): Onyxia's Lair 4, Molten Core 5, Magtheridon's Lair 16, Black Temple 17, Naxxramas 18, Icecrown Citadel 19 –
    // gehören zum Kartenpool von Spieler und Gegnern (Nutzer 02.12.2026)
    R.RAID_SETS = [4, 5, 16, 17, 18, 19];
    // Für den Spieler ohne Icecrown Citadel (19, schon vom neuen Hersteller Cryptozoic – Nutzer 09.12.2026); Gegner behalten alle Raid-Sets
    R.PLAYER_RAID_SETS = R.RAID_SETS.filter(st => st !== 19);
    // Nutzer 02.12.2026: Todesritter-Verbündete aus dem Death Knight Starter Set (20) und Block 4 (Scourgewar 12, Wrathgate 13,
    // Icecrown 14) gehören zur allgemeinen Verbündeten-Auswahl des Spielers (jede Klasse, Fraktionsregeln wie sonst).
    R.DK_ALLY_SETS = [12, 13, 14, 20];
    // Todesritter-Klassenkarten: nichts, was erst nach Block 4 erschienen ist (Worldbreaker = Set 30 und alle späteren Sets)
    R.DK_LATE_SET = 30;
    const isDkAlly = cd => cd.type === 'Ally' && (cd.allyClass === 'Death Knight' || (cd.allyTypes || []).includes('Death Knight'));
    R.poolFor = function (cls, faction, act, opts = {}) {
        // Spieler: PLAYER_SETS + Raid-Schatzkarten. Gegner dürfen ALLE Karten haben (Nutzer 02.12.2026) – kein Set-Filter.
        const sets = opts.enemy ? null : new Set(R.PLAYER_SETS.concat(R.PLAYER_RAID_SETS));
        const talent = opts.talent !== undefined ? opts.talent : null;
        const key = (opts.enemy ? 'E|' : 'P|') + cls + '|' + faction + '|' + (act || 0) + '|' + (talent || '') + '|' +
            (opts.scourge ? 's' : '') + (opts.traitorCards ? 't' : '') + '|' + (opts.heroId || 0) + '|' + (opts.enemy ? '' : (opts.anomaly || '') + (opts.anomCards ? '+' : ''));
        if (R.CARD_CACHE[key]) return R.CARD_CACHE[key];
        // Berufe des Helden (typeLine) für "<Beruf> Hero Required" (Crafted-Karten, engine.js cardMatchesPlayer/profsOf)
        const realHero = opts.heroId && CARDS[opts.heroId];
        const hero = {
            id: opts.heroId || -1, class: cls, faction, talent, type: 'Hero', typeLine: realHero ? realHero.typeLine || '' : '',
            scourge: !!opts.scourge, traitorCards: !!opts.traitorCards, race: opts.race || null
        };
        const fake = { hero, faction, className: cls };
        const out = [];
        for (const k of Object.keys(CARDS)) {
            const id = Number(k);
            if (!Number.isFinite(id) || String(id) !== k) continue;             // keine synthetischen IDs
            const cd = CARDS[id];
            if (!R.isPoolCard(cd)) continue;
            // Unlimited-Karten nie für den Spieler (Nutzer 30.11./01.12.2026; damals erlaubte der Draft nur 2 Kopien je Karte):
            // einzeln taugen sie nichts (Unlimited-Verbündete, The Green Hills of Stranglethorn). Gegner dürfen sie spielen.
            if (!opts.enemy && cd.unlimited) continue;
            if (!opts.enemy && cd.arena && cd.type === 'Ally') continue;                    // Arena-Verbündete nie für den Spieler, auch nicht in Anomalien (Nutzer 27.12.2026)
            // Todesritter gibt es erst ab scourgewar: ihre Klassenkarten gehören von Anfang an zum Pool – für den Spieler nur bis Block 4
            // (Nutzer 02.12.2026: nichts ab Worldbreaker). Todesritter-Verbündete aus Block 4 und dem DK-Starter-Set für jede Klasse.
            const st = R.setOf(cd);
            const dkClassCard = cls === 'Death Knight' && (cd.allowedClasses || []).includes(cls) && (opts.enemy || st < R.DK_LATE_SET);
            const dkAlly = !opts.enemy && R.DK_ALLY_SETS.includes(st) && isDkAlly(cd);
            const anomAlly = !opts.enemy && opts.anomaly && R.anomalyFits(opts.anomaly, cd, !!opts.anomCards, cls);   // Anomalie des Runs (R.ANOMALIES); Zusatzkarten nur mit anomCards
            if (sets && !sets.has(st) && !dkClassCard && !dkAlly && !anomAlly) continue;
            if (!opts.enemy && R.PLAYER_EXCLUDE.has(id)) continue;                       // Nutzer 02.12.2026: Illidan (Master-Held) nicht für den Spieler
            // Shadowstrike ("If your hero has Enchanting, draw two cards") nur für Helden mit Enchanting (Nutzer 27.12.2026)
            if (!opts.enemy && id === 3127 && !(realHero && profsOf(realHero).includes('Enchanting'))) continue;
            if (opts.enemy && R.ENEMY_EXCLUDE.has(id)) continue;
            let ok = false;
            // Gegner ohne Talent-Einschränkung (Nutzer 15.12.2026): Talent- und Traitor-Karten passen zu jedem Gegner-Helden
            try { ok = cardMatchesPlayer(cd, fake) && (opts.enemy || talentReqOk(cd, hero)) && R.weaponFitsStyle(cd, cls, talent); } catch (e) { ok = false; }
            if (ok) out.push(cd);
        }
        R.CARD_CACHE[key] = out;
        return out;
    };
    // Karten einer Klasse (für die Identität der Startdecks / Belohnungen)
    R.classCards = function (pool, cls) {
        return pool.filter(c => c.allyClass === cls || (c.allowedClasses || []).includes(cls));
    };

    // ---------------------------------------------------------------- Deckbau
    // size Karten, maximal 2 Kopien je Karte. Feste Manakurve ohne Verschiebung (Nutzer 06.12.2026).
    // Alle Sets gleich wahrscheinlich (keine Block-Gewichtung).
    R.buildDeck = function (cls, faction, size, opts = {}) {
        const pool = R.poolFor(cls, faction, opts.act || 0, { ...opts, enemy: true });                  // Deckbau gilt nur für Gegner: alle Sets
        if (!pool.length) return [];
        const curve = [1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6];
        const counts = {}, deck = [];
        const classPool = R.classCards(pool, cls);
        const allies = pool.filter(c => c.type === 'Ally');
        const abilities = pool.filter(c => c.type === 'Ability');
        const equips = pool.filter(c => ['Weapon', 'Armor', 'Item'].includes(c.type));
        const quests = pool.filter(c => c.type === 'Quest');
        const locs = pool.filter(c => c.type === 'Location');
        const classAllies = classPool.filter(c => c.type === 'Ally');
        const classAbilities = classPool.filter(c => c.type === 'Ability');
        const classEquips = classPool.filter(c => ['Weapon', 'Armor', 'Item'].includes(c.type));
        // Keine Block-Gewichtung (Nutzer 05.12.2026): alle Sets gleich wahrscheinlich.
        const weightedPick = list => list.length ? R.pick(list) : null;
        const pickByCost = (list, target) => {
            if (!list.length) return null;
            const near = list.filter(c => Math.abs((c.cost || 0) - target) <= 1);
            return weightedPick(near.length ? near : list);
        };
        const add = cd => {
            if (!cd || deck.length >= size) return false;
            if ((counts[cd.id] || 0) >= 2) return false;
            counts[cd.id] = (counts[cd.id] || 0) + 1; deck.push(cd.id); return true;
        };
        // Quests und Locations sind Ressourcen-Karten: Sie werden bewusst ins Deck gelegt,
        // damit Ressourcen wie im Original gespielt werden (offene Quests, Locations).
        const normalPool = pool.filter(c => c.type !== 'Quest' && c.type !== 'Location');
        const addType = (list, slots, maxCopies) => {
            for (let k = 0; k < slots && deck.length < size; k++) {
                const cand = weightedPick(list.filter(c => (counts[c.id] || 0) < maxCopies));
                if (!cand || !add(cand)) break;
            }
        };
        const questSlots = opts.quests !== undefined ? opts.quests : (quests.length ? Math.max(2, Math.round(size * 0.10)) : 0);
        const locSlots = opts.locations !== undefined ? opts.locations : (locs.length ? Math.max(1, Math.round(size * 0.05)) : 0);
        addType(quests, questSlots, 2);
        addType(locs, locSlots, 1);
        let guard = 0;
        while (deck.length < size && guard++ < size * 30) {
            const i = deck.length;
            const target = R.clamp(curve[i % curve.length], 0, 8);
            let poolPick, classPick;
            const r = Math.random();
            const mx = opts.mix || { ally: 0.50, ability: 0.86 };   // Anteil Allies / (Allies + Fähigkeiten), Rest Ausrüstung
            if (r < mx.ally) { poolPick = allies; classPick = classAllies; }
            else if (r < mx.ability) { poolPick = abilities; classPick = classAbilities; }
            else { poolPick = equips; classPick = classEquips; }
            // früh im Deck mehr Klassenkarten (Identität), später mehr Vielfalt
            const preferClass = Math.random() < (i < size * 0.55 ? 0.72 : 0.38);
            const list = preferClass && classPick.length ? classPick : poolPick;
            let cd = pickByCost(list, target);
            if (!add(cd)) { cd = pickByCost(poolPick, target); add(cd); }
            // Notfall: irgendeine noch nicht volle Karte
            if (deck.length <= i) {
                const rest = normalPool.filter(c => (counts[c.id] || 0) < 2);
                if (!rest.length) break;
                add(weightedPick(rest));
            }
        }
        // Sicherheitsnetz: immer die gewünschte Kartenzahl
        while (deck.length < size) {
            const rest = normalPool.filter(c => (counts[c.id] || 0) < 2);
            if (!rest.length) break;
            add(weightedPick(rest));
        }
        return deck;
    };

    // ---------------------------------------------------------------- Seltenheit / Belohnungen
    R.rarityWeight = function (cd) {
        const w = { Common: 10, Uncommon: 7, Rare: 3.5, Epic: 1.6, Legendary: 0.6, Promo: 3 };
        return w[cd.rarity] || 4;
    };
    // n unterschiedliche Karten aus dem Pool; opts.minCost/maxCost filtern.
    // opts.act überschreibt den Akt.
    // Cartographer's Compass (Nutzer 04.12.2026): die Hauptstadt zum Volk des Helden (R.COMPASS_CITY steht beim Artefakt)
    R.heroRaceOf = run => { const cd = run && CARDS[run.hero]; return (cd && cd.race) || ''; };
    R.compassCity = function (run) {
        const r = R.heroRaceOf(run), map = R.COMPASS_CITY || {};
        const key = Object.keys(map).find(k => r === k || (' ' + r + ' ').indexOf(' ' + k + ' ') >= 0);
        return key && CARDS[map[key]] ? map[key] : 0;
    };
    // Starthand mit Compass: die gewählte Location aus dem Deck auf die Hand; Rückgabe = Anzahl Karten, die schon auf der Hand sind
    R.compassOpening = function (G, run) {
        if (!run || !run.compassUid || !(run.artifacts || []).includes('loc_compass')) return 0;
        const e = run.deck.find(x => x.uid === run.compassUid); if (!e) return 0;
        const i = G.p1.deck.indexOf(e.id); if (i < 0) return 0;
        G.p1.deck.splice(i, 1); G.p1.hand.push(makeCardInst(e.id, false, 1));
        return 1;
    };
    R.rewardCards = function (run, n, opts = {}) {
        const act = opts.act || run.act || 1;
        const cls = R.heroClassOf(run);
        const heroId = run.hero;
        const pool = R.poolFor(cls, run.faction, act, {
            heroId, anomaly: run.anomaly || null, anomCards: !!run.anomaly,                   // Anomalie samt Zusatzkarten auch bei Beute, Händler, Ereignissen (Nutzer 27.12.2026)
            talent: R.heroTalentOf(run),
            scourge: !!(CARDS[heroId] && CARDS[heroId].scourge),
            traitorCards: !!(CARDS[heroId] && CARDS[heroId].traitorCards)
        });
        // CR 100.2d: keine Reputation anbieten, die nicht zur Reputation des Decks passt
        const rep0 = R.repOfIds(run.deck.map(e => e.upgradedFrom || e.id));
        let list = pool.filter(c => !opts.noUpgrade && c.id && !R.PLAYER_BANNED.has(c.id) && R.repFits(c, rep0));   // keine Kopiengrenze (Nutzer 27.12.2026)
        const lo = opts.minCost === undefined ? 0 : opts.minCost, hi = opts.maxCost === undefined ? Infinity : opts.maxCost;   // keine Kostengrenze (Nutzer 05.12.2026)
        list = list.filter(c => (c.cost || 0) >= lo && (c.cost || 0) <= hi);
        if (!list.length) list = pool.filter(c => !R.PLAYER_BANNED.has(c.id) && R.repFits(c, rep0));
        // opts.quota { Seltenheit: Anzahl }: genau so viele Karten je Seltenheit (Boss-Beute, Nutzer 05.12.2026)
        const quota = opts.quota ? { ...opts.quota } : null;
        if (quota) n = Object.values(quota).reduce((a, b) => a + b, 0);
        // opts.extra { n, rarities }: zusätzliche Karten nach den n normalen, nur in diesen Seltenheiten (Collector's Eye)
        const baseN = n, extra = opts.extra && opts.extra.n > 0 ? opts.extra : null;
        if (extra) n += extra.n;
        const okRar = c => out.length < baseN ? !(quota && !(quota[R.rarityOf(c.id)] > 0)) : extra.rarities.includes(R.rarityOf(c.id));
        const out = [], used = new Set();
        let guard = 0, rep = rep0;
        // opts.dist { Seltenheit: Prozent }: feste Chance je Seltenheit, innerhalb einer Seltenheit jede Karte gleich wahrscheinlich
        // (Nutzer 05.12.2026: Kampf, Elite, Händler). Ohne dist: Gewicht je Karte nach R.rarityWeight.
        const dist = opts.dist || null;
        while (out.length < n && guard++ < 500) {
            // Alle Sets gleich wahrscheinlich (Nutzer 05.12.2026: keine Block-Gewichtung). Nie zwei verschiedene Reputationen im selben Angebot.
            const ok = c => !used.has(c.name) && R.repFits(c, rep) && okRar(c);
            let cnt = null;
            if (dist) { cnt = {}; for (const c of list) if (ok(c)) { const q = R.rarityOf(c.id); cnt[q] = (cnt[q] || 0) + 1; } }
            const weights = list.map(c => !ok(c) ? 0 : dist ? (dist[R.rarityOf(c.id)] || 0) / cnt[R.rarityOf(c.id)] : R.rarityWeight(c));
            const total = weights.reduce((a, b) => a + b, 0);
            if (total <= 0) break;
            let r = Math.random() * total, idx = 0;
            for (; idx < list.length; idx++) { r -= weights[idx]; if (r <= 0) break; }
            const cd = list[Math.min(idx, list.length - 1)];
            if (!cd || used.has(cd.name) || !R.repFits(cd, rep)) continue;
            if (!okRar(cd)) continue;
            if (quota && out.length < baseN) quota[R.rarityOf(cd.id)]--;
            used.add(cd.name); out.push(cd.id);
            if (R.repOf(cd)) rep = cd.reputation;
        }
        // opts.minRare: mindestens 1 Rare unter den normalen Karten (Elite, Nutzer 05.12.2026) – sonst ersetzt eine Rare eine zufällige Common/Uncommon
        if (opts.minRare && !out.slice(0, baseN).some(id => R.rarityOf(id) === 'Rare')) {
            const rares = list.filter(c => R.rarityOf(c.id) === 'Rare' && !used.has(c.name) && R.repFits(c, rep));
            const slots = out.slice(0, baseN).map((id, i) => i).filter(i => R.rarityOf(out[i]) !== 'Epic');
            if (rares.length && slots.length) {
                const i = R.pick(slots), cd = R.pick(rares);
                out[i] = cd.id;
            }
        }
        return out;
    };
    // Reputation (CR 100.2d): ein Deck darf keine Karten verschiedener Reputationen mischen (Aldor/Scryer)
    // Roguelike (Nutzer 27.12.2026): Die Neruber der Anomalie (alle mit Nerubian Reputation) haben keine Ruf-Bedingung (RL_NOFAC 'rep', engine.js)
    R.repOf = cd => cd && cd.reputation && !(typeof RL_NOFAC !== 'undefined' && RL_NOFAC.get(cd.id) === 'rep') ? cd.reputation : null;
    R.repOfIds = ids => { for (const id of ids) { const r = R.repOf(CARDS[id]); if (r) return r; } return null; };
    R.repFits = (cd, rep) => !rep || !R.repOf(cd) || cd.reputation === rep;
    // Händlerpreis einer Karte: nur nach Seltenheit, die Ressourcenkosten zählen nicht (Nutzer 01.12.2026).
    // Set 1 hat kein rarity-Feld in den Kartendaten – dort steht die Seltenheit in RARITIES (decks.js).
    R.CARD_PRICE = { Common: 35, Uncommon: 50, Rare: 75, Epic: 100 };
    R.rarityOf = id => (typeof RARITIES !== 'undefined' && RARITIES[id]) || (CARDS[id] && CARDS[id].rarity) || null;
    R.priceOfCard = function (id, run) {
        if (!CARDS[id]) return R.CARD_PRICE.Common;
        const base = R.CARD_PRICE[R.rarityOf(R.baseIdOf ? R.baseIdOf(id) : id)] || R.CARD_PRICE.Common;
        return Math.round(base * (run && run.priceMod ? run.priceMod : 1));
    };
    // Gold je Sieg: in allen Akten gleich (Nutzer 30.11.2026: Akt-1-Werte)
    R.GOLD = { normal: 40, elite: 80, boss: 130 };
    // Händler: Sortiment höchstens dreimal neu mischen, jedes Mal teurer
    R.REROLL_COSTS = [25, 35, 50];
    R.rerollCost = stock => R.REROLL_COSTS[(stock && stock.rerolls) || 0];          // undefined = keine Neu-Mischung mehr
    // Artefaktpreis beim Händler: +7,5 % je Artefakt im Besitz (alle zählen, aufaddiert auf den Grundpreis)
    R.ART_PRICE_STEP = 0.075;
    R.artPrice = (a, run) => Math.round(a.price * (1 + R.ART_PRICE_STEP * ((run && run.artifacts) || []).length) * ((run && run.priceMod) || 1));

    // ---------------------------------------------------------------- Deck-Draft (wie die Hearthstone-Arena)
    // Ablauf: Held (je Talentbaum einer, mit 1 seltenen + 2 passenden Karten) → Paket → Quest-Runde (3 Quests) → Paket → seltene Einzelkarte
    // → Paket → Quest-Runde → Paket → seltene Einzelkarte → Paket = 26 Karten, davon genau 6 Quests. Jedes Paket höchstens zweimal angeboten.
    // Held 3 + 7 Pakete à 3 + 2 Quest-Runden à 3 (6 Quests) + 4 seltene Einzelkarten = 34 Karten. Vorher 26: langsame Decks
    // zogen ihr Deck nach ~15 Zügen leer und verloren in Führung (CR 410.6b), die Gegner-Decks haben 28–38 Karten.
    // Nutzer 09.12.2026: erst der Held (ohne Karten), dann das erste Artefakt (roguelike.js), dann die 3 Startkarten des Helden ('start')
    // Nutzer 27.12.2026: am Ende eine dritte Quest-Runde → 37 Karten, davon 9 Quests
    R.DRAFT_STEPS = ['hero', 'start', 'pack', 'quest', 'pack', 'rare', 'pack', 'pack', 'quest', 'rare', 'pack', 'rare', 'pack', 'pack', 'rare', 'quest'];
    R.DISPEL_PACKS = [0, 2, 4];                       // Paket "Gegenschlag" im 1., 3. und 5. Paket-Angebot (Nutzer 27.12.2026)
    R.DRAFT_FIXED = [156, 156];                      // 2x Burn Away in jedem Startdeck (Nutzer 27.12.2026)
    R.DRAFT_SIZE = 37 + R.DRAFT_FIXED.length;
    R.REWARD_OFFER = 5; R.REWARD_PICKS = 2;          // Beute nach Kampf/Elite: 2 aus 5 (vorher 1 aus 3)
    R.REWARD_SKIP_GOLD = 8;                          // Gold je nicht genommener Beute-Karte
    // Boss-Beute (Nutzer 05.12.2026): 2 Epic + 3 Rare, genau 1 wählbar; wer eine Rare nimmt, erhält zusätzlich 25 Gold
    R.BOSS_REWARD_QUOTA = { Epic: 2, Rare: 3 };
    R.BOSS_RARE_GOLD = 25;
    R.BOSS_SKIP_GOLD = 50;                           // Boss-Beute überspringen (Nutzer 05.12.2026)
    // Feste Seltenheitsverteilung (Nutzer 05.12.2026, ausgelegt auf ~6 Kämpfe pro Akt); Elite: mindestens 1 Rare,
    // wer keine Rare nimmt, erhält 20 Gold
    // Karte entfernen (Nutzer 12.12.2026): Händler 25 Gold in Akt 1, je weiterem Akt +10; Ereignis 10 Gold günstiger als der Händler.
    // Lagerfeuer bleibt kostenlos. act = Stelle des Akts im Run.
    R.removeCost = function (run, kind) {
        const shop = 25 + 10 * Math.max(0, ((run && run.act) || 1) - 1);
        return kind === 'event' ? shop - 10 : Math.round(shop * ((run && run.priceMod) || 1));
    };
    // Händler-Sortiment (Nutzer 12.12.2026): 10 Karten, 5 Artefakte, 5 Tränke. Goblin Ledger: ein zufälliger Trank kostenlos,
    // mindestens 2 seltene oder legendäre Artefakte (Stufe 3–4) und mindestens 3 Rare/Epic-Karten.
    R.SHOP_N = { cards: 10, arts: 5, pots: 5 };
    R.shopStock = function (run) {
        const ledger = (run.artifacts || []).includes('goldgier');
        let cards = R.rewardCards(run, R.SHOP_N.cards, { dist: R.REWARD_DIST.shop });
        let arts = R.availableArtifacts(run, R.SHOP_N.arts);
        const pots = Array.from({ length: R.SHOP_N.pots }, () => R.randomPotion());
        let freePot = -1;
        if (ledger) {
            const hiCard = id => ['Rare', 'Epic'].includes(R.rarityOf(id));
            const needC = 3 - cards.filter(hiCard).length;
            if (needC > 0) {
                const base = new Set(cards.map(id => R.baseIdOf(id)));
                const more = R.rewardCards(run, needC + 6, { quota: { Rare: needC + 4, Epic: 2 } }).filter(id => hiCard(id) && !base.has(R.baseIdOf(id)));
                for (let i = cards.length - 1, k = 0; i >= 0 && k < needC && k < more.length; i--) if (!hiCard(cards[i])) cards[i] = more[k++];
            }
            const hiArt = id => { const a = R.art(id); return !!a && (a.tier || 0) >= 3; };
            const needA = 2 - arts.filter(hiArt).length;
            if (needA > 0) {
                const more = R.availableArtifacts(run, 20, { minRarity: 'rare', legendaryChance: 0.3 }).filter(id => hiArt(id) && !arts.includes(id));
                let k = 0;
                for (let i = arts.length - 1; i >= 0 && k < needA && k < more.length; i--) if (!hiArt(arts[i])) arts[i] = more[k++];
                while (k < needA && k < more.length && arts.length < R.SHOP_N.arts) arts.push(more[k++]);
            }
            freePot = Math.floor(Math.random() * pots.length);
        }
        return { cards, arts, pots, freePot };
    };
    R.REWARD_DIST = {
        normal: { Common: 56, Uncommon: 37, Rare: 5, Epic: 2 },
        elite: { Common: 38, Uncommon: 38, Rare: 17, Epic: 7 },
        shop: { Common: 50, Uncommon: 33, Rare: 14, Epic: 3 }
    };
    R.ELITE_NO_RARE_GOLD = 20;
    R.DECK_WARN = 5;                                 // Kampf: Warnung, sobald nur noch so viele Karten im eigenen Deck liegen
    const dTxt = cd => (cd && cd.text) || '';
    const dHas = (cd, re) => re.test(dTxt(cd));
    const dAlly = cd => cd.type === 'Ally';
    const dKw = (cd, kw) => new RegExp('\\b' + kw + '\\b').test(dTxt(cd)) || !!cd[kw.toLowerCase()];
    const dRace = r => cd => dAlly(cd) && isRace(cd, r);
    const dSub = s => cd => (cd.subtypes || []).includes(s) || new RegExp('—[^,]*\\b' + s + '\\b').test(cd.typeLine || '');
    const dDmg = school => cd => new RegExp('\\b' + school + ' damage', 'i').test(dTxt(cd)) || cd.atkType === school;
    const dDraw = cd => /\bdraws? (a|an|one|two|three|\d+|X) cards?/i.test(dTxt(cd));
    const dHeal = cd => /\bheals?\b/i.test(dTxt(cd));
    const dCC = cd => /exhaust target|can['’]t attack|can['’]t ready|doesn['’]t ready|don['’]t ready|remove target .* from combat/i.test(dTxt(cd));
    const dRemoval = cd => /destroy target|destroy all|destroy each/i.test(dTxt(cd));
    // Antworten auf gegnerische Karten (Nutzer 27.12.2026): Verbündete, Ausrüstung und Fähigkeiten zerstören, aus dem Spiel entfernen
    // oder auf die Hand zurückgeben – nicht eigene Karten ("you control", "this …") und nicht im Friedhof
    const KILL_OBJ = '(abilit(y|ies)|all(y|ies)|equipment|weapons?|armors?|items?|cards?)';
    const dAbilKill = cd => String(dTxt(cd)).split(/<p>|\.(?:\s|$)/).some(s => !/\byou control\b|same name|that player destroys|graveyard|from combat|\bdeck\b|\bcounters?\b|\bdamage\b|\bfriendly\b/i.test(s)
        && (new RegExp(`\\b(destroy|remove)s? (target|all|each|up to \\w+ target)\\b[^.]*?\\b${KILL_OBJ}\\b`, 'i').test(s)
            || new RegExp(`\\btarget (player|opponent) destroys an? ${KILL_OBJ}\\b`, 'i').test(s)
            || new RegExp(`\\b(put|return)s? (target|all|each) [^.]*?\\b${KILL_OBJ}\\b[^.]*\\bhand\\b`, 'i').test(s)
            || new RegExp(`\\bdestroy an? ${KILL_OBJ} controlled by\\b`, 'i').test(s)));
    const dBurn = cd => cd.type === 'Ability' && /deals? \d+ \w* ?damage to target/i.test(dTxt(cd));
    const dAoe = cd => /(each|all) (opposing|other|enemy)? ?(hero(es)? and )?all(y|ies)|each opposing/i.test(dTxt(cd)) && /damage/i.test(dTxt(cd));
    const dTrick = cd => cd.type === 'Ability' && cd.instant && /\+\d+ ATK|prevent/i.test(dTxt(cd));
    const dTag = t => cd => !!(cd.limitTags && cd.limitTags[t] !== undefined);
    const dPet = cd => dAlly(cd) && (cd.isPet || !!(cd.limitTags && cd.limitTags.Pet !== undefined));
    const dDemon = cd => dAlly(cd) && (/\bDemon\b/.test(cd.race || '') || (cd.allyTypes || []).includes('Demon'));
    // Pakete (intern; im Spiel "drei Karten"): ein globaler Pool für alle Helden. fac = gilt für alle Helden dieser Fraktion,
    // cls = für alle Helden dieser Klassen, sonst für alle. Angeboten wird ein Paket nur, wenn der Pool des Helden mindestens
    // 4 passende Karten hat. core = Hauptkarten, support (optional) = eine Karte, die das Thema verstärkt.
    R.DRAFT_THEMES = [
        // Horde
        { id: 'ferocity', name: 'Ferocity', desc: 'Allies, die sofort angreifen.', fac: 'Horde', core: cd => dAlly(cd) && dKw(cd, 'Ferocity'), support: cd => !dAlly(cd) && dHas(cd, /Ferocity/) },
        { id: 'berserking', name: 'Berserking', desc: 'Trolle, die mit jedem Schaden stärker werden.', fac: 'Horde', core: cd => dHas(cd, /\bBerserking\b/) },
        { id: 'warstomp', name: 'War Stomp', desc: 'Tauren erschöpfen beim Angriff die Verteidiger.', fac: 'Horde', core: cd => dHas(cd, /\bWar Stomp\b/) },
        { id: 'forsaken', name: 'Will of the Forsaken', desc: 'Untote, die sich nicht zurückschicken lassen.', fac: 'Horde', core: cd => dHas(cd, /Will of the Forsaken/) },
        { id: 'orcs', name: 'Orc-Kriegsbande', desc: 'Orcs und alles, was sie stärker macht.', fac: 'Horde', core: dRace('Orc'), support: cd => !dAlly(cd) && dHas(cd, /\bOrcs?\b/) },
        { id: 'trolls', name: 'Troll-Stamm', desc: 'Trolle mit Voodoo und Wut.', fac: 'Horde', core: dRace('Troll'), support: cd => !dAlly(cd) && dHas(cd, /\bTrolls?\b/) },
        { id: 'tauren', name: 'Tauren-Herde', desc: 'Große, zähe Tauren.', fac: 'Horde', core: dRace('Tauren') },
        { id: 'undead', name: 'Die Verlassenen', desc: 'Untote Diener der Dunklen Fürstin.', fac: 'Horde', core: dRace('Undead'), support: cd => !dAlly(cd) && dHas(cd, /\bUndead\b/) },
        { id: 'bloodelves', name: 'Blutelfen', desc: 'Blutelfen und arkane Macht.', fac: 'Horde', core: dRace('Blood Elf'), support: cd => !dAlly(cd) && dHas(cd, /Blood Elf/) },
        // Allianz
        { id: 'elusive', name: 'Elusive', desc: 'Allies, die man nicht abfangen kann.', fac: 'Alliance', core: cd => dAlly(cd) && dKw(cd, 'Elusive'), support: cd => !dAlly(cd) && dHas(cd, /Elusive/) },
        { id: 'shadowmeld', name: 'Shadowmeld', desc: 'Nachtelfen verschwinden aus dem Kampf.', fac: 'Alliance', core: cd => dHas(cd, /\bShadowmeld\b/) },
        { id: 'diplomacy', name: 'Diplomacy', desc: 'Menschen ziehen Karten, wenn sie ins Spiel kommen.', fac: 'Alliance', core: cd => dHas(cd, /\bDiplomacy\b/) },
        { id: 'humans', name: 'Sturmwinds Garde', desc: 'Menschen in Reih und Glied.', fac: 'Alliance', core: dRace('Human'), support: cd => !dAlly(cd) && dHas(cd, /\bHumans?\b/) },
        { id: 'dwarves', name: 'Zwergen-Clan', desc: 'Zwerge, Rüstungen und Bier.', fac: 'Alliance', core: dRace('Dwarf'), support: cd => !dAlly(cd) && dHas(cd, /\bDwar(f|ves)\b/) },
        { id: 'gnomes', name: 'Gnomen-Tüftler', desc: 'Gnome und ihre Erfindungen.', fac: 'Alliance', core: dRace('Gnome'), support: cd => cd.type === 'Item' },
        { id: 'nightelves', name: 'Kaldorei', desc: 'Nachtelfen aus den Wäldern Teldrassils.', fac: 'Alliance', core: dRace('Night Elf'), support: cd => !dAlly(cd) && dHas(cd, /Night Elf/) },
        { id: 'draenei', name: 'Draenei', desc: 'Draenei im Licht der Naaru.', fac: 'Alliance', core: dRace('Draenei'), support: cd => !dAlly(cd) && dHas(cd, /\bDraenei\b/) },
        // Keywords
        { id: 'protector', name: 'Protector', desc: 'Allies, die deinen Helden schützen.', core: cd => dAlly(cd) && dKw(cd, 'Protector'), support: cd => !dAlly(cd) && dHas(cd, /Protector/) },
        { id: 'stealth', name: 'Stealth', desc: 'Unsichtbare Angreifer.', core: cd => dKw(cd, 'Stealth') },
        { id: 'longrange', name: 'Long-Range', desc: 'Angriffe aus der Distanz.', core: cd => dKw(cd, 'Long-Range') },
        { id: 'untargetable', name: 'Untargetable', desc: 'Karten, die man nicht als Ziel wählen kann.', core: cd => dKw(cd, 'Untargetable') },
        { id: 'assault', name: 'Assault', desc: 'Stärker im eigenen Zug.', core: cd => dHas(cd, /\bAssault \d/) },
        { id: 'mend', name: 'Mend', desc: 'Allies, die sich und andere heilen.', core: cd => dHas(cd, /\bMend \d/) },
        { id: 'deathrattle', name: 'Death Rattle', desc: 'Karten, die beim Sterben noch einmal wirken.', core: cd => dHas(cd, /Death Rattle/) },
        { id: 'inspire', name: 'Inspire', desc: 'Allies, die andere bereit machen.', core: cd => dHas(cd, /\bInspire\b|Inspiring Presence/) },
        // Spielweisen
        { id: 'draw', name: 'Kartenvorteil', desc: 'Karten, die Karten ziehen.', core: dDraw },
        { id: 'heal', name: 'Heilung', desc: 'Heile deinen Helden und deine Allies.', core: dHeal },
        { id: 'cc', name: 'Kontrolle', desc: 'Erschöpfen und festhalten.', core: dCC },
        { id: 'removal', name: 'Vernichtung', desc: 'Zerstöre gegnerische Karten.', core: dRemoval },
        // Nicht im Paket (Nutzer 27.12.2026): Demonslayer (4281), The Immovable Object (1254), The Unstoppable Force (1285) – zu spezielle Ziele
        { id: 'dispel', name: 'Gegenschlag', desc: 'Gegnerische Verbündete, Ausrüstung und Fähigkeiten zerstören, entfernen oder zurück auf die Hand.', core: cd => ![4281, 1254, 1285].includes(cd.id) && dAbilKill(cd) },
        { id: 'burn', name: 'Direktschaden', desc: 'Fähigkeiten, die gezielt Schaden zufügen.', core: dBurn },
        { id: 'aoe', name: 'Flächenschaden', desc: 'Schaden an vielen Gegnern.', core: dAoe },
        { id: 'tricks', name: 'Kampftricks', desc: 'Instants, die Kämpfe drehen.', core: dTrick },
        { id: 'weapons', name: 'Waffenarsenal', desc: 'Waffen für deinen Helden.', core: cd => cd.type === 'Weapon', support: cd => cd.type !== 'Weapon' && dHas(cd, /\bweapons?\b/i) },
        { id: 'armor', name: 'Rüstkammer', desc: 'Rüstungen, die Schaden verhindern.', core: cd => cd.type === 'Armor' },
        { id: 'items', name: 'Kram & Tand', desc: 'Nützliche Items.', core: cd => cd.type === 'Item' },
        // Quests: immer 2 Quests + 1 Karte, die mit Quests arbeitet (Menge im Deck steuert draftPackOffers: 2–4 Quests)
        { id: 'quests', quest: true, name: 'Abenteuer', desc: 'Quests als Ressourcen mit Belohnung.', core: cd => cd.type === 'Quest' },
        { id: 'quests_draw', quest: true, name: 'Gelehrte Aufträge', desc: 'Quests, die Karten ziehen.', core: cd => cd.type === 'Quest' && /Reward:[\s\S]*\bdraws?\b/i.test(dTxt(cd)) },
        { id: 'quests_war', quest: true, name: 'Kopfgelder', desc: 'Quests, deren Belohnung Gegner trifft.', core: cd => cd.type === 'Quest' && /Reward:[\s\S]*(damage|destroy|exhaust)/i.test(dTxt(cd)) },
        { id: 'quests_ally', quest: true, name: 'Gefährten gesucht', desc: 'Quests, die Allies bringen oder stärken.', core: cd => cd.type === 'Quest' && /Reward:[\s\S]*\b(ally|allies|token)\b/i.test(dTxt(cd)) },
        { id: 'locations', name: 'Orte der Macht', desc: 'Locations als Ressourcen.', core: cd => cd.type === 'Location' },
        { id: 'tokens', name: 'Verstärkung', desc: 'Karten, die zusätzliche Allies bringen.', core: cd => dHas(cd, /\btokens?\b/i) },
        { id: 'cheap', name: 'Frühe Angreifer', desc: 'Billige Allies für einen schnellen Start.', core: cd => dAlly(cd) && (cd.cost || 0) <= 2 && (cd.atk || 0) >= 2 },
        { id: 'big', name: 'Schwere Geschütze', desc: 'Große Allies für das späte Spiel.', core: cd => dAlly(cd) && (cd.cost || 0) >= 5 },
        { id: 'ongoing', name: 'Dauerhafte Magie', desc: 'Ongoing-Fähigkeiten, die das Spiel prägen.', core: cd => cd.type === 'Ability' && (cd.ongoing || /Ongoing:/.test(dTxt(cd))) },
        { id: 'discard', name: 'Abwurf', desc: 'Der Gegner verliert Karten aus der Hand.', core: cd => dHas(cd, /discards?\b/i) },
        { id: 'mounts', name: 'Reittiere', desc: 'Mounts für schnelle Helden.', core: dTag('Mount') },
        // Schadensarten
        { id: 'fire', name: 'Feuer', desc: 'Feuerschaden in allen Formen.', core: dDmg('fire') },
        { id: 'frost', name: 'Frost', desc: 'Frostschaden, der den Gegner verlangsamt.', core: dDmg('frost') },
        { id: 'shadow', name: 'Schatten', desc: 'Schattenschaden und dunkle Magie.', core: dDmg('shadow') },
        { id: 'arcane', name: 'Arkan', desc: 'Arkane Geschosse und Magie.', core: dDmg('arcane') },
        { id: 'nature', name: 'Natur', desc: 'Naturschaden und Gift.', core: dDmg('nature') },
        { id: 'holy', name: 'Heiliges Licht', desc: 'Heiligschaden und Segen.', core: dDmg('holy') },
        // Klassen
        { id: 'pets', name: 'Tiergefährten', desc: 'Pets und alles, was sie stärkt.', cls: ['Hunter', 'Warlock'], core: dPet, support: cd => !dAlly(cd) && dHas(cd, /\bPets?\b/) },
        { id: 'traps', name: 'Fallen', desc: 'Traps, die den Angreifer bestrafen.', cls: ['Hunter'], core: cd => !!cd.trap || dHas(cd, /^Trap\b/) },
        { id: 'stings', name: 'Stiche', desc: 'Stings schwächen den Gegner.', cls: ['Hunter'], core: dSub('Sting') },
        { id: 'totems', name: 'Totems', desc: 'Totems, die jeden Zug wirken.', cls: ['Shaman'], core: cd => !!cd.totem },
        { id: 'demons', name: 'Dämonen', desc: 'Dämonen aus dem Wirbelnden Nether.', cls: ['Warlock'], core: dDemon, support: cd => !dAlly(cd) && dHas(cd, /\bDemons?\b/) },
        { id: 'curses', name: 'Flüche', desc: 'Curses, die den Gegner zermürben.', cls: ['Warlock'], core: dSub('Curse') },
        { id: 'forms', name: 'Gestaltwandel', desc: 'Bear Form, Cat Form und mehr.', cls: ['Druid'], core: dTag('Form'), support: cd => !dTag('Form')(cd) && dHas(cd, /\bForm\b/) },
        { id: 'seals', name: 'Siegel', desc: 'Seals für den Paladin.', cls: ['Paladin'], core: dTag('Seal'), support: dSub('Judgement') },
        { id: 'auras', name: 'Auren', desc: 'Auras, die alle Allies stärken.', cls: ['Paladin', 'Hunter'], core: dTag('Aura') },
        { id: 'blessings', name: 'Segen', desc: 'Blessings auf deine Allies.', cls: ['Paladin'], core: dSub('Blessing') },
        { id: 'combos', name: 'Kombos', desc: 'Combo-Karten und Finishing Moves.', cls: ['Rogue', 'Druid'], core: dSub('Combo'), support: cd => /Finishing Move/.test(dTxt(cd)) },
        { id: 'poisons', name: 'Gifte', desc: 'Poisons für Klingen.', cls: ['Rogue'], core: dSub('Poison') },
        { id: 'shouts', name: 'Schlachtrufe', desc: 'Shouts für die ganze Truppe.', cls: ['Warrior'], core: dSub('Shout') },
        { id: 'diseases', name: 'Seuchen', desc: 'Diseases der Todesritter.', cls: ['Death Knight'], core: dSub('Disease') },
        { id: 'presences', name: 'Präsenzen', desc: 'Presences und Runen.', cls: ['Death Knight'], core: cd => dTag('Presence')(cd) || dTag('Rune')(cd) }
    ];
    // Je Talentbaum ein Klassenthema (z. B. „Feral“ für alle Druiden): Fähigkeiten dieses Baums
    {
        const trees = {};
        for (const h of Object.values(CARDS)) if (h.type === 'Hero' && h.class && h.talent && h.talent !== 'Traitor') (trees[h.class] = trees[h.class] || new Set()).add(h.talent);
        for (const cls of Object.keys(trees)) for (const t of trees[cls])
            R.DRAFT_THEMES.push({ id: 'tree_' + cls + '_' + t, name: t, desc: 'Fähigkeiten dieser Spezialisierung und passende Ausrüstung.', cls: [cls], core: cd => cd.school === t && (cd.allowedClasses || []).includes(cls) });
    }
    // Duo-Themen (Nutzer 09.12.2026): je Völker-/Klassen-Duo-Artefakt ein Paket aus 3 passenden Verbündeten. Wer das Artefakt hat,
    // bekommt das Thema garantiert 2-mal angeboten, danach häufiger (R.draftPackOffers, draft.arts).
    R.DUO_THEMES = [
        ['race_ne_dr', 'Nachtelfen & Draenei', 'Alliance'], ['race_hu_dr', 'Menschen & Draenei', 'Alliance'], ['race_dw_gn', 'Zwerge & Gnome', 'Alliance'],
        ['race_or_ta', 'Orcs & Tauren', 'Horde'], ['race_or_tr', 'Orcs & Trolle', 'Horde'], ['race_ud_be', 'Untote & Blutelfen', 'Horde'],
        ['cls_pa_pr', 'Paladine & Priester'], ['cls_ma_wl', 'Magier & Hexenmeister'], ['cls_sh_dr', 'Schamanen & Druiden'],
        ['cls_wa_dk', 'Krieger & Todesritter'], ['cls_hu_ro', 'Jäger & Schurken']
    ];
    R.DUO_FACTION = {};
    R.DUO_CLASSES = { cls_pa_pr: ['Paladin', 'Priest'], cls_ma_wl: ['Mage', 'Warlock'], cls_sh_dr: ['Shaman', 'Druid'], cls_wa_dk: ['Warrior', 'Death Knight'], cls_hu_ro: ['Hunter', 'Rogue'] };
    for (const [art, name, fac] of R.DUO_THEMES) {
        if (fac) R.DUO_FACTION[art] = fac;
        R.DRAFT_THEMES.push({ id: 'duo_' + art, duo: art, name, desc: art.indexOf('race_') === 0 ? 'Verbündete beider Völker.' : 'Verbündete beider Klassen.', fac,
            core: cd => dAlly(cd) && !!(R.ART_NEED && R.ART_NEED[art] && R.ART_NEED[art](cd)) });
    }
    // Anomalien (Nutzer 27.12.2026): Nach der Heldenwahl wird je Run eine Anomalie ausgelost – ein reines Volk, dessen Verbündete es
    // sonst nicht im Spielerpool gibt. Draft: in 3 Paket-Angeboten ein viertes Paket der Anomalie (R.ANOM_PACKS), in einer Auswahl
    // seltener Einzelkarten eine vierte Karte (R.ANOM_RARE). Danach gehören die Verbündeten zum Spielerpool (Beute, Händler, Ereignisse).
    // Goblins nur mit Horde-, Worgen nur mit Allianz-Held; normale Fraktionsregeln (cardMatchesPlayer). Nie "Monster Hero Required"
    // (keine Monster-Helden). Dämonen: nur Monster-Dämonen, keine Hexenmeister-Begleiter.
    // cards: Nicht-Verbündete, die das Volk unterstützen (Nutzer 27.12.2026) – nur mit dieser Anomalie erhältlich (Draft-Angebote der
    // Anomalie, Beute, Händler, Ereignisse), sonst nie (R.anomalyFits withCards, poolFor opts.anomCards)
    R.ANOMALIES = [
        { id: 'demons', name: 'Dämonen', race: 'Demon', extra: cd => !!cd.monster && cd.allyClass !== 'Warlock',
            cards: [25061, 33054, 24057, 37083, 11256, 13076, 11119, 25049, 24219] },   // Sigil of the Legion, Soulbond, Call the Void, Profane Gateway, Dreadsteed of Xoroth, Fel Fury, Shadows of Death, Demonic Rebirth, Tabard of the Legion
        { id: 'dragonkin', name: 'Drachkin', race: 'Dragonkin',
            cards: [14224, 14225, 14221, 14228, 19187, 20182, 19051, 19194, 19200, 20197, 20188, 22180, 20220, 14253, 19207, 20206, 20209, 20213] },
        { id: 'beasts', name: 'Bestien', race: 'Beast', cards: [33020, 37096] },                // Unleash the Beasts, Growth Spurt
        { id: 'ogres', name: 'Oger', race: 'Ogre', cards: [22175] },                            // Magical Ogre Idol
        { id: 'elementals', name: 'Elementare', race: 'Elemental', cards: [19082, 19208] },     // Elemental Flames, Elemental Energy
        { id: 'murlocs', name: 'Murlocs', race: 'Murloc', cards: [21090, 21091] },              // RwlRwlRwlRwl!, Unleash the Swarm!
        { id: 'pandaren', name: 'Pandaren', race: 'Pandaren' },
        { id: 'satyrs', name: 'Satyrn', race: 'Satyr' }, { id: 'tolvir', name: "Tol'vir", race: "Tol'vir" },
        { id: 'naga', name: 'Naga', race: 'Naga', cards: [32108, 21215] },                      // Bones of Transformation, Ozumat (Leviathan; Idra'kess Enchantress sucht ihn – Nutzer 27.12.2026)
        { id: 'furbolgs', name: 'Furbolgs', race: 'Furbolg' },
        { id: 'nerubians', name: 'Neruber', race: 'Nerubian', cards: [11239, 11249, 13207] },   // Life-Staff of the Web Lair, Death to the Traitor King, All Things in Good Time
        { id: 'goblins', name: 'Goblins', race: 'Goblin', fac: 'Horde', cards: [14126, 14270] },        // Rocket Barrage, Lost Isles
        { id: 'worgen', name: 'Worgen', race: 'Worgen', fac: 'Alliance', cards: [14125, 14269] }        // Viciousness, Gilneas
    ];
    R.ANOM_PACKS = [1, 3, 5];                         // 2., 4. und 6. Paket-Angebot: viertes Paket der Anomalie
    R.ANOM_RARE = 2;                                  // 3. Auswahl seltener Einzelkarten: vierte Karte aus der Anomalie
    R.DISPEL_RARE = 1;                                // 2. Auswahl seltener Einzelkarten: vierte Karte aus "Gegenschlag"
    R.anomalyById = id => R.ANOMALIES.find(a => a.id === id) || null;
    // Namen aller Karten des normalen Spielerpools (alle Klassen) – Anomalie-Karten sind nur die übrigen
    let baseNames = null;
    const anomBaseNames = () => baseNames || (baseNames = new Set(Object.values(CARDS).filter(cd => R.isPoolCard(cd) && (R.PLAYER_SETS.includes(R.setOf(cd))
        || R.PLAYER_RAID_SETS.includes(R.setOf(cd)) || (R.DK_ALLY_SETS.includes(R.setOf(cd)) && isDkAlly(cd)))).map(cd => cd.name)));
    // Pets (Typzeile "Pet (1)") mit Klasseneinschränkung nur für die passende Klasse (Nutzer 27.12.2026): Bestien → Jäger, Dämonen → Hexenmeister,
    // Elementare → Magier. Kein Paladin bekommt ein Jäger-Pet. cls '*': Pool ist schon nach Klasse gefiltert (Draft-Themen).
    const PET_CLASS = { Beast: 'Hunter', Demon: 'Warlock', Elemental: 'Mage' };
    const isPet = cd => /\bPet \(/.test(cd.typeLine || '');
    // Pets ohne Klasseneinschränkung: nur für die Klassen, deren "[Klasse] Hero:"-Bonus sie nennen (Fetid Bloodworm: Schurke/Todesritter,
    // Bronzeshell Terrapin: Jäger/Krieger …), ohne solchen Bonus für jede Klasse – Nutzer 27.12.2026
    const petHeroCls = cd => [...(cd.text || '').matchAll(/\[([A-Za-z ]+)\] Hero:/g)].map(m => m[1]);
    const petOk = (cd, cls) => { if (cls === '*') return true;
        if ((cd.allowedClasses || []).length) return (cd.allyTypes || []).some(t => PET_CLASS[t] && PET_CLASS[t] === cls);
        const hc = petHeroCls(cd); return !hc.length || hc.includes(cls); };
    R.anomalyFits = function (id, cd, withCards, cls) {
        const a = R.anomalyById(id);
        if (a && cd && (a.cards || []).includes(cd.id)) return !!withCards && !anomBaseNames().has(cd.name);   // Zusatzkarten nur mit der Anomalie
        if (!a || !cd || cd.type !== 'Ally' || cd.unlimited || !(cd.allyTypes || []).includes(a.race)) return false;
        const pet = isPet(cd);
        if (pet && !petOk(cd, cls)) return false;
        return (pet || !a.extra || a.extra(cd)) && !/Monster Hero Required/i.test(cd.text || '') && !anomBaseNames().has(cd.name);   // Pets: auch Hexenmeister-Dämonen
    };
    R.rollAnomaly = function (faction) {
        const l = R.ANOMALIES.filter(a => !a.fac || a.fac === faction);
        return l.length ? R.pick(l).id : null;
    };
    for (const a of R.ANOMALIES) R.DRAFT_THEMES.push({ id: 'anom_' + a.id, anom: a.id, name: 'Anomalie: ' + a.name, desc: 'Verbündete, die es sonst nicht im Spielerpool gibt.', core: cd => R.anomalyFits(a.id, cd, true, '*') });
    // Ausrüstungs-Themen (Nutzer 10.12.2026): neben Waffen/Rüstung/Items ein gemischtes Paket und zwei Pakete „Ausrüstung + Karten, die sie nutzen“
    R.DRAFT_THEMES.push(
        { id: 'gear_kit', name: 'Kriegsausrüstung', desc: 'Eine Waffe, eine Rüstung und ein Item.', core: cd => cd.type === 'Weapon' || cd.type === 'Armor' || cd.type === 'Item', kit: true },
        { id: 'weapon_tech', name: 'Waffe und Technik', desc: 'Karten, die mit Waffen arbeiten, und eine Waffe dazu.', core: cd => cd.type !== 'Weapon' && cd.type !== 'Quest' && dHas(cd, /\bweapons?\b|\bstrike\b/i), support: cd => cd.type === 'Weapon' },
        { id: 'armored', name: 'Gut gerüstet', desc: 'Karten, die mit Rüstung arbeiten, und eine Rüstung dazu.', core: cd => cd.type !== 'Armor' && cd.type !== 'Quest' && dHas(cd, /\barmor\b|\[DEF\]|\bDEF\b/i), support: cd => cd.type === 'Armor' }
    );
    const DRAFT_GENERIC = new Set(['draw', 'heal', 'cc', 'removal', 'dispel', 'burn', 'aoe', 'tricks', 'cheap', 'big', 'ongoing', 'discard', 'tokens']);
    const DRAFT_GEAR = new Set(['weapons', 'armor', 'items', 'gear_kit', 'weapon_tech', 'armored']);
    const dGear = cd => !!cd && (cd.type === 'Weapon' || cd.type === 'Armor' || cd.type === 'Item');
    // ---- Welche Ausrüstung passt zu welchem Helden (Nutzer 10.12.2026). Liefert einen Faktor (0 = kein Bonus, 1 = passt, 1.5 = passt besonders).
    //  - Nahkampfwaffen mit Angriff (ATK ≥ 2 oder Text, der den Angriff erhöht): Krieger, Schurke, Todesritter (alle Specs), Paladin
    //    Retribution, Schamane Enhancement; Jäger (alle) dazu Nahkampf, Survival besonders.
    //  - Fernkampfwaffen: alle Jäger, Marksmanship besonders.
    //  - Protection (Krieger, Paladin): Einhandwaffen mit Angriff oder Effekt; Zweihänder nur Greatsword of Forlorn Visions und
    //    Plasma Rat's Hyper-Scythe, bei einem Helden mit Protector auch Hellreaver und Terokk's Quill.
    //  - Alle anderen Specs: Waffen mit Effekt (Unterstützung), Zauberstäbe für alle, die sie tragen dürfen.
    //  - Effekt verlangt einen Beruf des Helden ("If your hero has Enchanting"): passt besonders.
    //  - Rüstung/Items: wenn der Text die Spielweise des Specs unterstützt (SPEC_STYLE); Protection: alle Rüstungen, Schilde besonders.
    // Keine Karte wird nach Einschätzung ausgeschlossen – ohne Bonus bleibt sie im Pool (Nutzer 10.12.2026).
    const dPlain = cd => dTxt(cd).replace(/\([^)]*\)/g, ' ').replace(/<p>/gi, ' ').trim();
    const dAtkWeapon = cd => (cd.atk || 0) >= 2 || /\+\d+ ATK|\+\[?Infinity\]? ATK|ATK for each|ATK counter/i.test(dTxt(cd));
    const dSupportWeapon = cd => !!dPlain(cd);
    const PROT_2H = new Set(["Greatsword of Forlorn Visions", "Plasma Rat's Hyper-Scythe"]);
    const PROT_2H_PROTECTOR = new Set(['Hellreaver', "Terokk's Quill"]);
    const ATTACK_SPECS = { Warrior: null, Rogue: null, 'Death Knight': null, Paladin: ['Retribution'], Shaman: ['Enhancement'] };   // null = alle Specs
    const dDmgAny = (...ss) => cd => ss.some(x => dDmg(x)(cd));
    const dWeaponPlay = cd => dHas(cd, /\bweapons?\b|\bstrike\b|\+\d+ ATK/i);
    const dDefense = cd => dHas(cd, /prevent|\bDEF\b|\[DEF\]|Protector/i) || cd.slot === 'Off-Hand';
    const SPEC_STYLE = {
        Holy: cd => dHeal(cd) || dDmg('holy')(cd), Discipline: cd => dHeal(cd) || dHas(cd, /prevent/i), Restoration: dHeal,
        Shadow: cd => dDmg('shadow')(cd) || dHas(cd, /discards?\b/i),
        Protection: dDefense, Retribution: cd => dWeaponPlay(cd) || dDmg('holy')(cd),
        Arms: dWeaponPlay, Fury: dWeaponPlay, Combat: dWeaponPlay,
        Assassination: cd => dWeaponPlay(cd) || dSub('Poison')(cd) || dHas(cd, /Poison|Stealth/), Subtlety: cd => dWeaponPlay(cd) || dKw(cd, 'Stealth'),
        Enhancement: cd => dWeaponPlay(cd) || dDmg('nature')(cd), Elemental: dDmgAny('nature', 'fire', 'frost'),
        Fire: dDmg('fire'), Frost: dDmg('frost'), Arcane: dDmg('arcane'),
        Balance: dDmgAny('arcane', 'nature'), Feral: cd => dHas(cd, /\bForm\b/) || dWeaponPlay(cd),
        Affliction: cd => dDmg('shadow')(cd) || dSub('Curse')(cd), Destruction: dDmgAny('fire', 'shadow'), Demonology: cd => dDemon(cd) || dHas(cd, /\bDemons?\b/),
        'Beast Mastery': cd => dPet(cd) || dHas(cd, /\bPets?\b/), Marksmanship: cd => dHas(cd, /Ranged/), Survival: cd => dHas(cd, /\bTraps?\b|Ranged/),
        Blood: cd => dHeal(cd) || dWeaponPlay(cd), Unholy: cd => dSub('Disease')(cd) || dDmg('shadow')(cd)
    };
    const heroProfs = hero => (typeof profsOf === 'function' ? profsOf(hero) : []);
    const heroProtector = hero => /\bProtector\b/.test((hero && hero.text) || '') || !!(hero && hero.protector);
    R.gearFit = function (hero) {
        if (!hero) return () => 0;
        const cls = hero.class, t = hero.talent, profs = heroProfs(hero);
        const attackSpec = cls in ATTACK_SPECS && (!ATTACK_SPECS[cls] || ATTACK_SPECS[cls].includes(t));
        const prot = t === 'Protection' && (cls === 'Warrior' || cls === 'Paladin');
        const style = SPEC_STYLE[t] || (() => false);
        return cd => {
            if (!dGear(cd)) return 0;
            if (profs.some(p => new RegExp('\\b' + p + '\\b').test(dTxt(cd)))) return 1.5;            // Effekt verlangt einen Beruf des Helden
            if (cd.type === 'Weapon') {
                if (cls === 'Druid' && /\bForm\b/.test(dTxt(cd))) return 1.5;                            // Braxxis: alle Druiden-Specs
                if (prot) {
                    if (cd.slot === 'Ranged') return 0;                                          // Nahkampf-Specs: Bonus nur für Nahkampfwaffen
                    if (!cd.twoHanded) return (dAtkWeapon(cd) || dSupportWeapon(cd)) ? 1 : 0;
                    return PROT_2H.has(cd.name) || (PROT_2H_PROTECTOR.has(cd.name) && heroProtector(hero)) ? 1 : 0;
                }
                if (cls === 'Hunter') {
                    if (cd.slot === 'Ranged') return t === 'Marksmanship' ? 1.5 : 1;
                    return dAtkWeapon(cd) || /Ranged weapons?/i.test(dTxt(cd)) ? (t === 'Survival' ? 1.5 : 1) : 0;
                }
                if (attackSpec) return cd.slot !== 'Ranged' && dAtkWeapon(cd) ? 1 : 0;
                if (cd.wsub === 'Wand') return 1;
                return dSupportWeapon(cd) ? 1 : 0;
            }
            if (prot && cd.type === 'Armor') return cd.slot === 'Off-Hand' ? 1.5 : 1;
            return style(cd) ? 1 : 0;
        };
    };
    R.draftThemeById = id => R.DRAFT_THEMES.find(t => t.id === id) || null;
    // Pool des Draft-Helden (Akt 1; Todesritter mit ihren Klassenkarten, siehe poolFor)
    R.draftPool = function (heroId, anomaly) {
        const h = CARDS[heroId]; if (!h) return [];
        return R.poolFor(h.class, h.faction, 1, { heroId, talent: h.talent || null, scourge: !!h.scourge, traitorCards: !!h.traitorCards, anomaly: anomaly || null, anomCards: !!anomaly })   // mit Anomalie: nur für ihre Angebote (Zusatzkarten)
            .filter(cd => cd.type !== 'Hero' && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[cd.id]) && !R.PLAYER_BANNED.has(cd.id));
    };
    const dQual = { Common: 1, Uncommon: 1.2, Rare: 1.5, Epic: 1.6, Legendary: 1.6 };
    // ---- Deck-Gerüst wie bei Jumpstart-Paketen / Duels-„Smart Buckets“: Die Kartenwahl in den Paketen richtet sich nach dem,
    // was dem Deck noch fehlt – Kostenkurve (Schwerpunkt 2–4, wenige 6+) und ein Ally-Anteil um 50 % der Nicht-Quest-Karten.
    // Ziel für die 28 Nicht-Quest-Karten eines 34er-Decks (Kostenstufen ≤1, 2, 3, 4, 5, 6+). Vorher für 20 Karten (26er-Deck):
    // die Kurve war nach ~17 Karten "voll" und lenkte danach kaum noch – 17 % der Decks hatten mehr als vier 6+-Karten (Test #180).
    // Die 6+-Stufe bleibt bei 2,5 (wenige teure Karten), der Zuwachs geht in die Stufen 2–5.
    const DRAFT_CURVE = [4, 6, 6, 5, 4.5, 2.5];
    const dBucket = cd => Math.max(0, Math.min(5, (cd.cost || 0) - 1));
    // Bedarf je Kostenstufe und an Allies; wirkt als Gewicht (fehlt etwas: bis ×2,5, Stufe übervoll: bis ×0,2)
    R.draftNeeds = function (deck) {
        const cds = deck.map(id => CARDS[id]).filter(cd => cd && cd.type !== 'Quest' && cd.type !== 'Location');
        const have = [0, 0, 0, 0, 0, 0]; cds.forEach(cd => have[dBucket(cd)]++);
        const total = DRAFT_CURVE.reduce((a, b) => a + b, 0), prog = Math.min(1, (cds.length + 3) / total);
        const allies = cds.filter(dAlly).length, gear = cds.filter(dGear).length;
        // Ausrüstung (Nutzer 10.12.2026): Ziel 6–8 von 34 Karten, d. h. gut ein Viertel der 28 Nicht-Quest-Karten
        return { have, prog, n: cds.length, allies, allyShort: (cds.length + 3) * 0.45 - allies, allyOver: allies - (cds.length + 3) * 0.62,
            gear, gearShort: (cds.length + 3) * R.GEAR_SHARE[0] - gear, gearOver: gear - (cds.length + 3) * R.GEAR_SHARE[1] };
    };
    R.GEAR_SHARE = [0.22, 0.3];
    R.draftCardWeight = function (cd, need) {
        if (!need || cd.type === 'Quest' || cd.type === 'Location') return 1;
        const b = dBucket(cd), want = DRAFT_CURVE[b] * need.prog - need.have[b];
        let w = R.clamp(1 + 0.45 * want, 0.2, 2.5);
        if (b === 5 && need.have[5] >= 3) w *= need.have[5] >= 4 ? 0.03 : 0.12;          // mehr als drei 6+-Karten nur noch selten, mehr als vier kaum (Raid-Sets bringen viele teure Karten)
        if (need.allyShort > 0.5) w *= dAlly(cd) ? 1 + Math.min(2, need.allyShort * 0.5) : 0.6;
        else if (need.allyOver > 0) w *= dAlly(cd) ? 0.6 : 1.3;
        if (dGear(cd) && need.gearShort !== undefined) {                                   // Ausrüstungsanteil (Nutzer 10.12.2026)
            if (need.gearShort > 0.5) w *= 1 + Math.min(2.5, need.gearShort * 0.7);
            else if (need.gearOver > 0) w *= 0.4;
        }
        return w;
    };
    // n verschiedene Karten aus list, gewichtet (Klassenkarten und Seltenheit). Keine Kopiengrenze im Deck (Nutzer 27.12.2026).
    // need (optional, R.draftNeeds): Kurve und Ally-Anteil des Decks; bonus(cd) (optional): weiterer Faktor (Synergie)
    function dPick(list, n, deck, cls, taken, need, bonus) {
        // CR 100.2d: Reputation des Decks (bzw. der schon gewählten Paketkarten) – keine andere Reputation anbieten
        let rep = R.repOfIds(deck);
        const out = []; let avail = list.filter(cd => !taken.has(cd.id) && R.repFits(cd, rep));
        const nd = need ? { ...need, have: need.have.slice() } : null;                      // Bedarf wächst mit jeder Karte dieses Pakets mit
        while (out.length < n && avail.length) {
            const w = avail.map(cd => (dQual[cd.rarity] || 1) * (R.classCards([cd], cls).length ? 2 : 1) * (out.some(o => (o.cost || 0) === (cd.cost || 0)) ? 0.5 : 1)
                * (nd ? R.draftCardWeight(cd, nd) : 1) * (bonus ? bonus(cd) : 1));
            let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
            for (; i < avail.length - 1; i++) { r -= w[i]; if (r <= 0) break; }
            const cd = avail.splice(i, 1)[0]; out.push(cd); taken.add(cd.id);
            if (R.repOf(cd) && !rep) { rep = cd.reputation; avail = avail.filter(c => R.repFits(c, rep)); }
            if (nd && cd.type !== 'Quest' && cd.type !== 'Location') {
                nd.have[dBucket(cd)]++;
                if (dAlly(cd)) { nd.allyShort -= 1; nd.allyOver += 1; } else { nd.allyShort += 0.45; nd.allyOver -= 0.62; }
                if (nd.gearShort !== undefined) { const g = dGear(cd) ? 1 : 0; nd.gearShort += R.GEAR_SHARE[0] - g; nd.gearOver += g - R.GEAR_SHARE[1]; }
            }
        }
        return out;
    }
    // Was passt zu einem Helden: Karten seines Talentbaums. Die Flip-Kraft zählt nicht (Nutzer 10.12.2026: einmalig je Partie,
    // fast keine Karte dreht den Helden wieder um – vorher brachte sie z. B. Waffen-/Heil-/Schadensthemen nach vorn)
    // Dazu Ausrüstung, die zum Spec passt (R.gearFit)
    R.heroFits = function (hero) {
        const t = hero.talent, gear = R.gearFit(hero);
        return cd => (!!t && (cd.school === t || cardTalentSpec(cd) === t)) || gear(cd) > 0;
    };
    // Schritt 1: je Talentbaum ein Held (Allianz oder Horde zufällig), dazu 1 seltene + 2 passende Karten
    // Draft-Helden nur aus dem Spielerpool (wie R.poolFor): Spieler- und Raid-Sets, Todesritter bis vor Worldbreaker (R.DK_LATE_SET)
    const heroInPool = h => { const st = R.setOf(h); return R.PLAYER_SETS.includes(st) || R.PLAYER_RAID_SETS.includes(st) || (h.class === 'Death Knight' && st < R.DK_LATE_SET); };
    R.draftHeroOffers = function (clsKey) {
        const cls = R.classByKey(clsKey); if (!cls) return [];
        // Verräter-Helden (Set 7) sind wählbar (Nutzer 02.12.2026): je Talentbaum ein Held, dazu der Verräter-Held der Klasse als 4. Wahl.
        // Für ihn gelten die offiziellen Regeln: Verräterkarten erlaubt, "Loyal Hero Required" und Talentbaum-Karten nicht.
        const heroes = Object.values(CARDS).filter(h => h.type === 'Hero' && typeof h.id === 'number' && h.class === cls.en && h.talent && !h.isToken && heroInPool(h) && !R.PLAYER_EXCLUDE.has(h.id) && !(typeof CARD_ISSUES !== 'undefined' && CARD_ISSUES[h.id]));
        const byTalent = {};
        for (const h of heroes) (byTalent[h.talent] = byTalent[h.talent] || []).push(h);
        const talents = Object.keys(byTalent).filter(t => t !== 'Traitor').sort().slice(0, 3).concat(byTalent.Traitor ? ['Traitor'] : []);
        // keine Set-Bevorzugung (Nutzer 05.12.2026); der Held kommt ohne Karten (Nutzer 09.12.2026)
        return talents.map(t => ({ kind: 'hero', hero: R.pick(byTalent[t]).id, cards: [] }));
    };
    // Startkarten (Nutzer 09.12.2026: nach dem ersten Artefakt, als echte Wahl): 3 Pakete zum gewählten Helden,
    // je 1 seltene + 2 passende Karten, keine Karte in zwei Paketen
    // Nutzer 10.12.2026: nur Fähigkeiten der Spezialisierung des Helden – Talentkarten ("… Talent", Spezialisierung benötigt) und
    // die übrigen Fähigkeiten des Talentbaums (school). Fehlen seltene, nimmt das Paket eine ungewöhnliche, dann eine gewöhnliche.
    // Verräter-Helden (Nutzer 10.12.2026): nur Verräter-Karten ("Traitor Hero Required" / Typzeile Traitor), alle Kartentypen
    R.isTraitorCard = cd => !!cd && (/Traitor Hero Required/.test(cd.text || '') || /\bTraitor\b/.test(cd.typeLine || '') || cd.school === 'Traitor');
    R.startFits = hero => cd => !!hero && !!hero.talent && (hero.talent === 'Traitor' ? R.isTraitorCard(cd)
        : cd.type === 'Ability' && (cd.school === hero.talent || cardTalentSpec(cd) === hero.talent));
    R.draftStartOffers = function (heroId) {
        const hero = CARDS[heroId]; if (!hero) return [];
        const cls = hero.class, pool = R.draftPool(heroId).filter(cd => cd.type !== 'Quest'), fit = R.startFits(hero), taken = new Set();   // Quests nur in den Quest-Runden
        let fitting = pool.filter(cd => fit(cd)), out = [];
        // Zu wenige passende Karten: mit Fähigkeiten der Klasse auffüllen
        if (fitting.length < 9) fitting = fitting.concat(R.classCards(pool, cls).filter(cd => cd.type === 'Ability' && !fitting.includes(cd)));
        for (let k = 0; k < 3; k++) {
            let rare = [];
            for (const tier of [['Rare', 'Epic', 'Legendary'], ['Uncommon'], ['Common']]) {
                rare = dPick(fitting.filter(cd => tier.includes(cd.rarity || R.rarityOf(cd.id))), 1, [], cls, taken);
                if (rare.length) break;
            }
            const ids = more => rare.concat(more).map(cd => cd.id);                          // Reputation innerhalb des Pakets einheitlich
            // Seltene Karten für die übrigen Pakete aufheben: zuerst aus den nicht seltenen auffüllen
            const isRare = cd => ['Rare', 'Epic', 'Legendary'].includes(cd.rarity || R.rarityOf(cd.id));
            let more = dPick(fitting.filter(cd => !isRare(cd)), 2, ids([]), cls, taken);
            if (more.length < 2) more = more.concat(dPick(fitting, 2 - more.length, ids(more), cls, taken));
            if (more.length < 2) more = more.concat(dPick(R.classCards(pool, cls).filter(cd => cd.type === 'Ability'), 2 - more.length, ids(more), cls, taken));
            if (rare.length + more.length === 3) out.push({ kind: 'start', cards: ids(more) });
        }
        return out;
    };
    // Paket aus einem Thema: 2 Hauptkarten + 1 Verstärker (sonst 3 Hauptkarten)
    const dQuestSupport = cd => cd.type !== 'Quest' && /\bquests?\b/i.test(dTxt(cd));
    R.DRAFT_THEMES.forEach(t => { if (t.quest) t.support = cd => dQuestSupport(cd) || (cd.type === 'Ally' && (cd.cost || 0) <= 3); });
    // Synergie-Faktor einer Karte: passt sie zum Helden (Talentbaum) oder zu schon gewählten Themen, kommt sie häufiger
    const dSafe = (f, cd) => { try { return !!f(cd); } catch (e) { return false; } };
    const dInTheme = (t, cd) => dSafe(t.core, cd) || (!!t.support && dSafe(t.support, cd));
    function dSynergy(draft) {
        const hero = CARDS[draft.hero], fit = hero ? R.heroFits(hero) : null, gfit = hero ? R.gearFit(hero) : () => 0;
        const themes = Object.keys(draft.picked || {}).map(R.draftThemeById).filter(t => t && !t.quest && !DRAFT_GENERIC.has(t.id));
        const forms = (draft.deck || []).some(id => dTag('Form')(CARDS[id] || {}));             // Braxxis u. a.: stärker, wenn das Deck Gestalten hat
        return cd => {
            const g = dGear(cd) ? gfit(cd) : 0;
            let m = g > 0 ? 1.5 * g : (fit && dSafe(fit, cd)) ? 1.5 : 1;
            if (g > 0 && forms && /\bForm\b/.test(dTxt(cd))) m *= 1.5;
            let k = 0; for (const t of themes) if (dInTheme(t, cd)) k++;
            return m * (1 + 0.4 * Math.min(2, k));
        };
    }
    // gfit (R.gearFit des Helden): Spezialisierungs-Pakete bekommen passende Ausrüstung als dritte Karte, Ausrüstungs-Themen
    // nehmen bevorzugt passende Ausrüstung, andere Themen bei Ausrüstungsmangel ein passendes Ausrüstungsteil (Nutzer 10.12.2026)
    function dPack(theme, pool, deck, cls, need, bonus, gfit) {
        const taken = new Set();
        const fitGear = list => { if (!gfit) return list; const f = list.filter(cd => !dGear(cd) || gfit(cd) > 0); return f.filter(dGear).length >= 4 || !list.some(dGear) ? f : list; };
        if (theme.kit) {                                                                     // Kriegsausrüstung: 1 Waffe, 1 Rüstung, 1 Item
            const gear = fitGear(pool.filter(dGear)), cards = [];
            for (const ty of R.shuffle(['Weapon', 'Armor', 'Item'])) cards.push(...dPick(gear.filter(cd => cd.type === ty), 1, deck.concat(cards.map(cd => cd.id)), cls, taken, need, bonus));
            if (cards.length < 3) cards.push(...dPick(gear, 3 - cards.length, deck.concat(cards.map(cd => cd.id)), cls, taken, need, bonus));
            return cards.length === 3 ? { kind: 'pack', theme: theme.id, cards: cards.map(cd => cd.id) } : null;
        }
        if (theme.id.indexOf('tree_') === 0 && gfit && !theme.support) {                    // Spezialisierung: 2 Fähigkeiten + 1 passende Ausrüstung
            const gp = pool.filter(cd => dGear(cd) && gfit(cd) > 0);
            if (gp.length) theme = { ...theme, support: cd => dGear(cd) && gfit(cd) > 0 };
        }
        if (DRAFT_GEAR.has(theme.id)) pool = fitGear(pool);
        if (theme.quest) {                                                                   // 2 Quests + 1 Quest-Verstärker (sonst ein billiger Ally)
            const q = dPick(pool.filter(theme.core), 2, deck, cls, taken);
            if (q.length < 2) return null;
            const dq = deck.concat(q.map(cd => cd.id));                                     // Reputation im Paket einheitlich (CR 100.2d)
            let s = dPick(pool.filter(dQuestSupport), 1, dq, cls, taken, need, bonus);
            if (!s.length) s = dPick(pool.filter(cd => cd.type === 'Ally' && (cd.cost || 0) <= 3), 1, dq, cls, taken, need, bonus);
            return s.length ? { kind: 'pack', theme: theme.id, cards: q.concat(s).map(cd => cd.id) } : null;
        }
        if (!theme.anom) pool = pool.filter(cd => cd.type !== 'Quest');                      // Quests nur über Quest-Themen (Menge kontrolliert) – Anomalie-Quests gehören ins Paket (Nutzer 27.12.2026)
        const core = pool.filter(theme.core);
        const sup = theme.support ? pool.filter(cd => theme.support(cd) && !theme.core(cd)) : [];
        const dc = cs => deck.concat(cs.map(cd => cd.id));                                   // Reputation im Paket einheitlich (CR 100.2d)
        let cards = dPick(core, sup.length ? 2 : 3, deck, cls, taken, need, bonus);
        if (sup.length) cards = cards.concat(dPick(sup, 1, dc(cards), cls, taken, need, bonus));
        if (cards.length < 3) cards = cards.concat(dPick(core, 3 - cards.length, dc(cards), cls, taken, need, bonus));
        // Fehlen dem Deck Allies, enthält das Paket mindestens einen Ally des Themas (sofern das Thema welche hat)
        if (cards.length === 3 && need && need.allyShort > 1 && !cards.some(dAlly)) {
            const al = dPick(pool.filter(cd => dAlly(cd) && dInTheme(theme, cd)), 1, dc(cards.slice(0, -1)), cls, taken, need, bonus);
            if (al.length) cards[cards.length - 1] = al[0];
        }
        // Fehlt dem Deck Ausrüstung, enthält ein Thema-Paket ein passendes Ausrüstungsteil des Themas (z. B. Feuer → Waffe mit Feuerschaden)
        if (cards.length === 3 && need && need.gearShort > 0.5 && !cards.some(dGear) && !theme.quest) {
            const slot = [2, 1, 0].find(i => !dAlly(cards[i]) || cards.filter(dAlly).length > 1);
            const cand = pool.filter(cd => dGear(cd) && dInTheme(theme, cd) && (!gfit || gfit(cd) > 0));
            if (slot !== undefined && cand.length) {
                const g = dPick(cand, 1, dc(cards.filter((_, i) => i !== slot)), cls, taken, need, bonus);
                if (g.length) cards[slot] = g[0];
            }
        }
        return cards.length === 3 ? { kind: 'pack', theme: theme.id, cards: cards.map(cd => cd.id) } : null;
    }
    // 3 verschiedene Pakete; ein Thema wird im ganzen Draft höchstens zweimal angeboten (draft.offered).
    // Wie die Synergie- und Wild-Picks der LoR-Expeditionen bzw. die Buckets im Dungeon Run: zwei Angebote bauen auf dem Deck auf
    // (schon gewählte Themen, Themen mit Karten im Deck oder passend zum Helden), eines ist ein neues Thema („wild“).
    R.draftPackOffers = function (draft) {
        const hero = CARDS[draft.hero], pool = R.draftPool(draft.hero), cls = hero.class;
        const offered = draft.offered || {}, picked = draft.picked || {};
        const deckCds = draft.deck.map(id => CARDS[id]).filter(Boolean);
        const need = R.draftNeeds(draft.deck), bonus = dSynergy(draft), fit = R.heroFits(hero), gfit = R.gearFit(hero);
        // Duo-Themen zum gewählten Duo-Artefakt: garantiert 2-mal, danach höher gewichtet und bis zu 4-mal (Nutzer 09.12.2026)
        const duo = new Set((draft.arts || []).map(a => 'duo_' + a).filter(id => R.draftThemeById(id)));
        const maxOff = t => duo.has(t.id) ? 4 : t.id === 'dispel' ? R.DISPEL_PACKS.length : 2;
        const cands = R.shuffle(R.DRAFT_THEMES.filter(t => !t.quest && !t.anom && (t.id !== 'dispel' || R.DISPEL_PACKS.includes(R.DRAFT_STEPS.slice(0, draft.step).filter(x => x === 'pack').length)) && (!t.fac || t.fac === hero.faction) && (!t.cls || t.cls.includes(cls)) && (offered[t.id] || 0) < maxOff(t)));
        // Thematische Pakete (Fraktion, Rasse, Keyword, Klassenmechanik) häufiger als allgemeine; Themen mit vielen Klassenkarten bevorzugt
        const info = t => {
            const core = pool.filter(t.core); if (core.length < 4) return null;
            const w = DRAFT_GENERIC.has(t.id) ? 1 : t.id.indexOf('tree_') === 0 ? 1.3 : 1.8;   // Talentbaum-Themen gibt es viele – etwas seltener
            const base = Math.random() * w + Math.min(0.6, R.classCards(core, cls).length / 10);
            const overlap = deckCds.filter(cd => dInTheme(t, cd)).length;                   // Karten des Themas schon im Deck
            const heroFit = core.filter(cd => dSafe(fit, cd)).length / core.length;           // Anteil passend zum Helden
            const allyRich = core.filter(dAlly).length / core.length;
            const syn = (picked[t.id] || 0) * 1.0 + Math.min(1, overlap / 4) * 0.9 + heroFit * 0.8 + (duo.has(t.id) ? 1.5 : 0);
            // Fehlt Ausrüstung, kommen Ausrüstungs- und Spezialisierungs-Pakete (mit Ausrüstung) nach vorn
            const gearUp = need.gearShort > 1 && (DRAFT_GEAR.has(t.id) || t.id.indexOf('tree_') === 0) ? Math.min(1.5, need.gearShort * 0.4) : 0;
            return { t, base, syn, allyRich, s: base + syn + gearUp + (need.allyShort > 1 ? allyRich * 1.2 : 0) };
        };
        const all = cands.map(info).filter(Boolean);
        const out = [];
        const mustDuo = all.filter(x => duo.has(x.t.id) && (offered[x.t.id] || 0) < 2);
        const take = x => {
            if (out.length >= 3 || out.some(p => p.theme === x.t.id)) return;
            if (DRAFT_GEAR.has(x.t.id) && out.some(p => DRAFT_GEAR.has(p.theme))) return;   // höchstens ein Ausrüstungspaket je Angebot
            const p = dPack(x.t, pool, draft.deck, cls, need, bonus, gfit);
            if (p) out.push(p);
        };
        const synRank = all.slice().sort((a, b) => b.s - a.s);
        for (const x of mustDuo) take(x);                                                    // garantierte Duo-Angebote zuerst
        // Paket "Gegenschlag" kommt garantiert 3-mal, je in einem anderen Angebot: im 1., 3. und 5. Paket-Angebot (Nutzer 27.12.2026).
        // Sonst nie (siehe cands), damit es genau diese 3 Angebote sind.
        const packNo = R.DRAFT_STEPS.slice(0, draft.step).filter(x => x === 'pack').length;   // 0 = erstes Paket-Angebot
        if (R.DISPEL_PACKS.includes(packNo)) for (const x of all) if (x.t.id === 'dispel') take(x);
        for (const x of synRank) { if (out.length >= 2) break; take(x); }
        const wild = all.filter(x => !picked[x.t.id] && x.syn < 0.6).sort((a, b) => b.base - a.base);
        for (const x of wild) { if (out.length >= 3) break; take(x); }
        for (const x of synRank) { if (out.length >= 3) break; take(x); }
        // Fehlen dem Deck Allies (z. B. Todesritter: Klassenthemen sind fast nur Fähigkeiten), ist immer ein Ally-Paket dabei
        const allyPack = p => p.cards.filter(id => dAlly(CARDS[id])).length >= 2;
        if (need.allyShort > 1.5 && !out.some(allyPack)) {
            for (const x of all.filter(x => x.allyRich >= 0.6 && !out.some(p => p.theme === x.t.id)).sort((a, b) => b.s - a.s)) {
                const p = dPack(x.t, pool, draft.deck, cls, need, bonus, gfit);
                if (!p || !allyPack(p)) continue;
                if (out.length >= 3) { const keep = o => !picked[o.theme] && o.theme !== 'dispel', i = out.findIndex(keep); out.splice(i >= 0 ? i : out.findIndex(o => o.theme !== 'dispel'), 1); }   // Gegenschlag bleibt
                out.push(p); break;
            }
        }
        // Fehlt dem Deck deutlich Ausrüstung, ist immer ein Ausrüstungs-Paket dabei (Nutzer 10.12.2026); ersetzt kein Ally-Paket
        const gearPack = p => p.cards.filter(id => dGear(CARDS[id])).length >= 2;
        if (need.gearShort > 1.5 && !out.some(gearPack)) {
            for (const x of all.filter(x => DRAFT_GEAR.has(x.t.id) && !out.some(p => p.theme === x.t.id)).sort((a, b) => b.s - a.s)) {
                const p = dPack(x.t, pool, draft.deck, cls, need, bonus, gfit);
                if (!p || !gearPack(p)) continue;
                const gi = out.findIndex(o => DRAFT_GEAR.has(o.theme));                       // höchstens ein Ausrüstungspaket je Angebot
                if (gi >= 0) out.splice(gi, 1);
                else if (out.length >= 3) {
                    const i = out.findIndex(o => !picked[o.theme] && !allyPack(o) && !duo.has(o.theme) && o.theme !== 'dispel');   // Gegenschlag bleibt
                    if (i < 0) break;
                    out.splice(i, 1);
                }
                out.push(p); break;
            }
        }
        // Anomalie (R.ANOMALIES): in 3 Paket-Angeboten zusätzlich ein viertes Paket mit ihren Verbündeten (Nutzer 27.12.2026)
        if (draft.anomaly && R.ANOM_PACKS.includes(packNo)) {
            const t = R.draftThemeById('anom_' + draft.anomaly);
            const p = t && dPack(t, R.draftPool(draft.hero, draft.anomaly), draft.deck, cls, need, bonus, gfit);
            if (p) out.push(p);
        }
        const res = R.shuffle(out);
        res.forEach(p => { offered[p.theme] = (offered[p.theme] || 0) + 1; });
        draft.offered = offered;
        return res;
    };
    // Quest-Runde: drei Angebote mit je 3 zufälligen Quests aus allen Quests des Pools, jede gleich wahrscheinlich (Nutzer 27.12.2026:
    // vorher immer dieselben drei Themen – "Gefährten gesucht" ständig, 35 Quests nie). Innerhalb einer Runde keine Quest doppelt
    R.draftQuestOffers = function (draft) {
        const core = R.draftThemeById('quests').core;
        const qs = R.shuffle(R.draftPool(draft.hero).filter(cd => core(cd)).map(cd => cd.id).filter((id, i, a) => a.indexOf(id) === i)), out = [];
        for (let i = 0; i + 3 <= qs.length && out.length < 3; i += 3) out.push({ kind: 'pack', theme: 'quests', cards: qs.slice(i, i + 3) });
        return out;
    };
    // 3 starke einzelne Karten (selten oder episch), möglichst verschiedene Kartentypen; zwei davon passen zum Deck
    // (Themen, Held, Kurve), die dritte ist frei – so lohnt sich ein Thema, ohne dass die Wahl vorgegeben ist
    R.draftRareOffers = function (draft) {
        const hero = CARDS[draft.hero], pool = R.draftPool(draft.hero), cls = hero.class, taken = new Set(), out = [];
        const need = R.draftNeeds(draft.deck), bonus = dSynergy(draft);
        const strong = pool.filter(cd => ['Rare', 'Epic', 'Legendary'].includes(cd.rarity) && cd.type !== 'Quest' && cd.type !== 'Location' && (cd.cost || 0) >= 2);
        const synBonus = cd => { const b = bonus(cd); return b > 1 ? b * b : 0.15; };         // passende Karten deutlich häufiger
        for (const type of R.shuffle(['Ally', 'Ability', 'Ally', 'Weapon', 'Armor', 'Ability'])) {
            if (out.length >= 3) break;
            const c = dPick(strong.filter(cd => cd.type === type), 1, draft.deck, cls, taken, need, out.length < 2 ? synBonus : null);
            out.push(...c);
        }
        if (out.length < 3) out.push(...dPick(strong, 3 - out.length, draft.deck, cls, taken, need));
        const res = R.shuffle(out).map(cd => ({ kind: 'rare', cards: [cd.id] }));
        // Vierte Karte (Nutzer 27.12.2026): in einer Auswahl aus "Gegenschlag" (R.DISPEL_RARE), in einer aus der Anomalie (R.ANOM_RARE);
        // bevorzugt selten oder episch, sonst jede Karte des Themas
        const rareNo = R.DRAFT_STEPS.slice(0, draft.step).filter(x => x === 'rare').length;    // 0 = erste Auswahl
        const themeId = rareNo === R.DISPEL_RARE ? 'dispel' : rareNo === R.ANOM_RARE && draft.anomaly ? 'anom_' + draft.anomaly : null;
        const t = themeId && R.draftThemeById(themeId);
        if (t) {
            const tp = (t.anom ? R.draftPool(draft.hero, draft.anomaly) : pool).filter(cd => (t.anom || (cd.type !== 'Quest' && cd.type !== 'Location')) && dSafe(t.core, cd));   // Anomalie: auch ihre Quest
            let c = dPick(tp.filter(cd => ['Rare', 'Epic', 'Legendary'].includes(cd.rarity)), 1, draft.deck, cls, taken, need);
            if (!c.length) c = dPick(tp, 1, draft.deck, cls, taken, need);
            if (c.length) res.push({ kind: 'rare', theme: t.id, cards: [c[0].id] });
        }
        return res;
    };
    R.draftNew = clsKey => ({ cls: clsKey, step: 0, hero: null, deck: [], offered: {}, picked: {}, offers: R.draftHeroOffers(clsKey) });
    // Wahl übernehmen und das nächste Angebot erzeugen; liefert true, wenn das Deck fertig ist
    R.draftChoose = function (draft, i) {
        const o = draft.offers[i]; if (!o) return false;
        // Startkarten erst im nächsten Schritt ('start'). Mit dem Helden kommen 2x Burn Away (ID 156) fest ins Deck, ohne Auswahl –
        // im Spielerpool gibt es kaum Antworten auf gegnerische Fähigkeiten (Nutzer 27.12.2026)
        if (o.kind === 'hero') { draft.hero = o.hero; draft.deck.push(...R.DRAFT_FIXED); draft.anomaly = R.rollAnomaly(CARDS[o.hero].faction); }   // Anomalie nach der Heldenwahl
        else draft.deck.push(...o.cards);
        if (o.kind === 'pack' && o.theme) (draft.picked || (draft.picked = {}))[o.theme] = ((draft.picked || {})[o.theme] || 0) + 1;
        draft.step++;
        const next = R.DRAFT_STEPS[draft.step];
        draft.offers = !next ? [] : next === 'start' ? R.draftStartOffers(draft.hero)
            : next === 'pack' ? R.draftPackOffers(draft) : next === 'quest' ? R.draftQuestOffers(draft) : R.draftRareOffers(draft);
        if (next && !draft.offers.length) draft.offers = R.draftRareOffers(draft);                 // Rückfall, falls kein Paket passt
        return !next;
    };
    // Automatisch draften (Tests, Simulation): wählt zufällig
    R.autoDraft = function (clsKey) {
        const d = R.draftNew(clsKey);
        while (!R.draftChoose(d, Math.floor(Math.random() * d.offers.length))) { }
        return d;
    };

    // ---------------------------------------------------------------- Aufwertungen
    function twinToken(baseId) {
        const key = 'RLTOK_' + baseId;
        if (!CARDS[key]) {
            const b = CARDS[baseId];
            CARDS[key] = {
                ...b, id: key, name: b.name + ' (Abbild)', imgName: b.imgName || b.name, imgId: b.imgId || b.id,
                set: b.set || 1, num: b.set ? b.num : b.id,
                atk: 1, hp: 1, text: '', kw: {}, isToken: true
            };
            FX[key] = {};
        }
        return key;
    }
    R.twinToken = twinToken;
    R.baseIdOf = function (cardId) {
        const cd = CARDS[cardId];
        return cd && cd.upgradedFrom ? cd.upgradedFrom : cardId;
    };

    R.returnToHand = function (s, uid, pid) {
        const p = getPlayer(s, pid); if (!p) return;
        let c = null, i = p.graveyard.findIndex(x => x.uid === uid);
        if (i >= 0) { c = p.graveyard.splice(i, 1)[0]; }
        else { i = p.removed.findIndex(x => x.uid === uid); if (i >= 0) c = p.removed.splice(i, 1)[0]; }
        if (!c) return;
        resetInst(c); p.hand.push(c);
        L(s, tr`↩ ${c.name} kommt auf die Hand zurück.`, '', pid);
    };

    // ---------------------------------------------------------------- Gemeinsamer Effekt-Pool
    // Artefakte und Kartenaufwertungen greifen auf DENSELBEN Pool zu. Die Texte
    // sind absichtlich namenlos und kurz: Der Spieler soll die Wirkung erkennen,
    // nicht ein wiederkehrendes Etikett. Doppelte Effekte (Artefakt + Karte)
    // addieren sich, weil jeder Effekt seine eigene Quelle hat.
    R.EFFECTS = {};
    R.CARD_EFFECTS = [];
    function defEffect(def) {
        R.EFFECTS[def.id] = def;
        if (def.kind === 'card') R.CARD_EFFECTS.push(def);
        return def;
    }
    function defCard(def) { def.kind = 'card'; return defEffect(def); }
    // Feste Gegner-Aufwertung (nicht in R.CARD_EFFECTS: wird nie angeboten oder zufällig vergeben), über cardMods in R.FIXED_ELITE
    R.EFFECTS.foe_orc = { id: 'foe_orc', kind: 'card', text: 'Volk: Orc', mod: { race: 'Orc' } };
    function defArt(def) { def.kind = 'art'; return defEffect(def); }
    // Volk: auch mit Zusatz im Typ ("Blood Elf Researcher", "Dwarf Flight Master") – mehrteilige Völker stehen in allyTypes
    // getrennt ("Blood", "Elf"), deshalb als ganzes Wort im race-Text suchen (Nutzer 02.12.2026: Blutelfen zählten nicht)
    function isRace(c, r) { return !!c && (c.race === r || (c.allyTypes || []).indexOf(r) >= 0 || (' ' + (c.race || '') + ' ').indexOf(' ' + r + ' ') >= 0); }
    function isPetCard(c) { return !!c && (c.isPet || !!(c.limitTags && c.limitTags.Pet !== undefined)); }   // Jäger-Pets und Warlock-Dämonen (Tag Pet)
    function isDemon(c) { return !!c && c.type === 'Ally' && (/\bDemon\b/.test(c.race || '') || (c.allyTypes || []).indexOf('Demon') >= 0); }   // auch „Imp Demon“ usw.
    function isClass(c, k) { return !!c && (c.allyClass === k || (c.allyTypes || []).indexOf(k) >= 0); }
    function ctrlRace(s, pid, r) { const p = getPlayer(s, pid); return !!(p && (p.allies || []).some(a => isRace(a, r))); }
    function ctrlClass(s, pid, k) { const p = getPlayer(s, pid); return !!(p && (p.allies || []).some(a => isClass(a, k))); }
    function hashStr(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        // Avalanche-Finalisierung: ohne sie hängt das niederwertige Bit an der
        // letzten Zeichenposition und modulo einer geraden Poolgröße wäre nur
        // die Hälfte der Effekte erreichbar.
        h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
        h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
        h ^= h >>> 16;
        return h >>> 0;
    }

    const ALL_CARD_TYPES = ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'];
    const GEAR_TYPES = ['Weapon', 'Armor', 'Item'];
    const NON_ABILITY = ['Ally', 'Weapon', 'Armor', 'Item'];

    // ---- Kartenaufwertungen: kurze, anonyme Effekte -------------------------
    // Ally
    defCard({ id: 'up_fero', text: '+2 Angriff und Ferocity.', types: ['Ally'], mod: { atk: 2, kw: { ferocity: true } } });
    defCard({ id: 'up_guard_ally', text: '+3 Gesundheit und Protector.', types: ['Ally'], mod: { hp: 3, kw: { protector: true } } });
    defCard({
        id: 'up_twin', text: 'Beim Ins-Spiel-Kommen: beschwöre eine 1/1 Kopie.', types: ['Ally'],
        enter: (s, c, pid, baseId) => { makeToken(s, twinToken(baseId), pid, {}); }
    });
    defCard({
        id: 'up_enter_draw', text: 'Beim Ins-Spiel-Kommen: ziehe 1 Karte.', types: NON_ABILITY,
        enter: (s, c, pid) => { drawFor(s, pid, 1); }
    });
    defCard({
        id: 'up_enter_gold', text: 'Beim Ins-Spiel-Kommen: erhalte 4 Gold.', types: NON_ABILITY,
        enter: (s, c, pid) => { if (pid === 1) addRunGold(s, 4); }
    });
    defCard({
        id: 'up_enter_heal', text: 'Beim Ins-Spiel-Kommen: heile 2 Schaden.', types: NON_ABILITY,
        enter: (s, c, pid) => { healHeroFor(s, pid, 2); }
    });
    defCard({
        id: 'up_enter_ping', text: 'Beim Ins-Spiel-Kommen: 1 Schaden am gegnerischen Helden.', types: NON_ABILITY,
        enter: (s, c, pid) => { q(s, { op: 'call', k: 'E:rlpingHero', a: { pid, amt: 1, dt: 'Shadow' } }); }
    });
    defCard({
        id: 'up_enter_exhaust', text: 'Beim Ins-Spiel-Kommen: erschöpfe einen gegnerischen Ally.', types: ['Ally'],
        enter: (s, c, pid) => { const l = enemyAllies(s, pid); if (l.length) exhaust(s, R.pick(l)); }
    });
    defCard({
        id: 'up_death_draw', text: 'Wenn diese Karte stirbt: ziehe 1 Karte.', types: ['Ally'],
        died: (s, c, d) => { const w = d.snap.wasCtrl || 0; if (w) drawFor(s, w, 1); }
    });
    defCard({
        id: 'up_death_token', text: 'Wenn diese Karte stirbt: beschwöre eine 1/1 Schlange.', types: ['Ally'],
        died: (s, c, d) => { const w = d.snap.wasCtrl || 0; if (w) makeToken(s, 9601, w, {}); }
    });
    defCard({
        id: 'up_death_gold', text: 'Wenn diese Karte stirbt: erhalte 4 Gold.', types: ['Ally'],
        died: (s, c, d) => { if ((d.snap.wasCtrl || 0) === 1) addRunGold(s, 4); }
    });
    defCard({
        id: 'up_rage_atk', text: 'Wenn diese Karte angreift: +1 Angriff in diesem Zug.', types: ['Ally', 'Weapon'],
        attacks: (s, c) => addTM(c, { k: 'atk', v: 1, turn: s.turn })
    });
    defCard({
        id: 'up_attack_gold', text: 'Wenn diese Karte angreift: erhalte 3 Gold.', types: ['Ally', 'Weapon'],
        attacks: (s, c, d) => { if ((d.apid || 0) === 1) addRunGold(s, 3); }
    });
    defCard({
        id: 'up_attack_heal', text: 'Wenn diese Karte angreift: heile 2 Schaden.', types: ['Ally', 'Weapon'],
        attacks: (s, c, d) => { if (d.apid) healHeroFor(s, d.apid, 2); }
    });
    defCard({
        id: 'up_attack_ping', text: 'Wenn diese Karte angreift: 1 Schaden am gegnerischen Helden.', types: ['Ally', 'Weapon'],
        attacks: (s, c, d) => { if (d.apid) q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: d.apid, amt: 1, dt: 'Melee' } }); }
    });
    defCard({
        id: 'up_hurt_gold', text: 'Wenn diese Karte Schaden erleidet: erhalte 2 Gold (1x/Zug).', types: ['Ally'],
        hurt: (s, c) => { if (ctrlOf(s, c) !== 1 || flag(s, 't:cd_hurt_gold')) return; setFlag(s, 't:cd_hurt_gold'); addRunGold(s, 2); }
    });
    defCard({
        id: 'up_hurt_thorns', text: 'Wenn diese Karte Schaden erleidet: 1 Schaden am Angreifer.', types: ['Ally'],
        hurt: (s, c, d) => { if (d.src) q(s, { op: 'call', k: 'E:rlpingUid', a: { pid: ctrlOf(s, c), uid: d.src, amt: 1, dt: 'Melee' } }); }
    });
    defCard({
        id: 'up_hurt_draw', text: 'Wenn diese Karte Schaden erleidet: ziehe 1 Karte (1x/Zug).', types: ['Ally'],
        hurt: (s, c) => { const pid = ctrlOf(s, c), k = 't:cd_hurt_draw' + (pid === 1 ? '' : pid); if (flag(s, k)) return; setFlag(s, k); drawFor(s, pid, 1); }
    });
    defCard({
        id: 'up_start_draw', text: 'Zu Beginn deines Zuges: ziehe 1 Karte.', types: NON_ABILITY,
        startTurn: (s, c, pid) => { drawFor(s, pid, 1); }
    });
    defCard({
        id: 'up_start_gold', text: 'Zu Beginn deines Zuges: erhalte 2 Gold.', types: NON_ABILITY,
        startTurn: (s, c, pid) => { if (pid === 1) addRunGold(s, 2); }
    });
    defCard({
        id: 'up_start_heal', text: 'Zu Beginn deines Zuges: heile 1 Schaden.', types: NON_ABILITY,
        startTurn: (s, c, pid) => { healHeroFor(s, pid, 1); }
    });
    defCard({
        id: 'up_start_ping', text: 'Zu Beginn deines Zuges: 1 Schaden am gegnerischen Helden.', types: NON_ABILITY,
        startTurn: (s, c, pid) => { q(s, { op: 'call', k: 'E:rlpingHero', a: { pid, amt: 1, dt: 'Shadow' } }); }
    });
    defCard({
        id: 'up_aura_atk', text: 'Deine anderen Allies haben +1 Angriff.', types: ['Ally'],
        aura: (s, self, other, kind) => kind === 'atk' ? 1 : 0
    });
    defCard({
        id: 'up_aura_hp', text: 'Deine anderen Allies haben +1 Gesundheit.', types: ['Ally'],
        aura: (s, self, other, kind) => kind === 'hp' ? 1 : 0
    });
    defCard({ id: 'up_aura_cost', text: 'Deine anderen Allies kosten (1) weniger.', types: ['Ally'], auraCost: 1 });
    defCard({ id: 'up_spell_aura', text: 'Deine Fähigkeiten kosten (1) weniger.', types: ['Ally'], spellCost: 1 });
    defCard({
        id: 'up_troll_atk', text: 'Wenn du einen Troll kontrollierst: +2 Angriff.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Troll')) addTM(c, { k: 'atk', v: 2 }); }
    });
    defCard({
        id: 'up_orc_hp', text: 'Wenn du einen Orc kontrollierst: +1/+1.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Orc')) { addTM(c, { k: 'atk', v: 1 }); addTM(c, { k: 'hp', v: 1 }); } }
    });
    defCard({
        id: 'up_tauren_hp', text: 'Wenn du einen Tauren kontrollierst: +2 Gesundheit.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Tauren')) addTM(c, { k: 'hp', v: 2 }); }
    });
    defCard({
        id: 'up_dwarf_guard', text: 'Wenn du einen Zwerg kontrollierst: Protector.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Dwarf')) addTM(c, { k: 'protector' }); }
    });
    defCard({
        id: 'up_nightelf_elusive', text: 'Wenn du einen Nachtelfen kontrollierst: Elusive.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Night Elf')) addTM(c, { k: 'elusive' }); }
    });
    defCard({
        id: 'up_bloodelf_ping', text: 'Wenn du einen Blutelfen kontrollierst: 1 Schaden am gegnerischen Helden.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Blood Elf')) q(s, { op: 'call', k: 'E:rlpingHero', a: { pid, amt: 1, dt: 'Arcane' } }); }
    });
    defCard({
        id: 'up_gnome_draw', text: 'Wenn du einen Gnom kontrollierst: ziehe 1 Karte.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Gnome')) drawFor(s, pid, 1); }
    });
    defCard({
        id: 'up_human_heal', text: 'Wenn du einen Menschen kontrollierst: heile 2 Schaden.', types: ['Ally'],
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Human')) healHeroFor(s, pid, 2); }
    });
    // Fähigkeit
    defCard({
        id: 'up_play_draw', text: 'Beim Ausspielen: ziehe 1 Karte.', types: ['Ability'],
        play: (s, it, p) => { drawFor(s, p.id, 1); }
    });
    defCard({
        id: 'up_play_ping', text: 'Beim Ausspielen: 2 Schaden an einem zufälligen Gegner.', types: ['Ability'],
        play: (s, it, p) => { q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: p.id, amt: 2, dt: 'Arcane' } }); }
    });
    defCard({
        id: 'up_play_heal', text: 'Beim Ausspielen: heile 3 Schaden.', types: ['Ability'],
        play: (s, it, p) => { healHeroFor(s, p.id, 3); }
    });
    defCard({
        id: 'up_play_gold', text: 'Beim Ausspielen: erhalte 5 Gold.', types: ['Ability'],
        play: (s, it, p) => { if (p.id === 1) addRunGold(s, 5); }
    });
    defCard({
        id: 'up_echo', text: 'Beim Ausspielen: erhalte eine Kopie auf die Hand (1x/Zug).', types: ['Ability'],
        play: (s, it, p, baseId) => {
            const k = 't:up_echo' + (p.id === 1 ? '' : p.id); if (flag(s, k) || p.hand.length >= 10) return;
            setFlag(s, k); p.hand.push(makeCardInst(baseId, false, p.id));
        }
    });
    defCard({
        id: 'up_overload', text: 'Kostet (2) weniger. Nächster Zug: 2 Ressourcen erschöpft.', types: ALL_CARD_TYPES, mod: { cost: -2 },
        play: (s, it, p) => { if (p.id === 1) addPE(s, p.id, { k: 'rlOverload', n: 2, untilTurn: s.turn + 2, used: false }); },
        enter: (s, c, pid) => { if (pid === 1) addPE(s, pid, { k: 'rlOverload', n: 2, untilTurn: s.turn + 2, used: false }); }
    });
    defCard({
        id: 'up_blood', text: 'Kostet (2) weniger. Beim Ausspielen: 3 Schaden an deinem Helden.', types: ALL_CARD_TYPES, mod: { cost: -2 },
        play: (s, it, p) => { if (p.id === 1) dealDamage(s, { src: p.hero.uid, tgt: p.hero.uid, amt: 3, sp: p.id }); },
        enter: (s, c, pid) => { if (pid === 1) { const p = getPlayer(s, 1); dealDamage(s, { src: p.hero.uid, tgt: p.hero.uid, amt: 3, sp: 1 }); } }
    });
    defCard({
        id: 'up_return', text: 'Kommt nach dem Verlassen des Spiels auf die Hand zurück.', types: ALL_CARD_TYPES,
        play: (s, it, p, baseId, upId) => {
            if (it.dest !== 'graveyard' || p.hand.length >= 10) return;
            p.hand.push(makeCardInst(upId, false, p.id)); it.dest = 'removed';
        },
        leave: (s, snap, dest) => {
            if (dest === 'graveyard' && !snap.isToken) R.returnToHand(s, snap.uid, snap.wasCtrl || snap.owner || 1);
        }
    });
    defCard({
        id: 'up_guard_spell', text: 'Beim Ausspielen: Verhindere die nächsten 3 Schaden, die deinem Helden in diesem Zug zugefügt würden.', types: ['Ability'],
        play: (s, it, p) => { addPrevent(s, 3, p.id); }
    });
    // Ausrüstung
    defCard({ id: 'up_weapon_atk', text: '+2 Angriff.', types: ['Weapon'], mod: { atk: 2 } });
    defCard({ id: 'up_armor_def', text: '+2 Verteidigung.', types: ['Armor'], mod: { def: 2 } });
    defCard({ id: 'up_gear_hp', text: 'Dein Held hat +3 Gesundheit.', types: GEAR_TYPES, mod: { heroHp: 3 } });
    defCard({ id: 'up_gear_reduce', text: 'Dein Held erleidet 1 Schaden weniger.', types: ['Armor', 'Item'], heroDmgReduce: 1 });
    defCard({
        id: 'up_gear_draw', text: 'Beim Ins-Spiel-Kommen: ziehe 1 Karte.', types: GEAR_TYPES,
        enter: (s, c, pid) => { drawFor(s, pid, 1); }
    });
    defCard({
        id: 'up_gear_gold', text: 'Beim Ins-Spiel-Kommen: erhalte 4 Gold.', types: GEAR_TYPES,
        enter: (s, c, pid) => { if (pid === 1) addRunGold(s, 4); }
    });
    defCard({
        id: 'up_gear_heal', text: 'Beim Ins-Spiel-Kommen: heile 3 Schaden.', types: GEAR_TYPES,
        enter: (s, c, pid) => { healHeroFor(s, pid, 3); }
    });
    // Allgemein
    defCard({
        id: 'up_vamp', text: 'Schaden dieser Karte heilt deinen Helden.', types: ALL_CARD_TYPES,
        deal: (s, c, d) => { if (((d && d.amt) || 0) > 0) trig(s, { k: 'healHero', a: { pid: d.spid || 1, amt: d.amt } }); }
    });
    defCard({ id: 'up_dmg1', text: 'Diese Karte fügt 1 Schaden mehr zu.', types: ALL_CARD_TYPES, dmgOut: 1 });
    defCard({
        id: 'up_gold_dmg', text: 'Wenn diese Karte Schaden zufügt: erhalte 2 Gold (1x/Zug).', types: ALL_CARD_TYPES,
        deal: (s, c, d) => { if ((d && d.spid) !== 1 || flag(s, 't:cd_gold_dmg')) return; setFlag(s, 't:cd_gold_dmg'); addRunGold(s, 2); }
    });
    defCard({
        id: 'up_cond_undead', text: 'Wenn du einen Untoten kontrollierst: kostet (1) weniger.', types: ALL_CARD_TYPES,
        cost: (s, card, pid) => ctrlRace(s, pid || 1, 'Undead') ? -1 : 0
    });
    defCard({
        id: 'up_cond_draenei', text: 'Wenn du einen Draenei kontrollierst: heile beim Ausspielen 2.', types: ALL_CARD_TYPES,
        play: (s, it, p) => { if (ctrlRace(s, p.id, 'Draenei')) healHeroFor(s, p.id, 2); },
        enter: (s, c, pid) => { if (ctrlRace(s, pid, 'Draenei')) healHeroFor(s, pid, 2); }
    });

    // ---- Schlüsselwort-Aufwertungen (Regel-Keywords und Zonen) ---------------
    // Instant (CR 410): auch im Zug des Gegners und im Kampf spielbar.
    defCard({ id: 'up_quick', text: 'Instant: Du darfst diese Karte spielen, wann immer du Priorität hast – auch im Zug des Gegners.', types: ALL_CARD_TYPES, mod: { instant: true } });
    // Thrown (Glossar): Long-Range beim Zuschlagen, am Zugende zurück auf die Hand (cardfx10.js liest das TM 'thrown').
    defCard({
        id: 'up_thrown', text: 'Thrown: Wenn du mit dieser Waffe zuschlägst, hat dein Held in diesem Kampf Long-Range. Am Ende des Zuges kommt diese Waffe auf deine Hand zurück.', types: ['Weapon'],
        enter: (s, c, pid) => { addTM(c, { k: 'thrown' }); }
    });
    // Sentinel (Glossar): "When this card exhausts for the first time each turn, ready it."
    defCard({
        id: 'up_sentinel', text: 'Kostet (1) mehr. Sentinel: Wenn diese Karte zum ersten Mal in einem Zug erschöpft wird, mache sie bereit.', types: ['Ally', 'Armor', 'Item'], mod: { cost: 1 },
        exhausted: (s, c) => { if (c.rlSent === s.turn) return; c.rlSent = s.turn; q(s, { op: 'call', k: 'E:rlReady', a: { uid: c.uid } }); }
    });
    defCard({
        id: 'up_discard', text: 'Wenn du diese Karte abwirfst: ziehe 1 Karte und füge einem zufälligen Gegner 2 Schaden zu.', types: ['Ally', 'Ability'],
        discarded: (s, c, d) => { if (!d.pid) return; drawFor(s, d.pid, 1); q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: d.pid, amt: 2, dt: 'Shadow' } }); }
    });
    // Death Rattle (Glossar): löst aus, wenn die Karte von irgendwo in den Friedhof kommt (cardfx12.js, c.rlDR).
    defCard({
        id: 'up_dr_draw', text: 'Death Rattle: Ziehe 1 Karte. (Wenn diese Karte von irgendwo in deinen Friedhof kommt.)', types: ALL_CARD_TYPES, mod: { rlDR: true },
        dr: (s, c, pid) => { drawFor(s, pid, 1); }
    });
    defCard({
        id: 'up_dr_ping', text: 'Death Rattle: Dein Held fügt einem zufälligen Gegner 2 Schattenschaden zu.', types: ALL_CARD_TYPES, mod: { rlDR: true },
        dr: (s, c, pid) => { q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid, amt: 2, dt: 'Shadow' } }); }
    });
    // Eternal (Glossar): "When this card enters your graveyard from anywhere, you may shuffle it into your deck."
    defCard({
        id: 'up_eternal', text: 'Eternal: Wenn diese Karte in deinen Friedhof kommt, darfst du sie in dein Deck mischen.', types: ALL_CARD_TYPES, mod: { rlDR: true },
        dr: (s, c, pid) => { yesNo(s, pid, c.name + ': Eternal?', c.name, 'E:rlEternal', { pid, uid: c.uid }, true); }
    });
    // Stash-artig: Effekt, wenn die Karte als Ressource gelegt wird.
    defCard({ id: 'up_res_draw', text: 'Wenn du diese Karte als Ressource legst: ziehe 1 Karte.', types: ALL_CARD_TYPES, res: (s, c, d) => drawFor(s, d.pid, 1) });
    defCard({ id: 'up_res_ping', text: 'Wenn du diese Karte als Ressource legst: 2 Schaden an einem zufälligen Gegner.', types: ALL_CARD_TYPES, res: (s, c, d) => q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: d.pid, amt: 2, dt: 'Fire' } }) });
    defCard({ id: 'up_res_gold', text: 'Wenn du diese Karte als Ressource legst: erhalte 6 Gold.', types: ALL_CARD_TYPES, res: (s, c, d) => { if (d.pid === 1) addRunGold(s, 6); } });
    defCard({ id: 'up_res_heal', text: 'Wenn du diese Karte als Ressource legst: heile 3 Schaden.', types: ALL_CARD_TYPES, res: (s, c, d) => healHeroFor(s, d.pid, 3) });
    defCard({
        id: 'up_ephemeral', text: 'Kostet (0). Nach dem Auflösen wird diese Karte aus dem Spiel entfernt.', types: ['Ability'], mod: { costSet: 0 },
        play: (s, it, p) => { if (it.dest === 'graveyard') it.dest = 'removed'; }
    });
    defCard({
        id: 'up_patience', text: 'Zu Beginn deines Zuges, wenn diese Karte auf deiner Hand ist: Sie kostet (1) weniger, bis du sie spielst (höchstens (3) weniger).', types: ALL_CARD_TYPES,
        handStart: (s, c) => { c.rlPat = Math.min(3, (c.rlPat || 0) + 1); },
        cost: (s, card) => -(card.rlPat || 0)
    });
    defCard({
        id: 'up_bloodthirst', text: 'Wenn diese Karte einen gegnerischen Ally zerstört: Sie erhält für den Rest des Runs +1 ATK (höchstens +5).', types: ['Ally', 'Weapon'],
        enter: (s, c, pid) => { if (pid !== 1) return; const v = ((s.rl.cardAtk || {})[c.rlUp]) || 0; if (v) addTM(c, { k: 'atk', v }); },
        kill: (s, c) => {
            const m = s.rl.cardAtk || (s.rl.cardAtk = {});
            if ((m[c.rlUp] || 0) >= 5) return;
            m[c.rlUp] = (m[c.rlUp] || 0) + 1; addTM(c, { k: 'atk', v: 1 });
        }
    });
    defCard({
        id: 'up_combo_point', text: 'Beim Ausspielen: Wenn bereits eine andere Combo in deinem Friedhof liegt, ziehe 1 Karte.', types: ['Ability'],
        play: (s, it, p) => { if (p.graveyard.some(c => c.uid !== it.card.uid && (c.subtypes || []).indexOf('Combo') >= 0)) drawFor(s, p.id, 1); }
    });
    // Pets, Totems, Auren: zusätzliche Plätze für Tags mit Zahl (CR 414.3b, wie Goldenmoon/Deuce) und Synergien.
    // tagLimit(s, karte, Tag) wirkt, solange die Karte im Spiel ist (R.tagLimitExtra).
    const isTotemTag = t => / Totem$/.test(t);
    defCard({ id: 'up_pet_slot', text: 'Du kannst 1 zusätzliches Pet kontrollieren.', types: ['Ally'], tagLimit: (s, c, t) => t === 'Pet' ? 1 : 0 });
    defCard({
        id: 'up_pet_aura', text: 'Deine anderen Pets haben +1/+1.', types: ['Ally'],
        aura: (s, self, other, kind) => (isPetCard(other) && (kind === 'atk' || kind === 'hp')) ? 1 : 0
    });
    defCard({
        id: 'up_totem_slot', text: 'Du kannst 1 zusätzliches Totem dieses Elements kontrollieren.', types: ['Ability'],
        tagLimit: (s, c, t) => (isTotemTag(t) && c.limitTags && c.limitTags[t] !== undefined) ? 1 : 0
    });
    defCard({
        id: 'up_totem_aura', text: 'Deine anderen Totems haben +2 Gesundheit.', types: ['Ability'],
        aura: (s, self, other, kind) => (self.isTotem && other.isTotem && kind === 'hp') ? 2 : 0
    });
    defCard({ id: 'up_aura_slot', text: 'Du kannst 1 zusätzliche Aura kontrollieren.', types: ['Ability'], tagLimit: (s, c, t) => t === 'Aura' ? 1 : 0 });
    defCard({ id: 'up_seal_slot', text: 'Du kannst 1 zusätzliches Siegel kontrollieren.', types: ['Ability'], tagLimit: (s, c, t) => t === 'Seal' ? 1 : 0 });
    defCard({
        id: 'up_demon_aura', text: 'Deine anderen Dämonen haben +1 Angriff.', types: ['Ally'],
        aura: (s, self, other, kind) => (kind === 'atk' && isDemon(other)) ? 1 : 0
    });

    // Schwarm: lohnt sich mit Kopien (2 im Deck) und Unlimited-Allies (Ironforge Guards, Orgrimmar Grunts …)
    defCard({
        id: 'up_swarm', text: '+1/+1 für jede andere Karte mit diesem Namen, die du kontrollierst (höchstens +3/+3).', types: ['Ally'],
        stat: (s, c, kind) => {
            if ((kind !== 'atk' && kind !== 'hp') || !c) return 0;
            const pid = ctrlOf(s, c); if (!pid) return 0;
            return Math.min(3, getPlayer(s, pid).allies.filter(a => a.uid !== c.uid && a.name === c.name).length);
        }
    });
    // Meisterstück: wächst über den Run (gespeichert wie Blutdurst in run.cardAtk, gutgeschrieben in roguelike.js nach dem Sieg)
    defCard({
        id: 'up_master', text: 'Nach jedem gewonnenen Kampf, in dem diese Karte im Spiel war: +1 ATK für den Rest des Runs (höchstens +6).', types: ['Ally', 'Weapon'],
        enter: (s, c, pid) => {
            if (pid !== 1 || !c.rlUp) return;
            (s.rl.master || (s.rl.master = {}))[c.rlUp] = 1;
            const v = ((s.rl.cardAtk || {})[c.rlUp]) || 0; if (v) addTM(c, { k: 'atk', v });
        }
    });

    // ---- Starke Aufwertungen (Stufe 3) für teure Karten: Sie sind schwerer zu spielen, also lohnt sich mehr ----
    defCard({ id: 'up_big', text: '+3/+3.', types: ['Ally'], mod: { atk: 3, hp: 3 } });
    defCard({ id: 'up_cost2', text: 'Kostet (2) weniger.', types: ALL_CARD_TYPES, mod: { cost: -2 } });
    defCard({ id: 'up_weapon_atk3', text: '+3 Angriff.', types: ['Weapon'], mod: { atk: 3 } });
    defCard({ id: 'up_armor_def3', text: '+3 Verteidigung.', types: ['Armor'], mod: { def: 3 } });
    defCard({
        id: 'up_enter_draw2', text: 'Beim Ins-Spiel-Kommen: ziehe 2 Karten.', types: NON_ABILITY,
        enter: (s, c, pid) => { drawFor(s, pid, 2); }
    });
    defCard({
        id: 'up_enter_heal6', text: 'Beim Ins-Spiel-Kommen: heile 6 Schaden.', types: NON_ABILITY,
        enter: (s, c, pid) => { healHeroFor(s, pid, 6); }
    });
    defCard({
        id: 'up_enter_refund', text: 'Beim Ins-Spiel-Kommen: mache bis zu 2 deiner Ressourcen bereit.', types: NON_ABILITY,
        enter: (s, c, pid) => { q(s, { op: 'call', k: 'E:rlReadyResN', a: { pid, n: 2 } }); }
    });
    defCard({
        id: 'up_enter_aoe', text: 'Beim Ins-Spiel-Kommen: Dein Held fügt jedem gegnerischen Ally 2 Schaden zu.', types: NON_ABILITY,
        enter: (s, c, pid) => { q(s, { op: 'call', k: 'E:rlAoe', a: { pid, amt: 2, dt: 'Fire' } }); }
    });
    defCard({
        id: 'up_play_draw2', text: 'Beim Ausspielen: ziehe 2 Karten.', types: ['Ability'],
        play: (s, it, p) => { drawFor(s, p.id, 2); }
    });
    defCard({
        id: 'up_play_refund', text: 'Beim Ausspielen: mache bis zu 2 deiner Ressourcen bereit.', types: ['Ability'],
        play: (s, it, p) => { q(s, { op: 'call', k: 'E:rlReadyResN', a: { pid: p.id, n: 2 } }); }
    });
    defCard({
        id: 'up_play_aoe', text: 'Beim Ausspielen: Dein Held fügt jedem gegnerischen Ally 2 Schaden zu.', types: ['Ability'],
        play: (s, it, p) => { q(s, { op: 'call', k: 'E:rlAoe', a: { pid: p.id, amt: 2, dt: 'Arcane' } }); }
    });
    // ---- Kleine Aufwertungen (Stufe 1) für günstige Karten ----
    defCard({ id: 'up_atk1', text: '+1 Angriff.', types: ['Ally', 'Weapon'], mod: { atk: 1 } });
    defCard({ id: 'up_hp2', text: '+2 Gesundheit.', types: ['Ally'], mod: { hp: 2 } });
    defCard({ id: 'up_def1', text: '+1 Verteidigung.', types: ['Armor'], mod: { def: 1 } });
    defCard({
        id: 'up_play_ping1', text: 'Beim Ausspielen: 1 Schaden an einem zufälligen Gegner.', types: ['Ability'],
        play: (s, it, p) => { q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: p.id, amt: 1, dt: 'Arcane' } }); }
    });
    defCard({
        id: 'up_death_ping', text: 'Wenn diese Karte stirbt: 2 Schaden an einem zufälligen Gegner.', types: ['Ally'],
        died: (s, c, d) => { const w = d.snap.wasCtrl || 0; if (w) q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: w, amt: 2, dt: 'Shadow' } }); }
    });

    // ---- Passung: Welche Aufwertung passt zu welcher Karte? -----------------
    // fit(cd) liefert 0 (passt nicht) bis 5 (passt sehr gut). Gewählt wird unter den
    // bestpassenden Effekten (höchster Wert und einer darunter) per Hash, damit
    // ähnliche Karten unterschiedliche, aber passende Aufwertungen bekommen.
    const txt = cd => cd.text || '';
    const has = (cd, re) => re.test(txt(cd));
    const raceIs = (cd, r) => isRace(cd, r) || cd.petType === r;
    const clsIs = (cd, k) => cd.allyClass === k || (cd.allowedClasses || []).indexOf(k) >= 0 || (cd.allyTypes || []).indexOf(k) >= 0;
    const anyCls = (cd, list) => list.some(k => clsIs(cd, k));
    const dmgText = cd => has(cd, /\bdeals?\b[^.]*\bdamage\b/i);   // nicht "heals 4 damage"
    const healText = cd => has(cd, /\bheal/i);
    const drawText = cd => has(cd, /\bdraw/i);
    const isOngoing = cd => !!cd.ongoing || /(?:^|<p> )Ongoing:/i.test(txt(cd));
    const raceFit = r => cd => raceIs(cd, r) ? 3 : 0;
    const FIT = {
        up_fero: cd => has(cd, /Ferocity/) ? 0 : ((cd.atk || 0) > (cd.hp || 0) || anyCls(cd, ['Warrior', 'Rogue']) || cd.isPet) ? 3 : 1,
        up_guard_ally: cd => ((cd.hp || 0) >= (cd.atk || 0) + 2 || raceIs(cd, 'Dwarf') || raceIs(cd, 'Tauren') || anyCls(cd, ['Paladin', 'Warrior'])) ? 3 : 1,
        up_twin: cd => (cd.isPet || raceIs(cd, 'Beast') || has(cd, /token/i)) ? 3 : (cd.cost || 0) <= 3 ? 2 : 1,
        up_enter_draw: cd => (drawText(cd) || anyCls(cd, ['Mage', 'Priest'])) ? 3 : 1,
        up_enter_gold: cd => (raceIs(cd, 'Goblin') || has(cd, /gold|loot|treasure/i)) ? 4 : 1,
        up_enter_heal: cd => (healText(cd) || anyCls(cd, ['Priest', 'Paladin', 'Druid', 'Shaman'])) ? 3 : 1,
        up_enter_ping: cd => (anyCls(cd, ['Mage', 'Warlock', 'Hunter']) || dmgText(cd)) ? 2 : 1,
        up_enter_exhaust: cd => (has(cd, /exhaust/i) || cd.atkType === 'Frost' || clsIs(cd, 'Rogue')) ? 3 : 1,
        up_death_draw: cd => (has(cd, /destroyed|dies|graveyard/i) || raceIs(cd, 'Undead')) ? 3 : 1,
        up_death_token: cd => (cd.isPet || raceIs(cd, 'Beast') || has(cd, /token/i)) ? 3 : raceIs(cd, 'Undead') ? 2 : 1,
        up_death_gold: cd => raceIs(cd, 'Goblin') ? 4 : 1,
        up_rage_atk: cd => (raceIs(cd, 'Orc') || clsIs(cd, 'Warrior') || has(cd, /Berserk|Assault/i)) ? 3 : 1,
        up_attack_gold: cd => (raceIs(cd, 'Goblin') || clsIs(cd, 'Rogue')) ? 3 : 1,
        up_attack_heal: cd => (anyCls(cd, ['Paladin', 'Priest', 'Death Knight']) || cd.atkType === 'Holy') ? 3 : 1,
        up_attack_ping: cd => (cd.atkType === 'Ranged' || cd.slot === 'Ranged' || clsIs(cd, 'Hunter')) ? 3 : 1,
        up_hurt_gold: cd => raceIs(cd, 'Goblin') ? 3 : 1,
        up_hurt_thorns: cd => (has(cd, /Protector/) || (cd.hp || 0) >= 5 || clsIs(cd, 'Druid')) ? 3 : 1,
        up_hurt_draw: cd => has(cd, /Protector/) ? 3 : clsIs(cd, 'Warrior') ? 2 : 1,
        up_start_draw: cd => (anyCls(cd, ['Mage', 'Priest']) || cd.type === 'Item') ? 3 : 1,
        up_start_gold: cd => (raceIs(cd, 'Goblin') || cd.type === 'Item') ? 2 : 1,
        up_start_heal: cd => (healText(cd) || anyCls(cd, ['Priest', 'Druid']) || cd.type === 'Armor') ? 2 : 1,
        up_start_ping: cd => (anyCls(cd, ['Warlock', 'Shaman']) || ['Fire', 'Shadow'].indexOf(cd.atkType) >= 0) ? 2 : 1,
        up_aura_atk: cd => (has(cd, /allies you control have|other allies/i) || ((cd.cost || 0) >= 4 && anyCls(cd, ['Warrior', 'Paladin']))) ? 4 : 1,
        up_aura_hp: cd => (has(cd, /allies you control have/i) || ((cd.cost || 0) >= 4 && anyCls(cd, ['Paladin', 'Priest', 'Shaman']))) ? 3 : 1,
        up_aura_cost: cd => (cd.cost || 0) >= 4 ? 2 : 1,
        up_spell_aura: cd => anyCls(cd, ['Mage', 'Priest', 'Warlock', 'Shaman', 'Druid']) ? 3 : 0,
        up_troll_atk: raceFit('Troll'), up_orc_hp: raceFit('Orc'), up_tauren_hp: raceFit('Tauren'), up_dwarf_guard: raceFit('Dwarf'),
        up_nightelf_elusive: raceFit('Night Elf'), up_bloodelf_ping: raceFit('Blood Elf'), up_gnome_draw: raceFit('Gnome'), up_human_heal: raceFit('Human'),
        up_play_draw: cd => drawText(cd) ? 1 : ((cd.cost || 0) <= 2 || clsIs(cd, 'Mage')) ? 3 : 2,
        up_play_ping: cd => dmgText(cd) ? 3 : 1,
        up_play_heal: cd => (healText(cd) || cd.school === 'Holy') ? 3 : 1,
        up_play_gold: () => 1,
        up_echo: cd => isOngoing(cd) ? 0 : (cd.cost || 0) <= 2 ? 3 : 1,
        // Nutzer 06.12.2026: alle Karten mit Kosten 2+ können Overload/Blutpreis erhalten (Schamane bzw. Hexenmeister/Todesritter/Blood passen besonders)
        up_overload: cd => (cd.cost || 0) >= 2 ? (clsIs(cd, 'Shaman') ? 4 : 2) : 0,
        up_blood: cd => (cd.cost || 0) >= 2 ? ((anyCls(cd, ['Warlock', 'Death Knight']) || cd.school === 'Blood') ? 4 : 2) : 0,
        up_return: cd => has(cd, /destroy target|interrupt/i) ? 3 : 1,
        up_guard_spell: cd => (has(cd, /prevent/i) || ['Protection', 'Holy', 'Discipline'].indexOf(cd.school) >= 0) ? 3 : 1,
        up_weapon_atk: cd => cd.slot === 'Melee' ? 2 : 1,
        up_armor_def: () => 2,
        up_gear_hp: cd => cd.type === 'Armor' ? 3 : 1,
        up_gear_reduce: cd => (has(cd, /prevent/i) || cd.type === 'Armor') ? 3 : 1,
        up_gear_draw: cd => cd.type === 'Item' ? 3 : 1,
        up_gear_gold: cd => cd.type === 'Item' ? 2 : 1,
        up_gear_heal: cd => (healText(cd) || anyCls(cd, ['Priest', 'Paladin', 'Druid'])) ? 2 : 1,
        up_vamp: cd => (cd.atkType === 'Shadow' || anyCls(cd, ['Death Knight', 'Warlock']) || raceIs(cd, 'Undead') || cd.school === 'Shadow') ? 4 : 1,
        up_dmg1: cd => (dmgText(cd) || cd.type === 'Weapon') ? 2 : 1,
        up_gold_dmg: () => 1,
        up_swarm: cd => (cd.unlimited || has(cd, /\bUnlimited\b/)) ? 5 : has(cd, /other all(y|ies) named/i) ? 4 : (cd.cost || 0) <= 2 ? 2 : 0,
        up_master: cd => cd.type === 'Weapon' ? 2 : ((cd.hp || 0) >= 4 ? 2 : 1),
        up_cond_undead: cd => raceIs(cd, 'Undead') ? 3 : cd.faction === 'Horde' ? 1 : 0,
        up_cond_draenei: cd => raceIs(cd, 'Draenei') ? 3 : cd.faction === 'Alliance' ? 1 : 0,
        up_quick: cd => cd.instant ? 0 : cd.type === 'Ability' ? ((dmgText(cd) || has(cd, /destroy|exhaust|prevent/i)) ? 3 : 1) : has(cd, /Protector/) ? 4 : cd.type === 'Ally' ? 1 : 0,
        up_thrown: cd => has(cd, /Thrown/) ? 0 : (cd.cost || 0) <= 3 ? 3 : 1,
        up_sentinel: cd => has(cd, /\[Activate\]/) ? 4 : cd.type === 'Ally' ? (has(cd, /Protector/) ? 3 : 0) : has(cd, /exhaust/i) ? 4 : cd.type === 'Armor' ? 2 : 0,
        up_discard: cd => (has(cd, /discard/i) || clsIs(cd, 'Warlock')) ? 4 : 1,
        up_dr_draw: cd => has(cd, /Death Rattle/) ? 0 : (cd.type === 'Ability' && !isOngoing(cd)) ? 2 : raceIs(cd, 'Undead') ? 3 : 1,
        up_dr_ping: cd => has(cd, /Death Rattle/) ? 0 : (clsIs(cd, 'Death Knight') || raceIs(cd, 'Undead')) ? 4 : 1,
        up_eternal: cd => (['Epic', 'Legendary'].indexOf(cd.rarity) >= 0 || (cd.cost || 0) >= 6) ? 3 : 1,
        up_res_draw: cd => (cd.cost || 0) >= 5 ? 2 : 1,
        up_res_ping: cd => (cd.cost || 0) >= 5 ? 2 : 1,
        up_res_gold: cd => raceIs(cd, 'Goblin') ? 3 : 1,
        up_res_heal: cd => (cd.cost || 0) >= 5 ? 2 : 1,
        up_ephemeral: cd => (isOngoing(cd) || typeof cd.cost !== 'number') ? 0 : cd.cost >= 1 ? 3 : 0,   // Nutzer 06.12.2026: alle Fähigkeiten mit Kosten 1+
        up_patience: cd => (cd.cost || 0) >= 5 ? 3 : 0,
        up_bloodthirst: cd => (cd.type === 'Weapon' || (cd.atk || 0) >= 3) ? 3 : 1,
        up_combo_point: cd => (cd.subtypes || []).indexOf('Combo') >= 0 ? 5 : 0,
        up_pet_slot: cd => isPetCard(cd) ? 4 : 0,
        up_pet_aura: cd => isPetCard(cd) ? 4 : clsIs(cd, 'Hunter') ? 3 : 0,
        up_totem_slot: cd => cd.totem ? 4 : 0,
        up_totem_aura: cd => cd.totem ? 4 : 0,
        up_aura_slot: cd => (cd.limitTags && cd.limitTags.Aura !== undefined) ? 5 : 0,
        up_seal_slot: cd => (cd.limitTags && cd.limitTags.Seal !== undefined) ? 5 : 0,
        up_demon_aura: cd => isDemon(cd) ? 4 : 0,
        up_big: cd => ((cd.atk || 0) + (cd.hp || 0) >= 8 || anyCls(cd, ['Warrior', 'Druid', 'Paladin'])) ? 3 : 2,
        up_cost2: cd => (cd.cost || 0) >= 6 ? 3 : 2,
        up_weapon_atk3: () => 3, up_armor_def3: () => 3, up_def1: () => 2,
        up_enter_draw2: cd => (drawText(cd) || anyCls(cd, ['Mage', 'Priest']) || cd.type === 'Item') ? 3 : 2,
        up_enter_heal6: cd => (healText(cd) || anyCls(cd, ['Priest', 'Paladin', 'Druid', 'Shaman'])) ? 3 : 1,
        up_enter_refund: cd => (cd.cost || 0) >= 6 ? 3 : 2,
        up_enter_aoe: cd => (dmgText(cd) || anyCls(cd, ['Mage', 'Warlock', 'Shaman', 'Death Knight'])) ? 3 : 2,
        up_play_draw2: cd => drawText(cd) ? 1 : clsIs(cd, 'Mage') ? 3 : 2,
        up_play_refund: cd => (cd.cost || 0) >= 6 ? 3 : 2,
        up_play_aoe: cd => dmgText(cd) ? 3 : 2,
        up_atk1: cd => ((cd.atk || 0) >= (cd.hp || 0) || cd.type === 'Weapon') ? 2 : 1,
        up_hp2: cd => (cd.hp || 0) > (cd.atk || 0) ? 2 : 1,
        up_play_ping1: cd => dmgText(cd) ? 2 : 1,
        up_death_ping: cd => (has(cd, /destroyed|dies|graveyard/i) || raceIs(cd, 'Undead') || clsIs(cd, 'Warlock')) ? 3 : 1
    };
    R.FIT = FIT;
    // ---- Voraussetzungen: Aufwertungen, die auf dieser Karte nie auslösen können, werden nie zugeteilt ----
    // (z. B. „Wenn diese Karte Schaden zufügt“ auf Frost Trap, „Wenn diese Karte angreift“ auf einem Ally, der nicht angreifen kann)
    const canAttackCd = cd => cd.type === 'Weapon' || (cd.type === 'Ally' && !cd.cantAttack && !cd.totem && (cd.atk || 0) > 0 && !/can[’']t attack/i.test(txt(cd)));
    const dealsDmgCd = cd => canAttackCd(cd) || /\bdeals?\b[^.]*\bdamage\b/i.test(txt(cd));
    const NEED = {
        up_vamp: dealsDmgCd, up_dmg1: dealsDmgCd, up_gold_dmg: dealsDmgCd,
        up_fero: canAttackCd, up_rage_atk: canAttackCd, up_attack_gold: canAttackCd, up_attack_heal: canAttackCd,
        up_attack_ping: canAttackCd, up_bloodthirst: canAttackCd, up_master: canAttackCd, up_atk1: canAttackCd,
        up_hurt_thorns: cd => cd.type === 'Ally' && !cd.totem,
        up_echo: cd => !isOngoing(cd), up_ephemeral: cd => !isOngoing(cd),
        up_sentinel: cd => cd.type !== 'Ally' || has(cd, /Protector/) || canAttackCd(cd)
    };
    // Passt eine Aufwertung auf die Karte? Kartentyp (e.types), Voraussetzung (NEED) und Passung (FIT 0 = sinnlos,
    // z. B. Instant auf einer Instant-Karte, Pet-Platz ohne Pet) – gilt auch für gespeicherte Aufwertungen (R.upgraded)
    R.effectFits = (e, cd) => {
        if (!e || !cd) return false;
        if (e.types && e.types.indexOf(cd.type) < 0) return false;
        try { if (NEED[e.id] && !NEED[e.id](cd)) return false; } catch (err) { }
        try { if (FIT[e.id] && !(FIT[e.id](cd) > 0)) return false; } catch (err) { }
        return true;
    };
    // ---- Neue Artefakt-Effekte: Gold, Rassen, Klassen ----------------------
    // Gold
    defArt({ id: 'gold_start', text: 'Du erhältst sofort 25 Gold.', runAcquire: run => { run.gold += 25; } });
    defArt({ id: 'gold_shop', text: 'Alle Shop-Preise sind 25 % günstiger.', runAcquire: run => { run.priceMod = Math.round((run.priceMod || 1) * 0.75 * 100) / 100; } });
    defArt({ id: 'gold_turn', text: 'Zu Beginn deines Zuges: erhalte 2 Gold.', startTurn: (s, p) => { if (p === 1) addRunGold(s, 2); } });
    defArt({
        id: 'gold_resource', text: 'Wenn du eine Ressource legst: erhalte 3 Gold (1x/Zug).',
        resEnters: (s, d) => { if (!d || d.pid !== 1 || !d.placed || flag(s, 't:gold_res')) return; setFlag(s, 't:gold_res'); addRunGold(s, 3); }
    });
    defArt({
        id: 'gold_attack', text: 'Wenn ein Ally angreift: erhalte 3 Gold (1x/Zug).',
        attacks: (s, d) => { if (!d || d.apid !== 1 || flag(s, 't:gold_atk')) return; setFlag(s, 't:gold_atk'); addRunGold(s, 3); }
    });
    defArt({
        id: 'gold_death', text: 'Wenn ein befreundeter Ally stirbt: erhalte 3 Gold.',
        died: (s, snap) => {
            if (!snap || (snap.wasCtrl || 0) !== 1) return;
            if (!isAllyLike({ type: snap.type, isToken: snap.isToken })) return;
            addRunGold(s, 3);
        }
    });
    defArt({
        id: 'gold_weapon', text: 'Wenn dein Held mit einer Waffe zuschlägt: erhalte 4 Gold (1x/Zug).',
        strike: (s, d) => { if (!d || d.pid !== 1 || flag(s, 't:gold_wpn')) return; setFlag(s, 't:gold_wpn'); addRunGold(s, 4); }
    });
    // Rassen (Nutzer): je Fraktionsrasse ein Artefakt mit einer kleinen, rassentypischen Fähigkeit für jeden eigenen Ally dieser Rasse,
    // ohne Begrenzung pro Zug. Kostensenkungen mit "mindestens (1)" tragen costMin1 (artCost deckelt sie gemeinsam).
    const RL_RACES = ['Human', 'Dwarf', 'Night Elf', 'Gnome', 'Draenei', 'Orc', 'Troll', 'Tauren', 'Undead', 'Blood Elf'];
    // "bis zum Ende des nächsten gegnerischen Zuges" (Sicht des Spielers): Marker für jeden Zug bis dahin (Marker gelten je Zug, tms)
    function untilNextFoeTurn(s, c, m) { const end = s.turn + (s.activePlayer === 1 ? 1 : 2); for (let tt = s.turn; tt <= end; tt++) addTM(c, { ...m, turn: tt }); }
    const ownRaceAlly = (s, uid, r) => { const c = findCharacter(s, uid); return c && c.type === 'Ally' && ctrlOf(s, c) === 1 && isRace(c, r) ? c : null; };
    const raceOf2 = (c, r1, r2) => isRace(c, r1) || isRace(c, r2);                          // Völker-Paar-Artefakte (Nutzer 02.12.2026)
    const ownClsAlly2 = (s, uid, k1, k2) => { const c = findCharacter(s, uid); return c && c.type === 'Ally' && ctrlOf(s, c) === 1 && (isClass(c, k1) || isClass(c, k2)) ? c : null; };
    // Spirit of the Earthmother: der erste gestorbene Taure kehrt aus dem Friedhof ins Spiel zurück, mit Schaden = Gesundheit −1
    EK.rlEarthmother = (s, a) => {
        const p = getPlayer(s, 1); if (!p.graveyard.some(c => c.uid === a.uid)) return;
        fromGyToPlay(s, a.uid, 1);
        const c = p.allies.find(x => x.uid === a.uid); if (!c) return;
        c.damage = Math.max(0, hpOf(s, c) - 1);
        L(s, tr`✦ Spirit of the Earthmother: ${c.name} kehrt ins Spiel zurück.`, '', 1);
    };
    defArt({
        id: 'human_hp', text: 'Du zahlst (1) weniger, um Menschen-Allies zu spielen, mindestens (1).', costMin1: true,
        cost: (s, p, card) => (card.type === 'Ally' && isRace(card, 'Human')) ? -1 : 0
    });
    defArt({
        id: 'dwarf_protector', text: 'Verteidigt ein Zwergen-Ally, wird 1 Kampfschaden an ihm verhindert.',
        dmgPre: (s, o) => { if (!o || !o.combat || !(o.amt > 0) || !s.battle || s.battle.def !== o.tgt) return; if (ownRaceAlly(s, o.tgt, 'Dwarf')) o.amt -= 1; }
    });
    defArt({
        id: 'nightelf_elusive', text: 'Kommt ein Nachtelfen-Ally ins Spiel, hat er Elusive bis zum Ende des nächsten gegnerischen Zuges. Hat er bereits Elusive, hat er stattdessen +0/+1.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = ownRaceAlly(s, uid, 'Night Elf'); if (!c) return;
            if (hasElusive(s, c)) addTM(c, { k: 'hp', v: 1 }); else untilNextFoeTurn(s, c, { k: 'elusive' }); }
    });
    defArt({
        id: 'gnome_draw', text: 'Kommt ein Gnomen-Ally ins Spiel, bekommst du ein 0/1-Mechanical-Token mit Protector. Das Token kann nicht angreifen.',
        allyEnters: (s, p, uid) => { if (p !== 1 || !ownRaceAlly(s, uid, 'Gnome')) return; const k = makeToken(s, 9503, 1); if (k) { addTM(k, { k: 'protector' }); addTM(k, { k: 'cantAttack' }); } }
    });
    defArt({
        id: 'draenei_inspire', text: 'Dein Held hat Mend 1 für jeden Draenei-Ally: Zu Beginn deines Zuges heilt er so viel Schaden von deinem Charakter mit dem meisten Schaden (bei Gleichstand dein Held). Zahlst du (2), wählst du das Ziel selbst.',
        startTurn: (s, p) => {
            if (p !== 1) return; const n = friendlyAllies(s).filter(a => isRace(a, 'Draenei')).length; if (!n) return;
            const hero = myHero(s), hurt = [hero, ...friendlyAllies(s)].filter(c => (c.damage || 0) > 0); if (!hurt.length) return;
            const max = Math.max(...hurt.map(c => c.damage)), auto = (hero.damage || 0) === max ? hero : hurt.find(c => c.damage === max);
            if (hurt.length > 1 && getReadyRes(getPlayer(s, 1)) >= 2)
                return yesNo(s, 1, tr`Gift of the Naaru: (2) zahlen, um das Ziel der Heilung (${n}) selbst zu wählen? Sonst wird ${auto.name} geheilt.`, 'Gift of the Naaru', 'E:rlNaaruPay', { n, auto: auto.uid }, false);
            heal(s, hero.uid, auto.uid, n);
        }
    });
    defArt({
        id: 'orc_berserk', text: 'Orc-Allies haben +1 Angriff, solange sie verletzt sind. Orc-Allies mit nur 1 Gesundheit haben zusätzlich +0/+1.',
        stat: (s, c, kind) => { if (!c || c.type !== 'Ally' || ctrlOf(s, c) !== 1 || !isRace(c, 'Orc')) return 0;
            if (kind === 'atk') return (c.damage || 0) > 0 ? 1 : 0; if (kind === 'hp') return (CARDS[c.id] && CARDS[c.id].hp === 1) ? 1 : 0; return 0; }
    });
    defArt({
        id: 'troll_atk', text: 'Troll-Allies haben +1 Angriff, solange dein Held 10 oder mehr Schaden hat.',
        stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && isRace(c, 'Troll') && (myHero(s).damage || 0) >= 10) ? 1 : 0
    });
    defArt({
        id: 'tauren_atk', text: 'Tauren-Allies haben +0/+1. Kommt einer ins Spiel, erhält ein anderer befreundeter Ziel-Ally dauerhaft +1 Gesundheit.',
        stat: (s, c, kind) => (kind === 'hp' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && isRace(c, 'Tauren')) ? 1 : 0,
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = ownRaceAlly(s, uid, 'Tauren'); if (!c) return;
            rlAskTarget(s, c, { ally: true, side: 'friendly', filter: x => x.uid !== c.uid }, tr`${c.name}: Welcher andere Ally erhält dauerhaft +1 Gesundheit?`, 'E:rlTaurenHp', x => cardValue(s, x)); }
    });
    defArt({
        id: 'undead_cost', text: 'Kommt ein Untoten-Ally ins Spiel, darfst du die Gesundheit deines Helden für diesen Kampf um 1 verringern. Tust du das, hat der Untoten-Ally +1/+1.',
        stat: (s, c, kind) => (kind === 'hp' && c && c.type === 'Hero' && ctrlOf(s, c) === 1) ? -(s.rl.forsaken || 0) : 0,
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = ownRaceAlly(s, uid, 'Undead'); if (!c) return;
            yesNo(s, 1, tr`${c.name}: Gesundheit deines Helden für diesen Kampf um 1 verringern? Dann hat ${c.name} +1/+1.`, 'Forsaken Pact', 'E:rlForsakenPact', { uid: c.uid }, true); }
    });
    defArt({
        id: 'bloodelf_ping', text: 'Kommt ein Blutelfen-Ally ins Spiel, verliert ein gegnerischer Ziel-Ally seinen Kartentext bis zum Ende des nächsten gegnerischen Zuges. Dieser Effekt nutzt nicht die Kette.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = ownRaceAlly(s, uid, 'Blood Elf'); if (!c) return;
            rlAskTarget(s, c, { ally: true, side: 'enemy' }, tr`${c.name}: Welcher gegnerische Ally verliert seinen Kartentext?`, 'E:rlSilence', x => cardValue(s, x)); }   // Ziel und Wirkung ohne Kette (Nutzer)
    });
    // Klassen
    // Klassen-Artefakte (Nutzer): je Klasse eine kleine, klassentypische Fähigkeit für JEDEN eigenen Ally dieser Klasse – keine Werte-
    // Boni, keine Begrenzung pro Zug (die Anzahl der Klassen-Allies lässt sich im Draft kaum steuern)
    defArt({
        id: 'warrior_atk', text: 'Krieger-Allies können in dem Zug, in dem sie ins Spiel kommen, einen Ally angreifen (keinen Helden).',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (!c || !isClass(c, 'Warrior') || hasFerocity(s, c)) return;
            addTM(c, { k: 'ferocity', turn: s.turn }); addTM(c, { k: 'noHeroAttack', turn: s.turn }); }   // nur Allies (engine.js attackTargets)
    });
    defArt({
        id: 'mage_hp', text: 'Wenn ein Magier-Ally ins Spiel kommt: Ein Ziel-Held oder -Ally kann in seinem nächsten Zug nicht angreifen.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && isClass(c, 'Mage')) rlAskTarget(s, c, { char: true }, tr`${c.name}: Wer kann in seinem nächsten Zug nicht angreifen?`, 'E:rlMageFrost', t => ctrlOf(s, t) === 2 ? atkOf(s, t) + 1 : -5); }
    });
    defArt({
        id: 'hunter_cost', text: 'Wenn ein Jäger-Ally ins Spiel kommt: Er fügt einem Ziel-Ally 1 Fernkampfschaden zu.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && isClass(c, 'Hunter')) rlAskTarget(s, c, { ally: true }, tr`${c.name}: Welcher Ally bekommt 1 Fernkampfschaden?`, 'E:rlHunterShot', t => ctrlOf(s, t) === 2 ? (hpOf(s, t) - (t.damage || 0) <= 1 ? 10 : 2) : -5); }
    });
    defArt({
        id: 'priest_heal', text: 'Wenn ein Priester-Ally ins Spiel kommt: Er heilt 2 Schaden von einem Ziel-Helden oder -Ally.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && isClass(c, 'Priest')) rlAskTarget(s, c, { char: true }, tr`${c.name}: Wen heilst du um 2?`, 'E:rlPriestHeal', t => ctrlOf(s, t) === 1 ? Math.min(2, t.damage || 0) : -5); }
    });
    // Pets, Totems, Auren
    defArt({ id: 'pet_slot', text: 'Du kannst 1 zusätzliches Pet kontrollieren.', tagLimit: (s, t) => t === 'Pet' ? 1 : 0 });
    defArt({
        id: 'pet_bond', text: 'Deine Pets haben +1/+1.',
        stat: (s, c, kind) => ((kind === 'atk' || kind === 'hp') && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && isPetCard(c)) ? 1 : 0
    });
    defArt({
        id: 'pet_call', text: 'Wenn eines deiner Pets zerstört wird: ziehe 1 Karte (1x/Zug).',
        died: (s, snap) => { if (!snap || snap.wasCtrl !== 1 || !isPetCard(CARDS[snap.id]) || flag(s, 't:pet_call')) return; setFlag(s, 't:pet_call'); drawFor(s, 1, 1); }
    });
    defArt({ id: 'totem_cost', text: 'Deine Totems kosten (1) weniger.', cost: (s, p, card) => card.totem ? -1 : 0 });
    defArt({ id: 'totem_slot', text: 'Du kannst von jedem Totem-Element 1 zusätzliches Totem kontrollieren.', tagLimit: (s, t) => / Totem$/.test(t) ? 1 : 0 });
    defArt({
        id: 'aura_slot', text: 'Du kannst 1 zusätzliche Aura kontrollieren. Deine Auren kosten (1) weniger.',
        tagLimit: (s, t) => t === 'Aura' ? 1 : 0,
        cost: (s, p, card) => (card.limitTags && card.limitTags.Aura !== undefined) ? -1 : 0
    });
    // Siegel, Dämonen, Formen
    defArt({ id: 'seal_slot', text: 'Du kannst 1 zusätzliches Siegel kontrollieren.', tagLimit: (s, t) => t === 'Seal' ? 1 : 0 });
    defArt({
        id: 'demon_bond', text: 'Deine Dämonen haben +1/+1.',
        stat: (s, c, kind) => ((kind === 'atk' || kind === 'hp') && isDemon(c) && ctrlOf(s, c) === 1) ? 1 : 0
    });
    defArt({ id: 'demon_cost', text: 'Deine Dämonen kosten (1) weniger.', cost: (s, p, card) => isDemon(card) ? -1 : 0 });
    defArt({
        id: 'form_draw', text: 'Wenn eine deiner Formen ins Spiel kommt: ziehe 1 Karte (1x/Zug).',
        entersPlay: (s, d) => {
            if (!d || d.pid !== 1 || flag(s, 't:form_draw')) return;
            const c = getPlayer(s, 1).ongoing.find(x => x.uid === d.uid);
            if (c && c.limitTags && c.limitTags.Form !== undefined) { setFlag(s, 't:form_draw'); drawFor(s, 1, 1); }
        }
    });
    defArt({
        id: 'rogue_stealth', text: 'Wenn ein Schurken-Ally ins Spiel kommt: Er fügt einem erschöpften Ziel-Helden oder -Ally 1 unverhinderbaren Nahkampfschaden zu.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && isClass(c, 'Rogue')) rlAskTarget(s, c, { char: true, exhausted: true }, tr`${c.name}: Welcher erschöpfte Charakter bekommt 1 unverhinderbaren Nahkampfschaden?`, 'E:rlRogueStab', t => ctrlOf(s, t) === 2 ? (t.type === 'Hero' ? 3 : (hpOf(s, t) - (t.damage || 0) <= 1 ? 10 : 2)) : -5); }
    });
    // Schaden an eigenen Klassen-Allies verringern (Earth Shield / Divine Shield): Marker am Ally – beim Zonenwechsel gelöscht
    const ownClassAlly = (s, uid, k) => { const c = findCharacter(s, uid); return c && c.type === 'Ally' && ctrlOf(s, c) === 1 && isClass(c, k) ? c : null; };
    defArt({
        id: 'shaman_ferocity', text: 'Schamanen-Allies: Der erste Schaden, den einer in jedem Zug erleiden würde, wird um 1 verringert.',
        dmgPre: (s, o) => { if (!o || !(o.amt > 0)) return; const c = ownClassAlly(s, o.tgt, 'Shaman'); if (!c || hasTM(s, c, 'rlEarthShield')) return;
            addTM(c, { k: 'rlEarthShield', turn: s.turn }); o.amt -= 1; }
    });
    defArt({
        id: 'paladin_protector', text: 'Paladin-Allies: Der erste Schaden, den einer erleiden würde, wird vollständig verhindert (einmal).',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && isClass(c, 'Paladin')) addTM(c, { k: 'rlDivineShield' }); },
        dmgPre: (s, o) => { if (!o || !(o.amt > 0)) return; const c = ownClassAlly(s, o.tgt, 'Paladin'); if (!c || !hasTM(s, c, 'rlDivineShield')) return;
            c.tm = c.tm.filter(m => m.k !== 'rlDivineShield'); o.amt = 0; }
    });
    defArt({
        id: 'warlock_draw', text: 'Wenn ein Hexenmeister-Ally ins Spiel kommt: Er fügt dem gegnerischen Helden 1 Schattenschaden zu, und dein Held heilt so viel Schaden, wie zugefügt wurde.',
        allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (!c || !isClass(c, 'Warlock')) return;
            dealDamage(s, { src: c.uid, tgt: s.p2.hero.uid, amt: 1, dt: 'Shadow', after: { k: 'E:rlDrainLife', a: {} } }); }
    });
    defArt({
        id: 'druid_hp', text: 'Druiden-Allies heilen am Ende deines Zuges 1 Schaden von sich selbst.',
        endTurn: (s, p) => { if (p !== 1) return; for (const c of getPlayer(s, 1).allies) if (c.type === 'Ally' && isClass(c, 'Druid') && c.damage > 0) heal(s, c.uid, c.uid, 1); }
    });
    defArt({
        id: 'dk_atk', text: 'Wenn ein Todesritter-Ally stirbt: 1 Schattenschaden an einen zufälligen gegnerischen Ally.',
        died: (s, snap) => { if (!snap || snap.wasCtrl !== 1 || !isClass(CARDS[snap.id] || snap, 'Death Knight')) return; q(s, { op: 'call', k: 'E:rlpingEnemy', a: { amt: 1, dt: 'Shadow', allies: true } }); }
    });

    // Ziel für eine Artefakt-Fähigkeit eines Allys wählen (Spieler 1); keine Kandidaten → nichts. ai: Bewertung (nur Kopien/Auto)
    function rlAskTarget(s, src, spec, prompt, k, aiFn) {
        const cands = targetCands(s, 1, spec); if (!cands.length) return;                    // liefert uids
        ask(s, { pid: 1, prompt, src: src.name, opts: cands.map(u => ({ label: targetLabel(s, u, 1), v: u, ai: aiFn(findCharacter(s, u)) })), k, a: { src: src.uid } });
    }
    EK.rlMageFrost = (s, a, uid) => { const t = findCharacter(s, uid); if (!t) return; const pid = ctrlOf(s, t);
        addTM(t, { k: 'cantAttack', turn: s.turn + (pid === s.activePlayer ? 2 : 1) }); L(s, tr`❄ ${t.name} kann im nächsten Zug nicht angreifen.`, '', 1); };   // nächster Zug seines Spielers
    EK.rlHunterShot = (s, a, uid) => { if (findCharacter(s, uid)) dealDamage(s, { src: findCharacter(s, a.src) ? a.src : s.p1.hero.uid, tgt: uid, amt: 1, dt: 'Ranged' }); };
    EK.rlPriestHeal = (s, a, uid) => { if (findCharacter(s, uid)) heal(s, findCharacter(s, a.src) ? a.src : s.p1.hero.uid, uid, 2); };
    EK.rlShadowCouncil = (s, a, v) => { const x = findCharacter(s, a.uid); if (!v || !x || flag(s, 't:legion')) return; const n = getPlayer(s, 1).allies.filter(o => o.uid !== x.uid).length; if (n > 0) { setFlag(s, 't:legion'); addTM(x, { k: 'atk', v: n }); } };
    EK.rlTaurenHp = (s, a, uid) => { const x = findCharacter(s, uid); if (x) addTM(x, { k: 'hp', v: 1 }); };
    EK.rlSilence = (s, a, uid) => { const x = findCharacter(s, uid); if (!x) return; untilNextFoeTurn(s, x, { k: 'rlSilenced' }); L(s, tr`🤐 ${x.name} verliert seinen Kartentext bis zum Ende des nächsten gegnerischen Zuges.`, '', 1); };
    EK.rlForsakenPact = (s, a, v) => { const x = findCharacter(s, a.uid); if (!v || !x) return; s.rl.forsaken = (s.rl.forsaken || 0) + 1; addTM(x, { k: 'atk', v: 1 }); addTM(x, { k: 'hp', v: 1 }); };
    EK.rlNaaruPay = (s, a, v) => {
        const hero = myHero(s);
        if (!v || !payRes(getPlayer(s, 1), 2)) { if (findCharacter(s, a.auto)) heal(s, hero.uid, a.auto, a.n); return; }
        const hurt = [hero, ...friendlyAllies(s)].filter(c => (c.damage || 0) > 0);
        ask(s, { pid: 1, prompt: tr`Gift of the Naaru: Wen heilst du um ${a.n}?`, src: 'Gift of the Naaru', opts: hurt.map(c => ({ label: targetLabel(s, c.uid, 1), v: c.uid, ai: c.damage })), k: 'E:rlNaaruHeal', a });
    };
    EK.rlNaaruHeal = (s, a, uid) => { if (findCharacter(s, uid)) heal(s, myHero(s).uid, uid, a.n); };
    // Klassen-Paar-Artefakte (Nutzer 03.12.2026)
    EK.rlHeal1 = (s, a, uid) => { if (findCharacter(s, uid)) heal(s, findCharacter(s, a.src) ? a.src : s.p1.hero.uid, uid, 1); };
    EK.rlEbonVanguard = (s, a, v) => {
        const c = findCharacter(s, a.uid); if (!c || ctrlOf(s, c) !== 1) return;
        if (v === 'buff') { addTM(c, { k: 'atk', v: 1 }); addTM(c, { k: 'hp', v: 1 }); return; }   // Marker ohne Zug → bis er das Spiel verlässt
        if (!hasFerocity(s, c)) addTM(c, { k: 'ferocity', turn: s.turn });
        addTM(c, { k: 'noHeroAttack', turn: s.turn });                                           // nur Verbündete (engine.js attackTargets)
    };
    EK.rlDrainLife = (s, a) => { if (a.dealt > 0) heal(s, s.p1.hero.uid, s.p1.hero.uid, a.dealt); };
    EK.rlRogueStab = (s, a, uid) => { if (findCharacter(s, uid)) dealDamage(s, { src: findCharacter(s, a.src) ? a.src : s.p1.hero.uid, tgt: uid, amt: 1, dt: 'Melee', unprev: true }); };
    // ---- Auswahl / Anwendung -------------------------------------------------
    R.effectOf = function (cardOrId) {
        let cd;
        if (cardOrId && typeof cardOrId === 'object') cd = cardOrId.upgradeEffect ? cardOrId : CARDS[cardOrId.id];
        else cd = CARDS[cardOrId];
        return cd && cd.upgradeEffect ? (R.EFFECTS[cd.upgradeEffect] || null) : null;
    };
    // ---- Stärkestufe je Aufwertung: 1 = klein, 2 = mittel, 3 = stark. Teure Karten sind schwerer zu spielen und bekommen
    // die starken Aufwertungen, günstige die kleinen (R.upTiers). UP_MINCOST: Kostensenkungen erst ab diesen Kosten.
    const UP_PW = {
        1: ['up_enter_gold', 'up_enter_heal', 'up_enter_ping', 'up_death_gold', 'up_death_token', 'up_rage_atk', 'up_attack_gold', 'up_attack_heal',
            'up_attack_ping', 'up_hurt_gold', 'up_hurt_thorns', 'up_start_gold', 'up_start_heal', 'up_troll_atk', 'up_orc_hp', 'up_tauren_hp',
            'up_dwarf_guard', 'up_nightelf_elusive', 'up_bloodelf_ping', 'up_human_heal', 'up_play_ping', 'up_play_heal', 'up_play_gold',
            'up_guard_spell', 'up_gear_gold', 'up_gear_heal', 'up_dmg1', 'up_gold_dmg', 'up_cond_draenei', 'up_thrown', 'up_discard',
            'up_res_ping', 'up_res_gold', 'up_res_heal', 'up_res_draw', 'up_eternal', 'up_combo_point', 'up_dr_ping',
            'up_atk1', 'up_hp2', 'up_def1', 'up_play_ping1', 'up_death_ping'],
        3: ['up_start_draw', 'up_aura_atk', 'up_aura_cost', 'up_ephemeral', 'up_big', 'up_cost2', 'up_weapon_atk3', 'up_armor_def3',
            'up_enter_draw2', 'up_enter_heal6', 'up_enter_refund', 'up_enter_aoe', 'up_play_draw2', 'up_play_refund', 'up_play_aoe']
    };
    // Mindestkosten (Nutzer 06.12.2026: Overload/Blutpreis ab 2, Ephemeral ab 1)
    const UP_ANY_TIER = ['up_ephemeral', 'up_overload', 'up_blood'];
    const UP_MINCOST = { up_ephemeral: 1, up_cost2: 5, up_overload: 2, up_blood: 2, up_patience: 4, up_enter_refund: 4, up_play_refund: 4 };
    R.upPower = id => UP_PW[1].indexOf(id) >= 0 ? 1 : UP_PW[3].indexOf(id) >= 0 ? 3 : 2;
    // Erlaubte Stufen und Zielstufe je Kosten: (0–1) klein · (2–3) klein/mittel · (4–5) mittel/stark · (6+) stark (sonst Rückfall)
    R.upTiers = cost => cost <= 1 ? { ok: [1], want: 1 } : cost <= 3 ? { ok: [1, 2], want: cost === 2 ? 1 : 2 } : cost === 4 ? { ok: [2, 3], want: 2 } : cost === 5 ? { ok: [2, 3], want: 3 } : { ok: [3], want: 3 };
    // ---- Wendungen: Aufwertungen, die mit dem eigenen Kartentext eine neue Synergie bilden, bekommen Vorrang ----
    // (z. B. ein Ally, der sich auf die Hand zurückholt, wiederholt seinen Ins-Spiel-Effekt; eine Karte mit [Activate]
    // und Sentinel wirkt zweimal; Death Rattle + Eternal löst immer wieder aus)
    const ENTER_UPS = ['up_enter_draw', 'up_enter_draw2', 'up_enter_ping', 'up_enter_aoe', 'up_enter_heal', 'up_enter_heal6', 'up_enter_refund', 'up_enter_exhaust', 'up_twin', 'up_enter_gold'];
    const ATTACK_UPS = ['up_rage_atk', 'up_attack_gold', 'up_attack_heal', 'up_attack_ping', 'up_bloodthirst', 'up_master'];
    const TWISTS = [
        [cd => has(cd, /return[^.]*to (its owner's|your|their owner's) hand|put[^.]*into play/i), ENTER_UPS, 2],
        [cd => has(cd, /\[Activate\]|Exhaust this/i), ['up_sentinel'], 3],
        [cd => has(cd, /Protector/) || cardKw(cd, 'protector'), ['up_hurt_thorns', 'up_hurt_draw', 'up_sentinel', 'up_bloodthirst'], 2],
        [cd => has(cd, /\bready\b/i), ATTACK_UPS.concat(['up_sentinel']), 2],
        [cd => has(cd, /Ferocity|Elusive|Stealth|Long-Range/) || cardKw(cd, 'ferocity'), ATTACK_UPS, 1],
        [cd => has(cd, /Death Rattle|is destroyed|dies|from your graveyard/i), ['up_eternal', 'up_death_draw', 'up_death_token', 'up_death_ping', 'up_dr_draw', 'up_dr_ping'], 2],
        [cd => has(cd, /\bresources?\b/i), ['up_res_draw', 'up_res_ping', 'up_res_heal', 'up_res_gold', 'up_enter_refund', 'up_play_refund'], 2],
        [cd => has(cd, /your hero (takes|is dealt)|damage to your hero|Life Tap/i), ['up_vamp', 'up_blood', 'up_attack_heal', 'up_start_heal'], 2],
        [cd => has(cd, /\btokens?\b/i), ['up_aura_atk', 'up_aura_hp', 'up_twin'], 2],
        [cd => has(cd, /discard/i), ['up_discard'], 2],
        [cd => has(cd, /Finishing Move|destroy target/i), ['up_return', 'up_echo'], 1],
        [cd => has(cd, /\bstrike|when your hero attacks/i) && cd.type === 'Weapon', ['up_master', 'up_bloodthirst', 'up_attack_ping', 'up_attack_heal'], 2],
        [cd => cd.type === 'Ally' && (cd.hp || 0) >= (cd.atk || 0) + 3, ['up_hurt_thorns', 'up_hurt_draw', 'up_sentinel'], 1]
    ];
    const twistOf = (cd, id) => { let v = 0; for (const [cond, ids, b] of TWISTS) { if (ids.indexOf(id) < 0) continue; try { if (cond(cd)) v = Math.max(v, b); } catch (e) { } } return v; };
    // Bewertung aller passenden Aufwertungen einer Karte: Passung (FIT) + Wendung + Zielstufe der Kosten
    function upScores(cd) {
        const pool = R.CARD_EFFECTS.filter(e => (!e.types || e.types.indexOf(cd.type) >= 0) && R.effectFits(e, cd));
        const cost = typeof cd.cost === 'number' ? cd.cost : 0, tiers = R.upTiers(cost);
        const scored = pool.map(e => { let v = 1; try { v = FIT[e.id] ? FIT[e.id](cd) : 1; } catch (err) { v = 1; } return { e, v: v || 0, pw: R.upPower(e.id) }; })
            .filter(x => x.v > 0 && cost >= (UP_MINCOST[x.e.id] || 0));
        // Ephemeral (Kosten 1+), Overload und Blutpreis (Kosten 2+) gelten für alle Kosten ab ihrer Mindestgrenze – ohne Stufen-Beschränkung (Nutzer 06.12.2026)
        let cand = scored.filter(x => tiers.ok.indexOf(x.pw) >= 0 || UP_ANY_TIER.indexOf(x.e.id) >= 0);
        if (!cand.length) cand = scored;                                                     // nichts in dieser Stufe: jede passende Aufwertung
        cand.forEach(x => { x.v += (x.pw === tiers.want ? 1 : 0) + twistOf(cd, x.e.id); });
        return { pool, cand };
    }
    // Feste Zuteilung: Jede Karte hat immer dieselbe Aufwertung (man soll die Karten kennenlernen). Einmal für alle Karten
    // berechnet, in fester Reihenfolge (Karten-ID): die bestpassende Aufwertung; damit nicht alle Karten dasselbe bekommen,
    // zählt jede schon oft vergebene Aufwertung etwas weniger (UP_SPREAD je Vergabe). Gleichstand entscheidet der Hash.
    const UP_SPREAD = 0.02, UP_SPREAD_MAX = 1.5;                                          // höchstens 1,5: eine klar bessere Passung oder Wendung gewinnt immer
    let UP_TABLE = null;
    function pickUp(cd, cand, used) {
        let best = -Infinity, top = [];
        for (const x of cand) {
            const v = x.v - (used ? Math.min(UP_SPREAD_MAX, UP_SPREAD * (used[x.e.id] || 0)) : 0);
            if (v > best + 1e-9) { best = v; top = [x.e]; } else if (Math.abs(v - best) <= 1e-9) top.push(x.e);
        }
        return top[hashStr(String(cd.id) + '|' + (cd.name || '') + '|' + cd.type) % top.length];
    }
    function buildUpTable() {
        UP_TABLE = {}; const used = {};
        const ids = Object.keys(CARDS).filter(k => String(Number(k)) === k).map(Number).sort((a, b) => a - b);
        for (const id of ids) {
            const cd = CARDS[id];
            if (!cd || cd.isToken || ALL_CARD_TYPES.indexOf(cd.type) < 0) continue;
            const { pool, cand } = upScores(cd);
            if (!pool.length) continue;
            const e = cand.length ? pickUp(cd, cand, used) : pool[hashStr(String(cd.id)) % pool.length];
            UP_TABLE[id] = e.id; used[e.id] = (used[e.id] || 0) + 1;
        }
    }
    R.effectForCard = function (cd) {
        if (!UP_TABLE) buildUpTable();
        const t = UP_TABLE[cd.id];
        if (t && R.EFFECTS[t]) return R.EFFECTS[t];
        const { pool, cand } = upScores(cd);                                                 // Karten außerhalb der Tabelle (z. B. Tokens)
        if (!pool.length) return R.CARD_EFFECTS[0];
        return cand.length ? pickUp(cd, cand, null) : pool[hashStr(String(cd.id)) % pool.length];
    };
    // Freie Aufwertung (Nutzer 09.12.2026): n zufällige, zur Karte und ihren Kosten passende Aufwertungen zur Wahl
    // (gleiche Auswahl wie die feste Zuteilung: Stufe nach Kosten, Mindestkosten, Passung; Wendungen etwas häufiger)
    R.upgradeOptions = function (cd, n) {
        n = n || 3;
        const { pool, cand } = upScores(cd);
        const list = (cand.length ? cand : pool.map(e => ({ e, v: 1 }))).slice(), out = [];
        while (out.length < n && list.length) {
            const w = list.map(x => Math.max(0.2, x.v));
            let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
            for (; i < list.length - 1; i++) { r -= w[i]; if (r <= 0) break; }
            out.push(list.splice(i, 1)[0].e.id);
        }
        for (const e of R.shuffle(pool.slice())) { if (out.length >= n) break; if (out.indexOf(e.id) < 0) out.push(e.id); }
        return out;
    };
    // Eine zufällige, passende Aufwertung (Nutzer 26.12.2026: es gibt keine festgelegten Aufwertungen); exclude: nie diese
    R.randomUpId = function (cd, exclude) {
        const ids = R.upgradeOptions(cd, R.CARD_EFFECTS.length).filter(id => R.EFFECTS[id] && !(exclude && exclude.indexOf(id) >= 0));
        return ids.length ? ids[0] : null;
    };
    R.archFor = function (cd) { return R.effectForCard(cd).id; };
    R.upgradeText = function (baseId) {
        const cd = CARDS[baseId]; if (!cd) return '';
        const eff = R.effectForCard(cd);
        return eff ? ('[' + eff.text + ']') : '';
    };
    // Liefert die synthetische, aufgewertete Karten-ID (wird bei Bedarf registriert).
    R.upgraded = function (baseId, effId) {   // effId: gespeicherte Aufwertung beibehalten (Spielstand)
        const base = CARDS[baseId];
        if (!base) return baseId;
        if (['Quest', 'Location', 'Hero'].includes(base.type)) return baseId;
        const eff = (effId && R.EFFECTS[effId] && R.EFFECTS[effId].kind === 'card' && R.effectFits(R.EFFECTS[effId], base)) ? R.EFFECTS[effId] : (R.EFFECTS[R.randomUpId(base)] || R.CARD_EFFECTS[0]);   // ohne (gültige) Aufwertung: zufällige passende
        const key = 'RLUP_' + baseId + '_' + eff.id;
        if (CARDS[key]) return key;
        const m = eff.mod || {};
        const card = {
            ...base, id: key, name: base.name + ' ✦', imgName: base.imgName || base.name,
            set: base.set || 1, num: base.set ? base.num : base.id,
            upgradedFrom: baseId, upgradeEffect: eff.id, upgradeArch: eff.id
        };
        card.baseCost = base.cost;
        card.cost = m.costSet !== undefined ? m.costSet : Math.max(0, (base.cost || 0) + (m.cost || 0));
        card.costDelta = card.cost - (base.cost || 0);
        if (m.atk) card.atk = (base.atk || 0) + m.atk;
        if (m.hp) card.hp = (base.hp || 0) + m.hp;
        if (m.def) card.def = (base.def || 0) + m.def;
        if (m.kw) card.kw = { ...(base.kw || {}), ...m.kw };
        if (m.heroHp) card.rlHeroHp = m.heroHp;
        if (m.instant) card.instant = true;
        if (m.rlDR) card.rlDR = true;
        if (m.race) {                                                                    // anderes Volk (nur feste Gegnerkarten, cardMods)
            const old = base.race;
            card.race = m.race;
            card.allyTypes = (base.allyTypes || []).filter(t => t !== old).concat(m.race);
            if (base.typeLine && old) card.typeLine = base.typeLine.replace(old, m.race);
        }
        card.text = (base.text ? base.text + ' ' : '') + '[' + eff.text + ']';
        CARDS[key] = card;
        // Im Spiel tragen aufgewertete Karten die ID der Originalkarte (makeCardInst, state.js).
        // Darum wird FX der Originalkarte einmalig umhüllt; die Hülle wirkt nur bei Karten mit
        // upgradeEffect und nur im Roguelike (s.rl) – normale Partien bleiben unverändert.
        wrapBaseFx(baseId, base.type);
        FX[key] = FX[baseId];
        return key;
    };
    function wrapBaseFx(baseId, type) {
        const bf = FX[baseId] || {};
        if (bf.rlWrapped) return;
        const nf = { ...bf, rlWrapped: true };
        if (type === 'Ability') {
            nf.resolve = function (s, it) {
                if (bf.resolve) bf.resolve(s, it);
                const c = it && it.card;
                if (s.rl && c && c.upgradeEffect) R.afterAbility(s, it, baseId, c.rlUp, c.upgradeEffect);
            };
        } else {
            nf.enter = function (s, c, pid, it) {
                if (bf.enter) bf.enter(s, c, pid, it);
                if (s.rl && c && c.upgradeEffect) R.afterEnter(s, c, pid, baseId, c.rlUp, c.upgradeEffect);
            };
            nf.leave = function (s, snap, dest, info) {
                if (bf.leave) bf.leave(s, snap, dest, info);
                if (s.rl && snap && snap.upgradeEffect) R.afterLeave(s, snap, dest, R.EFFECTS[snap.upgradeEffect]);
            };
        }
        FX[baseId] = nf;
    }
    R.archOfCard = function (cardId) {
        const cd = CARDS[cardId];
        return cd && cd.upgradeEffect ? (R.EFFECTS[cd.upgradeEffect] || null) : null;
    };
    // Nutzer 27.12.2026: "alle Effekte müssen angezeigt werden". Wirkt eine Aufwertung (✦), erscheint die Karte kurz groß mit ihrem
    // Aufwertungstext (ui.js revealFx, kind 'up') – auch als verdeckte Ressource oder auf der Hand, für beide Seiten. Schaden aus ihr
    // nennt die Karte als Quelle (st.via: Rüstungsfrage und Log), nicht den Helden. Angezeigt wird nur, wenn sich etwas tut
    // (neue Schritte, Gold, Hand/Deck/Gruppe/Effekte/Schaden, Marken der Karte) – sonst blitzten Auslöser ohne Wirkung auf.
    const upSnap = (s, c) => { const g = p => [p.hand.length, p.deck.length, p.allies.length, (p.pe || []).length, p.hero.damage || 0].join(',');
        return [(s._batch || []).length, s.rl ? s.rl.goldEarned || 0 : 0, g(s.p1), g(s.p2), (c.tm || []).length].join('|'); };
    function upFire(s, c, e, pid, fn) {
        const n0 = (s._batch || []).length, before = upSnap(s, c);
        try { fn(); } catch (err) { }
        if (!c || upSnap(s, c) === before) return;
        const via = { uid: c.uid, name: /✦/.test(c.name || '') ? c.name : c.name + ' ✦', id: c.id };   // aufgewertete Karten heißen schon "Name ✦"
        for (const st of (s._batch || []).slice(n0)) {
            if (st.op === 'dmg') { if (!st.via) st.via = via; }
            else if (st.a && typeof st.a === 'object' && !st.a.via) st.a.via = via;
        }
        if (CARDS[c.id] && e && e.text) fxReveal(s, pid, [c.id], tr(e.text), 'up');
    }
    R.upFire = upFire;
    R.afterAbility = function (s, it, baseId, upId, effectId) {
        if (!it || !it.card || it.card.upgradeEffect !== effectId || !s.rl) return;
        const e = R.EFFECTS[effectId], p = getPlayer(s, it.pl);
        if (!e || !e.play) return;
        upFire(s, it.card, e, it.pl, () => e.play(s, it, p, baseId, upId));
    };
    R.afterEnter = function (s, c, pid, baseId, upId, effectId) {
        if (!c || c.upgradeEffect !== effectId || !s.rl) return;
        const e = R.EFFECTS[effectId];
        if (!e || !e.enter) return;
        upFire(s, c, e, pid, () => e.enter(s, c, pid, baseId, upId));
        if (pid === 1 && R.echoes(s, e)) upFire(s, c, e, pid, () => e.enter(s, c, pid, baseId, upId));   // Skull of Gul'dan
    };
    R.afterLeave = function (s, snap, dest, eff) {
        if (!s || !s.rl || !eff || !eff.leave) return;
        upFire(s, snap, eff, snap && (snap.wasCtrl || snap.owner) || 1, () => eff.leave(s, snap, dest));
    };
    // Ereignisse, die an aufgewerteten Karten hängen (nicht an Artefakten).
    R.cardEvt = function (s, name, d) {
        if (!s || !s.rl) return;
        const run = (c, key, ...args) => {
            if (!c) return;
            const e = R.effectOf(c);
            if (e && e[key]) { const l = locate(s, c.uid); upFire(s, c, e, (l && l.pid) || (d && d.pid) || 1, () => e[key](s, c, ...args)); }
        };
        // Aufwertungen wirken für beide Seiten (aufgewertete Gegnerkarten ab Akt 2, Nutzer 06.12.2026)
        if (name === 'startOfTurn' && d && d.pid) {
            const p = getPlayer(s, d.pid);
            for (const c of p.allies.slice()) run(c, 'startTurn', d.pid);
            for (const c of p.hero.weapons.concat(p.hero.armors)) run(c, 'startTurn', d.pid);
            for (const c of p.hand.slice()) run(c, 'handStart', d.pid);
            return;
        }
        if (name === 'exhausted' && d && d.pid) { const c = findCharacter(s, d.uid); if (c) run(c, 'exhausted', d); return; }
        if (name === 'cardDiscarded' && d && d.pid) { const c = getPlayer(s, d.pid).graveyard.find(x => x.uid === d.uid); if (c) run(c, 'discarded', d); return; }
        if (name === 'resEnters' && d && d.pid && d.placed) { const r = getPlayer(s, d.pid).resources.find(x => x.card && x.card.uid === d.uid); if (r) run(r.card, 'res', d); return; }
        if (name === 'cardPlayed' && d && d.pid && d.card) { d.card.rlPat = 0; return; }
        if (name === 'dmg' && d && d.fatal && d.tpid === 2) {
            // "Wenn diese Karte einen gegnerischen Ally zerstört": tödlicher Schaden von ihr (auch als Waffe beim Zuschlagen)
            const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Ally') return;
            const seen = {};
            for (const u of [d.src].concat(d.weapons || [])) { const c = u && findCharacter(s, u); if (c && !seen[c.uid] && ctrlOf(s, c) === 1) { seen[c.uid] = 1; run(c, 'kill', d); } }
            return;
        }
        if (name === 'attacks' && d) {
            const c = findCharacter(s, d.att);
            if (c && ctrlOf(s, c)) run(c, 'attacks', d);
            return;
        }
        if (name === 'strike' && d) {
            const c = findCharacter(s, d.weapon);
            if (c) run(c, 'strike', d);
            return;
        }
        if (name === 'damaged' && d) {
            if (d.spid && d.amt > 0) {
                const seen = {};
                if (d.src) { const c = findCharacter(s, d.src); if (c && !seen[c.uid]) { seen[c.uid] = 1; run(c, 'deal', d); } }
                for (const u of (d.weapons || [])) { const c = findCharacter(s, u); if (c && !seen[c.uid]) { seen[c.uid] = 1; run(c, 'deal', d); } }
            }
            if (d.tpid && d.amt > 0) {
                const c = findCharacter(s, d.tgt);
                if (c && ctrlOf(s, c) === d.tpid) run(c, 'hurt', d);
            }
            return;
        }
        if (name === 'died' && d && d.snap && (d.snap.wasCtrl || 0)) {
            run(d.snap, 'died', d);
            if (d.snap.wasCtrl === 1 && R.echoes(s, R.effectOf(d.snap))) run(d.snap, 'died', d);                     // Skull of Gul'dan
        }
    };
    // Skull of Gul'dan: Aufwertungen mit "Beim Ins-Spiel-Kommen" / "Wenn diese Karte stirbt" lösen zweimal aus (nur ein Mal verdoppelt)
    const ECHO_RE = /^(Beim Ins-Spiel-Kommen|Wenn diese Karte stirbt)/;
    R.echoes = (s, e) => !!(e && ECHO_RE.test(e.text || '') && hasArt(s, 'art_echoskull'));
    R.cardDmgPre = function (s, o) {
        if (!s || !s.rl || !o || o.amt <= 0) return;
        const hp = o.tgt === s.p1.hero.uid ? 1 : o.tgt === s.p2.hero.uid ? 2 : 0;
        if (hp) {
            let r = 0; const p = getPlayer(s, hp);
            for (const c of p.hero.armors.concat(p.hero.weapons)) { const e = R.effectOf(c); if (e && e.heroDmgReduce) r += e.heroDmgReduce; }
            if (r) o.amt = Math.max(0, o.amt - r);
        }
        const seen = {};
        const add = c => { if (!c || seen[c.uid]) return; seen[c.uid] = 1; const e = R.effectOf(c); if (e && e.dmgOut) o.amt += e.dmgOut; };
        if (o.src) { const c = findCharacter(s, o.src); if (c && ctrlOf(s, c)) add(c); }
        for (const u of (o.weapons || [])) { const c = findCharacter(s, u); if (c && ctrlOf(s, c)) add(c); }
    };
    R.cardStat = function (s, c, kind) {
        const e = R.effectOf(c);
        let v = (e && e.stat) ? (e.stat(s, c, kind) || 0) : 0;
        const cp = c && isAllyLike(c) ? ctrlOf(s, c) : 0;
        if (cp) {   // Totems zählen wie Allies (Totem-Auren); beide Seiten
            for (const a of getPlayer(s, cp).allies) {
                if (a.uid === c.uid) continue;
                const ae = R.effectOf(a);
                if (ae && ae.aura) v += (ae.aura(s, a, c, kind) || 0);
            }
        }
        return v;
    };
    R.cardCost = function (s, pid, card) {
        if (!s || !s.rl || !pid || !card) return 0;
        let v = 0;
        const e = R.effectOf(card);
        if (e && e.cost) v += (e.cost(s, card, pid) || 0);
        if (card.rlCostDown) v -= card.rlCostDown;                                         // z. B. Void Star Talisman
        if (card.rlTurnDown && card.rlTurnDown.t === s.turn) v -= card.rlTurnDown.v;        // Hand of Edward the Odd: nur in diesem Zug
        if (card.type === 'Ally') {
            for (const a of getPlayer(s, pid).allies) { const ae = R.effectOf(a); if (ae && ae.auraCost) v -= ae.auraCost; }
        }
        if (card.type === 'Ability') {
            for (const a of getPlayer(s, pid).allies) { const ae = R.effectOf(a); if (ae && ae.spellCost) v -= ae.spellCost; }
        }
        return v;
    };

    // Zusätzliche Plätze für Tags mit Zahl (Pet (1), Aura (1), Earth Totem (1) …, CR 414.3b): Artefakte und
    // aufgewertete Karten im Spiel. Die Engine liest das in findLimitViolation über TAG_LIMIT_EXTRA.
    R.tagLimitExtra = function (s, pid, t) {
        if (!s || !s.rl || !pid) return 0;
        let n = 0;
        if (pid === 1) for (const a of artList(s)) if (a.tagLimit) n += (a.tagLimit(s, t) || 0);   // Artefakte nur für den Spieler
        if (pid === 2) for (const et of R.eliteTraits(s)) if (et.tagLimit) n += (et.tagLimit(s, pid, t) || 0);   // Eigenschaften des Gegners (Rudelführer: Pet (∞))
        const p = getPlayer(s, pid);
        const seen = new Set();   // Totems können zugleich Ally und Ongoing sein
        for (const c of [...p.allies, ...(p.ongoing || []), ...p.hero.weapons, ...p.hero.armors]) {
            if (seen.has(c.uid)) continue; seen.add(c.uid);
            const e = R.effectOf(c); if (e && e.tagLimit) n += (e.tagLimit(s, c, t) || 0);
        }
        return n;
    };
    if (typeof TAG_LIMIT_EXTRA !== 'undefined') TAG_LIMIT_EXTRA.push((s, pid, t) => R.tagLimitExtra(s, pid, t));
    // Maximale Handgröße (CR 415.4b): Artefakte mit handSize (Hoard of the Black Dragonflight)
    if (typeof HAND_SIZE_MODS !== 'undefined') HAND_SIZE_MODS.push((s, p) => (s && s.rl && p && p.id === 1) ? artList(s).reduce((n, a) => n + (a.handSize ? a.handSize(s) || 0 : 0), 0) : 0);

    // ---------------------------------------------------------------- Artefakte
    // Helfer für Artefakt-Hooks
    // CR 717: "Prevent the next N damage that would be dealt to your hero this turn" – gilt nur in diesem Zug
    function addPrevent(s, n, pid) { if (!s || !s.rl || !(n > 0)) return; addPE(s, pid || 1, { k: 'rlGuard', v: n, untilTurn: s.turn }); }
    function flag(s, k) { return !!(s && s.rl && s.rl.f && s.rl.f[k]); }
    function setFlag(s, k) { if (!s || !s.rl) return; (s.rl.f || (s.rl.f = {}))[k] = 1; }
    // Zähler pro Zug (Schlüssel 't:…' werden zu Zugbeginn gelöscht); add > 0 erhöht
    function turnCount(s, k, add) { if (!s || !s.rl) return 0; const f = s.rl.f || (s.rl.f = {}); if (add) f[k] = (f[k] || 0) + add; return f[k] || 0; }
    function hasArt(s, id) { return !!(s && s.rl && s.rl.arts && s.rl.arts.indexOf(id) >= 0); }
    function artList(s) {
        if (!s || !s.rl || !s.rl.arts || !s.rl.arts.length) return [];
        return s.rl.arts.map(id => R.artById[id]).filter(Boolean);
    }
    function heroOfPid(s, pid) { return s && (pid === 1 ? s.p1.hero : s.p2.hero); }
    function isHero(s, uid) { const c = findCharacter(s, uid); return !!(c && c.type === 'Hero'); }
    function enemyChars(s, pid) { return partyOf(getOpponent(s, pid || 1)); }
    function pingEnemy(s, amt, dt, alliesOnly, pid, via) {
        pid = pid || 1;                                                                     // Gegner-Aufwertungen: pid 2 trifft die Gruppe des Spielers
        const list = enemyChars(s, pid).filter(c => c && (!alliesOnly || c.type !== 'Hero'));   // alliesOnly: kein Ziel ohne gegnerischen Ally
        if (!list.length) return;
        const c = R.pick(list);
        dealDamage(s, { src: getPlayer(s, pid).hero.uid, tgt: c.uid, amt, dt: dt || 'Arcane', ability: true, ...(via ? { via } : {}) });
    }
    function exhaustRes(s, pid, n) {
        const p = getPlayer(s, pid); let k = 0;
        for (const r of p.resources) { if (k >= n) break; if (!r.exhausted) { r.exhausted = true; k++; } }
        return k;
    }
    // Keyword-Erkennung auf Handkarten (gedruckt oder als Token-Keyword) und im Spiel.
    const KW_RES = {
        ferocity: /(?:^|\b)Ferocity\b/i, elusive: /\bElusive\b/i, protector: /\bProtector\b/i,
        stealth: /\bStealth\b/i, untargetable: /\bUntargetable\b|\bSpellshield\b/i,
        longRange: /\bLong-Range\b/i, assault: /\bAssault \d/i, dualWield: /\bDual Wield\b/i,
        mend: /\bMend \d/i, shadowmeld: /\bShadowmeld\b/i
    };
    function cardKw(cd, k) {
        if (!cd) return false;
        if (cd.kw && cd.kw[k]) return true;
        if (cd[k] === true) return true;
        if (k === 'assault' && (cd.assault || 0) > 0) return true;
        if (k === 'mend' && (cd.mend || 0) > 0) return true;
        const re = KW_RES[k];
        return !!(re && re.test(cd.text || ''));
    }
    // Hätte dieser Verbündete (Hand o. Ä.) JETZT Ferocity, wenn er im Spiel wäre? (Rallying Cry, Nutzer 12.12.2026) Aufgedruckt immer;
    // bedingt nur bei erfüllter Bedingung (Grogmar Deathgore: Waffe; Snig: Form …); von anderen Karten verliehen (Tarn Darkwalker: Dämonen,
    // Warlord Goretooth: Orcs …). "Gibt anderen Ferocity" (Tarn selbst) zählt nicht. Geprüft mit einer Probekopie in der eigenen Party.
    function handFerocity(s, pid, card) {
        if (!card || !pid) return false;
        if (card.ferocity || (CARDS[card.id] && CARDS[card.id].ferocity) || printedKw(card, 'ferocity')) return true;
        const p = getPlayer(s, pid); if (!p) return false;
        const tmp = { ...card, uid: 'rlfero_' + card.uid, joinedTurn: s.turn, damage: 0, exhausted: false, tms: [] };
        p.allies.push(tmp);
        try { return !!hasFerocity(s, tmp); } catch (e) { return false; }
        finally { const i = p.allies.indexOf(tmp); if (i >= 0) p.allies.splice(i, 1); }
    }
    R.handFerocity = handFerocity;
    function inPlayKw(s, c, k) {
        if (!c) return false;
        if (k === 'ferocity') return hasFerocity(s, c);
        if (k === 'elusive') return hasElusive(s, c);
        if (k === 'protector') return hasProtector(s, c);
        if (k === 'stealth') return hasStealth(s, c);
        if (k === 'untargetable') return untargetableBy(s, c, 0) || printedKw(c, 'untargetable');
        return cardKw(c, k);
    }
    function kwAllies(s, pid, k) {
        const p = getPlayer(s, pid);
        return (p.allies || []).filter(c => c && inPlayKw(s, c, k));
    }
    function friendlyAllies(s) { return (getPlayer(s, 1).allies || []).filter(a => a && !a.destroyed); }
    function enemyAllies(s, pid) { return (getOpponent(s, pid || 1).allies || []).filter(a => a && !a.destroyed); }
    function drawFor(s, pid, n) { trig(s, { k: 'draw', a: { pid, n } }); }
    function healHeroFor(s, pid, n) { trig(s, { k: 'healHero', a: { pid, amt: n } }); }
    function faceUpCount(s, pid, types) {
        const p = getPlayer(s, pid);
        return (p.resources || []).filter(r => r.faceUp && r.card && (!types || types.includes(r.card.type))).length;
    }
    function addRunGold(s, n) { if (s && s.rl) s.rl.goldEarned = (s.rl.goldEarned || 0) + n; }
    function buffSide(s, pid, kind, v, turn) {
        for (const c of (getPlayer(s, pid).allies || [])) if (c && !c.destroyed) addTM(c, { k: kind, v, ...(turn ? { turn: s.turn } : {}) });
    }
    function pingAll(s, pid, amt, dt) {
        for (const c of partyOf(getPlayer(s, pid))) if (c && c.type !== 'Hero') dealDamage(s, { src: getPlayer(s, 1).hero.uid, tgt: c.uid, amt, dt: dt || 'Arcane', ability: true });
    }
    function randomEnemyChar(s) { const list = partyOf(getPlayer(s, 2)).filter(Boolean); return list.length ? R.pick(list) : null; }
    // Quest-Belohnung ein zweites Mal auf die Kette legen (Artefakt "Zwiefaches Edikt").
    function pushQuestRewardAgain(s, d) {
        const p = getPlayer(s, d.pid);
        const r = (p.resources || []).find(x => x.card && x.card.uid === d.uid);
        if (!r || !CARDS[r.card.id]) return;
        s.chain.push({
            kind: 'reward', id: 'rd_rw_' + Math.random().toString(36).slice(2, 8), pl: d.pid,
            src: r.card.uid, srcId: r.card.id, srcName: r.card.name, label: tr('Belohnung (verdoppelt)')
        });
        L(s, tr`✦ Argent Decree: Die Belohnung von ${r.card.name} wird ein zweites Mal ausgelöst.`, '', d.pid);
    }

    R.ARTIFACTS = [
        // ---- Startartefakte (eine pro Klasse)
        {
            id: 'bloodpact', name: 'Blutpakt', cls: 'Warrior', rarity: 'common', price: 110,
            text: 'Dein Held hat +2 Angriff. Wenn dein Held Schaden erleidet, ziehe einmal pro Zug eine Karte.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Hero' && ctrlOf(s, c) === 1) ? 1 : 0,   // Balance-Simulation: +2 ATK war das mit Abstand stärkste Start-Artefakt
            damaged: (s, d) => { if (d.tpid === 1 && d.amt > 0 && isHero(s, d.tgt) && !flag(s, 't:bloodpact')) { setFlag(s, 't:bloodpact'); trig(s, { k: 'draw', a: { pid: 1, n: 1 } }); } }
        },
        {
            id: 'overload_core', name: 'Überladungskern', cls: 'Mage', rarity: 'common', price: 110,
            text: 'Die erste Fähigkeit pro Zug kostet (1) weniger. Jede Fähigkeit, die du spielst, fügt einem zufälligen gegnerischen Ally 1 Arkanschaden zu.',
            cost: (s, p, card) => (card.type === 'Ability' && !flag(s, 't:overload_core')) ? -1 : 0,   // Nutzer: (2) war zu stark
            cardPlayed: (s, p, card) => {
                if (p !== 1 || card.type !== 'Ability') return;
                setFlag(s, 't:overload_core');
                q(s, { op: 'call', k: 'E:rlpingEnemy', a: { amt: 1, dt: 'Arcane', allies: true } });   // nur gegnerische Allies, nie der Held (Nutzer)
            }
        },
        {
            id: 'beastbond', name: 'Rudelbande', cls: 'Hunter', rarity: 'common', price: 110,
            text: 'Der erste Ally, den du in einem Zug spielst, kommt mit +1/+1 ins Spiel.',
            // Balance-Simulation: mit Kostensenkung war der Jäger die stärkste Klasse (100 % gegen normale Gegner)
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:beastbond')) return;
                const c = findCharacter(s, uid);
                if (!c || c.type !== 'Ally') return;
                setFlag(s, 't:beastbond');
                addTM(c, { k: 'atk', v: 1 }); addTM(c, { k: 'hp', v: 1 });
            }
        },
        {
            id: 'sanctuary', name: 'Zuflucht', cls: 'Priest', rarity: 'common', price: 110,
            text: 'Am Ende deines Zuges heilt dein Held 2 Schaden. Einmal pro Kampf: Wenn dein Held tödlichen Schaden erleiden würde, überlebt er mit 1 Gesundheit und heilt danach 8.',
            endTurn: (s, p) => { if (p === 1) { trig(s, { k: 'healHero', a: { pid: 1, amt: 2 } }); q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: 1, amt: 1, dt: 'Holy' } }); } },
            dmgPre: (s, o) => {
                const h = s.p1.hero;
                if (o.tgt !== h.uid || o.amt <= 0 || flag(s, 'b:sanctuary')) return;
                const left = hpOf(s, h) - (h.damage || 0);
                if (o.amt >= left) {
                    o.amt = Math.max(0, left - 1);
                    setFlag(s, 'b:sanctuary');
                    q(s, { op: 'call', k: 'E:rlhealHero', a: { pid: 1, amt: 8 } });
                    L(s, tr`✧ Guardian Spirit: Dein Held überlebt mit 1 Gesundheit.`, '', 1);
                }
            }
        },
        {
            id: 'echo_sigil', name: 'Echosiegel', cls: 'Rogue', rarity: 'common', price: 110,
            text: 'Die erste Fähigkeit, die du in einem Zug spielst, erhältst du am Ende des Zuges als Kopie auf die Hand.',
            cost: (s, p, card) => (card.type === 'Ability' && !flag(s, 't:echo_sigil')) ? -1 : 0,
            cardPlayed: (s, p, card) => {
                if (p !== 1 || card.type !== 'Ability' || flag(s, 't:echo_sigil')) return;
                setFlag(s, 't:echo_sigil');
                const base = R.baseIdOf(card.id);
                q(s, { op: 'call', k: 'E:rladdCard', a: { pid: 1, id: base } });
                L(s, tr`✦ Honor Among Thieves: ${CARDS[base] ? CARDS[base].name : tr('Fähigkeit')} wird kopiert.`, '', 1);
            }
        },
        // Start-Artefakte der übrigen Klassen (Deck-Draft: alle zehn Klassen spielbar)
        {
            id: 'kings_blessing', name: 'Blessing of Kings', icon: 'Spells/GreaterBlessingofKings.png', cls: 'Paladin', rarity: 'common', price: 110,
            text: 'Der erste Ally, den du in einem Zug spielst, kommt mit +2 Gesundheit ins Spiel.',
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:kings')) return;
                const c = findCharacter(s, uid); if (!c || c.type !== 'Ally') return;
                setFlag(s, 't:kings'); addTM(c, { k: 'hp', v: 2 });
            }
        },
        {
            id: 'lightning_overload', name: 'Lightning Overload', icon: 'Spells/LightningOverload.png', cls: 'Shaman', rarity: 'common', price: 110,
            // Nutzer: "erste Fähigkeit pro Zug" lief in Zügen ohne Fähigkeit leer. Jetzt Totem-Artefakt für alle drei Talentbäume.
            // Totems greifen nie an (CR-Glossar "Totem", 305.3) – +1 ATK wirkt, wenn sie verteidigen. "Zerstört" = Ereignis died
            // (engine.js destroy), also nicht Death Rattle (Friedhof von irgendwo); Ziel zufällig: Held oder Ally.
            text: 'Deine Totems haben +1 Angriff und machen Naturschaden. Wenn eines deiner Totems zerstört wird, fügt es einem zufälligen Gegner 2 Naturschaden zu.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.isTotem && ctrlOf(s, c) === 1) ? 1 : 0,
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && c.isTotem) addTM(c, { k: 'dtAs', dt: 'Nature' }); },   // Kampfschaden als Natur (allyDt, engine.js)
            // Nicht, wenn ein Totem nur ersetzt wird (zweites Totem desselben Elements, Tag-Limit CR 414.3b: cause 'limit') – Nutzer
            died: (s, snap, d) => { if (snap && snap.wasCtrl === 1 && (snap.isTotem || snap.totem) && !(d && d.cause === 'limit')) q(s, { op: 'call', k: 'E:rlpingEnemy', a: { amt: 2, dt: 'Nature' } }); }
        },
        {
            id: 'demonic_pact', name: 'Demonic Pact', icon: 'Spells/DemonicPact.png', cls: 'Warlock', rarity: 'common', price: 110,
            text: 'Zu Beginn deines Zuges: Wenn dein Held mindestens 10 Leben hat, erleidet er 2 Schaden und du ziehst 1 Karte.',
            startTurn: (s, p) => {
                if (p !== 1) return;
                const h = s.p1.hero; if (hpOf(s, h) - (h.damage || 0) < 10) return;
                dealDamage(s, { src: h.uid, tgt: h.uid, amt: 2, sp: 1 }); drawFor(s, 1, 1);
            }
        },
        {
            id: 'natures_grace', name: "Nature's Grace", icon: 'Abilities/ImprovedMoonkinForm.png', cls: 'Druid', rarity: 'common', price: 110,
            text: 'Die erste Karte mit Kosten (4) oder mehr, die du in einem Zug spielst, kostet (1) weniger.',
            cost: (s, p, card) => ((card.cost || 0) >= 4 && !flag(s, 't:grace')) ? -1 : 0,   // (1) statt (2) (Nutzer 27.12.2026)
            cardPlayed: (s, p, card) => { if (p === 1 && (CARDS[R.baseIdOf(card.id)] || card).cost >= 4) setFlag(s, 't:grace'); }
        },
        {
            id: 'rune_tap', name: 'Rune Tap', icon: 'Spells/RuneTap.png', cls: 'Death Knight', rarity: 'common', price: 110,
            text: 'Dein Held hat +1 Angriff. Einmal pro Zug: Wenn ein gegnerischer Ally stirbt, heile 2 Schaden von deinem Helden.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Hero' && ctrlOf(s, c) === 1) ? 1 : 0,
            died: (s, snap) => { if (!snap || snap.wasCtrl !== 2 || !isAllyLike(snap) || flag(s, 't:runetap')) return; setFlag(s, 't:runetap'); healHeroFor(s, 1, 2); }
        },
        // ---- Handelbare Artefakte
        {
            id: 'emberheart', name: 'Glutkern', rarity: 'common', price: 70,
            text: 'Die erste Fähigkeit, die du in einem Zug spielst, fügt einem zufälligen gegnerischen Ziel 1 Feuerschaden zu.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || card.type !== 'Ability' || flag(s, 't:emberheart')) return;
                setFlag(s, 't:emberheart'); q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 1, dt: 'Fire' } });
            }
        },
        {
            id: 'wardrum', name: 'Kriegstrommel', rarity: 'rare', price: 115,
            // Nutzer: nur die ersten beiden Allies pro Zug, kein Minimum
            text: 'Die ersten beiden Allies, die du in einem Zug spielst, kosten (1) weniger.',
            cost: (s, p, card) => (card.type === 'Ally' && turnCount(s, 't:wardrum') < 2) ? -1 : 0,
            cardPlayed: (s, p, card) => { if (p === 1 && card && card.type === 'Ally') turnCount(s, 't:wardrum', 1); }
        },
        {
            id: 'gravecaller', name: 'Grabrufer', rarity: 'common', price: 75,
            text: 'Wenn ein befreundeter Ally stirbt, ziehe einmal pro Zug eine Karte.',
            died: (s, snap) => {
                if ((snap.wasCtrl || 0) !== 1 || flag(s, 't:gravecaller')) return;
                if (!isAllyLike({ type: snap.type, isToken: snap.isToken })) return;
                setFlag(s, 't:gravecaller'); trig(s, { k: 'draw', a: { pid: 1, n: 1 } });
            }
        },
        {
            id: 'vampiric', name: 'Vampirklinge', rarity: 'rare', price: 120,
            text: 'Dein Held hat Lebensentzug: Schaden, den dein Held zufügt, heilt dich in gleicher Höhe.',
            damaged: (s, d) => {
                if (d.spid !== 1 || !d.src || d.amt <= 0) return;
                const src = findCharacter(s, d.src);
                if (!src || src.type !== 'Hero') return;
                trig(s, { k: 'healHero', a: { pid: 1, amt: d.amt } });
            }
        },
        {
            id: 'archive', name: 'Archiv der Arkanen', rarity: 'common', price: 80,
            text: 'Zu Beginn deines Zuges ziehe eine zusätzliche Karte.',
            startTurn: (s, p) => { if (p === 1) trig(s, { k: 'draw', a: { pid: 1, n: 1 } }); }
        },
        {
            id: 'ritual_circle', name: 'Ritualkreis', rarity: 'rare', price: 110,
            text: 'Wenn du in einem Zug die dritte Karte spielst, ziehe zwei Karten.',
            cardPlayed: (s, p) => {
                if (p !== 1) return;
                if (s.rl.plays === 3 && !flag(s, 't:ritual')) { setFlag(s, 't:ritual'); trig(s, { k: 'draw', a: { pid: 1, n: 2 } }); }
            }
        },
        {
            id: 'thorns', name: 'Dornenpanzer', rarity: 'common', price: 70,
            text: 'Wenn dein Held Kampfschaden erleidet, füge dem Angreifer 2 Schaden zu.',
            damaged: (s, d) => {
                if (d.tpid !== 1 || !d.combat || !d.src || d.amt <= 0 || !isHero(s, d.tgt)) return;
                q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: d.src, amt: 2, dt: 'Melee' } });
            }
        },
        {
            id: 'goldgier', name: 'Goldgier', rarity: 'common', price: 65,
            text: 'Du erhältst sofort 20 Gold. Alle Shop-Preise sind 20 % günstiger.',
            runAcquire: run => { run.gold += 20; run.priceMod = Math.round((run.priceMod || 1) * 0.8 * 100) / 100; }
        },
        {
            id: 'phoenix', name: 'Phönixfeder', rarity: 'rare', price: 125,
            text: 'Einmal pro Kampf: Wenn ein befreundeter Ally stirbt, kehrt er auf deine Hand zurück und die nächste Karte kostet (2) weniger.',
            died: (s, snap) => {
                if ((snap.wasCtrl || 0) !== 1 || flag(s, 'b:phoenix') || snap.isToken) return;
                if (!['Ally', 'Hero'].includes(snap.type)) return;
                setFlag(s, 'b:phoenix');
                q(s, { op: 'call', k: 'E:rlreturnCard', a: { uid: snap.uid, pid: 1 } });
                addPE(s, 1, { k: 'nextCardLess', v: 2, untilTurn: s.turn });
            }
        },
        {
            id: 'spellweaver', name: 'Zauberweber', rarity: 'rare', price: 130,
            text: 'Die erste Fähigkeit, die du in einem Zug spielst, kostet (0).',
            cost: (s, p, card) => (card.type === 'Ability' && !flag(s, 't:spellweaver')) ? -(card.cost || 0) : 0,
            cardPlayed: (s, p, card) => { if (p === 1 && card.type === 'Ability' && !flag(s, 't:spellweaver')) setFlag(s, 't:spellweaver'); }
        },
        {
            id: 'bloodmagic', name: 'Blutmagie', rarity: 'rare', price: 115,
            text: 'Deine Fähigkeiten kosten (1) weniger. Wenn du eine Fähigkeit spielst, erleidet dein Held 1 Schaden.',
            cost: (s, p, card) => card.type === 'Ability' ? -1 : 0,
            cardPlayed: (s, p, card) => { if (p === 1 && card.type === 'Ability') q(s, { op: 'call', k: 'E:rlheroDamage', a: { pid: 1, amt: 1 } }); }
        },
        {
            id: 'bulwark', name: 'Bollwerk', rarity: 'rare', price: 120,
            text: 'Dein Held erleidet 1 Schaden weniger aus allen Quellen.',
            dmgPre: (s, o) => { const h = s.p1.hero; if (o.tgt === h.uid && o.amt > 0) o.amt = Math.max(0, o.amt - 1); }
        },
        {
            id: 'titanheart', name: 'Titanenherz', rarity: 'rare', price: 135,
            text: 'Dein maximales Leben ist um 10 erhöht (sofort beim Erhalt).',
            runAcquire: run => { run.maxHp += 10; run.hp += 10; }
        },
        {
            id: 'oracle', name: 'Orakel von Dalaran', rarity: 'rare', price: 110,
            text: 'Zu Beginn deines Zuges ziehe eine Karte und erhalte 2 Gold für diesen Run.',
            startTurn: (s, p) => { if (p === 1) { trig(s, { k: 'draw', a: { pid: 1, n: 1 } }); s.rl.goldEarned = (s.rl.goldEarned || 0) + 2; } }
        },
        {
            id: 'legion', name: 'Legion des Schattenrats', rarity: 'rare', price: 125,
            // Nutzer: einmal pro Zug, du entscheidest bei welchem Ally (Frage bei jedem Ally, solange es in diesem Zug noch frei ist)
            text: 'Einmal pro Zug: Kommt ein befreundeter Ally ins Spiel, darfst du ihm +1 Angriff für jeden anderen Ally geben, den du kontrollierst.',
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:legion')) return;
                const c = findCharacter(s, uid);
                if (!c || c.type !== 'Ally') return;
                const n = getPlayer(s, 1).allies.filter(a => a.uid !== c.uid).length;
                if (n > 0) yesNo(s, 1, tr`Shadow Council jetzt nutzen? ${c.name} erhält +${n} Angriff (einmal pro Zug).`, 'Shadow Council', 'E:rlShadowCouncil', { uid: c.uid }, true);
            }
        },
        {
            id: 'soulharvest', name: 'Seelenernte', rarity: 'rare', price: 120,
            text: 'Wenn ein befreundeter Ally stirbt, erhält dein Held dauerhaft +1 Angriff und heilt 1 Schaden.',
            died: (s, snap) => {
                if ((snap.wasCtrl || 0) !== 1) return;
                addTM(s.p1.hero, { k: 'atk', v: 1 });
                trig(s, { k: 'healHero', a: { pid: 1, amt: 1 } });
            }
        },
        {
            id: 'timewarp', name: 'Zeitfuge', rarity: 'rare', price: 115,
            text: 'Zu Beginn deines Zuges: Wenn du weniger Karten auf der Hand hast als dein Gegner, ziehe zwei Karten.',
            startTurn: (s, p) => { if (p === 1 && s.p1.hand.length < s.p2.hand.length) trig(s, { k: 'draw', a: { pid: 1, n: 2 } }); }
        },
        {
            id: 'inferno', name: 'Inferno', rarity: 'rare', price: 120,
            text: 'Dein Feuerschaden ist um 1 erhöht.',
            dmgPre: (s, o) => {
                if (!dtHas(o, 'Fire') || o.amt <= 0) return;
                const src = o.src ? findCharacter(s, o.src) : null;
                if (src && ctrlOf(s, src) === 1) o.amt += 1;
            }
        },
        {
            id: 'momentum', name: 'Momentum', rarity: 'common', price: 85,
            text: 'Nach jedem gewonnenen Kampf erhältst du +2 maximales Leben.',
            runWin: run => { run.maxHp += 2; run.hp = run.maxHp; }
        },
        // ---- Weitere Artefakte (thematisch an die Akte angelehnt)
        {
            id: 'warbanner', name: 'Kriegsbanner der Arena', rarity: 'rare', price: 120,
            // Nutzer: nur die ersten beiden solchen Allies pro Zug, kein Minimum
            text: 'Die ersten beiden Allies mit Kosten (2) oder weniger, die du in einem Zug spielst, kosten (1) weniger.',
            cost: (s, p, card) => (card.type === 'Ally' && (card.cost || 0) <= 2 && turnCount(s, 't:warbanner') < 2) ? -1 : 0,
            cardPlayed: (s, p, card) => { if (p === 1 && card && card.type === 'Ally' && (CARDS[card.id] ? CARDS[card.id].cost || 0 : card.cost || 0) <= 2) turnCount(s, 't:warbanner', 1); }
        },
        {
            id: 'soulforge', name: 'Seelenamboss', rarity: 'rare', price: 125,
            text: 'Wenn du eine Fähigkeit spielst, erhält ein zufälliger befreundeter Ally +1 Angriff. Perfekt mit billigen Fähigkeiten, Echo und Ritualkreis.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || card.type !== 'Ability') return;
                const allies = getPlayer(s, 1).allies.filter(a => !a.isToken || true);
                if (!allies.length) return;
                const c = R.pick(allies);
                addTM(c, { k: 'atk', v: 1 });
                L(s, tr`⚒ Soulforge: ${c.name} erhält +1 Angriff.`, '', 1);
            }
        },
        {
            id: 'deathlord', name: 'Todeslord', rarity: 'rare', price: 135,
            text: 'Einmal pro Zug: Wenn ein befreundeter Ally stirbt, kommt ein 3/3-Ghul ins Spiel. Kombiniert mit Opfer- und Todes-Synergien.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1 || snap.isToken || flag(s, 't:deathlord')) return;
                if (!isAllyLike({ type: snap.type, isToken: snap.isToken })) return;
                setFlag(s, 't:deathlord');
                q(s, { op: 'call', k: 'E:rlmakeToken', a: { pid: 1, id: 11501 } });
                L(s, tr`☠ Naxxramas: Ein Ghul erhebt sich.`, '', 1);
            }
        },
        {
            id: 'warlord', name: 'Insignie des Kriegsherrn', rarity: 'rare', price: 115,
            text: 'Deine Waffen, Rüstungen und Items kosten (1) weniger. Dein Held hat +1 Angriff.',
            cost: (s, p, card) => (['Weapon', 'Armor', 'Item'].includes(card.type) ? -1 : 0),
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Hero' && ctrlOf(s, c) === 1) ? 1 : 0
        },
        // ================================================================
        // Ressourcen, Quests und Locations
        // ================================================================
        {
            id: 'atlas', name: 'Atlas der Eide', cat: 'Quests', rarity: 'common', price: 80,
            text: 'Du zahlst (1) weniger, um Quests abzuschließen.',
            battleStart: s => addPE(s, 1, { k: 'questLessAll', v: 1, until: 'game' })
        },
        {
            id: 'double_edict', name: 'Zwiefaches Edikt', cat: 'Quests', rarity: 'legendary', price: 190,
            text: 'Wenn du eine Quest abschließt, wird ihre Belohnung ein zweites Mal ausgelöst.',
            questDone: (s, d) => { if (d && d.pid === 1) pushQuestRewardAgain(s, d); }
        },
        {
            id: 'leyline', name: 'Leylinien-Ader', cat: 'Ressourcen', rarity: 'rare', price: 130,
            text: 'Du darfst in jedem deiner Züge eine zusätzliche Ressource legen.',
            extraRes: 1
        },
        {
            id: 'claim', name: 'Landanspruch', cat: 'Ressourcen', rarity: 'common', price: 75,
            text: 'Einmal pro Zug: Wenn du eine Ressource legst, ziehe eine Karte.',
            resEnters: (s, d) => { if (!d || d.pid !== 1 || !d.placed || flag(s, 't:claim')) return; setFlag(s, 't:claim'); drawFor(s, 1, 1); }
        },
        {
            id: 'open_veins', name: 'Offene Adern', cat: 'Ressourcen', rarity: 'rare', price: 115,
            text: 'Deine Allies haben +1 Angriff für jede offene Quest oder Location, die du kontrollierst (maximal +3).',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Ally' && ctrlOf(s, c) === 1) ? Math.min(3, faceUpCount(s, 1, ['Quest', 'Location'])) : 0
        },
        {
            id: 'loc_compass', name: 'Kompass der Orte', cat: 'Locations', rarity: 'rare', price: 105,
            text: 'Solange du eine offene Location kontrollierst, kosten deine Fähigkeiten (1) weniger.',
            cost: (s, p, card) => (card.type === 'Ability' && faceUpCount(s, 1, ['Location']) > 0) ? -1 : 0
        },
        {
            id: 'oath_archive', name: 'Archiv der Eide', cat: 'Quests', rarity: 'common', price: 85,
            text: 'Zu Beginn deines Zuges: Wenn du eine offene Quest kontrollierst, ziehe eine Karte.',
            startTurn: (s, p) => { if (p === 1 && faceUpCount(s, 1, ['Quest']) > 0) drawFor(s, 1, 1); }
        },
        {
            id: 'tithe', name: 'Zehnt der Vollendung', cat: 'Quests', rarity: 'common', price: 90,
            text: 'Wenn du eine Quest abschließt, heile 3 Schaden von deinem Helden und erhalte 3 Gold für diesen Run.',
            questDone: (s, d) => { if (!d || d.pid !== 1) return; healHeroFor(s, 1, 3); addRunGold(s, 3); }
        },
        {
            id: 'frontier', name: 'Grenzland', cat: 'Ressourcen', rarity: 'rare', price: 120,
            text: 'Zu Beginn deines Zuges: Wenn du 5 oder mehr Ressourcen hast, haben deine Allies in diesem Zug +1/+1.',
            startTurn: (s, p) => {
                if (p !== 1 || getPlayer(s, 1).resources.length < 5) return;
                buffSide(s, 1, 'atk', 1, true); buffSide(s, 1, 'hp', 1, true);
            }
        },
        {
            id: 'resource_pyre', name: 'Scheiterhaufen', cat: 'Ressourcen', rarity: 'common', price: 80,
            text: 'Einmal pro Zug: Wenn du eine Ressource legst, füge dem gegnerischen Helden 1 Schaden zu.',
            resEnters: (s, d) => {
                if (!d || d.pid !== 1 || !d.placed || flag(s, 't:rpyre')) return;
                setFlag(s, 't:rpyre'); q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: 1, amt: 1, dt: 'Fire' } });
            }
        },
        // ================================================================
        // Keywords: Ferocity / Elusive / Protector / Stealth / Untargetable
        // ================================================================
        {
            id: 'warpath', name: 'Pfad des Krieges', cat: 'Ferocity', rarity: 'rare', price: 120,
            text: 'Allies mit Ferocity kosten (1) weniger und haben +1 Angriff.',
            cost: (s, p, card) => (card.type === 'Ally' && handFerocity(s, p, card)) ? -1 : 0,
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'ferocity')) ? 1 : 0
        },
        {
            id: 'bloodrush', name: 'Blutrausch', cat: 'Ferocity', rarity: 'common', price: 95,
            text: 'Wenn ein Ally mit Ferocity ins Spiel kommt, erhält er in diesem Zug +2 Angriff und dein Held heilt 1 Schaden.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                const c = findCharacter(s, uid);
                if (!c || c.type !== 'Ally' || !inPlayKw(s, c, 'ferocity')) return;
                addTM(c, { k: 'atk', v: 2, turn: s.turn }); healHeroFor(s, 1, 1);
            }
        },
        {
            id: 'frenzy', name: 'Raserei', cat: 'Ferocity', rarity: 'rare', price: 125,
            text: 'Wenn ein Ally mit Ferocity angreift, erhält er in diesem Zug +2 Angriff.',
            attacks: (s, d) => {
                if (!d || d.apid !== 1) return;
                const c = findCharacter(s, d.att);
                if (c && inPlayKw(s, c, 'ferocity')) addTM(c, { k: 'atk', v: 2, turn: s.turn });
            }
        },
        {
            id: 'veil', name: 'Schleier der Ausweichenden', cat: 'Elusive', rarity: 'rare', price: 110,
            text: 'Allies mit Elusive haben +1/+1.',
            stat: (s, c, kind) => {
                if (!c || c.type !== 'Ally' || ctrlOf(s, c) !== 1 || !inPlayKw(s, c, 'elusive')) return 0;
                return (kind === 'atk' || kind === 'hp') ? 1 : 0;
            }
        },
        {
            id: 'phantom', name: 'Phantomschritt', cat: 'Elusive', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn ein Ally mit Elusive ins Spiel kommt, ziehe eine Karte.',
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:phantom')) return;
                const c = findCharacter(s, uid);
                if (!c || c.type !== 'Ally' || !inPlayKw(s, c, 'elusive')) return;
                setFlag(s, 't:phantom'); drawFor(s, 1, 1);
            }
        },
        {
            id: 'mirror_dance', name: 'Spiegeltanz', cat: 'Elusive', rarity: 'common', price: 95,
            text: 'Einmal pro Zug: Wenn ein Ally mit Elusive angreift, ziehe eine Karte.',
            attacks: (s, d) => {
                if (!d || d.apid !== 1 || flag(s, 't:mirror')) return;
                const c = findCharacter(s, d.att);
                if (!c || !inPlayKw(s, c, 'elusive')) return;
                setFlag(s, 't:mirror'); drawFor(s, 1, 1);
            }
        },
        {
            id: 'bastion', name: 'Bastion', cat: 'Protector', rarity: 'rare', price: 115,
            text: 'Allies mit Protector haben +3 Gesundheit.',
            stat: (s, c, kind) => (kind === 'hp' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'protector')) ? 3 : 0
        },
        {
            id: 'shieldwall', name: 'Schildwall', cat: 'Protector', rarity: 'common', price: 90,
            text: 'Wenn ein Ally mit Protector ins Spiel kommt, heile 2 Schaden von deinem Helden.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                const c = findCharacter(s, uid);
                if (c && c.type === 'Ally' && inPlayKw(s, c, 'protector')) healHeroFor(s, 1, 2);
            }
        },
        {
            id: 'guardianangel', name: 'Schutzengel', cat: 'Protector', rarity: 'rare', price: 120,
            text: 'Einmal pro Zug: Wenn ein befreundeter Ally mit Protector Kampfschaden erleidet, füge dem Angreifer 1 Schaden zu.',
            damaged: (s, d) => {
                if (!d || d.tpid !== 1 || !d.combat || !d.src || d.amt <= 0 || flag(s, 't:gangel')) return;
                const t = findCharacter(s, d.tgt);
                if (!t || t.type !== 'Ally' || !inPlayKw(s, t, 'protector')) return;
                setFlag(s, 't:gangel');
                q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: d.src, amt: 1, dt: 'Holy' } });
            }
        },
        {
            id: 'nightveil', name: 'Nachtvorhang', cat: 'Stealth', rarity: 'rare', price: 125,
            text: 'Allies mit Stealth kosten (1) weniger und erhalten beim Angriff +2 Angriff.',
            cost: (s, p, card) => (card.type === 'Ally' && cardKw(card, 'stealth')) ? -1 : 0,
            attacks: (s, d) => {
                if (!d || d.apid !== 1) return;
                const c = findCharacter(s, d.att);
                if (c && inPlayKw(s, c, 'stealth')) addTM(c, { k: 'atk', v: 2, turn: s.turn });
            }
        },
        {
            id: 'assassin', name: 'Meuchelmörder', cat: 'Stealth', rarity: 'rare', price: 110,
            text: 'Einmal pro Zug: Wenn ein Ally mit Stealth einem Helden Kampfschaden zufügt, ziehe eine Karte.',
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !d.combat || d.amt <= 0 || flag(s, 't:assassin')) return;
                const src = findCharacter(s, d.src);
                if (!src || src.type !== 'Ally' || !inPlayKw(s, src, 'stealth')) return;
                if (!isHero(s, d.tgt)) return;
                setFlag(s, 't:assassin'); drawFor(s, 1, 1);
            }
        },
        {
            id: 'smoke', name: 'Rauchbombe', cat: 'Stealth', rarity: 'common', price: 90,
            text: 'Wenn ein Ally mit Stealth ins Spiel kommt, erschöpfe einen zufälligen gegnerischen Ally.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                const c = findCharacter(s, uid);
                if (!c || c.type !== 'Ally' || !inPlayKw(s, c, 'stealth')) return;
                const list = enemyAllies(s);
                if (list.length) exhaust(s, R.pick(list));
            }
        },
        {
            id: 'aegis', name: 'Aegis', cat: 'Untargetable', rarity: 'rare', price: 120,
            text: 'Allies mit Untargetable oder Spellshield haben +2 Gesundheit. Dein Held erleidet 1 Schaden weniger.',
            stat: (s, c, kind) => (kind === 'hp' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'untargetable')) ? 2 : 0,
            dmgPre: (s, o) => { const h = s.p1.hero; if (o.tgt === h.uid && o.amt > 0) o.amt = Math.max(0, o.amt - 1); }
        },
        {
            id: 'ghostwalk', name: 'Geisterpfad', cat: 'Untargetable', rarity: 'common', price: 95,
            text: 'Einmal pro Zug: Wenn ein Gegner eine deiner Karten als Ziel wählt, ziehe eine Karte.',
            targeted: (s, d) => {
                if (!d || !d.uids || !d.uids.length || d.pl === 1 || flag(s, 't:ghostwalk')) return;
                if (!d.uids.some(u => { const c = findCharacter(s, u); return c && ctrlOf(s, c) === 1; })) return;
                setFlag(s, 't:ghostwalk'); drawFor(s, 1, 1);
            }
        },
        // ================================================================
        // Kampf: Fernkampf / Long-Range / Assault
        // ================================================================
        {
            id: 'sniper', name: 'Scharfschütze', cat: 'Fernkampf', rarity: 'rare', price: 120,
            text: 'Dein Fernkampfschaden ist um 1 erhöht. Allies mit Long-Range haben +1 Angriff.',
            dmgPre: (s, o) => {
                if (!dtHas(o, 'Ranged') || o.amt <= 0 || !o.src) return;
                const src = findCharacter(s, o.src);
                if (src && ctrlOf(s, src) === 1) o.amt += 1;
            },
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'longRange')) ? 1 : 0
        },
        {
            id: 'quiver', name: 'Köcher des Jägers', cat: 'Fernkampf', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn dein Held mit einer Fernkampfwaffe zuschlägt, ziehe eine Karte und füge 1 Schaden zu.',
            strike: (s, d) => {
                if (!d || d.pid !== 1 || flag(s, 't:quiver')) return;
                const w = findCharacter(s, d.weapon);
                if (!w || w.slot !== 'Ranged') return;
                setFlag(s, 't:quiver'); drawFor(s, 1, 1);
                q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 1, dt: 'Ranged' } });
            }
        },
        {
            id: 'warbringer', name: 'Kriegsbringer', cat: 'Assault', rarity: 'rare', price: 110,
            text: 'Allies mit Assault haben +1 Angriff.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'assault')) ? 1 : 0
        },
        {
            id: 'charge', name: 'Ansturm', cat: 'Assault', rarity: 'common', price: 95,
            text: 'Wenn ein Ally mit Assault ins Spiel kommt, erhält er in diesem Zug Ferocity.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                const c = findCharacter(s, uid);
                if (c && c.type === 'Ally' && inPlayKw(s, c, 'assault')) addTM(c, { k: 'ferocity', turn: s.turn });
            }
        },
        // ================================================================
        // Heilung / Schaden über Zeit
        // ================================================================
        {
            id: 'spring', name: 'Lebensquell', cat: 'Heilung', rarity: 'rare', price: 115,
            text: 'Einmal pro Zug: Wenn du Leben heilst, heile 1 zusätzlich.',
            healed: (s, d) => {
                if (!d || d.hpid !== 1 || !(d.amt > 0) || flag(s, 't:spring')) return;
                setFlag(s, 't:spring'); healHeroFor(s, 1, 1);
            }
        },
        {
            id: 'martyrium', name: 'Martyrium', cat: 'Heilung', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn dein Held geheilt wird, erhält ein zufälliger befreundeter Ally +1 Angriff.',
            healed: (s, d) => {
                if (!d || d.tpid !== 1 || !(d.amt > 0) || flag(s, 't:martyrium')) return;
                const list = friendlyAllies(s);
                if (!list.length) return;
                setFlag(s, 't:martyrium'); addTM(R.pick(list), { k: 'atk', v: 1 });
            }
        },
        {
            id: 'bloodbloom', name: 'Blutblüte', cat: 'Heilung', rarity: 'rare', price: 115,
            text: 'Einmal pro Zug: Wenn dein Held geheilt wird, füge dem gegnerischen Helden 1 Schaden zu.',
            healed: (s, d) => {
                if (!d || d.tpid !== 1 || !(d.amt > 0) || flag(s, 't:bloodbloom')) return;
                setFlag(s, 't:bloodbloom');
                q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: 1, amt: 1, dt: 'Shadow' } });
            }
        },
        {
            id: 'plague', name: 'Seuchenherd', cat: 'Schaden über Zeit', rarity: 'rare', price: 120,
            text: 'Zu Beginn deines Zuges: Füge einem zufälligen gegnerischen Charakter 2 Schaden zu.',
            startTurn: (s, p) => {
                if (p !== 1) return;
                const t = randomEnemyChar(s);
                if (t) q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: t.uid, amt: 2, dt: 'Shadow' } });
            }
        },
        {
            id: 'wither', name: 'Verwelkung', cat: 'Schaden über Zeit', rarity: 'rare', price: 105,
            text: 'Gegnerische Allies mit Schaden haben -1 Angriff.',
            stat: (s, c, kind) => {
                if (kind !== 'atk' || !c || c.type !== 'Ally' || ctrlOf(s, c) !== 2) return 0;
                return (c.damage || 0) > 0 ? -1 : 0;
            }
        },
        {
            id: 'eternalflame', name: 'Ewige Flamme', cat: 'Schaden über Zeit', rarity: 'rare', price: 120,
            text: 'Dein Feuerschaden ist um 1 erhöht. Einmal pro Zug: Wenn du Feuerschaden zufügst, erleidet das Ziel 1 weiteren Schaden.',
            dmgPre: (s, o) => {
                if (!dtHas(o, 'Fire') || o.amt <= 0 || !o.src) return;
                const src = findCharacter(s, o.src);
                if (src && ctrlOf(s, src) === 1) o.amt += 1;
            },
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !dtHas(d, 'Fire') || !(d.amt > 0) || flag(s, 't:eflame') || !d.tgt) return;
                setFlag(s, 't:eflame');
                q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: d.tgt, amt: 1, dt: 'Fire' } });
            }
        },
        // ================================================================
        // Auren / dauerhafte Fähigkeiten
        // ================================================================
        {
            id: 'auraweaver', name: 'Auraweber', cat: 'Aura', rarity: 'rare', price: 115,
            text: 'Dauerhafte Fähigkeiten kosten (2) weniger.',
            cost: (s, p, card) => (card.type === 'Ability' && (card.ongoing || /(?:^|<p> )Ongoing:/i.test(card.text || ''))) ? -2 : 0
        },
        {
            id: 'resonance', name: 'Resonanzkristall', cat: 'Aura', rarity: 'common', price: 95,
            text: 'Einmal pro Zug: Wenn du eine dauerhafte Fähigkeit spielst, ziehe eine Karte.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card || card.type !== 'Ability' || flag(s, 't:resonance')) return;
                if (!(card.ongoing || /(?:^|<p> )Ongoing:/i.test(card.text || ''))) return;
                setFlag(s, 't:resonance'); drawFor(s, 1, 1);
            }
        },
        {
            id: 'prism', name: 'Prisma der Verstärkung', cat: 'Aura', rarity: 'rare', price: 110,
            text: 'Deine Allies haben +1 Angriff, solange du eine dauerhafte Fähigkeit kontrollierst.',
            stat: (s, c, kind) => {
                if (kind !== 'atk' || !c || c.type !== 'Ally' || ctrlOf(s, c) !== 1) return 0;
                return (getPlayer(s, 1).ongoing || []).length ? 1 : 0;
            }
        },
        // ================================================================
        // Waffen / Rüstung
        // ================================================================
        {
            id: 'armsmaster', name: 'Waffenmeister', cat: 'Waffen', rarity: 'rare', price: 115,
            text: 'Waffen kosten (1) weniger und haben +1 Angriff.',
            cost: (s, p, card) => card.type === 'Weapon' ? -1 : 0,
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Weapon' && ctrlOf(s, c) === 1) ? 1 : 0
        },
        {
            id: 'bladedance', name: 'Klingentanz', cat: 'Waffen', rarity: 'rare', price: 125,
            text: 'Einmal pro Zug: Wenn dein Held mit einer Waffe zuschlägt, füge allen gegnerischen Allies 1 Schaden zu.',
            strike: (s, d) => {
                if (!d || d.pid !== 1 || flag(s, 't:bladedance')) return;
                setFlag(s, 't:bladedance');
                const targets = enemyAllies(s);
                for (const c of targets) q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: c.uid, amt: 1, dt: 'Melee' } });
            }
        },
        {
            id: 'duelist', name: 'Duellant', cat: 'Waffen', rarity: 'common', price: 95,
            text: 'Dein Held hat +2 Angriff, solange er keine Rüstung kontrolliert.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Hero' && ctrlOf(s, c) === 1 && getPlayer(s, 1).hero.armors.length === 0) ? 2 : 0
        },
        {
            id: 'ironhide', name: 'Eisenhaut', cat: 'Rüstung', rarity: 'common', price: 95,
            text: 'Rüstungen kosten (1) weniger und haben +1 Verteidigung.',
            cost: (s, p, card) => card.type === 'Armor' ? -1 : 0,
            stat: (s, c, kind) => (kind === 'def' && c && c.type === 'Armor' && ctrlOf(s, c) === 1) ? 1 : 0
        },
        {
            id: 'spiked', name: 'Stachelbewehrung', cat: 'Rüstung', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn ein befreundeter Ally Kampfschaden erleidet, füge dem Angreifer 2 Schaden zu.',
            damaged: (s, d) => {
                if (!d || d.tpid !== 1 || !d.combat || !d.src || d.amt <= 0 || flag(s, 't:spiked')) return;
                const t = findCharacter(s, d.tgt);
                if (!t || t.type !== 'Ally') return;
                setFlag(s, 't:spiked');
                q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: d.src, amt: 2, dt: 'Melee' } });
            }
        },
        // ================================================================
        // Tokens / Tod / Friedhof
        // ================================================================
        {
            id: 'hive', name: 'Bienenstock', cat: 'Tokens', rarity: 'rare', price: 115,
            text: 'Wenn ein Token ins Spiel kommt, erhält es +1/+1 und Ferocity.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                const c = findCharacter(s, uid);
                if (!c || !c.isToken) return;
                addTM(c, { k: 'atk', v: 1 }); addTM(c, { k: 'hp', v: 1 }); addTM(c, { k: 'ferocity' });
            }
        },
        {
            id: 'swarm', name: 'Schwarmruf', cat: 'Tokens', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn ein befreundeter Token stirbt, beschwöre eine 1/1 Schlange.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1 || !snap.isToken || flag(s, 't:swarm')) return;
                setFlag(s, 't:swarm');
                q(s, { op: 'call', k: 'E:rlmakeToken', a: { pid: 1, id: 9601 } });
            }
        },
        {
            id: 'gravelord', name: 'Grabesherr', cat: 'Tod', rarity: 'rare', price: 125,
            text: 'Wenn ein befreundeter Ally stirbt, erhalten deine Allies dauerhaft +1 Angriff.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1) return;
                if (!isAllyLike({ type: snap.type, isToken: snap.isToken })) return;
                buffSide(s, 1, 'atk', 1);
            }
        },
        {
            id: 'soultax', name: 'Seelenzoll', cat: 'Tod', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn ein gegnerischer Ally stirbt, ziehe eine Karte und heile 1 Schaden.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) === 1 || flag(s, 't:soultax')) return;
                if (!isAllyLike({ type: snap.type, isToken: snap.isToken })) return;
                setFlag(s, 't:soultax'); drawFor(s, 1, 1); healHeroFor(s, 1, 1);
            }
        },
        // ================================================================
        // Abwerfen / Ziehen / Zauber
        // ================================================================
        {
            id: 'waste', name: 'Verschwendung', cat: 'Abwerfen', rarity: 'common', price: 85,
            text: 'Wenn du eine Karte abwirfst, füge einem zufälligen gegnerischen Charakter 2 Schaden zu.',
            cardDiscarded: (s, d) => { if (d && d.pid === 1) q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 2, dt: 'Shadow' } }); }
        },
        {
            id: 'recycle', name: 'Wiederverwertung', cat: 'Abwerfen', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn du eine Karte abwirfst, ziehe eine Karte.',
            cardDiscarded: (s, d) => { if (!d || d.pid !== 1 || flag(s, 't:recycle')) return; setFlag(s, 't:recycle'); drawFor(s, 1, 1); }
        },
        {
            id: 'library', name: 'Wandernde Bibliothek', cat: 'Ziehen', rarity: 'common', price: 90,
            text: 'Einmal pro Zug: Wenn du deine zweite Karte in einem Zug ziehst, heile 2 Schaden von deinem Helden.',
            drew: (s, d) => {
                if (!d || d.pid !== 1) return;
                s.rl.draws = (s.rl.draws || 0) + 1;
                if (s.rl.draws === 2 && !flag(s, 't:library')) { setFlag(s, 't:library'); healHeroFor(s, 1, 2); }
            }
        },
        {
            id: 'insight', name: 'Erkenntnis', cat: 'Ziehen', rarity: 'rare', price: 110,
            text: 'Zu Beginn deines Zuges ziehe eine Karte. Beim Erhalt: Dein maximales Leben sinkt um 4.',
            startTurn: (s, p) => { if (p === 1) drawFor(s, 1, 1); },
            runAcquire: run => { run.maxHp = Math.max(10, run.maxHp - 4); run.hp = Math.min(run.hp, run.maxHp); }
        },
        {
            id: 'combo', name: 'Kombo-Meister', cat: 'Zauber', rarity: 'rare', price: 120,
            text: 'Die zweite Fähigkeit, die du in einem Zug spielst, kostet (2) weniger.',
            cost: (s, p, card) => (card.type === 'Ability' && (s.rl.spells || 0) === 1) ? -2 : 0
        },
        {
            id: 'echoes', name: 'Echo der Vergangenheit', cat: 'Zauber', rarity: 'common', price: 95,
            text: 'Einmal pro Zug: Wenn du eine Fähigkeit mit Kosten (2) oder weniger spielst, füge einem zufälligen Gegner 1 Schaden zu.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card || card.type !== 'Ability' || (card.cost || 0) > 2 || flag(s, 't:echoes')) return;
                setFlag(s, 't:echoes'); q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 1, dt: 'Arcane' } });
            }
        },
        {
            id: 'spellbook', name: 'Zauberbuch', cat: 'Zauber', rarity: 'common', price: 85,
            text: 'Zu Beginn deines Zuges: Wenn mindestens drei Fähigkeiten in deinem Friedhof liegen, ziehe eine Karte.',
            startTurn: (s, p) => {
                if (p !== 1) return;
                if (getPlayer(s, 1).graveyard.filter(c => c && c.type === 'Ability').length >= 3) drawFor(s, 1, 1);
            }
        },
        // ================================================================
        // Schadensarten
        // ================================================================
        {
            id: 'frostbite', name: 'Frostbiss', cat: 'Frost', rarity: 'rare', price: 110,
            text: 'Dein Frostschaden ist um 1 erhöht. Einmal pro Zug: Ein Ally, der Frostschaden erleidet, wird erschöpft.',
            dmgPre: (s, o) => {
                if (!dtHas(o, 'Frost') || o.amt <= 0 || !o.src) return;
                const src = findCharacter(s, o.src);
                if (src && ctrlOf(s, src) === 1) o.amt += 1;
            },
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !dtHas(d, 'Frost') || flag(s, 't:frostbite')) return;
                const t = findCharacter(s, d.tgt);
                if (t && t.type === 'Ally') { setFlag(s, 't:frostbite'); exhaust(s, t); }
            }
        },
        {
            id: 'toxic', name: 'Giftgrün', cat: 'Natur', rarity: 'common', price: 95,
            text: 'Dein Naturschaden ist um 1 erhöht. Einmal pro Zug: Wenn du Naturschaden zufügst, heile 1 Schaden von deinem Helden.',
            dmgPre: (s, o) => {
                if (!dtHas(o, 'Nature') || o.amt <= 0 || !o.src) return;
                const src = findCharacter(s, o.src);
                if (src && ctrlOf(s, src) === 1) o.amt += 1;
            },
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !dtHas(d, 'Nature') || !(d.amt > 0) || flag(s, 't:toxic')) return;
                setFlag(s, 't:toxic'); healHeroFor(s, 1, 1);
            }
        },
        {
            id: 'shadowlink', name: 'Schattenband', cat: 'Schatten', rarity: 'rare', price: 115,
            text: 'Einmal pro Zug: Wenn du Schattenschaden zufügst, heile bis zu 3 Schaden von deinem Helden.',
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !dtHas(d, 'Shadow') || !(d.amt > 0) || flag(s, 't:shadowlink')) return;
                setFlag(s, 't:shadowlink'); healHeroFor(s, 1, Math.min(3, d.amt));
            }
        },
        {
            id: 'holylight', name: 'Heiliges Licht', cat: 'Heilig', rarity: 'common', price: 95,
            text: 'Dein Heiligschaden ist um 1 erhöht. Einmal pro Zug: Wenn du Heiligschaden zufügst, heile 1 Schaden von deinem Helden.',
            dmgPre: (s, o) => {
                if (!dtHas(o, 'Holy') || o.amt <= 0 || !o.src) return;
                const src = findCharacter(s, o.src);
                if (src && ctrlOf(s, src) === 1) o.amt += 1;
            },
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !dtHas(d, 'Holy') || !(d.amt > 0) || flag(s, 't:holylight')) return;
                setFlag(s, 't:holylight'); healHeroFor(s, 1, 1);
            }
        },
        // ================================================================
        // Held / Rassen
        // ================================================================
        {
            id: 'idol', name: 'Götterbild', cat: 'Held', rarity: 'rare', price: 105,
            text: 'Einmal pro Zug: Wenn dein Held sich umdreht, heile 3 Schaden und ziehe eine Karte.',
            heroFlipped: (s, d) => {
                if (!d || d.pid !== 1 || flag(s, 't:idol')) return;
                setFlag(s, 't:idol'); healHeroFor(s, 1, 3); drawFor(s, 1, 1);
            }
        },
        {
            id: 'veteran', name: 'Veteran', cat: 'Held', rarity: 'rare', price: 110,
            text: 'Dein Held hat +1 Angriff für jede ausgerüstete Waffe oder Rüstung (maximal +3).',
            stat: (s, c, kind) => {
                if (kind !== 'atk' || !c || c.type !== 'Hero' || ctrlOf(s, c) !== 1) return 0;
                const h = getPlayer(s, 1).hero;
                return Math.min(3, h.weapons.length + h.armors.length);
            }
        },
        {
            id: 'tribal', name: 'Unity of the Races', cat: 'Rassen', rarity: 'rare', price: 160, costMin1: true,
            text: 'Ein Ally kostet (1) weniger, mindestens (1), wenn sich gerade kein anderer Ally seiner Rasse in deiner Gruppe befindet. Es zählen nur die zehn Fraktionsrassen.',
            cost: (s, p, card) => {
                if (card.type !== 'Ally') return 0;
                const r = RL_RACES.find(x => isRace(card, x)); if (!r) return 0;
                return friendlyAllies(s).some(a => isRace(a, r)) ? 0 : -1;
            }
        },
        {
            id: 'alliances', name: 'Bündnis der Rassen', cat: 'Rassen', rarity: 'common', price: 95,
            text: 'Wenn ein Ally einer Rasse ins Spiel kommt, die du bereits kontrollierst, erhält er +1/+1.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                const c = findCharacter(s, uid);
                if (!c || c.type !== 'Ally' || !c.race) return;
                const n = friendlyAllies(s).filter(a => a.uid !== c.uid && a.race === c.race).length;
                if (n > 0) { addTM(c, { k: 'atk', v: 1 }); addTM(c, { k: 'hp', v: 1 }); }
            }
        }
    ];
    // ---- Namen & Icons: Begriffe aus Vanilla / TBC / WotLK -----------------
    // ids bleiben stabil (Saves/Tests), nur Name, Icon und Text ändern sich.
    const ART_META = {
        bloodpact: ['Deep Wounds', 'Abilities/BloodRage.png', 'Dein Held hat +1 Angriff. Wenn er Schaden erleidet, ziehe 1 Karte (1x/Zug).'],
        overload_core: ['Arcane Potency', 'Spells/ArcanePotency.png', 'Die erste Fähigkeit pro Zug kostet (1) weniger. Jede Fähigkeit, die du spielst, fügt einem zufälligen gegnerischen Ally 1 Arkanschaden zu.'],
        beastbond: ['Animal Handler', 'Abilities/AnimalHandler.png', 'Der erste Ally pro Zug kommt mit +1/+1 ins Spiel.'],
        sanctuary: ['Guardian Spirit', 'Spells/GuardianSpirit.png', 'Ende deines Zuges: heile 2 und füge dem gegnerischen Helden 1 Heiligschaden zu. Einmal pro Kampf: Überlebe tödlichen Schaden mit 1 Leben.'],
        echo_sigil: ['Honor Among Thieves', 'Abilities/Readiness.png', 'Die erste Fähigkeit pro Zug kostet (1) weniger und kommt als Kopie auf die Hand.'],
        emberheart: ['Fiery Weapon', 'Spells/EnchantWeapon.png', 'Immer wenn du eine Waffe spielst oder eine deiner Waffen erschöpft wird, fügt dein Held einem zufälligen Feind 1 Feuerschaden zu.'],
        wardrum: ['Warsong Banner', 'Spells/WarsongBrutal.png'],
        gravecaller: ['Animate Dead', 'Spells/AnimateDead.png'],
        vampiric: ['Vampiric Embrace', 'Spells/ImprovedVampiricEmbrace.png', 'Schaden deines Helden heilt dich in gleicher Höhe.'],
        archive: ['Tome of Antonidas', 'Miscellaneous/Book_07.png'],
        ritual_circle: ['Dark Ritual', 'Spells/DarkRitual.png', 'Die dritte Karte pro Zug lässt dich 2 Karten ziehen.'],
        thorns: ['Eye for an Eye', 'Spells/EyeforanEye.png', 'Wenn dein Held Kampfschaden erleidet, füge dem Angreifer 2 Schaden zu.'],
        goldgier: ['Goblin Ledger', 'Trade/Certificate.png', 'Alle Preise beim Händler sind um 15 % niedriger. Ein zufälliger Trank beim Händler ist kostenlos. Der Händler bietet mindestens 2 seltene oder legendäre Artefakte und mindestens 3 seltene oder epische Karten an.'],
        phoenix: ['Phoenix Hatchling', 'Spells/Reincarnation.png', 'Einmal pro Kampf: Ein sterbender Ally kehrt auf die Hand zurück; die nächste Karte kostet (2) weniger.'],
        spellweaver: ['Clearcasting', 'Spells/FocusedMind.png', 'Die erste Fähigkeit pro Zug kostet (0).'],
        bloodmagic: ['Blood Tap', 'Spells/BloodTap.png'],
        bulwark: ['Bulwark of Azzinoth', 'Armour/Shield_Naxxramas_D_01.png'],
        titanheart: ['Heart of the Titans', 'Trade/Titansteel_red.png'],
        oracle: ['Atiesh', 'Weapons/Medivh.png', 'Zu Beginn deines Zuges: ziehe 1 Karte und erhalte 2 Gold.'],
        legion: ['Shadow Council', 'Spells/GatherShadows.png', 'Einmal pro Zug: Kommt ein befreundeter Ally ins Spiel, darfst du ihm +1 Angriff für jeden anderen Ally geben, den du kontrollierst.'],
        soulharvest: ['Soul Reaper', 'Spells/DeathCoil.png'],
        timewarp: ['Time Warp', 'Spells/TimeStop.png'],
        inferno: ['Cataclysm', 'Spells/MeteorStorm.png'],
        momentum: ['Mark of the Champion', 'Miscellaneous/AhnQirajTrinket_02.png'],
        warbanner: ['Arena Grand Master', 'Miscellaneous/Trophy_Argent.png', 'Die ersten beiden Allies mit Kosten (2) oder weniger, die du in einem Zug spielst, kosten (1) weniger.'],
        soulforge: ['Soulforge', 'Trade/AdamantiteFrame.png', 'Wenn du eine Fähigkeit spielst, erhält ein zufälliger Ally +1 Angriff.'],
        deathlord: ['Naxxramas', 'Spells/NightOfTheDead.png', 'Einmal pro Zug: Wenn ein Ally stirbt, beschwöre einen 3/3-Ghul.'],
        warlord: ['High Warlord', 'Weapons/PVP330_D_01.png'],
        atlas: ['Map of the Ancients', 'Miscellaneous/Map02.png'],
        double_edict: ['Argent Decree', 'Miscellaneous/Token_ArgentDawn2.png'],
        leyline: ['Netherstorm Ley Line', 'Places/Netherstorm_01.png'],
        claim: ["Settler's Charter", 'Trade/Parchment.png'],
        open_veins: ['Open Wounds', 'Abilities/InfectedWound.png', 'Deine Allies haben +1 Angriff pro offener Quest oder Location (max. +3).'],
        loc_compass: ["Cartographer's Compass", 'Miscellaneous/Map03.png'],
        oath_archive: ['Archive of the Titans', 'Miscellaneous/Book_03.png'],
        tithe: ['Argent Tithe', 'Trade/Gold_01.png'],
        frontier: ['Borean Tundra', 'Places/BoreanTundra_03.png'],
        resource_pyre: ['Pyre of the Fallen', 'Miscellaneous/Cauldron_Fire.png'],
        warpath: ['Rallying Cry', 'Abilities/RallyingCry.png'],
        bloodrush: ['Blood Bath', 'Abilities/BloodBath.png'],
        frenzy: ['Frothing Berserker', 'Abilities/Enrage.png'],
        veil: ["Elune's Grace", 'Spells/ElunesGrace.png'],
        phantom: ['Displacement', 'Abilities/Displacement.png'],
        mirror_dance: ['Prismatic Cloak', 'Spells/PrismaticCloak.png'],
        bastion: ['Bastion of Defense', 'Abilities/ShieldGuard.png'],
        shieldwall: ['Shield Mastery', 'Abilities/ShieldMastery.png'],
        guardianangel: ['Guardian Ward', 'Spells/GuardianWard.png', 'Einmal pro Zug: Ein Protector-Ally, der Kampfschaden erleidet, fügt dem Angreifer 1 Schaden zu.'],
        nightveil: ['Shadow Dance', 'Abilities/ShadowDance.png'],
        assassin: ['Opportunity', 'Abilities/Assassinate.png'],
        smoke: ['Smoke Bomb', 'Miscellaneous/Bomb_03.png'],
        aegis: ['Spell Warding', 'Spells/SpellWarding.png'],
        ghostwalk: ['Spectral Sight', 'Spells/SpectralSight.png'],
        sniper: ['Sniper Training', 'Abilities/SniperTraining.png'],
        quiver: ['Ancient Sinew Wrapped Lamina', 'Miscellaneous/Quiver_03.png'],
        warbringer: ['Heroic Leap', 'Abilities/HeroicLeap.png'],
        charge: ['Bull Rush', 'Abilities/BullRush.png'],
        spring: ['Living Seed', 'Spells/Rejuvenation.png'],
        martyrium: ['Spirit Link', 'Spells/SpiritLink.png'],
        bloodbloom: ['Bloodboil', 'Spells/BloodBoil.png'],
        plague: ['Creeping Plague', 'Spells/CreepingPlague.png'],
        wither: ['Torment of the Weak', 'Abilities/TormentOfTheWeak.png'],
        eternalflame: ['Eternal Flame', 'Spells/Immolation.png'],
        auraweaver: ['Aura Mastery', 'Spells/AuraMastery.png'],
        resonance: ['Ephemeral Power', 'Miscellaneous/AhnQirajTrinket_03.png'],
        prism: ['Prismstone', 'Trade/ShardPrismaticLarge.png'],
        armsmaster: ['Sword Specialization', 'Abilities/WeaponMastery.png'],
        bladedance: ['Blade Dance', 'Abilities/Bladestorm.png'],
        duelist: ["Gladiator's Resolve", 'Abilities/FuriousResolve.png'],
        ironhide: ['Ironbark', 'Spells/SkinofEarth.png'],
        spiked: ['Razor Gauntlets', 'Abilities/Razorscale.png'],
        hive: ['Silithid Carapace', 'Abilities/Silithid.png'],
        swarm: ['Locust Swarm', 'Spells/InsectSwarm.png'],
        gravelord: ['Scourgelord', 'Spells/UnholyPresence.png'],
        soultax: ['Soul Leech', 'Spells/SoulLeech.png'],
        waste: ['Ashes to Ashes', 'Spells/AshesToAshes.png'],
        recycle: ['Salvage', 'Trade/Disenchant.png'],
        library: ['Kirin Tor Library', 'Miscellaneous/Book_10.png'],
        insight: ['Student of the Mind', 'Abilities/StudentOfTheMind.png'],
        combo: ['Focused Mind', 'Abilities/HotStreak.png'],
        echoes: ['Echo of Medivh', 'Spells/CrystalBall.png'],
        spellbook: ['Tome of the Kirin Tor', 'Miscellaneous/Book_12.png'],
        frostbite: ["Winter's Chill", 'Abilities/ChilledToTheBone.png'],
        toxic: ['Venomous Totem', 'Abilities/PotentVenom.png'],
        shadowlink: ['Shadow Pact', 'Spells/ShadowPact.png'],
        holylight: ['Holy Guidance', 'Spells/HolyGuidance.png'],
        idol: ['Libram of Hope', 'Miscellaneous/LibramofHope.png'],
        veteran: ["Warchief's Blessing", 'Spells/WarsongFocus.png'],
        tribal: ['Unity of the Races', 'Spells/StrengthOfEarthTotem02.png'],
        alliances: ['Bonds of Azeroth', 'Spells/ChampionsBond.png']
    };
    R.ARTIFACTS.forEach(a => {
        const m = ART_META[a.id]; if (!m) return;
        a.name = m[0]; a.icon = m[1]; if (m[2]) a.text = m[2];
    });

    // ---- Neue Artefakte: Gold, Rassen und Klassen ---------------------------
    function newArtifact(id, name, icon, cat, rarity, price, effectId, acts) {
        const e = R.EFFECTS[effectId];
        const a = { ...e, id, name, icon, cat, rarity, price, text: e.text, fx: [effectId] };
        if (acts) a.acts = acts;
        return a;
    }
    R.ARTIFACTS.push(
        newArtifact('troll_atk', 'Troll Berserking', 'Abilities/Berserk.png', 'Rassen', 'rare', 115, 'troll_atk'),
        newArtifact('orc_berserk', 'Orcish Fury', 'Spells/BloodPresence.png', 'Rassen', 'rare', 120, 'orc_berserk'),
        newArtifact('draenei_inspire', 'Gift of the Naaru', 'Weapons/draenei_03.png', 'Rassen', 'rare', 125, 'draenei_inspire'),
        newArtifact('undead_cost', 'Forsaken Pact', 'Spells/PortalUnderCity.png', 'Rassen', 'rare', 115, 'undead_cost'),
        newArtifact('human_hp', 'Stormwind Diplomacy', 'Miscellaneous/AhnQirajTrinket_04.png', 'Rassen', 'common', 95, 'human_hp'),
        newArtifact('dwarf_protector', 'Ironforge Stoneform', 'Places/Ironforge.png', 'Rassen', 'rare', 125, 'dwarf_protector'),
        newArtifact('nightelf_elusive', 'Elune\'s Veil', 'Trade/Nightseye_01.png', 'Rassen', 'rare', 120, 'nightelf_elusive'),
        newArtifact('bloodelf_ping', 'Silvermoon Silence', 'Spells/ManaTap.png', 'Rassen', 'common', 100, 'bloodelf_ping'),
        newArtifact('tauren_atk', 'Mulgore Endurance', 'Spells/AncestralGuardian.png', 'Rassen', 'rare', 115, 'tauren_atk'),
        newArtifact('gnome_draw', 'Gnomish Engineering', 'Miscellaneous/EngGizmos_01.png', 'Rassen', 'rare', 120, 'gnome_draw'),
        newArtifact('warrior_atk', 'Improved Charge', 'Abilities/Bloodsurge.png', 'Klassen', 'rare', 120, 'warrior_atk'),
        newArtifact('mage_hp', 'Improved Frost Nova', 'Spells/ArcaneResilience.png', 'Klassen', 'common', 95, 'mage_hp'),
        newArtifact('hunter_cost', 'Lethal Shots', 'Abilities/Pathfinding.png', 'Klassen', 'rare', 120, 'hunter_cost'),
        newArtifact('priest_heal', 'Inspiration', 'Spells/BlessedRecovery.png', 'Klassen', 'rare', 115, 'priest_heal'),
        newArtifact('rogue_stealth', 'Cheap Shot', 'Abilities/MasterOfSubtlety.png', 'Klassen', 'rare', 125, 'rogue_stealth'),
        newArtifact('shaman_ferocity', 'Improved Earth Shield', 'Spells/ElementalOath.png', 'Klassen', 'rare', 125, 'shaman_ferocity'),
        newArtifact('paladin_protector', 'Divine Guardian', 'Spells/AuraOfLight.png', 'Klassen', 'rare', 125, 'paladin_protector'),
        newArtifact('warlock_draw', 'Drain Life', 'Spells/DemonicTactics.png', 'Klassen', 'rare', 120, 'warlock_draw'),
        newArtifact('druid_hp', 'Nurturing Instinct', 'Abilities/NaturalPerfection.png', 'Klassen', 'common', 95, 'druid_hp'),
        newArtifact('dk_atk', 'Unholy Blight', 'Spells/Rune.png', 'Klassen', 'rare', 120, 'dk_atk'),
        newArtifact('gold_start', 'Buried Treasure', 'Miscellaneous/Coin_05.png', 'Ökonomie', 'common', 75, 'gold_start'),
        newArtifact('gold_shop', 'Cartel Ledger', 'Trade/GoblinBoomBox_01.png', 'Ökonomie', 'rare', 130, 'gold_shop'),
        newArtifact('gold_resource', 'Mithril Deposit', 'Trade/Mithril_01.png', 'Ökonomie', 'common', 95, 'gold_resource'),
        newArtifact('gold_attack', 'Bloodsail Booty', 'Miscellaneous/Coin_07.png', 'Ökonomie', 'rare', 110, 'gold_attack'),
        newArtifact('gold_death', 'Scourge Bounty', 'Miscellaneous/Bone_Skull_02.png', 'Ökonomie', 'common', 100, 'gold_death'),
        newArtifact('gold_weapon', 'Trade Prince', 'Trade/Papyrus.png', 'Ökonomie', 'rare', 115, 'gold_weapon'),
        newArtifact('pet_slot', 'Stable Master', 'Abilities/BeastTaming.png', 'Pets', 'rare', 120, 'pet_slot'),
        newArtifact('pet_bond', 'Beast Mastery', 'Abilities/BeastMastery.png', 'Pets', 'rare', 115, 'pet_bond'),
        newArtifact('pet_call', 'Call Pet', 'Abilities/BeastCall.png', 'Pets', 'common', 95, 'pet_call'),
        newArtifact('totem_cost', 'Totemic Focus', 'Spells/Elemental_Totem.png', 'Totems', 'rare', 115, 'totem_cost'),
        newArtifact('totem_slot', 'Totemic Mastery', 'Miscellaneous/TotemofRage.png', 'Totems', 'rare', 125, 'totem_slot'),
        newArtifact('aura_slot', 'Improved Devotion Aura', 'Spells/DEVOTIONAURA.png', 'Auren', 'rare', 120, 'aura_slot'),
        newArtifact('seal_slot', 'Seal Twisting', 'Abilities/SEAL.png', 'Siegel', 'rare', 120, 'seal_slot'),
        newArtifact('demon_bond', 'Demonic Empowerment', 'Abilities/DemonicEmpowerment.png', 'Dämonen', 'rare', 115, 'demon_bond'),
        newArtifact('demon_cost', 'Fel Domination', 'Spells/SummonFelGuard.png', 'Dämonen', 'rare', 115, 'demon_cost'),
        newArtifact('form_draw', 'Master Shapeshifter', 'Abilities/MasterShapeshifter.png', 'Formen', 'rare', 115, 'form_draw')
    );
    // ---- Artefakte: Kette, Zonen, Erschöpfen, Rüstung (Namen aus Vanilla / TBC / WotLK) ----
    const myHero = s => s.p1.hero;
    const isMine = (s, uid) => { const c = uid && findCharacter(s, uid); return !!(c && ctrlOf(s, c) === 1); };
    const dtList = dt => Array.isArray(dt) ? dt : (dt ? [dt] : []);
    const isFinisher = c => !!c && /Finishing Move/.test(c.text || '');
    const isCombo = c => !!c && (c.subtypes || []).indexOf('Combo') >= 0;
    R.ARTIFACTS.push(
        {
            id: 'art_counter', name: 'Improved Counterspell', icon: 'Spells/Silence.png', cat: 'Kette', rarity: 'common', price: 85,
            text: 'Instants, die du im Zug des Gegners spielst, kosten (1) weniger.',
            cost: (s, p, card) => (card.instant && s.activePlayer === 2) ? -1 : 0
        },
        {
            id: 'art_vigil', name: 'Shield Specialization', icon: 'Abilities/Vigilance.png', cat: 'Rüstung', rarity: 'common', price: 95,
            text: 'Einmal pro Zug: Wenn eine deiner Rüstungen Schaden verhindert, ziehe 1 Karte.',
            armorPrevented: (s, d) => { if (!d || d.pid !== 1 || flag(s, 't:vigil')) return; setFlag(s, 't:vigil'); drawFor(s, 1, 1); }
        },
        {
            id: 'art_ironwall', name: 'Improved Shield Block', icon: 'Abilities/ShieldWall.png', cat: 'Rüstung', rarity: 'rare', price: 120,
            text: 'Deine Rüstungen haben +1 DEF. Einmal pro Zug: Wenn eine deiner Rüstungen Schaden verhindert, mache sie bereit.',
            stat: (s, c, kind) => (kind === 'def' && c && c.type === 'Armor' && ctrlOf(s, c) === 1) ? 1 : 0,
            armorPrevented: (s, d) => { if (!d || d.pid !== 1 || flag(s, 't:ironwall')) return; setFlag(s, 't:ironwall'); q(s, { op: 'call', k: 'E:rlReady', a: { uid: d.uid } }); }
        },
        {
            id: 'art_swordboard', name: 'Sword and Board', icon: 'Abilities/SwordandBoard.png', cat: 'Rüstung', rarity: 'rare', price: 115,
            text: 'Einmal pro Zug: Wenn eine deiner Rüstungen Schaden verhindert, hat dein Held in diesem Zug +2 ATK.',
            armorPrevented: (s, d) => { if (!d || d.pid !== 1 || flag(s, 't:swordboard')) return; setFlag(s, 't:swordboard'); addTM(myHero(s), { k: 'atk', v: 2, turn: s.turn }); }
        },
        {
            id: 'art_knell', name: 'Wailing Souls', icon: 'Spells/DeathScream.png', cat: 'Friedhof', rarity: 'rare', price: 125,
            text: 'Death Rattle deiner Karten löst zweimal aus.'
        },
        {
            id: 'art_combo', name: 'Relentless Strikes', icon: 'Abilities/Eviscerate.png', cat: 'Kombo', rarity: 'rare', price: 115,
            text: 'Einmal pro Zug: Wenn du einen Finishing Move spielst, erhalte eine zufällige Combo-Fähigkeit deiner Klasse auf die Hand.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !isFinisher(card) || flag(s, 't:combo')) return;
                const pl = getPlayer(s, 1); if (pl.hand.length >= 10) return;
                const pool = R.poolFor(pl.className, pl.faction, s.rl.act || 1).filter(isCombo);
                if (!pool.length) return;
                setFlag(s, 't:combo'); const c = makeCardInst(R.pick(pool).id, false, 1); pl.hand.push(c);
                L(s, tr`✦ Relentless Strikes: ${c.name} kommt auf die Hand.`, '', 1);
            }
        },
        {
            id: 'art_void', name: 'Void Star Talisman', icon: 'Trade/VoidSphere.png', cat: 'Entfernt', rarity: 'legendary', price: 175,
            text: 'Wenn eine deiner Karten aus dem Spiel entfernt wird: Erhalte eine zufällige Fähigkeit deiner Klasse auf die Hand. Sie kostet (1) weniger. Höchstens 3 pro Zug.',
            removedFromGame: (s, d) => {
                if (d.pid !== 1 || (s.rl.f['t:void'] || 0) >= 3) return;
                s.rl.f['t:void'] = (s.rl.f['t:void'] || 0) + 1;
                const p = getPlayer(s, 1); if (p.hand.length >= 10) return;
                const pool = R.poolFor(p.className, p.faction, s.rl.act || 1).filter(c => c.type === 'Ability' && (c.allowedClasses || []).indexOf(p.className) >= 0);
                if (!pool.length) return;
                const c = makeCardInst(R.pick(pool).id, false, 1); c.rlCostDown = 1; p.hand.push(c);
                L(s, tr`✦ Void Star Talisman: ${c.name} kommt auf die Hand.`, '', 1);
            }
        },
        {
            id: 'art_soulfrag', name: 'Soul Fragment', icon: 'Trade/DustSoul.png', cat: 'Entfernt', rarity: 'common', price: 90,
            text: 'Wenn eine Karte eines beliebigen Spielers aus dem Spiel entfernt wird: Verhindere die nächsten 2 Schaden, die deinem Helden in diesem Zug zugefügt würden (höchstens 3-mal pro Zug).',
            removedFromGame: (s) => { if ((s.rl.f['t:sfrag'] || 0) >= 3) return; s.rl.f['t:sfrag'] = (s.rl.f['t:sfrag'] || 0) + 1; addPrevent(s, 2); }
        },
        {
            id: 'art_shatter', name: 'Shatter', icon: 'Abilities/DeepFreeze.png', cat: 'Erschöpfen', rarity: 'rare', price: 120,
            text: 'Erschöpfte gegnerische Charaktere erleiden 1 zusätzlichen Schaden aus deinen Quellen. Einmal pro Zug: Wenn ein erschöpfter gegnerischer Ally zerstört wird, ziehe 1 Karte.',
            dmgPre: (s, o) => { const t = findCharacter(s, o.tgt); if (o.amt > 0 && t && t.exhausted && ctrlOf(s, t) === 2 && isMine(s, o.src)) o.amt += 1; },
            died: (s, snap) => { if (!snap || snap.wasCtrl !== 2 || !snap.exhausted || !isAllyLike(snap) || flag(s, 't:shatter')) return; setFlag(s, 't:shatter'); drawFor(s, 1, 1); }
        },
        {
            id: 'art_flurry', name: 'Flurry', icon: 'Abilities/EndlessRage.png', cat: 'Bereitmachen', rarity: 'rare', price: 115,
            text: 'Wenn ein befreundeter Charakter außerhalb deines Ready-Steps bereitgemacht wird, erhält er bis Zugende +2 ATK (einmal pro Charakter und Zug).',
            readied: (s, d) => {
                const c = d && findCharacter(s, d.uid);
                if (!c || ctrlOf(s, c) !== 1 || s.rl.rsTurn !== s.turn || c.rlFlurry === s.turn || !(c.type === 'Ally' || c.type === 'Hero')) return;
                c.rlFlurry = s.turn; addTM(c, { k: 'atk', v: 2, turn: s.turn });
            }
        },
        {
            id: 'art_hoj', name: 'Hand of Justice', icon: 'Spells/FistOfJustice.png', cat: 'Waffen', rarity: 'rare', price: 125,
            text: 'Einmal pro Zug: Wenn dein Held angegriffen und dabei mit einer Waffe zugeschlagen hat, mache ihn nach dem Kampf bereit. Die Waffe bleibt erschöpft.',
            strike: (s, d) => { if (d && d.pid === 1) s.rl.struck = s.turn; },
            combatEnd: (s, d) => {
                if (!d || d.att !== myHero(s).uid || s.rl.struck !== s.turn || flag(s, 't:hoj')) return;
                setFlag(s, 't:hoj'); q(s, { op: 'call', k: 'E:rlReady', a: { uid: d.att } });
            }
        },
        {
            id: 'art_potency', name: 'Combat Potency', icon: 'Abilities/DualWieldSpecialization.png', cat: 'Waffen', rarity: 'common', price: 95,
            text: 'Wenn du in einem Zug mit einer zweiten, anderen Waffe zuschlägst, hat sie in diesem Zug +2 ATK.',
            strike: (s, d) => {
                if (!d || d.pid !== 1) return;
                const list = s.rl.strikes || (s.rl.strikes = []);
                if (list.length && list.indexOf(d.weapon) < 0) { const w = findCharacter(s, d.weapon); if (w) addTM(w, { k: 'atk', v: 2, turn: s.turn }); }
                if (list.indexOf(d.weapon) < 0) list.push(d.weapon);
            }
        },
        {
            id: 'art_throwing', name: 'Throwing Specialization', icon: 'Abilities/ThrowingSpecialization.png', cat: 'Waffen', rarity: 'rare', price: 130,
            text: 'Deine Waffen haben Thrown: Beim Zuschlagen hat dein Held Long-Range, am Ende des Zuges kommt die Waffe auf deine Hand zurück.',
            entersPlay: (s, d) => { const w = d && findCharacter(s, d.uid); if (w && w.type === 'Weapon' && d.pid === 1) addTM(w, { k: 'thrown' }); },
            battleStart: s => { for (const w of getPlayer(s, 1).hero.weapons) addTM(w, { k: 'thrown' }); }
        },
        {
            id: 'art_static', name: 'Static Shock', icon: 'Spells/StaticShock.png', cat: 'Überladung', rarity: 'rare', price: 115,
            text: 'Für jede Ressource, die Überladung erschöpft, fügt dein Held einem zufälligen Gegner 1 Naturschaden zu.'
        },
        {
            id: 'art_citrine', name: 'Mana Citrine', icon: 'Spells/ConjureManaJewel.png', cat: 'Kette', rarity: 'common', price: 95,
            text: 'Einmal pro Zug: Wenn du im Zug des Gegners eine Karte spielst, mache danach eine deiner erschöpften Ressourcen bereit.',
            cardPlayed: (s, p) => { if (p !== 1 || s.activePlayer !== 2 || flag(s, 't:citrine')) return; setFlag(s, 't:citrine'); q(s, { op: 'call', k: 'E:rlReadyRes', a: { pid: 1 } }); }
        },
        {
            id: 'art_totems', name: 'Restorative Totems', icon: 'Miscellaneous/TotemofLife.png', cat: 'Totems', rarity: 'rare', price: 110,
            text: 'Deine Totems haben +2 Gesundheit und Protector. Wenn eines deiner Totems zerstört wird, ziehe 1 Karte.',
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && c.isTotem) { addTM(c, { k: 'hp', v: 2 }); addTM(c, { k: 'protector' }); } },
            died: (s, snap) => { if (snap && snap.wasCtrl === 1 && (snap.isTotem || snap.totem)) drawFor(s, 1, 1); }
        },
        {
            id: 'art_contagion', name: 'Contagion', icon: 'Spells/Contagion.png', cat: 'Anhänge', rarity: 'rare', price: 115,
            text: 'Gegnerische Charaktere mit einem deiner Anhänge erleiden 1 zusätzlichen Schaden aus deinen Quellen. Einmal pro Zug: Wenn du eine Karte an einen gegnerischen Charakter anhängst, ziehe 1 Karte.',
            dmgPre: (s, o) => {
                if (!(o.amt > 0) || !isMine(s, o.src)) return;
                const t = findCharacter(s, o.tgt); if (!t || ctrlOf(s, t) !== 2) return;
                if (getPlayer(s, 1).ongoing.some(c => c.attachedTo === t.uid)) o.amt += 1;
            },
            entersPlay: (s, d) => {
                if (!d || d.pid !== 1 || flag(s, 't:contagion')) return;
                const c = getPlayer(s, 1).ongoing.find(x => x.uid === d.uid); const h = c && c.attachedTo && findCharacter(s, c.attachedTo);
                if (h && ctrlOf(s, h) === 2) { setFlag(s, 't:contagion'); drawFor(s, 1, 1); }
            }
        },
        {
            id: 'art_worms', name: 'Bloodworms', icon: 'Abilities/Worm.png', cat: 'Tod', rarity: 'common', price: 95,
            text: 'Wenn ein befreundeter Ally stirbt, fügt dein Held dem gegnerischen Helden 1 Schattenschaden zu.',
            died: (s, snap) => { if (snap && snap.wasCtrl === 1 && isAllyLike(snap)) q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: 1, amt: 1, dt: 'Shadow' } }); }
        },
        {
            id: 'art_ghouls', name: 'Master of Ghouls', icon: 'Abilities/GhoulFrenzy.png', cat: 'Friedhof', rarity: 'rare', price: 120,
            text: 'Zu Beginn deines Zuges: Wenn 4 oder mehr Allies in deinem Friedhof liegen, entferne einen davon aus dem Spiel und bringe einen 3/3-Ghul ins Spiel.',
            startTurn: (s, pid) => {
                if (pid !== 1) return;
                const p = getPlayer(s, 1); const list = p.graveyard.filter(c => c.type === 'Ally' && !c.isToken);
                if (list.length < 4) return;
                const c = list[0]; p.graveyard.splice(p.graveyard.indexOf(c), 1); p.removed.push(c);
                q(s, { op: 'call', k: 'E:rlmakeToken', a: { pid: 1, id: 11501 } });
                L(s, tr`☠ Master of Ghouls: ${c.name} erhebt sich als Ghul.`, '', 1);
            }
        },
        {
            id: 'art_drums', name: 'Drums of Battle', icon: 'Miscellaneous/Drum_04.png', cat: 'Tokens', rarity: 'rare', price: 120,
            text: 'Einmal pro Zug: Wenn in diesem Zug dein dritter Ally ins Spiel kommt (Tokens zählen mit), haben alle deine Allies bis Zugende Ferocity und +1 ATK.',
            allyEnters: (s, p, uid) => {
                if (p !== 1) return;
                s.rl.alliesIn = (s.rl.alliesIn || 0) + 1;
                if (s.rl.alliesIn !== 3 || flag(s, 't:drums')) return;
                setFlag(s, 't:drums'); buffSide(s, 1, 'atk', 1, true); buffSide(s, 1, 'ferocity', undefined, true);
            }
        },
        {
            id: 'art_orb', name: 'Orb of Divination', icon: 'Miscellaneous/Orb_02.png', cat: 'Deck', rarity: 'common', price: 85,
            text: 'Zu Beginn deines Zuges: Sieh dir die oberste Karte deines Decks an. Du darfst sie unter dein Deck legen.',
            startTurn: (s, pid) => {
                if (pid !== 1) return;
                const p = getPlayer(s, 1); if (!p.deck.length) return;
                const top = CARDS[p.deck[p.deck.length - 1]];
                yesNo(s, 1, 'Orb of Divination: ' + (top ? top.name : '?') + ' unter das Deck legen?', 'Orb of Divination', 'E:rlOrb', { pid: 1 }, false);
            }
        },
        {
            id: 'art_bloodcraze', name: 'Blood Craze', icon: 'Abilities/BloodFrenzy.png', cat: 'Blut', rarity: 'rare', price: 115,
            text: 'Wenn du deinem Helden selbst Schaden zufügst (z. B. durch Blut-Aufwertungen oder Blood Tap), erhält dein Held für diesen Kampf +1 ATK.',
            damaged: (s, d) => { const h = myHero(s); if (d && d.amt > 0 && d.tgt === h.uid && d.src === h.uid) addTM(h, { k: 'atk', v: 1 }); }
        },
        {
            id: 'art_necropolis', name: 'Will of the Necropolis', icon: 'Miscellaneous/Bone_Skull_01.png', cat: 'Blut', rarity: 'rare', price: 120,
            text: 'Solange dein Held 10 oder weniger Leben hat: Deine Karten kosten (1) weniger und dein Held hat +2 ATK.',
            cost: (s) => R.lowLife(s) ? -1 : 0,
            stat: (s, c, kind) => (kind === 'atk' && c && c.uid === myHero(s).uid && R.lowLife(s)) ? 2 : 0
        },
        {
            id: 'art_devast', name: 'Elemental Devastation', icon: 'Spells/ELEMENTALDEVASTATION.png', cat: 'Schadensarten', rarity: 'rare', price: 115,
            text: 'Einmal pro Zug: Sobald du in einem Zug Schaden von 3 verschiedenen Schadensarten zugefügt hast, ziehe 2 Karten und heile 2.',
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !(d.amt > 0) || flag(s, 't:devast')) return;
                const list = s.rl.dts || (s.rl.dts = []);
                for (const t of [...dtList(d.dt), ...dtList(d.dt2)]) if (list.indexOf(t) < 0) list.push(t);
                if (list.length >= 3) { setFlag(s, 't:devast'); drawFor(s, 1, 2); healHeroFor(s, 1, 2); }
            }
        },
        {
            id: 'art_soulstone', name: 'Major Soulstone', icon: 'Spells/SoulGem.png', cat: 'Held', rarity: 'rare', price: 125,
            text: 'Einmal pro Kampf: Wenn dein Held umgedreht wird, wird er zu Beginn deines nächsten Zuges wieder aufgedeckt. Seine Flip-Kraft kann erneut genutzt werden.',
            heroFlipped: (s, d) => { if (d && d.pid === 1 && !flag(s, 'b:soulstone')) { setFlag(s, 'b:soulstone'); s.rl.unflip = true; } },
            startTurn: (s, pid) => { if (pid === 1 && s.rl.unflip) { s.rl.unflip = false; myHero(s).flipped = false; L(s, tr`✦ Major Soulstone: ${myHero(s).name} wird wieder aufgedeckt.`, '', 1); } }
        },
        {
            id: 'art_soulwell', name: 'Soulwell', icon: 'Miscellaneous/Bag_Soulbag.png', cat: 'Tod', rarity: 'rare', price: 110,
            text: 'Wenn ein befreundeter Ally stirbt, erhält der Soulwell 1 Seele (bleibt im Run). Ab 15 Seelen: einmalig +5 maximales Leben, und jeder Kampf beginnt mit einem 3/3-Ghul.',
            died: (s, snap) => { if (snap && snap.wasCtrl === 1 && isAllyLike(snap)) s.rl.souls = (s.rl.souls || 0) + 1; },
            battleStart: s => { if ((s.rl.souls || 0) >= 15) makeToken(s, 11501, 1); },
            runWin: (run, rl) => {
                if (rl && typeof rl.souls === 'number') run.souls = rl.souls;
                if ((run.souls || 0) >= 15 && !run.soulwellDone) { run.soulwellDone = true; run.maxHp += 5; run.hp += 5; }
            }
        },
        {
            id: 'art_valor', name: 'Tome of Valor', icon: 'Miscellaneous/Book_05.png', cat: 'Run', rarity: 'rare', price: 110,
            text: 'Wenn du einen Kampf in einem Zug gewinnst, in dem du 3 oder mehr Karten gespielt hast: Werte eine zufällige Karte deines Decks auf.',
            runWin: (run, rl) => { if (rl && rl.activePl === 1 && (rl.plays || 0) >= 3) R.upgradeRandomEntry(run); }
        },
        // ---- Verstärker, Zähler und Ketten (11/2026): Effekte, die andere Effekte verändern, mit Deckel je Zug/Kampf
        {
            id: 'art_echoskull', name: "Skull of Gul'dan", icon: 'Miscellaneous/Bone_ElfSkull_01.png', cat: 'Aufwertungen', rarity: 'rare', price: 160,
            text: 'Aufwertungen mit „Beim Ins-Spiel-Kommen“ oder „Wenn diese Karte stirbt“ lösen zweimal aus.'
            // wirkt in R.afterEnter und R.cardEvt ('died'); verdoppelt nur einmal (kein zweites Artefakt dieser Art)
        },
        {
            id: 'art_adrenaline', name: 'Burning Adrenaline', icon: 'Spells/FelHellfire.png', cat: 'Erschöpfen', rarity: 'rare', price: 160,
            text: 'Wenn einer deiner Allies, eine deiner Waffen oder Rüstungen erschöpft wird, fügt dein Held einem zufälligen Gegner 1 Feuerschaden zu (höchstens 4-mal pro Zug).',
            exhausted: (s, d) => {
                if (!d || d.pid !== 1) return;
                const p = getPlayer(s, 1);
                if (!p.allies.some(x => x.uid === d.uid) && !p.hero.weapons.some(x => x.uid === d.uid) && !p.hero.armors.some(x => x.uid === d.uid)) return;
                if (!s.rl.adr || s.rl.adr.t !== s.turn) s.rl.adr = { t: s.turn, n: 0 };
                if (s.rl.adr.n >= 4) return;
                s.rl.adr.n++; q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 1, dt: 'Fire' } });
            }
        },
        {
            id: 'art_horn', name: 'Horn of Winter', icon: 'Miscellaneous/Horn_02.png', cat: 'Erschöpfen', rarity: 'common', price: 110,
            text: 'Zählt jede deiner Karten, die außerhalb deines Ready-Steps bereitgemacht wird. Jedes dritte Mal: ziehe 1 Karte.',
            readied: (s, d) => {
                const c = d && findCharacter(s, d.uid);
                if (!c || ctrlOf(s, c) !== 1 || s.rl.rsTurn !== s.turn) return;             // Ready-Step (vor dem Zugbeginn) zählt nicht
                s.rl.horn = (s.rl.horn || 0) + 1;
                if (s.rl.horn % 3 === 0) { drawFor(s, 1, 1); L(s, tr`✦ Horn of Winter: ziehe 1 Karte.`, '', 1); }
            }
        },
        {
            id: 'art_unity', name: 'The Ashen Verdict', icon: 'Miscellaneous/Token_ArgentDawn3.png', cat: 'Rassen', rarity: 'rare', price: 160,
            text: 'Dein Held hat +1 ATK für jede verschiedene Rasse unter deinen Allies (höchstens +4).',
            stat: (s, c, kind) => {
                if (kind !== 'atk' || !c || c.uid !== myHero(s).uid) return 0;
                return Math.min(4, new Set(friendlyAllies(s).map(a => a.race).filter(Boolean)).size);
            }
        },
        {
            id: 'art_callwild', name: 'Call of the Wild', icon: 'Abilities/HunterVsWild.png', cat: 'Pets', rarity: 'rare', price: 160,
            text: 'Du kannst beliebig viele Pets kontrollieren. Deine Pets haben +1/+1 für jedes andere Pet, das du kontrollierst (höchstens +3/+3).',
            tagLimit: (s, t) => t === 'Pet' ? 20 : 0,
            stat: (s, c, kind) => {
                if ((kind !== 'atk' && kind !== 'hp') || !c || c.type !== 'Ally' || ctrlOf(s, c) !== 1 || !isPetCard(c)) return 0;
                return Math.min(3, friendlyAllies(s).filter(a => a.uid !== c.uid && isPetCard(a)).length);
            }
        },
        {
            id: 'art_hourglass', name: 'Hourglass Sand', icon: 'Spells/BorrowedTime.png', cat: 'Ziehen', rarity: 'common', price: 110,
            text: 'Hast du in deinem Zug höchstens 1 Karte gespielt, ziehst du zu Beginn deines nächsten Zuges 1 zusätzliche Karte.',
            endTurn: (s, p) => { if (p === 1) s.rl.hgNext = (s.rl.plays || 0) <= 1; },
            startTurn: (s, pid) => { if (pid === 1 && s.rl.hgNext) { s.rl.hgNext = false; drawFor(s, 1, 1); L(s, tr`✦ Hourglass Sand: ziehe 1 zusätzliche Karte.`, '', 1); } }
        },
        {
            id: 'art_edward', name: 'Hand of Edward the Odd', icon: 'Miscellaneous/Desecrated_LeatherGlove.png', cat: 'Zauber', rarity: 'common', price: 110,
            text: 'Wenn du eine Ongoing-Fähigkeit spielst: Eine zufällige andere Karte auf deiner Hand kostet in diesem Zug (2) weniger.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card || card.type !== 'Ability' || !isOngoing(card)) return;
                const h = getPlayer(s, 1).hand.filter(c => c.uid !== card.uid && c.type !== 'Quest' && c.type !== 'Location');
                if (!h.length) return;
                const c = R.pick(h); c.rlTurnDown = { t: s.turn, v: 2 };
                L(s, tr`✦ Hand of Edward the Odd: ${c.name} kostet in diesem Zug (2) weniger.`, '', 1);
            }
        },
        {
            id: 'art_darkpact', name: 'Dark Pact', icon: 'Spells/DeathPact.png', cat: 'Blut', rarity: 'common', price: 110,
            text: 'Einmal pro Zug: Wenn deine eigenen Karten deinem Helden Schaden zufügen, heilt er danach dieselbe Menge.',
            damaged: (s, d) => {
                const h = myHero(s);
                if (!d || !(d.amt > 0) || d.tgt !== h.uid || d.spid !== 1 || flag(s, 't:darkpact')) return;
                setFlag(s, 't:darkpact'); healHeroFor(s, 1, d.amt);
            }
        },
        {
            id: 'art_pendulum', name: 'Pendulum of Doom', icon: 'Miscellaneous/Gear_02.png', cat: 'Run', rarity: 'common', price: 110,
            text: 'Zählt jede Karte, die du spielst, auch über Kämpfe hinweg. Jede zehnte: ziehe 2 Karten und mache bis zu 2 deiner Ressourcen bereit.',
            cardPlayed: (s, p) => {
                if (p !== 1) return;
                const c = s.rl.ctr || (s.rl.ctr = {}); c.pend = (c.pend || 0) + 1;
                if (c.pend % 10) return;
                drawFor(s, 1, 2);
                let k = 0; for (const r of getPlayer(s, 1).resources) { if (k >= 2) break; if (r.exhausted) { r.exhausted = false; k++; } }
                L(s, tr`✦ Pendulum of Doom: die ${c.pend}. Karte – ziehe 2, ${k} Ressourcen bereit.`, '', 1);
            }
        },
        {
            id: 'art_executioner', name: 'Executioner', icon: 'Abilities/StayofExecution.png', cat: 'Run', rarity: 'rare', price: 160,
            text: 'Wenn einer deiner Allies oder dein Held einen gegnerischen Ally zerstört, erhält er für den Rest des Runs +1 ATK (höchstens +3; gilt für alle Karten mit diesem Namen).',
            dmg: (s, d) => {
                if (!d || !d.fatal || d.tpid !== 2) return;
                const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Ally') return;
                const c = d.src && findCharacter(s, d.src);
                if (!c || ctrlOf(s, c) !== 1 || c.isToken || (c.type !== 'Ally' && c.type !== 'Hero')) return;
                const key = c.type === 'Hero' ? 'x:hero' : 'x:' + c.id, m = s.rl.cardAtk || (s.rl.cardAtk = {});
                if ((m[key] || 0) >= 3) return;
                m[key] = (m[key] || 0) + 1; addTM(c, { k: 'atk', v: 1 });
                L(s, tr`✦ Executioner: ${c.name} erhält für den Run +1 ATK (jetzt +${m[key]}).`, '', 1);
            },
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); const v = c && !c.isToken && (s.rl.cardAtk || {})['x:' + c.id]; if (v) addTM(c, { k: 'atk', v }); },
            battleStart: s => { const v = (s.rl.cardAtk || {})['x:hero']; if (v) addTM(myHero(s), { k: 'atk', v }); }
        },
        {
            id: 'art_bos', name: 'Blessing of Sanctuary', icon: 'Spells/GreaterBlessingofSanctuary.png', cat: 'Schutz', rarity: 'common', price: 110,
            text: 'Wenn einer deiner Allies als Protector einen Angriff abfängt, heilt dein Held 2 Schaden (höchstens 2-mal pro Zug).',
            protects: (s, d) => {
                if (!d || d.pid !== 1) return;
                if (!s.rl.bos || s.rl.bos.t !== s.turn) s.rl.bos = { t: s.turn, n: 0 };
                if (s.rl.bos.n >= 2) return;
                s.rl.bos.n++; healHeroFor(s, 1, 2);
            }
        },
        {
            id: 'art_bluedragon', name: 'Darkmoon Card: Blue Dragon', icon: 'Miscellaneous/AhnQirajTrinket_05.png', cat: 'Hand', rarity: 'common', price: 110,
            text: 'Ende deines Zuges: Dein Held heilt 1 Schaden je 2 Karten auf deiner Hand (höchstens 3).',
            endTurn: (s, p) => { if (p !== 1) return; const n = Math.min(3, Math.floor(getPlayer(s, 1).hand.length / 2)); if (n > 0) healHeroFor(s, 1, n); }
        },
        {
            id: 'art_diamond', name: 'Insightful Earthstorm Diamond', icon: 'Miscellaneous/Gem_Diamond_02.png', cat: 'Hand', rarity: 'rare', price: 160,
            text: 'Wenn deine Hand in deinem Zug leer wird, ziehe 1 Karte (höchstens 3-mal pro Zug).',
            handLeft: (s, d) => { if (d && d.pid === 1 && s.activePlayer === 1) q(s, { op: 'call', k: 'E:rlEmptyHand', a: {} }); }
        }
    );
    // ---- Boss-Artefakte (Nutzer, 29.11.2026): nach jedem Boss (außer dem letzten) eine Wahl aus 2 spezifischen und 1 universellen.
    // Sie werden nie im Shop oder als Elite-Beute angeboten (eigene Liste, nicht in R.ARTIFACTS).
    // "Lege X Schaden auf deinen Helden" ist kein zugefügter Schaden (putDamage, CR 405.3): keine Quelle, nicht verhinderbar.
    const BOSS = { cat: 'Boss', rarity: 'legendary', price: 0, boss: true };
    const putHero = (s, n, src) => {
        if (!(n > 0)) return; putDamage(s, s.p1.hero, n);
        L(s, tr`✦ ${src}: ${n} Schaden auf deinen Helden gelegt.`, '', 1);
    };
    const runHp = d => run => { run.maxHp = Math.max(10, run.maxHp + d); run.hp = Math.min(run.hp + Math.max(0, d), run.maxHp); };
    const extraRes = (s, n) => { const p = getPlayer(s, 1); for (let i = 0; i < n && p.deck.length; i++) p.resources.push({ card: makeCardInst(p.deck.pop(), false, 1), faceUp: false, exhausted: false }); };
    const dealsDmgText = cd => /\bdeals?\b[^.]*\bdamage\b/i.test((cd && cd.text) || '');
    // "genau einem Ziel": Fähigkeiten ohne Mehrfach-/Flächenwirkung im Text
    const multiText = cd => /\beach\b|\ball\b|\bevery\b|\bsplit\b|\bdivided\b|\bup to (two|three|four|\d)\b|\b(two|three|four|\d) (other )?target/i.test((cd && cd.text) || '');
    R.BOSS_ARTIFACTS = [
        // ---- spezifisch (bossKind 'spec')
        { ...BOSS, bossKind: 'spec', id: 'boss_banner', name: 'Banner of the Regiment', icon: 'Abilities/RallyingCry.png',
            text: 'Deine Verbündeten haben +1/+1. Nachteil: Du kannst höchstens 4 Verbündete gleichzeitig kontrollieren (Tokens aus Effekten kommen trotzdem ins Spiel).',
            stat: (s, c, kind) => ((kind === 'atk' || kind === 'hp') && c && c.type === 'Ally' && ctrlOf(s, c) === 1) ? 1 : 0,
            maxAllies: 4 },
        { ...BOSS, bossKind: 'spec', id: 'boss_horn', name: 'Horn of the Warchief', icon: 'Miscellaneous/Horn_02.png',
            text: 'Deine Verbündeten kosten (1) weniger. Nachteil: Am Ende deines Zuges: Lege 1 Schaden auf deinen Helden für jeden Verbündeten, den du in diesem Zug gespielt hast.',
            cost: (s, pid, card) => isAllyCard(card) ? -1 : 0,
            cardPlayed: (s, p, card) => { if (p === 1 && s.activePlayer === 1 && isAllyCard(card)) turnCount(s, 't:horn', 1); },
            endTurn: (s, p) => { if (p === 1) putHero(s, turnCount(s, 't:horn'), 'Horn of the Warchief'); } },
        { ...BOSS, bossKind: 'spec', id: 'boss_tome', name: 'Tome of Brilliance', icon: 'Miscellaneous/Book_07.png',
            text: 'Einmal pro Zug: Wenn du eine Fähigkeit spielst, darfst du eine Karte ziehen. Tust du das, lege 1 Schaden auf deinen Helden.',
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card || card.type !== 'Ability' || flag(s, 't:btome')) return;
                setFlag(s, 't:btome'); yesNo(s, 1, tr('Tome of Brilliance: Eine Karte ziehen und 1 Schaden auf deinen Helden legen?'), 'Tome of Brilliance', 'E:rlBTomeYes', {}, true);
            } },
        { ...BOSS, bossKind: 'spec', id: 'boss_crystal', name: 'Focusing Crystal', icon: 'Spells/CrystalBall.png',
            text: 'Einmal pro Zug: Wenn eine deiner Fähigkeiten genau einem Ziel Schaden zufügt, ist dieser Schaden um 2 erhöht. Nachteil: Deine Fähigkeiten, die keinen Schaden zufügen, kosten (1) mehr.',
            cost: (s, pid, card) => (card && card.type === 'Ability' && !dealsDmgText(CARDS[card.id] || card)) ? 1 : 0,
            dmgPre: (s, o) => {
                const rc = s.resolvingCard; if (!rc || rc.pl !== 1 || !(o.amt > 0) || o.combat || flag(s, 't:crystal')) return;
                const cd = CARDS[rc.id]; if (!cd || cd.type !== 'Ability' || multiText(cd)) return;
                setFlag(s, 't:crystal'); o.amt += 2;
            } },
        { ...BOSS, bossKind: 'spec', id: 'boss_whetstone', name: "Blademaster's Whetstone", icon: 'Weapons/PVP320_C_01.png',
            text: 'Deine Waffen haben +2 Angriff. Nachteil: Die Zuschlagkosten deiner Waffen sind um (1) erhöht.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Weapon' && ctrlOf(s, c) === 1) ? 2 : 0,
            strikeMod: () => 1 },
        { ...BOSS, bossKind: 'spec', id: 'boss_plating', name: 'Forged Plating', icon: 'Armour/Shield_Naxxramas_D_01.png',
            text: 'Deine Rüstungen haben +1 Verteidigung. Einmal pro Zug: Wenn du eine Rüstung oder einen Verbündeten mit Protector spielst, darfst du eine Karte ziehen. Nachteil: Jede Rüstung nach der ersten, die du in einem Kampf spielst, kostet (1) mehr.',
            stat: (s, c, kind) => (kind === 'def' && c && c.type === 'Armor' && ctrlOf(s, c) === 1) ? 1 : 0,
            cost: (s, pid, card) => (card && card.type === 'Armor' && (s.rl.plates || 0) >= 1) ? 1 : 0,
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card) return;
                if (card.type === 'Armor') s.rl.plates = (s.rl.plates || 0) + 1;
                if ((card.type === 'Armor' || (isAllyCard(card) && cardKw(CARDS[card.id] || card, 'protector'))) && !flag(s, 't:plating')) {
                    setFlag(s, 't:plating'); yesNo(s, 1, tr('Forged Plating: Eine Karte ziehen?'), 'Forged Plating', 'E:rlDrawYes', { pid: 1 }, true);
                }
            } },
        { ...BOSS, bossKind: 'spec', id: 'boss_chalice', name: 'Chalice of Light', icon: 'Spells/AuraOfLight.png',
            text: 'Wenn eine deiner Karten heilt, heilt sie 1 zusätzlich, und ein zufälliger Gegner erleidet 1 Heiligschaden. Nachteil: Dein Held hat 8 Gesundheit weniger.',
            healExtra: 1,
            healed: (s, d) => { if (d && d.hpid === 1 && d.amt > 0) pingEnemy(s, 1, 'Holy'); },
            runAcquire: runHp(-8) },
        { ...BOSS, bossKind: 'spec', id: 'boss_vial', name: 'Vial of Lifeblood', icon: 'Spells/BloodPresence.png',
            text: 'Einmal pro Zug: Wenn einer deiner Charaktere Kampfschaden zufügt, heile 2 Schaden von deinem Helden. Nachteil: Dein Held hat 6 Gesundheit weniger.',
            damaged: (s, d) => { if (!d || d.spid !== 1 || !d.combat || !(d.amt > 0) || flag(s, 't:vial')) return; setFlag(s, 't:vial'); healHeroFor(s, 1, 2); },
            runAcquire: runHp(-6) },
        { ...BOSS, bossKind: 'spec', id: 'boss_fountain', name: 'Fountain of Mana', icon: 'Spells/ManaTap.png',
            text: 'Zu Beginn deines Zuges: Du darfst die oberste Karte deines Decks als zusätzliche Ressource legen. Nachteil: Am Ende deines Zuges: Lege 1 Schaden auf deinen Helden für jede Ressource, die du noch bereit hast.',
            startTurn: (s, pid) => { if (pid === 1 && getPlayer(s, 1).deck.length) yesNo(s, 1, tr('Fountain of Mana: Die oberste Karte deines Decks als zusätzliche Ressource legen?'), 'Fountain of Mana', 'E:rlFountainYes', {}, true); },
            endTurn: (s, p) => { if (p === 1) putHero(s, getPlayer(s, 1).resources.filter(r => !r.exhausted).length, 'Fountain of Mana'); } },
        { ...BOSS, bossKind: 'spec', id: 'boss_hoard', name: 'Hoard of the Dragonflight', icon: 'Miscellaneous/Bag_03.png',
            text: 'Du beginnst jeden Kampf mit 2 zusätzlichen Ressourcen. Nachteil: Du beginnst jeden Kampf mit 2 Karten weniger auf der Hand. Dein Held hat 10 Gesundheit weniger.',
            battleStart: s => {
                const p = getPlayer(s, 1);
                for (let i = 0; i < 2 && p.hand.length; i++) { const c = p.hand.splice(R.rnd(p.hand.length), 1)[0]; p.deck.push(deckId(c)); }
                shuffleInPlace(p); extraRes(s, 2);
            },
            runAcquire: runHp(-10) },
        { ...BOSS, bossKind: 'spec', id: 'boss_serpent', name: 'Serpent-Coil Braid', icon: 'Abilities/SerpentSwiftness.png',
            text: 'Zu Beginn deines Zuges: Du darfst eine zusätzliche Karte ziehen. Nachteil: Am Ende deines Zuges: Lege 1 Schaden auf deinen Helden für jede Karte über 3 auf deiner Hand.',
            startTurn: (s, pid) => { if (pid === 1) yesNo(s, 1, tr('Serpent-Coil Braid: Eine zusätzliche Karte ziehen?'), 'Serpent-Coil Braid', 'E:rlDrawYes', { pid: 1 }, true); },
            endTurn: (s, p) => { if (p === 1) putHero(s, getPlayer(s, 1).hand.length - 3, 'Serpent-Coil Braid'); } },
        { ...BOSS, bossKind: 'spec', id: 'boss_scroll', name: 'Scroll of Insight', icon: 'Miscellaneous/Book_12.png',
            text: 'Wenn du deine dritte Karte in einem Zug spielst, darfst du 2 Karten ziehen. Nachteil: Spielst du in deinem Zug weniger als 2 Karten, zieht der Gegner eine Karte.',
            cardPlayed: (s, p) => { if (p === 1 && s.rl.plays === 3) yesNo(s, 1, tr('Scroll of Insight: 2 Karten ziehen?'), 'Scroll of Insight', 'E:rlDraw2Yes', {}, true); },
            endTurn: (s, p) => { if (p === 1 && (s.rl.plays || 0) < 2) { drawCards(s, getPlayer(s, 2), 1); L(s, tr`✦ Scroll of Insight: Der Gegner zieht eine Karte.`, '', 1); } } },
        { ...BOSS, bossKind: 'spec', id: 'boss_bloodfury', name: 'Blood Fury', icon: 'Spells/BloodLust.png',
            text: 'Deine Verbündeten haben Assault 2. Nachteil: Am Ende deines Zuges: Lege 1 Schaden auf deinen Helden für jeden deiner Verbündeten, der in diesem Zug angegriffen hat.',
            assault: (s, c) => (c && c.type === 'Ally' && ctrlOf(s, c) === 1) ? 2 : 0,
            attacks: (s, d) => {
                if (!d || d.apid !== 1 || s.activePlayer !== 1) return; const c = findCharacter(s, d.att); if (!c || c.type !== 'Ally') return;
                const m = s.rl.bfAtt && s.rl.bfAtt.t === s.turn ? s.rl.bfAtt : (s.rl.bfAtt = { t: s.turn, u: [] });
                if (m.u.indexOf(c.uid) < 0) m.u.push(c.uid);
            },
            endTurn: (s, p) => { if (p === 1 && s.rl.bfAtt && s.rl.bfAtt.t === s.turn) putHero(s, s.rl.bfAtt.u.length, 'Blood Fury'); } },
        { ...BOSS, bossKind: 'spec', id: 'boss_headhunter', name: "Headhunter's Totem", icon: 'Miscellaneous/Bone_Skull_02.png',
            text: 'Einmal pro Zug: Wenn einer deiner Charaktere dem gegnerischen Helden Kampfschaden zufügt, darfst du eine Karte ziehen. Nachteil: Ab deinem 8. Zug: Zu Beginn deines Zuges lege 2 Schaden auf deinen Helden.',
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !d.combat || !(d.amt > 0) || d.tgt !== s.p2.hero.uid || flag(s, 't:headh')) return;
                setFlag(s, 't:headh'); yesNo(s, 1, tr("Headhunter's Totem: Eine Karte ziehen?"), "Headhunter's Totem", 'E:rlDrawYes', { pid: 1 }, true);
            },
            startTurn: (s, pid) => { if (pid !== 1) return; s.rl.ownT = (s.rl.ownT || 1) + 1; if (s.rl.ownT >= 8) putHero(s, 2, "Headhunter's Totem"); } },
        // ---- universell (bossKind 'uni')
        { ...BOSS, bossKind: 'uni', id: 'boss_cloak', name: 'Cloak of Fortitude', icon: 'Spells/SkinofEarth.png',
            text: 'Dein Held hat +6 Gesundheit.', runAcquire: runHp(6) },
        { ...BOSS, bossKind: 'uni', id: 'boss_purse', name: 'Goblin Coin Purse', icon: 'Trade/Gold_01.png',
            text: 'Beim Erhalt: 100 Gold. Nach jedem gewonnenen Kampf erhältst du 15 Gold.',
            runAcquire: run => { run.gold += 100; }, runWin: run => { run.gold += 15; } },
        { ...BOSS, bossKind: 'uni', id: 'boss_hearth', name: 'Hearthstone', icon: 'Spells/PortalUnderCity.png',
            text: 'Einmal pro Kampf, nur in deinem Zug: Du darfst bis zu 3 Handkarten unter dein Deck legen und entsprechend viele Karten ziehen.',
            use: { label: 'Einsetzen', can: s => !flag(s, 'b:hearth') && getPlayer(s, 1).hand.length > 0,
                go: s => { setFlag(s, 'b:hearth'); EK.rlHearthAsk(s, { n: 0 }); return true; } } },
        { ...BOSS, bossKind: 'uni', id: 'boss_managem', name: 'Ancient Mana Gem', icon: 'Spells/ArcanePotency.png',
            text: 'Du beginnst jeden Kampf mit 1 zusätzlichen Ressource. Dein Held hat 6 Gesundheit weniger.',
            battleStart: s => extraRes(s, 1), runAcquire: runHp(-6) },
        { ...BOSS, bossKind: 'uni', id: 'boss_satchel', name: "Lorekeeper's Satchel", icon: 'Miscellaneous/Bag_10.png',
            text: 'Du beginnst jeden Kampf mit 1 zusätzlichen Karte auf der Hand.',
            battleStart: s => drawCards(s, getPlayer(s, 1), 1) },
        { ...BOSS, bossKind: 'uni', id: 'boss_ward', name: 'Ward of the Earthmother', icon: 'Spells/AncestralGuardian.png',
            text: 'Einmal pro Kampf: Würde deinem Helden tödlicher Schaden zugefügt, verhindere ihn, und heile 5 Schaden von deinem Helden.',
            dmgPre: (s, o) => {
                const h = s.p1.hero; if (o.tgt !== h.uid || !(o.amt > 0) || o.unprev || flag(s, 'b:ward')) return;
                if (o.amt < hpOf(s, h) - (h.damage || 0)) return;
                setFlag(s, 'b:ward'); o.amt = 0; L(s, tr`✦ Ward of the Earthmother verhindert den tödlichen Schaden.`, '', 1); healHeroFor(s, 1, 5);
            } },
        { ...BOSS, bossKind: 'uni', id: 'boss_eye', name: "Collector's Eye", icon: 'Trade/Nightseye_01.png',
            text: 'Kartenbelohnungen zeigen dir 1 Karte mehr zur Auswahl. Diese ist mindestens Uncommon, nach einem Bosskampf sind alle Karten unabhängig von diesem Artefakt rar oder episch.', rewardExtra: 1 }
    ];
    EK.rlBTomeYes = (s, a, v) => { if (!v) return; drawCards(s, getPlayer(s, 1), 1); putHero(s, 1, 'Tome of Brilliance'); };
    EK.rlDraw2Yes = (s, a, v) => { if (v) drawCards(s, getPlayer(s, 1), 2); };
    EK.rlFountainYes = (s, a, v) => { if (!v) return; extraRes(s, 1); L(s, tr`✦ Fountain of Mana: Die oberste Karte deines Decks wird eine Ressource.`, '', 1); };
    // Hearthstone: nacheinander bis zu 3 Handkarten unter das Deck, dann so viele ziehen
    EK.rlHearthAsk = (s, a) => {
        const p = getPlayer(s, 1), n = a.n || 0;
        if (n >= 3 || !p.hand.length) return EK.rlHearthPick(s, { n }, '__done');
        ask(s, { pid: 1, prompt: n ? tr`Hearthstone: Noch eine Karte unter dein Deck legen? (${n} von 3)` : tr('Hearthstone: Welche Karte legst du unter dein Deck?'), src: 'Hearthstone',
            opts: [{ label: n ? tr('Fertig') : tr('Nicht nutzen'), v: '__done', ai: 0 }].concat(p.hand.map(c => ({ label: c.name, v: c.uid, ai: -(c.cost || 0) }))), k: 'E:rlHearthPick', a: { n } });
    };
    EK.rlHearthPick = (s, a, v) => {
        const p = getPlayer(s, 1), n = a.n || 0;
        if (v === '__done') {
            if (!n) { if (s.rl && s.rl.f) delete s.rl.f['b:hearth']; return; }       // nichts getauscht: später im Kampf noch einsetzbar
            drawCards(s, p, n); L(s, tr`✦ Hearthstone: ${n} Karte(n) getauscht.`, '', 1); return;
        }
        const i = p.hand.findIndex(c => c.uid === v); if (i < 0) return;
        const c = p.hand.splice(i, 1)[0]; p.deck.unshift(deckId(c));
        EK.rlHearthAsk(s, { n: n + 1 });
    };
    // Noch zu verhindernder Schaden an deinem Helden in diesem Zug (Anzeige im Kampf-HUD)
    R.preventOf = s => pes(s, 1, 'rlGuard').filter(m => !m.used).reduce((n, m) => n + (m.v || 0), 0);
    R.lowLife = s => { const h = s.p1.hero; return hpOf(s, h) - (h.damage || 0) <= 10; };
    R.drTimes = (s, pid) => (pid === 1 && hasArt(s, 'art_knell')) ? 2 : 1;
    // Eine zufällige, noch nicht aufgewertete Karte des Run-Decks aufwerten (Tome of Valor)
    R.upgradeRandomEntry = function (run) {
        const list = (run.deck || []).filter(e => !e.upgradedFrom && CARDS[e.id] && ['Ally', 'Ability', 'Weapon', 'Armor', 'Item'].indexOf(CARDS[e.id].type) >= 0);
        if (!list.length) return null;
        const e = R.pick(list), base = e.id, up = R.upgraded(base, R.randomUpId(CARDS[base]));
        if (up === base) return null;
        e.id = up; e.upgradedFrom = base;
        return e;
    };

    // ---------------------------------------------------------------- Tränke
    // Verbrauchsgegenstände: höchstens R.POTION_SLOTS im Run, im Kampf in deinem Zug benutzbar (wenn du am Zug bist
    // und nichts auf der Kette liegt), danach verbraucht. Wirkungen in der Kartensprache des Originals.
    R.POTION_SLOTS = 3;
    const potRes = (s, n) => { let k = 0; for (const r of getPlayer(s, 1).resources) { if (k >= n) break; if (r.exhausted) { r.exhausted = false; k++; } } return k; };
    R.POTIONS = [
        { id: 'pot_mana', name: 'Major Mana Potion', icon: 'Trade/71_potion_potion.png', price: 45,
          text: 'Mache bis zu 2 deiner erschöpften Ressourcen bereit.', use: s => potRes(s, 2) > 0 },
        { id: 'pot_heal', name: 'Super Healing Potion', icon: 'Trade/50_potion_potion.png', price: 40,
          text: 'Dein Held heilt 8 Schaden von sich.', use: s => { const h = s.p1.hero; if (!(h.damage > 0)) return false; heal(s, h.uid, h.uid, 8); return true; } },
        { id: 'pot_giants', name: 'Elixir of the Giants', icon: 'Trade/39_potion_potion.png', price: 45,
          text: 'Dein Held hat in diesem Zug +3 ATK.', use: s => { addTM(s.p1.hero, { k: 'atk', v: 3, turn: s.turn }); return true; } },
        { id: 'pot_swift', name: 'Swiftness Potion', icon: 'Trade/59_potion_potion.png', price: 50,
          text: 'Deine Allies haben in diesem Zug Ferocity.', use: s => { const l = getPlayer(s, 1).allies; if (!l.length) return false; for (const c of l) addTM(c, { k: 'ferocity', turn: s.turn }); return true; } },
        { id: 'pot_wisdom', name: 'Elixir of Wisdom', icon: 'Trade/18_potion_potion.png', price: 50,
          text: 'Ziehe 2 Karten.', use: s => { drawCards(s, getPlayer(s, 1), 2); return true; } },
        { id: 'pot_free', name: 'Free Action Potion', icon: 'Trade/06_potion_potion.png', price: 55,
          text: 'Mache deinen Helden und alle deine Waffen bereit.', use: s => { const h = s.p1.hero; if (!h.exhausted && !h.weapons.some(w => w.exhausted)) return false; readyCard(s, h); h.weapons.forEach(w => readyCard(s, w)); return true; } },
        { id: 'pot_frostoil', name: 'Frost Oil', icon: 'Trade/72_potion_potion.png', price: 45,
          text: 'Erschöpfe bis zu 2 zufällige gegnerische Allies.', use: s => { const l = R.shuffle(getPlayer(s, 2).allies.filter(c => !c.exhausted)).slice(0, 2); if (!l.length) return false; l.forEach(c => exhaust(s, c)); return true; } },
        { id: 'pot_fire', name: 'Oil of Immolation', icon: 'Miscellaneous/FirePotion.png', price: 55,
          text: 'Dein Held fügt jedem gegnerischen Ally 2 Feuerschaden zu.', use: s => { const l = getPlayer(s, 2).allies.slice(); if (!l.length) return false; l.forEach(c => dealDamage(s, { src: s.p1.hero.uid, tgt: c.uid, amt: 2, dt: 'Fire', ability: true })); return true; } },
        { id: 'pot_shadow', name: 'Shadow Oil', icon: 'Trade/66_potion_potion.png', price: 45,
          text: 'Dein Held fügt dem gegnerischen Helden 4 Schattenschaden zu.', use: s => { dealDamage(s, { src: s.p1.hero.uid, tgt: s.p2.hero.uid, amt: 4, dt: 'Shadow', ability: true }); return true; } },
        { id: 'pot_rejuv', name: 'Major Rejuvenation Potion', icon: 'Trade/22_potion_potion.png', price: 45,
          text: 'Dein Held heilt 4 Schaden von sich. Ziehe 1 Karte.', use: s => { const h = s.p1.hero; if (h.damage > 0) heal(s, h.uid, h.uid, 4); drawCards(s, getPlayer(s, 1), 1); return true; } }
    ];
    R.potById = id => R.POTIONS.find(p => p.id === id) || null;
    R.randomPotion = () => R.pick(R.POTIONS).id;
    // Kann ein Trank jetzt benutzt werden? Nur in deinem Zug, ohne offene Entscheidung und mit leerer Kette.
    R.canUsePotion = s => !!(s && s.rl && !s.gameOver && s.activePlayer === 1 && !s.pending && !(s.chain && s.chain.length) && !s.battle);
    // Wirkung ausführen; true = verbraucht. Der Aufrufer verarbeitet danach die Warteschlange (process) und zeichnet neu.
    R.usePotion = function (s, id) {
        const p = R.potById(id); if (!p || !R.canUsePotion(s)) return false;
        let ok = false; try { ok = !!p.use(s); } catch (e) { ok = false; }
        if (ok) L(s, tr`🧪 ${p.name}: ${tr(p.text)}`, '', 1);
        return ok;
    };

    // ---------------------------------------------------------------- Elite-Eigenschaften
    // Elites spielen ein stärkeres Themen-Deck und haben eine dauerhafte Eigenschaft (wie ein Ongoing-Effekt
    // ihres Helden). Sie gilt nur für den Gegner (Spieler 2) und steht vor dem Kampf in der Meldung.
    const enemyAlly = (s, c) => !!c && c.type === 'Ally' && ctrlOf(s, c) === 2;
    // Nutzerwunsch: Die bisherigen Zufalls-Eigenschaften (Commanding Presence, Fortitude, Unholy Aura, Blood Pact,
    // Ritual of Doom) sind entfernt – künftig bekommt jede Elite ihre eigene Eigenschaft. Die Liste ist vorerst leer;
    // neue Einträge: { id, name, text, stat?(s, c, kind), died?(s, snap), startRes? } und im Gegner (enemyFor) per `trait: id` setzen.
    R.ELITE_TRAITS = [
        // Veteran des Regiments: "Deine Verbündeten haben Berserker." = Berserking (Glossar: +1 ATK für jeden Schaden darauf), nur für die Verbündeten des Gegners.
        // Ergänzt (Nutzer 08.12.2026, vorher bei Schlächter): "am Spielbeginn lege Titan's Grip ins Spiel. Diese Karte kann das Spiel nicht verlassen"
        // (neue Karte, nicht aus dem Deck; tm rlNoLeave).
        { id: 'el_berserker', name: 'Berserker', text: 'Die Verbündeten des Gegners haben Berserking (+1 ATK für jeden Schaden darauf). Zu Beginn des Kampfes legt der Gegner Titan\'s Grip ins Spiel; diese Karte kann das Spiel nicht verlassen.',
          stat: (s, c, kind) => (kind === 'atk' && enemyAlly(s, c)) ? (c.damage || 0) : 0,
          battleStart: s => { if (!CARDS[5124]) return; const c = makeCardInst(5124, false, 2); c.owner = 2; c.joinedTurn = s.turn; c.exhausted = false; addTM(c, { k: 'rlNoLeave' }); getPlayer(s, 2).ongoing.push(c); } },
        // Hauptmann der Leibwache: "Zu Beginn deines Zuges lege einen Orgrimmar Grunts in deine Gruppe." Jeden Zug einer, ohne Obergrenze (Nutzerwunsch).
        { id: 'el_grunts', name: 'Grunt-Nachschub', text: 'Zu Beginn seines Zuges legt der Gegner einen Orgrimmar Grunts in seine Gruppe.',
          startOfTurn: (s, d) => { if (d && d.pid === 2) q(s, { op: 'call', k: 'E:rlGrunt', a: {} }); } },
        // Boss Akt 1 (Hauptmann): "Solange der Hauptmann mindestens zwei Verbündete kontrolliert, erhalten alle seine Verbündeten +1 ATK und +1 Gesundheit."
        { id: 'el_closedranks', name: 'Geschlossene Reihen', text: 'Solange der Hauptmann mindestens zwei Verbündete kontrolliert, haben alle seine Verbündeten +1 ATK und +1 Gesundheit.',
          stat: (s, c, kind) => ((kind === 'atk' || kind === 'hp') && enemyAlly(s, c) && getPlayer(s, 2).allies.length >= 2) ? 1 : 0 },
        // Meister der Teufelsmagie: "Wenn ein Verbündeter von dir stirbt, legt der Gegner einen Imp in seine Gruppe." Seit 08.12.2026 ein Felhunter Demon (offizieller Token, Ryno) statt des Imps. Nur Verluste des Spielers zählen,
        // damit der Gegner sich durch eigene Opfer nichts erschleichen kann (Nutzerwunsch); Felhunter des Gegners lösen nichts aus.
        // Nutzer 27.12.2026: zu stark – nur noch, wenn der Verbündete mehr Schaden hatte, als er Leben hat (nicht bei 0, sondern bei −X Leben);
        // Zerstören, Opfern und genau tödlicher Schaden geben keinen Felhunter. Leben beim Verlassen: Schnappschuss hpNow (cardfx33.js)
        { id: 'el_soulharvest', name: 'Seelenernte', text: 'Wenn ein Verbündeter von dir durch mehr Schaden stirbt, als er Leben hat, legt der Gegner einen Felhunter Demon in seine Gruppe.',
          died: (s, snap) => { if (!snap || snap.wasCtrl !== 1 || !isAllyLike(snap) || !((snap.damage || 0) > (snap.hpNow !== undefined ? snap.hpNow : snap.hpBase || 0))) return; q(s, { op: 'call', k: 'E:rlImp', a: {} }); } },
        // Orkische Patrouille (S01, Nutzer 07.12.2026): "Am Beginn des Kampfes lege Fortifying Shout aus deiner Sammlung in deine Gruppe.
        // Am Beginn deines Zuges, liegt kein Shout in deiner Gruppe, musst du einen Shout aus deinem Friedhof kostenlos ausspielen."
        // Shout = Fähigkeit mit Untertyp Shout; Ausspielen = normal über die Kette (Antworten möglich), nur ohne Kosten.
        { id: 'el_shoutdrill', name: 'Schlachtruf-Drill', text: 'Zu Beginn des Kampfes legt der Gegner Fortifying Shout in seine Gruppe. Liegt zu Beginn seines Zuges kein Shout in seiner Gruppe, muss er einen Shout aus seinem Friedhof kostenlos ausspielen.',
          battleStart: s => { if (!CARDS[10085]) return; const c = makeCardInst(10085, false, 2); c.owner = 2; c.joinedTurn = s.turn; c.exhausted = false; getPlayer(s, 2).ongoing.push(c); },
          startOfTurn: (s, d) => { if (d && d.pid === 2) q(s, { op: 'call', k: 'E:rlShoutDrill', a: {} }); } },
        // Deserteur (S01, Nutzer 07.12.2026): "Liegen 2 oder weniger Verbündete in deiner Gruppe, kosten Verbündete für dich (1) weniger.
        // Spielst du einen Verbündeten aus und es ist min. der dritte in deiner Gruppe, hat er in diesem Zug Wildheit (Ferocity)."
        // Kosten: Gruppe beim Ausspielen; Wildheit: nur ausgespielte Verbündete (nicht ins Spiel gelegte), mitgezählt er selbst.
        { id: 'el_desertrush', name: 'Sammeln und Stürmen', text: 'Liegen 2 oder weniger Verbündete in der Gruppe des Gegners, kosten seine Verbündeten (1) weniger. Spielt er einen Verbündeten aus und liegen damit mindestens 3 Verbündete in seiner Gruppe, hat dieser in diesem Zug Wildheit.',
          cost: (s, pid, card) => (pid === 2 && card && card.type === 'Ally' && getPlayer(s, 2).allies.length <= 2) ? -1 : 0,
          allyEnters: (s, d) => {
              if (!d || d.pid !== 2 || !s.resolvingCard || s.resolvingCard.uid !== d.uid) return;
              const c = findCharacter(s, d.uid);
              if (c && getPlayer(s, 2).allies.length >= 3) addTM(c, { k: 'ferocity', turn: s.turn });
          } },
        // Sumpfjäger (S01, Nutzer 07.12.2026): "Die Pets des Gegners haben +1 Gesundheit. Außerdem gibt es kein Limit an Pets mehr:
        // statt Pet (1) gilt Pet (∞)." Limit über R.tagLimitExtra (CR 414.3b), nur für den Gegner.
        { id: 'el_packleader', name: 'Rudelführer', text: 'Die Pets des Gegners haben +1 Gesundheit. Für seine Pets gilt kein Limit: Pet (∞) statt Pet (1).',
          stat: (s, c, kind) => (kind === 'hp' && enemyAlly(s, c) && isPetCard(c)) ? 1 : 0,
          tagLimit: (s, pid, t) => (pid === 2 && t === 'Pet') ? Infinity : 0 },
        // Schattenklinge (S01, Nutzer 07.12.2026): "Spielt der Gegner eine Ressource aus (verdeckt oder offene Quest/Location), darf er einen
        // Charakter seiner Wahl erschöpfen und ihm 1 Nahkampfschaden zufügen." Ressource = gelegtes Kettenglied (resEnters placed, CR 412.1a).
        // "seiner Wahl" = Wahl, kein Ziel: jeder Held und Verbündete; Quelle des Schadens ist sein Held.
        { id: 'el_ambush', name: 'Hinterhalt', text: 'Legt der Gegner eine Ressource (verdeckt oder offene Quest/Location), darf er einen Charakter seiner Wahl erschöpfen und ihm 1 Nahkampfschaden zufügen.',
          resEnters: (s, d) => { if (d && d.placed && d.pid === 2) q(s, { op: 'call', k: 'E:rlAmbush', a: {} }); } },
        // Dunkler Schamane (S01, Nutzer 07.12.2026): "Am Ende seines Zuges wählt der Gegner einen seiner Verbündeten, dieser verursacht beim
        // Verteidiger o. Angreifer zusätzlich 1 Naturschaden (vor dem Kampf). Außerdem erhöht sich passiv der Naturschaden durch Fähigkeiten
        // um 1 solange dieser Verbündete lebt." Markierung rlElemZorn mit Stapeln v (dauerhaft, endet beim Verlassen des Spiels).
        // Nutzer 07.12.2026: stapelbar – derselbe Verbündete kann mehrfach Träger werden (je Stapel +1 im Kampf und +1 für Fähigkeiten);
        // Totems sind im Spiel Verbündete (CR 305.3a) und damit wählbar.
        // Kampf: beim Verteidigungsschritt (Verteidiger steht fest, vor dem Kampfschaden). Fähigkeiten: Naturschaden mit ability, Quelle beim Gegner.
        { id: 'el_elemwrath', name: 'Elementarer Zorn', text: 'Am Ende seines Zuges wählt der Gegner einen seiner Verbündeten; dieser erhält einen Stapel Elementarer Zorn (stapelbar, auch mehrfach auf denselben). Kämpft er, erleidet sein Gegner im Kampf vor dem Kampfschaden 1 Naturschaden je Stapel. Jeder Stapel auf einem lebenden Verbündeten erhöht den Naturschaden der Fähigkeiten des Gegners um 1.',
          endOfTurn: (s, d) => { if (d && d.pid === 2) q(s, { op: 'call', k: 'E:rlElemWrath', a: {} }); },
          defends: (s, d) => {
              if (!d || !s.battle || s.battle.sabotage) return;
              const att = findCharacter(s, d.att), def = findCharacter(s, d.def); if (!att || !def) return;
              const na = ctrlOf(s, att) === 2 ? R.elemStacks(s, att) : 0, nd = ctrlOf(s, def) === 2 ? R.elemStacks(s, def) : 0;
              if (na) q(s, { op: 'call', k: 'E:rlElemWrathHit', a: { src: att.uid, tgt: def.uid } });
              if (nd) q(s, { op: 'call', k: 'E:rlElemWrathHit', a: { src: def.uid, tgt: att.uid } });
          },
          dmgPre: (s, o) => {
              if (!o.ability || o.dt !== 'Nature' || !(o.amt > 0)) return;
              const l = o.src ? locate(s, o.src) : null; if ((l ? l.pid : o.srcPl) !== 2) return;
              o.amt += getPlayer(s, 2).allies.reduce((n, c) => n + R.elemStacks(s, c), 0);
          } },
        // Verstoßener Hexenmeister (S01, Nutzer 07.12.2026): "Verbündete in deiner Gruppe haben +2 Gesundheit. Fügt einer deiner andauernden
        // Flüche Schaden zu, kannst du 1 Schaden an einem Verbündeten in deiner Gruppe heilen." Präzisiert: "Jedes Mal, wenn dein Held mit einer
        // andauernden Fähigkeit Schaden zufügt" – Quelle sein Held, Fähigkeit mit Ongoing (abilityId), auch Unstable Affliction beim Zerstören.
        { id: 'el_voidwarden', name: 'Leerenwächter', text: 'Die Verbündeten des Gegners haben +2 Gesundheit. Jedes Mal, wenn sein Held mit einer andauernden Fähigkeit Schaden zufügt, darf er 1 Schaden von einem seiner Verbündeten heilen.',
          stat: (s, c, kind) => (kind === 'hp' && enemyAlly(s, c)) ? 2 : 0,
          dmg: (s, d) => {
              if (!d || !(d.amt > 0) || !d.abilityId || d.src !== getPlayer(s, 2).hero.uid) return;
              const cd = CARDS[d.abilityId]; if (!cd || cd.type !== 'Ability' || !cd.ongoing) return;
              q(s, { op: 'call', k: 'E:rlVoidWarden', a: {} });
          } },
        // Veteran des Regiments, zweite Eigenschaft ab Akt 2 (Nutzer 07.12.2026): "Am Beginn deines Zuges kannst du allen Charakteren 1 Nahkampfschaden zufügen."
        // Nutzer: "außer sich selbst" = alle Charaktere außer seinem Helden; Nahkampfschaden (Nutzer), ohne Quelle (nicht vom Helden – keine Stances).
        // Hauptmann der Leibwache, zweite Eigenschaft ab Akt 2 (Nutzer 08.12.2026): Grunts werden mit jedem weiteren zäher; wer einen Grunt angreift,
        // hat Conspicuous (CR Glossar: gegnerische Helden und Verbündete können gegen ihn schützen) – umgesetzt über PROTECT_FOR (installHooks).
        { id: 'el_warhorde', name: 'Kriegshorde', text: 'Orgrimmar Grunts des Gegners haben +1 Gesundheit für jeden anderen Orgrimmar Grunts, den er kontrolliert. Greift der Spieler einen Orgrimmar Grunts an, hat er bei diesem Angriff Conspicuous.',
          stat: (s, c, kind) => (kind === 'hp' && c.id === 254 && enemyAlly(s, c)) ? getPlayer(s, 2).allies.filter(x => x.id === 254 && x.uid !== c.uid).length : 0 },
        // Meister der Teufelsmagie, zweite Eigenschaft ab Akt 2 (Nutzer 08.12.2026): "Deine Felhunter haben: Wenn dieser Verbündete zerstört wird,
        // fügt er einem Ziel-Helden oder -Verbündeten 1 Schattenschaden zu." Felhunter = Token aus Seelenernte (ID 9801), Ziel wählt die KI (Pflicht).
        { id: 'el_hellspark', name: 'Höllenfunke', text: 'Die Felhunter des Gegners haben: „Wenn dieser Verbündete zerstört wird, fügt er einem Ziel-Helden oder -Verbündeten 1 Schattenschaden zu.“',
          died: (s, snap) => { if (!snap || snap.id !== 9801 || snap.wasCtrl !== 2) return; q(s, { op: 'call', k: 'E:rlHellspark', a: {} }); } },
        { id: 'el_slaughter', name: 'Schlächter', text: 'Zu Beginn seines Zuges kann der Gegner allen Charakteren außer seinem Helden 1 Nahkampfschaden zufügen.',
          startOfTurn: (s, d) => { if (d && d.pid === 2) q(s, { op: 'call', k: 'E:rlSlaughter', a: {} }); } }
    ];
    R.elemStacks = (s, c) => tms(s, c, 'rlElemZorn').reduce((n, m) => n + (m.v || 1), 0);   // Elementarer Zorn: Stapel auf einem Verbündeten
    R.eliteTrait = s => (s && s.rl && s.rl.elite) ? (R.ELITE_TRAITS.find(t => t.id === s.rl.elite) || null) : null;
    // Alle Eigenschaften des Gegners: erste (s.rl.elite) und zweite (s.rl.elite2, Elite/Boss ab Akt 2)
    R.eliteTraits = s => (s && s.rl) ? [s.rl.elite, s.rl.elite2].filter(Boolean).map(id => R.ELITE_TRAITS.find(t => t.id === id)).filter(Boolean) : [];
    // Alle alten Artefakte werden ebenfalls zu Effekt-Einträgen (ein Pool).
    R.ARTIFACTS.forEach(a => { if (!R.EFFECTS[a.id]) R.EFFECTS[a.id] = { ...a, kind: 'art', text: a.text }; });
    // Kategorie für die Debug-Galerie (auch für die älteren Artefakte).
    R.ART_CATS = {
        bloodpact: 'Klassenstart', overload_core: 'Klassenstart', beastbond: 'Klassenstart', sanctuary: 'Klassenstart', echo_sigil: 'Klassenstart',
        emberheart: 'Zauber', wardrum: 'Ressourcen', gravecaller: 'Tod', vampiric: 'Waffen', archive: 'Ziehen',
        ritual_circle: 'Zauber', thorns: 'Rüstung', goldgier: 'Ökonomie', phoenix: 'Tod', spellweaver: 'Zauber',
        bloodmagic: 'Zauber', bulwark: 'Rüstung', titanheart: 'Held', oracle: 'Ziehen', legion: 'Tokens',
        soulharvest: 'Tod', timewarp: 'Ziehen', inferno: 'Feuer', momentum: 'Ökonomie',
        warbanner: 'Ressourcen', soulforge: 'Zauber', deathlord: 'Tokens', warlord: 'Waffen'
    };
    R.artCategory = a => (a && (a.cat || R.ART_CATS[a.id])) || 'Allgemein';
    // Zusätzliche Ressource pro Zug (Leylinien-Ader). Wird von der Engine in resAllowance gelesen.
    R.extraResourceAllowance = function (s) {
        if (!s || !s.rl) return 0;
        let n = 0;
        for (const a of artList(s)) n += (a.extraRes || 0);
        return n;
    };

    // ---- Balance: Stärkestufe je Artefakt → Seltenheit, Preis und Angebotshäufigkeit ----
    // 1 = Nische/schwach, 2 = solide oder an Bedingungen geknüpft, 3 = stark und allgemein, 4 = prägt jeden Kampf.
    // Einkommen pro Akt ≈ 300–450 Gold (Kampf 40–70, Elite 80–140, Boss 130–260): ein seltenes Artefakt ist ein großer Kauf.
    const ART_TIER = {
        // 4 – legendär
        archive: 4, oracle: 4, spellweaver: 4, leyline: 4, wardrum: 4, double_edict: 4, art_void: 4,
        // 3 – selten
        vampiric: 3, bulwark: 3, titanheart: 3, plague: 3, insight: 3, ritual_circle: 3, phoenix: 3, legion: 3,
        soulharvest: 3, timewarp: 3, deathlord: 3, warlord: 3, gravelord: 3, combo: 3, bloodmagic: 3, frontier: 3,
        warbanner: 3, soulforge: 3, bladedance: 3, art_necropolis: 3, art_ghouls: 3, art_drums: 3, gold_shop: 3,
        prism: 3, armsmaster: 3, open_veins: 3, art_knell: 3, auraweaver: 3,
        demon_cost: 3, totem_cost: 3, pet_slot: 3, totem_slot: 3, aura_slot: 3, seal_slot: 3, nightveil: 3, warpath: 3, frenzy: 3,
        // 2 – gewöhnlich, solide
        thorns: 2, gravecaller: 2, momentum: 2, claim: 2, oath_archive: 2, tithe: 2, resource_pyre: 2, bloodrush: 2,
        veil: 2, bastion: 2, guardianangel: 2, assassin: 2, smoke: 2, sniper: 2, quiver: 2, warbringer: 2, spring: 2,
        bloodbloom: 2, spiked: 2, hive: 2, soultax: 2, recycle: 2, echoes: 2, spellbook: 2, frostbite: 2, toxic: 2,
        shadowlink: 2, holylight: 2, veteran: 2, wither: 2, duelist: 2, ironhide: 2, aegis: 2,
        eternalflame: 2, inferno: 2, emberheart: 2, warrior_atk: 2, hunter_cost: 2, rogue_stealth: 2, shaman_ferocity: 2, mage_hp: 2, druid_hp: 2, priest_heal: 2, paladin_protector: 2,
        warlock_draw: 2, dk_atk: 2, pet_bond: 2, demon_bond: 2, art_totems: 2, art_ironwall: 2, art_swordboard: 2,
        art_combo: 2, art_shatter: 2, art_flurry: 2, art_hoj: 2, art_potency: 2, art_throwing: 2, art_contagion: 2,
        art_worms: 2, art_bloodcraze: 2, art_devast: 2, art_soulstone: 2, art_valor: 2, art_citrine: 2, art_vigil: 2,
        gold_attack: 2, resonance: 2,
        // 11/2026: Verstärker, Zähler, Erschöpfen/Bereit, Hand
        art_echoskull: 3, art_adrenaline: 3, art_callwild: 3, art_executioner: 3, art_diamond: 3,
        art_horn: 2, art_hourglass: 2, art_edward: 2, art_darkpact: 2, art_pendulum: 2, art_bos: 2, art_bluedragon: 2,
        // Klassen-Artefakte (früher Start-Artefakte): nur für die eigene Klasse, eins davon in der ersten Artefaktwahl
        // Rassen (Nutzer): gewöhnlich, Stufe 2; das allgemeine Rassen-Artefakt selten
        human_hp: 2, dwarf_protector: 2, nightelf_elusive: 2, gnome_draw: 2, draenei_inspire: 2, orc_berserk: 2, troll_atk: 2, tauren_atk: 2, undead_cost: 2, bloodelf_ping: 2, tribal: 3,
        bloodpact: 2, overload_core: 2, beastbond: 2, sanctuary: 2, echo_sigil: 2, kings_blessing: 2, lightning_overload: 2, demonic_pact: 2, natures_grace: 2, rune_tap: 2,
        // 1 – gewöhnlich, Nische
        goldgier: 1, atlas: 1, loc_compass: 1, phantom: 1, mirror_dance: 1, shieldwall: 1, ghostwalk: 1, charge: 1,
        martyrium: 1, swarm: 1, waste: 1, library: 1, idol: 1, gold_start: 1, gold_resource: 1, gold_death: 1,
        gold_weapon: 1, art_counter: 1, art_orb: 1, art_soulfrag: 1, art_static: 1, art_soulwell: 1, pet_call: 1, form_draw: 1
    };
    const TIER_RARITY = { 1: 'common', 2: 'common', 3: 'rare', 4: 'legendary' };
    const TIER_PRICE = { 1: 85, 2: 110, 3: 160, 4: 240 };
    // Ökonomie-Artefakte, die sich im Shop sonst nicht lohnen (Gold gegen Gold): umgebaut
    const tune = (id, text, hooks) => { const a = R.ARTIFACTS.find(x => x.id === id); if (a) Object.assign(a, { text }, hooks); };
    tune('gold_start', 'Nach jedem gewonnenen Kampf: erhalte 12 Gold.', { runAcquire: undefined, runWin: run => { run.gold += 12; } });
    tune('goldgier', 'Alle Shop-Preise sind 15 % günstiger.', { runAcquire: run => { run.priceMod = Math.round((run.priceMod || 1) * 0.85 * 100) / 100; } });
    R.ARTIFACTS.forEach(a => {
        const t = ART_TIER[a.id];
        if (!t) return;
        a.tier = t; a.rarity = TIER_RARITY[t]; a.price = TIER_PRICE[t];
        if (R.EFFECTS[a.id] && R.EFFECTS[a.id].kind === 'art') Object.assign(R.EFFECTS[a.id], { tier: t, rarity: a.rarity, price: a.price, text: a.text });
    });
    R.ART_TIER = ART_TIER;
    // Entfernt (Nutzer, Kategorie Rassen): je Rasse nur ein Artefakt, nur ein allgemeines. Gespeicherte Runs: unbekannte ids wirken nicht (artList)
    R.ARTIFACTS = R.ARTIFACTS.filter(a => !['alliances', 'troll_cost', 'troll_hp', 'art_unity'].includes(a.id));

    // ================================================================ Überarbeitete Artefaktliste (Nutzer, 29.11.2026)
    // Ersetzt alle bisherigen Artefakte: 156 Stück nach docs/artefakte_entwurf.md (Text, Kategorie, Seltenheit, Klasse/Fraktion).
    // Stufe: 1 Gewöhnlich · 2 Ungewöhnlich · 3 Selten · 4 Episch (Preis und Fundgewicht hängen an der Stufe).
    // Wirkungen: vorhandene Hooks bleiben, wo der Text gleich ist; "hook: undefined" entfernt eine alte Wirkung.
    const isShieldCard = c => !!c && c.type === 'Armor' && (CARDS[c.id] || c).asub === 'Shield';
    const ownAlly = (s, c) => !!c && c.type === 'Ally' && ctrlOf(s, c) === 1;
    const allChars = s => [...partyOf(s.p1), ...partyOf(s.p2)].filter(Boolean);
    // Shadowmeld (CR Glossar: "This card has Elusive and Untargetable while ready.") – gedruckt oder durch Artefakt (Shadow Dance)
    const hasShadowmeld = (s, c) => !!c && !(typeof KW_LOST !== 'undefined' && KW_LOST.length && kwLostAll(s, c))
        && (/(^|<p> )Shadowmeld\b/.test((CARDS[c.id] || c).text || '') || (typeof kwGain === 'function' && kwGain(s, c, 'shadowmeld')));
    // Schaden "deiner Fähigkeiten" (Sniper Training, Winter's Chill): nur Schaden deines Helden durch eine Fähigkeit (Nutzer 04.12.2026) –
    // die gerade auflösende Fähigkeitskarte wie bei Arcane Power (engine.js dmgStep); Verbündete bekommen nie +1
    const myAbilityDmg = (s, o) => { if (!o.ability || o.combat || !o.src || o.src !== s.p1.hero.uid) return false; const rc = s.resolvingCard; return !!(rc && rc.type === 'Ability'); };
    const elusiveOrMeld =(s, c) => inPlayKw(s, c, 'elusive') || hasShadowmeld(s, c);   // Displacement, Prismatic Cloak (Nutzer 04.12.2026)
    // "bis zu N deiner Ressourcen bereit" – verdeckte Ressourcen sind gleichwertig, offene einzeln wählbar
    function rlReadyResStep(s, n, src, prompt) {
        const ex = getPlayer(s, 1).resources.filter(r => r.exhausted); if (!ex.length || n <= 0) return;
        if (ex.length <= n) { ex.forEach(r => { r.exhausted = false; }); L(s, tr`✦ ${src}: ${ex.length} Ressource(n) bereit.`, '', 1); return; }
        const kinds = [...new Set(ex.map(r => r.faceUp ? r.card.uid : 'down'))];
        if (kinds.length === 1) { ex.slice(0, n).forEach(r => { r.exhausted = false; }); L(s, tr`✦ ${src}: ${n} Ressource(n) bereit.`, '', 1); return; }
        ask(s, { pid: 1, prompt, src, k: 'E:rlReadyResPick', a: { n, src, prompt },
            opts: kinds.map(k => { const r = k === 'down' ? ex.find(x => !x.faceUp) : ex.find(x => x.card.uid === k); return { label: r.faceUp ? r.card.name : tr('Verdeckte Ressource'), v: r.card.uid, ai: r.faceUp ? 2 : 1 }; }) });
    }
    // Charakter wählen (auch eigene, ohne Zielen – "deiner Wahl"); skip = "Nicht nutzen" anbieten
    function rlChooseChar(s, prompt, src, list, k, a, aiFn, skip) {
        if (!list.length) return;
        const opts = list.map(c => ({ label: targetLabel(s, c.uid, 1), v: c.uid, ai: aiFn ? aiFn(c) : (ctrlOf(s, c) === 2 ? 2 : -5) }));
        if (skip) opts.push({ label: tr('Nicht nutzen'), v: '__no', ai: 0 });
        ask(s, { pid: 1, prompt, src, opts, k, a });
    }
    const NEW_ARTS = {
        // ---- 01 Klassen-Start
        beastbond: { cat: '01 Klassen-Start', tier: 2, cls: 'Hunter', text: 'Der erste Verbündete, den du in einem Zug spielst, kommt mit +1/+1 ins Spiel.' },
        overload_core: { cat: '01 Klassen-Start', tier: 2, cls: 'Mage', text: 'Die erste Fähigkeit, die du in einem Zug spielst, kostet (1) weniger. Wenn du eine Fähigkeit spielst, erleidet ein zufälliger gegnerischer Verbündeter 1 Arkanschaden.' },
        kings_blessing: { cat: '01 Klassen-Start', tier: 2, cls: 'Paladin', text: 'Der erste Verbündete, den du in einem Zug spielst, kommt mit +2 Gesundheit ins Spiel.' },
        bloodpact: { cat: '01 Klassen-Start', tier: 2, cls: 'Warrior', text: 'Dein Held hat Assault 1. Einmal pro Zug: Wenn dein Held Schaden erleidet, ziehe eine Karte.',
            stat: undefined, assault: (s, c) => (c && c.uid === myHero(s).uid) ? 1 : 0 },   // Nutzer 02.12.2026: Assault 1 statt +1 Angriff
        demonic_pact: { cat: '01 Klassen-Start', tier: 2, cls: 'Warlock', text: 'Zu Beginn deines Zuges: Wenn dein Held noch mindestens 10 Leben hat, erleidet er 2 Schattenschaden und du ziehst eine Karte.',
            startTurn: (s, p) => { if (p !== 1) return; const h = s.p1.hero; if (hpOf(s, h) - (h.damage || 0) < 10) return; dealDamage(s, { src: h.uid, tgt: h.uid, amt: 2, sp: 1, dt: 'Shadow' }); drawFor(s, 1, 1); } },
        sanctuary: { cat: '01 Klassen-Start', tier: 2, cls: 'Priest', text: 'Am Ende deines Zuges: Dein Held heilt 2 Schaden, und der gegnerische Held erleidet 1 Heiligschaden. Einmal pro Kampf: Würde dein Held tödlichen Schaden erleiden, bleibt er stattdessen mit 1 Leben im Spiel.',
            dmgPre: (s, o) => {
                const h = s.p1.hero; if (o.tgt !== h.uid || o.amt <= 0 || flag(s, 'b:sanctuary')) return;
                const left = hpOf(s, h) - (h.damage || 0);
                if (o.amt >= left) { o.amt = Math.max(0, left - 1); setFlag(s, 'b:sanctuary'); L(s, tr`✧ Guardian Spirit: Dein Held überlebt mit 1 Gesundheit.`, '', 1); }
            } },
        echo_sigil: { cat: '01 Klassen-Start', tier: 2, cls: 'Rogue', text: 'Die erste Fähigkeit, die du in einem Zug spielst, kostet (1) weniger, und eine Kopie davon kommt auf deine Hand.' },
        lightning_overload: { cat: '01 Klassen-Start', tier: 2, cls: 'Shaman', text: 'Deine Totems haben +1 Angriff und verursachen Naturschaden. Wenn eines deiner Totems zerstört wird, erleidet ein zufälliger Gegner 2 Naturschaden.' },
        natures_grace: { cat: '01 Klassen-Start', tier: 2, cls: 'Druid', text: 'Die erste Karte mit Kosten (4) oder mehr, die du in einem Zug spielst, kostet (1) weniger.' },
        rune_tap: { cat: '01 Klassen-Start', tier: 2, cls: 'Death Knight', text: 'Dein Held hat Assault 1. Einmal pro Zug: Wenn ein gegnerischer Verbündeter stirbt, heilt dein Held 2 Schaden.',
            stat: undefined, assault: (s, c) => (c && c.uid === myHero(s).uid) ? 1 : 0 },   // Nutzer 01.12.2026: Assault 1 statt +1 Angriff
        // ---- 02 Klassen-Synergien
        // Klassen-Paar-Artefakte nach Lore (Nutzer 03.12.2026): ersetzen die zehn Einzel-Artefakte (Cheap Shot, Divine Guardian,
        // Drain Life, Improved Charge, Improved Earth Shield, Improved Frost Nova, Inspiration, Lethal Shots, Nurturing Instinct, Unholy Blight)
        cls_pa_pr: { cat: '02 Klassen-Synergien', tier: 1, isNew: true, name: 'Order of the Silver Hand', icon: 'Spells/AuraOfLight.png',
            text: 'Wenn ein befreundeter Paladin- oder Priester-Verbündeter ins Spiel kommt, heilt er 1 Schaden von einem Ziel-Charakter.',
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = ownClsAlly2(s, uid, 'Paladin', 'Priest'); if (!c) return;
                rlAskTarget(s, c, { char: true }, tr`${c.name}: Wen heilst du um 1?`, 'E:rlHeal1', t => ctrlOf(s, t) === 1 ? Math.min(1, t.damage || 0) : -5); } },
        cls_ma_wl: { cat: '02 Klassen-Synergien', tier: 1, isNew: true, name: 'Forbidden Arcana', icon: 'Spells/DemonicTactics.png',
            text: 'Wenn ein befreundeter Magier- oder Hexenmeister-Verbündeter ins Spiel kommt, fügt er dem gegnerischen Helden 1 Schaden zu.',
            // Schadensart: Hexenmeister Schatten, Magier Arkan (Text nennt keine – Kampf braucht eine Art)
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = ownClsAlly2(s, uid, 'Mage', 'Warlock'); if (!c) return;
                dealDamage(s, { src: c.uid, tgt: s.p2.hero.uid, amt: 1, dt: isClass(c, 'Warlock') ? 'Shadow' : 'Arcane' }); } },
        cls_sh_dr: { cat: '02 Klassen-Synergien', tier: 1, isNew: true, name: 'Cenarion Circle', icon: 'Abilities/NaturalPerfection.png',
            text: 'Zu Beginn deines Zuges: Jeder befreundete Schamanen- und Druiden-Verbündete heilt 1 Schaden von sich selbst.',
            startTurn: (s, p) => { if (p !== 1) return; for (const c of friendlyAllies(s)) if ((c.damage || 0) > 0 && ownClsAlly2(s, c.uid, 'Shaman', 'Druid')) heal(s, c.uid, c.uid, 1); } },
        cls_wa_dk: { cat: '02 Klassen-Synergien', tier: 1, isNew: true, name: 'Ebon Vanguard', icon: 'Abilities/Bloodsurge.png',
            text: 'Einmal pro Zug: Wenn der erste befreundete Krieger- oder Todesritter-Verbündete in diesem Zug ins Spiel kommt, wähle eins – er kann in diesem Zug Verbündete angreifen, aber keine Helden; oder er hat +1/+1, solange er im Spiel ist.',
            allyEnters: (s, p, uid) => { if (p !== 1 || flag(s, 't:wadk')) return; const c = ownClsAlly2(s, uid, 'Warrior', 'Death Knight'); if (!c) return;
                setFlag(s, 't:wadk');
                const canAtk = s.activePlayer === 1 && !hasFerocity(s, c);
                ask(s, { pid: 1, prompt: tr`${c.name}: Was erhält er?`, src: 'Ebon Vanguard', k: 'E:rlEbonVanguard', a: { uid: c.uid },
                    opts: [{ label: tr('Darf in diesem Zug Verbündete angreifen'), v: 'atk', ai: canAtk ? 2 : 0 }, { label: tr('+1/+1, solange er im Spiel ist'), v: 'buff', ai: 3 }] }); } },
        cls_hu_ro: { cat: '02 Klassen-Synergien', tier: 1, isNew: true, name: 'Stalkers of the Night', icon: 'Abilities/MasterOfSubtlety.png',
            text: 'Befreundete Jäger-Verbündete mit Kosten (2) oder weniger haben Reichweite. Befreundete Schurken-Verbündete mit Kosten (2) oder weniger haben Stealth.',
            kw: (s, c, k) => { if ((k !== 'longRange' && k !== 'stealth') || !c || c.type !== 'Ally' || ctrlOf(s, c) !== 1) return false;
                const cd = CARDS[c.id] || c; if ((cd.cost || 0) > 2) return false;
                return k === 'longRange' ? isClass(c, 'Hunter') : isClass(c, 'Rogue'); } },
        // ---- 03 Rassen
        // Völker-Artefakte (Nutzer 02.12.2026): je zwei Völker teilen sich ein Artefakt – ersetzen die zehn Einzel-Artefakte
        // (Elune's Veil, Forsaken Pact, Gift of the Naaru, Gnomish Engineering, Ironforge Stoneform, Mulgore Endurance,
        // Orcish Fury, Silvermoon Silence, Stormwind Diplomacy, Troll Berserking). Es zählt das Volk, nicht die Fraktion.
        race_ne_dr: { cat: '03 Rassen', tier: 1, isNew: true, name: 'Azuremyst Covenant', icon: 'Weapons/draenei_03.png',
            text: 'Zu Beginn deines Zuges: Jeder befreundete Nachtelfen- und Draenei-Verbündete heilt 1 Schaden von sich selbst.',
            startTurn: (s, p) => { if (p !== 1) return; for (const c of friendlyAllies(s)) if ((c.damage || 0) > 0 && raceOf2(c, 'Night Elf', 'Draenei')) heal(s, c.uid, c.uid, 1); } },
        race_hu_dr: { cat: '03 Rassen', tier: 1, isNew: true, name: 'Sons of Lothar', icon: 'Miscellaneous/AhnQirajTrinket_04.png',
            text: 'Wenn ein befreundeter Menschen- oder Draenei-Verbündeter ins Spiel kommt, hat er Protector bis zum Beginn deines nächsten Zuges.',
            // Protector bis zum Beginn deines nächsten Zuges (Nutzer): im eigenen Zug dieser + der gegnerische Zug, im gegnerischen Zug nur dieser
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (!c || c.type !== 'Ally' || ctrlOf(s, c) !== 1 || !raceOf2(c, 'Human', 'Draenei')) return;
                const end = s.activePlayer === 1 ? s.turn + 1 : s.turn; for (let tt = s.turn; tt <= end; tt++) addTM(c, { k: 'protector', turn: tt }); } },
        race_dw_gn: { cat: '03 Rassen', tier: 1, isNew: true, name: 'Gnomeregan Exiles', icon: 'Miscellaneous/EngGizmos_01.png',
            text: 'Wenn ein befreundeter Zwergen-Verbündeter verteidigt, wird 1 Kampfschaden an ihm verhindert. Wenn ein befreundeter Gnomen-Verbündeter ins Spiel kommt, bringe einen 0/1-Mechanical-Token mit Protector ins Spiel. Dieser Token kann nicht angreifen.',
            dmgPre: (s, o) => { if (!o || !o.combat || !(o.amt > 0) || !s.battle || s.battle.def !== o.tgt) return; if (ownRaceAlly(s, o.tgt, 'Dwarf')) o.amt -= 1; },
            allyEnters: (s, p, uid) => { if (p !== 1 || !ownRaceAlly(s, uid, 'Gnome')) return; const k = makeToken(s, 9503, 1); if (k) { addTM(k, { k: 'protector' }); addTM(k, { k: 'cantAttack' }); } } },
        race_or_ta: { cat: '03 Rassen', tier: 1, isNew: true, name: 'Spirit of the Earthmother', icon: 'Spells/AncestralGuardian.png',
            text: 'Wenn ein befreundeter Orc- oder Tauren-Verbündeter stirbt, heilt er 1 Schaden von deinem Helden. Einmal pro Kampf: Der erste befreundete Tauren-Verbündete, der stirbt, kehrt ins Spiel zurück, mit Schaden in Höhe seiner Gesundheit −1.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1 || snap.type !== 'Ally') return;
                const cd = CARDS[snap.id] || snap; if (!raceOf2(cd, 'Orc', 'Tauren')) return;
                heal(s, snap.uid, myHero(s).uid, 1);
                if (isRace(cd, 'Tauren') && !snap.isToken && !flag(s, 'b:earthmother')) { setFlag(s, 'b:earthmother'); q(s, { op: 'call', k: 'E:rlEarthmother', a: { uid: snap.uid } }); }
            } },
        race_or_tr: { cat: '03 Rassen', tier: 1, isNew: true, name: 'Darkspear Pact', icon: 'Abilities/Berserk.png',
            text: 'Befreundete Orc- und Troll-Verbündete haben +1 Angriff, solange sie Schaden haben. Befreundete Orc- und Troll-Verbündete mit 1 aufgedruckter Gesundheit haben +0/+1.',
            stat: (s, c, kind) => { if (!c || c.type !== 'Ally' || ctrlOf(s, c) !== 1 || !raceOf2(c, 'Orc', 'Troll')) return 0;
                if (kind === 'atk') return (c.damage || 0) > 0 ? 1 : 0; if (kind === 'hp') return (CARDS[c.id] && CARDS[c.id].hp === 1) ? 1 : 0; return 0; } },
        race_ud_be: { cat: '03 Rassen', tier: 1, isNew: true, name: "Remnants of Quel'Thalas", icon: 'Spells/ManaTap.png',
            text: 'Wenn ein befreundeter Untoten- oder Blutelfen-Verbündeter ins Spiel kommt, darfst du die Gesundheit deines Helden für diesen Kampf um 1 senken. Tust du das, hat dieser Verbündete +1/+1.',
            stat: (s, c, kind) => (kind === 'hp' && c && c.type === 'Hero' && ctrlOf(s, c) === 1) ? -(s.rl.forsaken || 0) : 0,
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (!c || c.type !== 'Ally' || ctrlOf(s, c) !== 1 || !raceOf2(c, 'Undead', 'Blood Elf')) return;
                yesNo(s, 1, tr`${c.name}: Gesundheit deines Helden für diesen Kampf um 1 verringern? Dann hat ${c.name} +1/+1.`, "Remnants of Quel'Thalas", 'E:rlForsakenPact', { uid: c.uid }, true); } },
        // Nutzer 02.12.2026: je Volk der erste Verbündete im Kampf (1) billiger und gestärkt (Allianz-Völker +0/+1, Horde-Völker +1/+0)
        tribal: { cat: '03 Rassen', tier: 3, costMin1: false,
            text: 'Der erste Verbündete jeden Volkes in diesem Kampf kostet dich (1) weniger und er erhält +0/+1 (Allianz) bzw. +1/+0 (Horde). Es zählen nur die zehn Fraktionsvölker.',
            cost: (s, p, card) => { if (p !== 1 || !card || card.type !== 'Ally') return 0; const r = RL_RACES.find(x => isRace(card, x)); return r && !flag(s, 'b:tribal:' + r) ? -1 : 0; },
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card || card.type !== 'Ally') return;
                const r = RL_RACES.find(x => isRace(card, x)); if (!r || flag(s, 'b:tribal:' + r)) return;
                setFlag(s, 'b:tribal:' + r); (s.rl.tribal = s.rl.tribal || []).push(card.uid);
            },
            allyEnters: (s, p, uid) => {
                if (p !== 1 || !(s.rl.tribal || []).includes(uid)) return;
                s.rl.tribal = s.rl.tribal.filter(u => u !== uid);
                const c = findCharacter(s, uid); if (!c) return;
                const r = RL_RACES.find(x => isRace(c, x));
                if (RL_RACES.indexOf(r) < 5) addTM(c, { k: 'hp', v: 1 }); else addTM(c, { k: 'atk', v: 1 });   // RL_RACES: 5 Allianz-, dann 5 Horde-Völker
            } },
        // ---- 04 Abwerfen
        recycle: { cat: '04 Abwerfen', tier: 2, text: 'Höchstens 2-mal pro Zug: Wenn du eine Karte abwirfst, darfst du eine Karte ziehen, und ein zufälliger gegnerischer Charakter erleidet 2 Schattenschaden.',
            cardDiscarded: (s, d) => {
                if (!d || d.pid !== 1 || turnCount(s, 't:salvage') >= 2) return;
                turnCount(s, 't:salvage', 1);
                q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 2, dt: 'Shadow' } });
                if (getPlayer(s, 1).deck.length) yesNo(s, 1, tr('Salvage: Eine Karte ziehen?'), 'Salvage', 'E:rlDrawYes', { pid: 1 }, true);
            } },
        // ---- 05 Verbündete
        warbanner: { cat: '05 Verbündete', tier: 3, acts: undefined, text: 'Die ersten beiden Verbündeten mit Kosten (2) oder weniger, die du in einem Zug spielst, kosten (1) weniger.' },
        legion: { cat: '05 Verbündete', tier: 3, text: 'Einmal pro Zug: Wenn ein befreundeter Verbündeter ins Spiel kommt, erhält er +1 Angriff für jeden anderen Verbündeten, den du kontrollierst, solange er im Spiel ist.',
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:legion')) return;
                const c = findCharacter(s, uid); if (!c || c.type !== 'Ally') return;
                setFlag(s, 't:legion');
                const n = getPlayer(s, 1).allies.filter(a => a.uid !== c.uid).length;
                if (n > 0) { addTM(c, { k: 'atk', v: n }); L(s, tr`✦ Shadow Council: ${c.name} erhält +${n} Angriff.`, '', 1); }
            } },
        soulforge: { cat: '05 Verbündete', tier: 3, acts: undefined, text: 'Wenn du eine Fähigkeit spielst, erhält ein zufälliger befreundeter Verbündeter +1 Angriff, solange er im Spiel ist.' },
        wardrum: { cat: '05 Verbündete', tier: 4, text: 'Die ersten beiden Verbündeten, die du in einem Zug spielst, kosten (1) weniger.' },
        // ---- 06 Anhänge
        art_contagion: { cat: '06 Anhänge', tier: 2, text: 'Deine Ongoing-Fähigkeiten, die an einem gegnerischen Charakter angehängt sind, verursachen mit ihrem wiederkehrenden Schaden 1 Schaden mehr (z. B. Shadow Word: Pain zu Beginn deines Zuges). Schaden beim Ausspielen zählt nicht. Einmal pro Zug: Wenn eine deiner Ongoing-Fähigkeiten auf deinen Friedhof gelegt würde, darfst du sie stattdessen auf deine Hand nehmen.',
            entersPlay: undefined,
            dmgPre: (s, o) => {
                if (!(o.amt > 0) || !o.abilityUid || (s.resolvingCard && s.resolvingCard.uid === o.abilityUid)) return;   // nur wiederkehrender Schaden, nicht beim Ausspielen
                const ab = (getPlayer(s, 1).ongoing || []).find(x => x.uid === o.abilityUid); if (!ab || !ab.attachedTo) return;
                const host = findCharacter(s, ab.attachedTo); if (host && ctrlOf(s, host) === 2) o.amt += 1;
            } },
        // ---- 09 Aura (Ongoing)
        resonance: { cat: '09 Aura', tier: 1, text: 'Wenn du eine Ongoing-Fähigkeit spielst, ziehe eine Karte.',
            cardPlayed: (s, p, card) => { if (p === 1 && card && card.type === 'Ability' && isOngoing(card)) drawFor(s, 1, 1); } },
        auraweaver: { cat: '09 Aura', tier: 3, text: 'Deine Ongoing-Fähigkeiten kosten (2) weniger.' },
        prism: { cat: '09 Aura', tier: 3, text: 'Deine Verbündeten haben Assault 1, solange du eine Ongoing-Fähigkeit kontrollierst.',
            stat: undefined, assault: (s, c) => (ownAlly(s, c) && (getPlayer(s, 1).ongoing || []).length) ? 1 : 0 },
        // ---- 10 Auren
        aura_slot: { cat: '10 Auren', tier: 3, cls: 'Paladin', text: 'Du kannst eine zusätzliche Aura kontrollieren. Deine Auren kosten (1) weniger.' },
        // ---- 11 Bereitmachen
        // Nutzer 04.12.2026: nur mit Aldor-Karten im Deck (ART_NEED), +1 Angriff und Protector statt +2 Angriff
        art_flurry: { cat: '11 Bereitmachen', tier: 2, text: 'Wenn ein befreundeter Charakter außerhalb deines Ready-Steps bereitgemacht wird, erhält er bis zum Ende des Zuges +1 Angriff und Protector. Das geschieht höchstens einmal pro Charakter und Zug.',
            readied: (s, d) => {
                const c = d && findCharacter(s, d.uid);
                if (!c || ctrlOf(s, c) !== 1 || s.rl.rsTurn !== s.turn || c.rlFlurry === s.turn || !(c.type === 'Ally' || c.type === 'Hero')) return;
                c.rlFlurry = s.turn; addTM(c, { k: 'atk', v: 1, turn: s.turn }); addTM(c, { k: 'protector', turn: s.turn });
            } },
        // ---- 12 Blut
        // Nutzer 04.12.2026: auch "Schaden auf deinen Helden legen" durch deine Karten zählt (damagePut, engine.js putDamage); Dark Pact gestrichen
        art_bloodcraze: { cat: '12 Blut', tier: 2, text: 'Jedes Mal, wenn deine eigenen Karten deinem Helden Schaden zufügen oder Schaden auf ihn legen, erhält dein Held für den Rest des Kampfes Assault 1 zusätzlich (insgesamt höchstens Assault 3). Die Höhe des Schadens spielt keine Rolle.',
            damaged: (s, d) => { const h = myHero(s); if (d && d.amt > 0 && d.tgt === h.uid && d.spid === 1) s.rl.bcraze = Math.min(3, (s.rl.bcraze || 0) + 1); },
            damagePut: (s, d) => { if (d && d.n > 0 && d.uid === myHero(s).uid && d.by === 1) s.rl.bcraze = Math.min(3, (s.rl.bcraze || 0) + 1); },
            assault: (s, c) => (c && c.uid === myHero(s).uid) ? (s.rl.bcraze || 0) : 0 },
        art_necropolis: { cat: '12 Blut', tier: 3, text: 'Solange dein Held 10 oder weniger Leben hat, kosten deine Karten (1) weniger und dein Held hat +1 Angriff.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.uid === myHero(s).uid && R.lowLife(s)) ? 1 : 0 },
        // ---- 13 Dämonen
        demon_bond: { cat: '13 Dämonen', tier: 3, text: 'Deine Dämonen haben +1/+1.' },
        demon_cost: { cat: '13 Dämonen', tier: 3, text: 'Deine Dämonen kosten (1) weniger.' },
        // ---- 14 Deck
        art_orb: { cat: '14 Deck', tier: 1, text: 'Zu Beginn deines Zuges: Sieh dir die oberste Karte deines Decks an. Du darfst sie unter dein Deck legen.' },
        // ---- 15 Elusive
        // Nutzer 04.12.2026: Shadowmeld zählt mit (Shadowmeld = Elusive + Untargetable, solange bereit; beim Angriff schon erschöpft)
        phantom: { cat: '15 Elusive', tier: 1, faction: 'Alliance', text: 'Einmal pro Zug: Wenn ein befreundeter Verbündeter mit Elusive oder Shadowmeld ins Spiel kommt, ziehe eine Karte.',
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:phantom')) return;
                const c = findCharacter(s, uid); if (!c || c.type !== 'Ally' || !elusiveOrMeld(s, c)) return;
                setFlag(s, 't:phantom'); drawFor(s, 1, 1);
            } },
        mirror_dance: { cat: '15 Elusive', tier: 1, faction: 'Alliance', text: 'Einmal pro Zug: Wenn ein befreundeter Verbündeter mit Elusive oder Shadowmeld angreift, ziehe eine Karte.',
            attacks: (s, d) => {
                if (!d || d.apid !== 1 || flag(s, 't:mirror')) return;
                const c = findCharacter(s, d.att); if (!c || c.type !== 'Ally' || !elusiveOrMeld(s, c)) return;
                setFlag(s, 't:mirror'); drawFor(s, 1, 1);
            } },
        // Nutzer 04.12.2026: alle Charaktere deiner Gruppe (auch der Held), nur Allianz
        veil: { cat: '15 Elusive', tier: 2, faction: 'Alliance', text: 'Charaktere mit Elusive in deiner Gruppe haben +1 Angriff.',
            stat: (s, c, kind) => (kind === 'atk' && c && (c.type === 'Ally' || c.type === 'Hero') && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'elusive')) ? 1 : 0 },
        // ---- 16 Aus dem Spiel entfernt
        art_soulfrag: { cat: '16 Entfernt', tier: 1, text: 'Höchstens 3-mal pro Zug: Wenn eine Karte eines beliebigen Spielers aus dem Spiel entfernt wird, werden die nächsten 2 Schaden verhindert, die dein Held in diesem Zug erleiden würde.' },
        art_void: { cat: '16 Entfernt', tier: 4, text: 'Höchstens 3-mal pro Zug: Wenn eine deiner Karten aus dem Spiel entfernt wird, erhältst du eine zufällige Fähigkeit deiner Klasse auf die Hand. Sie kostet (1) weniger.' },
        // ---- 17 Erschöpfen
        art_shatter: { cat: '17 Erschöpfen', tier: 2, text: 'Erschöpfte gegnerische Charaktere erleiden aus deinen Quellen 1 Schaden mehr. Einmal pro Zug: Wenn ein erschöpfter gegnerischer Verbündeter zerstört wird, ziehe eine Karte.' },
        art_adrenaline: { cat: '17 Erschöpfen', tier: 3, text: 'Höchstens 4-mal pro Zug: Wenn einer deiner Verbündeten, eine deiner Waffen oder eine deiner Rüstungen erschöpft wird, erleidet ein zufälliger Gegner 1 Feuerschaden von deinem Helden.' },
        // ---- 18 Fernkampf
        quiver: { cat: '18 Fernkampf', tier: 2, text: 'Einmal pro Zug: Wenn dein Held mit einer Fernkampfwaffe einen gegnerischen Verbündeten zerstört, ziehe eine Karte.',
            strike: undefined,
            dmg: (s, d) => {
                if (!d || !d.fatal || d.tpid !== 2 || d.src !== myHero(s).uid || flag(s, 't:quiver')) return;
                const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Ally') return;
                if (!(d.weapons || []).some(u => { const w = findCharacter(s, u); return w && w.slot === 'Ranged'; })) return;
                setFlag(s, 't:quiver'); drawFor(s, 1, 1);
            } },
        // Nutzer 04.12.2026: statt +1 Angriff – Verbündete mit Reichweite fügen beim Betreten 1 Distanzschaden zu (außerhalb des Kampfes, also +1)
        sniper: { cat: '18 Fernkampf', tier: 2, text: 'Der Fernkampfschaden deiner Fähigkeiten ist um +1 erhöht, und deine Verbündeten mit Reichweite fügen einem Charakter deiner Wahl 1 Distanzschaden zu, wenn sie das Spiel betreten.',
            stat: undefined,
            allyEnters: (s, p, uid) => {
                if (p !== 1) return; const c = findCharacter(s, uid); if (!ownAlly(s, c) || !hasLongRange(s, c)) return;
                rlChooseChar(s, tr`Sniper Training: Welchem Charakter fügt ${c.name} 1 Distanzschaden zu?`, 'Sniper Training', allChars(s), 'E:rlSniperShot', { src: c.uid });
            },
            dmgPre: (s, o) => { if (o.dt === 'Ranged' && o.amt > 0 && myAbilityDmg(s, o)) o.amt += 1; } },
        // ---- 19 Ferocity
        bloodrush: { cat: '19 Ferocity', tier: 3, faction: 'Horde', text: 'Deine Verbündeten mit Ferocity haben Hardiness.',
            // Hardiness (CR Glossar): "If this character would be dealt damage, prevent 1 of it."
            allyEnters: undefined,
            dmgPre: (s, o) => { if (!(o.amt > 0) || o.unprev) return; const t = findCharacter(s, o.tgt); if (ownAlly(s, t) && inPlayKw(s, t, 'ferocity')) o.amt -= 1; } },
        frenzy: { cat: '19 Ferocity', tier: 3, faction: 'Horde', text: 'Deine Verbündeten mit Ferocity haben in dem Zug, in dem sie ins Spiel kommen, Smash.',
            attacks: undefined,
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (ownAlly(s, c) && inPlayKw(s, c, 'ferocity')) addTM(c, { k: 'smash', turn: s.turn }); } },
        warpath: { cat: '19 Ferocity', tier: 3, faction: 'Horde', text: 'Deine Verbündeten mit Ferocity kosten (1) weniger.', stat: undefined },
        // ---- 20 Formen
        form_draw: { cat: '20 Formen', tier: 2, text: 'Deine Formen (z. B. Cat Form) werden nicht zerstört, wenn du mit einer Waffe angreifst oder eine Fähigkeit spielst.', entersPlay: undefined, keepForms: true },
        // ---- 21 Friedhof
        art_ghouls: { cat: '21 Friedhof', tier: 3, text: 'Zu Beginn deines Zuges: Wenn mindestens 4 Verbündete in deinem Friedhof liegen, entferne einen davon aus dem Spiel und bringe einen 3/3-Ghul-Token ins Spiel.' },
        // ---- 22 Frost
        // Nutzer 04.12.2026: statt Erschöpfen – zu Beginn des gegnerischen Zuges (2) zahlen, 1 Frostschaden (+1 vom ersten Satz), kann nicht angreifen
        frostbite: { cat: '22 Frost', tier: 2, text: 'Der Frostschaden deiner Fähigkeiten ist um +1 erhöht. Am Beginn des gegnerischen Zuges kannst du (2) zahlen. Tust du das, füge einem Verbündeten deiner Wahl 1 Frostschaden zu. Wird mit diesem Effekt Schaden verursacht, kann der Verbündete in diesem Zug nicht angreifen.',
            damaged: undefined,
            dmgPre: (s, o) => { if (o.dt === 'Frost' && o.amt > 0 && myAbilityDmg(s, o)) o.amt += 1; },
            startTurn: (s, p) => {
                if (p !== 2 || getReadyRes(getPlayer(s, 1)) < 2) return;
                const list = [...(s.p1.allies || []), ...(s.p2.allies || [])].filter(c => c && !c.destroyed); if (!list.length) return;
                rlChooseChar(s, tr("Winter's Chill: (2) zahlen und welchem Verbündeten 1 Frostschaden zufügen?"), "Winter's Chill", list, 'E:rlWinterChill', {}, c => ctrlOf(s, c) === 2 ? 2 : -5, true);
            } },
        // ---- 23 Hand
        art_bluedragon: { cat: '23 Hand', tier: 2, text: 'Dein Held hat Mend 1 für je 2 Karten auf deiner Hand.',
            // Mend (CR Glossar): "At the start of your turn, this character may heal 1 damage from target hero or ally."
            endTurn: undefined,
            startTurn: (s, p) => {
                if (p !== 1 || typeof pushTrig !== 'function') return;
                const n = Math.floor(getPlayer(s, 1).hand.length / 2), h = myHero(s);
                if (n > 0) pushTrig(s, 1, h.id, [{ op: 'call', k: 'E:mend12', a: { pid: 1, uid: h.uid, n } }], h.uid);
            } },
        art_diamond: { cat: '23 Hand', tier: 3, text: 'Höchstens 3-mal pro Zug: Wenn in deinem Zug deine Hand leer wird, ziehe eine Karte.' },
        // ---- 24 Heilig
        // Nutzer 04.12.2026: statt Gruppenheilung – Heilungen deines Helden +1 (HEAL_EXTRA → healPlus)
        holylight: { cat: '24 Heilig', tier: 2, text: 'Dein Heiligschaden ist um +1 erhöht. Heilt dein Held Schaden, wird so viel +1 geheilt.',
            damaged: undefined,
            healPlus: (s, healer) => (healer && healer.type === 'Hero' && ctrlOf(s, healer) === 1) ? 1 : 0 },
        // ---- 25 Heilung
        martyrium: { cat: '25 Heilung', tier: 1, text: 'Einmal pro Zug: Wenn dein Held geheilt wird, erhält ein zufälliger befreundeter Verbündeter +1 Angriff, solange er im Spiel ist.',
            healed: (s, d) => {
                if (!d || d.tgt !== myHero(s).uid || !(d.amt > 0) || flag(s, 't:martyrium')) return;
                const list = friendlyAllies(s); if (!list.length) return;
                setFlag(s, 't:martyrium'); addTM(R.pick(list), { k: 'atk', v: 1 });
            } },
        bloodbloom: { cat: '25 Heilung', tier: 1, text: 'Einmal pro Zug: Wenn dein Held geheilt wird, erleidet der gegnerische Held 1 Feuerschaden.',
            healed: (s, d) => {
                if (!d || d.tgt !== myHero(s).uid || !(d.amt > 0) || flag(s, 't:bloodbloom')) return;
                setFlag(s, 't:bloodbloom'); q(s, { op: 'call', k: 'E:rlpingHero', a: { pid: 1, amt: 1, dt: 'Fire' } });
            } },
        spring: { cat: '25 Heilung', tier: 1, text: 'Einmal pro Zug: Wenn dein Held geheilt wird, heilt 1 Schaden von jedem befreundeten Verbündeten.',
            healed: (s, d) => {
                const h = myHero(s); if (!d || d.tgt !== h.uid || !(d.amt > 0) || flag(s, 't:spring')) return;
                setFlag(s, 't:spring'); for (const c of friendlyAllies(s)) if ((c.damage || 0) > 0) heal(s, h.uid, c.uid, 1);
            } },
        titanheart: { cat: '25 Heilung', tier: 3, text: 'Beim Erhalt: Dein maximales Leben steigt um 10.' },
        vampiric: { cat: '25 Heilung', tier: 3, text: 'Wenn eine deiner Fähigkeiten Schaden zufügt, heilt dein Held 1 Schaden.',
            damaged: undefined,
            dmg: (s, d) => { if (!d || d.spid !== 1 || !(d.amt > 0) || !d.abilityId || !CARDS[d.abilityId] || CARDS[d.abilityId].type !== 'Ability') return; healHeroFor(s, 1, 1); } },
        // ---- 26 Held
        // Nutzer 04.12.2026: löst nur beim Umdrehen durch die Heldenfähigkeit aus, nicht beim Wiederaufdecken; Rückseiten-Kraft rlLibram (installHooks)
        idol: { cat: '26 Held', tier: 1, text: 'Wenn dein Held seine Heldenfähigkeit nutzt, heile 3 Schaden von einem Charakter deiner Wahl und ziehe eine Karte. Dein umgedrehter Held hat: „Einmal pro Kampf: Zahle (4). Tust du das, heile 2 Schaden von einem Charakter deiner Wahl und decke deinen Helden wieder auf.“',
            heroFlipped: (s, d) => {
                if (!d || d.pid !== 1) return;
                const hurt = allChars(s).filter(c => (c.damage || 0) > 0);
                if (hurt.length) rlChooseChar(s, tr('Libram of Hope: Von welchem Charakter heilst du 3 Schaden?'), 'Libram of Hope', hurt, 'E:rlLibramHeal', {}, c => ctrlOf(s, c) === 1 ? Math.min(3, c.damage) : -5);
                else drawFor(s, 1, 1);
            } },
        thorns: { cat: '26 Held', tier: 2, text: 'Wenn dein Held verteidigt, darfst du eine deiner Waffen bereitmachen. Ihre Zuschlagkosten sind in diesem Zug um (1) verringert.',
            damaged: undefined,
            defends: (s, d) => {
                if (!d || d.def !== myHero(s).uid) return;
                const ws = myHero(s).weapons.filter(w => w.exhausted); if (!ws.length) return;
                ask(s, { pid: 1, prompt: tr('Eye for an Eye: Welche Waffe machst du bereit?'), src: 'Eye for an Eye',
                    opts: ws.map(w => ({ label: w.name, v: w.uid, ai: weaponAtk(s, w, {}) })).concat([{ label: tr('Nicht nutzen'), v: '__no', ai: -1 }]), k: 'E:rlEyeReady', a: {} });
            } },
        // Nutzer 04.12.2026: + Ressource bereitmachen nach jeder abgehandelten Flip-Kraft (heroFlipPowerDone, engine.js)
        art_soulstone: { cat: '26 Held', tier: 2, text: 'Einmal pro Kampf: Wenn dein Held seine Heldenfähigkeit nutzt, wird er zu Beginn deines nächsten Zuges wieder aufgedeckt. Nachdem die Flip-Kraft deines Helden abgehandelt wurde, mache eine deiner Ressourcen bereit.',
            heroFlipPowerDone: (s, d) => {
                if (!d || d.pid !== 1) return;
                const ex = getPlayer(s, 1).resources.filter(r => r.exhausted); if (!ex.length) return;
                const kinds = new Set(ex.map(r => r.faceUp ? r.card.uid : 'down'));                 // verdeckte Ressourcen sind gleichwertig
                if (kinds.size === 1) return EK.rlSoulReady(s, {}, ex[0].card.uid);
                ask(s, { pid: 1, prompt: tr('Major Soulstone: Welche Ressource machst du bereit?'), src: 'Major Soulstone', k: 'E:rlSoulReady', a: {},
                    opts: [...kinds].map(k => { const r = k === 'down' ? ex.find(x => !x.faceUp) : ex.find(x => x.card.uid === k); return { label: r.faceUp ? r.card.name : tr('Verdeckte Ressource'), v: r.card.uid, ai: r.faceUp ? 2 : 1 }; }) });
            } },
        veteran: { cat: '26 Held', tier: 2, text: 'Dein Held hat +2 Gesundheit für jede Waffe und Rüstung, die du kontrollierst. Kontrollierst du mindestens 4 davon, hat dein Held zusätzlich +1 Angriff.',
            stat: (s, c, kind) => {
                if (!c || c.uid !== myHero(s).uid) return 0;
                const n = c.weapons.length + c.armors.length;
                return kind === 'hp' ? 2 * n : kind === 'atk' ? (n >= 4 ? 1 : 0) : 0;
            } },
        // ---- 27 Kette
        art_counter: { cat: '27 Kette', tier: 1, costMin1: true, text: 'Instants, die du im Zug des Gegners spielst, kosten (1) weniger, mindestens (1).' },
        // Nutzer 04.12.2026: Kraft deines Helden (FX_GRANT.rlCitrine), nutzbar, wann immer du Priorität hast
        art_bcitrine: { cat: '27 Kette', tier: 2, isNew: true, name: 'Broken Mana Citrine', icon: 'Spells/ConjureManaJewel.png', text: 'Einmal pro Kampf: Mache bis zu 3 deiner Ressourcen bereit.' },
        // ---- 28 Kombo
        art_combo: { cat: '28 Kombo', tier: 2, cls: ['Rogue', 'Druid'], text: 'Einmal pro Zug: Wenn du einen Finishing Move spielst, erhältst du eine zufällige Combo-Fähigkeit deiner Klasse auf die Hand.' },
        // ---- 29 Locations
        // Nutzer 04.12.2026: nur für Nachtelf-, Mensch-, Troll- und Tauren-Helden; beim Erhalt kommt die Hauptstadt des Volkes ins Deck.
        // Sie startet jeden Kampf auf der Hand, dann 6 Karten ziehen, dann Mulligan (R.compassOpening)
        loc_compass: { cat: '29 Locations', tier: 1, race: Object.keys(R.COMPASS_CITY = { 'Night Elf': 7257, 'Human': 7259, 'Troll': 7260, 'Tauren': 7262 }),
            text: "Nur für Nachtelf-, Mensch-, Troll- und Tauren-Helden. Wenn du dieses Artefakt erhältst, kommt die Hauptstadt deines Volkes in dein Deck (Darnassus, Stormwind City, Sen'jin Village oder Thunder Bluff). Diese Location startet jeden Kampf auf deiner Hand. Danach ziehst du 6 Karten, im Anschluss folgt der Mulligan.",
            cost: undefined, afterMulligan: undefined,
            runAcquire: run => {
                const id = R.compassCity(run); if (!id) return;
                const e = { uid: 'rd_' + Math.random().toString(36).slice(2, 9), id };
                run.deck.push(e); run.compassUid = e.uid;
            } },
        // ---- 30 Natur
        toxic: { cat: '30 Natur', tier: 2, text: 'Dein Naturschaden ist um 1 erhöht. Einmal pro Zug: Wenn du Naturschaden zufügst, heilt dein Held 1 Schaden.' },
        // ---- 31 Ökonomie
        gold_start: { cat: '31 Ökonomie', tier: 1, text: 'Nach jedem gewonnenen Kampf erhältst du 25 Gold.', runAcquire: undefined, runWin: run => { run.gold += 25; } },
        // Nutzer 12.12.2026: 15 % statt 20 %, dazu kostenloser Trank und mehr seltene Angebote (R.shopStock)
        goldgier: { cat: '31 Ökonomie', tier: 1, text: 'Alle Preise beim Händler sind um 15 % niedriger. Ein zufälliger Trank beim Händler ist kostenlos. Der Händler bietet mindestens 2 seltene oder legendäre Artefakte und mindestens 3 seltene oder epische Karten an.', runAcquire: run => { run.priceMod = Math.round((run.priceMod || 1) * 0.85 * 100) / 100; } },
        gold_resource: { cat: '31 Ökonomie', tier: 1, text: 'Wenn du eine Ressource legst, erhältst du 3 Gold.',
            resEnters: (s, d) => { if (d && d.pid === 1 && d.placed) addRunGold(s, 3); } },
        // ---- 32 Pets
        pet_call: { cat: '32 Pets', tier: 1, text: 'Einmal pro Zug: Wenn eines deiner Pets zerstört wird, ziehe eine Karte.' },
        pet_bond: { cat: '32 Pets', tier: 3, text: 'Deine Pets haben +1/+1.' },
        art_callwild: { cat: '32 Pets', tier: 4, text: 'Du kannst beliebig viele Pets kontrollieren. Deine Pets haben +1/+1 für jedes andere Pet, das du kontrollierst (höchstens +2/+2).',
            stat: (s, c, kind) => {
                if ((kind !== 'atk' && kind !== 'hp') || !ownAlly(s, c) || !isPetCard(c)) return 0;
                return Math.min(2, friendlyAllies(s).filter(a => a.uid !== c.uid && isPetCard(a)).length);
            } },
        pet_slot: { cat: '32 Pets', tier: 1, text: 'Du kannst ein zusätzliches Pet kontrollieren.' },
        // ---- 33 Protector
        shieldwall: { cat: '33 Protector', tier: 1, text: 'Wenn ein befreundeter Verbündeter mit Protector ins Spiel kommt, heilt dein Held 2 Schaden.' },
        bastion: { cat: '33 Protector', tier: 2, text: 'Deine Verbündeten mit Protector haben +2 Gesundheit.',
            stat: (s, c, kind) => (kind === 'hp' && ownAlly(s, c) && inPlayKw(s, c, 'protector')) ? 2 : 0 },
        guardianangel: { cat: '33 Protector', tier: 2, text: 'Der erste deiner Verbündeten, der in einem gegnerischen Zug als Protector einen Angriff abfängt, wird danach bereitgemacht.',
            damaged: undefined,
            protects: (s, d) => { if (!d || d.pid !== 1 || s.activePlayer !== 2 || flag(s, 't:gward')) return; setFlag(s, 't:gward'); s.rl.gward = d.uid; },
            combatEnd: (s) => { const u = s.rl.gward; if (!u) return; s.rl.gward = null; if (findCharacter(s, u)) q(s, { op: 'call', k: 'E:rlReady', a: { uid: u } }); } },
        // ---- 34 Quests
        // Nutzer 04.12.2026: + Assault 1 für den Helden in diesem Zug und 1 Heilung
        atlas: { cat: '34 Quests', tier: 1, text: 'Immer wenn du eine Quest als Ressource legst, hat dein Held in diesem Zug Assault 1 und heilt 1 Schaden von sich. Legst du eine Quest als Ressource, kostet ihr Abschluss in diesem Zug (1) weniger.',
            battleStart: undefined,
            resEnters: (s, d) => {
                if (!d || d.pid !== 1 || !d.placed || !d.faceUp || !CARDS[d.id] || CARDS[d.id].type !== 'Quest') return;
                (s.rl.mapq || (s.rl.mapq = {}))[d.uid] = s.turn; s.rl.mapAs = s.turn; healHeroFor(s, 1, 1);
            },
            assault: (s, c) => (c && c.uid === myHero(s).uid && s.rl.mapAs === s.turn) ? 1 : 0 },
        oath_archive: { cat: '34 Quests', tier: 2, text: 'Zu Beginn deines Zuges: Wenn du eine offene Quest kontrollierst, ziehe eine Karte.' },
        tithe: { cat: '34 Quests', tier: 1, text: 'Wenn du eine Quest abschließt, heilt dein Held 2 Schaden und du erhältst 3 Gold.',
            questDone: (s, d) => { if (!d || d.pid !== 1) return; healHeroFor(s, 1, 2); addRunGold(s, 3); } },
        double_edict: { cat: '34 Quests', tier: 4, text: 'Wenn du eine Quest abschließt, darfst du deinem Helden 2 Heiligschaden zufügen. Tust du das, erhältst du die Belohnung zweimal.',
            questDone: (s, d) => { if (d && d.pid === 1) yesNo(s, 1, tr('Argent Decree: Deinem Helden 2 Heiligschaden zufügen, um die Belohnung zweimal zu erhalten?'), 'Argent Decree', 'E:rlDecreeYes', { pid: 1, uid: d.uid }, true); } },
        // ---- 35 Ressourcen
        resource_pyre: { cat: '35 Ressourcen', tier: 1, text: 'Einmal pro Zug: Wenn du eine Ressource legst, erleidet der gegnerische Held 1 Feuerschaden.' },
        claim: { cat: '35 Ressourcen', tier: 2, text: 'Einmal pro Zug: Wenn du eine Ressource legst, ziehe eine Karte.' },
        frontier: { cat: '35 Ressourcen', tier: 3, text: 'Zu Beginn deines Zuges: Wenn du mindestens 3 offene Ressourcen (aufgedeckte Quests oder Locations) kontrollierst, haben deine Verbündeten in diesem Zug +1/+1.',
            startTurn: (s, p) => { if (p !== 1 || faceUpCount(s, 1, ['Quest', 'Location']) < 3) return; buffSide(s, 1, 'atk', 1, true); buffSide(s, 1, 'hp', 1, true); } },
        open_veins: { cat: '35 Ressourcen', tier: 3, text: 'Deine Verbündeten haben Assault 1 für jede offene Quest oder Location, die du kontrollierst (höchstens Assault 2).',
            stat: undefined, assault: (s, c) => ownAlly(s, c) ? Math.min(2, faceUpCount(s, 1, ['Quest', 'Location'])) : 0 },
        // ---- 36 Run
        momentum: { cat: '36 Run', tier: 2, text: 'Nach jedem gewonnenen Kampf steigt dein maximales Leben um 2.' },
        art_pendulum: { cat: '36 Run', tier: 2, text: 'Zählt jede Karte, die du spielst, auch über Kämpfe hinweg. Bei jeder zehnten: Ziehe 2 Karten und mache bis zu 2 deiner Ressourcen bereit.' },
        art_valor: { cat: '36 Run', tier: 2, text: 'Wenn du einen Kampf in einem Zug gewinnst, in dem du mindestens 3 Karten gespielt hast, wird eine zufällige Karte deines Decks aufgewertet.' },
        art_executioner: { cat: '36 Run', tier: 3, text: 'Wenn einer deiner Verbündeten einen gegnerischen Verbündeten zerstört, erhält er +1 Angriff für den Rest des Runs (höchstens +3). Tokens erhalten den Bonus nur für diesen Kampf.',
            battleStart: undefined,
            dmg: (s, d) => {
                if (!d || !d.fatal || d.tpid !== 2) return;
                const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Ally') return;
                const c = d.src && findCharacter(s, d.src);
                if (!c || ctrlOf(s, c) !== 1 || c.type !== 'Ally') return;
                if (c.isToken) { if ((c.rlExec || 0) >= 3) return; c.rlExec = (c.rlExec || 0) + 1; addTM(c, { k: 'atk', v: 1 }); L(s, tr`✦ Executioner: ${c.name} erhält für diesen Kampf +1 Angriff.`, '', 1); return; }
                const key = 'x:' + c.id, m = s.rl.cardAtk || (s.rl.cardAtk = {});
                if ((m[key] || 0) >= 3) return;
                m[key] = (m[key] || 0) + 1; addTM(c, { k: 'atk', v: 1 });
                L(s, tr`✦ Executioner: ${c.name} erhält für den Run +1 ATK (jetzt +${m[key]}).`, '', 1);
            } },
        // ---- 37 Rüstung
        // Nutzer 04.12.2026: nur mit Schild im Deck (ART_NEED_STRICT, ab 1 Karte); nach dem Mulligan ein zufälliger Schild aus dem Deck auf die Hand
        art_ironwall: { cat: '37 Rüstung', tier: 2, text: 'Deine Schilde haben +1 Verteidigung. Zu Beginn des gegnerischen Zuges: Mache einen deiner Schilde bereit. Zu Beginn des Kampfes (nach dem Mulligan) erhältst du einen zufälligen Schild aus deinem Deck auf die Hand.',
            armorPrevented: undefined,
            afterMulligan: s => {
                const p = getPlayer(s, 1), idx = p.deck.map((id, i) => [id, i]).filter(([id]) => isShieldCard(CARDS[R.baseIdOf(id)] || CARDS[id])).map(x => x[1]);
                if (!idx.length) return;
                const id = p.deck.splice(R.pick(idx), 1)[0]; p.hand.push(makeCardInst(id, false, 1));
                L(s, tr`✦ Improved Shield Block: ${p.hand[p.hand.length - 1].name} kommt auf die Hand.`, '', 1);
            },
            stat: (s, c, kind) => (kind === 'def' && isShieldCard(c) && ctrlOf(s, c) === 1) ? 1 : 0,
            startTurn: (s, p) => { if (p !== 2) return; const sh = myHero(s).armors.find(a => isShieldCard(a) && a.exhausted); if (sh) q(s, { op: 'call', k: 'E:rlReady', a: { uid: sh.uid } }); } },
        ironhide: { cat: '37 Rüstung', tier: 1, text: 'Deine Rüstungen außer Schilden haben +1 Verteidigung.', cost: undefined,
            stat: (s, c, kind) => (kind === 'def' && c && c.type === 'Armor' && !isShieldCard(c) && ctrlOf(s, c) === 1) ? 1 : 0 },
        spiked: { cat: '37 Rüstung', tier: 2, text: 'Einmal pro Zug: Wenn ein befreundeter Verbündeter angreift oder verteidigt und dabei Kampfschaden erleidet, erleidet sein Gegner in diesem Kampf 1 Nahkampfschaden.',
            damaged: (s, d) => {
                if (!d || d.tpid !== 1 || !d.combat || !d.src || d.amt <= 0 || flag(s, 't:spiked')) return;
                const t = findCharacter(s, d.tgt); if (!t || t.type !== 'Ally') return;
                setFlag(s, 't:spiked'); q(s, { op: 'call', k: 'E:rlpingUid', a: { uid: d.src, amt: 1, dt: 'Melee' } });
            } },
        art_swordboard: { cat: '37 Rüstung', tier: 2, text: 'Einmal pro Zug: Wenn eine deiner Rüstungen Schaden verhindert, hat dein Held in diesem Zug +2 Angriff.' },
        // ---- 38 Schaden
        inferno: { cat: '38 Schaden', tier: 2, text: 'Zu Beginn deines Zuges: Ein Charakter deiner Wahl und dein Held erleiden je 1 Feuerschaden.',
            dmgPre: undefined,
            startTurn: (s, p) => {
                if (p !== 1) return;
                rlChooseChar(s, tr('Cataclysm: Welcher Charakter erleidet 1 Feuerschaden?'), 'Cataclysm', allChars(s), 'E:rlCataDo', {}, c => ctrlOf(s, c) === 2 ? (c.type === 'Hero' ? 2 : (hpOf(s, c) - (c.damage || 0) <= 1 ? 5 : 1)) : -5, false);
            } },
        // Nutzer 12.12.2026: neuer Effekt (vorher +1 Feuerschaden beim Waffenangriff)
        emberheart: { cat: '38 Schaden', tier: 1, text: 'Immer wenn du eine Waffe spielst oder eine deiner Waffen erschöpft wird, fügt dein Held einem zufälligen Feind 1 Feuerschaden zu.',
            cardPlayed: (s, pid, card) => { if (pid === 1 && card && card.type === 'Weapon') q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 1, dt: 'Fire' } }); },
            strike: undefined,
            exhausted: (s, d) => {
                if (!d || d.pid !== 1) return; const c = findCharacter(s, d.uid);
                if (c && c.type === 'Weapon') q(s, { op: 'call', k: 'E:rlpingEnemy', a: { pid: 1, amt: 1, dt: 'Fire' } });
            } },
        // ---- 39 Schaden über Zeit
        eternalflame: { cat: '39 Schaden über Zeit', tier: 2, text: 'Dein Feuerschaden ist um 1 erhöht. Einmal pro Zug: Wenn du Feuerschaden zufügst, erleidet das Ziel 1 weiteren Feuerschaden.' },
        wither: { cat: '39 Schaden über Zeit', tier: 2, text: 'Gegnerische Verbündete mit Schaden erleiden aus allen Quellen 1 Schaden mehr.',
            stat: undefined,
            dmgPre: (s, o) => { if (!(o.amt > 0)) return; const t = findCharacter(s, o.tgt); if (t && t.type === 'Ally' && ctrlOf(s, t) === 2 && (t.damage || 0) > 0) o.amt += 1; } },
        plague: { cat: '39 Schaden über Zeit', tier: 3, text: 'Zu Beginn deines Zuges: Ein zufälliger gegnerischer Charakter erleidet 2 Schattenschaden.' },
        // ---- 40–43
        art_devast: { cat: '40 Schadensarten', tier: 2, text: 'Einmal pro Zug: Sobald dein Held und deine Verbündeten in einem Zug zusammen Schaden von 3 verschiedenen Schadensarten zugefügt haben, ziehe 2 Karten und dein Held heilt 2 Schaden.' },
        shadowlink: { cat: '41 Schatten', tier: 2, text: 'Schattenschaden, den dein Held oder deine Fähigkeiten zufügen, kann nicht verhindert werden.',
            damaged: undefined,
            dmgPre: (s, o) => { if (o.dt !== 'Shadow' || !(o.amt > 0)) return; if (o.src === myHero(s).uid || (o.abilityUid && isMine(s, o.abilityUid)) || (o.abilityId && o.sp === 1)) o.unprev = true; } },
        art_bos: { cat: '42 Schutz', tier: 2, text: 'Höchstens 2-mal pro Zug: Wenn einer deiner Verbündeten als Protector einen Angriff abfängt, heilt dein Held 2 Schaden.' },
        seal_slot: { cat: '43 Siegel', tier: 3, cls: 'Paladin', text: 'Du kannst ein zusätzliches Siegel kontrollieren.' },
        // ---- 44 Stealth
        assassin: { cat: '44 Stealth', tier: 2, text: 'Einmal pro Zug: Wenn ein befreundeter Verbündeter mit Stealth einem Helden Kampfschaden zufügt, darfst du eine Karte ziehen.',
            damaged: (s, d) => {
                if (!d || d.spid !== 1 || !d.combat || d.amt <= 0 || flag(s, 't:assassin') || !isHero(s, d.tgt)) return;
                const src = findCharacter(s, d.src); if (!src || src.type !== 'Ally' || !inPlayKw(s, src, 'stealth')) return;
                setFlag(s, 't:assassin'); yesNo(s, 1, tr('Opportunity: Eine Karte ziehen?'), 'Opportunity', 'E:rlDrawYes', { pid: 1 }, true);
            } },
        // Nutzer 04.12.2026: Kraft deines Helden (FX_GRANT.rlSmoke), (1), nur in deinem Zug, einmal pro Zug
        smoke: { cat: '44 Stealth', tier: 2, text: 'Einmal pro Zug und nur in deinem Zug kannst du (1) zahlen. Tust du das, hat ein Charakter in deiner Gruppe in diesem Zug Verstohlenheit.',
            allyEnters: undefined,
            kw: (s, c, k) => k === 'stealth' && hasTM(s, c, 'rlStealth') },
        // Nutzer 04.12.2026: zu Beginn des gegnerischen Zuges (1) zahlen → ein eigener Verbündeter hat in diesem Zug Shadowmeld
        nightveil: { cat: '44 Stealth', tier: 3, text: 'Am Beginn des gegnerischen Zuges kannst du (1) zahlen. Tust du das, hat ein Verbündeter in deiner Gruppe in diesem Zug Shadowmeld.',
            cost: undefined, attacks: undefined, allyEnters: undefined,
            startTurn: (s, p) => {
                if (p !== 2 || getReadyRes(getPlayer(s, 1)) < 1) return;
                const list = friendlyAllies(s); if (!list.length) return;
                rlChooseChar(s, tr('Shadow Dance: (1) zahlen und welchem Verbündeten Shadowmeld geben?'), 'Shadow Dance', list, 'E:rlShadowDance', {}, c => atkOf(s, c) + hpOf(s, c), true);
            },
            // Shadowmeld (CR Glossar): "This card has Elusive and Untargetable while ready."
            kw: (s, c, k) => (k === 'shadowmeld' || ((k === 'elusive' || k === 'untargetable') && !c.exhausted)) && hasTM(s, c, 'rlShadowmeld') },
        // ---- 45 Tod
        art_soulwell: { cat: '45 Tod', tier: 3, text: 'Wenn ein befreundeter Verbündeter stirbt, erhält der Soulwell 1 Seele (bleibt im Run erhalten). Ab 15 Seelen: Einmalig steigt dein maximales Leben um 5, und jeder Kampf beginnt mit einem 3/3-Ghul-Token in deinem Spiel.' },
        gravecaller: { cat: '45 Tod', tier: 2, text: 'Einmal pro Zug, nur in deinem Zug: Du darfst einen Verbündeten aus deinem Friedhof spielen. Er kostet (1) mehr.',
            died: undefined,
            cost: (s, p, card) => { const l = card && locate(s, card.uid); if (!l || l.zone !== 'graveyard' || card.type !== 'Ally') return 0; s.rl.gyAllies = getPlayer(s, 1).graveyard.map(c => c.uid); return 1; },
            cardPlayed: (s, p, card) => { if (p === 1 && card && card.type === 'Ally' && (s.rl.gyAllies || []).includes(card.uid)) { setFlag(s, 't:animdead'); s.rl.gyAllies = []; } } },
        art_worms: { cat: '45 Tod', tier: 2, text: 'Wenn ein befreundeter Verbündeter stirbt, erleidet der gegnerische Held 1 Schattenschaden von deinem Helden.' },
        soultax: { cat: '45 Tod', tier: 2, text: 'Einmal pro Zug: Wenn ein gegnerischer Verbündeter stirbt, heilt dein Held 1 Schaden und du darfst eine Karte ziehen.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) === 1 || flag(s, 't:soultax') || !isAllyLike({ type: snap.type, isToken: snap.isToken })) return;
                setFlag(s, 't:soultax'); healHeroFor(s, 1, 1);
                if (getPlayer(s, 1).deck.length) yesNo(s, 1, tr('Soul Leech: Eine Karte ziehen?'), 'Soul Leech', 'E:rlDrawYes', { pid: 1 }, true);
            } },
        phoenix: { cat: '45 Tod', tier: 3, text: 'Einmal pro Kampf: Wenn ein befreundeter Verbündeter stirbt, kehrt er auf deine Hand zurück. Die nächste Karte, die du spielst, kostet (2) weniger.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1 || flag(s, 'b:phoenix') || snap.isToken || snap.type !== 'Ally') return;
                setFlag(s, 'b:phoenix'); q(s, { op: 'call', k: 'E:rlreturnCard', a: { uid: snap.uid, pid: 1 } }); addPE(s, 1, { k: 'nextCardLess', v: 2, untilTurn: s.turn });
            } },
        gravelord: { cat: '45 Tod', tier: 3, text: 'Einmal pro Zug: Wenn ein befreundeter Verbündeter stirbt, erhalten alle deine anderen Verbündeten, die gerade im Spiel sind, +1 Angriff, solange sie im Spiel sind. Dein Gegner kann (1) zahlen, um das zu verhindern.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1 || !isAllyLike({ type: snap.type, isToken: snap.isToken }) || flag(s, 't:sclord')) return;
                setFlag(s, 't:sclord');
                const list = friendlyAllies(s).filter(a => a.uid !== snap.uid); if (!list.length) return;
                const p2 = getPlayer(s, 2);
                // CPU: zahlt (1), wenn sie bereites Mana hat und mindestens zwei Verbündete gestärkt würden (Mensch spielt nie Spieler 2)
                if (getReadyRes(p2) >= 1 && list.length >= 2) { payRes(p2, 1); L(s, tr`☠ Scourgelord: Der Gegner zahlt (1) und verhindert den Bonus.`, '', 2); return; }
                for (const c of list) addTM(c, { k: 'atk', v: 1 });
                L(s, tr`☠ Scourgelord: Deine Verbündeten erhalten +1 Angriff.`, '', 1);
            } },
        soulharvest: { cat: '45 Tod', tier: 3, text: 'Wenn ein befreundeter Verbündeter stirbt, heilt dein Held 1 Schaden.',
            died: (s, snap) => { if (snap && (snap.wasCtrl || 0) === 1 && isAllyLike({ type: snap.type, isToken: snap.isToken })) healHeroFor(s, 1, 1); } },
        // ---- 46 Tokens
        // Nutzer 04.12.2026: Locust Swarm → Blessing of Hakkar, nur Schamane, auch Totems; Schlangen lösen nicht aus
        swarm: { cat: '46 Tokens', tier: 1, cls: 'Shaman', isNew: true, name: 'Blessing of Hakkar', icon: 'Abilities/SerpentSwiftness.png',
            text: 'Einmal pro Zug: Wenn ein befreundeter Token oder eines deiner Totems stirbt, bringe einen 1/1-Schlangen-Token ins Spiel. Schlangen-Tokens lösen das nicht aus.',
            died: (s, snap) => {
                if (!snap || (snap.wasCtrl || 0) !== 1 || !(snap.isToken || snap.isTotem || snap.totem) || snap.id === 9601 || flag(s, 't:swarm')) return;
                setFlag(s, 't:swarm');
                q(s, { op: 'call', k: 'E:rlmakeToken', a: { pid: 1, id: 9601 } });
            } },
        hive: { cat: '46 Tokens', tier: 2, text: 'Deine Tokens kommen mit +1/+1 ins Spiel.',
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && c.isToken) { addTM(c, { k: 'atk', v: 1 }); addTM(c, { k: 'hp', v: 1 }); } } },
        art_drums: { cat: '46 Tokens', tier: 3, text: 'Deine Tokens haben Ferocity und Assault 1.',
            allyEnters: undefined,
            assault: (s, c) => (c && c.isToken && ctrlOf(s, c) === 1) ? 1 : 0,
            kw: (s, c, k) => k === 'ferocity' && !!c && c.isToken && ctrlOf(s, c) === 1 },
        // ---- 47 Totems
        art_totems: { cat: '47 Totems', tier: 2, text: 'Deine Totems haben +1 Gesundheit und Protector. Wenn eines deiner Totems zerstört wird, darfst du eine Karte ziehen.',
            allyEnters: (s, p, uid) => { if (p !== 1) return; const c = findCharacter(s, uid); if (c && c.isTotem) { addTM(c, { k: 'hp', v: 1 }); addTM(c, { k: 'protector' }); } },
            died: (s, snap) => { if (snap && snap.wasCtrl === 1 && (snap.isTotem || snap.totem) && getPlayer(s, 1).deck.length) yesNo(s, 1, tr('Restorative Totems: Eine Karte ziehen?'), 'Restorative Totems', 'E:rlDrawYes', { pid: 1 }, true); } },
        totem_cost: { cat: '47 Totems', tier: 3, text: 'Deine Totems kosten (1) weniger.' },
        totem_slot: { cat: '47 Totems', tier: 3, text: 'Zu Beginn deines Zuges: Du darfst (2) zahlen. Tust du das, nimm ein Totem aus deinem Friedhof auf deine Hand.',
            tagLimit: undefined,
            startTurn: (s, p) => {
                if (p !== 1) return; const pl = getPlayer(s, 1);
                if (getReadyRes(pl) < 2 || !pl.graveyard.some(c => CARDS[c.id] && CARDS[c.id].totem)) return;
                yesNo(s, 1, tr('Totemic Mastery: (2) zahlen und ein Totem aus deinem Friedhof auf die Hand nehmen?'), 'Totemic Mastery', 'E:rlTotemBack', {}, true);
            } },
        art_natrev: { cat: '47 Totems', tier: 2, isNew: true, name: "Nature's Revenge", icon: 'Spells/Elemental_Totem.png', text: 'Wenn eines deiner Totems stirbt, darfst du einem Charakter deiner Wahl und deinem Helden je 1 Naturschaden zufügen.',
            died: (s, snap, d) => {
                if (!snap || snap.wasCtrl !== 1 || !(snap.isTotem || snap.totem) || (d && d.cause === 'limit')) return;
                rlChooseChar(s, tr("Nature's Revenge: Welcher Charakter erleidet 1 Naturschaden (dein Held ebenfalls)?"), "Nature's Revenge", allChars(s), 'E:rlNatRevDo', {}, c => ctrlOf(s, c) === 2 ? 2 : -5, true);
            } },
        // ---- 48 Überladung
        art_static: { cat: '48 Überladung', tier: 3, text: 'Einmal pro Zug, nur in deinem Zug: Du darfst einem Charakter deiner Wahl 3 Naturschaden zufügen. Tust du das, werden zu Beginn deines nächsten Zuges 2 deiner Ressourcen erschöpft.',
            use: { label: 'Einsetzen', can: s => !flag(s, 't:static') && allChars(s).length > 0,
                go: s => { rlChooseChar(s, tr('Static Shock: Welcher Charakter erleidet 3 Naturschaden?'), 'Static Shock', allChars(s), 'E:rlStaticDo', {}, c => ctrlOf(s, c) === 2 ? 3 : -5, true); return true; } } },
        art_manasurge: { cat: '48 Überladung', tier: 3, isNew: true, name: 'Mana Surge', icon: 'Places/Netherstorm_01.png', text: 'Einmal pro Zug, nur in deinem Zug: Du darfst bis zu 2 deiner Ressourcen bereitmachen. Tust du das, werden sie zu Beginn deines nächsten Zuges erschöpft, und du ziehst in diesem Zug keine Karte.',
            use: { label: 'Einsetzen', can: s => !flag(s, 't:msurge') && getPlayer(s, 1).resources.some(r => r.exhausted),
                go: s => {
                    setFlag(s, 't:msurge'); let k = 0;
                    for (const r of getPlayer(s, 1).resources) { if (k >= 2) break; if (r.exhausted) { r.exhausted = false; k++; } }
                    if (!k) return false;
                    s.rl.surge = (s.rl.surge || 0) + k; L(s, tr`⚡ Mana Surge: ${k} Ressourcen werden bereit.`, '', 1); return true;
                } },
            startTurn: (s, p) => {
                if (p !== 1 || !s.rl.surge) return; const n = s.rl.surge; s.rl.surge = 0;
                exhaustRes(s, 1, n); addPE(s, 1, { k: 'skipDraw', untilTurn: s.turn });
                L(s, tr`⚡ Mana Surge: ${n} Ressourcen bleiben erschöpft, du ziehst keine Karte.`, '', 1);
            } },
        art_reservoir: { cat: '48 Überladung', tier: 3, isNew: true, name: 'Arcane Reservoir', icon: 'Weapons/Medivh.png', text: 'Am Ende deines Zuges: Du darfst 2 Karten ziehen. Tust du das, werden zu Beginn deines nächsten Zuges 2 deiner Ressourcen erschöpft.',
            endTurn: (s, p) => { if (p === 1 && getPlayer(s, 1).deck.length) yesNo(s, 1, tr('Arcane Reservoir: 2 Karten ziehen? Dafür werden zu Beginn deines nächsten Zuges 2 Ressourcen erschöpft.'), 'Arcane Reservoir', 'E:rlReservoirYes', {}, true); } },
        // ---- 49 Untargetable
        // Nutzer 04.12.2026: wähle eins – Untargetable-Verbündeten als Ziel ODER +1 Schaden an einem gezielten feindlichen Verbündeten ohne Untargetable.
        // Die Wahl ergibt sich aus dem Ziel; die +1-Variante verbraucht den Zug erst, wenn der Schaden wirklich erhöht wird.
        ghostwalk: { cat: '49 Untargetable', tier: 1, text: 'Einmal pro Zug, wähle eins: Du darfst mit einer deiner Fähigkeiten einen Verbündeten mit Untargetable als Ziel wählen. Oder: Wählst du mit einer Fähigkeit einen feindlichen Verbündeten ohne Untargetable als Ziel, verursacht sie an ihm +1 Schaden.',
            targeted: undefined, specSight: true,
            cardPlayed: (s, p, card) => {
                if (p !== 1 || !card || card.type !== 'Ability' || flag(s, 't:specsight')) return;
                const it = (s.chain || []).find(x => x.kind === 'card' && x.card && x.card.uid === card.uid); if (!it || !it.targets) return;
                R._noSpec = true;
                try {
                    const tg = it.targets.flat().map(u => findCharacter(s, u)).filter(c => c && c.type === 'Ally');
                    if (tg.some(c => untargetableBy(s, c, 1))) setFlag(s, 't:specsight');
                    else { const foes = tg.filter(c => ctrlOf(s, c) === 2).map(c => c.uid); if (foes.length) (s.rl.specT || (s.rl.specT = {}))[card.uid] = foes; }
                }
                finally { R._noSpec = false; }
            },
            dmgPre: (s, o) => {
                if (!o || !(o.amt > 0) || flag(s, 't:specsight') || !o.abilityUid || !s.rl.specT) return;
                const foes = s.rl.specT[o.abilityUid]; if (!foes || foes.indexOf(o.tgt) < 0) return;
                setFlag(s, 't:specsight'); o.amt += 1;
            } },
        // Spell Warding (Nutzer 10.12.2026): erster Verbündeter je Zug (auch im gegnerischen Zug) erhält Untargetable bis zum Beginn deines
        // nächsten Zuges (tm rlAegis); deine Verbündeten mit Untargetable (egal woher) haben +1/+1
        aegis: { cat: '49 Untargetable', tier: 2, faction: 'Alliance', dmgPre: undefined,
            text: 'Der erste Verbündete, den du in jedem Zug ins Spiel bringst, hat Untargetable bis zum Beginn deines nächsten Zuges. Deine Verbündeten mit Untargetable haben +1/+1.',
            allyEnters: (s, p, uid) => {
                if (p !== 1 || flag(s, 't:aegis')) return;
                const c = findCharacter(s, uid); if (!c || c.type !== 'Ally' || ctrlOf(s, c) !== 1) return;
                setFlag(s, 't:aegis'); addTM(c, { k: 'untargetable', rlAegis: true });
                L(s, tr`✦ Spell Warding: ${c.name} hat Untargetable bis zum Beginn deines nächsten Zuges.`, '', 1);
            },
            startTurn: (s, pid) => {
                if (pid !== 1) return;
                for (const c of getPlayer(s, 1).allies) if ((c.tm || []).some(m => m.rlAegis)) c.tm = c.tm.filter(m => !m.rlAegis);
            },
            stat: (s, c, kind) => ((kind === 'atk' || kind === 'hp') && c && c.type === 'Ally' && ctrlOf(s, c) === 1 && inPlayKw(s, c, 'untargetable')) ? 1 : 0 },
        // ---- 50 Waffen
        // Nutzer 04.12.2026: Held hat Dual Wield (jede Klasse), selten
        art_potency: { cat: '50 Waffen', tier: 3, text: 'Dein Held hat Dual Wield. Wenn du in einem Zug mit einer zweiten, anderen Waffe zuschlägst, hat diese Waffe in diesem Zug +2 Angriff.',
            kw: (s, c, k) => k === 'dualWield' && !!c && c.uid === myHero(s).uid },
        // Neu (Nutzer 04.12.2026): Pandaren wie bei "Pandamonium!" (Drums) – Token 9804 mit "+1/+1 for each other Pandaren you control"
        art_panda: { cat: '46 Tokens', tier: 3, isNew: true, name: 'Pandamonium', icon: 'Miscellaneous/Cauldron_Fire.png',
            text: 'Einmal pro Zug darfst du (3) zahlen. Tust du das, bringe einen 1/1-Pandaren-Token mit „This ally has +1 / +1 for each other Pandaren you control.“ in deine Gruppe.' },
        // Nutzer 02.12.2026: +1 Angriff und Assault 1 statt +2 Angriff
        duelist: { cat: '50 Waffen', tier: 2, text: 'Dein Held hat +1 Angriff und Assault 1, solange du keine Rüstung kontrollierst.',
            stat: (s, c, kind) => (kind === 'atk' && c && c.type === 'Hero' && ctrlOf(s, c) === 1 && getPlayer(s, 1).hero.armors.length === 0) ? 1 : 0,
            assault: (s, c) => (c && c.uid === myHero(s).uid && getPlayer(s, 1).hero.armors.length === 0) ? 1 : 0 },
        art_hoj: { cat: '50 Waffen', tier: 2, text: 'Einmal pro Zug: Wenn dein Held mit einer Waffe zugeschlagen und angegriffen hat, wird er nach dem Kampf bereitgemacht. Die Waffe bleibt erschöpft.' },
        art_throwing: { cat: '50 Waffen', tier: 2, text: 'Deine Waffen haben Thrown.' },
        bladedance: { cat: '50 Waffen', tier: 3, text: 'Einmal pro Zug: Wenn dein Held mit einer Waffe zuschlägt, erleidet jeder gegnerische Verbündete 1 Nahkampfschaden.' },
        warlord: { cat: '50 Waffen', tier: 3, acts: undefined, stat: undefined, text: 'Deine Equipment-Karten (Waffen, Rüstungen und Items, CR 300.1) kosten (1) weniger.' },
        art_mow: { cat: '50 Waffen', tier: 3, isNew: true, name: 'Master of Weapons', icon: 'Abilities/WeaponMastery.png', text: 'Deine Waffen kosten (1) weniger. Zuschlagkosten von (3) oder mehr sind um (1) verringert.',
            cost: (s, p, card) => card.type === 'Weapon' ? -1 : 0,
            strikeMod: (s, w) => ((w.b ? w.b.strike || 0 : w.strike || 0) >= 3) ? -1 : 0 },
        // ---- 51 Zauber
        echoes: { cat: '51 Zauber', tier: 2, text: 'Einmal pro Zug: Wenn du eine Fähigkeit mit Kosten (2) oder weniger spielst, erleidet ein zufälliger Gegner 1 Arkanschaden.' },
        art_edward: { cat: '51 Zauber', tier: 2, text: 'Wenn du eine Ongoing-Fähigkeit spielst, kostet eine zufällige andere Karte auf deiner Hand in diesem Zug (2) weniger.' },
        spellbook: { cat: '51 Zauber', tier: 2, text: 'Deine maximale Handgröße ist um 3 erhöht. Zu Beginn des Kampfes, nach dem Mulligan: Ziehe 2 Karten.',
            startTurn: undefined, handSize: () => 3, afterMulligan: s => drawCards(s, getPlayer(s, 1), 2) },
        bloodmagic: { cat: '51 Zauber', tier: 3, text: 'Deine Fähigkeiten kosten (1) weniger. Wenn du eine Fähigkeit spielst, erleidet dein Held 1 Schattenschaden.',
            cardPlayed: (s, p, card) => { if (p === 1 && card.type === 'Ability') q(s, { op: 'call', k: 'E:rlheroDamage', a: { pid: 1, amt: 1, dt: 'Shadow' } }); } },
        combo: { cat: '51 Zauber', tier: 3, text: 'Die zweite Fähigkeit, die du in einem Zug spielst, kostet (2) weniger.' },
        spellweaver: { cat: '51 Zauber', tier: 4, text: 'Die erste Fähigkeit, die du in einem Zug spielst, kostet (3) weniger.',
            cost: (s, p, card) => (card.type === 'Ability' && !flag(s, 't:spellweaver')) ? -3 : 0 },
        // ---- 52 Ziehen
        library: { cat: '52 Ziehen', tier: 1, text: 'Einmal pro Zug: Wenn du in einem Zug deine zweite Karte ziehst, heilt dein Held 2 Schaden.' },
        art_hourglass: { cat: '52 Ziehen', tier: 2, text: 'Hast du in deinem Zug höchstens eine Karte gespielt, ziehst du zu Beginn deines nächsten Zuges eine zusätzliche Karte.' },
        ritual_circle: { cat: '52 Ziehen', tier: 3, text: 'Wenn du in einem Zug deine dritte Karte spielst, ziehe 2 Karten.' },
        insight: { cat: '52 Ziehen', tier: 3, text: 'Zu Beginn deines Zuges: Ziehe eine Karte. Beim Erhalt: Dein maximales Leben sinkt um 4.' },
        timewarp: { cat: '52 Ziehen', tier: 3, text: 'Zu Beginn deines Zuges: Wenn du weniger Karten auf der Hand hast als dein Gegner, ziehe 2 Karten.' },
        archive: { cat: '52 Ziehen', tier: 4, noDeckLoss: true, text: 'Zu Beginn deines Zuges: Ziehe eine zusätzliche Karte. Du verlierst nicht, wenn du aus einem leeren Deck ziehen müsstest.' }
    };
    const NEW_TIER_PRICE = { 1: 85, 2: 110, 3: 160, 4: 240 };
    const NEW_TIER_RARITY = { 1: 'common', 2: 'common', 3: 'rare', 4: 'legendary' };   // CSS-Farbe (Gewöhnlich/Ungewöhnlich teilen sich die Farbe)
    R.TIER_NAMES = { 1: 'Gewöhnlich', 2: 'Ungewöhnlich', 3: 'Selten', 4: 'Episch' };
    // Angezeigte Seltenheit eines Artefakts (Nutzer 15.12.2026): Stufe 1–4 = Gewöhnlich/Ungewöhnlich/Selten/Episch, Boss-Artefakte = Legendär.
    // Farben (CSS-Klasse rq-<key>): Grau, Grün, Blau, Lila, Gelb. a.rarity bleibt intern (Fundregeln), nur die Anzeige folgt dieser Stufe.
    R.RARITY_KEYS = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    R.RARITY_NAMES = { common: 'Gewöhnlich', uncommon: 'Ungewöhnlich', rare: 'Selten', epic: 'Episch', legendary: 'Legendär' };
    R.artRarityKey = function (a) {
        if (!a) return 'common';
        if (a.boss) return 'legendary';
        return ({ 1: 'common', 2: 'uncommon', 3: 'rare', 4: 'epic' })[a.tier] || (a.rarity === 'legendary' ? 'epic' : a.rarity === 'rare' ? 'rare' : 'common');
    };
    R.artRarityName = a => tr(R.RARITY_NAMES[R.artRarityKey(a)]);
    R.TIER_WEIGHT = { 1: 4, 2: 3, 3: 2, 4: 1 };                                             // Fundgewicht je Seltenheit (Nutzer)
    {
        const byId = {}; R.ARTIFACTS.forEach(a => { byId[a.id] = a; });
        const out = [];
        for (const id of Object.keys(NEW_ARTS)) {
            const spec = NEW_ARTS[id];
            const a = spec.isNew ? { id } : byId[id];
            if (!a) { console.warn('Artefakt fehlt:', id); continue; }
            Object.assign(a, spec);
            delete a.isNew;
            a.rarity = NEW_TIER_RARITY[a.tier]; a.price = NEW_TIER_PRICE[a.tier];
            if (!a.cls) delete a.cls;
            R.EFFECTS[id] = { ...a, kind: 'art' };
            out.push(a);
        }
        R.ARTIFACTS = out;
    }
    // Hilfen und Fortsetzungen der neuen Artefakte
    EK.rlDrawYes = (s, a, v) => { if (v) drawCards(s, getPlayer(s, a.pid || 1), 1); };
    EK.rlTaurenHpRun = (s, a, uid) => {
        const x = findCharacter(s, uid); if (!x) return;
        addTM(x, { k: 'hp', v: 1 });
        if (!x.isToken) { const m = s.rl.cardAtk || (s.rl.cardAtk = {}); m['hp:' + x.id] = (m['hp:' + x.id] || 0) + 1; }
        L(s, tr`✦ Mulgore Endurance: ${x.name} erhält +1 Gesundheit.`, '', 1);
    };
    EK.rlHeal3 = (s, a, uid) => { if (uid && uid !== '__no' && findCharacter(s, uid)) heal(s, myHero(s).uid, uid, 3); };
    // Libram of Hope: erst 3 heilen, dann eine Karte ziehen
    EK.rlLibramHeal = (s, a, uid) => { if (uid && uid !== '__no' && findCharacter(s, uid)) heal(s, myHero(s).uid, uid, 3); drawFor(s, 1, 1); };
    // Libram-Kraft: 2 heilen, dann den Helden wieder aufdecken (Wiederaufdecken löst Libram nicht aus)
    EK.rlLibramUp = (s, a, uid) => {
        if (uid && uid !== '__no' && findCharacter(s, uid)) heal(s, myHero(s).uid, uid, 2);
        const h = myHero(s); if (h.flipped) { h.flipped = false; L(s, tr`✦ Libram of Hope: ${h.name} wird wieder aufgedeckt.`, '', 1); }
    };
    EK.rlSoulReady = (s, a, uid) => { const r = getPlayer(s, 1).resources.find(x => x.card.uid === uid && x.exhausted); if (r) { r.exhausted = false; L(s, tr('✦ Major Soulstone: Eine Ressource wird bereit.'), '', 1); } };
    EK.rlEyeReady = (s, a, uid) => {
        const w = uid && uid !== '__no' && findCharacter(s, uid); if (!w) return;
        readyCard(s, w); addTM(w, { k: 'rlStrikeLess', turn: s.turn });
        L(s, tr`✦ Eye for an Eye: ${w.name} wird bereit.`, '', 1);
    };
    EK.rlReadyResPick = (s, a, uid) => {
        const r = getPlayer(s, 1).resources.find(x => x.card.uid === uid && x.exhausted); if (!r) return;
        r.exhausted = false; L(s, tr`✦ ${a.src}: ${r.faceUp ? r.card.name : tr('Verdeckte Ressource')} wird bereit.`, '', 1);
        if (a.n > 1) rlReadyResStep(s, a.n - 1, a.src, a.prompt);
    };
    // Sniper Training: 1 Distanzschaden vom eintretenden Verbündeten (außerhalb des Kampfes → +1 durch den ersten Satz)
    EK.rlSniperShot = (s, a, v) => { if (!v || !findCharacter(s, v)) return; dealDamage(s, { src: a.src, tgt: v, amt: 1, sp: 1, dt: 'Ranged' }); };
    // Winter's Chill: (2) zahlen, 1 Frostschaden (+1); wurde Schaden verursacht, kann der Verbündete in diesem Zug nicht angreifen
    EK.rlWinterChill = (s, a, v) => {
        if (!v || v === '__no' || !findCharacter(s, v) || !payRes(getPlayer(s, 1), 2)) return;
        dealDamage(s, { src: myHero(s).uid, tgt: v, amt: 1, sp: 1, dt: 'Frost', after: { k: 'E:rlWinterChillHit', a: { uid: v } } });
    };
    EK.rlWinterChillHit = (s, a) => { const c = findCharacter(s, a.uid); if (c && a.dealt > 0) { addTM(c, { k: 'cantAttack', turn: s.turn }); L(s, tr`✦ Winter's Chill: ${c.name} kann in diesem Zug nicht angreifen.`, '', 1); } };
    // Shadow Dance: (1) zahlen, ein eigener Verbündeter hat in diesem Zug Shadowmeld
    EK.rlShadowDance = (s, a, v) => {
        const c = v && v !== '__no' ? findCharacter(s, v) : null; if (!c || !payRes(getPlayer(s, 1), 1)) return;
        addTM(c, { k: 'rlShadowmeld', turn: s.turn }); L(s, tr`✦ Shadow Dance: ${c.name} hat in diesem Zug Shadowmeld.`, '', 1);
    };
    // Smoke Bomb: ein Charakter deiner Gruppe hat in diesem Zug Verstohlenheit (Stealth)
    EK.rlSmokeDo = (s, a, v) => { const c = v ? findCharacter(s, v) : null; if (!c) return; addTM(c, { k: 'rlStealth', turn: s.turn }); L(s, tr`✦ Smoke Bomb: ${c.name} hat in diesem Zug Verstohlenheit.`, '', 1); };
    EK.rlCompassTake = (s, a, v) => {
        if (!v || v === '__no') return; const p = getPlayer(s, 1), i = p.deck.lastIndexOf(v); if (i < 0) return;
        p.deck.splice(i, 1); p.hand.push(makeCardInst(v, false, 1)); shuffleInPlace(p);
        L(s, tr`✦ Cartographer's Compass: ${CARDS[v].name} kommt auf die Hand.`, '', 1);
        ask(s, { pid: 1, prompt: tr("Cartographer's Compass: Welche Karte legst du unter dein Deck?"), src: "Cartographer's Compass",
            opts: p.hand.map(c => ({ label: c.name, v: c.uid, ai: -(c.cost || 0) })), k: 'E:rlCompassBottom', a: {} });
    };
    EK.rlCompassBottom = (s, a, uid) => { const p = getPlayer(s, 1), i = p.hand.findIndex(c => c.uid === uid); if (i < 0) return; const c = p.hand.splice(i, 1)[0]; p.deck.unshift(deckId(c)); };
    EK.rlDecreeYes = (s, a, v) => {
        if (!v) return; const h = myHero(s);
        dealDamage(s, { src: h.uid, tgt: h.uid, amt: 2, sp: 1, dt: 'Holy' });
        pushQuestRewardAgain(s, a);
    };
    EK.rlCataDo = (s, a, uid) => {
        const h = myHero(s); if (uid && findCharacter(s, uid)) dealDamage(s, { src: h.uid, tgt: uid, amt: 1, dt: 'Fire', ability: true });
        dealDamage(s, { src: h.uid, tgt: h.uid, amt: 1, sp: 1, dt: 'Fire' });
    };
    EK.rlNatRevDo = (s, a, uid) => {
        if (!uid || uid === '__no') return; const h = myHero(s);
        if (findCharacter(s, uid)) dealDamage(s, { src: h.uid, tgt: uid, amt: 1, dt: 'Nature', ability: true });
        dealDamage(s, { src: h.uid, tgt: h.uid, amt: 1, sp: 1, dt: 'Nature' });
    };
    EK.rlStaticDo = (s, a, uid) => {
        if (!uid || uid === '__no' || !findCharacter(s, uid)) return;
        setFlag(s, 't:static');
        dealDamage(s, { src: myHero(s).uid, tgt: uid, amt: 3, dt: 'Nature', ability: true });
        addPE(s, 1, { k: 'rlOverload', n: 2, untilTurn: s.turn + 2, used: false });
    };
    EK.rlReservoirYes = (s, a, v) => { if (!v) return; drawCards(s, getPlayer(s, 1), 2); addPE(s, 1, { k: 'rlOverload', n: 2, untilTurn: s.turn + 2, used: false }); };
    EK.rlTotemBack = (s, a, v) => {
        if (!v) return; const p = getPlayer(s, 1); if (getReadyRes(p) < 2) return;
        const list = p.graveyard.filter(c => CARDS[c.id] && CARDS[c.id].totem); if (!list.length) return;
        payRes(p, 2);
        if (list.length === 1) return EK.rlTotemPick(s, {}, list[0].uid);
        ask(s, { pid: 1, prompt: tr('Totemic Mastery: Welches Totem nimmst du auf die Hand?'), src: 'Totemic Mastery', opts: list.map(c => ({ label: c.name, v: c.uid, ai: c.cost || 0 })), k: 'E:rlTotemPick', a: {} });
    };
    EK.rlTotemPick = (s, a, uid) => { const p = getPlayer(s, 1), i = p.graveyard.findIndex(c => c.uid === uid); if (i < 0) return; const c = p.graveyard.splice(i, 1)[0]; p.hand.push(c); L(s, tr`✦ Totemic Mastery: ${c.name} kommt auf die Hand.`, '', 1); };
    // Aktivierbare Artefakte (Kampfleiste): nur in deinem Zug, ohne offene Entscheidung und mit leerer Kette – wie Tränke
    R.artUsable = (s, id) => { const a = R.art(id); return !!(a && a.use && R.canUsePotion(s) && hasArt(s, id) && a.use.can(s)); };
    R.useArtifact = function (s, id) {
        const a = R.art(id); if (!R.artUsable(s, id)) return false;
        let ok = false; try { ok = !!a.use.go(s); } catch (e) { ok = false; }
        return ok;
    };
    // Nach dem Mulligan (roguelike.js): Cartographer's Compass, Tome of the Kirin Tor
    R.afterMulligan = function (s) {
        if (!s || !s.rl) return;
        for (const a of artList(s)) if (a.afterMulligan) { try { a.afterMulligan(s); } catch (e) { } }
    };
    R.artById = {};
    R.ARTIFACTS.forEach(a => { R.artById[a.id] = a; });
    R.BOSS_ARTIFACTS.forEach(a => { R.artById[a.id] = a; if (!R.EFFECTS[a.id]) R.EFFECTS[a.id] = { ...a, kind: 'art' }; });
    // Boss-Beute (Nutzer): 2 spezifische und 1 universelles, die der Run noch nicht hat. Spezifische für bestimmte Karten
    // (Waffen, Rüstungen, Heilung, Schadensfähigkeiten) nur, wenn das Deck mindestens 2 passende Karten hat; reicht das nicht, wird aufgefüllt.
    const BOSS_NEED = {
        boss_crystal: cd => cd.type === 'Ability' && dealsDmgText(cd),
        boss_whetstone: cd => cd.type === 'Weapon',
        boss_plating: cd => cd.type === 'Armor',
        boss_chalice: cd => /\bheal/i.test(cd.text || '')
    };
    R.BOSS_NEED = BOSS_NEED;
    R.bossArtifacts = function (run) {
        const owned = new Set(run.artifacts || []);
        const deck = (run.deck || []).map(e => CARDS[R.baseIdOf ? R.baseIdOf(e.id) : e.id]).filter(Boolean);
        const fits = a => { const f = BOSS_NEED[a.id]; return !f || deck.filter(cd => { try { return f(cd); } catch (e) { return false; } }).length >= 2; };
        const free = R.BOSS_ARTIFACTS.filter(a => !owned.has(a.id));
        const spec = free.filter(a => a.bossKind === 'spec'), uni = free.filter(a => a.bossKind === 'uni');
        const specPick = R.shuffle(spec.filter(fits)).concat(R.shuffle(spec.filter(a => !fits(a)))).slice(0, 2);
        const uniPick = R.shuffle(uni).slice(0, 1);
        let out = specPick.concat(uniPick);
        if (out.length < 3) out = out.concat(R.shuffle(free.filter(a => out.indexOf(a) < 0)).slice(0, 3 - out.length));   // ein Topf leer: aus dem anderen auffüllen
        return R.shuffle(out).map(a => a.id);
    };
    // Kartenbelohnungen: Collector's Eye zeigt 1 Karte mehr
    R.rewardExtraOf = run => (run.artifacts || []).reduce((n, id) => { const a = R.art(id); return n + ((a && a.rewardExtra) || 0); }, 0);
    R.rewardOffer = run => R.REWARD_OFFER + R.rewardExtraOf(run);
    // Extra-Karte durch Collector's Eye (Nutzer 05.12.2026): mindestens Uncommon, nach dem Boss Rare oder Epic (wie der Boss-Pool)
    R.EXTRA_RARITIES = ['Uncommon', 'Rare', 'Epic', 'Legendary'];
    R.BOSS_EXTRA_RARITIES = ['Rare', 'Epic'];
    R.noMulligan = run => (run.artifacts || []).some(id => { const a = R.art(id); return !!(a && a.noMulligan); });
    R.art = id => R.artById[id] || null;
    R.artIconUrl = a => (a && a.icon) ? ('WoW Icon Pack/' + encodeURI(a.icon)) : '';
    R.artIconHtml = a => (a && a.icon)
        ? `<img src="${R.artIconUrl(a)}" alt="" loading="lazy" onerror="this.style.display='none'">`
        : '✦';
    // Klasse (eine oder mehrere) und Fraktion des Helden ("Nur für Allianz-Helden", "Nur für Schurken und Druiden")
    R.artAllowed = function (a, run) {
        if (a.cls) { const c = R.heroClassOf(run); if (Array.isArray(a.cls) ? a.cls.indexOf(c) < 0 : a.cls !== c) return false; }
        if (a.faction) { const cd = run && CARDS[run.hero]; const f = (cd && cd.faction) || (run && run.faction); if (f !== a.faction) return false; }
        if (a.race) { const r = ' ' + R.heroRaceOf(run) + ' '; if (!a.race.some(k => r.indexOf(' ' + k + ' ') >= 0)) return false; }   // Volk des Helden
        // Streng: nie ohne passende Karten anbieten, auch nicht als Lückenfüller (Lamina ohne Fernkampfwaffen ist wirkungslos)
        if (ART_NEED_STRICT.has(a.id) && run && run.deck) {
            const f = ART_NEED[a.id];
            if (run.deck.map(e => CARDS[R.baseIdOf(e.id)]).filter(cd => { try { return cd && f(cd); } catch (e) { return false; } }).length < (ART_NEED_MIN[a.id] || 2)) return false;
        }
        return true;
    };
    const ART_NEED_STRICT = new Set(['quiver', 'art_flurry', 'art_ironwall']);   // Flurry: "nur möglich zu erhalten, wenn Aldor im Deck sind" (Nutzer 04.12.2026)
    const ART_NEED_MIN = { art_ironwall: 1 };                                    // Improved Shield Block: "wenn ein Schild im Deck ist" (Nutzer 04.12.2026)
    R.availableArtifacts = function (run, n, opts) {
        const owned = new Set(run.artifacts || []);
        // Keine Akt-Bindung (Nutzer 05.12.2026): jedes Artefakt kann in jedem Akt erscheinen.
        let list = R.ARTIFACTS.filter(a => R.artAllowed(a, run) && !owned.has(a.id));
        // Ereignis "Das verbotene Ritual": nur seltene oder bessere Artefakte; mit Wahrscheinlichkeit legendaryChance ist eines davon legendär.
        if (opts && opts.minRarity === 'rare') {
            const rares = R.shuffle(list.filter(a => a.rarity === 'rare')), legs = R.shuffle(list.filter(a => a.rarity === 'legendary'));
            const withLeg = legs.length && Math.random() < (opts.legendaryChance || 0);
            const out = (withLeg ? legs.slice(0, 1) : []).concat(rares);
            return out.concat(withLeg ? legs.slice(1) : legs).slice(0, n).map(a => a.id);
        }
        // Artefakte für bestimmte Karten (Rasse, Klasse, Pets, Totems …) nur, wenn das Deck mindestens 2 davon hat.
        const deck = (run.deck || []).map(e => CARDS[R.baseIdOf(e.id)]).filter(Boolean);
        const fits = a => { const f = ART_NEED[a.id]; return !f || deck.filter(cd => { try { return f(cd); } catch (e) { return false; } }).length >= (ART_NEED_MIN[a.id] || 2); };
        // Gewichtet nach Seltenheit (gewöhnlich häufig, legendär selten; im 1. Akt noch seltener)
        const wOf = a => R.TIER_WEIGHT[a.tier] || 1;   // Fundgewicht nach Seltenheit: Gewöhnlich 4, Ungewöhnlich 3, Selten 2, Episch 1 (Nutzer)
        const draw = arr => {
            const pool = arr.slice(), out = [];
            while (pool.length && out.length < n) {
                const tot = pool.reduce((x, a) => x + wOf(a), 0);
                let r = Math.random() * tot, i = 0;
                for (; i < pool.length - 1; i++) { r -= wOf(pool[i]); if (r <= 0) break; }
                out.push(pool.splice(i, 1)[0]);
            }
            return out;
        };
        const good = draw(list.filter(fits)), rest = good.length < n ? draw(list.filter(a => !fits(a))) : [];
        return good.concat(rest).slice(0, n).map(a => a.id);
    };
    const tagIs = t => cd => !!(cd.limitTags && cd.limitTags[t] !== undefined);
    const raceNeed = r => cd => cd.type === 'Ally' && isRace(cd, r);
    const pairNeed = (r1, r2) => cd => cd.type === 'Ally' && raceOf2(cd, r1, r2);
    const clsNeed2 = (k1, k2) => cd => cd.type === 'Ally' && (isClass(cd, k1) || isClass(cd, k2));
    const ART_NEED = {
        pet_slot: isPetCard, pet_bond: isPetCard, pet_call: isPetCard,
        totem_cost: cd => cd.totem, totem_slot: cd => cd.totem, art_totems: cd => cd.totem, art_natrev: cd => cd.totem,
        aura_slot: tagIs('Aura'), seal_slot: tagIs('Seal'), form_draw: tagIs('Form'),
        demon_bond: isDemon, demon_cost: isDemon,
        troll_cost: raceNeed('Troll'), troll_atk: raceNeed('Troll'), troll_hp: raceNeed('Troll'), orc_berserk: raceNeed('Orc'),
        draenei_inspire: raceNeed('Draenei'), undead_cost: raceNeed('Undead'), human_hp: raceNeed('Human'), dwarf_protector: raceNeed('Dwarf'),
        nightelf_elusive: raceNeed('Night Elf'), bloodelf_ping: raceNeed('Blood Elf'), tauren_atk: raceNeed('Tauren'), gnome_draw: raceNeed('Gnome'),
        // Klassen-Paar-Artefakte: Verbündete einer der beiden Klassen im Deck
        cls_pa_pr: clsNeed2('Paladin', 'Priest'), cls_ma_wl: clsNeed2('Mage', 'Warlock'), cls_sh_dr: clsNeed2('Shaman', 'Druid'),
        cls_wa_dk: clsNeed2('Warrior', 'Death Knight'), cls_hu_ro: clsNeed2('Hunter', 'Rogue'),
        art_ironwall: cd => isShieldCard(cd),
        art_callwild: isPetCard, art_bos: cd => cd.type === 'Ally' && cardKw(cd, 'protector'),
        art_edward: cd => cd.type === 'Ability' && isOngoing(cd),
        art_echoskull: cd => { const e = R.effectOf(cd); return !!(e && /^(Beim Ins-Spiel-Kommen|Wenn diese Karte stirbt)/.test(e.text || '')); },
        art_unity: cd => cd.type === 'Ally' && !!cd.race,
        // Völker-Paar-Artefakte: mindestens 2 Verbündete eines der beiden Völker im Deck
        race_ne_dr: pairNeed('Night Elf', 'Draenei'), race_hu_dr: pairNeed('Human', 'Draenei'), race_dw_gn: pairNeed('Dwarf', 'Gnome'),
        race_or_ta: pairNeed('Orc', 'Tauren'), race_or_tr: pairNeed('Orc', 'Troll'), race_ud_be: pairNeed('Undead', 'Blood Elf'),
        art_flurry: cd => cd.reputation === 'Aldor',                          // Flurry: nur mit Aldor-Karten (Nutzer 04.12.2026)
        quiver: cd => cd.type === 'Weapon' && cd.slot === 'Ranged'          // Ancient Sinew Wrapped Lamina: braucht Fernkampfwaffen (Nutzer 30.11.2026)
    };
    R.ART_NEED = ART_NEED;
    R.starterArt = clsKey => { const c = R.classByKey(clsKey); return c ? c.art : null; };
    // Erste Artefaktwahl im Run (Nutzer 09.12.2026: nach der Heldenwahl, vor den Startkarten): 5 zur Wahl – das Klassen-Artefakt,
    // ein zum Helden passendes Völker- oder Klassen-Duo-Artefakt (Völker-Duos nur der eigenen Fraktion) und 3 zufällige.
    // Nur Gewöhnliche und Ungewöhnliche (Stufe 1–2). Das Deck ist noch leer: Artefakte, die bestimmte Karten
    // brauchen (ART_NEED), gibt es hier nur als Duo – deren Verbündete bringen die Duo-Themen im Draft.
    R.FIRST_ART_N = 5;
    R.firstArtifacts = function (run) {
        const owned = new Set(run.artifacts || []);
        const ok = a => (a.tier === 1 || a.tier === 2) && R.artAllowed(a, run) && !owned.has(a.id);
        const fac = (CARDS[run.hero] && CARDS[run.hero].faction) || run.faction;
        const own = R.starterArt(run.clsKey), out = [];
        if (own && !owned.has(own) && R.art(own)) out.push(own);
        const hc = R.heroClassOf(run);
        const fitsHero = id => R.DUO_FACTION[id] ? R.DUO_FACTION[id] === fac : (R.DUO_CLASSES[id] || []).includes(hc);   // Völker-Duo: eigene Fraktion; Klassen-Duo: eigene Klasse
        const duos = R.ARTIFACTS.filter(a => ok(a) && R.DUO_THEMES.some(d => d[0] === a.id) && fitsHero(a.id));
        if (duos.length) out.push(R.pick(duos).id);
        const wOf = a => R.TIER_WEIGHT[a.tier] || 1;
        const pool = R.ARTIFACTS.filter(a => ok(a) && !ART_NEED[a.id] && !out.includes(a.id));
        while (out.length < R.FIRST_ART_N && pool.length) {
            let r = Math.random() * pool.reduce((x, a) => x + wOf(a), 0), i = 0;
            for (; i < pool.length - 1; i++) { r -= wOf(pool[i]); if (r <= 0) break; }
            out.push(pool.splice(i, 1)[0].id);
        }
        return R.shuffle(out);
    };
    R.maxHpBonus = () => 0;

    // ---------------------------------------------------------------- Engine-Hooks
    function artCost(s, pid, card) {
        if (!s || !s.rl || !card || card.type === 'Hero' || card.type === 'Quest') return 0;
        if (pid !== 1) {                                                                    // Gegner: seine aufgewerteten Karten und Eigenschaften, keine Artefakte
            if (!pid) return 0;
            let v = R.cardCost(s, pid, card);
            for (const et of R.eliteTraits(s)) if (et.cost) v += (et.cost(s, pid, card) || 0);
            return v;
        }
        let v = R.cardCost(s, pid, card), m1 = 0;
        for (const a of artList(s)) if (a.cost) { const d = a.cost(s, pid, card) || 0; if (a.costMin1 || (R.EFFECTS[a.id] && R.EFFECTS[a.id].costMin1)) m1 += d; else v += d; }
        if (m1 < 0) m1 = Math.max(m1, Math.min(0, 1 - (card.cost || 0)));                 // "mindestens (1)" (Diplomacy-Prinzip), gemeinsam gedeckelt
        return v + m1;
    }
    function artStat(s, c, kind) {
        if (!s || !s.rl || !c) return 0;
        let v = 0;
        const pid = ctrlOf(s, c);
        for (const a of artList(s)) if (a.stat) v += (a.stat(s, c, kind) || 0);
        v += R.cardStat(s, c, kind);
        for (const et of R.eliteTraits(s)) if (et.stat) v += (et.stat(s, c, kind) || 0);
        if (pid && c.type === 'Hero' && kind === 'hp') {
            const p = getPlayer(s, pid);
            for (const e of p.hero.armors.concat(p.hero.weapons)) if (e.rlHeroHp) v += e.rlHeroHp;
        }
        return v;
    }
    function artDmgPre(s, o) {
        if (!s || !s.rl || !o) return;
        // Wächter-Aufwertung von Fähigkeiten: gepufferter Schadensschutz
        const gp = o.tgt === s.p1.hero.uid ? 1 : o.tgt === s.p2.hero.uid ? 2 : 0;          // Gegner-Aufwertungen: auch der Gegner-Held
        if (gp && o.amt > 0) {
            const g = pes(s, gp, 'rlGuard').find(m => !m.used);
            if (g) { const v = Math.min(g.v || 0, o.amt); o.amt -= v; g.v -= v; if (g.v <= 0) g.used = true; }
        }
        R.cardDmgPre(s, o);
        for (const a of artList(s)) if (a.dmgPre) a.dmgPre(s, o);
        for (const et of R.eliteTraits(s)) if (et.dmgPre) et.dmgPre(s, o);                 // Eigenschaften des Gegners (Elementarer Zorn)
    }
    function artEvt(s, name, d) {
        if (!s || !s.rl) return;
        // "1x pro Zug" gilt je Zug (auch im gegnerischen Zug): Flags und Zugzähler bei jedem Zugbeginn zurücksetzen
        if (name === 'startOfTurn' && d) {
            if (s.rl.f) for (const k of Object.keys(s.rl.f)) if (k.indexOf('t:') === 0) delete s.rl.f[k];
            s.rl.plays = 0; s.rl.spells = 0; s.rl.draws = 0; s.rl.alliesIn = 0; s.rl.dts = []; s.rl.strikes = [];
            s.rl.rsTurn = s.turn;                                                           // Ready-Step dieses Zuges ist vorbei
        }
        if (name === 'startOfTurn' && d && d.pid === 1) {
            // Überladung: Ressourcen im nächsten Zug erschöpfen
            const o = pes(s, 1, 'rlOverload').filter(m => !m.used);
            for (const m of o) {
                exhaustRes(s, 1, m.n || 2); m.used = true; L(s, tr`⚡ Überladung erschöpft Ressourcen.`, '', 1);
            }
        }
        // Zähler für Zauber-/Kombo-Artefakte (nur deine Karten)
        if (name === 'cardPlayed' && d && d.pid === 1) {
            s.rl.plays = (s.rl.plays || 0) + 1;
            if (d.card && d.card.type === 'Ability') s.rl.spells = (s.rl.spells || 0) + 1;
        }
        // Aufwertungs-Effekte, die an einzelnen Karten hängen (nicht an Artefakten)
        R.cardEvt(s, name, d);
        for (const et of R.eliteTraits(s)) if (et[name]) { try { et[name](s, name === 'died' ? (d && d.snap) : d, d); } catch (e) { } }
        for (const a of artList(s)) {
            const fn = name === 'startOfTurn' ? (a.startTurn || a.startOfTurn)
                : (name === 'endTurn' || name === 'endOfTurn') ? (a.endTurn || a.endOfTurn) : a[name];
            if (!fn) continue;
            try {
                if (name === 'startOfTurn' || name === 'endTurn' || name === 'endOfTurn') fn(s, d ? d.pid : 0, d);
                else if (name === 'cardPlayed') fn(s, d ? d.pid : 0, d ? d.card : null, d);
                else if (name === 'allyEnters') fn(s, d ? d.pid : 0, d ? d.uid : null, d);
                else if (name === 'died') fn(s, d ? d.snap : null, d);      // Artefakte erwarten den Snapshot direkt
                else fn(s, d);
            } catch (e) { /* ein Artefakt darf nie das Spiel blockieren */ }
        }
    }
    // Wird von roguelike.js nach dem Aufbau des Kampfes aufgerufen (z. B. "Quests kosten 1 weniger").
    R.battleStart = function (s) {
        if (!s || !s.rl) return;
        s.rl.rsTurn = s.turn;                                                                // Zug 1 hat keinen Ready-Step (Horn of Winter, Flurry)
        for (const a of artList(s)) if (a.battleStart) { try { a.battleStart(s); } catch (e) { } }
        for (const et of R.eliteTraits(s)) {   // Elite "Blood Pact": zusätzliche verdeckte Ressource für den Gegner
            // verdeckte Start-Ressourcen sind immer "Legend of Mount Hyjal" und kommen nicht aus dem Deck (Nutzer 09.12.2026)
            if (et.startRes) { const p2 = getPlayer(s, 2); for (let i = 0; i < et.startRes; i++) p2.resources.push({ card: makeCardInst(R.START_RES_CARD, false, 2), faceUp: false, exhausted: false }); }
            if (et.battleStart) { try { et.battleStart(s); } catch (e) { } }
        }
        R.bossStartPlay(s);
    };
    // Boss-Karten, die von Spielbeginn an ausliegen (boss.startPlay): direkt ins Spiel, ohne Kette und ohne Kosten; tm = dauerhafter Schutz
    R.bossStartPlay = function (s) {
        if (!s || !s.rl || !s.rl.boss) return;
        const b = R.scen(s.rl.scen); const list = b && b.boss && b.boss.startPlay; if (!list) return;
        const p2 = getPlayer(s, 2);
        for (const e of list) {
            if (!CARDS[e.id]) continue;
            const c = makeCardInst(e.id, false, 2); c.owner = 2; c.joinedTurn = s.turn; c.exhausted = false;
            for (const k of e.tm || []) addTM(c, { k });
            if (c.type === 'Weapon') p2.hero.weapons.push(c);
            else if (c.type === 'Armor' || c.type === 'Item') p2.hero.armors.push(c);
            else p2.ongoing.push(c);
        }
    };
    R.installHooks = function () {
        if (R._hooksInstalled) return;
        R._hooksInstalled = true;
        R.installRitualHooks();
        R.installLeaderHooks();
        // Libram of Hope: dein umgedrehter Held hat "Einmal pro Kampf: (4) … decke deinen Helden wieder auf" – echte Kraft (nutzbar, wann immer du Priorität hast)
        if (typeof HERO_GRANTS !== 'undefined' && typeof FX_GRANT !== 'undefined') {
            FX_GRANT.rlLibram = { key: 'rlLibram', label: tr('(4): 2 Schaden heilen, Held wieder aufdecken (Libram of Hope)'), cost: 4,
                selfCost: s => setFlag(s, 'b:libram'),
                resolve: s => {
                    const hurt = allChars(s).filter(c => (c.damage || 0) > 0);
                    if (hurt.length) rlChooseChar(s, tr('Libram of Hope: Von welchem Charakter heilst du 2 Schaden?'), 'Libram of Hope', hurt, 'E:rlLibramUp', {}, c => ctrlOf(s, c) === 1 ? Math.min(2, c.damage) : -5);
                    else EK.rlLibramUp(s, {}, null);
                } };
            HERO_GRANTS.push((s, h) => (s && s.rl && h && h.flipped && !h.masterHero && ctrlOf(s, h) === 1 && hasArt(s, 'idol') && !flag(s, 'b:libram')) ? ['rlLibram'] : []);
            // Pandamonium: "Einmal pro Zug darfst du (3) zahlen …" – Kraft deines Helden, nutzbar, wann immer du Priorität hast
            FX_GRANT.rlPanda = { key: 'rlPanda', label: tr('(3): Pandaren-Token (Pandamonium)'), cost: 3,
                selfCost: s => setFlag(s, 't:panda'),
                resolve: s => { makeToken(s, 9804, 1); } };
            HERO_GRANTS.push((s, h) => (s && s.rl && h && ctrlOf(s, h) === 1 && hasArt(s, 'art_panda') && !flag(s, 't:panda')) ? ['rlPanda'] : []);
            // Broken Mana Citrine: "Einmal pro Kampf: Mache bis zu 3 deiner Ressourcen bereit."
            FX_GRANT.rlCitrine = { key: 'rlCitrine', label: tr('Bis zu 3 Ressourcen bereit machen (Broken Mana Citrine)'), cost: 0,
                selfCost: s => setFlag(s, 'b:citrine'),
                resolve: s => rlReadyResStep(s, 3, 'Broken Mana Citrine', tr('Broken Mana Citrine: Welche Ressource machst du bereit?')) };
            HERO_GRANTS.push((s, h) => (s && s.rl && h && ctrlOf(s, h) === 1 && hasArt(s, 'art_bcitrine') && !flag(s, 'b:citrine') && getPlayer(s, 1).resources.some(r => r.exhausted)) ? ['rlCitrine'] : []);
            // Smoke Bomb: "Einmal pro Zug und nur in deinem Zug kannst du (1) zahlen …"
            FX_GRANT.rlSmoke = { key: 'rlSmoke', label: tr('(1): Verstohlenheit für einen Charakter (Smoke Bomb)'), cost: 1,
                selfCost: s => setFlag(s, 't:smoke'),
                resolve: s => rlChooseChar(s, tr('Smoke Bomb: Welcher Charakter deiner Gruppe erhält Verstohlenheit?'), 'Smoke Bomb', partyOf(s.p1).filter(Boolean), 'E:rlSmokeDo', {}, c => c.type === 'Ally' ? atkOf(s, c) : 0) };
            HERO_GRANTS.push((s, h) => (s && s.rl && h && ctrlOf(s, h) === 1 && s.activePlayer === 1 && hasArt(s, 'smoke') && !flag(s, 't:smoke')) ? ['rlSmoke'] : []);
        }
        COST_MODS.push((s, pid, card) => artCost(s, pid, card));
        R.installCurseHooks();
        NO_POWERS.push((s, c) => !!(s && s.rl && c && c.tm && c.tm.length && hasTM(s, c, 'rlSilenced')));   // Silvermoon Silence: Kartentext verloren
        STAT_MODS.push((s, c, kind) => artStat(s, c, kind));
        DMG_PRE.push((s, o) => artDmgPre(s, o));
        // Überarbeitete Artefakte (29.11.2026): Assault, Schlüsselwörter, Gestalten, Zuschlagkosten, Untargetable, leeres Deck,
        // Friedhof→Hand (Contagion), Spielen aus dem Friedhof (Animate Dead), Questkosten (Map of the Ancients)
        const mine1 = s => !!(s && s.rl);
        if (typeof ASSAULT_EXTRA !== 'undefined') ASSAULT_EXTRA.push((s, c) => mine1(s) ? artList(s).reduce((n, a) => n + (a.assault ? a.assault(s, c) || 0 : 0), 0) : 0);
        if (typeof KW_GAIN !== 'undefined') KW_GAIN.push((s, c, k) => mine1(s) && !!c && artList(s).some(a => a.kw && a.kw(s, c, k)));
        if (typeof FORM_KEEP !== 'undefined') FORM_KEEP.push((s, pid) => mine1(s) && pid === 1 && artList(s).some(a => a.keepForms));
        if (typeof STRIKE_MODS14 !== 'undefined') STRIKE_MODS14.push((s, pid, w) => {
            if (!mine1(s) || pid !== 1 || !w) return 0;
            let d = tms(s, w, 'rlStrikeLess').length ? -1 : 0;
            for (const a of artList(s)) if (a.strikeMod) d += a.strikeMod(s, w) || 0;
            return d;
        });
        if (typeof UNTARGET_OK !== 'undefined') UNTARGET_OK.push((s, c, byPid, card) => mine1(s) && !R._noSpec && byPid === 1 && !!card && card.type === 'Ability'
            && !!c && c.type === 'Ally' && !flag(s, 't:specsight') && artList(s).some(a => a.specSight));
        if (typeof NO_DECK_LOSS !== 'undefined') NO_DECK_LOSS.push((s, p) => mine1(s) && p.id === 1 && artList(s).some(a => a.noDeckLoss));
        if (typeof GY_TO_HAND !== 'undefined') GY_TO_HAND.push((s, c, owner) => {
            if (!mine1(s) || owner !== 1 || !hasArt(s, 'art_contagion') || flag(s, 't:contagion2') || c.type !== 'Ability' || !isOngoing(c)) return false;
            setFlag(s, 't:contagion2'); L(s, tr`✦ Contagion: ${c.name} kommt statt in den Friedhof auf deine Hand.`, '', 1); return true;
        });
        if (typeof GY_PLAY_OK !== 'undefined') GY_PLAY_OK.push((s, pid, card, owner) => mine1(s) && pid === 1 && owner === 1 && s.activePlayer === 1
            && !!card && card.type === 'Ally' && hasArt(s, 'gravecaller') && !flag(s, 't:animdead'));
        // Boss-Artefakte: Banner of the Regiment (höchstens N Verbündete; nur Spielen ist gesperrt, Tokens aus Effekten nicht), Chalice of Light (+1 Heilung)
        if (typeof PLAY_BLOCK14 !== 'undefined') PLAY_BLOCK14.push((s, pid, card) => {
            if (!mine1(s) || pid !== 1 || !isAllyCard(card)) return null;
            const lim = artList(s).reduce((m, a) => a.maxAllies ? Math.min(m, a.maxAllies) : m, Infinity);
            return (lim !== Infinity && getPlayer(s, 1).allies.length >= lim) ? tr`Banner of the Regiment: Du kontrollierst schon ${lim} Verbündete.` : null;
        });
        if (typeof HEAL_EXTRA !== 'undefined') HEAL_EXTRA.push((s, healer, t) => (mine1(s) && healer && ctrlOf(s, healer) === 1)
            ? artList(s).reduce((n, a) => n + (a.healExtra || 0) + (a.healPlus ? a.healPlus(s, healer, t) || 0 : 0), 0) : 0);
        if (typeof QUEST_COST_MODS !== 'undefined') QUEST_COST_MODS.push((s, p, card) => (mine1(s) && p.id === 1 && hasArt(s, 'atlas') && card && (s.rl.mapq || {})[card.uid] === s.turn) ? 1 : 0);
        const evts = ['startOfTurn', 'endOfTurn', 'cardPlayed', 'allyEnters', 'died', 'damaged', 'healed', 'attacks', 'defends',
            'resEnters', 'questDone', 'drew', 'cardDiscarded', 'discarded', 'destroyed', 'resTurnedDown', 'resDestroyed',
            'strike', 'protects', 'targeted', 'exhausted', 'readied', 'combatEnd', 'heroFlipped', 'inspired', 'entersPlay',
            'left', 'skippedDraw', 'dmgPrevented', 'armorPrevented', 'sabotages', 'proposes', 'combosRemoved', 'heroBecomes',
            'nextEndOfTurn', 'handLeft', 'dmg', 'heroFlipPowerDone', 'damagePut'];
        evts.forEach(n => onEvt(n, (s, d) => artEvt(s, n, d)));
        // Wächter über die Zone "aus dem Spiel entfernt" (CR 415.7): erkennt jedes Entfernen, egal auf welchem Weg
        STATE_FIX.push(s => {
            if (!s.rl) return false;
            let hit = false;
            for (const p of [s.p1, s.p2]) {
                const seen = (s.rl.rmSeen || (s.rl.rmSeen = {}))[p.id] || 0;
                if (p.removed.length < seen) s.rl.rmSeen[p.id] = p.removed.length;
                if (p.removed.length <= seen) continue;
                const fresh = p.removed.slice(seen); s.rl.rmSeen[p.id] = p.removed.length;
                for (const c of fresh) {
                    if (c.isToken) continue;
                    for (const a of artList(s)) if (a.removedFromGame) { try { a.removedFromGame(s, { pid: p.id, card: c }); hit = true; } catch (e) { } }
                }
            }
            return hit && !!(s._batch && s._batch.length);
        });
        EK['rlReady'] = (s, a) => { const c = findCharacter(s, a.uid); if (c) readyCard(s, c); };
        EK['rlReadyResN'] = (s, a) => { let k = 0; for (const r of getPlayer(s, a.pid).resources) { if (k >= a.n) break; if (r.exhausted) { r.exhausted = false; k++; } } if (k) L(s, tr`✦ ${k} Ressourcen werden bereit.`, '', a.pid); };
        EK['rlAoe'] = (s, a) => { const pid = a.pid || 1; for (const c of getOpponent(s, pid).allies.slice()) dealDamage(s, { src: getPlayer(s, pid).hero.uid, tgt: c.uid, amt: a.amt, dt: a.dt || 'Fire', ability: true }); };
        // Insightful Earthstorm Diamond: Hand im eigenen Zug leer → ziehe 1 (höchstens 3-mal pro Zug)
        EK['rlEmptyHand'] = (s) => {
            const p = getPlayer(s, 1); if (!s.rl || s.activePlayer !== 1 || p.hand.length || !p.deck.length) return;
            if (s.rl.ehT !== s.turn) { s.rl.ehT = s.turn; s.rl.ehN = 0; }
            if (s.rl.ehN >= 3) return;
            s.rl.ehN++; drawCards(s, p, 1); L(s, tr`✦ Insightful Earthstorm Diamond: ziehe 1 Karte.`, '', 1);
        };
        EK['rlImp'] = (s) => { if (!s.gameOver) makeToken(s, 9801, 2); };      // Elite "Seelenernte": Felhunter Demon (offizieller Token 1/1, Ryno) in die Gruppe des Gegners
        // Eigenschaft "Kriegshorde": Angreifer eines gegnerischen Orgrimmar Grunts hat Conspicuous -> jeder Charakter des Gegners darf den Grunt schützen
        if (typeof PROTECT_FOR !== 'undefined') PROTECT_FOR.push((s, c, def) => !!def && def.id === 254 && ctrlOf(s, def) === 2 && ctrlOf(s, c) === 2
            && R.eliteTraits(s).some(t => t.id === 'el_warhorde'));
        EK['rlGrunt'] = (s) => { if (!s.gameOver) makeToken(s, 254, 2); };   // Elite "Grunt-Nachschub": Orgrimmar Grunts (ID 254) als Token in die Gruppe des Gegners
        // Eigenschaft "Hinterhalt": darf einen Charakter seiner Wahl erschöpfen und ihm 1 Nahkampfschaden zufügen
        EK['rlAmbush'] = (s) => {
            if (s.gameOver) return;
            const cands = [s.p1, s.p2].flatMap(p => [p.hero, ...p.allies]).filter(c => c && findCharacter(s, c.uid)).map(c => c.uid);
            mayPick(s, 2, tr('Hinterhalt: Einen Charakter erschöpfen und ihm 1 Nahkampfschaden zufügen?'), tr('Hinterhalt'), cands, 'E:rlAmbushDo', {},
                u => { const l = locate(s, u); if (!l) return -9; const v = aiTargetValue(s, 2, u, true); return l.pid === 2 ? -Math.abs(v) - 1 : v + (l.c.exhausted ? 0 : 1); });
        };
        EK['rlAmbushDo'] = (s, a, v) => {
            const c = v ? findCharacter(s, v) : null; if (!c) return;
            L(s, tr`✦ Hinterhalt: ${c.name} wird erschöpft und erleidet 1 Nahkampfschaden.`, '', 2);
            exhaust(s, c);
            dealDamage(s, { src: getPlayer(s, 2).hero.uid, tgt: c.uid, amt: 1, dt: 'Melee' });
        };
        // Eigenschaft "Schlachtruf-Drill": kein Shout in der Gruppe -> einen Shout aus dem Friedhof kostenlos ausspielen (Pflicht; bei verschiedenen wählt die KI)
        const isShout = c => !!c && c.type === 'Ability' && (c.subtypes || []).includes('Shout');
        EK['rlShoutDrill'] = (s) => {
            if (s.gameOver) return; const p2 = getPlayer(s, 2);
            if (p2.ongoing.some(isShout)) return;
            const kinds = []; p2.graveyard.filter(isShout).forEach(c => { if (!kinds.some(x => x.name === c.name)) kinds.push(c); });
            if (!kinds.length) return;
            if (kinds.length === 1) { EK.rlShoutDrillPlay(s, {}, kinds[0].uid); return; }
            ask(s, { pid: 2, prompt: tr('Schlachtruf-Drill: Welchen Shout ausspielen?'), src: tr('Schlachtruf-Drill'), opts: kinds.map(c => ({ label: c.name, v: c.uid, ai: c.cost || 0 })), k: 'E:rlShoutDrillPlay', a: {} });
        };
        EK['rlShoutDrillPlay'] = (s, a, v) => {
            const p2 = getPlayer(s, 2), i = p2.graveyard.findIndex(c => c.uid === v); if (i < 0) return;
            const card = p2.graveyard.splice(i, 1)[0];
            L(s, tr`✦ Schlachtruf-Drill: ${card.name} wird kostenlos aus dem Friedhof ausgespielt.`, '', 2);
            s.chainPrep = { kind: 'card', pl: 2, card, targets: null, extra: {}, firstTarget: null, fromGy: 2, altPaid: true, altAsked: true };
            q(s, { op: 'call', k: 'E:prepItem', a: {} });
        };
        // Eigenschaft "Elementarer Zorn": am Ende seines Zuges einem eigenen Verbündeten einen Stapel geben (Pflicht; stapelbar; KI: Rest-Leben + ATK)
        EK['rlElemWrath'] = (s) => {
            if (s.gameOver) return; const al = getPlayer(s, 2).allies; if (!al.length) return;
            if (al.length === 1) { EK.rlElemWrathDo(s, {}, al[0].uid); return; }
            ask(s, { pid: 2, prompt: tr('Elementarer Zorn: Welcher Verbündete erhält einen Stapel?'), src: tr('Elementarer Zorn'),
                opts: al.map(c => ({ label: c.name, v: c.uid, ai: hpOf(s, c) - (c.damage || 0) + atkOf(s, c) })), k: 'E:rlElemWrathDo', a: {} });
        };
        EK['rlElemWrathDo'] = (s, a, v) => {
            const c = v ? findCharacter(s, v) : null; if (!c || ctrlOf(s, c) !== 2) return;
            const m = tms(s, c, 'rlElemZorn')[0];
            if (m) m.v = (m.v || 1) + 1; else addTM(c, { k: 'rlElemZorn', v: 1 });
            L(s, tr`✦ Elementarer Zorn: ${c.name} hat jetzt ${R.elemStacks(s, c)} Stapel.`, '', 2);
        };
        EK['rlElemWrathHit'] = (s, a) => {
            const src = findCharacter(s, a.src), t = findCharacter(s, a.tgt); if (!src || !t || s.gameOver) return;
            const n = R.elemStacks(s, src); if (!n) return;
            L(s, tr`✦ Elementarer Zorn: ${src.name} fügt ${t.name} ${n} Naturschaden zu.`, '', 2);
            dealDamage(s, { src: src.uid, tgt: t.uid, amt: n, dt: 'Nature' });
        };
        // Eigenschaft "Leerenwächter": darf 1 Schaden von einem eigenen Verbündeten heilen (KI: der mit dem meisten Schaden)
        EK['rlVoidWarden'] = (s) => {
            if (s.gameOver) return;
            const hurt = getPlayer(s, 2).allies.filter(c => (c.damage || 0) > 0).map(c => c.uid); if (!hurt.length) return;
            mayPick(s, 2, tr('Leerenwächter: 1 Schaden von einem Verbündeten heilen?'), tr('Leerenwächter'), hurt, 'E:rlVoidWardenDo', {},
                u => { const c = findCharacter(s, u); return c ? (c.damage || 0) + 1 : -9; });
        };
        EK['rlVoidWardenDo'] = (s, a, v) => {
            const c = v ? findCharacter(s, v) : null; if (!c || ctrlOf(s, c) !== 2) return;
            L(s, tr`✦ Leerenwächter: ${c.name} heilt 1 Schaden.`, '', 2);
            heal(s, getPlayer(s, 2).hero.uid, c.uid, 1);
        };
        // Eigenschaft "Schlächter": darf allen Charakteren 1 Nahkampfschaden zufügen. KI: lohnt sich, wenn mehr Wert beim Spieler stirbt als beim Gegner
        // (eigene Überlebende zählen mit, wenn Berserker sie stärker macht).
        EK['rlSlaughter'] = (s) => {
            if (s.gameOver) return; const p1 = getPlayer(s, 1), p2 = getPlayer(s, 2);
            const rem = c => hpOf(s, c) - (c.damage || 0), val = c => 3 + (c.cost || 0) + atkOf(s, c);
            const bers = R.eliteTraits(s).some(t => t.id === 'el_berserker');
            let sc = 0;
            for (const c of p1.allies) sc += rem(c) <= 1 ? val(c) : 0.3;
            for (const c of p2.allies) sc += rem(c) <= 1 ? -val(c) : (bers ? 1 : -0.3);
            sc += rem(p1.hero) <= 1 ? 1000 : 1;
            ask(s, { pid: 2, prompt: tr('Schlächter: Allen Charakteren außer dem eigenen Helden 1 Nahkampfschaden zufügen?'), src: tr('Schlächter'), auto: false,
                opts: [{ label: tr('Ja'), v: 1, ai: sc }, { label: tr('Nein'), v: 0, ai: 0 }], k: 'E:rlSlaughterDo', a: {} });
        };
        EK['rlSlaughterDo'] = (s, a, v) => {
            if (!v || s.gameOver) return;
            L(s, tr`✦ Schlächter: Alle Charaktere außer dem Helden des Gegners erleiden 1 Nahkampfschaden.`, '', 2);
            for (const c of [getPlayer(s, 1).hero, ...getPlayer(s, 1).allies, ...getPlayer(s, 2).allies]) dealDamage(s, { src: null, srcPl: 2, tgt: c.uid, amt: 1, dt: 'Melee' });
        };
        // Eigenschaft "Höllenfunke": zerstörter Felhunter des Gegners -> 1 Schattenschaden an einem Ziel-Helden oder -Verbündeten (Pflicht)
        EK['rlHellspark'] = (s) => {
            if (s.gameOver) return;
            mustPick(s, 2, tr('Höllenfunke: 1 Schattenschaden an welchem Ziel?'), tr('Höllenfunke'), targetCands(s, 2, CH), 'E:rlHellsparkDo', {});
        };
        EK['rlHellsparkDo'] = (s, a, v) => {
            const c = v ? findCharacter(s, v) : null; if (!c || s.gameOver) return;
            L(s, tr`✦ Höllenfunke: ${c.name} erleidet 1 Schattenschaden.`, '', 2);
            dealDamage(s, { src: null, srcPl: 2, tgt: c.uid, amt: 1, dt: 'Shadow' });
        };
        EK['rlpingMe'] =(s, a) => dealDamage(s, { src: s.p2.hero.uid, tgt: s.p1.hero.uid, amt: a.amt, dt: 'Shadow', ability: true });
        EK['rlReadyRes'] = (s, a) => { const r = getPlayer(s, a.pid).resources.find(x => x.exhausted); if (r) { r.exhausted = false; L(s, tr`✦ Mana Citrine: Eine Ressource wird bereit.`, '', a.pid); } };
        EK['rlEternal'] = (s, a, v) => {
            if (!v) return;
            const p = getPlayer(s, a.pid); const i = p.graveyard.findIndex(x => x.uid === a.uid); if (i < 0) return;
            const c = p.graveyard.splice(i, 1)[0]; p.deck.push(deckId(c)); shuffleInPlace(p);
            L(s, tr`↺ ${c.name} wird in das Deck gemischt (Eternal).`, '', a.pid);
        };
        EK['rlOrb'] = (s, a, v) => { const p = getPlayer(s, a.pid); if (v && p.deck.length > 1) p.deck.unshift(p.deck.pop()); };
        EK['rlDeathRattle'] = (s, a) => { const p = getPlayer(s, a.pid); const c = p && p.graveyard.find(x => x.uid === a.uid); const e = c && R.effectOf(c); if (e && e.dr) R.upFire(s, c, e, a.pid, () => e.dr(s, c, a.pid)); };
        EK['rlreturnCard'] = (s, a) => R.returnToHand(s, a.uid, a.pid);
        EK['rlmakeToken'] = (s, a) => makeToken(s, a.id, a.pid);
        EK['rladdCard'] = (s, a) => { const p = getPlayer(s, a.pid); if (p && p.hand.length < 10 && CARDS[a.id]) p.hand.push(makeCardInst(a.id, false, p.id)); };
        EK['rlhealHero'] = (s, a) => { const p = getPlayer(s, a.pid); heal(s, p.hero.uid, p.hero.uid, a.amt); };
        EK['rlheroDamage'] = (s, a) => { const p = getPlayer(s, a.pid); dealDamage(s, { src: p.hero.uid, tgt: p.hero.uid, amt: a.amt, sp: p.id, dt: a.dt }); };
        // a.via: Aufwertung, aus der der Schaden kommt (upFire) – nur Anzeige
        EK['rlpingEnemy'] = (s, a) => pingEnemy(s, a.amt, a.dt, !!a.allies, a.pid || 1, a.via);
        EK['rlpingHero'] = (s, a) => { const o = getOpponent(s, a.pid); dealDamage(s, { src: getPlayer(s, a.pid).hero.uid, tgt: o.hero.uid, amt: a.amt, dt: a.dt || 'Arcane', ability: true, ...(a.via ? { via: a.via } : {}) }); };
        EK['rlpingUid'] = (s, a) => { const c = findCharacter(s, a.uid); if (c) dealDamage(s, { src: getPlayer(s, a.pid || 1).hero.uid, tgt: c.uid, amt: a.amt, dt: a.dt || 'Melee', ability: true, ...(a.via ? { via: a.via } : {}) }); };   // Quelle: dein Held (vorher fügte sich das Ziel den Schaden selbst zu)
    };

    // ---------------------------------------------------------------- Gegner-Decks (Archetypen)
    // Gegner spielen normale, legale Decks, wie sie auch ein Spieler bauen könnte: ein Held aus den Sets
    // des Akts, Karten nur aus dem Pool des Akts. Jeder Archetyp hat ein Thema (Rasse, Schlüsselwort,
    // Schadensart …), das etwa die Hälfte des Decks ausmacht – so zeigt jeder Gegner eine Deck-Idee.
    // theme(cd) liefert ein Gewicht (0 = gehört nicht zum Thema). cls/faction/race: bevorzugter Held.
    const tx = (cd, re) => re.test(cd.text || '');
    const rc = (cd, r) => cd.race === r || (cd.allyTypes || []).indexOf(r) >= 0;
    const dmgOf = (cd, t) => cd.atkType === t || new RegExp(t + ' damage', 'i').test(cd.text || '');
    R.ARCHETYPES = [
        // ---- Akt 1: Azeroth, Dark Portal, Outland
        { id: 'orc_horde', act: 1, name: 'Orc-Kriegshorde', cls: ['Warrior', 'Shaman', 'Hunter', 'Warlock', 'Rogue'], faction: 'Horde', race: 'Orc',
          blurb: 'Orcs mit Ferocity stürmen sofort los. Billige Angreifer und Waffen setzen dich vom ersten Zug an unter Druck.',
          theme: cd => (rc(cd, 'Orc') ? 3 : 0) + (tx(cd, /Ferocity/) ? 2 : 0) },
        { id: 'dwarf_wall', act: 1, name: 'Zwergen-Schildwall', cls: ['Warrior', 'Paladin', 'Priest', 'Hunter'], faction: 'Alliance', race: 'Dwarf',
          blurb: 'Zwerge mit Protector halten die Linie, Rüstungen verhindern Schaden. Wer hier durch will, braucht Geduld oder Entfernung.',
          theme: cd => (rc(cd, 'Dwarf') ? 3 : 0) + (tx(cd, /Protector/) ? 2 : 0) + (cd.type === 'Armor' ? 1 : 0) },
        { id: 'beast_pack', act: 1, name: 'Jäger-Rudel', cls: ['Hunter'], faction: null,
          blurb: 'Pets und Long-Range: Der Jäger kämpft aus der Distanz, während sein Rudel deine Allies festhält.',
          theme: cd => (cd.isPet ? 3 : 0) + (tx(cd, /Long-Range/) ? 2 : 0) + (cd.type === 'Weapon' && cd.slot === 'Ranged' ? 2 : 0) },
        { id: 'pyromancer', act: 1, name: 'Feuer-Magier', cls: ['Mage', 'Warlock', 'Shaman'], faction: null,
          blurb: 'Feuerschaden direkt ins Gesicht: Fireball, Flammen und brennende Allies. Halte dein Leben im Blick.',
          theme: cd => (dmgOf(cd, 'Fire') ? 3 : 0) },
        { id: 'combo_rogue', act: 1, name: 'Schatten und Kombos', cls: ['Rogue'], faction: null,
          blurb: 'Combo-Karten füllen den Friedhof, Finishing Moves wie Eviscerate verwandeln sie in Schaden. Stealth schützt den Schurken.',
          theme: cd => ((cd.subtypes || []).indexOf('Combo') >= 0 ? 3 : 0) + (tx(cd, /Finishing Move/) ? 3 : 0) + (tx(cd, /Stealth/) ? 1 : 0) },
        { id: 'nelf_elusive', act: 1, name: 'Nachtelfen-Hinterhalt', cls: ['Druid', 'Hunter', 'Rogue', 'Warrior', 'Priest'], faction: 'Alliance', race: 'Night Elf',
          blurb: 'Nachtelfen mit Elusive weichen jedem Kampf aus und treffen dort, wo du keinen Protector hast.',
          theme: cd => (rc(cd, 'Night Elf') ? 3 : 0) + (tx(cd, /Elusive/) ? 2 : 0) },
        { id: 'forsaken_shadow', act: 1, name: 'Kult der Verlassenen', cls: ['Priest', 'Warlock', 'Rogue', 'Mage'], faction: 'Horde', race: 'Undead',
          blurb: 'Untote und Schattenschaden: Die Verlassenen zermürben dich langsam und holen ihre Toten zurück.',
          theme: cd => (rc(cd, 'Undead') ? 3 : 0) + (dmgOf(cd, 'Shadow') ? 2 : 0) + (tx(cd, /graveyard/i) ? 1 : 0) },
        { id: 'totem_circle', act: 1, name: 'Totem-Kreis', cls: ['Shaman'], faction: null,
          blurb: 'Totems sind Allies, die nicht angreifen, aber jeden Zug wirken: heilen, schießen, schützen. Zerstöre sie früh.',
          theme: cd => (cd.totem ? 4 : 0) + (rc(cd, 'Tauren') || rc(cd, 'Draenei') ? 1 : 0) + (dmgOf(cd, 'Nature') ? 1 : 0) },
        { id: 'stormwind_guard', act: 1, name: 'Sturmwind-Garde', cls: ['Paladin', 'Warrior', 'Priest', 'Mage'], faction: 'Alliance', race: 'Human',
          blurb: 'Menschen in Reih und Glied: viele solide Allies, Heilung und Protector. Ein Deck, das breit spielt.',
          theme: cd => (rc(cd, 'Human') ? 3 : 0) + (tx(cd, /Protector/) ? 1 : 0) + (tx(cd, /\bheal/i) ? 1 : 0) },
        { id: 'adventurers', act: 1, name: 'Abenteurer-Gilde', cls: null, faction: null, quests: 7,
          blurb: 'Viele Quests als Ressourcen: Wer sie abschließt, zieht Karten und holt Belohnungen. Ein Deck, das in die Breite wächst.',
          theme: cd => (cd.type === 'Quest' ? 4 : 0) + (tx(cd, /\bdraw/i) ? 1 : 0) },
    ];
    R.archById = id => R.ARCHETYPES.find(a => a.id === id) || null;
    // Helden für Gegner: aus den Sets bis zum Akt, mit Klasse und Fraktion, ohne Sonderregeln (Traitor, Deckbau-Regeln)
    R.enemyHeroes = function (act) {
        const sets = new Set(R.actSets(act).concat(R.RAID_SETS));                           // Raid-Sets ohne Ausnahme (Nutzer 02.12.2026)
        return Object.values(CARDS).filter(c => c.type === 'Hero' && typeof c.id === 'number' && !c.isToken && c.class && sets.has(R.setOf(c))
            && (c.faction === 'Alliance' || c.faction === 'Horde') && c.talent !== 'Traitor' && !/Deckbuilding/i.test(c.text || '')
            && !(typeof HERO_DECK_RULES !== 'undefined' && HERO_DECK_RULES[c.id]));
    };
    function themeCards(arch, hero, act) {
        const pool = R.poolFor(hero.class, hero.faction, act, { heroId: hero.id, talent: hero.talent || null, race: hero.race || null, scourge: !!hero.scourge, traitorCards: !!hero.traitorCards, enemy: true });
        return pool.filter(c => (arch.theme(c) || 0) > 0 && (c.type !== 'Quest' || arch.quests) && (c.type !== 'Location' || arch.locations));
    }
    // Passender Held: Klasse/Fraktion/Rasse des Archetyps, unter den Kandidaten der mit den meisten Themenkarten
    R.heroForArch = function (arch, act) {
        let list = R.enemyHeroes(act).filter(h => (!arch.cls || arch.cls.indexOf(h.class) >= 0) && (!arch.faction || h.faction === arch.faction));
        if (!list.length) return null;
        const byRace = arch.race ? list.filter(h => h.race === arch.race) : [];
        if (byRace.length) list = byRace;
        const scored = list.map(h => ({ h, n: themeCards(arch, h, act).length })).filter(x => x.n >= 6);
        if (!scored.length) return null;
        const best = Math.max(...scored.map(x => x.n));
        return R.pick(scored.filter(x => x.n >= best * 0.7)).h;
    };
    // Themen-Deck: etwa 55 % Themenkarten (je bis 2 Kopien, stärkere Themenwerte zuerst), Rest nach Manakurve.
    R.buildThemeDeck = function (arch, hero, act, size, opts = {}) {
        const theme = themeCards(arch, hero, act);
        const rar = c => opts.elite ? ({ Rare: 1, Epic: 2, Legendary: 2.5 }[c.rarity] || 0) : 0;   // Elites: seltenere, stärkere Themenkarten
        const ranked = theme.map(c => ({ c, w: arch.theme(c) + rar(c) + Math.random() * 1.5 }))     // keine Block-Gewichtung (Nutzer 05.12.2026)
            .sort((a, b) => b.w - a.w).map(x => x.c);
        const deck = [], counts = {};
        const add = id => { if ((counts[id] || 0) >= 2 || deck.length >= size) return false; counts[id] = (counts[id] || 0) + 1; deck.push(id); return true; };
        const core = Math.round(size * (opts.share || 0.55));
        for (const c of ranked) { if (deck.length >= core) break; add(c.id); if (deck.length < core) add(c.id); }
        const fill = R.buildDeck(hero.class, hero.faction, size + 10, {
            act, heroId: hero.id, talent: hero.talent || null, scourge: !!hero.scourge, traitorCards: !!hero.traitorCards,
            quests: arch.quests || undefined, locations: arch.locations || undefined
        });
        for (const id of fill) { if (deck.length >= size) break; add(id); }
        return deck;
    };

    // ---------------------------------------------------------------- Feste Gegnerdecks je Szenario (normale Kämpfe)
    // Nutzerwunsch: Gegner von S01 mit festen, handverlesenen Decks (Story "Der Verrat am Regiment"). Elite und Boss bleiben wie sie waren.
    // Jeder Eintrag: Held (hero), Deckliste als Karten-IDs (deck), Spielstil (style). Deck-Namen/Beschreibung laufen durch tr().
    R.FIXED_NORMAL = {
        S01: [
            {
                id: 'patrol', name: 'Orkische Patrouille', hero: 5022, style: 'control', posTrait: 'el_shoutdrill',
                blurb: 'Orkische Soldaten und Schildträger: viele Beschützer, Rüstung und Schlachtrufe.',
                deck: [ // Brigg, Gartok Skullsplitter, 2x Scout Omerrta, 2x Grunt Baranka, 2x Aknot Whetstone, 2x Hur Shieldsmasher, 2x Kam'pah, 2x Karta Foultongue, 2x Hota the Bloodsoaked, 2x Munkin Blackfist, 2x Orkahn of Orgrimmar, Katoka Dreadblade, Drusenna the Vigilant, Saurfang the Younger, 2x Golem Skull Helm, Ornate Adamantium Breastplate, 2x Draconian Deflector, Berserker Bracers, 2x Annihilator, Wraith Scythe, 3x Commanding Shout, 3x Battle Shout, 2x Stalwart Protector, 2x Intervene, Intercept, 2x Revenge, Execute, 2x Torek's Assault, Whirlwind Weapon, 3x Bolstering Our Defenses, 2x Kino the Cold, Shield Bash, Shield Block, Demoralizing Shout, Duty Bound, Bulwark of the Amani Empire, Riot Shield
                    231, 238, 1232, 1212, 8120, 243, 6159, 8136, 4188, 7185, 14186, 12141, 2155, 5175, 290, 1259, 285, 10153, 312, 339, 1118, 1118, 135, 148, 2094, 1121, 1123, 141, 345, 345, 11266, 7242, 7242, 7242, 8138, 8138, 1232, 1212, 8120, 243, 7185, 14186, 6159, 8136, 4188, 135, 1118, 135, 2094, 148, 1123, 147, 11112, 140, 6106, 10155, 11223, 285, 290, 312]
            },
            {
                id: 'deserteur', name: 'Deserteur', hero: 9, style: 'aggro', posTrait: 'el_desertrush',
                blurb: 'Ehemalige Soldaten und Nahkämpfer: billige, schnelle Angreifer.',
                deck: [ // 3x Saurfang the Younger, Kor'kron Warlord, 3x Warlord Goretooth, 3x Karrok Scarrend, 3x Hota the Bloodsoaked, 3x Conqueror Gurzom, 3x Katoka Dreadblade, 3x Guardian Steelhorn, 3x Wysko, 3x Vindicator Kentho, 3x Outrider Zarg, 3x Spectral Tiger, 2x Battle Shout, 2x Charge, 2x Cleave, 2x Execute, 2x Heroic Strike, 2x Mocking Blow, 2x Intercept, 2x Slam, 2x Annihilator, 2x Iceblade Hacker, 2x Stronghold Gauntlets, 2x For the Horde!, 2x Torek's Assault, Hidden Enemies
                    12146, 268, 2167, 2167, 4188, 4188, 11167, 11167, 12141, 12141, 240, 240, 4209, 4209, 6181, 1227, 1227, 2193, 135, 137, 138, 141, 142, 144, 1121, 1124, 312, 328, 300, 344, 344, 345, 345, 1302, 12146, 2193, 6181, 268, 1124, 137, 141, 142, 144, 1121, 312, 328, 135, 300, 138, 12146, 2193, 12141, 4209, 6181, 11167, 240, 4188, 1227, 268, 2167]
            },
            {
                id: 'sumpfjaeger', name: 'Sumpfjäger', hero: 6012, style: 'midrange', posTrait: 'el_packleader',
                blurb: 'Orkische Jäger, Späher und Begleittiere: Fernkampf und gezielter Schaden.',
                deck: [ // 3x Kagra of the Crossroads, 3x Rogg Dreadnock, 3x Outrider Zarg, 3x Brok Bloodcaller, 3x Boum Headshot, 3x Phase Hound, 3x Fury, 3x Buzz, 3x Scraps, 2x Arcane Shot, 2x Multi-Shot, 3x Immolation Trap, 3x Kill Command, 3x Hunter's Mark, 2x Ancient Bone Bow, 2x Dwarven Hand Cannon, 3x Elven Chain Boots, 2x Torek's Assault, 2x Big Game Hunter, 3x E'sad, 3x Grugthar Sharpblade, 3x Morkad Sharptooth
                    246, 246, 5174, 5174, 1227, 1227, 6148, 6148, 7158, 8087, 8087, 38, 38, 11042, 11042, 4039, 33, 41, 1035, 2030, 7029, 311, 319, 1253, 345, 345, 348, 348, 2157, 2157, 10130, 10130, 10136, 10136, 4039, 7158, 2030, 1035, 7029, 1253, 33, 311, 319, 41, 2157, 5174, 6148, 11042, 246, 10130, 4039, 10136, 1227, 8087, 7158, 38, 2030, 1035, 7029, 1253]
            },
            {
                id: 'schattenklinge', name: 'Schattenklinge', hero: 8014, style: 'aggro', posTrait: 'el_ambush',
                blurb: 'Orkische Assassinen: Heimlichkeit und Hinterhalt.',
                deck: [ // 3x Captain Swash, 3x Grugthar Sharpblade, 3x Kozik Skullcracker, 3x Kagella Shadowmark, 3x Skronk Skullseeker, 3x Bala Silentblade, 3x Aesadonna Al'mere, 3x Uglund Duskrider, 2x Backstab, 2x Eviscerate, 2x Sinister Strike, 3x Ambush, 2x Crippling Poison, 2x Deadly Poison, 2x Stealth, 2x Shiv, 2x Barman Shanker, 2x Fang of the Crystal Spider, 3x Pads of the Dread Wolf, 2x Torek's Assault, Hidden Enemies, 3x Mortok, 3x Bloodblade, 3x Dorzok Shadowhand
                    4179, 4179, 10130, 10130, 13136, 13136, 2166, 2166, 6168, 6168, 226, 5157, 5157, 2190, 2190, 91, 97, 102, 1079, 94, 95, 103, 1087, 315, 320, 1260, 345, 345, 1302, 7184, 7184, 4175, 4175, 12138, 1079, 226, 12138, 1260, 94, 95, 103, 1087, 97, 102, 315, 320, 91, 5157, 1079, 4179, 10130, 13136, 2166, 6168, 226, 7184, 2190, 4175, 12138, 1260]
            },
            {
                id: 'schamane', name: 'Dunkler Schamane', hero: 7014, style: 'midrange', posTrait: 'el_elemwrath',
                blurb: 'Orkische Schamanen: Blitze, Erdschocks und Naturschaden, bis der Held fällt.',
                // Nutzer 07.12.2026: Held Shalu Stormshatter (Elemental); 21 Verbündete, 25 Fähigkeiten (17 mit Naturschaden), 3 Support-Waffen, 3 verschiedene Rüstungen (kein Schild: Zweihandwaffen), 8 Quests
                // Nutzer 12.12.2026: 3x Furious Kalla (braucht Totems, nur 3 im Deck) → je +1 Gurzuk, Cromarius Blackfist, Zugna
                deck: [ // 3x Kino the Cold, 3x Zorm Stonefury, 3x Jurpak, 4x Zugna, Windseer Apprentice, 4x Gurzuk, 4x Cromarius Blackfist,
                        // 4x Chain Lightning, 3x Healing Wave, 2x Flame Shock, 4x Earth Shock, 3x Strength of Earth Totem, 3x Lightning Bolt, 2x Tremor Shock, 2x Elemental Focus, Thunderstorm, Rolling Thunder,
                        // 2x Chilly Slobberknocker, Merciless Gladiator's Gavel, Chromatic Cloak, Ar'tor's Mainstay, Helmet of Ten Storms, 2x Counterattack!, 2x Torek's Assault, 2x Forces of Jaedenar, 2x Corrosion Prevention
                    8138, 8138, 8138, 274, 274, 274, 4193, 4193, 4193, 4187, 7162, 12155, 12155, 12155, 12155, 4187, 4187, 4187, 7162, 7162, 7162,
                    106, 106, 106, 106, 112, 112, 112, 1094, 1094, 2076, 2076, 2076, 2076, 8065, 8065, 8065, 113, 113, 113, 8067, 8067, 108, 108, 13073, 14100,
                    13191, 13191, 10178, 282, 6205, 3014, 343, 343, 345, 345, 4301, 4301, 14255, 14255]
            },
            {
                id: 'hexenmeister', name: 'Verstoßener Hexenmeister', hero: 4013, style: 'control', posTrait: 'el_voidwarden',
                blurb: 'Orkische Hexenmeister und niedere Dämonen: andauernder Schaden und Schwächung.',
                // Nutzer 07.12.2026: wenige zähe Verbündete/Beschützer (Sarmoth, Voidwalker), viele Flüche – der Held ist die Gefahr; Support-Waffen/-Rüstungen, 8 Quests
                deck: [ // 3x Sarmoth, 2x Jek'kresh, 3x Ra'waza Stonetusk, 2x Veline Bladestar, 2x Samuel Harrison,
                        // 3x Unstable Affliction, 3x Siphon Life, 3x Haunt, 3x Curse of Agony, 3x Corruption, 3x Death Coil, 3x Grim Reach, 2x Curse of Doom, 2x Drain Essence, 2x Shadow Bolt, 2x Curse of Weakness, 2x Fel Pact, 2x Life Tap, Curse of Exhaustion,
                        // Headmaster's Charge, Staff of the Ruins, Whitemane's Chapeau, Chromatic Cloak, Magiskull Cuffs, The Darkspeaker's Footpads, 2x Forces of Jaedenar, 2x Against the Illidari, 2x Brother Against Brother, 2x Survey the Land
                    130, 130, 130, 11098, 11098, 6165, 6165, 6165, 14198, 14198, 10142, 10142,
                    2090, 2090, 2090, 4110, 4110, 4110, 11097, 11097, 11097, 121, 121, 121, 120, 120, 120, 2083, 2083, 2083, 8071, 8071, 8071,
                    12079, 12079, 12081, 12081, 132, 132, 10071, 10071, 4106, 4106, 128, 128, 6098,
                    325, 2220, 303, 282, 1255, 11219, 4301, 4301, 6235, 6235, 2231, 2231, 4315, 4315]
            },
        ]
    };

    // Feste Elite-Decks je Szenario (S01). Jede Elite hat eine eigene Eigenschaft (trait, siehe R.ELITE_TRAITS) und ein festes Deck.
    R.FIXED_ELITE = {
        S01: [
            {
                id: 'veteran', name: 'Veteran des Regiments', hero: 9, style: 'aggro', trait: 'el_berserker', trait2: 'el_slaughter',
                blurb: 'Erfahrene orkische Krieger und Berserker: hoher Schaden, starke Einzelkämpfer.',
                deck: [ // 2x "The Painsaw", 2x Hota the Bloodsoaked, 1x Conqueror Gurzom, 2x Katoka Dreadblade, 2x Warlord Goretooth, 2x Saurfang the Younger, 2x Varok Saurfang, High Overlord, 2x Garrosh Hellscream, 1x Overlord Or'barokh, 2x Rak Skyfury, 2x Brigg, 2x Grogmar Deathgore, 2x Gurzuk, 2x Berserker Stance, 2x Champion Stance, 2x Bloodrage, 2x Intensify Rage, 2x Heroic Strike, 2x Cleave, 2x Whirlwind, 2x Execute, 2x Slam, 2x Charge, Halberd of Smiting, Colossal Skull-Clad Cleaver, Warmace of Menethil, Flame Wrath, Singing Crystal Axe, Betrayer of Humanity, 2x Deathdealer Breastplate, 2x Stronghold Gauntlets, 2x Whirlwind Weapon, 2x Torek's Assault, For the Horde!, Hidden Enemies
                    6164, 6164, 4188, 4188, 4187, 11167, 257, 257, 12141, 268, 231, 4187, 3512, 3717, 3717, 136, 5119, 1116, 4116, 142, 138, 5126, 141, 1124, 137, 1275, 14250, 4289, 283, 300, 11266, 11266, 345, 345, 344, 1302, 5175, 11175, 12141, 3512, 6163, 3429, 1116, 268, 231, 1124, 5126, 142, 141, 137, 4116, 12187, 136, 300, 138, 5119, 283, 321, 5175, 11175]
            },
            {
                id: 'hauptmann_leibwache', name: 'Hauptmann der Leibwache', hero: 5022, style: 'control', trait: 'el_grunts', trait2: 'el_warhorde',
                blurb: 'Orkische Schildträger und Schamanen: Verteidigung, Heilung und Kontrolle, dazu stetiger Nachschub an Grunts.',
                deck: [ // 2x Kino the Cold, 2x Huzrula, 2x Orgrimmar Grunts, 2x Grunt Baranka, 2x Aknot Whetstone, 2x Munkin Blackfist, 3x Orkahn of Orgrimmar, 2x Drusenna the Vigilant, 3x Saurfang the Younger, 3x Thrall, Warchief of the Horde, 2x Duty Bound, 2x Commanding Shout, 2x Finishing Shout, 2x Intervene, 2x Intercept, 2x Challenging Shout, 4x Shield Bash, 2x Safeguard, 2x Wraith Scythe, 4x Bulwark of the Amani Empire, Berserker Bracers, Helm of Vital Protection, Legplates of Wrath, Slayer's Waistguard, Greaves of Ancient Evil, Cloak of the Shadowed Sun, Pauldrons of the Crimson Flight, 3x Bolstering Our Defenses, 3x Call to Arms: Warsong Gulch
                    8138, 8138, 11181, 11181, 254, 254, 1212, 1212, 8120, 8120, 7185, 14186, 2155, 5175, 13142, 6106, 1118, 6107, 2094, 1121, 1117, 147, 4120, 147, 10155, 10153, 12173, 3107, 339, 10155, 7242, 7242, 7242, 10190, 10190, 10190, 5175, 13142, 8166, 14186, 2155, 10155, 7185, 6106, 1117, 147, 6107, 11220, 2094, 1121, 4120, 1118, 147, 12171, 339, 10155, 5175, 13142, 2202, 14186]
            },
            {
                id: 'meister_teufelsmagie', name: 'Meister der Teufelsmagie', hero: 13, style: 'midrange', trait: 'el_soulharvest', trait2: 'el_hellspark',
                cardMods: { 7141: 'foe_orc', 8107: 'foe_orc' },   // Ryno the Short und Gladiator Ryno sind hier Orcs statt Gnome, als Aufwertung markiert (Nutzer 26.12.2026)
                blurb: 'Orkische Hexenmeister und Felhunter-Meuten: Jeder Tod nährt die Meute, jedes Opfer schlägt zurück.',
                deck: [ // 2x Snarl Hellwind, 2x Azamoth Deathfang, 3x Tarn Darkwalker, 2x Warbringer Arix'amal, 2x Skorn, Mistress of Shadow, 2x Sek Grimlash, 2x Tor'gor Darkfire, 2x Dread Infernal, 2x Angrida, 2x Ryno the Short, 2x Gladiator Ryno, 3x Sever the Cord, 3x Shadows of Death, 3x Ritual Sacrifice, 2x Curse of Contagion, 2x Curse of Doom, 2x Corruption, 2x Shadow Bolt, 2x Death Coil, 2x Unholy Power, 2x Rain or Pain, 2x Eredar Wand of Obliteration, Cuffs of Devastation, Demonfang Ritual Helm, Devil-Stitched Leggings, Incursion Vestments, 4x Swift Discipline, 2x Hidden Enemies, 2x Poison Water
                    2185, 2185, 11163, 11163, 131, 5180, 5180, 11119, 4254, 259, 5177, 8144, 5111, 5111, 2082, 7141, 1112, 131, 4104, 11119, 12079, 2230, 120, 132, 2083, 7082, 8107, 3219, 8161, 4258, 2230, 2230, 1302, 1302, 1305, 1305, 6101, 7141, 5177, 1112, 8144, 3219, 8107, 2082, 5180, 259, 2083, 4259, 11119, 12079, 2230, 7082, 1112, 131, 120, 132, 11221, 4104, 6101, 4254]
            }
        ]
    };
    // ---------------------------------------------------------------- Gegnerdecks im Spiel bearbeiten
    // Nutzer 15.12.2026: Debug-Galerie zeigt alle festen Gegnerdecks; jedes lässt sich im Deck-Builder bearbeiten (Held und Karten).
    // Die bearbeitete Fassung steht in js/rl_enemy_decks.js (RL_ENEMY_DECKS, im Repo – gilt nach dem Commit für alle) und ersetzt das
    // Deck aus dem Code; ohne Eintrag gilt der Code. Schreiben kann nur der lokale Spiel-Server (.claude/serve.ps1, POST __rldecks):
    // bearbeiten also nur über localhost, online nur ansehen.
    // Schlüssel: 'normal:<Szenario>:<id>', 'elite:<Szenario>:<id>', 'leader:<id>', 'boss:<Szenario>'.
    R.canEditEnemyDecks = () => typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    // Alle festen Gegnerdecks je Szenario: [{ sid, name, decks: [{ key, kind, name, elite, obj }] }] – obj trägt hero und deck
    R.enemyDeckEntries = function () {
        return R.SCENARIOS.concat(R.FINALES).map(sc => {
            const decks = [], add = (key, kind, name, obj, elite) => { if (obj && obj.deck && obj.deck.length) decks.push({ key, kind, name, elite: !!elite, obj }); };
            (R.FIXED_NORMAL[sc.id] || []).forEach(f => add(`normal:${sc.id}:${f.id}`, 'normal', f.name, f));
            if (sc.layout === 'stations') {
                R.LEADERS.filter(l => !l.elite).forEach(l => add('leader:' + l.id, 'leader', l.name, l));
                R.LEADERS.filter(l => l.elite).forEach(l => add('leader:' + l.id, 'leader', l.name, l, true));
            }
            (R.FIXED_ELITE[sc.id] || []).forEach(f => add(`elite:${sc.id}:${f.id}`, 'elite', f.name, f, true));
            if (sc.boss) add('boss:' + sc.id, 'boss', sc.boss.name, sc.boss);
            return { sid: sc.id, name: sc.name, decks };
        }).filter(g => g.decks.length);
    };
    R.enemyDeckLoad = () => (typeof RL_ENEMY_DECKS !== 'undefined' && RL_ENEMY_DECKS) || {};
    R.enemyDeckEdited = key => !!R.enemyDeckLoad()[key];
    // Eigene Fassungen anwenden (beim Laden und nach jedem Speichern); das Deck aus dem Code bleibt in obj._orig
    R.applyEnemyDeckEdits = function () {
        const ov = R.enemyDeckLoad();
        for (const g of R.enemyDeckEntries()) for (const e of g.decks) {
            const o = e.obj;
            if (!o._orig) o._orig = { hero: o.hero, deck: o.deck.slice(), cls: o.cls, faction: o.faction };
            const v = ov[e.key], ok = !!(v && CARDS[v.hero] && Array.isArray(v.cards) && v.cards.length && v.cards.every(id => CARDS[id]));
            const hero = ok ? v.hero : o._orig.hero, heroChanged = o.hero !== hero;
            o.deck = (ok ? v.cards : o._orig.deck).slice();
            o.hero = hero;
            if (e.kind === 'boss') {
                o.cls = ok ? CARDS[hero].class : o._orig.cls; o.faction = ok ? CARDS[hero].faction : o._orig.faction;
                const bid = 900000 + (parseInt(String(g.sid).replace(/\D/g, ''), 10) || 0);   // Boss-Heldenkarte (R.bossHero) neu bauen
                if (heroChanged && CARDS[bid]) { delete CARDS[bid]; R.bossHero(g.sid); }
            }
        }
    };
    // Speichern über den lokalen Server in js/rl_enemy_decks.js (hero = null: Eintrag löschen, das Deck aus dem Code gilt wieder).
    // Promise → true, wenn die Datei geschrieben wurde; erst dann gilt die Änderung auch im laufenden Spiel.
    R.saveEnemyDeck = function (key, hero, cards) {
        if (!R.canEditEnemyDecks()) return Promise.resolve(false);
        const ov = JSON.parse(JSON.stringify(R.enemyDeckLoad()));
        if (hero == null) delete ov[key]; else ov[key] = { hero, cards: cards.slice() };
        // je Deck eine Zeile (lesbare Diffs im Commit)
        const keys = Object.keys(ov).sort();
        const body = keys.length ? '{\n' + keys.map(k => '    ' + JSON.stringify(k) + ': ' + JSON.stringify(ov[k])).join(',\n') + '\n}' : '{}';
        return fetch('__rldecks', { method: 'POST', body }).then(r => {
            if (!r.ok) return false;
            window.RL_ENEMY_DECKS = ov; R.applyEnemyDeckEdits();
            return true;
        }, () => false);
    };
    R.applyEnemyDeckEdits();

    // Kurve innerhalb eines Akts (Nutzer 06.12.2026): row = Zeile der Karte (0 = Zeile 1). Je Schritt nach dem ersten +15 % Leben
    // (15/30/45/60/75 %, Boss in Zeile 6 = +75 %); ab Zeile 3 eine, ab Zeile 5 zwei zusätzliche Start-Ressourcen (nicht kumuliert).
    // Gilt für alle Gegner einschließlich Boss.
    // Ab Akt 2 (Nutzer 06.12.2026; act = Stelle des Akts im Run): je Position zusätzlich +10 % Leben (Position 1 = +10 % … Position 6 = +60 %),
    // immer 2 Start-Ressourcen, und je Position ab Position 2 drei aufgewertete Gegnerkarten (ups: 0/3/6/9/12/15).
    // Nutzer 09.12.2026: 7 Stufen, Boss auf Stufe 7 (+90 % Leben). Start-Ressourcen für BEIDE Spieler: Stufe 1–2 eine, Stufe 3–4 zwei,
    // ab Stufe 5 drei – sie liegen verdeckt bereit (immer "Legend of Mount Hyjal", R.START_RES_CARD), nicht aus dem Deck.
    // Nutzer 11.12.2026: Start-Ressourcen entfernt – kein Spieler beginnt einen Kampf mit Ressourcen (res = 0).
    R.BOSS_ROW = 6;
    R.START_RES_CARD = 1145;
    // Nutzer 26.12.2026: kein Lebensbonus mehr (alle Akte, alle Gegner); stattdessen in jedem Akt je Stufe 3 aufgewertete
    // Gegnerkarten (Stufe 0 keine, Stufe 1 = 3 … Stufe 5 = 15, Boss auf Stufe 6 = 18).
    R.stepScale = function (row, act) {
        const r = Math.max(0, row || 0);
        return { hp: 1, res: 0, ups: 3 * r };
    };
    // Aufwertungen, die Gegnerkarten nie bekommen (Nutzer 06.12.2026): ohne Nutzen für den Gegner (Gold, Run-Wachstum)
    // und Aufwertungen mit Nachteil (Überladung, Blutpreis, Mehrkosten, aus dem Spiel entfernt).
    R.FOE_UP_EXCLUDE = ['up_enter_gold', 'up_death_gold', 'up_attack_gold', 'up_hurt_gold', 'up_start_gold', 'up_play_gold', 'up_gear_gold', 'up_gold_dmg', 'up_res_gold',
        'up_bloodthirst', 'up_master', 'up_overload', 'up_blood', 'up_sentinel', 'up_ephemeral'];
    R.foeCanUpgrade = function (id) {
        const cd = CARDS[id];
        if (!cd || ['Quest', 'Location', 'Hero'].includes(cd.type) || cd.upgradeEffect) return false;
        return !!R.randomUpId(cd, R.FOE_UP_EXCLUDE);
    };
    // n zufällige Karten (Kopien einzeln) des Gegnerdecks mit je einer zufälligen, passenden Aufwertung; Rückgabe = neues Deck
    R.upgradeFoeDeck = function (deck, n) {
        const out = (deck || []).slice();
        if (!(n > 0)) return out;
        const idx = R.shuffle(out.map((id, i) => i).filter(i => R.foeCanUpgrade(out[i]))).slice(0, n);
        for (const i of idx) out[i] = R.upgraded(out[i], R.randomUpId(CARDS[out[i]], R.FOE_UP_EXCLUDE));
        return out;
    };

    // ---------------------------------------------------------------- Gegner
    R.ENEMY_STYLES = ['aggro', 'midrange', 'control'];
    R.enemyFor = function (run, kind) {
        const act = run ? (run.act || 1) : 1;
        const sid = R.scenId(run, act), block = R.scen(sid);
        const floor = run ? (run.row + 1) : 1;
        if (kind === 'boss') {
            const b = block.boss, heroId = R.bossHero(sid), arch = R.archById(b.arch);
            const fixedBoss = b.deck && b.deck.length ? b.deck.slice() : null;     // fester Deck-Plan (Akt 1); sonst noch der alte Archetypen-Weg
            const size = fixedBoss ? fixedBoss.length : (b.deckSize || 34);
            const deck = fixedBoss || (arch ? R.buildThemeDeck(arch, CARDS[heroId], act, size, { share: 0.45 })
                : R.buildDeck(b.cls || 'Warrior', b.faction || 'Horde', size, { act, talent: b.talent, heroId, scourge: !!b.scourge, traitorCards: !!b.traitorCards }));
            return {
                kind, cls: b.cls || 'Warrior', hero: heroId, faction: b.faction || 'Horde',
                name: b.name, title: b.title || '', quote: b.quote || '', deckName: fixedBoss ? b.name : (arch ? arch.name : ''), deckIdea: fixedBoss ? (b.blurb || '') : (arch ? arch.blurb : ''),
                // Leben des Helden; die Kurve im Akt (Zeile 6) kommt in roguelike.js startBattle dazu
                hp: (CARDS[heroId] && CARDS[heroId].hp) || 28, gold: R.GOLD.boss, deckSize: size, trait: b.trait || null,
                trait2: b.trait2 || null,                                                   // zweite Eigenschaft ab Akt 2 (wird je Boss geplant)
                style: 'boss', startRes: b.startRes || 4, isBoss: true, deck
            };
        }
        // Feste Gegnerdecks (normale Kämpfe und Elites): bereits gesehene möglichst nicht wiederholen
        const fixed = (kind === 'elite' ? R.FIXED_ELITE : R.FIXED_NORMAL)[sid];
        if (fixed && fixed.length) {
            const seenFx = new Set((run && run.seenFixed) || []);
            let cf = fixed.filter(f => !seenFx.has(f.id)); if (!cf.length) cf = fixed;
            const f = R.pick(cf), fh = CARDS[f.hero] || CARDS[9], el = kind === 'elite';
            if (run) (run.seenFixed || (run.seenFixed = [])).push(f.id);
            return {
                kind, cls: fh.class, hero: fh.id, faction: fh.faction, name: el ? f.name + ' (Elite)' : f.name, title: fh.name,
                quote: f.blurb, deckName: f.name, deckIdea: f.blurb, arch: null, trait: el ? (f.trait || null) : null,
                // ab Akt 2 (je Gegner geplant): normale Gegner haben ab Position 1 eine Eigenschaft (posTrait), Elites eine zweite (trait2)
                trait2: el ? (f.trait2 || null) : null, posTrait: el ? null : (f.posTrait || null),
                // Leben = Heldenleben: kein Elite-Bonus, keine Akt-Zuschläge (Nutzer 06.12.2026); Kurve im Akt in roguelike.js startBattle
                hp: fh.hp || 28, gold: el ? R.GOLD.elite : R.GOLD.normal,
                deckSize: f.deck.length,
                style: f.style || R.pick(R.ENEMY_STYLES), startRes: el ? 3 : 2, isBoss: false,
                deck: f.deck.map(id => f.cardMods && f.cardMods[id] ? R.upgraded(id, f.cardMods[id]) : id)   // cardMods: feste Änderung einzelner Karten (z. B. Volk), als Aufwertung
            };
        }
        // Archetyp wählen: alle gleich wahrscheinlich, ohne Akt-Gewichtung oder Akt-Filter (Nutzer 05.12.2026); bereits gesehene möglichst nicht wiederholen
        const seen = new Set((run && run.seenArch) || []);
        let cands = R.ARCHETYPES.filter(a => !seen.has(a.id));
        if (!cands.length) cands = R.ARCHETYPES.slice();
        let arch = null, hero = null;
        for (let tries = 0; tries < 12 && !hero; tries++) {
            arch = R.pick(cands); hero = R.heroForArch(arch, act);
            if (!hero) cands = cands.filter(a => a !== arch);
            if (!cands.length) break;
        }
        if (run && arch && hero) (run.seenArch || (run.seenArch = [])).push(arch.id);
        // Keine Akt-Zuschläge und keine Kosten-Verschiebung (Nutzer 06.12.2026)
        const gold = kind === 'elite' ? R.GOLD.elite : R.GOLD.normal, deckSize = kind === 'elite' ? 31 : 28;
        if (!hero) {                                                                        // Rückfall: zufälliges Klassendeck
            const spec = R.pick(block.enemies); hero = CARDS[spec.hero] || CARDS[9]; arch = null;
        }
        const deck = arch ? R.buildThemeDeck(arch, hero, act, deckSize, { elite: kind === 'elite', share: kind === 'elite' ? 0.6 : 0.55 })
            : R.buildDeck(hero.class, hero.faction, deckSize, { act, talent: hero.talent, heroId: hero.id });
        const name = arch ? (kind === 'elite' ? arch.name + ' (Elite)' : arch.name) : R.pick(kind === 'elite' ? block.eliteNames : block.names);
        return {
            kind, cls: hero.class, hero: hero.id, faction: hero.faction, name, title: hero.name,
            quote: arch ? arch.blurb : R.pick(block.banter), deckName: arch ? arch.name : '', deckIdea: arch ? arch.blurb : '', arch: arch ? arch.id : null,
            trait: null,                                                                        // Elite-Eigenschaften folgen einzeln je Elite (R.ELITE_TRAITS ist vorerst leer)
            hp: hero.hp || 28, gold, deckSize,
            style: R.pick(R.ENEMY_STYLES), deck,
            startRes: kind === 'elite' ? 3 : 2,
            isBoss: false
        };
    };

    // ---------------------------------------------------------------- Ereignisse
    // kind wird in roguelike.js ausgewertet. scen legt fest, in welchen Szenarien ein
    // Ereignis vorkommen kann; Ereignisse ohne scen sind überall möglich.
    R.EVENTS = [
        // ---- S01: Sümpfe des Elends – "Der Verrat am Regiment" (20 Ereignisse, Nutzer 09.12.2026). Schritte (do) siehe roguelike.js runEvSteps.
        // Verzögerte Folgen (t: 'delay') sind die Ausnahme und lösen spätestens vor dem Boss aus.
        {
            id: 'battlefield', scen: ['S01'], cat: 'treasure', title: 'Das versunkene Schlachtfeld', icon: '⚔️',
            text: 'Zwischen Schlamm und Wurzeln ragen alte Waffen und Rüstungen hervor. Im trüben Wasser bewegt sich etwas.',
            choices: [
                { do: [{ t: 'hp', v: -5 }, { t: 'potion', n: 1 }, { t: 'gold', v: 30 }], label: 'Gründlich durchsuchen', hint: 'Erleide 5 Schaden. Erhalte einen zufälligen Trank und 30 Gold.' },
                { do: [{ t: 'gold', v: 15 }], label: 'Nur das Offensichtliche nehmen', hint: 'Erhalte 15 Gold.' },
                { do: [{ t: 'remove' }], need: { remove: 1 }, label: 'Die Gefallenen bestatten', hint: 'Entferne eine Karte aus deinem Deck.' }
            ]
        },
        {
            id: 'deserter', scen: ['S01'], cat: 'encounter', title: 'Der verwundete Deserteur', icon: '🩹',
            text: 'Ein schwer verletzter Ork bittet dich um Hilfe. Er behauptet, gegen seinen Willen für den Hauptmann zu arbeiten.',
            choices: [
                { do: [{ t: 'gold', v: -20 }, { t: 'cardPick', n: 3 }], need: { gold: 20 }, label: 'Seine Wunden versorgen', hint: 'Zahle 20 Gold: Wähle eine von drei Karten.' },
                { do: [{ t: 'gold', v: 40 }, { t: 'curse', id: 'RLCURSE_guilt' }], label: 'Ihn ausrauben', hint: 'Erhalte 40 Gold und den Fluch Survivor\'s Guilt.' },
                { do: [{ t: 'delay', in: 2, title: 'Der Deserteur kehrt zurück', text: 'Der Ork, den du hast ziehen lassen, tritt aus dem Nebel. Er hat nicht vergessen, dass du ihn verschont hast.', hint: 'Erhalte 30 Gold und einen zufälligen Trank.', do: [{ t: 'gold', v: 30 }, { t: 'potion', n: 1 }] }],
                    label: 'Ihn ziehen lassen', hint: 'Zwei Schritte später (spätestens vor dem Boss): Erhalte 30 Gold und einen zufälligen Trank.' }
            ]
        },
        {
            id: 'banner', scen: ['S01'], cat: 'pact', title: 'Das vergessene Kriegsbanner', icon: '🚩',
            text: 'Du entdeckst das Banner des gefallenen Regiments. Eine seltsame Kraft geht von ihm aus – und ein schweres Gewicht.',
            choices: [
                { do: [{ t: 'upgrade' }, { t: 'curse', id: 'RLCURSE_burden' }], need: { upgrade: 1 }, label: 'Das Banner tragen', hint: 'Werte eine Karte dauerhaft auf. Erhalte den Fluch Burden.' },
                { do: [{ t: 'gold', v: 45 }], label: 'Das Banner verkaufen', hint: 'Erhalte 45 Gold.' },
                { do: [], label: 'Das Banner zurücklassen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'souls', scen: ['S01'], cat: 'pact', title: 'Die flüsternden Seelen', icon: '👻',
            text: 'Stimmen aus dem Nebel versprechen dir Macht. Sie kennen deinen Namen.',
            choices: [
                { do: [{ t: 'maxhp', v: -6 }, { t: 'artifact', n: 3 }], need: { maxHp: 6 }, label: 'Das Opfer bringen', hint: 'Verliere 6 maximales Leben. Wähle eines von drei Artefakten.' },
                { do: [{ t: 'cardPick', n: 3, rare: true }, { t: 'curse', id: 'RLCURSE_whispers' }], label: 'Den Stimmen lauschen', hint: 'Wähle eine von drei seltenen Karten. Erhalte den Fluch Whispering Voices.' },
                { do: [], label: 'Zurückweichen', hint: 'Die Stimmen verstummen.' }
            ]
        },
        {
            id: 'supplies', scen: ['S01'], cat: 'treasure', title: 'Der verlassene Versorgungsposten', icon: '📦',
            text: 'Zurückgelassene Vorräte könnten dir nützlich sein. Das Lager wurde überstürzt verlassen – über den Kisten summen Mücken.',
            choices: [
                { do: [{ t: 'maxhp', v: 5 }], label: 'Proviant mitnehmen', hint: 'Erhalte +5 maximales Leben.' },
                { do: [{ t: 'potion', n: 2 }, { t: 'gamble', p: 0.5, winText: 'Du verlässt das Lager unbehelligt.', loseText: 'Die Mücken haben dich erwischt. Fieber kriecht dir in die Knochen.', win: [], lose: [{ t: 'curse', id: 'RLCURSE_fever' }] }],
                    label: 'Die Kisten aufbrechen', hint: 'Erhalte zwei zufällige Tränke. 50 %: Erhalte den Fluch Swamp Fever.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'ritual', scen: ['S01'], cat: 'pact', title: 'Das verbotene Ritual', icon: '🔮',
            text: 'Du stößt auf einen verlassenen Ritualplatz. In seiner Mitte liegt ein von dämonischer Energie durchdrungenes Artefakt.',
            choices: [
                { do: [{ t: 'maxhp', v: -8 }, { t: 'artifact', n: 3, minRarity: 'rare', legendaryChance: 0.35 }], need: { maxHp: 8 }, label: 'Das Artefakt berühren', hint: 'Verliere 8 maximales Leben. Wähle eines von drei Artefakten, alle mindestens selten, vielleicht sogar episch.' },
                { do: [{ t: 'remove' }], need: { remove: 1 }, label: 'Das Ritual zerstören', hint: 'Entferne eine Karte aus deinem Deck.' },
                { do: [], label: 'Das Ritual meiden', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'leeches', scen: ['S01'], cat: 'danger', title: 'Der Blutegelteich', icon: '🩸',
            text: 'Ein Kräutersammler schwört, die Egel dieses Teichs saugen nicht nur Blut, sondern auch das Übel aus einem Menschen.',
            choices: [
                { do: [{ t: 'remove' }, { t: 'hp', v: -6 }], need: { remove: 1 }, label: 'Die Egel ansetzen lassen', hint: 'Entferne eine Karte aus deinem Deck. Erleide 6 Schaden.' },
                { do: [{ t: 'hp', v: -4 }, { t: 'gold', v: 35 }], label: 'Egel für den Händler sammeln', hint: 'Erleide 4 Schaden. Erhalte 35 Gold.' },
                { do: [], label: 'Den Teich umgehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'witch', scen: ['S01'], cat: 'lore', title: 'Die Sumpfhexe', icon: '🧙',
            text: 'In einer Hütte auf Stelzen brodelt ein Kessel. Die alte Frau davor lächelt, als hätte sie dich erwartet.',
            choices: [
                { do: [{ t: 'upgrade' }, { t: 'losePotion' }], need: { potion: 1, upgrade: 1 }, label: 'Einen Trank eintauschen', hint: 'Werte eine Karte dauerhaft auf. Gib einen zufälligen Trank ab.' },
                { do: [{ t: 'gold', v: -40 }, { t: 'cleanse', n: 1 }], need: { gold: 40, curse: 1 }, label: 'Einen Fluch lösen lassen', hint: 'Zahle 40 Gold: Entferne einen zufälligen Fluch aus deinem Deck.' },
                { do: [{ t: 'gamble', p: 0.5, winText: 'Das Gebräu brennt in der Kehle – und stärkt dich.', loseText: 'Dir wird schwindelig. Die Hexe kichert.', win: [{ t: 'maxhp', v: 8 }], lose: [{ t: 'curse', id: 'RLCURSE_fever' }] }],
                    label: 'Ihr Gebräu trinken', hint: '50 %: +8 maximales Leben. Sonst: Erhalte den Fluch Swamp Fever.' }
            ]
        },
        {
            id: 'dice', scen: ['S01'], cat: 'danger', title: 'Der Goblin-Würfler', icon: '🎲',
            text: 'Ein Goblin hockt auf einer umgedrehten Kiste und schüttelt einen Becher. „Eine Runde? Nur eine. Ehrenwort."',
            choices: [
                { do: [{ t: 'gold', v: -30 }, { t: 'gamble', p: 0.5, winText: 'Doppelte Sechs! Der Goblin flucht und zahlt.', loseText: 'Der Goblin streicht dein Gold ein und grinst.', win: [{ t: 'gold', v: 75 }], lose: [] }],
                    need: { gold: 30 }, label: 'Um Gold würfeln', hint: 'Zahle 30 Gold. 50 %: Erhalte 75 Gold.' },
                { do: [{ t: 'gamble', p: 0.5, winText: 'Du gewinnst. Der Goblin rückt widerwillig seine Ware heraus.', loseText: 'Du verlierst. Der Goblin drückt dir etwas Verfluchtes in die Hand.', win: [{ t: 'cardPick', n: 3, rare: true }], lose: [{ t: 'curse', n: 1 }] }],
                    label: 'Um seine Ware würfeln', hint: '50 %: Wähle eine von drei seltenen Karten. Sonst: Erhalte einen zufälligen Fluch.' },
                { do: [], label: 'Ablehnen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'shrine', scen: ['S01'], cat: 'lore', title: 'Der versunkene Schrein', icon: '⛩️',
            text: 'Halb im Morast versunken steht ein Schrein aus grünem Stein. Wer hier betet, kehrt verändert zurück.',
            choices: [
                { do: [{ t: 'transform' }], label: 'Beten', hint: 'Wähle eine Karte aus deinem Deck: Sie wird zu einer zufälligen anderen Karte.' },
                { do: [{ t: 'gold', v: -25 }, { t: 'maxhp', v: 7 }], need: { gold: 25 }, label: 'Eine Opfergabe bringen', hint: 'Zahle 25 Gold: Erhalte +7 maximales Leben.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'merchant', scen: ['S01'], cat: 'encounter', title: 'Der fahrende Händler', icon: '🧳',
            text: 'Ein Händler mit zu vielen Zähnen und noch mehr Taschen breitet seine Schätze vor dir aus. Er fragt nicht, wohin du gehst. Er weiß es bereits.',
            choices: [
                { do: [{ t: 'gold', v: -55 }, { t: 'artifact', n: 1 }], need: { gold: 55 }, label: 'Artefakt kaufen', hint: 'Zahle 55 Gold für ein zufälliges Artefakt.' },
                { do: [{ t: 'remove' }, { t: 'gold', v: 'removeCost' }], need: { gold: 'removeCost', remove: 1 }, removeCost: true, label: 'Karte entfernen', hint: 'Zahle {0} Gold, um eine Karte aus deinem Deck zu entfernen.' },
                { do: [], label: 'Weitergehen', hint: 'Der Händler zuckt mit den Schultern.' }
            ]
        },
        {
            id: 'trapper', scen: ['S01'], cat: 'encounter', title: 'Die Fallenstellerin', icon: '🪤',
            text: 'Eine Trollin prüft ihre Fallen am Flussufer. In einer hängt ein prall gefüllter Beutel – offenbar ihr Lohn.',
            choices: [
                { do: [{ t: 'hp', v: -5 }, { t: 'cardPick', n: 3 }], label: 'Ihr beim Ausheben helfen', hint: 'Erleide 5 Schaden. Wähle eine von drei Karten.' },
                { do: [{ t: 'gold', v: 40 }, { t: 'delay', in: 2, icon: '🗡️', title: 'Die Rache der Fallenstellerin', text: 'Ein Pfeil zischt aus dem Schilf. Die Trollin hat deine Spur nie verloren.', hint: 'Erleide 10 Schaden.', do: [{ t: 'hp', v: -10 }] }],
                    label: 'Den Beutel stehlen', hint: 'Erhalte 40 Gold. Zwei Schritte später (spätestens vor dem Boss): Erleide 10 Schaden.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'courier', scen: ['S01'], cat: 'treasure', title: 'Der tote Kurier', icon: '✉️',
            text: 'Ein Bote des Regiments liegt mit dem Gesicht im Schlamm. In seiner Tasche: ein versiegelter Brief mit dem Zeichen des Hauptmanns.',
            choices: [
                { do: [{ t: 'gold', v: 30 }], label: 'Die Botentasche nehmen', hint: 'Erhalte 30 Gold.' },
                { do: [{ t: 'gold', v: 65 }, { t: 'curse', id: 'RLCURSE_betrayal' }], label: 'Den Brief an Spitzel verkaufen', hint: 'Erhalte 65 Gold und den Fluch Betrayal.' },
                { do: [{ t: 'maxhp', v: 4 }], label: 'Den Kurier begraben', hint: 'Erhalte +4 maximales Leben.' }
            ]
        },
        {
            id: 'hydra', scen: ['S01'], cat: 'danger', title: 'Das Nest der Sumpfhydra', icon: '🐍',
            text: 'Zwischen umgestürzten Bäumen liegt ein Nest voller schillernder Eier. Die Mutter ist nicht weit.',
            choices: [
                { do: [{ t: 'hp', v: -10 }, { t: 'artifact', n: 3 }], label: 'Die Eier stehlen', hint: 'Erleide 10 Schaden. Wähle eines von drei Artefakten.' },
                { do: [{ t: 'gamble', p: 0.5, winText: 'Lautlos gleitest du vorbei und findest am Rand des Nests verstreute Münzen.', loseText: 'Ein Kopf der Hydra schnellt aus dem Wasser.', win: [{ t: 'gold', v: 45 }], lose: [{ t: 'hp', v: -7 }] }],
                    label: 'Am Nest vorbeischleichen', hint: '50 %: Erhalte 45 Gold. Sonst: Erleide 7 Schaden.' },
                { do: [], label: 'Einen Umweg nehmen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'prisoner', scen: ['S01'], cat: 'encounter', title: 'Der gefesselte Gefangene', icon: '⛓️',
            text: 'Ein Soldat des Regiments ist an einen Pfahl gebunden. Die Wachen des Hauptmanns haben ihn hier zum Sterben zurückgelassen.',
            choices: [
                { do: [{ t: 'delay', in: 3, icon: '🛡️', title: 'Der Gefangene hält sein Wort', text: 'Der Soldat, den du befreit hast, wartet am Wegesrand. Er hat die Waffenkammer der Verräter geplündert.', hint: 'Werte eine Karte dauerhaft auf.', do: [{ t: 'upgrade' }] }],
                    label: 'Ihn befreien', hint: 'Drei Schritte später (spätestens vor dem Boss): Werte eine Karte dauerhaft auf.' },
                { do: [{ t: 'gold', v: 50 }, { t: 'curse', id: 'RLCURSE_guilt' }], label: 'Ihn dem Hauptmann ausliefern', hint: 'Erhalte 50 Gold und den Fluch Survivor\'s Guilt.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'forge', scen: ['S01'], cat: 'lore', title: 'Die verlassene Feldschmiede', icon: '⚒️',
            text: 'Die Esse der Regimentsschmiede glüht noch. Wer auch immer hier gearbeitet hat, ist überstürzt geflohen.',
            choices: [
                { do: [{ t: 'upgrade' }, { t: 'hp', v: -6 }], need: { upgrade: 1 }, label: 'Selbst schmieden', hint: 'Werte eine Karte dauerhaft auf. Erleide 6 Schaden.' },
                { do: [{ t: 'remove' }, { t: 'gold', v: 20 }], need: { remove: 1 }, label: 'Eine Waffe einschmelzen', hint: 'Entferne eine Karte aus deinem Deck. Erhalte 20 Gold.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'fog', scen: ['S01'], cat: 'danger', title: 'Der Nebel der Verlorenen', icon: '🌫️',
            text: 'Ein fahles Licht tanzt im Nebel und lockt dich vom Pfad. Hinter dir ist der Weg kaum noch zu erkennen.',
            choices: [
                { do: [{ t: 'gamble', p: 0.5, winText: 'Das Licht führt dich zu einem vergessenen Schatz.', loseText: 'Das Licht erlischt. Du irrst stundenlang durch den Morast.', win: [{ t: 'artifact', n: 3 }], lose: [{ t: 'hp', v: -8 }, { t: 'curse', id: 'RLCURSE_burden' }] }],
                    label: 'Dem Licht folgen', hint: '50 %: Wähle eines von drei Artefakten. Sonst: Erleide 8 Schaden und erhalte den Fluch Burden.' },
                { do: [{ t: 'hp', v: 12 }], label: 'Rasten, bis sich der Nebel lichtet', hint: 'Heile 12 Leben.' },
                { do: [], label: 'Am Pfad bleiben', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'standard', scen: ['S01'], cat: 'lore', title: 'Der Geist des Fahnenträgers', icon: '🕯️',
            text: 'Der Geist eines Fahnenträgers steht reglos im Sumpf. Er sucht noch immer sein Regiment.',
            choices: [
                { do: [{ t: 'cleanse', n: 1 }, { t: 'maxhp', v: 4 }], label: 'Ihm Frieden schenken', hint: 'Entferne einen zufälligen Fluch aus deinem Deck. Erhalte +4 maximales Leben.' },
                { do: [{ t: 'duplicate' }, { t: 'maxhp', v: -4 }], need: { maxHp: 4 }, label: 'Seine Kraft annehmen', hint: 'Verdopple eine Karte aus deinem Deck. Verliere 4 maximales Leben.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'caravan', scen: ['S01'], cat: 'treasure', title: 'Die überfallene Karawane', icon: '🐂',
            text: 'Umgestürzte Wagen, verstreute Ware. Zwei Händler haben überlebt und verstecken sich unter einer Plane.',
            choices: [
                { do: [{ t: 'cardPick', n: 3 }, { t: 'gold', v: 15 }], label: 'Die Ware bergen', hint: 'Wähle eine von drei Karten. Erhalte 15 Gold.' },
                { do: [{ t: 'delay', in: 2, icon: '💰', title: 'Der Dank der Händler', text: 'Die Händler, die du in Sicherheit gebracht hast, schicken dir einen Boten mit ihrem Dank.', hint: 'Erhalte 70 Gold.', do: [{ t: 'gold', v: 70 }] }],
                    label: 'Die Händler in Sicherheit bringen', hint: 'Zwei Schritte später (spätestens vor dem Boss): Erhalte 70 Gold.' },
                { do: [], label: 'Weiterziehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'altar', scen: ['S01'], cat: 'pact', title: 'Der Blutaltar', icon: '🩸',
            text: 'Ein Altar aus schwarzem Stein, die Rinnen noch feucht. Hier hat der Hauptmann seinen Pakt besiegelt.',
            choices: [
                { do: [{ t: 'hp', v: -10 }, { t: 'cardPick', n: 3, rare: true }], label: 'Blut opfern', hint: 'Erleide 10 Schaden. Wähle eine von drei seltenen Karten.' },
                { do: [{ t: 'gold', v: 60 }, { t: 'curse', id: 'RLCURSE_whispers' }], label: 'Die Opfergaben stehlen', hint: 'Erhalte 60 Gold und den Fluch Whispering Voices.' },
                { do: [{ t: 'stage', icon: '🪓', title: 'Der Blutaltar', text: 'Du hebst die Axt. Der Stein beginnt zu flüstern: Er bietet dir einen Handel, wenn du ihn verschonst.',
                    choices: [
                        { do: [{ t: 'remove' }, { t: 'curse', n: 1 }], need: { remove: 1 }, label: 'Den Handel annehmen', hint: 'Entferne eine Karte aus deinem Deck. Erhalte einen zufälligen Fluch.' },
                        { do: [{ t: 'cleanse', n: 2 }, { t: 'hp', v: -6 }], label: 'Zuschlagen', hint: 'Entferne bis zu zwei zufällige Flüche aus deinem Deck. Erleide 6 Schaden.' }
                    ] }], label: 'Den Altar zerschlagen', hint: 'Der Altar wehrt sich …' }
            ]
        },

        // ---- S02: Zul'Farrak – "Das Opfer auf der Pyramide" (20 Ereignisse, Nutzer 15.12.2026): je 4 Ritual/Gefahr, je 3 Schatz/Wissen/Pakt/Begegnung.
        // Ritual-Ereignisse ändern den Ritualzähler (Schritt ritual, run.ritual). Kein Swamp Fever in der Wüste.
        {
            id: 'zf_cages', scen: ['S02'], cat: 'ritual', title: 'Die Opferkäfige', icon: '⛓️',
            text: 'Auf den Stufen der Pyramide stehen Käfige voller Gefangener. Die Wachen dösen in der Mittagshitze.',
            choices: [
                { do: [{ t: 'ritual', v: -1 }, { t: 'hp', v: -8 }], need: { ritual: 1 }, label: 'Die Käfige aufbrechen', hint: 'Ritualzähler −1. Erleide 8 Schaden.' },
                { do: [{ t: 'gold', v: -40 }, { t: 'ritual', v: -1 }], need: { gold: 40, ritual: 1 }, label: 'Die Wachen bestechen', hint: 'Zahle 40 Gold: Ritualzähler −1.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_drums', scen: ['S02'], cat: 'ritual', title: 'Die Ritualtrommeln', icon: '🥁',
            text: 'Trommler der Sandwüter schlagen den Takt für das nächste Opfer. Der Rhythmus dringt bis in deine Knochen.',
            choices: [
                { do: [{ t: 'ritual', v: -1 }, { t: 'curse', n: 1 }], need: { ritual: 1 }, label: 'Die Trommeln zerschlagen', hint: 'Ritualzähler −1. Erhalte einen zufälligen Fluch.' },
                { do: [{ t: 'cardPick', n: 3, rare: true }, { t: 'ritual', v: 1 }], label: 'Dem Takt lauschen', hint: 'Wähle eine von drei seltenen Karten. Ritualzähler +1.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_pool', scen: ['S02'], cat: 'ritual', title: 'Der heilige Teich', icon: '🌊',
            text: 'Im heiligen Teich schläft Gahz\'rilla. Am Grund glänzen die Opfergaben vieler Generationen.',
            choices: [
                { do: [{ t: 'ritual', v: -2 }, { t: 'maxhp', v: -6 }], need: { ritual: 1, maxHp: 6 }, label: 'Den Teich mit Basiliskengift verseuchen', hint: 'Ritualzähler −2. Verliere 6 maximales Leben.' },
                { do: [{ t: 'gold', v: 60 }, { t: 'ritual', v: 1 }], label: 'Die Opfergaben herausfischen', hint: 'Erhalte 60 Gold. Ritualzähler +1.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_doubter', scen: ['S02'], cat: 'ritual', title: 'Der zweifelnde Hexendoktor', icon: '💀',
            text: 'Ein Hexendoktor der Sandwüter hält dich an. Er fürchtet Gahz\'rilla mehr als seinen Häuptling.',
            choices: [
                { do: [{ t: 'gold', v: -30 }, { t: 'ritual', v: -1 }, { t: 'potion', n: 1 }], need: { gold: 30, ritual: 1 }, label: 'Ihm Gold für die Flucht geben', hint: 'Zahle 30 Gold: Ritualzähler −1. Erhalte einen zufälligen Trank.' },
                { do: [{ t: 'artifact', n: 3 }, { t: 'ritual', v: 2 }], label: 'Ihn an Ukorz verraten', hint: 'Wähle eines von drei Artefakten. Ritualzähler +2.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_graveyard', scen: ['S02'], cat: 'treasure', title: 'Der Friedhof von Zul\'Farrak', icon: '⚰️',
            text: 'Zwischen den Gräbern regt sich der Sand. Hier und da schiebt sich eine knochige Hand ins Licht.',
            choices: [
                { do: [{ t: 'hp', v: -8 }, { t: 'potion', n: 2 }, { t: 'gold', v: 25 }], label: 'Die Gräber plündern', hint: 'Erleide 8 Schaden. Erhalte zwei zufällige Tränke und 25 Gold.' },
                { do: [{ t: 'gold', v: 20 }], label: 'Die Grabbeigaben am Rand nehmen', hint: 'Erhalte 20 Gold.' },
                { do: [{ t: 'cleanse', n: 1 }], label: 'Die Toten ruhen lassen', hint: 'Entferne einen zufälligen Fluch aus deinem Deck.' }
            ]
        },
        {
            id: 'zf_expedition', scen: ['S02'], cat: 'treasure', title: 'Das Lager der verschollenen Expedition', icon: '⛺',
            text: 'Zerfetzte Zelte aus Gadgetzan, daneben leere Wasserschläuche. Die Forscher sind nie zurückgekehrt.',
            choices: [
                { do: [{ t: 'maxhp', v: 5 }], label: 'Die Vorräte nehmen', hint: 'Erhalte +5 maximales Leben.' },
                { do: [{ t: 'potion', n: 2 }, { t: 'gamble', p: 0.5, winText: 'Du verlässt das Lager unbehelligt.', loseText: 'Unter dem Deckel lauert ein Skorpion. Sein Gift brennt noch lange.', win: [], lose: [{ t: 'curse', n: 1 }] }],
                    label: 'Die Kisten aufbrechen', hint: 'Erhalte zwei zufällige Tränke. 50 %: Erhalte einen zufälligen Fluch.' },
                { do: [{ t: 'gold', v: 40 }], label: 'Die Karte des Expeditionsleiters verkaufen', hint: 'Erhalte 40 Gold.' }
            ]
        },
        {
            id: 'zf_goblinbox', scen: ['S02'], cat: 'treasure', title: 'Die vergrabene Goblin-Kiste', icon: '📦',
            text: 'Eine Kiste mit dem Zeichen des Dampfdruckkartells ragt aus dem Sand. Aus ihrem Inneren tickt es.',
            choices: [
                { do: [{ t: 'gamble', p: 0.5, winText: 'Das Ticken verstummt. In der Kiste liegt Goblin-Technik vom Feinsten.', loseText: 'Die Kiste explodiert dir ins Gesicht.', win: [{ t: 'artifact', n: 3 }], lose: [{ t: 'hp', v: -10 }] }],
                    label: 'Die Kiste öffnen', hint: '50 %: Wähle eines von drei Artefakten. Sonst: Erleide 10 Schaden.' },
                { do: [{ t: 'delay', in: 2, icon: '💰', title: 'Der Finderlohn aus Gadgetzan', text: 'Ein Bote des Kartells holt dich ein. Die Kiste ist sicher angekommen, und das Kartell zahlt pünktlich.', hint: 'Erhalte 70 Gold.', do: [{ t: 'gold', v: 70 }] }],
                    label: 'Die Kiste nach Gadgetzan schicken', hint: 'Zwei Schritte später (spätestens vor dem Boss): Erhalte 70 Gold.' },
                { do: [], label: 'Die Kiste liegen lassen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_scrolls', scen: ['S02'], cat: 'lore', title: 'Die Schriftrollen der Hydromantin', icon: '📜',
            text: 'In einer Nische liegen Velrathas Aufzeichnungen über die Macht des Wassers. Die Tinte schimmert feucht.',
            choices: [
                { do: [{ t: 'upgrade' }, { t: 'hp', v: -6 }], need: { upgrade: 1 }, label: 'Die Schriftrollen studieren', hint: 'Werte eine Karte dauerhaft auf. Erleide 6 Schaden.' },
                { do: [{ t: 'remove' }], need: { remove: 1 }, label: 'Die Schriftrollen verbrennen', hint: 'Entferne eine Karte aus deinem Deck.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_oasis', scen: ['S02'], cat: 'lore', title: 'Die Oase', icon: '🌴',
            text: 'Zwischen den Dünen liegt eine Oase mit klarem Wasser. Dein Spiegelbild darin sieht dich fremd an.',
            choices: [
                { do: [{ t: 'transform' }], label: 'Aus der Oase trinken', hint: 'Wähle eine Karte aus deinem Deck: Sie wird zu einer zufälligen anderen Karte.' },
                { do: [{ t: 'potion', n: 1 }], label: 'Wasser abfüllen', hint: 'Erhalte einen zufälligen Trank.' },
                { do: [{ t: 'hp', v: 12 }], label: 'Im Schatten rasten', hint: 'Heile 12 Leben.' }
            ]
        },
        {
            id: 'zf_forge', scen: ['S02'], cat: 'lore', title: 'Die Schmiede der Sandwüter', icon: '⚒️',
            text: 'In der Esse glüht noch die Kohle. An den Wänden hängen gezackte Klingen der Sandwüter.',
            choices: [
                { do: [{ t: 'duplicate' }, { t: 'gold', v: -30 }], need: { gold: 30 }, label: 'Eine Klinge nachschmieden', hint: 'Zahle 30 Gold: Verdopple eine Karte aus deinem Deck.' },
                { do: [{ t: 'remove' }, { t: 'gold', v: 20 }], need: { remove: 1 }, label: 'Eine Waffe einschmelzen', hint: 'Entferne eine Karte aus deinem Deck. Erhalte 20 Gold.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_mallet', scen: ['S02'], cat: 'pact', title: 'Der Schlägel von Zul\'Farrak', icon: '🔨',
            text: 'Auf einem Altar liegt der Schlägel, mit dem man Gahz\'rilla aus dem Teich ruft. Er ist schwerer, als er aussieht.',
            choices: [
                { do: [{ t: 'artifact', n: 3, minRarity: 'rare', legendaryChance: 0.35 }, { t: 'ritual', v: 2 }], label: 'Den Schlägel nehmen', hint: 'Wähle eines von drei Artefakten, alle mindestens selten, vielleicht sogar episch. Ritualzähler +2.' },
                { do: [{ t: 'ritual', v: -1 }, { t: 'curse', id: 'RLCURSE_burden' }], need: { ritual: 1 }, label: 'Den Schlägel zerbrechen', hint: 'Ritualzähler −1. Erhalte den Fluch Burden.' },
                { do: [], label: 'Den Schlägel liegen lassen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_scale', scen: ['S02'], cat: 'pact', title: 'Die Schuppe der Hydra', icon: '🐉',
            text: 'Am Ufer liegt eine abgestoßene Schuppe Gahz\'rillas, groß wie ein Schild. Sie flüstert, wenn man sie berührt.',
            choices: [
                { do: [{ t: 'upgrade' }, { t: 'curse', id: 'RLCURSE_whispers' }, { t: 'upgrade' }], need: { upgrade: 1 }, label: 'Die Schuppe einarbeiten', hint: 'Werte zwei Karten dauerhaft auf. Erhalte den Fluch Whispering Voices.' },
                { do: [{ t: 'gold', v: 50 }], label: 'Die Schuppe verkaufen', hint: 'Erhalte 50 Gold.' },
                { do: [], label: 'Die Schuppe liegen lassen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_loa', scen: ['S02'], cat: 'pact', title: 'Der Schrein der Loa', icon: '🗿',
            text: 'Ein Schrein der alten Trollgötter. Eine Stimme bietet dir Macht – gegen ein Opfer.',
            choices: [
                { do: [{ t: 'hp', v: -10 }, { t: 'cardPick', n: 3, rare: true }], label: 'Blut opfern', hint: 'Erleide 10 Schaden. Wähle eine von drei seltenen Karten.' },
                { do: [{ t: 'gold', v: -35 }, { t: 'maxhp', v: 7 }], need: { gold: 35 }, label: 'Gold opfern', hint: 'Zahle 35 Gold: Erhalte +7 maximales Leben.' },
                { do: [{ t: 'gold', v: 60 }, { t: 'curse', id: 'RLCURSE_betrayal' }], label: 'Den Schrein entweihen', hint: 'Erhalte 60 Gold und den Fluch Betrayal.' }
            ]
        },
        {
            id: 'zf_bly', scen: ['S02'], cat: 'encounter', title: 'Sergeant Bly', icon: '🗝️',
            text: 'Ein Söldner rüttelt an den Gitterstäben seines Käfigs. „Hol mich hier raus, und meine Leute stehen in deiner Schuld."',
            choices: [
                { do: [{ t: 'delay', in: 3, icon: '🛡️', title: 'Sergeant Bly hält sein Wort', text: 'Bly und seine Leute haben die Waffenkammer der Sandwüter geplündert. Er teilt die Beute mit dir.', hint: 'Werte eine Karte dauerhaft auf.', do: [{ t: 'upgrade' }] }],
                    label: 'Ihn befreien', hint: 'Drei Schritte später (spätestens vor dem Boss): Werte eine Karte dauerhaft auf.' },
                { do: [{ t: 'gold', v: 50 }, { t: 'curse', id: 'RLCURSE_guilt' }], label: 'Ihn den Wachen melden', hint: 'Erhalte 50 Gold und den Fluch Survivor\'s Guilt.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_weegli', scen: ['S02'], cat: 'encounter', title: 'Weegli Lunte', icon: '🧨',
            text: 'Ein Goblin sitzt auf einem Fass voller Pulver und grinst. „Treppe? Welche Treppe? Gib mir eine Minute."',
            choices: [
                { do: [{ t: 'delay', in: 2, icon: '💥', title: 'Weeglis großer Knall', text: 'Ein Donnerschlag erschüttert die Pyramide. Weegli hat eine Treppe gesprengt, und die Wachen fliehen.', hint: 'Ritualzähler −1. Erhalte 30 Gold.', do: [{ t: 'ritual', v: -1 }, { t: 'gold', v: 30 }] }],
                    label: 'Ihn mitnehmen', hint: 'Zwei Schritte später (spätestens vor dem Boss): Ritualzähler −1. Erhalte 30 Gold.' },
                { do: [{ t: 'potion', n: 2 }, { t: 'delay', in: 2, icon: '💣', title: 'Weeglis Rache', text: 'Ein Fass rollt dir vor die Füße. Die Lunte ist schon fast abgebrannt.', hint: 'Erleide 10 Schaden.', do: [{ t: 'hp', v: -10 }] }],
                    label: 'Sein Pulver stehlen', hint: 'Erhalte zwei zufällige Tränke. Zwei Schritte später (spätestens vor dem Boss): Erleide 10 Schaden.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_trader', scen: ['S02'], cat: 'encounter', title: 'Die Händlerin aus Gadgetzan', icon: '🐪',
            text: 'Im Schatten der Stadtmauer rastet eine Karawane. Die Händlerin fragt nicht, was du hier willst.',
            choices: [
                { do: [{ t: 'gold', v: -55 }, { t: 'artifact', n: 1 }], need: { gold: 55 }, label: 'Artefakt kaufen', hint: 'Zahle 55 Gold für ein zufälliges Artefakt.' },
                { do: [{ t: 'remove' }, { t: 'gold', v: 'removeCost' }], need: { gold: 'removeCost', remove: 1 }, removeCost: true, label: 'Karte entfernen', hint: 'Zahle {0} Gold, um eine Karte aus deinem Deck zu entfernen.' },
                { do: [], label: 'Weitergehen', hint: 'Die Händlerin zuckt mit den Schultern.' }
            ]
        },
        {
            id: 'zf_sandstorm', scen: ['S02'], cat: 'danger', title: 'Der Sandsturm', icon: '🌪️',
            text: 'Eine Wand aus Sand rollt über die Stadt. Man sieht kaum die eigene Hand.',
            choices: [
                { do: [{ t: 'gamble', p: 0.5, winText: 'Der Sturm treibt dich zu einem verschütteten Vorrat.', loseText: 'Der Sand schneidet dir ins Gesicht.', win: [{ t: 'cardPick', n: 3 }, { t: 'gold', v: 30 }], lose: [{ t: 'hp', v: -8 }] }],
                    label: 'Durch den Sturm gehen', hint: '50 %: Wähle eine von drei Karten und erhalte 30 Gold. Sonst: Erleide 8 Schaden.' },
                { do: [{ t: 'gamble', p: 0.5, winText: 'Im Sturm schleichst du an den Wachen vorbei und störst das Ritual.', loseText: 'Eine Patrouille entdeckt dich im letzten Moment.', win: [{ t: 'ritual', v: -1 }], lose: [{ t: 'hp', v: -10 }] }],
                    label: 'Die Wachen im Sturm umgehen', hint: '50 %: Ritualzähler −1. Sonst: Erleide 10 Schaden.' },
                { do: [{ t: 'hp', v: 10 }, { t: 'ritual', v: 1 }], label: 'In einer Ruine abwarten', hint: 'Heile 10 Leben. Die Zeit vergeht: Ritualzähler +1.' }
            ]
        },
        {
            id: 'zf_scarabs', scen: ['S02'], cat: 'danger', title: 'Die Skarabäengrube', icon: '🪲',
            text: 'Tausende Skarabäen wimmeln über Thekas Schätze. Ihr Panzer klappert wie Regen auf Stein.',
            choices: [
                { do: [{ t: 'hp', v: -10 }, { t: 'artifact', n: 3 }], label: 'Durch die Grube laufen', hint: 'Erleide 10 Schaden. Wähle eines von drei Artefakten.' },
                { do: [{ t: 'gamble', p: 0.5, winText: 'Am Rand der Grube findest du verstreute Münzen.', loseText: 'Die Skarabäen fallen über dich her.', win: [{ t: 'gold', v: 45 }], lose: [{ t: 'hp', v: -7 }] }],
                    label: 'Am Rand schleichen', hint: '50 %: Erhalte 45 Gold. Sonst: Erleide 7 Schaden.' },
                { do: [], label: 'Einen Umweg nehmen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_zerillis', scen: ['S02'], cat: 'danger', title: 'Zerillis\' Grab', icon: '⚱️',
            text: 'Eine versiegelte Gruft. Dahinter ruht Zerillis, eingewickelt in Binden und Flüche.',
            choices: [
                { do: [{ t: 'gamble', p: 0.5, winText: 'Die Mumie rührt sich nicht. Ihre Grabbeigaben gehören dir.', loseText: 'Zerillis erwacht und schlägt nach dir, bevor du fliehen kannst.', win: [{ t: 'cardPick', n: 3, rare: true }], lose: [{ t: 'hp', v: -6 }, { t: 'curse', id: 'RLCURSE_burden' }] }],
                    label: 'Das Grab öffnen', hint: '50 %: Wähle eine von drei seltenen Karten. Sonst: Erleide 6 Schaden und erhalte den Fluch Burden.' },
                { do: [{ t: 'upgrade' }, { t: 'hp', v: -8 }], need: { upgrade: 1 }, label: 'Die Inschrift abschreiben', hint: 'Werte eine Karte dauerhaft auf. Erleide 8 Schaden.' },
                { do: [], label: 'Weitergehen', hint: 'Nichts geschieht.' }
            ]
        },
        {
            id: 'zf_basilisks', scen: ['S02'], cat: 'danger', title: 'Das Basiliskennest', icon: '🦎',
            text: 'Hier züchtet Antu\'sul seine Basilisken. Wer ihrem Blick begegnet, wird zu Stein.',
            choices: [
                { do: [{ t: 'hp', v: -8 }, { t: 'potion', n: 2 }, { t: 'gold', v: 30 }], label: 'Die Eier stehlen', hint: 'Erleide 8 Schaden. Erhalte zwei zufällige Tränke und 30 Gold.' },
                { do: [{ t: 'gamble', p: 0.5, winText: 'Du erlegst den Basilisken. Sein Fleisch stärkt dich.', loseText: 'Sein Blick streift dich. Ein Teil von dir bleibt kalt wie Stein.', win: [{ t: 'maxhp', v: 6 }], lose: [{ t: 'curse', n: 1 }] }],
                    label: 'Einen Basilisken erlegen', hint: '50 %: Erhalte +6 maximales Leben. Sonst: Erhalte einen zufälligen Fluch.' },
                { do: [], label: 'Einen Umweg nehmen', hint: 'Nichts geschieht.' }
            ]
        }
    ];
    // Ereignis-Arten (Nutzer 13.12.2026): Die Karte zeigt statt „?“ die Art des Ereignisses, der Inhalt bleibt bis zum Betreten verdeckt.
    // Gilt für Szenarien, deren Ereignisse alle ein `cat` haben (bisher S01).
    R.EVENT_CATS = {
        treasure:  { img: 'Miscellaneous/Coin_05.png',      label: 'Schatz',    hint: 'Vor allem Gold, Tränke und Gegenstände.' },
        lore:      { img: 'Miscellaneous/Book_07.png',      label: 'Wissen',    hint: 'Das Deck formen: Karten aufwerten, entfernen, verwandeln oder verdoppeln.' },
        pact:      { img: 'Spells/DemonicPact.png',         label: 'Pakt',      hint: 'Starke Belohnung gegen Fluch, maximales Leben oder Schaden.' },
        encounter: { img: 'Abilities/StudentOfTheMind.png', label: 'Begegnung', hint: 'Figuren, Handel und Folgen, die erst später eintreten.' },
        danger:    { img: 'Abilities/CheatDeath.png',       label: 'Gefahr',    hint: 'Erst Schaden oder Glücksspiel, dann eine Belohnung.' },
        ritual:    { img: 'Spells/RitualOfSacrifice.png',   label: 'Ritual',    hint: 'Den Ritualzähler senken oder für eine Belohnung erhöhen.' }   // nur S02
    };
    R.eventById = id => R.EVENTS.find(e => e.id === id);
    R.eventsFor = sid => R.EVENTS.filter(e => !e.scen || e.scen.includes(sid));

    // Kurzinfo für die Klassenauswahl
    R.classSummary = function (cls) {
        const pool = R.poolFor(cls.en || cls.name, cls.faction);
        return { cards: pool.length, classCards: R.classCards(pool, cls.en || cls.name).length };
    };
})();
