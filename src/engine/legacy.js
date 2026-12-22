// Legacy, the ladder and the win.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { D } from '../data/tuning.js';
import { influence } from './trade.js';
import { objectiveBonus } from './objectives.js';
import { alive, boundTo, provsOf } from './world.js';

/** What one province is worth to Legacy: its wealth in 1100, and D.grownWeight of every level
 *  it has gained (or lost) since. Until 2026-12-01 only the 1100 wealth counted ("sitting idle
 *  is not a winning strategy"); round 11 found building then never paid good play (+1.1 +/-1.3
 *  points), and the author chose to count wealth grown at half weight ("I agree, go with 2"). */
export const worth = (p) => p.dev0 + D.grownWeight * (p.dev - p.dev0);
/** The weighted value of what a house holds now: held 1, bound 1/3, swayed 1/8, each times the
 *  province's worth (above). */
export function value(s, house, withSway = true) {
  const r = alive(s).find((x) => x.house === house);
  const v = parts(s, r, withSway); return v[0] + v[1] + v[2];
}
/** [held, bound, swayed], weighted, for a living realm. */
export function parts(s, r, withSway = true, inf = null) {
  if (!r) return [0, 0, 0];
  const v = [0, 0, 0];
  for (const pid of provsOf(s, r.id)) v[0] += worth(s.prov[pid]);
  for (const b of boundTo(s, r.id)) for (const pid of provsOf(s, b.id)) v[1] += D.boundWeight * worth(s.prov[pid]);
  if (withSway) for (const [pid, f] of (inf || influence(s)).get(r.id) || []) v[2] += D.swayWeight * f * worth(s.prov[pid]);
  return v;
}
/** Legacy: the century's weighted holdings over the house's holdings in 1100. 1.0 = held still. */
export function legacy(s, house) {
  const h = s.houses[house];
  // Measured against the house's 1100 holdings or legacyBase, whichever is larger: a house of
  // one town does not double its Legacy by taking a second.
  // Plus what the house's objectives (objectives.js) add, met as things stand.
  // A house the player founded (a new house or a lord) is measured against its own start, not
  // the floor of 6 (the author, 2026-11-30: half the thrones could not be won by a founded house).
  const own = s.founder && s.realms[s.player]?.house === house;
  return h && h.start > 0 ? h.sum / (Math.max(h.start, own ? D.legacyBaseFounded : D.legacyBase) * D.turns) + objectiveBonus(s, house) + (h.extra || 0) : 0;   // extra: the council's credit (late.js)
}
/** The ladder: every house that started with at least 4 of value, the player's excepted. */
export function ladder(s) {
  const mine = legacy(s, s.realms[s.player].house);
  const others = Object.values(s.houses).filter((h) => h.id !== s.realms[s.player].house && h.start >= 4).map((h) => legacy(s, h.id));
  const rank = 1 + others.filter((x) => x > mine).length;
  return { mine, rank, of: others.length + 1 };
}
/** A win: the house comes through to the era's end, has grown (Legacy at least winFloor: the
 *  author, "sitting idle the whole game is not a winning strategy"), and stands in the top
 *  ladderTop of the ladder. */
export function won(s) {
  if (!s.ended || s.ended.why !== 'era') return false;
  const l = ladder(s);
  return l.mine >= D.winFloor && l.rank <= Math.ceil(l.of * D.ladderTop);
}
export function great(s) { return won(s) && ladder(s).rank <= 3; }
export function score(s) {
  const inf = influence(s);
  for (const r of alive(s)) {
    const h = s.houses[r.house], v = parts(s, r, true, inf);
    h.sum += v[0] + v[1] + v[2];
    h.parts = (h.parts || [0, 0, 0]).map((x, i) => x + v[i]);
    // The ledger's history (views.js ledger): each house's weight in the world every
    // D.ledgerEvery turns, for the trend beside its name. Recorded only; no rule reads it.
    if (s.t % D.ledgerEvery === 0) (h.hist ||= []).push(Math.round(10 * (v[0] + v[1] + v[2])) / 10);
  }
}
