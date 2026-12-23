// The late century of 1347 (docs/FRAME-late1347.md, approved 2026-12-22: "Go ahead with the free
// companies and Schism frame"): the free companies and the Western Schism. Both run only in an
// era that names them (ERA.late, src/data/era1347.js), so 1100 plays as before.
//
// A FREE COMPANY is an army that answers to no one. From ERA.late.companies, a realm that hired
// mercenaries in a war and comes to peace with D.late.hired thousand men or more above its levy
// (the mercenaries still under arms) turns D.late.share of that surplus off its rolls, at most
// D.late.cap thousand: they become a company in its own land. (A first build counted every
// mercenary hired since the realm was last at peace: 753 companies a century, one of 143,000.) Each half-year a company loots the province it stands in (no dues or levy there that
// half-year, loyalty down) and moves to the richest province next to it. The holder of the land
// it loots answers a matter: fight it, send it on into a neighbour's land for gold, or hire it.
// It breaks up after D.late.lasts half-years.
//
// THE SCHISM. In ERA.late.schism the church splits: a pope at Avignon (ERA.late.avignon) as well
// as Rome. Each Latin realm chooses an obedience on a matter (Rome, Avignon, or wait, at most
// D.late.waits times). Realms of one obedience think better of each other, of the other worse
// (pacts.js attitude); a Latin holy war calls and elects only within the caller's obedience
// (holywar.js). From ERA.late.council a council sits: each Latin realm may send envoys each year;
// at ERA.late.councilEnd, or when all but D.late.holdouts Latin realms keep one obedience, it ends
// the split, and the realm that sent the most gains authority and Legacy.

import { ERA, yearOf } from '../data/era.js';
import { D } from '../data/tuning.js';
import { ADJ } from './geo.js';
import { streamFor } from './rng.js';
import { manpower } from './realm.js';
import { addAuth, alive, clamp, note, provsOf } from './world.js';

const L = () => D.late;
export const lateOn = (s) => !!ERA.late && !s.opts.noLate;
const yr = (s) => yearOf(s.t);
const atWar = (s, id) => s.wars.some((w) => w.a.includes(id) || w.d.includes(id));

// ---- The free companies ----

/** Count what a realm hires while at war (armies.js campaign calls it). */
export function hired(s, r, k) { if (lateOn(s)) r.hired = (r.hired || 0) + k; }

/** A province a company loots this half-year: its dues and levy are lost (tech.js provFx). */
export const looted = (s, p) => lateOn(s) && p.looted === s.t;

/** Each half-year: companies left by peace, their looting and their march, and their end. */
export function companies(s) {
  if (!lateOn(s)) return;
  const X = L(), list = (s.companies ||= []);
  // A realm at peace that hired enough leaves a company in its own land.
  for (const r of alive(s)) {
    if (!r.hired || atWar(s, r.id)) continue;
    r.hired = 0;
    const surplus = r.men - manpower(s, r.id);
    if (yr(s) < ERA.late.companies || surplus < X.hired) continue;
    const k = Math.min(X.cap, X.share * surplus);
    r.men -= k;
    const own = provsOf(s, r.id).filter((p) => p !== r.capital);
    const at = [...own].sort((a, b) => ADJ[b].filter((q) => s.prov[q].owner !== r.id).length - ADJ[a].filter((q) => s.prov[q].owner !== r.id).length || (a < b ? -1 : 1))[0] || r.capital;
    const c = { id: `co${s.t}${r.id}`, at, men: Math.round(10 * k) / 10, from: r.id, until: s.t + X.lasts, t: s.t };
    list.push(c);
    note(s, r, 'company formed', { at, men: c.men });
  }
  // Each company loots where it stands, then marches to the richest neighbour it has not just left.
  for (const c of list) {
    const p = s.prov[c.at];
    p.looted = s.t;
    p.loy = clamp(p.loy - X.loy, 0, 100);
    const rng = streamFor(s.seed, s.t, 'company:' + c.id);
    const next = ADJ[c.at].filter((q) => q !== c.last && s.prov[q]).sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1));
    if (next.length && rng.chance(X.march)) { c.last = c.at; c.at = next[0]; }
  }
  // Two companies in one province join, up to twice the cap; the longer-lived name stands.
  for (const c of list) for (const d of list) if (c !== d && c.men && d.men && c.at === d.at) {
    const take = Math.min(d.men, 2 * X.cap - c.men);
    if (take <= 0) continue;
    c.men = Math.round(10 * (c.men + take)) / 10; d.men -= take; c.until = Math.max(c.until, d.until);
  }
  s.companies = list.filter((c) => c.until > s.t && c.men >= X.least);
}

/** The company looting r's land, if any (the first by the map's order). */
export const companyIn = (s, r) => (s.companies || []).find((c) => s.prov[c.at]?.owner === r.id);

/** Where r would send a company on: the richest neighbouring province held by another realm. */
export function sendTo(s, r, c) {
  const out = ADJ[c.at].filter((q) => s.prov[q].owner !== r.id && s.realms[s.prov[q].owner]?.alive);
  return [...out].sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1))[0] || null;
}

/** r's answer to a company in its land. */
export function answerCompany(s, r, c, id, rng) {
  const X = L();
  if (id === 'fight') {
    const mine = Math.max(0, r.men), win = mine / (mine + X.veteran * c.men);
    if (rng.chance(win)) { r.men = Math.max(0, r.men - X.winLoss * c.men); c.men = 0; note(s, r, 'company beaten', { at: c.at }); }
    else { r.men = Math.max(0, r.men - X.lossLoss * c.men); c.men *= 1 - X.theirLoss; note(s, r, 'company held', { at: c.at }); }
  }
  if (id === 'send') { const to = sendTo(s, r, c); if (to) { c.last = c.at; c.at = to; } }
  if (id === 'hire') { r.men += c.men; c.men = 0; }
  s.companies = (s.companies || []).filter((x) => x.men >= X.least);
}

// ---- The Schism ----

/** The Schism this half-year: its start, the council's end. */
export function schism(s) {
  if (!lateOn(s)) return;
  const X = L(), y = yr(s);
  if (!s.schism && y >= ERA.late.schism && y < ERA.late.councilEnd) {
    s.schism = { t: s.t, sent: {} };
    for (const r of alive(s)) note(s, r, 'schism', {});
  }
  const sc = s.schism;
  if (!sc || sc.end !== undefined) return;
  const latin = alive(s).filter((r) => r.faith === 'latin');
  const n = { rome: 0, avignon: 0 };
  for (const r of latin) if (r.obey) n[r.obey]++;
  const one = Math.min(n.rome, n.avignon) <= X.holdouts && latin.every((r) => r.obey);
  // The council's first sitting is kept, and Pisa may end the split only a year after it: the
  // council matter is drawn after this check, so a split ended the winter the council first sat
  // left no one able to send envoys, and no one credited (KILLGATE R37, 3 of 3 Pisa endings).
  if (y >= ERA.late.council && sc.sat === undefined) sc.sat = s.t;
  const pisa = y >= ERA.late.council && one && s.t - sc.sat >= X.grace;
  if (y >= ERA.late.councilEnd || pisa) {
    sc.end = s.t;
    const by = Object.entries(sc.sent).filter(([id]) => s.realms[id]?.alive).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    if (by) {
      const r = s.realms[by[0]];
      addAuth(r, X.endAuth);
      const h = s.houses?.[r.house];
      if (h) h.extra = (h.extra || 0) + X.endLegacy;
      sc.by = r.id;
    }
    for (const r of Object.values(s.realms)) if (r.obey) r.obey = null;
    for (const r of alive(s)) note(s, r, 'schism ends', { by: sc.by || null });
  }
}
/** Whether the church is split now. */
export const split = (s) => !!s.schism && s.schism.end === undefined;
/** Whether the council sits now (a realm may send envoys to it). */
export const councilSits = (s) => split(s) && yr(s) >= ERA.late.council;
/** What one obedience does to what x thinks of r (pacts.js attitude): 0 outside the split. */
export function obedience(s, x, r) {
  if (!split(s) || !x.obey || !r.obey) return 0;
  return x.obey === r.obey ? L().same : -L().other;
}
/** Whether f answers a Latin holy war called by `caller` (holywar.js): within one obedience. */
export const sameObedience = (s, f, caller) => !split(s) || !caller.obey || !f.obey || f.obey === caller.obey;
/** The two seats: Rome's pope, and Avignon's. */
export const seatOf = (side) => (side === 'rome' ? 'rome' : ERA.late?.avignon);
