// The family tree (src/engine/tree.js) is a record of the family as it was: after every turn its
// last branch must be the family the Family page shows, and nobody may be written down twice.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, view, deserialize, serialize } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';

const names = (list) => list.map((k) => k.name).sort();
function agrees(s, at) {
  const v = view(s);
  if (!v.dynasty) return;
  const g = v.tree.at(-1);
  assert.equal(g.ruler.name, v.dynasty.ruler.name, `${at}: the ruler`);
  assert.deepEqual(names(g.children.filter((k) => k.living)), names(v.dynasty.children), `${at}: the children`);
  assert.deepEqual(names(g.spouses.filter((x) => x.living)), v.dynasty.spouse ? [v.dynasty.spouse.name] : [], `${at}: the spouse`);
  assert.equal(v.tree.length, v.dynasty.before.length + 1, `${at}: a branch a reign`);
}
for (const [start, era] of [['byz', 'era1100'], ['england', 'era1347']]) {
  test(`${start}, ${era}: the tree and the family agree every turn`, () => {
    let s = newGame({ seed: 3, start, era });
    agrees(s, 'at the start');
    while (!s.ended) { s = advance(s, decide(s, 'strategic')).state; agrees(s, `turn ${s.t}`); }
    const tree = view(s).tree;
    assert.ok(tree.length > 2, 'more than two reigns to test');
    // A child who ruled is one person: in the branch above as a child and at the head of their own.
    for (const [i, g] of tree.entries()) if (g.link === 'child') assert.equal(tree[i - 1].children.filter((k) => k.next && k.id === g.ruler.id).length, 1);
    // A match at home is with someone of the other sex, for a queen as for a king.
    for (const g of tree) for (const x of g.spouses) assert.notEqual(x.sex, g.ruler.sex);
  });
}
test('a save from before the tree keeps its rulers by name and fills in from there', () => {
  let s = newGame({ seed: 3, start: 'byz' });
  while ((s.dynasty || []).length < 2) s = advance(s, decide(s, 'strategic')).state;
  const old = JSON.parse(serialize(s)); delete old.tree;
  let o = deserialize(JSON.stringify(old));
  assert.deepEqual(view(o).tree.map((g) => g.ruler.name), view(s).tree.map((g) => g.ruler.name));
  assert.equal(view(o).tree[1].link, 'unknown');
  for (let i = 0; i < 4 && !o.ended; i++) { o = advance(o, decide(o, 'strategic')).state; agrees(o, `old save, turn ${o.t}`); }
});
