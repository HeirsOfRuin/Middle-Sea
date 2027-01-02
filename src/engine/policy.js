// Policies: how a realm decides each winter. Moved from the kill-gate model unchanged. The player's arm and every rival's
// temperament are built by the same function from the same parts (rule 7).
//
// A part that changes nothing is decoration; check.js fails it.

import { seatOf } from './late.js';
import { FAMILY } from '../data/faiths.js';
import { D } from '../data/tuning.js';
import { authOf, cost, crownNow, handOf, margin, riseChance, riskWith } from './authority.js';
import { ADJ, hops } from './geo.js';
import { buildPrice, income, landIncome, manpower, power, byPower } from './realm.js';
import { canPost, cannotGrowPost, maxPosts, postLevel } from './trade.js';
import { canAttack, canPress, excuse, joinExcused, PLANS, prize, warAge, warKey, willProtect } from './war.js';
import { attitude, cannotPact, chanceOf, pactable, pactTaken, pactWith } from './pacts.js';
import { appraise, dealBar } from './deals.js';
import { canCharter, cannotLane, laneOf, ROUTES, routeCut, routeValue, tradeIncome } from './routes.js';
import { priceOf, regimentsOf, slots } from './army.js';
import { armyOf } from '../data/army.js';
import { judgement } from './council.js';
import { streamFor } from './rng.js';
import { voteFor } from './holywar.js';
import { alive, boundTo, inReach, neighbours, provsOf, tied } from './world.js';
import { eyedBy } from './matters.js';
import { gifts, heirOf, lawBar, lawOf, nameBar } from './laws.js';
import { actBar, captainOf, gone, placed } from './family.js';
import { marshalMar } from './council.js';
import { cannotRaise, raisable, raiseCost, slotsLeft, studyable, techCost } from './tech.js';
import { ADVANCES } from '../data/advances.js';
import { governorOf, govOn, govsOf, honourPrice, landOf, loadWith, menFor } from './governors.js';
import { BUILDINGS } from '../data/buildings.js';

/** A realm id's fixed small number, to stagger what realms weigh only now and then. */
const idHash = (id) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 2;
/** The routes' state this half-year, worked out once for every realm deciding (a speed-up: the
 *  court decides from the half-year as it stands, so nothing it reads changes). */
const TI = new WeakMap();
const tradeOnce = (s) => { const c = TI.get(s); if (c?.t === s.t) return c.v; const v = tradeIncome(s); TI.set(s, { t: s.t, v }); return v; };
/** What the realm's ledger says of the trade road: its share of the routes as if none were cut,
 *  against that and its land's dues together. Uncut, so a war that cuts a route does not turn the
 *  realm off the road it was on. Round 4 to 14: about a quarter on Byzantium, a third to a half
 *  on Sicily, nothing on the other four houses of 1100. */
export function tradeShare(s, r) {
  let t = 0;
  for (const x of tradeOnce(s).routes) t += D.routeGold * x.value * (x.shares[r.id] || 0) * (laneOf(r, x.id) ? D.lane.share[laneOf(r, x.id) - 1] : 1);
  return t / Math.max(1, t + landIncome(s, r));
}

export const DEFAULT = {
  war: 'careful',        // never | careful | strategic | opportunist | always
  terms: 'mixed',        // annex | bind | mixed | carry: what is asked at a won peace
  pacts: 'seek',         // seek | none: alliances and pacts of peace (pacts.js)
  deals: 'judge',        // judge | none: gold to sweeten a pact that falls short, and the deals offered (deals.js)
  crown: 'ignore',       // ignore | judge: judge = no war while the crown's warning shows (authority.js crownNow)
  fightOn: 'judge',      // judge | never: refuse a peace to finish a siege the score cannot yet buy (war.js peaceOffer)
  build: 'some',         // none | some | max
  tax: 'adaptive',       // low | normal | high | adaptive
  piety: true,           // gold into authority: true = whenever under 70; 'need' = only when load presses on it; false = never
  marry: 'strong',       // none | any | strong | heirs
  consolidate: true,     // stop wars and ease taxes when over-reaching
  release: false,        // let go of the worst-held provinces as bound realms
  vassalize: false,      // ask small tied houses to bend the knee
  integrate: true,       // fold a loyal bound realm into the crown
  holyCall: false,       // call a holy war when zeal and authority allow (docs/FRAME-holywar.md)
  holyAnswer: 'tenth',   // half | tenth | refuse | home | auto: the answer to a call
  patron: 'frontier',    // never | frontier: be a patron of a military order (latin) when the realm borders another faith
  respectTies: true,     // never attack a house you are married into
  fortify: true,         // raise walls on a border with a stronger realm
  hire: true,            // gold into mercenaries while at war
  hireKeep: 10,          // gold held back from mercenaries
  trade: 'none',         // none | some | heavy: trading posts abroad
  marryEvery: 8,         // turns between matches sought: 4 is a house busy with diplomacy
  matters: 'judge',      // judge | ignore | spend: how the winter's matters are answered (matters.js)
  recruit: 'judge',      // judge | war | none | a type: men-at-arms recruited (army.js)
  study: 'judge',        // judge | none: research (tech.js); judge leans to the temperament's branch
  erect: 'judge',        // judge | first | none: buildings in a province's slots (tech.js), chosen by need or the first allowed; none also when build is none
  heir: 'judge',         // judge | oaths | kin | ride: the answer at a succession (FRAME-crown)
  rising: 'judge',       // judge | down | treat | release: the answer to provinces that rise (FRAME-crown)
  reign: 'judge',        // judge | feast | charters | hoard: the boon of a quiet succession
  road: 'none',          // none | ledger: take the trade road when trade is D.tradeRoad of the ledger
  law: 'judge',          // judge | keep: change the law of succession and name heirs (laws.js), or keep the custom
  family: 'judge',       // judge | none: the family's acts (family.js); famOff lists acts never taken
  wary: false,           // true: start no war while a stronger neighbour has its eyes on this realm (matters.js eyedBy)
  posts: 'after',        // after | first: a trading realm saves for its next post before raising wealth or walls
  governors: 'judge',    // judge | able | safe | none: whom an empire sends to govern (governors.js; 527 only)
  famOff: [],
};

// What each temperament leans to in research (a branch) and in building (a kind of effect).
const LEAN = { opportunist: 'war', always: 'war', never: 'land', careful: 'land', strategic: 'learning' };
const KIND = {
  market: 'income', silk: 'income', mill: 'growth', irrigation: 'growth', grange: 'growth', granary: 'growth',
  muster: 'levy', pronoia: 'levy', pastures: 'levy', stables: 'levy',
  school: 'research', monastery: 'research', cathedral: 'research', madrasa: 'research',
  harbour: 'trade', caravanserai: 'trade', church: 'loy', keep: 'walls',
};

// Good play's price of gold against land when the crown is tested: about what raising a middling
// province a level costs (buildPrice at wealth 2 and 3).
const GOLD_PROVINCE = 40;

export const TEMPERS = {
  wide: { war: 'opportunist', terms: 'annex', build: 'some', tax: 'adaptive', piety: false, marry: 'strong', consolidate: false, holyCall: true, holyAnswer: 'half' },
  tall: { war: 'never', build: 'max', tax: 'normal', piety: true, marry: 'strong', holyAnswer: 'refuse', patron: 'never' },
  // Peace through trade and diplomacy: the only peaceful road the author allows to win.
  merchant: { war: 'never', build: 'some', tax: 'normal', piety: true, marry: 'strong', marryEvery: 4, trade: 'heavy', holyAnswer: 'tenth', patron: 'never' },
  // Expands while authority allows, stops before a succession, keeps out of coalitions, trades in peace.
  // Wary and posts first since 2026-12-10 (KILLGATE round 21, Carried: traces of Castile and Sicily).
  strategic: { war: 'strategic', crown: 'judge', road: 'ledger', terms: 'carry', vassalize: true, trade: 'some', marry: 'heirs', marryEvery: 6, piety: 'need', holyCall: true, holyAnswer: 'auto', wary: true, posts: 'first' },
  dynastic: { war: 'opportunist', terms: 'bind', marry: 'heirs', vassalize: true, holyCall: true, holyAnswer: 'auto' },
  careful: { war: 'careful', terms: 'mixed', release: true, vassalize: true },
  blob: { war: 'always', terms: 'annex', build: 'none', tax: 'high', piety: false, marry: 'any', consolidate: false, integrate: false, respectTies: false, fortify: false, holyCall: true, holyAnswer: 'half', patron: 'never' },
  passive: { war: 'never', build: 'none', tax: 'normal', piety: false, marry: 'none', integrate: false, fortify: false, hire: false, holyAnswer: 'refuse', patron: 'never' },
};

// Gold a realm saving for a post keeps beyond its price (posts first); 'some' trade otherwise keeps 60.
const POST_SPARE = 20;
const RATIO = { careful: 1.6, strategic: 1.3, opportunist: 1.5, always: 1.1 };

export function policy(parts = {}) {
  const o = { ...DEFAULT, ...parts };
  // The trade road (KILLGATE round 14: good play on Byzantium won 16.5% against merchant play's
  // 37.0, and 25 points more with its wars taken away). A realm whose ledger says trade pays
  // plays that winter as a heavy trader and starts no war; the rest of its judgement stands.
  const trader = o.road === 'ledger' ? policy({ ...parts, road: 'none', war: 'never', trade: o.trade === 'none' ? 'none' : 'heavy' }) : null;
  const decide = (s, r) => {
    if (trader && tradeShare(s, r) >= D.tradeRoad) return trader(s, r);
    const m = margin(s, r), A = authOf(s, r);
    const over = o.consolidate && m < (o.war === 'careful' || o.war === 'strategic' ? D.carefulFloor : 0);
    const d = {};

    // Taxes.
    if (o.tax === 'adaptive') d.tax = over ? 'low' : r.gold < 20 && m > 10 ? 'high' : 'normal';
    else d.tax = over && o.tax === 'high' ? 'normal' : o.tax;

    d.piety = o.piety === 'need' ? m < D.strategicRoom : o.piety && (A < 70 || m < 10);

    // A post to save for (posts first): a trading realm with a post free and a hub to plant it
    // at. Round 21's traces: good play on Sicily bought walls and wealth whenever the gold cleared
    // their price and a post only at its cost plus 60, so a house that lives on trade held 1.0
    // posts by 1125 against 2.8 with building taken away (24 seeds). Walls wait too: with walls
    // still bought first, saving cost good play 4.1 ±2.6 points of wins (8 houses x 40 seeds,
    // paired); with them waiting it gained 2.5 ±2.8, Sicily 15.0 ±10.5.
    const atWarNow = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
    const saving = o.posts !== 'after' && o.trade !== 'none' && (o.trade === 'heavy' || !atWarNow) && (r.posts || []).length < maxPosts(s, r)
      && s.order.some((pid) => s.prov[pid].hub && canPost(s, r, pid));
    const reserve = saving ? D.postCost + POST_SPARE : 0;

    // Building: the cheapest province to raise.
    if (o.build !== 'none') {
      const mine = provsOf(s, r.id).filter((p) => !s.prov[p].occ && s.prov[p].dev < D.devMax).sort((a, b) => s.prov[a].dev - s.prov[b].dev || (a < b ? -1 : 1));
      if (mine.length) {
        const c = buildPrice(s.prov[mine[0]].dev);
        if (r.gold >= (o.build === 'max' ? c + 10 : 2 * c + 20) + reserve) d.build = mine[0];
      }
    }

    // Men-at-arms (army.js): a realm at war, threatened or warlike recruits by its temperament
    // and culture; damaged regiments are brought back when gold allows.
    if (o.recruit !== 'none') {
      const mine = regimentsOf(r), free = slots(s, r) - mine.length;
      const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
      const threat = neighbours(s, r).some((x) => power(s, x) > 1.2 * power(s, r));
      // Good play keeps one regiment in peace and raises more for war or a threat; the warlike keep more.
      // Good play raises regiments for a war and pays them off at peace when nothing threatens
      // (sim/army.js: keeping them through peace cost it 3.8 ±1.8 points of wins in 600 paired
      // centuries); 'war' asks the same of any temperament.
      const lean = o.recruit === 'war' || o.war === 'strategic';
      const warlike = !lean && (o.war === 'always' || o.war === 'opportunist' || (o.war === 'strategic' && mine.length < 1));
      if (free > 0 && (atWar || (threat && !lean) || warlike)) {
        const type = o.recruit === 'judge' || o.recruit === 'war' ? pickType(o, r, mine, atWar) : o.recruit;
        if (type && r.gold >= priceOf(r, type, s) + (o.war === 'never' || o.war === 'careful' ? 60 : 30)) d.recruit = type;
      }
      if (lean && !atWar && !threat && mine.length) d.disband = mine.map((m) => m.id);
      const hurt = mine.filter((m) => m.men < 0.7 * D.army.size).map((m) => m.id).slice(0, 2);
      if (hurt.length && r.gold >= 60) d.refill = hurt;
    }

    // Walls on the border with a stronger realm come before wealth.
    if (o.fortify) {
      const threat = neighbours(s, r).filter((x) => power(s, x) > power(s, r)).map((x) => x.id);
      const edge = provsOf(s, r.id).filter((p) => s.prov[p].walls < 3 && !s.prov[p].occ && ADJ[p].some((n) => threat.includes(s.prov[n].owner)))
        .sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1));
      if (edge.length && r.gold >= D.wallCost * (s.prov[edge[0]].walls + 1) + 10 + reserve) { d.walls = edge[0]; d.build = undefined; }
    }

    // Marriage, once in four years at most.
    if (o.marry !== 'none' && s.t - (r.wed ?? -99) >= o.marryEvery) {
      const cands = alive(s).filter((x) => x.id !== r.id && !tied(r, x) && FAMILY[x.faith] === FAMILY[r.faith] && FAMILY[r.faith] !== 'pagan' && hops(r.capital, x.capital) <= 6);
      let pick = null;
      if (o.marry === 'any') pick = cands.sort((a, b) => hops(r.capital, a.capital) - hops(r.capital, b.capital) || (a.id < b.id ? -1 : 1))[0];
      if (o.marry === 'strong') pick = byPower(s, cands, -1)[0];
      if (o.marry === 'heirs') {
        // Houses likely to end, and worth inheriting.
        const prospect = (x) => provsOf(s, x.id).reduce((a, p) => a + s.prov[p].dev, 0) * (x.ruler.age >= 45 ? 2 : 1) * (x.ruler.kids.length === 0 ? 2 : 1) * (x.kin === 0 ? 1.5 : 1);
        pick = cands.sort((a, b) => prospect(b) - prospect(a) || (a.id < b.id ? -1 : 1))[0];
      }
      if (pick) d.marry = pick.id;   // the engine notes the match (r.wed) when it is carried out
    }

    // Trading posts abroad: the hub that sways the most wealth not already ours.
    if (o.trade !== 'none' && (r.posts || []).length < maxPosts(s, r) && r.gold >= D.postCost + (o.trade === 'heavy' ? 10 : saving ? POST_SPARE : 60)) {
      const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
      if (o.trade === 'heavy' || !atWar) {
        const worth = (pid) => [pid, ...ADJ[pid]].filter((n) => s.prov[n].owner !== r.id).reduce((a, n) => a + s.prov[n].dev0, 0);
        const hub = s.order.filter((pid) => s.prov[pid].hub && canPost(s, r, pid)).sort((a, b) => worth(b) - worth(a) || (a < b ? -1 : 1))[0];
        if (hub) { d.post = hub; if (o.trade === 'heavy' || saving) d.build = undefined; }
      }
    }

    // Pacts (pacts.js): a realm with a stronger neighbour seeks an ally against it among the
    // houses that think best of it, and else a pact of peace with the neighbour itself. A blob
    // seeks none; nobody asks the same house again within the cooldown.
    // Weighed in its own winter every two years (a speed-up: one realm in four each winter).
    if (o.pacts !== 'none' && o.war !== 'always' && !d.pact && !s.opts.noPacts && (s.t / 2 + idHash(r.id)) % 2 === 0 && s.t % 2 === 0) {
      const pr = power(s, r);
      const threat = neighbours(s, r).filter((y) => power(s, y) > D.pact.threat * pr && !pactWith(s, r.id, y.id)).sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
      if (threat) {
        const friend = pactable(s, r).filter((x) => x.id !== threat.id && !cannotPact(s, r, x, 'alliance') && chanceOf(s, r, x, 'alliance') >= 0.5)
          .sort((a, b) => attitude(s, b, r).score - attitude(s, a, r).score || (a.id < b.id ? -1 : 1))[0];
        if (friend) d.pact = { kind: 'alliance', with: friend.id };
        else if (!cannotPact(s, r, threat, 'nap') && chanceOf(s, r, threat, 'nap') >= 0.4) {
          // Taken as it is, or with gold to make up what it falls short (deals.js), if that is no
          // more than D.deal.sweeten of the treasury.
          const pact = { kind: 'pact', pact: 'nap' }, v = appraise(s, r, threat, { items: [pact] });
          const gold = Math.ceil(v.short / 5) * 5;
          if (v.ok || o.deals === 'none') d.pact = { kind: 'nap', with: threat.id };
          else if (!dealBar(s, r, threat) && gold <= D.deal.sweeten * r.gold) d.deal = { with: threat.id, items: [pact, { kind: 'gold', from: r.id, gold }] };
        }
      }
    }

    // Trade as an investment (trade.js postLevel, routes.js laneOf): with no new post this winter,
    // a trading house raises the post at its richest hub a level, or else puts ships or caravans
    // on the route that pays it most. A trader 'some' goes to a fondaco and one level of ships.
    if (o.trade !== 'none' && !d.post) {
      const cap = o.trade === 'heavy' ? 3 : 2, spare = o.trade === 'heavy' ? 30 : 100;
      const grow = (r.posts || []).filter((pid) => postLevel(r, pid) < cap && !cannotGrowPost(s, r, pid))
        .sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1))[0];
      if (grow && r.gold >= D.postLv.cost[postLevel(r, grow)] + spare) d.post = grow;
      else if (r.gold >= D.lane.cost[0] + spare) {
        const ti = tradeOnce(s);
        const lane = ROUTES.filter((rt) => laneOf(r, rt.id) < cap - 1 && !cannotLane(s, r, rt.id))
          .map((rt) => [rt.id, (ti.routes.find((x) => x.id === rt.id)?.shares[r.id] || 0) * routeValue(s, rt)])
          .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
        if (lane && lane[1] > 0 && r.gold >= D.lane.cost[laneOf(r, lane[0])] + spare) d.lane = lane[0];
      }
    }

    // Ventures and charters (routes.js): a trading house stakes on the richest route not cut, and
    // a heavy trader buys a charter at the richest hub it already sways.
    if (o.trade !== 'none' && (r.ventures || []).length < D.maxVentures && r.gold >= (o.trade === 'heavy' ? 70 : 160)) {
      const best = ROUTES.filter((rt) => !routeCut(s, rt)).sort((a, b) => routeValue(s, b) - routeValue(s, a) || (a.id < b.id ? -1 : 1))[0];
      if (best) d.venture = { route: best.id, gold: o.trade === 'heavy' ? 40 : 20 };
    }
    if (o.trade === 'heavy' && r.gold >= 140 && (r.posts || []).length) {
      const hub = (r.posts || []).filter((p) => canCharter(s, r, p)).sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1))[0];
      if (hub) d.charter = hub;
    }
    // Patronage of a military order: the one with the fewest patrons.
    if (o.patron !== 'never' && r.faith === 'latin' && !r.patronOf && s.t >= D.orderFrom && r.gold >= D.patronCost + 20
      && neighbours(s, r).some((x) => FAMILY[x.faith] !== FAMILY[r.faith])) {
      d.patron = [...s.orders].sort((a, b) => a.patrons.length - b.patrons.length || (a.id < b.id ? -1 : 1))[0]?.id;
    }

    // Letting go of what cannot be held.
    if (o.release && m < -5) {
      d.release = provsOf(s, r.id).filter((p) => p !== r.capital && s.prov[p].loy < 30 && !s.prov[p].occ)
        .sort((a, b) => cost(s, r, b) - cost(s, r, a) || (a < b ? -1 : 1)).slice(0, 2);
    }

    // The law of succession (laws.js, FRAME-envoys §1). A great realm under partition moves to
    // the eldest son's law when its margin bears the cost; under designation the ablest grown son
    // is named when he is clearly abler than the heir.
    if (o.law !== 'keep') {
      if (lawOf(r) === 'part' && provsOf(s, r.id).length >= D.law.changeFrom && m >= D.law.changeAuth + 10 && !lawBar(s, r, 'eld')) d.law = 'eld';
      if (lawOf(r) === 'des' && m >= D.law.nameAuth + 5) {
        const h = heirOf(r), kids = r.ruler.kids;
        const best = kids.map((k, i) => [k, i]).filter(([k]) => k.sex === 'm' && k.age >= D.adult)
          .sort((a, b) => gifts(b[0]) - gifts(a[0]) || b[0].age - a[0].age)[0];
        if (best && best[0] !== h && (!h || gifts(best[0]) - gifts(h) >= D.law.nameGap) && !nameBar(s, r, best[1])) d.name = best[1];
      }
    }

    // The family's acts (family.js, FRAME-envoys §2), by judgement: the heir under age is tutored
    // in diplomacy (it steadies the crowning) when the treasury has room; a son abler in war than
    // the marshal leads the second army; a restless son is given the least loyal province; a
    // third grown son and beyond goes to the church; and a match sought while the ruler is
    // already wed goes to the eldest unplaced child who may leave.
    if (o.family !== 'none' && !s.opts.noFamily) {
      const fam = [], off = new Set(o.famOff || []), kids = r.ruler.kids, h = heirOf(r), took = new Set();
      const ok = (i, act, to) => !off.has(act) && !actBar(s, r, i, act, to);
      const hi = kids.indexOf(h);
      if (h && hi >= 0 && h.age < D.adult && !h.tutor && r.gold >= 40 && ok(hi, 'tutor', 'dip')) fam.push({ i: hi, act: 'tutor', to: 'dip' });
      const sons = kids.map((k, i) => [k, i]).filter(([k]) => k.sex === 'm' && k.age >= D.adult && k !== h && !gone(k)).sort((a, b) => b[0].age - a[0].age);
      const best = sons.filter(([k]) => !placed(k)).sort((a, b) => (b[0].mar ?? 5) - (a[0].mar ?? 5) || b[0].age - a[0].age)[0];
      if (best && !captainOf(r) && (best[0].mar ?? 5) >= marshalMar(r) + 2 && ok(best[1], 'army')) { fam.push({ i: best[1], act: 'army' }); took.add(best[1]); }
      const sore = sons.find(([k, i]) => !placed(k) && !took.has(i) && (k.con ?? D.law.con0) < 45);
      if (sore) {
        const pid = provsOf(s, r.id).filter((p) => p !== r.capital && !s.prov[p].occ && !kids.some((k) => k.land === p))
          .sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1))[0];
        if (pid && ok(sore[1], 'land', pid)) { fam.push({ i: sore[1], act: 'land', to: pid }); took.add(sore[1]); }
      }
      for (const [k, i] of sons.slice(2)) if (!placed(k) && !took.has(i) && ok(i, 'church')) { fam.push({ i, act: 'church' }); took.add(i); break; }
      if (d.marry && r.ruler.spouse) {
        const c = kids.map((k, i) => [k, i]).filter(([k, i]) => k !== h && !k.wed && !took.has(i) && !gone(k)).sort((a, b) => (a[0].sex === 'f' ? 0 : 1) - (b[0].sex === 'f' ? 0 : 1) || b[0].age - a[0].age)
          .find(([, i]) => ok(i, 'marry', d.marry));
        if (c) { fam.push({ i: c[1], act: 'marry', to: d.marry }); d.marry = undefined; }
      }
      if (fam.length) d.family = fam;
    }

    if (govOn(s) && o.governors !== 'none') { const g = governPlan(o, s, r); if (g.length) d.gov = g; }

    // Binding and folding in.
    if (o.vassalize) {
      const t = byPower(s, alive(s).filter((x) => tied(r, x) && !x.over && provsOf(s, x.id).length <= 3 && inReach(s, r, x, 'bind')), 1)[0];
      if (t) d.vassalize = t.id;
    }
    if (o.integrate) {
      const b = boundTo(s, r.id).filter((x) => x.loy >= D.integrateLoy && x.faith === r.faith && s.t - (x.since ?? 0) >= D.integrateAfter)
        .find((x) => m - provsOf(s, x.id).reduce((a, p) => a + cost(s, r, p), 0) * (1 - D.boundShare) >= 10);
      if (b) d.integrate = b.id;
    }

    // War.
    const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
    // A realm weary of war starts no new one, unless it is a blob (FRAME-pace). A wary one starts
    // none while a stronger neighbour has its eyes on it (the threat matter's reckoning): round
    // 21's trace of Castile found good play opening a war on Hud in the first winter on 9 of 10
    // seeds, the winter the Almoravids attacked it.
    if (o.war !== 'never' && !atWar && !over && r.men >= 3 && (o.war === 'always' || (r.weary || 0) < D.pace.declareMax) && !(o.wary && eyedBy(s, r))) {
      const ok = o.war === 'always' ? true
        : o.war === 'opportunist' ? A >= 25
        : o.war === 'strategic' ? A >= 30 && m >= D.strategicRoom && (r.infamy || 0) < D.infamyCap && (r.ruler.age < 55 || r.ruler.kids.some((k) => k.age >= D.adult))
          && (o.crown !== 'judge' || !(crownNow(s, r).risk?.lost >= D.crownWar))
        : A >= 35 && m >= D.carefulRoom && r.ruler.age < 58 && (r.ruler.age < 45 || r.ruler.kids.some((k) => k.age >= D.adult));
      if (ok) {
        // Good play steers toward its objectives (objectives.js): their land and realms weigh more.
        const aims = o.aims === false ? [] : s.objectives?.[r.id] || [];
        const aim = { pids: new Set(aims.filter((a) => a.kind === 'take').flatMap((a) => a.pids)), realms: new Set(aims.filter((a) => a.kind === 'bind').flatMap((a) => a.realms)) };
        let best = null, bestV = 0;
        for (const x of alive(s).filter((y) => y.id !== r.id && inReach(s, r, y, 'war'))) {
          // A house keeps its pacts, unless it is a blob (pacts.js).
          if (!canAttack(s, r, x) || (o.respectTies && tied(r, x)) || (o.war !== 'always' && pactWith(s, r.id, x.id))) continue;
          if (power(s, r) / Math.max(1, power(s, x)) < RATIO[o.war]) continue;
          if (o.war !== 'always' && !canPress(s, r, x)) continue;
          const v = prize(s, r, x, aim);
          if (v > bestV || (v === bestV && best && x.id < best.id)) { best = x; bestV = v; }
        }
        if (best) d.war = best.id;
      }
    }
    // Battle plans for the wars this realm leads a side of, given as war orders with the winter.
    const leads = s.wars.filter((w) => (w.a[0] === r.id || w.d[0] === r.id) && s.realms[w[w.a[0] === r.id ? 'd' : 'a'][0]]?.alive);
    if (leads.length) d.campaign = Object.fromEntries(leads.map((w) => {
      const foe = s.realms[w[w.a[0] === r.id ? 'd' : 'a'][0]];
      return [warKey(w), { plan: decide.plan(s, r, w, power(s, r) >= power(s, foe) ? 'adv' : 'def') }];
    }));
    // A lord (the player only; a rival vassal breaks free by the rules' loyalty roll): rise against
    // a liege who cannot hold his realm when strong enough to win.
    if (r.id === s.player && r.over && s.realms[r.over]?.alive && o.war !== 'never') {
      const liege = s.realms[r.over];
      if (margin(s, liege) < 0 && power(s, r) > 0.8 * power(s, liege) && !s.wars.some((w) => w.a[0] === r.id)) d.rebel = true;
    }
    // Research: the cheapest open advance, its own branch counted at LEAN_CUT of its cost.
    if (o.study === 'none') d.study = 'none';
    else if (!r.study) {
      const lean = o.trade === 'heavy' ? 'trade' : LEAN[o.war] || 'land';
      const pick = studyable(s, r).map((id) => [id, techCost(s, r, id) * (ADVANCES[id].branch === lean ? 0.6 : 1)])
        .sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1))[0];
      if (pick) d.study = pick[0];
    }
    // A building in a free slot: the realm's best province with room, the building its temperament
    // and the province most want (buildFor), from gold the realm can spare. A building repays its
    // price over 10 to 20 years; raised from a war chest of 25 it cost good play 11.6 +/-1.5 points
    // (KILLGATE round 11), so every realm keeps D.raiseSpare after the winter's other building.
    if (o.erect !== 'none' && o.build !== 'none') {
      const reserve = D.raiseSpare + (o.war === 'never' || o.war === 'careful' ? 20 : 0) + (d.build ? buildPrice(s.prov[d.build].dev) : 0);
      const where = provsOf(s, r.id).filter((p) => !s.prov[p].occ && !s.prov[p].raising && slotsLeft(s, s.prov[p]) > 0)
        .sort((a, b) => (b === r.capital) - (a === r.capital) || s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1))[0];
      if (where) {
        const b = o.erect === 'first' ? raisable(s, r, where)[0] : buildFor(o, s, r, where);
        if (b && r.gold >= raiseCost(b) + reserve && !cannotRaise(s, r, where, b)) d.raise = { at: where, id: b };
      }
    }
    // The council: appointments and tasks.
    if (r.council) d.council = councilChoice(o, s, r);
    // The winter's matters.
    const ms = s.matters?.[r.id];
    if (ms?.length) d.answers = Object.fromEntries(ms.map((mt) => [mt.key, matterAnswer(o, s, r, mt)]));
    return d;
  };
  decide.terms = (s, W, L, taken) => {
    if (o.terms === 'annex') return 'annex';
    if (o.terms === 'bind') return 'bind';
    // carry: annex whatever authority can carry with room to spare, of any faith; bind the rest.
    if (o.terms === 'carry') return margin(s, W) - taken.reduce((a, p) => a + cost(s, W, p), 0) >= D.strategicRoom ? 'annex' : 'bind';
    // mixed: take land of your own faith the crown can carry; bind a beaten realm of another faith.
    const foreign = taken.some((p) => s.prov[p].faith !== W.faith);
    const extra = taken.reduce((a, p) => a + cost(s, W, p), 0);
    return foreign || margin(s, W) - extra < 0 ? 'bind' : 'annex';
  };
  decide.holyCall = o.holyCall;
  // The battle plan (FRAME-battle), by temperament, with a seeded swerve so it cannot be read.
  decide.plan = (s, r, w, role) => {
    if (o.forcePlan) return o.forcePlan;   // sim/plans.js: one plan always, measured against the others
    const rng = streamFor(s.seed, s.t, 'plan:' + r.id + ':' + w.t0);
    const mine = w.a.includes(r.id) ? 'a' : 'd', foe = s.realms[w[mine === 'a' ? 'd' : 'a'][0]];
    const ratio = power(s, r) / Math.max(1, power(s, foe));
    const steppe = ['turkic', 'cuman', 'magyar', 'berber'].includes(r.culture);
    let p;
    if (role === 'def') p = ratio < 0.8 ? (steppe ? 'raid' : 'hold') : 'pitched';
    else if (o.war === 'always' || o.war === 'opportunist') p = 'pitched';
    // Good play (sim/plans.js: a forced siege beat the judged plans): besiege unless far the
    // stronger, and only then seek the field.
    else if (o.war === 'strategic') p = ratio > 2 ? 'pitched' : 'siege';
    else p = ratio < 1.2 && steppe ? 'raid' : ratio > 1.6 ? 'pitched' : 'siege';
    if (rng.chance(D.planSwerve)) p = rng.pick(PLANS.filter((x) => x !== p));
    // Winter: the advancing side keeps to its quarters unless it is far the stronger.
    if (role === 'adv' && s.t % 2 === 0 && ratio < D.winterNerve) p = 'hold';
    return p;
  };
  // Refuse a peace and fight on (the author, 2026-12-02): when a siege half done or more is of land
  // richer than anything the score buys now, and the war has time left to finish it.
  decide.fightOn = (s, W, L, offer, w) => {
    if (o.fightOn === 'never') return false;
    if (warAge(s, w) > D.warMax - 3) return false;
    const got = Math.max(0, ...offer.best.map((p) => s.prov[p].dev));
    return offer.land.some((l) => l.state === 'besieged' && l.siege >= 100 * D.peace.fightSiege && !offer.best.includes(l.id) && s.prov[l.id].dev > got);
  };
  // A beaten realm's answer to the winner's terms (the author, 2026-12-03: rivals bargain as the
  // player does, "Yes, as a counter-offer"). It fights on when the peace was decided by the score
  // alone, the war has time left and its own strength is no less than the winner's (D.peace.refuse);
  // else it buys back the richest land asked for that its treasury covers above a reserve
  // (D.peace.reserve); else it gives what is asked.
  decide.yield = (s, L, W, c, w) => {
    if (c.fight && o.fightOn !== 'never' && warAge(s, w) <= D.warMax - 3 && power(s, L) >= D.peace.refuse * power(s, W)) return 'fight';
    const buy = [...(c.ransom || [])].sort((x, y) => s.prov[y.id].dev - s.prov[x.id].dev || (x.id < y.id ? -1 : 1));
    const kept = []; let paid = 0;
    for (const x of buy) if (L.gold - paid - x.gold >= D.peace.reserve) { paid += x.gold; kept.push(x.id); }
    return kept.length ? `ransom:${kept.join(',')}` : 'accept';
  };
  // A winner offered gold for land: it takes the gold when the land would carry it past its
  // authority (what the provinces would cost it is more than its margin), else the land.
  decide.counter = (s, W, L, ids) => (ids.reduce((a, pid) => a + cost(s, W, pid), 0) > margin(s, W) ? 'gold' : 'land');
  // A card (cards.js): the decision the year stops for, answered as this policy would.
  decide.card = (s, r, c) => {
    if (c.kind === 'terms') {
      const L = s.realms[c.foe], w = s.wars.find((v) => warKey(v) === c.war);
      if (!L?.alive) return 'annex';
      if (c.fight && w && decide.fightOn(s, r, L, c, w)) return 'fight';
      return decide.terms(s, r, L, c.best);
    }
    // A lost war's terms, answered as every beaten rival answers them (decide.yield).
    if (c.kind === 'demand') { const W = s.realms[c.foe], w = s.wars.find((v) => warKey(v) === c.war); return W?.alive && w ? decide.yield(s, r, W, c, w) : 'accept'; }
    // A beaten rival's offer of gold for land asked: taken as every winner takes it (decide.counter).
    if (c.kind === 'counter') { const L = s.realms[c.foe]; return L?.alive ? decide.counter(s, r, L, c.offer.map((x) => x.id)) : 'land'; }
    // A bargain over terms asked past the score: the bot never asks past it, so it accepts.
    if (c.kind === 'haggle') return 'accept';
    // A holy war's election: the vote every rival casts by the same rule (holywar.js voteFor).
    if (c.kind === 'vote') { const el = s.elections?.[c.faith]; return el ? voteFor(s, r, el) : null; }
    if (c.kind === 'call') { const w = s.wars.find((v) => warKey(v) === c.war); return w ? decide.answer(s, r, w) : 'refuse'; }
    // A small realm's plea: answered as every rival answers it (war.js willProtect).
    // It comes only when the defence, with it, is clearly the stronger side (war.js joinExcused).
    if (c.kind === 'ally' && c.protector) {
      const foe = s.realms[c.foe], w = s.wars.find((v) => warKey(v) === c.war);
      return foe?.alive && w && willProtect(s, r, foe) && joinExcused(s, w, r, 'd') ? 'join' : 'refuse';
    }
    // A call the realm is excused from (FRAME-pace): it comes when the side it would join is
    // clearly the stronger with it in it (war.js joinExcused). The answer reads no temperament:
    // the player's card is answered by the standing orders, which carry none.
    if ((c.kind === 'ally' || c.kind === 'summons') && excuse(s, r)) {
      const w = s.wars.find((v) => warKey(v) === c.war);
      return w && joinExcused(s, w, r, c.kind === 'ally' ? 'd' : 'a') ? 'join' : 'refuse';
    }
    if (c.kind === 'ally' || c.kind === 'summons') return 'join';
    // The crown's cards, answered as every rival answers the same choice (authority.js).
    if (c.kind === 'crown') return decide.heir(s, r, c.shock);
    if (c.kind === 'reign') return decide.reign(s, r);
    if (c.kind === 'revolt') return decide.rising(s, r, c.list.filter((x) => s.prov[x.pid]?.owner === r.id));
    // A pact offered: taken when this realm thinks well enough of the house (one rule with the rivals).
    if (c.kind === 'pact') { const x = s.realms[c.from]; return x?.alive && o.pacts !== 'none' && pactTaken(s, x, r, c.pact) ? 'accept' : 'decline'; }
    // A deal offered: taken by the same reckoning a rival makes (deals.js).
    if (c.kind === 'deal') { const x = s.realms[c.from]; return x?.alive && o.deals !== 'none' && appraise(s, x, r, { items: c.items }, false).ok ? 'accept' : 'decline'; }
    return null;
  };
  // The answer to a holy war. auto: under threat at home, send a tenth (or fight the frontier at
  // home if it has one); far from the target with a frontier of its own, fight at home; else half.
  decide.answer = (s, r, w) => {
    if (o.holyAnswer !== 'auto') return o.holyAnswer;
    const threat = Math.max(0, ...neighbours(s, r).map((x) => power(s, x))) / Math.max(1, power(s, r));
    const frontier = neighbours(s, r).some((x) => FAMILY[x.faith] !== FAMILY[r.faith]);
    if (threat > 1.2) return frontier ? 'home' : 'tenth';
    if (frontier && hops(r.capital, w.target) > 6) return 'home';
    return 'half';
  };
  // The succession's answer (FRAME-crown). Judged by what each road is expected to cost in land
  // held: a province expected to break away is one lost; one granted to kin two thirds of one (it
  // counts a third bound); gold at a province for every GOLD_PROVINCE spent, a reserve kept back;
  // riding the realm at war stills the armies, worth half a province. The cheapest road is taken.
  decide.heir = (s, r, shock) => {
    if (o.heir !== 'judge') return o.heir === 'kin' && !(r.kin > 0) ? 'ride' : o.heir;
    const open = provsOf(s, r.id).filter((pid) => pid !== r.capital && !s.prov[pid].occ);
    const war = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
    const ride = riskWith(s, r, () => shock, true);
    const roads = [['ride', ride.lost + (war && ride.rise > 0 ? 0.5 : 0)]];
    let gold = r.gold - D.peace.reserve, spent = 0;
    const half = new Set();
    for (const pid of open.filter((p) => s.prov[p].loy - shock < D.revoltBelow).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1))) {
      const price = D.crown.oath * s.prov[pid].dev;
      if (gold >= price) { gold -= price; spent += price; half.add(pid); }
    }
    if (half.size) roads.push(['oaths', riskWith(s, r, (pid) => (half.has(pid) ? shock / 2 : shock)).lost + spent / GOLD_PROVINCE]);
    const go = new Set(open.filter((pid) => riseChance(s.prov[pid].loy - shock) > D.crown.kinFrom));
    if (r.kin > 0 && go.size) roads.push(['kin', (2 / 3) * go.size + riskWith(s, r, () => shock, false, go).lost]);
    return roads.reduce((b, x) => (x[1] < b[1] - 1e-9 ? x : b))[0];
  };
  // The answer to provinces that rise: put down when the army can meet them all; else treat when
  // the gold covers it with a reserve kept; else release them when the army would lose more than
  // twice what it holds (a bound province is a third of a held one), or put down what it can.
  decide.rising = (s, r, list) => {
    if (o.rising !== 'judge') return o.rising;
    let hand = handOf(s, r), held = 0, lost = 0;
    for (const x of list) if (hand >= x.rebels * D.suppressRatio) { hand -= x.rebels; held++; } else lost++;
    if (!lost) return 'down';
    if (r.gold - list.reduce((a, x) => a + D.crown.treat * s.prov[x.pid].dev, 0) >= D.peace.reserve) return 'treat';
    return lost > 2 * held ? 'release' : 'down';
  };
  // A quiet succession's boon: the feast when authority runs short of the load; charters when two
  // or more provinces sit within a charter of the line where they rise; else the hoard.
  decide.reign = (s, r) => {
    if (o.reign !== 'judge') return o.reign;
    if (!s.opts.noAuthority && margin(s, r) < D.reign.short) return 'feast';
    const low = provsOf(s, r.id).filter((pid) => pid !== r.capital && s.prov[pid].loy < D.revoltBelow + D.reign.charters).length;
    return low >= 2 ? 'charters' : 'hoard';
  };
  decide.hire = o.hire;
  decide.hireKeep = o.hireKeep;
  decide.parts = o;
  return decide;
}

/** An empire's governors (governors.js): land the ruler cannot carry put under one, the nearest
 *  governor with room first, then a new man; the restless paid, and the dangerous replaced while
 *  they may still go. `judge` sends an able man where a strong neighbour stands, a safe one elsewhere. */
export function governPlan(o, s, r) {
  const G = D.gov, out = [], all = govsOf(s, r), men = menFor(s, r), taken = new Set();
  const mine = provsOf(s, r.id);
  if ((!all.length && mine.length < G.from) || lawOf(r) === 'part') return out;
  const pick = (land) => {
    const hard = land.some((p) => ADJ[p].some((n) => { const x = s.realms[s.prov[n].owner]; return x.id !== r.id && power(s, x) > 0.4 * power(s, r); }));
    const want = o.governors === 'able' || (o.governors === 'judge' && hard);
    const i = men.map((m, k) => k).filter((k) => !taken.has(k)).sort((a, b) => (want ? men[b].mar - men[a].mar : men[b].stand - men[a].stand) || a - b)[0];
    if (i !== undefined) taken.add(i);
    return i;
  };
  let gold = r.gold;
  for (const g of all) {
    const price = honourPrice(s, r, g);
    if (g.deputy || (g.stand < G.restless - 4 && g.stand > G.riseBelow - 8 && (g.honoured ?? -99) > s.t - 6)) { const who = pick(landOf(s, r, g)); if (who !== undefined) out.push({ act: 'replace', id: g.id, who }); }
    else if (g.stand < G.restless + 5 && gold >= price + 10 && (g.honoured ?? -99) <= s.t - 2) { gold -= price; out.push({ act: 'honour', id: g.id }); }
  }
  // Land beyond what the ruler can carry with room to spare, the farthest first.
  const room = authOf(s, r) - D.strategicRoom, given = [];
  const free = () => mine.filter((p) => p !== r.capital && !governorOf(s, p) && !given.includes(p)).sort((a, b) => hops(r.capital, b) - hops(r.capital, a) || (a < b ? -1 : 1));
  const full = Object.fromEntries(all.map((g) => [g.id, landOf(s, r, g)]));
  for (let i = 0; i < 40 && loadWith(s, r, given) > room; i++) {
    const list = free(); if (!list.length) break;
    const near = list.flatMap((p) => all.filter((g) => full[g.id].length < G.most && full[g.id].some((q) => ADJ[q].includes(p))).map((g) => [p, g]))[0];
    if (near) { const [p, g] = near; given.push(p); full[g.id].push(p); const a = out.find((x) => x.act === 'give' && x.id === g.id); if (a) a.land.push(p); else out.push({ act: 'give', id: g.id, land: [p] }); continue; }
    const group = [list[0]];
    for (let k = 0; k < group.length && group.length < 8; k++) for (const n of ADJ[group[k]]) if (group.length < 8 && list.includes(n) && !group.includes(n)) group.push(n);
    if (group.length < G.least) { const second = list.find((p) => p !== group[0]); if (!second) break; group.push(second); }
    const who = pick(group); if (who === undefined) break;
    given.push(...group); out.push({ act: 'name', who, land: group });
  }
  // A replaced man's land goes with the post, so an act on him after it would be refused.
  const swapped = new Set(out.filter((a) => a.act === 'replace').map((a) => a.id));
  return out.filter((a) => a.act !== 'give' || !swapped.has(a.id));
}

/** The type a realm recruits next, by temperament and culture. */
function pickType(o, r, mine, atWar) {
  const own = armyOf(r.culture).own, n = (t) => mine.filter((m) => m.type === t).length;
  if (o.war === 'always' || o.war === 'opportunist') return own === 'light' ? 'light' : 'heavy';
  if (o.war === 'never' || o.war === 'careful') return n('spear') <= n('archer') ? 'spear' : 'archer';
  if (o.trade === 'heavy') return 'archer';
  // Good play: its own type first, then a balance that leaves no counter unanswered, and
  // engineers for the sieges it plans.
  if (own && !n(own)) return own;
  if (atWar && !n('engineers')) return 'engineers';
  // It besieges unless far the stronger (war.js plans): archers serve a siege best.
  const order = ['archer', 'spear', 'heavy', 'light'];
  return order.sort((a, b) => n(a) - n(b) || order.indexOf(a) - order.indexOf(b))[0];
}
/** A policy's council: seat a better candidate where one waits, and set each seat's task by
 *  what the realm needs now. */
export function councilChoice(o, s, r) {
  const appoint = {};
  for (const seat of ['chancellor', 'marshal', 'steward', 'chaplain']) {
    const cur = r.council[seat];
    const best = (r.pool || []).filter((p) => p.seat === seat && p.loy >= 40).sort((a, b) => b.skill - a.skill || (a.id < b.id ? -1 : 1))[0];
    if (best && (!cur || best.skill >= cur.skill + 2)) appoint[seat] = best.id;
    // An empty seat does nothing: seat the best who waits, however loyal; if no one waits,
    // whoever is at court (council.js 'any').
    else if (!cur) {
      const any = (r.pool || []).filter((p) => p.seat === seat).sort((a, b) => b.skill - a.skill || (a.id < b.id ? -1 : 1))[0];
      appoint[seat] = any ? any.id : 'any';
    }
  }
  const { tasks, aims: { own, shaky, prey, match, restless, cheap, other } } = judgement(s, r, o);
  if (o.council === 'none') return { appoint, tasks: {} };
  // sim/council.js: one task forced on its seat, aimed as the policy would aim it.
  for (const [seat, id] of Object.entries(o.forceTask || {})) {
    const at = { court: match?.id, calm: shaky?.id || boundTo(s, r.id)[0]?.id, claim: prey?.id || neighbours(s, r)[0]?.id, scout: neighbours(s, r)[0]?.id,
      build: cheap, settle: restless || own[0], ease: other }[id] ?? null;
    tasks[seat] = { id, at };
  }
  return { appoint, tasks };
}
/** A policy's answer to one matter. judge: what its temperament would do; ignore: the last
 *  answer always; spend: the first answer that can be given (usually the one that costs). */
const warlike = (o) => o.war === 'always' || o.war === 'opportunist' || o.war === 'strategic';
export function matterAnswer(o, s, r, mt) {
  const ok = (id) => mt.answers.some((a) => a.id === id && a.ok);
  const first = mt.answers.find((a) => a.ok)?.id, last = mt.answers[mt.answers.length - 1].id;
  // A forced answer for one kind (sim/matters.js measures each answer against the others).
  const forced = o.force?.[mt.kind];
  if (forced) return ok(forced) ? forced : last;
  if (o.matters === 'ignore') return last;
  if (o.matters === 'spend') return first;
  // Spending is weighed against the answer's price, which grows with the realm's means
  // (matters.js priceIncome): k is that factor, 1 at base prices.
  const m = margin(s, r), M = D.matters, k = Math.max(1, income(s, r) / M.priceIncome);
  switch (mt.kind) {
    case 'debt': return m > 10 && ok('plate') ? 'plate' : ok('borrow') ? 'borrow' : 'disband';
    case 'unrest': return mt.facts.loy < 35 ? (ok('garrison') && r.gold >= (M.garrisonGold + 15) * k ? 'garrison' : m > 8 ? 'grant' : 'ignore') : 'ignore';
    case 'threat': return ok('levy') && r.gold >= 40 * k ? 'levy' : ok('bribe') ? 'bribe' : 'ignore';
    case 'vassal': return m >= 0 ? 'demand' : ok('gift') && r.gold >= 40 * k ? 'gift' : 'ignore';
    case 'offer': return o.marry === 'none' ? 'decline' : ok('dowry') ? 'dowry' : 'accept';
    case 'merchants': return r.gold < 30 ? 'tax' : o.trade !== 'none' || m > 5 ? 'charter' : 'refuse';
    case 'order': return o.patron !== 'never' && ok('patron') && r.gold >= 50 * k ? 'patron' : 'decline';
    case 'raid': return o.war === 'always' || o.war === 'opportunist' || (o.war === 'strategic' && (r.infamy || 0) < D.infamyCap - 1) ? 'allow' : 'forbid';
    case 'call': return o.holyCall ? 'preach' : 'quiet';
    case 'rumours': return ok('bribe') && r.gold >= 50 * k ? 'bribe' : mt.facts.loy < 20 ? 'dismiss' : 'trust';
    case 'clergy': return m < 8 && ok('endow') && r.gold >= 45 * k ? 'endow' : r.gold < 20 && m > 15 ? 'tithe' : 'ignore';
    // The deeper court (2026-12-02).
    case 'see': return m < 8 ? 'appoint' : r.gold < 40 ? 'sell' : 'defer';
    case 'famine': return ok('grain') && r.gold >= 50 * k ? 'grain' : m > 5 ? 'remit' : 'ignore';
    case 'pilgrims': return ok('escort') && r.gold >= 60 * k && m < 15 ? 'escort' : r.gold < 30 ? 'toll' : 'ignore';
    case 'relic': return ok('buy') && r.gold >= 90 * k && m < 10 ? 'buy' : 'decline';
    case 'heresy': return (mt.facts.skill || 3) >= 6 ? 'debate' : ok('suppress') && r.gold >= 40 * k ? 'suppress' : 'tolerate';
    case 'sect': return r.men >= 4 && !s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id)) ? 'root' : 'accommodate';
    case 'refugee': return o.war === 'strategic' || o.war === 'opportunist' ? (ok('shelter') && r.gold >= 40 * k ? 'shelter' : 'away') : r.gold < 30 ? 'hand' : 'away';
    case 'claimant': return o.war === 'never' || o.war === 'careful' ? 'refuse' : 'back';
    case 'loan': return r.gold < 25 ? 'take' : 'decline';
    case 'creditors': return ok('pay') && r.gold >= 50 * k ? 'pay' : m > 10 ? 'concession' : 'default';
    case 'feud': return m > 6 ? 'judge' : 'side';
    case 'feast': return ok('host') && r.gold >= 80 * k && (o.marry !== 'none' || m < 10) ? 'host' : 'decline';
    case 'bastard': return ok('pension') && r.gold >= 50 * k ? 'pension' : r.kin < 1 ? 'acknowledge' : 'deny';
    case 'pretender': return r.men >= 5 ? 'crush' : ok('buy') && r.gold >= 50 * k ? 'buy' : 'ignore';
    case 'fire': return ok('rebuild') && r.gold >= 60 * k ? 'rebuild' : 'corvee';
    case 'scholars': return ok('patron') && r.gold >= 60 * k && (o.war === 'strategic' || o.trade === 'heavy') ? 'patron' : 'decline';
    // A captive (captive.js). The captor keeps a ruler while the war with his realm goes on (his
    // realm bargains from weakness), asks land if it makes war at all, else names a ransom.
    case 'captive': {
      const war = s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(mt.at)) || (w.d.includes(r.id) && w.a.includes(mt.at)));
      return war && mt.facts.who === 'ruler' ? 'keep' : ok('terms') && o.war !== 'never' && o.war !== 'careful' ? 'terms' : 'ransom';
    }
    // The captive's realm pays what it can keep a reserve after, gives land when it has land to
    // spare, crowns the heir when he is grown or its authority will not carry the wait, else waits.
    case 'ransom': {
      const cost = -(mt.answers.find((a) => a.id === 'pay')?.gold || 0), per = -(mt.answers.find((a) => a.id === 'instal')?.gold || 0);
      const heir = heirOf(r);
      if (ok('pay') && r.gold >= cost + 20) return 'pay';
      if (ok('cede') && provsOf(s, r.id).length >= 4) return 'cede';
      if (ok('instal') && r.gold >= 2 * per + 10) return 'instal';
      if (ok('crown') && ((heir && heir.age >= D.adult) || m < 0)) return 'crown';
      return 'leave';
    }
    case 'owed': return ok('pay') && r.gold >= -mt.answers[0].gold + 20 ? 'pay' : 'default';
    // The Pestilence. A careful realm closes its ports if it can bear the loss; a ruler with a
    // grown heir stays, one whose heir is a child or who has none leaves; a realm whose
    // authority carries its load holds wages, one short of men frees the labourers, the rest
    // let wages rise; a strong ruler leads the penitents, a weak one forbids them.
    case 'ports': return ok('close') && (o.war === 'careful' || o.war === 'strategic') && r.gold >= -mt.answers[0].gold + 20 ? 'close' : 'trade';
    case 'court': { const h = heirOf(r); return h && h.age >= D.adult && m >= 0 ? 'stay' : 'leave'; }
    case 'wages': return m > 10 ? 'hold' : r.men < 0.5 * manpower(s, r.id) ? 'free' : 'rise';
    case 'penitents': return m > 0 && o.war !== 'strategic' ? 'lead' : 'forbid';
    // The late century (late.js). A realm fights a company it is sure to beat; one at war hires
    // it where its levy has room; else it pays to send it on if it can spare the gold; else it
    // fights. It keeps the obedience of the realms it thinks best of (Rome on a tie, and when
    // none has chosen); sends to the council while it can keep a reserve; deposes the other pope
    // while its authority is short.
    case 'company': {
      const f = mt.facts, cost = (id) => -(mt.answers.find((a) => a.id === id)?.gold || 0);
      if (f.odds >= 75) return 'fight';
      if (ok('hire') && s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id))) return 'hire';
      if (ok('send') && r.gold >= cost('send') + 30) return 'send';
      return 'fight';
    }
    case 'obey': return obeyOf(s, r);
    case 'council': return ok('send') && r.gold >= -(mt.answers[0].gold || 0) * 3 + 20 && o.war !== 'always' ? 'send' : 'keep';
    case 'depose': return m < 10 ? 'depose' : 'leave';
    // A thread's third beat. A realm that binds sets the exile on his throne; a rich one keeps him
    // at court; a binding realm with land to spare grants the son a fief, a quiet one a seat.
    case 'restore': return o.vassalize && m > 0 ? 'throne' : ok('pension') && r.gold >= 80 * k ? 'pension' : 'keep';
    case 'landask': return ok('fief') && o.vassalize && m < 0 ? 'fief' : warlike(o) && m > 15 ? 'refuse' : 'council';
    // Rome taken (FRAME-papacy): a blob holds the city, an opportunist makes the pope its own,
    // the rest take the pope's terms. A holder gives Rome back when its
    // authority runs low.
    case 'rome': return o.war === 'always' ? 'hold' : o.war === 'opportunist' && ok('ownpope') ? 'ownpope' : 'terms';
    case 'romeback': return r.auth < D.papacy.giveBelow ? 'return' : 'refuse';
    case 'bishop': return m > 10 ? 'recognise' : o.war === 'always' ? 'suppress' : 'spread';
    // The inheritance: pay the bankers when the gold allows, rally a realm at war, else bring the
    // waiting thread forward or press the claim as the temper leans; a fresh start otherwise.
    case 'inheritance': return ok('bankers') && r.gold >= 2 * -mt.answers[0].gold ? 'bankers' : ok('war') ? 'war' : ok('claim') && warlike(o) ? 'claim' : ok('thread') && m > 0 ? 'thread' : 'fresh';
    // A house's moments (moments.js). A warlike temper takes the war; a realm short of authority
    // takes what steadies it; a rich one pays where paying is offered.
    case 'heirless': return warlike(o) ? 'take' : ok('buy') && r.gold >= 160 * k ? 'buy' : 'recognise';
    case 'antipope': return m < 5 ? 'antipope' : ok('buy') && r.gold >= 140 * k ? 'buy' : 'wait';
    case 'popetaken': return o.war === 'always' || o.war === 'opportunist' ? 'hold' : m < 10 ? 'bless' : 'free';
    case 'africa': return warlike(o) ? 'take' : r.gold < 40 ? 'tribute' : 'trade';
    case 'greece': return warlike(o) && (r.infamy || 0) < D.infamyCap - 1 ? 'raid' : o.war === 'always' ? 'corfu' : 'home';
    case 'benevento': return o.war === 'always' ? 'fight' : m >= 5 && ok('pay') && r.gold >= 120 * k ? 'pay' : 'terms';
    case 'admiral': return m > 10 ? 'keep' : m < 0 ? 'barons' : 'dismiss';
    case 'africarise': return ok('hold') && r.gold >= 90 * k && m > 0 ? 'hold' : o.war === 'careful' || o.war === 'never' ? 'letgo' : 'fortify';
    case 'lastheir': return ok('emperor') && o.marry !== 'none' && m < 10 ? 'emperor' : m < 0 ? 'kinsman' : 'home';
    // Three more houses' moments (stories.js), judged the same way.
    case 'devol': return ok('oath') ? 'oath' : warlike(o) ? 'march' : 'leave';
    case 'privilege': return m < 5 ? 'renew' : ok('rivals') && r.gold > 60 * k ? 'rivals' : m > 12 ? 'refuse' : 'renew';
    case 'hosts': return m < 3 ? 'oaths' : ok('ferry') ? 'ferry' : 'oaths';
    case 'arrest': return r.gold < 30 * k ? 'seize' : m > 10 ? 'guard' : 'fine';
    case 'frontier': return warlike(o) && power(s, r) > 1.2 * power(s, s.realms[mt.at] || r) ? 'march' : ok('forts') ? 'forts' : 'terms';
    case 'asen': return m > 5 ? 'grant' : 'march';
    case 'adelaide': return m < 5 ? 'decline' : r.gold < 40 ? 'back' : 'keep';
    case 'templars': return m < 0 ? 'refuse' : warlike(o) ? 'house' : 'roads';
    case 'fleet': return ok('hire') ? 'hire' : warlike(o) && m > 5 ? 'pact' : 'alone';
    case 'unur': return o.war === 'always' ? 'march' : r.gold < 40 ? 'subsidy' : 'ally';
    case 'egypt': return o.war === 'always' ? 'march' : r.gold < 60 ? 'tribute' : 'leave';
    case 'springs': return ok('truce') ? 'truce' : o.war === 'always' ? 'march' : 'wells';
    case 'estates': return m > 8 ? 'grant' : m < 0 ? 'crush' : 'coin';
    case 'apanage': return m > 10 ? 'crown' : 'son';
    case 'madness': return ok('physicians') ? 'physicians' : m > 5 ? 'uncles' : 'brother';
    case 'murder': return ok('hush') ? 'hush' : m > 5 ? 'pardon' : 'justice';
    case 'maid': return warlike(o) && m > 3 ? 'trust' : m < 3 ? 'send' : 'test';
    case 'ordinance': return ok('raise') ? 'raise' : m > 5 ? 'princes' : 'disband';
    default: return last;
  }
}
/** The obedience a Latin realm keeps in the Schism (late.js): the side whose realms it thinks
 *  best of on the whole, the holder of either seat its own side; Rome on a tie. */
function obeyOf(s, r) {
  for (const side of ['rome', 'avignon']) if (s.prov[seatOf(side)]?.owner === r.id) return side;
  const v = { rome: 0, avignon: 0 };
  for (const x of Object.values(s.realms)) if (x.alive && x.obey && x.id !== r.id) v[x.obey] += attitude(s, r, x).score;
  const holder = (side) => s.realms[s.prov[seatOf(side)]?.owner];
  for (const side of ['rome', 'avignon']) { const h = holder(side); if (h?.alive && h.id !== r.id && h.faith === 'latin') v[side] += attitude(s, r, h).score; }
  return v.avignon > v.rome ? 'avignon' : 'rome';
}
/** The building a realm raises in a province: each open one scored by what it does and what the
 *  realm and the province need (an unruly province a church, a threatened border a keep, a poor
 *  province growth, a warlike realm levy, a trader trade). */
export function buildFor(o, s, r, pid) {
  const p = s.prov[pid];
  const warlike = o.war === 'always' || o.war === 'opportunist' || o.war === 'strategic';
  const threat = neighbours(s, r).some((x) => power(s, x) > power(s, r));
  const want = {
    income: 1, growth: p.dev <= 2 ? 1.1 : 0.6, levy: warlike ? 0.9 : 0.3, research: o.war === 'strategic' ? 0.8 : 0.5,
    trade: o.trade === 'none' ? 0.4 : 1.1, loy: p.loy < 60 && p.faith === r.faith ? 1.3 : 0.2, walls: threat && o.fortify ? 1 : 0.2,
  };
  const score = (id) => want[KIND[id]] * (id === 'silk' ? 2 : 1) / (BUILDINGS[id].cost / 30);
  return raisable(s, r, pid).map((id) => [id, score(id)]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] || null;
}
export const named = (k) => policy(TEMPERS[k]);
export const policyFor = (temper) => named(temper);
