// What the screens show beyond the summary in game.js view(): the plan's running budget, each
// war's front, the family, the trade network, and one province for the map's tap. The screens
// compute nothing (CLAUDE.md); every number here comes from the rules that use it.

import { HOLY, ERA, yearOf } from '../data/era.js';
import { FAMILY } from '../data/faiths.js';
import { HOUSES, REALM_NAMES } from '../data/names.js';
import { D } from '../data/tuning.js';
import { authOf, cost, crownNow, handOf, heirOf, load, loyTarget, margin, riseChance, riskWith } from './authority.js';
import { hops } from './geo.js';
import { income, landIncome, manpower, power } from './realm.js';
import { canPost, cannotGrowPost, influence, maxPosts, postLevel, swayed } from './trade.js';
import { canCharter, cannotLane, goodOf, hubsOf, laneOf, postGain, ROUTES, tradeIncome } from './routes.js';
import { ROUTES as ROUTE_DATA } from '../data/trade.js';
// The era's route names (ROUTE_DATA is filled in place when the era changes).
const ROUTE_NAMES = new Proxy({}, { get: (_, id) => ROUTE_DATA.find((r) => r.id === id)?.name });
import { budget, warBar } from './turn.js';
import { answersGold } from './matters.js';
import { aheadIn, BEATS, canAttack, commitOf, excuse, metAt, occupiedValue, PLANS, sidesWith, targets, warAge, warKey } from './war.js';
import { adult, alive, annual, boundTo, inReach, neighbours, provsOf, tied } from './world.js';
import { attitude, cannotPact, chanceOf, pactable, pactsOf } from './pacts.js';
import { AIM, SEATS, TASKS, seatTask } from './council.js';
import { met } from './objectives.js';
import { legacy, parts, worth } from './legacy.js';
import { maaMen, priceOf, refillCost, regimentsOf, slots, upkeep } from './army.js';
import { armyOf, troopNames, TYPES } from '../data/army.js';
import { orderMen } from './holywar.js';
import { LAWS, OLD, holdOf, lawBar, lawOf, nameBar, risersOf, sharesOf } from './laws.js';
import { actBar, gone, matchChance, STATS } from './family.js';
import { nTies } from './diplomacy.js';
import { appraise, dealBar, itemBar, tributesOf } from './deals.js';
import { ADJ } from './geo.js';
import { armyMen, holdView, hostOf, judge, leaderOf, levyOf, mercKeepOf, mercsFor, raiseBar, reachOf, reserve, road, siegeView, splitBar } from './armies.js';
import { garrisonMax } from './strongholds.js';
import { cannotRaise, cannotStudy, has, provFx, realmFx, researchPoints, slotsOf, techCost } from './tech.js';
import { ADVANCES, ADVANCE_IDS, BRANCHES } from '../data/advances.js';
import { BUILDINGS, BUILDING_IDS } from '../data/buildings.js';

const r1 = (x) => Math.round(x * 10) / 10;
const year = (t) => yearOf(t);
const full = (k) => (Math.round(k * 10) * 100).toLocaleString('en');   // men, counted in full
const when = (t) => ({ year: year(t), season: t % 2 === 0 ? 'winter' : 'summer' });
/** A province's name on the screen, from its id. */
export const placeName = (pid) => pid.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
/** A realm's name on the screen: its 1100 name, or the province it began in. */
export const realmName = (s, id) => REALM_NAMES[id] || (s.realms[id] ? placeName(s.realms[id].capital) : id);

/** The plan as chosen so far: what each purchase costs, which can be paid, and the gold left.
 *  The engine pays in this order and refuses the rest with the same reasons. */
/** The other house on a card, for its arms beside the title. */
const whoOf = (s, id) => { const r = s.realms[id]; if (!r) return null;
  return { id, faith: r.faith, culture: r.culture, ruler: { name: r.ruler.name || null, sex: r.ruler.sex || 'm', age: Math.floor(r.ruler.age), from: r.ruler.from ?? 0 } }; };

export function plan(s, decisions = {}) {
  const me = s.realms[s.player];
  // The matters are answered first; what they bring in or cost is in the gold the plan spends.
  const fromMatters = answersGold(s, me, decisions.answers);
  const b = budget(s, me, decisions, undefined, me.gold + fromMatters);
  const out = { gold: Math.floor(me.gold), fromMatters: Math.round(fromMatters), items: b.items.map((it) => ({ ...it, cost: Math.round(it.cost) })), left: Math.floor(b.left) };
  // Mercenaries: at war, the standing order spends what the plan leaves, down to its reserve,
  // before the half-year's income comes in (armies.js campaign). Shown, so it is not a surprise.
  const st = s.standing || {};
  if (st.hire !== false) {
    const war = s.wars.some((w) => w.a.includes(me.id) || w.d.includes(me.id)), k = war ? mercsFor(s, me, b.left, st.hireKeep) : 0;
    out.mercs = { war, gold: k > 0.5 ? Math.round(k * D.mercCost) : 0, men: k > 0.5 ? Math.round(k * 10) / 10 : 0, keep: Math.round(mercKeepOf(b.left, st.hireKeep)) };
  }
  if (decisions.war) {
    const x = s.realms[decisions.war];
    const ok = x && canAttack(s, me, x) && !s.wars.some((w) => w.a[0] === me.id) && !((me.rest ?? -1) > s.t);
    out.war = { id: decisions.war, ok: !!ok, why: ok ? '' : warBar(s, me, x) };
  }
  return out;
}

/** Each war the player is in: the sides, their strength, the score, what ends it, where the
 *  player's side can strike and its orders. */
export function wars(s) {
  const me = s.realms[s.player];
  return s.wars.filter((w) => w.a.includes(me.id) || w.d.includes(me.id)).map((w) => {
    const side = w.a.includes(me.id) ? 'a' : 'd', foe = side === 'a' ? 'd' : 'a';
    const lead = w[side][0] === me.id;
    const len = warAge(s, w), met = metAt(w);
    const oMine = occupiedValue(s, w, side), oFoe = occupiedValue(s, w, foe);
    const sMine = oMine + w.score[side], sFoe = oFoe + w.score[foe];
    // What each realm sends: its army times its share (the rule in war.js summer), before the
    // thinning with distance to the province fought over.
    const strength = (k) => w[k].map((id, i) => ({ id, name: realmName(s, id), men: r1(s.realms[id]?.men || 0),
      // A holy war's contingent counts the men who marched (armies.js), not a share of those at home.
      sends: r1((s.armies || []).find((x) => x.owner === id && x.holy === warKey(w))?.own ?? (s.realms[id]?.men || 0) * commitOf(w, id, w.shares?.[id] ?? (i > 0 ? D.allyCommit : k === 'a' ? D.commit : D.defCommit))),
      knights: r1(FAMILY[s.realms[w[k === 'a' ? 'd' : 'a'][0]]?.faith] !== 'christian' ? orderMen(s, s.realms[id]) : 0) }));
    const tgt = lead ? targets(s, w, side) : [];
    const myOrders = { target: null, commit: 'normal', stance: 'press', plan: null, take: null, lead: 'ruler', ...(w.orders?.[me.id] || {}) };
    const general = tgt[0] || null;
    const threatened = provsOf(s, me.id).filter((pid) => s.prov[pid].siege > 0 || s.prov[pid].occ).map((pid) => ({ id: pid, name: placeName(pid), siege: r1(s.prov[pid].siege), held: s.prov[pid].occ ? realmName(s, s.prov[pid].occ) : null }));
    return {
      key: warKey(w), side, lead, attacker: side === 'a',
      foe: { id: w[foe][0], name: realmName(s, w[foe][0]) },
      holy: w.holy || null, goal: w.target ? placeName(w.target) : null,
      since: year(w.t0), length: len, max: D.warMax, met: met !== null, by: year(met === null ? w.t0 + D.neverMet : met + D.warMax),
      ours: strength(side), theirs: strength(foe),
      score: { ours: r1(sMine), theirs: r1(sFoe), held: { ours: r1(oMine), theirs: r1(oFoe) }, decisive: D.warScore },
      ends: `It ends when one side leads by ${D.warScore} (land held counts by its wealth, each battle won ${D.battleScore}), a capital falls, ${D.warMax / 2} years pass from the first meeting, or ${D.whiteIdle / 2} years pass with no march on the enemy, no battle, no siege pressed and no land held.`,
      targets: tgt.map((pid) => ({ id: pid, name: placeName(pid), owner: realmName(s, s.prov[pid].owner), walls: s.prov[pid].walls, dev: s.prov[pid].dev,
        siege: r1(s.prov[pid].siege), ours: s.prov[pid].owner === me.id, capital: s.realms[s.prov[pid].owner]?.capital === pid, general: pid === general, hold: holdView(s, pid), guards: holdView(s, pid).guards.map(placeName) })),
      threatened,
      orders: myOrders,
      battles: s.log.filter((e) => e.kind === 'battle' && e.foe === w[foe][0] && e.t >= w.t0).slice(-4).reverse().map((e) => ({ ...e, year: year(e.t), place: e.at ? placeName(e.at) : null, byName: e.by ? realmName(s, e.by) : null })),
      commits: Object.keys(D.commitBy),
      // The battle plans (FRAME-battle), with what each beats and what beats it, and who leads.
      plans: PLANS.map((id) => ({ id, beats: BEATS[id], beatenBy: PLANS.filter((x) => BEATS[x].includes(id)) })),
      plan: myOrders.plan || 'pitched', lead: myOrders.lead || 'ruler',
      // Scouted by the marshal (council.js): the plan the enemy favours.
      theirPlan: me.scouted?.[w[foe][0]] > s.t ? (w.orders?.[w[foe][0]]?.plan || 'pitched') : null,
      ruler: { name: me.ruler.name || null, martial: me.ruler.mar, age: Math.floor(me.ruler.age) }, captain: D.captainMar, edge: Math.round((D.planEdge - 1) * 100),
      // What the peace button would bring (war.js peaceCheck with sue): talks on the war's score.
      peace: !lead ? 'Leave the war: your army comes home, and authority falls a little.'
        : w.holy ? 'Make peace: a holy war is not haggled over; the land each side holds decides it.'
        : aheadIn(s, w) === side ? 'Open peace talks: you name the terms, and the war\'s score buys them.'
        : aheadIn(s, w) === foe ? 'Sue for peace: they name their terms, and you can buy land back with gold.'
        : 'Offer a white peace: neither side is ahead, and nobody gains.',
    };
  });
}

/** The family: the ruler, the spouse, the children and who inherits, the kin, the rulers before,
 *  and what a succession now would cost. */
export function dynasty(s) {
  const me = s.realms[s.player], ru = me.ruler, heir = heirOf(me);
  const succession = successionNow(s);
  return {
    house: s.founder?.house || HOUSES[me.id] || realmName(s, me.id),
    portrait: s.founder?.portrait ?? null,
    culture: me.culture, faith: me.faith,
    ruler: { genes: ru.genes || null, name: ru.name || 'the ruler', sex: ru.sex || 'm', age: Math.floor(ru.age), martial: ru.mar, stewardship: ru.stw, diplomacy: ru.dip, since: year(ru.from ?? 0), kinsman: !!ru.kinsman,
      // Held prisoner (captive.js): by whom, since when, and what the captor asks.
      held: ru.held ? heldView(s, ru.held) : null },
    spouse: ru.spouse ? { genes: ru.spouseGenes || null, name: ru.spouseName || null, age: Math.floor(ru.spouse), from: ru.spouseFrom ? realmName(s, ru.spouseFrom) : null,
      culture: s.realms[ru.spouseFrom]?.culture || me.culture, faith: s.realms[ru.spouseFrom]?.faith || me.faith } : null,
    // Abilities show from age 6 (FRAME-envoys §2); a grown son's contentment, and under
    // designation whether he can be named heir (`i` is his place in the engine's list).
    children: ru.kids.map((k, i) => ({ i, genes: k.genes || null, name: k.name || null, sex: k.sex, age: Math.floor(k.age), adult: adult(k.age), heir: k === heir, held: k.held ? heldView(s, k.held) : null,
      ...(k.age >= 6 && k.mar != null ? { martial: Math.round(k.mar), stewardship: Math.round(k.stw), diplomacy: Math.round(k.dip) } : {}),
      ...(k.sex === 'm' && adult(k.age) && k !== heir && !s.opts.noLaws ? { content: Math.round(k.con ?? D.law.con0) } : {}),
      ...(lawOf(me) === 'des' && k.sex === 'm' && !gone(k) ? { named: !!k.named, naming: { why: nameBar(s, me, i), auth: D.law.nameAuth } } : {}),
      ...placeOf(s, me, k, i) }))
      .sort((a, b) => b.age - a.age),
    law: lawView(s, me, heir),
    kin: me.kin,
    heir: heir ? { name: heir.name || null, age: Math.floor(heir.age), adult: adult(heir.age), sex: heir.sex, ...(heir.senior ? { senior: true } : {}) } : null,
    ties: Object.entries(me.ties).filter(([id, u]) => u > s.t && s.realms[id]?.alive).map(([id, u]) => ({ id, name: realmName(s, id), until: year(u) })),
    before: (s.dynasty || []).map((d) => ({ name: d.name || 'unnamed', from: year(d.from), to: year(d.to), age: d.age, fell: d.fell, setAside: !!d.setAside, captive: !!d.captive })),
    succession,
  };
}

/** A captive's state for the screens (captive.js): the captor, since when, the price or the
 *  land asked, and when the realm may crown the heir instead. */
function heldView(s, h) {
  return { by: realmName(s, h.by), byId: h.by, since: year(h.t), years: Math.floor((s.t - h.t) / 2), price: h.price || null, ask: h.ask ? placeName(h.ask) : null,
    fall: D.captive.authFall, crownFrom: year(h.t + D.captive.crownAfter), crownNow: s.t - h.t >= D.captive.crownAfter };
}

/** A child's place and what can be done with them (family.js), for the Family page. */
function placeOf(s, r, k, i) {
  if (s.opts.noFamily) return {};
  const F = D.family;
  const place = k.church ? 'church' : k.wed ? 'wed' : k.army ? 'army' : k.land ? 'land' : null;
  const out = { place, ...(k.wed ? { wedTo: realmName(s, k.wed) } : {}), ...(k.land ? { landAt: placeName(k.land) } : {}), ...(k.tutor ? { tutor: k.tutor } : {}) };
  if (k.church || (k.sex === 'f' && k.wed)) return out;
  const acts = { church: { why: actBar(s, r, i, 'church'), auth: F.churchAuth } };
  if (!adult(k.age)) acts.tutor = { gold: F.tutorGold, grow: F.tutorGrow, studies: STATS.map((id) => ({ id, why: actBar(s, r, i, 'tutor', id) })) };
  if (!k.wed) {
    const why = k.age < F.betroth ? `not before the age of ${F.betroth}` : nTies(r) >= D.maxTies ? `your house is tied to ${D.maxTies} houses already` : null;
    const houses = why ? [] : alive(s).filter((x) => !actBar(s, r, i, 'marry', x.id) && hops(r.capital, x.capital) <= 6)
      .sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1)).slice(0, 4)
      .map((x) => ({ id: x.id, name: realmName(s, x.id), chance: Math.round(100 * matchChance(s, r, x)) }));
    acts.marry = { why: why || (houses.length ? null : 'no house near enough will hear of it'), houses };
  }
  if (k.sex === 'm' && adult(k.age)) {
    acts.army = { why: actBar(s, r, i, 'army') };
    acts.land = { loy: F.landLoy, cost: Math.round(100 * (1 - F.landCost)),
      provinces: provsOf(s, r.id).filter((p) => !actBar(s, r, i, 'land', p)).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1)).slice(0, 4)
        .map((p) => ({ id: p, name: placeName(p), loy: Math.round(s.prov[p].loy) })) };
  }
  out.acts = acts;
  return out;
}

/** What the law did at a succession (laws.js divide), for the crown and reign cards. */
const splitOf = (c) => ({ shares: (c.shares || []).map((x) => ({ name: x.name, places: x.pids.map(placeName) })), sons: (c.sons || []).map((x) => ({ name: x.name, place: placeName(x.pid) })) });

/** The law of succession (laws.js) for the Family page: the law, a change under way, what each
 *  other law would cost now and why it cannot be had, and what the ruler's death now would do by
 *  the law (the shares, and the sons who might rise). */
export function lawView(s, r, heir) {
  const law = lawOf(r), n = provsOf(s, r.id).length;
  const shares = sharesOf(s, r, heir), risers = risersOf(s, r, heir, shares);
  return {
    id: law, fixed: !!s.opts.noLaws,
    change: r.lawChange ? { to: r.lawChange.to, until: year(r.lawChange.until) } : null,
    options: LAWS.filter((x) => x !== law).map((id) => ({ id, why: lawBar(s, r, id) })),
    hold: OLD.includes(law) && !s.opts.noLaws ? holdOf(s, r) : null,
    cost: { auth: D.law.changeAuth, years: D.law.changeTurns / 2, loy: D.law.changeLoy, nameAuth: D.law.nameAuth, passed: D.law.passed },
    senior: r.senior ? { name: r.senior.name || null, age: Math.floor(r.senior.age) } : null,
    shares: shares.map((x) => ({ name: x.son.name || null, age: Math.floor(x.son.age), places: x.pids.map(placeName) })),
    keeps: n - shares.reduce((a, x) => a + x.pids.length, 0), of: n,
    risers: risers.map((x) => ({ name: x.son.name || null, age: Math.floor(x.son.age), content: Math.round(x.con), chance: Math.round(100 * x.chance) })),
    riseBelow: D.law.riseBelow,
  };
}

/** What the ruler's death now would cost (the grip sheet, the crown's mark and the family
 *  screen). The heir's authority is worked as succeed() works it, with the heir's diplomacy
 *  taken at the middle of its roll (5, plus what they learnt on the council), and the shock from
 *  that authority, not the dying ruler's. `lost` is about how many provinces would break away
 *  after the army has put down what it can; the crown is marked when it is one or more. */
export function successionNow(s) {
  const me = s.realms[s.player], ru = me.ruler;
  const { heir, regent, auth, risk } = crownNow(s, me);
  const lost = risk ? Math.round(risk.lost) : null;
  return {
    age: Math.floor(ru.age), dies: Math.round(100 * annual(ru.age)),
    ratio: risk ? Math.round(risk.ratio * 100) / 100 : null, shock: risk ? Math.round(risk.shock) : null,
    heirAuthority: auth === null ? null : Math.round(auth),
    rise: risk ? Math.round(risk.rise) : null, lost,
    at: risk ? risk.provinces.filter((p) => p.chance >= 0.5).sort((a, b) => b.chance - a.chance).map((p) => placeName(p.id)) : [],
    line: heir ? (adult(heir.age) ? 'a child of the ruler' : regent ? 'a child of the ruler, not yet grown; a kinsman would rule as regent' : 'a child of the ruler, not yet grown, with no kinsman to be regent') : me.kin > 0 ? 'a kinsman (the line is thin)' : 'no one: the house ends',
    regent, regency: me.regent ? { until: year(me.regent.until), seize: Math.round(100 * D.regency.seize) } : null,
    mark: auth !== null && lost >= 1,
    // The short form leads the family page (FRAME-phase3 B); the long one is behind a tap.
    brief: risk ? `the heir starts at ${Math.round(auth)} authority against a load of ${Math.round(load(s, me))}; loyalty falls ${Math.round(risk.shock)} in every province but the capital; ${risk.rise >= 0.5 ? `about ${Math.round(risk.rise)} ${Math.round(risk.rise) === 1 ? 'province' : 'provinces'} would rise${lost ? `, about ${lost} lost` : ', all put down'}` : 'none would rise'}.` : 'the house would end.',
    words: risk ? `The heir would start with about ${Math.round(auth)} authority against a load of ${Math.round(load(s, me))}, and loyalty in every province but the capital would fall by ${Math.round(risk.shock)}: ${D.shockBase} for any succession, and more because the load would be ${Math.round(risk.ratio * 100)}% of the heir's authority (it starts to cost above ${Math.round(D.shockFrom * 100)}%).${risk.rise >= 0.5 ? ` About ${Math.round(risk.rise)} ${Math.round(risk.rise) === 1 ? 'province' : 'provinces'} would rise; your army could put down ${lost ? `all but about ${lost}` : 'them'}.` : ' No province would rise.'}` : 'The house would end.',
  };
}

/** The trade network: hubs held, posts kept and what each brings, the influence the realm
 *  holds over others' land, and where a new post could go. */
export function trade(s) {
  const me = s.realms[s.player];
  const inf = influence(s);
  const mine = new Map(inf.get(me.id) || []);
  const sw = swayed(s, me);
  const hubs = provsOf(s, me.id).filter((pid) => s.prov[pid].hub);
  const rivalsAt = (pid) => {
    const out = [];
    for (const [id, list] of inf) if (id !== me.id) for (const [p, f] of list) if (p === pid) out.push({ id, name: realmName(s, id), share: Math.round(f * 100) });
    return out.sort((a, b) => b.share - a.share).slice(0, 3);
  };
  const swayList = [...mine].map(([pid, f]) => ({ id: pid, name: placeName(pid), owner: realmName(s, s.prov[pid].owner), share: Math.round(f * 100), weight: r1(sw.get(pid) || 0), legacy: r1(D.swayWeight * f * worth(s.prov[pid])), rivals: rivalsAt(pid) }))
    .sort((a, b) => b.legacy - a.legacy);
  // The routes (routes.js): worth, whether cut and why, and what this realm takes.
  const ti = tradeIncome(s);
  const routes = ROUTES.map((rt) => {
    const st = ti.routes.find((x) => x.id === rt.id);
    const take = st.pays * (st.shares[me.id] || 0);
    return { id: rt.id, name: ROUTE_NAMES[rt.id], value: r1(st.value), pays: r1(st.pays), mine: r1(take), share: Math.round(100 * (st.shares[me.id] || 0)),
      cut: st.cut ? { at: placeName(st.cut.at), why: st.cut.why === 'war' ? `${realmName(s, st.cut.a)} and ${realmName(s, st.cut.b)} are at war` : `${placeName(st.cut.at)} is occupied` } : null,
      path: rt.path, hubs: hubsOf(s, rt).map((h) => ({ id: h, name: placeName(h), holder: realmName(s, s.prov[h].owner) })),
      goods: [...new Set(rt.path.map(goodOf))],
      // Ships or caravans on it (routes.js laneOf): the level, and the next level's price or why not.
      lane: { by: rt.by, level: laneOf(me, rt.id), max: D.lane.cost.length, cost: D.lane.cost[laneOf(me, rt.id)] ?? null, why: cannotLane(s, me, rt.id),
        share: laneOf(me, rt.id) ? Math.round(100 * (D.lane.share[laneOf(me, rt.id) - 1] - 1)) : 0, guarded: laneOf(me, rt.id) >= 2 } };
  }).sort((a, b) => b.mine - a.mine || b.pays - a.pays);
  return {
    income: { routes: r1(s.tradeIncome?.[me.id] || 0), total: r1(income(s, me)) },
    routes,
    hubs: hubs.map((pid) => ({ id: pid, name: placeName(pid), sways: (me.posts || []).length > 0 })),
    posts: (me.posts || []).map((pid) => ({ id: pid, name: placeName(pid), holder: realmName(s, s.prov[pid].owner), share: Math.round((mine.get(pid) || 0) * 100), rivals: rivalsAt(pid), charter: me.charters?.[pid] > s.t ? year(me.charters[pid]) : null,
      // A post grows: post, fondaco, quarter (trade.js postLevel).
      level: postLevel(me, pid), max: D.postLv.cost.length, sway: Math.round(100 * D.postLv.sway[postLevel(me, pid) - 1]),
      grow: { cost: D.postLv.cost[postLevel(me, pid)] ?? null, why: cannotGrowPost(s, me, pid), sway: D.postLv.sway[postLevel(me, pid)] ? Math.round(100 * D.postLv.sway[postLevel(me, pid)]) : null } })),
    maxPosts: maxPosts(s, me), postCost: D.postCost, postReach: D.postReach, laneGuard: Math.round(100 * D.lane.guard),
    open: s.order.filter((pid) => s.prov[pid].hub && canPost(s, me, pid)).map((pid) => {
      // What it would bring a year as the routes stand, and the years to earn back its price.
      const gain = 2 * postGain(s, me, pid);
      const near = provsOf(s, me.id).some((q) => hops(q, pid) <= D.postReach);
      const via = near ? null : (me.posts || []).find((h) => postLevel(me, h) >= D.postAlong && ROUTES.some((rt) => rt.path.includes(h) && rt.path.includes(pid)));
      return { id: pid, name: placeName(pid), holder: realmName(s, s.prov[pid].owner), rivals: rivalsAt(pid), gain: r1(gain), payback: gain > 0 ? Math.ceil(D.postCost / gain) : null, via: via ? placeName(via) : null };
    }).sort((a, b) => b.gain - a.gain),
    ventures: (me.ventures || []).map((v) => ({ route: ROUTE_NAMES[v.route], gold: v.gold, back: year(v.back) + (v.back % 2 ? ' summer' : ' winter') })),
    stakes: D.stakes, maxVentures: D.maxVentures, ventureYears: D.ventureTurns / 2, piracy: Math.round(D.piracy * 100), ventureCut: Math.round(D.ventureCut * 100),
    charters: Object.entries(me.charters || {}).filter(([, u]) => u > s.t).map(([pid, u]) => ({ id: pid, name: placeName(pid), until: year(u) })),
    charterable: s.order.filter((pid) => canCharter(s, me, pid, inf)).map((pid) => ({ id: pid, name: placeName(pid), holder: realmName(s, s.prov[pid].owner) })),
    charterCost: D.charterCost, charterYears: D.charterTurns / 2,
    sway: swayList,
    legacy: r1(swayList.reduce((a, x) => a + x.legacy, 0)),
    rule: `A route pays while no realms along it are at war with each other and no province on it is occupied. Its gold is shared at its hubs: the holder of a hub takes a share, and every realm that sways the hub (a trading post, a marriage, a hub of its own nearby) takes one by its sway there, a charter doubling it.`,
  };
}

/** One province, for the popup when the map is tapped: what it is, who holds it, what it
 *  costs to hold, and what the player can do there this winter. */
export function province(s, pid, options = null) {
  const p = s.prov[pid];
  if (!p) return null;
  const me = s.realms[s.player], owner = s.realms[p.owner];
  const mine = p.owner === me.id;
  const inf = influence(s);
  const shares = [];
  for (const [id, list] of inf) for (const [q, f] of list) if (q === pid) shares.push({ id, name: realmName(s, id), share: Math.round(f * 100), mine: id === me.id });
  shares.sort((a, b) => b.share - a.share);
  const out = {
    id: pid, name: placeName(pid), owner: owner ? { id: owner.id, name: realmName(s, owner.id), faith: owner.faith, power: r1(power(s, owner)), mine, boundTo: owner.over ? realmName(s, owner.over) : null, tied: !mine && tied(me, owner), capital: owner.capital === pid } : null,
    faith: p.faith, culture: p.culture, wealth: p.dev, walls: p.walls, hub: p.hub, holy: HOLY[pid] || null,
    occupied: p.occ ? realmName(s, p.occ) : null, siege: r1(p.siege), loyalty: mine ? Math.round(p.loy) : null,
    cost: mine ? r1(cost(s, me, pid)) : null, distance: hops(me.capital, pid),
    sway: shares.slice(0, 4),
    // The plague here (1347): stricken now, or scarred (dues and levy cut) until a year.
    plague: p.sick && (p.sick.until > s.t || p.sick.scar > s.t) ? { now: p.sick.until > s.t, until: year(p.sick.until), scar: year(p.sick.scar), tax: Math.round(100 * D.plague.tax), levy: Math.round(100 * D.plague.levy) } : null,
    atWar: s.wars.some((w) => (w.a.includes(me.id) && w.d.includes(p.owner)) || (w.d.includes(me.id) && w.a.includes(p.owner))),
    hold: owner ? siegeView(s, (s.armies || []).filter((a) => a.at === pid && s.wars.some((w) => (w.a.includes(a.owner) && w.d.includes(p.owner)) || (w.d.includes(a.owner) && w.a.includes(p.owner)))), pid) : null,
    raise: mine && s.wars.some((w) => w.a.includes(me.id) || w.d.includes(me.id)) ? { men: reserve(s, me), why: raiseBar(s, me, pid) } : null,
    actions: [],
    slots: owner ? slotsView(s, pid) : null,
  };
  if (!options || !owner) return out;
  // What the winter's choices offer here, read from the same options the court shows.
  const find = (list, id) => (Array.isArray(list) ? list.find((x) => x.id === id) : null);
  const blocked = (o) => (o && !Array.isArray(o) && o.why ? o.why : null);
  if (mine) {
    const b = find(options.build, pid); out.actions.push(b ? { kind: 'build', id: pid, cost: b.cost, ok: b.ok, why: b.why, label: `Build: wealth ${p.dev} to ${p.dev + 1}` } : { kind: 'build', ok: false, why: p.occ ? 'it is occupied' : 'its wealth is at the most' });
    const wl = find(options.walls, pid); out.actions.push(wl ? { kind: 'walls', id: pid, cost: wl.cost, ok: wl.ok, why: wl.why, label: `Walls: ${p.walls} to ${p.walls + 1}` } : { kind: 'walls', ok: false, why: p.occ ? 'it is occupied' : 'its walls are at the most' });
    if (pid !== me.capital && !p.occ) out.actions.push({ kind: 'release', id: pid, ok: true, label: 'Release as a bound realm', why: '' });
  } else {
    const o = owner.id;
    const war = find(options.war, o); out.actions.push(war ? { kind: 'war', id: o, ok: true, label: `Declare war on ${realmName(s, o)}`, why: '', note: war.tied ? 'your houses are tied by marriage' : '' } : { kind: 'war', id: o, ok: false, why: blocked(options.war) || warBar(s, me, owner) || 'not a neighbour' });
    const m = find(options.marry, o); out.actions.push(m ? { kind: 'marry', id: o, ok: true, label: `Seek a marriage with ${realmName(s, o)}`, why: '' } : { kind: 'marry', id: o, ok: false, why: blocked(options.marry) || (tied(me, owner) ? 'already tied by marriage' : FAMILY[me.faith] !== FAMILY[owner.faith] ? 'another faith' : 'too far away') });
    if (owner.over === me.id) out.actions.push({ kind: 'integrate', id: o, ok: true, label: `Fold ${realmName(s, o)} into the crown`, why: '' });
    else if (!owner.over && tied(me, owner)) {
      const far = !inReach(s, me, owner, 'bind');
      out.actions.push({ kind: 'vassalize', id: o, ok: !far, label: `Ask ${realmName(s, o)} to bend the knee`, why: far ? `a house is bound only within ${D.reach.bind} days' road of your own land` : '' });
    }
    if (p.hub) { const ps = find(options.post, pid); out.actions.push(ps ? { kind: 'post', id: pid, cost: ps.cost, ok: ps.ok, why: ps.why, label: 'Open a trading post' } : { kind: 'post', ok: false, why: blocked(options.post) || ((me.posts || []).includes(pid) ? 'you keep a post here' : 'beyond reach, or at war with its holder') }); }
  }
  return out;
}


/** The grip's working (DESIGN §6): where authority comes from each winter, what each province
 *  weighs on it and why, and where its loyalty is heading. */
export function grip(s) {
  const me = s.realms[s.player];
  const holy = provsOf(s, me.id).filter((pid) => HOLY[pid]?.includes(me.faith)).length;
  const m = margin(s, me);
  const own = provsOf(s, me.id);
  const n = own.length + boundTo(s, me.id).reduce((a, b) => a + D.boundShare * provsOf(s, b.id).length, 0);
  const rows = own.map((pid) => {
    const p = s.prov[pid];
    const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
    return { id: pid, name: placeName(pid), cost: r1(cost(s, me, pid)), loyalty: Math.round(p.loy), heading: Math.round(loyTarget(s, me, p, m)),
      parts: { base: D.costBase, distance: r1(D.costHop * Math.min(D.costHopCap, hops(me.capital, pid))), faith: p.faith !== me.faith ? D.costFaith : 0, culture: p.culture !== me.culture ? D.costCulture : 0, fresh: r1(D.costFresh * fresh) },
      // The realm sheet (FRAME-century C): what the province is worth and how near it is to rising.
      wealth: p.dev, walls: p.walls, built: (p.bld || []).length, raising: p.raising?.id || null, slots: slotsOf(s, p),
      capital: pid === me.capital, occupied: p.occ ? realmName(s, p.occ) : null,
      rise: pid === me.capital ? 0 : Math.round(100 * riseChance(p.loy)), riseNext: pid === me.capital ? 0 : Math.round(100 * riseChance(loyTarget(s, me, p, m))) };
  }).sort((a, b) => (a.loyalty - a.rise) - (b.loyalty - b.rise) || b.cost - a.cost || (a.id < b.id ? -1 : 1));
  return {
    authority: r1(authOf(s, me)), load: r1(load(s, me)), margin: r1(m),
    winter: { base: D.authBase, stewardship: r1(D.authStw * me.ruler.stw), holy: D.holyAuth * holy, taxes: D.taxAuth[me.tax], pull: r1(-D.authPull * me.auth) },
    brake: { held: r1(n), factor: r1(1 + n / D.sizeScale), words: `Every province makes every other dearer: the sum is multiplied by 1 + provinces held / ${D.sizeScale}.` },
    provinces: rows,
    bound: boundTo(s, me.id).map((b) => ({ id: b.id, name: realmName(s, b.id), loyalty: Math.round(b.loy), provinces: provsOf(s, b.id).length, breaks: Math.round(100 * riseChance(b.loy)) })),
    // The lines a loyalty is read against: under `rise` a province may rise and a vassal break
    // away (the chance grows by 1 in `riseScale` a point below it); a vassal under `defend` will
    // not march to defend its overlord, under `attack` not to attack with it.
    lines: { rise: D.revoltBelow, perPoint: r1(100 / D.revoltScale), defend: D.boundDefend, attack: D.boundAttack },
  };
}

/** The century in numbers, for the end screen: where the house began and ended, what it fought,
 *  built and learned, and the land to paint (the author, 2026-12-05: "a fanfare and congratulatory
 *  screen showing me some stats and my map painted in my victory"). */
export function summary(s) {
  const me = s.realms[s.player], st = s.stats;
  const battles = s.log.filter((e) => e.kind === 'battle' && e.battle);
  const held = me.alive ? provsOf(s, me.id) : [];
  return {
    house: realmName(s, me.id), from: ERA.start, to: year(s.t), why: s.ended?.why || null,
    land: { start: Object.values(st.startOwner).filter((o) => o === me.id).length, end: held.length, most: st.maxHeld, bound: me.alive ? boundTo(s, me.id).length : 0,
      gained: st.annexed, boundTaken: st.bound, lostToRevolt: st.lostToRevolt },
    wars: { declared: st.wars, won: st.warsWon, lost: st.warsLost },
    battles: { won: battles.filter((e) => e.won).length, lost: battles.filter((e) => !e.won).length },
    works: { built: st.built, grew: st.grew || 0, walls: st.walls || 0, raised: st.raised || 0, learned: st.learned || 0, posts: st.posts || 0 },
    reigns: (s.dynasty || []).length + (me.alive ? 1 : 0),
    wealth: held.reduce((a, pid) => a + s.prov[pid].dev, 0), gold: Math.round(me.gold || 0),
    held, boundLand: me.alive ? boundTo(s, me.id).flatMap((b) => provsOf(s, b.id)) : [],
    // The map to paint: the realm now, or, for a fallen house, as it stood when its last ruler
    // with land died (the chronicle keeps each reign's map).
    painted: (() => {
      if (held.length) return { held, bound: boundTo(s, me.id).flatMap((b) => provsOf(s, b.id)), year: year(s.t), ruler: null };
      const d = (s.dynasty || []).filter((x) => x.held?.length).at(-1);
      return d ? { held: d.held, bound: d.bound || [], year: year(d.to), ruler: d.name || null } : { held: [], bound: [], year: year(s.t), ruler: null };
    })(),
  };
}

/** Why the turn as it stands needs the player (FRAME-century A): a card waiting, a matter
 *  whose answer is taken at the end of this turn, a war begun since the last turn, land of
 *  theirs besieged or held. Empty when the turn asks nothing new. "Wait a year" plays its
 *  second season only when this is empty, so the game never decides for the player. */
export function attention(s, ws = wars(s)) {
  const out = [];
  for (const c of cards(s)) out.push({ why: 'card', key: c.key, kind: c.kind });
  for (const m of matters(s)) if (m.dueNow) out.push({ why: 'matter', key: m.key, kind: m.kind });
  for (const w of ws) {
    if (w.length <= 1) out.push({ why: 'war', key: w.key, foe: w.foe.name });
    for (const p of w.threatened) out.push({ why: 'land', key: w.key, id: p.id, name: p.name, held: p.held });
  }
  return out;
}

/** What the house wants a look at, shown at the top of the court (the author, 2026-12-06: "It
 *  was often surprising when a ruler died, cause I don't go to the family page much", and "I
 *  often forget about developing kids"). Each item names who and why; the family page acts. */
export function notices(s) {
  const me = s.realms[s.player];
  if (!me?.alive) return [];
  const ru = me.ruler, out = [], dies = annual(ru.age);
  // A ruler or a son held prisoner (captive.js).
  if (ru.held) out.push({ kind: 'held', name: ru.name || null, ruler: true, ...heldView(s, ru.held) });
  for (const k of ru.kids) if (k.held) out.push({ kind: 'held', name: k.name || null, ruler: false, ...heldView(s, k.held) });
  if (ru.dying || dies >= D.notice.oldRisk) out.push({ kind: 'old', name: ru.name || null, age: Math.floor(ru.age), dies: Math.round(100 * dies), ill: !!ru.dying });
  const { heir, regent, auth, risk } = crownNow(s, me);
  if (!heir && !(me.kin > 0)) out.push({ kind: 'no heir' });
  else if (heir && !adult(heir.age)) out.push({ kind: 'child heir', name: heir.name || null, age: Math.floor(heir.age), regent: !!regent, years: Math.ceil(D.adult - heir.age) });
  if (risk && Math.round(risk.lost) >= 1) out.push({ kind: 'crown', lost: Math.round(risk.lost), auth: Math.round(auth) });
  const untaught = ru.kids.map((k, i) => ({ k, i })).filter(({ k, i }) => k.age >= D.notice.tutorFrom && !k.tutor && !actBar(s, me, i, 'tutor', 'dip'));
  // An empty council seat does nothing (the author, 2026-12-08: "There should be a notification
  // to replace it"): which seats, and how many wait for each.
  const empty = Object.entries(me.council || {}).filter(([, p]) => !p).map(([seat]) => ({ seat, waiting: (me.pool || []).filter((p) => p.seat === seat).length }));
  if (empty.length) out.push({ kind: 'seat', seats: empty });
  if (untaught.length) out.push({ kind: 'tutor', kids: untaught.map(({ k, i }) => ({ i, name: k.name || null, age: Math.floor(k.age) })) });
  return out;
}

/** The player's matters in the tray, with the names the screen needs and when each is decided
 *  (`due`: on that turn an unanswered matter takes its last answer). */
export function matters(s) {
  const ORDER = { temple: 'the Temple', hospital: 'the Hospital' };
  return (s.matters?.[s.player] || []).map((m) => ({
    ...m, waiting: m.t < s.t, dueNow: (m.due ?? s.t) <= s.t, dueWhen: when(m.due ?? s.t),
    name: !m.at ? null : m.kind === 'rumours' ? m.at : s.prov[m.at] ? placeName(m.at) : s.realms[m.at] ? realmName(s, m.at) : ORDER[m.at] || m.at,
    last: m.answers[m.answers.length - 1].id,
    ...(m.facts?.land ? { landName: placeName(m.facts.land) } : {}),
    ...(m.facts?.claimOn && s.realms[m.facts.claimOn] ? { claimName: realmName(s, m.facts.claimOn) } : {}),
    ...(m.facts?.since != null ? { sinceYear: when(m.facts.since).year } : {}),   // a thread's first beat (FRAME-story layer 2)
    who: m.kind !== 'rumours' && s.realms[m.at] && m.at !== s.player ? whoOf(s, m.at) : null,   // who sits for it (FRAME-phase3 F)
  }));
}

/** The diplomacy screen (the author, 2026-12-02: "Alliances and pacts"): every house within an
 *  alliance's reach, what it thinks of you and why, the ties, truces, wars and pacts between you,
 *  and what each pact would cost to ask for and how likely it is. */
export function diplomacy(s) {
  const me = s.realms[s.player];
  const yr = (t) => year(t);
  const odds = (c) => (c >= 0.75 ? 'likely' : c >= 0.5 ? 'an even chance' : c >= 0.25 ? 'unlikely' : 'a slim chance');
  // A pact is taken by what they think of you, without dice (deals.js): the sheet says so, or
  // how much gold would make it.
  const offer = (x, kind) => { const why = cannotPact(s, me, x, kind); const v = why ? null : appraise(s, me, x, { items: [{ kind: 'pact', pact: kind }] }, false);
    return { ok: !why, why: why || '', odds: v?.ok ? 'they would accept' : v ? `they want about ${Math.ceil(v.short / 5) * 5} gold more` : '' }; };
  const list = pactable(s, me).map((x) => {
    const a = attitude(s, x, me);
    const pacts = pactsOf(s, me.id).filter((p) => p.a === x.id || p.b === x.id).map((p) => ({ kind: p.kind, until: yr(p.until) }));
    const truce = (s.truce[[me.id, x.id].sort().join('|')] ?? -1) > s.t ? yr(s.truce[[me.id, x.id].sort().join('|')]) : null;
    return { id: x.id, name: realmName(s, x.id), power: Math.round(power(s, x) * 10) / 10, faith: x.faith, neighbour: neighbours(s, me).some((y) => y.id === x.id),
      attitude: a.score, why: a.parts, tied: tied(me, x), truce, war: s.wars.some((w) => (w.a.includes(me.id) && w.d.includes(x.id)) || (w.d.includes(me.id) && w.a.includes(x.id))),
      vassal: x.over === me.id, pacts, alliance: offer(x, 'alliance'), nap: offer(x, 'nap'), deal: dealOptions(s, me, x),
      tribute: tributesOf(s, me.id).filter((t) => t.from === x.id || t.to === x.id).map((t) => ({ theyPay: t.from === x.id, gold: t.gold, until: yr(t.until) })) };
  }).map((x) => ({ ...x, near: !!(x.neighbour || x.pacts.length || x.tied || x.war || x.vassal || x.attitude >= 20) }))
    .sort((a, b) => Number(b.near) - Number(a.near) || b.pacts.length - a.pacts.length || Number(b.neighbour) - Number(a.neighbour) || b.attitude - a.attitude || (a.id < b.id ? -1 : 1));
  const n = (k) => pactsOf(s, me.id).filter((p) => p.kind === k).length;
  return { list, reach: D.reach.envoy, alliances: n('alliance'), naps: n('nap'), maxAlliances: D.pact.maxAlliances, maxNaps: D.pact.maxNaps,
    allianceYears: D.pact.allianceTurns / 2, napYears: D.pact.napTurns / 2, breakAuth: D.pact.breakAuth, refuseAuth: D.pact.refuseAuth, broke: me.broke !== undefined && s.t - me.broke < D.pact.brokenTurns ? yr(me.broke + D.pact.brokenTurns) : null };
}

/** What each side could put into a deal with house x (deals.js), each item ready to send, with
 *  what the engine calls it. The screen picks from these and asks appraiseDeal for the reckoning. */
export function dealOptions(s, me, x) {
  const bar = dealBar(s, me, x);
  if (bar) return { bar };
  const ok = (it) => !itemBar(s, me, x, it);
  const side = (g, h) => {
    const out = [];
    const land = provsOf(s, g.id).filter((pid) => ADJ[pid].some((q) => s.prov[q]?.owner === h.id)).map((pid) => ({ kind: 'land', from: g.id, pid })).filter(ok)
      .sort((a, b) => s.prov[b.pid].dev - s.prov[a.pid].dev || (a.pid < b.pid ? -1 : 1)).slice(0, 4);
    out.push(...land);
    g.ruler.kids.forEach((k, i) => { const it = { kind: 'marry', from: g.id, i }; if (ok(it)) out.push(it); });
    const it = { kind: 'bound', from: g.id }; if (ok(it)) out.push(it);
    return out.map((it) => ({ ...it, ...dealLabel(s, it) }));
  };
  const pacts = ['alliance', 'nap'].map((pact) => ({ kind: 'pact', pact })).filter(ok);
  // Gold and tribute are amounts, set on a slider (the author, 2026-12-06: "Gold amounts should
  // be a bar starting at the minimum the deal would require to pass"): up to the treasury, and
  // tribute up to tributeMax a year, in steps of `step`.
  const st = D.deal.step, floor = (g) => Math.floor(g / st) * st;
  return { bar: null, give: side(me, x), get: side(x, me), pacts, gold: Math.floor(me.gold), theirGold: Math.floor(x.gold),
    money: { step: st, mine: floor(me.gold), theirs: floor(x.gold), tributeMax: D.deal.tributeMax, years: D.deal.tributeYears } };
}
/** The engine's words for an item's parts: the province's name and wealth, the child's name, age and sex. */
export function dealLabel(s, it) {
  if (it.kind === 'land') return { place: placeName(it.pid), dev: s.prov[it.pid].dev };
  if (it.kind === 'marry') { const k = s.realms[it.from].ruler.kids[it.i]; return k ? { child: k.name || null, age: Math.floor(k.age), sex: k.sex } : {}; }
  return {};
}
/** The reckoning of the player's draft deal, as the house asked will make it. */
export function dealView(s, deal) {
  const me = s.realms[s.player], x = s.realms[deal?.with];
  if (!x) return null;
  const v = appraise(s, me, x, deal);
  // `short`: the gold that would make it pass; `room`: the gold more they would give and still accept.
  return { ok: v.ok, bar: v.bar, short: Math.ceil(v.short / D.deal.step) * D.deal.step, room: v.ok ? Math.floor(v.balance / D.deal.step) * D.deal.step : 0, balance: v.balance, att: v.att ?? null, asks: v.asks ?? 0,
    lines: v.lines.map((l) => ({ ...l.it, ...dealLabel(s, l.it), worth: l.worth })) };
}

/** The ledger (the author, 2026-12-02: "I almost see a screen similar to HOI4 working better"):
 *  every living house side by side, on its standing, strength, wealth and court, with what it
 *  thinks of the player and its weight in the world every five years. Every number is the
 *  engine's: the screen sorts and filters, and computes nothing. */
export function ledger(s) {
  const me = s.realms[s.player];
  const inf = influence(s);
  const onLadder = new Set(Object.values(s.houses).filter((h) => h.start >= 4).map((h) => h.id));
  onLadder.add(me.house);
  const legacies = [...onLadder].map((h) => [h, legacy(s, h)]).sort((a, b) => b[1] - a[1]);
  const rung = Object.fromEntries(legacies.map(([h], i) => [h, i + 1]));
  const nb = new Set(neighbours(s, me).map((x) => x.id));
  const atWar = (id) => s.wars.filter((w) => w.a.includes(id) || w.d.includes(id)).map((w) => realmName(s, (w.a.includes(id) ? w.d : w.a)[0]));
  const known = (r) => ADVANCE_IDS.filter((id) => has(r, id)).length;
  const r1v = (x) => Math.round(x * 10) / 10;
  const rows = alive(s).map((r) => {
    const v = parts(s, r, true, inf), held = provsOf(s, r.id);
    const h = s.houses[r.house];
    const heir = heirOf(r);
    return {
      id: r.id, name: realmName(s, r.id), you: r.id === me.id, faith: r.faith, neighbour: nb.has(r.id), ladder: onLadder.has(r.house),
      over: r.over ? realmName(s, r.over) : null, bound: boundTo(s, r.id).length,
      standing: { rung: rung[r.house] ?? null, legacy: onLadder.has(r.house) ? Math.round(100 * legacy(s, r.house)) / 100 : null, weight: r1v(v[0] + v[1] + v[2]), held: r1v(v[0]), boundW: r1v(v[1]), sway: r1v(v[2]), provinces: held.length, trend: [...(h?.hist || []), r1v(v[0] + v[1] + v[2])] },
      strength: { men: r1v(r.men || 0), maa: r1v(maaMen(r)), power: r1v(power(s, r)), wars: atWar(r.id), armies: (s.armies || []).filter((a) => a.owner === r.id).length },
      wealth: { wealth: held.reduce((a, p) => a + s.prov[p].dev, 0), income: Math.round(income(s, r)), gold: Math.round(r.gold), posts: (r.posts || []).length, advances: known(r), buildings: held.reduce((a, p) => a + (s.prov[p].bld || []).length, 0) },
      court: { ruler: r.ruler.name || null, age: Math.floor(r.ruler.age), mar: r.ruler.mar, stw: r.ruler.stw, dip: r.ruler.dip, authority: Math.round(authOf(s, r)), heir: heir ? Math.floor(heir.age) : null,
        thinks: r.id === me.id ? null : Math.round(attitude(s, r, me).score) },
    };
  });
  return { rows, of: legacies.length, winRung: Math.ceil(legacies.length * D.ladderTop), winLegacy: D.winFloor, every: D.ledgerEvery / 2, since: ERA.start };
}

/** The chronicle (DESIGN §5): each reign of the player's house, dated, with the land it held and
 *  bound as the ruler died (the present reign: as it stands), and the events of the reign that
 *  shaped the realm. The words are the report's own (ui/text.js say). */
const CHRONICLE = new Set(['war', 'peace', 'annex', 'bound', 'unites', 'outremer', 'granted', 'marriage', 'holy elected', 'fief', 'succession', 'rebelled', 'inherits', 'broke free', 'ransomed', 'tribute', 'integrate', 'release', 'converted', 'betrayed', 'attacked', 'joined', 'pact', 'pact ended']);
/** A reign's epithet (FRAME-story layer 3: "the reign as a chapter"), earned from its record:
 *  the first that fits, in this order, or none. The thresholds are judgement, set so most ended
 *  reigns earn one (measured over 40 runs when built, 2026-12-18). A reign still running has none. */
export const EPITHETS = [
  ['the Prisoner', (x) => x.setAside],
  ['the Captive', (x) => x.captive],
  ['the Conqueror', (x) => x.land - x.landFrom >= 3],
  ['the Unlucky', (x) => x.landFrom - x.land >= 2],
  ['the Bold', (x) => x.fell],
  ['the Brief', (x) => x.years < 3],
  ['the Builder', (x) => x.built >= 6],
  ['the Victorious', (x) => x.won >= 2 && x.won > x.lost],
  ['the Peaceful', (x) => x.won + x.lost === 0 && x.years >= 12],
  ['the Old', (x) => x.age >= 65],
  ['the Steadfast', (x) => x.years >= 25],
];
export const epithetOf = (x) => (x.now ? null : EPITHETS.find(([, f]) => f(x))?.[0] ?? null);
export function chronicle(s) {
  const me = s.realms[s.player];
  const reigns = (s.dynasty || []).map((d) => ({ name: d.name || 'unnamed', from: d.from, to: d.to, age: d.age, fell: d.fell, setAside: !!d.setAside, captive: !!d.captive, held: d.held || null, bound: d.bound || [] }));
  if (me.alive) reigns.push({ name: me.ruler.name || 'the ruler', from: me.ruler.from ?? (reigns.at(-1)?.to ?? 0), to: null, age: Math.floor(me.ruler.age), now: true, held: provsOf(s, me.id), bound: boundTo(s, me.id).flatMap((b) => provsOf(s, b.id)) });
  const events = s.log.filter((e) => CHRONICLE.has(e.kind) && (!e.news || e.mine));
  const first = Object.values(s.stats?.startOwner ? Object.entries(s.stats.startOwner).filter(([, o]) => o === s.player) : []).length;
  return reigns.map((r, i) => {
    const end = r.to ?? s.t + 1, start = i === 0 ? 0 : r.from;
    const mine = s.log.filter((e) => e.t >= start && e.t < end);
    const record = { years: Math.floor((end - start) / 2), landFrom: i === 0 ? first : reigns[i - 1].held?.length ?? 0, land: r.held ? r.held.length : 0,
      won: mine.filter((e) => e.kind === 'peace' && e.outcome === 'won').length, lost: mine.filter((e) => e.kind === 'peace' && e.outcome === 'lost').length,
      built: mine.filter((e) => e.kind === 'built' || e.kind === 'grew').length };
    return { name: r.name, start: r.from, from: year(r.from), to: r.to === null ? null : year(r.to), age: r.age, fell: r.fell, setAside: !!r.setAside, captive: !!r.captive, now: !!r.now, held: r.held, bound: r.bound,
      land: r.held ? r.held.length : null, record, epithet: epithetOf({ ...r, ...record }), events: events.filter((e) => e.t >= start && e.t < end).map((e) => ({ ...e, year: year(e.t) })) };
  }).reverse();
}

/** The cards waiting on the player (cards.js), with what each answer costs and gives. */
export function cards(s) {
  const me = s.realms[s.player];
  const atWarNow = s.wars.some((w) => w.a.includes(me.id) || w.d.includes(me.id));
  // What the realm carries when a call comes (FRAME-pace): its wars, its grip and weariness, the
  // odds of the side it is asked to join with and without it, and why it may refuse for nothing.
  const carryOf = (c, side) => {
    const w = s.wars.find((v) => warKey(v) === c.war), ex = excuse(s, me);
    const other = side === 'a' ? 'd' : 'a';
    const odds = (o) => Math.round(10 * o[side] / Math.max(1e-9, o[other])) / 10;
    return {
      wars: s.wars.filter((v) => v.a.includes(me.id) || v.d.includes(me.id)).map((v) => realmName(s, v.a.includes(me.id) ? v.d[0] : v.a[0])),
      grip: Math.round(margin(s, me) * 10) / 10, weary: Math.round(100 * (me.weary || 0)),
      odds: w ? { without: odds(sidesWith(s, w, null, side)), with: odds(sidesWith(s, w, me, side)) } : null,
      excused: !ex ? '' : ex.why === 'war' ? `you are at war with ${realmName(s, ex.foe)}` : `your reign began in ${year(ex.since)}`,
    };
  };
  return (s.cards || []).map((c) => {
    if (c.kind === 'terms') {
      // The war's score buys the terms (war.js peaceOffer): each province's price, and what they
      // would give for any demand (counter) is asked of the engine by the screen (game.js counter).
      const L = s.realms[c.foe];
      const pct = (x) => Math.round(100 * x);
      return { key: c.key, who: whoOf(s, c.foe), kind: 'terms', foe: realmName(s, c.foe), max: c.max, score: pct(c.lead), haggle: c.haggle !== false,
        land: c.land.map((l) => ({ id: l.id, name: placeName(l.id), wealth: s.prov[l.id].dev, state: l.state, siege: l.siege, price: pct(l.price), chosen: c.best.includes(l.id), cost: r1(cost(s, me, l.id)) })),
        answers: [
          { id: 'annex', ok: c.land.length > 0, why: c.land.length ? '' : 'none of their land is within reach', auth: D.annexAuth, warier: true },
          { id: 'bind', ok: c.bind !== null && c.bind <= c.lead + 1e-9, why: c.bind === null ? 'only a small, much weaker realm can be bound' : `the war's score is ${pct(c.lead)}; binding them costs ${pct(c.bind)}`, warier: true },
          { id: 'tribute', ok: c.tribute > 0, why: c.tribute > 0 ? '' : 'their treasury is empty', gold: c.tribute },
          { id: 'fight', ok: !!c.fight, why: c.fight ? '' : 'the war cannot go on: its time is up, or a capital has fallen', note: c.fight ? `they will sue again when you lead by ${pct(D.peace.again)} more` : '' },
        ] };
    }
    if (c.kind === 'vote') {
      // A holy war's election (holywar.js holyCall): each candidate, what it would strike, and the
      // votes already cast, weighed by each voter's influence.
      const el = s.elections?.[c.faith];
      if (!el) return { key: c.key, kind: 'vote', faith: c.faith, cands: [], answers: [{ id: 'none', ok: false, why: 'the election is over' }] };
      const cast = {};
      for (const v of el.voters) { const to = el.votes[v.id]; if (to) cast[to] = (cast[to] || 0) + v.weight; }
      const total = el.voters.reduce((a, v) => a + v.weight, 0) || 1;
      const cands = el.cands.map((x) => ({ id: x.id, name: realmName(s, x.id), you: x.id === me.id, influence: Math.round(x.weight), martial: s.realms[x.id]?.ruler.mar ?? 0,
        relations: x.id === me.id ? null : Math.round(attitude(s, me, s.realms[x.id]).score), on: placeName(x.target), votes: Math.round(100 * (cast[x.id] || 0) / total) }));
      return { key: c.key, kind: 'vote', faith: c.faith, preacher: realmName(s, el.preacher), mine: Math.round(100 * (el.voters.find((v) => v.id === me.id)?.weight || 0) / total), voters: el.voters.map((v) => realmName(s, v.id)), cands,
        answers: cands.map((x) => ({ id: x.id, ok: !!s.realms[x.id]?.alive, why: 'that house is gone', cand: x })) };
    }
    if (c.kind === 'counter') {
      // A beaten rival's counter-offer (war.js resolveCounter): gold for some of the land asked.
      return { key: c.key, who: whoOf(s, c.foe), kind: 'counter', foe: realmName(s, c.foe), gold: c.gold,
        land: c.take.map((id) => ({ id, name: placeName(id), wealth: s.prov[id].dev, offered: c.offer.find((x) => x.id === id)?.gold ?? null })),
        answers: [
          { id: 'land', ok: true, note: 'you take all the land you asked for' },
          { id: 'gold', ok: true, note: `you take ${c.gold} gold for ${c.offer.map((x) => placeName(x.id)).join(' and ')}${c.take.length > c.offer.length ? '; the rest of the land is yours' : ', and no land'}` },
        ] };
    }
    if (c.kind === 'haggle') {
      // A beaten realm strong enough to bargain (war.js resolveHaggle): what it offers for the land asked.
      const names = (ids) => ids.map(placeName);
      return { key: c.key, who: whoOf(s, c.foe), kind: 'haggle', foe: realmName(s, c.foe), asked: names(c.asked), given: names(c.given), tribute: c.tribute,
        score: Math.round(100 * c.lead), price: Math.round(100 * c.price),
        answers: [
          { id: 'accept', ok: true, note: c.given.length ? `you take ${names(c.given).join(' and ')}` : 'you take tribute', gold: c.given.length ? 0 : c.tribute },
          { id: 'fight', ok: !!c.fight, why: 'the war cannot go on: its time is up', note: `they will sue again when you lead by ${Math.round(100 * D.peace.again)} more` },
        ] };
    }
    if (c.kind === 'demand') {
      // A lost war (war.js resolveDemand): what the winner asks, and what each province costs to keep.
      const pct = (x) => Math.round(100 * x);
      return { key: c.key, who: whoOf(s, c.foe), kind: 'demand', foe: realmName(s, c.foe), terms: c.terms, score: pct(c.lead), gold: Math.floor(me.gold), tribute: Math.round(Math.min(me.gold, c.tribute)),
        land: c.ransom.map((x) => ({ id: x.id, name: placeName(x.id), wealth: s.prov[x.id].dev, gold: x.gold, afford: me.gold >= x.gold })),
        answers: [
          { id: 'accept', ok: true, note: c.terms === 'annex' ? 'you give them the land they ask for' : 'you pay them the tribute' },
          { id: 'ransom', ok: c.ransom.some((x) => me.gold >= x.gold), why: c.ransom.length ? 'your treasury cannot keep any of it' : 'they ask gold, not land', note: 'you keep what you pay for; the rest is given' },
          { id: 'fight', ok: !!c.fight, why: c.fight ? '' : 'the war cannot go on: its time is up, a capital has fallen, or you sued', note: c.fight ? `they will ask again when they lead by ${pct(D.peace.again)} more` : '' },
        ] };
    }
    if (c.kind === 'crown') {
      // The ruler is dead (authority.js landShock): each road's price, from the same rules.
      const shock = c.shock, open = (pid) => pid !== me.capital && !s.prov[pid].occ;
      const risk = riskWith(s, me, () => shock);
      const at = provsOf(s, me.id).filter((pid) => open(pid) && s.prov[pid].loy - shock < D.revoltBelow).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1));
      let gold = me.gold, paid = 0, n = 0;
      for (const pid of at) { const price = D.crown.oath * s.prov[pid].dev; if (gold >= price) { gold -= price; paid += price; n++; } }
      const go = at.filter((pid) => riseChance(s.prov[pid].loy - shock) > D.crown.kinFrom);
      const war = s.wars.some((w) => w.a.includes(me.id) || w.d.includes(me.id));
      return { key: c.key, kind: 'crown', name: me.ruler.name, age: Math.floor(me.ruler.age), regent: !!me.regent, kinsman: c.kin, usurp: !!c.usurp, split: splitOf(c),
        auth: Math.round(me.auth), load: Math.round(load(s, me)), shock: Math.round(shock), gold: Math.floor(me.gold), kin: me.kin,
        rise: r1(risk.rise), lost: r1(risk.lost),
        provinces: risk.provinces.sort((a, b) => b.chance - a.chance).map((p) => ({ name: placeName(p.id), chance: Math.round(100 * p.chance) })),
        answers: [
          { id: 'oaths', ok: n > 0, why: at.length ? 'the treasury cannot pay for one oath' : 'no province is near rising', gold: -paid,
            note: `${D.crown.oath} gold a level of wealth: the shock is halved in ${n} of the ${at.length} ${at.length === 1 ? 'province' : 'provinces'} near rising` },
          { id: 'kin', ok: me.kin > 0 && go.length > 0, why: !(me.kin > 0) ? 'no kinsman lives to take them' : 'no province is more likely than not to rise',
            note: `${go.map(placeName).join(', ')} ${go.length === 1 ? 'goes' : 'go'} to a kinsman, bound to you at loyalty ${D.crown.kinLoy}` },
          { id: 'ride', ok: true, note: `${full(handOf(s, me, true))} men of your army, all of it, meet any rising (${full(handOf(s, me))} otherwise); each put down gives ${D.crown.rideAuth} authority${war ? '; if any rise, your armies stand still this half-year' : ''}` },
        ] };
    }
    if (c.kind === 'reign') {
      // A quiet succession's boon (authority.js crownBoon): what each would give, from the same rules.
      const low = provsOf(s, me.id).filter((pid) => pid !== me.capital && s.prov[pid].loy < D.revoltBelow + D.reign.charters).length;
      return { key: c.key, kind: 'reign', name: me.ruler.name, age: Math.floor(me.ruler.age), regent: !!me.regent, split: splitOf(c),
        auth: Math.round(me.auth), load: Math.round(load(s, me)), gold: Math.floor(me.gold),
        answers: [
          { id: 'feast', ok: true, auth: D.reign.feast },
          { id: 'charters', ok: true, note: `loyalty +${D.reign.charters} in all ${provsOf(s, me.id).length} of your provinces${low ? `; ${low} ${low === 1 ? 'is' : 'are'} near the line where provinces rise` : ''}` },
          { id: 'hoard', ok: true, gold: Math.round(D.reign.hoard * landIncome(s, me)) },
        ] };
    }
    if (c.kind === 'revolt') {
      // Provinces in revolt (authority.js meet): the rebels, the army against them, the price of treating.
      const list = c.list.filter((x) => s.prov[x.pid].owner === me.id);
      const price = list.reduce((a, x) => a + D.crown.treat * s.prov[x.pid].dev, 0);
      const cheapest = Math.min(...list.map((x) => D.crown.treat * s.prov[x.pid].dev));
      return { key: c.key, kind: 'revolt', army: r1(handOf(s, me)), gold: Math.floor(me.gold),
        rising: list.map((x) => ({ name: placeName(x.pid), rebels: r1(x.rebels), wealth: s.prov[x.pid].dev, price: D.crown.treat * s.prov[x.pid].dev })),
        answers: [
          { id: 'down', ok: true, note: `your army meets them in turn, needing ${D.suppressRatio} times the rebels; each put down costs 1 authority and some men, and one it cannot meet breaks away` },
          { id: 'treat', ok: list.length > 0 && me.gold >= cheapest, why: 'the treasury cannot pay for one', gold: -Math.min(price, Math.floor(me.gold)), auth: -D.crown.treatAuth,
            note: `${D.crown.treat} gold a level of wealth, ${price} for all; loyalty +${D.crown.treatLoy} where paid, and the army meets the rest` },
          { id: 'release', ok: list.length > 0, why: 'none is still yours', note: `each leaves as a realm bound to you, loyalty ${D.crown.releaseLoy}` },
        ] };
    }
    if (c.kind === 'call') {
      const shame = Math.round(c.zeal * D.refuseShame);
      return { key: c.key, who: whoOf(s, c.caller), kind: 'call', faith: c.faith, on: placeName(c.on), caller: realmName(s, c.caller), foe: realmName(s, c.foe),
        answers: [
          { id: 'half', ok: !atWarNow, why: atWarNow ? 'at war already: you can send a tenth at most' : '', auth: D.answerHalf, gold: -D.roadGold, share: 50 },
          { id: 'tenth', ok: true, auth: D.answerTenth, gold: -Math.round(D.roadGold / 3), share: 10 },
          { id: 'home', ok: true, auth: D.answerHome, note: 'you declare war on your weakest neighbour of another faith; with none, it counts as refusing' },
          { id: 'refuse', ok: true, auth: -shame },
        ] };
    }
    if (c.kind === 'ally') {
      const ex = excuse(s, me);
      if (ex && !c.protector) return { key: c.key, who: whoOf(s, c.asks), kind: 'ally', asks: realmName(s, c.asks), foe: realmName(s, c.foe), liege: c.liege, carry: carryOf(c, 'd'),
        answers: [
          { id: 'join', ok: true, note: 'you join the war on their side' },
          { id: 'refuse', ok: true, auth: 0, loy: 0, note: 'it costs you nothing' },
        ], alliance: !!c.alliance, protector: false };
      return { key: c.key, who: whoOf(s, c.asks), kind: 'ally', carry: carryOf(c, 'd'), asks: realmName(s, c.asks), foe: realmName(s, c.foe), liege: c.liege,
        answers: [
          { id: 'join', ok: true, note: 'you join the war on their side' },
          c.protector ? { id: 'refuse', ok: true, auth: 0, loy: 0, note: 'it costs you nothing' }
            : { id: 'refuse', ok: true, auth: c.alliance ? -D.pact.refuseAuth : -D.refuseAlly, loy: c.liege ? -D.refuseLiegeLoy : 0, note: c.alliance ? 'your alliance ends' : c.liege ? '' : 'the marriage tie between your houses ends' },
        ], alliance: !!c.alliance, protector: !!c.protector };
    }
    if (c.kind === 'pact') {
      const x = s.realms[c.from];
      return { key: c.key, who: whoOf(s, c.from), kind: 'pact', from: realmName(s, c.from), pact: c.pact, years: (c.pact === 'alliance' ? D.pact.allianceTurns : D.pact.napTurns) / 2,
        answers: [
          { id: 'accept', ok: !!x?.alive, why: x?.alive ? '' : 'that house is gone', note: c.pact === 'alliance' ? 'each of you joins when the other is attacked' : 'no war between you while it lasts' },
          { id: 'decline', ok: true, note: 'it costs you nothing' },
        ] };
    }
    if (c.kind === 'deal') {
      // What each item is worth to you, by the reckoning a house makes (deals.js).
      const x = s.realms[c.from], v = x?.alive ? appraise(s, x, me, { items: c.items }, false) : null;
      return { key: c.key, who: whoOf(s, c.from), kind: 'deal', from: realmName(s, c.from), lines: (v?.lines || []).map((l) => ({ ...l.it, ...dealLabel(s, l.it), worth: l.worth, yours: l.it.from === me.id })),
        balance: v?.bar ? null : Math.round((v?.lines || []).reduce((a, l) => a + l.worth, 0)),
        answers: [{ id: 'accept', ok: !!v && !v.bar, why: !x?.alive ? 'that house is gone' : v?.bar || '' }, { id: 'decline', ok: true, note: 'it costs you nothing' }] };
    }
    if (c.kind === 'summons') {
      const ex = excuse(s, me);
      return { key: c.key, who: whoOf(s, c.liege), kind: 'summons', liege: realmName(s, c.liege), foe: realmName(s, c.foe), favour: Math.round(me.loy), carry: carryOf(c, 'a'),
        answers: [
          { id: 'join', ok: true, note: 'you march beside your liege; a lord who fought may be granted land' },
          ex ? { id: 'refuse', ok: true, auth: 0, loy: 0, note: 'it costs you nothing' }
            : { id: 'refuse', ok: true, auth: -2, loy: -D.refuseLiege, note: '' },
        ] };
    }
    return { key: c.key, kind: c.kind, answers: [] };
  });
}

/** The council (council.js): each seat's holder and bonus, its task and the targets it can
 *  take, the candidates waiting at court, and whether a grown heir could be seated. */
export function council(s) {
  const me = s.realms[s.player];
  if (!me?.council) return null;
  const C = D.council, above = (seat) => (me.council[seat]?.skill ?? C.empty) - 4;
  const person = (p) => p && { id: p.id, name: p.name || null, sex: p.sex, age: Math.floor(p.age), skill: p.skill, loy: Math.round(p.loy), origin: p.origin, from: p.from ? realmName(s, p.from) : null, heir: !!p.heir, rumoured: !!p.rumoured, seat: p.seat };
  const own = provsOf(s, me.id).filter((p) => !s.prov[p].occ);
  const nb = neighbours(s, me);
  const targets = {
    realm: alive(s).filter((x) => x.id !== me.id && !tied(me, x) && FAMILY[x.faith] === FAMILY[me.faith] && hops(me.capital, x.capital) <= 6).map((x) => ({ id: x.id, name: realmName(s, x.id) })),
    vassal: boundTo(s, me.id).map((x) => ({ id: x.id, name: realmName(s, x.id), loy: Math.round(x.loy) })),
    neighbour: nb.map((x) => ({ id: x.id, name: realmName(s, x.id) })),
    own: own.map((p) => ({ id: p, name: placeName(p), loy: Math.round(s.prov[p].loy), dev: s.prov[p].dev })),
    foreignFaith: own.filter((p) => s.prov[p].faith !== me.faith).map((p) => ({ id: p, name: placeName(p), eased: Math.round(s.prov[p].eased || 0) })),
  };
  const bonus = {
    chancellor: `marriages accepted ${above('chancellor') >= 0 ? '+' : ''}${Math.round(100 * C.chancellorMarry * above('chancellor'))}%`,
    marshal: `leads the army at martial ${me.council.marshal?.skill ?? D.captainMar} when the ruler does not`,
    steward: `income ${above('steward') >= 0 ? '+' : ''}${Math.round(100 * C.stewardIncome * above('steward'))}%`,
    chaplain: `authority ${above('chaplain') >= 0 ? '+' : ''}${Math.round(C.chaplainAuth * above('chaplain') * 10) / 10} a year`,
  };
  const h = heirOf(me);
  return {
    seats: SEATS.map((seat) => ({ seat, holder: person(me.council[seat]), bonus: bonus[seat], task: seatTask(s, me, seat),
      tasks: TASKS[seat].map((id) => ({ id, aim: AIM[id], targets: AIM[id] ? targets[AIM[id]] : null })) })),
    pool: (me.pool || []).map(person),
    heir: h && adult(h.age) ? { name: h.name || null, age: Math.floor(h.age), sex: h.sex, trained: h.trained || {}, seated: SEATS.find((k) => me.council[k]?.heir) || null } : null,
    numbers: { calm: C.calmLoy, claim: C.claimTurns / 2, drill: Math.round((C.drill - 1) * 100), collect: C.collectGold, collectLoy: C.collectLoy, build: Math.round((1 - C.overseen) * 100), settle: C.settleLoy, clergy: C.clergyAuth, ease: C.easeRate, court: Math.round(C.courtMarry * 100), learn: C.heirLearn, goal: C.goalLoy, orderYears: C.orderTurns / 2 },
    treachery: C.treachery,
  };
}

/** The player's three objectives (objectives.js): what each asks, whether it is met now, and
 *  whether an aim to hold something all century has already failed. */
export function objectivesView(s) {
  const me = s.realms[s.player];
  return (s.objectives?.[s.player] || []).map((o) => aimView(s, o, me));
}
/** One aim for the screen, its realm names resolved. */
export function aimView(s, o, r) {
  const text = o.realmName ? o.text.replace(o.realmName, realmName(s, o.realmName)) : o.text;
  return { id: o.id, text, why: o.why, kind: o.kind, met: r ? met(s, r, o) : false, failed: r ? !!s.objFailed?.[r.id + '|' + o.id] : false, legacy: D.objLegacy };
}

/** The army (army.js): the levy, each regiment, what can be recruited and at what price. */
export function army(s) {
  const me = s.realms[s.player];
  const A = D.army, names = troopNames(me), own = armyOf(me.culture).own;
  // The battles a type is made for: its best, and any within a quarter of it.
  const best = (t) => { if (t === 'engineers') return ['siege']; const w = Object.entries(TYPES[t].worth).sort((a, b) => b[1] - a[1]); return w.filter(([, x]) => x >= 0.75 * w[0][1]).map(([k]) => k); };
  const atWar = s.wars.some((w) => w.a.includes(me.id) || w.d.includes(me.id));
  return {
    levy: { men: r1(me.men), full: r1(manpower(s, me.id)), atWar, weary: Math.round(100 * (me.weary || 0)), wearyLoy: Math.round(D.pace.loy * (me.weary || 0)), wearyMax: Math.round(100 * D.pace.declareMax) },
    regiments: regimentsOf(me).map((m) => ({ id: m.id, type: m.type, name: names[m.type], men: Math.round(m.men * 1000), full: Math.round(A.size * 1000),
      upkeep: r1(TYPES[m.type].upkeep * (m.men / A.size) * (atWar ? A.warUpkeep : 1)), refill: m.men < A.size ? refillCost(me, m) : 0, own: own === m.type })),
    slots: slots(s, me), upkeep: r1(upkeep(s, me)),
    types: Object.keys(TYPES).map((t) => ({ id: t, name: names[t], cost: priceOf(me, t, s), upkeep: TYPES[t].upkeep, best: best(t), beatenBy: TYPES[t].beatenBy ? names[TYPES[t].beatenBy] : null,
      worth: TYPES[t].worth, own: own === t, siege: t === 'engineers' ? Math.round(A.engineer * 100) : 0, plunder: t === 'light' ? Math.round(A.lightPlunder * 100) : 0 })),
    size: Math.round(A.size * 1000), warUpkeep: A.warUpkeep,
  };
}

/** Every army on the map (armies.js), for the map and the War tab: where it stands, its men, and
 *  for the player's, its order and where it is going (an order, or its general's judgement, by
 *  the rule the rivals' armies follow), with the road there. */
export function armiesView(s) {
  const me = s.player;
  const side = (id) => s.wars.some((w) => (w.a.includes(me) && w.a.includes(id)) || (w.d.includes(me) && w.d.includes(id)));
  const foe = (id) => s.wars.some((w) => (w.a.includes(me) && w.d.includes(id)) || (w.d.includes(me) && w.a.includes(id)));
  const LEAD = ['first', 'second', 'third', 'fourth'];
  return (s.armies || []).map((a) => {
    const r = s.realms[a.owner], mine = a.owner === me;
    const out = { id: a.id, owner: a.owner, name: realmName(s, a.owner), at: a.at, atName: placeName(a.at), men: r1(armyMen(s, a)), mine, ally: !mine && side(a.owner), foe: foe(a.owner), n: a.n ?? 0, rank: a.own !== undefined ? 'contingent' : LEAD[a.n ?? 0] };
    if (a.own !== undefined) {
      // A holy war's contingent (armies.js): it marches with the host and takes no orders.
      const w = s.wars.find((x) => x.holy && warKey(x) === a.holy), host = w && hostOf(s, w);
      out.contingent = { host: w ? realmName(s, w.a[0]) : '', joined: !!host && host.at === a.at, hostAt: host ? placeName(host.at) : null, on: w?.target ? placeName(w.target) : null };
    }
    if (mine && a.own === undefined) {
      const dest = a.order?.to || (a.order?.hold ? a.at : judge(s, a));
      out.order = a.order?.to ? 'march' : a.order?.hold ? 'hold' : 'judgement';
      out.dest = dest; out.destName = placeName(dest); out.road = road(a.at, dest); out.reach = reachOf(s, a);
      out.leader = leaderOf(s, a);
      const here = s.prov[a.at], ours = here.owner === me || side(here.owner);
      // What can be done with it by hand (armies.js): go inside, split, join another that stands with it.
      out.inside = !!a.inside; out.walls = ours && !here.occ && garrisonMax(s, here) > 0 ? { ordered: !!a.order?.inside, ...holdView(s, a.at) } : null;
      out.split = { why: splitBar(s, s.realms[me], a.id), men: levyOf(s, a), least: D.armies.least, guard: a.maa > 0 };
      out.joins = s.armies.filter((b) => b !== a && b.owner === me && b.own === undefined && b.at === a.at).map((b) => ({ id: b.id, rank: LEAD[b.n ?? 0] }));
      const p = here, camp = !ours && !p.occ ? s.armies.filter((b) => b.at === a.at && (b.owner === me || side(b.owner))) : [];
      if (camp.length && p.siege > 0) out.camp = { ...siegeView(s, camp, a.at), done: Math.round(100 * p.siege) };
    }
    return out;
  });
}

// ---------------------------------------------------------------------------------------
// Research and buildings (tech.js): what the realm studies, what it knows, what it could study
// and why not; a province's slots, its buildings and what could be raised there.

const fxList = (fx) => Object.entries(fx || {}).filter(([, v]) => typeof v === 'number').map(([k, v]) => ({ k, v }));

export function research(s) {
  const me = s.realms[s.player];
  if (!me?.tech) return null;
  const pts = researchPoints(s, me);
  const all = ADVANCE_IDS.map((id) => {
    const a = ADVANCES[id], known = has(me, id);
    const why = known ? null : cannotStudy(s, me, id);
    return { id, branch: a.branch, from: a.from, fx: fxList(a.fx), known, at: known ? me.tech[id] : null, since: known ? year(me.tech[id]) : null,
      cost: known || (why && a.only && !a.only(me)) ? null : techCost(s, me, id), why, hidden: !!(a.only && !a.only(me)) || !!(a.needs && !a.needs(me)) };
  }).filter((x) => !x.hidden);
  const study = me.study ? all.find((x) => x.id === me.study) : null;
  return {
    branches: BRANCHES, points: r1(pts), rp: r1(me.rp || 0), study: me.study || null,
    turns: study?.cost ? Math.max(1, Math.ceil((study.cost - (me.rp || 0)) / Math.max(0.01, pts))) : null,
    known: all.filter((x) => x.known).length, all,
  };
}
/** A province's slots, for the province card (its own when it is the player's). */
export function slotsView(s, pid) {
  const p = s.prov[pid], me = s.realms[s.player];
  if (!p) return null;
  const out = { slots: slotsOf(s, p), built: (p.bld || []).map((id) => ({ id, fx: fxList(BUILDINGS[id].fx), realm: fxList(BUILDINGS[id].realm) })),
    raising: p.raising ? { id: p.raising.id, year: year(p.raising.done), season: p.raising.done % 2 === 0 ? 'winter' : 'summer' } : null };
  if (p.owner === me.id) {
    out.options = BUILDING_IDS.map((id) => {
      const b = BUILDINGS[id], why = cannotRaise(s, me, pid, id);
      // A building this realm could never raise here (another faith's, another land's) is not listed.
      const never = why && ((b.may && !b.may(me, p, s)) || why === 'it has one already');
      return never ? null : { id, cost: b.cost, turns: b.turns, needs: b.needs || null, fx: fxList(b.fx), realm: fxList(b.realm), ok: !why, why };
    }).filter(Boolean);
    out.grow = p.dev >= D.devMax ? null : r1(100 * D.grow.rate * (1 + realmFx(s, me, 'growth') + provFx(s, p, me, 'growth')) / (1 + D.grow.perDev * (p.dev - 1)));
  }
  return out;
}
