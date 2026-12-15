// The portrait contact sheet (Phase 4): builds, hair, beards, cloth, headwear, and a court of 1100 drawn
// today and with the wider set (src/ui/pixel.js looksOf). Display only.  node tools/portrait-sheet.mjs
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const { chromium } = (await import('/opt/node22/lib/node_modules/playwright/index.js')).default;
const page = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#EFE6D2;font:13px Georgia,serif;color:#2a2420;padding:16px;width:968px}
h1{font-variant:small-caps;margin:0 0 4px;font-size:22px}p.n{margin:0 0 12px;color:#6b5f55}
h2{font-variant:small-caps;margin:14px 0 8px;font-size:17px;border-bottom:1px solid #c9bda6}
.row{display:flex;flex-wrap:wrap;gap:10px}.cell{width:110px;text-align:center}.cell small{display:block;color:#4a4038;line-height:1.2;margin-top:2px}
.new small{color:#8e2f2a}canvas{image-rendering:pixelated;display:block;margin:0 auto}</style>
<h1>Portraits: the wider set (draft for approval)</h1>
<p class="n">Red labels are new. Black labels are what the game draws today. Faces, colouring and family likeness are unchanged; the new pieces sit on top.</p>
<h2>1. Builds</h2><div class="row" id="build"></div>
<h2>2. Hair</h2><div class="row" id="hair"></div>
<h2>3. Beards</h2><div class="row" id="beard"></div>
<h2>4. Clothes</h2><div class="row" id="cloth"></div>
<h2>5. Headwear</h2><div class="row" id="hat"></div>
<h2>6. A court of 1100, as the game would draw it: today (top), with the wider set (bottom)</h2><div class="row" id="old"></div><div class="row" id="new" style="margin-top:10px"></div>
<script type="module">
import { pixelPortrait, genesFrom } from '/src/ui/pixel.js';
const cell = (id, label, p, isNew) => { const d = document.createElement('div'); d.className = 'cell' + (isNew ? ' new' : ''); d.appendChild(pixelPortrait({ ...p, genes: p.genes || genesFrom(p.name) }, 1.25 * 1 === 1 ? 1 : 1)); d.querySelector('canvas').style.width = '110px'; d.querySelector('canvas').style.height = '137px'; d.insertAdjacentHTML('beforeend', '<small>' + label + '</small>'); document.getElementById(id).appendChild(d); };
const lat = { culture: 'frankish', faith: 'latin', colour: '#2e4a9e' };
const man = (name, extra = {}) => ({ name, sex: 'm', age: 38, rank: 'noble', ...lat, ...extra });
const g0 = genesFrom('Raoul');
// 1. Builds
for (const b of ['slender', 'middling', 'broad', 'stout']) cell('build', 'A lord, ' + b, { ...man('Raoul', { genes: g0 }), v2: true, looks: { build: b, hair: 'plain', beard: 'plain', cloth: 'plain', hat: null } }, b !== 'middling');
for (const b of ['slender', 'stout']) cell('build', 'A lady, ' + b, { name: 'Matilda', sex: 'f', age: 30, rank: 'noble', ...lat, colour: '#7a3b2e', v2: true, looks: { build: b, hair: 'plain', cloth: 'plain', hat: null } }, true);
for (const b of ['slender', 'stout']) cell('build', 'A Greek, ' + b, { name: 'Niketas', sex: 'm', age: 45, rank: 'noble', culture: 'greek', faith: 'orthodox', colour: '#6a2c70', v2: true, looks: { build: b, hair: 'plain', beard: 'plain', cloth: 'plain', hat: null } }, true);
// 2. Hair (one man, beardless, a commoner so no mantle hides the cut)
const gh = { ...genesFrom('Odo'), beard: 0 };
['cropped', 'to the ear', 'to the jaw', 'to the collar'].forEach((l, k) => cell('hair', l, { name: 'Odo', sex: 'm', age: 30, rank: 'common', ...lat, colour: '#5a6a3a', genes: { ...gh, style: k } }, false));
for (const [h, l, age] of [['curls', 'curls', 30], ['fringe', 'fringe (Norman)', 30], ['receding', 'receding', 50], ['bald', 'bald crown', 66]]) cell('hair', l, { name: 'Odo', sex: 'm', age, rank: 'common', ...lat, colour: '#5a6a3a', genes: { ...gh, style: 1 }, v2: true, looks: { hair: h, beard: 'plain', cloth: 'plain', hat: null, build: 'middling' } }, true);
cell('hair', 'a woman, curls', { name: 'Ingrid', sex: 'f', age: 20, rank: 'common', culture: 'baltic', faith: 'pagan', colour: '#5a6a3a', v2: true, looks: { hair: 'curls', cloth: 'plain', hat: null, build: 'middling' } }, true);
// 3. Beards
const gb = genesFrom('Gerard');
['none', 'a chin beard', 'round', 'full'].forEach((l, k) => cell('beard', l, { name: 'Gerard', sex: 'm', age: 40, rank: 'common', ...lat, colour: '#7a5a3a', genes: { ...gb, style: 1, beard: k } }, false));
for (const [b, l, k] of [['short', 'close-cut', 1], ['forked', 'forked', 3], ['pointed', 'pointed', 3], ['moustache', 'long moustache', 0]]) cell('beard', l, { name: 'Gerard', sex: 'm', age: 40, rank: 'common', ...lat, colour: '#7a5a3a', genes: { ...gb, style: 1, beard: k }, v2: true, looks: { beard: b, hair: 'plain', cloth: 'plain', hat: null, build: 'middling' } }, true);
cell('beard', 'Magyar, moustache', { name: 'Almos', sex: 'm', age: 34, rank: 'common', culture: 'magyar', faith: 'latin', colour: '#a8322e', genes: { ...genesFrom('Almos'), beard: 0, style: 2 }, v2: true, looks: { beard: 'moustache', hair: 'plain', cloth: 'plain', hat: null, build: 'broad' } }, true);
// 4. Clothes
for (const [c, l, p] of [
  ['plain', 'plain tunic', { name: 'Bertrand', sex: 'm', age: 28, rank: 'common', ...lat, colour: '#3f6a45' }],
  ['banded', 'embroidered band', { name: 'Bertrand', sex: 'm', age: 28, rank: 'common', ...lat, colour: '#3f6a45' }],
  ['banded', 'band, gold (rank)', { name: 'Yusuf', sex: 'm', age: 40, rank: 'noble', culture: 'arab', faith: 'sunni', colour: '#3f8a4f' }],
  ['striped', 'striped (al-Andalus)', { name: 'Hakam', sex: 'm', age: 35, rank: 'common', culture: 'andalusi', faith: 'sunni', colour: '#6f5a3a' }],
  ['striped', 'striped, a woman', { name: 'Zaynab', sex: 'f', age: 30, rank: 'common', culture: 'berber', faith: 'sunni', colour: '#5a4632' }],
  ['hood', 'hood on the shoulders', { name: 'Bertrand', sex: 'm', age: 28, rank: 'common', ...lat, colour: '#3f6a45' }],
  ['hood', 'hood, a woman', { name: 'Edith', sex: 'f', age: 26, rank: 'common', culture: 'english', faith: 'latin', colour: '#6a3f6a' }],
]) cell('cloth', l, { ...p, ...(c === 'plain' ? { v2: false } : {}), looks: { cloth: c, hair: 'plain', beard: 'plain', hat: null, build: 'middling', dye: '#5a4632' } }, c !== 'plain');
// 5. Headwear
for (const [h, l, p, dye] of [
  ['cap', 'soft cap', { name: 'Walter', sex: 'm', age: 32, rank: 'common', culture: 'english', faith: 'latin', colour: '#7a5a3a' }, '#7a3326'],
  ['cap', 'soft cap, Greek', { name: 'Leo', sex: 'm', age: 45, rank: 'common', culture: 'greek', faith: 'orthodox', colour: '#2f4f7e' }, '#2f4f7e'],
  ['hood', 'hood drawn up', { name: 'Walter', sex: 'm', age: 32, rank: 'common', culture: 'english', faith: 'latin', colour: '#7a5a3a' }, '#5a4632'],
  ['hood', 'hood up, Norse', { name: 'Ketil', sex: 'm', age: 50, rank: 'noble', culture: 'norse', faith: 'latin', colour: '#7a3b2e' }, '#3f6a45'],
  ['fillet', 'fillet over the veil', { name: 'Adela', sex: 'f', age: 33, rank: 'noble', ...lat, colour: '#9e1f4a' }, null],
]) cell('hat', l, { ...p, v2: true, looks: { hat: h, hair: 'plain', beard: 'plain', cloth: 'plain', build: 'middling', ...(dye ? { dye } : {}) } }, true);
for (const [l, p] of [['veil (today)', { name: 'Adela', sex: 'f', age: 33, rank: 'noble', ...lat, colour: '#9e1f4a' }], ['turban (today)', { name: 'Yusuf', sex: 'm', age: 40, rank: 'noble', culture: 'arab', faith: 'sunni', colour: '#3f8a4f' }], ['fur cap (today)', { name: 'Kilij', sex: 'm', age: 21, rank: 'ruler', culture: 'turkic', faith: 'sunni', colour: '#2f8f83' }]]) cell('hat', l, p, false);
// 6. A court: the same twenty people, today and with the wider set drawn from their names
const court = [
  ['Baldwin', 'm', 42, 'ruler', 'frankish', 'latin', '#c9a227'], ['Eustace', 'm', 38, 'noble', 'frankish', 'latin', '#c9a227'], ['Arnulf', 'm', 55, 'cleric', 'frankish', 'latin', '#c9a227'],
  ['Tancred', 'm', 24, 'noble', 'italian', 'latin', '#9e1f4a'], ['Roger', 'm', 30, 'noble', 'italian', 'latin', '#9e1f4a'], ['Adelaide', 'f', 26, 'noble', 'italian', 'latin', '#9e1f4a'],
  ['Alexios', 'm', 43, 'ruler', 'greek', 'orthodox', '#6a2c70'], ['Manuel', 'm', 33, 'noble', 'greek', 'orthodox', '#6a2c70'], ['Theodora', 'f', 29, 'noble', 'greek', 'orthodox', '#6a2c70'],
  ['Coloman', 'm', 30, 'ruler', 'magyar', 'latin', '#a8322e'], ['Bela', 'm', 22, 'noble', 'magyar', 'latin', '#a8322e'], ['Sigurd', 'm', 27, 'noble', 'norse', 'latin', '#7a3b2e'],
  ['Henry', 'm', 32, 'ruler', 'english', 'latin', '#b0302c'], ['Robert', 'm', 49, 'noble', 'english', 'latin', '#b0302c'], ['Hugh', 'm', 61, 'noble', 'frankish', 'latin', '#2e4a9e'],
  ['Ali', 'm', 37, 'ruler', 'berber', 'sunni', '#6f5a3a'], ['Badr', 'm', 52, 'noble', 'arab', 'shia', '#3f8a4f'], ['Sitt', 'f', 31, 'noble', 'arab', 'shia', '#3f8a4f'],
  ['Kilij', 'm', 21, 'ruler', 'turkic', 'sunni', '#2f8f83'], ['Mstislav', 'm', 44, 'noble', 'rus', 'orthodox', '#2e6a9e'],
];
for (const [name, sex, age, rank, culture, faith, colour] of court) {
  const p = { name, sex, age, rank, culture, faith, colour };
  cell('old', name, { ...p, v2: false }, false); cell('new', name, { ...p, v2: true }, true);
}
window.done = true;
</script>`;
const srv = createServer((q, r) => {
  if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page); }
  try { const body = readFileSync('.' + q.url); r.writeHead(200, { 'content-type': q.url.endsWith('.js') ? 'text/javascript' : 'text/plain' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(8733);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await pg.goto('http://localhost:8733/'); await pg.waitForFunction(() => window.done, null, { timeout: 15000 }).catch(() => errs.push('timeout'));
await pg.screenshot({ path: 'out/look/80-portraits.png', fullPage: true });
console.log(errs.length ? errs : 'no errors'); await b.close(); srv.close();
