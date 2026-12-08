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
import { authOf, heirOf, margin } from './authority.js';
import { manpower, power, byPower } from './realm.js';
import { canAttack } from './war.js';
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
  const p = { id: `c${s.t}${r.id}${rng.range(0, 99999)}`, seat, origin, from, skill, loy, age: rng.range(C().ageMin, C().ageMax), sex };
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

/** The council's turn. Every turn: appointments, orders and the seats' tasks. At the turn of the
 *  year (winter): candidates come, councillors age, drift and may betray. */
export function councilTurn(s, plans) {
  const newYear = s.t % 2 === 0;
  for (const r of alive(s)) {
    if (!r.council) continue;
    const rng = streamFor(s.seed, s.t, 'council:' + r.id);
    if (newYear) yearOf(s, r, rng);
    // Choices: the realm's appointments and tasks, made with its plan (a rival's by its policy,
    // the player's from the screen).
    const orders = plans[r.id]?.council;
    if (orders) applyOrders(s, r, orders);
    // Treachery: a councillor under the line may betray, after the rumour (matters.js) has run.
    if (newYear) for (const seat of SEATS) {
      const p = r.council[seat];
      if (!p || p.loy >= C().treachery || !p.rumoured || !rng.chance(C().betray)) continue;
      betray(s, r, seat, p, rng);
    }
    // A seat with no task works by judgement (the same rule the rivals' councils use); the
    // player's seats do, unless given an order, and an order ends itself when its goal is met.
    if (r.id === s.player) {
      const own = judgement(s, r, JUDGE).tasks;
      for (const seat of SEATS) {
        const t = r.tasks?.[seat];
        if (t?.order && orderDone(s, r, t)) { note(s, r, 'order done', { seat, task: t.id, at: t.at ?? null, name: r.council[seat]?.name || null }); delete r.tasks[seat]; }
        if (!r.tasks?.[seat]) (r.tasks ||= {})[seat] = { ...own[seat], judged: true };
      }
    }
    for (const seat of SEATS) if (r.council[seat] && r.tasks?.[seat]) doTask(s, r, seat, r.tasks[seat], rng);
    // Judged tasks are judged again next turn.
    if (r.id === s.player) for (const seat of SEATS) if (r.tasks?.[seat]?.judged) delete r.tasks[seat];
  }
}
/** The year's reckoning for one council. */
function yearOf(s, r, rng) {
  {
    // Candidates: one or two a year, a pool of at most four (the player's are shown).
    r.pool = (r.pool || []).filter((p) => p.age < 70);
    // An empty seat with no one waiting for it draws the next arrival, and makes room in a full
    // pool: the oldest of a seat with the most waiting leaves. The author, 2026-12-08: "If the
    // council dies, there can be times where I have no one to replace them. And sometimes for
    // years." Each arrival came for a seat at random into a pool of four, so a pool full of other
    // seats' men kept an empty seat empty until they aged out at 70.
    for (let k = 0, n = rng.chance(0.5) ? 2 : 1; k < n; k++) {
      const want = SEATS.find((x) => !r.council[x] && !r.pool.some((p) => p.seat === x));
      if (r.pool.length >= C().pool) {
        if (!want) continue;
        const most = SEATS.map((x) => [x, r.pool.filter((p) => p.seat === x).length]).sort((a, b) => b[1] - a[1])[0][0];
        const old = r.pool.filter((p) => p.seat === most).sort((a, b) => b.age - a.age || (a.id < b.id ? -1 : 1))[0];
        r.pool.splice(r.pool.indexOf(old), 1);
      }
      r.pool.push(candidate(s, r, rng, want || rng.pick(SEATS)));
    }
    for (const p of r.pool) p.age += 1;
    // Councillors age, may die, and their loyalty drifts toward what the realm gives them.
    for (const seat of SEATS) {
      const p = r.council[seat];
      if (!p) continue;
      p.age += 1;
      if (p.age > C().dieFrom && rng.chance((p.age - C().dieFrom) * C().dieRate)) { note(s, r, 'councillor died', { seat, name: p.name, who: r.id, age: p.age }); r.council[seat] = null; continue; }
      const want = C().loy0 + (p.origin === 'kin' ? C().kinLoy : p.origin === 'foreign' ? -C().foreignLoy : 0) + C().loyAuth * (authOf(s, r) - 50) + C().loyDip * (r.ruler.dip - 5);
      p.loy = clamp(p.loy + C().loyDrift * (want - p.loy), 0, 100);
      // A grown heir on the council learns its skill.
      if (p.heir) {
        const h = heirOf(r);
        if (h && h.name === p.name) { h.trained ||= {}; h.trained[seat] = (h.trained[seat] || 0) + C().heirLearn; } else r.council[seat] = null;
      }
    }
  }
}

/** How the player's councillors judge when left alone: as a careful rival's would, except that
 *  they press no claim and preach no holy war, which are the ruler's to order. */
const JUDGE = { war: 'careful', holyCall: false };
/** What a seat of the player's council is doing now: an order (with its goal), or its own
 *  judgement, the same rule councilTurn applies. For the screen. */
export function seatTask(s, r, seat) {
  const t = r.tasks?.[seat];
  if (t?.order) return { id: t.id, at: t.at, order: true, from: t.from };
  return r.council?.[seat] ? { ...judgement(s, r, JUDGE).tasks[seat], judged: true } : null;
}

/** What each seat would do now by its own judgement, and what it would aim at: the rule every
 *  rival's council follows (policy.js councilChoice, with its temperament as `o`), and the
 *  player's seats when no order is given. */
export function judgement(s, r, o = {}) {
  const m = margin(s, r), tasks = {};
  const own = provsOf(s, r.id).filter((p) => !s.prov[p].occ);
  const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
  const shaky = boundTo(s, r.id).filter((b) => b.loy < 60).sort((a, b) => a.loy - b.loy || (a.id < b.id ? -1 : 1))[0];
  const prey = o.war !== 'never' && o.war !== 'careful' ? byPower(s, neighbours(s, r).filter((x) => canAttack(s, r, x) && !tied(r, x)), 1)[0] : null;
  const match = byPower(s, alive(s).filter((x) => x.id !== r.id && !tied(r, x) && FAMILY[x.faith] === FAMILY[r.faith] && hops(r.capital, x.capital) <= 6), -1)[0];
  tasks.chancellor = shaky ? { id: 'calm', at: shaky.id } : prey && m > D.strategicRoom ? { id: 'claim', at: prey.id } : match ? { id: 'court', at: match.id } : { id: 'calm', at: null };
  tasks.marshal = atWar && (r.council.marshal?.skill || 0) > r.ruler.mar ? { id: 'lead' } : { id: 'drill' };
  const restless = own.filter((p) => s.prov[p].loy < 55).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1))[0];
  const cheap = own.filter((p) => s.prov[p].dev < D.devMax).sort((a, b) => s.prov[a].dev - s.prov[b].dev || (a < b ? -1 : 1))[0];
  tasks.steward = restless ? { id: 'settle', at: restless } : r.gold < 30 ? { id: 'collect' } : cheap ? { id: 'build', at: cheap } : { id: 'collect' };
  const other = own.filter((p) => s.prov[p].faith !== r.faith).sort((a, b) => s.prov[b].dev - s.prov[a].dev || (a < b ? -1 : 1))[0];
  tasks.chaplain = other ? { id: 'ease', at: other } : m < 10 ? { id: 'clergy' } : o.holyCall ? { id: 'preach' } : { id: 'clergy' };
  return { tasks, aims: { own, shaky, prey, match, restless, cheap, other } };
}

/** An order's goal, met: the order ends and the seat goes back to its judgement. A task with no
 *  goal of its own (collect, scout, win the clergy) runs for a year (C().orderTurns). */
export function orderDone(s, r, t) {
  const x = s.realms[t.at], p = s.prov[t.at];
  const atWar = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
  switch (t.id) {
    case 'court': return !x?.alive || tied(r, x);
    case 'calm': return !x?.alive || x.over !== r.id || x.loy >= C().goalLoy;
    case 'claim': return !x?.alive || (r.claims?.[t.at] ?? -1) > s.t;
    case 'drill': return !atWar && r.men >= manpower(s, r.id);
    case 'lead': return !atWar;
    case 'build': return p?.owner !== r.id || p.dev > (t.dev0 ?? p.dev) || p.dev >= D.devMax;
    case 'settle': return p?.owner !== r.id || p.loy >= C().goalLoy;
    case 'preach': return s.zeal[r.faith] === undefined || s.zeal[r.faith] >= D.zealCall || s.wars.some((w) => w.holy === r.faith);
    case 'ease': return p?.owner !== r.id || p.faith === r.faith;
    default: return s.t - (t.from ?? s.t) >= C().orderTurns;
  }
}

/** Appointments and tasks: { appoint: { seat: candidateId | 'heir' | 'any' | null }, tasks: { seat: { id, at } } }.
 *  'any' seats someone found at court, drawn as a candidate is, in an empty seat no candidate
 *  waits for (the author, 2026-12-08: "a button for a random councilor if no named ones are
 *  available"). */
function applyOrders(s, r, o) {
  for (const [seat, who] of Object.entries(o.appoint || {})) {
    if (!SEATS.includes(seat)) continue;
    const old = r.council[seat];
    if (who === null) { if (old) dismiss(s, r, seat, old); r.council[seat] = null; continue; }
    if (who === 'any') {
      if (old || (r.pool || []).some((p) => p.seat === seat)) { note(s, r, 'refused', { what: 'appoint', why: old ? 'the seat is held' : 'a candidate waits for that seat' }); continue; }
      const p = candidate(s, r, streamFor(s.seed, s.t, 'any:' + r.id + ':' + seat), seat);
      r.council[seat] = p;
      note(s, r, 'seated', { seat, name: p.name || null });
      continue;
    }
    if (who === 'heir') {
      const h = heirOf(r);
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
  for (const [seat, t] of Object.entries(o.tasks || {})) {
    if (!SEATS.includes(seat) || !(t === null || TASKS[seat].includes(t?.id))) continue;
    // The player's task is an order: it stands until its goal is met (orderDone), or is lifted
    // (null), and the seat goes back to its judgement. A rival's is its policy's, every turn.
    if (r.id === s.player) { if (t === null) delete (r.tasks ||= {})[seat]; else (r.tasks ||= {})[seat] = { id: t.id, at: t.at ?? null, order: true, from: s.t, ...(s.prov[t.at] ? { dev0: s.prov[t.at].dev } : {}) }; }
    else (r.tasks ||= {})[seat] = t;
  }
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
