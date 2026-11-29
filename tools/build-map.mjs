// Builds the map (src/data/map.js) from Natural Earth (public domain).
//   node tools/build-map.mjs        downloads the GeoJSON into .map-cache/ once
// Adapted from Imperator's tools/build-map.js.
//
// Output: a tile grid. Each tile is '.' (sea or lake), '#' (land no province claims), or one
// character for a province (char code 0x100 + its index in MAP_IDS). A land tile belongs to the
// nearest province capital ON THE SAME LANDMASS, within that province's reach: without the
// landmass rule Ireland was Welsh and Corsica Sardinian. The grid is committed; the cache is not.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { PROVINCES } from '../src/data/era1100.js';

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
// How far a province reaches (km); the default suits a populated province, wide ones are listed.
const REACH = 420;
const REACH_OF = { cumania: 700, marrakesh: 520, qus: 360, rayy: 520, isfahan: 520, hamadan: 460, basra: 460, sweden: 600, norway: 600, suzdal: 560, novgorod: 560, polotsk: 480, scotland: 380, barqa: 520, tripolitania: 520, mosul: 460 };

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
const caps = PROVINCES.map(([id, lat, lon]) => ({ id, lat, lon, mass: massAt(lat, lon), reach: REACH_OF[id] || REACH }));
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
    caps.forEach((p, i) => {
      if (p.mass !== mass[r][c]) return;
      const d = km(lon, lat, p.lon, p.lat);
      if (d <= p.reach && d / p.reach < bd) { bd = d / p.reach; best = i; }
    });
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
writeFileSync(new URL('../src/data/map.js', import.meta.url), out);
console.log(`map ${W}x${H}, ${masses} landmasses, ${ids.length} provinces`);
console.log('smallest:', Object.entries(counts).sort((a, b) => a[1] - b[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', '));
console.log('largest:', Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(', '));
