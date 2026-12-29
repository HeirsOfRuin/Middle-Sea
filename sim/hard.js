// The levels (D.hard), sized to each house of 1100 and measured (FRAME-levels). A level is the
// rivals' dials (thinking, fighting the player, income) and the player's cut together; the cut is
// the fine dial. Standard aims at D.standardAim for every house (the author, 2026-12-14: "bot
// wins about 15%, no house under 10%"), cut where it wins more and boosted (a negative cut: more
// income and levy) where it wins less; each harder level at its share of that (D.hard share).
// Each house and level is searched with its own dials on (sim/hardlib.js fitLevels).
// Writes src/data/hard.js, which newGame reads for the cut and the aims page for the win.
// Founded thrones are sized the same way by sim/difficulty.js.
//   node sim/hard.js [seeds=200] [--era=era1347] [--standard]
// --era fits another era's houses and writes src/data/hard-<era>.js; --standard fits the standard
// level only (the harder levels keep D.hard's flat cut), a third of the runs.
//   node sim/hard.js [seeds=200] --era=era1347 --set=castile:0.33
// --set puts one house at a cut the author chose (every level, as --standard does), plays it at
// standard to record its win, and leaves every other house's line in the file as it was.
//   node sim/hard.js [seeds=200] --era=era1347 --harder
// --harder fits the two harder levels only, each house's standard cut, win and survival kept as
// they stand in the file (1347's standard was sized alone, its harder levels left unfitted).
//   node sim/hard.js [seeds=200] --only=castile
// --only fits one house's levels as the whole fit does and rewrites only its line; the others
// keep theirs (a rule change that moved one house: R29, Castile under the floor).
import { writeFileSync } from 'node:fs';
import { PLAYABLE, useEra } from '../src/data/era.js';
import { D } from '../src/data/tuning.js';
import { HARD } from '../src/data/hard.js';
import { fitLevels, nearest, levelArm, playAll, winPct } from './hardlib.js';

/** The share of runs, %, that lasted the era (best.js's "survive"). */
const survivePct = (rs) => (100 * rs.filter((r) => r.why === 'era').length) / rs.length;

const args = process.argv.slice(2);
const per = Number(args.find((a) => /^\d+$/.test(a)) || 200);
const era = (args.find((a) => a.startsWith('--era=')) || '').slice(6) || 'era1100';
const only0 = args.includes('--standard');
const harder = args.includes('--harder');
useEra(era);
const other = era !== 'era1100';
// Another era's arms carry its name, so its rows never share a cache line with 1100's.
const nameOf = (st) => (other ? `${era}:${st}` : st);
const seeds = Array.from({ length: per }, (_, i) => 13 + i * 7907);
const t0 = Date.now();
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7);
if (only && !PLAYABLE.includes(only)) throw new Error(`--only=house, one of ${PLAYABLE.join(' ')}`);
const bases = PLAYABLE.filter((st) => !only || st === only).map((start) => ({ name: nameOf(start), start, pol: 'strategic', ...(other ? { world: { era } } : {}) }));
const aims = () => D.hard.map((h, lv) => ((only0 && lv) || (harder && !lv) ? null : h.share * D.standardAim));
const bare = (name) => (other ? name.slice(era.length + 1) : name);
const se = (p) => Math.sqrt((p * (100 - p)) / per);
const setArg = (args.find((a) => a.startsWith('--set=')) || '').slice(6);
if (setArg) {
  const [house, cs] = setArg.split(':'), c = Number(cs);
  if (!PLAYABLE.includes(house) || !Number.isFinite(c)) throw new Error(`--set=house:cut, house one of ${PLAYABLE.join(' ')}`);
  const file = new URL(other ? `../src/data/hard-${era}.js` : '../src/data/hard.js', import.meta.url);
  const { HARD: now, HARD_N } = await import(file.href);
  const base = bases.find((b) => b.start === house), arm = levelArm(base, 0, c);
  const rs = await playAll(seeds.map((seed) => ({ arm, seed })));
  const w = winPct(rs), s = survivePct(rs), lines = (await import('node:fs')).readFileSync(file, 'utf8').split('\n');
  console.log(`SET ${era} ${house} cut ${Math.round(c * 100)}% (was ${Math.round((now[house]?.cut?.[0] ?? 0) * 100)}%): win ${w.toFixed(1)}±${se(w).toFixed(1)} over ${rs.length} runs`);
  if (per !== HARD_N) throw new Error(`the file was fitted at ${HARD_N} seeds; set at the same`);
  const i = lines.findIndex((l) => l.startsWith(`  ${house}: `));
  lines[i] = `  ${house}: ${JSON.stringify({ cut: [c, c, c], win: [Math.round(w * 10) / 10, null, null], survive: [Math.round(s * 10) / 10, null, null] })},   // set by the author, not fitted`;
  writeFileSync(file, lines.join('\n'));
  process.exit(0);
}
// --harder starts each harder level 5 points a level over the standard cut (1100's fitted levels
// cut a median 5 points more than standard), and keeps the standard cut as it stands.
const cut0 = (name) => HARD[bare(name)]?.cut?.[0] ?? 0;
const { fit, rows } = await fitLevels(bases, aims, seeds, harder ? (name, lv) => (lv ? cut0(name) + 0.05 * lv : null) : (name, lv) => HARD[bare(name)]?.cut?.[lv] ?? null, harder ? cut0 : undefined);

console.log(`LEVELS, SIZED TO EACH HOUSE  ${era}${only0 ? ', standard only' : ''}; strategic play, ${per} seeds an arm; ${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`  aims: ${aims().map((a, lv) => `L${lv} ${a === null ? 'not fitted' : `${a.toFixed(1)}%`}`).join(', ')}; rivals' dials ${D.hard.map((h, lv) => `L${lv} think ${h.think} edge ${h.edge} income ${h.income}`).join(' | ')}`);
const out = {};
for (const st of PLAYABLE.filter((s) => !only || s === only)) {
  const f = fit[nameOf(st)];
  // An unfitted harder level (--standard) keeps its step from standard as the file has it, added to
  // the new standard cut; a house new to the file takes the level below's. Until 2026-12-29 every
  // house took the level below's, and the steps were put back by hand after each refit.
  const was = HARD[st]?.cut;
  for (let lv = 1; lv < f.cuts.length; lv++) if (!f.tried[lv].length) f.cuts[lv] = was?.[lv] === undefined ? f.cuts[lv - 1] : Math.round(100 * (f.cuts[0] + was[lv] - was[0])) / 100;
  // The win recorded is the one measured at the cut tried nearest the chosen cut.
  const wins = f.cuts.map((c, lv) => (f.tried[lv].length ? nearest(f.tried[lv], c)[1] : null));
  // So is the share that lasted the era (the picker's lozenges; the author, 2026-12-17: "base the
  // pips on survival"), from the same runs.
  const base = bases.find((b) => b.start === st);
  const lasted = f.cuts.map((c, lv) => (f.tried[lv].length ? survivePct(rows.filter((r) => r.arm === levelArm(base, lv, nearest(f.tried[lv], c)[0]).name)) : null));
  const r1 = (x) => (x === null ? null : Math.round(x * 10) / 10);
  out[st] = { cut: f.cuts, win: wins.map(r1), survive: lasted.map(r1) };
  if (harder) { out[st].win[0] = HARD[st]?.win?.[0] ?? null; out[st].survive[0] = HARD[st]?.survive?.[0] ?? null; }
  console.log(`  ${st.padEnd(10)} uncut at standard ${f.w0.toFixed(1)}±${se(f.w0).toFixed(1)}`);
  for (let lv = 0; lv < f.cuts.length; lv++) {
    if (harder && !lv) { console.log(`  ${''.padEnd(10)} L0 cut ${Math.round(f.cuts[0] * 100)}% (as it stands, not fitted)`); continue; }
    if (!f.tried[lv].length) { console.log(`  ${''.padEnd(10)} L${lv} cut ${Math.round(f.cuts[lv] * 100)}% (its step from standard kept, not fitted)`); continue; }
    const n = nearest(f.tried[lv], f.cuts[lv]);
    console.log(`  ${''.padEnd(10)} L${lv} cut ${Math.round(f.cuts[lv] * 100)}%  win ${n[1].toFixed(1)}±${se(n[1]).toFixed(1)} at cut ${Math.round(n[0] * 100)}% (aim ${f.aims[lv].toFixed(1)})  tried ${f.tried[lv].map(([c, w]) => `${Math.round(c * 100)}%:${w.toFixed(1)}`).join(' ')}`);
  }
}
if (harder) {
  // A chosen cut read off the line between two points tried far apart is played, and what it
  // measures is what is recorded (the aims page shows it): 200 runs a level not already tried.
  const extra = [];
  for (const st of Object.keys(out)) for (let lv = 1; lv < out[st].cut.length; lv++) {
    const c = out[st].cut[lv], f = fit[nameOf(st)];
    if (!f.tried[lv].some(([x]) => Math.round(x * 100) === Math.round(c * 100))) extra.push([st, lv, levelArm(bases.find((b) => b.start === st), lv, c)]);
  }
  const more = extra.length ? await playAll(extra.flatMap(([, , arm]) => seeds.map((seed) => ({ arm, seed })))) : [];
  for (const [st, lv, arm] of extra) {
    const rs = more.filter((r) => r.arm === arm.name), w = winPct(rs);
    out[st].win[lv] = Math.round(w * 10) / 10; out[st].survive[lv] = Math.round(survivePct(rs) * 10) / 10;
    console.log(`  played ${st} L${lv} at its chosen cut ${Math.round(out[st].cut[lv] * 100)}%: win ${w.toFixed(1)}±${se(w).toFixed(1)}`);
  }
  for (const st of Object.keys(out)) for (let lv = 2; lv < out[st].win.length; lv++)
    if (out[st].win[lv] > out[st].win[lv - 1]) console.log(`  NOTE ${st}: L${lv} wins ${out[st].win[lv]} over L${lv - 1}'s ${out[st].win[lv - 1]} as played`);
  const file = new URL(other ? `../src/data/hard-${era}.js` : '../src/data/hard.js', import.meta.url);
  const { HARD_N } = await import(file.href);
  if (per !== HARD_N) throw new Error(`the file was fitted at ${HARD_N} seeds; fit at the same`);
  const lines = (await import('node:fs')).readFileSync(file, 'utf8').split('\n');
  for (const st of Object.keys(out)) {
    const k = lines.findIndex((l) => l.startsWith(`  ${st}: `));
    lines[k] = `  ${st}: ${JSON.stringify(out[st])},`;
  }
  // The note on the harder levels goes just above HARD_N, replacing an earlier one (found first,
  // so removing it does not move the line the new note goes above).
  const old = lines.findIndex((l) => l.includes('harder levels fitted')); if (old >= 0) lines.splice(old, 1);
  const h = lines.findIndex((l) => l.startsWith('export const HARD_N'));
  lines.splice(h, 0, `// The harder levels fitted with the standard cuts kept (sim/hard.js --harder, ${rows.length + more.length} runs); each harder win and survival is measured at the cut chosen.`);
  writeFileSync(file, lines.join('\n'));
  process.exit(0);
}
if (only) {
  const file = new URL(other ? `../src/data/hard-${era}.js` : '../src/data/hard.js', import.meta.url);
  const { HARD_N } = await import(file.href);
  if (per !== HARD_N) throw new Error(`the file was fitted at ${HARD_N} seeds; refit at the same`);
  const lines = (await import('node:fs')).readFileSync(file, 'utf8').split('\n');
  const k = lines.findIndex((l) => l.startsWith(`  ${only}: `));
  lines[k] = `  ${only}: ${JSON.stringify(out[only])},   // refitted alone (${rows.length} runs), the others as fitted`;
  writeFileSync(file, lines.join('\n'));
  process.exit(0);
}
writeFileSync(new URL(other ? `../src/data/hard-${era}.js` : '../src/data/hard.js', import.meta.url), `// GENERATED by sim/hard.js (${per} seeds an arm, ${rows.length} runs${only0 ? ', the standard level only' : ''}): for each house of ${other ? era : '1100'}, the
// share each level of D.hard cuts from the player's income and levy (below zero: adds), sized to
// the house with that level's rival dials on, and strategic play's wins and the share of its runs
// that lasted the era, %, measured at the cut tried nearest it. newGame reads the cut; the aims
// page shows the win; the picker's lozenges read the survival.
// Re-run after any change to the rules or their numbers.
export const HARD_N = ${per};
export const HARD = {
${Object.entries(out).map(([id, v]) => `  ${id}: ${JSON.stringify(v)},`).join('\n')}
};
`);
