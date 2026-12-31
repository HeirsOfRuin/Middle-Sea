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

import { answerCompany, companyIn, councilSits, lateOn, seatOf, sendTo, split } from './late.js';
import { FAMILY } from '../data/faiths.js';
import { ERA, yearOf } from '../data/era.js';
import { LINES } from '../data/matters.text.js';
import { D } from '../data/tuning.js';
import { margin } from './authority.js';
import { wed, nTies } from './diplomacy.js';
import { dismiss } from './council.js';
import { hops } from './geo.js';
import { canAttack, prize } from './war.js';
import { manpower, power, income, byPower, newRealm } from './realm.js';
import { streamFor } from './rng.js';
import { addAuth, alive, bindTo, boundTo, clamp, neighbours, note, personName, provsOf, tied } from './world.js';
import { askOf, free, heldBy, heldOf, personOf, priceOf, tally } from './captive.js';
import { heirOf } from './laws.js';
import { MOMENT_KINDS, applyMoment, momentsOf } from './moments.js';
import { plagueOn, stricken, scarred, waveNow, laneFrom } from './plague.js';
import { transfer } from './realm.js';
import { latin, latinRival, peaceWithPope, popeOf, restoreSeat } from './papacy.js';

const M = () => D.matters;
// New kinds are added at the end: each kind's roll is drawn in this order, so the old kinds'
// rolls do not move.
export const KINDS = ['debt', 'unrest', 'threat', 'vassal', 'offer', 'merchants', 'order', 'raid', 'call', 'clergy', 'rumours',
  'see', 'famine', 'pilgrims', 'relic', 'heresy', 'refugee', 'loan', 'feud', 'feast', 'bastard', 'fire', 'scholars'];
/** The matters that follow from an earlier answer (r.chains): the kind, when, and on whom. */
export const CHAINED = ['sect', 'claimant', 'creditors', 'pretender', 'restore', 'landask', 'bishop', 'inheritance', 'rome', 'romeback'];
const atWar = (s, id) => s.wars.some((w) => w.a.includes(id) || w.d.includes(id));
const atWarWith = (s, a, b) => s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));
const truce = (s, a, b) => (s.truce[[a, b].sort().join('|')] ?? -1) > s.t;
const r1 = (x) => Math.round(x * 10) / 10;

/** Every realm's matters, into s.matters, as each turn begins. A matter waits in the tray until
 *  it is answered or its turn to be decided comes (m.wait turns after it arose: then its last
 *  answer is taken, answerMatters). New ones join those waiting, up to m.max, and a kind does
 *  not arise again within m.every turns of the last time it did (FRAME-turn E: matters stop
 *  being a gate). */
/** A stronger neighbour massing on the border: one free to make war (no truce, no war of its
 *  own, not tied to this realm), stronger by D.matters.threatRatio, whose best prize among its
 *  neighbours is this realm by the valuation the rivals choose their wars with (war.js prize).
 *  The threat matter reads it; good play reads it before starting a war of its own (policy.js
 *  wary). Until 2026-12-01 any stronger neighbour would do, and the author's Sicily was warned
 *  of Byzantium across the strait of Otranto, a realm whose wars were all to the east. */
export function eyedBy(s, r) {
  const eyes = (x) => !(x.rest > s.t) && neighbours(s, x).every((y) => y === r || !canAttack(s, x, y) || prize(s, x, y) <= prize(s, x, r));
  return byPower(s, neighbours(s, r).filter((x) => !tied(r, x) && !atWar(s, x.id) && canAttack(s, x, r) && power(s, x) > M().threatRatio * power(s, r) && eyes(x)), -1)[0];
}

export function drawMatters(s) {
  const prev = s.matters || {}, m = M();
  s.matters = {};
  for (const r of alive(s)) {
    const waiting = prev[r.id] || [];
    const fresh = mattersOf(s, r, new Set(waiting.map((x) => x.kind))).slice(0, Math.max(0, m.max - waiting.length));
    for (const x of fresh) { if (x.moment) (r.moments ||= {})[x.kind] = s.t; (r.mattersAt ||= {})[x.kind] = s.t; (r.mattersN ||= {})[x.kind] = (r.mattersN[x.kind] || 0) + 1; if (x.chained) r.chains = (r.chains || []).filter((c) => c !== x.chained); }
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
  const ch = Object.fromEntries([['threat', m.threatChance], ['offer', m.offerChance], ['merchants', m.merchantChance], ['order', m.orderChance], ['raid', m.raidChance], ['call', m.callChance], ['clergy', m.clergyChance],
    ['see', m.seeChance], ['famine', m.famineChance], ['pilgrims', m.pilgrimChance], ['relic', m.relicChance], ['heresy', m.heresyChance], ['refugee', m.refugeeChance],
    ['loan', m.loanChance], ['feud', m.feudChance], ['feast', m.feastChance], ['bastard', m.bastardChance], ['fire', m.fireChance], ['scholars', m.scholarChance]]
    .map(([k, c]) => [k, 1 - Math.sqrt(1 - c)]));
  // A kind arises at most so many times a century, and the quieter kinds not again for years
  // (the author, 2026-12-02: the court "was just a co start repeat of the same ones").
  const pressing = (kind) => m.pressing.includes(kind) || CHAINED.includes(kind);
  const capNow = (kind) => { const c = m.cap[kind] ?? m.capAll; return pressing(kind) ? c : Math.ceil(c * Math.min(1, (s.t + 1) / D.turns)); };
  const may = (kind) => !skip.has(kind) && !ERA.skip?.includes(kind) && !((r.mattersAt?.[kind] ?? -99) > s.t - (pressing(kind) ? m.every : m.gap)) && (r.mattersN?.[kind] || 0) < capNow(kind);
  const out = [];
  // An answer's gold cost by the realm's means (priceIncome); a cost it cannot meet is refused.
  // A sum already named (a ransom, sized by captive.js to the captive realm's income, and what is
  // still owed of it) is `fixed`: priced again it would count the income twice.
  const dear = Math.max(1, income(s, r) / m.priceIncome);
  const priced = (a) => {
    if (!(a.gold < 0) || a.every || a.fixed) return a;
    const gold = -Math.round(-a.gold * dear);
    return { ...a, gold, ...(a.ok !== false && r.gold < -gold ? { ok: false, why: `needs ${-gold} gold` } : {}) };
  };
  const add = (kind, at, facts, answers, chained = null) => { if (may(kind) || chained) out.push({ key: `${s.t}:${kind}`, kind, at, facts, t: s.t, due: s.t + m.wait, answers: answers.map((a) => priced({ ok: true, why: '', ...a })), ...(chained ? { chained } : {}) }); };
  const gold = r.gold;
  const pay = (a, cost) => (gold >= Math.round(cost * dear) ? a : { ...a, ok: false, why: `needs ${Math.round(cost * dear)} gold` });
  // A house's moments (moments.js) come first and once a run, whatever the matters' spacing.
  for (const mo of momentsOf(s, r, pay)) if (!skip.has(mo.kind)) out.push({ key: `${s.t}:${mo.kind}`, kind: mo.kind, at: mo.at, facts: mo.facts, t: s.t, due: s.t + m.wait, answers: mo.answers.map((a) => priced({ ok: true, why: '', ...a })), moment: true });
  const owe = (a, cost) => (gold >= cost ? { ...a, fixed: true } : { ...a, fixed: true, ok: false, why: `needs ${cost} gold` });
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

  // A captive (captive.js, FRAME-captive): the captor names a ransom, asks land, or keeps him;
  // the captive's realm pays, pays by instalments, cedes, crowns the heir after crownAfter
  // half-years, or leaves him. A missed instalment returns as 'owed'.
  const CP = D.captive;
  const mine = heldBy(s, r.id).find(({ p }) => !p.held.price && !p.held.ask && !((p.held.kept ?? -99) > s.t - CP.review));
  if (mine) {
    const { x, p, who } = mine, price = priceOf(s, x, who), land = askOf(s, r, x);
    add('captive', x.id, { who, name: p.name ?? null, price, land, since: p.held.t }, [
      { id: 'ransom', note: `ask ${price} gold for ${who === 'ruler' ? 'him' : 'the son'}` },
      land ? { id: 'terms', note: 'ask a province for his freedom' } : { id: 'terms', ok: false, why: 'none of their land borders yours' },
      { id: 'keep', note: who === 'ruler' && s.wars.some((w) => (w.a.includes(r.id) && w.d.includes(x.id)) || (w.d.includes(r.id) && w.a.includes(x.id))) ? 'while the war goes on, his realm bargains from weakness' : `no price yet: you are asked again in ${CP.review / 2} years` },
    ]);
  }
  const ours = heldOf(r).find(({ p, who }) => !((p.held.left ?? -99) > s.t - CP.review) && (p.held.price || p.held.ask || (who === 'ruler' && s.t - p.held.t >= CP.crownAfter)));
  if (ours) {
    const { p, who } = ours, h = p.held, per = h.price ? Math.ceil(h.price / CP.instal) : 0;
    const asked = h.ask && s.prov[h.ask]?.owner === r.id && h.ask !== r.capital ? h.ask : null;
    const heldFor = s.t - h.t;
    add('ransom', h.by, { who, name: p.name ?? null, price: h.price || null, land: asked, years: Math.floor(heldFor / 2) }, [
      // Only what the captor asked can be given: gold (whole or in parts) or the land.
      ...(h.price ? [owe({ id: 'pay', gold: -h.price }, h.price),
        r.ransom ? { id: 'instal', ok: false, why: 'a ransom is already being paid' } : owe({ id: 'instal', gold: -per, note: `then ${per} a half-year for ${CP.instal - 1} more half-years` }, per)] : []),
      ...(h.ask ? [asked ? { id: 'cede', auth: -CP.cedeAuth } : { id: 'cede', ok: false, why: 'the land asked is no longer yours to give' }] : []),
      ...(who === 'ruler' ? [heldFor < CP.crownAfter ? { id: 'crown', ok: false, why: `not until he has been held ${CP.crownAfter / 2} years` }
        : !(heirOf(r) || r.kin > 0) ? { id: 'crown', ok: false, why: 'there is no one to crown' }
          : { id: 'crown', note: 'he is set aside; the heir succeeds, and if he is ever freed he may claim the throne' }] : []),
      { id: 'leave', note: who === 'ruler' ? `authority −${CP.authFall} a half-year while he is held` : '' },
    ]);
  }
  if (r.ransom?.missed && s.realms[r.ransom.to]?.alive) {
    const rest = r.ransom.per * r.ransom.left;
    add('owed', r.ransom.to, { per: r.ransom.per, left: r.ransom.left, rest }, [
      owe({ id: 'pay', gold: -rest }, rest),
      { id: 'default', auth: -CP.defaultAuth, infamy: CP.defaultInfamy, note: 'they may make war on you without cost' },
    ]);
  }

  // Debt: the treasury is nearly empty and the year runs at a loss.
  const net = income(s, r) - D.upkeep * r.men - (r.loan && r.loan.until > s.t ? r.loan.pay : 0);
  if (gold < m.debtGold && net < 0) add('debt', null, { gold: Math.floor(gold), net: r1(net) || 0 }, [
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

  // A stronger neighbour massing on the border (eyedBy).
  const threat = eyedBy(s, r);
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
    const from = byPower(s, alive(s).filter((x) => x.id !== r.id && !tied(r, x) && FAMILY[x.faith] === FAMILY[r.faith] && nTies(x) < D.maxTies && hops(r.capital, x.capital) <= m.offerReach && !atWarWith(s, r.id, x.id)), -1);
    const x = from.length ? from[Math.floor(roll.offer / ch.offer * from.length)] : null;
    if (x) add('offer', x.id, { theirs: r1(power(s, x)), ours: r1(power(s, r)) }, [
      { id: 'accept', auth: power(s, x) > power(s, r) ? D.marryUp : 0, ...(power(s, r) > power(s, x) ? { note: 'their house will remember the courtesy' } : {}) },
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
  const prey = byPower(s, neighbours(s, r).filter((x) => FAMILY[x.faith] !== FAMILY[r.faith] && !atWarWith(s, r.id, x.id) && !truce(s, r.id, x.id)), 1)[0];
  if (prey && roll.raid < ch.raid) {
    const edge = provsOf(s, prey.id).filter((p) => own.some((q) => hops(p, q) === 1));
    const loot = Math.round(m.raidGold * Math.max(1, ...edge.map((p) => s.prov[p].dev)));
    add('raid', prey.id, { loot }, [
      { id: 'allow', gold: loot, infamy: m.raidInfamy, note: 'their house will remember it' },
      { id: 'forbid', auth: -m.forbidAuth },
    ]);
  }

  // A holy war's call building in your faith. Only a prince great enough to lead one is asked
  // (authority to call, D.callAuth): with every realm of the faith preaching, zeal ran away and
  // crusades came 14 a century (gate round 5, 26,400 runs) against a target of 2 to 5.
  const faith = r.faith === 'latin' || r.faith === 'sunni' ? r.faith : null;
  if (faith && roll.call < ch.call && r.auth >= D.callAuth && s.zeal[faith] >= D.zealCall - m.callBand && !s.wars.some((w) => w.holy === faith))
    add('call', faith, { zeal: Math.round(s.zeal[faith]), needs: D.zealCall, rest: (s.holyLast?.[faith] ?? -Infinity) + D.holyRest > s.t ? yearOf((s.holyLast?.[faith] ?? 0) + D.holyRest) : null }, [
      { id: 'preach', zeal: m.preachZeal, auth: -m.preachAuth },
      { id: 'quiet', zeal: -m.quietZeal, auth: m.quietAuth },
    ]);

  // The men of religion: land for the faith, or a tithe from it.
  if (roll.clergy < ch.clergy) add('clergy', null, {}, [
    pay({ id: 'endow', gold: -m.endowGold, auth: m.endowAuth }, m.endowGold),
    { id: 'tithe', gold: m.titheGold, auth: -m.titheAuth },
    { id: 'ignore', auth: -m.snubAuth },
  ]);

  // ---- The deeper court (2026-12-02). Each kind from the realm's state; four follow from an
  // earlier answer, when their turn comes (r.chains).
  const christian = FAMILY[r.faith] === 'christian';
  const notCap = own.filter((p) => p !== r.capital && !s.prov[p].occ);
  const pickBy = (list, k) => (list.length ? list[Math.min(list.length - 1, Math.floor(roll[k] / Math.max(ch[k], 1e-9) * list.length))] : null);
  const pope = popeOf(s);
  for (const c of r.chains || []) {
    if (c.due > s.t) continue;
    const thread = c.person ? { person: c.person, since: c.since } : {};
    if (c.kind === 'sect' && s.prov[c.at]?.owner === r.id) add('sect', c.at, thread, [
      { id: 'root', men: -Math.round(m.rootMen * 100), loy: m.rootLoy, auth: m.rootAuth },
      { id: 'accommodate', loy: m.accommodateLoy, auth: -m.accommodateAuth },
    ], c);
    else if (c.kind === 'claimant' && s.realms[c.at]?.alive && c.at !== r.id && neighbours(s, r).some((x) => x.id === c.at)) add('claimant', c.at, thread, [
      { id: 'back', auth: m.claimAuth, note: `war on them costs no authority for ${m.claimTurns / 2} years` },
      { id: 'refuse', auth: -m.claimRefuse },
    ], c);
    else if (c.kind === 'creditors' && r.loan && r.loan.until > s.t) add('creditors', null, { gold: Math.floor(gold) }, [
      pay({ id: 'pay', gold: -m.creditorsPay, note: 'the loan is paid off' }, m.creditorsPay),
      { id: 'concession', auth: -m.concessionAuth, note: 'the loan is forgiven for a share of your tolls' },
      { id: 'default', auth: -m.defaultAuth, infamy: m.defaultInfamy, note: 'the loan is gone, and so is your credit' },
    ], c);
    else if (c.kind === 'pretender' && notCap.length) add('pretender', notCap[0], thread, [
      { id: 'crush', men: -Math.round(m.crushMen * 100), loy: m.crushLoy },
      pay({ id: 'buy', gold: -m.buyGold }, m.buyGold),
      { id: 'ignore', loy: -m.pretenderLoy },
    ], c);
    // A thread's third beat (FRAME-story §10 B). The exile whose claim you backed, once you hold
    // land his realm held when you backed him, while the claim stands: it waits for that.
    else if (c.kind === 'restore' && s.realms[c.at]?.alive && c.at !== r.id && (c.until ?? r.claims?.[c.at] ?? -1) >= s.t) {
      const won = (c.from || []).filter((p) => s.prov[p]?.owner === r.id && p !== r.capital);
      if (won.length) add('restore', c.at, { ...thread, land: won[0], won }, [
        { id: 'throne', note: `${won.length === 1 ? 'the land you took goes' : `the ${won.length} provinces you took go`} back to his realm, and it is bound to you` },
        pay({ id: 'pension', gold: -m.exileGold, note: `you keep the land; he stays at your court, and your claim on them with him` }, m.exileGold),
        { id: 'keep', auth: -m.keepAuth, note: 'you keep the land and send him away' },
      ], c);
    }
    // The son bought off, grown, asks for land.
    else if (c.kind === 'landask' && notCap.length) add('landask', notCap[notCap.length - 1], thread, [
      { id: 'fief', note: own.length >= m.fiefLand ? 'the province becomes a realm bound to you, his to rule' : '', ...(own.length >= m.fiefLand ? {} : { ok: false, why: `you hold fewer than ${m.fiefLand} provinces` }) },
      { id: 'council', auth: -m.councilAuth, note: 'he takes a seat on your council, or waits for one' },
      { id: 'refuse', note: 'he may rise against you' },
    ], c);
    // The sect let be: its bishop asks to be recognised.
    else if (c.kind === 'bishop' && s.prov[c.at]?.owner === r.id) add('bishop', c.at, thread, [
      { id: 'recognise', loy: m.recogniseLoy, auth: -m.recogniseAuth, note: christian ? 'the church resents it' : '' },
      { id: 'suppress', men: -Math.round(m.suppressMen * 100), loy: -m.suppressLoy },
      { id: 'spread', loy: m.spreadLoy, note: 'the teaching may spread to a province beside it' },
    ], c);
    else if (c.kind === 'restore' && s.realms[c.at]?.alive && (c.until ?? r.claims?.[c.at] ?? -1) >= s.t) continue;   // not yet
    // Rome in your hands (FRAME-papacy, the author 2026-12-23: "a major defining moment"): taken
    // in a war on the pope, this half-year or the one before.
    else if (c.kind === 'rome' && pope && pope.id !== r.id && s.prov[c.at].owner === pope.id && (s.prov[c.at].occ === r.id || c.due >= s.t - 2)) {
      const rival = latinRival(s, r);
      add('rome', c.at, { pope: pope.id, ...(rival ? { rival: rival.id } : {}) }, [
        latin(r) ? { id: 'ownpope', note: `a pope of your choosing, bound to you for ${D.papacy.puppetTurns / 2} years: crusades are yours to have; every Latin house thinks the worse of you${rival ? ', and the rival pope they raise is your foe\'s to champion' : ''}` } : { id: 'ownpope', ok: false, why: 'only a Latin house can choose a pope' },
        { id: 'terms', gold: D.papacy.termsGold, auth: D.papacy.blessAuth, note: 'peace: the pope pays and blesses you, and favours your house' },
        { id: 'hold', note: latin(r) ? `Rome is yours: you are excommunicated until you give it back, ${D.papacy.excomAuth} authority a year, and any Latin house may make war on you freely` : 'Rome is yours, and the next crusade will come for it' },
      ], c);
    }
    // The pope in exile asks for his city.
    else if (c.kind === 'romeback' && pope && s.prov[c.at].owner === r.id) add('romeback', c.at, { pope: pope.id, since: r.excom }, [
      { id: 'return', auth: D.papacy.returnAuth, note: 'the excommunication is lifted' },
      { id: 'refuse', note: `the excommunication goes on: ${D.papacy.excomAuth} authority a year` },
    ], c);
    // The inheritance: what the old reign left open, one road for each of up to three, and a
    // fresh start. Nothing open, nothing shown.
    else if (c.kind === 'inheritance') {
      const roads = [];
      const owing = r.loan && r.loan.until > s.t ? Math.round(r.loan.pay * (r.loan.until - s.t) * m.inheritLoan) : 0;
      if (owing) roads.push(owe({ id: 'bankers', gold: -owing, note: 'the loan is paid off' }, owing));
      if (s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id))) roads.push({ id: 'war', note: `the army grows by a ${m.inheritMen === 0.1 ? 'tenth' : `${Math.round(m.inheritMen * 100)}th part`}: the old ruler's captains swear to you` });
      const waiting = (r.chains || []).find((x) => x !== c && x.person && x.kind !== 'pretender' && x.due > s.t);
      if (waiting && roads.length < 3) roads.push({ id: 'thread', note: `${waiting.person} is sent for now`, person: waiting.person });
      const claim = Object.entries(r.claims || {}).find(([id, u]) => u > s.t && s.realms[id]?.alive && id !== r.id);
      if (claim && roads.length < 3) roads.push({ id: 'claim', note: `the old claim runs ${m.claimTurns / 2} years more`, on: claim[0] });
      if (roads.length) add('inheritance', null, { open: roads.map((x) => x.id), ...(waiting ? { person: waiting.person } : {}), ...(claim ? { claimOn: claim[0] } : {}) }, [
        ...roads.map(({ on, person, ...x }) => x),
        { id: 'fresh', auth: m.inheritAuth, note: 'the new reign owes nothing to the old' },
      ], c);
      else r.chains = (r.chains || []).filter((x) => x !== c);
    }
    else r.chains = (r.chains || []).filter((x) => x !== c);   // its moment has passed
  }
  // A see falls vacant: your man, the church's, or the highest bidder's.
  if (christian && own.length >= 3 && roll.see < ch.see) add('see', r.capital, {}, [
    { id: 'appoint', auth: m.seeAuth, note: 'the church resents it' },
    { id: 'defer', auth: -m.seeDeferAuth, loy: m.seeLoy, note: 'every province of your faith' },
    { id: 'sell', gold: m.seeGold, auth: -m.seeSellAuth },
  ]);
  // A failed harvest in a province.
  const lean = own.filter((p) => !s.prov[p].occ && s.prov[p].dev >= 2);
  if (lean.length && roll.famine < ch.famine) add('famine', pickBy(lean, 'famine'), {}, [
    pay({ id: 'grain', gold: -m.famineGold, loy: m.famineLoy }, m.famineGold),
    { id: 'remit', gold: -m.remitGold, loy: m.remitLoy, auth: m.remitAuth, note: 'their taxes are forgiven' },
    { id: 'ignore', loy: -m.starveLoy, note: 'it may lose a level of wealth' },
  ]);
  // Pilgrims on the road through your land.
  if (roll.pilgrims < ch.pilgrims) add('pilgrims', null, {}, [
    pay({ id: 'escort', gold: -m.escortGold, auth: m.escortAuth }, m.escortGold),
    { id: 'toll', gold: m.tollGold, auth: -m.tollAuth },
    { id: 'ignore' },
  ]);
  // A relic for sale.
  if (christian && roll.relic < ch.relic) add('relic', null, {}, [
    pay({ id: 'buy', gold: -m.relicGold, auth: m.relicAuth }, m.relicGold),
    { id: 'decline' },
  ]);
  // A preacher in a restless province of your own faith.
  const stirred = notCap.filter((p) => s.prov[p].faith === r.faith && s.prov[p].loy < m.heresyLoy);
  if (stirred.length && roll.heresy < ch.heresy) add('heresy', pickBy(stirred, 'heresy'), { skill: r.council?.chaplain?.skill ?? 3, person: personName(s, 'preacher:' + r.id, r.culture, r.faith) }, [
    pay({ id: 'suppress', gold: -m.suppressGold, loy: -m.suppressLoy, auth: m.suppressAuth }, m.suppressGold),
    { id: 'debate', note: `your chaplain argues it out: ${Math.round(10 * (r.council?.chaplain?.skill ?? 3))}% to win authority, else lose a little` },
    { id: 'tolerate', loy: m.tolerateLoy, auth: -m.tolerateAuth, note: 'the sect may grow' },
  ]);
  // An exile from a neighbouring house asks for shelter.
  const kin = neighbours(s, r).filter((x) => FAMILY[x.faith] === FAMILY[r.faith] && !atWarWith(s, r.id, x.id));
  if (kin.length && roll.refugee < ch.refugee) { const x = pickBy(kin, 'refugee'); add('refugee', x.id, { person: personName(s, 'exile:' + r.id, x.culture, x.faith) }, [
    pay({ id: 'shelter', gold: -m.shelterGold, note: 'one day he may ask for more' }, m.shelterGold),
    { id: 'hand', gold: Math.min(m.handGold, Math.floor(x.gold)), auth: -m.handAuth, infamy: m.handInfamy, note: 'his house pays for him; your lords call it shameful' },
    { id: 'away' },
  ]); }
  // Merchants offer a loan to a thin treasury.
  if (gold < m.loanBelow && !(r.loan && r.loan.until > s.t) && roll.loan < ch.loan) add('loan', null, {}, [
    { id: 'take', gold: m.loanGold, pay: m.loanPay, turns: m.loanTurns, note: 'the lenders may come to collect early' },
    { id: 'decline' },
  ]);
  // A feud between two vassals, or two provinces' lords.
  const vs = boundTo(s, r.id);
  const pair = vs.length >= 2 ? [vs[0].id, vs[1].id] : notCap.length >= 3 ? [...notCap].sort((a, b) => s.prov[a].loy - s.prov[b].loy || (a < b ? -1 : 1)).slice(0, 2) : null;
  if (pair && roll.feud < ch.feud) add('feud', pair[0], { other: pair[1] }, [
    { id: 'judge', auth: -m.judgeAuth, loy: m.judgeLoy, note: 'both sides' },
    { id: 'side', loy: m.sideLoy, auth: m.sideAuth, note: `and −${m.sideLoy} to the other side` },
    { id: 'ignore', loy: -m.feudLoy, note: 'both sides' },
  ]);
  // A great feast and games.
  if (roll.feast < ch.feast) add('feast', null, {}, [
    pay({ id: 'host', gold: -m.feastGold, auth: m.feastAuth, note: `matches come easier for ${m.feastTurns / 2} years` }, m.feastGold),
    { id: 'decline' },
  ]);
  // A bastard claims the ruler's blood.
  if (r.ruler.age >= 28 && roll.bastard < ch.bastard) add('bastard', null, { person: personName(s, 'bastard:' + r.id, r.culture, r.faith) }, [
    { id: 'acknowledge', auth: -m.ackAuth, note: 'one more of the blood' },
    pay({ id: 'pension', gold: -m.pensionGold }, m.pensionGold),
    { id: 'deny', note: 'he may not take it quietly' },
  ]);
  // A fire in the capital or a great town.
  const town = [r.capital, ...own.filter((p) => s.prov[p].hub)].find((p) => s.prov[p]?.owner === r.id && !s.prov[p].occ && s.prov[p].dev >= 3);
  if (town && roll.fire < ch.fire) add('fire', town, {}, [
    pay({ id: 'rebuild', gold: -m.rebuildGold }, m.rebuildGold),
    { id: 'corvee', loy: -m.corveeLoy, note: 'the townsmen rebuild it themselves' },
    { id: 'let', note: 'it loses a level of wealth' },
  ]);
  // Scholars seek a patron.
  if (roll.scholars < ch.scholars) add('scholars', null, {}, [
    pay({ id: 'patron', gold: -m.scholarGold, note: `+${m.scholarRp} research` }, m.scholarGold),
    { id: 'decline' },
  ]);

  // The Pestilence (plague.js; FRAME-plague §4): four matters while a wave is abroad. No roll:
  // each arises from the map as it stands, so an era without a plague draws as before.
  if (plagueOn(s) && waveNow(s)) {
    const X = D.plague;
    // The plague in a neighbour's port: a coast of ours one lane from a stricken province of another realm.
    const port = own.find((p) => !stricken(s, p) && laneFrom(p).some((q) => stricken(s, q) && s.prov[q].owner !== r.id));
    if (port && !(r.ports?.until > s.t)) {
      const lost = Math.round(2 * (s.tradeIncome?.[r.id] || 0));
      add('ports', port, { lost }, [
        { id: 'close', gold: -lost, fixed: true, note: 'the ships are turned away for two years: half the danger by sea' },
        { id: 'trade', note: 'the trade goes on, and the danger with it' },
      ]);
    }
    // The court in a stricken city.
    if (stricken(s, r.capital) && s.prov[r.capital].owner === r.id && !r.ruler.held) add('court', r.capital, {}, [
      { id: 'leave', auth: -X.fled, note: 'half the danger to the family; a ruler who runs is watched' },
      { id: 'stay', note: 'the full danger; the realm honours a ruler who stays and lives' },
    ]);
    // The labourers, few after the wave, ask higher wages.
    const scar = own.filter((p) => scarred(s, s.prov[p]));
    if (scar.length && !(r.wages?.until > s.t) && !(r.freed?.until > s.t)) add('wages', scar[0], { n: scar.length }, [
      { id: 'hold', note: `the dues are kept; loyalty −${X.holdLoy} where the plague passed` },
      { id: 'free', note: `the levy refills; the land pays ${Math.round(100 * X.freeIncome)}% less for ${X.freeTurns / 2} years` },
      { id: 'rise', note: `the land pays ${Math.round(100 * X.riseTax)}% less while it heals; loyalty +${X.riseLoy} where the plague passed` },
    ]);
    // Penitents on the roads of a stricken province.
    const pen = own.find((p) => stricken(s, p));
    if (pen && !(r.procession?.until > s.t)) add('penitents', pen, {}, [
      { id: 'lead', auth: X.leadAuth, note: 'the processions carry it further' },
      { id: 'forbid', auth: -X.forbidAuth },
    ]);
  }

  // The late century of 1347 (late.js; FRAME-late1347): a free company in our land, the Schism's
  // obedience, the council, and the other pope's seat in our hands. Each arises from the world
  // as it stands, so an era without them draws as before.
  if (lateOn(s)) {
    const X = D.late, c = companyIn(s, r);
    if (c) {
      const to = sendTo(s, r, c), k = c.men;
      const room = Math.max(0, D.mercMax * manpower(s, r.id) - Math.max(0, r.men - manpower(s, r.id)));
      add('company', c.at, { id: c.id, men: Math.round(10 * k) / 10, mine: Math.round(10 * Math.max(0, r.men)) / 10, odds: Math.round(100 * Math.max(0, r.men) / (Math.max(0, r.men) + X.veteran * k)), to }, [
        to ? pay({ id: 'send', gold: -Math.round(X.sendGold * k) }, X.sendGold * k) : { id: 'send', ok: false, why: 'there is nowhere to send them' },
        room >= k ? pay({ id: 'hire', gold: -Math.round(X.hireGold * k) }, X.hireGold * k) : { id: 'hire', ok: false, why: 'your levy has no room for them' },
        // Last, so a matter left unanswered is met by the men at hand (as every lapse takes the last answer).
        { id: 'fight', note: 'a battle: the odds are your men against theirs' },
      ]);
    }
    if (split(s) && r.faith === 'latin' && !r.obey) add('obey', null, { waits: r.obeyWaits || 0 }, [
      { id: 'rome' }, { id: 'avignon' },
      (r.obeyWaits || 0) < X.waits ? { id: 'wait', note: 'choose at the next winter' } : { id: 'wait', ok: false, why: 'the realm will not wait longer' },
    ]);
    if (councilSits(s) && r.faith === 'latin') add('council', null, { sent: s.schism.sent[r.id] || 0, most: Math.max(0, ...Object.values(s.schism.sent)) }, [
      pay({ id: 'send', gold: -X.envoyGold, note: 'the realm that sends most when the council ends the split is honoured for it' }, X.envoyGold),
      { id: 'keep' },
    ]);
    const other = r.obey && seatOf(r.obey === 'rome' ? 'avignon' : 'rome');
    if (split(s) && other && s.prov[other]?.owner === r.id && !s.schism.deposed?.[r.obey === 'rome' ? 'avignon' : 'rome']) add('depose', other, {}, [
      { id: 'depose', auth: X.deposeAuth, note: 'the other obedience will not forget it' },
      { id: 'leave' },
    ]);
  }

  // A house's moments, then the pressing kinds and those that follow from an earlier answer come first; the rest in the
  // order their rolls fell, so the quieter kinds take turns.
  const first = out.filter((x) => x.moment || pressing(x.kind)), rest = out.filter((x) => !x.moment && !pressing(x.kind)).sort((a, b) => (roll[a.kind] ?? 0) / (ch[a.kind] || 1) - (roll[b.kind] ?? 0) / (ch[b.kind] || 1));
  return [...first, ...rest].slice(0, m.max);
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

/** x remembers what r did, for D.matters.mindTurns, in what it thinks of r (pacts.js attitude):
 *  the latest deed replaces an earlier one. */
function remember(s, x, r, v, why) { (x.mind ||= {})[r.id] = { v, why, until: s.t + M().mindTurns }; }

/** A matter that will follow from this answer, on its turn (mattersOf reads r.chains). */
function chain(r, kind, at, due, mt = null) { (r.chains ||= []).push({ kind, at, due, ...(mt?.facts?.person ? { person: mt.facts.person, since: mt.t } : {}) }); }

function apply(s, r, mt, a, rng, m) {
  if (a.auth) addAuth(r, a.auth);
  if (a.gold && !a.every) r.gold = Math.max(0, r.gold + a.gold);
  if (MOMENT_KINDS.includes(mt.kind)) return applyMoment(s, r, mt, a, rng, (x, v, why) => remember(s, x, r, v, why));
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
        if (a.id === 'accept' && power(s, r) > power(s, x)) remember(s, x, r, m.matchFavour, 'a match without a dowry');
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
      if (a.id === 'allow') { const x = s.realms[mt.at]; if (x?.alive) { x.gold = Math.max(0, x.gold - a.gold); remember(s, x, r, -m.raidWrong, 'it raided our land'); } r.infamy = (r.infamy || 0) + a.infamy; }
      break;
    case 'call': s.zeal[mt.at] = clamp(s.zeal[mt.at] + a.zeal, 0, 100); break;
    case 'see': if (a.id === 'defer') for (const pid of provsOf(s, r.id)) if (s.prov[pid].faith === r.faith) s.prov[pid].loy = clamp(s.prov[pid].loy + a.loy, 0, 100); break;
    case 'famine': {
      const p = s.prov[mt.at];
      if (!p) break;
      p.loy = clamp(p.loy + (a.loy || 0), 0, 100);
      if (a.id === 'ignore' && p.dev > 1 && rng.chance(m.starveDev)) p.dev--;
      break;
    }
    case 'heresy': {
      const p = s.prov[mt.at];
      if (p) p.loy = clamp(p.loy + (a.loy || 0), 0, 100);
      if (a.id === 'debate') addAuth(r, rng.chance((mt.facts.skill || 3) / 10) ? m.debateWin : -m.debateLose);
      if (a.id === 'tolerate' && rng.chance(m.sectChance)) chain(r, 'sect', mt.at, s.t + rng.range(...m.sectAfter), mt);
      break;
    }
    case 'sect': {
      if (a.id === 'root') r.men *= 1 + a.men / 100;
      const p = s.prov[mt.at];
      if (p) p.loy = clamp(p.loy + (a.loy || 0), 0, 100);
      if (a.id === 'accommodate') chain(r, 'bishop', mt.at, s.t + rng.range(...m.bishopAfter), mt);
      break;
    }
    case 'refugee': {
      const x = s.realms[mt.at];
      if (a.id === 'shelter' && x?.alive) chain(r, 'claimant', x.id, s.t + rng.range(...m.claimAfter), mt);
      if (a.id === 'hand') { if (x?.alive) x.gold = Math.max(0, x.gold - a.gold); r.infamy = (r.infamy || 0) + a.infamy; }
      break;
    }
    case 'claimant':
      if (a.id === 'back') {
        (r.claims ||= {})[mt.at] = s.t + m.claimTurns;
        // The third beat waits for land of his realm in your hands (mattersOf).
        if (s.realms[mt.at]?.alive) { chain(r, 'restore', mt.at, s.t + 1, mt); Object.assign(r.chains[r.chains.length - 1], { from: provsOf(s, mt.at), until: s.t + m.restoreWait }); }
      }
      break;
    case 'restore': {
      const x = s.realms[mt.at];
      if (!x?.alive) break;
      if (a.id === 'throne') {
        for (const p of mt.facts.won || []) if (s.prov[p]?.owner === r.id && p !== r.capital) transfer(s, p, x.id);
        if (!x.over) bindTo(s, x, r.id, m.restoreLoy);
        x.ruler = { ...x.ruler, name: mt.facts.person || x.ruler.name, ...(mt.facts.person ? { sex: 'm' } : {}), from: s.t, kinsman: false };
        x.ties[r.id] = r.ties[x.id] = s.t + m.restoreTurns;
        delete r.claims?.[x.id];
      }
      if (a.id === 'pension') (r.claims ||= {})[x.id] = s.t + m.claimTurns;
      if (a.id === 'keep') delete r.claims?.[x.id];
      break;
    }
    case 'inheritance': {
      if (a.id === 'bankers') r.loan = null;
      if (a.id === 'war') r.men *= 1 + m.inheritMen;
      if (a.id === 'thread') { const w = (r.chains || []).find((x) => x.person && x.kind !== 'pretender' && x.kind !== 'inheritance' && x.due > s.t); if (w) w.due = s.t + 1; }
      if (a.id === 'claim') { const cl = Object.entries(r.claims || {}).find(([id, u]) => u > s.t && s.realms[id]?.alive && id !== r.id); if (cl) r.claims[cl[0]] = cl[1] + m.claimTurns; }
      break;
    }
    case 'landask': {
      if (a.id === 'fief' && s.prov[mt.at]?.owner === r.id && mt.at !== r.capital) {
        const nr = newRealm(s, [mt.at], rng, 'granted');
        if (mt.facts.person) nr.ruler.name = mt.facts.person;
        bindTo(s, nr, r.id, m.fiefLoy); nr.ties[r.id] = r.ties[nr.id] = s.t + m.restoreTurns;
        note(s, r, 'fief', { who: nr.id, pid: mt.at });
      }
      if (a.id === 'council' && r.council) {
        const seat = Object.keys(r.council).find((k) => !r.council[k]) || null;
        const p = { id: `c${s.t}${r.id}b`, seat: seat || 'steward', origin: 'kin', from: null, skill: m.councilSkill, loy: m.councilLoy, age: 30, sex: 'm', ...(mt.facts.person ? { name: mt.facts.person } : {}) };
        if (seat) r.council[seat] = p; else (r.pool ||= []).push(p);
      }
      if (a.id === 'refuse') chain(r, 'pretender', null, s.t + 2, mt);
      break;
    }
    case 'rome': {
      const pope = s.realms[mt.facts.pope];
      if (!pope?.alive) break;
      peaceWithPope(s, r, pope);
      if (a.id === 'ownpope') {
        bindTo(s, pope, r.id, 70); pope.puppet = { by: r.id, until: s.t + D.papacy.puppetTurns };
        r.infamy = (r.infamy || 0) + D.papacy.infamy;
        for (const y of alive(s)) if (latin(y) && y.id !== r.id && y.id !== pope.id) remember(s, y, r, -D.papacy.puppetRegard, 'it made the pope its creature');
        const rival = s.realms[mt.facts.rival];
        if (rival?.alive) { (rival.claims ||= {})[r.id] = s.t + m.claimTurns; note(s, rival, 'rival pope', { against: r.id }); }
        note(s, r, 'own pope', {});
      }
      if (a.id === 'terms') {
        pope.gold = Math.max(0, pope.gold - D.papacy.termsGold);
        r.ties[pope.id] = s.t + D.papacy.tieTurns; pope.ties[r.id] = s.t + D.papacy.tieTurns;
        remember(s, pope, r, D.papacy.favour, 'it gave Rome back');
      }
      if (a.id === 'hold') { transfer(s, mt.at, r.id); note(s, r, 'holds rome', {}); }
      break;
    }
    case 'romeback': {
      const pope = s.realms[mt.facts.pope];
      if (a.id === 'return' && pope?.alive) { restoreSeat(s, pope); delete r.excom; remember(s, pope, r, D.papacy.favour, 'it gave Rome back'); note(s, r, 'rome returned', {}); }
      break;
    }
    case 'bishop': {
      const p = s.prov[mt.at];
      if (a.id === 'suppress') r.men *= 1 + a.men / 100;
      if (p) p.loy = clamp(p.loy + (a.loy || 0), 0, 100);
      if (a.id === 'spread') {
        const next = provsOf(s, r.id).filter((q) => q !== mt.at && hops(mt.at, q) === 1).sort()[0];
        if (next) chain(r, 'sect', next, s.t + rng.range(...m.spreadAfter), mt);
      }
      break;
    }
    case 'loan':
      if (a.id === 'take') { r.loan = { pay: a.pay, until: s.t + a.turns }; chain(r, 'creditors', null, s.t + rng.range(4, 10)); }
      break;
    case 'creditors':
      if (a.id !== 'pay' || r.gold >= 0) r.loan = null;
      if (a.id === 'default') r.infamy = (r.infamy || 0) + a.infamy;
      break;
    case 'feud': {
      const bump = (id, k) => { if (s.prov[id]) s.prov[id].loy = clamp(s.prov[id].loy + k, 0, 100); else if (s.realms[id]?.alive) s.realms[id].loy = clamp(s.realms[id].loy + k, 0, 100); };
      if (a.id === 'judge') { bump(mt.at, a.loy); bump(mt.facts.other, a.loy); }
      if (a.id === 'side') { bump(mt.at, m.sideLoy); bump(mt.facts.other, -m.sideLoy); }
      if (a.id === 'ignore') { bump(mt.at, a.loy); bump(mt.facts.other, a.loy); }
      break;
    }
    case 'feast': if (a.id === 'host') r.feast = s.t + m.feastTurns; break;
    case 'bastard':
      if (a.id === 'acknowledge') r.kin = (r.kin || 0) + 1;
      if (a.id === 'deny' && rng.chance(m.pretenderChance)) chain(r, 'pretender', null, s.t + rng.range(...m.pretenderAfter), mt);
      if (a.id === 'pension' && rng.chance(m.landChance)) chain(r, 'landask', null, s.t + rng.range(...m.landAfter), mt);
      break;
    case 'pretender': {
      if (a.id === 'crush') r.men *= 1 + a.men / 100;
      const p = s.prov[mt.at];
      if (p) p.loy = clamp(p.loy + (a.loy || 0), 0, 100);
      break;
    }
    case 'fire': {
      const p = s.prov[mt.at];
      if (!p) break;
      if (a.id === 'corvee') p.loy = clamp(p.loy + a.loy, 0, 100);
      if (a.id === 'let' && p.dev > 1) p.dev--;
      break;
    }
    case 'scholars': if (a.id === 'patron') r.rp = (r.rp || 0) + m.scholarRp; break;
    // The Pestilence (plague.js reads what these set).
    case 'ports': if (a.id === 'close') r.ports = { until: s.t + 4 }; break;
    case 'court': if (a.id === 'leave') r.fled = { until: s.t + 3 }; else r.stayed = { until: s.t + 1 }; break;
    case 'wages': {
      const X = D.plague, scar = provsOf(s, r.id).filter((p) => scarred(s, s.prov[p]));
      if (a.id === 'hold') { for (const p of scar) s.prov[p].loy = clamp(s.prov[p].loy - X.holdLoy, 0, 100); r.wages = { how: 'hold', until: s.t + X.scar }; }
      if (a.id === 'rise') { for (const p of scar) s.prov[p].loy = clamp(s.prov[p].loy + X.riseLoy, 0, 100); r.wages = { how: 'rise', until: s.t + X.scar }; }
      if (a.id === 'free') r.freed = { until: s.t + X.freeTurns };
      break;
    }
    case 'penitents': if (a.id === 'lead') r.procession = { pid: mt.at, until: s.t + 3 }; break;
    // The late century (late.js).
    case 'company': { const c = (s.companies || []).find((x) => x.id === mt.facts.id); if (c) answerCompany(s, r, c, a.id, rng); break; }
    case 'obey':
      if (a.id === 'wait') r.obeyWaits = (r.obeyWaits || 0) + 1; else if (split(s)) r.obey = a.id;
      break;
    case 'council': if (a.id === 'send' && s.schism) s.schism.sent[r.id] = (s.schism.sent[r.id] || 0) + (-a.gold || 0); break;
    case 'depose':
      if (a.id === 'depose' && s.schism) {
        const side = r.obey === 'rome' ? 'avignon' : 'rome';
        (s.schism.deposed ||= {})[side] = s.t;
        for (const x of alive(s)) if (x.obey === side) remember(s, x, r, -D.late.deposeAtt, 'it deposed our pope');
      }
      break;
    // A captive (captive.js). The captor's answer, on the person still held by it.
    case 'captive': {
      const x = s.realms[mt.at], p = personOf(x, r.id, mt.facts.who);
      if (!p) break;
      tally(s, 'captor ' + a.id);
      if (a.id === 'ransom') p.held.price = mt.facts.price;
      if (a.id === 'terms') p.held.ask = mt.facts.land;
      if (a.id === 'keep') p.held.kept = s.t;
      break;
    }
    // The captive's realm's answer; the gold paid goes to the captor.
    case 'ransom': {
      const to = s.realms[mt.at], p = personOf(r, mt.at, mt.facts.who);
      if (!p) break;
      tally(s, 'held ' + a.id);
      if (a.id === 'pay' || a.id === 'instal') {
        if (to?.alive) to.gold += -a.gold;
        if (a.id === 'instal') r.ransom = { to: mt.at, per: -a.gold, left: D.captive.instal - 1 };
        free(s, r, p, mt.facts.who, a.id === 'pay' ? 'ransomed' : 'instalments');
      }
      if (a.id === 'cede') {
        const pid = mt.facts.land;
        if (pid && s.prov[pid]?.owner === r.id && pid !== r.capital && to?.alive) { transfer(s, pid, to.id); free(s, r, p, mt.facts.who, 'ceded'); }
      }
      if (a.id === 'crown') {
        p.setAside = true;
        note(s, r, 'set aside', { name: p.name ?? null, by: mt.at });
        if (rng.chance(D.captive.claimant)) chain(r, 'pretender', null, s.t + rng.range(...D.captive.claimantAfter));
      }
      if (a.id === 'leave') p.held.left = s.t;
      break;
    }
    case 'owed': {
      const to = s.realms[mt.at];
      tally(s, 'owed ' + a.id);
      if (a.id === 'pay' && to?.alive) to.gold += -a.gold;
      if (a.id === 'default') { r.infamy = (r.infamy || 0) + a.infamy; if (to?.alive) (to.claims ||= {})[r.id] = s.t + m.claimTurns; }
      r.ransom = null;
      break;
    }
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
