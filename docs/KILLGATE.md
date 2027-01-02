# Kill gate: results

**Where the build is (2026-12-10):** Stage 4, Phase 3 (calibration) of the approved
`docs/DESIGN.md`, framed in `docs/FRAME-phase3.md` and approved by the author on 2026-12-08. The
author has played five centuries on the phone (Hungary, León and Castile, Norway, Rum, Jerusalem);
the last two, read against the bot, ended above 99 of every 100 strategic runs at the same level
(`docs/FRAME-phase3.md` section 9). England and the
Fatimids joined the six houses of 1100 (`f6153b7`). **Round 21 (below) is the first measurement
since round 17**, on `4bd696c`. The house cuts were refitted on that commit (`sim/hard.js`, 200
seeds a house, 18,400 runs), and the whole gate is complete: 344 arms, 68,800 runs, and the
founded thrones (83 thrones, 36,520 runs) and gate:check (below). The model was moved into the engine (`src/engine/`) in Phase 1 and
the prototype retired; this file is the record. **Round 22** (two bot fixes, `6f144a8`) is
complete: 360 arms, 72,000 runs, and gate:check; Sicily left its band (48%) and is refitted next.
Rounds 1 to 16 are in `docs/archive/KILLGATE-rounds-1-16.md`.

`npm run gate` on f342cca with the round 17 cuts reproduces round 17: 46,800 runs, about 6.5 h
on four cores. The gate has since grown to 344 arms, 68,800 runs, about 24 hours.

## R45 Governors hold Rome of 527 together (2027-01-02)

The author approved `FRAME-era527.md` ("1. recommendation / 2. Yes for both / 3. Recommendation").
Its first step: governors in the engine with the bots using them, and **stop if Rome does not hold**.
Strategic play of Rome, 200 seeds an arm, the same seeds in each; 60 without governors, and 60 each
for the other six houses: **1,220 runs**. Nothing is fitted; 1100 and 1347 do not move (the golden set).

| Rome, 43 provinces at the start | Keeps 30 or more | Provinces at the end (median) | Wins | Runs with a rising |
|---|---|---|---|---|
| No governors (60 runs) | 0% | 8 | 0% | |
| **Governors, chosen by judgement** | **83.5 ±2.6%** | **42** | 27.5 ±3.2% | 47% |
| always the ablest man | 78.0 ±2.9% | 42 | 27.0 ±3.1% | 56% |
| always the safest man | 87.0 ±2.4% | 43 | 35.0 ±3.4% | 17% |
| governors who never rise | 87.0 ±2.4% | 43 | 18.0 ±2.7% | none |

| The frame's claim | Pass mark | Read | |
|---|---|---|---|
| Rome holds when governed well | 30 provinces in half the runs | 83.5% | **pass** |
| Governors are a real cost | risings in 25 to 75% of runs, and the end state moves | 47%; all 200 end differently | **pass** |
| Naming able men is a choice | neither best on more than 70% of seeds | the safest is, on 139 of 200 (69.5 ±3.3%) | **at the limit: not claimed** |
| 1100 and 1347 do not move | the golden set | unchanged | **pass** |

**The able man does not pay yet.** Against the safest he costs 8.0 ±3.9 points of wins and 3.2 ±0.7
provinces. He mans his walls better, but almost nobody attacks Rome's: the frontier war with Persia
is step 2. Read this claim again there; if the safe man is still best, his skill must do more.

**Rome may now be too steady.** A quarter of the runs end with 34 provinces or fewer, and the throne is
taken in 2 of 200. Risings cost Rome 2.0 ±0.6 provinces but *raise* its wins by 9.5 ±3.6 points,
because they hurt its rivals more: Persia ends with 11 provinces against 18 when no one rises.

**A fault found on the way.** At first a claimant's war ended in an ordinary peace: of 16 traced, 15 left
him standing free with the land, so both kinds of rising were the same one. Now a war for the throne
has no peace for twelve years, and both sides march on the other's seat: 14 of 14 traced ended with
a seat falling, 1 to 6 years in.

| The other houses (60 runs each) | Won | Lasted | Provinces at the end | Risings of its own, a run |
|---|---|---|---|---|
| Persia | 25% | 57 | 14, from 15 | 0.7 |
| Ostrogoths | 17% | 54 | 11, from 16 | 0.7 |
| Vandals | 25% | 35 | 5, from 7 | 0 |
| Franks of Reims | 50% | 36 | 6, from 4 | 0 |
| Visigoths | 3% | 31 | 2, from 12 | 1.5 |
| Lombards | 0% | 4 | none | 0 |

The Visigoths still fall apart: their governors rule Romans, so nearly all their risings (84 of 91)
break away with the land. The Lombards still need their own start.

## R44 The two harder levels, fitted in both eras (2027-01-01)

The author: "Go ahead with the harder levels, then update the page". The harder levels had kept an old
step from standard since R37 and R41 and were not measured. `node sim/hard.js 200 --harder` fits them
with every standard cut kept: **13,600 runs for 1100, 13,800 for 1347**. Aims: hard 7.5%, very hard
3.8% (half and a quarter of standard's 15%). Each figure is strategic play's win % at the cut the game
now uses, 200 runs unless marked * (400 runs); the cut is the share taken from income and levy.

| 1100 | Hard: cut, win | Very hard: cut, win | | 1347 | Hard: cut, win | Very hard: cut, win |
|---|---|---|---|---|---|---|
| Byzantium | -9%, 6.5 ±1.7 | -8%, 2.0 ±1.0 | | Hungary | 28%, 7.5 ±1.9 | 28%, 3.0 ±1.2 |
| Castile | 17%, 6.8 ±1.3* | 14%, 4.5 ±1.5 | | France | 14%, 7.5 ±1.9 | 25%, 4.0 ±1.4 |
| Sicily | 24%, 9.0 ±2.0 | 25%, 3.5 ±1.3 | | England | 23%, 6.5 ±1.7 | 21%, 4.5 ±1.5 |
| Rum | 5%, 8.0 ±1.9 | 10%, 3.0 ±1.2 | | Aragon | 6%, 9.5 ±2.1 | 6%, 4.0 ±1.4 |
| Jerusalem | 35%, 7.5 ±1.9 | 38%, 3.0 ±1.2 | | Lithuania | -24%, 9.0 ±2.0 | -24%, 2.5 ±1.1 |
| Hungary | 16%, 7.0 ±1.8 | 11%, 3.0 ±1.2 | | The Mamluks | 19%, 7.5 ±1.3* | 18%, 3.5 ±1.3 |
| England | 41%, 7.0 ±1.8 | 41%, 5.5 ±1.6 | | The Ottomans | 19%, 7.5 ±1.9 | 13%, 3.5 ±0.9* |
| The Fatimids | 43%, 7.5 ±1.9 | 38%, 2.8 ±0.8* | | Byzantium | 25%, 6.0 ±1.7 | 25%, 3.5 ±1.3 |
| mean | 7.4 | 3.4 | | mean | 7.6 | 3.6 |

Every house is within two standard errors of both aims, and every house wins less at each level up.
The worst of the old steps: Jerusalem very hard was cut 62% (now 38%) and the Ottomans 27% (now 13%).

**Four settings the fit got wrong.** It picks a cut from 200 runs a point, and the same seeds both
choose the cut and measure it. Four chosen cuts read off their aim or out of order, so they were
played again with 200 seeds the fit never saw (**3,000 more runs**: 2,200 in 1100, 800 in 1347):
- Ottomans, very hard: 8% won 10.5, more than hard's 7.5. Fresh seeds gave 4.5, so most of it was
  luck. 13% is used: 3.5 over 400 runs, against 7.5 at 8%.
- Mamluks, hard: 16% won 12.5, and 13.5 on fresh seeds. 19% is used: 7.5 over 400.
- Castile, hard: 16% won 11.5, and 9.0 on fresh seeds. 17% is used: 6.8 over 400.
- Fatimids, very hard: 39% won 0.5, and 3.0 on fresh seeds. Over 400 runs a cut: 29% 7.0, 33% 7.8,
  36% 7.8, 38% 2.8, 39% 1.8. 38% is used. The drop from 36 to 38% is steep and not explained.

The other 28 settings are still read on the fit's own seeds, so a few may sit a little off their aims.
**gate:best was not run again:** it plays the standard level, whose cuts did not change, so R43's
figures stand.

## R43 Eighteen moments for three more houses (2026-12-31)

The author: "pick 3 more houses to add sorry to" (read as "story"). Byzantium and Jerusalem of 1100
and France of 1347 have six moments each (`FRAME-story.md` section 11, `src/engine/stories.js`).

**The bar for a moment:** it comes up in a quarter or more of its house's strategic runs; each of its
three roads is the best on 15 to 70% of seeds; a road that costs gold can be paid at least half the
time it is chosen; the house still wins 10 to 35%.

**A fault the averages hid.** At the first prices seven of the eight roads priced in gold could seldom
or never be paid, and the answer fell back in silence to the last road, while every average still
passed. They were priced again at about two thirds of the gold the house has in hand, and
`sim/matters.js` now prints how often each priced road was given when chosen.

**At the new prices** (`node sim/matters.js 40 --moments=byz|jerusalem|france`, 760 runs a house,
code `64e32b0` with the moments on): all eighteen pass. The priced roads that could ever be out of
reach were given 71 to 95% of the time chosen (the doge's fleet 94, the springs' truce 71, the
physicians 95, the hush money 86, the standing army 83, the ferry 83, the forts 73).

**Byzantium, 1100** (judged win 22.5%):

| Moment | Comes up | Its three roads: best on, % of seeds |
|---|---|---|
| devol | 53% | oath 43, march 33, leave 24 |
| privilege | 68% | refuse 37, rivals 26, renew 37 |
| hosts | 100% | ferry 47, oaths 33, shut 20 |
| arrest | 100% | seize 32, fine 28, guard 40 |
| frontier | 100% | march 47, forts 30, terms 23 |
| asen | 78% | refuse 41, march 23, grant 36 |

**Jerusalem, 1100** (judged win 20.0%):

| Moment | Comes up | Its three roads: best on, % of seeds |
|---|---|---|
| adelaide | 95% | back 37, keep 38, decline 25 |
| templars | 100% | house 39, roads 30, refuse 30 |
| fleet | 80% | pact 38, hire 33, alone 29 |
| unur | 53% | march 25, subsidy 55, ally 20 |
| egypt | 68% | march 24, tribute 41, leave 35 |
| springs | 60% | march 48, truce 37, wells 15 |

**France, 1347** (judged win 27.5%):

| Moment | Comes up | Its three roads: best on, % of seeds |
|---|---|---|
| estates | 98% | grant 54, coin 23, crush 23 |
| apanage | 95% | son 32, crown 53, leave 16 |
| madness | 93% | uncles 24, physicians 50, brother 26 |
| murder | 93% | pardon 29, hush 49, justice 22 |
| maid | 90% | trust 36, test 21, send 43 |
| ordinance | 90% | raise 33, princes 26, disband 41 |

The thinnest roads are staying by the wells (15%, at the bar) and selling the duchy (16%). Forty seeds
is a coarse read: the judged wins above carry about ±7. In Byzantium most roads move Legacy by less
than the noise; its bot ends with thousands of gold, so a gold cost late in its century is light.

**gate:best** (code `3e6d53444cd7`, 1,600 runs an era, paired against R42; no cut changed):

| 1100 | Win % | Change | | 1347 | Win % | Change |
|---|---|---|---|---|---|---|
| **Byzantium** | 13.0 ±2.4 | +1.5 ±3.0 ~ | | Hungary | 19.0 ±2.8 | +3.5 ±3.0 ~ |
| Castile | 16.0 ±2.6 | +3.0 ±2.4 ~ | | **France** | 19.0 ±2.8 | +5.5 ±3.4 ~ |
| Sicily | 11.5 ±2.3 | -0.5 ±2.5 ~ | | England | 14.5 ±2.5 | +2.0 ±3.3 ~ |
| Rum | 15.5 ±2.6 | -0.5 ±2.8 ~ | | Aragon | 15.0 ±2.5 | -0.5 ±3.0 ~ |
| **Jerusalem** | 22.5 ±3.0 | +7.0 ±3.6 ~ | | Lithuania | 19.0 ±2.8 | +4.5 ±2.9 ~ |
| Hungary | 13.0 ±2.4 | -1.5 ±2.8 ~ | | The Mamluks | 19.0 ±2.8 | +0.5 ±3.4 ~ |
| England | 17.5 ±2.7 | +1.0 ±3.1 ~ | | The Ottomans | 16.0 ±2.6 | -5.0 ±3.0 ~ |
| The Fatimids | 14.5 ±2.5 | +0.0 ±3.0 ~ | | Byzantium | 11.5 ±2.3 | +0.5 ±3.0 ~ |
| pooled | **15.4 ±0.9** | +1.3 ±1.0 ~ | | pooled | **16.6 ±0.9** | +1.4 ±1.1 ~ |

Every house is in band, so nothing was refitted, and no win rate moved past two standard errors.
Legacy moved past two standard errors in four houses: Jerusalem +0.22 ±0.08, France
+0.13 ±0.04, Byzantium of 1100 -0.07 ±0.02, the Ottomans -0.20 ±0.07. Jerusalem is meant to be 1100's
hardest house and now wins the most often there (22.5, from 15.5): inside the noise as a win change,
its Legacy gain is not.

**Jerusalem refitted alone** (the author, asked whether to bring it back to about 15%: "Yes";
`sim/hard.js 200 --standard --only=jerusalem`, 800 runs): its cut goes from 18 to 26%. Tried: no cut
26.0, 18% 22.0, 28% 13.0, 38% 7.5. On gate:best's seeds, which the fit never saw (200 runs, code
`6d28d36b4378`; the other seven houses' 1,400 runs do not depend on its cut and are kept): **18.5
±2.7**, -4.0 ±3.7 ~ from 22.5. 1100 pooled **14.9 ±0.9**. The two readings sit either side of the
aim. It is no longer clearly above the rest, but the figures do not make it the hardest: Sicily
(11.5), Byzantium and Hungary (13.0) read lower. The fit aims every house at the same 15%, so no
house can be the hardest at standard by design. The harder levels moved by the same step, not measured.

## R42 The Mamluks' viceroys, and two war faults (2026-12-29)

The author: "Yes, start the Mamluks with the two viceroys." Damascus and Aleppo start bound to the
sultan (`34825c4`). Checking it on the phone brought out two war faults, mended in the same commit
(SPEC): a holy war's defender marched on the crusade leader's far homeland, and a peace could take
untouched land by an ally's border. Both change every game, so both eras were read again.

**After the fixes, cuts as R41** (the Mamluks' refitted alone before the fixes, -60 to 10; code
`323f284d7a61`, 1,600 runs an era, paired against R41): 1100 pooled **14.2 ±0.9** (-0.4 ±1.1 ~),
every house in band: Byzantium 11.5, Castile 13.0, Sicily 12.0, Rum 16.0, Jerusalem 15.5, Hungary
14.5, England 16.5, the Fatimids 14.5. 1347 pooled 14.0 ±0.9 (+1.2 ±1.2 ~), three houses under the
floor.

**Four houses of 1347 refitted**, each alone (`sim/hard.js 200 --era=era1347 --standard --only=`,
2,800 runs), then all eight read again (code `fdfa5efe04f6`, 1,600 runs): pooled **15.3 ±0.9**,
every house in band.

| 1347 | Cut % | Win %, R41 | After the fixes | Refitted | Lasts % |
|---|---|---|---|---|---|
| Hungary | 29 | 12.5 | 15.5 | 15.5 ±2.6 | 58.5 |
| France | 15 | 17.0 | 13.5 | 13.5 ±2.4 | 83.5 |
| England | 28 to 24 | 15.0 | 9.0 | 12.5 ±2.3 | 86.5 |
| Aragon | 3 | 16.5 | 15.5 | 15.5 ±2.6 | 41.5 |
| Lithuania | -22 | 13.5 | 14.5 | 14.5 ±2.5 | 32.5 |
| The Mamluks | 10 to 24 | 5.0 | 27.0 | 18.5 ±2.7 | 93.0 |
| The Ottomans | 20 to 13 | 10.5 | 8.0 | 21.0 ±2.9 | 28.5 |
| Byzantium | 26 to 24 | 12.5 | 9.0 | 11.0 ±2.2 | 33.5 |

The two readings share their seeds, so a house left alone reads the same twice. England's and
Byzantium's gains are inside two standard errors. The Ottomans swing most: 20% cut to 13% took them
from 8.0 to 21.0, and 10.5% of their runs reach the top three rungs, every other house 2% or less.

**A fault in the refit tool, mended:** a standard refit set a house's harder levels to its standard
cut, against its own note that they keep their step. The steps are back; the harder levels are still
not measured.

## R41 Both eras' standard refitted on strongholds (2026-12-29)

The author: "Go ahead, with captains leading the extra armies" (`FRAME-strongholds.md`): garrisons,
strongholds that shield their neighbours, starve or storm, and smaller late armies changed what
every house can take and hold, so every standard cut was fitted again.

**The fits** (`sim/hard.js 200 --standard`): 1100 5,800 runs, 1347 6,000 runs. **gate:best** on seeds
the fits never saw (code `e169bfa0afd8`, 1,600 runs an era): 1100 pooled **14.6 ±0.9**, 1347 pooled
**12.8 ±0.8**, aim 15.

| 1100 | Cut % | Win % | Lasts % | 1347 | Cut % | Win % | Lasts % |
|---|---|---|---|---|---|---|---|
| Byzantium | 10 to -2 | 13.0 ±2.4 | 98.5 | Hungary | 23 to 29 | 12.5 ±2.3 | 54.0 |
| Castile | 1 to 15 | 12.5 ±2.3 | 34.5 | France | 10 to 15 | 17.0 ±2.7 | 84.5 |
| Sicily | 39 to 26 | 16.0 ±2.6 | 48.5 | England | 31 to 28 | 15.0 ±2.5 | 81.5 |
| Rum | -4 to 0 | 14.0 ±2.5 | 36.5 | Aragon | -9 to 3 | 16.5 ±2.6 | 43.5 |
| Jerusalem | 0 to 18 | 15.0 ±2.5 | 45.0 | Lithuania | -22 kept | 13.5 ±2.4 | 24.5 |
| Hungary | -5 to 9 | 11.5 ±2.3 | 48.5 | **The Mamluks** | -16 to -60 | **5.0 ±1.5** | 96.0 |
| England | 17 to 37 | 15.5 ±2.6 | 52.0 | The Ottomans | 0 to 20 | 10.5 ±2.2 | 17.5 |
| The Fatimids | 48 to 43 | 19.0 ±2.8 | 82.5 | Byzantium | 35 to 26 | 12.5 ±2.3 | 32.0 |

Every house of 1100 is in band (10 to 35). **The Mamluks are under the floor**, at the fit's limit
of -60. The Ottomans stand on it.

**Why the Mamluks.** At their first succession the realm's load is 2.2 times the new ruler's
authority (every other house of 1347 is under 1), and they lose about four provinces a game to
risings. Legacy counts growth over the land a house starts with, and they start with 16. Before
strongholds they won about 16% at -16 (R40); now 1.0% (200 runs). Switching off one new rule at a
time (16 runs each) did not bring the wins back.

**Tried in memory at -16, 48 runs each; nothing built:** starting authority 65 or 80, 0 wins each; a
grown sultan, 0; the levy cap's power 0.6, 2; a bound viceroy at Aleppo, 1; **bound viceroys at
Aleppo and at Damascus, 9 (19 ±6%)**, their rank from about 18 to 12.8. The last waits on the author.

**A fault the new cuts brought out, mended** (`0c2bb71`): a restored exile kept the last ruler's sex.

**Not measured:** the harder levels keep their old step from standard (`--harder` fits them).

## R40 1347's standard refitted with the Papacy in the rules (2026-12-23)

The author, asked whether to start the standard refit on the combined code: "Go ahead". R39's
re-read on the merge had left England and Aragon at 10.0 and France at 10.5, on the 10% floor.

**The fit** (`sim/hard.js 200 --era=era1347 --standard`, 6,000 runs). Cuts, old to new: Hungary 23%
kept, France 12 to 10, England 34 to 31, Aragon -3 to -9, Lithuania -21 to -22, the Mamluks -10 to
-16, the Ottomans -3 to 0, Byzantium 35 kept (set by hand in R37; the fit now finds it by itself).

**gate:best on 1347**, on seeds the fit never saw (code `0b511b4b1086`, paired against
`227f9c7f6a0d`, 1,600 runs): pooled **14.0 ±0.9**, +1.6 ±0.9 ~, aim 15.

| House | Win % | Change | Lasts the era % |
|---|---|---|---|
| Hungary | 19.5 ±2.8 | same cut | 57.0 |
| France | 13.5 ±2.4 | +3.0 ±3.1 ~ | 79.0 |
| England | 13.5 ±2.4 | +3.5 ±2.9 ~ | 68.5 |
| Aragon | 14.0 ±2.5 | +4.0 ±3.0 ~ | 37.5 |
| Lithuania | 13.5 ±2.4 | +1.5 ±3.0 ~ | 30.5 |
| The Mamluks | 16.0 ±2.6 | +5.0 ±3.1 ~ | 94.0 |
| The Ottomans | 11.0 ±2.2 | -4.0 ±3.2 ~ | 20.0 |
| Byzantium | 11.0 ±2.2 | same cut | 34.5 |

Every house is between the floor of 10 and the ceiling of 35, and none was corrected by hand. No
single change passes two standard errors. **Lowest now:** the Ottomans and Byzantium, both 11.0,
where the fit's own seeds read 15.5 and 15.0. Either could truly stand a little under 10.

**Not measured:** the harder levels keep their old step from standard (`--harder` fits them).

## R39 The council at Pisa sits a year first (2026-12-23)

The author, asked whether to give the Pisa council a winter before it can end the Schism: "Yes".
`late.js schism` now keeps the council's first sitting (`sc.sat`) and lets Pisa end the split only
`D.late.grace` (2) half-years after it. Constance (1417) is unchanged.

**Why it failed (now traced).** The council matter is drawn after `schism()` runs in the turn, so
a split that Pisa ended the half-year the council first sat had never offered the matter to anyone.
Traced on Lithuania seed 3: the council sat at t 124 (1409); with the grace, 31 Latin realms were
offered the matter at t 124 and 30 again at t 126 before the end.

**The same 16 centuries** (`tools/_late3.mjs`): France seed 3 now ends in 1410 with Flanders
credited (was 1409, no one). Lithuania seed 3 ends in 1410 and still credits no one: every realm
was asked and none paid. The price scales with income (Genoa asked 164 gold holding 158; Flanders
96 holding 217), and the bot sends only with three times the price and 20 over. A player can pay;
the rivals rarely will. Byzantium's two centuries now end before 1409 (its cut is 35%, not 22%,
since R37), so they read no Schism ending.

**gate:best on 1347** (code `db53e1ed64fd`, paired against `8dbbe76abf81`, 1,600 runs): pooled
**14.6 ±0.9**, +0.6 ±0.4 ~. Every house in band: Hungary 18.5, France 15.5, England 10.0,
Aragon 15.0, Lithuania 11.5, the Mamluks 17.5, the Ottomans 16.0, Byzantium 12.5 (its +5.5 ±2.9 ~
is the cut, 37% in the paired cache, 35% now). The 1100 golden set is unchanged.

**Re-read on the merge with the Papacy** (R38, the other session's; code `227f9c7f6a0d`, paired
against `db53e1ed64fd`, 1,600 runs): pooled **12.4 ±0.8**, −2.2 ±1.1 (at two standard errors).
No house moves past two: Hungary 19.5, France 10.5, England 10.0, Aragon 10.0, Lithuania 12.0,
the Mamluks 11.0 (−6.5 ±3.5), the Ottomans 15.0, Byzantium 11.0. Every house is in band, but
**three stand on the floor** (England, Aragon, France within a point) and the pooled win is
under the aim of 15. The Papacy changes the rivals' wars (Rome is never annexed or bound, war on
it is sacrilege), so the cuts fitted in R37 sit a little low for it. A standard refit on this
code would set it right (about 6,000 runs); not started without the author's word.

## R38 The Papacy: sanctity and a defining moment (2026-12-23)

`FRAME-papacy.md`, approved by the author 2026-12-23 ("1. Yes 2. Yes 3. I agree"). Before: over
24 strategic runs of 1100 (three a house) the Papacy was gone by 1200 in **20**, and Rome changed
hands in **21**. Built (`src/engine/papacy.js`): an elected, celibate pope; his land never given by
peace, deal or revolt, and never bound; exile without land; a Latin war on him is sacrilege (10
authority without a claim, every Latin house's regard −20) and the two nearest Latin houses within
three provinces may stand with him (35% each); Rome taken is the taker's moment, with three roads;
Rome held is excommunication (4 authority a year, Latin wars on the holder free) until given back.

**The Papacy's fate** (scratch count, strategic play): **1100, 48 runs** (6 a house): alive in
48, Rome the pope's at the end in 48, Rome taken (the moment came, to any realm) 7 times;
**1347, 32 runs** (4 a house): alive in 32, Rome the pope's in 32, taken twice. The frame's bars
were 90% alive, 75% holding Rome, under one taking in four runs: all pass.

**The cap on defenders, found in building.** With every Latin house within five provinces of
Rome free to join, 14 houses from England to Poland answered Sicily's war in 1100: the map's sea
lanes put most of Christendom that close. Capped at the two nearest within three provinces.

**The moment's roads** (`tools/_romeroads.mjs`, a scratch tool: the player declares war on the
pope at turn 40, or 20 in 1347, is handed Rome at once, and plays on under each road forced, paired
by seed; Legacy against terms, ±1 SE). Strategic play almost never takes Rome itself
(`sim/matters.js 30 --kinds=rome,romeback`: the moment came in 0% of 240 runs, the answers differed
on 1 seed), so the roads are measured where they are met:

| House | Seeds | A pope of your own | Terms | Hold the city |
|---|---|---|---|---|
| Sicily 1100 | 40 | +0.09 ±0.10, best on 38% | best on 23% | +0.00 ±0.07, best on 40% |
| Hungary 1100 | 25 | +0.07 ±0.12, best on 24% | best on 8% | +0.41 ±0.14, best on 68% |
| Hungary 1347 | 39 | +0.05 ±0.14, best on 31% | best on 38% | −0.04 ±0.14, best on 31% |
| Castile 1100 | 4 | +0.27 ±0.42, best on 50% | best on 0% | −0.63 ±0.55, best on 50% |

Pooled over 108 seeds: a pope of your own best on about 33%, terms 23%, hold 45%: every road
inside the frame's 15 to 70%. **Watch:** Hungary's hold, best on 68%, +0.41 Legacy: Rome's land is
worth more to it than four authority a year. The pope lived on in every run; held Rome came back
to him by the end in 85 of 108.

**gate:best** (`node sim/best.js 200 --vs=803590f72584`, 1,600 runs, code `aca2946a91f8`): pooled
win **15.8 ±0.9%**, change −1.0 ±1.1 ~; every house 12.5 (Castile, Sicily) to 19.0 (Jerusalem);
no house's change past 2 SE (Sicily −4.5 ±3.1, Jerusalem +4.0 ±3.5). Golden set re-hashed.
`npm run check`: 107 tests, bot batch, bundle, both phone smokes clean.
## R37 1347 refitted on its systems, the free companies and the Schism (2026-12-23)

The author asked for the standard level only ("Standard level only", 2026-12-23), not all three.
`sim/hard.js 200 --era=era1347 --standard` on `e346e05` (1347's map, research, buildings, routes and
troops; Syria's trade restored; the free companies and the Western Schism): 6,000 runs, 8,441 s.

| House | Uncut win | Cut was | Cut now | Fit's win at it | gate:best win | Survive | Win change vs R33 |
|---|---|---|---|---|---|---|---|
| Hungary | 42.0 | 23% | 23% | 15.0 ±2.5 | 17.5 ±2.7 | 56.0 | −4.0 ±3.8 ~ |
| France | 34.0 | 16% | 12% | 14.5 ±2.5 | 16.0 ±2.6 | 80.5 | +8.0 ±3.3 |
| England | 72.5 | 27% | 34% | 11.0 ±2.2 | 11.0 ±2.2 | 64.0 | −10.5 ±3.4 |
| Aragon | 11.0 | 10% | −3% | 13.5 ±2.4 | 15.0 ±2.5 | 41.0 | +8.5 ±3.0 |
| Lithuania | 2.0 | −26% | −21% | 15.0 ±2.5 | 12.0 ±2.3 | 28.0 | −10.0 ±3.5 |
| Mamluks | 9.5 | 15% | −10% | 12.5 ±2.3 | 17.5 ±2.7 | 93.5 | +15.0 ±2.8 |
| Ottomans | 13.5 | −22% | −3% | 13.0 ±2.4 | 16.0 ±2.6 | 24.0 | −19.0 ±4.2 |
| Byzantium | 86.5 | 22% | **35%** | 15.0 ±2.5 at 37% | 12.0 ±2.3 | 33.6 | −27.5 ±4.2 |
| Pooled | | | | | **14.6 ±0.9** | | |

gate:best (`sim/best.js 200 --era=era1347 --vs=b51619094d28`, code `8dbbe76abf81`, 1,600 runs)
put seven houses in band. **Byzantium read 7.0 ±1.8 at its fitted 37%**, under the floor. Its
curve is the steepest of the eight (45.0 at 22%, 15.0 at 37%, 5.0 at 42%, about 2 points of win
a point of cut), so the two seed sets land far apart: at 37%, 15.0 on the fitter's seeds and 7.0
on gate:best's. Measured on both at 35%: 12.0 ±2.3 and 14.0 ±2.5, **13.0 ±1.7 over 400 runs**;
set there by hand (`src/data/hard-era1347.js` says so on the line). A house's gate:best runs play
only its own cut, so its row above is gate:best's at 35% and the other seven stand; the pooled
14.6 is the eight rows. A later `--vs` read against `8dbbe76abf81` will differ on Byzantium alone.

**The harder levels were not fitted** (the author's choice of scope). The fitter in this mode
gives them the standard cut; instead each keeps the step from standard it was fitted with in R32
(old harder cut minus old standard cut), added to the new standard cut. Their wins are not
measured; the file holds null for them. Fit them with `--harder` when the author wants.

**What moved, read against R33:** the Mamluks gain Syria's trade back and now need 10% more
income than their land gives instead of 15% less. Byzantium and England, the two richest uncut
(86.5 and 72.5), take the deepest cuts. Lithuania still needs a fifth more than its land; the
author kept it (2026-12-17). The Ottomans need far less help (−22% to −3%): the Janissaries and
Gallipoli are theirs alone (R33).

**The free companies and the Schism** (`FRAME-late1347.md`; `tools/_late3.mjs`, a scratch read,
16 centuries, two seeds a house, the bot playing the player's realm):
- **Companies:** 100 to 227 formed a century where the run lasts past 1400 (median 188); 5 to 10
  on the map at once at most. Runs that end early see few (13, 29, 0).
- **Obediences:** 14 centuries reached the split; in every one a side held 69 to 97% of the
  Latin realms at its last winter. Which side differs by seed: Avignon in 10, Rome in 4. Why the
  first choosers carry the rest is not traced.
- **The council's credit:** of the 13 that lasted past 1409, the Schism ran to Constance (1417)
  in 10 and ended at Pisa (1409) in 3. **Fault: all three Pisa endings had no
  credit.** Pisa ends the split in 1409 when the smaller side is two realms or fewer; most likely
  it ended the winter the council first sat, before any realm could answer the council matter
  (not traced). A winter's grace before Pisa can end it would mend it; left for the author (it
  moves when the Schism ends).
- Credit at Constance went to Venice (2), Genoa (3), Castile, Sicily, Flanders, Navarre and
  England: rich realms with gold to spare. The player's house took it in none of these 16; the
  bot sends envoys only with three times the cost and twenty over.

**Next:** the Pisa grace (done, R39), the harder levels when wanted, and a first play.

## R36 The inheritance card, and the exile's twenty years (2026-12-22)

Called R34 in commit `bca9ea8`; renumbered when the other session's 1347 round took R33.

The author (2026-12-18): "Yes, yes" to FRAME-story §10 C. Commit `0887409` (code
`803590f72584`): at every succession, for every realm, the next half-year brings a matter listing
what the old reign left open (a loan, a war, a person a thread waits on, a claim), one road each
for up to three, and a fresh start. The exile's return waits twenty years from the backing.

**gate:best** (1,600 runs, paired against R35's `09f6de50bcf1`): pooled **16.8 ±0.9%**, change
**−0.1 ±1.1 ~**; every house in band, 13.0 (Castile) to 21.0 (Hungary). No house's win moves past
2 SE; Rum's Legacy median does (+0.17 ±0.08, wins +5.0 ±3.3 ~).

**Forced** (`node sim/matters.js 40 --kinds=inheritance,restore`: 8 houses x 40 seeds, 9 arms,
2,880 runs):

| | Result |
|---|---|
| Successions with something to hand on | **895 of 1,141, 78%** (the frame asks 60%) |
| Runs with an inheritance | 93% |
| The inheritance's roads, best on (212 seeds where they differ) | pay the bankers 13, rally the army 36, send for the one who waits 16, press the claim 22, begin afresh 13 |
| The exile's return | 1% of runs (4 seeds of 320; was 1 seed) |

With five roads an even share is 20%; the bankers and the fresh start, at 13%, are under the 15%
bar by less than its noise on 212 seeds (about ±2.5 points). No road moves Legacy past 2 SE.

**The exile's return stays rare** with twenty years to come: few strategic runs back an exile
and then win his realm's land. It is the rarest of the third beats by design of its chain, not
of its wait; to make it common the backing itself would have to come more often (the refugee
comes at 0.1 a half-year to a realm that may shelter him). Left as it is unless the author asks.

## R35 A thread's third beat, and two of Sicily's moments widened (2026-12-22)

Called R33 in commit `d0cee1f`; renumbered when the other session's 1347 round took R33.

The author (2026-12-18): "Yes, yes" to FRAME-story §10, A then B then C. Commit `38df904` (code
`09f6de50bcf1`): the exile's return, the son's request for land and the sect's bishop close their
threads (`matters.js`); terms with Rome come under a regard of 20 (was 15) and the daughter's
moment from 1170 (was 1180), as R31 proposed. Golden set re-recorded.

**gate:best** (1,600 runs, paired against R31's tip run `7d108a151b58`): pooled **16.9 ±0.9%**,
change **+0.1 ±0.7 ~**; every house in band, 12.5 (Castile) to 24.0 (Hungary, +4.0 ±2.4 ~); no
house moves past 2 SE.

**The third beats, forced** (`node sim/matters.js 40 --kinds=restore,landask,bishop`: strategic
play, 8 houses x 40 seeds, 10 arms, 3,200 runs):

| Beat | Comes (share of runs) | Answers differ | Best on |
|---|---|---|---|
| The exile's return | 0% | 1 of 320 | (one seed) |
| The son asks for land | 9% | 24 | fief 25, council 33, refuse 42 |
| The sect's bishop | 9% | 23 | recognise 17, suppress 48, spread 35 |

Where the son and the bishop come, every road is best on some seeds and none moves Legacy past 2
SE. They are rare by construction: each is the third beat of a thread that most runs never start
(the bastard paid off, then 6 in 10; the heresy tolerated, the sect let be). **The exile's return
almost never comes**: it needs his claim backed, then a war won on his realm's land while the
claim stands, and a claim lasts 10 half-years. Proposed: the return waits 20 years from the
backing, not the claim's five.

**Sicily's moments again** (`node sim/matters.js 60 --moments`, 1,680 runs):

| Moment | Fired | Best on (history's road first) | Against R31 |
|---|---|---|---|
| Apulia without an heir | 22% | take 55, buy 20, recognise 25 | at the line (24% on 100 seeds) |
| The other pope's crown | 62% | 68, 16, 16 | pass |
| The pope in your hands | 5%; **32% of runs that took the crown** | (two seeds) | passes as a chained moment |
| Across to Africa | 27% | 19, 38, 44 | pass |
| The crusade passes Greece | 90% | 59, 16, 25 | pass |
| Terms with Rome | **25%** (was 17) | 50, 25, 25 | passes, at the line |
| The barons and the admiral | 30% | 16, 69, 16 | pass, keep at the line |
| The African towns rise | 43% | 38, 29, 33 | pass |
| A daughter to inherit | **37%** (was 20) | kinsman 11, emperor 55, home 34 | passes (emperor was 85) |

On 60 seeds a share of 22 seeds where answers differ carries about ±10 points; the kinsman's 11%
is inside that of the 15% bar.

## R33 1347's new map and its own systems (2026-12-22)

The author: "Go ahead with the 1347 map..." and "Go ahead, build up the other systems needed for
the be era". gate:best on 1347, code `b51619094d28` (the twenty provinces, the era's research tree,
buildings, routes and troop names, with R27/R32's cuts), paired against `571bac8d704d` (R28's
1347), 1,600 runs:

| House | Win | Top 3 | Survive | Legacy median | Win change |
|---|---|---|---|---|---|
| Hungary | 21.5 ±2.9 | 3.5 | 58.0 | 1.09 | +7.0 ±4.0 ~ |
| France | **8.0 ±1.9** | 0.0 | 74.5 | 1.12 | −5.5 ±3.2 ~ |
| England | 21.5 ±2.9 | 0.5 | 81.0 | 1.42 | +8.0 ±3.6 |
| Aragon | **6.5 ±1.7** | 0.0 | 25.5 | 0.34 | −4.0 ±2.7 ~ |
| Lithuania | 22.0 ±2.9 | 3.0 | 34.5 | 0.80 | +5.5 ±4.0 ~ |
| Mamluks | **2.5 ±1.1** | 0.0 | 92.0 | 0.96 | −10.0 ±2.7 |
| Ottomans | 35.0 ±3.4 | 20.5 | 45.0 | 1.02 | +18.5 ±4.3 |
| Byzantium | **39.5 ±3.5** | 3.0 | 62.0 | 1.79 | +16.5 ±4.5 |
| Pooled | 19.6 ±1.0 | 3.8 | 59.1 | 1.07 | +4.5 ±1.3 |

Four houses leave the band (10 to 35). The map alone (code `98da93203133`, stopped at 1,166 runs
when the systems went in, so read per house, 200 runs each where complete) had Aragon at 7.0 and
England at 25.0, the others near R28: **most of the movement is the systems**. Read against the
runs:
- **The Mamluks fell because I cut Syria's trade.** The first routes of 1347 dropped the Syrian
  road (Aleppo) and ended the Levant run at Cyprus, not Acre. The Mamluks held both ends. The
  history does not support that: the Venetians and Genoese bought Damascus's spice at Beirut all
  century. Both are restored (Acre stands for Beirut).
- **The Ottomans** gain the Janissaries (theirs alone) and the crossing at Gallipoli; Legacy
  median 0.35 to 1.02.
- **Byzantium** gains Thessaly, Epirus and Gallipoli on the map, and the City is a hub on both the
  Adriatic run and the Black Sea; Legacy median 1.02 to 1.79. Historically the weakest of the
  eight in 1347; the cut is the dial for that, not the routes.
- **France and Aragon** lost the road to the fairs and the Varangian road's share of trade with
  no route of their own in its place (the galleys to Flanders pass Barcelona and Majorca, but
  their hubs are Genoa and Flanders).

**Next:** with the Syrian road back, 1347's cuts refitted, every level (`sim/hard.js
--era=era1347`), then gate:best on the refit.

## R32 The harder levels: the floor on the win, both eras refitted (2026-12-19 to 20)

The fit held each harder level's cut at least at the level below's. With the rivals' dials
harder, a level often needs a *smaller* cut than the one below to reach its aim, and the floor
left 1347's hardest under its aim on five houses (England 1.0 against 3.8) and 1100's Byzantium at
3.0 and 0.5 against 7.5 and 3.8. The author (SPEC 2026-12-19): the floor goes on the win. A level
now falls back to the cut below only if, read off its curve at the chosen cut (the points tried,
made non-increasing, joined by straight lines), it would win more than the level below. A first
version read the point tried *nearest* the chosen cut; for Byzantium that lay 11 points away and
sent its hardest back to a cut that wins 0.5, so it was replaced before any cut was kept.
`sim/hard.js --harder` fits the two harder levels with the standard cut, win and survival kept,
then plays every chosen cut not already tried, so each win recorded (the aims page shows it) is
measured at the cut the game uses. Aims: 7.5 harder, 3.8 hardest; 200 runs a level, ±1 SE about
1.9 and 1.2.

**1347** (13,000 runs on the fitter's seeds; the curve re-pick changed no cut):

| House | Harder | Hardest |
|---|---|---|
| Hungary | 26%: 7.5 | 26%: 2.5 |
| France | 18%: 7.5 | 17%: 3.5 |
| England | 32%: 7.5 | 27%: **3.5** (was 32%: 1.0) |
| Aragon | 5%: 7.5 (was 10%: 4.0) | 7%: 1.5 |
| Lithuania | −24%: 9.0 | −29%: 2.0 |
| Mamluks | 17%: 8.5 | 12%: **5.5** (was 2.0) |
| Ottomans | −15%: 8.0 | −8%: 2.0 |
| Byzantium | 23%: 8.5 | 19%: **4.0** (was 1.5) |
| Pooled | 8.1 (1,600 runs) | 3.1 (1,600 runs) |

**1100** (13,600 runs: the 11,200 of the fit and 2,400 playing the chosen cuts):

| House | Harder (was) | Hardest (was) |
|---|---|---|
| Byzantium | 10%: **8.0** (10%: 3.0) | −1%: **3.5** (10%: 0.5) |
| Castile | 6%: 7.0 (3%: 8.0) | −1%: 3.5 (4%: 3.5) |
| Sicily | 36%: 9.0 (42%: 7.0) | 37%: 1.5 (42%: 0.0) |
| Rum | −1%: 7.5 (4%: 8.0) | 10%: 5.5 (5%: 3.5) |
| Jerusalem | 5%: 7.0 (29%: 7.5) | 36%: 3.0 (34%: 2.0) |
| Hungary | 9%: 4.0 (7%: 5.5) | 9%: 1.5 (9%: 2.0) |
| England | 22%: 7.0 (22%: 9.5) | 22%: 3.5 (22%: 2.5) |
| Fatimids | 48%: 9.0 (50%: 9.0) | 52%: 2.0 (50%: 2.0) |
| Pooled | 7.3 (1,600 runs) | 3.0 (1,600 runs) |

The "was" column is round 25's fit and round 30's Castile, on an older engine (before Sicily's
moments and binding from own land), so a change is the engine and the floor together. Every house's
levels win in order. Two read low against the curve they were chosen from: Hungary's harder
(the curve gave about 7 at 9%; played, 4.0) and Sicily's hardest; both within two standard
errors of a curve read off three points. Jerusalem's harder level moved from 29% to 5%: its
curve is steep and noisy near 5% (4%: 14.5, 5%: 7.0).

**gate:best on 1347 standard** (code `571bac8d704d`, 1,600 runs), which none of this touches, reads
round 28's table exactly: pooled **15.1 ±0.9%**, Aragon 10.5, Byzantium 23.0. Nothing merged since
round 28 (rulers' names, Sicily's moments, the fitter) moved 1347's standard play.

Round 28 left two 1347 houses for a second read: Aragon at the floor (10.5) and Byzantium high
(23.0). The fit's standard runs are that read, on other seeds at the same cuts (200 each): Aragon
15.5, Byzantium 13.5. They disagree with gate:best by 5.0 ±3.4 and 9.5 ±4.4, one and a half and two
standard errors, in opposite directions. Pooled, 400 runs each: **Aragon 13.0 ±1.7, Byzantium
18.3 ±1.9**, both near the aim of 15. Neither is refitted; a 200-run read of one house moves this
much on its seeds alone.

**1100 at the tip** (code `7d108a151b58`: Castile's refit, Sicily's moments, rulers' names and the
harder levels together; gate:best, 1,600 runs, paired against R30's `76675ca33ff3`): pooled
**16.8 ±0.9%**, −0.6 ±0.7 ~. Every house in band, 12.5 (Byzantium) to 20.0 (Hungary); every
paired change inside two standard errors (Byzantium −3.0 ±2.3, Jerusalem −3.5 ±2.2, the Fatimids
+3.5 ±1.9). Survival 23.5 (Castile) to 97.5 (Byzantium), as R30.

| house | win | top 3 | survive | paired change |
|---|---|---|---|---|
| Byzantium | 12.5 ±2.3 | 1.0 | 97.5 | −3.0 ±2.3 ~ |
| Castile | 14.0 ±2.5 | 6.0 | 23.5 | −0.5 ±1.9 ~ |
| Sicily | 16.5 ±2.6 | 5.0 | 49.0 | −2.0 ±2.3 ~ |
| Rum | 17.0 ±2.7 | 11.0 | 36.5 | +1.0 ±1.4 ~ |
| Jerusalem | 16.5 ±2.6 | 8.5 | 32.5 | −3.5 ±2.2 ~ |
| Hungary | 20.0 ±2.8 | 13.5 | 50.0 | −0.5 ±1.8 ~ |
| England | 18.5 ±2.7 | 12.0 | 44.5 | +0.0 ±1.6 ~ |
| Fatimids | 19.5 ±2.8 | 4.0 | 78.5 | +3.5 ±1.9 ~ |

## R31 Sicily's moments (2026-12-18)

Measured on `16ec4c1`, before the merge of round 30's Castile refit (`src/data/hard.js`): Castile's
row below is at its old cut, and the pairing is against round 29, which had the old cut too.

The author (2026-12-18), asked whether to build FRAME-story §10's three proposals starting with
Sicily's moments: "Yes, yes". The nine moments are matters at court (`src/engine/moments.js`,
numbers in `D.moments`), met by every realm of the house of Sicily in 1100 and answered by its
temper. Code hash `2ce290f0f644`; the golden set re-recorded.

**gate:best** (`node sim/best.js 200 --vs=8819d918ca95`, 1,600 runs, paired by seed against
round 29's cache): pooled **16.3 ±0.9%**, change **−0.4 ±0.7 ~**. Sicily 16.5 ±2.6 (−2.0 ±2.3 ~);
no house moves past 2 SE (Jerusalem −3.5 ±2.2, Byzantium −3.0 ±2.3, the Fatimids +3.5 ±1.9, all
~). Castile 9.5 ±2.1, still under the floor (deferred by the author).

**On the tip with Castile's refit and round 32** (`9748fc4`, code `7d108a151b58`, 1,600 runs,
paired against the run above): every house but Castile ends byte-for-byte the same; Castile 14.0
±2.5 (+4.5 ±2.4 ~); pooled **16.8 ±0.9%**. Every house of 1100 is in band with the moments in.

**Each moment, forced** (`node sim/matters.js 100 --moments`: Sicily, strategic play, 100 seeds,
28 arms, 2,800 runs). "Fired" is the judged arm's share of runs in which the moment came; "best
on" counts only the seeds where the three answers end differently.

| Moment | Fired | Answers differ | Best on (history's road first) | Verdict |
|---|---|---|---|---|
| Apulia without an heir | 24% | 16 | take 31, buy 38, recognise 31 | at the line |
| The other pope's crown | 55% | 38 | antipope 63, buy 18, wait 18 | pass |
| The pope in your hands | 2% | 2 | free 100 (two seeds) | **fails: fires rarely** |
| Across to Africa | 36% | 35 | take 26, tribute 29, trade 46 | pass |
| The crusade passes Greece | 93% | 92 | raid 55, corfu 20, home 24 | pass |
| Terms with Rome | 17% | 10 | terms 60, pay 20, fight 20 | **fails: fires under 25%** |
| The barons and the admiral | 27% | 25 | barons 34, keep 28, dismiss 38 | pass |
| The African towns rise | 37% | 37 | letgo 30, hold 34, fortify 36 | pass |
| A daughter to inherit | 20% | 20 | kinsman 10, emperor 85, home 5 | **fails: fires under 25%, one road best on 85%** |

No answer moves Sicily's mean Legacy past 2 SE except holding or fortifying the African towns
(−0.045 ±0.021 and −0.046 ±0.022 against the judged answer, which lets them go in most runs),
while both win more often (17% against 13%). Every road is best somewhere; none is free.

Why the three fail:
- **The pope in your hands** follows the other pope's crown (or a war with Rome) and needs Sicily
  stronger than Rome. Good play rarely takes that crown (it waits or pays), so the chain seldom
  opens. It is a chained moment; its rate among runs that took the crown is not yet measured.
- **Terms with Rome** needs Rome's regard under 15; good play keeps Rome friendly.
- **A daughter to inherit** comes at 1180 to 1200, late enough that the succession it decides
  seldom happens before the century ends: crowning the kinsman and keeping the daughter leave
  Legacy where the judged answer leaves it (+0.000 both), and the marriage abroad is best on its
  tie alone, though its claim costs on the mean (−0.009 ±0.004).

Proposed, each to be measured with the next moments' change: the pope's moment measured on the
runs that took the crown; Rome's regard line at 20; the daughter's window from 1170.
## R30 Phase 3's close on 1100: gate:check on 43a6fdf, and Castile refitted alone (2026-12-18)

**gate:check** (`node sim/check.js 40`, code hash `3679cdfff5b3`, 40 seeds a part, floor 4) on
`43a6fdf` (round 29's `80af409` with the Phase 3 display fixes; no rule changed), started
2026-12-18 12:53 UTC, finished 19:12: deterministic over 320 runs, and every run ended, moved its
clock, kept its numbers finite and its land held. Of the **97** policy parts and world switches
(R23c's 93 and four added since with the levels and the rivals' styles), **92
change the end state**; every world switch, the two harder levels and "rivals all wide" 40 of 40.

- **Five flagged, each 3 of 40 seeds** (the exit code is 1 on these alone): the three answers to a
  rising (put down, treat, release; R23c 3 each), the same three since round 22; and two that sat
  just over the floor in R23c and fell one or two seeds under it, keeping the law (4) and the
  family without the church (5). All five are cards or acts that come rarely in a century, not
  dead ones: each changes the end state where it comes up. None is decoration.
- Moved against R23c, inside a seed or three: wary off 28 (30), posts after 37 (40), erect none
  and first 7 (8, 9), the heir's oaths 7 (9), the crown ignored 6 (5).

**Castile's 1100 cut refitted alone** (the author, 2026-12-18; SPEC). Round 29 read Castile at
8.5 ±2.0 at its 3% cut: binding from own land took reach the cut was fitted with. `node sim/hard.js
200 --only=castile` (new: fits one house's three levels as the whole fit does, rewrites only its
line), **1,800 runs** on the fitter's seeds: uncut 17.0 ±2.7; standard **1%** 13.5 ±2.4 (3% read
11.0); harder 3% 8.0 ±1.9 (aim 7.5); hardest 4% 3.5 ±1.3 (aim 3.8). It lasts the century in 23
standard runs of 100, the fewest of the eight. The golden set moved for Castile's two centuries
only.

**gate:best on the refit** (the gate's seeds, 200 a house, **1,600 runs**, 4,425 s, code
`76675ca33ff3`; paired against `aa6f92c93fad`, R25's gate:best, so the change column holds binding
from own land as well as the refit):

| House | Win | Top 3 | Survives | Legacy median | Win change |
|---|---|---|---|---|---|
| Byzantium | 15.5 ±2.6 | 0.0 | 97.5 | 1.66 | +0.5 ±3.0 ~ |
| **Castile** | **14.5 ±2.5** | 5.5 | 23.0 | 0.30 | +4.0 ±2.4 ~ |
| Sicily | 18.5 ±2.7 | 4.5 | 45.5 | 1.10 | +2.5 ±3.0 ~ |
| Rum | 16.0 ±2.6 | 11.0 | 37.5 | 0.63 | −3.0 ±3.0 ~ |
| Jerusalem | 20.0 ±2.8 | 14.0 | 35.0 | 0.86 | +1.5 ±3.6 ~ |
| Hungary | 20.5 ±2.9 | 13.5 | 49.5 | 0.97 | +3.5 ±3.4 ~ |
| England | 18.5 ±2.7 | 12.0 | 45.5 | 0.65 | +3.0 ±3.2 ~ |
| Fatimids | 16.0 ±2.6 | 3.0 | 74.0 | 1.24 | +0.0 ±3.2 ~ |
| Pooled | **17.4 ±0.9** | 7.9 ±0.7 | 50.9 | 0.98 | +1.5 ±1.1 ~ |

On the same seeds round 29 had Castile at 8.5: **every house of 1100 is in the band** (10 to 35),
seven of eight within 5.5 points of the aim of 15. Byzantium still never reaches the top three;
its merchant road waits on the author (R29).

With this, **Phase 3 is closed for 1100**: the pages measured and folded (`FRAME-phase3.md`),
the whole gate (R29), gate:check (above), the matters' prose pass, and every house in band.

## R29 The whole gate on 80af409: 1100 with round 25's cuts and binding from own land (2026-12-18)

The author (2026-12-16): "Restart on the tip". `npm run gate` (`node sim/gate.js 200`) on the
default branch's `80af409`, which carries round 25's cuts, binding from own land and the 1347
sizing (1347 does not touch 1100's runs). 368 arms, **73,600 runs**, 200 seeds an arm, code hash
`8819d918ca95`. It started at 15:20 UTC on 2026-12-16 and finished at 00:29 UTC on 2026-12-18.
The container restarted twice; the gate resumed from its cache each time. gate:check was not run
on this commit.

All wins below are at the standard level, whose cuts aim at 15% for strategic play. They are not
comparable with R22c's 26%, which was measured before levels existed.

| | R22c (7bab640, no levels) | R29 (80af409, standard level) |
|---|---|---|
| Strategic play: wins, top three, survival | 26.1 ±1.1, 11.0 ±0.8, 56.1 | **16.7 ±0.9**, 7.7 ±0.7, 50.6 |
| Strategic ahead of careful, wide, blob past the noise (houses) | 7, 4, 8 of 8 | **8, 5, 8 of 8** |
| Strategic minus careful, wide, blob, pooled | +16.8, +14.4, +23.9 | +11.5 ±1.0, +8.1, +15.9 ±1.0 |
| Strategic minus blob, with and without authority | +23.9 ±1.1, +2.5 ±0.8 | **+15.9 ±1.0, +2.1 ±0.8** |
| Passive play wins | 1.3 | 0.7 ±0.2 |
| Capture, strategic with minus without, pooled | −0.9 ±1.3 ~ | +0.8 ±1.1 ~ |

**Each house against the band (10 to 35%), strategic play:**

| House | Win | Top three | Survive | Strategic minus wide |
|---|---|---|---|---|
| Byzantium | 15.5 ±2.6 | 0.0 | 97.5 | +15.5 ±2.6 |
| **Castile** | **8.5 ±2.0** | 3.5 | 20.5 | **+5.5 ±2.1** |
| Sicily | 18.5 ±2.7 | 4.5 | 45.5 | +13.5 ±3.1 |
| **Rum** | 16.0 ±2.6 | 11.0 | 37.5 | **+6.5 ±3.1** |
| Jerusalem | 20.0 ±2.8 | 14.0 | 35.0 | +4.5 ±3.6 ~ |
| Hungary | 20.5 ±2.9 | 13.5 | 49.5 | +2.5 ±3.6 ~ |
| England | 18.5 ±2.7 | 12.0 | 45.5 | +1.0 ±3.5 ~ |
| Fatimids | 16.0 ±2.6 | 3.0 | 74.0 | +16.0 ±2.6 |

**Castile is under the floor.** At 8.5 ±2.0% it is under 10. This is the same number the
binding-from-own-land gate:best gave on these seeds (STATUS), so binding moved it there, not the
whole gate. It is 0.75 SE under the floor; every other house is inside the band. STATUS says to
refit only if a house leaves 10 to 35, but a refit changes 1100's cuts, so it waits on the
author's word.

**The author's capture question is answered: no one-house rule is needed.** On 2026-12-13 he
asked to re-read strategic against wide play on the merged engine, and to bring a capture rule for
one house only if Castile and Rum were still below the line there. Both are now past the noise:
Castile +5.5 ±2.1 (−0.5 in R22c), Rum +6.5 ±3.1 (+6.5 ~ in R22c). Capture costs no house past
two SE; Castile −4.0 ±2.5 ~ is the largest loss. Jerusalem's −7.5 ±3.7 in R22c did not come
back: it is +3.5 ±3.8 ~ here.

**The author's rule holds on most houses, with the edge moved.** Strategic play leads careful
and blob play on 8 of 8 houses and wide play on 5 of 8. The three where wide play is inside the
noise are Jerusalem, Hungary and England, the land houses that win by taking land. Among single
styles, wide is best on the same seed on 36%, 37% and 30% of their seeds: the most of any style
there, but not most seeds. Sitting still loses: passive play wins 0.7%, and the peaceful roads
that build and trade win 6.9% (tall) and 5.6% (merchant).

**The core holds.** Authority is worth 13.8 points of good play's lead over the blob (+15.9 with,
+2.1 without). In R22c it was 21.4, but there every win rate was 1.6 times higher, so the share is
about the same. Without authority, careful play wins more (11.1 against 5.2) and survives less
(30.4 against 39.1). This is not new: careful minus blob without authority has been +2.3 to +4.8 in
every round measured since R17. Authority keeps the careful realm alive and holds its reach down.

**Byzantium: merchant play still beats good play.** Merchant 26.0 against strategic 15.5, a gap of
−10.5 ±4.0 paired (R21: −14.5 ±4.4; R22: −8.0 ±4.4). Merchant play is best on the same seed on 50%
of Byzantium's seeds, and on 60% among the single styles alone. It is the one house where a single
style beats good play past the noise. The cause in R21 was good play's reach (21 provinces on
authority 100 by 1120), not the merchant road. Strategic play also never reaches the top three
with Byzantium (0.0 of 200); the Fatimids reach it on 3.0.

**The parts of good play.** Taking away building costs 6.1 ±1.0 points, marriage 5.1, research
4.8, the trade road 4.6, war 4.5, pacts 4.3, wariness 2.2 and the slots 1.6; each is past the
noise. Inside the noise: choice of building, fighting on, trade, saving for posts and the crown
read (−0.1 ±0.2: it almost never changes a decision). Building alone wins 6.9%; wide play with
no building wins 4.5%, under wide play's 8.6%, so it is not viable.

**The rest of the gate.**
- Holy war: 3.93 crusades and 3.72 jihads a century; 94.4% of runs have 2 to 5 crusades.
- Patronage of an order still costs Sicily 9.0 ±3.8 (12.5 in R22).
- Objectives: −1.3 ±0.7 ~ pooled (Hungary −5.5 ±3.3 ~).
- The forced answers at a succession, a rising and a quiet succession all sit within 0.04
  Legacy of judged play.
- A crisis in the last third: 91.5% of strategic runs.

**Ransom (the author, 2026-12-13: "flag it again if held rulers stall games").** Over the
strategic arms, a run averages:
- 23.1 rulers taken; captors kept them 18.1 times and asked a ransom 11.2 times;
- the held realm left its ruler in captivity 14.5 times, paid by instalments 7.9 times, paid at
  once 0.55 times, and crowned the heir 2.8 times;
- 2.6 rulers died held.

This is much as in R22c. Strategic runs where the player's ruler was taken win 11.7%, against
18.5% where he was not. The paired capture gap is nil, so the difference is which runs fight in
person, not a stall. **Nothing to flag.**

**Carried to the author.**
1. Castile at 8.5%: refit its cut (which touches 1100's tuning), or accept it at the floor's
   edge.
2. Byzantium's merchant road beats good play by 10.5 ±4.0. This has been carried since R21.
3. gate:check on this commit, if Phase 4's exit needs one.

## R28 Round 28: eight houses for 1347, chosen for variety (2026-12-16)

The author: "each era needs its own house selection list, focusing on the best houses for that
era. Best meaning a good variety in width, breadth, depth, and play styles". He chose eight
(SPEC, 2026-12-16): Hungary, France, England, Aragon, Lithuania, the Mamluks, the Ottomans and
Byzantium. Castile and Serbia stay as rivals with their real rulers. The three new houses span what
the old five lacked:

| House | Provinces | Income | How it plays |
|---|---|---|---|
| Mamluks | 16 | 75 | the giant: the richest realm, a boy sultan under a regent |
| Aragon | 6 | 14 | a merchant crown at sea: Sardinia, Sicily, Naples |
| Lithuania | 4 | 5 | pagan, wide and poor, crusaders and Rus on every side |

(Seed 1, the first winter, from the engine.) Five rule and data changes came with them:
- **A child ruler starts under a regent** (`d.regent` in `turn.js` newGame): Sultan Hasan, 12,
  rules under one until grown. No 1100 realm sets it, so 1100 is unchanged (golden 12/12).
- **Lithuania's land** (JUDGEMENT, `HISTORY.md` §9b): Vilnius wealth 3, walls 2; Polotsk and
  Turov wealth 2. It still lost its capital in 20 of 20 strategic centuries before the fit, now
  between 1366 and 1417 rather than at once.
- **The aims page built a world of 1100** whatever the era (`aimsFor` in `game.js`), so a 1347
  house was shown 1100's aims, and a house 1100 lacks broke it. It builds the era asked for now.
- **The house picker showed 1100's houses under the 1347 button.** The title switched back to
  1100 to paint its map, and the New game sheet repaints the title behind it. The title now
  returns to the era chosen. The 1347 smoke picks the Mamluks, a house 1100 lacks, so a picker
  showing the wrong list fails the check.
- Each era's title shows its own houses' arms; each house of 1347 has six historic aims.

**The fit** (`node sim/hard.js 200 --era=era1347 --standard`, code bf89f7ec0e61, seeds 13 + 7907i,
6,000 runs, 2 h 27 min). Standard level only; the harder levels keep the standard cut. Castile's
cut, set at 33% by the author in R27's addendum, is gone with it: Castile is a rival, and a
rival's income is not cut.

| House | Uncut | Tried (cut: win) | Cut |
|---|---|---|---|
| Hungary | 49.5 ±3.5 | 25%: 10.0, 22%: 16.0, 23%: 14.5 | 23% |
| France | 30.5 ±3.3 | 16%: 15.0, 36%: 4.5 | 16% |
| England | 63.5 ±3.4 | 27%: 15.0, 47%: 1.5 | 27% |
| Aragon | 21.5 ±2.9 | 10%: 15.5, 30%: 0.0, 11%: 12.0 | 10% |
| Lithuania | 1.0 ±0.7 | −10%: 5.0, −30%: 16.0, −28%: 16.5 | −26% (more income and levy) |
| Mamluks | 26.0 ±3.1 | 10%: 23.0, 30%: 2.5, 18%: 11.0 | 15% |
| Ottomans | 5.0 ±1.5 | −25%: 15.5, −24%: 16.0, −22%: 15.0 | −22% (more) |
| Byzantium | 59.0 ±3.5 | 27%: 12.0, 25%: 12.0, 23%: 13.5 | 22% |

**Confirmed on the gate's seeds** (`node sim/best.js 200 --era=era1347`, code 9acdb7358de5, 1,600
runs, 38 min): pooled **15.1 ±0.9%**, every house inside 10 to 35.

| House | Win | Top 3 | Survive | Legacy median |
|---|---|---|---|---|
| Hungary | 14.5 ±2.5 | 1.5 ±0.9 | 56.0 ±3.5 | 0.99 |
| France | 13.5 ±2.4 | 0.0 ±0.5 | 77.5 ±3.0 | 1.32 |
| England | 13.5 ±2.4 | 0.0 ±0.5 | 69.0 ±3.3 | 1.15 |
| Aragon | **10.5 ±2.2** | 1.5 ±0.9 | 29.0 ±3.2 | 0.46 |
| Lithuania | 16.5 ±2.6 | 4.5 ±1.5 | 31.5 ±3.3 | 0.61 |
| Mamluks | 12.5 ±2.3 | 0.0 ±0.5 | 93.5 ±1.7 | 1.33 |
| Ottomans | 16.5 ±2.6 | 6.5 ±1.7 | 27.5 ±3.2 | 0.35 |
| Byzantium | **23.0 ±3.0** | 4.5 ±1.5 | 34.5 ±3.4 | 1.00 |

What it shows:
- **The variety shows in survival, not wins.** The cuts bring every house near 15%, but the
  Mamluks last the era 93.5 runs in 100 and France 77.5, while Aragon, Lithuania, the Ottomans
  and Byzantium last about 30. Safe-and-rich houses and houses that live on the edge, as asked.
- **Aragon is at the floor.** Its win falls steeply with the cut (15.5 at 10%, 12.0 at 11%, 0.0
  at 30%), so a point either way moves it several. The next fit should try 8 to 9%.
- **Byzantium is above the aim** (23.0 against the fit's 13.5 at 23%, on other seeds; 9.5 points
  apart, about 2.5 SE). Inside the ceiling; refit if a second read agrees.
- **Lithuania and the Ottomans win only with help**: 26% and 22% more income and levy than their
  land gives. Uncut, Lithuania wins 1 in 100. Whether a house that needs that much help belongs in
  the roster is the author's call.
- **The bot does not find Byzantium hard.** Uncut it wins 59.0%, second only to England; the
  picker's lozenges (judgement) call it the hardest house. Its survival, 34.5 at its cut, is the
  hard part. The lozenges should follow a measured axis, or say what they measure.

**Addendum (2026-12-17): the lozenges are survival.** The author: "Keep Lithuania, base the pips
on survival." `sim/hard.js` now writes, beside each win, the share of the same runs that lasted
the era. Replayed from the fit's cache (code ea4a4d558dcd, the cache copied from bf89f7ec0e61:
the code changed by the new output and nothing the runs use; 163 runs replayed before the copy
matched the cache byte for byte), with cuts and wins unchanged. Survival at the standard level,
200 runs a house, the fit's seeds: Mamluks 94.5, France 78.0, England 66.0, Hungary 46.0, Aragon
34.5, Lithuania 33.0, Ottomans 28.5, Byzantium 26.0. One lozenge at 75 and over, two at 50,
three at 30, four under 30. Near the 30 line the seeds decide: on the gate's seeds (above)
Byzantium lasts 34.5 and Aragon 29.0, which would swap their lozenges (8.5 and 5.5 points from
the fit's reads, under 2 SE). The lozenges are a band, not a ranking, and the number beside them
is the fit's.

## R27 Round 27: 1347's standard level sized (2026-12-16)

Two changes on R26, then the fit. **Dyrrachium to Serbia** (JUDGEMENT, `HISTORY.md` §11: the map
has one province for Albania, Dušan's by about 1345, and the Angevin port of Durazzo). **The
plague's death chance 0.05 to 0.08** (one ruler in 7.3 dies in the first wave, 30 runs; R26).

**The fit** (`node sim/hard.js 200 --era=era1347 --standard`, code 13eb28c4172e, seeds 13 + 7907i,
5,600 runs, 2 h 19 min): strategic play at the standard level, cut searched toward 15% in three
rounds. The harder levels are not fitted; each keeps the standard cut and its rivals' dials make
it harder (1100's fitted levels cut a median 5 points more than standard). The report line
crashed after the runs; the fix changed the code hash and no rule, so the cache was copied to
the new hash and the fit read from it.

| House | Uncut | Tried (cut: win) | Cut |
|---|---|---|---|
| Hungary | 44.5 ±3.5 | 10%: 27.0, 30%: 8.0, 23%: 18.0 | 25% |
| France | 32.0 ±3.3 | 10%: 21.0, 30%: 4.5, 17%: 14.5 | 16% |
| England | 64.0 ±3.4 | 10%: 48.5, 30%: 12.0, 28%: 13.0 | 27% |
| Castile | 69.5 ±3.3 | 10%: 53.5, 30%: 20.5, 60%: 0.0 | 38% (interpolated) |
| Serbia | 6.5 ±1.7 | −10%: 6.0, −30%: 22.0, −21%: 15.0 | −21% (more income and levy) |
| Ottomans | 5.5 ±1.6 | −10%: 9.5, −30%: 17.5, −24%: 14.5 | −25% |
| Byzantium | 50.5 ±3.5 | 10%: 36.0, 30%: 9.0, 26%: 17.0 | 27% |

**Confirmed on the gate's seeds** (`node sim/best.js 200 --era=era1347`, code 8819d918ca95, 1,400
runs): pooled **13.9 ±0.9%**.

| House | Win | Top 3 | Survive | Legacy median |
|---|---|---|---|---|
| Hungary | 13.5 ±2.4 | 1.0 ±0.7 | 46.5 ±3.5 | 0.83 |
| France | 14.5 ±2.5 | 0.0 ±0.5 | 77.5 ±3.0 | 1.37 |
| England | 17.0 ±2.7 | 1.0 ±0.7 | 65.0 ±3.4 | 1.08 |
| Castile | **7.0 ±1.8** | 0.0 ±0.5 | 32.0 ±3.3 | 0.68 |
| Serbia | 17.0 ±2.7 | 7.5 ±1.9 | 50.0 ±3.5 | 0.62 |
| Ottomans | 16.0 ±2.6 | 8.0 ±1.9 | 30.0 ±3.2 | 0.42 |
| Byzantium | 12.0 ±2.3 | 2.0 ±1.0 | 24.5 ±3.0 | 0.80 |

What it shows:
- Six houses sit between 12 and 17 against an aim of 15. **Castile is under the floor**: its cut
  was read across a gap (20.5% at a 30% cut, 0.0% at 60%) and overshot. Between this read and the
  fit's 30% point, about 33% would give 15; the next fit should try it.
- **A cut costs survival as well as wins**: Castile survives 91 runs in 100 uncut and 32 at its
  cut; Byzantium 57 and 24.5. The cut takes income and levy, and a house with less of both is
  taken more often. 1100's houses have not been read this way; read them before deciding whether
  it matters.
- Serbia and the Ottomans reach the aim only with more income and levy than their land gives
  (−21% and −25%): the land the map gives them is too little to win on.

### Castile set at 33% (the author, 2026-12-16)

The author: "Refit Castile's cut at 33%". The cut is set, not searched: `node sim/hard.js 200
--era=era1347 --set=castile:0.33` plays Castile at standard on the fitter's seeds and writes its
line, leaving the other six as they were (12.5 ±2.3%, 200 runs). On the gate's seeds
(`node sim/best.js 200 --era=era1347 --vs=8819d918ca95`, code bf4991858b44, 1,400 runs; the six
unchanged houses' 1,200 runs carried from 8819d918ca95, since no rule moved, and Castile's 200
replayed): **Castile 13.5 ±2.4** (from 7.0, +6.5 ±2.9 paired), top 3 0.5, survives 49.0 ±3.5
(from 32.0), Legacy median 0.95 (+0.24 ±0.06). Pooled **14.8 ±0.9%**; every house of 1347 now
sits between 12.0 (Byzantium) and 17.0 (England, Serbia), above the floor.

## R26 Round 26: the first read of 1347 (2026-12-16)

The second era (the Pestilence, 1347 to 1453) as first built (`7acc66f`; FRAME-era2, FRAME-plague
B, FRAME-seam B), uncut: no house cuts exist for it yet. `node sim/best.js 200 --era=era1347`,
code 9e472568a06f, strategic play at the standard level (the rivals' dials on), 200 seeds a
house, 1,400 runs, 37 minutes on four cores. ±1 SE.

| House | Win | Top 3 | Survive | Legacy median | How it ends when it does not survive |
|---|---|---|---|---|---|
| Hungary | 48.5 ±3.5 | 18.0 ±2.7 | 73.5 ±3.1 | 1.88 | capital 42, extinct 11 |
| France | 42.0 ±3.5 | 0.5 ±0.5 | 90.5 ±2.1 | 1.75 | capital 11, extinct 8 |
| England | 61.5 ±3.4 | 9.5 ±2.1 | 90.0 ±2.1 | 2.10 | |
| Castile | 71.5 ±3.2 | 6.0 ±1.7 | 92.0 ±1.9 | 2.21 | |
| Serbia | 0.0 ±0.5 | 0.0 ±0.5 | 30.0 ±3.2 | 0.28 | capital 121, extinct 19 |
| Ottomans | 9.5 ±2.1 | 3.0 ±1.2 | 13.5 ±2.4 | 0.24 | capital 158, extinct 15 |
| Byzantium | 52.0 ±3.5 | 22.0 ±2.9 | 64.5 ±3.4 | 2.08 | capital 65, extinct 6 |
| pooled | 40.7 ±1.3 | 8.4 ±0.7 | 64.9 ±1.3 | 1.63 | |

What it shows:
- **Uncut, five houses are over the ceiling (35%), as 1100's were before their cuts** (Sicily
  needed a 39% cut, the Fatimids 48%). The cuts are the dial for that: `sim/hard.js
  --era=era1347` fits them.
- **Serbia cannot be cut into shape: it loses.** It starts on two provinces (Raška and Duklja)
  and holds two all century in a traced run (seed 31677: two lost wars with Naples and Bulgaria,
  the capital taken by Athens in 1404 with an army of 36 against 6). The 1100 map has few Balkan
  provinces; Dušan's empire of Serbia, Macedonia and Albania came out as two, with Albania
  (Dyrrachium) given to Naples for the Angevin port of Durazzo, which the holder table marks
  "from memory, unsure".
- **The Ottomans are the underdog by design (one province) and die 86 times in 100**, mostly
  their capital taken by the 75th half-year.
- **Byzantium, meant as the hardest house, wins half its runs.**
- **The plague, first wave, over 30 runs × 82 realms (Hungary, seeds 1 to 30): one ruler
  in 11.9 dies of it** at a death chance of 0.05 a half-year in a stricken capital; FRAME-plague
  aims at one in seven. At 0.08: one in 7.3; at 0.09: one in 6.5.

Next (this branch): the death chance to 0.08; Dyrrachium to Serbia (judgement: the region was
Dušan's, the port Angevin; the map has one province for both); then the standard level's cuts
fitted for the seven houses.

## R25 Round 25: the cuts refitted on the whole merge (2026-12-16)

The author (2026-12-15): "Run the refit and the whole gate on the merge that includes both
72c51d6 and 3eec794." On `615f441` (capture, rounds 22 to 24, levels, battle losses by matchup,
the matters spread and re-priced; the default branch) the cuts were refitted (`node sim/hard.js
200`, **15,000 runs**, 3,418 s of play on four cores, seeds other than the gate's). Aims as in
round 24: 15% at standard, 7.5% and 3.8% at the harder levels.

| House | Uncut at standard | Cuts, round 25 | Wins at the fitted cut | Cuts, round 24 |
|---|---|---|---|---|
| Byzantium | 41.5 | 10%, 10%, 10% | 17.5 ±2.7, **3.0**, **0.5** | 11, 11, 11 |
| Castile | 16.5 | 3, 3, 3 | 16.5 ±2.6, 6.5, 2.5 | −2, 4, 6 |
| Sicily | 86.5 | 39, 42, 42 | 13.5 ±2.4, 7.0, **0.0** | 42, 42, 42 |
| Rum | 13.5 | −4, 4, 5 | 17.0 ±2.7, 8.0, 3.5 | −2, 4, 9 |
| Jerusalem | 15.0 | 0, 29, 34 | 15.0 ±2.5, 7.5, 2.0 | 10, 37, 49 |
| Hungary | 13.5 | −5, 7, 9 | 13.0 ±2.4, 5.5, 2.0 | −1, 5, 6 |
| England | 37.5 | 17, 22, 22 | 16.5 ±2.6, 9.5, 2.5 | 18, 21, 25 |
| Fatimids | 83.5 | 48, 50, 50 | 14.0 ±2.5, 9.0, 2.0 | 48, 49, 49 |

The fault in the fit (round 24, below) now binds for Byzantium and Castile, which take one cut at
every level; Byzantium's harder levels and Sicily's hardest fall far under their aims. The
standard level, which the gate measures, is not touched by it.

**gate:best on the refitted cuts** (the gate's seeds, 200 a house, **1,600 runs**, 2,425 s, code
`aa6f92c93fad`, paired by seed against `a2c2573a35a6`, the same engine on round 24's cuts):
strategic play wins **15.9 ±0.9%** pooled (+1.1 ±1.0 ~), top three 7.0 ±0.6, survives 52.1.
Byzantium 15.0, **Castile 10.5 ±2.2** (−5.5 ±2.8 ~, half a standard error over the floor;
Legacy median −0.22 ±0.06), Sicily 16.0 (+6.5 ±3.1, back over the floor), Rum 19.0, Jerusalem
18.5 (Legacy +0.18 ±0.08), Hungary 17.0, England 15.5, the Fatimids 16.0 (their cut did not move
at standard, so the run is the same). **Every house is inside the band.** These are the cuts the
whole gate measures.

## R24 Round 24: the cuts refitted with capture and levels (2026-12-15)

On the engine with capture, rounds 22 and 23 and levels merged (`84c499b`), the cuts were
refitted with each level's rival dials on (`node sim/hard.js 200`, **15,200 runs**, 5,704 s of play
on four cores; seeds other than the gate's). Standard aims at 15% for every house (the author,
2026-12-14), each harder level at its share: 7.5% and 3.8%.

| House | Uncut at standard | Cuts, round 24 | Wins at the cut tried nearest | Cuts, round 23 |
|---|---|---|---|---|
| Byzantium | 31.5 | 11%, 11%, 11% | 17.5 ±2.7, **3.0**, **0.5** | 10, 20, 29 |
| Castile | 14.0 | −2, 4, 6 | 20.0 ±2.8, 9.0, 2.0 | 0, 9, 21 |
| Sicily | 82.5 | 42, 42, 42 | 14.5 ±2.5, 5.5, 1.5 | 42, 48, 53 |
| Rum | 11.5 | −2, 4, 9 | 18.0 ±2.7, 7.5, 3.0 | 0, 14, 24 |
| Jerusalem | 18.0 | 10, 37, 49 | 15.0 ±2.5, 7.5, 4.0 | 0, 27, 48 |
| Hungary | 14.5 | −1, 5, 6 | 14.5 ±2.5, 6.5, 2.0 | 0, 7, 21 |
| England | 45.0 | 18, 21, 25 | 11.0 ±2.2, 5.0, 3.5 | 10, 23, 30 |
| Fatimids | 85.5 | 48, 49, 49 | 9.0 ±2.0, 5.5, 2.5 | 44, 50, 55 |

A negative cut adds to the player's income and levy: Castile, Rum and Hungary win under 15% at
standard uncut, now that the rivals think, fight and earn harder.

**gate:best on the refitted cuts** (`npm run gate:best`, the gate's seeds, 200 a house, **1,600
runs**, 2,895 s, code `7c771f70f613`): strategic play wins **13.9 ±0.9%** pooled (top three 4.6
±0.5, survives 52.8 ±1.2, Legacy median 1.00). By house: Byzantium 11.5 ±2.3, Castile 14.5,
Sicily 11.5, Rum 14.5, Jerusalem 15.5, Hungary 15.5, England 15.0, the Fatimids 13.5 (each ±2.3
to 2.6). **Every house is inside the band** (floor 10, ceiling 35). No baseline cache on these
seeds exists for the merged engine, so the change is not paired; the default branch's dials alone
on round 23's cuts (618b6fb) won 16.4 ±0.9.

**With battle losses merged** (`72c51d6`, regiments lose by matchup; gate:best, 1,600 runs, code
`b49fbfc5dae0`, paired by seed against the round 24 run above): pooled **14.3 ±0.9%** (+0.3 ±1.0 ~),
top three 5.4 ±0.6. Byzantium 11.5, Castile 12.5, **Sicily 9.0 ±2.0** (−2.5 ±2.5 ~, under the
floor of 10 by half a standard error), **Rum 22.0 ±2.9** (+7.5 ±3.2, the one move past 2 SE),
Jerusalem 19.0, Hungary 13.5, England 12.5, the Fatimids 14.0. Not refitted: the author's order
(2026-12-15) is to refit again only if the whole gate puts a house outside the band.

**With the matters spread and re-priced merged** (`3eec794`; a ransom already sized by income is
not priced again; gate:best, 1,600 runs, code `a2c2573a35a6`, paired against `b49fbfc5dae0`):
pooled **14.9 ±0.9%** (+0.6 ±1.2 ~), top three 6.4 ±0.6, survive 52.2. Byzantium 12.0, Castile
16.0, **Sicily 9.5 ±2.1** (+0.5 ~, still under the floor by a quarter of a standard error), Rum
18.5 (−3.5 ~), Jerusalem 14.5, Hungary 18.0, England 14.5, the Fatimids 16.0 (Legacy median +0.10
±0.05, the one move past 2 SE). No win rate moved past 2 SE. This is the engine pushed to the
default branch; the whole gate measures it next.

**A fault in the fit, for the author.** `sim/hardlib.js` (line 83) floors each harder level's cut
at the level below's, so a noisy bump cannot make a harder level easier. With the rivals' dials
the harder levels are already harder at the same cut, and for three houses the floor binds:
Byzantium, Sicily and the Fatimids take one cut at all three levels. Byzantium's harder levels
then fall far under their aims, **3.0 and 0.5 against 7.5 and 3.8**: at a cut of −10% its second
level wins 32.5, so the cut its aim wants lies between, below the standard level's 11%. Sicily's
second level (5.5 against 7.5) is near. A floor on the win (each level no easier than the one
below) in place of the floor on the cut would let the fit reach those aims. Not changed: it moves
numbers. The invariant test of the cut now reads a house whose cuts differ from the fitted table
(Sicily's no longer do).

## R23c Capture merged with rounds 22 and 23: gate:check on 771289b (2026-12-15)

Named R23c so it does not clash with the default branch's round 23. `771289b` merges the default
branch (`4343a57`: round 22's wariness and saving for posts, the last-slot fix, round 23's cuts)
into the capture line (`7bab640`, measured alone in R22c). With capture switched off the merged
engine is byte-identical to `4343a57` on 12 of 12 golden centuries, so the merge itself moved
nothing; the golden set was re-hashed for capture on. `npm run check`: 66 tests pass, smoke clean.

gate:check (`node sim/check.js`, code hash `2ca7f45bb3f0`, 40 seeds a part, floor 4), started
2026-12-14 17:22 UTC, finished 2026-12-15 01:35 after two container restarts (both resumed from
its cache): deterministic over 320 runs, and every run ended, moved its clock, kept its numbers
finite and its land held. Of the **93** policy parts and world switches (round 22's 92 and
noCapture), **90 change the end state**.

- **noCapture** 40 of 40 seeds, **wary: off** 30 of 40 (round 22: 28), **posts: after** 40 of 40
  (round 22: 39), the last two against strategic play. None is decoration.
- **Three are flagged**, the same three as round 22: the answers to a rising, put down, treat and
  release, 3 of 40 each (round 22: 2, 1, 2; R22c on the capture line: 4 to 5). The card is rare,
  not dead (round 21 counted it in 7 of 40 strategic runs). The exit code is 1 on these alone.
- The weakest of the rest: keeping the law 4 of 40, ignoring the crown's warning and the family
  without the church 5, never raising a monument 8, raising the first, the heir's oaths and
  integrating 9, the heir's kin and riding, the family without the army and never releasing 10.

**Not run, on the author's word (2026-12-13):** the whole gate. He holds it until he answers
`FRAME-levels.md`, so that one full run measures capture, the refit and the levels together.
Strategic against wide (Castile and Rum below the line in R22c) is re-read on that run.

## R23 Round 23: the last-slot fix, and the cuts refitted (2026-12-12)

The last-slot fix (`d64f77b`, merged in `1a5f84c`): a building begun in a province's last free
slot was paid for and never stood, for every realm. In 9 strategic runs, 2,566 buildings were lost
before standing against 600 that stood; with the fix 17 and 1,557. Paired over 160 strategic runs
(8 houses × 20 seeds), it moved wins by −1.3 ±3.4 points and Legacy by 0.00 ±0.04.

Round 22 put Sicily at 48.0 ±3.5% at its standard cut, so the cuts were refitted on the fixed
engine (`sim/hard.js`, 200 seeds an arm, **18,400 runs**, 26,979 s on four cores; other seeds than
the gate's). Each level aims at 100%, 50% and 25% of the house's standard win:

| House | Uncut | Cuts, round 23 | Wins at the cuts | Cuts, round 21 | Wins, round 21 fit |
|---|---|---|---|---|---|
| Sicily | 92.0 | 42%, 48%, 53% | **25.5 ±3.1**, 17.5, 6.0 | 36, 46, 51 | 28.0, 14.5, 4.5 |
| Fatimids | 89.0 | 44, 50, 55 | 33.0 ±3.3, 23.0, 12.0 | 38, 50, 55 | 37.5, 16.0, 8.5 |
| England | 53.0 | 10, 23, 30 | 32.5 ±3.3, 17.0, 8.0 | 10, 23, 33 | 30.5, 16.0, 7.0 |
| Byzantium | 52.0 | 10, 20, 29 | 31.0 ±3.3, 16.0, 12.0 | 9, 23, 34 | 32.5, 19.0, 6.0 |
| Hungary | 27.0 | 0, 7, 21 | 27.0 ±3.1, 17.5, 5.5 | 0, 13, 25 | 19.0, 9.5, 3.5 |
| Jerusalem | 26.5 | 0, 27, 48 | 26.5 ±3.1, 12.0, 8.5 | 0, 24, 44 | 19.0, 12.0, 4.5 |
| Rum | 21.5 | 0, 14, 24 | 21.5 ±2.9, 12.5, 6.5 | 0, 10, 25 | 18.5, 9.0, 3.5 |
| Castile | 21.0 | 0, 9, 21 | 21.0 ±2.9, 12.5, 4.5 | 0, 13, 21 | 20.0, 8.5, 5.5 |

**Every house is inside its band at standard** (21.0 to 33.0; floor 10, ceiling 35). Sicily
needs a cut of 42% to come down from 92% uncut: the posts made it the richest start in the game.
Two harder levels land above their aim because the grid of cuts is coarse and a harder level
never takes a smaller cut: the Fatimids' second (23.0 against 16.5) and Byzantium's third (12.0
against 8.3). Both stay harder than the level below.

The whole gate on the fixed engine and these cuts waits for the author's answer on
`FRAME-levels.md`. If approved, its rival bonuses change every number, and one gate then measures
both.

## R22 Round 22: good play reads the border and saves for its posts (started 2026-12-10)

Two faults round 21's traces put on the bot, not the rules (round 21, Carried), fixed as two
parts of good play (`policy.js`):

- **wary**: no new war while a stronger neighbour has its eyes on the realm, by the reckoning the
  threat matter shows the player (`matters.js eyedBy`). Castile opened a war on Hud in the first
  winter on 9 of 10 traced seeds, the winter the Almoravids attacked it.
- **posts first**: a trading realm with a post free and a hub to plant it saves for the post
  (its cost plus 20) before it raises wealth or walls. Sicily held 1.0 posts by 1125 against 2.8
  with building taken away (24 seeds).

Measured before the change was taken, strategic play, 8 houses × 40 seeds, paired by seed
(1,920 runs; points of wins, ± one SE):

| Arm | Pooled | Castile | Sicily | Byzantium | Hungary | Fatimids |
|---|---|---|---|---|---|---|
| wary | +3.8 ±2.6 | +17.5 ±9.4 | −2.5 ±4.4 | −2.5 ±2.5 | 0.0 ±10.1 | +2.5 ±2.5 |
| posts first, walls before posts | **−4.1 ±2.6** | 0.0 ±3.6 | −10.0 ±7.8 | −17.5 ±10.1 | −15.0 ±6.7 | +15.0 ±8.4 |
| posts first, walls wait too | +2.5 ±2.8 | +2.5 ±5.6 | +15.0 ±10.5 | −7.5 ±9.0 | −10.0 ±6.0 | +15.0 ±8.4 |
| both (taken) | +3.1 ±3.2 | +5.0 ±8.7 | +15.0 ±10.5 | −7.5 ±9.0 | 0.0 ±8.8 | +17.5 ±8.7 |

Legacy under both rises on 7 of 8 houses (Byzantium −0.04). The pooled gain is inside two SE:
the change is taken because it removes the two traced mis-plays and costs nothing measurable, not
because it was shown to win more. Saving for a post while walls are still bought first was worse
than either and is not kept as an option. The golden set was re-hashed on purpose. The whole gate
(with "wariness" and "saving for posts" in the parts of good play) and gate:check run next; the
house cuts are refitted only if a house leaves its band.

gate:check now resumes (`out/gatecheck-cache-<code hash>-<seeds>.jsonl`, one line a finished
step): the container was recycled twice in the first six hours of this round, each time with
gate:check about a third through, and it started from the top. Tested at 2 seeds: cut off after
27 steps, the second run replayed those 27 lines unchanged and went on.

### The determinism check (round 22)

`sim/check.js` on `4bd696c`'s rules with the two parts added (`6f144a8`; the check's caching is
`4bb92df`, the code hash unchanged), 320 runs and 40 seeds a part, finished 2026-12-11 after
four container restarts (the last two resumed from its cache): deterministic, and every run ended, moved
its clock, kept its numbers finite and its land held. Of the **92** policy parts and world
switches (round 21's 90, and wary: off and posts: after), **89 change the end state**.

- **wary: off** changes 28 of 40 seeds, **posts: after** 39 of 40 (both against strategic play).
  Neither is decoration.
- **Three are flagged**, the three answers to a rising: put down 2 of 40, treat 1, release 2
  (round 21: 3 each). The card that carries them is rare (round 21 counted it in 7 of 40
  strategic runs); it was not recounted this round. The exit code is 1 on these three alone.
- **Two of round 21's five now pass**: ignoring the crown's warning moves 6 of 40 (was 3) and
  never raising a monument 11 (was 3; raising the first, 10). Both are still weak.
- The weakest of the rest: keeping the law 5 of 40, the family without the church 6, the heir's
  three answers 9 each, never releasing a province 9.

### The whole gate (round 22)

On `6f144a8`, 200 seeds an arm, **360 arms, 72,000 runs**: round 21's 344 and 16 new (wariness
and saving for posts each taken away, on eight houses). 44,262 s of play on four cores, finished
2026-12-12, resumed from its cache after the container restarted. The seeds are round 21's, so
each house's change from round 21 is paired by seed. ±1 SE; ~ inside 2 SE.

| | Round 22 | Round 21 |
|---|---|---|
| Strategic wins, top three | **30.9 ±1.2%, 14.0 ±0.9%** | 27.1 ±1.1, 12.7 ±0.8 |
| Strategic wins, round 22 minus round 21, paired (1,600 pairs) | **+3.9 ±1.4**, Legacy +0.09 ±0.03 | |
| Survival, careful and strategic | 45.0 ±1.2%, 62.6 ±1.2% | 45.0, 58.0 |
| Wins: careful, tall, merchant, wide, dynastic, blob, passive | 9.7, 10.1, 11.9, 11.4, 6.3, 1.6, 0.9 | 9.5, 11.6, 13.9, 11.8, 5.4, 1.9, 0.9 |
| Strategic minus careful, wide, blob, pooled | +21.3 ±1.3, +19.5 ±1.4, +29.4 ±1.2 | +17.6, +15.3, +25.1 |
| Strategic ahead of careful, wide, blob past the noise (houses) | **8, 8, 8 of 8** | 8, 6, 8 |
| Strategic minus blob, with and without authority | **+29.4 ±1.2, +3.9 ±0.9** | +25.1, +2.1 |
| Careful minus blob, with and without authority | +8.1 ±0.8, +4.3 ±0.8 | +7.6, +2.8 |

Strategic wins by house, at each house's standard cut:

| House | Cut | Wins, round 22 | Round 21 | Change, paired | Top three |
|---|---|---|---|---|---|
| **Sicily** | 36% | **48.0 ±3.5** | 25.0 | **+23.0 ±4.3** | 19.0 ±2.8 |
| Fatimids | 38% | 39.0 ±3.4 | 31.5 | +7.5 ±3.8 ~ | 11.5 ±2.3 |
| England | 10% | 38.0 ±3.4 | 40.5 | −2.5 ±4.4 ~ | 28.0 ±3.2 |
| Byzantium | 9% | 29.0 ±3.2 | 29.5 | −0.5 ±4.3 ~ | 0.5 ±0.5 |
| Jerusalem | 0 | 28.0 ±3.2 | 27.0 | +1.0 ±4.1 ~ | 13.0 ±2.4 |
| Rum | 0 | 25.0 ±3.1 | 24.5 | +0.5 ±4.0 ~ | 15.0 ±2.5 |
| Hungary | 0 | 23.0 ±3.0 | 21.5 | +1.5 ±3.9 ~ | 14.0 ±2.5 |
| Castile | 0 | 17.5 ±2.7 | 17.0 | +0.5 ±3.6 ~ | 11.0 ±2.2 |

**Flagged: Sicily is out of its band.** 48.0 ±3.5 is 13 points over the ceiling of 35, past the
noise. The Fatimids (39.0) and England (38.0) are over it on the reading but inside the noise
(about 1 SE). No house is under the floor of 10. By the rule this round set, a house that leaves
its band has its cut refitted (`sim/hard.js`).

**Almost all of the round's gain is Sicily, and it is the posts.** Paired, Sicily gains 23 points
and Legacy +0.36 ±0.07; the Fatimids gain 7.5 (inside 2 SE); the other six houses move by
2.5 points or less. On Sicily, saving for posts taken away costs 17 points and the trade road 32
(round 21: 17). **Round 21's Sicily building fault is closed:** building taken away moved Sicily
by +21 then and −4 ~ now. Sicily was spending its gold on wealth and walls at home when its
posts paid better; now it plants the posts first, and building stops crowding them out.
Patronage of an order still costs Sicily 12.5 ±4.0, and its objectives 3.0 ±1.4.

**Castile did not move.** 17.5 against 17.0 (+0.5 ±3.6). Wariness taken away costs Castile 5
points, inside the noise. The +17.5 ±9.4 measured at 40 seeds before the change was taken does not
hold at 200. Castile survives 29.5% of strategic runs and loses its capital in 66 of 200. It
is in its band, the lowest house. A trace comes before any rule change.

**Byzantium's merchant gap halved.** Merchant play is ahead of good play by 8.0 ±4.4 (round 21:
14.5 ±4.4), now inside 2 SE: good play is behind a single style past the noise on no house.
Good play gave the throne's lands to kin in 44 of 200 runs and won 1 of them; in the 156 where
it never did, it won 57.

**The author's rule holds on all eight houses**, for the first time past the noise over wide play
on every one. Sitting still loses: passive play wins 0.9 ±0.2%.

**The core.** Authority is worth 25.5 points of good play's lead over the blob (+29.4 with, +3.9
without; round 21: 23.0).

Each part of good play taken away, strategic play otherwise, paired (negative: the part pays):

| Taken away | Round 22, pooled | By house, past the noise | Round 21 |
|---|---|---|---|
| Building | **−9.1 ±1.3** | Byzantium −25, Fatimids −14, Rum −11, England −11, Hungary −7; Sicily −4 ~ | −6.5 |
| Research | −5.8 ±1.1 | Sicily −13, Byzantium −11, Fatimids −10, Rum −6 | −4.3 |
| Slots, choice of building | −1.8 ±0.7, −0.6 ±0.7 ~ | slots: Sicily −7 | −0.1 ~, +0.3 ~ |
| Trade, the trade road | −9.1 ±1.3, −9.0 ±1.1 | road: Sicily −32, Fatimids −25, Byzantium −11 | −6.2, −7.2 |
| War | −6.5 ±1.1 | England −17, Rum −14, Jerusalem −9, Hungary −9 | −4.4 |
| Marriage | **−10.1 ±1.3** | Sicily −19, Rum −14, England −13, Jerusalem −12, Fatimids −12 | −4.5 |
| Pacts | −8.1 ±1.3 | England −14, Hungary −13, Sicily −11, Rum −10, Fatimids −10 | −7.0 |
| Fighting on | −0.6 ±0.6 ~ | Castile −2 | −2.0 |
| The crown read | 0.0 ±0.4 ~ | none | −0.1 ~ |
| **Wariness** (new) | **−4.5 ±1.1** | Rum −10 | |
| **Saving for posts** (new) | −2.6 ±1.3 ~ | Sicily −17 | |

Both new parts pay: wariness past the noise pooled, saving for posts on Sicily alone. Slots now
pay past the noise (they were inert in round 21). Building alone (tall) wins 10.1 ±0.8, wide
play 11.4 ±0.8, wide with no building 6.8 ±0.6: building pays inside good play and wins alone on
no house, and width with no depth is still the weakest style that plays at all.

The rest is as in round 21:

- **Holy wars:** 4.07 crusades and 3.58 jihads a century; 94.8% of runs see 2 to 5 crusades,
  88.7% 2 to 5 jihads. Jerusalem changes hands in 39.9 ±1.2%. On Sicily the automatic answer
  to a call is now the best (48.0 against 41.5 sending half): round 21's note on Sicily's calls
  no longer holds.
- **The crown's cards:** no forced answer beats judged play in Legacy (kin −0.02 ±0.01, the rest
  ~0). Judged play: quiet 79.9%, rides 17.4, oaths 1.6, kin 1.0; the hoard at 84.3% of quiet
  successions. Cards a run 0.74, 2.96 and 0.51; ten or fewer in 97.6 ±0.4%.
- **Objectives** cost nothing pooled (−0.9 ±0.8 ~); Sicily −3.0 ±1.4. Met 0.73 a run in good
  play, 0.29 in the blob.
- **Claim 2:** a rival succession with load over 1.25 times the heir's authority loses land or a
  vassal 36.1 ±0.3% of the time (22,577 successions); under 0.5, 0.0%. Good play cracks at
  4.7% of its successions, the blob at 10.8%.
- **Claim 3:** 85.1 ±1.0% of good play's runs alive in 1166 meet a crisis after it.

**Next:** the last-slot fix (`fix-last-slot`, measured −1.3 ±3.4 points over 160 paired runs)
joins. Then the cuts are refitted on that engine, and round 23 is its gate:check and gate.

## R22c Capture in battle: the whole gate on 7bab640 (2026-12-11)

Named R22c because the default branch's round 22 (`6f144a8`, wariness and saving for posts) was
committed while this ran; the two changes are not yet merged, and the merged engine needs a gate
of its own. This round measures capture alone, on the round 21 engine.

**What was measured.** `7bab640` adds capture (`docs/FRAME-captive.md`, approved by the author):
a ruler who leads in person and loses a battle is taken on 6% of losses, beside the 4% death;
captor and captive then answer matters each winter (ransom, terms, keep; pay, instalments, cede,
crown the heir, leave). The gate gained eight arms, `<house>/strategic/no capture`: the same
seeds with capture switched off. With capture off the engine is byte-identical to round 21 (12 of
12 golden centuries), and the no-capture arm reproduces round 21's strategic wins on every house
(England 40.5, the Fatimids 31.5, Byzantium 29.5, Jerusalem 27.0, Sicily 25.0, Rum 24.5, Hungary
21.5, Castile 17.0), so the paired gap is capture and nothing else.

352 arms, 70,400 runs, 200 seeds an arm. gate:check: deterministic over 320 runs; all 91 parts
and switches change the end state (noCapture 40 of 40 seeds; the thinnest rising: release 4 and
rising: treat 5 of 40, at the floor of 4: rare matters under careful play, not dead ones). The
container restarted ten times; the gate resumed from its cache each time, and the inert check
ran from a resumable copy of `sim/check.js` part 3 (`tools/_check22.mjs`, not committed: the same
parts list read from `sim/check.js`, the same 40 seeds and floor).

| | Round 21 | With capture |
|---|---|---|
| Strategic wins, top three | 27.1 ±1.1%, 12.7 ±0.8% | 26.1 ±1.1%, 11.0 ±0.8% |
| Survival, careful and strategic | 45.0, 58.0 | 46.1, 56.1 |
| Strategic minus careful, wide, blob, pooled | +17.6 ±1.2, +15.3 ±1.3, +25.1 ±1.1 | +16.8 ±1.2, +14.4 ±1.3, +23.9 ±1.1 |
| Strategic ahead of careful, wide, blob past the noise (houses) | 8, 6, 8 of 8 | **7, 4, 8 of 8** |
| Strategic minus blob, with and without authority | +25.1 ±1.1, +2.1 ±0.8 | +23.9 ±1.1, +2.5 ±0.8 |

**Capture costs good play nothing measurable pooled.** Strategic play with capture minus without,
paired over 1,600 runs: wins −0.9 ±1.3 ~, top three −1.7 ±1.0 ~, Legacy −0.05 ±0.03 ~. The ruler
is taken at least once on 25.0 ±1.1% of strategic runs; those runs win 14.5 ±1.8% (400 runs)
against 30.0 ±1.3% where he was not (1,200), but that split is mostly which runs fight in person,
not what capture does: the paired gap is the measure.

**It moves wins between houses.** With minus without, by house (points of wins, paired):

| House | Taken | Wins with | Wins without | With minus without |
|---|---|---|---|---|
| Sicily | 28.5% | 33.0 | 25.0 | +8.0 ±4.2 ~ |
| Fatimids | 26.5% | 38.0 | 31.5 | +6.5 ±3.5 ~ |
| Byzantium | 16.5% | 30.5 | 29.5 | +1.0 ±4.0 ~ |
| Hungary | 28.5% | 20.5 | 21.5 | −1.0 ±3.7 ~ |
| England | 20.5% | 36.0 | 40.5 | −4.5 ±4.2 ~ |
| Castile | 26.0% | 12.0 | 17.0 | −5.0 ±2.7 ~ |
| Rum | 30.0% | 19.5 | 24.5 | −5.0 ±3.8 ~ |
| **Jerusalem** | 23.5% | 19.5 | 27.0 | **−7.5 ±3.7** |

Only Jerusalem's loss is past two SE. The land-frontier houses that fight their own wars (Castile,
Rum, Jerusalem) lose; the sea houses gain, plausibly from taking rivals' kings. Castile at 12.0%
is the lowest house and near the floor of the 10 to 35% band.

**The author's rule, against wide play, is at the edge.** Strategic play leads wide past the noise
on 4 of 8 houses (6 of 8 without capture). The two that fall below are capture's losers: Castile
−0.5 ±3.0 (+4.5 without) and Rum +6.5 ±3.5 (+11.5 without); Jerusalem +2.0 ±3.7 (+9.5 without).
Pooled the lead is +14.4 ±1.3 against +15.4 without. Strategic play still leads careful and blob
play on 7 and 8 of 8, and passive play still wins 1.3%.

**The core holds.** Authority is worth 21.4 points of good play's lead over the blob (+23.9 with,
+2.5 without), against 23.0 in round 21: inside the noise.

**The world's captivities**, a run, over the strategic arms: 25.2 rulers taken; the captor's matter
answered keep 19.7, ransom 12.5, terms 2.4 times; the captive realm's leave 16.5, instalments 8.4,
crown the heir 3.3, cede 1.1, pay at once 0.6; 2.9 died held, 2.7 instalments defaulted, 0.7
escaped. Sons are almost never taken (0.03 a run: they rarely lead in person). Paying at once is
the rarest way out (0.6 a run against 8.4 by instalments): at 10 half-years of income the whole
price is beyond nearly every treasury, and the most common answer is to leave the ruler where he
is. Whether that is the period (ransoms were ruinous) or too heavy for play is for the author.

**Carried.** (1) Jerusalem −7.5 ±3.7 and the author's rule over wide play at 4 of 8: re-read on
the merged engine before any change; a capture tuned to spare one house would be the first
house-specific rule. (2) The ransom price: the author's call. (3) The gate's printout had the
capture gap the wrong way round (printed without minus with under a "with minus without" label)
and "of 6" where there are eight houses; both labels fixed in `sim/gate.js` (output only).

## R21 Round 21: eight houses (2026-12-09)

The whole gate on `4bd696c`, 200 seeds an arm, **344 arms, 68,800 runs** (about 24 hours on four
cores, resumed across container restarts from its cache). The core is 8 houses × 8 styles and 8
houses × 4 styles with authority taken away (96 arms); the rest are the parts of good play, the
forced answers, objectives and patronage (below, "The rest of the gate").
The house cuts were refitted on the same commit (`sim/hard.js`, 200 seeds a house, 18,400 runs,
other seeds). ±1 SE; ~ inside 2 SE; gaps paired on the same seeds. Since round 17 the map was
redrawn and succession laws, the family's acts, deals, house temperaments, reach, posts down
the routes, mercenaries and England and the Fatimids were added. No number below compares to
round 17 except as a direction.

| | Round 21 (8 houses) | Round 17 (6 houses) |
|---|---|---|
| Strategic wins, top three | **27.1 ±1.1%, 12.7 ±0.8%** | 30.9, 19.7 |
| The six old houses alone, strategic wins, top three | 24.1 ±1.2%, 11.0 ±0.9% | 30.9, 19.7 |
| Survival, careful and strategic | 45.0 ±1.2%, 58.0 ±1.2% | 46.1, 55.2 |
| Wins: careful, tall, merchant, wide, dynastic, blob, passive | 9.5, 11.6, 13.9, 11.8, 5.4, 1.9, 0.9 | |
| Strategic minus careful, wide, blob, pooled | +17.6 ±1.2, +15.3 ±1.3, +25.1 ±1.1 | +12.8, , +27.2 |
| Strategic ahead of careful, wide, blob past the noise (houses) | **8, 6, 8 of 8** | 5, 2, 6 of 6 |
| Strategic minus blob, with and without authority | **+25.1 ±1.1, +2.1 ±0.8** | +27.2, +1.3 ~ |
| Careful minus blob, with and without authority | +7.6 ±0.8, +2.8 ±0.7 | +14.3, +2.3 ~ |

Strategic wins and top three by house, on the gate's seeds and with the fit's beside it (other
seeds, the same commit), and the two pooled over 400 seeds:

| House | Cut | Wins, gate | Wins, fit | 400 seeds | Top three, gate |
|---|---|---|---|---|---|
| England | 10% | **40.5 ±3.5** | 30.5 ±3.3 | 35.5 ±2.4 | 28.5 ±3.2 |
| Fatimids | 38% | 31.5 ±3.3 | 37.5 ±3.4 | 34.5 ±2.4 | 7.0 ±1.8 |
| Byzantium | 9% | 29.5 ±3.2 | 32.5 ±3.3 | 31.0 ±2.3 | **1.0 ±0.7** |
| Jerusalem | 0 | 27.0 ±3.1 | 19.0 ±2.8 | 23.0 ±2.1 | 15.5 ±2.6 |
| Sicily | 36% | 25.0 ±3.1 | 28.0 ±3.2 | 26.5 ±2.2 | 10.5 ±2.2 |
| Rum | 0 | 24.5 ±3.0 | 18.5 ±2.7 | 21.5 ±2.1 | 17.5 ±2.7 |
| Hungary | 0 | 21.5 ±2.9 | 19.0 ±2.8 | 20.3 ±2.0 | 14.0 ±2.5 |
| Castile | 0 | 17.0 ±2.7 | 20.0 ±2.8 | 18.5 ±1.9 | 7.5 ±1.9 |

Every house is over the floor (10) and none is past the ceiling (35) by more than the noise.
The four houses the fit leaves uncut (Jerusalem, Rum, Hungary, Castile) are the four marked Hard
on the picker, and win 18 to 23% over 400 seeds; the cuts can only make a house harder.

**England reads high on the gate's seeds.** 40.5 ±3.5 here against 30.5 ±3.3 on the fit's: 10
points apart, about 2 SE. Over the 400 seeds it is 35.5 ±2.4, at the ceiling. England is the
house good play leads most (+35.5 ±3.7 over the blob, +13.0 ±4.3 over wide) and the only one where
careful play wins over 20% (22.0 ±2.9). Not cut again on one reading; carried.

**Byzantium: merchant play wins 44.0 ±3.5, good play 29.5 ±3.2 (−14.5 ±4.4, paired), and the
cause is the bot's answer at a succession, not the merchant road.** A trace (seed 15839, good
play) shows the realm at 21 provinces by 1120 with a load of 169 against authority 100. The
succession of 1137 comes with most provinces likely to rise, and the bot gives them to a kinsman
(the crown card's "kin" answer): 20 provinces granted, one kept. The kinsman's realm is bound,
then breaks away. The realm ends the century on 3 provinces, Legacy 1.12, rung 13 of 22. The
merchant bot on the same seed never overreaches (load 87 to 122 against 80 to 100), rides out
both its successions and ends on 21 provinces, rung 6. Over the 200 Byzantine seeds:

| Good play on Byzantium | Runs | Wins | Provinces lost from its peak |
|---|---|---|---|
| Gave the throne's lands to kin at least once | 57 | **0** | 13.5 |
| Never did | 143 | 41.3% | 1.6 |

On the other seven houses good play gives to kin in 0 to 7 runs of 200. The bot weighs a
province granted as two thirds of one lost (`policy.js decide.heir`); on Byzantium the grant
costs the whole run. These are not paired: the bot chooses kin when the shock is worst, so those
runs were in trouble already. **The forced arms say the kin answer is a symptom more than a
cause.** Forced at every succession on Byzantium's 200 seeds: oaths 32.0 ±3.3, ride 31.5 ±3.3,
judged 29.5 ±3.2, kin 23.0 ±3.0. Never giving to kin would have saved about 2 points (inside the
noise), not the 14.5 between good play and merchant play. What loses those runs is reaching 21
provinces on authority 100 by 1120; the kin grant is how the loss shows. The fault to work on is
good play's reach on Byzantium, not its answer at the throne. Byzantium also barely reaches the top three (1.0 ±0.7, merchant
2.0 ±1.0): it wins on the top quarter of the ladder and stops there.

**The Fatimids' merchant road is viable, not dominant**: merchant 27.5 ±3.2 against good play's
31.5 ±3.3 (−4.0 ±3.8 ~). By the author's rule of 2026-11-30, a road that suits a realm's
situation is accepted.

**The author's rule holds on every house but Byzantium, and there it fails because of the bot.**
Good play is ahead of careful play and the blob past the noise on all eight houses, and of wide
play on six (Jerusalem +7.5 ±3.9 ~, Hungary +6.5 ±3.5 ~). Sitting still loses: passive play wins
0.9 ±0.2%. Good play is behind a single style past the noise only on Byzantium (merchant,
above).

**The core.** Authority is worth 23.0 points of good play's lead over the blob (+25.1 with, +2.1
without; 25.9 in round 17). Taken away, it costs good play 13.5 to 33 points on seven houses. On
Byzantium it adds 32.0 ±4.6. Without authority, Byzantium's good play holds 26.6 provinces at the
end against 13.3, and its careful play 33.7 and wins 80.5 ±2.8%. With nothing to stop a large
start, the largest start in the game conquers. That is the core working, not a fault: authority is
what holds Byzantium to its size.

### The rest of the gate

Each part of good play taken away, strategic play otherwise, paired on the same seeds (negative:
the part pays):

| Taken away | Round 21, pooled | By house, past the noise | Round 17 |
|---|---|---|---|
| Building | **−6.5 ±1.3** | Byzantium −24, England −14, Castile −9, Hungary −8, Fatimids −8; **Sicily +21** | −9.5 |
| Research | −4.3 ±1.0 | Jerusalem −11, Castile −7 | −5.6 |
| Slots, choice of building | −0.1 ±0.7 ~, +0.3 ±0.6 ~ | none | −1.4 ~ |
| Trade, the trade road | −6.2 ±0.9, **−7.2 ±0.9** | road: Fatimids −22, Sicily −17, Byzantium −14 | −3.8, −7.2 |
| War | −4.4 ±1.2 | England −20, Rum −11, Jerusalem −10, Castile −7; Sicily +6 | −11.9 |
| Marriage | −4.5 ±1.3 | Rum −13, Castile −9, Jerusalem −9, England −9 | −6.3 |
| Pacts | **−7.0 ±1.3** | England −16, Rum −11, Sicily −8 | −2.8 ~ |
| Fighting on | −2.0 ±0.7 | Rum −7, England −7 | −2.3 |
| The crown read | −0.1 ±0.3 ~ | none | +0.8 ~ |

Building alone (tall) wins 11.6 ±0.8, wide play 11.8 ±0.8, wide with no building 8.1 ±0.7 (13.8
and 16.7 in round 17): **building pays inside good play and wins alone on no house, and width with
no depth is the weakest style that plays at all.** Pacts pay past the noise for the first time
(deals without dice, round 20's change): England, Rum and Sicily lean on them most.

**Building costs Sicily 21 points.** Paired, good play on Sicily wins 21 points more with building
taken away; every other house loses by it. War taken away also helps Sicily (+6), and patronage
of an order costs it 12.5 ±3.6 (below). All three point the same way: on Sicily the gold good play
spends at home is gold its rivals do not let it keep. Not read in a trace yet; that comes before
any rule changes (CLAUDE.md).

**Slots, the choice of building and the crown read are inert** inside good play: none moves wins
past the noise pooled or on any house. They still change the end state (gate:check, round 17).

**The crown's cards pass pooled, as before.** Each succession answer is best on 29 to 37% of
seeds, each answer to a rising on 32 to 35%, each boon on 30 to 39%; no forced answer beats judged
play past the noise in Legacy (kin −0.04 ±0.01, release −0.01 ±0.01, the rest ~0). Judged play
rides 18.8% of its successions, buys oaths at 2.0, gives to kin at 1.3, and 77.9% are quiet; at a
quiet one it takes the hoard 83.2%. Cards a run: 0.81 at a succession, 2.84 at a new reign, 0.55 at
a rising; ten or fewer in 97.7 ±0.4%. **Answers to a rising barely move wins** on any house (within
1.5 points of judged play everywhere): they are a choice of how the loss lands, as framed.

**Holy wars stay paced:** 4.00 crusades and 3.49 jihads a century; 94.6% of runs see 2 to 5
crusades and 87.2% 2 to 5 jihads (89.7 and 77.6 in round 17). Jerusalem changes hands in 36.1%.
Each answer to a call is best on 24 to 26% of seeds pooled. **On Sicily the automatic answer
leaves points behind:** sending half wins 36.0 ±3.4 against judged play's 25.0 ±3.1 (same seeds,
not paired; about 2.4 SE). On Castile it was the same in round 13 (38.5 against 28.0). Byzantium
and the Fatimids receive no calls.

**Patronage** of an order costs Sicily 12.5 ±3.6 (9.5 in round 17) and pays Jerusalem 7.5 ±3.2;
inside the noise on Castile and Hungary.

**Objectives** no longer cost good play: −0.1 ±0.9 ~ pooled (−2.1 in round 17); Castile gains
4.0 ±2.0. Good play meets 0.68 a run, the blob 0.25.

**Claim 2 holds.** A rival succession with load over 1.25 times the heir's authority loses land or
a vassal 36.3 ±0.3% of the time (22,617 successions); under 0.5, 0.0%. Good play cracks at 4.9% of
its own successions, the blob at 10.8%.

### The determinism check

`sim/check.js` on `4bd696c`, 320 runs and 40 seeds a part: deterministic, and every run ended,
moved its clock, kept its numbers finite and its land held. Of the **90** policy parts and world
switches (round 17: 74; among the new are the family's six acts, keeping the law and deals), 85 change the end state. The same 90 lines came out of a run cut short by the container
restart and the full run that followed, to the line.

Five are flagged, each at 3 of 40 seeds: the three answers to a rising (put down, treat,
release), ignoring the crown's warning, and never raising a monument. They are rare, not
decoration. Played on the same 40 cases, a rising card reaches the player in 3 of 40 careful runs
and 7 of 40 strategic ones (counted 2026-12-10), so each rising answer changes every run where it
can arise. The crown card reaches 13 of 40 strategic runs, and ignoring its warning moves 3 of
them: the crown read is inert inside good play, as the gate found (carried). The weakest of the
rest: keeping the law (4 of 40), raising the first monument and never releasing a province (6),
the heir's answers (7), the family without the church (9).

### Founded houses

`sim/difficulty.js` on `4bd696c`: a founder of 5/5/5 on each of the **83 thrones** of the new map
(round 17 had 50), 40 seeds an arm, a grid of nine cuts and then the three levels, **36,520 runs**
(14,067 s on four cores after a restart; 23,153 kept from the cache). `src/data/difficulty.js`
is regenerated from it. At the standard level strategic play wins between 0 and 95%, mean 19.4%;
at the two harder levels, sized to each throne, 11.0% and 6.3%.

| Founded on | Over 35% | 10 to 35% | Under 10% | Never won in 40 |
|---|---|---|---|---|
| The 50 thrones of round 17, then | 9 | 17 | 24 | 9 |
| The same 50, now | 17 | 13 | 20 | 5 |
| The 33 thrones new to the map | 2 | 10 | 21 | 9 |
| All 83 | 19 | 23 | 41 | 14 |

On the same 50 thrones the mean win rose from 19.4 to 25.5% (40 seeds a throne; one throne's
rate carries about ±7 points, so single moves under 15 points are noise). The large moves follow
the author's Norway century (reach, posts down the routes, mercenaries' reserve, `281898b`):
Norway +78 (5 to 83), Venice +45, Denmark +37, the Hammadids +33, the Fatimids +28, Sweden +28;
the sea and the routes pay. Down: Castile −30 (43 to 13), Rum −25, the Danishmends −18, Poland
−17, Hungary −13, the Empire −12. Over 35% now: Sicily 95, Norway 83, Pereyaslavl 78, France 75,
the Fatimids 73, Venice 70, Volga Bulgaria 63, the Almoravids 58, Genoa, Kiev and Denmark 55,
the Hammadids 53, the Uyunids 50, England 45, Sweden 43, Byzantium, Hungary and the Great Seljuks 40,
the Empire 38. Never won: Valencia, Damascus, Melitene, Pomerania, the Cumans,
the Finns, Karelians, Ests, Livs, Curonians, Lithuanians, Murom, the Alans and the Mordvins (9 of
the 14 are new to the map; most are pagan peoples of the Baltic and the steppe).

The spread is wider at both ends than round 17's. The author chose to leave the spread
(2026-12-04); the creation screen says each throne's odds in words. Not changed. Castile's fall
as a founded house (it is a playable house too, refitted separately by `sim/hard.js`) wants a
trace before any reading.

**Carried:**
- England at 35.5 ±2.4 over 400 seeds, at the ceiling; the two seed sets disagree by 10 points.
- Byzantium: good play over-reaches (21 provinces on authority 100 by 1120) and loses to merchant
  play by 14.5 ±4.4; the kin answer is how it shows, not the cause (above).
- Sicily: building (+21 taken away), war (+6) and patronage (−12.5) all cost it; and the holy-war
  answer leaves 11 points behind. **Traced (2026-12-10): a fault of the bot's spending order, not
  of a rule.** In the round-21 cache, building costs good play a win on 59 of 200 Sicilian seeds
  and gains one on 17. Over the first 24 gate seeds to 1125, good play with building spends 175
  gold on walls and wealth and holds 1.00 trading posts with 1.0 ventures sent; with building
  taken away it holds 2.83 posts and sends 4.8 ventures. On the eight costliest seeds the first
  post comes in 1101 to 1107 without building and in 1114 to 1149 with it. The cause is in
  `policy.js`: walls and building are bought whenever the gold clears their own price, and a post
  only when the gold clears its cost plus 60, so on a house whose income is trade (8.8 of its
  12.5 gold in 1100) the treasury never reaches the post. Seed 55434: with building, walls on
  Calabria in 1101 (40 gold), the first post in 1135, Calabria lost to Byzantium in 1121 and
  Palermo to the Hammadids in 1140; without, posts at Venice, Genoa, Constantinople and
  Alexandria by 1113, a pact with Byzantium in 1111, the century survived. Not changed: the fix
  (weigh a post's return against a level of wealth before buying either) changes every house's
  numbers and needs a full gate. Patronage and war not yet traced.
- Slots, the choice of building and the crown read are inert inside good play; gate:check flags
  the crown read too (3 of 40 seeds).
- Good play's lead over wide play inside the noise on Jerusalem and Hungary.
- Byzantium wins on rung 6 to 8 and almost never reaches the top three.
- The founded thrones' spread (the author: leave it, 2026-12-04): wider on the map of 83 thrones,
  14 never won in 40 seeds; Castile as a founded house fell from 43 to 13. **Traced (2026-12-10),
  ten of its 40 seeds:** the Almoravids attack in the first winter on 9 of 10, and good play
  answers by opening a second war on the taifa of Hud the same winter; the Almoravid war is lost
  by 1103 to 1110 on 8 of 10 and the realm drops from 5 provinces to 3 or 1; 6 of 10 lose the
  capital later. The playable Castile does the same on four of those seeds and falls sooner on
  each (1117, 1119, 1133, and its line dies in 1147), so it is not the founder: the playable
  house's 28.5 comes from other seeds and its standard settings. Between round 17 and round 21
  the Almoravids gained provinces on the second map (Lisbon, Badajoz, the Sus, Sijilmasa) and
  rivals took their houses' styles; which of those turned the first winter is not separated.
  The second war opened while attacked by a stronger realm is a bot fault to fix with the next
  gate.

## R18-R20 Rounds 18 to 20: started, not finished (2026-12-05 to 2026-12-07)

None of these produced a table. Each was started on a commit and stopped, because the rules it
measured changed before it ended; the caches are kept in `out/` but measure code that no longer
exists. No number below round 17 should be read as current.

| Round | Started on | What it was to measure | Why it stopped |
|---|---|---|---|
| 18 | `1115ad3` | Every house refitted on a finer grid under 10% (400 seeds), for Hungary at 45.5 ±3.5% in round 17, over the ceiling | The author chose a new map the same day (`8092ea2`: 199 provinces, 101 realms) |
| 19 | `45ff6b1` | The fit, gate, gate:check and founded houses on the new map with war pace | Succession laws, the family's acts and deals were built next (`5ef348f` to `d20c431`) |
| 20 | `d20c431`, restarted on `aa8a883` | The gate, gate:check, the fit and the founded houses with deals | The author's León and Castile century changed vassals, deals and rival temperaments (`80e9571`); then his Norway century changed reach, posts and mercenaries (`281898b`) |

What was measured between rounds, on small samples, is in the commit messages and the SPEC rows
of those dates. The largest: the laws leave the giants of 1150 alone (realms of 8 or more 6.7
±0.3 with them, 6.5 ±0.3 without, 31 and 34 runs); deals without dice (pacts in force in 1150: 72 ±2 as built against 63 ±2 with
dice, 30 and 33 runs, passive player); house temperaments (strategic play won 21 of 60 runs with house lists, 8 of
60 with one list); reach (far vassals 19 of 496 bound houses, 80 of 516 before, 12 runs each).
The lesson for the gate is in CLAUDE.md: at 24 hours a run, it is started once the rules hold
still, not after every change.

## R17 Round 17: the quiet succession's boon (2026-12-05)

Full gate on f342cca with the cuts refitted on the same commit (`sim/hard.js`, 200 seeds a house,
**10,400 runs**, 5,110 s): 200 seeds per arm, **234 arms, 46,800 runs**, 23,470 s of the last
stretch on four cores (the gate resumed across container restarts; about 6.5 h in all). ±1 SE,
~ inside 2 SE. What changed since round 16: a succession at which no province could rise raises no
crown card; the shock lands at once and a reign card offers one boon, free (6cbe255): a crowning
feast (+3 authority), charters for the lords (+10 loyalty in every province) or the old ruler's
hoard (a half-year of the land's dues, halved in 31774ce). Rivals take one by their policy. The
gate gains 18 arms, each boon forced on each house.

| | Round 17 | Round 16 |
|---|---|---|
| Strategic wins, top three | **30.9 ±1.3%, 19.7 ±1.1%** | 28.2, 16.7 |
| Hungary, strategic wins | **45.5 ±3.5%** (over the ceiling) | 21.0 |
| Byzantium, strategic wins | 35.5 ±3.4% | 38.0 |
| Strategic ahead of careful, wide, blob past the noise (houses) | **5, 2**, 6 of 6 | 3, 2, 6 |
| Survival, careful and strategic | 46.1 ±1.4%, 55.2 ±1.4% | 45.3, 52.8 |
| Merchant wins, pooled | 10.7 ±0.9% | 11.7 |
| Crown cards at a succession, a run (strategic) | **1.08**, and 2.25 reign cards | 3.24 |
| Crusades, jihads a century | 3.73, 3.05 | 3.68, 2.98 |
| Runs with 2 to 5 crusades, jihads | 89.7 ±0.9%, 77.6 ±1.2% | 88.3, 75.7 |
| Strategic minus blob, with and without authority | **+27.2 ±1.4**, +1.3 ±1.4 ~ | +25.0, +4.0 |
| Careful minus blob, with and without authority | +14.3 ±1.2, +2.3 ±1.4 ~ | +12.2, +2.5 ~ |
| Building, research, slots taken away | −9.5 ±1.6, −5.6 ±1.3, −1.4 ±0.9 ~ | −10.2, −6.3, −2.5 |
| Trade, the trade road taken away | −3.8 ±1.0, −7.2 ±1.1 | −5.3, −5.6 |
| War, marriage taken away | **−11.9 ±1.5**, −6.3 ±1.5 | −7.2, −7.2 |
| Pacts, fighting on taken away | −2.8 ±1.6 ~, −2.3 ±1.0 | −1.5 ~, −1.6 ~ |
| The crown read taken away | +0.8 ±0.6 ~ | −1.0 ~ |
| Objectives' cost to strategic play | −2.1 ±1.0 | −1.7 ~ |

Strategic wins by house: Hungary 45.5, Byzantium 35.5, Rum 29.0, Castile 28.5, Sicily 28.0,
Jerusalem 19.0. Every house is over the floor (10).

**The boon passes the frame's three tests** (FRAME-crown, the quiet succession). Each boon forced
on every quiet succession, strategic play otherwise, 200 seeds a house:
- each is best on 15% or more of seeds: pooled, the feast on 30%, the charters on 32%, the hoard
  on 38%; by house no boon under 27%;
- none is best on most: the most is the hoard on Castile, 42%;
- none is ahead of judged play past the noise, in Legacy: feast −0.02 ±0.02 ~, charters
  −0.03 ±0.02 ~, hoard 0.00 ±0.01 ~.

Of good play's successions, 67.4 ±0.7% are now quiet (the paired look before the gate read 65%);
the rest are ridden (28.5), bought with oaths (2.6) or given to kin (1.5). Crown cards fall from
3.24 to 1.08 a run, and reign cards (the boon and the new reign's card) are 2.25; ten or fewer
cards a run in 98.4 ±0.4%. At its quiet successions judged play takes the hoard 75.5%, the feast
22.6% and the charters 1.9%, though forcing the charters costs nothing in Legacy pooled. Forced
win rates: on Byzantium the charters win 27.5 against judged play's 35.5 (not paired, about
1.7 SE); nowhere else does a boon move wins past the noise.

**Hungary is over the ceiling, and the cause is the fit's grid.** Good play on Hungary wins 45.5
±3.5 on the gate's seeds and 38.5 ±3.4 on the fit's, at a cut of 5%: 42.0 ±2.4 over 400 seeds, 3
SE over the ceiling of 35. The fit plays every house at cuts of 0, 10, 20 ... 50% and reads the
cut for the aim (33) off a straight line between them. Hungary's wins fall from 48.0 uncut to 16.5
at 10%, so on that stretch one point of cut moves about three points of wins, and a line through
two points ten apart misses. Round 16 read Hungary at 21.0 on a cut of 6%; this round reads 45.5
at 5%. It is the same knife edge read on two sides, not a change in the house: every style on
Hungary plays at the house's cut and moved with it (careful 16.5 to 33.0, wide 18.5 to 30.5, tall 3.5 to 12.5; survival of good play 47.0 to 64.5), and the
gate's seeds and the fit's disagree on it more than on any other house (the carried fault). No cut was set by hand. The pooled rise in good
play's wins, 28.2 to 30.9, is Hungary's: the other five houses together fell a little.

**Byzantium is under the ceiling.** The fit read it at 32.0 ±3.3 uncut and the gate at 35.5
±3.4: 33.8 ±2.4 over 400 seeds. It stays uncut by the rule.

**The author's rule holds, and past the noise on more houses.** Strategic play is ahead of
careful, wide and the blob on all six houses on the point estimate. Past the noise it is ahead of
careful on five (Jerusalem +4.0 ±3.7 ~), of wide on two (Byzantium, Hungary; Castile +7.0 ±3.6 ~,
Sicily +7.5 ±3.9 ~, Rum +8.0 ±4.2 ~, Jerusalem +1.5 ±3.5 ~), and of the blob on six. Pooled it is
12.8 ±1.6 points ahead of careful play. Sitting still loses: passive play wins 3.4%.

**War pays more** (−11.9 ±1.5 taken away, from −7.2), most of it on Hungary (−32). **Fighting on
pays past the noise again** (−2.3 ±1.0); pacts stay inside it. Building (−9.5), research (−5.6),
marriage (−6.3), trade (−3.8) and the trade road (−7.2; Byzantium −28, Sicily −10) all pay; slots
fall inside the noise. Tall play wins 13.8% and wide with no building 16.7%; neither wins alone.

**Patronage on Sicily costs 9.5 ±3.8** (2.5 SE; −7.0 ±4.5 ~ in round 16). On the other three Latin
houses it is inside the noise. Carried.

**The crown's other cards** pass pooled as before: each succession answer best on 27 to 39% of
seeds, each rising answer on 29 to 36%; no forced answer beats judged play (kin −0.06 ±0.01,
release −0.04 ±0.01, the rest ~0). On Byzantium buying the oaths is still best on 53% of seeds and
wins 42.0 against judged play's 35.5. Over-reach cracks at 34.9 ±0.4% of rival successions over
1.25.

**Holy wars** stay paced (above). Each answer to a call is best on 22 to 28% of seeds pooled.

**Objectives** cost good play 2.1 ±1.0 pooled, just past 2 SE (Hungary −6.5 ±4.5 ~). The author
accepted a small cost (2026-12-04).

**The core.** Authority is worth 25.9 points of good play's lead over the blob (+27.2 with, +1.3
without; 21.0 in round 16).

**Claims 3 and 4 hold.** 87.7% of strategic runs alive in 1166 meet a crisis after it. With the
player passive, 54% of other provinces change hands and 66% of the realms of 1100 are gone.

**The determinism check** (`sim/check.js` on f342cca, 320 runs and 40 seeds a part): deterministic,
every run ended and moved its clock, and all 74 policy parts and world switches change the end
state; none is flagged. The three boons each change 35 of 40 seeds against another. The weakest are
releasing risings (8), the crown read, putting down and treating risings (9 each), and giving the
throne to kin, integrating a bound realm and binding in the terms (10 each).

**Founded houses** (`sim/difficulty.js`, a founder of 5/5/5 on each of the 50 thrones of 1100,
40 seeds an arm, **16,000 runs**, 5,162 s; `src/data/difficulty.js`). Strategic play wins between
0 and 85% at the standard level:
- 9 thrones are over 35%: Sicily 85, Pereyaslavl 73, France 68, the Almoravids 63, Hungary 53,
  the Empire 50, the Fatimids 45, Castile 43, Kiev 38;
- 17 are between 10 and 35;
- 24 are under 10, and 9 of those never won in 40 seeds.

Round 16 had 8, 17 and 25, with 7 never winning: the spread is unchanged within 40 seeds' noise.
The author chose to leave it (2026-12-04).

**Carried:**
- Hungary over the ceiling: 42.0 ±2.4 over the fit's and the gate's seeds. The fit's grid is too
  coarse where a house's wins fall fast. Round 18: a finer grid under 10% and the fit on 400 seeds.
- The fit and the gate run on different seeds and disagree by up to 7 points (Hungary 38.5
  against 45.5).
- Strategic play's lead is inside the noise against careful play on Jerusalem and against wide
  play on four houses.
- On Byzantium buying the oaths is best on most seeds; good play nearly always rides or takes the
  boon.
- Judged play almost never takes the charters (1.9%), though they are best on 32% of seeds.
- Patronage costs Sicily 9.5 ±3.8; pacts inside the noise.
- Founded thrones are not held to the floor and the ceiling (the author: leave the spread).

**Earlier rounds** are in `docs/archive/KILLGATE-rounds-1-16.md`, moved verbatim on 2026-12-10;
a citation of "KILLGATE round N" for N up to 16, in code or a frame, means the section there.
