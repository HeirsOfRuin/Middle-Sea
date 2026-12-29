// Peace talks when the player loses (the author, 2026-12-02: "the peace talk is still the old
// system"). The winner names its terms on a 'demand' card; the player gives them, buys land back
// with gold, or refuses and fights on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';

/** The first lost war that asks for land, in a few strategic centuries: the state with the card. */
function firstDemand() {
  for (const start of ['castile', 'byz', 'hungary', 'rum', 'sicily']) for (let seed = 1; seed <= 4; seed++) {
    let s = newGame({ seed, start });
    for (let t = 0; t < 200 && !s.ended; t++) {
      const c = (s.cards || []).find((x) => x.kind === 'demand' && x.terms === 'annex');
      if (c) return { s, c };
      s = advance(s, decide(s, 'strategic')).state;
    }
  }
  throw new Error('no lost war asked for land in 20 centuries');
}
const answer = (s, key, ans) => { const d = decide(s, 'strategic'); (d.decisions ||= {}).cards = { ...(d.decisions.cards || {}), [key]: ans }; return advance(s, d).state; };

test('a lost war asks for land; giving it hands the land over', () => {
  const { s, c } = firstDemand();
  const v = view(s).cards.find((x) => x.key === c.key);
  assert.equal(v.kind, 'demand');
  assert.ok(v.land.length >= 1 && v.land.every((l) => l.gold > 0));
  const after = answer(s, c.key, 'accept');
  for (const l of v.land) assert.equal(after.prov[l.id].owner, c.foe, `${l.id} given`);
  assert.ok(!after.wars.some((w) => `${w.t0}:${w.a[0]}:${w.d[0]}` === c.war), 'the war is over');
});

test('land bought back stays, for its gold; the rest is given', () => {
  const { s, c } = firstDemand();
  const v = view(s).cards.find((x) => x.key === c.key);
  const rich = structuredClone(s);
  rich.realms[rich.player].gold = 10000;
  const keep = v.land[0];
  const after = answer(rich, c.key, `ransom:${keep.id}`);
  assert.equal(after.prov[keep.id].owner, s.player);
  for (const l of v.land.slice(1)) assert.equal(after.prov[l.id].owner, c.foe);
  assert.ok(after.log.some((e) => e.kind === 'ransomed' && e.gold === keep.gold));
});

test('a treasury that cannot pay keeps nothing', () => {
  const { s, c } = firstDemand();
  const poor = structuredClone(s);
  poor.realms[poor.player].gold = 0;
  const v = view(poor).cards.find((x) => x.key === c.key);
  assert.equal(v.answers.find((a) => a.id === 'ransom').ok, false);
  const after = answer(poor, c.key, `ransom:${v.land.map((l) => l.id).join(',')}`);
  for (const l of v.land) assert.equal(after.prov[l.id].owner, c.foe);
});

test('refusing a peace decided by the score keeps the war going', () => {
  const { s, c } = firstDemand();
  if (!c.fight) return;   // this war was forced to end (time, a capital, a sue): nothing to refuse
  const after = answer(s, c.key, 'fight');
  const w = after.wars.find((x) => `${x.t0}:${x.a[0]}:${x.d[0]}` === c.war);
  assert.ok(w, 'the war goes on');
  assert.ok(after.log.some((e) => e.kind === 'refused terms'), 'the refusal is told');
  assert.ok(!(after.cards || []).some((x) => x.key === c.key), 'the refused card is answered');
  // The winner may name terms again in the same turn, if it pulled further ahead (D.peace.again)
  // or the war was forced to end: then on a new card, never the old one held open. The war may
  // also have swung: then the player names the terms ('terms'), as Castile did on seed 1.
  if (w.talks !== undefined) assert.ok(after.cards.some((x) => (x.kind === 'demand' || x.kind === 'terms') && x.war === c.war), 'new terms come on a new card');
});

// Rivals bargain as the player does (the author, 2026-12-03: "Yes, as a counter-offer"): a beaten
// rival may offer gold for land the player asked, and the player takes the land or the gold.
// Counter-offers are rare: 2 cards in the first 18 centuries before the inheritance (2026-12-22),
// none after it and 5 in the next 18, so the search runs to 36.
function firstCounter() {
  for (let seed = 1; seed <= 6; seed++) for (const start of ['castile', 'byz', 'hungary', 'rum', 'sicily', 'jerusalem']) {
    let s = newGame({ seed, start });
    for (let t = 0; t < 200 && !s.ended; t++) {
      const c = (s.cards || []).find((x) => x.kind === 'counter');
      if (c) return { s, c };
      s = advance(s, decide(s, 'strategic')).state;
    }
  }
  throw new Error('no beaten rival bargained in 36 centuries');
}

test('a counter-offer taken as gold leaves the land offered and pays for it', () => {
  const { s, c } = firstCounter();
  const v = view(s).cards.find((x) => x.key === c.key);
  assert.equal(v.kind, 'counter');
  assert.deepEqual(v.answers.map((a) => a.id), ['land', 'gold']);
  const after = answer(s, c.key, 'gold');
  for (const x of c.offer) assert.equal(after.prov[x.id].owner, c.foe, `${x.id} kept by the rival`);
  for (const id of c.take.filter((p) => !c.offer.some((x) => x.id === p))) assert.equal(after.prov[id].owner, s.player, `${id} given`);
  assert.ok(after.log.some((e) => e.kind === 'sold back' && e.gold === c.gold));
  // The gold is the player's: with no other orders, taking it leaves the player richer than
  // taking the land (the whole turn's spending once made a plain before-and-after test fail).
  const only = (ans) => advance(s, { decisions: { cards: { [c.key]: ans } } }).state.realms[s.player].gold;
  assert.ok(only('gold') > only('land'), 'the gold is the player\'s');
  assert.ok(!after.wars.some((w) => `${w.t0}:${w.a[0]}:${w.d[0]}` === c.war), 'the war is over');
});

test('a counter-offer turned down takes all the land asked', () => {
  const { s, c } = firstCounter();
  const after = answer(s, c.key, 'land');
  for (const id of c.take) assert.equal(after.prov[id].owner, s.player, `${id} given`);
  assert.ok(!after.log.some((e) => e.kind === 'sold back'));
});

// Bargaining needs strength (the author, 2026-12-03: "You should only be able to make counter
// offers like this if you are above a certain power ratio. And the one who made the original
// demand should be able to either accept or continue the war"). A won war whose land, asked in
// full, costs more than the score: once with a loser too weak to bargain, once with one strong
// enough.
function firstOverreach(want = () => true) {
  for (const start of ['jerusalem', 'castile', 'hungary', 'rum', 'sicily', 'byz']) for (let seed = 1; seed <= 4; seed++) {
    let s = newGame({ seed, start });
    for (let t = 0; t < 200 && !s.ended; t++) {
      const c = (s.cards || []).find((x) => x.kind === 'terms' && x.land.length && want(x));
      if (c) {
        const asked = [...c.land].sort((a, b) => b.price - a.price).slice(0, c.max);
        if (asked.reduce((a, l) => a + l.price, 0) > c.lead + 1e-9) return { s, c, ids: asked.map((l) => l.id) };
      }
      s = advance(s, decide(s, 'strategic')).state;
    }
  }
  throw new Error('no won war asked past its score in 24 centuries');
}
const withHaggle = (s, key, haggle) => { const x = structuredClone(s); x.cards.find((c) => c.key === key).haggle = haggle; return x; };

test('a loser too weak to bargain gives all the land asked, past the score', () => {
  const { s, c, ids } = firstOverreach((x) => x.haggle === false);
  const after = answer(s, c.key, `annex:${ids.join(',')}`);
  const counter = (after.cards || []).find((x) => x.kind === 'counter' && x.war === c.war);
  if (counter) assert.deepEqual([...counter.take].sort(), [...ids].sort(), 'its gold offer is for all the land asked');
  else for (const id of ids) assert.equal(after.prov[id].owner, s.player, `${id} given`);
  assert.ok(!(after.cards || []).some((x) => x.kind === 'haggle'), 'no bargain');
});

test('a loser strong enough bargains on a card: accept takes its offer, refusing fights on', () => {
  const { s, c, ids } = firstOverreach();
  const mid = answer(withHaggle(s, c.key, true), c.key, `annex:${ids.join(',')}`);
  const h = (mid.cards || []).find((x) => x.kind === 'haggle');
  assert.ok(h, 'the bargain comes on a card');
  // The card lists them as the terms card did (richest first), not by price.
  assert.deepEqual([...h.asked].sort(), [...ids].sort());
  const v = view(mid).cards.find((x) => x.key === h.key);
  assert.deepEqual(v.answers.map((a) => a.id), ['accept', 'fight']);
  const took = answer(mid, h.key, 'accept');
  for (const id of h.given) assert.equal(took.prov[id].owner, s.player, `${id} given`);
  for (const id of ids.filter((p) => !h.given.includes(p))) assert.notEqual(took.prov[id].owner, s.player, `${id} kept`);
  assert.ok(!took.wars.some((w) => `${w.t0}:${w.a[0]}:${w.d[0]}` === c.war), 'the war is over');
  if (!h.fight) return;
  const fought = answer(mid, h.key, 'fight');
  assert.ok(fought.wars.some((w) => `${w.t0}:${w.a[0]}:${w.d[0]}` === c.war), 'the war goes on');
  assert.ok(fought.log.some((e) => e.kind === 'bargain refused'));
});
