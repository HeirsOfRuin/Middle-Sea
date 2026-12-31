// The facade the screens, the bot and the tests use: newGame, advance, view, and the save
// contract. Everything a screen shows comes from view(); everything a player does goes in
// through advance(). test/verbs.test.js holds that a policy driving advance() ends exactly
// where the same policy driving the rules (turn.js play) ends: what is measured is what is played.
//
// The save KEY is a contract: renaming it orphans every save on every device. The payload
// carries `v`; MIGRATIONS[v] upgrades version v to v + 1; every version that ships gets a
// fixture in test/fixtures/ that must load and play on.

import { ADVANCES } from '../data/advances.js';
import { PLAYABLE, PROVINCES, REALMS, ERA, enterEra, useEra, yearOf, endYear } from '../data/era.js';
import { REALM_NAMES } from '../data/names.js';
import { DIFFICULTY } from '../data/difficulty.js';
import { HARD, HARD_N } from '../data/hard.js';
import { D } from '../data/tuning.js';
import { newGame as newWorld, step } from './turn.js';
import { policy, policyFor, DEFAULT } from './policy.js';
import { provsOf, alive, boundTo, inReach, neighbours, reachOf, tied } from './world.js';
import { km } from './geo.js';
import { streamFor } from './rng.js';
import { newRuler, clamp, isWinter } from './world.js';
import { tributesOf } from './deals.js';
import { canAttack, within } from './war.js';
import { seedTech } from './tech.js';
import { giftKid, startLaw } from './laws.js';
import { join, marchPreview, raiseArmy as callUp, split } from './armies.js';
import { canPost, influence } from './trade.js';
import { FAMILY } from '../data/faiths.js';
import { load, authOf, margin } from './authority.js';
import { buildPrice, manpower, income, power, purse } from './realm.js';
import { ladder, legacy, won, great } from './legacy.js';
import { maxPosts } from './trade.js';
import { dealView } from './views.js';
import { attention, notices, summary, chronicle, diplomacy, ledger, aimView, armiesView, army, research, cards, council, dynasty, grip, matters, objectivesView, plan, placeName, province, realmName, trade, wars } from './views.js';
import { objectiveList } from './objectives.js';
import { pactWith } from './pacts.js';
import { familyTree, recordTree } from './tree.js';
import { plagueOn, waveNow } from './plague.js';

export const SAVE_KEY = 'middlesea.save'; // never rename
export const SAVE_VERSION = 9;
export const CODE_PREFIX = 'MSEA1.';    // a save as plain base64 (still read)
export const ZCODE_PREFIX = 'MSEA2.';   // a save compressed, then base64 (2026-12-02)

/** The player's standing orders: how the engine answers for the player between decisions. */
export const STANDING = ['holyAnswer', 'terms', 'hire', 'hireKeep', 'holyCall'];
const standingOf = (parts = {}) => Object.fromEntries(STANDING.map((k) => [k, parts[k] ?? DEFAULT[k]]));

export function newGame({ seed = 1, start = 'sicily', standing = {}, founder = null, objectives = null, lord = null, tutorial = false, hard = 0, era = 'era1100' } = {}) {
  useEra(era);
  if (lord) { start = lord.kingdom; if (!founder) throw new Error('a lord is a house of your own: it needs a founder'); }
  if (founder ? !REALMS[start] : !PLAYABLE.includes(start)) throw new Error(`not a playable house: ${start}`);
  if (hard && (tutorial || lord || !D.hard[hard])) throw new Error(`no harder start here: ${start}${tutorial ? ', the tutorial' : lord ? ', a lord' : ''}`);
  const s = newWorld(seed >>> 0, { start, ...(era !== 'era1100' ? { era } : {}), ...(tutorial ? { tutorial } : {}), ...(founder ? { founder } : {}), ...(objectives ? { objectives } : {}), ...(lord ? { lord } : {}), ...(hard ? { hard, cut: hardCut(start, !!founder, hard) } : {}) });
  s.v = SAVE_VERSION;
  s.standing = standingOf(standing);
  if (tutorial) s.tutorial = true;   // the guided first winters (src/ui/guide.js)
  recordTree(s);
  return s;
}

/** The player's policy for one turn: their winter decisions, and their standing orders for
 *  everything the engine asks between decisions (a peace's terms, a call, mercenaries). */
function playerPolicy(s, decisions, cards = {}) {
  const base = policy({ ...s.standing });
  const decide = () => ({ ...(decisions || {}) });
  for (const k of ['terms', 'fightOn', 'answer', 'hire', 'hireKeep', 'holyCall', 'parts']) decide[k] = base[k];
  // A card the player answered is theirs; the screen asks for every one before the turn ends,
  // so the standing order answers only for a caller that gave none (a test, a bot).
  decide.card = (st, r, c) => cards[c.key] ?? base.card(st, r, c);
  return decide;
}

/** advance(state, { decisions, standing }) -> { state, record }. Every turn takes the player's
 *  decisions (FRAME-turn: one kind of turn). Standing orders change only when given. */
export function advance(prev, input = {}) {
  if (prev.ended) throw new Error('the era is over');
  enterEra(prev);
  const s = structuredClone(prev);
  if (input.standing) s.standing = standingOf({ ...s.standing, ...input.standing });
  const mine = playerPolicy(s, input.decisions, input.decisions?.cards || {});
  const cache = new Map();
  const policies = (r) => {
    if (r.id === s.player) return mine;
    if (!cache.has(r.temper)) cache.set(r.temper, policyFor(r.temper));
    return cache.get(r.temper);
  };
  s.termsOf = (W, L, taken) => (policies(W).terms ? policies(W).terms(s, W, L, taken) : 'annex');
  s.fightOnOf = (W, L, offer, w) => !!policies(W).fightOn?.(s, W, L, offer, w);
  s.yieldOf = (L, W, c, w) => (policies(L).yield ? policies(L).yield(s, L, W, c, w) : 'accept');
  s.counterOf = (W, L, ids) => (policies(W).counter ? policies(W).counter(s, W, L, ids) : 'land');
  const from = s.log.length;
  step(s, policies);
  delete s.termsOf; delete s.fightOnOf; delete s.yieldOf; delete s.counterOf;
  recordTree(s);   // the family tree, written once the turn is over; no rule reads it
  return { state: s, record: { t: prev.t, events: s.log.slice(from) } };
}

const year = (t) => yearOf(t);
const season = (t) => (t % 2 === 0 ? 'winter' : 'summer');

/** Everything a screen shows, computed by the engine. The screens compute nothing. */
export function view(s) {
  enterEra(s);
  const me = s.realms[s.player];
  const lad = ladder(s);
  const out = {
    t: s.t, year: year(s.t), season: season(s.t), turns: D.turns, era: { id: ERA.id, name: ERA.name, start: ERA.start, end: endYear() },
    house: s.player, ended: s.ended, hard: s.opts.hard || 0,
    standing: { ...s.standing },
    zeal: { ...s.zeal },
    // The Pestilence (1347): the wave abroad, if any, and which provinces it holds or has scarred.
    plague: plagueOn(s) ? plagueView(s) : null,
    // The year each faith may next call a holy war (D.holyRest after its last call); null when it may now.
    zealRest: Object.fromEntries(Object.keys(s.zeal).map((f) => { const t = (s.holyLast?.[f] ?? -Infinity) + D.holyRest; return [f, t > s.t ? year(t) : null]; })),
    legacy: lad.mine, rung: lad.rank, of: lad.of,
    winNeeds: { legacy: D.winFloor, rung: Math.ceil(lad.of * D.ladderTop) },
    won: s.ended ? won(s) : null, great: s.ended ? great(s) : null,
  };
  // The end screen's numbers, and the chronicle and ledger, are read after a fall too.
  if (s.ended) { out.summary = summary(s); out.chronicle = chronicle(s); out.ledger = ledger(s); }
  out.tree = familyTree(s, realmName, Object.fromEntries(chronicle(s).map((r) => [r.start, r.epithet])));
  if (!me.alive) return out;
  const provs = provsOf(s, me.id);
  out.realm = {
    id: me.id, faith: me.faith, culture: me.culture, capital: me.capital,
    provinces: provs.length, gold: Math.round(me.gold), men: Math.round(me.men * 10) / 10,
    levy: Math.round(manpower(s, me.id) * 10) / 10, income: Math.round(income(s, me) * 10) / 10,
    // The half-year's purse before spending (realm.js purse); deals' tribute is paid in summer.
    purse: (() => { const P = purse(s, me, isWinter(s) ? [] : tributesOf(s, me.id).map((x) => [x.from === me.id ? `tribute to ${realmName(s, x.to)}` : `tribute from ${realmName(s, x.from)}`, x.from === me.id ? -x.gold : x.gold]));
      return { net: Math.round(P.net), lines: P.lines.map(([what, g]) => ({ what, gold: Math.round(g * 10) / 10 })) }; })(),
    power: Math.round(power(s, me) * 10) / 10,
    authority: Math.round(authOf(s, me) * 10) / 10, load: Math.round(load(s, me) * 10) / 10,
    margin: Math.round(margin(s, me) * 10) / 10,
    ruler: { ...me.ruler, kids: me.ruler.kids.map((k) => ({ ...k })) }, kin: me.kin,
    vassals: boundTo(s, me.id).map((b) => ({ id: b.id, loy: Math.round(b.loy) })),
    posts: [...(me.posts || [])], maxPosts: maxPosts(s, me), patronOf: me.patronOf || null,
    neighbours: neighbours(s, me).map((x) => ({ id: x.id, faith: x.faith, power: Math.round(power(s, x) * 10) / 10 })),
  };
  out.realm.name = realmName(s, me.id);
  // A lord's liege (FRAME-newhouse A): who, the favour, and whether a rising could be declared.
  if (me.over && s.realms[me.over]?.alive) {
    const L = s.realms[me.over];
    out.liege = { id: L.id, name: realmName(s, L.id), favour: Math.round(me.loy), power: Math.round(power(s, L) * 10) / 10, mine: Math.round(power(s, me) * 10) / 10,
      grip: Math.round(margin(s, L) * 10) / 10, tribute: 20, rise: (me.rest ?? -1) > s.t ? `your realm is worn from its last war until ${year(me.rest)}` : s.wars.some((w) => w.a[0] === me.id) ? 'you are already waging a war' : null };
  }
  out.wars = wars(s);
  out.dynasty = dynasty(s);
  out.trade = trade(s);
  out.diplomacy = diplomacy(s);
  out.ledger = ledger(s);
  out.chronicle = chronicle(s);
  out.matters = matters(s);
  out.cards = cards(s);
  out.attention = attention(s, out.wars);
  out.notices = notices(s);
  out.council = council(s);
  out.objectives = objectivesView(s);
  out.army = army(s);
  out.armies = armiesView(s);
  // The free companies (late.js): where each stands, its men, and whether it loots your land.
  out.companies = (s.companies || []).map((c) => ({ id: c.id, at: c.at, men: Math.round(10 * c.men) / 10, mine: s.prov[c.at]?.owner === s.player, until: yearOf(c.until) }));
  out.research = research(s);
  out.names = Object.fromEntries(Object.values(s.realms).map((r) => [r.id, realmName(s, r.id)]));
  out.options = options(s, me);
  // The orders of Christendom, for the court's patronage card.
  out.orders = s.orders.map((o) => ({ id: o.id, men: Math.round(o.men * 10) / 10, patrons: o.patrons.map((id) => realmName(s, id)), mine: me.patronOf === o.id }));
  out.lens = lens(s);
  return out;
}

/** What the map's modes draw beyond who holds what (DESIGN §3, the map): for each swayed
 *  province the realms that sway it, largest share first, in whole percent (Influence); and
 *  each holy war under way, its faith, its goal and its leader, and the zeal a call needs (Zeal);
 *  the loyalty under which a vassal will not march with its liege (Bound). */
function lens(s) {
  const sway = {};
  for (const [id, list] of influence(s)) for (const [pid, f] of list) (sway[pid] ||= []).push([id, Math.round(100 * f)]);
  for (const pid in sway) sway[pid] = sway[pid].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 3);
  const holy = s.wars.filter((w) => w.holy).map((w) => ({ faith: w.holy, target: w.target, leader: w.a[0] }));
  const me = s.realms[s.player];
  const reach = me?.alive ? { envoy: [...reachOf(s, me, 'envoy')], war: [...reachOf(s, me, 'war')], envoyHops: D.reach.envoy, warHops: D.reach.war } : null;
  return { sway, holy, call: D.zealCall, loyal: D.boundDefend, reach };
}

/** The turn's choices, each with its price and, when it cannot be taken, why (rule 6).
 *  The engine checks every one again when it is carried out. */
function options(s, me) {
  const own = provsOf(s, me.id).filter((p) => !s.prov[p].occ);
  const atWar = s.wars.some((w) => w.a.includes(me.id) || w.d.includes(me.id));
  const offensive = s.wars.some((w) => w.a[0] === me.id);
  const priced = (cost, extra = {}) => ({ cost, ok: me.gold >= cost, why: me.gold >= cost ? '' : `needs ${cost} gold`, ...extra });
  return {
    tax: ['low', 'normal', 'high'].map((k) => ({ id: k, auth: D.taxAuth[k], income: D.tax[k] })),
    build: own.filter((p) => s.prov[p].dev < D.devMax).map((p) => ({ id: p, dev: s.prov[p].dev, ...priced(Math.round(buildPrice(s.prov[p].dev))) })),
    walls: own.filter((p) => s.prov[p].walls < D.wallMax).map((p) => ({ id: p, walls: s.prov[p].walls, ...priced(D.wallCost * (s.prov[p].walls + 1)) })),
    piety: { cost: D.pietyGold, auth: D.pietyAuth, ok: me.gold >= D.pietyGold },
    marry: s.t - (me.wed ?? -99) < 8 ? { why: 'a match was sought in the last four years' } : alive(s)
      .filter((x) => x.id !== me.id && !tied(me, x) && FAMILY[x.faith] === FAMILY[me.faith] && FAMILY[me.faith] !== 'pagan' && inReach(s, me, x, 'envoy'))
      .map((x) => ({ id: x.id, power: Math.round(power(s, x) * 10) / 10 })),
    post: (me.posts || []).length >= maxPosts(s, me) ? { why: `you keep ${maxPosts(s, me)} posts already` }
      : s.order.filter((p) => s.prov[p].hub && canPost(s, me, p)).map((p) => ({ id: p, holder: s.prov[p].owner, ...priced(D.postCost) })),
    war: offensive ? { why: 'you are already waging a war' } : (me.rest ?? -1) > s.t ? { why: `your realm is worn from its last war until ${year(me.rest)}` }
      : alive(s).filter((x) => x.id !== me.id && inReach(s, me, x, 'war') && canAttack(s, me, x)).map((x) => ({ id: x.id, neighbour: neighbours(s, me).includes(x), power: Math.round(power(s, x) * 10) / 10, tied: tied(me, x), cost: -D.warDeclare, pact: pactWith(s, me.id, x.id)?.kind || null })),
    warReach: D.reach.war,
    patron: me.faith !== 'latin' ? { why: 'the military orders are latin' } : me.patronOf ? { why: `you are already a patron of the ${me.patronOf}` }
      : s.orders.map((o) => ({ id: o.id, men: Math.round(o.men * 10) / 10, patrons: o.patrons.length, upkeep: D.patronUpkeep, chapter: D.chapterMen, ...priced(D.patronCost) })),
    atWar,
  };
}

/** The realms a house of your own can be founded in: every realm of 1100 bound to no one, with
 *  how it fared when measured (src/data/difficulty.js), for the creation screen. */
export function foundable() {
  return Object.entries(REALMS).map(([id, d]) => ({
    id, name: REALM_NAMES[id] || id, faith: d.faith, culture: d.culture, capital: d.capital, liege: d.over ? (REALM_NAMES[d.over] || d.over) : null,
    provinces: PROVINCES.filter((p) => p[3] === id).length, measured: DIFFICULTY[id] || null,
  })).sort((a, b) => b.provinces - a.provinces || (a.name < b.name ? -1 : 1));
}
export const FOUNDER = D.founder;

/** The aims a new game's house can choose from (FRAME-objectives), before the game begins, in the
 *  era chosen (until 2026-12-16 it built a 1100 world whatever the era: a house of 1347 was shown
 *  1100's aims, the era turned back to 1100 under the picker, and a house 1100 lacks broke it). */
export function aimsFor({ start, founder = null, lord = null, era = ERA.id }) {
  const s = newWorld(1, { start: lord ? lord.kingdom : start, ...(era !== 'era1100' ? { era } : {}), ...(founder ? { founder } : {}), ...(lord ? { lord } : {}) });
  return objectiveList(s, s.realms[s.player]).map((o) => aimView(s, o, s.realms[s.player]));
}
/** The kingdoms a lord can serve (FRAME-newhouse A): realms of three provinces or more bound to
 *  no one, with the provinces (not the capital) a lord's house can begin in. */
export function kingdoms() {
  return Object.entries(REALMS).filter(([, d]) => !d.over).map(([id, d]) => ({ id, name: REALM_NAMES[id] || id, faith: d.faith, culture: d.culture,
    provinces: PROVINCES.filter((p) => p[3] === id && p[0] !== d.capital).map((p) => ({ id: p[0], name: p[0].split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '), culture: p[5], faith: p[4] })) }))
    .filter((k) => k.provinces.length >= 1).sort((a, b) => b.provinces.length - a.provinces.length || (a.name < b.name ? -1 : 1));
}

/** The houses a new game can start as, with what the new-game screen shows. */
/** The share a harder level cuts from a house's income and levy: measured for the house where it
 *  was (src/data/hard.js; a founded throne's in src/data/difficulty.js), D.hard's otherwise. */
function hardCut(start, founded, level) {
  const m = founded ? DIFFICULTY[start]?.cut : HARD[start]?.cut;
  return m?.[level] ?? D.hard[level].cut;
}
/** The harder starts for a house of 1100, or for a founded house on a throne: each with what it
 *  cuts and how strategic play fared when measured (null where it was not). */
export function hardLevels(start, founded = false) {
  const d = DIFFICULTY[start];
  const wins = founded ? (d ? [d.win, ...(d.hard || [])] : []) : HARD[start]?.win || [];
  const n = founded ? d?.n : HARD_N;
  // The rivals' dials at each level (FRAME-levels), for the picker's working: the chance a rival
  // plays well, its edge in battle against the player and its extra income, each in %.
  return D.hard.map((h, level) => ({ level, cut: Math.round(hardCut(start, founded, level) * 100), win: wins[level] ?? null, n,
    think: Math.round(h.think * 100), edge: Math.round((h.edge - 1) * 100), income: Math.round((h.income - 1) * 100) }));
}
/** How hard a house is, read from how often the bot's best play lasts the era with it at the
 *  standard level (the author, 2026-12-17: "base the pips on survival"; the win is sized to about
 *  15% for every house, so it cannot rank them). survive: of 100 runs, as measured by the fit
 *  (src/data/hard*.js); pips: one to four lozenges, 75 and over one, 50 two, 30 three, under 30
 *  four. Null where the fit has not recorded survival (1100's houses until their next fit). */
const SURVIVE_PIPS = [75, 50, 30];
export function houseRisk(start) {
  const s = HARD[start]?.survive?.[0];
  if (s === null || s === undefined) return null;
  return { survive: Math.round(s), pips: 1 + SURVIVE_PIPS.filter((t) => s < t).length };
}
export function starts() {
  return PLAYABLE.map((id) => ({ id, name: REALM_NAMES[id] || id, capital: REALMS[id].capital, faith: REALMS[id].faith }));
}

/** MIGRATIONS[v](save) returns the save at version v + 1. Add one per version bump. */
export const MIGRATIONS = {
  // v1 to v2 (2026-12-01, FRAME-turn: one kind of turn). The player's council tasks were set and
  // stood until changed; now a task given is an order that ends at its goal, and a seat with none
  // works on its own judgement. Matters had no turn to be decided: those waiting are due now.
  1: (save) => {
    const s = structuredClone(save);
    const me = s.realms?.[s.player];
    for (const [seat, t] of Object.entries(me?.tasks || {})) if (t) me.tasks[seat] = { id: t.id, at: t.at ?? null, order: true, from: s.t, ...(s.prov[t.at] ? { dev0: s.prov[t.at].dev } : {}) };
    for (const list of Object.values(s.matters || {})) for (const m of list) { m.t ??= s.t; m.due ??= s.t; }
    s.v = 2;
    return s;
  },
  // v2 to v3 (2026-12-01, step 3: research and building slots). Every realm takes the advances
  // its faith and culture held in 1100 (src/data/advances.js) and studies nothing yet; every
  // province has empty slots.
  2: (save) => {
    const s = structuredClone(save);
    for (const r of Object.values(s.realms || {})) seedTech(r);
    for (const p of Object.values(s.prov || {})) { p.bld ||= []; p.raising ??= null; }
    s.v = 3;
    return s;
  },
  // v3 to v4 (2026-12-02, peace talks: the war's score buys the terms). A terms card waiting
  // from before named the land held and the land chosen; its war had already ended. It becomes
  // a card of the new kind whose war is over: the land held at no price, the land chosen as the
  // best, no fighting on.
  3: (save) => {
    const s = structuredClone(save);
    for (const c of s.cards || []) if (c.kind === 'terms' && !c.land) {
      c.land = (c.occ || []).map((id) => ({ id, state: 'held', siege: 0, price: 0 }));
      c.best = (c.taken || []).slice(0, c.max ?? 1);
      c.lead = 0; c.war = null; c.side = null; c.fight = false;
      delete c.occ; delete c.taken;
    }
    s.v = 4;
    return s;
  },
  // v4 to v5 (2026-12-02, trade as an investment). A post kept from before is as strong as a
  // fondaco (level 2), which sways what a post did; no realm has ships or caravans yet.
  4: (save) => {
    const s = structuredClone(save);
    for (const r of Object.values(s.realms || {})) if (r.posts?.length) { r.postLv ||= {}; for (const pid of r.posts) r.postLv[pid] ??= 2; }
    s.v = 5;
    return s;
  },
  // v5 to v6 (2026-12-02, alliances and pacts of peace): no house has a pact yet.
  5: (save) => {
    const s = structuredClone(save);
    s.pacts ||= [];
    s.v = 6;
    return s;
  },
  // v6 to v7 (2026-12-02, the holy war's host). A contingent was a share of its realm's men, an
  // army like any other; now its men leave the realm (armies.js). An army of a realm whose only
  // wars are holy wars it serves is dropped: the next muster sends a contingent in its place.
  6: (save) => {
    const s = structuredClone(save);
    const serves = (w, id) => w.holy && w.a.includes(id) && w.a[0] !== id && w.shares?.[id];
    s.armies = (s.armies || []).filter((a) => { const ws = (s.wars || []).filter((w) => w.a.includes(a.owner) || w.d.includes(a.owner)); return !ws.length || ws.some((w) => !serves(w, a.owner)); });
    s.v = 7;
    return s;
  },
  // v7 to v8 (2026-12-05, the second map: docs/FRAME-map2.md). A game begun on the old map is
  // carried onto the new one. A new province whose holder in 1100 was a realm of the old map is
  // given to whoever now holds the nearest province that realm held in 1100 (Lisbon goes with
  // Seville, Pskov with Novgorod); one whose holder is a realm new to the map goes to that
  // realm, alive, with a ruler drawn as in 1100 from a stream of its own.
  7: (save) => {
    const s = structuredClone(save);
    const rng = streamFor(s.seed, s.t, 'map2');
    const row = Object.fromEntries(PROVINCES.map((p) => [p[0], p]));
    const was = PROVINCES.filter((p) => s.prov[p[0]]);
    for (const [id, d] of Object.entries(REALMS)) {
      if (s.realms[id] || !PROVINCES.some((p) => p[3] === id && !s.prov[p[0]])) continue;
      const ruler = newRuler(rng);
      if (ruler.age >= 18 && rng.chance(0.85)) ruler.spouse = clamp(ruler.age - rng.range(0, 12), 16, 60);
      const n = ruler.spouse ? rng.range(0, 3) : 0;
      for (let i = 0; i < n; i++) ruler.kids.push({ age: rng.range(0, Math.max(0, ruler.age - 18)), sex: rng.chance(0.5) ? 'm' : 'f' });
      const r = { id, alive: true, faith: d.faith, culture: d.culture, capital: d.capital, house: id, auth: rng.range(35, 65), ruler,
        kin: rng.range(0, 2), over: d.over && s.realms[d.over]?.alive ? d.over : null, loy: 70, ties: {}, gold: 30, men: 0, tax: 'normal',
        temper: rng.weighted(D.tempers.map(([k, w]) => ({ k, weight: w }))).k, zeroAuth: 0, capLost: 0, crown: 0 };
      seedTech(r);
      s.realms[id] = r;
      s.houses ||= {}; s.houses[id] = { id, start: 0, sum: 0, end: null };
    }
    for (const [id, lat, lon, owner, faith, culture, dev, walls, ...flags] of PROVINCES) {
      if (s.prov[id]) continue;
      let holder = owner;
      if (!s.realms[owner]?.alive) holder = null;
      if (!holder || save.realms?.[owner]) {
        const near = was.filter((p) => p[3] === owner).sort((a, b) => km(row[id], a) - km(row[id], b))[0]
          || was.slice().sort((a, b) => km(row[id], a) - km(row[id], b))[0];
        holder = s.prov[near[0]].owner;
      }
      s.prov[id] = { id, owner: holder, faith, culture, dev, dev0: dev, walls, hub: flags.includes('hub'), held: s.t - D.freshTurns * 2, loy: 70, occ: null, siege: 0, bld: [], raising: null };
      if (s.stats?.startOwner) s.stats.startOwner[id] = owner;
    }
    s.order = PROVINCES.map((p) => p[0]);
    for (const r of Object.values(s.realms)) if (r.alive && !r.men && r.id !== s.player) r.men = 0.5 * manpower(s, r.id);
    s.v = 8;
    return s;
  },
  // v8 -> v9 (2026-12-05, FRAME-envoys step 1): the laws of succession. Every realm takes its
  // custom of 1100 (or, for a realm made since, its faith and culture's), and the children
  // living have their abilities rolled, each realm from its own stream.
  8: (save) => {
    const s = structuredClone(save);
    for (const r of Object.values(s.realms)) {
      r.law ??= startLaw(s, REALMS[r.id] ? r.id : null, r.faith, r.culture);
      const gift = streamFor(s.seed, s.t, 'gifts9:' + r.id);
      for (const k of r.ruler?.kids || []) if (k.mar == null) giftKid(k, gift);
    }
    s.v = 9;
    return s;
  },
};

export function migrate(save) {
  let s = save;
  if (!s || typeof s !== 'object' || !Number.isInteger(s.v)) throw new Error('not a save');
  if (s.v > SAVE_VERSION) throw new Error(`save is from a newer version (${s.v}) than this build (${SAVE_VERSION})`);
  while (s.v < SAVE_VERSION) {
    const next = MIGRATIONS[s.v];
    if (!next) throw new Error(`no migration from save version ${s.v}`);
    s = next(s);
  }
  enterEra(s);   // a loaded game plays in its own era (src/data/era.js)
  forgetOtherEra(s);
  return s;
}
/** A game of 1347 saved before the era had its own tree (2026-12-22) holds 1100's advances: they
 *  are dropped, and a realm studying one picks again. Nothing else of the save changes, and a
 *  game of 1100 never has one to drop. */
function forgetOtherEra(s) {
  for (const r of Object.values(s.realms || {})) {
    if (!r.tech) continue;
    for (const id of Object.keys(r.tech)) if (!ADVANCES[id]) delete r.tech[id];
    if (r.study && !ADVANCES[r.study]) r.study = null;
  }
}

/** The new-game screens list the houses of the era chosen on the title; choose it first. */
export const chooseEra = (id) => useEra(id);
export const eraNow = () => ({ id: ERA.id, name: ERA.name, start: ERA.start, end: endYear() });
export { yearName } from '../data/era.js';
export const serialize = (state) => JSON.stringify(state);
export const deserialize = (text) => migrate(JSON.parse(text));
/** A save as text, to move between devices. */
export function toCode(state) {
  const b64 = btoa(unescape(encodeURIComponent(serialize(state))));
  return CODE_PREFIX + b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromCode(code) {
  const text = String(code).trim();
  if (!text.startsWith(CODE_PREFIX.slice(0, -2))) throw new Error('That is not a save code for this game.');
  const body = text.slice(text.indexOf('.') + 1).replace(/-/g, '+').replace(/_/g, '/');
  return deserialize(decodeURIComponent(escape(atob(body))));
}
// The compressed save code (the author, 2026-12-02: "We need to make copying a save easier to
// handle"). A save late in a century was 350,000 characters as a plain code and was cut short in
// a chat; compressed it is about 60,000. The same text is what a save file holds.
const toB64u = (bytes) => { let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64u = (text) => { const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
/** A save as a compressed code (MSEA2). */
export async function toCodeZ(state) {
  return ZCODE_PREFIX + toB64u(await pipe(new TextEncoder().encode(serialize(state)), new CompressionStream('deflate-raw')));
}
/** A save code of either kind, or a save file's text, back into a game. */
export async function readCode(code) {
  const text = String(code).replace(/\s+/g, '');
  if (!text.startsWith(ZCODE_PREFIX)) return fromCode(text);
  let bytes;
  try { bytes = await pipe(fromB64u(text.slice(ZCODE_PREFIX.length)), new DecompressionStream('deflate-raw')); }
  catch { throw new Error('That save code is damaged or cut short. A save file is safer than a pasted code.'); }
  return deserialize(new TextDecoder().decode(bytes));
}

export { legacy, alive, plan, province, placeName, realmName, grip };
/** Armies made by hand, at once: split one, join two in the same province, or call up the men still at
 *  home (armies.js). Each gives { state, why }: the state untouched and the reason if it cannot be
 *  done. Nothing marches or fights until the turn ends, so a split costs no half-year. */
const byHand = (f) => (prev, ...args) => { enterEra(prev); const s = structuredClone(prev), why = f(s, s.realms[s.player], ...args); return why ? { state: prev, why } : { state: s, why: null }; };
export const splitArmy = byHand(split);
export const joinArmies = byHand(join);
export const raiseArmy = byHand(callUp);
/** What a march would be (armies.js marchPreview): the road, the turns, and the odds. */
export const march = (s, id, to) => marchPreview(s, id, to);
/** What the loser of a war would give for a demand on a terms card: the provinces asked for, if
 *  the war's score covers them, else the richest of them it does (war.js within). The screen
 *  asks as the player picks. */
export function counterOffer(s, key, ids) {
  const c = (s.cards || []).find((x) => x.key === key && x.kind === 'terms');
  if (!c) return null;
  const asked = c.land.filter((l) => ids.includes(l.id)).slice(0, c.max);
  const price = asked.reduce((a, l) => a + l.price, 0);
  const ok = price <= c.lead + 1e-9, weak = c.haggle === false;
  return { price: Math.round(100 * price), score: Math.round(100 * c.lead), ok, weak, given: ok || weak ? asked.map((l) => l.id) : within(s, asked, c.lead) };
}
/** One province for the map's popup, with the actions this turn offers there. */
/** The reckoning of the player's draft deal (the house sheet asks it as the deal is built). */
export const appraiseDeal = (s, deal) => dealView(s, deal);
export const provinceView = (s, pid) => province(s, pid, s.realms[s.player].alive ? options(s, s.realms[s.player]) : null);
/** The plague for the map's Plague lens: the provinces stricken now and those scarred, the wave
 *  abroad (its number and the year it began), and how many of the player's provinces it holds. */
function plagueView(s) {
  const now = [], scar = [];
  for (const p of Object.values(s.prov)) if (p.sick) { if (p.sick.until > s.t) now.push(p.id); else if (p.sick.scar > s.t) scar.push(p.id); }
  const w = waveNow(s), mine = new Set(provsOf(s, s.player));
  return { wave: w ? { n: w.n, since: year(w.t), from: placeName(w.from) } : null, stricken: now, scarred: scar, mine: now.filter((x) => mine.has(x)).length, waves: s.plague?.waves?.length || 0 };
}
