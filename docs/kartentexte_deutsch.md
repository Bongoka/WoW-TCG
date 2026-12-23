# Deutsche Kartentexte: Regeln

Grundlage: rund 600 gedruckte deutsche Karten (Helden von Azeroth bis Thron der Gezeiten, Raids, Todesritter-Starter; Fotos aus Verkaufsangeboten und aus der Sammlung des Nutzers, 22.12.2026) und das [deutsche Regelheft 2006](http://www.retzlaff-web.de/aessina/downloads/wow_rulebook_de.pdf). Übersetzt wird immer der **aktuelle** englische Text aus `cards*.js`, mit den Wendungen der gedruckten Karten. Neue Sets (auch eigene) nach genau diesen Regeln.

Ablauf: Zeilen `Nr|Name|Text` schreiben → `node bin/cardlangadd.js <Set> datei.txt` → `node bin/cardlangcheck.js` (Zahlen, Kosten, Schlüsselwörter und **Stil**) → Set in `main.js` (`loadFeature`, `cardlang`) eintragen.

Format: `¶` Absatz, `*fett*`, `_kursiv_`, `{a}` Aktivieren, `>>` Pfeil, `(2)`/`(X)` Kosten. Jede eigenständige Kraft bekommt einen eigenen Absatz.

## 1. Feste Wendungen

| Englisch | Deutsch (gedruckt) | nicht |
|---|---|---|
| When X enters play | Wenn X **das Spiel betritt** | ins Spiel kommt |
| enters play exhausted / with two wind counters | **betritt das Spiel** erschöpft / mit zwei Wind-Marken | |
| put into play | **ins Spiel legen** | |
| play (a card) | **ausspielen** („Spiele dies nur aus, falls …“, „um Totems auszuspielen“) | spielen |
| put into your / its owner's hand | **in deine Hand / in die Hand seines Besitzers legen** | auf die Hand nehmen |
| cards in your hand | Karten **in deiner Hand** | auf der Hand |
| reveal | **vorzeigen** („Zeige die obersten drei Karten deines Decks vor“, „eine vorgezeigte Quest“) | aufdecken |
| look at | **Schaue dir … an** | Sieh dir |
| name a card | **Benenne** eine Karte | nenne |
| turn face down / face up | **verdecken** / **aufdecken** | auf die Rückseite drehen |
| flip (hero) | drehe X **um** | |
| gain control of | **Erhalte die Kontrolle über** | übernimm |
| target … | … **deiner Wahl** | |
| choose / choose one | **bestimme** / Bestimme eins: …; oder … | wähle (nur für Ziele: „Wähle bis zu drei Helden und/oder Verbündete“) |
| skip your next turn | **Überspringe** deinen nächsten Zug | aussetzen |
| to a minimum of (1) | **bis zu einem Minimum von (1)** | mindestens aber |
| rather than pay X's cost | **anstatt** die Kosten von X zu bezahlen | statt |
| unless | **es sei denn, …** | |
| would be dealt | zugefügt **werden würde** | zugefügt würde |
| it deals that much +1 instead | fügt er stattdessen **so viel Schaden +1** zu | ebenso viel +1 |
| this way | **auf diese Weise** | so |
| damaged ally | Verbündeter **mit Schaden auf sich** | beschädigt |
| combined ATK | **kombinierter** ANG | gesamte |
| equal to its ATK | in Höhe **seines ANG** (der ANG, der VRT: männlich) | seiner ANG |
| as an additional cost to play | **Als zusätzliche Kosten, um dies auszuspielen,** … | |
| at end of turn | **Am Ende des Zuges** | Zugende |
| at the start of your turn | **Am Beginn deines Zuges** | |
| attach to target ally / attached ally | **Lege dies an** einen Verbündeten deiner Wahl **an**. / der Verbündete, **an den dies angelegt ist** | |
| when / if / while | wenn / falls / solange | |
| you may … If you do, | du kannst … **Falls du dies tust,** | |
| use only once per turn / on your turn | **Benutze dies nur** einmal pro Zug / in deinem Zug | |
| you control | **die du kontrollierst**; „in your party“ = in deiner Gruppe | |
| ally token | **Goblin-Verbündeter-Spielstein** | -Verbündeten-Spielstein |
| add / put a pain counter | **lege eine Pein-Marke auf** … (immer mit Bindestrich) | Peinmarke, gib |
| as X enters play | **Sowie** X das Spiel betritt | während, wenn |
| add an heirloom counter to target equipment | **Füge** einer Ausrüstung deiner Wahl eine Erbstück-Marke **hinzu** (auch gedruckt) | |
| place a resource / as an additional resource | eine Ressource **platzieren** / als zusätzliche Ressource platzieren | |
| can't attack or protect | kann **weder** angreifen **noch** beschützen | |
| loses and can't have powers | verliert alle Kräfte und kann keine haben | |
| is also a Penguin | ist zusätzlich ein Pinguin | |
| nonhero card / non-Feral ability | Nichtheld-Karte / Nicht-Wilder Kampf-Fähigkeit | |
| an opposing hero or ally at random | einem **zufälligen** gegnerischen Helden oder Verbündeten | |
| this and other Murlocs you control | dieser und andere Murlocs, die du kontrollierst | |
| on top of / on the bottom of your deck | auf dein Deck / unter dein Deck | |
| printed powers | aufgedruckte Kräfte | |
| quest's reward effect | Belohnungseffekt der Quest | |
| instant card | Sofort-Karte | |
| ready step / draw step | Bereitmach-Schritt / Zieh-Schritt | |
| divided as you choose | den du **beliebig aufteilst** | |
| ability / ally card, pet card | Fähigkeitskarte, Verbündetenkarte, Begleiterkarte | |
| can't be prevented / unpreventable | nicht verhinderbar | |

Abkürzungen: **ANG** (ATK), **VRT** (DEF; einzelne Karten drucken VTR), Gesundheit, Schlagkosten.
Spielsteine: „mit 2 Nahkampf-ANG / 2 Gesundheit und *Beschützer*“ (gedruckt mit Symbol). Dauerbonus: „+2 / +2“ wie im heutigen englischen Text.

## 2. Schlüsselwörter

| Englisch | Deutsch | Erinnerungstext |
|---|---|---|
| Protector | *Beschützer* | (Dieser Verbündete kann erschöpft werden, um Verteidiger zu werden, wenn ein gegnerischer Held oder Verbündeter angreift.) |
| Ferocity | *Wildheit* | (Dieser Verbündete kann sofort angreifen.) |
| Elusive | *Unangreifbar* | (Dieser Verbündete kann nicht angegriffen werden.) |
| Untargetable | *Als Ziel unwählbar* („ist in diesem Zug *als Ziel unwählbar*“) | |
| Stealth | *Verstohlenheit* | (Vor diesem Verbündeten kann nicht beschützt werden.) |
| Long-Range | *Reichweite* | (Verteidiger fügen diesem Verbündeten keinen Kampfschaden zu.) |
| Dual Wield | *Beidhändigkeit* | |
| Assault N | *Sturmangriff N* | (+N ANG in deinem Zug) – bei anderen: (Sie haben +N ANG in deinem Zug.) |
| Mend N | *Heilen N* | (Am Beginn deines Zuges kann dieser Verbündete N Schaden von einem Helden oder Verbündeten deiner Wahl heilen.) |
| Delve | *Graben* | (Schaue dir die obersten zwei Karten deines Decks an. Lege eine beliebige Anzahl von ihnen in beliebiger Reihenfolge auf und den Rest unter dein Deck.) |
| Eternal | *Unaufhörlich* | (Wenn dies deinen Friedhof von irgendwoher betritt, kannst du es in dein Deck mischen.) |
| Death Rattle | *Todesröcheln* | (Wenn diese Fähigkeit deinen Friedhof von irgendwoher betritt): … |
| Stash | *Bunkern* | (Sowie dies deine Ressourcenreihe betritt, kannst du es aufgedeckt betreten lassen. Verdecke es dann sofort.): … |
| Aberration | *Entartung* | (Verhindere allen Nicht-Kampfschaden, der diesem Verbündeten zugefügt werden würde.) |
| Smash | *Zerkrachen* | (Falls dieser Verbündete einem verteidigenden Verbündeten mehr als tödlichen Kampfschaden zufügen würde, fügt er den Rest dem Helden des Beherrschers des Verbündeten zu.) |
| Enrage | *Wutanfall* | (Sowie dieser Verbündete das Spiel betritt, kannst du die oberste Karte deines Decks vorzeigen.) |
| Empower Druid: | *Machterfüllung Druide:* | Wenn dieser Verbündete das Spiel betritt, falls du einen anderen Druiden-Helden oder -Verbündeten kontrollierst, … |
| Time is Money | *Zeit ist Geld* | (Dieser Verbündete kann {a}-Kräfte sofort nutzen.) |
| Protection Talent | *Schutz-Talent* | (Du kannst keine Heilig- und Vergeltungs-Talente in dein Deck aufnehmen.) |
| Mount | | (Reittiere können weder angreifen noch angegriffen werden.) |
| Hardiness | *Zähigkeit* | (Falls diesem Verbündeten Schaden zugefügt werden würde, verhindere 1 davon.) |
| Find Treasure | *Schatzsucher* | (Wenn dieser Verbündete das Spiel betritt, kannst du eine Karte ziehen. Falls du dies tust, wirf eine Karte ab.) |
| Arcane Torrent | *Arkaner Strom* | (Wenn dieser Verbündete das Spiel betritt, verliert eine gegnerische Karte deiner Wahl im Spiel in diesem Zug alle Kräfte und kann keine haben.) |
| Sentinel | *Schildwache* | (Das erste Mal in jedem Zug, dass dieser Verbündete erschöpft wird, mache ihn bereit.) |
| Escape Artist | *Entfesselungskünstler* | (Wenn dieser Verbündete von einer gegnerischen Karte oder einem gegnerischen Effekt als Ziel gewählt wird, kannst du ihn in die Hand seines Besitzers legen.) |
| Will of the Forsaken | *Wille der Verlassenen* | (Dieser Verbündete kann das Spiel nicht verlassen, es sei denn, er hat tödlichen Schaden oder 0 Gesundheit.) |
| Inspiring Presence | *Anspornende Präsenz* | |
| Shadowmeld (Verbündete) | *Schattenhaftigkeit* | |
| Diplomacy: X | *Diplomatie:* X | (Du bezahlst (1) weniger, um X auszuspielen, bis zu einem Minimum von (1).) |
| Shadow … Resistance | *Schattenwiderstand* usw. | (Verhindere allen Schattenschaden, der diesem Verbündeten zugefügt werden würde.) |
| Preparation | *Vorbereitung* | (In deinem ersten Zug kannst du diese Karte ausspielen, ohne ihre Kosten zu bezahlen.) |
| Thrown | *Wurfwaffe* | (Wenn du mit dieser Waffe zuschlägst, hat dein Held in diesem Kampf Reichweite. Am Ende dieses Zuges, lege diese Waffe in die Hand ihres Besitzers.) |
| Trap | *Falle* | (Du kannst deinen verteidigenden Helden erschöpfen, anstatt die Kosten dieser Karte zu bezahlen.) |
| Finishing Move | *Finishing-Move* | |
| Sabotage: X | *Sabotage:* X | |
| Inspire: X | *Inspirieren: X* (gedruckt, nicht Inspiration) | (Du kannst während des Bereitmach-Schritts jedes anderen Spielers … bereit machen, den du kontrollierst.) |
| Loyal Hero (Required) | *Loyaler Held (erforderlich)* (gedruckt, nicht Treuer Held) | |
| Bloodrush | *Blutrausch:* | |
| Invincible | *Unbesiegbar* | (Er kann das Spiel nicht verlassen, nicht als Ziel gewählt werden und ihm kann kein Schaden zugefügt werden.) |
| Harmonize | *Harmonie* | (Du bezahlst (1) weniger, um Verbündete mit aufgedruckten Kosten von 4 oder mehr auszuspielen.) |
| Two-Handed Dual Wield | *Zweihand-Beidhändigkeit* | |
| Aldor Reputation | *Ruf: Aldor* (Seher, Neruber …) | (Du kannst keine Karten mit anderen Rufen in dein Deck legen.) |
| Fire Hero Required | *Feuer-Held erforderlich* | Mensch-, Zwerg-, Gnom-, Nachtelf-, Blutelf-, Untoter-, Wilder Kampf-Held … |

Ohne gedruckte Vorlage, selbst festgelegt: Artifact = *Artefakt*, Rift = *Riss*, Echo = *Echo*, Warp = *Warp*, Absorb = *Absorbieren*, Spellshield = *Zauberschild*, Conspicuous = *Auffällig*, Berserking = *Berserker*, War Stomp = *Kriegsdonner*, Basic = *Basis*. Haste = *Eile*. tomb war das letzte deutsche Set: Für ancients, betrayal, reign und caverns treasure gibt es keine gedruckte Vorlage.

## 3. Namen

- Fähigkeiten, Gegenstände, Quests, Orte: der deutsche World-of-Warcraft-Name (Weihe, Arkanitschnitter, Donnerfels).
- Beinamen und Titel immer übersetzen (Tatulla die Fordernde, Kriegsrufer Zin'bawa, Skorn, Herrin des Schattens). Geschlecht nach der Karte.
- Sprechende Nachnamen ab dark portal übersetzen (Magran Prachtschritt, Bronson Riesenschnauzer, Kagella Schattenmal). In azeroth blieben sie meist englisch (Tewa Wildmane, Kaal Soulreaper).
- Vornamen und nicht sprechende Namen bleiben (Morik, Johnny Rotten, Weldon Barov).
- Muster aus Weltenbrecher und Thron: „Gilblin Hoarder“ = Hamsterer der Gilblin, „X, Herald of Nature“ = X, Herold der Natur, „Ruby Stalker“ = Rubinpirscher, „Vindicator“ = Verteidiger(in), „Conqueror“ = Eroberer/Eroberin.
- Kennt man den gedruckten deutschen Namen, gilt der: Liste in `bin/cardlang_names.txt`, `cardlangadd.js` setzt sie automatisch ein.

## 4. Typzeile

Verbündeter — Orc Krieger · Held — Zwerg Paladin · Sofort-Fähigkeit — Wilder Kampf Talent · Waffe — Dolch · **Zweihandwaffe** — Axt · Rüstung — Schwere Rüstung · Gegenstand · Ort — Stadt · Arena-Verbündeter · Einzigartig. Bis icecrown stehen Volk und Klasse nebeneinander (Orc Krieger), ab worldbreaker mit Komma (Worgen, Druide · Unheilig, Krankheit) und mit vorangestelltem „Ausrüstung —“ (Ausrüstung — Einhandwaffe — Streitkolben, Schmuckstück). Das Band „Instant“ blieb auch auf deutschen Karten englisch. Gebaut wird sie in `cardlang.js` (`clType`) aus `CARD_LANG.de.typ`.
