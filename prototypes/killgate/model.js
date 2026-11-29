// The kill-gate model: every realm on the map of 1100, run by the same rules for a
// hundred years in half-year turns. Numbers only; no names shown, no screens.
//
// One realm is the player's (opts.start) and runs opts.policy. Every other realm runs a
// temperament drawn from the seed through the SAME policy builder (game-building rule 7):
// the world plays by the player's rules.
//
// The core under test is authority: the ruler's standing, spent on conquest, levies and
// taxes, weighed against the holding cost of everything the realm holds, and tested at
// every succession. See docs/SPEC.md.

import { PROVINCES, SEA, REALMS, HOLY, FAMILY, D } from './data.js';
import { streamFor } from './rng.js';

// ---------------------------------------------------------------------------------------
// The map, built once (constant data, no state).
const km = (a, b) => {
  const r = Math.PI / 180, dl = (b[1] - a[1]) * r, dp = (b[2] - a[2]) * r;
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dp / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(x));
};
export const ADJ = (() => {
  const adj = Object.fromEntries(PROVINCES.map((p) => [p[0], new Set()]));
  for (const a of PROVINCES) for (const b of PROVINCES) if (a !== b && km(a, b) <= D.linkKm) adj[a[0]].add(b[0]);
  for (const [a, b] of SEA) { adj[a].add(b); adj[b].add(a); }
  const out = Object.fromEntries(Object.entries(adj).map(([k, v]) => [k, [...v].sort()]));
  const seen = new Set([PROVINCES[0][0]]), q = [PROVINCES[0][0]];
  while (q.length) for (const n of out[q.shift()]) if (!seen.has(n)) { seen.add(n); q.push(n); }
  if (seen.size !== PROVINCES.length) throw new Error('the map is not connected');
  return out;
})();
const HOPS = (() => {
  const all = {};
  for (const [id] of PROVINCES) {
    const d = { [id]: 0 }, q = [id];
    while (q.length) { const c = q.shift(); for (const n of ADJ[c]) if (d[n] === undefined) { d[n] = d[c] + 1; q.push(n); } }
    all[id] = d;
  }
  return all;
})();
export const hops = (a, b) => HOPS[a][b];

// ---------------------------------------------------------------------------------------
// Small helpers.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const annual = (age) => D.death.find(([upTo]) => age < upTo)[1];
const isWinter = (s) => s.t % 2 === 0;
export const alive = (s) => { const ix = index(s); return ix.alive || (ix.alive = Object.values(s.realms).filter((r) => r.alive)); };
// Who holds what, rebuilt only when land or allegiance changes (s.ver).
const INDEX = new WeakMap();
function index(s) {
  let ix = INDEX.get(s);
  if (!ix || ix.ver !== s.ver) {
    ix = { ver: s.ver, own: {}, load: {} };
    for (const pid of s.order) (ix.own[s.prov[pid].owner] ||= []).push(pid);
    INDEX.set(s, ix);
  }
  return ix;
}
export const provsOf = (s, id) => index(s).own[id] || [];
const bump = (s) => { s.ver++; };
function setOwner(s, pid, id) { s.prov[pid].owner = id; bump(s); }
/** Bind x to overlord o (or free it with null). Never to itself, and never in a loop:
 *  an overlord that was x's own vassal is freed first. */
function bindTo(s, x, o, loy) {
  if (o === x.id) o = null;
  if (o && s.realms[o]?.over === x.id) s.realms[o].over = null;
  x.over = o; bump(s);
  if (o) { x.since = s.t; if (loy !== undefined) x.loy = loy; }
}
export const adult = (age) => age >= D.adult;

function newRuler(rng, base) {
  const [age, mar, stw, dip] = base || [rng.range(20, 50), rng.range(2, 8), rng.range(2, 8), rng.range(2, 8)];
  return { age, mar, stw, dip, spouse: null, kids: [] };
}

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
// Derived numbers. One function each (game-building rule 1).

/** The holding cost of one province to a realm. */
export function cost(s, r, pid) {
  const p = s.prov[pid];
  const h = Math.min(D.costHopCap, hops(r.capital, pid));
  const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
  return D.costBase + D.costHop * h + (p.faith !== r.faith ? D.costFaith : 0) + (p.culture !== r.culture ? D.costCulture : 0) + D.costFresh * fresh;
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
export function boundTo(s, id) {
  const ix = index(s);
  if (!ix.bound) { ix.bound = {}; for (const x of alive(s)) if (x.over) (ix.bound[x.over] ||= []).push(x); }
  return ix.bound[id] || [];
}
export function manpower(s, id) { return provsOf(s, id).reduce((a, p) => a + s.prov[p].dev * (D.horse[s.prov[p].culture] || 1), 0) * D.menPerDev; }
export function income(s, r) {
  let g = 0;
  for (const pid of provsOf(s, r.id)) { const p = s.prov[pid]; if (p.occ) continue; g += p.dev * D.tax[r.tax] + (p.hub && !s.opts.noHubs ? D.hubGold : 0); }
  if (!s.opts.noTrade) g += D.postGold * (r.posts?.length || 0);
  return g;
}
/** How many trading posts abroad a realm can keep: its envoys and its standing. */
export const maxPosts = (s, r) => (s.opts.noTrade ? 0 : 1 + Math.floor(r.ruler.dip / D.postDip) + Math.floor(authOf(s, r) / D.postAuth));
/** Can r open a post at hub pid: someone else's hub, at peace with r, within reach of r's land. */
export function canPost(s, r, pid) {
  const p = s.prov[pid], o = s.realms[p.owner];
  if (s.opts.noTrade || !p.hub || !o || o.id === r.id || (r.posts || []).includes(pid)) return false;
  if (s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(o.id)) || (w.d.includes(r.id) && w.a.includes(o.id)))) return false;
  return provsOf(s, r.id).some((q) => hops(q, pid) <= D.postReach);
}
/** What a realm can bring to a fight: its army, and half its allies' (bound realms and its overlord). */
export function power(s, r) {
  let m = r.men + orderMen(s, r);   // the knights who would fight for it (against another faith) deter too
  for (const b of boundTo(s, r.id)) m += D.allyCommit * b.men;
  if (r.over && s.realms[r.over]?.alive) m += D.allyCommit * s.realms[r.over].men;
  return m;
}
export const tied = (a, b) => (a.ties[b.id] ?? -1) > 0;
/** Realms whose land touches this realm's. */
export function neighbours(s, r) {
  const ix = index(s); ix.nb ||= {};
  if (ix.nb[r.id]) return ix.nb[r.id];
  const out = new Set();
  for (const pid of provsOf(s, r.id)) for (const n of ADJ[pid]) { const o = s.prov[n].owner; if (o !== r.id) out.add(o); }
  return (ix.nb[r.id] = [...out].sort().map((id) => s.realms[id]).filter((x) => x && x.alive));
}
/** How strongly a realm sways each province not its own or its bound realms': a home hub's
 *  neighbours (only while it trades abroad) 2, a post's hub 2 and its neighbours 1, a married
 *  house's land on its border 1. Sources add up, and are multiplied by the realm's trade
 *  network (hubs held and posts kept: its trade goods), its ruler's skill in trade, and its
 *  relations with the province's ruler (a married house trades more freely). */
export function swayed(s, r) {
  const out = new Map();
  if (s.opts.noSway) return out;
  const mine = new Set([r.id, ...boundTo(s, r.id).map((b) => b.id)]);
  const hubs = provsOf(s, r.id).filter((p) => s.prov[p].hub).length;
  const mult = (1 + D.tradeNet * (hubs + (r.posts || []).length)) * (1 + D.tradeSkill * ((r.ruler.stw + r.ruler.dip) / 2 - 5));
  const add = (pid, k) => {
    const o = s.prov[pid].owner;
    if (!mine.has(o)) out.set(pid, (out.get(pid) || 0) + k * mult * (s.realms[o] && tied(r, s.realms[o]) ? D.tradeTie : 1));
  };
  // A home hub sways its neighbours only while the realm keeps a trading network abroad:
  // owning a port is not trading (the author: sitting idle is not a winning strategy).
  if ((r.posts || []).length) for (const pid of provsOf(s, r.id)) if (s.prov[pid].hub && !s.opts.noHubs) for (const n of ADJ[pid]) add(n, 2);
  // A trading post abroad sways its hub and the land around it.
  for (const pid of r.posts || []) { add(pid, 2); for (const n of ADJ[pid]) add(n, 1); }
  // A marriage sways the tied house's land along your border, not its whole realm.
  for (const [id, until] of Object.entries(r.ties)) if (until > 0 && s.realms[id]?.alive && !mine.has(id)) for (const pid of provsOf(s, id)) if (ADJ[pid].some((n) => s.prov[n].owner === r.id)) add(pid, 1);
  return out;
}
/** Contested influence, proportional (the author, round 3: shares "based on the percentage of
 *  your Influence against all others", not a cheap 40% for second place). Each realm's share of
 *  a province's sway is its influence to the power D.swayPow over the sum of all of them; a
 *  realm under D.swayFloor of the leader's influence takes nothing. */
export function influence(s) {
  const by = new Map();
  for (const r of alive(s)) for (const [pid, k] of swayed(s, r)) { if (!by.has(pid)) by.set(pid, []); by.get(pid).push([r.id, k]); }
  const share = new Map();   // realm id -> [[pid, share], ...]
  for (const [pid, list] of by) {
    const give = (id, f) => { if (!share.has(id)) share.set(id, []); share.get(id).push([pid, f]); };
    if (s.opts.noContest || list.length === 1) { for (const [id] of list) give(id, 1); continue; }
    const top = Math.max(...list.map((x) => x[1]));
    const in_ = list.filter((x) => x[1] >= D.swayFloor * top);
    const sum = in_.reduce((a, x) => a + x[1] ** D.swayPow, 0);
    for (const [id, k] of in_) give(id, k ** D.swayPow / sum);
  }
  return share;
}
/** The weighted value of what a house holds now: held 1, bound 1/3, swayed 1/4, each times the
 *  province's wealth in 1100. Legacy paints the map: wealth built at home raises income and
 *  levies, not Legacy (the author: sitting idle is not a winning strategy). */
export function value(s, house, withSway = true) {
  const r = alive(s).find((x) => x.house === house);
  const v = parts(s, r, withSway); return v[0] + v[1] + v[2];
}
/** [held, bound, swayed], weighted, for a living realm. */
export function parts(s, r, withSway = true, inf = null) {
  if (!r) return [0, 0, 0];
  const v = [0, 0, 0];
  for (const pid of provsOf(s, r.id)) v[0] += s.prov[pid].dev0;
  for (const b of boundTo(s, r.id)) for (const pid of provsOf(s, b.id)) v[1] += D.boundWeight * s.prov[pid].dev0;
  if (withSway) for (const [pid, f] of (inf || influence(s)).get(r.id) || []) v[2] += D.swayWeight * f * s.prov[pid].dev0;
  return v;
}
/** Legacy: the century's weighted holdings over the house's holdings in 1100. 1.0 = held still. */
export function legacy(s, house) {
  const h = s.houses[house];
  // Measured against the house's 1100 holdings or legacyBase, whichever is larger: a house of
  // one town does not double its Legacy by taking a second.
  return h && h.start > 0 ? h.sum / (Math.max(h.start, D.legacyBase) * D.turns) : 0;
}
/** The ladder: every house that started with at least 4 of value, the player's excepted. */
export function ladder(s) {
  const mine = legacy(s, s.realms[s.player].house);
  const others = Object.values(s.houses).filter((h) => h.id !== s.realms[s.player].house && h.start >= 4).map((h) => legacy(s, h.id));
  const rank = 1 + others.filter((x) => x > mine).length;
  return { mine, rank, of: others.length + 1 };
}
/** A win: the house comes through to the era's end, has grown (Legacy at least winFloor: the
 *  author, "sitting idle the whole game is not a winning strategy"), and stands in the top
 *  ladderTop of the ladder. */
export function won(s) {
  if (!s.ended || s.ended.why !== 'era') return false;
  const l = ladder(s);
  return l.mine >= D.winFloor && l.rank <= Math.ceil(l.of * D.ladderTop);
}
export function great(s) { return won(s) && ladder(s).rank <= 3; }

// ---------------------------------------------------------------------------------------
// The log and crises (the player's).
function note(s, r, kind, extra = {}) {
  if (r.id === s.player || r.house === s.realms[s.player]?.house) s.log.push({ t: s.t, kind, ...extra });
}
function crisis(s, r, kind) { if (r.id === s.player) s.stats.crises.push({ t: s.t, kind }); }
const addAuth = (r, x) => { r.auth = clamp(r.auth + x, 0, D.authMax); };

// ---------------------------------------------------------------------------------------
// Land changing hands.
function transfer(s, pid, to) {
  const p = s.prov[pid], from = s.realms[p.owner];
  zealOnLoss(s, pid, from, s.realms[to]);
  setOwner(s, pid, to); p.held = s.t; p.occ = null; p.siege = 0; p.loy = 45;
  if (from && from.alive && from.capital === pid) moveCapital(s, from);
}
/** A faith that loses land, or sees a holy place pass to another faith, burns hotter. */
function zealOnLoss(s, pid, from, to) {
  if (s.opts.noHolyWar || !from || !to) return;
  if (pid === 'jerusalem') s.stats.jerChanges++;
  if (FAMILY[from.faith] === FAMILY[to.faith]) return;
  if (s.zeal[from.faith] !== undefined) s.zeal[from.faith] = Math.min(100, s.zeal[from.faith] + D.zealProv);
  for (const f of HOLY[pid] || []) if (s.zeal[f] !== undefined && FAMILY[f] !== FAMILY[to.faith]) s.zeal[f] = Math.min(100, s.zeal[f] + (pid === 'jerusalem' ? D.zealJerusalem : D.zealHoly));
}
function moveCapital(s, r) {
  const left = provsOf(s, r.id);
  if (!left.length) return die(s, r, 'land');
  if (r.id === s.player) { r.capLost = 99; return; }
  bump(s);
  r.capital = [...left].sort((a, b) => s.prov[b].dev - s.prov[a].dev)[0];
  addAuth(r, -10);
}
const ended = (s, cause) => { s.stats.ends[cause] = (s.stats.ends[cause] || 0) + 1; };
function die(s, r, why) {
  if (!r.alive) return;
  ended(s, 'conquered');
  r.alive = false; bump(s);
  for (const b of [...boundTo(s, r.id)]) bindTo(s, b, null);
  for (const w of s.wars) { w.a = w.a.filter((x) => x !== r.id); w.d = w.d.filter((x) => x !== r.id); }
  for (const p of Object.values(s.prov)) if (p.occ === r.id) { p.occ = null; p.siege = 0; }
  s.houses[r.house].end = s.houses[r.house].end ?? s.t;
  if (r.id === s.player) s.ended = { why: why === 'land' ? 'capital' : why, t: s.t };
}
function newRealm(s, pids, rng, why) {
  const p0 = s.prov[pids[0]];
  const id = 'r' + s.next++;
  const ruler = newRuler(rng);
  ruler.mar = Math.min(10, ruler.mar + 1); ruler.dip = Math.min(10, ruler.dip + 1);   // founders are able men
  const r = { id, alive: true, faith: p0.faith, culture: p0.culture, capital: pids[0], house: id, auth: 50, ruler,
    kin: rng.range(0, 2), over: null, loy: 70, ties: {}, gold: 10, men: 0, tax: 'normal', temper: null, zeroAuth: 0, capLost: 0, crown: 0, born: why };
  r.temper = rng.weighted((s.opts.temperaments || D.tempers).map(([k, w]) => ({ k, weight: w }))).k;
  s.realms[id] = r; bump(s);
  s.houses[id] = { id, start: 0, sum: 0, end: null };
  for (const pid of pids) transfer(s, pid, id);
  for (const pid of pids) s.prov[pid].loy = 65;
  r.men = 0.5 * manpower(s, id);
  return r;
}

// ---------------------------------------------------------------------------------------
// Winter: the court. The realm's policy decides; the rules carry it out.
function winter(s, policies) {
  // Peace first, so a realm decides with the year's wars settled.
  for (const w of [...s.wars]) peaceCheck(s, w);
  const order = alive(s).map((r) => r.id);
  const rng = streamFor(s.seed, s.t, 'court');
  rng.shuffle(order);
  for (const id of order) {
    const r = s.realms[id];
    if (!r || !r.alive) continue;
    const pol = policies(r);
    const d = pol(s, r);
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
    if (d.marry) marry(s, r, s.realms[d.marry], rng);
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

// ---------------------------------------------------------------------------------------
// Holy war (docs/FRAME-holywar.md): zeal, the call, the answer, and the military orders.
const christian = (r) => FAMILY[r.faith] === 'christian';
const muslim = (r) => FAMILY[r.faith] === 'muslim';
/** Men of the military orders fighting for r against a foe of another faith: a patron's chapter,
 *  and the garrison of a latin Jerusalem. */
export function orderMen(s, r) {
  if (s.opts.noOrders || !r || r.faith !== 'latin') return 0;
  return s.orders.reduce((m, o) => m + orderMenOf(s, o, r), 0);
}
/** One order's men fighting for r: its chapter if r is a patron (at the order's present strength),
 *  and the rest of the order, in the East, if r holds Jerusalem. */
function orderMenOf(s, o, r) {
  if (s.opts.noOrders || !r || r.faith !== 'latin') return 0;
  const want = D.orderBase + D.orderZeal * s.zeal.latin + D.orderPatron * o.patrons.length;
  const chapter = D.chapterMen * Math.min(1, o.men / Math.max(0.1, want));
  return (o.patrons.includes(r.id) ? chapter : 0) + (s.prov.jerusalem.owner === r.id ? Math.max(0, o.men - chapter * o.patrons.length) : 0);
}
function holyWinter(s, policies) {
  if (s.opts.noHolyWar) return;
  // Zeal cools in peace, but grows each winter while another faith holds Jerusalem.
  const jer = s.realms[s.prov.jerusalem.owner];
  for (const f of Object.keys(s.zeal)) s.zeal[f] = Math.min(100, Math.max(0, s.zeal[f] + (jer && FAMILY[jer.faith] !== FAMILY[f] ? D.zealGrievance[f] : -D.zealCool)));
  // The orders grow with latin zeal and their patrons' gold, and wither when zeal cools.
  for (const o of s.orders) {
    o.patrons = o.patrons.filter((id) => s.realms[id]?.alive && s.realms[id].patronOf === o.id);
    const want = s.t < D.orderFrom ? 0 : D.orderBase + D.orderZeal * s.zeal.latin + D.orderPatron * o.patrons.length;
    o.men += D.orderDrift * (want - o.men);
    s.stats.orderMenMax = Math.max(s.stats.orderMenMax, o.men);
  }
  for (const faith of ['latin', 'sunni']) holyCall(s, policies, faith);
}
function holyTarget(s, caller, faith) {
  const owner = (pid) => s.realms[s.prov[pid].owner];
  const mineAdj = (pid) => ADJ[pid].some((n) => s.prov[n].owner === caller.id);
  if (faith === 'sunni') {
    // A jihad strikes the nearest Christian land; Jerusalem itself only from next door.
    if (christian(owner('jerusalem')) && ADJ.jerusalem.some((n) => s.prov[n].owner === caller.id)) return 'jerusalem';
    return s.order.filter((pid) => christian(owner(pid)) && mineAdj(pid)).sort((a, b) => s.prov[b].dev0 - s.prov[a].dev0 || (a < b ? -1 : 1))[0] || null;
  }
  if (caller.faith === 'orthodox') return s.order.filter((pid) => muslim(owner(pid)) && mineAdj(pid)).sort((a, b) => s.prov[b].dev0 - s.prov[a].dev0 || (a < b ? -1 : 1))[0] || null;
  if (!christian(owner('jerusalem'))) return 'jerusalem';
  const latinAdj = (pid) => ADJ[pid].some((n) => owner(n)?.faith === 'latin');
  // The Holy Land first: a crusade defends Outremer before it seeks land nearer home.
  const score = (pid) => s.prov[pid].dev0 + (mineAdj(pid) ? 3 : 0) + (hops(pid, 'jerusalem') <= 3 ? D.holyLandFirst : 0) - 0.2 * hops(caller.capital, pid);
  return s.order.filter((pid) => muslim(owner(pid)) && latinAdj(pid)).sort((a, b) => score(b) - score(a) || (a < b ? -1 : 1))[0] || null;
}
function holyCall(s, policies, faith) {
  if (s.zeal[faith] < D.zealCall || s.wars.some((w) => w.holy === faith)) return;
  const rng = streamFor(s.seed, s.t, 'holy:' + faith);
  const can = (r) => faith === 'sunni' ? r.faith === 'sunni' && neighbours(s, r).some(christian) : (r.faith === 'latin' || (r.faith === 'orthodox' && neighbours(s, r).some(muslim)));
  const callers = alive(s).filter((r) => can(r) && authOf(s, r) >= D.callAuth && !s.wars.some((w) => w.a[0] === r.id) && policies(r).holyCall !== false)
    .sort((a, b) => authOf(s, b) - authOf(s, a) || (a.id < b.id ? -1 : 1));
  const caller = callers[0];
  if (!caller) return;
  const target = holyTarget(s, caller, faith);
  if (!target) return;
  if (faith === 'latin') {
    // A latin call goes through Rome, and Rome must be latin to grant it.
    const rome = s.realms[s.prov.rome.owner];
    if (!rome || rome.faith !== 'latin') return;
    if (!rng.chance(D.romeGrant + (rome.id === caller.id || tied(rome, caller) ? D.romeTie : 0))) return;
  }
  const foe = s.realms[s.prov[target].owner];
  const z = s.zeal[faith];
  const w = declare(s, caller, foe, true);
  if (!w) return;
  s.zeal[faith] = Math.max(0, z - D.zealSpend);
  w.holy = faith; w.target = target; w.zeal = z; w.shares = { [caller.id]: D.commit }; w.reluctant = [];
  w.holyIdx = s.stats.holy.length;
  s.stats.holy.push({ t: s.t, faith, caller: caller.id, by: caller.faith, target, ok: null, answered: 0 });
  if (caller.id === s.player) s.stats.calledBy = (s.stats.calledBy || 0) + 1;
  note(s, caller, 'holy war', { faith, on: target });
  // The answer: every realm of the faith within reach, player and rivals alike.
  const pool = alive(s).filter((f) => f.id !== caller.id && !w.a.includes(f.id) && !w.d.includes(f.id)
    && (faith === 'sunni' ? f.faith === 'sunni' && hops(f.capital, target) <= D.jihadReach : f.faith === 'latin')
    && canAttack(s, f, foe));
  for (const f of pool) {
    let ans = policies(f).answer ? policies(f).answer(s, f, w) : 'tenth';
    // A realm already at war can send no more than a tenth.
    if (ans === 'half' && s.wars.some((v) => v.a.includes(f.id) || v.d.includes(f.id))) ans = 'tenth';
    if (f.id === s.player) { s.stats.called++; s.stats.answers[ans] = (s.stats.answers[ans] || 0) + 1; }
    if (ans === 'home') {
      // Fight your own frontier under the cross (or for the faith): it counts as answering.
      const n = neighbours(s, f).filter((x) => FAMILY[x.faith] !== FAMILY[f.faith] && x.id !== foe.id && canAttack(s, f, x)).sort((a, b) => power(s, a) - power(s, b) || (a.id < b.id ? -1 : 1))[0];
      if (n && declare(s, f, n, true)) { addAuth(f, D.answerHome); w.reluctant.push(f.id); continue; }
      ans = 'refuse';
    }
    if (ans === 'refuse') { addAuth(f, -z * D.refuseShame); w.reluctant.push(f.id); continue; }
    const share = ans === 'half' ? 0.5 : 0.1;
    w.a.push(f.id); w.shares[f.id] = share;
    addAuth(f, ans === 'half' ? D.answerHalf : D.answerTenth);
    f.gold = Math.max(0, f.gold - (ans === 'half' ? D.roadGold : D.roadGold / 3));
    if (ans === 'tenth') w.reluctant.push(f.id);
    s.stats.holy[w.holyIdx].answered++;
    if (f.id === s.player) s.stats.crusades++;
  }
}

function marry(s, r, x, rng) {
  if (!x || !x.alive || x.id === r.id || tied(r, x)) return;
  if (FAMILY[r.faith] !== FAMILY[x.faith] || FAMILY[r.faith] === 'pagan') return;
  const nTies = (z) => Object.values(z.ties).filter((u) => u > 0).length;
  if (nTies(r) >= D.maxTies || nTies(x) >= D.maxTies) return;
  if (!rng.chance(D.marryAccept)) return;
  const until = s.t + D.tieTurns;
  r.ties[x.id] = until; x.ties[r.id] = until;
  if (!r.ruler.spouse && adult(r.ruler.age)) r.ruler.spouse = clamp(r.ruler.age - rng.range(0, 10), 16, 45);
  if (power(s, x) > power(s, r)) addAuth(r, D.marryUp);
  note(s, r, 'marriage', { with: x.id });
}
function offerBond(s, r, x, rng) {
  if (!x || !x.alive || x.over || boundTo(s, x.id).length || x.id === s.player) return;
  if (!tied(r, x) || power(s, r) < 2.5 * power(s, x) || provsOf(s, x.id).length > 3) return;
  if (!rng.chance(0.3 + 0.04 * r.ruler.dip)) return;
  bindTo(s, x, r.id, 65); addAuth(r, 2);
  if (r.id === s.player) s.stats.bound++;
  note(s, r, 'bound', { who: x.id });
}
/** A beaten realm can be made to bend the knee only if it is small and much weaker. */
export function canBind(s, W, L) {
  return provsOf(s, L.id).length <= D.bindMaxProvs && power(s, L) <= D.bindRatio * power(s, W) && !boundTo(s, L.id).length;
}
function integrate(s, r, x) {
  if (!x || !x.alive || x.over !== r.id || x.loy < D.integrateLoy || x.faith !== r.faith || x.id === s.player || s.t - (x.since ?? 0) < D.integrateAfter) return;
  const pids = provsOf(s, x.id);
  addAuth(r, D.annexAuth * pids.length);
  for (const pid of pids) { setOwner(s, pid, r.id); s.prov[pid].held = s.t - D.freshTurns / 2; s.prov[pid].loy = x.loy; }
  x.alive = false; bump(s); ended(s, 'integrated'); s.houses[x.house].end = s.houses[x.house].end ?? s.t;
  for (const b of [...boundTo(s, x.id)]) bindTo(s, b, r.id);
  if (r.id === s.player) s.stats.annexed += pids.length;
  note(s, r, 'integrate', { who: x.id, n: pids.length });
}

/** May r go to war with x? */
export function canAttack(s, r, x) {
  if (!x || !x.alive || x.id === r.id) return false;
  if (r.over === x.id || x.over === r.id) return false;
  if (r.over && x.over === r.over) return false;
  if ((s.truce[[r.id, x.id].sort().join('|')] ?? -1) > s.t) return false;
  if (s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(x.id)) || (w.d.includes(r.id) && w.a.includes(x.id)))) return false;
  return true;
}
function declare(s, r, x, holy = false) {
  if (!canAttack(s, r, x)) return null;
  if (s.wars.some((w) => w.a[0] === r.id)) return null;            // one offensive war at a time
  if (!holy && (r.rest ?? -1) > s.t) return null;                   // the realm is still worn from its last war
  const w = { a: [r.id], d: [x.id], t0: s.t, score: { a: 0, d: 0 }, sanctioned: holy, quiet: 0 };
  // The defender's friends: its overlord, its bound realms, and tied houses near enough to care.
  const rng = streamFor(s.seed, s.t, 'allies:' + x.id);
  const friends = [];
  if (x.over && s.realms[x.over]?.alive && x.over !== r.id) friends.push(s.realms[x.over]);
  for (const b of boundTo(s, x.id)) if (b.id !== r.id && b.loy >= D.boundDefend && rng.chance(b.loy / 100)) friends.push(b);
  for (const [id, u] of Object.entries(x.ties)) {
    const f = s.realms[id];
    if (u > 0 && f?.alive && f.id !== r.id && !tied(f, r) && hops(f.capital, x.capital) <= 4 && rng.chance(0.5)) friends.push(f);
  }
  // A realm that has grown fast frightens its neighbours: they may stand with its victim.
  if (!s.opts.noCoalition) for (const n of neighbours(s, r)) {
    if (n.id === x.id || n.over === r.id || tied(n, r) || s.wars.some((v) => v.a.includes(n.id) || v.d.includes(n.id))) continue;
    if (rng.chance(Math.min(D.fearMax, D.fear * (r.infamy || 0)))) { friends.push(n); if (r.id === s.player) s.stats.coalitions = (s.stats.coalitions || 0) + 1; }
  }
  for (const f of friends) if (!w.d.includes(f.id) && canAttack(s, f, r)) w.d.push(f.id);
  // The attacker's bound realms follow it.
  for (const b of boundTo(s, r.id)) if (!w.d.includes(b.id) && b.id !== x.id && b.loy >= D.boundAttack && rng.chance(b.loy / 100)) w.a.push(b.id);
  s.wars.push(w);
  if (!holy) addAuth(r, D.warDeclare);
  if (r.id === s.player) s.stats.wars++;
  if (x.id === s.player || w.d.includes(s.player)) {
    if (power(s, r) >= power(s, s.realms[s.player])) crisis(s, s.realms[s.player], 'attacked by a stronger realm');
  }
  note(s, r, 'war', { on: x.id }); note(s, x, 'attacked', { by: r.id });
  return w;
}

// ---------------------------------------------------------------------------------------
// Summer: one engagement per war. The stronger side advances on a province of the other.
function summer(s, policies) {
  // Mercenaries: gold into men for a realm at war whose policy hires.
  for (const r of alive(s)) {
    if (!s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id)) || policies(r).hire === false) continue;
    const room = D.mercMax * manpower(s, r.id) - Math.max(0, r.men - manpower(s, r.id));
    const k = Math.min(room, (r.gold - (policies(r).hireKeep ?? D.mercKeep)) / D.mercCost);
    if (k > 0.5) { r.men += k; r.gold -= k * D.mercCost; if (r.id === s.player) s.stats.mercs = (s.stats.mercs || 0) + k; }
  }
  // The armed pilgrimage: a latin realm holding Jerusalem is sent men every summer.
  const jh = s.realms[s.prov.jerusalem.owner];
  if (jh && jh.faith === 'latin' && !s.opts.noOrders && !s.opts.noHolyWar) jh.men = Math.min(jh.men + D.pilgrims, manpower(s, jh.id) + D.pilgrimCap);
  for (const w of s.wars) {
    if (!w.a.length || !w.d.length) continue;
    const rng = streamFor(s.seed, s.t, 'battle:' + w.t0 + ':' + w.a[0] + ':' + w.d[0]);
    const lead = { a: s.realms[w.a[0]], d: s.realms[w.d[0]] };
    // The attacker leaves garrisons and marches; the defender fights at home with everything.
    // Every army thins with the distance from its own capital to the province fought over.
    const share = (side, i) => w.shares?.[w[side][i]] ?? (i > 0 ? D.allyCommit : side === 'a' ? D.commit : D.defCommit);
    const reach = (id, pid) => Math.max(D.reachFloor, 1 - D.reach * hops(s.realms[id].capital, pid));
    // The military orders fight only against another faith.
    const foeOf = (side) => s.realms[w[side === 'a' ? 'd' : 'a'][0]];
    const knights = (side) => (foeOf(side) && FAMILY[foeOf(side).faith] !== 'christian' ? w[side].reduce((m, id) => m + orderMen(s, s.realms[id]), 0) : 0);
    // A contingent sent to a holy war elsewhere is not at home: what is left fights here.
    const atHome = (id) => Math.max(0, 1 - s.wars.reduce((a, v) => a + (v !== w && v.a[0] !== id ? v.shares?.[id] || 0 : 0), 0));
    const committed = (side, pid) => w[side].reduce((m, id, i) => m + (s.realms[id]?.men || 0) * share(side, i) * atHome(id) * (pid ? reach(id, pid) : 1), 0) + knights(side);
    const adv = committed('a') >= committed('d') ? 'a' : 'd', def = adv === 'a' ? 'd' : 'a';
    const target = pickTarget(s, w, adv);
    const ca = target ? committed('a', target) : 0, cd = target ? committed('d', target) : 0;
    if (!target) { w.quiet++; continue; }
    if (adv === 'a' && !w.sanctioned) addAuth(lead.a, D.campaignAuth);
    const home = s.prov[target].owner === lead[def].id || s.prov[target].occ === null;
    const last = s.realms[s.prov[target].owner]?.capital === target && s.prov[target].owner === lead[def].id;
    const pa = (adv === 'a' ? ca : cd) * (1 + D.generalBonus * lead[adv].ruler.mar) * (1 - D.luck / 2 + D.luck * rng.next());
    const cdef = adv === 'a' ? cd : ca;
    const pd = cdef * (1 + D.generalBonus * lead[def].ruler.mar) * (home ? D.homeBonus : 1) * (last ? D.lastStand : 1) * (1 - D.luck / 2 + D.luck * rng.next());
    let advWon = true;
    if (cdef > 0.5) {
      advWon = pa > pd;
      const [W, L] = advWon ? [adv, def] : [def, adv];
      for (const id of w[W]) if (s.realms[id]) s.realms[id].men *= 1 - D.lossWinner * (w.shares?.[id] ?? (id === w[W][0] ? D.commit : D.allyCommit));
      for (const id of w[L]) if (s.realms[id]) s.realms[id].men *= 1 - D.lossLoser * (w.shares?.[id] ?? (id === w[L][0] ? D.commit : D.allyCommit));
      // The orders bleed with the side they fought for: the men they sent, not the whole order.
      for (const [side, loss] of [[W, D.lossWinner], [L, D.lossLoser]]) if (knights(side) > 0) for (const o of s.orders) {
        const sent = w[side].reduce((m, id) => m + orderMenOf(s, o, s.realms[id]), 0);
        o.men = Math.max(0, o.men - loss * sent);
      }
      addAuth(lead[W], D.battleWon); addAuth(lead[L], D.battleLost);
      w.score[W] += 0.1;
      for (const [side, won] of [[W, true], [L, false]]) {
        const ru = lead[side].ruler;
        if (adult(ru.age) && ru.age <= 60 && rng.chance(won ? D.battleDeathWon : D.battleDeathLost)) ru.dying = true;
      }
    }
    if (!advWon) { s.prov[target].siege = 0; continue; }
    const p = s.prov[target];
    if (p.occ && p.owner === lead[adv].id) { p.occ = null; p.siege = 0; continue; }   // liberated
    const capital = s.realms[p.owner]?.capital === p.id;
    p.siege += D.siegeRate * (adv === 'a' ? ca : cd) / (D.siegeWalls * (p.walls + (capital ? D.capitalWalls : 0)) + p.dev + 1);
    if (p.siege >= 1) {
      p.occ = lead[adv].id; p.siege = 0;
      if (p.owner === s.player && p.id === s.realms[s.player].capital) crisis(s, s.realms[s.player], 'capital taken');
    }
  }
}
function pickTarget(s, w, side) {
  const me = s.realms[w[side][0]], foe = s.realms[w[side === 'a' ? 'd' : 'a'][0]];
  const mine = (pid) => s.prov[pid].owner === me.id || s.prov[pid].occ === me.id;
  // Take back your own first.
  const back = provsOf(s, me.id).filter((pid) => s.prov[pid].occ === foe.id);
  if (back.length) return back[0];
  if (w.holy && side === 'a' && s.prov[w.target]?.owner === foe.id && s.prov[w.target].occ !== me.id) return w.target;
  const cands = provsOf(s, foe.id).filter((pid) => s.prov[pid].occ !== me.id && (ADJ[pid].some(mine) || (w.holy && side === 'a' && (pid === w.target || ADJ[pid].includes(w.target)))));
  if (!cands.length) return null;
  return cands.sort((x, y) => (s.prov[x].walls * D.siegeWalls + s.prov[x].dev) - (s.prov[y].walls * D.siegeWalls + s.prov[y].dev) || (x < y ? -1 : 1))[0];
}
function occupiedValue(s, w, side) {
  const me = s.realms[w[side][0]], foe = s.realms[w[side === 'a' ? 'd' : 'a'][0]];
  if (!me || !foe) return 0;
  const theirs = provsOf(s, foe.id);
  const tot = theirs.reduce((a, p) => a + s.prov[p].dev, 0) || 1;
  return theirs.filter((p) => s.prov[p].occ === me.id).reduce((a, p) => a + s.prov[p].dev, 0) / tot;
}
function peaceCheck(s, w) {
  const len = s.t - w.t0;
  const live = w.a.length && w.d.length && s.realms[w.a[0]]?.alive && s.realms[w.d[0]]?.alive;
  const oa = live ? occupiedValue(s, w, 'a') : 0, od = live ? occupiedValue(s, w, 'd') : 0;
  const sa = oa + w.score.a, sd = od + w.score.d;
  const capFell = live && (s.prov[s.realms[w.d[0]].capital].occ === w.a[0] || s.prov[s.realms[w.a[0]].capital].occ === w.d[0]);
  const done = !live || len >= D.warMax || Math.max(sa, sd) - Math.min(sa, sd) >= D.warScore || capFell || (len >= D.whitePeace && oa === 0 && od === 0);
  if (!done) return;
  s.wars.splice(s.wars.indexOf(w), 1);
  // A holy war that ends without taking its target has failed, and its faith's zeal sours.
  const holyFailed = () => { if (w.holy && s.stats.holy[w.holyIdx]?.ok === null) { s.stats.holy[w.holyIdx].ok = false; s.zeal[w.holy] = Math.max(0, s.zeal[w.holy] - D.zealFail); } };
  if (!live) return holyFailed();
  const A = s.realms[w.a[0]], Dd = s.realms[w.d[0]];
  for (const pid of [...provsOf(s, A.id), ...provsOf(s, Dd.id)]) if (!s.prov[pid].occ) s.prov[pid].siege = 0;   // a peace ends every siege
  s.truce[[A.id, Dd.id].sort().join('|')] = s.t + D.truce;
  A.rest = s.t + D.rest; Dd.rest = s.t + D.rest;
  const winnerSide = oa > od ? 'a' : od > oa ? 'd' : (sa > sd + 0.15 ? 'a' : sd > sa + 0.15 ? 'd' : null);
  if (!winnerSide) {
    holyFailed();
    addAuth(A, D.warNothing);
    for (const p of Object.values(s.prov)) if (p.occ === A.id && p.owner === Dd.id || p.occ === Dd.id && p.owner === A.id) { p.occ = null; p.siege = 0; }
    return;
  }
  const W = winnerSide === 'a' ? A : Dd, L = winnerSide === 'a' ? Dd : A;
  addAuth(W, D.warWon); addAuth(L, D.warLost);
  for (const id of w[winnerSide].slice(1)) if (s.realms[id]?.alive) addAuth(s.realms[id], 2);
  if (W.id === s.player) s.stats.warsWon++;
  if (L.id === s.player) { s.stats.warsLost++; crisis(s, L, 'war lost'); }
  // The winner's terms, by its policy: take what it holds, or bind the loser.
  const held = provsOf(s, L.id);
  const occ = held.filter((p) => s.prov[p].occ === W.id && (p !== L.capital || held.length <= D.takeMax));
  const crushing = Math.abs(sa - sd) >= D.crushing;
  const taken = [...occ].sort((x, y) => s.prov[y].dev - s.prov[x].dev || (x < y ? -1 : 1)).slice(0, crushing ? D.takeMax : 1);
  for (const p of occ) if (!taken.includes(p)) { s.prov[p].occ = null; s.prov[p].siege = 0; }
  for (const p of held) if (s.prov[p].occ === W.id && !occ.includes(p)) { s.prov[p].occ = null; s.prov[p].siege = 0; }
  // A holy war's outcome: zeal, Outremer, and the binding of the reluctant.
  if (w.holy) {
    const ok = W.id === A.id && taken.includes(w.target);
    if (s.stats.holy[w.holyIdx]) s.stats.holy[w.holyIdx].ok = ok;
    const other = w.holy === 'latin' ? 'sunni' : 'latin';
    if (ok) s.zeal[other] = Math.min(100, s.zeal[other] + D.zealWin); else s.zeal[w.holy] = Math.max(0, s.zeal[w.holy] - D.zealFail);
    if (ok) return holySpoils(s, w, A, Dd, taken);
  }
  const terms = s.termsOf(W, L, taken);
  for (const p of Object.values(s.prov)) if (p.occ === L.id && p.owner === W.id) { p.occ = null; p.siege = 0; }
  if (terms === 'bind' && L.id !== s.player && !L.over && canBind(s, W, L)) {
    for (const pid of taken) { s.prov[pid].occ = null; s.prov[pid].siege = 0; }
    bindTo(s, L, W.id, 40);
    for (const b of [...boundTo(s, L.id)]) bindTo(s, b, W.id);
    W.infamy = (W.infamy || 0) + D.infamyBind;
    if (W.id === s.player) s.stats.bound++;
    note(s, W, 'bound', { who: L.id });
    return;
  }
  for (const pid of taken) {
    transfer(s, pid, W.id);
    W.infamy = (W.infamy || 0) + D.infamyAnnex;
    addAuth(W, D.annexAuth);
    if (W.id === s.player) s.stats.annexed++;
  }
  if (taken.length) note(s, W, 'annex', { n: taken.length, from: L.id });
}

/** What a won holy war gives. A crusade far from home founds Outremer, bound to the leader's
 *  house; a crusade called for Byzantium may be kept by the crusaders; a jihad binds the
 *  neighbours who answered least. */
function holySpoils(s, w, A, L, taken) {
  const rng = streamFor(s.seed, s.t, 'spoils');
  // Those who marched share the glory and the plunder, by the share they sent.
  const loot = taken.reduce((a, p) => a + s.prov[p].dev0, 0) * D.lootPerDev;
  for (const id of w.a.slice(1)) { const f = s.realms[id]; const sh = w.shares?.[id] || 0; if (f?.alive && sh) { addAuth(f, D.answerWon * sh / 0.5); f.gold += loot * sh; } }
  const near = (pid) => ADJ[pid].some((n) => s.prov[n].owner === A.id);
  const far = w.holy === 'latin' ? taken.filter((pid) => A.faith === 'orthodox' ? rng.chance(D.crusaderKeep) : !near(pid)) : [];
  for (const pid of taken.filter((p) => !far.includes(p))) { transfer(s, pid, A.id); A.infamy = (A.infamy || 0) + D.infamyAnnex; if (A.id === s.player) s.stats.annexed++; }
  if (far.length) {
    const nr = newRealm(s, far, rng, 'crusade');
    nr.faith = 'latin'; nr.culture = 'frankish';
    // Outremer is bound to the house that led, or, for a crusade called for Byzantium, to the
    // strongest latin realm that marched.
    const lord = A.faith === 'latin' ? A : w.a.map((id) => s.realms[id]).filter((x) => x?.alive && x.faith === 'latin').sort((a, b) => b.men - a.men || (a.id < b.id ? -1 : 1))[0];
    if (lord) { bindTo(s, nr, lord.id, 60); if (lord.id === s.player) s.stats.bound++; }
    note(s, lord || A, 'outremer', { at: far.join('+') });
  }
  if (w.holy === 'sunni') for (const id of w.reluctant) {
    const x = s.realms[id];
    if (!x?.alive || x.over || x.id === s.player || !neighbours(s, A).includes(x)) continue;
    if (provsOf(s, x.id).length <= D.bindMaxProvs && power(s, x) <= D.jihadBindRatio * power(s, A) && !boundTo(s, x.id).length && rng.chance(D.jihadBind)) {
      bindTo(s, x, A.id, 50); if (A.id === s.player) s.stats.bound++; note(s, A, 'unites', { who: x.id });
    }
  }
}

// ---------------------------------------------------------------------------------------
// Every turn: money, men, loyalty, revolts, lives, successions, legacy.
function economy(s) {
  for (const r of alive(s)) {
    let g = income(s, r) - D.upkeep * r.men / 1;
    // Tribute: a bound realm pays a fifth of its income.
    if (r.over && s.realms[r.over]?.alive) { const tr = 0.2 * Math.max(0, income(s, r)); g -= tr; s.realms[r.over].gold += tr; }
    if (r.patronOf) g -= D.patronUpkeep;
    r.gold += g;
    r.infamy = (r.infamy || 0) * D.infamyDecay;
    if (r.gold < 0 && r.patronOf) { const o = s.orders.find((x) => x.id === r.patronOf); if (o) o.patrons = o.patrons.filter((id) => id !== r.id); r.patronOf = null; }
    if (r.gold < 0) { r.men *= 0.8; addAuth(r, -3); r.gold = 0; }
    const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
    const cap = manpower(s, r.id);
    if (r.men < cap) r.men = Math.min(cap, r.men + cap * D.refill * (atWar ? 0.5 : 1));
    else r.men = Math.max(cap, r.men * 0.9);
  }
}
function loyalty(s) {
  const rng = streamFor(s.seed, s.t, 'loyalty');
  for (const r of alive(s)) {
    const m = margin(s, r);
    for (const pid of provsOf(s, r.id)) {
      const p = s.prov[pid];
      p.loy += D.loyDrift * (target(s, r, p, m) - p.loy) + (rng.next() - 0.5) * 2 * D.loyNoise;
      p.loy = clamp(p.loy, 0, 100);
    }
    if (r.over && s.realms[r.over]?.alive) {
      const o = s.realms[r.over], mo = margin(s, o);
      const T = D.loyBase - D.boundPride + D.loyMargin * mo + (o.faith === r.faith ? D.loyFaith : -D.loyFaith) + (tied(o, r) ? D.loyTie : 0) - (power(s, r) > power(s, o) ? 15 : 0);
      r.loy = clamp(r.loy + D.loyDrift * (T - r.loy) + (rng.next() - 0.5) * 2 * D.loyNoise, 0, 100);
    }
  }
  revolts(s, rng);
}
function target(s, r, p, m) {
  const fresh = Math.max(0, 1 - (s.t - p.held) / D.freshTurns);
  return D.loyBase + D.loyMargin * m + (p.faith === r.faith ? D.loyFaith : -D.loyFaith) + (p.culture === r.culture ? D.loyCulture : -D.loyCulture)
    - D.loyFresh * fresh + D.loyTax[r.tax] + (p.id === r.capital ? D.loyCapital : 0);
}
function revolts(s, rng, cause = 'unrest') {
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
    if (r.over && r.loy < D.revoltBelow && rng.chance((D.revoltBelow - r.loy) / D.revoltScale)) {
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
function lives(s, policies) {
  for (const r of alive(s)) {
    const rng = streamFor(s.seed, s.t, 'life:' + r.id);
    const ru = r.ruler;
    for (const k of ru.kids) { k.age += 0.5; if (!k.dead && rng.chance(annual(k.age) / 2)) k.dead = true; }
    ru.kids = ru.kids.filter((k) => !k.dead);
    if (ru.spouse) { ru.spouse += 0.5; if (rng.chance(annual(ru.spouse) / 2)) ru.spouse = null; }
    if (isWinter(s) && ru.spouse && ru.spouse < D.fertileTo && ru.age < D.rulerFertileTo && rng.chance(D.birth)) ru.kids.push({ age: 0, sex: rng.chance(0.5) ? 'm' : 'f' });
    if (isWinter(s) && !ru.spouse && adult(ru.age) && ru.age < 55 && rng.chance(0.5)) ru.spouse = clamp(ru.age - rng.range(0, 10), 16, 45);   // a match at home
    ru.age += 0.5;
    if (isWinter(s) && r.kin < 2 && rng.chance(D.kinGrow)) r.kin++;
    if (ru.dying || rng.chance(annual(ru.age) / 2)) succeed(s, r, rng, policies);
  }
}
function heirOf(ru) {
  const grown = (sex) => ru.kids.filter((k) => k.sex === sex).sort((a, b) => b.age - a.age)[0];
  return grown('m') || grown('f') || null;
}
function succeed(s, r, rng, policies) {
  const old = r.ruler, heir = heirOf(old);
  const before = provsOf(s, r.id).length, boundBefore = boundTo(s, r.id).length;
  let base;
  if (heir) {
    r.kin += old.kids.filter((k) => k !== heir && adult(k.age)).length;
    const ru = newRuler(rng); ru.age = heir.age; ru.kids = []; ru.spouse = adult(heir.age) && rng.chance(0.6) ? clamp(heir.age - rng.range(-3, 5), 14, 45) : null;
    r.ruler = ru;
    base = D.heirBase + D.heirDip * ru.dip + (adult(heir.age) ? D.heirAdult : D.heirChild) + (heir.sex === 'f' ? -5 : 0);
  } else if (r.kin > 0) {
    r.kin--;
    r.ruler = newRuler(rng); r.ruler.age = rng.range(18, 50);
    base = D.heirBase + D.heirDip * r.ruler.dip + D.heirKin;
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
    base = D.heirBase + D.heirDip * r.ruler.dip + D.heirKin;
  }
  // The new ruler's authority, and the test of everything the old one held.
  if (!s.opts.noAuthority) r.auth = clamp(D.inherit * r.auth + base, 0, D.authMax);
  const ratio = load(s, r) / Math.max(5, authOf(s, r));
  const shock = s.opts.noAuthority ? D.shockBase : D.shockBase + D.shockOver * Math.max(0, ratio - D.shockFrom);
  for (const pid of provsOf(s, r.id)) s.prov[pid].loy -= pid === r.capital ? 0 : shock;
  for (const b of boundTo(s, r.id)) b.loy -= shock;
  for (const [id, u] of Object.entries(r.ties)) if (u > 0 && s.realms[id]) { s.realms[id].ties[r.id] = Math.min(s.realms[id].ties[r.id] ?? 0, s.t + 10); r.ties[id] = Math.min(u, s.t + 10); }
  revolts(s, rng, 'succession');
  const lostP = before - provsOf(s, r.id).length, lostB = boundBefore - boundTo(s, r.id).length;
  if (r.id === s.player) {
    s.stats.successions.push({ t: s.t, lostP, lostB, ratio, heirAge: heir ? heir.age : null, kin: !heir });
    if (lostP > 0 || lostB > 0) crisis(s, r, 'succession');
  } else s.stats.rivalSucc = (s.stats.rivalSucc || []).concat([{ ratio, lostP, lostB }]).slice(-1000);
  note(s, r, 'succession', { lostP, lostB, auth: Math.round(r.auth) });
}

function tidy(s) {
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
function score(s) {
  const inf = influence(s);
  for (const r of alive(s)) {
    const h = s.houses[r.house], v = parts(s, r, true, inf);
    h.sum += v[0] + v[1] + v[2];
    h.parts = (h.parts || [0, 0, 0]).map((x, i) => x + v[i]);
  }
}
function judge(s) {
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
