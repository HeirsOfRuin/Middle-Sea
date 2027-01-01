// The two early eras as frameworks (docs/FRAME-era323.md, FRAME-era527.md; the author, 2026-12-31:
// "start the basic framework for the other 2 eras"). Each is a whole world that plays to its end
// by the same rules, meets nothing of another era's, and leaves 1100 as it was.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { play } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { newGame, advance, view, serialize, deserialize, chooseEra, eraNow, yearName } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { ERA, PLAYABLE, PROVINCES, REALMS } from '../src/data/era.js';
import { FAMILY } from '../src/data/faiths.js';
import { NAMES, REALM_NAMES, FAMILIES, HOUSES } from '../src/data/names.js';

const hash = (s) => createHash('sha256').update(JSON.stringify(s)).digest('hex');
const bot = () => policy(TEMPERS.strategic);
const EARLY = ['era323', 'era527'];

for (const era of EARLY) {
  test(`${era}: a whole world, every realm with its faith, people, name and capital`, () => {
    chooseEra(era);
    try {
      assert.equal(PROVINCES.length, 199);
      for (const [id, d] of Object.entries(REALMS)) {
        assert.ok(FAMILY[d.faith], `${id}: faith ${d.faith}`);
        assert.ok(NAMES[d.culture], `${id}: no names for ${d.culture}`);
        assert.ok(REALM_NAMES[id], `${id} has no name`);
        assert.equal(PROVINCES.find((p) => p[0] === d.capital)?.[3], id, `${id}: its capital is not its own`);
        if (d.over) assert.ok(REALMS[d.over], `${id} is bound to ${d.over}`);
      }
      for (const p of PROVINCES) { assert.ok(FAMILY[p[4]], `${p[0]}: ${p[4]}`); assert.ok(NAMES[p[5]], `${p[0]}: ${p[5]}`); }
      // Seleucus starts bound to the regent (the author, 2027-01-01: "small land to start, as a vassal").
      for (const id of PLAYABLE) { assert.ok(REALMS[id].ruler && (!REALMS[id].over || id === 'seleucid'), id); assert.ok(FAMILIES[id] && HOUSES[id], id); assert.equal(FAMILIES[id].kids.length, REALMS[id].kids.length, id); }
    } finally { chooseEra('era1100'); }
  });
  test(`${era}: every house opens on a screen, takes its turns, and saves and loads`, () => {
    chooseEra(era);
    const houses = [...PLAYABLE];
    for (const start of houses) {
      let s = newGame({ seed: 5, start, era });
      for (let i = 0; i < 6 && !s.ended; i++) s = advance(s, decide(s, 'strategic')).state;
      const v = view(s);
      assert.equal(v.era.id, era);
      const back = deserialize(serialize(s));
      assert.deepEqual(back, s);
    }
    chooseEra('era1100');
  });
}

test('each early era plays to its end with no crusade, order, pope or plague, and 1100 is unmoved', () => {
  const before = hash(play(5, { start: 'castile', policy: bot(), policyFor }));
  for (const [era, start] of [['era323', 'ptolemy'], ['era527', 'byz']]) {
    const s = play(9, { start, era, policy: bot(), policyFor });
    assert.ok(s.ended, era);
    assert.equal(s.stats.holy.length, 0, era);
    assert.ok(s.orders.every((o) => !o.men && !o.patrons.length), era);
    for (const e of s.log) assert.ok(!['plague', 'excommunicated', 'patron'].includes(e.kind), `${era}: ${e.kind}`);
    for (const r of Object.values(s.realms)) for (const k of Object.keys(r.mattersN || {})) assert.ok(!ERA.skip.includes(k), `${era}: ${r.id} met ${k}`);
  }
  assert.equal(hash(play(5, { start: 'castile', policy: bot(), policyFor })), before);
});

test('a year before the era is written BCE', () => {
  chooseEra('era323');
  assert.equal(yearName(eraNow().start), '323 BCE');
  assert.equal(yearName(eraNow().end), '223 BCE');
  chooseEra('era527');
  assert.equal(yearName(eraNow().end), '628');
  chooseEra('era1100');
});
