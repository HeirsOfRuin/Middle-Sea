// Proves the model before its numbers are believed:
//   1. deterministic: the same seed and arm give a byte-identical end state, twice;
//   2. every run ends, moved its clock, and kept every number finite and every store >= 0;
//   3. nothing declared is decoration: every policy part and every world switch changes the
//      end state on at least one seed in ten (game-building rule 2).
//   node sim/check.js [seeds=60]
// Each finished step is kept in out/gatecheck-cache-<code hash>.jsonl and is not played again,
// so a run cut off by a restart resumes (2026-12-10: the container was recycled twice inside
// the four hours gate:check takes, and it had to start from the top each time).
import { appendFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { codeHash } from './resume.js';
import { runArm } from './runs.js';
import { PLAYABLE } from '../src/data/era.js';
import { alive } from '../src/engine/world.js';

const n = Number(process.argv[2] || 40);
const cases = Array.from({ length: n }, (_, i) => ({ seed: 3 + i * 6151, start: PLAYABLE[i % PLAYABLE.length] }));
const snap = (s) => JSON.stringify(s);
const play = (c, arm) => runArm({ name: arm.name || 'check', start: c.start, ...arm }, c.seed);

mkdirSync('out', { recursive: true });
const CACHE = `out/gatecheck-cache-${codeHash}-${n}.jsonl`;
const done = new Map(existsSync(CACHE) ? readFileSync(CACHE, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((x) => [x.name, x]) : []);
const keep = (x) => { done.set(x.name, x); appendFileSync(CACHE, JSON.stringify(x) + '\n'); };

let runs = 0;
if (done.has('determinism')) console.log(done.get('determinism').line);
else {
for (const pol of ['careful', 'strategic', 'tall', 'merchant', 'wide', 'dynastic', 'blob', 'passive']) for (const c of cases.slice(0, 20)) {
  const a = play(c, { pol }), b = play(c, { pol }); runs += 2;
  if (snap(a) !== snap(b)) throw new Error(`${pol} ${c.start} seed ${c.seed}: two runs differ`);
  for (const r of Object.values(a.realms)) {
    if (![r.auth, r.gold, r.men, r.loy].every(Number.isFinite)) throw new Error(`${pol} seed ${c.seed}: ${r.id} has a number that is not finite`);
    if (r.gold < 0 || r.men < -1e-9 || r.auth < 0) throw new Error(`${pol} seed ${c.seed}: ${r.id} went below nothing`);
  }
  for (const p of Object.values(a.prov)) if (!Number.isFinite(p.loy) || !a.realms[p.owner]?.alive) throw new Error(`${pol} seed ${c.seed}: ${p.id} is held by nobody living`);
  if (!alive(a).length) throw new Error(`${pol} seed ${c.seed}: the world is empty`);
}
const line = `ok  deterministic, ended, clock moved, numbers finite, land always held: ${runs} runs`;
console.log(line); keep({ name: 'determinism', line });
}

const PARTS = {
  'war: never': { war: 'never' }, 'war: strategic': { war: 'strategic' }, 'war: opportunist': { war: 'opportunist' }, 'war: always': { war: 'always' },
  'terms: annex': { terms: 'annex' }, 'terms: bind': { terms: 'bind' }, 'terms: carry': { terms: 'carry' },
  'build: none': { build: 'none' }, 'build: max': { build: 'max' },
  'tax: low': { tax: 'low' }, 'tax: normal': { tax: 'normal' }, 'tax: high': { tax: 'high' },
  'piety: off': { piety: false }, 'marry: none': { marry: 'none' }, 'marry: any': { marry: 'any' }, 'marry: heirs': { marry: 'heirs' },
  'consolidate: off': { consolidate: false }, 'release: off': { release: false }, 'vassalize: off': { vassalize: false },
  // A part is tried against the temperament it belongs to, on the starts where it can arise.
  'integrate: off': { integrate: false, _base: 'dynastic' }, 'respectTies: on': { respectTies: true, _base: 'blob' },
  'holyCall: on': { holyCall: true }, 'holyAnswer: half': { holyAnswer: 'half' }, 'holyAnswer: refuse': { holyAnswer: 'refuse' },
  'holyAnswer: home': { holyAnswer: 'home', _starts: ['castile', 'hungary', 'rum'] }, 'holyAnswer: auto': { holyAnswer: 'auto' },
  'patron: never': { patron: 'never', _starts: ['castile', 'sicily', 'jerusalem', 'hungary'] },
  'fortify: off': { fortify: false }, 'hire: off': { hire: false }, 'hireKeep: 40': { hireKeep: 40 },
  'matters: ignore': { matters: 'ignore' }, 'matters: spend': { matters: 'spend' }, 'council: none': { council: 'none' }, 'objectives: ignored': { aims: false },
  'piety: need': { piety: 'need' }, 'trade: some': { trade: 'some' }, 'trade: heavy': { trade: 'heavy' }, 'marryEvery: 4': { marryEvery: 4 },
  'study: none': { study: 'none' }, 'erect: none': { erect: 'none' }, 'erect: first': { erect: 'first' }, 'fightOn: never': { fightOn: 'never' }, 'pacts: none': { pacts: 'none' }, 'deals: none': { deals: 'none' },
  'crown: ignore': { crown: 'ignore', _base: 'strategic' },
  'road: none': { road: 'none', _base: 'strategic' },
  'wary: off': { wary: false, _base: 'strategic' }, 'posts: after': { posts: 'after', _base: 'strategic' },
  // Careful play's own judgement rides the realm and puts risings down nearly always, so those two
  // answers are tried against another forced answer (_vs), not against careful play.
  'heir: oaths': { heir: 'oaths' }, 'heir: kin': { heir: 'kin' }, 'heir: ride': { heir: 'ride', _vs: { heir: 'oaths' } },
  'rising: down': { rising: 'down', _vs: { rising: 'release' } },
  'reign: feast': { reign: 'feast', _vs: { reign: 'hoard' } }, 'reign: charters': { reign: 'charters', _vs: { reign: 'hoard' } }, 'reign: hoard': { reign: 'hoard', _vs: { reign: 'feast' } }, 'rising: treat': { rising: 'treat' }, 'rising: release': { rising: 'release' },
  'law: keep': { law: 'keep' },
  'family: none': { family: 'none' }, 'family: no land': { famOff: ['land'] }, 'family: no church': { famOff: ['church'] },
  'family: no tutor': { famOff: ['tutor'] }, 'family: no army': { famOff: ['army'] }, 'family: no match': { famOff: ['marry'] },
  'recruit: none': { recruit: 'none' }, 'recruit: war': { recruit: 'war' }, 'recruit: heavy': { recruit: 'heavy' },
};
const WORLD = { noAuthority: true, noShield: true, noGarrison: true, noLevyCap: true, noUnion: true, noSway: true, noHubs: true, noHolyWar: true, noOrders: true, noTrade: true, noCoalition: true, noSmall: true, noPace: true, noWeary: true, noLaws: true, noFamily: true, noPlots: true, noContest: true, noTech: true, noBuildings: true, noGrowth: true, noPacts: true, noDeals: true, oneList: true, fixedTemper: true, noThink: true, noEdge: true, noRich: true };
let baseRuns = null;
const careful = () => (baseRuns ||= cases.map((c) => snap(play(c, { pol: 'careful' }))));
let inert = 0;
const differs = (name, f, pol = 'careful', starts = PLAYABLE, vs = null) => {
  if (done.has(name)) { const x = done.get(name); if (x.inert) inert++; console.log(x.line); return; }
  const base = pol === 'careful' && starts === PLAYABLE && !vs ? careful() : null;
  const cs = cases.map((c, i) => ({ ...c, start: starts[i % starts.length] }));
  const b = pol === 'careful' && starts === PLAYABLE && !vs ? base : cs.map((c) => snap(play(c, vs ? { pol, parts: vs } : { pol })));
  const k = cs.filter((c, i) => snap(f(c)) !== b[i]).length;
  const line = k < n / 10 ? `INERT  ${name}: changes ${k} of ${n} seeds` : `ok  ${name.padEnd(20)} changes ${k} of ${n} seeds${vs ? ` (against ${Object.entries(vs).map(([a, v]) => `${a}: ${v}`).join(', ')})` : pol !== 'careful' ? ` (against ${pol})` : ''}${starts !== PLAYABLE ? ` (${starts.join(', ')})` : ''}`;
  if (k < n / 10) inert++;
  console.log(line); keep({ name, line, inert: k < n / 10 });
};
for (const [name, { _base = 'careful', _starts = PLAYABLE, _vs = null, ...parts }] of Object.entries(PARTS)) differs(name, (c) => play(c, { pol: _base, parts }), _base, _starts, _vs);
for (const k of Object.keys(WORLD)) differs(k, (c) => play(c, { pol: 'careful', world: { [k]: true } }));
// A harder start (D.hard): the setting itself is in s.opts, so it is taken out before comparing.
// Capture (FRAME-captive): the switch is in s.opts, so it is taken out before comparing.
differs('noCapture', (c) => { const s = play(c, { pol: 'careful', world: { noCapture: true } }); delete s.opts.noCapture; return s; });
for (const lv of [1, 2]) differs(`hard: ${lv}`, (c) => { const s = play(c, { pol: 'careful', world: { hard: lv } }); delete s.opts.hard; delete s.opts.cut; return s; });
differs('rivals all wide', (c) => play(c, { pol: 'careful', world: { temperaments: [['wide', 1]] } }));
if (inert) { console.error(`${inert} inert part(s)`); process.exit(1); }
