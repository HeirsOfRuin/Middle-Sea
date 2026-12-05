// How far "Wait a year" goes (FRAME-century A). Good play runs through the player's verbs; on
// each turn this asks: had the player pressed "Wait a year" here, would its second season have
// been played (view().attention empty after the first), or would it have stopped, and on what?
// A rate, not a forecast of play: the bot buys something on most turns, a person saving up does not.
// Usage: node tools/quiet.mjs [seeds per house, default 2]
import { policy, TEMPERS } from '../src/engine/policy.js';
import { newGame, advance, view } from '../src/engine/game.js';

const n = Number(process.argv[2] || 2);
const houses = ['byz', 'castile', 'sicily', 'rum', 'jerusalem', 'hungary'];
let turns = 0, played = 0; const why = {};
for (const [i, start] of houses.entries()) for (let k = 0; k < n; k++) {
  const seed = 101 + i * 7919 + k * 31;
  const bot = policy(TEMPERS.strategic);
  let s = newGame({ seed, start, standing: TEMPERS.strategic });
  while (!s.ended && s.realms[s.player].alive) {
    s = advance(s, { decisions: bot(s, s.realms[s.player]) }).state;
    if (s.ended || !s.realms[s.player].alive) break;
    const a = view(s).attention;
    turns++;
    if (!a.length) played++;
    for (const w of new Set(a.map((x) => x.why))) why[w] = (why[w] || 0) + 1;
  }
}
const pc = (x) => `${(100 * x / turns).toFixed(1)}%`;
const se = (p) => (100 * Math.sqrt(p * (1 - p) / turns)).toFixed(1);
console.log(`${houses.length * n} centuries of strategic play, ${turns} turns`);
console.log(`a wait plays its second season on ${pc(played)} ±${se(played / turns)} of turns`);
for (const [k, v] of Object.entries(why)) console.log(`  stops at ${k.padEnd(7)} ${pc(v)}`);
