# Opfer-Deck „Marlowe" – Kartenkandidaten

**Hero:** Marlowe the Felsworn (5013) – Alliance, Human, Warlock, Talent **Traitor**, 28 Health, Alchemie/Verzauberkunst.
**Deckbau:** Alliance + Neutral + Warlock-Karten; Traitor-Karten erlaubt; keine Talent-Spec-Karten; keine Loyal-Karten; keine fremden Reputationen. Quests/Locations sind Ressourcen → ca. 15–18 Slots.
**Geprüft:** Alle unten genannten Karten sind in der Engine implementiert (FX vorhanden) und ohne `CARD_ISSUES`. Karten mit `[ISSUE]` (z. B. Gakuri, Nimanda, Grimnar) sind bewusst ausgeschlossen.

---

## 1. Die Gewinnlinien

| Linie | Karten | Kosten | Effekt | Bewertung |
|---|---|---|---|---|
| **A. Azaloth + Marlowe-Flip** | Azaloth (6197) + Marlowe (5013) | (2) + Flip | Azaloth (50 Health) opfern → Ziel-Held hat −50 Health → tot | Primär-Finisher, 1× pro Spiel, Ziel muss targetbar sein |
| **B. Azaloth + Mezzik** | Azaloth + Mezzik Darkspark (207) | (1) | Mezzik aktivieren, Azaloth opfern → 50 Schattenschaden | Jede Runde wiederholbar, nur 1 Mana |
| **C. Azaloth + Dominate** | Azaloth + Dominate (10072) | (4) | Ally opfern → Held macht Schaden = ATK (50) an **jeden** gegnerischen Helden und Ally | One-Shot-AoE-Finisher, braucht kein Ziel |
| **D. Azaloth + Grim Harvest** | Azaloth + Grim Harvest (19092) | (2) | Jede Runde optional opfern → 12 Schatten + 12 Heilung | Langsamer Wert/Stabilisierung |
| **E. Loop (Vorsicht)** | Ritual Sacrifice (1112) + Revival Stone (7104) / Soulstone (10074) | (2)+(2/3) | Ally stirbt → kommt sofort zurück → wieder opfern → beliebig oft 1 Schaden | Regeltechnisch möglich; „Soft-Loop", vorher absprechen |

**Wichtig:** Marlowe rechnet mit dem **Health-Wert**, nicht mit Schaden. Azaloth bleibt auch mit 49 Schaden eine −50. Revival Stone bringt Azaloth mit 49 Schaden zurück – für Flip/Mezzik/Dominate egal.

---

## 2. Azaloth ins Spiel bringen

| Karte (ID) | Kosten | Text / Rolle | Hinweis |
|---|---|---|---|
| **Fel Trade (3509)** | 2 | Eigene Allies zerstören, dann Ally mit Kosten ≤ Summe aus dem Deck **direkt ins Spiel** | Beste Schummel-Karte: 12 Kosten opfern → Azaloth. Braucht echte Demons (Tokens haben Kosten 0) |
| **Ritual of Summoning (8074)** | 8 | Held + 2 Allies erschöpfen → Ally aus der „Collection" ins Spiel | In dieser Engine = gesamte DB → garantierter Azaloth |
| **Blastenheimer 5000 (3991)** | 7 + (3) | Ally aus der Hand ins Spiel, wird nächsten Zug zerstört | Azaloth sofort opfern, bevor er zerstört wird |
| **Seraph the Exalted (1190)** | 5 | Human Hero Required; aktivieren → Ally aus der Hand, wenn Kosten ≤ Ressourcen | Braucht 12 Ressourcen |
| **Dreadsteed of Xoroth (11256)** | Quest, (4) | Demon aus dem Friedhof ins Spiel, wenn Kosten ≤ Ressourcen | Recursion |
| **Soulstone (10074)** | 3 | An Ally; wenn er stirbt, darf er zurückkommen | Combo mit Opfer-Outlets |
| **Revival Stone (7104)** | 2 | An eigenen Ally; kommt mit Health−1 Schaden zurück | Combo / Loop |

### Kosten senken (Azaloth billiger casten)

| Karte (ID) | Kosten | Effekt |
|---|---|---|
| Diplomacy (1128) | 3 | Human Hero Required; alle Allies (1) billiger (min. 1) |
| Helena Demonfire (7129) | 5 | Demons (1) billiger; Gegner −1/−1 je Demon |
| Keeper Balos (22155) | 2 | Allies mit Kosten 4+ (1) billiger |
| The Turning Tide (3438) | 3 | (2) billiger, wenn du weniger Allies hast |
| Father Gustav (12163) | 3 | Unique-Allies (1) billiger – **Argent-Crusade-Reputation**, nur als einzige Reputation spielen |
| Tarwila Gladespring (4167) | 2 | Nächste Karte (1) billiger |
| Halion (3519) | 2 | (1) billiger, wenn ein Ally dem Gegner-Held Schaden machte |

### Ramp (mehr Ressourcen)

| Karte (ID) | Kosten | Effekt |
|---|---|---|
| **Emerald Lifewarden (14206)** | 4 | Jede Runde eine **zusätzliche** Ressource |
| **Eranikus (14210)** | 5 | Zu Beginn deines Zuges oberste Karte als **bereite** zusätzliche Ressource |
| Abyssal Seahorse (21211) | 2 | (1): oberste Karte, wenn Quest/Location → zusätzliche Ressource |
| The Challenge (8191) | Quest | (5): zusätzliche Ressource + Karte ziehen |
| Divino-matic Rod (1313) | Quest | (3), wenn Gegner mehr Ressourcen hat: zusätzliche Ressource |
| Spirit of Winter Veil (32301) | 7 | Beide Spieler dürfen 2 zusätzliche Ressourcen legen (symmetrisch!) |
| Prince Kael'thas (5213) | 9 | Traitor: am Zugende alle **bereiten** gegnerischen Ressourcen übernehmen |

---

## 3. Opfer-Outlets (eigenen Ally zerstören)

### 3a. Wiederholbar (das Herzstück)

| Karte (ID) | Kosten | Effekt |
|---|---|---|
| **Ritual Sacrifice (1112)** | 2 | Ongoing: Ally opfern → Held 1 Schattenschaden. **Kein Mana, kein Erschöpfen** → mehrfach pro Zug |
| **Mezzik Darkspark (207)** | 1 | [Activate], Ally opfern → X Schattenschaden = ATK. Mit Azaloth 50 |
| **Grim Harvest (19092)** | 2 | Start deines Zuges: optional Ally opfern → Schaden = Kosten, Heilung = Schaden |
| **Shadows of Death (11119)** | 3 | (1), Demon/Ghoul opfern → Held 3 Schattenschaden |
| **Bizzik Sparkcog (178)** | 4 | [Activate], Ally opfern → Karte ziehen |
| **Gertha, The Old Crone (1164)** | 3 | (1), [Activate], Ally opfern → Ziel-Ally zerstören |
| **Eredar Strategist (33132)** | 2 | 1×/Zug: Ally opfern → Demons +2 ATK |
| Coilskar Wrangler (3347) | 3 | (2), Ally opfern → jeder Gegner opfert einen Ally |
| Priestess of Dementia (3350) | 4 | (2), Ally opfern → Gegner zerstören Ability/Equipment |
| Cloak of Subjugated Power (7206) | 3 (Armor) | (1), [Activate], Ally mit Kosten X opfern → Ally mit Kosten < X übernehmen |

### 3b. Einmalig / beim Ausspielen (Kartenvorteil & Removal)

| Karte (ID) | Kosten | Effekt |
|---|---|---|
| **Demonic Reclamation (14103)** | 1 | Zusätzliche Kosten: Ally opfern → **2 Karten ziehen** |
| **Sever the Cord (131)** | 2 | Zusätzliche Kosten: Ally opfern → Ziel-Ally zerstören |
| **Soul Cleave (21080)** | 3 | Zusätzliche Kosten: Ally opfern → bis zu 2 Ziel-Allies zerstören |
| **Dominate (10072)** | 4 | Zusätzliche Kosten: Ally opfern → Schaden = ATK an alle gegnerischen Charaktere (Finisher) |
| Doomguard Invader (33129) | 1 | Muss eigenen Ally opfern; 4/3 |
| Dreadhound (33130) | 2 | ETB: optional Ally opfern → Ability zerstören |
| Kraven the Gravebound (23088) | 3 | ETB: optional Ally opfern → 3/3 Ghoul-Token |
| Mo'arg Punisher (33144) | 3 | ETB: optional Ally opfern → Equipment zerstören |
| Terrorguard Detonator (33156) | 4 | ETB: optional Ally opfern → Ziel-Ally zerstören |
| Legion Fel Reaver (24188) | 5 | Zusätzliche Kosten: Demon opfern; 8/8 |

---

## 4. Todes-Payoffs („wenn etwas stirbt")

| Karte (ID) | Kosten | Effekt |
|---|---|---|
| **Azzinoth (24164)** | 4 (5/3) | Anderer Demon stirbt → 2 Schatten an Gegner-Held + 2 Heilung. Mit Apocanon: **jeder** Ally |
| **Darkflame Dreadlord (33128)** | 6 (6/4) | Anderer Ally stirbt → 2 Schatten an Gegner-Held |
| **Demonfang Ritual Helm (4258)** | 6 (Armor) | Ally stirbt → **jeder andere Spieler** opfert einen Ally |
| Volatile Terrorfiend (24204) | 4 (3/4) | Erster Ally-Tod pro Zug → +3 ATK und Smash |
| Eredar Deathbringer (25138) | 6 (4/6) | Anderer Ally stirbt → 4 Heilung |
| Gerrunge the Sadist (22085) | 3 (4/4) | Anderer Ally stirbt → 4 Heilung (ETB: 4 Schaden an eigenen Helden) |
| Chelley's Staff (20192) | 2 (Waffe) | Ally stirbt → Heilung = Kosten |
| **Jessa the Lifebound (20114)** | 5 (5/5) | Stirbt → drei 1/1 Treants |
| **Bound Inferno (19172)** | 5 (3/2) | Stirbt → 2/1 Feuer-Elementar |
| Bound Rumbler (19170) | 5 (4/2) | Stirbt → 2/1 Erd-Elementar |
| Stormwind Summoner (24111) | 1 (0/1) | Stirbt → 1/1 Human Warrior mit Protector |
| Searing Scorchling (32408) | 3 (2/1) | Stirbt → 2 Feuerschaden an Ziel-Held |
| **Sister of Seduction (33153)** | 3 (3/2) | Stirbt → Portal: günstiger Demon aus den Top 3 ins Spiel |
| **Bleakheart Hellcaller (33124)** | 4 (3/3) | Stirbt → Portal (wie oben) |
| Fel Imp (33133) | 1 (2/1) | Stirbt → dritte Karte von oben ins Deck (kein Friedhofs-Malus) |

**Token-Engines als Opferfutter:** Coilskar General (3346, drei 1/1), Sinestra (20160, zwei 1/1), Twilight Citadel (20220), Halaa (7264), The Circle of Blood (8203).

---

## 5. Rekursion / Wert aus dem Friedhof

| Karte (ID) | Kosten | Effekt |
|---|---|---|
| **Soulstone (10074)** | 3 | An Ally: stirbt → darf zurück ins Spiel (optional) |
| **Revival Stone (7104)** | 2 | An eigenen Ally: stirbt → zurück mit Health−1 Schaden |
| **No Man's Land (10087)** | 2 | An Ally: stirbt → **2 Karten ziehen** |
| **Sacrificial Vengeance (10089)** | 2 | An Ally: stirbt → Gegner opfert einen Ally |
| Demonic Soulstone (14104) | 1 | An Ally: stirbt → zurück auf die Hand |
| Corpse Run (2102) | 7 | Ally stirbt in deinem Zug → nächster Zug auf die Hand |
| Anchorite Ceyla (6173) | 7 | Anderer Ally stirbt → Besitzer nimmt ihn nächsten Zug auf die Hand |
| Vindicator Zalreth (4226) | 7 | Stirbt → Ally aus Friedhof mit Kosten ≤ Ressourcen ins Spiel |
| Urn of Lost Memories (3427) | 2 | Ability/Equipment opfern → Ally mit Kosten X aus Friedhof ins Spiel |
| Alterac Valley (10202) | Location | 8 Honor-Counter → Ally aus Friedhof ins Spiel |
| Dreadsteed of Xoroth (11256) | Quest | Demon aus Friedhof ins Spiel |
| Finkle Einhorn (1316) | Quest | Ally mit Kosten ≤ 2 aus Friedhof ins Spiel (→ **Mezzik zurück**) |

---

## 6. Dämonen & Pets

| Karte (ID) | Kosten | Rolle |
|---|---|---|
| **Master's Stable (12099)** | 3 | +1 Pet; Pets +1/+1 je Hunter/Warlock, den du kontrollierst (Marlowe zählt → mind. +1/+1) |
| **Apocanon (5107)** | 3 (4/4) | **Alle Allies in allen Zonen sind Demons** → Shadows of Death, Azzinoth, Dreadsteed-Recursion, Eredar Strategist |
| Goldenmoon (1165) | 3 | +1 Pet, solange Pets verschiedene Namen haben |
| Demonologist's Pact (3610) | 2 | Preparation; Pets (1) billiger |
| Dread Infernal (5111) | 5 (5/5) | Beim Kommen **und Gehen**: 1 Feuer an jeden gegnerischen Helden/Ally → triggert beim Opfern |
| Maazhum (19093) | 3 | ETB: 3 Schatten + 3 Heilung (mit Inspiring Presence mehr) |
| Zhar'doom (33055) | 3 | (1), 3 Abilities aus Friedhof entfernen → 3 Schatten + 3 Heilung, wiederholbar |
| Jek'kresh (11098) | 3 (3/5) | Protector, Shadow Resistance, Death Rattle |
| Sarmoth (130) | 3 (1/5) | Gegner müssen ihn angreifen (Wand) |
| Velnoth (6103) | 2 | Kann Helden schützen, heilt sich |
| Angrida (2082) | 3 | [Activate] → 2 Schattenschaden an Ally |
| Dreadsteed (11096) | 2 | Quests (1) billiger; Ressource face-up → 2 Schatten |

**Apocanon-Warnung:** Gegnerische Allies werden auch Demons → Fel Blaze (14106) und Fel Fury (13076) machen dann **nichts** mehr. Dafür werden Banish (4103), Enslave Demon (6100) und Necessary Sacrifice (13094) zu Universalentfernung.

---

## 7. Inspiring Presence (nicht-kombatischer Schaden +1)

Nur **5** legale Karten, stapeln sich:

| Karte (ID) | Kosten | Zusatz |
|---|---|---|
| Elder Achillia (8096) | 2 | – |
| Huntress Xenia (8109) | 3 | Start gegnerischer Zug: Ziel-Ally hat Protector |
| Elder Tomas (8097) | 4 | [Activate] → anderen Ally readien (Mezzik/Outlet erneut nutzen) |
| Elder Valdar (8098) | 5 | Protector |
| Elder Zeez (8099) | 7 | Elusive |

Mit 2× Inspiring Presence macht Ritual Sacrifice pro Opfer 3 statt 1 Schaden – und jeder Tod triggert zusätzlich Azzinoth/Darkflame.

---

## 8. Quests (Ressourcen + Wert)

| Quest (ID) | Abschluss | Reward | Warum |
|---|---|---|---|
| **Betrayal (3724)** | Ally opfern + (1) | Karte ziehen | Kern-Opferquest |
| **A Traitor Among Us (4317)** | Ally starb + (2) | Karte ziehen | passt zu jedem Opfer |
| **The Blood is Life (4295)** | Ally opfern + (1) | Heilung = Health | Mit Azaloth **50 Heilung** |
| **Legacy of the Damned (33192)** | Ally opfern + (4) | 2 Karten | starker Kartenvorteil |
| The Crucible of Carnage (20207) | Karte zerstört + (2) | Karte ziehen | Opfer-Trigger |
| Twilight Extermination (20217) | eigene Karte zerstören + (2) | Karte ziehen | Opfer-Trigger |
| Setting an Example (21259) | 3+ Allies im Friedhof + (2) | Karte ziehen | automatisch erfüllt |
| Scourge Tactics (11260) | (5), −1 je Ally im Friedhof | Karte ziehen | wird mit Opfern billiger |
| Pure Evil (11258) | (6) | bis zu 3 Karten (Typen im Friedhof) | spätes Refill |
| Dark Horizon (11253) | (3) | 2 Karten, wenn Schatten-Schaden | passt zu Ritual/Shadows |
| A Demonic Presence (25195) | (2) | 2 Heilung **und** 2 Schatten mit Demon | Frühspiel |
| You Are Rakh'likh, Demon (4319) | (4) | 1–2 Karten mit Demon | Demon-Paket |
| The Master's Touch (25197) | (4) | 2 anschauen, 1 Hand / 1 Friedhof | filtert, füllt Friedhof |
| Dreadsteed of Xoroth (11256) | (4) | Demon aus Friedhof | Azaloth zurück |
| Finkle Einhorn (1316) | (3) | Ally ≤ 2 aus Friedhof | Mezzik zurück |
| An Improper Burial (5251) | 3 Allies entfernen + (2) | Karte ziehen | Friedhofsnutzung |
| Death's Gaze (11254) | (2) | Karte, wenn Hand < Friedhof | passt |
| A Voice in the Dark (11250) | (2) | Karte oder Friedhofskarte | flexibel |
| Levixus (4306) | (3) | Zufallskarte aus Friedhof | flexibel |
| Residue Rendezvous (3528) | (5) | Karte je verletztem Charakter | nur mit Schadensplan |
| The Challenge (8191) | (5) | zusätzliche Ressource + Karte | Ramp |
| Divino-matic Rod (1313) | (3) | zusätzliche Ressource | Ramp |

---

## 9. Locations (nur **eine** offen – CR 410.6g)

| Location (ID) | Effekt | Warum |
|---|---|---|
| **Shadowfang Keep (18060)** | [Activate], Ally opfern → nächster Ally (2) billiger | Ramp + Opfer-Outlet |
| **The Deadmines (18058)** | Ally starb → [Activate]: ziehen, dann abwerfen | Filter mit jedem Opfer |
| **Twilight Citadel (20220)** | (1) → 1/1 Twilight-Dragonkin | verlässliches Opferfutter |
| Halaa (7264) | mehr Allies als Gegner → vier 1/1 | Futter |
| The Circle of Blood (8203) | Schaden → Counter → 1/1 | Futter |
| Alterac Valley (10202) | 8 Honor → Ally aus Friedhof | Recursion |
| Stormwind City (7259) | Human Hero Required + Human Ally → nächster Ally (2) billiger | nur mit Human-Paket |
| Capital City, Lordaeron (25201) | 3+ Human Allies → 1/1 Protector | nur mit Human-Paket |
| Angrathar (12220) | gegnerische Friedhöfe → 3/3 Scourge | meta-abhängig |

---

## 10. Fallen & Regeln

- **Unique** ist in dieser Engine (CR 7.4) nur eine Regel fürs **Spiel**, nicht für den Deckbau → bis zu 4 Azaloth im Deck erlaubt; nur einer gleichzeitig im Spiel.
- **Azaloth** gibt dem Gegner fünf 0/5-Token und kann nicht angreifen – egal, wir greifen nie mit ihm an. Demonfang Ritual Helm zwingt den Gegner, diese Token zu opfern.
- **Mezzik** ist 1/1 und stirbt an allem; mit Finkle Einhorn / Soulstone zurückholen.
- **Marlowe-Flip** ist 1× pro Spiel und braucht ein targetbares Ziel; falls verhindert → Mezzik/Dominate als Backup.
- **Apocanon** ist doppelschneidig (siehe 6.).
- **Pet-Limit** ist 1; Master's Stable/Goldenmoon erhöhen es. Pets sind Allies → Opferfutter.
- **Reputation:** Father Gustav (Argent Crusade) nur spielen, wenn keine andere Reputation im Deck ist.
- **Loop** (Ritual Sacrifice + Revival Stone/Soulstone) ist regeltechnisch unendlich – im Casual mit Gegner absprechen, sonst als Value-Engine nutzen.
- Karten mit `[ISSUE]` (Gakuri, Nimanda, Grimnar, Karuzak, …) nicht einplanen.

---

## 11. Nächster Schritt

Erste 60-Karten-Liste bauen (ca. 15–18 Quests/Locations, 8–10 Opfer-Outlets, 8–10 Todes-Payoffs, 6–8 Demons/Pets, 4–6 Ramp/Reducer, 4 Recursion, 2–4 Azaloth) und mit `bin/aicompare.js` gegen ein Gauntlet simulieren, um die Winrate zu messen und zu iterieren.
