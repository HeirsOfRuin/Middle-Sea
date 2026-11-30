// The contact sheet for the portrait styles on trial: the same people in each style.
//   node prototypes/portraits/sheet.mjs [styles, comma-separated] [scale] [out.png]
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = (await import('/opt/node22/lib/node_modules/playwright/index.js')).default;
const styles = (process.argv[2] || 'icon,turned,profile').split(',');
const scale = Number(process.argv[3] || 2), out = process.argv[4] || join(here, '../../out/look/portraits.png');
const page = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#EFE6D2;font:13px Georgia,serif;color:#2a2420;padding:14px}
h2{font-variant:small-caps;margin:8px 0 8px}p{margin:0 0 10px;max-width:760px;color:#5a4f45}.row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
.cell{text-align:center}.cell small{display:block;color:#6b5f55;line-height:1.2;margin-top:2px}canvas{image-rendering:pixelated;display:block}</style>
<div id="root"></div>
<script type="module">
const STYLES = ${JSON.stringify(styles)}, SCALE = ${scale};
const TITLE = { game: ['The game', 'The portraits as the game draws them (src/ui/pixel.js).'], icon: ['1. Icon', 'As the age painted itself: Romanesque and Byzantine manuscript faces. Long faces, almond eyes, the brow running into the nose, olive shadow under warm skin, locks of hair drawn as lines.'],
  turned: ['2. Turned', 'Three-quarter view, as in later portraits and Crusader Kings: real proportions, the head turned to the light, the far cheek in shade.'],
  profile: ['3. Profile', 'As on the coins and seals of the period: the head in profile on a roundel in the house colour.'] };
import { genesFrom, inherit } from './common.js';
const people = [
  { name:'Alexios', sex:'m', age:43, culture:'greek', faith:'orthodox', rank:'ruler', colour:'#6a2c70', label:'Emperor, Byzantium' },
  { name:'Roger', sex:'m', age:69, culture:'frankish', faith:'latin', rank:'ruler', colour:'#9e1f4a', label:'Count, Sicily, 69' },
  { name:'Kilij Arslan', sex:'m', age:21, culture:'turkic', faith:'sunni', rank:'ruler', colour:'#2f8f83', label:'Sultan, Rum' },
  { name:'Urraca', sex:'f', age:20, culture:'iberian', faith:'latin', rank:'ruler', colour:'#b0302c', label:'Queen, Castile' },
  { name:'Coloman', sex:'m', age:30, culture:'magyar', faith:'latin', rank:'ruler', colour:'#a8322e', label:'King, Hungary' },
  { name:'Zaynab', sex:'f', age:35, culture:'berber', faith:'sunni', rank:'noble', colour:'#6f5a3a', label:'Lady, Almoravids' },
  { name:'Hugh', sex:'m', age:30, culture:'frankish', faith:'latin', rank:'knight', colour:'#efe9dc', label:'Knight, the Hospital' },
  { name:'Odo', sex:'m', age:52, culture:'frankish', faith:'latin', rank:'cleric', colour:'#9e1f4a', label:'Bishop, Sicily' },
  { name:'Nikephoros', sex:'m', age:40, culture:'greek', faith:'orthodox', rank:'cleric', colour:'#6a2c70', label:'Priest, Byzantium' },
  { name:'Ibn Rushd', sex:'m', age:45, culture:'arab', faith:'sunni', rank:'cleric', colour:'#3f8a4f', label:'Qadi, Fatimids' },
  { name:'Tancred', sex:'m', age:26, culture:'frankish', faith:'latin', rank:'noble', colour:'#9e1f4a', label:'Lord, Sicily' },
  { name:'Anna', sex:'f', age:9, culture:'greek', faith:'orthodox', rank:'noble', colour:'#6a2c70', label:'A girl, 9' },
];
const dad = genesFrom('Alexios'), mum = genesFrom('Irene');
const fam = [
  { name:'Irene', sex:'f', age:34, rank:'ruler', genes:mum, label:'Irene, his wife' },
  { name:'John', sex:'m', age:30, rank:'noble', genes:inherit('John', dad, mum), label:'John, their son, grown' },
  { name:'Isaac', sex:'m', age:7, rank:'noble', genes:inherit('Isaac', dad, mum), label:'Isaac, 7' },
  { name:'Alexios', sex:'m', age:68, rank:'ruler', genes:dad, label:'Alexios at 68' },
].map((p) => ({ ...p, culture:'greek', faith:'orthodox', colour:'#6a2c70' }));
const root = document.getElementById('root');
for (const st of STYLES) {
  const mod = await import(st === 'game' ? '/src/ui/pixel.js' : './' + st + '.js');
  const draw = Object.values(mod).find((f) => typeof f === 'function' && f.name.endsWith('Portrait'));
  root.insertAdjacentHTML('beforeend', '<h2>' + TITLE[st][0] + '</h2><p>' + TITLE[st][1] + '</p>');
  const row = document.createElement('div'); row.className = 'row'; root.appendChild(row);
  const only = ${JSON.stringify(process.env.ONLY || "")}.split(",").filter(Boolean);
  for (const p of [...people, ...fam].filter((q) => !only.length || only.includes(q.label.split(",")[0]))) { const d = document.createElement('div'); d.className = 'cell'; d.appendChild(draw({ ...p, genes: p.genes || genesFrom(p.name) }, SCALE)); d.insertAdjacentHTML('beforeend', '<small>' + p.label + '</small>'); row.appendChild(d); }
}
window.done = true;
</script>`;
const srv = createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page); }
  try { const body = readFileSync(u.startsWith('/src/') ? join(here, '../..', u) : join(here, u)); r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(8732);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: Math.max(800, 6 * (80 * scale + 10) + 30), height: 900 }, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://localhost:8732/'); await p.waitForFunction(() => window.done, null, { timeout: 20000 }).catch(() => errs.push('timed out'));
await p.screenshot({ path: out, fullPage: true });
if (errs.length) console.log(errs.join('\n'));
await b.close(); srv.close();
