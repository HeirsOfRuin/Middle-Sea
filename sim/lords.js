// A lord inside a kingdom (FRAME-newhouse A), measured: strategic play as a lord in each
// kingdom's first province beyond its capital, with a founder of 5/5/5 settled. Reports wins,
// how often the lord ends the century free of the liege, and the land granted to it.
//   node sim/lords.js [seeds = 20]
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { PROVINCES, REALMS } from '../src/data/era1100.js';

const per = Number(process.argv[2] || 20);
const seeds = Array.from({ length: per }, (_, i) => 23 + i * 7907);
const founder = { house: 'Measured', name: 'Lord', sex: 'm', mar: 5, stw: 5, dip: 5, age: 'settled' };
const arms = Object.entries(REALMS).filter(([, d]) => !d.over).map(([id, d]) => {
  const pid = PROVINCES.find((p) => p[3] === id && p[0] !== d.capital)?.[0];
  return pid && { name: `${id}:${pid}`, start: id, pol: 'strategic', world: { founder, lord: { kingdom: id, pid } } };
}).filter(Boolean);
const tasks = arms.flatMap((arm) => seeds.map((seed) => ({ arm, seed })));
const n = Math.min(availableParallelism(), 8), t0 = Date.now();
const rows = (await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, fail) => {
  const w = new Worker(new URL('./worker.js', import.meta.url), { workerData: { tasks: tasks.filter((_, i) => i % n === k) } });
  w.on('message', ok); w.on('error', fail);
})))).flat();
const pct = (k, m) => `${(100 * k / m).toFixed(0)}%`;
console.log(`LORDS  ${arms.length} kingdoms x ${per} seeds = ${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
console.log(`  pooled: win ${pct(rows.filter((r) => r.won).length, rows.length)}, survive ${pct(rows.filter((r) => r.why === 'era').length, rows.length)}, provinces at the end ${(rows.reduce((a, r) => a + r.endHeld, 0) / rows.length).toFixed(2)}, objectives met ${(rows.reduce((a, r) => a + r.objMet, 0) / rows.length).toFixed(2)} of 3`);
const by = {};
for (const r of rows) (by[r.arm] ||= []).push(r);
for (const [k, rs] of Object.entries(by).sort((a, b) => b[1].filter((r) => r.won).length - a[1].filter((r) => r.won).length)) console.log(`  ${k.padEnd(28)} win ${pct(rs.filter((r) => r.won).length, rs.length).padStart(4)}  survive ${pct(rs.filter((r) => r.why === 'era').length, rs.length).padStart(4)}  provinces at the end ${(rs.reduce((a, r) => a + r.endHeld, 0) / rs.length).toFixed(1)}`);
