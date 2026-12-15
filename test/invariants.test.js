// What can never be true. Impossibility assertions, not magnitudes: magnitude asserts get
// deleted on the first rebalance; these survive it. Each plays real centuries through the
// player's verbs with the reference bots.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view, kingdoms } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { TEMPERS } from '../src/engine/policy.js';
import { HARD } from '../src/data/hard.js';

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
// The house is read from the fitted cuts: since levels turned the rivals' dials (FRAME-levels), the
// fit may give a house one cut at every level (Sicily, round 24), and the test is of the cut.
test('a harder start cuts the player and no one else', () => {
  const st = Object.keys(HARD).find((h) => HARD[h].cut[2] > Math.max(0, HARD[h].cut[0]));
  assert.ok(st, 'some house takes a larger cut at the hardest level');
  const a = newGame({ seed: 7, start: st }), b = newGame({ seed: 7, start: st, hard: 2 });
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

// Armies on the map (FRAME-turn B1). The author: "armies move up to 2 provinces a turn and 3 of
// just cavalry." An army stands only while its realm is at war; a realm fields one army per ten
// provinces, at most three; no army goes further in a turn than its reach; and an order to
// march is carried out by the engine, not only shown.
test('armies stand only in war, number by the land, and march no further than their reach', async () => {
  const { hops } = await import('../src/engine/geo.js');
  const { armyCap, reachOf } = await import('../src/engine/armies.js');
  for (const [seed, start] of [[3, 'castile'], [8, 'byz'], [21, 'hungary']]) {
    let s = newGame({ seed, start }), seen = 0;
    while (!s.ended && s.t < 80) {
      const before = new Map((s.armies || []).map((a) => [a.id, a.at]));
      s = advance(s, decide(s, 'blob')).state;
      for (const a of s.armies || []) {
        seen++;
        const r = s.realms[a.owner];
        assert.ok(s.wars.some((w) => w.a.includes(a.owner) || w.d.includes(a.owner)), `${a.id} stands at peace`);
        // Its own armies by its land; beside them, one contingent for each holy war it serves (FRAME-holywar, the host).
        assert.ok(s.armies.filter((x) => x.owner === a.owner && x.own === undefined).length <= Math.max(armyCap(s, r), 1), `${a.owner} fields too many armies`);
        assert.ok(s.armies.filter((x) => x.owner === a.owner && x.own !== undefined).length <= s.wars.filter((w) => w.holy && w.a.includes(a.owner) && w.a[0] !== a.owner).length, `${a.owner} sends a contingent to no holy war`);
        // A beaten army falls back one province after its march: the reach plus that one.
        if (before.has(a.id)) assert.ok(hops(before.get(a.id), a.at) <= reachOf(s, a) + 1, `${a.id} went ${hops(before.get(a.id), a.at)} provinces`);
      }
    }
    assert.ok(seen > 0, `${start}: no army ever stood`);
  }
});

test("an order to march is the engine's: the army goes where it is sent and then holds", () => {
  let s = newGame({ seed: 3, start: 'castile' });
  let k = 0;
  while (!(s.armies || []).some((a) => a.owner === s.player) && k++ < 60) s = advance(s, decide(s, 'blob')).state;
  const a = s.armies.find((x) => x.owner === s.player);
  assert.ok(a, 'Castile never went to war');
  const to = s.realms[s.player].capital === a.at ? Object.keys(s.prov).find((p) => s.prov[p].owner === s.player && p !== a.at) : s.realms[s.player].capital;
  s = advance(s, { decisions: { armies: { [a.id]: { to } } } }).state;
  const b = (s.armies || []).find((x) => x.id === a.id);
  // Arrived, it holds; beaten there, it falls back and still holds; on the way, it keeps the order.
  const beatenThere = s.log.some((e) => e.kind === 'battle' && e.at === to && e.won === false && e.t >= s.t - 1);
  if (b && (b.at === to || beatenThere)) assert.deepEqual(b.order, { hold: true });
  else if (b) assert.deepEqual(b.order, { to });
});
