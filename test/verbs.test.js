// What is measured is what is played (Deep Time's rule). A policy driving the player's verbs
// (game.js advance, with its decisions made from the turn as it stands) must end exactly
// where the same policy driving the rules (turn.js play) ends, for every temperament.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { newGame, advance } from '../src/engine/game.js';

const strip = (s) => { const o = { ...s }; delete o.v; delete o.standing; delete o.tree;   /* the family tree is a record, not a rule */ return JSON.stringify(o); };

for (const pol of Object.keys(TEMPERS)) {
  test(`${pol}: a policy through the verbs plays exactly as through the rules`, () => {
    for (const [i, start] of ['byz', 'castile', 'sicily', 'rum', 'jerusalem', 'hungary'].entries()) {
      const seed = 11 + i * 7919;
      const bot = policy(TEMPERS[pol]);
      const ruled = play(seed, { start, policy: bot, policyFor });
      let s = newGame({ seed, start, standing: TEMPERS[pol] });
      while (!s.ended) s = advance(s, { decisions: bot(s, s.realms[s.player]) }).state;
      assert.equal(strip(s), strip(ruled), `${pol} as ${start}, seed ${seed}`);
    }
  });
}
