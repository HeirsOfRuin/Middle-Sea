// Building slots (docs/FRAME-buildings.md; its defaults taken 2026-12-01, see SPEC). Each
// province has slots: D.slots.base, one more at wealth D.slots.at[0] and at D.slots.at[1], one
// more for a capital or a trade hub, at most D.slots.max. A slot holds one building.
//
// A building costs gold (cost), takes `turns` half-years to raise, and has effects in its own
// province (fx, the keys below) or for the whole realm (realm). Who may raise it: `may(r, p, s)`.
// `needs`: an advance the realm must hold. All numbers are judgement, tuned, not sourced; who
// builds what is from docs/HISTORY.md §6 (checked 2026-12-01) where it says so.
//
// Strength (KILLGATE round 11): at a third of these numbers, slots did not pay good play once every
// realm raised them from spare gold (-0.3 +/-1.1 points without them, 360 paired runs); tripled,
// they pay about 4. The silk workshop is doubled, not tripled: tripled, it alone lifted
// Byzantium from 33% to 47%, against FRAME-buildings' rule that no house's own building is a
// decided edge.
//
// Province fx (src/engine/tech.js):
//   income   the province pays this share more      levy     it raises this share more men
//   growth   it grows this share faster             loy      its loyalty, points (loySame: only if of the realm's faith)
//   walls    its walls count this much more in a siege against it
//   scholars research points a half-year           tradeGold trade income a half-year, gold
//   hold     a siege of it goes this share slower (stores laid in)
// Realm fx: auth (authority each winter), slots (regiments kept), cheap (a type of regiment costs
// this share less: { type, by }).

import { ERA, SEA, onEra } from './era.js';
import { ROUTES } from './trade.js';

const COAST = new Set();
const ON_ROUTE = new Set();
onEra(() => {
  COAST.clear(); for (const p of SEA.flat()) COAST.add(p);
  ON_ROUTE.clear(); for (const rt of ROUTES) for (const p of rt.path) ON_ROUTE.add(p);
});
const CHRISTIAN = (r) => r.faith === 'latin' || r.faith === 'orthodox';
const MUSLIM = (r) => r.faith === 'sunni' || r.faith === 'shia';

const B1100 = {
  market: { cost: 30, turns: 2, fx: { income: 0.75 } },
  mill: { cost: 25, turns: 2, fx: { growth: 1.5, income: 0.15 } },
  muster: { cost: 25, turns: 1, fx: { levy: 0.9 } },
  stables: { cost: 40, turns: 2, fx: {}, realm: { slots: 1, cheap: { type: 'heavy', by: 0.15 } } },
  keep: { cost: 45, turns: 3, needs: 'keeps', fx: { walls: 3, loy: 12 } },
  harbour: { cost: 40, turns: 3, may: (r, p) => COAST.has(p.id) || p.hub, fx: { income: 0.3, tradeGold: 1.8 } },
  church: { cost: 30, turns: 2, may: (r, p, s) => r.faith !== 'pagan', fx: { loySame: 24 }, realm: { auth: 0.1 } },
  monastery: { cost: 30, turns: 2, may: CHRISTIAN, fx: { growth: 0.9, scholars: 0.3 } },
  school: { cost: 40, turns: 2, needs: 'schools', fx: { scholars: 0.9 } },
  granary: { cost: 20, turns: 1, fx: { growth: 0.6, hold: 0.9 } },
  grange: { cost: 30, turns: 2, may: (r, p) => r.faith === 'latin', fx: { growth: 1.8 }, poorOnly: 2 },
  cathedral: { cost: 45, turns: 3, may: (r) => r.faith === 'latin', needs: 'law', fx: { scholars: 0.6 }, realm: { auth: 0.15 } },
  silk: { cost: 50, turns: 3, may: (r, p, s) => p.culture === 'greek' || s.silk?.[p.id], fx: { income: 1 } },
  pronoia: { cost: 30, turns: 1, may: (r) => r.culture === 'greek', fx: { levy: 1.2 } },
  madrasa: { cost: 40, turns: 2, may: (r) => r.faith === 'sunni', needs: 'madrasa', fx: { scholars: 0.6, loyMuslim: 18 } },
  caravanserai: { cost: 35, turns: 2, may: (r, p) => MUSLIM(r) && ON_ROUTE.has(p.id), fx: { tradeGold: 2.4 } },
  irrigation: { cost: 40, turns: 3, needs: 'irrigation', fx: { growth: 1.8, income: 0.15 } },
  pastures: { cost: 25, turns: 1, may: (r) => ['turkic', 'cuman', 'magyar'].includes(r.culture), fx: { levy: 0.6 }, realm: { cheap: { type: 'light', by: 0.2 } } },
};

// 1347 keeps every building of 1100 (a building is a place, not a book), each one that waited on
// an advance of 1100's tree now waits on its fellow in 1347's, or on none where the art was
// common by then (stone keeps, irrigation); and adds two of its own. JUDGEMENT, as above.
const B1347 = {
  ...B1100,
  keep: { ...B1100.keep, needs: null },
  school: { ...B1100.school, needs: 'universities' },
  cathedral: { ...B1100.cathedral, needs: 'chancery' },
  irrigation: { ...B1100.irrigation, needs: null },
  // The lazaretto: Venice's island hospital of 1423, after Ragusa's quarantine of 1377 (from
  // memory). A wave passes into its province half as readily (plague.js).
  lazaretto: { cost: 35, turns: 2, needs: 'quarantine', may: (r, p) => COAST.has(p.id) || p.hub, fx: { plague: -0.5 } },
  // The wool staple: the one town a country's wool must pass through, taxed there (England's at
  // Calais from 1363). A Christian market on a route, as the caravanserai is a Muslim one.
  staple: { cost: 35, turns: 2, may: (r, p) => CHRISTIAN(r) && ON_ROUTE.has(p.id), fx: { tradeGold: 1.8, income: 0.15 } },
};

/** The era's buildings, filled in place when the era changes (as advances.js). */
export const BUILDINGS = {};
export const BUILDING_IDS = [];
const SETS = { era1100: B1100, era1347: B1347 };
onEra(() => {
  const set = SETS[ERA.id] || B1100;
  for (const k of Object.keys(BUILDINGS)) delete BUILDINGS[k];
  Object.assign(BUILDINGS, set);
  BUILDING_IDS.length = 0; BUILDING_IDS.push(...Object.keys(set));
});
