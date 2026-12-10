// The page by day and by night (dark mode). The author, 2026-12-09: "Begin working on the dark
// mode".
//
// What is chosen: as the phone is set (the default), light, or dark. The choice is this
// device's, kept beside the guide's switch in localStorage, never in a save: a save is a
// contract and a page's colour is not part of the game.
//
// What changes: every colour on the screens is a token in styles.css, and :root[data-theme=
// "dark"] gives the night set. The map is drawn on a canvas from colours the screens work out
// for the day page (a realm's shade is its house colour mixed toward the parchment). By night
// tone() folds every pale colour down toward the dark ground and leaves strong colours as they
// are, so the order of things holds: your realm in its own colour, other realms in muted
// shades, land no one holds nearest the ground. It decides nothing and moves no number.

import { lsGet, lsSet, lsDel } from './storage.js';

const KEY = 'middlesea.theme';
const media = () => { try { return globalThis.matchMedia?.('(prefers-color-scheme: dark)') ?? null; } catch { return null; } };

/** 'auto', 'light' or 'dark'. */
export function chosen() {
  const t = lsGet(KEY);
  return t === 'light' || t === 'dark' ? t : 'auto';
}
/** True when the page is drawn by night. */
export function isDark() {
  const t = chosen();
  return t === 'dark' || (t === 'auto' && !!media()?.matches);
}
/** Sets data-theme on the root from the choice and the phone. */
export function applyTheme() {
  const root = globalThis.document?.documentElement;
  if (root) root.dataset.theme = isDark() ? 'dark' : 'light';
}
export function choose(t) {
  if (t === 'light' || t === 'dark') lsSet(KEY, t); else lsDel(KEY);
  applyTheme();
}
/** Calls back when the phone turns from day to night or back, while the choice follows it. */
export function onThemeChange(f) {
  const m = media();
  const go = () => { if (chosen() === 'auto') { applyTheme(); f(); } };
  if (m?.addEventListener) m.addEventListener('change', go); else m?.addListener?.(go);
}

// OKLab (Björn Ottosson, 2020): lightness that matches the eye, so a fold keeps a colour's hue.
const lin = (u) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);
const gam = (u) => (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055);
function toLab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363015264 * g + 0.0514770028 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromLab([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return '#' + rgb.map((u) => Math.round(Math.max(0, Math.min(1, gam(u))) * 255).toString(16).padStart(2, '0')).join('');
}

// The fold: a colour darker than KNEE keeps its lightness; one paler is folded down, the
// parchment (PAPER) landing on the night ground (GROUND). Folded colours lose a little chroma,
// as the day's faded shades do. Your own realm (own) is lifted to LIFT at least, so a dark house
// colour such as Byzantium's purple still stands clear of the ground.
const KNEE = 0.56, PAPER = 0.95, GROUND = 0.29, LIFT = 0.5;
const cache = new Map();
/** A map colour as the night page draws it; the same colour by day. Takes '#rrggbb'. */
export function tone(hex, own = false) {
  if (!isDark() || typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const k = hex + (own ? '!' : '');
  if (cache.has(k)) return cache.get(k);
  const [L, A, B] = toLab(hex);
  let out;
  if (L > KNEE) {
    const u = Math.min(1, (L - KNEE) / (PAPER - KNEE));
    const c = 1 - 0.35 * u;
    out = fromLab([KNEE - u * (KNEE - GROUND), A * c, B * c]);
  } else out = fromLab([L, A, B]);
  if (own) { const lab = toLab(out); if (lab[0] < LIFT) out = fromLab([LIFT, lab[1], lab[2]]); }
  cache.set(k, out);
  return out;
}
/** Every '#rrggbb' in a CSS value (a legend's swatch, a gradient) toned. */
export const toneAll = (s, own = false) => String(s).replace(/#[0-9a-f]{6}\b/gi, (h) => tone(h, own));
