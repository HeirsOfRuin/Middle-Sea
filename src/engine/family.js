// The family's acts (docs/FRAME-envoys.md §2, approved 2026-12-05). Every child is someone to
// place, and each placing costs something now and counts at the succession:
//   marry   a child of D.family.betroth years or more, to another house: ties the houses as the
//           ruler's marriage does, without spending it. A daughter goes to their court and leaves
//           the succession; a son's bride comes to yours. The heir cannot be sent away.
//   tutor   a child under age: one ability grows D.family.tutorGrow a year until grown, for
//           D.family.tutorGold gold a year (skipped in a year the treasury cannot pay)
//   land    a grown son holds a province for the crown: its loyalty aims D.family.landLoy higher
//           and its cost on the grip is D.family.landCost of what it was, while he is content;
//           under partition it is the first of his share, and if he rises it goes with him
//   army    a grown son leads the second army: his martial counts as its general's, and he may
//           fall in a battle it fights
//   church  a son or daughter leaves the succession for good: D.family.churchAuth authority now
// A son placed (land, army, church, wed) does not fret; his contentment mends D.family.mend a
// year. One rule for the player and every rival: the acts are a plan field (`family`, a list)
// carried out in court(); rivals choose them by policy (policy.js, `family`).

import { D } from '../data/tuning.js';
import { FAMILY } from '../data/era1100.js';
import { streamFor } from './rng.js';
import { councilMarry } from './council.js';
import { nTies } from './diplomacy.js';
import { heirOf } from './laws.js';
import { power } from './realm.js';
import { addAuth, adult, christen, inReach, note, provsOf, tied } from './world.js';

export const ACTS = ['marry', 'tutor', 'land', 'army', 'church'];
export const STATS = ['mar', 'stw', 'dip'];
/** A child who has left the succession: given to the church, a daughter wed abroad, or a son
 *  fallen in battle (cleared from the children at the next half-year). */
export const gone = (k) => !!k.church || !!k.dead || (k.sex === 'f' && !!k.wed);
/** A son who has a place, and so does not fret. */
export const placed = (k) => !!(k.land || k.army || k.church || k.wed);
/** The son of the house who holds province `pid`, content enough to steady it, or null. */
export const lordOf = (s, r, pid) => r.ruler.kids.find((k) => k.land === pid && (k.con ?? D.law.con0) >= D.law.riseBelow) || null;
/** The son who leads the second army, or null. */
export const captainOf = (r) => r.ruler.kids.find((k) => k.army && adult(k.age)) || null;

/** Why child `i` cannot be placed by `act` (with `to`, a house or a province or an ability), or null. */
export function actBar(s, r, i, act, to) {
  const k = r.ruler.kids[i], F = D.family;
  if (s.opts?.noFamily) return 'the family acts nowhere in this world';
  if (!k) return 'there is no such child';
  if (k.held) return 'they are held prisoner';
  if (k.church) return 'given to the church';
  if (act === 'church') return null;
  if (act === 'tutor') {
    if (adult(k.age)) return 'only a child under age has a tutor';
    if (!STATS.includes(to)) return 'no such study';
    if (k.tutor === to) return 'already studying it';
    return null;
  }
  if (act === 'marry') {
    if (k.wed) return 'already married';
    if (k.age < F.betroth) return `not before the age of ${F.betroth}`;
    if (k === heirOf(r) && k.sex === 'f') return 'the heir stays at home';
    const x = s.realms[to];
    if (!x || !x.alive || x.id === r.id) return 'there is no such house';
    if (tied(r, x)) return 'your houses are already tied by marriage';
    if (!inReach(s, r, x, 'envoy')) return 'they are beyond your reach';
    if (FAMILY[r.faith] !== FAMILY[x.faith] || FAMILY[r.faith] === 'pagan') return 'they will not marry outside their faith';
    if (nTies(r) >= D.maxTies) return `your house is tied to ${D.maxTies} houses already`;
    if (nTies(x) >= D.maxTies) return `their house is tied to ${D.maxTies} houses already`;
    return null;
  }
  if (k.sex !== 'm' || !adult(k.age)) return 'only a grown son';
  if (act === 'land') {
    if (k.land === to) return 'he holds it already';
    const p = s.prov[to];
    if (!p || p.owner !== r.id) return 'it is not yours';
    if (to === r.capital) return 'the capital stays with the crown';
    if (p.occ) return 'it is occupied';
    if (r.ruler.kids.some((x) => x !== k && x.land === to)) return 'a brother holds it';
    return null;
  }
  if (act === 'army') return k.army ? 'he leads it already' : null;
  return 'no such act';
}
/** The chance a house takes a child's match this winter: the ruler's marriage's own. */
export const matchChance = (s, r, x) => Math.min(1, D.marryAccept + councilMarry(r) + (r.courted?.[x.id] > s.t ? D.council.courtMarry : 0) + (r.feast > s.t ? D.matters.feastMarry : 0));

export function familyAct(s, r, a) {
  const { i, act, to } = a || {};
  const why = actBar(s, r, i, act, to);
  if (why) { note(s, r, 'refused', { what: 'family', why }); return false; }
  const k = r.ruler.kids[i], F = D.family;
  if (act === 'church') {
    for (const f of ['land', 'army', 'tutor', 'named']) delete k[f];
    k.church = true; addAuth(r, F.churchAuth);
    note(s, r, 'to the church', { name: k.name ?? null, sex: k.sex });
  } else if (act === 'tutor') {
    k.tutor = to;
    note(s, r, 'tutor', { name: k.name ?? null, study: to });
  } else if (act === 'land') {
    k.land = to;
    note(s, r, 'given land', { name: k.name ?? null, at: to });
  } else if (act === 'army') {
    for (const x of r.ruler.kids) delete x.army;
    k.army = true;
    note(s, r, 'given army', { name: k.name ?? null });
  } else if (act === 'marry') {
    const x = s.realms[to], rng = streamFor(s.seed, s.t, 'match:' + r.id + ':' + i);
    r.wed = s.t;
    if (!rng.chance(matchChance(s, r, x))) { note(s, r, 'refused', { what: 'family', at: x.id, why: 'they declined the match this winter' }); return false; }
    matchMade(s, r, x, i);
  }
  return true;
}
/** Child `i` of r's house is wed into x's: the houses are tied both ways. A daughter goes to
 *  their court; a son's bride comes to r's. Also a deal's marriage (deals.js), without dice. */
export function matchMade(s, r, x, i) {
  const k = r.ruler.kids[i];
  const until = s.t + D.tieTurns;
  r.ties[x.id] = until; x.ties[r.id] = until;
  k.wed = x.id;
  if (k.sex === 'f') { delete k.tutor; delete k.land; delete k.army; delete k.named; }
  else if (r.id === s.player) k.spouseName = christen(s, r, 'f', x.culture, x.faith, 'match' + i);
  if (power(s, x) > power(s, r)) addAuth(r, D.marryUp);
  note(s, r, 'child wed', { name: k.name ?? null, sex: k.sex, with: x.id });
}

/** At the turn of the year: tutors teach (and are paid), and a son's land that is no longer the
 *  crown's is lost to him. Called from laws.js lawTurn, before the sons fret. */
export function familyYear(s, r) {
  const F = D.family;
  for (const k of r.ruler.kids) {
    if (k.land && (s.prov[k.land]?.owner !== r.id || k.land === r.capital)) delete k.land;
    if (k.tutor) {
      if (adult(k.age) || gone(k)) { delete k.tutor; continue; }
      if (r.gold < F.tutorGold) continue;
      r.gold -= F.tutorGold;
      k[k.tutor] = Math.min(10, (k[k.tutor] ?? 5) + F.tutorGrow);
    }
  }
}
