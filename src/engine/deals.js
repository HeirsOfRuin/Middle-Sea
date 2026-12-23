// Deals between houses (docs/FRAME-envoys.md §3, approved 2026-12-05: "deals without dice"). A
// deal is a list of items, each given by one side to the other, and it is read before it is
// sent: what each item is worth to the house asked, in gold, and what the house thinks of the
// one asking. A house takes a deal when what it gets, less what it gives, plus what it thinks of
// the other (D.deal.attGold a point), less what each pact asks of it (the pact's need, as
// pacts.js) is at least nothing. No dice: what the reckoning says happens. One rule for the
// player and every rival: a deal is a plan field (`deal`), weighed on the half-year as the
// planner saw it (turn.js court) and carried out in court; a rival asked answers by the
// reckoning, the player on a card.
//
// Items (`from` is the giver; a pact and a marriage serve both sides):
//   gold     {kind, from, gold}               gold now, up to the treasury
//   tribute  {kind, from, gold, years}        gold a year for D.deal.tributeYears years
//   land     {kind, from, pid}                a province of the giver's on the other's border
//   marry    {kind, from, i}                  a child of the giver's house wed into the other
//   pact     {kind, pact: 'nap'|'alliance'}   a pact of peace or an alliance
//   bound    {kind, from}                     the giver bends the knee (only the weaker side)
// Two items of the frame wait: a trade charter and joining a war (FRAME-envoys, step 3 as built).

import { D } from '../data/tuning.js';
import { ADJ } from './geo.js';
import { actBar, matchMade } from './family.js';
import { attitude, cannotPact, needOf, seal } from './pacts.js';
import { power, transfer } from './realm.js';
import { addAuth, addCard, bindTo, boundTo, inReach, note, provsOf } from './world.js';

export const ITEMS = ['gold', 'tribute', 'land', 'marry', 'pact', 'bound'];
const atWar = (s, a, b) => s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));
const other = (r, x, id) => (id === r.id ? x : r);

/** Why r and x cannot deal at all now, or null; `asking` adds the wait between offers. */
export function dealBar(s, r, x, asking = true) {
  if (s.opts.noDeals) return 'there are no deals in this world';
  if (!x || !x.alive || !r.alive || x.id === r.id) return 'there is no such house';
  if (atWar(s, r.id, x.id)) return 'you are at war: peace is made by its own talks';
  if (!inReach(s, r, x, 'envoy')) return 'they are beyond your reach';
  if (asking && (r.dealt?.[x.id] ?? -99) > s.t - D.deal.cooldown) return 'you dealt with them lately; ask again in a few years';
  return null;
}

/** Why item `it` cannot be in a deal between r and x now, or null. */
export function itemBar(s, r, x, it) {
  const g = it.from === r.id ? r : it.from === x.id ? x : null, h = g && other(r, x, g.id);
  if (it.kind !== 'pact' && !g) return 'no such side';
  if (it.kind === 'gold') return !(it.gold > 0) ? 'no gold' : g.gold < it.gold ? `${g.id === r.id ? 'you have' : 'they have'} only ${Math.floor(g.gold)} gold` : null;
  if (it.kind === 'tribute') return !(it.gold > 0) ? 'no gold' : D.deal.tributeYears.includes(it.years) ? null : 'no such term';
  if (it.kind === 'land') {
    const p = s.prov[it.pid];
    if (!p || p.owner !== g.id) return 'it is not theirs to give';
    if (it.pid === g.capital) return 'a capital is never given';
    if (g.pope) return 'the Church\'s land is never given';
    if (p.occ || p.siege > 0) return 'it is occupied or besieged';
    if (!ADJ[it.pid].some((q) => s.prov[q]?.owner === h.id)) return 'it does not border the other house';
    return null;
  }
  if (it.kind === 'marry') return actBar(s, g, it.i, 'marry', h.id);
  if (it.kind === 'pact') { const why = cannotPact(s, r, x, it.pact); return why?.startsWith('you asked them lately') ? null : why; }
  if (it.kind === 'bound') {
    if (g.id === s.player) return 'your house bends the knee to no one by a deal';
    if (g.pope) return 'the pope bends the knee to no one';
    if (g.over || boundTo(s, g.id).length) return 'they are bound to another, or hold vassals of their own';
    if (!inReach(s, h, g, 'bind')) return `a house is bound only within ${D.reach.bind} days' road of its lord's own land`;
    if (provsOf(s, g.id).length > D.deal.bindMaxProvs) return `only a house of ${D.deal.bindMaxProvs} provinces or fewer`;
    if (power(s, h) < D.deal.bindRatio * power(s, g)) return `only to a house ${D.deal.bindRatio} times its strength`;
    return null;
  }
  return 'no such item';
}

/** What item `it` is worth, in gold, to realm `to` (one of the two sides). */
export function worth(s, r, x, it, to) {
  const Dd = D.deal, gives = it.from === to.id, giver = it.from === r.id ? r : x, taker = other(r, x, giver.id);
  if (it.kind === 'gold') return gives ? -it.gold : it.gold;
  if (it.kind === 'tribute') return gives ? -it.gold * it.years : Math.round(it.gold * it.years * Dd.tributeTrust);
  if (it.kind === 'land') { const v = Dd.landYears * 2 * s.prov[it.pid].dev; return gives ? -Math.round(v * Dd.landPride + Dd.landFloor) : v; }
  if (it.kind === 'marry') { const k = giver.ruler.kids[it.i]; return Dd.tie - (gives && k?.sex === 'f' ? Dd.daughter : 0); }
  if (it.kind === 'pact') return 0;   // a pact is weighed by what each thinks of the other (appraise)
  if (it.kind === 'bound') { const n = provsOf(s, giver.id).length; return gives ? -Dd.bindCost * n : Dd.bindGain * n; }
  return 0;
}

/** The reckoning of a deal r offers x, as x makes it: each item's worth to x, what x thinks of
 *  r, what each pact asks, the balance, and whether x takes it. `short` is the gold that would
 *  make it, when it falls short. One function for court, the policy, the cards and the screen. */
export function appraise(s, r, x, deal, asking = true) {
  const items = (deal?.items || []).filter(Boolean);
  const bar = dealBar(s, r, x, asking) || (items.length ? null : 'the deal is empty')
    || items.map((it) => itemBar(s, r, x, it)).find(Boolean) || null;
  if (bar) return { ok: false, bar, lines: [], balance: 0, short: 0 };
  const lines = items.map((it) => ({ it, worth: worth(s, r, x, it, x) }));
  const att = attitude(s, x, r).score;
  const asks = items.filter((it) => it.kind === 'pact').reduce((a, it) => a + needOf(s, r, x, it.pact), 0);
  const balance = Math.round(lines.reduce((a, l) => a + l.worth, 0) + D.deal.attGold * (att - asks));
  return { ok: balance >= 0, bar: null, lines, att, asks: D.deal.attGold * asks, balance, short: balance >= 0 ? 0 : -balance };
}

/** r offers x a deal (d.deal). Weighed as the planner saw the half-year (`seen`, turn.js), so
 *  the sheet's word holds; an item no longer possible when it is carried out spoils the deal. */
export function offerDeal(s, r, deal, seen) {
  const x = s.realms[deal?.with];
  const why = dealBar(s, r, x);
  if (why) return note(s, r, 'refused', { what: 'deal', at: x?.id, why });
  (r.dealt ||= {})[x.id] = s.t;
  if (x.id === s.player) return addCard(s, { kind: 'deal', from: r.id, items: deal.items });
  const v = seen ?? appraise(s, r, x, deal);
  if (!v.ok) return note(s, r, 'deal declined', { who: x.id, short: v.short, why: v.bar });
  carry(s, r, x, deal.items);
}
/** The player's answer to a deal offered on a card. */
export function resolveDeal(s, me, c, ans) {
  const x = s.realms[c.from];
  if (!x?.alive) return;
  if (ans !== 'accept') return note(s, me, 'deal refused', { who: x.id });
  carry(s, x, me, c.items);
}

/** Carry out every item, or none if any is no longer possible. */
export function carry(s, r, x, items) {
  const why = dealBar(s, r, x, false) || items.map((it) => itemBar(s, r, x, it)).find(Boolean);
  if (why) return note(s, r, 'deal spoiled', { who: x.id, why });
  for (const it of items) {
    const g = it.from === r.id ? r : x, h = other(r, x, g.id);
    if (it.kind === 'gold') { g.gold -= it.gold; h.gold += it.gold; }
    else if (it.kind === 'tribute') (s.tributes ||= []).push({ from: g.id, to: h.id, gold: it.gold, until: s.t + 2 * it.years });
    else if (it.kind === 'land') transfer(s, it.pid, h.id);
    else if (it.kind === 'marry') matchMade(s, g, h, it.i);
    else if (it.kind === 'pact') seal(s, r, x, it.pact);
    else if (it.kind === 'bound') { bindTo(s, g, h.id, D.deal.bindLoy); addAuth(h, D.deal.bindAuth); if (h.id === s.player) s.stats.bound++; }
  }
  note(s, r, 'deal', { who: x.id, items }); note(s, x, 'deal', { who: r.id, items });
}

/** Each summer, after the dues come in, tribute is paid, so the winter is planned with it gone.
 *  A house that cannot pay ends it and loses authority. It is not marked as a pact-breaker:
 *  that cost the author every house's regard for twenty years over 10 gold (Castile, 1123). */
export function payTributes(s) {
  if (!s.tributes?.length) return;
  for (const t of s.tributes) {
    const g = s.realms[t.from], h = s.realms[t.to];
    if (!g?.alive || !h?.alive || t.until <= s.t) { t.until = s.t; continue; }
    if (g.gold >= t.gold) { g.gold -= t.gold; h.gold += t.gold; continue; }
    t.until = s.t; addAuth(g, -D.deal.defaultAuth);
    note(s, g, 'tribute failed', { who: h.id }); note(s, h, 'tribute failed', { who: g.id, them: true });
  }
  s.tributes = s.tributes.filter((t) => t.until > s.t);
}
/** Tribute a realm pays and receives each year now. */
export const tributesOf = (s, id) => (s.tributes || []).filter((t) => t.until > s.t && (t.from === id || t.to === id));
