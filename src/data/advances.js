// Research (docs/FRAME-turn.md C1, approved 2026-12-01 with the author's numbers: five advances
// in each of four branches, about seven learned in a century). Step 3 as designed:
// docs/FRAME-buildings.md, "Step 3 as built".
//
// Each advance changes numbers the engine already resolves (fx, below). WHEN it can be learned
// (`from`, a year) and WHO holds it in 1100 (`start`) are from docs/HISTORY.md §6, checked
// against tertiary sources on 2026-12-01; HOW MUCH it does is judgement, tuned, not sourced.
//
// fx keys (src/engine/tech.js reads them):
//   income   the realm's land pays this share more        levy     its land raises this share more men
//   growth   its land grows this share faster             trade    its trade income, this share more
//   research its research points, this share more        auth     authority each winter, points
//   loy      its provinces' loyalty, points                vassal   its bound realms' loyalty, points
//   walls    its provinces' walls count this much more in a siege against them
//   wallMax  walls may be raised this much higher          siege    its sieges go this share faster
//   heavy, archer, light, spear: that type's edge over a levyman, this share more
//   hold     its armies' worth when they hold ground, this share more
//   venture  its ventures pay this share more             orderCost a patron's gift costs this share less
//
// Strength (KILLGATE round 11): at first a realm that learned nothing all century won 0.9 +/-1.0
// fewer (31,200 runs), so the advances did not pay. Every effect but research and wallMax was
// doubled: on 60 seeds a house that took learning's worth from 5.3 +/-1.8 to 9.2 +/-2.0 points.
// Research is not doubled, so a century still learns about the author's seven.

import { ERA, onEra } from './era.js';

const LATIN = (r) => r.faith === 'latin';
const MUSLIM = (r) => r.faith === 'sunni' || r.faith === 'shia';
const GREEK = (r) => r.culture === 'greek';

export const BRANCHES = ['war', 'land', 'trade', 'learning'];

//   learned  the advance is learning enough to change the law of succession (laws.js holdOf)
//   plague   a plague wave passes into its provinces this share less (plague.js); 1347 only
const A1100 = {
  // War.
  lance: { branch: 'war', from: 1100, start: LATIN, fx: { heavy: 0.3 } },
  crossbow: { branch: 'war', from: 1100, start: LATIN, fx: { archer: 0.4, walls: 0.5 } },
  keeps: { branch: 'war', from: 1100, start: (r) => LATIN(r) || GREEK(r), fx: { walls: 1, wallMax: 1 } },
  trebuchet: { branch: 'war', from: 1165, start: null, fx: { siege: 0.6 } },
  greekfire: { branch: 'war', from: 1100, start: GREEK, only: GREEK, fx: { hold: 0.3, walls: 1 } },
  // Land.
  threefield: { branch: 'land', from: 1100, start: LATIN, fx: { growth: 0.5, levy: 0.1 } },
  watermill: { branch: 'land', from: 1100, start: null, fx: { income: 0.12 } },
  clearing: { branch: 'land', from: 1100, start: null, fx: { growth: 0.4, levy: 0.1 } },
  windmill: { branch: 'land', from: 1180, start: null, fx: { growth: 0.3, income: 0.08 } },
  irrigation: { branch: 'land', from: 1100, start: (r) => ['andalusi', 'egyptian', 'arab'].includes(r.culture), fx: { growth: 0.5, income: 0.06 } },
  // Trade.
  commenda: { branch: 'trade', from: 1100, start: MUSLIM, fx: { venture: 0.5, trade: 0.1 } },
  fairs: { branch: 'trade', from: 1125, start: null, fx: { trade: 0.3 } },
  paper: { branch: 'trade', from: 1100, start: MUSLIM, fx: { research: 0.15, income: 0.06 } },
  credit: { branch: 'trade', from: 1130, start: null, needs: (r) => LATIN(r), fx: { income: 0.1, orderCost: 0.5 } },
  compass: { branch: 'trade', from: 1187, start: null, fx: { trade: 0.3 } },
  // Learning.
  law: { branch: 'learning', from: 1100, start: null, fx: { auth: 0.6, vassal: 10, learned: 1 } },
  schools: { branch: 'learning', from: 1100, start: (r) => GREEK(r) || r.faith === 'shia', fx: { research: 0.2 } },
  translation: { branch: 'learning', from: 1125, start: null, fx: { research: 0.2 } },
  madrasa: { branch: 'learning', from: 1100, start: (r) => r.faith === 'sunni', needs: MUSLIM, fx: { auth: 0.4, loy: 6, learned: 1 } },
  reckoning: { branch: 'learning', from: 1100, start: MUSLIM, fx: { income: 0.1 } },
};

// The Pestilence's own tree (2026-12-22, the author: "build up the other systems needed for the
// era"). Five a branch, as 1100's. What 1100 learned is the ground every realm of 1347 stands on,
// so it is not in the tree. FROM MEMORY, NOT CHECKED: the years an advance opens and who holds it
// in 1347 (docs/HISTORY.md §14 lists each as unchecked); how much each does is judgement, at
// 1100's strengths so the two trees weigh alike.
const ENGLISH = (r) => r.culture === 'english';
const ITALIAN = (r) => r.culture === 'italian';
const OTTOMAN = (r) => r.culture === 'turkic' && r.faith === 'sunni';
const A1347 = {
  // War. The longbow is England's at Crécy (1346); plate is general by about 1380; the pike the
  // Swiss and Flemings stood with; the great bombards that broke walls from about 1420; the
  // Ottomans' slave infantry, from about 1380.
  longbow: { branch: 'war', from: 1347, start: ENGLISH, fx: { archer: 0.5 } },
  plate: { branch: 'war', from: 1380, start: null, fx: { heavy: 0.4 } },
  pike: { branch: 'war', from: 1350, start: null, fx: { spear: 0.5, hold: 0.15 } },
  bombard: { branch: 'war', from: 1420, start: null, fx: { siege: 1.2 } },
  janissary: { branch: 'war', from: 1380, start: null, only: OTTOMAN, fx: { spear: 0.3, archer: 0.3, auth: 0.3 } },
  // Land. After the plague, land went to sheep and wages rose; the Low Countries drained their
  // marshes; fulling mills and the silver and gold mines of Bohemia and Hungary; quarantine from
  // Ragusa, 1377.
  pasture: { branch: 'land', from: 1350, start: null, fx: { income: 0.1, growth: 0.2 } },
  drainage: { branch: 'land', from: 1347, start: (r) => r.capital === 'holland' || r.capital === 'flanders', fx: { growth: 0.5 } },
  fulling: { branch: 'land', from: 1347, start: LATIN, fx: { income: 0.12 } },
  quarantine: { branch: 'land', from: 1377, start: null, fx: { plague: -0.4, loy: 3 } },
  mining: { branch: 'land', from: 1347, start: (r) => r.capital === 'bohemia' || r.capital === 'esztergom', fx: { income: 0.1, levy: 0.05 } },
  // Trade. The Italian books and bills, sea insurance, the Hanse's counting houses (its first
  // diet, 1356), the carrack.
  doubleentry: { branch: 'trade', from: 1347, start: ITALIAN, fx: { income: 0.1, trade: 0.1 } },
  bills: { branch: 'trade', from: 1347, start: ITALIAN, needs: (r) => r.faith !== 'pagan', fx: { venture: 0.5, orderCost: 0.3 } },
  insurance: { branch: 'trade', from: 1350, start: null, fx: { trade: 0.3 } },
  kontor: { branch: 'trade', from: 1356, start: (r) => r.culture === 'german' && r.faith === 'latin', fx: { trade: 0.3 } },
  carrack: { branch: 'trade', from: 1400, start: null, fx: { trade: 0.3 } },
  // Learning. Universities spread east (Prague 1348, Kraków 1364, Vienna 1365); the written
  // chancery of a king's government; the striking clock; the humanists; the madrasa of the
  // Mamluk and Ottoman lands.
  universities: { branch: 'learning', from: 1347, start: (r) => LATIN(r) && ['frankish', 'english', 'italian', 'iberian', 'occitan'].includes(r.culture), fx: { research: 0.2 } },
  chancery: { branch: 'learning', from: 1347, start: null, fx: { auth: 0.6, vassal: 10, learned: 1 } },
  clocks: { branch: 'learning', from: 1350, start: null, fx: { research: 0.1, income: 0.05 } },
  humanism: { branch: 'learning', from: 1400, start: null, needs: LATIN, fx: { research: 0.2, auth: 0.2 } },
  madrasa: { branch: 'learning', from: 1347, start: (r) => r.faith === 'sunni', needs: MUSLIM, fx: { auth: 0.4, loy: 6, learned: 1 } },
};

/** The era's tree, filled in place when the era changes (src/data/era.js: the phone's bundle
 *  copies references, so these stay the same objects). */
export const ADVANCES = {};
export const ADVANCE_IDS = [];
/** The province whose holder learns an advance for less: Toledo's translators (Archbishop
 *  Raymond 1126-51) in 1100; Prague's university (1348) in 1347. */
export const CHEAPER_AT = {};
const TREES = { era1100: [A1100, { translation: 'toledo' }], era1347: [A1347, { universities: 'bohemia' }] };
onEra(() => {
  const [tree, cheap] = TREES[ERA.id] || TREES.era1100;
  for (const k of Object.keys(ADVANCES)) delete ADVANCES[k];
  Object.assign(ADVANCES, tree);
  ADVANCE_IDS.length = 0; ADVANCE_IDS.push(...Object.keys(tree));
  for (const k of Object.keys(CHEAPER_AT)) delete CHEAPER_AT[k];
  Object.assign(CHEAPER_AT, cheap);
});
