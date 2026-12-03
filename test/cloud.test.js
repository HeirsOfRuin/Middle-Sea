// Saves in the player's account (src/ui/cloud.js). The first build wrote to a path with an odd
// number of parts, which the store refuses ("document paths have an even number of segments");
// the author saw it on the first turn of a playtest (2026-12-03). This fake store applies the
// same rule, so a path the real one refuses fails here.

import { test } from 'node:test';
import assert from 'node:assert/strict';

const docs = new Map();
const fakeDb = {
  doc(path) {
    const parts = path.split('/').filter(Boolean);
    if (parts.length % 2) throw new Error(`document paths have an even number of segments: "${path}" has ${parts.length}`);
    return {
      set: async (v) => { docs.set(path, v); },
      get: async () => ({ data: () => docs.get(path) }),
      delete: async () => { docs.delete(path); },
    };
  },
};
globalThis.claude = { use: async (n) => (n === 'db' ? fakeDb : n === 'user' ? { id: async () => 'u_test' } : null) };

const { cloudReady, cloudPut, cloudList, cloudDelete, cloudError, slotPath, SLOTS } = await import('../src/ui/cloud.js');

test('every save slot is a document path the store accepts', () => {
  for (const name of SLOTS) assert.equal(slotPath('u_x', name).split('/').length % 2, 0, slotPath('u_x', name));
});

test('a save written to the account reads back, newest first, and deletes', async () => {
  assert.equal(await cloudReady(), true);
  assert.equal(await cloudPut('auto', { code: 'A', house: 'byz', when: '1100 winter', at: 1 }), true, cloudError());
  assert.equal(await cloudPut('one', { code: 'B', house: 'byz', when: '1101 summer', at: 2 }), true, cloudError());
  const list = await cloudList();
  assert.deepEqual(list.map((e) => e.name), ['one', 'auto']);
  await cloudDelete('one');
  assert.deepEqual((await cloudList()).map((e) => e.name), ['auto']);
});
