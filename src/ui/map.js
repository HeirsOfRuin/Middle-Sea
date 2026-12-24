// The map: the main screen, drawn as the page of a manuscript world map. One canvas. The
// shapes come from the tile grid (src/data/map.js), traced once into smooth outlines
// (mapgeo.js): coasts ringed by ripple lines, realm borders inked, province borders dotted,
// unclaimed land hatched, the sea washed. The caller gives a colour for each province (the
// mode). It pans with a finger, zooms with two (or the wheel, or its buttons), and reports a
// tap as a province id, read from the grid. It decides nothing: what a colour or a marker means
// comes from view().

import { MAP, MAP_IDS as IDS_1100, MAP_ROWS as ROWS_1100 } from '../data/map.js';
import * as M1347 from '../data/map-era1347.js';
import { ERA, onEra } from '../data/era.js';
import { traceMap } from './mapgeo.js';
import { stackArmies } from './stacks.js';

// Each era has its own grid on the same frame (tools/build-map.mjs --era). The one in use follows
// the era (src/data/era.js onEra); module-local bindings, so the phone's bundle sees the switch.
const GRIDS = { era1100: [IDS_1100, ROWS_1100], era1347: [M1347.MAP_IDS, M1347.MAP_ROWS] };
let MAP_IDS = IDS_1100, MAP_ROWS = ROWS_1100;

const B = 4;   // the unit of the view's numbers: screen = tile * B * k + (x, y)
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const FONT_BODY = '"EB Garamond", Georgia, serif', FONT_CAPS = '"IM Fell English SC", "EB Garamond", Georgia, serif';

/** The province id at a tile, or null for sea and unclaimed land. */
export function provinceAt(col, row) {
  const ch = MAP_ROWS[row]?.[col];
  if (!ch || ch === '.' || ch === '#') return null;
  return MAP_IDS[ch.charCodeAt(0) - 0x100];
}

// Each province's middle, worked out again when the era changes.
const MID = {};
let GEO = null;   // the outlines, traced lazily (the engine's tests import this file without a canvas)
onEra(() => {
  const grid = GRIDS[ERA.id] || GRIDS.era1100;
  if (grid[1] === MAP_ROWS && Object.keys(MID).length) return;
  [MAP_IDS, MAP_ROWS] = grid;
  GEO = null;
  const tiles = {};
  for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
    const id = provinceAt(c, r);
    if (id) (tiles[id] ||= []).push([c, r]);
  }
  for (const k of Object.keys(MID)) delete MID[k];
  for (const [id, ts] of Object.entries(tiles)) {
    const cx = ts.reduce((a, t) => a + t[0], 0) / ts.length, cy = ts.reduce((a, t) => a + t[1], 0) / ts.length;
    // The tile of the province nearest its middle, so a label never sits in the sea.
    let best = ts[0], d = Infinity;
    for (const t of ts) { const e = (t[0] - cx) ** 2 + (t[1] - cy) ** 2; if (e < d) { d = e; best = t; } }
    MID[id] = [best[0] + 0.5, best[1] + 0.5];
  }
});
export const middleOf = (pid) => MID[pid];

function geo() {
  if (GEO) return GEO;
  const t = traceMap(MAP, MAP_IDS, MAP_ROWS);
  const shape = {};
  for (const [l, loops] of Object.entries(t.loops)) shape[l] = toPath(loops);
  GEO = { ...t, shape };
  return GEO;
}
function toPath(loops) {
  const p = new Path2D();
  for (const lp of loops) { p.moveTo(lp[0][0], lp[0][1]); for (let i = 1; i < lp.length; i++) p.lineTo(lp[i][0], lp[i][1]); p.closePath(); }
  return p;
}
// One path of many chains. `step` thins it: the ripples, drawn as wide strokes, look the same
// from every fourth point and cost a fifth as much (measured on the phone smoke's browser).
function chainPath(chains, step = 1) {
  const p = new Path2D();
  for (const ch of chains) {
    const q = ch.pts, n = q.length - 1;
    p.moveTo(q[0][0], q[0][1]);
    for (let i = step; i < n; i += step) p.lineTo(q[i][0], q[i][1]);
    p.lineTo(q[n][0], q[n][1]);
  }
  return p;
}

// Textures, made once: the sea's small waves, the hatching of land no one holds, the grain of
// the page. Each is a tile drawn with a fixed seed, so the map looks the same every time.
// Made again when the page turns from day to night: their inks are the theme's.
let TEX = null;
function textures() {
  const key = css('--map-wave') + css('--map-grain');
  if (TEX?.key === key) return TEX;
  const wave = css('--map-wave'), ink = css('--map-ink'), dark = css('--map-grain'), glint = css('--map-glint');
  const tile = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; };
  let seed = 1234567;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const waves = tile(96, (g, n) => {
    g.strokeStyle = `rgba(${wave},.16)`; g.lineWidth = 1; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = rnd() * n, y = rnd() * n, w = 5 + rnd() * 5;
      for (const dx of [0, -n, n]) for (const dy of [0, -n, n]) {
        g.beginPath(); g.moveTo(x + dx - w, y + dy); g.quadraticCurveTo(x + dx - w / 2, y + dy - 2.2, x + dx, y + dy); g.quadraticCurveTo(x + dx + w / 2, y + dy - 2.2, x + dx + w, y + dy); g.stroke();
      }
    }
  });
  const hatch = tile(8, (g) => { g.strokeStyle = `rgba(${ink},.22)`; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, 9); g.lineTo(9, -1); g.moveTo(-1, 1); g.lineTo(1, -1); g.moveTo(7, 9); g.lineTo(9, 7); g.stroke(); });
  const grain = tile(128, (g, n) => {
    for (let i = 0; i < 1400; i++) { const a = rnd() * 0.07; g.fillStyle = rnd() < 0.5 ? `rgba(${dark},${a})` : `rgba(${glint},${a * 1.4})`; g.fillRect(Math.floor(rnd() * n), Math.floor(rnd() * n), 1 + (rnd() < 0.2 ? 1 : 0), 1); }
  });
  TEX = { key, waves, hatch, grain };
  return TEX;
}

/** A small map of the whole world for the chronicle: the realm's land in its colour, its
 *  vassals' in the same colour lighter, everyone else's land plain, the sea washed. The canvas
 *  carries the province ids in data-held and data-bound. */
export function drawThumb(canvas, colour) {
  const held = new Set((canvas.dataset.held || '').split(',').filter(Boolean)), bound = new Set((canvas.dataset.bound || '').split(',').filter(Boolean));
  const S = 2;
  canvas.width = MAP.W * S; canvas.height = MAP.H * S;
  const g = canvas.getContext('2d'), G = geo();
  g.fillStyle = css('--sea') || '#C9D3CF'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.setTransform(S, 0, 0, S, 0, 0);
  const land = css('--card') || '#F6F0E2', wild = css('--wild') || '#ECE6D8';
  for (const [l, p] of Object.entries(G.shape)) {
    g.fillStyle = held.has(l) ? colour : bound.has(l) ? colour + '88' : l === 'wild' ? wild : land;
    g.fill(p, 'evenodd');
  }
  g.strokeStyle = `rgba(${css('--map-ink')},.55)`; g.lineWidth = 0.5;
  g.stroke(chainPath(G.chains.filter((c) => c.a === 'sea' || c.b === 'sea')));
}

export class MapView {
  constructor(canvas, onTap) {
    this.canvas = canvas; this.onTap = onTap;
    this.k = 1; this.x = 0; this.y = 0;
    this.pointers = new Map(); this.moved = 0;
    this.layer = { fills: {}, owner: {}, marks: [], labels: [], selected: null };
    this.lines = null;
    const c = canvas;
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); this.pointers.set(e.pointerId, [e.clientX, e.clientY]); if (this.pointers.size === 1) this.moved = 0; });
    c.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const prev = this.pointers.get(e.pointerId);
      if (this.pointers.size === 1) {
        this.x += e.clientX - prev[0]; this.y += e.clientY - prev[1];
        this.moved += Math.abs(e.clientX - prev[0]) + Math.abs(e.clientY - prev[1]);
        this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
      } else if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        const before = Math.hypot(a[0] - b[0], a[1] - b[1]);
        this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
        const [a2, b2] = [...this.pointers.values()];
        const after = Math.hypot(a2[0] - b2[0], a2[1] - b2[1]);
        const r = c.getBoundingClientRect();
        this.zoomAt(after / Math.max(1, before), (a2[0] + b2[0]) / 2 - r.left, (a2[1] + b2[1]) / 2 - r.top, false);
        this.moved += 99;
      }
      this.request();
    });
    const up = (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const single = this.pointers.size === 1;
      this.pointers.delete(e.pointerId);
      if (single && this.moved < 8 && e.type === 'pointerup') {
        const r = c.getBoundingClientRect();
        const col = Math.floor((e.clientX - r.left - this.x) / (B * this.k)), row = Math.floor((e.clientY - r.top - this.y) / (B * this.k));
        this.onTap(provinceAt(col, row));
      }
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); const r = c.getBoundingClientRect(); this.zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    // The page's faces may arrive after the first drawing; the labels are drawn again in them.
    document.fonts?.ready?.then(() => this.request());
  }
  /** One drawing a frame, however many moves a finger makes. */
  request() {
    if (this.queued) return;
    this.queued = true;
    (globalThis.requestAnimationFrame || ((f) => setTimeout(f, 16)))(() => { this.queued = false; this.draw(); });
  }
  size() {
    const w = this.canvas.parentElement.clientWidth || 360, h = this.canvas.parentElement.clientHeight || 480;
    const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.w = w; this.h = h; this.dpr = dpr; this.base = null;
  }
  /** Fit the zoom bounds to the screen: never smaller than the whole map's width. */
  get kMin() { return Math.min(this.w / (MAP.W * B), this.h / (MAP.H * B)); }
  zoomAt(f, sx, sy, redraw = true) {
    const k = Math.max(this.kMin, Math.min(6, this.k * f));
    const f2 = k / this.k;
    this.x = sx - (sx - this.x) * f2; this.y = sy - (sy - this.y) * f2; this.k = k;
    if (redraw) this.request();
  }
  /** Centre the view on a tile at a zoom where about `span` tiles fit across the screen. */
  centre(tile, span = 60) {
    this.k = Math.max(this.kMin, this.w / (span * B));
    this.x = this.w / 2 - tile[0] * B * this.k; this.y = this.h / 2 - tile[1] * B * this.k;
  }
  /** layer: fills {pid: colour}, owner {pid: realm} for borders, marks [{pid, kind, ...}],
   *  labels [{at:[col,row], text, big}], selected pid. */
  paint(layer) {
    this.layer = layer;
    // Sort the borders once a turn: the coast, the edges between realms (yours apart), and the
    // edges between provinces of one realm.
    const G = geo(), own = (l) => (l === 'sea' ? 'sea' : l === 'wild' ? 'wild' : layer.owner[l]);
    const coast = [], realm = [], prov = [], mine = [];
    for (const ch of G.chains) {
      const oa = own(ch.a), ob = own(ch.b);
      if (oa === 'sea' || ob === 'sea') coast.push(ch);
      else if (oa === ob) prov.push(ch);
      else { realm.push(ch); if (oa === layer.mine || ob === layer.mine) mine.push(ch); }
    }
    this.lines = { ripple: chainPath(coast, 4), coast: chainPath(coast), realm: chainPath(realm), prov: chainPath(prov), mine: chainPath(mine) };
    this.base = null; this.draw();
  }
  /** The picture the frames place: the view's offset plus a margin, at the view's zoom. */
  drawBase() {
    const G = geo(), T = textures();
    const m = Math.round(0.3 * Math.max(this.w, this.h)), w = this.w + 2 * m, h = this.h + 2 * m;
    const dpr = Math.min(2, this.dpr), ox = this.x + m, oy = this.y + m, px = B * this.k;
    const c = this.baseCanvas || (this.baseCanvas = document.createElement('canvas'));
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d');
    const screen = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const world = () => g.setTransform(dpr * px, 0, 0, dpr * px, dpr * ox, dpr * oy);
    const sea = css('--sea'), wild = css('--wild'), wave = css('--map-wave'), ink = css('--map-ink');
    // The sea: a wash and small waves that move with the map.
    screen();
    g.fillStyle = sea; g.fillRect(0, 0, w, h);
    if (css('--map-waves') !== '0') {
      const wv = g.createPattern(T.waves, 'repeat');
      wv.setTransform?.(new DOMMatrix([1, 0, 0, 1, ox % 96, oy % 96]));
      g.fillStyle = wv; g.fillRect(0, 0, w, h);
    }
    // What is in the picture, in tiles, so shapes outside it are skipped.
    const v0 = -ox / px, v1 = -oy / px, v2 = (w - ox) / px, v3 = (h - oy) / px;
    const seen = (l) => { const b = G.boxes[l]; return b && b[2] >= v0 && b[0] <= v2 && b[3] >= v1 && b[1] <= v3; };
    world();
    g.lineJoin = 'round'; g.lineCap = 'round';
    // Ripples off every coast: three lines, farther apart as the map comes closer. Bevelled
    // joins: a round join on a stroke this wide is most of its cost.
    // A sea chart's sea (1347): rhumb lines and a compass rose, under the land.
    if (css('--map-rhumb') === '1') chart(g, px);
    if (this.lines && css('--map-ripple') !== '0') {
      const s = Math.max(0.7, Math.min(1.8, px / 6));
      g.lineJoin = 'bevel';
      for (const [off, a] of [[13, 0.10], [8, 0.16], [4, 0.24]]) {
        g.lineWidth = (2 * off * s) / px; g.strokeStyle = `rgba(${wave},${a})`; g.stroke(this.lines.ripple);
        g.lineWidth = (2 * off * s - 1.3) / px; g.strokeStyle = sea; g.stroke(this.lines.ripple);
      }
      g.lineJoin = 'round';
    }
    // The land: each province in its colour; a hair of the same colour around it closes the
    // seam the smoothing would leave between two fills.
    for (const [l, p] of Object.entries(G.shape)) {
      if (!seen(l)) continue;
      const fill = l === 'wild' ? wild : this.layer.fills[l] || wild;
      g.fillStyle = fill; g.fill(p, 'evenodd');
      g.lineWidth = 0.9 / px; g.strokeStyle = fill; g.stroke(p);
    }
    // Land no one holds is hatched, so it never reads as a realm.
    if (G.shape.wild && seen('wild')) {
      g.save(); g.clip(G.shape.wild, 'evenodd'); screen();
      const ht = g.createPattern(T.hatch, 'repeat'); ht.setTransform?.(new DOMMatrix([1, 0, 0, 1, ox % 8, oy % 8]));
      g.fillStyle = ht; g.fillRect(0, 0, w, h); g.restore();
    }
    // The page's grain over land and sea alike.
    screen();
    const gr = g.createPattern(T.grain, 'repeat'); gr.setTransform?.(new DOMMatrix([1, 0, 0, 1, ox % 128, oy % 128]));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Borders: dotted between provinces, inked between realms, the coast firm, yours in red.
    world();
    if (this.lines) {
      if (px >= 5) { g.setLineDash([1.2 / px, 3 / px]); g.lineWidth = 1 / px; g.strokeStyle = `rgba(${ink},.42)`; g.stroke(this.lines.prov); g.setLineDash([]); }
      g.lineWidth = Math.max(0.8, Math.min(1.6, px / 6)) / px; g.strokeStyle = `rgba(${ink},.62)`; g.stroke(this.lines.realm);
      g.lineWidth = Math.max(1, Math.min(1.8, px / 5)) / px; g.strokeStyle = `rgba(${ink},.85)`; g.stroke(this.lines.coast);
      g.lineWidth = Math.max(2, Math.min(3.2, px / 3)) / px; g.strokeStyle = css('--map-mine'); g.stroke(this.lines.mine);
    }
    return { canvas: c, k: this.k, ox, oy, w, h };
  }
  /** The map itself (sea, coasts, lands, borders) is costly to draw: some 40,000 points of
   *  outline, the ripples stroked wide. It is drawn once into a picture a margin larger than the
   *  screen, and a frame only places that picture: a finger's pan moves it, a pinch scales it
   *  until the fingers rest, and it is drawn afresh when the zoom settles, the pan runs past its
   *  margin, or the colours change. Before this, the first frame of the map took nine seconds in
   *  the phone smoke's browser and every move of a finger drew the whole map again. */
  draw() {
    const g = this.canvas.getContext('2d'), G = geo();
    // Keep the map on the screen.
    const mw = MAP.W * B * this.k, mh = MAP.H * B * this.k;
    this.x = Math.min(this.w * 0.5, Math.max(this.w * 0.5 - mw, this.x));
    this.y = Math.min(this.h * 0.5, Math.max(this.h * 0.5 - mh, this.y));
    const px = B * this.k, dpr = this.dpr;   // screen pixels a tile
    const screen = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const world = () => g.setTransform(dpr * px, 0, 0, dpr * px, dpr * this.x, dpr * this.y);
    const ink = css('--ink'), mink = css('--map-ink'), halo = css('--map-halo');
    let b = this.base;
    const f = b ? this.k / b.k : 1, dx = b ? this.x - b.ox * f : 0, dy = b ? this.y - b.oy * f : 0;
    const covers = b && f === 1 && dx <= 0 && dy <= 0 && dx + b.w >= this.w && dy + b.h >= this.h;
    if (!b || (f === 1 && !covers)) {
      b = this.base = this.drawBase();
      clearTimeout(this.settle);
    } else if (f !== 1) {
      clearTimeout(this.settle);
      this.settle = setTimeout(() => { this.base = null; this.request(); }, 160);
    }
    screen();
    if (b.k !== this.k) { g.fillStyle = css('--sea'); g.fillRect(0, 0, this.w, this.h); }
    const bf = this.k / b.k;
    g.drawImage(b.canvas, this.x - b.ox * bf, this.y - b.oy * bf, b.w * bf, b.h * bf);
    world();
    g.lineJoin = 'round'; g.lineCap = 'round';
    // The selected province, lit and outlined.
    const sel = this.layer.selected;
    if (sel && G.shape[sel]) {
      g.fillStyle = css('--map-lit'); g.fill(G.shape[sel], 'evenodd');
      g.lineWidth = 2.4 / px; g.strokeStyle = ink; g.stroke(G.shape[sel]);
    }
    screen();
    const at = (t) => [this.x + t[0] * px, this.y + t[1] * px];
    // Trade routes (the trade view): a line through the route's provinces, gold where you share
    // in it, dashed where it is cut.
    for (const rt of this.layer.routes || []) {
      const pts = rt.path.map((pid) => MID[pid]).filter(Boolean).map(at);
      if (pts.length < 2) continue;
      g.setLineDash(rt.cut ? [6, 5] : []);
      g.lineWidth = rt.mine ? 4 : 2.5; g.strokeStyle = css(rt.cut ? '--danger' : rt.mine ? '--gold' : '--lapis'); g.globalAlpha = rt.cut ? 0.7 : rt.mine ? 0.95 : 0.55;
      g.beginPath(); curve(g, pts); g.stroke(); g.globalAlpha = 1;
    }
    g.setLineDash([]);
    // Markers: capitals, sieges, occupation, posts, war targets, contested influence.
    const sz = Math.max(4, Math.min(10, px * 1.2));
    for (const m of this.layer.marks) {
      if (!MID[m.pid]) continue;
      const [x, y] = at(MID[m.pid]);
      if (x < -20 || y < -20 || x > this.w + 20 || y > this.h + 20) continue;
      g.lineWidth = 1.5;
      if (m.kind === 'capital') {
        // A tower's ring: a dot in a ring, yours in vermilion.
        const r = m.mine ? sz * 0.72 : sz * 0.5;
        g.fillStyle = css('--card'); g.strokeStyle = m.mine ? css('--vermilion') : ink; g.lineWidth = m.mine ? 2 : 1.3;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
        g.fillStyle = m.mine ? css('--vermilion') : ink; g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill();
      }
      // Close in, a capital wears its house's arms above it (src/ui/arms.js).
      if (m.kind === 'capital' && m.arms?.complete && m.arms.naturalWidth && px >= 7) { const w = Math.min(22, px * 1.6), h = w * 1.2; g.drawImage(m.arms, x - w / 2, y - sz * 0.6 - h, w, h); }
      if (m.kind === 'siege') { g.strokeStyle = css('--danger'); g.lineWidth = 3; g.beginPath(); g.arc(x, y, sz * 1.1, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.max(0.08, m.p)); g.stroke(); }
      if (m.kind === 'occupied') { g.strokeStyle = css('--danger'); g.lineWidth = 2; g.beginPath(); g.moveTo(x - sz, y - sz); g.lineTo(x + sz, y + sz); g.moveTo(x + sz, y - sz); g.lineTo(x - sz, y + sz); g.stroke(); }
      if (m.kind === 'post' || m.kind === 'hub') { g.fillStyle = m.kind === 'post' ? css('--gold') : 'rgba(184,144,47,.35)'; g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - sz * 0.8); g.lineTo(x + sz * 0.8, y); g.lineTo(x, y + sz * 0.8); g.lineTo(x - sz * 0.8, y); g.closePath(); g.fill(); g.stroke(); }
      if (m.kind === 'target') { g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, sz * 1.3, 0, 7); g.moveTo(x - sz * 1.8, y); g.lineTo(x + sz * 1.8, y); g.moveTo(x, y - sz * 1.8); g.lineTo(x, y + sz * 1.8); g.stroke(); }
      if (m.kind === 'contested') { g.strokeStyle = css('--danger'); g.lineWidth = 1.5; g.setLineDash([2, 2]); g.beginPath(); g.arc(x, y, sz * 0.9, 0, 7); g.stroke(); g.setLineDash([]); }
      if (m.kind === 'planned') { g.fillStyle = css('--lapis'); g.strokeStyle = css('--card'); g.lineWidth = 1.2; g.beginPath(); g.arc(x + sz, y - sz, sz * 0.55, 0, 7); g.fill(); g.stroke(); }
    }
    // Roads: where your armies go this turn and after (dashed), the one being commanded bolder.
    for (const rd of this.layer.roads || []) {
      const pts = rd.path.map((pid) => MID[pid]).filter(Boolean).map(at);
      if (pts.length < 2) continue;
      g.setLineDash([5, 4]); g.lineWidth = rd.selected ? 3.5 : 2; g.strokeStyle = rd.selected ? css('--vermilion') : `rgba(${mink},.55)`;
      g.beginPath(); curve(g, pts); g.stroke();
      const [ex, ey] = pts[pts.length - 1];
      g.setLineDash([]); g.beginPath(); g.arc(ex, ey, rd.selected ? 5 : 3.5, 0, 7); g.fillStyle = g.strokeStyle; g.fill();
    }
    g.setLineDash([]);
    // Armies: a pennon with its men in thousands, one a side in each province (src/ui/stacks.js),
    // with a second pennon behind it and a count where several armies stand together. Yours are
    // larger; the one being commanded is ringed.
    const byProv = {};
    for (const a of stackArmies(this.layer.armies || [], (pid) => (MID[pid] ? at(MID[pid]) : null))) (byProv[a.pid] ||= []).push(a);
    const pennon = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w / 2, y + h + 5); g.lineTo(x, y + h); g.closePath(); };
    // The provinces with yours last, so a neighbour's banner never covers your own.
    for (const [pid, list] of Object.entries(byProv).sort((p, q) => p[1].some((a) => a.mine) - q[1].some((a) => a.mine))) {
      if (!MID[pid]) continue;
      const [x0, y0] = at(MID[pid]);
      const wide = list.map((a) => (a.mine ? 26 : 22) + (a.count > 1 ? 9 : 3)), all = wide.reduce((n, u) => n + u, 0);
      list.forEach((a, i) => {
        const w = a.mine ? 26 : 22, h = a.mine ? 17 : 15;
        const x = x0 - all / 2 + wide.slice(0, i).reduce((n, u) => n + u, 0), y = y0 - h - sz - 2;
        if (x < -40 || y < -40 || x > this.w + 40 || y > this.h + 40) return;
        const label = a.men < 0.95 ? '<1' : Math.round(a.men);   // a few hundred men read as 0
        g.save(); g.shadowColor = `rgba(${css('--umbra')},.35)`; g.shadowBlur = 3; g.shadowOffsetY = 1;
        g.fillStyle = a.colour; g.strokeStyle = a.foe ? css('--danger') : ink; g.lineWidth = a.foe ? 2 : 1.2;
        if (a.count > 1) { pennon(x + 4, y - 3, w, h); g.fill(); g.stroke(); }
        pennon(x, y, w, h); g.fill(); g.restore(); g.stroke();
        g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x, y + h + 9); g.strokeStyle = ink; g.lineWidth = 1.5; g.stroke();
        if (a.selected) { g.strokeStyle = css('--vermilion'); g.lineWidth = 2.5; g.strokeRect(x - 3, y - 3, w + 6, h + 11); }
        g.font = `600 ${a.mine ? 12 : 11}px ${FONT_BODY}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        // A free company's pennon is dark: its number in the ground's colour, without a halo.
        if (!a.company) { g.lineWidth = 2.5; g.strokeStyle = `rgba(${halo},.9)`; g.strokeText(label, x + w / 2, y + h / 2 + 1); }
        g.fillStyle = a.company ? css('--card') : ink; g.fillText(label, x + w / 2, y + h / 2 + 1);
        if (a.count > 1) {
          const cx = x + w + 4, cy = y - 4;
          g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fillStyle = css('--card'); g.fill(); g.strokeStyle = a.foe ? css('--danger') : ink; g.lineWidth = 1; g.stroke();
          g.font = `600 10px ${FONT_BODY}`; g.fillStyle = css('--ink'); g.fillText(a.count, cx, cy + 0.5);
        }
      });
    }
    // Labels: realms in spaced capitals when the whole sea is in view, provinces in italic when
    // close. A label that would overlap one already drawn is left out.
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const near = px >= 9;
    const taken = [];
    for (const l of [...this.layer.labels].sort((a, b) => (b.weight || 0) - (a.weight || 0))) {
      // A sea's name, lettered wide in a faded ink at any distance, as on the maps of the age.
      if (l.sea) {
        const [x, y] = at(l.at), size = Math.max(13, Math.min(20, px * 4));
        g.font = `italic ${size}px ${FONT_BODY}`;
        if ('letterSpacing' in g) g.letterSpacing = `${(size * 0.2).toFixed(1)}px`;
        g.fillStyle = css('--map-sea-name'); g.fillText(l.text, x, y);
        continue;
      }
      if (l.big === near) continue;
      const [x, y] = at(l.at);
      if (x < -60 || y < -20 || x > this.w + 60 || y > this.h + 20) continue;
      const size = l.big ? Math.max(11, Math.min(17, px * 2.6)) : 12.5;
      g.font = l.big ? `${size}px ${FONT_CAPS}` : `italic ${size}px ${FONT_BODY}`;
      if ('letterSpacing' in g) g.letterSpacing = l.big ? `${(size * 0.12).toFixed(1)}px` : '0px';
      const ly = y + (l.big ? 0 : sz + 8);
      const w = g.measureText(l.text).width + 6, h = l.big ? size + 4 : 15;
      const box = [x - w / 2, ly - h / 2, x + w / 2, ly + h / 2];
      if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
      taken.push(box);
      g.lineWidth = 3.2; g.strokeStyle = `rgba(${halo},.88)`; g.strokeText(l.text, x, ly);
      g.fillStyle = l.big ? `rgba(${mink},.88)` : ink; g.fillText(l.text, x, ly);
    }
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
}

// The rhumb lines of a portolan chart: a wind-rose of 32 winds at the middle of the sea and at
// sixteen points on a circle round it, each wind a line run out across the chart; the eight
// winds in black, the half-winds in green, the quarter-winds in red, as the chart-makers inked
// them. In tiles; drawn into the base picture, so once a zoom. Nothing is measured from it.
const ROSE = { lon: 17, lat: 38.5, r: 62 }, COMPASS = { lon: -5.2, lat: 45.7, r: 7 };
const tileOf = (lon, lat) => [(lon - MAP.lon0) / MAP.dLon, (MAP.lat1 - lat) / MAP.dLat];
function chart(g, px) {
  const [cx, cy] = tileOf(ROSE.lon, ROSE.lat), nodes = [[cx, cy]];
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; nodes.push([cx + ROSE.r * Math.cos(a), cy + ROSE.r * Math.sin(a)]); }
  const a0 = Number(css('--rhumb-a')) || 0.2, far = 2 * Math.max(MAP.W, MAP.H);
  const kinds = [['--rhumb-wind', (k) => k % 4 === 0, 1.3], ['--rhumb-half', (k) => k % 4 === 2, 1], ['--rhumb-quarter', (k) => k % 2 === 1, 0.85]];
  for (const [tok, take, wgt] of kinds) {
    const p = new Path2D();
    for (const [x, y] of nodes) for (let k = 0; k < 32; k++) {
      if (!take(k)) continue;
      const a = (k * Math.PI) / 16;
      p.moveTo(x, y); p.lineTo(x + far * Math.cos(a), y + far * Math.sin(a));
    }
    g.lineWidth = (0.7 * wgt) / px; g.strokeStyle = `rgba(${css(tok)},${a0})`; g.stroke(p);
  }
  // The compass rose in the Bay of Biscay: eight points, the four winds long, north in red.
  const [rx, ry] = tileOf(COMPASS.lon, COMPASS.lat), R = COMPASS.r, ink = css('--map-ink');
  g.lineWidth = 0.8 / px; g.strokeStyle = `rgba(${ink},.55)`;
  g.beginPath(); g.arc(rx, ry, R * 0.62, 0, 7); g.stroke();
  g.beginPath(); g.arc(rx, ry, R * 0.68, 0, 7); g.stroke();
  for (let k = 7; k >= 0; k--) {
    const a = (k * Math.PI) / 4 - Math.PI / 2, long = k % 2 === 0, len = long ? R : R * 0.6, half = long ? R * 0.17 : R * 0.12;
    const tip = [rx + len * Math.cos(a), ry + len * Math.sin(a)];
    const l = [rx + half * Math.cos(a - Math.PI / 2), ry + half * Math.sin(a - Math.PI / 2)], r = [rx + half * Math.cos(a + Math.PI / 2), ry + half * Math.sin(a + Math.PI / 2)];
    const tint = k === 0 ? css('--map-mine') : css('--gold');
    g.fillStyle = tint; g.beginPath(); g.moveTo(rx, ry); g.lineTo(...l); g.lineTo(...tip); g.closePath(); g.fill();
    g.fillStyle = `rgba(${ink},.8)`; g.beginPath(); g.moveTo(rx, ry); g.lineTo(...r); g.lineTo(...tip); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(...l); g.lineTo(...tip); g.lineTo(...r); g.closePath(); g.stroke();
  }
  g.fillStyle = css('--card'); g.beginPath(); g.arc(rx, ry, R * 0.08, 0, 7); g.fill(); g.stroke();
}

/** A line through points, its corners eased: a road on a map, not a ruler's line. */
function curve(g, pts) {
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const e = pts[pts.length - 1]; g.lineTo(e[0], e[1]);
}
