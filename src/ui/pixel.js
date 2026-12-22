// Portraits in high-definition pixel art (docs/FRAME-art.md, B approved 2026-11-30; the icon
// style chosen 2026-11-30: "Do the icon ones, but don't make their jaws so pointed").
//
// Faces as the age painted itself, in Romanesque and Byzantine manuscripts and icons, on an
// 80 x 100 grid shown at a whole-number scale. A long face drawn in ink, its lower half full and
// rounded; almond eyes under high arched brows; the left brow running into a long narrow nose; a
// small mouth. The skin is modelled as the icon painters did: an olive shadow (proplasmos) round
// the edges, warm flesh on the planes, white strokes of light. Hair and beard fall in locks drawn
// as lines. A gold ground, and a roundel in the house colour. Genes (small numbers, kept by the
// engine, genes.js) set the proportions and colouring, so a family shares its faces. Dress
// follows faith, culture, sex, age and rank for 1100; other eras bring their own (era packs).
// The three styles tried before the choice are in prototypes/portraits/.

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

const NORTH = ['frankish', 'german', 'english', 'norse', 'breton', 'celtic', 'west_slav', 'rus', 'magyar', 'finnic', 'baltic'];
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
// One's own, on top of the family's genes (FRAME-phase3 E: "three sisters should not read as one
// woman"): each face's proportions shift a little and the dress takes a dye of its own beside the
// house colour, both from the sitter's name, so a person looks the same every time and a family
// still shares its looks. Display only: the genes in the save are untouched.
const DYES = ['#8e2f2a', '#2f4f7e', '#b8963a', '#5a4632', '#3f6a45', '#6a3f6a'];
const OWN = ['width', 'jaw', 'eyes', 'nose', 'noseLen', 'mouth', 'brow'];
function own(p, g) {
  if (!p.name || !p.genes) return { g, dye: null, hair: 0 };
  const r = rng(p.name + ':own:' + p.sex), out = { ...g };
  for (const k of OWN) out[k] = Math.min(1, Math.max(0, g[k] + (r() - 0.5) * 0.36));
  const dye = DYES[Math.floor(r() * DYES.length)], dyeAmt = 0.3 + r() * 0.25, hair = (r() < 0.5 ? -1 : 1) * (0.1 + r() * 0.2);
  return { g: out, dye, dyeAmt, hair };
}
export function sitter(p) {
  const mine = own(p, p.genes || genesFrom(p.seed || p.name || 'x'));
  const g = mine.g;
  const reg = region(p.culture);
  const f = { g, reg, muslim: p.faith === 'sunni' || p.faith === 'shia', greek: p.culture === 'greek', child: p.age < 14, adult: p.age >= 16, old: p.age >= 50, aged: p.age >= 63, male: p.sex !== 'f', rank: p.rank };
  const hair0 = mine.hair ? mixc(HAIR[reg][g.hair % HAIR[reg].length], mine.hair > 0 ? '#c8a878' : '#0e0a08', Math.abs(mine.hair)) : HAIR[reg][g.hair % HAIR[reg].length];
  const hairBase = f.aged ? '#bcbab8' : f.old ? mixc(hair0, '#b4b2b0', 0.5) : hair0;
  const robe = p.rank === 'pope' ? '#eee8da' : p.rank === 'cleric' ? '#33292e' : p.colour && mine.dye ? mixc(p.colour, mine.dye, mine.dyeAmt) : p.colour || '#6b5f55';   // a churchman wears the dark robe of his order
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
  const bearded = f.muslim || reg === 'east' || ['greek', 'armenian', 'georgian', 'rus', 'norse'].includes(p.culture);
  f.beard = f.male && f.adult ? (bearded || f.old ? Math.max(2, g.beard) : g.beard) : 0;
  f.look = p.v2 !== false ? looksOf(p, f, dressOf(p)) : null;
  return f;
}

/** The wider set of looks (Phase 4, drawn for the author's contact sheet on 2026-12-14 and
 *  approved on 2026-12-15, "Yes I liked it"; every sitter wears them, p.v2 false draws the old
 *  set for the sheet): a build, a cut of hair, a cut of beard, a
 *  kind of cloth and a hat, each from the sitter's name, within what the dress allows. Display
 *  only: nothing the engine keeps is read or changed. From memory, unchecked: the Norman fringe,
 *  the forked beard of Latin and Greek lords, the long moustache of the Magyars and the north, the
 *  soft cap and the hood of men without rank, the striped cloth of al-Andalus and the Maghrib, the
 *  embroidered bands at neck and breast, a lady's gold fillet over her veil. */
export const BUILDS = ['slender', 'middling', 'broad', 'stout'];
export function looksOf(p, f, dress) {
  const r = rng(p.name + ':looks:' + p.sex + ':' + (p.culture || ''));
  const pick = (list) => list[Math.floor(r() * list.length)];
  const man = f.male && f.adult;
  const build = p.build || (f.child ? pick(['slender', 'middling']) : f.old && r() < 0.4 ? 'stout' : pick(BUILDS));
  let hair = 'plain', beard = 'plain', hat = null;
  const q1 = r(), q2 = r(), q3 = r(), q4 = r();
  if (man) hair = f.aged && q1 < 0.3 ? 'bald' : f.old && q1 < 0.45 ? 'receding' : q1 < 0.5 ? 'plain' : q1 < 0.68 ? 'curls' : q1 < 0.86 ? 'fringe' : 'receding';
  else hair = q1 < 0.3 ? 'curls' : 'plain';
  if (man) {
    if (f.beard >= 2) beard = q2 < 0.22 ? 'forked' : q2 < 0.44 ? 'pointed' : 'plain';
    else if (f.beard === 1) beard = q2 < 0.5 ? 'short' : 'plain';
    else beard = (f.reg === 'north' || ['magyar', 'celtic', 'norse'].includes(p.culture)) && q2 < 0.4 ? 'moustache' : 'plain';
  }
  const southern = ['arab', 'berber'].includes(dress) || p.culture === 'andalusi';
  let cloth = p.rank === 'cleric' || p.rank === 'pope' ? 'plain' : southern ? (q3 < 0.4 ? 'striped' : q3 < 0.7 ? 'banded' : 'plain') : q3 < 0.35 ? 'banded' : q3 < 0.6 && p.rank !== 'ruler' ? 'hood' : 'plain';
  if (man && !['ruler', 'cleric', 'knight', 'pope'].includes(p.rank) && ['latin', 'greek', 'orthodox', 'rus', 'celtic', 'norse'].includes(dress)) hat = q4 < 0.24 ? 'cap' : q4 < 0.4 && ['latin', 'celtic', 'norse'].includes(dress) ? 'hood' : null;
  if (!f.male && f.adult && p.rank === 'noble' && q4 < 0.45) hat = 'fillet';
  if (hat === 'hood') cloth = 'plain';
  const pinned = p.looks || {};   // a contact sheet may pin any of them
  return { build, hair, beard, cloth, hat, dye: pick(['#7a3326', '#2f4f7e', '#5a4632', '#3f6a45', '#6a3f6a']), ...pinned };
}

/** Which dress a sitter wears in 1100. From memory, unchecked, as the rest of the history is
 *  until docs/HISTORY.md holds it: Latin Christendom; the Greeks of the empire; the Rus; the
 *  Turks of the steppe and of Rum (fur-brimmed caps, long plaits); the Almoravids, whose men
 *  veiled the face (the litham) and whose women did not; the rest of Islam (the turban); the
 *  other churches of the east. The north has its own (the author, 2026-12-07: Norway wore the
 *  Franks' clothes and hair): the Norse, with longer hair, fuller beards and fur; the Irish, Scots
 *  and Welsh, long-haired, in the checked brat pinned with a ring brooch; and the pagan Balts,
 *  Finns and Pomeranians, in fur, with bronze neck-rings and, for women, the bronze head-wreath
 *  instead of a veil. Also from memory, unchecked. */
export function dressOf(p) {
  if (p.culture === 'norse') return 'norse';
  if (p.culture === 'celtic') return 'celtic';
  if (p.faith === 'pagan' && ['finnic', 'baltic', 'west_slav'].includes(p.culture)) return 'forest';
  if (p.faith === 'latin') return 'latin';
  if (p.culture === 'greek') return 'greek';
  if (['turkic', 'cuman'].includes(p.culture)) return 'turk';
  if (p.culture === 'berber') return 'berber';
  if (p.faith === 'sunni' || p.faith === 'shia') return 'arab';
  if (p.culture === 'rus') return 'rus';
  return 'orthodox';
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

/** The looks a founder may choose on the creation screen, and how many of each a culture's
 *  people have (hair and eye colours differ by region). */
export const lookCounts = (culture) => { const r = region(culture); return { skin: SKIN[r].length, hair: HAIR[r].length, style: 4, beard: 4, eye: EYES[r].length }; };

export function pixelPortrait(p, scale = 2) {
  const f = sitter(p), g = f.g, R = f.R, L = f.look || {};
  const P = sheet(), { set, get, each } = P;
  const s = f.child ? 0.84 : 1;
  const cx = 40, cy = f.child ? 46 : 41;
  const B = { slender: [0.92, 0, 24, 9, 4], middling: [1, 0, 30, 6, 5], broad: [1.04, 0.05, 34, 4.5, 6], stout: [1.12, 0.14, 37, 3, 7] }[L.build || 'middling'];
  const rx = (13.4 + 1.6 * g.width) * s * (f.male ? 1 : 0.95) * B[0], ry = (20.5 + 1.6 * g.jaw) * s;
  const jawK = 0.7 + 0.18 * g.jaw * (f.male ? 1 : 0.5) + B[1];   // the jaw's width at the chin, against the cheek's
  const shoulderY = Math.round(cy + ry + 6);
  // The build (L.build): the body's half-width, the fall of the shoulders and the neck's width.
  const BW = B[2], SK = B[3], NW = B[4];
  const dress = dressOf(p), man = f.male && f.adult;
  const latin = p.faith === 'latin', cleric = p.rank === 'cleric', lord = (p.rank === 'ruler' || p.rank === 'noble') && f.adult;
  const knight = f.rank === 'knight' && man;
  const veiled = !f.male && f.adult && dress !== 'berber' && dress !== 'forest', coif = knight;
  const linen = dress === 'norse' || dress === 'celtic';   // a white linen headcloth, not the coloured veil of the icons
  // A fur-brimmed cap: a Turk of any rank but the learned; a Rus prince or boyar.
  const capped = man && !knight && ((dress === 'turk' && !cleric) || (dress === 'rus' && lord));
  const turban = man && !knight && !capped && f.muslim;
  const shawl = turban && cleric;                        // a scholar's taylasan over the turban
  const litham = man && dress === 'berber';
  const hooded = L.hat === 'hood' && man && !veiled && !coif && !turban && !capped;   // a hood drawn up
  const bare = !veiled && !coif && !turban && !hooded;
  const plaits = (dress === 'turk' && man && !knight && !cleric) || (latin && veiled && lord);
  const furCollar = (lord && (dress === 'rus' || dress === 'turk' || dress === 'norse')) || (dress === 'forest' && f.adult && !cleric);
  const ink = mixc(R.hair[3], '#2a1810', 0.5);
  const flesh = f.skin, olive = mixc(f.skin, '#5e5a2e', 0.5), deep = mixc(f.skin, '#3a3020', 0.62), light = mixc(f.skin, '#fff8e8', 0.5);
  const goldLeaf = ramp('#d8b04a', '#7a5520');

  // The gold ground, with the faint punched pattern of gold leaf; a roundel in the house colour.
  each((x, y) => {
    const d = Math.hypot(x - cx, y - (cy - 2));
    if (d < 27) set(x, y, d > 25.6 ? goldLeaf[3] : tone(ramp(mixc(f.robe, '#efe6d2', 0.45), '#5a5048'), 0.55 - (y - cy) * 0.006, x, y), 'bg');
    else set(x, y, (x % 6 === 0 && y % 6 === 0) || ((x + 3) % 6 === 0 && (y + 3) % 6 === 0) ? goldLeaf[0] : goldLeaf[1], 'bg');
  });

  // The face's outline: a long oval, the jaw narrowing to a small chin.
  // The lower face is fuller than an ellipse (a rounded jaw and a broad chin, not a point), and
  // narrows only gently below the cheekbones.
  const headW = (y) => { const dy = (y - cy) / ry; if (Math.abs(dy) > 1) return 0; if (dy <= 0.2) return rx * Math.sqrt(1 - dy * dy); const k = 2.5, base = rx * Math.pow(Math.max(0, 1 - Math.pow(dy, k)), 1 / k); return base * (1 - (dy - 0.2) * (1 - jawK) * 1.1); };
  const inHead = (x, y) => Math.abs(x + 0.5 - cx) <= headW(y + 0.5) && Math.abs(y + 0.5 - cy) <= ry;

  // Hair behind (a girl's falls to her shoulders), the body, the neck.
  const hairR = [mixc(f.hairBase, '#fff0d8', 0.22), f.hairBase, mixc(f.hairBase, '#140c08', 0.4), mixc(f.hairBase, '#140c08', 0.7)];
  const lockLine = f.old ? mixc(hairR[3], ink, 0.3) : mixc(hairR[3], ink, 0.6);
  const locks = (x, y, ox = cx, oy = cy - ry * 0.3) => {
    // Locks: bands following the fall of the hair, each with a dark line and a lit edge.
    const ang = Math.atan2(y - oy, x - ox), k = ang * 9 + Math.hypot(x - ox, y - oy) * 0.12;
    const t = k - Math.floor(k);
    return t < 0.16 ? lockLine : t < 0.4 ? hairR[0] : t < 0.75 ? hairR[1] : hairR[2];
  };
  if (!f.male && !veiled) each((x, y) => { const t = (y - (cy - ry * 0.4)) / (ry * 2); if (t < 0 || t > 1) return; const half = rx + 3.5 - (t > 0.8 ? (t - 0.8) * 25 : 0); if (Math.abs(x + 0.5 - cx) <= half) set(x, y, locks(x, y), 'hair'); });

  // The body: a garment of flat colour with folds drawn as lines, a jewelled collar.
  const robeR = ramp(f.robe, '#1e1a2e');
  each((x, y) => {
    const dx = (x + 0.5 - cx) / BW; if (Math.abs(dx) > 1) return;
    const top = shoulderY + SK * dx * dx; if (y < top) return;
    // Folds: thin dark lines falling from the shoulders, lighter cloth beside them.
    const fold = Math.abs(((x - cx) * 0.55 + (y - shoulderY) * 0.18 * Math.sign(x - cx)) % 8) < 0.6 && y > top + 4;
    set(x, y, fold ? robeR[3] : Math.abs(dx) > 0.82 ? robeR[2] : dx < -0.3 ? robeR[0] : robeR[1], 'robe');
  });
  const pearl = (x, y) => set(x, y, '#f4efe2', 'robe');
  const furR = ramp(dress === 'rus' ? '#6b4a30' : dress === 'norse' || dress === 'forest' ? '#6e6458' : '#8a6a48', '#1e140c');
  const fur = (x, y) => ((x * 5 + y * 3) % 7 === 0 ? furR[3] : (x * 3 + y) % 4 === 0 ? furR[0] : (x + y) % 3 === 0 ? furR[2] : furR[1]);
  // The collar: jewelled for rank, fur for a prince of the Rus or the steppe, plain otherwise.
  each((x, y) => { const u = (x + 0.5 - cx) / 13, cyl = shoulderY + 2 + 3 * u * u + Math.abs(u) * 1.5; const wide = furCollar ? 2.6 : 1.6; if (Math.abs(y - cyl) < wide && Math.abs(u) < (furCollar ? 1.5 : 1.2)) set(x, y, furCollar ? fur(x, y) : f.rank === 'ruler' || f.rank === 'noble' ? (Math.round(x) % 3 === 0 && Math.abs(y - cyl) < 0.6 ? '#9e1f4a' : goldLeaf[1]) : robeR[3], furCollar ? 'fur' : 'robe'); });
  // Cloth (L.cloth): stripes woven in; an embroidered band down the breast; a hood lying on the
  // shoulders.
  if (L.cloth === 'striped') each((x, y) => { const c = P.px[y][x]; if (c?.[1] === 'robe' && y > shoulderY + 5 && (x - cx + 60) % 5 < 1.2) set(x, y, mixc(c[0], '#efe6d2', 0.42), 'robe'); });
  if (L.cloth === 'banded' && !(f.greek && f.rank === 'ruler')) {
    const rich = f.rank === 'ruler' || f.rank === 'noble', band = rich ? goldLeaf[1] : mixc(f.robe, '#efe6d2', 0.5);
    each((x, y) => { if (y > shoulderY + 4 && Math.abs(x + 0.5 - cx) <= 2.2) set(x, y, Math.abs(x + 0.5 - cx) > 1.6 ? robeR[3] : rich && y % 4 === 0 ? '#9e1f4a' : band, 'robe'); });
  }
  if (L.cloth === 'hood' && !furCollar) {
    const hoodR = ramp(mixc(L.dye || f.robe, '#5a4632', 0.35), '#1a1410');
    each((x, y) => { const u = (x + 0.5 - cx) / 14, cyl = shoulderY + 1 + 3 * u * u + Math.abs(u) * 1.5; if (Math.abs(y - cyl) < 3.2 && Math.abs(u) < 1.6) set(x, y, Math.abs(y - cyl) > 2.4 ? hoodR[3] : (x + y) % 6 === 0 ? hoodR[2] : x < cx ? hoodR[0] : hoodR[1], 'robe'); });
  }
  if ((f.rank === 'ruler' || f.rank === 'noble') && !furCollar && L.cloth !== 'hood') for (let x = cx - 14; x <= cx + 14; x += 3) { const u = (x + 0.5 - cx) / 13; pearl(x, Math.round(shoulderY + 4.2 + 3 * u * u + Math.abs(u) * 1.5)); }
  // A Turk's kaftan closes across the chest, its edge trimmed.
  if (dress === 'turk' && f.adult && !knight) for (let y = shoulderY + 5; y < H; y++) { const x = Math.round(cx - 6 + (y - shoulderY - 5) * 0.7); for (const k of [0, 1]) set(x + k, y, lord ? goldLeaf[k] : robeR[3], 'robe'); set(x + 2, y, robeR[2], 'robe'); }
  if (f.greek && f.rank === 'ruler') each((x, y) => { if (y > shoulderY + 4 && Math.abs(x + 0.5 - cx) <= 4) set(x, y, (y % 4 === 0 && Math.abs(x + 0.5 - cx) < 2) ? '#2e4a7d' : (x + y) % 4 === 0 ? '#f4efe2' : goldLeaf[(y % 2)], 'robe'); });
  if (f.rank === 'knight' && p.faith === 'latin') each((x, y) => { if ((Math.abs(x + 0.5 - cx) <= 1 && y > shoulderY + 7 && y < shoulderY + 25) || (Math.abs(y - (shoulderY + 12)) <= 1 && Math.abs(x + 0.5 - cx) < 7)) set(x, y, '#b0392c', 'robe'); });
  // A Greek courtier's chlamys: a cloak pinned on the right shoulder, with the tablion, a panel of
  // gold embroidery, on its front edge. The emperor wears the loros instead.
  if (f.greek && man && p.rank === 'noble') {
    const cl = ramp(mixc(f.robe, '#1a1420', 0.3), '#0e0a12'), bx = cx - 11, by = shoulderY + 3;
    each((x, y) => {
      const dx = (x + 0.5 - cx) / BW; if (Math.abs(dx) > 1) return;
      const top = shoulderY + SK * dx * dx; if (y < top || x + 0.5 < bx - (y - by) * 0.6) return;
      const u = (x + 0.5 - cx) / 13; if (Math.abs(u) < 1.25 && y <= shoulderY + 4.5 + 3 * u * u + Math.abs(u) * 1.5) return;
      const fold = Math.abs(((x - cx) * 0.45 - (y - shoulderY) * 0.35) % 7) < 0.55 && y > top + 4;
      set(x, y, fold ? cl[3] : dx < -0.2 ? cl[0] : cl[1], 'robe');
    });
    each((x, y) => { if (x >= cx - 15 && x <= cx - 7 && y >= shoulderY + 12 && y <= shoulderY + 19) set(x, y, x === cx - 15 || x === cx - 7 || y === shoulderY + 12 || y === shoulderY + 19 ? goldLeaf[2] : (x + y) % 4 === 0 ? '#9e1f4a' : goldLeaf[1], 'robe'); });
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(bx + dx, by + dy, dx || dy ? goldLeaf[1] : '#2e4a7d', 'robe');
  }
  // A Latin lord's mantle: a darker cloth over the body, open down the front, pinned on the
  // right shoulder with a round gold brooch (the fashion of the eleventh and twelfth centuries).
  const brat = dress === 'celtic' && f.adult && !cleric && f.male;
  if ((latin && lord && !cleric) || brat) {
    const mantle = ramp(mixc(f.robe, '#1a1420', 0.38), '#0e0a12');
    const check = (x, y) => (Math.floor((x - cx + 60) / 3) + Math.floor(y / 3)) % 2 === 0;
    each((x, y) => {
      const dx = (x + 0.5 - cx) / BW; if (Math.abs(dx) > 1) return;
      const top = shoulderY + SK * dx * dx; if (y < top) return;
      const opening = (x + 0.5 - cx) > -3 - (y - shoulderY) * 0.35 && (x + 0.5 - cx) < 2 + (y - shoulderY) * 0.12;
      if (opening) return;
      const u = (x + 0.5 - cx) / 13; if (Math.abs(u) < 1.25 && y <= shoulderY + 4.5 + 3 * u * u + Math.abs(u) * 1.5) return;   // the collar stays on top
      const fold = Math.abs(((x - cx) * 0.5 + (y - shoulderY) * 0.3) % 7) < 0.55 && y > top + 4;
      const ox = x + 0.5 - cx, lEdge = -3 - (y - shoulderY) * 0.35, rEdge = 2 + (y - shoulderY) * 0.12;
      if (dress === 'norse' && ((ox <= lEdge && ox > lEdge - 2.5) || (ox >= rEdge && ox < rEdge + 2.5))) { set(x, y, fur(x, y), 'fur'); return; }   // a Norse cloak edged in fur
      set(x, y, fold ? mantle[3] : brat ? ((x - cx + 60) % 6 === 0 ? mantle[3] : check(x, y) ? mantle[0] : mantle[2]) : dx < -0.4 ? mantle[0] : mantle[1], 'robe');
      if (!opening && Math.abs((x + 0.5 - cx) - (2.5 + (y - shoulderY) * 0.12)) < 0.8 && p.rank === 'ruler') set(x, y, goldLeaf[1], 'robe');
    });
    if (brat) {
      // The ring brooch: a silver ring on the breast, its pin across it.
      const silver = ramp('#d8d8d0', '#4a4a52'), bx = cx - 7, by = shoulderY + 9;
      each((x, y) => { const d = Math.hypot(x + 0.5 - bx, y + 0.5 - by); if (d > 2 && d < 3.6) set(x, y, x < bx ? silver[0] : silver[1], 'robe'); });
      for (let k = -5; k <= 5; k++) set(bx + k, by - Math.round(k * 0.5), k === -5 ? silver[2] : silver[0], 'robe');
    } else {
      const bx = Math.round(cx + 9), by = Math.round(shoulderY + 3);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [2, 1], [0, -1], [1, 2]]) set(bx + dx, by + dy, (dx + dy) % 2 ? goldLeaf[0] : goldLeaf[1], 'robe');
      set(bx, by, '#9e1f4a', 'robe');
    }
  }
  // Muslim dress of rank: tiraz, embroidered bands on the upper sleeves.
  if (f.muslim && lord) each((x, y) => { const ax = Math.abs(x + 0.5 - cx); if (ax > 19 && ax < 27 && Math.abs(y - (shoulderY + 10 + (ax - 19) * 0.2)) < 1.5) set(x, y, (x % 3 === 0 && Math.abs(y - (shoulderY + 10 + (ax - 19) * 0.2)) < 0.6) ? '#3a2a20' : goldLeaf[1], 'robe'); });
  // The neck: olive in the jaw's shadow, a lit stroke down one side.
  each((x, y) => { if (y >= cy + ry - 6 && y < shoulderY + 3 && Math.abs(x + 0.5 - cx) <= NW * s) set(x, y, y < cy + ry + 2 ? olive : x < cx - 2 ? flesh : mixc(flesh, olive, 0.5), 'skin'); });
  // A bronze neck-ring among the pagan peoples of the Baltic shore, at the foot of the neck.
  const bronze = ramp('#c89a48', '#4a3010');
  if (dress === 'forest' && f.adult) for (let x = cx - 6; x <= cx + 6; x++) { const u = (x + 0.5 - cx) / 6, y = Math.round(shoulderY - 1 + 2 * u * u); set(x, y, x < cx ? bronze[0] : bronze[1], 'robe'); set(x, y + 1, bronze[2], 'robe'); }

  // Hair on the head: a mass round the face, parted in the middle, in locks.
  const vol = [2.5, 3.5, 2, 4][g.style] + (f.male ? 0 : 1);
  // Curls (L.hair): short rings in place of falling locks.
  const curl = (x, y) => { const u = (x + (Math.floor(y / 3) % 2) * 2 + 60) % 4, v = (y + 60) % 3; return v === 0 && u < 3 ? lockLine : u === 0 ? hairR[2] : x < cx ? hairR[0] : hairR[1]; };
  if (bare) each((x, y) => {
    const dx = (x + 0.5 - cx) / (rx + vol), dy = (y + 0.5 - (cy - 2)) / (ry + vol * 0.7);
    if (dx * dx + dy * dy > 1) return;
    if (L.hair === 'bald' && y < cy - ry * 0.3) return;   // bald: hair only at the sides and back
    const st = dress === 'celtic' || dress === 'norse' ? 3 : dress === 'forest' ? Math.max(2, g.style) : g.style;   // the north wore its hair longer
    const lowest = f.male ? cy + ry * [0.05, 0.25, 0.3, 0.6][st] : cy + ry * 0.7;   // a man's hair: cropped, to the ear, to the jaw, to the collar
    if (y > lowest) return;
    set(x, y, L.hair === 'curls' ? curl(x, y) : locks(x, y), 'hair');
  });

  // The face: flesh on its planes, olive round its edge and in its hollows.
  const ey = Math.round(cy - 2 + g.eyes * 1.2), ex = Math.round(6 * s + g.eyes);
  const hairline0 = (x) => { const u = (x + 0.5 - cx) / rx; return cy - ry * (0.62 - 0.05 * g.style) + ry * 0.5 * u * u; };
  // L.hair: a fringe cut straight across above the brows; a hairline gone back at the temples;
  // a bald crown, the face's skin over the whole head.
  const hairline = (x) => {
    const u = Math.abs((x + 0.5 - cx) / rx);
    if (L.hair === 'bald') return -99;
    if (L.hair === 'fringe' && f.male) return u < 0.95 ? Math.max(hairline0(x), ey - 6 - Math.round(g.brow * 1.5)) : hairline0(x);
    if (L.hair === 'receding') return hairline0(x) - 1 - 5 * Math.exp(-(((u - 0.55) / 0.22) ** 2));
    return hairline0(x);
  };
  each((x, y) => {
    if (!inHead(x, y)) return;
    if (bare && y < hairline(x)) return;
    const w = headW(y + 0.5), d = 1 - Math.abs(x + 0.5 - cx) / Math.max(1, w), dy = (y + 0.5 - cy) / ry;
    // Distance from the face's edge decides the tone: olive at the edge, then flesh.
    const edge = Math.min(d, (ry - Math.abs(y + 0.5 - cy)) / ry * 2.2);
    const shadowSide = x + 0.5 > cx;                       // the light comes from the left
    let c = edge < (shadowSide ? 0.3 : 0.16) ? olive : edge < (shadowSide ? 0.42 : 0.26) ? mixc(olive, flesh, 0.5) : flesh;
    if (dy > 0.7 && edge < 0.4) c = olive;
    set(x, y, c, 'skin');
  });
  // The fringe's cut: a dark line along its straight edge.
  if (L.hair === 'fringe' && f.male && bare) for (let x = Math.round(cx - rx); x <= cx + rx; x++) { const y = Math.ceil(hairline(x)) - 1; if (get(x, y)?.[1] === 'hair' && get(x, y + 1)?.[1] === 'skin') set(x, y, lockLine, 'hair'); }
  // The cheeks' red, the icon painter's round flush.
  for (const sx of [-1, 1]) each((x, y) => { if (((x + 0.5 - (cx + sx * (ex + 0.5))) / 3.4) ** 2 + ((y + 0.5 - (ey + 6)) / 2.2) ** 2 <= 1 && get(x, y)?.[1] === 'skin') set(x, y, mixc(get(x, y)[0], '#c8584a', 0.22), 'skin'); });

  // Eyes: large almonds under heavy lids, looking a little aside; a shadow beneath each.
  const iris = mixc(f.iris, '#2a1a10', 0.35);
  for (const sx of [-1, 1]) {
    const x0 = cx + sx * ex;
    for (let k = -4; k <= 4; k++) set(x0 + k, ey + 3, Math.abs(k) < 3 ? olive : mixc(olive, flesh, 0.5), 'skin');                 // the shadow beneath
    for (let k = -4; k <= 3; k++) set(x0 + k - (sx < 0 ? 0 : -1), ey - 1 - (Math.abs(k + 0.5) < 2.5 ? 1 : 0), ink, 'eye');     // the upper lid, arched
    for (let k = -3; k <= 3; k++) {
      const xx = x0 + k, ik = k + 1;                                                    // the gaze: a little to the viewer's left
      const inIris = ik >= -1 && ik <= 1;
      set(xx, ey, inIris ? (ik === 0 ? '#120a08' : iris) : Math.abs(k) === 3 ? mixc(R.white[2], olive, 0.5) : R.white[1], 'eye');
      set(xx, ey + 1, inIris ? iris : Math.abs(k) >= 3 ? ink : R.white[2], 'eye');
    }
    set(x0 + (sx < 0 ? -1 : -1), ey, mixc('#ffffff', iris, 0.25), 'eye');               // the catch-light
    for (let k = -2; k <= 2; k++) set(x0 + k, ey + 2, mixc(ink, flesh, 0.55), 'eye');   // the lower lid
    // The brow: a high arch, ink; the left brow runs down into the nose's lit side.
    const by = ey - 4 - Math.round(g.brow * 1.5);
    for (let k = -4; k <= 4; k++) set(x0 + k, by + (Math.abs(k) >= 3 ? 1 : 0) + (k * sx >= 4 ? 1 : 0), f.aged ? '#8a8478' : ink, 'brow');
  }
  // The nose: long and narrow; the line of the left brow comes down its left side, its right
  // side in olive, a white stroke of light on its ridge, the wings drawn in ink.
  const nl = Math.round((9 + 3 * g.noseLen) * s), nw = 1 + Math.round(g.nose);
  for (let k = -3; k <= nl; k++) {
    set(cx - 2, ey + k, k < 0 ? mixc(ink, flesh, 0.35) : mixc(ink, flesh, 0.45), 'skin');
    set(cx + 1, ey + k, olive, 'skin');
    if (k > 0 && k < nl - 1) set(cx - 1, ey + k, light, 'skin');
    set(cx, ey + k, k > nl - 3 ? light : flesh, 'skin');
  }
  for (let k = -nw - 1; k <= nw + 1; k++) set(cx + k, ey + nl + 1, Math.abs(k) >= nw ? ink : olive, 'skin');
  set(cx - nw - 1, ey + nl, ink, 'skin'); set(cx + nw + 1, ey + nl, ink, 'skin');
  // Strokes of light on the brow and the lit cheek.
  for (const [dx, dy, n] of [[-3, -9, 3], [0, -10, 2], [3, -9, 2]]) for (let k = 0; k < n; k++) if (get(cx + dx + k, ey + dy)?.[1] === 'skin') set(cx + dx + k, ey + dy, light, 'skin');
  for (let k = 0; k < 3; k++) if (get(cx - ex - 2 + k, ey + 5)?.[1] === 'skin') set(cx - ex - 2 + k, ey + 5, light, 'skin');
  // The mouth: small; a dark upper line with a bow, the lower lip red, olive beneath.
  const my = ey + nl + 4, mw = Math.round(2.5 + 1.2 * g.mouth);
  const lip = mixc('#b8483a', flesh, f.male ? 0.35 : 0.15);
  for (let k = -mw; k <= mw; k++) { set(cx + k, my - 1, mixc(lip, olive, 0.5), 'lip'); set(cx + k, my, k === 0 ? mixc(ink, lip, 0.3) : ink, 'lip'); }
  for (let k = -mw + 1; k <= mw - 1; k++) set(cx + k, my + 1, k < 0 ? mixc(lip, '#ffe8d8', 0.25) : lip, 'lip');
  for (let k = -mw + 1; k <= mw - 1; k++) set(cx + k, my + 3, olive, 'skin');
  if (f.old) { for (const sx of [-1, 1]) { set(cx + sx * (ex + 4), ey + 1, olive, 'skin'); set(cx + sx * (ex + 5), ey + 2, olive, 'skin'); set(cx + sx * (mw + 2), my - 2, olive, 'skin'); set(cx + sx * (mw + 2), my - 1, olive, 'skin'); } }

  // The beard: locks falling from the cheeks, a moustache over the lip; round, full or long.
  if (f.beard && !litham) {
    // L.beard: close-cut (short), forked below the chin, or narrowing to a point.
    const fb = L.beard === 'short' ? 2 : f.beard, depth = L.beard === 'short' ? 1 : [0, 2, 8, 14][f.beard] + (L.beard === 'pointed' ? 5 : 0);
    each((x, y) => {
      const ux = (x + 0.5 - cx) / rx;
      // The beard's top: at the mouth in the middle, rising up the cheek to the temple.
      const top = fb > 1 ? (my - 2) - ((my - 2) - (cy + 3)) * Math.min(1, Math.abs(ux) ** 1.4) : my + 1;
      const onFace = inHead(x, y) && y >= top && !(Math.abs(y - my) <= 1 && Math.abs(x + 0.5 - cx) <= mw + 0.5);
      // Below the chin the beard narrows to a rounded end.
      const tb = (y + 0.5 - (cy + ry - 6)) / (depth + 6);
      const ax = Math.abs(x + 0.5 - cx);
      const below = fb > 1 && tb > 0 && tb <= 1 && ax <= rx * 0.74 * Math.sqrt(Math.max(0, 1 - tb * tb)) * (L.beard === 'pointed' ? Math.max(0, 1 - 1.05 * tb) : 1 - 0.25 * tb)
        && !(L.beard === 'forked' && tb > 0.4 && ax < (tb - 0.4) * rx * 0.55);
      if (!onFace && !below) return;
      if (fb === 1 && !below && y < my + 2) return;
      // Wavy locks, each with a dark line between.
      const u = (x + 0.5 - cx) * 0.42 + Math.sin(y * 0.55 + (x - cx) * 0.2) * 0.45 + 50, t = u - Math.floor(u);
      if (L.beard === 'short') { set(x, y, mixc(t < 0.35 ? hairR[2] : hairR[1], flesh, 0.42), 'beard'); return; }
      set(x, y, (L.hair === 'curls' && fb > 1) ? curl(x, y) : t < 0.2 ? lockLine : t < 0.5 ? hairR[0] : hairR[1], 'beard');
    });
    for (let k = -mw - 2; k <= mw + 2; k++) set(cx + k, my - 1, Math.abs(k) > mw ? ink : hairR[1], 'beard');
  }
  // A long moustache and no beard (L.beard), its ends falling past the mouth.
  if (L.beard === 'moustache' && !f.beard && !litham) {
    for (let k = -mw - 2; k <= mw + 2; k++) { set(cx + k, my - 2, hairR[1], 'beard'); set(cx + k, my - 1, Math.abs(k) > mw ? hairR[2] : hairR[0], 'beard'); }
    for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { set(cx + sx * (mw + 2 + (k > 3 ? 1 : 0)), my + k, k > 4 ? lockLine : hairR[1], 'beard'); set(cx + sx * (mw + 3 + (k > 3 ? 1 : 0)), my + k, hairR[2], 'beard'); }
  }
  if (L.hair === 'bald') for (const [dx, dy] of [[-6, 3], [-5, 3], [-4, 3], [-5, 4], [-3, 4]]) if (get(cx + dx, Math.round(cy - ry) + dy)?.[1] === 'skin') set(cx + dx, Math.round(cy - ry) + dy, light, 'skin');   // light on the pate

  // Headwear.
  if (veiled || coif || shawl || hooded) {
    // The maphorion, the veil of the icons, in a deep colour with a gold border; or mail.
    const veilR = hooded ? ramp(mixc(L.dye, '#5a4632', 0.3), '#141012') : shawl ? ramp('#46524a', '#141a18') : linen && !coif ? ramp('#ece6d6', '#6a6478') : f.muslim ? ramp(mixc(f.robe, '#d8cfb8', 0.35), '#2a2430') : ramp(mixc(f.robe, '#2a1830', 0.25), '#140c18');
    each((x, y) => {
      const dx = (x + 0.5 - cx) / (rx + 4.5), dy = (y + 0.5 - (cy - 1)) / (ry + 4);
      const fall = y > cy && y < shoulderY + 8 && Math.abs(x + 0.5 - cx) <= rx + 4 + (y - cy) * 0.3;
      if (dx * dx + dy * dy > 1 && !fall) return;
      const face = inHead(x, y) && y > cy - ry * 0.62 && Math.abs(x + 0.5 - cx) < headW(y + 0.5) - 0.8 && y < cy + ry * (coif ? 0.92 : 0.95);
      if (face) return;
      const border = !coif && !shawl && !linen && !hooded && (() => { const fx = Math.abs(x + 0.5 - cx) - (headW(y + 0.5) - 0.8), fy = (cy - ry * 0.62) - y; return y < cy + ry * 0.95 && ((fx > -0.5 && fx < 2.2 && y > cy - ry * 0.7) || (fy > -0.5 && fy < 2.2 && Math.abs(x + 0.5 - cx) < rx)); })();
      if (coif) set(x, y, ((x + y) % 2 ? R.mail[1] : R.mail[2]), 'mail');
      else set(x, y, border ? goldLeaf[(x + y) % 3 === 0 ? 0 : 1] : (Math.abs(((x - cx) * 0.6 + y * 0.2) % 5) < 0.7 ? veilR[3] : x < cx - 3 ? veilR[0] : veilR[1]), 'veil');
    });
  }
  // A soft cap (L.hat), its crown falling forward, for a man without rank of the Latin, Greek or
  // northern lands.
  if (L.hat === 'cap' && bare && man && !capped && !knight) {
    const capR = ramp(L.dye, '#140c10'), y0 = Math.round(cy - ry * 0.6), tall = ry * 0.5;
    each((x, y) => {
      if (y > y0 + 1) return;
      const h = (y0 + 1 - y) / tall; if (h > 1) return;
      const ccx = cx - h * h * 5, half = (rx + 1.5) * Math.sqrt(Math.max(0, 1 - h * h * 0.92));
      const ax = x + 0.5 - ccx; if (Math.abs(ax) > half) return;
      set(x, y, y >= y0 ? capR[3] : ax < -half * 0.35 ? capR[0] : ax > half * 0.5 ? capR[2] : capR[1], 'crown');
    });
  }
  // A lady's gold fillet over her veil (L.hat).
  if (L.hat === 'fillet' && veiled && f.rank !== 'ruler') {
    const y0 = Math.round(cy - ry * 0.7);
    each((x, y) => { if (y >= y0 - 1 && y <= y0 && Math.abs(x + 0.5 - cx) <= rx + 3.5 - (y0 - y)) set(x, y, Math.abs(x + 0.5 - cx) < 1 && y === y0 ? '#9e1f4a' : goldLeaf[y === y0 - 1 ? 0 : 1], 'crown'); });
  }
  if (turban) each((x, y) => {
    const ty = cy - ry * 0.55, dx = (x + 0.5 - cx) / (rx + 4), dy = (y + 0.5 - ty) / (ry * 0.62);
    if (dx * dx + dy * dy > 1 || y > ty + ry * 0.2) return;
    const band = (((y - ty) * 1.2 + (x - cx) * 0.55 + 320) % 3.6) < 0.8;
    set(x, y, band ? mixc(R.white[2], ink, 0.3) : x < cx - 2 ? R.white[0] : R.white[1], 'turban');
  });
  if (f.rank === 'ruler' && !turban && !capped && !knight) {
    const y0 = Math.round(cy - ry * (veiled ? 1.02 : 0.86));
    if (f.greek) {
      // The stemma: a closed crown, jewelled, with strings of pearls at the temples.
      each((x, y) => { if (y >= y0 - 8 && y <= y0 + 1 && Math.abs(x + 0.5 - cx) <= rx + 1 - (y0 - y) * 0.7) set(x, y, (y === y0 - 3 && x % 3 === 0) ? '#2e4a7d' : (y === y0 && x % 3 === 1) ? '#9e1f4a' : (y === y0 - 1 && x % 2 === 0) ? '#f4efe2' : goldLeaf[y < y0 - 5 ? 0 : 1], 'crown'); });
      set(cx, y0 - 9, goldLeaf[0], 'crown'); set(cx, y0 - 10, '#9e1f4a', 'crown');
      for (const sx of [-1, 1]) for (let k = 1; k <= 10; k++) set(Math.round(cx + sx * (rx + 0.5)), y0 + k, k % 2 ? '#f4efe2' : goldLeaf[2], 'crown');
    } else {
      // An open crown: a jewelled band with lilies; among the pagans a plain circlet.
      if (dress === 'forest') { each((x, y) => { if (y >= y0 - 1 && y <= y0 + 1 && Math.abs(x + 0.5 - cx) <= rx + 1.5) set(x, y, goldLeaf[y === y0 - 1 ? 0 : 2], 'crown'); }); }
      else each((x, y) => { if (y >= y0 - 1 && y <= y0 + 1 && Math.abs(x + 0.5 - cx) <= rx + 1.5) set(x, y, y === y0 && x % 4 === 0 ? (x % 8 ? '#2e4a7d' : '#9e1f4a') : goldLeaf[y === y0 - 1 ? 0 : 1], 'crown'); });
      if (dress !== 'forest') for (const k of [-9, -4.5, 0, 4.5, 9]) { const x = Math.round(cx + k); set(x, y0 - 2, goldLeaf[1], 'crown'); set(x, y0 - 3, goldLeaf[0], 'crown'); set(x, y0 - 4, goldLeaf[0], 'crown'); set(x - 1, y0 - 3, goldLeaf[1], 'crown'); set(x + 1, y0 - 3, goldLeaf[1], 'crown'); }
    }
  }
  // The pope (the author, 2026-12-22: the Papacy's sitter read as a crowned woman): no king's
  // crown but the papal cap of the age, a tall white cone with a gold circlet at its foot (the
  // single-crowned tiara of the twelfth century), and a white pallium-band at the neck.
  if (f.rank === 'pope') {
    const y0 = Math.round(cy - ry * 0.8), tall = ry * 1.05;
    each((x, y) => {
      if (y > y0 + 1) return;
      const h = (y0 + 1 - y) / tall; if (h > 1) return;
      const half = (rx + 1.2) * (1 - h * 0.78), ax = x + 0.5 - cx; if (Math.abs(ax) > half) return;
      set(x, y, y >= y0 - 1 ? (Math.abs(ax) < 1 && y === y0 ? '#9e1f4a' : goldLeaf[y === y0 - 1 ? 0 : 1]) : ax < -half * 0.3 ? R.white[0] : ax > half * 0.5 ? R.white[2] : R.white[1], 'crown');
    });
    set(cx, Math.round(y0 - tall), goldLeaf[0], 'crown');
  }
  if (turban && f.rank === 'ruler') { const y = Math.round(cy - ry * 0.95); set(cx, y, '#2e7d6b', 'crown'); set(cx, y - 1, goldLeaf[0], 'crown'); set(cx - 1, y, goldLeaf[1], 'crown'); set(cx + 1, y, goldLeaf[1], 'crown'); }

  // The bronze head-wreath of a Baltic or Finnic woman: a band of coiled spirals across the brow.
  if (dress === 'forest' && !f.male && f.adult && f.rank !== 'ruler') {
    const y0 = Math.round(cy - ry * 0.66);
    each((x, y) => { if (y >= y0 - 1 && y <= y0 + 1 && Math.abs(x + 0.5 - cx) <= rx + 2) set(x, y, y === y0 && (x - cx + 60) % 3 === 0 ? bronze[3] : bronze[y === y0 - 1 ? 0 : 1], 'crown'); });
  }
  // The Almoravid litham: a dark veil wound over the face below the eyes, down to the shoulders.
  if (litham) {
    const ind = ramp('#2c3350', '#0c0e18');
    each((x, y) => {
      if (y < ey + 3 || y > shoulderY + 5) return;
      const ax = Math.abs(x + 0.5 - cx), half = y < cy + ry - 4 ? headW(y + 0.5) + 0.5 : Math.max(rx * 0.78, headW(y + 0.5) + 0.5);
      if (ax > half) return;
      set(x, y, (y - ey) % 3 === 0 ? ind[3] : x < cx - 3 ? ind[0] : ind[1], 'veil');
    });
  }
  // A fur-brimmed cap: a dome of cloth for a Rus prince, a peak for a Turk; a gem and a plume
  // for a ruler.
  if (capped) {
    const y0 = Math.round(cy - ry * 0.5), turk = dress === 'turk', tall = ry * (turk ? 0.72 : 0.5);
    const crown = ramp(turk ? mixc(f.robe, '#8a2a1a', 0.6) : mixc(f.robe, '#7a1a2a', 0.3), '#140c10');   // a Turk's of red felt
    each((x, y) => {
      const ax = x + 0.5 - cx;
      const brim = turk ? 5 : 3;
      if (y < y0 - brim) {
        const h = (y0 - brim - y) / tall; if (h > 1) return;
        const half = (rx + 1) * (turk ? (1 - h) ** 0.7 : Math.sqrt(1 - h * h));
        if (Math.abs(ax) > half) return;
        const seam = !turk && p.rank === 'ruler' && Math.round(ax) % 5 === 0 && y % 2 === 0;
        set(x, y, seam ? '#f4efe2' : ax < -half * 0.35 ? crown[0] : ax > half * 0.55 ? crown[2] : crown[1], 'crown');
      } else if (y <= y0 + 1 && Math.abs(ax) <= rx + 2.5 + (turk && y < y0 - 2 ? 1 : 0)) set(x, y, y === y0 - brim ? furR[0] : fur(x, y), 'fur');
    });
    if (p.rank === 'ruler') {
      set(cx, y0 - 1, '#9e1f4a', 'crown'); set(cx - 1, y0 - 1, goldLeaf[1], 'crown'); set(cx + 1, y0 - 1, goldLeaf[1], 'crown'); set(cx, y0 - 2, goldLeaf[0], 'crown');
      if (turk) for (let k = 0; k < 7; k++) { set(cx + 2 + Math.round(k * 0.4), y0 - 4 - k, k > 4 ? '#e8e2d4' : '#f4efe2', 'crown'); if (k > 1) set(cx + 3 + Math.round(k * 0.4), y0 - 4 - k, '#c8c0b0', 'crown'); }
    }
  }
  // A knight's helmet over the mail: a Latin one conical with a nasal; in the east, a tall point,
  // and among Arabs a turban wound round its foot.
  if (knight) {
    const steel = ramp('#a8aab0', '#22242c'), y0 = Math.round(cy - ry * 0.55), pointed = dress !== 'latin', tall = ry * (pointed ? 0.95 : 0.72);
    each((x, y) => {
      if (y > y0 + 1) return;
      const h = (y0 + 1 - y) / tall; if (h > 1) return;
      const ax = x + 0.5 - cx, half = (rx + 2.5) * (1 - h) ** (pointed ? 0.8 : 0.55);
      if (Math.abs(ax) > half) return;
      const rim = y >= y0 - 1, rib = Math.abs(ax) < 0.6 && !rim;
      set(x, y, rim ? (x % 3 === 0 ? steel[0] : steel[2]) : rib ? steel[3] : ax < -half * 0.3 ? steel[0] : ax > half * 0.5 ? steel[2] : steel[1], 'mail');
    });
    if (!pointed) for (let y = y0 + 2; y <= ey + nl - 3; y++) { set(cx - 1, y, steel[0], 'mail'); set(cx, y, steel[1], 'mail'); }
    if (dress === 'arab' || dress === 'berber') each((x, y) => { if (y >= y0 - 4 && y <= y0 - 1 && Math.abs(x + 0.5 - cx) <= rx + 2.5) set(x, y, (x + y * 2) % 5 === 0 ? mixc(R.white[2], ink, 0.3) : R.white[1], 'turban'); });
  }
  // Plaits: a Turk's, falling over his shoulders; a Latin lady's, long, from under her veil.
  if (plaits) {
    const y1 = f.male ? Math.round(cy + 2) : Math.round(cy + ry * 0.85), y2 = shoulderY + (f.male ? 14 : 22);
    for (const sx of [-1, 1]) {
      for (let y = y1; y <= y2; y++) {
        const x0 = Math.round(cx + sx * (rx + (f.male ? 1 : -1.5) - (y - y1) * 0.06));
        for (const k of [-1, 0, 1]) set(x0 + k, y, (y + k * sx * 2 + 30) % 4 === 0 ? lockLine : k === -1 ? hairR[0] : hairR[1], 'hair');
      }
      const x0 = Math.round(cx + sx * (rx + (f.male ? 1 : -1.5) - (y2 - y1) * 0.06));
      for (const k of [-1, 0, 1]) { set(x0 + k, y2 + 1, f.male ? goldLeaf[1] : '#9e1f4a', 'robe'); set(x0 + k, y2 + 2, f.male ? goldLeaf[2] : '#9e1f4a', 'robe'); }
    }
  }
  // Churchmen: a Latin priest's tonsure, the bare crown of the head; a Greek priest's black
  // kalimavkion, a tall cylinder of felt.
  if (p.rank === 'cleric' && f.male && f.adult && !f.muslim) {
    if (p.faith === 'latin') each((x, y) => { const dx = (x + 0.5 - cx) / (rx * 0.62), dy = (y + 0.5 - (cy - ry * 0.98)) / (ry * 0.2); if (dx * dx + dy * dy <= 1 && P.px[y][x]?.[1] === 'hair') set(x, y, dx < -0.2 ? light : flesh, 'skin'); });
    else {
      const y0 = Math.round(cy - ry * 0.84), black = ramp('#2a2228', '#0a0608');
      each((x, y) => { if (y >= y0 - 9 && y <= y0 + 1 && Math.abs(x + 0.5 - cx) <= rx + 1 + (y < y0 - 7 ? 1 : 0)) set(x, y, x + 0.5 < cx - rx * 0.4 ? black[0] : y < y0 - 7 ? black[2] : black[1], 'crown'); });
    }
  }
  // Ink: every figure in an icon is drawn before it is painted. Outline where a part meets
  // another part or the ground.
  const out = P.px.map((r) => r.map((c) => c && [...c]));
  each((x, y) => {
    const c = P.px[y][x]; if (!c || c[1] === 'bg') return;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = P.px[y + dy]?.[x + dx];
      if (!n) continue;
      if (n[1] === 'bg' || (c[1] === 'skin' && ['hair', 'veil', 'mail', 'turban', 'robe'].includes(n[1]) && !(c[1] === 'skin' && n[1] === 'robe' && y < shoulderY)))
        if (out[y][x][1] === c[1] && c[1] !== 'robe' || n[1] === 'bg') out[y + dy][x + dx] = n[1] === 'bg' ? [ink, 'line'] : out[y + dy][x + dx];
    }
  });
  P.px.forEach((r, y) => r.forEach((c, x) => { P.px[y][x] = out[y][x]; }));
  return finish(P, f, scale, []);
}
