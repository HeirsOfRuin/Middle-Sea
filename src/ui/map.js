// The map: the main screen. One canvas, drawn from the generated tile grid (src/data/map.js)
// and a colour for each province that the caller gives (the mode). It pans with a finger,
// zooms with two (or the wheel, or its buttons), and reports a tap as a province id.
// It decides nothing: what a colour or a marker means comes from view().

import { MAP, MAP_IDS, MAP_ROWS } from '../data/map.js';

const B = 4;   // pixels a tile in the base image
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** The province id at a tile, or null for sea and unclaimed land. */
export function provinceAt(col, row) {
  const ch = MAP_ROWS[row]?.[col];
  if (!ch || ch === '.' || ch === '#') return null;
  return MAP_IDS[ch.charCodeAt(0) - 0x100];
}

// Each province's tiles and middle, worked out once.
const TILES = {}, MID = {};
for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
  const id = provinceAt(c, r);
  if (id) (TILES[id] ||= []).push([c, r]);
}
for (const [id, ts] of Object.entries(TILES)) {
  const cx = ts.reduce((a, t) => a + t[0], 0) / ts.length, cy = ts.reduce((a, t) => a + t[1], 0) / ts.length;
  // The tile of the province nearest its middle, so a label never sits in the sea.
  let best = ts[0], d = Infinity;
  for (const t of ts) { const e = (t[0] - cx) ** 2 + (t[1] - cy) ** 2; if (e < d) { d = e; best = t; } }
  MID[id] = [best[0] + 0.5, best[1] + 0.5];
}
export const middleOf = (pid) => MID[pid];

/** A small map of the whole world for the chronicle: a tile a pixel, the realm's land in its
 *  colour, its vassals' in the same colour lighter, everyone else's land plain, the sea blue. The
 *  canvas carries the province ids in data-held and data-bound. */
export function drawThumb(canvas, colour) {
  const held = new Set((canvas.dataset.held || '').split(',').filter(Boolean)), bound = new Set((canvas.dataset.bound || '').split(',').filter(Boolean));
  canvas.width = MAP.W; canvas.height = MAP.H;
  const g = canvas.getContext('2d');
  const sea = css('--sea') || '#C9D3CF', land = css('--card') || '#F6F0E2', wild = css('--wild') || '#ECE6D8';
  g.fillStyle = sea; g.fillRect(0, 0, MAP.W, MAP.H);
  for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
    const ch = MAP_ROWS[r][c];
    if (ch === '.') continue;
    const id = provinceAt(c, r);
    g.fillStyle = id && held.has(id) ? colour : id && bound.has(id) ? colour + '88' : ch === '#' ? wild : land;
    g.fillRect(c, r, 1, 1);
  }
}

export class MapView {
  constructor(canvas, onTap) {
    this.canvas = canvas; this.onTap = onTap;
    this.base = document.createElement('canvas');
    this.base.width = MAP.W * B; this.base.height = MAP.H * B;
    this.k = 1; this.x = 0; this.y = 0;   // screen = tile * B * k + (x, y)
    this.pointers = new Map(); this.moved = 0;
    this.layer = { fills: {}, owner: {}, marks: [], labels: [], selected: null };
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
      this.draw();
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
  }
  size() {
    const w = this.canvas.parentElement.clientWidth || 360, h = this.canvas.parentElement.clientHeight || 480;
    const dpr = globalThis.devicePixelRatio || 1;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.w = w; this.h = h; this.dpr = dpr;
  }
  /** Fit the zoom bounds to the screen: never smaller than the whole map's width. */
  get kMin() { return Math.min(this.w / (MAP.W * B), this.h / (MAP.H * B)); }
  zoomAt(f, sx, sy, redraw = true) {
    const k = Math.max(this.kMin, Math.min(6, this.k * f));
    const f2 = k / this.k;
    this.x = sx - (sx - this.x) * f2; this.y = sy - (sy - this.y) * f2; this.k = k;
    if (redraw) this.draw();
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
    const g = this.base.getContext('2d');
    const sea = css('--sea'), wild = css('--wild'), ink = css('--ink');
    g.fillStyle = sea; g.fillRect(0, 0, this.base.width, this.base.height);
    for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
      const ch = MAP_ROWS[r][c];
      if (ch === '.') continue;
      g.fillStyle = ch === '#' ? wild : layer.fills[MAP_IDS[ch.charCodeAt(0) - 0x100]] || wild;
      g.fillRect(c * B, r * B, B, B);
      // Land no one holds is hatched, so it never reads as a realm.
      if (ch === '#' && (c + r) % 3 === 0) { g.fillStyle = 'rgba(42,36,32,.16)'; for (let k = 0; k < B; k++) g.fillRect(c * B + k, r * B + B - 1 - k, 1, 1); }
    }
    // Borders: faint between provinces, firm between realms.
    for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
      const a = provinceAt(c, r); if (!a) continue;
      for (const [dc, dr] of [[1, 0], [0, 1]]) {
        const b = provinceAt(c + dc, r + dr); if (!b || b === a) continue;
        const realm = layer.owner[a] !== layer.owner[b];
        // Your realm's edge is drawn heavier, so your land reads whatever its colour.
        const yours = realm && (layer.owner[a] === layer.mine || layer.owner[b] === layer.mine);
        g.fillStyle = realm ? ink : 'rgba(42,36,32,.22)';
        const t = yours ? 2 : realm ? 1 : 0.6;
        if (dc) g.fillRect((c + 1) * B - t / 2, r * B, t, B); else g.fillRect(c * B, (r + 1) * B - t / 2, B, t);
      }
    }
    this.draw();
  }
  draw() {
    const g = this.canvas.getContext('2d');
    // Keep the map on the screen.
    const mw = MAP.W * B * this.k, mh = MAP.H * B * this.k;
    this.x = Math.min(this.w * 0.5, Math.max(this.w * 0.5 - mw, this.x));
    this.y = Math.min(this.h * 0.5, Math.max(this.h * 0.5 - mh, this.y));
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = css('--sea'); g.fillRect(0, 0, this.w, this.h);
    g.imageSmoothingEnabled = this.k < 1;
    g.drawImage(this.base, this.x, this.y, mw, mh);
    const px = B * this.k;   // screen pixels a tile
    const at = (t) => [this.x + t[0] * px, this.y + t[1] * px];
    // The selected province, outlined.
    const sel = this.layer.selected;
    if (sel && TILES[sel]) {
      g.fillStyle = 'rgba(255,248,230,.35)';
      for (const [c, r] of TILES[sel]) g.fillRect(this.x + c * px, this.y + r * px, px + 0.5, px + 0.5);
      g.strokeStyle = css('--ink'); g.lineWidth = 2;
      for (const [c, r] of TILES[sel]) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (provinceAt(c + dc, r + dr) === sel) continue;
        const x0 = this.x + (c + (dc === 1 ? 1 : 0)) * px, y0 = this.y + (r + (dr === 1 ? 1 : 0)) * px;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (dc ? 0 : px), y0 + (dr ? 0 : px)); g.stroke();
      }
    }
    // Trade routes (the trade view): a line through the route's provinces, gold where you share
    // in it, dashed where it is cut.
    for (const rt of this.layer.routes || []) {
      const pts = rt.path.map((pid) => MID[pid]).filter(Boolean).map(at);
      if (pts.length < 2) continue;
      g.setLineDash(rt.cut ? [6, 5] : []);
      g.lineWidth = rt.mine ? 4 : 2.5; g.strokeStyle = rt.cut ? 'rgba(140,28,28,.7)' : rt.mine ? 'rgba(184,144,47,.95)' : 'rgba(46,74,125,.55)';
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    }
    g.setLineDash([]);
    // Markers: capitals, sieges, occupation, posts, war targets, contested influence.
    const sz = Math.max(4, Math.min(10, px * 1.2));
    for (const m of this.layer.marks) {
      if (!MID[m.pid]) continue;
      const [x, y] = at(MID[m.pid]);
      if (x < -20 || y < -20 || x > this.w + 20 || y > this.h + 20) continue;
      g.lineWidth = 1.5;
      if (m.kind === 'capital') { g.fillStyle = m.mine ? css('--vermilion') : css('--ink'); g.strokeStyle = css('--card'); g.beginPath(); g.arc(x, y, m.mine ? sz * 0.7 : sz * 0.45, 0, 7); g.fill(); g.stroke(); }
      // Close in, a capital wears its house's arms above it (src/ui/arms.js).
      if (m.kind === 'capital' && m.arms?.complete && m.arms.naturalWidth && px >= 7) { const w = Math.min(22, px * 1.6), h = w * 1.2; g.drawImage(m.arms, x - w / 2, y - sz * 0.6 - h, w, h); }
      if (m.kind === 'siege') { g.strokeStyle = css('--danger'); g.lineWidth = 3; g.beginPath(); g.arc(x, y, sz * 1.1, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.max(0.08, m.p)); g.stroke(); }
      if (m.kind === 'occupied') { g.strokeStyle = css('--danger'); g.lineWidth = 2; g.beginPath(); g.moveTo(x - sz, y - sz); g.lineTo(x + sz, y + sz); g.moveTo(x + sz, y - sz); g.lineTo(x - sz, y + sz); g.stroke(); }
      if (m.kind === 'post' || m.kind === 'hub') { g.fillStyle = m.kind === 'post' ? css('--gold') : 'rgba(184,144,47,.35)'; g.strokeStyle = css('--ink'); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - sz * 0.8); g.lineTo(x + sz * 0.8, y); g.lineTo(x, y + sz * 0.8); g.lineTo(x - sz * 0.8, y); g.closePath(); g.fill(); g.stroke(); }
      if (m.kind === 'target') { g.strokeStyle = css('--ink'); g.lineWidth = 2; g.beginPath(); g.arc(x, y, sz * 1.3, 0, 7); g.moveTo(x - sz * 1.8, y); g.lineTo(x + sz * 1.8, y); g.moveTo(x, y - sz * 1.8); g.lineTo(x, y + sz * 1.8); g.stroke(); }
      if (m.kind === 'contested') { g.strokeStyle = css('--danger'); g.lineWidth = 1.5; g.setLineDash([2, 2]); g.beginPath(); g.arc(x, y, sz * 0.9, 0, 7); g.stroke(); g.setLineDash([]); }
      if (m.kind === 'planned') { g.fillStyle = css('--lapis'); g.beginPath(); g.arc(x + sz, y - sz, sz * 0.55, 0, 7); g.fill(); }
    }
    // Roads: where your armies go this turn and after (dashed), the one being commanded bolder.
    for (const rd of this.layer.roads || []) {
      const pts = rd.path.map((pid) => MID[pid]).filter(Boolean).map(at);
      if (pts.length < 2) continue;
      g.setLineDash([5, 4]); g.lineWidth = rd.selected ? 3.5 : 2; g.strokeStyle = rd.selected ? css('--vermilion') : 'rgba(42,33,24,.55)';
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      const [ex, ey] = pts[pts.length - 1];
      g.setLineDash([]); g.beginPath(); g.arc(ex, ey, rd.selected ? 5 : 3.5, 0, 7); g.fillStyle = g.strokeStyle; g.fill();
    }
    g.setLineDash([]);
    // Armies: a banner in the house's colour with its men in thousands; several in one
    // province stand side by side. Yours larger; the one being commanded ringed.
    const byProv = {};
    for (const a of this.layer.armies || []) (byProv[a.pid] ||= []).push(a);
    for (const [pid, list] of Object.entries(byProv)) {
      if (!MID[pid]) continue;
      const [x0, y0] = at(MID[pid]);
      list.forEach((a, i) => {
        const w = a.mine ? 26 : 22, h = a.mine ? 17 : 15;
        const x = x0 - (list.length * (w + 3)) / 2 + i * (w + 3), y = y0 - h - sz - 2;
        if (x < -40 || y < -40 || x > this.w + 40 || y > this.h + 40) return;
        g.fillStyle = a.colour; g.strokeStyle = a.foe ? css('--danger') : css('--ink'); g.lineWidth = a.foe ? 2 : 1.2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w / 2, y + h + 5); g.lineTo(x, y + h); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h + 9); g.strokeStyle = css('--ink'); g.lineWidth = 1.5; g.stroke();
        if (a.selected) { g.strokeStyle = css('--vermilion'); g.lineWidth = 2.5; g.strokeRect(x - 3, y - 3, w + 6, h + 11); }
        g.font = `bold ${a.mine ? 11 : 10}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 2.5; g.strokeStyle = 'rgba(246,240,226,.9)'; g.strokeText(a.label, x + w / 2, y + h / 2 + 1);
        g.fillStyle = css('--ink'); g.fillText(a.label, x + w / 2, y + h / 2 + 1);
      });
    }
    // Labels: realms when the whole sea is in view, provinces when close.
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const near = px >= 9;
    const taken = [];   // labels already drawn: a label that would overlap one is left out
    for (const l of [...this.layer.labels].sort((a, b) => (b.weight || 0) - (a.weight || 0))) {
      if (l.big === near) continue;
      const [x, y] = at(l.at);
      if (x < -60 || y < -20 || x > this.w + 60 || y > this.h + 20) continue;
      g.font = `${l.big ? 'small-caps 600 ' : ''}${l.big ? Math.max(10, Math.min(15, px * 2.4)) : 11}px Georgia, serif`;
      const w = g.measureText(l.text).width + 6, h = l.big ? 16 : 14, ly = y + (l.big ? 0 : sz + 7);
      const box = [x - w / 2, ly - h / 2, x + w / 2, ly + h / 2];
      if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
      taken.push(box);
      g.lineWidth = 3; g.strokeStyle = 'rgba(246,240,226,.85)'; g.strokeText(l.text, x, y + (l.big ? 0 : sz + 7));
      g.fillStyle = css('--ink'); g.fillText(l.text, x, y + (l.big ? 0 : sz + 7));
    }
  }
}
