// Crusade and jihad: zeal, the call, the answer, Outremer, the orders (docs/FRAME-holywar.md).
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { sameObedience } from './late.js';
import { HOLY } from '../data/era.js';
import { FAMILY } from '../data/faiths.js';
import { D } from '../data/tuning.js';
import { authOf } from './authority.js';
import { ADJ, hops } from './geo.js';
import { newRealm, power, transfer } from './realm.js';
import { streamFor } from './rng.js';
import { canAttack, declare, warKey } from './war.js';
import { attitude } from './pacts.js';
import { parts } from './legacy.js';
import { influence } from './trade.js';
import { popeOf, restoreSeat } from './papacy.js';
import { addAuth, addCard, alive, bindTo, boundTo, neighbours, news, note, provsOf, tied } from './world.js';

/** A faith that loses land, or sees a holy place pass to another faith, burns hotter. */
export function zealOnLoss(s, pid, from, to) {
  if (s.opts.noHolyWar || !from || !to) return;
  if (pid === 'jerusalem') s.stats.jerChanges++;
  if (FAMILY[from.faith] === FAMILY[to.faith]) return;
  // Land of Outremer lost burns as a holy place does (Edessa, 1144, called the second crusade).
  const outremer = from.faith === 'latin' && pid !== 'jerusalem' && hops(pid, 'jerusalem') <= D.outremerHops;
  if (s.zeal[from.faith] !== undefined) s.zeal[from.faith] = Math.min(100, s.zeal[from.faith] + (outremer ? D.zealOutremer : D.zealProv));
  for (const f of HOLY[pid] || []) if (s.zeal[f] !== undefined && FAMILY[f] !== FAMILY[to.faith]) s.zeal[f] = Math.min(100, s.zeal[f] + (pid === 'jerusalem' ? D.zealJerusalem : D.zealHoly));
}

// ---------------------------------------------------------------------------------------
// Holy war (docs/FRAME-holywar.md): zeal, the call, the answer, and the military orders.
export const christian = (r) => FAMILY[r.faith] === 'christian';
export const muslim = (r) => FAMILY[r.faith] === 'muslim';
/** Men of the military orders fighting for r against a foe of another faith: a patron's chapter,
 *  and the garrison of a latin Jerusalem. */
export function orderMen(s, r) {
  if (s.opts.noOrders || !r || r.faith !== 'latin') return 0;
  return s.orders.reduce((m, o) => m + orderMenOf(s, o, r), 0);
}
/** One order's men fighting for r: its chapter if r is a patron (at the order's present strength),
 *  and the rest of the order, in the East, if r holds Jerusalem. */
export function orderMenOf(s, o, r) {
  if (s.opts.noOrders || !r || r.faith !== 'latin') return 0;
  const want = D.orderBase + D.orderZeal * s.zeal.latin + D.orderPatron * o.patrons.length;
  const chapter = D.chapterMen * Math.min(1, o.men / Math.max(0.1, want));
  return (o.patrons.includes(r.id) ? chapter : 0) + (s.prov.jerusalem.owner === r.id ? Math.max(0, o.men - chapter * o.patrons.length) : 0);
}
export function holyWinter(s, policies) {
  if (s.opts.noHolyWar) return;
  // Zeal cools in peace, but grows each winter while another faith holds Jerusalem.
  const jer = s.realms[s.prov.jerusalem.owner];
  for (const f of Object.keys(s.zeal)) s.zeal[f] = Math.min(100, Math.max(0, s.zeal[f] + (jer && FAMILY[jer.faith] !== FAMILY[f] ? D.zealGrievance[f] : -D.zealCool)));
  // The orders grow with latin zeal and their patrons' gold, and wither when zeal cools.
  for (const o of s.orders) {
    o.patrons = o.patrons.filter((id) => s.realms[id]?.alive && s.realms[id].patronOf === o.id);
    const want = s.t < D.orderFrom ? 0 : D.orderBase + D.orderZeal * s.zeal.latin + D.orderPatron * o.patrons.length;
    o.men += D.orderDrift * (want - o.men);
    s.stats.orderMenMax = Math.max(s.stats.orderMenMax, o.men);
  }
  for (const faith of ['latin', 'sunni']) holyCall(s, policies, faith);
}
export function holyTarget(s, caller, faith) {
  const owner = (pid) => s.realms[s.prov[pid].owner];
  const mineAdj = (pid) => ADJ[pid].some((n) => s.prov[n].owner === caller.id);
  if (faith === 'sunni') {
    // A jihad strikes the nearest Christian land; Jerusalem itself only from next door.
    if (christian(owner('jerusalem')) && ADJ.jerusalem.some((n) => s.prov[n].owner === caller.id)) return 'jerusalem';
    return s.order.filter((pid) => christian(owner(pid)) && mineAdj(pid)).sort((a, b) => s.prov[b].dev0 - s.prov[a].dev0 || (a < b ? -1 : 1))[0] || null;
  }
  if (caller.faith === 'orthodox') return s.order.filter((pid) => muslim(owner(pid)) && mineAdj(pid)).sort((a, b) => s.prov[b].dev0 - s.prov[a].dev0 || (a < b ? -1 : 1))[0] || null;
  // Rome in Muslim hands is the first cause of all (papacy.js), then Jerusalem.
  if (muslim(owner(D.papacy.seat)) && popeOf(s)) return D.papacy.seat;
  if (!christian(owner('jerusalem'))) return 'jerusalem';
  const latinAdj = (pid) => ADJ[pid].some((n) => owner(n)?.faith === 'latin');
  // The Holy Land first: a crusade defends Outremer before it seeks land nearer home.
  const score = (pid) => s.prov[pid].dev0 + (mineAdj(pid) ? 3 : 0) + (hops(pid, 'jerusalem') <= 3 ? D.holyLandFirst : 0) - 0.2 * hops(caller.capital, pid);
  return s.order.filter((pid) => muslim(owner(pid)) && latinAdj(pid)).sort((a, b) => score(b) - score(a) || (a < b ? -1 : 1))[0] || null;
}
/** Who may call, lead or answer a holy war of this faith: a latin realm, or an orthodox one
 *  facing Islam, for a crusade; a Sunni realm facing Christians, for a jihad. */
const canCall = (s, r, faith) => (faith === 'sunni' ? r.faith === 'sunni' && neighbours(s, r).some(christian) : (r.faith === 'latin' || (r.faith === 'orthodox' && neighbours(s, r).some(muslim))));
const E = () => D.elect;
/** A house's influence in the world: what it holds, binds and sways, weighted as Legacy weighs it. */
const weight = (s, r, inf) => { const v = parts(s, r, true, inf); return v[0] + v[1] + v[2]; };

/** The call (the author, 2026-12-02: "the top 4 influential houses of the religion should be
 *  offered a vote between them and 2 other leaders to be the war leader"). When zeal is high and
 *  a house of the faith has the authority to preach it (and, for a crusade, Rome grants it), the
 *  faith's four greatest houses by influence vote among themselves and the two best soldiers of
 *  the faith beyond them. A rival votes at once; the player, if one of the four, on a card. The
 *  votes are counted, weighed by each voter's influence, as the next half-year begins
 *  (holyElect), and the house chosen leads the war. */
export function holyCall(s, policies, faith) {
  if (s.zeal[faith] < D.zealCall || s.wars.some((w) => w.holy === faith) || s.elections?.[faith]) return;
  // A faith rests between its holy wars: no call within `D.holyRest` turns of its last.
  if (s.t - (s.holyLast?.[faith] ?? -Infinity) < D.holyRest) return;
  const rng = streamFor(s.seed, s.t, 'holy:' + faith);
  const can = (r) => canCall(s, r, faith);
  const preacher = alive(s).filter((r) => can(r) && authOf(s, r) >= D.callAuth && policies(r).holyCall !== false)
    .sort((a, b) => authOf(s, b) - authOf(s, a) || (a.id < b.id ? -1 : 1))[0];
  if (!preacher) return;
  if (faith === 'latin') {
    // A latin call goes through the pope (papacy.js), in Rome or in exile; with no pope, through
    // whoever holds Rome, if latin. A pope bound to the preacher grants it as his own.
    const rome = popeOf(s) || s.realms[s.prov.rome.owner];
    if (!rome || rome.faith !== 'latin') return;
    if (!rng.chance(D.romeGrant + (rome.id === preacher.id || tied(rome, preacher) || rome.over === preacher.id ? D.romeTie : 0))) return;
  }
  const inf = influence(s);
  // The vote is the faith's own: Byzantium may ask for a crusade, but the latin houses choose
  // who leads it.
  // In the Schism a Latin war is the caller's obedience's (late.js).
  const ofFaith = (r) => r.faith === faith && can(r) && sameObedience(s, r, preacher);
  const ok = (r) => ofFaith(r) && !s.wars.some((w) => w.a[0] === r.id) && holyTarget(s, r, faith);
  const pool = alive(s).filter(ofFaith);
  const voters = [...pool].sort((a, b) => weight(s, b, inf) - weight(s, a, inf) || (a.id < b.id ? -1 : 1)).slice(0, E().voters);
  const others = pool.filter((r) => !voters.includes(r) && ok(r)).sort((a, b) => b.ruler.mar - a.ruler.mar || weight(s, b, inf) - weight(s, a, inf) || (a.id < b.id ? -1 : 1)).slice(0, E().others);
  const cands = [...voters.filter(ok), ...others];
  if (!cands.length) return;
  const el = { faith, t: s.t, zeal: s.zeal[faith], preacher: preacher.id,
    voters: voters.map((v) => ({ id: v.id, weight: Math.round(100 * weight(s, v, inf)) / 100 })),
    cands: cands.map((c) => ({ id: c.id, weight: Math.round(100 * weight(s, c, inf)) / 100, mar: c.ruler.mar, target: holyTarget(s, c, faith) })), votes: {} };
  (s.elections ||= {})[faith] = el;
  for (const v of voters) {
    if (v.id === s.player) { addCard(s, { kind: 'vote', faith }); continue; }
    el.votes[v.id] = (policies(v).vote || voteFor)(s, v, el);
  }
  news(s, 'holy election', { faith, preacher: preacher.id, cands: el.cands.map((c) => c.id), voter: voters.some((v) => v.id === s.player) });
}
/** How a house votes: for the candidate it scores highest, itself counting for more; by its
 *  relations with each (pacts.js attitude), each one's influence, and its ruler's skill at war. */
export function voteFor(s, v, el) {
  const most = Math.max(...el.cands.map((c) => c.weight), 0.01);
  const score = (c) => {
    const r = s.realms[c.id];
    if (!r?.alive) return -Infinity;
    return (c.id === v.id ? E().self : E().att * attitude(s, v, r).score / 50) + E().infl * c.weight / most + E().mar * (r.ruler.mar - 5) / 5;
  };
  return [...el.cands].sort((a, b) => score(b) - score(a) || (a.id < b.id ? -1 : 1))[0]?.id ?? null;
}
/** The player's vote (a 'vote' card); an answer that names no candidate is not counted. */
export function resolveVote(s, r, c, ans) {
  const el = s.elections?.[c.faith];
  if (el && el.cands.some((x) => x.id === ans)) { el.votes[r.id] = ans; note(s, r, 'voted', { faith: c.faith, for: ans }); }
}
/** The count, as the half-year after the call begins: the votes weighed by each voter's
 *  influence; the house chosen declares the war on its target, and the faith is called to it. A
 *  house that can no longer lead it (gone, at war on its own account, no target) gives way to the
 *  next. */
export function holyElect(s, policies) {
  for (const faith of Object.keys(s.elections || {})) {
    const el = s.elections[faith];
    if (el.t >= s.t) continue;
    delete s.elections[faith];
    const tally = {};
    for (const v of el.voters) { const to = el.votes[v.id]; if (to) tally[to] = (tally[to] || 0) + v.weight; }
    const order = [...el.cands].sort((a, b) => (tally[b.id] || 0) - (tally[a.id] || 0) || b.weight - a.weight || (a.id < b.id ? -1 : 1));
    for (const c of order) {
      const leader = s.realms[c.id];
      if (!leader?.alive || s.wars.some((w) => w.a[0] === leader.id) || s.wars.some((w) => w.holy === faith)) continue;
      const target = holyTarget(s, leader, faith);
      if (!target) continue;
      const foe = s.realms[s.prov[target].owner];
      if (!foe || !canAttack(s, leader, foe)) continue;
      const total = el.voters.reduce((a, v) => a + v.weight, 0);
      news(s, 'holy elected', { faith, leader: leader.id, on: target, share: Math.round(100 * (tally[c.id] || 0) / Math.max(0.01, total)), mine: leader.id === s.player });
      launch(s, policies, faith, leader, target, foe, el.zeal);
      break;
    }
  }
}
/** The war begins: its leader declares it, and every realm of the faith within reach is called. */
function launch(s, policies, faith, caller, target, foe, z) {
  const w = declare(s, caller, foe, true);
  if (!w) return;
  s.zeal[faith] = Math.max(0, s.zeal[faith] - D.zealSpend);
  (s.holyLast ||= {})[faith] = s.t;
  w.holy = faith; w.target = target; w.zeal = z; w.shares = { [caller.id]: D.commit }; w.reluctant = [];
  w.holyIdx = s.stats.holy.length;
  s.stats.holy.push({ t: s.t, faith, caller: caller.id, by: caller.faith, target, ok: null, answered: 0 });
  if (caller.id === s.player) s.stats.calledBy = (s.stats.calledBy || 0) + 1;
  news(s, 'holy war', { faith, on: target, caller: caller.id, mine: caller.id === s.player });
  // The answer: every realm of the faith within reach, player and rivals alike.
  const pool = alive(s).filter((f) => f.id !== caller.id && !w.a.includes(f.id) && !w.d.includes(f.id)
    && (faith === 'sunni' ? f.faith === 'sunni' && hops(f.capital, target) <= D.jihadReach : f.faith === 'latin' && sameObedience(s, f, caller))
    && canAttack(s, f, foe));
  for (const f of pool) {
    // The player's answer is a card: the year stops for it (cards.js), and it is carried out
    // as the next half-year begins, before any army marches.
    if (f.id === s.player) { addCard(s, { kind: 'call', war: warKey(w), faith, on: target, caller: caller.id, foe: foe.id, zeal: z }); continue; }
    answerCall(s, f, w, foe, policies(f).answer ? policies(f).answer(s, f, w) : 'tenth', z);
  }
}
/** One realm's answer to a holy war's call: half, a tenth, its own frontier, or refusal. */
export function answerCall(s, f, w, foe, ans, z) {
  const faith = w.holy, target = w.target;
  {
    // A realm already at war can send no more than a tenth.
    if (ans === 'half' && s.wars.some((v) => v.a.includes(f.id) || v.d.includes(f.id))) ans = 'tenth';
    if (f.id === s.player) { s.stats.called++; s.stats.answers[ans] = (s.stats.answers[ans] || 0) + 1; note(s, f, 'answered', { answer: ans, faith, on: target }); }
    if (ans === 'home') {
      // Fight your own frontier under the cross (or for the faith): it counts as answering.
      const n = neighbours(s, f).filter((x) => FAMILY[x.faith] !== FAMILY[f.faith] && x.id !== foe.id && canAttack(s, f, x)).sort((a, b) => power(s, a) - power(s, b) || (a.id < b.id ? -1 : 1))[0];
      if (n && declare(s, f, n, true)) { addAuth(f, D.answerHome); w.reluctant.push(f.id); return; }
      ans = 'refuse';
    }
    if (ans === 'refuse') { addAuth(f, -z * D.refuseShame); w.reluctant.push(f.id); return; }
    const share = ans === 'half' ? 0.5 : 0.1;
    w.a.push(f.id); w.shares[f.id] = share;
    addAuth(f, ans === 'half' ? D.answerHalf : D.answerTenth);
    f.gold = Math.max(0, f.gold - (ans === 'half' ? D.roadGold : D.roadGold / 3));
    if (ans === 'tenth') w.reluctant.push(f.id);
    s.stats.holy[w.holyIdx].answered++;
    if (f.id === s.player) s.stats.crusades++;
  }
}

/** What a won holy war gives. A crusade far from home founds Outremer, bound to the leader's
 *  house; a crusade called for Byzantium may be kept by the crusaders; a jihad binds the
 *  neighbours who answered least. */
export function holySpoils(s, w, A, L, taken) {
  const rng = streamFor(s.seed, s.t, 'spoils');
  // Those who marched share the glory and the plunder, by the share they sent.
  const loot = taken.reduce((a, p) => a + s.prov[p].dev0, 0) * D.lootPerDev;
  for (const id of w.a.slice(1)) { const f = s.realms[id]; const sh = w.shares?.[id] || 0; if (f?.alive && sh) { addAuth(f, D.answerWon * sh / 0.5); f.gold += loot * sh; } }
  // Rome won back by a crusade goes to the pope (papacy.js), not to the crusader.
  const pope = popeOf(s);
  if (pope && w.holy === 'latin' && taken.includes(D.papacy.seat)) { restoreSeat(s, pope); taken = taken.filter((p) => p !== D.papacy.seat); }
  const near = (pid) => ADJ[pid].some((n) => s.prov[n].owner === A.id);
  const far = w.holy === 'latin' ? taken.filter((pid) => A.faith === 'orthodox' ? rng.chance(D.crusaderKeep) : !near(pid)) : [];
  for (const pid of taken.filter((p) => !far.includes(p))) { transfer(s, pid, A.id); A.infamy = (A.infamy || 0) + D.infamyAnnex; if (A.id === s.player) s.stats.annexed++; }
  if (far.length) {
    const nr = newRealm(s, far, rng, 'crusade');
    nr.faith = 'latin'; nr.culture = 'frankish';
    // Outremer is bound to the house that led, or, for a crusade called for Byzantium, to the
    // strongest latin realm that marched.
    const lord = A.faith === 'latin' ? A : w.a.map((id) => s.realms[id]).filter((x) => x?.alive && x.faith === 'latin').sort((a, b) => b.men - a.men || (a.id < b.id ? -1 : 1))[0];
    if (lord) { bindTo(s, nr, lord.id, 60); if (lord.id === s.player) s.stats.bound++; }
    note(s, lord || A, 'outremer', { at: far.join('+') });
  }
  if (w.holy === 'sunni') for (const id of w.reluctant) {
    const x = s.realms[id];
    if (!x?.alive || x.over || x.id === s.player || !neighbours(s, A).includes(x)) continue;
    if (provsOf(s, x.id).length <= D.bindMaxProvs && power(s, x) <= D.jihadBindRatio * power(s, A) && !boundTo(s, x.id).length && rng.chance(D.jihadBind)) {
      bindTo(s, x, A.id, 50); if (A.id === s.player) s.stats.bound++; note(s, A, 'unites', { who: x.id });
    }
  }
}
