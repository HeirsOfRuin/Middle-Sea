// What can never be true. Impossibility assertions, not magnitudes: magnitude asserts get
// deleted on the first rebalance; these survive it. Each plays real centuries through the
// player's verbs with the reference bots.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view, kingdoms } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { TEMPERS } from '../src/engine/policy.js';

function century(seed, start, pol, each = () => {}) {
  let s = newGame({ seed, start, standing: TEMPERS[pol] });
  for (let i = 0; !s.ended && i < 400; i++) { const t = s.t; s = advance(s, decide(s, pol)).state; assert.ok(s.t === t + 1 || s.ended, 'the clock moved'); each(s); }
  return s;
}
const CASES = [[3, 'sicily', 'strategic'], [5, 'byz', 'wide'], [8, 'jerusalem', 'merchant'], [13, 'rum', 'blob'], [21, 'castile', 'dynastic'], [34, 'hungary', 'careful']];

test('every century ends, and the clock moves every turn', () => {
  for (const [seed, start, pol] of CASES) {
    const s = century(seed, start, pol);
    assert.ok(s.ended, `${start} ${pol} never ended`);
    assert.ok(['era', 'capital', 'extinct', 'deposed'].includes(s.ended.why));
  }
});

test('no number goes non-finite or below nothing; every province has a living holder', () => {
  for (const [seed, start, pol] of CASES.slice(0, 3)) century(seed, start, pol, (s) => {
    for (const r of Object.values(s.realms)) {
      for (const k of ['auth', 'gold', 'men', 'loy']) assert.ok(Number.isFinite(r[k]), `${r.id}.${k} at t ${s.t}`);
      assert.ok(r.gold >= 0 && r.men >= -1e-9 && r.auth >= 0 && r.auth <= 100, `${r.id} out of range at t ${s.t}`);
    }
    for (const p of Object.values(s.prov)) assert.ok(s.realms[p.owner]?.alive, `${p.id} held by nobody living at t ${s.t}`);
    for (const f of Object.keys(s.zeal)) assert.ok(s.zeal[f] >= 0 && s.zeal[f] <= 100);
  });
});

test('same seed and same choices give the same century', () => {
  assert.deepEqual(century(7, 'sicily', 'strategic'), century(7, 'sicily', 'strategic'));
});

test('a finished era refuses another turn', () => {
  const s = century(9, 'sicily', 'strategic');
  assert.throws(() => advance(s, {}), /over/);
});

test('the view is computed, never NaN, for every house', () => {
  for (const start of ['byz', 'castile', 'sicily', 'rum', 'jerusalem', 'hungary']) {
    const v = view(newGame({ seed: 1, start }));
    for (const k of ['authority', 'load', 'margin', 'gold', 'men', 'levy', 'income']) assert.ok(Number.isFinite(v.realm[k]), `${start} ${k}`);
    assert.equal(v.year, 1100); assert.equal(v.season, 'winter');
  }
});

// A harder start (D.hard) takes from the player's realm only. Any house may take it, a founded
// one too; never the tutorial, never a lord inside a kingdom.
test('a harder start cuts the player and no one else', () => {
  const a = newGame({ seed: 7, start: 'sicily' }), b = newGame({ seed: 7, start: 'sicily', hard: 2 });
  assert.ok(view(b).realm.income < view(a).realm.income && view(b).realm.levy < view(a).realm.levy);
  for (const id of Object.keys(a.realms)) if (id !== a.player) assert.equal(a.realms[id].men, b.realms[id].men);
  assert.equal(view(b).hard, 2);
  assert.ok(b.opts.cut > 0 && b.opts.cut < 1);   // the cut is the save's own, fixed when the game began
  assert.equal(view(newGame({ seed: 7, start: 'byz', hard: 1 })).hard, 1);
  assert.throws(() => newGame({ seed: 7, start: 'sicily', hard: 3 }));
  const k = kingdoms()[0], founder = { house: 'Test', name: 'Founder', sex: 'm', mar: 5, stw: 5, dip: 5, age: 'settled' };
  const lord = { kingdom: k.id, pid: k.provinces[0].id };
  assert.doesNotThrow(() => newGame({ seed: 7, founder, lord }));
  assert.throws(() => newGame({ seed: 7, founder, lord, hard: 1 }));
  assert.equal(view(newGame({ seed: 7, start: 'aragon', founder, hard: 2 })).hard, 2);
  assert.throws(() => newGame({ seed: 7, start: 'sicily', hard: 1, tutorial: true }));
});
