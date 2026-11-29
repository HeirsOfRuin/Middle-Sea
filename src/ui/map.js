// The map: one canvas, drawn from the generated tile grid (src/data/map.js) and the state's
// holders. Held mode only in Phase 1; the other modes come in Phase 2 (docs/DESIGN.md §5).
// It reads the state to colour provinces; it decides nothing.

import { MAP, MAP_IDS, MAP_ROWS } from '../data/map.js';

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
// Muted earth tints for other realms, from the realm's id, so no screen has to assign them.
const TINTS = ['#c9b48f', '#b9a37c', '#a9b08a', '#c4a48a', '#b4a99a', '#9fae9c', '#c8b79b', '#aaa088', '#bfae8e', '#a7a38f', '#c2aa95', '#b0b495'];
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const tint = (id) => TINTS[hash(id) % TINTS.length];

/** The province id at a tile, or null for sea and unclaimed land. */
export function provinceAt(col, row) {
  const ch = MAP_ROWS[row]?.[col];
  if (!ch || ch === '.' || ch === '#') return null;
  return MAP_IDS[ch.charCodeAt(0) - 0x100];
}

/** Draw the whole map into a canvas `width` css pixels wide. Returns the scale (px a tile). */
export function drawMap(canvas, state, width) {
  const scale = width / MAP.W, dpr = globalThis.devicePixelRatio || 1;
  canvas.width = Math.round(MAP.W * scale * dpr); canvas.height = Math.round(MAP.H * scale * dpr);
  canvas.style.width = `${MAP.W * scale}px`; canvas.style.height = `${MAP.H * scale}px`;
  const g = canvas.getContext('2d');
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  const sea = css('--sea'), wild = css('--wild'), mine = css('--vermilion'), ink = css('--ink');
  const owner = (pid) => state.prov[pid].owner;
  for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
    const ch = MAP_ROWS[r][c];
    let fill = sea;
    if (ch === '#') fill = wild;
    else if (ch !== '.') { const o = owner(MAP_IDS[ch.charCodeAt(0) - 0x100]); fill = o === state.player ? mine : tint(o); }
    g.fillStyle = fill; g.fillRect(c, r, 1.02, 1.02);
  }
  // Borders: faint between provinces, firm between realms.
  g.lineWidth = 1 / scale;
  for (let r = 0; r < MAP.H; r++) for (let c = 0; c < MAP.W; c++) {
    const a = provinceAt(c, r); if (!a) continue;
    for (const [dc, dr] of [[1, 0], [0, 1]]) {
      const b = provinceAt(c + dc, r + dr); if (!b || b === a) continue;
      g.strokeStyle = owner(a) === owner(b) ? 'rgba(42,36,32,.18)' : ink;
      g.beginPath();
      if (dc) { g.moveTo(c + 1, r); g.lineTo(c + 1, r + 1); } else { g.moveTo(c, r + 1); g.lineTo(c + 1, r + 1); }
      g.stroke();
    }
  }
  return scale;
}
