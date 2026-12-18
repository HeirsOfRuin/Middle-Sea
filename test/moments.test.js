// Sicily's moments (moments.js; docs/FRAME-story.md §10 A, approved by the author 2026-12-18:
// "Yes, yes"). A moment comes inside its window of years when the state allows it, once a run,
// first in the tray; every realm of the house meets it, and each answer does what its card says.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/game.js';
import { play } from '../src/engine/turn.js';
import { answerMatters, mattersOf } from '../src/engine/matters.js';
import { MOMENT_ANSWERS, MOMENT_KINDS } from '../src/engine/moments.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';
import { D } from '../src/data/tuning.js';
import { yearOf } from '../src/data/era.js';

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
  for (const r of Object.values(s.realms)) if (r.house !== 'sicily') assert.ok(!kinds(s, r).some((k) => MOMENT_KINDS.includes(k)), r.id);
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

test('in play, each moment comes at most once and inside its window, for the player and the rivals\' Sicily', () => {
  let met = 0;
  for (const [seed, start] of [[2, 'sicily'], [9, 'byz']]) {
    const s = play(seed, { start, policy: policy(TEMPERS.strategic), policyFor });
    for (const r of Object.values(s.realms)) for (const [k, t] of Object.entries(r.moments || {})) {
      met++;
      assert.equal(r.house, 'sicily');
      assert.ok(yearOf(t) >= D.moments[k].from && yearOf(t) <= D.moments[k].to, `${k} in ${yearOf(t)}`);
      assert.ok(MOMENT_ANSWERS[k].includes(r.momentsTaken?.[k]), `${k} was not answered`);
    }
  }
  assert.ok(met >= 2, `only ${met} moments met`);
});
