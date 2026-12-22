// The Pestilence (docs/FRAME-plague.md, option B, approved 2026-12-09; built 2026-12-16).
//
// The design rule: the plague tests authority; it does not roll dice on the score. It strikes
// through what a ruler governs (who rules, who obeys, what the land yields) and never cuts the
// wealth Legacy counts. One rule for the player and every rival: the same waves strike every
// realm, and the same matters (matters.js) answer them.
//
// Waves spread province to province, by sea lane most readily, by trade route next and by land
// least, and from galley port to galley port (the era's list). The first wave is history: it starts
// in the Crimea in the era's first winter (the Horde's camp before Caffa, HISTORY §9; Caffa itself
// is not on the map yet). Later waves come every ten to fifteen years from a port drawn by the
// seed, weaker. Only an era that names a plague has one, so 1100 plays exactly as before.

import { D } from '../data/tuning.js';
import { ERA, SEA, onEra } from '../data/era.js';
import { ROUTES } from '../data/trade.js';
import { BUILDINGS } from '../data/buildings.js';
import { realmFx } from './tech.js';
import { ADJ } from './geo.js';
import { streamFor } from './rng.js';
import { note, news, alive, provsOf, addAuth } from './world.js';

const P = () => D.plague;
const LANE = new Set();
const ROAD = new Set();
const GALLEY = new Set();
onEra(() => {
  GALLEY.clear(); for (const pid of ERA.plague?.galleys || []) GALLEY.add(pid);
  LANE.clear(); for (const [a, b] of SEA) { LANE.add(a + '|' + b); LANE.add(b + '|' + a); }
  ROAD.clear(); for (const rt of ROUTES) for (let i = 1; i < rt.path.length; i++) { ROAD.add(rt.path[i - 1] + '|' + rt.path[i]); ROAD.add(rt.path[i] + '|' + rt.path[i - 1]); }
});

/** Whether this game has the plague: its era names one, and no measurement switched it off. */
export const plagueOn = (s) => !!ERA.plague && !s.opts.noPlague;
/** A province stricken now (the wave is in it). */
export const stricken = (s, pid) => (s.prov[pid].sick?.until ?? -1) > s.t;
/** A province still scarred by a wave: its dues and levy are cut (tech.js provFx). */
export const scarred = (s, p) => (p.sick?.scar ?? -1) > s.t;
/** The provinces one sea lane from pid. */
export const laneFrom = (pid) => (ADJ[pid] || []).filter((q) => LANE.has(pid + '|' + q));
/** The wave now abroad, or null. */
export const waveNow = (s) => (s.plague?.on ? s.plague.waves.at(-1) : null);

function strike(s, pid, w) {
  const p = s.prov[pid], X = P();
  p.sick = { wave: w.n, from: s.t, until: s.t + X.lasts, scar: s.t + X.scar };
  p.loy = Math.max(0, p.loy - X.loy);
  w.hit++;
  const r = s.realms[p.owner];
  if (r) note(s, r, 'plague', { at: pid });
}

/** The chance a half-year that the plague passes from province a to its neighbour b. */
function passOdds(s, a, b, w) {
  const X = P(), owner = s.realms[s.prov[b].owner];
  let k = LANE.has(a + '|' + b) ? X.sea : ROAD.has(a + '|' + b) ? X.road : X.land;
  if (LANE.has(a + '|' + b) && owner?.ports?.until > s.t) k *= X.closed;   // the ports closed (matters.js)
  const from = s.realms[s.prov[a].owner];
  if (from?.procession?.until > s.t && from.procession.pid === a) k *= X.leadSpread;   // the penitents on the roads
  return k * w.strength * guard(s, b);
}
/** How readily a wave enters a province against its holder's quarantine (an advance of 1347) and
 *  its own lazaretto: a share, at least a tenth. 1 in an era with neither. */
function guard(s, pid) {
  const p = s.prov[pid], r = s.realms[p.owner];
  let g = realmFx(s, r, 'plague');
  if (!s.opts.noBuildings) for (const b of p.bld || []) g += BUILDINGS[b]?.fx.plague || 0;
  return Math.max(0.1, 1 + g);
}

/** Each half-year: a new wave when one is due, the spread, and the deaths in stricken courts. */
export function pestilence(s) {
  if (!plagueOn(s)) return;
  const X = P(), rng = streamFor(s.seed, s.t, 'plague');
  const pl = (s.plague ||= { next: 0, waves: [], on: false });
  if (!pl.on && s.t >= pl.next) {
    const first = !pl.waves.length;
    const ports = s.order.filter((pid) => s.prov[pid].hub || [...LANE].some((k) => k.startsWith(pid + '|')));
    const from = first ? ERA.plague.origin : ports[rng.range(0, ports.length - 1)];
    const w = { n: pl.waves.length + 1, t: s.t, from, strength: first ? 1 : X.later, hit: 0, rulers: 0 };
    pl.waves.push(w); pl.on = true;
    strike(s, from, w);
    news(s, 'plague begins', { at: from, n: w.n });
  }
  const w = waveNow(s);
  if (w) {
    // The spread: from every province struck before this half-year.
    const sick = s.order.filter((pid) => stricken(s, pid) && s.prov[pid].sick.from < s.t);
    for (const a of sick) {
      for (const b of ADJ[a]) if (s.prov[b].sick?.wave !== w.n && rng.chance(passOdds(s, a, b, w))) strike(s, b, w);
      if (GALLEY.has(a)) for (const b of ERA.plague.galleys) if (b !== a && s.prov[b].sick?.wave !== w.n && rng.chance(X.hub * w.strength * guard(s, b))) strike(s, b, w);
    }
    // Deaths in the ruling family, living in a stricken capital. Their own stream, so a realm's
    // other draws do not move.
    for (const r of alive(s)) {
      if (!stricken(s, r.capital) || s.prov[r.capital].owner !== r.id) continue;
      const ru = r.ruler, d = streamFor(s.seed, s.t, 'plague:' + r.id), k = X.death * w.strength;
      const away = r.fled?.until > s.t;
      if (!ru.held && !ru.dying && d.chance(away ? k / 2 : k)) { ru.dying = true; ru.plague = true; w.rulers++; note(s, r, 'plague death', { who: 'ruler', name: ru.name || null }); }
      if (ru.spouse && d.chance(away ? k / 2 : k)) { note(s, r, 'plague death', { who: 'spouse', name: ru.spouseName || null }); ru.spouse = null; }
      const kids = ru.kids.filter((c) => !c.away && !c.held);
      for (const c of kids) if (d.chance(away ? k / 2 : k)) { ru.kids.splice(ru.kids.indexOf(c), 1); note(s, r, 'plague death', { who: c.sex === 'f' ? 'daughter' : 'son', name: c.name || null }); }
      // A ruler who stayed in the stricken city and lived is the more respected for it.
      if (r.stayed?.until === s.t + 1 && !ru.dying) addAuth(r, X.stayed);
    }
    // The wave ends when no province is stricken; the next comes after a gap.
    if (!s.order.some((pid) => stricken(s, pid) && s.prov[pid].sick.wave === w.n && s.prov[pid].sick.until > s.t + 1)) {
      pl.on = false;
      pl.next = s.t + 1 + rng.range(X.gap[0], X.gap[1]);
      w.end = s.t;
    }
  }
}

/** What the plague takes from a province's dues or levy, as a share (tech.js provFx adds it). */
export function plagueFx(s, p, key) {
  if (!p.sick || !scarred(s, p)) return 0;
  const X = P(), r = s.realms[p.owner];
  if (key === 'income') return -X.tax - (r?.wages?.until > s.t && r.wages.how === 'rise' ? X.riseTax : 0)
    - (r?.freed?.until > s.t ? X.freeIncome : 0);
  if (key === 'levy') return r?.freed?.until > s.t ? 0 : -X.levy;
  return 0;
}

/** For the measurement: the provinces struck in each wave, and the rulers it killed. */
export const plagueStats = (s) => (s.plague?.waves || []).map((w) => ({ n: w.n, t: w.t, from: w.from, hit: w.hit, rulers: w.rulers, end: w.end ?? null }));
