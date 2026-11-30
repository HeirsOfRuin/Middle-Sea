// Genes for the player's family's portraits (docs/FRAME-art.md B): small numbers that set a face's
// proportions and colouring. A child takes each from one parent, with a small chance of its own, so
// a family shares its looks. Drawn from their own random streams: they move no rule.
import { streamFor } from './rng.js';

const KEYS = ['width', 'jaw', 'eyes', 'nose', 'noseLen', 'mouth', 'brow'];
/** Fresh genes for someone new to the family (a founder, a spouse, a kinsman). */
export function newGenes(s, salt) {
  const r = streamFor(s.seed, s.t, 'genes:' + salt);
  const g = {};
  for (const k of KEYS) g[k] = Math.round(r.next() * 100) / 100;
  g.skin = r.range(0, 2); g.hair = r.range(0, 5); g.eye = r.range(0, 3); g.style = r.range(0, 3); g.beard = r.range(0, 3);
  return g;
}
/** A child's genes from its parents. */
export function childGenes(s, salt, a, b) {
  if (!a || !b) return newGenes(s, salt);
  const r = streamFor(s.seed, s.t, 'inherit:' + salt);
  const fresh = newGenes(s, salt + ':own');
  const g = {};
  for (const k of Object.keys(a)) g[k] = r.chance(0.08) ? fresh[k] : (r.chance(0.5) ? a : b)[k];
  return g;
}
