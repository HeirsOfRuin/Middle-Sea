// Cards: the decisions the year stops for (DESIGN §4, "cards that stop the year"). The author,
// after the second playtest: "Make sure no decisions are made without the player choosing it."
//
// Only the player's realm gets cards; a rival decides the same thing on the spot by its policy.
// A card raised in one half-year is answered at the start of the next, before anything else
// happens, by policies(player).card(s, r, card): on the screen that is the player's choice, and
// for a bot it is the same policy that answers every rival (test/verbs.test.js holds the two
// paths equal).
//   terms  a won peace: take land (and which), bind the loser, or take tribute
//   call   a holy war's call: send half, a tenth, fight your own frontier, or refuse
//   ally   a friend, ally or vassal attacked asks for help: join, or stand aside at a cost
//   vote   a holy war's election: the player, one of the faith's four greatest houses, votes
//   demand a lost war: the winner's terms; give them, buy land back with gold, or fight on
//   counter a beaten rival offers gold for land the player asked: take the land or the gold
//   haggle  a beaten realm strong enough to bargain offers less than the player asked: accept or fight on
//   pact   a house offers an alliance or a pact of peace: accept or decline
//   crown  the ruler is dead: buy the oaths, grant the likeliest risers to kin, or ride the realm
//   revolt provinces rise: put them down, treat with them, or release them as bound realms

import { answerCall, resolveVote } from './holywar.js';
import { crownBoon, resolveCrown, resolveRevolt } from './authority.js';
import { resolvePact } from './pacts.js';
import { resolveDeal } from './deals.js';
import { excuse, resolveAlly, resolveCounter, resolveDemand, resolveHaggle, resolveSummons, resolveTerms, warKey } from './war.js';

export function resolveCards(s, policies) {
  const list = s.cards || [];
  if (!list.length) return;
  s.cards = [];
  const r = s.realms[s.player];
  if (!r?.alive) return;
  s.cardExcuse = { v: excuse(s, r), war: s.wars.some((w) => w.a.includes(r.id) || w.d.includes(r.id)) };
  try { resolveEach(s, r, list, policies); } finally { delete s.cardExcuse; }
}
function resolveEach(s, r, list, policies) {
  for (const c of list) {
    const ans = policies(r).card ? policies(r).card(s, r, c) : null;
    if (c.kind === 'terms') resolveTerms(s, r, c, ans);
    else if (c.kind === 'demand') resolveDemand(s, r, c, ans);
    else if (c.kind === 'counter') resolveCounter(s, r, c, ans);
    else if (c.kind === 'haggle') resolveHaggle(s, r, c, ans);
    else if (c.kind === 'vote') resolveVote(s, r, c, ans);
    else if (c.kind === 'ally') resolveAlly(s, r, c, ans);
    else if (c.kind === 'summons') resolveSummons(s, r, c, ans);
    else if (c.kind === 'pact') resolvePact(s, r, c, ans);
    else if (c.kind === 'deal') resolveDeal(s, r, c, ans);
    else if (c.kind === 'revolt') resolveRevolt(s, r, c, ans, policies);
    else if (c.kind === 'crown') resolveCrown(s, r, c, ans, policies);
    else if (c.kind === 'reign') crownBoon(s, r, ans);
    else if (c.kind === 'call') {
      const w = s.wars.find((v) => warKey(v) === c.war), foe = s.realms[c.foe];
      if (w && foe?.alive && !w.a.includes(r.id) && !w.d.includes(r.id)) answerCall(s, r, w, foe, ans || 'refuse', c.zeal);
    }
  }
}
