// Arms for every house: generated from a small grammar, seeded by the realm's id so they never
// change in a run (FRAME-phase3 E; DESIGN §7 promised them, after The Lists' heraldry.js).
//
// The field is the realm's own colour on the map (src/data/colours.js, the author's "Byzantium
// is the usual imperial purple"), so the arms and the map tint always agree. The second
// tincture keeps the rule of tincture: a light field takes a dark colour, a dark field a metal.
//
// JUDGEMENT, not sourced: heraldry spreads in the Latin West after about 1130, so in 1100 these
// are the signs a modern reader knows a house by, not arms anyone bore. Latin houses carry a
// shield; the Orthodox, Muslim, steppe and pagan houses a plain banner, and never a cross or a
// saltire. The eight playable houses are set by hand below and were checked by eye.
// Pure: no DOM. Returns data and an SVG string.

const METALS = { or: '#d4a82a', argent: '#eeeae0' };
const DARKS = { gules: '#a8282c', azure: '#24539e', sable: '#26221f', vert: '#2f6b3a' };
const SHIELD = ['perPale', 'perFess', 'perBend', 'quarterly', 'perChevron', 'fess', 'pale', 'bend', 'chevron', 'cross', 'saltire', 'chief', 'bordure', 'barry'];
const BANNER = ['perFess', 'fess', 'chief', 'bordure', 'pale', 'perPale', 'barry', 'base'];

// The eight playable houses, by hand. Jerusalem's gold on silver is the famous break of the rule
// of tincture (its later arms); Hungary's red and silver bars are the Árpáds' later arms;
// England's gold on red is the colour of its later lions, which the grammar has no beast for.
// The Fatimid banner is green with a white chief: their colours, not a flag anyone flew in 1100.
const SET = {
  jerusalem: { field: METALS.argent, div: 'cross', charge: METALS.or },
  hungary: { div: 'barry', charge: METALS.argent },
  castile: { div: 'quarterly', charge: METALS.or },
  sicily: { div: 'bend', charge: METALS.argent },
  byz: { div: 'bordure', charge: METALS.or },
  rum: { div: 'fess', charge: METALS.argent },
  england: { div: 'pale', charge: METALS.or },
  fatimid: { div: 'chief', charge: METALS.argent },
};

const hash = (s) => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const luma = (h) => { const [r, g, b] = rgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

/** A realm's arms: { shape, field, div, charge }. `colour` is its map colour; `faith` its faith. */
export function armsOf(id, colour, faith) {
  const shape = faith === 'latin' ? 'shield' : 'banner';
  const h = hash(id);
  const set = SET[id];
  const field = set?.field || colour;
  if (set) return { shape, field, div: set.div, charge: set.charge };
  const pool = shape === 'shield' ? SHIELD : BANNER;
  const div = pool[h % pool.length];
  // A light field (gold, sand, pale) is a metal: a colour goes on it. A dark one takes a metal.
  const charge = luma(field) > 0.5 ? Object.values(DARKS)[(h >> 4) % 4] : Object.values(METALS)[(h >> 4) % 2];
  return { shape, field, div, charge };
}

const SHAPES = {
  shield: 'M4,4 H96 V58 C96,90 72,108 50,116 C28,108 4,90 4,58 Z',
  banner: 'M14,6 H96 V98 H14 Z',
};

/** The arms as an SVG. `uid` keeps clip ids apart when several are on one screen. */
export function armsSvg(a, { size = 20, uid = 'a', label = '' } = {}) {
  const c = a.charge;
  const body = {
    perPale: `<rect x="50" y="0" width="50" height="120" fill="${c}"/>`,
    perFess: `<rect x="0" y="56" width="100" height="64" fill="${c}"/>`,
    base: `<rect x="0" y="72" width="100" height="48" fill="${c}"/>`,
    perBend: `<polygon points="0,0 100,120 0,120" fill="${c}"/>`,
    quarterly: `<rect x="50" y="0" width="50" height="56" fill="${c}"/><rect x="0" y="56" width="50" height="64" fill="${c}"/>`,
    perChevron: `<polygon points="0,110 50,48 100,110 100,120 0,120" fill="${c}"/>`,
    fess: `<rect x="0" y="40" width="100" height="26" fill="${c}"/>`,
    pale: `<rect x="40" y="0" width="26" height="120" fill="${c}"/>`,
    bend: `<line x1="0" y1="0" x2="100" y2="120" stroke="${c}" stroke-width="24"/>`,
    chevron: `<polyline points="2,100 50,44 98,100" fill="none" stroke="${c}" stroke-width="20"/>`,
    cross: `<rect x="39" y="0" width="22" height="120" fill="${c}"/><rect x="0" y="42" width="100" height="22" fill="${c}"/>`,
    saltire: `<line x1="0" y1="0" x2="100" y2="120" stroke="${c}" stroke-width="18"/><line x1="100" y1="0" x2="0" y2="120" stroke="${c}" stroke-width="18"/>`,
    chief: `<rect x="0" y="0" width="100" height="34" fill="${c}"/>`,
    bordure: `<path d="${SHAPES[a.shape]}" fill="none" stroke="${c}" stroke-width="22"/>`,
    barry: [18, 46, 74, 102].map((y) => `<rect x="0" y="${y}" width="100" height="14" fill="${c}"/>`).join(''),
  }[a.div] || '';
  const clip = `arms-${uid}`;
  const pole = a.shape === 'banner' ? '<line x1="9" y1="2" x2="9" y2="118" stroke="currentColor" stroke-opacity=".6" stroke-width="5"/>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="arms" width="${size}" height="${Math.round(size * 1.2)}" viewBox="0 0 100 120"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>`
    + `<defs><clipPath id="${clip}"><path d="${SHAPES[a.shape]}"/></clipPath></defs>${pole}`
    + `<g clip-path="url(#${clip})"><rect width="100" height="120" fill="${a.field}"/>${body}</g>`
    + `<path d="${SHAPES[a.shape]}" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="3"/></svg>`;
}
