// One run as a chronicle of the player's house, for reading what the numbers did.
//   node prototypes/killgate/trace.js [start=byz] [temperament=careful] [seed=7919]
import { runArm } from './runs.js';
import { ladder } from './model.js';

const [start = 'byz', pol = 'careful', seed = '7919'] = process.argv.slice(2);
const s = runArm({ name: 'trace', start, pol }, Number(seed));
const year = (t) => `${1100 + Math.floor(t / 2)} ${t % 2 ? 'summer' : 'winter'}`;
for (const e of s.log) {
  const { t, kind, ...rest } = e;
  console.log(`${year(t)}  ${kind.padEnd(11)} ${Object.entries(rest).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
console.log('\nevery ten years: provinces / authority / load');
console.log(s.stats.live.filter((_, i) => i % 20 === 0).map((x) => `${1100 + x[0] / 2}: ${x.length > 1 ? x.slice(1).join(' / ') : 'gone'}`).join('\n'));
const l = ladder(s);
console.log(`\nended: ${s.ended.why} in ${year(s.ended.t)}; Legacy ${l.mine.toFixed(2)}, rung ${l.rank} of ${l.of}`);
