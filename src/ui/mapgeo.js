// The map's shapes, traced once from the tile grid (src/data/map.js) so the map is drawn as a
// manuscript, not as squares. Every border between two different things (a province, the sea,
// land no one holds) is one chain of lattice points between two junctions; each chain is
// smoothed once, so the two provinces on either side of it share exactly the same line and no
// seam can open between them. A province's outline is its chains joined end to end.
//
// Display only: nothing here is read by the engine, and a tap is still answered from the grid.
//
//   chains   [{ pts: [[x, y], ...] in tiles, a, b }]  a lies to the left of the walk (see side)
//   loops    { label: [[[x, y], ...], ...] }        closed outlines, holes included (even-odd)
//   boxes    { label: [x0, y0, x1, y1] }
// A label is a province id, 'sea' or 'wild'.

const SEA = 'sea', WILD = 'wild';

export function traceMap(MAP, MAP_IDS, MAP_ROWS) {
  const W = MAP.W, H = MAP.H;
  const lab = (c, r) => {
    if (c < 0 || r < 0 || c >= W || r >= H) return SEA;
    const ch = MAP_ROWS[r][c];
    if (ch === '.') return SEA;
    if (ch === '#') return WILD;
    return MAP_IDS[ch.charCodeAt(0) - 0x100];
  };
  // Lattice edges. Vertical edge (x, y): from (x, y) to (x, y+1), between cells (x-1, y) and (x, y).
  // Horizontal edge (x, y): from (x, y) to (x+1, y), between cells (x, y-1) and (x, y).
  const VW = W + 1, HW = W;
  const vId = (x, y) => y * VW + x, hId = (x, y) => y * HW + x;
  const vB = new Uint8Array(VW * H), hB = new Uint8Array(HW * (H + 1));
  for (let y = 0; y < H; y++) for (let x = 0; x <= W; x++) if (lab(x - 1, y) !== lab(x, y)) vB[vId(x, y)] = 1;
  for (let y = 0; y <= H; y++) for (let x = 0; x < W; x++) if (lab(x, y - 1) !== lab(x, y)) hB[hId(x, y)] = 1;
  // The boundary edges at a lattice point, as [kind, id, other end].
  const at = (x, y) => {
    const out = [];
    if (y > 0 && vB[vId(x, y - 1)]) out.push(['v', vId(x, y - 1), [x, y - 1]]);
    if (y < H && vB[vId(x, y)]) out.push(['v', vId(x, y), [x, y + 1]]);
    if (x > 0 && hB[hId(x - 1, y)]) out.push(['h', hId(x - 1, y), [x - 1, y]]);
    if (x < W && hB[hId(x, y)]) out.push(['h', hId(x, y), [x + 1, y]]);
    return out;
  };
  // A lattice point where a chain may pass straight through: two edges, two things meeting.
  const through = (x, y) => {
    const e = at(x, y);
    if (e.length !== 2) return false;
    return new Set([lab(x - 1, y - 1), lab(x, y - 1), lab(x - 1, y), lab(x, y)]).size === 2;
  };
  const vSeen = new Uint8Array(vB.length), hSeen = new Uint8Array(hB.length);
  const seen = (k, id) => (k === 'v' ? vSeen[id] : hSeen[id]);
  const mark = (k, id) => { if (k === 'v') vSeen[id] = 1; else hSeen[id] = 1; };
  const walk = (from, to, k, id) => {
    // From the point `from` along edge (k, id) to `to`, on through every pass-through point.
    const pts = [from, to];
    mark(k, id);
    let cur = to;
    while (through(cur[0], cur[1])) {
      const next = at(cur[0], cur[1]).find((e) => !seen(e[0], e[1]));
      if (!next) break;   // back where the loop began
      mark(next[0], next[1]);
      pts.push(next[2]); cur = next[2];
    }
    return pts;
  };
  const chains = [];
  const startFrom = (k, id, p, q) => {
    if (seen(k, id)) return;
    let fwd = walk(p, q, k, id);
    const closed = fwd.length > 2 && fwd[0][0] === fwd[fwd.length - 1][0] && fwd[0][1] === fwd[fwd.length - 1][1];
    if (!closed && through(p[0], p[1])) {
      // Walk back from p too, and join the two halves.
      const back = at(p[0], p[1]).find((e) => !seen(e[0], e[1]));
      if (back) { const b = walk(p, back[2], back[0], back[1]); fwd = b.reverse().concat(fwd.slice(1)); }
    }
    const isClosed = fwd.length > 2 && fwd[0][0] === fwd[fwd.length - 1][0] && fwd[0][1] === fwd[fwd.length - 1][1];
    // Which thing lies to the left of the first step (y grows downward: left of (dx, dy) is (dy, -dx)).
    const [p0, p1] = fwd;
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    const a = lab(Math.floor(mx + dy * 0.5), Math.floor(my - dx * 0.5));
    const b = lab(Math.floor(mx - dy * 0.5), Math.floor(my + dx * 0.5));
    chains.push({ raw: fwd, a, b, closed: isClosed });
  };
  for (let y = 0; y < H; y++) for (let x = 0; x <= W; x++) if (vB[vId(x, y)]) startFrom('v', vId(x, y), [x, y], [x, y + 1]);
  for (let y = 0; y <= H; y++) for (let x = 0; x < W; x++) if (hB[hId(x, y)]) startFrom('h', hId(x, y), [x, y], [x + 1, y]);

  for (const ch of chains) {
    ch.pts = smooth(ch.raw, ch.closed);
    if (ch.a === SEA || ch.b === SEA) ch.pts = rough(ch.pts, ch.closed, ch.raw[0][0] * 131 + ch.raw[0][1] * 977);
  }

  // Each thing's outline: its chains, turned so it lies to the left, joined end to end.
  const key = (p) => p[0] * 4096 + p[1];
  const byLabel = {};
  for (const ch of chains) for (const [l, fwd] of [[ch.a, true], [ch.b, false]]) {
    if (l === SEA) continue;
    (byLabel[l] ||= []).push({ ch, fwd });
  }
  const loops = {}, boxes = {};
  for (const [l, list] of Object.entries(byLabel)) {
    const starts = new Map();
    for (const d of list) {
      if (d.ch.closed) continue;
      const s = key(d.fwd ? d.ch.raw[0] : d.ch.raw[d.ch.raw.length - 1]);
      if (!starts.has(s)) starts.set(s, []);
      starts.get(s).push(d);
    }
    const used = new Set(), out = [];
    for (const d of list) {
      if (used.has(d)) continue;
      used.add(d);
      const pts = d.fwd ? d.ch.pts.slice() : d.ch.pts.slice().reverse();
      if (!d.ch.closed) {
        const first = key(d.fwd ? d.ch.raw[0] : d.ch.raw[d.ch.raw.length - 1]);
        let end = key(d.fwd ? d.ch.raw[d.ch.raw.length - 1] : d.ch.raw[0]);
        let guard = 0;
        while (end !== first && guard++ < 100000) {
          const next = (starts.get(end) || []).find((n) => !used.has(n));
          if (!next) break;
          used.add(next);
          const np = next.fwd ? next.ch.pts : next.ch.pts.slice().reverse();
          for (let i = 1; i < np.length; i++) pts.push(np[i]);
          end = key(next.fwd ? next.ch.raw[next.ch.raw.length - 1] : next.ch.raw[0]);
        }
      }
      out.push(pts);
    }
    loops[l] = out;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const lp of out) for (const [x, y] of lp) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    boxes[l] = [x0, y0, x1, y1];
  }
  for (const ch of chains) delete ch.raw;
  return { chains, loops, boxes };
}

/** A chain of lattice points made into a curve: the stairs of the grid become slopes (each
 *  step's middle taken), then corners are cut twice (Chaikin). An open chain keeps its two ends,
 *  so it still meets the chains at its junctions. */
function smooth(raw, closed) {
  let p;
  if (closed) {
    p = [];
    for (let i = 0; i < raw.length - 1; i++) p.push([(raw[i][0] + raw[i + 1][0]) / 2, (raw[i][1] + raw[i + 1][1]) / 2]);
  } else {
    p = [raw[0]];
    for (let i = 0; i < raw.length - 1; i++) p.push([(raw[i][0] + raw[i + 1][0]) / 2, (raw[i][1] + raw[i + 1][1]) / 2]);
    p.push(raw[raw.length - 1]);
  }
  for (let it = 0; it < 2; it++) {
    const n = p.length, q = closed ? [] : [p[0]];
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = p[i], b = p[(i + 1) % n];
      q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    if (!closed) q.push(p[n - 1]);
    p = q;
  }
  if (closed) p.push(p[0]);
  return p;
}

/** A coast drawn by hand: each point moved a little along the line's normal by two slow waves,
 *  their phase from the chain's first point, so the same coast is drawn the same way every time.
 *  An open chain's ends stay where they are, so it still meets the chains at its junctions. */
function rough(p, closed, seed) {
  const n = p.length, out = p.map((q) => q.slice());
  const a = 0.09, ph1 = (seed % 997) * 0.37, ph2 = (seed % 613) * 0.71;
  for (let i = closed ? 0 : 1; i < (closed ? n - 1 : n - 1); i++) {
    const prev = p[i === 0 ? n - 2 : i - 1], next = p[i + 1];
    const dx = next[0] - prev[0], dy = next[1] - prev[1], len = Math.hypot(dx, dy) || 1;
    // Fade the waves out over the first and last points of an open chain.
    const edge = closed ? 1 : Math.min(1, i / 6, (n - 1 - i) / 6);
    const w = a * edge * (Math.sin(i * 0.9 + ph1) * 0.65 + Math.sin(i * 2.3 + ph2) * 0.35);
    out[i] = [p[i][0] - (dy / len) * w, p[i][1] + (dx / len) * w];
  }
  if (closed) out[n - 1] = out[0].slice();
  return out;
}
