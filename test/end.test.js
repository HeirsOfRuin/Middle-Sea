// The end of the century (the author, 2026-12-05: "I can't save a code from here or look at the
// chronicle ... a congratulatory screen showing me some stats and my map painted"). The view of
// an ended game carries the summary, the chronicle and the ledger, a fallen house included, and
// the map it paints is never empty for a house that held land. The seeds are the first that end
// each way under the current rules (Sicily 1 lost its capital once capture was merged, 2026-12-15;
// Jerusalem 6 kept it once Sicily's moments came, 2026-12-18, and Jerusalem 3 is the first to lose it;
// Sicily 6 is the first to last under the strongholds, 2026-12-29; Jerusalem 3 lasts and 6 loses it
// again since Jerusalem was refitted, 2026-12-31).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { policy, TEMPERS } from '../src/engine/policy.js';
import { newGame, advance, view } from '../src/engine/game.js';

for (const [start, seed, why] of [['sicily', 6, 'era'], ['jerusalem', 6, 'capital']]) {
  test(`${start}: the end screen has its numbers (${why})`, () => {
    const bot = policy(TEMPERS.strategic);
    let s = newGame({ seed, start, standing: TEMPERS.strategic });
    while (!s.ended) s = advance(s, { decisions: bot(s, s.realms[s.player]) }).state;
    const v = view(s);
    assert.equal(v.ended.why, why);
    const S = v.summary;
    assert.ok(S && v.chronicle?.length && v.ledger, 'summary, chronicle and ledger are there');
    assert.ok(S.painted.held.length > 0, 'the painted map shows land');
    assert.equal(S.land.end, S.held.length);
    for (const k of ['declared', 'won', 'lost']) assert.ok(Number.isInteger(S.wars[k]));
    assert.ok(S.reigns >= 1 && S.battles.won + S.battles.lost >= 0);
  });
}
