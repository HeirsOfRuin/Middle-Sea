// A building begun in a province's last free slot stands when its time is done. Until
// 2026-12-12 it was paid for and never stood: the rule that finishes a building counted the
// building itself against the free slots (the author: "it never finishes").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/engine/game.js';
import { beginRaise, raisable, slotsOf, techTurn } from '../src/engine/tech.js';

test('the building in the last free slot stands', () => {
  const s = G.newGame({ seed: 7, start: 'sicily' });
  const r = s.realms[s.player], pid = r.capital, p = s.prov[pid];
  p.bld = p.bld || [];
  const ids = raisable(s, r, pid);
  while (p.bld.length < slotsOf(s, p) - 1) p.bld.push(ids[p.bld.length]);
  const last = raisable(s, r, pid)[0];
  assert.ok(last, 'one slot is free');
  beginRaise(s, r, pid, last);
  p.raising.done = s.t;
  techTurn(s, {});
  assert.equal(p.raising, null);
  assert.ok(p.bld.includes(last), 'it stands');
  assert.equal(p.bld.length, slotsOf(s, p), 'every slot is full');
  assert.equal(raisable(s, r, pid).length, 0, 'and nothing more can be begun');
});
