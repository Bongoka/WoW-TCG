// ============================================================================
// CLASSIC-STIL: Die Oberfläche im Look der alten Upper-Deck-WoW-TCG-Website (2007).
// Nur Optik – Layout, Aufbau, Bedienung, Abläufe und Animationen bleiben exakt wie im modernen Stil.
// Umschalter in den Optionen (Darstellung → Oberflächen-Stil, js/options.js), gemerkt in localStorage; die Klasse <html class="classic"> setzt schon
// ein Skript im <head> (kein Aufblitzen). Grafiken: img/classic/ (Originale aus dem Web Archive), Stil: css/classic.css.
// Zusätze nur im Classic-Stil: FAQ-Seite und als Gag „langsam ladende Bilder“ wie mit 56k-Modem (einmal je Sitzung, kurz).
// ============================================================================
const CL_KEY = 'wow_tcg_ui_style';
const CLS = { loaded: false, faq: null };
function clOn() { return document.documentElement.classList.contains('classic'); }
function clToggle() {
    const on = !clOn();
    document.documentElement.classList.toggle('classic', on);
    try { localStorage.setItem(CL_KEY, on ? 'classic' : 'modern'); } catch (e) {}
    if (typeof MM !== 'undefined' && MM.el) {
        if (on) { clearInterval(MM.bgTimer); MM.bgTimer = 0; CLS.loaded = false; clMenuShown(); }   // „Seite neu laden“: Bilder kommen wieder langsam
        else if (!G) mmBackground(true);
        mmCoverCheck();
    }
}
// Klick im Classic-Hauptmenü: kurz die Sanduhr wie beim Laden einer Seite – die Aktion selbst läuft sofort
function clChromeInit(el) {
    el.addEventListener('click', e => {
        if (!clOn() || !e.target.closest('button')) return;
        document.documentElement.classList.add('cl-busy');
        clearTimeout(CLS.busyT); CLS.busyT = setTimeout(() => document.documentElement.classList.remove('cl-busy'), 450);
    }, true);
}
// Hauptmenü sichtbar: einmal je Sitzung (bzw. nach dem Umschalten) bauen sich Logo, Deck-Box und Booster langsam auf
function clMenuShown() {
    if (!clOn() || typeof MM === 'undefined' || !MM.el || CLS.loaded) return;
    CLS.loaded = true;
    clSlowLoad(MM.el.querySelectorAll('.mm-logo, .mm-deckbox .dbox, .mm-pack'));
}
// Gag: Bild baut sich zeilenweise auf wie bei schlechtem Internet (kurz, einmalig, danach ist nichts mehr aktiv)
function clSlowLoad(list) {
    list.forEach(i => {
        i.classList.remove('cl-loading'); void i.offsetWidth;
        i.style.setProperty('--cl-wait', (Math.random() * .8).toFixed(2) + 's');
        i.style.setProperty('--cl-dur', (.6 + Math.random() * 1.4).toFixed(2) + 's');
        i.classList.add('cl-loading');
        const done = e => { if (e.target !== i || e.animationName !== 'clLoad') return; i.classList.remove('cl-loading'); i.removeEventListener('animationend', done); };
        i.addEventListener('animationend', done);
    });
}

// ---------------------------------------------------------------- FAQ-Seite (nur im Classic-Stil)
// Aufbau wie die alte FAQ-Seite (Banner, Abschnitte, Q/A-Symbole); Inhalt eigens für dieses Spiel geschrieben.
// [Abschnitt, [[Frage, Antwort] …]] je Sprache [de, en]
const CL_FAQ = [
    [['Die Grundlagen', 'The Basics'], [
        [['Was ist das hier?', 'What is this?'],
         ['Ein kostenloses, inoffizielles Fan-Projekt: das World of Warcraft Trading Card Game im Browser. Du spielst gegen die CPU, zu zweit am selben Gerät oder online gegen andere Spieler. Die Regeln folgen den offiziellen Comprehensive Rules, jede Karte funktioniert so, wie ihr Text es sagt.',
          'A free, unofficial fan project: the World of Warcraft Trading Card Game in your browser. Play against the CPU, with two players on one device, or online against other players. The rules follow the official Comprehensive Rules, and every card works exactly as its text says.']],
        [['Brauche ich echte Karten?', 'Do I need real cards?'],
         ['Nein. Alle umgesetzten Karten stehen dir im Deck-Builder sofort zur Verfügung – du musst nichts sammeln, tauschen oder kaufen.',
          'No. Every implemented card is available in the deck builder right away – nothing to collect, trade or buy.']],
        [['Wie lerne ich das Spiel?', 'How do I learn the game?'],
         ['Klicke im Hauptmenü auf „Regeln lernen“. Das Tutorial führt dich Schritt für Schritt durch deine ersten Züge. Im Spiel erklärt dir die Zoom-Karte (Maus über eine Karte halten) alle Schlüsselwörter.',
          'Click "Learn the Rules" in the main menu. The tutorial walks you through your first turns step by step. In a game, the zoomed card (hover over a card) explains every keyword.']],
        [['Warum sieht hier alles aus wie im Jahr 2007?', 'Why does everything look like it\'s 2007?'],
         ['Du benutzt den Classic-Stil – eine Verbeugung vor der alten offiziellen Website. Gespielt wird genau gleich. Zurück in die Gegenwart geht es über das Zahnrad: Optionen → Darstellung → Oberflächen-Stil „Modern“.',
          'You are using the Classic style – a tribute to the old official website. The game plays exactly the same. To travel back to the present, use the gear: Options → Display → Interface style "Modern".']],
    ]],
    [['Decks und Booster', 'Decks and Boosters'], [
        [['Wie baue ich ein eigenes Deck?', 'How do I build my own deck?'],
         ['Öffne „Meine Decks“ und lege ein neues Deck an. Wähle zuerst einen Helden, danach Karten seiner Klasse und Fraktion. Ein Deck braucht mindestens 60 Karten; der Deck-Builder zeigt dir Manakurve, Kartentypen und Warnungen.',
          'Open "My Decks" and create a new deck. Pick a hero first, then cards of its class and faction. A deck needs at least 60 cards; the deck builder shows your cost curve, card types and warnings.']],
        [['Was bringt das Öffnen von Boostern?', 'What do I get from opening boosters?'],
         ['Vor allem Spaß – und das Gefühl von damals. Die Karten musst du nicht erst ziehen, um mit ihnen zu spielen.',
          'Mostly fun – and that old feeling. You don\'t have to pull cards before you can play with them.']],
        [['Was bedeutet das ⚠ an einer Karte?', 'What does the ⚠ on a card mean?'],
         ['Diese Karte ist noch nicht vollständig umgesetzt. Sie lässt sich spielen, verhält sich aber womöglich nicht in jedem Detail wie ihr Text.',
          'This card is not fully implemented yet. You can play it, but it might not behave like its text in every detail.']],
        [['Werden meine Decks gespeichert?', 'Are my decks saved?'],
         ['Ja, im Speicher deines Browsers. Mit „Decks sichern“ in der Deck-Übersicht legst du zusätzlich eine Sicherungsdatei auf deinem Gerät ab.',
          'Yes, in your browser\'s storage. With "Back up decks" in the deck overview you can also save a backup file on your device.']],
    ]],
    [['Spielen', 'Playing'], [
        [['Welche Spielarten gibt es?', 'Which game modes are there?'],
         ['1 gegen 1, 2 gegen 2, Raids und Dungeons gegen große Bosse, Online-Partien über einen Lobby-Code und den Roguelike-Modus.',
          '1 vs 1, 2 vs 2, raids and dungeons against big bosses, online games with a lobby code, and the roguelike mode.']],
        [['Ich habe mich verklickt. Kann ich das zurücknehmen?', 'I misclicked. Can I take it back?'],
         ['Meistens ja: „Rückgängig“ nimmt deine letzte eigene Aktion zurück, solange keine neuen Informationen (etwa eine gezogene Karte) ins Spiel gekommen sind.',
          'Usually yes: "Undo" takes back your last own action, as long as no new information (like a drawn card) has entered the game.']],
        [['Das Spiel hält ständig an und fragt mich etwas. Warum?', 'The game keeps stopping to ask me things. Why?'],
         ['Das sind Prioritätsfenster – Momente, in denen du mit einem Instant, einer Kraft oder einer Quest antworten darfst. In den Optionen stellst du ein, ob das Spiel nur bei sinnvollen Gelegenheiten oder in jedem Fenster anhält.',
          'Those are priority windows – moments when you may respond with an instant, a power or a quest. In the options you can choose whether the game stops only when it makes sense or in every window.']],
        [['Die CPU braucht mir zu lange.', 'The CPU takes too long.'],
         ['Stelle in den Optionen das CPU-Tempo schneller ein. Ein Klick aufs Spielfeld überspringt die Pausen im CPU-Zug sofort.',
          'Set a faster CPU speed in the options. A click on the board skips the pauses in the CPU\'s turn right away.']],
    ]],
    [['Technik', 'Technical'], [
        [['Welchen Browser brauche ich?', 'Which browser do I need?'],
         ['Diese Seite ist optimiert für Internet Explorer 6.0 bei einer Auflösung von 1024×768. Spaß beiseite: Jeder aktuelle Browser funktioniert, auch auf Tablet und Handy.',
          'This site is optimized for Internet Explorer 6.0 at a resolution of 1024×768. Just kidding: any current browser works, on tablets and phones too.']],
        [['Warum laden die Bilder so langsam?', 'Why do the images load so slowly?'],
         ['Das ist Absicht – 56k-Modem-Gefühl inklusive. Es passiert nur kurz beim Öffnen der Seite und nie während einer Partie.',
          'That\'s on purpose – 56k modem feeling included. It only happens briefly when the page opens and never during a game.']],
        [['Kostet das Spiel etwas?', 'Does the game cost anything?'],
         ['Nein. Es ist ein nicht-kommerzielles Fan-Projekt, mit dem kein Geld verdient wird. Mehr dazu unter „Neuigkeiten“ → „Rechtliches“.',
          'No. It is a non-commercial fan project and makes no money. More under "What\'s new" → "Legal".']],
    ]],
];
function clFaqOpen() { return !!(CLS.faq && CLS.faq.style.display !== 'none'); }
function clOpenFaq() {
    const L = LANG === 'de' ? 0 : 1;
    if (!CLS.faq) {
        CLS.faq = document.createElement('div'); CLS.faq.id = 'cl-faq';
        CLS.faq.addEventListener('click', e => { if (e.target === CLS.faq || e.target.closest('.cl-faq-close')) { if (typeof sfx !== 'undefined') sfx.play('click'); clCloseFaq(); } });
        document.body.appendChild(CLS.faq);
    }
    let q = 0;
    CLS.faq.innerHTML = `<div class="cl-faq-page">
        <div class="cl-faq-banner cl-img"><span class="cl-faq-title">FAQ's</span></div>
        <div class="cl-faq-body">
            <button class="cl-faq-close" title="${tr('Schließen')}"></button>
            ${CL_FAQ.map(([sec, list]) => `<h3>${esc(sec[L])}</h3>` + list.map(([fq, fa]) => `<div class="cl-qa" id="cl-q${++q}">
                <p class="cl-q"><i class="cl-qi"></i><u>${esc(fq[L])}</u></p><p class="cl-a"><i class="cl-ai"></i>${esc(fa[L])}</p></div>`).join('')).join('')}
            <p class="cl-faq-top"><a href="#" onclick="this.closest('#cl-faq').scrollTop=0;return false">${tr('Nach oben')} ^</a></p>
        </div>
        <div class="cl-faq-foot"></div></div>`;
    CLS.faq.style.display = 'block'; CLS.faq.scrollTop = 0;
    clSlowLoad(CLS.faq.querySelectorAll('.cl-img'));
}
function clCloseFaq() { if (CLS.faq) CLS.faq.style.display = 'none'; }
