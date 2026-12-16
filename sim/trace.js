// One run as a chronicle of the player's house, for reading what the numbers did.
//   node sim/trace.js [start=byz] [temperament=careful] [seed=7919] [era=era1100]
import { runArm } from './runs.js';
import { ladder } from '../src/engine/legacy.js';
import { yearOf } from '../src/data/era.js';

const [start = 'byz', pol = 'careful', seed = '7919', era = 'era1100'] = process.argv.slice(2);
const s = runArm({ name: 'trace', start, pol, ...(era !== 'era1100' ? { world: { era } } : {}) }, Number(seed));
const year = (t) => `${yearOf(t)} ${t % 2 ? 'summer' : 'winter'}`;
for (const e of s.log) {
  const { t, kind, ...rest } = e;
  console.log(`${year(t)}  ${kind.padEnd(11)} ${Object.entries(rest).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
console.log('\nevery ten years: provinces / authority / load');
console.log(s.stats.live.filter((_, i) => i % 20 === 0).map((x) => `${yearOf(x[0])}: ${x.length > 1 ? x.slice(1).join(' / ') : 'gone'}`).join('\n'));
const l = ladder(s);
console.log(`\nended: ${s.ended.why} in ${year(s.ended.t)}; Legacy ${l.mine.toFixed(2)}, rung ${l.rank} of ${l.of}`);
