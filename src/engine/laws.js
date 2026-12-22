// The laws of succession (docs/FRAME-envoys.md §1, approved 2026-12-05). Four customs decide who
// takes the crown and what the others get:
//   part  partition: the eldest son is heir; up to D.law.shares younger grown sons each take a
//         share on the realm's edge, as a realm of the house bound to the eldest
//   sen   seniority: the eldest grown man of the house (a brother, an uncle) before a son
//   des   designation: the son the ruler names; the eldest if none is named
//   eld   the eldest son, then the eldest daughter (the rule before the laws)
// Every realm starts with its custom of 1100 (era1100.js CUSTOMS). A grown son who is neither
// heir nor promised a share loses contentment each year; at the succession one under
// D.law.riseBelow may rise and take a province. A ruler may change the law once a reign: it takes
// D.law.changeTurns half-years, costs authority at the start, lowers every province's loyalty
// while it runs, and dies with the ruler. Partition and seniority are old customs, and leaving
// one needs the crown's hold (holdOf): the learning to write a new law, a firm crown and a
// settled reign (the author, 2026-12-05: "it should stay longer. But not be stuck"). One rule
// for the player and every rival.

import { D } from '../data/tuning.js';
import { customOf } from '../data/era.js';
import { streamFor } from './rng.js';
import { ADJ, hops } from './geo.js';
import { newRealm } from './realm.js';
import { familyYear, gone, placed } from './family.js';
import { margin } from './authority.js';
import { has } from './tech.js';
import { ADVANCES } from '../data/advances.js';
import { addAuth, adult, annual, bindTo, christen, clamp, isWinter, note, provsOf } from './world.js';

export const LAWS = ['part', 'sen', 'des', 'eld'];
export const lawOf = (r) => r.law || 'eld';
/** The custom a realm starts with: its 1100 custom, or by its faith and culture. A world with
 *  the laws switched off (sim/check.js noLaws) keeps the eldest son's law everywhere. */
export const startLaw = (s, id, faith, culture) => (s.opts?.noLaws ? 'eld' : customOf(id, faith, culture));

/** A child's three abilities, rolled at birth from the child's own stream. */
export function giftKid(k, rng) { k.mar = rng.range(2, 8); k.stw = rng.range(2, 8); k.dip = rng.range(2, 8); return k; }
export const gifts = (k) => (k.mar ?? 5) + (k.stw ?? 5) + (k.dip ?? 5);

/** Who takes the crown if the ruler dies now, by the realm's law. */
export function heirOf(r) {
  const ru = r.ruler, law = lawOf(r);
  if (law === 'sen' && r.senior) return r.senior;
  if (law === 'des') { const named = ru.kids.find((k) => k.named && k.sex === 'm' && !gone(k)); if (named) return named; }
  // A child given to the church, or a daughter wed abroad, has left the succession (family.js).
  const grown = (sex) => ru.kids.filter((k) => k.sex === sex && !gone(k)).sort((a, b) => b.age - a.age)[0];
  return grown('m') || grown('f') || null;
}

/** Under partition, the shares the younger grown sons would take if the ruler died now: for each
 *  (eldest first) the open province furthest from the capital, and under a realm of D.law.twoFrom
 *  provinces or more a neighbour of it too. The heir keeps the capital and at least half. One
 *  function for succeed() and the Family page. */
export function sharesOf(s, r, heir = heirOf(r)) {
  if (lawOf(r) !== 'part' || !heir || heir.senior || heir.sex !== 'm') return [];
  const sons = r.ruler.kids.filter((k) => k !== heir && k.sex === 'm' && adult(k.age) && !gone(k)).sort((a, b) => b.age - a.age).slice(0, D.law.shares);
  if (!sons.length) return [];
  const all = provsOf(s, r.id), size = all.length >= D.law.twoFrom ? 2 : 1;
  const open = new Set(all.filter((pid) => pid !== r.capital && !s.prov[pid].occ));
  const far = (a, b) => hops(r.capital, b) - hops(r.capital, a) || (a < b ? -1 : 1);
  let room = Math.floor(all.length / 2);
  const out = [];
  for (const son of sons) {
    if (room < 1) break;
    // A son who holds land for the crown takes it as the first of his share (family.js).
    const first = son.land && open.has(son.land) ? son.land : [...open].sort(far)[0];
    if (!first) break;
    const pids = [first]; open.delete(first);
    if (size === 2 && room >= 2) {
      const next = ADJ[first].filter((p) => open.has(p)).sort(far)[0];
      if (next) { pids.push(next); open.delete(next); }
    }
    room -= pids.length;
    out.push({ son, pids });
  }
  return out;
}

/** The sons who may rise if the ruler died now, each with his chance: grown, not the heir, not
 *  taking a share. Under seniority the sons are passed over at the death, and lose D.law.passed. */
export function risersOf(s, r, heir = heirOf(r), shares = sharesOf(s, r, heir)) {
  if (s.opts?.noLaws) return [];
  const placed = new Set(shares.map((x) => x.son));
  return r.ruler.kids.filter((k) => k !== heir && k.sex === 'm' && adult(k.age) && !placed.has(k) && !gone(k)).map((k) => {
    const con = (k.con ?? D.law.con0) - (heir?.senior ? D.law.passed : 0);
    return { son: k, con, chance: clamp((D.law.riseBelow - con) / D.law.riseScale, 0, 1) };
  }).filter((x) => x.chance > 0);
}

/** Each half-year: the senior kinsman under seniority (made when the house has kin, aged, and
 *  mortal), a change of law that comes to term, and at the turn of the year the sons' fretting. */
export function lawTurn(s, r) {
  if (r.lawChange && s.t >= r.lawChange.until) {
    r.law = r.lawChange.to; delete r.lawChange;
    note(s, r, 'law changed', { law: r.law });
  }
  if (lawOf(r) === 'sen' && r.kin > 0) {
    const rng = streamFor(s.seed, s.t, 'senior:' + r.id);
    if (r.senior) {
      r.senior.age += 0.5;
      // The kin are a pool, as under every other law: when the eldest dies, the next eldest of
      // them is senior at the next half-year. Taking him from the kin made seniority houses die
      // out (Hungary, seed 23768: its one kinsman dead in the first half-year, the line ended by
      // turn 32).
      if (rng.chance(annual(r.senior.age) / 2)) { note(s, r, 'kinsman died', { name: r.senior.name ?? null }); delete r.senior; }
    } else {
      r.senior = giftKid({ age: Math.max(20, r.ruler.age - rng.range(2, 12)), sex: 'm', senior: true }, rng);
      if (r.id === s.player) r.senior.name = christen(s, r, 'm', r.culture, r.faith, 'senior');
    }
  } else if (r.senior) delete r.senior;
  if (!isWinter(s)) return;
  if (!s.opts?.noFamily) familyYear(s, r);
  if (s.opts?.noLaws) return;
  const heir = heirOf(r), law = lawOf(r);
  const sons = r.ruler.kids.filter((k) => k !== heir && k.sex === 'm' && adult(k.age) && !gone(k)).sort((a, b) => b.age - a.age);
  // A son wed abroad mends (family.js); one promised a share under partition waits; one who holds
  // land or leads the army frets at D.family.placedFret of the rate (a place is not the crown: with
  // a place stopping the fret outright, sons rose in 0.06 of a century's realms against 1.53
  // without the acts, 40 runs each, and the laws lost their weight); the rest fret.
  const fret = D.law.fret[law];
  sons.forEach((k, i) => { k.con = clamp((k.con ?? D.law.con0) + (k.wed ? D.family.mend : law === 'part' && i < D.law.shares ? 0 : placed(k) ? -fret * D.family.placedFret : -fret), 0, 100); });
}

/** Partition and seniority are the old customs; the eldest son's law and designation need a
 *  crown that holds the realm together. */
export const OLD = ['part', 'sen'];
/** What leaving an old custom needs, each with what the realm has now: the learning (Roman and
 *  canon law, or the madrasa), a firm crown (authority over its load by D.law.holdMargin) and a
 *  settled reign (D.law.holdYears crowned; a ruler of 1100 counts from 1100). One function for
 *  lawBar, the policy and the Family page. */
export function holdOf(s, r) {
  const m = margin(s, r), years = (s.t - (r.crowned ?? 0)) / 2;
  return [
    { id: 'learning', met: Object.keys(r.tech || {}).some((id) => ADVANCES[id]?.fx.learned) },
    { id: 'crown', met: m >= D.law.holdMargin, have: Math.floor(m), want: D.law.holdMargin },
    { id: 'reign', met: years >= D.law.holdYears, have: Math.floor(years), want: D.law.holdYears },
  ];
}
/** Why the law cannot be changed to `to` now, or null. */
export function lawBar(s, r, to) {
  if (s.opts?.noLaws) return 'the laws are fixed in this world';
  if (!LAWS.includes(to)) return 'no such law';
  if (to === lawOf(r)) return 'it is already the law';
  if (r.lawChange) return 'a change of law is already under way';
  if (r.lawTried !== undefined && !(r.lawTried < (r.crowned ?? -1))) return 'the law can be changed once a reign';
  if (r.auth < D.law.changeAuth) return `it needs ${D.law.changeAuth} authority`;
  if (OLD.includes(lawOf(r)) && !OLD.includes(to)) {
    const no = holdOf(s, r).find((x) => !x.met);
    if (no) return no.id === 'learning' ? 'the old custom holds until the realm knows Roman and canon law or the madrasa'
      : no.id === 'crown' ? `the old custom holds until authority stands ${D.law.holdMargin} above its load (now ${no.have})`
      : `the old custom holds until the ruler has reigned ${D.law.holdYears} years (now ${no.have})`;
  }
  return null;
}
export function beginLaw(s, r, to) {
  const why = lawBar(s, r, to);
  if (why) { note(s, r, 'refused', { what: 'law', why }); return false; }
  addAuth(r, -D.law.changeAuth);
  r.lawChange = { to, until: s.t + D.law.changeTurns }; r.lawTried = s.t;
  note(s, r, 'law begun', { law: to, until: r.lawChange.until });
  return true;
}

/** Why son `i` (an index into the ruler's children) cannot be named heir now, or null. */
export function nameBar(s, r, i) {
  const k = r.ruler.kids[i];
  if (lawOf(r) !== 'des') return 'only under designation';
  if (!k || k.sex !== 'm') return 'only a son can be named';
  if (heirOf(r) === k) return 'he is already the heir';
  if (r.auth < D.law.nameAuth) return `it needs ${D.law.nameAuth} authority`;
  return null;
}
export function nameHeir(s, r, i) {
  const why = nameBar(s, r, i);
  if (why) { note(s, r, 'refused', { what: 'name', why }); return false; }
  const k = r.ruler.kids[i];
  for (const x of r.ruler.kids) {
    if (x.named) delete x.named;
    if (x !== k && x.sex === 'm' && x.age > k.age) x.con = clamp((x.con ?? D.law.con0) - D.law.passed, 0, 100);
  }
  k.named = true;
  addAuth(r, -D.law.nameAuth);
  note(s, r, 'heir named', { name: k.name ?? null });
  return true;
}

/** At a succession, before the new ruler is crowned: the shares are carved out as realms bound
 *  to the realm, and the sons who rise take a province each, as a revolt does. Returns the sons
 *  placed (they do not join the kin) and what happened, for the crown card and the note. */
export function divide(s, r, heir) {
  const rng = streamFor(s.seed, s.t, 'sons:' + r.id);
  const shares = sharesOf(s, r, heir), risers = risersOf(s, r, heir, shares);
  const gone = new Set(), made = [], rose = [];
  const crown = (nr, son) => {
    const ru = nr.ruler; ru.age = son.age;
    if (son.mar != null) { ru.mar = Math.round(son.mar); ru.stw = Math.round(son.stw); ru.dip = Math.round(son.dip); }
    nr.law = lawOf(r);
  };
  for (const { son, pids } of shares) {
    const nr = newRealm(s, pids, rng, 'share');
    crown(nr, son); bindTo(s, nr, r.id, D.law.shareLoy);
    gone.add(son); made.push({ id: nr.id, name: son.name ?? null, pids });
  }
  for (const x of risers) {
    if (!rng.chance(x.chance)) continue;
    // He takes the land he holds for the crown, or else the province least loyal.
    const mine = (p) => s.prov[p]?.owner === r.id && p !== r.capital && !s.prov[p].occ;
    const pid = x.son.land && mine(x.son.land) ? x.son.land : provsOf(s, r.id).filter(mine).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1))[0];
    if (!pid) break;
    const nr = newRealm(s, [pid], rng, 'son');
    crown(nr, x.son);
    gone.add(x.son); rose.push({ id: nr.id, name: x.son.name ?? null, pid });
  }
  if (r.lawChange) { note(s, r, 'law died', { law: r.lawChange.to }); delete r.lawChange; }
  return { gone, made, rose };
}
