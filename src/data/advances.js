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

const LATIN = (r) => r.faith === 'latin';
const MUSLIM = (r) => r.faith === 'sunni' || r.faith === 'shia';
const GREEK = (r) => r.culture === 'greek';

export const BRANCHES = ['war', 'land', 'trade', 'learning'];

export const ADVANCES = {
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
  law: { branch: 'learning', from: 1100, start: null, fx: { auth: 0.6, vassal: 10 } },
  schools: { branch: 'learning', from: 1100, start: (r) => GREEK(r) || r.faith === 'shia', fx: { research: 0.2 } },
  translation: { branch: 'learning', from: 1125, start: null, fx: { research: 0.2 } },
  madrasa: { branch: 'learning', from: 1100, start: (r) => r.faith === 'sunni', needs: MUSLIM, fx: { auth: 0.4, loy: 6 } },
  reckoning: { branch: 'learning', from: 1100, start: MUSLIM, fx: { income: 0.1 } },
};
export const ADVANCE_IDS = Object.keys(ADVANCES);

/** The province whose holder learns translation for less (Toledo, Archbishop Raymond 1126-51). */
export const CHEAPER_AT = { translation: 'toledo' };
