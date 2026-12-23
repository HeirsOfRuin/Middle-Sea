// Marriage, vassals bound and folded in.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { FAMILY } from '../data/faiths.js';
import { D } from '../data/tuning.js';
import { power } from './realm.js';
import { councilMarry } from './council.js';
import { newGenes } from './genes.js';
import { addAuth, adult, bindTo, boundTo, bump, christen, clamp, ended, inReach, note, provsOf, setOwner, tied } from './world.js';


export function marry(s, r, x, rng) {
  const no = (why) => note(s, r, 'refused', { what: 'marry', at: x?.id, why });
  if (!x || !x.alive || x.id === r.id) return no('there is no such house');
  if (tied(r, x)) return no('your houses are already tied by marriage');
  if (!inReach(s, r, x, 'envoy')) return no('they are beyond your reach');
  if (FAMILY[r.faith] !== FAMILY[x.faith] || FAMILY[r.faith] === 'pagan') return no('they will not marry outside their faith');
  if (r.pope || x.pope) return no('the pope does not marry');
  if (nTies(r) >= D.maxTies) return no(`your house is tied to ${D.maxTies} houses already`);
  if (nTies(x) >= D.maxTies) return no(`their house is tied to ${D.maxTies} houses already`);
  if (!rng.chance(D.marryAccept + councilMarry(r) + (r.courted?.[x.id] > s.t ? D.council.courtMarry : 0) + (r.feast > s.t ? D.matters.feastMarry : 0))) return no('they declined the match this winter');
  wed(s, r, x, rng);
}
/** Two houses tied by a marriage: the ruler wed if unwed, standing if the match is above you. */
export function wed(s, r, x, rng) {
  const until = s.t + D.tieTurns;
  r.ties[x.id] = until; x.ties[r.id] = until;
  if (!r.ruler.spouse && adult(r.ruler.age) && !r.ruler.held) {   // not a ruler held prisoner (captive.js)
    r.ruler.spouse = clamp(r.ruler.age - rng.range(0, 10), 16, 45);
    if (r.id === s.player) { r.ruler.spouseName = christen(s, r, r.ruler.sex === 'f' ? 'm' : 'f', x.culture, x.faith, 'wed'); r.ruler.spouseFrom = x.id; r.ruler.spouseGenes = newGenes(s, 'wed:' + x.id); }
  }
  if (power(s, x) > power(s, r)) addAuth(r, D.marryUp);
  note(s, r, 'marriage', { with: x.id });
}
/** How many houses a realm is tied to by marriage now. */
export const nTies = (z) => Object.values(z.ties).filter((u) => u > 0).length;
export function offerBond(s, r, x, rng) {
  const no = (why) => note(s, r, 'refused', { what: 'vassalize', at: x?.id, why });
  if (!x || !x.alive || x.over || boundTo(s, x.id).length || x.id === s.player) return no('they are bound to another, or hold vassals of their own');
  if (!tied(r, x)) return no('only a house tied to yours by marriage will hear it');
  if (!inReach(s, r, x, 'bind')) return no(`they are beyond your reach: a house is bound only within ${D.reach.bind} days' road of your own land`);
  if (power(s, r) < 2.5 * power(s, x)) return no('you are not two and a half times their strength');
  if (provsOf(s, x.id).length > 3) return no('they hold more than three provinces');
  if (!rng.chance(0.3 + 0.04 * r.ruler.dip)) return no('they refused this winter; a better diplomat is heard more often');
  bindTo(s, x, r.id, 65); addAuth(r, 2);
  if (r.id === s.player) s.stats.bound++;
  note(s, r, 'bound', { who: x.id });
}
/** A beaten realm can be made to bend the knee only if it is small and much weaker. */
export function canBind(s, W, L) {
  return !L.pope && provsOf(s, L.id).length <= D.bindMaxProvs && power(s, L) <= D.bindRatio * power(s, W) && !boundTo(s, L.id).length;
}
export function integrate(s, r, x) {
  const no = (why) => note(s, r, 'refused', { what: 'integrate', at: x?.id, why });
  if (!x || !x.alive || x.over !== r.id || x.id === s.player) return no('they are not bound to you');
  if (x.loy < D.integrateLoy) return no(`their loyalty is under ${D.integrateLoy}`);
  if (x.faith !== r.faith) return no('they do not share your faith');
  if (s.t - (x.since ?? 0) < D.integrateAfter) return no(`they have been bound under ${D.integrateAfter / 2} years`);
  const pids = provsOf(s, x.id);
  addAuth(r, D.annexAuth * pids.length);
  for (const pid of pids) { setOwner(s, pid, r.id); s.prov[pid].held = s.t - D.freshTurns / 2; s.prov[pid].loy = x.loy; }
  x.alive = false; bump(s); ended(s, 'integrated'); s.houses[x.house].end = s.houses[x.house].end ?? s.t;
  for (const b of [...boundTo(s, x.id)]) bindTo(s, b, r.id);
  if (r.id === s.player) s.stats.annexed += pids.length;
  note(s, r, 'integrate', { who: x.id, n: pids.length });
}
