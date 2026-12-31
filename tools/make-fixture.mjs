// Writes test/fixtures/v<SAVE_VERSION>-save.json: a save from the current build, mid-century.
// Run once per save version, BEFORE the version goes up, and commit the file.
import { existsSync, writeFileSync } from 'node:fs';
import { newGame, advance, serialize, SAVE_VERSION } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
// One for each era played, since 2026-12-31: every fixture until then was 1100's, so a change that
// broke only 1347's saves would have passed.
for (const [tag, opts] of [['', { seed: 1100, start: 'sicily' }], ['-1347', { seed: 1347, start: 'mamluk', era: 'era1347' }]]) {
  let s = newGame(opts);
  for (let i = 0; i < 41; i++) s = advance(s, decide(s, 'strategic')).state;
  const f = `v${SAVE_VERSION}${tag}-save.json`;
  if (process.argv.includes('--only-new') && existsSync(new URL(`../test/fixtures/${f}`, import.meta.url))) continue;
  writeFileSync(new URL(`../test/fixtures/${f}`, import.meta.url), serialize(s));
  console.log(`wrote test/fixtures/${f} at turn ${s.t}`);
}
