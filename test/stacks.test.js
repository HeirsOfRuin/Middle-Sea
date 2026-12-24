// Banners on the map (src/ui/stacks.js): nothing is lost by stacking, and yours stay yours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stackArmies } from '../src/ui/stacks.js';

const AT = { a: [0, 0], b: [10, 0], c: [200, 0] };
const at = (p) => AT[p];
const army = (pid, men, x = {}) => ({ pid, men, colour: '#000000', ...x });

test('one province shows one pennon a side, with every man and army counted', () => {
  const list = [army('a', 5), army('a', 3), army('a', 7, { foe: true }), army('a', 2, { mine: true }), army('a', 4, { company: true })];
  const out = stackArmies(list, at);
  assert.equal(out.length, 4);
  assert.equal(out.reduce((n, s) => n + s.men, 0), 21);
  assert.equal(out.reduce((n, s) => n + s.count, 0), 5);
  assert.ok(out.at(-1).mine, 'yours is drawn last, on top');
});

test('the army you command stands alone', () => {
  const out = stackArmies([army('a', 5, { mine: true }), army('a', 3, { mine: true, selected: true })], at);
  assert.deepEqual(out.map((s) => s.men).sort(), [3, 5]);
});

test('neighbours too close to read are joined at the largest, never yours, never across sides', () => {
  const out = stackArmies([army('a', 2), army('b', 6), army('c', 1), army('a', 9, { foe: true })], at);
  const other = out.filter((s) => !s.foe);
  assert.deepEqual(other.map((s) => [s.pid, s.men, s.count]).sort(), [['b', 8, 2], ['c', 1, 1]]);
  assert.equal(out.find((s) => s.foe).men, 9);
  assert.equal(stackArmies([army('a', 2, { mine: true }), army('b', 6, { mine: true })], at).length, 2);
});
