// Binding counts reach from a realm's own land only (the author's Castile century, 2026-12-14:
// Bohemia, Bergen, Estonia and Lithuania bound for 40 to 50 gold each, every vassal carrying
// the envoy's reach on to the next). world.js reachOf 'bind'.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/engine/game.js';
import { HOPS } from '../src/engine/geo.js';
import { alive, bindTo, boundTo, inReach, provsOf } from '../src/engine/world.js';
import { itemBar } from '../src/engine/deals.js';
import { D } from '../src/data/tuning.js';

const near = (s, a, b) => Math.min(...provsOf(s, a.id).flatMap((p) => provsOf(s, b.id).map((q) => HOPS[p][q])));

test('a far vassal carries the envoy on, but never the offer to bind', () => {
  const s = newGame({ seed: 4, start: 'castile' }), r = s.realms[s.player];
  // A small house far from Castile, and a neighbour of it farther still from Castile.
  const far = alive(s).filter((b) => b.id !== r.id && near(s, r, b) > 2 * D.reach.envoy);
  let pair = null;
  for (const b of far) {
    const x = alive(s).find((y) => y.id !== b.id && y.id !== r.id && !y.over && !boundTo(s, y.id).length && near(s, b, y) <= D.reach.envoy && near(s, r, y) > D.reach.bind);
    if (x) { pair = [b, x]; break; }
  }
  assert.ok(pair, 'no far pair of houses on this map');
  const [b, x] = pair;
  bindTo(s, b, r.id, 60);
  assert.ok(inReach(s, r, x, 'envoy'), 'the vassal should carry the envoy on');
  assert.ok(!inReach(s, r, x, 'bind'), 'binding must count from Castile\'s own land');
  assert.match(itemBar(s, r, x, { kind: 'bound', from: x.id }) || '', /own land/);
});
