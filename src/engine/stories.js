// Moments of three more houses (docs/FRAME-story.md §11; the author, 2026-12-31: "pick 3 more
// houses to add [story] to"): Byzantium and Jerusalem of 1100, France of 1347, six each. The
// machinery is moments.js's: once a run, inside a window of years, when the state allows it.
//
// Here an answer carries everything it does, in the fields the screen prints (gold, auth, men,
// truce, loy) and in `fx`; carryOut() below reads the same object. So a card cannot promise what
// the engine does not do. The history's road is the first; the last can always be given. History:
// docs/HISTORY.md, "Three more houses' moments". Every number is D.moments (tuning.js).

import { D } from '../data/tuning.js';
import { FAMILY } from '../data/faiths.js';
import { power, transfer } from './realm.js';
import { canBind } from './diplomacy.js';
import { addAuth, bindTo, boundTo, clamp, isWinter, neighbours, note, provsOf, tied } from './world.js';

/** Who meets which, by era and house. */
export const STORY_KINDS = {
  'era1100:byz': ['devol', 'privilege', 'hosts', 'arrest', 'frontier', 'asen'],
  'era1100:jerusalem': ['adelaide', 'templars', 'fleet', 'unur', 'egypt', 'springs'],
  'era1347:france': ['estates', 'apanage', 'madness', 'murder', 'maid', 'ordinance'],
};
export const STORY_ANSWERS = {
  devol: ['oath', 'march', 'leave'], privilege: ['refuse', 'rivals', 'renew'], hosts: ['ferry', 'oaths', 'shut'],
  arrest: ['seize', 'fine', 'guard'], frontier: ['march', 'forts', 'terms'], asen: ['refuse', 'march', 'grant'],
  adelaide: ['back', 'keep', 'decline'], templars: ['house', 'roads', 'refuse'], fleet: ['pact', 'hire', 'alone'],
  unur: ['march', 'subsidy', 'ally'], egypt: ['march', 'tribute', 'leave'], springs: ['march', 'truce', 'wells'],
  estates: ['grant', 'coin', 'crush'], apanage: ['son', 'crown', 'leave'], madness: ['uncles', 'physicians', 'brother'],
  murder: ['pardon', 'hush', 'justice'], maid: ['trust', 'test', 'send'], ordinance: ['raise', 'princes', 'disband'],
};

const alive = (s, id) => (s.realms[id]?.alive ? s.realms[id] : null);
const atWar = (s, a, b) => s.wars.some((w) => (w.a.includes(a) && w.d.includes(b)) || (w.d.includes(a) && w.a.includes(b)));
const holder = (s, pid) => alive(s, s.prov[pid]?.owner);
const owns = (s, r, pid) => s.prov[pid]?.owner === r.id;
/** The army's share x of today's men, in thousands, to a hundred men (what the card prints). */
const share = (r, x) => Math.max(0.1, Math.round(r.men * x * 10) / 10);

/** The house's moments open this half-year. open, put, pay: moments.js's own. */
export function storiesOf(s, r, era, { open, put, pay }) {
  const T = D.moments, years = T.claimTurns / 2, claim = (x) => `war on ${x} costs no authority for ${years} years`;
  if (r.house === 'byz' && era === 'era1100') byzantium(s, r, T, claim, { open, put, pay });
  if (r.house === 'jerusalem' && era === 'era1100') jerusalem(s, r, T, claim, { open, put, pay });
  if (r.house === 'france' && era === 'era1347') france(s, r, T, claim, { open, put, pay });
}

function byzantium(s, r, T, claim, { open, put, pay }) {
  const antioch = holder(s, 'antioch'), venice = alive(s, 'venice');
  // 1. The oath of Devol (1108): Antioch held by a Latin lord who owes it to the empire.
  if (open('devol') && antioch && antioch.id !== r.id && antioch.over !== r.id && antioch.faith === 'latin' && !antioch.ruler.held) {
    const t = T.devol;
    put('devol', antioch.id, [
      pay({ gold: -t.oathGold, note: `about ${Math.round(100 * t.oathBind)} in 100 that they swear and are bound to you; else the gold is lost`, fx: { bind: [antioch.id, t.oathBind, t.oathLoy] } }, t.oathGold),
      { note: claim('Antioch'), fx: { claim: [antioch.id] } },
      { loy: t.leaveLoy, truce: t.truce, note: 'the loyalty in every province of yours; they will remember the courtesy', fx: { all: true, mind: [[antioch.id, t.favour, 'it left Antioch to us']] } },
    ]);
  }
  // 2. Venice's privileges (1118-1126): a new ruler is asked to renew them.
  if (open('privilege') && venice && venice.over !== r.id && !atWar(s, r.id, 'venice')) {
    const t = T.privilege, rival = alive(s, 'genoa') || alive(s, 'pisa');
    put('privilege', 'venice', [
      { gold: t.duties, loy: -t.raidLoy, note: 'in your coast provinces, which their galleys will raid; Venice will remember it', fx: { coast: true, mind: [['venice', -t.wrong, 'it broke our charter']] } },
      rival ? { gold: t.rivalGold, note: `the same terms to ${rival.id === 'genoa' ? 'Genoa' : 'Pisa'}, who will remember it; so will Venice`, fx: { mind: [['venice', -t.rivalWrong, 'it favoured our rivals'], [rival.id, t.favour, 'it opened its ports to us']] } }
        : { ok: false, why: 'no other sea republic to turn to' },
      { auth: -t.renewAuth, truce: t.truce, note: 'Venice is grateful', fx: { mind: [['venice', t.favour, 'it renewed our charter']] } },
    ]);
  }
  // 3. The crusaders at the walls (1147): a Latin holy war on, its host on the road past the City.
  const host = s.wars.find((w) => w.holy && w.a.some((id) => s.realms[id]?.faith === 'latin'));
  if (open('hosts') && host && owns(s, r, 'constantinople')) {
    const t = T.hosts, lead = host.a.find((id) => s.realms[id]?.faith === 'latin' && id !== r.id), foe = host.d[0];
    if (lead) put('hosts', lead, [
      pay({ gold: -t.ferryGold, note: 'boats and bread; they and the City are both glad of it', loy: t.ferryLoy, fx: { all: true, mind: [[lead, t.favour, 'it carried us over the straits']] } }, t.ferryGold),
      { auth: t.oathAuth, note: `${claim('those they march on')}; the crusaders will remember the oaths you made them take`, fx: { claim: [foe], mind: [[lead, -t.oathWrong, 'it made us swear for our bread']] } },
      { men: share(r, t.shutMen), note: 'men called to the walls; the crusaders will remember it', fx: { mind: [[lead, -t.shutWrong, 'it shut its gates on us']] } },
    ]);
  }
  // 4. The Venetians in the City (1171): whoever rules Venice by then (it is often conquered).
  const doge = holder(s, 'venice');
  if (open('arrest') && doge && doge.id !== r.id && !atWar(s, r.id, doge.id) && owns(s, r, 'constantinople')) {
    const t = T.arrest, town = t.coast.filter((p) => owns(s, r, p) && s.prov[p].dev < D.devMax).sort((a, b) => s.prov[a].dev - s.prov[b].dev || (a < b ? -1 : 1))[0];
    put('arrest', doge.id, [
      { gold: t.seizeGold, auth: t.seizeAuth, infamy: t.infamy, note: 'Venice\'s lord will not forget it, and may make war on you for it', fx: { mind: [[doge.id, -t.wrong, 'it seized our people and their goods']], claimOn: [doge.id] } },
      { gold: t.fineGold, note: `${town ? 'and your poorest harbour town grows richer by one; ' : ''}Venice's lord will remember it`, fx: { ...(town ? { dev: town } : {}), mind: [[doge.id, -t.fineWrong, 'it fined our merchants']] } },
      { auth: -t.guardAuth, loy: t.guardLoy, truce: t.truce, note: 'the loyalty in every province of yours, where they buy; Venice\'s lord will remember it kindly', fx: { all: true, mind: [[doge.id, t.favour, 'it kept our people safe']] } },
    ]);
  }
  // 5. The road to Konya (1176): a Turkish neighbour across the plateau.
  const sultan = neighbours(s, r).filter((x) => x.culture === 'turkic' && !tied(r, x) && !atWar(s, r.id, x.id)).sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
  if (open('frontier') && sultan) {
    const t = T.frontier, line = provsOf(s, r.id).filter((p) => s.prov[p].walls < t.wallsMax && ['nicaea', 'smyrna', 'attaleia', 'trebizond', 'amorium', 'ancyra', 'paphlagonia'].includes(p)).sort((a, b) => s.prov[a].walls - s.prov[b].walls || (a < b ? -1 : 1)).slice(0, 2);
    put('frontier', sultan.id, [
      { men: share(r, t.marchMen), note: claim('them'), fx: { claim: [sultan.id] } },
      line.length ? pay({ gold: -t.fortGold, note: `walls up by one in ${line.length === 1 ? 'your weakest frontier province' : 'your two weakest frontier provinces'}`, fx: { walls: line, max: t.wallsMax } }, t.fortGold) : { ok: false, why: 'the frontier is walled already' },
      { auth: -t.termsAuth, truce: t.truce, note: 'they will remember it', fx: { mind: [[sultan.id, t.favour, 'it kept the peace of the frontier']] } },
    ]);
  }
  // 6. Two brothers in the Haemus (1185): Bulgaria under the empire, and a tax.
  const haemus = ['paristrion', 'sofia'].filter((p) => owns(s, r, p));
  if (open('asen') && haemus.length) {
    const t = T.asen;
    put('asen', haemus[0], [
      { gold: t.taxGold, auth: t.refuseAuth, loy: -t.refuseLoy, note: 'in the Bulgarian provinces', fx: { at: haemus } },
      { men: -t.marchMen, loy: t.marchLoy, note: 'the loyalty in the Bulgarian provinces, for fear', fx: { at: haemus } },
      { auth: -t.grantAuth, loy: t.grantLoy, note: 'in the Bulgarian provinces', fx: { at: haemus } },
    ]);
  }
}

function jerusalem(s, r, T, claim, { open, put, pay }) {
  const sicily = alive(s, 'sicily'), venice = alive(s, 'venice');
  // 1. A rich widow from Sicily (1113-1117).
  if (open('adelaide') && sicily && r.ruler.sex !== 'f' && !tied(r, sicily) && !atWar(s, r.id, 'sicily')) {
    const t = T.adelaide;
    put('adelaide', 'sicily', [
      { gold: t.dowry, note: 'and she is sent home when it is spent; Sicily will not forget it', fx: { mind: [['sicily', -t.wrong, 'it robbed our lady and sent her home']] } },
      { gold: t.keepGold, auth: -t.keepAuth, note: 'the bishops call it no marriage; your houses are tied by blood', fx: { tie: 'sicily' } },
      { auth: t.declineAuth, note: 'the patriarch approves' },
    ]);
  }
  // 2. Nine knights and a vow (c. 1119-1120).
  if (open('templars')) {
    const t = T.templars;
    put('templars', null, [
      { men: share(r, t.houseMen), loy: -t.houseLoy, note: 'the loyalty in every province of yours: the lords wonder whose men they are', fx: { all: true } },
      { loy: t.roadLoy, note: 'every province of yours, the pilgrim roads being safe', fx: { all: true } },
      { auth: t.refuseAuth, note: 'every sword in the kingdom stays the crown\'s' },
    ]);
  }
  // 3. The doge's fleet (1123-1124): a port of the coast in another faith's hands.
  const port = ['tyre', 'ascalon', 'acre'].find((p) => { const h = holder(s, p); return h && h.id !== r.id && h.over !== r.id && FAMILY[h.faith] !== FAMILY[r.faith] && !tied(r, h); });
  if (open('fleet') && venice && port) {
    const t = T.fleet, h = holder(s, port);
    put('fleet', port, [
      { men: share(r, t.pactMen), auth: -t.pactAuth, note: `a third of the town for Venice; ${claim('its lord')}`, fx: { claim: [h.id], mind: [['venice', t.favour, 'it gave us a third of a city']] } },
      pay({ gold: -t.hireGold, men: share(r, t.hireMen), note: claim('its lord'), fx: { claim: [h.id] } }, t.hireGold),
      { gold: t.aloneGold, note: 'what the fleet pays for its winter in your harbours' },
    ]);
  }
  // 4. Damascus, ally or prize (1140, 1148).
  const dam = holder(s, 'damascus');
  if (open('unur') && dam && dam.id !== r.id && dam.over !== r.id && !atWar(s, r.id, dam.id) && FAMILY[dam.faith] !== FAMILY[r.faith]) {
    const t = T.unur;
    put('unur', dam.id, [
      { men: share(r, t.marchMen), note: claim('them'), fx: { claim: [dam.id], mind: [[dam.id, -t.wrong, 'it turned on its ally']] } },
      { gold: t.subsidy, note: 'the price of your knights, this once' },
      { truce: t.truce, note: 'they will remember it', fx: { mind: [[dam.id, t.favour, 'it stood with us']] } },
    ]);
  }
  // 5. The road to Cairo (1163-1169).
  const nile = holder(s, 'cairo');
  if (open('egypt') && nile && nile.id !== r.id && nile.over !== r.id && !atWar(s, r.id, nile.id) && FAMILY[nile.faith] !== FAMILY[r.faith]) {
    const t = T.egypt;
    put('egypt', nile.id, [
      { men: share(r, t.marchMen), loy: -t.marchLoy, note: `the loyalty in every province of yours, stripped of its knights; ${claim('them')}`, fx: { all: true, claim: [nile.id] } },
      { gold: t.tribute, note: 'they will remember it', fx: { mind: [[nile.id, -t.wrong, 'it took tribute from us']] } },
      { truce: t.truce, loy: t.leaveLoy, note: 'the loyalty in every province of yours', fx: { all: true } },
    ]);
  }
  // 6. The springs of Hattin (1187): a stronger lord of the other faith on the border.
  const foe = neighbours(s, r).filter((x) => FAMILY[x.faith] === 'muslim' && !tied(r, x) && power(s, x) > T.springs.stronger * power(s, r)).sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
  if (open('springs') && foe && owns(s, r, 'jerusalem')) {
    const t = T.springs;
    put('springs', foe.id, [
      { note: `about ${Math.round(100 * t.win)} in 100: they lose a quarter of their army and you gain ${t.winAuth} authority; else you lose ${t.loseMen}% of yours, and ${t.loseAuth} authority`, fx: { field: [foe.id, t.win, t.winAuth, t.loseMen, t.loseAuth] } },
      pay({ gold: -t.truceGold, truce: t.truce }, t.truceGold),
      { loy: -t.wellsLoy, men: share(r, t.wellsMen), note: 'the loyalty in every province of yours, watching the farms burn from the walls', fx: { all: true } },
    ]);
  }
}

function france(s, r, T, claim, { open, put, pay }) {
  const vassals = boundTo(s, r.id).filter((x) => x.alive);
  // 1. The Estates and the tax (1355-1358).
  if (open('estates')) {
    const t = T.estates;
    put('estates', null, [
      { gold: t.grantGold, auth: -t.grantAuth, loy: t.grantLoy, note: 'every province of yours; the Estates name the men who spend it', fx: { all: true } },
      { gold: t.coinGold, loy: -t.coinLoy, note: 'every province of yours: the new coin is half copper', fx: { all: true } },
      { auth: t.crushAuth, loy: -t.crushLoy, note: 'in Paris', fx: { at: [r.capital] } },
    ]);
  }
  // 2. A duchy without a duke (1361-1363).
  const duke = alive(s, 'burgundy');
  if (open('apanage') && duke && duke.over === r.id) {
    const t = T.apanage;
    put('apanage', 'burgundy', [
      { note: `a son of the crown holds it: your houses tied by blood, their loyalty up by ${t.sonLoy}`, fx: { tie: 'burgundy', vassal: ['burgundy', t.sonLoy] } },
      { auth: -t.crownAuth, note: `the duchy joins your own land; every other vassal's loyalty down by ${t.crownLoy}`, fx: { annex: 'burgundy', vassals: -t.crownLoy } },
      { gold: t.leaveGold, note: 'the heirs pay for their inheritance' },
    ]);
  }
  // 3. The king's illness (1392).
  if (open('madness') && !r.regent && r.ruler.age >= 18 && !r.ruler.held) {
    const t = T.madness, ill = `your ruler's gifts fall by ${t.dull}`;
    put('madness', null, [
      { auth: -t.unclesAuth, note: `${ill}; the princes share the council, and your vassals' loyalty rises by ${t.unclesLoy}`, fx: { dull: t.dull, vassals: t.unclesLoy } },
      pay({ gold: -t.cureGold, note: `about ${Math.round(100 * t.cure)} in 100 that it passes; else ${ill}`, fx: { dull: t.dull, cure: t.cure } }, t.cureGold),
      { auth: t.brotherAuth, note: `${ill}; one hand on the seal, and your vassals' loyalty falls by ${t.brotherLoy}`, fx: { dull: t.dull, vassals: -t.brotherLoy } },
    ]);
  }
  // 4. Murder in the rue Vieille du Temple (1407): the greatest vassal's man did it.
  const great = vassals.slice().sort((a, b) => power(s, b) - power(s, a) || (a.id < b.id ? -1 : 1))[0];
  if (open('murder') && great) {
    const t = T.murder;
    put('murder', great.id, [
      { auth: -t.pardonAuth, note: `their loyalty up by ${t.pardonLoy}`, fx: { vassal: [great.id, t.pardonLoy] } },
      pay({ gold: -t.hushGold, note: `pensions for the widow; every vassal's loyalty up by ${t.hushLoy}`, fx: { vassals: t.hushLoy } }, t.hushGold),
      { auth: t.justiceAuth, note: `their loyalty down by ${t.justiceLoy}; ${claim('them')}`, fx: { vassal: [great.id, -t.justiceLoy], claim: [great.id] } },
    ]);
  }
  // 5. A girl from Lorraine (1429): a war against the English, or French land in their hands.
  const english = alive(s, 'england');
  if (open('maid') && english && (atWar(s, r.id, 'england') || Object.entries(s.stats?.startOwner || {}).some(([p, o]) => o === 'france' && s.prov[p]?.owner === 'england') || neighbours(s, r).some((x) => x.id === 'england'))) {
    const t = T.maid;
    put('maid', 'england', [
      { men: share(r, t.trustMen), auth: -t.trustAuth, note: claim('England'), fx: { claim: ['england'] } },
      { loy: t.testLoy, note: 'every province of yours, once the doctors have heard her', fx: { all: true } },
      { auth: t.sendAuth, note: 'the captains keep their commands' },
    ]);
  }
  // 6. The king's own companies (1439-1445).
  if (open('ordinance')) {
    const t = T.ordinance;
    put('ordinance', null, [
      pay({ gold: -t.raiseGold, men: share(r, t.raiseMen), auth: t.raiseAuth, note: `every vassal's loyalty down by ${t.raiseLoy}`, fx: { vassals: -t.raiseLoy } }, t.raiseGold),
      { auth: -t.princesAuth, note: `every vassal's loyalty up by ${t.princesLoy}`, fx: { vassals: t.princesLoy } },
      { gold: t.disbandGold, men: -t.disbandMen, loy: t.disbandLoy, note: 'the loyalty in every province of yours, rid of them', fx: { all: true } },
    ]);
  }
}

/** Carry out an answer: gold and authority were paid by matters.js; this is the rest of it. */
export function carryOut(s, r, mt, a, rng, remember) {
  const T = D.moments, fx = a.fx || {}, claims = [...(fx.claim || [])];
  if (a.men > 0) r.men += a.men;
  if (a.men < 0) r.men *= 1 + a.men / 100;
  if (a.infamy) r.infamy = (r.infamy || 0) + a.infamy;
  if (a.truce && alive(s, mt.at)) { const k = [r.id, mt.at].sort().join('|'); s.truce[k] = Math.max(s.truce[k] ?? -1, s.t + a.truce); }
  if (a.loy) for (const p of fx.at || (fx.coast ? D.moments.privilege.coast : provsOf(s, r.id))) if (owns(s, r, p)) s.prov[p].loy = clamp(s.prov[p].loy + a.loy, 0, 100);
  for (const id of claims) if (alive(s, id)) (r.claims ||= {})[id] = Math.max(r.claims?.[id] ?? 0, s.t + T.claimTurns);
  for (const id of fx.claimOn || []) if (alive(s, id)) (s.realms[id].claims ||= {})[r.id] = s.t + T.claimTurns;
  for (const [id, v, why] of fx.mind || []) if (alive(s, id)) remember(s.realms[id], v, why);
  if (fx.bind) { const [id, chance, loy] = fx.bind, x = alive(s, id); if (x && !x.over && canBind(s, r, x) && rng.chance(chance)) { bindTo(s, x, r.id, loy); note(s, r, 'bound', { who: id }); } }
  if (fx.tie && alive(s, fx.tie)) s.realms[fx.tie].ties[r.id] = r.ties[fx.tie] = s.t + D.tieTurns;
  if (fx.vassal && alive(s, fx.vassal[0])) { const x = s.realms[fx.vassal[0]]; x.loy = clamp(x.loy + fx.vassal[1], 0, 100); }
  if (fx.walls) for (const p of fx.walls) if (owns(s, r, p)) s.prov[p].walls = Math.min(s.prov[p].walls + 1, fx.max);
  if (fx.dev && owns(s, r, fx.dev)) s.prov[fx.dev].dev = Math.min(D.devMax, s.prov[fx.dev].dev + 1);
  if (fx.annex) { const x = alive(s, fx.annex); if (x && x.over === r.id) for (const p of provsOf(s, x.id).slice()) transfer(s, p, r.id); }
  if (fx.vassals) for (const x of boundTo(s, r.id)) x.loy = clamp(x.loy + fx.vassals, 0, 100);
  if (fx.dull && !(fx.cure && rng.chance(fx.cure))) for (const g of ['mar', 'stw', 'dip']) r.ruler[g] = Math.max(1, r.ruler[g] - fx.dull);
  if (fx.field) {
    const [id, win, up, men, down] = fx.field, x = alive(s, id);
    if (rng.chance(win)) { if (x) x.men *= 0.75; addAuth(r, up); } else { r.men *= 1 - men / 100; addAuth(r, -down); }
  }
}
