// Writes test/fixtures/v<SAVE_VERSION>-save.json: a save from the current build, mid-century.
// Run once per save version, BEFORE the version goes up, and commit the file.
import { writeFileSync } from 'node:fs';
import { newGame, advance, serialize, SAVE_VERSION } from '../src/engine/game.js';
import { decide } from '../sim/bot.js';
let s = newGame({ seed: 1100, start: 'sicily' });
for (let i = 0; i < 41; i++) s = advance(s, decide(s, 'strategic')).state;
writeFileSync(new URL(`../test/fixtures/v${SAVE_VERSION}-save.json`, import.meta.url), serialize(s));
console.log(`wrote test/fixtures/v${SAVE_VERSION}-save.json at turn ${s.t}`);
