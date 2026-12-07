// Trading posts and proportional influence.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { D } from '../data/tuning.js';
import { ROUTES } from '../data/trade.js';
import { authOf } from './authority.js';
import { ADJ, hops } from './geo.js';
import { alive, boundTo, provsOf, tied } from './world.js';

/** A trading post's level, 1 (post) to 3 (quarter); its sway against a post of before 2026-12-02. */
export const postLevel = (r, pid) => r.postLv?.[pid] ?? 1;
export const postSway = (r, pid) => D.postLv.sway[postLevel(r, pid) - 1];
/** Why r cannot raise its post at pid a level now, or null (the price is D.postLv.cost[level]). */
export function cannotGrowPost(s, r, pid) {
  if (!(r.posts || []).includes(pid)) return 'you keep no post there';
  const lv = postLevel(r, pid), o = s.prov[pid].owner;
  if (lv >= D.postLv.cost.length) return 'it is a quarter already, the most a post can be';
  if (s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(o)) || (w.d.includes(r.id) && w.a.includes(o)))) return 'its holder is at war with you';
  if (lv + 1 === D.postLv.cost.length && !D.postLv.needs.some((id) => r.tech?.[id] !== undefined)) return 'a quarter needs a trade advance: fairs, the commenda, credit or the compass';
  return null;
}
/** How many trading posts abroad a realm can keep: its envoys and its standing. */
export const maxPosts = (s, r) => (s.opts.noTrade ? 0 : 1 + Math.floor(r.ruler.dip / D.postDip) + Math.floor(authOf(s, r) / D.postAuth));
/** Can r open a post at hub pid: someone else's hub, at peace with r, within D.postReach of r's
 *  land, or further down a route from one of r's posts of level D.postAlong or more (the author,
 *  2026-12-07: "trade posts further down the routes should become available to build posts at
 *  once you have a level 2 post somewhere. As Norway, I was stuck with only 2 posts"). */
export function canPost(s, r, pid) {
  const p = s.prov[pid], o = s.realms[p.owner];
  if (s.opts.noTrade || !p.hub || !o || o.id === r.id || (r.posts || []).includes(pid)) return false;
  if (s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(o.id)) || (w.d.includes(r.id) && w.a.includes(o.id)))) return false;
  return provsOf(s, r.id).some((q) => hops(q, pid) <= D.postReach) || alongRoute(r, pid);
}
/** Is hub pid on a route that runs through one of r's posts of level D.postAlong or more? */
export const alongRoute = (r, pid) => (r.posts || []).some((h) => postLevel(r, h) >= D.postAlong && ROUTES.some((rt) => rt.path.includes(h) && rt.path.includes(pid)));
/** How strongly a realm sways each province not its own or its bound realms': a home hub's
 *  neighbours (only while it trades abroad) 2, a post's hub 2 and its neighbours 1, a married
 *  house's land on its border 1. Sources add up, and are multiplied by the realm's trade
 *  network (hubs held and posts kept: its trade goods), its ruler's skill in trade, and its
 *  relations with the province's ruler (a married house trades more freely). */
export function swayed(s, r) {
  const out = new Map();
  if (s.opts.noSway) return out;
  const mine = new Set([r.id, ...boundTo(s, r.id).map((b) => b.id)]);
  const hubs = provsOf(s, r.id).filter((p) => s.prov[p].hub).length;
  const mult = (1 + D.tradeNet * (hubs + (r.posts || []).reduce((a, pid) => a + postSway(r, pid), 0))) * (1 + D.tradeSkill * ((r.ruler.stw + r.ruler.dip) / 2 - 5));
  const add = (pid, k) => {
    const o = s.prov[pid].owner;
    if (!mine.has(o)) out.set(pid, (out.get(pid) || 0) + k * mult * (s.realms[o] && tied(r, s.realms[o]) ? D.tradeTie : 1));
  };
  // A home hub sways its neighbours only while the realm keeps a trading network abroad:
  // owning a port is not trading (the author: sitting idle is not a winning strategy).
  if ((r.posts || []).length) for (const pid of provsOf(s, r.id)) if (s.prov[pid].hub && !s.opts.noHubs) for (const n of ADJ[pid]) add(n, 2);
  // A trading post abroad sways its hub and the land around it.
  // A post sways by its level (post, fondaco, quarter).
  for (const pid of r.posts || []) { const k = postSway(r, pid); add(pid, 2 * k); for (const n of ADJ[pid]) add(n, k); }
  // A marriage sways the tied house's land along your border, not its whole realm.
  for (const [id, until] of Object.entries(r.ties)) if (until > 0 && s.realms[id]?.alive && !mine.has(id)) for (const pid of provsOf(s, id)) if (ADJ[pid].some((n) => s.prov[n].owner === r.id)) add(pid, 1);
  return out;
}
/** Contested influence, proportional (the author, round 3: shares "based on the percentage of
 *  your Influence against all others", not a cheap 40% for second place). Each realm's share of
 *  a province's sway is its influence to the power D.swayPow over the sum of all of them; a
 *  realm under D.swayFloor of the leader's influence takes nothing. */
export function influence(s) {
  const by = new Map();
  for (const r of alive(s)) for (const [pid, k] of swayed(s, r)) { if (!by.has(pid)) by.set(pid, []); by.get(pid).push([r.id, k]); }
  const share = new Map();   // realm id -> [[pid, share], ...]
  for (const [pid, list] of by) {
    const give = (id, f) => { if (!share.has(id)) share.set(id, []); share.get(id).push([pid, f]); };
    if (s.opts.noContest || list.length === 1) { for (const [id] of list) give(id, 1); continue; }
    const top = Math.max(...list.map((x) => x[1]));
    const in_ = list.filter((x) => x[1] >= D.swayFloor * top);
    const sum = in_.reduce((a, x) => a + x[1] ** D.swayPow, 0);
    for (const [id, k] of in_) give(id, k ** D.swayPow / sum);
  }
  return share;
}
