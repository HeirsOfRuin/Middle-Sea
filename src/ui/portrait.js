// Portraits: a small bust in the manuscript style, drawn from who the person is (culture,
// faith, sex, age, rank) and a seed, so the same person always looks the same. Flat colours
// with ink outlines, like an illumination; no face is meant to be a real person's likeness.
// It decides nothing and reads nothing from the game but what it is given.

const hash = (s) => [...String(s)].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 2166136261);
function rand(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }
const pick = (r, list) => list[Math.floor(r() * list.length)];

// Skin and hair by the culture's region, as a range a draw is taken from.
const NORTH = ['frankish', 'german', 'english', 'norse', 'breton', 'celtic', 'west_slav', 'rus', 'magyar', 'finnic', 'baltic'];
const SOUTH = ['italian', 'occitan', 'iberian', 'greek', 'south_slav', 'armenian', 'georgian', 'andalusi'];
const SKIN = { north: ['#f1d3bd', '#ebc7ad', '#e6bfa2'], south: ['#e0b48f', '#d6a882', '#cfa07a'], east: ['#d3a27a', '#c8946b', '#bf8a63'], africa: ['#b98458', '#a8744b', '#8f603d'] };
const HAIR = { north: ['#3b2a1e', '#6b4a2b', '#8a6239', '#b08a4f', '#9a4f2a'], south: ['#2a1d15', '#3b2a1e', '#4a3322'], east: ['#1f1712', '#2a1d15', '#3b2a1e'], africa: ['#1a1410', '#241b15'] };
const region = (culture) => (NORTH.includes(culture) ? 'north' : SOUTH.includes(culture) ? 'south' : ['berber', 'egyptian'].includes(culture) ? 'africa' : 'east');

/** p: { name, sex: 'm'|'f', age, culture, faith, ruler: bool, colour: house colour, seed }. */
export function portrait(p, size = 64) {
  const r = rand(p.seed ?? `${p.name}|${p.sex}|${p.culture}`);
  const reg = region(p.culture);
  const skin = pick(r, SKIN[reg]);
  const old = p.age >= 50, child = p.age < 14, adult = p.age >= 16;
  const hair = old ? (p.age >= 62 ? '#d8d2c6' : '#9a948a') : pick(r, HAIR[reg]);
  const robe = p.colour || '#6b5f55';
  const ink = '#2a2420';
  const muslim = p.faith === 'sunni' || p.faith === 'shia';
  const scale = child ? 0.82 : 1;
  const hy = child ? 34 : 30;            // head centre
  const out = [];
  out.push(`<circle cx="32" cy="32" r="31" fill="#efe6d2" stroke="${ink}" stroke-width="1.2"/>`);
  out.push(`<clipPath id="c${hash(p.seed ?? p.name) % 100000}"><circle cx="32" cy="32" r="30"/></clipPath>`);
  const g = [];
  // Shoulders and robe, with a collar in the house's colour darkened.
  g.push(`<path d="M8 64 C9 50 18 45 32 45 C46 45 55 50 56 64 Z" fill="${robe}" stroke="${ink}" stroke-width="1"/>`);
  g.push(`<path d="M24 46 L32 53 L40 46" fill="none" stroke="${ink}" stroke-width="1" opacity=".6"/>`);
  // Neck and head.
  g.push(`<rect x="28" y="${hy + 8}" width="8" height="7" fill="${skin}" stroke="${ink}" stroke-width=".8"/>`);
  const hw = 10.5 * scale, hh = 12.5 * scale;
  // Hair behind the head (long for women and boys, short for men).
  // A girl's hair falls to her shoulders beside the face, never below the chin; a grown woman's
  // is under her veil.
  if (p.sex === 'f' && !adult) g.push(`<path d="M${32 - hw - 2} ${hy + hh - 2} L${32 - hw - 2} ${hy - 2} C${32 - hw - 2} ${hy - hh - 4} ${32 + hw + 2} ${hy - hh - 4} ${32 + hw + 2} ${hy - 2} L${32 + hw + 2} ${hy + hh - 2} L${32 + hw - 2} ${hy + hh - 2} L${32 + hw - 2} ${hy} L${32 - hw + 2} ${hy} L${32 - hw + 2} ${hy + hh - 2} Z" fill="${hair}" stroke="${ink}" stroke-width=".8"/>`);
  g.push(`<ellipse cx="32" cy="${hy}" rx="${hw}" ry="${hh}" fill="${skin}" stroke="${ink}" stroke-width="1"/>`);
  // Hair on top.
  if (p.sex === 'm' || muslim === false) g.push(`<path d="M${32 - hw} ${hy - 2} C${32 - hw} ${hy - hh - 3} ${32 + hw} ${hy - hh - 3} ${32 + hw} ${hy - 2} C${32 + hw - 3} ${hy - hh + 2} ${32 - hw + 3} ${hy - hh + 2} ${32 - hw} ${hy - 2} Z" fill="${hair}" stroke="${ink}" stroke-width=".8"/>`);
  // Face: brows, eyes, nose, mouth.
  const ey = hy - 1;
  g.push(`<path d="M${27.5} ${ey - 3} l3 -.6 M${33.5} ${ey - 3.6} l3 .6" stroke="${hair === '#d8d2c6' ? ink : hair}" stroke-width="1"/>`);
  g.push(`<circle cx="29" cy="${ey}" r="1" fill="${ink}"/><circle cx="35" cy="${ey}" r="1" fill="${ink}"/>`);
  g.push(`<path d="M32 ${ey + 1} l-1 4 l1.6 .3" fill="none" stroke="${ink}" stroke-width=".7" opacity=".7"/>`);
  g.push(`<path d="M29.5 ${ey + 7.5} q2.5 1 5 0" fill="none" stroke="#8a3b2e" stroke-width="1"/>`);
  if (old) g.push(`<path d="M26.5 ${ey + 2} l2 .6 M37.5 ${ey + 2} l-2 .6" stroke="${ink}" stroke-width=".5" opacity=".5"/>`);
  // A grown man's beard, fuller with the years and in the East.
  if (p.sex === 'm' && adult && (r() < 0.75 || old || reg === 'east' || muslim)) {
    const full = old || reg === 'east' || muslim || r() < 0.5;
    g.push(full
      ? `<path d="M${32 - hw + 1} ${hy + 1} C${32 - hw + 1} ${hy + hh + 7} ${32 + hw - 1} ${hy + hh + 7} ${32 + hw - 1} ${hy + 1} C${32 + 5} ${hy + 6} ${32 - 5} ${hy + 6} ${32 - hw + 1} ${hy + 1} Z" fill="${hair}" stroke="${ink}" stroke-width=".8"/>`
      : `<path d="M${28} ${hy + 8} q4 5 8 0" fill="${hair}" stroke="${ink}" stroke-width=".7"/>`);
    g.push(`<path d="M29.5 ${ey + 7.5} q2.5 1 5 0" fill="none" stroke="#5a2a20" stroke-width="1"/>`);
  }
  // Headwear: a veil for women, a turban for Muslim men of rank, a crown for the ruler.
  if (p.sex === 'f' && adult) g.push(`<path d="M${32 - hw - 3} ${hy + 10} C${32 - hw - 4} ${hy - hh - 6} ${32 + hw + 4} ${hy - hh - 6} ${32 + hw + 3} ${hy + 10} L${32 + hw} ${hy + 10} C${32 + hw} ${hy - hh + 1} ${32 - hw} ${hy - hh + 1} ${32 - hw} ${hy + 10} Z" fill="${muslim ? '#e9e2d2' : '#f6f0e2'}" stroke="${ink}" stroke-width=".8"/>`);
  if (p.sex === 'm' && muslim && adult) g.push(`<path d="M${32 - hw - 1.5} ${hy - 4} C${32 - hw - 2} ${hy - hh - 9} ${32 + hw + 2} ${hy - hh - 9} ${32 + hw + 1.5} ${hy - 4} C${32 + 4} ${hy - 7} ${32 - 4} ${hy - 7} ${32 - hw - 1.5} ${hy - 4} Z" fill="#f2ecdd" stroke="${ink}" stroke-width=".8"/><path d="M${32 - hw} ${hy - 7} q${hw} -5 ${2 * hw} 0" fill="none" stroke="${ink}" stroke-width=".5" opacity=".6"/>`);
  if (p.ruler) {
    const cy = hy - hh - (p.sex === 'm' && muslim ? 7 : 1);
    if (p.culture === 'greek') g.push(`<path d="M${32 - 9} ${cy + 4} L${32 - 9} ${cy - 3} Q32 ${cy - 8} ${32 + 9} ${cy - 3} L${32 + 9} ${cy + 4} Z" fill="#c9a227" stroke="${ink}" stroke-width=".8"/><path d="M${32 - 8} ${cy + 4} l0 7 M${32 + 8} ${cy + 4} l0 7" stroke="#c9a227" stroke-width="1.4"/><circle cx="32" cy="${cy - 2}" r="1.3" fill="#2e4a7d"/>`);
    else if (!(p.sex === 'm' && muslim)) g.push(`<path d="M${32 - 9} ${cy + 3} L${32 - 9} ${cy - 3} L${32 - 5} ${cy} L32 ${cy - 5} L${32 + 5} ${cy} L${32 + 9} ${cy - 3} L${32 + 9} ${cy + 3} Z" fill="#c9a227" stroke="${ink}" stroke-width=".8"/><circle cx="32" cy="${cy - 1}" r="1.1" fill="#9e1f4a"/>`);
    else g.push(`<circle cx="32" cy="${cy + 1}" r="1.8" fill="#c9a227" stroke="${ink}" stroke-width=".6"/>`);
  }
  out.push(`<g clip-path="url(#c${hash(p.seed ?? p.name) % 100000})">${g.join('')}</g>`);
  return `<svg class="portrait" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${String(p.name || '').replace(/"/g, '')}">${out.join('')}</svg>`;
}

// ---------------------------------------------------------------------------------------
// The pixel portraits (src/ui/pixel.js, FRAME-art B): an <img> at a whole-number scale, so every
// pixel stays crisp. Drawn once per person and kept.
import { genesFrom, pixelPortrait } from './pixel.js';
const CACHE = new Map();
/** p: { name, sex, age, culture, faith, rank, colour, genes | seed }; scale 1 is 80 x 100 css px. */
export function face(p, scale = 1) {
  const genes = p.genes || genesFrom(p.seed || p.name || 'x');
  const key = JSON.stringify([genes, p.name || '', p.sex, Math.floor(p.age / 4), p.culture, p.faith, p.rank, p.colour]);   // the name too: it sets one's own looks (pixel.js own)
  if (!CACHE.has(key)) CACHE.set(key, pixelPortrait({ ...p, genes }, 2).toDataURL());
  return `<img class="portrait pixel" src="${CACHE.get(key)}" width="${80 * scale}" height="${100 * scale}" alt="${String(p.name || '').replace(/"/g, '')}">`;
}
