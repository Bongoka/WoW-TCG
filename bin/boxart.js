// Schneidet aus den Box-Bildern ("box art/") die Flächen der 3D-Boxen im Raid-/Dungeon-Menü (raidui.js, css/raid.css):
// Vorderseite, rechte Seite und Deckel je Raid/Dungeon → raidart/box/<id>-front|side|top.webp
// Dungeon-Boxen: Faltbogen (Rücken | Seite | Front | Seite, darüber der Deckel). Raid-Boxen: Umschlag (Rückseite | Rücken | Front),
// der Deckel ist dort ein abgedunkelter Streifen vom oberen Rand der Front (der Umschlag hat keinen eigenen).
// Naxxramas (naxx-*) stammt nicht aus einem Box-Bild: Key-Art und Logo aus dem Warcraft-Wiki (Naxxramas_TCG_key_art.jpg, Naxxramas_TCG_logo.png), von Hand montiert.
// Aufruf: node bin/boxart.js   (braucht bin/imagemagick/magick.exe)
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), magick = path.join(__dirname, 'imagemagick', 'magick.exe');
const out = path.join(root, 'raidart', 'box'); fs.mkdirSync(out, { recursive: true });
// Rechtecke [x, y, Breite, Höhe] in Pixeln des jeweiligen Bildes
const BOXES = {
    deadmines: { src: 'TheDeadminesDungeonDeckPreview.png', front: [675, 252, 447, 586], side: [1122, 252, 142, 586], top: [675, 110, 447, 142] },
    sfk: { src: 'ShadowfangKeepDungeonDeckPreview.png', front: [672, 252, 446, 586], side: [1118, 252, 142, 586], top: [672, 110, 446, 142] },
    sm: { src: 'ScarletMonasteryDungeonDeckPreview.png', front: [676, 252, 448, 588], side: [1124, 252, 142, 588], top: [676, 110, 448, 142] },
    onyxia: { src: 'OnyxiasLairRaidDeckInnerCoverPreview.png', front: [755, 0, 649, 879], side: [605, 0, 150, 879], top: [0, 0, 600, 139] },
    mc: { src: 'MoltenCoreRaidDeckInnerCoverPreview.png', front: [755, 0, 649, 878], side: [605, 0, 150, 878], top: [0, 0, 600, 139] },
};
const H = 420;                                                                     // Höhe der Front im Ergebnis (2× der größten Box)
for (const [id, b] of Object.entries(BOXES)) {
    const src = path.join(root, 'box art', b.src), k = H / b.front[3];
    for (const f of ['front', 'side', 'top']) {
        const [x, y, w, h] = b[f];
        execFileSync(magick, [src, '-crop', `${w}x${h}+${x}+${y}`, '+repage', '-resize', `${Math.round(w * k)}x${Math.round(h * k)}!`, '-quality', '84', path.join(out, `${id}-${f}.webp`)]);
    }
    console.log(id, 'ok');
}
