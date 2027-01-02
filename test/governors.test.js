// Governors (docs/FRAME-era527.md; src/engine/governors.js): an empire is governed through other
// men, and every one of them could be emperor. Only in 527.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, step } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { load } from '../src/engine/authority.js';
import { landIncome, manpower } from '../src/engine/realm.js';
import { garrisonMax } from '../src/engine/strongholds.js';
import { aimOf, govBar, governAct, governorOf, governTurn, honourPrice, landOf, menFor } from '../src/engine/governors.js';
import { alive, bump, provsOf } from '../src/engine/world.js';
import { peaceCheck, targets } from '../src/engine/war.js';
import { hops } from '../src/engine/geo.js';
import { useEra } from '../src/data/era.js';
import { D } from '../src/data/tuning.js';

const rome = (seed = 1, opts = {}) => newGame(seed, { start: 'byz', era: 'era527', ...opts });
/** Governor `g` pushed until he rises (each winter is a chance, at most one in two). */
const provoke = (s, g) => { const r = s.realms.byz; for (let i = 0; i < 40 && r.gov.includes(g); i++) { g.stand = -60; g.age = 30; for (const x of r.gov) if (x !== g) x.stand = 80; governTurn(s); s.t += 2; } s.t -= 2; assert.ok(!r.gov.includes(g), 'he never rose'); };
const done = (fn) => { try { fn(); } finally { useEra('era1100'); } };

test('governed land weighs less, pays less, sends fewer men and is better defended', () => done(() => {
  const s = rome(), r = s.realms.byz, with_ = { load: load(s, r), gold: landIncome(s, r), men: manpower(s, 'byz'), wall: garrisonMax(s, s.prov.antioch) };
  assert.ok(with_.load < r.auth, `Rome carries ${with_.load} on ${r.auth}`);
  r.gov = []; bump(s);
  assert.ok(load(s, r) > 5 * r.auth, 'without governors the empire cannot be carried');
  assert.ok(landIncome(s, r) > 0 && manpower(s, 'byz') > with_.men && garrisonMax(s, s.prov.antioch) < with_.wall);
}));

test('a name, a gift of land, an honour and a replacement do what they say, and nothing out of bounds', () => done(() => {
  const s = rome(), r = s.realms.byz, g = r.gov[0];
  const men = menFor(s, r);
  assert.ok(men.length >= 3 && men[0].mar > men[2].mar && men[0].stand < men[2].stand, 'the able man is the less safe one');
  assert.deepEqual(menFor(s, r), men, 'the same three however often asked');
  assert.match(govBar(s, r, { act: 'name', who: 0, land: ['constantinople', 'nicaea'] }), /not free/);
  assert.match(govBar(s, r, { act: 'name', who: 0, land: ['antioch', 'aleppo'] }), /not free/);
  assert.match(govBar(s, r, { act: 'name', who: 0, land: ['nicaea'] }), /from 2 to 12/);
  governAct(s, r, { act: 'name', who: 2, land: ['nicaea', 'smyrna'] });
  assert.equal(governorOf(s, 'nicaea').name, men[2].name);
  r.gold = 1000; const price = honourPrice(s, r, g), stand = g.stand;
  governAct(s, r, { act: 'honour', id: g.id });
  assert.equal(r.gold, 1000 - price); assert.ok(g.stand > stand);
  assert.match(govBar(s, r, { act: 'honour', id: g.id }), /honoured this year/);
  const land = landOf(s, r, g);
  governAct(s, r, { act: 'replace', id: g.id, who: 1 });
  assert.ok(!r.gov.includes(g)); assert.deepEqual(landOf(s, r, governorOf(s, land[0])), land);
  assert.match(govBar(s, s.realms.lazica, { act: 'name', who: 0, land: ['kutaisi'] }), /8 provinces/);
  assert.match(govBar(s, s.realms.reims, { act: 'name', who: 0, land: ['lorraine'] }), /sons divide/);
}));

test('a governor rises for the throne with the ruler\'s own people, and for his land with another\'s', () => done(() => {
  for (const [at, aim] of [['thessalonica', 'throne'], ['cairo', 'land']]) {
    const s = rome(3), r = s.realms.byz, g = governorOf(s, at), n = landOf(s, r, g).length;
    assert.equal(aimOf(s, r, g), aim);
    provoke(s, g);
    const nr = alive(s).find((x) => x.born === 'governor');
    assert.ok(nr, at); assert.equal(provsOf(s, nr.id).length, n); assert.equal(nr.ruler.name, g.name);
    assert.equal(!!s.claims?.length, aim === 'throne');
    assert.equal(s.wars.some((w) => w.a[0] === nr.id && w.d.includes('byz')), aim === 'throne');
  }
}));

test('no governor rises without a year\'s warning', () => done(() => {
  // From loyal to far under the line in one winter: a chance of one in two on each seed, and none rises.
  const was = { ...D.gov };
  try {
    Object.assign(D.gov, { drift: 1, base: -500 });
    for (let seed = 1; seed <= 12; seed++) {
      const s = rome(seed), r = s.realms.byz, n = r.gov.length;
      governTurn(s);
      assert.equal(r.gov.length, n, 'none rises in the winter his standing falls');
      for (let i = 0; i < 12 && r.gov.length; i++) { s.t += 2; governTurn(s); }
      assert.ok(r.gov.length < n, 'and the next winters they do');
    }
  } finally { Object.assign(D.gov, was); }
}));

test('a claimant who takes the capital takes the throne; one who loses his seat gives his land back', () => done(() => {
  for (const win of [true, false]) {
    const s = rome(3, { start: 'sasanian' }), r = s.realms.byz, n = provsOf(s, 'byz').length, g = governorOf(s, 'thessalonica');
    provoke(s, g);
    const by = s.realms[s.claims[0].by];
    if (win) s.prov[r.capital].occ = by.id; else s.prov[by.capital].occ = 'byz';
    governTurn(s);
    assert.ok(!by.alive); assert.equal(provsOf(s, 'byz').length, n); assert.equal(r.ruler.name === g.name, win); assert.ok(!s.claims);
  }
  // The player's own throne taken is the end of the game.
  const s = rome(3); provoke(s, governorOf(s, 'thessalonica'));
  s.prov[s.realms.byz.capital].occ = s.claims[0].by; governTurn(s);
  assert.equal(s.ended.why, 'usurped');
}));

test('a war for the throne is not settled by talks until its years are out, and aims at the seat', () => done(() => {
  const s = rome(3, { start: 'sasanian' }); provoke(s, governorOf(s, 'thessalonica'));
  const w = s.wars.find((x) => x.claim), foe = s.realms[w.d[0]];
  assert.equal(foe.id, 'byz');
  peaceCheck(s, w, true);
  assert.ok(s.wars.includes(w), 'suing ends nothing');
  const list = targets(s, w, 'a'), from = list.map((p) => hops(p, foe.capital));
  assert.deepEqual(from, [...from].sort((a, b) => a - b), 'the nearest to the capital first');
  s.t = w.t0 + D.gov.claimMax; peaceCheck(s, w, true);
  assert.ok(!s.wars.includes(w), 'and after claimMax it can end');
}));

test('a century of governors: every act the bots choose is allowed, and the run repeats exactly', () => done(() => {
  const run = () => {
    const s = rome(7), P = policy(TEMPERS.strategic), cache = new Map();
    const policies = (r) => (r.id === s.player ? P : cache.get(r.temper) || cache.set(r.temper, policyFor(r.temper)).get(r.temper));
    s.termsOf = (W, L, t) => policies(W).terms(s, W, L, t); s.fightOnOf = (W, L, o, w) => !!policies(W).fightOn?.(s, W, L, o, w);
    s.yieldOf = (L, W, c, w) => policies(L).yield(s, L, W, c, w); s.counterOf = (W, L, i) => policies(W).counter(s, W, L, i);
    for (let i = 0; i < 60 && !s.ended; i++) {
      step(s, policies);
      for (const r of alive(s)) for (const g of r.gov || []) { assert.ok(Number.isFinite(g.stand) && g.stand >= 0 && g.stand <= 100); assert.ok(landOf(s, r, g).length <= D.gov.most); }
    }
    delete s.termsOf; delete s.fightOnOf; delete s.yieldOf; delete s.counterOf;
    return s;
  };
  const a = run();
  assert.deepEqual(a.log.filter((e) => e.kind === 'refused' && e.what === 'gov'), []);
  assert.equal(JSON.stringify(a), JSON.stringify(run()));
}));

test('no governors outside 527', () => {
  const s = newGame(1, { start: 'byz' });
  assert.equal(governorOf(s, 'antioch'), null);
  assert.ok(Object.values(s.realms).every((r) => !r.gov));
  assert.match(govBar(s, s.realms.byz, { act: 'name', who: 0, land: [] }), /no governors/);
});
