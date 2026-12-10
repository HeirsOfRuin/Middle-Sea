// A ruler taken in battle (docs/FRAME-captive.md, approved 2026-12-09: "make this an event that
// can happen, instead of a king dying in battle, he can also be captured, like at Poitiers").
//
// A ruler leading in person in a lost battle dies 4% of the time, as before, and is taken 6%
// (D.captive.taken); a son leading the second army is taken on the same terms as he falls. The
// captor is the winning side's leader. A captive ruler is still the ruler: his realm is governed
// in his name while his authority falls (authFall a half-year); he cannot lead, marry or father
// children. Both sides decide on matters at court (matters.js 'captive', 'ransom', 'owed'): the
// player on the screen, every rival by its policy (policy.js matterAnswer), one rule for all.
//
// The state is on the person held: p.held = { by, t, price, ask, kept, left }:
//   by     the captor's realm        t      the half-year he was taken
//   price  the ransom named, gold    ask    the province asked instead
//   kept   when the captor last chose to keep him (asked again after D.captive.review)
//   left   when his realm last chose to leave him  (asked again after D.captive.review)
// and on a realm paying by instalments: r.ransom = { to, per, left, missed }.

import { D } from '../data/tuning.js';
import { income } from './realm.js';
import { hops } from './geo.js';
import { warBetween } from './armies.js';
import { addAuth, alive, news, note, provsOf } from './world.js';

const C = () => D.captive;
const r0 = (x) => Math.max(1, Math.round(x));

/** Whom realm `r` holds: [{ x: their realm, p: the person, who: 'ruler' | 'son' }]. */
export function heldBy(s, id) {
  const out = [];
  for (const x of alive(s)) {
    if (x.ruler.held?.by === id) out.push({ x, p: x.ruler, who: 'ruler' });
    for (const k of x.ruler.kids) if (k.held?.by === id) out.push({ x, p: k, who: 'son' });
  }
  return out;
}
/** Realm `r`'s own people held abroad, the ruler first. */
export function heldOf(r) {
  const out = r.ruler.held ? [{ p: r.ruler, who: 'ruler' }] : [];
  for (const k of r.ruler.kids) if (k.held) out.push({ p: k, who: 'son' });
  return out;
}
/** The person of realm x held by `by`, as a matter names him ('ruler' or 'son'). */
export function personOf(x, by, who) {
  if (!x?.alive) return null;
  if (who === 'ruler') return x.ruler.held?.by === by ? x.ruler : null;
  return x.ruler.kids.find((k) => k.held?.by === by) || null;
}

/** The world's captivities in numbers, for the measurement (FRAME-captive): every realm's. */
export const tally = (s, k) => { const c = (s.stats.capt ||= {}); c[k] = (c[k] || 0) + 1; };

/** Taken in battle by `captor`. */
export function take(s, r, p, captor, who) {
  p.held = { by: captor.id, t: s.t };
  if (who === 'son') delete p.army;
  if (r.id === s.player) s.stats.taken = (s.stats.taken || 0) + (who === 'ruler' ? 1 : 0);
  tally(s, 'taken ' + who);
  note(s, r, 'taken', { who, name: p.name ?? null, by: captor.id });
  note(s, captor, 'captor', { who, name: p.name ?? null, of: r.id });
  if (who === 'ruler' && r.id !== s.player && captor.id !== s.player) news(s, 'king taken', { who: r.id, by: captor.id });
}
/** Freed: `how` ransomed | instalments | ceded | escaped. */
export function free(s, r, p, who, how) {
  const by = p.held?.by;
  delete p.held;
  tally(s, 'freed ' + how);
  note(s, r, 'freed', { who, name: p.name ?? null, by, how });
  if (s.realms[by]) note(s, s.realms[by], 'released', { who, name: p.name ?? null, of: r.id, how });
}

/** The ransom a captor would name: D.captive.price half-years of the realm's income for its
 *  ruler, a share of that for a son. */
export const priceOf = (s, x, who) => r0(C().price * income(s, x) * (who === 'ruler' ? 1 : C().sonPrice));
/** The province a captor would ask instead of gold: the richest of the captive's realm that
 *  touches the captor's land, not its capital; null if none does. */
export function askOf(s, captor, x) {
  const mine = provsOf(s, captor.id);
  return provsOf(s, x.id).filter((pid) => pid !== x.capital && !s.prov[pid].occ && mine.some((q) => hops(pid, q) === 1))
    .sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1))[0] || null;
}

/** Each half-year, after the lives: a captor gone sets his captives free; a ruler held loses his
 *  hold on the realm; instalments are paid, or missed; a captive kept while the war goes on
 *  counts in the captor's favour. */
export function captivity(s) {
  for (const r of alive(s)) {
    for (const { p, who } of heldOf(r)) if (!s.realms[p.held.by]?.alive) free(s, r, p, who, 'escaped');
    const h = r.ruler.held;
    if (h) {
      addAuth(r, -C().authFall);
      const w = !h.price && !h.ask ? warBetween(s, r.id, h.by) : null;
      if (w) w.score[w.a.includes(h.by) ? 'a' : 'd'] += C().keepScore;
    }
    const due = r.ransom;
    if (due && !due.missed) {
      const to = s.realms[due.to];
      if (!to?.alive) { r.ransom = null; continue; }
      if (r.gold >= due.per) {
        r.gold -= due.per; to.gold += due.per; due.left--;
        if (due.left <= 0) { r.ransom = null; note(s, r, 'ransom paid', { to: to.id }); }
      } else { due.missed = true; note(s, r, 'ransom missed', { to: to.id, per: due.per, left: due.left }); }
    }
  }
}
