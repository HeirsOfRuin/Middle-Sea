// Declaring war, the summer engagement, sieges and peace: one resolver for player, rivals and bots.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { HOLY } from '../data/era.js';
import { FAMILY } from '../data/faiths.js';
import { D } from '../data/tuning.js';
import { canBind } from './diplomacy.js';
import { ADJ, hops } from './geo.js';
import { garrison, toil, wayTo } from './strongholds.js';
import { holySpoils } from './holywar.js';
import { power, transfer } from './realm.js';
import { latin, prizeShare, sacrilege } from './papacy.js';
import { marshalMar } from './council.js';
import { maaMen } from './army.js';
import { streamFor } from './rng.js';
import { alliesOf, endPact, pactsOf, pactWith } from './pacts.js';
import { addAuth, addCard, adult, alive, bindTo, boundTo, crisis, inReach, neighbours, news, note, provsOf, small, tied } from './world.js';


/** May r go to war with x? */
export function canAttack(s, r, x) {
  if (!x || !x.alive || x.id === r.id) return false;
  if (r.over === x.id || x.over === r.id) return false;
  if (r.over && x.over === r.over) return false;
  if ((s.truce[[r.id, x.id].sort().join('|')] ?? -1) > s.t) return false;
  if (s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(x.id)) || (w.d.includes(r.id) && w.a.includes(x.id)))) return false;
  return true;
}
/** What a war on x is worth to r: x's land along r's border (its wealth, more for a holy city
 *  of r's faith or a province r's objectives aim at), scaled by how much stronger r is (to
 *  three times) and a fifth more against another faith. Rivals choose their war by it
 *  (policy.js), and the warning of a neighbour massing on the border names only a realm whose
 *  best prize is the player (matters.js). `aim`: { pids, realms } from the objectives, or none. */
export function prize(s, r, x, aim) {
  const ratio = power(s, r) / Math.max(1, power(s, x));
  let v = 0;
  for (const p of provsOf(s, x.id)) if (ADJ[p].some((q) => s.prov[q].owner === r.id)) v += s.prov[p].dev + (HOLY[p]?.includes(r.faith) ? 3 : 0) + (aim?.pids.has(p) ? D.objAim : 0);
  if (aim?.realms.has(x.id)) v += D.objAim;
  return v * (Math.min(ratio, 3) * (FAMILY[x.faith] !== FAMILY[r.faith] ? 1.2 : 1)) * prizeShare(r, x);
}
/** Whether r could press a war on x: what it would send against x's men at home with a garrison at
 *  their back. A rival with less declared all the same, and stood at its border till the war lapsed
 *  (about one war in ten; 16 games, 2026-12-29). */
export const canPress = (s, r, x) => D.commit * (r.men + D.army.maaPower * maaMen(r)) >= D.armies.meet * D.homeBonus * (small(s, x.id) ? D.small.home : 1) * (x.men + garrison(s, s.prov[x.capital]));
export function declare(s, r, x, holy = false) {
  if (!canAttack(s, r, x)) return null;
  if (s.wars.some((w) => w.a[0] === r.id)) return null;            // one offensive war at a time
  if (!holy && (r.rest ?? -1) > s.t) return null;                   // the realm is still worn from its last war
  if (!holy && !inReach(s, r, x, 'war')) return null;               // beyond reach (world.js reachOf); a vassal's liege always is
  const w = { a: [r.id], d: [x.id], t0: s.t, score: { a: 0, d: 0 }, sanctioned: holy, quiet: 0 };
  // A war on a partner breaks the pact (pacts.js): authority, infamy and a name for it.
  for (const p of pactsOf(s, r.id)) if (p.a === x.id || p.b === x.id) endPact(s, p, r.id, 'broken');
  // The defender's friends: its overlord, its bound realms, and tied houses near enough to care.
  const rng = streamFor(s.seed, s.t, 'allies:' + x.id);
  const friends = [];
  // The defender's allies are called first (pacts.js); one that will not come ends the alliance.
  for (const id of alliesOf(s, x.id)) {
    const f = s.realms[id];
    if (id === r.id || !canAttack(s, f, r)) continue;
    if (f.id === s.player) { addCard(s, { kind: 'ally', war: warKey(w), asks: x.id, foe: r.id, liege: false, alliance: true }); continue; }
    // An ally excused (at war already, or newly crowned) may stay out at no cost (FRAME-pace).
    if (excuse(s, f)) { if (rng.chance(D.pace.excused)) friends.push(f); continue; }
    if (rng.chance(D.pact.join)) friends.push(f); else endPact(s, pactWith(s, f.id, x.id, 'alliance'), f.id, 'refused');
  }
  if (x.over && s.realms[x.over]?.alive && x.over !== r.id) { const o = s.realms[x.over]; if (o.id === s.player || !excuse(s, o) || rng.chance(D.pace.excused)) friends.push(o); }
  for (const b of boundTo(s, x.id)) if (b.id !== r.id && b.loy >= D.boundDefend && rng.chance(b.loy / 100)) friends.push(b);
  for (const [id, u] of Object.entries(x.ties)) {
    const f = s.realms[id];
    if (u > 0 && f?.alive && f.id !== r.id && !tied(f, r) && hops(f.capital, x.capital) <= 4 && rng.chance(f.id !== s.player && excuse(s, f) ? 0.5 * D.pace.excused : 0.5)) friends.push(f);
  }
  // A realm that has grown fast frightens its neighbours: they may stand with its victim.
  if (!s.opts.noCoalition) for (const n of neighbours(s, r)) {
    if (n.id === x.id || n.over === r.id || tied(n, r) || s.wars.some((v) => v.a.includes(n.id) || v.d.includes(n.id))) continue;
    if (rng.chance(Math.min(D.fearMax, D.fear * (r.infamy || 0)))) { friends.push(n); if (r.id === s.player) s.stats.coalitions = (s.stats.coalitions || 0) + 1; }
  }
  // War on the pope (papacy.js): the Latin houses nearest Rome may stand with him, at most
  // D.papacy.joinMax (with no cap, 14 houses from England to Poland answered Sicily's war).
  if (x.pope && latin(r)) {
    const near = alive(s).filter((f) => latin(f) && f.id !== r.id && f.id !== x.id && !friends.includes(f) && f.over !== r.id && !tied(f, r) && canAttack(s, f, r) && hops(f.capital, D.papacy.seat) <= D.papacy.reach)
      .sort((a, b) => hops(a.capital, D.papacy.seat) - hops(b.capital, D.papacy.seat) || (a.id < b.id ? -1 : 1));
    let n = 0;
    for (const f of near) if (n < D.papacy.joinMax && rng.chance(D.papacy.join)) { friends.push(f); n++; }
  }
  // A small realm attacked by one far stronger may find a protector (tuning `small`): the
  // strongest house near it that is at peace and could fight the attacker. The player is asked.
  const guard = protectorOf(s, r, x, friends);
  if (guard && (guard.id === s.player || rng.chance(D.small.protect))) friends.push(guard);
  // A house at peace with the attacker by a pact stays out (unless it is the victim's ally).
  for (const f of friends) if (!w.d.includes(f.id) && canAttack(s, f, r) && (!pactWith(s, f.id, r.id) || pactWith(s, f.id, x.id, 'alliance'))) {
    // A call to the player is a card: the player chooses, as the summer begins (cards.js).
    if (f.id === s.player) { if (!(s.cards || []).some((c) => c.kind === 'ally' && c.war === warKey(w))) addCard(s, { kind: 'ally', war: warKey(w), asks: x.id, foe: r.id, liege: x.over === f.id, protector: f === guard && x.over !== f.id && !tied(f, x) }); continue; }
    w.d.push(f.id);
  }
  // The attacker's bound realms follow it.
  for (const b of boundTo(s, r.id)) if (!w.d.includes(b.id) && b.id !== x.id && b.loy >= D.boundAttack && rng.chance(b.loy / 100 * (b.id !== s.player && excuse(s, b) ? D.pace.excused : 1))) {
    // A lord's liege summons him: the player's card (cards.js), answered as the summer begins.
    if (b.id === s.player) { addCard(s, { kind: 'summons', war: warKey(w), liege: r.id, foe: x.id }); continue; }
    w.a.push(b.id);
  }
  s.wars.push(w);
  // A claim pressed by the chancellor (council.js) makes the war just: it costs no authority.
  // An excommunicate is fair game for the faithful (papacy.js): a Latin war on him costs nothing.
  if (!holy && !(r.claims?.[x.id] > s.t) && !(x.excom && latin(r))) addAuth(r, D.warDeclare);
  sacrilege(s, r, x, r.claims?.[x.id] > s.t);
  if (r.id === s.player) s.stats.wars++;
  if (x.id === s.player || w.d.includes(s.player)) {
    if (power(s, r) >= power(s, s.realms[s.player])) crisis(s, s.realms[s.player], 'attacked by a stronger realm');
  }
  note(s, r, 'war', { on: x.id }); note(s, x, 'attacked', { by: r.id });
  return w;
}

/** Why r may refuse a call to war at no cost (FRAME-pace), or null: it is at war already (`foe`
 *  names the first house against it), or its ruler was crowned within D.pace.crownTurns. */
export function excuse(s, r) {
  if (s.opts.noPace || !r) return null;
  // While the player's cards are answered, the excuse is the realm's as the cards came up: joining
  // the first call does not excuse the second (the bot, deciding from the screen, sees it so).
  if (s.cardExcuse && r.id === s.player) return s.cardExcuse.v;
  const w = s.wars.find((v) => v.a.includes(r.id) || v.d.includes(r.id));
  if (w) return { why: 'war', foe: w.a.includes(r.id) ? w.d[0] : w.a[0] };
  if ((r.crowned ?? -Infinity) + D.pace.crownTurns > s.t) return { why: 'crowned', since: r.crowned };
  return null;
}
/** The strength of a war's two sides, with `r` counted on `side` if it is not already in it
 *  (the odds an ally's call shows, and the bots read). */
export function sidesWith(s, w, r, side) {
  const sum = (ids) => ids.reduce((a, id) => a + (s.realms[id]?.alive ? power(s, s.realms[id]) : 0), 0);
  const a = [...w.a], d = [...w.d];
  if (r && !a.includes(r.id) && !d.includes(r.id)) (side === 'a' ? a : d).push(r.id);
  return { a: sum(a), d: sum(d) };
}
/** Whether a realm answers a call it is excused from: when the side it would join is at least
 *  D.pace.joinOdds times the other with it in it. */
export function joinExcused(s, w, r, side) {
  const o = sidesWith(s, w, r, side), other = side === 'a' ? 'd' : 'a';
  return o[side] >= D.pace.joinOdds * Math.max(1e-9, o[other]);
}

/** The house that may stand with small realm x against r (tuning `small`), or null: when r is at
 *  least D.small.ratio times as strong as x, the strongest realm within D.small.reach provinces of
 *  x's capital, not already its friend, at war with no one, free to fight r, with no pact with
 *  r and not tied to it, and at least D.small.match times as strong as r. */
export function protectorOf(s, r, x, friends = []) {
  if (!small(s, x.id)) return null;
  const pr = power(s, r);
  if (pr < D.small.ratio * power(s, x)) return null;
  let best = null, bp = 0;
  for (const f of Object.values(s.realms)) {
    if (!f.alive || f.id === r.id || f.id === x.id || friends.includes(f) || !canAttack(s, f, r)) continue;
    if (f.over === r.id || tied(f, r) || pactWith(s, f.id, r.id) || s.wars.some((v) => v.a.includes(f.id) || v.d.includes(f.id))) continue;
    if (hops(f.capital, x.capital) > D.small.reach) continue;
    const p = power(s, f);
    if (p >= D.small.match * pr && (p > bp || (p === bp && f.id < best.id))) { best = f; bp = p; }
  }
  return best;
}
/** Whether f answers a small realm's plea against r (the player's bot and rivals alike): it does
 *  when it is still at peace and at least D.small.match times as strong as r. */
export function willProtect(s, f, r) {
  const atWar = s.cardExcuse && f.id === s.player ? s.cardExcuse.war : s.wars.some((v) => v.a.includes(f.id) || v.d.includes(f.id));
  return !atWar && power(s, f) >= D.small.match * power(s, r);
}

/** The battle plans (FRAME-battle, approved): in a battle, a pitched battle catches a siege
 *  in its lines and a raid strung out, and breaks on a side holding strong ground. Without a
 *  battle, a siege digs in against a side that holds, a raid plunders one that holds, and a
 *  siege's town falls while the raiders ride (a raid against a siege takes half). */
export const BEATS = { pitched: ['siege', 'raid'], hold: ['pitched'], raid: [], siege: [] };
export const PLANS = Object.keys(BEATS);
const COUNTER = { pitched: 'hold', siege: 'pitched', raid: 'pitched', hold: 'raid' };
/** A side's plan this summer: its leader's order, else its policy's choice. A defender's
 *  "siege" is to sit behind its walls: it is read as holding. */
export function planOf(s, w, r, role, policies) {
  const o = w.orders?.[r.id];
  // With no order (a war begun this winter, or a player who gave none) the general fights a
  // pitched battle; a rival's policy chooses for it.
  // A player who gave no order keeps the army in winter quarters in winter.
  let p = o?.plan || (o?.stance === 'hold' ? 'hold' : null) || (r.id !== s.player && policies(r).plan ? policies(r).plan(s, r, w, role) : s.t % 2 === 0 ? 'hold' : 'pitched');
  if (!BEATS[p]) p = 'pitched';
  // A plan leaked by a traitor on the other side's council (council.js): this side knows it and
  // takes the plan that beats it.
  const opp = s.realms[w.a[0] === r.id ? w.d[0] : w.a[0]];
  if (opp && w.leaked?.[opp.id] > s.t) p = COUNTER[w.orders?.[opp.id]?.plan || 'pitched'];
  return role === 'def' && p === 'siege' ? 'hold' : p;
}
/** Who leads: the ruler in person (his martial, and his life at risk) or a captain. A ruler held
 *  prisoner (captive.js) cannot. */
export const leadsInPerson = (w, r) => !r.ruler.held && (w.orders?.[r.id]?.lead || (r.tasks?.marshal?.id === 'lead' && r.council?.marshal ? 'captain' : 'ruler')) === 'ruler';
/** The general's martial: the ruler's in person, else the marshal's (council.js), else a captain's. */
export const generalOf = (w, r) => (leadsInPerson(w, r) ? r.ruler.mar : marshalMar(r));
export const plansFor = (myAdv, planA, planD) => (myAdv ? { mine: planA, theirs: planD } : { mine: planD, theirs: planA });
/** Where a side can strike this summer, in the order its general would choose by himself:
 *  its own land the foe holds, a holy war's goal, then the foe's land along its border,
 *  softest first. */
export function targets(s, w, side) {
  const me = s.realms[w[side][0]], foe = s.realms[w[side === 'a' ? 'd' : 'a'][0]];
  if (!me || !foe) return [];
  const mine = (pid) => s.prov[pid].owner === me.id || s.prov[pid].occ === me.id;
  const back = provsOf(s, me.id).filter((pid) => s.prov[pid].occ === foe.id);
  const goal = w.holy && side === 'a' && s.prov[w.target]?.owner === foe.id && s.prov[w.target].occ !== me.id ? [w.target] : [];
  let cands = provsOf(s, foe.id).filter((pid) => s.prov[pid].occ !== me.id && (ADJ[pid].some(mine) || (w.holy && side === 'a' && (pid === w.target || ADJ[pid].includes(w.target)))));
  // War reaches further than the border (world.js reachOf): with no land touching, the nearest is struck.
  // Until 2026-12-29 such a war had no target, and ended as it began. Never in a holy war, whose
  // foe may live anywhere: the first version sent Cairo's army after the crusade's leader to Bohemia.
  if (!cands.length && !w.holy) {
    const own = provsOf(s, me.id), far = (pid) => Math.min(...own.map((q) => hops(q, pid)));
    const left = provsOf(s, foe.id).filter((pid) => s.prov[pid].occ !== me.id).map((pid) => [pid, far(pid)]), near = Math.min(...left.map((x) => x[1]));
    cands = left.filter((x) => x[1] === near).map((x) => x[0]);
  }
  // A province a stronghold shields cannot be held: the stronghold is struck instead (strongholds.js).
  const open = [...new Set(cands.map((pid) => wayTo(s, pid)))].filter((pid) => s.prov[pid].occ !== me.id);
  // A war for the throne is won at the other's seat: the nearest to it first (governors.js).
  const seat = (pid) => (w.claim ? hops(pid, foe.capital) : 0);
  open.sort((x, y) => seat(x) - seat(y) || toil(s, x) - toil(s, y) || (x < y ? -1 : 1));
  return [...new Set([...back, ...goal.map((pid) => wayTo(s, pid)), ...open])];
}
/** The side's target: its leader's order if it can still be struck, else the general's choice. */
export function pickTarget(s, w, side) {
  const list = targets(s, w, side);
  const aim = w.orders?.[w[side][0]]?.target;
  return aim && list.includes(aim) ? aim : list[0] ?? null;
}
/** How much of its army a realm sends to a war: the rule's share, scaled by its order. */
export function commitOf(w, id, base) {
  const k = w.orders?.[id]?.commit;
  return k ? Math.min(Math.max(base, D.commitMax), base * D.commitBy[k]) : base;
}
/** The key a war is known by in the player's orders: when it began and who leads each side. */
export const warKey = (w) => w.t0 + ':' + w.a[0] + ':' + w.d[0];
export function occupiedValue(s, w, side) {
  const me = s.realms[w[side][0]], foe = s.realms[w[side === 'a' ? 'd' : 'a'][0]];
  if (!me || !foe) return 0;
  const theirs = provsOf(s, foe.id);
  const tot = theirs.reduce((a, p) => a + s.prov[p].dev, 0) || 1;
  // Land held by any realm of the side counts (armies on the map: an ally's army takes towns too).
  return theirs.filter((p) => w[side].includes(s.prov[p].occ)).reduce((a, p) => a + s.prov[p].dev, 0) / tot;
}
/** Which side a peace now would favour: whoever holds more of the other's land, else whoever
 *  leads the score clearly; null for a white peace. */
const ahead = (oa, od, sa, sd) => (oa > od ? 'a' : od > oa ? 'd' : (sa > sd + 0.15 ? 'a' : sd > sa + 0.15 ? 'd' : null));
export function aheadIn(s, w) {
  const oa = occupiedValue(s, w, 'a'), od = occupiedValue(s, w, 'd');
  return ahead(oa, od, oa + w.score.a, od + w.score.d);
}
/** The half-years a war has been fought: from the day an army first stood on the enemy's land or met
 *  him (w.met), not from the declaration. The author, 2026-12-29: "make sure wars can't end before
 *  they begin". A war from before the rule that has a score is counted as met. */
export const metAt = (w) => w.met ?? (w.score.a || w.score.d ? w.t0 : null);
export const warAge = (s, w) => (metAt(w) === null ? 0 : s.t - metAt(w));
export function peaceCheck(s, w, sue = false) {
  if (w.talks) return;   // the player is naming terms (cards.js); the war waits on them
  const len = warAge(s, w);
  const live = w.a.length && w.d.length && s.realms[w.a[0]]?.alive && s.realms[w.d[0]]?.alive;
  const oa = live ? occupiedValue(s, w, 'a') : 0, od = live ? occupiedValue(s, w, 'd') : 0;
  const sa = oa + w.score.a, sd = od + w.score.d;
  const capFell = live && (w.a.includes(s.prov[s.realms[w.d[0]].capital].occ) || w.d.includes(s.prov[s.realms[w.a[0]].capital].occ));
  // A winner that chose to fight on is offered peace again only when it leads by more.
  const bar = Math.max(D.warScore, (w.fightOn ?? 0) + D.peace.again);
  const byScore = Math.max(sa, sd) - Math.min(sa, sd) >= bar;
  const forced = sue || !live || len >= D.warMax || capFell || ((w.idle ?? 0) >= D.whiteIdle && oa === 0 && od === 0)
    || (metAt(w) === null && s.t - w.t0 >= D.neverMet);   // declared, and never fought
  if (!forced && !byScore) return;
  // A war for the throne (governors.js): one seat falls, or neither can take the other's in
  // D.gov.claimMax half-years and he keeps what he holds. Until then there is no peace to be had.
  if (w.claim && live && s.t - w.t0 < D.gov.claimMax) return;
  const holyFailed = () => { if (w.holy && s.stats.holy[w.holyIdx]?.ok === null) { s.stats.holy[w.holyIdx].ok = false; news(s, 'holy war ended', { faith: w.holy, on: w.target, ok: false }); s.zeal[w.holy] = Math.max(0, s.zeal[w.holy] - D.zealFail); } };
  const mineIn = w.a.includes(s.player) ? 'a' : w.d.includes(s.player) ? 'd' : null;
  const told = (outcome, extra = {}) => { if (mineIn) note(s, s.realms[s.player], 'peace', { foe: w[mineIn === 'a' ? 'd' : 'a'][0] ?? null, outcome, ...extra }); };   // foe null: no one is left on that side (undefined does not survive a save)
  if (!live) { endWar(s, w); told('ended'); return holyFailed(); }
  const A = s.realms[w.a[0]], Dd = s.realms[w.d[0]];
  const winnerSide = ahead(oa, od, sa, sd);
  if (!winnerSide) {
    endWar(s, w);
    told('white');
    holyFailed();
    addAuth(A, D.warNothing);
    for (const p of Object.values(s.prov)) if (p.occ === A.id && p.owner === Dd.id || p.occ === Dd.id && p.owner === A.id) { p.occ = null; p.siege = 0; }
    return;
  }
  const W = winnerSide === 'a' ? A : Dd, L = winnerSide === 'a' ? Dd : A;
  const lead = Math.abs(sa - sd);
  // A holy war's outcome: zeal, Outremer, and the binding of the reluctant. Its spoils are the
  // land it holds, as before: a holy war is not haggled over.
  if (w.holy) {
    const held = provsOf(s, L.id);
    const occ = held.filter((p) => s.prov[p].occ === W.id && (p !== L.capital || held.length <= D.takeMax));
    const taken = [...occ].sort((x, y) => s.prov[y].dev - s.prov[x].dev || (x < y ? -1 : 1)).slice(0, lead >= D.crushing ? D.takeMax : 1);
    const ok = W.id === A.id && taken.includes(w.target);
    if (s.stats.holy[w.holyIdx]) s.stats.holy[w.holyIdx].ok = ok;
    news(s, 'holy war ended', { faith: w.holy, on: w.target, ok });
    const other = w.holy === 'latin' ? 'sunni' : 'latin';
    if (ok) s.zeal[other] = Math.min(100, s.zeal[other] + D.zealWin); else s.zeal[w.holy] = Math.max(0, s.zeal[w.holy] - D.zealFail);
    if (ok) {
      endWar(s, w); crown(s, w, W, L, winnerSide, told);
      for (const p of held) if (s.prov[p].occ === W.id && !taken.includes(p)) { s.prov[p].occ = null; s.prov[p].siege = 0; }
      for (const id of w.a) (s.holyWon ||= {})[id] = true;
      return holySpoils(s, w, A, Dd, taken);
    }
  }
  // The beaten side sues, and the war's score buys the terms (the author, 2026-12-02: "Score buys
  // terms"). Decided by the score alone, the winner may refuse and fight on.
  const offer = peaceOffer(s, w, W, L, lead);
  const canFight = !forced && !w.holy && len < D.warMax - 1;
  if (W.id === s.player) {
    w.talks = s.t;
    addCard(s, { kind: 'terms', foe: L.id, war: warKey(w), side: winnerSide, fight: canFight, ...offer });
    return;
  }
  if (canFight && s.fightOnOf?.(W, L, offer, w)) { w.fightOn = lead; return; }
  // The player beaten: the winner names its terms and the player answers them (the author,
  // 2026-12-02: "the peace talk is still the old system"). Land asked for can be bought back
  // with gold, and a peace decided by the score alone can be refused.
  if (L.id === s.player) {
    let terms = s.termsOf(W, L, offer.best);
    if (terms === 'bind' || (terms === 'annex' && !offer.best.length)) terms = offer.best.length ? 'annex' : 'tribute';
    w.talks = s.t;
    addCard(s, { kind: 'demand', ...demandOf(s, w, W, winnerSide, canFight, offer, terms) });
    return;
  }
  let terms = s.termsOf(W, L, offer.best);
  if (terms === 'bind' && (offer.bind === null || offer.bind > lead)) terms = 'annex';
  if (terms === 'annex' && !offer.best.length) terms = 'tribute';
  // A rival beaten answers as the player does (the author, 2026-12-03: rivals bargain too): it
  // gives the terms, buys land back, or refuses a peace the score alone decided and fights on.
  // Gold offered for land, the winner takes or turns down by its own policy.
  const ans = s.yieldOf ? s.yieldOf(L, W, demandOf(s, w, W, winnerSide, canFight, offer, terms), w) : 'accept';
  if (ans === 'fight' && canFight) { w.fightOn = lead; return; }
  let taken = terms === 'bind' ? [] : offer.best;
  if (terms === 'annex' && String(ans).startsWith('ransom:')) {
    const { kept, paid } = ransomed(s, L, taken, ans);
    if (kept.length && s.counterOf?.(W, L, kept) === 'gold') { L.gold -= paid; W.gold += paid; taken = taken.filter((p) => !kept.includes(p)); news(s, 'bought back', { who: L.id, from: W.id, n: kept.length, gold: paid }); }
  }
  endWar(s, w); crown(s, w, W, L, winnerSide, told);
  freeHeld(s, W, L, terms === 'annex' ? taken : []);
  settle(s, W, L, taken, terms);
}
/** A winner's terms as the beaten side sees them: the 'demand' card, and what a beaten rival's
 *  policy answers (policy.js yield). */
function demandOf(s, w, W, side, fight, offer, terms) {
  return { foe: W.id, war: warKey(w), side, fight, lead: offer.lead, terms, best: offer.best, tribute: offer.tribute,
    ransom: terms === 'annex' ? offer.best.map((id) => ({ id, gold: ransomOf(s, id) })) : [] };
}
/** The provinces of `take` a beaten realm keeps for gold by the answer `ransom:a,b`, as far as its
 *  treasury goes, and what they cost. */
function ransomed(s, L, take, ans) {
  const ids = String(ans).slice(7).split(','), kept = [];
  let paid = 0;
  for (const pid of take) { const g = ransomOf(s, pid); if (ids.includes(pid) && s.prov[pid].owner === L.id && L.gold >= paid + g) { paid += g; kept.push(pid); } }
  return { kept, paid };
}
/** A war taken off the board: its sieges end, a truce and a rest begin. */
function endWar(s, w) {
  const i = s.wars.indexOf(w);
  if (i >= 0) s.wars.splice(i, 1);
  delete w.talks;
  const A = s.realms[w.a[0]], Dd = s.realms[w.d[0]];
  if (!A || !Dd) return;
  for (const pid of [...provsOf(s, A.id), ...provsOf(s, Dd.id)]) if (!s.prov[pid].occ) s.prov[pid].siege = 0;   // a peace ends every siege
  s.truce[[A.id, Dd.id].sort().join('|')] = s.t + D.truce;
  A.rest = s.t + D.rest; Dd.rest = s.t + D.rest;
}
/** The winner's and the loser's authority, and the record of it. */
function crown(s, w, W, L, winnerSide, told) {
  told?.(w[winnerSide].includes(s.player) ? 'won' : 'lost', { winner: W.id });
  addAuth(W, D.warWon); addAuth(L, D.warLost);
  for (const id of w[winnerSide].slice(1)) if (s.realms[id]?.alive) addAuth(s.realms[id], 2);
  if (W.id === s.player) s.stats.warsWon++;
  if (L.id === s.player) { s.stats.warsLost++; crisis(s, L, 'war lost'); }
}
/** The loser's land the winner holds goes back, except what is taken. */
function freeHeld(s, W, L, taken) {
  for (const p of Object.values(s.prov)) if (p.owner === L.id && p.occ && !taken.includes(p.id)) { p.occ = null; p.siege = 0; }
  for (const p of Object.values(s.prov)) if (p.occ === L.id && p.owner === W.id) { p.occ = null; p.siege = 0; }
}

/** What a winner can ask at a peace, priced in the war's score (the author, 2026-12-02: "Score
 *  buys terms"). A province is priced by its share of the loser's wealth: held, at D.peace.held of
 *  it; under siege, between that and D.peace.open by how much of the siege is left; untouched, at
 *  D.peace.open. Only land held, besieged or on the border of the winner or of a house bound to it
 *  can be asked for (until 2026-12-29 on any ally's: the sultan took Calais by Flanders), and the
 *  capital only when it is held and little else is left. Binding costs D.peace.bind; tribute is
 *  always given. `best` is the richest land the score buys, at most D.takeMax provinces. */
export function peaceOffer(s, w, W, L, lead) {
  const theirs = provsOf(s, L.id);
  const tot = theirs.reduce((a, p) => a + s.prov[p].dev, 0) || 1;
  const side = w.a.includes(W.id) ? w.a : w.d;
  const own = (id) => id === W.id || s.realms[id]?.over === W.id;
  const ours = (pid) => own(s.prov[pid].owner) && !s.prov[pid].occ || own(s.prov[pid].occ);
  const land = [];
  for (const pid of L.pope ? [] : theirs) {   // the pope's land is never asked for (papacy.js)
    const p = s.prov[pid];
    const held = side.includes(p.occ), sieged = !held && p.siege > 0;
    // A small realm's capital can be asked for once held, or besieged (priced by the siege left), so
    // a winner can see it and fight on to finish the siege rather than settle for tribute (until
    // 2026-12-02 only once held: Jerusalem won three wars a century against one-town emirates and
    // took nothing).
    if (pid === L.capital && !((held || sieged) && theirs.length <= D.takeMax)) continue;
    if (!held && !sieged && !ADJ[pid].some(ours)) continue;
    const f = held ? D.peace.held : sieged ? D.peace.held + (1 - Math.min(1, p.siege)) * (D.peace.open - D.peace.held) : D.peace.open;
    land.push({ id: pid, state: held ? 'held' : sieged ? 'besieged' : 'open', siege: Math.round(Math.min(1, p.siege) * 100), price: Math.round(1000 * f * p.dev / tot) / 1000 });
  }
  land.sort((x, y) => s.prov[y.id].dev - s.prov[x.id].dev || x.price - y.price || (x.id < y.id ? -1 : 1));
  const r3 = Math.round(lead * 1000) / 1000;
  // A loser under D.peace.haggle of the winner's strength cannot bargain (the author, 2026-12-03:
  // "Bro, you are too weak to make demands!"): it gives the richest land that can be asked,
  // whatever the score. A stronger loser gives what the score buys.
  const haggle = canHaggle(s, W, L);
  const best = within(s, land, haggle ? r3 : Infinity);
  return { lead: r3, land, best, max: D.takeMax, haggle,
    bind: !L.over && L.id !== s.player && canBind(s, W, L) ? D.peace.bind : null,
    tribute: Math.round(Math.min(L.gold, D.tributePer * Math.max(1, best.length))) };
}
/** Whether a beaten realm is strong enough to bargain over the terms: its strength at least
 *  D.peace.haggle times the winner's. One rule for the player and every rival. */
export const canHaggle = (s, W, L) => power(s, L) >= D.peace.haggle * power(s, W);
/** The richest set of provinces from `land` whose price the score covers, at most D.takeMax:
 *  what a loser gives when asked for more than the score buys. */
export function within(s, land, lead) {
  let best = [], bestDev = 0, bestPrice = 0;
  const walk = (from, pick, price, dev) => {
    if (pick.length && (dev > bestDev || (dev === bestDev && price < bestPrice))) { best = pick; bestDev = dev; bestPrice = price; }
    if (pick.length >= D.takeMax) return;
    for (let i = from; i < land.length; i++) {
      const l = land[i];
      if (price + l.price <= lead + 1e-9) walk(i + 1, [...pick, l.id], price + l.price, dev + s.prov[l.id].dev);
    }
  };
  walk(0, [], 0, 0);
  return best;
}
/** A won peace's terms carried out: bind the loser, take the land, or take tribute. */
export function settle(s, W, L, taken, terms) {
  taken = [...taken];
  // The pope's land is never given in a peace (papacy.js): Rome taken is the taker's moment.
  if (L.pope) terms = 'tribute';
  for (const p of Object.values(s.prov)) if (p.occ === L.id && p.owner === W.id) { p.occ = null; p.siege = 0; }
  if (terms === 'tribute') {
    for (const pid of taken) { s.prov[pid].occ = null; s.prov[pid].siege = 0; }
    const g = Math.min(L.gold, D.tributePer * Math.max(1, taken.length));
    L.gold -= g; W.gold += g;
    note(s, W, 'tribute', { who: L.id, gold: Math.round(g) });
    return;
  }
  if (terms === 'bind' && L.id !== s.player && !L.over && canBind(s, W, L)) {
    for (const pid of taken) { s.prov[pid].occ = null; s.prov[pid].siege = 0; }
    bindTo(s, L, W.id, 40);
    for (const b of [...boundTo(s, L.id)]) bindTo(s, b, W.id);
    W.infamy = (W.infamy || 0) + D.infamyBind;
    if (W.id === s.player) s.stats.bound++;
    note(s, W, 'bound', { who: L.id });
    return;
  }
  // A liege rewards a lord who fought beside him (FRAME-newhouse A): with chance by favour, one
  // of the provinces taken is granted to the lord.
  const lord = s.realms[s.player];
  if (lord?.alive && lord.over === W.id && taken.length && W.id !== s.player && lordFought(s, lord, W)) {
    const rng = streamFor(s.seed, s.t, 'grant:' + W.id);
    if (rng.chance(D.grantChance * lord.loy / 100)) {
      const pid = [...taken].sort((a, b) => s.prov[a].dev - s.prov[b].dev || (a < b ? -1 : 1))[0];
      transfer(s, pid, lord.id); taken = taken.filter((p) => p !== pid);
      note(s, lord, 'granted', { at: pid, by: W.id });
    }
  }
  for (const pid of taken) {
    transfer(s, pid, W.id);
    W.infamy = (W.infamy || 0) + D.infamyAnnex;
    addAuth(W, D.annexAuth);
    if (W.id === s.player) s.stats.annexed++;
  }
  if (taken.length) note(s, W, 'annex', { n: taken.length, from: L.id });
}

/** The player's answer to the terms card (cards.js). `annex:a,b` asks for those provinces: within
 *  the war's score they are given; past it the loser gives the most it would (`within`), or
 *  tribute when the score buys none of them. `annex` takes the richest the score buys, `bind`
 *  binds the loser if the score covers it, `tribute` takes gold, `fight` refuses the peace and
 *  the war goes on (only when it was decided by the score). */
export function resolveTerms(s, W, c, ans) {
  const L = s.realms[c.foe];
  // The war waits in talks; a card carried from a save of version 3 has none (its war is over).
  const w = c.war ? s.wars.find((v) => v.talks !== undefined && warKey(v) === c.war) : null;
  if ((c.war && !w) || !L?.alive) { if (w) endWar(s, w); for (const p of Object.values(s.prov)) if (p.owner === c.foe && p.occ === W.id) { p.occ = null; p.siege = 0; } return; }
  let terms = String(ans || 'annex');
  if (terms === 'fight' && c.fight && w) { delete w.talks; w.fightOn = c.lead; note(s, W, 'fight on', { foe: L.id }); return; }
  let taken = c.best;
  if (terms.startsWith('annex:')) {
    const ids = terms.slice(6).split(',');
    const asked = c.land.filter((l) => ids.includes(l.id)).slice(0, c.max);
    const price = asked.reduce((a, l) => a + l.price, 0);
    taken = asked.map((l) => l.id);
    // Asked for more than the score buys: a loser too weak to bargain gives it all (a card from an
    // older save has no `haggle` and bargains, as it did); a stronger one offers what the score
    // buys, or tribute, on a card the player accepts or refuses to fight on (the author,
    // 2026-12-03: "the one who made the original demand should be able to either accept or
    // continue the war").
    if (asked.length && price > c.lead + 1e-9 && c.haggle !== false) {
      if (w) {
        addCard(s, { kind: 'haggle', foe: L.id, war: c.war, side: c.side, lead: c.lead, price: Math.round(1000 * price) / 1000, asked: taken,
          given: within(s, asked, c.lead), tribute: c.tribute, fight: warAge(s, w) < D.warMax - 1 });
        return;
      }
      taken = within(s, asked, c.lead);
    }
    terms = 'annex';
  }
  if (terms === 'fight' || (terms === 'bind' && (c.bind === null || c.bind > c.lead + 1e-9))) { terms = 'annex'; taken = c.best; }
  if (terms === 'annex' && !taken.length) terms = 'tribute';
  taken = taken.filter((p) => s.prov[p].owner === L.id);
  // The beaten rival answers by its policy, as every beaten realm does: it may refuse a peace the
  // score alone decided and fight on, or offer gold for land asked, which the player takes or
  // turns down on a 'counter' card (the author, 2026-12-03: "Yes, as a counter-offer").
  if (w && s.yieldOf) {
    const ans = s.yieldOf(L, W, { foe: W.id, war: c.war, side: c.side, fight: c.fight, lead: c.lead, terms, best: taken, tribute: c.tribute,
      ransom: terms === 'annex' ? taken.map((id) => ({ id, gold: ransomOf(s, id) })) : [] }, w);
    if (ans === 'fight' && c.fight) { delete w.talks; w.fightOn = c.lead; note(s, W, 'terms refused', { foe: L.id }); return; }
    if (terms === 'annex' && String(ans).startsWith('ransom:')) {
      const { kept, paid } = ransomed(s, L, taken, ans);
      // The gold offered is set aside at once, so the rival cannot spend it before the player answers.
      if (kept.length) { L.gold -= paid; addCard(s, { kind: 'counter', foe: L.id, war: c.war, side: c.side, take: taken, gold: paid, offer: kept.map((id) => ({ id, gold: ransomOf(s, id) })) }); return; }
    }
  }
  const tell = (outcome, extra = {}) => note(s, W, 'peace', { foe: L.id, outcome, ...extra });
  if (w) { endWar(s, w); crown(s, w, W, L, c.side, tell); }
  freeHeld(s, W, L, terms === 'annex' ? taken : []);
  settle(s, W, L, terms === 'annex' ? taken : terms === 'tribute' ? c.best : [], terms);
}
/** The player's answer to a beaten rival's counter-offer (a 'counter' card): `land` takes all that
 *  was asked, and the gold set aside goes back to the rival; `gold` takes that gold for the
 *  provinces offered, and the rest of the land. */
export function resolveCounter(s, W, c, ans) {
  const L = s.realms[c.foe];
  const w = s.wars.find((v) => v.talks !== undefined && warKey(v) === c.war);
  if (!w || !L?.alive) { if (w) endWar(s, w); for (const p of Object.values(s.prov)) if (p.owner === c.foe && p.occ === W.id) { p.occ = null; p.siege = 0; } return; }
  let taken = c.take.filter((p) => s.prov[p].owner === L.id);
  if (ans === 'gold') {
    W.gold += c.gold;
    taken = taken.filter((p) => !c.offer.some((x) => x.id === p));
    note(s, W, 'sold back', { foe: L.id, n: c.offer.length, gold: c.gold });
  } else L.gold += c.gold;
  const tell = (outcome, extra = {}) => note(s, W, 'peace', { foe: L.id, outcome, ...extra });
  endWar(s, w); crown(s, w, W, L, c.side, tell);
  freeHeld(s, W, L, taken);
  settle(s, W, L, taken, 'annex');
}
/** The player's answer to a beaten realm's bargain (a 'haggle' card): `accept` takes what it
 *  offers (the land the score buys, or tribute); `fight` refuses and the war goes on, asked again
 *  when the player leads by D.peace.again more. */
export function resolveHaggle(s, W, c, ans) {
  const L = s.realms[c.foe];
  const w = s.wars.find((v) => v.talks !== undefined && warKey(v) === c.war);
  if (!w || !L?.alive) { if (w) endWar(s, w); for (const p of Object.values(s.prov)) if (p.owner === c.foe && p.occ === W.id) { p.occ = null; p.siege = 0; } return; }
  if (ans === 'fight' && c.fight) { delete w.talks; w.fightOn = c.lead; note(s, W, 'bargain refused', { foe: L.id }); return; }
  const taken = c.given.filter((p) => s.prov[p].owner === L.id);
  note(s, W, 'countered', { foe: L.id, asked: c.asked.length, given: taken.length });
  const tell = (outcome, extra = {}) => note(s, W, 'peace', { foe: L.id, outcome, ...extra });
  endWar(s, w); crown(s, w, W, L, c.side, tell);
  freeHeld(s, W, L, taken);
  settle(s, W, L, taken, taken.length ? 'annex' : 'tribute');
}
/** What it costs the loser to keep a province the winner asks for: its wealth in gold. */
export const ransomOf = (s, pid) => Math.round(D.peace.ransom * s.prov[pid].dev);
/** The player's answer to a winner's demand (a 'demand' card): `accept` gives what was asked;
 *  `ransom:a,b` keeps those provinces for their gold, as far as the treasury goes; `fight` refuses
 *  the peace and the war goes on (only when it was decided by the score alone). */
export function resolveDemand(s, L, c, ans) {
  const W = s.realms[c.foe];
  const w = s.wars.find((v) => v.talks !== undefined && warKey(v) === c.war);
  if (!w || !W?.alive) { if (w) endWar(s, w); for (const p of Object.values(s.prov)) if (p.owner === L.id && p.occ === c.foe) { p.occ = null; p.siege = 0; } return; }
  const a = String(ans || 'accept');
  if (a === 'fight' && c.fight) { delete w.talks; w.fightOn = c.lead; note(s, L, 'refused terms', { foe: W.id }); return; }
  let take = c.terms === 'annex' ? c.best.filter((p) => s.prov[p].owner === L.id) : [];
  if (a.startsWith('ransom:') && take.length) {
    const { kept, paid } = ransomed(s, L, take, a);
    take = take.filter((p) => !kept.includes(p));
    L.gold -= paid; W.gold += paid;
    if (kept.length) note(s, L, 'ransomed', { foe: W.id, n: kept.length, gold: paid });
  }
  const tell = (outcome, extra = {}) => note(s, L, 'peace', { foe: W.id, outcome, ...extra });
  endWar(s, w); crown(s, w, W, L, c.side, tell);
  freeHeld(s, W, L, c.terms === 'annex' ? take : []);
  settle(s, W, L, c.terms === 'annex' ? take : c.best, c.terms);
}
/** The player's answer to a friend's call to arms: join the war, or refuse at a cost. */
export function resolveAlly(s, r, c, ans) {
  const w = s.wars.find((v) => warKey(v) === c.war);
  const foe = s.realms[c.foe], asks = s.realms[c.asks];
  if (ans === 'join' && w && foe?.alive && !w.d.includes(r.id) && !w.a.includes(r.id) && canAttack(s, r, foe)) { w.d.push(r.id); note(s, r, 'joined', { asks: c.asks, foe: c.foe }); return; }
  if (ans === 'join') return note(s, r, 'refused', { what: 'join', why: 'that war has ended' });
  // A small realm's plea to a protector, or a call the realm is excused from: refusing costs nothing.
  const ex = excuse(s, r);
  if (c.protector || ex) { note(s, r, 'stood aside', { asks: c.asks, foe: c.foe }); return; }
  // An ally that will not come: the alliance ends, at its own cost (pacts.js).
  if (c.alliance) { const p = pactWith(s, r.id, c.asks, 'alliance'); if (p) endPact(s, p, r.id, 'refused'); note(s, r, 'stood aside', { asks: c.asks, foe: c.foe }); return; }
  addAuth(r, -D.refuseAlly);
  if (asks?.alive && asks.over === r.id) asks.loy = Math.max(0, asks.loy - D.refuseLiegeLoy);
  else if (asks?.alive && tied(r, asks)) { delete r.ties[asks.id]; delete asks.ties[r.id]; }
  note(s, r, 'stood aside', { asks: c.asks, foe: c.foe });
}

/** Whether the player, a lord, fought beside the liege in the war just ended (recorded when the
 *  summons was answered). */
const lordFought = (s, lord, W) => (s.stats.foughtFor || []).includes(W.id);
/** The player's answer to the liege's summons: go to war beside him, or refuse at a cost. */
export function resolveSummons(s, r, c, ans) {
  const w = s.wars.find((v) => warKey(v) === c.war), foe = s.realms[c.foe];
  if (ans === 'join' && w && foe?.alive && !w.a.includes(r.id) && canAttack(s, r, foe)) {
    w.a.push(r.id); (s.stats.foughtFor ||= []).push(c.liege);
    note(s, r, 'answered summons', { liege: c.liege, foe: c.foe }); return;
  }
  if (ans === 'join') return note(s, r, 'refused', { what: 'join', why: 'that war has ended' });
  if (!excuse(s, r)) { r.loy = Math.max(0, r.loy - D.refuseLiege); addAuth(r, -2); }
  note(s, r, 'refused summons', { liege: c.liege, foe: c.foe });
}
