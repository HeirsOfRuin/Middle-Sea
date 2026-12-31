// What the two early eras share while they are frameworks (docs/FRAME-era323.md, FRAME-era527.md;
// the author, 2026-12-31: "start the basic framework for the other 2 eras"): how a world is laid
// on 1100's 199 provinces, as 1347's first pass was.
//
// `held` lists who holds what; `people` a realm's [faith, culture]; `at` a province's own where it
// differs from its holder's, as [faith, culture, wealth, walls] (null keeps the rule). Where `at`
// is silent wealth is 1100's, no higher than `cap`, and 1 in the lands of peoples without towns.
// All wealth and walls are JUDGEMENT.

import { PROVINCES as P1100 } from './era1100.js';

export function layWorld({ era, held, people, at = {}, wild = [], cap = 2, hubs = [] }) {
  const owner = {}, far = new Set(wild);
  for (const [realm, pids] of Object.entries(held)) for (const pid of pids) {
    if (owner[pid]) throw new Error(`${era}: ${pid} held twice`);
    owner[pid] = realm;
  }
  for (const pid of Object.keys(owner)) if (!P1100.some((p) => p[0] === pid)) throw new Error(`${era}: no province ${pid}`);
  return P1100.map(([id, lat, lon, , , , dev, walls]) => {
    const o = owner[id], c = at[id] || [];
    if (!o) throw new Error(`${era}: no holder for ${id}`);
    const tribal = far.has(o);
    return [id, lat, lon, o, c[0] ?? people[o][0], c[1] ?? people[o][1], c[2] ?? (tribal ? 1 : Math.min(dev, cap)), c[3] ?? (tribal ? 0 : Math.min(walls, 2)), ...(hubs.includes(id) ? ['hub'] : [])];
  });
}
