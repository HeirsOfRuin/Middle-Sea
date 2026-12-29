// The family tree (the author, 2026-12-29: "how likely is it to build a family tree"): who the
// player's house were, who married whom and what became of each. A record only: no rule reads it,
// it draws nothing at random, and it is written after a turn has been resolved (game.js advance),
// by comparing the family as it stands with the family as it was last written down. So the rules
// play exactly as they would without it, and test/verbs.test.js leaves it out of its comparison.
//
// s.tree = { ppl, reigns, ruler }. `reigns` is how many of s.dynasty are written down and `ruler`
// the id (place in ppl) of who rules now. A person is
//   { name, sex, born, genes, of, by, mate, from, wed, bride, church, reign: [from, to], died, end, kin, land }
// where `of` is the ruler whose child they are and `by` the other parent, `mate` the ruler they are
// married to (husbands too), `wed` the house a child married into, `kin` a ruler who was not the
// last one's child, `lost` one from a save older than this record. Times are half-years.
import { yearOf } from '../data/era.js';
import { heirOf } from './laws.js';

/** The half-year someone of this age was born in. */
const ageBorn = (s, age) => s.t - Math.round(2 * age);
const SLACK = 1;   // half-years two readings of one birth may differ by, from rounding

/** Bring the record up to the state. Called when a game begins and after every turn. */
export function recordTree(s) {
  const T = (s.tree ||= begin(s)), me = s.realms[s.player], past = s.dynasty || [];
  const now = s.t - (s.t > 0 ? 1 : 0);   // the half-year just played
  if (past.length > T.reigns) {
    const d = past.at(-1), old = T.ppl[T.ruler];
    old.reign[1] = d.to;
    old.end = d.fell ? 'fell' : d.usurped ? 'usurped' : d.setAside ? 'aside' : d.captive ? 'captive' : 'died';
    if (!d.usurped && !d.setAside) old.died = d.to;
    // Sons who took land of their own as the ruler died (laws.js divide).
    const cut = s.log.findLast((e) => e.kind === 'divided' && e.t === d.to);
    for (const x of [...(cut?.shares || []), ...(cut?.sons || [])]) { const p = T.ppl.find((k) => k.of === T.ruler && k.name === x.name && k.died === undefined); if (p) p.land = true; }
    T.reigns = past.length;
    if (!me.alive || s.ended?.why === 'extinct') return T;
    const ru = me.ruler, was = T.ruler;
    const i = ru.kinsman ? -1 : T.ppl.findIndex((k) => k.of === was && k.died === undefined && k.name === (ru.name ?? null) && Math.abs(k.born - ageBorn(s, ru.age)) <= SLACK);
    if (i >= 0) T.ruler = i;
    else { T.ruler = T.ppl.length; T.ppl.push({ ...person(s, ru), kin: true }); }
    T.ppl[T.ruler].reign = [d.to, null];
  }
  if (!me.alive) return T;
  const ru = me.ruler, R = T.ruler, row = T.ppl[R];
  if (ru.genes && !row.genes) row.genes = ru.genes;
  // The spouse: the last one written down, unless they have died or another has come.
  let w = T.ppl.findLastIndex((p) => p.mate === R);
  const same = w >= 0 && ru.spouse && T.ppl[w].died === undefined && T.ppl[w].name === (ru.spouseName ?? null) && Math.abs(T.ppl[w].born - ageBorn(s, ru.spouse)) <= SLACK;
  if (w >= 0 && !same && T.ppl[w].died === undefined) { T.ppl[w].died = now; if (plagued(s, now, ru.spouse ? null : 'spouse', T.ppl[w].name)) T.ppl[w].end = 'plague'; }
  if (ru.spouse && !same) {
    w = T.ppl.length;
    T.ppl.push({ ...person(s, { name: ru.spouseName, sex: ru.sex === 'f' ? 'm' : 'f', age: ru.spouse, genes: ru.spouseGenes }), mate: R, ...(ru.spouseFrom ? { from: ru.spouseFrom } : {}) });
  }
  // The children: each matched to their row; a new one is written, a missing one has died.
  const seen = new Set();
  for (const k of ru.kids) {
    let i = T.ppl.findIndex((p, j) => p.of === R && p.died === undefined && !seen.has(j) && p.name === (k.name ?? null) && p.sex === k.sex && Math.abs(p.born - ageBorn(s, k.age)) <= SLACK);
    if (i < 0) { i = T.ppl.length; T.ppl.push({ ...person(s, k), of: R, ...(w >= 0 ? { by: w } : {}) }); }
    seen.add(i);
    const p = T.ppl[i];
    if (k.wed) p.wed = k.wed;
    if (k.spouseName) p.bride = k.spouseName;
    if (k.church) p.church = true;
  }
  T.ppl.forEach((p, i) => {
    if (p.of !== R || p.died !== undefined || seen.has(i)) return;
    p.died = now;
    if (s.log.some((e) => e.kind === 'son fell' && e.t === now && e.name === p.name)) p.end = 'fell';
    else if (plagued(s, now, p.sex === 'f' ? 'daughter' : 'son', p.name)) p.end = 'plague';
  });
  return T;
}
const plagued = (s, t, who, name) => s.log.some((e) => e.kind === 'plague death' && e.t === t && e.who === who && e.name === name);
const person = (s, x) => ({ name: x.name ?? null, sex: x.sex || 'm', born: ageBorn(s, x.age), ...(x.genes ? { genes: x.genes } : {}) });

/** The record of a save from before it: its rulers by name, how they were related not known. */
function begin(s) {
  const past = s.dynasty || [], ppl = past.map((d) => ({ name: d.name ?? null, sex: 'm', born: d.from !== undefined ? d.to - 2 * d.age : 0, lost: true, reign: [d.from, d.to],
    ...(d.usurped || d.setAside ? {} : { died: d.to }), end: d.fell ? 'fell' : d.usurped ? 'usurped' : d.setAside ? 'aside' : d.captive ? 'captive' : 'died' }));
  const ru = s.realms[s.player].ruler;
  ppl.push({ ...person(s, ru), reign: [ru.from ?? past.at(-1)?.to ?? 0, null], ...(past.length ? { lost: true } : {}), ...(ru.kinsman ? { kin: true } : {}) });
  return { ppl, reigns: past.length, ruler: ppl.length - 1 };
}

/** The tree for the Family page, oldest reign first: each ruler, those they married, and their
 *  children, the one who ruled after them marked. */
export function familyTree(s, realmName, epithets = {}) {
  const T = s.tree || recordTree(structuredClone(s)), me = s.realms[s.player], heir = heirName(s);
  const y = (t) => (t === undefined || t === null ? null : yearOf(t));
  const row = (p, id) => {
    const alive = p.died === undefined, watched = id === T.ruler || p.of === T.ruler || p.mate === T.ruler;
    return { id, name: p.name, sex: p.sex, genes: p.genes || null, born: y(p.born), died: y(p.died),
      // Alive now, dead at an age, or out of the record's sight since the reign they belonged to ended.
      age: alive ? (watched ? Math.floor((s.t - p.born) / 2) : null) : Math.floor((p.died - p.born) / 2),
      // How old they were when last heard of, for the face.
      seen: Math.max(0, Math.floor(((p.died ?? (watched ? s.t : p.reign?.[1] ?? T.ppl[p.of ?? p.mate]?.reign?.[1] ?? s.t)) - p.born) / 2)),
      living: alive && watched, end: p.end || null, church: !!p.church, land: !!p.land, kin: !!p.kin, lost: !!p.lost,
      wed: p.wed ? realmName(s, p.wed) : null, bride: p.bride || null, from: p.from ? realmName(s, p.from) : null,
      culture: s.realms[p.from]?.culture || me.culture, faith: s.realms[p.from]?.faith || me.faith,
      reign: p.reign ? [y(p.reign[0]), y(p.reign[1])] : null, epithet: p.reign ? epithets[p.reign[0]] || null : null };
  };
  const rulers = T.ppl.map((p, i) => [p, i]).filter(([p]) => p.reign).sort((a, b) => a[0].reign[0] - b[0].reign[0] || a[1] - b[1]);
  return rulers.map(([p, id], n) => ({
    ruler: row(p, id), now: id === T.ruler && !s.ended,
    // How this ruler came to the throne from the last: a child, a kinsman, or not known.
    link: n === 0 ? null : p.of !== undefined && p.of === rulers[n - 1][1] ? 'child' : p.lost ? 'unknown' : 'kin',
    spouses: T.ppl.map((x, i) => [x, i]).filter(([x]) => x.mate === id).map(([x, i]) => row(x, i)),
    children: T.ppl.map((x, i) => [x, i]).filter(([x]) => x.of === id).sort((a, b) => a[0].born - b[0].born || a[1] - b[1])
      .map(([x, i]) => ({ ...row(x, i), by: x.by ?? null, next: rulers[n + 1]?.[1] === i, heir: id === T.ruler && x.died === undefined && heir !== null && x.name === heir.name && Math.abs(x.born - ageBorn(s, heir.age)) <= SLACK })),
  }));
}
const heirName = (s) => { const me = s.realms[s.player], h = me.alive ? heirOf(me) : null; return h && !h.senior ? { name: h.name ?? null, age: h.age } : null; };
