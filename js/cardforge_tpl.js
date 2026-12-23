// ============================================================================
// KARTENSCHMIEDE: ausgesuchte Vorlagen für „Vorlage wählen“ (cardforge.js cfList). Je Kategorie wenige, möglichst verschiedene Karten:
// ohne Text bis randvoll, alle Rahmen und Fraktionen, viele Klassen, beide Druckstile. Eintrag: [Karten-ID, wofür sie das Beispiel ist]
// ============================================================================
const cfTplGroups = () => [
    { k: 'Ally', t: tr('Verbündete'), l: [[175, tr('Ohne Text')], [4206, tr('Ein Schlüsselwort')], [14194, tr('Mehrere Schlüsselwörter')], [12104, tr('Kurzer Effekt')], [20118, tr('Schlüsselwort und Effekt')], [2032, tr('Bezahlte Kraft')],
        [10128, tr('Drei Absätze')], [22097, tr('Sehr viel Text')], [20139, tr('Horde, Cryptozoic')], [33162, tr('Schadensart Feuer')], [221, tr('Sofort (Instant)')], [130, tr('Begleiter')],
        [11208, tr('Neutral')], [8148, tr('Beide Fraktionen')], [13152, tr('Geißel')], [33153, tr('Monster')], [4212, tr('Aldor')], [4230, tr('Seher')], [8127, tr('Arena')]] },
    { k: 'Hero', t: tr('Helden'), l: [[2, tr('Allianz')], [5023, tr('Horde')], [5011, tr('Verräter, Allianz')], [5034, tr('Verräter, Horde')], [13003, tr('Neutral')], [13007, tr('Geißel')],
        [19005, tr('Allianz, Cryptozoic')], [20014, tr('Horde, Cryptozoic')], [37013, tr('Neutral, Cryptozoic')], [21022, tr('Monster')], [27015, tr('Sehr viel Text')]] },
    { k: 'Master Hero', t: tr('Meister-Helden'), l: [[3301, tr('Zwei Absätze')], [13016, tr('Drei Absätze')], [12021, tr('Vier Absätze')], [33002, tr('Cryptozoic')], [14021, tr('Cryptozoic, drei Absätze')], [26001, tr('Randvoll')]] },
    { k: 'Ability', t: tr('Fähigkeiten'), l: [[168, tr('Ganz kurz')], [1040, tr('Sofort (Instant)')], [1050, tr('Andauernd')], [121, tr('Zum Anlegen')], [11114, tr('Zur Auswahl')], [7059, tr('Mit X')], [4096, tr('Totem')],
        [1073, tr('Nur für ein Talent')], [8083, tr('Zwei Klassen')], [164, tr('Ohne Klasse')], [1132, tr('Nur eine Fraktion')], [24029, tr('Basic, Cryptozoic')], [20050, tr('Sofort, Cryptozoic')], [20082, tr('Totem, Cryptozoic')], [22064, tr('Vier Absätze')], [24018, tr('Randvoll')]] },
    { k: 'Weapon', t: tr('Waffen'), l: [[313, tr('Ohne Text')], [312, tr('Kurzer Effekt')], [323, tr('Aktivierte Kraft')], [319, tr('Fernkampf')], [2218, tr('Stab')], [10183, tr('Nur eine Fraktion')], [13198, tr('Sehr viel Text')],
        [20201, tr('Cryptozoic')], [26067, tr('Eine Klasse')], [24224, tr('Zauberstab')], [25190, tr('Drei Absätze')]] },
    { k: 'Armor', t: tr('Rüstungen'), l: [[1253, tr('Ohne Text')], [289, tr('Kurzer Effekt')], [299, tr('Schild')], [3907, tr('Aktivierte Kraft')], [3014, tr('Eine Klasse')], [8164, tr('Rüstungsset')], [25170, tr('Cryptozoic')], [37277, tr('Schild, Cryptozoic')], [28104, tr('Randvoll')]] },
    { k: 'Item', t: tr('Gegenstände'), l: [[3213, tr('Ganz kurz')], [1265, tr('Trank')], [310, tr('Schmuckstück')], [1268, tr('Ring')], [12181, tr('Eine Klasse')], [309, tr('Vier Absätze')], [24218, tr('Nur eine Fraktion')], [21236, tr('Zwei Absätze')], [20186, tr('Sehr viel Text')]] },
    { k: 'Quest', t: tr('Quests'), l: [[349, tr('Ganz kurz')], [2243, tr('Mit Belohnung')], [1303, tr('Vier Absätze')], [1298, tr('Allianz')], [344, tr('Horde')], [11256, tr('Eine Klasse')], [5245, tr('Aldor')], [5247, tr('Seher')], [1306, tr('Sehr viel Text')], [21257, tr('Cryptozoic')], [33195, tr('Cryptozoic, viel Text')]] },
    { k: 'Location', t: tr('Orte'), l: [[7262, tr('Ganz kurz')], [7257, tr('Allianz')], [8208, tr('Drei Absätze')], [10203, tr('Neutral')], [14269, tr('Cryptozoic')], [24240, tr('Mittellanger Text')], [22198, tr('Sehr viel Text')]] },
];
