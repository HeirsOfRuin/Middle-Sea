// The winter's matters, measured (DESIGN §4: "each is best on some seeds"). For each kind of
// matter, strategic play is run with every answer of that kind forced, on the same seeds; the
// other kinds are answered as the temperament judges. A paired comparison by seed: for each
// answer, its mean Legacy against the judged baseline (±1 SE, ~ inside 2 SE) and the share of
// seeds on which it ends with the highest Legacy of the kind's answers (ties shared).
//   node sim/matters.js [seeds per house = 40] [--moments[=house] [--era=era1347]] [--kinds=a,b]
// --kinds: only those kinds, with the share of runs in which each came.
// --moments: one house's moments (moments.js, stories.js) instead, on that house alone (Sicily's
// unless it is named). A moment that did not come
// ends every answer the same; the share of seeds where an answer is best is then counted over
// the seeds where the answers differ, and that share of seeds is printed.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { PLAYABLE, useEra } from '../src/data/era.js';
import { paired } from './stats.js';
import { MOMENT_ANSWERS, MOMENT_HOUSES } from '../src/engine/moments.js';

const per = Number(process.argv.slice(2).find((a) => !a.startsWith('--')) || 40), MARG = process.argv.find((a) => a.startsWith('--moments')), MOMENTS = MARG && (MARG.split('=')[1] || 'sicily');
const ERA_ID = (process.argv.find((a) => a.startsWith('--era=')) || '').slice(6) || 'era1100';
useEra(ERA_ID);
if (MOMENTS && !MOMENT_HOUSES[`${ERA_ID}:${MOMENTS}`]) throw new Error(`${MOMENTS} has no moments in ${ERA_ID}: ${Object.keys(MOMENT_HOUSES).join(', ')}`);
const seeds = Array.from({ length: per }, (_, i) => 11 + i * 7907);
const MATTERS = {
  debt: ['borrow', 'plate', 'disband'], unrest: ['garrison', 'grant', 'ignore'], threat: ['levy', 'bribe', 'ignore'],
  vassal: ['gift', 'demand', 'ignore'], offer: ['accept', 'dowry', 'decline'], merchants: ['charter', 'tax', 'refuse'],
  order: ['patron', 'decline'], raid: ['allow', 'forbid'], call: ['preach', 'quiet'], clergy: ['endow', 'tithe', 'ignore'],
  // The deeper court (2026-12-02), and the matters that follow from an earlier answer.
  see: ['appoint', 'defer', 'sell'], famine: ['grain', 'remit', 'ignore'], pilgrims: ['escort', 'toll', 'ignore'], relic: ['buy', 'decline'],
  heresy: ['suppress', 'debate', 'tolerate'], sect: ['root', 'accommodate'], refugee: ['shelter', 'hand', 'away'], claimant: ['back', 'refuse'],
  loan: ['take', 'decline'], creditors: ['pay', 'concession', 'default'], feud: ['judge', 'side', 'ignore'], feast: ['host', 'decline'],
  bastard: ['acknowledge', 'pension', 'deny'], pretender: ['crush', 'buy', 'ignore'], fire: ['rebuild', 'corvee', 'let'], scholars: ['patron', 'decline'],
  // A thread's third beat (FRAME-story §10 B, 2026-12-22).
  restore: ['throne', 'pension', 'keep'], inheritance: ['bankers', 'war', 'thread', 'claim', 'fresh'], landask: ['fief', 'council', 'refuse'], bishop: ['recognise', 'suppress', 'spread'],
  // A captive (FRAME-captive, 2026-12-10): the captor's answers, the captive realm's, a ransom owed.
  // The Papacy (FRAME-papacy, 2026-12-23): Rome taken, and the pope's plea for it.
  rome: ['ownpope', 'terms', 'hold'], romeback: ['return', 'refuse'],
  captive: ['ransom', 'terms', 'keep'], ransom: ['pay', 'instal', 'cede', 'crown', 'leave'], owed: ['pay', 'default'],
};
const KINDS = (process.argv.find((a) => a.startsWith('--kinds=')) || '').slice(8).split(',').filter(Boolean);
const ANSWERS = MOMENTS ? Object.fromEntries(MOMENT_HOUSES[`${ERA_ID}:${MOMENTS}`].map((k) => [k, MOMENT_ANSWERS[k]])) : KINDS.length ? Object.fromEntries(KINDS.map((k) => [k, MATTERS[k]])) : MATTERS, HOUSES = MOMENTS ? [MOMENTS] : [...PLAYABLE];
const arms = [], world = ERA_ID === 'era1100' ? {} : { world: { era: ERA_ID } };
for (const start of HOUSES) {
  arms.push({ name: `${start}/judged`, start, pol: 'strategic', ...world });
  for (const [k, as] of Object.entries(ANSWERS)) for (const a of as) arms.push({ name: `${start}/${k}:${a}`, start, pol: 'strategic', parts: { force: { [k]: a } }, ...world });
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
const pool = (suffix) => HOUSES.flatMap((st) => by[`${st}/${suffix}`]);
const base = pool('judged');
console.log(`THE MATTERS  strategic play, ${per} seeds a house x ${HOUSES.length} houses = ${base.length} runs an arm; ${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
console.log('Legacy against the judged answers (paired by seed, ±1 SE, ~ not past 2 SE); win %; share of seeds where the answer ends highest of its kind.\n');
let flat = 0;
for (const [k, as] of Object.entries(ANSWERS)) {
  const sets = as.map((a) => pool(`${k}:${a}`));
  const best = as.map(() => 0);
  let apart = 0;
  for (let i = 0; i < base.length; i++) {
    const v = sets.map((rs) => rs[i].legacy), top = Math.max(...v), w = v.filter((x) => x === top).length;
    if ((MOMENTS || KINDS.length) && w === v.length) continue;
    apart++;
    v.forEach((x, j) => { if (x === top) best[j] += 1 / w; });
  }
  const same = sets.every((rs) => rs.every((r, i) => r.legacy === sets[0][i].legacy));
  if (same) flat++;
  console.log(`${k}${same ? '  (INERT: every answer ends the same)' : ''}${MOMENTS || KINDS.length ? `  (the answers differ on ${apart} of ${base.length} seeds)` : ''}`);
  as.forEach((a, j) => {
    const p = paired(sets[j].map((r) => r.legacy), base.map((r) => r.legacy));
    const win = (100 * sets[j].filter((r) => r.won).length / sets[j].length).toFixed(1);
    console.log(`  ${a.padEnd(9)} Legacy ${p.diff >= 0 ? '+' : ''}${p.diff.toFixed(3)}±${p.se.toFixed(3)}${p.real ? '' : ' ~'}  win ${win.padStart(5)}%  best on ${(100 * best[j] / Math.max(1, apart)).toFixed(0).padStart(3)}% of seeds`);
  });
}
if (KINDS.includes('inheritance')) { const n = base.reduce((a, r) => a + r.succ.length, 0), had = base.reduce((a, r) => a + (r.met?.inheritance || 0), 0); console.log(`\nsuccessions with something to hand on (judged arm): ${had} of ${n}, ${(100 * had / Math.max(1, n)).toFixed(0)}%`); }
if (KINDS.length) console.log(`\ncame (judged arm, share of runs): ${KINDS.map((k) => `${k} ${(100 * base.filter((r) => r.met?.[k]).length / base.length).toFixed(0)}%`).join(', ')}`);
if (MOMENTS === 'sicily') { const took = pool('antipope:antipope'); console.log(`\nthe pope in your hands, in runs forced to take the other pope's crown: ${(100 * took.filter((r) => r.moments?.includes('popetaken')).length / took.length).toFixed(0)}%`); }
// A forced answer the treasury cannot meet falls back to the last, and the averages do not show it
// (R43: seven answers that could seldom or never be given passed every other bar).
if (MOMENTS) for (const [k, as] of Object.entries(ANSWERS)) { const poor = as.map((a) => { const m = pool(`${k}:${a}`).filter((r) => r.took?.[k]); return [a, m.filter((r) => r.took[k] === a).length / Math.max(1, m.length)]; }).filter(([, v]) => v < 0.995); if (poor.length) console.log(`\n${k}: given when chosen ${poor.map(([a, v]) => `${a} ${(100 * v).toFixed(0)}%${v < 0.5 ? ' (TOO DEAR)' : ''}`).join(', ')}`); }
if (MOMENTS) console.log(`\nfired (judged arm): ${Object.keys(ANSWERS).map((k) => `${k} ${(100 * base.filter((r) => r.moments?.includes(k)).length / base.length).toFixed(0)}%`).join(', ')}`);
console.log(`\njudged: win ${(100 * base.filter((r) => r.won).length / base.length).toFixed(1)}%`);
if (flat) console.log(`${flat} kind(s) where no answer changes the century`);
