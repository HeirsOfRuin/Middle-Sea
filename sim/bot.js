// The reference players: every temperament of the policy builder (src/engine/policy.js),
// acting only through the player's verbs (game.js advance) and deciding from the winter as it
// stands. test/verbs.test.js proves this plays exactly as the rules do.
//
// They do not play like a person. What they never do is written in the policy builder; the
// gate (sim/gate.js) measures each part, and gate:check fails any part that changes nothing.

import { policy, TEMPERS } from '../src/engine/policy.js';

export const POLICIES = Object.keys(TEMPERS);

/** The input for one turn: decisions in winter, none in summer. */
export function decide(state, name = 'strategic') {
  if (state.t % 2 !== 0) return {};
  return { decisions: policy(TEMPERS[name])(state, state.realms[state.player]) };
}
