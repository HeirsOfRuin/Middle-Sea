// A STYLE SAMPLE for docs/FRAME-art.md option B: a portrait as a stack of parts drawn on a
// pixel grid (64 x 80), shaded from the upper left, outlined, and shown at a whole-number
// scale so every pixel is crisp. Parts are chosen by "genes" (a few small numbers), so a
// family can share a nose or a jaw. Not yet the game's portraits: it waits for the author to
// choose a style (FRAME-art.md §5.1).

const W = 64, H = 80;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((u) => Math.max(0, Math.min(255, Math.round(u))).toString(16).padStart(2, '0')).join('');
const shade = (h, k) => toHex(hex(h).map((u) => (k < 0 ? u * (1 + k) : u + (255 - u) * k)));
const tones = (h) => ({ hi: shade(h, 0.22), base: h, lo: shade(h, -0.22), deep: shade(h, -0.42) });
const hash = (s) => [...String(s)].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 2166136261);
function rng(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }

const SKIN = { north: ['#efcfb4', '#e8c3a4', '#e2b896'], south: ['#ddb08a', '#d4a47e', '#c99872'], east: ['#cf9f78', '#c4916a', '#b8855f'], africa: ['#a8744b', '#986842', '#865a38'] };
const HAIR = { north: ['#3b2a1e', '#5e4128', '#8a6239', '#b48d52', '#8f4524'], south: ['#2a1d15', '#3b2a1e', '#4a3322'], east: ['#1f1712', '#2a1d15', '#3b2a1e'], africa: ['#191310', '#231a14'] };
const NORTH = ['frankish', 'german', 'english', 'norse', 'breton', 'celtic', 'west_slav', 'rus', 'magyar'];
const SOUTH = ['italian', 'occitan', 'iberian', 'greek', 'south_slav', 'armenian', 'georgian', 'andalusi'];
const region = (c) => (NORTH.includes(c) ? 'north' : SOUTH.includes(c) ? 'south' : ['berber', 'egyptian'].includes(c) ? 'africa' : 'east');

/** genes: { head 0-3, jaw 0-2, eyes 0-3, nose 0-3, mouth 0-2, skin 0-2, hair 0-4 }, drawn from a seed. */
export function genesFrom(seed) {
  const r = rng(seed);
  const n = (k) => Math.floor(r() * k);
  return { head: n(4), jaw: n(3), eyes: n(4), nose: n(4), mouth: n(3), skin: n(3), hair: n(5), style: n(4), beard: n(4) };
}

/** p: { sex, age, culture, faith, rank: 'ruler'|'noble'|'cleric'|'knight', colour, genes } -> canvas. */
export function pixelPortrait(p, scale = 2) {
  const g = p.genes || genesFrom(p.seed || p.name || 'x');
  const reg = region(p.culture), muslim = p.faith === 'sunni' || p.faith === 'shia', greek = p.culture === 'greek';
  const child = p.age < 14, adult = p.age >= 16, old = p.age >= 50, aged = p.age >= 62;
  const buf = Array.from({ length: H }, () => Array(W).fill(null));
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && c) buf[y][x] = c; };
  const fill = (test, colour) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test(x, y)) put(x, y, colour(x, y)); };
  const lit = (t, x, y, cx, cy, rx, ry) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return dx + dy * 0.6 < -0.55 ? t.hi : dx > 0.42 || dy > 0.7 ? t.lo : t.base; };

  // Background: the house colour, faded toward vellum, under a round arch.
  const bg = tones(shade(p.colour || '#8a7f70', 0.55));
  fill((x, y) => true, (x, y) => (y < 4 || x < 2 || x > W - 3 ? bg.lo : (x + y) % 7 === 0 ? bg.hi : bg.base));

  const skin = tones(SKIN[reg][g.skin % 3]);
  const hair = tones(aged ? '#d9d3c7' : old ? shade(HAIR[reg][g.hair % HAIR[reg].length], 0.35) : HAIR[reg][g.hair % HAIR[reg].length]);
  const cloth = tones(p.colour || '#6b5f55');
  const gold = tones('#c9a227'), white = tones('#efe9dc'), ink = '#241d18';

  const s = child ? 0.82 : 1;
  const cx = 32, cy = child ? 37 : 34, rx = [12, 12.5, 13, 11.5][g.head] * s, ry = [14.5, 15, 15.5, 14.5][g.head] * s;
  const U = s * 1.35;   // feature scale against the 48-wide sketch

  // Clothes: shoulders and robe, with trim at the neck.
  const top = Math.round(cy + ry + 5);
  fill((x, y) => y >= top && Math.abs(x - cx) <= 11 + (y - top) * 2.2, (x, y) => lit(cloth, x, y, cx, top + 10, 24, 12));
  fill((x, y) => y >= top && y <= top + 1 && Math.abs(x - cx) <= 12 + (y - top) * 2.2, () => (p.rank === 'ruler' || p.rank === 'noble' ? gold.base : cloth.deep));
  fill((x, y) => y > top + 1 && Math.abs(x - cx) <= 3.5 && y < top + 4, () => cloth.deep);
  if (greek && p.rank === 'ruler') fill((x, y) => y > top + 1 && Math.abs(x - cx) <= 4, (x, y) => ((x * 3 + y) % 5 === 0 ? '#2e4a7d' : (x + y) % 2 ? gold.hi : gold.base));   // the jewelled loros
  if (p.rank === 'knight') { fill((x, y) => y > top + 4 && Math.abs(x - cx) <= 1 && y < top + 17, () => '#b8432f'); fill((x, y) => y >= top + 8 && y <= top + 9 && Math.abs(x - cx) <= 5, () => '#b8432f'); }

  // Neck, then the head, shaded from the upper left.
  fill((x, y) => y >= cy + ry - 5 && y < top + 1 && Math.abs(x - cx) <= 4.5 * s, (x) => (x > cx + 1 ? skin.lo : skin.base));
  const jaw = [0, 0.14, -0.1][g.jaw];
  const inHead = (x, y) => { const dy = (y - cy) / ry; const w = rx * (dy > 0.15 ? 1 - (dy - 0.15) * (0.6 + jaw) : 1); return ((x - cx) / w) ** 2 + dy ** 2 <= 1; };
  fill(inHead, (x, y) => lit(skin, x, y, cx, cy, rx, ry));
  // Cheeks warm, a shadow under the cheekbone.
  for (const sx of [-1, 1]) { put(cx + sx * 6 * U, cy + 4 * U, shade(skin.base, -0.08)); put(cx + sx * 6 * U - 1, cy + 4 * U, shade(skin.base, -0.04)); }
  for (const sx of [-1, 1]) fill((x, y) => Math.abs(x - (cx + sx * (rx + 0.8))) <= 1.4 && Math.abs(y - (cy + 1.5)) <= 3.2, (x) => (x > cx ? skin.lo : skin.base));

  // Hair behind the head.
  const longHair = p.sex === 'f' ? !adult : g.style === 3 && !muslim;
  if (longHair) fill((x, y) => y > cy - 6 && y < cy + ry + (p.sex === 'f' ? 6 : 2) && Math.abs(x - cx) > rx - 3 && Math.abs(x - cx) <= rx + 3.5 && !inHead(x, y), (x, y) => ((x + 2 * y) % 5 === 0 ? hair.lo : lit(hair, x, y, cx, cy, rx, ry)));
  // Hair on top, with strands.
  const cap = [0.38, 0.2, 0.52, 0.32][g.style];
  fill((x, y) => (inHead(x, y) && (y - cy) / ry < -cap - Math.abs(x - cx) / rx * 0.18) || (y < cy - ry * 0.15 && ((x - cx) / (rx + 2)) ** 2 + ((y - cy) / (ry + 2)) ** 2 <= 1 && !inHead(x, y)),
    (x, y) => ((x * 2 + y) % 6 === 0 ? hair.deep : (x - y) % 7 === 0 ? hair.hi : lit(hair, x, y, cx, cy - 6, rx, ry)));

  // Eyes: lid, white, iris with a light; brows; age lines.
  const ey = Math.round(cy - 1), ex = Math.round([4.6, 5, 5.6, 4.6][g.eyes] * U);
  const iris = g.eyes === 3 && reg === 'north' ? '#4d6b86' : g.eyes === 2 ? '#5a4a2a' : '#3a2a1e';
  for (const sx of [-1, 1]) {
    const x0 = cx + sx * ex;
    for (let k = -2; k <= 2; k++) put(x0 + k, ey - 1, skin.deep);            // the lid
    put(x0 - 2, ey, white.lo); put(x0 - 1, ey, white.base); put(x0, ey, iris); put(x0 + 1, ey, iris); put(x0 + 2, ey, white.lo);
    put(x0, ey + 1, skin.lo); put(x0 + 1, ey + 1, skin.lo);
    put(x0, ey, iris); put(x0 + (sx < 0 ? 0 : 1), ey, iris);
    for (let k = -2; k <= 2; k++) put(x0 + k, ey - 3 - (g.eyes === 1 && Math.abs(k) < 2 ? 1 : 0), aged ? '#b9b2a6' : hair.deep);   // the brow
    if (old) { put(x0 + sx * 3, ey + 1, skin.lo); put(x0 + sx * 3, ey + 2, skin.lo); }
  }
  // Nose: a shaded bridge and nostrils.
  const nl = Math.round([4, 5, 5, 6][g.nose] * U);
  for (let k = 1; k <= nl; k++) { put(cx + 1, ey + k, skin.lo); if (g.nose === 3 && k > nl / 2) put(cx + 2, ey + k, skin.lo); }
  put(cx - 1, ey + nl + 1, skin.deep); put(cx, ey + nl + 1, skin.lo); put(cx + 2, ey + nl + 1, skin.deep);
  put(cx - 1, ey + nl, skin.hi);
  // Mouth: upper lip dark, lower lip lighter.
  const my = ey + nl + Math.round(3 * U), mw = [2, 3, 2][g.mouth] + 1;
  for (let k = -mw; k <= mw; k++) put(cx + k, my, Math.abs(k) === mw ? skin.deep : '#8e4234');
  for (let k = -mw + 1; k <= mw - 1; k++) put(cx + k, my + 1, '#b9675a');
  put(cx, my + 3, skin.lo);
  if (aged) { put(cx - mw - 2, my - 1, skin.lo); put(cx + mw + 2, my - 1, skin.lo); put(cx - mw - 2, my, skin.lo); put(cx + mw + 2, my, skin.lo); }

  // Beard on a grown man: none, short, full, forked; fuller in the East and with age.
  const beard = p.sex === 'm' && adult ? (muslim || reg === 'east' || old ? Math.max(2, g.beard) : g.beard) : 0;
  if (beard) {
    const depth = [0, 3, 7, 10][beard];
    fill((x, y) => (inHead(x, y) && y >= my - (beard > 1 ? 3 : 1) && !(y >= my && y <= my + 1 && Math.abs(x - cx) < mw) && (y - cy) / ry > 0.2)
      || (y > cy + ry - 3 && y <= cy + ry + depth - 3 && Math.abs(x - cx) <= rx * 0.7 - (y - (cy + ry)) * (beard === 3 ? 0.25 : 0.8) && !(beard === 3 && Math.abs(x - cx) <= 0 && y > cy + ry + 3)),
      (x, y) => ((x + y * 2) % 4 === 0 ? hair.lo : lit(hair, x, y, cx, cy + ry, rx, ry * 0.6)));
    if (beard >= 2) for (let k = -mw - 1; k <= mw + 1; k++) { put(cx + k, my - 1, hair.base); if (Math.abs(k) > 1) put(cx + k, my - 2, hair.lo); }
  }

  // Headwear.
  if (p.sex === 'f' && adult) {
    fill((x, y) => y >= cy - ry - 3 && y <= top + 6 && ((x - cx) / (rx + 4)) ** 2 + ((y - cy) / (ry + 4)) ** 2 <= 1.18 && !(inHead(x, y) && (y - cy) / ry > -0.55),
      (x, y) => ((x - y) % 9 === 0 ? (muslim ? '#cfc6b3' : white.lo) : lit(muslim ? tones('#e4dccb') : white, x, y, cx, cy, rx + 4, ry + 4)));
  }
  if (p.sex === 'm' && muslim && adult) {
    fill((x, y) => y <= cy - ry * 0.42 && y >= cy - ry - 8 && ((x - cx) / (rx + 3.5)) ** 2 + ((y - (cy - ry * 0.55)) / (ry * 0.78)) ** 2 <= 1,
      (x, y) => ((y + Math.floor((x - cx) / 3)) % 4 === 0 ? white.lo : lit(white, x, y, cx, cy - ry, rx, ry)));
    if (p.rank === 'ruler') { put(cx, cy - ry - 4, gold.hi); put(cx, cy - ry - 3, '#2e7d6b'); put(cx - 1, cy - ry - 3, gold.base); put(cx + 1, cy - ry - 3, gold.base); }
  }
  if (p.rank === 'ruler' && !(p.sex === 'm' && muslim)) {
    const y0 = Math.round(cy - ry * (p.sex === 'f' ? 0.98 : 0.86));
    if (greek) {
      fill((x, y) => y >= y0 - 7 && y <= y0 && Math.abs(x - cx) <= rx - 0.5 - (y0 - y) * 0.7, (x, y) => (y === y0 - 3 && x % 3 === 0 ? '#2e4a7d' : y === y0 - 1 && x % 3 === 1 ? '#9e1f4a' : lit(gold, x, y, cx, y0 - 4, rx, 4)));
      put(cx, y0 - 8, gold.hi); put(cx, y0 - 9, gold.base);
      for (const sx of [-1, 1]) for (let k = 1; k <= 7; k++) put(cx + sx * (rx - 1), y0 + k, k % 2 ? white.hi : gold.base);
    } else {
      fill((x, y) => y >= y0 - 1 && y <= y0 + 1 && Math.abs(x - cx) <= rx + 0.5, (x, y) => lit(gold, x, y, cx, y0, rx, 2));
      for (const k of [-8, -4, 0, 4, 8]) { put(cx + k, y0 - 2, gold.base); put(cx + k, y0 - 3, gold.hi); if (k === 0) put(cx, y0 - 4, gold.hi); }
      put(cx, y0, '#9e1f4a'); put(cx - 6, y0, '#2e4a7d'); put(cx + 6, y0, '#2e4a7d');
    }
  }
  if (p.rank === 'knight' && p.sex === 'm' && !muslim) {
    fill((x, y) => y >= cy - ry - 3 && y <= top + 3 && ((x - cx) / (rx + 3.5)) ** 2 + ((y - cy) / (ry + 3.5)) ** 2 <= 1.14 && !(inHead(x, y) && (y - cy) / ry > -0.62 && Math.abs(x - cx) < rx - 2),
      (x, y) => ((x + y) % 2 ? '#8d8f92' : (x % 3 === 0 ? '#c3c5c8' : '#a9abae')));
  }

  // Outline everything that is not background.
  const out = buf.map((row) => row.slice());
  const isFig = (x, y) => y >= 0 && y < H && x >= 0 && x < W && buf[y][x] && !String(buf[y][x]).startsWith(bg.base) && buf[y][x] !== bg.lo && buf[y][x] !== bg.hi;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!isFig(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isFig(x + dx, y + dy))) out[y][x] = ink;
  // The frame: a thin gold arch.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || x === W - 1 || y === H - 1 || y === 0) out[y][x] = gold.lo;

  const c = document.createElement('canvas');
  c.width = W * scale; c.height = H * scale;
  c.className = 'pixel-portrait';
  const ctx = c.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { ctx.fillStyle = out[y][x] || bg.base; ctx.fillRect(x * scale, y * scale, scale, scale); }
  return c;
}
