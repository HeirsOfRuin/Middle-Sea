// "Wait a year" (FRAME-century A, the author's revision of 2026-12-05) plays a second season
// with no new orders only when view().attention is empty. This holds that such a season never
// decides anything for the player: no card was waiting, and no matter left the tray unanswered
// (every matter there before the season is still there after it, to be answered by hand).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { policy, TEMPERS } from '../src/engine/policy.js';
import { newGame, advance, view } from '../src/engine/game.js';

test('a waited season decides nothing for the player', () => {
  let waited = 0, stopped = 0;
  for (const [i, start] of ['byz', 'sicily', 'jerusalem'].entries()) {
    const seed = 23 + i * 7919;
    const bot = policy(TEMPERS.strategic);
    let s = newGame({ seed, start, standing: TEMPERS.strategic });
    while (!s.ended && s.t < 120) {
      const d = bot(s, s.realms[s.player]);
      s = advance(s, { decisions: d }).state;           // the season the player saw
      if (s.ended || !s.realms[s.player].alive) break;
      const v = view(s);
      if (v.attention.length) { stopped++; continue; }   // the wait stops here
      assert.equal(v.cards.length, 0, `${start} t${s.t}: a card was waiting`);
      assert.ok(!v.matters.some((m) => m.dueNow), `${start} t${s.t}: a matter was due`);
      const before = v.matters.map((m) => m.key);
      s = advance(s, { decisions: { tax: d.tax } }).state;
      waited++;
      if (s.ended || !s.realms[s.player].alive) break;
      const after = new Set(view(s).matters.map((m) => m.key));
      for (const k of before) assert.ok(after.has(k), `${start} t${s.t}: matter ${k} was decided without the player`);
    }
  }
  assert.ok(waited > 20 && stopped > 5, `waited ${waited}, stopped ${stopped}: both paths are exercised`);
});
