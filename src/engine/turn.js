// A new game, the order of a half-year turn, and a whole run.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { PROVINCES, REALMS, HOLY } from '../data/era1100.js';
import { D } from '../data/tuning.js';
import { streamFor } from './rng.js';
import { lives, load, loyalty } from './authority.js';
import { integrate, marry, offerBond } from './diplomacy.js';
import { holyWinter } from './holywar.js';
import { score, value } from './legacy.js';
import { economy, manpower, newRealm } from './realm.js';
import { canPost, maxPosts } from './trade.js';
import { declare, peaceCheck, summer } from './war.js';
import { addAuth, alive, bindTo, bump, clamp, crisis, isWinter, newRuler, note, provsOf } from './world.js';


// ---------------------------------------------------------------------------------------
// The start.
export function newGame(seed, opts = {}) {
  const rng = streamFor(seed, 0, 'start');
  const s = { seed, t: 0, ver: 0, opts, player: opts.start || 'byz', next: 1, prov: {}, order: PROVINCES.map((p) => p[0]),
    realms: {}, wars: [], truce: {}, houses: {}, log: [], ended: null,
    stats: { live: [], crises: [], successions: [], revolts: 0, lostToRevolt: 0, wars: 0, warsWon: 0, warsLost: 0,
      annexed: 0, bound: 0, unions: 0, crusades: 0, maxHeld: 0, built: 0, startOwner: {}, ends: {},
      holy: [], called: 0, answers: {}, jerChanges: 0, patronOf: null, orderMenMax: 0 } };
  // Zeal for each faith that calls holy war (docs/FRAME-holywar.md), and the military orders.
  s.zeal = { ...D.zeal0 };
  s.orders = D.orders.map((id) => ({ id, men: 0, patrons: [] }));
  for (const [id, lat, lon, owner, faith, culture, dev, walls, ...flags] of PROVINCES) {
    s.prov[id] = { id, owner, faith, culture, dev, dev0: dev, walls, hub: flags.includes('hub'), held: -D.freshTurns * 2, loy: 70, occ: null, siege: 0 };
    s.stats.startOwner[id] = owner;
  }
  for (const [id, d] of Object.entries(REALMS)) {
    const ruler = newRuler(rng, d.ruler);
    if (d.ruler) { ruler.spouse = d.spouse ?? null; ruler.kids = (d.kids || []).map(([age, sex]) => ({ age, sex })); }
    else {
      if (ruler.age >= 18 && rng.chance(0.85)) ruler.spouse = clamp(ruler.age - rng.range(0, 12), 16, 60);
      const n = ruler.spouse ? rng.range(0, 3) : 0;
      for (let i = 0; i < n; i++) ruler.kids.push({ age: rng.range(0, Math.max(0, ruler.age - 18)), sex: rng.chance(0.5) ? 'm' : 'f' });
    }
    const r = { id, alive: true, faith: d.faith, culture: d.culture, capital: d.capital, house: id,
      auth: d.auth ?? rng.range(35, 65), ruler, kin: d.kin ?? rng.range(0, 2), over: d.over || null,
      loy: 70, ties: {}, gold: 30, men: 0, tax: 'normal', temper: null, zeroAuth: 0, capLost: 0, crown: 0 };
    s.realms[id] = r;
    s.houses[id] = { id, start: 0, sum: 0, end: null };
  }
  for (const r of Object.values(s.realms)) r.men = 0.7 * manpower(s, r.id);
  for (const h of Object.values(s.houses)) h.start = value(s, h.id, false);
  // Temperaments: every rival draws one; the draw does not depend on the player's arm.
  const temp = streamFor(seed, 0, 'temper');
  const temps = opts.temperaments || D.tempers;
  for (const r of Object.values(s.realms)) r.temper = temp.weighted(temps.map(([k, w]) => ({ k, weight: w }))).k;
  s.realms[s.player].temper = 'player';
  return s;
}

// ---------------------------------------------------------------------------------------
// Winter: the court. The realm's policy decides; the rules carry it out.
export function winter(s, policies) {
  // Every realm, the player's too, decides on the winter as it stands; then the decisions are
  // carried out in a drawn order. No realm reacts to a move made earlier the same winter, so a
  // person deciding from the screen plays by exactly the rules a policy does.
  const plans = {};
  for (const r of alive(s)) plans[r.id] = policies(r)(s, r);
  const order = alive(s).map((r) => r.id);
  const rng = streamFor(s.seed, s.t, 'court');
  rng.shuffle(order);
  for (const id of order) {
    const r = s.realms[id];
    if (!r || !r.alive || !plans[id]) continue;
    const d = plans[id];
    // Taxes.
    r.tax = d.tax || 'normal';
    // Authority's winter: the throne, stewardship, holy places, taxes, and the pull back.
    const holy = provsOf(s, r.id).filter((pid) => HOLY[pid]?.includes(r.faith)).length;
    addAuth(r, D.authBase + D.authStw * r.ruler.stw + D.holyAuth * holy + D.taxAuth[r.tax] - D.authPull * r.auth);
    // Piety and gifts: gold into authority.
    if (d.piety && r.gold >= D.pietyGold) { r.gold -= D.pietyGold; addAuth(r, D.pietyAuth); }
    // Building.
    if (d.build) {
      const p = s.prov[d.build];
      const c = D.buildCost * (p.dev + 1);
      if (p.owner === r.id && p.dev < D.devMax && r.gold >= c) { r.gold -= c; p.dev++; if (r.id === s.player) s.stats.built++; }
    }
    if (d.walls) {
      const p = s.prov[d.walls];
      const c = D.wallCost * (p.walls + 1);
      if (p.owner === r.id && p.walls < D.wallMax && r.gold >= c) { r.gold -= c; p.walls++; if (r.id === s.player) s.stats.walls = (s.stats.walls || 0) + 1; }
    }
    // Marriage: the ruler's, then the heir's.
    if (d.marry) { r.wed = s.t; marry(s, r, s.realms[d.marry], rng); }
    // Releasing a province the realm cannot hold, as a bound realm.
    for (const pid of d.release || []) if (s.prov[pid].owner === r.id && pid !== r.capital && !s.prov[pid].occ) {
      const nr = newRealm(s, [pid], rng, 'released'); bindTo(s, nr, r.id, 60); note(s, r, 'release', { pid });
    }
    // Asking a smaller tied house to bend the knee.
    if (d.vassalize) offerBond(s, r, s.realms[d.vassalize], rng);
    // Folding a loyal bound realm into the crown.
    if (d.integrate) integrate(s, r, s.realms[d.integrate]);
    // A trading post abroad.
    if (d.post && canPost(s, r, d.post) && (r.posts || []).length < maxPosts(s, r) && r.gold >= D.postCost) {
      r.gold -= D.postCost; (r.posts ||= []).push(d.post); if (r.id === s.player) s.stats.posts = (s.stats.posts || 0) + 1;
      note(s, r, 'post', { at: d.post });
    }
    // Patronage of a military order: gold now and each turn, a chapter of knights at home.
    if (d.patron && !r.patronOf && r.faith === 'latin' && r.gold >= D.patronCost) {
      const o = s.orders.find((x) => x.id === d.patron);
      if (o && s.t >= D.orderFrom) { r.gold -= D.patronCost; r.patronOf = o.id; o.patrons.push(r.id); if (r.id === s.player) s.stats.patronOf = o.id; note(s, r, 'patron', { of: o.id }); }
    }
    // War.
    if (d.war) declare(s, r, s.realms[d.war]);
  }
  holyWinter(s, policies);
}

export function tidy(s) {
  for (const r of alive(s)) {
    if (r.posts?.length) r.posts = r.posts.filter((pid) => {
      const o = s.prov[pid].owner;
      return o !== r.id && !s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(o)) || (w.d.includes(r.id) && w.a.includes(o)));
    });
    for (const [id, u] of Object.entries(r.ties)) if (u <= s.t || !s.realms[id]?.alive) delete r.ties[id];
    if (r.over && !s.realms[r.over]?.alive) { r.over = null; bump(s); }
  }
  s.wars = s.wars.filter((w) => w.a.length && w.d.length);
}
export function judge(s) {
  const me = s.realms[s.player];
  if (!me.alive) { s.ended = s.ended || { why: 'capital', t: s.t }; return; }
  if (s.ended) return;
  const cap = s.prov[me.capital];
  me.capLost = cap.owner !== me.id ? 99 : cap.occ ? me.capLost + 1 : 0;
  if (me.capLost >= 4) { s.ended = { why: 'capital', t: s.t }; return; }
  me.zeroAuth = me.auth <= 0.5 && !s.opts.noAuthority ? me.zeroAuth + 1 : 0;
  if (me.zeroAuth >= 4) { s.ended = { why: 'deposed', t: s.t }; return; }
  if (me.auth < 15) crisis(s, me, 'low authority');
  s.stats.maxHeld = Math.max(s.stats.maxHeld, provsOf(s, me.id).length);
}

/** One half-year. */
export function step(s, policies) {
  if (isWinter(s)) winter(s, policies); else summer(s, policies);
  economy(s);
  if (isWinter(s)) loyalty(s);
  lives(s, policies);
  tidy(s);
  score(s);
  judge(s);
  const me = s.realms[s.player];
  s.stats.live.push(me.alive ? [s.t, provsOf(s, me.id).length, Math.round(me.auth), Math.round(load(s, me))] : [s.t]);
  s.t++;
  if (!s.ended && s.t >= D.turns) s.ended = { why: 'era', t: s.t };
  // The campaign season ends: peace is made before the winter, so every realm (the player
  // too) decides with the year's wars settled.
  if (!s.ended && isWinter(s)) for (const w of [...s.wars]) peaceCheck(s, w);
}

/** A whole run. opts.policy is the player's; opts.policyFor(temper) gives the rivals'. */
export function play(seed, opts) {
  const s = newGame(seed, opts);
  const cache = new Map();
  const policies = (r) => {
    if (r.id === s.player) return opts.policy;
    if (!cache.has(r.temper)) cache.set(r.temper, opts.policyFor(r.temper));
    return cache.get(r.temper);
  };
  s.termsOf = (W, L, taken) => (policies(W).terms ? policies(W).terms(s, W, L, taken) : 'annex');
  while (!s.ended) step(s, policies);
  delete s.termsOf;
  return s;
}
