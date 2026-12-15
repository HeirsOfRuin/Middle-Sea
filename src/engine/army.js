// Men-at-arms (docs/FRAME-army.md, approved 2026-11-30). The author: "I also want to add
// recruitment of troops, like CK3. It was a good management system for it".
//
// A realm's army is its levy (r.men, raised from the land, as before) and its regiments of
// men-at-arms (r.maa: [{ id, type, men }], 0.5 thousand men at full strength), bought with gold
// and kept with gold. In a battle a regiment's man is worth more or less than a levyman by the
// plan his side fights with (data/army.js TYPES), and less where the enemy brings the type that
// beats his. Every realm recruits by the same rules; the player at court, rivals by policy.

import { armyOf, troopNames, TYPES } from '../data/army.js';
import { D } from '../data/tuning.js';
import { note, provsOf } from './world.js';
import { cheapFor, realmFx } from './tech.js';

const A = () => D.army;
export const regimentsOf = (r) => r.maa || [];
export const maaMen = (r) => regimentsOf(r).reduce((a, m) => a + m.men, 0);

/** How many regiments a realm may keep: a base, one for every two provinces, one more for a
 *  marshal of skill 6 or better (council.js). */
export function slots(s, r) {
  return A().slots + Math.floor(provsOf(s, r.id).length / 2) + ((r.council?.marshal?.skill || 0) >= 6 ? 1 : 0) + realmFx(s, r, 'slots');
}
/** A type's price for a realm: its own culture's type is cheaper. */
export function priceOf(r, type, s) {
  return Math.round(TYPES[type].cost * (armyOf(r.culture).own === type ? A().ownCost : 1) * (1 - (s ? cheapFor(s, r, type) : 0)));
}
/** Upkeep a half-year: each regiment's, in proportion to its strength, doubled at war. */
export function upkeep(s, r) {
  const war = s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id));
  return regimentsOf(r).reduce((a, m) => a + TYPES[m.type].upkeep * (m.men / A().size), 0) * (war ? A().warUpkeep : 1);
}
/** Gold to bring a regiment back to full strength. */
export const refillCost = (r, m) => Math.round(priceOf(r, m.type) * A().refillPrice * (A().size - m.men) / A().size);

/** Recruit, refill and disband, from a realm's winter plan (paid by turn.js budget). */
export function recruit(s, r, type) {
  r.maa ||= [];
  r.maa.push({ id: `${r.id}-${s.t}-${r.maa.length}`, type, men: A().size });
  note(s, r, 'recruited', { type });
}
export function refill(s, r, id) { const m = regimentsOf(r).find((x) => x.id === id); if (m) m.men = A().size; }
export function disband(s, r, ids) {
  if (!ids?.length) return;
  r.maa = regimentsOf(r).filter((m) => !ids.includes(m.id));
}

/** A side's regiments' worth in a battle, in levymen: each man x his type's worth in his side's
 *  plan, his edge cut where the enemy brings the type that beats him (by how much of the enemy's
 *  force it is). `realms`: the side's realms with the share each sends. */
export function maaWorth(s, realms, plan, enemies) {
  const enemyMen = enemies.reduce((a, [x, f]) => a + ((x.men || 0) + maaMen(x)) * f, 0) || 1;
  const enemyOf = (type) => enemies.reduce((a, [x, f]) => a + regimentsOf(x).filter((m) => m.type === type).reduce((b, m) => b + m.men, 0) * f, 0);
  let total = 0;
  for (const [r, f] of realms) for (const m of regimentsOf(r)) {
    const t = TYPES[m.type];
    // A type's edge over a levyman (its worth above 1) is scaled by one tuned number.
    let worth = 1 + ((t.worth[plan] ?? 1) - 1) * (t.worth[plan] > 1 ? A().edge : 1);
    if (worth > 1 && r.tech) worth = 1 + (worth - 1) * (1 + realmFx(s, r, m.type));   // the couched lance, the crossbow (tech.js)
    if (armyOf(r.culture).own === m.type) worth *= A().ownWorth;
    if (t.beatenBy && worth > 1) worth = 1 + (worth - 1) * (1 - A().counterCut * Math.min(1, A().counterScale * enemyOf(t.beatenBy) / enemyMen));
    total += m.men * f * worth;
  }
  return total;
}
/** For a battle's report: the type of regiment that added most to a side's strength, beyond
 *  what as many levymen would have, and the enemy's regiments that beat it, if any were there. */
export function decisive(s, realms, plan, enemies) {
  const gain = {}, owner = {};
  for (const [r, f] of realms) for (const m of regimentsOf(r)) {
    gain[m.type] = (gain[m.type] || 0) + maaWorth(s, [[{ culture: r.culture, maa: [m] }, f]], plan, enemies) - m.men * f;
    owner[m.type] ||= r;
  }
  const top = Object.entries(gain).sort((a, b) => b[1] - a[1])[0];
  if (!top || top[1] < 0.2) return null;
  const type = top[0], by = TYPES[type].beatenBy;
  const foe = by && enemies.find(([x, f]) => f > 0 && regimentsOf(x).some((m) => m.type === by));
  return { type, name: troopNames(owner[type])[type], gain: Math.round(top[1] * 10) / 10, met: foe ? troopNames(foe[0])[by] : null };
}
/** Engineers speed a siege: each regiment adds a share of the progress. */
export const engineers = (realms) => realms.reduce((a, [r]) => a + regimentsOf(r).filter((m) => m.type === 'engineers').length, 0);
/** Light horse raise a raid's plunder. */
export const lightHorse = (r) => regimentsOf(r).filter((m) => m.type === 'light').length;

/** How a regiment met the enemy in a battle (the author, 2026-12-15): the share of its side's
 *  loss it takes, and why. Countered: the enemy brought the type that beats it. Countering: it
 *  beat a type the enemy brought. Each counts by the type's share of the enemy's regiments.
 *  Suited: its side's plan is its own (worth lossSuited levymen or more); unsuited: worth less
 *  than a levyman. `enemies`: [[realm, share], ...]. Without a plan or enemies (winter, supply)
 *  every regiment takes the side's loss. */
export function lossOf(s, m, plan, enemies) {
  if (!plan || !enemies?.length) return { mult: 1, why: null };
  const t = TYPES[m.type];
  // Regiments meet regiments: a type counts by its share of the enemy's men-at-arms, the levy
  // left out; lossScale of them (a half) is a full counter.
  const regMen = enemies.reduce((a, [x, f]) => a + maaMen(x) * f, 0);
  const share = (types) => (regMen ? Math.min(1, A().lossScale * enemies.reduce((a, [x, f]) => a + regimentsOf(x).filter((n) => types.includes(n.type)).reduce((b, n) => b + n.men, 0) * f, 0) / regMen) : 0);
  const c = t.beatenBy ? share([t.beatenBy]) : 0;
  const k = share(Object.keys(TYPES).filter((id) => TYPES[id].beatenBy === m.type));
  // Suited: the plan is the type's own (worth twice a levyman's or more); unsuited: below one.
  const w0 = t.worth[plan] ?? 1, fit = w0 >= A().lossSuited ? 1 : w0 < 1 ? -1 : 0;
  const mult = Math.max(A().lossMin, Math.min(A().lossMax, 1 + A().lossCountered * c - (1 - c) * (A().lossCounters * k + A().lossFit * Math.max(0, fit)) + A().lossFit * Math.max(0, -fit)));
  const why = c > 0 && k > 0 ? 'both' : c > 0 ? 'countered' : k > 0 ? 'countering' : fit > 0 ? 'suited' : fit < 0 ? 'unsuited' : null;
  return { mult, why };
}
/** Battle losses on a realm's regiments: `loss` a regiment, times its share by how it met the
 *  enemy (lossOf) when the battle is given. Returns each regiment's men lost. */
export function bleed(r, loss, fight = null) {
  const lost = [];
  for (const m of regimentsOf(r)) {
    const { mult, why } = fight ? lossOf(fight.s, m, fight.plan, fight.enemies) : { mult: 1, why: null };
    const f = Math.min(0.95, loss * mult), was = m.men;
    m.men = Math.max(0, m.men * (1 - f));
    lost.push({ type: m.type, lost: was - m.men, of: was, why });
  }
  r.maa = regimentsOf(r).filter((m) => m.men > 0.02);
  return lost;
}

/** The half-year's upkeep; a treasury that cannot pay disbands the newest regiment. */
export function payArmy(s, r) {
  const u = upkeep(s, r);
  r.gold -= u;
  while (r.gold < 0 && regimentsOf(r).length) {
    const m = r.maa.pop();
    r.gold += TYPES[m.type].upkeep * A().warUpkeep;
    note(s, r, 'regiment disbanded', { type: m.type, why: 'unpaid' });
  }
  return u;
}
