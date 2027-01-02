// The core: authority, the load it carries, loyalty, revolts, lives and succession.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { D } from '../data/tuning.js';
import { PAPAL } from '../data/names.js';
import { streamFor } from './rng.js';
import { ADJ, hops } from './geo.js';
import { drawTemper, landIncome, newRealm, power, transfer } from './realm.js';
import { childGenes, newGenes } from './genes.js';
import { divide, giftKid, heirOf, lawOf, lawTurn } from './laws.js';
import { lordOf } from './family.js';
import { governorOf } from './governors.js';
import { provFx, realmFx } from './tech.js';
import { addAuth, addCard, adult, alive, annual, bindTo, boundTo, bump, christen, clamp, crisis, ended, index, isWinter, nameRival, newRuler, note, provsOf, setOwner, tied } from './world.js';


// ---------------------------------------------------------------------------------------
// Derived numbers. One function each (game-building rule 1).

/** The holding cost of one province to a realm. */
export function cost(s, r, pid) {
  const p = s.prov[pid];
  const h = Math.min(D.costHopCap, hops(r.capital, pid));
  const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
  return (D.costBase + D.costHop * h + (p.faith !== r.faith ? D.costFaith * (1 - Math.min(1, (p.eased || 0) / 100)) : 0) + (p.culture !== r.culture ? D.costCulture : 0) + D.costFresh * fresh)
    * (p.owner === r.id && lordOf(s, r, pid) ? D.family.landCost : 1);   // a content son holds it (family.js)
}
/** Everything the ruler's authority has to carry: own land, plus a share of bound realms' land. */
export function load(s, r) {
  if (s.opts.noAuthority) return 0;
  const ix = index(s), key = r.id + '|' + s.t + '|' + r.capital;
  if (ix.load[key] !== undefined) return ix.load[key];
  let L = 0;
  let n = 0;
  // Land under a governor weighs a share of its cost (governors.js; 527 only).
  for (const pid of provsOf(s, r.id)) { const f = governorOf(s, pid) ? D.gov.share : 1; L += f * cost(s, r, pid); n += f; }
  for (const b of boundTo(s, r.id)) for (const pid of provsOf(s, b.id)) { L += D.boundShare * cost(s, r, pid); n += D.boundShare; }
  // The brake that grows with the realm: every province held makes every other one dearer.
  return (ix.load[key] = L * (1 + n / D.sizeScale));
}
export const authOf = (s, r) => (s.opts.noAuthority ? D.authMax : r.auth);
export const margin = (s, r) => authOf(s, r) - load(s, r);
export function loyalty(s, policies = null) {
  const rng = streamFor(s.seed, s.t, 'loyalty');
  for (const r of alive(s)) {
    const m = margin(s, r);
    for (const pid of provsOf(s, r.id)) {
      const p = s.prov[pid];
      p.loy += D.loyDrift * (loyTarget(s, r, p, m) - p.loy) + (rng.next() - 0.5) * 2 * D.loyNoise;
      p.loy = clamp(p.loy, 0, 100);
    }
    if (r.over && s.realms[r.over]?.alive) {
      // Homage sworn to a new lord holds for graceYears against his want of authority (tuning: crown).
      const o = s.realms[r.over], mo = s.t - (o.crowned ?? -99) < 2 * D.crown.graceYears ? Math.max(0, margin(s, o)) : margin(s, o);
      const T = D.loyBase - D.boundPride + D.loyMargin * mo + (o.faith === r.faith ? D.loyFaith : -D.loyFaith) + (tied(o, r) ? D.loyTie : 0) - (power(s, r) > power(s, o) ? 15 : 0) + realmFx(s, o, 'vassal') - (o.lawChange ? D.law.changeLoy : 0);
      r.loy = clamp(r.loy + D.loyDrift * (T - r.loy) + (rng.next() - 0.5) * 2 * D.loyNoise, 0, 100);
    }
  }
  revolts(s, rng, 'unrest', policies);
}
export function loyTarget(s, r, p, m) {
  const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
  return D.loyBase + D.loyMargin * m + (p.faith === r.faith ? D.loyFaith : -D.loyFaith) + (p.culture === r.culture ? D.loyCulture : -D.loyCulture)
    - D.loyFresh * fresh + D.loyTax[r.tax] + (p.id === r.capital ? D.loyCapital : 0) + realmFx(s, r, 'loy') + provFx(s, p, r, 'loy')
    - D.pace.loy * (r.weary || 0)    // a realm weary of war (FRAME-pace)
    - (r.lawChange ? D.law.changeLoy : 0)    // the lords who lose by a change of law (laws.js)
    + (lordOf(s, r, p.id) ? D.family.landLoy : 0);   // a content son holds it for the crown (family.js)
}
/** The provinces of a realm that rise now, in the order they are walked, each with its rebels.
 *  One chance is drawn for each province under the line. A province already in revolt (the
 *  player's, waiting on the revolt card) is passed over. */
function risings(s, r, rng) {
  const out = [];
  for (const pid of provsOf(s, r.id)) {
    const p = s.prov[pid];
    if (p.loy >= D.revoltBelow || pid === r.capital || p.occ || p.rising !== undefined) continue;
    if (!rng.chance((D.revoltBelow - p.loy) / D.revoltScale)) continue;
    out.push({ pid, rebels: D.rebelsPerDev * p.dev * (1 + (D.revoltBelow - p.loy) / D.revoltBelow) });
  }
  return out;
}
const atWar = (s, r) => s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
/** The share of the army that can meet risings: 0.8 at peace, 0.4 at war, or the whole of it
 *  when the new ruler rides the realm (FRAME-crown). */
export const handOf = (s, r, ride = false) => r.men * (ride ? D.crown.rideHand : atWar(s, r) ? 0.4 : 0.8);
/** Risings met, by the answer to the revolt card (FRAME-crown, approved 2026-12-03), for the
 *  player and every rival alike:
 *    down     the army meets each in turn; one it cannot meet breaks away (as before the cards)
 *    treat    gold buys off as many as it covers, most rebels first: loyalty rises and the rising
 *             ends; the authority cost is paid once; the rest are met by the army
 *    release  each rising province leaves as a realm bound to this one
 *  ride: the succession's answer, the whole army meeting them, each put down adding authority.
 *  A province that breaks away is pushed to `broke`, for settle(). */
export function meet(s, r, list, ans, broke, rng, ride = false) {
  let hand = handOf(s, r, ride);
  const todo = list.filter((x) => s.prov[x.pid].owner === r.id);
  if (ans === 'treat') {
    let n = 0;
    for (const x of [...todo].sort((a, b) => b.rebels - a.rebels || (a.pid < b.pid ? -1 : 1))) {
      const price = D.crown.treat * s.prov[x.pid].dev;
      if (r.gold < price) continue;
      r.gold -= price; s.prov[x.pid].loy += D.crown.treatLoy; x.done = true; n++;
    }
    if (n) { addAuth(r, -D.crown.treatAuth); note(s, r, 'treated', { n }); }
  }
  if (ans === 'release') for (const x of todo) {
    const nr = newRealm(s, [x.pid], rng, 'released'); bindTo(s, nr, r.id, D.crown.releaseLoy);
    note(s, r, 'release', { pid: x.pid }); x.done = true;
  }
  for (const x of todo) {
    if (x.done) continue;
    const p = s.prov[x.pid];
    if (hand >= x.rebels * D.suppressRatio) { hand -= x.rebels; r.men -= 0.3 * x.rebels; p.loy += 20; addAuth(r, ride ? D.crown.rideAuth : -1); continue; }
    broke.push({ pid: x.pid, from: r.id });
    if (r.id === s.player) s.stats.lostToRevolt++;
  }
}
/** Every realm's risings, and bound realms that walk away. Each winter for every realm; after a
 *  succession (`only`) for the realm that changed hands and those bound to it, its own risings
 *  met as the succession's answer says. The player's other risings wait on a revolt card. */
export function revolts(s, rng, cause = 'unrest', policies = null, only = null) {
  const broke = [];
  for (const r of only ? [only.r, ...boundTo(s, only.r.id)] : alive(s)) {
    const list = risings(s, r, rng);
    if (list.length && r.id === s.player) for (let k = 0; k < list.length; k++) { s.stats.revolts++; crisis(s, r, 'revolt'); }
    if (only && r === only.r) { only.rose = list.length; meet(s, r, list, 'down', broke, rng, only.ride); }
    else if (list.length && r.id === s.player && policies) {
      addCard(s, { kind: 'revolt', list: list.map((x) => ({ pid: x.pid, rebels: x.rebels })) });
      s.stats.revoltCards = (s.stats.revoltCards || 0) + 1;
      for (const x of list) s.prov[x.pid].rising = s.t;
    } else if (list.length) meet(s, r, list, policies?.(r).rising ? policies(r).rising(s, r, list) : 'down', broke, rng);
    // A bound realm that has had enough walks away.
    // The player never breaks free by chance: a lord rises against the liege by choice (turn.js).
    if (r.over && r.id !== s.player && r.loy < D.revoltBelow && rng.chance((D.revoltBelow - r.loy) / D.revoltScale)) {
      const o = s.realms[r.over]; r.over = null; bump(s); r.loy = 50; if (o) addAuth(o, -4);
      if (o && o.id === s.player) crisis(s, o, 'vassal broke');
      note(s, o || r, 'broke free', { who: r.id, cause });
      // Vassals plot together: the discontented go with it.
      if (o && !s.opts.noPlots) for (const b of [...boundTo(s, o.id)]) if (b.loy < D.plotLoy && rng.chance(D.plot)) {
        b.over = null; bump(s); b.loy = 50; addAuth(o, -4);
        if (o.id === s.player) { crisis(s, o, 'vassal broke'); s.stats.plots = (s.stats.plots || 0) + 1; }
        note(s, o, 'broke free', { who: b.id, cause: 'plot' });
      }
    }
  }
  settle(s, broke, rng, cause);
}
/** The revolt card answered (cards.js): the half-year's risings in the player's land, met by
 *  the player's answer at the start of the next half-year. */
export function resolveRevolt(s, r, c, ans, policies) {
  const rng = streamFor(s.seed, s.t, 'revolt');
  for (const x of c.list) delete s.prov[x.pid].rising;
  const broke = [];
  meet(s, r, c.list.map((x) => ({ ...x })), ['down', 'treat', 'release'].includes(ans) ? ans : 'down', broke, rng);
  note(s, r, 'revolt met', { answer: ans || 'down', n: c.list.length });
  settle(s, broke, rng, 'unrest');
}
/** Breakaways: a neighbour of the same faith and tongue takes them in, or they stand alone,
 *  with contiguous breakaways of one tongue from one realm standing together. */
function settle(s, broke, rng, cause) {
  const left = [];
  for (const b of broke) {
    if (s.realms[b.from]?.pope) continue;   // the Church's land does not break away (papacy.js)
    const p = s.prov[b.pid];
    const host = ADJ[b.pid].map((n) => s.realms[s.prov[n].owner]).find((x) => x && x.alive && x.id !== b.from && x.faith === p.faith && x.culture === p.culture && margin(s, x) > 0 && x.id !== s.player);
    if (host) { transfer(s, b.pid, host.id); note(s, s.realms[b.from], 'defected', { pid: b.pid, to: host.id }); }
    else left.push(b);
  }
  const done = new Set();
  for (const b of left) {
    if (s.realms[b.from]?.pope) continue;
    if (done.has(b.pid) || s.prov[b.pid].owner !== b.from) continue;
    const group = [b.pid]; done.add(b.pid);
    for (let i = 0; i < group.length; i++) for (const n of ADJ[group[i]]) {
      const o = left.find((x) => x.pid === n);
      if (o && !done.has(n) && o.from === b.from && s.prov[n].culture === s.prov[b.pid].culture) { group.push(n); done.add(n); }
    }
    newRealm(s, group, rng, cause);
    note(s, s.realms[b.from], 'broke away', { n: group.length, cause });
  }
}
export function lives(s, policies) {
  for (const r of alive(s)) {
    const rng = streamFor(s.seed, s.t, 'life:' + r.id);
    const ru = r.ruler;
    for (const k of ru.kids) { k.age += 0.5; if (!k.dead && rng.chance(annual(k.age) / 2)) k.dead = true; }
    ru.kids = ru.kids.filter((k) => !k.dead);
    if (ru.spouse) { ru.spouse += 0.5; if (rng.chance(annual(ru.spouse) / 2)) ru.spouse = null; }
    // A ruler held prisoner (captive.js) fathers no children and makes no match at home.
    if (isWinter(s) && !r.pope && ru.spouse && ru.spouse < D.fertileTo && ru.age < D.rulerFertileTo && !ru.held && rng.chance(D.birth)) {
      // Abilities from the child's own stream, so the birth draws nothing more from the life stream.
      const k = giftKid({ age: 0, sex: rng.chance(0.5) ? 'm' : 'f' }, streamFor(s.seed, s.t, 'kid:' + r.id));
      if (r.id === s.player) { k.name = christen(s, r, k.sex, r.culture, r.faith, 'born'); k.genes = childGenes(s, 'born' + ru.kids.length, ru.genes, ru.spouseGenes); note(s, r, 'birth', { name: k.name, sex: k.sex }); }
      ru.kids.push(k);
    }
    if (isWinter(s) && !r.pope && !ru.spouse && adult(ru.age) && ru.age < 55 && !ru.held && rng.chance(0.5)) {   // a match at home
      ru.spouse = clamp(ru.age - rng.range(0, 10), 16, 45);
      if (r.id === s.player) { ru.spouseName = christen(s, r, ru.sex === 'f' ? 'm' : 'f', r.culture, r.faith, 'wed'); ru.spouseFrom = null; ru.spouseGenes = newGenes(s, 'wed'); }
    }
    ru.age += 0.5;
    lawTurn(s, r);
    if (isWinter(s) && r.kin < 2 && rng.chance(D.kinGrow)) r.kin++;
    // A captive set aside by his realm (matters.js 'ransom': crown) gives way to the heir as a
    // death would.
    if (ru.dying || ru.setAside || rng.chance(annual(ru.age) / 2)) succeed(s, r, rng, policies);
    else if (r.regent) {
      // Its own stream, so a realm with no regent draws exactly as before.
      if (adult(ru.age)) { r.regent = null; note(s, r, 'regency over', { name: ru.name }); }
      else if (r.kin > 0 && streamFor(s.seed, s.t, 'regent:' + r.id).chance(D.regency.seize / 2)) {
        note(s, r, 'usurped', { child: ru.name, age: Math.floor(ru.age) });
        if (r.id === s.player) s.stats.usurped = (s.stats.usurped || 0) + 1;
        succeed(s, r, rng, policies, true);
      }
    }
  }
}
// Who inherits is the realm's law (laws.js); exported here as well, where it always was.
export { heirOf };
/** The authority a new ruler adds to the share they inherit: a child of the ruler (grown or not,
 *  a daughter less), or, with heir null, a kinsman or a new house. One formula for the rule
 *  (succeed) and for the screens' warning (views.js dynasty), so the two cannot drift: the first
 *  warning worked the shock from the dying ruler's authority, not the heir's, and told the author
 *  35 where the succession took 60 (Byzantium, 1146). */
export function heirBase(heir, dip, regent = false) {
  if (!heir) return D.heirBase + D.heirDip * dip + D.heirKin;
  const grown = adult(heir.age);
  return D.heirBase + D.heirDip * dip + (grown ? D.heirAdult : D.heirChild) + (heir.sex === 'f' ? -5 : 0)
    + (!grown && regent ? D.regency.aid * (D.heirAdult - D.heirChild) : 0);
}
/** A child heir is ruled for by a grown kinsman until of age, when the house has one (the
 *  author, 2026-12-03, after his Byzantine heir of six months lost 11 of 15 provinces: "Regent
 *  softens it"). The regent closes part of the gap between a child's authority and a grown
 *  heir's; each year of the regency the regent may take the throne for himself. */
export const regentFor = (r, heir) => !!heir && !adult(heir.age) && r.kin > 0;
/** The loyalty every province but the capital loses when a ruler with authority `auth` takes the
 *  throne: a fixed part, and more the further the load runs past that authority. */
export function shockOf(s, r, auth) {
  const ratio = load(s, r) / Math.max(5, s.opts.noAuthority ? D.authMax : auth);
  return { ratio, shock: s.opts.noAuthority ? D.shockBase : D.shockBase + D.shockOver * Math.max(0, ratio - D.shockFrom) };
}
/** What a succession now would do to the realm, read from the rules above and revolts() below:
 *  each province's chance to rise once loyalty has fallen, and about how many the army would
 *  put down (an expectation, walked in the order revolts() walks them). */
export function successionRisk(s, r, auth) {
  const { ratio, shock } = shockOf(s, r, auth);
  return { ratio, shock, ...riskWith(s, r, () => shock) };
}
/** A province's chance to rise at loyalty `loy`. */
export const riseChance = (loy) => (loy >= D.revoltBelow ? 0 : Math.min(1, (D.revoltBelow - loy) / D.revoltScale));
/** The risings a shock would bring, with `shockAt(pid)` the loyalty each province loses and
 *  `ride` the succession's answer (the whole army meets them); `skip` provinces are left out
 *  (granted away). The crown's warning, the succession card and good play all read it. */
export function riskWith(s, r, shockAt, ride = false, skip = null) {
  let hand = handOf(s, r, ride), rise = 0, lost = 0;
  const provinces = [];
  for (const pid of provsOf(s, r.id)) {
    const p = s.prov[pid];
    if (pid === r.capital || p.occ || skip?.has(pid)) continue;
    const loy = p.loy - shockAt(pid);
    const c = loy >= D.revoltBelow ? 0 : Math.min(1, (D.revoltBelow - loy) / D.revoltScale);
    if (!c) continue;
    rise += c;
    const rebels = D.rebelsPerDev * p.dev * (1 + (D.revoltBelow - loy) / D.revoltBelow);
    if (hand >= rebels * D.suppressRatio) hand -= c * rebels;
    else lost += c;
    provinces.push({ id: pid, chance: c });
  }
  return { rise, lost, provinces };
}
/** The crown's warning, for any realm: the heir, whether a regent would rule for them, the
 *  authority they would start with (as succeed() works it, the heir's diplomacy taken at the
 *  middle of its roll, 5 plus what they learnt on the council) and successionRisk() at that
 *  authority. The screens show it for the player; good play reads it before a war (policy.js).
 *  auth and risk are null when the house would end. */
export function crownNow(s, r) {
  const heir = heirOf(r);
  const dip = Math.max(1, Math.min(10, Math.round((heir?.dip ?? 5) + (heir?.trained?.chancellor || 0))));
  const regent = regentFor(r, heir);
  const base = heir || r.kin > 0 ? heirBase(heir, dip, regent) : null;
  const auth = base === null ? null : Math.max(0, Math.min(D.authMax, D.inherit * r.auth + base));
  return { heir, regent, auth, risk: auth === null ? null : successionRisk(s, r, auth) };
}
/** A conclave: the new pope, 55 to 75, his abilities and his papal name from the conclave's own stream. */
function elect(s, r) {
  const rng = streamFor(s.seed, s.t, 'conclave:' + r.id), ru = newRuler(rng);
  ru.age = rng.range(D.papacy.ageFrom, D.papacy.ageTo); ru.sex = 'm'; ru.from = s.t; ru.name = rng.pick(PAPAL);
  r.ruler = ru; r.regent = null; r.crowned = s.t;
  note(s, r, 'pope elected', { name: ru.name });
}
export function succeed(s, r, rng, policies, usurp = false) {
  // A usurping regent comes to the throne as a kinsman would: the child is set aside.
  // A pope is followed by a pope (papacy.js): an election, with no heir, no regency, no shock.
  if (r.pope) return elect(s, r);
  const old = r.ruler, heir = usurp ? null : heirOf(r);
  if (old.held) (s.stats.capt ||= {})[old.setAside ? 'set aside' : 'died held'] = (s.stats.capt[old.setAside ? 'set aside' : 'died held'] || 0) + 1;
  r.regent = null; r.crowned = s.t;
  // The inheritance (FRAME-story §10 C): next half-year the new ruler is shown what the old reign
  // left open (matters.js), once the crown is settled.
  (r.chains ||= []).push({ kind: 'inheritance', at: null, due: s.t + 1 });
  // The chronicle's record of a reign (views.js chronicle): the land held and bound as the ruler
  // died, for its map. Recorded only; no rule reads it.
  if (r.id === s.player) (s.dynasty ||= []).push({ name: old.name, from: old.from ?? 0, to: s.t, age: Math.floor(old.age), fell: !!old.dying, ...(usurp ? { usurped: true } : {}), ...(old.setAside ? { setAside: true } : old.held ? { captive: true } : {}), held: provsOf(s, r.id), bound: boundTo(s, r.id).flatMap((b) => provsOf(s, b.id)) });
  // The law's part (laws.js): shares to younger sons under partition, and sons who rise.
  const split = divide(s, r, heir);
  let base;
  if (heir) {
    r.kin += old.kids.filter((k) => k !== heir && adult(k.age) && !split.gone.has(k)).length;
    // Under seniority the senior kinsman leaves the kin to take the throne.
    if (heir.senior) { r.kin = Math.max(0, r.kin - 1); delete r.senior; }
    const ru = newRuler(rng); ru.age = heir.age;
    // A son held prisoner inherits in captivity (captive.js).
    if (heir.held) ru.held = heir.held;
    // The heir's abilities, rolled at birth (laws.js giftKid); a child of an old save has none.
    if (heir.mar != null) { ru.mar = Math.round(heir.mar); ru.stw = Math.round(heir.stw); ru.dip = Math.round(heir.dip); }
    // What the heir learnt on the council comes into the reign.
    if (heir.trained) { ru.mar = clamp(Math.round(ru.mar + (heir.trained.marshal || 0)), 1, 10); ru.stw = clamp(Math.round(ru.stw + (heir.trained.steward || 0)), 1, 10); ru.dip = clamp(Math.round(ru.dip + (heir.trained.chancellor || 0)), 1, 10); } ru.kids = []; ru.spouse = adult(heir.age) && rng.chance(0.6) ? clamp(heir.age - rng.range(-3, 5), 14, 45) : null;
    r.ruler = ru;
    if (r.id !== s.player) nameRival(s, r, heir.sex, 'heir');
    if (r.id === s.player) { ru.name = heir.name; ru.sex = heir.sex; ru.from = s.t; ru.genes = heir.genes || newGenes(s, 'heir'); if (ru.spouse) { ru.spouseName = heir.spouseName || christen(s, r, heir.sex === 'f' ? 'm' : 'f', r.culture, r.faith, 'wed'); if (heir.spouseName) ru.spouseFrom = heir.wed; ru.spouseGenes = newGenes(s, 'wed'); } }
    // A married grown heir comes to the throne with the children of their age, as the rulers of
    // 1100 do (turn.js newGame); before the laws every reign began childless, and a younger son
    // was grown at only 8% of partition's successions (FRAME-envoys, 574 successions, 6 runs).
    // Their own stream, so the succession draws as before.
    if (ru.spouse && adult(heir.age) && !s.opts.noLaws) {
      const kr = streamFor(s.seed, s.t, 'heirkids:' + r.id), n = kr.range(0, 3);
      for (let i = 0; i < n; i++) {
        const k = giftKid({ age: kr.range(0, Math.max(0, Math.floor(heir.age) - 18)), sex: kr.chance(0.5) ? 'm' : 'f' }, kr);
        if (r.id === s.player) { k.name = christen(s, r, k.sex, r.culture, r.faith, 'heirkid' + i); k.genes = childGenes(s, 'heirkid' + i, ru.genes, ru.spouseGenes); }
        ru.kids.push(k);
      }
    }
    const regent = regentFor(r, heir);
    if (regent) r.regent = { until: s.t + Math.ceil(2 * (D.adult - heir.age)) };
    base = heirBase(heir, ru.dip, regent);
  } else if (r.kin > 0) {
    r.kin--;
    r.ruler = newRuler(rng); r.ruler.age = rng.range(18, 50);
    if (r.id !== s.player) { nameRival(s, r, 'm', 'kin'); r.ruler.kinsman = true; }
    if (r.id === s.player) { r.ruler.name = christen(s, r, 'm', r.culture, r.faith, 'kin'); r.ruler.from = s.t; r.ruler.kinsman = true; r.ruler.genes = newGenes(s, 'kin'); }
    // A regent who seizes the throne has ruled the realm for years: he starts as a grown heir
    // would, not as a stranger kinsman (the author, 2026-12-06, after his usurper of 1183 began at
    // 22 authority and lost four provinces despite 80 gold of oaths).
    base = usurp ? heirBase({ age: D.adult, sex: 'm' }, r.ruler.dip) : heirBase(null, r.ruler.dip);
  } else {
    // The line is ended.
    if (r.id === s.player) { s.ended = { why: 'extinct', t: s.t }; return; }
    s.houses[r.house].end = s.houses[r.house].end ?? s.t;
    const heirs = Object.entries(r.ties).filter(([id, u]) => u > 0 && s.realms[id]?.alive).map(([id]) => s.realms[id]).sort((a, b) => b.auth - a.auth || (a.id < b.id ? -1 : 1));
    if (!s.opts.noUnion && heirs.length && rng.chance(D.union)) {
      const h = heirs[0], pids = provsOf(s, r.id);
      if (h.id === s.player) s.stats.unions++;
      note(s, h, 'inherits', { who: r.id, n: pids.length });
      if (pids.length <= 2 && !r.over) {
        for (const pid of pids) { setOwner(s, pid, h.id); s.prov[pid].held = s.t - D.freshTurns / 2; }
        for (const b of [...boundTo(s, r.id)]) bindTo(s, b, h.id);
        r.alive = false; bump(s); ended(s, 'inherited'); return;
      }
      if (!r.over) bindTo(s, r, h.id, 60);
    }
    r.house = 'r' + s.next++; s.houses[r.house] = { id: r.house, start: 0, sum: 0, end: null };
    r.ruler = newRuler(rng); r.kin = rng.range(0, 2); r.ties = {};
    base = heirBase(null, r.ruler.dip);
  }
  // A new reign, a new temper (the author, 2026-12-06): the house's list, tilted by this ruler.
  // Its own stream, so the succession draws as before.
  if (r.id !== s.player && !s.opts.fixedTemper) r.temper = drawTemper(s, r, streamFor(s.seed, s.t, 'temper:' + r.id));
  // The new ruler's authority, and the test of everything the old one held.
  if (!s.opts.noAuthority) r.auth = clamp(D.inherit * r.auth + base, 0, D.authMax);
  const { ratio, shock } = shockOf(s, r, r.auth);
  for (const [id, u] of Object.entries(r.ties)) if (u > 0 && s.realms[id]) { s.realms[id].ties[r.id] = Math.min(s.realms[id].ties[r.id] ?? 0, s.t + 10); r.ties[id] = Math.min(u, s.t + 10); }
  const info = { shock, ratio, heirAge: heir ? heir.age : null, kin: !heir, usurp,
    ...(split.made.length ? { shares: split.made } : {}), ...(split.rose.length ? { sons: split.rose } : {}), ...(heir?.senior ? { senior: true } : {}) };
  if (split.made.length || split.rose.length) {
    if (r.id === s.player) { s.stats.shares = (s.stats.shares || 0) + split.made.length; s.stats.sonsRose = (s.stats.sonsRose || 0) + split.rose.length; }
    note(s, r, 'divided', { shares: split.made, sons: split.rose, law: lawOf(r) });
  }
  for (const m of split.made) if (s.realms[m.id]?.alive) { s.realms[m.id].ties[r.id] = r.ties[m.id] = s.t + 20; }
  // A quiet succession (the author, 2026-12-04): no province could rise, so buying the oaths,
  // granting to kin and riding the realm would end alike. The shock lands at once and the new
  // reign opens with one boon instead: the player's on the reign card, every rival's by policy.
  if (riskWith(s, r, () => shock).rise <= 0) {
    landShock(s, r, rng, policies, 'quiet', info);
    if (r.id === s.player && policies) addCard(s, { kind: 'reign', ...(info.shares ? { shares: info.shares } : {}), ...(info.sons ? { sons: info.sons } : {}) });
    else if (policies?.(r).reign) crownBoon(s, r, policies(r).reign(s, r));
    return;
  }
  // The player's crown waits on the succession card (cards.js), answered as the next half-year
  // begins; every rival answers the same choice now, by its policy (FRAME-crown).
  if (r.id === s.player && policies) {
    addCard(s, { kind: 'crown', ...info });
    note(s, r, 'succession', { pending: true, auth: Math.round(r.auth), name: r.ruler.name, age: Math.floor(r.ruler.age), ...(r.regent ? { regent: true } : {}), ...(usurp ? { usurp: true } : {}) });
    return;
  }
  const ans = policies?.(r).heir ? policies(r).heir(s, r, shock) : 'none';
  landShock(s, r, rng, policies, ans, info);
}
/** The succession's shock lands, met as the answer says (FRAME-crown, approved 2026-12-03):
 *    oaths  gold, `oath` a level of wealth, halves the shock in each province paid for, the
 *           likeliest to rise first, as far as the gold goes
 *    kin    the provinces more likely than kinFrom to rise go to a kinsman, one realm bound to
 *           this one; it needs a living kinsman
 *    ride   the whole army meets the risings, at war too, each put down adding authority; the
 *           realm's armies stand still for the half-year
 *    none   as before the cards (a realm with no policy)
 *  atCourt: answered on the card at the start of a half-year, whose campaign is the one stilled. */
export function landShock(s, r, rng, policies, ans, info, atCourt = false) {
  const { shock, ratio } = info;
  if (ans === 'kin' && !(r.kin > 0)) ans = 'ride';
  const half = new Set();
  let paid = 0, kinRealm = null;
  const open = (pid) => pid !== r.capital && !s.prov[pid].occ;
  if (ans === 'oaths') {
    const at = provsOf(s, r.id).filter((pid) => open(pid) && s.prov[pid].loy - shock < D.revoltBelow).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1));
    for (const pid of at) { const price = D.crown.oath * s.prov[pid].dev; if (r.gold < price) continue; r.gold -= price; paid += price; half.add(pid); }
  }
  if (ans === 'kin') {
    const go = provsOf(s, r.id).filter((pid) => open(pid) && riseChance(s.prov[pid].loy - shock) > D.crown.kinFrom);
    if (go.length) { kinRealm = newRealm(s, go, rng, 'granted'); r.kin--; kinRealm.ties[r.id] = r.ties[kinRealm.id] = s.t + 20; }
  }
  for (const pid of provsOf(s, r.id)) s.prov[pid].loy -= pid === r.capital ? 0 : half.has(pid) ? shock / 2 : shock;
  for (const b of boundTo(s, r.id)) b.loy -= tied(r, b) ? 0 : shock * D.crown.vassalShock;   // homage, renewed (tuning: crown)
  if (kinRealm) bindTo(s, kinRealm, r.id, D.crown.kinLoy);
  const before = provsOf(s, r.id).length, boundBefore = boundTo(s, r.id).length;
  const only = { r, ride: ans === 'ride' };
  revolts(s, rng, 'succession', policies, only);
  // Riding out to meet risings keeps the armies home; with nothing risen there is no ride.
  if (ans === 'ride' && only.rose) r.still = s.t + (atCourt ? 0 : 1);
  const lostP = before - provsOf(s, r.id).length, lostB = boundBefore - boundTo(s, r.id).length;
  const met = { answer: ans, ...(paid ? { paid } : {}), ...(kinRealm ? { granted: provsOf(s, kinRealm.id).length } : {}) };
  if (r.id === s.player) {
    s.stats.successions.push({ t: s.t, lostP, lostB, ratio, heirAge: info.heirAge, kin: info.kin, ...met });
    if (lostP > 0 || lostB > 0) crisis(s, r, 'succession');
    if (ans === 'quiet') note(s, r, 'succession', { lostP, lostB, auth: Math.round(r.auth), name: r.ruler.name, age: Math.floor(r.ruler.age), ...(r.regent ? { regent: true } : {}), ...(info.usurp ? { usurp: true } : {}), quiet: true });
    else note(s, r, 'crown met', { lostP, lostB, ...met });
  } else {
    s.stats.rivalSucc = (s.stats.rivalSucc || []).concat([{ ratio, lostP, lostB, answer: ans, rose: only.rose }]).slice(-1000);
    note(s, r, 'succession', { lostP, lostB, auth: Math.round(r.auth), name: r.ruler.name, age: Math.floor(r.ruler.age), ...(r.regent ? { regent: true } : {}), ...(info.usurp ? { usurp: true } : {}), ...met });
  }
}
/** A quiet succession's boon (the author, 2026-12-04: "some small boost when you succeed into
 *  the throne"), one of three, each sized as a guess to be worth about the same:
 *    feast     the new ruler's authority, `feast` more
 *    charters  every province's loyalty, `charters` more
 *    hoard     gold, `hoard` half-years of the land's dues */
export function crownBoon(s, r, ans) {
  const B = D.reign;
  if (ans === 'charters') for (const pid of provsOf(s, r.id)) s.prov[pid].loy = clamp(s.prov[pid].loy + B.charters, 0, 100);
  else if (ans === 'hoard') r.gold += Math.round(B.hoard * landIncome(s, r));
  else { ans = 'feast'; if (!s.opts.noAuthority) r.auth = clamp(r.auth + B.feast, 0, D.authMax); }
  if (r.id === s.player) { (s.stats.boons ||= []).push(ans); note(s, r, 'boon', { answer: ans }); }
}
/** The succession card answered (cards.js). */
export function resolveCrown(s, r, c, ans, policies) {
  landShock(s, r, streamFor(s.seed, s.t, 'crown'), policies, ['oaths', 'kin', 'ride'].includes(ans) ? ans : 'ride', c, true);
}
