// The seam between eras (FRAME-seam B). One process can play 1100, then 1347, then 1100 again,
// and the second 1100 ends byte-identical to the first: the era's tables are refilled in place,
// and nothing of 1347 (its realms, its map's derived tables, its plague) leaks back. A 1347 game
// plays through the player's verbs exactly as through the rules, and 1100 never meets the plague.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { play } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { newGame, advance, view, eraNow, chooseEra, houseRisk } from '../src/engine/game.js';
import { PROVINCES, REALMS, PLAYABLE, ERA } from '../src/data/era.js';

const hash = (s) => createHash('sha256').update(JSON.stringify(s)).digest('hex').slice(0, 16);
const strip = (s) => { const o = { ...s }; delete o.v; delete o.standing; delete o.tree; return JSON.stringify(o); };
const bot = () => policy(TEMPERS.strategic);

test('1100, then 1347, then 1100 again: the second 1100 is the first', () => {
  const a = hash(play(5, { start: 'castile', policy: bot(), policyFor }));
  const b = play(5, { start: 'hungary', era: 'era1347', policy: bot(), policyFor });
  assert.equal(b.era, 'era1347');
  assert.ok(b.t > 0);
  const c = hash(play(5, { start: 'castile', policy: bot(), policyFor }));
  assert.equal(c, a);
  assert.equal(ERA.id, 'era1100');
  assert.ok(REALMS.fatimid && !REALMS.ottoman, '1100 realms are back');
});

test('1347 opens in 1347 with its own houses, and its tables are refilled in place', () => {
  chooseEra('era1347');
  assert.equal(ERA.id, 'era1347');
  assert.deepEqual([...PLAYABLE].sort(), ['aragon', 'byz', 'england', 'france', 'hungary', 'lithuania', 'mamluk', 'ottoman']);
  for (const [id, , , own] of PROVINCES) assert.ok(REALMS[own], `${id} held by a realm that exists`);
  const s = newGame({ seed: 3, start: 'hungary', era: 'era1347' });
  const v = view(s);
  assert.equal(v.era.id, 'era1347');
  assert.equal(v.era.start, 1347);
  assert.equal(eraNow().end, 1347 + Math.floor(ERA.turns / 2));
  chooseEra('era1100');
  assert.equal(ERA.id, 'era1100');
});

// The author, 2026-12-29: "Yes, start the Mamluks with the two viceroys" (KILLGATE R41, R42).
test('1347: Syria starts under two viceroys bound to the sultan', () => {
  const s = newGame({ seed: 3, start: 'mamluk', era: 'era1347' });
  const held = (id) => Object.values(s.prov).filter((p) => p.owner === id).map((p) => p.id).sort();
  assert.equal(held('mamluk').length, 8);
  assert.deepEqual(held('damascus'), ['damascus', 'homs', 'shaizar', 'tripoli']);
  assert.deepEqual(held('aleppo'), ['aleppo', 'antioch', 'edessa', 'malatya']);
  for (const id of ['damascus', 'aleppo']) assert.equal(s.realms[id].over, 'mamluk');
  // No aim is lost before the first turn.
  const v = view(s);
  for (const o of s.objectives.mamluk) if (o.kind === 'keep') for (const p of o.pids) assert.equal(s.prov[p].owner, 'mamluk', `${o.id} asks for ${p}`);
  assert.ok(v.realm);
  chooseEra('era1100');
});

test('1347: a policy through the verbs plays exactly as through the rules', () => {
  for (const [i, start] of ['hungary', 'byz'].entries()) {
    const seed = 23 + i * 7919;
    const ruled = play(seed, { start, era: 'era1347', policy: bot(), policyFor });
    let s = newGame({ seed, start, era: 'era1347', standing: TEMPERS.strategic });
    const b = bot();
    while (!s.ended) s = advance(s, { decisions: b(s, s.realms[s.player]) }).state;
    assert.equal(strip(s), strip(ruled), `1347 as ${start}, seed ${seed}`);
    assert.ok(ruled.log.some((e) => e.kind === 'plague'), 'the plague struck');
  }
});

test('every house of both eras has a measured survival and one to four lozenges', () => {
  // The picker's lozenges read the fit's survival (the author, 2026-12-17: "base the pips on
  // survival"). A house the fit has not measured shows no number rather than a made-up one.
  chooseEra('era1347');
  try {
    for (const id of PLAYABLE) {
      const r = houseRisk(id);
      assert.ok(r && r.survive >= 0 && r.survive <= 100, `${id} has no survival`);
      assert.ok([1, 2, 3, 4].includes(r.pips), `${id}: ${r.pips} lozenges`);
    }
    const s = PLAYABLE.map((id) => houseRisk(id));
    assert.ok(new Set(s.map((r) => r.pips)).size >= 3, 'the lozenges spread the houses');
  } finally { chooseEra('era1100'); }
  // 1100's are R30's gate:best at the current cuts; its picker draws judgement and shows no survival (SPEC 2026-12-19).
  for (const id of PLAYABLE) assert.ok(houseRisk(id)?.survive >= 0, `1100 ${id} has no survival`);
});

test('1100 never meets the plague', () => {
  const s = play(9, { start: 'sicily', policy: bot(), policyFor });
  assert.ok(!s.log.some((e) => /^plague/.test(e.kind)));
  assert.ok(!Object.values(s.prov).some((p) => p.sick));
});
