// One century the author played, read from his save, set against what the bot does with the same
// house at the same level (FRAME-phase3 §9: calibrating against real play).
//   node tools/century.mjs <save file or code>
// Prints the house and level, Legacy against what a win needs, the rung, how the realm grew, the
// gold left idle, the years authority sat at its cap, the wars, the successions, and the bot's
// win at that level (src/data/hard.js). The save itself is the author's and is never committed.
import { readFileSync } from 'node:fs';
import { readCode, view } from '../src/engine/game.js';
import { HARD, HARD_N } from '../src/data/hard.js';
import { D } from '../src/data/tuning.js';

const file = process.argv[2];
if (!file) { console.error('usage: node tools/century.mjs <save>'); process.exit(1); }
const s = await readCode(readFileSync(file, 'utf8'));
const v = view(s), me = s.realms[s.player], S = v.summary || {};
const yr = (t) => 1100 + Math.floor(t / 2);
const cut = s.opts?.cut ?? 0;
const level = HARD[s.player]?.cut?.findIndex((c) => Math.abs(c - cut) < 1e-9) ?? -1;
const capped = s.stats.live.filter((x) => x.length > 2 && x[2] >= (D.authMax ?? 100)).length;
const firstCap = s.stats.live.find((x) => x.length > 2 && x[2] >= (D.authMax ?? 100));
const out = [
  `CENTURY  ${S.house || s.player} (${s.player}${s.founder ? ', founded' : ''}), ${s.ended ? `ended ${yr(s.ended.t ?? s.t)} (${s.ended.why})` : `in play, ${yr(s.t)}`}`,
  `level      ${level >= 0 ? ['standard', 'hard', 'harder'][level] ?? `level ${level}` : 'not a fitted level'}: cut ${cut}`,
  `legacy     ${v.legacy?.toFixed(2)} (a win needs ${v.winNeeds?.legacy} and rung ${v.winNeeds?.rung} or better); rung ${v.rung} of ${v.of}; ${v.won ? (v.great ? 'won, among the three first' : 'won') : 'not won'}`,
  `bot        strategic play wins ${level >= 0 ? HARD[s.player].win[level] : '?'}% at this level (${HARD_N} runs, src/data/hard.js)`,
  `land       ${S.land ? `${S.land.start} provinces to ${S.land.end} held (most ${S.land.most}), ${S.land.bound} realms bound, ${S.land.lostToRevolt} lost to revolt` : '-'}`,
  `gold       ${Math.round(me.gold)} in the treasury at the end`,
  `authority  ${Math.round(me.auth)} at the end; at the cap ${capped} of ${s.stats.live.length} half-years${firstCap ? `, first in ${yr(firstCap[0])}` : ''}`,
  `wars       ${S.wars ? `${S.wars.declared} declared, ${S.wars.won} won, ${S.wars.lost} lost; battles ${S.battles?.won} won, ${S.battles?.lost} lost` : '-'}`,
  `reigns     ${(s.stats.successions || []).map((x) => `${yr(x.t)} ${x.answer}${x.lostP || x.lostB ? ` (lost ${x.lostP}p ${x.lostB}b)` : ''}`).join('; ') || 'none'}`,
  `objectives ${(v.objectives || []).map((o) => `${o.text}: ${o.met ? 'met' : 'not met'}`).join('; ')}`,
];
console.log(out.join('\n'));
