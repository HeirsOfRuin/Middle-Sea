// The core: authority, the load it carries, loyalty, revolts, lives and succession.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { D } from '../data/tuning.js';
import { streamFor } from './rng.js';
import { ADJ, hops } from './geo.js';
import { newRealm, power, transfer } from './realm.js';
import { childGenes, newGenes } from './genes.js';
import { provFx, realmFx } from './tech.js';
import { addAuth, adult, alive, annual, bindTo, boundTo, bump, christen, clamp, crisis, ended, index, isWinter, newRuler, note, provsOf, setOwner, tied } from './world.js';


// ---------------------------------------------------------------------------------------
// Derived numbers. One function each (game-building rule 1).

/** The holding cost of one province to a realm. */
export function cost(s, r, pid) {
  const p = s.prov[pid];
  const h = Math.min(D.costHopCap, hops(r.capital, pid));
  const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
  return D.costBase + D.costHop * h + (p.faith !== r.faith ? D.costFaith * (1 - Math.min(1, (p.eased || 0) / 100)) : 0) + (p.culture !== r.culture ? D.costCulture : 0) + D.costFresh * fresh;
}
/** Everything the ruler's authority has to carry: own land, plus a share of bound realms' land. */
export function load(s, r) {
  if (s.opts.noAuthority) return 0;
  const ix = index(s), key = r.id + '|' + s.t + '|' + r.capital;
  if (ix.load[key] !== undefined) return ix.load[key];
  let L = 0;
  let n = 0;
  for (const pid of provsOf(s, r.id)) { L += cost(s, r, pid); n++; }
  for (const b of boundTo(s, r.id)) for (const pid of provsOf(s, b.id)) { L += D.boundShare * cost(s, r, pid); n += D.boundShare; }
  // The brake that grows with the realm: every province held makes every other one dearer.
  return (ix.load[key] = L * (1 + n / D.sizeScale));
}
export const authOf = (s, r) => (s.opts.noAuthority ? D.authMax : r.auth);
export const margin = (s, r) => authOf(s, r) - load(s, r);
export function loyalty(s) {
  const rng = streamFor(s.seed, s.t, 'loyalty');
  for (const r of alive(s)) {
    const m = margin(s, r);
    for (const pid of provsOf(s, r.id)) {
      const p = s.prov[pid];
      p.loy += D.loyDrift * (loyTarget(s, r, p, m) - p.loy) + (rng.next() - 0.5) * 2 * D.loyNoise;
      p.loy = clamp(p.loy, 0, 100);
    }
    if (r.over && s.realms[r.over]?.alive) {
      const o = s.realms[r.over], mo = margin(s, o);
      const T = D.loyBase - D.boundPride + D.loyMargin * mo + (o.faith === r.faith ? D.loyFaith : -D.loyFaith) + (tied(o, r) ? D.loyTie : 0) - (power(s, r) > power(s, o) ? 15 : 0) + realmFx(s, o, 'vassal');
      r.loy = clamp(r.loy + D.loyDrift * (T - r.loy) + (rng.next() - 0.5) * 2 * D.loyNoise, 0, 100);
    }
  }
  revolts(s, rng);
}
export function loyTarget(s, r, p, m) {
  const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
  return D.loyBase + D.loyMargin * m + (p.faith === r.faith ? D.loyFaith : -D.loyFaith) + (p.culture === r.culture ? D.loyCulture : -D.loyCulture)
    - D.loyFresh * fresh + D.loyTax[r.tax] + (p.id === r.capital ? D.loyCapital : 0) + realmFx(s, r, 'loy') + provFx(s, p, r, 'loy');
}
export function revolts(s, rng, cause = 'unrest') {
  const broke = [];
  for (const r of alive(s)) {
    let hand = r.men * (s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id)) ? 0.4 : 0.8);
    for (const pid of provsOf(s, r.id)) {
      const p = s.prov[pid];
      if (p.loy >= D.revoltBelow || pid === r.capital || p.occ) continue;
      if (!rng.chance((D.revoltBelow - p.loy) / D.revoltScale)) continue;
      const rebels = D.rebelsPerDev * p.dev * (1 + (D.revoltBelow - p.loy) / D.revoltBelow);
      if (r.id === s.player) { s.stats.revolts++; crisis(s, r, 'revolt'); }
      if (hand >= rebels * D.suppressRatio) { hand -= rebels; r.men -= 0.3 * rebels; p.loy += 20; addAuth(r, -1); continue; }
      broke.push({ pid, from: r.id });
      if (r.id === s.player) s.stats.lostToRevolt++;
    }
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
  // Breakaways: a neighbour of the same faith and tongue takes them in, or they stand alone,
  // with contiguous breakaways of one tongue from one realm standing together.
  const left = [];
  for (const b of broke) {
    const p = s.prov[b.pid];
    const host = ADJ[b.pid].map((n) => s.realms[s.prov[n].owner]).find((x) => x && x.alive && x.id !== b.from && x.faith === p.faith && x.culture === p.culture && margin(s, x) > 0 && x.id !== s.player);
    if (host) { transfer(s, b.pid, host.id); note(s, s.realms[b.from], 'defected', { pid: b.pid, to: host.id }); }
    else left.push(b);
  }
  const done = new Set();
  for (const b of left) {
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
    if (isWinter(s) && ru.spouse && ru.spouse < D.fertileTo && ru.age < D.rulerFertileTo && rng.chance(D.birth)) {
      const k = { age: 0, sex: rng.chance(0.5) ? 'm' : 'f' };
      if (r.id === s.player) { k.name = christen(s, r, k.sex, r.culture, r.faith, 'born'); k.genes = childGenes(s, 'born' + ru.kids.length, ru.genes, ru.spouseGenes); note(s, r, 'birth', { name: k.name, sex: k.sex }); }
      ru.kids.push(k);
    }
    if (isWinter(s) && !ru.spouse && adult(ru.age) && ru.age < 55 && rng.chance(0.5)) {   // a match at home
      ru.spouse = clamp(ru.age - rng.range(0, 10), 16, 45);
      if (r.id === s.player) { ru.spouseName = christen(s, r, 'f', r.culture, r.faith, 'wed'); ru.spouseFrom = null; ru.spouseGenes = newGenes(s, 'wed'); }
    }
    ru.age += 0.5;
    if (isWinter(s) && r.kin < 2 && rng.chance(D.kinGrow)) r.kin++;
    if (ru.dying || rng.chance(annual(ru.age) / 2)) succeed(s, r, rng, policies);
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
export function heirOf(ru) {
  const grown = (sex) => ru.kids.filter((k) => k.sex === sex).sort((a, b) => b.age - a.age)[0];
  return grown('m') || grown('f') || null;
}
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
  let hand = r.men * (s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id)) ? 0.4 : 0.8), rise = 0, lost = 0;
  const provinces = [];
  for (const pid of provsOf(s, r.id)) {
    const p = s.prov[pid];
    if (pid === r.capital || p.occ) continue;
    const loy = p.loy - shock;
    const c = loy >= D.revoltBelow ? 0 : Math.min(1, (D.revoltBelow - loy) / D.revoltScale);
    if (!c) continue;
    rise += c;
    const rebels = D.rebelsPerDev * p.dev * (1 + (D.revoltBelow - loy) / D.revoltBelow);
    if (hand >= rebels * D.suppressRatio) hand -= c * rebels;
    else lost += c;
    provinces.push({ id: pid, chance: c });
  }
  return { ratio, shock, rise, lost, provinces };
}
/** The crown's warning, for any realm: the heir, whether a regent would rule for them, the
 *  authority they would start with (as succeed() works it, the heir's diplomacy taken at the
 *  middle of its roll, 5 plus what they learnt on the council) and successionRisk() at that
 *  authority. The screens show it for the player; good play reads it before a war (policy.js).
 *  auth and risk are null when the house would end. */
export function crownNow(s, r) {
  const heir = heirOf(r.ruler);
  const dip = Math.max(1, Math.min(10, Math.round(5 + (heir?.trained?.chancellor || 0))));
  const regent = regentFor(r, heir);
  const base = heir || r.kin > 0 ? heirBase(heir, dip, regent) : null;
  const auth = base === null ? null : Math.max(0, Math.min(D.authMax, D.inherit * r.auth + base));
  return { heir, regent, auth, risk: auth === null ? null : successionRisk(s, r, auth) };
}
export function succeed(s, r, rng, policies, usurp = false) {
  // A usurping regent comes to the throne as a kinsman would: the child is set aside.
  const old = r.ruler, heir = usurp ? null : heirOf(old);
  r.regent = null;
  // The chronicle's record of a reign (views.js chronicle): the land held and bound as the ruler
  // died, for its map. Recorded only; no rule reads it.
  if (r.id === s.player) (s.dynasty ||= []).push({ name: old.name, from: old.from ?? 0, to: s.t, age: Math.floor(old.age), fell: !!old.dying, ...(usurp ? { usurped: true } : {}), held: provsOf(s, r.id), bound: boundTo(s, r.id).flatMap((b) => provsOf(s, b.id)) });
  const before = provsOf(s, r.id).length, boundBefore = boundTo(s, r.id).length;
  let base;
  if (heir) {
    r.kin += old.kids.filter((k) => k !== heir && adult(k.age)).length;
    const ru = newRuler(rng); ru.age = heir.age;
    // What the heir learnt on the council comes into the reign.
    if (heir.trained) { ru.mar = clamp(Math.round(ru.mar + (heir.trained.marshal || 0)), 1, 10); ru.stw = clamp(Math.round(ru.stw + (heir.trained.steward || 0)), 1, 10); ru.dip = clamp(Math.round(ru.dip + (heir.trained.chancellor || 0)), 1, 10); } ru.kids = []; ru.spouse = adult(heir.age) && rng.chance(0.6) ? clamp(heir.age - rng.range(-3, 5), 14, 45) : null;
    r.ruler = ru;
    if (r.id === s.player) { ru.name = heir.name; ru.sex = heir.sex; ru.from = s.t; ru.genes = heir.genes || newGenes(s, 'heir'); if (ru.spouse) { ru.spouseName = christen(s, r, heir.sex === 'f' ? 'm' : 'f', r.culture, r.faith, 'wed'); ru.spouseGenes = newGenes(s, 'wed'); } }
    const regent = regentFor(r, heir);
    if (regent) r.regent = { until: s.t + Math.ceil(2 * (D.adult - heir.age)) };
    base = heirBase(heir, ru.dip, regent);
  } else if (r.kin > 0) {
    r.kin--;
    r.ruler = newRuler(rng); r.ruler.age = rng.range(18, 50);
    if (r.id === s.player) { r.ruler.name = christen(s, r, 'm', r.culture, r.faith, 'kin'); r.ruler.from = s.t; r.ruler.kinsman = true; r.ruler.genes = newGenes(s, 'kin'); }
    base = heirBase(null, r.ruler.dip);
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
  // The new ruler's authority, and the test of everything the old one held.
  if (!s.opts.noAuthority) r.auth = clamp(D.inherit * r.auth + base, 0, D.authMax);
  const { ratio, shock } = shockOf(s, r, r.auth);
  for (const pid of provsOf(s, r.id)) s.prov[pid].loy -= pid === r.capital ? 0 : shock;
  for (const b of boundTo(s, r.id)) b.loy -= shock;
  for (const [id, u] of Object.entries(r.ties)) if (u > 0 && s.realms[id]) { s.realms[id].ties[r.id] = Math.min(s.realms[id].ties[r.id] ?? 0, s.t + 10); r.ties[id] = Math.min(u, s.t + 10); }
  revolts(s, rng, 'succession');
  const lostP = before - provsOf(s, r.id).length, lostB = boundBefore - boundTo(s, r.id).length;
  if (r.id === s.player) {
    s.stats.successions.push({ t: s.t, lostP, lostB, ratio, heirAge: heir ? heir.age : null, kin: !heir });
    if (lostP > 0 || lostB > 0) crisis(s, r, 'succession');
  } else s.stats.rivalSucc = (s.stats.rivalSucc || []).concat([{ ratio, lostP, lostB }]).slice(-1000);
  note(s, r, 'succession', { lostP, lostB, auth: Math.round(r.auth), name: r.ruler.name, age: Math.floor(r.ruler.age), ...(r.regent ? { regent: true } : {}), ...(usurp ? { usurp: true } : {}) });
}
