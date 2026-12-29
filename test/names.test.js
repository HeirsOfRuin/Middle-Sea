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
import { FAMILIES, PAPAL, namesFor } from '../src/data/names.js';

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
    // A fief's lord is the granting ruler's son (matters.js 'landask'), named in his father's
    // land: Hasan, son of a Shia house, ruling an Armenian province, is right.
    if (r.id === s.player || !r.alive || !(r.ruler.from > 0) || r.born === 'granted') continue;
    crowned++;
    assert.ok(r.ruler.name, `${r.id}'s ruler since ${r.ruler.from} has no name`);
    // A pope takes a papal name (papacy.js, FRAME-papacy), not one of his culture's.
    assert.ok((r.pope ? PAPAL : namesFor(r.culture, r.faith)[r.ruler.sex]).includes(r.ruler.name), `${r.ruler.name} is not of ${r.culture}`);
  }
  assert.ok(crowned > 20, `only ${crowned} rivals crowned in a century`);
});

// A thread carries its person (FRAME-story layer 2): the exile you shelter is the claimant who
// comes back, by the same name, with the year it began.
import { answerMatters, drawMatters } from '../src/engine/matters.js';
import { neighbours } from '../src/engine/world.js';
import { matters as matterView } from '../src/engine/views.js';

test('the exile you shelter comes back as the claimant, by name', () => {
  const s = newGame({ seed: 11, start: 'sicily' });
  const r = s.realms[s.player], x = neighbours(s, r)[0];
  r.gold = 500;
  s.matters = { [r.id]: [{ key: 'k', kind: 'refugee', at: x.id, t: s.t, due: s.t, facts: { person: 'Tancred' },
    answers: [{ id: 'shelter', ok: true, gold: -10 }, { id: 'away', ok: true }] }] };
  // The chance a chain is drawn is the engine's own; shelter always makes one.
  answerMatters(s, r, { k: 'shelter' });
  const c = r.chains.find((y) => y.kind === 'claimant');
  assert.deepEqual([c.person, c.since, c.at], ['Tancred', 0, x.id]);
  c.due = s.t = 4;
  r.mattersAt = {}; r.mattersN = {};
  drawMatters(s);
  const m = matterView(s).find((y) => y.kind === 'claimant');
  assert.ok(m, 'the claimant did not come');
  assert.equal(m.facts.person, 'Tancred');
  assert.equal(m.sinceYear, 1100);
});

// Until 2026-12-29 the exile took the throne under his own name and the last ruler's sex: Georgia
// was ruled by a queen Liparit (Hungary's game, seed 5).
test('the exile put on his throne follows a queen as a king', () => {
  const s = newGame({ seed: 11, start: 'sicily' });
  const r = s.realms[s.player], x = neighbours(s, r).find((y) => !y.pope);
  x.ruler.sex = 'f'; x.ruler.name = 'Tamar';
  s.matters = { [r.id]: [{ key: 'k', kind: 'restore', at: x.id, t: s.t, due: s.t, facts: { person: 'Tancred', won: [] }, answers: [{ id: 'throne', ok: true }] }] };
  answerMatters(s, r, { k: 'throne' });
  assert.deepEqual([x.ruler.name, x.ruler.sex], ['Tancred', 'm']);
});

// The reign as a chapter (FRAME-story layer 3): an ended reign earns an epithet from its record,
// the first that fits; a reign still running earns none.
import { epithetOf } from '../src/engine/views.js';

test('an ended reign earns its epithet from what it did', () => {
  const base = { years: 10, landFrom: 5, land: 5, won: 0, lost: 0, built: 0, age: 40 };
  assert.equal(epithetOf({ ...base, land: 9 }), 'the Conqueror');
  assert.equal(epithetOf({ ...base, land: 2 }), 'the Unlucky');
  assert.equal(epithetOf({ ...base, built: 7 }), 'the Builder');
  assert.equal(epithetOf({ ...base, years: 1, fell: true }), 'the Bold');
  assert.equal(epithetOf({ ...base, land: 9, captive: true }), 'the Captive');
  assert.equal(epithetOf({ ...base, land: 9, now: true }), null);
  assert.equal(epithetOf(base), null);
});
