# Sitzungs-Leitfaden: was je Aufgabe laden

CLAUDE.md enthält nur das, was jede Sitzung braucht. Alles Weitere steht hier oder in den genannten Dateien und wird **erst gelesen, wenn die Aufgabe es braucht**. Tools/Skills, die nicht in der Tabelle stehen, nicht laden.

| Aufgabe | Lesen | Tools / Skills |
|---|---|---|
| Karten-Fix, Kartentext | `docs/wow_ocr_110329.txt` (grep, nie ganz), ab Elements `docs/wow_ocr_130305.txt`; Abschnitt „Kartentexte“ unten | – |
| Regelfrage, Engine | `docs/wow_cr_v7.4.txt` (grep), `docs/struktur.md`, Abschnitt „Engine-Konzepte“ unten | – |
| Bug-Meldung | `node bin/logcheck.js --last`, dann die Logdatei in `reports/logs/` | – |
| KI/CPU | `docs/testen.md` (KI-Vergleich, Simulation), `reports/sim/` | – |
| UI, Abfragen, Animation | Abschnitt „UI-Regeln“ unten, `docs/struktur.md` | Browser-Pane (`preview_start`), bei Leistung `node bin/perfprobe.js` |
| Neues Set | `docs/setgen.md` | – |
| Commit / Push / Deploy | `docs/veroeffentlichen.md`, Abschnitt „Veröffentlichen“ unten | – (`node bin/cfdeploy.js` ist ein lokales Skript) |
| Cloudflare-Konto (D1, R2, Statistik) | – | Plugin `cloudflare@cloudflare` ist aus: in `~/.claude/settings.json` auf `true` stellen, neue Sitzung |
| Deutsche Karten | **`docs/kartentexte_deutsch.md` (Wortlaut, Schlüsselwörter, Namen)**, Kopf von `js/cardlang.js` (Ebenen, Maße), Texte `js/cardlang_de*.js`; Namen und Spielbegriffe in der Oberfläche übersetzt ein Beobachter in `js/cardlang.js` (clNamesIn, clWords), Wörter in `js/cardlang_de_namen.js`; intern, im Export und im Detail-Log bleibt alles englisch. Sortieren/Suchen mit `cardNm`/`cardDe` (utils.js) | `node bin/cardlangcheck.js` (Zahlen, Kosten, Stil), `node bin/cardplates.js` (Leerrahmen neu; `--check` sucht Textreste, `--icons` Wert-Icons) |
| Addon | Abschnitt „WoW-Addon“ unten | – |
| Bericht/Seite zum Teilen | – | Artifacts (`guide` zuerst) |

## Kartentexte

- Sets ab Elements (Elements, Twilight, Throne, Crown, Tomb, Ancients, Betrayal, Aspects, Timewalkers …) fehlen in der Fassung von 2011. Quelle ist `docs/wow_ocr_130305.txt` (Official Card Reference 05.03.2013, erzeugt mit `bin/ocr2013.js` aus `D:\warcraft tcg\Rules\WOW TCG Official Card Reference 03-05-2013.pdf`, Rohtext `docs/src/ocr2013_pdftotext.txt`).
- Bei offensichtlichen Druckfehlern (z. B. Waffe mit „Health“, siehe `reports/ocr2013_check.txt`) die Karte im Scan `D:\warcraft tcg\Scans\<Set>` ansehen.
- `runCardTests()` spielt **jede** Karte (KI- und Menschenweg, Kräfte, Quests); situationsabhängige Karten laufen über `SCENARIOS`. `runCardTextTests()` prüft die exakte Wirkung je Text-Baustein (Regeltests #89/#90).
- Bewusst nicht (vollständig) umgesetzte Karten stehen in `CARD_ISSUES` (cards.js): Sie werden im Spiel mit ⚠ markiert und von den Karten-Tests ausgelassen.

## Engine-Konzepte

- Ladereihenfolge wie in `index.html`. Kern: `state.js`, `engine.js` (Regeln, Kette, Kampf, `getLegalActions`, `respondOptions`), `cards*.js`, `cardfx*.js` (`FX[id]`), `ai.js` (`evaluateState`, `aiDeckPlan`, `AI_PERSONAS`), `simcore.js`, `tests.js`, `cardcheck.js` (nur Node).
- UI-Dateien (nur auf Anfrage ändern): `renderer.js`, `ui.js`, `main.js`, `features.js`, `mainmenu.js`, `spellfx.js`, `backgrounds.js`, `coach.js`-Oberfläche, `online.js` (neue Zustandsfelder mit Spieler-ID → `NET_PID_KEYS`/`NET_PID_MAPS`), `roguelike*.js`.
- Der Zustand ist reines JSON. Fortsetzungen laufen über Schlüssel (`k: 'id:name'` → `FX[id].k[name]`, `'E:name'` → `EK[name]`).
- `s.real` = echte Partie; Kopien für KI/Simulation haben `real=false`, `humans=[]`.
- Ausgelöste Effekte warten in `waitTrig` und kommen beim nächsten Prioritätspunkt auf die Kette (Zugspieler zuerst).
- Quest-Belohnungen sind eigene Kettenglieder (`kind: 'reward'`). Auch eine Ressource zu legen ist ein Kettenglied (`kind: 'resource'`, nicht unterbrechbar, CR 412.1a).
- `cloneState` (`deepCopy`) teilt nur `CLONE_SHARED` (`limitTags`, `allowedClasses`, `allowedFactions`, `subtypes`, `allyTypes`). Diese dürfen nie verändert werden. Kartenobjekte werden beim Zonenwechsel verändert und müssen kopiert werden.

## UI-Regeln (Abfragen im Spiel, sehr wichtig)

- **Karten nie doppelt zeigen.** Liegen die wählbaren Karten schon in einer Zone (Feld, eigene Hand, Friedhof, entfernt), wird **dort** gewählt: Zone öffnen bzw. zeigen (Friedhof/Entfernt über die Friedhof-Ansicht mit kurzer Öffnen-Animation), wählbare Karten hervorheben, übrige abblenden. Ein eigenes Kartenfenster nur für Karten, die nirgends sichtbar sind (Deck durchsuchen, oberste Karten, verdeckte Gegnerhand …).
- **Immer ein kompakter, eindeutiger Text**, was gewählt wird und was damit passiert („Wer bekommt 2 Feuerschaden?“). Nie den ganzen Kartentext, nie nur „Wähle ein Ziel“.
- **Nichts verdeckt das Spielfeld:** Hinweise und Fenster stehen ganz oben bei der Gegnerhand, kein Vollbild-Abdunkeln. Mehrere Möglichkeiten einer Karte als Knöpfe auf der Karte (oben Angriff, unten über dem Textfeld die Kraft). Ein Klick daneben bricht ab.
- **Zahlen** (X, geheime Zahl …) über den Schieberegler (`ui.js` xSlider), Start auf dem Höchstwert (Barak: 0).
- **Start schlank halten (Tablet):** In `index.html` nur, was Hauptmenü und Spiel sofort brauchen. Große Modi/Daten, die man erst per Klick öffnet (Roguelike, Changelog, Tests, eine künftige Kampagne …), in `LAZY_JS` (main.js) eintragen und vor dem Öffnen `loadFeature('name')` abwarten; Coach-Daten je Klasse lädt `coachLoad(cls)` (js/coach/). Keine Schleifen über alle Karten je Deck/Set (Namensindex `dbNameIndex`), lange Listen stückweise aufbauen (Deck-Übersicht `put`). Neues Highlight in `CHANGELOG.top` → `NEWS_LAST` in mainmenu.js mitziehen (ruletests prüft).
- **Keine dauerhaften Neuzeichnungen:** Dauer-Animationen nur über `transform`/`opacity`. Ein pulsierender Schein besteht aus zwei Ebenen, die per `opacity` überblenden (cards.css „Pulsierende Leuchtränder“). Keine ständig laufenden rAF-Schleifen oder Canvas. Angehaltene Web-Animationen mit `cancel()` beenden. Prüfen mit `node bin/perfprobe.js` (keine Dauer-Animation mit NEUZEICHNEN; `idle`/`cpuwait` mit wenigen Bildern/s), am Tablet `--connect`.

## Veröffentlichen

Vor jedem Commit, der JS/CSS ändert, die Versionsnummer in `index.html` erneuern (nicht mit `sed -i`, das macht aus CRLF LF; per Node):

```bash
node -e "const fs=require('fs'),V=new Date().toISOString().replace(/\D/g,'').slice(0,12);let h=fs.readFileSync('index.html','utf8');h=h.replace(/(src=\"js\/[A-Za-z0-9_]+\.js)(\?v=\d*)?\"/g,'\$1?v='+V+'\"').replace(/(href=\"(?:css\/[A-Za-z0-9_]+\.css|manifest\.json))(\?v=\d*)?\"/g,'\$1?v='+V+'\"');fs.writeFileSync('index.html',h)"
```

- Spielrelevante Änderungen (nicht Tests/Werkzeuge/Doku) zweisprachig in `js/changelog.js` eintragen: kurz in `days` unter dem Tag, große Neuerungen zusätzlich in `top`.
- Icons aus `WoW Icon Pack/`: in Git nur die vom Code genannten, nach neuen Icons `node bin/iconpack.js`.

## Testen (Details `docs/testen.md`)

- `node bin/ruletests.js` (Quick, ~6 s), `--full` (~2,5 min), `--only 89,90`, `--times`, `--workers N`. Tests über ~10 s gehören in `SLOW` (bin/ruletests.js).
- Detail-Log (`js/gamelog.js`): `reports/logs/*.txt`, `rule!` = Regel-Check zur Laufzeit, `BUG` = vom Nutzer markiert. Nach großen Änderungen `node bin/logcheck.js --sim 20`.

## WoW-Addon

Liegt **nicht** in diesem Repo, sondern in `G:\downloads\WoW-TCG-Addon` (eigenes Git). Nichts unter `addon/` anlegen. Brauchen die Werkzeuge `/addon/...` vom Entwicklungsserver: `cmd /c mklink /J "G:\downloads\WoW TCG Game 3\addon" "G:\downloads\WoW-TCG-Addon"` (in `.gitignore`).
