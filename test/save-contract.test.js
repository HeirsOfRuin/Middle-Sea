// The save contract. Every save version that ever shipped has a fixture in
// test/fixtures/v<N>-save.json; each must load through migrate() and play on.
// When SAVE_VERSION goes up: add MIGRATIONS[old], and commit a fixture saved by the old
// build BEFORE changing it (The Lists keeps v1 to v6).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { SAVE_VERSION, MIGRATIONS, deserialize, serialize, toCode, fromCode, toCodeZ, readCode, newGame, advance } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';

const dir = new URL('./fixtures/', import.meta.url);
const fixtures = readdirSync(dir).filter((f) => /^v\d+(-1347)?-save\.json$/.test(f)).sort();

test('there is a fixture for every save version up to the current one', () => {
  for (let v = 1; v <= SAVE_VERSION; v++) assert.ok(fixtures.includes(`v${v}-save.json`), `missing test/fixtures/v${v}-save.json`);
});
test('from version 9 each has one of 1347 too', () => {
  for (let v = 9; v <= SAVE_VERSION; v++) assert.ok(fixtures.includes(`v${v}-1347-save.json`), `missing test/fixtures/v${v}-1347-save.json`);
});
test('there is a migration from every older version', () => {
  for (let v = 1; v < SAVE_VERSION; v++) assert.equal(typeof MIGRATIONS[v], 'function', `no MIGRATIONS[${v}]`);
});
for (const f of fixtures) {
  test(`${f} loads and plays on`, () => {
    let s = deserialize(readFileSync(new URL(f, dir), 'utf8'));
    assert.equal(s.v, SAVE_VERSION);
    for (let i = 0; i < 6 && !s.ended; i++) s = advance(s, decide(s, 'strategic')).state;
  });
}
test('a save code round-trips, mid-century', () => {
  let s = newGame({ seed: 99, start: 'castile' });
  for (let i = 0; i < 30; i++) s = advance(s, decide(s, 'strategic')).state;
  assert.deepEqual(fromCode(toCode(s)), s);
  assert.deepEqual(deserialize(serialize(s)), s);
});
test('a compressed save code round-trips, reads the old kind, and is several times shorter', async () => {
  let s = newGame({ seed: 99, start: 'castile' });
  for (let i = 0; i < 30; i++) s = advance(s, decide(s, 'strategic')).state;
  const z = await toCodeZ(s);
  assert.deepEqual(await readCode(z), s);
  assert.deepEqual(await readCode(toCode(s)), s);
  assert.deepEqual(await readCode(z.slice(0, 40) + '\n  ' + z.slice(40)), s);   // line breaks from a chat or a file are ignored
  assert.ok(z.length * 3 < toCode(s).length, `compressed ${z.length}, plain ${toCode(s).length}`);
  await assert.rejects(readCode(z.slice(0, z.length - 200)), /cut short/);
});
test('a save from a newer build is refused with a reason, not loaded wrongly', () => {
  assert.throws(() => deserialize(JSON.stringify({ ...newGame(), v: SAVE_VERSION + 1 })), /newer version/);
});
