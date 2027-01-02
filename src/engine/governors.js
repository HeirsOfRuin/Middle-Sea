// Governors (docs/FRAME-era527.md, approved 2027-01-02). "An empire is governed through other men,
// and every one of them could be emperor." Only in an era that names them (ERA.governors): 527.
//
// A realm of D.gov.from provinces or more may put land under a named man. It weighs D.gov.share of
// its cost on the ruler's authority; the man keeps part of its dues and of its levy, and mans its
// walls with them. His standing with the ruler falls with his talent, his years in the post, his
// conquests and the wealth he holds, and rises with pay. Under D.gov.riseBelow he may rise, in one
// of two ways (the author: "Yes for both"): a man whose land is mostly the ruler's own people wants
// the throne; a man whose land is mostly another people breaks away with it.
//
// One rule for the player and every rival: the acts are a plan field (`gov`, a list), carried out in
// court(); rivals choose them by policy (policy.js governPlan).
//   name     { act, who, land }   a man of this year's three (menFor) over land not yet governed
//   give     { act, id, land }    more land to a governor who has room
//   replace  { act, id, who }     another man in his place; a restless one may refuse, and rise
//   honour   { act, id }          gold for his standing

import { ERA } from '../data/era.js';
import { D } from '../data/tuning.js';
import { namesFor } from '../data/names.js';
import { streamFor } from './rng.js';
import { cost, margin } from './authority.js';
import { ADJ } from './geo.js';
import { lawOf } from './laws.js';
import { manpower, newRealm } from './realm.js';
import { declare } from './war.js';
import { addAuth, alive, annual, bump, clamp, crisis, ended, index, isWinter, news, note, personName, provsOf, setOwner } from './world.js';

export const govOn = (s) => !!ERA.governors && !s.opts.noGovernors;
export const govsOf = (s, r) => (govOn(s) ? r.gov || [] : []);
/** The provinces a governor holds now: what he was given and the realm still owns. */
export const landOf = (s, r, g) => g.land.filter((pid) => s.prov[pid].owner === r.id && pid !== r.capital);
/** The governor of province `pid` for the realm that owns it, or null. */
export function governorOf(s, pid) {
  if (!govOn(s)) return null;
  const ix = index(s);
  if (!ix.gov) { ix.gov = {}; for (const r of alive(s)) for (const g of r.gov || []) for (const p of landOf(s, r, g)) ix.gov[p] = g; }
  return ix.gov[pid] || null;
}
/** What a governed province's dues and levy bring the ruler, as a share. */
export const duesOf = (s, pid) => { const g = governorOf(s, pid); return g ? 1 - clamp(D.gov.keep - D.gov.keepStw * (g.stw - 5), 0.1, 0.6) : 1; };
export const levyShare = (s, pid) => (governorOf(s, pid) ? 1 - D.gov.keepLevy : 1);
/** How much stronger his walls are manned, by his skill in war. */
export const guardOf = (s, pid) => { const g = governorOf(s, pid); return g ? 1 + D.gov.guard * g.mar / 10 : 1; };

/** The three men who could be sent this year: an able one, a steady one and a safe one, and with
 *  them any famous man of the age not yet used (ERA.governors.men). The same list for the screen,
 *  the bot and the rule. */
export function menFor(s, r) {
  const y = Math.floor(s.t / 2), rng = streamFor(s.seed, y, 'men:' + r.id), G = D.gov;
  // A famous man serves once; any other name is free again once its bearer is gone.
  const used = new Set([...(r.govUsed || []), ...(r.gov || []).map((x) => x.name)]);
  const names = rng.shuffle([...new Set(namesFor(r.culture, r.faith).m)]).filter((n) => !used.has(n));
  const out = G.men.map(([mar0, mar1, stand], i) => ({ name: names[i % names.length], age: rng.range(28, 50), mar: rng.range(mar0, mar1), stw: rng.range(3, 8), dip: rng.range(3, 8), stand }));
  for (const m of ERA.governors.men || []) if (m.realm === r.id && y >= m.from && y < m.to && !used.has(m.name)) out.push({ name: m.name, age: m.age + y, mar: m.mar, stw: m.stw, dip: m.dip, stand: m.stand, famous: true });
  return out;
}
const named = (s, r, m, land) => ({ id: `g${s.next++}`, name: m.name, age: m.age, mar: m.mar, stw: m.stw, dip: m.dip, stand: m.stand, since: s.t, land: [...land], fame: 0, ...(m.deputy ? { deputy: true } : {}) });

/** The governors an era starts with (ERA.governors.posts). */
export function startGovernors(s) {
  if (!govOn(s)) return;
  for (const g of ERA.governors.posts || []) { const r = s.realms[g.realm]; if (r) { (r.gov ||= []).push(named(s, r, g, g.land)); (r.govUsed ||= []).push(g.name); } }
  bump(s);
}

/** Why an act cannot be done, in words, or null. */
export function govBar(s, r, a) {
  const G = D.gov, all = govsOf(s, r);
  if (!govOn(s)) return 'no governors in this age';
  const g = a.id ? all.find((x) => x.id === a.id) : null;
  if (a.act !== 'name' && !g) return 'he no longer governs';
  const free = (pid) => s.prov[pid]?.owner === r.id && pid !== r.capital && !governorOf(s, pid);
  if (a.act === 'name' && lawOf(r) === 'part') return 'your sons divide the realm: there is no one to govern for';
  if (a.act === 'name') {
    if (!all.length && provsOf(s, r.id).length < G.from) return `only a realm of ${G.from} provinces or more needs governors`;
    if (!a.land?.length || a.land.length < G.least || a.land.length > G.most) return `he governs from ${G.least} to ${G.most} provinces`;
    if (!a.land.every(free)) return 'some of that land is not free to give';
  }
  if (a.act === 'give' && (!a.land?.length || !a.land.every(free) || landOf(s, r, g).length + a.land.length > G.most)) return `he can hold ${G.most} provinces at most`;
  if ((a.act === 'name' || a.act === 'replace') && !menFor(s, r)[a.who]) return 'that man is not to be had';
  if (a.act === 'honour' && r.gold < honourPrice(s, r, g)) return `it costs ${honourPrice(s, r, g)} gold`;
  if (a.act === 'honour' && (g.honoured ?? -99) > s.t - 2) return 'he was honoured this year';
  return null;
}
/** An honour costs by the wealth he holds, and each one to the same man is worth less. */
export const honourPrice = (s, r, g) => Math.round(D.gov.honour * landOf(s, r, g).reduce((a, p) => a + s.prov[p].dev, 0));
export const honourWorth = (g) => D.gov.honourUp * D.gov.honourLess ** (g.honours || 0);
/** The chance a man told to leave his post refuses, and rises instead. */
export const refuseChance = (g) => clamp((D.gov.restless - g.stand) / D.gov.riseScale, 0, 0.8);

export function governAct(s, r, a) {
  const why = govBar(s, r, a);
  if (why) { note(s, r, 'refused', { what: 'gov', why }); return; }
  const g = a.id ? r.gov.find((x) => x.id === a.id) : null, m = Number.isInteger(a.who) ? menFor(s, r)[a.who] : null;
  if (a.act === 'honour') { r.gold -= honourPrice(s, r, g); g.stand = Math.min(100, g.stand + honourWorth(g)); g.honoured = s.t; g.honours = (g.honours || 0) + 1; note(s, r, 'governor honoured', { name: g.name }); return; }
  if (a.act === 'give') { g.land = [...landOf(s, r, g), ...a.land]; bump(s); return; }
  if (a.act === 'replace') {
    if (streamFor(s.seed, s.t, 'recall:' + g.id).chance(refuseChance(g))) return rise(s, r, g, 'recall');
    r.gov = r.gov.filter((x) => x !== g);
  }
  const land = a.act === 'replace' ? landOf(s, r, g) : a.land;
  if (!land.length) { bump(s); return; }
  (r.gov ||= []).push(named(s, r, m, land)); if (m.famous) (r.govUsed ||= []).push(m.name); bump(s);
  note(s, r, 'governor named', { name: m.name, n: land.length });
}

/** Where a governor's standing is heading: every part of it, so a screen can show its working. */
export function standParts(s, r, g) {
  const G = D.gov, land = landOf(s, r, g), dev = (l) => l.reduce((a, p) => a + s.prov[p].dev, 0);
  const all = Math.max(1, dev(provsOf(s, r.id)));
  return [['the throne\'s authority', G.margin * clamp(margin(s, r), -40, 40)], ['his talent for war', -G.able * (g.mar - 5)], ['his years in the post', -Math.min(G.yearsMax, (s.t - g.since) / 2)],
    ['his conquests', -G.fame * g.fame], ['the wealth he holds', -G.wealth * Math.max(0, dev(land) / all - G.wealthFrom)], ['the taxes', r.tax === 'high' ? -G.tax : r.tax === 'low' ? G.tax / 2 : 0], ['a child on the throne', r.regent ? -G.child : 0]];
}
/** What he wants if he rises: the throne, or his land (the author, 2027-01-02: both kinds). */
export function aimOf(s, r, g) {
  const land = landOf(s, r, g), dev = (l) => l.reduce((a, p) => a + s.prov[p].dev, 0);
  return dev(land.filter((p) => s.prov[p].culture === r.culture)) * 2 >= dev(land) ? 'throne' : 'land';
}
function rise(s, r, g, cause) {
  if (s.opts.noGovRise) return;   // a measurement: governors who never rise
  const pids = landOf(s, r, g).filter((p) => !s.prov[p].occ), aim = aimOf(s, r, g);
  r.gov = r.gov.filter((x) => x !== g); bump(s);
  if (!pids.length) return;
  const before = Math.max(0.1, manpower(s, r.id)), rng = streamFor(s.seed, s.t, 'rise:' + g.id);
  const nr = newRealm(s, pids, rng, 'governor');
  if (aim === 'throne') { nr.culture = r.culture; nr.faith = r.faith; }
  Object.assign(nr.ruler, { age: g.age, mar: g.mar, stw: g.stw, dip: g.dip, name: g.name, sex: 'm' });
  // The men who go with him: his land's share of the army in the field, and those he kept.
  const own = manpower(s, nr.id), gone = r.men * Math.min(0.5, own / before);
  r.men -= gone; nr.men = gone + D.gov.keepLevy * own;
  addAuth(r, -D.gov.riseAuth);
  (s.stats.govRose ||= []).push([s.t, r.id, aim, pids.length, cause]);
  crisis(s, r, 'governor rose');
  note(s, r, 'governor rose', { name: g.name, who: nr.id, aim, n: pids.length });
  if (aim === 'throne') { nr.auth = D.gov.riseWith; const w = declare(s, nr, r); if (w) { w.claim = true; (s.claims ||= []).push({ by: nr.id, on: r.id, t: s.t, name: g.name }); } }
}
/** A claimant who takes the capital takes the throne; one whose own seat falls is finished. */
function claims(s) {
  if (!s.claims?.length) return;
  s.claims = s.claims.filter((c) => {
    const by = s.realms[c.by], on = s.realms[c.on];
    if (!by?.alive || !on?.alive) return false;
    const cap = s.prov[on.capital], seat = s.prov[by.capital];
    if (seat.occ === on.id || seat.owner === on.id) { fold(s, by, on); addAuth(on, D.gov.crushAuth); note(s, on, 'claimant beaten', { name: c.name }); (s.stats.govEnd ||= []).push('beaten'); return false; }
    if (cap.occ === by.id || cap.owner === by.id) {
      (s.stats.govEnd ||= []).push('throne'); news(s, 'throne taken', { who: on.id, name: c.name });
      if (on.id === s.player) { s.ended = { why: 'usurped', t: s.t }; return false; }
      s.houses[on.house].end ??= s.t;
      on.house = 'r' + s.next++; s.houses[on.house] = { id: on.house, start: 0, sum: 0, end: null };
      on.ruler = by.ruler; on.kin = by.kin; on.ties = {}; on.regent = null; on.crowned = s.t; on.auth = D.gov.newThrone;
      cap.occ = null; cap.siege = 0; fold(s, by, on); return false;
    }
    return s.wars.some((w) => (w.a.includes(by.id) && w.d.includes(on.id)) || (w.d.includes(by.id) && w.a.includes(on.id)));
  });
  if (!s.claims.length) delete s.claims;
}
/** All of a claimant's land and men pass to the throne, and his realm is gone. */
function fold(s, by, on) {
  for (const pid of [...provsOf(s, by.id)]) { setOwner(s, pid, on.id); s.prov[pid].occ = null; s.prov[pid].siege = 0; }
  on.men += 0.5 * by.men; by.alive = false; bump(s); ended(s, 'claimant');
  for (const w of s.wars) { w.a = w.a.filter((x) => x !== by.id); w.d = w.d.filter((x) => x !== by.id); }
  for (const p of Object.values(s.prov)) if (p.occ === by.id) { p.occ = null; p.siege = 0; }
  s.houses[by.house].end ??= s.t;
}

/** Every half-year: claims settled, governors age and die; each winter their standing moves. */
export function governTurn(s) {
  if (!govOn(s)) return;
  claims(s);
  const G = D.gov;
  for (const r of alive(s)) {
    if (!r.gov?.length) continue;
    const rng = streamFor(s.seed, s.t, 'gov:' + r.id);
    for (const g of [...r.gov]) {
      g.age += 0.5;
      const land = landOf(s, r, g);
      if (land.length !== g.land.length) { g.land = land; bump(s); }
      if (!land.length) { r.gov = r.gov.filter((x) => x !== g); bump(s); continue; }
      if (rng.chance(annual(g.age) / 2)) {
        // His deputy holds the post until the ruler sends a man: dull, and no danger yet.
        note(s, r, 'governor died', { name: g.name });
        r.gov[r.gov.indexOf(g)] = named(s, r, { name: personName(s, 'deputy:' + g.id, r.culture, r.faith), age: rng.range(30, 50), mar: G.deputy, stw: 4, dip: 4, stand: 60, deputy: true }, land);
        bump(s); continue;
      }
      if (!isWinter(s)) continue;
      const warned = g.stand < G.restless;   // as the year began: what the ruler could have seen
      if (r.crowned === s.t) g.stand -= G.newReign;
      const T = G.base + standParts(s, r, g).reduce((a, [, x]) => a + x, 0);
      g.stand = clamp(g.stand + G.drift * (T - g.stand) + (rng.next() - 0.5) * 2 * G.noise, 0, 100);
      // His conquests: land won this year in his province or beside it.
      g.fame = g.fame * G.fameFade + provsOf(s, r.id).filter((p) => s.t - s.prov[p].held <= 2 && (land.includes(p) || ADJ[p].some((q) => land.includes(q)))).length;
      if (warned && g.stand < G.riseBelow && rng.chance((G.riseBelow - g.stand) / G.riseScale)) rise(s, r, g, 'standing');
    }
  }
}
/** The load a realm would carry with `extra` land governed too (for a planner). */
export function loadWith(s, r, extra) {
  const gone = new Set(extra); let L = 0, n = 0;
  for (const pid of provsOf(s, r.id)) { const f = gone.has(pid) || governorOf(s, pid) ? D.gov.share : 1; L += f * cost(s, r, pid); n += f; }
  return Math.max(0, L * (1 + n / D.sizeScale));
}
