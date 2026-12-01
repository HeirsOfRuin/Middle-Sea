// Declaring war, the summer engagement, sieges and peace: one resolver for player, rivals and bots.
// Moved from the kill-gate model (prototypes/killgate/model.js, round 4) without a
// change of behaviour: test/golden.test.js holds every later change to a known set of end states.

import { FAMILY, HOLY } from '../data/era1100.js';
import { D } from '../data/tuning.js';
import { canBind } from './diplomacy.js';
import { ADJ, hops } from './geo.js';
import { holySpoils } from './holywar.js';
import { power, transfer } from './realm.js';
import { marshalMar } from './council.js';
import { streamFor } from './rng.js';
import { addAuth, addCard, adult, alive, bindTo, boundTo, crisis, neighbours, news, note, provsOf, tied } from './world.js';


/** May r go to war with x? */
export function canAttack(s, r, x) {
  if (!x || !x.alive || x.id === r.id) return false;
  if (r.over === x.id || x.over === r.id) return false;
  if (r.over && x.over === r.over) return false;
  if ((s.truce[[r.id, x.id].sort().join('|')] ?? -1) > s.t) return false;
  if (s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(x.id)) || (w.d.includes(r.id) && w.a.includes(x.id)))) return false;
  return true;
}
/** What a war on x is worth to r: x's land along r's border (its wealth, more for a holy city
 *  of r's faith or a province r's objectives aim at), scaled by how much stronger r is (to
 *  three times) and a fifth more against another faith. Rivals choose their war by it
 *  (policy.js), and the warning of a neighbour massing on the border names only a realm whose
 *  best prize is the player (matters.js). `aim`: { pids, realms } from the objectives, or none. */
export function prize(s, r, x, aim) {
  const ratio = power(s, r) / Math.max(1, power(s, x));
  let v = 0;
  for (const p of provsOf(s, x.id)) if (ADJ[p].some((q) => s.prov[q].owner === r.id)) v += s.prov[p].dev + (HOLY[p]?.includes(r.faith) ? 3 : 0) + (aim?.pids.has(p) ? D.objAim : 0);
  if (aim?.realms.has(x.id)) v += D.objAim;
  return v * (Math.min(ratio, 3) * (FAMILY[x.faith] !== FAMILY[r.faith] ? 1.2 : 1));
}
export function declare(s, r, x, holy = false) {
  if (!canAttack(s, r, x)) return null;
  if (s.wars.some((w) => w.a[0] === r.id)) return null;            // one offensive war at a time
  if (!holy && (r.rest ?? -1) > s.t) return null;                   // the realm is still worn from its last war
  const w = { a: [r.id], d: [x.id], t0: s.t, score: { a: 0, d: 0 }, sanctioned: holy, quiet: 0 };
  // The defender's friends: its overlord, its bound realms, and tied houses near enough to care.
  const rng = streamFor(s.seed, s.t, 'allies:' + x.id);
  const friends = [];
  if (x.over && s.realms[x.over]?.alive && x.over !== r.id) friends.push(s.realms[x.over]);
  for (const b of boundTo(s, x.id)) if (b.id !== r.id && b.loy >= D.boundDefend && rng.chance(b.loy / 100)) friends.push(b);
  for (const [id, u] of Object.entries(x.ties)) {
    const f = s.realms[id];
    if (u > 0 && f?.alive && f.id !== r.id && !tied(f, r) && hops(f.capital, x.capital) <= 4 && rng.chance(0.5)) friends.push(f);
  }
  // A realm that has grown fast frightens its neighbours: they may stand with its victim.
  if (!s.opts.noCoalition) for (const n of neighbours(s, r)) {
    if (n.id === x.id || n.over === r.id || tied(n, r) || s.wars.some((v) => v.a.includes(n.id) || v.d.includes(n.id))) continue;
    if (rng.chance(Math.min(D.fearMax, D.fear * (r.infamy || 0)))) { friends.push(n); if (r.id === s.player) s.stats.coalitions = (s.stats.coalitions || 0) + 1; }
  }
  for (const f of friends) if (!w.d.includes(f.id) && canAttack(s, f, r)) {
    // A call to the player is a card: the player chooses, as the summer begins (cards.js).
    if (f.id === s.player) { if (!(s.cards || []).some((c) => c.kind === 'ally' && c.war === warKey(w))) addCard(s, { kind: 'ally', war: warKey(w), asks: x.id, foe: r.id, liege: x.over === f.id }); continue; }
    w.d.push(f.id);
  }
  // The attacker's bound realms follow it.
  for (const b of boundTo(s, r.id)) if (!w.d.includes(b.id) && b.id !== x.id && b.loy >= D.boundAttack && rng.chance(b.loy / 100)) {
    // A lord's liege summons him: the player's card (cards.js), answered as the summer begins.
    if (b.id === s.player) { addCard(s, { kind: 'summons', war: warKey(w), liege: r.id, foe: x.id }); continue; }
    w.a.push(b.id);
  }
  s.wars.push(w);
  // A claim pressed by the chancellor (council.js) makes the war just: it costs no authority.
  if (!holy && !(r.claims?.[x.id] > s.t)) addAuth(r, D.warDeclare);
  if (r.id === s.player) s.stats.wars++;
  if (x.id === s.player || w.d.includes(s.player)) {
    if (power(s, r) >= power(s, s.realms[s.player])) crisis(s, s.realms[s.player], 'attacked by a stronger realm');
  }
  note(s, r, 'war', { on: x.id }); note(s, x, 'attacked', { by: r.id });
  return w;
}

/** The battle plans (FRAME-battle, approved): in a battle, a pitched battle catches a siege
 *  in its lines and a raid strung out, and breaks on a side holding strong ground. Without a
 *  battle, a siege digs in against a side that holds, a raid plunders one that holds, and a
 *  siege's town falls while the raiders ride (a raid against a siege takes half). */
export const BEATS = { pitched: ['siege', 'raid'], hold: ['pitched'], raid: [], siege: [] };
export const PLANS = Object.keys(BEATS);
const COUNTER = { pitched: 'hold', siege: 'pitched', raid: 'pitched', hold: 'raid' };
/** A side's plan this summer: its leader's order, else its policy's choice. A defender's
 *  "siege" is to sit behind its walls: it is read as holding. */
export function planOf(s, w, r, role, policies) {
  const o = w.orders?.[r.id];
  // With no order (a war begun this winter, or a player who gave none) the general fights a
  // pitched battle; a rival's policy chooses for it.
  // A player who gave no order keeps the army in winter quarters in winter.
  let p = o?.plan || (o?.stance === 'hold' ? 'hold' : null) || (r.id !== s.player && policies(r).plan ? policies(r).plan(s, r, w, role) : s.t % 2 === 0 ? 'hold' : 'pitched');
  if (!BEATS[p]) p = 'pitched';
  // A plan leaked by a traitor on the other side's council (council.js): this side knows it and
  // takes the plan that beats it.
  const opp = s.realms[w.a[0] === r.id ? w.d[0] : w.a[0]];
  if (opp && w.leaked?.[opp.id] > s.t) p = COUNTER[w.orders?.[opp.id]?.plan || 'pitched'];
  return role === 'def' && p === 'siege' ? 'hold' : p;
}
/** Who leads: the ruler in person (his martial, and his life at risk) or a captain. */
export const leadsInPerson = (w, r) => (w.orders?.[r.id]?.lead || (r.tasks?.marshal?.id === 'lead' && r.council?.marshal ? 'captain' : 'ruler')) === 'ruler';
/** The general's martial: the ruler's in person, else the marshal's (council.js), else a captain's. */
export const generalOf = (w, r) => (leadsInPerson(w, r) ? r.ruler.mar : marshalMar(r));
export const plansFor = (myAdv, planA, planD) => (myAdv ? { mine: planA, theirs: planD } : { mine: planD, theirs: planA });
/** Where a side can strike this summer, in the order its general would choose by himself:
 *  its own land the foe holds, a holy war's goal, then the foe's land along its border,
 *  softest first. */
export function targets(s, w, side) {
  const me = s.realms[w[side][0]], foe = s.realms[w[side === 'a' ? 'd' : 'a'][0]];
  if (!me || !foe) return [];
  const mine = (pid) => s.prov[pid].owner === me.id || s.prov[pid].occ === me.id;
  const back = provsOf(s, me.id).filter((pid) => s.prov[pid].occ === foe.id);
  const goal = w.holy && side === 'a' && s.prov[w.target]?.owner === foe.id && s.prov[w.target].occ !== me.id ? [w.target] : [];
  const cands = provsOf(s, foe.id).filter((pid) => s.prov[pid].occ !== me.id && (ADJ[pid].some(mine) || (w.holy && side === 'a' && (pid === w.target || ADJ[pid].includes(w.target)))));
  cands.sort((x, y) => (s.prov[x].walls * D.siegeWalls + s.prov[x].dev) - (s.prov[y].walls * D.siegeWalls + s.prov[y].dev) || (x < y ? -1 : 1));
  return [...new Set([...back, ...goal, ...cands])];
}
/** The side's target: its leader's order if it can still be struck, else the general's choice. */
export function pickTarget(s, w, side) {
  const list = targets(s, w, side);
  const aim = w.orders?.[w[side][0]]?.target;
  return aim && list.includes(aim) ? aim : list[0] ?? null;
}
/** How much of its army a realm sends to a war: the rule's share, scaled by its order. */
export function commitOf(w, id, base) {
  const k = w.orders?.[id]?.commit;
  return k ? Math.min(Math.max(base, D.commitMax), base * D.commitBy[k]) : base;
}
/** The key a war is known by in the player's orders: when it began and who leads each side. */
export const warKey = (w) => w.t0 + ':' + w.a[0] + ':' + w.d[0];
export function occupiedValue(s, w, side) {
  const me = s.realms[w[side][0]], foe = s.realms[w[side === 'a' ? 'd' : 'a'][0]];
  if (!me || !foe) return 0;
  const theirs = provsOf(s, foe.id);
  const tot = theirs.reduce((a, p) => a + s.prov[p].dev, 0) || 1;
  // Land held by any realm of the side counts (armies on the map: an ally's army takes towns too).
  return theirs.filter((p) => w[side].includes(s.prov[p].occ)).reduce((a, p) => a + s.prov[p].dev, 0) / tot;
}
export function peaceCheck(s, w, sue = false) {
  const len = s.t - w.t0;
  const live = w.a.length && w.d.length && s.realms[w.a[0]]?.alive && s.realms[w.d[0]]?.alive;
  const oa = live ? occupiedValue(s, w, 'a') : 0, od = live ? occupiedValue(s, w, 'd') : 0;
  const sa = oa + w.score.a, sd = od + w.score.d;
  const capFell = live && (w.a.includes(s.prov[s.realms[w.d[0]].capital].occ) || w.d.includes(s.prov[s.realms[w.a[0]].capital].occ));
  const done = sue || !live || len >= D.warMax || Math.max(sa, sd) - Math.min(sa, sd) >= D.warScore || capFell || ((w.idle ?? 0) >= D.whiteIdle && oa === 0 && od === 0);
  if (!done) return;
  s.wars.splice(s.wars.indexOf(w), 1);
  const mineIn = w.a.includes(s.player) ? 'a' : w.d.includes(s.player) ? 'd' : null;
  const told = (outcome, extra = {}) => { if (mineIn) note(s, s.realms[s.player], 'peace', { foe: w[mineIn === 'a' ? 'd' : 'a'][0], outcome, ...extra }); };
  // A holy war that ends without taking its target has failed, and its faith's zeal sours.
  const holyFailed = () => { if (w.holy && s.stats.holy[w.holyIdx]?.ok === null) { s.stats.holy[w.holyIdx].ok = false; news(s, 'holy war ended', { faith: w.holy, on: w.target, ok: false }); s.zeal[w.holy] = Math.max(0, s.zeal[w.holy] - D.zealFail); } };
  if (!live) { told('ended'); return holyFailed(); }
  const A = s.realms[w.a[0]], Dd = s.realms[w.d[0]];
  for (const pid of [...provsOf(s, A.id), ...provsOf(s, Dd.id)]) if (!s.prov[pid].occ) s.prov[pid].siege = 0;   // a peace ends every siege
  s.truce[[A.id, Dd.id].sort().join('|')] = s.t + D.truce;
  A.rest = s.t + D.rest; Dd.rest = s.t + D.rest;
  const winnerSide = oa > od ? 'a' : od > oa ? 'd' : (sa > sd + 0.15 ? 'a' : sd > sa + 0.15 ? 'd' : null);
  if (!winnerSide) {
    told('white');
    holyFailed();
    addAuth(A, D.warNothing);
    for (const p of Object.values(s.prov)) if (p.occ === A.id && p.owner === Dd.id || p.occ === Dd.id && p.owner === A.id) { p.occ = null; p.siege = 0; }
    return;
  }
  const W = winnerSide === 'a' ? A : Dd, L = winnerSide === 'a' ? Dd : A;
  told(w[winnerSide].includes(s.player) ? 'won' : 'lost', { winner: W.id });
  addAuth(W, D.warWon); addAuth(L, D.warLost);
  for (const id of w[winnerSide].slice(1)) if (s.realms[id]?.alive) addAuth(s.realms[id], 2);
  if (W.id === s.player) s.stats.warsWon++;
  if (L.id === s.player) { s.stats.warsLost++; crisis(s, L, 'war lost'); }
  // The winner's terms, by its policy: take what it holds, or bind the loser.
  const held = provsOf(s, L.id);
  const occ = held.filter((p) => s.prov[p].occ === W.id && (p !== L.capital || held.length <= D.takeMax));
  const crushing = Math.abs(sa - sd) >= D.crushing;
  const taken = [...occ].sort((x, y) => s.prov[y].dev - s.prov[x].dev || (x < y ? -1 : 1)).slice(0, crushing ? D.takeMax : 1);
  for (const p of occ) if (!taken.includes(p)) { s.prov[p].occ = null; s.prov[p].siege = 0; }
  for (const p of held) if (s.prov[p].occ === W.id && !occ.includes(p)) { s.prov[p].occ = null; s.prov[p].siege = 0; }
  // A holy war's outcome: zeal, Outremer, and the binding of the reluctant.
  if (w.holy) {
    const ok = W.id === A.id && taken.includes(w.target);
    if (s.stats.holy[w.holyIdx]) s.stats.holy[w.holyIdx].ok = ok;
    news(s, 'holy war ended', { faith: w.holy, on: w.target, ok });
    const other = w.holy === 'latin' ? 'sunni' : 'latin';
    if (ok) s.zeal[other] = Math.min(100, s.zeal[other] + D.zealWin); else s.zeal[w.holy] = Math.max(0, s.zeal[w.holy] - D.zealFail);
    if (ok) { for (const id of w.a) (s.holyWon ||= {})[id] = true; return holySpoils(s, w, A, Dd, taken); }
  }
  // The player's own terms are a card: the year stops for them (cards.js). The land the player
  // holds stays held until the terms are given, at the start of the next half-year.
  if (W.id === s.player) {
    for (const p of Object.values(s.prov)) if (p.occ === L.id && p.owner === W.id) { p.occ = null; p.siege = 0; }
    for (const p of occ) if (!taken.includes(p)) { s.prov[p].occ = W.id; }
    addCard(s, { kind: 'terms', foe: L.id, taken, occ: [...occ], max: crushing ? D.takeMax : 1,
      bind: !L.over && canBind(s, W, L), tribute: Math.round(Math.min(L.gold, D.tributePer * Math.max(1, taken.length))) });
    return;
  }
  settle(s, W, L, taken, s.termsOf(W, L, taken));
}
/** A won peace's terms carried out: bind the loser, take the land, or take tribute. */
export function settle(s, W, L, taken, terms) {
  taken = [...taken];
  for (const p of Object.values(s.prov)) if (p.occ === L.id && p.owner === W.id) { p.occ = null; p.siege = 0; }
  if (terms === 'tribute') {
    for (const pid of taken) { s.prov[pid].occ = null; s.prov[pid].siege = 0; }
    const g = Math.min(L.gold, D.tributePer * Math.max(1, taken.length));
    L.gold -= g; W.gold += g;
    note(s, W, 'tribute', { who: L.id, gold: Math.round(g) });
    return;
  }
  if (terms === 'bind' && L.id !== s.player && !L.over && canBind(s, W, L)) {
    for (const pid of taken) { s.prov[pid].occ = null; s.prov[pid].siege = 0; }
    bindTo(s, L, W.id, 40);
    for (const b of [...boundTo(s, L.id)]) bindTo(s, b, W.id);
    W.infamy = (W.infamy || 0) + D.infamyBind;
    if (W.id === s.player) s.stats.bound++;
    note(s, W, 'bound', { who: L.id });
    return;
  }
  // A liege rewards a lord who fought beside him (FRAME-newhouse A): with chance by favour, one
  // of the provinces taken is granted to the lord.
  const lord = s.realms[s.player];
  if (lord?.alive && lord.over === W.id && taken.length && W.id !== s.player && lordFought(s, lord, W)) {
    const rng = streamFor(s.seed, s.t, 'grant:' + W.id);
    if (rng.chance(D.grantChance * lord.loy / 100)) {
      const pid = [...taken].sort((a, b) => s.prov[a].dev - s.prov[b].dev || (a < b ? -1 : 1))[0];
      transfer(s, pid, lord.id); taken = taken.filter((p) => p !== pid);
      note(s, lord, 'granted', { at: pid, by: W.id });
    }
  }
  for (const pid of taken) {
    transfer(s, pid, W.id);
    W.infamy = (W.infamy || 0) + D.infamyAnnex;
    addAuth(W, D.annexAuth);
    if (W.id === s.player) s.stats.annexed++;
  }
  if (taken.length) note(s, W, 'annex', { n: taken.length, from: L.id });
}

/** The player's answer to the terms card. `annex` takes the provinces the engine chose (the
 *  richest), `annex:a,b` the ones named (from those held, up to the most allowed), `bind` binds
 *  the loser if it can be bound, `tribute` takes gold and gives the land back. */
export function resolveTerms(s, W, c, ans) {
  const L = s.realms[c.foe];
  const free = (pids) => { for (const p of pids) if (s.prov[p].occ === W.id && s.prov[p].owner === c.foe) { s.prov[p].occ = null; s.prov[p].siege = 0; } };
  if (!L?.alive) return free(c.occ);
  let terms = String(ans || 'annex'), taken = c.taken;
  if (terms.startsWith('annex:')) {
    const pick = terms.slice(6).split(',').filter((p) => c.occ.includes(p)).slice(0, c.max);
    if (pick.length) taken = pick;
    terms = 'annex';
  }
  taken = taken.filter((p) => s.prov[p].owner === L.id && s.prov[p].occ === W.id);
  free(c.occ.filter((p) => !taken.includes(p)));
  settle(s, W, L, taken, terms);
}
/** The player's answer to a friend's call to arms: join the war, or refuse at a cost. */
export function resolveAlly(s, r, c, ans) {
  const w = s.wars.find((v) => warKey(v) === c.war);
  const foe = s.realms[c.foe], asks = s.realms[c.asks];
  if (ans === 'join' && w && foe?.alive && !w.d.includes(r.id) && !w.a.includes(r.id) && canAttack(s, r, foe)) { w.d.push(r.id); note(s, r, 'joined', { asks: c.asks, foe: c.foe }); return; }
  if (ans === 'join') return note(s, r, 'refused', { what: 'join', why: 'that war has ended' });
  addAuth(r, -D.refuseAlly);
  if (asks?.alive && asks.over === r.id) asks.loy = Math.max(0, asks.loy - D.refuseLiegeLoy);
  else if (asks?.alive && tied(r, asks)) { delete r.ties[asks.id]; delete asks.ties[r.id]; }
  note(s, r, 'stood aside', { asks: c.asks, foe: c.foe });
}

/** Whether the player, a lord, fought beside the liege in the war just ended (recorded when the
 *  summons was answered). */
const lordFought = (s, lord, W) => (s.stats.foughtFor || []).includes(W.id);
/** The player's answer to the liege's summons: go to war beside him, or refuse at a cost. */
export function resolveSummons(s, r, c, ans) {
  const w = s.wars.find((v) => warKey(v) === c.war), foe = s.realms[c.foe];
  if (ans === 'join' && w && foe?.alive && !w.a.includes(r.id) && canAttack(s, r, foe)) {
    w.a.push(r.id); (s.stats.foughtFor ||= []).push(c.liege);
    note(s, r, 'answered summons', { liege: c.liege, foe: c.foe }); return;
  }
  if (ans === 'join') return note(s, r, 'refused', { what: 'join', why: 'that war has ended' });
  r.loy = Math.max(0, r.loy - D.refuseLiege); addAuth(r, -2);
  note(s, r, 'refused summons', { liege: c.liege, foe: c.foe });
}
