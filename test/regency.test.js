// A child heir's regent (the author, 2026-12-03: "Regent softens it"). His Byzantine heir of six
// months, with six grown kinsmen passed over, lost 11 of 15 provinces in one turn. A child heir
// with a kinsman to rule for them now starts with half the gap to a grown heir's authority
// closed, and the regent may later take the throne.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { D } from '../src/data/tuning.js';
import { heirBase, regentFor, succeed } from '../src/engine/authority.js';
import { streamFor } from '../src/engine/rng.js';

// A game whose ruler dies this turn, leaving one son of two; kin as given.
function dying(kin) {
  const s = newGame({ seed: 7, start: 'byz' });
  const r = s.realms[s.player];
  r.kin = kin;
  r.ruler.kids = [{ age: 2, sex: 'm', name: 'John' }];
  r.ruler.dying = true;
  return s;
}
const succession = (s) => s.log.find((e) => e.kind === 'succession');

test('a child heir with a kinsman gets a regent, and half the gap to a grown heir', () => {
  assert.equal(heirBase({ age: 2, sex: 'm' }, 5, true) - heirBase({ age: 2, sex: 'm' }, 5, false), D.regency.aid * (D.heirAdult - D.heirChild));
  assert.equal(heirBase({ age: 20, sex: 'm' }, 5, true), heirBase({ age: 20, sex: 'm' }, 5, false), 'a grown heir needs no regent');
  const w = dying(3), wo = dying(0);
  assert.equal(regentFor(w.realms.byz, w.realms.byz.ruler.kids[0]), true);
  assert.equal(regentFor(wo.realms.byz, wo.realms.byz.ruler.kids[0]), false);
  // The warning counts the regent too.
  assert.match(view(w).dynasty.succession.line, /regent/);
  assert.ok(view(w).dynasty.succession.heirAuthority > view(wo).dynasty.succession.heirAuthority);
  const a = advance(w, decide(w, 'strategic')).state, b = advance(wo, decide(wo, 'strategic')).state;
  assert.equal(succession(a)?.regent, true);
  assert.equal(succession(b)?.regent, undefined);
  assert.ok(a.realms.byz.regent, 'the regency is kept until the heir is of age');
  // 6.5 from the regent, and more where the child alone would have had revolts to put down (each
  // costs a point of authority): measured 45 against 36 on this seed.
  assert.ok(succession(a).auth - succession(b).auth >= 6, `${succession(a).auth} against ${succession(b).auth}`);
});

test('a regent who takes the throne rules as a kinsman, and the regency ends', () => {
  const s = advance(dying(3), decide(dying(3), 'strategic')).state;
  const r = s.realms.byz, kin = r.kin;
  succeed(s, r, streamFor(s.seed, s.t, 'test'), () => ({}), true);
  assert.equal(r.regent, null);
  assert.equal(r.kin, kin - 1, 'the regent came from the kin');
  assert.ok(r.ruler.age >= 18 && r.ruler.kinsman);
  assert.equal(s.dynasty.at(-1).usurped, true);
});
