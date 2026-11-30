// Objectives (docs/FRAME-objectives.md, approved 2026-11-29): three aims a house holds for the
// century, chosen from a list plausible for its realm. Each met adds D.objLegacy to the house's
// Legacy; they never win by themselves. Every realm of 1100 has three (rule 7: the ladder
// measures every house by the same function); the six historical houses choose from their own
// list (src/data/objectives.js), every other realm and a founded house from one made by rule
// from its position in 1100.

import { FAMILY } from '../data/era1100.js';
import { HISTORIC } from '../data/objectives.js';
import { D } from '../data/tuning.js';
import { ADJ } from './geo.js';
import { power } from './realm.js';
import { alive, boundTo, neighbours, provsOf, tied } from './world.js';

const place = (pid) => pid.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/** The list a realm chooses from, at the start of the era. */
export function objectiveList(s, r) {
  if (HISTORIC[r.id] && !(r.id === s.player && s.founder)) return HISTORIC[r.id];
  // A lord inside a kingdom (FRAME-newhouse A) has a lord's aims first.
  const liege = r.id === s.player && r.over ? s.realms[r.over] : null;
  const lordly = liege ? [
    { id: 'lord-favour', kind: 'favour', n: 80, text: `Stand high in ${liege.id}'s favour at the end`, realmName: liege.id, why: 'Serve the crown, and be rewarded for it.' },
    { id: 'lord-lands', kind: 'lands', n: 3, text: 'Hold three provinces', why: 'By grant, by marriage, or by the sword.' },
    { id: 'lord-free', kind: 'free', text: 'Break free of your liege', why: 'Many great houses began as vassals who would not stay so.' },
    { id: 'lord-crown', kind: 'take', pids: [liege.capital], n: 1, text: `Hold ${place(liege.capital)}, the king's seat`, why: 'The crown itself.' },
  ] : [];
  const own = provsOf(s, r.id);
  // Never the liege or a fellow vassal of the same liege: the rules forbid that war.
  const fellow = (id) => id === r.over || (r.over && s.realms[id]?.over === r.over);
  const border = [...new Set(own.flatMap((p) => ADJ[p]))].filter((p) => s.prov[p].owner !== r.id && s.realms[s.prov[p].owner]?.over !== r.id && !fellow(s.prov[p].owner));
  const richest = (pids) => [...pids].sort((a, b) => s.prov[b].dev0 - s.prov[a].dev0 || (a < b ? -1 : 1))[0];
  const infidel = richest(border.filter((p) => FAMILY[s.prov[p].faith] !== FAMILY[r.faith]));
  const any = richest(border);
  const kin = neighbours(s, r).filter((x) => FAMILY[x.faith] === FAMILY[r.faith] && x.id !== r.over).sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
  const small = neighbours(s, r).filter((x) => provsOf(s, x.id).length <= 2 && !x.over && !fellow(x.id)).sort((a, b) => power(s, a) - power(s, b) || (a.id < b.id ? -1 : 1))[0];
  const list = [
    { id: 'gen-capital', kind: 'keep', pids: [r.capital], text: `Hold ${place(r.capital)} all century`, why: 'A house that loses its seat loses everything.' },
    infidel && { id: 'gen-frontier', kind: 'take', pids: [infidel], n: 1, text: `Take ${place(infidel)}`, why: 'The richest land of another faith on your border.' },
    !infidel && any && { id: 'gen-border', kind: 'take', pids: [any], n: 1, text: `Take ${place(any)}`, why: 'The richest land on your border.' },
    small && { id: 'gen-bind', kind: 'bind', realms: [small.id], n: 1, text: `Bring ${small.id} under your house`, realmName: small.id, why: 'A small neighbour, bound or taken.' },
    { id: 'gen-grow', kind: 'grow', factor: 2, text: 'Double your land, held or bound', why: 'A house that grows is remembered.' },
    { id: 'gen-wealth', kind: 'wealth', plus: D.objWealth, text: `Raise your lands' wealth by ${D.objWealth}`, why: 'Building that outlasts the builder.' },
    kin && { id: 'gen-tie', kind: 'tie', realms: [kin.id], text: `A marriage with ${kin.id}`, realmName: kin.id, why: 'The strongest house of your faith nearby.' },
    { id: 'gen-posts', kind: 'posts', n: 1, text: 'A trading post abroad', why: 'Trade carries a house\'s name further than its armies.' },
    (r.faith === 'latin' || r.faith === 'sunni') && { id: 'gen-holy', kind: 'holy', text: 'Win a holy war', why: 'The age of crusade and jihad.' },
    r.faith === 'latin' && { id: 'gen-patron', kind: 'patron', text: 'Patron of a military order', why: 'The orders remembered their patrons.' },
  ];
  return [...lordly, ...list.filter(Boolean)];
}

/** Every realm's three, into s.objectives; the player's from opts.objectives (ids) if given. */
export function assignObjectives(s, chosen) {
  s.objectives = {};
  s.objFailed = {};
  for (const r of alive(s)) {
    const list = objectiveList(s, r);
    const pick = r.id === s.player && Array.isArray(chosen) && chosen.length ? list.filter((o) => chosen.includes(o.id)).slice(0, 3) : [];
    const three = pick.length === 3 ? pick : list.slice(0, 3);
    s.objectives[r.id] = three.map((o) => ({ ...o, base: baseOf(s, r, o) }));
  }
}
function baseOf(s, r, o) {
  if (o.kind === 'grow') return provsOf(s, r.id).length + boundTo(s, r.id).reduce((a, b) => a + provsOf(s, b.id).length, 0);
  if (o.kind === 'wealth') return provsOf(s, r.id).reduce((a, p) => a + s.prov[p].dev, 0);
  return null;
}

/** Each half-year: an aim to hold something all century fails the first time it is not held. */
export function trackObjectives(s) {
  for (const [id, list] of Object.entries(s.objectives || {})) for (const o of list) {
    if (o.kind !== 'keep' || s.objFailed[id + '|' + o.id]) continue;
    if (o.pids.some((p) => s.prov[p].owner !== id)) s.objFailed[id + '|' + o.id] = s.t;
  }
}

/** Whether a realm's objective is met now (for the screen) or at the end (for Legacy). */
export function met(s, r, o) {
  if (!r?.alive) return false;
  const mine = (p) => s.prov[p].owner === r.id && !s.prov[p].occ;
  switch (o.kind) {
    case 'take': return o.pids.filter(mine).length >= o.n;
    case 'keep': return !s.objFailed?.[r.id + '|' + o.id] && o.pids.every(mine);
    case 'bind': return o.realms.filter((id) => { const x = s.realms[id]; return (x?.alive && x.over === r.id) || (x && s.prov[x.capital]?.owner === r.id); }).length >= o.n;
    case 'tie': return o.realms.some((id) => s.realms[id]?.alive && tied(r, s.realms[id]));
    case 'grow': return provsOf(s, r.id).length + boundTo(s, r.id).reduce((a, b) => a + provsOf(s, b.id).length, 0) >= o.factor * o.base;
    case 'wealth': return provsOf(s, r.id).reduce((a, p) => a + s.prov[p].dev, 0) >= o.base + o.plus;
    case 'posts': return (r.posts || []).length >= o.n;
    case 'holy': return !!s.holyWon?.[r.id];
    case 'patron': return !!r.patronOf;
    case 'favour': return !!r.over && r.loy >= o.n;
    case 'lands': return provsOf(s, r.id).length >= o.n;
    case 'free': return !r.over;
    default: return false;
  }
}

/** The Legacy a house's objectives add: D.objLegacy for each met (0 for a house now gone). */
export function objectiveBonus(s, house) {
  if (s.opts?.noObjectives) return 0;
  const r = alive(s).find((x) => x.house === house);
  if (!r) return 0;
  return D.objLegacy * (s.objectives?.[r.id] || []).filter((o) => met(s, r, o)).length;
}
