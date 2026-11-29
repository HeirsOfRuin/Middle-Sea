// The golden set (test/golden.test.js): hashes of fixed centuries played by the rules.
//   node tools/golden.mjs --write   records the current hashes in test/fixtures/golden.json
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { play } from '../src/engine/turn.js';
import { policy, policyFor, TEMPERS } from '../src/engine/policy.js';

export function goldenSet() {
  const out = {};
  for (const [i, start] of ['byz', 'castile', 'sicily', 'rum', 'jerusalem', 'hungary'].entries()) for (const pol of ['strategic', 'merchant']) {
    const s = play(1 + i * 101, { start, policy: policy(TEMPERS[pol]), policyFor });
    out[`${start}/${pol}`] = createHash('sha256').update(JSON.stringify(s)).digest('hex').slice(0, 16);
  }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}` && process.argv.includes('--write')) {
  writeFileSync(new URL('../test/fixtures/golden.json', import.meta.url), JSON.stringify(goldenSet(), null, 2) + '\n');
  console.log('wrote test/fixtures/golden.json');
}
