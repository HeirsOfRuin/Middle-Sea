// Regiment losses by how they met the enemy (the author, 2026-12-15: "Regiments who were
// countered should take more, those who had an advantage and weren't countered should take
// less"). army.js lossOf and bleed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bleed, lossOf } from '../src/engine/army.js';

const realm = (...types) => ({ culture: 'frankish', maa: types.map((type, i) => ({ id: i, type, men: 0.5 })) });
const plain = (r) => r.maa.map((m) => m.men);

test('a countered regiment loses more than one with the edge, in the same battle', () => {
  const mine = realm('heavy', 'archer'), foe = realm('spear', 'spear');
  const lost = bleed(mine, 0.2, { s: {}, plan: 'pitched', enemies: [[foe, 1]] });
  const heavy = lost.find((g) => g.type === 'heavy'), archer = lost.find((g) => g.type === 'archer');
  assert.equal(heavy.why, 'countered');
  assert.equal(archer.why, 'countering');
  assert.ok(heavy.lost > 0.1 && archer.lost < 0.1, `heavy ${heavy.lost}, archer ${archer.lost} of 0.5`);
});

test('the same regiment loses more against its counter than against levy alone', () => {
  const vsSpear = lossOf({}, { type: 'heavy', men: 0.5 }, 'pitched', [[realm('spear'), 1]]);
  const vsLevy = lossOf({}, { type: 'heavy', men: 0.5 }, 'pitched', [[{ maa: [] }, 1]]);
  assert.ok(vsSpear.mult > 1 && vsLevy.mult < 1, `${vsSpear.mult} against ${vsLevy.mult}`);
  assert.equal(vsLevy.why, 'suited');
});

test('without a battle (winter, supply) every regiment takes the same share', () => {
  const r = realm('heavy', 'archer', 'engineers');
  const before = plain(r);
  const lost = bleed(r, 0.1);
  lost.forEach((g, i) => assert.ok(Math.abs(g.lost - before[i] * 0.1) < 1e-12));
  assert.ok(lost.every((g) => g.why === null));
});
