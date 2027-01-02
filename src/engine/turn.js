// A new game, the order of a half-year turn, and a whole run.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { companies, schism } from './late.js';
import { governAct, governTurn, startGovernors } from './governors.js';
import { papacy } from './papacy.js';
import { ERA, PROVINCES, REALMS, HOLY, useEra, enterEra } from '../data/era.js';
import { pestilence } from './plague.js';
import { D } from '../data/tuning.js';
import { FAMILIES } from '../data/names.js';
import { HARD } from '../data/hard.js';
import { streamFor } from './rng.js';
import { lives, load, loyalty } from './authority.js';
import { beginLaw, giftKid, nameHeir, startLaw } from './laws.js';
import { familyAct } from './family.js';
import { integrate, marry, offerBond } from './diplomacy.js';
import { offerPact, pactTaken, tidyPacts } from './pacts.js';
import { appraise, offerDeal, payTributes } from './deals.js';
import { holyElect, holyWinter } from './holywar.js';
import { answerMatters, drawMatters } from './matters.js';
import { captivity } from './captive.js';
import { resolveCards } from './cards.js';
import { disband, priceOf, recruit, refill, refillCost, regimentsOf, slots } from './army.js';
import { TYPES } from '../data/army.js';
import { canCharter, cannotLane, charter, laneOf, ROUTES, stake, tradeIncome } from './routes.js';
import { councilAuth, councilTurn, seatCouncils } from './council.js';
import { assignObjectives, trackObjectives } from './objectives.js';
import { childGenes, newGenes } from './genes.js';
import { score, value } from './legacy.js';
import { buildPrice, drawTemper, economy, manpower, newRealm, frozen } from './realm.js';
import { canPost, cannotGrowPost, maxPosts, postLevel } from './trade.js';
import { BEATS, declare, peaceCheck, warKey } from './war.js';
import { campaign, foldArmies, orderArmies, sendHome, warBetween } from './armies.js';
import { addAuth, alive, bindTo, bump, christen, clamp, crisis, inReach, isWinter, newRuler, note, provsOf } from './world.js';
import { beginRaise, cannotRaise, demolish, growth, raiseCost, realmFx, startTech, techTurn } from './tech.js';


// ---------------------------------------------------------------------------------------
// The start.
/** The cut (or, below zero, the boost) a house's standard game takes outside the tutorial, sized
 *  by sim/hard.js to D.standardAim. None in the tutorial, for a founded house or a lord, or where
 *  a cut is given. */
const standardCut = (o) => (o.cut !== undefined || o.tutorial || o.founder || o.lord ? 0 : HARD[o.start || 'byz']?.cut?.[0] || 0);

/** The rivals' dials at the save's level (D.hard; FRAME-levels): set once when the game begins and
 *  kept in its save, so a game begun before them plays on without them (the author, 2026-12-14:
 *  saves already begun keep their level). None in the tutorial. A measurement may switch each off
 *  (noThink, noEdge, noRich). */
const dialsOf = (o) => {
  if (o.tutorial || o.dials) return o.dials || null;
  const h = D.hard[o.hard || 0];
  return { think: o.noThink ? 0 : h.think, edge: o.noEdge ? 1 : h.edge, income: o.noRich ? 1 : h.income };
};

export function newGame(seed, opts = {}) {
  useEra(opts.era || 'era1100');   // the era's world (src/data/era.js); 1100 unless named
  if (ERA.off) opts = { ...ERA.off, ...opts };   // rules with no place in this era (era323.js, era527.js)
  if (standardCut(opts)) opts = { ...opts, cut: standardCut(opts) };
  if (dialsOf(opts)) opts = { ...opts, dials: dialsOf(opts) };
  const rng = streamFor(seed, 0, 'start');
  const s = { seed, t: 0, ver: 0, opts, player: opts.start || 'byz', next: 1, prov: {}, order: PROVINCES.map((p) => p[0]),
    realms: {}, wars: [], truce: {}, houses: {}, log: [], ended: null,
    stats: { live: [], crises: [], successions: [], revolts: 0, lostToRevolt: 0, wars: 0, warsWon: 0, warsLost: 0,
      annexed: 0, bound: 0, unions: 0, crusades: 0, maxHeld: 0, built: 0, startOwner: {}, ends: {},
      holy: [], called: 0, answers: {}, jerChanges: 0, patronOf: null, orderMenMax: 0 } };
  if (opts.era && opts.era !== 'era1100') s.era = opts.era;   // a game without one is 1100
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
      loy: 70, ties: {}, gold: 30, men: 0, tax: 'normal', temper: null, zeroAuth: 0, capLost: 0, crown: 0, law: startLaw(s, id, d.faith, d.culture) };
    // The children's abilities (laws.js), from a stream of their own so the start draws as before.
    const gift = streamFor(seed, 0, 'gifts:' + id);
    for (const k of ruler.kids) giftKid(k, gift);
    // A ruler who starts the era a child rules under a regent until grown, as an heir crowned a
    // child does (authority.js succeed): al-Nasir Hasan of 1347, raised at twelve by his emirs.
    if (d.regent && ruler.age < D.adult) r.regent = { until: Math.ceil(2 * (D.adult - ruler.age)) };
    // Rivals are named only where the family is checked (names.js FAMILIES, HISTORY §1 and §9b);
    // the others stay "the ruler of" their realm until an heir, a person born in play, is crowned.
    if (FAMILIES[id]?.ruler) { ruler.name = FAMILIES[id].ruler; ruler.sex = 'm'; ruler.from = 0; }
    // The pope (papacy.js): elected old, with no wife and no sons; his age from a stream of its own.
    if (d.pope) { r.pope = true; ruler.sex = 'm'; ruler.spouse = null; ruler.kids = []; ruler.age = streamFor(seed, 0, 'pope').range(D.papacy.ageFrom, D.papacy.ageTo); }
    s.realms[id] = r;
    s.houses[id] = { id, start: 0, sum: 0, end: null };
  }
  // A ruler who starts the era a prisoner (captive.js): Bohemond of Antioch, taken in 1100.
  if (!opts.noCapture) for (const [id, d] of Object.entries(REALMS)) if (d.held && s.realms[d.held]) s.realms[id].ruler.held = { by: d.held, t: 0 };
  // A lord inside a kingdom (FRAME-newhouse A): the player's house is carved from one of the
  // king's provinces, bound to him.
  if (opts.lord) {
    const { kingdom, pid } = opts.lord, k = s.realms[kingdom];
    if (!k || s.prov[pid]?.owner !== kingdom || pid === k.capital || k.over) throw new Error('a lord needs a province, not the capital, of a kingdom bound to no one');
    const nr = newRealm(s, [pid], streamFor(seed, 0, 'lord'), 'lord');
    bindTo(s, nr, kingdom, D.lordLoy);
    s.player = nr.id;
  }
  startGovernors(s);   // the empires of 527 begin governed (governors.js)
  startTech(s);   // the advances each realm holds in 1100, and empty building slots (tech.js)
  for (const r of Object.values(s.realms)) r.men = 0.7 * manpower(s, r.id);
  for (const h of Object.values(s.houses)) h.start = value(s, h.id, false);
  // Temperaments: every rival draws one; the draw does not depend on the player's arm.
  const temp = streamFor(seed, 0, 'temper');
  for (const r of Object.values(s.realms)) r.temper = drawTemper(s, r, temp);
  s.realms[s.player].temper = 'player';
  if (opts.founder) found(s, opts.founder);
  nameFamily(s);
  seatCouncils(s);
  assignObjectives(s, opts.objectives);
  // The routes' first half-year of income, so the first winter's treasury knows it (routes.js).
  s.tradeIncome = Object.fromEntries(Object.entries(tradeIncome(s).gold).map(([k, v]) => [k, Math.round(v * 100) / 100]));
  drawMatters(s);
  return s;
}
/** A founder of the player's own making replaces the realm's ruler of 1100 (FRAME-newhouse B).
 *  Drawn from its own stream, so the world is the one a plain start of the realm would get. */
function found(s, f) {
  const F = D.founder, r = s.realms[s.player];
  const pts = [f.mar, f.stw, f.dip];
  if (pts.some((x) => !Number.isInteger(x) || x < F.min || x > F.max) || pts.reduce((a, x) => a + x, 0) !== F.points) throw new Error(`a founder has ${F.points} points, each from ${F.min} to ${F.max}`);
  const A = F.ages[f.age] || F.ages.settled;
  const rng = streamFor(s.seed, 0, 'founder');
  r.ruler = { age: A.age, mar: f.mar, stw: f.stw, dip: f.dip, spouse: A.spouse, kids: A.kids.map((age) => ({ age, sex: rng.chance(0.5) ? 'm' : 'f' })), name: String(f.name || '').trim().slice(0, 30) || null, sex: f.sex === 'f' ? 'f' : 'm', from: 0 };
  { const gift = streamFor(s.seed, 0, 'gifts:founder'); for (const k of r.ruler.kids) giftKid(k, gift); }
  s.founder = { house: String(f.house || '').trim().slice(0, 30) || null, portrait: f.portrait ?? null };
  // The face chosen on the creation screen (its genes), kept if well formed.
  if (f.genes && typeof f.genes === 'object' && Object.values(f.genes).every((v) => Number.isFinite(v))) r.ruler.genes = { ...f.genes };
}
/** The player's family of 1100 by name (src/data/names.js); a name not remembered is drawn. */
function nameFamily(s) {
  const r = s.realms[s.player], f = s.founder ? { ruler: r.ruler.name } : FAMILIES[r.id] || {}, ru = r.ruler;
  ru.sex ||= 'm';
  ru.name = f.ruler || christen(s, r, ru.sex, r.culture, r.faith, 'ruler'); ru.from = 0;
  if (ru.spouse) ru.spouseName = f.spouse || christen(s, r, ru.sex === 'f' ? 'm' : 'f', r.culture, r.faith, 'wed');
  ru.kids.forEach((k, i) => { k.name = f.kids?.[i] || christen(s, r, k.sex, r.culture, r.faith, 'kid' + i); });
  // Their faces (genes.js): the ruler's and spouse's drawn, the children's inherited.
  ru.genes ||= newGenes(s, 'ruler'); if (ru.spouse) ru.spouseGenes = newGenes(s, 'spouse');
  ru.kids.forEach((k, i) => { k.genes = childGenes(s, 'kid' + i, ru.genes, ru.spouseGenes); });
  s.dynasty = [];
}

// ---------------------------------------------------------------------------------------
// Winter: the court. The realm's policy decides; the rules carry it out.
/** What a winter's purchases cost and which can be paid, in the order the engine pays them,
 *  from the gold the realm has now. The engine carries out the ok items; the screen shows the
 *  same list as the player chooses, so a choice never fails without saying why (rule 6). */
export function budget(s, r, d, kinds = ['piety', 'build', 'raise', 'walls', 'recruit', 'refill', 'post', 'lane', 'patron', 'venture', 'charter'], gold0 = r.gold) {
  let gold = gold0;
  const items = [];
  const take = (kind, id, cost, why) => {
    if (why) return items.push({ kind, id, cost, ok: false, why });
    if (gold < cost) return items.push({ kind, id, cost, ok: false, why: `it costs ${cost} gold and ${Math.floor(gold)} is left after the choices before it` });
    gold -= cost; items.push({ kind, id, cost, ok: true });
  };
  for (const kind of kinds) {
    if (kind === 'piety' && d.piety) take('piety', null, D.pietyGold, null);
    if (kind === 'build' && d.build) {
      const p = s.prov[d.build];
      take('build', d.build, Math.round(buildPrice(p.dev) * (r.overseen?.at === d.build && r.overseen.until > s.t ? D.council.overseen : 1)), p.owner !== r.id ? 'it is not your province' : p.dev >= D.devMax ? 'its wealth is already at the most' : null);
    }
    // A building in a slot (tech.js), paid now, standing when its turns are done.
    if (kind === 'raise' && d.raise?.at) take('raise', d.raise.at, raiseCost(d.raise.id) || 0, cannotRaise(s, r, d.raise.at, d.raise.id));
    if (kind === 'walls' && d.walls) {
      const p = s.prov[d.walls];
      take('walls', d.walls, D.wallCost * (p.walls + 1), p.owner !== r.id ? 'it is not your province' : p.walls >= D.wallMax + realmFx(s, r, 'wallMax') ? 'its walls are already at the most' : null);
    }
    // A post opened, or one already kept raised a level (trade.js postLevel).
    if (kind === 'post' && d.post) {
      if ((r.posts || []).includes(d.post)) take('post', d.post, D.postLv.cost[postLevel(r, d.post)] ?? 0, cannotGrowPost(s, r, d.post));
      else take('post', d.post, D.postCost, (r.posts || []).length >= maxPosts(s, r) ? `you keep ${maxPosts(s, r)} posts already` : !canPost(s, r, d.post) ? 'its holder is at war with you, or it is beyond your reach' : null);
    }
    // Ships or caravans on a route (routes.js laneOf), a level at a time.
    if (kind === 'lane' && d.lane) take('lane', d.lane, D.lane.cost[laneOf(r, d.lane)] ?? 0, cannotLane(s, r, d.lane));
    // Men-at-arms (army.js): one regiment recruited a winter, regiments brought back to strength.
    if (kind === 'recruit' && d.recruit) {
      const left = slots(s, r) - regimentsOf(r).filter((m) => !(d.disband || []).includes(m.id)).length;
      take('recruit', d.recruit, TYPES[d.recruit] ? priceOf(r, d.recruit, s) : 0, !TYPES[d.recruit] ? 'no such troops' : left <= 0 ? `you keep ${slots(s, r)} regiments already` : null);
    }
    if (kind === 'refill') for (const id of d.refill || []) {
      const m = regimentsOf(r).find((x) => x.id === id);
      take('refill', id, m ? refillCost(r, m) : 0, !m ? 'that regiment is gone' : m.men >= D.army.size ? 'it is at full strength' : null);
    }
    if (kind === 'venture' && d.venture) {
      const route = ROUTES.find((x) => x.id === d.venture.route), g = d.venture.gold;
      take('venture', d.venture.route, g, !route ? 'no such route' : !D.stakes.includes(g) ? 'not a stake the merchants take' : (r.ventures || []).length >= D.maxVentures ? `you have ${D.maxVentures} ventures at sea already` : null);
    }
    if (kind === 'charter' && d.charter) take('charter', d.charter, D.charterCost, canCharter(s, r, d.charter) ? null : 'only a hub you already sway, held by a house at peace with you');
    if (kind === 'patron' && d.patron) {
      const o = s.orders.find((x) => x.id === d.patron);
      take('patron', d.patron, Math.round(D.patronCost * (1 - realmFx(s, r, 'orderCost'))), !o ? 'no such order' : r.faith !== 'latin' ? 'the orders are latin' : r.patronOf ? `you are already a patron of the ${r.patronOf}` : s.t < D.orderFrom ? 'the orders are not yet founded' : null);
    }
  }
  return { items, left: gold };
}
/** Why r cannot go to war with x now, in words. */
export function warBar(s, r, x) {
  if (!x || !x.alive) return 'that house is gone';
  if (s.wars.some((w) => w.a[0] === r.id)) return 'you are already waging a war';
  if ((r.rest ?? -1) > s.t) return 'your realm is worn from its last war';
  if (r.over === x.id || x.over === r.id) return 'you are bound to each other';
  if ((s.truce[[r.id, x.id].sort().join('|')] ?? -1) > s.t) return 'a truce holds';
  if (!inReach(s, r, x, 'war')) return 'they are beyond your reach: no land of yours or your vassals\' within two days\' road';
  return 'it cannot be declared';
}

/** Orders for each war the realm is in: where to strike, how much to send, press or hold.
 *  Given at court in winter, or before the battle in summer; they stand until changed. */
export function giveOrders(s, r, campaign) {
  for (const [key, o] of Object.entries(campaign || {})) {
    const w = s.wars.find((v) => warKey(v) === key && (v.a.includes(r.id) || v.d.includes(r.id)));
    if (w) (w.orders ||= {})[r.id] = { target: o.target || null, commit: D.commitBy[o.commit] ? o.commit : 'normal', stance: o.stance === 'hold' ? 'hold' : 'press',
      plan: BEATS[o.plan] ? o.plan : null, lead: o.lead === 'captain' ? 'captain' : 'ruler', ...(o.take === 'storm' || o.take === 'starve' ? { take: o.take } : {}) };
  }
}

/** The court, every half-year (FRAME-turn, approved 2026-12-01: "I don't like the 2 turns where
 *  you can't do anything but the specified actions"). Every realm, the player's too, decides on
 *  the turn as it stands; then the decisions are carried out in a drawn order. No realm reacts
 *  to a move made earlier the same turn, so a person deciding from the screen plays by exactly
 *  the rules a policy does. The year's reckoning (authority's year, the council's candidates,
 *  the holy wars' winter) comes only at the turn of the year, in winter. */
export function court(s, policies) {
  const newYear = isWinter(s);
  const plans = {};
  frozen(s, () => { for (const r of alive(s)) plans[r.id] = policies(r)(s, r); });
  // Deals and pacts are weighed on the half-year as every planner saw it (deals.js), so what a
  // house's sheet said is what it does.
  const seen = {};
  frozen(s, () => { for (const [id, d] of Object.entries(plans)) {
    if (d?.deal?.with) seen[id] = appraise(s, s.realms[id], s.realms[d.deal.with], d.deal);
    else if (d?.pact?.with && s.realms[d.pact.with]) seen[id] = pactTaken(s, s.realms[id], s.realms[d.pact.with], d.pact.kind);
  } });
  resolveCards(s, policies);
  // A holy war's leader, elected the half-year before, takes up the war (holywar.js).
  holyElect(s, policies);
  const order = alive(s).map((r) => r.id);
  const rng = streamFor(s.seed, s.t, 'court');
  rng.shuffle(order);
  // Deals are carried out before any house spends (deals.js): what the sheet weighed is still
  // there. Carried out later, in each house's turn, a deal for gold spoiled when the other house
  // had spent it first (the author's first half-year as Castile, 1100: Valencia's 25 gold).
  for (const id of order) { const d = plans[id]; if (d?.deal?.with && s.realms[id]?.alive) offerDeal(s, s.realms[id], d.deal, seen[id]); }
  for (const id of order) {
    const r = s.realms[id];
    if (!r || !r.alive || !plans[id]) continue;
    const d = plans[id];
    // Taxes.
    r.tax = d.tax || 'normal';
    // Authority's year: the throne, stewardship, holy places, taxes, and the pull back.
    if (newYear) {
      const holy = provsOf(s, r.id).filter((pid) => HOLY[pid]?.includes(r.faith)).length;
      addAuth(r, D.authBase + D.authStw * r.ruler.stw + D.holyAuth * holy + D.taxAuth[r.tax] - D.authPull * r.auth + councilAuth(r) + realmFx(s, r, 'auth'));
    }
    // The matters at court, answered before anything is bought.
    answerMatters(s, r, d.answers);
    // What the winter's gold buys, in the order it is paid (budget(): the screen shows the same).
    // Regiments disbanded go first: their slots are free for this winter's recruiting.
    disband(s, r, d.disband);
    if (d.demolish?.at) demolish(s, r, d.demolish.at, d.demolish.id);
    for (const it of budget(s, r, d, ['piety', 'build', 'raise', 'walls', 'recruit', 'refill']).items) {
      if (!it.ok) { note(s, r, 'refused', { what: it.kind, at: it.id, why: it.why }); continue; }
      r.gold -= it.cost;
      if (it.kind === 'piety') { addAuth(r, D.pietyAuth); note(s, r, 'gave', { gold: it.cost, auth: D.pietyAuth }); }
      if (it.kind === 'build') { s.prov[it.id].dev++; if (r.id === s.player) s.stats.built++; note(s, r, 'built', { at: it.id, dev: s.prov[it.id].dev, gold: it.cost }); }
      if (it.kind === 'raise') { beginRaise(s, r, it.id, d.raise.id); note(s, r, 'raising', { at: it.id, id: d.raise.id, gold: it.cost }); }
      if (it.kind === 'recruit') recruit(s, r, it.id);
      if (it.kind === 'refill') refill(s, r, it.id);
      if (it.kind === 'walls') { s.prov[it.id].walls++; if (r.id === s.player) s.stats.walls = (s.stats.walls || 0) + 1; note(s, r, 'walled', { at: it.id, walls: s.prov[it.id].walls, gold: it.cost }); }
    }
    // The law of succession (laws.js): a change begun, an heir named under designation.
    if (d.law) beginLaw(s, r, d.law);
    if (Number.isInteger(d.name)) nameHeir(s, r, d.name);
    // The family's acts (family.js): a child married abroad, tutored, given land, an army or to the church.
    for (const a of Array.isArray(d.family) ? d.family : []) familyAct(s, r, a);
    // Governors named, given land, honoured or replaced (governors.js; 527 only).
    for (const a of Array.isArray(d.gov) ? d.gov : []) governAct(s, r, a);
    // Marriage: the ruler's, then the heir's.
    if (d.marry) { r.wed = s.t; marry(s, r, s.realms[d.marry], rng); }
    // Releasing a province the realm cannot hold, as a bound realm.
    for (const pid of d.release || []) if (s.prov[pid].owner === r.id && pid !== r.capital && !s.prov[pid].occ) {
      const nr = newRealm(s, [pid], rng, 'released'); bindTo(s, nr, r.id, 60); note(s, r, 'release', { pid });
    }
    // Asking a smaller tied house to bend the knee.
    if (d.vassalize) offerBond(s, r, s.realms[d.vassalize], rng);
    // A pact offered (pacts.js): an alliance or a pact of peace.
    if (d.pact?.with && !d.deal?.with) offerPact(s, r, s.realms[d.pact.with], d.pact.kind, seen[id]);
    // Folding a loyal bound realm into the crown.
    if (d.integrate) integrate(s, r, s.realms[d.integrate]);
    // A trading post abroad, and patronage of a military order: paid from what is left.
    for (const it of budget(s, r, d, ['post', 'lane', 'patron', 'venture', 'charter']).items) {
      if (!it.ok) { note(s, r, 'refused', { what: it.kind, at: it.id, why: it.why }); continue; }
      r.gold -= it.cost;
      if (it.kind === 'post' && (r.posts || []).includes(it.id)) { (r.postLv ||= {})[it.id] = postLevel(r, it.id) + 1; note(s, r, 'post grew', { at: it.id, level: r.postLv[it.id] }); }
      else if (it.kind === 'post') { (r.posts ||= []).push(it.id); (r.postLv ||= {})[it.id] = 1; if (r.id === s.player) s.stats.posts = (s.stats.posts || 0) + 1; note(s, r, 'post', { at: it.id }); }
      if (it.kind === 'lane') { (r.lanes ||= {})[it.id] = laneOf(r, it.id) + 1; note(s, r, 'lane', { route: it.id, level: r.lanes[it.id] }); }
      if (it.kind === 'venture') stake(s, r, it.id, it.cost);
      if (it.kind === 'charter') charter(s, r, it.id);
      if (it.kind === 'patron') { const o = s.orders.find((x) => x.id === it.id); r.patronOf = o.id; o.patrons.push(r.id); if (r.id === s.player) s.stats.patronOf = o.id; note(s, r, 'patron', { of: o.id }); }
    }
    // A lord rising against the liege (FRAME-newhouse A): the bond is broken and war declared.
    if (d.rebel && r.over) {
      const liege = s.realms[r.over];
      bindTo(s, r, null);
      if (liege?.alive && declare(s, r, liege)) { addAuth(liege, -4); note(s, r, 'rebelled', { against: liege.id }); }
      else { bindTo(s, r, liege?.id || null, Math.max(0, r.loy - D.refuseLiege)); note(s, r, 'refused', { what: 'rebel', why: liege?.alive ? warBar(s, r, liege) : 'your liege is gone' }); }
    }
    // Making peace as the war stands (a side's leader), or leaving a war one joined (an ally).
    if (d.peace) {
      const w = s.wars.find((v) => warKey(v) === d.peace);
      if (!w || !(w.a.includes(r.id) || w.d.includes(r.id))) note(s, r, 'refused', { what: 'peace', why: 'that war has already ended' });
      else if (w.a[0] === r.id || w.d[0] === r.id) { note(s, r, 'sued', { foe: w.a[0] === r.id ? w.d[0] : w.a[0] }); peaceCheck(s, w, true); }
      else { for (const k of ['a', 'd']) w[k] = w[k].filter((id) => id !== r.id); addAuth(r, D.warNothing); note(s, r, 'withdrew', { foe: w.a.includes(r.id) ? w.d[0] : w.a[0] }); }
    }
    // War.
    if (d.war && !declare(s, r, s.realms[d.war])) note(s, r, 'refused', { what: 'war', at: d.war, why: warBar(s, r, s.realms[d.war]) });
    giveOrders(s, r, d.campaign);
    orderArmies(s, r, d.armies);
  }
  // The councils: appointments, orders and tasks every turn; candidates, loyalty and treachery
  // at the turn of the year.
  councilTurn(s, plans);
  // Research and buildings (tech.js): each realm's points toward its study, buildings that rise.
  techTurn(s, plans);
  if (newYear) holyWinter(s, policies);
}

export function tidy(s) {
  for (const r of alive(s)) {
    // A post is lost to war with its hub's holder, or when the hub becomes the realm's own; its
    // level goes with it.
    if (r.posts?.length) r.posts = r.posts.filter((pid) => {
      const o = s.prov[pid].owner;
      const keep = o !== r.id && !s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(o)) || (w.d.includes(r.id) && w.a.includes(o)));
      if (!keep && r.postLv) delete r.postLv[pid];
      return keep;
    });
    for (const [id, u] of Object.entries(r.ties)) if (u <= s.t || !s.realms[id]?.alive) delete r.ties[id];
    if (r.over && !s.realms[r.over]?.alive) { r.over = null; bump(s); }
  }
  s.wars = s.wars.filter((w) => w.a.length && w.d.length);
  tidyPacts(s);
  // Land held by a realm no longer at war with its holder goes back (an ally that left, a war
  // ended), except what a won peace's terms still wait on (cards.js).
  const pending = new Set((s.cards || []).filter((c) => c.kind === 'terms').flatMap((c) => (c.land || []).map((l) => l.id)));
  for (const p of Object.values(s.prov)) if (p.occ && !pending.has(p.id) && !warBetween(s, p.occ, p.owner)) { p.occ = null; p.siege = 0; }
  // Armies go home when their realm's last war ends.
  sendHome(s, (a) => s.wars.some((w) => w.a.includes(a.owner) || w.d.includes(a.owner)));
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

/** One half-year: the court, then the campaign, in either season (winter slows it). */
export function step(s, policies) {
  enterEra(s);   // a game is played in its own era, whichever was last in play
  // The player's cards from the half-year before are answered after every realm has made its
  // plan (the player plans with the card still open), before anything is carried out.
  court(s, policies);
  campaign(s, policies);
  economy(s);
  growth(s);
  pestilence(s);   // an era with a plague (plague.js): the waves, the spread, the deaths
  companies(s);    // the late century of 1347 (late.js): free companies, the Schism
  schism(s);
  if (isWinter(s)) loyalty(s, policies);
  else payTributes(s);   // after the summer's dues come in, so the winter is planned with it paid
  lives(s, policies);
  governTurn(s);   // governors age, their standing moves, a claimant wins or falls
  captivity(s);
  papacy(s);       // the pope's state: his freedom, Rome taken or held (papacy.js)
  tidy(s);
  score(s);
  judge(s);
  trackObjectives(s);
  const me = s.realms[s.player];
  s.stats.live.push(me.alive ? [s.t, provsOf(s, me.id).length, Math.round(me.auth), Math.round(load(s, me))] : [s.t]);
  s.t++;
  if (!s.ended && s.t >= D.turns) s.ended = { why: 'era', t: s.t };
  // Peace is made between turns, so every realm (the player too) decides with the wars settled.
  if (!s.ended) for (const w of [...s.wars]) peaceCheck(s, w);
  // Armies go home with the peace; a realm that lost land folds the armies it can no longer keep.
  sendHome(s, (a) => s.wars.some((w) => w.a.includes(a.owner) || w.d.includes(a.owner)));
  foldArmies(s);
  // New matters join the ones still waiting (matters.js), drawn from the realm as it stands.
  if (!s.ended) drawMatters(s);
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
  s.fightOnOf = (W, L, offer, w) => !!policies(W).fightOn?.(s, W, L, offer, w);
  s.yieldOf = (L, W, c, w) => (policies(L).yield ? policies(L).yield(s, L, W, c, w) : 'accept');
  s.counterOf = (W, L, ids) => (policies(W).counter ? policies(W).counter(s, W, L, ids) : 'land');
  while (!s.ended) step(s, policies);
  delete s.termsOf; delete s.fightOnOf; delete s.yieldOf; delete s.counterOf;
  return s;
}
