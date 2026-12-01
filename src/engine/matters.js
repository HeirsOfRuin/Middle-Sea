// The winter's matters (DESIGN §4): two or three things a realm must decide each winter,
// drawn from its state, never from a script. The author: "make sure the turns aren't just
// hitting a couple buttons then hitting next".
//
// One rule for every realm (game-building rule 7): every living realm draws its matters at the
// start of the winter; the player answers on the screen, every rival by its policy
// (policy.js decide.matter). A matter cannot be skipped: the last answer of each is what
// ignoring it costs, and it is taken when no other is given.
//
// Each answer carries its cost and its effect as numbers, so the screen shows them and never
// computes them. Whether each answer is best on some seeds is measured by sim/matters.js.

import { FAMILY } from '../data/era1100.js';
import { LINES } from '../data/matters.text.js';
import { D } from '../data/tuning.js';
import { margin } from './authority.js';
import { wed, nTies } from './diplomacy.js';
import { dismiss } from './council.js';
import { hops } from './geo.js';
import { canAttack, prize } from './war.js';
import { manpower, power, income } from './realm.js';
import { streamFor } from './rng.js';
import { addAuth, alive, boundTo, clamp, neighbours, note, provsOf, tied } from './world.js';

const M = () => D.matters;
export const KINDS = ['debt', 'unrest', 'threat', 'vassal', 'offer', 'merchants', 'order', 'raid', 'call', 'clergy', 'rumours'];
const atWar = (s, id) => s.wars.some((w) => w.a.includes(id) || w.d.includes(id));
const atWarWith = (s, a, b) => s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));
const truce = (s, a, b) => (s.truce[[a, b].sort().join('|')] ?? -1) > s.t;
const r1 = (x) => Math.round(x * 10) / 10;

/** Every realm's matters, into s.matters, as each turn begins. A matter waits in the tray until
 *  it is answered or its turn to be decided comes (m.wait turns after it arose: then its last
 *  answer is taken, answerMatters). New ones join those waiting, up to m.max, and a kind does
 *  not arise again within m.every turns of the last time it did (FRAME-turn E: matters stop
 *  being a gate). */
export function drawMatters(s) {
  const prev = s.matters || {}, m = M();
  s.matters = {};
  for (const r of alive(s)) {
    const waiting = prev[r.id] || [];
    const fresh = mattersOf(s, r, new Set(waiting.map((x) => x.kind))).slice(0, Math.max(0, m.max - waiting.length));
    for (const x of fresh) (r.mattersAt ||= {})[x.kind] = s.t;
    const list = [...waiting, ...fresh];
    if (list.length) s.matters[r.id] = list;
  }
  // The player's matters carry an authored line each, from a deck: none is shown twice in a
  // run, and a dry deck leaves the line out (Divine Mismanagement's deck rule).
  const rng = streamFor(s.seed, s.t, 'matter lines');
  s.spent ||= {};
  for (const m of s.matters[s.player] || []) {
    if (m.t !== s.t) continue;   // a waiting matter keeps the line it came with
    const used = s.spent.matters || [];
    const free = (LINES[m.kind] || []).map(([id]) => id).filter((id) => !used.includes(id));
    if (!free.length) continue;
    m.line = rng.pick(free);
    s.spent.matters = [...used, m.line];
  }
}

/** The matters that arise for one realm now, most pressing first, at most D.matters.max. `skip`:
 *  kinds already waiting in its tray. */
export function mattersOf(s, r, skip = new Set()) {
  const m = M(), rng = streamFor(s.seed, s.t, 'matters:' + r.id);
  // One roll for every kind, drawn in a fixed order, so whether one kind can arise never moves
  // another's chance.
  const roll = Object.fromEntries(KINDS.map((k) => [k, rng.next()]));
  // The chances were tuned a year apart; a matter can now arise in either half of it, so each
  // half-year's chance is the one that gives the same chance in a year (two tries).
  const ch = Object.fromEntries([['threat', m.threatChance], ['offer', m.offerChance], ['merchants', m.merchantChance], ['order', m.orderChance], ['raid', m.raidChance], ['call', m.callChance], ['clergy', m.clergyChance]]
    .map(([k, c]) => [k, 1 - Math.sqrt(1 - c)]));
  const may = (kind) => !skip.has(kind) && !((r.mattersAt?.[kind] ?? -99) > s.t - m.every);
  const out = [];
  const add = (kind, at, facts, answers) => { if (may(kind)) out.push({ key: `${s.t}:${kind}`, kind, at, facts, t: s.t, due: s.t + m.wait, answers: answers.map((a) => ({ ok: true, why: '', ...a })) }); };
  const gold = r.gold;
  const pay = (a, cost) => (gold >= cost ? a : { ...a, ok: false, why: `needs ${cost} gold` });
  const own = provsOf(s, r.id);

  // Rumours about a councillor whose loyalty has fallen under the line (council.js): the warning
  // before treachery. Once the rumour has run, the councillor may betray.
  const sly = ['chancellor', 'marshal', 'steward', 'chaplain'].map((k) => r.council?.[k]).find((p) => p && !p.heir && p.loy < D.council.treachery && !p.rumoured);
  if (sly && may('rumours')) {
    sly.rumoured = true;
    add('rumours', sly.seat, { loy: Math.round(sly.loy), name: sly.name || null, origin: sly.origin }, [
      { id: 'dismiss', auth: sly.origin === 'vassal' ? 0 : -D.council.dismissAuth, note: sly.origin === 'vassal' ? 'their house is offended' : '' },
      pay({ id: 'bribe', gold: -D.council.bribeGold, loy: D.council.bribeLoy }, D.council.bribeGold),
      { id: 'trust' },
    ]);
  }

  // Debt: the treasury is nearly empty and the year runs at a loss.
  const net = income(s, r) - D.upkeep * r.men - (r.loan && r.loan.until > s.t ? r.loan.pay : 0);
  if (gold < m.debtGold && net < 0) add('debt', null, { gold: Math.floor(gold), net: r1(net) }, [
    r.loan && r.loan.until > s.t ? { id: 'borrow', ok: false, why: 'a loan is already being repaid' } : { id: 'borrow', gold: m.borrowGold, pay: m.borrowPay, turns: m.borrowTurns },
    { id: 'plate', gold: m.plateGold, auth: -m.plateAuth },
    { id: 'disband', men: -Math.round(m.disband * 100) },
  ]);

  // A restless province: the least loyal, if it is below the line.
  const restless = own.filter((p) => p !== r.capital && !s.prov[p].occ && s.prov[p].loy < m.unrestLoy).sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1))[0];
  if (restless) add('unrest', restless, { loy: Math.round(s.prov[restless].loy) }, [
    pay({ id: 'garrison', gold: -m.garrisonGold, loy: m.garrisonLoy }, m.garrisonGold),
    { id: 'grant', auth: -m.grantAuth, loy: m.grantLoy },
    { id: 'ignore', loy: -m.unheardLoy },
  ]);

  // A stronger neighbour massing on the border: one free to make war whose best prize among its
  // neighbours is this realm, by the valuation the rivals choose their wars with (war.js prize).
  // Until 2026-12-01 any stronger neighbour would do, and the author's Sicily was warned of
  // Byzantium across the strait of Otranto, a realm whose wars were all to the east.
  const eyes = (x) => !(x.rest > s.t) && neighbours(s, x).every((y) => y === r || !canAttack(s, x, y) || prize(s, x, y) <= prize(s, x, r));
  const threat = neighbours(s, r).filter((x) => !tied(r, x) && !atWar(s, x.id) && canAttack(s, x, r) && power(s, x) > m.threatRatio * power(s, r) && eyes(x))
    .sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
  if (threat && roll.threat < ch.threat) add('threat', threat.id, { theirs: r1(power(s, threat)), ours: r1(power(s, r)) }, [
    pay({ id: 'levy', gold: -m.levyGold, men: r1(m.levyMen * manpower(s, r.id)) }, m.levyGold),
    pay({ id: 'bribe', gold: -m.bribeGold, truce: m.bribeTruce }, m.bribeGold),
    { id: 'ignore' },
  ]);

  // A vassal wavering: the least loyal bound realm, if it is below the line.
  const vassal = boundTo(s, r.id).filter((b) => b.loy < m.vassalLoy).sort((a, b) => a.loy - b.loy || (a.id < b.id ? -1 : 1))[0];
  if (vassal) add('vassal', vassal.id, { loy: Math.round(vassal.loy), carries: margin(s, r) >= 0 }, [
    pay({ id: 'gift', gold: -m.giftGold, loy: m.giftLoy }, m.giftGold),
    margin(s, r) >= 0 ? { id: 'demand', auth: m.demandAuth, loy: m.demandLoy } : { id: 'demand', loy: -m.demandFail, note: 'your authority does not carry your load' },
    { id: 'ignore', loy: -m.slightLoy },
  ]);

  // A marriage offered: a house of your faith's family, near enough, with room for a tie.
  if (roll.offer < ch.offer && FAMILY[r.faith] !== 'pagan' && nTies(r) < D.maxTies && s.t - (r.wed ?? -99) >= m.offerEvery) {
    const from = alive(s).filter((x) => x.id !== r.id && !tied(r, x) && FAMILY[x.faith] === FAMILY[r.faith] && nTies(x) < D.maxTies && hops(r.capital, x.capital) <= m.offerReach && !atWarWith(s, r.id, x.id))
      .sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1));
    const x = from.length ? from[Math.floor(roll.offer / ch.offer * from.length)] : null;
    if (x) add('offer', x.id, { theirs: r1(power(s, x)), ours: r1(power(s, r)) }, [
      { id: 'accept', auth: power(s, x) > power(s, r) ? D.marryUp : 0 },
      power(s, r) > power(s, x) ? { id: 'dowry', gold: m.dowryGold } : { id: 'dowry', ok: false, why: 'only the stronger house can ask a dowry' },
      { id: 'decline' },
    ]);
  }

  // Merchants seeking a charter at a hub you hold.
  const hub = own.find((p) => s.prov[p].hub && !s.prov[p].occ);
  if (hub && roll.merchants < ch.merchants && !(r.charter > s.t)) add('merchants', hub, {}, [
    { id: 'charter', gold: m.charterGold, every: true, turns: m.charterTurns, auth: -m.charterAuth },
    { id: 'tax', gold: m.taxGold },
    { id: 'refuse', auth: m.refuseAuth },
  ]);

  // A military order seeking a patron: a latin realm on another faith's border.
  if (roll.order < ch.order && r.faith === 'latin' && !r.patronOf && s.t >= D.orderFrom && s.t - (r.orderAsked ?? -99) >= m.orderEvery
    && neighbours(s, r).some((x) => FAMILY[x.faith] !== FAMILY[r.faith])) {
    const o = [...s.orders].sort((a, b) => a.patrons.length - b.patrons.length || (a.id < b.id ? -1 : 1))[0];
    const cost = Math.round(D.patronCost * m.orderPrice);
    if (o) add('order', o.id, { men: r1(o.men) }, [
      pay({ id: 'patron', gold: -cost, upkeep: D.patronUpkeep, chapter: D.chapterMen }, cost),
      { id: 'decline' },
    ]);
  }

  // A frontier lord asking leave to raid across a border with another faith.
  const prey = neighbours(s, r).filter((x) => FAMILY[x.faith] !== FAMILY[r.faith] && !atWarWith(s, r.id, x.id) && !truce(s, r.id, x.id))
    .sort((a, b) => power(s, a) - power(s, b) || (a.id < b.id ? -1 : 1))[0];
  if (prey && roll.raid < ch.raid) {
    const edge = provsOf(s, prey.id).filter((p) => own.some((q) => hops(p, q) === 1));
    const loot = Math.round(m.raidGold * Math.max(1, ...edge.map((p) => s.prov[p].dev)));
    add('raid', prey.id, { loot }, [
      { id: 'allow', gold: loot, infamy: m.raidInfamy },
      { id: 'forbid', auth: -m.forbidAuth },
    ]);
  }

  // A holy war's call building in your faith. Only a prince great enough to lead one is asked
  // (authority to call, D.callAuth): with every realm of the faith preaching, zeal ran away and
  // crusades came 14 a century (gate round 5, 26,400 runs) against a target of 2 to 5.
  const faith = r.faith === 'latin' || r.faith === 'sunni' ? r.faith : null;
  if (faith && roll.call < ch.call && r.auth >= D.callAuth && s.zeal[faith] >= D.zealCall - m.callBand && !s.wars.some((w) => w.holy === faith))
    add('call', faith, { zeal: Math.round(s.zeal[faith]), needs: D.zealCall }, [
      { id: 'preach', zeal: m.preachZeal, auth: -m.preachAuth },
      { id: 'quiet', zeal: -m.quietZeal, auth: m.quietAuth },
    ]);

  // The men of religion: land for the faith, or a tithe from it.
  if (roll.clergy < ch.clergy) add('clergy', null, {}, [
    pay({ id: 'endow', gold: -m.endowGold, auth: m.endowAuth }, m.endowGold),
    { id: 'tithe', gold: m.titheGold, auth: -m.titheAuth },
    { id: 'ignore', auth: -m.snubAuth },
  ]);

  return out.slice(0, m.max);
}

/** Carry out a realm's answers to its matters. A matter not answered waits in the tray until its
 *  turn to be decided (mt.due); then, or for an answer no longer possible on that turn, the
 *  matter's last answer (ignoring it) is taken, and the player is told. */
export function answerMatters(s, r, answers = {}) {
  const list = s.matters?.[r.id];
  if (!list) return;
  const m = M(), rng = streamFor(s.seed, s.t, 'answers:' + r.id), waiting = [];
  for (const mt of list) {
    let a = mt.answers.find((x) => x.id === answers[mt.key]);
    if (a && !a.ok) { note(s, r, 'refused', { what: 'answer', why: a.why }); a = null; }
    if (a && a.gold < 0 && r.gold < -a.gold) { note(s, r, 'refused', { what: 'answer', why: `it needs ${-a.gold} gold` }); a = null; }
    if (!a && (mt.due ?? s.t) > s.t) { waiting.push(mt); continue; }
    if (!a) note(s, r, 'matter lapsed', { matter: mt.kind, at: mt.at });
    a ||= mt.answers[mt.answers.length - 1];
    if (!a.ok) a = mt.answers.find((x) => x.ok) || a;
    apply(s, r, mt, a, rng, m);
    note(s, r, 'matter', { matter: mt.kind, answer: a.id, at: mt.at });
  }
  if (waiting.length) s.matters[r.id] = waiting; else delete s.matters[r.id];
}

function apply(s, r, mt, a, rng, m) {
  if (a.auth) addAuth(r, a.auth);
  if (a.gold && !a.every) r.gold = Math.max(0, r.gold + a.gold);
  switch (mt.kind) {
    case 'debt':
      if (a.id === 'borrow') r.loan = { pay: a.pay, until: s.t + a.turns };
      if (a.id === 'disband') r.men *= 1 - m.disband;
      break;
    case 'unrest': s.prov[mt.at].loy = clamp(s.prov[mt.at].loy + (a.loy || 0), 0, 100); break;
    case 'vassal': { const b = s.realms[mt.at]; if (b?.alive) b.loy = clamp(b.loy + (a.loy || 0), 0, 100); break; }
    case 'threat':
      if (a.id === 'levy') r.men += a.men;
      if (a.id === 'bribe') { const k = [r.id, mt.at].sort().join('|'); s.truce[k] = Math.max(s.truce[k] ?? -1, s.t + a.truce); }
      break;
    case 'offer': {
      const x = s.realms[mt.at];
      if (a.id !== 'decline' && x?.alive && !tied(r, x)) {
        r.wed = s.t; wed(s, r, x, rng);
        if (a.id === 'dowry') x.gold = Math.max(0, x.gold - a.gold);
      }
      break;
    }
    case 'merchants': if (a.id === 'charter') r.charter = s.t + a.turns; break;
    case 'order':
      if (a.id === 'patron') {
        const o = s.orders.find((x) => x.id === mt.at);
        if (o && !r.patronOf) { r.patronOf = o.id; o.patrons.push(r.id); if (r.id === s.player) s.stats.patronOf = o.id; note(s, r, 'patron', { of: o.id }); }
      }
      r.orderAsked = s.t;
      break;
    case 'raid':
      if (a.id === 'allow') { const x = s.realms[mt.at]; if (x?.alive) x.gold = Math.max(0, x.gold - a.gold); r.infamy = (r.infamy || 0) + a.infamy; }
      break;
    case 'call': s.zeal[mt.at] = clamp(s.zeal[mt.at] + a.zeal, 0, 100); break;
    case 'rumours': {
      const p = r.council?.[mt.at];
      if (!p) break;
      if (a.id === 'dismiss') { dismiss(s, r, mt.at, p); r.council[mt.at] = null; }
      if (a.id === 'bribe') p.loy = clamp(p.loy + a.loy, 0, 100);
      break;
    }
  }
}

/** The gold a set of answers brings in or costs this turn, for the plan's running budget. */
export function answersGold(s, r, answers = {}) {
  let g = 0;
  for (const mt of s.matters?.[r.id] || []) {
    const given = mt.answers.find((x) => x.id === answers[mt.key] && x.ok);
    if (!given && (mt.due ?? s.t) > s.t) continue;   // it waits: nothing paid this turn
    const a = given || mt.answers[mt.answers.length - 1];
    if (a.gold && !a.every) g += a.gold;
  }
  return g;
}
