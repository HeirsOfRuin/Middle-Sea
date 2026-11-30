// Shared by the three portrait styles on trial (docs/FRAME-art.md §8): the palette, light,
// tones and outline of the approved pixel art, so the samples differ only in how people are drawn.
export const W = 80, H = 100;
export const hash = (s) => [...String(s)].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 2166136261);
export function rng(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((u) => clamp(Math.round(u), 0, 255).toString(16).padStart(2, '0')).join('');
export const mixc = (a, b, t) => toHex(hex(a).map((u, i) => u + (hex(b)[i] - u) * t));
/** Four tones from a base: light, base, shade, deep. */
export const ramp = (h, cool = '#3a3048') => [mixc(h, '#fff4e0', 0.28), h, mixc(h, cool, 0.32), mixc(h, cool, 0.58)];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
/** Six tones, for skin and cloth that must model a form: two lights, base, three shades;
 *  the lights warm and the shades cool, as a painter mixes them. */
export const ramp6 = (h, cool = '#3a3048') => [mixc(h, '#fff6e6', 0.36), mixc(h, '#fff0dc', 0.17), h, mixc(h, cool, 0.2), mixc(h, cool, 0.38), mixc(h, cool, 0.56)];
/** A light value (0 dark to 1 bright) into one of a ramp's tones, dithered only in the seams. */
export const tone = (r, v, x, y) => {
  const n = r.length - 1, f = clamp(v, 0, 0.999) * (n + 0.5), i = Math.floor(f), t = f - i;
  const up = t > 0.62 || (t > 0.38 && (t - 0.38) / 0.24 > (BAYER[y & 3][x & 3] + 0.5) / 16);
  return r[clamp(n - (up ? i + 1 : i), 0, n)];
};
export const norm = (v) => { const n = Math.hypot(...v) || 1; return v.map((u) => u / n); };
export const LIGHT = norm([-0.55, -0.6, 0.58]);
export const lit = (n, soft = 1) => clamp(0.16 + 0.84 * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) * soft, 0, 1);

const NORTH = ['frankish', 'german', 'english', 'norse', 'breton', 'celtic', 'west_slav', 'rus', 'magyar'];
const SOUTH = ['italian', 'occitan', 'iberian', 'greek', 'south_slav', 'armenian', 'georgian', 'andalusi'];
export const region = (c) => (NORTH.includes(c) ? 'north' : SOUTH.includes(c) ? 'south' : ['berber', 'egyptian'].includes(c) ? 'africa' : 'east');
export const SKIN = { north: ['#f0cfb5', '#e9c2a3', '#e0b392'], south: ['#ddb08b', '#d3a27b', '#c79570'], east: ['#d4a27b', '#c8946c', '#bb875f'], africa: ['#a8744d', '#966442', '#835537'] };
export const HAIR = { north: ['#3d2b1f', '#5c3f26', '#83603a', '#b08950', '#8a4426', '#2a211b'], south: ['#2a1e17', '#3a2a1f', '#4b3424', '#1f1813'], east: ['#1e1712', '#2a1e17', '#3a2a1f'], africa: ['#191311', '#221a15'] };
export const EYES = { north: ['#4a6a88', '#5a7a5a', '#6b4a2a', '#3e3328'], south: ['#4a3426', '#3e3328', '#5a4a2a'], east: ['#3a2a1e', '#2e241c'], africa: ['#2a1e16'] };

/** Genes, as the game keeps them: proportions 0..1 and colour indices. */
export function genesFrom(seed) {
  const r = rng(seed);
  return { width: r(), jaw: r(), eyes: r(), nose: r(), noseLen: r(), mouth: r(), brow: r(), skin: Math.floor(r() * 3), hair: Math.floor(r() * 6), eye: Math.floor(r() * 4), style: Math.floor(r() * 4), beard: Math.floor(r() * 4) };
}
export function inherit(seed, a, b) { const r = rng(seed), out = {}; for (const k of Object.keys(a)) out[k] = r() < 0.08 ? genesFrom(seed + k)[k] : (r() < 0.5 ? a : b)[k]; return out; }

/** Who is drawn, read once: faith, culture, age and sex, and the colour ramps. */
export function sitter(p) {
  const g = p.genes || genesFrom(p.seed || p.name || 'x');
  const reg = region(p.culture);
  const f = { g, reg, muslim: p.faith === 'sunni' || p.faith === 'shia', greek: p.culture === 'greek', child: p.age < 14, adult: p.age >= 16, old: p.age >= 50, aged: p.age >= 63, male: p.sex !== 'f', rank: p.rank };
  const hairBase = f.aged ? '#bcbab8' : f.old ? mixc(HAIR[reg][g.hair % HAIR[reg].length], '#b4b2b0', 0.5) : HAIR[reg][g.hair % HAIR[reg].length];
  const robe = p.rank === 'cleric' ? '#33292e' : p.colour || '#6b5f55';   // a churchman wears the dark robe of his order
  f.skin = SKIN[reg][g.skin % SKIN[reg].length];
  f.hairBase = hairBase;
  f.iris = EYES[reg][g.eye % EYES[reg].length];
  f.robe = robe;
  f.R = {
    skin: ramp(f.skin, '#6a3c3c'), skin6: ramp6(f.skin, '#5a3848'), hair: ramp(hairBase, '#1a1418'), hair6: ramp6(hairBase, '#1a1418'), robe: ramp(robe, '#1e1a2e'), robe6: ramp6(robe, '#1e1a2e'), gold: ramp('#d4a93a', '#5a3a1a'),
    white: ramp('#eee8da', '#6a6478'), mail: ramp('#9a9ca2', '#2a2c36'), bg: ramp(mixc(robe, '#efe6d2', 0.72), '#8a8070'),
  };
  // Men of rank in the Greek church and of Islam wore beards in 1100; elsewhere a beard is the
  // genes' choice, and age grows one.
  const bearded = f.muslim || reg === 'east' || ['greek', 'armenian', 'georgian', 'rus'].includes(p.culture);
  f.beard = f.male && f.adult ? (bearded || f.old ? Math.max(2, g.beard) : g.beard) : 0;
  return f;
}

/** A grid of [colour, material] to paint into. */
export function sheet() {
  const px = Array.from({ length: H }, () => Array(W).fill(null));
  const set = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && c) px[y][x] = [c, m]; };
  const get = (x, y) => px[Math.round(y)]?.[Math.round(x)];
  const each = (f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y); };
  return { px, set, get, each };
}

/** The outline (a deep shade of what it closes, against the background), a gold double rule,
 *  and the canvas. `inner`: materials that take a soft line where they meet skin. */
export function finish(P, f, scale = 2, inner = ['hair', 'beard', 'veil', 'turban', 'crown', 'mail', 'robe']) {
  const { px, each } = P;
  const out = px.map((row) => row.map((c) => c && [...c]));
  const deep = (c) => mixc(c, '#160f14', 0.62);
  each((x, y) => {
    const c = px[y][x]; if (!c || c[1] === 'bg') return;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = px[y + dy]?.[x + dx];
      if (n && n[1] === 'bg') out[y + dy][x + dx] = [deep(c[0]), 'line'];
      else if (n && n[1] === 'skin' && inner.includes(c[1]) && out[y + dy][x + dx]?.[1] === 'skin') out[y + dy][x + dx] = [mixc(n[0], deep(c[0]), 0.45), 'skin'];
    }
  });
  each((x, y) => { if (x === 0 || y === 0 || x === W - 1 || y === H - 1) out[y][x] = [f.R.gold[2], 'frame']; else if (x === 1 || y === 1 || x === W - 2 || y === H - 2) out[y][x] = [f.R.gold[0], 'frame']; });
  const cv = document.createElement('canvas');
  cv.width = W * scale; cv.height = H * scale;
  const ctx = cv.getContext('2d');
  each((x, y) => { ctx.fillStyle = out[y][x]?.[0] || f.R.bg[1]; ctx.fillRect(x * scale, y * scale, scale, scale); });
  return cv;
}
