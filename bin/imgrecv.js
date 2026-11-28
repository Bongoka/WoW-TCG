#!/usr/bin/env node
// Empfänger für Kartenbilder aus dem eingebauten Browser (wowtcgportal: signierte URLs nur in der Browser-Sitzung abrufbar).
//   node bin/imgrecv.js <Zielordner> [Port, Standard 8797]   – im Browser: fetch(img.src) → blob → fetch('http://127.0.0.1:8797/save?name=<Nr>.png', { method: 'POST', body: blob })
// Portal: https://wowtcgportal.com/search?legal=not_legal&sort=CARD_SET&dir=ASC&sort2=CARD_NUMBER_IN_SET, "Card size: Huge" (Vaadin-Menü), Name-Feld + "Suchen";
// Bilder mit /vhd/ in der URL = Huge. Danach je Bild bin/conv.sh <png> card, zuletzt bash bin/imgindex.sh.
const http = require('http'), fs = require('fs'), path = require('path');
const OUT = process.argv[2], PORT = +(process.argv[3] || 8797);
fs.mkdirSync(OUT, { recursive: true });
http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    if (req.method === 'OPTIONS') { res.end(); return; }
    const u = new URL(req.url, 'http://x'); const name = path.basename(u.searchParams.get('name') || 'x.bin');
    const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => { const b = Buffer.concat(chunks); fs.writeFileSync(path.join(OUT, name), b); console.log('saved', name, b.length); res.end('ok'); });
}).listen(PORT, '127.0.0.1', () => console.log('listening', PORT));
