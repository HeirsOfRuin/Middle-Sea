// Who holds what (an index rebuilt only when land or allegiance changes), and small shared helpers.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { D } from '../data/tuning.js';
import { ADJ, HOPS } from './geo.js';
import { streamFor } from './rng.js';
import { namesFor } from '../data/names.js';


// ---------------------------------------------------------------------------------------
// Small helpers.
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const annual = (age) => D.death.find(([upTo]) => age < upTo)[1];
export const isWinter = (s) => s.t % 2 === 0;
export const alive = (s) => { const ix = index(s); return ix.alive || (ix.alive = Object.values(s.realms).filter((r) => r.alive)); };
// Who holds what, rebuilt only when land or allegiance changes (s.ver).
export const INDEX = new WeakMap();
export function index(s) {
  let ix = INDEX.get(s);
  if (!ix || ix.ver !== s.ver) {
    ix = { ver: s.ver, own: {}, load: {} };
    for (const pid of s.order) (ix.own[s.prov[pid].owner] ||= []).push(pid);
    INDEX.set(s, ix);
  }
  return ix;
}
export const provsOf = (s, id) => index(s).own[id] || [];
/** A small realm holds harder (tuning `small`): at most D.small.provs provinces, and some land. */
export const small = (s, id) => !s.opts?.noSmall && !!id && provsOf(s, id).length > 0 && provsOf(s, id).length <= D.small.provs;
export const bump = (s) => { s.ver++; };
export function setOwner(s, pid, id) { s.prov[pid].owner = id; bump(s); }
/** Bind x to overlord o (or free it with null). Never to itself, and never in a loop:
 *  an overlord that was x's own vassal is freed first. */
export function bindTo(s, x, o, loy) {
  if (o === x.id) o = null;
  if (o && s.realms[o]?.over === x.id) s.realms[o].over = null;
  x.over = o; bump(s);
  if (o) { x.since = s.t; if (loy !== undefined) x.loy = loy; }
}
export const adult = (age) => age >= D.adult;

/** A name for someone born into (or married into) the player's family. Only the player's
 *  house is named; drawn from its own stream so naming moves no other draw. */
export function christen(s, r, sex, culture = r.culture, faith = r.faith, salt = '') {
  if (r.id !== s.player) return undefined;
  const list = namesFor(culture, faith)[sex === 'f' ? 'f' : 'm'];
  const taken = new Set(r.ruler.kids.map((k) => k.name));
  const free = list.filter((n) => !taken.has(n));
  return streamFor(s.seed, s.t, 'name:' + r.id + ':' + salt + ':' + r.ruler.kids.length).pick(free.length ? free : list);
}
/** A rival's ruler by name (FRAME-story §8, question 3: "a thread needs a person"). Drawn from
 *  the culture's list on a stream of its own, so the game draws exactly as before; a name feeds
 *  no rule. The player's family is named by christen above. */
export function nameRival(s, r, sex = 'm', salt = '') {
  const ru = r.ruler;
  ru.sex = sex === 'f' ? 'f' : 'm'; ru.from = s.t;
  ru.name = streamFor(s.seed, s.t, 'rname:' + r.id + ':' + salt).pick(namesFor(r.culture, r.faith)[ru.sex]);
}
/** A person a thread carries (FRAME-story layer 2: the exile you sheltered, the bastard you
 *  denied, the preacher you let be), by the culture's list, on a stream of its own. */
export const personName = (s, key, culture, faith, sex = 'm') => streamFor(s.seed, s.t, 'person:' + key).pick(namesFor(culture, faith)[sex === 'f' ? 'f' : 'm']);
export function newRuler(rng, base) {
  const [age, mar, stw, dip] = base || [rng.range(20, 50), rng.range(2, 8), rng.range(2, 8), rng.range(2, 8)];
  return { age, mar, stw, dip, spouse: null, kids: [] };
}
export function boundTo(s, id) {
  const ix = index(s);
  if (!ix.bound) { ix.bound = {}; for (const x of alive(s)) if (x.over) (ix.bound[x.over] ||= []).push(x); }
  return ix.bound[id] || [];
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
/** Reach (the author, 2026-12-07: "You should have an influence sphere or something that extends
 *  to other houses for envoys. I've seen Barcelona bind places in Ireland, or Hungary in
 *  Iberia"). One rule for the player and every rival: a house is within reach `kind` when any of
 *  its land lies within D.reach[kind] hops, by land or sea lane, of where the reach starts.
 *    envoy  from r's land, its bound realms' land and the hubs of its trading posts: envoys,
 *           pacts, deals, marriages and binding (D.reach.envoy, 4)
 *    war    from r's land and its bound realms' land: declaring a war (D.reach.war, 2). A holy
 *           war, an ally's call and a vassal's rising go where they must.
 *    bind   from r's own land only: taking a house as a vassal without a war, by an envoy's
 *           offer or a deal (D.reach.bind, 4). The author's Castile century (2026-12-14):
 *           Bohemia, Bergen, Estonia and Lithuania bound for 40 to 50 gold each, each vassal
 *           carrying the envoy's reach on to the next. */
export function reachOf(s, r, kind) {
  const ix = index(s); ix.reach ||= {};
  const key = `${r.id}:${kind}:${kind === 'envoy' ? (r.posts || []).join(',') : ''}`;
  if (ix.reach[key]) return ix.reach[key];
  const from = [...provsOf(s, r.id), ...(kind === 'bind' ? [] : boundTo(s, r.id).flatMap((b) => provsOf(s, b.id))), ...(kind === 'envoy' ? r.posts || [] : [])];
  const n = D.reach[kind], out = new Set();
  for (const pid of s.order) { const o = s.prov[pid].owner; if (o !== r.id && !out.has(o) && from.some((q) => HOPS[q][pid] <= n)) out.add(o); }
  return (ix.reach[key] = out);
}
/** Is house x within r's reach of `kind` ('envoy', 'war' or 'bind')? A house bound to r, or r's liege, always is. */
export const inReach = (s, r, x, kind) => !!x && (x.over === r.id || r.over === x.id || reachOf(s, r, kind).has(x.id));

// ---------------------------------------------------------------------------------------
// The log and crises (the player's).
export function note(s, r, kind, extra = {}) {
  if (r.id === s.player || r.house === s.realms[s.player]?.house) s.log.push({ t: s.t, kind, ...extra });
}
/** A decision the year stops for, the player's to make (src/engine/cards.js resolves it at
 *  the start of the next half-year). Rivals decide the same matters on the spot, by policy. */
export function addCard(s, c) { s.cards ||= []; s.cards.push({ key: `${s.t}:${c.kind}:${s.cards.length}`, ...c }); }
/** News of the world, told to the player whoever it concerns: holy wars, realms falling. */
export function news(s, kind, extra = {}) { s.log.push({ t: s.t, kind, news: true, ...extra }); }
export function crisis(s, r, kind) { if (r.id === s.player) s.stats.crises.push({ t: s.t, kind }); }
export const addAuth = (r, x) => { r.auth = clamp(r.auth + x, 0, D.authMax); };
export const ended = (s, cause) => { s.stats.ends[cause] = (s.stats.ends[cause] || 0) + 1; };
