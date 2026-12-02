# Inspire (Aldor) – Deck

Helden: **Fraznak the Furious** (ID 19012, Warrior/Horde) · 60 Karten · 15 Quests, 45 Nicht-Quest-Karten.

**Anteil Inspire/Aldor/Synergie: 33 von 45 Nicht-Quest-Karten = 73,3 %** (bezogen auf alle 60 Karten: 55,0 %). Die 33 Karten sind Aldor-Karten mit Inspire bzw. direkter Inspire-Unterstützung; die restlichen 12 sind bewusst gewählte Füllkarten (siehe unten). Damit ist die Bedingung „deutlich über die Hälfte“ klar erfüllt.

## Kartenliste

### Quests (15)

| Anzahl | Karte | ID | Anmerkung |
|---:|---|---:|---|
| 4 | Marks of Kil'jaeden | 5245 | Aldor-Draw-Quest, billig mit Inspire-Ally |
| 4 | Return to the Aldor | 6233 | Aldor-Draw-Quest, billig mit zweitem Aldor |
| 4 | Hellfire Fortifications | 4305 | Draw, wenn ein Ally gespielt wurde |
| 3 | Against the Legion | 4294 | Draw als Ressourcen-Aufholjagd |

### Allies (28)

| Anzahl | Karte | ID |
|---:|---|---:|
| 4 | Vindicator Kaldel | 4222 |
| 4 | Marksman Glous | 5191 |
| 3 | Vindicator Agran | 5193 |
| 2 | Xavar the Resourceful | 4227 |
| 2 | Anchorite Alonora | 4213 |
| 2 | Instructor Giralo | 6176 |
| 2 | Vindicator Javlo | 6180 |
| 2 | Anchorite Onkoth | 5186 |
| 2 | Exarch Orelis | 5189 |
| 2 | Vindicator Aluumen | 6178 |
| 2 | Anchorite Karja | 5185 |
| 1 | Barak the Shamed | 227 |

### Ausrüstung (6)

| Anzahl | Karte | ID |
|---:|---|---:|
| 2 | Medallion of the Lightbearer | 6220 |
| 2 | Lightwarden's Band | 6219 |
| 2 | Vindicator's Brand | 6231 |

### Fähigkeiten (11)

| Anzahl | Karte | ID |
|---:|---|---:|
| 3 | Rallying Shout | 2095 |
| 3 | Charge | 137 |
| 3 | Battle Shout | 135 |
| 2 | Conquering Shout | 13082 |

## Begründung der Füllkarten

Als Füllkarten zählen die 12 Karten außerhalb des 33er Aldor-/Inspire-Kerns:

| Karte | Anzahl | Begründung |
|---|---:|---|
| Rallying Shout | 3 | Gibt allen Allies Protector. Schützt den Aufbau und passt zu Agran/Medallion, die Protectors im gegnerischen Ready Step wieder bereitstellen. |
| Charge | 3 | Ein-Man-Kosten-Entfernung bzw. Tap und zugleich Kartenziehen; hält das Deck gegen schnelle Gegner stabil und findet die Engine. |
| Battle Shout | 3 | Dauerhaft +1 ATK für alle Allies; macht aus dem breiten Inspire-Board echten Druck und beschleunigt den Abschluss. |
| Conquering Shout | 2 | Assault 2 für alle Allies; entscheidet board-lastige Spiele, wenn die Inspire-Engine steht. |
| Barak the Shamed | 1 | Einziger Nicht-Aldor-Ally: 5/5, beim Ausspielen bieten beide Spieler geheim – wer höher bietet, bekommt ihn und nimmt so viel Schaden. Einzelstück, schwächste Synergie im Deck. |

Auch die Quests sind kein Selbstzweck: Marks of Kil'jaeden und Return to the Aldor sind Aldor-Karten und werden mit der Inspire-Engine günstig abgeschlossen; Hellfire Fortifications und Against the Legion liefern verlässlich Nachschub.

## Spielplan

1. Früh günstige Aldor-Allies (Kaldel, Glous, Xavar, Giralo) und Draw-Quests ausspielen, um Ressourcen und Kartenfluss zu sichern.
2. Im gegnerischen Ready Step Inspire nutzen: Glous macht Quests billiger, Kaldel/Giralo readien zusätzliche Allies, Javlo zieht Karten; Medallion und Agran schützen die Schlüssel-Allies.
3. Mit Rallying Shout, Battle Shout und Conquering Shout das Board halten und in Druck umwandeln; Charge räumt störende Blocker oder Helden ab und zieht dabei.
4. Große Aldor-Allies (Karja, Orelis, Onkoth, Aluumen) als Abschluss legen; Vindicator's Brand beseitigt störende Fähigkeiten oder Ausrüstung.

## Messergebnisse

Simulation mit `insp_harness.js`, Seed 200, je Gegner 6 Spiele pro Sitz (also **12 Spiele je Gegner und Variante**), gleiche acht Turnier-Gegner wie in den vorherigen Läufen. Jede Variante hat damit **96 Spiele**.

Gegner: #3 Phadalus (Shaman/Alliance), #15 Grennan (Shaman/Horde), #19 Rotun (Rogue/Alliance), #22 Jihan (Mage/Alliance), #27 Velindra (Mage/Horde), #31 Obora (Mage/Alliance), #34 Bo'jo (Warrior/Horde), #40 Pagatha (Warlock/Horde).

| Variante | #3 | #15 | #19 | #22 | #27 | #31 | #34 | #40 | Gesamt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| J_core36 | 25,0 | 50,0 | 41,7 | 41,7 | 33,3 | 58,3 | 83,3 | 25,0 | **44,8 %** (43/96) |
| L_antiburn | 33,3 | 25,0 | 66,7 | 41,7 | 25,0 | 50,0 | 83,3 | 8,3 | **41,7 %** (40/96) |
| M_bodies | 25,0 | 58,3 | 58,3 | 50,0 | 50,0 | 66,7 | 91,7 | 8,3 | **51,0 %** (49/96) |
| Q_E_lazy | 16,7 | 75,0 | 41,7 | 58,3 | 75,0 | 66,7 | 75,0 | 16,7 | **53,1 %** (51/96) |
| S_atani_band | 16,7 | 58,3 | 41,7 | 33,3 | 50,0 | 50,0 | 75,0 | 8,3 | **41,7 %** (40/96) |
| E_lionar_ctrl15 | 33,3 | 75,0 | 41,7 | 75,0 | 58,3 | 83,3 | 75,0 | 8,3 | **56,3 %** (54/96) |
| **H_fraznak_aggro** | **50,0** | **91,7** | **66,7** | **50,0** | **50,0** | **66,7** | **91,7** | **16,7** | **60,4 %** (58/96) |

Alle Werte sind Siegquoten in Prozent. **H_fraznak_aggro ist die stärkste gemessene Variante** und erfüllt mit 73,3 % Inspire-/Aldor-Anteil die Deckbedingung. Deshalb ist genau diese Liste in `docs/deck_inspire.json` hinterlegt.

> Hinweis: 96 Spiele je Variante ergeben ein 95-%-Intervall von ungefähr ±10 Prozentpunkten. Die Rangfolge H > E > Q > M > J/L/S ist als Tendenz zu lesen. H war gegen Shaman, Rogue und Warrior klar vorn; die schwächsten Werte kamen gegen Mage (#22/#27/#31) und Warlock (#40).
