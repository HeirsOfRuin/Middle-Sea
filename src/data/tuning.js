// Every tuned number, in one table. TUNED, NOT SOURCED (docs/HISTORY.md says what is checked).
// Moved from the kill-gate model (round 4) unchanged.

// Every tuned number. TUNED, NOT SOURCED. Turns are half-years: even turns are
// winters (the court), odd turns summers (the campaign). 200 turns = 1100 to 1200.
export const D = {
  turns: 200,
  // How rivals are drawn: [temperament, weight]. Every one runs the player's policy builder.
  // Until 2026-12-06 one list for every house (opts.oneList keeps it, to measure the change);
  // now each house's own (era1100.js STYLES), drawn again at each succession with each
  // temperament's weight times 1 + styleTilt x (the ruler's skill it leans on - 5) / 5, at least
  // styleFloor of it: martial for wide and blob, stewardship for tall and merchant, diplomacy for
  // dynastic, the mean of the three for strategic and careful.
  tempers: [['wide', 15], ['tall', 5], ['dynastic', 10], ['careful', 5], ['merchant', 15], ['strategic', 50]],
  styleTilt: 1, styleFloor: 0.2,
  linkKm: 400,

  // Authority (0-100): the ruler's standing.
  authMax: 100,
  authBase: 1.5,          // a winter, before the pull back
  authStw: 0.25,          // a winter, per point of stewardship
  authPull: 0.05,         // a winter, times authority: the level it settles at
  holyAuth: 1,            // a winter, per holy place of your faith held
  taxAuth: { low: 1, normal: 0, high: -2 },
  warDeclare: -6,         // declaring an offensive war
  campaignAuth: -2,       // each summer an offensive war is fought: the levies
  battleWon: 2, battleLost: -3,
  warWon: 4, warLost: -8, warNothing: -4,
  annexAuth: -3,          // each province taken at the peace
  pietyGold: 30, pietyAuth: 5,
  carefulRoom: 12, carefulFloor: 5, infamyCap: 3.5, strategicRoom: 8,   // the careful bot's margins: room before a war, the line it will not cross
  // Good play reads the crown's warning before a war (policy.js crown: 'judge'; the author,
  // 2026-12-03): no war while a succession now would lose about this many provinces, which is
  // where the crown is marked for the player (views.js successionNow rounds to 1).
  crownWar: 0.5,
  // Good play takes the trade road when its routes, uncut, are this share of its income (policy.js tradeShare).
  tradeRoad: 0.15,
  marryUp: 3,             // marrying into a stronger house
  // Fear of a realm that grows fast: each province annexed (or realm bound) adds to its infamy,
  // which fades by infamyDecay a turn; a neighbour joins its victim with chance fear x infamy.
  infamyAnnex: 1, infamyBind: 0.5, infamyDecay: 0.96, fear: 0.08, fearMax: 0.5,
  plotLoy: 45, plot: 0.5,                // a vassal under this loyalty may go when another breaks free
  bindMaxProvs: 4, bindRatio: 0.5, integrateAfter: 60, integrateLoy: 80, boundPride: 10,
  boundDefend: 40, boundAttack: 50,     // a bound realm's loyalty before it marches with its overlord

  // The holding cost of a province (its load on the ruler's authority).
  costBase: 1, costHop: 0.5, costHopCap: 6, costFaith: 3, costCulture: 1.5,
  costFresh: 3, freshTurns: 40,   // conquered land is dearer for twenty years
  boundShare: 0.3,                  // a bound realm's land weighs this much
  sizeScale: 20,                    // load is multiplied by 1 + (provinces held) / sizeScale

  // Legacy: each province-half-year counts its wealth times this weight.
  // swayWeight was 1/4 until 2026-12-03: merchant play won Byzantium 54% and Sicily 48.5% through
  // the Legacy of its posts' sway (kill gate round 13; at 1/8, 37.5 and 27.5 on 40 seeds). The author
  // chose "Sway counts 1/8".
  boundWeight: 1 / 3, swayWeight: 0.125,
  grownWeight: 0.5,   // Legacy counts each level of wealth gained since 1100 at half (legacy.js worth; the author, 2026-12-01)
  // Contested influence (round 4): share = influence^swayPow / sum of all; under swayFloor of
  // the leader's influence, nothing. Influence is multiplied by 1 + tradeNet per hub held or post
  // kept, by 1 + tradeSkill per point of the ruler's stewardship and diplomacy above 5, and by
  // tradeTie in a married house's land.
  swayPow: 2, swayFloor: 0.1, tradeNet: 0.15, tradeSkill: 0.06, tradeTie: 1.5,
  winFloor: 1.1,                    // a win needs the house to have grown by a tenth
  ladderTop: 1 / 4,                 // ...and to stand in the top quarter of the ladder (the author, 2026-12-01)
  legacyBase: 6, legacyBaseFounded: 2,                    // Legacy is measured against 1100 holdings, or this, whichever is larger
  // A harder start (the author, 2026-11-30: "include a difficulty increase setting" for Sicily
  // outside the tutorial; "a 'hard' mode would be a good feature", for every house; and, told one
  // cut was a wall on the hard houses, "size it per house"). A level cuts the player's realm,
  // its income and its levy by one share, sized for each house so that strategic play wins about
  // `share` of what it wins at standard. The cut is found by sim/hard.js (houses of 1100, into
  // src/data/hard.js) and sim/difficulty.js (founded thrones, into src/data/difficulty.js), each
  // level searched with its own rival dials on; `cut` is used for a house not measured. A game
  // keeps its cut in its save.
  // Each level also makes the rivals better (FRAME-levels, the author, 2026-12-14: "all three
  // rival bonuses (thinking, fighting, building), at varying strengths by level"): `think`, the
  // chance a rival's drawn temperament is turned to strategic play (drawn again at each
  // succession); `edge`, rivals' strength in battle against the player only; `income`, rivals'
  // income. None in the tutorial, and none in a save begun before them (turn.js newGame).
  // The Pestilence (docs/FRAME-plague.md, option B, approved 2026-12-09; built 2026-12-16). Only an
  // era that names a plague (src/data/era1347.js) has one. Starting values from the frame, then
  // the spread's odds tuned so the first wave crosses the map in about ten half-years, as it did
  // from Caffa (1346-47) to Moscow (1353; docs/HISTORY.md §13). TUNED, NOT SOURCED.
  //   sea, road, land: the chance a half-year that a stricken province passes it to a neighbour by
  //     a sea lane, a trade route or land; hub: to each other great port, by the galleys
  //   lasts: half-years a province is stricken; scar: half-years its dues and levy stay cut
  //   tax, levy: the share of dues and men lost while scarred; loy: loyalty lost when struck
  //   death: the chance a half-year that the ruler, the spouse or a child dies, living in a
  //     stricken capital; later: a later wave's strength against the first; gap: half-years
  //     between waves, least and most
  // The late century of 1347 (src/engine/late.js; FRAME-late1347). TUNED, not sourced.
  //   hired     thousands above the levy at a peace, after hiring in the war, that leave a company
  //   share     the company's men, as a share of the men above the levy at the peace; cap the most
  //   lasts     half-years before a company breaks up; least: below this it is gone
  //   loy       loyalty lost where it loots; march: the chance it moves on each half-year
  //   veteran   a company's thousand counts this many in a fight; winLoss/lossLoss: the realm's
  //             loss in thousands per thousand of the company, won or lost; theirLoss its share lost
  //   sendGold  gold a thousand to send it on (priced by means, as every matter); hireGold to hire
  //   waits     times a realm may put off its obedience; same/other: what one obedience does to regard
  //   holdouts  the council ends early once one obedience holds all but this many Latin realms
  //   grace     half-years the council sits before it may end early (Pisa); none: no one could send
  //   envoyGold gold a year sent to the council; endAuth/endLegacy to the realm that sent most
  //   deposeAuth, deposeAtt: deposing the other pope (authority; the other side's regard, 20 half-years)
  late: { hired: 2, share: 0.5, cap: 6, lasts: 20, least: 0.3, loy: 5, march: 0.6, veteran: 1.3, winLoss: 0.3,
    lossLoss: 0.5, theirLoss: 0.2, sendGold: 6, hireGold: 3, waits: 3, same: 10, other: 10, holdouts: 2,
    envoyGold: 15, endAuth: 5, grace: 2, endLegacy: 0.1, deposeAuth: 3, deposeAtt: 5 },
  plague: { sea: 0.6, road: 0.35, land: 0.18, hub: 0.3, lasts: 3, scar: 8, tax: 0.3, levy: 0.4, loy: 10,
    death: 0.08, later: 0.6, gap: [20, 30],
    // The matters' answers (FRAME-plague §4): closed ports halve the spread by sea and stop the
    // province's trade; a ruler who leaves halves the risk and loses authority (fled), one who
    // stays and lives gains it (stayed); wages held keep the dues and cost loyalty; let rise,
    // the dues fall further and loyalty rises; freedoms refill the levy and cut income for ten
    // years; processions raise authority and the spread from the province, forbidding them costs it.
    closed: 0.5, fled: 4, stayed: 3, holdLoy: 12, riseTax: 0.15, riseLoy: 8, freeTurns: 20, freeIncome: 0.1,
    leadAuth: 3, leadSpread: 1.5, forbidAuth: 2 },
  hard: [{ share: 1, cut: 0, think: 0.25, edge: 1.05, income: 1.05 }, { share: 0.5, cut: 0.25, think: 0.5, edge: 1.1, income: 1.1 }, { share: 0.25, cut: 0.35, think: 0.75, edge: 1.15, income: 1.2 }],
  // What strategic play wins at standard: every house is cut (or boosted) to about this share,
  // and the harder levels step down from it (the author, 2026-12-14: "new standard: bot wins
  // about 15%, no house under 10%"; until then each house played uncut unless it won over the
  // ceiling, and Sicily, outside the tutorial, was cut to 30). The tutorial is not cut.
  standardAim: 15,
  // No house's standard start under houseFloor % with strategic play (the author, 2026-12-02:
  // "10 should be our minimum"; 2026-12-14: "no house under 10%"), nor over houseCeil % (the
  // author, 2026-12-02, on Castile at 46.5%: a ceiling near 35%, "Yes"). Since the standard aim
  // went to 15 both are checks, not aims: sim/best.js flags a house outside them.
  houseFloor: 10, houseCeil: 35,

  // Loyalty (0-100) of each province and each bound realm.
  loyBase: 45, loyMargin: 0.7, loyFaith: 10, loyCulture: 5, loyFresh: 15,
  loyTax: { low: 6, normal: 0, high: -10 }, loyCapital: 30, loyTie: 10,
  loyDrift: 0.2, loyNoise: 5,
  revoltBelow: 25, revoltScale: 40,
  rebelsPerDev: 1.5, suppressRatio: 1.2,

  // Succession.
  inherit: 0.4, heirBase: 10, heirDip: 1.5, heirAdult: 8, heirChild: -5, heirKin: -10,
  // A child heir's regent (2026-12-03, the author's word): aid is the share of the gap between a
  // child's start and a grown heir's that the regent closes (half: +6.5 authority); seize the
  // chance a year that the regent takes the throne (an infant's sixteen years: about 39%).
  regency: { aid: 0.5, seize: 0.03 },
  shockBase: 12, shockOver: 25, shockFrom: 0.7,
  // The crown's cards (docs/FRAME-crown.md, approved 2026-12-03; first guesses, tuned by the gate).
  // At a succession: oaths cost `oath` gold a level of wealth and halve the shock there; a grant
  // gives the provinces more likely than `kinFrom` to rise to a kinsman, bound at `kinLoy`;
  // riding the realm meets the risings with `rideHand` of the army, at war too, and each put down
  // gives `rideAuth` authority. At a revolt: treating costs `treat` gold a level, raises loyalty
  // by `treatLoy` and costs `treatAuth` authority in all; a released province is bound at `releaseLoy`.
  // A quiet succession's boon (authority.js crownBoon; the author, 2026-12-04), and good play's
  // reading of it: the feast when authority is within `short` of the load.
  reign: { feast: 3, charters: 10, hoard: 1, short: 5 },
  crown: { oath: 5, kinFrom: 0.5, kinLoy: 60, rideHand: 1, rideAuth: 2, treat: 5, treatLoy: 15, treatAuth: 2, releaseLoy: 50,
    // Vassals at a succession (the author's century, 2026-12-06: "vassals are not reliable enough
    // to survive"; 212 of 306 vassals that broke free did so within two years of their lord's
    // succession, 12 runs). A bound realm takes vassalShock of the shock, none when tied by
    // marriage, and for graceYears its homage holds against the new lord's want of authority.
    vassalShock: 0.5, graceYears: 5 },

  // Life (annual rates; a turn takes half).
  death: [[15, 0.04], [40, 0.015], [50, 0.03], [60, 0.05], [70, 0.09], [200, 0.16]],
  birth: 0.4, fertileTo: 42, rulerFertileTo: 60, adult: 16,
  battleDeathLost: 0.04, battleDeathWon: 0.01,
  // A ruler taken in battle (src/engine/captive.js; docs/FRAME-captive.md, approved 2026-12-09).
  // Starting values, to be measured. A ruler leading in person in a lost battle is taken `taken`
  // of the time (beside the death above, never as well); a son leading the second army the same.
  // While held his authority falls authFall a half-year. The captor's ransom is `price` of his
  // realm's half-years of income (a son's sonPrice of that), paid whole or in `instal`
  // half-yearly parts; land ceded costs cedeAuth (as a lost war); the realm may crown the heir
  // once he has been held crownAfter half-years, and a ruler set aside comes back as a pretender
  // `claimant` of the time. A captor who keeps him is asked again after `review` half-years, and
  // while the war goes on his realm bargains from weakness: keepScore a half-year to the captor's
  // side. A missed instalment, refused, costs defaultAuth and defaultInfamy.
  captive: { taken: 0.06, authFall: 2, price: 10, sonPrice: 0.5, instal: 10, cedeAuth: 8, crownAfter: 8, review: 4,
    keepScore: 0.1, defaultAuth: 6, defaultInfamy: 1, claimant: 0.5, claimantAfter: [2, 8] },
  tieTurns: 40, maxTies: 3, marryAccept: 0.7,
  union: 0.5, kinGrow: 0.04,                       // a tied house inherits a realm whose line ends

  // Money and men.
  tax: { low: 0.75, normal: 1, high: 1.35 },
  // Raising a province a level costs buildCost a level reached, and buildSteep more for each
  // level past 2 (realm.js buildPrice). With none, 44% of provinces were at the cap by 1150 and
  // 67% by 1200 (6 centuries); with 0.5, 14% and 47% (the author, 2026-12-02: "A little steeper").
  hubGold: 3, buildCost: 6, buildSteep: 0.5, devMax: 6, wallCost: 20, wallMax: 4,
  raiseSpare: 80,   // gold every realm keeps after raising a building in a slot (policy.js; KILLGATE round 11)
  // Pacts (src/engine/pacts.js; the author, 2026-12-02: "Alliances and pacts"). An alliance lasts
  // allianceTurns, a pact of peace napTurns (half-years); a realm keeps at most maxAlliances and
  // maxNaps; a pact is offered within reach (D.reach.envoy, world.js reachOf); a refused offer may be made again
  // after cooldown turns. The other side takes it with chance 0.5 + (attitude - need) /
  // chanceSpread, at most chanceMax; a pact of peace needs napStronger less from a weaker realm.
  // Breaking a pact costs breakAuth authority and breakInfamy infamy, and every house thinks
  // brokenAtt worse of the breaker for brokenTurns; refusing an ally's call costs refuseAuth and
  // ends the alliance. An ally joins a war on its partner with chance join. att: the parts of one
  // house's attitude to another (pacts.js attitude). A rival seeks a pact only against a
  // neighbour `threat` times its strength (policy.js). Tuned: with an alliance needing 25 and any
  // stronger neighbour a threat, 27 to 30 alliances stood at the end of a century (8 centuries,
  // Castile), nearly every realm in one; with these, 15 to 24.
  pact: { allianceTurns: 40, napTurns: 20, maxAlliances: 2, maxNaps: 3, cooldown: 8,
    need: { alliance: 40, nap: 10 }, napStronger: 10, chanceSpread: 40, chanceMax: 0.95, threat: 1.3,
    breakAuth: 10, breakInfamy: 1.5, brokenAtt: 30, brokenTurns: 40, refuseAuth: 6, join: 0.85,
    att: { tie: 25, family: 10, otherFaith: -20, ally: 30, nap: 10, war: -100, truce: -15, infamy: -6, threat: 20, stronger: 10, fear: -10, dip: 3 } },
  // Trade as an investment (the author, 2026-12-02: "Both, but have the ships or caravans be
  // upgrades for the routes, not units you assign. Maybe 2 levels there? Maybe the second upgrade
  // improves the protection of your caravans/ships as well."). A trading post grows through three
  // levels (post, fondaco, quarter): cost to reach each, its sway against today's post, and the
  // trade advances one of which the quarter needs. A route takes ships or caravans at two levels:
  // cost, the realm's share of the route multiplied by `share`; the second level also keeps
  // `guard` of that share paid while the route is cut, halves piracy on the realm's ventures
  // there (`piracy`) and returns `cut` of a stake when the route is cut. Tuned.
  postLv: { cost: [60, 120, 200], sway: [0.5, 1, 1.6], needs: ['fairs', 'commenda', 'credit', 'compass'] },
  lane: { cost: [80, 160], share: [1.25, 1.5], guard: 0.3, piracy: 0.5, cut: 0.75 },
  postCost: 60, postGold: 2, postReach: 4,   // a trading post abroad: price, income a turn, hops from your land
  postAlong: 2,                              // a post of this level opens the hubs along its routes (trade.js canPost)
  postDip: 4, postAuth: 50,                  // posts kept: 1, plus 1 a postDip points of diplomacy and a postAuth of authority
  // Reach (world.js reachOf; the author, 2026-12-07, "4 hops" and "2 hops"): hops, by land or
  // sea lane, from a realm's land (and its vassals' land and, for envoys, its trading posts).
  reach: { envoy: 4, war: 2, bind: 4 },
  mercCost: 2, mercMax: 0.35, mercKeep: 10,   // gold per thousand; up to a third of the levy again (half until 2026-12-29, FRAME-strongholds D); gold kept back
  // ...or this share of the treasury, whichever is more (the author, 2026-12-07, agreeing: hiring
  // with all but 10 gold emptied his treasury every half-year at war).
  mercKeepShare: 1 / 3,
  menPerDev: 0.8, refill: 0.12, upkeep: 0.4,
  horse: { turkic: 2, cuman: 1.5 },   // steppe peoples raise more riders from the same land

  // War.
  commit: 0.8, defCommit: 1, allyCommit: 0.5,
  // The player's war orders (no bot gives them): how much of the army a realm sends, against
  // the rule's share, and the most any share can be raised to.
  commitBy: { light: 0.5, normal: 1, full: 1.25 }, commitMax: 1,
  crushing: 0.8, homeBonus: 1.15, generalBonus: 0.06, luck: 0.6,
  lossLoser: 0.35, lossWinner: 0.12,
  // Strongholds (FRAME-strongholds; strongholds.js), men in thousands. Garrison: `wall` for each
  // level of walls, `keep` and `capital` more; it refills `refill` of its strength a half-year. A man
  // inside fights as 1 + perWall a level + perKeep. Stores last 1 + perStore a level of walls (with
  // advances; a capital's count capitalWalls more; x `small` for a house of one or two provinces)
  // half-years of summer, winterSiege as fast in winter; `fed`: an army inside this large doubles the
  // hunger. A camp closes a town with campPer times the men inside (campMin at least) and
  // loses camp of its men a half-year, campWinter in winter. A storm (armies.js canStorm): a stronghold's
  // stores must first be `stormFrom` gone,
  // and no camp empties more than `most` of them in a half-year; the loser's share `storm` of
  // its men, the winner's `storm` x how near the other came; a general storms at `nerve` to one.
  hold: { wall: 0.2, keep: 0.5, capital: 0.5, refill: 0.25, perWall: 0.25, perKeep: 0.75, perStore: 0.4, capitalWalls: 2, small: 1.2, fed: 2,
    campMin: 0.5, campPer: 2, campFull: 1.25, camp: 0.03, campWinter: 0.06, storm: 0.3, stormFrom: 0.34, most: 0.5, nerve: 1.5, hunger: 0.5 },
  // A realm's levy past `at` thousand grows as its power `pow` (FRAME-strongholds D): 40 raises 26, 100 raises 38.
  levyCap: { at: 20, pow: 0.4 },
  // Small realms hold harder (SPEC 2026-12-05; the author: "by 1150, I am surrounded by giants").
  // A realm of at most `provs` provinces fights at `home` times its strength on its own land, and
  // a siege of its towns goes at 1/`hold` of the pace. When a realm at least `ratio` times as
  // strong attacks it, the strongest house within `reach` provinces of its capital that is at
  // peace, free to fight the attacker and at least `match` times as strong as it, may stand
  // with it: a rival with chance `protect`, the player by a card that costs nothing to refuse.
  // The pace of war (FRAME-pace; the author: "Too many wars quickly are my problems").
  // Excused (at war, or crowned within crownTurns): an ally's or liege's call may be refused at no
  // cost; a rival excused comes with chance `excused`; the bots come when the side they would join
  // is at least joinOdds times the other with them in it. Weariness, 0 to 1: +wear each half-year
  // for each war a realm is in, -restore each half-year at peace; levies refill at (1 - weariness)
  // of their pace, every province's loyalty aims loy x weariness lower, and good play starts no
  // war above declareMax.
  pace: { crownTurns: 4, excused: 0.3, joinOdds: 1.2, wear: 0.06, restore: 0.12, loy: 12, declareMax: 0.5 },
  // The laws of succession (docs/FRAME-envoys.md §1, approved 2026-12-05). Tuned, not sourced.
  //   shares     younger grown sons who take a share under partition
  //   twoFrom    a realm of this many provinces or more gives each share two provinces, else one
  //   shareLoy   a share's loyalty to the eldest when it is made
  //   changeTurns, changeAuth, changeLoy  a change of law: its half-years, its authority at the
  //              start, and how far every province's loyalty aims lower while it runs
  //   nameAuth   naming an heir under designation; passed: the contentment an elder son loses
  //   con0       a son's contentment when he comes of age; fret: what he loses a year unplaced,
  //              by law; riseBelow: under it he may rise at the succession, at (riseBelow - con)
  //              / riseScale
  //   nameGap    a rival names a younger son when his abilities sum this much above the eldest's
  //   changeFrom a rival under partition with this many provinces changes to the eldest son's law
  //   holdMargin, holdYears  leaving partition or seniority needs authority this far above its
  //              load and this many years on the throne, and Roman and canon law or the madrasa
  law: { shares: 2, twoFrom: 8, shareLoy: 70, changeTurns: 8, changeAuth: 12, changeLoy: 6, nameAuth: 6, passed: 20,
    con0: 60, fret: { part: 3, sen: 3, des: 3, eld: 5 }, riseBelow: 30, riseScale: 60, nameGap: 3, changeFrom: 8, holdMargin: 25, holdYears: 15 },
  // Deals between houses (docs/FRAME-envoys.md §3, deals.js). Gold a point of attitude; how long
  // between offers to one house (half-years); tribute's terms in years and what a year of it is
  // worth to the taker; a province: years of its dues (2 gold a level a year), the giver's
  // reluctance on top and a floor; a marriage's tie, and what a daughter sent away costs; bending
  // the knee: what each province costs the giver and is worth to the taker, the limits (as a
  // vassal offer), the vassal's loyalty and the liege's authority; a tribute not paid; the screen's
  // gold and tribute sliders move in steps of `step`, tribute up to tributeMax a year. Tuned.
  // The house's notices at court (views.js notices): the ruler is marked old at this chance of
  // dying within the year (age 60), a child from this age with no tutor.
  notice: { oldRisk: 0.05, tutorFrom: 6 },
  deal: { attGold: 2, cooldown: 4, tributeYears: [5, 10], tributeTrust: 0.8, landYears: 10, landPride: 1.5, landFloor: 20,
    tie: 30, daughter: 10, bindCost: 60, bindGain: 30, bindMaxProvs: 3, bindRatio: 2.5, bindLoy: 65, bindAuth: 2, defaultAuth: 6,
    sweeten: 0.5, step: 5, tributeMax: 40 },
  // The family's acts (docs/FRAME-envoys.md §2). Tuned, not sourced.
  //   betroth    the youngest age a child can be matched abroad
  //   tutorGold, tutorGrow  a tutor's gold a year, and the ability it adds a year
  //   landLoy, landCost     a province held by a content son: its loyalty aims this much higher,
  //                         and its cost on the grip is this share of what it was
  //   churchAuth the authority a child given to the church brings; mend: a placed son's
  //              contentment a year
  family: { betroth: 6, tutorGold: 4, tutorGrow: 0.3, landLoy: 10, landCost: 0.5, churchAuth: 4, mend: 6, placedFret: 0.5 },
  // Governors (docs/FRAME-era527.md; governors.js), only in an era that names them. Starting values.
  //   from, least, most  provinces a realm needs to name one, and the fewest and most he holds
  //   share      his land's weight on the ruler's authority; keep, keepStw: the dues he keeps, less
  //              for each point of stewardship over 5; keepLevy: the levy he keeps
  //   guard      how much fuller his walls are manned at 10 in war
  //   men        the three on offer each year: war from, to, and standing at the start
  //   honour     gold for each level of his land's wealth; honourUp the standing it buys, honourLess
  //              of that for each honour the man has had before
  //   claimMax   the half-years a war for the throne may run before he keeps what he holds
  //   base, drift, noise and the parts of his standing (standParts); restless, riseBelow, riseScale
  gov: { from: 8, least: 2, most: 12, share: 0.18, keep: 0.33, keepStw: 0.02, keepLevy: 0.33, guard: 1, deputy: 3,
    men: [[7, 9, 55], [4, 6, 65], [2, 4, 75]], honour: 3, honourUp: 15, honourLess: 0.7, base: 60, drift: 0.2, noise: 4, margin: 0.3, able: 4, yearsMax: 15, fame: 4, fameFade: 0.85,
    wealth: 60, wealthFrom: 0.15, tax: 8, child: 15, newReign: 8, restless: 40, riseBelow: 25, riseScale: 50, riseAuth: 8, riseWith: 55, crushAuth: 6, newThrone: 50, claimMax: 24 },
  small: { provs: 2, home: 1.3, ratio: 2, reach: 3, match: 0.75, protect: 0.6 },
  // War in winter (FRAME-turn, 2026-12-01): a siege goes at winterSiege of its pace, a marching
  // army loses winterLoss of the men it sends, and a rival advances only at winterNerve times
  // the other side's strength.
  winterSiege: 0.5, winterLoss: 0.08, winterNerve: 1.5,
  // Armies on the map (FRAME-turn B1; armies.js). One army per `per` provinces, at most `max`;
  // an army moves `move` provinces a turn, `moveHorse` if it is horse alone (the author's
  // numbers); a general meets an invader at `meet` times its strength or better; an army more
  // than supplyHops from friendly land loses supplyLoss of its men a turn.
  armies: { per: 10, max: 3, byHand: 4, least: 0.3, move: 2, moveHorse: 3, meet: 1, supplyHops: 2 }, supplyLoss: 0.03,
  // Battle plans (FRAME-battle; war.js BEATS): in a battle, the plan that beats the other's
  // fights at planEdge. A siege digs in (siegeDig x
  // the progress, and no battle unless the defender comes out); a raid plunders raidLoot gold a
  // point of the province's wealth (x raidHold if the defender sits behind its walls) and takes
  // raidLoy of its loyalty, and takes no ground. A captain leads at captainMar, and only a
  // ruler leading in person risks death. planSwerve: how often a rival does not pick the plan
  // its temperament would, so its plan cannot be read.
  planEdge: 1.3, siegeDig: 1.4, raidLoot: 4, raidHold: 1.5, raidLoy: 4, raidScore: 0.05, captainMar: 4, planSwerve: 0.25,
  // A war ends when one side leads by warScore (land held by its wealth, battleScore a battle
  // won), a capital falls, warMax turns pass, or whiteIdle turns in a row pass with no battle
  // and no siege pressed and no land held (a white peace; three turns: a year and a half,
  // since wars are fought in either season). Until 2026-12-01 the white peace came
  // after two years with no land taken, sieges or not: 83% of wars ended at exactly two years,
  // and the author's Aleppo siege, 60% done, was called off ("war forced to be a truce after 2
  // years? Wars feel far too prolonged").
  // rest: turns after a peace before a realm may declare another war. 8 (four years) until
  // 2026-12-02; the author: "waiting years between wars is unrealistic and boring. 1 or 2 turns
  // max". truce: turns of truce with the realm just fought; 20 (ten years) until 2026-12-02,
  // then 10 at the author's word, to match the shorter rest.
  warMax: 10, warScore: 0.4, battleScore: 0.25, whiteIdle: 3, neverMet: 6, truce: 10, takeMax: 2, rest: 2,
  // The player's cards (cards.js; no bot chooses these): gold a beaten realm pays as tribute
  // for each province it would have lost, and the authority lost by refusing a friend's call.
  // A peace's terms priced in the war's score (war.js peaceOffer; the author, 2026-12-02: "Score
  // buys terms"). A province costs its share of the loser's wealth times `held` if held, `open`
  // if untouched, between them by the siege left if besieged; binding costs `bind`. A winner
  // that fights on is offered peace again only when it leads by `again` more. Tuned.
  // ransom: gold a level of wealth, to keep a province a winner asks for. A beaten rival
  // (policy.js yield) refuses a peace decided by the score when its strength is at least `refuse`
  // times the winner's, and buys land back only while `reserve` gold stays in its treasury.
  // haggle: a beaten realm under this share of the winner's strength gives what is asked, whatever
  // the score (the author, 2026-12-03); at or above it, it offers what the score buys.
  peace: { held: 0.5, open: 2, bind: 0.5, again: 0.25, fightSiege: 0.5, ransom: 15, refuse: 1, reserve: 15, haggle: 0.5 },
  tributePer: 25, refuseAlly: 3, refuseLiegeLoy: 15,
  // Holy war (docs/FRAME-holywar.md). Zeal 0-100 for each faith that calls holy war: latin
  // high in 1100, a year after Jerusalem fell to the First Crusade; Sunni low and divided.
  zeal0: { latin: 50, sunni: 20 },
  zealCall: 50, zealSpend: 25, zealCool: 1,           // a call needs 50; it spends 25; zeal cools 1 a winter
  zealGrievance: { latin: 1.5, sunni: 0.7 },          // ...and grows each winter while another faith holds Jerusalem
  holyLandFirst: 4,                                    // a latin call's preference for targets near Jerusalem
  zealProv: 3, zealHoly: 15, zealJerusalem: 30,        // land lost to another faith; a holy place; Jerusalem
  holyRest: 40,                                        // turns a faith rests after a call before its next: twenty years (2026-12-03)
  zealOutremer: 15, outremerHops: 3,                   // latin land this near Jerusalem lost to another faith burns as a holy place (Edessa, 1144)
  zealWin: 10, zealFail: 15,                           // the other faith's zeal after a win; the caller's after a failure
  callAuth: 60, romeGrant: 0.7, romeTie: 0.2,          // authority to preach a call; Rome grants, more readily to a tied house
  // The election of a holy war's leader (holywar.js holyCall; the author, 2026-12-02): the
  // faith's `voters` greatest houses by influence vote among themselves and the `others` best
  // soldiers of the faith beyond them. A voter scores each candidate: itself `self`; another by
  // `att` x its attitude toward it / 50, plus `infl` x its influence over the most influential
  // candidate's, plus `mar` x (its ruler's martial - 5) / 5. Votes are weighed by the voter's
  // influence. Tuned.
  ledgerEvery: 10,   // the ledger records each house's weight every ten turns (five years), for its trend
  elect: { voters: 4, others: 2, self: 1, att: 1, infl: 1, mar: 0.6 },
  jihadReach: 4,                                       // hops from the target within which Sunni realms are called
  answerHalf: 10, answerTenth: 3, answerHome: 5,       // authority for sending half the army, a tenth, fighting at home
  refuseShame: 0.2,                                    // authority lost refusing: this share of the zeal at the call
  answerWon: 4, lootPerDev: 10,                        // for a half contingent when the holy war wins: authority, and gold per wealth taken
  roadGold: 10,                                        // gold spent on the road by a half contingent
  crusaderKeep: 0.5,                                   // a crusade called for Byzantium: chance the crusaders keep a conquest
  jihadBind: 0.8, jihadBindRatio: 0.8,                 // a won jihad binds a reluctant neighbour this weak, with this chance
  // The military orders (with the armed pilgrims before them): from 1100; each grows toward orderBase + orderZeal x latin zeal +
  // orderPatron a patron (thousands of men), by orderDrift a winter.
  orders: ['temple', 'hospital'], orderFrom: 0,
  orderBase: 1, orderZeal: 0.02, orderPatron: 1.3, orderDrift: 0.25,
  // Armed pilgrims to a latin Jerusalem: thousands a summer, and the most above its levy. 1 and 5
  // until 2026-12-02, when Jerusalem won 7.0 ±2.6% (100 seeds) and lost its capital in most
  // centuries, nearly always to Egypt; the author: "10 should be our minimum". At 3 and 8 it won
  // 15.0 ±3.6 (the same seeds). The pilgrim fleets of 1101-1110 kept the early kingdom alive.
  // Tuned, not sourced.
  pilgrims: 3, pilgrimCap: 8,
  chapterMen: 1, patronCost: 40, patronUpkeep: 1,      // a patron's chapter at home (each patron funds more than its chapter: the rest goes East); its gift; gold a turn

  // A house of your own (docs/FRAME-newhouse.md B): points over martial, stewardship and diplomacy
  // (the six historical rulers sum 16 to 21), each within min and max; and the three ages a
  // founder can start at, with the family each brings.
  founder: { points: 15, min: 2, max: 8,
    ages: { young: { age: 24, spouse: null, kids: [] }, settled: { age: 34, spouse: 29, kids: [6, 3] }, old: { age: 52, spouse: 46, kids: [25, 20, 13] } } },

  // Trade routes (src/engine/routes.js; FRAME-trade). A province on a route is worth its good x
  // (routeBase + routeDev x its wealth); a route not cut pays routeGold x its worth a half-year,
  // shared at its hubs: the holder holdWeight, each realm swaying the hub its share x
  // swayWeightTrade, a charter doubling it (charterWeight). A venture of stakes[] gold returns
  // after ventureTurns with 1 + ventureRate x the route's worth / ventureNorm, ventureCut of the
  // stake if the route is cut, less piracyTake with chance piracy. A charter costs charterCost and
  // lasts charterTurns.
  routeBase: 0.6, routeDev: 0.1, routeGold: 1.1, holdWeight: 1, swayWeightTrade: 2, charterWeight: 2,
  stakes: [20, 40, 60], ventureTurns: 2, ventureRate: 0.25, ventureNorm: 7.5, ventureCut: 0.5, piracy: 0.1, piracyTake: 0.3,
  charterCost: 50, charterTurns: 20, maxVentures: 2,

  // Men-at-arms (src/engine/army.js; FRAME-army). A regiment is size thousand men; a realm keeps
  // slots + one a two provinces (+1 for a marshal of 6+); its own culture's type costs ownCost and
  // fights at ownWorth; upkeep doubles at war (warUpkeep); refilling costs refillPrice of the
  // price for the men missing; a regiment facing its counter loses counterCut of its edge when
  // counterScale x the counter's share of the enemy reaches 1; a man-at-arms counts maaPower
  // levymen when a realm's strength is weighed; each engineer regiment adds engineer to a
  // siege's progress, each light horse regiment lightPlunder to a raid's.
  // Research, slots and growth (src/engine/tech.js; step 3 of FRAME-turn, FRAME-buildings).
  // An advance costs cost x (1 + perHeld x advances held), less up to `spread` when spreadFull
  // of the realm's contacts hold it. Points a half-year: base + perDev x wealth (to devCap) +
  // perSkill a point of the steward's and chaplain's mean skill above 4, plus buildings.
  // Tuned for about seven advances learned in a century (the author).
  tech: { cost: 35, perHeld: 0.1, spread: 0.4, spreadFull: 0.5, base: 0.4, perDev: 0.05, devCap: 30, perSkill: 0.1 },
  // Slots: base, one more at each wealth of `at`, one for a capital or hub, at most max (the author: 2 to 5).
  slots: { base: 2, at: [3, 5], max: 5 },
  // A quiet, loyal province's wealth rises a level with chance rate x (1 + its growth) /
  // (1 + perDev x (wealth - 1)) a half-year: about one level a century in a quiet realm's land.
  grow: { rate: 0.007, perDev: 0.15, loy: 50, spare: 1 },

  army: { edge: 2, size: 1, slots: 2, ownCost: 0.8, ownWorth: 1.15, warUpkeep: 1.5, refillPrice: 0.5, counterCut: 0.5, counterScale: 3, maaPower: 1.5, engineer: 0.35, lightPlunder: 0.25,
    // A regiment's share of its side's battle losses (the author, 2026-12-15: "Regiments who were
    // countered should take more, those who had an advantage and weren't countered should take
    // less"; army.js lossOf): its side's loss times 1, plus lossCountered as far as the enemy's
    // regiments are of the type that beats it (lossScale of them, a half, is all the way); less
    // lossCounters as far as they are of a type it beats, and less lossFit where its side's plan
    // is its own (worth lossSuited levymen or more), these two only as far as it is not
    // countered itself; plus lossFit where the plan is worth less than a levyman. Kept between
    // lossMin and lossMax times the side's loss.
    lossCountered: 0.8, lossCounters: 0.4, lossFit: 0.25, lossSuited: 2, lossScale: 2, lossMin: 0.3, lossMax: 2.5 },

  // A lord inside a kingdom (FRAME-newhouse A): the favour a new lord starts with; the chance a
  // liege grants a lord who fought beside him one of the provinces he takes (x favour/100); the
  // favour lost by refusing the liege's summons, and by rising against him.
  lordLoy: 70, grantChance: 0.5, refuseLiege: 15,

  // Objectives (src/engine/objectives.js; FRAME-objectives): Legacy for each of a house's three
  // met at the end, and the wealth a "raise your lands" aim asks for.
  objLegacy: 0.1, objWealth: 4, objAim: 1.5,   // objAim: how much more a bot values an objective's land or realm as a war target

  // The council (src/engine/council.js; FRAME-council). Skill 1-8; bonuses are a little a point
  // above 4. Loyalty settles toward loy0, plus kinLoy for kin, minus foreignLoy for a foreigner,
  // plus loyAuth a point of authority over 50 and loyDip a point of diplomacy over 5, moving
  // loyDrift of the way each winter. Under treachery, after a rumour, a councillor betrays with
  // chance betray a winter.
  // A candidate is ageMin to ageMax years old; a councillor past dieFrom dies with chance dieRate
  // a year for each year past it. With candidates of 22 to 55 and death from 50, the player's
  // realm lost 12.9 councillors a century (24 centuries), "too frequently" (the author's playtest,
  // 2026-12-02); with these, 6.5, at a median age of 72.
  council: { dieFrom: 60, dieRate: 0.01, ageMin: 25, ageMax: 45, empty: 2, pool: 4, loy0: 60, kinLoy: 15, foreignLoy: 15, loyAuth: 0.3, loyDip: 3, loyDrift: 0.2,
    stewardIncome: 0.03, chaplainAuth: 0.15, chancellorMarry: 0.03, courtMarry: 0.2,
    treachery: 30, betray: 0.35, embezzle: 6, factionLoy: 20, factionAuth: 4, dismissLoy: 10, dismissAuth: 2, bribeGold: 20, bribeLoy: 25,
    // A task is done every half-year turn since 2026-12-01 (FRAME-turn), so the rates a task
    // moves are half the yearly rates they were tuned at.
    calmLoy: 0.75, claimTurns: 10, drill: 1.3, collectGold: 0.4, collectLoy: 1.25, overseen: 0.7, settleLoy: 0.75, preachZeal: 0.05, clergyAuth: 0.075, easeRate: 0.75,
    // An order ends itself at its goal: a vassal or province calmed to goalLoy; a task with no
    // goal of its own runs orderTurns. Then the seat goes back to its judgement.
    goalLoy: 70, orderTurns: 2,
    heirLearn: 0.25 },

  // A house's moments (src/engine/moments.js; FRAME-story, approved 2026-12-18). Each comes once a
  // run, inside its window of years, when the state allows. Gold and regard are judgement, on the
  // matters' scale (a raid remembered at −20, a match at +15); measured with gate:best.
  // The Papacy (FRAME-papacy, the author 2026-12-23): sacred, never annexed or bound, and Rome
  // taken a moment. seat: the pope's city. A pope is elected at ageFrom to ageTo. A Latin war on
  // him costs `sacrilege` authority (none with a claim) and every Latin house's regard by `regard`;
  // the Latin houses nearest Rome, within `reach` provinces, stand with him at chance `join`, at most joinMax. A Latin house
  // values the war at prizeMul of its land. The moment's roads: a pope of your own, bound for
  // puppetTurns (every Latin house's regard falls by puppetRegard; the strongest of them gains a
  // claim on you, a rival pope's champion); terms, termsGold and blessAuth, ties for tieTurns and
  // the pope's favour; hold, excommunication: excomAuth a year, every Latin war on you costs no
  // authority, and every askEvery half-years the pope asks for Rome back (returnAuth if given; a
  // rival gives it when its authority falls under giveBelow).
  papacy: { seat: 'rome', ageFrom: 55, ageTo: 75, sacrilege: 10, regard: 20, reach: 3, join: 0.35, joinMax: 2, prizeMul: 0.25,
    puppetTurns: 40, puppetRegard: 25, infamy: 3, termsGold: 60, blessAuth: 6, tieTurns: 30, favour: 20,
    excomAuth: 4, askEvery: 8, returnAuth: 4, giveBelow: 30 },
  moments: {
    claimTurns: 20,                                          // a claim from a moment: ten years
    heirless: { from: 1115, to: 1140, buyGold: 120, buyBind: 0.55, bindLoy: 60, papalWrong: 15, truce: 20, favour: 20 },
    antipope: { from: 1125, to: 1145, land: 3, auth: 10, wrong: 25, favour: 15, waitLoy: 5, buyGold: 100, buyAuth: 5 },
    popetaken: { from: 1130, to: 1160, after: 8, blessAuth: 12, favour: 30, holdGold: 120, wrong: 30, infamy: 0.5, freeFavour: 15 },
    africa: { from: 1135, to: 1160, weaker: 1.5, tributeGold: 80, wrong: 20, tradeGold: 40, favour: 15 },
    greece: { from: 1140, to: 1160, loot: 100, wrong: 30, infamy: 0.5, homeLoy: 5 },
    benevento: { from: 1150, to: 1170, below: 20, auth: 5, truce: 40, favour: 30, payGold: 80, payFavour: 15 },
    admiral: { from: 1150, to: 1175, skill: 6, loy: 50, baronsAuth: 8, baronsLoy: 12, keepLoy: 5, dismissLoy: 5 },
    africarise: { from: 1150, to: 1175, stronger: 0.6, truce: 30, holdGold: 60, holdLoy: 20, fortifyLoy: 8, wallsMax: 5 },
    lastheir: { from: 1170, to: 1200, homeAuth: 6, claim: 40 },
    // Byzantium, Jerusalem and France of 1347 (stories.js). A cost is priced by the realm's income
    // like any matter's; a gain is not, so it is written at the size of that house's purse.
    // Costs are set to about two thirds of the gold the house has in hand when the moment comes: at
    // the first prices seven of the eight priced answers could seldom or never be given (R43).
    devol: { from: 1104, to: 1125, oathGold: 10, oathBind: 0.6, oathLoy: 55, leaveLoy: 5, truce: 20, favour: 25 },
    privilege: { from: 1118, to: 1135, duties: 220, raidLoy: 10, wrong: 30, rivalGold: 110, rivalWrong: 15, favour: 25, renewAuth: 3, truce: 30, coast: ['crete', 'cyprus', 'thebes', 'peloponnese', 'dyrrachium', 'smyrna'] },
    hosts: { from: 1140, to: 1200, ferryGold: 14, ferryLoy: 8, favour: 25, oathAuth: 5, oathWrong: 15, shutMen: 0.15, shutWrong: 25 },
    arrest: { from: 1165, to: 1182, seizeGold: 320, seizeAuth: 5, infamy: 0.5, wrong: 40, fineGold: 140, fineWrong: 15, guardAuth: 2, guardLoy: 7, truce: 20, favour: 25, coast: ['crete', 'cyprus', 'thebes', 'peloponnese', 'dyrrachium', 'smyrna', 'attaleia', 'trebizond'] },
    frontier: { from: 1160, to: 1182, marchMen: 0.2, fortGold: 35, wallsMax: 5, termsAuth: 4, truce: 30, favour: 20 },
    asen: { from: 1180, to: 1197, taxGold: 180, refuseAuth: 5, refuseLoy: 30, marchMen: 10, marchLoy: 10, grantAuth: 4, grantLoy: 25 },
    adelaide: { from: 1108, to: 1122, dowry: 110, wrong: 40, keepGold: 60, keepAuth: 5, declineAuth: 5 },
    templars: { from: 1118, to: 1135, houseMen: 0.35, houseLoy: 5, roadLoy: 10, refuseAuth: 6 },
    fleet: { from: 1120, to: 1155, pactMen: 0.35, pactAuth: 4, favour: 25, hireGold: 9, hireMen: 0.35, aloneGold: 35 },
    unur: { from: 1138, to: 1155, marchMen: 0.25, wrong: 30, subsidy: 60, truce: 20, favour: 25 },
    egypt: { from: 1160, to: 1175, marchMen: 0.3, marchLoy: 6, tribute: 90, wrong: 20, truce: 20, leaveLoy: 6 },
    springs: { from: 1175, to: 1195, stronger: 1.1, win: 0.3, winAuth: 15, loseMen: 35, loseAuth: 5, truceGold: 18, truce: 12, wellsLoy: 6, wellsMen: 0.2 },
    estates: { from: 1355, to: 1368, grantGold: 150, grantAuth: 7, grantLoy: 4, coinGold: 110, coinLoy: 7, crushAuth: 6, crushLoy: 20 },
    apanage: { from: 1361, to: 1385, sonLoy: 30, crownAuth: 6, crownLoy: 12, leaveGold: 90 },
    madness: { from: 1388, to: 1402, dull: 2, unclesAuth: 5, unclesLoy: 15, cureGold: 12, cure: 0.35, brotherAuth: 5, brotherLoy: 12 },
    murder: { from: 1404, to: 1420, pardonAuth: 5, pardonLoy: 25, hushGold: 12, hushLoy: 8, justiceAuth: 7, justiceLoy: 30 },
    maid: { from: 1425, to: 1440, trustMen: 0.25, trustAuth: 3, testLoy: 7, sendAuth: 4 },
    ordinance: { from: 1436, to: 1450, raiseGold: 13, raiseMen: 0.3, raiseAuth: 6, raiseLoy: 12, princesAuth: 4, princesLoy: 15, disbandGold: 90, disbandMen: 15, disbandLoy: 6 },
  },

  // The winter's matters (src/engine/matters.js; DESIGN §4). Every realm draws them, the player's
  // and every rival's; the last answer of each is what ignoring it costs.
  matters: {
    max: 3,                                                  // matters in the tray, at most
    // A matter waits `wait` turns for an answer, then its last answer is taken; a kind does not
    // arise again within `every` turns of the last time (a year: the rate it was tuned at).
    wait: 1, every: 2,
    unrestLoy: 45, garrisonGold: 15, garrisonLoy: 12, grantAuth: 3, grantLoy: 20, unheardLoy: 3,
    vassalLoy: 60, giftGold: 20, giftLoy: 15, demandLoy: 5, demandAuth: 1, demandFail: 10, slightLoy: 5,
    offerChance: 0.5, offerReach: 8, offerEvery: 4, dowryGold: 20,
    merchantChance: 0.5, charterTurns: 20, charterGold: 1.5, charterAuth: 1, taxGold: 15, refuseAuth: 1,
    orderChance: 0.25, orderEvery: 10, orderPrice: 0.75,
    raidChance: 0.45, raidGold: 4, raidInfamy: 0.5, forbidAuth: 1,
    threatRatio: 1.3, threatChance: 0.6, levyGold: 20, levyMen: 0.15, bribeGold: 15, bribeTruce: 6,
    callBand: 20, callChance: 0.4, preachZeal: 7, preachAuth: 1, quietZeal: 4, quietAuth: 1,
    // The deeper court (the author, 2026-12-02: "Double them, and chains"). A kind arises at most
    // capAll times a century (cap: the pressing kinds), and not again within gap turns (the
    // pressing kinds: `every`). Twelve new kinds and four that follow from an earlier answer
    // (sect, claimant, creditors, pretender), each `After` a range of turns. Tuned.
    capAll: 4, cap: { debt: 10, unrest: 10, threat: 10, vassal: 10, rumours: 10, fire: 2, relic: 2, bastard: 2, captive: 50, ransom: 50, owed: 10, ports: 12, court: 12, wages: 12, penitents: 12, company: 40, obey: 4, council: 8, depose: 2 }, gap: 8,
    // A captive's matters (captive.js) are pressing: they come first and recur while he is held.
    pressing: ['rumours', 'debt', 'unrest', 'threat', 'vassal', 'captive', 'ransom', 'owed', 'ports', 'court', 'wages', 'penitents', 'company', 'obey', 'council', 'depose'],
    // Spread over the century (the author's Castile century, 2026-12-14: 39 and 37 matters in the
    // first two quarter-centuries, then 5, then 2): a quieter kind's cap is reached only by the
    // century's end; by each point in it, that share of the cap, rounded up (one by 1125, two by
    // 1150 for a cap of four). The pressing kinds arise as the realm's state calls for them.
    // Priced by means (the same century: garrison 76 of 79 times, a gift 59 of 69, at incomes of
    // 75 to 157 gold a turn): an answer's gold cost is its base times the realm's income a turn
    // over priceIncome, never below the base. What an answer pays in gold stays as it is. A sum
    // already named (a ransom, sized to the captive realm's income) is not priced again.
    priceIncome: 12,
    // Remembered (2026-12-15): a raid allowed on a house, and a match taken without a dowry from
    // a weaker one, are remembered by that house for mindTurns, in what it thinks of the realm
    // (pacts.js attitude).
    mindTurns: 20, raidWrong: 20, matchFavour: 15, handAuth: 2, sideAuth: 1,
    seeChance: 0.15, seeAuth: 3, seeLoy: 3, seeDeferAuth: 1, seeGold: 25, seeSellAuth: 2,
    famineChance: 0.2, famineGold: 20, famineLoy: 10, remitGold: 10, remitLoy: 6, remitAuth: 1, starveLoy: 12, starveDev: 0.3,
    pilgrimChance: 0.15, escortGold: 10, escortAuth: 2, tollGold: 12, tollAuth: 1,
    relicChance: 0.08, relicGold: 35, relicAuth: 4,
    heresyChance: 0.12, heresyLoy: 60, suppressGold: 10, suppressLoy: 8, suppressAuth: 2, tolerateLoy: 6, tolerateAuth: 2, debateWin: 4, debateLose: 2,
    sectChance: 0.6, sectAfter: [8, 14], bishopAfter: [20, 40], recogniseLoy: 15, recogniseAuth: 2, suppressMen: 0.1, suppressLoy: 10, spreadLoy: 5, spreadAfter: [8, 14], rootMen: 0.1, rootLoy: 10, rootAuth: 2, accommodateLoy: 12, accommodateAuth: 3,
    refugeeChance: 0.1, shelterGold: 10, handGold: 15, handInfamy: 0.3, claimAfter: [10, 20], claimTurns: 10, claimAuth: 1, claimRefuse: 1, restoreLoy: 70, restoreTurns: 40, restoreWait: 40, keepAuth: 3, exileGold: 40,
    loanChance: 0.25, loanGold: 60, loanPay: 6, loanTurns: 12, loanBelow: 60, creditorsGold: 15, creditorsPay: 30, concessionAuth: 2, defaultAuth: 5, defaultInfamy: 0.5,
    feudChance: 0.15, judgeAuth: 3, judgeLoy: 8, sideLoy: 15, feudLoy: 8,
    feastChance: 0.12, feastGold: 25, feastAuth: 3, feastMarry: 0.15, feastTurns: 4,
    bastardChance: 0.06, ackAuth: 2, pensionGold: 15, pretenderChance: 0.5, pretenderAfter: [10, 20], inheritLoan: 0.8, inheritMen: 0.1, inheritAuth: 2, landChance: 0.6, landAfter: [16, 32], fiefLoy: 75, fiefLand: 4, councilSkill: 5, councilLoy: 75, councilAuth: 2, crushMen: 0.15, crushLoy: 10, buyGold: 30, pretenderLoy: 25,
    fireChance: 0.06, rebuildGold: 30, corveeLoy: 10,
    scholarChance: 0.12, scholarGold: 20, scholarRp: 8,
    clergyChance: 0.4, endowGold: 20, endowAuth: 3, titheGold: 20, titheAuth: 3, snubAuth: 1,
    debtGold: 25, borrowGold: 40, borrowPay: 5, borrowTurns: 10, plateGold: 25, plateAuth: 4, disband: 0.25,
  },
};
