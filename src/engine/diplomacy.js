// Marriage, vassals bound and folded in.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { FAMILY } from '../data/era1100.js';
import { D } from '../data/tuning.js';
import { power } from './realm.js';
import { addAuth, adult, bindTo, boundTo, bump, clamp, ended, note, provsOf, setOwner, tied } from './world.js';


export function marry(s, r, x, rng) {
  if (!x || !x.alive || x.id === r.id || tied(r, x)) return;
  if (FAMILY[r.faith] !== FAMILY[x.faith] || FAMILY[r.faith] === 'pagan') return;
  const nTies = (z) => Object.values(z.ties).filter((u) => u > 0).length;
  if (nTies(r) >= D.maxTies || nTies(x) >= D.maxTies) return;
  if (!rng.chance(D.marryAccept)) return;
  const until = s.t + D.tieTurns;
  r.ties[x.id] = until; x.ties[r.id] = until;
  if (!r.ruler.spouse && adult(r.ruler.age)) r.ruler.spouse = clamp(r.ruler.age - rng.range(0, 10), 16, 45);
  if (power(s, x) > power(s, r)) addAuth(r, D.marryUp);
  note(s, r, 'marriage', { with: x.id });
}
export function offerBond(s, r, x, rng) {
  if (!x || !x.alive || x.over || boundTo(s, x.id).length || x.id === s.player) return;
  if (!tied(r, x) || power(s, r) < 2.5 * power(s, x) || provsOf(s, x.id).length > 3) return;
  if (!rng.chance(0.3 + 0.04 * r.ruler.dip)) return;
  bindTo(s, x, r.id, 65); addAuth(r, 2);
  if (r.id === s.player) s.stats.bound++;
  note(s, r, 'bound', { who: x.id });
}
/** A beaten realm can be made to bend the knee only if it is small and much weaker. */
export function canBind(s, W, L) {
  return provsOf(s, L.id).length <= D.bindMaxProvs && power(s, L) <= D.bindRatio * power(s, W) && !boundTo(s, L.id).length;
}
export function integrate(s, r, x) {
  if (!x || !x.alive || x.over !== r.id || x.loy < D.integrateLoy || x.faith !== r.faith || x.id === s.player || s.t - (x.since ?? 0) < D.integrateAfter) return;
  const pids = provsOf(s, x.id);
  addAuth(r, D.annexAuth * pids.length);
  for (const pid of pids) { setOwner(s, pid, r.id); s.prov[pid].held = s.t - D.freshTurns / 2; s.prov[pid].loy = x.loy; }
  x.alive = false; bump(s); ended(s, 'integrated'); s.houses[x.house].end = s.houses[x.house].end ?? s.t;
  for (const b of [...boundTo(s, x.id)]) bindTo(s, b, r.id);
  if (r.id === s.player) s.stats.annexed += pids.length;
  note(s, r, 'integrate', { who: x.id, n: pids.length });
}
