// Leerrahmen für übersetzte Karten neu erzeugen (cardtext/plates, js/cardlang_tone.js) – startet bin/cardplates.py mit der Kartenliste.
// Aufruf: node bin/cardplates.js            Leerrahmen
//         node bin/cardplates.js n-         nur Familien, die so beginnen (n- = neuer Rahmen)
//         node bin/cardplates.js tone       nur Helligkeit und Rahmenfarbe (js/cardlang_tone.js)
//         node bin/cardplates.js --icons    Wert-Icons aus den Karten (bin/staticons.py)
const vm = require('vm'), fs = require('fs'), path = require('path'), os = require('os'), R = path.join(__dirname, '..');
const c = vm.createContext({ console, window: {}, localStorage: { getItem() { return null; } } });
const h = fs.readFileSync(R + '/index.html', 'utf8');
vm.runInContext([...h.matchAll(/src="(js\/cards\d*\.js)/g)].map(m => fs.readFileSync(R + '/' + m[1], 'utf8')).join('\n;') + ';globalThis.__C=CARDS;', c);
fs.mkdirSync(`${R}/cardtext/plates`, { recursive: true });
// Kartenname als Dateiname wie imgFileName in main.js
const fileName = eval(/const imgFileName = ([\s\S]*?\.trim\(\));/.exec(fs.readFileSync(R + '/js/main.js', 'utf8'))[1]);
const SI = eval('(' + /const SET_IMG = (\{[\s\S]*?\});/.exec(fs.readFileSync(R + '/js/main.js', 'utf8'))[1] + ')');
const NEU = s => s >= 30 && s !== 33 && ![31, 34, 36, 37, 38, 39, 41, 42, 43, 45, 101].includes(s);   // neuer Rahmen ab worldbreaker (wie clNeu in cardlang.js)
const f = path.join(os.tmpdir(), 'cardplates.json');
fs.writeFileSync(f, JSON.stringify(Object.values(c.__C).filter(x => !x.isToken && SI[x.set || 1]).reverse().map(x => ({ dir: SI[x.set || 1][0], set: x.set || 1, num: x.set ? x.num : x.id, neu: NEU(x.set || 1), tag: /^(Instant|Basic)/.test(x.typeLine || ''), stash: /Stash/.test(x.text || ''), name: fileName(x.imgName || x.name), type: x.type, faction: x.faction, pet: !!x.isPet, atk: x.atk || 0, atkType: x.atkType, def: x.def || 0, strike: x.strike || 0, totem: !!x.totem, totemHp: x.totemHp || 0 }))));
process.exitCode = require('child_process').spawnSync('python', [path.join(__dirname, process.argv.includes('--icons') ? 'staticons.py' : process.argv.includes('--check') ? 'cardresidue.py' : 'cardplates.py'), f, ...process.argv.slice(2).filter(a => !a.startsWith('--'))], { cwd: R, stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf8' } }).status;
