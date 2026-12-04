// The crown's cards (docs/FRAME-crown.md, approved 2026-12-03: "Approved!"). When the ruler dies
// the shock waits on a card: buy the oaths, grant the likeliest risers to kin, or ride the realm.
// When provinces rise, one card: put them down, treat with them, or release them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
import { D } from '../src/data/tuning.js';
import { boundTo, provsOf } from '../src/engine/world.js';

const answer = (s, key, ans) => { const d = decide(s, 'strategic'); (d.decisions ||= {}).cards = { ...(d.decisions.cards || {}), [key]: ans }; return advance(s, d).state; };

const LOY = 12;
/** Hungary in its first summer, its ruler about to die, every province but the capital close to
 *  the line, a kinsman alive and gold in the treasury. */
function dyingKing() {
  let s = newGame({ seed: 3, start: 'hungary' });
  s = advance(s, decide(s, 'strategic')).state;          // to the first summer: no winter loyalty pass
  assert.equal(s.t % 2, 1);
  const me = s.realms[s.player];
  me.ruler.dying = true; me.kin = 2; me.gold = 500;
  for (const pid of provsOf(s, me.id)) if (pid !== me.capital) s.prov[pid].loy = LOY;
  return advance(s, decide(s, 'strategic')).state;
}

test('a succession waits on the crown card: nothing is lost until it is answered', () => {
  const s = dyingKing();
  const c = (s.cards || []).find((x) => x.kind === 'crown');
  assert.ok(c, 'a crown card');
  const me = s.realms[s.player];
  for (const pid of provsOf(s, me.id)) if (pid !== me.capital) assert.ok(s.prov[pid].loy >= LOY, `${pid} has not yet taken the shock`);
  const v = view(s).cards.find((x) => x.key === c.key);
  assert.deepEqual(v.answers.map((a) => a.id), ['oaths', 'kin', 'ride']);
  assert.ok(v.provinces.length > 0 && v.answers.every((a) => a.ok), 'every road open');
});

test('granting to kin binds the likeliest risers; buying oaths spends gold', () => {
  const s = dyingKing();
  const c = s.cards.find((x) => x.kind === 'crown');
  const held = provsOf(s, s.player).length, kin = s.realms[s.player].kin;
  const k = answer(s, c.key, 'kin');
  const bound = boundTo(k, k.player).filter((b) => b.born === 'granted');
  assert.equal(bound.length, 1, 'one realm granted to a kinsman');
  assert.equal(k.realms[k.player].kin, kin - 1);
  assert.ok(provsOf(k, k.player).length < held);
  const o = answer(s, c.key, 'oaths');
  assert.ok(o.realms[o.player].gold < s.realms[s.player].gold - 0.5 * D.crown.oath, 'the oaths were paid');
  assert.ok(o.log.some((e) => e.kind === 'crown met' && e.answer === 'oaths'));
});

test('provinces that rise wait on a revolt card; releasing them binds each to the crown', () => {
  let s = newGame({ seed: 1, start: 'byz' });
  s = advance(s, decide(s, 'strategic')).state;
  s = advance(s, decide(s, 'strategic')).state;           // a winter next: the loyalty pass
  assert.equal(s.t % 2, 0);
  const me = s.realms[s.player];
  for (const pid of provsOf(s, me.id)) if (pid !== me.capital) s.prov[pid].loy = 0;
  s = advance(s, decide(s, 'strategic')).state;
  const c = (s.cards || []).find((x) => x.kind === 'revolt');
  assert.ok(c, 'a revolt card');
  for (const x of c.list) assert.equal(s.prov[x.pid].owner, s.player, 'still held while the card waits');
  const r = answer(s, c.key, 'release');
  for (const x of c.list) {
    const o = r.realms[r.prov[x.pid].owner];
    assert.notEqual(o.id, r.player);
    assert.equal(o.over, r.player, `${x.pid} is bound to the crown`);
    assert.equal(r.prov[x.pid].rising, undefined);
  }
});

test('rivals answer the same choice by their policy', () => {
  let s = newGame({ seed: 2, start: 'sicily' });
  for (let t = 0; t < 60 && !s.ended; t++) s = advance(s, decide(s, 'strategic')).state;
  const answers = new Set((s.stats.rivalSucc || []).map((x) => x.answer));
  assert.ok(answers.size >= 1 && !answers.has('none'), [...answers].join(','));
});

// A quiet succession (the author, 2026-12-04): no province could rise, so the three roads would
// end alike. The shock lands at once and the new reign opens with one boon on a reign card.
function quietKing() {
  let s = newGame({ seed: 3, start: 'hungary' });
  s = advance(s, decide(s, 'strategic')).state;
  const me = s.realms[s.player];
  me.ruler.dying = true; me.gold = 100;
  for (const pid of provsOf(s, me.id)) s.prov[pid].loy = 95;
  return advance(s, decide(s, 'strategic')).state;
}

test('a quiet succession brings the reign card, not the crown card, and each boon gives what it says', () => {
  const s = quietKing();
  assert.ok(!(s.cards || []).some((x) => x.kind === 'crown'), 'no crown card when nothing could rise');
  const c = (s.cards || []).find((x) => x.kind === 'reign');
  assert.ok(c, 'a reign card');
  const v = view(s).cards.find((x) => x.key === c.key);
  assert.deepEqual(v.answers.map((a) => a.id), ['feast', 'charters', 'hoard']);
  assert.ok(s.log.some((e) => e.kind === 'succession' && e.quiet), 'the succession is told');
  const me = s.realms[s.player];
  const f = answer(s, c.key, 'feast'), h = answer(s, c.key, 'hoard'), ch = answer(s, c.key, 'charters');
  assert.ok(f.log.some((e) => e.kind === 'boon' && e.answer === 'feast'));
  assert.ok(h.log.some((e) => e.kind === 'boon' && e.answer === 'hoard'));
  assert.ok(ch.log.some((e) => e.kind === 'boon' && e.answer === 'charters'));
  assert.deepEqual([f, h, ch].map((x) => x.stats.boons.at(-1)), ['feast', 'hoard', 'charters']);
  assert.ok(me.gold >= 0 && v.answers.find((a) => a.id === 'hoard').gold > 0, 'the hoard is worth gold');
});
