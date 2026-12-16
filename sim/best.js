// The hour-long check after each change (the author, 2026-12-14): the bot's best play (strategic)
// on every playable house at its standard level, 200 seeds a house, 1,600 runs, about an hour on
// four cores. The seeds are the gate's, and so are the arm names, so a gate's cache serves as a
// baseline: with --vs=<code hash> each house's change is paired by seed against
// out/best-200-cache-<hash>.jsonl or out/gate-200-cache-<hash>.jsonl.
//   node sim/best.js [runs=200] [--vs=<hash>] [--era=era1347]
// --era plays another era's houses (its own cache, best-<runs>-<era>); 1100 is the default.
// The whole gate (sim/gate.js) runs only at the end of a phase.
import { existsSync, readFileSync } from 'node:fs';
import { playResumable, codeHash } from './resume.js';
import { PLAYABLE, useEra } from '../src/data/era.js';
import { seRate, paired, quantile } from './stats.js';
import { D } from '../src/data/tuning.js';

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) || 200);
const vs = (args.find((a) => a.startsWith('--vs=')) || '').slice(5);
const era = (args.find((a) => a.startsWith('--era=')) || '').slice(6);
if (era) useEra(era);
const tag = `best-${runs}${era && era !== 'era1100' ? `-${era}` : ''}`;
const seeds = Array.from({ length: runs }, (_, i) => 1 + i * 7919);
const arms = PLAYABLE.map((start) => ({ name: `${start}/strategic`, start, pol: 'strategic', ...(era && era !== 'era1100' ? { world: { era } } : {}) }));
const t0 = Date.now();
const rows = await playResumable(arms.flatMap((arm) => seeds.map((seed) => ({ arm, seed }))), tag);

let base = null;
if (vs) {
  const file = [`out/${tag}-cache-${vs}.jsonl`, `out/gate-${runs}-cache-${vs}.jsonl`].find((f) => existsSync(f));
  if (!file) { console.error(`no cache for ${vs} in out/`); process.exit(2); }
  base = new Map(readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.arm.endsWith('/strategic') && r.arm.split('/').length === 2).map((r) => [`${r.arm}|${r.seed}`, r]));
}

const pct = (k, m) => `${(100 * k / m).toFixed(1)} ±${seRate(k / m, m).toFixed(1)}`;
const med = (v) => quantile([...v].sort((a, b) => a - b), 0.5).toFixed(2);
const gap = (rs, f, dp, scale) => {
  const pairs = rs.map((r) => [base.get(`${r.arm}|${r.seed}`), r]).filter(([b]) => b);
  if (!pairs.length) return 'no pairs';
  const p = paired(pairs.map(([b]) => Number(f(b))), pairs.map(([, r]) => Number(f(r))));
  return `${p.diff >= 0 ? '+' : ''}${(scale * p.diff).toFixed(dp)} ±${(scale * p.se).toFixed(dp)}${p.real ? '' : ' ~'}`;
};
const flag = (w) => (w < D.houseFloor ? '  UNDER THE FLOOR' : w > D.houseCeil ? '  OVER THE CEILING' : '');

console.log(`\nTHE BOT'S BEST PLAY  strategic, standard level, ${runs} seeds a house; ${rows.length} runs, ${((Date.now() - t0) / 1000).toFixed(0)} s; code ${codeHash}${era ? `, ${era}` : ''}${vs ? `, paired against ${vs}` : ''}`);
console.log('  house       win            top 3          survive        Legacy median' + (vs ? '   win change      Legacy change' : ''));
const show = (label, rs) => {
  const w = (100 * rs.filter((r) => r.won).length) / rs.length;
  console.log(`  ${label.padEnd(11)} ${pct(rs.filter((r) => r.won).length, rs.length).padEnd(14)} ${pct(rs.filter((r) => r.great).length, rs.length).padEnd(14)} ${pct(rs.filter((r) => r.why === 'era').length, rs.length).padEnd(14)} ${med(rs.map((r) => r.legacy)).padEnd(13)}` +
    (base ? `   ${gap(rs, (r) => r.won, 1, 100).padEnd(15)} ${gap(rs, (r) => r.legacy, 2, 1)}` : '') + (label === 'pooled' ? '' : flag(w)));
};
for (const st of PLAYABLE) show(st, rows.filter((r) => r.arm === `${st}/strategic`));
show('pooled', rows);
console.log(`  floor ${D.houseFloor}, ceiling ${D.houseCeil}, standard aim ${D.standardAim} (the author); ±1 SE; ~ = a paired change inside 2 SE.`);
