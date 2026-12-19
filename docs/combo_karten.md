# Combo-Karten (kompakt)

Nur Karten mit Combo-Potential (1060 von 6112), sortiert nach comboScore. Erzeugt von `node bin/combocards.js --compact`, Stand 2026-12-18. Combo-Potential = mindestens eine Rolle außer Treibstoff mit Stärke ≥ 2. Rolle:Art = stärkste Rolle (Art = worauf sie sich bezieht, Stärke 1–5), weitere Rollen ab Stärke 2 dahinter. ⚠ = in CARD_ISSUES. Einzelne Karte erklären: `node bin/combocards.js --id <ID|Name>`.

Rollen: payoff (belohnt Karten dieses Zuges), engine (löst bei jeder Karte der Art aus), enabler-cost (Rabatt), enabler-mana (Ressourcen bereit/zusätzlich), draw, tutor (Deck durchsuchen), recursion (Friedhof), bounce (zurück auf die Hand), copy, untap (erneut bereit), extra-turn, token, win.

| Score | Name | Set | Typ | Rolle:Art | Kurz | weitere Rollen |
|---|---|---|---|---|---|---|
| 1.00 | Legacy of Stormrage (24073) | ancients | Ability 7 | **copy**:Fähigkeit 5 | Kopiert jede gespielte Fähigkeit, je Karte | engine:Fähigkeit 4, engine:Ally 3, token:Ally 3 |
| 1.00 | Kalecgos (19021) | elements | Master Hero 21 | **payoff**:Fähigkeit 5 | zählt Karten der Art, die in diesem Zug gespielt wurden, −3 je Karte | copy:Fähigkeit 5, engine:Fähigkeit 4 |
| 1.00 | Malorne the White Stag (24001) | ancients | Master Hero 10 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten | enabler-mana:Ressourcen 3, tutor:Karte 3 |
| 1.00 | Robe of the Magi (33172) | reign | Armor 6 | **copy**:Fähigkeit 5 | Kopiert jede gespielte Fähigkeit, je Karte | engine:Fähigkeit 4, payoff:Ally 2 |
| 1.00 | Stormrage Cover (3019) | onyxia treasure | Armor 2 | **engine**:Fähigkeit (Druid) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3, draw:Karte 2 |
| 1.00 | Adrenaline Rush (4079) | legion | Ability 7 | **enabler-mana**:Ressourcen 5 | Macht alle eigenen Ressourcen bereit | draw:Karte 4 |
| 1.00 | Darkspear Pathfinder (37160) | mists | Ally 3 | **enabler-mana**:Ressourcen 5 | Macht mehrere eigene Ressourcen bereit, je Karte | engine:Karte 4 |
| 1.00 | Divine Illumination (2048) | outland | Ability 1 | **enabler-cost**:Fähigkeit 4 | Rabatt in diesem Zug | fuel:Fähigkeit 3, draw:Karte 2 |
| 1.00 | Furor (6029) | illidan | Ability 3 | **enabler-mana**:Ressourcen 5 | Macht mehrere eigene Ressourcen bereit, je Karte | engine:Fähigkeit (Form) 4 |
| 1.00 | Kinza, Mistress of the Elements (21158) | throne | Ally 5 | **copy**:Fähigkeit 5 | Kopiert jede gespielte Fähigkeit | engine:Fähigkeit 4 |
| 1.00 | Arcane Enlightenment (34012) | caverns treasure | Ability 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | recursion:Fähigkeit 4 |
| 1.00 | Celee Cogfreeze (2114) | outland | Ally 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | draw:Karte 3 |
| 1.00 | Idol of the Shooting Star (12181) | wrathgate | Item 1 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Monstrous Totem (22042) | crown | Ability 3 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | tutor:Ally 4 |
| 1.00 | Trap Mastery (37044) | mists | Ability 3 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | recursion:Karte 4 |
| 1.00 | Alterac Valley (10202) | honor | Location 0 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | recursion:Ally 3 |
| 1.00 | Bladefist's Breadth (4270) | legion | Item 3 | **engine**:Ausrüstung 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Held 3 |
| 1.00 | Bloodfang Hood (3010) | onyxia treasure | Armor 3 | **engine**:Fähigkeit (Rogue) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Cerrik Blooddawn (5159) | betrayer | Ally 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ally 3 |
| 1.00 | Chief Researcher Kartos (7117) | drums | Ally 6 | **enabler-mana**:Ressourcen 5 | Macht alle eigenen Ressourcen bereit, je Karte | engine:Quest 2 |
| 1.00 | Counterattack (33015) | reign | Ability 1 | **extra-turn**:Zug 5 | Zusätzlicher Zug | fuel:Fähigkeit 2 |
| 1.00 | Dragonstalker's Helm (3011) | onyxia treasure | Armor 2 | **engine**:Fähigkeit (Hunter) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Enlightenment (5080) | betrayer | Ability 25 | **win**:Sieg 5 | Sieg-Bedingung | payoff:Fähigkeit 2 |
| 1.00 | Halo of Transcendence (3012) | onyxia treasure | Armor 2 | **engine**:Fähigkeit (Priest) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Helm of Wrath (3013) | onyxia treasure | Armor 4 | **engine**:Fähigkeit (Warrior) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Helmet of Ten Storms (3014) | onyxia treasure | Armor 4 | **engine**:Fähigkeit (Shaman) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Judgement Crown (3015) | onyxia treasure | Armor 4 | **engine**:Fähigkeit (Paladin) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Khadgar (25076) | betrayal | Ally 5 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-cost:Fähigkeit 3 |
| 1.00 | Korialstrasz (14211) | worldbreaker | Ally 6 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | token:Ally 3 |
| 1.00 | Libram of Radiance (12182) | wrathgate | Item 2 | **engine**:Ausrüstung (Paladin) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Lion's Landing (37327) | mists | Location 0 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | recursion:Karte 3 |
| 1.00 | Loremaster Jimo (37172) | mists | Ally 2 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ally 3 |
| 1.00 | Magnificent Flying Carpet (3953) | wrathgate crafted | Item 2 | **untap**:offene Ressource 4 | Macht eigene Allies/Helden/Karten bereit, je Karte | engine:offene Ressource 3 |
| 1.00 | Nemesis Skullcap (3016) | onyxia treasure | Armor 2 | **engine**:Fähigkeit (Warlock) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Netherwind Crown (3017) | onyxia treasure | Armor 3 | **engine**:Fähigkeit (Mage) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Really Big Worm (12213) | wrathgate | Quest q0 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit | fuel:Quest 3 |
| 1.00 | Reflex Blades (5239) | betrayer | Weapon 5 | **engine**:Ausrüstung 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Sigil of the Vengeful Heart (13184) | icecrown | Item 2 | **engine**:Ausrüstung 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | The Darkmoon Faire (3995) | darkmoon faire | Location 0 | **win**:Sieg 5 | Sieg-Bedingung | draw:Karte 2 |
| 1.00 | The Last Relic of Argus (28106) | timewalkers crafted | Item 2 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-cost:Quest 3 |
| 1.00 | Totem of Splintering (13188) | icecrown | Item 2 | **engine**:Fähigkeit (Totem) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 3 |
| 1.00 | Tyrygosa the Blue (26055) | aspects treasure | Ally 7 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten | copy:Fähigkeit 3 |
| 1.00 | Vampiric Touch (2063) | outland | Ability 3 | **engine**:Fähigkeit (Shadow) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-mana:Ressourcen 3 |
| 1.00 | Vengeance of the Illidari (4273) | legion | Item 5 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Held 3 |
| 1.00 | Vengeful Gladiator's Vestments (7215) | drums | Armor 7 | **engine**:Fähigkeit (Finishing) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-mana:Ressourcen 3 |
| 1.00 | Ambassador Chromie (26046) | aspects treasure | Ally 3 | **extra-turn**:Zug 5 | Zusätzlicher Zug |  |
| 1.00 | Aspect of the Viper (1031) | dark portal | Ability 8 | **enabler-mana**:Ressourcen 5 | Macht alle eigenen Ressourcen bereit |  |
| 1.00 | Borrowed Time (22031) | crown | Ability 2 | **extra-turn**:Zug 5 | Zusätzlicher Zug |  |
| 1.00 | Chromie (277) | azeroth | Ally 6 | **extra-turn**:Zug 5 | Zusätzlicher Zug |  |
| 1.00 | Cobra Sting (23020) | tomb | Ability 4 | **enabler-mana**:Ressourcen 5 | Macht alle eigenen Ressourcen bereit |  |
| 1.00 | Conjured Sparkling Water (1047) | dark portal | Ability 3 | **enabler-mana**:Ressourcen 5 | Macht alle eigenen Ressourcen bereit |  |
| 1.00 | Dagger in the Dark (37308) | mists | Quest q4 | **copy**:Quest 5 | Kopiert jede gespielte Fähigkeit |  |
| 1.00 | Darkmoon Card: Volcano (19188) | elements | Item 7 | **win**:Sieg 5 | Sieg-Bedingung |  |
| 1.00 | Rain of Arrows (5052) | betrayer | Ability 2 | **payoff**:Fähigkeit 5 | zählt Karten der Art, die in diesem Zug gespielt wurden |  |
| 1.00 | Sudden Shot (7032) | drums | Ability 3 | **payoff**:Fähigkeit 5 | zählt Karten der Art, die in diesem Zug gespielt wurden, −1 je Karte |  |
| 0.94 | Aquatic Form (7019) | drums | Ability 1 | **recursion**:Quest 4 | Quests aus Friedhof/oben vom Deck abschließen | fuel:Fähigkeit 2 |
| 0.94 | Arathi Basin (10203) | honor | Location 0 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | draw:Karte 2 |
| 0.94 | Arcane Power (1044) | dark portal | Ability 1 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | fuel:Fähigkeit 2 |
| 0.94 | Boundless Concentration (13089) | icecrown | Ability 1 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit | fuel:Fähigkeit 2 |
| 0.94 | Domination Keep (37326) | mists | Location 0 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-cost:Karte 2 |
| 0.94 | Dreamstate (4020) | legion | Ability 5 | **engine**:Fähigkeit (Balance) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | draw:Karte 2 |
| 0.94 | Eternity's End (33189) | reign | Quest q2 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit | fuel:Quest 2 |
| 0.94 | Feedback (33045) | reign | Ability 1 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | fuel:Fähigkeit 2 |
| 0.94 | Gavel of Peroth'arn (24225) | ancients | Weapon 3 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-cost:Waffenschlag 2 |
| 0.94 | Hunting Preparations (34010) | caverns treasure | Ability 1 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit | fuel:Fähigkeit 2 |
| 0.94 | Into the Maw of Madness (353) | azeroth | Quest q0 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 4 |
| 0.94 | Invigorate (19074) | elements | Ability 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit | untap:Ally 2 |
| 0.94 | Isiset, Construct of Magic (23176) | tomb | Item 3 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | token:Ally 2 |
| 0.94 | Lazy Peons (1303) | dark portal | Quest q0 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 4 |
| 0.94 | Legplates of Wrath (3107) | molten core treasure | Armor 3 | **engine**:Fähigkeit (Warrior) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | untap:Ausrüstung 2 |
| 0.94 | Life and Death (12192) | wrathgate | Weapon 5 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | draw:Karte 2 |
| 0.94 | Loremaster Pooth (25078) | betrayal | Ally 5 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | token:Ally 2 |
| 0.94 | Lorewalker's Tabard (37284) | mists | Item 2 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | enabler-cost:Quest 2 |
| 0.94 | Maw of the Dragonlord (26070) | aspects treasure | Weapon 6 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | payoff:Quest 2 |
| 0.94 | Naolin Sunsurge (1225) | dark portal | Ally 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | draw:Karte 2 |
| 0.94 | Natural Reclamation (13028) | icecrown | Ability 3 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | token:Ally 2 |
| 0.94 | Penelope's Rose (1266) | dark portal | Item 4 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus | draw:Karte 2 |
| 0.94 | Planned Assault (10030) | honor | Ability 1 | **recursion**:Fähigkeit 4 | Erlaubt, Karten aus dem Friedhof zu spielen | fuel:Fähigkeit 2 |
| 0.94 | Spirits of Auchindoun (7255) | drums | Quest q0 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 4 |
| 0.94 | The Deathforge (6240) | illidan | Quest q0 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 4 |
| 0.94 | The Last Line of Defense (13215) | icecrown | Quest q0 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 4 |
| 0.94 | Wanton Warlord (12217) | wrathgate | Quest q0 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 4 |
| 0.90 | Swift Nightsaber (11156) | scourgewar | Ally 1 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3, untap:Held 3 |
| 0.90 | Swift Ram (11157) | scourgewar | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3, draw:Karte 3 |
| 0.90 | Swift Mechanostrider (12127) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3, untap:Ausrüstung 3 |
| 0.90 | Swift Palomino (13116) | icecrown | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Ally 3, enabler-cost:Quest 3 |
| 0.87 | A Final Blow (4300) | legion | Quest q1 | **payoff**:Ausrüstung 3 | Bedingung "if you've played … this turn" | fuel:Quest 3, draw:Karte 2 |
| 0.87 | A Voice in the Dark (11250) | scourgewar | Quest q2 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand | fuel:Quest 3, draw:Karte 2 |
| 0.87 | Forces of Jaedenar (4301) | legion | Quest q1 | **payoff**:Fähigkeit 3 | Bedingung "if you've played … this turn" | fuel:Quest 3, draw:Karte 2 |
| 0.87 | Hellfire Fortifications (4305) | legion | Quest q2 | **payoff**:Ally 3 | Bedingung "if you've played … this turn" | fuel:Quest 3, draw:Karte 2 |
| 0.87 | Raene's Cleansing (1294) | dark portal | Quest q2 | **payoff**:Quest 3 | Bedingung "if you've played … this turn" | fuel:Quest 3, draw:Karte 2 |
| 0.87 | The Black Morass (25194) | betrayal | Quest q2 | **payoff**:Fähigkeit 3 | Bedingung "if you've played … this turn" | fuel:Quest 3, draw:Karte 2 |
| 0.87 | Atiesh, Greatstaff of the Guardian (25177) | betrayal | Weapon 3 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten |  |
| 0.87 | Azure Magus (19158) | elements | Ally 1 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Cowl of the Guiltless (8160) | gladiator | Armor 1 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Dannon Spellsurge (10124) | honor | Ally 1 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Divine Spirit (6066) | illidan | Ability 5 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.87 | Earthseer Dambrak (23080) | tomb | Ally 5 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Emberstone Staff (18049) | dungeon treasure | Weapon 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Eye of the Black Prince (37282) | mists | Item 1 | **engine**:Quest 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Headmaster's Charge (325) | azeroth | Weapon 5 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Historian's Sash (24210) | ancients | Armor 1 | **enabler-cost**:Quest 4 | Rabatt in diesem Zug |  |
| 0.87 | Melodious Slippers (29001) | aftermath justice | Armor 2 | **payoff**:Fähigkeit 4 | Bedingung "if you've played … this turn" |  |
| 0.87 | Netherwind Pants (3109) | molten core treasure | Armor 3 | **engine**:Fähigkeit (Mage) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Rajh, Construct of the Sun (23177) | tomb | Item 3 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | Scalp of the Bandit Prince (23174) | tomb | Armor 1 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.87 | The Rider of Frost (13216) | icecrown | Quest q4 | **enabler-cost**:Quest 4 | Rabatt in diesem Zug |  |
| 0.84 | Great Kodo (11177) | scourgewar | Ally 1 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.84 | Swift Raptor (11190) | scourgewar | Ally 1 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.84 | Tiny (11215) | scourgewar | Ally 1 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Bolvar, Highlord of Fordragon Hold (12110) | wrathgate | Ally 5 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) | tutor:Karte 3 |
| 0.81 | Charger (12051) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Deathcharger (11025) | scourgewar | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Dreadsteed (11096) | scourgewar | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Great Elekk (11134) | scourgewar | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Nuada Windwaker (33106) | reign | Ally 5 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | untap:Held 3 |
| 0.81 | Seeds of the Lashers (12215) | wrathgate | Quest q0 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 3 |
| 0.81 | Skeletal Warhorse (13140) | icecrown | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Swift Hawkstrider (12150) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Swift Timber Wolf (12151) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.81 | Tempest Totem (19084) | elements | Ability 4 | **enabler-cost**:Fähigkeit (Totem) 3 | Dauerhafter Rabatt | recursion:Fähigkeit (Totem) 3 |
| 0.81 | The Might of the Warchief (37305) | mists | Quest q0 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 3 |
| 0.81 | Tony Spark (37151) | mists | Ally 5 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | recursion:Ausrüstung 3 |
| 0.81 | Wooly White Rhino (13169) | icecrown | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | enabler-cost:Quest 3 |
| 0.80 | Arcane Focus (5057) | betrayer | Ability 1 | **payoff**:Karte (Arcane) 3 | Bedingung "if you've played … this turn" | enabler-mana:Ressourcen 2, fuel:Fähigkeit 2 |
| 0.80 | Assault on Blackrock Spire (25192) | betrayal | Quest q1 | **payoff**:Ally 2 | Schwelle "if you control N or more …" | fuel:Quest 3, draw:Karte 2 |
| 0.80 | Brother Against Brother (2231) | outland | Quest q1 | **payoff**:Fähigkeit 2 | Schwelle "if you control N or more …" | fuel:Quest 3, draw:Karte 2 |
| 0.80 | The Defias Brotherhood (340) | azeroth | Quest q1 | **draw**:Karte 3 | Zieht zwei Karten | payoff:Ally 2, fuel:Quest 2 |
| 0.80 | The End Time (24235) | ancients | Quest q1 | **payoff**:Ressourcen 2 | Schwelle "if you control N or more …" | fuel:Quest 3, draw:Karte 2 |
| 0.80 | The Well of Eternity (24239) | ancients | Quest q2 | **payoff**:Ally 2 | Schwelle "if you control N or more …" | fuel:Quest 3, draw:Karte 2 |
| 0.80 | Thieving Little Pluckers (23200) | tomb | Quest q2 | **payoff**:Ausrüstung 2 | Schwelle "if you control N or more …" | fuel:Quest 3, draw:Karte 2 |
| 0.80 | Wake of Destruction (21260) | throne | Quest q2 | **payoff**:Ally 2 | Schwelle "if you control N or more …" | fuel:Quest 3, draw:Karte 2 |
| 0.80 | Zen Pilgrimage (37058) | mists | Ability 2 | **enabler-cost**:Quest 3 | Rabatt auf Quests | draw:Karte 2, fuel:Fähigkeit 2 |
| 0.80 | A Donation of Mageweave (2232) | outland | Quest q3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Aftermath (6095) | illidan | Ability 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | All Things in Good Time (13207) | icecrown | Quest q8 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Ancestral Renewal (33044) | reign | Ability 9 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Arcanomage Misti (21096) | throne | Ally 3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Azure Captain (19154) | elements | Ally 5 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Azure Drake (19155) | elements | Ally 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Azure Emissary (19156) | elements | Ally 3 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Azure Enforcer (19157) | elements | Ally 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Azure Skyrazor (19159) | elements | Ally 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Bindings of Lightning Reflexes (3912) | bc crafted | Armor 3 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Black Bow of the Betrayer (3307) | black temple treasure | Weapon 4 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Blademistress Lyss (4139) | legion | Ally 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Blood Knight Kyria (6147) | illidan | Ally 3 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Bloodfang Pants (3101) | molten core treasure | Armor 4 | **engine**:Fähigkeit (Rogue) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Bloody Ritual (7092) | drums | Ability 4 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Bristleblitz Striker (34063) | caverns treasure | Weapon 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Champion of Time (26049) | aspects treasure | Ally 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Convocation (10020) | honor | Ability 6 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Crimson Felt Hat (1251) | dark portal | Armor 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Crown of the Earth (1289) | dark portal | Quest q3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Daralis the Sanctifier (12136) | wrathgate | Ally 4 | **engine**:Fähigkeit (Priest) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Dark Pact (122) | azeroth | Ability 2 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Dark Simulacrum (20023) | twilight | Ability 4 | **enabler-cost**:Fähigkeit 4 | Spielt Karten ohne Kosten |  |
| 0.80 | Deep Earth Mantle (26063) | aspects treasure | Armor 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Defiling the Defilers (11255) | scourgewar | Quest q4 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Dragonstalker's Legguards (3102) | molten core treasure | Armor 4 | **engine**:Fähigkeit (Hunter) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Dramla Lifebender (1207) | dark portal | Ally 6 | **recursion**:Ally 4 | Erlaubt, Karten aus dem Friedhof zu spielen |  |
| 0.80 | Echo Totem (8062) | gladiator | Ability 4 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten |  |
| 0.80 | Eye of the Storm (10204) | honor | Location 0 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Faithseer Jasmina (21108) | throne | Ally 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Fire Power (4046) | legion | Ability 3 | **engine**:Fähigkeit (Fire) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Frostwolf Insignia (10168) | honor | Item 2 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Glacial Bag (13182) | icecrown | Item 3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Gone Fishin' (2106) | outland | Ability 3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Hurdan the Everlasting (12116) | wrathgate | Ally 2 | **engine**:Fähigkeit (Priest) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Ilandre Moonspear (1168) | dark portal | Ally 4 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Illumination (1059) | dark portal | Ability 4 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | In Dreams (352) | azeroth | Quest q8 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Infuriate (6108) | illidan | Ability 4 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Inner Focus (1072) | dark portal | Ability 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Jaedan Sunshot (4191) | legion | Ally 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Jaina's Staff (34067) | caverns treasure | Weapon 5 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten |  |
| 0.80 | Judgement Legplates (3104) | molten core treasure | Armor 4 | **engine**:Fähigkeit (Paladin) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Leader of the Darkcrest (5254) | betrayer | Quest q5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Leggings of Transcendence (3105) | molten core treasure | Armor 2 | **engine**:Fähigkeit (Priest) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Legplates of Ten Storms (3106) | molten core treasure | Armor 6 | **engine**:Fähigkeit (Shaman) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Lok'delar, Stave of the Ancient Keepers (1279) | dark portal | Weapon 2 | **engine**:Fähigkeit (Hunter) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Lordbane Scepter (19198) | elements | Weapon 3 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Mana Jade (2042) | outland | Ability 3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Mana Ruby (8036) | gladiator | Ability 5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Mana Sapphire (11055) | scourgewar | Ability 3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Minions of the Shadow Council (6244) | illidan | Quest q3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Mixi Crankhaven (26041) | aspects treasure | Ally 3 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Mothra (12043) | wrathgate | Ally 6 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Nemesis Leggings (3108) | molten core treasure | Armor 5 | **engine**:Fähigkeit (Warlock) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Netherwind Presence (12049) | wrathgate | Ability 7 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Nightmare Ender (3521) | citadel treasure | Weapon 3 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Noxious Trap (19043) | elements | Ability 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Osha Shadowdrinker (4197) | legion | Ally 6 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Pathaleon the Calculator (5212) | betrayer | Ally 6 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Payment of Blood (13085) | icecrown | Ability 4 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Readiness (2033) | outland | Ability 3 | **recursion**:Fähigkeit 4 | Erlaubt, Karten aus dem Friedhof zu spielen |  |
| 0.80 | Revenant of Neptulon (21216) | throne | Ally 4 | **engine**:Karte (Frost) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Rise to the Challenge (167) | azeroth | Ability 15 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Sacrifices Must Be Made (11259) | scourgewar | Quest q5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Savage Fury (5044) | betrayer | Ability 3 | **engine**:Fähigkeit (Feral) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Selin Duskrunner (3818) | drums starter | Ally 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Shadala (4202) | legion | Ally 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Shadow Dance (19076) | elements | Ability 3 | **engine**:Fähigkeit (Rogue) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Shamanistic Rage (2080) | outland | Ability 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Silea Dawnwalker (4203) | legion | Ally 5 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Soothing Brimstone Circle (29011) | aftermath justice | Item 4 | **enabler-cost**:Quest 4 | Rabatt in diesem Zug |  |
| 0.80 | Spiritual Healing (90) | azeroth | Ability 2 | **engine**:Fähigkeit (Holy) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Splintered Brimstone Seal (29012) | aftermath justice | Item 6 | **enabler-cost**:Fähigkeit 4 | Spielt Karten ohne Kosten |  |
| 0.80 | Spymaster Thalodien (5207) | betrayer | Ally 5 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten |  |
| 0.80 | Staff of Infinite Mysteries (25187) | betrayal | Weapon 5 | **enabler-cost**:Karte 4 | Spielt Karten ohne Kosten |  |
| 0.80 | Stormpike Insignia (10167) | honor | Item 2 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Stormrage Legguards (3110) | molten core treasure | Armor 4 | **engine**:Fähigkeit (Druid) 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Stormtip (13200) | icecrown | Weapon 3 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Sunreaver Arcanist (37185) | mists | Ally 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Super Hot Stew (7256) | drums | Quest q6 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Super Mana Potion (3216) | magtheridon treasure | Item 5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Surge of Adrenaline (7066) | drums | Ability 5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Talasite Owl (3914) | bc crafted | Item 2 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Talisman of Ephemeral Power (3113) | molten core treasure | Item 2 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | The Boon of A'dal (13209) | icecrown | Quest q7 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | The Eye of Command (10193) | honor | Quest q7 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | The Ring of Blood: Skra'gath (8198) | gladiator | Quest q5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | The Zandalari Prophecy (37322) | mists | Quest q5 | **draw**:Karte 4 | Zieht drei oder mehr Karten bzw. bis zum Handlimit |  |
| 0.80 | Thrill of the Hunt (4041) | legion | Ability 4 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Thundering Greathelm (3207) | magtheridon treasure | Armor 4 | **engine**:Ally 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Unending Breath (7081) | drums | Ability 2 | **recursion**:Quest 4 | Quests aus Friedhof/oben vom Deck abschließen |  |
| 0.80 | Variable Pulse Lightning Capacitor (23182) | tomb | Item 4 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Volin Netherburn (4208) | legion | Ally 5 | **engine**:Fähigkeit 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Warsong Gulch (10205) | honor | Location 0 | **engine**:Karte 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.80 | Water Shield (5106) | betrayer | Ability 3 | **enabler-mana**:Ressourcen 4 | Macht mehrere eigene Ressourcen bereit |  |
| 0.80 | Weapon Mastery (7090) | drums | Ability 2 | **engine**:Ausrüstung 4 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus |  |
| 0.77 | On Ruby Wings (12211) | wrathgate | Quest q3 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | draw:Karte 2 |
| 0.77 | The Final Message to the Wildhammer (7244) | drums | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | A Donation of Silk (1314) | dark portal | Quest q2 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | A Donation of Wool (351) | azeroth | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | A Fiery Reunion (20212) | twilight | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | A King Among Men (37302) | mists | Quest q8 | **draw**:Karte 3 | Zieht zwei Karten | payoff:Karte 2 |
| 0.74 | A Matter of Time (14263) | worldbreaker | Quest q6 | **draw**:Karte 3 | Zieht zwei Karten | payoff:Ressourcen 2 |
| 0.74 | A Traitor Among Us (4317) | legion | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | A Warm Welcome (5263) | betrayer | Quest q2 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Aessina's Miracle (19202) | elements | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Against the Illidari (6235) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Against the Legion (4294) | legion | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Ahul Moonspeaker (24121) | ancients | Ally 3 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | draw:Karte 2 |
| 0.74 | Akama's Promise (6236) | illidan | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | An Improper Burial (5251) | betrayer | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Arcane Foresight (19048) | elements | Ability 1 | **payoff**:Fähigkeit 3 | Bedingung "if you've played … this turn" | fuel:Fähigkeit 2 |
| 0.74 | Arcane Research (6045) | illidan | Ability 3 | **draw**:Karte 3 | Zieht zwei Karten | payoff:Karte 2 |
| 0.74 | Armored Blue Wind Rider (12129) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | untap:offene Ressource 2 |
| 0.74 | Armored Snowy Gryphon (12106) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | untap:offene Ressource 2 |
| 0.74 | Army of the Damned (13206) | icecrown | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Aspect of the Cheetah (4031) | legion | Ability 1 | **enabler-cost**:Quest 3 | Rabatt auf Quests | fuel:Fähigkeit 2 |
| 0.74 | Bane of the Illidari (6237) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Battle of Darrowshire (347) | azeroth | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Betrayal (3724) | death knight starter | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Blazing Hippogryph (12156) | wrathgate | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | untap:offene Ressource 2 |
| 0.74 | Blessed Protector (4056) | legion | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Blessing of Cenarius (11033) | scourgewar | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Call the Void (24057) | ancients | Ability 1 | **recursion**:Ally (Demon) 3 | Holt Karten aus dem Friedhof auf die Hand | fuel:Fähigkeit 2 |
| 0.74 | Call to Arms: Warsong Gulch (10190) | honor | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Challenge to the Black Flight (14253) | worldbreaker | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Charge (137) | azeroth | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Cleaning House (22195) | crown | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Cold Blood (92) | azeroth | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Cold Snap (50) | azeroth | Ability X | **recursion**:Fähigkeit (Frost) 3 | Holt Karten aus dem Friedhof auf die Hand | fuel:Fähigkeit 2 |
| 0.74 | Combat Potency (37073) | mists | Ability 1 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand | fuel:Fähigkeit 2 |
| 0.74 | Corki's Ransom (2227) | outland | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Corrosion Prevention (14255) | worldbreaker | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Courageous Defense (7093) | drums | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Cover of the Light (18002) | dungeon treasure | Ability 1 | **engine**:Ally (Paladin) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | fuel:Fähigkeit 2 |
| 0.74 | Crabbyfin (21186) | throne | Ally 2 | **engine**:Ally (Murloc) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | token:Ally 2 |
| 0.74 | Crusade Engineer Spitzpatrick (12160) | wrathgate | Ally 4 | **engine**:Ally (Unique) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | draw:Karte 2 |
| 0.74 | Cycle of Life (12207) | wrathgate | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Defusing the Threat (10192) | honor | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Demonic Contamination (4297) | legion | Quest q1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Demonic Pact (34032) | caverns treasure | Ability X | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Demonic Reclamation (14103) | worldbreaker | Ability 1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Fähigkeit 2 |
| 0.74 | Divine Plea (6058) | illidan | Ability 4 | **draw**:Karte 3 | Zieht zwei Karten | untap:Held 2 |
| 0.74 | Evocation (1050) | dark portal | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Faithful Prayer (18005) | dungeon treasure | Ability 1 | **engine**:Ally (Priest) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | fuel:Fähigkeit 2 |
| 0.74 | Falling to Corruption (4299) | legion | Quest q1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Favor of the Arcane (20047) | twilight | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Feldrake (24174) | ancients | Ally 0 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird | fuel:Ally 2 |
| 0.74 | Felendren the Banished (1300) | dark portal | Quest q2 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Ferociousness (6028) | illidan | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Firewing Signets (5247) | betrayer | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Flash of Light (5073) | betrayer | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Fossilized Raptor (29102) | aftermath crafted | Ally 4 | **enabler-cost**:Quest 3 | Rabatt auf Quests | payoff:Ally (Graveyard) 2 |
| 0.74 | Gear Upgrade (4115) | legion | Ability 1 | **tutor**:Ausrüstung 3 | Sucht eine Karte aus dem Deck auf die Hand | fuel:Fähigkeit 2 |
| 0.74 | Glaciate (20050) | twilight | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Great Minds Drink Alike! (37310) | mists | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Hammer of the Zealot (21057) | throne | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | If You're Not Against Us... (22196) | crown | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | In Sprite of Everything (37312) | mists | Quest q2 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Kirin Tor Arcanist (37135) | mists | Ally 3 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | draw:Karte 2 |
| 0.74 | Kodo Roundup (2237) | outland | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Leader of the Bloodscale (2238) | outland | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Legendary Heroes (10195) | honor | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Light Within the Darkness (12209) | wrathgate | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Marks of Kil'jaeden (5245) | betrayer | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Meeting with the Master (5255) | betrayer | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Message to Freewind Post (15005) | class | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Nether Blast (18008) | dungeon treasure | Ability 1 | **engine**:Ally (Warlock) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | fuel:Fähigkeit 2 |
| 0.74 | No One to Save You (12210) | wrathgate | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Obora the Wise (5006) | betrayer | Hero 0 | **engine**:Fähigkeit 3 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus, Flip | draw:Karte 2 |
| 0.74 | Order Must Be Restored (7241) | drums | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Orders from Lady Vashj (5257) | betrayer | Quest q2 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Oshu'gun Crystal Powder (7248) | drums | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Path of Frost (14029) | worldbreaker | Ability 0 | **recursion**:Ally 2 | Legt eine Karte aus dem Friedhof oben aufs Deck | fuel:Fähigkeit 3 |
| 0.74 | Peerless Guard (19100) | elements | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Potential Energy Source (5258) | betrayer | Quest q2 | **enabler-cost**:Quest 3 | Rabatt für die nächste Karte | fuel:Quest 2 |
| 0.74 | Proving Grounds (10196) | honor | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Rallying Swarm (21087) | throne | Ability 1 | **tutor**:Ally (Unlimited) 3 | Sucht eine Karte aus dem Deck auf die Hand | fuel:Fähigkeit 2 |
| 0.74 | Ranger Kathel (37179) | mists | Ally 3 | **engine**:Ally (Beast Pet) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt | draw:Karte 2 |
| 0.74 | Reclaiming Holy Grounds (6246) | illidan | Quest q1 | **recursion**:Quest 3 | Holt Karten aus dem Friedhof auf die Hand | fuel:Quest 2 |
| 0.74 | Report to Goldshire (15008) | class | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Rescue the Earthspeaker! (21257) | throne | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Return to the Aldor (6233) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Return to the Scryers (6234) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Revenge Is Tasty (7251) | drums | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Salt the Wounds (4121) | legion | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Samophlange (1318) | dark portal | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Scent of Nature (12035) | wrathgate | Ability 1 | **payoff**:Quest 3 | Bedingung "if you've played … this turn" | fuel:Fähigkeit 2 |
| 0.74 | Securing the Ramparts (3530) | citadel treasure | Quest q1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Setting an Example (21259) | throne | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Shutting Down Manaforge Ara (5260) | betrayer | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Spark of Brilliance (23028) | tomb | Ability 1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Fähigkeit 2 |
| 0.74 | Spark of Life (21074) | throne | Ability 5 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel | untap:Ally 2 |
| 0.74 | Standards and Practices (2229) | outland | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Swift Discipline (2230) | outland | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Tabards of the Illidari (6250) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Tailgunner! (23199) | tomb | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Test of Faith (1308) | dark portal | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Boon of Remulos (13211) | icecrown | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Call of the Crusade (12204) | wrathgate | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Crucible of Carnage: The Twilight Terror (20207) | twilight | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Fel and the Furious (6241) | illidan | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Founding of Durotar (33190) | reign | Quest q2 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | The Ichor of Undeath (12203) | wrathgate | Quest q2 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand | fuel:Quest 2 |
| 0.74 | The Love Potion (356) | azeroth | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Maw of Iso'rath (20214) | twilight | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Path of Conquest (6245) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Path of the Last Emperor (37321) | mists | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Path to the Dragon Soul (24237) | ancients | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Promises of Darkness (8073) | gladiator | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | The Ring of Blood: Rokdar the Sundered Lord (8197) | gladiator | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Ring of Blood: The Blue Brothers (8194) | gladiator | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten | token:Ally 2 |
| 0.74 | The Ring of Blood: The Final Challenge (8196) | gladiator | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Sigil of Krasus (5261) | betrayer | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Spirit Polluted (4314) | legion | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | The Summoning Chamber (6249) | illidan | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Timbermaw Ally (2241) | outland | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Torek's Assault (345) | azeroth | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Totemic Call (117) | azeroth | Ability 4 | **draw**:Karte 3 | Zieht zwei Karten | untap:Held 2 |
| 0.74 | Touch of Brilliance (21051) | throne | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Touched by Light (75) | azeroth | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Traitors! (23201) | tomb | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Twilight Extermination (20217) | twilight | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Twisted Arcana (20053) | twilight | Ability 1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Fähigkeit 2 |
| 0.74 | Vigilant Guard (24075) | ancients | Ability 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 3 |
| 0.74 | Voidwalkers Gone Wild (2244) | outland | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Wanted: "Hogger" (1299) | dark portal | Quest q1 | **draw**:Karte 3 | Zieht zwei Karten | fuel:Quest 2 |
| 0.74 | Wanted: Durn the Hungerer (4318) | legion | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Water Walking (11093) | scourgewar | Ability 1 | **recursion**:offene Ressource 3 | Holt Karten aus dem Friedhof auf die Hand | fuel:Fähigkeit 2 |
| 0.74 | What Illidan Wants, Illidan Gets . . . (6252) | illidan | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | What's Haunting Witch Hill? (14267) | worldbreaker | Quest q2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | What's Wrong at Cenarion Thicket? (2245) | outland | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.74 | Worthy of Passing (37325) | mists | Quest q1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Quest 3 |
| 0.67 | Abyssal Maw (19217) | elements | Location 0 | **engine**:Ally (Water Elemental) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.67 | Benediction (3116) | molten core treasure | Weapon 5 | **recursion**:Karte 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.67 | Boots of Speed (33168) | reign | Armor 1 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.67 | Call to Arms: Alterac Valley (10187) | honor | Quest q4 | **enabler-cost**:Quest 3 | Rabatt für die nächste Karte |  |
| 0.67 | Deepholm (19218) | elements | Location 0 | **engine**:Ally (Earth Elemental) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.67 | Field Repair Bot 74A (1243) | dark portal | Ally 1 | **recursion**:Ausrüstung 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.67 | Firelands (19219) | elements | Location 0 | **engine**:Ally (Fire Elemental) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.67 | Gladiator Kinivus (8102) | gladiator | Ally 1 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.67 | Murozond, The Lord of the Infinite (26001) | aspects treasure | Master Hero 12 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.67 | Netherbreath Spellblade (11240) | scourgewar | Weapon 5 | **recursion**:Fähigkeit 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.67 | Redemption (2051) | outland | Ability 5 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.67 | Signet of the Timewalker (24217) | ancients | Item 1 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.67 | Skywall (19220) | elements | Location 0 | **engine**:Ally (Air Elemental) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.67 | The Challenge (8191) | gladiator | Quest q5 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.67 | Thrall's Patience (23066) | tomb | Ability 5 | **tutor**:Fähigkeit (Thrall) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.67 | Time-Bending Gem (25175) | betrayal | Item 1 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird |  |
| 0.67 | Tooga's Quest (359) | azeroth | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.67 | Treats for Great-father Winter (3990) | winter veil | Quest q3 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.67 | Tyrande's Favorite Doll (28103) | timewalkers crafted | Item 1 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Abyssal Seahorse (21211) | throne | Ally 2 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Anathel the Eagle-Eye (22075) | crown | Ally 2 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Anathema (1270) | dark portal | Weapon 5 | **recursion**:Karte 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Ancestral Awakening (12072) | wrathgate | Ability 4 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Ancestral Recovery (19079) | elements | Ability 3 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Ancestral Revival (23048) | tomb | Ability 3 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Ancestral Spirit (1091) | dark portal | Ability 3 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Andrews the Just (22076) | crown | Ally 5 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Anduin Wrynn (8093) | gladiator | Ally 6 | **tutor**:Ally (Human) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Anger Management (1115) | dark portal | Ability 3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Anub'arak, The Traitor King (33121) | reign | Ally 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Arcane Essence (13040) | icecrown | Ability 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Arena Grandmaster (8190) | gladiator | Quest q4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Arena Master (7245) | drums | Quest q4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Arygos (20168) | twilight | Ally 4 | **enabler-cost**:Fähigkeit 3 | Dauerhafter Rabatt |  |
| 0.60 | Astral Recall (12073) | wrathgate | Ability 4 | **recursion**:Fähigkeit 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Augment Steel (21083) | throne | Ability 5 | **recursion**:Ausrüstung 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Aura of Accuracy (7043) | drums | Ability 3 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Azgalor the Pit Lord (24163) | ancients | Ally 7 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Azjol-anak Deathwatcher (13162) | icecrown | Ally 4 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Bestial Instinct (18001) | dungeon treasure | Ability 2 | **engine**:Ally (Hunter) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Bestial Resurgence (13032) | icecrown | Ability 4 | **recursion**:Ally (Pet) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Bestial Revival (21039) | throne | Ability 3 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Bloodrage (1116) | dark portal | Ability 5 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Bloodsea Brigand's Vest (8158) | gladiator | Armor 3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Bloody Welcome (4034) | legion | Ability 2 | **enabler-mana**:Ressourcen 3 | Macht mehrere eigene Ressourcen bereit |  |
| 0.60 | Blurg Firekin (33096) | reign | Ally 5 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Bolin Moonflare (24084) | ancients | Ally 2 | **engine**:Ally (Night Elf) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Bottled Knowledge (21232) | throne | Item 3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Bottled Light (21234) | throne | Item 3 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Branu Wildbloom (1202) | dark portal | Ally 5 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Breathstone-Infused Longbow (21244) | throne | Weapon 3 | **enabler-cost**:Ally 3 | Dauerhafter Rabatt |  |
| 0.60 | Brighteye (21183) | throne | Ally 3 | **engine**:Ally (Murloc) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Brother Keltan (12157) | wrathgate | Ally 3 | **engine**:Ally (Unique) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Call the Spirit (157) | azeroth | Ability 2 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Chains of Ice (14025) | worldbreaker | Ability 2 | **tutor**:Fähigkeit (Disease) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Champion of Life (26048) | aspects treasure | Ally 3 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Chasing A-Me 01 (350) | azeroth | Quest q3 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Chora Cloudspeaker (25090) | betrayal | Ally 6 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Cloudburst (25042) | betrayal | Ability 4 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Coat and Slash (37072) | mists | Ability 3 | **tutor**:Fähigkeit (Poison) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Coated Blades (19072) | elements | Ability 2 | **tutor**:Fähigkeit (Poison) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Counterattack! (343) | azeroth | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Crimson Cloud Serpent (37209) | mists | Ally 2 | **enabler-cost**:Quest 3 | Rabatt auf Quests |  |
| 0.60 | Crusader Strike (7045) | drums | Ability 5 | **recursion**:Fähigkeit 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Curse of Endless Suffering (8068) | gladiator | Ability 3 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Cursed Vision of Sargeras (3302) | black temple treasure | Armor 3 | **payoff**:Quest 3 | Bedingung "if you've played … this turn" |  |
| 0.60 | Dark Cleric Jocasta (233) | azeroth | Ally 6 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Darkness Calling (3725) | death knight starter | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Darnassus Sentinels (1161) | dark portal | Ally 2 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Davius, Herald of Nature (21103) | throne | Ally 3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Deadly Brew (2065) | outland | Ability 2 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Death Gate (13019) | icecrown | Ability 2 | **tutor**:offene Ressource 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Deathguard Ashleigh (23101) | tomb | Ally 4 | **enabler-cost**:Ausrüstung 3 | Dauerhafter Rabatt |  |
| 0.60 | Demonic Knowledge (5110) | betrayer | Ability 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Demonic Rebirth (25049) | betrayal | Ability 2 | **engine**:Ally (Demon) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Demonologist's Pact (3610) | grand melee | Ability 2 | **enabler-cost**:Ally (Pet) 3 | Dauerhafter Rabatt |  |
| 0.60 | Diplomacy (1128) | dark portal | Ability 3 | **enabler-cost**:Ally 3 | Dauerhafter Rabatt |  |
| 0.60 | Distraction Technique (21066) | throne | Ability 2 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Divine Redemption (23031) | tomb | Ability 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Divino-matic Rod (1313) | dark portal | Quest q3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Don Alejandro's Money Belt (10156) | honor | Armor 3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Drax Felfuse (19133) | elements | Ally 2 | **engine**:Ally (Dragonkin) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Dreadsteed of Xoroth (11256) | scourgewar | Quest q4 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Earth's Bounty (4093) | legion | Ability 3 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Earthen Guidance (18003) | dungeon treasure | Ability 3 | **engine**:Ally (Shaman) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Echo of Jaina (26045) | aspects treasure | Ally 3 | **enabler-cost**:Fähigkeit 3 | Dauerhafter Rabatt |  |
| 0.60 | Elysa Lockewood (24092) | ancients | Ally 4 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Emerald Emissary (14205) | worldbreaker | Ally 4 | **enabler-cost**:Quest 3 | Rabatt auf Quests |  |
| 0.60 | Empty the Stables (7027) | drums | Ability 4 | **tutor**:Ally (Pet) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Enhanced Pyrotechnics (37047) | mists | Ability 3 | **recursion**:Fähigkeit 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Eranikus (14210) | worldbreaker | Ally 5 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Eris Havenfire (12168) | wrathgate | Ally 3 | **engine**:Ally (Priest) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Etched Dragonbone Girdle (14221) | worldbreaker | Armor 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Euphoria (24010) | ancients | Ability 3 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Everfrost (13213) | icecrown | Quest q6 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Everlasting Affliction (19088) | elements | Ability 3 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Executioner's Strikes (18004) | dungeon treasure | Ability 3 | **engine**:Ally (Warrior) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Faces from the Past (6068) | illidan | Ability 7 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Faith Healer's Boots (2197) | outland | Armor 4 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Fan of Knives (13063) | icecrown | Ability 3 | **recursion**:Fähigkeit 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Fangs of the Father (26068) | aspects treasure | Weapon 5 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Far from the Nest (20210) | twilight | Quest q6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Farseer Horgath (25094) | betrayal | Ally 3 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Father Gustav (12163) | wrathgate | Ally 3 | **enabler-cost**:Ally (Unique) 3 | Dauerhafter Rabatt |  |
| 0.60 | Fel Trade (3509) | citadel treasure | Ability 2 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Finkle Einhorn, At Your Service! (1316) | dark portal | Quest q3 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Fire-Etched Dagger (19194) | elements | Weapon 3 | **recursion**:Ally (Dragonkin) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Flickers from the Past (6049) | illidan | Ability 7 | **recursion**:Fähigkeit 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Flourish (14036) | worldbreaker | Ability 3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Focus Magic (21047) | throne | Ability 4 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Focused Flames (18006) | dungeon treasure | Ability 3 | **engine**:Ally (Mage) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Frenzyfin (24177) | ancients | Ally 7 | **tutor**:Ally (Murloc) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Frostmourne (33184) | reign | Weapon 5 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Full Circle (6060) | illidan | Ability 7 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Furan Rookbane (14137) | worldbreaker | Ally 6 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Gahz'ridian (2235) | outland | Quest q5 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Gift of the Earthmother (12032) | wrathgate | Ability 4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Gifts from the Past (6088) | illidan | Ability 7 | **recursion**:Ausrüstung 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Gilblin Trickster (21181) | throne | Ally 2 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Girdle of Razuvious (3415) | naxxramas treasure | Armor 5 | **tutor**:Ausrüstung 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Gispax the Mixologist (14173) | worldbreaker | Ally 4 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Gladiator's Sanctuary (10158) | honor | Armor 8 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Gloves of Calculated Risk (3416) | naxxramas treasure | Armor 3 | **enabler-cost**:Ausrüstung 3 | Dauerhafter Rabatt |  |
| 0.60 | Gloves of Immortal Dusk (3932) | honor crafted | Armor 4 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Gobbler (21187) | throne | Ally 6 | **tutor**:Ally (Murloc) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Goetia (23082) | tomb | Ally 3 | **payoff**:Fähigkeit 3 | Bedingung "if you've played … this turn" |  |
| 0.60 | Grag'tok (22133) | crown | Ally 4 | **engine**:Ally (ATK) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Halion, Staff of Forgotten Love (3519) | citadel treasure | Weapon 2 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Hand of Frost (18007) | dungeon treasure | Ability 3 | **engine**:Ally (Death Knight) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Haro Setting-Sun (33101) | reign | Ally 3 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Heartening Arrival (4069) | legion | Ability 3 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Hersir's Greatspear (14242) | worldbreaker | Weapon 6 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | High Instructor Campbell (6127) | illidan | Ally 4 | **recursion**:Fähigkeit (Talent) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Highlord Tirion Fordring (12021) | wrathgate | Master Hero 10 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Hot Streak (37097) | mists | Ability 3 | **engine**:Ally (Fire) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Hourglass of the Unraveller (5230) | betrayer | Item 3 | **enabler-cost**:Ausrüstung 3 | Dauerhafter Rabatt |  |
| 0.60 | Invincible (3515) | citadel treasure | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird |  |
| 0.60 | Ironforge (10207) | honor | Location 0 | **recursion**:Ausrüstung 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Jadefire Soulstealer (24184) | ancients | Ally 6 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Jaina, Lady of Theramore (13104) | icecrown | Ally 4 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Jevan Grimtotem (24133) | ancients | Ally 6 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Kahul the Sunseer (24134) | ancients | Ally 4 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Karuzak (26028) | aspects treasure | Ally 6 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Katu Lion's-Claw (34047) | caverns treasure | Ally 5 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Keening Shivarra (24185) | ancients | Ally 5 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Kentro Slade (14144) | worldbreaker | Ally 4 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Keys to the Armory (10078) | honor | Ability 2 | **tutor**:Ausrüstung 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | King Ymiron (13151) | icecrown | Ally 5 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Krixel Pinchwhistle (8151) | gladiator | Ally 4 | **untap**:Ally (Arena) 3 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.60 | Kronore (5141) | betrayer | Ally 7 | **untap**:Ally 3 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.60 | Lady Sira'kess (21023) | throne | Hero 0 | **payoff**:Karte 3 | Bedingung "if you've played … this turn", Flip |  |
| 0.60 | Landro Longshot (278) | azeroth | Ally 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Last of Her Kind (20213) | twilight | Quest q3 | **recursion**:Ally (Dragonkin) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Legacy of Lordaeron (33066) | reign | Ability 7 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Legacy of the Damned (33192) | reign | Quest q4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Legguards of the Legion (24211) | ancients | Armor 3 | **enabler-cost**:Ally 3 | Dauerhafter Rabatt |  |
| 0.60 | Lessa the Awakener (2170) | outland | Ally 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Levixus the Soul Caller (4306) | legion | Quest q3 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Liar's Tongue Gloves (3204) | magtheridon treasure | Armor 4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Life Tap (128) | azeroth | Ability 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Light's Embrace (34019) | caverns treasure | Ability 2 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Lightning Overload (7070) | drums | Ability 3 | **copy**:Fähigkeit 3 | Kopiert eine Fähigkeit/Belohnung einmal |  |
| 0.60 | Lobotomize (100) | azeroth | Ability 5 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Magatha Grimtotem (25098) | betrayal | Ally 6 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Mana Agate (57) | azeroth | Ability 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Mana Tea (37109) | mists | Ability 2 | **enabler-cost**:Fähigkeit 3 | Dauerhafter Rabatt |  |
| 0.60 | Mana-Etched Crown (5225) | betrayer | Armor 4 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Mantle of Abrahmis (25171) | betrayal | Armor 2 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Mass Redemption (33031) | reign | Ability 10 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Mass Revival (34020) | caverns treasure | Ability 6 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Master Poisoner (12068) | wrathgate | Ability 2 | **enabler-cost**:Fähigkeit (Poison) 3 | Dauerhafter Rabatt |  |
| 0.60 | Master's Embrace (22059) | crown | Ability 3 | **tutor**:Ally (Pet) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Medivh the Corrupted (27007) | timewalkers | Hero 0 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Medivh the Prophet ⚠ (33001) | reign | Master Hero 5 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Medoc Spiritwarden (205) | azeroth | Ally 5 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Meeting Stone (4129) | legion | Ability 10 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Mental Focus (3506) | citadel treasure | Ability 3 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Merissa Firebrew (19007) | elements | Hero 0 | **engine**:Ausrüstung 3 | löst bei jeder gespielten/abgeschlossenen Karte der Art aus, Flip |  |
| 0.60 | Mogor's Anointing Club (8181) | gladiator | Weapon 4 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Mograine's Might (18052) | dungeon treasure | Weapon 3 | **engine**:Ally (Holy) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Moonflare (7026) | drums | Ability 3 | **engine**:Ressourcen 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Moonshadow (6) | azeroth | Hero 0 | **draw**:Karte 3 | Zieht drei oder mehr Karten bzw. bis zum Handlimit, Flip |  |
| 0.60 | Morn Walks-the-Path (5023) | betrayer | Hero 0 | **recursion**:Fähigkeit 3 | Erlaubt, Karten aus dem Friedhof zu spielen, Flip |  |
| 0.60 | Mulgore (33197) | reign | Location 0 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Mulgore Deathwalker (24136) | ancients | Ally 5 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Nature's Guidance (3603) | grand melee | Ability 3 | **enabler-cost**:Fähigkeit (Feral) 3 | Dauerhafter Rabatt |  |
| 0.60 | Nature's Swiftness (28) | azeroth | Ability 3 | **enabler-cost**:Karte 3 | Rabatt für die nächste Karte |  |
| 0.60 | Ner'zhul (27026) | timewalkers | Hero 0 | **untap**:Ally 3 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.60 | Nether Rift (13080) | icecrown | Ability 4 | **tutor**:Ally (Felhunter) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Nibbler (21189) | throne | Ally 2 | **engine**:Ally (Murloc) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Nifflevar Bearded Axe (29106) | aftermath crafted | Weapon 4 | **enabler-cost**:Quest 3 | Rabatt für die nächste Karte |  |
| 0.60 | Nightbloom (211) | azeroth | Ally 2 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | No Man's Land (10087) | honor | Ability 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | No Mere Dream (12201) | wrathgate | Quest q3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Nordrassil Scout (34044) | caverns treasure | Ally 3 | **enabler-cost**:Quest 3 | Rabatt für die nächste Karte |  |
| 0.60 | Nordrassil, the World Tree (22198) | crown | Location 0 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Operation Recombobulation (1292) | dark portal | Quest q4 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Orkahn of Orgrimmar (14186) | worldbreaker | Ally 4 | **recursion**:Ausrüstung 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Orox Darkhorn (24141) | ancients | Ally 2 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Pet Battle (37114) | mists | Ability 3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Pet Collector Kashum (37265) | mists | Ally 2 | **tutor**:Ally (Pet) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Phoenix (33025) | reign | Ally 4 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Piñata (10166) | honor | Item 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Poison Tipped (18009) | dungeon treasure | Ability 2 | **engine**:Ally (Rogue) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Polished Spaulders of Valor (19184) | elements | Armor 4 | **enabler-cost**:Ausrüstung 3 | Dauerhafter Rabatt |  |
| 0.60 | Portal (4051) | legion | Ability 2 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Power Infusion (13056) | icecrown | Ability 3 | **enabler-cost**:Karte 3 | Dauerhafter Rabatt |  |
| 0.60 | Power Word: Resurrection (23039) | tomb | Ability 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Prayer of the Ages (25035) | betrayal | Ability 7 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Prazo Whiptrick (21166) | throne | Ally 3 | **payoff**:Ausrüstung 3 | Bedingung "if you've played … this turn" |  |
| 0.60 | Premeditation (101) | azeroth | Ability 4 | **tutor**:Fähigkeit (Combo) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Primal Focus (13037) | icecrown | Ability 4 | **enabler-mana**:Ressourcen 3 | Macht mehrere eigene Ressourcen bereit |  |
| 0.60 | Pythisss, Herald of Frost (23150) | tomb | Ally 5 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Quagmirran's Eye (5231) | betrayer | Item 3 | **enabler-cost**:Fähigkeit 3 | Dauerhafter Rabatt |  |
| 0.60 | Raise from the Ashes (6092) | illidan | Ability 3 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Reanimator's Hacker (11241) | scourgewar | Weapon 4 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Reawakening (14039) | worldbreaker | Ability 5 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Rebirth (6031) | illidan | Ability 5 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Recall from the Brink (8089) | gladiator | Ability 5 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Reconstruct (11110) | scourgewar | Ability 2 | **recursion**:Ausrüstung 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Redeeming Dispel (24040) | ancients | Ability 2 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Repurposed Lava Dredger (14245) | worldbreaker | Weapon 3 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Resurrection (86) | azeroth | Ability 4 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Rexxar the Wanderer (33165) | reign | Ally 4 | **tutor**:Ally (Beast) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Rise and Be Recognized (10197) | honor | Quest q4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Ritual of the Ages (25051) | betrayal | Ability 4 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Robes of Arugal (18041) | dungeon treasure | Armor 3 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Roshen the Oathsworn (12145) | wrathgate | Ally 3 | **enabler-cost**:Fähigkeit (Aura) 3 | Dauerhafter Rabatt |  |
| 0.60 | Ruby Blazewing (14212) | worldbreaker | Ally 6 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Ruby Emissary (14213) | worldbreaker | Ally 4 | **enabler-cost**:Ally (Priest) 3 | Dauerhafter Rabatt |  |
| 0.60 | Ruin or Recall (37100) | mists | Ability 2 | **recursion**:Fähigkeit 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Rune of Zeth (23180) | tomb | Item 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Rysa the Earthcaller (5154) | betrayer | Ally 3 | **recursion**:Fähigkeit (Totem) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Sacred Circle (12063) | wrathgate | Ability 3 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Saurfang the Younger, Kor'kron Warlord (12146) | wrathgate | Ally 5 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Scheming Watcher (33152) | reign | Ally 2 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Scout Kurgo (10143) | honor | Ally 5 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Seal of Redemption (5075) | betrayer | Ability 3 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Sek Grimlash (5177) | betrayer | Ally 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Shade of Arugal (13157) | icecrown | Ally 4 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Shadow Tactics (3608) | grand melee | Ability 4 | **enabler-cost**:Fähigkeit (Combo) 3 | Dauerhafter Rabatt |  |
| 0.60 | Shadowburn (1113) | dark portal | Ability 2 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Shadowstrike (3127) | molten core treasure | Weapon 3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Shard of the Flame (3112) | molten core treasure | Item 4 | **engine**:Ressourcen 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Shard of the Scale (3027) | onyxia treasure | Item 2 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Short John Mithril (8154) | gladiator | Ally 3 | **tutor**:Ausrüstung 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Shroud of the Nethermancer (22051) | crown | Ability 6 | **tutor**:Ally (Demon) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Sira'kess Tide Priestess (21210) | throne | Ally 3 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Sixto the Earth-Blessed (33114) | reign | Ally 4 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Soup for the Soul (7254) | drums | Quest q4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Spellstrike Hood (3907) | bc crafted | Armor 5 | **copy**:Fähigkeit 3 | Kopiert eine Fähigkeit/Belohnung einmal |  |
| 0.60 | Spirit of Stormrage (6140) | illidan | Ally 9 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Spirit of Winter Veil (32301) | winter veil 2011 | Ability 7 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Spiritual Harmony (14082) | worldbreaker | Ability 3 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Spiritual Return (14101) | worldbreaker | Ability 2 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Splashtooth (22153) | crown | Ally 3 | **engine**:Ally (Murloc) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Starburst (19038) | elements | Ability 4 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Stargaze (18010) | dungeon treasure | Ability 4 | **engine**:Ally (Druid) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Style and Arms (37111) | mists | Ability 5 | **tutor**:Ausrüstung 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Summoning Portal (14112) | worldbreaker | Ability 2 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Sunken Treasure (358) | azeroth | Quest q3 | **recursion**:Ausrüstung 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Sustain or Reclaim (4029) | legion | Ability 2 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Swarmtooth (21192) | throne | Ally 2 | **engine**:Ally (Murloc) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Swift Brewfest Ram (32409) | holiday | Ally 2 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird |  |
| 0.60 | Swiftshift (1027) | dark portal | Ability 4 | **tutor**:Fähigkeit (Form) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Tauren Mystic (25108) | betrayal | Ally 2 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | That's Abominable! (13218) | icecrown | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | The Boon of Alexstrasza (13210) | icecrown | Quest q4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | The Defense of Nahom (23196) | tomb | Quest q5 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | The Missing Diplomat (342) | azeroth | Quest q4 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | The Relics of Wakening (1296) | dark portal | Quest q3 | **untap**:Ally 3 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.60 | The Ring of Blood: Brokentoe (8195) | gladiator | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | The Turning Tide (3438) | naxxramas treasure | Weapon 3 | **enabler-cost**:Ally 3 | Dauerhafter Rabatt |  |
| 0.60 | Thrall, Warchief of the Horde (13142) | icecrown | Ally 6 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Thunder Bluff Spiritwalker (24149) | ancients | Ally 6 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Thunder Bluff Steelsnout (24150) | ancients | Ally 4 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Thunder Bluff Wildheart (24152) | ancients | Ally 3 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Tinkmaster Overspark (2144) | outland | Ally 8 | **recursion**:Ausrüstung 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Totemic Focus (4102) | legion | Ability 2 | **enabler-cost**:Fähigkeit (Totem) 3 | Dauerhafter Rabatt |  |
| 0.60 | Totemic Recovery (5104) | betrayer | Ability 4 | **recursion**:Fähigkeit 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Tree of Life (2026) | outland | Ability 3 | **enabler-cost**:Fähigkeit (Restoration) 3 | Dauerhafter Rabatt |  |
| 0.60 | Trista, Herald of the Fel (21129) | throne | Ally 4 | **tutor**:Ally (Pet) 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Tundra MacGrann's Stolen Stash (1298) | dark portal | Quest q3 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Twilight Emissary (20163) | twilight | Ally 4 | **recursion**:Ally (Death) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Twin Spire Ruins (7268) | drums | Location 0 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Ulrac Bloodshadow (5182) | betrayer | Ally 5 | **recursion**:Ally (Demon) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Unholy Presence (11030) | scourgewar | Ability 2 | **enabler-cost**:Ausrüstung 3 | Dauerhafter Rabatt |  |
| 0.60 | Uplifting Prayer (10046) | honor | Ability 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Urn of Lost Memories (3427) | naxxramas treasure | Item 2 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Uther the Lightbringer (27010) | timewalkers | Hero 0 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Vagaries of Time (25189) | betrayal | Weapon 4 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Vengeful Gladiator's Bonecracker (7235) | drums | Weapon 2 | **engine**:Ressourcen 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Vengeful Gladiator's Earthshaker (10162) | honor | Armor 7 | **untap**:Ausrüstung 3 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.60 | Vial of Stolen Memories (22177) | crown | Item 6 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Vicious Circle (6104) | illidan | Ability 7 | **recursion**:Ally 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Victimize (8090) | gladiator | Ability 5 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Vigil of the Light (14124) | worldbreaker | Ability 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Vigor (6084) | illidan | Ability 2 | **enabler-mana**:Ressourcen 3 | Zusätzliche Ressource (Karte in die Ressourcenreihe) |  |
| 0.60 | Vindicator Zalreth (4226) | legion | Ally 7 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Vurkeran (10119) | honor | Ally 7 | **untap**:Fähigkeit 3 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.60 | Warchief Garrosh Hellscream (20149) | twilight | Ally 4 | **engine**:Ally (Horde) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Weeble (4170) | legion | Ally 6 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | What is Worth Fighting For (37324) | mists | Quest q5 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | White Camel (23163) | tomb | Ally 3 | **engine**:offene Ressource 3 | löst aus, wenn eine Ressource offen gelegt wird |  |
| 0.60 | Whitemane's Chapeau (303) | azeroth | Armor 4 | **recursion**:Fähigkeit 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Whitney Gravecaller (11198) | scourgewar | Ally 5 | **recursion**:Ally (Death) 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.60 | Winterhoof Frostheart (33119) | reign | Ally 2 | **engine**:Ally (Tauren) 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Wisdom (23072) | tomb | Ability 4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Witch Doctor Koo'zar (8018) | gladiator | Hero 0 | **enabler-mana**:Ressourcen 3 | Macht mehrere eigene Ressourcen bereit, Flip |  |
| 0.60 | Xela the Tormentor (6171) | illidan | Ally 6 | **recursion**:Ally 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Xod, Mogu Warlord (37253) | mists | Ally 4 | **recursion**:Ausrüstung 3 | Bringt Karten aus dem Friedhof ins Spiel |  |
| 0.60 | Ymirheim Chosen Warrior (13161) | icecrown | Ally 3 | **tutor**:Ally 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Yu'lon, the Jade Serpent (37255) | mists | Ally 7 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Yu'lon's Gift (37038) | mists | Ability 4 | **draw**:Karte 3 | Zieht zwei Karten |  |
| 0.60 | Zalekor the Ferocious (33161) | reign | Ally 6 | **engine**:Ally 3 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt |  |
| 0.60 | Zintix the Frostbringer (21136) | throne | Ally 3 | **tutor**:Karte 3 | Sucht eine Karte aus dem Deck auf die Hand |  |
| 0.60 | Zuur (14164) | worldbreaker | Ally 4 | **recursion**:Karte 3 | Holt Karten aus dem Friedhof auf die Hand |  |
| 0.57 | Reload (10031) | honor | Ability 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Ancient Moonkin Form (25008) | betrayal | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Arcane Intuition (3605) | grand melee | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Arcane Shot (33) | azeroth | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Berserk (11032) | scourgewar | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Blink (48) | azeroth | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Boundless Life (21070) | throne | Ability 1 | **payoff**:Ressourcen 2 | wirkt je Ressource | fuel:Fähigkeit 2 |
| 0.54 | Boundless Rage (22053) | crown | Ability 1 | **payoff**:Ressourcen 2 | wirkt je Ressource | fuel:Fähigkeit 2 |
| 0.54 | Celestial Communion (7020) | drums | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Drain Will (7076) | drums | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Eyes of the Beast (12039) | wrathgate | Ability 1 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Faithful Dispel (23036) | tomb | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Forager Cloudbloom (6155) | illidan | Ally 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Ally 2 |
| 0.54 | Frigid Winds (10086) | honor | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Greaves of Ancient Evil (11220) | scourgewar | Armor 3 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | untap:Ausrüstung 2 |
| 0.54 | Hammer of Justice (68) | azeroth | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Hexamorph (22057) | crown | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Infusion of Light (1060) | dark portal | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Invocation (5062) | betrayer | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Mogu Mentality (37099) | mists | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Nerves of Steel (7062) | drums | Ability 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Primal Wisdom (37081) | mists | Ability 1 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Ruthless Execution (24069) | ancients | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Scaramanga (1189) | dark portal | Ally 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Ally 2 |
| 0.54 | Shadowfiend (2061) | outland | Ally 2 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit | bounce:Ally 2 |
| 0.54 | Shaman Training (4099) | legion | Ability 1 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Speed of Light (37064) | mists | Ability 1 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte | fuel:Fähigkeit 2 |
| 0.54 | Spirit Totem (13205) | icecrown | Quest q2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Quest 2 |
| 0.54 | Staff of the Ruins (2220) | outland | Weapon 2 | **payoff**:Karte (Graveyard) 2 | wirkt je Karte im Friedhof | enabler-cost:Fähigkeit 2 |
| 0.54 | Starshot (8023) | gladiator | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Stormstrike (1101) | dark portal | Ability 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Subdue (26019) | aspects treasure | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Taste for Blood (6112) | illidan | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Tidal Infusion (11092) | scourgewar | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Timeless Arcana (25025) | betrayal | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Ursoc's Fury (11040) | scourgewar | Ability 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) | fuel:Fähigkeit 2 |
| 0.54 | Void Pact (12085) | wrathgate | Ability 2 | **draw**:Karte 2 | Zieht eine Karte | fuel:Fähigkeit 2 |
| 0.54 | Zor'dul Deathbinder (20152) | twilight | Ally 1 | **draw**:Karte 2 | Zieht eine Karte | fuel:Ally 2 |
| 0.47 | A Question of Gluttony (8193) | gladiator | Quest q7 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | A Refugee's Quandary (1295) | dark portal | Quest q3 | **untap**:Ausrüstung 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.47 | Aegwynn, Guardian of Tirisfal (25001) | betrayal | Master Hero 8 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.47 | Alchemist Finklestein (13164) | icecrown | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | An Ancient Awakens (22191) | crown | Quest q6 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | An OOX of Your Own (4310) | legion | Quest q6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.47 | Battle of Life and Death (20205) | twilight | Quest q6 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Belt of the Singing Blade (16011) | icecrown badge | Armor 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Blessing of the Old God (21228) | throne | Item 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Boundless Wild (21033) | throne | Ability 6 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.47 | Breaking the Bonds (19205) | elements | Quest q7 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Burly Berta (12112) | wrathgate | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Burning Winds (20078) | twilight | Ability 3 | **payoff**:Ally (Fire) 2 | Schwelle "if you control N or more …" |  |
| 0.47 | Conversing With the Depths (12206) | wrathgate | Quest q3 | **payoff**:Karte (Graveyard) 2 | wirkt je Karte im Friedhof |  |
| 0.47 | Corruption of Earth and Seed (7246) | drums | Quest q3 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Counting Out Time (14256) | worldbreaker | Quest q4 | **payoff**:Ressourcen 2 | Schwelle "if you control N or more …" |  |
| 0.47 | Deathlord Jones (13129) | icecrown | Ally 4 | **untap**:Ally (Ghoul) 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.47 | Documenting the Timeways (24234) | ancients | Quest q5 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Drek'Thar (10128) | honor | Ally 14 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Dryad's Wrist Bindings (10157) | honor | Armor 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Ellie Tinkervoid (26033) | aspects treasure | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Enabrin, Timewalker Druid (25117) | betrayal | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Fungal Growth (21034) | throne | Ability 4 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.47 | Galway Steamwhistle (185) | azeroth | Ally 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Goblin Tinker (33163) | reign | Ally 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Grazzle Grubhook (14175) | worldbreaker | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Grummle Caravan (37220) | mists | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Gul'dan (27015) | timewalkers | Hero 0 | **draw**:Karte 2 | Zieht zwei Karten, Flip |  |
| 0.47 | Hood of Hidden Flesh (28001) | timewalkers justice | Armor 1 | **payoff**:Ressourcen 2 | Schwelle "if you control N or more …" |  |
| 0.47 | Inoculation (1290) | dark portal | Quest q3 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.47 | Izzy Quizfiz (21150) | throne | Ally 1 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Landro's Gift (12102) | wrathgate | Ability 2 | **tutor**:Karte 2 | Sucht eine Karte aus dem Deck und legt sie oben aufs Deck |  |
| 0.47 | Luckydo (37285) | mists | Item 1 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.47 | Meekway Humzinger (1182) | dark portal | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Metzen the Reindeer (3986) | winter veil | Ally 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Mias the Fair (33088) | reign | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Nazzik, Timewalker Trickster (25120) | betrayal | Ally 4 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.47 | Onyxia Hide Backpack (3024) | onyxia treasure | Item 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Plainsrunner Marun (10139) | honor | Ally 1 | **enabler-cost**:Quest 2 | Rabatt für die nächste Karte |  |
| 0.47 | Platinum Disks of Swiftness (12184) | wrathgate | Item 1 | **enabler-cost**:Ally 2 | Rabatt für die nächste Karte |  |
| 0.47 | Raging Stance (26030) | aspects treasure | Ability 3 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Rak Skyfury (257) | azeroth | Ally 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Rescue the Survivors! (1297) | dark portal | Quest q3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.47 | Return to Angrathar (12214) | wrathgate | Quest q3 | **payoff**:Ally (Scourge) 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Runesong Dagger (4287) | legion | Weapon 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Scourge Tactics (11260) | scourgewar | Quest q5 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Scourgeborne Battlegear (3418) | naxxramas treasure | Armor 7 | **untap**:Ally (Ghoul) 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.47 | Scroll of Town Portal (33180) | reign | Item 1 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.47 | Servant of Neptulon (21217) | throne | Ally 1 | **enabler-cost**:Karte (Frost) 2 | Rabatt für die nächste Karte |  |
| 0.47 | Solanian's Belongings (1307) | dark portal | Quest q4 | **recursion**:Fähigkeit 2 | Legt eine Karte aus dem Friedhof oben aufs Deck |  |
| 0.47 | Stormstrike Mace (13199) | icecrown | Weapon 1 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Sunseeker Astromage (5214) | betrayer | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | Tania Falan (20125) | twilight | Ally 2 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.47 | The Defias Kingpin (18057) | dungeon treasure | Quest q5 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.47 | Therazane the Stonemother (19171) | elements | Ally 7 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Twisted Rampage (20101) | twilight | Ability 3 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Warglaive of Azzinoth (25190) | betrayal | Weapon 4 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.47 | Windspeaker Nuvu (20127) | twilight | Ally 1 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.47 | Yertle (22020) | crown | Ally 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.47 | Ysera the Dreamer (14022) | worldbreaker | Master Hero 20 | **payoff**:Ressourcen 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Aaron Goodchilde (23073) | tomb | Ally 2 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Abacus of Violent Odds (2208) | outland | Item 3 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Abasha Windstorm (22101) | crown | Ally 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Aessina's Boon (34005) | caverns treasure | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Alethar the Blightspreader (33069) | reign | Ally 5 | **recursion**:Ally 2 | Kann sich selbst aus dem Friedhof spielen |  |
| 0.40 | Alexi Barov (7157) | drums | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Anachronos (20169) | twilight | Ally 5 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Ar'tor's Mainstay (6205) | illidan | Armor 4 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Arcane Barrage (19047) | elements | Ability 4 | **recursion**:Fähigkeit 2 | Kann sich selbst aus dem Friedhof spielen |  |
| 0.40 | Arcane Blast (2038) | outland | Ability 3 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Arcane Inferno (19049) | elements | Ability 4 | **enabler-cost**:Fähigkeit 2 | Rabatt für die nächste Karte |  |
| 0.40 | Arcane Reflection (26011) | aspects treasure | Ability 3 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Archimonde the Defiler (27021) | timewalkers | Hero 0 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Are We There, Yeti? (346) | azeroth | Quest q6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Auchindoun Spirit Towers (7263) | drums | Location 0 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.40 | Aurastone Hammer (3114) | molten core treasure | Weapon 2 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Bark and Bite (22068) | crown | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Barnacle-Coated Greataxe (19191) | elements | Weapon 8 | **payoff**:Ausrüstung 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Barov Peasant Caller (304) | azeroth | Item 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Bedrock Talisman (32209) | worldbreaker badge | Item 6 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Belmaril, Timewalker Bloodmage (24123) | ancients | Ally 7 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Berserker Bracers (10153) | honor | Armor 4 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Blackhorn's Mighty Bulwark (26061) | aspects treasure | Armor 4 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Bladewhirl (33056) | reign | Ability 6 | **payoff**:Ausrüstung 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Blaise Ragefang (37122) | mists | Ally 7 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Blazing Elemental Totem (19080) | elements | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Blood and Thunder! (24077) | ancients | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Blood Parasite (23010) | tomb | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Blood Rune (12023) | wrathgate | Ability 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Bloodlust Brooch (16001) | badge | Item 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Bottled Elements (21231) | throne | Item 3 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Boundless Hellfire (23053) | tomb | Ability 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Boundless Might (21055) | throne | Ability 3 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Boundless Shadows (21059) | throne | Ability 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Boundless Winter (23011) | tomb | Ability 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Brewmaster Chen Stormstout (37260) | mists | Ally 5 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Broan Charges-the-Fight (2154) | outland | Ally 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Bronze Drakonid (19162) | elements | Ally 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Brood Mother (33125) | reign | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Burst of Knowledge (2210) | outland | Item 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Celadon Pendant (16042) | worldbreaker badge | Item 2 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Chief Researcher Amereldine (7161) | drums | Ally 6 | **engine**:Quest 2 | Motor, einmal je Zug |  |
| 0.40 | Chompers (21040) | throne | Ally 5 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Coif of the Wicked (6207) | illidan | Armor 5 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Coilskar General (3346) | black temple raid | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Cold Forged Hammer (7224) | drums | Weapon 3 | **payoff**:Ally (Frost) 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Conjured Cinnamon Roll (7035) | drums | Ability 2 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Cower (7021) | drums | Ability 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Crimson Tempest (37074) | mists | Ability 7 | **payoff**:Fähigkeit 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Cryptfiend's Bite (3431) | naxxramas treasure | Weapon 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Curse of Doom (12079) | wrathgate | Ability 3 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Daedak the Graveborne (23099) | tomb | Ally 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Daniel Darkheart (33073) | reign | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Dark Portal Hearthstone (25174) | betrayal | Item 5 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Darlon Blacksoul (24086) | ancients | Ally 5 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Dayna Cousin-to-Sun (1205) | dark portal | Ally 2 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Death Coil (3706) | death knight starter | Ability 3 | **untap**:Ally (Ghoul) 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Death's Duo (21028) | throne | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Deathwing the Destroyer (20021) | twilight | Master Hero 60 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Debros Cousin-to-Moon (1206) | dark portal | Ally 2 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Deep Sea Salvage (5249) | betrayer | Quest q4 | **recursion**:Karte 2 | Legt eine Karte aus dem Friedhof oben aufs Deck |  |
| 0.40 | Demonic Corruption (20087) | twilight | Ability 3 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Desecrator Stormclaw (5036) | betrayer | Hero 0 | **recursion**:Fähigkeit (Form) 2 | Holt Karten aus dem Friedhof auf die Hand, Flip |  |
| 0.40 | Devout Aurastone Hammer (14239) | worldbreaker | Weapon 2 | **enabler-cost**:Ally 2 | Rabatt für die nächste Karte |  |
| 0.40 | Divinity (24031) | ancients | Ability 3 | **payoff**:Karte (Graveyard) 2 | wirkt je Karte im Friedhof |  |
| 0.40 | Doom Commander Zaakuul (25134) | betrayal | Ally 5 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Dragonkin Menace (341) | azeroth | Quest q3 | **untap**:Ally 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Dreadbark Grove (37034) | mists | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Drek'Thar, Frostwolf General (33099) | reign | Ally 7 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Duty Bound (6106) | illidan | Ability 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Edwin VanCleef (18027) | dungeon treasure | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Edwin VanCleef (27004) | timewalkers | Hero 0 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Elemental Echo (24050) | ancients | Ability 6 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Elemental Shield (13068) | icecrown | Ability 4 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Elwynn Burglar (33076) | reign | Ally 3 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Emerald-Scale Greaves (2196) | outland | Armor 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Energized (7067) | drums | Ability 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Enveloping Mists (37053) | mists | Ability 2 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Essence of Rage (22066) | crown | Ability 5 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Fall Back (160) | azeroth | Ability 2 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Favor of Nature (20030) | twilight | Ability 2 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Feline Grace (11035) | scourgewar | Ability 2 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Felsteel Reaper (3905) | bc crafted | Weapon 8 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Feral Spirit (11086) | scourgewar | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Ferandus Duskfall (11131) | scourgewar | Ally 4 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Fletcher's Gloves of the Phoenix (3931) | honor crafted | Armor 3 | **recursion**:Ausrüstung 2 | Kann sich selbst aus dem Friedhof spielen |  |
| 0.40 | Force of Nature (2022) | outland | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Fortified Defenses (25056) | betrayal | Ability 4 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Freeze in Place (37094) | mists | Ability 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Friends in High Places (8019) | gladiator | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Frost Rune (13021) | icecrown | Ability 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Frost Stasis (25023) | betrayal | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Gahz'rilla (25015) | betrayal | Ally 7 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Girdle of Uther (289) | azeroth | Armor 4 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Gladiator Sepirion (8130) | gladiator | Ally 7 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Glory to the Alliance! (24076) | ancients | Ability 2 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Gloves of the Frozen Glade (13172) | icecrown | Armor 3 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Gloves of Token Respect (12172) | wrathgate | Armor 3 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Goldrinn (24181) | ancients | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Grand Empress Shek'zeer (37217) | mists | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Grimnar (21077) | throne | Ally 6 | **payoff**:Ally (Graveyard) 2 | wirkt je Karte im Friedhof |  |
| 0.40 | Gutbuster (14241) | worldbreaker | Weapon 4 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Halaa (7264) | drums | Location 0 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Hand of Gul'dan (23057) | tomb | Ability 7 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Hash'assar (37019) | mists | Hero 0 | **recursion**:Ally 2 | Bringt Karten aus dem Friedhof ins Spiel, Flip |  |
| 0.40 | Hauberk of Desolation (4263) | legion | Armor 5 | **untap**:Ally 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Hellfire Citadel (7265) | drums | Location 0 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.40 | Herod's Shoulder (293) | azeroth | Armor 3 | **tutor**:Ausrüstung 2 | Sucht eine Karte aus dem Deck und legt sie oben aufs Deck |  |
| 0.40 | High Inquisitor Whitemane (18029) | dungeon treasure | Ally 5 | **recursion**:Ally 2 | Legt eine Karte aus dem Friedhof oben aufs Deck |  |
| 0.40 | Highborne Soul Mirror (32109) | worldbreaker crafted | Item 7 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Hovin the Shield (3812) | drums starter | Ally 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Human Darkweaver (25070) | betrayal | Ally 4 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Human Sniper (25075) | betrayal | Ally 5 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Huo, Spirit of Fire (37222) | mists | Ally 7 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Hymn of Hope (19066) | elements | Ability 2 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Ian Barus (24095) | ancients | Ally 3 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Illidan Stormrage (27005) | timewalkers | Hero 0 | **payoff**:Fähigkeit (Graveyard) 2 | wirkt je Karte im Friedhof |  |
| 0.40 | Illidari Archon (3348) | black temple raid | Ally 3 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Infestation (21029) | throne | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Inner Will (20065) | twilight | Ability 3 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Intervening Shot (25016) | betrayal | Ability 2 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Invulnerable Mail (296) | azeroth | Armor 7 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Ivus the Forest Lord (1169) | dark portal | Ally 14 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Ixamos the Redeemed (5003) | betrayer | Hero 0 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Jacob Blackcrest (16061) | cat promo | Hero 0 | **recursion**:Ally (Demon) 2 | Holt Karten aus dem Friedhof auf die Hand, Flip |  |
| 0.40 | Jae'va the Relentless (5165) | betrayer | Ally 7 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Jaktip (13078) | icecrown | Ally 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Jar Soul (2087) | outland | Ability 4 | **enabler-cost**:Ally (Pet) 2 | Rabatt für die nächste Karte |  |
| 0.40 | Jarrod Gravon (14141) | worldbreaker | Ally 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Jasmia, Nature's Chosen (20004) | twilight | Hero 0 | **engine**:Ally 2 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt, Flip |  |
| 0.40 | Javeer (20112) | twilight | Ally 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Jessa the Lifebound (20114) | twilight | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Jhuunash (14107) | worldbreaker | Ally 3 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Jina-Kang, Kindness of Chi-ji ⚠ (37273) | mists | Armor 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Johnny B. Goode (33084) | reign | Ally 2 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Joja'bee (3816) | drums starter | Ally 3 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Justicar Ularu (12120) | wrathgate | Ally 5 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Kamboozle, Bringer of Doom (6006) | illidan | Hero 0 | **draw**:Karte 2 | Zieht zwei Karten, Flip |  |
| 0.40 | Kanga the Primal (19014) | elements | Hero 0 | **enabler-cost**:Fähigkeit (Feral) 2 | Dauerhafter Rabatt, Flip |  |
| 0.40 | Keeper Remulos (12169) | wrathgate | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Ko'gun, Hammer of the Firelord (23188) | tomb | Weapon 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Kralnor (1220) | dark portal | Ally 3 | **tutor**:Karte 2 | Sucht eine Karte aus dem Deck und legt sie oben aufs Deck |  |
| 0.40 | Lady Vashj (5210) | betrayer | Ally 9 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Leader of the Pack (14251) | worldbreaker | Quest q6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Legendary Leathers, Dalaran (11268) | scourgewar | Location 0 | **enabler-cost**:Ausrüstung 2 | Rabatt für die nächste Karte |  |
| 0.40 | Lokholar the Ice Lord (1222) | dark portal | Ally 14 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Lord Darius Crowley (20118) | twilight | Ally 7 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Lord Godfrey (18030) | dungeon treasure | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Lorraina the Red Harbinger (34048) | caverns treasure | Ally 5 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Magiskull Cuffs (1255) | dark portal | Armor 3 | **enabler-cost**:Fähigkeit 2 | Rabatt für die nächste Karte |  |
| 0.40 | Manifested Anger (37091) | mists | Ability 3 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Mark of Cenarius (26005) | aspects treasure | Ability 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Mark of Elderlimb (22013) | crown | Ability 2 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Marta Spires (6007) | illidan | Hero 0 | **recursion**:Ally 2 | Bringt Karten aus dem Friedhof ins Spiel, Flip |  |
| 0.40 | Militia Commander Balor (21124) | throne | Ally 7 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Mirror Image (11056) | scourgewar | Ability 2 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Mojo Shaper Ojo'mon (2014) | outland | Hero 0 | **recursion**:Ally 2 | Bringt Karten aus dem Friedhof ins Spiel, Flip |  |
| 0.40 | Monstrous Cleave (21086) | throne | Ability 4 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Mrglrglmrglmrrrlggg (16091) | blizzcon | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Mudseer Mumbo (37020) | mists | Hero 0 | **payoff**:Quest 2 | Bedingung "if you've played … this turn", Flip |  |
| 0.40 | Murkdeep (31101) | murkdeep | Hero 0 | **engine**:Ally (Murloc) 2 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt, Flip |  |
| 0.40 | Myro Lumastis (25079) | betrayal | Ally 3 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Nathanos Blightcaller (11186) | scourgewar | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Nature Unleashed (7102) | drums | Ability 7 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Nature's Vengeance (12034) | wrathgate | Ability 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Noggenfogger Elixir (309) | azeroth | Item 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Obsidian Colossus (23155) | tomb | Ally 6 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Olivia Fletcher (37004) | mists | Hero 0 | **enabler-mana**:Ressourcen 2 | Zusätzliche Ressource (Karte in die Ressourcenreihe), Flip |  |
| 0.40 | On Your Feet (164) | azeroth | Ability 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Overwhelm (22060) | crown | Ability 2 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Pandamonium! (7110) | drums | Ability 7 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Phadalus the Enlightened (1004) | dark portal | Hero 0 | **recursion**:Fähigkeit (Totem) 2 | Holt Karten aus dem Friedhof auf die Hand, Flip |  |
| 0.40 | Plasma Rat's Hyper-Scythe (5237) | betrayer | Weapon 6 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Platinum Shield of the Valorous (4266) | legion | Armor 3 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Poison Fang Bracers (23173) | tomb | Armor 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Prayer of Spirit (13057) | icecrown | Ability 4 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Pygmy Pyramid (23157) | tomb | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Pyromaniac (20051) | twilight | Ability 10 | **payoff**:Karte (Fire) 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Raging Earth Elemental Totem (34029) | caverns treasure | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Rapid Fire (43) | azeroth | Ability 2 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Ras'fari Bloodfrenzy (5172) | betrayer | Ally 6 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Raso'jin (23109) | tomb | Ally 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Reforestation (8021) | gladiator | Ability 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Roza the Star-Mother (33110) | reign | Ally 5 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Ruby Gemsparkle (1005) | dark portal | Hero 0 | **draw**:Karte 2 | Zieht zwei Karten, Flip |  |
| 0.40 | Saeryn Dusksorrow (3702) | death knight starter | Hero 0 | **recursion**:Ausrüstung 2 | Holt Karten aus dem Friedhof auf die Hand, Flip |  |
| 0.40 | Safeguard (4120) | legion | Ability 2 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Samope Squirrelkin (37181) | mists | Ally 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Sanguine Presence (19030) | elements | Ability 4 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Sarn Earthtrembler (7193) | drums | Ally 6 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Saurfang the Younger (5175) | betrayer | Ally 6 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Seal of the Crusader (1064) | dark portal | Ability 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Secrets of the Ages (25024) | betrayal | Ability 4 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Sen'zir Beastwalker (14) | azeroth | Hero 0 | **recursion**:Ally (Pet) 2 | Holt Karten aus dem Friedhof auf die Hand, Flip |  |
| 0.40 | Sepirion (7194) | drums | Ally 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Setesh, Construct of Destruction (23178) | tomb | Item 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Shadowfang Keep (18060) | dungeon treasure | Location 0 | **enabler-cost**:Ally 2 | Rabatt für die nächste Karte |  |
| 0.40 | Shadowseer Calista (19124) | elements | Ally 5 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Shadowy Apparition (23041) | tomb | Ally 2 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Shield Wall (8081) | gladiator | Ability 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Shroud of the High Priest (22034) | crown | Ability 6 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Sinestra (20160) | twilight | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Smite's Reaver (18054) | dungeon treasure | Weapon 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Snake Trap (5055) | betrayer | Ability 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Southshore (7258) | drums | Location 0 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.40 | Spelunker Maddocks (10117) | honor | Ally 4 | **payoff**:Karte (Graveyard) 2 | wirkt je Karte im Friedhof |  |
| 0.40 | Spire of Scarlet Pain (23194) | tomb | Weapon 6 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Spirit of Redemption (12064) | wrathgate | Master Hero 25 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Sprint (4087) | legion | Ability 4 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Stella Bellamy (24110) | ancients | Ally 6 | **payoff**:Ally (Human) 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Stitches (1246) | dark portal | Ally 4 | **payoff**:Ally (Graveyard) 2 | wirkt je Karte im Friedhof |  |
| 0.40 | Stonebranch, Ancient of War (22159) | crown | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Stormwind City (7259) | drums | Location 0 | **enabler-cost**:Ally 2 | Rabatt für die nächste Karte |  |
| 0.40 | Stromdak of Ironforge (30091) | alliance warrior | Hero 0 | **tutor**:Ausrüstung 2 | Sucht eine Karte aus dem Deck auf die Hand, Flip |  |
| 0.40 | Sumi'jin, Guardian of Cenarius (20018) | twilight | Hero 0 | **engine**:Ally 2 | löst aus, wenn ein anderer Ally unter deiner Kontrolle ins Spiel kommt, Flip |  |
| 0.40 | Sunfury Briefings (5246) | betrayer | Quest q5 | **untap**:Ally 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Surge of Life - WRG (12078) | wrathgate | Ability 3 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Tahanu Brinkrunner (6016) | illidan | Hero 0 | **recursion**:Ally 2 | Holt Karten aus dem Friedhof auf die Hand, Flip |  |
| 0.40 | Tal'zin (3719) | death knight starter | Ally 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Tanks for Everything, Dalaran (11270) | scourgewar | Location 0 | **untap**:Ausrüstung 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Tar'gak the Felcrazed (21196) | throne | Ally 9 | **payoff**:Ally 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Tarnished Raging Berserker's Helm (20184) | twilight | Armor 3 | **untap**:Ally 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Tarren Mill (7261) | drums | Location 0 | **draw**:Karte 2 | Zieht eine Karte |  |
| 0.40 | Tarwila Gladespring (4167) | legion | Ally 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Tempest Elemental (33048) | reign | Ally 4 | **bounce**:Ally 2 | Eigenen Ally auf die Hand zurück (Einspiel-Effekte erneut nutzen) |  |
| 0.40 | Tempest, Son-of-Storms (2188) | outland | Ally 7 | **untap**:Ally 2 | Macht eigene Allies/Helden/Karten bereit |  |
| 0.40 | Tewa Wildmane (261) | azeroth | Ally 6 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Thaka Deadeye (12020) | wrathgate | Hero 0 | **enabler-mana**:Ressourcen 2 | Macht mehrere eigene Ressourcen bereit, Flip |  |
| 0.40 | The Aim of Eagles (8026) | gladiator | Ability 2 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | The Darkspeaker's Footpads (11219) | scourgewar | Armor 2 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | The Ring of Blood (8202) | gladiator | Location 0 | **enabler-cost**:Quest 2 | Rabatt für die nächste Karte |  |
| 0.40 | The Unbreakable Will (34070) | caverns treasure | Weapon 4 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Thrandis the Venomous (14193) | worldbreaker | Ally 6 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Thrash Blade (336) | azeroth | Weapon 4 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Thunderstorm (13073) | icecrown | Ability 4 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Tidus the Relentless (19127) | elements | Ally 5 | **payoff**:Ressourcen 2 | wirkt je Ressource |  |
| 0.40 | Tihan, Scepter of the Sleeping Emperor (37298) | mists | Weapon 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Timeless Bounty (25013) | betrayal | Ability 3 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Timewalker Juggernaut (25122) | betrayal | Ally 3 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Timewalker Shadowseer (25123) | betrayal | Ally 6 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Timewalker Smasher (25124) | betrayal | Ally 5 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Timewalker Vanguard (25125) | betrayal | Ally 2 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Tor Earthwalker (22122) | crown | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Toraan, Eye of O'ros (24119) | ancients | Ally 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Trade Prince Gallywix (14195) | worldbreaker | Ally 2 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Travel Form (1029) | dark portal | Ability 2 | **enabler-cost**:Quest 2 | Rabatt für die nächste Karte |  |
| 0.40 | Treespeaker Onaha (21170) | throne | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Trilik the Light's Spark (20008) | twilight | Hero 0 | **enabler-cost**:Ally 2 | Dauerhafter Rabatt, Flip |  |
| 0.40 | Tur'gan, Darkspear Gearhead (37192) | mists | Ally 6 | **payoff**:Ausrüstung 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Twinblade of the Phoenix (8186) | gladiator | Weapon 5 | **recursion**:Ausrüstung 2 | Kann sich selbst aus dem Friedhof spielen |  |
| 0.40 | Uh'gali the Elementalist (13145) | icecrown | Ally 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Unen Rataan (2149) | outland | Ally 2 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Unholy Rune (11031) | scourgewar | Ability 2 | **enabler-cost**:Karte 2 | Rabatt für die nächste Karte |  |
| 0.40 | Unleash Elements (19086) | elements | Ability 3 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Unrelenting Assault (4123) | legion | Ability 5 | **untap**:Held 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Unstable Corruption (21218) | throne | Ally 3 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Vanndar Stormpike (10118) | honor | Ally 14 | **payoff**:Karte 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Violet Proto-Drake (32112) | worldbreaker crafted | Ally 7 | **payoff**:Ally (Dragonkin) 2 | Senkt die eigenen Kosten je Karte im Spiel/Friedhof (kein Zug-Combo, Schwelle) |  |
| 0.40 | Violet Signet of the Archmage (28005) | timewalkers justice | Item 3 | **enabler-cost**:Fähigkeit 2 | Rabatt für die nächste Karte |  |
| 0.40 | Wand of Ruby Claret (14249) | worldbreaker | Weapon 3 | **recursion**:Fähigkeit 2 | Legt eine Karte aus dem Friedhof oben aufs Deck |  |
| 0.40 | Watsun, Timewalker Lightshield (25126) | betrayal | Ally 3 | **payoff**:Ally 2 | Schwelle "if you control N or more …" |  |
| 0.40 | Weldon Barov (7151) | drums | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Wild Cascade (22016) | crown | Ability 6 | **token**:Ally 2 | Erzeugt Token-Kopien |  |
| 0.40 | Wildlife Defender (19187) | elements | Armor 2 | **recursion**:Ally 2 | Legt eine Karte aus dem Friedhof oben aufs Deck |  |
| 0.40 | Wildseer Varel (21010) | throne | Hero 0 | **tutor**:Karte 2 | Sucht eine Karte aus dem Deck auf die Hand, Flip |  |
| 0.40 | Windfury Infusion (10067) | honor | Ability 6 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Windfury Totem (118) | azeroth | Ability 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Windfury Weapon (119) | azeroth | Ability 2 | **untap**:Ausrüstung 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Windrunner's Heartseeker (3527) | citadel treasure | Weapon 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Windseer Tarus (271) | azeroth | Ally 4 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Wrecking Crew (12092) | wrathgate | Ability 2 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Xander Blackcrow (25088) | betrayal | Ally 5 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Zafira Ragebolt (25114) | betrayal | Ally 3 | **enabler-mana**:Ressourcen 2 | Macht eine eigene Ressource bereit |  |
| 0.40 | Zaza'jun (22128) | crown | Ally 4 | **token**:Ally 2 | Erzeugt mehrere Ally-Token |  |
| 0.40 | Zugna, Windseer Apprentice (12155) | wrathgate | Ally 2 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |
| 0.40 | Zumix of Kezan (30132) | horde mage | Hero 0 | **draw**:Karte 2 | Zieht zwei Karten, Flip |  |
| 0.40 | Zy'lah Manslayer (276) | azeroth | Ally 7 | **untap**:Ally 2 | Macht Ally/Held/Waffe bereit (erneut angreifen/nutzen) |  |

## Treibstoff ohne weitere Rolle (479 Karten)

Billige Karten (Kosten 0/1, X-Kosten, Ersatzkosten, billig mit Kartenziehen; Quests ≤ 2), die eine Combo-Kette nur verlängern. Treibstoff der Stärke 1 (billige Allies/Ausrüstung ohne Bonus) fehlt hier. Je Art die stärksten:

- **Fähigkeit** (382): Lesson of the Divine (12053, 4, Ersatzkosten), Lesson of the Arcane (12048, 3, Ersatzkosten), Lesson of the Grave (12027, 3, Ersatzkosten), Bait the Trap (6035, 3, Ersatzkosten), Endure (24019, 3), Fast-Acting Poison (25038, 3), Feint (6077, 3), Flare (14047, 3), Heroic Throw (13084, 3, Ersatzkosten), Instant Poison (13064, 3, Ersatzkosten), Lesser Heal (6069, 3), Lesson of the Beast (12041, 3, Ersatzkosten), Lesson of the Call (12089, 3, Ersatzkosten), Lesson of the Elements (12077, 3, Ersatzkosten), Lesson of the Light (12061, 3, Ersatzkosten), Lesson of the Nether (12083, 3, Ersatzkosten), Lesson of the Shadow (12067, 3, Ersatzkosten), Lesson of the Wild (12033, 3, Ersatzkosten), Power Word: Vitality (21062, 3), Presence of Mind (7038, 3), Pummel (6109, 3, Ersatzkosten), Scorch (1053, 3), Shield Bash (147, 3, Ersatzkosten), Shield Block (11112, 3, Ersatzkosten), Shield Counter (37102, 3, Ersatzkosten), …
- **Quest** (79): A Legend in the Making (37306, 3), Gurok the Usurper (4304, 3), Natural Remedies (4309, 3), Preparing for War (5259, 3), Seeds of Their Demise (21258, 3), Death's Gaze (11254, 2), Needs More Cowbell (5256, 2), Pride of the Fel Horde (4311, 2), Taretha's Diversion (25200, 2), The Battle Is Won, the War Goes On (22193, 2), The Fall of the Betrayer (3312, 2), The Mighty U'cha (14264, 2), The Ultimate Bloodsport (2243, 2), A Bird in Hand (19204, 2), A Demonic Presence (25195, 2), A Hero's Burden (13214, 2), A Proper String (13203, 2), A Rare Bean (7250, 2), Alas, Andorhal (1311, 2), All That Rises (19203, 2), As the Crow Flies (1312, 2), Big Game Hunter (348, 2), Black Heart of Flame (22194, 2), Blackout (20206, 2), Blueleaf Tubers (349, 2), …
- **Ally** (13): Adonal Brokenhoof (33094, 2), Babagahnoosh the Grumpy (13165, 2), Baby Murloc (22149, 2), Battlemage Vyara (6187, 2, Ersatzkosten), Clara Graves (1203, 2, Ersatzkosten), Julia Graves (1216, 2, Ersatzkosten), Kiani De'nara (2169, 2, Ersatzkosten), Magistrix Maelnerana (2172, 2, Ersatzkosten), Nalonae (2180, 2, Ersatzkosten), Plainswatcher Taro (10140, 2, Ersatzkosten), Rulrin (4109, 2), Twilight Vanquisher Knolan (11195, 2, Ersatzkosten), Valeera Sanguinar (8150, 2, Ersatzkosten)
- **Ausrüstung** (5): Eskhandar's Right Claw (3121, 2, Ersatzkosten), Fool's Bane (25180, 2), Frostbridge Orb (13180, 2), Shalug'doom, the Axe of Unmaking (20202, 2), Vileblade of the Betrayer (5241, 2, Ersatzkosten)
