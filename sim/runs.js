// Shared by gate.js, check.js and the workers: how an arm is built and what a run reports.
import { play } from '../src/engine/turn.js';
import { ladder, great, won } from '../src/engine/legacy.js';
import { provsOf, alive } from '../src/engine/world.js';
import { policy, TEMPERS, policyFor } from '../src/engine/policy.js';
import { met as objMet } from '../src/engine/objectives.js';
import { REALMS } from '../src/data/era.js';
import { FAMILY } from '../src/data/faiths.js';
import { D } from '../src/data/tuning.js';

// Syria and Egypt: where the jihad unified the Muslim houses (Zengi, Nur ad-Din, Saladin).
const LEVANT = ['aleppo', 'damascus', 'homs', 'mosul', 'edessa', 'antioch', 'tripoli', 'tyre', 'acre', 'jaffa', 'jerusalem', 'ascalon', 'cairo', 'alexandria', 'qus'];

/** An arm: { pol: temperament name, parts: overrides, world: model switches, start }. */
export function runArm(arm, seed) {
  const parts = { ...(TEMPERS[arm.pol] || {}), ...(arm.parts || {}) };
  const s = play(seed, { start: arm.start, policy: policy(parts), policyFor, ...(arm.world || {}) });
  if (!s.ended) throw new Error(`${arm.name} seed ${seed}: did not end`);
  if (s.stats.live.length !== s.t || s.t < 1) throw new Error(`${arm.name} seed ${seed}: the clock did not move`);
  return s;
}

const BINS = [0.5, 0.75, 1, 1.25, Infinity];
const bin = (r) => BINS.findIndex((b) => r < b);

/** What one run reports: small, so workers can send thousands. */
export function row(arm, seed, s) {
  const me = s.realms[s.player], h = s.houses[me.house], l = ladder(s);
  const third = Math.floor((2 * D.turns) / 3);
  const succBins = BINS.map(() => [0, 0, 0]);
  for (const x of s.stats.rivalSucc || []) { const b = succBins[bin(x.ratio)]; b[0]++; if (x.lostP + x.lostB > 0) b[1]++; b[2] += x.lostP + x.lostB; }
  const mine = new Set(Object.entries(s.stats.startOwner).filter(([, o]) => o === s.player).map(([p]) => p));
  const others = Object.keys(s.prov).filter((p) => !mine.has(p));
  const changed = others.filter((p) => s.prov[p].owner !== s.stats.startOwner[p]).length / others.length;
  const startRealms = Object.keys(s.stats.startOwner).reduce((acc, p) => acc.add(s.stats.startOwner[p]), new Set());
  startRealms.delete(s.player);
  return {
    arm: arm.name, start: arm.start, seed,
    objMet: me.alive ? (s.objectives?.[me.id] || []).filter((o) => objMet(s, me, o)).length : 0,
    why: s.ended.why, t: s.ended.t, won: won(s), great: great(s),
    legacy: l.mine, rank: l.rank, of: l.of,
    moments: me.moments ? Object.keys(me.moments) : [],   // the house's moments met (moments.js)
    took: me.momentsTaken || {},   // and the answer that was carried out
    met: me.mattersN || {},   // how many of each matter came (matters.js drawMatters)
    parts: (h.parts || [0, 0, 0]).map((x) => x / (Math.max(h.start, D.legacyBase) * D.turns)),
    startHeld: mine.size, endHeld: me.alive ? provsOf(s, me.id).length : 0, maxHeld: s.stats.maxHeld,
    succ: s.stats.successions.map((x) => [Math.round(x.ratio * 100) / 100, x.lostP, x.lostB, x.answer]),
    revoltCards: s.stats.revoltCards || 0,
    boons: s.stats.boons || [],
    succBins,
    aliveAtThird: s.ended.why === 'era' || s.ended.t > third,
    crisisLast: s.stats.crises.some((c) => c.t >= third),
    crisisKinds: s.stats.crises.filter((c) => c.t >= third).reduce((a, c) => ((a[c.kind] = (a[c.kind] || 0) + 1), a), {}),
    changed,
    startDead: [...startRealms].filter((id) => !s.realms[id].alive).length / startRealms.size,
    newAlive: alive(s).filter((r) => !startRealms.has(r.id) && r.id !== s.player).length,
    wars: s.stats.wars, warsWon: s.stats.warsWon, warsLost: s.stats.warsLost, annexed: s.stats.annexed,
    bound: s.stats.bound, unions: s.stats.unions, revolts: s.stats.revolts, lostToRevolt: s.stats.lostToRevolt,
    ends: s.stats.ends,
    holy: ['latin', 'sunni'].map((f) => { const h = s.stats.holy.filter((x) => x.faith === f); return [h.length, h.filter((x) => x.ok).length]; }),
    byzCalls: s.stats.holy.filter((x) => x.by === 'orthodox').length,
    called: s.stats.called, answers: s.stats.answers, jerChanges: s.stats.jerChanges,
    muslimHouses: [LEVANT.filter((p) => FAMILY[REALMS[s.stats.startOwner[p]]?.faith] === 'muslim').map((p) => s.stats.startOwner[p]), LEVANT.filter((p) => FAMILY[s.realms[s.prov[p].owner].faith] === 'muslim').map((p) => s.prov[p].owner)].map((a) => new Set(a).size),
    orderMenMax: s.stats.orderMenMax, patronOf: s.stats.patronOf,
    posts: s.stats.posts || 0, coalitions: s.stats.coalitions || 0, plots: s.stats.plots || 0,
    built: s.stats.built, walls: s.stats.walls || 0, crusades: s.stats.crusades,
    // A ruler taken in battle (captive.js): the player's rulers taken, and the world's captivities.
    taken: s.stats.taken || 0, capt: s.stats.capt || {},
  };
}
