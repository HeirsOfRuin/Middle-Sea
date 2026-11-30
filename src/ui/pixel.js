// Portraits in high-definition pixel art (docs/FRAME-art.md B, approved 2026-11-30: "high res
// pixle is good. Make sure they look good, not comedic or poor quality in any way").
//
// A portrait is drawn on a 72 x 90 grid and shown at a whole-number scale. Every part is a shape
// with depth (a head is a squashed sphere, a nose a ridge, a turban a stack of bands), lit from the
// upper left. Each material has a ramp of four tones; a pixel takes the tone its light falls in,
// dithered where two tones meet, as a pixel artist shades by hand. A dark outline, a shade of the
// material, closes each silhouette. Genes (small numbers, a few of them continuous) set the
// proportions, so a family shares its faces. Dress follows faith, culture, sex, age and rank, for
// 1100; other eras bring their own dress (FRAME-art: era packs).

const W = 72, H = 90;
const hash = (s) => [...String(s)].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 2166136261);
function rng(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((u) => clamp(Math.round(u), 0, 255).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, t) => toHex(hex(a).map((u, i) => u + (hex(b)[i] - u) * t));
/** Four tones from a base: light, base, shade, deep; shadows lean warm-to-cool like painted work. */
const ramp = (h, cool = '#3a3048') => [mixc(h, '#fff4e0', 0.28), h, mixc(h, cool, 0.32), mixc(h, cool, 0.58)];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
/** A light value (0 dark to 1 bright) into one of four tones, dithered between neighbours. */
const tone = (r, v, x, y) => {
  const f = clamp(v, 0, 0.999) * 3.5, i = Math.floor(f), t = f - i;
  // Flat bands, dithered only in a narrow seam where one tone gives way to the next.
  const up = t > 0.62 || (t > 0.38 && (t - 0.38) / 0.24 > (BAYER[y & 3][x & 3] + 0.5) / 16);
  return r[clamp(3 - (up ? i + 1 : i), 0, 3)];
};
const L = (() => { const v = [-0.55, -0.6, 0.58]; const n = Math.hypot(...v); return v.map((u) => u / n); })();
/** Light on a point of an ellipsoid (dx, dy in its radii). */
const lightAt = (dx, dy, soft = 1) => { const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)); return clamp(0.18 + 0.82 * (dx * L[0] + dy * L[1] + z * L[2]) * soft, 0, 1); };

const NORTH = ['frankish', 'german', 'english', 'norse', 'breton', 'celtic', 'west_slav', 'rus', 'magyar'];
const SOUTH = ['italian', 'occitan', 'iberian', 'greek', 'south_slav', 'armenian', 'georgian', 'andalusi'];
const region = (c) => (NORTH.includes(c) ? 'north' : SOUTH.includes(c) ? 'south' : ['berber', 'egyptian'].includes(c) ? 'africa' : 'east');
const SKIN = { north: ['#f0cfb5', '#e9c2a3', '#e0b392'], south: ['#ddb08b', '#d3a27b', '#c79570'], east: ['#d4a27b', '#c8946c', '#bb875f'], africa: ['#a8744d', '#966442', '#835537'] };
const HAIR = { north: ['#3d2b1f', '#5c3f26', '#83603a', '#b08950', '#8a4426', '#2a211b'], south: ['#2a1e17', '#3a2a1f', '#4b3424', '#1f1813'], east: ['#1e1712', '#2a1e17', '#3a2a1f'], africa: ['#191311', '#221a15'] };
const EYES = { north: ['#4a6a88', '#5a7a5a', '#6b4a2a', '#3e3328'], south: ['#4a3426', '#3e3328', '#5a4a2a'], east: ['#3a2a1e', '#2e241c'], africa: ['#2a1e16'] };

/** The looks a founder may choose on the creation screen, and how many of each a culture's
 *  people have (hair and eye colours differ by region). */
export const lookCounts = (culture) => { const r = region(culture); return { skin: SKIN[r].length, hair: HAIR[r].length, style: 4, beard: 4, eye: EYES[r].length }; };
/** Genes: proportions (continuous, 0 to 1) and colourings (indices), drawn from a seed. */
export function genesFrom(seed) {
  const r = rng(seed);
  return { width: r(), jaw: r(), eyes: r(), nose: r(), noseLen: r(), mouth: r(), brow: r(), skin: Math.floor(r() * 3), hair: Math.floor(r() * 6), eye: Math.floor(r() * 4), style: Math.floor(r() * 4), beard: Math.floor(r() * 4) };
}
/** A child's genes: each from one parent, a few new. */
export function inherit(seed, a, b) {
  const r = rng(seed), out = {};
  for (const k of Object.keys(a)) out[k] = r() < 0.08 ? genesFrom(seed + k)[k] : (r() < 0.5 ? a : b)[k];
  return out;
}

/** p: { sex, age, culture, faith, rank: 'ruler'|'noble'|'knight'|'cleric', colour, genes|seed } -> canvas. */
export function pixelPortrait(p, scale = 2) {
  const g = p.genes || genesFrom(p.seed || p.name || 'x');
  const reg = region(p.culture);
  const muslim = p.faith === 'sunni' || p.faith === 'shia', greek = p.culture === 'greek';
  const child = p.age < 14, adult = p.age >= 16, old = p.age >= 50, aged = p.age >= 63;
  const male = p.sex !== 'f';
  const px = Array.from({ length: H }, () => Array(W).fill(null));   // [colour, material]
  const set = (x, y, c, m) => { if (x >= 0 && x < W && y >= 0 && y < H && c) px[y][x] = [c, m]; };
  const each = (f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y); };

  // Ramps.
  const skinR = ramp(SKIN[reg][g.skin % SKIN[reg].length], '#6a3c3c');
  const hairBase = aged ? '#bcbab8' : old ? mixc(HAIR[reg][g.hair % HAIR[reg].length], '#b4b2b0', 0.5) : HAIR[reg][g.hair % HAIR[reg].length];
  const hairR = ramp(hairBase, '#1a1418');
  const robe = p.colour || '#6b5f55';
  const robeR = ramp(robe, '#1e1a2e');
  const goldR = ramp('#d4a93a', '#5a3a1a');
  const whiteR = ramp('#eee8da', '#6a6478');
  const mailR = ramp('#9a9ca2', '#2a2c36');
  const bgR = ramp(mixc(robe, '#efe6d2', 0.72), '#8a8070');

  // Proportions from the genes.
  const s = child ? 0.84 : 1;
  const cx = 36, cy = child ? 42 : 39;
  const rx = (16 + 2.4 * g.width) * s * (male ? 1 : 0.93), ry = (20 + 1.4 * g.jaw) * s;
  const jawK = 0.55 + 0.35 * g.jaw * (male ? 1 : 0.6);   // how square the jaw
  const shoulderY = Math.round(cy + ry + 7);

  // The background: the house colour, faded, darker at the edges.
  each((x, y) => { const d = Math.hypot((x - cx) / W, (y - cy) / H); set(x, y, bgR[d < 0.32 ? 0 : d < 0.52 ? 1 : 2], 'bg'); });

  // Shoulders and robe: a broad curved mass, lit from the left; a mantle and collar by rank.
  each((x, y) => {
    if (y < shoulderY) return;
    const half = 18 + (y - shoulderY) * 2.2;
    const dx = (x - cx) / (half + 6);
    if (Math.abs(x - cx) > half + 6) return;
    set(x, y, tone(robeR, lightAt(clamp(dx, -0.99, 0.99), -0.2, 0.9) + (y - shoulderY) * -0.006, x, y), 'robe');
  });
  // The neck, in shade under the jaw.
  each((x, y) => { if (y >= cy + ry - 8 && y < shoulderY + 2 && Math.abs(x - cx) <= 7 * s) set(x, y, tone(skinR, 0.5 - (x - cx) * 0.035 - (y < cy + ry + 2 ? 0.22 : 0), x, y), 'skin'); });
  // Collar trim.
  const trim = p.rank === 'ruler' || p.rank === 'noble' ? goldR : robeR;
  each((x, y) => { const cyl = shoulderY + 1 + Math.abs(x - cx) * 0.4; if (Math.abs(y - cyl) < 1.4 && Math.abs(x - cx) < 17) set(x, y, tone(trim, 0.78 - (x - cx) * 0.02, x, y), 'trim'); });
  if (greek && p.rank === 'ruler') each((x, y) => { if (y > shoulderY + 3 && Math.abs(x - cx) <= 5) set(x, y, (x * 3 + y * 2) % 7 === 0 ? '#2e4a7d' : (x + y) % 5 === 0 ? '#9e1f4a' : tone(goldR, 0.7 - (x - cx) * 0.05, x, y), 'trim'); });
  if (p.rank === 'knight') each((x, y) => { if ((Math.abs(x - cx) <= 1 && y > shoulderY + 6 && y < shoulderY + 22) || (Math.abs(y - (shoulderY + 11)) <= 1 && Math.abs(x - cx) < 7)) set(x, y, '#b0392c', 'trim'); });

  // The head: a squashed sphere, the jaw narrowing below the cheekbones.
  const headW = (y) => { const dy = (y - cy) / ry; return dy <= 0.12 ? rx * Math.sqrt(Math.max(0, 1 - dy * dy)) : rx * Math.sqrt(Math.max(0, 1 - dy * dy)) * (1 - (dy - 0.12) * (1 - jawK) * 1.1); };
  const inHead = (x, y) => Math.abs(x - cx) <= headW(y) && Math.abs(y - cy) <= ry;
  each((x, y) => { if (inHead(x, y)) { const dx = (x - cx) / (headW(y) + 1), dy = (y - cy) / ry; set(x, y, tone(skinR, lightAt(dx * 0.95, dy * 0.8), x, y), 'skin'); } });
  // Ears.
  for (const sx of [-1, 1]) each((x, y) => { if (((x - (cx + sx * (rx + 0.6))) / 2.3) ** 2 + ((y - (cy + 1.5)) / 4.6) ** 2 <= 1) set(x, y, tone(skinR, sx < 0 ? 0.55 : 0.28, x, y), 'skin'); });
  // Shading that makes a face: eye sockets, the side of the nose, under the cheekbone, under the lip.
  const ey = Math.round(cy - 1 + g.eyes * 1.4), ex = Math.round((6.2 + 1.6 * g.eyes) * s);
  const shadeAt = (x, y, k) => { if (px[y]?.[x]?.[1] === 'skin') set(x, y, mixc(px[y][x][0], skinR[3], k), 'skin'); };
  for (const sx of [-1, 1]) each((x, y) => { if (((x - (cx + sx * ex)) / 5) ** 2 + ((y - (ey - 0.6)) / 3) ** 2 <= 1) shadeAt(x, y, 0.16); });
  for (const sx of [-1, 1]) each((x, y) => { if (((x - (cx + sx * (rx * 0.6))) / 3.4) ** 2 + ((y - (cy + 8)) / 1.6) ** 2 <= 1) shadeAt(x, y, sx > 0 ? 0.26 : 0.1); });
  // A soft shadow under the chin falls on the neck.
  each((x, y) => { if (px[y]?.[x]?.[1] === 'skin' && !inHead(x, y) && y < cy + ry + 3 && Math.abs(x - cx) < 7) set(x, y, skinR[3], 'skin'); });

  // Eyes: lid line, white, iris with a catch-light; brows; lines with age.
  const iris = EYES[reg][g.eye % EYES[reg].length];
  for (const sx of [-1, 1]) {
    const x0 = cx + sx * ex;
    // Upper lid, a two-row eye (white, iris and pupil, a catch-light), a lower lid line.
    for (let k = -3; k <= 3; k++) set(x0 + k, ey - 1, Math.abs(k) === 3 ? skinR[2] : skinR[3], 'lid');
    for (let k = -2; k <= 2; k++) { set(x0 + k, ey, whiteR[Math.abs(k) === 2 ? 2 : 1], 'eye'); set(x0 + k, ey + 1, whiteR[2], 'eye'); }
    const ix = x0 + (sx < 0 ? 0 : 0);
    for (const [dx, dy] of [[-1, 0], [0, 0], [-1, 1], [0, 1]]) set(ix + dx, ey + dy, iris, 'eye');
    set(ix, ey + 1, mixc(iris, '#000000', 0.55), 'eye'); set(ix - 1, ey + 1, mixc(iris, '#000000', 0.4), 'eye');
    set(ix - 1, ey, mixc(iris, '#ffffff', 0.55), 'eye');
    for (let k = -2; k <= 2; k++) set(x0 + k, ey + 2, skinR[2], 'lid');
    const browY = ey - 4 - Math.round(g.brow * 1.5);
    const browCol = aged ? '#b5afa5' : mixc(hairR[3], hairR[2], 0.25);
    for (let k = -3; k <= 3; k++) set(x0 + k, browY + (k * sx > 1 ? 1 : 0), browCol, 'brow');
    if (male) for (let k = -2; k <= 2; k++) set(x0 + k, browY - 1 + (k * sx > 1 ? 1 : 0), mixc(browCol, skinR[1], g.brow > 0.5 ? 0.25 : 0.6), 'brow');
    if (old) { set(x0 + sx * 4, ey + 1, skinR[2], 'lid'); set(x0 + sx * 4, ey + 2, skinR[2], 'lid'); set(x0 + sx * 5, ey, skinR[2], 'lid'); set(x0 - 1, ey + 3, skinR[2], 'lid'); set(x0 + 1, ey + 3, skinR[2], 'lid'); }
  }
  // The nose: a ridge lit on the left, its far side in shade, nostrils dark.
  const nl = Math.round((6 + 3 * g.noseLen) * s), nw = 1 + Math.round(g.nose * 1.6);
  for (let k = 0; k <= nl; k++) { set(cx - 1, ey + k, skinR[0], 'skin'); set(cx + 1, ey + k, skinR[2], 'skin'); if (k > nl - 3) set(cx + 2, ey + k, skinR[2], 'skin'); }
  for (let k = -nw; k <= nw + 1; k++) set(cx + k, ey + nl + 1, k === -nw || k === nw + 1 ? skinR[3] : skinR[2], 'skin');
  set(cx - nw, ey + nl, skinR[3], 'skin'); set(cx + nw + 1, ey + nl, skinR[3], 'skin'); set(cx, ey + nl, skinR[0], 'skin');
  // The mouth: upper lip in shade, a dark line, the lower lip catching light.
  const my = ey + nl + Math.round(4.2 * s), mw = Math.round((3.5 + 2 * g.mouth) * s);
  const lip = mixc(skinR[1], '#a04a42', male ? 0.35 : 0.55);
  for (let k = -mw; k <= mw; k++) { set(cx + k, my - 1, mixc(lip, skinR[2], 0.4), 'lip'); set(cx + k, my, Math.abs(k) === mw ? skinR[3] : mixc(lip, '#3a1a18', 0.55), 'lip'); }
  for (let k = -mw + 1; k <= mw - 1; k++) set(cx + k, my + 1, mixc(lip, '#ffe8d8', k < 0 ? 0.25 : 0.05), 'lip');
  set(cx, my + 3, skinR[2], 'skin');
  if (aged) { for (const sx of [-1, 1]) { set(cx + sx * (mw + 2), my - 2, skinR[2], 'skin'); set(cx + sx * (mw + 2), my - 1, skinR[2], 'skin'); } }

  // Hair, by sex, age and style: behind and around the head, with strands.
  // Strands follow the curve of the head; a beard's fall straight down.
  const strand = (x, y, base, down = false) => tone(hairR, base + 0.12 * Math.sin(down ? x * 1.7 + y * 0.25 : Math.atan2(y - cy, x - cx) * 22 + Math.hypot(x - cx, y - cy) * 0.3), x, y);
  // The hairline: high at the brow, coming down at the temples to the ears; styles differ in how
  // far it sits back and how much volume stands above the skull.
  const hairline = (x) => { const u = (x - cx) / rx; return cy - ry * (0.64 - 0.05 * g.style) + ry * 0.36 * u * u; };
  const vol = [2, 2.8, 1.6, 3.4][g.style] + (male ? 0 : 1.2);
  const scalp = (x, y) => { const dx = (x - cx) / (rx + vol), dy = (y - (cy - 1)) / (ry + vol); return dx * dx + dy * dy <= 1 && y <= hairline(x) + (Math.abs(x - cx) > rx - 2 ? 3 : 0); };
  const unveiled = !(adult && !male);
  if (!male && unveiled) {
    // Long hair falls behind the shoulders, widening a little as it falls, tapering at the ends.
    each((x, y) => {
      if (inHead(x, y) && y > hairline(x)) return;
      // Hair falls behind the head and neck: never over the face, the neck, or the chest.
      const m = px[y][x]?.[1];
      if (m && m !== 'bg' && m !== 'robe' && m !== 'trim') return;
      if (y > cy + ry - 4 && Math.abs(x - cx) < 9 * s) return;
      const t = (y - (cy - ry)) / (2 * ry + 12);
      if (t < 0 || t > 1) return;
      const half = (rx + 3) * (0.92 + 0.18 * Math.sin(t * Math.PI * 0.9)) * (t > 0.85 ? 1 - (t - 0.85) * 2.5 : 1);
      if (Math.abs(x - cx) > half) return;
      set(x, y, strand(x, y, lightAt(clamp((x - cx) / (half + 2), -0.99, 0.99), clamp(t * 2 - 1, -0.99, 0.99)) - (inHead(x, y) ? 0 : 0.08), true), 'hair');
    });
  }
  each((x, y) => { if (scalp(x, y) && !(inHead(x, y) && y > hairline(x))) set(x, y, strand(x, y, lightAt(clamp((x - cx) / (rx + vol + 0.5), -0.99, 0.99), clamp((y - cy) / (ry + vol + 0.5), -0.99, 0.99))), 'hair'); });
  // Sideburns for men of short hair.
  if (male && adult) for (const sx of [-1, 1]) each((x, y) => { if (y >= cy - 5 && y <= cy + 2 && Math.abs(x - (cx + sx * (rx - 0.8))) < 1.3 && inHead(x, y)) set(x, y, strand(x, y, sx < 0 ? 0.55 : 0.3), 'hair'); });

  // A grown man's beard: none, close, full, long; fuller in the East and with age.
  const beard = male && adult ? (muslim || reg === 'east' || old ? Math.max(2, g.beard) : g.beard) : 0;
  if (beard) {
    const depth = [0, 3, 8, 14][beard];
    each((x, y) => {
      // The beard's top edge runs from the mouth's corners up the cheek to the sideburn, so the
      // cheeks stay bare above it; a close beard keeps lower on the cheek.
      const side = clamp((Math.abs(x - cx) - mw - 1) / Math.max(1, rx - mw - 1), 0, 1);
      const top = (my - 1) + ((beard > 1 ? cy + 2 : cy + ry * 0.4) - (my - 1)) * Math.pow(side, 0.85);
      const inJaw = inHead(x, y) && y >= top && !(y >= my - 1 && y <= my + 1 && Math.abs(x - cx) <= mw);
      const below = y > cy + ry - 3 && y <= cy + ry + depth - 2 && Math.abs(x - cx) <= headW(cy + ry * 0.75) * (1 - (y - (cy + ry - 3)) / (depth + 6));
      if (inJaw || below) set(x, y, strand(x, y, lightAt(clamp((x - cx) / (rx + 1), -0.99, 0.99), clamp((y - (cy + ry)) / (depth + 6), -0.99, 0.99)) * 0.9, true), 'beard');
    });
    if (beard >= 2) for (let k = -mw - 2; k <= mw + 2; k++) { set(cx + k, my - 1, strand(cx + k, my - 1, 0.45), 'beard'); if (Math.abs(k) > 1) set(cx + k, my - 2, strand(cx + k, my - 2, 0.4), 'beard'); }
  }

  // Headwear by faith, culture, sex and rank.
  if (!male && adult) {
    // A veil and wimple: cloth framing the face, falling to the shoulders, in soft folds.
    const veil = muslim ? ramp('#e3d9c4', '#5a5468') : whiteR;
    each((x, y) => {
      const dx = (x - cx) / (rx + 5), dy = (y - (cy - 1)) / (ry + 5);
      if (dx * dx + dy * dy > 1.12 || y > shoulderY + 6) return;
      const face = inHead(x, y) && (y - cy) / ry > -0.62 && Math.abs(x - cx) < headW(y) - 1.2 && y < cy + ry * 0.92;
      if (face) return;
      set(x, y, tone(veil, lightAt(clamp(dx, -0.99, 0.99), clamp(dy, -0.99, 0.99)) - (Math.sin(x * 0.9) > 0.85 ? 0.12 : 0), x, y), 'veil');
    });
  }
  if (male && muslim && adult) {
    // A turban: wrapped bands over the brow, each with its own light.
    each((x, y) => {
      const ty = cy - ry * 0.5;
      const dx = (x - cx) / (rx + 3.5), dy = (y - ty) / (ry * 0.72);
      if (dx * dx + dy * dy > 1 || y > ty + ry * 0.16) return;
      const band = Math.sin((y + (x - cx) * 0.45) * 1.15);
      set(x, y, tone(whiteR, lightAt(clamp(dx, -0.99, 0.99), clamp(dy, -0.99, 0.99)) - (band > 0.6 ? 0.2 : 0), x, y), 'turban');
    });
    if (p.rank === 'ruler') { set(cx, Math.round(cy - ry - 4), goldR[0], 'gem'); set(cx, Math.round(cy - ry - 3), '#2e7d6b', 'gem'); set(cx - 1, Math.round(cy - ry - 3), goldR[1], 'gem'); set(cx + 1, Math.round(cy - ry - 3), goldR[2], 'gem'); }
  }
  if (p.rank === 'knight' && male && !muslim) {
    // A mail coif framing the face.
    each((x, y) => {
      const dx = (x - cx) / (rx + 4), dy = (y - cy) / (ry + 4);
      if (dx * dx + dy * dy > 1.12 || y > shoulderY + 4) return;
      if (inHead(x, y) && (y - cy) / ry > -0.62 && Math.abs(x - cx) < headW(y) - 1.5) return;
      set(x, y, tone(mailR, lightAt(clamp(dx, -0.99, 0.99), clamp(dy, -0.99, 0.99)) - ((x + y) % 2 ? 0.08 : 0), x, y), 'mail');
    });
  }
  if (p.rank === 'ruler' && !(male && muslim)) {
    const y0 = Math.round(cy - ry * (male ? 0.84 : 0.98));
    if (greek) {
      // The stemma: a closed crown, jewelled, with pearls hanging at the temples.
      each((x, y) => { if (y >= y0 - 8 && y <= y0 && Math.abs(x - cx) <= rx - 0.5 - (y0 - y) * 0.75) set(x, y, (y === y0 - 3 && x % 3 === 0) ? '#2e4a7d' : (y === y0 - 1 && x % 3 === 1) ? '#9e1f4a' : tone(goldR, lightAt(clamp((x - cx) / rx, -0.99, 0.99), -0.3), x, y), 'crown'); });
      set(cx, y0 - 9, goldR[0], 'crown'); set(cx, y0 - 10, goldR[1], 'crown');
      for (const sx of [-1, 1]) for (let k = 1; k <= 8; k++) set(Math.round(cx + sx * (rx - 1)), y0 + k, k % 2 ? whiteR[0] : goldR[2], 'crown');
    } else {
      // An open crown: a jewelled band with fleurons.
      each((x, y) => { if (y >= y0 - 1 && y <= y0 + 1 && Math.abs(x - cx) <= rx + 0.5) set(x, y, tone(goldR, lightAt(clamp((x - cx) / (rx + 1), -0.99, 0.99), -0.2), x, y), 'crown'); });
      for (const k of [-9, -4.5, 0, 4.5, 9]) { const x = Math.round(cx + k); set(x, y0 - 2, goldR[1], 'crown'); set(x, y0 - 3, goldR[0], 'crown'); set(x - 1, y0 - 2, goldR[2], 'crown'); set(x + 1, y0 - 2, goldR[2], 'crown'); if (k === 0) set(x, y0 - 4, goldR[0], 'crown'); }
      set(cx, y0, '#9e1f4a', 'gem'); set(cx - 6, y0, '#2e4a7d', 'gem'); set(cx + 6, y0, '#2e4a7d', 'gem');
    }
  }

  // The outline: a deep shade of whatever it closes, on the silhouette against the background,
  // and a softer line where the face meets hair or cloth.
  const out = px.map((row) => row.map((c) => c && [...c]));
  const deep = (c) => mixc(c, '#160f14', 0.62);
  each((x, y) => {
    const c = px[y][x]; if (!c || c[1] === 'bg') return;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = px[y + dy]?.[x + dx];
      if (n && n[1] === 'bg') { out[y + dy][x + dx] = [deep(c[0]), 'line']; }
    }
  });
  // A frame: a thin double rule in gold.
  each((x, y) => { if (x === 0 || y === 0 || x === W - 1 || y === H - 1) out[y][x] = [goldR[2], 'frame']; else if (x === 1 || y === 1 || x === W - 2 || y === H - 2) out[y][x] = [goldR[0], 'frame']; });

  const c = document.createElement('canvas');
  c.width = W * scale; c.height = H * scale;
  c.className = 'pixel-portrait';
  const ctx = c.getContext('2d');
  each((x, y) => { ctx.fillStyle = out[y][x]?.[0] || bgR[1]; ctx.fillRect(x * scale, y * scale, scale, scale); });
  return c;
}
