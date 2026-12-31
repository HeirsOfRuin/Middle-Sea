// Moments of a house (docs/FRAME-story.md, layer 1, approved by the author 2026-12-18: "Yes").
// The hinge points of a house's history, each a matter at court with three roads, one of them
// what happened (HISTORY.md, "Sicily's century"). A moment comes when the state allows it,
// inside a window of years, once a run; it never forces the history back. Rivals meet their
// moments too, answered by their temper (policy.js matterAnswer): one rule for every realm.
//
// Each moment: who meets it, its window, the predicate on the state, and its three answers. What
// each answer does is applyMoment below; every number is D.moments (tuning.js).

import { D } from '../data/tuning.js';
import { yearOf } from '../data/era.js';
import { FAMILY } from '../data/faiths.js';
import { attitude } from './pacts.js';
import { power } from './realm.js';
import { transfer } from './realm.js';
import { dismiss, SEATS } from './council.js';
import { heirOf } from './laws.js';
import { addAuth, bindTo, clamp, neighbours, note, provsOf, tied } from './world.js';
import { canBind } from './diplomacy.js';
import { STORY_ANSWERS, STORY_KINDS, carryOut, storiesOf } from './stories.js';

const T = () => D.moments;
const atWar = (s, a, b) => s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));
const alive = (s, id) => s.realms[id]?.alive;
const holds = (s, r, pid) => s.prov[pid]?.owner === r.id;
const bindsOrHolds = (s, r, pid) => { const o = s.realms[s.prov[pid]?.owner]; return !!o && (o.id === r.id || o.over === r.id); };
// The African coast Sicily took (HISTORY: Tripoli 1146, Mahdia 1148).
const AFRICA = ['mahdia', 'tripolitania', 'tunis'];

/** The kinds, in the order their windows open; sim/matters.js and the screens read them. */
const SICILY = ['heirless', 'antipope', 'popetaken', 'africa', 'greece', 'benevento', 'admiral', 'africarise', 'lastheir'];
/** Who meets which, by era and house: Sicily's here, three more houses' in stories.js. */
export const MOMENT_HOUSES = { 'era1100:sicily': SICILY, ...STORY_KINDS };
export const MOMENT_KINDS = Object.values(MOMENT_HOUSES).flat();
/** Every moment's answers, the history's road first; the last, taken when it is ignored, can
 *  always be given. */
export const MOMENT_ANSWERS = {
  heirless: ['take', 'buy', 'recognise'],
  antipope: ['antipope', 'buy', 'wait'],
  popetaken: ['bless', 'hold', 'free'],
  africa: ['take', 'tribute', 'trade'],
  greece: ['raid', 'corfu', 'home'],
  benevento: ['terms', 'pay', 'fight'],
  admiral: ['barons', 'keep', 'dismiss'],
  africarise: ['letgo', 'hold', 'fortify'],
  lastheir: ['kinsman', 'emperor', 'home'],
  ...STORY_ANSWERS,
};

/** The moments a realm meets this half-year: [{ kind, at, facts, answers }]. `pay` marks a gold
 *  answer the treasury cannot meet (matters.js). Only the houses with moments meet any. */
export function momentsOf(s, r, pay) {
  const era = s.era || 'era1100';
  if (!MOMENT_HOUSES[`${era}:${r.house}`]) return [];
  const t = T(), y = yearOf(s.t), out = [];
  const open = (kind) => !(r.moments?.[kind] >= 0) && y >= t[kind].from && y <= t[kind].to;
  const put = (kind, at, answers, facts = {}) => out.push({ kind, at, facts, answers: answers.map((a, i) => ({ id: MOMENT_ANSWERS[kind][i], ...a })) });
  const claimNote = (x) => `war on ${x} costs no authority for ${t.claimTurns / 2} years`;
  if (r.house !== 'sicily') { if (t.stories) storiesOf(s, r, era, { open, put, pay }); return out; }

  // 1. Apulia without an heir (1127): its duke dead, the heir a child or none.
  if (open('heirless') && alive(s, 'apulia') && s.realms.apulia.over !== r.id && s.realms.apulia.ruler.from >= s.t - 1 && s.realms.apulia.ruler.from > 0
    && (s.realms.apulia.regent || s.realms.apulia.ruler.kinsman) && (holds(s, r, 'calabria') || neighbours(s, r).some((x) => x.id === 'apulia'))) {
    put('heirless', 'apulia', [
      { note: claimNote('Apulia') + "; Rome will remember it" },
      pay({ gold: -t.heirless.buyGold, note: `about ${Math.round(100 * t.heirless.buyBind)} in 100 that the barons bind Apulia to you; else the gold is lost` }, t.heirless.buyGold),
      { note: 'a pact of peace with Apulia, and its goodwill' },
    ]);
  }
  // 2. A crown from a rival pope (1130): a foot on the mainland (Calabria held, or Apulia held or
  // bound), and a realm to crown.
  if (open('antipope') && alive(s, 'papacy') && provsOf(s, r.id).length >= t.antipope.land && (holds(s, r, 'calabria') || bindsOrHolds(s, r, 'apulia'))) {
    put('antipope', 'papacy', [
      { auth: t.antipope.auth, note: 'Rome will remember it' },
      pay({ gold: -t.antipope.buyGold, auth: t.antipope.buyAuth, note: 'Rome is grateful' }, t.antipope.buyGold),
      { note: 'Rome is grateful; your own faith\'s provinces steadier' },
    ]);
  }
  // 3. The pope in your hands (Mignano, 1139): the pope marched south against a king he had not
  // crowned and was taken. Either at war with Rome, or crowned by the rival pope some years since,
  // and the stronger.
  const crowned = r.momentsTaken?.antipope === 'antipope' && s.t - r.moments.antipope >= t.popetaken.after;
  if (open('popetaken') && alive(s, 'papacy') && (atWar(s, r.id, 'papacy') || crowned) && power(s, r) > power(s, s.realms.papacy)) {
    put('popetaken', 'papacy', [
      { auth: t.popetaken.blessAuth, note: 'he blesses your crown; Rome will remember it kindly' },
      { note: `a ransom from Rome's treasury, up to ${t.popetaken.holdGold} gold; Rome and your neighbours will remember it` },
      { note: 'Rome will remember the courtesy' },
    ]);
  }
  // 4. Across to Africa (1146-1148): the coast's lord weaker, Palermo yours.
  const zirid = s.realms.zirid;
  if (open('africa') && zirid?.alive && holds(s, r, 'palermo') && !tied(r, zirid) && power(s, zirid) * t.africa.weaker < power(s, r)) {
    put('africa', 'zirid', [
      { note: claimNote('them') },
      { note: `up to ${t.africa.tributeGold} gold from their treasury; they will remember it` },
      { gold: t.africa.tradeGold, note: 'they will remember the friendship' },
    ]);
  }
  // 5. The crusade passes Greece (1147): a holy war on, Byzantium within reach.
  if (open('greece') && alive(s, 'byz') && FAMILY[r.faith] === 'christian' && r.faith !== s.realms.byz.faith && holds(s, r, 'palermo') && s.wars.some((w) => w.holy)) {
    put('greece', 'byz', [
      { note: `up to ${t.greece.loot} gold of plunder, and the silk weavers of Thebes for Palermo; Byzantium will remember it` },
      { note: claimNote('Byzantium') },
      { loy: t.greece.homeLoy, note: 'every province of yours' },
    ]);
  }
  // 6. Peace with Rome (Benevento, 1156): Rome cool towards you (its regard under D.moments
  // .benevento.below), not at war.
  if (open('benevento') && alive(s, 'papacy') && !atWar(s, r.id, 'papacy') && attitude(s, s.realms.papacy, r).score < t.benevento.below) {
    put('benevento', 'papacy', [
      { auth: t.benevento.auth, note: `no war between you for ${t.benevento.truce / 2} years; Rome will remember it` },
      pay({ gold: -t.benevento.payGold, note: 'Rome will remember it' }, t.benevento.payGold),
      { note: claimNote('Rome') },
    ]);
  }
  // 7. The barons and the admiral (Maio of Bari, 1160): an able man on the council, the land restless.
  const great = SEATS.map((seat) => [seat, r.council?.[seat]]).filter(([, p]) => p && !p.heir && p.skill >= t.admiral.skill).sort((a, b) => b[1].skill - a[1].skill)[0];
  const restless = provsOf(s, r.id).filter((p) => s.prov[p].loy < t.admiral.loy);
  if (open('admiral') && great && restless.length >= 2) {
    put('admiral', great[0], [
      { auth: -t.admiral.baronsAuth, loy: t.admiral.baronsLoy, note: 'he dies; every province of yours' },
      { loy: -t.admiral.keepLoy, note: 'every province of yours' },
      { loy: t.admiral.dismissLoy, note: 'he leaves the council (its cost as ever); every province of yours' },
    ], { person: great[1].name || null, seat: great[0] });
  }
  // 8. Africa rises (1156-1160): land in Africa, a stronger lord of another faith beside it.
  const coast = AFRICA.filter((p) => holds(s, r, p));
  const rival = coast.length ? coast.flatMap((p) => neighbours(s, r).filter((x) => FAMILY[x.faith] !== FAMILY[r.faith] && Object.values(s.prov).some((q) => q.owner === x.id))).sort((a, b) => power(s, b) - power(s, a))[0] : null;
  if (open('africarise') && rival && power(s, rival) > t.africarise.stronger * power(s, r)) {
    put('africarise', rival.id, [
      { note: `${coast.length === 1 ? 'the coast goes' : `the ${coast.length} towns go`} to them; no war between you for ${t.africarise.truce / 2} years` },
      pay({ gold: -t.africarise.holdGold, loy: t.africarise.holdLoy, note: 'the African towns' }, t.africarise.holdGold),
      { note: 'walls and loyalty for the strongest town; the rest are left to themselves' },
    ], { land: coast[0] });
  }
  // 9. The last heir (1189): a daughter to inherit, a grown kinsman at court.
  const h = heirOf(r);
  if (open('lastheir') && h?.sex === 'f' && r.kin > 0) {
    const emp = neighbours(s, r).filter((x) => x.faith === r.faith && !tied(r, x)).sort((a, b) => power(s, b) - power(s, a))[0] || null;
    put('lastheir', emp?.id || null, [
      { note: 'she takes the veil; the kinsman will reign after you' },
      emp ? { note: 'she marries into the strongest house of your faith; the kinsman will reign after you, and they will claim your crown' } : { ok: false, why: 'no great house of your faith to marry into' },
      { auth: -t.lastheir.homeAuth, note: 'she stays the heir; the barons doubt a queen' },
    ], { person: h.name || null });
  }
  return out;
}

/** Carry out a moment's answer. Gold, authority and loyalty on the answer itself are paid by
 *  matters.js apply; this does the rest. `remember(x, v, why)` is matters.js's. */
export function applyMoment(s, r, mt, a, rng, remember) {
  const t = T(), x = s.realms[mt.at];
  (r.moments ||= {})[mt.kind] = s.t;
  (r.momentsTaken ||= {})[mt.kind] = a.id;
  if (STORY_ANSWERS[mt.kind]) return carryOut(s, r, mt, a, rng, remember);
  const claim = (id) => { if (alive(s, id)) (r.claims ||= {})[id] = Math.max(r.claims?.[id] ?? 0, s.t + t.claimTurns); };
  const truce = (id, turns) => { const k = [r.id, id].sort().join('|'); s.truce[k] = Math.max(s.truce[k] ?? -1, s.t + turns); };
  const loyAll = (v) => { if (v) for (const p of provsOf(s, r.id)) s.prov[p].loy = clamp(s.prov[p].loy + v, 0, 100); };
  const papacy = s.realms.papacy;
  switch (mt.kind) {
    case 'heirless':
      if (a.id === 'take') { claim('apulia'); if (papacy?.alive) remember(papacy, -t.heirless.papalWrong, 'it seized Apulia'); }
      if (a.id === 'buy' && x?.alive && !x.over && canBind(s, r, x) && rng.chance(t.heirless.buyBind)) { bindTo(s, x, r.id, t.heirless.bindLoy); note(s, r, 'bound', { who: x.id }); }
      if (a.id === 'recognise' && x?.alive) { truce(x.id, t.heirless.truce); remember(x, t.heirless.favour, 'it recognised our duke'); }
      break;
    case 'antipope':
      if (a.id === 'antipope' && papacy?.alive) remember(papacy, -t.antipope.wrong, 'it took a crown from a false pope');
      if (a.id === 'wait') { if (papacy?.alive) remember(papacy, t.antipope.favour, 'it waited on Rome'); for (const p of provsOf(s, r.id)) if (s.prov[p].faith === r.faith) s.prov[p].loy = clamp(s.prov[p].loy + t.antipope.waitLoy, 0, 100); }
      if (a.id === 'buy' && papacy?.alive) remember(papacy, t.antipope.favour, 'it sought its crown from Rome');
      break;
    case 'popetaken':
      if (!x?.alive) break;
      if (a.id === 'bless') remember(x, t.popetaken.favour, 'it set the pope free with honour');
      if (a.id === 'hold') { const g = Math.min(t.popetaken.holdGold, Math.floor(x.gold)); x.gold -= g; r.gold += g; remember(x, -t.popetaken.wrong, 'it held the pope for ransom'); r.infamy = (r.infamy || 0) + t.popetaken.infamy; }
      if (a.id === 'free') remember(x, t.popetaken.freeFavour, 'it let the pope go');
      break;
    case 'africa':
      if (!x?.alive) break;
      if (a.id === 'take') claim(x.id);
      if (a.id === 'tribute') { const g = Math.min(t.africa.tributeGold, Math.floor(x.gold)); x.gold -= g; r.gold += g; remember(x, -t.africa.wrong, 'it took tribute from us'); }
      if (a.id === 'trade') remember(x, t.africa.favour, 'it traded with us in peace');
      break;
    case 'greece':
      if (!x?.alive) break;
      if (a.id === 'raid') {
        const g = Math.min(t.greece.loot, Math.floor(x.gold)); x.gold -= g; r.gold += g;
        if (s.realms[r.id].capital) (s.silk ||= {})[r.capital] = true;
        remember(x, -t.greece.wrong, 'it plundered Thebes and Corinth'); r.infamy = (r.infamy || 0) + t.greece.infamy;
      }
      if (a.id === 'corfu') claim(x.id);
      if (a.id === 'home') loyAll(a.loy);
      break;
    case 'benevento':
      if (!papacy?.alive) break;
      if (a.id === 'terms') { truce('papacy', t.benevento.truce); remember(papacy, t.benevento.favour, 'it made peace with Rome'); }
      if (a.id === 'fight') claim('papacy');
      if (a.id === 'pay') remember(papacy, t.benevento.payFavour, 'it paid Rome its due');
      break;
    case 'admiral': {
      const p = r.council?.[mt.at];
      if (!p) break;
      loyAll(a.loy);
      if (a.id === 'barons') { r.council[mt.at] = null; note(s, r, 'councillor died', { seat: mt.at, name: p.name ?? null }); }
      if (a.id === 'dismiss') { dismiss(s, r, mt.at, p); r.council[mt.at] = null; }
      break;
    }
    case 'africarise': {
      const coast = AFRICA.filter((p) => s.prov[p]?.owner === r.id && p !== r.capital);
      if (a.id === 'letgo' && x?.alive) { for (const p of coast) transfer(s, p, x.id); truce(x.id, t.africarise.truce); }
      if (a.id === 'hold') for (const p of coast) s.prov[p].loy = clamp(s.prov[p].loy + t.africarise.holdLoy, 0, 100);
      if (a.id === 'fortify' && coast.length) { const p = s.prov[coast.sort((u, v) => s.prov[v].dev - s.prov[u].dev || (u < v ? -1 : 1))[0]]; p.walls = Math.min(p.walls + 1, t.africarise.wallsMax); p.loy = clamp(p.loy + t.africarise.fortifyLoy, 0, 100); }
      break;
    }
    case 'lastheir': {
      const h = heirOf(r);
      if (!h || h.sex !== 'f') break;
      if (a.id === 'kinsman') h.church = true;
      if (a.id === 'emperor' && x?.alive) { h.wed = x.id; r.ties[x.id] = s.t + D.tieTurns; x.ties[r.id] = s.t + D.tieTurns; (x.claims ||= {})[r.id] = s.t + t.lastheir.claim; }
      break;
    }
  }
}
