// Builds an era's map from Natural Earth (public domain).
//   node tools/build-map.mjs                  1100: src/data/map.js (downloads the GeoJSON into .map-cache/ once)
//   node tools/build-map.mjs --era=era1347    1347: src/data/map-era1347.js (its own provinces, same frame)
// Adapted from Imperator's tools/build-map.js.
//
// Output: a tile grid. Each tile is '.' (sea or lake), '#' (land no province claims), or one
// character for a province (char code 0x100 + its index in MAP_IDS). A land tile belongs to the
// nearest province seat ON THE SAME LANDMASS, within that seat's reach (SEATS below): without the
// landmass rule Ireland was Welsh and Corsica Sardinian. The grid is committed; the cache is not.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { PROVINCES as P1100 } from '../src/data/era1100.js';
import { E1347 } from '../src/data/era1347.js';

const ERA_ARG = (process.argv.find((a) => a.startsWith('--era=')) || '--era=era1100').slice(6);
const BY_ERA = { era1100: [P1100, 'map.js'], era1347: [E1347.PROVINCES, 'map-era1347.js'] };
if (!BY_ERA[ERA_ARG]) throw new Error(`no era ${ERA_ARG}`);
const [PROVINCES, OUT] = BY_ERA[ERA_ARG];
const KNOWN = new Set(Object.values(BY_ERA).flatMap(([ps]) => ps.map((p) => p[0])));

const CACHE = new URL('../.map-cache/', import.meta.url).pathname;
const SRC = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
mkdirSync(CACHE, { recursive: true });
function load(name) {
  const p = CACHE + name + '.geojson';
  if (!existsSync(p)) execSync(`curl -sS -o ${p} ${SRC}${name}.geojson`);
  return JSON.parse(readFileSync(p, 'utf8'));
}

// The frame: Iberia to Persia, Scandinavia to Upper Egypt.
export const FRAME = { lon0: -11, lon1: 56, lat0: 24, lat1: 66, dLon: 0.3, dLat: 0.22 };
const W = Math.round((FRAME.lon1 - FRAME.lon0) / FRAME.dLon), H = Math.round((FRAME.lat1 - FRAME.lat0) / FRAME.dLat);
// How far a province reaches (km) from its point in era1100.js. The default suits the settled
// heart of Europe, where every tile is near some province and the nearest one wins.
const REACH = 420;
const REACH_OF = { transylvania: 220, hamadan: 260, tbilisi: 260, kutaisi: 260 };
// Where a realm's hold was thin, a province is drawn as the places it held, not as a circle:
// each seat is [lat, lon, reach km], and land no seat reaches stays unclaimed. The author, on
// the first map (2026-11-29): "The Norwegian and Swedish provinces are ridiculous, huge states.
// It should be more realistic to the areas of control everywhere." A circle of 600 km drew
// Norway over the whole mountain spine and Lapland, Sweden over Norrland and Finland, Egypt
// over the Sahara, Basra over Arabia. JUDGEMENT: the seats are drawn from memory of where
// people lived and lords ruled c. 1100 (docs/HISTORY.md §3); they shape the drawing only. The
// rules link provinces by the distance between their points (geo.js), not by these tiles.
const SEATS = {
  // Scandinavia: the coasts and lowlands the kings held; the fells, Norrland and Finland unclaimed.
  // The second map (2026-12-05, docs/FRAME-map2.md) splits the three kingdoms by these seats.
  norway: [[63.4, 10.4, 150], [62.5, 8.0, 90]],
  bergen: [[60.4, 5.6, 140], [61.5, 6.0, 90], [59.3, 5.7, 80]],
  viken: [[59.6, 10.4, 150], [59.2, 9.6, 80]],
  halogaland: [[65.0, 12.2, 90], [65.8, 13.4, 70]],
  sweden: [[59.8, 17.4, 150], [57.6, 18.4, 55], [61.2, 16.8, 70]],
  gotaland: [[58.4, 13.4, 130], [58.4, 15.6, 110], [56.9, 14.8, 90]],
  denmark: [[55.6, 12.1, 110], [55.1, 14.9, 35]],
  jutland: [[56.2, 9.3, 160]],
  scania: [[55.7, 13.4, 110]],
  // Finland and the Baltic: the coasts and river valleys; the deep forest unclaimed.
  finland: [[60.45, 22.25, 170], [61.5, 23.8, 120]],
  karelia: [[61.7, 30.7, 170], [62.5, 33.5, 110]],
  orkney: [[59.0, -3.0, 60], [58.4, -3.4, 60]],
  moray: [[57.48, -4.22, 130], [57.8, -5.5, 90], [56.8, -5.2, 80]],
  // The Rus: the towns and their rivers; the northern forests paid tribute but were not held.
  novgorod: [[58.5, 31.3, 170], [60.0, 32.3, 110], [60.0, 37.8, 100]],
  pskov: [[57.8, 28.3, 110]],
  suzdal: [[57.2, 39.4, 150], [56.4, 40.4, 130], [57.6, 39.9, 90]],
  chernigov: [[51.5, 31.3, 300]],
  murom: [[54.6, 39.7, 130], [55.6, 42.0, 100]],
  volga_bulgaria: [[54.98, 49.06, 200], [55.8, 52.0, 110]],
  // The forest and hill peoples: thinly held, so each reaches far from a few seats.
  mordvinia: [[54.2, 45.2, 200]],
  bashkiria: [[54.0, 54.5, 260], [52.5, 55.5, 160]],
  zavolochye: [[61.5, 40.0, 230], [60.5, 44.5, 150]],
  dvina: [[63.8, 41.5, 230], [65.0, 44.0, 150]],
  perm: [[60.5, 51.5, 230], [62.5, 53.0, 150]],
  pechora: [[64.3, 52.5, 230]],
  sapmi: [[65.5, 23.0, 230], [65.5, 28.0, 150]],
  norrland: [[63.3, 17.5, 220], [64.5, 19.5, 150]],
  shaizar: [[35.27, 36.57, 60]],
  // The steppe: the hordes' grazing, Danube to Volga; one province of 907 tiles until 2026-12-05.
  cumania: [[47.0, 35.0, 250]],
  lukomorye: [[46.6, 32.0, 200]],
  wallachia: [[44.6, 26.0, 170], [45.2, 24.5, 120]],
  don_steppe: [[47.8, 40.0, 250]],
  volga_steppe: [[47.5, 45.5, 260]],
  alania: [[43.3, 44.0, 170], [44.0, 42.0, 120]],
  derbent: [[42.06, 48.3, 110]],
  shirvan: [[40.63, 48.64, 120]],
  ganja: [[40.68, 46.36, 110]],
  smolensk: [[54.8, 32.0, 230]],
  polotsk: [[55.5, 28.8, 190], [53.9, 27.6, 140]],
  // North Africa: the coasts, the Nile and the oases; the Sahara unclaimed.
  marrakesh: [[31.6, -8.0, 200]],
  sus: [[30.5, -8.9, 120]],
  sijilmasa: [[31.3, -4.3, 120]],
  fez: [[34.0, -5.0, 230]],
  tlemcen: [[34.9, -1.3, 220]],
  algiers: [[36.7, 3.1, 170]],
  bejaia: [[36.75, 5.1, 130]],
  constantine: [[36.4, 6.6, 170]],
  zab: [[35.6, 5.4, 90], [34.85, 5.73, 70]],
  mahdia: [[35.5, 11.0, 170]],
  tunis: [[36.8, 10.2, 120]],
  gabes: [[33.9, 10.1, 110]],
  fezzan: [[26.17, 14.5, 90], [25.9, 13.0, 60], [27.0, 14.4, 60]],
  tripolitania: [[32.9, 13.2, 170], [31.2, 16.6, 90], [30.1, 9.5, 60]],
  barqa: [[32.1, 20.1, 130], [32.8, 22.6, 110], [30.75, 20.2, 60]],
  alexandria: [[31.2, 29.9, 110], [31.4, 31.8, 70]],
  cairo: [[30.0, 31.2, 110], [29.3, 30.8, 60], [29.1, 31.1, 50]],
  qus: [[28.1, 30.75, 55], [27.2, 31.2, 55], [26.0, 32.7, 60], [24.1, 32.9, 45]],
  // Syria and the Jazira: the sown land; the desert unclaimed.
  jerusalem: [[31.8, 35.2, 80], [31.5, 35.1, 55]],
  ascalon: [[31.7, 34.6, 55], [31.5, 34.45, 40]],
  jaffa: [[32.1, 34.8, 50]],
  acre: [[32.9, 35.1, 50]],
  tyre: [[33.3, 35.2, 50]],
  tripoli: [[34.4, 35.8, 70]],
  antioch: [[36.2, 36.2, 110]],
  damascus: [[33.5, 36.3, 130], [32.5, 36.5, 70]],
  homs: [[34.7, 36.7, 110]],
  aleppo: [[36.2, 37.2, 150]],
  edessa: [[37.2, 38.8, 170]],
  mosul: [[36.3, 43.1, 190], [37.9, 40.2, 110]],
  // Iraq along its rivers; Persia in its plains and oases, the great deserts unclaimed.
  baghdad: [[33.3, 44.4, 160], [32.0, 44.4, 100], [32.2, 46.3, 100]],
  basra: [[30.5, 47.8, 120]],
  khuzestan: [[31.3, 48.7, 150]],
  isfahan: [[32.7, 51.7, 190], [34.0, 51.4, 100], [31.9, 54.4, 90]],
  fars: [[29.6, 52.5, 180]],
  tabaristan: [[36.5, 52.7, 120]],
  // Arabia: the oases and the coast; the interior unclaimed.
  medina: [[24.47, 39.61, 120], [25.5, 38.5, 80]],
  al_ahsa: [[25.38, 49.59, 110], [26.2, 50.4, 50]],
  rayy: [[35.6, 51.4, 190], [36.3, 50.0, 120], [36.8, 54.4, 130]],
  // The lower Danube: Byzantium held the south bank; the plain north of it was the steppe peoples'.
  paristrion: [[44.1, 27.3, 140], [43.3, 25.6, 120]],
  // Scotland: the Lowlands and the east coast; the Highlands and the Isles were not the king's.
  scotland: [[56.0, -3.5, 170], [57.2, -2.3, 110]],
  // 1347's own provinces (src/data/era1347.js ADDED). The towns and posts are small beside the
  // provinces round them, so each reaches only its own ground. Pera lies across the Golden Horn
  // from the City, closer than one tile: its seat is drawn a tile north so it shows (JUDGEMENT;
  // the rules use its true place).
  pera: [[41.25, 28.75, 14]],
  caffa: [[45.03, 35.38, 80]],
  ragusa: [[42.65, 18.09, 30]],
  gibraltar: [[36.19, -5.45, 25]],
  calais: [[50.95, 1.86, 35]],
  gallipoli: [[40.4, 26.6, 45]],
  moldavia: [[47.4, 26.3, 170], [46.6, 27.8, 120]],
  // The Rus towns: the forests beyond them stay unclaimed, as in 1100.
  moscow: [[55.75, 37.62, 150], [55.2, 36.4, 90]],
  nizhny_novgorod: [[56.33, 44.0, 140]],
};

function rings(geo) {
  const out = [];
  for (const f of geo.features) {
    const g = f.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) {
      let x0 = 180, x1 = -180, y0 = 90, y1 = -90;
      for (const [x, y] of poly[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < FRAME.lon0 || x0 > FRAME.lon1 || y1 < FRAME.lat0 || y0 > FRAME.lat1) continue;
      out.push({ poly, box: [x0, x1, y0, y1] });
    }
  }
  return out;
}
function inRing(x, y, r) {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inAny(x, y, rs) {
  for (const { poly, box } of rs) {
    if (x < box[0] || x > box[1] || y < box[2] || y > box[3]) continue;
    if (inRing(x, y, poly[0]) && !poly.slice(1).some((h) => inRing(x, y, h))) return true;
  }
  return false;
}
const km = (lon1, lat1, lon2, lat2) => {
  const dx = (lon2 - lon1) * Math.cos(((lat1 + lat2) / 2) * Math.PI / 180) * 111.3, dy = (lat2 - lat1) * 111.3;
  return Math.hypot(dx, dy);
};
const col = (lon) => Math.floor((lon - FRAME.lon0) / FRAME.dLon);
const row = (lat) => Math.floor((FRAME.lat1 - lat) / FRAME.dLat);

const landR = rings(load('ne_50m_land')), lakeR = rings(load('ne_50m_lakes'));
const land = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => {
  const lon = FRAME.lon0 + (c + 0.5) * FRAME.dLon, lat = FRAME.lat1 - (r + 0.5) * FRAME.dLat;
  return inAny(lon, lat, landR) && !inAny(lon, lat, lakeR);
}));

// Landmasses: flood fill over land tiles (8 neighbours).
const mass = Array.from({ length: H }, () => new Int32Array(W).fill(-1));
let masses = 0;
for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
  if (!land[r][c] || mass[r][c] >= 0) continue;
  const q = [[r, c]]; mass[r][c] = masses;
  while (q.length) {
    const [y, x] = q.pop();
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && yy < H && xx >= 0 && xx < W && land[yy][xx] && mass[yy][xx] < 0) { mass[yy][xx] = masses; q.push([yy, xx]); }
    }
  }
  masses++;
}
// Each capital's landmass: the mass of its own tile, or of the nearest land tile (a capital on a
// small island or a coast the grid misses).
function massAt(lat, lon) {
  const r0 = row(lat), c0 = col(lon);
  for (let d = 0; d < 6; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
    const y = r0 + dy, x = c0 + dx;
    if (y >= 0 && y < H && x >= 0 && x < W && land[y][x]) return mass[y][x];
  }
  return -1;
}
const ids = PROVINCES.map((p) => p[0]);
for (const id of Object.keys(SEATS)) if (!KNOWN.has(id)) throw new Error(`seats for no province: ${id}`);
const caps = PROVINCES.flatMap(([id, lat, lon], i) => (SEATS[id] || [[lat, lon, REACH_OF[id] || REACH]])
  .map(([la, lo, reach]) => ({ id, i, lat: la, lon: lo, mass: massAt(la, lo), reach })));
const lost = caps.filter((c) => c.mass < 0).map((c) => c.id);
if (lost.length) throw new Error(`capitals off the land: ${lost}`);

const rows = [], counts = {};
for (let r = 0; r < H; r++) {
  let line = '';
  const lat = FRAME.lat1 - (r + 0.5) * FRAME.dLat;
  for (let c = 0; c < W; c++) {
    if (!land[r][c]) { line += '.'; continue; }
    const lon = FRAME.lon0 + (c + 0.5) * FRAME.dLon;
    let best = -1, bd = Infinity;
    for (const p of caps) {
      if (p.mass !== mass[r][c]) continue;
      const d = km(lon, lat, p.lon, p.lat);
      // The nearest seat that reaches the tile: reach bounds a seat, it does not outweigh a neighbour.
      if (d <= p.reach && d < bd) { bd = d; best = p.i; }
    }
    if (best < 0) { line += '#'; continue; }
    line += String.fromCharCode(0x100 + best);
    counts[ids[best]] = (counts[ids[best]] || 0) + 1;
  }
  rows.push(line);
}
const missing = ids.filter((id) => !counts[id]);
if (missing.length) throw new Error(`provinces with no land: ${missing}`);

const out = `// GENERATED by tools/build-map.mjs from Natural Earth (public domain). Do not edit.
// '.' sea, '#' land no province claims, otherwise a province: char code 0x100 + index in MAP_IDS.
export const MAP = ${JSON.stringify({ ...FRAME, W, H })};
export const MAP_IDS = ${JSON.stringify(ids)};
export const MAP_ROWS = ${JSON.stringify(rows, null, 0).replace(/","/g, '",\n"')};
`;
writeFileSync(new URL('../src/data/' + OUT, import.meta.url), out);
console.log(`map ${W}x${H}, ${masses} landmasses, ${ids.length} provinces`);
console.log('smallest:', Object.entries(counts).sort((a, b) => a[1] - b[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', '));
console.log('largest:', Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(', '));
