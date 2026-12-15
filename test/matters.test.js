// The winter's matters (src/engine/matters.js): drawn from state, answered, never repeated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view } from '../src/engine/game.js';
import { play } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';

test('no authored matter line is shown twice in a century', () => {
  for (const [i, start] of ['byz', 'sicily', 'rum'].entries()) {
    const s = play(5 + i * 313, { start, policy: policy(TEMPERS.strategic), policyFor });
    const spent = s.spent?.matters || [];
    assert.equal(new Set(spent).size, spent.length, `${start}: a line was spent twice`);
  }
});

test('a matter left unanswered waits a turn, then takes its last answer, and the report says which', () => {
  let s = newGame({ seed: 9, start: 'sicily' });
  for (let k = 0; k < 40 && !view(s).matters.some((m) => !m.dueNow); k++) s = advance(s, {}).state;
  const ms = view(s).matters.filter((m) => !m.dueNow);
  assert.ok(ms.length, 'no fresh matter in twenty years');
  // The first turn unanswered: it waits in the tray, and nothing is reported for it.
  const one = advance(s, { decisions: {} });
  for (const m of ms) {
    assert.ok(!one.record.events.some((x) => x.kind === 'matter' && x.matter === m.kind), `${m.kind}: decided before its turn`);
    assert.ok(view(one.state).matters.some((x) => x.key === m.key && x.dueNow), `${m.kind}: not waiting, due, in the tray`);
  }
  // The second: its turn has come, and its last answer is taken.
  const { record } = advance(one.state, { decisions: {} });
  for (const m of ms) {
    const e = record.events.find((x) => x.kind === 'matter' && x.matter === m.kind);
    assert.ok(e, `${m.kind}: not reported`);
    assert.equal(e.answer, m.last, `${m.kind}: ignoring should take ${m.last}`);
  }
});

// A captive's realm (captive.js) answers a ransom with four: pay it, pay it in parts, crown the
// heir instead, or leave him (FRAME-captive, approved 2026-12-09). Every other matter has two or three.
const most = (kind) => (kind === 'ransom' ? 4 : 3);
test('every matter has two or three answers (a ransom four), and its last can always be given', () => {
  const s = play(77, { start: 'castile', policy: policy(TEMPERS.careful), policyFor });
  let seen = 0;
  let t = newGame({ seed: 77, start: 'castile' });
  for (let k = 0; k < 30 && !t.ended; k++) {
    for (const list of Object.values(t.matters || {})) for (const m of list) {
      seen++;
      assert.ok(m.answers.length >= 2 && m.answers.length <= most(m.kind), `${m.kind}: ${m.answers.length} answers`);
      assert.ok(m.answers[m.answers.length - 1].ok, `${m.kind}: its last answer is shut`);
    }
    t = advance(t, {}).state;
  }
  assert.ok(seen > 30 && s.ended);
});

// The author's Castile century (2026-12-14): matters ran out after 1150, and gold answers were
// taken every time at incomes of 75 to 157 gold a turn.
import { mattersOf } from '../src/engine/matters.js';
import { income } from '../src/engine/realm.js';
import { D } from '../src/data/tuning.js';

test('a quieter kind may not spend its century in the first quarter', () => {
  const s = newGame({ seed: 3, start: 'castile' }), r = s.realms[s.player];
  r.mattersN = { scholars: 1 };
  s.t = 40;
  assert.ok(!mattersOf(s, r).some((m) => m.kind === 'scholars' && !m.chained), 'a second scholars matter before 1125');
  let seen = false;
  for (s.t = 52; s.t < 120 && !seen; s.t += 2) seen = mattersOf(s, r).some((m) => m.kind === 'scholars');
  assert.ok(seen, 'no second scholars matter in the second quarter');
});

test("a gold answer's price grows with the realm's income; what an answer pays does not", () => {
  const s = newGame({ seed: 3, start: 'byz' }), r = s.realms[s.player];
  r.gold = 10000;
  const k = Math.max(1, income(s, r) / D.matters.priceIncome);
  assert.ok(k > 2, `Byzantium's income ${income(s, r)} should price above the base`);
  let found = null;
  for (s.t = 0; s.t < 200 && !found; s.t += 2) found = mattersOf(s, r).find((m) => m.kind === 'scholars');
  const patron = found.answers.find((a) => a.id === 'patron');
  assert.equal(patron.gold, -Math.round(D.matters.scholarGold * k));
});
