// Armies on the map (FRAME-turn B1, approved 2026-12-01; the working rules are the frame's
// "Step 2 as designed"). The author: "armies move up to 2 provinces a turn and 3 of just
// cavalry."
//
// An army is a share of its realm's men standing in a province. Armies are raised when a realm
// goes to war and go home when its last war ends. Each turn every army moves toward its
// destination (an order of the player's, or its general's judgement: the rule every rival's
// army follows), one province at a time and all together, stopping where a hostile army
// stands. Hostile armies in one province fight a battle; an army alone in an enemy province
// besieges it or raids it; an army in its own occupied province frees it. One rule for the
// player and every rival (game-building rule 7).

import { hired } from './late.js';
import { FAMILY } from '../data/faiths.js';
import { troopNames } from '../data/army.js';
import { D } from '../data/tuning.js';
import { ADJ, hops } from './geo.js';
import { orderMen, orderMenOf } from './holywar.js';
import { manpower } from './realm.js';
import { marshalMar } from './council.js';
import { captainOf } from './family.js';
import { take } from './captive.js';
import { provFx, realmFx } from './tech.js';
import { bleed, decisive, engineers, lightHorse, maaMen, maaWorth, regimentsOf } from './army.js';
import { streamFor } from './rng.js';
import { addAuth, adult, alive, crisis, note, provsOf, small } from './world.js';
import { BEATS, commitOf, generalOf, leadsInPerson, pickTarget, planOf, plansFor, warKey } from './war.js';

const HORSE = ['heavy', 'light'];
const sideOf = (w, id) => (w.a.includes(id) ? 'a' : w.d.includes(id) ? 'd' : null);
const warsOf = (s, id) => s.wars.filter((w) => w.a.includes(id) || w.d.includes(id));
/** The war in which realms x and y stand on opposite sides, if any. */
export function warBetween(s, x, y) {
  return s.wars.find((w) => (w.a.includes(x) && w.d.includes(y)) || (w.d.includes(x) && w.a.includes(y))) || null;
}
const hostile = (s, x, y) => x !== y && !!warBetween(s, x, y);
/** Realms on the same side as x in some war (or x itself). */
const friendly = (s, x, y) => x === y || s.wars.some((w) => { const k = sideOf(w, x); return k && w[k].includes(y); });

/** How many armies a realm fields: one per ten provinces, rounded up, at most three. */
export const armyCap = (s, r) => Math.max(1, Math.min(D.armies.max, Math.ceil(provsOf(s, r.id).length / D.armies.per)));
/** The share of its men a realm sends to its wars: its largest role's share (the war's leader,
 *  defender, ally, or a holy war's contingent), by the player's order on that war. */
function commitTotal(s, r) {
  let c = 0;
  for (const w of warsOf(s, r.id).filter((v) => !contingentIn(v, r.id))) {
    const side = sideOf(w, r.id), lead = w[side][0] === r.id;
    const base = w.shares?.[r.id] ?? (lead ? (side === 'a' ? D.commit : D.defCommit) : D.allyCommit);
    c = Math.max(c, commitOf(w, r.id, base));
  }
  return Math.min(1, c);
}
export const armiesOf = (s, id) => (s.armies || []).filter((a) => a.owner === id);
/** True when r serves war w as a holy war's contingent, not as its leader or a side's own. */
const contingentIn = (w, id) => !!(w.holy && w.a.includes(id) && w.a[0] !== id && w.shares?.[id]);
const homeArmies = (s, id) => armiesOf(s, id).filter((a) => a.own === undefined);
/** An army of horse alone: a steppe people's levy rides, and its regiments are all horse. */
const mounted = (s, r) => !!D.horse[r.culture] && regimentsOf(r).every((m) => HORSE.includes(m.type));
export const reachOf = (s, a) => (mounted(s, s.realms[a.owner]) ? D.armies.moveHorse : D.armies.move);

/** Each army's men, in thousands: its share of the realm's levy, its men-at-arms, and (against
 *  another faith) the military orders' knights, with the first army. */
export function armyMen(s, a) {
  const r = s.realms[a.owner];
  return levyOf(s, a) + maaMen(r) * a.maa;
}
/** An army's levy, in thousands: a holy war's contingent carries its own men, who have left the
 *  realm (the author, 2026-12-02: "their forces actually leave for it"); every other army is a
 *  share of the realm's men. */
export const levyOf = (s, a) => (a.own !== undefined ? a.own : (s.realms[a.owner]?.men || 0) * a.share);
/** The men away with holy wars' contingents, not at home to defend or to be counted. */
export const awayMen = (s, id) => (s.armies || []).reduce((m, a) => m + (a.owner === id && a.own !== undefined ? a.own : 0), 0);
/** The holy war a contingent serves, while its realm still marches in it. */
const servedBy = (s, a) => (a.holy ? s.wars.find((w) => w.holy && warKey(w) === a.holy && w.a.includes(a.owner) && w.a[0] !== a.owner) : null);
/** Armies whose war is over go home: a contingent's men rejoin its realm's levy. `keep(a)` says
 *  which armies stay. */
export function sendHome(s, keep) {
  if (!s.armies) return;
  s.armies = s.armies.filter((a) => {
    const stay = s.realms[a.owner]?.alive && keep(a) && (a.own === undefined || !!servedBy(s, a));
    if (!stay && a.own !== undefined && s.realms[a.owner]?.alive) s.realms[a.owner].men += a.own;
    return stay;
  });
}
const pairs = (s, list) => list.map((a) => [s.realms[a.owner], a]);

/** A realm that has lost the land to keep its armies folds the last raised into the others
 *  (their men are the realm's; muster shares them out again). After every campaign and peace. */
export function foldArmies(s) {
  if (!s.armies) return;
  for (const r of alive(s)) {
    const mine = homeArmies(s, r.id), n = armyCap(s, r);
    if (mine.length > n) { const drop = new Set(mine.slice(n).map((a) => a.id)); s.armies = s.armies.filter((a) => !drop.has(a.id)); }
  }
  s.armies = s.armies.filter((a) => s.realms[a.owner]?.alive);
}
/** Raise armies for realms at war that have none; send home those of realms at peace; share the
 *  men out again (losses, refills and mercenaries move the realm's men, and its armies with
 *  them). Muster: the capital first, then the provinces nearest the enemy. */
export function muster(s) {
  s.armies ||= [];
  sendHome(s, (a) => warsOf(s, a.owner).length > 0);
  for (const r of alive(s)) {
    const all = warsOf(s, r.id);
    if (!all.length) continue;
    // A holy war's contingent leaves the realm: its men are taken from the levy and march as an
    // army of their own to join the host, until the war ends (sendHome brings them home).
    for (const w of all.filter((v) => contingentIn(v, r.id))) {
      const key = warKey(w);
      if (armiesOf(s, r.id).some((a) => a.holy === key)) continue;
      const own = (r.men || 0) * Math.min(1, commitOf(w, r.id, w.shares[r.id]));
      r.men -= own;
      s.armies.push({ id: `${r.id}#${s.nextArmy = (s.nextArmy || 0) + 1}`, owner: r.id, at: r.capital, share: 0, own, maa: Math.min(1, w.shares[r.id]), holy: key, order: null, moved: false, n: 9 });
    }
    const wars = all.filter((v) => !contingentIn(v, r.id));
    if (!wars.length) continue;
    const mine = homeArmies(s, r.id);
    const n = armyCap(s, r);
    if (mine.length < n) {
      const own = provsOf(s, r.id).filter((p) => !s.prov[p].occ);
      const foes = wars.flatMap((w) => w[sideOf(w, r.id) === 'a' ? 'd' : 'a']);
      const near = (p) => Math.min(...foes.map((f) => s.realms[f]?.alive ? Math.min(...provsOf(s, f).map((q) => hops(p, q))) : 99));
      const spots = [r.capital, ...own.filter((p) => p !== r.capital).sort((x, y) => near(x) - near(y) || (x < y ? -1 : 1))];
      for (let i = mine.length; i < n; i++) {
        const at = s.prov[spots[i]] ? spots[i] : r.capital;
        s.armies.push({ id: `${r.id}#${s.nextArmy = (s.nextArmy || 0) + 1}`, owner: r.id, at, share: 0, maa: 0, order: null, moved: false });
      }
    }
    const list = homeArmies(s, r.id), c = commitTotal(s, r);
    const awayMaa = armiesOf(s, r.id).reduce((m, a) => m + (a.own !== undefined ? a.maa : 0), 0);
    list.forEach((a, i) => { a.share = c / list.length; a.maa = i === 0 ? Math.max(0, Math.min(c, 1 - awayMaa)) : 0; a.n = i; });
  }
}

/** The one estimate of a battle (rule 1): each side's strength as it would meet the other in
 *  `pid`, before luck, with each side's likely plan. The screens show it as odds, and every
 *  army's general decides by it. */
export function odds(s, mine, theirs, pid, plans = {}) {
  const side = (list, other, plan, home) => {
    const men = list.reduce((m, a) => m + levyOf(s, a), 0)
      + maaWorth(s, pairs(s, list).map(([r, a]) => [r, a.maa]), plan || 'pitched', pairs(s, other).map(([r, a]) => [r, a.maa]))
      + knightsFor(s, list, other);
    const gen = Math.max(0, ...list.map((a) => general(s, a)));
    const last = home && list.some((a) => s.realms[a.owner].capital === pid && s.prov[pid].owner === a.owner);
    const firm = (plan || 'pitched') === 'hold' ? 1 + realmFx(s, s.realms[list[0].owner], 'hold') : 1;   // Greek fire (tech.js)
    // The save's level: rivals fight harder against the player, and only against the player
    // (D.hard edge; FRAME-levels, the author, 2026-12-14), so wars between rivals go as before.
    const edge = s.opts.dials && !list.some((a) => a.owner === s.player) && other.some((a) => a.owner === s.player) ? s.opts.dials.edge : 1;
    return men * (1 + D.generalBonus * gen) * (home ? D.homeBonus * (small(s, s.prov[pid].owner) ? D.small.home : 1) : 1) * (last ? D.lastStand : 1) * firm * edge;
  };
  const owner = s.prov[pid].owner;
  const homeMine = mine.some((a) => friendly(s, a.owner, owner)), homeTheirs = theirs.some((a) => friendly(s, a.owner, owner));
  return { mine: side(mine, theirs, plans.mine, homeMine && !homeTheirs), theirs: side(theirs, mine, plans.theirs, homeTheirs && !homeMine) };
}
/** The military orders' knights fight with a realm's first army, and only against another faith. */
function knightsFor(s, list, other) {
  const foe = other[0] && s.realms[other[0].owner];
  if (!foe) return 0;
  return list.filter((a) => a.n === 0).reduce((m, a) => m + (FAMILY[foe.faith] !== FAMILY[s.realms[a.owner].faith] ? orderMen(s, s.realms[a.owner]) : 0), 0);
}
/** An army's general: the first is led by the ruler (or a captain, by the war orders), the
 *  second by a son given it (family.js) or else the marshal, a third by a captain. */
function general(s, a) {
  const r = s.realms[a.owner];
  const w = warsOf(s, r.id)[0];
  if (a.n === 0) return w ? generalOf(w, r) : r.ruler.mar;
  return a.n === 1 ? (captainOf(r)?.mar ?? marshalMar(r)) : D.captainMar;
}

/** A holy war's host: its leader's first army in the field. */
export const hostOf = (s, w) => (s.armies || []).find((a) => a.owner === w.a[0] && a.own === undefined && (a.n ?? 0) === 0) || null;

/** The next province on the shortest road from `from` to `to` (sea lanes included). */
export function stepToward(from, to) {
  if (from === to) return from;
  const d = hops(from, to);
  return ADJ[from].filter((n) => hops(n, to) === d - 1).sort()[0] || from;
}

/** Where an army goes this turn by its general's judgement: the rule every rival's army
 *  follows, and the player's when no order is given. Meet an invader in your land if the odds
 *  allow, else fall back on the capital; otherwise strike the war's target (a holy war's goal,
 *  the player's chosen target, or the softest border province); in winter keep to quarters
 *  unless far the stronger. */
export function judge(s, a, policies) {
  const r = s.realms[a.owner];
  const w = warsOf(s, r.id).find((v) => v.a[0] === r.id || v.d[0] === r.id) || warsOf(s, r.id)[0];
  if (!w) return a.at;
  const side = sideOf(w, r.id), foeSide = side === 'a' ? 'd' : 'a';
  const foes = (s.armies || []).filter((x) => hostile(s, r.id, x.owner));
  const mineHere = (pid) => (s.armies || []).filter((x) => x.owner === r.id && hops(x.at, pid) <= 1);
  // Invaders in our land, nearest first.
  const home = (pid) => s.prov[pid].owner === r.id;
  const invaders = foes.filter((x) => home(x.at)).sort((x, y) => hops(a.at, x.at) - hops(a.at, y.at) || (x.id < y.id ? -1 : 1));
  const winter = s.t % 2 === 0;
  if (invaders.length) {
    const t = invaders[0], at = t.at;
    const stack = foes.filter((x) => x.at === at);
    const o = odds(s, mineHere(a.at).length ? mineHere(a.at) : [a], stack, at);
    if (o.mine >= D.armies.meet * o.theirs) return at;
    return r.capital;
  }
  // A holy war's contingent marches to join the host (its leader's first army) and goes where
  // the host goes; with no host in the field it marches on the goal.
  if (a.own !== undefined) {
    const hw = servedBy(s, a);
    const host = hw && hostOf(s, hw);
    if (host) return host.at;
    return hw?.target && s.prov[hw.target].owner !== r.id ? hw.target : a.at;
  }
  if (w.holy && w.target && side === 'a' && s.prov[w.target].owner !== r.id) return w.target;
  // Winter: quarters, unless far the stronger.
  const enemyMen = w[foeSide].reduce((m, id) => m + (s.realms[id]?.men || 0), 0);
  if (winter && (r.men || 0) < D.winterNerve * enemyMen) return a.at;
  // Strike: the leader's target, or the general's choice; an ally follows its leader's target.
  const lead = w[side][0] === r.id ? r : s.realms[w[side][0]];
  const target = lead ? pickTarget(s, w, side) : null;
  if (!target) return a.at;
  // Do not walk into a stack that would beat us: wait where we are.
  const there = foes.filter((x) => x.at === target);
  if (there.length) { const o = odds(s, mineHere(a.at).length ? mineHere(a.at) : [a], there, target); if (o.mine < D.armies.meet * o.theirs) return a.at; }
  return target;
}

/** The gold a realm keeps back from mercenaries out of `gold`: `keep` (the standing order), or
 *  D.mercKeepShare of the treasury, whichever is more. */
export const mercKeepOf = (gold, keep) => Math.max(keep ?? D.mercKeep, D.mercKeepShare * gold);
/** The mercenaries (thousands) a realm at war hires from `gold`, keeping mercKeepOf back: up to
 *  half its levy again. Hired when it comes to more than half a thousand. The campaign hires by
 *  it, and the plan screen shows what it will take (views.js plan). */
export function mercsFor(s, r, gold, keep) {
  const room = D.mercMax * manpower(s, r.id) - Math.max(0, r.men - manpower(s, r.id));
  return Math.min(room, (gold - mercKeepOf(gold, keep)) / D.mercCost);
}

/** The campaign of one turn, in either season: mercenaries, muster, the march, battles,
 *  sieges, supply. */
export function campaign(s, policies) {
  const winter = s.t % 2 === 0;
  // Mercenaries: gold into men for a realm at war whose policy hires.
  for (const r of alive(s)) {
    if (!warsOf(s, r.id).length || policies(r).hire === false) continue;
    const k = mercsFor(s, r, r.gold, policies(r).hireKeep);
    if (k > 0.5) { r.men += k; r.gold -= k * D.mercCost; hired(s, r, k); if (r.id === s.player) s.stats.mercs = (s.stats.mercs || 0) + k; }
  }
  // The armed pilgrimage: a latin realm holding Jerusalem is sent men every summer.
  const jh = s.realms[s.prov.jerusalem.owner];
  if (!winter && jh && jh.faith === 'latin' && !s.opts.noOrders && !s.opts.noHolyWar) jh.men = Math.min(jh.men + D.pilgrims, manpower(s, jh.id) + D.pilgrimCap);
  muster(s);
  for (const w of s.wars) w.idle = (w.idle ?? 0) + 1;
  // Destinations: a standing order, or the general's judgement. A war in its first turn gathers.
  const fresh = (a) => warsOf(s, a.owner).every((w) => w.t0 >= s.t);
  for (const a of s.armies) {
    a.moved = false; a.stop = false;
    if (fresh(a)) { a.dest = a.at; continue; }
    // A new ruler riding the realm keeps the armies where they stand this half-year (FRAME-crown).
    if ((s.realms[a.owner]?.still ?? -1) >= s.t) { a.dest = a.at; continue; }
    const o = a.order;
    a.dest = o?.to && s.prov[o.to] ? o.to : o?.hold ? a.at : judge(s, a, policies);
  }
  // A contingent that has joined the host marches with it.
  for (const a of s.armies) {
    if (a.own === undefined || fresh(a)) continue;
    const hw = servedBy(s, a), host = hw && hostOf(s, hw);
    if (host && host.at === a.at) a.dest = host.dest;
  }
  // The march: one province at a time, every army together; contact stops both.
  const steps = Math.max(D.armies.move, D.armies.moveHorse);
  for (let k = 0; k < steps; k++) {
    for (const a of s.armies) {
      if (a.stop || a.at === a.dest || k >= reachOf(s, a)) continue;
      a.at = stepToward(a.at, a.dest); a.moved = true;
    }
    for (const a of s.armies) if (s.armies.some((b) => b.at === a.at && hostile(s, a.owner, b.owner))) a.stop = true;
  }
  // An order to march ends where it arrives: the army holds there.
  for (const a of s.armies) if (a.order?.to && a.at === a.order.to) a.order = { hold: true };
  // Winter: a march costs men.
  if (winter) for (const a of s.armies) if (a.moved) loseMen(s, a, D.winterLoss);
  // Supply: far from friendly land, an army hungers.
  for (const a of s.armies) {
    const near = Math.min(...Object.keys(s.prov).filter((p) => friendly(s, a.owner, s.prov[p].owner) && !s.prov[p].occ).map((p) => hops(a.at, p)));
    if (near > D.armies.supplyHops) loseMen(s, a, D.supplyLoss);
  }
  // Battles, province by province, in the map's order.
  for (const pid of s.order) {
    const here = s.armies.filter((a) => a.at === pid);
    if (here.length < 2) continue;
    const pair = here.flatMap((a) => here.filter((b) => hostile(s, a.owner, b.owner)).map((b) => [a, b]))[0];
    if (!pair) continue;
    battle(s, pid, pair[0], pair[1], policies);
  }
  // Sieges, raids, and the freeing of occupied land.
  for (const pid of s.order) {
    const here = s.armies.filter((a) => a.at === pid);
    const p = s.prov[pid];
    const besieged = here.length && here.some((a) => hostile(s, a.owner, p.owner) && !friendly(s, a.owner, p.occ ?? '§'));
    if (!here.length) { if (!p.occ) p.siege = 0; continue; }
    if (p.occ && here.some((a) => friendly(s, a.owner, p.owner)) && !here.some((a) => hostile(s, a.owner, p.owner))) {
      const a = here.find((x) => friendly(s, x.owner, p.owner));
      const w = warBetween(s, a.owner, p.occ);
      p.occ = null; p.siege = 0; if (w) w.idle = 0;
      tell(s, w, a, { at: pid, by: a.owner, won: true, freed: true });
      continue;
    }
    if (!besieged) { if (!p.occ) p.siege = 0; continue; }
    siege(s, pid, here.filter((a) => hostile(s, a.owner, p.owner)));
  }
  s.armies = s.armies.filter((a) => (a.own !== undefined ? armyMen(s, a) > 0.02 : armyMen(s, a) > 0.02 || s.realms[a.owner]?.men > 0.05));
}

/** An army's losses: `f` of its levy, and of its regiments by how each met the enemy when a
 *  battle is given (army.js lossOf). Returns the levy and regiments lost. */
function loseMen(s, a, f, fight = null) {
  const r = s.realms[a.owner];
  const levy0 = a.own !== undefined ? a.own : r.men * a.share;
  if (a.own !== undefined) a.own *= 1 - f; else r.men *= 1 - f * a.share;
  return { levy: levy0 * f, regs: bleed(r, f * a.maa, fight) };
}

/** The battle at `pid` between the side of army x and the side of army y. */
function battle(s, pid, x, y, policies) {
  const w = warBetween(s, x.owner, y.owner);
  const sx = sideOf(w, x.owner), sy = sx === 'a' ? 'd' : 'a';
  const all = s.armies.filter((a) => a.at === pid);
  const side = { [sx]: all.filter((a) => w[sx].includes(a.owner)), [sy]: all.filter((a) => w[sy].includes(a.owner)) };
  // The side whose land this is defends; on neutral ground, the war's defender.
  const owner = s.prov[pid].owner;
  const def = w.d.includes(owner) || friendly(s, w.d[0], owner) ? 'd' : w.a.includes(owner) ? 'a' : 'd';
  const adv = def === 'a' ? 'd' : 'a';
  const lead = { a: s.realms[w.a[0]], d: s.realms[w.d[0]] };
  const rng = streamFor(s.seed, s.t, 'battle:' + w.t0 + ':' + w.a[0] + ':' + w.d[0] + ':' + pid);
  const planA = planOf(s, w, lead[adv], 'adv', policies), planD = planOf(s, w, lead[def], 'def', policies);
  const plan = { [adv]: planA === 'hold' ? 'pitched' : planA, [def]: planD };
  const o = odds(s, side[adv], side[def], pid, { mine: plan[adv], theirs: plan[def] });
  const edgeA = BEATS[plan[adv]].includes(plan[def]) ? D.planEdge : 1, edgeD = BEATS[plan[def]].includes(plan[adv]) ? D.planEdge : 1;
  const pa = o.mine * edgeA * (1 - D.luck / 2 + D.luck * rng.next());
  const pd = o.theirs * edgeD * (1 - D.luck / 2 + D.luck * rng.next());
  const advWon = pa > pd;
  const W = advWon ? adv : def, L = advWon ? def : adv;
  // Before the losses: what each side brought, for the report.
  const sent = (k) => side[k].reduce((m, a) => m + armyMen(s, a), 0);
  const brought = { a: sent('a'), d: sent('d') };
  // Each side's losses; a regiment's by how it met the other side (army.js lossOf).
  const enemiesOf = (k) => pairs(s, side[k === 'a' ? 'd' : 'a']).map(([r, a]) => [r, a.maa]);
  const lost = { a: [], d: [] };
  for (const [k, loss] of [[W, D.lossWinner], [L, D.lossLoser]]) for (const a of side[k]) lost[k].push({ owner: a.owner, ...loseMen(s, a, loss, { s, plan: plan[k], enemies: enemiesOf(k) }) });
  // The orders bleed with the side they fought for: the knights sent, not the whole order.
  for (const [k, loss] of [[W, D.lossWinner], [L, D.lossLoser]]) {
    const firsts = side[k].filter((a) => a.n === 0).map((a) => s.realms[a.owner]);
    const foe = side[k === 'a' ? 'd' : 'a'][0] && s.realms[side[k === 'a' ? 'd' : 'a'][0].owner];
    if (!foe) continue;
    for (const ord of s.orders) for (const r of firsts) if (FAMILY[foe.faith] !== FAMILY[r.faith]) ord.men = Math.max(0, ord.men - loss * orderMenOf(s, ord, r));
  }
  addAuth(lead[W], D.battleWon); addAuth(lead[L], D.battleLost);
  w.score[W] += D.battleScore; w.idle = 0;
  if (adv === 'a' && !w.sanctioned) addAuth(lead.a, D.campaignAuth);
  // A ruler leading the first army in person risks his life, and on the losing side his freedom
  // (captive.js): taken by the winning side's leader D.captive.taken of the time, never as well
  // as killed. Each roll from its own stream, so the deaths draw as they did before capture.
  const captor = lead[W], takenOdds = D.captive.taken / (1 - D.battleDeathLost);
  for (const k of [W, L]) for (const a of side[k]) {
    const r = s.realms[a.owner], ru = r.ruler;
    const inPerson = a.n === 0 && leadsInPerson(w, r) && adult(ru.age);
    if (inPerson && ru.age <= 60 && rng.chance(k === W ? D.battleDeathWon : D.battleDeathLost)) ru.dying = true;
    else if (inPerson && k === L && !ru.dying && !s.opts.noCapture && captor?.alive && streamFor(s.seed, s.t, 'taken:' + r.id).chance(takenOdds)) take(s, r, ru, captor, 'ruler');
    // So does a son leading the second army (family.js), from his own stream.
    const son = a.n === 1 && captainOf(r);
    if (son && streamFor(s.seed, s.t, 'sonfell:' + r.id).chance(k === W ? D.battleDeathWon : D.battleDeathLost)) {
      son.dead = true; delete son.army;
      note(s, r, 'son fell', { name: son.name ?? null });
    } else if (son && k === L && !s.opts.noCapture && captor?.alive && streamFor(s.seed, s.t, 'sontaken:' + r.id).chance(takenOdds)) take(s, r, son, captor, 'son');
  }
  // The loser falls back one province toward its capital, or is broken if it cannot.
  for (const a of side[L]) {
    const cap = s.realms[a.owner].capital;
    if (a.at === cap) continue;   // behind its own walls
    const back = ADJ[a.at].filter((n) => !s.armies.some((b) => b.at === n && hostile(s, a.owner, b.owner))).sort((p, q) => hops(p, cap) - hops(q, cap) || (p < q ? -1 : 1))[0];
    if (back) a.at = back; else s.armies = s.armies.filter((b) => b !== a);
  }
  if (!advWon) s.prov[pid].siege = 0;
  const me = s.player;
  const mineSide = side.a.some((a) => a.owner === me) ? 'a' : side.d.some((a) => a.owner === me) ? 'd' : null;
  if (mineSide) {
    const other = mineSide === 'a' ? 'd' : 'a';
    const myAdv = mineSide === adv;
    const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
    const total = (k) => lost[k].reduce((m, l) => m + l.levy + l.regs.reduce((n, g) => n + g.lost, 0), 0);
    // The player's own regiments: each type's men lost, of how many, and how it met the enemy.
    const regs = {};
    for (const l of lost[mineSide]) if (l.owner === me) for (const g of l.regs) {
      const x = (regs[g.type] ||= { type: g.type, name: troopNames(s.realms[me])[g.type], lost: 0, of: 0, why: g.why });
      x.lost += g.lost; x.of += g.of;
    }
    note(s, s.realms[me], 'battle', { foe: w[other][0], at: pid, by: lead[adv].id, battle: true, won: mineSide === W,
      mine: r1(brought[mineSide]), theirs: r1(brought[other]),
      lost: { mine: r2(total(mineSide)), theirs: r2(total(other)) },
      regs: Object.values(regs).map((x) => ({ ...x, lost: r2(x.lost), of: r2(x.of) })),
      plans: plansFor(myAdv, plan[adv], plan[def]), raided: 0,
      felt: { mine: Math.round((myAdv ? pa : pd) * 10) / 10, theirs: Math.round((myAdv ? pd : pa) * 10) / 10 },
      home: def === mineSide ? 'ours' : 'theirs', last: s.realms[s.prov[pid].owner]?.capital === pid,
      maa: { mine: decisive(s, pairs(s, side[mineSide]).map(([r, a]) => [r, a.maa]), plan[mineSide], pairs(s, side[other]).map(([r, a]) => [r, a.maa])),
        theirs: decisive(s, pairs(s, side[other]).map(([r, a]) => [r, a.maa]), plan[other], pairs(s, side[mineSide]).map(([r, a]) => [r, a.maa])) } });
  }
}

/** An army alone in an enemy province: it raids if its side's plan is a raid, else besieges. */
function siege(s, pid, list) {
  const p = s.prov[pid];
  const a0 = list[0], w = warBetween(s, a0.owner, p.owner);
  const side = sideOf(w, a0.owner);
  const leader = s.realms[w[side][0]];
  const plan = w.orders?.[leader.id]?.plan;
  const men = list.reduce((m, a) => m + armyMen(s, a), 0);
  if (plan === 'raid') {
    const o = s.realms[p.owner];
    const g = o ? Math.min(o.gold, D.raidLoot * p.dev * (1 + D.army.lightPlunder * lightHorse(s.realms[a0.owner]))) : 0;
    if (o) { o.gold -= g; s.realms[a0.owner].gold += g; }
    p.loy = Math.max(0, p.loy - D.raidLoy); w.score[side] += D.raidScore;
    // Weavers carried off from a silk workshop set up the raider's own (Roger II's fleet took the
    // silk workers of Thebes and Corinth to Palermo in 1147: docs/HISTORY.md §6).
    if ((p.bld || []).includes('silk')) { const cap = s.realms[a0.owner].capital; (s.silk ||= {})[cap] = true; }
    tell(s, w, a0, { at: pid, by: a0.owner, won: true, plunder: Math.round(g), plans: null });
    return;
  }
  const capital = s.realms[p.owner]?.capital === pid;
  const winter = s.t % 2 === 0;
  const eng = engineers(pairs(s, list).filter(([, a]) => a.maa > 0).map(([r, a]) => [r, a.maa]));
  // Advances and buildings (tech.js): the besieger's engines (the trebuchet), the defender's
  // walls (keeps, the crossbow, Greek fire, a keep) and stores (a granary).
  const o = s.realms[p.owner];
  const walls = p.walls + realmFx(s, o, 'walls') + provFx(s, p, o, 'walls');
  p.siege += (winter ? D.winterSiege : 1) * D.siegeRate * men * (plan === 'siege' ? D.siegeDig : 1) * (1 + D.army.engineer * eng) * (1 + realmFx(s, s.realms[a0.owner], 'siege'))
    / (D.siegeWalls * (walls + (capital ? D.capitalWalls : 0)) + p.dev + 1) / (1 + provFx(s, p, o, 'hold')) / (small(s, p.owner) ? D.small.hold : 1);
  w.idle = 0;
  const done = p.siege >= 1, at = Math.min(1, Math.round(p.siege * 100) / 100);
  if (done) {
    p.occ = a0.owner; p.siege = 0;
    if (p.owner === s.player && pid === s.realms[s.player].capital) crisis(s, s.realms[s.player], 'capital taken');
  }
  tell(s, w, a0, { at: pid, by: a0.owner, won: true, siege: at, fell: done });
}

/** A line in the player's report, when the player is on either side of the war. */
function tell(s, w, a, extra) {
  if (!w) return;
  const k = sideOf(w, s.player);
  if (!k) return;
  const foe = w[k === 'a' ? 'd' : 'a'][0];
  const mine = friendly(s, s.player, a.owner);
  note(s, s.realms[s.player], 'battle', { foe, mine: 0, theirs: 0, battle: false, ...extra, by: mine ? s.player : foe, won: mine ? extra.won : !extra.won });
}

/** The player's orders to its armies: { [armyId]: { to: pid } | 'hold' | null (the general's
 *  judgement) }. */
export function orderArmies(s, r, orders) {
  for (const [id, o] of Object.entries(orders || {})) {
    const a = (s.armies || []).find((x) => x.id === id && x.owner === r.id);
    if (!a || a.own !== undefined) continue;   // a contingent takes its orders from the host
    a.order = o === 'hold' ? { hold: true } : o?.to && s.prov[o.to] ? { to: o.to } : null;
  }
}
/** The road an army would take to `to`, province by province (sea lanes included). */
export function road(from, to) {
  const out = [];
  for (let at = from; at !== to && out.length < 40;) { at = stepToward(at, to); out.push(at); }
  return out;
}
/** The odds in words' terms: favoured, even, or not, and about how many to one. */
export function oddsWords(o) {
  const k = o.mine / Math.max(0.01, o.theirs);
  return { ratio: Math.round(k * 10) / 10, lean: k >= 1.2 ? 'mine' : k <= 1 / 1.2 ? 'theirs' : 'even', by: Math.round((k >= 1 ? k : 1 / k) * 10) / 10 };
}
/** What a march of army `id` to `to` would be: the road, the turns it takes, who stands there,
 *  and the odds if a hostile army does (the same estimate the generals use). */
export function marchPreview(s, id, to) {
  const a = (s.armies || []).find((x) => x.id === id);
  if (!a || !s.prov[to]) return null;
  const path = road(a.at, to), reach = reachOf(s, a);
  const there = (s.armies || []).filter((x) => x.at === to && hostile(s, a.owner, x.owner));
  const mine = (s.armies || []).filter((x) => x.owner === a.owner && (x === a || x.at === to));
  const o = there.length ? odds(s, mine, there, to) : null;
  const p = s.prov[to];
  return { path, turns: Math.ceil(path.length / reach), reach, enemy: there.length ? { men: Math.round(there.reduce((m, x) => m + armyMen(s, x), 0) * 10) / 10, owners: [...new Set(there.map((x) => x.owner))] } : null,
    odds: o ? oddsWords(o) : null, hostileLand: hostile(s, a.owner, p.owner), walls: p.walls, siege: Math.round(p.siege * 100) };
}
export { warKey };
