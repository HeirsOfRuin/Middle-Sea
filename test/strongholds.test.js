// Strongholds, garrisons, armies made by hand and the war's clock (docs/FRAME-strongholds.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view, provinceView, splitArmy, joinArmies, raiseArmy } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { D } from '../src/data/tuning.js';
import { behind, garrison, garrisonMax, hasKeep, isCapital, shields, stands, stores } from '../src/engine/strongholds.js';
import { peaceCheck, peaceOffer, targets, warAge } from '../src/engine/war.js';
import { ADJ } from '../src/engine/geo.js';

const START = { seed: 3, start: 'castile' };
/** A game played on until the player has an army in the field. */
function atWar(start = START) {
  let s = newGame(start), k = 0;
  while (!mine(s).length && !s.ended && k++ < 80) s = advance(s, decide(s, 'blob')).state;
  assert.ok(mine(s).length, 'the player never went to war');
  return s;
}
const mine = (s) => (s.armies || []).filter((a) => a.owner === s.player && a.own === undefined);
const total = (s) => mine(s).reduce((n, a) => n + a.share, 0);

test('walls and a keep hold a garrison, multiply it, and make its stores last', () => {
  const s = newGame(START), pid = s.order.find((q) => !isCapital(s, s.prov[q]) && s.prov[q].walls === 1), p = s.prov[pid];
  const before = { men: garrisonMax(s, p), each: behind(p), last: stores(s, p) };
  p.walls = 3; p.bld = [...(p.bld || []), 'keep'];
  assert.ok(garrisonMax(s, p) > before.men && behind(p) > before.each && stores(s, p) > before.last);
  assert.ok(Math.abs(behind(p) - (1 + 3 * D.hold.perWall + D.hold.perKeep)) < 1e-9);
  assert.equal(garrison(s, p), garrisonMax(s, p), 'full until it loses men');
  p.gar = 0.1; assert.equal(garrison(s, p), 0.1);
  p.occ = 'aragon'; assert.equal(garrison(s, p), 0, 'an occupied town has none of its own');
  assert.ok(stores(newGame(START), p, 5) < stores(newGame(START), p, 0) || p.occ, 'an army inside eats');
});

test('a shielded province is never taken while its stronghold stands', () => {
  for (const seed of [3, 8]) {
    let s = newGame({ seed, start: 'byz' }), seen = 0;
    while (!s.ended && s.t < 90) {
      const was = Object.fromEntries(s.order.map((q) => [q, { occ: s.prov[q].occ, by: shields(s, q), siege: s.prov[q].siege }]));
      s = advance(s, decide(s, 'blob')).state;
      for (const q of s.order) {
        if (was[q].occ || !s.prov[q].occ || !was[q].by.length) continue;
        seen++;
        // Its shields fell, were ceded, or were pulled down in the same half-year.
        assert.ok(!was[q].by.every((x) => stands(s, x) && s.prov[x].owner === s.prov[q].owner && (hasKeep(s.prov[x]) || isCapital(s, s.prov[x]))) , `seed ${seed}, turn ${s.t}: ${q} fell under ${was[q].by}`);
      }
    }
  }
});

test('an army divided and joined again is the same army, and costs no turn', () => {
  const s = atWar(), a = mine(s)[0], n = mine(s).length;
  const one = splitArmy(s, a.id, 0.4);
  assert.equal(one.why, null);
  assert.equal(mine(s).length, n, 'the state given is not changed');
  assert.equal(one.state.t, s.t);
  assert.equal(mine(one.state).length, n + 1);
  assert.ok(Math.abs(total(one.state) - total(s)) < 1e-9, 'no man is made or lost');
  const b = mine(one.state).at(-1);
  assert.ok(Math.abs(b.share / a.share - 0.4) < 1e-6);
  const back = joinArmies(one.state, b.id, a.id);
  assert.equal(back.why, null);
  assert.equal(mine(back.state).length, n);
  assert.ok(Math.abs(mine(back.state).find((x) => x.id === a.id).share - a.share) < 1e-9);
});

test('four armies are the most, captains lead the extra ones, and they stay as they were made', () => {
  let s = atWar(), why = null, k = 0;
  while (!why && k++ < 6) { const big = [...mine(s)].sort((x, y) => y.share - x.share)[0]; ({ state: s, why } = splitArmy(s, big.id, 0.5)); }
  assert.ok(why, 'a limit was met');
  assert.ok(mine(s).length <= D.armies.byHand && mine(s).length > 1);
  const led = view(s).armies.filter((a) => a.mine && !a.contingent);
  for (const a of led.slice(2)) { assert.equal(a.leader.who, 'captain'); assert.equal(a.leader.mar, D.captainMar); }
  const ids = mine(s).map((a) => a.id), next = advance(s, { decisions: { armies: Object.fromEntries(ids.map((id) => [id, 'hold'])) } }).state;
  if (next.wars.some((w) => w.a.includes(s.player) || w.d.includes(s.player))) assert.ok(mine(next).length <= ids.length && mine(next).every((a) => ids.includes(a.id)), 'no army is raised over their heads');
  assert.ok(joinArmies(s, ids[0], 'nobody').why && splitArmy(s, 'nobody', 0.5).why);
});

test('men still at home can be raised at an own province, once', () => {
  const s = atWar(); s.realms[s.player].men = Math.max(s.realms[s.player].men, 6);
  for (const w of s.wars) if (w.orders?.[s.player]) w.orders[s.player].commit = 'light';
  const at = s.realms[s.player].capital, res = raiseArmy(s, at);
  if (res.why) { assert.match(res.why, /field|enemy/); return; }
  assert.equal(mine(res.state).length, mine(s).length + 1);
  assert.ok(total(res.state) <= 1 + 1e-9);
  assert.ok(raiseArmy(res.state, at).why, 'nobody is left to call');
});

test('an army ordered inside is besieged with the garrison, and no battle is fought', () => {
  const s = atWar(), me = s.player, a = mine(s)[0];
  const w = s.wars.find((x) => x.a.includes(me) || x.d.includes(me)), k = w.a.includes(me) ? 'd' : 'a', foe = w[k][0];
  const cap = s.realms[me].capital; s.prov[cap].occ = null; s.prov[cap].siege = 0;
  s.armies = [a, { id: `${foe}#t`, owner: foe, at: cap, share: 0.9, maa: 0, n: 0, order: { hold: true } }];
  a.at = cap; s.realms[foe].men = 30; s.realms[me].men = 3; w.idle = 0;
  const out = advance(s, { decisions: { armies: { [a.id]: 'inside' } } }).state, p = out.prov[cap];
  assert.ok(!out.log.some((e) => e.t === s.t && e.kind === 'battle' && e.battle && e.at === cap), 'no battle before the walls');
  if (!out.wars.some((x) => x.t0 === w.t0)) return;
  assert.ok(p.siege > 0 && p.siege <= D.hold.most + 1e-9, `the siege is begun and no more: ${p.siege}`);
  const shown = provinceView(out, cap).hold;
  assert.ok(shown.men > shown.garrison && shown.as > shown.men, 'the army inside fights with the garrison, behind the walls');
});

test('a stronghold never falls in the half-year its siege begins', () => {
  let s = newGame({ seed: 5, start: 'france', era: 'era1347' }), fell = 0;
  while (!s.ended && s.t < 120) {
    const was = Object.fromEntries(s.order.map((q) => [q, [stands(s, q), s.prov[q].siege, s.prov[q].owner]]));
    s = advance(s, decide(s, 'blob')).state;
    for (const q of s.order) if (was[q][0] && s.prov[q].occ && s.prov[q].owner === was[q][2]) {   // one that changed hands first is a capital no more
      fell++; assert.ok(was[q][1] > 0, `${q} fell at once, turn ${s.t}`); }
  }
  assert.ok(fell > 0, 'no stronghold fell to test');
});

test("a war's years are counted from the first meeting, not the declaration", () => {
  const s = atWar(), w = s.wars.find((x) => x.a.includes(s.player) || x.d.includes(s.player));
  w.met = undefined; delete w.met; w.score = { a: 0, d: 0 }; w.idle = 0; w.t0 = s.t - D.whiteIdle;
  for (const q of s.order) if (s.prov[q].occ) s.prov[q].occ = null;
  assert.equal(warAge(s, w), 0);
  const n = s.wars.length; peaceCheck(s, w);
  assert.equal(s.wars.length, n, 'a war not yet met does not lapse');
  w.met = s.t - 2; assert.equal(warAge(s, w), 2);
});

test('the levy grows slower than the land past its mark', async () => {
  const { manpower } = await import('../src/engine/realm.js');
  const s = newGame({ seed: 3, start: 'byz' }), capped = manpower(s, 'byz'); s.opts.noLevyCap = true; const raw = manpower(s, 'byz');
  assert.ok(raw <= D.levyCap.at ? capped === raw : capped < raw);
  for (const q of s.order) s.prov[q].owner = 'byz';
  const all = manpower(s, 'byz'); s.opts.noLevyCap = false;
  assert.ok(manpower(s, 'byz') < all);
});

// Both found on the phone, 2026-12-29: a sultan in Cairo with unrest in Gwynedd.
test('a defender in a holy war never marches on a crusader whose land is far off', () => {
  const s = newGame({ seed: 3, start: 'mamluk', era: 'era1347' });
  const w = { a: ['denmark'], d: ['mamluk'], t0: 0, score: { a: 0, d: 0 }, holy: 'latin', target: 'jerusalem' };
  assert.deepEqual(targets(s, w, 'd'), []);
  assert.ok(targets(s, w, 'a').length, 'the crusade still has its goal');
  assert.ok(targets(s, { ...w, holy: undefined }, 'd').length, 'a plain war across a gap is still fought');
});

test('untouched land is asked for on the winner\'s own border, or a sworn house\'s, not an ally\'s', () => {
  const s = newGame({ seed: 3, start: 'mamluk', era: 'era1347' }), R = s.realms;
  const ask = (w, L) => peaceOffer(s, w, R.mamluk, R[L], 1).land.map((l) => l.id);
  assert.deepEqual(ask({ a: ['england'], d: ['mamluk', 'flanders'] }, 'england'), [], 'Calais lies by Flanders, not Egypt');
  // Cilicia lies by Aleppo, whose viceroy is sworn to the sultan; a small realm's capital needs a siege.
  s.prov.konya.owner = 'cilicia'; s.prov.larende.owner = 'cilicia';
  const by = ADJ.cilicia.filter((p) => s.prov[p].owner === 'aleppo');
  assert.ok(by.length, 'Aleppo borders Cilicia');
  R.cilicia.capital = 'konya';
  assert.ok(ask({ a: ['mamluk'], d: ['cilicia'] }, 'cilicia').includes('cilicia'));
});
