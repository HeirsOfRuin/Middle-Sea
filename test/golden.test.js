// The golden set: a fixed set of centuries whose end states are hashed in
// test/fixtures/golden.json. A neutral refactor must leave every hash unchanged
// (game-building F27). A change meant to move the numbers updates the file with
// `npm run golden`, and its commit message says so and carries the re-measured gate.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { goldenSet } from '../tools/golden.mjs';

test('the golden centuries end exactly as recorded', () => {
  const want = JSON.parse(readFileSync(new URL('./fixtures/golden.json', import.meta.url), 'utf8'));
  const got = goldenSet();
  for (const k of Object.keys(want)) assert.equal(got[k], want[k], `${k} changed: a rule moved. If meant, run npm run golden and say so in the commit.`);
});
