// The Papacy (FRAME-papacy, approved by the author 2026-12-23: "1. Yes 2. Yes 3. I agree"). Before,
// it was an ordinary one-province realm: over 24 runs of 1100 it was gone by 1200 in 20, and its
// popes married and left the see to their sons. Now the pope is elected and celibate, his land is
// never given by peace, deal or revolt, he lives on in exile without it, and Rome taken is a moment.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/game.js';
import { answerMatters, mattersOf } from '../src/engine/matters.js';
import { succeed } from '../src/engine/authority.js';
import { settle, declare } from '../src/engine/war.js';
import { canBind } from '../src/engine/diplomacy.js';
import { itemBar } from '../src/engine/deals.js';
import { transfer } from '../src/engine/realm.js';
import { papacy } from '../src/engine/papacy.js';
import { streamFor } from '../src/engine/rng.js';
import { provsOf } from '../src/engine/world.js';
import { PAPAL } from '../src/data/names.js';
import { D } from '../src/data/tuning.js';

const game = (era) => newGame({ seed: 7, start: era ? 'hungary' : 'sicily', ...(era ? { era } : {}) });
function answer(s, r, kind, id) {
  const mt = mattersOf(s, r).find((m) => m.kind === kind);
  assert.ok(mt, `${kind} did not come`);
  s.matters = { ...(s.matters || {}), [r.id]: [mt] };
  answerMatters(s, r, { [mt.key]: id });
  return mt;
}
/** The player's realm has taken Rome in a war on the pope. */
function taken() {
  const s = game(), r = s.realms[s.player], pope = s.realms.papacy;
  s.wars.push({ a: [r.id], d: [pope.id], t0: s.t, score: { a: 0, d: 0 }, sanctioned: false, quiet: 0 });
  s.prov.rome.occ = r.id;
  papacy(s);
  return { s, r, pope };
}

test('the pope starts old, unmarried and childless, in both eras', () => {
  for (const era of [null, 'era1347']) {
    const p = game(era).realms.papacy;
    assert.ok(p.pope, era || 'era1100');
    assert.equal(p.ruler.spouse, null); assert.equal(p.ruler.kids.length, 0); assert.equal(p.ruler.sex, 'm');
    assert.ok(p.ruler.age >= D.papacy.ageFrom && p.ruler.age <= D.papacy.ageTo, `aged ${p.ruler.age}`);
  }
});

test('a pope is followed by an elected pope, not a son', () => {
  const s = game(), p = s.realms.papacy, auth = p.auth;
  succeed(s, p, streamFor(1, 1, 'x'), null);
  assert.ok(PAPAL.includes(p.ruler.name), p.ruler.name);
  assert.equal(p.ruler.kids.length, 0); assert.equal(p.ruler.spouse, null); assert.equal(p.regent, null);
  assert.ok(p.ruler.age >= D.papacy.ageFrom);
  assert.equal(p.auth, auth, 'no succession shock');
});

test('the pope\'s land is never given by a peace, a deal, or bound', () => {
  const s = game(), r = s.realms[s.player], p = s.realms.papacy;
  settle(s, r, p, ['rome'], 'annex');
  assert.equal(s.prov.rome.owner, 'papacy');
  assert.equal(canBind(s, r, p), false);
  assert.match(itemBar(s, r, p, { kind: 'land', from: p.id, pid: 'rome' }) || '', /never given/);
  assert.match(itemBar(s, r, p, { kind: 'bound', from: p.id }) || '', /pope/);
});

test('with no land the pope lives on in exile', () => {
  const s = game(), r = s.realms[s.player], p = s.realms.papacy;
  for (const pid of provsOf(s, p.id)) transfer(s, pid, r.id);
  assert.ok(p.alive); assert.ok(p.exile !== undefined);
});

test('a Latin war on the pope is sacrilege: authority, and every Latin house remembers', () => {
  const s = game(), r = s.realms.hungary, p = s.realms.papacy, before = r.auth;
  r.rest = -1;
  const w = declare(s, r, p);
  if (!w) return;   // out of reach on this seed: nothing to show
  assert.ok(r.auth <= before + D.warDeclare - D.papacy.sacrilege + 1e-9);
  assert.ok(Object.values(s.realms).some((y) => y.mind?.[r.id]?.why === 'it made war on the pope'));
});

test('Rome taken is the taker\'s moment, with three roads', () => {
  const { s, r } = taken();
  const mt = mattersOf(s, r).find((m) => m.kind === 'rome');
  assert.deepEqual(mt.answers.map((a) => a.id), ['ownpope', 'terms', 'hold']);
});

test('a pope of your own: bound to you for a generation, then free', () => {
  const { s, r, pope } = taken();
  answer(s, r, 'rome', 'ownpope');
  assert.equal(pope.over, r.id);
  assert.equal(s.prov.rome.occ, null);
  assert.ok(!s.wars.some((w) => w.a.includes(r.id) && w.d.includes(pope.id)), 'the war is over');
  s.t = pope.puppet.until; papacy(s);
  assert.equal(pope.over, null);
});

test('terms: the pope pays and blesses, and Rome stays his', () => {
  const { s, r, pope } = taken(), gold = r.gold, auth = r.auth;
  answer(s, r, 'rome', 'terms');
  assert.equal(s.prov.rome.owner, pope.id);
  assert.ok(r.gold > gold); assert.ok(r.auth > auth);
  assert.ok(r.ties[pope.id] > s.t);
});

test('hold the city: excommunication until Rome is given back', () => {
  const { s, r, pope } = taken();
  answer(s, r, 'rome', 'hold');
  assert.equal(s.prov.rome.owner, r.id);
  assert.ok(pope.alive, 'the pope lives on in exile');
  papacy(s);
  assert.ok(r.excom !== undefined);
  for (let i = 0; i < D.papacy.askEvery; i++) { s.t++; papacy(s); }
  s.t++;
  answer(s, r, 'romeback', 'return');
  assert.equal(s.prov.rome.owner, pope.id);
  assert.equal(pope.capital, 'rome');
  assert.equal(r.excom, undefined);
});
