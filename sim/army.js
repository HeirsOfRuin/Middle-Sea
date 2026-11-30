// Men-at-arms, measured (FRAME-army: no type best on most seeds, none useless). Strategic play
// recruiting only one type, and recruiting none, against its judged recruiting; paired by seed.
//   node sim/army.js [seeds per house = 40]
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { PLAYABLE } from '../src/data/era1100.js';
import { paired } from './stats.js';

const per = Number(process.argv[2] || 40);
const seeds = Array.from({ length: per }, (_, i) => 13 + i * 7907);
const ALL = { judged: {}, none: { recruit: "none" }, heavy: { recruit: "heavy" }, spear: { recruit: "spear" }, archer: { recruit: "archer" }, light: { recruit: "light" }, engineers: { recruit: "engineers" } };
// node sim/army.js [seeds] [arms, comma-separated; default all]
const ARMS = Object.fromEntries(Object.entries(ALL).filter(([k]) => k === 'judged' || !process.argv[3] || process.argv[3].split(',').includes(k)));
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
console.log(`MEN-AT-ARMS  strategic play, ${per} seeds a house x ${PLAYABLE.length} = ${base.length} runs an arm; ${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
const forced = ["heavy", "spear", "archer", "light", "engineers"].filter((k) => ARMS[k]);
const best = forced.map(() => 0);
for (let i = 0; i < base.length; i++) {
  const v = forced.map((k) => pool(k)[i].legacy), top = Math.max(...v), w = v.filter((x) => x === top).length;
  v.forEach((x, j) => { if (x === top) best[j] += 1 / w; });
}
console.log(`  judged    win ${(100 * base.filter((r) => r.won).length / base.length).toFixed(1)}%`);
for (const alt of ['none'].filter((k) => ARMS[k])) { const rs = pool(alt), p = paired(base.map((r) => (r.won ? 100 : 0)), rs.map((r) => (r.won ? 100 : 0))), q = paired(base.map((r) => r.legacy), rs.map((r) => r.legacy));
  console.log(`  ${alt.padEnd(9)} win ${(100 * rs.filter((r) => r.won).length / rs.length).toFixed(1).padStart(5)}%  wins against judged ${p.diff >= 0 ? '+' : ''}${p.diff.toFixed(1)}±${p.se.toFixed(1)}${p.real ? '' : ' ~'} points; Legacy ${q.diff >= 0 ? '+' : ''}${q.diff.toFixed(3)}±${q.se.toFixed(3)}${q.real ? '' : ' ~'}`); }
forced.forEach((k, j) => {
  const rs = pool(k), p = paired(base.map((r) => r.legacy), rs.map((r) => r.legacy));
  console.log(`  ${k.padEnd(9)} win ${(100 * rs.filter((r) => r.won).length / rs.length).toFixed(1).padStart(5)}%  Legacy against judged ${p.diff >= 0 ? '+' : ''}${p.diff.toFixed(3)}±${p.se.toFixed(3)}${p.real ? '' : ' ~'}  best of the five types on ${(100 * best[j] / base.length).toFixed(0)}% of seeds`);
});
