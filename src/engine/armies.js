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
import { behind, campNeeds, garrison, garrisonMax, hasKeep, isCapital, refillGarrisons, shields, stands, stores } from './strongholds.js';
import { BEATS, commitOf, leadsInPerson, metAt, pickTarget, planOf, plansFor, targets, warKey } from './war.js';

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
    const mine = homeArmies(s, r.id), n = r.byHand ? D.armies.byHand : armyCap(s, r);
    if (mine.length > n) { const drop = new Set(mine.slice(n).map((a) => a.id)); s.armies = s.armies.filter((a) => !drop.has(a.id)); }
  }
  s.armies = s.armies.filter((a) => s.realms[a.owner]?.alive);
}
/** The realm's men shared among its armies: by each army's weight (`w`, its men when it was made or
 *  last bled), equal when none was set by hand; a new army takes the average. The men-at-arms go
 *  with the army that carries them (`guard`), the first unless another was given them. */
function shareOut(s, r) {
  const list = homeArmies(s, r.id);
  if (!list.length) return;
  const c = Math.min(1, commitTotal(s, r) + (r.called || 0)), known = list.filter((a) => a.w > 0);
  const mean = known.length ? known.reduce((m, a) => m + a.w, 0) / known.length : 1;
  const sum = list.reduce((m, a) => m + (a.w > 0 ? a.w : mean), 0);
  const awayMaa = armiesOf(s, r.id).reduce((m, a) => m + (a.own !== undefined ? a.maa : 0), 0);
  const guard = list.find((a) => a.guard) || list[0];
  list.forEach((a, i) => { a.share = c * (a.w > 0 ? a.w : mean) / sum; a.maa = a === guard ? Math.max(0, Math.min(c, 1 - awayMaa)) : 0; a.n = i; });
}

/** Armies made by hand (the author, 2026-12-29: "make it easier to create and split your armies").
 *  Each answers why not, or null when it is done. They move men between armies standing in one
 *  place, or call up men still at home; nothing marches or fights until the turn is ended, so the
 *  screen carries them out at once (game.js). A realm keeps at most D.armies.byHand of them, none
 *  under D.armies.least thousand. */
export function splitBar(s, r, id, part = 0.5) {
  const a = homeArmies(s, r.id).find((x) => x.id === id);
  if (!a) return 'it takes no orders from you';
  if (homeArmies(s, r.id).length >= D.armies.byHand) return `you field ${D.armies.byHand} armies, the most a realm can command`;
  if (Math.min(part, 1 - part) * levyOf(s, a) < D.armies.least) return 'too few men to divide';
  return null;
}
export function split(s, r, id, part = 0.5, guard = false) {
  const why = splitBar(s, r, id, part);
  if (why) return why;
  weigh(s, r);
  const a = homeArmies(s, r.id).find((x) => x.id === id);
  const b = { id: newId(s, r), owner: r.id, at: a.at, share: 0, maa: 0, w: a.w * part, order: { hold: true }, moved: false, ...(a.inside ? { inside: true } : {}) };
  a.w *= 1 - part;
  if (guard && a.maa > 0) { b.guard = true; delete a.guard; }
  s.armies.push(b); r.byHand = true;
  shareOut(s, r);
  return null;
}
/** Army `id` joins `into`, which stands in the same province. */
export function join(s, r, id, into) {
  const list = homeArmies(s, r.id), a = list.find((x) => x.id === id), b = list.find((x) => x.id === into);
  if (!a || !b || a === b) return 'no such army';
  if (a.at !== b.at) return 'they stand in different provinces';
  weigh(s, r);
  // The one of lower rank folds into the other, so the ruler's army stays the ruler's.
  const [keep, gone] = a.n < b.n ? [a, b] : [b, a];
  keep.w += gone.w;
  if (gone.guard) keep.guard = true;
  s.armies = s.armies.filter((x) => x !== gone); r.byHand = true;
  shareOut(s, r);
  return null;
}
/** The men still at home who could be called to a new army, in thousands. */
export const reserve = (s, r) => Math.max(0, 1 - Math.min(1, commitTotal(s, r) + (r.called || 0))) * (r.men || 0);
export function raiseBar(s, r, pid) {
  if (!homeArmies(s, r.id).length) return 'armies are raised when a war begins';
  if (s.prov[pid]?.owner !== r.id || s.prov[pid].occ) return 'only in a province of your own';
  if ((s.armies || []).some((x) => x.at === pid && hostile(s, r.id, x.owner))) return 'the enemy stands there';
  if (homeArmies(s, r.id).length >= D.armies.byHand) return `you field ${D.armies.byHand} armies, the most a realm can command`;
  if (reserve(s, r) < D.armies.least) return 'every man is already in the field: split an army instead';
  return null;
}
/** Call up the men still at home as a new army in your own province `pid`. */
export function raiseArmy(s, r, pid) {
  const why = raiseBar(s, r, pid);
  if (why) return why;
  weigh(s, r);
  const men = reserve(s, r);
  r.called = (r.called || 0) + men / r.men;
  s.armies.push({ id: newId(s, r), owner: r.id, at: pid, share: 0, maa: 0, w: men, order: { hold: true }, moved: false });
  r.byHand = true;
  shareOut(s, r);
  return null;
}
const newId = (s, r) => `${r.id}#${s.nextArmy = (s.nextArmy || 0) + 1}`;
/** Every army's weight set to its men, so one can be divided. */
const weigh = (s, r) => { for (const a of homeArmies(s, r.id)) a.w = Math.max(1e-6, levyOf(s, a)); };

/** Raise armies for realms at war that have none; send home those of realms at peace; share the
 *  men out again (losses, refills and mercenaries move the realm's men, and its armies with
 *  them). Muster: the capital first, then the provinces nearest the enemy. */
export function muster(s) {
  s.armies ||= [];
  sendHome(s, (a) => warsOf(s, a.owner).length > 0);
  for (const r of alive(s)) {
    const all = warsOf(s, r.id);
    if (!all.length) { delete r.byHand; delete r.called; continue; }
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
    // Armies the player split, joined or raised by hand stay as they were made; one always stands.
    const n = r.byHand ? 1 : armyCap(s, r);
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
    shareOut(s, r);
  }
}

/** The one estimate of a battle (rule 1): each side's strength as it would meet the other in
 *  `pid`, before luck, with each side's likely plan. The screens show it as odds, and every
 *  army's general decides by it. The garrison sallies with the side whose town it is. */
export function odds(s, mine, theirs, pid, plans = {}) {
  const side = (list, other, plan, home) => {
    const men = (home && !s.prov[pid].occ ? garrison(s, s.prov[pid]) : 0) + list.reduce((m, a) => m + levyOf(s, a), 0)
      + maaWorth(s, pairs(s, list).map(([r, a]) => [r, a.maa]), plan || 'pitched', pairs(s, other).map(([r, a]) => [r, a.maa]))
      + knightsFor(s, list, other);
    const gen = Math.max(0, ...list.map((a) => general(s, a)));
    const firm = (plan || 'pitched') === 'hold' ? 1 + realmFx(s, s.realms[list[0].owner], 'hold') : 1;   // Greek fire (tech.js)
    // The save's level: rivals fight harder against the player, and only against the player
    // (D.hard edge; FRAME-levels, the author, 2026-12-14), so wars between rivals go as before.
    const edge = s.opts.dials && !list.some((a) => a.owner === s.player) && other.some((a) => a.owner === s.player) ? s.opts.dials.edge : 1;
    return men * (1 + D.generalBonus * gen) * (home ? D.homeBonus * (small(s, s.prov[pid].owner) ? D.small.home : 1) : 1) * firm * edge;
  };
  const owner = s.prov[pid].owner;
  const homeMine = mine.some((a) => friendly(s, a.owner, owner)), homeTheirs = theirs.some((a) => friendly(s, a.owner, owner));
  return { mine: side(mine, theirs, plans.mine, homeMine && !homeTheirs), theirs: side(theirs, mine, plans.theirs, homeTheirs && !homeMine) };
}
/** The one estimate of a storm: the camp's strength against the men inside, each worth `behind`
 *  times his own, weakened by hunger as the stores run down. */
export function stormOdds(s, camp, inside, pid) {
  const p = s.prov[pid], owner = s.realms[p.owner];
  const force = (list, other, plan) => (list.length ? (list.reduce((m, a) => m + levyOf(s, a), 0) + maaWorth(s, pairs(s, list).map(([r, a]) => [r, a.maa]), plan, pairs(s, other).map(([r, a]) => [r, a.maa])) + knightsFor(s, list, other))
    * (1 + D.generalBonus * Math.max(0, ...list.map((a) => general(s, a)))) : 0);
  const level = (list, foes) => (s.opts.dials && !list.includes(s.player) && foes.includes(s.player) ? s.opts.dials.edge : 1);
  const A = camp.map((a) => a.owner), I = [p.owner, ...inside.map((a) => a.owner)];
  return { mine: force(camp, inside, 'siege') * level(A, I),
    theirs: (garrison(s, p) + force(inside, camp, 'hold')) * behind(p) * (small(s, p.owner) ? D.small.home : 1) * (1 - D.hold.hunger * Math.min(1, p.siege)) * level(I, A) * (owner ? 1 : 0) };
}
/** Whether a camp can storm this half-year. A plain town: once its siege has begun, or at once with
 *  engineers or against walls of 1 or none. A stronghold: only once its stores are run down to
 *  D.hold.stormFrom, so it always buys its lord time to come. */
const canStorm = (s, p, eng) => (hasKeep(p) || isCapital(s, p) ? p.siege >= D.hold.stormFrom : p.siege > 0 || eng > 0 || p.walls <= 1);

/** The military orders' knights fight with a realm's first army, and only against another faith. */
function knightsFor(s, list, other) {
  const foe = other[0] && s.realms[other[0].owner];
  if (!foe) return 0;
  return list.filter((a) => a.n === 0).reduce((m, a) => m + (FAMILY[foe.faith] !== FAMILY[s.realms[a.owner].faith] ? orderMen(s, s.realms[a.owner]) : 0), 0);
}
/** An army's general: the first is led by the ruler (or a captain, by the war orders), the
 *  second by a son given it (family.js) or else the marshal, a third by a captain. */
const general = (s, a) => leaderOf(s, a).mar;
/** Who leads an army, and how well: { who: ruler | marshal | son | captain, mar }. */
export function leaderOf(s, a) {
  const r = s.realms[a.owner], w = warsOf(s, r.id)[0], second = () => ({ who: r.council?.marshal ? 'marshal' : 'captain', mar: marshalMar(r) });
  if ((a.n ?? 0) === 0) return !w || leadsInPerson(w, r) ? { who: 'ruler', mar: r.ruler.mar } : second();
  const son = a.n === 1 && captainOf(r);
  // A son of an old save has no ability of his own (laws.js giftKid): the marshal's stands in.
  return a.n > 1 ? { who: 'captain', mar: D.captainMar } : son && son.mar != null ? { who: 'son', name: son.name || null, mar: son.mar } : second();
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
  // Do not walk into a stack that would beat us: strike the next softest place instead, and wait
  // only when every one is held against us. A target the leader named is kept to.
  const with_ = mineHere(a.at).length ? mineHere(a.at) : [a];
  const safe = (pid) => { const there = foes.filter((x) => x.at === pid); if (!there.length) return true; const o = odds(s, with_, there, pid); return o.mine >= D.armies.meet * o.theirs; };
  if (safe(target)) return target;
  if (w.orders?.[lead.id]?.target === target) return a.at;
  return targets(s, w, side).slice(0, 4).find(safe) ?? a.at;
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
  // The war's clock (the author, 2026-12-29: "make sure wars can't end before they begin"). A war
  // is met when an army first stands on the enemy's land or before him; it goes quiet only in a
  // half-year when nobody gathers, marches on the enemy, fights or presses a siege.
  for (const w of s.wars) {
    const across = (a, pid) => { const k = sideOf(w, a.owner), o = k === 'a' ? 'd' : 'a'; return !!k && (w[o].includes(s.prov[pid].owner) || s.armies.some((b) => b.at === pid && w[o].includes(b.owner))); };
    if (metAt(w) === null && s.armies.some((a) => across(a, a.at))) { w.met = s.t; w.idle = 0; }
    if (metAt(w) !== null && !s.armies.some((a) => a.moved && a.at !== a.dest && across(a, a.dest))) w.idle = (w.idle ?? 0) + 1;
  }
  // An order to march ends where it arrives: the army holds there, inside the walls if so ordered.
  for (const a of s.armies) if (a.order?.to && a.at === a.order.to) a.order = { hold: true, ...(a.order.inside ? { inside: true } : {}) };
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
    if (here.length < 2) { for (const a of here) delete a.inside; continue; }
    const pair = here.flatMap((a) => here.filter((b) => hostile(s, a.owner, b.owner)).map((b) => [a, b]))[0];
    if (!pair) { for (const a of here) delete a.inside; continue; }
    if (goInside(s, pid, here)) continue;   // the camp closes the town, and siege() below presses it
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
    siege(s, pid, here.filter((a) => hostile(s, a.owner, p.owner)), here.filter((a) => friendly(s, a.owner, p.owner)));
  }
  refillGarrisons(s);
  s.armies = s.armies.filter((a) => (a.own !== undefined ? armyMen(s, a) > 0.02 : armyMen(s, a) > 0.02 || s.realms[a.owner]?.men > 0.05));
}

/** Whether every army on the town's side stays behind its walls: by order, or by its general's
 *  judgement when the odds outside are against it. A town already closed lets nobody in, so an
 *  army come to relieve it fights the camp, and those inside sally with it. */
function goInside(s, pid, here) {
  const p = s.prov[pid], own = here.filter((a) => friendly(s, a.owner, p.owner)), foes = here.filter((a) => hostile(s, a.owner, p.owner));
  const can = own.length && foes.length && !p.occ && garrisonMax(s, p) > 0 && !s.opts.noGarrison && own.every((a) => a.inside || !p.siege);
  const stay = can && (own.every((a) => a.order?.inside) || (own.every((a) => a.order?.inside || !a.order) && (() => { const o = odds(s, own, foes, pid); return o.mine < D.armies.meet * o.theirs; })()));
  for (const a of here) if (stay && own.includes(a)) a.inside = true; else delete a.inside;
  return !!stay;
}

/** An army's losses: `f` of its levy, and of its regiments by how each met the enemy when a
 *  battle is given (army.js lossOf). Returns the levy and regiments lost. */
function loseMen(s, a, f, fight = null) {
  const r = s.realms[a.owner];
  const levy0 = a.own !== undefined ? a.own : r.men * a.share;
  if (a.own !== undefined) a.own *= 1 - f;
  else {
    // The men lost are this army's: the others keep theirs (until 2026-12-29 every army of the
    // realm bled with it, which a small force sent off by hand would have hidden behind).
    const list = homeArmies(s, r.id), men = list.map((x) => r.men * x.share);
    r.men = Math.max(0, r.men - levy0 * f);
    list.forEach((x, i) => { const left = x === a ? men[i] * (1 - f) : men[i]; x.share = r.men > 0 ? Math.min(1, left / r.men) : 0; if (x.w > 0 || list.length > 1) x.w = Math.max(1e-6, left); });
  }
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
  // The garrison sallied with its town's side, and bleeds with it.
  if (!s.prov[pid].occ && w[def].includes(owner)) { const g = garrison(s, s.prov[pid]); if (g > 0) s.prov[pid].gar = g * (1 - (def === W ? D.lossWinner : D.lossLoser)); }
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
    if (a.at === s.realms[a.owner].capital || a.inside) { a.inside = true; if (a.order?.hold) a.order.inside = true; continue; }   // behind its own walls, and it stays there until told to come out
    fallBack(s, a);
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

/** A beaten army falls back one province toward its capital, or is broken if it cannot. */
function fallBack(s, a) {
  const cap = s.realms[a.owner].capital;
  const back = ADJ[a.at].filter((n) => !s.armies.some((b) => b.at === n && hostile(s, a.owner, b.owner))).sort((p, q) => hops(p, cap) - hops(q, cap) || (p < q ? -1 : 1))[0];
  delete a.inside;
  if (back) a.at = back; else s.armies = s.armies.filter((b) => b !== a);
}

/** The share of a town's stores a camp empties in one half-year (over 1: it falls). The siege
 *  resolves by it and the screens count the half-years left with it. */
export function emptied(s, list, inside, pid, plan, winter) {
  const p = s.prov[pid], men = list.reduce((m, a) => m + armyMen(s, a), 0), extra = inside.reduce((m, a) => m + armyMen(s, a), 0);
  const eng = engineers(pairs(s, list).filter(([, a]) => a.maa > 0).map(([r, a]) => [r, a.maa]));
  const gone = (winter ? D.winterSiege : 1) * Math.min(D.hold.campFull, men / campNeeds(s, p, extra)) * (plan === 'siege' ? D.siegeDig : 1) * (1 + D.army.engineer * eng) * (1 + realmFx(s, s.realms[list[0].owner], 'siege')) / stores(s, p, extra);
  return hasKeep(p) || isCapital(s, p) ? Math.min(D.hold.most, gone) : gone;
}
/** What a siege of `pid` by `list` would be, for the screens: the men inside and what they fight
 *  as, the half-years to starve it from now, the storm's odds and whether one could be tried, and the
 *  strongholds that shield it. */
export function siegeView(s, list, pid) {
  const p = s.prov[pid], inside = (s.armies || []).filter((a) => a.at === pid && !list.includes(a) && friendly(s, a.owner, p.owner));
  const w = list.length ? warBetween(s, list[0].owner, p.owner) : null, plan = w?.orders?.[w[sideOf(w, list[0].owner)][0]]?.plan;
  const men = garrison(s, p) + inside.reduce((m, a) => m + armyMen(s, a), 0), out = { ...holdView(s, pid), men };
  if (!list.length) return out;
  let left = 1 - p.siege, turns = 0;
  for (let t = s.t; left > 1e-9 && turns < 20; t++) { left -= emptied(s, list, inside, pid, plan, t % 2 === 0); turns++; }
  const o = stormOdds(s, list, inside, pid), eng = engineers(pairs(s, list).filter(([, a]) => a.maa > 0).map(([r, a]) => [r, a.maa]));
  return { ...out, as: o.theirs, turns, until: s.t + turns, storm: { ...oddsWords(o), now: canStorm(s, p, eng) } };
}
/** A town's walls and the men behind them: its garrison, what a man inside is worth, and what it
 *  shields or is shielded by. */
export function holdView(s, pid) {
  const p = s.prov[pid], keep = hasKeep(p), capital = isCapital(s, p);
  return { garrison: garrison(s, p), full: garrisonMax(s, p), behind: behind(p), keep, capital, walls: p.walls, lasts: stores(s, p),
    shieldedBy: p.occ ? [] : shields(s, pid), guards: stands(s, pid) ? ADJ[pid].filter((q) => shields(s, q).includes(pid)).sort() : [] };
}

/** An army alone in an enemy province: it raids if its side's plan is a raid, else besieges. */
function siege(s, pid, list, inside = []) {
  const p = s.prov[pid];
  const a0 = list[0], w = warBetween(s, a0.owner, p.owner);
  const side = sideOf(w, a0.owner);
  const leader = s.realms[w[side][0]];
  const plan = w.orders?.[leader.id]?.plan;
  // A stronghold that stands next to it (strongholds.js): the land can be burned, not held.
  const shield = p.occ ? [] : shields(s, pid);
  if (plan === 'raid' || shield.length) {
    const o = s.realms[p.owner];
    const g = o ? Math.min(o.gold, D.raidLoot * p.dev * (1 + D.army.lightPlunder * lightHorse(s.realms[a0.owner]))) : 0;
    if (o) { o.gold -= g; s.realms[a0.owner].gold += g; }
    p.loy = Math.max(0, p.loy - D.raidLoy); w.score[side] += D.raidScore;
    // Weavers carried off from a silk workshop set up the raider's own (Roger II's fleet took the
    // silk workers of Thebes and Corinth to Palermo in 1147: docs/HISTORY.md §6).
    if ((p.bld || []).includes('silk')) { const cap = s.realms[a0.owner].capital; (s.silk ||= {})[cap] = true; }
    tell(s, w, a0, { at: pid, by: a0.owner, won: true, plunder: Math.round(g), plans: null, ...(shield.length ? { shield: shield[0] } : {}) });
    return;
  }
  const winter = s.t % 2 === 0;
  const eng = engineers(pairs(s, list).filter(([, a]) => a.maa > 0).map(([r, a]) => [r, a.maa]));
  w.idle = 0;
  const r2 = (x) => Math.round(x * 100) / 100;
  // Storm or starve (FRAME-strongholds): the side's leader's order, else the general's judgement.
  const take = w.orders?.[leader.id]?.take, o = stormOdds(s, list, inside, pid);
  if (take !== 'starve' && canStorm(s, p, eng) && (take === 'storm' || o.mine >= D.hold.nerve * o.theirs)) {
    const rng = streamFor(s.seed, s.t, 'storm:' + warKey(w) + ':' + pid), roll = () => 1 - D.luck / 2 + D.luck * rng.next();
    const pa = o.mine * roll(), pd = o.theirs * roll(), won = pa > pd, near = Math.min(pa, pd) / Math.max(1e-9, pa, pd);
    const fa = D.hold.storm * (won ? near : 1), fd = D.hold.storm * (won ? 1 : near);
    const lost = { camp: 0, town: 0 }, count = (x) => x.levy + x.regs.reduce((n, g) => n + g.lost, 0);
    for (const a of list) lost.camp += count(loseMen(s, a, fa));
    const gar = garrison(s, p);
    p.gar = won ? 0 : gar * (1 - fd); lost.town += gar - p.gar;
    for (const a of inside) lost.town += count(loseMen(s, a, fd));
    if (won) fall(s, pid, a0, inside); else p.siege = Math.max(p.siege, 0.01);
    tell(s, w, a0, { at: pid, by: a0.owner, won, storm: true, fell: won, siege: won ? 1 : r2(Math.min(1, p.siege)), camp: r2(lost.camp), town: r2(lost.town) });
    return;
  }
  // Starving it out: the stores run down as fast as the camp closes the town, and the camp sickens.
  p.siege += emptied(s, list, inside, pid, plan, winter);
  let camp = 0;
  for (const a of list) { const x = loseMen(s, a, winter ? D.hold.campWinter : D.hold.camp); camp += x.levy + x.regs.reduce((n, g) => n + g.lost, 0); }
  const done = p.siege >= 1, at = Math.min(1, r2(p.siege));
  if (done) fall(s, pid, a0, inside);
  tell(s, w, a0, { at: pid, by: a0.owner, won: true, siege: at, fell: done, camp: r2(camp) });
}
/** A town falls: held by the besieger, its garrison gone; an army that was inside is let out broken. */
function fall(s, pid, a0, inside) {
  const p = s.prov[pid];
  p.occ = a0.owner; p.siege = 0; p.gar = 0;
  if (p.owner === s.player && pid === s.realms[s.player].capital) crisis(s, s.realms[s.player], 'capital taken');
  for (const a of inside) { loseMen(s, a, D.lossLoser); fallBack(s, a); }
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
    a.order = o === 'hold' ? { hold: true } : o === 'inside' ? { hold: true, inside: true } : o?.to && s.prov[o.to] ? { to: o.to, ...(o.inside ? { inside: true } : {}) } : null;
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
    odds: o ? oddsWords(o) : null, siege: hostile(s, a.owner, p.owner) && !friendly(s, a.owner, p.occ ?? '§') ? siegeView(s, mine, to) : null, hostileLand: hostile(s, a.owner, p.owner), done: Math.round(p.siege * 100) };
}
export { warKey };
