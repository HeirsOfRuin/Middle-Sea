// Sicily's moments (moments.js; docs/FRAME-story.md §10 A, approved by the author 2026-12-18:
// "Yes, yes"). A moment comes inside its window of years when the state allows it, once a run,
// first in the tray; every realm of the house meets it, and each answer does what its card says.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/game.js';
import { play } from '../src/engine/turn.js';
import { answerMatters, mattersOf } from '../src/engine/matters.js';
import { MOMENT_ANSWERS, MOMENT_HOUSES, MOMENT_KINDS } from '../src/engine/moments.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { D } from '../src/data/tuning.js';
import { ERA, useEra, yearOf } from '../src/data/era.js';
import { LINES } from '../src/data/matters.text.js';
import { MATTER, PAST, effects } from '../src/ui/text.js';

D.moments.stories = true;   // tested here before they are turned on in play (tuning.js)
const at = (year) => (year - 1100) * 2;
/** A game of 1100 as Sicily, moved to a year: nothing else changed. */
const sicilyIn = (year) => { const s = newGame({ seed: 7, start: 'sicily' }); s.t = at(year); return s; };
const kinds = (s, r) => mattersOf(s, r).map((m) => m.kind);
/** Put one moment in the realm's tray and answer it. */
function answer(s, r, kind, id) {
  const mt = mattersOf(s, r).find((m) => m.kind === kind);
  assert.ok(mt, `${kind} did not come`);
  s.matters = { ...(s.matters || {}), [r.id]: [mt] };
  answerMatters(s, r, { [mt.key]: id });
  return mt;
}

test('every moment names three answers, and the tuning has a window for each', () => {
  for (const k of MOMENT_KINDS) {
    assert.equal(MOMENT_ANSWERS[k].length, 3, k);
    assert.ok(D.moments[k].from < D.moments[k].to, k);
  }
});

test('Apulia without a grown heir comes in its window, first in the tray, and only once', () => {
  const s = sicilyIn(1127), r = s.realms.sicily;
  s.realms.apulia.ruler.from = s.t; s.realms.apulia.regent = { since: s.t };
  assert.equal(mattersOf(s, r)[0].kind, 'heirless');
  s.t = at(1145);   // past its window
  s.realms.apulia.ruler.from = s.t;
  assert.ok(!kinds(s, r).includes('heirless'));
  s.t = at(1127); s.realms.apulia.ruler.from = s.t;
  (r.moments ||= {}).heirless = s.t - 4;   // met already
  assert.ok(!kinds(s, r).includes('heirless'));
});

test('a house without moments meets none, and the Pestilence has none of 1100\'s', () => {
  const s = sicilyIn(1127);
  s.realms.apulia.ruler.from = s.t; s.realms.apulia.regent = { since: s.t };
  for (const r of Object.values(s.realms)) for (const k of kinds(s, r)) if (MOMENT_KINDS.includes(k)) assert.ok(MOMENT_HOUSES[`era1100:${r.house}`]?.includes(k), `${r.id} met ${k}`);
  s.era = 'era1347';
  assert.ok(!kinds(s, s.realms.sicily).includes('heirless'));
});

test('taking the crown from the other pope raises authority and Rome remembers it', () => {
  const s = sicilyIn(1130), r = s.realms.sicily, a0 = r.auth;
  answer(s, r, 'antipope', 'antipope');
  assert.ok(r.auth > a0);
  assert.ok(s.realms.papacy.mind.sicily.v < 0);
  assert.equal(r.momentsTaken.antipope, 'antipope');
  assert.ok(!kinds(s, r).includes('antipope'));
});

test('waiting for the true pope pleases Rome and steadies the provinces of the faith', () => {
  const s = sicilyIn(1130), r = s.realms.sicily;
  const same = Object.keys(s.prov).filter((p) => s.prov[p].owner === 'sicily' && s.prov[p].faith === r.faith);
  const l0 = same.map((p) => s.prov[p].loy);
  answer(s, r, 'antipope', 'wait');
  assert.ok(s.realms.papacy.mind.sicily.v > 0);
  same.forEach((p, i) => assert.ok(s.prov[p].loy >= l0[i]));
});

test('the pope comes into Sicily\'s hands some years after the other pope\'s crown, when Sicily is the stronger', () => {
  const s = sicilyIn(1130), r = s.realms.sicily;
  answer(s, r, 'antipope', 'antipope');
  s.t += D.moments.popetaken.after - 1;
  assert.ok(!kinds(s, r).includes('popetaken'), 'too soon');
  s.t += 1;
  s.realms.papacy.men = 0;   // beaten
  const g0 = r.gold, rome = s.realms.papacy.gold;
  answer(s, r, 'popetaken', 'hold');
  assert.equal(r.gold - g0, Math.min(D.moments.popetaken.holdGold, Math.floor(rome)));
});

test('letting the African towns go hands them over with a truce', () => {
  const s = sicilyIn(1158), r = s.realms.sicily;
  const coast = ['mahdia', 'tripolitania', 'tunis'].find((p) => s.prov[p]);
  const was = s.prov[coast].owner;
  s.prov[coast].owner = 'sicily';
  const rival = s.realms[was];
  rival.men = r.men * 4;
  const mt = answer(s, r, 'africarise', 'letgo');
  assert.equal(s.prov[coast].owner, mt.at);
  assert.ok(s.truce[[r.id, mt.at].sort().join('|')] > s.t);
});

test('in play, each moment comes at most once and inside its window, for the player and the rivals\' houses', () => {
  let met = 0;
  for (const [seed, start] of [[2, 'sicily'], [9, 'byz']]) {
    const s = play(seed, { start, policy: policy(TEMPERS.strategic), policyFor });
    for (const r of Object.values(s.realms)) for (const [k, t] of Object.entries(r.moments || {})) {
      met++;
      assert.ok(MOMENT_HOUSES[`era1100:${r.house}`]?.includes(k), `${r.id} met ${k}`);
      assert.ok(yearOf(t) >= D.moments[k].from && yearOf(t) <= D.moments[k].to, `${k} in ${yearOf(t)}`);
      assert.ok(MOMENT_ANSWERS[k].includes(r.momentsTaken?.[k]), `${k} was not answered`);
    }
  }
  assert.ok(met >= 2, `only ${met} moments met`);
});

// ---------------------------------------------------------------------------------------
// Byzantium, Jerusalem, and France of 1347 (stories.js; the author, 2026-12-31).
test('every moment has its title, three named answers, two lines and what happened', () => {
  for (const k of MOMENT_KINDS) {
    assert.deepEqual(Object.keys(MATTER[k].answers).sort(), [...MOMENT_ANSWERS[k]].sort(), k);
    assert.ok(PAST[k], `${k} has no history`);
    assert.equal(LINES[k]?.length, 2, `${k} has not two lines`);
  }
});

const CASES = [
  ['byz', undefined, { devol: 1108, privilege: 1119, arrest: 1171, frontier: 1176, asen: 1185 }],
  ['jerusalem', undefined, { adelaide: 1113, templars: 1120, fleet: 1123, unur: 1140, egypt: 1163, springs: 1187 }],
  ['france', 'era1347', { estates: 1356, apanage: 1363, madness: 1392, murder: 1407, maid: 1429, ordinance: 1445 }],
];
for (const [house, era, years] of CASES) {
  test(`${house}: each moment comes in its year, and each answer is carried out as its card says`, () => {
    for (const [kind, year] of Object.entries(years)) for (const id of MOMENT_ANSWERS[kind]) {
      const s = newGame({ seed: 7, start: house, era }), r = s.realms[house];
      s.t = (year - ERA.start) * 2; r.gold = 2000; r.ruler.age = Math.max(30, r.ruler.age);
      for (const x of Object.values(s.realms)) delete x.ruler.held;
      if (kind === 'springs') for (const x of Object.values(s.realms)) if (x.culture !== 'frankish') x.men = Math.max(x.men, 20);
      const mt = mattersOf(s, r).find((m) => m.kind === kind);
      assert.ok(mt, `${kind} did not come in ${year}`);
      const a = mt.answers.find((x) => x.id === id);
      if (!a.ok) { assert.ok(a.why, `${kind} ${id} is refused without a reason`); continue; }
      assert.ok(!/undefined|NaN|null/.test(effects(a)), `${kind} ${id}: ${effects(a)}`);
      assert.notEqual(effects(a), 'nothing now', `${kind} ${id} does nothing`);
      const was = { auth: r.auth, gold: r.gold, men: r.men }, loy = Object.fromEntries(Object.keys(s.prov).map((p) => [p, s.prov[p].loy]));
      const fx = a.fx || {}, whose = (p) => s.prov[p].owner === r.id;
      s.matters = { [r.id]: [mt] };
      answerMatters(s, r, { [mt.key]: id });
      if (a.auth && !fx.field) assert.ok(Math.abs(r.auth - Math.min(D.authMax, Math.max(0, was.auth + a.auth))) < 1e-9, `${kind} ${id} authority`);
      if (a.gold) assert.ok(Math.abs(r.gold - was.gold - a.gold) < 1e-9, `${kind} ${id} gold`);
      if (a.men > 0) assert.ok(Math.abs(r.men - was.men - a.men) < 1e-9, `${kind} ${id} men`);
      if (a.truce) assert.ok(s.truce[[r.id, mt.at].sort().join('|')] >= s.t + a.truce, `${kind} ${id} truce`);
      if (a.loy) assert.ok(Object.keys(s.prov).some((p) => whose(p) && s.prov[p].loy !== loy[p]), `${kind} ${id} loyalty`);
      for (const c of fx.claim || []) assert.ok(r.claims[c] > s.t, `${kind} ${id} claim`);
      if (fx.annex) assert.ok(!s.realms[fx.annex].alive, `${kind} ${id} annex`);
      assert.equal(r.momentsTaken[kind], id);
      JSON.parse(JSON.stringify(s));
    }
    useEra('era1100');
  });
}

test('no moment of one era comes in the other', () => {
  const s = newGame({ seed: 7, start: 'byz', era: 'era1347' });
  for (let t = 0; t < 200; t += 9) { s.t = t; for (const id of ['byz', 'jerusalem', 'sicily']) if (s.realms[id]?.alive) assert.ok(!kinds(s, s.realms[id]).some((k) => MOMENT_KINDS.includes(k)), id); }
  useEra('era1100');
});
