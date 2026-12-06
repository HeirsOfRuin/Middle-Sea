// A deal is honest (FRAME-envoys §3, "deals without dice"): every deal the house sheet says they
// would accept is accepted when the half-year is played, and every one it says they would turn
// down is turned down. Checked over many drafts on several houses and half-years.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view, appraiseDeal } from '../src/engine/game.js';
import { streamFor } from '../src/engine/rng.js';

test('the sheet\'s word on a deal is what happens', () => {
  let said = { yes: 0, no: 0 };
  for (const [n, start] of ['castile', 'sicily', 'byz', 'hungary'].entries()) {
    let s = newGame({ seed: 40 + n, start });
    for (let turn = 0; turn < 12 && !s.ended; turn++) {
      const rng = streamFor(7, turn, 'dealtest:' + start);
      const list = view(s).diplomacy.list.filter((x) => !x.deal.bar);
      if (list.length) {
        const x = list[Math.floor(rng.next() * list.length)];
        const pool = [...x.deal.pacts, ...x.deal.give, ...x.deal.get];
        const items = pool.filter(() => rng.next() < 0.25).slice(0, 3);
        // Gold and tribute are slider amounts (dealOptions money), drawn here in its steps.
        const M = x.deal.money, amt = (max) => M.step * Math.floor(rng.next() * (max / M.step + 1));
        if (rng.next() < 0.4 && M.mine >= M.step) items.push({ kind: 'gold', from: s.player, gold: Math.max(M.step, amt(M.mine)) });
        if (rng.next() < 0.3 && M.theirs >= M.step) items.push({ kind: 'gold', from: x.id, gold: Math.max(M.step, amt(M.theirs)) });
        if (rng.next() < 0.3) items.push({ kind: 'tribute', from: rng.next() < 0.5 ? s.player : x.id, gold: Math.max(M.step, amt(M.tributeMax)), years: M.years[Math.floor(rng.next() * M.years.length)] });
        if (items.length) {
          const deal = { with: x.id, items: items.map(({ place, dev, child, age, sex, ...it }) => it) };
          const v = appraiseDeal(s, deal);
          if (!v.bar) {
            const { state, record } = advance(s, { decisions: { deal } });
            const made = record.events.some((e) => e.kind === 'deal' && e.who === x.id);
            const spoiled = record.events.some((e) => e.kind === 'deal spoiled' && e.who === x.id);
            if (!spoiled) assert.equal(made, v.ok, `${start} turn ${turn}: the sheet said ${v.ok ? 'yes' : 'no'} to ${JSON.stringify(deal)}`);
            said[v.ok ? 'yes' : 'no']++;
            s = state;
            continue;
          }
        }
      }
      s = advance(s, {}).state;
    }
  }
  assert.ok(said.yes >= 3 && said.no >= 3, `too few deals tried: ${JSON.stringify(said)}`);
});
