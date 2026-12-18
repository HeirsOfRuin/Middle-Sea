// Rivals' rulers by name (FRAME-story §8, question 3: "a thread needs a person; 'ruler of Aragon,
// 27' cannot be an enemy you remember"). A ruler of the era's start is named only where the
// family is checked (names.js FAMILIES); every ruler who comes to the throne in play is named
// from the culture's list. Names are drawn on streams of their own and feed no rule: the golden
// centuries with the names taken out hashed as before (tools/_namecheck.mjs, 12 of 12).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/game.js';
import { play } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { FAMILIES, namesFor } from '../src/data/names.js';

test('a rival of 1100 is named only where its family is checked', () => {
  const s = newGame({ seed: 3, start: 'sicily' });
  assert.equal(s.realms.byz.ruler.name, 'Alexios');
  assert.equal(s.realms.hungary.ruler.name, 'Coloman');
  const unnamed = Object.values(s.realms).filter((r) => r.id !== s.player && !FAMILIES[r.id]);
  assert.ok(unnamed.length > 50);
  for (const r of unnamed) assert.equal(r.ruler.name, undefined, `${r.id} was named from memory`);
});

test('every ruler crowned in play has a name from the culture\'s list', () => {
  const s = play(5, { start: 'hungary', policy: policy(TEMPERS.strategic), policyFor });
  let crowned = 0;
  for (const r of Object.values(s.realms)) {
    if (r.id === s.player || !r.alive || !(r.ruler.from > 0)) continue;
    crowned++;
    assert.ok(r.ruler.name, `${r.id}'s ruler since ${r.ruler.from} has no name`);
    assert.ok(namesFor(r.culture, r.faith)[r.ruler.sex].includes(r.ruler.name), `${r.ruler.name} is not of ${r.culture}`);
  }
  assert.ok(crowned > 20, `only ${crowned} rivals crowned in a century`);
});
