#!/usr/bin/env node
// Schneidet Passagen verlustfrei (an MP3-Frame-Grenzen, ohne neu zu kodieren) aus den Soundtracks für die Raid-Musik (raidui.js RAID_MUSIC).
//   node bin/mp3cut.js <quelle.mp3> <ziel.mp3> <Start s> <Länge s>      eine Passage
//   node bin/mp3cut.js bt [Ordner "2.0 The Burning Crusade"]             alle Passagen von Black Temple → music/raid/bt/
//   node bin/mp3cut.js naxx [Ordner "D:/Musik"]                          alle Passagen von Naxxramas → music/raid/naxx/
// Jede Datei beginnt PRE Sekunden vor der Stelle (die ersten Frames nach einem Schnitt klingen noch nicht sauber) – im Spiel ab Sekunde PRE.
const fs = require('fs'), path = require('path'), PRE = 1, POST = 1;
const BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], SR = [44100, 48000, 32000];
function frames(b) {                                                                       // [Offset, Länge, Startzeit] je Frame (MPEG-1 Layer III)
    let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, t = 0; const out = [];
    while (i + 4 < b.length) {
        const br = BR[b[i + 2] >> 4], sr = SR[(b[i + 2] >> 2) & 3];
        if (b[i] !== 0xff || (b[i + 1] & 0xfe) !== 0xfa || !br || !sr) { i++; continue; }
        const n = Math.floor(144000 * br / sr) + ((b[i + 2] >> 1) & 1);
        out.push([i, n, t]); t += 1152 / sr; i += n;
    }
    return out;
}
function cut(src, dst, start, len) {
    const b = fs.readFileSync(src), f = frames(b).filter(x => x[2] >= start - PRE && x[2] < start + len + POST);
    fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, Buffer.concat(f.map(x => b.subarray(x[0], x[0] + x[1]))));
    console.log(path.basename(dst), f.length + ' Frames', (f[f.length - 1][2] - f[0][2]).toFixed(1) + ' s');
}
// Black Temple: Datei → [Stück, Start, Länge]; gewählt nach dem Lautstärkeverlauf (Einsatz nach einer Pause)
const T = '32. Black Temple', I = '33. Black Temple (Illidan)', S = '15. Shadowmoon Valley';
const BT = { start1: [T, 1, 24], start2: [S, 68, 26], supremus: [T, 1329, 22], akama: [T, 1391, 22], teron: [S, 5, 24], gurtogg: [T, 163, 20], reliquary: [T, 1711, 24], shahraz: [T, 2090, 22], council: [T, 1880, 24],
    illidan1: [I, 336, 28], illidan2: [I, 476, 28], big1: [I, 129, 16], big2: [I, 285, 16], low1: [T, 494, 18], low2: [I, 1, 18], win: ['1. The Burning Legion', 1, 22], lose: ['28. Lament of the Highborne', 1, 22] };
// Naxxramas: Wrath of the Lich King (W) und die Classic-Stücke der Flügel (C), keine Burning Crusade; Auswahl wie oben
const W = '3.0 Wrath of the Lich King/', C = '1.0 Classic/', TH = W + '28. Icecrown Citadel (Frozen Throne)', WING = n => C + n + ' Wing)';
const AB = WING('34. Naxxramas (Abomination'), DK = WING('35. Naxxramas (Deathknight'), PL = WING('37. Naxxramas (Plague'), SP = WING('38. Naxxramas (Spider'), FL = C + '36. Naxxramas (Frostwyrm Lair)', FM = W + '27. Icecrown Citadel (Frostmourne)';
const NAXX = { start1: [W + '7. Dragonblight', 111, 24], start2: [C + '33. Naxxramas', 1, 24],
    construct1: [AB, 189, 22], construct2: [AB, 1, 22], construct3: [W + '26. Icecrown Citadel', 2272, 22],
    arachnid1: [SP, 205, 22], arachnid2: [SP, 272, 22], arachnid3: [W + '24. Azjol-Nerub', 1368, 22],
    plague1: [PL, 88, 22], plague2: [PL, 242, 22], plague3: [W + '34. Stratholme', 137, 22],
    military1: [DK, 182, 22], military2: [DK, 110, 22], military3: [W + '8. Ebon Hold', 245, 24],
    saph1: [FL, 147, 24], saph2: [FL, 64, 24], kt1: [TH, 133, 28], kt2: [TH, 24, 28],
    big1: [TH, 1, 16], big2: [W + '33. Obsidian Sanctum', 9, 16], low1: [FM, 114, 18], low2: [DK, 451, 18],
    win: [W + '1. Wrath of the Lich King', 437, 22], lose: [W + '30. Icecrown Citadel (Invincible)', 1, 22] };
const a = process.argv.slice(2);
if (a[0] === 'bt') for (const [n, [f, s, l]] of Object.entries(BT)) cut(path.join(a[1] || 'D:/Musik/2.0 The Burning Crusade', f + '.mp3'), path.join(__dirname, '..', 'music', 'raid', 'bt', n + '.mp3'), s, l);
else if (a[0] === 'naxx') for (const [n, [f, s, l]] of Object.entries(NAXX)) cut(path.join(a[1] || 'D:/Musik', f + '.mp3'), path.join(__dirname, '..', 'music', 'raid', 'naxx', n + '.mp3'), s, l);
else if (a.length === 4) cut(a[0], a[1], +a[2], +a[3]);
else console.log('Aufruf siehe Kopf der Datei');
