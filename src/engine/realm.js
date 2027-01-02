// Land changing hands, money, men and strength.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { D } from '../data/tuning.js';
import { stylesOf } from '../data/era.js';
import { streamFor } from './rng.js';
import { councilIncome, skillOf } from './council.js';
import { tradeHalfYear } from './routes.js';
import { maaMen, payArmy, upkeep } from './army.js';
import { orderMen, zealOnLoss } from './holywar.js';
import { awayMen } from './armies.js';
import { provFx, realmFx, seedTech, spare } from './tech.js';
import { alliesOf } from './pacts.js';
import { startLaw } from './laws.js';
import { duesOf, levyShare } from './governors.js';
import { addAuth, alive, bindTo, boundTo, bump, ended, nameRival, newRuler, news, note, provsOf, setOwner } from './world.js';

/** What the player's realm keeps of its income and levy: all of it, less the save's own cut
 *  (s.opts.cut, set when the game began) at a harder level, or at the standard level of a house
 *  whose game outside the tutorial is cut (Sicily; turn.js newGame). */
const kept = (s, id) => (id === s.player ? 1 - (s.opts.cut ?? (s.opts.hard ? D.hard[s.opts.hard].cut : 0)) : 1);
export function manpower(s, id) {
  const r = s.realms[id];
  // Advances and buildings (tech.js): the three fields, clearing, a muster field, a pronoia grant.
  const raw = provsOf(s, id).reduce((a, p) => a + s.prov[p].dev * (D.horse[s.prov[p].culture] || 1) * (1 + provFx(s, s.prov[p], r, 'levy')) * levyShare(s, p), 0) * D.menPerDev * (1 + realmFx(s, r, 'levy'));
  // A great realm cannot feed and march its men in step with its land (FRAME-strongholds D).
  const L = D.levyCap;
  return (raw > L.at && !s.opts.noLevyCap ? L.at * (raw / L.at) ** L.pow : raw) * kept(s, id);
}
/** The land's dues a half-year, before trade, the council and the save's cut. */
export function landIncome(s, r) {
  let g = 0;
  for (const pid of provsOf(s, r.id)) { const p = s.prov[pid]; if (p.occ) continue; g += p.dev * D.tax[r.tax] * (1 + provFx(s, p, r, 'income')) * duesOf(s, pid); }
  g *= 1 + realmFx(s, r, 'income');   // mills, paper, reckoning, credit (tech.js)
  return g * (1 + (D.spareIncome || 0) * spare(s, r));   // spare authority: the land's dues are gathered in full
}
export function income(s, r) {
  // Trade: the realm's share of the routes, worked out once a half-year (routes.js).
  return (landIncome(s, r) + (s.tradeIncome?.[r.id] || 0)) * councilIncome(r) * kept(s, r.id) * richer(s, r.id);
}
/** A rival's income at the save's level (D.hard income; FRAME-levels): more gold for buildings,
 *  walls, posts and men. The player's realm and a save without the dials, none. */
const richer = (s, id) => (id !== s.player && s.opts.dials ? s.opts.dials.income : 1);
/** The price of raising a province from wealth `dev` a level: buildCost a level reached, and
 *  buildSteep more for each level past 2 (turn.js budget, the screens and the bots ask it). */
export const buildPrice = (dev) => D.buildCost * (dev + 1) * (1 + D.buildSteep * Math.max(0, dev - 2));
/** What a realm can bring to a fight: its army, and half its allies' (bound realms and its overlord). */
export function power(s, r) {
  if (FROZEN?.s === s && FROZEN.pw.has(r)) return FROZEN.pw.get(r);
  let m = r.men + orderMen(s, r) + D.army.maaPower * maaMen(r);   // the orders' knights and the men-at-arms deter too
  for (const b of boundTo(s, r.id)) m += D.allyCommit * b.men;
  if (r.over && s.realms[r.over]?.alive) m += D.allyCommit * s.realms[r.over].men;
  for (const id of alliesOf(s, r.id)) m += D.allyCommit * s.realms[id].men;   // allies deter too (pacts.js)
  if (FROZEN?.s === s) FROZEN.pw.set(r, m);
  return m;
}
/** While every realm decides from the half-year as it stands (turn.js court), nothing that
 *  power() reads can change, so each realm's power is worked out once. A speed-up only: the
 *  golden set holds that no result moves. */
let FROZEN = null;
export function frozen(s, fn) {
  const was = FROZEN; FROZEN = { s, pw: new Map() };
  try { return fn(); } finally { FROZEN = was; }
}

// ---------------------------------------------------------------------------------------
// Land changing hands.
export function transfer(s, pid, to) {
  const p = s.prov[pid], from = s.realms[p.owner];
  zealOnLoss(s, pid, from, s.realms[to]);
  setOwner(s, pid, to); p.held = s.t; p.occ = null; p.siege = 0; p.loy = 45;
  if (from && from.alive && from.capital === pid) moveCapital(s, from);
}
export function moveCapital(s, r) {
  const left = provsOf(s, r.id);
  // The pope lives on without land, in exile (papacy.js), and asks for Rome back.
  if (!left.length && r.pope) { r.exile = s.t; note(s, r, 'exile', {}); bump(s); return; }
  if (!left.length) return die(s, r, 'land');
  if (r.id === s.player) { r.capLost = 99; return; }
  bump(s);
  r.capital = [...left].sort((a, b) => s.prov[b].dev - s.prov[a].dev)[0];
  addAuth(r, -10);
}
export function die(s, r, why) {
  if (!r.alive) return;
  ended(s, 'conquered');
  news(s, 'fallen', { who: r.id });
  r.alive = false; bump(s);
  for (const b of [...boundTo(s, r.id)]) bindTo(s, b, null);
  for (const w of s.wars) { w.a = w.a.filter((x) => x !== r.id); w.d = w.d.filter((x) => x !== r.id); }
  for (const p of Object.values(s.prov)) if (p.occ === r.id) { p.occ = null; p.siege = 0; }
  s.houses[r.house].end = s.houses[r.house].end ?? s.t;
  if (r.id === s.player) s.ended = { why: why === 'land' ? 'capital' : why, t: s.t };
}
const LEANS = { wide: ['mar'], blob: ['mar'], tall: ['stw'], merchant: ['stw'], dynastic: ['dip'], strategic: ['mar', 'stw', 'dip'], careful: ['mar', 'stw', 'dip'] };
/** A rival's temperament: from its house's list (era1100.js STYLES, by culture for the rest),
 *  tilted by its ruler's abilities (tuning: styleTilt). A measurement may set one list for every
 *  realm (opts.temperaments), or the single list of before 2026-12-06 (opts.oneList). */
export function drawTemper(s, r, rng) {
  const list = s.opts.temperaments || (s.opts.oneList ? D.tempers : stylesOf(r.id, r.culture));
  const tilt = (k) => {
    if (s.opts.temperaments || s.opts.oneList || !r.ruler || !LEANS[k]) return 1;
    const sk = LEANS[k].reduce((a, x) => a + (r.ruler[x] ?? 5), 0) / LEANS[k].length;
    return Math.max(D.styleFloor, 1 + D.styleTilt * (sk - 5) / 5);
  };
  const k = rng.weighted(list.map(([k, w]) => ({ k, weight: w * tilt(k) }))).k;
  // The save's level turns some rivals to strategic play (D.hard think; FRAME-levels), on a
  // stream of its own so every other draw falls as without it. A measurement that sets every
  // realm's temperament (opts.temperaments) is left as set.
  const think = s.opts.dials?.think || 0;
  if (!think || s.opts.temperaments || r.id === s.player || k === 'strategic') return k;
  return streamFor(s.seed, s.t, 'think:' + r.id).chance(think) ? 'strategic' : k;
}
export function newRealm(s, pids, rng, why) {
  const p0 = s.prov[pids[0]];
  const id = 'r' + s.next++;
  const ruler = newRuler(rng);
  ruler.mar = Math.min(10, ruler.mar + 1); ruler.dip = Math.min(10, ruler.dip + 1);   // founders are able men
  const r = { id, alive: true, faith: p0.faith, culture: p0.culture, capital: pids[0], house: id, auth: 50, ruler,
    kin: rng.range(0, 2), over: null, loy: 70, ties: {}, gold: 10, men: 0, tax: 'normal', temper: null, zeroAuth: 0, capLost: 0, crown: 0, born: why,
    law: startLaw(s, null, p0.faith, p0.culture) };
  r.temper = drawTemper(s, r, rng);
  nameRival(s, r, 'm', 'found');
  seedTech(r);
  s.realms[id] = r; bump(s);
  s.houses[id] = { id, start: 0, sum: 0, end: null };
  for (const pid of pids) transfer(s, pid, id);
  for (const pid of pids) s.prov[pid].loy = 65;
  r.men = 0.5 * manpower(s, id);
  return r;
}

// ---------------------------------------------------------------------------------------
// Every turn: money, men, loyalty, revolts, lives, successions, legacy.
/** What a realm's half-year brings in and pays out before it spends: the parts economy() pays in
 *  this order (then the men-at-arms, army.js payArmy). One function, so the screen's figure is
 *  the engine's (the author, 2026-12-06: "It would be nice to have your bi-annual income shown,
 *  so it isn't guessing"). */
function purseParts(s, r) {
  const inc = income(s, r);
  return { income: inc, levies: D.upkeep * r.men / 1,
    liege: r.over && s.realms[r.over]?.alive ? 0.2 * Math.max(0, inc) : 0,
    patron: r.patronOf ? D.patronUpkeep : 0, charter: r.charter > s.t ? D.matters.charterGold : 0,
    loan: r.loan && r.loan.until > s.t ? r.loan.pay : 0 };
}
/** The half-year's purse as the screen shows it: every line, and the net. Vassals' tribute and
 *  the men-at-arms' pay are added; deals' tribute is paid each summer (deals.js payTributes). */
export function purse(s, r, tribute = []) {
  const P = purseParts(s, r);
  const fromVassals = boundTo(s, r.id).reduce((a, b) => a + 0.2 * Math.max(0, income(s, b)), 0);
  // The council's collecting (council.js doTask, each half-year) and the tutors (family.js, paid each winter).
  const collect = Object.entries(r.tasks || {}).filter(([seat, t]) => t?.id === 'collect' && r.council?.[seat]).reduce((a, [seat]) => a + D.council.collectGold * skillOf(r, seat), 0);
  const tutors = s.opts.noFamily || s.t % 2 ? 0 : r.ruler.kids.filter((k) => k.tutor && k.age < D.adult && !k.church && !k.dead).length * D.family.tutorGold;
  const lines = [['land and trade', P.income], ['from your vassals', fromVassals], ['the steward\'s collecting', collect], ['the levies\' keep', -P.levies], ['tribute to your liege', -P.liege],
    ['the military order', -P.patron], ['the merchants\' charter', P.charter], ['the loan', -P.loan], ['men-at-arms', -upkeep(s, r)], ['tutors', -tutors],
    ...tribute.map(([what, g]) => [what, g])].filter(([, g]) => Math.abs(g) >= 0.05);
  return { lines, net: lines.reduce((a, [, g]) => a + g, 0) };
}
export function economy(s) {
  // The routes pay, ventures come home, broken charters lapse (routes.js).
  tradeHalfYear(s);
  for (const r of alive(s)) {
    const P = purseParts(s, r);
    let g = P.income - P.levies;
    // Tribute: a bound realm pays a fifth of its income.
    if (P.liege) { g -= P.liege; s.realms[r.over].gold += P.liege; }
    g -= P.patron; g += P.charter; g -= P.loan;
    r.gold += g;
    // Men-at-arms are paid; an empty treasury disbands the newest regiment first (army.js).
    payArmy(s, r);
    r.infamy = (r.infamy || 0) * D.infamyDecay;
    if (r.gold < 0 && r.patronOf) { const o = s.orders.find((x) => x.id === r.patronOf); if (o) o.patrons = o.patrons.filter((id) => id !== r.id); r.patronOf = null; }
    if (r.gold < 0) { r.men *= 0.8; addAuth(r, -3); r.gold = 0; }
    const wars = s.wars.filter((w) => w.a.includes(r.id) || w.d.includes(r.id)).length, atWar = wars > 0;
    // War-weariness (FRAME-pace): each war worn this half-year adds to it; peace rests it.
    if (!s.opts.noWeary) r.weary = Math.round(1e6 * (wars ? Math.min(1, (r.weary || 0) + D.pace.wear * wars) : Math.max(0, (r.weary || 0) - D.pace.restore))) / 1e6;
    // Men away with a holy war's contingent are not replaced at home while they are gone.
    const cap = Math.max(0, manpower(s, r.id) - awayMen(s, r.id));
    if (r.men < cap) r.men = Math.min(cap, r.men + cap * D.refill * (atWar ? 0.5 : 1) * (1 - (r.weary || 0)) * (r.drilled > s.t ? D.council.drill : 1));
    else r.men = Math.max(cap, r.men * 0.9);
  }
}
/** A list of realms in order of power (dir 1 weakest first, -1 strongest first), ties by id:
 *  the order `.sort((a, b) => power(s, a) - power(s, b) || id)` gives, with power worked out
 *  once a realm instead of once a comparison. */
export function byPower(s, list, dir = 1) {
  const k = new Map(list.map((x) => [x, power(s, x)]));
  return list.sort((a, b) => dir * (k.get(a) - k.get(b)) || (a.id < b.id ? -1 : 1));
}
