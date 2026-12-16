// The map as a graph: land links from distance, sea lanes, and hops between provinces.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { PROVINCES, SEA, onEra } from '../data/era.js';
import { D } from '../data/tuning.js';


// ---------------------------------------------------------------------------------------
// The map (era data, no state).
export const km = (a, b) => {
  const r = Math.PI / 180, dl = (b[1] - a[1]) * r, dp = (b[2] - a[2]) * r;
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dp / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(x));
};
// Built from the era's provinces and lanes, and rebuilt IN PLACE when the era changes
// (src/data/era.js: the phone's bundle copies the reference, so it must stay the same object).
export const ADJ = {};
export const HOPS = {};
onEra(() => {
  const adj = Object.fromEntries(PROVINCES.map((p) => [p[0], new Set()]));
  for (const a of PROVINCES) for (const b of PROVINCES) if (a !== b && km(a, b) <= D.linkKm) adj[a[0]].add(b[0]);
  for (const [a, b] of SEA) { adj[a].add(b); adj[b].add(a); }
  const out = Object.fromEntries(Object.entries(adj).map(([k, v]) => [k, [...v].sort()]));
  const seen = new Set([PROVINCES[0][0]]), q = [PROVINCES[0][0]];
  while (q.length) for (const n of out[q.shift()]) if (!seen.has(n)) { seen.add(n); q.push(n); }
  if (seen.size !== PROVINCES.length) throw new Error('the map is not connected');
  for (const k of Object.keys(ADJ)) delete ADJ[k];
  Object.assign(ADJ, out);
  for (const k of Object.keys(HOPS)) delete HOPS[k];
  for (const [id] of PROVINCES) {
    const d = { [id]: 0 }, q2 = [id];
    while (q2.length) { const c = q2.shift(); for (const n of ADJ[c]) if (d[n] === undefined) { d[n] = d[c] + 1; q2.push(n); } }
    HOPS[id] = d;
  }
});
export const hops = (a, b) => HOPS[a][b];
