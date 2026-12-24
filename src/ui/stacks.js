// Banners on the map, gathered so they can be read (the author, 2026-12-23: "Yes" to stacked
// banners with a count). In a wide war one province held four side by side, and neighbours'
// covered each other. One province shows at most one pennon a side: yours, the enemy's, everyone
// else's and the free companies'. The army you command always stands alone. Seen from afar, other
// houses' stacks that would cover each other are joined; yours never are, as you give them orders.

const kindOf = (a) => (a.company ? (a.foe ? 'raider' : 'company') : a.mine ? 'mine' : a.foe ? 'foe' : 'other');
const largest = (list) => list.reduce((b, a) => (a.men > b.men ? a : b));

/** armies: [{ pid, men, colour, mine, foe, company, selected }]; at: pid -> [x, y] on the screen;
 *  near: how close (px) two other houses' stacks may stand. Returns [{ pid, colour, mine, foe,
 *  company, selected, men, count }], drawn in this order (yours last, on top). */
export function stackArmies(armies, at, near = 24) {
  const byKey = new Map();
  armies.forEach((a, i) => {
    const key = a.selected ? `sel${i}` : `${a.pid}|${kindOf(a)}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(a);
  });
  // The biggest stack of a cluster keeps its place, and its neighbours come to it.
  const out = [];
  for (const list of [...byKey.values()].sort((x, y) => sum(y) - sum(x))) {
    const a = largest(list), p = at(a.pid);
    const host = a.mine || !p ? null : out.find((s) => {
      if (kindOf(s) !== kindOf(a) || s.pid === a.pid) return false;
      const q = at(s.pid);
      return q && Math.abs(q[0] - p[0]) < near && Math.abs(q[1] - p[1]) < near;
    });
    if (host) { host.men += sum(list); host.count += list.length; continue; }
    out.push({ pid: a.pid, colour: a.colour, mine: !!a.mine, foe: !!a.foe, company: !!a.company, selected: !!a.selected, men: sum(list), count: list.length });
  }
  const rank = { other: 0, company: 1, raider: 2, foe: 3, mine: 4 };
  return out.sort((a, b) => rank[kindOf(a)] - rank[kindOf(b)]);
}
const sum = (list) => list.reduce((n, a) => n + a.men, 0);
