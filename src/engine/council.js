// The council (docs/FRAME-council.md, approved 2026-11-29). The author: "Use a council of
// advisors to do actions and ad bonuses", and on disloyalty: "Whether for an internal or
// external faction."
//
// Four seats. Each holds a person with one skill (1 to 8) and a loyalty. A seated councillor
// gives a standing bonus and does one task a winter, chosen by the realm (the player on the
// Council screen, a rival by its policy). One rule for every realm (game-building rule 7).
//
//   chancellor  diplomacy    bonus: marriages accepted more often      tasks: court a house, calm a vassal, press a claim
//   marshal     martial      bonus: leads the army as a captain        tasks: drill the levy, scout a neighbour, lead the army
//   steward     stewardship  bonus: income                             tasks: collect, oversee building, settle a province
//   chaplain    piety        bonus: authority each winter              tasks: preach, win the clergy, ease a province of another faith
//
// A grown heir seated learns the seat's skill (trained, carried into the reign). A councillor
// whose loyalty falls under the line may betray the realm: embezzle, leak the battle plans to an
// enemy, or side with a faction of vassals or a foreign court. The first sign comes as a matter
// (matters.js, "rumours").

import { FAMILY } from '../data/era1100.js';
import { namesFor } from '../data/names.js';
import { D } from '../data/tuning.js';
import { authOf, heirOf } from './authority.js';
import { hops } from './geo.js';
import { streamFor } from './rng.js';
import { addAuth, adult, alive, boundTo, bump, clamp, neighbours, note, provsOf, tied } from './world.js';

export const SEATS = ['chancellor', 'marshal', 'steward', 'chaplain'];
export const TASKS = {
  chancellor: ['court', 'calm', 'claim'],
  marshal: ['drill', 'scout', 'lead'],
  steward: ['collect', 'build', 'settle'],
  chaplain: ['preach', 'clergy', 'ease'],
};
/** What a task aims at: a realm, a province of yours, a province of another faith, or nothing. */
export const AIM = { court: 'realm', calm: 'vassal', claim: 'neighbour', drill: null, scout: 'neighbour', lead: null, collect: null, build: 'own', settle: 'own', preach: null, clergy: null, ease: 'foreignFaith' };
const C = () => D.council;

/** A new candidate for a realm's council: kin, a vassal's son, a foreign adventurer, a churchman. */
function candidate(s, r, rng, seat) {
  const kinds = ['kin', 'vassal', 'foreign', 'church'];
  const vs = boundTo(s, r.id);
  let origin = rng.pick(vassalOk(vs) ? kinds : kinds.filter((k) => k !== 'vassal'));
  if (seat === 'chaplain' && rng.chance(0.6)) origin = 'church';
  const from = origin === 'vassal' ? rng.pick(vs).id : origin === 'foreign' ? rng.pick(neighbours(s, r).filter((x) => FAMILY[x.faith] === FAMILY[r.faith]))?.id || null : null;
  const fx = from ? s.realms[from] : r;
  const skill = clamp(Math.round(rng.range(2, 6) + (origin === 'foreign' ? 1.5 : 0) + rng.next() * 2), 1, 8);
  const loy = clamp(C().loy0 + (origin === 'kin' ? C().kinLoy : origin === 'foreign' ? -C().foreignLoy : 0) + rng.range(-10, 10), 0, 100);
  const sex = origin === 'church' ? 'm' : rng.chance(0.85) ? 'm' : 'f';
  const p = { id: `c${s.t}${r.id}${rng.range(0, 99999)}`, seat, origin, from, skill, loy, age: rng.range(22, 55), sex };
  if (r.id === s.player) p.name = rng.pick(namesFor(fx.culture, fx.faith)[sex === 'f' ? 'f' : 'm']);
  return p;
}
const vassalOk = (vs) => vs.length > 0;

/** Every realm's council at the start of the era: a holder for each seat. */
export function seatCouncils(s) {
  for (const r of alive(s)) {
    const rng = streamFor(s.seed, 0, 'council:' + r.id);
    r.council = {};
    for (const seat of SEATS) r.council[seat] = candidate(s, r, rng, seat);
    r.tasks = {};
  }
}

/** The seat's skill for a realm, or the default when the seat is empty. */
export const skillOf = (r, seat) => r.council?.[seat]?.skill ?? C().empty;
/** A councillor's bonus, a little a point above the middle (4). */
const above = (r, seat) => skillOf(r, seat) - 4;

/** Standing bonuses, read by the rules that use them. */
export const councilIncome = (r) => 1 + C().stewardIncome * above(r, 'steward');
export const councilAuth = (r) => C().chaplainAuth * above(r, 'chaplain');
export const councilMarry = (r) => C().chancellorMarry * above(r, 'chancellor');
/** The marshal leads the army when the realm's order says so (war orders' "lead"). */
export const marshalMar = (r) => (r.council?.marshal ? r.council.marshal.skill : D.captainMar);

/** The winter's council: candidates come, councillors age and drift, tasks are carried out. */
export function councilWinter(s, plans) {
  for (const r of alive(s)) {
    if (!r.council) continue;
    const rng = streamFor(s.seed, s.t, 'council:' + r.id);
    // Candidates: one or two a winter, a pool of at most four (the player's are shown).
    r.pool = (r.pool || []).filter((p) => p.age < 70);
    for (let k = 0; k < (rng.chance(0.5) ? 2 : 1); k++) if (r.pool.length < C().pool) r.pool.push(candidate(s, r, rng, rng.pick(SEATS)));
    for (const p of r.pool) p.age += 1;
    // Councillors age, may die, and their loyalty drifts toward what the realm gives them.
    for (const seat of SEATS) {
      const p = r.council[seat];
      if (!p) continue;
      p.age += 1;
      if (p.age > 50 && rng.chance((p.age - 50) * 0.01)) { note(s, r, 'councillor died', { seat, name: p.name }); r.council[seat] = null; continue; }
      const want = C().loy0 + (p.origin === 'kin' ? C().kinLoy : p.origin === 'foreign' ? -C().foreignLoy : 0) + C().loyAuth * (authOf(s, r) - 50) + C().loyDip * (r.ruler.dip - 5);
      p.loy = clamp(p.loy + C().loyDrift * (want - p.loy), 0, 100);
      // A grown heir on the council learns its skill.
      if (p.heir) {
        const h = heirOf(r.ruler);
        if (h && h.name === p.name) { h.trained ||= {}; h.trained[seat] = (h.trained[seat] || 0) + C().heirLearn; } else r.council[seat] = null;
      }
    }
    // Choices: the realm's appointments and tasks, made with its winter plan (a rival's by its
    // policy, the player's from the screen).
    const orders = plans[r.id]?.council;
    if (orders) applyOrders(s, r, orders);
    // Treachery: a councillor under the line may betray, after the rumour (matters.js) has run.
    for (const seat of SEATS) {
      const p = r.council[seat];
      if (!p || p.loy >= C().treachery || !p.rumoured || !rng.chance(C().betray)) continue;
      betray(s, r, seat, p, rng);
    }
    // The tasks.
    for (const seat of SEATS) if (r.council[seat] && r.tasks?.[seat]) doTask(s, r, seat, r.tasks[seat], rng);
  }
}

/** Appointments and tasks: { appoint: { seat: candidateId | 'heir' | null }, tasks: { seat: { id, at } } }. */
function applyOrders(s, r, o) {
  for (const [seat, who] of Object.entries(o.appoint || {})) {
    if (!SEATS.includes(seat)) continue;
    const old = r.council[seat];
    if (who === null) { if (old) dismiss(s, r, seat, old); r.council[seat] = null; continue; }
    if (who === 'heir') {
      const h = heirOf(r.ruler);
      if (!h || !adult(h.age)) { note(s, r, 'refused', { what: 'appoint', why: 'there is no grown heir' }); continue; }
      if (old) dismiss(s, r, seat, old);
      for (const k of SEATS) if (r.council[k]?.heir) r.council[k] = null;
      r.council[seat] = { id: 'heir', seat, origin: 'kin', heir: true, name: h.name, sex: h.sex, age: Math.floor(h.age), skill: clamp(Math.round(4 + (h.trained?.[seat] || 0)), 1, 8), loy: 90 };
      continue;
    }
    const i = (r.pool || []).findIndex((p) => p.id === who);
    if (i < 0) { note(s, r, 'refused', { what: 'appoint', why: 'that candidate has left the court' }); continue; }
    if (old) dismiss(s, r, seat, old);
    const p = r.pool.splice(i, 1)[0];
    r.council[seat] = { ...p, seat };
  }
  for (const [seat, t] of Object.entries(o.tasks || {})) if (SEATS.includes(seat) && (t === null || TASKS[seat].includes(t?.id))) (r.tasks ||= {})[seat] = t;
}

/** A councillor sent away offends those who put them forward. */
export function dismiss(s, r, seat, p) {
  if (p.heir) return;
  if (p.origin === 'vassal' && s.realms[p.from]?.alive) s.realms[p.from].loy = clamp(s.realms[p.from].loy - C().dismissLoy, 0, 100);
  else addAuth(r, -C().dismissAuth);
  if (p.loy < C().treachery) p.grudge = true;
  note(s, r, 'dismissed', { seat, name: p.name, origin: p.origin, from: p.from });
}

/** A disloyal councillor betrays: embezzles, leaks the plans to a foe at war, or sides with a
 *  faction (a vassal's plot, or a foreign court's agent). */
function betray(s, r, seat, p, rng) {
  const foes = s.wars.filter((w) => w.a.includes(r.id) || w.d.includes(r.id));
  const kind = foes.length && rng.chance(0.4) ? 'leak' : p.origin === 'vassal' || p.origin === 'foreign' ? 'faction' : 'embezzle';
  if (kind === 'embezzle') { const g = Math.min(r.gold, C().embezzle * p.skill); r.gold -= g; note(s, r, 'betrayed', { seat, name: p.name, kind, gold: Math.round(g) }); }
  if (kind === 'leak') { for (const w of foes) (w.leaked ||= {})[r.id] = s.t + 2; note(s, r, 'betrayed', { seat, name: p.name, kind }); }
  if (kind === 'faction') {
    const x = s.realms[p.from];
    if (x?.alive && x.over === r.id) x.loy = clamp(x.loy - C().factionLoy, 0, 100);
    else if (x?.alive) { delete r.ties[x.id]; delete x.ties[r.id]; }
    addAuth(r, -C().factionAuth);
    note(s, r, 'betrayed', { seat, name: p.name, kind, from: p.from });
  }
  r.council[seat] = null;   // the betrayer flees the court
}

/** One task, one winter. */
function doTask(s, r, seat, t, rng) {
  const k = skillOf(r, seat), at = t.at;
  switch (t.id) {
    case 'court': if (s.realms[at]?.alive) (r.courted ||= {})[at] = s.t + 4; break;
    case 'calm': { const x = s.realms[at]; if (x?.alive && x.over === r.id) x.loy = clamp(x.loy + C().calmLoy * k, 0, 100); break; }
    case 'claim': if (s.realms[at]?.alive && neighbours(s, r).some((x) => x.id === at)) (r.claims ||= {})[at] = Math.max(r.claims?.[at] || 0, s.t + C().claimTurns); break;
    case 'drill': r.drilled = s.t + 2; break;
    case 'scout': if (s.realms[at]?.alive) (r.scouted ||= {})[at] = s.t + 2; break;
    case 'lead': break;   // read by war.js: the marshal leads while this is the task
    case 'collect': {
      r.gold += C().collectGold * k;
      for (const pid of provsOf(s, r.id)) s.prov[pid].loy = Math.max(0, s.prov[pid].loy - C().collectLoy);
      break;
    }
    case 'build': if (s.prov[at]?.owner === r.id) r.overseen = { at, until: s.t + 2 }; break;
    case 'settle': if (s.prov[at]?.owner === r.id) s.prov[at].loy = clamp(s.prov[at].loy + C().settleLoy * k, 0, 100); break;
    // Preaching moves the faith's zeal only from a prince able to call a holy war: with every
    // chaplain preaching, crusades came 12 a century in a test batch (as the call matter did).
    case 'preach': if (s.zeal[r.faith] !== undefined && r.auth >= D.callAuth) s.zeal[r.faith] = clamp(s.zeal[r.faith] + C().preachZeal, 0, 100); else addAuth(r, C().clergyAuth * k * 0.5); break;
    case 'clergy': addAuth(r, C().clergyAuth * k); break;
    case 'ease': {
      const p = s.prov[at];
      if (p?.owner === r.id && p.faith !== r.faith) {
        p.eased = (p.eased || 0) + C().easeRate * k;
        bump(s);   // the province's weight on the grip changed: the cached load is stale
        if (p.eased >= 100) { p.faith = r.faith; p.eased = 0; note(s, r, 'converted', { at, faith: r.faith }); }
      }
      break;
    }
  }
}

/** The province's faith cost to the grip, eased by the chaplain's work (0 to 1 of it lifted). */
export const easedShare = (p) => Math.min(1, (p.eased || 0) / 100);
