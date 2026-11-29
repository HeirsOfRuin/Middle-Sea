// sim/adapter.js: connects this game to the game-measure kit (sim/run.js). The kit files are
// not edited per game; this one is. The kill-gate tables are sim/gate.js, which plays the
// rules directly on four cores; this adapter plays through the verbs, as a person does.

import { newGame, advance } from '../src/engine/game.js';
import { ladder, won, great } from '../src/engine/legacy.js';
import { provsOf } from '../src/engine/world.js';
import { PLAYABLE } from '../src/data/era1100.js';
import { TEMPERS } from '../src/engine/policy.js';
import { decide, POLICIES } from './bot.js';

export const axes = { policy: POLICIES, start: PLAYABLE };
export const defaults = { policy: 'strategic', start: 'sicily' };

export function play(seed, opts = {}) {
  const pol = opts.policy || defaults.policy;
  let s = newGame({ seed, start: opts.start || defaults.start, standing: TEMPERS[pol] });
  for (let guard = 0; !s.ended && guard < 1000; guard++) s = advance(s, decide(s, pol)).state;
  return s;
}

export function progress(s) {
  const missing = [];
  if (!s.ended) missing.push('never ended');
  if (s.t < 2) missing.push(`only ${s.t} turns played`);
  return missing;
}

export function metrics(s) {
  const l = ladder(s), me = s.realms[s.player];
  return { win: won(s), top3: great(s), survive: s.ended?.why === 'era', legacy: l.mine, rung: l.rank, provinces: me.alive ? provsOf(s, me.id).length : 0, turns: s.t };
}

export function digest(s) {
  return JSON.stringify([s.ended, s.t, ladder(s).mine]);
}

export function trace(s) {
  return s.log.map((e) => `${1100 + (e.t >> 1)} ${e.t % 2 ? 'summer' : 'winter'}  ${e.kind}`).join('\n') + `\n${s.ended.why}`;
}
