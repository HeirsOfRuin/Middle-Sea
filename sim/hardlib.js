// Sizing the harder starts to each house (D.hard; the author, 2026-11-30: "size it per house").
// Used by sim/hard.js (houses of 1100) and sim/difficulty.js (founded thrones).
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { D } from '../src/data/tuning.js';

/** Plays every task on the workers and returns their rows. */
export async function playAll(tasks) {
  const n = Math.min(availableParallelism(), 8);
  return (await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, fail) => {
    const w = new Worker(new URL('./worker.js', import.meta.url), { workerData: { tasks: tasks.filter((_, i) => i % n === k) } });
    w.on('message', ok); w.on('error', fail);
  })))).flat();
}

export const winPct = (rs) => (100 * rs.filter((r) => r.won).length) / rs.length;

/** The cut that brings strategic play's wins to `target`, read off the wins measured at each cut
 *  of the grid (cut 0 first). The curve is made non-increasing first (each point no higher than
 *  the one before), so a noisy bump cannot pick a smaller cut for a harder level; then the target
 *  is found between the two cuts that straddle it. Past the grid's end, the grid's largest cut. */
export function pickCut(cuts, wins, target) {
  const w = [];
  for (let i = 0; i < wins.length; i++) w.push(i ? Math.min(w[i - 1], wins[i]) : wins[i]);
  for (let i = 1; i < cuts.length; i++) if (w[i] <= target) {
    const a = w[i - 1], b = w[i];
    const f = a === b ? 1 : (a - target) / (a - b);
    return Math.round((cuts[i - 1] + f * (cuts[i] - cuts[i - 1])) * 100) / 100;
  }
  return cuts[cuts.length - 1];
}

/** Arms for one house over the grid (cut 0 is the standard), and, given chosen cuts, the arms
 *  that confirm each level. `base` carries start, world and a name stem. */
export const GRID = [0, ...D.hardGrid];
// Every arm names its cut, 0 included, so a house's standard cut (turn.js) never adds to it.
export const gridArms = (base) => GRID.map((c) => ({ ...base, name: `${base.name}@${c}`, world: { ...(base.world || {}), cut: c, ...(c ? { hard: 1 } : {}) } }));
export const levelArms = (base, cuts) => cuts.map((c, lv) => (lv || c) && { ...base, name: `${base.name}#${lv}`, world: { ...(base.world || {}), cut: c, ...(lv ? { hard: lv } : {}) } }).filter(Boolean);

/** From a house's grid rows: the chosen cut for each level. Level 0 cuts nothing, unless
 *  `standard` is given (D.standardWin, houses of 1100 only): then level 0 is cut to win that,
 *  and the harder levels are sized from it. */
export function chooseCuts(rows, name, standard = null) {
  const wins = GRID.map((c) => winPct(rows.filter((r) => r.arm === `${name}@${c}`)));
  // A house never won at standard has nothing to size against: it keeps D.hard's flat cuts.
  if (!wins[0]) return { gridWins: wins, cuts: D.hard.map((h) => h.cut) };
  const top = standard !== null && wins[0] > standard ? standard : wins[0];
  const cuts = D.hard.map((h, lv) => (lv || top !== wins[0] ? pickCut(GRID, wins, h.share * top) : 0));
  // Each harder level cuts at least five points more than the one before it.
  for (let lv = cuts[0] ? 1 : 2; lv < cuts.length; lv++) cuts[lv] = Math.max(cuts[lv], Math.round((cuts[lv - 1] + 0.05) * 100) / 100);
  return { gridWins: wins, cuts };
}
