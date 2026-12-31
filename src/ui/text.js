// The season's report in words: one sentence for each thing the engine recorded. The numbers
// are the engine's; this file only says them.

import { placeName } from '../engine/game.js';
import { LINES } from '../data/matters.text.js';

/** Each matter's title and the words for its answers. {name} is the province, realm or order. */
/** Men, counted in full (the author, 2026-12-29); the engine counts in thousands. */
export const men = (k) => (k < 1 ? Math.round(k * 100) * 10 : Math.round(k * 10) * 100).toLocaleString('en');
export const MATTER = {
  debt: { title: 'The treasury is empty', answers: { borrow: 'Borrow from the merchants', plate: 'Melt down the plate', disband: 'Send men home' } },
  unrest: { title: 'Unrest in {name}', answers: { garrison: 'Send a garrison', grant: 'Grant them privileges', ignore: 'Let it be' } },
  threat: { title: '{name} {masses|mass} on the border', answers: { levy: 'Raise the levy', bribe: 'Send gifts for peace', ignore: 'Watch and wait' } },
  vassal: { title: '{name} {wavers|waver}', answers: { gift: 'Send a gift', demand: 'Demand obedience', ignore: 'Ignore it' } },
  offer: { title: 'A match from {name}', answers: { accept: 'Accept', dowry: 'Accept, with a dowry', decline: 'Decline' } },
  merchants: { title: 'Merchants of {name}', answers: { charter: 'Grant a charter', tax: 'Tax them', refuse: 'Send them away' } },
  order: { title: '{name} seeks a patron', answers: { patron: 'Become its patron', decline: 'Decline' } },
  raid: { title: 'A raid into {name}', answers: { allow: 'Give leave', forbid: 'Forbid it' } },
  call: { title: 'A holy war is being preached', answers: { preach: 'Preach it at court', quiet: 'Keep the court quiet' } },
  rumours: { title: 'Rumours about your {name}', answers: { dismiss: 'Dismiss them', bribe: 'Buy their loyalty', trust: 'Trust them' } },
  clergy: { title: 'The men of religion', answers: { endow: 'Endow them', tithe: 'Tax their estates', ignore: 'Keep out of it' } },
  see: { title: 'A see falls vacant', answers: { appoint: 'Name your own man', defer: 'Leave it to the church', sell: 'Let the richest candidate have it' } },
  famine: { title: 'The harvest fails in {name}', answers: { grain: 'Send grain', remit: 'Forgive their taxes', ignore: 'Let them manage' } },
  pilgrims: { title: 'Pilgrims on the road', answers: { escort: 'Give them an escort', toll: 'Make them pay the toll', ignore: 'Let them pass' } },
  relic: { title: 'A relic for sale', answers: { buy: 'Buy it for the cathedral', decline: 'Send the seller away' } },
  heresy: { title: 'A preacher in {name}', answers: { suppress: 'Arrest him', debate: 'Let the chaplain answer him', tolerate: 'Let him preach' } },
  sect: { title: 'The sect in {name} has grown', answers: { root: 'Root it out', accommodate: 'Come to terms with it' } },
  refugee: { title: 'An exile from {name}', answers: { shelter: 'Give him shelter', hand: 'Hand him back', away: 'Send him on his way' } },
  claimant: { title: 'The exile from {name} asks for an army', answers: { back: 'Back his claim', refuse: 'Refuse him' } },
  loan: { title: 'Bankers offer a loan', answers: { take: 'Take the loan', decline: 'Decline' } },
  creditors: { title: 'The bankers want their money', answers: { pay: 'Pay them off', concession: 'Grant them tolls instead', default: 'Refuse to pay' } },
  feud: { title: 'A feud: {name}', answers: { judge: 'Judge between them', side: 'Take the first side', ignore: 'Let them fight it out' } },
  feast: { title: 'A great feast and games', answers: { host: 'Hold them', decline: 'Not this year' } },
  bastard: { title: 'A claim of royal blood', answers: { acknowledge: 'Acknowledge him', pension: 'Pay him to go quietly', deny: 'Deny him' } },
  pretender: { title: 'A pretender in {name}', answers: { crush: 'Crush him', buy: 'Buy his men away', ignore: 'Ignore him' } },
  fire: { title: 'Fire in {name}', answers: { rebuild: 'Rebuild from the treasury', corvee: 'Make the townsmen rebuild it', let: 'Let it stand ruined' } },
  scholars: { title: 'Scholars seek a patron', answers: { patron: 'Take them in', decline: 'Decline' } },
  // A captive (the engine's captive.js): the captor's matter, the captive realm's, and a ransom owed.
  captive: { title: 'A prisoner from {name}', answers: { ransom: 'Name a ransom', terms: 'Ask land for him', keep: 'Keep him' } },
  ransom: { title: 'Held by {name}', answers: { pay: 'Pay the ransom', instal: 'Pay it by instalments', cede: 'Give the land', crown: 'Crown the heir', leave: 'Leave him there' } },
  owed: { title: 'The ransom owed to {name}', answers: { pay: 'Pay the rest now', default: 'Refuse to pay' } },
  // The Pestilence (the engine's plague.js; docs/FRAME-plague.md §4).
  ports: { title: 'The pestilence in the port across from {name}', answers: { close: 'Close the ports', trade: 'Keep trading' } },
  court: { title: 'The pestilence in {name}, where the court sits', answers: { leave: 'The court leaves the city', stay: 'The ruler stays' } },
  wages: { title: 'The labourers of {name} ask for higher wages', answers: { hold: 'Hold wages by law', free: 'Grant freedoms for service', rise: 'Let wages rise' } },
  penitents: { title: 'Penitents on the roads of {name}', answers: { lead: 'Lead the processions', forbid: 'Forbid them' } },
  // The late century of 1347 (the engine's late.js; docs/FRAME-late1347.md).
  company: { title: 'A free company in {name}', answers: { send: 'Pay them to move on', hire: 'Take them into your pay', fight: 'Ride out against them' } },
  obey: { title: 'Two popes', answers: { rome: 'Obey the pope in Rome', avignon: 'Obey the pope in Avignon', wait: 'Wait a year' } },
  council: { title: 'The council to end the Schism', answers: { send: 'Send envoys', keep: 'Keep the gold' } },
  depose: { title: 'The other pope, in {name}', answers: { depose: 'Depose him', leave: 'Leave him be' } },
  // A thread's third beat (FRAME-story §10 B).
  restore: { title: 'The exile and {name}', answers: { throne: 'Set him on its throne', pension: 'Keep him at court', keep: 'Keep the land, send him away' } },
  landask: { title: 'Your son asks for {name}', answers: { fief: 'Grant it as a fief', council: 'A seat on the council', refuse: 'Refuse him' } },
  bishop: { title: 'The sect of {name} asks for a bishop', answers: { recognise: 'Recognise it', suppress: 'Suppress it', spread: 'Let it be' } },
  // The Papacy (FRAME-papacy).
  rome: { title: 'Rome in your hands', answers: { ownpope: 'A pope of your own', terms: 'Make terms with the pope', hold: 'Hold the city' } },
  romeback: { title: 'The pope asks for Rome', answers: { return: 'Give Rome back', refuse: 'Keep it' } },
  inheritance: { title: 'What the old reign left', answers: { bankers: 'Pay the bankers first', war: 'Rally the army', thread: 'Send for the one who waits', claim: 'Press the old claim', fresh: 'Begin afresh' } },
  // Sicily's moments (the engine's moments.js; docs/FRAME-story.md §10 A).
  heirless: { title: '{name} without a grown heir', answers: { take: 'Sail and take it', buy: 'Buy the barons', recognise: 'Recognise the new duke' } },
  antipope: { title: 'A crown from the other pope', answers: { antipope: 'Take the crown from the other pope', buy: 'Buy the true pope\'s blessing', wait: 'Wait for the true pope' } },
  popetaken: { title: 'The pope in your hands', answers: { bless: 'Free him for his blessing', hold: 'Hold him for ransom', free: 'Let him go' } },
  africa: { title: 'Across the sea to {name}', answers: { take: 'Take the coast', tribute: 'Make them pay tribute', trade: 'Trade only' } },
  greece: { title: 'The crusade passes Greece', answers: { raid: 'Raid Thebes and Corinth', corfu: 'Take Corfu', home: 'Stay at home' } },
  benevento: { title: 'Terms with {name}', answers: { terms: 'Make terms', pay: 'Pay for peace', fight: 'Hold out' } },
  admiral: { title: 'The barons against your {name}', answers: { barons: 'Let the barons have him', keep: 'Keep him', dismiss: 'Dismiss him' } },
  africarise: { title: 'The African towns rise', answers: { letgo: 'Let them go', hold: 'Hold them at a cost', fortify: 'Fortify the strongest' } },
  lastheir: { title: 'A daughter to inherit', answers: { kinsman: 'The kinsman after you', emperor: 'Marry her to a great house', home: 'Keep her the heir' } },
  // Byzantium, Jerusalem, and France of 1347 (the engine's stories.js).
  devol: { title: 'The lord of Antioch and his oath', answers: { oath: 'Have him swear to you', march: 'Claim the city', leave: 'Leave it to him' } },
  privilege: { title: 'Venice asks for its charter', answers: { refuse: 'Refuse to renew it', rivals: 'Open the ports to its rivals', renew: 'Renew it' } },
  hosts: { title: 'The crusaders at the walls', answers: { ferry: 'Ferry them over the straits', oaths: 'Bread for oaths', shut: 'Shut the gates' } },
  arrest: { title: 'The Venetians in the City', answers: { seize: 'Arrest them all', fine: 'Fine them', guard: 'Keep their quarter safe' } },
  frontier: { title: 'The road across the plateau', answers: { march: 'March on them', forts: 'Build up the forts', terms: 'Keep the peace' } },
  asen: { title: 'Two brothers from the Haemus', answers: { refuse: 'Refuse them and take the tax', march: 'Send troops', grant: 'Grant what they ask' } },
  adelaide: { title: 'A rich widow from Sicily', answers: { back: 'Marry her for the dowry', keep: 'Marry her and keep her', decline: 'Decline the match' } },
  templars: { title: 'Nine knights and a vow', answers: { house: 'Give them a wing of the palace', roads: 'Set them to guard the roads', refuse: 'Refuse them' } },
  fleet: { title: 'The doge\'s fleet, and {name}', answers: { pact: 'Promise a third of the city', hire: 'Hire the fleet', alone: 'Sell them a winter\'s harbour' } },
  unur: { title: 'Ally or prize', answers: { march: 'March on them', subsidy: 'Sell them your knights', ally: 'Keep the alliance' } },
  egypt: { title: 'The road to Cairo', answers: { march: 'March on the Nile', tribute: 'Take their tribute', leave: 'Stay at home' } },
  springs: { title: 'An army at the springs', answers: { march: 'March to meet them', truce: 'Buy a truce', wells: 'Stay by your own wells' } },
  estates: { title: 'The Estates and the tax', answers: { grant: 'Take their grant and their terms', coin: 'Strike a poorer coin', crush: 'Send them home' } },
  apanage: { title: 'A duchy without a duke', answers: { son: 'Give it to a son of the crown', crown: 'Keep it for the crown', leave: 'Sell it to the next heir' } },
  madness: { title: 'A sickness of the mind', answers: { uncles: 'Let the princes govern', physicians: 'Send for physicians', brother: 'One hand on the seal' } },
  murder: { title: 'Murder in the street', answers: { pardon: 'Pardon the duke behind it', hush: 'Pay for quiet', justice: 'Bring the duke to justice' } },
  maid: { title: 'A girl from Lorraine', answers: { trust: 'Give her an army', test: 'Have the doctors question her', send: 'Send her home' } },
  ordinance: { title: 'The king\'s own companies', answers: { raise: 'Pay a standing army', princes: 'Leave it to the princes', disband: 'Send the soldiers home' } },
};
/** What happened at each of a house's moments: behind a tap on its card, so the history's road is
 *  not marked before the answer. Only what docs/HISTORY.md marks checked. */
export const PAST = {
  heirless: 'Duke William of Apulia died childless in 1127. Roger of Sicily claimed the duchy, a league of barons rose against him and failed, and the pope invested him duke at Benevento in August 1128.',
  antipope: 'Roger backed Anacletus, the rival pope, who made him king by a bull of September 1130; he was crowned at Palermo on Christmas Day 1130.',
  popetaken: 'Innocent II, the pope Roger had not backed, was taken by Roger\'s son, and invested Roger king at Mignano on 25 July 1139.',
  africa: 'Roger\'s fleets took Tripoli in 1146 and Mahdia in 1148.',
  greece: 'In the autumn of 1147, during the Second Crusade, Roger\'s fleet took Corfu and plundered Thebes and Corinth.',
  benevento: 'By the Treaty of Benevento, 18 June 1156, Pope Adrian IV recognised William I over Sicily, Apulia, Calabria and Campania.',
  admiral: 'Maio of Bari, William I\'s admiral, was killed in Palermo on 10 November 1160 by barons led by Matthew Bonnellus; they stormed the palace after.',
  africarise: 'The African towns rose in 1156 and 1157; the Almohads took Mahdia in 1160.',
  lastheir: 'Constance was the heir. The barons crowned Tancred of Lecce in 1189; after he died, Henry VI, her husband, took Palermo and was crowned there at Christmas 1194.',
  devol: 'Bohemond of Antioch attacked the empire in 1107, was beaten at Dyrrachium, and at Devol in September 1108 swore to hold Antioch as the emperor\'s man. His nephew Tancred, who held the city, refused to give effect to it.',
  privilege: 'John II refused to renew Venice\'s charter when he came to the throne. Venetian fleets raided the empire\'s islands and coasts from 1122, and in August 1126 he restored it.',
  hosts: 'In September 1147, during the Second Crusade, the German army came to blows with the emperor\'s troops outside Constantinople, and was then ferried across to Asia.',
  arrest: 'On 12 March 1171 Manuel I had the Venetians across the empire arrested and their goods seized. The fleet the doge sent against him achieved nothing.',
  frontier: 'Manuel I marched on Konya in 1176 and was beaten in the pass of Myriokephalon on 17 September. The sultan asked that the forts of Dorylaion and Soublaion be pulled down.',
  asen: 'In 1185 a tax was raised for Isaac II\'s wedding. Asen and Peter brought him a petition at Kypsela and were refused. Their rising became the Second Bulgarian Empire.',
  adelaide: 'Baldwin I married Adelaide of Sicily about 1113 for her dowry, though his wife was living. The marriage was annulled in 1117 and she went home. Her son Roger II never forgave the kingdom.',
  templars: 'About 1120 Baldwin II gave Hugh of Payns and his companions a wing of the royal palace on the Temple Mount, from which the Templars took their name.',
  fleet: 'By a treaty of 1123 Venice was promised a third of Tyre and of Ascalon for its fleet. Tyre fell in July 1124.',
  unur: 'Jerusalem and Unur of Damascus were allies in 1140. In July 1148 the Second Crusade besieged Damascus for a few days, and failed.',
  egypt: 'King Amalric went into Egypt again and again between 1163 and 1169. In January 1169 Shirkuh took it for Nur ad-Din.',
  springs: 'On 4 July 1187, against Raymond of Tripoli\'s advice, the army marched from its water to relieve Tiberias, and was destroyed at Hattin. Jerusalem fell on 2 October.',
  estates: 'With John II a prisoner after Poitiers, the Estates forced the Great Ordinance on his son in March 1357. Étienne Marcel, who led Paris, was killed on 31 July 1358.',
  apanage: 'Burgundy came to the crown when its young duke died, and John II gave it to his youngest son, Philip the Bold, in 1363.',
  madness: 'In August 1392, riding near Le Mans, Charles VI turned on his own men. The illness came and went for the rest of his reign, and the princes fought over who should govern.',
  murder: 'Louis of Orléans was murdered in Paris on 23 November 1407, on the order of John the Fearless, duke of Burgundy. The civil war that followed lasted until 1435.',
  maid: 'Joan of Arc reached the dauphin at Chinon early in 1429. The siege of Orléans was lifted on 8 May, and he was crowned at Reims on 17 July.',
  ordinance: 'An ordinance of November 1439 kept the raising of soldiers for the king; princes rose against him in 1440. In May 1445 he set up standing companies, paid by the crown.',
};
// Research and buildings (src/data/advances.js, buildings.js): names, and the words for what they do.
export const ADV = {
  lance: 'The couched lance', crossbow: 'The crossbow', keeps: 'Stone keeps', trebuchet: 'The counterweight trebuchet', greekfire: 'Greek fire',
  threefield: 'Three fields and the heavy plough', watermill: 'Water mills', clearing: 'Clearing the waste', windmill: 'The post windmill', irrigation: 'Irrigation and the noria',
  commenda: 'The commenda', fairs: 'The great fairs', paper: 'Paper', credit: 'Letters of credit', compass: 'The compass',
  law: 'Roman and canon law', schools: 'The schools', translation: 'Translation from the Arabic', madrasa: 'The madrasa', reckoning: 'Arabic reckoning',
  // 1347's tree.
  longbow: 'The longbow', plate: 'Plate armour', pike: 'The pike square', bombard: 'The great bombards', janissary: 'The Janissaries',
  pasture: 'Sheep on the empty fields', drainage: 'Dykes and polders', fulling: 'Fulling mills', quarantine: 'Quarantine', mining: 'Deep mines',
  doubleentry: 'Double-entry books', bills: 'Bills of exchange', insurance: 'Sea insurance', kontor: 'The counting houses', carrack: 'The carrack',
  universities: 'The universities', chancery: 'A written chancery', clocks: 'The striking clock', humanism: 'The humanists',
};
// The laws of succession (FRAME-envoys §1): their names and what each does, in words.
export const LAW = {
  part: { name: 'Partition', heir: 'The eldest son is heir. Up to two younger grown sons each take a share on the edge of the realm, as a realm of the house bound to him; he keeps the capital and at least half.',
    good: 'Less to hold at the death, so the shock is smaller; the shares fight beside the crown; no son is left with nothing.', bad: 'Land leaves the realm at every death, counting a third in Legacy, and a share breaks away when its loyalty falls.' },
  sen: { name: 'Seniority', heir: 'The eldest grown man of the house inherits: a brother or an uncle before a son.',
    good: 'No child on the throne, and no regency.', bad: "The ruler's sons are passed over while their uncles live, and a son passed over may rise." },
  des: { name: 'Designation', heir: 'The son the ruler names inherits; the eldest if none is named.',
    good: 'The ablest son, not the eldest.', bad: 'Naming costs authority, and an elder son passed over grows restless and may rise.' },
  eld: { name: "The eldest son's law", heir: 'The eldest son inherits, then the eldest daughter.',
    good: 'The realm passes whole.', bad: 'The shock at the death is the largest, and younger grown sons with no place grow restless faster.' },
};
export const BRANCH = { war: 'War', land: 'Land', trade: 'Trade', learning: 'Learning' };
export const BLD = {
  market: 'Market', mill: 'Mill', muster: 'Muster field', stables: 'Stables', keep: 'Keep', harbour: 'Harbour', church: 'Church',
  monastery: 'Monastery', school: 'School', granary: 'Granary', grange: 'Cistercian grange', cathedral: 'Cathedral school',
  silk: 'Silk workshop', pronoia: 'Pronoia grant', madrasa: 'Madrasa', caravanserai: 'Caravanserai', irrigation: 'Irrigation works', pastures: 'Horse pastures',
  lazaretto: 'Lazaretto', staple: 'Wool staple',
};
const pct = (v) => `+${Math.round(v * 100)}%`;
const TYPE_WORD = { heavy: 'heavy horse', archer: 'archers and crossbowmen', light: 'light horse', spear: 'spearmen' };
/** One effect of an advance or a building, in words: { k, v } from the engine's view. */
export function fxWords({ k, v }) {
  switch (k) {
    case 'income': return `income ${pct(v)}`;
    case 'levy': return `levy ${pct(v)}`;
    case 'growth': return `growth ${pct(v)}`;
    case 'trade': return `trade ${pct(v)}`;
    case 'tradeGold': return `+${v} gold a half-year in trade`;
    case 'research': return `research ${pct(v)}`;
    case 'scholars': return `+${v} research a half-year`;
    case 'auth': return `authority +${v} a year`;
    case 'loy': return `loyalty +${v}`;
    case 'loySame': return `loyalty +${v} where they share your faith`;
    case 'loyMuslim': return `loyalty +${v} in Muslim land`;
    case 'vassal': return `vassals' loyalty +${v}`;
    case 'walls': return `walls count +${v} in a siege`;
    case 'wallMax': return `walls can rise ${v} higher`;
    case 'siege': return `your sieges ${pct(v)} faster`;
    case 'hold': return `${pct(v)} slower to besiege`;
    case 'venture': return `ventures pay ${pct(v)}`;
    case 'orderCost': return `patronage ${Math.round(v * 100)}% cheaper`;
    case 'slots': return `+${v} regiment`;
    case 'plague': return `the plague comes in ${Math.round(-v * 100)}% less readily`;
    case 'learned': return 'learning enough to change the law of succession';
    default: return TYPE_WORD[k] ? `${TYPE_WORD[k]} ${pct(v)} sharper` : `${k} ${v}`;
  }
}
const LINE = Object.fromEntries(Object.values(LINES).flat());
/** A matter's authored line, with its names filled in; empty when the deck ran dry. */
export const lineOf = (m) => (m.line && LINE[m.line] ? LINE[m.line].replace(/\{place\}|\{realm\}|\{order\}/g, m.name || '') : '');
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// A realm named for its people ("the Fatimids", "the Banu Ammar") takes a plural verb; three
// names with "the" are one thing (the baseline cards read "The Fatimids bargains").
export const plural = (n) => /^the /i.test(n) && !/^the (Empire|Papacy|Hejaz)$/i.test(n);
export const verb = (n, one, many) => (plural(n) ? many : one);
const ORDER = { temple: 'the Temple', hospital: 'the Hospital' };
// A title with its name put in, and {one|many} chosen by whether that name is plural.
// How a captive came home (captive.js free).
const FREED = { ransomed: 'for the ransom paid in full', instalments: 'on the first instalment of the ransom', ceded: 'for the land given', escaped: 'from captors who are no more' };
const fill = (t, n) => t.replace('{name}', n).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, one, many) => verb(n, one, many));
export const titleOf = (m) => cap(fill(MATTER[m.kind].title, m.name || ''));
/** What an answer costs and does, from the engine's numbers. */
export function effects(a) {
  const out = [];
  const sign = (x) => (x > 0 ? `+${x}` : `−${-x}`);
  if (a.gold && !a.every) out.push(`${sign(a.gold)} gold`);
  if (a.every) out.push(`+${a.gold} gold a half-year for ${a.turns / 2} years`);
  if (a.pay) out.push(`then −${a.pay} a half-year for ${a.turns / 2} years`);
  if (a.auth) out.push(`${sign(a.auth)} authority`);
  if (a.loy) out.push(`${sign(a.loy)} loyalty`);
  if (a.men && a.men > 0) out.push(`+${men(a.men)} men`);
  if (a.men && a.men < 0) out.push(`−${-a.men}% of the army`);
  if (a.truce) out.push(`no war between you for ${a.truce / 2} years`);
  if (a.zeal) out.push(`${sign(a.zeal)} zeal`);
  if (a.infamy) out.push('your neighbours grow warier');
  if (a.upkeep) out.push(`then −${a.upkeep} gold a half-year; ${men(a.chapter)} knights at home`);
  if (a.note) out.push(a.note);
  return out.length ? out.join('; ') : 'nothing now';
}

const WHAT = { deal: 'The deal', law: 'The change of law', name: 'Naming the heir', family: 'Placing a child', pact: 'The pact', lane: 'Ships or caravans', raise: 'Raising a building', recruit: 'Recruiting', refill: 'Refilling', rebel: 'The rising', venture: 'The venture', charter: 'The charter', appoint: 'The appointment', answer: 'Your answer at court', build: 'Building', walls: 'Raising walls', piety: 'Gifts and piety', post: 'The trading post', patron: 'Patronage', war: 'War', marry: 'The marriage', vassalize: 'The offer of vassalage', integrate: 'Folding in', peace: 'Peace' };
const ANSWER = { half: 'sent half your army', tenth: 'sent a tenth of your army', refuse: 'refused, and your authority suffered for it', home: 'fought your own frontier under the banner instead', auto: 'answered' };
const FAITH = { latin: 'Latin Christendom', sunni: 'the Sunni princes', orthodox: 'Byzantium', shia: 'the Shia' };

const TASK_DONE = { court: 'courting a house', calm: 'calming a vassal', claim: 'pressing a claim', drill: 'drilling the levy', scout: 'scouting', lead: 'leading the army', collect: 'collecting', build: 'overseeing building', settle: 'settling a province', preach: 'preaching', clergy: 'winning the clergy', ease: 'easing a province' };
/** A season's events as the report reads them: a matter left unanswered and the answer then
 *  taken for it are one line, not two ("No answer was given: Serbia wavers." then "Serbia
 *  wavers: Ignore it." read as two things that happened). */
export function fold(evs) {
  const out = [];
  for (let i = 0; i < evs.length; i++) {
    const e = evs[i], n = evs[i + 1];
    if (e.kind === 'matter lapsed' && n?.kind === 'matter' && n.matter === e.matter && n.at === e.at) { out.push({ ...n, lapsed: true }); i++; } else out.push(e);
  }
  return out;
}
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const many = (n, one, more) => `${WORD[n] ?? n} ${n === 1 ? one : more}`;
/** One sentence for one event. name(id) gives a realm's name. Returns [text, tone]. */
export function say(e, name) {
  const [t, tone] = said(e, name);
  return [t ? cap(t) : t, tone];
}
function said(e, name) {
  const at = (pid) => (pid ? placeName(pid) : '');
  const v = (id, one, many) => verb(name(id) || '', one, many);
  switch (e.kind) {
    case 'war': return [`You declared war on ${name(e.on)}.`, 'war'];
    case 'attacked': return [`${name(e.by)} declared war on you.`, 'bad'];
    case 'battle': {
      if (e.quiet) return [`No fighting with ${name(e.foe)} this season: neither side could reach the other's land.`, ''];
      if (e.held) return [`${name(e.held)} held strong ground and would not march. No battle with ${name(e.foe)} this season.`, ''];
      const P = { pitched: 'a pitched battle', hold: 'strong ground', raid: 'a raid', siege: 'a siege' };
      const plans = e.plans ? ` You chose ${P[e.plans.mine]}; they chose ${P[e.plans.theirs]}.` : '';
      const raided = e.raided ? ` ${e.by === e.foe ? 'Your' : 'Their'} raiders took ${e.raided} gold from ${e.by === e.foe ? 'their' : 'your'} land.` : '';
      if (e.shield) return [`${at(e.at)}: ${e.by === e.foe ? 'they' : 'you'} burned the land for ${e.plunder} gold, but cannot hold it while ${at(e.shield)} stands.`, e.by === e.foe ? 'bad' : ''];
      if (e.storm) {
        const us = e.by !== e.foe, inside = e.town > 0 ? `, the men inside ${men(e.town)}` : '';
        return [`${at(e.at)}: ${us ? 'your' : 'their'} army stormed the walls and ${e.won ? 'took it' : 'was thrown back'}. ${us ? 'You' : 'They'} lost ${men(e.camp)}${inside}.`, e.won === us ? 'good' : 'bad'];
      }
      if (e.plunder !== undefined) return [`${at(e.at)}: ${e.by === e.foe ? 'they raided it' : 'your raid'}${e.battle ? (e.won ? ' and won the fight' : ', but was caught and beaten') : ''}; ${e.plunder} gold taken.${plans}${raided}`, e.won ? 'good' : 'bad'];
      const ours = e.by !== e.foe;
      const k = (x) => `${Math.round(x * 1000).toLocaleString('en')}`;
      const head = `${at(e.at)}: ${e.battle ? (e.won ? 'won' : 'lost') : ours ? 'your army met no one in the field' : 'their army met no one in the field'}`;
      // What each side brought, and (since 2026-12-15) what each lost.
      const brought = e.battle ? ` (${k(e.mine)} of yours against ${k(e.theirs)}${e.lost ? `; you lost ${k(e.lost.mine)}, they lost ${k(e.lost.theirs)}` : ''})` : '';
      // Each of your regiments' losses, and how it met the enemy (army.js lossOf).
      const HOW = { countered: 'met the troops that beat them', countering: 'had the better of the troops they met', both: 'met troops that beat them and troops they beat', suited: 'the plan suited them', unsuited: 'the plan did not suit them' };
      const hurt = (e.regs || []).filter((g) => g.of > 0).map((g) => `${g.name} ${Math.round((100 * g.lost) / g.of)}%${HOW[g.why] ? ` (${HOW[g.why]})` : ''}`);
      const regLoss = hurt.length ? ` Your regiments lost ${hurt.join('; ')}.` : '';
      const why = [];
      if (e.battle && !e.won && e.mine > e.theirs) why.push(e.home === 'theirs' ? (e.last ? 'they held their capital' : 'they fought at home') : 'luck was against you');
      if (e.battle && e.won && e.mine < e.theirs) why.push(e.home === 'ours' ? 'you fought at home' : 'your general carried it');
      // The men-at-arms that told: whose regiments added most, and what met them.
      const m = e.maa || {}, regs = [];
      // "Carried the day" only where, as levymen, they would not have been the margin.
      if (m.mine) regs.push(m.mine.met ? `Your ${m.mine.name} met their ${m.mine.met}, which blunted them.` : `Your ${m.mine.name} ${e.won && e.mine >= e.theirs && e.mine - m.mine.gain < e.theirs ? 'carried the day' : 'fought in the front rank'}.`);
      if (m.theirs) regs.push(m.theirs.met ? `Their ${m.theirs.name} were blunted by your ${m.theirs.met}.` : `Their ${m.theirs.name} ${!e.won && e.theirs >= e.mine && e.theirs - m.theirs.gain < e.mine ? 'decided it' : 'fought in the front rank'}.`);
      const siege = e.freed ? ' The province is freed.' : e.fell ? ` ${at(e.at)} is taken.` : e.siege > 0 && (e.won || !e.battle) ? ` The siege is ${Math.round(e.siege * 100)}% done.` : '';
      const camp = e.camp >= 0.01 ? ` The camp cost ${ours ? 'you' : 'them'} ${men(e.camp)} men.` : '';
      return [`${head}${brought}.${why.length ? ` ${why[0][0].toUpperCase() + why[0].slice(1)}.` : ''}${regs.length ? ' ' + regs.join(' ') : ''}${regLoss}${siege}${camp}${plans}${raided}`, e.won ? 'good' : 'bad'];
    }
    case 'peace': {
      if (e.outcome === 'white') return [`Peace with ${name(e.foe)}: neither side gained. A truce follows.`, ''];
      if (e.outcome === 'won') return [`Peace with ${name(e.foe)}, and the war is won.`, 'good'];
      if (e.outcome === 'lost') return [`Peace with ${name(e.foe)}, and the war is lost.`, 'bad'];
      return [e.foe ? `The war with ${name(e.foe)} is over: a side no longer stands.` : 'A war is over: no one is left on the other side.', ''];
    }
    case 'sued': return [`You sue for peace with ${name(e.foe)}.`, ''];
    case 'fight on': return [`You refuse ${name(e.foe)}'s peace. The war goes on.`, 'war'];
    case 'refused terms': return [`You refuse ${name(e.foe)}'s terms. The war goes on.`, 'war'];
    case 'terms refused': return [`${name(e.foe)} ${v(e.foe, 'refuses', 'refuse')} your terms and ${v(e.foe, 'fights', 'fight')} on. They will be asked again when you lead by more.`, 'war'];
    case 'sold back': return [`${name(e.foe)} ${v(e.foe, 'pays', 'pay')} ${e.gold} gold to keep ${many(e.n, 'province', 'provinces')} you asked for.`, ''];
    case 'bought back': return [`${name(e.who)} ${v(e.who, 'pays', 'pay')} ${name(e.from)} ${e.gold} gold at the peace to keep ${many(e.n, 'province', 'provinces')}.`, ''];
    case 'ransomed': return [`You keep ${many(e.n, 'province', 'provinces')} ${name(e.foe)} asked for, for ${e.gold} gold.`, ''];
    case 'bargain refused': return [`You turn down ${name(e.foe)}'s offer. The war goes on, and they will sue again when you lead by more.`, 'war'];
    case 'countered': return [`${name(e.foe)} would not give all you asked: ${e.given ? `${e.given} of ${e.asked} ${e.asked === 1 ? 'province' : 'provinces'}` : 'tribute instead'}.`, ''];
    case 'withdrew': return [`You left the war against ${name(e.foe)}.`, ''];
    case 'refused': return [`${WHAT[e.what] || e.what}${e.at ? ` (${e.what === 'build' || e.what === 'walls' || e.what === 'post' ? at(e.at) : name(e.at)})` : ''} did not happen: ${e.why}.`, 'bad'];
    case 'marriage': return [`A marriage ties your house to ${name(e.with)}.`, 'good'];
    case 'bound': return [`${name(e.who)} ${v(e.who, 'is', 'are')} bound to you.`, 'good'];
    case 'annex': return [`You took ${many(e.n, 'province', 'provinces')} from ${name(e.from)}.`, 'good'];
    case 'integrate': return [`${name(e.who)} ${v(e.who, 'is', 'are')} folded into the crown: ${many(e.n, 'province', 'provinces')}.`, 'good'];
    case 'matter': {
      const m = MATTER[e.matter];
      if (!m) return [e.matter, ''];
      const title = cap(fill(m.title, e.at ? ORDER[e.at] || name(e.at) || placeName(e.at) : '')), ans = m.answers[e.answer] || e.answer;
      return [e.lapsed ? `${title}: no answer came, so the marked one stood, “${ans}.”` : `${title}: you answered, “${ans}.”`, ''];
    }
    case 'dismissed': return [`${e.name || 'A councillor'} is dismissed from the council${e.origin === 'vassal' && e.from ? `, and ${name(e.from)} ${v(e.from, 'takes', 'take')} offence` : ''}.`, ''];
    case 'order done': return [`${e.name || 'A councillor'} has finished ${TASK_DONE[e.task] || e.task}${e.at ? ` (${name(e.at) || placeName(e.at)})` : ''} and goes back to their own judgement.`, 'good'];
    case 'matter lapsed': { const m = MATTER[e.matter]; return [`No answer was given: ${m ? fill(m.title, e.at ? ORDER[e.at] || name(e.at) || placeName(e.at) : '') : e.matter}.`, '']; }
    case 'seated': return [`${e.name || 'Someone from the court'} takes the empty ${e.seat}'s seat.`, ''];
    case 'councillor died': return [`${e.name || 'A councillor'} has died; the ${e.seat}'s seat is empty.`, ''];
    case 'betrayed': return [e.kind === 'embezzle' ? `${e.name || 'A councillor'} has fled with ${e.gold} gold from the treasury.` : e.kind === 'leak' ? `${e.name || 'A councillor'} sold your war plans to the enemy, and fled.` : `${e.name || 'A councillor'} went over to ${e.from ? name(e.from) : 'your enemies'}, and fled.`, 'bad'];
    case 'converted': return [`${at(e.at)} has come over to your faith.`, 'good'];
    case 'venture': return [`A venture on the ${e.route.replace(/^./, (c) => c.toUpperCase())} route comes home: ${e.gold} gold staked, ${e.back} back${e.cut ? ' (the route was cut)' : ''}${e.pirates ? '; pirates took their share' : ''}.`, e.back >= e.gold ? 'good' : 'bad'];
    case 'charter': return [`Your charter at ${at(e.at)} is sealed with ${name(e.holder)}.`, 'good'];
    case 'charter broken': return [`War has broken your charter at ${at(e.at)}.`, 'bad'];
    case 'granted': return [`${name(e.by)} ${v(e.by, 'grants', 'grant')} your house ${at(e.at)} for its service.`, 'good'];
    case 'rebelled': return [`You rise against ${name(e.against)}. The bond is broken.`, 'war'];
    case 'answered summons': return [`You answer ${name(e.liege)}'s summons against ${name(e.foe)}.`, 'war'];
    case 'refused summons': return [`You refuse ${name(e.liege)}'s summons, and lose favour with your liege.`, 'bad'];
    case 'recruited': return ['A regiment of men-at-arms is raised.', 'good'];
    case 'regiment disbanded': return ['A regiment went unpaid and has disbanded.', 'bad'];
    case 'tribute': return [`${name(e.who)} ${v(e.who, 'pays', 'pay')} you ${e.gold} gold in tribute.`, 'good'];
    case 'joined': return [`You join ${name(e.asks)}'s war against ${name(e.foe)}.`, 'war'];
    case 'stood aside': return [`You stood aside when ${name(e.asks)} asked for help against ${name(e.foe)}.`, ''];
    case 'learned': return [`Your scholars have mastered ${ADV[e.id] ? ADV[e.id].replace(/^The /, 'the ') : e.id}.`, 'good'];
    case 'raising': return [`Work begins on a ${(BLD[e.id] || e.id).toLowerCase()} at ${at(e.at)} (${e.gold} gold).`, ''];
    case 'raised': return [`The ${(BLD[e.id] || e.id).toLowerCase()} at ${at(e.at)} stands.`, 'good'];
    case 'grew': return [`${at(e.at)} has grown, on its own, to wealth ${e.dev}.`, 'good'];
    case 'built': return [`${at(e.at)} is built up to wealth ${e.dev} (${e.gold} gold).`, 'good'];
    case 'walled': return [`${at(e.at)}'s walls are raised to ${e.walls} (${e.gold} gold).`, 'good'];
    case 'gave': return [`Gifts and piety: ${e.gold} gold, and authority rises by ${e.auth}.`, 'good'];
    case 'post': return [`Your trading post at ${at(e.at)} is open.`, 'good'];
    case 'pact': return [`${e.pact === 'alliance' ? 'An alliance' : 'A pact of peace'} is sealed with ${name(e.who)}.`, 'good'];
    case 'deal': return [`A deal is made with ${name(e.who)}.`, 'good'];
    case 'deal declined': return [`${name(e.who)} turned the deal down${e.short ? `: they wanted about ${Math.ceil(e.short / 5) * 5} gold more` : e.why ? `: ${e.why}` : ''}.`, ''];
    case 'deal refused': return [`You turn down ${name(e.who)}'s deal.`, ''];
    case 'deal spoiled': return [`The deal with ${name(e.who)} came to nothing: ${e.why}.`, 'bad'];
    case 'tribute failed': return [e.them ? `${name(e.who)} ${v(e.who, 'has stopped paying its', 'have stopped paying their')} tribute.` : `The treasury could not pay the tribute owed to ${name(e.who)}. It ends, and your authority suffers for it.`, e.them ? '' : 'bad'];
    case 'pact declined': return [`${name(e.who)} declined ${e.pact === 'alliance' ? 'an alliance' : 'a pact of peace'}.`, ''];
    case 'pact refused': return [`You declined ${name(e.who)}'s offer of ${e.pact === 'alliance' ? 'an alliance' : 'a pact of peace'}.`, ''];
    case 'pact ended': return [`Your ${e.pact === 'alliance' ? 'alliance' : 'pact of peace'} with ${name(e.who)} is over: ${e.why === 'broken' ? 'you broke it' : e.why === 'refused' ? 'you would not answer their call' : e.why}.`, e.why === 'broken' || e.why === 'refused' ? 'bad' : ''];
    case 'post grew': return [`Your post at ${at(e.at)} is now ${['a trading post', 'a fondaco', 'a quarter'][e.level - 1]}.`, 'good'];
    case 'lane': return [`More of your merchants work the ${e.route.replace(/^./, (c) => c.toUpperCase())} route (level ${e.level}).`, 'good'];
    case 'patron': return [`Your house is now a patron of the ${e.of === 'temple' ? 'Temple' : 'Hospital'}: a chapter of its knights is stationed in your realm.`, 'good'];
    case 'release': return [`${at(e.pid)} is released as a realm bound to you.`, ''];
    case 'pope elected': return [`A new pope is chosen in conclave: ${e.name}.`, ''];
    case 'exile': return ['The pope has lost his last city and lives in exile.', ''];
    case 'pope free': return ['The pope is no man\'s creature now.', ''];
    case 'excommunicated': return ['The pope has excommunicated you for holding Rome. Any Latin house may make war on you at no cost.', 'bad'];
    case 'sacrilege': return ['War on the pope: the Latin world thinks the worse of you for it.', 'bad'];
    case 'own pope': return ['The new pope is your choice, and your servant.', ''];
    case 'rival pope': return [`A rival pope is raised against ${name(e.against)}'s; you champion him.`, ''];
    case 'holds rome': return ['Rome is yours.', ''];
    case 'rome returned': return ['You give Rome back to the pope, and the excommunication is lifted.', 'good'];
    case 'fief': return [`${at(e.pid)} is granted as a fief, a realm bound to you.`, ''];
    case 'usurped': return [`The regent has set ${e.child || 'the young ruler'} aside and taken the throne.`, 'bad'];
    case 'regency over': return [`${e.name || 'The ruler'} has come of age, and the regency is over.`, 'good'];
    case 'succession': return [`${e.usurp ? 'A kinsman holds the throne now.' : 'The ruler is dead.'} ${e.name || 'The heir'}${e.age !== undefined ? `, aged ${e.age},` : ''} rules now${e.regent ? ', with a kinsman as regent until of age' : ''}, with authority ${e.auth}.${e.pending ? ' The lords wait to see how the new reign begins.' : e.lostP || e.lostB ? ` In the shock, ${e.lostP} ${e.lostP === 1 ? 'province' : 'provinces'} and ${e.lostB} bound ${e.lostB === 1 ? 'realm' : 'realms'} broke away.` : ' The realm held together.'}`, e.lostP || e.lostB ? 'bad' : ''];
    case 'boon': return [{ feast: 'The new reign opened with a crowning feast; the lords came, and the crown stands higher for it.', charters: 'The new ruler granted charters to the lords; the provinces are warmer to the crown.', hoard: "The old ruler's hoard was opened to the treasury." }[e.answer] || '', 'good'];
    case 'crown met': return [`${{ oaths: `The lords swore anew for ${e.paid} gold.`, kin: `${e.granted} ${e.granted === 1 ? 'province went' : 'provinces went'} to a kinsman, bound to the crown.`, ride: 'The new ruler rode out to meet the realm.' }[e.answer] || ''}${e.lostP || e.lostB ? ` In the shock, ${e.lostP} ${e.lostP === 1 ? 'province' : 'provinces'} and ${e.lostB} bound ${e.lostB === 1 ? 'realm' : 'realms'} broke away.` : ' The realm held together.'}`, e.lostP || e.lostB ? 'bad' : 'good'];
    case 'treated': return [`You treated with the rebels: ${e.n} ${e.n === 1 ? 'province lays' : 'provinces lay'} down arms for gold.`, ''];
    case 'revolt met': return [{ down: 'Your army went out against the rising.', treat: 'You sent envoys to the rebels.', release: 'You let the rebels go, bound to your crown.' }[e.answer] || '', ''];
    case 'law begun': return [`The change to ${LAW[e.law]?.name.toLowerCase() || e.law} has begun; it holds if the ruler lives to see it done.`, ''];
    case 'law changed': return [`${LAW[e.law]?.name || e.law} is now the law of succession.`, 'good'];
    case 'law died': return [`The change to ${LAW[e.law]?.name.toLowerCase() || e.law} died with the ruler.`, 'bad'];
    case 'heir named': return [`${e.name || 'A son'} is named heir.`, 'good'];
    case 'to the church': return [`${e.name || (e.sex === 'f' ? 'A daughter' : 'A son')} is given to the church. The house is the more respected for it.`, 'good'];
    case 'tutor': return [`${e.name || 'A child'} is given a tutor in ${{ mar: 'arms', stw: 'stewardship', dip: 'diplomacy' }[e.study] || e.study}.`, ''];
    case 'given land': return [`${e.name || 'A son'} is given ${at(e.at)} to hold for the crown.`, ''];
    case 'given army': return [`${e.name || 'A son'} takes command of the second army.`, ''];
    case 'child wed': return [`${e.name || (e.sex === 'f' ? 'A daughter' : 'A son')} is married into ${name(e.with)}. The houses are tied.`, 'good'];
    case 'taken': return [e.who === 'ruler' ? `${e.name || 'Your ruler'} is taken prisoner on the field by ${name(e.by)}. The realm is governed in his name while he is held.` : `${e.name || 'A son of the house'} is taken prisoner by ${name(e.by)} at the head of the second army.`, 'bad'];
    case 'captor': return [`Your men take ${e.who === 'ruler' ? `the ruler of ${name(e.of)}` : `a son of ${name(e.of)}'s ruler`} prisoner${e.name ? `: ${e.name}` : ''}.`, 'good'];
    case 'freed': return [`${e.name || (e.who === 'ruler' ? 'Your ruler' : 'Your son')} comes home ${FREED[e.how] || 'free'}.`, 'good'];
    case 'released': return [`You let ${e.who === 'ruler' ? `the ruler of ${name(e.of)}` : `the son of ${name(e.of)}'s ruler`} go home ${FREED[e.how] || 'free'}.`, ''];
    case 'set aside': return [`${e.name || 'The captive ruler'} is set aside while ${name(e.by)} ${v(e.by, 'holds', 'hold')} him, and the heir is crowned.`, ''];
    case 'ransom paid': return [`The last instalment of the ransom is paid to ${name(e.to)}.`, 'good'];
    case 'ransom missed': return [`The treasury cannot meet the ransom's instalment of ${e.per} gold owed to ${name(e.to)}.`, 'bad'];
    case 'king taken': return [`The ruler of ${name(e.who)} is taken prisoner by ${name(e.by)}.`, ''];
    case 'son fell': return [`${e.name || 'A son of the house'} has fallen in battle at the head of the second army.`, 'bad'];
    case 'kinsman died': return [`${e.name || 'The eldest man of the house'} has died.`, ''];
    case 'divided': return [[...(e.shares || []).map((x) => `${x.name || 'A younger son'} takes ${x.pids.map(at).join(' and ')} as his share, bound to the crown.`),
      ...(e.sons || []).map((x) => `${x.name || 'A younger son'} rises and takes ${at(x.pid)} for himself.`)].join(' '), (e.sons || []).length ? 'bad' : ''];
    case 'birth': return [`A ${e.sex === 'f' ? 'daughter' : 'son'}, ${e.name}, is born to the ruler.`, 'good'];
    case 'inherits': return [`Your house inherits ${name(e.who)} (${e.n} ${e.n === 1 ? 'province' : 'provinces'}).`, 'good'];
    case 'broke free': return [`${name(e.who)} broke free of ${v(e.who, 'its', 'their')} bond${e.cause === 'plot' ? ' in a plot' : ''}.`, 'bad'];
    case 'defected': return [`${at(e.pid)} went over to ${name(e.to)}.`, 'bad'];
    case 'broke away': return [`${e.n} ${e.n === 1 ? 'province' : 'provinces'} broke away in ${e.cause === 'succession' ? 'the succession' : 'revolt'}.`, 'bad'];
    case 'plague begins': return [e.n === 1 ? `The pestilence has broken out at ${at(e.at)}. The ships carry it.` : `The pestilence has come back, at ${at(e.at)}.`, 'bad'];
    case 'plague': return [`The pestilence is in ${at(e.at)}. Its dues and levy will be short for years.`, 'bad'];
    case 'company formed': return [`Your mercenaries, unpaid after the peace, have become a free company of ${Math.round(e.men * 1000).toLocaleString('en')} in ${at(e.at)}.`, 'bad'];
    case 'company beaten': return [`The free company in ${at(e.at)} is broken.`, 'good'];
    case 'company held': return [`The free company in ${at(e.at)} beat off your men.`, 'bad'];
    case 'schism': return ['The cardinals have chosen two popes: one in Rome, one at Avignon. Every Latin court must choose which to obey.', 'war'];
    case 'schism ends': return [e.by ? `The council has ended the Schism, and ${name(e.by)} ${v(e.by, 'has', 'have')} the credit for it.` : 'The council has ended the Schism.', 'good'];
    case 'plague death': return [e.who === 'ruler' ? `${e.name || 'The ruler'} has the pestilence.` : `${e.name || `The ruler's ${e.who}`} has died of the pestilence.`, 'bad'];
    case 'holy war': return [e.mine ? `You called a holy war on ${at(e.on)}.` : `A holy war is called by ${FAITH[e.faith] || e.faith}, through ${name(e.caller)}: on ${at(e.on)}.`, 'war'];
    case 'answered': return [`The call came to your court, and by your standing order you ${ANSWER[e.answer] || e.answer}.`, ''];
    case 'holy election': return [`${name(e.preacher)} ${v(e.preacher, 'preaches', 'preach')} a ${e.faith === 'sunni' ? 'jihad' : 'crusade'}. The faith's greatest houses choose its leader${e.voter ? ', and yours has a vote' : ''}.`, 'war'];
    case 'holy elected': return [e.mine ? `You are chosen to lead the ${e.faith === 'sunni' ? 'jihad' : 'crusade'} on ${at(e.on)}, with ${e.share}% of the votes. The host is yours to command.` : `${name(e.leader)} ${v(e.leader, 'is', 'are')} chosen to lead the ${e.faith === 'sunni' ? 'jihad' : 'crusade'} on ${at(e.on)}, with ${e.share}% of the votes.`, 'war'];
    case 'voted': return [`You cast your vote for ${e.for === undefined ? 'no one' : name(e.for)}.`, ''];
    case 'holy war ended': return [`The holy war of ${FAITH[e.faith] || e.faith} on ${at(e.on)} has ${e.ok ? 'taken it' : 'failed'}.`, ''];
    case 'outremer': return [`New lordships in the East: ${e.at.split('+').map(at).join(', ')}.`, ''];
    case 'unites': return [`${name(e.who)} ${v(e.who, 'is', 'are')} bound to you by the holy war.`, 'good'];
    case 'fallen': return [`${name(e.who)} ${v(e.who, 'is', 'are')} no more.`, ''];
    default: return [e.kind, ''];
  }
}
