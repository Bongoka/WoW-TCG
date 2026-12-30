// Namen aller Fähigkeitskarten → abilities.json (Eingabe für bake_all.py). Aufruf: node tools/vanillafx/names.js
const fs = require('fs'), path = require('path'), vm = require('vm'), J = path.join(__dirname, '../../js');
const h = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');
const files = [...h.matchAll(/src="js\/(cards\d*|utils|state|i18n|i18n_en)\.js/g)].map(m => m[1]);
globalThis.window = globalThis; globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.document = { documentElement: {}, addEventListener() {}, getElementById: () => null, querySelectorAll: () => [], createElement: () => ({ style: {} }) };
for (const f of files) try { vm.runInThisContext(fs.readFileSync(path.join(J, f + '.js'), 'utf8'), { filename: f }); } catch (e) { console.error(f, e.message); }
const C = vm.runInThisContext('CARDS'), n = [...new Set(Object.values(C).filter(c => c.type === 'Ability').map(c => c.name))].sort();
fs.writeFileSync(path.join(__dirname, 'abilities.json'), JSON.stringify(n)); console.log(n.length, 'Fähigkeiten');
