// How many decisions a half-year holds, in the game as played (DESIGN §4: "a winter with no
// matter should be rare"; FRAME-phase3 prep 3). Strategic play drives the player's verbs on each
// playable house; before every advance the screen's view is read, as a person would see it:
// the matters waiting at court, the cards that stop the year, and how many of each have two or
// more answers that can be given. A half-year with neither is "empty" (its standing orders,
// armies and plans are still there to change; those are not counted).
//   node sim/decisions.js [seeds per house = 20]
import { newGame, advance, view } from '../src/engine/game.js';
import { PLAYABLE } from '../src/data/era1100.js';
import { TEMPERS } from '../src/engine/policy.js';
import { decide } from './bot.js';

const per = Number(process.argv[2] || 20);
const seeds = Array.from({ length: per }, (_, i) => 17 + i * 7907);
const live = (answers) => (answers || []).filter((a) => a.ok !== false).length >= 2;
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const se = (xs) => { const m = mean(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, xs.length - 1) / (xs.length || 1)); };
const f = (x, d = 2) => x.toFixed(d);

const t0 = Date.now();
const out = [];
for (const start of PLAYABLE) {
  const runs = [];
  for (const seed of seeds) {
    let s = newGame({ seed, start, standing: TEMPERS.strategic });
    const r = { halves: 0, matters: 0, liveMatters: 0, cards: 0, liveCards: 0, empty: 0, emptyRun: 0, longest: 0, kinds: {} };
    for (let guard = 0; !s.ended && guard < 1000; guard++) {
      const v = view(s);
      if (v.realm) {
        // Matters are counted the half-year they arrive, not again while they wait.
        const fresh = (v.matters || []).filter((m) => !m.waiting);
        const lm = fresh.filter((m) => live(m.answers)).length, lc = (v.cards || []).filter((c) => live(c.answers)).length;
        r.halves++; r.matters += fresh.length; r.liveMatters += lm; r.cards += (v.cards || []).length; r.liveCards += lc;
        for (const m of fresh) r.kinds[m.kind] = (r.kinds[m.kind] || 0) + 1;
        if (!lm && !lc && !(v.matters || []).some((m) => live(m.answers))) { r.empty++; r.emptyRun++; r.longest = Math.max(r.longest, r.emptyRun); } else r.emptyRun = 0;
      }
      s = advance(s, decide(s, 'strategic')).state;
    }
    r.topKind = Math.max(0, ...Object.values(r.kinds));
    runs.push(r);
  }
  out.push({ start, runs });
}

console.log(`DECISIONS A HALF-YEAR HOLDS  strategic play through the verbs, ${per} seeds a house; ${per * PLAYABLE.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)} s. ±1 SE over runs.`);
console.log('  matters: new at court that half-year; live: two or more answers can be given; cards: stop the year.');
console.log('  empty: no live matter waiting and no live card; longest: the longest run of empty half-years.');
console.log('  top kind: the most times one kind of matter came in a run.\n');
console.log('house       half-years  matters/half  live/half   cards/half  empty %      longest  top kind');
const all = out.flatMap((o) => o.runs);
for (const { start, runs } of [...out, { start: 'all', runs: all }]) {
  const per = (k) => runs.map((r) => r[k] / Math.max(1, r.halves));
  const emp = runs.map((r) => (100 * r.empty) / Math.max(1, r.halves));
  console.log(`${start.padEnd(11)} ${f(mean(runs.map((r) => r.halves)), 0).padStart(10)}  ${f(mean(per('matters')))} ±${f(se(per('matters')))}  ${f(mean(per('liveMatters')))} ±${f(se(per('liveMatters')))}  ${f(mean(per('cards')))} ±${f(se(per('cards')))}  ${f(mean(emp), 1).padStart(5)} ±${f(se(emp), 1)}  ${f(mean(runs.map((r) => r.longest)), 1).padStart(7)}  ${f(mean(runs.map((r) => r.topKind)), 1).padStart(8)}`);
}
