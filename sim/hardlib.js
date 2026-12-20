// Sizing the harder starts to each house (D.hard; the author, 2026-11-30: "size it per house").
// Used by sim/hard.js (houses of 1100) and sim/difficulty.js (founded thrones).
import { playResumable } from './resume.js';
import { D } from '../src/data/tuning.js';

/** Plays every task on the workers and returns their rows, each kept on disk as it lands so a
 *  fit cut off by a restart resumes (sim/resume.js). */
export const playAll = (tasks) => playResumable(tasks, 'hard');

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

/** Fits each level's cut to its aim by search, with that level's rival dials on (FRAME-levels:
 *  a level is the rivals' dials and the player's cut together, so each level needs its own
 *  curve; one grid at the standard dials no longer reads off all three). `bases`: arms
 *  { name, start, pol, world }; `aimsOf(name, w0)` gives each level's aim, % won, from the win
 *  at cut 0 at standard (null: the level plays uncut). Round 0 plays every base at standard,
 *  uncut; then three rounds for each level: at its prior cut, a step of STEP toward the aim, and
 *  a secant through the two (or a further step while the aim is not straddled). The cut is read
 *  off every point tried, the curve made non-increasing; each level wins no more than the one
 *  before (its cut may be smaller). Returns { name: { w0, cuts, tried: [[[cut, win], ...] a level] } } and the rows. */
const STEP = 0.1, LO = -0.6, HI = 0.8;
const r2 = (x) => Math.round(x * 100) / 100;
export const levelArm = (base, lv, c) => ({ ...base, name: `${base.name}~${lv}@${r2(c)}`, world: { ...(base.world || {}), cut: r2(c), ...(lv ? { hard: lv } : {}) } });
export async function fitLevels(bases, aimsOf, seeds, prior = () => null, fixed0 = () => 0) {
  const tasksOf = (arms) => arms.flatMap((arm) => seeds.map((seed) => ({ arm, seed })));
  const rows = [];
  const play = async (arms) => { const rs = await playAll(tasksOf(arms)); rows.push(...rs); return rs; };
  const win = (rs, arm) => winPct(rs.filter((r) => r.arm === arm.name));
  const r0 = await play(bases.map((b) => levelArm(b, 0, 0)));
  const fit = {};
  for (const b of bases) {
    const w0 = win(r0, levelArm(b, 0, 0)), aims = aimsOf(b.name, w0);
    fit[b.name] = { w0, aims, tried: D.hard.map((_, lv) => (lv ? [] : [[0, w0]])) };
  }
  const open = (name, lv) => fit[name].aims[lv] !== null && fit[name].aims[lv] !== undefined;
  const next = (name, lv) => {
    const { tried, aims } = fit[name], pts = tried[lv], aim = aims[lv];
    if (!pts.length) return prior(name, lv) ?? D.hard[lv].cut;
    if (lv === 0 && pts.length === 1 && prior(name, 0) && r2(prior(name, 0)) !== 0) return prior(name, 0);
    const [c1, w1] = pts.at(-1);
    const below = pts.filter(([, w]) => w < aim), above = pts.filter(([, w]) => w >= aim);
    if (below.length && above.length) {   // straddled: the secant through the nearest on each side
      const a = above.reduce((m, p) => (p[0] > m[0] ? p : m)), z = below.reduce((m, p) => (p[0] < m[0] ? p : m));
      return a[1] === z[1] ? (a[0] + z[0]) / 2 : a[0] + ((a[1] - aim) / (a[1] - z[1])) * (z[0] - a[0]);
    }
    return w1 >= aim ? c1 + STEP * pts.length : c1 - STEP * pts.length;   // not yet straddled: step on, wider
  };
  for (let round = 0; round < 3; round++) {
    const arms = [];
    for (const b of bases) for (let lv = 0; lv < D.hard.length; lv++) {
      if (!open(b.name, lv)) continue;
      const c = r2(Math.min(HI, Math.max(LO, next(b.name, lv))));
      if (fit[b.name].tried[lv].some(([x]) => x === c)) continue;
      arms.push([b.name, lv, levelArm(b, lv, c), c]);
    }
    const rs = await play(arms.map((a) => a[2]));
    for (const [name, lv, arm, c] of arms) fit[name].tried[lv].push([c, win(rs, arm)]);
  }
  for (const b of bases) {
    const f = fit[b.name];
    f.cuts = D.hard.map((_, lv) => {
      if (!open(b.name, lv)) return lv ? D.hard[lv].cut : fixed0(b.name);   // a level with no aim (a throne never won): the flat cut; standard left to sim/hard.js --harder: its cut as it stands
      const pts = [...f.tried[lv]].sort((x, y) => x[0] - y[0]);
      // Already under the aim at the least cut tried, or still over it at the most: that end.
      if (pts[0][1] <= f.aims[lv]) return pts[0][0];
      return pickCut(pts.map((p) => p[0]), pts.map((p) => p[1]), f.aims[lv]);
    });
    // Each harder level wins no more than the one below (the author, 2026-12-19, replacing a floor
    // on the cut: with the rivals' dials harder, a level often needs a smaller cut than the one
    // below to reach its aim, and the cut floor left 1347's hardest under its aim on five houses).
    // Read off each level's curve (the points tried, made non-increasing, joined by straight
    // lines) at its chosen cut; only where that order breaks does the level fall back to the level
    // below's cut. (The point tried nearest was used first: for Byzantium in 1100 it lay 11 points
    // from the chosen cut and sent the hardest level back to a cut that wins 0.5.)
    const at = (lv) => curveAt(f.tried[lv], f.cuts[lv]);
    for (let lv = 1; lv < f.cuts.length; lv++) {
      if (!open(b.name, lv) || !open(b.name, lv - 1) || !f.tried[lv].length) continue;
      if (at(lv) > at(lv - 1)) f.cuts[lv] = Math.max(f.cuts[lv], f.cuts[lv - 1]);
    }
  }
  return { fit, rows };
}
/** The win at cut c on the curve through the points tried: sorted by cut, made non-increasing,
 *  joined by straight lines, flat beyond the ends. */
export function curveAt(pts, c) {
  const p = [...pts].sort((x, y) => x[0] - y[0]), w = [];
  for (let i = 0; i < p.length; i++) w.push(i ? Math.min(w[i - 1], p[i][1]) : p[i][1]);
  if (c <= p[0][0]) return w[0];
  for (let i = 1; i < p.length; i++) if (c <= p[i][0]) return w[i - 1] + ((c - p[i - 1][0]) / (p[i][0] - p[i - 1][0])) * (w[i] - w[i - 1]);
  return w[w.length - 1];
}
/** The win measured nearest a level's chosen cut, and how far that cut is from it. */
export const nearest = (pts, c) => pts.reduce((m, p) => (Math.abs(p[0] - c) < Math.abs(m[0] - c) ? p : m));
