// Building slots (docs/FRAME-buildings.md; its defaults taken 2026-12-01, see SPEC). Each
// province has slots: D.slots.base, one more at wealth D.slots.at[0] and at D.slots.at[1], one
// more for a capital or a trade hub, at most D.slots.max. A slot holds one building.
//
// A building costs gold (cost), takes `turns` half-years to raise, and has effects in its own
// province (fx, the keys below) or for the whole realm (realm). Who may raise it: `may(r, p, s)`.
// `needs`: an advance the realm must hold. All numbers are judgement, tuned, not sourced; who
// builds what is from docs/HISTORY.md §6 (checked 2026-12-01) where it says so.
//
// Province fx (src/engine/tech.js):
//   income   the province pays this share more      levy     it raises this share more men
//   growth   it grows this share faster             loy      its loyalty, points (loySame: only if of the realm's faith)
//   walls    its walls count this much more in a siege against it
//   scholars research points a half-year           tradeGold trade income a half-year, gold
//   hold     a siege of it goes this share slower (stores laid in)
// Realm fx: auth (authority each winter), slots (regiments kept), cheap (a type of regiment costs
// this share less: { type, by }).

import { SEA } from './era1100.js';
import { ROUTES } from './trade.js';

const COAST = new Set(SEA.flat());
const ON_ROUTE = new Set(ROUTES.flatMap((rt) => rt.path));
const CHRISTIAN = (r) => r.faith === 'latin' || r.faith === 'orthodox';
const MUSLIM = (r) => r.faith === 'sunni' || r.faith === 'shia';

export const BUILDINGS = {
  market: { cost: 30, turns: 2, fx: { income: 0.25 } },
  mill: { cost: 25, turns: 2, fx: { growth: 0.5, income: 0.05 } },
  muster: { cost: 25, turns: 1, fx: { levy: 0.3 } },
  stables: { cost: 40, turns: 2, fx: {}, realm: { slots: 1, cheap: { type: 'heavy', by: 0.15 } } },
  keep: { cost: 45, turns: 3, needs: 'keeps', fx: { walls: 1, loy: 4 } },
  harbour: { cost: 40, turns: 3, may: (r, p) => COAST.has(p.id) || p.hub, fx: { income: 0.1, tradeGold: 0.6 } },
  church: { cost: 30, turns: 2, may: (r, p, s) => r.faith !== 'pagan', fx: { loySame: 8 }, realm: { auth: 0.1 } },
  monastery: { cost: 30, turns: 2, may: CHRISTIAN, fx: { growth: 0.3, scholars: 0.1 } },
  school: { cost: 40, turns: 2, needs: 'schools', fx: { scholars: 0.3 } },
  granary: { cost: 20, turns: 1, fx: { growth: 0.2, hold: 0.3 } },
  grange: { cost: 30, turns: 2, may: (r, p) => r.faith === 'latin', fx: { growth: 0.6 }, poorOnly: 2 },
  cathedral: { cost: 45, turns: 3, may: (r) => r.faith === 'latin', needs: 'law', fx: { scholars: 0.2 }, realm: { auth: 0.15 } },
  silk: { cost: 50, turns: 3, may: (r, p, s) => p.culture === 'greek' || s.silk?.[p.id], fx: { income: 0.5 } },
  pronoia: { cost: 30, turns: 1, may: (r) => r.culture === 'greek', fx: { levy: 0.4 } },
  madrasa: { cost: 40, turns: 2, may: (r) => r.faith === 'sunni', needs: 'madrasa', fx: { scholars: 0.2, loyMuslim: 6 } },
  caravanserai: { cost: 35, turns: 2, may: (r, p) => MUSLIM(r) && ON_ROUTE.has(p.id), fx: { tradeGold: 0.8 } },
  irrigation: { cost: 40, turns: 3, needs: 'irrigation', fx: { growth: 0.6, income: 0.05 } },
  pastures: { cost: 25, turns: 1, may: (r) => ['turkic', 'cuman', 'magyar'].includes(r.culture), fx: { levy: 0.2 }, realm: { cheap: { type: 'light', by: 0.2 } } },
};
export const BUILDING_IDS = Object.keys(BUILDINGS);
