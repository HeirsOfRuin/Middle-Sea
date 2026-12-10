// A ruler taken in battle (src/engine/captive.js; docs/FRAME-captive.md, approved 2026-12-09:
// "make this an event that can happen, instead of a king dying in battle, he can also be
// captured, like at Poitiers"). The captor names a ransom, asks land or keeps him; his realm
// pays, pays in parts, cedes, crowns the heir after four years, or leaves him. Each answer is
// tried here on a made state; the gate measures what they are worth.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/turn.js';
import { mattersOf, answerMatters } from '../src/engine/matters.js';
import { captivity, heldBy, take } from '../src/engine/captive.js';
import { leadsInPerson } from '../src/engine/war.js';
import { lives } from '../src/engine/authority.js';
import { matterAnswer, policyFor, TEMPERS } from '../src/engine/policy.js';
import { provsOf } from '../src/engine/world.js';
import { D } from '../src/data/tuning.js';

const C = D.captive;
/** Sicily's ruler taken by Byzantium, with gold on both sides. */
function held() {
  const s = newGame(11, { start: 'sicily' });
  const r = s.realms.sicily, x = s.realms.byz;
  r.gold = 500; x.gold = 50;
  take(s, r, r.ruler, x, 'ruler');
  return { s, r, x };
}
const matter = (s, r, kind) => mattersOf(s, r).find((m) => m.kind === kind);
const answer = (s, r, m, id) => { s.matters = { [r.id]: [m] }; answerMatters(s, r, { [m.key]: id }); };

test('Bohemond starts the era of 1100 a prisoner of the Danishmends; with capture off he is free', () => {
  assert.equal(newGame(3, { start: 'sicily' }).realms.antioch.ruler.held?.by, 'danishmend');
  assert.equal(newGame(3, { start: 'sicily', noCapture: true }).realms.antioch.ruler.held, undefined);
  assert.equal(heldBy(newGame(3, { start: 'sicily' }), 'danishmend').length, 1);
});

test('a ruler held cannot lead in person, and his authority falls each half-year', () => {
  const { s, r } = held();
  assert.equal(leadsInPerson({ orders: {} }, r), false);
  const a = r.auth;
  captivity(s);
  assert.equal(r.auth, Math.max(0, a - C.authFall));
});

test("the captor's matter: a ransom, land, or keeping him; each sets what is asked", () => {
  for (const id of ['ransom', 'terms', 'keep']) {
    const { s, r, x } = held();
    const m = matter(s, x, 'captive');
    assert.ok(m, 'the captor is asked');
    assert.deepEqual(m.answers.map((a) => a.id), ['ransom', 'terms', 'keep']);
    if (!m.answers.find((a) => a.id === id).ok) continue;   // no land of theirs touches the captor's
    answer(s, x, m, id);
    const h = r.ruler.held;
    if (id === 'ransom') assert.equal(h.price, m.facts.price);
    if (id === 'terms') assert.equal(h.ask, m.facts.land);
    if (id === 'keep') { assert.equal(h.kept, s.t); assert.equal(matter(s, x, 'captive'), undefined, 'kept: not asked again at once'); }
  }
});

test('paying the ransom whole frees him and the gold goes to the captor', () => {
  const { s, r, x } = held();
  r.ruler.held.price = 120;
  const m = matter(s, r, 'ransom');
  assert.deepEqual(m.answers.map((a) => a.id), ['pay', 'instal', 'crown', 'leave']);
  const g = r.gold, xg = x.gold;
  answer(s, r, m, 'pay');
  assert.equal(r.ruler.held, undefined);
  assert.equal(r.gold, g - 120);
  assert.equal(x.gold, xg + 120);
});

test('instalments free him at once; a missed one returns as a ransom owed, and refusing it gives the captor a claim', () => {
  const { s, r, x } = held();
  r.ruler.held.price = 100;
  answer(s, r, matter(s, r, 'ransom'), 'instal');
  const per = Math.ceil(100 / C.instal);
  assert.equal(r.ruler.held, undefined);
  assert.deepEqual(r.ransom, { to: 'byz', per, left: C.instal - 1 });
  captivity(s);
  assert.equal(r.ransom.left, C.instal - 2, 'an instalment paid');
  r.gold = 0;
  captivity(s);
  assert.equal(r.ransom.missed, true);
  const m = matter(s, r, 'owed');
  assert.equal(m.facts.rest, per * (C.instal - 2));
  answer(s, r, m, 'default');
  assert.equal(r.ransom, null);
  assert.ok(x.claims?.sicily > s.t, 'the captor may make war without cost');
});

test('ceding the land asked frees him and the province goes to the captor', () => {
  const { s, r, x } = held();
  const pid = provsOf(s, r.id).find((p) => p !== r.capital);
  r.ruler.held.ask = pid;
  const m = matter(s, r, 'ransom');
  assert.deepEqual(m.answers.map((a) => a.id), ['cede', 'crown', 'leave']);
  answer(s, r, m, 'cede');
  assert.equal(r.ruler.held, undefined);
  assert.equal(s.prov[pid].owner, x.id);
});

test('the heir may be crowned only after four years held; then the captive is set aside', () => {
  const { s, r } = held();
  r.ruler.kids = [{ age: 20, sex: 'm', name: 'Roger' }];
  const early = matter(s, r, 'ransom');
  assert.equal(early, undefined, 'no price, no land, not yet four years: nothing to decide');
  s.t += C.crownAfter;
  const m = matter(s, r, 'ransom');
  assert.deepEqual(m.answers.map((a) => a.id), ['crown', 'leave']);
  assert.ok(m.answers[0].ok);
  answer(s, r, m, 'crown');
  assert.equal(r.ruler.setAside, true);
  const pols = () => policyFor('careful');
  lives(s, pols);
  assert.equal(r.ruler.held, undefined, 'the new ruler is free');
  assert.ok(Math.abs(r.ruler.age - 20.5) < 1e-9, 'the grown son rules');
});

test('leaving him is asked again only after the review; the last answer of each matter is the one ignoring it takes', () => {
  const { s, r } = held();
  r.ruler.held.price = 40;
  const m = matter(s, r, 'ransom');
  assert.equal(m.answers[m.answers.length - 1].id, 'leave');
  answer(s, r, m, 'leave');
  assert.equal(r.ruler.held.left, s.t);
  assert.equal(matter(s, r, 'ransom'), undefined);
  s.t += C.review;
  assert.ok(matter(s, r, 'ransom'));
});

test('a captor gone sets his captive free', () => {
  const { s, r, x } = held();
  x.alive = false;
  captivity(s);
  assert.equal(r.ruler.held, undefined);
});

test('every rival temperament gives an answer the matter allows', () => {
  for (const temper of Object.keys(TEMPERS)) {
    const o = { matters: 'judge', ...TEMPERS[temper] };
    const a = held(), m = matter(a.s, a.x, 'captive'), id = matterAnswer(o, a.s, a.x, m);
    assert.ok(m.answers.some((z) => z.id === id && z.ok), `${temper} captor: ${id}`);
    const b = held();
    b.r.ruler.held.price = 90;
    const n = matter(b.s, b.r, 'ransom'), jd = matterAnswer(o, b.s, b.r, n);
    assert.ok(n.answers.some((z) => z.id === jd && z.ok), `${temper} ransom: ${jd}`);
  }
});
