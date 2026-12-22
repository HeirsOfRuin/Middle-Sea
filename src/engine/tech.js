// Research, building slots and the growth of a province's wealth (step 3 of docs/FRAME-turn.md;
// docs/FRAME-buildings.md). One rule for the player and every rival: each half-year a realm
// gathers research points toward the advance it studies and works on the building it raises;
// every quiet province may grow a level of wealth on its own.
//
// Advances are src/data/advances.js, buildings src/data/buildings.js. What an advance or a
// building does is read by the rules that already resolve that number, through realmFx and
// provFx below: income and levy (realm.js), sieges (armies.js), battle worth (army.js), trade
// (routes.js), authority (turn.js), loyalty (authority.js), regiments kept (army.js).

import { looted } from './late.js';
import { ADVANCES, ADVANCE_IDS, CHEAPER_AT } from '../data/advances.js';
import { BUILDINGS, BUILDING_IDS } from '../data/buildings.js';
import { D } from '../data/tuning.js';
import { yearOf } from '../data/era.js';
import { plagueFx } from './plague.js';
import { alive, neighbours, note, provsOf, tied } from './world.js';
import { streamFor } from './rng.js';
import { authOf, load } from './authority.js';

const T = () => D.tech;
export const calYear = (t) => yearOf(t);
export const has = (r, id) => r?.tech?.[id] !== undefined;

/** Every realm's advances in 1100 (src/data/advances.js `start`), and the empty slots. */
export function startTech(s) {
  for (const r of Object.values(s.realms)) seedTech(r);
  for (const p of Object.values(s.prov)) { p.bld ||= []; p.raising ??= null; }
}
/** A realm's starting advances, by its faith and culture (also for a realm founded in play). */
export function seedTech(r) {
  if (r.tech) return;
  r.tech = {};
  for (const id of ADVANCE_IDS) if (ADVANCES[id].start?.(r)) r.tech[id] = 0;
  r.rp = 0; r.study = null;
}

// ---------------------------------------------------------------------------------------
// What advances and buildings do.

/** The sum of an advance key over a realm's advances, plus its buildings' realm-wide effects. */
export function realmFx(s, r, key) {
  if (!r?.tech || s.opts.noTech) return 0;
  let v = 0;
  for (const id in r.tech) v += ADVANCES[id]?.fx[key] || 0;   // an advance of another era (a save of 1347 before its tree) counts nothing
  if (!s.opts.noBuildings) for (const pid of provsOf(s, r.id)) for (const b of s.prov[pid].bld || []) v += BUILDINGS[b].realm?.[key] || 0;
  return v;
}
/** A type of regiment's price cut from the realm's buildings (stables, horse pastures). */
export function cheapFor(s, r, type) {
  if (!r || s.opts.noBuildings) return 0;
  let v = 0;
  for (const pid of provsOf(s, r.id)) for (const b of s.prov[pid].bld || []) if (BUILDINGS[b].realm?.cheap?.type === type) v += BUILDINGS[b].realm.cheap.by;
  return Math.min(0.5, v);
}
/** One effect of a province's own buildings, for its holder r. */
export function provFx(s, p, r, key) {
  // A plague's scar on the province's dues and levy (plague.js); none outside an era with one.
  if (p.sick) return plagueFx(s, p, key) + provFx(s, { ...p, sick: null }, r, key);
  // A free company looting it this half-year takes its dues and levy (late.js).
  if (p.looted !== undefined && (key === 'income' || key === 'levy') && looted(s, p)) return -1;
  if (s.opts.noBuildings || !p.bld?.length) return 0;
  let v = 0;
  for (const b of p.bld) {
    const x = BUILDINGS[b];
    if (key === 'loy') {
      v += x.fx.loy || 0;
      if (x.fx.loySame && r && p.faith === r.faith) v += x.fx.loySame;
      if (x.fx.loyMuslim && (p.faith === 'sunni' || p.faith === 'shia')) v += x.fx.loyMuslim;
      continue;
    }
    if (key === 'growth' && x.poorOnly && p.dev > x.poorOnly) { v += (x.fx.growth || 0) / 3; continue; }
    v += x.fx[key] || 0;
  }
  return v;
}

// ---------------------------------------------------------------------------------------
// Research.

/** Research points a half-year: a base, the realm's wealth, its steward's and chaplain's skill,
 *  its buildings, and its advances (paper, schools, translation). */
export function researchPoints(s, r) {
  if (s.opts.noTech) return 0;
  const own = provsOf(s, r.id);
  const dev = own.reduce((a, p) => a + (s.prov[p].occ ? 0 : s.prov[p].dev), 0);
  const skill = ((r.council?.steward?.skill || 0) + (r.council?.chaplain?.skill || 0)) / 2;
  const blds = own.reduce((a, p) => a + provFx(s, s.prov[p], r, 'scholars'), 0);
  return (T().base + T().perDev * Math.min(dev, T().devCap) + T().perSkill * Math.max(0, skill - 4) + blds) * (1 + realmFx(s, r, 'research'));
}
/** Realms an idea reaches this realm from: its neighbours, its tied houses, the holders of the
 *  hubs where it keeps a trading post. */
function contacts(s, r) {
  const out = new Set(neighbours(s, r).map((x) => x.id));
  for (const x of alive(s)) if (tied(r, x)) out.add(x.id);
  for (const pid of r.posts || []) { const o = s.prov[pid]?.owner; if (o && o !== r.id) out.add(o); }
  return [...out].map((id) => s.realms[id]).filter((x) => x?.alive);
}
/** What an advance costs this realm: dearer for each advance it already holds, cheaper by the
 *  share of its contacts that hold it (ideas move along borders and trade routes), and cheaper
 *  where a place of learning is held (CHEAPER_AT). */
export function techCost(s, r, id) {
  const held = Object.keys(r.tech || {}).length;
  const c = contacts(s, r), know = c.length ? c.filter((x) => has(x, id)).length / c.length : 0;
  let k = T().cost * (1 + T().perHeld * held) * (1 - T().spread * Math.min(1, know / T().spreadFull));
  if (CHEAPER_AT[id] && s.prov[CHEAPER_AT[id]]?.owner === r.id) k *= 1 - T().spread;
  return Math.round(k);
}
/** Why this realm cannot study an advance now, or null. */
export function cannotStudy(s, r, id) {
  const a = ADVANCES[id];
  if (!a) return 'no such advance';
  if (has(r, id)) return 'it is already known';
  if (a.only && !a.only(r)) return 'it is not known to your people';
  if (a.needs && !a.needs(r)) return 'it is not open to your realm';
  if (calYear(s.t) < a.from) return `it is not known before ${a.from}`;
  return null;
}
export const studyable = (s, r) => ADVANCE_IDS.filter((id) => !cannotStudy(s, r, id));
/** The scholars' judgement: the cheapest advance open to the realm (ties by name). */
export function judgedStudy(s, r) {
  return studyable(s, r).map((id) => [id, techCost(s, r, id)]).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] || null;
}

/** The half-year's research and building, for every realm, after its court. */
export function techTurn(s, plans) {
  for (const r of alive(s)) {
    if (!r.tech) seedTech(r);
    const d = plans?.[r.id] || {};
    // Studying: the plan's choice, kept until learned; with none, the scholars' own judgement
    // (the cheapest open advance), as a council seat with no order works on its own.
    if (d.study === 'none') continue;
    if (d.study && !cannotStudy(s, r, d.study) && d.study !== r.study) r.study = d.study;
    if (r.study && cannotStudy(s, r, r.study)) r.study = null;
    if (!r.study) r.study = judgedStudy(s, r);
    if (!r.study) continue;
    r.rp += researchPoints(s, r);
    const cost = techCost(s, r, r.study);
    if (r.rp >= cost) {
      r.rp -= cost; r.tech[r.study] = s.t;
      note(s, r, 'learned', { id: r.study });
      if (r.id === s.player) s.stats.learned = (s.stats.learned || 0) + 1;
      r.study = null;
    }
  }
  // Buildings rise when their time is done. The rising building already holds its slot, so it
  // stands while the built ones leave room for it. Until 2026-12-12 this asked slotsLeft, which
  // counts the rising building against itself: a building begun in the last free slot was paid
  // for and never stood (the author: "it never finishes"), and the bots bought it again and again.
  for (const p of Object.values(s.prov)) if (p.raising && p.raising.done <= s.t) {
    const r = s.realms[p.owner];
    if (p.raising.by === p.owner && !p.occ && slotsOf(s, p) > (p.bld?.length || 0)) {
      p.bld.push(p.raising.id); note(s, r, 'raised', { at: p.id, id: p.raising.id });
      if (r?.id === s.player) s.stats.raised = (s.stats.raised || 0) + 1;
    }
    p.raising = null;
  }
}

// ---------------------------------------------------------------------------------------
// Slots and buildings.

/** A province's slots: a base, one more at each wealth of D.slots.at, one for a capital or hub. */
export function slotsOf(s, p) {
  const S = D.slots, cap = s.realms[p.owner]?.capital === p.id;
  return Math.min(S.max, S.base + S.at.filter((x) => p.dev >= x).length + (cap || p.hub ? 1 : 0));
}
export const slotsLeft = (s, p) => slotsOf(s, p) - (p.bld?.length || 0) - (p.raising ? 1 : 0);
/** Why a realm cannot raise a building in a province now, or null. */
export function cannotRaise(s, r, pid, id) {
  const p = s.prov[pid], b = BUILDINGS[id];
  if (!b) return 'no such building';
  if (!p || p.owner !== r.id) return 'it is not your province';
  if (p.occ) return 'it is occupied';
  if (p.raising) return 'a building is already rising there';
  if ((p.bld || []).includes(id)) return 'it has one already';
  if (slotsLeft(s, p) <= 0) return `its ${slotsOf(s, p)} slots are full`;
  if (b.needs && !has(r, b.needs)) return `it needs the advance ${b.needs}`;
  if (b.may && !b.may(r, p, s)) return 'it cannot be built there';
  return null;
}
export const raisable = (s, r, pid) => BUILDING_IDS.filter((id) => !cannotRaise(s, r, pid, id));
export const raiseCost = (id) => BUILDINGS[id].cost;
/** A building begun (paid for by the court's budget, turn.js). */
export function beginRaise(s, r, pid, id) {
  s.prov[pid].raising = { id, by: r.id, done: s.t + BUILDINGS[id].turns };
}
/** A building torn down to free its slot (no refund). */
export function demolish(s, r, pid, id) {
  const p = s.prov[pid];
  if (p?.owner === r.id) p.bld = (p.bld || []).filter((b) => b !== id);
}

// ---------------------------------------------------------------------------------------
// Growth: a quiet province's wealth rises on its own (the author: "building up the development
// level ... to increase income, pop growth, levy growth"), faster with mills, granges and the
// advances of the land. Not while occupied, at war, under a siege, or unruly.

/** The share of a realm's authority its land leaves unused, 0 to 1 (0 with authority switched
 *  off). Spare authority pays in growth (the author, 2026-12-02: "Spare authority pays"): a
 *  realm that keeps within its means gains from the room, and over-reach does not. */
export function spare(s, r) {
  if (s.opts.noAuthority) return 0;
  const a = authOf(s, r);
  return a > 0 ? Math.max(0, Math.min(1, 1 - load(s, r) / a)) : 0;
}

export function growth(s) {
  if (s.opts.noGrowth) return;
  const rng = streamFor(s.seed, s.t, 'growth');
  const atWar = new Set(s.wars.flatMap((w) => [...w.a, ...w.d]));
  for (const pid of Object.keys(s.prov).sort()) {
    const p = s.prov[pid], r = s.realms[p.owner];
    const roll = rng.next();
    if (!r?.alive || p.occ || p.siege > 0 || p.dev >= D.devMax || atWar.has(r.id) || p.loy < D.grow.loy) continue;
    const rate = D.grow.rate * (1 + realmFx(s, r, 'growth') + provFx(s, p, r, 'growth') + D.grow.spare * spare(s, r)) / (1 + D.grow.perDev * (p.dev - 1));
    if (roll < rate) { p.dev++; if (r.id === s.player) { s.stats.grew = (s.stats.grew || 0) + 1; note(s, r, 'grew', { at: pid, dev: p.dev }); } }
  }
}
