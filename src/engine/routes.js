// Trade routes, ventures and charters (docs/FRAME-trade.md, approved 2026-11-29).
//
// A route's worth is the goods along it (src/data/trade.js), a little more for richer land. Each
// half-year a route that is not cut pays D.routeGold x its worth, shared at each of its hubs among
// the hub's holder and the realms that sway it (a trading post, a marriage, a nearby hub of
// their own: trade.js influence), a chartered realm counting double. This replaces the flat gold
// a hub and a post once paid. A route is cut while two realms holding neighbouring stretches of
// it are at war, or any province on it is occupied.
//
// A venture stakes gold on a route for a year; it comes back with the route's profit, half if
// the route is cut when it returns, and pirates may take a share. A charter, bought from a hub's
// holder, doubles a realm's weight there for a time; war with the holder breaks it.

import { GOOD_OF, GOODS, ROUTES } from '../data/trade.js';
import { D } from '../data/tuning.js';
import { streamFor } from './rng.js';
import { influence } from './trade.js';
import { alive, note, provsOf } from './world.js';
import { provFx, realmFx } from './tech.js';

const atWar = (s, a, b) => a !== b && s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));
export const goodOf = (pid) => GOOD_OF[pid] || 'grain';

/** A route's worth this half-year: its goods, a little more where the land is richer. */
export function routeValue(s, route) {
  return route.path.reduce((a, p) => a + GOODS[goodOf(p)] * (D.routeBase + D.routeDev * s.prov[p].dev), 0);
}
/** Why a route is cut, or null: a war between neighbouring stretches, or a province occupied. */
export function routeCut(s, route) {
  for (const p of route.path) if (s.prov[p].occ) return { at: p, why: 'occupied' };
  for (let i = 1; i < route.path.length; i++) {
    const a = s.prov[route.path[i - 1]].owner, b = s.prov[route.path[i]].owner;
    if (atWar(s, a, b)) return { at: route.path[i], why: 'war', a, b };
  }
  return null;
}
export const hubsOf = (s, route) => route.path.filter((p) => s.prov[p].hub);

/** A realm's ships or caravans on a route (the author, 2026-12-02): level 0 to 2. */
export const laneOf = (r, id) => r.lanes?.[id] || 0;
/** Why r cannot raise its ships or caravans on a route a level now, or null: it must hold a hub
 *  on the route or keep a post at one (the price is D.lane.cost[level]). */
export function cannotLane(s, r, id) {
  const route = ROUTES.find((x) => x.id === id);
  if (!route) return 'no such route';
  if (laneOf(r, id) >= D.lane.cost.length) return `your ${route.by === 'sea' ? 'fleet' : 'caravans'} there are at the most already`;
  const hubs = hubsOf(s, route);
  if (!hubs.some((h) => s.prov[h].owner === r.id || (r.posts || []).includes(h))) return 'you need a hub on the route, or a post at one';
  return null;
}

/** Each realm's weight at a hub: its holder D.holdWeight, every realm swaying it its share of
 *  the sway there x D.swayWeightTrade, doubled by a charter not broken by war. */
export function hubWeights(s, pid, inf) {
  const out = new Map();
  const holder = s.prov[pid].owner;
  if (!s.opts.noHubs) out.set(holder, D.holdWeight);
  for (const [id, list] of inf) for (const [q, f] of list) if (q === pid) {
    const r = s.realms[id];
    const charter = r?.charters?.[pid] > s.t && !atWar(s, id, holder) ? D.charterWeight : 1;
    out.set(id, (out.get(id) || 0) + f * D.swayWeightTrade * charter);
  }
  return out;
}

/** Every realm's route income this half-year, and each route's state (for the screen). */
export function tradeIncome(s) {
  const gold = {}, routes = [];
  if (s.opts.noTrade) return { gold, routes };
  const inf = influence(s);
  for (const route of ROUTES) {
    const cut = routeCut(s, route), value = routeValue(s, route), hubs = hubsOf(s, route);
    const pays = cut ? 0 : D.routeGold * value;
    const shares = {};
    for (const h of hubs) {
      const w = hubWeights(s, h, inf);
      const sum = [...w.values()].reduce((a, x) => a + x, 0) || 1;
      for (const [id, x] of w) shares[id] = (shares[id] || 0) + (x / sum) / hubs.length;
    }
    // Ships or caravans multiply a realm's share; the second level keeps part of it paid while
    // the route is cut.
    for (const [id, f] of Object.entries(shares)) {
      const lv = laneOf(s.realms[id] || {}, route.id), k = lv ? D.lane.share[lv - 1] : 1;
      const paid = cut ? (lv >= 2 ? D.routeGold * value * D.lane.guard : 0) : pays;
      if (paid) gold[id] = (gold[id] || 0) + paid * f * k;
    }
    routes.push({ id: route.id, value, cut, pays, shares });
  }
  return { gold, routes };
}

/** What a new trading post at hub pid would add to r's route gold a half-year, as the routes
 *  stand now (the screen shows it before the post is bought: the author, 2026-12-06, "trade is a
 *  hamper more than a help in certain areas, like Castile or England"). */
export function postGain(s, r, pid) {
  const before = tradeIncome(s).gold[r.id] || 0;
  (r.posts ||= []).push(pid);
  try { return Math.max(0, (tradeIncome(s).gold[r.id] || 0) - before) * (1 + realmFx(s, r, 'trade')); }
  finally { r.posts.pop(); }
}

/** The half-year's trade, carried out in economy(): route income into s.tradeIncome (read by
 *  income()), ventures that come home, and charters broken by war. */
export function tradeHalfYear(s) {
  const { gold } = tradeIncome(s);
  // Advances and buildings (tech.js): fairs and the compass raise a realm's share; a harbour and
  // a caravanserai pay their own.
  for (const r of alive(s)) {
    const k = realmFx(s, r, 'trade');
    let own = 0;
    for (const pid of provsOf(s, r.id)) if (!s.prov[pid].occ) own += provFx(s, s.prov[pid], r, 'tradeGold');
    if (k || own) gold[r.id] = (gold[r.id] || 0) * (1 + k) + own;
  }
  s.tradeIncome = Object.fromEntries(Object.entries(gold).map(([k, v]) => [k, Math.round(v * 100) / 100]));
  for (const r of alive(s)) {
    for (const [pid, until] of Object.entries(r.charters || {})) {
      if (until <= s.t) { delete r.charters[pid]; continue; }
      if (atWar(s, r.id, s.prov[pid].owner)) { delete r.charters[pid]; note(s, r, 'charter broken', { at: pid }); }
    }
    if (!r.ventures?.length) continue;
    const rng = streamFor(s.seed, s.t, 'venture:' + r.id);
    r.ventures = r.ventures.filter((v) => {
      if (v.back > s.t) return true;
      const route = ROUTES.find((x) => x.id === v.route);
      // A venture on a route its era no longer has (a save of 1347 from before its routes): the stake comes home.
      if (!route) { r.gold += v.gold; return false; }
      const cut = routeCut(s, route);
      let back = v.gold * (1 + D.ventureRate * routeValue(s, route) / D.ventureNorm * (1 + realmFx(s, r, 'venture')));
      const guarded = laneOf(r, v.route) >= 2;
      if (cut) back = v.gold * (guarded ? D.lane.cut : D.ventureCut);
      const pirates = rng.chance(D.piracy * (guarded ? D.lane.piracy : 1));
      if (pirates) back *= 1 - D.piracyTake;
      r.gold += back;
      note(s, r, 'venture', { route: v.route, gold: v.gold, back: Math.round(back), cut: !!cut, pirates });
      return false;
    });
  }
}

/** A venture staked this winter (paid by the winter's budget). */
export function stake(s, r, routeId, gold) {
  (r.ventures ||= []).push({ route: routeId, gold, at: s.t, back: s.t + D.ventureTurns });
}
/** A charter bought at a hub. */
export function charter(s, r, pid) {
  (r.charters ||= {})[pid] = s.t + D.charterTurns;
  note(s, r, 'charter', { at: pid, holder: s.prov[pid].owner });
}
/** Can r buy a charter at hub pid: someone else's, at peace with r, a hub r already sways. */
export function canCharter(s, r, pid, inf = influence(s)) {
  const p = s.prov[pid];
  if (!p?.hub || p.owner === r.id || atWar(s, r.id, p.owner) || r.charters?.[pid] > s.t) return false;
  return (inf.get(r.id) || []).some(([q]) => q === pid);
}
export { ROUTES };
