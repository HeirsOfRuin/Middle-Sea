// The winter's matters, measured (DESIGN §4: "each is best on some seeds"). For each kind of
// matter, strategic play is run with every answer of that kind forced, on the same seeds; the
// other kinds are answered as the temperament judges. A paired comparison by seed: for each
// answer, its mean Legacy against the judged baseline (±1 SE, ~ inside 2 SE) and the share of
// seeds on which it ends with the highest Legacy of the kind's answers (ties shared).
//   node sim/matters.js [seeds per house = 40]
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { PLAYABLE } from '../src/data/era1100.js';
import { paired } from './stats.js';

const per = Number(process.argv[2] || 40);
const seeds = Array.from({ length: per }, (_, i) => 11 + i * 7907);
const ANSWERS = {
  debt: ['borrow', 'plate', 'disband'], unrest: ['garrison', 'grant', 'ignore'], threat: ['levy', 'bribe', 'ignore'],
  vassal: ['gift', 'demand', 'ignore'], offer: ['accept', 'dowry', 'decline'], merchants: ['charter', 'tax', 'refuse'],
  order: ['patron', 'decline'], raid: ['allow', 'forbid'], call: ['preach', 'quiet'], clergy: ['endow', 'tithe', 'ignore'],
  // The deeper court (2026-12-02), and the matters that follow from an earlier answer.
  see: ['appoint', 'defer', 'sell'], famine: ['grain', 'remit', 'ignore'], pilgrims: ['escort', 'toll', 'ignore'], relic: ['buy', 'decline'],
  heresy: ['suppress', 'debate', 'tolerate'], sect: ['root', 'accommodate'], refugee: ['shelter', 'hand', 'away'], claimant: ['back', 'refuse'],
  loan: ['take', 'decline'], creditors: ['pay', 'concession', 'default'], feud: ['judge', 'side', 'ignore'], feast: ['host', 'decline'],
  bastard: ['acknowledge', 'pension', 'deny'], pretender: ['crush', 'buy', 'ignore'], fire: ['rebuild', 'corvee', 'let'], scholars: ['patron', 'decline'],
  // A captive (FRAME-captive, 2026-12-10): the captor's answers, the captive realm's, a ransom owed.
  captive: ['ransom', 'terms', 'keep'], ransom: ['pay', 'instal', 'cede', 'crown', 'leave'], owed: ['pay', 'default'],
};
const arms = [];
for (const start of PLAYABLE) {
  arms.push({ name: `${start}/judged`, start, pol: 'strategic' });
  for (const [k, as] of Object.entries(ANSWERS)) for (const a of as) arms.push({ name: `${start}/${k}:${a}`, start, pol: 'strategic', parts: { force: { [k]: a } } });
}
const tasks = arms.flatMap((arm) => seeds.map((seed) => ({ arm, seed })));
const n = Math.min(availableParallelism(), 8), t0 = Date.now();
const rows = (await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, fail) => {
  const w = new Worker(new URL('./worker.js', import.meta.url), { workerData: { tasks: tasks.filter((_, i) => i % n === k) } });
  w.on('message', ok); w.on('error', fail);
})))).flat();
const by = {};
for (const r of rows) (by[r.arm] ||= []).push(r);
for (const k of Object.keys(by)) by[k].sort((a, b) => a.seed - b.seed);
const pool = (suffix) => PLAYABLE.flatMap((st) => by[`${st}/${suffix}`]);
const base = pool('judged');
console.log(`THE MATTERS  strategic play, ${per} seeds a house x ${PLAYABLE.length} houses = ${base.length} runs an arm; ${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
console.log('Legacy against the judged answers (paired by seed, ±1 SE, ~ not past 2 SE); win %; share of seeds where the answer ends highest of its kind.\n');
let flat = 0;
for (const [k, as] of Object.entries(ANSWERS)) {
  const sets = as.map((a) => pool(`${k}:${a}`));
  const best = as.map(() => 0);
  for (let i = 0; i < base.length; i++) {
    const v = sets.map((rs) => rs[i].legacy), top = Math.max(...v), w = v.filter((x) => x === top).length;
    v.forEach((x, j) => { if (x === top) best[j] += 1 / w; });
  }
  const same = sets.every((rs) => rs.every((r, i) => r.legacy === sets[0][i].legacy));
  if (same) flat++;
  console.log(`${k}${same ? '  (INERT: every answer ends the same)' : ''}`);
  as.forEach((a, j) => {
    const p = paired(sets[j].map((r) => r.legacy), base.map((r) => r.legacy));
    const win = (100 * sets[j].filter((r) => r.won).length / sets[j].length).toFixed(1);
    console.log(`  ${a.padEnd(9)} Legacy ${p.diff >= 0 ? '+' : ''}${p.diff.toFixed(3)}±${p.se.toFixed(3)}${p.real ? '' : ' ~'}  win ${win.padStart(5)}%  best on ${(100 * best[j] / base.length).toFixed(0).padStart(3)}% of seeds`);
  });
}
console.log(`\njudged: win ${(100 * base.filter((r) => r.won).length / base.length).toFixed(1)}%`);
if (flat) console.log(`${flat} kind(s) where no answer changes the century`);
