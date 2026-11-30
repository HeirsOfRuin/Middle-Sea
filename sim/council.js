// The council's tasks, measured (FRAME-council: each task best on some seeds, none on most).
// Strategic play with one seat's task forced, for each task of each seat, against the judged
// tasks, on the same seeds; and with no tasks at all. Paired by seed.
//   node sim/council.js [seeds per house = 30]
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { PLAYABLE } from '../src/data/era1100.js';
import { paired } from './stats.js';

const per = Number(process.argv[2] || 30);
const seeds = Array.from({ length: per }, (_, i) => 17 + i * 7907);
const TASKS = { chancellor: ['court', 'calm', 'claim'], marshal: ['drill', 'scout', 'lead'], steward: ['collect', 'build', 'settle'], chaplain: ['preach', 'clergy', 'ease'] };
const ARMS = { judged: {}, 'no tasks': { council: 'none' } };
for (const [seat, ts] of Object.entries(TASKS)) for (const t of ts) ARMS[`${seat}:${t}`] = { forceTask: { [seat]: t } };
const arms = PLAYABLE.flatMap((start) => Object.entries(ARMS).map(([k, parts]) => ({ name: `${start}/${k}`, start, pol: 'strategic', parts })));
const tasks = arms.flatMap((arm) => seeds.map((seed) => ({ arm, seed })));
const n = Math.min(availableParallelism(), 8), t0 = Date.now();
const rows = (await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, fail) => {
  const w = new Worker(new URL('./worker.js', import.meta.url), { workerData: { tasks: tasks.filter((_, i) => i % n === k) } });
  w.on('message', ok); w.on('error', fail);
})))).flat();
const by = {};
for (const r of rows) (by[r.arm] ||= []).push(r);
for (const k of Object.keys(by)) by[k].sort((a, b) => a.seed - b.seed);
const pool = (k) => PLAYABLE.flatMap((st) => by[`${st}/${k}`]);
const base = pool('judged');
const win = (rs) => (100 * rs.filter((r) => r.won).length / rs.length).toFixed(1).padStart(5);
const vs = (rs) => { const p = paired(rs.map((r) => r.legacy), base.map((r) => r.legacy)); return `${p.diff >= 0 ? '+' : ''}${p.diff.toFixed(3)}±${p.se.toFixed(3)}${p.real ? '' : ' ~'}`; };
console.log(`THE COUNCIL  strategic play, ${per} seeds a house x ${PLAYABLE.length} = ${base.length} runs an arm; ${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
console.log(`  judged     win ${win(base)}%`);
console.log(`  no tasks   win ${win(pool('no tasks'))}%  Legacy against judged ${vs(pool('no tasks'))}`);
for (const [seat, ts] of Object.entries(TASKS)) {
  const best = ts.map(() => 0);
  for (let i = 0; i < base.length; i++) {
    const v = ts.map((t) => pool(`${seat}:${t}`)[i].legacy), top = Math.max(...v), w = v.filter((x) => x === top).length;
    v.forEach((x, j) => { if (x === top) best[j] += 1 / w; });
  }
  console.log(`  ${seat}`);
  ts.forEach((t, j) => console.log(`    ${t.padEnd(8)} win ${win(pool(`${seat}:${t}`))}%  Legacy against judged ${vs(pool(`${seat}:${t}`))}  best of the seat's three on ${(100 * best[j] / base.length).toFixed(0)}% of seeds`));
}
