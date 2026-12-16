// The kill-gate tables: the four claims in docs/SPEC.md "Kill gate", and the test of the
// core (does authority do work a big army does not). docs/KILLGATE.md reads them.
//   node sim/gate.js [runs=200]
// Every arm plays the same seeds. Rates are % with ±1 SE; a paired gap is real past 2 SE
// (marked ~ when it is not). Runs are spread over the machine's cores; the tables do not
// depend on how they are spread.

import { availableParallelism } from 'node:os';
import { playResumable } from './resume.js';
import { PLAYABLE } from '../src/data/era1100.js';
import { D } from '../src/data/tuning.js';
import { seRate, paired, summarize, quantile } from './stats.js';

const runs = Number(process.argv[2] || 200);
const seeds = Array.from({ length: runs }, (_, i) => 1 + i * 7919);
const POLS = ['careful', 'strategic', 'tall', 'merchant', 'wide', 'dynastic', 'blob', 'passive'];
const arms = [];
for (const start of PLAYABLE) for (const pol of POLS) arms.push({ name: `${start}/${pol}`, start, pol });
for (const start of PLAYABLE) for (const pol of ['careful', 'strategic', 'wide', 'blob']) arms.push({ name: `${start}/${pol}/no-authority`, start, pol, world: { noAuthority: true } });
// The parts of good play: strategic play with one part taken away, and wide play with no depth.
const WITHOUT = { 'no building': { build: 'none', fortify: false }, 'no research': { study: 'none' }, 'no slots': { erect: 'none' }, 'choice of building': { erect: 'first' }, 'fighting on': { fightOn: 'never' }, 'no pacts': { pacts: 'none' }, 'no trade': { trade: 'none' }, 'no war': { war: 'never' }, 'no marriage': { marry: 'none' }, 'the crown read': { crown: 'ignore' }, 'the trade road': { road: 'none' }, 'wariness': { wary: false }, 'saving for posts': { posts: 'after' } };
for (const start of PLAYABLE) for (const [k, parts] of Object.entries(WITHOUT)) arms.push({ name: `${start}/strategic/${k}`, start, pol: 'strategic', parts });
for (const start of PLAYABLE) arms.push({ name: `${start}/wide/no building`, start, pol: 'wide', parts: { build: 'none', fortify: false } });
// The answer to a holy war as the player's choice, and patronage of an order.
const ANSWERS = ['half', 'tenth', 'refuse', 'home'];
for (const start of PLAYABLE) for (const a of ANSWERS) arms.push({ name: `${start}/strategic/answer ${a}`, start, pol: 'strategic', parts: { holyAnswer: a } });
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/no patron`, start, pol: 'strategic', parts: { patron: 'never' } });
// The crown's cards (FRAME-crown): each answer forced, at every succession and every revolt.
const HEIRS = ['oaths', 'kin', 'ride'], RISINGS = ['down', 'treat', 'release'], REIGNS = ['feast', 'charters', 'hoard'];
for (const start of PLAYABLE) for (const a of HEIRS) arms.push({ name: `${start}/strategic/heir ${a}`, start, pol: 'strategic', parts: { heir: a } });
for (const start of PLAYABLE) for (const a of RISINGS) arms.push({ name: `${start}/strategic/rising ${a}`, start, pol: 'strategic', parts: { rising: a } });
// A quiet succession's boon (the author, 2026-12-04), each forced.
for (const start of PLAYABLE) for (const a of REIGNS) arms.push({ name: `${start}/strategic/reign ${a}`, start, pol: 'strategic', parts: { reign: a } });
// The law of succession (FRAME-envoys §1): good play kept to its house's custom, never naming an heir.
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/law keep`, start, pol: 'strategic', parts: { law: 'keep' } });
// The family's acts (FRAME-envoys §2): good play that places no child.
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/no family`, start, pol: 'strategic', parts: { family: 'none' } });
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/no deals`, start, pol: 'strategic', parts: { deals: 'none' } });
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/one list`, start, pol: 'strategic', world: { oneList: true } });
// Objectives (FRAME-objectives): strategic play with their reward taken away, and not steering toward them.
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/no objectives`, start, pol: 'strategic', parts: { aims: false }, world: { noObjectives: true } });
// A ruler taken in battle (FRAME-captive): good play in a world with no capture.
for (const start of PLAYABLE) arms.push({ name: `${start}/strategic/no capture`, start, pol: 'strategic', world: { noCapture: true } });

// ---------------------------------------------------------------------------------------
// Each finished run is kept on disk (sim/resume.js): a gate cut off by a restart picks up where
// it stopped.
const n = Math.min(availableParallelism(), 8);
const t0 = Date.now();
const rows = await playResumable(arms.flatMap((arm) => seeds.map((seed) => ({ arm, seed }))), `gate-${runs}`);
const by = {};
for (const r of rows) (by[r.arm] ||= []).push(r);
for (const k of Object.keys(by)) by[k].sort((a, b) => a.seed - b.seed);
const A = (name) => by[name];
const pool = (pol, suffix = '') => PLAYABLE.flatMap((st) => A(`${st}/${pol}${suffix}`));

// ---------------------------------------------------------------------------------------
const pct = (k, m) => `${(100 * k / m).toFixed(1)}±${seRate(k / m, m).toFixed(1)}`;
const rate = (rs, f) => pct(rs.filter(f).length, rs.length);
const gap = (a, b, f) => { const p = paired(a.map(f).map(Number), b.map(f).map(Number)); return `${(100 * p.diff).toFixed(1)}±${(100 * p.se).toFixed(1)}${p.real ? '' : ' ~'}`; };
const gapRaw = (a, b, f, dp = 2) => { const p = paired(a.map(f), b.map(f)); return `${p.diff.toFixed(dp)}±${p.se.toFixed(dp)}${p.real ? '' : ' ~'}`; };
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const med = (rs, f) => { const v = rs.map(f).sort((a, b) => a - b); return `${quantile(v, 0.5).toFixed(2)} (${quantile(v, 0.25).toFixed(2)}-${quantile(v, 0.75).toFixed(2)})`; };
const ends = (rs) => { const c = {}; for (const r of rs) c[r.why] = (c[r.why] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / rs.length).toFixed(0)}`).join(', '); };
const surv = (r) => r.why === 'era';
const pad = (x, k) => String(x).padEnd(k);
const line = (label, rs) => console.log(`${pad(label, 22)} | survive ${pad(rate(rs, surv), 9)} | win ${pad(rate(rs, (r) => r.won), 9)} | top 3 ${pad(rate(rs, (r) => r.great), 9)} | Legacy ${pad(med(rs, (r) => r.legacy), 18)} | held/bound/sway ${rs.length ? [0, 1, 2].map((i) => mean(rs.map((r) => r.parts[i])).toFixed(2)).join('/') : ''} | ${ends(rs)}`);

console.log(`\n${runs} seeds per arm, the same seeds in every arm; ${arms.length} arms, ${rows.length} runs, ${((Date.now() - t0) / 1000).toFixed(0)} s on ${n} cores.`);
console.log(`A run is 1100-1200 in ${D.turns} half-year turns. "win" = the house survives to 1200, has grown (Legacy ${D.winFloor} or more), and stands in the top ${({ 0.5: 'half', [1 / 3]: 'third', 0.25: 'quarter' })[D.ladderTop] || D.ladderTop} of the ladder`);
console.log('(every house that started with 4 or more of value, scored by the same function); "top 3" = on the top three rungs.');
console.log(`Legacy = median (quartiles) of the century's holdings (held 1, bound 1/3, swayed 1/8 shared by contest, each at its 1100 wealth plus ${D.grownWeight} of each level grown since) over the house's holdings in 1100 or ${D.legacyBase}, whichever is larger.\n`);

// ---------------------------------------------------------------------------------------
console.log('CLAIM 1  Tall, wide and dynastic play each win on some seeds, and none dominates');
for (const st of PLAYABLE) {
  console.log(`  ${st}`);
  for (const pol of POLS) line(`    ${pol}`, A(`${st}/${pol}`));
}
console.log(`  pooled over the ${PLAYABLE.length} houses`);
for (const pol of POLS) line(`    ${pol}`, pool(pol));
const FOUR = ['careful', 'strategic', 'tall', 'merchant', 'wide', 'dynastic'];
function bestOn(rowsFor, value, set = FOUR) {
  const wins = Object.fromEntries(set.map((k) => [k, 0]));
  const m = rowsFor(set[0]).length;
  for (let i = 0; i < m; i++) {
    const v = set.map((k) => [k, value(rowsFor(k)[i])]);
    const top = Math.max(...v.map((x) => x[1])); const tied = v.filter((x) => x[1] === top);
    for (const [k] of tied) wins[k] += 1 / tied.length;
  }
  return set.map((k) => `${k} ${(100 * wins[k] / m).toFixed(0)}%`).join(' | ');
}
console.log('  best Legacy on the same seed (a loss scores what it held until it fell):');
for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} ${bestOn((pol) => A(`${st}/${pol}`), (r) => r.legacy)}`);
console.log(`    ${pad('pooled', 10)} ${bestOn((pol) => pool(pol), (r) => r.legacy)}`);
const STYLES = ['careful', 'tall', 'merchant', 'wide', 'dynastic'];
console.log('  the same, among the single styles only (strategic is every style chosen well, and is left out):');
for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} ${bestOn((pol) => A(`${st}/${pol}`), (r) => r.legacy, STYLES)}`);
console.log(`    ${pad('pooled', 10)} ${bestOn((pol) => pool(pol), (r) => r.legacy, STYLES)}`);
console.log('  paired win gaps, pooled (points, the second minus the first):');
for (const pol of ['strategic', 'tall', 'merchant', 'wide', 'dynastic']) console.log(`    ${pad(pol + ' - careful', 22)} win ${gap(pool('careful'), pool(pol), (r) => r.won)}   survive ${gap(pool('careful'), pool(pol), surv)}`);

// ---------------------------------------------------------------------------------------
console.log('\nTHE AUTHOR\'S RULE  Strategic play beats both timid and aggressive play on most houses;');
console.log('sitting still loses unless the realm goes heavily into trade and diplomacy');
console.log('  paired win gaps, strategic minus each (points; ~ = inside the noise):');
let beats = { careful: 0, wide: 0, blob: 0 };
for (const st of PLAYABLE) {
  const S = A(`${st}/strategic`);
  const g = ['careful', 'wide', 'blob'].map((pol) => { const p = paired(A(`${st}/${pol}`).map((r) => +r.won), S.map((r) => +r.won)); if (p.diff > 0 && p.real) beats[pol]++; return `${pol} ${(100 * p.diff).toFixed(1)}±${(100 * p.se).toFixed(1)}${p.real ? '' : ' ~'}`; });
  console.log(`    ${pad(st, 10)} ${g.join(' | ')}`);
}
console.log(`    houses where strategic is ahead past the noise: over careful ${beats.careful} of ${PLAYABLE.length}, over wide ${beats.wide} of ${PLAYABLE.length}, over blob ${beats.blob} of ${PLAYABLE.length}`);
console.log('  win %, the peaceful roads, by house:');
for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} ${['passive', 'tall', 'merchant'].map((pol) => `${pol} ${rate(A(`${st}/${pol}`), (r) => r.won)}`).join(' | ')}`);
console.log(`    ${pad('pooled', 10)} ${['passive', 'tall', 'merchant'].map((pol) => `${pol} ${rate(pool(pol), (r) => r.won)}`).join(' | ')}`);

// ---------------------------------------------------------------------------------------
console.log('\nTHE PARTS OF GOOD PLAY  Building tall pays inside good play but does not win alone; wide with no depth is not viable');
console.log('  strategic play with one part taken away, pooled, and the paired win gap it costs:');
line('    strategic', pool('strategic'));
for (const k of Object.keys(WITHOUT)) { line(`    without ${k}`, pool('strategic', '/' + k)); console.log(`      taking it away moves wins by ${gap(pool('strategic'), pool('strategic', '/' + k), (r) => r.won)} points (negative: the part pays); by house ${PLAYABLE.map((st) => { const p = paired(A(`${st}/strategic`).map((r) => +r.won), A(`${st}/strategic/${k}`).map((r) => +r.won)); return `${st} ${(100 * p.diff).toFixed(0)}${p.real ? '' : '~'}`; }).join(', ')}`); }
console.log('  building alone (tall) and expansion with no depth (wide with no building):');
line('    tall', pool('tall'));
line('    wide', pool('wide'));
line('    wide, no building', pool('wide', '/no building'));

// ---------------------------------------------------------------------------------------
console.log('\nTHE HOLY WAR  docs/FRAME-holywar.md, "What will be measured"');
{
  const rs = pool('strategic');
  const per = (f, k) => summarize(rs.map(f)).mean.toFixed(2);
  const inRange = (f) => rs.filter((r) => f(r) >= 2 && f(r) <= 5).length;
  console.log(`  holy wars a century (the world, strategic arms): crusades ${per((r) => r.holy[0][0])} (won ${per((r) => r.holy[0][1])}; ${per((r) => r.byzCalls)} of them called by Byzantium), jihads ${per((r) => r.holy[1][0])} (won ${per((r) => r.holy[1][1])})`);
  console.log(`  runs with 2 to 5 crusades ${pct(inRange((r) => r.holy[0][0]), rs.length)}, with 2 to 5 jihads ${pct(inRange((r) => r.holy[1][0]), rs.length)}`);
  const asked = (st) => A(`${st}/strategic`);
  console.log(`  calls reaching the player, a run: ${PLAYABLE.map((st) => `${st} ${summarize(asked(st).map((r) => r.called)).mean.toFixed(1)} (2+ in ${pct(asked(st).filter((r) => r.called >= 2).length, asked(st).length)})`).join(', ')}`);
  console.log(`  Jerusalem changes hands at least once: ${pct(rs.filter((r) => r.jerChanges >= 1).length, rs.length)}; on average ${per((r) => r.jerChanges)} times`);
  console.log(`  Muslim houses holding Syria and Egypt: ${per((r) => r.muslimHouses[0])} in 1100, ${per((r) => r.muslimHouses[1])} in 1200; fewer by 1200 in ${pct(rs.filter((r) => r.muslimHouses[1] < r.muslimHouses[0]).length, rs.length)}`);
  console.log(`  the orders at their strongest (one order, thousands): ${per((r) => r.orderMenMax)}`);
  console.log('  the answer as the player\'s choice (strategic play, each answer forced), win %:');
  for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} auto ${rate(A(`${st}/strategic`), (r) => r.won)} | ${ANSWERS.map((a) => `${a} ${rate(A(`${st}/strategic/answer ${a}`), (r) => r.won)}`).join(' | ')}`);
  console.log('  best Legacy on the same seed among the four answers:');
  for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} ${bestOn((a) => A(`${st}/strategic/answer ${a}`), (r) => r.legacy, ANSWERS)}`);
  console.log(`    ${pad('pooled', 10)} ${bestOn((a) => PLAYABLE.flatMap((st) => A(`${st}/strategic/answer ${a}`)), (r) => r.legacy, ANSWERS)}`);
  console.log('  patronage of a military order (strategic play with and without; latin houses):');
  for (const st of ['castile', 'sicily', 'jerusalem', 'hungary']) console.log(`    ${pad(st, 10)} patron ${rate(A(`${st}/strategic`), (r) => r.won)} (survive ${rate(A(`${st}/strategic`), surv)}) | none ${rate(A(`${st}/strategic/no patron`), (r) => r.won)} (survive ${rate(A(`${st}/strategic/no patron`), surv)}) | gap ${gap(A(`${st}/strategic/no patron`), A(`${st}/strategic`), (r) => r.won)}`);
}

console.log('\nTHE CROWN\'S CARDS  docs/FRAME-crown.md, "What will be measured"');
{
  for (const [label, key, set] of [['at a succession', 'heir', HEIRS], ['when provinces rise', 'rising', RISINGS], ['at a quiet succession (the boon)', 'reign', REIGNS]]) {
    console.log(`  the answer ${label} (strategic play, each answer forced), win %:`);
    for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} judged ${rate(A(`${st}/strategic`), (r) => r.won)} | ${set.map((a) => `${a} ${rate(A(`${st}/strategic/${key} ${a}`), (r) => r.won)}`).join(' | ')}`);
    console.log('  best Legacy on the same seed among the forced answers:');
    for (const st of PLAYABLE) console.log(`    ${pad(st, 10)} ${bestOn((a) => A(`${st}/strategic/${key} ${a}`), (r) => r.legacy, set)}`);
    console.log(`    ${pad('pooled', 10)} ${bestOn((a) => PLAYABLE.flatMap((st) => A(`${st}/strategic/${key} ${a}`)), (r) => r.legacy, set)}`);
    console.log(`  each forced answer minus judged play, pooled, Legacy: ${set.map((a) => `${a} ${gapRaw(pool('strategic'), pool('strategic', `/${key} ${a}`), (r) => r.legacy)}`).join(' | ')}`);
  }
  const rs = pool('strategic'), ss = rs.flatMap((r) => r.succ);
  const chose = ss.reduce((a, x) => ((a[x[3] || 'none'] = (a[x[3] || 'none'] || 0) + 1), a), {});
  console.log(`  judged play's answer at its successions: ${Object.entries(chose).map(([k, v]) => `${k} ${pct(v, ss.length || 1)}`).join(', ')}`);
  const bs = rs.flatMap((r) => r.boons || []), took = bs.reduce((a, x) => ((a[x] = (a[x] || 0) + 1), a), {});
  console.log(`  judged play's boon at its quiet successions: ${Object.entries(took).map(([k, v]) => `${k} ${pct(v, bs.length || 1)}`).join(', ')}`);
  const cards = rs.map((r) => r.succ.length + r.revoltCards);
  console.log(`  cards a run under strategic play: succession ${mean(rs.map((r) => r.succ.filter((x) => x[3] !== 'quiet').length)).toFixed(2)}, new reign ${mean(rs.map((r) => r.succ.filter((x) => x[3] === 'quiet').length)).toFixed(2)}, revolt ${mean(rs.map((r) => r.revoltCards)).toFixed(2)}; 10 or fewer in ${pct(cards.filter((k) => k <= 10).length, rs.length)}`);
}

console.log('\nOBJECTIVES  docs/FRAME-objectives.md: three aims a house, each met adding Legacy; they never win alone');
{
  for (const st of PLAYABLE) console.log(`  ${pad(st, 10)} win with ${rate(A(`${st}/strategic`), (r) => r.won)} | without (no reward, no steering) ${rate(A(`${st}/strategic/no objectives`), (r) => r.won)} | gap ${gap(A(`${st}/strategic/no objectives`), A(`${st}/strategic`), (r) => r.won)} | met a run ${mean(A(`${st}/strategic`).map((r) => r.objMet ?? 0)).toFixed(2)}`);
  console.log(`  ${pad('pooled', 10)} gap ${gap(pool('strategic', '/no objectives'), pool('strategic'), (r) => r.won)}; objectives met a run, by style: ${POLS.map((p) => `${p} ${mean(pool(p).map((r) => r.objMet ?? 0)).toFixed(2)}`).join(', ')}`);
}

// ---------------------------------------------------------------------------------------
console.log('\nCLAIM 2  Over-reaching realms crack at succession; careful play is not starved');
{
  const bins = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const r of pool('careful')) r.succBins.forEach((b, i) => { bins[i][0] += b[0]; bins[i][1] += b[1]; bins[i][2] += b[2]; });
  const labels = ['under 0.5', '0.5-0.75', '0.75-1', '1-1.25', 'over 1.25'];
  console.log('  every rival succession in the careful arms, by load over the heir\'s authority:');
  bins.forEach((b, i) => console.log(`    load/authority ${pad(labels[i], 10)} | ${pad(b[0], 6)} successions | lost land or a vassal ${pad(pct(b[1], b[0] || 1), 9)} | provinces and vassals lost each ${(b[2] / (b[0] || 1)).toFixed(2)}`));
  console.log('  the player\'s successions:');
  for (const pol of ['careful', 'strategic', 'tall', 'merchant', 'wide', 'dynastic', 'blob']) {
    const rs = pool(pol), ss = rs.flatMap((r) => r.succ);
    const cracked = ss.filter(([, p, b]) => p + b > 0);
    console.log(`    ${pad(pol, 9)} | ${pad((ss.length / rs.length).toFixed(2), 4)} a run | cracked ${pad(pct(cracked.length, ss.length || 1), 9)} | lost each ${(ss.reduce((a, [, p, b]) => a + p + b, 0) / (ss.length || 1)).toFixed(2)} | load/authority median ${quantile(ss.map((x) => x[0]).sort((a, b) => a - b), 0.5).toFixed(2)} | lost to revolt a run ${mean(rs.map((r) => r.lostToRevolt)).toFixed(2)}`);
  }
  console.log(`  careful - blob, pooled: win ${gap(pool('blob'), pool('careful'), (r) => r.won)}, survive ${gap(pool('blob'), pool('careful'), surv)}`);
}

// ---------------------------------------------------------------------------------------
console.log('\nTHE CORE  Does authority do work that a big army does not? The same arms with authority switched off');
console.log('  (no-authority: authority fixed at the top, nothing carried, successions shake every realm alike)');
for (const pol of ['strategic', 'careful', 'wide', 'blob']) { line(`    ${pol}`, pool(pol)); line(`    ${pol}, no authority`, pool(pol, '/no-authority')); }
// The author (2026-11-30) agreed the core is also read in survival and in what it does to wide play.
console.log(`  survival with authority minus without: ${['strategic', 'careful', 'wide', 'blob'].map((p) => `${p} ${gap(pool(p, '/no-authority'), pool(p), surv)}`).join(' | ')}`);
console.log(`  wide play's wins with authority ${rate(pool('wide'), (r) => r.won)}, without ${rate(pool('wide', '/no-authority'), (r) => r.won)}`);
console.log(`  strategic - blob: with authority ${gap(pool('blob'), pool('strategic'), (r) => r.won)}; without ${gap(pool('blob', '/no-authority'), pool('strategic', '/no-authority'), (r) => r.won)}`);
console.log(`  careful - blob: with authority ${gap(pool('blob'), pool('careful'), (r) => r.won)}; without ${gap(pool('blob', '/no-authority'), pool('careful', '/no-authority'), (r) => r.won)}`);
console.log(`  wide - careful: with authority ${gap(pool('careful'), pool('wide'), (r) => r.won)}; without ${gap(pool('careful', '/no-authority'), pool('wide', '/no-authority'), (r) => r.won)}`);
console.log(`  provinces held at most, blob: with ${mean(pool('blob').map((r) => r.maxHeld)).toFixed(1)}, without ${mean(pool('blob', '/no-authority').map((r) => r.maxHeld)).toFixed(1)}; careful: with ${mean(pool('careful').map((r) => r.maxHeld)).toFixed(1)}, without ${mean(pool('careful', '/no-authority').map((r) => r.maxHeld)).toFixed(1)}`);

// ---------------------------------------------------------------------------------------
console.log('\nCLAIM 3  Most runs still face a crisis in their last third (from 1166)');
console.log('  a crisis: attacked by a stronger realm, a war lost, a revolt, a vassal broken away, a succession that lost land, authority under 15, the capital taken');
for (const pol of ['careful', 'strategic', 'tall', 'merchant', 'wide', 'dynastic']) {
  const rs = pool(pol).filter((r) => r.aliveAtThird);
  const kinds = {}; for (const r of rs) for (const [k, v] of Object.entries(r.crisisKinds)) kinds[k] = (kinds[k] || 0) + (v > 0 ? 1 : 0);
  console.log(`    ${pad(pol, 9)} | alive in 1166: ${pad(rs.length, 5)} | a crisis after: ${pad(rate(rs, (r) => r.crisisLast), 9)} | ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / rs.length).toFixed(0)}%`).join(', ')}`);
}
for (const st of PLAYABLE) { const rs = A(`${st}/careful`).filter((r) => r.aliveAtThird); console.log(`    careful, ${pad(st, 10)} a crisis after 1166: ${rate(rs, (r) => r.crisisLast)} of ${rs.length}`); }

// ---------------------------------------------------------------------------------------
console.log('\nCLAIM 4  The map changes when the player sits still');
for (const pol of ['passive', 'careful']) {
  const rs = pool(pol);
  const ch = summarize(rs.map((r) => 100 * r.changed)), dead = summarize(rs.map((r) => 100 * r.startDead)), nu = summarize(rs.map((r) => r.newAlive));
  const gone = {}; for (const r of rs) for (const [k, v] of Object.entries(r.ends)) gone[k] = (gone[k] || 0) + v;
  console.log(`    player ${pad(pol, 8)} | realms ended a run: ${Object.entries(gone).map(([k, v]) => `${k} ${(v / rs.length).toFixed(1)}`).join(', ')}`);
  console.log(`    player ${pad(pol, 8)} | provinces not the player's that changed hands by the end ${ch.median.toFixed(0)}% (p10 ${ch.p10.toFixed(0)}, p90 ${ch.p90.toFixed(0)}) | realms of 1100 gone ${dead.median.toFixed(0)}% | new realms standing ${nu.median.toFixed(0)}`);
}

// ---------------------------------------------------------------------------------------
for (const who of ['careful', 'strategic', 'merchant']) {
  console.log(`\nWHERE THE TIME GOES  (${who}, pooled; a run)`);
  const rs = pool(who);
  const k = (f) => mean(rs.map(f)).toFixed(2);
  console.log(`    wars declared ${k((r) => r.wars)}, won ${k((r) => r.warsWon)}, lost ${k((r) => r.warsLost)}; provinces annexed ${k((r) => r.annexed)}; realms bound ${k((r) => r.bound)}; unions ${k((r) => r.unions)}; revolts ${k((r) => r.revolts)}; built ${k((r) => r.built)}; walls ${k((r) => r.walls)}; posts ${k((r) => r.posts)}; coalitions faced ${k((r) => r.coalitions)}; vassal plots ${k((r) => r.plots)}; crusades joined ${k((r) => r.crusades)}`);
  console.log(`    provinces held: in 1100 ${k((r) => r.startHeld)}, at most ${k((r) => r.maxHeld)}, at the end ${k((r) => r.endHeld)}`);
}

// ---------------------------------------------------------------------------------------
// A ruler taken in battle (docs/FRAME-captive.md). Its claims: capture is not decoration; it does
// not end games by itself (good play's wins on seeds where the ruler was taken within 15 points of
// seeds where he was not); the core holds (THE CORE and THE AUTHOR'S RULE above).
console.log('\nCAPTURE  a ruler taken in battle (FRAME-captive)');
{
  const rs = pool('strategic'), off = pool('strategic', '/no capture');
  const hit = rs.filter((r) => r.taken > 0), clean = rs.filter((r) => !r.taken);
  console.log(`  strategic play: the ruler taken at least once on ${rate(rs, (r) => r.taken > 0)} of runs; wins where taken ${hit.length ? rate(hit, (r) => r.won) : '-'} (${hit.length} runs), where not ${rate(clean, (r) => r.won)} (${clean.length} runs)`);
  console.log(`  strategic play with capture minus without, paired: win ${gap(off, rs, (r) => r.won)}, top three ${gap(off, rs, (r) => r.great)}, Legacy ${gapRaw(off, rs, (r) => r.legacy)}`);
  for (const st of PLAYABLE) { const a = A(`${st}/strategic`), b = A(`${st}/strategic/no capture`); console.log(`    ${pad(st, 10)} taken ${pad(rate(a, (r) => r.taken > 0), 9)} | win with ${pad(rate(a, (r) => r.won), 9)} without ${pad(rate(b, (r) => r.won), 9)} | with minus without ${gap(b, a, (r) => r.won)}`); }
  const c = {}; for (const r of rs) for (const [k, v] of Object.entries(r.capt || {})) c[k] = (c[k] || 0) + v;
  console.log(`  the world's captivities, a run (strategic arms): ${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / rs.length).toFixed(2)}`).join(', ')}`);
}
