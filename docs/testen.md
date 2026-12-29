<!-- ausgelagert aus CLAUDE.md – bei Bedarf lesen -->
# Testen, KI-Vergleich, Kartenprüfung, Simulation

## Testen

Im Browser: Button für automatische Tests (`runAutomatedTests()`), Late-Game-Test (`loadQuickTest()`), Simulation im Simulationsmenü. Der Bereich „Tests“ im Menü rechts ist überall sichtbar, auch auf GitHub Pages (zum Testen auf dem Handy; `body.dev` in main.js).

Ohne Browser mit Node, parallel: `node bin/ruletests.js` (Quick-Test) bzw. `node bin/ruletests.js --full` (voller Test).
- Jeder Worker lädt die Spieldateien einmal und holt sich Aufgaben aus einer Warteschlange: einzelne Testnummern bzw. Kartenanteile von #89/#90/#92. `RULE_TEST_OPTS` in tests.js (`nums`, `cardIds`) wählt den Anteil; im Browser ist es nicht gesetzt, dort läuft alles.
- Quick-Test: ohne `SLOW` (#92 Übersetzungen, #63/#72/#41 Simulationen, #107 Auto-Fill, #96 Deck Coach, #87 Seed). #89 läuft mit jeder 8. Karte; der Teil hängt vom Datum ab, nach 8 Tagen war jede Karte dran. #90 läuft vollständig.
- Tests müssen unabhängig von der Reihenfolge sein: Parallel läuft jeder Test nach anderen Tests als im Ein-Thread-Lauf (#87 brauchte deshalb ein Aufwärmspiel für die KI-Caches).

Ein Thread, ohne Skript: die Skripte in Ladereihenfolge (ohne UI-Dateien) in einen gemeinsamen Kontext laden und `runRuleTests()` aufrufen:

```js
const fs = require('fs'), vm = require('vm');
const ARGV = process.argv.slice();               // Achtung: die Engine definiert eine globale Funktion "process"
globalThis.window = globalThis; globalThis.alert = () => {};
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
for (const f of ['i18n_en','i18n','utils','cards','cards2','cards3','cards4','cards5','cards6','cards7','cards8','cards9','cards10','cards11','cards12','cards13','cards14','cards15','cards16','cards17','decks','state','engine','cardfx','cardfx2','cardfx3','cardfx4','cardfx5','cardfx6','cardfx7','cardfx8','cardfx9','cardfx10','cardfx11','cardfx12','cardfx13','cardfx14','cardfx15','cardfx16','cardfx17','ai','simcore','coach','tests'])
  vm.runInThisContext(fs.readFileSync('js/' + f + '.js', 'utf8'), { filename: f + '.js' });
const r = runRuleTests(); console.log(r.filter(t => t.ok).length + '/' + r.length);
r.filter(t => !t.ok).forEach(t => console.log('FAIL', t.name, t.msg));
```

Für Performance-Änderungen: `Math.random` durch einen Zufallsgenerator mit festem Seed ersetzen und prüfen, dass `simulateOneGame` vorher und nachher identische Ergebnisse liefert.

Alte gegen neue CPU: `node bin/aicompare.js --n N [--seed S]` (Spiegelmatches mit Decks aus zeitkritischen Instants/Kräften laut `reports/zeitpunkt.json`, alte CPU über `AI_LEGACY[pid]` in engine.js, Plätze wechseln ab; `--nur MERKMAL` misst ein einzelnes Merkmal: start, react, tempo, noHold, half, reactive, cold). Stand 11/2026: neu gegen alt 48,5 % ± 2,8 bei 48,7 % im Nulllauf (alt gegen alt, gleiche Seeds) – die Änderungen drehen rund 15 % der Partien, etwa gleich oft in beide Richtungen. Auswerten immer Partie für Partie gegen den Nulllauf (`--nur keine`).

Faire Sicht (ai.js `aiFairRun`/`aiDeterminize`): Während einer CPU-Entscheidung ersetzt `cloneState` verdeckt gezogene Gegnerkarten (`c.aiHid`, drawCards) und das Gegnerdeck durch eine Stichprobe (legale Karten des Helden, nach Typ/Kosten auf ein typisches Casual-Deck gewichtet `AI_DECK_TYPE`/`AI_DECK_COST`, gesehene Karten mit weiteren Kopien bevorzugt; dieselbe Schätzung für den ganzen eigenen Zug, `aiViewSeed`) und mischt das eigene Deck; die Finalisten werden in `AI_WORLDS` Welten geprüft, Gegnerzug = gieriger Zug − `AI_PESS`·(gieriger Zug − schlimmste Einzelaktion). Merkmale für aicompare: `fair`, `pess` (z. B. `--basis neu --oldfeat fair,pess`). Test #402. Achtung: aicompare nutzt die schnelle Sim-KI – Finalisten/Welten wirken nur in der vollen Suche (`--search` wie in discardtune).

Gewichte per Texel-Tuning: `node bin/texeltune.js --games 200 [--seed S] [--l2 0.02] [--out f.json]` – loggt Positionen aus Selbstspiel (schnelle KI) mit späterem Ergebnis, fittet die Gewichte von `AI_W_DEF` per logistischer Regression (Ableitungen numerisch, Kreuzvalidierung nach Partien) und gibt eine `--w`-Zeile für aicompare aus. Vorschläge immer per Spiegelmatch bestätigen.

Kartenprüfung (alle Karten + KI): `node bin/cardcheck.js` → `reports/cardcheck.md` (nicht in Git). Optionen: `--sims N` Wächter-Partien, `--focus N`/`--ki N` gezielte Partien und Spiel-KI-Proben je Reaktionskarte, `--dumm N` Partien Spiel-KI gegen Spiel-KI mit Prüfung jeder Entscheidung (Schaden an Eigenem, Hilfe für den Gegner, wirkungslos, verpasstes Lethal …), `--baseline` (danach nur neue Funde), `--repro SEED [--card ID]`, `--zeitpunkt [--card ID]` (wann jede Karte/Quest/Kraft im Gegnerzug spielbar ist, wo der Mensch gefragt wird und wo die CPU sie spielt → `reports/zeitpunkt.md`). Funde der Art „tut nichts“ bei bedingten Texten sind Warnungen. Neue KI-Regeln: `aiBadTargets` (engine.js), `aiUseless`/Rausch-Toleranz/`enablerPlans` (ai.js).


Online (Ende zu Ende): lokalen Server starten (`cd server/net && npx wrangler dev --port 8787`), dann `node bin/nete2e.js team|duel|raid onyxia|raid mc [--drop|--spec|--hostdrop]` – mehrere Spieler mit dem echten Spiel-Code spielen über den Server; geprüft werden gleicher Endstand, keine verdeckten Karten in den empfangenen Sichten, keine Fehler. Im Browser: `?net=ws://127.0.0.1:8787/net` an die Adresse hängen. `--new` = Zufallsdecks aus den Sets ab Elements, `--random` = alle Sets, `--seed N`.

Online ohne Server (nach jedem neuen Set): `node bin/netmirror.js 1000 200 19001` – vergleicht bei jedem Schritt Host und Mitspieler und findet Merkfelder mit Spieler-ID, die in `NET_PID_*` (state.js) fehlen.

## Detail-Log (`js/gamelog.js`) und Auswertung (`bin/logcheck.js`)

Jede echte Partie zeichnet einen englischen Detail-Log auf (immer, auch im Standard-Log-Modus; KI-Kopien nie):
Aktionen, Kettenglieder, Auflösung, Prioritäten, Entscheidungen samt Optionen, CPU-Wahl mit den bewerteten Finalisten
(`ai`), Ereignisse, Schadensschritte, Zustands-Diff an jedem Ruhepunkt (`diff`: ATK/HP/Schaden/Erschöpfung/Zonen/Zähler),
Zugübersicht mit Brett und Händen (`turn`), JS-Fehler (`err`) und **Regel-Checks** (`rule!`).

- **Regel-Checks** (Invarianten, `dlCheck`): tödlicher Schaden oder 0 Leben noch im Spiel (CR 410.6a), Unique doppelt (CR 414.3a),
  zu viele Ressourcen (CR 412.1), Handlimit nach dem Zug (CR 415.4b/503.2), Kette beim Zugwechsel nicht leer, gleiche Karteninstanz
  in zwei Zonen, negativer ATK. Neue Invarianten dort ergänzen – sie wirken im Browser, in `--sim` und in Test #378.
- **Speicherort**: über localhost (`.claude/serve.ps1`, Route `__log/`) jede Partie als `reports/logs/<Datum>_<Held>_vs_<Held>_<id>.txt`
  (beim Zugwechsel und Spielende). Läuft noch ein alter Server ohne `__log/`, landet sie als `reports/sim/gamelog_*.json` (Server neu starten).
  Cloudflare: nur „Copy“/„Export“ im Log-Fenster. Verdeckte Infos (Hand, Deckliste, verdeckte Ressourcen) sind im Fenster während der
  Partie maskiert, in der Datei vollständig; online immer maskiert.
- **🐞-Knopf** über dem Log: der Spieler markiert eine Stelle mit Notiz (`BUG`-Zeile samt Brett), der Log wird sofort gespeichert.

```bash
node bin/logcheck.js --last        # neueste Partie aus dem Browser auswerten (nach einer Bug-Meldung zuerst!)
node bin/logcheck.js               # alle gespeicherten Partien
node bin/logcheck.js --sim 20      # 20 CPU-gegen-CPU-Partien in Node mit Detail-Log (reports/logs/sim/), ~4 s je Partie
node bin/logcheck.js --sim 5 --search --seed 7   # volle CPU-Suche wie im Browser (~1–2 min je Partie, Zeitbudget → nicht exakt reproduzierbar)
node bin/logcheck.js --sim 50 --decks tourney    # Deck-Pool: starter (Standard), tourney (Turnier-Decks aller Sets), mix, random (Zufallsdecks aller Helden)
# viele Partien parallel: jeder Prozess eigener Seed, gemeinsamer Ordner, eigener Bericht; danach alles zusammen auswerten
node bin/logcheck.js --sim 40 --decks mix --seed 7000 --out <ordner> --report <ordner>/s0.md   # (mehrfach mit anderem --seed)
node bin/logcheck.js --dir <ordner> --report <ordner>/all.md
```

Gefundene Muster (Dez. 2026, ~900 Partien): Fehlalarme der Liste „ohne sichtbare Wirkung“ sind meist bedingte Auslöser ohne
Ziel (Amani Mask, Leeroy ohne andere Allies, Fa'tafi unverletzt) und Zähler am Maximum (Auchindoun). Der Diff zeigt jetzt auch
Location-Zähler (`location counters`), Spieler-Effekte (`player effects`, z. B. nächster Schlag billiger) und Karten-Effekte
(`effects`); reine Buchführung (playedCard, hitBy …) ist ausgeblendet. Beendet die CPU (volle Suche) den Zug, stehen die
bewerteten Finalisten unter `ends turn` (auch im Browser).

Bericht `reports/logcheck.md`: Fehler und Regelverstöße (gruppiert), unerlaubte CPU-Aktionen, 🐞-Markierungen, Karten/Kräfte, die
überwiegend **ohne sichtbare Wirkung** auflösen (Kandidaten für falsch umgesetzte Karten – bedingte Effekte wie „heilt sich, falls
verletzt“ sind oft Fehlalarme, im Log nachsehen), CPU-Zugenden mit spielbaren Karten und bereiten Ressourcen, Ausgang der CPU-Angriffe,
lange Pausen (Denkzeit) in Browser-Logs. Exit-Code 1 bei Fehlern/Regelverstößen.

**Arbeitsablauf:**
- Bug-Meldung des Nutzers („gerade eben“, „im letzten Spiel“): zuerst `node bin/logcheck.js --last`, dann die Logdatei lesen
  (nach `BUG`, `rule!`, `err` bzw. Kartennamen suchen). Der Log zeigt Kette, Ziele, Entscheidungen und Diffs – meist ist die Ursache
  ohne Nachstellen sichtbar. Für den Regeltest die Situation aus der Zugübersicht (`turn`-Zeilen) nachbauen.
- Nach Engine-Umbau, neuem Set oder KI-Umbau (wie `--full`): `node bin/logcheck.js --sim 20` – muss ohne Fehler/Regelverstöße laufen.
- KI verbessern: in `reports/logcheck.md` die Beispiele „Zugende trotz spielbarer Karten“ bzw. „verlorene Angriffe“ öffnen; die
  `ai`-Zeilen zeigen die bewerteten Finalisten (Vorausschau-Wert, jetzige Lage) – daran sieht man, warum die CPU so entschied.
- Neue Karten/Sets: nach `--sim` die Liste „ohne sichtbare Wirkung“ auf die neuen Karten prüfen.

## Fuzz-Test (`bin/fuzz.js`): Zufallsmensch und Invarianten

Findet Fehler, die CPU-gegen-CPU-Partien nie erreichen: Ein „Zufallsmensch“ wählt im Zug eine zufällige legale Aktion,
beantwortet jede Abfrage mit einer zufälligen Option (auch „Nein“, „None“, schlechte Ziele) und spielt in Prioritätsfenstern
manchmal eine Sofort-Aktion – über `applyAction` (`CHOOSE`/`PASS`) wie die Oberfläche. Nach jedem Schritt laufen harte Prüfungen:

| Fund | bedeutet |
|---|---|
| `crash` | Ausnahme in Engine/KI (Stapel im Bericht) |
| `uid` | dieselbe Karte in zwei Zonen |
| `count` | Kartenzahl (Deck + alle Zonen + Kette, ohne Tokens) ändert sich zwischen zwei ruhigen Punkten (keine offene Abfrage) |
| `value` | NaN/negativer Schaden, unbekannte Karten-ID, Abfrage ohne Optionen |
| `clone` | `cloneState` ist nicht gleich dem Original (ohne `real`/`humans`/`look`) |
| `purity` | Bewertung, legale Aktionen oder Zugwahl der KI verändern den echten Zustand |
| `legal` | `getLegalActions` nennt eine Aktion, die `applyAction` ablehnt (Stichprobe `--deep`, Standard 4) |
| `stuck` | Partie hängt |

```bash
node bin/fuzz.js --games 50                       # Spieler 1 zufällig, Spieler 2 schnelle KI, Decks mix (Starter + Zufallsdecks)
node bin/fuzz.js --games 50 --human 2 --seed 9000 # beide Spieler zufällig
node bin/fuzz.js --games 2 --inject uid,count,purity,clone,crash   # Selbsttest: eingeschleuste Fehler müssen gefunden werden
```

Bericht `reports/fuzz.md` (gruppiert, mit Seed/Zug/letzter Aktion), Detail-Logs der Partien mit Fund in `reports/logs/fuzz/`
(Zeile `FUZZ …` markiert die Stelle). Ein Fund lässt sich mit `--games 1 --seed <Seed>` und demselben `--human` reproduzieren.
Nach Engine-Umbauten oder neuen Sets zusätzlich zu `logcheck --sim 20` laufen lassen (~1 s je Partie).

## Simulation & Statistik

- Je Karte zählen nur Spiele, in denen sie im Deck war: Winrate wenn **früh gezogen** (Starthand nach Mulligan + oberste `SIM_EARLY_DRAWS` Karten) vs. wenn **nicht früh gezogen** (Δ). Gilt auch für Quests. Ausgabe: beste/schlechteste Karten je Manakosten (8+ zusammengefasst) und Quests.
- Nicht „gespielt“ vergleichen: das hängt vom Spielverlauf ab (wer vorne liegt, spielt mehr teure Karten). Ein wirkungsloser Platzhalter kam so auf +15 bis +28 Prozentpunkte.
- Alle Simulations-Tests (eigene Decks, Turnier-Decks, Meta-Decks `runMetaSimulation`, All-Cards, Testmatch) laufen über dieselbe Funktion `runSimulation(spiele, decks, titel, pairs)` – nur die Paarungen wechseln (`pairs`: feste Paare oder Funktionen, die je Spiel neue Decks liefern). In Runden: jede Paarung einmal pro Runde. Neue Tests nur als neue Paarungen anlegen, keine eigene Schleife.
- Meta-Decks mit Detail-Log je Partie: `node bin/metasim.js` (100×100 Paarungen in Node, `--workers W` bei niedriger Priorität, `--limit K` Probelauf; Logs in `reports/logs/meta/<Datum>/`, Ergebnis in `reports/sim/` und `metastats.json` = Meta-Rangliste im Spiel unter „Deck-Rangliste ansehen“ → Meta-Decks). Auswertung: `node bin/metaanalyse.js` (Balance, CPU-Bewertung gegen Sieger, nie/selten gespielte Karten → `reports/meta_analyse.md`) und `node bin/logcheck.js --dir <ordner>` (Fehler, Regelverstöße, Karten ohne Wirkung, CPU-Zugenden). Schalter dafür: `SIM_LOG` in simcore.js.
- Combo-CPU (ai.js `aiComboProfile`/`aiComboDecide`, Merkmal `combo` in `AI_LEGACY`): `node bin/metasim.js --search --decks "Holy Combo 3|Hunter-6" --per N --ab paired|mirror` – Testdecks (Meta-Schlüssel, Meta-Name oder eigenes Deck aus `bin/decks-sync.json`) gegen zufällige Meta-Decks; `paired` spielt jede Partie zweimal (Testdeck mit neuer bzw. alter CPU, gleicher Seed und Gegner), `mirror` neu gegen alt im selben Deck; Ergebnis in `<ordner>/ab.txt`. `node bin/combocheck.js <ordner>` zählt aus den Logs Combo-Karten je Zug, längste Ketten, Mehrfachangriffe und Payoffs (gespielt/als Ressource); `--list` zeigt alle erkannten Combo-Decks. Ergebnisse je Runde: `reports/combo_decks.md`.
- `runSimulation` spielt parallel in Web Workern (`js/simworker.js`, Pool `SIM_POOL`, Kerne − 2; ohne Worker, z. B. file://, wie früher im Haupt-Thread). „Im Hintergrund weiterlaufen lassen“ / Esc schließt nur das Fenster, die Anzeige `#sim-badge` oben zeigt Fortschritt und Restzeit (Klick öffnet das Fenster). Nur eine Simulation gleichzeitig (`SIM_STOP.running`).
- „Abbrechen & auswerten“ / Schließen setzt `SIM_STOP.req`; bei Abbruch oder Fehler wertet `runSimulation` die bis dahin gespielten Spiele aus (mit Anteil in %).
- Antworten in Prioritätsfenstern (Instants, Kräfte, Quests) wählen Mensch und KI über dieselbe Bewertung `respondOptions` (engine.js): bei einem gegnerischen Link oder im letzten Kampffenster nur, was jetzt mehr bringt als nach der Auflösung; am gegnerischen Zugende alles, was mehr bringt als Passen (übrige Ressourcen). Zu Beginn des Gegnerzugs (Ready-/Draw-Fenster, `'start'`) und bei Links/Angriffen für Wirkungen „this turn“ spielt `respondTurnOptions` den Gegnerzug in Kopien aus (`respondPlayout`, Gegner = `fastAiAction`, der seinen Plan nachspielt, solange er legal bleibt): angeboten wird, wo die Antwort mehr bringt als jede spätere Gelegenheit, auch bei umgekehrter Reihenfolge des Gegners (erst Karten, dann Angriffe). So Pin/Brain Freeze zu Zugbeginn, Burgle/Divine Shield beim Angriff, Snipe/Counterspell auf den Link. Für den Menschen zählt der Haltewert der Handkarte nicht, für die KI zur Hälfte (`respondHoldBonus`) – sonst wären Reaktionskarten nie spielbar bzw. hielte die KI Pin & Co. für immer. Am gegnerischen Zugende zählt für den Menschen Tempo (`RESPOND_TEMPO` je ausgegebene Ressource, `respondSpent` – sie werden ohnehin wieder bereit; für die KI nicht, im Vergleich schadete es ihr); in diesen Vergleichen gilt `s.noHold` (kein `aiHoldValue`, Endpunkt ist der eigene Zugbeginn). Mensch und KI nutzen dieselben Zeitpunkte (Regeltests #167/#168); in Simulationen genauso wie in der echten Partie (korrekt und glaubwürdig vor schnell; Zeitgrenze je Fenster `RESPOND_BUDGET_MS` Mensch / 300 ms KI). In Kopien (`cloneState` setzt `look`) antwortet niemand – sonst rechnete jede Vorausschau wieder Kopien durch. `stopAll` (Kartentests, Einstellung „Priorität: Jedes Fenster“) lässt den Menschen in jedem Fenster anhalten. Im eigenen Zug hält die KI Mana für reaktive Instants zurück (`aiHoldValue` in ai.js: Unterbrechen, Verhindern, Kampftricks).

Im Browser: Debug-Menü → **Combo-CPU-Test**. Alle Decks mit Combo-Profil (eigene, Turnier-, Meta-Decks) und 6 zufällige andere zur Kontrolle, je Deck n Partien im selben Deck, neue gegen alte CPU (Sitz wechselt), beide als starke CPU; Tabelle mit Siegquote der neuen CPU je Deck, live, abbrechbar. Gleiche Messung wie `--ab mirror` (`simulateOneGameSeats` in simcore.js).

## Raid-Simulation

`node bin/raidsim.js [--raid onyxia] [--n 5] [--raiders 4] [--trace] [--log]` spielt komplette Raids CPU gegen CPU (Raider mit Zufallsdecks einer Fraktion) und meldet Sieger, Stufe, Abstürze und Engine-Schleifen (mit Zustand). `--trace`: Zeit und Lage je Zug. Regeltests des Raids: #208–#212.

`node bin/btcheck.js --seed 1 --n 3 --life 1000 --ki search --budget 250 [--boss 4] [--human raid|boss|all] [--real 1] [--log DATEI] --ms 50000` prüft Black Temple: zählt je Raid-Karte gezogen/gespielt/aufgelöst/liegen gelassen, kontrolliert nach jeder Aktion die Raid-Regeln (Kartenzahl je Deck, Immune, Geister, Threat Level, Council …) und misst, bei welchem Boss die Raider mit normalem Leben gefallen wären (`deadAt`). `--human`: Zufallsmensch mit Sitztausch, `--real 1`: Zeitgrenzen der CPU wie im Browser. Eine JSON-Zeile je Partie; mehrere Läufe mit verschiedenen `--seed` parallel starten.

`node bin/cotcheck.js [--seed 1] [--ms 40000] [--life 12] [--swap]` prüft Caverns of Time genauso (Heldenstapel, Kartenzahl, Azsharas Zähler, Raid Warnings, Zonen). `--life N` hilft den zufälligen Raidern (heilt und schadet), damit alle acht Helden drankommen. Siegquote: `node bin/raidsim.js --raid cot --n 4 --raiders 3 --maxms 40000 --seed 50`.

`node bin/magcheck.js [--seed 1] [--ms 50000] [--ki fast|search] [--swap] [--alle DATEI]` prüft Magtheridon's Lair: ohne `--ki` handeln alle zufällig, mit `--ki` spielt die CPU; dazu je Raid-Karte, wie oft sie gesehen, gespielt und genutzt wurde. `--karten 0/14 --deckschutz` lässt jede Raiderkarte einzeln wirken, die fremde Decks, Friedhöfe oder Ressourcen berührt, und meldet Verstöße gegen R101.3b/c (gilt für alle Raids).

`node bin/icecheck.js [--seed 1] [--ms 40000] [--swap]` prüft Icecrown Citadel mit Zufallspartien (alle Spieler handeln und antworten zufällig): Kartenzahl, Anhänge, Zähler, Abfragen, Abstürze. Siegquote: `node bin/raidsim.js --raid ice --n 6 --maxms 90000 --seed 50`.

## Team-Simulation (`bin/teamsim.js`)

`node bin/teamsim.js --teams 5v5 [--n 3] [--seed 1] [--ki fast|random|search] [--life 8] [--game] [--check]` spielt Team-Partien in beliebiger Besetzung (1–5 je Seite) CPU gegen CPU und meldet Abstürze, Zustandsfehler und Denkzeiten. Schnell für ganze Partien: `--ki random --life 8 --check`; Denkzeit wie im Spiel: `--ki search --game`.

## Performance messen (`bin/perfprobe.js`)

Chrome über das DevTools-Protokoll (ohne Zusatzpakete), Szenarien `menu`, `idle` (eigener Zug, keine Eingabe), `watch` (CPU gegen CPU). Bericht je Szenario in `perf-out/` (nicht in Git): Auslastung je Thread, Stil/Layout/Paint (Anzahl, Zeit), teuerste JS-Funktionen, Timer/rAF/Events je Aufrufstelle, DOM-Änderungen je Element, laufende Animationen (Compositor oder Neuzeichnen), neu gezeichnete Elemente.

```bash
node bin/perfprobe.js                      # alle Szenarien, 15 s je Szenario, 1280×800 @2x
node bin/perfprobe.js watch --secs 20 --headed --trace   # sichtbares Fenster (echte GPU), Trace für DevTools > Performance
```

Auf dem Tablet (App, USB-Debugging): `scrcpy-win64-v5.0.1/adb.exe forward tcp:9222 localabstract:webview_devtools_remote_$(scrcpy-win64-v5.0.1/adb.exe shell pidof de.wowtcg.game)`, dann `node bin/perfprobe.js --connect 9222 --secs 30` und währenddessen normal spielen.

Weitere Optionen: `--pcjs` (mit `--connect`: das Tablet lädt das Spiel vom PC über USB, `--pcjs-dir DIR` legt Dateien darüber – A/B-Vergleich ohne Installation), `--css "…"` / `--js "…"` (probeweise eine Animation abschalten), `--shots` (Bildschirmfotos mit angehaltenen Animationen zum optischen Vergleich), `--power` (Akku-Entnahme in mAh, nur ohne Ladekabel = adb über WLAN), Szenario `cpuwait` (CPU-Zug, während sie überlegt). Regel dazu: CLAUDE.md Nr. 5.
