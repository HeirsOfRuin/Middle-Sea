// Pacts between houses (the author, 2026-12-02: "There should be a diplomacy screen for
// alliances, non aggression pacts, etc."; "Alliances and pacts"). Two kinds:
//   alliance  each joins when the other is attacked; refusing the call costs authority and ends it
//   nap       a pact of peace: no war between them while it lasts; breaking it costs authority,
//             adds to the breaker's infamy, and every house thinks worse of it for years
// One rule for the player and every rival (game-building rule 7): a realm offers a pact as a
// decision (d.pact), the other side answers by its attitude, a rival on the spot and the player
// on a card (cards.js).

import { obedience } from './late.js';
import { FAMILY } from '../data/faiths.js';
import { D } from '../data/tuning.js';
import { power } from './realm.js';
import { addAuth, addCard, alive, inReach, neighbours, note, tied } from './world.js';

const P = () => D.pact;
const live = (s, p) => p.until > s.t && s.realms[p.a]?.alive && s.realms[p.b]?.alive;
// The pacts each realm is in, worked out once a turn (and again when one is sealed or ended): a
// speed-up only, read by power() for every realm many times a turn.
const INDEX = new WeakMap();
function byRealm(s) {
  const key = `${s.t}|${s.pactVer || 0}`;
  let c = INDEX.get(s);
  if (!c || c.key !== key) {
    c = { key, by: new Map() };
    for (const p of s.pacts || []) if (live(s, p)) for (const id of [p.a, p.b]) { if (!c.by.has(id)) c.by.set(id, []); c.by.get(id).push(p); }
    INDEX.set(s, c);
  }
  return c.by;
}
/** Every pact a realm is in now. */
export const pactsOf = (s, id) => (byRealm(s).get(id) || []).filter((p) => live(s, p));
/** The pact of a kind between two realms (either kind if none named), or null. */
export const pactWith = (s, a, b, kind = null) => pactsOf(s, a).find((p) => (!kind || p.kind === kind) && (p.a === b || p.b === b)) || null;
/** A realm's allies now. */
export const alliesOf = (s, id) => pactsOf(s, id).filter((p) => p.kind === 'alliance').map((p) => (p.a === id ? p.b : p.a));
const atWar = (s, a, b) => s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));

/** What x thinks of r, as a number and its parts (the screen shows the parts). */
export function attitude(s, x, r) {
  const A = P().att, parts = [];
  const add = (why, v) => { if (v) parts.push({ why, v: Math.round(v) }); };
  add('tied by marriage', tied(r, x) ? A.tie : 0);
  add(FAMILY[x.faith] === FAMILY[r.faith] ? 'the same faith' : 'another faith', FAMILY[x.faith] === FAMILY[r.faith] ? A.family : A.otherFaith);
  add('allies', pactWith(s, x.id, r.id, 'alliance') ? A.ally : 0);
  add('a pact of peace', pactWith(s, x.id, r.id, 'nap') ? A.nap : 0);
  add('at war', atWar(s, x.id, r.id) ? A.war : 0);
  add('a truce after a war', (s.truce[[r.id, x.id].sort().join('|')] ?? -1) > s.t ? A.truce : 0);
  add('it has grown by conquest', A.infamy * (r.infamy || 0));
  add('it broke a pact', r.broke !== undefined && s.t - r.broke < P().brokenTurns ? -P().brokenAtt : 0);
  // A deed it remembers (matters.js remember): a raid on its land, a match without a dowry.
  const deed = x.mind?.[r.id];
  if (deed && deed.until > s.t) add(deed.why, deed.v);
  // A common foe: x's strongest neighbour, stronger than x, that r also borders.
  const px = power(s, x), pr = power(s, r);
  const foe = neighbours(s, x).filter((y) => y.id !== r.id && power(s, y) > px).sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
  add('a common foe', foe && neighbours(s, r).some((y) => y.id === foe.id) ? A.threat : 0);
  // A strong friend is welcome; a strong neighbour is feared.
  const near = neighbours(s, x).some((y) => y.id === r.id);
  add(near && pr > 1.5 * px ? 'a strong neighbour' : 'its strength', near && pr > 1.5 * px ? A.fear : A.stronger * Math.max(0, Math.min(1, pr / Math.max(1, px) - 1)));
  add("its ruler's diplomacy", A.dip * (r.ruler.dip - 5));
  const ob = obedience(s, x, r);
  add(ob > 0 ? 'one obedience' : 'the other pope', ob);
  return { score: parts.reduce((a, p) => a + p.v, 0), parts };
}

/** Why r cannot offer x a pact of this kind now, or null. */
export function cannotPact(s, r, x, kind) {
  if (!x || !x.alive || x.id === r.id) return 'there is no such house';
  if (r.over === x.id || x.over === r.id || (r.over && r.over === x.over)) return 'you are bound to each other already';
  if (atWar(s, r.id, x.id)) return 'you are at war with them';
  if (pactWith(s, r.id, x.id, kind)) return 'you have that pact already';
  if (!inReach(s, r, x, 'envoy')) return 'they are beyond your reach: no land, vassal or trading post of yours within four days\' road';
  const n = (id) => pactsOf(s, id).filter((p) => p.kind === kind).length;
  const max = kind === 'alliance' ? P().maxAlliances : P().maxNaps;
  if (n(r.id) >= max) return `you keep ${max} ${kind === 'alliance' ? 'alliances' : 'pacts of peace'} already`;
  if (n(x.id) >= max) return `they keep ${max} ${kind === 'alliance' ? 'alliances' : 'pacts of peace'} already`;
  if ((r.asked?.[x.id] ?? -99) > s.t - P().cooldown) return 'you asked them lately; ask again in a few years';
  return null;
}
/** What x needs to think of r to take the pact: less for a pact of peace with a stronger realm. */
export function needOf(s, r, x, kind) {
  return P().need[kind] - (kind === 'nap' && power(s, r) > power(s, x) ? P().napStronger : 0);
}
/** Whether x takes the pact r offers: by what it thinks of r, without dice (deals.js; the
 *  author approved deals without dice, 2026-12-05). */
export const pactTaken = (s, r, x, kind) => attitude(s, x, r).score >= needOf(s, r, x, kind);
/** The chance x takes the pact, 0 to 1 (kept for the rivals' judgement of whom to ask). */
export function chanceOf(s, r, x, kind) {
  return Math.max(0, Math.min(P().chanceMax, 0.5 + (attitude(s, x, r).score - needOf(s, r, x, kind)) / P().chanceSpread));
}

/** r offers x a pact (d.pact). A rival answers on the spot, by what it thought of r on the
 *  half-year as r saw it (`taken`, turn.js); the player answers on a card. */
export function offerPact(s, r, x, kind, taken) {
  if (s.opts.noPacts) return;
  const why = cannotPact(s, r, x, kind);
  if (why) return note(s, r, 'refused', { what: 'pact', at: x?.id, why });
  (r.asked ||= {})[x.id] = s.t;
  if (x.id === s.player) return addCard(s, { kind: 'pact', pact: kind, from: r.id });
  if (!(taken ?? pactTaken(s, r, x, kind))) return note(s, r, 'pact declined', { who: x.id, pact: kind });
  seal(s, r, x, kind);
}
export function seal(s, r, x, kind) {
  (s.pacts ||= []).push({ kind, a: r.id, b: x.id, t0: s.t, until: s.t + (kind === 'alliance' ? P().allianceTurns : P().napTurns) });
  s.pactVer = (s.pactVer || 0) + 1;
  note(s, r, 'pact', { who: x.id, pact: kind }); note(s, x, 'pact', { who: r.id, pact: kind });
}
/** The player's answer to a pact offered on a card. */
export function resolvePact(s, r, c, ans) {
  const x = s.realms[c.from];
  if (ans === 'accept' && x?.alive && !cannotPactAnswer(s, x, r, c.pact)) return seal(s, x, r, c.pact);
  if (x?.alive) note(s, r, 'pact refused', { who: x.id, pact: c.pact });
}
const cannotPactAnswer = (s, x, r, kind) => { const ask = x.asked; delete x.asked; const why = cannotPact(s, x, r, kind); x.asked = ask; return why; };

/** A pact ended: by the war of one on the other (broken), or by refusing an ally's call. */
export function endPact(s, p, by, why) {
  p.until = s.t;
  s.pactVer = (s.pactVer || 0) + 1;
  const r = s.realms[by];
  if (!r) return;
  if (why === 'broken') { addAuth(r, -P().breakAuth); r.infamy = (r.infamy || 0) + P().breakInfamy; r.broke = s.t; }
  if (why === 'refused') addAuth(r, -P().refuseAuth);
  const other = p.a === by ? p.b : p.a;
  note(s, r, 'pact ended', { who: other, pact: p.kind, why }); note(s, s.realms[other], 'pact ended', { who: by, pact: p.kind, why: why === 'broken' ? 'they broke it' : 'they would not come' });
}
/** Pacts that have run out or whose houses are gone are dropped from the record. */
export function tidyPacts(s) {
  if (s.pacts?.length) { s.pacts = s.pacts.filter((p) => live(s, p)); s.pactVer = (s.pactVer || 0) + 1; }
}
/** The houses r can offer pacts to: within reach of an alliance, not r's own vassals. */
export const pactable = (s, r) => alive(s).filter((x) => x.id !== r.id && x.over !== r.id && r.over !== x.id && inReach(s, r, x, 'envoy'));
