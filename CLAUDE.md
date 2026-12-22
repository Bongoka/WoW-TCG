# WoW TCG – Azeroth vs CPU (Game 3)

Browser-Spiel des World of Warcraft TCG (Mensch gegen CPU, Deck-Builder, Booster, CPU-vs-CPU-Simulation). Reines HTML/CSS/JS ohne Build, `index.html` direkt öffnen. Mit dem Nutzer **Deutsch** sprechen.

**Je nach Aufgabe zuerst `docs/leitfaden.md` lesen:** Dort steht, welche Dateien, Tools und Skills nötig sind, außerdem Engine-Konzepte, UI-Regeln, Veröffentlichen, Testen und das Addon. Nichts laden, was die Aufgabe nicht braucht.

Zweisprachig (Englisch Standard, Deutsch über die Flaggen im Menükopf, gemerkt in `localStorage`): Texte stehen im Code auf Deutsch in `tr('…')` bzw. ``tr`… ${x} …` ``, die englische Fassung in `js/i18n_en.js` (Schlüssel = deutscher Text, `{0}` …). Jeder neue sichtbare Text braucht beides (Test #92). Nie über `tr` übersetzen: Kennungen, Kartennamen, Kartentexte (deutsche Karten nur als Bildebene: `js/cardlang.js`, Texte `js/cardlang_de.js`).

## Feste Regeln

1. **Nichts ungefragt ändern.** Karten-, Code-, Bug- und Regelfixes sind erwünscht. UI, Art, Effekte, Layout und Bedienung nur auf ausdrückliche Anfrage.
2. **Regeln:** Comprehensive Rules v7.4 (`docs/wow_cr_v7.4.txt`, greppen). Regelnummer im Kommentar nennen (`CR 702.2`).
3. **Kartentexte:** Jede Karte wirkt **genau** wie ihr Text in `docs/wow_ocr_110329.txt` (ab Elements `docs/wow_ocr_130305.txt`). Keine Annäherungen: Was nicht exakt geht, dem Nutzer sagen.
4. Nach jeder Gameplay-Änderung `node bin/ruletests.js`, alle müssen bestehen. `--full` alle paar Tage und nach großen Umbauten. Neue Regeln/Karten-Fixes bekommen einen Test in `js/tests.js`. Bewusst nicht (vollständig) umgesetzte Karten stehen in `CARD_ISSUES` (cards.js): im Spiel mit ⚠ markiert, von den Karten-Tests ausgelassen.
5. **Keine dauerhaften Neuzeichnungen** (Tablet, 120 Hz): Dauer-Animationen nur über `transform`/`opacity`, keine ständigen rAF-Schleifen. Kurze Effekte (einmalige Treffer, Flüge) sind erlaubt (Details im Leitfaden).
6. **Abfragen im Spiel (sehr wichtig):**
   - **Karten nie doppelt zeigen.** Liegen die wählbaren Karten schon in einer Zone (Feld, eigene Hand, Friedhof, entfernt), wird **dort** gewählt: Zone öffnen bzw. zeigen (Friedhof/Entfernt über die Friedhof-Ansicht mit kurzer Öffnen-Animation), wählbare Karten hervorheben, übrige abblenden. Ein eigenes Kartenfenster nur für Karten, die nirgends sichtbar sind (Deck durchsuchen, oberste Karten, verdeckte Gegnerhand …).
   - **Immer ein kompakter, eindeutiger Text**, was gewählt wird und was passiert („Wer bekommt 2 Feuerschaden?“). Nie den ganzen Kartentext, nie nur „Wähle ein Ziel“.
   - **Nichts verdeckt das Spielfeld:** Hinweise und Fenster ganz oben bei der Gegnerhand, kein Vollbild-Abdunkeln. Mehrere Möglichkeiten einer Karte als Knöpfe auf der Karte (oben Angriff, unten über dem Textfeld die Kraft), ein Klick daneben bricht ab.
   - **Zahlen** (X, geheime Zahl …) über den Schieberegler (`ui.js` xSlider), Start auf dem Höchstwert (Barak: 0).
7. **Bug-Meldungen:** zuerst `node bin/logcheck.js --last` und die Logdatei lesen.
8. **Vor Commits mit JS/CSS:** Versionsnummer in `index.html` erneuern und Changelog eintragen (Befehl im Leitfaden).
