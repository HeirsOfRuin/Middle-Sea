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
